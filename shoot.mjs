// Goldleaf Hollow v3 — screenshot the 4 shot presets with Playwright-core
// (proven pattern from v2: playwright-core via bcg-tools, ms-playwright
// chromium cache, swiftshader flags). Serves game/ on :8000 first.
// Usage: node serve.ts & node shoot.mjs

import { createRequire } from 'node:module';
const require = createRequire('/home/hatch/workspace/bcg-tools/');
const { chromium } = require('playwright-core');
import { mkdirSync, statSync, rmSync } from 'node:fs';
import { execSync } from 'node:child_process';

const SHOTS = ['title', 'plant', 'market', 'dusk'];
const OUT = ['1-title', '2-plant', '3-market', '4-dusk'];
mkdirSync('screenshots', { recursive: true });

const browser = await chromium.launch({
  args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});
const page = await browser.newPage({ viewport: { width: 1280, height: 640 } });
for (let i = 0; i < SHOTS.length; i++) {
  const shot = SHOTS[i];
  await page.goto(`http://localhost:8000/?shot=${shot}`, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__readyDone === true, null, { timeout: 15000 }).catch(() => console.log(shot, 'ready timeout'));
  await page.waitForTimeout(2500);
  await page.screenshot({ path: `screenshots/${OUT[i]}.png` });
  console.log(shot, 'png ok');
}
await browser.close();

// Convert to JPG, stepping quality down until each is <= 256 KiB.
for (const name of OUT) {
  let q = 88;
  for (;;) {
    execSync(`python3 -c "from PIL import Image; Image.open('screenshots/${name}.png').convert('RGB').save('screenshots/${name}.jpg', 'JPEG', quality=${q})"`);
    const size = statSync(`screenshots/${name}.jpg`).size;
    console.log(name, 'jpg q' + q, size, 'bytes');
    if (size <= 256000 || q <= 60) break;
    q -= 8;
  }
  rmSync(`screenshots/${name}.png`);
}
