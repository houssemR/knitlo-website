// Social preview card (Open Graph / Twitter), 1200x630.
//
// A page of the journal, drawn with the site's own stylesheet: the promise on
// the left, two real screens taped onto kraft on the right, the wax seal
// pressed between them. Fonts come from Google Fonts, so this one needs the
// network (the site's tests do not run it).
//
//   node tools/make-og.mjs
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const OUT = 'public/images/og-card.jpg';
const pub = pathToFileURL(path.resolve('public') + '/').href;
const css = fs.readFileSync('src/index.css', 'utf8');

const html = `<!DOCTYPE html>
<html><head><meta charset="utf-8">
<base href="${pub}">
<link href="https://fonts.googleapis.com/css2?family=Outfit:wght@600;700&family=Hanken+Grotesk:wght@400;500;600&display=block" rel="stylesheet">
<style>
${css}
html, body { margin: 0; width: 1200px; height: 630px; overflow: hidden; }
.og { position: relative; width: 1200px; height: 630px; }
.og-left { position: absolute; left: 72px; top: 64px; width: 560px; }
.og-mark { height: 50px; width: auto; display: block; margin-bottom: 40px; }
.og h1 { font-size: 66px; line-height: 1.02; margin: 0 0 28px; }
.og h1 .sage { color: var(--sage); }
.og-stamped { display: inline-block; color: var(--sage); border: .055em solid currentColor; border-radius: .14em; padding: 0 .16em .04em; transform: rotate(-3deg); }
.og p { font-size: 22px; line-height: 1.45; color: var(--ink-2); margin: 0; max-width: 30ch; }
.og-crafts { margin-top: 26px; font-family: var(--display); font-weight: 600; font-size: 17px; letter-spacing: .02em; color: var(--pencil); }
.og-right { position: absolute; right: 36px; top: 26px; width: 500px; height: 578px; }
.og-board { position: absolute; inset: 40px 10px 20px 40px; border-radius: 6px; background-color: var(--kraft);
  background-image: radial-gradient(rgba(122, 92, 52, .16) 1px, transparent 1.4px); background-size: 14px 14px; transform: rotate(2deg); }
.og-right .phone { position: absolute; width: 210px; }
.og-back { left: 40px; top: 70px; transform: rotate(-7deg); }
.og-front { left: 236px; top: 22px; width: 228px !important; transform: rotate(3.5deg); z-index: 2; }
.og-seal { position: absolute; z-index: 3; width: 128px; left: 160px; bottom: 6px; transform: rotate(-6deg); filter: drop-shadow(0 10px 14px rgba(40, 30, 18, .3)); }
.og-sale { position: absolute; z-index: 3; right: -6px; bottom: 74px; --r: -8deg; --stamp-fill: rgba(255,255,255,.92); font-size: 15px; }
.og .tape { --tw: 90px; --th: 24px; --tr: -6deg; top: -10px; left: 70px; }
</style></head>
<body>
<div class="og">
  <div class="og-left">
    <img class="og-mark" src="images/brand/knitlo-wordmark.png" alt="">
    <h1 class="h-xl">Make it by hand.<br>Get it <span class="og-stamped">stamped</span>.<br><span class="sage">Sell the pattern.</span></h1>
    <p>The journal for everything you make by hand, with a row counter, charts and a Market for crafters.</p>
    <div class="og-crafts">Knitting · Crochet · Embroidery · Sewing</div>
  </div>
  <div class="og-right">
    <div class="og-board"></div>
    <figure class="phone og-back"><div class="phone-screen"><img src="images/app/market.webp" alt=""></div></figure>
    <figure class="phone og-front"><div class="phone-screen"><img src="images/app/project-stamp.webp" alt=""></div><span class="tape tape--butter"></span></figure>
    <img class="og-seal" src="images/seal.png" alt="">
    <span class="stamp stamp--ochre og-sale"><span>On sale</span></span>
  </div>
</div>
</body></html>`;

const tmp = path.resolve('tools/.og-card.html');
fs.writeFileSync(tmp, html);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.goto(pathToFileURL(tmp).href, { waitUntil: 'networkidle' });
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: OUT, type: 'jpeg', quality: 88 });
await browser.close();
fs.unlinkSync(tmp);
console.log(OUT, Math.round(fs.statSync(OUT).size / 1024) + ' KB');
