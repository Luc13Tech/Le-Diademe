import Link from 'next/link';
import FreeBadge from '../components/FreeBadge';
import FaqList from '../components/FaqList';
import NewsCard from '../components/NewsCard';
import { oppType } from '../lib/club';
import CompanyCard from '../components/CompanyCard';
import { Icon } from '../components/Icons';
import JsonLd from '../components/JsonLd';
import { Counter, Emblem, Reveal } from '../components/Motion';
import { Banners } from '../components/Widgets';
import HeroVideos from '../components/HeroVideos';
import { dict } from '../lib/i18n';
import { apiGet, getLang } from '../lib/server';
import LiveRefresh from '../components/LiveRefresh';
import { FALLBACK_HOME } from '../lib/fallback';
import { cld, fmtDate, initials, tr } from '../lib/util';

export default async function Home({ searchParams }) {
  const lang = await getLang(searchParams);
  const t = dict(lang);
  // Jamais d'écran d'attente : contenu de secours immédiat si le serveur tarde, mis à jour dès qu'il répond.
  const [home, faq] = await Promise.all([apiGet(`/public/home?lang=${lang}`, { timeout: 3000 }), apiGet('/public/faq', { timeout: 3000 })]);
  const d = home || FALLBACK_HOME;
  const faqs = Array.isArray(faq) ? faq.slice(0, 5) : [];
  const s = d.settings;
  const h = s.home || {};
  const locale = lang === 'en' ? 'en-GB' : 'fr-FR';
  const title = tr(h.heroTitle, lang) || s.club?.name;
  const words = title.split(' ');
  const values = d.values.length
    ? d.values.map((v) => ({ icon: v.icon || 'star', title: tr(v.title, lang), text: tr(v.text, lang) }))
    : t.home.defaultValues.map(([a, b], i) => ({ icon: ['globe', 'handshake', 'briefcase', 'shield'][i], title: a, text: b }));
  const sectors = d.sectors.filter((x) => x.companies > 0).length >= 4 ? d.sectors.filter((x) => x.companies > 0) : d.sectors;
  const showcase = d.featured.length ? d.featured : d.latest;

  return (
    <main>
      {d.fallback ? <LiveRefresh /> : null}
      <JsonLd data={d.seo?.jsonLd} />
      {/* ───── Héros ───── */}
      <section className="hero">
        <HeroVideos />
        <div className="hero-bg"><div className="glow1" /></div>
        <div className="container hero-grid">
          <div>
            <Reveal><span className="eyebrow light">{tr(s.club?.tagline, lang) || t.home.eyebrow}{s.contact?.city ? ` · ${s.contact.city}` : ''}</span></Reveal>
            <Reveal delay={0.1}>
              <h1>
                {words.slice(0, -2).join(' ')} <em>{words.slice(-2).join(' ')}</em>
              </h1>
            </Reveal>
            <Reveal delay={0.2}><p className="lead">{tr(h.heroSubtitle, lang)}</p></Reveal>
            <Reveal delay={0.3}>
              <div className="hero-cta">
                {s.membership?.registrationOpen !== false ? <Link href="/adhesion" className="btn btn-gold">{tr(h.ctaJoin, lang) || t.nav.join}<Icon name="arrow" /></Link> : null}
                <Link href="/membres" className="btn btn-line" style={{ color: '#fff' }}>{tr(h.ctaDirectory, lang) || t.nav.members}</Link>
              </div>
            </Reveal>
            {s.membership?.free !== false && s.membership?.registrationOpen !== false ? <Reveal delay={0.4}><div style={{ marginTop: 26 }}><FreeBadge lang={lang} light /></div></Reveal> : null}
          </div>
          {h.heroImages?.[0]?.url ? (
            <Reveal delay={0.25}><div className="emblem-photo"><img src={cld(h.heroImages[0].url, 900)} alt="" /></div></Reveal>
          ) : (
            <Emblem><img src="/logo-embleme.png" alt={s.club?.name || 'Le Diadème'} className="crown-logo" /></Emblem>
          )}
        </div>
        {h.showStats !== false ? (
          <div className="stats-bar">
            <div className="container">
              {[['companies', d.stats.companies], ['countries', d.stats.countries], ['sectors', d.stats.sectors], ['opportunities', d.stats.opportunities]].map(([k, v]) => (
                <div className="stat" key={k}>
                  <div className="n"><Counter value={v} locale={locale} /></div>
                  <div className="l">{t.home.stats[k]}</div>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </section>

      {/* ───── Annonces ───── */}
      {d.banners.length ? (
        <section className="section tight" style={{ paddingBottom: 0 }}>
          <div className="container"><Reveal><Banners items={d.banners} lang={lang} /></Reveal></div>
        </section>
      ) : null}

      {/* ───── Publicité : adhésion gratuite ───── */}
      {s.membership?.free !== false && s.membership?.registrationOpen !== false ? (
        <section className="section free-promo">
          <div className="container">
            <Reveal>
              <div className="free-card">
                <div className="free-left">
                  <span className="eyebrow">{lang === 'en' ? 'Membership' : 'Adhésion'}</span>
                  <div className="free-big"><span>100&nbsp;%</span> {lang === 'en' ? 'FREE' : 'GRATUIT'}</div>
                  <p className="free-lead">{lang === 'en' ? 'Joining Le Diadème costs nothing. Register your company, complete your profile and access the network of member companies.' : 'Rejoindre Le Diadème ne coûte rien. Inscrivez votre entreprise, complétez votre fiche et accédez au réseau des entreprises membres.'}</p>
                  <Link href="/adhesion" className="btn btn-gold">{lang === 'en' ? 'Register my company for free' : 'Inscrire gratuitement mon entreprise'}<Icon name="arrow" /></Link>
                </div>
                <ul className="free-list">
                  {(lang === 'en'
                    ? [['No fee', 'Registration on the platform is free for every company.'], ['A professional profile', 'Your company in the club’s official directory.'], ['Direct introductions', 'Write to the other member companies.'], ['Business opportunities', 'Publish your projects and discover those of others.']]
                    : [['Aucuns frais', 'L’inscription sur la plateforme est gratuite pour toutes les entreprises.'], ['Une fiche professionnelle', 'Votre entreprise dans l’annuaire officiel du club.'], ['Des mises en relation', 'Écrivez directement aux autres entreprises membres.'], ['Des opportunités d’affaires', 'Publiez vos projets et découvrez ceux des autres.']]
                  ).map(([a, b]) => (
                    <li key={a}><span className="free-check"><Icon name="check" /></span><div><b>{a}</b><span>{b}</span></div></li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </div>
        </section>
      ) : null}

      {/* ───── Le club ───── */}
      {tr(s.club?.intro, lang) || tr(s.founder?.message, lang) ? (
        <section className="section">
          <div className="container about-grid">
            <Reveal>
              <span className="eyebrow">{t.home.aboutEyebrow}</span>
              <h2 style={{ fontSize: 'clamp(34px, 4.4vw, 54px)', margin: '16px 0 26px' }}>{t.home.aboutTitle}</h2>
              {tr(s.club?.intro, lang) ? <p className="big" style={{ whiteSpace: 'pre-line' }}>{tr(s.club.intro, lang)}</p> : null}
              <Link href="/le-club" className="link-arrow">{t.common.discover}</Link>
            </Reveal>
            <Reveal delay={0.15}>
              {tr(s.founder?.message, lang) ? (
                <figure className="founder" style={{ margin: 0 }}>
                  <span className="eyebrow" style={{ marginBottom: 18 }}>{t.home.founderEyebrow}</span>
                  <blockquote>{tr(s.founder.message, lang)}</blockquote>
                  <figcaption className="who">
                    {s.founder.photo?.url ? <img src={cld(s.founder.photo.url, 200)} alt={s.founder.name} /> : <span className="ph">{initials(s.founder.name)}</span>}
                    <span>
                      <span className="n" style={{ display: 'block' }}>{s.founder.name}</span>
                      <span className="t">{tr(s.founder.title, lang)}</span>
                    </span>
                  </figcaption>
                </figure>
              ) : (
                // Tant que le mot du fondateur n'est pas saisi : la philosophie du club (dossier institutionnel).
                <figure className="founder" style={{ margin: 0 }}>
                  <span className="eyebrow" style={{ marginBottom: 18 }}>{lang === 'en' ? 'Our philosophy' : 'Notre philosophie'}</span>
                  <blockquote>{lang === 'en' ? 'Individual success can become collective success when the right people come together around the right opportunities.' : 'La réussite individuelle peut devenir une réussite collective lorsque les bonnes personnes sont réunies autour des bonnes opportunités.'}</blockquote>
                  <figcaption className="who">
                    <span className="ph" style={{ background: '#faf7f0' }}><img src="/logo-embleme.png" alt="" style={{ width: 34, height: 'auto', border: 0, borderRadius: 0, background: 'transparent', objectFit: 'contain' }} /></span>
                    <span>
                      <span className="n" style={{ display: 'block' }}>{s.club?.name || 'Le Diadème'}</span>
                      <span className="t">{tr(s.club?.tagline, lang) || t.common.club}</span>
                    </span>
                  </figcaption>
                </figure>
              )}
            </Reveal>
          </div>
        </section>
      ) : null}

      {/* ───── Consortium ───── */}
      {h.showConsortium !== false && d.consortium.length ? (
        <section className="section dark consortium">
          <div className="container">
            <div className="section-head">
              <Reveal>
                <span className="eyebrow">{t.home.consortiumEyebrow} {s.consortium?.name}</span>
                <h2>{t.home.consortiumTitle}</h2>
              </Reveal>
              {tr(s.consortium?.description, lang) ? <Reveal delay={0.1}><p>{tr(s.consortium.description, lang)}</p></Reveal> : null}
            </div>
          </div>
          <div className="marquee-mask">
            <div className="marquee">
              {[...d.consortium, ...d.consortium].map((c, i) => (
                <Link key={`${c.id}-${i}`} href={`/membres/${c.slug}`} className="c-logo" aria-hidden={i >= d.consortium.length ? 'true' : undefined} tabIndex={i >= d.consortium.length ? -1 : undefined}>
                  {c.logo ? <img src={cld(c.logo, 300)} alt={`Logo ${c.name}`} loading="lazy" /> : <span className="ini">{initials(c.name)}</span>}
                  <span className="nm">{c.name}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* ───── Valeurs ───── */}
      <section className="section">
        <div className="container">
          <div className="section-head">
            <Reveal><span className="eyebrow">{t.home.valuesEyebrow}</span><h2>{t.home.valuesTitle}</h2></Reveal>
          </div>
          <Reveal>
            <div className="values">
              {values.map((v, i) => (
                <div className="value" key={i}>
                  <div className="ic"><Icon name={v.icon} /></div>
                  <span className="num">0{i + 1}</span>
                  <h3>{v.title}</h3>
                  <p>{v.text}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ───── Entreprises ───── */}
      {h.showFeatured !== false && showcase.length ? (
        <section className="section" style={{ background: 'var(--ivory-2)' }}>
          <div className="container">
            <div className="section-head">
              <Reveal><span className="eyebrow">{t.home.featuredEyebrow}</span><h2>{d.featured.length ? t.home.featuredTitle : t.home.latestTitle}</h2></Reveal>
              <Reveal delay={0.1}><Link href="/membres" className="link-arrow">{t.common.seeAll}</Link></Reveal>
            </div>
            <div className="cards">
              {showcase.slice(0, 8).map((c, i) => <Reveal key={c.id} delay={(i % 4) * 0.08}><CompanyCard c={c} lang={lang} t={t} /></Reveal>)}
            </div>
          </div>
        </section>
      ) : null}

      {/* ───── Secteurs ───── */}
      {sectors.length ? (
        <section className="section">
          <div className="container">
            <div className="section-head">
              <Reveal><span className="eyebrow">{t.home.sectorsEyebrow}</span><h2>{t.home.sectorsTitle}</h2></Reveal>
            </div>
            <div className="sectors">
              {sectors.map((x, i) => (
                <Reveal key={x.id} delay={(i % 3) * 0.06}>
                  <Link href={`/membres?sector=${x.id}`} className="sector">
                    <span className="ic"><Icon name={x.icon} /></span>
                    <span>
                      <span className="nm" style={{ display: 'block' }}>{tr(x.name, lang)}</span>
                      <span className="ct">{t.home.companiesCount(x.companies)}</span>
                    </span>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* ───── Opportunités ───── */}
      {h.showOpportunities !== false && d.opportunities.length ? (
        <section className="section dark">
          <div className="container">
            <div className="section-head">
              <Reveal><span className="eyebrow">{t.home.oppEyebrow}</span><h2>{t.home.oppTitle}</h2></Reveal>
              <Reveal delay={0.1}><Link href="/opportunites" className="link-arrow">{t.common.seeAll}</Link></Reveal>
            </div>
            <div className="opps">
              {d.opportunities.slice(0, 6).map((o, i) => (
                <Reveal key={o.id} delay={(i % 3) * 0.08}>
                  <Link href={`/opportunites/${o.id}`} className="opp">
                    <span className="type">{oppType(o.type, lang, o.typeLabel)}</span>
                    <h3>{lang === 'en' && o.translations?.en?.title ? o.translations.en.title : o.title}</h3>
                    {o.summary ? <p className="muted" style={{ margin: 0 }}>{lang === 'en' && o.translations?.en?.summary ? o.translations.en.summary : o.summary}</p> : null}
                    <span className="by">
                      {o.company?.logo ? <img src={cld(o.company.logo, 80)} alt="" /> : <span className="ini">{initials(o.company?.name)}</span>}
                      {o.company?.name}
                    </span>
                  </Link>
                </Reveal>
              ))}
            </div>
            {!d.viewer?.fullAccess ? <div className="lock-note"><Icon name="lock" />{t.home.oppLocked}</div> : null}
          </div>
        </section>
      ) : null}

      {/* ───── Actualités et événements ───── */}
      {(h.showNews !== false && d.news.length) || (h.showEvents !== false && d.events.length) ? (
        <section className="section">
          <div className="container">
            <div className="section-head">
              <Reveal><span className="eyebrow">{t.home.newsEyebrow}</span><h2>{t.home.newsTitle}</h2></Reveal>
              <Reveal delay={0.1}><Link href="/actualites" className="link-arrow">{t.common.seeAll}</Link></Reveal>
            </div>
            {h.showNews !== false && d.news.length ? (
              <div className="news" style={{ marginBottom: 40 }}>
                {d.news.map((n, i) => (
                  <Reveal key={n.id} delay={i * 0.08} className={d.news.length === 1 ? 'news-feature' : 'news-item'}>
                    <NewsCard n={n} lang={lang} featured={d.news.length === 1} excerpt={d.news.length === 1} />
                  </Reveal>
                ))}
              </div>
            ) : null}
            {h.showEvents !== false && d.events.length ? (
              <div>
                {d.events.map((e) => (
                  <Reveal key={e.id}>
                    <Link href="/evenements" className="event">
                      <div className="d"><div className="dd">{new Date(e.startsAt).getDate()}</div><div className="mm">{fmtDate(e.startsAt, lang, { month: 'short', year: 'numeric' })}</div></div>
                      <div>
                        <h3>{tr(e.title, lang)}</h3>
                        <div className="muted small sans">{[fmtDate(e.startsAt, lang, { weekday: 'long', hour: '2-digit', minute: '2-digit' }), e.place].filter(Boolean).join(' · ')}</div>
                        {e.membersOnly ? <span className="badge" style={{ marginTop: 8 }}>{t.common.membersOnly}</span> : null}
                      </div>
                    </Link>
                  </Reveal>
                ))}
              </div>
            ) : null}
          </div>
        </section>
      ) : null}

      {/* ───── Questions fréquentes ───── */}
      {faqs.length ? (
        <section className="section">
          <div className="container faq-home">
            <Reveal>
              <span className="eyebrow">{lang === 'en' ? 'Help' : 'Aide'}</span>
              <h2 style={{ fontSize: 'clamp(34px, 4.4vw, 54px)', margin: '16px 0 18px' }}>{lang === 'en' ? 'Frequently asked questions' : 'Questions fréquentes'}</h2>
              <p className="muted" style={{ marginBottom: 26 }}>{lang === 'en' ? 'Everything you need to know before registering your company.' : 'Tout ce qu’il faut savoir avant d’inscrire votre entreprise.'}</p>
              <Link href="/questions-frequentes" className="link-arrow">{lang === 'en' ? 'All questions' : 'Toutes les questions'}</Link>
            </Reveal>
            <Reveal delay={0.1}><FaqList items={faqs} lang={lang} /></Reveal>
          </div>
        </section>
      ) : null}

      {/* ───── Rejoindre le club ───── */}
      {s.membership?.registrationOpen !== false ? (
        <section className="section" style={{ paddingTop: 20 }}>
          <div className="container">
            <Reveal>
              <div className="join">
                <div className="glow" />
                {s.membership?.free !== false ? <span className="free-stamp">{lang === 'en' ? 'Free' : 'Gratuit'}</span> : null}
                <div className="join-grid">
                  <div>
                    <span className="eyebrow">{s.membership?.free !== false ? t.home.joinEyebrow : t.nav.join}</span>
                    <h2>{tr(h.joinTitle, lang) || t.home.joinTitle}</h2>
                    <p>{tr(h.joinText, lang) || t.home.joinText}</p>
                    <div className="hero-cta" style={{ marginTop: 30 }}>
                      <Link href="/adhesion" className="btn btn-gold">{tr(h.ctaJoin, lang) || t.nav.join}<Icon name="arrow" /></Link>
                    </div>
                  </div>
                  <div className="steps">
                    {t.home.steps.map(([a, b], i) => (
                      <div className="step" key={a}>
                        <span className="k">{i + 1}</span>
                        <div><h4>{a}</h4><p>{b}</p></div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      ) : null}
    </main>
  );
}
