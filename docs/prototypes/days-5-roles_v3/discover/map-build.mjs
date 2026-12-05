// Build the two map plates used by the discover prototype from real CARTO /
// OpenStreetMap raster tiles. No invented geography: the image is a crop of the
// public basemap, and screen.js projects the seven production events onto it
// with Web Mercator using the same bounds written below.
//
//   node docs/prototypes/day-01-baseline/discover/map-build.mjs
//
// Attribution (shown in the prototype): © Esri · HERE · Garmin · OpenStreetMap contributors.
// Tiles: https://services.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}
import { chromium } from 'playwright';
import { mkdir, stat } from 'node:fs/promises';
import path from 'node:path';

const HERE = path.dirname(new URL(import.meta.url).pathname);
const OUT = path.join(HERE, 'photos');
const TILE = 256; // CSS px per tile

// tall: the phone frame (390×844). wide: iPad + browser.
const JOBS = [
  {
    file: 'map-saigon-tall.jpg',
    z: 13,
    bounds: { north: 10.892, south: 10.665, west: 106.65, east: 106.755 },
  },
  {
    file: 'map-saigon.jpg',
    z: 14,
    bounds: { north: 10.86, south: 10.687, west: 106.6, east: 106.77 },
  },
];

const worldSize = (z) => 2 ** z * TILE;
const mercY = (lat) => Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360));
const px = (lng, z) => ((lng + 180) / 360) * worldSize(z);
const py = (lat, z) => ((1 - mercY(lat) / Math.PI) / 2) * worldSize(z);
const round = (n) => Math.round(n);

await mkdir(OUT, { recursive: true });
const browser = await chromium.launch();
try {
  for (const job of JOBS) {
    const { z, bounds } = job;
    const x0 = px(bounds.west, z);
    const x1 = px(bounds.east, z);
    const y0 = py(bounds.north, z);
    const y1 = py(bounds.south, z);
    const width = round(x1 - x0);
    const height = round(y1 - y0);
    const tx0 = Math.floor(x0 / TILE);
    const tx1 = Math.floor(x1 / TILE);
    const ty0 = Math.floor(y0 / TILE);
    const ty1 = Math.floor(y1 / TILE);
    const tiles = [];
    for (let ty = ty0; ty <= ty1; ty += 1) {
      for (let tx = tx0; tx <= tx1; tx += 1) {
        tiles.push(
          `<img src="https://services.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/${z}/${ty}/${tx}" ` +
            `style="left:${round(tx * TILE - x0)}px;top:${round(ty * TILE - y0)}px" alt="">`
        );
      }
    }
    const context = await browser.newContext({
      viewport: { width, height },
      deviceScaleFactor: 1,
      locale: 'vi-VN',
    });
    const page = await context.newPage();
    await page.setContent(
      `<!doctype html><html><head><meta charset="utf-8"><style>
        html,body{margin:0;width:${width}px;height:${height}px;overflow:hidden;background:#f2f1ee}
        img{position:absolute;width:${TILE}px;height:${TILE}px;display:block}
      </style></head><body>${tiles.join('')}</body></html>`,
      { waitUntil: 'load' }
    );
    await page.evaluate(async () => {
      const imgs = [...document.images];
      await Promise.all(
        imgs.map((img) =>
          img.complete
            ? Promise.resolve()
            : new Promise((resolve) => {
                img.addEventListener('load', resolve, { once: true });
                img.addEventListener('error', resolve, { once: true });
              })
        )
      );
    });
    const broken = await page.evaluate(() => [...document.images].filter((i) => !i.naturalWidth).length);
    if (broken) throw new Error(`${job.file}: ${broken} tile(s) failed to load`);
    await page.screenshot({
      path: path.join(OUT, job.file),
      type: 'jpeg',
      quality: 84,
      clip: { x: 0, y: 0, width, height },
    });
    const info = await stat(path.join(OUT, job.file));
    console.log(`${job.file}  ${width}×${height}  z${z}  ${(info.size / 1024).toFixed(0)} KB`);
    await context.close();
  }
} finally {
  await browser.close();
}
