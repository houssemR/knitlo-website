import './Hero.css';
import { Phone, Stamp, StoreTags, Tape } from './Journal';

/* The four crafts the app ships, each with the companion that comes with
   its theme (the same four the app's welcome screen shows). */
const CRAFTS = [
  { craft: 'Knitting', mascot: 'Yarnia', img: 'purl', w: 262, tape: 'leaf' },
  { craft: 'Crochet', mascot: 'Picot', img: 'picot', w: 356, tape: 'butter' },
  { craft: 'Embroidery', mascot: 'Hoopla', img: 'hoopla', w: 242, tape: 'lilac' },
  { craft: 'Sewing', mascot: 'Spoolie', img: 'spool', w: 270, tape: 'sky' },
];

const JOURNEY = ['Make', 'Get stamped', 'Sell', 'Get paid'];

export default function Hero() {
  return (
    <header className="hero" id="top">
      <div className="container hero-grid">
        <div className="hero-copy">
          <Stamp className="hero-eyebrow">Knitting · Crochet · Embroidery · Sewing</Stamp>

          <h1 className="h-xl hero-title">
            <span className="hero-line">Make it by hand.</span>
            <span className="hero-line">Get it <span className="hero-stamped">stamped</span>.</span>
            <span className="hero-line sage">Sell the pattern.</span>
          </h1>

          <p className="lede hero-lede">
            Knitlo is the journal for everything you make by hand. Photograph
            every step, count the rows, time the work. Experienced crafters
            give it the handmade stamp, and the stamp lets you sell the
            pattern, paid to your own bank account through Stripe.
          </p>

          <StoreTags className="hero-stores" />

          <a className="hero-path" href="#journey">
            <span className="sr-only">How it works: </span>
            <ol aria-hidden="true">
              {JOURNEY.map((s, i) => (
                <li key={s}><b>{i + 1}</b>{s}</li>
              ))}
            </ol>
            <span className="hero-path-go">See how it works</span>
          </a>

          <p className="hero-note">Free on iPhone, iPad and Android · in 12 languages</p>
        </div>

        {/* A page of the journal: two real screens taped onto kraft, the
            wax seal pressed beside them. */}
        <div className="hero-collage">
          <div className="hero-board" aria-hidden="true" />
          <Phone
            className="hero-phone hero-phone--back"
            src="/images/app/market.webp"
            alt="The Knitlo Market, stamped Now open: patterns written by crafters in the app, a wildflower embroidery hoop for 40 kr and a baby suit for 45 kr"
            height={1385}
            eager
          />
          <Phone
            className="hero-phone hero-phone--front"
            src="/images/app/project-stamp.webp"
            alt="Nora's finished project in Knitlo: the baby suit with her wax seal, the Handmade and Given away stamps, Download PDF and On sale 45 kr"
            eager
          >
            <Tape tone="butter" className="hero-phone-tape" />
          </Phone>
          <img className="hero-seal" src="/images/seal.png" alt="" width="440" height="440" />
          <span className="note hero-note-steps" aria-hidden="true">10 steps · 2 d 17 h</span>
          <Stamp ink="ochre" className="hero-sale" aria-hidden="true">On sale</Stamp>
        </div>
      </div>

      <div className="container">
        <ul className="hero-crafts" aria-label="The four crafts in Knitlo">
          {CRAFTS.map((c, i) => (
            <li key={c.craft} className="hero-craft" style={{ '--i': i }}>
              <Tape tone={c.tape} className="hero-craft-tape" />
              <img src={`/images/mascots/${c.img}.webp`} alt="" width={c.w} height="360" loading="lazy" />
              <span className="hero-craft-name">{c.craft}</span>
              <span className="hero-craft-mascot">with {c.mascot}</span>
            </li>
          ))}
          <li className="hero-craft hero-craft--own" style={{ '--i': 4 }}>
            <span className="hero-craft-name">…or a craft of your own</span>
            <span className="hero-craft-mascot">file it under Others</span>
          </li>
        </ul>
      </div>
    </header>
  );
}
