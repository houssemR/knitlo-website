// npm test — builds the site, then checks the build. No network needed:
// the browser checks run against a local static server, and every request
// that would leave the machine (fonts, analytics, Supabase) is answered
// locally instead.
//
//   npm test                 build, then every check
//   npm test -- --no-build   check the dist/ that is already there
//
// Not part of the deploy workflow: the browser checks need Playwright's
// Chromium, which the GitHub runner does not have.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { YOUTUBE_URL, SUPPORT_EMAIL, CONTACT_ENDPOINT } from '../src/links.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const SITE = 'https://knitlo.com';

// Campaign pages: dated Christmas 2026 pages, published under the old name
// and still being edited on main. They are checked for working links and alt
// text, not for the new vocabulary. presse/ is skipped here only because its
// rename notes name the old brand on purpose; the Press section checks it.
const CAMPAIGN = ['christmas/', 'jul/', 'julestrikk/', 'julstickning/', 'weihnachten/', 'presse/'];
const CAMPAIGN_FILES = ['static/pages.css'];  // their shared stylesheet
const isCampaign = (rel) => CAMPAIGN.some((c) => rel.startsWith(c)) || CAMPAIGN_FILES.includes(rel);

// ---------------------------------------------------------------- harness
let failed = 0;
let passed = 0;
function check(name, problems) {
  const list = (Array.isArray(problems) ? problems : [problems]).filter(Boolean);
  if (list.length) {
    failed++;
    console.log(`  ✗ ${name}`);
    for (const p of list.slice(0, 25)) console.log(`      ${p}`);
    if (list.length > 25) console.log(`      … and ${list.length - 25} more`);
  } else {
    passed++;
    console.log(`  ✓ ${name}`);
  }
}
const section = (t) => console.log(`\n${t}`);

// ---------------------------------------------------------------- build
if (!process.argv.includes('--no-build')) {
  section('Build');
  const r = spawnSync('npm run build', { cwd: ROOT, shell: true, encoding: 'utf8' });
  check('npm run build', r.status === 0 ? null : (r.stdout + r.stderr).trim().split('\n').slice(-15));
  if (r.status !== 0) finish();
}
if (!fs.existsSync(path.join(DIST, 'index.html'))) {
  console.log('dist/index.html is missing: run without --no-build');
  process.exit(1);
}

// ---------------------------------------------------------------- files
function walk(dir) {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...walk(p));
    else out.push(p);
  }
  return out;
}
const rel = (abs) => path.relative(DIST, abs).split(path.sep).join('/');
const all = walk(DIST).map(rel);
const TEXT = all.filter((f) => /\.(html|js|css|json|xml|txt|webmanifest)$/.test(f) || f.startsWith('.well-known/'));
const HTML = all.filter((f) => f.endsWith('.html'));
const read = (f) => fs.readFileSync(path.join(DIST, f), 'utf8');
const index = read('index.html');

// ---------------------------------------------------------------- words
section('Words');
const BANNED = [
  [/\bmakers?\b/gi, 'maker'],
  [/craft[  ]+madeby/gi, 'Craft MadeBy'],
  [/certif/gi, 'certif-'],
];
{
  const hits = [];
  for (const f of TEXT) {
    if (isCampaign(f)) continue;
    const s = read(f);
    for (const [re, label] of BANNED) {
      for (const m of s.matchAll(re)) {
        hits.push(`${f}: "${label}" in …${s.slice(Math.max(0, m.index - 40), m.index + 40).replace(/\s+/g, ' ')}…`);
      }
    }
  }
  check(`no "maker(s)", "Craft MadeBy" or "certif-" (campaign pages exempt: ${CAMPAIGN.join(' ')})`, hits);
}
{
  const hits = [];
  for (const f of TEXT) {
    if (isCampaign(f) || !/\.(html|css|js)$/.test(f)) continue;
    const s = read(f);
    if (/font-style\s*:\s*italic/i.test(s)) hits.push(`${f}: font-style: italic`);
    if (/Playfair/i.test(s)) hits.push(`${f}: Playfair`);
    if (/family=[^"']*ital/i.test(s)) hits.push(`${f}: an italic font file is loaded`);
  }
  check('no italics and no Playfair, only Outfit and Hanken Grotesk', hits);
}

// ---------------------------------------------------------------- links
section('Links and images');
const ids = new Map();
function idsOf(f) {
  if (!ids.has(f)) ids.set(f, new Set([...read(f).matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));
  return ids.get(f);
}
// A path on this site -> the file that serves it, or null.
function resolveFile(urlPath) {
  let p = decodeURIComponent(urlPath.replace(/^\//, ''));
  if (p === '' || p.endsWith('/')) p += 'index.html';
  if (all.includes(p)) return p;
  if (all.includes(`${p}/index.html`)) return `${p}/index.html`;
  return null;
}
function attrs(html, tag, name) {
  const out = [];
  const re = new RegExp(`<${tag}\\b[^>]*?\\s${name}="([^"]*)"`, 'gi');
  for (const m of html.matchAll(re)) out.push(m[1]);
  return out;
}
{
  const broken = [];
  for (const f of HTML) {
    const html = read(f);
    const base = '/' + f.replace(/[^/]*$/, '');
    const refs = [
      ...attrs(html, 'a', 'href'), ...attrs(html, 'link', 'href'),
      ...attrs(html, 'img', 'src'), ...attrs(html, 'script', 'src'),
      ...attrs(html, 'source', 'src'), ...attrs(html, 'video', 'src'), ...attrs(html, 'video', 'poster'),
      ...attrs(html, 'img', 'srcset').flatMap((s) => s.split(',').map((x) => x.trim().split(/\s+/)[0])),
      ...[...html.matchAll(/<meta[^>]+content="(https:\/\/knitlo\.com\/[^"]*)"/g)].map((m) => m[1]),
    ];
    for (let ref of refs) {
      ref = ref.replace(/&amp;/g, '&');
      if (!ref || /^(mailto:|tel:|javascript:|data:|sms:)/i.test(ref) || /^com\.craftmadeby\.app:/.test(ref)) continue;
      if (ref.startsWith(SITE)) ref = ref.slice(SITE.length) || '/';
      else if (/^(https?:)?\/\//i.test(ref)) continue;
      const [pathPart, hash] = ref.split('#');
      const clean = pathPart.split('?')[0];
      const target = clean === '' ? f : resolveFile(clean.startsWith('/') ? clean : path.posix.join(base, clean));
      if (!target) { broken.push(`${f}: ${ref} (no such file)`); continue; }
      if (hash && target.endsWith('.html') && !idsOf(target).has(hash)) broken.push(`${f}: ${ref} (no id="${hash}")`);
    }
  }
  for (const f of TEXT.filter((x) => x.endsWith('.css'))) {
    for (const m of read(f).matchAll(/url\(\s*['"]?(\/[^'")]+)['"]?\s*\)/g)) {
      if (!resolveFile(m[1])) broken.push(`${f}: url(${m[1]})`);
    }
  }
  check(`every internal href, src and #anchor resolves (${HTML.length} pages)`, broken);
}
{
  const bad = [];
  for (const f of HTML) {
    for (const m of read(f).matchAll(/<img\b[^>]*>/gi)) {
      if (!/\salt="/i.test(m[0])) bad.push(`${f}: ${m[0].slice(0, 110)}`);
    }
  }
  check('every <img> has an alt attribute', bad);
}
{
  const bad = [];
  for (const m of index.matchAll(/<img\b[^>]*>/gi)) {
    if (!/\swidth="\d+"/.test(m[0]) || !/\sheight="\d+"/.test(m[0])) bad.push(m[0].slice(0, 110));
  }
  check('every image on the home page has width and height (no layout shift)', bad);
}

// ---------------------------------------------------------------- content
section('Content');
{
  // From the list's opening tag to the end of its section: the steps hold
  // lists of their own, so the first </ol> is not the end of the steps.
  const ol = index.match(/<ol[^>]*data-testid="journey-steps"[^>]*>([\s\S]*?)<\/section>/);
  const steps = ol ? [...ol[1].matchAll(/<li[^>]*data-step="([^"]+)"/g)].map((m) => m[1]) : [];
  const titles = ol ? [...ol[1].matchAll(/<h3[^>]*>([\s\S]*?)<\/h3>/g)].map((m) => m[1].replace(/<[^>]+>/g, '')) : [];
  const want = ['make', 'stamp', 'sell', 'paid'];
  check(`the process section has its four steps in order: ${want.join(' → ')}`, [
    !ol && 'no <ol data-testid="journey-steps"> on the page',
    ol && JSON.stringify(steps) !== JSON.stringify(want) && `found ${steps.join(' → ')}`,
    ol && !/project/i.test(titles[0] || '') && `step 1 should be about creating a project: "${titles[0]}"`,
    ol && !/stamp/i.test(titles[1] || '') && `step 2 should be the handmade stamp: "${titles[1]}"`,
    ol && !/market/i.test(titles[2] || '') && `step 3 should open the Market: "${titles[2]}"`,
    ol && !/stripe/i.test(titles[3] || '') && `step 4 should be paid through Stripe: "${titles[3]}"`,
  ]);
  const sec = index.match(/<section[^>]*id="journey"[\s\S]*?<\/section>/)?.[0] || '';
  check('the process says the stamp comes from the Expert Panel of crafters and the money goes to the bank', [
    !/Expert Panel/.test(sec) && 'no "Expert Panel"',
    !/crafters/.test(sec) && 'no "crafters"',
    !/bank account/.test(sec) && 'no "bank account"',
  ]);
  const pageText = index.replace(/<(script|style)\b[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ');
  check('no commission percentage or payout threshold is printed', [
    /\d+\s?%/.test(pageText) && `a percentage appears in the page text: …${pageText.match(/.{0,40}\d+\s?%.{0,20}/)?.[0]}…`,
    /200\s?kr|minimum payout|threshold/i.test(pageText) && 'a payout threshold appears',
  ]);
}
{
  const yt = [...index.matchAll(/href="([^"]*youtube\.com[^"]*)"/g)].map((m) => m[1]);
  const hard = walk(path.join(ROOT, 'src'))
    .filter((f) => /\.(jsx?|css)$/.test(f) && !f.endsWith('links.js'))
    .filter((f) => /youtube\.com/i.test(fs.readFileSync(f, 'utf8')))
    .map((f) => path.relative(ROOT, f));
  check(`the YouTube link is the one constant in src/links.js (${YOUTUBE_URL})`, [
    !yt.length && 'no YouTube link on the page',
    ...yt.filter((u) => u !== YOUTUBE_URL).map((u) => `a YouTube link that is not the constant: ${u}`),
    !/data-social="youtube"/.test(index) && 'the footer has no data-social="youtube" link',
    ...hard.map((f) => `${f} writes a YouTube address of its own`),
  ]);
}
{
  const bundle = TEXT.filter((f) => f.startsWith('assets/') && f.endsWith('.js')).map(read).join('\n');
  check('the contact form posts to our own contact-form function', [
    SUPPORT_EMAIL !== 'support@knitlo.com' && `SUPPORT_EMAIL is ${SUPPORT_EMAIL}`,
    !CONTACT_ENDPOINT.endsWith('/functions/v1/contact-form') && `CONTACT_ENDPOINT is ${CONTACT_ENDPOINT}`,
    !bundle.includes(CONTACT_ENDPOINT) && 'the endpoint is not in the built script',
    /formsubmit/i.test(bundle) && 'FormSubmit is still in the built script',
  ]);
}
{
  const meta = (attr, key) => index.match(new RegExp(`<meta[^>]*${attr}="${key}"[^>]*content="([^"]*)"`))?.[1];
  const title = index.match(/<title>([^<]*)<\/title>/)?.[1] || '';
  check('title, description, Open Graph and Twitter tags are Knitlo', [
    !/Knitlo/.test(title) && `title: "${title}"`,
    !/Knitlo|crafters|knit/i.test(meta('name', 'description') || '') && 'meta description',
    ...['og:title', 'og:description', 'og:image', 'og:url'].filter((k) => !meta('property', k)).map((k) => `missing ${k}`),
    ...['twitter:card', 'twitter:title', 'twitter:image'].filter((k) => !meta('name', k)).map((k) => `missing ${k}`),
    !/Knitlo/.test(meta('property', 'og:title') || '') && 'og:title does not say Knitlo',
    !/rel="icon"[^>]*href="\/logo\.svg"|href="\/logo\.svg"[^>]*rel="icon"/.test(index) && 'no SVG favicon',
    !/apple-touch-icon/.test(index) && 'no apple-touch-icon',
  ]);
}
{
  const must = [
    '.well-known/apple-app-site-association', '.well-known/assetlinks.json',
    '404.html', 'CNAME', 'robots.txt', 'sitemap.xml',
    'privacy.html', 'terms.html', 'community-guidelines.html', 'delete-account.html',
    'pattern-paid/index.html', 'pattern-cancelled/index.html', 'stripe/return/index.html', 'stripe/refresh/index.html',
    'images/og-card.jpg', 'logo.svg', 'favicon.ico',
  ];
  const problems = must.filter((f) => !all.includes(f)).map((f) => `missing ${f}`);
  for (const f of ['.well-known/apple-app-site-association', '.well-known/assetlinks.json']) {
    try { if (all.includes(f)) JSON.parse(read(f)); } catch { problems.push(`${f} is not valid JSON`); }
  }
  if (all.includes('.well-known/apple-app-site-association') && !/\/m\/\*/.test(read('.well-known/apple-app-site-association'))) {
    problems.push('apple-app-site-association does not claim /m/*');
  }
  if (all.includes('404.html') && !/\^\\\/\(m\)\\\//.test(read('404.html'))) problems.push('404.html lost its /m/<code> handling');
  if (all.includes('CNAME') && read('CNAME').trim() !== 'knitlo.com') problems.push(`CNAME is ${read('CNAME').trim()}`);
  if (all.includes('sitemap.xml')) {
    for (const m of read('sitemap.xml').matchAll(/<loc>https:\/\/knitlo\.com(\/[^<]*)<\/loc>/g)) {
      if (!resolveFile(m[1])) problems.push(`sitemap.xml lists ${m[1]}, which is not in the build`);
    }
  }
  check('app links, legal pages, Stripe return pages, the 404 and every sitemap entry are in the build', problems);
  const footer = index.match(/<footer[\s\S]*<\/footer>/)?.[0] || '';
  check('the footer links every legal page', ['/terms.html', '/privacy.html', '/community-guidelines.html', '/delete-account.html']
    .filter((l) => !footer.includes(`href="${l}"`)).map((l) => `no footer link to ${l}`));
}
{
  // The site's own colour tokens, read from the stylesheet: every text ink
  // must reach WCAG AA (4.5:1) on the paper and on the white cards.
  const css = fs.readFileSync(path.join(ROOT, 'src/index.css'), 'utf8');
  const tok = (n) => css.match(new RegExp(`--${n}:\\s*(#[0-9A-Fa-f]{6})`))?.[1];
  const lum = (hex) => {
    const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
      .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  const bad = [];
  for (const ink of ['ink', 'ink-2', 'pencil', 'sage', 'evergreen', 'ink-red', 'ink-ochre', 'ink-blue', 'ink-green', 'ink-plum']) {
    for (const ground of ['paper', 'card']) {
      const a = tok(ink), b = tok(ground);
      if (!a || !b) { bad.push(`token --${!a ? ink : ground} not found`); continue; }
      const r = ratio(a, b);
      if (r < 4.5) bad.push(`--${ink} on --${ground}: ${r.toFixed(2)}:1`);
    }
  }
  check('text inks reach WCAG AA on paper and on white', bad);
}

// ---------------------------------------------------------------- press
// The press kit (/presse/) and its dated releases. The releases went out
// under the old name: "Craft MadeBy" may stand only in a dated rename note
// (data-rename-note) and in a release title as it was published
// (data-historic). Everything else says Knitlo, crafters and the handmade
// stamp, like the rest of the site.
section('Press');
const PRESS = HTML.filter((f) => f.startsWith('presse/'));
const PUBLIC = path.join(ROOT, 'public');
const PUBLISHED_TITLES = [
  'Dansk app inviterer til julestrik i grupper på fem',     // Publia, 29 Oct 2026
  'Dansk app vil bevise, at håndarbejde er lavet i hånden', // Publia, 28 Oct 2026
  'Dansk app inviterer til julestrikk i grupper på fem',    // the Norwegian release
  'Dansk app bjuder in till julstickning i grupper på fem', // the Swedish release
];
{
  const hits = [];
  for (const f of PRESS) {
    const s = read(f);
    for (const [re, label] of [[/certif/gi, 'certif-'], [/\bmakers?\b/gi, 'maker']]) {
      for (const m of s.matchAll(re)) {
        hits.push(`${f}: "${label}" in …${s.slice(Math.max(0, m.index - 40), m.index + 40).replace(/\s+/g, ' ')}…`);
      }
    }
  }
  check(`the press pages say neither "certif-" nor "maker(s)" (${PRESS.length} pages)`, [!PRESS.length && 'no pages under presse/', ...hits]);
}
{
  const problems = [];
  const fenced = (kind) => new RegExp(`<(\\w+)\\b[^>]*\\sdata-${kind}\\b[^>]*>([\\s\\S]*?)<\\/\\1>`, 'g');
  const text = (h) => h.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
  for (const f of PRESS) {
    const s = read(f);
    const notes = [...s.matchAll(fenced('rename-note'))].map((m) => text(m[2]));
    if (!notes.length) problems.push(`${f}: no rename note (data-rename-note)`);
    for (const n of notes) {
      if (!/Knitlo/.test(n) || !/\b(december|desember) 2026\b/i.test(n)) problems.push(`${f}: a rename note without Knitlo and its date: "${n}"`);
    }
    for (const m of s.matchAll(fenced('historic'))) {
      if (!PUBLISHED_TITLES.includes(text(m[2]))) problems.push(`${f}: data-historic on something that is not a published title: "${text(m[2])}"`);
    }
    const rest = s.replace(fenced('rename-note'), ' ').replace(fenced('historic'), ' ');
    for (const m of rest.matchAll(/craft[\s -]+madeby/gi)) {
      problems.push(`${f}: "Craft MadeBy" outside the rename note in …${rest.slice(Math.max(0, m.index - 40), m.index + 40).replace(/\s+/g, ' ')}…`);
    }
  }
  if (PRESS.includes('presse/index.html')) {
    const notes = [...read('presse/index.html').matchAll(fenced('rename-note'))].map((m) => text(m[2]));
    if (!notes.some((n) => /hedder nu Knitlo/.test(n))) problems.push('presse/index.html: no Danish rename note at the top');
    if (!notes.some((n) => /is now called Knitlo/.test(n))) problems.push('presse/index.html: no English rename note in the English section');
  }
  check('"Craft MadeBy" appears only in the dated rename notes and the titles as published', problems);
}
{
  const problems = [];
  const used = new Set();
  const FILE = /\.(jpe?g|png|svg|webp|gif|ico|pdf|zip)$/i;
  const inPublic = (p) => {
    const abs = path.join(PUBLIC, decodeURIComponent(p.replace(/^\//, '')));
    return abs.startsWith(PUBLIC) && fs.existsSync(abs) && fs.statSync(abs).isFile();
  };
  for (const f of PRESS) {
    const html = read(f);
    const refs = [
      ...attrs(html, 'img', 'src'),
      ...attrs(html, 'img', 'srcset').flatMap((s) => s.split(',').map((x) => x.trim().split(/\s+/)[0])),
      ...attrs(html, 'a', 'href').filter((h) => FILE.test(h.split(/[?#]/)[0])),
      ...attrs(html, 'link', 'href').filter((h) => FILE.test(h.split(/[?#]/)[0])),
      ...[...html.matchAll(/<meta[^>]+(?:property|name)="(?:og|twitter):image"[^>]+content="([^"]+)"/g)].map((m) => m[1]),
    ];
    for (let ref of refs) {
      if (ref.startsWith(SITE)) ref = ref.slice(SITE.length);
      if (/^(https?:)?\/\//i.test(ref) || /^data:/.test(ref)) { problems.push(`${f}: ${ref} is not on this site`); continue; }
      const clean = ref.split(/[?#]/)[0];
      const abs = clean.startsWith('/') ? clean : path.posix.join('/' + f.replace(/[^/]*$/, ''), clean);
      used.add(abs);
      if (!inPublic(abs)) problems.push(`${f}: ${ref} is not a file in public/`);
      if (/craft-madeby|\/skaermbillede-/i.test(abs)) problems.push(`${f}: ${ref} is an old-brand file`);
    }
  }
  const kit = PRESS.includes('presse/index.html') ? read('presse/index.html') : '';
  const offers = (p) => kit.includes(`href="${p}"`) && kit.includes(`src="${p}"`);
  const want = ['/presse/billeder/knitlo-ikon.png', ...[1, 2, 3, 4, 5, 6, 7, 8].map((n) => `/presse/billeder/knitlo-skaermbillede-${n}.jpg`)];
  for (const p of want) if (!offers(p)) problems.push(`the press kit does not offer ${p}`);
  if (!['png', 'svg'].some((x) => offers(`/presse/billeder/knitlo-wordmark.${x}`))) problems.push('the press kit does not offer the Knitlo wordmark');
  if (!/Kreditér gerne "Knitlo"/.test(kit)) problems.push('no credit line: Kreditér gerne "Knitlo"');
  const billeder = path.join(PUBLIC, 'presse/billeder');
  for (const file of fs.existsSync(billeder) ? fs.readdirSync(billeder) : []) {
    if (!used.has(`/presse/billeder/${file}`)) problems.push(`public/presse/billeder/${file} is not used by any press page`);
  }
  check('every image on the press pages is a file in public/; the kit offers the Knitlo icon, wordmark and 8 store pages, and nothing old is left', problems);
}
{
  const bad = [];
  for (const f of [...PRESS, 'static/presse.css'].filter((x) => all.includes(x))) {
    const s = read(f);
    if (/Playfair/i.test(s)) bad.push(`${f}: Playfair`);
    if (/font-style\s*:\s*italic/i.test(s)) bad.push(`${f}: font-style: italic`);
    if (/family=[^"']*ital/i.test(s)) bad.push(`${f}: an italic font file is loaded`);
    if (/href="\/static\/pages\.css"/.test(s)) bad.push(`${f}: uses the campaign stylesheet (old palette and type)`);
  }
  check('the press pages use the Knitlo type: Outfit and Hanken Grotesk, no Playfair, no italics', bad);
}

// ---------------------------------------------------------------- browser
section('In a browser (offline)');
const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon',
  '.mp4': 'video/mp4', '.webm': 'video/webm', '.pdf': 'application/pdf', '.txt': 'text/plain', '.xml': 'application/xml',
};
const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://local');
  const p = decodeURIComponent(url.pathname);
  let file = path.join(DIST, p);
  if (!file.startsWith(DIST)) { res.writeHead(403); res.end(); return; }
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) {
    if (!p.endsWith('/')) { res.writeHead(301, { location: p + '/' + url.search }); res.end(); return; }
    file = path.join(file, 'index.html');
  }
  let status = 200;
  if (!fs.existsSync(file)) { status = 404; file = path.join(DIST, '404.html'); }
  res.writeHead(status, { 'content-type': MIME[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const ORIGIN = `http://127.0.0.1:${server.address().port}`;

const GIF = Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64');
const browser = await chromium.launch();

async function open(viewport, { reducedMotion = 'no-preference', mockCard } = {}) {
  const context = await browser.newContext({ viewport, reducedMotion });
  const page = await context.newPage();
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(String(e)));
  // Nothing leaves the machine: anything off this server is answered here.
  await page.route('**/*', (route) => {
    const req = route.request();
    if (req.url().startsWith(ORIGIN)) return route.continue();
    if (mockCard && req.url().includes('/functions/v1/profile-card/')) {
      return route.fulfill({ status: 200, contentType: 'text/html', body: mockCard });
    }
    const type = req.resourceType();
    if (type === 'image') return route.fulfill({ status: 200, contentType: 'image/gif', body: GIF });
    if (type === 'stylesheet') return route.fulfill({ status: 200, contentType: 'text/css', body: '' });
    if (type === 'script') return route.fulfill({ status: 200, contentType: 'text/javascript', body: '' });
    if (type === 'fetch' || type === 'xhr') return route.fulfill({ status: 200, contentType: 'application/json', body: '{}' });
    return route.fulfill({ status: 204, body: '' });
  });
  return { context, page, errors };
}

async function walkDown(page) {
  await page.evaluate(async () => {
    const step = window.innerHeight * 0.6;
    for (let y = 0; y < document.body.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 40));
    }
    window.scrollTo(0, document.body.scrollHeight);
    await new Promise((r) => setTimeout(r, 400));
  });
}

// Measures what would scroll sideways if the body did not clip it, and names
// the widest offenders.
async function overflow(page) {
  return page.evaluate(() => {
    document.documentElement.style.overflowX = 'visible';
    document.body.style.overflowX = 'visible';
    const vw = document.documentElement.clientWidth;
    const sw = document.documentElement.scrollWidth;
    const out = [];
    if (sw > vw + 1) {
      for (const el of document.querySelectorAll('body *')) {
        const r = el.getBoundingClientRect();
        if (r.width && (r.right > vw + 1 || r.left < -1)) {
          const inside = el.parentElement && (() => { const p = el.parentElement.getBoundingClientRect(); return p.right > vw + 1 || p.left < -1; })();
          if (!inside) out.push(`${el.tagName.toLowerCase()}.${[...el.classList].join('.')} spans ${Math.round(r.left)}..${Math.round(r.right)}px`);
        }
      }
    }
    document.documentElement.style.overflowX = '';
    document.body.style.overflowX = '';
    return { vw, sw, out };
  });
}

for (const viewport of [{ width: 360, height: 800 }, { width: 1440, height: 900 }]) {
  const label = `${viewport.width}×${viewport.height}`;
  const { context, page, errors } = await open(viewport);
  await page.goto(ORIGIN + '/', { waitUntil: 'load' });
  await page.waitForTimeout(300);
  await walkDown(page);
  const o = await overflow(page);
  check(`${label}: no horizontal overflow`, o.sw > o.vw + 1 ? [`page is ${o.sw}px wide in a ${o.vw}px window`, ...o.out] : null);
  const reached = await page.$$eval('.jstep', (els) => els.map((e) => e.classList.contains('is-reached')));
  check(`${label}: scrolling sews the thread through all four steps`, reached.length === 4 && reached.every(Boolean) ? null : `reached: ${JSON.stringify(reached)}`);
  if (viewport.width < 1100) {
    const burger = page.locator('.nav-burger');
    await page.evaluate(() => window.scrollTo(0, 0));
    await burger.click();
    const opened = await burger.getAttribute('aria-expanded');
    // The menu unrolls (max-height transition), so wait for it rather than
    // sampling the first frame.
    const menuVisible = await page.locator('#nav-menu').waitFor({ state: 'visible', timeout: 3000 }).then(() => true, () => false);
    await page.keyboard.press('Escape');
    const closed = await burger.getAttribute('aria-expanded');
    const hidden = await page.locator('#nav-menu').waitFor({ state: 'hidden', timeout: 3000 }).then(() => true, () => false);
    check(`${label}: the mobile menu opens and Escape closes it`, [
      opened !== 'true' && 'aria-expanded did not turn true',
      !menuVisible && '#nav-menu is not visible when open',
      closed !== 'false' && 'Escape did not close it',
      !hidden && '#nav-menu is still visible after Escape',
    ]);
  }
  check(`${label}: no console errors`, errors);
  await context.close();
}

{
  const { context, page, errors } = await open({ width: 390, height: 844 }, { reducedMotion: 'reduce' });
  await page.goto(ORIGIN + '/', { waitUntil: 'load' });
  await page.waitForTimeout(300);
  const reached = await page.$$eval('.jstep', (els) => els.every((e) => e.classList.contains('is-reached')));
  check('reduced motion: the thread is drawn and every stamp shown at once', reached ? null : 'some steps wait for scrolling');
  check('reduced motion: no console errors', errors);
  await context.close();
}

{
  const { context, page } = await open({ width: 390, height: 844 });
  const res = await page.goto(ORIGIN + '/no-such-page', { waitUntil: 'load' });
  await page.waitForTimeout(200);
  const text = await page.locator('body').innerText();
  check('an unknown address gets the Knitlo 404 page', [
    res.status() !== 404 && `status ${res.status()}`,
    !/Page not found/.test(text) && 'no "Page not found"',
  ]);
  await context.close();
}

{
  const card = '<!DOCTYPE html><html><head><title>Nora on Knitlo</title></head><body><h1 id="card">Nora</h1></body></html>';
  const { context, page } = await open({ width: 390, height: 844 }, { mockCard: card });
  await page.goto(ORIGIN + '/m/abc123', { waitUntil: 'load' });
  await page.waitForSelector('#card', { timeout: 5000 }).catch(() => {});
  const shown = await page.locator('#card').count();
  check('/m/<code> fetches and shows the crafter card in place', [
    !shown && 'the card was not shown',
    !page.url().endsWith('/m/ABC123') && `address became ${page.url()}`,
  ]);
  await context.close();
}

for (const [what, status, body, shows] of [
  ['sends what was typed and says so', 200, { ok: true }, /Message sent/],
  ['says so when the day is full', 429, { error: 'limited' }, /today’s message limit/],
  ['asks for a better address when the server refuses it', 400, { error: 'invalid_email' }, /check it and send again/],
  ['offers the support address when sending fails', 502, { error: 'not_sent' }, /Sending failed/],
]) {
  const { context, page } = await open({ width: 390, height: 844 });
  let sent = null;
  await page.route(CONTACT_ENDPOINT, (route) => {
    sent = route.request().postDataJSON();
    return route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });
  });
  await page.goto(ORIGIN + '/?email=nora@example.com&name=Nora#contact', { waitUntil: 'load' });
  await page.locator('.contact-form select').selectOption('Feature request');
  await page.locator('.contact-form textarea').fill('More hats, please.');
  const trap = await page.locator('.contact-trap input').boundingBox();
  await page.locator('.contact-submit').click();
  const seen = await page.locator('#contact').getByText(shows).waitFor({ timeout: 3000 }).then(() => true, () => false);
  check(`the contact form ${what}`, [
    !seen && `no ${shows} after a ${status}`,
    JSON.stringify(sent) !== JSON.stringify({ name: 'Nora', email: 'nora@example.com', topic: 'Feature request', message: 'More hats, please.', website: '' })
      && `it sent ${JSON.stringify(sent)}`,
    !(trap && trap.x < 0) && 'the field for scripts is on screen',
    status >= 400 && status !== 429 && (await page.locator('.contact-form textarea').inputValue()) !== 'More hats, please.' && 'the typed message was lost',
  ]);
  await context.close();
}

for (const p of ['/pattern-paid/', '/pattern-cancelled/', '/stripe/return/', '/stripe/refresh/']) {
  const { context, page, errors } = await open({ width: 390, height: 844 });
  const res = await page.goto(ORIGIN + p, { waitUntil: 'load' });
  const title = await page.title();
  const open_ = await page.locator('a#open').getAttribute('href').catch(() => null);
  check(`${p} works and says Knitlo`, [
    res.status() !== 200 && `status ${res.status()}`,
    !/Knitlo/.test(title) && `title "${title}"`,
    !open_ && 'no "Open Knitlo" link',
    ...errors,
  ]);
  await context.close();
}

for (const p of ['/privacy.html', '/terms.html', '/community-guidelines.html', '/delete-account.html']) {
  const { context, page, errors } = await open({ width: 360, height: 800 });
  const res = await page.goto(ORIGIN + p, { waitUntil: 'load' });
  const o = await overflow(page);
  check(`${p} opens, fits 360px and says Knitlo`, [
    res.status() !== 200 && `status ${res.status()}`,
    !/Knitlo/.test(await page.locator('body').innerText()) && 'no "Knitlo" on the page',
    o.sw > o.vw + 1 && `page is ${o.sw}px wide`,
    ...errors,
  ]);
  await context.close();
}

for (const p of PRESS.map((f) => '/' + f.replace(/index\.html$/, ''))) {
  const { context, page, errors } = await open({ width: 360, height: 800 });
  const res = await page.goto(ORIGIN + p, { waitUntil: 'load' });
  const o = await overflow(page);
  check(`${p} opens, fits 360px and says Knitlo`, [
    res.status() !== 200 && `status ${res.status()}`,
    !/Knitlo/.test(await page.title()) && `title "${await page.title()}"`,
    o.sw > o.vw + 1 && `page is ${o.sw}px wide`, ...o.out,
    ...errors,
  ]);
  await context.close();
}

await browser.close();
server.close();
finish();

function finish() {
  console.log(`\n${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
}
