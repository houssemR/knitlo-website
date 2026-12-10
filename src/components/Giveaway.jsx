import './Giveaway.css';
import { Phone, Stamp, Tape } from './Journal';

/* GIFTS. The only flow in the app with two people in it, so each step is
   stamped with whoever acts. Wording follows the app's own screen
   (giveawayFlowStep1–5 in app_en.arb), with the finished project first. */
const STEPS = [
  { who: 'You', title: 'Finish the project',
    body: 'A giveaway starts from a finished project, with its steps and its hours already in place.' },
  { who: 'You', title: 'Wrap it up',
    body: 'Write what its next owner should know, pick the paper, the bow and the confetti, and publish it.' },
  { who: 'You', title: 'Offer it to your friends',
    body: 'Post it to your friends’ feed and any of them can ask for it, or send it straight to one person. Nothing is for sale here: it is a gift.' },
  { who: 'They', title: 'Friends ask for it',
    body: 'Every request comes with a message. Look at who is asking, and what they make, before you decide.' },
  { who: 'You', title: 'Choose who it goes to',
    body: 'Pick one. Everyone else is told kindly, and the project is marked as spoken for.' },
  { who: 'Both', title: 'A private thread until it arrives',
    body: 'Accepting opens a conversation only the two of you can see. When it arrives they mark it received, which closes the thread and removes the address you shared.' },
];

const INK = { You: 'green', They: 'blue', Both: 'plum' };

export default function Giveaway() {
  return (
    <section className="section give" id="giveaway" aria-labelledby="give-title">
      <div className="container give-grid">
        <div className="give-copy">
          <header className="section-head reveal">
            <Stamp ink="red">Gifts</Stamp>
            <h2 className="h-lg" id="give-title">
              A project is not finished <span className="sage">until it finds a home.</span>
            </h2>
            <p className="lede">
              When a project is done and you would rather someone else had it,
              give it away. Here is the whole hand-over, from the finished
              project to the moment it lands on somebody’s table.
            </p>
          </header>

          <div className="give-shots reveal reveal-d2">
            <Phone
              className="give-phone give-phone--a"
              src="/images/app/gift.webp"
              alt="The wrapping wizard in Knitlo: a baby suit wrapped in pink ribbon at the final review, before it is published"
              height={1437}
            />
            <Phone
              className="give-phone give-phone--b"
              src="/images/app/giveaway.webp"
              alt="The Gifts page: how a giveaway works, and the history of what you have given"
              height={1437}
            >
              <Tape tone="coral" className="give-phone-tape" />
            </Phone>
          </div>
        </div>

        <div className="give-flow sheet reveal">
          <Tape tone="butter" className="give-flow-tape" />
          <ol>
          {STEPS.map((s, i) => (
            <li key={s.title} className="give-step">
              <span className="give-n" aria-hidden="true">{i + 1}</span>
              <div>
                <h3 className="h-sm">{s.title}</h3>
                <p>{s.body}</p>
              </div>
              <Stamp ink={INK[s.who]} className="give-who">{s.who}</Stamp>
            </li>
          ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
