// Goldleaf Hollow v3 — the HUD: top bar, festival goal bar, quest board,
// crop almanac, toolbar (tools + seed packets + harvest basket) and toasts.
// v3 layout is 1280x640: top bar 0–52, goal bar 52–66, scene 66–498,
// toolbar 498–640. The left rail (quests + almanac) fills x 12–212 so the
// illustration's open lawn stays clear for the beds.

import { VIEW_W, VIEW_H, CROPS, CROP_ORDER, QUESTS, TOOLS, FESTIVAL_GOAL } from './config.js';
import { seasonOf, seasonDay, weatherOf, isMarketDay, questsDoneCount, festivalProgress, totalHarvest } from './world.js';
import { rr } from './render.js';

export const TOOLBAR_Y = 498;
export const TOPBAR_H = 52;

// --- Click targets (main.js uses these) ---
export const MUSIC_RECT = { x: 1080, y: 8, w: 36, h: 36 };
export const END_DAY_RECT = { x: 1124, y: 8, w: 144, h: 36 };
export const TOOL_RECTS = {
  water: { x: 12, y: 506, w: 150, h: 38 },
  plant: { x: 12, y: 550, w: 150, h: 38 },
  harvest: { x: 12, y: 594, w: 150, h: 38 },
};
export const SEED_RECTS = {};
CROP_ORDER.forEach((id, i) => {
  SEED_RECTS[id] = { x: 170 + i * 100, y: 506, w: 94, h: 126 };
});
export const BASKET_RECT = { x: 972, y: 506, w: 296, h: 126 };

function panel(ctx, x, y, w, h, fill = 'rgba(46,32,18,0.82)', stroke = 'rgba(255,220,140,0.5)') {
  ctx.fillStyle = fill;
  rr(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

function goldText(ctx, text, x, y, size, color = '#ffe066') {
  ctx.fillStyle = color;
  ctx.font = `bold ${size}px Georgia, serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(text, x, y);
}

// --- Top bar ---
export function drawTopBar(ctx, state) {
  ctx.fillStyle = 'rgba(30,20,10,0.88)';
  ctx.fillRect(0, 0, VIEW_W, TOPBAR_H);
  ctx.fillStyle = '#ffe066';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('🌻 GOLDLEAF HOLLOW', 16, 34);

  const season = seasonOf(state);
  const weather = weatherOf(state);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText(`Day ${state.day} · ${season.name} ${seasonDay(state)}/7 · ${weather.name}`, 330, 24);
  ctx.fillStyle = '#d8cdb8';
  ctx.font = '13px Georgia, serif';
  ctx.fillText(season.note, 330, 42);

  // Coins + daily income.
  ctx.fillStyle = '#ffe066';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(`🪙 ${state.coins}`, 1060, 26);
  ctx.fillStyle = '#d8cdb8';
  ctx.font = '12px Georgia, serif';
  ctx.fillText(`+${state.stats.eggs * 3 + state.stats.honey}c from hens & bees`, 1060, 44);
  ctx.textAlign = 'left';

  // Music toggle.
  panel(ctx, MUSIC_RECT.x, MUSIC_RECT.y, MUSIC_RECT.w, MUSIC_RECT.h, 'rgba(255,220,140,0.25)', 'rgba(255,220,140,0.6)');
  ctx.fillStyle = '#ffe066';
  ctx.font = '18px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.musicOn ? '♪' : '♪̶', MUSIC_RECT.x + 18, MUSIC_RECT.y + 25);
  ctx.textAlign = 'left';

  // End day button.
  panel(ctx, END_DAY_RECT.x, END_DAY_RECT.y, END_DAY_RECT.w, END_DAY_RECT.h,
    isMarketDay(state) ? 'rgba(232,87,46,0.85)' : 'rgba(255,220,140,0.25)',
    isMarketDay(state) ? '#ffd94d' : 'rgba(255,220,140,0.6)');
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(isMarketDay(state) ? '🌙 END DAY ★' : '🌙 END DAY', END_DAY_RECT.x + 72, END_DAY_RECT.y + 24);
  ctx.textAlign = 'left';
}

// --- Festival goal bar (y 52–66) ---
export function drawGoalBar(ctx, state) {
  ctx.fillStyle = 'rgba(30,20,10,0.82)';
  ctx.fillRect(0, TOPBAR_H, VIEW_W, 14);
  const p = festivalProgress(state);
  ctx.fillStyle = '#3a2b1a';
  rr(ctx, 12, TOPBAR_H + 2, 500, 10, 5); ctx.fill();
  ctx.fillStyle = p >= 1 ? '#7ec850' : '#f7c948';
  rr(ctx, 12, TOPBAR_H + 2, Math.max(10, 500 * p), 10, 5); ctx.fill();
  ctx.fillStyle = '#ffe066';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(`🎪 HARVEST FESTIVAL: ${state.coins}/${FESTIVAL_GOAL} coins by Day 28`, 524, TOPBAR_H + 11);
  ctx.fillStyle = isMarketDay(state) ? '#ffd94d' : '#d8cdb8';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(isMarketDay(state) ? '★ MARKET DAY — stall pays 1.5x! ★' : `Quests ${questsDoneCount(state)}/${QUESTS.length} · Harvest ${totalHarvest(state)}`, VIEW_W - 12, TOPBAR_H + 11);
  ctx.textAlign = 'left';
}

// --- Quest board (left rail, top) ---
export function drawQuestBoard(ctx, state) {
  const x = 12, y = 74, w = 200, h = 162;
  panel(ctx, x, y, w, h);
  goldText(ctx, `📜 QUESTS  ${questsDoneCount(state)}/${QUESTS.length}`, x + 10, y + 20, 13);
  ctx.strokeStyle = 'rgba(255,220,140,0.35)';
  ctx.beginPath(); ctx.moveTo(x + 10, y + 26); ctx.lineTo(x + w - 10, y + 26); ctx.stroke();
  const shown = QUESTS.slice(0, 5);
  shown.forEach((q, i) => {
    const done = !!state.questsDone[q.id];
    const qy = y + 46 + i * 22;
    ctx.fillStyle = done ? '#7ec850' : '#ffe066';
    ctx.font = 'bold 12px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(done ? '✓' : '○', x + 10, qy);
    ctx.fillStyle = done ? '#9db08a' : '#fff';
    ctx.font = '12px Georgia, serif';
    let text = q.text;
    if (ctx.measureText(text).width > 130) text = text.slice(0, 19) + '…';
    ctx.fillText(text, x + 28, qy);
    ctx.fillStyle = '#f7c948';
    ctx.font = 'bold 11px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText(`+${q.reward}c`, x + w - 10, qy);
    ctx.textAlign = 'left';
  });
  ctx.fillStyle = '#d8cdb8';
  ctx.font = 'italic 11px Georgia, serif';
  ctx.fillText(QUESTS.length > 5 ? `+ ${QUESTS.length - 5} more quests…` : 'All quests shown', x + 10, y + h - 10);
}

// --- Crop almanac (left rail, below quests): every crop at a glance ---
export function drawAlmanac(ctx, state) {
  const x = 12, y = 244, w = 200, h = 168;
  panel(ctx, x, y, w, h);
  goldText(ctx, '🌱 CROP ALMANAC', x + 10, y + 20, 13);
  ctx.strokeStyle = 'rgba(255,220,140,0.35)';
  ctx.beginPath(); ctx.moveTo(x + 10, y + 26); ctx.lineTo(x + w - 10, y + 26); ctx.stroke();
  CROP_ORDER.forEach((id, i) => {
    const crop = CROPS[id];
    const ry = y + 42 + i * 14;
    const fav = crop.fav === seasonOf(state).id;
    ctx.fillStyle = crop.flower;
    ctx.beginPath(); ctx.arc(x + 16, ry - 3, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = state.selectedSeed === id ? '#ffe066' : '#fff';
    ctx.font = (state.selectedSeed === id ? 'bold ' : '') + '11px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(crop.short, x + 26, ry);
    ctx.fillStyle = '#d8cdb8';
    ctx.font = '10px Georgia, serif';
    ctx.fillText(`${crop.days}d`, x + 96, ry);
    ctx.fillText(`${crop.sell}c`, x + 126, ry);
    ctx.fillStyle = '#f7c948';
    ctx.textAlign = 'right';
    ctx.fillText(fav ? '★ fav' : crop.fav.slice(0, 3), x + w - 8, ry);
    ctx.textAlign = 'left';
  });
  ctx.fillStyle = '#d8cdb8';
  ctx.font = 'italic 10px Georgia, serif';
  ctx.fillText('★ = grows 25% faster this season', x + 10, y + h - 8);
}

// --- Toolbar (y 498–640) ---
export function drawToolbar(ctx, state) {
  ctx.fillStyle = 'rgba(30,20,10,0.92)';
  ctx.fillRect(0, TOOLBAR_Y, VIEW_W, VIEW_H - TOOLBAR_Y);
  ctx.fillStyle = 'rgba(255,220,140,0.4)';
  ctx.fillRect(0, TOOLBAR_Y, VIEW_W, 2);

  // Tools: three stacked buttons.
  for (const [id, tool] of Object.entries(TOOLS)) {
    const r = TOOL_RECTS[id];
    const active = state.selectedTool === id;
    panel(ctx, r.x, r.y, r.w, r.h, active ? 'rgba(255,200,60,0.9)' : 'rgba(255,220,140,0.18)',
      active ? '#fff' : 'rgba(255,220,140,0.5)');
    ctx.fillStyle = active ? '#3a2b1a' : '#ffe066';
    ctx.font = 'bold 14px Georgia, serif';
    ctx.textAlign = 'left';
    const icon = id === 'water' ? '💧' : id === 'plant' ? '🌱' : '🧺';
    ctx.fillText(`${icon} ${tool.name}`, r.x + 10, r.y + 24);
    ctx.fillStyle = active ? '#6b4423' : '#d8cdb8';
    ctx.font = '11px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText(`[${tool.key}]`, r.x + r.w - 10, r.y + 24);
    ctx.textAlign = 'left';
  }

  // Seed packets.
  for (const id of CROP_ORDER) {
    const crop = CROPS[id];
    const r = SEED_RECTS[id];
    const selected = state.selectedSeed === id;
    const have = state.seeds[id] ?? 0;
    const fav = crop.fav === seasonOf(state).id;
    panel(ctx, r.x, r.y, r.w, r.h, selected ? 'rgba(255,200,60,0.92)' : 'rgba(46,32,18,0.85)',
      selected ? '#fff' : have > 0 ? 'rgba(255,220,140,0.5)' : 'rgba(255,255,255,0.18)');
    // Mini plant icon.
    ctx.fillStyle = crop.sprout;
    ctx.beginPath(); ctx.ellipse(r.x + r.w / 2, r.y + 26, 12, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = crop.flower;
    ctx.beginPath(); ctx.arc(r.x + r.w / 2, r.y + 18, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(r.x + r.w / 2, r.y + 18, 2.5, 0, Math.PI * 2); ctx.fill();
    // Name.
    ctx.fillStyle = selected ? '#3a2b1a' : '#fff';
    ctx.font = 'bold 11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(crop.short, r.x + r.w / 2, r.y + 52);
    // Days + sell.
    ctx.fillStyle = selected ? '#6b4423' : '#d8cdb8';
    ctx.font = '10px Georgia, serif';
    ctx.fillText(`${crop.days}d · ${crop.sell}c`, r.x + r.w / 2, r.y + 66);
    if (fav) {
      ctx.fillStyle = '#e4572e';
      ctx.font = 'bold 10px Georgia, serif';
      ctx.fillText('★ FAV +25%', r.x + r.w / 2, r.y + 80);
    }
    // Count + buy price.
    ctx.fillStyle = have > 0 ? (selected ? '#3a2b1a' : '#ffe066') : '#e4572e';
    ctx.font = 'bold 12px Georgia, serif';
    ctx.fillText(have > 0 ? `×${have}` : 'SOLD OUT', r.x + r.w / 2, r.y + 98);
    ctx.fillStyle = selected ? '#6b4423' : '#9db08a';
    ctx.font = '10px Georgia, serif';
    ctx.fillText(`buy ${crop.seedCost}c`, r.x + r.w / 2, r.y + 112);
    ctx.textAlign = 'left';
  }

  // Harvest basket.
  const b = BASKET_RECT;
  panel(ctx, b.x, b.y, b.w, b.h, 'rgba(70,48,24,0.9)', 'rgba(255,220,140,0.6)');
  goldText(ctx, '🧺 HARVEST BASKET', b.x + 12, b.y + 22, 14);
  const total = totalHarvest(state);
  const value = CROP_ORDER.reduce((sum, id) => sum + (state.harvest[id] ?? 0) * CROPS[id].sell * (isMarketDay(state) ? 1.5 : 1), 0);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(`${total} crops · worth ${Math.round(value)}c${isMarketDay(state) ? ' (1.5x!)' : ''}`, b.x + 12, b.y + 46);
  // Top harvested crops.
  const top = CROP_ORDER.filter((id) => (state.harvest[id] ?? 0) > 0).slice(0, 4);
  ctx.fillStyle = '#d8cdb8';
  ctx.font = '12px Georgia, serif';
  ctx.fillText(top.length ? top.map((id) => `${CROPS[id].short} ×${state.harvest[id]}`).join('  ·  ') : 'Empty — harvest ready crops!', b.x + 12, b.y + 66);
  ctx.fillStyle = '#ffe066';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText(total > 0 ? 'CLICK THE MARKET STALL TO SELL ALL' : 'Plant, water, harvest — then sell!', b.x + 12, b.y + 92);
  ctx.fillStyle = '#9db08a';
  ctx.font = '11px Georgia, serif';
  ctx.fillText('Seeds: click a packet to select · double-click to buy more', b.x + 12, b.y + 110);
}

// --- Toast (a floating message above the toolbar) ---
export function drawToast(ctx, state) {
  if (!state.toast || state.time > state.toastUntil) return;
  ctx.font = 'bold 14px Georgia, serif';
  const w = ctx.measureText(state.toast).width + 32;
  const x = (VIEW_W - w) / 2;
  const y = TOOLBAR_Y - 34;
  ctx.fillStyle = 'rgba(30,20,10,0.9)';
  rr(ctx, x, y, w, 26, 13);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,220,140,0.6)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#ffe066';
  ctx.textAlign = 'center';
  ctx.fillText(state.toast, VIEW_W / 2, y + 18);
  ctx.textAlign = 'left';
}

// --- End screen (after Day 28) ---
export function drawEndScreen(ctx, state) {
  ctx.fillStyle = 'rgba(20,12,6,0.82)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const won = state.festival;
  ctx.fillStyle = won ? '#ffe066' : '#fff';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(won ? '🎪 FESTIVAL CHAMPION!' : '🌙 WINTER ENDS', VIEW_W / 2, 180);
  ctx.fillStyle = '#ffe9b8';
  ctx.font = '20px Georgia, serif';
  ctx.fillText(won
    ? `You earned ${state.coins} coins — the Harvest Festival is yours!`
    : `You earned ${state.coins} coins — ${FESTIVAL_GOAL - state.coins} short of the festival goal.`,
    VIEW_W / 2, 224);
  ctx.fillStyle = '#fff';
  ctx.font = '17px Georgia, serif';
  ctx.fillText(`Harvested ${state.stats.harvested} crops · Sold ${state.stats.sold} · Earned ${state.stats.earned}c`, VIEW_W / 2, 268);
  ctx.fillText(`Quests ${questsDoneCount(state)}/${QUESTS.length} · ${state.stats.eggs} eggs · ${state.stats.honey}c honey`, VIEW_W / 2, 296);
  ctx.fillStyle = '#ffe066';
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillText('Press R to play again — a new year, a new garden.', VIEW_W / 2, 360);
  ctx.textAlign = 'left';
}
