import Link from 'next/link';
import { Icon } from './Icons';
import { cld, fmtDate, tr } from '../lib/util';

/**
 * Carte d'actualité : toute la carte est cliquable et le montre clairement
 * (bouton « Lire l'article » sur l'image, lien « Lire la suite » en bas, survol et toucher animés).
 * featured : grande carte horizontale (la plus récente, ou la seule).
 */
export default function NewsCard({ n, lang, featured = false, excerpt = true }) {
  const en = lang === 'en';
  const read = en ? 'Read the article' : 'Lire l’article';
  return (
    <Link href={`/actualites/${n.slug}`} className={`news-card${featured ? ' featured' : ''}`} aria-label={`${read} : ${tr(n.title, lang)}`}>
      <div className="im">
        {n.cover ? <img src={cld(n.cover, featured ? 1400 : 800)} alt="" loading="lazy" /> : <span className="ph"><img src="/logo-embleme.png" alt="" /></span>}
        <span className="read-pill"><Icon name="arrow" />{read}</span>
      </div>
      <div className="txt">
        <span className="dt">{fmtDate(n.publishedAt, lang)}</span>
        <h3>{tr(n.title, lang)}</h3>
        {excerpt && tr(n.excerpt, lang) ? <p className="ex">{tr(n.excerpt, lang)}</p> : null}
        <span className="more">{en ? 'Read more' : 'Lire la suite'}<Icon name="arrow" /></span>
      </div>
    </Link>
  );
}
