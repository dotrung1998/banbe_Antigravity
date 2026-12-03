// Mutation proof for check-shell.mjs. Each case temporarily puts one Bước 2
// regression back into a prototype file, runs the real checker, requires the
// named assertion to fail at the named frame, then restores the file in a
// finally block. No mutation is ever left behind.
//
//   node docs/prototypes/day-02-shell/discover/check-mutations.mjs \
//     --url http://127.0.0.1:4192
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const CHECK = join(HERE, 'check-shell.mjs');
const args = process.argv.slice(2);
const arg = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i > -1 ? String(args[i + 1] || '') : fallback;
};
const ROOT = arg('url', 'http://127.0.0.1:4192').replace(/\/+$/, '');
const INDEX = join(HERE, 'index.html');
const JS = join(HERE, 'screen.js');
const CSS = join(HERE, 'screen.css');

const CASES = [
  {
    name: 'rail comes back into the DOM',
    file: INDEX,
    find: '          <div class="sh-frame">',
    replace: '          <aside class="sh-rail" data-rail hidden><nav class="sh-nav"><button type="button">Loại</button></nav></aside>\n          <div class="sh-frame">',
    frame: '390',
    step: 1,
    assert: 'no rail in the DOM',
  },
  {
    name: 'week ribbon comes back',
    file: INDEX,
    find: '          <div class="sh-frame">',
    replace: '          <div class="week" hidden><div class="week-day">T7</div></div>\n          <div class="sh-frame">',
    frame: '390',
    step: 1,
    assert: 'no week ribbon in the DOM',
  },
  {
    name: 'type index repeats in the right panel',
    file: JS,
    find: "  function panelFor(step) {\n    return step === 1 ? detailPanelHTML() : '';\n  }",
    replace: "  function panelFor(step) {\n    return step === 1 ? detailPanelHTML() + '<div class=\"pcard\" data-type=\"music\"><b>Loại</b> Nhạc</div>' : '';\n  }",
    frame: '1194',
    step: 1,
    assert: 'panel is the selected detail only',
  },
  {
    name: 'production Vé của tôi link comes back',
    file: INDEX,
    find: '          </header>\n\n          <div class="sh-frame">',
    replace: '          </header>\n          <a class="sh-ve" data-app href="https://www.banbe.app/" target="_blank">Vé của tôi</a>\n\n          <div class="sh-frame">',
    frame: '390',
    step: 1,
    assert: 'no production links / data-app / target blank',
  },
  {
    name: 'type chip is forced below 44 px',
    file: CSS,
    find: '.chip { min-height: 44px; }',
    replace: '.chip { min-height: 30px; }',
    frame: '390',
    step: 1,
    assert: 'every chip on this screen meets 44 px',
  },
  {
    name: 'map scope chip is forced below 44 px',
    file: CSS,
    find: '.map-chip { min-height: 44px; }',
    replace: '.map-chip { min-height: 30px; }',
    frame: '390',
    step: 4,
    assert: 'every chip on this screen meets 44 px',
  },
  {
    name: 'horizontal overflow is forced in the feed',
    file: JS,
    find: '    return `<div class="view view-home">',
    replace: '    return `<div class="view view-home"><div data-mutation-overflow style="width:2000px;height:1px"></div>',
    frame: '390',
    step: 1,
    assert: 'no horizontal overflow, no broken image',
  },
  {
    name: 'photo is shifted off the 1 px card border',
    file: CSS,
    find: '.row-photo {\n  position: relative;',
    replace: '.row-photo {\n  position: relative;\n  margin-left: 3px;',
    frame: '390',
    step: 1,
    assert: 'first feed card is photo-on-top with date stub',
  },
];

function runChecker() {
  return spawnSync(process.execPath, [CHECK, '--url', ROOT], {
    encoding: 'utf8',
    timeout: 120000,
    maxBuffer: 8 * 1024 * 1024,
  });
}

function withMutation(c, fn) {
  const original = readFileSync(c.file, 'utf8');
  const count = original.split(c.find).length - 1;
  if (count !== 1) throw new Error(`${c.name}: find matches ${count} times, expected 1`);
  writeFileSync(c.file, original.replace(c.find, c.replace));
  try {
    return fn();
  } finally {
    writeFileSync(c.file, original);
  }
}

const files = [INDEX, JS, CSS];
const before = new Map(files.map((f) => [f, createHash('sha256').update(readFileSync(f)).digest('hex')]));
let failures = 0;
for (const c of CASES) {
  const result = withMutation(c, () => runChecker());
  const lines = String(result.stdout || '').split('\n');
  const wanted = `FAIL ${c.frame} b${c.step}: ${c.assert}`;
  const line = lines.find((l) => l.startsWith(wanted));
  const allFails = lines.filter((l) => l.startsWith('FAIL '));
  const pass = result.status !== 0 && !!line;
  if (!pass) failures += 1;
  console.log(`${pass ? 'CAUGHT' : 'MISSED'}  ${c.name}`);
  console.log(`        expected: ${wanted}`);
  console.log(`        ${pass ? line : `exit ${result.status}, ${allFails.length} FAIL line(s); target not found`}`);
  if (allFails.length > 1) console.log(`        other FAILs: ${allFails.filter((l) => l !== line).slice(0, 3).join(' | ')}`);
}

const after = new Map(files.map((f) => [f, createHash('sha256').update(readFileSync(f)).digest('hex')]));
for (const f of files) {
  if (before.get(f) !== after.get(f)) {
    failures += 1;
    console.log(`LEFTOVER  ${f} changed during the mutation run`);
  }
}
const baseline = runChecker();
const baseFails = String(baseline.stdout || '').split('\n').filter((l) => l.startsWith('FAIL '));
const baseOk = String(baseline.stdout || '').split('\n').filter((l) => l.startsWith('ok ')).length;
if (baseline.status !== 0 || baseFails.length) failures += 1;
console.log(`BASELINE  exit ${baseline.status}, ${baseOk} ok / ${baseFails.length} fail`);
if (baseFails.length) console.log(baseFails.slice(0, 5).join('\n'));
console.log(failures ? `mutation check failed (${failures})` : 'all mutation checks passed and the baseline is green');
process.exit(failures ? 1 : 0);
