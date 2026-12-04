// Lot O2 — Round de L'Ombre du Seigneur Démon (moteur pur, `ombre/tour.js`).
// Tests d'acceptation écrits avant le code (Claude). Pages du livre de base, page imprimée.
// Round sans Initiative (p. 46) : tours rapides, tours lents, fin de round ; dans chaque phase
// les PJ puis les créatures du MJ ; un seul tour par round ; actions déclenchées (p. 49) ;
// Adversaire épique (Mégère p. 247, Gorgone p. 237) ; Deux têtes (Amphisbène p. 218).
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import {
  PHASES, ROUNDS_PAR_MINUTE, nouveauRound, peutChoisir, choisirTour, participantsAttendus,
  phaseSuivante, utiliserDeclenchee, tirerActionsEpiques, utiliserActionEpique,
  finEffet, effetExpire, ordreFinDeRound
} from '../../../ombre/tour.js';

const pj1 = { id: 'pj1', camp: 'pj' };
const pj2 = { id: 'pj2', camp: 'pj' };
const gob = { id: 'gob', camp: 'mj' };
const tous = [pj1, pj2, gob];

test('cinq phases dans l’ordre : rapide PJ, rapide MJ, lent PJ, lent MJ, fin de round (p. 46)', () => {
  assert.deepEqual([...PHASES], ['rapide-pj', 'rapide-mj', 'lent-pj', 'lent-mj', 'fin-de-round']);
  assert.ok(Object.isFrozen(PHASES));
});

test('un nouveau round commence aux tours rapides des PJ, sans personne qui ait joué', () => {
  const e = nouveauRound(tous);
  assert.equal(e.numero, 1);
  assert.equal(e.phase, 'rapide-pj');
  assert.deepEqual(participantsAttendus(e, tous), ['pj1', 'pj2']);
});

test('phaseSuivante enchaîne les phases puis rend null après la fin de round', () => {
  let e = nouveauRound(tous);
  const vues = [e.phase];
  while ((e = phaseSuivante(e))) vues.push(e.phase);
  assert.deepEqual(vues, ['rapide-pj', 'rapide-mj', 'lent-pj', 'lent-mj', 'fin-de-round']);
});

test('les PJ jouent dans les phases PJ, les créatures du MJ dans les phases MJ (p. 46)', () => {
  const e = nouveauRound(tous);
  assert.equal(peutChoisir(e, pj1, 'rapide').ok, true);
  const r = peutChoisir(e, gob, 'rapide');
  assert.equal(r.ok, false);
  assert.equal(r.raison, 'pas-sa-phase');
  assert.equal(peutChoisir(e, pj1, 'lent').raison, 'pas-sa-phase', 'pas de tour lent pendant les tours rapides');
  const mj = phaseSuivante(e);
  assert.deepEqual(participantsAttendus(mj, tous), ['gob']);
  assert.equal(peutChoisir(mj, gob, 'rapide').ok, true);
});

test('un seul tour par round : qui a joué en rapide ne joue pas en lent (p. 46)', () => {
  let e = nouveauRound(tous);
  const r = choisirTour(e, pj1, 'rapide');
  assert.equal(r.ok, true);
  e = r.etat;
  assert.deepEqual(participantsAttendus(e, tous), ['pj2']);
  e = phaseSuivante(phaseSuivante(e));
  assert.equal(e.phase, 'lent-pj');
  assert.equal(peutChoisir(e, pj1, 'lent').raison, 'deja-joue');
  assert.deepEqual(participantsAttendus(e, tous), ['pj2']);
  assert.equal(choisirTour(e, pj1, 'lent').ok, false);
});

test('choisirTour ne modifie pas l’état reçu (moteur pur)', () => {
  const e = nouveauRound(tous);
  const avant = JSON.stringify(e);
  choisirTour(e, pj1, 'rapide');
  assert.equal(JSON.stringify(e), avant);
});

test('ralenti : tours lents seulement (p. 42)', () => {
  const lent = { id: 'pj3', camp: 'pj', afflictions: ['ralenti'] };
  const e = nouveauRound([lent]);
  assert.equal(peutChoisir(e, lent, 'rapide').raison, 'ralenti');
  assert.deepEqual(participantsAttendus(e, [lent]), [], 'rien à attendre de lui en phase rapide');
  const l = phaseSuivante(phaseSuivante(e));
  assert.equal(peutChoisir(l, lent, 'lent').ok, true);
});

test('surpris : ne joue pas au premier round, joue au second (p. 46, p. 42)', () => {
  const e1 = nouveauRound(tous, { surpris: ['gob'] });
  const m = phaseSuivante(e1);
  assert.equal(peutChoisir(m, gob, 'rapide').raison, 'surpris');
  assert.deepEqual(participantsAttendus(m, tous), []);
  const e2 = nouveauRound(tous, { numero: 2, surpris: ['gob'] });
  assert.equal(peutChoisir(phaseSuivante(e2), gob, 'rapide').ok, true, 'surpris jusqu’à la fin du premier round seulement');
});

test('contraint : ne choisit pas son tour, son contrôleur le fait jouer à son tour rapide (p. 41)', () => {
  const c = { id: 'pj4', camp: 'pj', afflictions: ['contraint'] };
  const e = nouveauRound([c]);
  assert.equal(peutChoisir(e, c, 'rapide').raison, 'contraint');
});

test('incapable d’agir et de se déplacer (inconscient, stupéfait…) : pas de tour à attendre', () => {
  const ko = { id: 'pj5', camp: 'pj', afflictions: ['inconscient'] };
  const e = nouveauRound([ko, pj1]);
  assert.equal(peutChoisir(e, ko, 'rapide').raison, 'incapable');
  assert.deepEqual(participantsAttendus(e, [ko, pj1]), ['pj1']);
});

test('Deux têtes : un tour rapide et un tour lent dans le même round (p. 218)', () => {
  const amph = { id: 'amph', camp: 'mj', deuxTetes: true };
  let e = phaseSuivante(nouveauRound([amph]));
  e = choisirTour(e, amph, 'rapide').etat;
  e = phaseSuivante(phaseSuivante(e));
  assert.equal(e.phase, 'lent-mj');
  assert.equal(peutChoisir(e, amph, 'lent').ok, true);
  e = choisirTour(e, amph, 'lent').etat;
  assert.equal(peutChoisir(e, amph, 'lent').raison, 'deja-joue');
});

test('une action déclenchée par round, deux avec Deux têtes ; remise à zéro au round suivant (p. 49, p. 218)', () => {
  let e = nouveauRound(tous);
  const r1 = utiliserDeclenchee(e, gob);
  assert.equal(r1.ok, true);
  e = r1.etat;
  assert.equal(utiliserDeclenchee(e, gob).raison, 'deja-utilisee');
  const amph = { id: 'amph', camp: 'mj', deuxTetes: true };
  let f = nouveauRound([amph]);
  f = utiliserDeclenchee(f, amph).etat;
  assert.equal(utiliserDeclenchee(f, amph).ok, true);
  f = utiliserDeclenchee(f, amph).etat;
  assert.equal(utiliserDeclenchee(f, amph).ok, false);
  const suivant = nouveauRound(tous, { numero: 2 });
  assert.equal(utiliserDeclenchee(suivant, gob).ok, true);
});

test('action déclenchée refusée à qui ne peut pas agir (p. 41-42)', () => {
  const sonne = { id: 'g2', camp: 'mj', afflictions: ['etourdi'] };
  assert.equal(utiliserDeclenchee(nouveauRound([sonne]), sonne).raison, 'incapable');
});

test('Adversaire épique : 1d3 + 1 actions, tirées en fin de round pour le round suivant (p. 247)', () => {
  assert.equal(tirerActionsEpiques(1), 2);
  assert.equal(tirerActionsEpiques(3), 4);
  assert.throws(() => tirerActionsEpiques(4), RangeError);
});

test('Adversaire épique : ses actions se jouent dans n’importe quelle phase, avant les PJ compris, sans tour à choisir (p. 247)', () => {
  const megere = { id: 'meg', camp: 'mj', adversaireEpique: true };
  let e = nouveauRound([pj1, megere], { actionsEpiques: { meg: 3 } });
  assert.equal(e.phase, 'rapide-pj');
  assert.equal(peutChoisir(e, megere, 'rapide').raison, 'adversaire-epique');
  assert.deepEqual(participantsAttendus(e, [pj1, megere]), ['pj1'], 'le MJ n’est pas attendu pour elle');
  const r = utiliserActionEpique(e, megere);
  assert.equal(r.ok, true);
  assert.equal(r.restantes, 2);
  e = utiliserActionEpique(utiliserActionEpique(r.etat, megere).etat, megere).etat;
  const fin = utiliserActionEpique(e, megere);
  assert.equal(fin.ok, false);
  assert.equal(fin.raison, 'plus-d-action');
});

test('Adversaire épique incapable d’agir (étourdi…) : ses actions attendent', () => {
  const meg = { id: 'meg', camp: 'mj', adversaireEpique: true, afflictions: ['etourdi'] };
  const r = utiliserActionEpique(nouveauRound([meg], { actionsEpiques: { meg: 2 } }), meg);
  assert.equal(r.ok, false);
  assert.equal(r.raison, 'incapable');
  assert.equal(r.restantes, 2);
});

test('Adversaire épique sans tirage pour ce round : il joue un tour normal', () => {
  const megere = { id: 'meg', camp: 'mj', adversaireEpique: true };
  const e = phaseSuivante(nouveauRound([megere]));
  assert.equal(peutChoisir(e, megere, 'rapide').ok, true);
});

test('surpris au premier round : ni action déclenchée ni action épique (p. 42) ; épique refusé en fin de round', () => {
  const meg = { id: 'meg', camp: 'mj', adversaireEpique: true };
  const e = nouveauRound([gob, meg], { surpris: ['gob', 'meg'], actionsEpiques: { meg: 2 } });
  assert.equal(utiliserDeclenchee(e, gob).raison, 'surpris');
  assert.equal(utiliserActionEpique(e, meg).raison, 'surpris');
  const f = nouveauRound([meg], { numero: 2, actionsEpiques: { meg: 2 } });
  let fin = f; while (fin.phase !== 'fin-de-round') fin = phaseSuivante(fin);
  assert.equal(utiliserActionEpique(fin, meg).raison, 'pas-sa-phase');
});

test('entrées mal formées : actions épiques non entières ignorées ou lues, participants sans id ignorés, numéro invalide = 1', () => {
  const meg = { id: 'meg', camp: 'mj', adversaireEpique: true };
  assert.equal(utiliserActionEpique(nouveauRound([meg], { actionsEpiques: { meg: NaN } }), meg).ok, false);
  assert.equal(utiliserActionEpique(nouveauRound([meg], { actionsEpiques: { meg: '3' } }), meg).restantes, 2);
  assert.equal(utiliserActionEpique(nouveauRound([meg], { actionsEpiques: { meg: 1.5 } }), meg).ok, false);
  assert.deepEqual(participantsAttendus(nouveauRound([pj1]), [null, { camp: 'pj' }, pj1]), ['pj1']);
  assert.equal(nouveauRound([], { numero: -2 }).numero, 1);
  assert.equal(finEffet({ debutRound: 1, duree: { type: 'rounds', n: -1 } }), null);
  assert.equal(effetExpire(null, 3), false);
  assert.deepEqual(ordreFinDeRound([null, { id: 'a', camp: 'mj' }]).map(x => x.id), ['a']);
});

// --- Durées (p. 46, p. 113 ; arbitrage du MJ du 04/12 : 1 min = 6 rounds) --------------------

test('six rounds par minute (round de 10 s, p. 31, p. 46)', () => {
  assert.equal(ROUNDS_PAR_MINUTE, 6);
});

test('« fin du round » finit à la fin du round de lancement ; « 1 round » à la fin du suivant (p. 46, p. 113)', () => {
  assert.equal(finEffet({ debutRound: 3, duree: { type: 'fin-du-round' } }), 3);
  assert.equal(finEffet({ debutRound: 3, duree: { type: 'rounds', n: 1 } }), 4);
  assert.equal(finEffet({ debutRound: 3, duree: { type: 'rounds', n: 4 } }), 7);
  assert.equal(finEffet({ debutRound: 1, duree: { type: 'minutes', n: 1 } }), 7);
  assert.equal(finEffet({ debutRound: 2, duree: { type: 'permanent' } }), null, 'sans fin en rounds');
});

test('effetExpire : vrai à la fin du round où il prend fin, et après', () => {
  const e = { debutRound: 3, duree: { type: 'rounds', n: 1 } };
  assert.equal(effetExpire(e, 3), false);
  assert.equal(effetExpire(e, 4), true);
  assert.equal(effetExpire(e, 5), true);
  assert.equal(effetExpire({ debutRound: 1, duree: { type: 'permanent' } }, 99), false);
});

test('fin de round : les effets des PJ d’abord, puis ceux du MJ, ordre conservé dans chaque camp (p. 46)', () => {
  const effets = [{ id: 'a', camp: 'mj' }, { id: 'b', camp: 'pj' }, { id: 'c', camp: 'mj' }, { id: 'd', camp: 'pj' }];
  assert.deepEqual(ordreFinDeRound(effets).map(x => x.id), ['b', 'd', 'a', 'c']);
  assert.deepEqual(ordreFinDeRound(undefined), []);
});

test('module pur : seul import permis, ./regles.js', () => {
  const src = readFileSync(new URL('../../../ombre/tour.js', import.meta.url), 'utf8');
  const imports = [...src.matchAll(/^\s*import\s[^;]*?from\s+['"]([^'"]+)['"]/gm)].map(m => m[1]);
  for (const i of imports) assert.equal(i, './regles.js');
  assert.equal(/Math\.random|document\.|window\./.test(src), false);
});
