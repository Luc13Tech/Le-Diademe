export default function manifest() {
  return {
    name: 'Le Diadème — Club d’affaires',
    short_name: 'Le Diadème',
    description: 'Annuaire et réseau des entreprises membres du club d’affaires Le Diadème.',
    start_url: '/',
    display: 'standalone',
    background_color: '#0b0c0f',
    theme_color: '#0b0c0f',
    lang: 'fr',
    icons: [{ src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' }],
  };
}
