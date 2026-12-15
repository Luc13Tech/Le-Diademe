import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Icon } from '../../../components/Icons';
import RichText from '../../../components/RichText';
import PageHero from '../../../components/PageHero';
import { dict } from '../../../lib/i18n';
import { heroImage } from '../../../lib/heroes';
import { apiGet, getLang } from '../../../lib/server';
import { cld, tr } from '../../../lib/util';

const load = (key, lang) => apiGet(`/public/pages/${encodeURIComponent(key)}?lang=${lang}`);

export async function generateMetadata({ params, searchParams }) {
  const { key } = await params;
  const p = await load(key, await getLang(searchParams));
  if (!p) return { robots: { index: false } };
  return { title: { absolute: p.seo?.title }, description: p.seo?.description, alternates: { canonical: `/pages/${key}` } };
}

export default async function TextPage({ params, searchParams }) {
  const { key } = await params;
  const lang = await getLang(searchParams);
  const [p, s] = await Promise.all([load(key, lang), apiGet('/public/settings')]);
  if (p === null) notFound();
  if (!p) return <PageHero title={dict(lang).common.unavailable} image={heroImage('pages', s)} />;
  const charte = key === 'charte';
  const en = lang === 'en';
  return (
    <main>
      <PageHero
        eyebrow={charte ? (en ? 'Le Diadème · Business club' : 'Le Diadème · Club d’affaires') : undefined}
        title={tr(p.title, lang)}
        text={charte ? (en ? 'The principles, rights and commitments shared by every member of the club.' : 'Les principes, les droits et les engagements partagés par chaque membre du club.') : undefined}
        image={p.cover ? cld(p.cover, 2000) : heroImage('pages', s)}
      />
      <article className="container section tight text-page">
        <RichText text={tr(p.body, lang)} lang={lang} />
        {charte && s?.membership?.registrationOpen !== false ? (
          <div className="rt-sign">
            <span className="rt-sign-ic" aria-hidden="true"><Icon name="handshake" /></span>
            <div>
              <b>{en ? 'Share these commitments' : 'Partagez ces engagements'}</b>
              <span>{en ? 'Membership is free. Register your company and join the club’s network.' : 'L’adhésion est gratuite. Inscrivez votre entreprise et rejoignez le réseau du club.'}</span>
            </div>
            <Link href="/adhesion" className="btn btn-gold">{en ? 'Register my company' : 'Inscrire mon entreprise'}<Icon name="arrow" /></Link>
          </div>
        ) : null}
      </article>
    </main>
  );
}
