import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Icon } from '../../components/Icons';
import JsonLd from '../../components/JsonLd';
import { Reveal } from '../../components/Motion';
import PageHero from '../../components/PageHero';
import RichText from '../../components/RichText';
import { heroImage } from '../../lib/heroes';
import { apiGet, getLang, siteUrl } from '../../lib/server';
import { cld, cldVideo, cldVideoPoster, initials, tr, videoEmbed } from '../../lib/util';

/**
 * Page « Le fondateur » : ouverte en cliquant sur le mot du fondateur de l'accueil.
 * Tout se modifie dans l'administration (Paramètres › Consortium et fondateur).
 */
export async function generateMetadata({ searchParams }) {
  const lang = await getLang(searchParams);
  const s = await apiGet('/public/settings');
  const f = s?.founder || {};
  const name = f.name || 'Pape Assane NDOYE';
  const title = `${name} — ${tr(f.title, lang) || (lang === 'en' ? 'Founder of the club' : 'Fondateur du club')}`;
  const description = (tr(f.quote, lang) || tr(f.message, lang) || '').slice(0, 300) || undefined;
  const image = f.cover?.url || f.photo?.url;
  return {
    title,
    description,
    alternates: { canonical: '/le-fondateur' },
    openGraph: { title, description, type: 'profile', ...(image ? { images: [cld(image, 1200)] } : {}) },
  };
}

function Video({ founder, name, en }) {
  const src = cldVideo(founder?.video?.url);
  if (src) {
    return (
      <div className="fd-video">
        <video controls preload="metadata" playsInline poster={cldVideoPoster(founder.video.url)} aria-label={en ? `Presentation video of ${name}` : `Vidéo de présentation de ${name}`}>
          <source src={src} type="video/mp4" />
        </video>
      </div>
    );
  }
  const embed = videoEmbed(founder?.videoLink || '');
  if (embed) {
    return (
      <div className="fd-video">
        <iframe
          src={embed}
          title={en ? `Presentation video of ${name}` : `Vidéo de présentation de ${name}`}
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      </div>
    );
  }
  return null;
}

export default async function FounderPage({ searchParams }) {
  const lang = await getLang(searchParams);
  const en = lang === 'en';
  const s = await apiGet('/public/settings');
  const f = s?.founder || {};
  if (s && f.pageActive === false) notFound();

  const name = f.name || 'Pape Assane NDOYE';
  const role = tr(f.title, lang) || (en ? 'Founder of the club' : 'Fondateur du club');
  const message = tr(f.message, lang);
  const quote = tr(f.quote, lang);
  const bio = tr(f.bio, lang);
  const video = <Video founder={f} name={name} en={en} />;
  const hasVideo = Boolean(cldVideo(f.video?.url) || videoEmbed(f.videoLink || ''));
  const base = siteUrl();

  return (
    <main>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'ProfilePage',
          url: base ? `${base}/le-fondateur` : undefined,
          mainEntity: {
            '@type': 'Person',
            name,
            jobTitle: role,
            image: f.photo?.url ? cld(f.photo.url, 600) : undefined,
            description: quote || message || undefined,
            worksFor: { '@type': 'Organization', name: s?.club?.name || 'Le Diadème' },
          },
        }}
      />
      <PageHero
        eyebrow={en ? 'The founder' : 'Le fondateur'}
        title={name}
        text={role}
        image={f.cover?.url ? cld(f.cover.url, 2000) : heroImage('club', s)}
      />

      <section className="section tight">
        <div className="container fd-intro">
          <Reveal className="fd-portrait">
            <div className="fd-photo">
              {f.photo?.url ? <img src={cld(f.photo.url, 900)} alt={name} /> : <span className="ph">{initials(name)}</span>}
            </div>
            <div className="fd-id">
              <span className="n">{name}</span>
              <span className="t">{role}</span>
            </div>
            {quote ? <p className="fd-quote">« {quote} »</p> : null}
          </Reveal>

          <Reveal delay={0.12} className="fd-main">
            {hasVideo ? (
              <>
                <span className="eyebrow">{en ? 'Presentation video' : 'Vidéo de présentation'}</span>
                {video}
              </>
            ) : null}
            {message ? (
              <figure className={`fd-message${hasVideo ? ' after-video' : ''}`}>
                <span className="eyebrow">{en ? 'A word from the founder' : 'Le mot du fondateur'}</span>
                <blockquote>{message}</blockquote>
                <figcaption>— {name}</figcaption>
              </figure>
            ) : null}
          </Reveal>
        </div>
      </section>

      {bio ? (
        <section className="section tight fd-bio">
          <div className="container text-page">
            <div className="fd-bio-head">
              <span className="eyebrow">{en ? 'Biography and career' : 'Biographie et parcours'}</span>
            </div>
            <RichText text={bio} lang={lang} kicker="" />
          </div>
        </section>
      ) : null}

      <section className="section tight">
        <div className="container">
          <div className="rt-sign" style={{ marginLeft: 0 }}>
            <span className="rt-sign-ic" aria-hidden="true"><Icon name="handshake" /></span>
            <div>
              <b>{en ? 'Join the network he founded' : 'Rejoignez le réseau qu’il a fondé'}</b>
              <span>{en ? 'Membership is free. Register your company in a few minutes.' : 'L’adhésion est gratuite. Inscrivez votre entreprise en quelques minutes.'}</span>
            </div>
            <Link href="/adhesion" className="btn btn-gold">{en ? 'Register my company' : 'Inscrire mon entreprise'}<Icon name="arrow" /></Link>
          </div>
          <p style={{ marginTop: 24 }}>
            <Link href="/le-club" className="link-arrow">{en ? 'Discover the club' : 'Découvrir le club'}</Link>
          </p>
        </div>
      </section>
    </main>
  );
}
