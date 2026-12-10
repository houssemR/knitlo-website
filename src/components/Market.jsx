import './Market.css';
import { Phone, Stamp, Tape } from './Journal';
import { IconBank, IconLock, IconTag } from './Icons';

/* THE MARKET. A crafter sells the pattern of a project they made in the
   app, once it has the handmade stamp; another crafter buys it and reads it
   in the app. The cards are the shop's own shape (photo, title, craft and
   level, price), shown with the owner's own knitting. Never print the
   commission, the fees or the payout threshold here. */
const CARDS = [
  { img: '/images/market/colourwork-bag.webp', title: 'Bingo Snowflake', meta: 'Knitting · Intermediate', price: '30 kr', tape: 'sky',
    alt: 'A phone showing a snowflake colourwork chart, propped against a bag beside two balls of yarn' },
  { img: '/images/market/phone-bag.webp', title: 'Blue phone bag', meta: 'Knitting · Beginner', price: 'Free', tape: 'leaf',
    alt: 'Blue knitting on the needles next to a phone counting rows' },
  { img: '/images/market/tree-bag.webp', title: 'Christmas tree phone bag', meta: 'Knitting · Intermediate', price: '45 kr', tape: 'coral',
    alt: 'A snowflake chart on a phone, with yarn, at the foot of a tree' },
];

const POINTS = [
  { title: 'Free, or your price',
    body: 'Give a pattern away or set what it costs. Change the price, or take it off sale, whenever you like.' },
  { title: 'Only from stamped projects',
    body: 'A pattern comes from a project with the handmade stamp: your own steps, charts and photos, never a pattern you bought or imported.' },
  { title: 'Read the way you make',
    body: 'Size, gauge and materials first, charts you can zoom, steps you tick off as you go, and a check against the yarn on your shelf.' },
  { title: 'Reviewed by people who made it',
    body: 'Only buyers can review, and they say whether it was easy to follow, so the score means something.' },
];

const MONEY = [
  { icon: <IconTag size={22} />, title: 'A crafter buys it', body: 'They pay for it through Stripe, the payment service Knitlo uses.' },
  { icon: <IconLock size={22} />, title: 'Stripe keeps it safe', body: 'Card details, your identity check and your bank details stay with Stripe. Knitlo never sees them.' },
  { icon: <IconBank size={22} />, title: 'Paid out to your bank', body: 'Stripe pays your earnings out to your own bank account. Your Selling page shows each one on its way.' },
];

export default function Market() {
  return (
    <section className="section market" id="market" aria-labelledby="market-title">
      <div className="container">
        <div className="market-top">
          <header className="section-head reveal">
            <Stamp ink="ochre">The Market</Stamp>
            <h2 className="h-lg" id="market-title">
              Sell the pattern. <span className="sage">Keep the project.</span>
            </h2>
            <p className="lede">
              Everything you recorded while making it, the steps, the charts,
              the photos and the yarn, is already a pattern. Put it in the
              Market and another crafter can buy it, read it in the app and
              make their own.
            </p>
          </header>

          <div className="market-shots reveal reveal-d2">
            <Phone
              className="market-phone market-phone--a"
              src="/images/app/listing.webp"
              alt="A pattern in the Knitlo Market: a baby suit with a cable panel by Nora, 45 kr, rated 4.7, with Preview and Buy"
              height={1437}
            />
            <Phone
              className="market-phone market-phone--b"
              src="/images/app/reader.webp"
              alt="The same pattern in the reader: the materials, a Check my shelf button, the tools and techniques, and Start making"
              height={1437}
            >
              <Tape tone="butter" className="market-phone-tape" />
            </Phone>
          </div>
        </div>

        <ul className="market-cards" aria-label="Patterns in the Knitlo Market">
          {CARDS.map((c, i) => (
            <li key={c.title} className={`market-card reveal reveal-d${i + 1}`}>
              <Tape tone={c.tape} className="market-card-tape" />
              <img src={c.img} alt={c.alt} loading="lazy" width="640" height="640" />
              <div className="market-card-body">
                <h3 className="h-sm">{c.title}</h3>
                <p>{c.meta}</p>
              </div>
              <span className={`market-price ${c.price === 'Free' ? 'is-free' : ''}`}>
                <span className="market-price-hole" aria-hidden="true" />{c.price}
              </span>
            </li>
          ))}
        </ul>

        <ul className="market-points">
          {POINTS.map((p, i) => (
            <li key={p.title} className={`reveal reveal-d${i + 1}`}>
              <h3 className="h-sm">{p.title}</h3>
              <p>{p.body}</p>
            </li>
          ))}
        </ul>

        <div className="market-money sheet reveal" id="payouts">
          <Tape tone="lilac" className="market-money-tape" />
          <div className="market-money-head">
            <p className="market-money-label">Getting paid</p>
            <h3 className="h-md">The money goes through Stripe, and straight to your bank.</h3>
          </div>
          <ol className="market-money-steps">
            {MONEY.map((m, i) => (
              <li key={m.title}>
                <span className="market-money-icon">{m.icon}<b aria-hidden="true">{i + 1}</b></span>
                <h4>{m.title}</h4>
                <p>{m.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
