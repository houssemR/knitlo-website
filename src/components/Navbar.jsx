import { useEffect, useState } from 'react';
import './Navbar.css';
import { APP_STORE_URL } from '../links';

/* Every link is a section of this one page, in the order the page reads. */
const NAV_LINKS = [
  ['#journey', 'How it works'],
  ['#panel', 'The stamp'],
  ['#charts', 'Charts'],
  ['#counter', 'Row counter'],
  ['#market', 'Market'],
  ['#corner', 'Your corner'],
  ['#giveaway', 'Gifts'],
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Escape closes the menu; so does growing past the phone layout.
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    const mq = window.matchMedia('(min-width: 1101px)');
    const onMq = () => mq.matches && setOpen(false);
    window.addEventListener('keydown', onKey);
    mq.addEventListener?.('change', onMq);
    return () => {
      window.removeEventListener('keydown', onKey);
      mq.removeEventListener?.('change', onMq);
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <nav className={`nav ${scrolled ? 'nav--scrolled' : ''} ${open ? 'nav--open' : ''}`} aria-label="Main">
      {/* Christmas 2026 only: the Instagram bio links to these pages, and a
          link there can only be changed in the phone app. Take the ribbon
          down after 24 December (and the hero's padding with it). */}
      <div className="nav-ribbon">
        <div className="container nav-ribbon-inner">
          <span>Christmas knit-along<span className="nav-ribbon-more"> · 1–24 December, in groups of five</span></span>
          <span className="nav-ribbon-links">
            <a href="/christmas/" hrefLang="en">English</a>
            <a href="/jul/" hrefLang="da">Dansk</a>
            <a href="/julestrikk/" hrefLang="nb">Norsk</a>
            <a href="/julstickning/" hrefLang="sv">Svenska</a>
          </span>
        </div>
      </div>

      <div className="container nav-inner">
        <a href="#top" className="nav-brand" onClick={close} aria-label="Knitlo, back to the top">
          <img src="/images/brand/knitlo-wordmark.png" alt="Knitlo" className="nav-wordmark" width="998" height="243" />
        </a>

        <div id="nav-menu" className={`nav-links ${open ? 'is-open' : ''}`}>
          {NAV_LINKS.map(([href, label]) => (
            <a key={href} href={href} onClick={close}>{label}</a>
          ))}
          <a href={APP_STORE_URL} target="_blank" rel="noopener noreferrer" className="nav-cta-mobile" onClick={close}>
            Get Knitlo, free
          </a>
        </div>

        <a href={APP_STORE_URL} target="_blank" rel="noopener noreferrer" className="nav-cta">Get the app</a>

        <button
          type="button"
          className="nav-burger"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="nav-menu"
          onClick={() => setOpen((v) => !v)}
        >
          <span /><span /><span />
        </button>
      </div>
    </nav>
  );
}
