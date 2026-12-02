// Goldleaf Hollow v3 — entry point: canvas setup, the game loop, input,
// and the render order. The scene is a generated illustration (one per
// season) with code-drawn beds, crops, animals and HUD on top.

import { VIEW_W, VIEW_H, CROPS, CROP_ORDER, TOOLS } from './config.js';
import {
  newGame, seasonOf, seasonDay, weatherOf, isMarketDay, endDay, checkQuests,
  buySeed, sellAll, say,
} from './world.js';
import {
  loadBackdrops, drawBackdrop, drawBed, drawButterflies, drawRain, drawSnow,
  drawLeaves, drawFireflies, drawChicken, drawCoop, drawBeehive, drawCompost,
  COOP_POS, HIVE_POS, COMPOST_POS, rr,
} from './render.js';
import {
  drawTopBar, drawGoalBar, drawQuestBoard, drawAlmanac, drawToolbar, drawToast,
  drawEndScreen, MUSIC_RECT, END_DAY_RECT, TOOL_RECTS, SEED_RECTS, BASKET_RECT,
} from './hud.js';
import { drawGardener, gardenerFor } from './gardener.js';
import { handleCanvasPointer, inRect } from './input.js';
import { sfx, startMusic, toggleMusic, isMusicOn, ensureAudio } from './audio.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW_W;
canvas.height = VIEW_H;

let state = newGame();
state.musicOn = true;

function render() {
  const t = state.time;
  const season = seasonOf(state);
  drawBackdrop(ctx, season.id);
  if (state.screen === 'title') {
    // The garden behind the title: empty beds + gardener, then the overlay.
    for (let i = 0; i < 18; i++) drawBed(ctx, state, i, t);
    drawGardener(ctx, state.gardener.x, state.gardener.y, { ...gardenerFor(state), t, scale: 1.4 });
    drawTitleScreen(ctx, t);
    return;
  }
  for (let i = 0; i < 18; i++) drawBed(ctx, state, i, t);
  drawCoop(ctx, COOP_POS.x, COOP_POS.y, t);
  drawBeehive(ctx, HIVE_POS.x, HIVE_POS.y, t);
  drawCompost(ctx, COMPOST_POS.x, COMPOST_POS.y);
  for (const c of state.chickens) drawChicken(ctx, c, t);
  const g = gardenerFor(state);
  drawGardener(ctx, state.gardener.x, state.gardener.y, { ...g, t, scale: 1.3 });
  if (season.id === 'spring' || season.id === 'summer') drawButterflies(ctx, t);
  drawRain(ctx, state, t);
  drawSnow(ctx, state, t);
  drawLeaves(ctx, state, t);
  drawFireflies(ctx, state, t);
  drawQuestBoard(ctx, state);
  drawAlmanac(ctx, state);
  drawTopBar(ctx, state);
  drawGoalBar(ctx, state);
  drawToolbar(ctx, state);
  drawToast(ctx, state);
  if (state.over) drawEndScreen(ctx, state);
}

function drawTitleScreen(ctx, t) {
  // Dark bands top and bottom so the title text reads over the painting.
  const topG = ctx.createLinearGradient(0, 0, 0, 300);
  topG.addColorStop(0, 'rgba(20,12,6,0.72)');
  topG.addColorStop(1, 'rgba(20,12,6,0)');
  ctx.fillStyle = topG;
  ctx.fillRect(0, 0, VIEW_W, 300);
  const botG = ctx.createLinearGradient(0, 420, 0, VIEW_H);
  botG.addColorStop(0, 'rgba(20,12,6,0)');
  botG.addColorStop(1, 'rgba(20,12,6,0.78)');
  ctx.fillStyle = botG;
  ctx.fillRect(0, 420, VIEW_W, 220);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe066';
  ctx.font = 'bold 62px Georgia, serif';
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 12;
  ctx.fillText('GOLDLEAF HOLLOW', VIEW_W / 2, 120);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#fff';
  ctx.font = '20px Georgia, serif';
  ctx.fillText('4 seasons · 8 crops · 18 beds · 8 quests · bees & chickens · market days', VIEW_W / 2, 158);
  ctx.fillStyle = '#ffe9b8';
  ctx.font = 'italic 17px Georgia, serif';
  ctx.fillText('Plant, water, harvest — earn 500 coins before Winter ends.', VIEW_W / 2, 186);

  // Feature chips.
  const chips = ['🌱 PLANT 8 CROPS', '💧 WATER & HARVEST', '🛖 MARKET DAY 1.5×', '🐝 BEES +5c · 🐔 HENS LAY EGGS'];
  const widths = chips.map((c) => { ctx.font = 'bold 14px Georgia, serif'; return ctx.measureText(c).width + 28; });
  const total = widths.reduce((a, b) => a + b, 0) + 30;
  let cx = (VIEW_W - total) / 2;
  chips.forEach((c, i) => {
    ctx.fillStyle = 'rgba(46,32,18,0.85)';
    rr(ctx, cx, 218, widths[i], 34, 17);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,220,140,0.7)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#ffe066';
    ctx.font = 'bold 14px Georgia, serif';
    ctx.fillText(c, cx + widths[i] / 2, 240);
    cx += widths[i] + 10;
  });

  // Pulsing start prompt.
  const pulse = 0.65 + 0.35 * Math.sin(t * 3);
  ctx.fillStyle = `rgba(255, 224, 102, ${pulse})`;
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText('— PRESS SPACE OR CLICK TO START GARDENING —', VIEW_W / 2, 560);
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.font = '14px Georgia, serif';
  ctx.fillText('Click a bed to plant · Q / W / E switch tools · 1–8 pick seeds · Click the market stall to sell', VIEW_W / 2, 592);
  ctx.textAlign = 'left';
}

function renderOnce(t) {
  state.time = t;
  state.musicOn = isMusicOn();
  render();
}

// --- Input ---
function startGame() {
  ensureAudio();
  startMusic();
  state.screen = 'game';
  say(state, 'Welcome to Goldleaf Hollow! Plant a seed in a bed to begin.');
  sfx.click();
}

let lastSeedClick = { id: null, at: 0 };

canvas.addEventListener('pointerdown', (e) => {
  const rect = canvas.getBoundingClientRect();
  const x = (e.clientX - rect.left) * (VIEW_W / rect.width);
  const y = (e.clientY - rect.top) * (VIEW_H / rect.height);
  if (state.screen === 'title') { startGame(); return; }
  if (state.over) return;
  ensureAudio();
  if (inRect(x, y, MUSIC_RECT)) { toggleMusic(); sfx.click(); return; }
  if (inRect(x, y, END_DAY_RECT)) { endDay(state); sfx.dayEnd(); checkQuests(state); return; }
  for (const [id, r] of Object.entries(TOOL_RECTS)) {
    if (inRect(x, y, r)) { state.selectedTool = id; sfx.click(); return; }
  }
  for (const id of CROP_ORDER) {
    const r = SEED_RECTS[id];
    if (inRect(x, y, r)) {
      const now = performance.now();
      if (lastSeedClick.id === id && now - lastSeedClick.at < 350) {
        if (buySeed(state, id, 1)) sfx.coin();
        lastSeedClick = { id: null, at: 0 };
      } else {
        state.selectedSeed = id;
        sfx.click();
        lastSeedClick = { id, at: now };
      }
      return;
    }
  }
  if (inRect(x, y, BASKET_RECT)) {
    const total = sellAll(state);
    if (total > 0) sfx.coin();
    return;
  }
  const handled = handleCanvasPointer(state, x, y, sfx);
  if (!handled) {
    // Walk the gardener to the lawn spot clicked.
    state.target = { x: Math.max(230, Math.min(1250, x)), y: Math.max(390, Math.min(480, y)) };
  }
});

window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (state.screen === 'title' && (k === ' ' || k === 'enter')) { startGame(); e.preventDefault(); return; }
  if (state.over && k === 'r') { state = newGame(); state.musicOn = isMusicOn(); return; }
  if (state.screen !== 'game' || state.over) return;
  if (k === 'q') { state.selectedTool = 'water'; sfx.click(); }
  else if (k === 'w') { state.selectedTool = 'plant'; sfx.click(); }
  else if (k === 'e') { state.selectedTool = 'harvest'; sfx.click(); }
  else if (k >= '1' && k <= '8') { state.selectedSeed = CROP_ORDER[Number(k) - 1]; sfx.click(); }
  else if (k === ' ' || k === 'enter') { endDay(state); sfx.dayEnd(); checkQuests(state); e.preventDefault(); }
  else if (k === 'm') { toggleMusic(); }
  else if (k.startsWith('arrow')) {
    e.preventDefault();
    const g = state.gardener;
    const step = 28;
    const nx = g.x + (k === 'arrowright' ? step : k === 'arrowleft' ? -step : 0);
    const ny = g.y + (k === 'arrowdown' ? step : k === 'arrowup' ? -step : 0);
    state.target = { x: Math.max(230, Math.min(1250, nx)), y: Math.max(390, Math.min(480, ny)) };
  }
});

// --- Loop ---
let last = performance.now();
function tick(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  state.time += dt;
  const g = state.gardener;
  if (state.target && state.screen === 'game' && !state.over) {
    const dx = state.target.x - g.x;
    const dy = state.target.y - g.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 4) {
      const speed = 190 * dt;
      g.x += (dx / dist) * Math.min(speed, dist);
      g.y += (dy / dist) * Math.min(speed, dist);
      g.dir = dx >= 0 ? 1 : -1;
      g.moving = true;
    } else {
      g.moving = false;
      state.target = null;
    }
  } else {
    g.moving = false;
  }
  for (const c of state.chickens) {
    if (Math.random() < 0.002) c.dir *= -1;
  }
  checkQuests(state);
  state.musicOn = isMusicOn();
  render();
  requestAnimationFrame(tick);
}

// --- Boot: backdrops first, then the loop. Shots wait on __readyDone. ---
window.__ready = loadBackdrops().then(() => {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (shot) applyShot(state, shot);
  renderOnce(0.6);
  window.__readyDone = true;
  requestAnimationFrame(tick);
}).catch((e) => { window.__bootError = String(e); console.error(e); });
window.__renderOnce = renderOnce;
window.__state = () => state;
