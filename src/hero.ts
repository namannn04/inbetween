import { $, C, Spring, calm, clamp, mouse, smooth, whileVisible } from './util';

const T = 84;
const LETTERS = [
  `<path data-a="body" fill="none" stroke="${C.cobalt}" stroke-width="${T}" stroke-linejoin="round"/>
   <ellipse data-a="f1" rx="58" ry="19" fill="${C.ink}"/><ellipse data-a="f2" rx="58" ry="19" fill="${C.ink}"/>
   <g data-a="eyes"><circle cx="50" cy="118" r="24" fill="#fff"/><circle cx="250" cy="118" r="24" fill="#fff"/><g data-a="pup" fill="${C.ink}"><circle cx="50" cy="118" r="12"/><circle cx="250" cy="118" r="12"/></g></g>`,
  `<circle cx="150" cy="230" r="170" fill="${C.tomato}"/>
   <clipPath id="lid"><ellipse data-a="lid" cx="150" cy="230" rx="112" ry="112"/></clipPath>
   <circle cx="150" cy="230" r="112" fill="${C.brick}"/>
   <g clip-path="url(#lid)"><circle cx="150" cy="230" r="112" fill="#fff"/><g data-a="pup"><circle cx="150" cy="230" r="62" fill="${C.ink}"/><circle cx="173" cy="205" r="17" fill="#fff"/></g></g>`,
  `<rect x="108" y="120" width="${T}" height="280" fill="${C.butter}"/><path d="M150 120H192V400H150Z" fill="#F0A400" opacity=".55"/>
   <g data-a="bar"><rect x="4" y="60" width="292" height="${T}" rx="12" fill="${C.butter}"/><g data-a="ball"><circle r="30" cx="150" cy="30" fill="${C.ink}"/><path d="M150 0A30 30 0 0 1 150 60Z" fill="${C.cobalt}"/></g></g>`,
  `<g data-a="stem"><rect x="98" y="168" width="104" height="232" rx="16" fill="${C.green}"/><g fill="${C.ink}"><ellipse cx="131" cy="232" rx="8" ry="11"/><ellipse cx="169" cy="232" rx="8" ry="11"/><ellipse data-a="mouth" cx="150" cy="264" rx="11" ry="7"/></g></g>
   <g data-a="dot"><circle cx="150" cy="104" r="54" fill="${C.cobalt}"/><path d="M118 88A36 36 0 0 1 150 68" stroke="#fff" stroke-width="10" stroke-linecap="round" fill="none"/></g>`,
  `<circle cx="150" cy="230" r="128" fill="none" stroke="#fff" stroke-width="${T}"/>
   <circle data-a="a1" cx="150" cy="230" r="128" fill="none" stroke="${C.tomato}" stroke-width="${T}" pathLength="100"/>
   <circle data-a="a2" cx="150" cy="230" r="128" fill="none" stroke="${C.butter}" stroke-width="${T}" pathLength="100"/>
   <g data-a="orb"><circle cx="150" cy="102" r="20" fill="${C.ink}"/></g>`,
  `<path data-a="diag" fill="none" stroke="${C.tomato}" stroke-width="${T}"/>
   <path data-a="p1" fill="none" stroke="${C.ink}" stroke-width="${T}"/><path data-a="p2" fill="none" stroke="${C.ink}" stroke-width="${T}"/>`,
];

export function hero() {
  const word = $('.word');
  word.innerHTML = LETTERS.map((l) => `<svg viewBox="0 0 300 420" aria-hidden="true"><ellipse class="sh" cx="150" cy="404" rx="150" ry="13" fill="${C.ink}" opacity=".13"/><g data-a="all">${l}</g></svg>`).join('');
  const L = [...word.children].map((svg, i) => {
    const a: Record<string, SVGElement> = {};
    svg.querySelectorAll<SVGElement>('[data-a]').forEach((e) => { a[e.dataset.a!] = e; });
    const o = { svg: svg as SVGSVGElement, a, sh: $<SVGElement>('.sh', svg), y: calm ? 0 : -900 - i * 160, vy: 0, sq: new Spring(0, 260, 11), spin: new Spring(0, 60, 9), near: 0, wait: i * 0.07, cx: 0, cy: 0, turns: 0 };
    svg.addEventListener('pointerenter', () => { o.sq.v += 2.4; });
    svg.addEventListener('pointerdown', () => { if (o.y > -5) { o.vy = -1500; o.sq.v -= 3; o.turns += i === 1 || i === 4 ? 360 : 0; } });
    return o;
  });
  const measure = () => L.forEach((l) => { const r = l.svg.getBoundingClientRect(); l.cx = r.left + r.width / 2; l.cy = r.top + r.height / 2; });

  const ball = { x: 40, v: 0 }, tilt = new Spring(0, 90, 10);
  const string = new Spring(0, 900, 5), string2 = new Spring(0, 2600, 8);
  let hop = 5, stride = 1, pace = 4.6;
  let side = 0, spinA = 0, dotT = calm ? 0.4 : 0, dotAmp = 1, stemSq = 0;
  L[3].svg.addEventListener('pointerenter', () => { dotAmp = 1.8; });

  const draw = (t: number, dt: number) => {
    measure();
    // Now and then a jump runs through the whole word.
    if ((hop -= dt) < 0) { hop = 6.5; L.forEach((l, i) => setTimeout(() => { if (l.y > -5) { l.vy = -1080; l.sq.v -= 2.4; } }, i * 95)); }
    const out = clamp(scrollY / innerHeight);
    L.forEach((l, i) => {
      l.wait -= dt;
      if (l.wait < 0) {
        l.vy += 5200 * dt; l.y += l.vy * dt;
        if (l.y > 0) { if (l.vy > 160) { l.sq.v += clamp(l.vy / 260, 0, 7); l.vy *= -0.28; } else l.vy = 0; l.y = 0; }
      }
      const s = clamp(l.sq.step(dt, 0), -0.4, 0.4), spin = l.spin.step(dt, l.turns);
      const lift = Math.sin(out * Math.PI * 0.5) * (i % 2 ? -260 : 190) * (0.6 + (i % 3) * 0.35), rot = out * (i - 2.5) * 16;
      l.a.all.setAttribute('transform', `translate(0 ${l.y + lift}) rotate(${rot} 150 400) translate(150 400) scale(${1 + s} ${1 - s}) translate(-150 -400) rotate(${spin} 150 230)`);
      l.sh.setAttribute('transform', `translate(150 0) scale(${clamp(1 + (l.y - Math.abs(lift)) / 700, 0, 1)} 1) translate(-150 0)`);
      l.near = clamp(1 - Math.hypot(mouse.x - l.cx, mouse.y - l.cy) / 420);
    });
    const look = (i: number, r: number) => { const dx = mouse.x - L[i].cx, dy = mouse.y - L[i].cy, d = Math.hypot(dx, dy) || 1, q = Math.min(1, d / 200) * r; return [(dx / d) * q, (dy / d) * q]; };

    { // M walks on the spot
      // The stride adds up frame by frame, so a change of pace never skips a step.
      pace += (4.6 + smooth(L[0].near) * 3.4 - pace) * (1 - Math.exp(-dt * 3.5)); stride += pace * dt;
      const { a } = L[0], w = stride, l1 = Math.max(0, Math.sin(w)) * 46, l2 = Math.max(0, -Math.sin(w)) * 46, sway = Math.sin(w) * 9, dip = Math.cos(w * 2) * 12;
      const f1 = 48 + Math.cos(w) * 12, f2 = 252 - Math.cos(w) * 12;
      a.body.setAttribute('d', `M${f1} ${386 - l1}L${48 + sway} ${102 - l1 * 0.12}L${150 + sway * 0.6} ${262 + dip}L${252 + sway} ${102 - l2 * 0.12}L${f2} ${386 - l2}`);
      a.f1.setAttribute('transform', `translate(${f1 + 9} ${386 - l1}) rotate(${-l1 * 0.35})`); a.f2.setAttribute('transform', `translate(${f2 + 9} ${386 - l2}) rotate(${-l2 * 0.35})`);
      const [x, y] = look(0, 10); a.eyes.setAttribute('transform', `translate(${sway} ${-6 + dip * 0.2})`); a.pup.setAttribute('transform', `translate(${x} ${y})`);
    }
    { // O watches the pointer and blinks
      const { a } = L[1], [x, y] = look(1, 46), b = t % 3.7, shut = b < 0.18 ? Math.sin((b / 0.18) * Math.PI) : 0;
      a.pup.setAttribute('transform', `translate(${x} ${y})`); a.lid.setAttribute('ry', `${112 * (1 - shut * 0.96)}`);
    }
    { // T balances a ball; your pointer pushes it around
      const { a } = L[2], n = L[2].near;
      const want = -(ball.x * 0.085 + ball.v * 0.055) + Math.sin(t * 1.3) * 3 + n * clamp((mouse.x - L[2].cx) / 14, -13, 13);
      const ang = clamp(tilt.step(dt, clamp(want, -17, 17)), -20, 20);
      ball.v += Math.sin((ang * Math.PI) / 180) * 1500 * dt; ball.v *= 1 - 0.35 * dt; ball.x += ball.v * dt;
      if (Math.abs(ball.x) > 116) { ball.x = Math.sign(ball.x) * 116; ball.v *= -0.55; }
      a.bar.setAttribute('transform', `rotate(${ang} 150 112)`); a.ball.setAttribute('transform', `translate(${ball.x} 0) rotate(${(ball.x / 30) * 57.3} 150 30)`);
    }
    { // i bounces its dot
      const { a } = L[3]; dotT += dt / (0.62 + dotAmp * 0.28);
      if (dotT >= 1) { dotT = 0; stemSq = 1; dotAmp = L[3].near > 0.75 ? 1.8 : 1; }
      stemSq *= Math.exp(-dt * 9);
      const h = 4 * dotT * (1 - dotT), sq = Math.max(0, 1 - Math.min(dotT, 1 - dotT) * 14) * 0.24, st = stemSq * Math.cos((1 - stemSq) * 9) * 0.13;
      a.stem.setAttribute('transform', `translate(150 400) scale(${1 + st} ${1 - st}) translate(-150 -400)`);
      a.dot.setAttribute('transform', `translate(0 ${-h * 78 * dotAmp + st * 220}) translate(150 158) scale(${1 + sq} ${1 - sq}) translate(-150 -158) rotate(${dotAmp > 1.2 ? dotT * 360 : 0} 150 104)`);
      a.mouth.setAttribute('ry', `${4 + h * 9}`);
    }
    { // O runs like a loader
      const { a } = L[4]; spinA += dt * (110 + L[4].near * 420);
      const g = 0.5 - 0.5 * Math.cos(t * 2.1), len = 9 + g * 36, len2 = 9 + (1 - g) * 24;
      a.a1.setAttribute('stroke-dasharray', `${len} 100`); a.a1.setAttribute('transform', `rotate(${spinA + g * 90} 150 230)`);
      a.a2.setAttribute('stroke-dasharray', `${len2} 100`); a.a2.setAttribute('transform', `rotate(${spinA + 185 + g * 90} 150 230)`);
      a.orb.setAttribute('transform', `rotate(${-spinA * 1.4} 150 230)`);
    }
    { // N is strung like a guitar; cross it to pluck it
      const { a } = L[5], s = Math.sign(mouse.x - L[5].cx);
      if (s !== side && L[5].near > 0.45) { string.v += s * clamp(Math.abs(mouse.vx) * 60, 900, 2600); string2.v += 1600; } side = s;
      if (t % 4 < dt) string.v += 900;
      const b = string.step(dt, 0), c = string2.step(dt, 0), P: string[] = [];
      for (let i = 0; i <= 24; i++) { const u = i / 24, off = Math.sin(u * Math.PI) * b + Math.sin(u * Math.PI * 3) * c; P.push(`${(48 + 204 * u + off * 0.86).toFixed(1)} ${(84 + 292 * u - off * 0.5).toFixed(1)}`); }
      a.diag.setAttribute('d', 'M' + P.join('L')); a.p1.setAttribute('d', `M48 400Q${48 + b * 0.22} 230 48 60`); a.p2.setAttribute('d', `M252 400Q${252 + b * 0.22} 230 252 60`);
    }
  };
  if (calm) { L.forEach((l) => { l.wait = 0; }); draw(1, 0.016); } else whileVisible($('#hero'), draw);
}
