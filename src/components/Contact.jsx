import { useEffect, useState } from 'react';
import './Contact.css';
import { CONTACT_ENDPOINT, SUPPORT_EMAIL } from '../links';
import { Stamp, Tape } from './Journal';
import { IconCheck, IconHourglass } from './Icons';

const TOPICS = [
  'Report a bug / technical issue',
  'Account & sign-in',
  'Payments & Premium',
  'Selling patterns & payouts',
  'The handmade stamp',
  'Report content or a user',
  'Feature request',
  'Feedback about the app',
  'Review of the app',
  'Other',
];

// Long enough for a detailed bug report, short enough to keep support emails
// readable (matches the app's own 1500-char story limit).
const MESSAGE_MAX = 1500;

// fetch() has no timeout of its own: a server that accepts the connection and
// never answers would leave the button on "Sending…" for good. Give up after
// `ms` so the error line with the direct email link shows instead.
function fetchWithin(url, options, ms) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), ms);
  return fetch(url, { ...options, signal: ctrl.signal }).finally(() => clearTimeout(timer));
}

// The app links here as: https://knitlo.com/?email=<email>&name=<account>#contact
// so the sender's email and Knitlo account name arrive pre-filled.
export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', topic: '', message: '', website: '' });
  const [status, setStatus] = useState('idle'); // idle | sending | sent | error | email | limited

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const email = params.get('email') || '';
    const name = params.get('name') || '';
    if (email || name) {
      setForm((f) => ({ ...f, email, name }));
    }
    // The #contact element doesn't exist yet when the browser tries to honor
    // the URL fragment (React renders after load), so deep links from the app
    // need a manual scroll.
    if (window.location.hash === '#contact') {
      setTimeout(() => {
        document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
      }, 150);
    }
  }, []);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  async function submit(e) {
    e.preventDefault();
    if (status === 'sending') return;
    setStatus('sending');
    try {
      const res = await fetchWithin(CONTACT_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      }, 20000);
      if (res.status === 429) {
        setStatus('limited');
        return;
      }
      const body = await res.json().catch(() => ({}));
      if (body.error === 'invalid_email') {
        setStatus('email');
        return;
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setStatus('sent');
    } catch {
      setStatus('error');
    }
  }

  const mailtoHref =
    `mailto:${SUPPORT_EMAIL}` +
    `?subject=${encodeURIComponent(`[Knitlo] ${form.topic || 'Contact'}`)}` +
    `&body=${encodeURIComponent(
      `Account name: ${form.name}\nEmail: ${form.email}\nTopic: ${form.topic}\n\n${form.message}`,
    )}`;

  return (
    <section className="section contact" id="contact" aria-labelledby="contact-title">
      <div className="container contact-grid">
        <header className="section-head contact-head reveal">
          <Stamp ink="blue">Support</Stamp>
          <h2 className="h-lg" id="contact-title">
            Something wrong, <span className="sage">or something to say?</span>
          </h2>
          <p className="lede">
            A question, a bug, an idea or a review: we read all of it, and it
            goes straight to the support inbox rather than into a queue.
          </p>
          <p className="contact-mail">
            Or write to <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>
          </p>
        </header>

        <div className="contact-sheet sheet reveal reveal-d2">
          <Tape tone="sky" className="contact-tape" />
          {status === 'limited' ? (
            <div className="contact-success" role="status">
              <div className="contact-success-icon contact-limited-icon"><IconHourglass size={26} /></div>
              <h3>We’ve reached today’s message limit</h3>
              <p>
                Our inbox takes up to 100 messages a day and today’s are all used up.
                Come back tomorrow, or{' '}
                <a href={mailtoHref}>send yours by email</a> instead.
              </p>
            </div>
          ) : status === 'sent' ? (
            <div className="contact-success" role="status">
              <div className="contact-success-icon"><IconCheck size={26} /></div>
              <h3>Message sent</h3>
              <p>Thanks for reaching out — we’ll get back to you at {form.email || 'your email'}.</p>
            </div>
          ) : (
            <form className="contact-form" onSubmit={submit}>
              <div className="contact-row">
                <label className="contact-field">
                  <span>Knitlo account name</span>
                  <input
                    type="text"
                    value={form.name}
                    onChange={set('name')}
                    placeholder="Your crafter name in the app"
                    autoComplete="username"
                  />
                </label>
                <label className="contact-field">
                  <span>Your email *</span>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={set('email')}
                    placeholder="you@example.com"
                    autoComplete="email"
                  />
                </label>
              </div>

              <label className="contact-field">
                <span>Topic *</span>
                <select required value={form.topic} onChange={set('topic')}>
                  <option value="" disabled>
                    Choose a topic…
                  </option>
                  {TOPICS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </label>

              <label className="contact-field">
                <span>Message *</span>
                <textarea
                  required
                  rows={6}
                  maxLength={MESSAGE_MAX}
                  value={form.message}
                  onChange={set('message')}
                  placeholder="Tell us what’s on your mind — the more detail, the faster we can help."
                />
                <span
                  className={`contact-counter ${form.message.length >= MESSAGE_MAX ? 'at-limit' : ''}`}
                >
                  {form.message.length} / {MESSAGE_MAX}
                </span>
              </label>

              {/* Nobody sees this field; a script that fills in every field
                  does, and the server then drops the message. Its name is not
                  one a browser's autofill knows. */}
              <div className="contact-trap" aria-hidden="true">
                <label>
                  Leave this empty
                  <input
                    type="text"
                    name="leave-empty"
                    tabIndex={-1}
                    autoComplete="off"
                    value={form.website}
                    onChange={set('website')}
                  />
                </label>
              </div>

              {status === 'email' && (
                <p className="contact-error" role="alert">
                  We can’t write back to that email address. Please check it and send again.
                </p>
              )}
              {status === 'error' && (
                <p className="contact-error" role="alert">
                  Sending failed — please try again, or email us directly at{' '}
                  <a href={mailtoHref}>{SUPPORT_EMAIL}</a>.
                </p>
              )}

              <button type="submit" className="contact-submit" disabled={status === 'sending'}>
                {status === 'sending' ? 'Sending…' : 'Send message'}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
