import { $, C, Spring, calm, clamp, whileVisible } from './util';

// Every room pours into the next: the edge swells with scroll speed, then settles flat.
export function seams() {
  if (calm) return;
  let last = scrollY, vel = 0;
  const all = [['#hero', '#F1EEFC'], ['#icons', C.cobalt], ['#email', '#FF9CC8'], ['#curve', C.ink], ['#films', C.tomato]].map(([id, col]) => {
    const sec = $(id), svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'seam'); svg.setAttribute('viewBox', '0 0 100 240'); svg.setAttribute('preserveAspectRatio', 'none'); svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = `<path fill="${col}"/>`; sec.append(svg);
    return { sec, path: svg.firstElementChild!, h: new Spring(0, 130, 9), lean: new Spring(50, 60, 9) };
  });
  whileVisible(document.body, (_t, dt) => {
    vel = vel * 0.8 + ((scrollY - last) / dt) * 0.2; last = scrollY;
    for (const s of all) {
      const b = s.sec.getBoundingClientRect().bottom / innerHeight;
      if (b < -0.2 || b > 1.3) continue;
      const env = Math.sin(clamp(1 - b) * Math.PI), h = clamp(s.h.step(dt, env * (70 + clamp(Math.abs(vel) / 14, 0, 130))), 0, 118 + 100 * env), x = s.lean.step(dt, 50 + clamp(vel / 90, -22, 22));
      s.path.setAttribute('d', `M0 240V${240 - h * 0.05}C${x * 0.5} ${240 - h * 1.15} ${50 + x * 0.5} ${240 - h * 1.15} 100 ${240 - h * 0.05}V240Z`);
    }
  });
}
