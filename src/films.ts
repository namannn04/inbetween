import { $, asset, calm } from './util';

const F = [
  ['liquid-morph', 'Liquid morph', 'Blobs merge, drip and settle into letters.'],
  ['3d-flip', '3D flip', 'Forty panels turn in waves, a new word each time.'],
  ['infinite-zoom', 'Infinite zoom', 'Every frame has the next one waiting inside it.'],
  ['kinetic-typography', 'Kinetic type', 'Thirteen words, each with its own way of moving.'],
  ['halftone', 'Halftone', 'A print screen of dots that comes alive.'],
  ['particles', 'Particles', 'Nine thousand points find their place.'],
  ['slit-scan', 'Slit-scan', 'Time slides sideways through the picture.'],
  ['glitch', 'Glitch', 'A worn-out tape that knows when to behave.'],
];
export function films() {
  const v = $<HTMLVideoElement>('.screen video'), ul = $('.reel'), btns: HTMLButtonElement[] = [];
  let cur = -1, seen = false;
  const pick = (i: number) => {
    if (i === cur) return; cur = i;
    btns.forEach((b, n) => b.setAttribute('aria-pressed', String(n === i)));
    v.poster = asset(`films/${F[i][0]}.jpg`); v.src = asset(`films/${F[i][0]}.mp4`); v.setAttribute('aria-label', F[i][1]);
    if (seen && !calm) v.play().catch(() => { v.controls = true; });
    $('.screen').animate([{ transform: 'scale(.965)' }, { transform: 'scale(1)' }], { duration: 520, easing: 'cubic-bezier(.3,1.6,.5,1)' });
  };
  F.forEach(([, n, d], i) => { const li = document.createElement('li'), b = document.createElement('button'); b.type = 'button'; b.innerHTML = `<b>${n}</b><span>${d}</span>`; b.onclick = () => pick(i); b.onpointerenter = (e) => { if (e.pointerType === 'mouse') pick(i); }; b.onfocus = () => pick(i); btns.push(b); li.append(b); ul.append(li); });
  if (calm) v.controls = true; else v.onended = () => pick((cur + 1) % F.length);
  pick(0);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (calm) return; seen ? v.play().catch(() => { v.controls = true; }) : v.pause(); }, { threshold: 0.25 }).observe(v);
}
