/* The journal's pieces, shared by every section: tape, ink stamps, the
   twine-tied tags the page uses as buttons, and a plain phone for a real
   app screen. */
import { APP_STORE_URL, PLAY_STORE_URL } from '../links';
import { AppleLogo, PlayLogo } from './Icons';

export function Tape({ tone = 'butter', className = '', style }) {
  return <span className={`tape tape--${tone} ${className}`} style={style} aria-hidden="true" />;
}

export function Stamp({ children, ink, icon, size, className = '', style, as: Tag = 'span', ...rest }) {
  const cls = ['stamp', ink && `stamp--${ink}`, size && `stamp--${size}`, className].filter(Boolean).join(' ');
  return (
    <Tag className={cls} style={style} {...rest}>
      <span>{icon}{children}</span>
    </Tag>
  );
}

/* A tag tied on with twine. `paper` is tone (evergreen), kraft or paper. */
export function JTag({ href, children, sub, icon, paper, external, className = '', style, ...rest }) {
  const cls = ['jtag', paper && `jtag--${paper}`, className].filter(Boolean).join(' ');
  const ext = external ? { target: '_blank', rel: 'noopener' } : {};
  return (
    <a href={href} className={cls} style={style} {...ext} {...rest}>
      <svg className="jtag-twine" viewBox="0 0 34 30" aria-hidden="true">
        <path d="M24 15 C 16 5, 6 4, 2 9" />
        <path d="M24 15 C 15 24, 7 27, 1 22" />
      </svg>
      <span className="jtag-card">
        {icon}
        <span className="jtag-label">
          {sub && <span className="jtag-sub">{sub}</span>}
          <span>{children}</span>
        </span>
      </span>
    </a>
  );
}

export function StoreTags({ className = '' }) {
  return (
    <div className={`store-tags ${className}`}>
      <JTag href={APP_STORE_URL} external sub="Download on the" icon={<AppleLogo size={20} />}>
        App Store
      </JTag>
      <JTag href={PLAY_STORE_URL} external paper="kraft" sub="Get it on" icon={<PlayLogo size={19} />} style={{ '--r': '1.2deg' }}>
        Google Play
      </JTag>
    </div>
  );
}

/* A real capture from the app. Width and height are the file's own, so the
   phone reserves its space before the picture arrives. */
export function Phone({ src, alt, width = 640, height = 1421, eager, className = '', style, children }) {
  return (
    <figure className={`phone ${className}`} style={style}>
      <div className="phone-screen">
        <img
          src={src}
          alt={alt}
          width={width}
          height={height}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          {...(eager ? { fetchpriority: 'high' } : {})}
        />
      </div>
      {children}
    </figure>
  );
}
