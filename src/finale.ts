import Matter from 'matter-js';
import { $, C, calm, clamp, fit, mouse, whileVisible } from './util';

const { Engine, Bodies, Body, Composite, Constraint, Query } = Matter;
type Thing = { b: Matter.Body; kind: number; r: number; f: string; blink: number };

// The whole cast falls in. Grab anyone and throw them.
export function finale() {
  const sec = $('#finale'), cv = $<HTMLCanvasElement>('#finale canvas'), s = fit(cv), c = s.c;
  const eng = Engine.create({ gravity: { x: 0, y: 1.5 } }), things: Thing[] = [];
  let walls: Matter.Body[] = [], grab: Matter.Constraint | null = null, W = 0, H = 0, started = false, queue = 0, wait = 0;
  const floor = () => H - 52;
  const build = () => { W = s.w; H = s.h; Composite.remove(eng.world, walls); walls = [Bodies.rectangle(W / 2, floor() + 100, W * 3, 200, { isStatic: true }), Bodies.rectangle(-100, H / 2, 200, H * 6, { isStatic: true }), Bodies.rectangle(W + 100, H / 2, 200, H * 6, { isStatic: true })]; Composite.add(eng.world, walls); };
  const cols = [C.butter, C.cobalt, C.pink, C.green, C.lilac, C.white, C.sky];
  const spawn = (i: number) => {
    const r = clamp(W / 20, 27, 72) * (0.72 + ((i * 37) % 10) / 14), kind = i % 5, x = W * (0.1 + ((i * 0.381966) % 1) * 0.8), y = -r * 2 - (i % 4) * 60, o = { restitution: 0.5, friction: 0.35, density: 0.001 };
    const b = kind === 0 ? Bodies.circle(x, y, r, o) : kind === 1 ? Bodies.rectangle(x, y, r * 1.8, r * 1.8, { ...o, chamfer: { radius: r * 0.35 } }) : kind === 2 ? Bodies.polygon(x, y, 3, r * 1.2, { ...o, chamfer: { radius: r * 0.18 } }) : kind === 3 ? Bodies.rectangle(x, y, r * 2.7, r * 1.2, { ...o, chamfer: { radius: r * 0.59 } }) : Bodies.polygon(x, y, 6, r * 1.08, { ...o, chamfer: { radius: r * 0.15 } });
    Body.setAngle(b, i * 1.3); Body.setAngularVelocity(b, ((i % 5) - 2) * 0.05);
    things.push({ b, kind, r, f: cols[(i * 3) % cols.length], blink: i * 0.7 }); Composite.add(eng.world, b);
  };
  const count = () => (W < 700 ? 15 : 21);
  const pos = (e: PointerEvent) => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  sec.addEventListener('pointerdown', (e) => {
    if ((e.target as Element).closest('a')) return;
    const p = pos(e), hit = Query.point(things.map((t) => t.b), p)[0];
    if (!hit) return;
    e.preventDefault(); sec.setPointerCapture(e.pointerId);
    grab = Constraint.create({ pointA: p, bodyB: hit, pointB: { x: p.x - hit.position.x, y: p.y - hit.position.y }, stiffness: 0.12, damping: 0.08, length: 0 }); Composite.add(eng.world, grab); sec.classList.add('grab');
  });
  sec.addEventListener('pointermove', (e) => { const p = pos(e); if (grab) grab.pointA = p; else if (e.pointerType === 'mouse') sec.classList.toggle('can', !!Query.point(things.map((t) => t.b), p)[0]); });
  sec.addEventListener('touchmove', (e) => { if (grab) e.preventDefault(); }, { passive: false });
  const drop = () => { if (grab) Composite.remove(eng.world, grab); grab = null; sec.classList.remove('grab'); };
  sec.addEventListener('pointerup', drop); sec.addEventListener('pointercancel', drop);

  const draw = (t: number, dt: number) => {
    if (Math.abs(W - s.w) > 1 || Math.abs(H - s.h) > 1) build();
    if (started && queue < count() && (wait -= dt) < 0) { spawn(queue++); wait = 0.075; }
    Engine.update(eng, Math.min(dt * 1000, 16.6));
    const box = cv.getBoundingClientRect(), mx = mouse.x - box.left, my = mouse.y - box.top;
    c.clearRect(0, 0, W, H);
    for (const q of things) {
      const { b, r, kind } = q, a = b.angle;
      if (b.position.y > H + 400 || b.position.x < -300 || b.position.x > W + 300) { Body.setPosition(b, { x: W / 2, y: -100 }); Body.setVelocity(b, { x: 0, y: 0 }); }
      c.fillStyle = q.f; c.beginPath();
      if (kind === 0) c.arc(b.position.x, b.position.y, r, 0, 7); else b.vertices.forEach((v, i) => (i ? c.lineTo(v.x, v.y) : c.moveTo(v.x, v.y)));
      c.closePath(); c.fill();
      const dx = mx - b.position.x, dy = my - b.position.y, d = Math.hypot(dx, dy) || 1, look = Math.min(1, d / 160) * r * 0.1, scared = grab?.bodyB === b, sh = (t + q.blink) % 3.6 < 0.13 ? 0.12 : 1;
      c.save(); c.translate(b.position.x, b.position.y); c.rotate(a);
      const lx = (Math.cos(-a) * dx - Math.sin(-a) * dy) / d, ly = (Math.sin(-a) * dx + Math.cos(-a) * dy) / d;
      const ink = q.f === C.cobalt ? '#fff' : C.ink; c.fillStyle = ink;
      for (const k of [-1, 1]) { c.beginPath(); c.ellipse(k * r * 0.27 + lx * look, -r * 0.08 + ly * look, r * 0.1 * (scared ? 1.35 : 1), r * 0.135 * sh * (scared ? 1.35 : 1), 0, 0, 7); c.fill(); }
      c.beginPath(); if (scared) { c.ellipse(lx * look, r * 0.27 + ly * look, r * 0.1, r * 0.13, 0, 0, 7); c.fill(); } else { c.strokeStyle = ink; c.lineWidth = r * 0.075; c.lineCap = 'round'; c.arc(lx * look, r * 0.13 + ly * look, r * 0.13, 0.15, Math.PI - 0.15); c.stroke(); }
      c.restore();
    }
  };
  build();
  if (calm) { started = true; for (let i = 0; i < count(); i++) { spawn(i); for (let n = 0; n < 12; n++) Engine.update(eng, 16); } for (let n = 0; n < 260; n++) Engine.update(eng, 16); const once = () => draw(1, 0.016); once(); new ResizeObserver(once).observe(cv); return; }
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { started = true; o.disconnect(); } }, { threshold: 0.35 }).observe(sec);
  whileVisible(sec, draw, '0px');
}
