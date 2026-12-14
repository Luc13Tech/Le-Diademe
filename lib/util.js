/** Outils partagés (serveur et navigateur). */

/** Texte bilingue { fr, en } → texte dans la langue voulue (repli sur le français). */
export const tr = (v, lang = 'fr') => (v && typeof v === 'object' ? v[lang] || v.fr || '' : v || '');

/** Image Cloudinary optimisée (format et qualité automatiques, largeur limitée). */
export function cld(url, w = 800, extra = '') {
  if (typeof url !== 'string' || !url.startsWith('https://res.cloudinary.com/')) return url || '';
  return url.replace('/image/upload/', `/image/upload/f_auto,q_auto,c_limit,w_${w}${extra ? `,${extra}` : ''}/`);
}

export const initials = (name) =>
  String(name || '?')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();

export const fmtDate = (d, lang = 'fr', opts = { day: 'numeric', month: 'long', year: 'numeric' }) =>
  d ? new Date(d).toLocaleDateString(lang === 'en' ? 'en-GB' : 'fr-FR', opts) : '';

export const fmtNum = (n, lang = 'fr') => Number(n || 0).toLocaleString(lang === 'en' ? 'en-GB' : 'fr-FR');

/** Lien WhatsApp à partir d'un numéro. */
export const waLink = (n) => (n ? `https://wa.me/${String(n).replace(/[^\d]/g, '')}` : '');
export const telLink = (n) => (n ? `tel:${String(n).replace(/[^\d+]/g, '')}` : '');
