// Pulls the Knitlo store screenshots out of the app's promo folder and writes
// them at web size. No sharp / ImageMagick on this machine, so the resampling
// runs in Chromium's canvas.
//
//   node tools/resize-screens.mjs [path/to/app]
//
// Only the plain phone screens come from here. project-stamp, portfolio-leader,
// selling, gift, giveaway and widget were captured or retouched by hand (the
// widget has its watermark painted out), so they are not regenerated.
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const APP = process.argv[2] || 'C:/Users/houss/.gemini/antigravity-ide/scratch/madeby';
const SHOTS = path.join(APP, 'promo/shots/knitlo/phone');
const OUT = path.join(process.cwd(), 'public/images/app');

// Phones render at ~320px wide at most, so 640 covers a 2x display.
const JOBS = [
  ['counter.png',  'counter.webp',  640],
  ['counting.png', 'counting.webp', 640],
  ['listing.png',  'listing.webp',  640],
  ['market.png',   'market.webp',   640],
  ['reader.png',   'reader.webp',   640],
];

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 200, height: 200 } });

for (const [src, out, width] of JOBS) {
  const data = 'data:image/png;base64,' + fs.readFileSync(path.join(SHOTS, src)).toString('base64');
  const b64 = await page.evaluate(async ({ url, width }) => {
    const img = new Image();
    img.src = url;
    await img.decode();
    const h = Math.round(img.naturalHeight * width / img.naturalWidth);
    const c = document.createElement('canvas');
    c.width = width; c.height = h;
    const x = c.getContext('2d');
    x.imageSmoothingQuality = 'high';
    x.drawImage(img, 0, 0, width, h);
    return c.toDataURL('image/webp', 0.82).split(',')[1];
  }, { url: data, width });
  fs.writeFileSync(path.join(OUT, out), Buffer.from(b64, 'base64'));
  console.log(out, Math.round(fs.statSync(path.join(OUT, out)).size / 1024) + ' KB');
}

await browser.close();
