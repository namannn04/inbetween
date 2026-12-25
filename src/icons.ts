import type { AnimationItem } from 'lottie-web/build/player/lottie_light';
import { load, make } from './library';
import { $, $$, C, Spring, calm, clamp, fit, lerp, mouse, range, smooth, whileVisible } from './util';

type Shape = (a: number) => number;
// Outlines as distance from the centre, where 1 is half a tile.
const TAU = Math.PI * 2, N = 96;
const square: Shape = (a) => 0.98 / Math.pow(Math.abs(Math.cos(a)) ** 5 + Math.abs(Math.sin(a)) ** 5, 0.2);
const wavy = (n: number, d: number, r = 1.06): Shape => (a) => r + Math.cos(a * n) * d;
const clover: Shape = (a) => 1.08 - Math.cos(a * 4) * 0.11;

// id, before, after, shape once on, turning speed of that shape
const ICONS: [string, string, string, Shape, number][] = [
  ['i-menu', 'Menu', 'Close', wavy(1, 0, 1.06), 0], ['i-heart', 'Like', 'Liked', wavy(8, 0.07), 0],
  ['i-play', 'Play', 'Pause', wavy(12, 0.05), 1.1], ['i-save', 'Save', 'Saved', square, 0],
  ['i-download', 'Download', 'Got it', wavy(1, 0, 1.06), 0], ['i-toggle', 'Day', 'Night', wavy(6, 0.05, 1.07), 0.15],
  ['i-add', 'Add', 'Added', wavy(16, 0.045), 0], ['i-eye', 'Awake', 'Asleep', clover, 0],
];
const [MENU, HEART, PLAY, SAVE, LOAD, NIGHT, ADD, SLEEP] = [0, 1, 2, 3, 4, 5, 6, 7];
const SKY = '#2B1F5C', FILES = 10, FLIGHT = 0.95, EVERY = 0.17;
const MENU_LINKS = [['#library', 'Illustrations'], ['#email', 'Email'], ['#ride', 'Scroll story'], ['#curve', 'Easing'], ['#films', 'Films'], ['#finale', 'Say hello']];
const FRIENDS: [number, string, number][] = [[0, C.butter, 0.24], [1, C.cobalt, -0.24], [2, C.pink, 0.25], [0, C.green, -0.22], [1, C.butter, -0.25], [2, C.tomato, 0.24], [0, C.lilac, 0], [0, C.tomato, 0.24]];
const rnd = (n: number) => { const v = Math.sin(n * 127.1 + 3.3) * 43758.5453; return v - Math.floor(v); };

export function icons() {
  const sec = $('#icons'), row = $('.icon-row'), copy = $('.icon-copy');
  const back = document.createElement('canvas'), front = document.createElement('canvas');
  front.className = 'party'; for (const c of [back, front]) { c.setAttribute('aria-hidden', 'true'); sec.prepend(c); }
  const B = fit(back), F = fit(front);
  const drawer = document.createElement('nav'); drawer.className = 'drawer'; drawer.setAttribute('aria-label', 'Sections');
  drawer.innerHTML = MENU_LINKS.map(([h, n], i) => `<a href="${h}" style="--i:${i}">${n}</a>`).join(''); copy.append(drawer);

  const bits: { star: boolean; x: number; y: number; vx: number; vy: number; r: number; vr: number; s: number; t: number; life: number; f: string }[] = [];
  const rings: { t: number; k: number; hit: Set<number> }[] = [];
  const files: { t: number; x: number; y: number; kind: number; in: boolean }[] = [];
  let touched = false, nudge = 1.5, turn = 0, now = 0, beat = 0, loaded = false, fill = 0, fillTo = 0, lids = 0, pct = -1;
  const caps: number[] = [], swing = new Spring(0, 26, 1.5);

  const all = ICONS.map(([id, off, onName, shape, spin], i) => {
    const el = document.createElement('button'); el.type = 'button'; el.className = 'ic'; el.setAttribute('aria-label', `${off} icon`); el.setAttribute('aria-pressed', 'false');
    el.innerHTML = `<span class="body"><span class="blob">${i === LOAD ? '<svg class="fill" viewBox="0 0 100 100" aria-hidden="true"><path/></svg>' : ''}</span></span><span class="name"><span>${off}</span><span>${onName}</span></span>`;
    row.append(el);
    const o = { i, el, body: $('.body', el), blob: $('.blob', el), shape, spin, a: null as AnimationItem | null, on: false, head: 0, speed: 0, lane: 'on' as 'on' | 'off', fired: false, ang: 0, shown: -1, drawn: false, amt: 0, since: 9,
      gx: 0, gy: 0, gw: 1, m: new Spring(0, 120, 13), size: new Spring(calm ? 1 : 0, 190, 14), x: new Spring(0, 150, 12), y: new Spring(0, 170, 10), r: new Spring(0, 130, 10), twist: new Spring(0, 70, 9), pal: new Spring(0, 150, 10), wait: 0.1 + i * 0.06, seen: calm };
    load(id).then((d) => { o.a = make(o.blob, d, { loop: false, autoplay: false }); o.shown = -1; if (calm) paint(o, 0); });
    el.onclick = () => flip(o);
    el.onpointerenter = (e) => { if (e.pointerType === 'mouse') o.size.v += 1.4; };
    return o;
  });
  type Ic = (typeof all)[number];
  const place = () => all.forEach((o) => { o.gw = o.el.offsetWidth; o.gx = row.offsetLeft + o.el.offsetLeft + o.gw / 2; o.gy = row.offsetTop + o.el.offsetTop + o.gw / 2; });
  new ResizeObserver(place).observe(sec); place();

  const flip = (o: Ic) => {
    touched = true; o.on = !o.on; o.since = 0; o.el.setAttribute('aria-pressed', String(o.on));
    if (o.i === NIGHT) sec.classList.toggle('night', o.on);
    if (o.i === PLAY) sec.classList.toggle('playing', o.on);
    if (o.i === MENU) drawer.classList.toggle('open', o.on);
    if (o.i === SAVE) { const r = o.body.getBoundingClientRect(); document.dispatchEvent(new CustomEvent('save-spot', { detail: { on: o.on, x: r.left + r.width / 2, y: r.top + r.height * 0.5 } })); }
    if (calm) { o.lane = 'on'; o.head = o.on ? 60 : 0; o.m.x = o.amt = o.pal.x = o.on ? 1 : 0; if (o.i === ADD) all.forEach((n) => { n.pal.x = o.on ? 1 : 0; }); paint(o, 0); behind(0, 0); return; }
    o.size.v -= 2.6;
    if (o.i === LOAD) { if (o.on && !loaded) { for (let n = 0; n < FILES; n++) files.push({ t: -0.15 - n * EVERY, x: rnd(n + turn) * F.w, y: 24 + rnd(n * 3) * 70, kind: n % 5, in: false }); turn++; } else if (!o.on) { files.length = 0; fillTo = 0; } }
    if (o.i === SAVE) { swing.v += o.on ? 1.5 : -0.5; if (o.on) o.y.v += 340; }
    if (o.i === HEART) { rings.length = 0; beat = 0; }
    if (o.i === NIGHT) { // the switch turns, and its click pushes the others outwards
      o.twist.to += o.on ? 1.2 : -1.2;
      for (const n of all) if (n !== o) { const dx = n.gx - o.gx, dy = n.gy - o.gy, d = Math.hypot(dx, dy) || 1, p = 330 * Math.exp(-d / (o.gw * 2.1)); setTimeout(() => { n.x.v += (dx / d) * p; n.y.v += (dy / d) * p; n.r.v += (dx / d) * p * 0.35; n.size.v -= p / 260; }, d / 2.6); }
    }
  };

  // One playhead per icon: 0-60 turns it on, 60-100 off. It has weight, so a click
  // half way slows it, turns it round and runs the same frames back.
  const step = (o: Ic, dt: number) => {
    if (o.i === LOAD && o.on && !loaded && o.lane === 'on') { // the arrow keeps pumping while files arrive
      const w = o.since * 7.4, to = 5 - 5 * Math.cos(w); o.head = o.since < 0.25 ? lerp(o.head, to, 0.3) : to; o.speed = 0; return;
    }
    const goal = o.lane === 'on' ? (o.on ? 54 : o.head >= 60 ? 54 : -84) : o.on ? -84 : 54;
    o.speed = lerp(o.speed, goal, 1 - Math.exp(-dt * 13));
    if (o.lane === 'on') {
      if (!o.on && o.head >= 60) { o.lane = 'off'; o.head = 60; o.speed = 20; } else o.head = clamp(o.head + o.speed * dt, 0, 60);
      if (!o.on && o.head === 0) { o.fired = false; if (o.i === LOAD) loaded = false; }
    } else {
      o.head = clamp(o.head + o.speed * dt, 60, 100);
      if (o.on && o.head === 60) o.lane = 'on';
      else if (o.head === 100) { o.lane = 'on'; o.head = 0; o.speed = 0; o.fired = false; if (o.i === LOAD) loaded = false; }
    }
    if (o.i === NIGHT && o.on && !o.fired && o.head >= 15) { o.fired = true; stars(o); }
  };
  const paint = (o: Ic, dt: number) => {
    if (!o.a) return;
    if (Math.abs(o.head - o.shown) > 0.001) { o.a.goToAndStop(Math.min(o.head, 99.9), true); o.shown = o.head; }
    const want = o.i === LOAD ? (o.on ? 1 : 0) : o.on ? 1 : 0, m = calm ? o.m.x : o.m.step(dt, want), tw = calm ? 0 : o.twist.step(dt);
    const thump = o.i === HEART ? o.amt * pulse() * 0.09 : 0;
    if (o.on || Math.abs(m) > 0.002 || Math.abs(o.twist.v) > 0.01 || !o.drawn) {
      o.drawn = true; o.ang += o.spin * dt;
      const p: string[] = [], t = clamp(m, -0.25, 1.25);
      for (let i = 0; i < N; i++) { const a = (i / N) * TAU, r = (lerp(square(a), o.shape(a + o.ang + tw), t) * (1 + thump)) / 1.3; p.push(`${(50 + Math.cos(a) * r * 50).toFixed(2)}% ${(50 + Math.sin(a) * r * 50).toFixed(2)}%`); }
      o.blob.style.clipPath = `polygon(${p.join()})`;
    }
  };

  // ---------- small drawing helpers ----------
  type Ctx = CanvasRenderingContext2D;
  const heart = (c: Ctx, x: number, y: number, s: number) => { c.beginPath(); c.moveTo(x, y + s); c.bezierCurveTo(x - s * 1.75, y - s * 0.15, x - s * 1.05, y - s * 1.35, x, y - s * 0.5); c.bezierCurveTo(x + s * 1.05, y - s * 1.35, x + s * 1.75, y - s * 0.15, x, y + s); c.closePath(); };
  const star = (c: Ctx, s: number) => { c.beginPath(); for (let i = 0; i < 10; i++) { const a = (i * Math.PI) / 5 - Math.PI / 2, r = i % 2 ? s * 0.52 : s; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); };
  const box = (c: Ctx, x: number, y: number, w: number, h: number, r: number, f: string) => { c.fillStyle = f; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
  const dot = (c: Ctx, x: number, y: number, r: number, f: string) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
  // two thumps, then a rest
  const pulse = () => { const q = (now % 1.5) / 1.5, h = (a: number) => Math.exp(-Math.pow((q - a) / 0.045, 2)); return h(0.1) + h(0.27) * 0.7; };
  const stars = (o: Ic) => { const u = o.gw / 200; for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU + Math.random() * 0.4, v = 420 + Math.random() * 420; bits.push({ star: true, x: o.gx + Math.cos(a) * o.gw * 0.42, y: o.gy + Math.sin(a) * o.gw * 0.42, vx: Math.cos(a) * v * u, vy: Math.sin(a) * v * u - 200, r: (Math.random() - 0.5) * 0.8, vr: (Math.random() - 0.5) * 9, s: (11 + Math.random() * 13) * Math.max(0.7, u), t: 0, life: 1.1 + Math.random() * 0.7, f: [C.butter, C.cobalt, C.tomato][i % 3] }); } };

  // ---------- behind the tiles ----------
  const behind = (t: number, dt: number) => {
    const { w, h, c } = B; c.clearRect(0, 0, w, h); c.lineCap = c.lineJoin = 'round';
    { const z = all[SLEEP].amt; if (z > 0) { const g = c.createLinearGradient(0, 0, 0, 160); g.addColorStop(0, 'rgb(199 182 255 / 0)'); g.addColorStop(1, 'rgb(199 182 255 / .75)'); c.globalAlpha = smooth(z); c.fillStyle = g; c.fillRect(0, 0, w, h); c.globalAlpha = 1; } }
    night(t);
    { // Like: the room has a heartbeat
      const o = all[HEART], fade = (f: string) => { const g = c.createLinearGradient(0, 0, 0, 130); g.addColorStop(0, f + '00'); g.addColorStop(1, f); return g; };
      for (const q of rings) { const k = q.t / 1.9, R = 40 + k * Math.max(w, 900) * 0.62; c.globalAlpha = (1 - k) ** 1.4 * 0.75 * o.amt; c.strokeStyle = fade(q.k ? C.tomato : C.rose); c.lineWidth = lerp(30, 3, k); heart(c, o.gx, o.gy, R); c.stroke(); } c.globalAlpha = 1;
    }
    { // Play: an equaliser fills the floor
      const a = all[PLAY].amt; if (a > 0.004) {
        const n = Math.max(12, Math.round(w / 46)), g = w / n, b = Math.pow(1 - ((t * 2) % 1), 2);
        for (let i = 0; i < n; i++) { const wave = 0.5 + 0.5 * Math.sin(t * (2.1 + rnd(i) * 3.4) + i * 0.7), lvl = (0.16 + wave * 0.5 + b * 0.36 * rnd(i + 40)) * (0.6 + 0.4 * Math.sin((i / n) * Math.PI)), in_ = smooth(clamp(a * 2.2 - Math.abs(i / n - all[PLAY].gx / w) * 1.2)), y = lvl * h * 0.55 * in_;
          caps[i] = Math.max(y, (caps[i] ?? 0) - 330 * dt); box(c, i * g + 5, h - y, g - 10, y + 20, Math.min(12, g / 3), i % 4 === 0 ? C.tomato : i % 4 === 2 ? C.pink : C.butter); if (in_ > 0.1) box(c, i * g + 5, h - caps[i] - 17, g - 10, 8, 4, sec.classList.contains('night') ? '#fff' : C.ink); }
      }
    }
    { // Save: a ribbon unrolls and the tile hangs from it
      const o = all[SAVE], a = calm ? o.amt : smooth(clamp(o.amt * 1.15)); if (a > 0.004) {
        const top = Math.max(22, o.gy - o.gw * 0.5 - 120), x1 = o.gx + o.x.x + swingX(o), y1 = lerp(top, o.gy + o.y.x, a), W = o.gw * 0.15, bow = -swing.x * 40;
        c.fillStyle = C.brick; c.beginPath(); c.moveTo(o.gx - W, top); c.quadraticCurveTo((o.gx + x1) / 2 - W + bow, (top + y1) / 2, x1 - W, y1); c.lineTo(x1 + W, y1); c.quadraticCurveTo((o.gx + x1) / 2 + W + bow, (top + y1) / 2, o.gx + W, top); c.fill();
        c.strokeStyle = C.butter; c.lineWidth = W * 0.26; c.beginPath(); c.moveTo(o.gx, top); c.quadraticCurveTo((o.gx + x1) / 2 + bow, (top + y1) / 2, x1, y1); c.stroke();
        const s = Math.min(1, a * 3); box(c, o.gx - W * 1.6 * s, top - 9, W * 3.2 * s, 20, 10, sec.classList.contains('night') ? '#fff' : C.ink);
      }
    }
    // Add: someone new turns up behind every tile
    all.forEach((o, i) => {
      if (i === ADD || o.pal.x < 0.01) return;
      const [kind, f, off] = FRIENDS[i], r = o.gw * 0.19, hop = Math.max(0, Math.sin(t * 2.4 + i * 1.3)) ** 6 * r * 0.35 * all[ADD].amt, x = o.gx + off * o.gw + o.x.x, y = o.gy + o.y.x - o.gw * 0.5 + r * 1.15 - o.pal.x * r * 1.55 - hop, d = Math.hypot(mouse.x - x, 200) || 1, lx = clamp((mouse.x - sec.getBoundingClientRect().left - x) / d, -1, 1) * r * 0.14;
      c.save(); c.translate(x, y); c.rotate(Math.sin(t * 1.7 + i) * 0.08); c.fillStyle = f; c.beginPath();
      if (kind === 0) c.arc(0, 0, r, 0, 7); else if (kind === 1) c.roundRect(-r * 0.9, -r * 0.9, r * 1.8, r * 2, r * 0.35); else { c.moveTo(0, -r * 0.95); c.lineTo(r * 1.1, r * 0.9); c.lineTo(-r * 1.1, r * 0.9); c.closePath(); c.lineWidth = r * 0.3; c.strokeStyle = f; c.stroke(); } c.fill();
      const ink = f === C.cobalt ? '#fff' : C.ink, sh = (t + i * 0.8) % 3.4 < 0.13 ? 0.12 : 1, ey = kind === 2 ? r * 0.12 : -r * 0.2; c.fillStyle = c.strokeStyle = ink;
      for (const k of [-1, 1]) { c.beginPath(); c.ellipse(k * r * 0.27 + lx, ey, r * 0.1, r * 0.14 * sh, 0, 0, 7); c.fill(); } c.lineWidth = r * 0.08; c.beginPath(); c.arc(lx, ey + r * 0.2, r * 0.13, 0.15, Math.PI - 0.15); c.stroke(); c.restore();
    });
  };
  const swingX = (o: Ic) => Math.sin(swing.x) * o.gw * 0.55 * o.amt;

  // Pressing the sun turns the whole room to night, spreading out from the switch.
  const night = (t: number) => {
    const { w, h, c } = B, o = all[NIGHT], dark = o.amt; if (dark <= 0.001) return;
    c.save(); c.beginPath(); c.moveTo(0, h); c.lineTo(0, 78); c.quadraticCurveTo(w / 2, -70, w, 78); c.lineTo(w, h); c.closePath(); c.clip();
    c.beginPath(); c.arc(o.gx, o.gy, smooth(dark) * Math.hypot(w, h), 0, 7); c.clip(); c.fillStyle = SKY; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 110; i++) { const q = (n: number) => { const v = Math.sin(i * n) * 43758.5; return v - Math.floor(v); }; c.globalAlpha = 0.25 + 0.65 * Math.abs(Math.sin(t * (0.5 + q(3.1)) + i)); dot(c, q(12.9) * w, q(78.2) * h, 1 + q(39.4) * 2.2, '#FFF3C9'); }
    const z = (t % 5) / 0.8; if (z < 1) { const mx = w * (0.15 + z * 0.4), my = h * (0.12 + z * 0.3), g = c.createLinearGradient(mx, my, mx - 150, my - 80); g.addColorStop(0, '#FFF3C9'); g.addColorStop(1, 'rgb(255 243 201 / 0)'); c.globalAlpha = Math.sin(z * Math.PI); c.strokeStyle = g; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(mx, my); c.lineTo(mx - 150, my - 80); c.stroke(); }
    c.restore();
  };

  // ---------- in front of the tiles ----------
  const paper = (c: Ctx, kind: number, s: number) => {
    if (kind === 0) { box(c, -s * 1.1, -s * 0.9, s * 2.2, s * 1.8, s * 0.2, '#fff'); box(c, -s * 0.92, -s * 0.72, s * 1.84, s * 1.44, s * 0.1, C.sky); dot(c, s * 0.42, -s * 0.28, s * 0.22, C.butter); c.fillStyle = C.green; c.beginPath(); c.moveTo(-s * 0.92, s * 0.72); c.lineTo(-s * 0.25, -s * 0.12); c.lineTo(s * 0.2, s * 0.42); c.lineTo(s * 0.45, s * 0.16); c.lineTo(s * 0.92, s * 0.72); c.fill(); }
    else if (kind === 1) { box(c, -s * 0.8, -s, s * 1.6, s * 2, s * 0.2, C.cobalt); for (let i = 0; i < 4; i++) box(c, -s * 0.5, -s * 0.6 + i * s * 0.36, s * (i === 3 ? 0.55 : 1), s * 0.15, s * 0.07, '#fff'); }
    else if (kind === 2) { box(c, -s, -s, s * 2, s * 2, s * 0.35, C.pink); dot(c, -s * 0.3, s * 0.38, s * 0.27, C.ink); dot(c, s * 0.42, s * 0.24, s * 0.27, C.ink); c.strokeStyle = C.ink; c.lineWidth = s * 0.17; c.beginPath(); c.moveTo(-s * 0.1, s * 0.35); c.lineTo(-s * 0.1, -s * 0.45); c.lineTo(s * 0.62, -s * 0.6); c.lineTo(s * 0.62, s * 0.2); c.stroke(); }
    else if (kind === 3) { box(c, -s * 1.1, -s * 0.85, s * 2.2, s * 1.7, s * 0.25, C.ink); c.fillStyle = C.butter; c.beginPath(); c.moveTo(-s * 0.3, -s * 0.42); c.lineTo(s * 0.45, 0); c.lineTo(-s * 0.3, s * 0.42); c.fill(); }
    else { box(c, -s * 1.05, -s * 0.85, s * 0.95, s * 0.5, s * 0.15, C.gold); box(c, -s * 1.05, -s * 0.62, s * 2.1, s * 1.45, s * 0.18, C.butter); }
  };
  const before = (t: number, dt: number) => {
    const { w, h, c } = F; c.clearRect(0, 0, w, h); c.lineCap = c.lineJoin = 'round';
    { // Download: files pour in and the tile fills up
      const o = all[LOAD]; let landed = 0;
      for (const q of files) {
        q.t += dt; if (q.in) { landed++; continue; } if (q.t < 0) continue;
        const u = clamp(q.t / FLIGHT), e = u * u * (0.35 + 0.65 * u), mx = lerp(q.x, o.gx, 0.75), my = Math.max(0, o.gy - o.gw * 1.5), tx = o.gx + o.x.x, ty = o.gy + o.y.x - o.gw * 0.08, a = lerp(q.x, mx, e), b = lerp(q.y, my, e), x = lerp(a, lerp(mx, tx, e), e), y = lerp(b, lerp(my, ty, e), e), z = Math.min(1, u * 6) * (1 - 0.72 * range(e, 0.7, 1));
        c.save(); c.translate(x, y); c.rotate((1 - e) * (rnd(q.x) - 0.5) * 2.4 + Math.sin(t * 4 + q.x) * 0.1 * (1 - e)); c.scale(z, z * (1 + 0.5 * range(e, 0.75, 1))); paper(c, q.kind, clamp(o.gw * 0.13, 20, 38)); c.restore();
        if (u >= 1) { q.in = true; landed++; fillTo = landed / FILES; o.size.v += 1.9; o.y.v += 150; }
      }
      if (o.on && !loaded && landed === FILES && fill > 0.985) { loaded = true; files.length = 0; o.since = 9; o.size.v += 3; }
    }
    { // Asleep: the whole room closes its eyes
      const o = all[SLEEP], a = lids; if (a > 0.004) {
        const top = (x: number) => lerp(-40, h * 0.5, a) + (1 - x * x) * lerp(-60, h * 0.07, a) - (1 - a) * 40, bot = h - lerp(-30, h * 0.5, a);
        c.fillStyle = '#9C87EA'; c.beginPath(); c.moveTo(0, -10); c.lineTo(w, -10); c.lineTo(w, top(1)); c.quadraticCurveTo(w / 2, top(0) * 2 - top(1), 0, top(1)); c.fill();
        c.beginPath(); c.moveTo(0, h + 10); c.lineTo(w, h + 10); c.lineTo(w, bot + 4); c.quadraticCurveTo(w / 2, bot * 1 + h * 0.14 * a + 4, 0, bot + 4); c.fill();
        c.strokeStyle = C.ink; c.lineWidth = 9; c.beginPath(); c.moveTo(-10, top(1)); c.quadraticCurveTo(w / 2, top(0) * 2 - top(1), w + 10, top(1)); c.stroke();
        for (let i = 1; i < 12; i++) { const u = i / 12, x = u * w, v = u * 2 - 1, y = top(1) + (top(0) - top(1)) * (1 - v * v); c.lineWidth = 9; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + v * 10, y + 16, x + v * 26, y + 26 + 10 * a); c.stroke(); }
      }
      if (o.on && o.since > 1 && Math.floor(t / 0.55) !== Math.floor((t - dt) / 0.55)) { const q = all[Math.floor(rnd(Math.floor(t / 0.55)) * 8)]; bits.push({ star: false, x: q.gx + q.gw * 0.25, y: q.gy - q.gw * 0.35, vx: 26, vy: -62, r: 0.1, vr: 0.12, s: q.gw * 0.07, t: 0, life: 2.4, f: all[NIGHT].on ? '#fff' : C.cobalt }); }
    }
    for (let i = bits.length - 1; i >= 0; i--) {
      const q = bits[i]; q.t += dt; if (q.t > q.life) { bits.splice(i, 1); continue; }
      if (q.star) { const d = Math.exp(-dt * 2.6); q.vx *= d; q.vy = q.vy * d + 900 * dt; } else q.x += Math.sin(q.t * 3) * 0.5;
      q.x += q.vx * dt; q.y += q.vy * dt; q.r += q.vr * dt; const z = (q.star ? Math.min(1, q.t * 9) : smooth(clamp(q.t / 0.5)) * (0.7 + q.t * 0.35)) * smooth(clamp((q.life - q.t) / 0.4)), s = q.s;
      c.save(); c.translate(q.x, q.y); c.rotate(q.r); c.scale(z, z); c.fillStyle = c.strokeStyle = q.f;
      if (q.star) { star(c, s); c.lineWidth = s * 0.25; c.stroke(); c.fill(); } else { c.lineWidth = s * 0.4; c.beginPath(); c.moveTo(-s * 0.7, -s * 0.7); c.lineTo(s * 0.7, -s * 0.7); c.lineTo(-s * 0.7, s * 0.7); c.lineTo(s * 0.7, s * 0.7); c.stroke(); } c.restore();
    }
  };

  $$('a', drawer).forEach((a) => a.addEventListener('click', () => { if (all[MENU].on) flip(all[MENU]); }));
  if (calm) { all.forEach((o) => { o.body.style.transform = 'none'; }); new ResizeObserver(() => { place(); behind(0, 0); }).observe(back); return; }
  new IntersectionObserver(([e], io) => { if (e.isIntersecting) { all.forEach((o) => { o.seen = true; }); io.disconnect(); } }, { threshold: 0.15 }).observe(row);

  const wave = $('.fill path', all[LOAD].el), tag = $('.name span:last-child', all[LOAD].el);
  const speed = [2.2, 2.2, 1.3, 2, 2, 1 / 0.9, 2, 2]; // how fast each room effect arrives and leaves
  whileVisible(sec, (t, dt) => {
    now = t;
    // Until the first click they take turns hopping. Their state is never touched.
    if (!touched && (nudge -= dt) < 0) { nudge = 1.1; const o = all[[1, 6, 3, 4, 0, 7, 2, 5][turn++ % 8]]; if (o.seen) { o.y.v -= 300; o.r.v += turn % 2 ? 80 : -80; o.size.v += 1.4; } }
    for (const o of all) { o.since += dt; o.amt = clamp(o.amt + (o.on ? dt : -dt) * speed[o.i]); }

    if (all[HEART].on) { const q = (t % 1.5) / 1.5, p = ((t - dt) % 1.5) / 1.5; for (const [k, a] of [0.1, 0.27].entries()) if (p < a && q >= a) rings.push({ t: 0, k, hit: new Set() }); if (!beat) { beat = 1; rings.push({ t: 0, k: 1, hit: new Set() }); } }
    for (let i = rings.length - 1; i >= 0; i--) { const q = rings[i]; q.t += dt; if (q.t > 1.9) { rings.splice(i, 1); continue; } const R = 40 + (q.t / 1.9) * Math.max(B.w, 900) * 0.62; for (const o of all) { const h = all[HEART], dx = o.gx - h.gx, dy = o.gy - h.gy, d = Math.hypot(dx, dy); if (o !== h && !q.hit.has(o.i) && R > d) { q.hit.add(o.i); const p = 90 * (1 - q.t / 1.9); o.x.v += (dx / d) * p; o.y.v += (dy / d) * p; o.size.v += 1.1 * (1 - q.t / 1.9); } } }
    if (all[PLAY].on && Math.floor(t * 2) !== Math.floor((t - dt) * 2)) all.forEach((o) => { const up = (Math.floor(t * 2) + (o.i % 4) + (o.i > 3 ? 1 : 0)) % 2; o.y.v += up ? -170 : 60; o.size.v += up ? 0.9 : -0.6; });
    swing.step(dt, all[SAVE].on ? Math.sin(t * 1.5) * 0.035 : 0);
    all.forEach((o, i) => o.pal.step(dt, all[ADD].on && all[ADD].since > 0.35 + ((i * 3) % 8) * 0.09 ? 1 : 0));
    { const o = all[SLEEP], s = o.since, goal = o.on ? (s < 0.62 ? 1 : 0.17) : s < 0.2 ? 0.3 : 0; lids = lerp(lids, goal, 1 - Math.exp(-dt * (o.on && s < 0.62 ? 9 : 4.5))); }
    { const o = all[LOAD]; fill = lerp(fill, fillTo, 1 - Math.exp(-dt * (o.on ? 9 : 5))); const y = 100 - fill * 88 - 6, a = 2.6 * Math.sin(clamp(fill) * Math.PI) + (o.on && !loaded ? 0.8 : 0); if (fill > 0.003) { let d = `M0 100V${y}`; for (let x = 0; x <= 100; x += 5) d += `L${x} ${(y + Math.sin(x * 0.13 + t * 7) * a).toFixed(2)}`; wave.setAttribute('d', d + 'V100Z'); } else wave.setAttribute('d', ''); wave.setAttribute('transform', loaded ? 'translate(0 -10) scale(1 1.2)' : ''); const v = loaded || !o.on ? 101 : Math.round(fill * 100); if (v !== pct) { pct = v; tag.textContent = v > 100 ? 'Got it' : `${v}%`; } }

    const nap = all[SLEEP].amt;
    for (const o of all) {
      if (o.seen) o.wait -= dt;
      step(o, dt); paint(o, dt);
      const breathe = nap * Math.sin(t * 1.5 + o.i * 0.5) * 0.022, droop = nap * (o.i % 2 ? 5 : -5), s = o.size.step(dt, o.wait < 0 ? 1 : 0) + breathe, hang = o.i === SAVE ? swing.x * o.amt : 0;
      o.body.style.transform = `translate(${(o.x.step(dt, 0) + (o.i === SAVE ? swingX(o) : 0)).toFixed(2)}px, ${(o.y.step(dt, 0) + nap * 5).toFixed(2)}px) rotate(${(o.r.step(dt, 0) + droop - hang * 40).toFixed(2)}deg) scale(${clamp(s, 0, 1.4).toFixed(4)})`;
    }
    behind(t, dt); before(t, dt);
  });
}
