// Renders public/og-card.html into the 1200x630 share image at public/assets/img/og.png.
// Run with the dev server up: npm run dev, then node tools/og-image.mjs [http://localhost:8787]
import { chromium } from '@playwright/test';

const base = process.argv[2] || 'http://localhost:8787';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.goto(`${base}/og-card`);
// The commemorative stamp for /prcing, drawn by the same code the 404 page uses.
await page.evaluate(async () => {
  const { stampSvg } = await import('/assets/js/issue.js');
  const img = document.getElementById('og-stamp');
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(stampSvg({ address: '/prcing', target: '/pricing', status: 'found' }))}`;
  await img.decode();
});
await page.waitForTimeout(700);
await page.screenshot({ path: new URL('../public/assets/img/og.png', import.meta.url).pathname });
await browser.close();
console.log('wrote public/assets/img/og.png');
