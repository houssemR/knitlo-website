import { useRef } from 'react';
import { useCounter } from '../hooks';
import './Counter.css';
import { Phone, Stamp, Tape } from './Journal';

const POINTS = [
  ['Count where the work is', 'The counter lives on the step you are knitting, so row 42 of the sleeve stays with the sleeve.'],
  ['A second counter for repeats', 'Raglan every 4th row, a cable every 8th. Add a repeat counter beside the main one and let it keep its own place.'],
  ['A stopwatch on the same step', 'Start it when you pick the work up. The hours add up on the step and on the project, so you know what it really took.'],
  ['Night mode, and your home screen', 'One enormous number on black: tap anywhere to count. Or count from the widget on Android and iPhone without opening the app.'],
];

export default function Counter() {
  const rows = useRef(null);
  useCounter(rows, 42);

  return (
    <section className="section counter" id="counter" aria-labelledby="counter-title">
      <div className="container">
        <div className="counter-board">
          <Tape tone="butter" className="counter-tape counter-tape--l" />
          <Tape tone="sky" className="counter-tape counter-tape--r" />
          <div className="counter-grid">
            <div className="counter-copy">
              <header className="section-head reveal">
                <Stamp ink="paper">Row counter and stopwatch</Stamp>
                <h2 className="h-lg" id="counter-title">Never lose your row.</h2>
                <p className="lede">
                  Put the work down mid-row, pick it up three days later, and the
                  count is where you left it: on the step, with the time and the
                  photos, not on a scrap of paper in the yarn basket.
                </p>
              </header>

              <p className="counter-tally" aria-label="42 rows on this sleeve, still counted">
                <b ref={rows} aria-hidden="true">42</b>
                <span aria-hidden="true">rows on this sleeve,<br />still counted</span>
              </p>

              <dl className="counter-list">
                {POINTS.map(([k, v], i) => (
                  <div key={k} className={`reveal reveal-d${i + 1}`}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="counter-stage reveal reveal-d2">
              <Phone
                className="counter-phone"
                src="/images/app/counting.webp"
                alt="Night mode in Knitlo: one large row count on a black screen, tap anywhere to count"
                height={1437}
              />
              <figure className="counter-widget">
                <img src="/images/app/widget.webp" alt="The Knitlo home-screen widget: the project, the step, a timer, a Raglan repeat counter at 2 of 4, the row count, and minus, pause and plus" loading="lazy" width="760" height="669" />
                <figcaption>On your home screen</figcaption>
              </figure>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
