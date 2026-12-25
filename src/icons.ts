import type { AnimationItem } from 'lottie-web/build/player/lottie_light';
import { load, make } from './library';
import { $, C, Spring, calm, clamp, fit, lerp, smooth, whileVisible } from './util';

type Shape = (a: number) => number;
// Outlines as distance from the centre, where 1 is half a tile.
const TAU = Math.PI * 2, N = 96;
const square: Shape = (a) => 0.98 / Math.pow(Math.abs(Math.cos(a)) ** 5 + Math.abs(Math.sin(a)) ** 5, 0.2);
const wavy = (n: number, d: number, r = 1.06): Shape => (a) => r + Math.cos(a * n) * d;
const poly = (n: number, r = 1.14): Shape => (a) => { const s = TAU / n, q = ((((a + s / 2) % s) + s) % s) - s / 2; return Math.min(r * 0.985, (r * Math.cos(s / 2) * 1.06) / Math.cos(q)); };
const clover: Shape = (a) => 1.08 - Math.cos(a * 4) * 0.11;

type Bit = 'heart' | 'star' | 'note' | 'paper' | 'dash' | 'dot' | 'zed';
// id, before, after, shape once on, does that shape keep turning, what flies out
const ICONS: [string, string, string, Shape, number, Bit][] = [
  ['i-menu', 'Menu', 'Close', wavy(1, 0, 1.08), 0, 'dash'], ['i-heart', 'Like', 'Liked', wavy(8, 0.075), 0.3, 'heart'],
  ['i-play', 'Play', 'Pause', wavy(12, 0.055), 0.7, 'note'], ['i-save', 'Save', 'Saved', poly(6), 0.18, 'star'],
  ['i-download', 'Download', 'Got it', wavy(1, 0, 1.08), 0, 'dot'], ['i-toggle', 'Day', 'Night', wavy(6, 0.05, 1.07), 0.15, 'star'],
  ['i-add', 'Add', 'Added', wavy(16, 0.05), 0.4, 'paper'], ['i-eye', 'Awake', 'Asleep', clover, 0, 'zed'],
];
const SKY = '#2B1F5C';

export function icons() {
  const sec = $('#icons'), row = $('.icon-row');
  const back = document.createElement('canvas'), front = document.createElement('canvas');
  front.className = 'party'; for (const c of [back, front]) { c.setAttribute('aria-hidden', 'true'); sec.prepend(c); }
  const B = fit(back), F = fit(front);
  const bits: { k: Bit; x: number; y: number; vx: number; vy: number; r: number; vr: number; s: number; t: number; life: number; g: number; f: string }[] = [];
  let touched = false, nudge = 1.5, turn = 0, night = false, dark = 0;

  const all = ICONS.map(([id, off, onName, shape, spin, bit], i) => {
    const el = document.createElement('button'); el.type = 'button'; el.className = 'ic'; el.setAttribute('aria-label', `${off} icon`); el.setAttribute('aria-pressed', 'false');
    el.innerHTML = `<span class="body"><span class="blob"></span></span><span class="name"><span>${off}</span><span>${onName}</span></span>`;
    row.append(el);
    const o = { el, body: $('.body', el), blob: $('.blob', el), shape, spin, bit, a: null as AnimationItem | null, on: false, head: 0, lane: 'on' as 'on' | 'off', fired: false, ang: 0, shown: -1, drawn: false,
      m: new Spring(0, 150, 11), size: new Spring(calm ? 1 : 0, 200, 13), x: new Spring(0, 170, 9), y: new Spring(0, 170, 9), r: new Spring(0, 150, 8), twist: new Spring(0, 70, 9), wait: 0.1 + i * 0.06, seen: calm };
    load(id).then((d) => { o.a = make(o.blob, d, { loop: false, autoplay: false }); o.shown = -1; if (calm) paint(o, 0); });
    el.onclick = () => flip(o);
    el.onpointerenter = (e) => { if (e.pointerType === 'mouse') { o.size.v += 1.6; o.r.v += 60; } };
    return o;
  });
  type Ic = (typeof all)[number];

  // One playhead per icon. 0-60 turns it on, 60-100 turns it off, and a click
  // half way simply runs the same frames the other way, so every frame joins up.
  const flip = (o: Ic) => {
    touched = true; o.on = !o.on; o.el.setAttribute('aria-pressed', String(o.on));
    if (o.on && o.lane === 'on' && o.head === 0) o.fired = false;
    if (o.bit === 'star' && o.el.textContent!.startsWith('Day')) { night = o.on; sec.classList.toggle('night', night); }
    if (calm) { o.lane = 'on'; o.head = o.on ? 60 : 0; o.m.x = o.on ? 1 : 0; dark = night ? 1 : 0; paint(o, 0); room(0); return; }
    o.size.v -= 3.2; o.twist.to += o.on ? 1.2 : -1.2;
    // the click pushes the others outwards, nearest first
    const a = o.el.getBoundingClientRect();
    for (const n of all) if (n !== o) { const b = n.el.getBoundingClientRect(), dx = b.left - a.left, dy = b.top - a.top, d = Math.hypot(dx, dy) || 1, p = 330 * Math.exp(-d / (a.width * 2.1)); setTimeout(() => { n.x.v += (dx / d) * p; n.y.v += (dy / d) * p; n.r.v += (dx / d) * p * 0.35; n.size.v -= p / 260; }, d / 2.6); }
  };
  const step = (o: Ic, dt: number) => {
    const f = dt * 62;
    if (o.lane === 'on') {
      if (o.on) o.head = Math.min(60, o.head + f);
      else if (o.head >= 60) { o.lane = 'off'; o.head = Math.min(100, 60 + f); }
      else o.head = Math.max(0, o.head - f * 1.5);
    } else {
      o.head = o.on ? Math.max(60, o.head - f * 1.5) : Math.min(100, o.head + f);
      if (o.on && o.head <= 60) o.lane = 'on';
      else if (!o.on && o.head >= 100) { o.lane = 'on'; o.head = 0; o.fired = false; }
    }
    if (o.on && !o.fired && o.head >= 15) { o.fired = true; burst(o); }
  };
  const paint = (o: Ic, dt: number) => {
    if (!o.a) return;
    if (Math.abs(o.head - o.shown) > 0.001) { o.a.goToAndStop(Math.min(o.head, 99.9), true); o.shown = o.head; }
    const m = calm ? o.m.x : o.m.step(dt, o.on ? 1 : 0), tw = calm ? 0 : o.twist.step(dt);
    if (o.on || Math.abs(m) > 0.002 || Math.abs(o.twist.v) > 0.01 || !o.drawn) {
      o.drawn = true; o.ang += o.spin * dt;
      const p: string[] = [], t = clamp(m, -0.25, 1.3);
      for (let i = 0; i < N; i++) { const a = (i / N) * TAU, r = lerp(square(a), o.shape(a + o.ang + tw), t) / 1.3; p.push(`${(50 + Math.cos(a) * r * 50).toFixed(2)}% ${(50 + Math.sin(a) * r * 50).toFixed(2)}%`); }
      o.blob.style.clipPath = `polygon(${p.join()})`;
    }
  };

  const burst = (o: Ic) => {
    const s = sec.getBoundingClientRect(), b = o.body.getBoundingClientRect(), x = b.left - s.left + b.width / 2, y = b.top - s.top + b.height / 2, u = b.width / 200, n = o.bit === 'zed' ? 6 : 18;
    const cols = [C.tomato, C.cobalt, C.butter, C.rose, C.green], up = o.bit === 'heart' || o.bit === 'note' || o.bit === 'zed';
    for (let i = 0; i < n; i++) {
      const a = o.bit === 'zed' ? -Math.PI / 2 + 0.5 + i * 0.05 : (i / n) * TAU + Math.random() * 0.4, v = o.bit === 'zed' ? 170 : 420 + Math.random() * 420;
      bits.push({ k: o.bit, x: x + Math.cos(a) * b.width * 0.42, y: y + Math.sin(a) * b.width * 0.42, vx: Math.cos(a) * v * u, vy: Math.sin(a) * v * u - (up ? 120 : 200), r: o.bit === 'dash' ? a : (Math.random() - 0.5) * 0.8, vr: o.bit === 'dash' ? 0 : (Math.random() - 0.5) * (up ? 2 : 9), s: (o.bit === 'zed' ? 12 + i * 2 : 11 + Math.random() * 13) * Math.max(0.7, u), t: o.bit === 'zed' ? -i * 0.2 : 0, life: 1.1 + Math.random() * 0.7, g: up ? -160 : o.bit === 'dash' ? 0 : 900, f: o.bit === 'heart' ? [C.tomato, C.rose, C.butter][i % 3] : o.bit === 'star' ? [C.butter, C.cobalt, C.tomato][i % 3] : o.bit === 'zed' ? C.cobalt : cols[i % 5] });
    }
  };
  const drawBit = (c: CanvasRenderingContext2D, q: (typeof bits)[number]) => {
    const s = q.s; c.fillStyle = c.strokeStyle = q.f; c.lineCap = c.lineJoin = 'round'; c.beginPath();
    if (q.k === 'heart') { c.moveTo(0, s); c.bezierCurveTo(-s * 1.7, -s * 0.2, -s, -s * 1.4, 0, -s * 0.5); c.bezierCurveTo(s, -s * 1.4, s * 1.7, -s * 0.2, 0, s); c.fill(); }
    else if (q.k === 'star') { for (let i = 0; i < 10; i++) { const a = (i * Math.PI) / 5 - Math.PI / 2, r = i % 2 ? s * 0.52 : s; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.lineWidth = s * 0.25; c.stroke(); c.fill(); }
    else if (q.k === 'note') { c.ellipse(0, s * 0.8, s * 0.5, s * 0.38, -0.3, 0, 7); c.fill(); c.lineWidth = s * 0.24; c.beginPath(); c.moveTo(s * 0.4, s * 0.7); c.lineTo(s * 0.4, -s); c.lineTo(s * 1.1, -s * 0.6); c.stroke(); }
    else if (q.k === 'dash') { c.lineWidth = s * 0.42; c.moveTo(-s * 1.2, 0); c.lineTo(s * 1.2, 0); c.stroke(); }
    else if (q.k === 'zed') { c.lineWidth = s * 0.34; c.moveTo(-s * 0.6, -s * 0.6); c.lineTo(s * 0.6, -s * 0.6); c.lineTo(-s * 0.6, s * 0.6); c.lineTo(s * 0.6, s * 0.6); c.stroke(); }
    else if (q.k === 'dot') { c.arc(0, 0, s * 0.6, 0, 7); c.fill(); }
    else { c.scale(1, Math.cos(q.t * 9 + q.s)); c.fillRect(-s * 0.4, -s * 0.65, s * 0.8, s * 1.3); }
  };

  // Pressing the sun turns the whole room to night, spreading out from the switch.
  const room = (t: number) => {
    const { w, h, c } = B; c.clearRect(0, 0, w, h);
    if (dark <= 0.001) return;
    const s = sec.getBoundingClientRect(), b = all[5].body.getBoundingClientRect(), x = b.left - s.left + b.width / 2, y = b.top - s.top + b.height / 2;
    c.save(); c.beginPath(); c.moveTo(0, h); c.lineTo(0, 78); c.quadraticCurveTo(w / 2, -70, w, 78); c.lineTo(w, h); c.closePath(); c.clip();
    c.beginPath(); c.arc(x, y, smooth(dark) * Math.hypot(w, h), 0, 7); c.clip(); c.fillStyle = SKY; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 110; i++) { const q = (n: number) => { const v = Math.sin(i * n) * 43758.5; return v - Math.floor(v); }; c.globalAlpha = 0.25 + 0.65 * Math.abs(Math.sin(t * (0.5 + q(3.1)) + i)); c.fillStyle = '#FFF3C9'; c.beginPath(); c.arc(q(12.9) * w, q(78.2) * h, 1 + q(39.4) * 2.2, 0, 7); c.fill(); }
    const z = (t % 5) / 0.8; if (z < 1) { const mx = w * (0.15 + z * 0.4), my = h * (0.12 + z * 0.3), g = c.createLinearGradient(mx, my, mx - 150, my - 80); g.addColorStop(0, '#FFF3C9'); g.addColorStop(1, 'rgb(255 243 201 / 0)'); c.globalAlpha = Math.sin(z * Math.PI); c.strokeStyle = g; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(mx, my); c.lineTo(mx - 150, my - 80); c.stroke(); }
    c.restore();
  };

  if (calm) { all.forEach((o) => { o.body.style.transform = 'none'; }); new ResizeObserver(() => room(0)).observe(back); return; }
  new IntersectionObserver(([e], io) => { if (e.isIntersecting) { all.forEach((o) => { o.seen = true; }); io.disconnect(); } }, { threshold: 0.15 }).observe(row);
  whileVisible(sec, (t, dt) => {
    // Until the first click they take turns hopping. Their state is never touched.
    if (!touched && (nudge -= dt) < 0) { nudge = 1.1; const o = all[[1, 6, 3, 4, 0, 7, 2, 5][turn++ % 8]]; if (o.seen) { o.y.v -= 300; o.r.v += turn % 2 ? 90 : -90; o.size.v += 1.4; } }
    for (const o of all) {
      if (o.seen) o.wait -= dt;
      step(o, dt); paint(o, dt);
      const s = o.size.step(dt, o.wait < 0 ? 1 : 0);
      o.body.style.transform = `translate(${o.x.step(dt, 0).toFixed(2)}px, ${o.y.step(dt, 0).toFixed(2)}px) rotate(${o.r.step(dt, 0).toFixed(2)}deg) scale(${clamp(s, 0, 1.4).toFixed(4)})`;
    }
    dark = clamp(dark + (night ? dt : -dt) / 0.9); room(t);
    const c = F.c; c.clearRect(0, 0, F.w, F.h);
    for (let i = bits.length - 1; i >= 0; i--) {
      const q = bits[i]; q.t += dt; if (q.t < 0) continue; if (q.t > q.life) { bits.splice(i, 1); continue; }
      const drag = Math.exp(-dt * 2.6); q.vx *= drag; q.vy = q.vy * drag + q.g * dt; q.x += q.vx * dt + (q.g < 0 ? Math.sin(q.t * 5 + q.s) * 0.7 : 0); q.y += q.vy * dt; q.r += q.vr * dt;
      const z = Math.min(1, q.t * 9) * smooth(clamp((q.life - q.t) / 0.4)); c.save(); c.translate(q.x, q.y); c.rotate(q.r); c.scale(z, z); drawBit(c, q); c.restore();
    }
  });
}
