import { Icon } from './Icons';

/** Badge « Adhésion 100 % gratuite », avec un reflet doré qui passe. */
export default function FreeBadge({ lang, light = false }) {
  const en = lang === 'en';
  return (
    <span className={`free-badge${light ? ' light' : ''}`}>
      <span className="free-dot"><Icon name="check" /></span>
      <span>
        <b>{en ? '100% free membership' : 'Adhésion 100 % gratuite'}</b>
        <small>{en ? 'Register your company in a few minutes' : 'Inscription de votre entreprise en quelques minutes'}</small>
      </span>
    </span>
  );
}
