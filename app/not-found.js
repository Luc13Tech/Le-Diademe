import Link from 'next/link';
import { dict } from '../lib/i18n';
import { getLang } from '../lib/server';

export default async function NotFound() {
  const t = dict(await getLang());
  return (
    <main className="hero" style={{ minHeight: '80vh' }}>
      <div className="hero-bg"><div className="glow1" /><div className="lattice" /></div>
      <div className="container center" style={{ position: 'relative' }}>
        <span className="logo-tile big" style={{ margin: '0 auto 18px' }}><img src="/logo-embleme.png" alt="" /></span>
        <h1 style={{ fontSize: 54 }}>{t.notFound.title}</h1>
        <p className="lead" style={{ margin: '0 auto 30px' }}>{t.notFound.text}</p>
        <Link href="/" className="btn btn-gold">{t.notFound.home}</Link>
      </div>
    </main>
  );
}
