// Goldleaf Hollow — scene rendering: seasonal backdrop, soil beds, crops
// in six growth stages, farm buildings, hens and bees, the gardener, and
// drifting seasonal particles. Written fresh for the v3 rewrite.

import { CROPS, BEDS, STALL, COOP, HIVE, COMPOST, seasonOf, isMarketDay, bedRect, cropById } from './config.js';
import { bedReady } from './world.js';
import { drawGardener } from './gardener.js';

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// Deterministic wobble so particles sit still between frames of one
// moment but drift as time passes.
function wobble(i, t, amp, speed) {
  return Math.sin(i * 12.9898 + t * speed) * amp;
}

function drawBackdrop(ctx, images, state) {
  const img = images[seasonOf(state.day).bg];
  if (img) {
    ctx.drawImage(img, 0, 0, 1280, 640);
  } else {
    const g = ctx.createLinearGradient(0, 0, 0, 640);
    g.addColorStop(0, '#9fc48a');
    g.addColorStop(1, '#5d7d46');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1280, 640);
  }
}

function drawParticles(ctx, state, t) {
  const season = seasonOf(state.day).name;
  ctx.save();
  if (season === 'Spring') {
    ctx.fillStyle = 'rgba(244, 178, 205, 0.85)';
    for (let i = 0; i < 16; i++) {
      const x = (i * 173 + t * 12) % 1280;
      const y = 60 + ((i * 97 + t * 22) % 420);
      ctx.beginPath();
      ctx.ellipse(x, y, 4, 2.5, wobble(i, t, 0.6, 1), 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (season === 'Summer') {
    for (let i = 0; i < 4; i++) {
      const x = 300 + i * 220 + wobble(i, t, 30, 0.7);
      const y = 130 + ((i * 53) % 90) + wobble(i + 9, t, 16, 1.1);
      ctx.fillStyle = i % 2 ? '#f2a93b' : '#e87fb0';
      ctx.beginPath();
      ctx.ellipse(x - 5, y, 6, 4, -0.5, 0, Math.PI * 2);
      ctx.ellipse(x + 5, y, 6, 4, 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (season === 'Autumn') {
    ctx.fillStyle = 'rgba(224, 122, 42, 0.8)';
    for (let i = 0; i < 14; i++) {
      const x = (i * 211 + t * 18) % 1280;
      const y = 40 + ((i * 131 + t * 34) % 440);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(wobble(i, t, 1.2, 0.8));
      ctx.fillRect(-4, -2, 8, 4);
      ctx.restore();
    }
  } else {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    for (let i = 0; i < 40; i++) {
      const x = (i * 167 + t * 9) % 1280;
      const y = (i * 89 + t * 26) % 500;
      ctx.beginPath();
      ctx.arc(x, y, 1.6 + (i % 3) * 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawCropSprite(ctx, crop, x, y, size, growth) {
  const s = size;
  ctx.save();
  ctx.translate(x, y);
  if (growth < 0.15) {
    // Fresh mound: a little heap of soil with two leaves.
    ctx.fillStyle = '#5d3a1e';
    ctx.beginPath();
    ctx.ellipse(0, 4, s * 0.32, s * 0.12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = crop.leaf;
    ctx.beginPath();
    ctx.ellipse(-4, -2, 5, 3, -0.6, 0, Math.PI * 2);
    ctx.ellipse(4, -2, 5, 3, 0.6, 0, Math.PI * 2);
    ctx.fill();
  } else if (growth < 0.45) {
    // Sprout: two leaves and a stem.
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, 6);
    ctx.lineTo(0, -6);
    ctx.stroke();
    ctx.fillStyle = crop.leaf;
    ctx.beginPath();
    ctx.ellipse(-6, -6, 7, 4, -0.7, 0, Math.PI * 2);
    ctx.ellipse(6, -6, 7, 4, 0.7, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Bush with fruit. The fruit grows in with the stage.
    ctx.fillStyle = crop.leaf;
    ctx.beginPath();
    ctx.ellipse(-7, 2, 8, 6, -0.4, 0, Math.PI * 2);
    ctx.ellipse(7, 2, 8, 6, 0.4, 0, Math.PI * 2);
    ctx.ellipse(0, -4, 8, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    const f = Math.min(1, (growth - 0.45) / 0.55);
    drawFruit(ctx, crop, 0, -2, s * (0.3 + 0.25 * f));
  }
  ctx.restore();
}

function drawFruit(ctx, crop, x, y, r) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = crop.hue;
  if (crop.id === 'sunpetal') {
    for (let p = 0; p < 8; p++) {
      const a = (p / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * r * 0.8, Math.sin(a) * r * 0.8, r * 0.5, r * 0.28, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#7a4a12';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.55, 0, Math.PI * 2);
    ctx.fill();
  } else if (crop.id === 'carrot') {
    ctx.beginPath();
    ctx.moveTo(-r * 0.5, -r * 0.4);
    ctx.lineTo(r * 0.5, -r * 0.4);
    ctx.lineTo(0, r);
    ctx.closePath();
    ctx.fill();
  } else if (crop.id === 'pumpkin') {
    ctx.beginPath();
    ctx.ellipse(0, 0, r, r * 0.85, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(120, 50, 0, 0.5)';
    ctx.lineWidth = 1.5;
    for (const off of [-0.45, 0, 0.45]) {
      ctx.beginPath();
      ctx.ellipse(off * r, 0, r * 0.25, r * 0.8, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else if (crop.id === 'moonberry') {
    for (const [dx, dy, rr] of [[-0.5, 0.2, 0.45], [0.5, 0.2, 0.45], [0, -0.4, 0.5]]) {
      ctx.beginPath();
      ctx.arc(dx * r, dy * r, rr * r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath();
    ctx.arc(-r * 0.2, -r * 0.55, r * 0.12, 0, Math.PI * 2);
    ctx.fill();
  } else if (crop.id === 'corn') {
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.55, r, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    for (let row = -2; row <= 2; row++) {
      ctx.fillRect(-r * 0.3, row * r * 0.35, r * 0.6, 1.5);
    }
  } else if (crop.id === 'lettuce') {
    ctx.fillStyle = '#a8d98a';
    for (const [dx, dy] of [[-0.5, 0.3], [0.5, 0.3], [0, -0.35], [-0.2, -0.1], [0.25, 0]]) {
      ctx.beginPath();
      ctx.arc(dx * r, dy * r, r * 0.45, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (crop.id === 'strawberry') {
    ctx.beginPath();
    ctx.arc(-r * 0.4, -r * 0.2, r * 0.5, 0, Math.PI * 2);
    ctx.arc(r * 0.4, -r * 0.2, r * 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-r * 0.85, -r * 0.1);
    ctx.lineTo(r * 0.85, -r * 0.1);
    ctx.lineTo(0, r * 0.95);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    for (const [dx, dy] of [[-0.3, 0.1], [0.3, 0.1], [0, 0.45]]) {
      ctx.beginPath();
      ctx.arc(dx * r, dy * r, 1.2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Tomato: a cluster of round red fruit.
    for (const [dx, dy, rr] of [[-0.45, 0.25, 0.5], [0.45, 0.25, 0.5], [0, -0.35, 0.55]]) {
      ctx.beginPath();
      ctx.arc(dx * r, dy * r, rr * r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.beginPath();
    ctx.arc(-r * 0.6, 0, r * 0.12, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawBeds(ctx, state, t) {
  for (let i = 0; i < 18; i++) {
    const bed = state.beds[i];
    const r = bedRect(i);
    const selected = state.selectedBed === i;
    const ready = bedReady(bed);
    // Soil.
    ctx.fillStyle = '#6b4423';
    roundRect(ctx, r.x, r.y, r.w, r.h, 9);
    ctx.fill();
    ctx.strokeStyle = ready ? '#f7c948' : selected ? '#ffd97a' : '#4a2c14';
    ctx.lineWidth = ready || selected ? 3 : 2;
    ctx.stroke();
    // Furrows.
    ctx.strokeStyle = 'rgba(40, 20, 6, 0.55)';
    ctx.lineWidth = 1.5;
    for (const fy of [r.y + 16, r.y + 31, r.y + 46]) {
      ctx.beginPath();
      ctx.moveTo(r.x + 10, fy);
      ctx.lineTo(r.x + r.w - 10, fy);
      ctx.stroke();
    }
    const cx = r.x + r.w / 2;
    if (bed.crop !== null) {
      const crop = cropById(bed.crop);
      drawCropSprite(ctx, crop, cx, r.y + 26, 26, bed.growth);
      if (ready) {
        // Sparkles on a ready crop.
        ctx.fillStyle = '#fff3b0';
        for (let s = 0; s < 4; s++) {
          const sx = cx - 22 + ((s * 17 + Math.floor(t * 2)) % 44);
          const sy = r.y + 8 + ((s * 11) % 18);
          ctx.beginPath();
          ctx.arc(sx, sy, 1.8, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#ffd94a';
        ctx.font = 'bold 13px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('READY!', cx, r.y + r.h - 6);
      } else {
        ctx.fillStyle = '#e8d9b8';
        ctx.font = '11px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('growing', cx, r.y + r.h - 6);
        if (!bed.watered) {
          // A thirsty bed shows a blue drop.
          ctx.fillStyle = '#7ec8f2';
          ctx.beginPath();
          ctx.arc(r.x + r.w - 14, r.y + 12, 4, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(r.x + r.w - 14, r.y + 4);
          ctx.lineTo(r.x + r.w - 10, r.y + 11);
          ctx.lineTo(r.x + r.w - 18, r.y + 11);
          ctx.closePath();
          ctx.fill();
        }
      }
    } else if (bed.weeds) {
      ctx.strokeStyle = '#6fae4e';
      ctx.lineWidth = 2;
      for (const wx of [cx - 14, cx, cx + 14]) {
        ctx.beginPath();
        ctx.moveTo(wx, r.y + r.h - 12);
        ctx.lineTo(wx - 3, r.y + r.h - 26);
        ctx.moveTo(wx, r.y + r.h - 12);
        ctx.lineTo(wx + 3, r.y + r.h - 24);
        ctx.stroke();
      }
    } else {
      // A few green shoots of grass on an empty bed.
      ctx.strokeStyle = 'rgba(120, 170, 90, 0.7)';
      ctx.lineWidth = 1.5;
      for (const wx of [cx - 20, cx + 18]) {
        ctx.beginPath();
        ctx.moveTo(wx, r.y + r.h - 10);
        ctx.lineTo(wx, r.y + r.h - 18);
        ctx.stroke();
      }
    }
  }
}

function drawFarm(ctx, state, t) {
  // A soft drop shadow grounds the buildings and keeps their labels
  // readable against bright backdrops (snow especially).
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 4;
  ctx.shadowOffsetY = 2;
  // Coop with hens.
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(COOP.x, COOP.y + 22, COOP.w, 40);
  ctx.fillStyle = '#6b4423';
  ctx.beginPath();
  ctx.moveTo(COOP.x - 4, COOP.y + 24);
  ctx.lineTo(COOP.x + COOP.w / 2, COOP.y);
  ctx.lineTo(COOP.x + COOP.w + 4, COOP.y + 24);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3a2410';
  ctx.fillRect(COOP.x + COOP.w / 2 - 8, COOP.y + 34, 16, 28);
  ctx.fillStyle = '#fff';
  for (let h = 0; h < 3; h++) {
    const hx = COOP.x - 26 + h * 16 + wobble(h, t, 3, 1.4);
    const hy = COOP.y + 58;
    ctx.beginPath();
    ctx.ellipse(hx, hy, 8, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e2483d';
    ctx.beginPath();
    ctx.arc(hx + 5, hy - 6, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
  }
  ctx.fillStyle = '#e8d9b8';
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('COOP', COOP.x + COOP.w / 2, COOP.y - 6);
  // Beehive with bees.
  ctx.fillStyle = '#e8b93c';
  ctx.beginPath();
  ctx.moveTo(HIVE.x, HIVE.y + HIVE.h);
  ctx.lineTo(HIVE.x + 6, HIVE.y + 14);
  ctx.quadraticCurveTo(HIVE.x + HIVE.w / 2, HIVE.y - 6, HIVE.x + HIVE.w - 6, HIVE.y + 14);
  ctx.lineTo(HIVE.x + HIVE.w, HIVE.y + HIVE.h);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#9a7414';
  ctx.lineWidth = 2;
  for (const by of [HIVE.y + 24, HIVE.y + 40, HIVE.y + 54]) {
    ctx.beginPath();
    ctx.moveTo(HIVE.x + 4, by);
    ctx.lineTo(HIVE.x + HIVE.w - 4, by);
    ctx.stroke();
  }
  ctx.fillStyle = '#f7d54a';
  for (let b = 0; b < 3; b++) {
    const bx = HIVE.x + HIVE.w / 2 + wobble(b + 5, t, 22, 1.8);
    const by = HIVE.y + 10 + wobble(b + 11, t, 10, 2.2);
    ctx.beginPath();
    ctx.arc(bx, by, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#e8d9b8';
  ctx.fillText('HIVE', HIVE.x + HIVE.w / 2, HIVE.y - 6);
  // Compost heap.
  ctx.fillStyle = '#5d3a1e';
  ctx.beginPath();
  ctx.moveTo(COMPOST.x, COMPOST.y + COMPOST.h);
  ctx.lineTo(COMPOST.x + 10, COMPOST.y + 12);
  ctx.lineTo(COMPOST.x + COMPOST.w - 10, COMPOST.y + 12);
  ctx.lineTo(COMPOST.x + COMPOST.w, COMPOST.y + COMPOST.h);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#6fae4e';
  ctx.beginPath();
  ctx.ellipse(COMPOST.x + COMPOST.w / 2, COMPOST.y + 12, 16, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8d9b8';
  ctx.fillText('COMPOST', COMPOST.x + COMPOST.w / 2, COMPOST.y - 6);
  // Market stall: a gold pulse on market days (shared helper, so the
  // highlight can never disagree with the 1.5× price rule). The day
  // itself is already announced in the goal strip and on the END DAY
  // button, so no extra tag is drawn over the farmhouse roof.
  if (isMarketDay(state.day)) {
    ctx.save();
    ctx.globalAlpha = 0.35 + 0.2 * Math.sin(t * 3);
    ctx.strokeStyle = '#ffd94a';
    ctx.lineWidth = 4;
    roundRect(ctx, STALL.x, STALL.y, STALL.w, STALL.h, 12);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

// The whole scene: backdrop, particles, beds, farm, gardener.
// On the title screen the scene drops 26 px so the title's subtitle and
// tagline clear the top bed row instead of striking through it.
export function drawScene(ctx, images, state, t) {
  drawBackdrop(ctx, images, state);
  drawParticles(ctx, state, t);
  const dy = state.screen === 'title' ? 26 : 0;
  ctx.save();
  ctx.translate(0, dy);
  drawBeds(ctx, state, t);
  drawFarm(ctx, state, t);
  if (state.gardener) drawGardener(ctx, state.gardener, 1.1);
  ctx.restore();
}
