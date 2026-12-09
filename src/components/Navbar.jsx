import { useEffect, useState } from 'react';
import './Navbar.css';

/* Seven links, all pointing at sections of this one page. The old bar also
   carried one in the actions slot, which read as a site map rather than a way
   around one page. */
const LINKS = [
  ['#making', 'Document'],
  ['#pattern', 'Patterns'],
  ['#market', 'Market'],
  ['#counter', 'Row counter'],
  ['#corner', 'Your corner'],
  ['#proof', 'Certified'],
  ['#panel', 'Expert Panel'],
  ['#giveaway', 'Giveaways'],
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 32);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <nav className={`nav ${scrolled ? 'nav--scrolled' : ''}`}>
      {/* Christmas 2026 only: the Instagram bio links to this page, and links
          there can only be changed in the phone app. Take it down after 24 Dec. */}
      <div className="nav-ribbon">
        <div className="container nav-ribbon-inner">
          <span>Christmas<span className="nav-ribbon-more"> knit-along · 1–24 December, in groups of five</span><span className="nav-ribbon-short">:</span></span>
          <span className="nav-ribbon-links">
            <a href="/christmas/" hrefLang="en">English</a>
            <a href="/jul/" hrefLang="da">Dansk</a>
            <a href="/julestrikk/" hrefLang="nb">Norsk</a>
            <a href="/julstickning/" hrefLang="sv">Svenska</a>
          </span>
        </div>
      </div>
      <div className="container nav-inner">
        <a href="#top" className="nav-brand" onClick={() => setOpen(false)}>
          <img src="/images/brand/knitlo-wordmark.png" alt="Knitlo" className="nav-wordmark" width="120" height="29" />
        </a>

        <div className={`nav-links ${open ? 'is-open' : ''}`}>
          {LINKS.map(([href, label]) => (
            <a key={href} href={href} onClick={() => setOpen(false)}>{label}</a>
          ))}
          <a href="https://apps.apple.com/app/id6792596703" target="_blank" rel="noopener" className="nav-cta-mobile" onClick={() => setOpen(false)}>Get the app — free</a>
        </div>

        <a
          href="https://apps.apple.com/app/id6792596703"
          target="_blank" rel="noopener"
          className="btn btn-primary nav-cta"
        >Get the app</a>

        <button
          className="nav-burger"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          <span /><span /><span />
        </button>
      </div>
    </nav>
  );
}
