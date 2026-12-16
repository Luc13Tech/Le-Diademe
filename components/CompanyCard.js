import Link from 'next/link';
import { MEMBER_TYPES, label } from '../lib/club';
import { cld, initials, tr } from '../lib/util';
import { Icon } from './Icons';

export default function CompanyCard({ c, lang, t }) {
  return (
    <Link href={`/membres/${c.slug}`} className="card-co">
      <div className="cover">{c.cover ? <img src={cld(c.cover, 700)} alt="" loading="lazy" /> : null}</div>
      <div className="badges">
        {c.consortium ? <span className="badge ink"><Icon name="crown" />{t.common.consortium}</span> : null}
        {c.verified ? <span className="badge"><Icon name="check" />{t.common.verified}</span> : null}
      </div>
      <div className="lg">{c.logo ? <img src={cld(c.logo, 200)} alt={`Logo ${c.name}`} loading="lazy" /> : <span className="ini">{initials(c.name)}</span>}</div>
      <div className="body">
        {c.sector || c.sectorOther || c.memberType ? <span className="sec">{[label(MEMBER_TYPES, c.memberType, lang), c.sector ? tr(c.sector.name, lang) : c.sectorOther || ''].filter(Boolean).join(' · ')}</span> : null}
        <h3>{c.name}</h3>
        {tr(c.tagline, lang) ? <p className="tag" style={{ margin: 0 }}>{tr(c.tagline, lang)}</p> : null}
        {c.city || c.country ? <span className="place"><Icon name="pin" />{[c.city, c.country].filter(Boolean).join(', ')}</span> : null}
      </div>
    </Link>
  );
}
