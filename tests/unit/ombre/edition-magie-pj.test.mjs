// Lot 05. Fiches de PJ synthétiques, soldes réels du moteur, aller-retour du format v1.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { preparerMagiePJ } from '../../../ombre/magie-pj.js';
import { SORTS } from '../../../ombre/donnees/sorts.js';
import { ASCENDANCES_LDB } from '../../../ombre/donnees/ascendances-ldb.js';
import { creerReserve, ajouterProfil, modifierProfil } from '../../../ombre/profils.js';
import { reconstruireReserve } from '../../../ombre/seance.js';
import { composerRencontre, reporterSurReserve } from '../../../ombre/rencontre.js';
import { choixSorts } from '../../../ombre/references-sorts.js';

const a = 'air-brise', b = 'sec-feerie-disparition', c = 'feu-projectile-de-feu';
const ascendance = ASCENDANCES_LDB.find(x => x.niveau4?.alternative === 'sort');
const base = { nom: 'Alba', id: 'alba', kind: 'PJ', sante: 12, corruption: 3 };
const fiche = { ...base, magie: { puissance: 1, sorts: [{ id: a, rang: 0 }, { id: b, rang: 1 }] },
  suivi: { degats: 2, corruption: 4, reserveSorts: { [a]: 0, [b]: 1, 'ancienne-cle': 3 } } };
const reserve = pj => ajouterProfil(creerReserve(), pj);
const relire = r => reconstruireReserve(JSON.parse(JSON.stringify(r)));
const editer = (pj, saisie) => {
  const avant = structuredClone({ pj, saisie });
  const { erreurs, changements, bilan } = preparerMagiePJ(pj, saisie, SORTS);
  assert.deepEqual({ pj, saisie }, avant);
  assert.deepEqual(erreurs, []);
  const r = pj ? modifierProfil(reserve(pj), pj.id, changements) : reserve({ ...base, ...changements });
  assert.deepEqual(relire(r), r);
  return { pj: r.profils[0], bilan: bilan.join(' ') };
};

test('une transcription ne paie rien et le lien de niveau 4 survit à la lecture v1 et à une retouche', () => {
  const saisie = { puissance: 0, ids: [a], niveau: 4, ascendance, ascendanceSort: true, ascendanceSortId: a };
  const { pj } = editer(null, saisie);
  assert.equal(pj.ascendanceSortId, a);
  assert.equal(pj.corruption, 3);
  assert.equal(pj.suivi, null);
  const renomme = modifierProfil(reserve(pj), pj.id, { nom: 'Alba II' }).profils[0];
  assert.equal(renomme.ascendanceSortId, a);
  const retour = editer(renomme, { ...saisie, ascendanceSort: false }).pj;
  assert.equal(retour.ascendanceSort, false);
  assert.equal(retour.ascendanceSortId ?? null, null);
});

test('puissance et liste modifiées : zéro, ordre, solde plafonné, suivi et bilan', () => {
  const { pj, bilan } = editer(fiche, { puissance: 3, ids: [b, c, a] });
  assert.deepEqual(pj.suivi.reserveSorts, { [b]: 1, [c]: 4, [a]: 0 });
  assert.equal(pj.suivi.degats, 2);
  assert.equal(pj.suivi.corruption, 4);
  assert.equal(pj.suivi.sortsRetires['ancienne-cle'], 3);
  assert.match(bilan, /Puissance.*1.*3/i);
  assert.match(bilan, /Projectile de feu/i);
  const baisse = editer(pj, { puissance: 0, ids: [c, a] }).pj;
  assert.deepEqual(baisse.suivi.reserveSorts, { [a]: 0, [c]: 1 });
  assert.equal(baisse.suivi.sortsRetires[b], 1);
  assert.equal(baisse.suivi.sortsRetires['ancienne-cle'], 3);
});

test('retirer puis remettre avant repos ne rend pas les utilisations dépensées', () => {
  const { pj } = editer(fiche, { puissance: 1, ids: [b] });
  assert.deepEqual(pj.suivi.reserveSorts, { [b]: 1 });
  assert.equal(pj.suivi.sortsRetires[a], 0);
  const reprise = editer(pj, { puissance: 1, ids: [a, b] }).pj;
  assert.deepEqual(reprise.suivi.reserveSorts, { [b]: 1, [a]: 0 });
  assert.equal(Object.hasOwn(reprise.suivi.sortsRetires, a), false);
  const vide = editer(reprise, { puissance: '', ids: [] }).pj;
  assert.equal(vide.magie, null);
  assert.equal(vide.suivi.sortsRetires[a], 0);
  assert.equal(vide.suivi.sortsRetires[b], 1);
});

test('une hausse de Puissance sans suivi conserve les plafonds antérieurs, dont zéro explicite', () => {
  const ancien = { ...base, magie: { puissance: 1, sorts: [{ id: a, rang: 0, nom: 'Brise' }, { id: b, rang: 1, utilisations: 0 }] } };
  const { pj } = editer(ancien, { puissance: 5, ids: [a, b] });
  assert.deepEqual(pj.suivi.reserveSorts, { [a]: 2, [b]: 0 });
  assert.equal(pj.magie.sorts[0].nom, 'Brise');
});

test('ancienne fiche incomplète et choix à compléter conservés hors transcription', () => {
  const r = reserve({ ...base, ascendanceSort: true, magie: { sorts: [{ id: a }] } });
  const pj = relire(modifierProfil(r, base.id, { nom: 'Alba II' })).profils[0];
  assert.deepEqual(pj.magie, r.profils[0].magie);
  assert.equal(pj.ascendanceSort, true);
  assert.equal(pj.ascendanceSortId ?? null, null);
  const { bilan } = editer(pj, { puissance: 1, ids: [a] });
  assert.match(bilan, /initial|incompl|inconnu|indétermin/i);
});

test('refus atomique si engagé, solde invalide ou transcription invalide', () => {
  for (const [ancien, engage, puissance] of [[fiche, true, 1], [{ ...fiche, suivi: { reserveSorts: { [a]: -1 } } }, false, 1], [fiche, false, 11]]) {
    const avant = structuredClone(ancien);
    const r = preparerMagiePJ(ancien, { puissance, ids: [a] }, SORTS, engage);
    assert.ok(r.erreurs.length);
    assert.equal(r.changements, null);
    assert.deepEqual(r.bilan, []);
    assert.deepEqual(ancien, avant);
  }
});

test('une clôture intermédiaire ne perd aucun ancien solde, même après retrait de toute magie', () => {
  for (const saisie of [{ puissance: 1, ids: [b] }, { puissance: '', ids: [] }]) {
    const r = reserve(editer(fiche, saisie).pj);
    const combat = composerRencontre(r, [base.id]);
    assert.deepEqual(choixSorts(combat.participants[0]).map(s => s.id), saisie.ids);
    const fin = relire(reporterSurReserve(r, combat)).profils[0];
    assert.equal(fin.suivi.sortsRetires[a], 0);
    assert.equal(fin.suivi.sortsRetires['ancienne-cle'], 3);
    const retour = editer(fin, { puissance: 1, ids: [a, b] }).pj;
    assert.equal(retour.suivi.reserveSorts[a], 0);
  }
});

test('un PJ incomplet entre en jeu sans gain ni lancement infondé', () => {
  for (const [magie, reserveSorts] of [
    [{ sorts: [{ id: a, rang: 0 }] }, null],
    [{ puissance: 1, sorts: [{ id: a }] }, null],
    [{ puissance: 1, sorts: [{ id: a, rang: 1 }] }, { [a]: 1 }],
    [{ puissance: 1, sorts: [{ id: b, rang: 1 }] }, { [a]: 1, [b]: 0 }],
    [{ puissance: 1, sorts: [{ id: a, rang: 0 }] }, {}]
  ]) {
    const r = reserve({ ...base, magie, suivi: { reserveSorts } });
    const avant = structuredClone(r);
    const p = composerRencontre(r, [base.id]).participants[0];
    const choix = choixSorts(p);
    assert.ok(choix.some(s => s.id === a && s.motif), JSON.stringify(choix));
    assert.deepEqual(r, avant);
  }
  const r = reserve({ ...base, suivi: { reserveSorts: { [c]: 0 } } });
  assert.deepEqual(reporterSurReserve(r, composerRencontre(r, [base.id])).profils[0].suivi.reserveSorts, { [c]: 0 });
});

test('un sort retiré à haute Puissance revient au plafond courant, jamais au-delà', () => {
  const sansA = { ...base, magie: { puissance: 0, sorts: [] },
    suivi: { sortsRetires: { [a]: 4 } } };
  const retour = editer(sansA, { puissance: 0, ids: [a] }).pj;
  assert.equal(retour.suivi.reserveSorts[a], 1);
  assert.equal(composerRencontre(reserve(retour), [base.id]).participants[0].reserveSorts[a], 1);
  const initial = { ...base, magie: { puissance: 3, sorts: [{ id: a, rang: 0, utilisations: 4 }] } };
  const baisse = editer(initial, { puissance: 0, ids: [a] }).pj;
  assert.equal(composerRencontre(reserve(baisse), [base.id]).participants[0].reserveSorts[a], 1);
});

test('la copie du suivi conserve les clés particulières comme données propres', () => {
  const ancien = { ...fiche, suivi: { reserveSorts: JSON.parse('{"air-brise":0,"__proto__":4}') } };
  const { pj } = editer(ancien, { puissance: 1, ids: [a] });
  assert.equal(Object.hasOwn(pj.suivi.sortsRetires, '__proto__'), true);
  assert.equal(pj.suivi.sortsRetires['__proto__'], 4);
});

test('hausse de Puissance après clôture : aucun champ supplémentaire dans le suivi', () => {
  const suivi = { degats: 1, reserveSorts: { [a]: 0, [b]: 1 } };
  const { pj } = editer({ ...fiche, suivi }, { puissance: 2, ids: [a, b] });
  assert.deepEqual(pj.suivi, suivi);
});
