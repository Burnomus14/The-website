import { expect, test } from '@playwright/test';

test('Contact support card opens the themed Buy Me Soda page', async ({ page }) => {
  await page.goto('/contact', { waitUntil: 'domcontentloaded' });

  await expect(page.getByRole('heading', { name: 'Support my work' })).toBeVisible();
  await expect(page.locator('.page').first()).toHaveCSS('font-family', /One UI Sans/);
  const action = page.getByRole('link', { name: 'Buy Me Soda (opens in a new tab)' });
  const icon = page.locator('.donation-icon');

  await expect(action).toBeVisible();
  await expect(action).toHaveClass(/donation-card/);
  await expect(action).toHaveAttribute('href', 'https://buymesoda.com/6WHOMFPSVYObEi5QbQTDPxWdQPM2');
  await expect(action).toHaveAttribute('target', '_blank');
  await expect(action).toHaveAttribute('rel', 'noopener noreferrer');
  await expect(page.getByRole('button', { name: /buy me a soda/i })).toHaveCount(0);
  await expect(icon).toBeVisible();
  await expect(icon).toHaveAttribute('alt', '');
  await expect.poll(() => icon.evaluate(element => (element as HTMLImageElement).naturalWidth)).toBe(177);
  expect(await action.evaluate(element => getComputedStyle(element).fontFamily)).toContain('One UI Sans');
  await expect(page.locator('script[src*="paypal.com"]')).toHaveCount(0);
});

test('Blog and Shop inherit the site One UI Sans body font', async ({ page }) => {
  for (const route of ['/blog', '/shop']) {
    await page.goto(route, { waitUntil: 'domcontentloaded' });
    const bodyFont = await page.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue('--body').trim()
    );
    expect(bodyFont).toContain('One UI Sans');
  }

  await expect(page.locator('.page').first()).toHaveCSS('font-family', /One UI Sans/);
});
