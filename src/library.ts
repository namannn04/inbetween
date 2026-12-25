import lottie, { type AnimationItem } from 'lottie-web/build/player/lottie_light';
import sizes from './sizes.json';
import { $, $$, C, asset, calm } from './util';

type Json = any;
const S = sizes as Record<string, { kb: number; gz: number; frames: number; v: string }>;
// The version in the address changes with the file, so a browser can never
// pair new code with an old animation from its cache.
const cache = new Map<string, Promise<Json>>();
export const load = (n: string): Promise<Json> => {
  if (!cache.has(n)) cache.set(n, fetch(asset(`lottie/${n}.json?v=${S[n].v}`)).then((r) => { if (!r.ok) throw new Error(n); return r.json(); }));
  return cache.get(n)!.then((j) => structuredClone(j));
};
export const make = (container: Element, data: Json, o: { loop?: boolean; autoplay?: boolean; cover?: boolean } = {}) =>
  lottie.loadAnimation({ container, animationData: data, renderer: 'svg', loop: o.loop ?? true, autoplay: o.autoplay ?? true, rendererSettings: { preserveAspectRatio: o.cover ? 'xMidYMax slice' : 'xMidYMid meet' } });

// id, name, where it goes, tile colour, group, tile shape. Every group fills
// whole rows on both the 4 and the 2 column grid.
const ITEMS: [string, string, string, string, string, string?][] = [
  ['hello', 'Welcome', 'First screen, first email, first hello.', C.lilac, 'talk', 'big'],
  ['sent', 'Message sent', 'After a form or a contact page.', C.pink, 'talk'],
  ['success', 'Success', 'Payment done, booking made, task finished.', '#FFF', 'shop'],
  ['scene-work', 'Late night', 'Blog covers, about pages and “we’re on it” screens.', '#4A3B8F', 'scene', 'wide'],
  ['assistant', 'Assistant', 'Help, chatbots and AI features.', '#BBD0FF', 'app'],
  ['bag', 'Add to bag', 'Shops, carts and wish lists.', '#BFE9DC', 'shop'],
  ['email-shipping', 'On its way', 'Order tracking and shipping pages.', C.sky, 'shop', 'wide'],
  ['scene-explore', 'Dive in', 'Search, discovery and product tours.', '#4A7BFF', 'scene', 'wide'],
  ['chat', 'Chat', 'Messaging, comments and support.', '#FFD9C9', 'talk'],
  ['alert', 'New alert', 'Notifications and reminders.', C.cobalt, 'talk'],
  ['food', 'Order up', 'Food delivery, menus and recipes.', '#D9F2C4', 'shop'],
  ['lost', 'Nothing here', 'A 404 page or a dead link.', '#4A3B8F', 'app'],
  ['launch', 'Launch', 'Onboarding, upgrades and big releases.', '#FFE08A', 'app'],
  ['photo', 'Say cheese', 'Profile photos, uploads and galleries.', C.pink, 'talk'],
  ['scene-summit', 'You made it', 'Goals reached, courses finished, big milestones.', '#FFD3C2', 'scene', 'wide'],
  ['break', 'Take a break', 'Cafés, tips and “back in a minute” pages.', '#BFE9DC', 'shop'],
  ['secure', 'Locked', 'Sign up, passwords and privacy.', C.pink, 'app'],
  ['loader', 'Loading', 'Any wait longer than a second.', '#FFD9C9', 'app'],
  ['gift', 'Surprise', 'Rewards, referrals and birthdays.', '#FFE08A', 'shop'],
  ['scene-offline', 'Offline', 'No connection, maintenance or a day off.', '#2B1F5C', 'scene', 'wide'],
  ['empty', 'Empty box', 'Empty lists, inboxes and searches.', C.lilac, 'app'],
  ['report', 'Going up', 'Dashboards, reports and results.', '#FFF', 'app'],
  ['savings', 'Savings', 'Finance, rewards and cashback.', '#BBD0FF', 'shop'],
  ['grow', 'Growing', 'Progress, habits and slow, steady wins.', '#D9F2C4', 'app'],
];
const GROUPS = [['', 'All'], ['scene', 'Big scenes'], ['app', 'App moments'], ['shop', 'Shopping'], ['talk', 'Messages']];

export function library() {
  const grid = $('.grid');
  const io = new IntersectionObserver((es) => es.forEach(async (e) => {
    const el = e.target as HTMLElement & { an?: AnimationItem | null };
    if (e.isIntersecting && el.an === undefined) {
      el.an = null;
      const d = await load(el.dataset.id!);
      el.an = make($('.art', el), d, { autoplay: !calm, cover: el.classList.contains('wide') });
      // Let things fly right to the tile's edge, not just the file's frame.
      if (!el.classList.contains('wide')) $('svg > g', el).removeAttribute('clip-path');
      if (calm) el.an.goToAndStop(d.op * 0.62, true);
    } else if (el.an && !calm) e.isIntersecting ? el.an.play() : el.an.pause();
  }), { rootMargin: '15%' });
  ITEMS.forEach(([id, name, , bg, group, size], i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = `tile ${size ?? ''}`; b.dataset.id = id; b.dataset.group = group; b.style.setProperty('--bg', bg); b.style.setProperty('--n', String(i % 4));
    if (bg === C.cobalt || id === 'lost') b.classList.add('dark');
    b.innerHTML = `<span class="art"></span><span class="name">${name}</span>`;
    b.onclick = () => inspect(i, b);
    grid.append(b); io.observe(b);
  });
  const pop = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); pop.unobserve(e.target); } }), { threshold: 0.12 });
  const tiles = $$('.tile'); tiles.forEach((t) => pop.observe(t));

  // Filter: what leaves shrinks away, what stays slides to its new place.
  const bar = $('.filters'); let turn = 0;
  const pick = async (key: string, btn: HTMLElement) => {
    if (btn.getAttribute('aria-pressed') === 'true') return;
    [...bar.children].forEach((c) => c.setAttribute('aria-pressed', String(c === btn)));
    const mine = ++turn, fits = (t: HTMLElement) => !key || t.dataset.group === key;
    if (!calm) await Promise.all(tiles.filter((t) => !t.hidden && !fits(t)).map((t) => t.animate([{ scale: 1, opacity: 1 }, { scale: 0.6, opacity: 0 }], { duration: 190, easing: 'ease-in', fill: 'forwards' }).finished.catch(() => {})));
    if (mine !== turn) return;
    const was = new Map(tiles.filter((t) => !t.hidden && fits(t)).map((t) => [t, [t.offsetLeft, t.offsetTop]]));
    grid.classList.toggle('scenes', key === 'scene');
    grid.classList.toggle('scenes', key === 'scene');
    tiles.forEach((t) => { t.getAnimations().forEach((a) => { if (!(a instanceof CSSTransition)) a.cancel(); }); t.hidden = !fits(t); if (!t.hidden) t.classList.add('in'); });
    if (calm) return;
    let n = 0;
    tiles.filter((t) => !t.hidden).forEach((t) => { const o = was.get(t), ease = 'cubic-bezier(.3, 1.3, .4, 1)';
      if (o) t.animate([{ translate: `${o[0] - t.offsetLeft}px ${o[1] - t.offsetTop}px` }, { translate: '0 0' }], { duration: 620, easing: ease });
      else t.animate([{ scale: 0.5, opacity: 0 }, { opacity: 1, offset: 0.4 }, { scale: 1, opacity: 1 }], { duration: 560, delay: Math.min(n++, 8) * 40, easing: ease, fill: 'backwards' }); });
  };
  GROUPS.forEach(([key, name]) => { const b = document.createElement('button'), n = key ? ITEMS.filter((i) => i[4] === key).length : ITEMS.length; b.type = 'button'; b.innerHTML = `${name} <small>${n}</small>`; b.setAttribute('aria-pressed', String(!key)); b.onclick = () => pick(key, b); bar.append(b); });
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
  const [id, name, use, bg, , size] = ITEMS[i], dlg = $<HTMLDialogElement>('.inspector'), stage = $('.ins-stage'), mine = ++ticket;
  const range = $<HTMLInputElement>('.scrub input'), out = $('.scrub output'), play = $('.ins-play'), dl = $<HTMLAnchorElement>('.ins-foot a');
  const data = await load(id);
  if (mine !== ticket) return;
  stage.style.background = size === 'wide' ? C.ink : bg; stage.classList.toggle('scene', size === 'wide'); $('#ins-title').textContent = name; $('.ins-use').textContent = use;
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
  // The tile itself grows into the stage, and shrinks back on close.
  const doc = document as Document & { startViewTransition?: (f: () => void) => { finished: Promise<void> } };
  const morph = (a: HTMLElement, b: HTMLElement, change: () => void) => {
    if (calm || !doc.startViewTransition) return change();
    a.style.setProperty('view-transition-name', 'tile');
    const done = () => { b.style.removeProperty('view-transition-name'); };
    doc.startViewTransition(() => { a.style.removeProperty('view-transition-name'); b.style.setProperty('view-transition-name', 'tile'); change(); }).finished.then(done, done);
  };
  const shut = () => { if (dlg.open) morph(stage, from, () => dlg.close()); };
  dlg.onclose = () => { ticket++; an?.destroy(); an = null; stage.innerHTML = ''; document.dispatchEvent(new Event('unlock')); from.focus({ preventScroll: true }); };
  dlg.oncancel = (e) => { e.preventDefault(); shut(); };
  dlg.onclick = (e) => { if (e.target === dlg) shut(); };
  $('.close', dlg).onclick = shut;
  document.dispatchEvent(new Event('lock'));
  morph(from, stage, () => { dlg.showModal(); mount(calm ? Math.round(data.op * 0.6) : 0, !calm); });
}
