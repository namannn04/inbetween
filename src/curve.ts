import { $, C, calm, clamp, fit, lerp, whileVisible } from './util';

type Q = [number, number, number, number];
export function bez([a, b, c, d]: Q, x: number) {
  const f = (p: number, q: number, t: number) => 3 * (1 - t) * (1 - t) * t * p + 3 * (1 - t) * t * t * q + t * t * t;
  let lo = 0, hi = 1, t = x;
  for (let i = 0; i < 22; i++) { f(a, c, t) < x ? (lo = t) : (hi = t); t = (lo + hi) / 2; }
  return f(b, d, t);
}
const PRE: [string, Q][] = [['Overshoot', [0.34, 1.45, 0.5, 1]], ['Linear', [0, 0, 1, 1]], ['Soft', [0.4, 0, 0.2, 1]], ['Snap', [0.9, 0, 0.1, 1]], ['Wind-up', [0.6, -0.4, 0.3, 1]]];

export function curve() {
  const svg = $<SVGSVGElement>('.editor svg'), code = $('.css code'), btn = $<HTMLButtonElement>('.css'), pre = $('.presets');
  let touched = calm, round = 0;
  let q: Q = [...PRE[0][1]], target: Q = [...q], drag = -1;
  const N = 400;
  svg.innerHTML = `<g stroke="${C.ink}" stroke-opacity=".14" stroke-width="2">${[0, 1, 2, 3, 4].map((i) => `<path d="M${i * 100} 0V400M0 ${i * 100}H400"/>`).join('')}</g>
    <path d="M0 400L400 0" stroke="${C.ink}" stroke-opacity=".3" stroke-width="3" stroke-dasharray="3 11" stroke-linecap="round"/>
    <path class="l1" stroke="${C.ink}" stroke-width="4"/><path class="l2" stroke="${C.ink}" stroke-width="4"/>
    <path class="cv" fill="none" stroke="${C.tomato}" stroke-width="15" stroke-linecap="round"/>
    <rect x="-13" y="387" width="26" height="26" rx="5" transform="rotate(45 0 400)" fill="${C.ink}"/><rect x="387" y="-13" width="26" height="26" rx="5" transform="rotate(45 400 0)" fill="${C.ink}"/>
    <circle class="run" r="11" fill="#fff" stroke="${C.ink}" stroke-width="6"/>
    ${[0, 1].map((i) => `<g class="h" tabindex="0" role="slider" aria-label="${i ? 'Arrival' : 'Departure'} handle" aria-valuemin="0" aria-valuemax="1"><circle r="38" fill="transparent"/><circle class="knob" r="21" fill="${C.cobalt}" stroke="#fff" stroke-width="6"/></g>`).join('')}`;
  const hs = [...svg.querySelectorAll<SVGGElement>('.h')], cvp = $('.cv', svg), l1 = $('.l1', svg), l2 = $('.l2', svg), run = $('.run', svg);
  const draw = () => {
    const [a, b, c, d] = q.map((v, i) => (i % 2 ? (1 - v) * N : v * N));
    cvp.setAttribute('d', `M0 400C${a} ${b} ${c} ${d} 400 0`); l1.setAttribute('d', `M0 400L${a} ${b}`); l2.setAttribute('d', `M400 0L${c} ${d}`);
    hs[0].setAttribute('transform', `translate(${a} ${b})`); hs[1].setAttribute('transform', `translate(${c} ${d})`);
    const r = target.map((v) => +v.toFixed(2)); code.textContent = `cubic-bezier(${r.join(', ')})`;
    hs.forEach((h, i) => { h.setAttribute('aria-valuenow', String(r[i * 2])); h.setAttribute('aria-valuetext', `x ${r[i * 2]}, y ${r[i * 2 + 1]}`); });
  };
  const mark = (n: number) => [...pre.children].forEach((b, i) => b.setAttribute('aria-pressed', String(i === n)));
  const set = (i: number, x: number, y: number) => { target[i * 2] = q[i * 2] = clamp(x); target[i * 2 + 1] = q[i * 2 + 1] = clamp(y, -0.45, 1.5); mark(-1); draw(); };
  const at = (e: PointerEvent) => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM()!.inverse()); return [p.x / N, 1 - p.y / N]; };
  hs.forEach((h, i) => {
    h.addEventListener('pointerdown', (e) => { drag = i; touched = true; h.setPointerCapture(e.pointerId); h.classList.add('on'); });
    h.addEventListener('pointermove', (e) => { if (drag === i) { const [x, y] = at(e); set(i, x, y); } });
    for (const n of ['pointerup', 'pointercancel'] as const) h.addEventListener(n, () => { drag = -1; h.classList.remove('on'); });
    h.addEventListener('keydown', (e) => { const d = ({ ArrowLeft: [-0.05, 0], ArrowRight: [0.05, 0], ArrowUp: [0, 0.05], ArrowDown: [0, -0.05] } as Record<string, number[]>)[e.key]; if (d) { e.preventDefault(); touched = true; set(i, q[i * 2] + d[0], q[i * 2 + 1] + d[1]); } });
  });
  PRE.forEach(([n, v], i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = n; b.onclick = () => { touched = true; target = [...v]; if (calm) q = [...v]; mark(i); draw(); }; pre.append(b); });
  mark(0); draw();
  btn.onclick = async () => { const s = $('span', btn); try { await navigator.clipboard.writeText(code.textContent!); s.textContent = 'Copied'; } catch { s.textContent = 'Select the text to copy it'; } setTimeout(() => { s.textContent = 'Copy'; }, 1600); };

  const s = fit($<HTMLCanvasElement>('.lanes canvas')), c = s.c, trail: number[] = [];
  const scene = (t: number) => {
    // Until someone takes over, each lap shows the next preset.
    const lap = Math.floor(t / 3.4);
    if (lap !== round) { if (round && !touched) { const n = lap % PRE.length; target = [...PRE[n][1]]; mark(n); draw(); } round = lap; }
    let moved = false;
    if (drag < 0) q.forEach((v, i) => { if (Math.abs(target[i] - v) > 0.0005) { q[i] = lerp(v, target[i], 0.16); moved = true; } });
    if (moved) draw();
    const D = 1.15, cyc = (t % 3.4) / 1.7, back = cyc >= 1, u = clamp(((cyc % 1) * 1.7 - 0.22) / D), e = bez(q, u), e0 = bez(q, clamp(u - 0.02)), v = clamp(Math.abs(e - e0) * 9, 0, 0.55), w = back ? 1 - e : e;
    run.setAttribute('transform', `translate(${u * N} ${(1 - e) * N})`);
    const { w: W, h: HH } = s, r = Math.min(HH / 9.4, W / 11), m = r * 2.3, x = lerp(m, W - m, w), row = HH / 3;
    c.clearRect(0, 0, W, HH); c.lineCap = 'round'; c.lineJoin = 'round';
    for (let i = 0; i < 3; i++) { c.strokeStyle = 'rgb(28 20 51 / .16)'; c.lineWidth = 4; c.beginPath(); c.moveTo(m - r, row * (i + 1) - 8); c.lineTo(W - m + r, row * (i + 1) - 8); c.stroke(); }
    trail.unshift(x); trail.length = Math.min(trail.length, 9);
    // slide
    trail.forEach((q2, i) => { if (!i) return; c.globalAlpha = 0.22 * (1 - i / 9); c.fillStyle = C.tomato; c.save(); c.translate(q2, row - 8 - r * 1.42); c.rotate(Math.PI / 4); c.beginPath(); c.roundRect(-r, -r, r * 2, r * 2, r * 0.36); c.fill(); c.restore(); }); c.globalAlpha = 1;
    c.save(); c.translate(x, row - 8); c.transform(1, 0, (back ? 1 : -1) * v * 0.5, 1, 0, 0); c.scale(1 + v * 0.35, 1 - v * 0.25); c.translate(0, -r * 1.42); c.save(); c.rotate(Math.PI / 4); c.fillStyle = C.tomato; c.beginPath(); c.roundRect(-r, -r, r * 2, r * 2, r * 0.36); c.fill(); c.restore();
    const dir = back ? -1 : 1; c.fillStyle = C.ink; for (const k of [-1, 1]) { c.beginPath(); c.ellipse(k * r * 0.36 + dir * r * 0.22, -r * 0.1, r * 0.13, r * 0.17, 0, 0, 7); c.fill(); } c.strokeStyle = C.ink; c.lineWidth = r * 0.11; c.beginPath(); c.arc(dir * r * 0.22, r * 0.22, r * 0.18, 0, Math.PI); c.stroke(); c.restore();
    // roll
    const R = r * 1.15; c.save(); c.translate(x, row * 2 - 8 - R); c.rotate((x - m) / R); c.fillStyle = C.cobalt; c.beginPath(); c.arc(0, 0, R, 0, 7); c.fill(); c.fillStyle = '#fff'; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, R, (i * 2 * Math.PI) / 3, (i * 2 * Math.PI) / 3 + Math.PI / 3); c.fill(); } c.fillStyle = C.cobalt; c.beginPath(); c.arc(0, 0, R * 0.36, 0, 7); c.fill(); c.restore();
    // stretch
    c.fillStyle = C.green; c.beginPath(); c.roundRect(m - R, row * 3 - 8 - R * 1.7, Math.max(R * 2, x - m + R * 2), R * 1.7, R * 0.5); c.fill(); const ex = Math.max(m, x); c.fillStyle = C.ink; for (const k of [0, 1]) { c.beginPath(); c.ellipse(ex + k * R * 0.6, row * 3 - 8 - R * 0.95, R * 0.13, R * 0.18, 0, 0, 7); c.fill(); }
  };
  if (calm) new ResizeObserver(() => scene(0.62)).observe(s.c.canvas); else whileVisible($('#curve'), scene);
}
