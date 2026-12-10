import './Corner.css';
import { Stamp, Tape } from './Journal';
import { ALL_HATS, HAT_COLLECTIONS } from './hats';

/* YOUR CORNER: the part that is purely for fun. A companion for your
   craft's theme, a daily round of five questions, points to spend on hats
   and on the cloth behind your portfolio card. Figures from the app:
   kStreakBonusDays 7 / kStreakBonusPoints 10 (studio_rewards.dart). */
const FACTS = [
  ['5', 'questions a day', 'A fresh round every morning: stitch lore, yarn facts, the history of your own craft. Right answers earn points.'],
  ['7', 'days in a row', 'Play seven days running and the streak pays ten bonus points. Miss a day and it simply starts again.'],
  ['40', 'hats to earn', 'Spend the points on something ridiculous for your companion to wear, then dye it whatever colour you like.'],
];

export default function Corner() {
  return (
    <section className="section corner" id="corner" aria-labelledby="corner-title">
      <div className="container">
        <div className="corner-top">
          <header className="section-head reveal">
            <Stamp ink="plum">Your corner</Stamp>
            <h2 className="h-lg" id="corner-title">
              The part that is <span className="mark">purely for fun</span>.
            </h2>
            <p className="lede">
              Pick the theme of your craft and a hand-drawn companion moves in.
              Answer the day’s five questions, earn points, then spend them on
              a hat for its head, or on the cloth behind the portfolio card
              people see when they visit you.
            </p>
            <ul className="corner-facts">
              {FACTS.map(([n, title, body], i) => (
                <li key={title} className={`reveal reveal-d${i + 1}`}>
                  <span className="corner-num">{n}</span>
                  <div>
                    <h3 className="h-sm">{title}</h3>
                    <p>{body}</p>
                  </div>
                </li>
              ))}
            </ul>
          </header>

          <div className="corner-film reveal reveal-d2">
            <figure className="phone corner-phone">
              <div className="phone-screen">
                <video
                  src="/videos/hats.mp4"
                  poster="/videos/hats-poster.jpg"
                  autoPlay muted loop playsInline preload="metadata"
                  width="640" height="1421"
                  aria-label="Trying on hats in Knitlo and dyeing them different colours"
                />
              </div>
              <Tape tone="lilac" className="corner-phone-tape" />
            </figure>
            <span className="note corner-note">Try it on · dye it</span>
          </div>
        </div>

        {/* The haberdashery drawer: all forty, drawn rather than claimed. */}
        <div className="corner-tray sheet reveal">
          <Tape tone="leaf" className="corner-tray-tape" />
          <div className="corner-tray-head">
            <h3 className="h-md">Forty hats in eight collections</h3>
            <p>Every one earned with points from the daily round. Two collections are for Premium.</p>
          </div>
          <ul className="corner-hats" aria-hidden="true">
            {ALL_HATS.map((id) => (
              <li key={id}>
                <img src={`/images/hats/${id}.svg`} alt="" loading="lazy" width="64" height="64" />
              </li>
            ))}
          </ul>
          <ul className="corner-collections" aria-label="The eight collections">
            {HAT_COLLECTIONS.map((c) => (
              <li key={c.name} className={c.premium ? 'is-premium' : ''}>{c.name}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
