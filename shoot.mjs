// Goldleaf Hollow — REAL-PLAY screenshot bot (REAL-GAME RULE, Dec 2).
// No staged presets: this script plays the live game with real mouse
// clicks, the same inputs a human would make, and photographs the game
// at four real moments. Every coin and crop on screen was earned by
// playing: plant, water, harvest, sell, end the day, repeat.
// Usage: node serve.ts & node shoot.mjs   (serves game/ on :8000 first)

import { createRequire } from 'node:module';
const require = createRequire('/home/hatch/workspace/bcg-tools/');
const { chromium } = require('playwright-core');
import { mkdirSync, statSync, rmSync } from 'node:fs';
import { execSync } from 'node:child_process';

const OUT = ['1-title', '2-plant', '3-market', '4-dusk'];
mkdirSync('screenshots', { recursive: true });

// Geometry mirrors the game's own layout (beds, packets, tools, stall).
const BED = { x0: 242, y0: 140, w: 128, h: 62, gapX: 17, gapY: 13 };
const PACKET = { x: 186, y: 516, w: 100, gap: 4 };
const TOOL_Y = [535, 579, 623]; // water, trowel, basket button centers
const STALL = { x: 1128, y: 438 };
const END_DAY = { x: 1198, y: 32 };

function bedCenter(i) {
  const col = i % 6;
  const row = Math.floor(i / 6);
  return { x: BED.x0 + col * (BED.w + BED.gapX) + BED.w / 2, y: BED.y0 + row * (BED.h + BED.gapY) + BED.h / 2 };
}
function packetCenter(i) {
  return { x: PACKET.x + i * (PACKET.w + PACKET.gap) + PACKET.w / 2, y: 575 };
}

const browser = await chromium.launch({
  args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});
const page = await browser.newPage({ viewport: { width: 1280, height: 640 } });
await page.goto('http://localhost:8000/', { waitUntil: 'load' });
await page.waitForFunction(() => window.__readyDone === true, null, { timeout: 15000 }).catch(() => console.log('ready timeout'));
await page.waitForTimeout(1200);

async function snap(name) {
  await page.screenshot({ path: `screenshots/${name}.png` });
  console.log(name, 'png ok');
}

async function readState() {
  return page.evaluate(() => {
    const s = window.__game.state;
    return {
      screen: s.screen,
      day: s.day,
      coins: s.coins,
      beds: s.beds.map((b) => ({ crop: b.crop, growth: b.growth, watered: b.watered })),
      seeds: { ...s.seeds },
      basket: { ...s.basket },
      basketCount: Object.values(s.basket).reduce((a, n) => a + n, 0),
      marketDay: s.day % 7 === 0,
      quests: Object.keys(s.questsDone).length,
    };
  });
}

async function clickAt(p) {
  await page.mouse.click(p.x, p.y);
}

// 1 — the real title screen, before any input.
await snap('1-title');
await page.keyboard.press('Space');
await page.waitForTimeout(400);
// If the keypress did not start the game (focus), a real click will.
const started = await page.evaluate(() => window.__game.state.screen);
if (started === 'title') {
  await page.mouse.click(640, 320);
  await page.waitForTimeout(400);
}

// Play day by day with real clicks until winter's end.
let shotPlant = false;
let shotMarket = false;
let shotDusk = false;
for (let guard = 0; guard < 40; guard++) {
  const s = await readState();
  if (s.screen === 'over') break;
  const day = s.day;
  const photoDay = (day === 2 && !shotPlant) || (day === 21 && !shotMarket) || (day === 26 && !shotDusk);
  if (photoDay) {
    // Water first (a watering toast, crops still standing), then
    // photograph the morning garden BEFORE anything is harvested.
    await clickAt({ x: 92, y: TOOL_Y[0] }); // watering can
    const wst = await readState();
    for (let i = 0; i < 18; i++) {
      if (wst.beds[i].crop && wst.beds[i].growth < 1 && !wst.beds[i].watered) await clickAt(bedCenter(i));
    }
    await page.waitForTimeout(250);
    if (day === 2) { await snap('2-plant'); shotPlant = true; }
    if (day === 21) { await snap('3-market'); shotMarket = true; }
    if (day === 26) { await snap('4-dusk'); shotDusk = true; }
  }
  // Harvest anything ripe (after the photo on photo days).
  for (let i = 0; i < 18; i++) {
    if (s.beds[i].crop && s.beds[i].growth >= 1) await clickAt(bedCenter(i));
  }
  // Plant every empty bed, rotating crops so the garden stays mixed.
  // Buy a seed first when the packet is empty and the coins allow it.
  let st = await readState();
  for (let i = 0; i < 18; i++) {
    if (st.beds[i].crop) continue;
    const crop = i % 8;
    await clickAt(packetCenter(crop));
    st = await readState();
    const ids = ['sunpetal', 'tomato', 'carrot', 'pumpkin', 'moonberry', 'corn', 'lettuce', 'strawberry'];
    if ((st.seeds[ids[crop]] || 0) <= 0) {
      await page.mouse.click(packetCenter(crop).x, packetCenter(crop).y, { clickCount: 2 });
      await page.waitForTimeout(60);
    }
    await clickAt({ x: 92, y: TOOL_Y[1] }); // trowel
    await clickAt(bedCenter(i));
    st = await readState();
  }
  // Water every planted bed that is still thirsty.
  await clickAt({ x: 92, y: TOOL_Y[0] }); // watering can
  st = await readState();
  for (let i = 0; i < 18; i++) {
    if (st.beds[i].crop && st.beds[i].growth < 1 && !st.beds[i].watered) await clickAt(bedCenter(i));
  }
  // Sell when the basket is worth carrying, or on market days (1.5x).
  st = await readState();
  if (st.basketCount >= 10 || st.marketDay) await clickAt(STALL);
  await page.waitForTimeout(250);
  await clickAt(END_DAY);
  await page.waitForTimeout(300);
}

const final = await readState();
console.log('final:', JSON.stringify(final));
if (!shotPlant || !shotMarket || !shotDusk) console.log('WARNING missing shots:', { shotPlant, shotMarket, shotDusk });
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
