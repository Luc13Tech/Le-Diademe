import { Suspense } from 'react';
import LoginForm from '../../components/LoginForm';
import PageHero from '../../components/PageHero';
import { dict } from '../../lib/i18n';
import { apiGet, getLang } from '../../lib/server';
import { heroImage } from '../../lib/heroes';

export const metadata = { title: 'Connexion', robots: { index: false } };

export default async function Login({ searchParams }) {
  const lang = await getLang(searchParams);
  const t = dict(lang);
  const s = await apiGet('/public/settings');
  return (
    <main>
      <PageHero eyebrow={t.common.club} title={t.login.title} text={t.login.intro} image={heroImage('connexion', s)} />
      <div className="container" style={{ maxWidth: 620, padding: '60px 20px 100px' }}>
        <Suspense><LoginForm lang={lang} siteKey={s?.turnstileSiteKey || ''} /></Suspense>
      </div>
    </main>
  );
}
