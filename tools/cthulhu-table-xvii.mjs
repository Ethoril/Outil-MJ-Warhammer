#!/usr/bin/env node
/**
 * Catalogue des armes de Cthulhu 7e tiré de la Table XVII (Manuel du Gardien p. 405-408).
 *
 * Entrée : le relevé `tmp/cth/armes.json` (une ligne par arme, valeurs recopiées du tableau imprimé, page imprimée).
 * Sorties :
 *  - `tests/fixtures/cthulhu-table-xvii.json` : copie versionnée du relevé (le test la compare aux données générées) ;
 *  - `cthulhu/armes-table-xvii.js` : armes prêtes pour `donnees-depart.js`, armes laissées de côté avec leur raison.
 *
 * Usage : node tools/cthulhu-table-xvii.mjs
 *
 * Rien n'est inventé : ce que le livre ne donne pas reste vide, ce que l'outil ne joue pas est écrit dans `notes` ou
 * l'arme est laissée de côté (`TABLE_XVII_LAISSEES`).
 */
import { readFileSync, writeFileSync } from 'node:fs';

const RELEVE = 'tmp/cth/armes.json';
const FIXTURE = 'tests/fixtures/cthulhu-table-xvii.json';
const SORTIE = 'cthulhu/armes-table-xvii.js';

// Erreurs de lecture du relevé, corrigées d'après l'image de la page (Gardien p. 407).
const CORRECTIONS_DU_RELEVE = { 'Bergmann MP181/MP2811': 'Bergmann MP18I/MP28II' };

// Armes déjà dans les données de départ (lot 1) : leur identifiant et leur nom restent ceux de David.
const DEJA_LA = {
  'Couteau de cuisine': 'couteau-cuisine',
  'Couteau, grand (poignard, machette)': 'couteau-grand',
  'Couteau, petit (cran d’arrêt)': 'couteau-petit',
  'Gourdin, grand (batte, tisonnier)': 'gourdin-grand',
  'Gourdin, petit (bâton de policier, matraque)': 'gourdin-petit',
  'Revolver cal. 32 ou 7,65 mm': 'revolver-32',
  'Revolver cal. 38 ou 9 mm': 'revolver-38',
  'Automatique cal. 45': 'automatique-45'
};

const LANCER = 'Arme de lancer : la portée dépend de la FOR du lanceur, que l’outil ne calcule pas.';
const ETOURDIR = 'Dégâts « Étourd. » (étourdissement) : le moteur ne les joue pas.';
const DECALEE = 'Ligne décalée dans le livre (p. 405) : les noms et les valeurs ne tombent pas sur la même ligne, à relire par le MJ.';
const AUTO_SEUL = 'Tir automatique seulement (p. 101) : le moteur ne joue pas le tir automatique.';
const LOURDE = 'Explosif, arme lourde ou à flammes : zone d’effet ou feu, que le moteur ne joue pas.';

/** Nom imprimé → raison de laisser l'arme de côté. Les armes de la catégorie « Explosifs, armes lourdes, etc. » le sont toutes. */
const LAISSEES = {
  'Boomerang de guerre': LANCER, Javeline: LANCER, Pierre: LANCER,
  'Câble électrique (220 volts)': ETOURDIR, 'Matraque électrique': ETOURDIR, 'Pistolet électrique': ETOURDIR,
  Garrot: 'Règle propre (note 1, p. 408) : la victime tente chaque round une manœuvre pour s’échapper ; non jouée.',
  'Poing américain': DECALEE, Shuriken: DECALEE, 'Spray lacrymogène': DECALEE, 'Torche enflammée': DECALEE, 'Tronçonneuse': DECALEE,
  'Browning cal. 30 M1917A1 (bande)': AUTO_SEUL, 'Fusil Lewis Mark I': AUTO_SEUL, 'Gatling modèle 1882': AUTO_SEUL, Minigun: AUTO_SEUL,
  'Mitrailleuse Vickers cal. 303': AUTO_SEUL, 'FN Minimi, 5,56 mm': AUTO_SEUL
};
const CATEGORIE_LAISSEE = 'Explosifs, armes lourdes, etc.';

const CATEGORIES_FEU = ['Armes de poing', 'Fusils', 'Fusils de chasse', 'Fusils d’assaut', 'Mitraillettes', 'Mitrailleuses'];
const TRAIT_FEU = ['Arc', 'Arbalète'];

/** Balles pleines des fusils de chasse, par calibre (note 7, p. 408) : portée de base 50 m, empalantes. */
const BALLES_PLEINES = { 10: '1D10+7', 12: '1D10+6', 16: '1D10+5', 20: '1D10+4' };

const slug = nom => nom.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
  .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** « 1D8+2+Imp/2 (E) » → { des, aImpact, impactMoitie, empalante }. */
function lireDegats(texte) {
  const m = /^(.+?)(\+Imp(\/2)?)?( \(E\))?$/.exec(texte.trim());
  return { des: m[1], aImpact: Boolean(m[2]), impactMoitie: Boolean(m[3]), empalante: Boolean(m[4]) };
}

const premierNombre = texte => { const m = /\d+/.exec(texte); return m ? Number(m[0]) : null; };

function notesDe(ligne, arme) {
  const n = [`Table XVII, Gardien p. ${ligne.page}.`];
  const cad = ligne.cadence;
  const multiples = /^1 \((\d)\)/.exec(cad);
  if (multiples) n.push(`Cadence ${cad} : jusqu’à ${multiples[1]} tirs dans le round, chacun avec un dé malus (p. 100 et 404).`);
  if (/auto|raf\./i.test(cad)) {
    n.push(ligne.categorie === 'Fusils d’assaut'
      ? 'Coup par coup seulement : la rafale et le tir automatique (compétence Mitraillettes, note 8 p. 408 ; p. 101) ne sont pas joués.'
      : 'Coup par coup seulement : la rafale et le tir automatique (p. 101) ne sont pas joués.');
  }
  if (cad === '1 ou 2') n.push('Cadence 1 ou 2 : les deux canons peuvent tirer ensemble (p. 404) ; le livre ne chiffre pas ce tir, l’outil tire un canon.');
  if (/^1\/\d$/.test(cad)) n.push(`Cadence ${cad} : ${arme.rechargeRounds} round${arme.rechargeRounds > 1 ? 's' : ''} entier${arme.rechargeRounds > 1 ? 's' : ''} pour charger (p. 404).`);
  if (/\//.test(ligne.capacite) && ligne.categorie !== 'Fusils de chasse') n.push(`Chargeurs de ${ligne.capacite.split('/').join(', ')} coups (p. 404) : capacité réglée sur le premier.`);
  if (ligne.capacite === '—' && arme.type === 'feu') n.push('Capacité « — » au livre : un trait par tir.');
  if (arme.tirSansRecharge) n.push('Cadence 1 : une attaque par round (p. 404) ; l’outil ne compte pas les flèches.');
  if (ligne.nom === 'Fouet') n.push('Portée 3 m au livre : l’outil le joue comme une arme de mêlée.');
  if ((ligne.notes ?? []).includes('6')) n.push('Tir relativement discret, à air comprimé (note 6, p. 408).');
  if (ligne.categorie === 'Fusils de chasse') {
    n.push('Plombs : pas d’empalement ; 24 points sur une réussite extrême à courte portée (note 7, p. 408).');
    n.push(`Balles pleines au choix : ${arme.ballePleine.des} (E), portée de base 50 m (note 7).`);
  }
  return n.join(' ');
}

function armeDe(ligne) {
  const feu = CATEGORIES_FEU.includes(ligne.categorie) || TRAIT_FEU.includes(ligne.nom);
  const arme = { id: slug(ligne.nom), nom: ligne.nom, competence: ligne.competence, type: feu ? 'feu' : 'melee', categorie: ligne.categorie };
  if (ligne.categorie === 'Fusils de chasse') {
    const portees = ligne.portee.replace(/ m$/, '').split('/').map(Number);
    const des = ligne.degats.split('/');
    arme.tranches = portees.map((portee, i) => ({ portee, des: des[i], ...(i === 0 ? { extreme: 24 } : {}) }));
    Object.assign(arme, { des: des[0], empalante: false, aImpact: false, impactMoitie: false, portee: portees[0] });
    arme.ballePleine = { des: BALLES_PLEINES[premierNombre(ligne.nom)], portee: 50 };
  } else {
    Object.assign(arme, lireDegats(ligne.degats));
    if (feu) arme.portee = premierNombre(ligne.portee);
  }
  if (feu) {
    arme.capacite = premierNombre(ligne.capacite) ?? 1;
    arme.panne = premierNombre(ligne.panne);
    // Panne (p. 102) : un revolver a une cartouche défectueuse, un mécanisme à levier s'enraye ; le reste n'est pas rangé.
    arme.mecanisme = /^Revolver/.test(ligne.nom) ? 'cartouche' : /à levier/.test(ligne.nom) ? 'levier' : null;
    const fraction = /^1\/(\d)$/.exec(ligne.cadence);
    arme.rechargeRounds = fraction ? Number(fraction[1]) - 1 : null;
    // Arc, cadence 1 (p. 404-405) : une attaque par round, sans recharge à compter (le livre ne chiffre pas les flèches).
    if (ligne.competence === 'Arcs' && ligne.cadence === '1') arme.tirSansRecharge = true;
  } else {
    arme.panne = premierNombre(ligne.panne);
  }
  arme.page = ligne.page;
  arme.notes = notesDe(ligne, arme);
  return arme;
}

const releve = JSON.parse(readFileSync(RELEVE, 'utf8')).map(l => ({ ...l, nom: CORRECTIONS_DU_RELEVE[l.nom] ?? l.nom }));
writeFileSync(FIXTURE, `${JSON.stringify(releve, null, 1)}\n`);

const armes = {};
const laissees = [];
for (const ligne of releve) {
  if (Object.hasOwn(DEJA_LA, ligne.nom)) continue;
  const raison = ligne.categorie === CATEGORIE_LAISSEE ? LOURDE : LAISSEES[ligne.nom];
  if (raison) { laissees.push({ nom: ligne.nom, page: ligne.page, raison }); continue; }
  const arme = armeDe(ligne);
  if (armes[arme.id]) throw new Error(`Identifiant en double : ${arme.id}`);
  armes[arme.id] = arme;
}

const entete = `/**
 * Armes de la Table XVII (Manuel du Gardien p. 405-408), FICHIER GÉNÉRÉ par \`node tools/cthulhu-table-xvii.mjs\` depuis le
 * relevé du tableau : ne pas modifier à la main. \`page\` : page imprimée de la ligne (perdue en entrant dans la réserve,
 * reprise dans \`notes\`). Le test \`tests/unit/cthulhu/table-xvii.test.mjs\` compare ces données au relevé versionné
 * (\`tests/fixtures/cthulhu-table-xvii.json\`).
 */
`;
const corps = `${entete}
/** Armes ajoutées, dans l'ordre du tableau. */
export const ARMES_TABLE_XVII = Object.freeze({
${Object.values(armes).map(a => `  ${JSON.stringify(a.id)}: ${JSON.stringify(a)}`).join(',\n')}
});

/** Lignes du tableau déjà présentes dans les données de départ : nom imprimé → identifiant. */
export const TABLE_XVII_DEJA_LA = Object.freeze(${JSON.stringify(DEJA_LA, null, 2)});

/** Lignes du tableau laissées de côté, avec la raison. */
export const TABLE_XVII_LAISSEES = Object.freeze([
${laissees.map(l => `  ${JSON.stringify(l)}`).join(',\n')}
]);
`;
writeFileSync(SORTIE, corps);
console.log(`${Object.keys(armes).length} armes écrites dans ${SORTIE}, ${laissees.length} laissées de côté, ${Object.keys(DEJA_LA).length} déjà présentes ; relevé copié dans ${FIXTURE}.`);
