






import { test, expect } from '@playwright/test';
import { ApiHelpers } from '../utils/api-helpers.js';
import profile from '../selectors/profile.css.js';

test.describe('Profile page', () => {
    let userCredentials;

    test.beforeEach(async ({ request, context }) => {
        // Register and login user
        const apiHelpers = new ApiHelpers(request);
        userCredentials = await apiHelpers.register();
        
        // Set authentication in local storage
        await context.addInitScript((tokenData) => {
            window.localStorage.setItem('loggedUser', JSON.stringify(tokenData));
        }, userCredentials.tokenData);
    });

    test('contains correct elements', async ({ page }) => {
        await page.goto(`/profile/${userCredentials.username}`);
        
        await expect(page.locator(profile.editProfileButton)).toBeVisible();
        await expect(page.locator(profile.editProfileButton)).toHaveAttribute('href', '#/settings');
        
        await expect(page.locator(profile.userInfoArea)).toBeVisible();
        
        await expect(page.locator(profile.myArticlesTab)).toBeVisible();
        await expect(page.locator(profile.myArticlesTab)).toHaveCSS('color', 'rgb(92, 184, 92)');
        
        await expect(page.locator(profile.favouritedArticlesTab)).toBeVisible();
    });

    test('can see created articles', async ({ page, request }) => {
        // Create article using API
        const apiHelpers = new ApiHelpers(request);
        await apiHelpers.createArticle(userCredentials.token);

        await page.goto(`/profile/${userCredentials.username}`);
        
        await expect(page.locator(profile.articles)).toBeVisible();
        await expect(page.locator(profile.articles)).toHaveCount(1);
        await expect(page.locator(profile.articles)).toContainText('My post title');
    });

    test('can see favorited articles', async ({ page, request }) => {
        const apiUrl = 'https://training.bigbyte.academy/api';
        
        // Create article using API
        const apiHelpers = new ApiHelpers(request);
        const articleData = await apiHelpers.createArticle(userCredentials.token);
        const slug = articleData.article.slug;

        // Add newly created article to favorites using API
        const favoriteResponse = await request.post(`${apiUrl}/articles/${slug}/favorite`, {
            headers: {
                Authorization: `Token ${userCredentials.token}`
            }
        });
        expect(favoriteResponse.status()).toBe(200);

        await page.goto(`/profile/${userCredentials.username}`);
        await page.locator(profile.favouritedArticlesTab).click();
        
        await expect(page.locator(profile.articles)).toBeVisible();
        await expect(page.locator(profile.articles)).toHaveCount(1);
        await expect(page.locator(profile.articles)).toContainText('My post title');
    });

    test('can see favorited articles - mock response', async ({ page }) => {
        // Mock favorited articles list
        await page.route(`/api/articles?favorited=${userCredentials.username}&&limit=3*`, async route => {
            const favoritedListData = await import('../fixtures/favorited_list.json', { assert: { type: 'json' } });
            await route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify(favoritedListData.default)
            });
        });

        await page.goto(`/profile/${userCredentials.username}`);
        await page.locator(profile.favouritedArticlesTab).click();
        
        await expect(page.locator(profile.articles)).toBeVisible();
        await expect(page.locator(profile.articles)).toHaveCount(1);
        await expect(page.locator(profile.articles)).toContainText('My Cypress article');
    });
});






