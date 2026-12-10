import './Charts.css';
import { Phone, Stamp, Tape } from './Journal';
import { IconToolbox, IconYarn } from './Icons';

/* DESIGN A CHART — the chart editor, with My shelf and My toolbox.

   Everything shown is one real chart from the app: the hearts-and-diamonds
   colourwork on the phones, the same repeat knitted up 3 x 3, and the rows
   and metres the app wrote for it. The rows are the app's own output for
   this chart, not copy. A chart is the stitch grid a crafter draws; it is
   always their own design (never imported or copied), and "pattern" is kept
   for what is sold in the Market. */

const POINTS = [
  ['Paint with the yarn you own',
    'Every colour on the palette is a yarn from My shelf, and it knows how many metres you have. The chart warns you before you run short.'],
  ['Start from a base colour',
    'Every stitch you don’t paint is knitted in it, or stays white if you choose none.'],
  ['Keep it, or cast on',
    'Save it to My charts, add it to a project, or start a project from it. The yarn you use comes off your shelf.'],
];

/* The chart's yarns, sampled from the editor capture. */
const YARN = { C: '#F2EADF', P: '#2E4A3A' };

/* The first three rows as the chart draws them, stitch 24 on the left to
   stitch 1 on the right. Right-side rows are worked from the right and
   wrong-side rows from the left, so each strip fills in that direction. */
const ROWS = [
  { n: 1, side: 'Right side', text: 'Knit in Pine.', cells: 'P'.repeat(24) },
  { n: 2, side: 'Wrong side', text: '*P in Pine, p3 in Cream, rep from * to end.', cells: 'PCCC'.repeat(6) },
  { n: 3, side: 'Right side', text: '*K in Pine, k in Cream, rep from * to end.', cells: 'CP'.repeat(12) },
];

const NEED = [
  ['Cream', '#F2EADF', '12.2', '900'],
  ['Pine', '#2E4A3A', '6.2', '450'],
  ['Rust', '#9A4A33', '2.9', '225'],
  ['Mustard', '#D8A657', '1.2', '225'],
  ['Sage', '#8FA58C', '0.6', '225'],
];

const KIT = [
  { icon: <IconYarn size={22} />, title: 'My shelf',
    body: 'Your yarn stash, with the length and colour of every yarn. Add yarn to any project or step, and what you use comes off the shelf.' },
  { icon: <IconToolbox size={22} />, title: 'My toolbox',
    body: 'The tools you own, each with its icon. Pick them on any project or step instead of typing them in again.' },
];

export default function Charts() {
  let rowStart = 0;

  return (
    <section className="section charts" id="charts" aria-labelledby="charts-title">
      <span id="pattern" className="anchor-alias" aria-hidden="true" />
      <div className="container">
        <div className="charts-top">
          <header className="section-head reveal">
            <Stamp ink="blue">Design a chart</Stamp>
            <h2 className="h-lg" id="charts-title">
              Chart it stitch by stitch. <span className="sage">See it knitted up.</span>
            </h2>
            <p className="lede">
              Draw a chart of your own on a grid: knit and purl, decreases and
              increases, cables, yarn-overs and colourwork. Paint it in the yarn
              on your shelf, see how it knits up, and the app writes it out for
              you, row by row.
            </p>
            <dl className="charts-points">
              {POINTS.map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </header>

          <div className="charts-stage reveal reveal-d2">
            <Phone
              className="charts-phone charts-phone--a"
              src="/images/pattern/chart.webp"
              alt="The chart editor in Knitlo: a hearts-and-diamonds colourwork chart, 24 stitches by 30 rows, with the stitch symbols and the shelf yarns underneath"
              height={1351}
            />
            <Phone
              className="charts-phone charts-phone--b"
              src="/images/pattern/knitted.webp"
              alt="The same chart knitted up: a realistic preview of one repeat in cream, pine, rust, mustard and sage"
              height={1351}
            >
              <Tape tone="sky" className="charts-phone-tape" />
            </Phone>
            <Stamp ink="blue" className="charts-own press">Your own design</Stamp>
          </div>
        </div>

        <div className="charts-made">
          <figure className="polaroid charts-swatch reveal">
            <Tape tone="butter" className="charts-swatch-tape" />
            <img src="/images/pattern/swatch.webp" alt="The hearts-and-diamonds chart knitted up in Knitlo, the repeat tiled three by three" loading="lazy" width="840" height="797" />
            <figcaption>The chart above, knitted up and tiled 3 × 3</figcaption>
          </figure>

          <div className="charts-rows sheet reveal reveal-d2">
            <Tape tone="coral" className="charts-rows-tape" />
            <p className="charts-label">Row by row</p>
            <ul className="charts-setup">
              <li>Cast on 24 sts.</li>
              <li>22 sts and 29 rows to 10 cm, worked in stockinette.</li>
            </ul>
            <ol className="charts-rowlist">
              {ROWS.map((r) => {
                const start = rowStart;
                rowStart += r.cells.length;
                const rs = r.side === 'Right side';
                return (
                  <li key={r.n}>
                    <p className="charts-row-head">
                      <span className="charts-row-n">Row {r.n}</span>
                      <span className="charts-row-side">{r.side}</span>
                    </p>
                    <p className="charts-row-text">{r.text}</p>
                    <span className="charts-strip" aria-hidden="true">
                      {[...r.cells].map((c, i) => (
                        <i key={i} style={{ background: YARN[c], '--k': start + (rs ? r.cells.length - 1 - i : i) }} />
                      ))}
                    </span>
                  </li>
                );
              })}
            </ol>
            <p className="charts-label">Yarn you need</p>
            <table className="charts-need">
              <tbody>
                {NEED.map(([name, hex, need, have]) => (
                  <tr key={name}>
                    <th scope="row"><i style={{ background: hex }} aria-hidden="true" />{name}</th>
                    <td>{need} m</td>
                    <td>you have {have} m</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <ul className="charts-kit">
          {KIT.map((k, i) => (
            <li key={k.title} className={`charts-kit-item reveal reveal-d${i + 1}`}>
              <span className="charts-kit-icon">{k.icon}</span>
              <div>
                <h3 className="h-sm">{k.title}</h3>
                <p>{k.body}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
