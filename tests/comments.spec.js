




import { test, expect } from '@playwright/test';
import { ApiHelpers } from '../utils/api-helpers.js';
import article from '../selectors/article.css.js';

test.describe('Comments', () => {
    let userCredentials;
    let articleSlug;

    test.beforeEach(async ({ page, request, context }) => {
        // Register and login user
        const apiHelpers = new ApiHelpers(request);
        userCredentials = await apiHelpers.register();
        
        // Set authentication in local storage
        await context.addInitScript((tokenData) => {
            window.localStorage.setItem('loggedUser', JSON.stringify(tokenData));
        }, userCredentials.tokenData);

        // Create article using API
        const articleData = await apiHelpers.createArticle(userCredentials.token);
        articleSlug = articleData.article.slug;

        // Set up network interception for comments request
        const commentsResponsePromise = page.waitForResponse(response => 
            response.url().includes('/api/articles/') && 
            response.url().includes('/comments') && 
            response.request().method() === 'GET'
        );

        await page.goto(`/article/${articleSlug}`);
        
        // Wait for comments to be loaded before starting with tests
        await commentsResponsePromise;
    });

    test('can add a comment to article', async ({ page }) => {
        await expect(page.locator(article.comments)).toHaveCount(0);
        
        await page.locator(article.commentField).fill('Cypress comment');
        
        await expect(page.locator(article.postCommentButton)).toContainText('Post Comment');
        await page.locator(article.postCommentButton).click();
        
        await expect(page.locator(article.comments)).toBeVisible();
        await expect(page.locator(article.comments)).toHaveCount(1);
        
        await expect(page.locator(article.commentField)).toHaveValue('');
        
        await expect(page.locator(article.commentUsername)).toBeVisible();
        await expect(page.locator(article.commentUsername)).toHaveText(userCredentials.username);
    });
});




