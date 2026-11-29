import { expect, test } from '@playwright/test';

test('Contact support card opens the themed Buy Me Soda page', async ({ page }) => {
  await page.goto('/contact');

  await expect(page.getByRole('heading', { name: 'Support my work' })).toBeVisible();
  const action = page.getByRole('link', { name: 'Buy me a soda (opens in a new tab)' });

  await expect(action).toBeVisible();
  await expect(action).toHaveAttribute('href', 'https://buymesoda.com/6WHOMFPSVYObEi5QbQTDPxWdQPM2');
  await expect(action).toHaveAttribute('target', '_blank');
  await expect(action).toHaveAttribute('rel', 'noopener noreferrer');
  await expect(page.locator('script[src*="paypal.com"]')).toHaveCount(0);
});
