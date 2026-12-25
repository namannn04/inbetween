// Wide header scenes for emails (exported as GIF, because inboxes don't run Lottie).
import { C, E, k, el, rc, pt, P, g, layer, pre, comp, wave } from './lib.mjs';
import { hello, delivery, secure } from './scenes.mjs';
const W = 1200, H = 640, size = { w: W, h: H };
const bg = (c) => layer('background', [P(rc(W / 2, H / 2, W, H), { fill: c })]);
const floaty = (op, x, y, items, ph, amp = 14) => g(items, { p: wave(op, op, [x, y], [0, amp], ph), r: wave(op, op, 0, 9, ph + 0.25) });
const star = (c, s = 1) => P(pt(`M0 ${-34 * s} L${10 * s} ${-11 * s} L${34 * s} 0 L${10 * s} ${11 * s} L0 ${34 * s} L${-10 * s} ${11 * s} L${-34 * s} 0 L${-10 * s} ${-11 * s} Z`), { fill: c });
const mail = (c, d) => [P(rc(0, 0, 118, 80, 11), { fill: c }), P(pt('M-52 -32 L0 10 L52 -32'), { stroke: d, sw: 8 })];

export const emailWelcome = (() => {
  const op = 144;
  const rays = Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2, b = a + Math.PI / 12, R = 800; return P(pt(`M0 0 L${Math.cos(a) * R} ${Math.sin(a) * R} L${Math.cos(b) * R} ${Math.sin(b) * R} Z`), { fill: '#FFC4E2' }); });
  return comp('email-welcome', op, [
    bg(C.pink),
    layer('rays', [g(rays, { r: k([0, 0, E.lin], [op, 30]) })], { p: [600, 330] }),
    layer('bits', [
      floaty(op, 210, 180, mail(C.cobalt, C.white), 0), floaty(op, 1010, 200, mail(C.white, C.tomato), 0.4),
      floaty(op, 150, 420, [star(C.butter, 1.5)], 0.6), floaty(op, 1060, 440, [star(C.cobalt, 1.3)], 0.2),
      floaty(op, 330, 330, [P(el(0, 0, 38), { fill: C.tomato })], 0.8), floaty(op, 870, 350, [P(rc(0, 0, 36, 36, 8), { fill: C.butter })], 0.5),
      floaty(op, 330, 90, [P(pt('M-40 0 Q-26 -24 -13 0 T13 0'.replace('T13 0', 'Q0 24 13 0 Q26 -24 40 0')), { stroke: C.white, sw: 11 })], 0.3), floaty(op, 880, 96, [P(el(0, 0, 34), { stroke: C.white, sw: 11 })], 0.7),
    ]),
    layer('floor', [P(el(600, 700, 1500, 280), { fill: C.rose })]),
    pre('hello', hello, { pivot: [200, 200], p: [400, 116], s: 158 }),
  ], size);
})();

export const emailShipping = (() => {
  const op = 120, wide = 1200;
  const loop = (items, w = wide) => g([items, g([items], { p: [w, 0] })], { p: k([0, [0, 0], E.lin], [op, [-w, 0]]) });
  const hill = (x, y, w, h, c) => P(el(x, y, w, h), { fill: c });
  const tree = (x, h, c = C.green) => g([P(pt(`M${x} 520 V${520 - h}`), { stroke: C.forest, sw: 12 }), P(el(x, 520 - h, 78, 122), { fill: c })]);
  const house = (x, c, r) => g([P(rc(x, 470, 130, 110, 4), { fill: c }), P(pt(`M${x - 84} 420 L${x} 350 L${x + 84} 420 Z`), { fill: r }), P(rc(x, 494, 34, 62, 6), { fill: C.ink }), P(rc(x - 40, 452, 24, 28, 4), { fill: C.butter }), P(rc(x + 40, 452, 24, 28, 4), { fill: C.butter })]);
  const cloud = (x, y, s) => g([P(el(x, y, 150 * s, 60 * s), { fill: C.white }), P(el(x - 24 * s, y - 26 * s, 76 * s), { fill: C.white }), P(el(x + 30 * s, y - 16 * s, 56 * s), { fill: C.white })]);
  const van = comp('van', op, delivery.src.filter((l) => ['exhaust', 'parcels', 'truck', 'wheels'].includes(l.nm)));
  return comp('email-shipping', op, [
    bg(C.sky),
    layer('sun', [P(el(980, 130, 130), { fill: C.butter })]),
    layer('clouds', [loop([cloud(200, 130, 1), cloud(720, 90, 0.8), cloud(1040, 190, 0.6)])]),
    layer('hills', [hill(200, 620, 900, 420, '#7FD9BF'), hill(950, 640, 1000, 380, '#5CC9AA')]),
    layer('street', [loop([tree(90, 130), house(300, C.pink, C.tomato), tree(470, 100, '#17BC8A'), tree(560, 160), house(800, C.white, C.cobalt), tree(980, 120, '#17BC8A'), tree(1110, 150)])]),
    layer('road', [P(rc(600, 584, 1200, 132), { fill: '#54478A' }), loop(Array.from({ length: 8 }, (_, i) => P(pt(`M${i * 150 + 20} 596 H${i * 150 + 90}`), { stroke: C.butter, sw: 9 })))]),
    pre('van', van, { pivot: [200, 200], p: [400, 194], s: 146 }),
  ], size);
})();

export const emailReset = (() => {
  const op = 200;
  const key = (c) => [P(el(-34, 0, 46), { stroke: c, sw: 15 }), P(pt('M-10 0 H54 V20 M54 0'.split(' M54')[0]), { stroke: c, sw: 15 }), P(pt('M30 0 V16'), { stroke: c, sw: 15 })];
  return comp('email-reset', op, [
    bg(C.butter),
    layer('dots', Array.from({ length: 60 }, (_, i) => P(el(50 + (i % 12) * 100, 60 + Math.floor(i / 12) * 130, 13), { fill: C.gold, pivot: [50 + (i % 12) * 100, 60 + Math.floor(i / 12) * 130], s: wave(op, 100, 100, 45, ((i % 12) + Math.floor(i / 12)) / 12) }))),
    layer('keys', [floaty(op, 220, 210, key(C.tomato), 0), floaty(op, 990, 230, key(C.cobalt), 0.5), floaty(op, 290, 460, [star(C.white, 1.4)], 0.3), floaty(op, 930, 450, [star(C.white, 1.1)], 0.8)]),
    layer('halo', [P(el(600, 330, 560), { fill: '#FFDD80' })]),
    pre('secure', secure, { pivot: [200, 200], p: [400, 122], s: 140 }),
  ], size);
})();
