/**
 * Écran Jouer d'Imperium : modèle de la frise. Fonctions pures, sans DOM (docs/specs/refonte-imperium/spec.md, sur le modèle de
 * cthulhu/ecran-jouer.js) ; les briques communes viennent de js/ui/socle-ecran.js. Aucune règle n'est recalculée ici : chaque valeur
 * est lue là où `rendreParticipants` (ui-jouer.js) et `ui-psychique.js` la lisent. Un champ absent se lit comme vide, sans rien réécrire.
 */
import { participantCamp } from '../js/core/participant-camp.js';
import * as R from './rencontre.js';
import { seuilWarpDe } from './psychique.js';
import { LIBELLE_ROLE } from './ui-preparer.js';

/** Textes de la frise, dans l'ordre où l'œil les cherche : Blessures, critiques, Destin (PJ), Charge Warp (psyker), rôle. */
function detailDe(p) {
  const parts = [];
  if (p.blessures != null && p.blessuresMax != null) parts.push(`Blessures ${p.blessures}/${p.blessuresMax}`);
  const aTraiter = (p.critiques ?? []).filter(c => c.traitementRequis && !c.traitee).length;
  if (aTraiter > 0) parts.push(`${aTraiter} critique${aTraiter > 1 ? 's' : ''} à traiter`);
  if (p.kind === 'PJ' && p.destin != null && p.destinMax != null) parts.push(`Destin ${p.destin}/${p.destinMax}`);
  if (p.psyker) parts.push(`Charge Warp ${p.chargeWarp ?? 0}/${seuilWarpDe(p)}`);
  if (p.role) parts.push(LIBELLE_ROLE[p.role] ?? p.role);
  return parts.join(' · ');
}

/**
 * Portraits dans l'ordre du round (`r.ordre`) ; avant le premier round, dans l'ordre des participants, sans rang. Un participant hors de
 * l'ordre (renfort, hors jeu) suit, sans rang. `avecDecision` : ids marqués « à décider » (voir `participantsVises`).
 */
export function portraitsDe(r, avecDecision = new Set()) {
  const ordre = r.ordre ?? [];
  const rangs = new Map(ordre.map((id, i) => [id, i + 1]));
  const acteurId = ordre.length ? R.acteurCourant(r)?.id ?? null : null;
  const rangActeur = rangs.get(acteurId) ?? 0;
  return [...r.participants].sort((a, b) => (rangs.get(a.id) ?? 999) - (rangs.get(b.id) ?? 999)).map(p => {
    const rang = rangs.get(p.id) ?? null;
    const restant = p.blessuresMax != null ? Math.max(0, Number(p.blessuresMax) - (Number(p.blessures) || 0)) : 0;
    return { id: p.id, nom: p.nom, camp: participantCamp({ camp: p.camp, kind: p.kind }), rang, detail: detailDe(p),
      valeur: restant, max: p.blessuresMax ?? 0, tour: acteurId === p.id, joue: rang !== null && rang < rangActeur,
      hors: !R.enJeu(p), cachee: p.cachee === true, decision: avecDecision.has(p.id) };
  });
}

/**
 * Participants que l'attente du moteur (`r.enAttente`) concerne, et eux seuls : une inversion ne marque que le côté qui choisit (`cote`),
 * un tir en mêlée le tireur et les victimes possibles, pas la cible d'origine.
 */
export function participantsVises(r) {
  const e = r.enAttente;
  const ids = new Set();
  if (!e) return ids;
  const connus = new Set(r.participants.map(p => p.id));
  const { id: qui, cibleId, idA, idB } = e.params ?? {};
  const cotes = e.type === 'inversion' ? (e.inversions ?? []).map(i => i.cote) : null;
  const actifs = cotes ? [!cotes.every(c => c === 'defense' || c === 'b') && (qui ?? idA), cotes.includes('defense') && cibleId, cotes.includes('b') && idB]
    : [qui, idA, idB, e.candidats ? null : cibleId];
  for (const id of [e.a, e.b, ...actifs, ...(e.candidats ?? []), ...(e.ids ?? [])]) {
    if (id && connus.has(id)) ids.add(id);
  }
  return ids;
}
