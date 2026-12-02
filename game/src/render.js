// Goldleaf Hollow v3 — scene renderer: the painted garden backdrop, the
// soil beds with their crops, the coop/hive/compost, chickens, butterflies,
// rain, snow, leaves and fireflies. The big change from v2: the sky, hills,
// farmhouse, oak, pond and market stall are now a generated illustration
// (one per season), drawn full-bleed behind the beds. The beds, crops and
// animals stay code-drawn so the game state stays visible on top.

import { VIEW_W, VIEW_H, BED_COLS, BED_ROWS, CROPS, STAGE_NAMES } from './config.js';
import { seasonOf, stageOf } from './world.js';

// Bed grid — 6 columns x 3 rows, centred on the illustration's open lawn.
// (Scene band is y 66–498; the left rail sits at x 12–212.)
export const BED_X0 = 248;
export const BED_Y0 = 150;
export const BED_W = 130;
export const BED_H = 64;
export const BED_GAP_X = 10;
export const BED_GAP_Y = 10;

export function bedRect(col, row) {
  return {
    x: BED_X0 + col * (BED_W + BED_GAP_X),
    y: BED_Y0 + row * (BED_H + BED_GAP_Y),
    w: BED_W,
    h: BED_H,
  };
}

export function bedAtPoint(x, y) {
  for (let r = 0; r < BED_ROWS; r++) {
    for (let c = 0; c < BED_COLS; c++) {
      const b = bedRect(c, r);
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return r * BED_COLS + c;
    }
  }
  return -1;
}

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function mulberry(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function speckles(ctx, x, y, w, h, n, color, rng) {
  ctx.fillStyle = color;
  for (let i = 0; i < n; i++) {
    ctx.beginPath();
    ctx.arc(x + rng() * w, y + rng() * h, 1 + rng() * 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
}

// --- Seasonal illustration backdrops (generated art, one per season) ---
const BACKDROP_SRC = {
  spring: 'assets/bg-spring.jpg',
  summer: 'assets/bg-summer.jpg',
  autumn: 'assets/bg-autumn.jpg',
  winter: 'assets/bg-winter.jpg',
};
const backdropImgs = {};
let backdropPromise = null;

export function loadBackdrops() {
  if (backdropPromise) return backdropPromise;
  backdropPromise = Promise.all(Object.entries(BACKDROP_SRC).map(([season, src]) => new Promise((resolve) => {
    const img = new Image();
    img.onload = () => { backdropImgs[season] = img; resolve(); };
    img.onerror = () => resolve();
    img.src = src;
  })));
  return backdropPromise;
}

export function drawBackdrop(ctx, seasonId) {
  const img = backdropImgs[seasonId];
  if (img) {
    ctx.drawImage(img, 0, 0, VIEW_W, VIEW_H);
    return;
  }
  // Fallback while the image loads: a soft sky-to-grass wash.
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, '#a8d8f0');
  g.addColorStop(0.55, '#cfe8b0');
  g.addColorStop(1, '#8fbf6a');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
}

// --- The chicken coop, beehive and compost heap (code-drawn, on the lawn
// below the beds, clear of the illustration's pond and stall) ---
export const COOP_POS = { x: 420, y: 400 };
export const HIVE_POS = { x: 620, y: 400 };
export const COMPOST_POS = { x: 800, y: 400 };

export function drawChicken(ctx, c, t) {
  const bob = Math.sin(t * 3 + c.ph) * 1;
  const x = c.x + Math.sin(t * 0.5 + c.ph) * 12;
  const y = c.y + bob;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(c.dir, 1);
  ctx.fillStyle = 'rgba(0,0,0,0.15)';
  ctx.beginPath(); ctx.ellipse(0, 8, 9, 3, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.ellipse(0, 0, 9, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(8, -6, 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e4572e';
  ctx.beginPath(); ctx.arc(8, -11, 3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f7c948';
  ctx.beginPath(); ctx.moveTo(13, -7); ctx.lineTo(17, -5); ctx.lineTo(13, -3); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#2b2b2b';
  ctx.beginPath(); ctx.arc(10, -7, 1, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#f7c948'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-3, 6); ctx.lineTo(-3, 9); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(3, 6); ctx.lineTo(3, 9); ctx.stroke();
  ctx.restore();
}

export function drawCoop(ctx, x, y, t) {
  ctx.fillStyle = 'rgba(0,0,0,0.15)';
  ctx.beginPath(); ctx.ellipse(x, y + 34, 26, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#b07a45';
  rr(ctx, x - 26, y - 10, 52, 44, 4); ctx.fill();
  ctx.fillStyle = '#8a5a33';
  rr(ctx, x - 30, y - 22, 60, 14, 6); ctx.fill();
  ctx.strokeStyle = '#5d3d24'; ctx.lineWidth = 2;
  for (let i = 1; i <= 4; i++) {
    ctx.beginPath(); ctx.moveTo(x - 26 + i * 10, y - 10); ctx.lineTo(x - 26 + i * 10, y + 34); ctx.stroke();
  }
  ctx.fillStyle = '#3a2b1a';
  rr(ctx, x - 8, y + 6, 16, 28, 6); ctx.fill();
  ctx.fillStyle = '#f7c948';
  ctx.beginPath(); ctx.arc(x, y + 6, 2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffe066';
  ctx.beginPath(); ctx.ellipse(x - 18, y + 36, 5, 3.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x + 16, y + 37, 5, 3.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('COOP', x, y - 28);
}

export function drawBeehive(ctx, x, y, t) {
  ctx.fillStyle = 'rgba(0,0,0,0.15)';
  ctx.beginPath(); ctx.ellipse(x, y + 34, 24, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8a5a33';
  ctx.fillRect(x - 16, y + 10, 32, 24);
  ctx.fillStyle = '#f7c948';
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.ellipse(x, y - 6 + i * 11, 18 - i * 1.5, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#e8a33d';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.ellipse(x, y + i * 11, 18 - i * 1.5, 2, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#3a2b1a';
  ctx.beginPath(); ctx.arc(x, y + 26, 3, 0, Math.PI * 2); ctx.fill();
  // A bee circling the hive.
  const bx = x + Math.cos(t * 2) * 22;
  const by = y - 16 + Math.sin(t * 3) * 8;
  ctx.fillStyle = '#f7c948';
  ctx.beginPath(); ctx.ellipse(bx, by, 4, 3, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath(); ctx.ellipse(bx - 1, by - 4, 3, 2, -0.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('HIVE', x, y - 30);
}

export function drawCompost(ctx, x, y) {
  ctx.fillStyle = 'rgba(0,0,0,0.15)';
  ctx.beginPath(); ctx.ellipse(x, y + 24, 26, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8a5a33';
  ctx.beginPath();
  ctx.moveTo(x - 26, y + 24);
  ctx.lineTo(x - 18, y - 14);
  ctx.lineTo(x + 18, y - 14);
  ctx.lineTo(x + 26, y + 24);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5d3d24';
  ctx.beginPath(); ctx.ellipse(x, y - 12, 18, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7cc46a';
  for (const [lx, ly] of [[-8, -16], [4, -18], [10, -14]]) {
    ctx.beginPath(); ctx.ellipse(x + lx, y + ly, 4, 2, 0.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('COMPOST', x, y - 24);
}

// --- Soil and crops ---
function drawSoil(ctx, b, bed, t) {
  const wet = bed.watered;
  const g = ctx.createLinearGradient(b.x, b.y, b.x, b.y + b.h);
  g.addColorStop(0, wet ? '#5d3d24' : '#8a5a33');
  g.addColorStop(1, wet ? '#4a2f1c' : '#6e4526');
  ctx.fillStyle = g;
  rr(ctx, b.x, b.y, b.w, b.h, 12);
  ctx.fill();
  ctx.strokeStyle = '#5d3d24';
  ctx.lineWidth = 3;
  ctx.stroke();
  // Furrows.
  ctx.strokeStyle = 'rgba(0,0,0,0.22)';
  ctx.lineWidth = 2;
  for (let i = 1; i <= 3; i++) {
    const fy = b.y + (b.h / 4) * i;
    ctx.beginPath();
    ctx.moveTo(b.x + 10, fy);
    ctx.quadraticCurveTo(b.x + b.w / 2, fy + 3, b.x + b.w - 10, fy);
    ctx.stroke();
  }
  // Speckles and pebbles.
  const rng = mulberry(b.x * 7 + b.y);
  speckles(ctx, b.x + 6, b.y + 6, b.w - 12, b.h - 12, 14, 'rgba(255,255,255,0.14)', rng);
  speckles(ctx, b.x + 6, b.y + 6, b.w - 12, b.h - 12, 8, 'rgba(0,0,0,0.25)', rng);
  if (wet) {
    ctx.fillStyle = 'rgba(140,200,255,0.5)';
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.ellipse(b.x + 18 + rng() * (b.w - 36), b.y + 12 + rng() * (b.h - 24), 5, 2.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function leaf(ctx, x, y, len, ang, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(len / 2, 0, len / 2, len / 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawCropPlant(ctx, b, bed, stage, t) {
  const crop = CROPS[bed.crop];
  const cx = b.x + b.w / 2;
  const base = b.y + b.h - 10;
  const sway = Math.sin(t * 1.4 + b.x * 0.05) * 1.5;
  if (stage === 1) {
    // Seed mound.
    ctx.fillStyle = '#5d3d24';
    ctx.beginPath(); ctx.ellipse(cx, base, 12, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = crop.seedColor;
    ctx.beginPath(); ctx.arc(cx, base - 4, 3, 0, Math.PI * 2); ctx.fill();
    return;
  }
  if (stage === 2) {
    leaf(ctx, cx, base, 22, -0.7, crop.sprout);
    leaf(ctx, cx, base, 22, -2.4, crop.sprout);
    ctx.strokeStyle = '#4e8a3f';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx, base); ctx.lineTo(cx, base - 12); ctx.stroke();
    return;
  }
  // Stages 3-5: a real plant, taller and fuller each stage.
  const h = stage === 3 ? 26 : stage === 4 ? 36 : 44;
  const spread = stage === 3 ? 16 : stage === 4 ? 24 : 30;
  ctx.strokeStyle = '#4e8a3f';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, base);
  ctx.quadraticCurveTo(cx + sway, base - h * 0.6, cx + sway * 1.6, base - h);
  ctx.stroke();
  leaf(ctx, cx, base - h * 0.45, spread, -0.6, crop.sprout);
  leaf(ctx, cx, base - h * 0.45, spread, -2.5, crop.sprout);
  leaf(ctx, cx, base - h * 0.75, spread * 0.8, -1.2, '#8fbf5a');
  if (bed.crop === 'carrot') {
    // Feathery carrot tops.
    ctx.strokeStyle = '#6fae4e';
    ctx.lineWidth = 2;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(cx, base - h);
      ctx.quadraticCurveTo(cx + i * 6 + sway, base - h - 12, cx + i * 9 + sway, base - h - 16);
      ctx.stroke();
    }
  }
  if (bed.crop === 'corn') {
    // Tall corn stalk with a second leaf pair.
    ctx.strokeStyle = '#5da24a';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx, base - h * 0.5); ctx.lineTo(cx + 12 + sway, base - h - 8); ctx.stroke();
    leaf(ctx, cx, base - h * 0.6, spread, -0.9, '#7cc46a');
  }
  if (bed.crop === 'lettuce') {
    // A round lettuce head forming.
    ctx.fillStyle = '#9ed69a';
    ctx.beginPath(); ctx.arc(cx + sway, base - h * 0.7, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#7cc46a';
    ctx.beginPath(); ctx.arc(cx + sway - 4, base - h * 0.7 - 3, 5, 0, Math.PI * 2); ctx.fill();
  }

  if (stage >= 4) {
    // Flower bud / blossom.
    ctx.fillStyle = crop.flower;
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(cx + sway * 1.6 + Math.cos(a) * 6, base - h - 4 + Math.sin(a) * 6, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(cx + sway * 1.6, base - h - 4, 3.5, 0, Math.PI * 2); ctx.fill();
  }
  if (stage === 5) {
    // The harvest itself, crop by crop.
    const hx = cx + sway * 1.6, hy = base - h - 2;
    if (bed.crop === 'sunpetal') {
      ctx.fillStyle = crop.flower;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(hx + Math.cos(a) * 11, hy + Math.sin(a) * 11, 6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#8a5a33';
      ctx.beginPath(); ctx.arc(hx, hy, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#5d3d24';
      for (let i = 0; i < 6; i++) {
        ctx.beginPath(); ctx.arc(hx - 3 + (i % 3) * 3, hy - 3 + Math.floor(i / 3) * 6, 1, 0, Math.PI * 2); ctx.fill();
      }
    } else if (bed.crop === 'tomato') {
      ctx.fillStyle = '#e4572e';
      for (const [tx, ty] of [[-10, -6], [10, -8], [0, 4]]) {
        ctx.beginPath(); ctx.arc(hx + tx, hy + ty, 8, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.5)';
        ctx.beginPath(); ctx.arc(hx + tx - 2, hy + ty - 2, 2.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#e4572e';
      }
    } else if (bed.crop === 'carrot') {
      ctx.fillStyle = '#ff8c42';
      for (const [tx, ty] of [[-8, 0], [8, -2], [0, 6]]) {
        ctx.beginPath();
        ctx.moveTo(hx + tx - 4, hy + ty - 8);
        ctx.lineTo(hx + tx + 4, hy + ty - 8);
        ctx.lineTo(hx + tx, hy + ty + 8);
        ctx.closePath(); ctx.fill();
      }
    } else if (bed.crop === 'pumpkin') {
      ctx.fillStyle = '#f4842b';
      ctx.beginPath(); ctx.ellipse(hx, hy + 2, 15, 12, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#c65b1e'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(hx - 5, hy - 8); ctx.quadraticCurveTo(hx - 5, hy + 12, hx - 5, hy + 12); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(hx + 5, hy - 8); ctx.quadraticCurveTo(hx + 5, hy + 12, hx + 5, hy + 12); ctx.stroke();
      ctx.fillStyle = '#4e8a3f';
      ctx.fillRect(hx - 2, hy - 14, 4, 8);
    } else if (bed.crop === 'moonberry') {
      ctx.fillStyle = '#8e6cc8';
      for (const [tx, ty] of [[-9, -4], [9, -6], [0, 2], [-3, -10], [5, 4]]) {
        ctx.beginPath(); ctx.arc(hx + tx, hy + ty, 5.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#d9c8ff';
        ctx.beginPath(); ctx.arc(hx + tx - 1.5, hy + ty - 1.5, 1.8, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#8e6cc8';
      }
    } else if (bed.crop === 'corn') {
      // A golden cob peeking from its husk.
      ctx.fillStyle = '#7cc46a';
      ctx.beginPath(); ctx.ellipse(hx, hy, 8, 14, 0.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffe066';
      ctx.beginPath(); ctx.ellipse(hx + 2, hy - 2, 5, 11, 0.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f7c948';
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 2; c++) {
          ctx.beginPath(); ctx.arc(hx + c * 4 - 1, hy - 8 + r * 6, 1.4, 0, Math.PI * 2); ctx.fill();
        }
      }
    } else if (bed.crop === 'lettuce') {
      ctx.fillStyle = '#9ed69a';
      ctx.beginPath(); ctx.arc(hx, hy, 13, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#c8ecc8';
      ctx.beginPath(); ctx.arc(hx - 3, hy - 3, 6, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#7cc46a'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(hx, hy, 8, 0.3, Math.PI - 0.3); ctx.stroke();
    } else if (bed.crop === 'strawberry') {
      ctx.fillStyle = '#ff5e7a';
      for (const [tx, ty] of [[-9, -4], [9, -6], [0, 3]]) {
        ctx.beginPath();
        ctx.moveTo(hx + tx - 6, hy + ty - 4);
        ctx.quadraticCurveTo(hx + tx, hy + ty + 10, hx + tx + 6, hy + ty - 4);
        ctx.quadraticCurveTo(hx + tx, hy + ty - 8, hx + tx - 6, hy + ty - 4);
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.arc(hx + tx - 2, hy + ty - 1, 1, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(hx + tx + 2, hy + ty + 3, 1, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ff5e7a';
      }
    }
    // Sparkles: ready to harvest.
    const tw = 0.5 + 0.5 * Math.sin(t * 4 + b.x);
    ctx.fillStyle = `rgba(255, 240, 150, ${0.5 + tw * 0.5})`;
    for (const [sx, sy, s] of [[-22, -26, 4], [20, -30, 3], [26, -8, 4], [-26, -6, 3]]) {
      drawStar(ctx, b.x + b.w / 2 + sx, b.y + 18 + sy, s * (0.8 + tw * 0.4));
    }
  }
}

function drawStar(ctx, x, y, r) {
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const rad = i % 2 === 0 ? r : r * 0.4;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

export function drawBed(ctx, state, index, t) {
  const col = index % BED_COLS;
  const row = Math.floor(index / BED_COLS);
  const b = bedRect(col, row);
  const bed = state.beds[index];
  drawSoil(ctx, b, bed, t);
  if (bed.crop) {
    const stage = stageOf(bed);
    drawCropPlant(ctx, b, bed, stage, t);
  } else {
    // Bare bed: a few hopeful sprouts of grass and a garden marker.
    ctx.strokeStyle = '#5da84a';
    ctx.lineWidth = 2;
    const rng = mulberry(index * 13 + 5);
    for (let i = 0; i < 3; i++) {
      const gx = b.x + 20 + rng() * (b.w - 40);
      const gy = b.y + 16 + rng() * (b.h - 28);
      ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx + 2, gy - 6); ctx.stroke();
    }
  }
  if (bed.weed) {
    ctx.strokeStyle = '#2f6b2f';
    ctx.lineWidth = 2.5;
    for (const [wx, wy] of [[b.x + 24, b.y + 20], [b.x + b.w - 26, b.y + 46], [b.x + b.w / 2, b.y + 14]]) {
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(wx + i * 5, wy - 12); ctx.stroke();
      }
    }
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('WEEDS!', b.x + b.w / 2, b.y - 6);
  }
  if (bed.pest) {
    ctx.fillStyle = '#3a2b1a';
    for (const [px, py] of [[b.x + 30, b.y + 22], [b.x + 44, b.y + 40], [b.x + b.w - 34, b.y + 26]]) {
      ctx.beginPath(); ctx.arc(px, py, 3, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(px + 6, py + 4, 2.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('APHIDS!', b.x + b.w / 2, b.y - 6);
  }
  // Selection ring + stage label.
  if (state.selectedBed === index) {
    ctx.strokeStyle = '#ffe066';
    ctx.lineWidth = 4;
    rr(ctx, b.x - 4, b.y - 4, b.w + 8, b.h + 8, 14);
    ctx.stroke();
  }
  if (bed.crop) {
    const stage = stageOf(bed);
    const label = stage === 5 ? 'READY!' : stage === 1 ? 'seed' : stage === 2 ? 'sprout' : stage === 3 ? 'growing' : 'mature';
    ctx.fillStyle = stage === 5 ? '#ffe066' : 'rgba(255,255,255,0.85)';
    ctx.font = stage === 5 ? 'bold 12px Georgia, serif' : '11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, b.x + b.w / 2, b.y + b.h - 4);
    if (!bed.watered && stage < 5) {
      // Thirsty drop.
      ctx.fillStyle = '#7ec8e8';
      ctx.beginPath();
      ctx.moveTo(b.x + b.w - 14, b.y + 10);
      ctx.quadraticCurveTo(b.x + b.w - 8, b.y + 20, b.x + b.w - 14, b.y + 22);
      ctx.quadraticCurveTo(b.x + b.w - 20, b.y + 20, b.x + b.w - 14, b.y + 10);
      ctx.fill();
    }
  }
}

export function drawButterflies(ctx, t) {
  const flies = [
    { x: 300, y: 200, c: '#ff8fb3', ph: 0 },
    { x: 700, y: 300, c: '#ffd94d', ph: 2 },
    { x: 520, y: 180, c: '#b388ff', ph: 4 },
    { x: 150, y: 380, c: '#ff8fb3', ph: 1 },
    { x: 860, y: 220, c: '#7ec8e8', ph: 3 },
    { x: 620, y: 420, c: '#ff9f1c', ph: 5 },
  ];
  for (const f of flies) {
    const x = f.x + Math.sin(t * 0.7 + f.ph) * 26;
    const y = f.y + Math.cos(t * 0.9 + f.ph) * 14;
    const flap = Math.sin(t * 14 + f.ph) * 0.6;
    ctx.fillStyle = f.c;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(flap * 0.3);
    ctx.beginPath(); ctx.ellipse(-5, 0, 6, 4, -0.5 - flap * 0.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(5, 0, 6, 4, 0.5 + flap * 0.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#333';
    ctx.fillRect(-1, -4, 2, 8);
    ctx.restore();
  }
  // Bees.
  ctx.fillStyle = '#f7c948';
  for (const [bx, by, ph] of [[420, 240, 0], [640, 380, 3], [240, 300, 5], [560, 210, 1], [760, 440, 2]]) {
    const x = bx + Math.sin(t * 2.2 + ph) * 18;
    const y = by + Math.cos(t * 1.7 + ph) * 10;
    ctx.beginPath(); ctx.ellipse(x, y, 5, 3.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#333'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(x - 1, y - 3); ctx.lineTo(x - 1, y + 3); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 2, y - 3); ctx.lineTo(x + 2, y + 3); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.beginPath(); ctx.ellipse(x - 1, y - 5, 4, 2.5, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f7c948';
  }
}

export function drawRain(ctx, state, t) {
  if (state.weather !== 'rainy') return;
  ctx.strokeStyle = 'rgba(160,200,255,0.55)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 60; i++) {
    const x = ((i * 97 + t * 220) % 1320) - 20;
    const y = ((i * 53 + t * 520) % 430) + 66;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 6, y + 18);
    ctx.stroke();
  }
}

export function drawSnow(ctx, state, t) {
  if (state.weather !== 'snowy') return;
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  for (let i = 0; i < 70; i++) {
    const x = ((i * 113 + t * 24) % 1300) - 10;
    const y = ((i * 71 + t * 60) % 420) + 66;
    ctx.beginPath(); ctx.arc(x, y, 2 + (i % 3) * 0.6, 0, Math.PI * 2); ctx.fill();
  }
}

export function drawLeaves(ctx, state, t) {
  // Autumn leaves drifting across the garden.
  if (seasonOf(state).id !== 'autumn') return;
  for (let i = 0; i < 14; i++) {
    const x = ((i * 173 + t * 30) % 1340) - 30;
    const y = 80 + ((i * 97 + t * 46) % 400);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.sin(t * 2 + i) * 0.8);
    ctx.fillStyle = ['#e8a33d', '#c65b4e', '#f7c948'][i % 3];
    ctx.beginPath(); ctx.ellipse(0, 0, 6, 3.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}

export function drawFireflies(ctx, state, t) {
  // Fireflies glow over the beds at dusk in summer and autumn.
  if (seasonOf(state).id !== 'summer' && seasonOf(state).id !== 'autumn') return;
  for (let i = 0; i < 10; i++) {
    const x = 120 + ((i * 127 + Math.sin(t * 0.6 + i) * 40) % 1040);
    const y = 180 + ((i * 89 + Math.cos(t * 0.5 + i) * 30) % 280);
    const glow = 0.35 + 0.65 * Math.abs(Math.sin(t * 2 + i * 1.7));
    ctx.fillStyle = `rgba(255, 240, 130, ${glow})`;
    ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = `rgba(255, 240, 130, ${glow * 0.25})`;
    ctx.beginPath(); ctx.arc(x, y, 8, 0, Math.PI * 2); ctx.fill();
  }
}
