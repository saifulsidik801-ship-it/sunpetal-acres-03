// Goldleaf Hollow v3 — pointer input: translate a canvas click into a game
// action. The toolbar and top bar are handled in main.js; this file owns
// the garden itself: beds, the market stall, the coop and the beehive.
// (Scene band is y 66–498; the stall, coop and hive live in the backdrop.)

import { bedAtPoint } from './render.js';
import { plantSeed, waterBed, harvestBed, weedBed, clearPest, sellAll, say } from './world.js';

// The market stall sits in the illustration's lower right (y 380–498 is
// above the toolbar). The coop and hive stand on the lawn below the beds.
export const STALL_RECT = { x: 950, y: 380, w: 290, h: 118 };
export const COOP_RECT = { x: 400, y: 390, w: 90, h: 80 };
export const HIVE_RECT = { x: 600, y: 390, w: 90, h: 80 };

export function inRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

export function handleCanvasPointer(state, x, y, audio, onBed) {
  const bedIndex = bedAtPoint(x, y);
  if (bedIndex >= 0) {
    const bed = state.beds[bedIndex];
    state.selectedBed = bedIndex;
    if (bed.weed) { weedBed(state, bedIndex); audio.click(); return true; }
    if (bed.pest) { clearPest(state, bedIndex); audio.click(); return true; }
    const tool = state.selectedTool;
    if (tool === 'plant') {
      if (plantSeed(state, bedIndex)) audio.plant();
    } else if (tool === 'water') {
      if (waterBed(state, bedIndex)) audio.water();
    } else if (tool === 'harvest') {
      if (harvestBed(state, bedIndex)) audio.harvest();
    }
    if (onBed) onBed(bedIndex);
    return true;
  }
  if (inRect(x, y, STALL_RECT)) {
    const total = sellAll(state);
    if (total > 0) audio.coin();
    return true;
  }
  if (inRect(x, y, COOP_RECT)) {
    say(state, 'The hens cluck happily. They lay 3 eggs every morning.');
    audio.chicken();
    return true;
  }
  if (inRect(x, y, HIVE_RECT)) {
    say(state, 'The bees hum in their hive. +5 coins of honey every morning.');
    audio.click();
    return true;
  }
  return false;
}
