import Link from 'next/link';
import FreeBadge from '../../components/FreeBadge';
import { docKind } from '../../lib/club';
import { Icon } from '../../components/Icons';
import PageHero from '../../components/PageHero';
import RegisterForm from '../../components/RegisterForm';
import { dict } from '../../lib/i18n';
import { apiGet, getLang } from '../../lib/server';
import { tr } from '../../lib/util';
import { heroImage } from '../../lib/heroes';

export async function generateMetadata({ searchParams }) {
  const t = dict(await getLang(searchParams));
  return { title: t.join.title, description: t.join.intro, alternates: { canonical: '/adhesion' } };
}

export default async function Join({ searchParams }) {
  const lang = await getLang(searchParams);
  const t = dict(lang);
  const [s, sectors] = await Promise.all([apiGet('/public/settings'), apiGet('/public/sectors')]);
  const docs = s?.membership?.requiredDocuments || [];
  return (
    <main>
      <PageHero eyebrow={s?.membership?.free !== false ? t.home.joinEyebrow : t.join.eyebrow} title={t.join.title} text={t.join.intro} image={heroImage('adhesion', s)}>{s?.membership?.free !== false ? <div style={{ marginTop: 22, position: 'relative' }}><FreeBadge lang={lang} light /></div> : null}</PageHero>
      <div className="container join-layout">
        {s?.membership?.registrationOpen === false ? (
          <div className="form-card"><div className="notice warn">{t.join.closed}</div></div>
        ) : (
          <RegisterForm lang={lang} siteKey={s?.turnstileSiteKey || ''} sectors={(sectors || []).map((x) => ({ id: x.id, name: x.name, icon: x.icon || '' }))} />
        )}
        <aside>
          <div className="panel">
            <h2>{t.join.benefits}</h2>
            <ul className="perks">
              {t.home.defaultValues.map(([a, b], i) => (
                <li key={a}><span className="ic"><Icon name={['globe', 'handshake', 'briefcase', 'shield'][i]} /></span><div><h4>{a}</h4><p>{b}</p></div></li>
              ))}
            </ul>
          </div>
          {docs.length ? (
            <div className="panel">
              <p className="sans small" style={{ marginBottom: 10 }}>{t.join.docsNote}</p>
              <ul className="services">{docs.map((d) => <li key={d.kind}>{docKind(d.kind, lang, d.label)}</li>)}</ul>
            </div>
          ) : null}
          <p className="sans small muted center">{t.join.already} <Link href="/connexion" className="gold">{t.nav.login}</Link></p>
        </aside>
      </div>
    </main>
  );
}
