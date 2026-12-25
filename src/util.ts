export const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector(s) as T;
export const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll(s)] as T[];
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const range = (v: number, a: number, b: number) => clamp((v - a) / (b - a));
export const smooth = (t: number) => t * t * (3 - 2 * t);
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const asset = (p: string) => import.meta.env.BASE_URL + p;

export const C = {
  ink: '#1C1433', white: '#FFFFFF', pink: '#FFB3DA', tomato: '#FF4D2E', cobalt: '#2B4CFF', butter: '#FFC933',
  green: '#00A878', lilac: '#C7B6FF', sky: '#A6DBFF', rose: '#F47FB9', gold: '#F0A400', brick: '#D63518', navy: '#1B32B8',
};

export const mouse = { x: innerWidth / 2, y: innerHeight * 0.4, vx: 0, vy: 0 };
addEventListener('pointermove', (e) => { mouse.vx = e.clientX - mouse.x; mouse.vy = e.clientY - mouse.y; mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });

// One loop for the whole page. A scene only runs while its element is near the screen.
type Scene = { on: boolean; fn: (t: number, dt: number) => void };
const scenes = new Set<Scene>();
export function whileVisible(el: Element, fn: Scene['fn'], margin = '10%') {
  const s: Scene = { on: false, fn };
  scenes.add(s);
  new IntersectionObserver(([e]) => { s.on = e.isIntersecting; }, { rootMargin: margin }).observe(el);
}
let last = 0;
export function frame(ms: number) {
  const t = ms / 1000, dt = Math.min(0.034, t - last || 0.016);
  last = t;
  for (const s of scenes) if (s.on) s.fn(t, dt);
}

export class Spring {
  v = 0;
  constructor(public x = 0, public k = 170, public d = 14, public to = x) {}
  step(dt: number, to = this.to) {
    this.to = to;
    const h = dt / 2;
    for (let i = 0; i < 2; i++) { this.v += (-this.k * (this.x - to) - this.d * this.v) * h; this.x += this.v * h; }
    return this.x;
  }
}

export function fit(cv: HTMLCanvasElement) {
  const c = cv.getContext('2d')!, s = { w: 0, h: 0, c };
  const r = () => {
    const d = Math.min(devicePixelRatio || 1, 2);
    s.w = cv.clientWidth; s.h = cv.clientHeight;
    cv.width = s.w * d; cv.height = s.h * d; c.setTransform(d, 0, 0, d, 0, 0);
  };
  new ResizeObserver(r).observe(cv); r();
  return s;
}

// 0 when the section's top reaches the top of the screen, 1 when its last screen is reached.
export const progress = (el: HTMLElement) => clamp(-el.getBoundingClientRect().top / Math.max(1, el.offsetHeight - innerHeight));
