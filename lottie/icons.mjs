// Click icons. Frames 0-30 play the change, 30-60 play it back.
import { C, E, k, el, rc, pt, P, g, layer, comp } from './lib.mjs';
const SW = 7, ink = { stroke: C.ink, sw: SW };
const icon = (nm, items) => comp(nm, 60, [layer(nm, items)], { w: 96, h: 96 });
// a → b by frame `d`, back again after 30
const ab = (a, b, { t = 0, d = 18, e = E.back, back = E.inOut } = {}) => k([0, a, E.hold], [t, a, e], [t + d, b, E.hold], [30, b, back], [48, a, E.hold], [60, a]);
const bump = (amt = 118) => k([0, 100, E.out], [7, 200 - amt, E.back], [24, 100, E.hold], [30, 100, E.out], [37, 200 - amt, E.back], [54, 100, E.hold], [60, 100]);
const burst = (r0, r1, col) => Array.from({ length: 8 }, (_, i) => {
  const a = (i / 8) * Math.PI * 2 + 0.39, x = Math.cos(a), y = Math.sin(a);
  return P(pt(`M${48 + x * r0} ${48 + y * r0} L${48 + x * r1} ${48 + y * r1}`), { stroke: col[i % col.length], sw: 5, trim: [k([10, 0, E.out], [28, 100]), k([6, 0, E.out], [20, 100])], o: k([0, 0, E.hold], [7, 100, E.hold], [28, 0]) });
});
const heart = 'M48 78 C20 60 12 44 18 31 C24 18 41 19 48 32 C55 19 72 18 78 31 C84 44 76 60 48 78 Z';

export const iMenu = icon('i-menu', [
  P(pt('M22 48 H74'), { ...ink, pivot: [48, 48], s: ab([100, 100], [0, 100], { d: 10, e: E.out }) }),
  P(pt('M22 30 H74'), { ...ink, pivot: [48, 30], p: ab([0, 0], [0, 18]), r: ab(0, 45, { t: 3 }) }),
  P(pt('M22 66 H74'), { ...ink, pivot: [48, 66], p: ab([0, 0], [0, -18]), r: ab(0, -45, { t: 3 }) }),
]);
export const iHeart = icon('i-heart', [
  ...burst(36, 47, [C.tomato, C.butter, C.cobalt]),
  g([P(pt(heart), { fill: C.tomato, pivot: [48, 50], s: ab(0, 100, { t: 3, d: 14 }) }), P(pt(heart), { stroke: ab(C.ink, C.tomato, { d: 8, e: E.out }), sw: SW })], { pivot: [48, 52], s: bump(128) }),
]);
export const iPlay = icon('i-play', [g([
  P(pt(ab('M34 24 L52 35 L52 61 L34 72 Z', 'M28 24 L42 24 L42 72 L28 72 Z', { e: E.inOut })), { fill: C.ink, stroke: C.ink, sw: 6 }),
  P(pt(ab('M52 35 L73 48 L73 48 L52 61 Z', 'M56 24 L70 24 L70 72 L56 72 Z', { e: E.inOut })), { fill: C.ink, stroke: C.ink, sw: 6 }),
], { pivot: [48, 48], s: bump(112) })]);
export const iSave = icon('i-save', [g([
  P(pt('M28 20 H68 V76 L48 61 L28 76 Z'), { fill: C.butter, pivot: [48, 20], s: ab([100, 0], [100, 100], { e: E.out }) }),
  P(pt('M28 20 H68 V76 L48 61 L28 76 Z'), ink),
], { pivot: [48, 20], s: k([0, [100, 100], E.out], [8, [92, 116], E.back], [26, [100, 100], E.hold], [30, [100, 100], E.out], [38, [104, 92], E.back], [54, [100, 100]]) })]);
export const iDownload = icon('i-download', [
  P(pt(k([0, 'M22 58 V74 H74 V58', E.hold], [14, 'M22 58 V74 H74 V58', E.out], [19, 'M22 58 V74 C34 84 62 84 74 74 V58'.replace('74 C', '74 C'), E.back], [32, 'M22 58 V74 C34 74 62 74 74 74 V58', E.hold], [60, 'M22 58 V74 C34 74 62 74 74 74 V58'])), ink),
  g([P(pt('M48 18 V54'), ink), P(pt('M33 41 L48 56 L63 41'), ink)], { p: k([0, [0, 0], E.wind], [14, [0, 8], E.back], [30, [0, 0], E.wind], [44, [0, 8], E.back], [60, [0, 0]]) }),
].map((x) => x));
export const iToggle = icon('i-toggle', [
  P(rc(48, 48, 72, 40, 20), { fill: ab(C.lilac, C.green, { e: E.out, back: E.out }) }),
  P(pt(k([0, 'M32 36 C39 36 44 41 44 48 C44 55 39 60 32 60 C25 60 20 55 20 48 C20 41 25 36 32 36 Z', E.inOut], [9, 'M48 36 C55 36 76 41 76 48 C76 55 55 60 48 60 C41 60 20 55 20 48 C20 41 41 36 48 36 Z', E.inOut], [18, 'M64 36 C71 36 76 41 76 48 C76 55 71 60 64 60 C57 60 52 55 52 48 C52 41 57 36 64 36 Z', E.hold], [30, 'M64 36 C71 36 76 41 76 48 C76 55 71 60 64 60 C57 60 52 55 52 48 C52 41 57 36 64 36 Z', E.inOut], [39, 'M48 36 C55 36 76 41 76 48 C76 55 55 60 48 60 C41 60 20 55 20 48 C20 41 41 36 48 36 Z', E.inOut], [48, 'M32 36 C39 36 44 41 44 48 C44 55 39 60 32 60 C25 60 20 55 20 48 C20 41 25 36 32 36 Z'])), { fill: C.white }),
]);
export const iAdd = icon('i-add', [
  P(el(48, 48, 66), { fill: ab(C.mist, C.green, { e: E.out, back: E.out }), pivot: [48, 48], s: bump(122) }),
  g([P(pt(ab('M48 32 L48 48 L48 64', 'M34 49 L44 59 L63 39', { e: E.inOut })), { stroke: ab(C.ink, C.white, { e: E.out }), sw: SW }), P(pt('M32 48 H64'), { stroke: C.ink, sw: SW, pivot: [48, 48], s: ab([100, 100], [0, 100], { d: 9, e: E.out }), o: ab(100, 0, { t: 8, d: 1 }) })], {}),
]);
export const iEye = icon('i-eye', [
  P(pt(ab('M14 48 Q48 10 82 48 Q48 86 14 48 Z', 'M14 48 Q48 64 82 48 Q48 66 14 48 Z', { e: E.inOut })), ink),
  P(el(48, 48, 22), { fill: C.ink, pivot: [48, 52], s: ab([100, 100], [100, 0], { d: 12, e: E.in }) }),
  ...[[27, 57, 21, 67], [48, 61, 48, 73], [69, 57, 75, 67]].map(([a, b, c, d], i) => P(pt(`M${a} ${b} L${c} ${d}`), { ...ink, trim: [0, ab(0, 100, { t: 10 + i * 2, d: 8, e: E.out, back: E.out })], o: k([0, 0, E.hold], [10 + i * 2, 100, E.hold], [44, 0]) })),
]);
