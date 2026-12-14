import { Suspense } from 'react';
import OpportunityList from '../../components/OpportunityList';
import PageHero from '../../components/PageHero';
import { dict } from '../../lib/i18n';
import { getLang } from '../../lib/server';

export async function generateMetadata({ searchParams }) {
  const t = dict(await getLang(searchParams));
  return { title: t.opp.eyebrow, description: t.opp.intro, alternates: { canonical: '/opportunites' } };
}

export default async function Opportunities({ searchParams }) {
  const lang = await getLang(searchParams);
  const t = dict(lang);
  return (
    <main>
      <PageHero eyebrow={t.opp.eyebrow} title={t.opp.title} text={t.opp.intro} />
      <div className="container" style={{ paddingBottom: 100 }}>
        <Suspense><OpportunityList lang={lang} /></Suspense>
      </div>
    </main>
  );
}
