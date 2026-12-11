# Knitlo — Website

The marketing site for **Knitlo**, the journal for everything you make by
hand: React 18 + Vite 5, pre-rendered at build time so the page is complete
without JavaScript, then hydrated.

```bash
npm install
npm run dev      # local dev server
npm run build    # vite build + SSR build + tools/prerender.mjs -> dist/
npm run lint     # eslint, zero warnings
npm test         # builds, then checks the build (see below)
```

Every outside address the page uses (stores, YouTube, social, the support
mailbox and the contact-form endpoint) lives in **`src/links.js`**. Change it
there; the tests fail if a component writes its own YouTube link.

## Tests

`npm test` (`tests/run.mjs`) builds the site and then needs no network:

- banned words: "maker(s)", "Craft MadeBy", "certif-" (the Christmas campaign
  pages are exempt: they are dated pages under the old name, still edited on
  main);
- the press pages (`/presse/` and its releases): no "certif-" or "maker(s)";
  "Craft MadeBy" only in the dated rename notes (`data-rename-note`) and the
  release titles as published (`data-historic`); every image is a file in
  `public/`, the kit offers the Knitlo icon, wordmark and 8 store pages, and
  `public/presse/billeder` holds nothing unused; Knitlo type, no Playfair;
- no italics, no Playfair;
- every internal `href`/`src`/`#anchor` in every built page resolves; every
  `<img>` has `alt`, and every home-page image has `width` and `height`;
- the process section has its four steps in order (make, stamp, sell, paid);
- the YouTube link is the `src/links.js` constant; the contact form posts to
  our own edge function (app repo, `supabase/functions/contact-form`), and each
  of its answers shows the right message; title/description/Open Graph/Twitter tags say Knitlo;
- `.well-known` app-link files, legal pages, Stripe return pages and the 404
  are in the build; the text inks pass WCAG AA;
- in headless Chromium against a local server, with every outside request
  answered locally: no horizontal overflow and no console errors at 360x800
  and 1440x900, the mobile menu opens and closes, the thread reaches all four
  steps (and is drawn at once under reduced motion), `/m/<code>` shows the
  crafter card, unknown addresses get the 404, and the Stripe and legal pages
  open.

The browser checks need Playwright's Chromium (`npx playwright install
chromium` once). They are not in the deploy workflow on purpose.

## The design

The app after login is a paper journal, and the site is cut from the same
paper: warm dotted paper, white cards held on with washi tape, ink stamps,
kraft tags tied on with twine as buttons, the green wax seal with the igloo.
The pieces live in `src/components/Journal.jsx` (Tape, Stamp, JTag,
StoreTags, Phone) and the tokens at the top of `src/index.css`.

Hard rules: Outfit 600 headings at -0.035em, Hanken Grotesk text, no italics
anywhere, every text colour AA on the paper it sits on. Say "crafters", never
"makers"; "the handmade stamp", never a certif- word; "project" for what you
make, "chart" for the stitch grid, "pattern" only for what is sold.

## Motion

One idea: a thread is sewn through the crafter's journey
(`src/components/Journey.jsx`, `#journey`) as you scroll, and each step's
stamp presses down when the thread reaches it. The path is computed from the
step nodes, drawn by a scroll-linked dash offset that never unpicks, with a
needle at its tip. Everything else only settles into place, through one
IntersectionObserver (`useReveal` in `src/hooks.js`). Under
`prefers-reduced-motion` the thread is drawn and every stamp shown at once.

The page also renders without JavaScript: the hidden states are gated on an
`html.js` class set by an inline script.

## App screens, hats and the social card

The screens on the page are real captures of the app. The plain phone
screens come from the store shots in the app repo
(`promo/shots/knitlo/phone`); a few (`project-stamp`, `portfolio-leader`,
`selling`, `gift`, `giveaway`, `widget`) were captured or retouched by hand
and are not regenerated. The scripts use this repo's own Playwright, because
there is no sharp or ImageMagick on this machine.

```
node tools/resize-screens.mjs   # store shots -> public/images/app/*.webp
node tools/make-seal.mjs        # the app's completion stamp -> public/images/seal.png
node tools/make-og.mjs          # renders the 1200x630 social card with the site's own CSS
```

`make-og.mjs` loads Google Fonts, so it needs the network; nothing else here does.

The forty hats in the Your-corner shelf are the app's own art, copied from
`assets/images/hats` and retightened so each hat fills its tile:

```
node tools/crop-hats.mjs        # rewrites each viewBox to the drawing's bounds
```

`src/components/hats.js` lists the eight collections in the app's own order
(`lib/data/studio_rewards.dart`). If a hat is added there, add it here too.

## The screen recording

`public/videos/hats.mp4` is a real capture of the prod app, not
mockups. The pipeline, run from the app repo:

1. Serve the prod web build and sign in, saving the session:
   `node tool/webtest/serve.js build/webprod 8091`, then `drive.js … --savestate`.
2. Record with the harness: `drive.js --state <state.json> --video <dir>,412,915`
   followed by the clicks to perform. Record at the viewport size — asking for a
   larger video pads the frame instead of scaling it.
3. The harness writes variable-framerate WebM, and seeking into VFR by frame
   does not line up. So `promo/src/SiteClip.tsx` renders in two passes: a full
   re-encode to constant 30fps (`SiteHatsFull`), then a trim of that
   (`SiteHats`). Remotion carries its own encoder; there is no ffmpeg here.

Re-shoot whenever the screens change. Only `hats.mp4` is on the page now.

## Reviewing a change

```
npm run build && npx vite preview --port 4179
node tools/shoot.mjs desktop shot.png     # or: mobile (390), small (360), tablet
node tools/slice.mjs shot.png ./slices 6  # tall page -> readable chunks
```

`shoot.mjs` forces lazy images eager and fires every scroll reveal before it
captures, so a screenshot shows the finished page rather than a half-loaded one.

## Favicons

Search engines want a square icon sized in multiples of 48, and Bing still
looks for `/favicon.ico` at the root. Both are generated from
`public/images/logo_app.png` — the sage brand tile:

```
node tools/make-favicons.mjs
```

No dependencies. Rerun it if the brand mark changes, and commit the output.
