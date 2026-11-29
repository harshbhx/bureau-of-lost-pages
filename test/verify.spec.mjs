// What a judge does: invented URLs must return 404 with the page, the way home must work from a
// fresh tab, the whole flow must work by keyboard and with reduced motion, and axe must pass.
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const watchErrors = (page) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  page.on('console', (m) => {
    // The document itself answers 404 on purpose; Chrome logs that as a failed resource.
    if (m.type() === 'error' && !/status of 404/.test(m.text())) errors.push(m.text());
  });
  page.on('response', (r) => {
    if (r.status() >= 400 && r.request().resourceType() !== 'document') errors.push(`${r.status()} ${r.url()}`);
  });
  return errors;
};

for (const path of ['/prcing', '/qwzx-plok', '/about-us', '/wp-admin', '/a/b/c/d']) {
  test(`${path} returns 404 with the post office and passes axe`, async ({ page }) => {
    const errors = watchErrors(page);
    const res = await page.goto(path);
    expect(res.status()).toBe(404);
    await expect(page.locator('h1')).toContainText('404');
    await expect(page.locator('#ways-out a[href="/"]')).toBeVisible();
    const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    const bad = axe.violations.filter((v) => ['serious', 'critical'].includes(v.impact));
    expect(bad.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`)).toEqual([]);
    expect(errors).toEqual([]);
  });
}

test('home works from a fresh tab with no history, and Back is hidden', async ({ page }) => {
  await page.goto('/nowhere-at-all');
  await expect(page.locator('#back-btn')).toBeHidden();
  await page.click('#ways-out a[href="/"]');
  await expect(page).toHaveURL(/\/$/);
});

test('quick link is there before any interaction', async ({ page }) => {
  await page.goto('/prcing');
  await expect(page.locator('#quick a[href="/pricing"]')).toBeVisible();
});

test('keyboard only: bell → tile → lift → deliver', async ({ page }) => {
  await page.goto('/prcing');
  await page.locator('#bell').focus();
  await page.keyboard.press('Enter');
  const tile = page.locator('.tile').first();
  await expect(tile).toBeFocused({ timeout: 3000 });
  await page.keyboard.press('Enter');
  await expect(page.locator('#lift')).toBeFocused({ timeout: 3000 });
  await page.keyboard.press('Enter');
  await expect(page.locator('#note')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.locator('#note a[href="/pricing"]')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/pricing$/);
});

test('reduced motion: the whole flow still works', async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.goto('/contcat');
  await page.click('#bell');
  await page.click('.tile');
  await page.click('#lift');
  await expect(page.locator('#note a[href="/contact"]')).toBeVisible();
  await ctx.close();
});

test('no-JS visitors still get the sign, ways out and every page', async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false });
  const page = await ctx.newPage();
  const res = await page.goto('/prcing');
  expect(res.status()).toBe(404);
  await expect(page.locator('h1')).toContainText('404');
  await expect(page.locator('main a[href="/pricing"]')).toHaveCount(1);
  await ctx.close();
});

test('three languages switch in place', async ({ page }) => {
  await page.goto('/abuot');
  await page.click('[data-lang="es"]');
  await expect(page.locator('h1')).toContainText('remitente');
  await page.click('[data-lang="hi"]');
  await expect(page.locator('html')).toHaveAttribute('lang', 'hi');
});

test('real pages return 200', async ({ request }) => {
  for (const p of ['/', '/pricing', '/about/team', '/sitemap', '/search']) {
    expect((await request.get(p)).status(), p).toBe(200);
  }
  for (const p of ['/404', '/404.html', '/api/nope']) expect((await request.get(p)).status(), p).toBe(404);
});
