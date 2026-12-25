# inbetween

A motion portfolio by Naman Dadhich: animated illustrations for websites and emails. The page is built like a timeline, with the scrollbar as its playhead.

## What's on it

- **Motion**: six letters, each an animated character that reacts to the pointer
- **Illustrations**: twenty-four Lottie animations, four of them full scenes, with a filter. Open one to scrub, slow down, recolour and download it
- **Icons**: eight icons that each change the whole room: a working menu, a heartbeat, an equaliser, a bookmark on the timeline, files that pour in, night, new friends, sleep. Check them with `node scripts/check-icons.mjs`
- **Email**: an envelope with a face opens, each header spreads into a whole room (`src/world.ts`), then the mail folds into a paper plane
- **Scroll story**: a delivery ride from dawn to night, drawn live on canvas
- **Easing**: a curve editor with three objects that follow it
- **Films**: eight logo stings made with Remotion
- **Say hello**: the cast falls in, and you can throw them

## Run it

```bash
npm install
npm run dev
npm run build     # type-check and build to dist/
```

## Make or change an animation

The Lottie files are written in code, in `lottie/`.

- `lib.mjs`: shapes, keyframes, easing, eyes, confetti
- `scenes.mjs`, `icons.mjs`, `emails.mjs`: the animations

```bash
npm run lottie                          # writes public/lottie/*.json
FFMPEG=/path/to/ffmpeg npm run gifs     # writes public/email/*.gif (needs Chrome)
```

To add one to the page, list it in `ITEMS` in `src/library.ts`. To publish, run `scripts/deploy.sh`.

Built with Vite, TypeScript, lottie-web, Lenis and matter-js. Visitors who ask for reduced motion get a still version.
