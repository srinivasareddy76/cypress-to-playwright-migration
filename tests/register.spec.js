

import { test, expect } from '@playwright/test';
import registration from '../selectors/register.css.js';
import header from '../selectors/header.css.js';

test.describe('Register', () => {
    let username;
    let email;

    test.beforeEach(async ({ page }) => {
        // Generate random username and email for each test
        const random = `cy${Math.random().toString().slice(2, 8)}`;
        username = random;
        email = `${random}@mailinator.com`;
        
        await page.goto('/register');
    });

    test('can register a new account', async ({ page }) => {
        // Added delay as sometimes it can make tests flaky if typing too fast
        await page.locator(registration.usernameField).fill(username);
        await page.locator(registration.emailField).fill(email);
        await page.locator(registration.passwordField).fill('Cypress12');
        await page.locator(registration.signUpButton).click();
        
        await expect(page.locator(header.navbarLinks)).toBeVisible();
        await expect(page.locator(header.navbarLinks)).toHaveCount(4);
        await expect(page.locator(header.navbarLinks)).toContainText('cy');
    });

    test('check registration request body and response', async ({ page }) => {
        // Set up network interception
        const responsePromise = page.waitForResponse(response => 
            response.url().includes('/api/users') && response.request().method() === 'POST'
        );

        await page.locator(registration.usernameField).fill(username);
        await page.locator(registration.emailField).fill(email);
        await page.locator(registration.passwordField).fill('Cypress12');
        await page.locator(registration.passwordField).press('Enter');

        // Wait for the API response
        const response = await responsePromise;
        const requestBody = response.request().postDataJSON();
        const responseBody = await response.json();

        // Check request body
        expect(requestBody.user.email).toBe(email);
        expect(requestBody.user.password).toBe('Cypress12');
        expect(requestBody.user.username).toBe(username);
        
        // Check response body
        expect(responseBody.user.email).toBe(email);
        expect(responseBody.user.token).toBeTruthy();

        await expect(page.locator(header.navbarLinks)).toBeVisible();
        await expect(page.locator(header.navbarLinks)).toHaveCount(4);
        await expect(page.locator(header.navbarLinks)).toContainText('cy');
    });
});


