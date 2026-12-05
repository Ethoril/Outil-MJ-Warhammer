/**
 * Armes et boucliers du livre de base de L'Ombre du Seigneur Démon (LDB), table « Armes » p. 103
 * (page PDF 105), relevée à la main sur l'image de la page (le texte extrait mêle les colonnes).
 * Propriétés définies p. 102. Rien d'inventé : chaque ligne reprend la table telle qu'imprimée.
 *
 * `categorie` : 'basique', 'distance', 'bouclier', 'militaire', 'rapide', 'lourde' (titres des tableaux).
 * `prerequis` : condition du tableau ou de la ligne (« nécessite Force 11 ou plus »…), lue telle quelle :
 *   `{ force }` ou `{ forceOuAgilite }`, null sans condition.
 * `mains` : 'Une' | 'Deux' | 'Faible' (main faible) ; `proprietes` : texte de la colonne, découpé à la virgule.
 */
const A = (id, nom, categorie, degats, mains, proprietes, prix, dispo, prerequis = null) =>
  Object.freeze({ id, nom, categorie, degats, mains, proprietes: Object.freeze(proprietes), prix, dispo, prerequis, source: Object.freeze({ livre: 'LDB', page: 103 }) });

const MILITAIRE = Object.freeze({ force: 11 });
const RAPIDE = Object.freeze({ forceOuAgilite: 11 });
const LOURDE = Object.freeze({ force: 13 });
const BOUCLIER = Object.freeze({ force: 9 });

export const ARMES_LDB = Object.freeze([
  // Armes de mêlée basiques
  A('baton', 'Bâton', 'basique', '1d6 + 1', 'Deux', ['Finesse'], '5 sc', 'C'),
  A('coup-a-mains-nues', 'Coup à mains nues', 'basique', '1', 'Faible', ['Finesse'], null, null),
  A('dague-ou-couteau', 'Dague ou couteau', 'basique', '1d3', 'Faible', ['Finesse', 'de jet', 'portée (courte)'], '5 sc', 'C'),
  A('faucille-ou-lance', 'Faucille ou lance', 'basique', '1d6', 'Une', ['Finesse'], '1 ca', 'C'),
  A('flechette', 'Fléchette', 'basique', '1', 'Faible', ['Finesse', 'de jet', 'portée (courte)'], '1 sc', 'C'),
  A('hache', 'Hache', 'basique', '1d6 + 1', 'Une', [], '1 ca', 'C'),
  A('javelot', 'Javelot', 'basique', '1d3', 'Une', ['Finesse', 'de jet', 'portée (moyenne)'], '1 ca', 'C'),
  A('marteau-ou-hachette', 'Marteau ou hachette', 'basique', '1d3', 'Faible', ['De jet', 'portée (courte)'], '1 ca', 'C'),
  A('massue', 'Massue', 'basique', '1d6', 'Une', [], '5 sc', 'C'),
  // Armes à distance
  A('arbalete-de-poing', 'Arbalète de poing', 'distance', '1d6', 'Faible', ['Portée (courte)', 'rechargement', 'utilise des carreaux'], '2 co', 'R'),
  A('arbalete', 'Arbalète', 'distance', '2d6', 'Deux', ['Portée (longue)', 'rechargement', 'utilise des carreaux'], '1 co', 'C'),
  A('arc-long', 'Arc long', 'distance', '1d6 + 1', 'Deux', ['Gabarit 1', 'portée (longue)', 'utilise des flèches'], '1 co', 'I', Object.freeze({ force: 9 })),
  A('arc', 'Arc', 'distance', '1d6', 'Deux', ['Portée (longue)', 'utilise des flèches'], '5 ca', 'C'),
  A('fronde', 'Fronde', 'distance', '1d3', 'Faible', ['Portée (moyenne)', 'utilise des pierres'], '5 sc', 'C'),
  A('fusil', 'Fusil', 'distance', '3d6', 'Deux', ['Enrayé', 'portée (longue)', 'rechargement', 'utilise des balles'], '10 co', 'E'),
  A('pistolet', 'Pistolet', 'distance', '2d6', 'Faible', ['Enrayé', 'portée (moyenne)', 'rechargement', 'utilise des balles'], '5 co', 'E'),
  A('sarbacane', 'Sarbacane', 'distance', '1d3', 'Une', ['Portée (moyenne)', 'utilise des aiguilles'], '1 ca', 'I'),
  // Boucliers (nécessite Force 9 ou plus)
  A('grand-bouclier', 'Grand bouclier', 'bouclier', '1d3', 'Faible', ['Gabarit 1', 'Défensif +2'], '1 ca', 'C', Object.freeze({ force: 11 })),
  A('petit-bouclier', 'Petit bouclier', 'bouclier', '1', 'Faible', ['Défensif + 1'], '5 sc', 'C', BOUCLIER),
  // Armes de mêlée militaires (nécessite Force 11 ou plus)
  A('coutille-hallebarde-ou-hache-d-armes', 'Coutille, hallebarde ou hache d’armes', 'militaire', '1d6 + 2', 'Deux', ['Allonge + 1'], '1 co', 'I', MILITAIRE),
  A('epee-batarde-ou-marteau-de-guerre-militaire', 'Épée bâtarde ou marteau de guerre', 'militaire', '2d6', 'Deux', ['Encombrante'], '1 co', 'R', MILITAIRE),
  A('hache-de-bataille-fleau-morgenstern-pique-ou-epee', 'Hache de bataille, fléau, morgenstern, pique ou épée', 'militaire', '1d6 + 2', 'Une', [], '5 ca', 'I', MILITAIRE),
  A('lance-d-arcon', 'Lance d’arçon', 'militaire', '1d6 + 1', 'Deux', ['Une main si à cheval', 'allonge + 2'], '5 ca', 'I', MILITAIRE),
  A('lance', 'Lance', 'militaire', '1d6', 'Une', ['Finesse', 'de jet', 'portée (courte)'], '1 ca', 'C', MILITAIRE),
  A('masse-d-armes', 'Masse d’armes', 'militaire', '1d6', 'Faible', [], '5 ca', 'C', MILITAIRE),
  A('pique', 'Pique', 'militaire', '1d6', 'Deux', ['Gabarit 1', 'allonge + 2'], '5 ca', 'I', MILITAIRE),
  A('trident', 'Trident', 'militaire', '1d6', 'Une', ['De jet', 'portée (courte)'], '5 ca', 'I', MILITAIRE),
  // Armes de mêlée rapides (nécessite Force ou Agilité 11 ou plus)
  A('chaine-coutelas-long-couteau-fleau-ou-petite-epee', 'Chaîne, coutelas, long couteau, fléau ou petite épée', 'rapide', '1d6', 'Faible', ['Finesse'], '5 ca', 'I', RAPIDE),
  A('fouet', 'Fouet', 'rapide', '1d3', 'Faible', ['Finesse', 'allonge + 1'], '5 ca', 'I', RAPIDE),
  A('rapiere-sabre-ou-cimeterre', 'Rapière, sabre ou cimeterre', 'rapide', '1d6 + 1', 'Une', ['Finesse'], '1 co', 'I', RAPIDE),
  // Armes de mêlée lourdes (nécessite Force 13 ou plus)
  A('epee-batarde-ou-marteau-de-guerre-lourde', 'Épée bâtarde ou marteau de guerre', 'lourde', '2d6', 'Une', ['Encombrante'], '1 co', 'R', LOURDE),
  A('grande-hache-epee-a-deux-mains-ou-maillet-d-armes', 'Grande hache, épée à deux mains ou maillet d’armes', 'lourde', '3d6', 'Deux', ['Encombrante'], '2 co', 'R', LOURDE)
]);

/** Munitions, table p. 102 (page PDF 104) : nom et prix pour un lot. */
export const MUNITIONS_LDB = Object.freeze([
  Object.freeze({ id: 'fleches', nom: 'Flèches (5)', prix: '5 sc', page: 102 }),
  Object.freeze({ id: 'carreaux', nom: 'Carreaux (5)', prix: '5 sc', page: 102 }),
  Object.freeze({ id: 'balles', nom: 'Balles et poudre noire (5)', prix: '1 ca', page: 102 }),
  Object.freeze({ id: 'flechettes', nom: 'Fléchettes (5)', prix: '5 sc', page: 102 }),
  Object.freeze({ id: 'pierres', nom: 'Pierres (5)', prix: '5 sc', page: 102 })
]);
