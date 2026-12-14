import { Suspense } from 'react';
import MemberArea from '../../components/MemberArea';
import { dict } from '../../lib/i18n';
import { getLang } from '../../lib/server';

export const metadata = { title: 'Espace membre', robots: { index: false, follow: false } };

export default async function Area({ searchParams }) {
  const lang = await getLang(searchParams);
  return <Suspense><MemberArea lang={lang} /></Suspense>;
}
