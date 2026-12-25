import { $, $$, C, Spring, calm, clamp, fit, lerp, mouse, progress, range, smooth, whileVisible } from './util';

const L = 9200, G0 = 640, H = 800;
type RGB = [number, number, number];
const rgb = (h: string): RGB => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as RGB;
const css = (c: RGB) => `rgb(${c[0] | 0} ${c[1] | 0} ${c[2] | 0})`;
const mix = (a: RGB, b: RGB, t: number): RGB => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

// The day: sky top, sky bottom, far hills, middle, near, road
const DAY: [number, RGB[]][] = ([
  [0, ['#FF9CC8', '#FFE3B0', '#F5A3C7', '#D583C2', '#9A62B8', '#4A2F80']],
  [0.2, ['#58B4FF', '#D4F0FF', '#A9E5D2', '#62CDAE', '#17B58A', '#0B6B57']],
  [0.36, ['#58B4FF', '#D4F0FF', '#A9E5D2', '#62CDAE', '#17B58A', '#0B6B57']],
  [0.45, ['#55668C', '#A3B1C9', '#8494B2', '#64759B', '#475A80', '#2C375A']],
  [0.55, ['#55668C', '#A3B1C9', '#8494B2', '#64759B', '#475A80', '#2C375A']],
  [0.68, ['#FF5B3E', '#FFC94A', '#EF6A58', '#BC4069', '#80306D', '#3D1C55']],
  [0.84, ['#150F3C', '#4A3591', '#33276F', '#281E5C', '#1E164A', '#120C30']],
  [1, ['#150F3C', '#4A3591', '#33276F', '#281E5C', '#1E164A', '#120C30']],
] as [number, string[]][]).map(([p, c]) => [p, c.map(rgb)]);
const pal = (p: number) => { let i = 0; while (i < DAY.length - 2 && p > DAY[i + 1][0]) i++; const t = smooth(range(p, DAY[i][0], DAY[i + 1][0])); return DAY[i][1].map((c, n) => mix(c, DAY[i + 1][1][n], t)); };
const hash = (n: number) => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
const ground = (x: number) => { const k = smooth(range(x, 100, 900)) * (1 - smooth(range(x, L - 900, L - 200))); return G0 + k * (Math.sin(x / 310) * 24 + Math.sin(x / 730 + 1) * 34); };

export function ride() {
  const sec = $('#ride'), cv = $<HTMLCanvasElement>('#ride canvas'), s = fit(cv), c = s.c;
  const caps = $$('.caps > div').map((el) => ({ el, a: +el.dataset.at!.split(' ')[0], b: +el.dataset.at!.split(' ')[1] }));
  const scarf = Array.from({ length: 11 }, (_, i) => ({ x: -i * 11, y: 0, px: -i * 11, py: 0 }));
  const boxes = [new Spring(0, 300, 9), new Spring(0, 230, 8), new Spring(0, 170, 7)], brolly = new Spring(0, 120, 11), lean = new Spring(0, 80, 10);
  let P = -1, prevD = 0, vel = 0, prevG = 0, started = false;

  const circle = (x: number, y: number, r: number, f: string) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
  const oval = (x: number, y: number, a: number, b: number, f: string) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, a, b, 0, 0, 7); c.fill(); };
  const box = (x: number, y: number, w: number, h: number, r: number, f: string) => { c.fillStyle = f; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
  const line = (f: string, w: number, ...p: number[]) => { c.strokeStyle = f; c.lineWidth = w; c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); };
  const poly = (f: string, ...p: number[]) => { c.fillStyle = f; c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); c.fill(); };
  const limb = (x0: number, y0: number, x1: number, y1: number, a: number, b: number, bend: number, w: number) => {
    const dx = x1 - x0, dy = y1 - y0, d = Math.min(Math.hypot(dx, dy), a + b - 0.5), t = Math.atan2(dy, dx) + bend * Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1));
    const kx = x0 + Math.cos(t) * a, ky = y0 + Math.sin(t) * a;
    c.strokeStyle = C.ink; c.lineWidth = w; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(lerp(x0, kx, 0.9), lerp(y0, ky, 0.9), kx, ky); c.lineTo(x1, y1); c.stroke();
  };
  const cloud = (x: number, y: number, k: number, f: string) => { c.fillStyle = f; c.beginPath(); c.roundRect(x - 90 * k, y - 22 * k, 180 * k, 44 * k, 22 * k); c.moveTo(x, y); c.arc(x - 28 * k, y - 26 * k, 40 * k, 0, 7); c.moveTo(x, y); c.arc(x + 30 * k, y - 18 * k, 30 * k, 0, 7); c.fill(); };
  // repeat fn over an endless strip that slides at its own depth
  const strip = (cam: number, depth: number, gap: number, W: number, fn: (x: number, i: number) => void) => { const o = cam * depth; for (let i = Math.floor((o - 300) / gap); i * gap - o < W + 300; i++) fn(i * gap - o, i); };

  const render = (t: number, dt: number) => {
    const raw = progress(sec);
    P = P < 0 || !started ? raw : lerp(P, raw, 1 - Math.exp(-dt * 11)); started = true;
    // Narrow screens pull the camera back and show more sky.
    const S = Math.min(s.h / H, s.w / 520), up = s.h / S - H, W = s.w / S, col = pal(P), k = col.map(css);
    const dist = clamp(P / 0.9) * L, end = range(P, 0.9, 0.955), night = range(P, 0.74, 0.86), rain = range(P, 0.4, 0.46) * (1 - range(P, 0.56, 0.62));
    const v = (dist - prevD) / Math.max(dt, 0.001); prevD = dist; vel = lerp(vel, clamp(v, -2600, 2600), 0.12);
    const go = clamp(Math.abs(vel) / 900), X = W < 700 ? lerp(W * 0.42, 104, smooth(range(P, 0.8, 0.9))) : W * 0.4, cam = dist - X;
    c.save(); c.scale(S, S); c.translate(0, up); c.lineCap = 'round'; c.lineJoin = 'round';

    // sky
    const g = c.createLinearGradient(0, -up, 0, G0); g.addColorStop(0, k[0]); g.addColorStop(1, k[1]); c.fillStyle = g; c.fillRect(0, -up - 1, W, H + up + 2);
    if (night > 0) { for (let i = 0; i < 90; i++) { c.globalAlpha = night * (0.35 + 0.65 * Math.abs(Math.sin(t * (0.6 + hash(i)) + i))); circle(hash(i * 3) * W, hash(i * 7) * (430 + up) - up, 1 + hash(i * 5) * 2.2, '#FFF3C9'); } c.globalAlpha = 1; }
    const sun = range(P, 0, 0.72), sx = W * lerp(0.62, 0.9, sun), sy = lerp(470, 90, Math.sin(clamp(sun * 1.05) * Math.PI)) + (sun > 0.95 ? 80 : 0);
    c.globalAlpha = 1 - rain * 0.85; circle(sx, sy, 84, 'rgb(255 255 255 / .22)'); circle(sx, sy, 60, P > 0.6 ? '#FFF0B8' : C.butter); c.globalAlpha = 1;
    if (night > 0) { const my = lerp(700, 170, smooth(night)), mx = W * 0.76; circle(mx, my, 96, 'rgb(255 243 201 / .1)'); circle(mx, my, 62, '#FFF3C9'); circle(mx - 18, my - 14, 13, '#F0DDA0'); circle(mx + 22, my + 12, 9, '#F0DDA0'); circle(mx + 4, my + 32, 6, '#F0DDA0'); }
    const dusk = range(P, 0.6, 0.67), cc = css(mix(mix(mix(mix(col[0], [255, 255, 255], 0.62), rgb('#6E7E9F'), rain), mix(col[0], col[1], 0.3), dusk), rgb('#3D3080'), night));
    strip(cam + t * 26, 0.07, 330, W, (x, i) => cloud(x, 110 + hash(i) * 150, 0.55 + hash(i + 9) * 0.7, cc));

    // birds in the clear part of the day
    const birds = range(P, 0.14, 0.2) * (1 - range(P, 0.36, 0.42));
    if (birds > 0) { c.globalAlpha = birds; for (let i = 0; i < 5; i++) { const f = Math.sin(t * 9 + i) * 9, bx = ((t * 46 + i * 52 + (i % 2) * 20) % (W + 400)) - 200, by = 318 + Math.abs(i - 2) * 18; c.strokeStyle = C.ink; c.lineWidth = 4; c.beginPath(); c.moveTo(bx - 15, by - f); c.quadraticCurveTo(bx - 5, by - 6, bx, by); c.quadraticCurveTo(bx + 5, by - 6, bx + 15, by - f); c.stroke(); } c.globalAlpha = 1; }

    // far hills
    const hills = (depth: number, base: number, amp: number, len: number, f: string) => { c.fillStyle = f; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W + 16; x += 16) { const q = (x + cam * depth) / len; c.lineTo(x, base + Math.sin(q) * amp + Math.sin(q * 2.3 + 1) * amp * 0.4); } c.lineTo(W, H); c.fill(); };
    hills(0.1, 470, 58, 230, k[2]);
    // windmills
    strip(cam, 0.24, 620, W, (x, i) => { const y = 520 + hash(i) * 30, r = 62 + hash(i + 4) * 24, tw = k[1]; poly(tw, x - 6, y + 90, x - 3, y - 90, x + 3, y - 90, x + 6, y + 90); for (let b = 0; b < 3; b++) { const a = t * (0.9 + rain * 2) + dist * 0.0016 + (b * Math.PI * 2) / 3 + i; line(tw, 8, x, y - 90, x + Math.cos(a) * r, y - 90 + Math.sin(a) * r); } circle(x, y - 90, 8, k[3]); });
    hills(0.24, 560, 30, 190, k[3]);

    // town
    const lit = Math.max(night, range(P, 0.62, 0.72), rain * 0.8), wall = [k[4], css(mix(col[4], col[3], 0.35)), css(mix(col[4], col[5], 0.35))];
    strip(cam, 0.5, 148, W, (x, i) => {
      const h = 110 + hash(i) * 190, w = 100 + hash(i + 2) * 34, y = 660, f = wall[Math.abs(i) % 3], roof = Math.floor(hash(i + 5) * 4);
      if (hash(i + 21) < 0.16) return;
      c.fillStyle = f; c.fillRect(x, y - h, w, h);
      if (roof === 0) poly(f, x - 8, y - h, x + w / 2, y - h - 50, x + w + 8, y - h);
      else if (roof === 1) { c.beginPath(); c.arc(x + w / 2, y - h + 1, w / 2, Math.PI, 0); c.fill(); }
      else if (roof === 2) c.fillRect(x + w * 0.6, y - h - 38, 18, 40);
      for (let a = 0; a < 3; a++) for (let b = 0; b < Math.floor(h / 44); b++) { const on = hash(i * 31 + a * 7 + b * 13) < 0.62; c.fillStyle = on && lit > hash(i + a * 3 + b * 5) * 0.9 ? '#FFD666' : css(mix(col[4], col[5], on ? 0.6 : 0.45)); c.fillRect(x + 16 + a * ((w - 32) / 2.6), y - h + 18 + b * 42, 15, 21); }
    });

    // trees sway more in the rain
    const wind = 0.025 + rain * 0.09;
    strip(cam, 0.8, 230, W, (x, i) => {
      const wx = x + hash(i) * 90, h = 120 + hash(i + 3) * 90, a = Math.sin(t * (1.3 + rain * 3) + i) * wind - rain * 0.12, f = css(mix(col[4], col[5], 0.55)), f2 = css(mix(col[4], col[5], 0.2));
      c.save(); c.translate(wx, 690); c.rotate(a); line(f, 9, 0, 0, 0, -h);
      if (i % 3) { oval(0, -h - 10, 34, 60, f2); line(f, 5, 0, -h + 40, 0, -h - 20, 0, -h, 13, -h - 18); } else for (let n = 0; n < 3; n++) poly(f2, -48 + n * 11, -h + 50 - n * 42, 0, -h - 40 - n * 34, 48 - n * 11, -h + 50 - n * 42);
      c.restore();
    });

    // road
    c.fillStyle = k[5]; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W + 12; x += 12) c.lineTo(x, ground(x + cam)); c.lineTo(W, H); c.fill();
    c.strokeStyle = css(mix(col[5], [255, 255, 255], 0.28)); c.lineWidth = 7;
    strip(cam, 1, 130, W, (x) => { c.beginPath(); c.moveTo(x, ground(x + cam) + 52); c.lineTo(x + 58, ground(x + 58 + cam) + 52); c.stroke(); });

    // lamps
    strip(cam, 1, 760, W, (x, i) => { if (i < 0 || i * 760 > L - 200) return; const y = ground(x + cam) + 4; line(css(mix(col[5], [0, 0, 0], 0.35)), 9, x, y, x, y - 250, x + 44, y - 262); if (lit > 0.05) { c.globalAlpha = lit * 0.25; poly('#FFE28A', x + 34, y - 256, x + 60, y - 256, x + 150, y, x - 50, y); c.globalAlpha = 1; } box(x + 28, y - 270, 38, 14, 7, lit > 0.05 ? '#FFE28A' : css(mix(col[5], [0, 0, 0], 0.35))); });

    // the house at the end of the road
    const hx = L + 300 - cam, hy = G0 + 3, open = smooth(range(P, 0.885, 0.915));
    if (hx < W + 260) {
      box(hx - 120, hy - 210, 260, 212, 6, C.pink); box(hx + 90, hy - 210, 50, 212, 6, C.rose); poly(C.tomato, hx - 150, hy - 205, hx + 10, hy - 320, hx + 170, hy - 205); box(hx + 70, hy - 325, 32, 66, 4, C.brick);
      for (let i = 0; i < 4; i++) { const q = (t * 0.35 + i / 4) % 1; c.globalAlpha = (1 - q) * 0.4; circle(hx + 86 + Math.sin(q * 5 + i) * 16, hy - 340 - q * 120, 9 + q * 20, '#fff'); } c.globalAlpha = 1;
      box(hx + 34, hy - 160, 64, 60, 8, '#FFE28A'); line(C.rose, 6, hx + 66, hy - 160, hx + 66, hy - 100); line(C.rose, 6, hx + 34, hy - 130, hx + 98, hy - 130);
      box(hx - 84, hy - 142, 84, 144, 8, '#FFE28A');
      if (open > 0) { // someone is home
        const up = Math.sin(clamp(end * 1.2) * Math.PI) * 10, gy = hy - 8 - Math.abs(Math.sin(t * 4)) * 10 * end - up;
        c.save(); c.beginPath(); c.rect(hx - 84, hy - 142, 84, 144); c.clip(); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(hx - 70, gy); c.lineTo(hx - 70, gy - 64); c.arc(hx - 42, gy - 64, 28, Math.PI, 0); c.lineTo(hx - 14, gy); for (let i = 0; i < 4; i++) c.quadraticCurveTo(hx - 21 - i * 14, gy - 13 + Math.sin(t * 5 + i) * 5, hx - 28 - i * 14, gy); c.fill(); oval(hx - 53, gy - 62, 4, 5.4, C.ink); oval(hx - 33, gy - 62, 4, 5.4, C.ink); oval(hx - 43, gy - 48, 4 + end * 3, 3 + end * 4, C.ink); c.restore();
      }
      c.save(); c.translate(hx, 0); c.scale(1 - open * 0.8, 1); box(-84, hy - 142, 84, 144, 8, C.cobalt); circle(-70, hy - 70, 5, C.butter); c.restore();
    }

    // ---------- rider ----------
    const xr = dist - 64, xf = dist + 64, yr = ground(xr), yf = ground(xf), ang = Math.atan2(yf - yr, 128), gy = (yr + yf) / 2;
    const lift = (gy - prevG) / Math.max(dt, 0.001); prevG = gy;
    const turn = dist / 38, crank = turn * 0.52, idle = Math.sin(t * 2.2) * 1.6 * (1 - go);
    boxes.forEach((b, i) => { b.v += clamp(lift * 0.02, -40, 40) * (1 + i * 0.4); b.step(dt, 0); if (b.x > 0) { b.x = 0; b.v *= -0.4; } if (go > 0.15 && Math.random() < 0.05) b.v -= 60 + i * 50; });
    brolly.step(dt, rain > 0.25 ? 1 : 0); lean.step(dt, clamp(vel / 2600, -0.5, 1) * 0.2);
    oval(X, gy + 6, 100, 9, 'rgb(0 0 0 / .22)');
    c.save(); c.translate(X, gy); c.rotate(ang);
    const beam = night * (1 - range(P, 0.86, 0.9));
    if (beam > 0.02) { c.globalAlpha = beam * 0.35; poly('#FFE28A', 74, -88, 430, -150, 430, 6, 74, -78); c.globalAlpha = 1; }
    const wheel = (x: number) => { circle(x, -40, 40, C.ink); circle(x, -40, 31, k[5]); circle(x, -40, 31, 'rgb(255 255 255 / .2)'); for (let i = 0; i < 6; i++) { const a = turn + (i * Math.PI) / 3; line('rgb(255 255 255 / .75)', 2.5, x, -40, x + Math.cos(a) * 31, -40 + Math.sin(a) * 31); } circle(x, -40, 7, C.butter); };
    const bb = [-6, -42], ft = (a: number) => [bb[0] + Math.cos(a) * 19, bb[1] + Math.sin(a) * 19], fa = ft(crank), fb = ft(crank + Math.PI);
    const bx = -24 + lean.x * 40, by = -164 + idle + Math.sin(crank * 2) * 2.5 * go, rot = 0.1 + lean.x + Math.sin(crank) * 0.03 * go, hip = [-24, -112 + idle];
    const foot = (p: number[]) => { box(p[0] - 9, p[1] - 6, 30, 11, 5, C.ink); };
    c.globalAlpha = 0.75; limb(hip[0], hip[1], fb[0], fb[1] - 4, 46, 50, -1, 11); c.globalAlpha = 1; foot(fb); line('#8C80B8', 6, bb[0], bb[1], fb[0], fb[1]);
    wheel(-64); wheel(64);
    line(C.cobalt, 9, -64, -40, bb[0], bb[1], 46, -94, -20, -94, -64, -40); line(C.cobalt, 9, bb[0], bb[1], -26, -106); line(C.cobalt, 9, 64, -40, 44, -108); line(C.ink, 8, 44, -108, 40, -122, 56, -126); box(-46, -112, 40, 10, 5, C.ink);
    line(C.ink, 6, -104, -92, -48, -92); line(C.ink, 5, -92, -92, -66, -44); box(62, -96, 15, 14, 5, C.butter);
    // parcels
    const parcel = range(end, 0.15, 0.75);
    [[-104, 46, 38, C.butter, '#F0A400'], [-98, 36, 32, C.green, '#007D5A'], [-94, 28, 24, C.pink, C.rose]].reduce((y, [x, w, h, f, f2], i) => {
      const yy = y - (h as number) + Math.min(0, boxes[i].x);
      if (!(i === 2 && parcel > 0)) { c.save(); c.translate((x as number) + (w as number) / 2, yy + (h as number) / 2); c.rotate(clamp(boxes[i].v * 0.0012, -0.2, 0.2)); box(-(w as number) / 2, -(h as number) / 2, w as number, h as number, 4, f as string); c.fillStyle = f2 as string; c.fillRect(-4, -(h as number) / 2, 8, h as number); c.restore(); }
      return yy;
    }, -96);
    line('#8C80B8', 6, bb[0], bb[1], fa[0], fa[1]); circle(bb[0], bb[1], 11, C.tomato);
    // scarf: a little rope that trails behind
    const ax = bx - 14, ay = by + 30, blow = -(260 + Math.abs(vel) * 1.1) * (vel < -80 ? -1 : 1);
    scarf.forEach((q, i) => { if (!i) { q.x = ax; q.y = ay; return; } const vx = (q.x - q.px) * 0.9, vy = (q.y - q.py) * 0.9; q.px = q.x; q.py = q.y; q.x += clamp(vx, -30, 30) + blow * dt * dt * 8; q.y += clamp(vy, -30, 30) + (190 + Math.sin(t * 11 - i * 0.9) * (240 + go * 900)) * dt * dt * 6; });
    for (let n = 0; n < 5; n++) for (let i = 1; i < scarf.length; i++) { const a = scarf[i - 1], b = scarf[i], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, q = (d - 10) / d; if (i === 1) { b.x -= dx * q; b.y -= dy * q; } else { a.x += dx * q * 0.5; a.y += dy * q * 0.5; b.x -= dx * q * 0.5; b.y -= dy * q * 0.5; } }
    c.strokeStyle = C.pink; c.lineWidth = 15; c.beginPath(); scarf.forEach((q, i) => (i ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y))); c.stroke();
    // body
    limb(hip[0], hip[1], fa[0], fa[1] - 4, 46, 50, -1, 12); foot(fa);
    c.save(); c.translate(bx, by); c.rotate(rot);
    c.save(); c.rotate(Math.PI / 4); box(-39, -39, 78, 78, 16, C.tomato); c.restore();
    line(C.pink, 14, -26, 24, 0, 40, 26, 24);
    const lx = clamp((mouse.x / S - X) / 260, -1, 1) * 2 + 6, bl = t % 3.1 < 0.12 ? 0.15 : 1, glad = end > 0.4;
    if (glad) { c.strokeStyle = C.ink; c.lineWidth = 5; for (const e of [2, 28]) { c.beginPath(); c.arc(e, -1, 6, Math.PI, 0); c.stroke(); } } else { oval(2 + lx, -5, 6, 7.6 * bl, C.ink); oval(26 + lx, -5, 6, 7.6 * bl, C.ink); circle(4 + lx, -8, 2 * bl, '#fff'); circle(28 + lx, -8, 2 * bl, '#fff'); }
    c.strokeStyle = C.ink; c.lineWidth = 4.5; c.beginPath(); c.arc(16 + lx, rain > 0.4 ? 16 : 7, 7, rain > 0.4 ? Math.PI : 0, rain > 0.4 ? 0 : Math.PI); c.stroke();
    // cap
    c.fillStyle = C.cobalt; c.beginPath(); c.moveTo(-30, -26); c.quadraticCurveTo(-26, -66, 2, -64); c.quadraticCurveTo(28, -62, 31, -26); c.fill(); box(8, -33, 46, 10, 5, C.navy); circle(1, -63, 5, C.butter);
    c.restore();
    limb(bx + 28, by + 14, 48, -122, 34, 36, 1, 10); circle(49, -123, 8, C.butter);
    // umbrella
    if (brolly.x > 0.02) { const q = brolly.x, uy = by - 72 - 46 * q; c.save(); c.translate(bx - 2, uy); c.rotate(0.12 + Math.sin(t * 5) * 0.035 * rain); line(C.ink, 6, 0, 0, 0, 110 * q); c.scale(clamp(q, 0.05, 1.3), clamp(q, 0.05, 1.2)); for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? C.white : C.butter; c.beginPath(); c.moveTo(0, -46); c.quadraticCurveTo(-96 + i * 48, -44, -96 + i * 48, 14); c.quadraticCurveTo(-72 + i * 48, 0, -48 + i * 48, 14); c.quadraticCurveTo(-48 + i * 48, -44, 0, -46); c.fill(); } line(C.ink, 6, 0, -46, 0, -56); c.restore(); }
    c.restore();

    // the hand-over
    if (parcel > 0) { const u = smooth(parcel), px = lerp(X - 82, hx - 42, u), py = lerp(gy - 190, hy - 92, u) - Math.sin(u * Math.PI) * 190; c.save(); c.translate(px, py); c.rotate(u * Math.PI * 4); box(-14, -12, 28, 24, 4, C.pink); c.fillStyle = C.rose; c.fillRect(-4, -12, 8, 24); c.restore(); }
    if (end > 0.75) for (let i = 0; i < 7; i++) { const q = (t * 0.45 + i / 7) % 1, x = hx - 42 + Math.sin(i * 2.4 + q * 4) * 60, y = hy - 160 - q * 190, z = (0.5 + hash(i) * 0.6) * Math.sin(q * Math.PI) * range(end, 0.75, 1); c.save(); c.translate(x, y); c.scale(z, z); c.fillStyle = [C.tomato, C.pink, C.butter][i % 3]; c.beginPath(); c.moveTo(0, 18); c.bezierCurveTo(-30, -4, -18, -26, 0, -9); c.bezierCurveTo(18, -26, 30, -4, 0, 18); c.fill(); c.restore(); }

    // rain, puddle rings, speed lines
    if (rain > 0) {
      c.strokeStyle = 'rgb(226 238 255 / .6)'; c.lineWidth = 3; c.globalAlpha = rain; c.beginPath();
      for (let i = 0; i < 130; i++) { const q = (t * (1.5 + hash(i) * 0.7) + hash(i * 3)) % 1, x = ((((hash(i * 7) * (W + 400) - cam * 0.9 - q * 190) % (W + 400)) + W + 400) % (W + 400)) - 100, y = q * (780 + up) - 40 - up; c.moveTo(x, y); c.lineTo(x - 11, y + 38); } c.stroke();
      for (let i = 0; i < 16; i++) { const q = (t * 1.7 + hash(i)) % 1, x = hash(i * 13 + Math.floor(t * 1.7 + hash(i))) * W; c.globalAlpha = rain * (1 - q) * 0.8; c.beginPath(); c.ellipse(x, ground(x + cam) + 24 + hash(i) * 100, q * 26, q * 7, 0, 0, 7); c.stroke(); } c.globalAlpha = 1;
    }
    if (go > 0.3) { c.globalAlpha = (go - 0.3) * 0.8; for (let i = 0; i < 9; i++) { const x = W - (((dist * 1.7 + hash(i) * 3000) % (W + 500)) - 200), y = 240 + hash(i * 5) * 360; line('#fff', 4, x, y, x + 60 + go * 120, y); } c.globalAlpha = 1; }
    // foreground grass, closer than the camera's focus
    strip(cam, 1.55, 190, W, (x, i) => { const f = css(mix(col[5], [0, 0, 0], 0.35)), n = 3 + (Math.abs(i) % 3), xx = x + hash(i) * 120; for (let b = 0; b < n; b++) { const a = (b - n / 2) * 0.22 + Math.sin(t * 1.7 + i + b) * 0.07 - rain * 0.15, h = 50 + hash(i * 3 + b) * 60; c.fillStyle = f; c.beginPath(); c.moveTo(xx + b * 9 - 7, H + 8); c.quadraticCurveTo(xx + b * 9 + a * h * 0.3, H - h * 0.6, xx + b * 9 + a * h, H - h); c.quadraticCurveTo(xx + b * 9 + a * h * 0.3 + 10, H - h * 0.5, xx + b * 9 + 9, H + 8); c.fill(); } });

    // diamond iris into the next room
    const iris = range(P, 0.965, 1);
    if (iris > 0) { const R = (1 - smooth(iris)) * (W + H + up) * 0.75, ix = lerp(W / 2, Math.min(hx - 42, W * 0.8), 0.8), iy = hy - 90; c.fillStyle = C.butter; c.beginPath(); c.rect(-5, -5 - up, W + 10, H + up + 10); c.moveTo(ix, iy - R); c.lineTo(ix - R, iy); c.lineTo(ix, iy + R); c.lineTo(ix + R, iy); c.closePath(); c.fill('evenodd'); }
    c.restore();

    const dark = P > 0.38;
    for (const q of caps) { const a = q.a === 0 ? 1 : range(P, q.a, q.a + 0.025), z = 1 - range(P, q.b - 0.02, q.b), o = Math.min(a, z); q.el.style.opacity = String(o); q.el.style.visibility = o ? 'visible' : 'hidden'; q.el.style.transform = `translateY(${(1 - a) * 40 - (1 - z) * 40}px)`; q.el.style.color = dark ? '#fff' : C.ink; }
  };
  if (calm) { const once = () => render(1, 0.016); addEventListener('scroll', once, { passive: true }); once(); } else whileVisible(sec, render, '0px');
}
