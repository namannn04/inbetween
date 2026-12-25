import { $, asset, calm, clamp, lerp, progress, range, smooth, whileVisible } from './util';

const MAILS = [
  { id: 'welcome', tab: 'Welcome', kb: 504, h: 'Hello, and welcome', p: 'Your account is ready. Here’s a wave from everyone, and a quick look at where to begin.', b: 'Take a look around', c: '#FF4D2E' },
  { id: 'shipping', tab: 'Shipping', kb: 308, h: 'Your order is on the road', p: 'Three parcels, one careful driver. They should reach you on Thursday before noon.', b: 'Track your order', c: '#2B4CFF' },
  { id: 'reset', tab: 'Password reset', kb: 216, h: 'Let’s get you back in', p: 'Choose a new password with the button below. The link works for the next 30 minutes.', b: 'Choose a password', c: '#007D5A' },
];

export function email() {
  const sec = $('#email'), mail = $('.mail'), tabs = $('.tabs'), weight = $('.weight');
  const env = $('.env-front'), back = $('.env-back'), flap = $('.env-flap');
  let cur = -1, flip = 0;
  const show = (i: number) => {
    if (i === cur) return;
    const m = MAILS[i], swap = () => {
      mail.innerHTML = `<img src="${asset(`email/${m.id}.gif`)}" width="600" height="320" alt="Animated ${m.tab.toLowerCase()} email header" /><h3>${m.h}</h3><p>${m.p}</p><span class="mail-btn" style="background:${m.c}">${m.b}</span>`;
      weight.textContent = `${m.tab}: 600 × 320 GIF, ${m.kb} KB`;
    };
    [...tabs.children].forEach((b, n) => b.setAttribute('aria-pressed', String(n === i)));
    if (cur < 0 || calm) swap(); else { flip = 1; setTimeout(swap, 190); }
    cur = i;
  };
  MAILS.forEach((m, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = m.tab; b.onclick = () => show(i); tabs.append(b); });
  show(0);
  let P = 0;
  const draw = (t: number, dt: number) => {
    P = calm ? 1 : lerp(P, progress(sec), 1 - Math.exp(-dt * 10));
    const open = smooth(range(P, 0.08, 0.3)), rise = smooth(range(P, 0.26, 0.6)), away = smooth(range(P, 0.5, 0.82)), h = mail.offsetHeight, eh = back.offsetHeight;
    flip = Math.max(0, flip - dt * 2.6);
    const f = Math.sin(clamp(flip) * Math.PI), wob = Math.sin(t * 1.6) * (1 - open) * 1.6 + (P < 0.08 ? Math.sin(t * 14) * Math.max(0, Math.sin(t * 1.4)) * 1.2 : 0);
    const drop = away * innerHeight * 0.95;
    back.style.transform = env.style.transform = `translateY(${drop}px) rotate(${wob + away * -7}deg)`;
    flap.style.transform = `translateY(${drop}px) rotate(${wob + away * -7}deg) perspective(1200px) rotateX(${open * 180}deg)`;
    flap.style.zIndex = open > 0.5 ? '1' : '5';
    flap.classList.toggle('open', open > 0.5);
    // the letter starts tucked inside, then settles in the middle of the screen
    const inside = Math.max(0, h - eh + 22), y = lerp(0, -(eh * 0.5), rise) + lerp(0, eh - h / 2 - 12, away), s = lerp(0.9, 1, rise);
    mail.style.transform = `translateY(${y}px) rotate(${wob * (1 - rise) + f * 3}deg) rotateY(${flip > 0 ? (flip > 0.5 ? (1 - flip) * 180 : -flip * 180) : 0}deg) scale(${s})`;
    mail.style.clipPath = away > 0.02 ? 'none' : `inset(0 0 ${inside * (1 - away)}px 0 round 18px)`;
  };
  if (calm) draw(0, 0.016); else whileVisible(sec, draw, '0px');
}
