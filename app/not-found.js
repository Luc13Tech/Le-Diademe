import Link from 'next/link';
import { Crown } from '../components/Icons';
import { dict } from '../lib/i18n';
import { getLang } from '../lib/server';

export default async function NotFound() {
  const t = dict(await getLang());
  return (
    <main className="hero" style={{ minHeight: '80vh' }}>
      <div className="hero-bg"><div className="glow1" /><div className="lattice" /></div>
      <div className="container center" style={{ position: 'relative' }}>
        <div style={{ width: 90, margin: '0 auto', color: 'var(--gold)' }}><Crown /></div>
        <h1 style={{ fontSize: 54 }}>{t.notFound.title}</h1>
        <p className="lead" style={{ margin: '0 auto 30px' }}>{t.notFound.text}</p>
        <Link href="/" className="btn btn-gold">{t.notFound.home}</Link>
      </div>
    </main>
  );
}
