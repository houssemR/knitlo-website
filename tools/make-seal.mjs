// The wax seal, at web size. The app ships the Knitlo completion stamp at
// 1024px; the page shows it at about 200px.
//   node tools/make-seal.mjs [path/to/app]
// The app repo defaults to the sibling checkout used on this machine.
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const APP = process.argv[2] || 'C:/Users/houss/.gemini/antigravity-ide/scratch/madeby';
const SRC = path.join(APP, 'assets/images/completion_stamp.png');
const OUT = 'public/images/seal.png';

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 200, height: 200 } });
const data = 'data:image/png;base64,' + fs.readFileSync(SRC).toString('base64');
const b64 = await page.evaluate(async (url) => {
  const img = new Image();
  img.src = url;
  await img.decode();
  const W = 440;
  const c = document.createElement('canvas');
  c.width = W; c.height = W;
  const x = c.getContext('2d');
  x.imageSmoothingQuality = 'high';
  x.drawImage(img, 0, 0, W, W);
  // PNG, not WebP: the seal has a soft alpha edge and sits on two grounds.
  return c.toDataURL('image/png').split(',')[1];
}, data);
fs.writeFileSync(OUT, Buffer.from(b64, 'base64'));
await browser.close();
console.log(OUT, Math.round(fs.statSync(OUT).size / 1024) + ' KB');
