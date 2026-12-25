import type Lenis from 'lenis';
import { $, $$, clamp } from './util';

// The page is a timeline: sections are clips, the scrollbar is the playhead.
export function timeline(lenis: Lenis | null) {
  const track = $('.bar-track'), clips = $('.clips'), line = $('.head-line'), time = $('.bar-time'), btn = $('.bar-play'), big = $('#play-page');
  const secs = $$('[data-clip]'), max = () => document.documentElement.scrollHeight - innerHeight;
  let playing = false, drag = false;
  const els = secs.map((s) => { const d = document.createElement('div'); d.style.background = s.dataset.tint!; d.innerHTML = `<span>${s.dataset.clip}</span>`; clips.append(d); return d; });
  const layout = () => { const m = max(), tops = secs.map((s) => clamp((s.offsetTop - (s === secs[0] ? 0 : innerHeight * 0.5)) / m)); els.forEach((e, i) => { const a = i ? tops[i] : 0, b = tops[i + 1] ?? 1; e.style.left = `${a * 100}%`; e.style.width = `${(b - a) * 100}%`; });
    els.forEach((e) => e.classList.toggle('tight', (e.firstElementChild as HTMLElement).offsetWidth + 18 > e.clientWidth)); update(); };
  const update = () => { const p = clamp(scrollY / Math.max(1, max())); line.style.left = `${p * 100}%`; time.textContent = String(Math.round(scrollY / 8)).padStart(4, '0'); track.setAttribute('aria-valuenow', String(Math.round(p * 100))); const i = Math.max(0, els.findIndex((e) => p < parseFloat(e.style.left) / 100 + parseFloat(e.style.width) / 100 - 0.0001)); const n = p > 0.999 ? els.length - 1 : i; els.forEach((e, k) => e.classList.toggle('now', k === n)); track.setAttribute('aria-valuetext', secs[n].dataset.clip!); };
  const to = (y: number, now = false) => (lenis ? lenis.scrollTo(y, { immediate: now, force: true }) : scrollTo(0, y));
  const stop = () => { if (!playing) return; playing = false; btn.classList.remove('on'); btn.setAttribute('aria-label', 'Play the page'); to(scrollY, true); };
  const start = () => { if (!lenis) return; if (scrollY > max() - 10) to(0, true); playing = true; btn.classList.add('on'); btn.setAttribute('aria-label', 'Pause the page'); lenis.scrollTo(max(), { duration: Math.max(1, (max() - lenis.scroll) / 430), easing: (t) => t, onComplete: () => { playing = false; btn.classList.remove('on'); } }); };
  btn.onclick = () => (playing ? stop() : start()); big.onclick = start;
  if (!lenis) { btn.hidden = true; big.hidden = true; }
  for (const n of ['wheel', 'touchstart'] as const) addEventListener(n, stop, { passive: true });
  addEventListener('keydown', (e) => { if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', ' ', 'Home', 'End'].includes(e.key) && !(e.target as Element).closest('button')) stop(); });
  const seek = (e: PointerEvent) => { const r = track.getBoundingClientRect(); to(clamp((e.clientX - r.left) / r.width) * max(), true); };
  track.addEventListener('pointerdown', (e) => { stop(); drag = true; track.setPointerCapture(e.pointerId); track.classList.add('drag'); seek(e); });
  track.addEventListener('pointermove', (e) => { if (drag) seek(e); });
  for (const n of ['pointerup', 'pointercancel'] as const) track.addEventListener(n, () => { drag = false; track.classList.remove('drag'); });
  track.addEventListener('keydown', (e) => { const d = ({ ArrowRight: 0.02, ArrowLeft: -0.02, ArrowUp: 0.02, ArrowDown: -0.02 } as Record<string, number>)[e.key]; if (d) { e.preventDefault(); to(scrollY + d * max(), true); } });
  addEventListener('scroll', update, { passive: true }); new ResizeObserver(layout).observe(document.body); layout();
}
