const { test, expect } = require('@playwright/test');

test('rahul shetty login', async ({ page }) => {
  const username = process.env.PLAYWRIGHT_USERNAME || 'rahulshettyacademy';
  const password = process.env.PLAYWRIGHT_PASSWORD || 'learning';
  await page.goto('https://rahulshettyacademy.com/loginpagePractise/');
  await page.waitForSelector('input[name="username"], input#username, input[type="text"]', { timeout: 5000 });
  await page.fill('input[name="username"], input#username, input[type="text"]', username);
  await page.fill('input[name="password"], input#password, input[type="password"]', password);
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'load', timeout: 10000 }).catch(() => {}),
    page.click('input#signInBtn, button#signInBtn, input[value="Sign In"], button[type="submit"]')
  ]);
  expect(page.url()).not.toContain('loginpagePractise');
});
