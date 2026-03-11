


import { test, expect } from '@playwright/test';
import { ApiHelpers } from '../utils/api-helpers.js';
import header from '../selectors/header.css.js';

test.describe('Header', () => {
    test('contains correct elements when logged out', async ({ page }) => {
        // When visit is empty, it will visit baseUrl
        await page.goto('');
        
        await expect(page.locator(header.navbarLinks)).toBeVisible();
        await expect(page.locator(header.navbarLinks)).toHaveCount(3);
        await expect(page.locator(header.navbarLinks)).toContainText('Login');
        await expect(page.locator(header.navbarLinks)).toContainText('Home');
        await expect(page.locator(header.navbarLinks)).toContainText('Sign up');
    });

    test('contains correct elements when logged in', async ({ page, request, context }) => {
        // Register and login user
        const apiHelpers = new ApiHelpers(request);
        const userCredentials = await apiHelpers.register();
        
        // Set authentication in local storage
        await context.addInitScript((tokenData) => {
            window.localStorage.setItem('loggedUser', JSON.stringify(tokenData));
        }, userCredentials.tokenData);

        await page.goto('');
        
        await expect(page.locator(header.navbarLinks)).toBeVisible();
        await expect(page.locator(header.navbarLinks)).toHaveCount(4);
        await expect(page.locator(header.navbarLinks)).toContainText('Home');
        await expect(page.locator(header.navbarLinks)).toContainText('New Article');
        await expect(page.locator(header.navbarLinks)).toContainText('Settings');
        await expect(page.locator(header.navbarLinks)).toContainText('cy');
    });
});



