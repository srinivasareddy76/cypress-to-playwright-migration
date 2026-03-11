
import { test, expect } from '@playwright/test';
import { ApiHelpers } from '../utils/api-helpers.js';
import login from '../selectors/login.css.js';
import header from '../selectors/header.css.js';

test.describe('Login', () => {
    test.describe('unsuccessful', () => {
        test('can see error message when username/password incorrect', async ({ page }) => {
            await page.goto('/login');

            await page.locator(login.emailField).fill('random@test.com');
            await page.locator(login.passwordField).fill('random_pass');
            
            await expect(page.locator(login.signInButton)).toHaveText('Login');
            await page.locator(login.signInButton).click();
            
            await expect(page.locator(login.errorMessages)).toBeVisible();
            await expect(page.locator(login.errorMessages)).toContainText('Email not found sign in first');
        });
    });

    test.describe('successful', () => {
        let userCredentials;

        test.beforeEach(async ({ request, context }) => {
            // Create a new user using API
            const apiHelpers = new ApiHelpers(request);
            userCredentials = await apiHelpers.register();
            
            // Clear cookies and local storage
            await context.clearCookies();
            await context.clearPermissions();
        });

        test('can log in', async ({ page }) => {
            const password = 'Cypress123';

            await page.goto('/login');

            await page.locator(login.emailField).fill(userCredentials.email);
            await page.locator(login.passwordField).fill(password);
            await page.locator(login.signInButton).click();
            
            await expect(page.locator(header.navbarLinks)).toBeVisible();
            await expect(page.locator(header.navbarLinks)).toHaveCount(4);
            await expect(page.locator(header.navbarLinks)).toContainText('cy');
        });
    });
});

