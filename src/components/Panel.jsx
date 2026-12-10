import './Panel.css';
import { Phone, Stamp, Tape } from './Journal';
import { IconPeople, IconSeal, IconStopwatch, IconVote } from './Icons';

/* WHO GIVES THE STAMP — the Expert Panel, and the climb to a seat on it.

   The ladder is a real sequence with real, checkable requirements, which is
   the only reason it is numbered. Every figure comes from the app:
   legacy_room_screen.dart for the rungs, the handmade review migrations for
   the panel's rules. Do not round them up to sound better. */
const RUNGS = [
  { rank: 'Crafter', need: 'Where everyone starts, the moment you open the app.' },
  { rank: 'Artisan', need: 'Three projects made on your own and recorded step by step.' },
  { rank: 'Master Artisan', need: 'Four projects with the handmade stamp.' },
  { rank: 'Inspiring Leader', need: 'Ten more reactions and one more stamped project.', last: true },
];

const RULES = [
  { icon: <IconPeople size={22} />, title: 'Three reviewers, never you',
    body: 'Each request goes to three Inspiring Leaders at once, chosen from whoever has the lightest load that day.' },
  { icon: <IconSeal size={22} />, title: 'Who work your craft',
    body: 'A reviewer must hold a stamped project in the same craft as the one they review. Knitters review knitting.' },
  { icon: <IconVote size={22} />, title: 'The majority decides',
    body: 'Two votes settle it. A no comes with a written reason, sent back to the crafter who asked.' },
  { icon: <IconStopwatch size={22} />, title: 'Seven days to answer',
    body: 'The seat asks something of you. Going away? Pause it, and your queue moves to someone else.' },
];

export default function Panel() {
  return (
    <section className="section panel" id="panel" aria-labelledby="panel-title">
      <span id="proof" className="anchor-alias" aria-hidden="true" />
      <div className="container">
        <div className="panel-top">
          <header className="section-head reveal">
            <Stamp ink="green">The Expert Panel</Stamp>
            <h2 className="h-lg" id="panel-title">
              The stamp comes from crafters, <span className="sage">not from us.</span>
            </h2>
            <p className="lede">
              Knitlo does not decide what counts as handmade. Crafters who have
              shown their own work do, and every one of them started where you
              are now. There is no application, no invitation and no fee: make
              your work, show how it was made, and the seat comes to you.
            </p>
          </header>

          <div className="panel-proof reveal reveal-d2">
            <Phone
              className="panel-phone"
              src="/images/app/portfolio-leader.webp"
              alt="Nora's portfolio in Knitlo: Inspiring Leader, 65 hours honed, 2 projects, 6 reactions, 1 handmade, and the ladder from Crafter to Leader with the Expert Panel unlocked"
            >
              <Tape tone="lilac" className="panel-phone-tape" />
            </Phone>
            <Stamp ink="plum" className="panel-proof-stamp press">Expert Panel unlocked</Stamp>
          </div>
        </div>

        {/* The climb: four rungs on ruled paper, each with what it costs. */}
        <div className="panel-climb sheet reveal">
          <Tape tone="butter" className="panel-climb-tape" />
          <p className="panel-climb-label">The climb, rung by rung</p>
          <ol className="panel-ladder">
            {RUNGS.map((r, i) => (
              <li key={r.rank} className={`panel-rung ${r.last ? 'panel-rung--last' : ''}`}>
                <span className="panel-rung-n" aria-hidden="true">{i + 1}</span>
                <h3 className="h-sm">{r.rank}</h3>
                <p>{r.need}</p>
                {r.last && <Stamp ink="plum" className="panel-rung-stamp">Opens a seat on the panel</Stamp>}
              </li>
            ))}
          </ol>
        </div>

        <ul className="panel-rules">
          {RULES.map((r, i) => (
            <li key={r.title} className={`panel-rule sheet reveal reveal-d${i + 1}`}>
              <span className="panel-rule-icon">{r.icon}</span>
              <h3 className="h-sm">{r.title}</h3>
              <p>{r.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
