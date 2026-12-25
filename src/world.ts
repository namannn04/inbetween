import { C, clamp, mouse } from './util';

// The rooms behind the emails. Each is drawn in the header artwork's own units
// (1200 x 640) and on its clock, so the picture carries on past the card's edge.
type Ctx = CanvasRenderingContext2D;
export type View = { l: number; r: number; t: number; b: number };
const TAU = Math.PI * 2, GONE = '#7FD9BF', GTWO = '#5CC9AA';
const rnd = (n: number) => { const v = Math.sin(n * 91.7 + 4.1) * 43758.5453; return v - Math.floor(v); };
const mod = (a: number, n: number) => ((a % n) + n) % n;
const oval = (c: Ctx, x: number, y: number, w: number, h: number, f: string) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, w / 2, h / 2, 0, 0, 7); c.fill(); };
const box = (c: Ctx, x: number, y: number, w: number, h: number, r: number, f: string) => { c.fillStyle = f; c.beginPath(); c.roundRect(x - w / 2, y - h / 2, w, h, r); c.fill(); };
const tri = (c: Ctx, f: string, ...p: number[]) => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); c.fill(); };

export function flyer(c: Ctx, x: number, y: number, s: number, t: number, f: string, rot = 0) {
  const flap = Math.sin(t * 11) * 0.7;
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  for (const k of [-1, 1]) { c.save(); c.translate(k * 26, -12); c.scale(k, 1); c.rotate(-0.35 - flap); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(0, 6); c.bezierCurveTo(8, -26, 36, -34, 56, -24); c.bezierCurveTo(48, -14, 46, -8, 38, -4); c.bezierCurveTo(32, 6, 18, 12, 0, 6); c.fill(); c.restore(); }
  c.fillStyle = f; c.beginPath(); c.roundRect(-32, -22, 64, 44, 7); c.fill();
  c.strokeStyle = f === '#FFFFFF' ? C.tomato : 'rgb(28 20 51 / .4)'; c.lineWidth = 5; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(-26, -16); c.lineTo(0, 5); c.lineTo(26, -16); c.stroke();
  c.fillStyle = C.ink; for (const k of [-1, 1]) { c.beginPath(); c.ellipse(k * 9 + 2, 11, 2.7, 3.6, 0, 0, 7); c.fill(); }
  c.restore();
}

export function welcome(c: Ctx, v: View, f: number, t: number) {
  c.fillStyle = C.pink; c.fillRect(v.l, v.t, v.r - v.l, v.b - v.t);
  const R = Math.hypot(v.r - v.l, v.b - v.t) + 400, turn = ((f / 144) * Math.PI) / 6;
  c.fillStyle = '#FFC4E2'; c.beginPath();
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU + turn, b = a + Math.PI / 12; c.moveTo(600, 330); c.lineTo(600 + Math.cos(a) * R, 330 + Math.sin(a) * R); c.lineTo(600 + Math.cos(b) * R, 330 + Math.sin(b) * R); } c.fill();
  // paper and stars tumbling down
  for (let i = 0; i < 46; i++) { const H = 1500, y = v.t + mod(rnd(i) * H + t * (110 + rnd(i + 9) * 120), Math.max(H, 700 - v.t + 60)) - 40, x = v.l + rnd(i + 3) * (v.r - v.l) + Math.sin(t * 1.6 + i) * 34, s = 24 + rnd(i + 5) * 24; if (y > 690) continue; c.save(); c.translate(x, y); c.rotate(t * (rnd(i) - 0.5) * 5 + i); c.scale(1, i % 3 ? Math.cos(t * 4 + i) : 1); c.fillStyle = [C.tomato, C.cobalt, C.butter, '#fff', C.green][i % 5]; if (i % 3) c.fillRect(-s * 0.45, -s * 0.8, s * 0.9, s * 1.6); else { c.beginPath(); c.arc(0, 0, s * 0.6, 0, 7); c.fill(); } c.restore(); }
  for (let n = Math.floor((v.l - 900) / 1500); n * 1500 < v.r + 900; n++) if (n) oval(c, 600 + n * 1500 + (n < 0 ? 40 : -40), 706, 1560, 300 + rnd(n) * 130, '#F791C5');
  oval(c, 600, 700, 1500, 280, C.rose); c.fillStyle = C.rose; c.fillRect(v.l, 700, v.r - v.l, v.b - 700);
  // the crowd does a wave
  const cols = [C.butter, C.cobalt, C.tomato, C.green, C.lilac, '#FFFFFF', C.sky];
  const rows = Math.min(7, Math.ceil((v.b - 690) / 150) + 1);
  for (let j = 0; j < rows; j++) for (let i = Math.floor(v.l / 172) - 1; i * 172 < v.r + 172; i++) {
    const id = i * 7 + j * 31, r = 52 + rnd(id) * 18, x = i * 172 + (j % 2) * 86 + rnd(id + 1) * 30, up = Math.max(0, Math.sin(t * 3 - x * 0.0042 + j * 0.35)) ** 3 * 74, y = 742 + j * 150 - up, kind = Math.floor(rnd(id + 2) * 3), f2 = cols[Math.floor(rnd(id + 4) * 7)];
    if (j === 0 && x > -90 && x < 1290) continue;
    c.save(); c.translate(x, y); c.rotate(Math.sin(t * 2 + id) * 0.09);
    if (up > 14) { c.strokeStyle = C.ink; c.lineWidth = 9; c.lineCap = 'round'; for (const k of [-1, 1]) { c.beginPath(); c.moveTo(k * r * 0.8, 6); c.quadraticCurveTo(k * r * 1.25, -8, k * r * (1.15 + Math.sin(t * 13 + id) * 0.1), -r * 0.4 - up * 0.55); c.stroke(); } }
    c.fillStyle = f2; c.beginPath(); if (kind === 0) c.arc(0, 0, r, 0, 7); else if (kind === 1) c.roundRect(-r * 0.92, -r * 0.92, r * 1.84, r * 2.1, r * 0.36); else { c.moveTo(0, -r); c.lineTo(r, r * 0.8); c.lineTo(-r, r * 0.8); c.closePath(); c.lineWidth = r * 0.36; c.lineJoin = 'round'; c.strokeStyle = f2; c.stroke(); } c.fill();
    const e = kind === 2 ? r * 0.14 : -r * 0.14; c.fillStyle = f2 === C.cobalt ? '#fff' : C.ink; for (const k of [-1, 1]) { c.beginPath(); c.ellipse(k * r * 0.27, e, r * 0.1, r * 0.14 * ((t + id * 0.37) % 3.7 < 0.13 ? 0.1 : 1), 0, 0, 7); c.fill(); }
    c.beginPath(); c.arc(0, e + r * 0.2, r * (up > 14 ? 0.2 : 0.14), 0, Math.PI); up > 14 ? c.fill() : ((c.strokeStyle = c.fillStyle), (c.lineWidth = r * 0.08), c.stroke()); c.restore();
  }
}

export function shipping(c: Ctx, v: View, f: number, t: number) {
  const W = v.r - v.l, go = -(f / 120) * 1200, from = Math.floor((v.l - go) / 1200) - 1;
  c.fillStyle = C.sky; c.fillRect(v.l, v.t, W, v.b - v.t);
  oval(c, 980, 130, 130, 130, C.butter);
  const each = (fn: (x: number) => void) => { for (let n = from; n * 1200 + go < v.r + 300; n++) fn(n * 1200 + go); };
  const cloud = (x: number, y: number, s: number) => { oval(c, x, y, 150 * s, 60 * s, '#fff'); oval(c, x - 24 * s, y - 26 * s, 76 * s, 76 * s, '#fff'); oval(c, x + 30 * s, y - 16 * s, 56 * s, 56 * s, '#fff'); };
  each((o) => { cloud(o + 200, 130, 1); cloud(o + 720, 90, 0.8); cloud(o + 1040, 190, 0.6); if (v.t < -120) { cloud(o + 480, -170, 1.5); cloud(o + 960, -330, 1.2); cloud(o + 90, -470, 1.7); cloud(o + 700, -720, 1.4); } });
  // parcels on parachutes
  for (let i = 0; i < 9; i++) {
    const span = 1150 - Math.max(v.t, -1100), q = mod(rnd(i) + t * (0.045 + rnd(i + 4) * 0.03), 1), x = v.l + ((i + 0.5) / 9) * W + Math.sin(t * 0.8 + i) * 60, y = 480 - span + 0 + q * (span - 40), a = Math.sin(t * 1.5 + i * 2) * 0.16, s = 0.85 + rnd(i + 8) * 0.5;
    c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); c.strokeStyle = C.ink; c.lineWidth = 3; c.beginPath(); for (const k of [-60, -20, 20, 60]) { c.moveTo(k, -96); c.lineTo(k * 0.35, -24); } c.stroke();
    for (let k = 0; k < 4; k++) { c.fillStyle = k % 2 ? '#fff' : [C.tomato, C.cobalt, C.rose][i % 3]; c.beginPath(); c.moveTo(0, -168); c.quadraticCurveTo(-78 + k * 38, -166, -72 + k * 36, -94); c.quadraticCurveTo(-54 + k * 36, -106, -36 + k * 36, -94); c.quadraticCurveTo(-40 + k * 40, -166, 0, -168); c.fill(); }
    box(c, 0, 4, 60, 56, 7, C.butter); box(c, 0, 4, 13, 56, 0, '#F0A400'); c.restore();
  }
  for (let n = Math.floor((v.l - 1500) / 1500); n * 1500 < v.r + 300; n++) { oval(c, 200 + n * 1500, 620, 900, 420, GONE); oval(c, 950 + n * 1500, 640, 1000, 380, GTWO); }
  const tree = (x: number, h: number, g: string) => { c.strokeStyle = '#007D5A'; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, 520); c.lineTo(x, 520 - h); c.stroke(); oval(c, x, 520 - h, 78, 122, g); };
  const house = (x: number, a: string, r: string) => { box(c, x, 470, 130, 110, 4, a); tri(c, r, x - 84, 420, x, 350, x + 84, 420); box(c, x, 494, 34, 62, 6, C.ink); box(c, x - 40, 452, 24, 28, 4, C.butter); box(c, x + 40, 452, 24, 28, 4, C.butter); };
  each((o) => { tree(o + 90, 130, C.green); house(o + 300, C.pink, C.tomato); tree(o + 470, 100, '#17BC8A'); tree(o + 560, 160, C.green); house(o + 800, '#fff', C.cobalt); tree(o + 980, 120, '#17BC8A'); tree(o + 1110, 150, C.green); });
  c.fillStyle = '#54478A'; c.fillRect(v.l, 518, W, 200);
  c.fillStyle = C.green; c.fillRect(v.l, 712, W, v.b - 712); c.fillStyle = '#fff'; c.fillRect(v.l, 706, W, 9);
  c.strokeStyle = C.butter; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); each((o) => { for (let i = 0; i < 8; i++) { c.moveTo(o + i * 150 + 20, 596); c.lineTo(o + i * 150 + 90, 596); } }); c.stroke();
  // the verge rushes by a little faster
  const near = -(f / 120) * 1800, start = Math.floor((v.l - near) / 180) - 1;
  for (let i = start; i * 180 + near < v.r + 100; i++) for (let j = 0; j < Math.min(6, Math.ceil((v.b - 740) / 130)); j++) { const id = mod(i, 10) * 5 + j, x = i * 180 + near + rnd(id) * 120, y = 790 + j * 130 + rnd(id + 2) * 60, k = Math.sin(t * 3 + id) * 5; if (id % 3 === 0) { c.strokeStyle = '#007D5A'; c.lineWidth = 8; c.beginPath(); for (const d of [-14, 0, 14]) { c.moveTo(x + d * 0.4, y); c.lineTo(x + d + k, y - 34); } c.stroke(); } else { c.strokeStyle = '#007D5A'; c.lineWidth = 6; c.beginPath(); c.moveTo(x, y); c.lineTo(x + k, y - 40); c.stroke(); for (let p = 0; p < 5; p++) oval(c, x + k + Math.cos((p * TAU) / 5) * 13, y - 40 + Math.sin((p * TAU) / 5) * 13, 18, 18, [C.pink, '#fff', C.tomato][id % 3]); oval(c, x + k, y - 40, 15, 15, C.butter); } }
}

export function reset(c: Ctx, v: View, f: number, t: number) {
  c.fillStyle = C.butter; c.fillRect(v.l, v.t, v.r - v.l, v.b - v.t);
  // the lock shuts on frame 81 and the whole pattern feels it
  const hit = f - 81, R = hit * 30, kick = hit > 0 ? Math.exp(-hit / 34) : 0;
  c.fillStyle = '#F0A400'; c.beginPath();
  for (let i = Math.floor((v.l - 50) / 100); i * 100 + 50 < v.r + 20; i++) for (let j = Math.floor((v.t - 60) / 130); j * 130 + 60 < v.b + 20; j++) {
    const x = 50 + i * 100, y = 60 + j * 130, inside = x > 0 && x < 1200 && y > 0 && y < 640, d = Math.hypot(x - 600, y - 330), ring = inside || hit < 0 ? 0 : Math.exp(-(((d - R) / 170) ** 2)) * Math.min(1, kick * 2.4), r = 6.5 * (1 + 0.45 * Math.cos(TAU * (f / 100 + (i + j) / 12)) + ring * 4.2);
    c.moveTo(x + r, y); c.arc(x, y, r, 0, 7);
  } c.fill();
  const W = v.r - v.l + 300, H = v.b - v.t + 300;
  for (let i = 0; i < 32; i++) {
    const s = 1.2 + rnd(i + 2) * 1.5, x0 = v.l - 150 + rnd(i) * W, y0 = v.t - 150 + mod(rnd(i + 6) * H + t * (70 + rnd(i + 1) * 90), H), d = Math.hypot(x0 - 600, y0 - 330) || 1, near = hit > 0 ? Math.exp(-(((d - R) / 260) ** 2)) * kick * 170 : 0, mx = mouse.x, spin = t * (rnd(i + 3) - 0.5) * 2 + i + near * 0.02 + mx * 0.0006;
    c.save(); c.translate(x0 + ((x0 - 600) / d) * near, y0 + ((y0 - 330) / d) * near); c.rotate(spin); c.scale(s, s); c.strokeStyle = [C.tomato, C.cobalt, '#fff', C.rose, C.green][i % 5]; c.lineWidth = 15; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.arc(-34, 0, 23, 0, 7); c.moveTo(-10, 0); c.lineTo(54, 0); c.lineTo(54, 20); c.moveTo(30, 0); c.lineTo(30, 16); c.stroke(); c.restore();
  }
}

// Winged letters circling the envelope; `out` 0-1 sends them off.
export function flock(c: Ctx, w: number, h: number, x: number, y: number, size: number, t: number, out: number, keep: DOMRect) {
  c.fillStyle = C.cobalt; c.fillRect(0, 0, w, h); if (out >= 1) return;
  const cols = [C.butter, '#FFFFFF', C.pink, C.sky, C.lilac], n = w < 700 ? 20 : 38;
  const all = Array.from({ length: n }, (_, i) => { const a = t * (0.32 + rnd(i) * 0.3) + rnd(i + 5) * TAU, ring = 0.66 + rnd(i + 2) * 0.68 + out * (1.6 + rnd(i) * 2.4), z = Math.sin(a); return { i, z, x: x + Math.cos(a) * size * ring * 1.05, y: y + z * size * ring * 0.34 + Math.sin(t * 1.5 + i) * 14 + (rnd(i + 8) - (w < 700 ? 0.3 : 0.5)) * size * (w < 700 ? 1.9 : 1.35) - out * size * 0.8, a }; }).sort((p, q) => p.z - q.z);
  for (const q of all) { const gx = Math.max(keep.left - q.x, 0, q.x - keep.right), gy = Math.max(keep.top - q.y, 0, q.y - keep.bottom), clear = clamp((Math.hypot(gx, gy) - 24) / 90); if (clear <= 0) continue; const m = Math.hypot(mouse.x - q.x, mouse.y - q.y), shy = clamp(1 - m / 150) * 46; flyer(c, q.x + ((q.x - mouse.x) / (m || 1)) * shy, q.y + ((q.y - mouse.y) / (m || 1)) * shy, (size / 520) * (0.7 + q.z * 0.26) * clear, t + q.i, cols[q.i % 5], Math.cos(q.a + Math.PI / 2) * -0.25); }
}
