// Goldleaf Hollow v3 — the gardener: a small original character drawn with
// canvas paths. No sprites, no photos: every pixel of her is code. She
// turns to face her walk direction, bobs while walking, and leans forward
// with the watering can while watering.

export function gardenerFor(state) {
  return { dir: state.gardener.dir, moving: state.gardener.moving, watering: state.gardener.watering };
}

export function drawGardener(ctx, x, y, opts = {}) {
  const s = opts.scale ?? 1;
  const dir = opts.dir ?? 1;
  const moving = !!opts.moving;
  const watering = !!opts.watering;
  const t = opts.t ?? 0;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.scale(dir, 1);

  const bob = moving ? Math.sin(t * 10) * 1.5 : 0;

  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath();
  ctx.ellipse(0, 1, 15, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  // Legs — two boots stepping when moving.
  ctx.fillStyle = '#5b3a29';
  const step = moving ? Math.sin(t * 10) * 4 : 0;
  ctx.fillRect(-7 + step, -11 + bob, 5, 11);
  ctx.fillRect(2 - step, -11 - bob, 5, 11);

  // Apron dress — sky blue overalls with a cream apron.
  ctx.fillStyle = '#6aa9d8';
  ctx.beginPath();
  ctx.moveTo(-11, -30);
  ctx.lineTo(11, -30);
  ctx.lineTo(13, -10);
  ctx.lineTo(-13, -10);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#fff8e7';
  ctx.beginPath();
  ctx.moveTo(-8, -30);
  ctx.lineTo(8, -30);
  ctx.lineTo(10, -12);
  ctx.lineTo(-10, -12);
  ctx.closePath();
  ctx.fill();

  // Arms — one swings, one holds the watering can when watering.
  ctx.strokeStyle = '#e8a87c';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  if (watering) {
    ctx.beginPath(); ctx.moveTo(-8, -28); ctx.lineTo(-14, -18); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(8, -28); ctx.lineTo(15, -16); ctx.stroke();
  } else {
    const swing = moving ? Math.sin(t * 10) * 3 : 0;
    ctx.beginPath(); ctx.moveTo(-8, -28); ctx.lineTo(-12, -16 + swing); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(8, -28); ctx.lineTo(12, -16 - swing); ctx.stroke();
  }

  // Watering can — appears when watering.
  if (watering) {
    ctx.fillStyle = '#c0c8d0';
    ctx.fillRect(12, -22, 10, 8);
    ctx.fillStyle = '#9aa5b1';
    ctx.fillRect(12, -22, 10, 3);
    ctx.strokeStyle = '#8a94a0';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(22, -20); ctx.lineTo(28, -14); ctx.stroke();
    // Droplets.
    ctx.fillStyle = '#7ec8f0';
    for (let i = 0; i < 3; i++) {
      const dy = ((t * 60 + i * 8) % 18);
      ctx.beginPath(); ctx.arc(27 + i * 2, -12 + dy, 1.5, 0, Math.PI * 2); ctx.fill();
    }
  }

  // Head.
  ctx.fillStyle = '#ffdbac';
  ctx.beginPath(); ctx.arc(0, -38, 8, 0, Math.PI * 2); ctx.fill();

  // Hair — two brown buns peeking under the hat.
  ctx.fillStyle = '#6b4423';
  ctx.beginPath(); ctx.arc(-8, -40, 3.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(8, -40, 3.5, 0, Math.PI * 2); ctx.fill();

  // Straw hat — wide brim, warm yellow, with a red ribbon.
  ctx.fillStyle = '#f2c94c';
  ctx.beginPath(); ctx.ellipse(0, -43, 13, 3.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(0, -46, 7, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#e4572e';
  ctx.fillRect(-7, -45, 14, 2);

  // Face — two eyes and a smile.
  ctx.fillStyle = '#2b2b2b';
  ctx.beginPath(); ctx.arc(-3, -38, 1, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(3, -38, 1, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#b56b45';
  ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.arc(0, -36, 2.5, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();

  ctx.restore();
}
