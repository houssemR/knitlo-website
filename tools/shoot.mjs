// Screenshots the built site so the design can be reviewed without a browser.
//   npx vite build && npx vite preview --port 4179   (in another terminal)
//   node tools/shoot.mjs [desktop|mobile|small] [outfile]
//   BASE=http://localhost:4173/ node tools/shoot.mjs …   to point elsewhere
import { chromium } from 'playwright';

const mode = process.argv[2] || 'desktop';
const out = process.argv[3] || `shot-${mode}.png`;
const vp = { desktop: { width: 1440, height: 900 }, mobile: { width: 390, height: 844 }, small: { width: 360, height: 800 }, tablet: { width: 820, height: 1180 } }[mode];

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: vp, deviceScaleFactor: 1 });
await page.goto(process.env.BASE || 'http://localhost:4179/', { waitUntil: 'networkidle' });
// Lazy images never load during a scripted walk, and a stitched full-page
// capture does not trigger them either — so they are forced eager first.
await page.evaluate(() => {
  document.querySelectorAll('img[loading="lazy"]').forEach((i) => { i.loading = 'eager'; });
});
await page.evaluate(() => Promise.all(
  [...document.images].filter((i) => !i.complete).map((i) => i.decode().catch(() => {})),
));
// Reveals are scroll-triggered and the journey's thread is sewn by the
// scroll itself: walk the page to the bottom, then force any the walk
// outran. A half-revealed screenshot hides real layout problems.
await page.evaluate(async () => {
  const step = window.innerHeight * 0.5;
  for (let y = 0; y < document.body.scrollHeight; y += step) {
    window.scrollTo(0, y);
    await new Promise((r) => setTimeout(r, 60));
  }
  window.scrollTo(0, document.body.scrollHeight);
  await new Promise((r) => setTimeout(r, 300));
  document.querySelectorAll('.reveal, .press').forEach((e) => e.classList.add('visible'));
  document.querySelectorAll('.jstep').forEach((e) => e.classList.add('is-reached'));
  window.scrollTo(0, 0);
  await new Promise((r) => setTimeout(r, 1200));
});
await page.screenshot({ path: out, fullPage: true });
const h = await page.evaluate(() => document.body.scrollHeight);
const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
await browser.close();
console.log(`${out}  page height ${h}px  horizontal overflow: ${overflow}`);
