/**
 * measure-host-push.mjs — the host push's timing, measured on rendered frames.
 *
 *   cd docs/prototypes/rig && npm run measure:host
 *
 * Renders stills of the `HostPush` composition at the frames that matter, then
 * compares them pixel by pixel (sharp, raw RGBA):
 *
 *   · frame 18 and frame 24 must be identical to the last frame (35) → settled
 *   · frame 17 must still differ from frame 18 → 17 is the last moving frame
 *   · frames 12, 6 and 5 must differ from 18 → the move really happened
 *
 * Settled-at-frame × 1/30 s is the number the CSS is allowed to use. The result
 * is written to ../day-04-motion/host/timing.json, which check-motion.mjs reads
 * and compares against `getComputedStyle(...).animationDuration`.
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { FPS, OFFSET_PX, PUSH_FROM, PUSH_FRAMES, PUSH_TO, SHOTS } from './src/hostPush.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(HERE, 'out', 'host-push');
const TIMING = path.resolve(HERE, '..', 'day-04-motion', 'host', 'timing.json');
const FRAMES = [5, 6, 12, 17, 18, 24, 35];

fs.mkdirSync(OUT, { recursive: true });

const still = (frame) => {
  const file = path.join(OUT, `frame-${String(frame).padStart(2, '0')}.png`);
  if (!fs.existsSync(file)) {
    console.log(`rendering frame ${frame}…`);
    execFileSync('npx', ['remotion', 'still', 'src/index.js', 'HostPush', file, `--frame=${frame}`, '--log=error'], {
      cwd: HERE,
      stdio: 'inherit',
      env: process.env,
    });
  }
  return file;
};

const raw = async (file) => sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const differ = (a, b) => {
  if (a.info.width !== b.info.width || a.info.height !== b.info.height) return { pixels: -1, mean: -1 };
  let pixels = 0;
  let sum = 0;
  for (let i = 0; i < a.data.length; i += 4) {
    const d = Math.max(
      Math.abs(a.data[i] - b.data[i]),
      Math.abs(a.data[i + 1] - b.data[i + 1]),
      Math.abs(a.data[i + 2] - b.data[i + 2]),
    );
    if (d > 8) pixels += 1;
    sum += d;
  }
  return { pixels, mean: sum / (a.data.length / 4) };
};

const files = Object.fromEntries(FRAMES.map((f) => [f, still(f)]));
const rawFrames = {};
for (const f of FRAMES) rawFrames[f] = await raw(files[f]);

const last = rawFrames[35];
const cmp = {};
for (const f of [5, 6, 12, 17, 18, 24]) cmp[f] = differ(rawFrames[f], last);

console.log('\nframe | pixels khác frame 35 | lệch trung bình');
for (const f of [5, 6, 12, 17, 18, 24]) {
  console.log(`${String(f).padStart(5)} | ${String(cmp[f].pixels).padStart(20)} | ${cmp[f].mean.toFixed(2)}`);
}

const problems = [];
if (cmp[18].pixels !== 0) problems.push(`frame 18 chưa trùng frame 35 (${cmp[18].pixels} pixel khác)`);
if (cmp[24].pixels !== 0) problems.push(`frame 24 lệch frame 35 (${cmp[24].pixels} pixel khác)`);
if (cmp[17].pixels === 0) problems.push('frame 17 đã trùng frame 18 — không đo được điểm dừng');
if (cmp[12].pixels === 0 || cmp[6].pixels === 0) problems.push('frame 12/6 trùng frame 18 — cú đẩy không xảy ra');
if (cmp[5].pixels === 0) problems.push('frame 5 (trước khi đẩy) trùng frame 18 — ảnh nền sai');

/* The first frame that already equals the last one is the first settled frame. */
let settled = null;
for (let f = PUSH_FROM; f <= 35; f += 1) {
  const file = still(f);
  const d = differ(await raw(file), last);
  if (d.pixels === 0) {
    settled = f;
    break;
  }
}

if (settled === null) problems.push('không tìm được frame đứng yên trong 6…35');
const pushMs = settled === null ? null : Math.round(((settled - PUSH_FROM) * 1000) / FPS);

if (settled !== null && settled !== PUSH_TO) {
  console.log(`\nLƯU Ý: frame đứng yên đo được là ${settled}, không phải ${PUSH_TO} như khai báo.`);
}

const payload = {
  cluster: 'host',
  decision: 'host-motion=push',
  source: 'docs/prototypes/rig · composition HostPush · 390×844 trong khung 720×960 · 30 fps',
  stills: SHOTS,
  fps: FPS,
  pushStartFrame: PUSH_FROM,
  designedSettleFrame: PUSH_TO,
  measuredSettleFrame: settled,
  pushFrames: settled === null ? null : settled - PUSH_FROM,
  pushMs,
  offsetPx: OFFSET_PX,
  pixelDiff: Object.fromEntries(Object.entries(cmp).map(([f, d]) => [f, d.pixels])),
  rule: 'frame 18 = frame 24 = frame 35 (pixel-identical); frame 17 vẫn khác 18',
  measuredAt: new Date().toISOString().slice(0, 10),
  command: 'cd docs/prototypes/rig && npm run measure:host',
};

fs.writeFileSync(TIMING, `${JSON.stringify(payload, null, 2)}\n`);
console.log(`\n→ ${path.relative(process.cwd(), TIMING)}`);
console.log(`settle frame ${settled} − start ${PUSH_FROM} = ${payload.pushFrames} frame @ ${FPS} fps = ${pushMs} ms`);

if (problems.length) {
  console.error('\nFAIL:');
  problems.forEach((p) => console.error(`  ✗ ${p}`));
  process.exit(1);
}
if (pushMs !== (PUSH_FRAMES / FPS) * 1000) {
  console.error(`\nFAIL: CSS đang khai ${PUSH_FRAMES / FPS * 1000} ms nhưng rig đo ${pushMs} ms`);
  process.exit(1);
}
console.log('\nOK: cú đẩy dừng đúng frame đo được; timing.json đã ghi.');
