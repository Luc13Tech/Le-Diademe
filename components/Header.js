'use client';

import { dict } from '../lib/i18n';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { api, setLangCookie } from '../lib/client';
import { Icon } from './Icons';

export default function Header({ lang, clubName, free = false }) {
  const t = dict(lang);
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  const [member, setMember] = useState(null);
  const path = usePathname();
  const router = useRouter();

  useEffect(() => {
    const on = () => setSolid(window.scrollY > 30);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  useEffect(() => setOpen(false), [path]);
  // Bandeau « adhésion gratuite » : masqué pour la visite si le visiteur le ferme, et pour les membres connectés.
  const [ribbon, setRibbon] = useState(free);
  useEffect(() => {
    try { if (sessionStorage.getItem('diademe-ribbon') === 'off') setRibbon(false); } catch { /* */ }
  }, []);
  const closeRibbon = () => {
    setRibbon(false);
    try { sessionStorage.setItem('diademe-ribbon', 'off'); } catch { /* */ }
  };
  const showRibbon = ribbon && !member && path !== '/adhesion';
  useEffect(() => {
    api('/member/me').then((r) => setMember(r.member)).catch(() => setMember(null));
  }, [path]);

  const links = [
    ['/le-club', t.nav.club],
    ['/membres', t.nav.members],
    ['/opportunites', t.nav.opportunities],
    ['/actualites', t.nav.news],
    ['/evenements', t.nav.events],
    ['/contact', t.nav.contact],
  ];
  const switchLang = () => {
    setLangCookie(lang === 'en' ? 'fr' : 'en');
    router.refresh();
  };
  const brand = (
    <Link href="/" className="logo" aria-label={`${clubName} — ${t.common.club}`}>
      <span className="logo-tile"><img src="/logo-embleme.png" alt="" width="40" height="52" /></span>
      <span>
        <span className="t2">{clubName}</span>
        <span className="t1">{t.common.club}</span>
      </span>
    </Link>
  );

  return (
    <>
      <header className={`header ${solid || open ? 'solid' : ''}${showRibbon ? ' with-ribbon' : ''}`}>
        {showRibbon ? (
          <div className="promo-ribbon">
            <Link href="/adhesion" className="promo-link">
              <span className="promo-tag">{lang === 'en' ? 'Free' : 'Gratuit'}</span>
              <span className="promo-txt">
                <span className="long">{lang === 'en' ? 'Membership is 100% free — register your company in a few minutes' : 'L’adhésion au club est 100 % gratuite — inscrivez votre entreprise en quelques minutes'}</span>
                <span className="short">{lang === 'en' ? '100% free membership' : 'Adhésion 100 % gratuite'}</span>
              </span>
              <span className="promo-go">{lang === 'en' ? 'Join' : 'S’inscrire'}<Icon name="arrow" /></span>
            </Link>
            <button type="button" className="promo-close" onClick={closeRibbon} aria-label={lang === 'en' ? 'Close' : 'Fermer'}>×</button>
          </div>
        ) : null}
        <div className="container">
          {brand}
          <nav className="nav" aria-label={lang === 'en' ? 'Main navigation' : 'Navigation principale'}>
            {links.map(([href, label]) => (
              <Link key={href} href={href} className={(href === '/' ? path === '/' : path.startsWith(href)) ? 'active' : ''}>
                {label}
              </Link>
            ))}
          </nav>
          <div className="header-actions" style={{ marginLeft: 'auto' }}>
            <button type="button" className="lang-switch" onClick={switchLang} aria-label={lang === 'en' ? 'Passer en français' : 'Switch to English'}>
              {lang === 'en' ? 'FR' : 'EN'}
            </button>
            {member ? (
              <Link href="/espace-membre" className="btn btn-line btn-sm"><Icon name="user" />{t.nav.area}</Link>
            ) : (
              <>
                <Link href="/connexion" className="btn btn-ghost btn-sm login-link" style={{ color: 'inherit' }}>{t.nav.login}</Link>
                <Link href="/adhesion" className="btn btn-gold btn-sm join-btn">{t.nav.join}</Link>
              </>
            )}
            <button type="button" className="menu-btn" onClick={() => setOpen(true)} aria-label={t.nav.menu} aria-expanded={open}>
              <Icon name="menu" />
            </button>
          </div>
        </div>
      </header>
      {open ? (
        <div className="mobile-menu" role="dialog" aria-modal="true">
          <div className="top">
            {brand}
            <button type="button" className="menu-btn" style={{ display: 'inline-flex' }} onClick={() => setOpen(false)} aria-label={t.common.close}>
              <Icon name="x" />
            </button>
          </div>
          {links.map(([href, label]) => (
            <Link key={href} href={href}>{label}</Link>
          ))}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 26 }}>
            {member ? (
              <Link href="/espace-membre" className="btn btn-gold">{t.nav.area}</Link>
            ) : (
              <>
                <Link href="/adhesion" className="btn btn-gold">{t.nav.join}</Link>
                <Link href="/connexion" className="btn btn-line">{t.nav.login}</Link>
              </>
            )}
            <button type="button" className="btn btn-line" onClick={switchLang}>{lang === 'en' ? 'Français' : 'English'}</button>
          </div>
        </div>
      ) : null}
    </>
  );
}
