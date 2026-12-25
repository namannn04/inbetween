import { C, E, k, el, rc, pt, g, P, layer, comp, wave, eyes, smile, cheeks, confetti, mul } from './lib.mjs';

const shadow = (x, y, w, s = 100) => P(el(x, y, w, w * 0.13), { fill: C.ink, o: 14, pivot: [x, y], s });
const drop = (t, from, to = 0, dur = 16) => k([t, [0, from], E.fall], [t + dur, [0, to]]);
// Squash on contact, then ring out.
const squash = (hits, amt = 14) => {
  const keys = [[0, [100, 100], E.hold]];
  for (const t of hits) keys.push([t, [100, 100], E.out], [t + 5, [100 + amt, 100 - amt], E.soft], [t + 14, [100 - amt * 0.5, 100 + amt * 0.5], E.soft], [t + 24, [100 + amt * 0.2, 100 - amt * 0.2], E.soft], [t + 33, [100, 100], E.hold]);
  return { keys };
};

// ---------------------------------------------------------------- 1. hello
export const hello = (() => {
  const op = 144;
  const bob = wave(op, 48, [0, -7], [0, 7]);
  const leg = (x, dir) => g([
    P(pt(`M${x} 262 L${x + dir * 4} 330`), { stroke: C.ink, sw: 13 }),
    P(pt(`M${x + dir * 2} 332 H${x + dir * 26}`), { stroke: C.ink, sw: 15 }),
  ]);
  return comp('hello', op, [
    layer('shadow', [shadow(200, 344, 190, wave(op, 48, 94, 6, 0.5))]),
    layer('legs', [leg(174, -1), leg(226, 1)]),
    layer('arm-hip', [P(pt('M128 200 C96 214 92 246 136 250'), { stroke: C.ink, sw: 13 })], { p: bob }),
    layer('arm-wave', [
      g([
        P(pt('M276 196 C306 190 318 160 322 122'), { stroke: C.ink, sw: 13 }),
        P(el(323, 108, 40), { fill: C.butter }),
        P(pt('M312 96 L306 80'), { stroke: C.butter, sw: 12 }), P(pt('M322 90 L322 72'), { stroke: C.butter, sw: 12 }), P(pt('M333 95 L340 79'), { stroke: C.butter, sw: 12 }),
      ], { pivot: [276, 196], r: k([0, -10, E.soft], [12, 16, E.soft], [24, -12, E.soft], [36, 16, E.soft], [48, -12, E.soft], [60, 16, E.soft], [76, 0, E.soft], [110, 4, E.soft], [132, -2, E.soft], [144, -10]) }),
    ], { p: bob }),
    layer('body', [
      g([
        P(rc(200, 180, 152, 152, 30), { fill: C.tomato, pivot: [200, 180], r: 45 }),
        P(pt('M200 82 C206 78 214 80 220 86 L288 154 C294 160 296 166 290 170 C262 140 226 112 200 82 Z'), { fill: '#FF7A5C' }),
        cheeks(200, 204, 104, C.brick, 24),
        eyes(200, 178, 58, 22, { blinks: [66, 78], look: k([0, [4, -3], E.hold], [66, [4, -3], E.out], [80, [-7, 2], E.hold], [112, [-7, 2], E.out], [122, [4, -3]]) }),
        P(pt('M180 204 Q200 212 220 204 Q218 236 200 236 Q182 236 180 204 Z'), { fill: C.ink }),
        P(el(200, 230, 20, 10), { fill: C.pink }),
      ], { pivot: [200, 280], s: wave(op, 48, [100, 100], [-2.5, 2.5]), r: wave(op, 144, 0, 2.5, 0.2) }),
    ], { p: bob }),
  ]);
})();

// ---------------------------------------------------------------- 2. success
export const success = (() => {
  const op = 170;
  const N = 12, badge = [];
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2, b = ((i + 1) / N) * Math.PI * 2, m = (a + b) / 2;
    const f = (an, r) => `${(200 + Math.cos(an) * r).toFixed(1)} ${(200 + Math.sin(an) * r).toFixed(1)}`;
    badge.push(`${i ? '' : 'M' + f(a, 94)} Q${f(m, 128)} ${f(b, 94)}`);
  }
  return comp('success', op, [
    layer('ring', [P(el(200, 200, 200), { stroke: C.butter, sw: k([12, 34, E.out], [46, 0]), pivot: [200, 200], s: k([12, 50, E.out], [46, 178]) })], { ip: 12, op: 48 }),
    layer('confetti', confetti(200, 200, 22, 14, { spread: 176, life: 84 })),
    layer('badge', [g([
      P(pt(badge.join(' ') + ' Z'), { fill: C.green, pivot: [200, 200], r: k([0, -110, E.out], [60, 0, E.lin], [170, 24]) }),
      P(el(200, 200, 150), { fill: C.forest }),
    ])], { pivot: [200, 200], s: k([0, 0, E.back], [26, 100, E.hold], [150, 100, E.wind], [166, 0]) }),
    layer('check', [P(pt('M160 222 L190 248 L242 206'), { stroke: C.white, sw: 23, trim: [0, k([20, 0, E.inOut], [42, 100])] })],
      { pivot: [200, 200], ip: 20, s: k([38, 100, E.out], [46, 118, E.soft], [62, 100, E.hold], [150, 100, E.wind], [166, 0]) }),
    layer('eyes', [eyes(196, 168, 58, 24, { blinks: [84, 96, 138], color: C.white, shine: false })], { pivot: [196, 180], ip: 34, s: k([34, 0, E.back], [54, 100, E.hold], [150, 100, E.wind], [166, 0]) }),
  ]);
})();

// ---------------------------------------------------------------- 3. loader
export const loader = (() => {
  const op = 144;
  const square = 'M146 146 C146 146 254 146 254 146 C254 146 254 254 254 254 C254 254 146 254 146 254 C146 254 146 146 146 146 Z';
  const circle = 'M159 159 C182 136 218 136 241 159 C264 182 264 218 241 241 C218 264 182 264 159 241 C136 218 136 182 159 159 Z';
  const tri = 'M200 138 C200 138 200 138 200 138 C200 138 268 256 268 256 C268 256 132 256 132 256 C132 256 200 138 200 138 Z';
  const tint = k([0, C.cobalt], [14, C.cobalt], [32, C.tomato], [62, C.tomato], [80, C.butter], [110, C.butter], [128, C.cobalt], [144, C.cobalt]);
  const T = [0, 48, 96, 144], y = [], s = [], hop = [];
  for (const t of T.slice(0, 3)) {
    y.push([t, [0, 40], E.hold], [t + 8, [0, 40], E.rise], [t + 26, [0, -84], E.fall], [t + 44, [0, 40], E.hold]);
    s.push([t, [116, 82], E.soft], [t + 6, [122, 76], E.out], [t + 14, [88, 114], E.soft], [t + 26, [100, 100], E.soft], [t + 42, [90, 112], E.out], [t + 48, [116, 82], E.soft]);
    hop.push([t, 100, E.hold], [t + 8, 100, E.rise], [t + 26, 45, E.fall], [t + 44, 100, E.hold]);
  }
  y.push([144, [0, 40]]); hop.push([144, 100]);
  const s2 = s.filter((q, i) => !(i && q[0] === s[i - 1][0]));
  const puff = (t) => [-1, 1].map((d) => P(el(200 + d * 64, 304, 16), { fill: C.lilac, pivot: [200 + d * 64, 304], p: k([t, [0, 0], E.out], [t + 18, [d * 46, -10]]), s: k([t - 1, 0, E.hold], [t, 100, E.out], [t + 18, 0]) }));
  return comp('loader', op, [
    layer('shadow', [shadow(200, 306, 130, { keys: hop })]),
    layer('dust', [puff(45), puff(93), puff(1)]),
    layer('shape', [g([
      g([P(pt(k(...[[0, square], [14, square], [32, circle], [62, circle], [80, tri], [110, tri], [128, square], [144, square]])), { fill: tint, stroke: tint, sw: 22 })],
        { pivot: [200, 200], r: k([0, 0, E.hold], [8, 0, E.soft], [44, 90, E.hold], [56, 90, E.soft], [92, 360, E.hold], [104, 360, E.soft], [140, 450, E.hold], [144, 450]) }),
      eyes(200, 208, 40, 15, { blinks: [70] }),
    ], { pivot: [200, 256], s: { keys: s2 } })], { p: { keys: y } }),
  ]);
})();

// ---------------------------------------------------------------- 4. sent
export const sent = (() => {
  const op = 180, x0 = 100, x1 = 300, y0 = 150, y1 = 290;
  const back = P(rc(200, 220, 200, 140, 14), { fill: C.navy });
  const letter = g([
    P(rc(200, 180, 164, 122, 10), { fill: C.white }),
    P(pt('M142 144 H210'), { stroke: C.tomato, sw: 11 }), P(pt('M142 168 H256'), { stroke: C.mist, sw: 9 }), P(pt('M142 188 H244'), { stroke: C.mist, sw: 9 }), P(pt('M142 208 H256'), { stroke: C.mist, sw: 9 }),
  ], { p: k([0, [0, -190], E.fall], [30, [0, 46], E.out], [38, [0, 36], E.soft], [46, [0, 46]]) });
  const front = g([
    P(pt(`M${x0} ${y0 + 12} L200 236 L${x1} ${y0 + 12} V276 Q${x1} ${y1} ${x1 - 14} ${y1} H${x0 + 14} Q${x0} ${y1} ${x0} 276 Z`), { fill: C.cobalt }),
    P(pt(`M112 282 L176 218`), { stroke: C.navy, sw: 6 }), P(pt(`M288 282 L224 218`), { stroke: C.navy, sw: 6 }),
  ]);
  const tri = (col) => P(pt('M108 150 H292 Q300 154 294 162 L212 238 Q200 248 188 238 L106 162 Q100 154 108 150 Z'), { fill: col });
  const rider = {
    pivot: [200, 290],
    p: k([0, [0, 0], E.hold], [96, [0, 0], E.soft], [112, [-34, 8], E.in], [138, [420, -150], E.hold], [139, [0, -400], E.fall], [160, [0, 0], E.hold], [180, [0, 0]]),
    r: k([0, 0, E.hold], [96, 0, E.soft], [112, -11, E.in], [130, -20, E.hold], [139, 0, E.hold], [180, 0]),
    s: k([0, [100, 100], E.hold], [30, [100, 100], E.out], [36, [106, 93], E.soft], [46, [100, 100], E.hold], [66, [100, 100], E.out], [72, [108, 91], E.soft], [84, [97, 104], E.soft], [94, [100, 100], E.soft], [112, [92, 108], E.in], [126, [126, 82], E.hold], [139, [92, 110], E.hold], [160, [92, 110], E.out], [165, [115, 84], E.soft], [173, [97, 104], E.soft], [180, [100, 100]]),
  };
  const lines = [[176, 0], [214, 5], [252, 2]].map(([y, d]) => P(pt(`M20 ${y} H300`), { stroke: C.lilac, sw: 10, trim: [k([116 + d, 0, E.out], [144 + d, 100]), k([110 + d, 0, E.out], [134 + d, 100])] }));
  return comp('sent', op, [
    layer('shadow', [shadow(200, 306, 200, k([0, 100, E.hold], [104, 100, E.in], [126, 0, E.hold], [139, 20, E.fall], [160, 100, E.hold], [180, 100]))]),
    layer('speed-lines', lines, { ip: 108, op: 152 }),
    layer('envelope', [g([
      ...[-1, 1].map((d) => g([P(pt('M0 6 C10 -40 52 -56 92 -44 C80 -28 78 -18 64 -12 C54 6 28 18 0 6 Z'), { fill: C.white }), P(pt('M14 2 C34 0 48 -10 58 -22'), { stroke: C.lilac, sw: 6 })], { p: [200 + d * 92, 196], s: k([0, [0, 0], E.hold], [76, [0, 0], E.back], [94, [d * 100, 100], E.hold], [139, [0, 0], E.hold], [180, [0, 0]]), r: k([84, 0, E.soft], [92, d * -26, E.soft], [99, d * 22, E.soft], [106, d * -26, E.soft], [113, d * 26, E.soft], [120, d * -30, E.soft], [127, d * 26, E.soft], [134, d * -26]) })),
      back,
      g([tri(C.navy)], { pivot: [200, 150], s: k([0, [100, -100], E.hold], [50, [100, -100], E.in], [58, [100, 0], E.hold], [138, [100, 0], E.hold], [139, [100, -100], E.hold], [180, [100, -100]]) }),
      g([letter], { o: k([0, 100, E.hold], [139, 0, E.hold], [180, 0]) }),
      front,
      g([tri('#4A68FF')], { pivot: [200, 150], s: k([0, [100, 0], E.hold], [58, [100, 0], E.fall], [66, [100, 100], E.hold], [139, [100, 0], E.hold], [180, [100, 0]]) }),
      g([P(el(200, 226, 54), { fill: C.tomato }), P(pt('M200 242 C184 230 184 214 193 214 C198 214 200 219 200 221 C200 219 202 214 207 214 C216 214 216 230 200 242 Z'), { fill: C.white })], { pivot: [200, 226], s: k([0, 0, E.hold], [68, 0, E.back], [84, 100, E.hold], [139, 0, E.hold], [180, 0]) }),
    ], rider)]),
  ]);
})();

// ---------------------------------------------------------------- 5. delivery
export const delivery = (() => {
  const op = 120;
  const wheel = (x) => g([
    P(el(x, 300, 66), { fill: C.ink }), P(el(x, 300, 32), { fill: C.butter }),
    g([P(pt(`M${x} 289 V311`), { stroke: C.ink, sw: 5 }), P(pt(`M${x - 11} 300 H${x + 11}`), { stroke: C.ink, sw: 5 })], { pivot: [x, 300], r: k([0, 0, E.lin], [op, 720]) }),
  ]);
  const box = (x, y, w, h, col, band, ph) => g([P(rc(x, y, w, h, 7), { fill: col }), P(rc(x, y, w * 0.2, h, 0), { fill: band })],
    { pivot: [x, y + h / 2], p: wave(op, 30, [0, -5], [0, 5], ph), r: wave(op, 60, 0, 3, ph) });
  const passing = (items, w, ph = 0) => g([items, g([items], { p: [w, 0] }), g([items], { p: [w * 2, 0] })], { p: k([0, [-ph, 0], E.lin], [op, [-w - ph, 0]]) });
  const cloud = (x, y, s) => g([P(el(x, y, 70 * s, 34 * s), { fill: C.white }), P(el(x - 12 * s, y - 14 * s, 38 * s), { fill: C.white }), P(el(x + 14 * s, y - 8 * s, 30 * s), { fill: C.white })]);
  const tree = (x, h) => g([P(pt(`M${x} 330 V${330 - h}`), { stroke: C.forest, sw: 8 }), P(el(x, 330 - h, 48, 74), { fill: C.green })]);
  const puff = (t) => P(el(52, 296, 26), { fill: C.white, pivot: [52, 296], p: k([t, [16, 0], E.out], [t + 40, [-52, -34]]), s: k([t, 20, E.out], [t + 20, 100, E.soft], [t + 40, 0]) });
  return comp('delivery', op, [
    layer('clouds', [passing([cloud(80, 92, 1), cloud(320, 64, 0.75)], 480)]),
    layer('trees', [passing([tree(60, 104), tree(130, 70), tree(330, 120)], 480)]),
    layer('road', [P(pt('M-10 334 H410'), { stroke: C.ink, sw: 8 }), passing([P(pt('M20 358 H70'), { stroke: C.ink, sw: 7 }), P(pt('M150 358 H176'), { stroke: C.ink, sw: 7 })], 240)]),
    layer('exhaust', [-20, 0, 20, 40, 60, 80].map(puff)),
    layer('parcels', [box(112, 196, 66, 66, C.butter, C.gold, 0), box(178, 204, 56, 50, C.pink, C.rose, 0.35), box(140, 146, 52, 42, C.lilac, '#9F86F2', 0.6)]),
    layer('truck', [
      P(pt('M66 228 H218 V286 H66 Q58 286 58 278 V236 Q58 228 66 228 Z'), { fill: C.tomato }),
      P(pt('M62 250 H216'), { stroke: C.brick, sw: 7 }),
      P(pt('M218 158 Q218 148 228 148 H284 Q294 148 299 157 L324 206 L346 214 Q356 218 356 228 V278 Q356 286 348 286 H218 Z'), { fill: C.tomato }),
      P(pt('M238 166 H278 Q284 166 287 172 L304 208 H238 Z'), { fill: C.sky }),
      P(el(262, 199, 36, 40), { fill: C.butter }), P(pt('M242 190 Q246 172 264 173 Q282 174 282 190 Z'), { fill: C.cobalt }), P(pt('M276 190 H294'), { stroke: C.cobalt, sw: 7 }),
      eyes(270, 199, 13, 6, { blinks: [80], shine: false }),
      P(pt('M226 208 H312 L324 206 V230 H226 Z'), { fill: C.tomato }),
      P(pt('M238 228 H258'), { stroke: C.brick, sw: 7 }),
      P(pt('M356 234 H342 Q334 234 334 243 Q334 252 342 252 H356 Z'), { fill: C.butter }),
      P(pt('M330 284 H364'), { stroke: C.ink, sw: 10 }),
    ], { pivot: [200, 300], p: wave(op, 30, [0, -2], [0, 2.5], 0.2), r: wave(op, 60, 0, 0.8) }),
    layer('wheels', [wheel(116), wheel(294)]),
  ]);
})();

// ---------------------------------------------------------------- 6. bag
export const bag = (() => {
  const op = 200, hits = [34, 68, 102];
  const fall = (t, items, x, spin) => g([items], { pivot: [x, 200], p: k([0, [0, -260], E.hold], [t - 24, [0, -260], E.fall], [t, [0, 40], E.hold], [op, [0, 40]]), r: k([t - 24, -spin, E.lin], [t, spin]) });
  const star = 'M200 158 L212 186 L242 189 L219 209 L226 239 L200 223 L174 239 L181 209 L158 189 L188 186 Z';
  return comp('bag', op, [
    layer('shadow', [shadow(200, 344, 210)]),
    layer('bag-back', [P(pt('M126 186 H274 V230 H126 Z'), { fill: C.brick }), P(pt('M164 190 V160 Q164 116 200 116 Q236 116 236 160 V190'), { stroke: C.brick, sw: 11 })], { pivot: [200, 340], s: squash(hits) }),
    layer('items', [
      fall(34, [P(rc(200, 200, 62, 62, 8), { fill: C.cobalt }), P(pt('M200 169 V231'), { stroke: C.butter, sw: 10 }), P(pt('M169 200 H231'), { stroke: C.butter, sw: 10 })], 200, 26),
      fall(68, [P(pt(star), { fill: C.butter, stroke: C.butter, sw: 8 })], 200, -50),
      fall(102, [P(el(200, 200, 68), { fill: C.green }), P(pt('M171 182 Q200 206 229 182'), { stroke: C.white, sw: 8 }), P(pt('M171 218 Q200 194 229 218'), { stroke: C.white, sw: 8 })], 200, 70),
    ], { mask: 'M0 -200 H400 V260 H0 Z' }),
    layer('bag', [
      P(pt('M118 196 H282 L298 324 Q300 340 284 340 H116 Q100 340 102 324 Z'), { fill: C.tomato }),
      P(pt('M282 196 L298 324 Q300 340 284 340 H262 L256 196 Z'), { fill: C.brick }),
      P(pt('M160 212 V206 Q160 160 200 160 Q240 160 240 206 V212'), { stroke: C.ink, sw: 11, p: [0, 0] }),
      P(el(160, 214, 15), { fill: C.ink }), P(el(240, 214, 15), { fill: C.ink }),
      cheeks(192, 280, 108, C.brick, 22),
      eyes(192, 260, 62, 20, { blinks: [132, 146], look: k([0, [0, -8], E.hold], [106, [0, -8], E.soft], [122, [0, 2], E.hold], [180, [0, 2], E.soft], [200, [0, -8]]) }),
      P(pt(k([0, 'M184 286 Q192 280 200 286 Q192 304 184 286 Z', E.hold], [106, 'M184 286 Q192 280 200 286 Q192 304 184 286 Z', E.out], [122, 'M170 282 Q192 290 214 282 Q192 322 170 282 Z', E.hold], [180, 'M170 282 Q192 290 214 282 Q192 322 170 282 Z', E.soft], [198, 'M184 286 Q192 280 200 286 Q192 304 184 286 Z'])), { fill: C.ink }),
    ], { pivot: [200, 340], s: { keys: [...squash(hits).keys, [142, [100, 100], E.out], [150, [108, 91], E.out], [162, [94, 107], E.soft], [180, [104, 96], E.soft], [192, [100, 100]]] }, p: k([148, [0, 0], E.rise], [162, [0, -26], E.fall], [176, [0, 0]]) }),
  ]);
})();

// ---------------------------------------------------------------- 7. alert
export const alert = (() => {
  const op = 160;
  const ring = (d, a = 1) => k([0, 0, E.hold], [24 + d, 0, E.out], [32 + d, 24 * a, E.soft], [44 + d, -21 * a, E.soft], [56 + d, 17 * a, E.soft], [68 + d, -13 * a, E.soft], [80 + d, 9 * a, E.soft], [92 + d, -5 * a, E.soft], [104 + d, 2 * a, E.soft], [116 + d, 0, E.hold], [160, 0]);
  const arc = (d, r, t) => P(pt(d > 0 ? `M${200 + r * 0.72} ${190 - r * 0.62} Q${200 + r * 1.06} 190 ${200 + r * 0.72} ${190 + r * 0.42}` : `M${200 - r * 0.72} ${190 - r * 0.62} Q${200 - r * 1.06} 190 ${200 - r * 0.72} ${190 + r * 0.42}`),
    { stroke: C.butter, sw: 10, trim: [k([t, 50, E.out], [t + 12, 0, E.hold], [t + 22, 0, E.in], [t + 34, 50]), k([t, 50, E.out], [t + 12, 100, E.hold], [t + 22, 100, E.in], [t + 34, 50])] });
  return comp('alert', op, [
    layer('shadow', [shadow(200, 344, 170)]),
    layer('waves', [arc(1, 160, 34), arc(-1, 160, 42), arc(1, 190, 58), arc(-1, 190, 66)], { ip: 30, op: 104 }),
    layer('clapper', [P(pt('M200 100 V296'), { stroke: C.ink, sw: 8 }), P(el(200, 302, 44), { fill: C.ink })], { pivot: [200, 90], r: ring(3, 1.12) }),
    layer('bell', [
      P(pt('M182 84 Q182 62 200 62 Q218 62 218 84'), { stroke: C.gold, sw: 13 }),
      P(pt('M200 80 C262 80 280 130 282 190 C283 226 290 246 304 262 Q314 280 294 282 H106 Q86 280 96 262 C110 246 117 226 118 190 C120 130 138 80 200 80 Z'), { fill: C.butter }),
      P(pt('M232 88 C268 104 280 142 282 190 C283 226 290 246 304 262 Q314 280 294 282 H262 C254 230 262 140 232 88 Z'), { fill: C.gold }),
      cheeks(192, 214, 104, C.tomato, 20),
      g([eyes(192, 190, 60, 20, { blinks: [118, 132] })], { o: k([0, 0, E.hold], [26, 100, E.hold], [148, 0, E.hold], [160, 0]) }),
      g([P(pt('M150 192 Q162 202 174 192'), { stroke: C.ink, sw: 7 }), P(pt('M210 192 Q222 202 234 192'), { stroke: C.ink, sw: 7 })], { o: k([0, 100, E.hold], [26, 0, E.hold], [148, 100, E.hold], [160, 100]) }),
      P(el(192, 224, 22, 26), { fill: C.ink, pivot: [192, 224], s: k([0, 40, E.hold], [24, 40, E.out], [32, 118, E.soft], [92, 100, E.soft], [116, 50, E.soft], [150, 40]) }),
    ], { pivot: [200, 74], r: ring(0) }),
    layer('badge', [P(el(286, 104, 74), { fill: C.tomato }), P(pt('M278 92 L288 84 V124'), { stroke: C.white, sw: 11 })], { pivot: [286, 104], s: k([0, 0, E.hold], [30, 0, E.back], [48, 100, E.hold], [144, 100, E.wind], [158, 0]) }),
  ]);
})();

// ---------------------------------------------------------------- 8. lost
export const lost = (() => {
  const op = 240;
  const hem = (a) => `M118 190 C118 120 150 84 200 84 C250 84 282 120 282 190 V${290 + a} Q${268} ${316 + a} 254 ${292 - a} Q241 ${270 - a} 227 ${292 + a} Q213 ${316 + a} 200 ${292 - a} Q186 ${270 - a} 173 ${292 + a} Q159 ${316 + a} 146 ${292 - a} Q132 ${276 - a} 118 ${290 + a} Z`;
  const hk = [];
  for (let i = 0; i <= 8; i++) hk.push([i * 30, hem(i % 2 ? 9 : -9), E.soft]);
  const sweep = k([0, [-34, 6], E.inOut], [60, [30, -18], E.inOut], [120, [44, 24], E.inOut], [180, [-10, 34], E.inOut], [240, [-34, 6]]);
  const look = k([0, [-8, 2], E.inOut], [60, [7, -5], E.inOut], [120, [9, 5], E.inOut], [180, [0, 7], E.inOut], [240, [-8, 2]]);
  const q = (x, y, s, ph) => g([P(pt(`M${x - 14} ${y - 14} C${x - 12} ${y - 36} ${x + 20} ${y - 32} ${x + 15} ${y - 10} C${x + 12} ${y} ${x} ${y} ${x} ${y + 14}`), { stroke: C.lilac, sw: 10 }), P(el(x, y + 32, 12), { fill: C.lilac })], { pivot: [x, y], s, p: wave(op, 120, [0, 0], [0, 9], ph), r: wave(op, 120, 0, 9, ph + 0.2) });
  return comp('lost', op, [
    layer('shadow', [shadow(200, 352, 150, wave(op, 120, 88, 12, 0.5))]),
    layer('questions', [q(74, 140, 100, 0), q(338, 116, 76, 0.4), q(62, 262, 62, 0.7)]),
    layer('ghost', [
      P(pt({ keys: hk }), { fill: C.white }),
      P(pt('M236 94 C268 110 282 142 282 190 V288 Q268 312 256 294 C262 220 266 144 236 94 Z'), { fill: C.mist }),
      P(pt('M126 220 Q96 222 100 246 Q112 254 132 244 Z'), { fill: C.white }),
      cheeks(196, 200, 104, C.pink, 24),
      eyes(196, 174, 60, 24, { blinks: [44, 164], look }),
      P(el(196, 208, 18, 22), { fill: C.ink, p: look }),
    ], { p: wave(op, 120, [0, -8], [0, 12]), pivot: [200, 200], r: wave(op, 240, 0, 3) }),
    layer('magnifier', [
      P(pt('M270 268 L306 312'), { stroke: C.ink, sw: 19 }),
      P(el(246, 236, 84), { fill: C.sky, o: 60 }), P(el(246, 236, 84), { stroke: C.tomato, sw: 14 }), P(pt('M224 230 Q226 214 242 211'), { stroke: C.white, sw: 8 }),
      P(el(292, 290, 36), { fill: C.white }),
    ], { p: sweep, pivot: [270, 270], r: wave(op, 240, 0, 9, 0.3) }),
  ]);
})();

// ---------------------------------------------------------------- 9. launch
export const launch = (() => {
  const op = 120, rnd = mul(21);
  const streak = Array.from({ length: 11 }, (_, i) => {
    const x = 24 + rnd() * 352, len = 26 + rnd() * 60, t = -Math.floor(rnd() * 40), d = 40;
    return [0, 40, 80, 120].map((q) => P(pt(`M${x} -100 V${-100 + len}`), { stroke: [C.lilac, C.butter, C.pink][i % 3], sw: 7, p: k([t + q, [0, 0], E.lin], [t + q + d, [0, 600]]) }));
  });
  const flick = (a, b) => ({ keys: Array.from({ length: 21 }, (_, i) => [i * 6, i % 2 ? a : b, E.soft]) });
  const flame = (w, h, col, d) => P(pt(`M${200 - w} 282 Q${200 - w * 1.1} ${282 + h * 0.5} 200 ${282 + h} Q${200 + w * 1.1} ${282 + h * 0.5} ${200 + w} 282 Z`), { fill: col, pivot: [200, 282], s: flick([92, 82 + d], [106, 112 - d]) });
  const smoke = Array.from({ length: 16 }, (_, i) => {
    const t = i * 7.5 - 60, dx = (rnd() - 0.5) * 190;
    return [0, 120].map((q) => P(el(200, 372, 58), { fill: i % 3 ? C.white : C.mist, pivot: [200, 372], p: k([t + q, [0, -30], E.out], [t + q + 60, [dx, 60]]), s: k([t + q - 0.5, 0, E.hold], [t + q, 34, E.out], [t + q + 34, 112, E.soft], [t + q + 60, 0]) }));
  });
  return comp('launch', op, [
    layer('stars', streak),
    layer('smoke', smoke),
    layer('rocket', [
      flame(32, 92, C.tomato, 4), flame(22, 62, C.butter, -4), flame(11, 34, C.white, 6),
      P(pt('M150 200 C112 214 104 250 110 284 C122 268 140 262 158 262 Z'), { fill: C.tomato }), P(pt('M250 200 C288 214 296 250 290 284 C278 268 260 262 242 262 Z'), { fill: C.brick }),
      P(pt('M200 40 C250 78 268 140 262 200 C260 230 250 256 238 274 H162 C150 256 140 230 138 200 C132 140 150 78 200 40 Z'), { fill: C.cobalt }),
      P(pt('M200 40 C250 78 268 140 262 200 C260 230 250 256 238 274 H208 C232 220 236 110 200 40 Z'), { fill: C.navy }),
      P(pt('M200 40 C222 57 238 78 248 102 Q200 122 152 102 C162 78 178 57 200 40 Z'), { fill: C.tomato }),
      P(pt('M166 274 H234 L228 290 H172 Z'), { fill: C.ink }),
      P(el(200, 172, 94), { fill: C.butter }), P(el(200, 172, 72), { fill: C.white }),
      eyes(200, 168, 30, 13, { blinks: [50, 62], look: wave(op, 120, [0, -3], [3, 0]) }), smile(200, 184, 20, 6, C.ink, 5),
      P(pt('M200 236 V270'), { stroke: C.butter, sw: 11 }),
    ], { p: k(...Array.from({ length: 31 }, (_, i) => [i * 4, i === 0 || i === 30 ? [0, 0] : [(rnd() - 0.5) * 5, (rnd() - 0.5) * 5 + Math.sin((i / 30) * Math.PI * 2) * -9], E.soft])), pivot: [200, 200], r: wave(op, 120, 0, 2, 0.25) }),
  ]);
})();

// ---------------------------------------------------------------- 10. secure
export const secure = (() => {
  const op = 200, ty = [16, 30, 44, 58];
  const shut = 78, open = 180;
  return comp('secure', op, [
    layer('shadow', [shadow(200, 292, 170)]),
    layer('shackle', [P(pt('M152 170 V118 Q152 66 200 66 Q248 66 248 118 V170'), { stroke: C.ink, sw: 25, cap: 1 }), P(pt('M152 150 V118 Q152 78 186 68'), { stroke: '#4B3F73', sw: 8 })],
      { pivot: [248, 170], p: k([0, [0, -36], E.hold], [shut - 12, [0, -36], E.soft], [shut - 5, [0, -46], E.fall], [shut + 3, [0, 0], E.hold], [open, [0, 0], E.back], [open + 18, [0, -36]]), r: k([0, 15, E.hold], [shut - 12, 15, E.out], [shut - 4, 0, E.hold], [open + 4, 0, E.back], [open + 20, 15]) }),
    layer('body', [
      P(rc(200, 218, 186, 140, 28), { fill: k([0, C.lilac, E.hold], [shut + 2, C.lilac, E.out], [shut + 14, C.green, E.hold], [open, C.green, E.soft], [op, C.lilac]) }),
      P(pt('M262 148 H265 Q293 148 293 176 V260 Q293 288 265 288 H236 Q262 230 262 148 Z'), { fill: C.ink, o: 12 }),
      cheeks(194, 232, 112, C.pink, 24),
      eyes(194, 208, 64, 20, { blinks: [36, 96, 140], look: k([0, [0, 6], E.hold], [shut - 14, [0, 6], E.out], [shut - 4, [0, -6], E.hold], [shut + 12, [0, -6], E.out], [shut + 24, [0, 0], E.hold], [open, [0, 0], E.soft], [op, [0, 6]]) }),
      P(pt(k([0, 'M182 240 Q194 238 206 240', E.hold], [shut + 4, 'M182 240 Q194 238 206 240', E.out], [shut + 16, 'M174 234 Q194 262 214 234', E.hold], [open, 'M174 234 Q194 262 214 234', E.soft], [op, 'M182 240 Q194 238 206 240'])), { stroke: C.ink, sw: 7 }),
    ], { pivot: [200, 288], s: { keys: [...squash([shut], 12).keys, [150, [100, 100], E.hold], [op, [100, 100]]] } }),
    layer('password', [
      P(rc(200, 342, 216, 50, 25), { fill: C.white }),
      ty.map((t, i) => P(el(140 + i * 40, 342, 18), { fill: k([0, C.ink, E.hold], [shut + 4, C.ink, E.out], [shut + 14, C.green, E.hold], [op, C.green]), pivot: [140 + i * 40, 342], s: k([0, 0, E.hold], [t, 0, E.back], [t + 12, 100, E.hold], [open - 6 + i * 3, 100, E.in], [open + 6 + i * 3, 0]), p: k([shut + i * 4, [0, 0], E.rise], [shut + 9 + i * 4, [0, -14], E.fall], [shut + 18 + i * 4, [0, 0]]) })),
    ]),
  ]);
})();

// ---------------------------------------------------------------- 11. savings
export const savings = (() => {
  const op = 150, hit = 52;
  const flip = { keys: Array.from({ length: 9 }, (_, i) => [i * 7, [i % 2 ? 12 : 100, 100], E.soft]) };
  const pop = k([hit + 4, [0, 0], E.rise], [hit + 20, [0, -34], E.fall], [hit + 36, [0, 0], E.hold], [op, [0, 0]]);
  const leg = (x, c) => P(rc(x, 306, 34, 60, 12), { fill: c });
  return comp('savings', op, [
    layer('shadow', [shadow(200, 340, 220, k([0, 100, E.hold], [hit + 4, 100, E.rise], [hit + 20, 78, E.fall], [hit + 36, 100, E.hold], [op, 100]))]),
    layer('coin', [g([P(el(192, 100, 74), { fill: C.gold }), P(el(192, 100, 56), { fill: C.butter }), P(pt('M192 84 V116'), { stroke: C.gold, sw: 9 })], { pivot: [192, 100], s: flip })],
      { p: k([0, [0, -190], E.fall], [hit, [0, 104], E.hold], [op, [0, 104]]), mask: 'M0 -300 H400 V152 H0 Z', op: hit + 1 }),
    layer('pig', [g([
      P(pt('M318 214 C342 214 346 190 330 188 C316 188 318 208 336 204'), { stroke: C.rose, sw: 9, pivot: [318, 214], r: wave(op, 50, 0, 12) }),
      leg(152, C.rose), leg(250, C.rose), leg(128, C.pink), leg(274, C.pink),
      P(el(204, 226, 246, 178), { fill: C.pink }),
      P(pt('M262 148 C306 164 328 192 327 226 C326 276 276 314 210 315 C272 290 300 220 262 148 Z'), { fill: C.rose }),
      P(pt('M160 153 Q192 142 224 146'), { stroke: C.ink, sw: 10 }),
      P(pt('M112 172 C96 146 106 128 122 130 C138 134 150 146 152 158 Z'), { fill: C.rose, pivot: [138, 160], r: k([0, 0, E.hold], [hit, 0, E.out], [hit + 8, 20, E.soft], [hit + 24, -14, E.soft], [hit + 42, 0]) }),
      P(rc(96, 236, 56, 62, 22), { fill: C.rose }), P(el(86, 236, 9, 17), { fill: C.ink }), P(el(105, 236, 9, 17), { fill: C.ink }),
      g([eyes(148, 208, 48, 18, { blinks: [18, 130], look: k([0, [4, -7], E.hold], [hit, [4, -7], E.out], [hit + 12, [0, 0], E.hold], [138, [0, 0], E.soft], [150, [4, -7]]) })], { o: k([0, 100, E.hold], [hit + 2, 0, E.hold], [hit + 40, 100, E.hold], [op, 100]) }),
      g([P(pt('M114 210 Q124 196 134 210'), { stroke: C.ink, sw: 7 }), P(pt('M162 210 Q172 196 182 210'), { stroke: C.ink, sw: 7 })], { o: k([0, 0, E.hold], [hit + 2, 100, E.hold], [hit + 40, 0, E.hold], [op, 0]) }),
      smile(150, 252, 26, 9),
    ], { pivot: [200, 334], s: { keys: [...squash([hit], 13).keys.slice(0, 3), [hit + 16, [94, 107], E.soft], [hit + 36, [100, 100], E.out], [hit + 42, [111, 90], E.soft], [hit + 54, [97, 103], E.soft], [hit + 66, [100, 100], E.hold], [op, [100, 100]]] } })], { p: pop }),
    layer('sparkle', [-62, -22, 22, 62].map((a, i) => {
      const r = ((a - 90) * Math.PI) / 180, x = Math.cos(r), y = Math.sin(r);
      return P(pt(`M${192 + x * 46} ${140 + y * 46} L${192 + x * 92} ${140 + y * 92}`), { stroke: C.butter, sw: 10, trim: [k([hit + 5, 0, E.out], [hit + 26, 100]), k([hit, 0, E.out], [hit + 18, 100])] , o: i > -1 ? 100 : 0 });
    }), { ip: hit, op: hit + 28 }),
  ]);
})();

// ---------------------------------------------------------------- 12. grow
export const grow = (() => {
  const op = 260, end = 226;
  const life = (t) => k([0, 0, E.hold], [t, 0, E.back], [t + 26, 100, E.hold], [end, 100, E.in], [end + 20, 0]);
  const leaf = (x, y, d, t, c) => P(pt(`M${x} ${y} C${x + d * 14} ${y - 38} ${x + d * 60} ${y - 40} ${x + d * 74} ${y - 26} C${x + d * 62} ${y + 6} ${x + d * 24} ${y + 14} ${x} ${y} Z`), { fill: c, pivot: [x, y], s: life(t), r: wave(op, 130, 0, 5, t / 60) });
  const petals = Array.from({ length: 8 }, (_, i) => P(el(200, 72, 42, 58), { fill: i % 2 ? C.tomato : '#FF7A5C', pivot: [200, 112], r: i * 45, s: life(96 + i * 3) }));
  const dropAt = (x, t) => P(pt(`M${x} 20 Q${x + 15} 44 ${x} 50 Q${x - 15} 44 ${x} 20 Z`), { fill: C.sky, p: k([t - 1, [0, -90], E.hold], [t, [0, -90], E.fall], [t + 26, [0, 200], E.hold], [op, [0, 200]]), o: k([t, 100, E.hold], [t + 26, 0, E.hold], [op, 0]) });
  return comp('grow', op, [
    layer('shadow', [shadow(200, 352, 150)]),
    layer('rain', [dropAt(180, 0), dropAt(222, 9), dropAt(200, 18)], { op: 50 }),
    layer('plant', [
      P(pt('M200 278 C194 230 208 180 200 112'), { stroke: C.forest, sw: 12, trim: [0, k([0, 0, E.hold], [30, 0, E.inOut], [100, 100, E.hold], [end + 4, 100, E.inOut], [end + 30, 0])] }),
      leaf(199, 244, -1, 56, C.green), leaf(200, 218, 1, 66, C.green), leaf(203, 184, -1, 78, C.forest),
      g([petals, P(el(200, 112, 70), { fill: C.butter, pivot: [200, 112], s: life(92) }), g([eyes(200, 108, 26, 11, { blinks: [150, 200], shine: false }), smile(200, 121, 18, 6, C.ink, 5), cheeks(200, 121, 46, C.gold, 11)], { pivot: [200, 112], s: life(112) })], { pivot: [200, 112], r: wave(op, 130, 0, 7) }),
    ], { pivot: [200, 280], r: wave(op, 130, 0, 3, 0.15) }),
    layer('pot', [
      P(pt('M142 284 H258 L246 338 Q243 350 230 350 H170 Q157 350 154 338 Z'), { fill: C.cobalt }), P(pt('M224 284 H258 L246 338 Q243 350 230 350 H208 Q222 320 224 284 Z'), { fill: C.navy }),
      P(rc(200, 278, 138, 30, 10), { fill: C.cobalt }), P(pt('M144 294 H256'), { stroke: C.navy, sw: 5, cap: 1 }),
    ], { pivot: [200, 350], s: k([24, [100, 100], E.out], [32, [106, 94], E.soft], [46, [98, 102], E.soft], [58, [100, 100]]) }),
  ]);
})();
