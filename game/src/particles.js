// particles.js — the living table: drifting embers and fireflies behind the
// cards, plus bursts when a strike lands or a combo kindles. One canvas,
// device-pixel aware, pauses itself when the tab is hidden.

let canvas, ctx, motes = [], sparks = [], raf = 0, last = 0;

function resize() {
  const dpr = Math.min(2, devicePixelRatio || 1);
  canvas.width = 1280 * dpr;
  canvas.height = 720 * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function spawnMote(anywhere) {
  const hues = ['#ffb37a', '#ffd166', '#7dd3fc', '#c4b5fd', '#86efac'];
  return {
    x: Math.random() * 1280,
    y: anywhere ? Math.random() * 720 : 730,
    r: 0.8 + Math.random() * 2.2,
    vy: -(6 + Math.random() * 16),
    sway: Math.random() * Math.PI * 2,
    colour: hues[(Math.random() * hues.length) | 0],
    alpha: 0.25 + Math.random() * 0.55,
  };
}

function frame(now) {
  raf = requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
  last = now;
  ctx.clearRect(0, 0, 1280, 720);
  for (const m of motes) {
    m.y += m.vy * dt;
    m.sway += dt * 1.4;
    m.x += Math.sin(m.sway) * 12 * dt;
    if (m.y < -8) Object.assign(m, spawnMote(false));
    ctx.globalAlpha = m.alpha * (0.7 + 0.3 * Math.sin(m.sway * 2));
    ctx.fillStyle = m.colour;
    ctx.beginPath(); ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2); ctx.fill();
  }
  sparks = sparks.filter((s) => s.life > 0);
  for (const s of sparks) {
    s.life -= dt;
    s.x += s.vx * dt; s.y += s.vy * dt;
    s.vy += 260 * dt;
    ctx.globalAlpha = Math.max(0, s.life / s.maxLife);
    ctx.fillStyle = s.colour;
    ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export function startParticles(el) {
  canvas = el;
  ctx = canvas.getContext('2d');
  resize();
  motes = Array.from({ length: 90 }, () => spawnMote(true));
  if (!raf) raf = requestAnimationFrame(frame);
}

// A burst of sparks at stage coordinates (1280×720 space).
export function burst(x, y, colour, count = 26, speed = 240) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = speed * (0.3 + Math.random() * 0.9);
    sparks.push({
      x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60,
      r: 1.2 + Math.random() * 2.6, colour,
      life: 0.5 + Math.random() * 0.7, maxLife: 1.1,
    });
  }
}

// A rising ring of light for victories and kindled combos.
export function celebrate(colour = '#ffd166') {
  for (let i = 0; i < 5; i++) {
    setTimeout(() => burst(240 + i * 200, 560 - (i % 2) * 90, colour, 34, 320), i * 130);
  }
}
