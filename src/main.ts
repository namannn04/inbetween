import '@fontsource-variable/anybody/wdth.css';
import '@fontsource-variable/instrument-sans';
import 'lenis/dist/lenis.css';
import './style.css';
import Lenis from 'lenis';
import { $$, calm, frame } from './util';
import { hero } from './hero';
import { library } from './library';
import { icons } from './icons';
import { email } from './email';
import { ride } from './ride';
import { curve } from './curve';
import { films } from './films';
import { finale } from './finale';
import { seams } from './seam';
import { timeline } from './timeline';

const lenis = calm ? null : new Lenis({ lerp: 0.11, anchors: true });

// Headings: every letter stretches in from its narrowest width.
for (const h of $$('h2.wide')) {
  const text = h.innerText.replace(/\s+/g, ' ');
  let n = 0;
  h.innerHTML = h.innerHTML.split(/<br\s*\/?>/).map((l) => `<span class="ln" aria-hidden="true">${l.trim().split(' ').map((w) => `<span class="w">${[...w].map((c) => `<i style="--i:${n++}">${c}</i>`).join('')}</span>`).join(' ')}</span>`).join('');
  h.setAttribute('aria-label', text);
  new IntersectionObserver(([e]) => h.classList.toggle('in', e.isIntersecting), { threshold: 0.4 }).observe(h);
}

hero(); library(); icons(); email(); ride(); curve(); films(); finale(); seams();
timeline(lenis);

// Grabbing the scrollbar takes over from any glide still running.
addEventListener('pointerdown', (e) => { if (e.clientX >= document.documentElement.clientWidth) lenis?.scrollTo(scrollY, { immediate: true, force: true }); });
document.addEventListener('goto', (e) => lenis?.scrollTo((e as CustomEvent<number>).detail, { duration: 1.3 }));
document.addEventListener('lock', () => lenis?.stop());
document.addEventListener('unlock', () => lenis?.start());
const loop = (t: number) => { lenis?.raf(t); frame(t); requestAnimationFrame(loop); };
requestAnimationFrame(loop);
