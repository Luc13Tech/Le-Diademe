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
