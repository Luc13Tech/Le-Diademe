import { Suspense } from 'react';
import MemberArea from '../../components/MemberArea';
import { dict } from '../../lib/i18n';
import { heroImage } from '../../lib/heroes';
import { apiGet, getLang } from '../../lib/server';
import { tr } from '../../lib/util';

export const metadata = { title: 'Espace membre', robots: { index: false, follow: false } };

export default async function Area({ searchParams }) {
  const lang = await getLang(searchParams);
  const s = await apiGet('/public/settings');
  return <Suspense><MemberArea lang={lang} image={heroImage('espace', s)} welcome={tr(s?.membership?.welcomeMessage, lang)} /></Suspense>;
}
