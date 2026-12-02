// Goldleaf Hollow — pointer and keyboard input. Hit-tests the canvas
// against the beds, toolbar, stall and top-bar buttons, and turns keys
// into tool/seed selection. Written fresh for the v3 rewrite.

import { CROPS, BEDS, TOOLS, PACKETS, BASKET, STALL, bedRect } from './config.js';

// Top-bar buttons, shared with the HUD drawing code.
export const END_DAY_BTN = { x: 1128, y: 10, w: 140, h: 44 };
export const MUSIC_BTN = { x: 1082, y: 10, w: 40, h: 44 };

function inside(r, x, y) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

function toolRect(i) {
  return { x: TOOLS.x, y: TOOLS.y + i * (TOOLS.h + TOOLS.gap), w: TOOLS.w, h: TOOLS.h };
}

function packetRect(i) {
  return { x: PACKETS.x + i * (PACKETS.w + PACKETS.gap), y: PACKETS.y, w: PACKETS.w, h: PACKETS.h };
}

export function bindInput(canvas, api) {
  function toGame(ev) {
    const r = canvas.getBoundingClientRect();
    return {
      x: ((ev.clientX - r.left) / r.width) * canvas.width,
      y: ((ev.clientY - r.top) / r.height) * canvas.height,
    };
  }

  canvas.addEventListener('click', (ev) => {
    const { x, y } = toGame(ev);
    api.onClick(x, y);
  });

  // A right-click must never pop a menu over the garden mid-play.
  canvas.addEventListener('contextmenu', (ev) => ev.preventDefault());

  canvas.addEventListener('dblclick', (ev) => {
    const { x, y } = toGame(ev);
    for (let i = 0; i < CROPS.length; i++) {
      if (inside(packetRect(i), x, y)) {
        api.onBuySeed(CROPS[i].id);
        return;
      }
    }
  });

  window.addEventListener('keydown', (ev) => {
    if (ev.repeat) return;
    const k = ev.key.toLowerCase();
    if (k === ' ') {
      ev.preventDefault();
      api.onSpace();
    } else if (k === 'm') {
      api.onMusic();
    } else if (k === 'q') {
      api.onTool('water');
    } else if (k === 'w') {
      api.onTool('trowel');
    } else if (k === 'e') {
      api.onTool('basket');
    } else if (k >= '1' && k <= '8') {
      api.onSelectCrop(CROPS[Number(k) - 1].id);
    }
  });

  // Expose the hit areas so the main loop can answer clicks.
  return { toolRect, packetRect };
}

export function hitAt(state, x, y) {
  // Returns what a click at (x, y) means, or null.
  if (state.screen === 'title') return { kind: 'start' };
  if (state.screen === 'over') return { kind: 'restart' };
  if (inside(END_DAY_BTN, x, y)) return { kind: 'endday' };
  if (inside(MUSIC_BTN, x, y)) return { kind: 'music' };
  if (inside(STALL, x, y)) return { kind: 'stall' };
  if (inside(BASKET, x, y)) return { kind: 'basket' };
  for (let i = 0; i < 3; i++) {
    if (inside(toolRect(i), x, y)) {
      return { kind: 'tool', tool: ['water', 'trowel', 'basket'][i] };
    }
  }
  for (let i = 0; i < CROPS.length; i++) {
    if (inside(packetRect(i), x, y)) return { kind: 'packet', crop: CROPS[i].id };
  }
  for (let i = 0; i < BEDS.cols * BEDS.rows; i++) {
    if (inside(bedRect(i), x, y)) return { kind: 'bed', index: i };
  }
  return null;
}
