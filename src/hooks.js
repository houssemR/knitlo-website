import { useEffect } from 'react';

/**
 * Scroll reveals, wired once for the whole page.
 *
 * Two behaviours, one meaning ("this has come into view"): a .reveal
 * settles into place and a .press is a stamp coming down. The journey's
 * thread drives its own stamps (Journey.jsx), so this never touches those.
 */
export function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll('.reveal, .press:not([data-thread])');
    if (!els.length) return undefined;

    // No IntersectionObserver, no motion — but never no content.
    if (typeof IntersectionObserver === 'undefined') {
      els.forEach((el) => el.classList.add('visible'));
      return undefined;
    }

    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          e.target.classList.add('visible');
          obs.unobserve(e.target);
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
    );
    els.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, []);
}

/**
 * Counts a number up once it scrolls into view (the row counter, where a
 * number climbing is the whole point).
 */
export function useCounter(ref, end, duration = 1500) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;

    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced || typeof IntersectionObserver === 'undefined') {
      el.textContent = String(end);
      return undefined;
    }
    el.textContent = '0';

    const obs = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        obs.disconnect();
        let start = 0;
        const step = (t) => {
          if (!start) start = t;
          const p = Math.min((t - start) / duration, 1);
          el.textContent = String(Math.round((1 - Math.pow(1 - p, 3)) * end));
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      },
      { threshold: 0.6 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [ref, end, duration]);
}
