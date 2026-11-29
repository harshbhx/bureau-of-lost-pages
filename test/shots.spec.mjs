// Screenshots of every state at phone, tablet and desktop widths (saved to shots/, git-ignored),
// plus an axe check of each state after interaction.
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const WIDTHS = [360, 768, 1440];
const CASES = [
  ['found-tiles', '/prcing'],
  ['found-alias', '/about-us'],
  ['maybe', '/pr'],
  ['none', '/qwzx-plok'],
  ['bot', '/wp-admin'],
];

for (const w of WIDTHS) {
  for (const [name, path] of CASES) {
    test(`${name} @${w}`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: w < 600 ? 800 : 900 });
      await page.goto(path);
      await page.screenshot({ path: `shots/${w}-${name}-1-arrive.png`, fullPage: true });
      await page.click('#bell');
      await page.waitForTimeout(1300);
      await page.screenshot({ path: `shots/${w}-${name}-2-read.png`, fullPage: true });
      if (await page.locator('#fix-all').isVisible()) await page.click('#fix-all');
      else if (await page.locator('.tile').count()) await page.locator('.tile').first().click({ force: true });
      else if (await page.locator('#readdress').isVisible()) await page.click('#readdress');
      await page.waitForTimeout(900);
      await page.click('#lift');
      await page.waitForTimeout(900);
      await page.screenshot({ path: `shots/${w}-${name}-3-note.png`, fullPage: true });
      const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
      expect(axe.violations.map((v) => `${v.impact} ${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`)).toEqual([]);
    });
  }
}
