import OpportunityDetail from '../../../components/OpportunityDetail';
import { dict } from '../../../lib/i18n';
import { heroImage } from '../../../lib/heroes';
import { apiGet, getLang } from '../../../lib/server';

export const metadata = { robots: { index: false } };

export default async function OpportunityPage({ params, searchParams }) {
  const { id } = await params;
  const lang = await getLang(searchParams);
  const s = await apiGet('/public/settings');
  return <OpportunityDetail id={id} lang={lang} image={heroImage('opportunites', s)} />;
}
