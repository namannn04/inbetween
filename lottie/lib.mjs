// A small vocabulary for writing Lottie files by hand.
// Everything is listed back-to-front (painter's order); the exporter flips it for Lottie.

export const C = {
  ink: '#1C1433', white: '#FFFFFF', pink: '#FFB3DA', tomato: '#FF4D2E', cobalt: '#2B4CFF',
  butter: '#FFC933', green: '#00A878', lilac: '#C7B6FF', sky: '#A6DBFF',
  rose: '#F47FB9', brick: '#D63518', navy: '#1B32B8', gold: '#F0A400', forest: '#007D5A', mist: '#E9E6F5',
};

export const E = {
  lin: [0.167, 0.167, 0.833, 0.833],
  out: [0.16, 1, 0.3, 1],
  soft: [0.37, 0, 0.63, 1],
  inOut: [0.7, 0, 0.25, 1],
  in: [0.55, 0, 0.9, 0.4],
  fall: [0.5, 0, 0.9, 0.6],
  rise: [0.1, 0.4, 0.5, 1],
  back: [0.3, 1.7, 0.5, 1],
  wind: [0.5, 0, 0.6, -0.5],
  hold: 'hold',
};

const rgb = (h) => [1, 3, 5].map((i) => +(parseInt(h.slice(i, i + 2), 16) / 255).toFixed(4)).concat(1);
const arr = (v) => (Array.isArray(v) ? v : [v]);
const r3 = (n) => Math.round(n * 1000) / 1000;

// k([0, v, ease], [20, v2, ease]) — the ease on a key shapes the move that LEAVES it.
export const k = (...keys) => ({ keys });
const isK = (v) => Array.isArray(v?.keys);
export const map = (v, f) => (isK(v) ? { keys: v.keys.map(([t, x, e]) => [t, f(x), e]) } : f(v));
export const shift = (v, d) => ({ keys: v.keys.map(([t, x, e]) => [t + d, x, e]) });

function prop(v, { spatial = false, conv = (x) => x, shape = false } = {}) {
  if (!isK(v)) {
    const c = conv(v);
    return { a: 0, k: c };
  }
  const n = shape ? 1 : arr(conv(v.keys[0][1])).length;
  const wrap = (x) => (spatial || shape ? x : Array(n).fill(x));
  return {
    a: 1,
    k: v.keys.map(([t, x, e = E.soft], i) => {
      const key = { t: r3(t), s: arr(conv(x)).map((q) => (typeof q === 'number' ? r3(q) : q)) };
      if (i === v.keys.length - 1) return key;
      if (e === 'hold') return { ...key, h: 1 };
      key.o = { x: wrap(e[0]), y: wrap(e[1]) };
      key.i = { x: wrap(e[2]), y: wrap(e[3]) };
      return key;
    }),
  };
}

// ---------- geometry ----------
export const el = (x, y, w, h = w) => ({ ty: 'el', d: 1, p: { a: 0, k: [x, y] }, s: { a: 0, k: [w, h] } });
export const rc = (x, y, w, h, r = 0) => ({ ty: 'rc', d: 1, p: { a: 0, k: [x, y] }, s: { a: 0, k: [w, h] }, r: { a: 0, k: r } });

function parse(d) {
  const tok = d.match(/[MLHVCQZ]|-?[\d.]+(?:e-?\d+)?/g);
  let i = 0, cmd, x = 0, y = 0;
  const V = [], I = [], O = [];
  let c = false;
  const n = () => +tok[i++];
  const add = (px, py) => { V.push([px, py]); I.push([0, 0]); O.push([0, 0]); x = px; y = py; };
  while (i < tok.length) {
    if (/[A-Z]/.test(tok[i])) cmd = tok[i++];
    if (cmd === 'Z') { c = true; continue; }
    if (cmd === 'M' || cmd === 'L') add(n(), n());
    else if (cmd === 'H') add(n(), y);
    else if (cmd === 'V') add(x, n());
    else {
      let a, b, e;
      if (cmd === 'C') { a = [n(), n()]; b = [n(), n()]; e = [n(), n()]; }
      else {
        const q = [n(), n()]; e = [n(), n()];
        a = [x + (2 / 3) * (q[0] - x), y + (2 / 3) * (q[1] - y)];
        b = [e[0] + (2 / 3) * (q[0] - e[0]), e[1] + (2 / 3) * (q[1] - e[1])];
      }
      O[O.length - 1] = [r3(a[0] - x), r3(a[1] - y)];
      add(...e);
      I[I.length - 1] = [r3(b[0] - e[0]), r3(b[1] - e[1])];
    }
  }
  const L = V.length - 1;
  if (c && L > 0 && Math.hypot(V[0][0] - V[L][0], V[0][1] - V[L][1]) < 0.01) {
    I[0] = I[L]; V.pop(); I.pop(); O.pop();
  }
  return { c, v: V, i: I, o: O };
}
export const pt = (d) => ({ ty: 'sh', ks: prop(d, { conv: parse, shape: true }) });

// ---------- transforms, groups, layers ----------
const s2 = (v) => (Array.isArray(v) ? v : [v, v]);
function tr({ pivot = [0, 0], p = [0, 0], s = 100, r = 0, o = 100 } = {}, three = false) {
  const pad = (a) => (three ? [a[0], a[1], 0] : a);
  return {
    a: { a: 0, k: pad(pivot) },
    p: prop(map(p, (q) => pad([q[0] + pivot[0], q[1] + pivot[1]])), { spatial: true }),
    s: prop(map(s, (q) => (three ? [...s2(q), 100] : s2(q)))),
    r: prop(r), o: prop(o),
  };
}
export const g = (items, t) => ({ ty: 'gr', it: [...items.flat().reverse(), { ty: 'tr', ...tr(t), sk: { a: 0, k: 0 }, sa: { a: 0, k: 0 } }] });

// Paint: one shape (or a few) with a fill and/or stroke, and its own transform.
export function P(geo, { fill, stroke, sw = 8, cap = 2, trim, ...t } = {}) {
  const it = [...arr(geo)];
  if (trim) it.push({ ty: 'tm', s: prop(trim[0]), e: prop(trim[1]), o: prop(trim[2] ?? 0), m: 1 });
  if (stroke) it.push({ ty: 'st', c: prop(stroke, { conv: rgb }), o: prop(100), w: prop(sw), lc: cap, lj: 2 });
  if (fill) it.push({ ty: 'fl', c: prop(fill, { conv: rgb }), o: prop(100), r: 1 });
  return { ty: 'gr', it: [...it, { ty: 'tr', ...tr(t), sk: { a: 0, k: 0 }, sa: { a: 0, k: 0 } }] };
}

// `still` keeps the mask in place while the drawing moves behind it.
export const layer = (nm, items, { mask, ip = 0, op, still, ...t } = {}) => ({ nm, items: still ? [g(items, t)] : items, mask, ip, op, t: still ? {} : t });
export const pre = (nm, comp, { ip = 0, op, st = 0, ...t } = {}) => ({ nm, comp, ip, op, st, t });

const emit = (layers, op, assets) => layers.map((l, i) => {
  const base = {
    ddd: 0, ind: layers.length - i, nm: l.nm, sr: 1, ao: 0, bm: 0,
    ip: l.ip, op: l.op ?? op, st: l.st ?? 0, ks: tr(l.t, true),
  };
  if (l.comp) {
    if (!assets.find((a) => a.id === l.comp.nm)) {
      const a = { id: l.comp.nm, layers: [] };
      assets.push(a);
      a.layers = emit(l.comp.src, l.comp.op, assets);
    }
    return { ...base, ty: 0, refId: l.comp.nm, w: l.comp.w, h: l.comp.h };
  }
  const out = { ...base, ty: 4, shapes: l.items.flat().reverse() };
  if (l.mask) { out.hasMask = true; out.masksProperties = [{ inv: false, mode: 'a', pt: prop(l.mask, { conv: parse, shape: true }), o: prop(100), x: prop(0), nm: 'm' }]; }
  return out;
}).reverse();

export function comp(nm, op, layers, { w = 400, h = 400, fr = 60 } = {}) {
  const assets = [];
  const json = { v: '5.9.0', fr, ip: 0, op, w, h, nm, ddd: 0, assets, layers: emit(layers, op, assets), markers: [] };
  return { nm, op, w, h, src: layers, json };
}

// ---------- motion helpers ----------
// Endless swing between c-a and c+a. Period must divide the comp length for a clean loop.
export function wave(op, period, c, a, phase = 0) {
  const keys = [], h = period / 2;
  for (let i = -2; i * h <= op + 2 * h; i++) {
    const s = i % 2 === 0 ? 1 : -1;
    keys.push([i * h - phase * period, Array.isArray(c) ? c.map((v, j) => v + s * a[j]) : c + s * a, E.soft]);
  }
  return { keys };
}
// Eyes, with blinks at the given frames.
export function eyes(x, y, gap, size, { blinks = [], look, color = C.ink, shine = true } = {}) {
  const keys = [[0, [100, 100], E.hold]];
  for (const b of blinks) keys.push([b, [100, 100], E.in], [b + 4, [115, 8], E.out], [b + 12, [100, 100], E.hold]);
  const s = blinks.length ? { keys } : 100;
  const eye = (ex) => g([P(el(ex, y, size, size * 1.25), { fill: color }), ...(shine ? [P(el(ex + size * 0.16, y - size * 0.26, size * 0.34), { fill: C.white })] : [])], { pivot: [ex, y], s });
  return g([eye(x - gap / 2), eye(x + gap / 2)], look ? { p: look } : {});
}
export const smile = (x, y, w, d = w * 0.45, c = C.ink, sw = 6) => P(pt(`M${x - w / 2} ${y} Q${x} ${y + d * 2} ${x + w / 2} ${y}`), { stroke: c, sw });
export const cheeks = (x, y, gap, c = C.rose, w = 20) => g([P(el(x - gap / 2, y, w, w * 0.6), { fill: c }), P(el(x + gap / 2, y, w, w * 0.6), { fill: c })]);
export const mul = (seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
// Paper confetti thrown from a point: fast out, slow fall.
export function confetti(x, y, n, t0, { seed = 7, spread = 170, colors = [C.butter, C.pink, C.cobalt, C.tomato, C.lilac], life = 70, grav = 90 } = {}) {
  const rnd = mul(seed), out = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + rnd() * 0.5, d = spread * (0.6 + rnd() * 0.45);
    const ex = Math.cos(a) * d, ey = Math.sin(a) * d - 20, w = 9 + rnd() * 9;
    const geo = i % 3 === 0 ? el(x, y, w) : i % 3 === 1 ? rc(x, y, w * 0.8, w * 1.7, 2) : pt(`M${x - w * 0.7} ${y + w * 0.6} L${x} ${y - w * 0.7} L${x + w * 0.7} ${y + w * 0.6} Z`);
    out.push(P(geo, {
      fill: colors[i % colors.length], pivot: [x, y],
      p: k([t0, [0, 0], E.out], [t0 + life * 0.55, [ex, ey], E.in], [t0 + life, [ex * 1.08, ey + grav * (0.5 + rnd() * 0.6)]]),
      r: k([t0, 0, E.out], [t0 + life, (rnd() - 0.5) * 900]),
      s: k([t0 - 1, 0, E.hold], [t0, 40, E.out], [t0 + 12, 100, E.hold], [t0 + life * 0.6, 100, E.in], [t0 + life, 0]),
    }));
  }
  return out;
}
