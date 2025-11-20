const { test, expect } = require('@playwright/test');

test('purchase flow: login, add iPhone X to cart and verify at checkout', async ({ page }) => {
  const username = process.env.PLAYWRIGHT_USERNAME || 'rahulshettyacademy';
  const password = process.env.PLAYWRIGHT_PASSWORD || 'learning';

  await page.goto('https://rahulshettyacademy.com/loginpagePractise/');
  await page.fill('input[name="username"]', username);
  await page.fill('input[name="password"]', password);

  await Promise.all([
    page.waitForNavigation({ waitUntil: 'networkidle', timeout: 10000 }).catch(() => {}),
    page.click('#signInBtn')
  ]);

  // Navigate to shop
  await page.click('text=Shop');
  await page.waitForSelector('.card, .product', { timeout: 10000 });

  // Find product card that contains iPhone X (handle capitalization) and click its Add button
  const productCard = page.locator('.card:has-text("iPhone X"), .card:has-text("iphone X"), .product:has-text("iPhone X"), .product:has-text("iphone X")').first();
  await expect(productCard).toBeVisible({ timeout: 5000 });
  // Click the button inside the product card that contains the word "Add"
  await productCard.locator('button:has-text("Add")').first().click();

  // Go to Checkout / Cart page
  await page.click('text=Checkout');
  await page.waitForSelector('table, .cart', { timeout: 5000 });

  // Confirm product added to cart
  const cartText = await page.locator('table, .cart').innerText().catch(() => '');
  expect(cartText.toLowerCase()).toContain('iphone x');

  // Proceed to checkout/purchase page
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'networkidle', timeout: 10000 }).catch(() => {}),
    page.click('button:has-text("Checkout"), text=Checkout')
  ]);

  // Enter country as 'Ind' and select 'India' from suggestions
  const countryInput = page.locator('input#country, input[name="country"], input[placeholder*="Country"]');
  if (await countryInput.count()) {
    await countryInput.fill('Ind');
  } else {
    await page.fill('input[placeholder="Select Country"], input[placeholder*="Country"]', 'Ind').catch(() => {});
  }
  // wait for suggestion and click 'India'
  await page.waitForSelector('text=India', { timeout: 7000 });
  await page.click('text=India');

  // Click the terms checkbox and Purchase (use robust locators)
  const termsCheckbox = page.locator('input[type="checkbox"], input#terms, input[name="terms"]');
  if (await termsCheckbox.count()) {
    const cb = termsCheckbox.first();
    await cb.scrollIntoViewIfNeeded();
    if (!(await cb.isChecked())) {
      // try check() first, fall back to click()
      await cb.check({ timeout: 5000 }).catch(async () => { await cb.click({ timeout: 5000 }).catch(() => {}); });
    }
  }

  // Click Purchase button reliably
  const purchaseBtn = page.locator('button:has-text("Purchase"), input[value="Purchase"], button[type="submit"]').first();
  await expect(purchaseBtn).toBeVisible({ timeout: 7000 });
  await purchaseBtn.click();

  // Verify success message
  await page.waitForSelector('.alert-success, text=Success, .alert', { timeout: 10000 });
  const success = await page.locator('.alert-success, text=Success, .alert').first().innerText().catch(() => '');
  expect(success.toLowerCase()).toContain('success');
});
