



import { test, expect } from '@playwright/test';
import { ApiHelpers } from '../utils/api-helpers.js';
import editor from '../selectors/editor.css.js';
import article from '../selectors/article.css.js';

test.describe('Article', () => {
    const seeMoreLink = 'https://github.com/helenanull/cypress-example';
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

    test('can create a new article', async ({ page }) => {
        const uniqueTitle = `Title cy${Math.random().toString().slice(2, 8)}`;

        await page.goto('/editor/');
        await page.locator(editor.titleField).fill(uniqueTitle);
        await page.locator(editor.aboutField).fill('Cypress');
        await page.locator(editor.bodyField).fill(`Simple automation project ${seeMoreLink}`);
        await page.locator(editor.publishButton).click();
        
        await expect(page.locator(article.title)).toBeVisible();
        await expect(page.locator(article.title)).toHaveText(uniqueTitle);
        
        // Check there are no tags added
        await expect(page.locator(article.tags)).not.toBeVisible();
    });

    test('can add tags to article', async ({ page }) => {
        const uniqueTitle = `Title cy${Math.random().toString().slice(2, 8)}`;

        await page.goto('/editor/');
        await page.locator(editor.titleField).fill(uniqueTitle);
        await page.locator(editor.aboutField).fill('Cypress');
        await page.locator(editor.bodyField).fill(`Simple automation project ${seeMoreLink}`);
        await page.locator(editor.tagsField).fill('cypress, automation, training');
        await page.locator(editor.publishButton).click();
        
        await expect(page.locator(article.title)).toBeVisible();
        await expect(page.locator(article.title)).toHaveText(uniqueTitle);
        
        await expect(page.locator(article.tags)).toBeVisible();
        await expect(page.locator(article.tags)).toHaveCount(3);
        await expect(page.locator(article.tags)).toContainText('cypress');
        await expect(page.locator(article.tags)).toContainText('automation');
        await expect(page.locator(article.tags)).toContainText('training');
    });

    test('logged out user can see article page', async ({ page, request, context }) => {
        // Create article using API
        const apiHelpers = new ApiHelpers(request);
        const articleData = await apiHelpers.createArticle(userCredentials.token);
        const slug = articleData.article.slug;

        // Log out to visit article as logged out user
        await context.clearCookies();
        await context.clearPermissions();
        await page.evaluate(() => {
            window.localStorage.clear();
        });

        await page.goto(`/article/${slug}`);
        
        await expect(page.locator(article.title)).toBeVisible();
        await expect(page.locator(article.banner)).toBeVisible();
        await expect(page.locator(article.author)).toBeVisible();
        await expect(page.locator(article.author)).toHaveText(userCredentials.username);
        await expect(page.locator(article.followButton)).toBeVisible();
        await expect(page.locator(article.followButton)).toContainText('Followers');
        await expect(page.locator(article.favoriteButton)).toBeVisible();
        await expect(page.locator(article.body)).toBeVisible();
        await expect(page.locator(article.commentTextForLoggedOutUsers)).toBeVisible();
        await expect(page.locator(article.commentTextForLoggedOutUsers)).toContainText('add comments on this article.');
        await expect(page.locator(article.actions)).toBeVisible();
    });

    test('can edit an article', async ({ page, request }) => {
        // Create article using API shortcut
        const apiHelpers = new ApiHelpers(request);
        const articleData = await apiHelpers.createArticle(userCredentials.token);
        const slug = articleData.article.slug;

        await page.goto(`/editor/${slug}`);
        
        await expect(page.locator(editor.titleField)).toBeVisible();
        await expect(page.locator(editor.aboutField)).toBeVisible();
        await expect(page.locator(editor.aboutField)).toHaveValue(seeMoreLink);
        
        await page.locator(editor.bodyField).clear();
        await page.locator(editor.bodyField).fill(`Test can edit an article. ${seeMoreLink}`);
        await page.locator(editor.publishButton).click();
        
        await expect(page).toHaveURL(/.*\/article\/my-post-title-.*/);
        await expect(page.locator(article.title)).toBeVisible();
        await expect(page.locator(article.body)).toBeVisible();
        await expect(page.locator(article.body)).toHaveText(`Test can edit an article. ${seeMoreLink}`);
    });

    test('can delete an article', async ({ page, request }) => {
        // Set up network interception for delete request
        const deleteResponsePromise = page.waitForResponse(response => 
            response.url().includes('/api/articles/') && response.request().method() === 'DELETE'
        );

        // Create article using API shortcut
        const apiHelpers = new ApiHelpers(request);
        const articleData = await apiHelpers.createArticle(userCredentials.token);
        const slug = articleData.article.slug;

        await page.goto(`/article/${slug}`);
        
        await expect(page.locator(article.title)).toBeVisible();
        await page.locator(article.deleteButton).click();
        
        // Wait for delete request to complete
        await deleteResponsePromise;
        
        await expect(page).toHaveURL('https://training.bigbyte.academy/#/');
    });
});




