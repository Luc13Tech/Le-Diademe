import OpportunityDetail from '../../../components/OpportunityDetail';
import { dict } from '../../../lib/i18n';
import { getLang } from '../../../lib/server';

export const metadata = { robots: { index: false } };

export default async function OpportunityPage({ params, searchParams }) {
  const { id } = await params;
  const lang = await getLang(searchParams);
  return <OpportunityDetail id={id} lang={lang} />;
}
