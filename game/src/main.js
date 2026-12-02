// Goldleaf Hollow — entrypoint: boot the canvas, load the four seasonal
// backdrops, run the frame loop, and route clicks and keys into the world.
// Written fresh for the v3 rewrite. There are no staged presets: every
// number on screen is earned by playing, live, through this loop.

import { VIEW_W, VIEW_H, SEASONS, bedRect } from './config.js';
import {
  freshState, plantBed, waterBed, harvestBed, sellAll, buySeeds, endDay, bedReady,
} from './world.js';
import { drawScene } from './render.js';
import { drawHud } from './hud.js';
import { createAudio } from './audio.js';
import { bindInput, hitAt } from './input.js';
import { createGardener, updateGardener, walkTo } from './gardener.js';

const canvas = document.getElementById('game');
canvas.width = VIEW_W;
canvas.height = VIEW_H;
const ctx = canvas.getContext('2d');

const audio = createAudio();
let state = freshState();
state.gardener = createGardener(640, 415);
state.selectedBed = -1;

const images = {};
function loadImages() {
  const jobs = SEASONS.map((s) => new Promise((resolve) => {
    const img = new Image();
    img.onload = () => { images[s.bg] = img; resolve(); };
    img.onerror = () => resolve();
    img.src = `assets/${s.bg}`;
  }));
  return Promise.all(jobs);
}

function bedCenter(i) {
  const r = bedRect(i);
  return { x: r.x + r.w / 2, y: r.y + r.h / 2 };
}

function startGame() {
  state.screen = 'play';
  audio.ensure();
  audio.startMusic();
  audio.click();
}

function restartGame() {
  const g = state.gardener;
  state = freshState();
  state.gardener = g || createGardener(640, 415);
  state.selectedBed = -1;
  state.screen = 'play';
}

function actOnBed(i) {
  state.selectedBed = i;
  const c = bedCenter(i);
  walkTo(state.gardener, c.x, c.y + 46);
  // A glowing READY bed harvests with any tool — the player should not
  // have to switch tools to pick what is already ripe.
  if (bedReady(state.beds[i])) {
    if (harvestBed(state, i)) audio.harvest();
    return;
  }
  if (state.tool === 'water') {
    if (waterBed(state, i)) audio.water();
  } else if (state.tool === 'basket') {
    if (harvestBed(state, i)) audio.harvest();
  } else {
    if (plantBed(state, i)) audio.plant();
  }
}

bindInput(canvas, {
  onClick(x, y) {
    if (state.screen === 'title') { startGame(); return; }
    if (state.screen === 'over') { restartGame(); return; }
    const hit = hitAt(state, x, y);
    if (!hit) return;
    if (hit.kind === 'endday') {
      endDay(state);
      audio.click();
    } else if (hit.kind === 'music') {
      audio.toggleMute();
    } else if (hit.kind === 'stall' || hit.kind === 'basket') {
      if (sellAll(state)) audio.coin();
    } else if (hit.kind === 'tool') {
      state.tool = hit.tool;
      audio.click();
    } else if (hit.kind === 'packet') {
      state.selectedCrop = hit.crop;
      audio.click();
    } else if (hit.kind === 'bed') {
      actOnBed(hit.index);
    }
  },
  onBuySeed(id) { buySeeds(state, id); },
  onSpace() {
    if (state.screen === 'title') startGame();
    else if (state.screen === 'over') restartGame();
    else { endDay(state); audio.click(); }
  },
  onMusic() { audio.toggleMute(); },
  onTool(tool) { state.tool = tool; audio.click(); },
  onSelectCrop(id) { state.selectedCrop = id; audio.click(); },
});

let last = performance.now();
let readyFlag = false;
function frame(now) {
  const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
  last = now;
  state.time += dt;
  if (state.screen !== 'title') updateGardener(state.gardener, dt);
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  drawScene(ctx, images, state, state.time);
  drawHud(ctx, state, audio);
  if (!readyFlag) {
    readyFlag = true;
    window.__readyDone = true;
  }
  requestAnimationFrame(frame);
}

// Test and bot hook: the live state, never a staged one.
window.__game = {
  get state() { return state; },
  start: startGame,
  restart: restartGame,
};

loadImages().then(() => requestAnimationFrame(frame));
