import { useReveal } from '../hooks';
import './Market.css';

/* The pattern market (2026-12-09, with the Knitlo rename). A maker sells
   the pattern of a piece they made in the app; another maker buys it and
   reads it in the app. The cards are the shop's own shape — photo, title,
   craft and level, price — shown with the owner's own knitting. */
const CARDS = [
  { img: '/images/market/colourwork-bag.webp', title: 'Bingo Snowflake chart', meta: 'Knitting · Intermediate', price: '30 kr',
    alt: 'A phone showing a snowflake colourwork chart, propped against a bag beside two balls of yarn' },
  { img: '/images/market/phone-bag.webp', title: 'Blue phone bag', meta: 'Knitting · Beginner', price: 'Free',
    alt: 'Blue knitting on the needles next to a phone counting rows' },
  { img: '/images/market/tree-bag.webp', title: 'Christmas tree phone bag', meta: 'Knitting · Intermediate', price: '45 kr',
    alt: 'A snowflake chart on a phone, with yarn, at the foot of a tree' },
];

const POINTS = [
  { title: 'Free, or your price',
    body: 'Give a pattern away or set what it costs. Knitlo keeps 10% of a sale; the rest is paid out to you through Stripe.' },
  { title: 'Only from handmade pieces',
    body: 'A pattern comes from a piece that passed the handmade check — your own steps, charts and photos, nothing imported or copied.' },
  { title: 'Read the way you make',
    body: 'Size, gauge and materials first, charts you can zoom, steps you tick off as you go, and a check against the yarn on your shelf.' },
  { title: 'Reviewed by people who made it',
    body: 'Only buyers can review, and they say whether it was easy to follow — so the score means something.' },
];

export default function Market() {
  useReveal();

  return (
    <section className="section" id="market">
      <div className="container">
        <div className="patch patch--paper market-patch reveal">
          <div className="market-top">
          <div className="market-head head head--wide">
            <span className="tag tag--quiet">The market</span>
            <h2 className="h-lg">
              Sell the pattern,
              <span className="em-line">keep the piece.</span>
            </h2>
            <p className="lede">
              Everything you recorded while making — the steps, the charts, the
              photos, the yarn — is already a pattern. Press Sell and another
              maker can buy it, read it in the app and make their own.
            </p>
          </div>

          {/* The shop's two sides: a pattern on sale, and the same pattern
              open in the reader of someone who bought it. */}
          <div className="market-shots">
            <figure className="market-shot market-shot--a">
              <div className="device"><div className="device-screen">
                <img src="/images/app/listing.webp" alt="A pattern in the Knitlo Market: a baby suit with a cable panel by Nora, 45 kr, rated 4.7, with Preview and Buy" loading="lazy" width="640" height="1437" />
              </div></div>
            </figure>
            <figure className="market-shot market-shot--b">
              <div className="device"><div className="device-screen">
                <img src="/images/app/reader.webp" alt="The same pattern in the reader: the materials, a Check my shelf button, the tools and techniques, and Start making" loading="lazy" width="640" height="1437" />
              </div></div>
            </figure>
          </div>
          </div>

          <ul className="market-cards" aria-label="Patterns in the Knitlo market">
            {CARDS.map((c, i) => (
              <li key={c.title} className={`market-card reveal reveal-delay-${i + 1}`}>
                <img src={c.img} alt={c.alt} loading="lazy" width="640" height="640" />
                <span className={`market-price ${c.price === 'Free' ? 'is-free' : ''}`}>{c.price}</span>
                <h3 className="market-title">{c.title}</h3>
                <p className="market-meta">{c.meta}</p>
              </li>
            ))}
          </ul>

          <ul className="market-points">
            {POINTS.map((p) => (
              <li key={p.title}>
                <h3 className="h-md">{p.title}</h3>
                <p>{p.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <span className="thread sew sew--down" aria-hidden="true" />
    </section>
  );
}
