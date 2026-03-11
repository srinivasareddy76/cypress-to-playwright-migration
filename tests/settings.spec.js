








import { test, expect } from '@playwright/test';
import { ApiHelpers } from '../utils/api-helpers.js';
import settings from '../selectors/settings.css.js';
import profile from '../selectors/profile.css.js';
import header from '../selectors/header.css.js';

test.describe('Settings', () => {
    let userCredentials;

    test.beforeEach(async ({ page, request, context }) => {
        // Register and login user
        const apiHelpers = new ApiHelpers(request);
        userCredentials = await apiHelpers.register();
        
        // Set authentication in local storage
        await context.addInitScript((tokenData) => {
            window.localStorage.setItem('loggedUser', JSON.stringify(tokenData));
        }, userCredentials.tokenData);

        await page.goto('/settings');
    });

    test('can update settings', async ({ page }) => {
        const logoLink = 'https://media.giphy.com/media/jpbnoe3UIa8TU8LM13/giphy.gif';
        const username = `updated_cy${Math.random().toString().slice(2, 8)}`;

        await expect(page.locator(settings.title)).toBeVisible();
        await expect(page.locator(settings.title)).toContainText('Your Settings');
        
        await page.locator(settings.imageField).clear();
        await page.locator(settings.imageField).fill(logoLink);
        
        await page.locator(settings.usernameField).clear();
        await page.locator(settings.usernameField).fill(username);
        
        await page.locator(settings.bioField).fill('update settings');
        await page.locator(settings.submitButton).click();
        
        await expect(page.locator(header.navbarLinks)).toBeVisible();
        await expect(page.locator(header.navbarLinks)).toHaveCount(4);
        await expect(page.locator(header.navbarLinks)).toContainText('updated_cy');
        
        // Navigate to profile page
        await page.goto(`/profile/${username}`);
        
        await expect(page.locator(profile.savedBio)).toBeVisible();
        await expect(page.locator(profile.savedBio)).toHaveText('update settings');
        
        await expect(page.locator(profile.image)).toHaveCSS('height', '100px');
        await expect(page.locator(profile.image)).toHaveCSS('width', '100px');
        await expect(page.locator(profile.image)).toBeVisible();
        await expect(page.locator(profile.image)).toHaveAttribute('src', logoLink);
    });
});








