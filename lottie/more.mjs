import { C, E, k, el, rc, pt, g, P, layer, pre, comp, wave, eyes, smile, cheeks, confetti, mul } from './lib.mjs';
import { hello } from './scenes.mjs';

const shadow = (x, y, w, s = 100) => P(el(x, y, w, w * 0.13), { fill: C.ink, o: 14, pivot: [x, y], s });
const at = (items, x, y, s = 100, t = {}) => g([g(items, { pivot: [200, 180], p: [x - 200, y - 180], s })], t);
const line = (d, c, sw, t = {}) => P(pt(d), { stroke: c, sw, ...t });
// The house character's body, centred on 200,180
const key = ({ look, blinks, mouth = 'open' } = {}) => [
  P(rc(200, 180, 152, 152, 30), { fill: C.tomato, pivot: [200, 180], r: 45 }),
  P(pt('M200 82 C206 78 214 80 220 86 L288 154 C294 160 296 166 290 170 C262 140 226 112 200 82 Z'), { fill: '#FF7A5C' }),
  cheeks(200, 204, 104, C.brick, 24), eyes(200, 178, 58, 22, { blinks, look }),
  mouth === 'open' ? P(pt('M180 204 Q200 212 220 204 Q218 236 200 236 Q182 236 180 204 Z'), { fill: C.ink }) : smile(200, 208, 30, 9),
];
// Something that slides past forever: `items` drawn twice, `w` apart.
const slide = (op, w, items, dir = -1) => g([items, g([items], { p: [-dir * w, 0] })], { p: k([0, [0, 0], E.lin], [op, [dir * w, 0]]) });
const cloud = (x, y, s, c = C.white) => g([P(el(x, y, 150 * s, 60 * s), { fill: c }), P(el(x - 24 * s, y - 26 * s, 76 * s), { fill: c }), P(el(x + 30 * s, y - 16 * s, 56 * s), { fill: c })]);
const twinkle = (op, n, w, h, seed, c = '#FFF3C9') => { const r = mul(seed); return Array.from({ length: n }, () => { const x = r() * w, y = r() * h, z = 4 + r() * 6; return P(el(x, y, z), { fill: c, pivot: [x, y], s: wave(op, op / 2, 75, 40, r()) }); }); };
// Rise forever from y0 by h, one of n in turn
const rising = (op, n, make) => Array.from({ length: n }, (_, i) => { const t = (i / n) * op; return [-op, 0].map((o) => make(i, t + o)); });
const W = 1200, H = 640, wide = { w: W, h: H };
const bg = (c) => layer('background', [P(rc(W / 2, H / 2, W, H), { fill: c })]);

// ================================================================ big scenes
export const night = (() => {
  const op = 240;
  const tap = (ph) => wave(op, 20, [0, -4], [0, 7], ph);
  const book = (x, h, c, w = 26, r = 0) => P(rc(x, 236 - h / 2, w, h, 4), { fill: c, pivot: [x, 236], r });
  return comp('scene-work', op, [
    bg('#4A3B8F'),
    layer('wall', [P(pt('M0 0 H1200 V330 C900 380 400 300 0 372 Z'), { fill: '#5647A0' })]),
    layer('window', [P(rc(250, 210, 270, 290, 26), { fill: C.lilac }), P(rc(250, 210, 238, 258, 14), { fill: C.ink }), twinkle(op, 16, 220, 180, 4).map((s) => g([s], { p: [140, 92] })), P(el(300, 160, 72), { fill: '#FFF3C9' }), P(el(284, 148, 14), { fill: '#EBD79B' }), P(el(314, 172, 20), { fill: '#EBD79B' }),
      P(pt('M131 300 V276 H160 V250 H196 V290 H226 V236 H262 V280 H300 V258 H336 V296 H369 V325 Q369 339 355 339 H145 Q131 339 131 325 Z'), { fill: '#3A2D78' }), ...[[172, 268], [240, 254], [312, 276], [244, 276]].map(([x, y], i) => P(rc(x, y, 10, 13, 2), { fill: C.butter, o: wave(op, 240, 70, 30, i / 4) })),
      line('M250 86 V334', C.lilac, 12), line('M136 206 H364', C.lilac, 12), P(rc(250, 362, 300, 22, 8), { fill: C.white })], { pivot: [250, 210], p: [28, 36], s: 80 }),
    layer('shelf', [book(880, 84, C.tomato), book(910, 100, C.butter, 30), book(942, 72, C.green), book(974, 92, C.pink, 24, 14), P(rc(960, 246, 260, 18, 8), { fill: C.lilac }),
      g([P(pt('M1056 186 C1036 150 1046 118 1060 106 C1072 128 1072 160 1060 188 Z'), { fill: C.green }), P(pt('M1060 188 C1072 160 1096 148 1112 150 C1106 176 1084 192 1062 194 Z'), { fill: '#17BC8A' }), P(pt('M1056 190 C1040 172 1018 166 1006 172 C1014 190 1034 198 1056 196 Z'), { fill: C.forest })], { pivot: [1058, 194], r: wave(op, 120, 0, 4) }), P(pt('M1030 190 H1088 L1080 237 H1038 Z'), { fill: C.white })]),
    layer('lamp-light', [P(pt('M960 316 L1056 316 L1180 500 H790 Z'), { fill: C.butter, o: 24 })]),
    layer('mascot', [at(key({ look: k([0, [-7, 8], E.inOut], [50, [7, 8], E.hold], [60, [7, 8], E.out], [68, [-7, 10], E.inOut], [118, [7, 10], E.out], [128, [0, -4], E.hold], [172, [0, -4], E.out], [184, [-7, 8], E.hold], [240, [-7, 8]]), blinks: [58, 126, 180], mouth: 'smile' }), 560, 292, 138, { pivot: [560, 440], r: wave(op, 80, 0, 1.6), s: wave(op, 40, [100, 100], [-1, 1.2]) }),
      line('M470 330 C420 370 410 420 424 452', C.ink, 17), line('M650 330 C700 370 712 420 698 452', C.ink, 17)]),
    layer('desk', [P(rc(600, 500, 1080, 34, 14), { fill: C.tomato }), P(rc(600, 580, 1000, 130, 0), { fill: '#3A2D78' }), P(rc(600, 522, 1040, 14, 0), { fill: C.brick }), P(rc(130, 590, 40, 130, 0), { fill: C.brick }), P(rc(1070, 590, 40, 130, 0), { fill: C.brick })]),
    layer('laptop', [P(rc(560, 478, 330, 16, 8), { fill: C.white }), P(rc(560, 408, 262, 134, 16), { fill: C.lilac }), P(pt('M560 436 C530 414 534 388 548 388 C556 388 560 396 560 400 C560 396 564 388 572 388 C586 388 590 414 560 436 Z'), { fill: C.white, pivot: [560, 410], s: wave(op, 60, 100, 8) }),
      P(el(424, 464, 40, 34), { fill: C.butter, p: tap(0) }), P(el(698, 464, 40, 34), { fill: C.butter, p: tap(0.5) })]),
    layer('ideas', rising(op, 4, (i, t) => P(i % 2 ? el(560, 360, 26) : pt('M560 344 L565 356 L578 357 L568 366 L571 378 L560 371 L549 378 L552 366 L542 357 L555 356 Z'), { fill: [C.butter, C.pink, C.sky, C.white][i], pivot: [560, 360], p: k([t, [(i - 1.5) * 50, 0], E.out], [t + 130, [(i - 1.5) * 150, -250]]), s: k([t - 1, 0, E.hold], [t, 0, E.back], [t + 26, 100, E.hold], [t + 96, 100, E.in], [t + 130, 0]), r: k([t, 0, E.lin], [t + 130, i % 2 ? 60 : -90]) }))),
    layer('mug', [line('M320 430 Q352 430 350 452 Q348 470 316 468', C.pink, 12), P(pt('M250 416 H322 V464 Q322 486 300 486 H272 Q250 486 250 464 Z'), { fill: C.pink }), P(el(286, 417, 72, 16), { fill: C.brick }),
      ...[0, 1].map((i) => line(`M${274 + i * 24} 400 C${262 + i * 24} 380 ${288 + i * 24} 366 ${274 + i * 24} 340`, C.white, 9, { trim: [k([i * 40, 0, E.soft], [i * 40 + 80, 60, E.soft], [i * 40 + 120, 100, E.hold], [240, 100]), k([i * 40, 0, E.soft], [i * 40 + 70, 100, E.hold], [240, 100])], o: 60 }))]),
    layer('cat', [line('M944 480 C980 520 960 560 990 590', C.ink, 19, { pivot: [944, 480], r: wave(op, 120, 0, 9) }), P(pt('M770 486 C762 430 800 410 850 412 C920 414 960 440 960 486 Z'), { fill: C.ink, pivot: [860, 486], s: wave(op, 120, [100, 100], [0.8, 3]) }),
      g([P(pt('M764 420 L758 380 L786 396 H822 L848 380 L844 424 C846 456 828 472 804 472 C780 472 762 456 764 420 Z'), { fill: C.ink }), line('M776 432 Q786 440 796 432', C.butter, 6), line('M812 432 Q822 440 832 432', C.butter, 6), P(el(804, 444, 11, 8), { fill: C.pink })], { pivot: [804, 470], r: wave(op, 120, -2, 2), p: wave(op, 120, [0, 0], [0, 2]) })]),
    layer('lamp', [line('M1008 484 V400 L960 340', C.white, 13), P(rc(1008, 484, 100, 14, 7), { fill: C.white }), P(el(1008, 400, 24), { fill: C.butter }), P(pt('M1056 316 L960 316 Q966 262 1008 262 Q1050 262 1056 316 Z'), { fill: C.butter, pivot: [1008, 316] })]),
  ], wide);
})();

export const deep = (() => {
  const op = 240, r = mul(11);
  const fish = (x, y, s, c, c2, w, d) => g([g([P(pt(`M${x - 40} ${y} L${x - 74} ${y - 26} L${x - 74} ${y + 26} Z`), { fill: c2, pivot: [x - 40, y], s: wave(op, 30, [100, 100], [22, 0]) }), P(el(x, y, 100, 62), { fill: c }), P(pt(`M${x - 6} ${y - 30} Q${x + 8} ${y} ${x - 6} ${y + 30}`), { stroke: c2, sw: 9 }), P(el(x + 26, y - 6, 15), { fill: C.white }), P(el(x + 29, y - 6, 8), { fill: C.ink })], { pivot: [x, y], s: [s * d, s] })], { p: wave(op, 80, [0, 0], [0, 9], w) });
  const swim = (y, s, c, c2, dir, ph) => { const w = 1500; return [0, 1].map((n) => g([fish(0, y, s, c, c2, ph, dir)], { p: k([0, [dir > 0 ? -150 + (ph - n) * w : 1350 - (ph - n) * w, 0], E.lin], [op, [dir > 0 ? -150 + (ph - n + 1) * w : 1350 - (ph - n + 1) * w, 0]]) })); };
  const weed = (x, h, c, ph) => { const d = (a) => `M${x} 660 C${x + a} ${660 - h * 0.3} ${x - a} ${660 - h * 0.65} ${x + a * 1.5} ${660 - h}`; const ks = []; for (let i = 0; i <= 4; i++) ks.push([i * 60, d((i % 2 ? 1 : -1) * 24 * (ph ? 1 : -1)), E.soft]); return P(pt(k(...ks)), { stroke: c, sw: 22 }); };
  return comp('scene-explore', op, [
    bg('#4A7BFF'),
    layer('light', [[120, 0], [380, 0.3], [640, 0.6], [930, 0.8]].map(([x, ph]) => P(pt(`M${x} -10 H${x + 90} L${x - 40} 660 H${x - 260} Z`), { fill: '#8FB4FF', o: wave(op, 240, 28, 16, ph) }))),
    layer('deep', [P(pt('M0 300 C260 250 420 360 700 310 C930 270 1050 330 1200 300 V650 H0 Z'), { fill: '#3560F5' }), P(pt('M0 450 C240 400 480 490 760 440 C960 404 1100 460 1200 430 V650 H0 Z'), { fill: C.cobalt })]),
    layer('far-fish', [swim(120, 44, C.pink, C.rose, -1, 0.2), swim(170, 34, C.butter, C.gold, -1, 0.34), swim(90, 34, C.pink, C.rose, -1, 0.42), swim(420, 52, C.sky, '#6FB6F0', 1, 0.7)]),
    layer('sand', [P(pt('M0 570 C200 530 420 600 640 566 C860 534 1020 590 1200 552 V650 H0 Z'), { fill: C.navy }), P(el(300, 640, 520, 90), { fill: '#152690' }), P(el(960, 650, 600, 110), { fill: '#152690' })]),
    layer('weeds', [weed(90, 230, C.green, 0), weed(140, 160, '#17BC8A', 1), weed(196, 270, C.forest, 1), weed(1060, 250, C.green, 1), weed(1114, 180, '#17BC8A', 0), weed(1160, 300, C.forest, 0)]),
    layer('coral', [line('M880 640 V570 M880 610 L850 580', C.rose, 24), ...[['M880 640 V560'], ['M880 616 Q840 612 842 570'], ['M880 606 Q922 602 920 552']].map(([d]) => line(d, C.rose, 24)), P(el(360, 604, 66, 46), { fill: C.tomato }), P(pt('M322 604 Q360 560 398 604'), { stroke: C.brick, sw: 8 })]),
    layer('beam', [P(pt('M842 330 L1210 210 V500 L842 366 Z'), { fill: C.butter, o: wave(op, 120, 30, 6) })], { p: wave(op, 120, [0, 0], [0, 13]) }),
    layer('submarine', [
      g([P(el(326, 340, 26, 118), { fill: C.gold, pivot: [326, 340], s: { keys: Array.from({ length: 41 }, (_, i) => [i * 6, [100, i % 2 ? 24 : 100], E.soft]) } }), P(rc(352, 340, 50, 24, 8), { fill: C.ink })]),
      P(pt('M392 290 L340 236 H420 L470 280 Z'), { fill: C.gold }), P(pt('M392 390 L340 444 H420 L470 400 Z'), { fill: C.gold }),
      line('M640 210 V140 H690', C.ink, 17), P(rc(700, 140, 24, 42, 8), { fill: C.sky }), P(rc(620, 214, 150, 70, 20), { fill: C.gold }), P(rc(620, 186, 170, 18, 9), { fill: C.ink }),
      P(el(604, 340, 500, 246), { fill: C.butter }), P(pt('M364 366 C400 470 520 463 604 463 C700 463 830 440 852 352 C780 420 480 420 364 366 Z'), { fill: C.gold }),
      P(el(848, 346, 34, 62), { fill: C.white }), ...[430, 470].map((x) => P(el(x, 340, 17), { fill: C.gold })),
      P(el(620, 330, 190), { fill: C.ink }), P(el(620, 330, 160), { fill: C.sky }),
    ], { pivot: [600, 340], p: wave(op, 120, [0, 0], [0, 13]), r: wave(op, 240, 0, 2.4) }),
    layer('captain', [at(key({ look: k([0, [8, 0], E.inOut], [70, [8, 0], E.out], [84, [-8, -4], E.hold], [140, [-8, -4], E.out], [156, [8, 6], E.hold], [224, [8, 6], E.out], [240, [8, 0]]), blinks: [76, 148, 210] }), 620, 340, 70)], { pivot: [600, 340], p: wave(op, 120, [0, 0], [0, 13]), r: wave(op, 240, 0, 2.4), mask: 'M620 252 C665 252 698 287 698 330 C698 373 665 408 620 408 C577 408 542 373 542 330 C542 287 577 252 620 252 Z' }),
    layer('glass', [line('M566 300 Q578 276 602 268', C.white, 11)], { pivot: [600, 340], p: wave(op, 120, [0, 0], [0, 13]), r: wave(op, 240, 0, 2.4) }),
    layer('bubbles', rising(op, 14, (i, t) => { const x = i % 3 ? 326 - r() * 80 : 60 + r() * 1080, y = i % 3 ? 350 : 640, z = 14 + r() * 26; return P(el(x, y, z), { stroke: C.white, sw: 5, o: 75, pivot: [x, y], p: k([t, [0, 0], E.rise], [t + 150, [(r() - 0.6) * 130, -y - 40]]), s: k([t, 0, E.out], [t + 24, 100, E.hold], [t + 150, 100]) }); })),
    layer('near-fish', [swim(520, 84, C.tomato, C.brick, 1, 0.1), swim(560, 66, C.pink, C.rose, 1, 0.24)]),
  ], wide);
})();

export const summit = (() => {
  const op = 288, flag = [];
  for (let i = 0; i <= 12; i++) { const s = i % 2 ? 1 : -1; flag.push([i * 24, `M846 92 C880 ${92 - 20 * s} 916 ${92 + 20 * s} 960 ${92 - 8 * s} L936 ${128 + 4 * s} L960 ${164 - 8 * s} C916 ${164 + 20 * s} 880 ${164 - 20 * s} 846 164 Z`, E.soft]); }
  const peak = (x, y, w, h, c, d, snow) => g([P(pt(`M${x - w} ${y + h} L${x} ${y} L${x + w} ${y + h} Z`), { fill: c, stroke: c, sw: 16 }), P(pt(`M${x} ${y} L${x + w} ${y + h} H${x + w * 0.1} L${x + w * 0.16} ${y + h * 0.42} L${x - w * 0.03} ${y + h * 0.3} Z`), { fill: d }), ...(snow ? [P(pt(`M${x} ${y} L${x + w * 0.3} ${y + h * 0.3} L${x + w * 0.16} ${y + h * 0.25} L${x + w * 0.06} ${y + h * 0.38} L${x - w * 0.07} ${y + h * 0.26} L${x - w * 0.2} ${y + h * 0.36} L${x - w * 0.29} ${y + h * 0.29} Z`), { fill: C.white, stroke: C.white, sw: 14 })] : [])]);
  const bird = (x, y, ph) => { const d = (a) => `M${x - 26} ${y - a} Q${x - 10} ${y - 12} ${x} ${y} Q${x + 10} ${y - 12} ${x + 26} ${y - a}`; const ks = []; for (let i = 0; i <= 24; i++) ks.push([i * 12, d((i + ph) % 2 ? 20 : -10), E.soft]); return P(pt(k(...ks)), { stroke: C.ink, sw: 7 }); };
  const at2 = (st) => pre('hiker', hello, { pivot: [200, 332], p: [500, -46], s: 74, st, ip: st, op: st + 144 });
  return comp('scene-summit', op, [
    bg('#FFD3C2'),
    layer('sun', [g(Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2, b = a + Math.PI / 12, f = (q) => `${270 + Math.cos(q) * 1300} ${210 + Math.sin(q) * 1300}`; return P(pt(`M270 210 L${f(a)} L${f(b)} Z`), { fill: '#FFE0C9' }); }), { pivot: [270, 210], r: k([0, 0, E.lin], [op, 30]) }), P(el(270, 210, 190), { fill: '#FFE3A0' }), P(el(270, 210, 140), { fill: C.butter })]),
    layer('birds', [slide(op, 1500, [bird(140, 150, 0), bird(210, 190, 1), bird(80, 200, 1), bird(860, 90, 0), bird(930, 120, 1)], 1)]),
    layer('far-peaks', [peak(170, 330, 290, 330, C.pink, C.rose, true), peak(1010, 290, 330, 380, C.pink, C.rose, true)]),
    layer('far-clouds', [slide(op, 1400, [cloud(150, 430, 1.3), cloud(560, 390, 0.9), cloud(980, 440, 1.5), cloud(1310, 400, 1)])]),
    layer('mid-peaks', [peak(420, 370, 330, 300, '#8F6FE0', '#7657CC', true), peak(1130, 420, 260, 260, '#8F6FE0', '#7657CC', true)]),
    layer('summit', [peak(700, 280, 440, 400, '#4A3B8F', '#3A2D78', true), line('M420 640 C520 600 600 590 580 540 C560 500 660 480 680 430', C.butter, 9, { trim: [0, k([0, 0, E.inOut], [120, 100, E.hold], [262, 100, E.in], [288, 0])] })]),
    layer('flag', [line('M842 262 V78', C.ink, 13), P(pt(k(...flag)), { fill: C.cobalt }), P(pt('M890 116 L896 126 L908 128 L899 136 L901 148 L890 142 L879 148 L881 136 L872 128 L884 126 Z'), { fill: C.butter, stroke: C.butter, sw: 4 }), P(el(842, 76, 20), { fill: C.butter })], { p: [-54, 88] }),
    at2(0), at2(144),
    layer('confetti', confetti(700, 144, 26, 124, { spread: 300, life: 110, seed: 9 })),
    layer('near-clouds', [slide(op, 1500, [cloud(60, 610, 2.3), cloud(420, 640, 1.8), cloud(820, 624, 2.4), cloud(1220, 640, 1.9)])]),
  ], wide);
})();

export const offline = (() => {
  const op = 240, r = mul(33);
  const pine = (x, y, h, c, ph) => g([line(`M${x} ${y} V${y - h * 0.3}`, C.ink, h * 0.07), ...[0, 1, 2].map((i) => P(pt(`M${x - h * (0.32 - i * 0.07)} ${y - h * (0.18 + i * 0.24)} L${x} ${y - h * (0.6 + i * 0.22)} L${x + h * (0.32 - i * 0.07)} ${y - h * (0.18 + i * 0.24)} Z`), { fill: c, stroke: c, sw: 10 }))], { pivot: [x, y], r: wave(op, 120, 0, 1.3, ph) });
  const flame = (w, h, c, ph) => { const f = (a, b) => `M${600 - w} 520 C${600 - w * 1.4} ${520 - h * 0.5} ${600 - w * 0.4 + a} ${520 - h * 0.6} ${600 + a} ${520 - h * b} C${600 + w * 0.5 + a * 0.4} ${520 - h * 0.62} ${600 + w * 1.4} ${520 - h * 0.45} ${600 + w} 520 C${600 + w * 0.5} 540 ${600 - w * 0.5} 540 ${600 - w} 520 Z`; const ks = []; for (let i = 0; i <= 16; i++) ks.push([i * 15, f([-16, 12, -6, 18][(i + ph) % 4], [1, 1.14, 0.92, 1.08][(i + ph) % 4]), E.soft]); return P(pt(k(...ks)), { fill: c }); };
  const arc = (R) => Array.from({ length: Math.round(R / 13) }, (_, i) => { const n = Math.round(R / 13), q = -Math.PI * 0.75 + (i / (n - 1)) * Math.PI * 0.5, x = 600 + Math.cos(q) * R, y = 254 + Math.sin(q) * R; return P(el(x, y, 11), { fill: '#FFF3C9', pivot: [x, y], s: wave(op, 120, 80, 38, i / n + R / 300) }); });
  return comp('scene-offline', op, [
    bg('#2B1F5C'),
    layer('stars', twinkle(op, 50, 1200, 380, 17)),
    layer('wifi-stars', [arc(56), arc(104), arc(152), P(el(600, 252, 20), { fill: '#FFF3C9', pivot: [600, 252], s: wave(op, 120, 100, 20) }), line('M508 112 L692 282', C.tomato, 10, { trim: [0, k([20, 0, E.inOut], [60, 100, E.hold], [200, 100, E.in], [226, 0])] })]),
    layer('moon', [P(el(1010, 120, 116), { fill: '#FFF3C9' }), P(el(984, 100, 22), { fill: '#EBD79B' }), P(el(1034, 138, 30), { fill: '#EBD79B' })]),
    layer('hills', [P(pt('M0 430 C200 350 380 440 620 400 C860 360 1000 420 1200 370 V650 H0 Z'), { fill: '#3D2F80' })]),
    layer('far-trees', [[60, 300], [170, 230], [1130, 320], [1020, 240], [430, 190], [800, 200]].map(([x, h], i) => pine(x, 480, h, '#4F3F9E', i / 6))),
    layer('ground', [P(pt('M0 500 C300 450 900 450 1200 500 V650 H0 Z'), { fill: '#19523F' }), P(el(600, 560, 640, 130), { fill: '#C98A2B', o: wave(op, 60, 34, 7) })]),
    layer('trees', [pine(250, 540, 330, C.forest, 0.2), pine(1100, 548, 390, C.forest, 0.7), pine(56, 580, 420, '#0A6650', 0.5)]),
    layer('tent', [P(pt('M680 536 L850 288 L1040 536 Z'), { fill: C.brick, stroke: C.brick, sw: 12 }), P(pt('M680 536 L850 288 L930 536 Z'), { fill: C.tomato, stroke: C.tomato, sw: 12 }), P(pt('M762 540 L842 372 L884 540 Z'), { fill: C.butter, o: wave(op, 60, 90, 10) }), P(pt('M842 372 L820 540 H884 Z'), { fill: C.gold }), line('M850 288 L838 262', C.ink, 9), line('M1040 536 L1078 552', C.white, 5)]),
    layer('mascot', [line('M356 470 L340 540 H366', C.ink, 15), line('M416 470 L424 540 H450', C.ink, 15), P(rc(390, 520, 210, 46, 23), { fill: '#8A4B2A' }), P(el(490, 520, 34, 46), { fill: C.gold }), P(el(490, 520, 16, 24), { fill: '#8A4B2A' }),
      at(key({ look: wave(op, 240, [6, 3], [2, 2]), blinks: [50, 130, 142], mouth: 'smile' }), 384, 408, 96, { pivot: [384, 500], s: wave(op, 120, [100, 100], [-1.2, 1.6]), r: wave(op, 240, 0, 2) }),
      g([line('M452 420 Q488 452 506 432', C.ink, 14), line('M490 442 L584 408', C.gold, 8), P(rc(586, 406, 34, 28, 9), { fill: k([0, C.white, E.soft], [170, '#F3C98B', E.hold], [214, '#F3C98B', E.out], [240, C.white]), pivot: [586, 406], r: -20 }), P(el(508, 434, 26), { fill: C.butter })], { pivot: [452, 420], r: k([0, 0, E.soft], [80, 5, E.soft], [170, -3, E.out], [192, -30, E.hold], [212, -30, E.soft], [240, 0]) })]),
    layer('fire', [line('M548 544 L652 520', '#8A4B2A', 22), line('M548 520 L652 544', '#6E3A1F', 22), flame(50, 130, C.tomato, 0), flame(34, 88, C.butter, 1), flame(18, 48, C.white, 2)]),
    layer('sparks', rising(op, 12, (i, t) => { const dx = (r() - 0.5) * 170; return P(el(600, 440, 7 + r() * 7), { fill: i % 2 ? C.butter : C.tomato, pivot: [600, 440], p: k([t, [0, 20], E.rise], [t + 110, [dx, -270]]), s: k([t, 100, E.in], [t + 110, 0]), o: k([t - 1, 0, E.hold], [t, 100, E.hold], [t + 110, 0]) }); })),
    layer('grass', Array.from({ length: 16 }, (_, i) => { const x = 40 + i * 76 + r() * 30; return P(pt(`M${x - 12} 650 L${x - 18} 602 L${x} 640 L${x + 6} 590 L${x + 14} 650 Z`), { fill: '#0A3D30', pivot: [x, 650], r: wave(op, 120, 0, 5, i / 7) }); })),
  ], wide);
})();

// ================================================================ characters
const hit = (ts, a = 12) => { const ks = [[0, [100, 100], E.hold]]; for (const t of ts) ks.push([t, [100, 100], E.out], [t + 5, [100 + a, 100 - a], E.soft], [t + 13, [100 - a * 0.5, 100 + a * 0.5], E.soft], [t + 21, [100, 100], E.hold]); return { keys: ks }; };

export const coffee = (() => {
  const op = 200, t0 = 60;
  return comp('break', op, [
    layer('shadow', [shadow(196, 352, 250)]),
    layer('saucer', [P(el(190, 338, 260, 38), { fill: C.lilac }), P(el(190, 332, 190, 20), { fill: '#A994F0' })]),
    layer('steam', [148, 190, 232].map((x, i) => line(`M${x} 138 C${x - 26} 112 ${x + 26} 92 ${x} 62 C${x - 16} 44 ${x + 6} 30 ${x + 4} 18`, C.white, 13, { trim: [k([i * 22 - 60, 0, E.soft], [i * 22 + 70, 100, E.hold], [i * 22 + 71, 0, E.hold], [i * 22 + 80, 0, E.soft], [i * 22 + 170, 100]), k([i * 22 - 90, 0, E.soft], [i * 22 + 10, 100, E.hold], [i * 22 + 71, 0, E.soft], [i * 22 + 130, 100])] }))),
    layer('cup', [line('M286 192 C348 184 350 268 274 272', C.tomato, 21), P(pt('M92 160 H288 V240 C288 300 256 330 220 330 H160 C124 330 92 300 92 240 Z'), { fill: C.tomato }), P(pt('M254 160 H288 V240 C288 300 256 330 220 330 H200 C246 316 260 240 254 160 Z'), { fill: C.brick }), P(el(190, 160, 196, 44), { fill: C.white }), P(el(190, 163, 164, 30), { fill: '#7A3E22' }),
      cheeks(178, 250, 112, C.brick, 24), g([eyes(178, 226, 62, 20, { blinks: [110, 122], look: k([0, [0, -8], E.hold], [t0 + 6, [0, -8], E.out], [t0 + 26, [0, 2], E.hold], [170, [0, 2], E.soft], [200, [0, -8]]) })]), P(pt(k([0, 'M168 252 Q178 246 188 252 Q178 266 168 252 Z', E.hold], [t0 + 4, 'M168 252 Q178 246 188 252 Q178 266 168 252 Z', E.out], [t0 + 22, 'M156 248 Q178 256 200 248 Q178 290 156 248 Z', E.hold], [170, 'M156 248 Q178 256 200 248 Q178 290 156 248 Z', E.soft], [198, 'M168 252 Q178 246 188 252 Q178 266 168 252 Z'])), { fill: C.ink })], { pivot: [190, 330], s: hit([t0], 9) }),
    layer('sugar', [g([P(rc(190, 100, 46, 46, 9), { fill: C.white }), P(pt('M196 78 H206 Q213 78 213 86 V114 Q213 122 206 122 H196 Z'), { fill: C.mist })], { pivot: [190, 100], p: k([14, [0, -190], E.fall], [t0, [0, 66]]), r: k([14, -200, E.lin], [t0, 20]) })], { mask: 'M0 -200 H400 V164 H0 Z', op: t0 + 1 }),
    layer('splash', [[-60, -56], [-26, -84], [30, -78], [64, -50]].map(([x, y], i) => P(el(190, 158, 15), { fill: '#7A3E22', pivot: [190, 158], p: k([t0, [0, 0], E.rise], [t0 + 16, [x, y], E.fall], [t0 + 34, [x * 1.5, 30]]), s: k([t0, 100, E.hold], [t0 + 22, 100, E.in], [t0 + 34, 0]) })), { ip: t0, op: t0 + 34 }),
  ]);
})();

export const gift = (() => {
  const op = 220, o = 76, c = 180;
  const shake = k([0, 0, E.hold], [22, 0, E.soft], [28, -4, E.soft], [34, 4, E.soft], [40, -5, E.soft], [46, 5, E.soft], [52, -6, E.soft], [58, 6, E.soft], [66, 0, E.hold], [op, 0]);
  return comp('gift', op, [
    layer('shadow', [shadow(200, 346, 230)]),
    layer('inside', [P(rc(200, 226, 196, 40, 8), { fill: C.navy })], { ip: o }),
    layer('friend', [at(key({ blinks: [128, 140], look: k([100, [0, -4], E.hold], [118, [0, -4], E.out], [130, [-8, 0], E.hold], [150, [-8, 0], E.out], [160, [8, 0]]) }), 200, 190, 72), line('M146 204 Q116 190 110 158', C.ink, 11, { pivot: [146, 204], r: wave(op, 22, 0, 12) }), line('M254 204 Q284 190 290 158', C.ink, 11, { pivot: [254, 204], r: wave(op, 22, 0, -12) })], { ip: o, op: c + 4, pivot: [200, 280], p: k([o, [0, 120], E.back], [o + 26, [0, -36], E.soft], [o + 44, [0, -18], E.soft], [o + 60, [0, -30], E.soft], [c - 22, [0, -20], E.wind], [c, [0, 130]]), s: k([o, [70, 130], E.back], [o + 30, [100, 100], E.hold], [c - 22, [100, 100], E.in], [c, [80, 120]]), still: true, mask: 'M-100 -200 H500 V236 H-100 Z' }),
    layer('confetti', confetti(200, 200, 26, o, { spread: 190, life: 92, seed: 5 })),
    layer('box', [P(rc(200, 282, 200, 124, 14), { fill: C.cobalt }), P(pt('M262 220 H286 Q300 220 300 234 V330 Q300 344 286 344 H244 Q266 290 262 220 Z'), { fill: C.navy }), P(rc(200, 282, 40, 124, 0), { fill: C.butter }), eyes(148, 280, 36, 13, { blinks: [16, 200] }), smile(148, 298, 18, 6, C.ink, 5)], { pivot: [200, 344], r: shake, s: hit([o, c + 6], 10) }),
    layer('lid', [P(rc(200, 214, 230, 48, 12), { fill: '#4A68FF' }), P(rc(200, 214, 44, 48, 0), { fill: C.butter }), P(pt('M200 190 C160 190 136 170 146 148 C158 128 192 150 200 188 Z'), { fill: C.tomato }), P(pt('M200 190 C240 190 264 170 254 148 C242 128 208 150 200 188 Z'), { fill: C.tomato }), P(el(200, 188, 30, 26), { fill: C.brick })],
      { pivot: [200, 230], p: k([0, [0, 0], E.hold], [22, [0, 0], E.soft], [34, [0, -7], E.soft], [46, [0, 0], E.soft], [56, [0, -10], E.soft], [68, [0, 4], E.rise], [o + 22, [66, -196], E.hold], [c - 26, [66, -196], E.fall], [c + 6, [0, 0], E.hold], [op, [0, 0]]), r: k([0, 0, E.hold], [22, 0, E.soft], [30, -5, E.soft], [42, 5, E.soft], [54, -6, E.soft], [68, 0, E.out], [o + 26, 152, E.hold], [c - 26, 152, E.out], [c + 4, 360]), o: k([0, 100, E.hold], [o + 22, 0, E.hold], [c - 26, 100, E.hold], [op, 100]) }),
  ]);
})();

export const robot = (() => {
  const op = 240, cy = '#7DF0D0';
  const happy = (a, b) => k([0, 0, E.hold], [a, 100, E.hold], [b, 0, E.hold], [op, 0]), plain = (a, b) => k([0, 100, E.hold], [a, 0, E.hold], [b, 100, E.hold], [op, 100]);
  const bob = wave(op, 80, [0, -4], [0, 10]);
  return comp('assistant', op, [
    layer('shadow', [shadow(200, 364, 130, wave(op, 80, 90, 14, 0.5))]),
    layer('jet', [P(pt('M172 304 Q200 384 228 304 Z'), { fill: C.butter, pivot: [200, 304], s: { keys: Array.from({ length: 41 }, (_, i) => [i * 6, i % 2 ? [82, 74] : [100, 100], E.soft]) } }), P(pt('M186 304 Q200 348 214 304 Z'), { fill: C.white })], { p: bob }),
    layer('arms', [line('M132 244 C100 250 92 276 104 298', C.ink, 13, { pivot: [132, 244], r: wave(op, 80, 0, 8) }), P(el(105, 302, 30), { fill: C.butter, pivot: [132, 244], r: wave(op, 80, 0, 8) }), g([line('M268 244 C304 240 316 212 314 184', C.ink, 13), P(el(314, 178, 32), { fill: C.butter })], { pivot: [268, 244], r: k([0, 34, E.hold], [70, 34, E.back], [90, 0, E.soft], [102, 18, E.soft], [114, -4, E.soft], [126, 18, E.soft], [138, 0, E.soft], [160, 34, E.hold], [240, 34]) })], { p: bob }),
    layer('body', [P(pt('M142 226 H258 V272 Q258 312 218 312 H182 Q142 312 142 272 Z'), { fill: C.lilac }), P(pt('M232 226 H258 V272 Q258 312 218 312 H204 Q236 300 232 226 Z'), { fill: '#A994F0' }), P(pt('M200 292 C178 276 180 256 191 256 C197 256 200 262 200 265 C200 262 203 256 209 256 C220 256 222 276 200 292 Z'), { fill: C.tomato, pivot: [200, 272], s: wave(op, 40, 100, 9) })], { p: bob }),
    layer('head', [line('M200 90 V54', C.ink, 10), P(el(200, 46, 34), { fill: k([0, C.tomato, E.soft], [60, C.butter, E.soft], [120, C.tomato, E.soft], [180, C.butter, E.soft], [240, C.tomato]), pivot: [200, 46], s: wave(op, 60, 100, 12) }), P(rc(98, 150, 26, 60, 12), { fill: C.tomato }), P(rc(302, 150, 26, 60, 12), { fill: C.tomato }), P(rc(200, 150, 194, 140, 44), { fill: C.white }), P(pt('M262 81 Q297 88 297 124 V176 Q297 220 253 220 H226 Q268 200 262 81 Z'), { fill: C.mist }), P(rc(200, 150, 158, 100, 32), { fill: C.ink }),
      g([P(rc(168, 142, 20, 36, 10), { fill: cy }), P(rc(232, 142, 20, 36, 10), { fill: cy })], { pivot: [200, 142], o: plain(76, 158), s: k([0, [100, 100], E.hold], [30, [100, 100], E.in], [34, [100, 10], E.out], [42, [100, 100], E.hold], [200, [100, 100], E.in], [204, [100, 10], E.out], [212, [100, 100]]), p: k([0, [0, 0], E.hold], [44, [0, 0], E.out], [54, [-14, 0], E.hold], [74, [-14, 0], E.hold], [158, [0, 0], E.hold], [172, [0, 0], E.out], [182, [14, -6], E.hold], [214, [14, -6], E.out], [226, [0, 0]]) }),
      g([line('M154 148 Q168 124 182 148', cy, 11), line('M218 148 Q232 124 246 148', cy, 11)], { o: happy(76, 158) }), line('M186 176 Q200 188 214 176', cy, 8)], { pivot: [200, 220], p: bob, r: k([0, 0, E.soft], [54, -7, E.hold], [70, -7, E.back], [90, 6, E.soft], [120, 3, E.soft], [150, 6, E.soft], [180, 5, E.hold], [214, 5, E.soft], [240, 0]) }),
    layer('sparkles', [[72, 100, 0], [336, 90, 30], [58, 208, 60], [346, 250, 95]].map(([x, y, t]) => P(pt(`M${x} ${y - 20} L${x + 6} ${y - 6} L${x + 20} ${y} L${x + 6} ${y + 6} L${x} ${y + 20} L${x - 6} ${y + 6} L${x - 20} ${y} L${x - 6} ${y - 6} Z`), { fill: C.butter, pivot: [x, y], s: k([t, 0, E.back], [t + 24, 100, E.soft], [t + 60, 0, E.hold], [t + 120, 0, E.back], [t + 144, 100, E.soft], [t + 180, 0]), r: k([t, -60, E.lin], [t + 180, 120]) }))),
  ]);
})();

export const cat = (() => {
  const op = 260, look = k([0, [0, 0], E.hold], [92, [0, 0], E.out], [104, [-10, 0], E.hold], [134, [-10, 0], E.out], [146, [10, 0], E.hold], [176, [10, 0], E.out], [186, [0, 4]]);
  return comp('empty', op, [
    layer('shadow', [shadow(200, 348, 260)]),
    layer('box-back', [P(rc(200, 232, 214, 60, 6), { fill: '#C97C1E' })]),
    layer('tail', [line('M276 270 C330 240 300 190 330 160', C.ink, 21, { pivot: [276, 270], r: wave(op, 65, 0, 10) })], { p: k([0, [0, 130], E.hold], [76, [0, 130], E.back], [104, [0, 0], E.hold], [204, [0, 0], E.wind], [226, [0, 130]]), still: true, mask: 'M-100 -100 H500 V248 H-100 Z' }),
    layer('cat', [P(pt('M132 172 L122 98 L170 130 H230 L278 98 L268 172 V330 H132 Z'), { fill: C.ink, stroke: C.ink, sw: 14 }), P(pt('M138 130 L136 112 L154 124 Z'), { fill: C.pink }), P(pt('M262 130 L264 112 L246 124 Z'), { fill: C.pink }),
      g([P(el(170, 174, 42, 44), { fill: C.white }), P(el(230, 174, 42, 44), { fill: C.white }), g([P(el(170, 176, 19, 26), { fill: C.ink }), P(el(230, 176, 19, 26), { fill: C.ink })], { p: look })], { pivot: [200, 174], s: { keys: [[0, [100, 100], E.hold], ...[40, 98, 140, 182].flatMap((t) => [[t, [100, 100], E.in], [t + 4, [106, 6], E.out], [t + 12, [100, 100], E.hold]])] } }),
      P(pt('M192 200 H208 L200 209 Z'), { fill: C.pink, stroke: C.pink, sw: 5 }), line('M186 216 Q193 224 200 214 Q207 224 214 216', C.white, 5), ...[[118, 196, 86, 190], [118, 208, 88, 214], [282, 196, 314, 190], [282, 208, 312, 214]].map(([a, b, c, d]) => line(`M${a} ${b} L${c} ${d}`, C.lilac, 5))],
      { p: k([0, [0, 150], E.hold], [14, [0, 150], E.back], [34, [0, 62], E.hold], [66, [0, 62], E.wind], [92, [0, -4], E.soft], [104, [0, 6], E.hold], [196, [0, 6], E.wind], [222, [0, 150]]), still: true, mask: 'M-100 -100 H500 V248 H-100 Z', pivot: [200, 300], s: k([66, [100, 100], E.out], [80, [92, 110], E.soft], [96, [105, 95], E.soft], [108, [100, 100]]) }),
    layer('paws', [P(el(150, 246, 44, 34), { fill: C.ink }), P(el(250, 246, 44, 34), { fill: C.ink })], { pivot: [200, 250], ip: 70, op: 226, s: k([76, [100, 0], E.back], [94, [100, 100], E.hold], [200, [100, 100], E.in], [212, [100, 0]]) }),
    layer('box', [P(pt('M92 246 H308 V330 Q308 346 292 346 H108 Q92 346 92 330 Z'), { fill: C.gold }), P(pt('M266 246 H308 V330 Q308 346 292 346 H250 Q270 300 266 246 Z'), { fill: '#C97C1E' }), P(rc(178, 262, 36, 34, 0), { fill: C.butter }), line('M124 322 V300 M124 300', C.brick, 7), line('M116 308 L124 298 L132 308', C.brick, 7), line('M154 322 V298', C.brick, 7), line('M146 308 L154 298 L162 308', C.brick, 7),
      P(pt('M92 246 L48 274 L62 296 L104 262 Z'), { fill: C.butter, pivot: [92, 246], r: k([0, 0, E.hold], [30, 0, E.out], [38, 10, E.soft], [52, 0, E.hold], [84, 0, E.out], [94, 16, E.soft], [112, -4, E.soft], [128, 0]) }), P(pt('M308 246 L352 274 L338 296 L296 262 Z'), { fill: C.butter, pivot: [308, 246], r: k([0, 0, E.hold], [30, 0, E.out], [38, -10, E.soft], [52, 0, E.hold], [84, 0, E.out], [94, -16, E.soft], [112, 4, E.soft], [128, 0]) })],
      { pivot: [200, 346], s: hit([16, 84, 222], 6), r: k([0, 0, E.soft], [5, -2.5, E.soft], [11, 2.5, E.soft], [17, 0]) }),
  ]);
})();

export const burger = (() => {
  const op = 230, T = [14, 34, 54, 74, 98], out = 196;
  const drop = (i, items) => layer(['patty', 'cheese', 'tomato', 'lettuce', 'bun'][i], items, { pivot: [200, 330], p: k([0, [0, -380], E.hold], [T[i] - 14, [0, -380], E.fall], [T[i], [0, 0], E.hold], [T[4], [0, 0], E.out], [T[4] + 6, [0, 6 + i * 4], E.back], [T[4] + 26, [0, 0], E.hold], [out + (4 - i) * 4, [0, 0], E.wind], [out + (4 - i) * 4 + 18, [0, -380]]), r: k([0, i % 2 ? 14 : -14, E.hold], [T[i] - 14, i % 2 ? 14 : -14, E.in], [T[i], 0, E.hold], [out + (4 - i) * 4, 0, E.in], [out + (4 - i) * 4 + 18, i % 2 ? -14 : 14]), s: k([T[i], [112, 74], E.back], [T[i] + 16, [100, 100]]) });
  return comp('food', op, [
    layer('shadow', [shadow(200, 350, 270)]),
    layer('plate', [P(el(200, 338, 290, 34), { fill: C.white }), P(el(200, 334, 220, 18), { fill: C.mist })]),
    layer('base', [P(pt('M92 288 H308 V304 Q308 334 276 334 H124 Q92 334 92 304 Z'), { fill: C.butter }), P(pt('M270 288 H308 V304 Q308 334 276 334 H240 Q272 318 270 288 Z'), { fill: C.gold })], { pivot: [200, 334], s: hit([T[0], T[1], T[2], T[3], T[4]], 6) }),
    drop(0, [P(rc(200, 270, 232, 42, 21), { fill: '#7A3E22' }), P(rc(180, 262, 130, 8, 4), { fill: '#9B5636' })]),
    drop(1, [P(pt('M86 246 H314 L290 262 L262 284 L232 260 L170 260 L146 278 L122 260 Z'), { fill: C.butter, stroke: C.butter, sw: 9 })]),
    drop(2, [P(rc(148, 238, 96, 18, 9), { fill: C.tomato }), P(rc(252, 238, 96, 18, 9), { fill: C.brick })]),
    drop(3, [P(pt('M80 224 Q80 212 92 212 H308 Q320 212 320 224 Q316 242 300 230 Q286 220 272 234 Q256 246 242 230 Q228 220 214 234 Q200 246 186 230 Q172 220 158 234 Q142 246 128 230 Q114 220 100 234 Q84 242 80 224 Z'), { fill: C.green })]),
    drop(4, [P(pt('M88 212 C86 130 140 100 200 100 C260 100 314 130 312 212 Q312 218 304 218 H96 Q88 218 88 212 Z'), { fill: C.gold }), P(pt('M88 212 C86 130 140 100 200 100 C226 100 250 106 268 118 C274 150 250 200 200 206 C160 212 120 214 88 212 Z'), { fill: '#FFB020' }),
      ...[[146, 132, -20], [184, 118, 10], [226, 122, 24], [262, 142, 40]].map(([x, y, r]) => P(el(x, y, 9, 16), { fill: '#FFF1D0', pivot: [x, y], r })), cheeks(196, 190, 110, C.tomato, 22), eyes(196, 168, 60, 19, { blinks: [130, 142, 180], look: k([98, [0, 4], E.out], [116, [0, 0]]) }), P(pt('M180 188 Q196 194 212 188 Q210 212 196 212 Q182 212 180 188 Z'), { fill: C.ink }), P(el(196, 207, 14, 8), { fill: C.pink })]),
    layer('sparks', [-70, -36, 0, 36, 70].map((a) => { const q = ((a - 90) * Math.PI) / 180, x = Math.cos(q), y = Math.sin(q); return line(`M${200 + x * 124} ${190 + y * 112} L${200 + x * 172} ${190 + y * 160}`, C.tomato, 10, { trim: [k([T[4] + 6, 0, E.out], [T[4] + 30, 100]), k([T[4], 0, E.out], [T[4] + 18, 100])] }); }), { ip: T[4], op: T[4] + 31 }),
  ]);
})();

export const chart = (() => {
  const op = 230, end = 196, cols = [C.pink, C.butter, C.cobalt, C.tomato], hs = [92, 140, 178, 244];
  const bar = (i) => { const x = 82 + i * 76, h = hs[i], t = 8 + i * 13, ink = i === 2 ? C.white : C.ink;
    return g([P(rc(x, 340 - h / 2, 60, h, 16), { fill: cols[i] }), g([eyes(x, 340 - h + 34, 24, 10, { blinks: [70 + i * 9, 150 - i * 7], color: ink, shine: false }), smile(x, 340 - h + 50, 14, 5, ink, 5)])], { pivot: [x, 340], s: { keys: [[0, [100, 0], E.hold], [t, [100, 0], E.back], [t + 26, [100, 100], E.hold], ...[96, 144].flatMap((q) => [[q + i * 5, [100, 100], E.soft], [q + i * 5 + 9, [94, 112], E.soft], [q + i * 5 + 20, [103, 97], E.soft], [q + i * 5 + 30, [100, 100], E.hold]]), [end + (3 - i) * 4, [100, 100], E.wind], [end + (3 - i) * 4 + 18, [100, 0]]] } }); };
  return comp('report', op, [
    layer('grid', [100, 180, 260].map((y) => line(`M40 ${y} H360`, C.lilac, 5, { o: 60 }))),
    layer('bars', [0, 1, 2, 3].map(bar)),
    layer('floor', [line('M34 342 H366', C.ink, 13)]),
    layer('arrow', [line('M58 222 L130 176 L206 138 L286 62', C.ink, 13, { trim: [k([end - 6, 0, E.in], [end + 14, 100]), k([56, 0, E.inOut], [92, 100])] }), g([P(pt('M330 24 L272 40 L312 80 Z'), { fill: C.ink, stroke: C.ink, sw: 10 })], { pivot: [292, 60], s: k([0, 0, E.hold], [86, 0, E.back], [102, 100, E.hold], [end, 100, E.in], [end + 14, 0]) })]),
    layer('stars', confetti(306, 60, 12, 92, { spread: 96, life: 60, seed: 3, grav: 60 })),
  ]);
})();

export const chat = (() => {
  const op = 260, end = 226;
  const pop = (t) => k([0, 0, E.hold], [t, 0, E.back], [t + 24, 100, E.hold], [end, 100, E.wind], [end + 20, 0]);
  const dots = (x, y, a, b, c) => g([0, 1, 2].map((i) => P(el(x + (i - 1) * 32, y, 18), { fill: c, p: { keys: Array.from({ length: 10 }, (_, n) => [a + n * 9 + i * 5, [0, n % 2 ? -13 : 0], E.soft]) } })), { o: k([0, 0, E.hold], [a, 100, E.hold], [b, 0, E.hold], [op, 0]) });
  const face = (items, t) => g(items, { o: k([0, 0, E.hold], [t, 100, E.hold], [op, 100]) });
  return comp('chat', op, [
    layer('left', [P(pt('M84 60 H240 Q278 60 278 98 V148 Q278 186 240 186 H122 L76 226 V186 Q46 182 46 148 V98 Q46 60 84 60 Z'), { fill: C.cobalt }), dots(162, 124, 18, 74, C.white), face([eyes(162, 112, 58, 19, { blinks: [130, 190], color: C.white, shine: false }), P(pt('M140 136 Q162 146 184 136 Q180 164 162 164 Q144 164 140 136 Z'), { fill: C.white })], 74)], { pivot: [80, 210], s: pop(6), r: wave(op, 130, 0, 2.5) }),
    layer('left-bump', [P(el(270, 72, 54), { fill: C.tomato }), P(pt('M270 88 C254 76 254 60 263 60 C268 60 270 65 270 67 C270 65 272 60 277 60 C286 60 286 76 270 88 Z'), { fill: C.white })], { pivot: [270, 72], s: k([0, 0, E.hold], [168, 0, E.back], [188, 100, E.soft], [198, 118, E.soft], [208, 100, E.hold], [end, 100, E.wind], [end + 16, 0]) }),
    layer('right', [P(pt('M176 206 H318 Q354 206 354 240 V288 Q354 322 324 324 V364 L282 324 H176 Q140 324 140 288 V240 Q140 206 176 206 Z'), { fill: C.butter }), dots(247, 266, 96, 148, C.ink), face([g([P(el(220, 256, 34, 38), { fill: C.white }), P(el(274, 256, 34, 38), { fill: C.white }), P(el(222, 258, 15, 19), { fill: C.ink }), P(el(276, 258, 15, 19), { fill: C.ink })]), smile(247, 282, 32, 9, C.ink, 7), cheeks(247, 284, 108, C.gold, 20)], 148)], { pivot: [324, 350], s: pop(84), r: wave(op, 130, 0, -2.5, 0.3) }),
    layer('hearts', [0, 1, 2].map((i) => { const x = 316 + i * 18, t = 170 + i * 9; return P(pt(`M${x} 178 C${x - 20} 162 ${x - 20} 142 ${x - 9} 142 C${x - 3} 142 ${x} 148 ${x} 151 C${x} 148 ${x + 3} 142 ${x + 9} 142 C${x + 20} 142 ${x + 20} 162 ${x} 178 Z`), { fill: [C.tomato, C.pink, C.rose][i], pivot: [x, 160], p: k([t, [0, 40], E.rise], [t + 52, [(i - 1) * 26, -90]]), s: k([t - 1, 0, E.hold], [t, 30, E.back], [t + 18, 90, E.hold], [t + 34, 90, E.in], [t + 52, 0]) }); })),
  ]);
})();

export const camera = (() => {
  const op = 230, f = 50;
  return comp('photo', op, [
    layer('shadow', [shadow(200, 366, 210)]),
    layer('print', [P(rc(200, 226, 140, 156, 8), { fill: C.white }), P(rc(200, 214, 116, 112, 4), { fill: C.sky }), P(el(236, 186, 28), { fill: C.butter }), P(pt('M142 270 V244 L176 206 L202 238 L218 222 L258 262 V270 Z'), { fill: C.green }), at([P(rc(200, 180, 152, 152, 30), { fill: C.tomato, pivot: [200, 180], r: 45 }), eyes(200, 178, 58, 24, { shine: false }), smile(200, 208, 30, 9)], 196, 244, 26), P(rc(200, 214, 116, 112, 4), { fill: C.ink, o: k([0, 100, E.hold], [f + 60, 100, E.soft], [f + 124, 0, E.hold], [op, 0]) })],
      { ip: f, p: k([f, [0, -20], E.hold], [f + 14, [0, -20], E.inOut], [f + 56, [0, 68], E.hold], [f + 66, [0, 68], E.out], [f + 74, [0, 74], E.soft], [f + 84, [0, 68], E.hold], [200, [0, 68], E.in], [226, [0, 330]]), pivot: [200, 226], r: k([200, 0, E.in], [226, 16]), still: true, mask: 'M0 232 H400 V800 H0 Z' }),
    layer('camera', [P(rc(118, 74, 60, 28, 8), { fill: C.ink, p: k([f - 8, [0, 0], E.out], [f, [0, 10], E.back], [f + 14, [0, 0]]) }), P(pt('M160 78 L178 48 H236 L254 78 Z'), { fill: '#4A68FF', stroke: '#4A68FF', sw: 10 }), P(rc(200, 158, 272, 164, 30), { fill: C.cobalt }), P(pt('M294 76 H306 Q336 76 336 106 V210 Q336 240 306 240 H270 Q300 180 294 76 Z'), { fill: C.navy }), P(rc(200, 160, 272, 30, 0), { fill: C.tomato }), P(rc(200, 232, 172, 12, 6), { fill: C.ink }), P(rc(300, 106, 40, 26, 8), { fill: C.white }),
      P(el(192, 156, 142), { fill: C.white }), P(el(192, 156, 112), { fill: C.ink }), P(el(192, 156, 76), { fill: C.sky, pivot: [192, 156], s: k([0, 100, E.hold], [f - 8, 100, E.in], [f, 14, E.back], [f + 22, 100, E.hold], [160, 100, E.in], [164, 14, E.out], [174, 100]) }), P(el(192, 156, 34), { fill: C.ink, p: k([0, [0, 0], E.soft], [22, [-12, -4], E.soft], [40, [0, 0], E.hold], [f + 26, [0, 0], E.out], [f + 40, [0, 16], E.hold], [180, [0, 16], E.soft], [206, [0, 0]]) }), P(el(210, 136, 18), { fill: C.white }), cheeks(192, 206, 200, C.navy, 26)],
      { pivot: [200, 240], s: k([0, [100, 100], E.hold], [f - 10, [100, 100], E.out], [f, [106, 92], E.back], [f + 20, [100, 100], E.hold], [op, [100, 100]]), p: { keys: [[0, [0, 0], E.hold], ...Array.from({ length: 10 }, (_, i) => [f + 16 + i * 4, [i % 2 ? 2.5 : -2.5, 0], E.lin]), [f + 58, [0, 0]]] } }),
    layer('flash', [g(Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2, x = Math.cos(a), y = Math.sin(a), l = i % 2 ? 74 : 108; return line(`M${300 + x * 34} ${100 + y * 34} L${300 + x * l} ${100 + y * l}`, C.butter, 11, { trim: [k([f + 6, 0, E.out], [f + 22, 100]), k([f, 0, E.out], [f + 14, 100])] }); })), P(el(300, 104, 90), { fill: C.white, pivot: [300, 104], s: k([f, 0, E.out], [f + 6, 130, E.in], [f + 20, 0]) })], { ip: f, op: f + 24 }),
  ]);
})();
