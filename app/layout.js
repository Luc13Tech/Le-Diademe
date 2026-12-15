import Footer from '../components/Footer';
import Header from '../components/Header';
import { Icon } from '../components/Icons';
import JsonLd from '../components/JsonLd';
import Splash, { SPLASH_BOOT } from '../components/Splash';
import LiveRefresh from '../components/LiveRefresh';
import Interactions from '../components/Interactions';
import { FALLBACK_SETTINGS } from '../lib/fallback';
import { Tracker } from '../components/Widgets';
import { dict } from '../lib/i18n';
import { apiGet, getLang, siteUrl } from '../lib/server';
import { cld, tr, waLink } from '../lib/util';
import './globals.css';

export async function generateMetadata() {
  const [s, lang] = await Promise.all([apiGet('/public/settings'), getLang()]);
  const name = s?.club?.name || 'Le Diadème';
  const title = tr(s?.seo?.title, lang) || `${name} — ${lang === 'en' ? 'Business club' : 'Club d’affaires'}`;
  const description = tr(s?.seo?.description, lang) || tr(s?.home?.heroSubtitle, lang) || dict(lang).home.joinText;
  const image = s?.seo?.ogImage?.url || s?.home?.heroImage?.url || '';
  const base = siteUrl();
  return {
    ...(base ? { metadataBase: new URL(base) } : {}),
    title: { default: title, template: `%s | ${name}` },
    description,
    keywords: s?.seo?.keywords || undefined,
    applicationName: name,
    openGraph: { type: 'website', siteName: name, title, description, locale: lang === 'en' ? 'en_GB' : 'fr_FR', ...(image ? { images: [{ url: cld(image, 1200, 'c_fill,h_630') }] } : {}) },
    twitter: { card: 'summary_large_image', title, description },
    robots: { index: true, follow: true },
    alternates: base ? { languages: { fr: `${base}/`, en: `${base}/?lang=en` } } : undefined,
  };
}

// Laisse jusqu’à 60 s au serveur Render pour sortir de veille (offre gratuite).
export const maxDuration = 60;

export const viewport = { themeColor: '#10213d', width: 'device-width', initialScale: 1 };

export default async function RootLayout({ children }) {
  const [live, lang] = await Promise.all([apiGet('/public/settings'), getLang()]);
  const s = live || FALLBACK_SETTINGS;
  const t = dict(lang);
  const clubName = s?.club?.name || 'Le Diadème';
  if (s?.maintenance?.enabled) {
    return (
      <html lang={lang}>
        <body>
          <main className="hero" style={{ minHeight: '100vh', padding: 30 }}>
            <div className="hero-bg"><div className="glow1" /><div className="lattice" /></div>
            <div className="container center" style={{ position: 'relative' }}>
              <img src="/logo-diademe.png" alt={clubName} style={{ width: 260, margin: '0 auto 10px', background: '#f7f3ea', borderRadius: 18, padding: 18 }} />
              <p className="lead" style={{ margin: '20px auto' }}>{tr(s.maintenance.message, lang) || t.maintenance}</p>
            </div>
          </main>
        </body>
      </html>
    );
  }
  return (
    <html lang={lang} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: SPLASH_BOOT }} />
        <link rel="preload" as="image" href="/logo-embleme.png" />
      </head>
      <body>
        <Splash lang={lang} />
        {live ? null : <LiveRefresh />}
        <Header lang={lang} clubName={clubName} free={s?.membership?.free !== false && s?.membership?.registrationOpen !== false} />
        {children}
        <Footer s={s} t={t} lang={lang} />
        {s?.contact?.whatsapp ? (
          <a className="wa-float" href={waLink(s.contact.whatsapp)} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp"><Icon name="whatsapp" /></a>
        ) : null}
        <Tracker lang={lang} />
        <Interactions />
        {s ? <JsonLd data={{ '@context': 'https://schema.org', '@type': 'Organization', name: clubName, url: siteUrl() || undefined, logo: s.club?.logo?.url || (siteUrl() ? `${siteUrl()}/logo-diademe.png` : undefined) }} /> : null}
      </body>
    </html>
  );
}
