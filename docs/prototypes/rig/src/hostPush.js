/**
 * Day 4 · host push study — the number that the CSS is allowed to use.
 *
 * Input is two REAL 390×844 captures of ../day-04-motion/host
 * (#b1 Nháp → #b2 Chờ duyệt), copied from that cluster's frames/. The rig only
 * moves them; it never draws a made-up screen.
 *
 * The composition is the CSS motion written once, on a frame grid at 30 fps:
 * the incoming state slides 30 px in from the right and fades in over
 * PUSH_FRAMES frames. `npm run measure` renders stills and proves, pixel by
 * pixel, that the move has settled at frame 18 — 12 frames = 400 ms — and that
 * frames 17, 12 and 6 are still moving. That measured settle frame is what
 * `docs/prototypes/day-04-motion/host/timing.json` records, and what
 * `check-motion.mjs` compares the computed CSS duration against.
 */
export const FPS = 30;
export const PUSH_FROM = 6; // hold on #b1 first, so the eye registers the start
export const PUSH_FRAMES = 12; // 12 / 30 s = 400 ms
export const PUSH_TO = PUSH_FROM + PUSH_FRAMES; // 18 · first settled frame
export const OFFSET_PX = 30;
export const TOTAL_FRAMES = 36; // 6 hold + 12 push + 18 hold
export const SHOTS = {
  from: 'host/01-nhap-390.png',
  to: 'host/02-cho-duyet-390.png',
};
