import lottie, { type AnimationItem } from 'lottie-web/build/player/lottie_light';
import sizes from './sizes.json';
import { $, C, asset, calm } from './util';

type Json = any;
const S = sizes as Record<string, { kb: number; gz: number; frames: number }>;
const cache = new Map<string, Promise<Json>>();
export const load = (n: string): Promise<Json> => {
  if (!cache.has(n)) cache.set(n, fetch(asset(`lottie/${n}.json`)).then((r) => { if (!r.ok) throw new Error(n); return r.json(); }));
  return cache.get(n)!.then((j) => structuredClone(j));
};
export const make = (container: Element, data: Json, o: { loop?: boolean; autoplay?: boolean; cover?: boolean } = {}) =>
  lottie.loadAnimation({ container, animationData: data, renderer: 'svg', loop: o.loop ?? true, autoplay: o.autoplay ?? true, rendererSettings: { preserveAspectRatio: o.cover ? 'xMidYMax slice' : 'xMidYMid meet' } });

// id, name, where it goes, tile colour, tile shape
const ITEMS: [string, string, string, string, string?][] = [
  ['hello', 'Welcome', 'First screen, first email, first hello.', C.lilac, 'big'],
  ['sent', 'Message sent', 'After a form or a contact page.', C.pink],
  ['success', 'Success', 'Payment done, booking made, task finished.', '#FFF'],
  ['email-shipping', 'On its way', 'Order tracking and shipping pages.', C.sky, 'wide'],
  ['lost', 'Nothing here', 'A 404 page or an empty search.', '#4A3B8F'],
  ['launch', 'Launch', 'Onboarding, upgrades and big releases.', '#FFE08A'],
  ['bag', 'Add to bag', 'Shops, carts and wish lists.', '#BFE9DC'],
  ['alert', 'New alert', 'Notifications and reminders.', C.cobalt],
  ['loader', 'Loading', 'Any wait longer than a second.', '#FFD9C9'],
  ['secure', 'Locked', 'Sign up, passwords and privacy.', C.pink],
  ['savings', 'Savings', 'Finance, rewards and cashback.', '#BBD0FF'],
  ['grow', 'Growing', 'Progress, habits and slow, steady wins.', '#D9F2C4'],
];

export function library() {
  const grid = $('.grid');
  const io = new IntersectionObserver((es) => es.forEach(async (e) => {
    const el = e.target as HTMLElement & { an?: AnimationItem | null };
    if (e.isIntersecting && el.an === undefined) {
      el.an = null;
      const d = await load(el.dataset.id!);
      el.an = make($('.art', el), d, { autoplay: !calm, cover: el.classList.contains('wide') });
      if (calm) el.an.goToAndStop(d.op * 0.62, true);
    } else if (el.an && !calm) e.isIntersecting ? el.an.play() : el.an.pause();
  }), { rootMargin: '15%' });
  ITEMS.forEach(([id, name, , bg, size], i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = `tile ${size ?? ''}`; b.dataset.id = id; b.style.setProperty('--bg', bg);
    if (bg === C.cobalt || id === 'lost') b.classList.add('dark');
    b.innerHTML = `<span class="art"></span><span class="name">${name}</span>`;
    b.onclick = () => inspect(i, b);
    grid.append(b); io.observe(b);
  });
}

// ---------- inspector ----------
const hex = (c: number[]) => '#' + c.slice(0, 3).map((v) => Math.round(v * 255).toString(16).padStart(2, '0')).join('').toUpperCase();
const un = (h: string) => [1, 3, 5].map((i) => +(parseInt(h.slice(i, i + 2), 16) / 255).toFixed(4)).concat(1);
function paints(j: Json, out: number[][] = []): number[][] {
  if (Array.isArray(j)) j.forEach((x) => paints(x, out));
  else if (j && typeof j === 'object') {
    if ((j.ty === 'fl' || j.ty === 'st') && j.c) j.c.a ? j.c.k.forEach((q: Json) => out.push(q.s)) : out.push(j.c.k);
    Object.values(j).forEach((v) => paints(v, out));
  }
  return out;
}

let an: AnimationItem | null = null, speed = 1, url = '', ticket = 0;
async function inspect(i: number, from: HTMLElement) {
  const [id, name, use, bg] = ITEMS[i], dlg = $<HTMLDialogElement>('.inspector'), stage = $('.ins-stage'), mine = ++ticket;
  const range = $<HTMLInputElement>('.scrub input'), out = $('.scrub output'), play = $('.ins-play'), dl = $<HTMLAnchorElement>('.ins-foot a');
  const data = await load(id);
  if (mine !== ticket) return;
  stage.style.background = bg; $('#ins-title').textContent = name; $('.ins-use').textContent = use;
  $('.ins-foot span').textContent = `${S[id].kb} KB, or ${S[id].gz} KB gzipped`;
  range.max = String(data.op - 1); dl.download = `${id}.json`;

  const mount = (at = 0, playing = true) => {
    an?.destroy(); stage.innerHTML = '';
    an = make(stage, structuredClone(data), { autoplay: false });
    an.setSpeed(speed);
    playing ? an.goToAndPlay(at, true) : an.goToAndStop(at, true);
    an.addEventListener('enterFrame', () => { const f = Math.floor(an!.currentFrame); range.value = String(f); out.textContent = `${f} / ${data.op}`; });
    state(playing);
    URL.revokeObjectURL(url); url = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: 'application/json' })); dl.href = url;
  };
  const state = (p: boolean) => { play.classList.toggle('on', p); play.setAttribute('aria-label', p ? 'Pause' : 'Play'); };
  play.onclick = () => { const p = an!.isPaused; p ? an!.play() : an!.pause(); state(p); };
  range.oninput = () => { an!.goToAndStop(+range.value, true); state(false); out.textContent = `${range.value} / ${data.op}`; };

  const sp = $('.speeds'); sp.innerHTML = '';
  for (const s of [0.25, 0.5, 1, 2]) {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = `${s}×`; b.setAttribute('aria-pressed', String(s === speed));
    b.onclick = () => { speed = s; an!.setSpeed(s); [...sp.children].forEach((c) => c.setAttribute('aria-pressed', String(c === b))); };
    sp.append(b);
  }
  const box = $('.colours div'), groups = new Map<string, number[][]>(); box.innerHTML = '';
  for (const p of paints(data)) { const h = hex(p); groups.has(h) ? groups.get(h)!.push(p) : groups.set(h, [p]); }
  for (const [h, refs] of [...groups].sort((a, b) => b[1].length - a[1].length)) {
    const inp = document.createElement('input'); inp.type = 'color'; inp.value = h.toLowerCase(); inp.setAttribute('aria-label', `Change ${h}`);
    let raf = 0;
    inp.oninput = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { const v = un(inp.value); refs.forEach((r) => v.forEach((q, n) => { r[n] = q; })); mount(an!.currentFrame, !an!.isPaused); }); };
    box.append(inp);
  }
  dlg.onclose = () => { ticket++; an?.destroy(); an = null; stage.innerHTML = ''; document.dispatchEvent(new Event('unlock')); from.focus({ preventScroll: true }); };
  dlg.onclick = (e) => { if (e.target === dlg) dlg.close(); };
  $('.close', dlg).onclick = () => dlg.close();
  document.dispatchEvent(new Event('lock'));
  dlg.showModal(); mount(calm ? Math.round(data.op * 0.6) : 0, !calm);
}

// ---------- icons ----------
const ICONS = [['i-menu', 'Menu'], ['i-heart', 'Like'], ['i-play', 'Play'], ['i-save', 'Save'], ['i-download', 'Download'], ['i-toggle', 'Switch'], ['i-add', 'Add'], ['i-eye', 'Show or hide']];
export function icons() {
  const row = $('.icon-row');
  ICONS.forEach(([id, label], i) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'ic'; b.setAttribute('aria-label', label); b.setAttribute('aria-pressed', 'false');
    row.append(b);
    let on = false, touched = false, a: AnimationItem | undefined;
    const flip = () => { if (!a) return; on = !on; b.setAttribute('aria-pressed', String(on)); a.playSegments(on ? [0, 30] : [30, 60], true); };
    load(id).then((d) => { a = make(b, d, { loop: false, autoplay: false }); });
    b.onclick = () => { touched = true; flip(); };
    // A first wave across the row shows that they react.
    if (!calm) new IntersectionObserver(([e], o) => { if (!e.isIntersecting) return; o.disconnect(); setTimeout(() => { if (touched) return; flip(); setTimeout(() => { if (!touched) flip(); }, 900); }, 350 + i * 90); }, { threshold: 0.8 }).observe(b);
  });
}
