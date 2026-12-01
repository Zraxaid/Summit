import { socialLinks, type SocialId } from '@/lib/site-config';

function Glyph({ id }: { id: SocialId }) {
  if (id === 'instagram') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" width={18} height={18}>
        <rect x="4" y="4" width="16" height="16" rx="4.5" stroke="currentColor" strokeWidth="2" fill="none" />
        <circle cx="12" cy="12" r="3.5" stroke="currentColor" strokeWidth="2" fill="none" />
        <circle cx="17.5" cy="6.5" r="1.1" fill="currentColor" />
      </svg>
    );
  }
  if (id === 'linkedin') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" width={18} height={18}>
        <rect x="3.5" y="3.5" width="17" height="17" rx="3" stroke="currentColor" strokeWidth="2" fill="none" />
        <path d="M8 10.5v6M8 7.6v.1M11.5 16.5v-6m0 2.6c0-1.6 1-2.7 2.4-2.7s2.1 1 2.1 2.6v3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" />
      </svg>
    );
  }
  if (id === 'x') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" width={18} height={18}>
        <path d="M5 4.5h4.2l10 15H15L5 4.5Zm14 0-5.7 6.3M10.8 13.4 5 19.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" width={18} height={18}>
      <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="2" fill="none" />
      <path d="M13 20.5v-7h2.4l.4-2.6H13V9.4c0-.8.3-1.3 1.4-1.3h1.5V5.8c-.3 0-1.1-.1-2-.1-2 0-3.3 1.2-3.3 3.4v1.8H8.4v2.6h2.2v7" fill="currentColor" />
    </svg>
  );
}

/** Summit's public profiles. Only configured, verified profiles render. */
export function SocialLinks({ className, showLabels = true }: { className?: string; showLabels?: boolean }) {
  return (
    <ul className={`social-links${className ? ` ${className}` : ''}`}>
      {socialLinks.map((link) => (
        <li key={link.id}>
          <a href={link.url} target="_blank" rel="noopener noreferrer" className="social-link" aria-label={showLabels ? undefined : `${link.label} (opens in a new tab)`}>
            <Glyph id={link.id} />
            {showLabels ? <span>{link.label}</span> : null}
            {showLabels ? <span className="visually-hidden"> (opens in a new tab)</span> : null}
          </a>
        </li>
      ))}
    </ul>
  );
}
