/** Catégories de membres et niveaux d'opportunité du dossier institutionnel du club. */
export const MEMBER_TYPES = [
  { value: 'entrepreneur', fr: 'Entrepreneur', en: 'Entrepreneur' },
  { value: 'entreprise', fr: 'Entreprise', en: 'Company' },
  { value: 'porteur', fr: 'Porteur de projet', en: 'Project owner' },
  { value: 'expert', fr: 'Expert', en: 'Expert' },
  { value: 'investisseur', fr: 'Investisseur', en: 'Investor' },
  { value: 'international', fr: 'Partenaire international', en: 'International partner' },
  { value: 'honneur', fr: 'Membre d’honneur', en: 'Honorary member' },
];
export const STAGES = [
  { value: 'idee', fr: 'Idée', en: 'Idea' },
  { value: 'projet', fr: 'Projet', en: 'Project' },
  { value: 'structure', fr: 'Projet structuré', en: 'Structured project' },
  { value: 'finance', fr: 'Projet financé', en: 'Funded project' },
  { value: 'execution', fr: 'Projet en exécution', en: 'Project under way' },
];
export const label = (list, value, lang = 'fr') => {
  const x = list.find((i) => i.value === value);
  return x ? x[lang] || x.fr : '';
};
export const options = (list, lang = 'fr') => list.map((x) => [x.value, x[lang] || x.fr]);

/** Types d'opportunité et pièces justificatives (mêmes valeurs que le serveur). */
export const OPP_TYPES = [
  { value: 'projet', fr: 'Projet', en: 'Project' },
  { value: 'partenariat', fr: 'Recherche de partenaire', en: 'Partner search' },
  { value: 'appel_offres', fr: 'Appel d’offres', en: 'Call for tenders' },
  { value: 'fournisseur', fr: 'Recherche de fournisseur', en: 'Supplier search' },
  { value: 'investissement', fr: 'Investissement', en: 'Investment' },
  { value: 'offre_service', fr: 'Offre de service', en: 'Service offer' },
];
export const DOC_KINDS = [
  { value: 'rccm', fr: 'Registre du commerce (RCCM)', en: 'Trade register (RCCM)' },
  { value: 'ninea', fr: 'NINEA / identifiant fiscal', en: 'NINEA / tax ID' },
  { value: 'statuts', fr: 'Statuts de la société', en: 'Articles of association' },
  { value: 'identite', fr: 'Pièce d’identité du dirigeant', en: 'Director’s ID document' },
  { value: 'attestation', fr: 'Attestation / agrément', en: 'Certificate / approval' },
  { value: 'plaquette', fr: 'Plaquette de présentation', en: 'Company brochure' },
  { value: 'autre', fr: 'Autre document', en: 'Other document' },
];
/** Libellé dans la langue du visiteur, sinon celui envoyé par le serveur. */
export const oppType = (value, lang, fallback = '') => label(OPP_TYPES, value, lang) || fallback;
export const docKind = (value, lang, fallback = '') => label(DOC_KINDS, value, lang) || fallback;
