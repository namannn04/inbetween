import type { AnimationItem } from 'lottie-web/build/player/lottie_light';
import { load, make } from './library';
import { $, C, Spring, asset, calm, fit, lerp, mouse, progress, range, smooth, whileVisible } from './util';
import { flock, reset, shipping, welcome, type View } from './world';

const MAILS = [
  { id: 'welcome', tab: 'Welcome', kb: 504, op: 144, draw: welcome, h: 'Hello, and welcome', p: 'Your account is ready. Here’s a wave from everyone, and a quick look at where to begin.', b: 'Take a look around', c: '#FF4D2E' },
  { id: 'shipping', tab: 'Shipping', kb: 308, op: 120, draw: shipping, h: 'Your order is on the road', p: 'Three parcels, one careful driver. They should reach you on Thursday before noon.', b: 'Track your order', c: '#2B4CFF' },
  { id: 'reset', tab: 'Password reset', kb: 216, op: 200, draw: reset, h: 'Let’s get you back in', p: 'Choose a new password with the button below. The link works for the next 30 minutes.', b: 'Choose a password', c: '#007D5A' },
];
// scroll: open the envelope, one stretch for each email, then fold and fly
const STOP = [0.3, 0.5, 0.69, 0.87], FOLD = 0.88;

export function email() {
  const sec = $('#email'), stick = $('.stick', sec), mail = $('.mail'), tabs = $('.tabs'), copy = $('.email-copy'), weight = $('.weight'), env = $('.env'), front = $('.env-front'), back = $('.env-back'), flap = $('.env-flap');
  const mk = (cls: string) => { const c = document.createElement('canvas'); c.className = cls; c.setAttribute('aria-hidden', 'true'); stick.prepend(c); return fit(c); };
  const B = mk('room'), F = mk('air');
  mail.innerHTML = `<div class="shot">${MAILS.map(() => '<div></div>').join('')}</div><h3></h3><p></p><span class="mail-btn"></span>`;
  const shot = $('.shot', mail), art: (AnimationItem | null)[] = [null, null, null];
  const start = () => MAILS.forEach((m, i) => load(`email-${m.id}`).then((d) => { art[i] = make(shot.children[i], d, { loop: false, autoplay: false }); if (calm) draw(1, 0.016); }));
  new IntersectionObserver(([e], io) => { if (e.isIntersecting) { io.disconnect(); start(); } }, { rootMargin: '120%' }).observe(sec);

  let cur = 0, shown = -1, P = 0, flip = 0, clock = 0;
  let rooms: { id: number; k: number }[] = [{ id: -1, k: 1 }];
  const pop = new Spring(1, 210, 13), pupil = [new Spring(0, 90, 13), new Spring(0, 90, 13)];
  const fillCard = () => {
    const m = MAILS[cur]; shown = cur;
    $('h3', mail).textContent = m.h; $('p', mail).textContent = m.p; const b = $('.mail-btn', mail); b.textContent = m.b; b.style.background = m.c;
    [...shot.children].forEach((e, i) => { (e as HTMLElement).style.visibility = i === cur ? 'inherit' : 'hidden'; });
  };
  const choose = (i: number) => {
    if (i === cur && shown >= 0) return; cur = i;
    [...tabs.children].forEach((b, n) => b.setAttribute('aria-pressed', String(n === i)));
    weight.innerHTML = `<a href="${asset(`email/${MAILS[i].id}.gif`)}" download>Get the GIF</a> 600 × 320, ${MAILS[i].kb} KB`;
    if (shown < 0 || calm) fillCard(); else flip = 1;
  };
  MAILS.forEach((m, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = m.tab; b.onclick = () => { if (calm) { choose(i); draw(1, 0.016); } else document.dispatchEvent(new CustomEvent('goto', { detail: sec.offsetTop + ((STOP[i] + STOP[i + 1]) / 2 + 0.01) * (sec.offsetHeight - innerHeight) })); }; tabs.append(b); });
  choose(0);

  const eyes = [...front.querySelectorAll('.pup')], mouth = $('.mouth', front), lids = $('.lids', front);
  const room = (id: number, v: View, f: number, t: number, map: [number, number, number]) => {
    const c = B.c; c.save(); c.translate(map[0], map[1]); c.scale(map[2], map[2]); MAILS[id].draw(c, v, f, t); c.restore();
  };

  const plane = (g: number, x: number, y: number, size: number) => { // a loop, then away
    const w = F.w, h = F.h, at = (q: number): [number, number] => { const u = q * q * (1.6 - 0.6 * q), a = TAU * smooth(range(q, 0.26, 0.68)), R = Math.min(w, h) * 0.23, bx = (1 - u) ** 2 * x + 2 * u * (1 - u) * (x + w * 0.05) + u * u * (w + 220), by = (1 - u) ** 2 * y + 2 * u * (1 - u) * (y + h * 0.05) + u * u * -160; return [bx + Math.sin(a) * R, by - (1 - Math.cos(a)) * R]; };
    const c = F.c, [px, py] = at(g), [qx, qy] = at(Math.min(1.02, g + 0.012)), dir = Math.atan2(qy - py, qx - px), rot = lerp(-0.42, dir, smooth(range(g, 0, 0.12)));
    c.strokeStyle = C.ink; c.lineWidth = 5; c.lineCap = 'round'; c.setLineDash([3, 17]); c.beginPath(); const from = Math.max(0, g - 0.45); for (let q = from; q <= g; q += 0.008) c.lineTo(...at(q)); c.stroke(); c.setLineDash([]);
    c.save(); c.translate(px, py); c.rotate(rot); const s = size / 200; c.scale(s, s);
    const p = (f: string, ...a: number[]) => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < a.length; i += 2) c.lineTo(a[i], a[i + 1]); c.fill(); };
    p('#C9BFEF', 110, 0, -62, 12, -40, 62); p('#fff', 110, 0, -96, -70, -62, 12); p('#E9E4FB', 110, 0, -62, 12, -84, 40); p(C.tomato, -96, -70, -76, -62, -46, 11, -62, 12); c.restore();
  };
  const TAU = Math.PI * 2;

  const draw = (t: number, dt: number) => {
    P = calm ? 0.42 : lerp(P, progress(sec), 1 - Math.exp(-dt * 10)); clock += dt;
    const open = smooth(range(P, 0.05, 0.13)), rise = smooth(range(P, 0.11, 0.23)), away = smooth(range(P, 0.2, 0.31)), fold = calm ? 0 : range(P, FOLD, 0.93), fly = calm ? 0 : range(P, 0.925, 1);
    if (!calm) { const want = P >= STOP[2] ? 2 : P >= STOP[1] ? 1 : 0; if (want !== cur) choose(want); }

    // card
    const h = mail.offsetHeight, eh = back.offsetHeight, was = flip; flip = Math.max(0, flip - dt * 2.5);
    if (was > 0.5 && flip <= 0.5) { fillCard(); pop.v += 3; }
    const bump = calm ? 1 : pop.step(dt, 1), knock = P < 0.05 ? Math.max(0, Math.sin(t * 1.5)) ** 4 : 0, wob = Math.sin(t * 1.6) * (1 - open) * 1.8 + Math.sin(t * 27) * knock * 2.2, hopY = (1 - open) * -Math.abs(Math.sin(t * 5.2)) * 26 * knock;
    const drop = away * innerHeight * 1.05, inside = Math.max(0, h - eh + 26), y = lerp(0, -(eh * 0.5), rise) + lerp(0, eh - h / 2 - 12, away), s = lerp(0.9, 1, rise) * bump * lerp(1, 0.36, smooth(fold));
    back.style.transform = front.style.transform = `translateY(${drop + hopY}px) rotate(${wob + away * -13}deg)`;
    flap.style.transform = `translateY(${drop + hopY}px) rotate(${wob + away * -13}deg) perspective(1200px) rotateX(${open * 180}deg)`;
    flap.style.zIndex = open > 0.5 ? '1' : '5'; flap.classList.toggle('open', open > 0.5);
    mail.style.transform = `translateY(${y + (1 - rise) * hopY}px) perspective(1400px) rotate(${wob * (1 - rise) - 24 * smooth(fold)}deg) rotateY(${flip > 0 ? (flip > 0.5 ? (1 - flip) * 180 : -flip * 180) : 0}deg) scale(${s})`;
    const dart = [[100, 47], [2, 8], [17, 52], [7, 68], [27, 81]], rect = [[100, 0], [0, 0], [0, 60], [0, 100], [100, 100]], ff = smooth(range(fold, 0.15, 0.9));
    mail.style.clipPath = fold > 0 ? `polygon(${rect.map((q, i) => `${lerp(q[0], dart[i][0], ff)}% ${lerp(q[1], dart[i][1], ff)}%`).join()})` : away > 0.02 ? 'none' : `inset(0 0 ${inside}px 0 round 22px)`;
    mail.style.setProperty('--fold', String(smooth(range(fold, 0, 0.55)))); mail.style.visibility = fly > 0 ? 'hidden' : 'visible';

    // the envelope is somebody: looks at you, blinks, and gasps when it opens
    const r = env.getBoundingClientRect(), dx = mouse.x - r.left - r.width / 2, dy = mouse.y - r.top - r.height * 0.75, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 160) * 7;
    const ex = pupil[0].step(dt, lerp((dx / d) * k, 0, open)), ey = pupil[1].step(dt, lerp((dy / d) * k, -8, open));
    eyes.forEach((e) => e.setAttribute('transform', `translate(${ex} ${ey})`)); lids.setAttribute('transform', `translate(0 268) scale(1 ${t % 3.3 < 0.13 ? 0.12 : 1 + open * 0.16}) translate(0 -268)`);
    const o = smooth(range(open, 0.1, 0.8)); mouth.setAttribute('d', `M${lerp(262, 268, o)} ${lerp(286, 290, o)}Q280 ${lerp(289, 276, o)} ${lerp(298, 292, o)} ${lerp(286, 290, o)}Q280 ${lerp(310, 312, o)} ${lerp(262, 268, o)} ${lerp(286, 290, o)}Z`);

    // rooms: the header's frame grows until it is the whole screen
    const lit = P > 0.225 ? cur : -1, top = rooms[rooms.length - 1];
    if (top.id !== lit && (lit < 0 || shown === lit || calm)) rooms.push({ id: lit, k: calm ? 1 : 0 });
    sec.classList.toggle('lit', lit >= 0);
    rooms.forEach((q) => { q.k = Math.min(1, q.k + dt / 0.95); });
    const full = rooms.map((q) => q.k >= 1).lastIndexOf(true); if (full > 0) rooms = rooms.slice(full);
    const st = stick.getBoundingClientRect(), base = env.offsetWidth, hw = shot.offsetWidth, hh = (hw * 640) / 1200, cx = r.left - st.left + base / 2, hy = r.top - st.top + 12 + shot.offsetTop + lerp(h / 2, h / 2, 1) - h / 2 + y, z = hw / 1200, map: [number, number, number] = [cx - hw / 2, hy, z];
    const v: View = { l: -map[0] / z, r: (B.w - map[0]) / z, t: -map[1] / z, b: (B.h - map[1]) / z }, c = B.c;
    const cb = copy.getBoundingClientRect(), keep = new DOMRect(cb.left - st.left, cb.top - st.top, cb.width, cb.height);
    for (const q of rooms) {
      const e = 1 - (1 - q.k) ** 3.2; c.save();
      if (q.k < 1) { const l = lerp(map[0], -40, e), tp = lerp(hy, -40, e), rr = lerp(map[0] + hw, B.w + 40, e), bb = lerp(hy + hh, B.h + 40, e); c.fillStyle = '#fff'; c.beginPath(); const fr = 12 * (1 - e); c.roundRect(l - fr, tp - fr, rr - l + fr * 2, bb - tp + fr * 2, 30); c.fill(); c.beginPath(); c.roundRect(l, tp, rr - l, bb - tp, 24); c.clip(); }
      if (q.id < 0) flock(c, B.w, B.h, cx, r.top - st.top + r.height / 2, Math.min(base * 1.15, B.w * 0.9), t, smooth(range(P, 0.08, 0.26)), keep); else room(q.id, v, (clock * 60) % MAILS[q.id].op, t, map);
      c.restore();
    }
    const m = MAILS[shown], an = art[shown]; if (an && (rise > 0 || calm)) an.goToAndStop((clock * 60) % m.op, true);
    F.c.clearRect(0, 0, F.w, F.h); if (fly > 0) plane(fly, cx, hy - shot.offsetTop + h / 2, hw * 0.36);
  };
  if (calm) { draw(1, 0.016); new ResizeObserver(() => draw(1, 0)).observe(stick); } else whileVisible(sec, draw, '0px');
}
