/**
 * Contenu de secours de l'accueil : affiché immédiatement si le serveur (Render) ne répond pas
 * dans les 3 secondes (veille de l'offre gratuite). La page se met à jour seule dès qu'il répond.
 */
const fr = (a, b) => ({ fr: a, en: b });

export const FALLBACK_SETTINGS = {
  club: { name: 'Le Diadème', tagline: fr('Club d’affaires, d’influence et de développement de projets', 'Business, influence and project development club'), intro: fr('Un Club d’Affaires — une plateforme relationnelle destinée à réunir, dans un même écosystème, les acteurs capables de contribuer à la création et au développement de projets à fort potentiel.', 'A Business Club — a relationship platform designed to bring together, within a single ecosystem, the players able to contribute to the creation and development of high-potential projects.') },
  consortium: { name: 'Hassaman State' },
  founder: { name: 'Pape Assane NDOYE', title: fr('Fondateur du club', 'Founder of the club') },
  home: {
    heroTitle: fr('Le Diadème, le club d’affaires des entreprises partenaires', 'Le Diadème, the business club of partner companies'),
    heroSubtitle: fr('Rejoignez le réseau des entreprises membres du club : visibilité, mises en relation et opportunités d’affaires.', 'Join the club’s network of member companies: visibility, introductions and business opportunities.'),
    ctaJoin: fr('Inscrire mon entreprise', 'Register my company'),
    ctaDirectory: fr('Découvrir les membres', 'Discover the members'),
    showStats: false,
  },
  contact: { phone: '+221 33 838 43 50', whatsapp: '+221 77 972 92 92', address: 'Almadies', city: 'Dakar', country: 'Sénégal' },
  socials: {},
  membership: { registrationOpen: true, free: true },
  pageImages: {},
};

const VALUES = [
  ['Relations', 'Accès à un réseau qualifié.', 'users', 'Relationships', 'Access to a qualified network.'],
  ['Expertise', 'Accès à des compétences spécialisées.', 'award', 'Expertise', 'Access to specialised skills.'],
  ['Opportunités', 'Accès à des projets et marchés.', 'target', 'Opportunities', 'Access to projects and markets.'],
  ['Financement', 'Connexion avec des partenaires financiers.', 'chart', 'Financing', 'Connection with financial partners.'],
  ['International', 'Ouverture vers les marchés et groupes internationaux.', 'globe', 'International', 'Opening up to international markets and groups.'],
];

export const FALLBACK_HOME = {
  fallback: true,
  settings: FALLBACK_SETTINGS,
  stats: { companies: 0, countries: 0, sectors: 0, opportunities: 0 },
  sectors: [],
  consortium: [],
  featured: [],
  latest: [],
  banners: [],
  values: VALUES.map(([title, text, icon, titleEn, textEn], i) => ({ id: `v${i}`, icon, title: { fr: title, en: titleEn }, text: { fr: text, en: textEn } })),
  news: [],
  events: [],
  opportunities: [],
  viewer: { loggedIn: false, fullAccess: false },
  seo: { jsonLd: [] },
};
