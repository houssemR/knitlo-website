import { useEffect, useRef } from 'react';
import './Journey.css';
import { Phone, Stamp, StoreTags, Tape } from './Journal';
import {
  IconBank, IconBook, IconCamera, IconCheck, IconEye, IconIgloo, IconLock, IconPeople,
  IconSeal, IconShield, IconStar, IconStopwatch, IconStory, IconTag, IconVote, IconYarn,
} from './Icons';

/* THE CRAFTER'S JOURNEY — the heart of the page.

   Four steps, in the order the app enforces them: a project is made and
   recorded; the Expert Panel gives it the handmade stamp; the stamp opens
   the Market (the Market is closed to a crafter until one of their projects
   has it, and only a stamped project can be listed — listing_blockers()
   'not_certified'); a sale is paid through Stripe and paid out to the
   crafter's own bank account through Stripe.

   As the page is read, a thread is sewn down through the four steps and
   each step's stamp comes down when the thread reaches it. The thread only
   ever moves forward. Never print the commission, fees or payout
   threshold here. */

const STEPS = [
  {
    key: 'make',
    anchor: 'making',
    label: 'Make',
    title: 'Create a project and photograph every step',
    body: 'Start with a photo and a name. Each time you work on it, add a step: what you did, the photos, the yarn and the tools. The stopwatch and the row counter live on the step, so the hours and the rows are recorded while you make.',
    facts: [
      [<IconCamera key="i" />, 'Photos of every step, in order'],
      [<IconYarn key="i" />, 'Yarn from My shelf, tools from My toolbox'],
      [<IconStopwatch key="i" />, 'Real hours and rows, kept on the step'],
      [<IconBook key="i" />, 'Charts you drew yourself, kept with it'],
    ],
    more: ['#counter', 'The row counter and stopwatch'],
    stamp: { text: 'Recorded', ink: 'green', icon: <IconCheck /> },
    visual: <MakeVisual />,
  },
  {
    key: 'stamp',
    anchor: 'stamp',
    label: 'Get stamped',
    title: 'Ask for the handmade stamp',
    body: 'When the project is finished, ask for the stamp. It goes to the Expert Panel: three experienced crafters who work in your craft. They read the project from the first photo to the last, and two votes decide. A no always comes with a written reason.',
    facts: [
      [<IconPeople key="i" />, 'Three reviewers who work your craft'],
      [<IconVote key="i" />, 'Two votes decide it'],
      [<IconStory key="i" />, 'A no comes with a written reason'],
      [<IconSeal key="i" />, 'Crafters earn their seat on the panel'],
    ],
    more: ['#panel', 'How a crafter earns a seat'],
    stamp: { text: 'Handmade', ink: null, icon: <IconIgloo size={13} /> },
    visual: <StampVisual />,
  },
  {
    key: 'sell',
    anchor: 'sell',
    label: 'Sell',
    title: 'The stamp opens the Market',
    body: 'Once one of your projects has the stamp, the Market opens for you. What you recorded becomes the pattern: the steps, the photos, the charts and the yarn. Give it away or set your own price, and other crafters read it step by step in the app.',
    facts: [
      [<IconTag key="i" />, 'Free, or the price you choose'],
      [<IconSeal key="i" />, 'Only projects with the stamp go on sale'],
      [<IconShield key="i" />, 'Your own work, never a bought or imported pattern'],
      [<IconStar key="i" />, 'Reviews only from crafters who bought it'],
    ],
    more: ['#market', 'Inside the Market'],
    stamp: { text: 'On sale', ink: 'ochre', icon: <IconTag /> },
    visual: <SellVisual />,
  },
  {
    key: 'paid',
    anchor: 'paid',
    label: 'Get paid',
    title: 'Get paid securely, through Stripe',
    body: 'Buyers pay through Stripe, and your earnings are paid out through Stripe to your own bank account. Stripe confirms who you are and keeps your bank details; Knitlo never sees them. Your Selling page shows every sale on its way to the bank.',
    facts: [
      [<IconLock key="i" />, 'Payments handled by Stripe'],
      [<IconShield key="i" />, 'Stripe checks your identity, once'],
      [<IconBank key="i" />, 'Paid out to your own bank account'],
      [<IconEye key="i" />, 'Every sale and payout on your Selling page'],
    ],
    more: null,
    stamp: { text: 'Paid out', ink: 'blue', icon: <IconBank /> },
    visual: <PaidVisual />,
  },
];

export default function Journey() {
  const wrapRef = useRef(null);
  const svgRef = useRef(null);
  const maskPathRef = useRef(null);
  const maskRectRef = useRef(null);
  const lineRef = useRef(null);
  const guideRef = useRef(null);
  const needleRef = useRef(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const svg = svgRef.current;
    const maskPath = maskPathRef.current;
    if (!wrap || !svg || !maskPath || !maskPath.getTotalLength) return undefined;

    const steps = [...wrap.querySelectorAll('.journey-steps > .jstep')];
    const nodes = steps.map((s) => s.querySelector('.jstep-node'));
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let total = 0;
    let samples = [];
    let nodeY = [];
    let progress = 0; // 0..1 of the thread sewn; it never goes back
    let raf = 0;

    const reach = (i) => steps[i].classList.add('is-reached');

    const draw = () => {
      const drawn = progress * total;
      maskPath.style.strokeDashoffset = String(total - drawn);
      const needle = needleRef.current;
      if (!needle) return;
      if (reduced || progress <= 0.002 || progress >= 0.998) {
        needle.style.opacity = '0';
        return;
      }
      const p = maskPath.getPointAtLength(drawn);
      const q = maskPath.getPointAtLength(Math.max(0, drawn - 6));
      const a = (Math.atan2(p.y - q.y, p.x - q.x) * 180) / Math.PI;
      needle.setAttribute('transform', `translate(${p.x} ${p.y}) rotate(${a})`);
      needle.style.opacity = '1';
    };

    const lengthAtY = (y) => {
      if (y <= 0) return 0;
      for (const [len, py] of samples) if (py >= y) return len;
      return total;
    };

    const update = () => {
      raf = 0;
      if (!total) return;
      if (reduced) {
        progress = 1;
        steps.forEach((_, i) => reach(i));
      } else {
        const top = wrap.getBoundingClientRect().top;
        const head = window.innerHeight * 0.62 - top;
        progress = Math.max(progress, lengthAtY(head) / total);
        nodeY.forEach((y, i) => { if (y <= head + 4) reach(i); });
      }
      draw();
    };

    const layout = () => {
      const r = wrap.getBoundingClientRect();
      const W = Math.round(r.width);
      const H = Math.round(r.height);
      if (!W || !H) return;
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
      svg.setAttribute('width', String(W));
      svg.setAttribute('height', String(H));
      const rect = maskRectRef.current;
      rect.setAttribute('width', String(W));
      rect.setAttribute('height', String(H));

      const pts = nodes.map((n) => {
        const b = n.getBoundingClientRect();
        return [b.left + b.width / 2 - r.left, b.top + b.height / 2 - r.top];
      });
      nodeY = pts.map((p) => p[1]);
      const narrow = W < 860;
      const all = [[pts[0][0], 0], ...pts, [pts[pts.length - 1][0], H]];
      let d = `M${all[0][0].toFixed(1)} 0`;
      for (let i = 1; i < all.length; i++) {
        const [ax, ay] = all[i - 1];
        const [bx, by] = all[i];
        // The thread weaves: each run bows to the other side.
        const sway = (narrow ? 14 : Math.min(64, W * 0.05)) * (i % 2 ? 1 : -1);
        const c1y = ay + (by - ay) * 0.38;
        const c2y = ay + (by - ay) * 0.62;
        d += ` C${(ax + sway).toFixed(1)} ${c1y.toFixed(1)} ${(bx + sway).toFixed(1)} ${c2y.toFixed(1)} ${bx.toFixed(1)} ${by.toFixed(1)}`;
      }
      [lineRef, guideRef].forEach((ref) => ref.current.setAttribute('d', d));
      maskPath.setAttribute('d', d);
      total = maskPath.getTotalLength();
      maskPath.style.strokeDasharray = `${total} ${total}`;
      samples = [];
      const n = Math.max(40, Math.ceil(total / 10));
      for (let k = 0; k <= n; k++) {
        const len = (k / n) * total;
        samples.push([len, maskPath.getPointAtLength(len).y]);
      }
      update();
    };

    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };

    layout();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => layout()) : null;
    ro?.observe(wrap);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    // Late fonts and images move the nodes; lay out again once they land.
    document.fonts?.ready?.then(layout);
    window.addEventListener('load', layout);
    wrap.classList.add('is-live');
    return () => {
      ro?.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      window.removeEventListener('load', layout);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section className="section journey" id="journey" aria-labelledby="journey-title">
      <div className="container">
        <header className="section-head section-head--center journey-head reveal">
          <Stamp>How Knitlo works</Stamp>
          <h2 className="h-lg" id="journey-title">
            From the first stitch to your <span className="mark">own bank account</span>.
          </h2>
          <p className="lede">
            Four steps, always in this order, and each one opens the next.
            Stop wherever you like: plenty of crafters only ever keep the journal.
          </p>
        </header>

        <div className="journey-track" ref={wrapRef}>
          <svg className="journey-thread" ref={svgRef} aria-hidden="true" focusable="false">
            <defs>
              <mask id="journey-thread-mask" maskUnits="userSpaceOnUse">
                <rect ref={maskRectRef} x="0" y="0" width="0" height="0" fill="black" />
                <path ref={maskPathRef} className="journey-thread-mask" />
              </mask>
            </defs>
            <path ref={guideRef} className="journey-thread-guide" />
            <path ref={lineRef} className="journey-thread-line" mask="url(#journey-thread-mask)" />
            <g ref={needleRef} className="journey-needle">
              <path d="M-30 0 L6 0" />
              <ellipse cx="-24" cy="0" rx="4" ry="1.6" />
            </g>
          </svg>

          <ol className="journey-steps" data-testid="journey-steps">
          {STEPS.map((s, i) => (
            <li
              key={s.key}
              id={s.anchor}
              className={`jstep jstep--${s.key} ${i % 2 ? 'jstep--flip' : ''}`}
              data-step={s.key}
            >
              <span className="jstep-node" aria-hidden="true"><b>{i + 1}</b></span>

              <article className="jstep-card sheet">
                <Tape tone={['leaf', 'butter', 'coral', 'sky'][i]} className="jstep-tape" />
                <p className="jstep-kicker">Step {i + 1} · {s.label}</p>
                <h3 className="h-md jstep-title">{s.title}</h3>
                <p className="jstep-body">{s.body}</p>
                <ul className="jstep-facts">
                  {s.facts.map(([icon, text]) => (
                    <li key={text}>{icon}<span>{text}</span></li>
                  ))}
                </ul>
                {s.more && <p className="jstep-more"><a href={s.more[0]}>{s.more[1]}</a></p>}
                <Stamp
                  ink={s.stamp.ink}
                  icon={s.stamp.icon}
                  className="jstep-stamp press"
                  data-thread=""
                  aria-hidden="true"
                >
                  {s.stamp.text}
                </Stamp>
              </article>

              <div className="jstep-visual">{s.visual}</div>
            </li>
          ))}
          </ol>
        </div>

        <div className="journey-end reveal">
          <span className="journey-knot" aria-hidden="true" />
          <p className="journey-end-text">
            Selling is never required. The journal, the counter and the stamp
            are yours either way.
          </p>
          <StoreTags className="journey-end-tags" />
        </div>
      </div>
    </section>
  );
}

/* ---- the four pictures ----
   Real captures where the app has the screen; where a moment is spread
   over several screens (a review, a payout), a journal card drawn in the
   app's own words. */

function MakeVisual() {
  return (
    <div className="jv jv--make">
      <figure className="polaroid jv-make-photo">
        <Tape tone="coral" className="jv-tape" />
        <img src="/images/market/phone-bag.webp" alt="Blue knitting on the needles beside a phone counting rows in Knitlo" width="640" height="640" loading="lazy" />
        <figcaption>Step 4 · the body</figcaption>
      </figure>
      <Phone
        className="jv-make-phone"
        src="/images/app/counter.webp"
        alt="Recording step 2 of a fringe poncho in Knitlo: the yarn-dial stopwatch running, and 90 rows counted on the same step"
        height={1385}
      />
      <span className="note jv-make-note"><IconYarn /> Yarn from My shelf</span>
    </div>
  );
}

function StampVisual() {
  return (
    <div className="jv jv--stamp">
      <figure className="polaroid jv-stamp-photo">
        <img src="/images/craft/baby-suit.webp" alt="A finished baby suit with a cable panel, knitted in grey wool" width="640" height="600" loading="lazy" />
        <figcaption>Baby suit for my nephew</figcaption>
      </figure>
      <Stamp size="lg" icon={<IconIgloo size={18} />} className="jv-stamp-big press" data-thread="" aria-hidden="true">
        Handmade
      </Stamp>
      <img className="jv-stamp-seal" src="/images/seal.png" alt="" width="440" height="440" loading="lazy" />

      <div className="sheet jv-review" role="img" aria-label="The handmade review: three reviewers who knit, two of them have voted yes, and two votes decide">
        <Tape tone="sky" className="jv-tape" />
        <p className="jv-review-title">Handmade review</p>
        <p className="jv-review-sub">Expert Panel · Knitting</p>
        <ul className="jv-votes">
          {['Reviewer 1', 'Reviewer 2', 'Reviewer 3'].map((r, i) => (
            <li key={r} className={i < 2 ? 'is-yes' : ''}>
              <span className="jv-avatar">{r.slice(-1)}</span>
              <span className="jv-who">{r}<small>knits</small></span>
              <span className="jv-vote">{i < 2 ? <><IconCheck /> Yes</> : 'No vote yet'}</span>
            </li>
          ))}
        </ul>
        <p className="jv-review-foot">Two votes decide it</p>
      </div>
    </div>
  );
}

function SellVisual() {
  return (
    <div className="jv jv--sell">
      <Phone
        className="jv-sell-phone"
        src="/images/app/reader.webp"
        alt="A bought pattern open in the Knitlo reader: the materials, a Check my shelf button, the tools, the techniques and Start making"
        height={1437}
      />
      <div className="sheet jv-lock" role="img" aria-label="The Market opens with your handmade stamp: finish a project, done; get the handmade stamp, done">
        <Tape tone="leaf" className="jv-tape" />
        <div className="jv-lock-shelf" aria-hidden="true">
          <span /><span /><span />
          <Stamp ink="green" icon={<IconCheck />} className="jv-lock-open press" data-thread="">Open</Stamp>
        </div>
        <p className="jv-lock-title">The Market opens with your handmade stamp</p>
        <ol className="jv-lock-stages">
          <li><b><IconCheck /></b>Finish a project</li>
          <li><b><IconCheck /></b>Get the handmade stamp</li>
        </ol>
      </div>
      <span className="jv-price" aria-hidden="true">
        <span className="jv-price-hole" />
        Free, or your price
      </span>
    </div>
  );
}

function PaidVisual() {
  return (
    <div className="jv jv--paid">
      <figure className="jv-clip">
        <Tape tone="butter" className="jv-tape" />
        <img
          src="/images/app/selling.webp"
          alt="The Selling page in Knitlo: what has been earned, the sales, the patterns on sale, and the income by month, in your bank, on its way or not sent yet"
          width="640" height="774" loading="lazy"
        />
      </figure>
      <div className="sheet jv-bank">
        <Tape tone="lilac" className="jv-tape" />
        <p className="jv-bank-head"><IconBank /> Getting paid</p>
        <p className="jv-bank-ready"><IconCheck /> Ready to get paid</p>
        <p className="jv-bank-line">Your bank account is set up, so sales reach you.</p>
        <ul className="jv-bank-list">
          <li>Buyers pay through Stripe</li>
          <li>Paid out to your bank through Stripe</li>
          <li>Bank details stay with Stripe</li>
        </ul>
      </div>
    </div>
  );
}
