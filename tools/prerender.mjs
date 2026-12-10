// Pre-renders the one page into dist/index.html after the client and server
// builds (npm run build). Without it the page was an empty <div id="root">
// until the script ran: nothing for crawlers, link previews or a reader
// without JavaScript.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), '..');
const serverEntry = path.join(root, 'dist-ssr', 'entry-server.js');
const page = path.join(root, 'dist', 'index.html');

const { render } = await import(pathToFileURL(serverEntry).href);
const html = render();
const shell = fs.readFileSync(page, 'utf8');
const slot = '<div id="root"></div>';
if (!shell.includes(slot)) throw new Error('dist/index.html has no empty #root to fill');
fs.writeFileSync(page, shell.replace(slot, `<div id="root">${html}</div>`));
console.log(`pre-rendered dist/index.html (${Math.round(html.length / 1024)} KB of markup)`);
