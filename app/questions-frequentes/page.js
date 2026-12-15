import Link from 'next/link';
import FaqList from '../../components/FaqList';
import JsonLd from '../../components/JsonLd';
import PageHero from '../../components/PageHero';
import { heroImage } from '../../lib/heroes';
import { apiGet, getLang, siteUrl } from '../../lib/server';
import { tr } from '../../lib/util';

export async function generateMetadata({ searchParams }) {
  const lang = await getLang(searchParams);
  const title = lang === 'en' ? 'Frequently asked questions' : 'Questions fréquentes';
  const description = lang === 'en' ? 'Everything you need to know about joining Le Diadème business club.' : 'Tout ce qu’il faut savoir pour rejoindre le club d’affaires Le Diadème.';
  return { title, description, alternates: { canonical: '/questions-frequentes' } };
}

export default async function FaqPage({ searchParams }) {
  const lang = await getLang(searchParams);
  const en = lang === 'en';
  const [items, s] = await Promise.all([apiGet('/public/faq'), apiGet('/public/settings')]);
  const list = Array.isArray(items) ? items : [];
  const base = siteUrl();
  return (
    <main>
      {list.length ? (
        <JsonLd
          data={{
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            url: base ? `${base}/questions-frequentes` : undefined,
            mainEntity: list.map((f) => ({ '@type': 'Question', name: tr(f.question, lang), acceptedAnswer: { '@type': 'Answer', text: tr(f.answer, lang) } })),
          }}
        />
      ) : null}
      <PageHero
        eyebrow={en ? 'Help' : 'Aide'}
        title={en ? 'Frequently asked questions' : 'Questions fréquentes'}
        text={en ? 'Registration, documents, member area, opportunities: the answers to the questions companies ask most often.' : 'Inscription, pièces, espace membre, opportunités : les réponses aux questions que posent le plus souvent les entreprises.'}
        image={heroImage('pages', s)}
      />
      <div className="container section tight faq-page">
        {list.length ? <FaqList items={list} lang={lang} /> : <div className="empty">{items === undefined ? (en ? 'Content temporarily unavailable.' : 'Contenu momentanément indisponible.') : (en ? 'Questions coming soon.' : 'Questions bientôt disponibles.')}</div>}
        <div className="faq-help">
          <div>
            <h2>{en ? 'Still have a question?' : 'Vous avez une autre question ?'}</h2>
            <p>{en ? 'Our team will answer you quickly.' : 'L’équipe du club vous répond rapidement.'}</p>
          </div>
          <div className="faq-help-cta">
            <Link href="/contact" className="btn btn-line">{en ? 'Write to the club' : 'Écrire au club'}</Link>
            <Link href="/adhesion" className="btn btn-gold">{en ? 'Register my company' : 'Inscrire mon entreprise'}</Link>
          </div>
        </div>
      </div>
    </main>
  );
}
