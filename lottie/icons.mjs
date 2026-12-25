// Click icons, each a small story with the same beat:
// squash (0-10), change (10-30), the colour floods the tile, then a settle by 60. Frames 60-100 bring it back.
import { C, E, k, el, rc, pt, P, g, layer, pre, comp, cheeks } from './lib.mjs';
const SW = 13, X = 100, Y = 90, ON = 60;
// The first layer is the flood and fills everything; the drawing sits inside it at 80%.
const icon = (nm, [bg, ...art]) => comp(nm, 100, [bg, pre('art', comp(`${nm}-art`, 100, art, { w: 200, h: 200 }), { pivot: [100, 100], p: [0, 8], s: 80 })], { w: 200, h: 200 });
const ab = (a, b, { t = 0, d = 20, e = E.back, rt = 0, rd = 18, re = E.inOut } = {}) =>
  k(...(t > 0 ? [[0, a, E.hold]] : []), [t, a, e], [t + d, b, E.hold], [ON + rt, b, re], [ON + rt + rd, a, E.hold], [100, a]);
const flood = (c, x = X, y = Y, t = 12) => layer('flood', [P(el(x, y, 460), { fill: c, pivot: [x, y], s: ab(0, 100, { t, d: 24, e: E.out, rt: 4, rd: 22, re: E.inOut }) })]);
const squash = () => k([0, [100, 100], E.out], [8, [116, 82], E.soft], [18, [88, 116], E.soft], [30, [106, 95], E.soft], [42, [98, 102], E.soft], [52, [100, 100], E.hold], [ON, [100, 100], E.out], [67, [108, 91], E.soft], [80, [95, 106], E.soft], [96, [100, 100]]);
const heartAt = (x, y, z) => { const q = (a, b) => `${(x + (a - 48) * z).toFixed(1)} ${(y + (b - 48) * z).toFixed(1)}`; return `M${q(48, 78)} C${q(20, 60)} ${q(12, 44)} ${q(18, 31)} C${q(24, 18)} ${q(41, 19)} ${q(48, 32)} C${q(55, 19)} ${q(72, 18)} ${q(78, 31)} C${q(84, 44)} ${q(76, 60)} ${q(48, 78)} Z`; };
// something thrown out from the middle during the change
const throwOut = (geo, x, y, dx, dy, t, o, spin = 0) => P(geo, { ...o, pivot: [x, y], p: k([t, [0, 0], E.out], [t + 28, [dx, dy]]), r: k([t, 0, E.out], [t + 28, spin]), s: k([0, 0, E.hold], [t, 30, E.out], [t + 10, 100, E.soft], [t + 28, 0]) });
const ringOut = (c, t = 12) => layer('ring', [P(el(X, Y, 110), { stroke: c, sw: k([t, 20, E.out], [t + 24, 0]), pivot: [X, Y], s: k([t, 40, E.out], [t + 24, 165]) })], { ip: t, op: t + 24 });
const popEye = (x, y, t, c = C.ink, w = 13) => g([P(el(x, y, w, w * 1.3), { fill: c }), P(el(x + 2, y - 4, w * 0.34), { fill: C.white })], { pivot: [x, y], s: ab(0, 100, { t, d: 14, rd: 8, re: E.in }) });

export const iMenu = icon('i-menu', [
  flood(C.cobalt),
  layer('dash', [[-1, 66], [1, 90], [-1, 114]].map(([d, y], i) => P(pt(`M${X - 20 * d} ${y} L${X + 85 * d} ${y}`), { stroke: C.butter, sw: 7, trim: [k([12 + i * 2, 0, E.out], [30 + i * 2, 100]), k([8 + i * 2, 0, E.out], [24 + i * 2, 100])] })), { ip: 8, op: 36 }),
  layer('bars', [
    P(pt(`M60 ${Y} H140`), { stroke: ab(C.ink, C.butter, { t: 6, d: 6 }), sw: SW, pivot: [X, Y], p: k([0, [0, 0], E.wind], [16, [150, 0], E.hold], [ON + 6, [-150, 0], E.back], [ON + 28, [0, 0], E.hold], [100, [0, 0]]) }),
    ...[[Y - 27, 1], [Y + 27, -1]].map(([y, d]) => P(pt(`M60 ${y} H140`), { stroke: ab(C.ink, C.white, { t: 10, d: 10, e: E.out }), sw: SW, pivot: [X, y], p: k([0, [0, 0], E.out], [8, [0, -8 * d], E.soft], [22, [0, 27 * d], E.hold], [ON, [0, 27 * d], E.inOut], [80, [0, 0], E.hold], [100, [0, 0]]), r: k([8, 0, E.back], [38, 225 * d, E.hold], [ON, 225 * d, E.inOut], [84, 0]) })),
  ]),
]);

export const iHeart = icon('i-heart', [
  flood(C.pink),
  ringOut(C.white, 14),
  layer('little-hearts', [[-66, -48, 0.42], [64, -56, 0.5], [-74, 14, 0.3], [76, 10, 0.34], [4, -80, 0.36], [-40, 62, 0.26], [44, 60, 0.3]].map(([dx, dy, z], i) => throwOut(pt(heartAt(X, Y, z)), X, Y, dx, dy, 14 + (i % 3) * 2, { fill: [C.tomato, C.white, C.butter][i % 3] }, (i % 2 ? 1 : -1) * 30))),
  layer('heart', [g([
    P(pt(heartAt(X, Y, 1.5)), { fill: C.tomato, pivot: [X, Y + 4], s: ab(0, 100, { t: 10, d: 16, rd: 14 }) }),
    P(pt(heartAt(X, Y, 1.5)), { stroke: ab(C.ink, C.tomato, { t: 8, d: 10, e: E.out }), sw: SW }),
    popEye(84, 82, 24), popEye(116, 82, 26),
    P(pt('M88 97 Q100 114 112 97'), { stroke: C.ink, sw: 6, trim: [0, ab(0, 100, { t: 28, d: 12, e: E.out, rd: 8 })], o: k([0, 0, E.hold], [28, 100, E.hold], [68, 0]) }),
    g([cheeks(X, 97, 60, C.brick, 13)], { pivot: [X, 97], s: ab(0, 100, { t: 28, d: 12, rd: 8 }) }),
  ], { pivot: [X, 132], s: squash(), r: k([8, 0, E.soft], [18, -10, E.soft], [30, 8, E.soft], [42, -3, E.soft], [54, 0]) })],
    { pivot: [X, Y], p: k([8, [0, 0], E.rise], [20, [0, -16], E.fall], [32, [0, 0]]) }),
]);

const note = (x, y) => [el(x, y + 14, 15, 12), pt(`M${x + 4} ${y + 14} L${x + 4} ${y - 14} L${x + 17} ${y - 9} L${x + 17} ${y - 1} L${x + 8} ${y - 5} L${x + 8} ${y + 14} Z`)];
const dance = (seq) => ({ keys: [[0, [100, 100], E.hold], ...seq.map((v, i) => [26 + i * 6, [100, v], E.soft]), [58, [100, 100], E.hold], [100, [100, 100]]] });
export const iPlay = icon('i-play', [
  flood(C.butter),
  layer('notes', [[-62, -52, -20, 16], [66, -48, 24, 20], [58, 34, -16, 25]].map(([dx, dy, r, t], i) => throwOut(note(X, Y), X, Y, dx, dy, t, { fill: [C.tomato, C.cobalt, C.white][i] }, r))),
  layer('button', [g([
    [['M70 50 L102 70 L102 110 L70 130 Z', 'M64 54 L86 54 L86 126 L64 126 Z', [100, 58, 122, 74, 108]], ['M102 70 L138 90 L138 90 L102 110 Z', 'M114 54 L136 54 L136 126 L114 126 Z', [100, 124, 60, 116, 90]]]
      .map(([a, b, s]) => g([P(pt(ab(a, b, { t: 8, d: 16, e: E.inOut })), { fill: C.ink, stroke: C.ink, sw: 10 })], { pivot: [X, Y], s: dance(s) })),
    ...[75, 125].map((x, i) => g([P(el(x, 84, 13, 17), { fill: C.white }), P(el(x + 1.5, 85, 6, 9), { fill: C.ink })], { pivot: [x, 84], s: ab(0, 100, { t: 34 + i * 3, d: 14, rd: 5, re: E.in }) })),
  ], { pivot: [X, Y], r: k([0, 0, E.wind], [26, 360, E.hold], [ON, 360, E.inOut], [82, 0]), s: squash() })]),
]);

const ribbon = (b) => `M64 44 L136 44 L136 ${b} L100 ${b - 26} L64 ${b} Z`;
const star = (x, y, R, r) => 'M' + Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r : R; return `${(x + Math.cos(a) * q).toFixed(1)} ${(y + Math.sin(a) * q).toFixed(1)}`; }).join(' L') + ' Z';
export const iSave = icon('i-save', [
  flood(C.sky, X, 60),
  layer('sparks', [[-68, -20], [68, -30], [-60, 48], [64, 44]].map(([dx, dy], i) => throwOut(pt(star(X, Y, 12, 6)), X, Y, dx, dy, 22 + i * 2, { fill: i % 2 ? C.white : C.butter, stroke: i % 2 ? C.white : C.butter, sw: 3 }, 90))),
  layer('ribbon', [
    P(pt(k([0, ribbon(136), E.out], [9, ribbon(108), E.fall], [20, ribbon(158), E.soft], [31, ribbon(128), E.soft], [42, ribbon(140), E.soft], [52, ribbon(136), E.hold], [ON, ribbon(136), E.out], [68, ribbon(116), E.back], [88, ribbon(136), E.hold], [100, ribbon(136)])), { fill: ab(C.white, C.tomato, { t: 9, d: 10, e: E.out }), stroke: ab(C.ink, C.tomato, { t: 9, d: 10, e: E.out }), sw: SW }),
    P(pt(star(X, 82, 22, 11)), { fill: C.butter, stroke: C.butter, sw: 5, pivot: [X, 82], s: ab(0, 100, { t: 22, d: 18, rd: 10, re: E.in }), r: k([22, -140, E.out], [48, 0]) }),
  ], { pivot: [X, 44], r: k([9, 0, E.soft], [20, 9, E.soft], [32, -7, E.soft], [44, 3, E.soft], [56, 0]) }),
]);

// The arrow lands in the tray and the tray turns into a grin.
const tray = 'M50 100 C50 124 50 138 66 138 C86 138 114 138 134 138 C150 138 150 124 150 100', grin = 'M60 104 C62 120 72 132 86 137 C95 140 105 140 114 137 C128 132 138 120 140 104', bowl = 'M50 94 C48 126 62 150 82 156 C94 159 106 159 118 156 C138 150 152 126 150 94';
export const iDownload = icon('i-download', [
  flood(C.tomato, X, 130, 18),
  layer('splash', [[-58, -34], [-34, -62], [34, -62], [58, -34]].map(([dx, dy], i) => throwOut(el(X, 122, 13), X, 122, dx, dy, 19, { fill: i % 2 ? C.butter : C.white }))),
  layer('tray', [
    P(pt(k([0, tray, E.hold], [18, tray, E.out], [24, bowl, E.soft], [36, grin, E.hold], [ON, grin, E.inOut], [80, tray, E.hold], [100, tray])), { stroke: C.ink, sw: SW }),
    g([cheeks(X, 100, 124, C.brick, 20)], { pivot: [X, 100], s: ab(0, 100, { t: 30, d: 14, rd: 8 }) }),
  ], { p: k([18, [0, 0], E.out], [24, [0, 8], E.soft], [36, [0, -4], E.soft], [48, [0, 0]]) }),
  layer('arrow', [
    P(pt(k([0, 'M100 38 L100 96', E.soft], [10, 'M100 16 L100 78', E.fall], [20, 'M100 74 L100 126', E.out], [27, 'M100 135 L100 136', E.hold], [ON, 'M100 135 L100 136', E.inOut], [84, 'M100 38 L100 96', E.hold], [100, 'M100 38 L100 96'])), { stroke: C.ink, sw: k([20, SW, E.out], [27, 5, E.hold], [ON, 5, E.inOut], [84, SW]) }),
    ...[-1, 1].map((d) => { const v = (y) => `M${X + 22 * d} ${78 + y} L${X} ${100 + y}`, eye = `M${X + 26 * d} 68 L${X + 26 * d} 78`;
      return P(pt(k([0, v(0), E.soft], [10, v(-20), E.fall], [20, v(26), E.out], [30, `M${X + 34 * d} 52 L${X + 26 * d} 66`, E.soft], [40, eye, E.hold], [ON, eye, E.inOut], [84, v(0), E.hold], [100, v(0)])), { stroke: C.ink, sw: k([20, SW, E.out], [34, 18, E.hold], [ON, 18, E.inOut], [84, SW]) }); }),
    ...[-1, 1].map((d) => P(el(X + 26 * d + 3, 68, 7), { fill: C.white, pivot: [X + 26 * d + 3, 68], s: ab(0, 100, { t: 36, d: 12, rd: 5, re: E.in }) })),
  ]),
]);

// Day rolls into night.
const pill = 'M66 54 C78 54 122 54 134 54 C154 54 170 70 170 90 C170 110 154 126 134 126 C122 126 78 126 66 126 C46 126 30 110 30 90 C30 70 46 54 66 54 Z';
const cloud = (x, y, z) => [el(x, y, 40 * z, 18 * z), el(x - 7 * z, y - 7 * z, 20 * z), el(x + 8 * z, y - 5 * z, 16 * z)];
export const iToggle = icon('i-toggle', [
  flood('#4A3B8F', 64, Y, 8),
  layer('sky', [
    P(rc(X, Y, 140, 72, 36), { fill: ab(C.sky, C.ink, { t: 8, d: 18, e: E.soft }) }),
    P(cloud(136, 104, 1.1), { fill: C.white, p: ab([0, 0], [0, 50], { t: 4, d: 16, e: E.in, rt: 8, re: E.back }) }), P(cloud(108, 76, 0.7), { fill: C.white, p: ab([0, 0], [0, -46], { t: 2, d: 16, e: E.in, rt: 10, re: E.back }) }),
    ...[[56, 74, 6], [78, 104, 5], [90, 72, 4], [58, 106, 3]].map(([x, y, r], i) => P(pt(star(x, y, r * 1.5, r * 0.7)), { fill: '#FFF3C9', pivot: [x, y], s: ab(0, 100, { t: 20 + i * 4, d: 16, rd: 8 }), r: k([20, -90, E.out], [52, 0]) })),
  ], { mask: pill }),
  layer('knob', [g([
    g(Array.from({ length: 8 }, (_, i) => { const a = (i * Math.PI) / 4; return P(pt(`M${66 + Math.cos(a) * 34} ${Y + Math.sin(a) * 34} L${66 + Math.cos(a) * 41} ${Y + Math.sin(a) * 41}`), { stroke: C.butter, sw: 7 }); }), { pivot: [66, Y], s: ab(100, 40, { t: 2, d: 12, e: E.out, rt: 8, re: E.back }) }),
    P(el(66, Y, 58), { fill: ab(C.butter, '#FFF3C9', { t: 10, d: 14, e: E.soft }) }),
    ...[[56, 80, 12], [76, 98, 15], [76, 76, 8]].map(([x, y, r], i) => P(el(x, y, r), { fill: '#EBD79B', pivot: [x, y], s: ab(0, 100, { t: 18 + i * 3, d: 12, rd: 8 }) })),
  ], { pivot: [66, Y], r: ab(0, 360, { t: 4, d: 30, e: E.soft, rd: 26 }) })], { p: ab([0, 0], [68, 0], { t: 4, d: 30, e: [0.6, -0.2, 0.3, 1.25], rd: 26 }), pivot: [66, Y], s: k([4, [100, 100], E.soft], [18, [116, 88], E.soft], [32, [94, 106], E.soft], [44, [100, 100], E.hold], [ON, [100, 100], E.soft], [73, [116, 88], E.soft], [86, [94, 106], E.soft], [98, [100, 100]]) }),
]);

export const iAdd = icon('i-add', [
  flood(C.green),
  ringOut(C.butter, 16),
  layer('confetti', Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2 + 0.2, d = 78 + (i % 3) * 9; return throwOut(i % 3 ? rc(X, Y, 8, 15, 2) : el(X, Y, 11), X, Y, Math.cos(a) * d, Math.sin(a) * d, 16, { fill: [C.butter, C.pink, C.white, C.tomato][i % 4] }, 220 - i * 40); })),
  layer('coin', [
    P(el(X, Y, 104), { fill: ab('#E3DDF8', C.white, { t: 8, d: 10, e: E.out }) }),
    g([
      P(pt(ab('M100 66 L100 114', 'M128 73 L93 111', { t: 6, d: 26, e: E.inOut, rd: 24 })), { stroke: ab(C.ink, C.green, { t: 8, d: 16, e: E.soft }), sw: ab(SW, 16, { d: 24, e: E.soft }) }),
      P(pt(ab('M124 90 L76 90', 'M93 111 L74 92', { t: 6, d: 26, e: E.inOut, rd: 24 })), { stroke: ab(C.ink, C.green, { t: 8, d: 16, e: E.soft }), sw: ab(SW, 16, { d: 24, e: E.soft }) }),
    ], { pivot: [X, Y], r: ab(0, 360, { d: 36, e: [0.5, -0.25, 0.3, 1.2], rd: 30 }) }),
  ], { pivot: [X, Y], s: k([0, [100, 100], E.out], [14, [66, 66], E.back], [36, [106, 106], E.soft], [48, [100, 100], E.hold], [ON, [100, 100], E.out], [70, [76, 76], E.back], [92, [100, 100]]) }),
]);

const zed = (x, y, z) => pt(`M${x - 9 * z} ${y - 9 * z} L${x + 9 * z} ${y - 9 * z} L${x - 9 * z} ${y + 9 * z} L${x + 9 * z} ${y + 9 * z}`);
export const iEye = icon('i-eye', [
  flood(C.lilac, X, Y, 14),
  layer('eye', [
    P(pt(ab('M36 90 Q100 22 164 90 Q100 158 36 90 Z', 'M36 90 Q100 124 164 90 Q100 126 36 90 Z', { t: 6, d: 12, e: E.in, rd: 16, re: E.back })), { fill: C.white, stroke: C.ink, sw: SW }),
    g([P(el(X, Y, 48), { fill: C.cobalt }), P(el(X, Y, 25), { fill: C.ink }), P(el(X + 9, Y - 10, 11), { fill: C.white })], { pivot: [X, 104], p: k([0, [0, 0], E.out], [6, [0, 6], E.hold], [ON + 14, [0, 0], E.soft], [ON + 22, [-13, 0], E.soft], [ON + 30, [12, 0], E.soft], [ON + 38, [0, 0]]), s: k([0, [100, 100], E.hold], [6, [100, 100], E.in], [16, [104, 0], E.hold], [ON + 4, [104, 0], E.back], [ON + 18, [100, 100]]) }),
    ...[[62, 104, 53, 121], [87, 110, 84, 130], [113, 110, 116, 130], [138, 104, 147, 121]].map(([a, b, c, d], i) => P(pt(`M${a} ${b} L${c} ${d}`), { stroke: C.ink, sw: 11, trim: [0, ab(0, 100, { t: 17 + i * 2, d: 12, rd: 6, re: E.out })], o: k([0, 0, E.hold], [17 + i * 2, 100, E.hold], [ON + 6, 0]) })),
  ], { pivot: [X, Y], p: ab([0, 0], [0, 8], { t: 8, d: 16 }), s: k([0, [100, 100], E.out], [16, [108, 88], E.soft], [28, [97, 103], E.soft], [40, [100, 100]]) }),
  layer('zzz', [[116, 66, 0.55, 24], [136, 46, 0.8, 31], [164, 24, 1.05, 38]].map(([x, y, z, t]) => P(zed(x, y, z), { stroke: C.white, sw: 7, pivot: [x, y], s: ab(0, 100, { t, d: 18, rd: 6, re: E.in }), p: ab([-14, 18], [0, 0], { t, d: 20, e: E.out, rd: 6 }), r: ab(-30, 8, { t, d: 20 }) }))),
]);
