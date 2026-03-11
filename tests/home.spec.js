

import { test, expect } from '@playwright/test';
import { ApiHelpers } from '../utils/api-helpers.js';
import home from '../selectors/home.css.js';

test.describe('Home page', () => {
    test('contains correct elements when logged out', async ({ page }) => {
        await page.goto('');
        
        await expect(page.locator(home.feedToggleButtons)).toBeVisible();
        await expect(page.locator(home.feedToggleButtons)).toHaveCount(1);
        await expect(page.locator(home.feedToggleButtons)).toContainText('Global Feed');
        await expect(page.locator(home.feedToggleButtons)).toHaveCSS('color', 'rgb(55, 58, 60)');
        
        await expect(page.locator(home.articles)).toBeVisible();
        const articlesCount = await page.locator(home.articles).count();
        expect(articlesCount).toBeGreaterThanOrEqual(2);
        
        await expect(page.locator(home.sidebar)).toBeVisible();
        await expect(page.locator(home.sidebarTags)).toBeVisible();
        const tagsCount = await page.locator(home.sidebarTags).count();
        expect(tagsCount).toBeGreaterThanOrEqual(3);
    });

    test('contains correct elements when logged in', async ({ page, request, context }) => {
        const apiUrl = 'https://training.bigbyte.academy/api';
        
        // Mock my feed data
        await page.route(`${apiUrl}/articles/feed?limit=10*`, async route => {
            const myFeedData = await import('../fixtures/my_feed.json', { assert: { type: 'json' } });
            await route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify(myFeedData.default)
            });
        });

        // Register and login user
        const apiHelpers = new ApiHelpers(request);
        const userCredentials = await apiHelpers.register();
        
        // Set authentication in local storage
        await context.addInitScript((tokenData) => {
            window.localStorage.setItem('loggedUser', JSON.stringify(tokenData));
        }, userCredentials.tokenData);

        await page.goto('');
        
        await expect(page.locator(home.feedToggleButtons)).toBeVisible();
        await expect(page.locator(home.feedToggleButtons)).toHaveCount(2);
        
        await expect(page.locator(home.articles)).toBeVisible();
        await expect(page.locator(home.articles)).toHaveCount(1);
        
        await expect(page.locator(home.sidebarTags)).toBeVisible();
        const tagsCount = await page.locator(home.sidebarTags).count();
        expect(tagsCount).toBeGreaterThanOrEqual(3);
    });

    test('can see popular tags', async ({ page }) => {
        const apiUrl = 'https://training.bigbyte.academy/api';
        
        // Delay tag request so we can test "loading tags..." text
        await page.route(`${apiUrl}/tags`, async route => {
            // Add delay before responding
            await new Promise(resolve => setTimeout(resolve, 2000));
            await route.continue();
        });

        await page.goto('');
        
        await expect(page.locator(home.sidebar)).toBeVisible();
        await expect(page.locator(home.sidebar)).toContainText('Popular Tags');
        
        await expect(page.locator(home.loadingTagsText)).toBeVisible();
        await expect(page.locator(home.loadingTagsText)).toContainText('Loading tags...');
        
        await expect(page.locator(home.sidebarTags)).not.toBeVisible();
        
        // Wait for loading to complete
        await expect(page.locator(home.loadingTagsText)).not.toBeVisible();
        
        await expect(page.locator(home.sidebarTags)).toBeVisible();
        const tagsCount = await page.locator(home.sidebarTags).count();
        expect(tagsCount).toBeGreaterThanOrEqual(3);
    });
});


