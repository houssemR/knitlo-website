import './Footer.css';
import {
  APP_STORE_URL, FACEBOOK_URL, INSTAGRAM_URL, PINTEREST_URL, PLAY_STORE_URL, SUPPORT_EMAIL, YOUTUBE_URL,
} from '../links';
import { AppleLogo, PlayLogo } from './Icons';

const APP_LINKS = [
  ['#journey', 'How Knitlo works'],
  ['#making', 'Record a project'],
  ['#panel', 'The handmade stamp'],
  ['#charts', 'Design a chart'],
  ['#counter', 'Row counter'],
  ['#market', 'Sell or buy a pattern'],
  ['#corner', 'Your corner'],
  ['#giveaway', 'Gifts'],
];

const SOCIAL = [
  ['Instagram', INSTAGRAM_URL, <svg key="i" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><rect x="2.6" y="2.6" width="18.8" height="18.8" rx="5.4" /><circle cx="12" cy="12" r="4.1" /><circle cx="17.5" cy="6.5" r="1.15" fill="currentColor" stroke="none" /></svg>],
  ['Pinterest', PINTEREST_URL, <svg key="i" viewBox="0 0 24 24" width="19" height="19" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-3.64 19.32c-.09-.79-.17-2.01.03-2.88.18-.77 1.17-4.94 1.17-4.94s-.3-.6-.3-1.48c0-1.39.81-2.43 1.81-2.43.85 0 1.26.64 1.26 1.41 0 .86-.55 2.14-.83 3.33-.24 1 .5 1.81 1.48 1.81 1.78 0 3.14-1.87 3.14-4.58 0-2.39-1.72-4.07-4.17-4.07-2.84 0-4.51 2.13-4.51 4.33 0 .86.33 1.78.74 2.28a.3.3 0 0 1 .07.29c-.08.32-.25 1-.28 1.14-.04.18-.15.22-.34.13-1.25-.58-2.03-2.41-2.03-3.88 0-3.16 2.29-6.06 6.61-6.06 3.47 0 6.17 2.47 6.17 5.78 0 3.45-2.17 6.22-5.19 6.22-1.01 0-1.96-.53-2.29-1.15l-.62 2.38c-.23.87-.83 1.96-1.24 2.62A10 10 0 1 0 12 2z" /></svg>],
  ['YouTube', YOUTUBE_URL, <svg key="i" viewBox="0 0 24 24" width="19" height="19" fill="currentColor" aria-hidden="true"><path d="M23.5 6.2a3.02 3.02 0 0 0-2.12-2.14C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.51A3.02 3.02 0 0 0 .5 6.2C0 8.08 0 12 0 12s0 3.92.5 5.8a3.02 3.02 0 0 0 2.12 2.14c1.88.51 9.38.51 9.38.51s7.5 0 9.38-.51a3.02 3.02 0 0 0 2.12-2.14C24 15.92 24 12 24 12s0-3.92-.5-5.8zM9.55 15.57V8.43L15.82 12l-6.27 3.57z" /></svg>],
  ['Facebook', FACEBOOK_URL, <svg key="i" viewBox="0 0 24 24" width="19" height="19" fill="currentColor" aria-hidden="true"><path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.91h2.54V9.85c0-2.52 1.5-3.91 3.77-3.91 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.78-1.63 1.57v1.89h2.78l-.44 2.91h-2.34V22c4.78-.76 8.44-4.92 8.44-9.94z" /></svg>],
];

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <img src="/images/brand/knitlo-wordmark-light.png" alt="Knitlo" className="footer-wordmark" width="998" height="243" loading="lazy" />
          <p className="footer-tagline">The journal for everything you make by hand.</p>
          <p className="footer-line">Free on iPhone, iPad and Android, in 12 languages.</p>
          <div className="footer-stores">
            <a href={APP_STORE_URL} target="_blank" rel="noopener noreferrer" className="footer-store"><AppleLogo size={16} /> App Store</a>
            <a href={PLAY_STORE_URL} target="_blank" rel="noopener noreferrer" className="footer-store"><PlayLogo size={15} /> Google Play</a>
          </div>
          <ul className="footer-social" aria-label="Knitlo on social media">
            {SOCIAL.map(([label, href, icon]) => (
              <li key={label}>
                <a href={href} target="_blank" rel="noopener noreferrer" className="footer-social-link" aria-label={label} data-social={label.toLowerCase()}>{icon}</a>
              </li>
            ))}
          </ul>
        </div>

        <nav className="footer-col" aria-label="The app">
          <h2>The app</h2>
          <ul>{APP_LINKS.map(([href, label]) => <li key={href}><a href={href}>{label}</a></li>)}</ul>
        </nav>

        <nav className="footer-col" aria-label="More">
          <h2>More</h2>
          <ul>
            <li><a href="#contact">Contact support</a></li>
            <li><a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a></li>
            <li><a href="/christmas/">Christmas knit-along 2026</a></li>
            <li><a href="/presse/">Press</a></li>
            <li><a href={YOUTUBE_URL} target="_blank" rel="noopener noreferrer" data-social="youtube">YouTube</a></li>
          </ul>
        </nav>

        <nav className="footer-col" aria-label="Legal">
          <h2>Legal</h2>
          <ul>
            <li><a href="/terms.html">Terms of Service</a></li>
            <li><a href="/privacy.html">Privacy Policy</a></li>
            <li><a href="/community-guidelines.html">Community Guidelines</a></li>
            <li><a href="/delete-account.html">Delete your account</a></li>
          </ul>
        </nav>
      </div>

      <div className="container footer-bottom">
        <span>© 2026 Knitlo. All rights reserved.</span>
        <span>Payments and payouts by Stripe.</span>
      </div>
    </footer>
  );
}
