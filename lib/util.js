/** Outils partagés (serveur et navigateur). */

/** Texte bilingue { fr, en } → texte dans la langue voulue (repli sur le français). */
export const tr = (v, lang = 'fr') => (v && typeof v === 'object' ? v[lang] || v.fr || '' : v || '');

/** Image Cloudinary optimisée (format et qualité automatiques, largeur limitée). */
export function cld(url, w = 800, extra = '') {
  if (typeof url !== 'string' || !url.startsWith('https://res.cloudinary.com/')) return url || '';
  return url.replace('/image/upload/', `/image/upload/f_auto,q_auto,c_limit,w_${w}${extra ? `,${extra}` : ''}/`);
}

/** Vidéo Cloudinary : qualité et format adaptés automatiquement, largeur limitée. */
export function cldVideo(url, w = 1280) {
  if (typeof url !== 'string' || !url.startsWith('https://res.cloudinary.com/') || !url.includes('/video/upload/')) return '';
  return url.replace('/video/upload/', `/video/upload/q_auto,vc_auto,c_limit,w_${w}/`).replace(/\.(mov|m4v|webm)$/i, '.mp4');
}

/** Image d'aperçu d'une vidéo Cloudinary (image prise à 2 secondes). */
export function cldVideoPoster(url, w = 1280) {
  if (typeof url !== 'string' || !url.includes('/video/upload/')) return '';
  return url.replace('/video/upload/', `/video/upload/so_2,f_jpg,q_auto,c_limit,w_${w}/`).replace(/\.[a-z0-9]+$/i, '.jpg');
}

/** Lien YouTube ou Vimeo → adresse du lecteur intégré (YouTube sans cookies publicitaires). */
export function videoEmbed(link) {
  try {
    const u = new URL(link);
    const host = u.hostname.replace(/^www\.|^m\./, '');
    let id = '';
    if (host === 'youtu.be') id = u.pathname.slice(1);
    else if (host === 'youtube.com') id = u.searchParams.get('v') || (u.pathname.match(/^\/(?:embed|shorts|live)\/([\w-]+)/) || [])[1] || '';
    if (id && /^[\w-]{6,20}$/.test(id)) return `https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1`;
    if (host === 'vimeo.com' || host === 'player.vimeo.com') {
      const v = (u.pathname.match(/(\d{5,12})/) || [])[1];
      if (v) return `https://player.vimeo.com/video/${v}?dnt=1`;
    }
  } catch {
    /* lien invalide */
  }
  return '';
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
