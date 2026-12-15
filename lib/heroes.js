/**
 * Photos d'arrière-plan des en-têtes de page (Unsplash, licence gratuite).
 * Chacune peut être remplacée depuis l'administration (Paramètres → Images des pages).
 */
const U = (id) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=2000&q=70`;

export const HERO_DEFAULTS = {
  membres: U('1573164574572-cb89e39749b4'), // équipe autour d'une table de travail
  opportunites: U('1521791136064-7986c2920216'), // poignée de main d'affaires
  actualites: U('1776039325163-f45315a484f3'), // table ronde, Nairobi
  evenements: U('1644174547761-de211415598e'), // réception d'affaires
  contact: U('1573164574511-73c773193279'), // réunion dans un bureau
  adhesion: U('1521790797524-b2497295b8a0'), // accord conclu
  connexion: U('1573164574001-518958d9baa2'), // travail sur ordinateur
  espace: U('1573164574001-518958d9baa2'),
  pages: U('1573164574397-dd250bc8a598'), // échange autour d'une table
  entreprise: U('1573164574572-cb89e39749b4'),
  club: U('1776039325163-f45315a484f3'), // table ronde d'affaires
};

/** Image de l'administration si elle existe, sinon la photo par défaut. */
export function heroImage(key, settings) {
  const custom = settings?.pageImages?.[key];
  if (custom) return custom.replace('/image/upload/', '/image/upload/f_auto,q_auto,c_limit,w_2000/');
  return HERO_DEFAULTS[key] || HERO_DEFAULTS.pages;
}
