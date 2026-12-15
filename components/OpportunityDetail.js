'use client';

import { dict } from '../lib/i18n';
import { oppType } from '../lib/club';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { api } from '../lib/client';
import { cld, fmtDate, initials } from '../lib/util';
import { RequestModal } from './CompanyContacts';
import { Icon } from './Icons';
import PageHero from './PageHero';

export default function OpportunityDetail({ id, lang, image }) {
  const t = dict(lang);
  const [d, setD] = useState(null);
  const [ask, setAsk] = useState(false);
  useEffect(() => {
    api(`/public/opportunities/${encodeURIComponent(id)}`).then(setD).catch((e) => setD({ error: e.status === 404 ? t.notFound.text : t.common.unavailable }));
  }, [id, t]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!d) return <PageHero eyebrow={t.opp.eyebrow} title={t.common.loading} image={image} />;
  if (d.error) return <PageHero eyebrow={t.opp.eyebrow} title={t.notFound.title} text={d.error} image={image} />;
  const o = d.opportunity;
  const en = lang === 'en' ? o.translations?.en || {} : {};
  return (
    <main>
      <PageHero eyebrow={oppType(o.type, lang, o.typeLabel)} title={en.title || o.title} text={en.summary || o.summary} image={image} />
      <div className="container co-layout">
        <div>
          <Link href="/opportunites" className="link-back" style={{ marginBottom: 22 }}>← {t.nav.opportunities}</Link>
          {d.viewer?.fullAccess ? (
            <section className="panel"><div className="prose">{en.description || o.description}</div></section>
          ) : (
            <section className="locked"><Icon name="lock" className="big" /><p>{t.opp.locked}</p>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
                <Link href={`/connexion?next=/opportunites/${id}`} className="btn btn-gold">{t.nav.login}</Link>
                <Link href="/adhesion" className="btn btn-line" style={{ color: '#fff' }}>{t.nav.join}</Link>
              </div>
            </section>
          )}
        </div>
        <aside className="side">
          <section className="panel">
            <dl className="kv">
              {o.location ? <><dt>{t.opp.location}</dt><dd>{o.location}</dd></> : null}
              {o.deadline ? <><dt>{t.opp.deadline}</dt><dd>{fmtDate(o.deadline, lang)}</dd></> : null}
              {d.viewer?.fullAccess && o.budget ? <><dt>{t.opp.budget}</dt><dd>{o.budget}</dd></> : null}
            </dl>
            {o.company ? (
              <Link href={`/membres/${o.company.slug}`} className="opp" style={{ marginTop: 20, padding: 16 }}>
                <span className="type">{t.opp.publishedBy}</span>
                <span className="by" style={{ border: 0, paddingTop: 0 }}>{o.company.logo ? <img src={cld(o.company.logo, 80)} alt="" /> : <span className="ini">{initials(o.company.name)}</span>}{o.company.name}</span>
              </Link>
            ) : null}
            {d.viewer?.loggedIn ? <button type="button" className="btn btn-gold btn-block" style={{ marginTop: 18 }} onClick={() => setAsk(true)}><Icon name="send" />{t.opp.respond}</button> : null}
          </section>
        </aside>
      </div>
      {ask ? <RequestModal to={o.company.slug} name={o.company.name} opportunity={o.id} defaultSubject={`${lang === 'en' ? 'About' : 'À propos de'} : ${o.title}`.slice(0, 200)} lang={lang} onClose={() => setAsk(false)} /> : null}
    </main>
  );
}
