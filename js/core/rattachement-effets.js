/**
 * Rattachement des données d'un jeu (armes, actions, Traits, pouvoirs) aux effets communs de la carte (`js/data/effets-communs.js`).
 * Chaque ligne d'une table dit l'une de ces trois choses, et rien d'autre :
 * - `montre(message, precision, effet, plus)` : la carte montre cet effet ; `plus`, facultatif : ses autres précisions (`{ element: 'fire' }`) ;
 * - `attente(lot, manque)` : l'effet reste à faire, dans ce lot de `docs/CADRAGE-EFFETS-COMMUNS-2026-12-26.md` ;
 * - `aucun(raison)` : rien à montrer, et pourquoi.
 * Les tests de couverture (`tests/unit/chapeau/effets-*.test.mjs`) échouent sur toute donnée sans ligne.
 */
import { EFFETS_COMMUNS } from '../data/effets-communs.js';

export const montre = (message, precision, effet, plus = null) => Object.freeze({ message, precision, effet, ...(plus ? { plus: Object.freeze(plus) } : {}) });
export const attente = (lot, manque) => Object.freeze({ lot, manque });
export const aucun = raison => Object.freeze({ aucun: raison });

/** Table `nom → ligne` à partir de groupes `[ligne, noms]` ; un nom rattaché deux fois est une erreur. */
export function rattacher(groupes) {
  const table = {};
  for (const [ligne, noms] of groupes) for (const nom of noms) {
    if (Object.hasOwn(table, nom)) throw new Error(`Effet rattaché deux fois : ${nom}`);
    table[nom] = ligne;
  }
  return Object.freeze(table);
}

/** Effet montré pour `nom`, ou `null` (ligne absente, en attente ou sans effet). */
export const effetDe = (table, nom) => (Object.hasOwn(table, nom) ? table[nom].effet ?? null : null);

/** Précisions qu'une ligne ajoute à son message : `{ weapon: 'breath', element: 'fire' }` ; vide sans effet. */
export const precisionsDe = ligne => (ligne?.effet ? { [ligne.precision]: ligne.effet, ...ligne.plus } : {});

const plein = texte => typeof texte === 'string' && texte.trim() !== '';

/** Défaut d'une ligne en une phrase, ou `null` si elle est valide. */
export function defautDeLigne(ligne) {
  if (!ligne || typeof ligne !== 'object') return 'aucun effet ni raison';
  if ('effet' in ligne) {
    const hors = Object.entries({ [ligne.precision]: ligne.effet, ...ligne.plus }).find(([precision, effet]) => {
      const effets = EFFETS_COMMUNS[ligne.message]?.[precision];
      return !effets || effets === true || !Object.hasOwn(effets, effet);
    });
    return hors ? `effet hors de la liste commune : ${ligne.message} ${hors.join(' ')}` : null;
  }
  if ('lot' in ligne) return Number.isInteger(ligne.lot) && plein(ligne.manque) ? null : 'attente sans lot ou sans description';
  return plein(ligne.aucun) ? null : 'aucun effet ni raison';
}

/** Données sans ligne valide dans `table`, puis lignes qui ne correspondent plus à aucune donnée : liste vide si tout est couvert. */
export function defautsDeCouverture(table, noms) {
  const connus = new Set(noms);
  return [
    ...[...connus].map(nom => [nom, defautDeLigne(Object.hasOwn(table, nom) ? table[nom] : null)]).filter(([, defaut]) => defaut).map(([nom, defaut]) => `${nom} : ${defaut}`),
    ...Object.keys(table).filter(nom => !connus.has(nom)).map(nom => `${nom} : ligne sans donnée`),
  ];
}
