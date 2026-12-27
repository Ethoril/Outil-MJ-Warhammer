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
const AUTO_SEUL = 'Tir automatique seulement (p. 101) : le moteur ne joue pas le tir automatique.';
/** Cinq lignes décalées à l'impression p. 405, recalées d'après l'image avec l'accord du MJ. */
const RECALEES_P405 = ['Poing américain', 'Shuriken', 'Spray lacrymogène', 'Torche enflammée', 'Tronçonneuse'];

/** Nom imprimé → raison de laisser l'arme de côté (lot 4 : explosifs, feu, « Étourd. » et 5 armes recalées p. 405 au catalogue). */
const LAISSEES = {
  'Boomerang de guerre': LANCER, Javeline: LANCER, Pierre: LANCER,
  Garrot: 'Règle propre (note 1, p. 408) : la victime tente chaque round une manœuvre pour s’échapper ; non jouée.',
  'Browning cal. 30 M1917A1 (bande)': AUTO_SEUL, 'Fusil Lewis Mark I': AUTO_SEUL, 'Gatling modèle 1882': AUTO_SEUL, Minigun: AUTO_SEUL,
  'Mitrailleuse Vickers cal. 303': AUTO_SEUL, 'FN Minimi, 5,56 mm': AUTO_SEUL
};

const CATEGORIES_FEU = ['Armes de poing', 'Fusils', 'Fusils de chasse', 'Fusils d’assaut', 'Mitraillettes', 'Mitrailleuses', 'Explosifs, armes lourdes, etc.'];
const TRAIT_FEU = ['Arc', 'Arbalète', 'Pistolet électrique', 'Shuriken'];
const ELECTRIQUES = ['Câble électrique (220 volts)', 'Matraque électrique', 'Pistolet électrique'];

/** Balles pleines des fusils de chasse, par calibre (note 7, p. 408) : portée de base 50 m, empalantes. */
const BALLES_PLEINES = { 10: '1D10+7', 12: '1D10+6', 16: '1D10+5', 20: '1D10+4' };

const slug = nom => nom.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
  .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/**
 * « 1D8+2+Imp/2 (E) » → { des, aImpact, impactMoitie, empalante } ; en plus : « 4D10/3 m (E) » le rayon nominal d'une explosion
 * (p. 404), « 2D6+Feu » ou « 1D10+1D3 Feu » une arme qui met le feu (nature « feu » pour la cible), « 1D3+Étourd. » une arme qui étourdit.
 */
function lireDegats(texte) {
  let t = texte.trim();
  const empalante = / \(E\)$/.test(t);
  t = t.replace(/ \(E\)$/, '');
  const rayonLu = /\/(\d+) m$/.exec(t);
  if (rayonLu) t = t.slice(0, rayonLu.index);
  const etourdit = t === 'Étourd.' || /\+Étourd\.$/.test(t);
  t = t === 'Étourd.' ? '' : t.replace(/\+Étourd\.$/, '');
  const feu = /[+ ]Feu$/.test(t);
  t = t.replace(/[+ ]Feu$/, '');
  const m = t ? /^(.+?)(\+Imp(\/2)?)?$/.exec(t) : null;
  return { des: m ? m[1] : '', aImpact: Boolean(m?.[2]), impactMoitie: Boolean(m?.[3]), empalante,
    ...(rayonLu ? { rayon: Number(rayonLu[1]) } : {}), ...(feu ? { enflamme: true, natures: ['feu'] } : {}), ...(etourdit ? { etourdit: true } : {}) };
}

/** Portée imprimée en mètres : « 25 m », « 2 km » ; `null` pour « FOR/3 m », « Sur place » et « — ». */
const porteeEnMetres = texte => { const m = /^(\d+) (m|km)$/.exec(texte.trim()); return m ? Number(m[1]) * (m[2] === 'km' ? 1000 : 1) : null; };

const premierNombre = texte => { const m = /\d+/.exec(texte); return m ? Number(m[0]) : null; };

function notesDe(ligne, arme) {
  const n = [`Table XVII, Gardien p. ${ligne.page}.`];
  if (RECALEES_P405.includes(ligne.nom)) n.push('Ligne décalée dans le livre (p. 405), recalée par l’outil avec l’accord du MJ.');
  const cad = ligne.cadence;
  const multiples = /^1 \((\d)\)/.exec(cad);
  if (multiples) n.push(`Cadence ${cad} : jusqu’à ${multiples[1]} tirs dans le round, chacun avec un dé malus (p. 100 et 404).`);
  if (/auto|raf\./i.test(cad)) {
    n.push(ligne.categorie === 'Fusils d’assaut'
      ? 'Coup par coup seulement : la rafale et le tir automatique (compétence Mitraillettes, note 8 p. 408 ; p. 101) ne sont pas joués.'
      : 'Coup par coup seulement : la rafale et le tir automatique (p. 101) ne sont pas joués.');
  }
  if (cad === '1 ou 2') n.push('Cadence 1 ou 2 : les deux canons peuvent tirer ensemble (p. 404) ; le livre ne chiffre pas ce tir, l’outil tire un canon.');
  if (cad === '2' && arme.capacite === 1) n.push('Cadence 2 au livre (p. 404) : capacité 1 dans l’outil, qui n’en joue qu’un par round.');
  if (/^1\/\d$/.test(cad)) n.push(`Cadence ${cad} : ${arme.rechargeRounds} round${arme.rechargeRounds > 1 ? 's' : ''} entier${arme.rechargeRounds > 1 ? 's' : ''} pour charger (p. 404).`);
  if (/\//.test(ligne.capacite) && ligne.categorie !== 'Fusils de chasse') n.push(`Chargeurs de ${ligne.capacite.split('/').join(', ')} coups (p. 404) : capacité réglée sur le premier.`);
  if (ligne.capacite === '—' && arme.type === 'feu' && !arme.tirSansRecharge) n.push('Capacité « — » au livre : un trait par tir.');
  if (arme.tirSansRecharge) n.push(ligne.competence === 'Arcs' ? 'Cadence 1 : une attaque par round (p. 404) ; l’outil ne compte pas les flèches.' : 'L’outil ne compte pas les projectiles.');
  if (ligne.nom === 'Fouet') n.push('Portée 3 m au livre : l’outil le joue comme une arme de mêlée.');
  if (ligne.nom === 'Spray lacrymogène') n.push('Portée 2 m et capacité 25 doses au livre : l’outil le joue comme une arme de mêlée, sans décompter les doses.');
  if (arme.rayon) n.push(`Explosion : rayon nominal ${arme.rayon} m (dégâts complets), ÷ 2 jusqu’à ${2 * arme.rayon} m, ÷ 4 jusqu’à ${3 * arme.rayon} m, rien au-delà (p. 404). Le Gardien coche les cibles et leur distance.`);
  if (arme.porteeTexte === 'FOR/3 m') n.push('Portée « FOR/3 m » : le livre ne l’explique pas (le Lancer vaut FOR mètres, p. 60) ; l’outil l’affiche telle quelle, le Gardien donne la portée de base à chaque lancer.');
  if (arme.surPlace) n.push(`Portée « ${ligne.portee} » : engin posé, sans jet d’attaque (compétence Explosifs, p. 59) ; il se déclenche par « Faire exploser ».`);
  if (arme.enflamme) n.push('« Feu » (p. 404) : la cible réussit un test de Chance ou prend feu ; dégâts minimaux au round suivant, doublés chaque round jusqu’à extinction. Une cible sans Chance prend feu d’office.');
  if (arme.etourdit) {
    n.push(arme.testDexEtourd
      ? '« Étourd. » sans dégât (p. 404, note 3 p. 408) : test extrême de DEX pour éviter d’être temporairement aveuglée (1D6 rounds sans agir, ou durée choisie) ; efficace seulement contre les humains et la plupart des animaux.'
      : `« Étourd. » (p. 404) : la cible n’agit plus pendant 1D6 rounds, ou la durée choisie par le Gardien${arme.carrureMax !== undefined ? ` ; sans effet sur une cible de carrure supérieure à ${arme.carrureMax} (note 2, p. 408)` : ''}.`);
  }
  if (arme.tronconneuse) n.push('Note 4 (p. 408) : risques de maladresse doublés (seuil non chiffré au livre : au Gardien), 2D8 au porteur sur maladresse ; panne : le moteur cale ou la chaîne se bloque ; une blessure grave tranche un membre.');
  if (ligne.nom === 'Mine Claymore') n.push('Aire d’effet nominale : un cône de 120° (note 10, p. 408) ; l’outil compte des distances, le Gardien juge qui est dans le cône.');
  if (ligne.capacite === 'Chargement mécanisé') n.push('Capacité « Chargement mécanisé » au livre : un coup à la fois dans l’outil.');
  if (ligne.capacite === 'Au moins 10') n.push('Capacité « Au moins 10 » au livre : l’outil compte 10.');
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
    if (feu) {
      arme.portee = porteeEnMetres(ligne.portee);
      if (arme.portee === null) arme.porteeTexte = ligne.portee === '—' ? 'Sur place' : ligne.portee;
      if (['Sur place', '—'].includes(ligne.portee)) arme.surPlace = true;
    }
    if (arme.etourdit && (ligne.notes ?? []).includes(2)) arme.carrureMax = 2;
    if (arme.etourdit && (ligne.notes ?? []).includes(3)) arme.testDexEtourd = true;
    if ((ligne.notes ?? []).includes(4)) arme.tronconneuse = true;
    if (ELECTRIQUES.includes(ligne.nom)) arme.natures = [...new Set([...(arme.natures ?? []), 'electricite'])];
  }
  if (feu) {
    arme.capacite = premierNombre(ligne.capacite) ?? 1;
    arme.panne = premierNombre(ligne.panne);
    // Panne (p. 102) : un revolver a une cartouche défectueuse, un mécanisme à levier s'enraye ; le reste n'est pas rangé.
    arme.mecanisme = /^Revolver/.test(ligne.nom) ? 'cartouche' : /à levier/.test(ligne.nom) ? 'levier' : null;
    const fraction = /^1\/(\d)$/.exec(ligne.cadence);
    arme.rechargeRounds = fraction ? Number(fraction[1]) - 1 : null;
    // Arc (cadence 1, p. 404-405) et Shuriken : sans recharge à compter (le livre ne chiffre pas les projectiles).
    if ((ligne.competence === 'Arcs' && ligne.cadence === '1') || ligne.nom === 'Shuriken') arme.tirSansRecharge = true;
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
  const raison = LAISSEES[ligne.nom];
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
