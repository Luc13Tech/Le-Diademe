import Link from 'next/link';
import { telLink, tr, waLink } from '../lib/util';
import FooterVideo from './FooterVideo';
import { Icon } from './Icons';

export default function Footer({ s, t, lang }) {
  const c = s?.contact || {};
  const so = s?.socials || {};
  const year = new Date().getFullYear();
  const socials = ['facebook', 'linkedin', 'instagram', 'youtube', 'tiktok', 'x'].filter((k) => so[k]);
  return (
    <footer className="footer">
      <FooterVideo />
      <div className="container">
        <div className="footer-grid">
          <div>
            <Link href="/" className="footer-logo" aria-label={s?.club?.name || 'Le Diadème'}>
              <img src="/logo-diademe.png" alt={`${s?.club?.name || 'Le Diadème'} — ${t.common.club}`} width="220" height="228" loading="lazy" />
            </Link>
            <p style={{ maxWidth: 340 }}>{tr(s?.club?.tagline, lang) && tr(s?.club?.tagline, lang) !== t.common.club ? tr(s.club.tagline, lang) : t.footer.tagline}</p>
            {socials.length ? (
              <div className="socials">
                {socials.map((k) => (
                  <a key={k} href={so[k]} target="_blank" rel="noopener noreferrer" aria-label={k}><Icon name={k} /></a>
                ))}
              </div>
            ) : null}
          </div>
          <div>
            <h4>{t.footer.links}</h4>
            <ul>
              <li><Link href="/membres">{t.nav.members}</Link></li>
              <li><Link href="/opportunites">{t.nav.opportunities}</Link></li>
              <li><Link href="/adhesion">{t.nav.join}</Link></li>
              <li><Link href="/actualites">{t.nav.news}</Link></li>
              <li><Link href="/evenements">{t.nav.events}</Link></li>
            </ul>
          </div>
          <div>
            <h4>{t.footer.legal}</h4>
            <ul>
              <li><Link href="/le-club">{lang === 'en' ? 'The club' : 'Le club'}</Link></li>
              <li><Link href="/le-fondateur">{lang === 'en' ? 'The founder' : 'Le fondateur'}</Link></li>
              <li><Link href="/questions-frequentes">{lang === 'en' ? 'FAQ' : 'Questions fréquentes'}</Link></li>
              <li><Link href="/pages/charte">{lang === 'en' ? 'Members’ charter' : 'Charte des membres'}</Link></li>
              <li><Link href="/pages/mentions-legales">{lang === 'en' ? 'Legal notice' : 'Mentions légales'}</Link></li>
              <li><Link href="/pages/confidentialite">{lang === 'en' ? 'Privacy' : 'Confidentialité'}</Link></li>
              <li><Link href="/contact">{t.nav.contact}</Link></li>
            </ul>
          </div>
          <div>
            <h4>{t.nav.contact}</h4>
            <ul>
              {c.address || c.city ? <li>{[c.address, c.city, c.country].filter(Boolean).join(', ')}</li> : null}
              {c.phone ? <li><a href={telLink(c.phone)}>{c.phone}</a></li> : null}
              {c.whatsapp ? <li><a href={waLink(c.whatsapp)} target="_blank" rel="noopener noreferrer">WhatsApp {c.whatsapp}</a></li> : null}
              {c.email ? <li><a href={`mailto:${c.email}`}>{c.email}</a></li> : null}
            </ul>
          </div>
        </div>
        <div className="bottom">
          <span>© {year} {s?.club?.name || 'Le Diadème'}. {t.footer.rights}</span>
          {s?.consortium?.name ? <span>{lang === 'en' ? 'Consortium' : 'Consortium'} {s.consortium.name}</span> : null}
        </div>
      </div>
    </footer>
  );
}
