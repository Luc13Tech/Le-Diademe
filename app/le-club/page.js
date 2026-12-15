import Link from 'next/link';
import ClubSections from '../../components/ClubSections';
import JsonLd from '../../components/JsonLd';
import PageHero from '../../components/PageHero';
import { heroImage } from '../../lib/heroes';
import { apiGet, getLang, siteUrl } from '../../lib/server';
import { tr } from '../../lib/util';

const lines = (v) => String(v || '').split('\n').map((x) => x.trim()).filter(Boolean);

export async function generateMetadata({ searchParams }) {
  const lang = await getLang(searchParams);
  const r = await apiGet('/public/club');
  const cover = r?.sections?.find((s) => s.layout === 'cover');
  const pre = r?.sections?.find((s) => s.key === 'preambule');
  const title = lang === 'en' ? 'The club' : 'Le club';
  const description = tr(pre?.quote, lang) || tr(cover?.intro, lang) || undefined;
  return { title, description, alternates: { canonical: '/le-club' }, openGraph: { title, description } };
}

export default async function ClubPage({ searchParams }) {
  const lang = await getLang(searchParams);
  const [r, s] = await Promise.all([apiGet('/public/club'), apiGet('/public/settings')]);
  const all = r?.sections || [];
  const cover = all.find((x) => x.layout === 'cover');
  const sections = all.filter((x) => x.layout !== 'cover');
  const index = sections.filter((x) => x.number && x.key);
  const base = siteUrl();
  return (
    <main>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'AboutPage',
          name: tr(cover?.title, lang) || 'Le Diadème',
          description: tr(cover?.intro, lang) || undefined,
          url: base ? `${base}/le-club` : undefined,
          about: { '@type': 'Organization', name: s?.club?.name || 'Le Diadème', founder: { '@type': 'Person', name: s?.founder?.name || 'Pape Assane NDOYE' }, areaServed: ['Sénégal', 'Afrique de l’Ouest', 'International'] },
        }}
      />
      <PageHero
        eyebrow={tr(cover?.kicker, lang) || (lang === 'en' ? 'The club' : 'Le club')}
        title={tr(cover?.title, lang) || s?.club?.name || 'Le Diadème'}
        text={tr(cover?.intro, lang)}
        image={cover?.image || heroImage('club', s)}
      >
        {tr(cover?.quote, lang) ? <p className="club-hero-quote">« {tr(cover.quote, lang)} »</p> : null}
        {lines(tr(cover?.body, lang)).map((l, i) => <p key={i} className="club-hero-meta">{l}</p>)}
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 26, position: 'relative' }}>
          <Link href="/adhesion" className="btn btn-gold">{lang === 'en' ? 'Register my company' : 'Inscrire mon entreprise'}</Link>
          <Link href="/pages/charte" className="btn btn-line">{lang === 'en' ? 'Members’ charter' : 'Charte des membres'}</Link>
        </div>
      </PageHero>
      {index.length ? (
        <nav className="club-index" aria-label={lang === 'en' ? 'Contents' : 'Sommaire'}>
          <div className="container">
            {index.map((x) => <a key={x.id} href={`#${x.key}`}><span>{x.number}</span>{tr(x.kicker, lang)}</a>)}
          </div>
        </nav>
      ) : null}
      {sections.length ? <ClubSections sections={sections} lang={lang} /> : (
        <div className="container section"><p className="muted">{r === undefined ? (lang === 'en' ? 'Content temporarily unavailable.' : 'Contenu momentanément indisponible.') : (lang === 'en' ? 'Content coming soon.' : 'Contenu bientôt disponible.')}</p></div>
      )}
    </main>
  );
}
