// Goldleaf Hollow — HUD: top bar, festival goal strip, quest board,
// crop almanac, bottom toolbar with seed packets and harvest basket,
// toasts, title and festival-end overlays. Written fresh for the v3 rewrite.

import {
  CROPS, QUESTS, GOAL_COINS, LAST_DAY, TOPBAR_H, GOAL_H, RAIL,
  QUEST_PANEL_H, ALMANAC_Y, TOOLS, PACKETS, BASKET, seasonOf, isMarketDay,
} from './config.js';
import { END_DAY_BTN, MUSIC_BTN } from './input.js';
import { basketCount, basketValue, basketLines, questsDoneCount } from './world.js';
import { roundRect } from './render.js';

const GOLD = '#f7c948';
const GOLD_DIM = '#d9a441';
const CREAM = '#f3e6c8';
const PANEL = 'rgba(32, 20, 8, 0.88)';
const PANEL_LINE = '#8a6a35';

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = PANEL;
  roundRect(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = PANEL_LINE;
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

function drawTopBar(ctx, state, audio) {
  ctx.fillStyle = 'rgba(26, 16, 8, 0.94)';
  ctx.fillRect(0, 0, 1280, TOPBAR_H);
  ctx.fillStyle = GOLD_DIM;
  ctx.fillRect(0, TOPBAR_H - 2, 1280, 2);
  // Sunflower mark + title.
  ctx.font = '26px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('🌻', 14, 40);
  ctx.fillStyle = GOLD;
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText('GOLDLEAF HOLLOW', 48, 40);
  // Day, season, weather, flavor.
  const s = seasonOf(state.day);
  const dayInSeason = ((state.day - 1) % 7) + 1;
  ctx.textAlign = 'center';
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.fillText(`Day ${state.day} · ${s.name} ${dayInSeason}/7 · ${s.weather}`, 640, 26);
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillStyle = '#cbb98d';
  ctx.fillText(s.flavor, 640, 48);
  // Coins.
  ctx.textAlign = 'right';
  ctx.fillStyle = GOLD;
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillText(`🪙 ${state.coins}`, 1070, 40);
  ctx.font = '11px system-ui, sans-serif';
  ctx.fillStyle = '#cbb98d';
  ctx.fillText(`+${state.incomeTotal}c from hens & bees`, 1070, 56);
  // Music toggle.
  ctx.fillStyle = audio.muted ? '#3a2a12' : PANEL;
  roundRect(ctx, MUSIC_BTN.x, MUSIC_BTN.y, MUSIC_BTN.w, MUSIC_BTN.h, 9);
  ctx.fill();
  ctx.strokeStyle = GOLD_DIM;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = GOLD;
  ctx.font = '18px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(audio.muted ? '🔇' : '♪', MUSIC_BTN.x + MUSIC_BTN.w / 2, MUSIC_BTN.y + 29);
  // End day. On the last day this resolves the festival, so say so.
  const market = isMarketDay(state.day);
  const lastDay = state.day >= LAST_DAY;
  ctx.fillStyle = market ? GOLD : '#3a2a12';
  roundRect(ctx, END_DAY_BTN.x, END_DAY_BTN.y, END_DAY_BTN.w, END_DAY_BTN.h, 9);
  ctx.fill();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = market ? '#2a1c0e' : GOLD;
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText(lastDay ? '🏆 FINISH' : market ? '🌙 END DAY ★' : '🌙 END DAY', END_DAY_BTN.x + END_DAY_BTN.w / 2, END_DAY_BTN.y + 29);
}

function drawGoalStrip(ctx, state) {
  const y = TOPBAR_H;
  ctx.fillStyle = '#1e140a';
  ctx.fillRect(0, y, 1280, GOAL_H);
  ctx.fillStyle = GOLD;
  ctx.fillRect(0, y, Math.round((state.coins / GOAL_COINS) * 1280), 5);
  ctx.textAlign = 'center';
  ctx.fillStyle = GOLD;
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.fillText(`🏆 HARVEST FESTIVAL: ${state.coins}/${GOAL_COINS} coins by Day ${LAST_DAY}`, 640, y + GOAL_H - 3);
  ctx.textAlign = 'right';
  if (isMarketDay(state.day)) {
    ctx.fillStyle = GOLD;
    ctx.fillText('★ MARKET DAY — stall pays 1.5x ★', 1272, y + GOAL_H - 3);
  } else {
    ctx.fillStyle = CREAM;
    ctx.fillText(`Quests ${questsDoneCount(state)}/8 · Harvest ${state.stats.harvested}`, 1272, y + GOAL_H - 3);
  }
}

function drawQuests(ctx, state) {
  const x = RAIL.x;
  const y = RAIL.y;
  panel(ctx, x, y, RAIL.w, QUEST_PANEL_H);
  ctx.textAlign = 'left';
  ctx.fillStyle = GOLD;
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText(`📋 QUESTS ${questsDoneCount(state)}/8`, x + 12, y + 22);
  ctx.font = '12px system-ui, sans-serif';
  let rowY = y + 46;
  for (let i = 0; i < 5; i++) {
    const q = QUESTS[i];
    const done = !!state.questsDone[q.id];
    ctx.fillStyle = done ? '#7fd07a' : '#8a7a5c';
    ctx.fillText(done ? '✓' : '○', x + 12, rowY);
    ctx.fillStyle = done ? '#9a8a68' : CREAM;
    let text = q.text;
    if (text.length > 22) text = text.slice(0, 21) + '…';
    ctx.fillText(text, x + 30, rowY);
    ctx.fillStyle = GOLD;
    ctx.textAlign = 'right';
    ctx.fillText(`+${q.reward}c`, x + RAIL.w - 10, rowY);
    ctx.textAlign = 'left';
    rowY += 26;
  }
  ctx.fillStyle = '#8a7a5c';
  ctx.fillText('+ 3 more quests…', x + 12, rowY + 6);
}

function drawAlmanac(ctx, state) {
  const x = RAIL.x;
  const y = ALMANAC_Y;
  const h = 505 - ALMANAC_Y;
  panel(ctx, x, y, RAIL.w, h);
  ctx.textAlign = 'left';
  ctx.fillStyle = GOLD;
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText('🌱 CROP ALMANAC', x + 12, y + 22);
  const s = seasonOf(state.day);
  ctx.font = '12px system-ui, sans-serif';
  let rowY = y + 46;
  for (const c of CROPS) {
    ctx.fillStyle = c.hue;
    ctx.beginPath();
    ctx.arc(x + 18, rowY - 4, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = c.id === state.selectedCrop ? GOLD : CREAM;
    ctx.font = c.id === state.selectedCrop ? 'bold 12px system-ui, sans-serif' : '12px system-ui, sans-serif';
    ctx.fillText(c.short, x + 28, rowY);
    ctx.fillStyle = '#cbb98d';
    ctx.font = '12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${c.days}d`, x + 108, rowY);
    ctx.fillText(`${c.price}c`, x + 142, rowY);
    ctx.textAlign = 'right';
    if (c.fav === s.name) {
      ctx.fillStyle = GOLD;
      ctx.fillText('★ fav', x + RAIL.w - 10, rowY);
    } else {
      ctx.fillStyle = '#8a7a5c';
      const code = { Spring: 'spr', Summer: 'sum', Autumn: 'aut', Winter: 'win' }[c.fav];
      ctx.fillText(code, x + RAIL.w - 10, rowY);
    }
    ctx.textAlign = 'left';
    rowY += 21;
  }
  ctx.fillStyle = '#8a7a5c';
  ctx.font = 'italic 10px system-ui, sans-serif';
  ctx.fillText('★ = grows 25% faster this season', x + 12, y + h - 8);
}

function drawToolbar(ctx, state) {
  const tools = [
    { id: 'water', label: '💧 Watering Can', key: '[Q]' },
    { id: 'trowel', label: '🌱 Trowel', key: '[W]' },
    { id: 'basket', label: '🧺 Harvest Basket', key: '[E]' },
  ];
  for (let i = 0; i < tools.length; i++) {
    const r = { x: TOOLS.x, y: TOOLS.y + i * (TOOLS.h + TOOLS.gap), w: TOOLS.w, h: TOOLS.h };
    const sel = state.tool === tools[i].id;
    ctx.fillStyle = sel ? GOLD : '#2a1c0e';
    roundRect(ctx, r.x, r.y, r.w, r.h, 9);
    ctx.fill();
    ctx.strokeStyle = GOLD_DIM;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = sel ? '#2a1c0e' : CREAM;
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(tools[i].label, r.x + 10, r.y + 24);
    ctx.textAlign = 'right';
    ctx.fillStyle = sel ? '#5d3a1e' : '#8a7a5c';
    ctx.font = '11px system-ui, sans-serif';
    ctx.fillText(tools[i].key, r.x + r.w - 8, r.y + 24);
    ctx.textAlign = 'left';
  }
  const s = seasonOf(state.day);
  for (let i = 0; i < CROPS.length; i++) {
    const c = CROPS[i];
    const r = { x: PACKETS.x + i * (PACKETS.w + PACKETS.gap), y: PACKETS.y, w: PACKETS.w, h: PACKETS.h };
    const sel = state.selectedCrop === c.id;
    ctx.fillStyle = sel ? '#4a3410' : '#241806';
    roundRect(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    ctx.strokeStyle = sel ? GOLD : '#6b5232';
    ctx.lineWidth = sel ? 3 : 1.5;
    ctx.stroke();
    // Sprout mark.
    ctx.fillStyle = c.hue;
    ctx.beginPath();
    ctx.arc(r.x + r.w / 2, r.y + 20, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = c.leaf;
    ctx.beginPath();
    ctx.ellipse(r.x + r.w / 2 - 4, r.y + 12, 5, 3, -0.6, 0, Math.PI * 2);
    ctx.ellipse(r.x + r.w / 2 + 4, r.y + 12, 5, 3, 0.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillStyle = CREAM;
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.fillText(c.short, r.x + r.w / 2, r.y + 46);
    ctx.font = '11px system-ui, sans-serif';
    ctx.fillStyle = '#cbb98d';
    ctx.fillText(`${c.days}d · ${c.price}c`, r.x + r.w / 2, r.y + 62);
    if (c.fav === s.name) {
      ctx.fillStyle = '#ff8a5c';
      ctx.font = 'bold 10px system-ui, sans-serif';
      ctx.fillText('★ FAV +25%', r.x + r.w / 2, r.y + 76);
    }
    ctx.fillStyle = GOLD;
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.fillText(`×${state.seeds[c.id] || 0}`, r.x + r.w / 2, r.y + 94);
    ctx.fillStyle = '#8a7a5c';
    ctx.font = '10px system-ui, sans-serif';
    ctx.fillText(`buy ${c.seedPrice}c`, r.x + r.w / 2, r.y + 108);
  }
  // Harvest basket panel.
  const bx = BASKET.x;
  const by = BASKET.y;
  panel(ctx, bx, by, BASKET.w, BASKET.h);
  ctx.textAlign = 'left';
  ctx.fillStyle = GOLD;
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText('🧺 HARVEST BASKET', bx + 12, by + 22);
  const n = basketCount(state);
  const v = basketValue(state);
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.fillText(`${n} crops · worth ${v}c${isMarketDay(state.day) && n > 0 ? ' (1.5x)' : ''}`, bx + 12, by + 44);
  if (n === 0) {
    ctx.fillStyle = '#cbb98d';
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillText('Empty — harvest ready crops!', bx + 12, by + 66);
    ctx.fillStyle = GOLD;
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.fillText('Plant, water, harvest — then sell!', bx + 12, by + 86);
  } else {
    const lines = basketLines(state);
    ctx.fillStyle = '#cbb98d';
    ctx.font = '11px system-ui, sans-serif';
    let joined = lines.slice(0, 4).join(' · ');
    if (joined.length > 40) joined = joined.slice(0, 39) + '…';
    ctx.fillText(joined, bx + 12, by + 66);
    ctx.fillStyle = GOLD;
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.fillText('CLICK THE MARKET STALL TO SELL ALL', bx + 12, by + 86);
  }
  ctx.fillStyle = '#8a7a5c';
  ctx.font = '10px system-ui, sans-serif';
  ctx.fillText('Seeds: click to select · double-click to buy', bx + 12, by + 106);
}

function drawToast(ctx, state) {
  if (!state.toast || state.time > state.toastUntil) return;
  ctx.font = 'bold 14px system-ui, sans-serif';
  const w = ctx.measureText(state.toast).width + 36;
  const x = 640 - w / 2;
  const y = 484;
  ctx.fillStyle = 'rgba(26, 16, 8, 0.9)';
  roundRect(ctx, x, y, w, 30, 15);
  ctx.fill();
  ctx.strokeStyle = GOLD_DIM;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = state.toastKind === 'gold' ? GOLD : CREAM;
  ctx.textAlign = 'center';
  ctx.fillText(state.toast, 640, y + 20);
}

function drawTitle(ctx) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.shadowColor = 'rgba(0,0,0,0.65)';
  ctx.shadowBlur = 14;
  ctx.fillStyle = GOLD;
  ctx.font = 'bold 62px Georgia, serif';
  ctx.fillText('GOLDLEAF HOLLOW', 640, 108);
  ctx.shadowBlur = 0;
  // The subtitle and tagline sit over bright spring foliage, so each gets
  // a dark pill behind it — the same pill language as the toast and chips —
  // or the cream text washes out against the leaves.
  ctx.font = '17px system-ui, sans-serif';
  const sub = '4 seasons · 8 crops · 18 beds · 8 quests · bees & chickens · market days';
  const subW = ctx.measureText(sub).width + 36;
  ctx.fillStyle = 'rgba(26, 16, 8, 0.72)';
  roundRect(ctx, 640 - subW / 2, 122, subW, 28, 14);
  ctx.fill();
  ctx.fillStyle = CREAM;
  ctx.fillText(sub, 640, 142);
  ctx.font = 'italic 16px Georgia, serif';
  const tag = 'Plant, water, harvest — earn 500 coins before Winter ends.';
  const tagW = ctx.measureText(tag).width + 36;
  ctx.fillStyle = 'rgba(26, 16, 8, 0.72)';
  roundRect(ctx, 640 - tagW / 2, 150, tagW, 28, 14);
  ctx.fill();
  ctx.fillStyle = '#e8d9b8';
  ctx.fillText(tag, 640, 170);
  const chips = ['🌱 PLANT 8 CROPS', '💧 WATER & HARVEST', '🏠 MARKET DAY 1.5×', '🐝 BEES +5c · 🐔 HENS LAY EGGS'];
  ctx.font = 'bold 14px system-ui, sans-serif';
  const widths = chips.map((c) => ctx.measureText(c).width + 34);
  const total = widths.reduce((a, b) => a + b, 0) + 30;
  let cx = 640 - total / 2;
  for (let i = 0; i < chips.length; i++) {
    ctx.fillStyle = 'rgba(26, 16, 8, 0.88)';
    roundRect(ctx, cx, 208, widths[i], 36, 18);
    ctx.fill();
    ctx.strokeStyle = GOLD_DIM;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = GOLD;
    ctx.fillText(chips[i], cx + widths[i] / 2, 231);
    cx += widths[i] + 10;
  }
  ctx.fillStyle = GOLD;
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('— PRESS SPACE OR CLICK TO START GARDENING —', 640, 560);
  ctx.fillStyle = CREAM;
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillText('Click a bed to plant · Q / W / E switch tools · 1–8 pick seeds · Click the market stall to sell', 640, 586);
  ctx.restore();
}

function drawOver(ctx, state) {
  ctx.fillStyle = 'rgba(20, 12, 4, 0.72)';
  ctx.fillRect(0, 0, 1280, 640);
  ctx.fillStyle = PANEL;
  roundRect(ctx, 390, 150, 500, 320, 16);
  ctx.fill();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = GOLD;
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText(state.won ? '🎉 FESTIVAL WON!' : 'The Festival passed…', 640, 220);
  ctx.fillStyle = CREAM;
  ctx.font = '17px system-ui, sans-serif';
  ctx.fillText(state.won
    ? `You held ${state.coins} coins — the Harvest Festival is yours!`
    : `You held ${state.coins} of ${GOAL_COINS} coins. The garden will try again next year.`, 640, 260);
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillStyle = '#cbb98d';
  ctx.fillText(`Harvested ${state.stats.harvested} crops · Sold ${state.stats.sold} · Quests ${questsDoneCount(state)}/8`, 640, 300);
  ctx.fillText(`Hens & bees paid ${state.incomeTotal}c over the year.`, 640, 326);
  ctx.fillStyle = GOLD;
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillText('— CLICK TO PLAY AGAIN —', 640, 420);
}

export function drawHud(ctx, state, audio) {
  if (state.screen === 'title') {
    drawTitle(ctx);
    return;
  }
  drawTopBar(ctx, state, audio);
  drawGoalStrip(ctx, state);
  drawQuests(ctx, state);
  drawAlmanac(ctx, state);
  drawToolbar(ctx, state);
  drawToast(ctx, state);
  if (state.screen === 'over') drawOver(ctx, state);
}
