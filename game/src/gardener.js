// Goldleaf Hollow — the gardener: a small farmer who walks the lawn with
// her watering can. Written fresh for the v3 rewrite.

export function createGardener(x, y) {
  return { x, y, tx: x, ty: y, dir: 1, step: 0, moving: false, tool: 'water' };
}

export function walkTo(g, x, y) {
  g.tx = x;
  g.ty = y;
  g.moving = true;
}

// Move toward the target at ~140 px/s; returns true while still walking.
export function updateGardener(g, dt) {
  const dx = g.tx - g.x;
  const dy = g.ty - g.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 3) {
    g.moving = false;
    return false;
  }
  const speed = 150 * dt;
  const hop = Math.min(dist, speed);
  g.x += (dx / dist) * hop;
  g.y += (dy / dist) * hop;
  g.dir = dx >= 0 ? 1 : -1;
  g.step += dt * 9;
  return true;
}

// Draw the gardener at her position. scale ~1 draws her about 46 px tall.
export function drawGardener(ctx, g, scale = 1) {
  const bob = g.moving ? Math.sin(g.step) * 2 * scale : 0;
  const x = g.x;
  const y = g.y + bob;
  // Shadow stays on the ground even while the walk bobs — otherwise she
  // floats. Drawn first, at the un-bobbed ground line.
  ctx.save();
  ctx.translate(x, g.y);
  ctx.scale(scale, scale);
  ctx.fillStyle = 'rgba(20, 12, 4, 0.30)';
  ctx.beginPath();
  ctx.ellipse(0, 22, 15, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  // Boots.
  ctx.fillStyle = '#5d3a1e';
  ctx.fillRect(-9, 14, 7, 8);
  ctx.fillRect(2, 14, 7, 8);
  // Dress (white apron) and blue sleeves.
  ctx.fillStyle = '#f4ead2';
  ctx.beginPath();
  ctx.moveTo(-8, -2);
  ctx.lineTo(8, -2);
  ctx.lineTo(11, 15);
  ctx.lineTo(-11, 15);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#6d8fd0';
  ctx.fillRect(-12, -4, 6, 12);
  ctx.fillRect(6, -4, 6, 12);
  // Arms: one holds the watering can out to the side she faces, the other
  // rests at her side.
  ctx.fillStyle = '#7a9e7e';
  ctx.beginPath();
  ctx.arc(10 * g.dir, 2, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(-9 * g.dir, 3, 3.5, 0, Math.PI * 2);
  ctx.fill();
  // Watering can.
  ctx.fillStyle = '#8fae9a';
  ctx.fillRect(10 * g.dir - 3, -2, 12, 8);
  ctx.fillStyle = '#6b8f7a';
  ctx.fillRect(10 * g.dir + 9, 0, 8, 2);
  // Head and straw hat.
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(0, -12, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c25a';
  ctx.beginPath();
  ctx.ellipse(0, -16, 15, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -17, 8, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#c98f2e';
  ctx.fillRect(-8, -18, 16, 2);
  ctx.restore();
}
