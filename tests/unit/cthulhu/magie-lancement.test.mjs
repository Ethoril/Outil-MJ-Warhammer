// Cthulhu 7e, lot 5a : CA3 (lancerSort catalogue & libre, coûts PM/SAN/POU, SAN -> folie, 0 SAN permis, tour occupé),
// CA4 (premier lancement PJ, maîtrise persistante, échec paie coût, redoublement × 1D6 + table 1D8, PNJ jamais de test, Chance),
// CA5 (temps instantané DEX+50 / 1 round / n rounds incantation, interruption blessé/abattu),
// CA6 (POU contre POU, 4 choix égalité, écart ≥ 100 sans jet y compris testOppose libre, rappel gain POU),
// CA9 (effets carte automatiques Lancer/Rater un sort, boutons manuels gardés, contrat v3).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as R from '../../../cthulhu/rencontre.js';
import { ajouterProfil, trouverProfil } from '../../../cthulhu/profils.js';
import { reserveDeDepart } from '../../../cthulhu/donnees-depart.js';
import { creerLiaisonCarte } from '../../../cthulhu/projection-carte.js';
import { montrablesDe } from '../../../cthulhu/effets-carte.js';
import { validerMessage } from '../../fixtures/liaison-carte-exemples.mjs';

const carac = (POU = 60, CON = 60, TAI = 60, DEX = 60, INT = 70) => ({ FOR: 55, CON, TAI, DEX, APP: 60, INT, POU, EDU: 65 });
const COMPS = { 'Corps à corps': 50, 'Armes de poing': 60, Esquive: 45 };

let RESERVE = reserveDeDepart();
for (const p of [
  { id: 'hale', nom: 'Margaret Hale', kind: 'PJ', carac: carac(60, 60, 60, 50, 70), chance: 70, competences: COMPS, armeMelee: 'couteau-grand', armeTir: 'revolver-38' },
  { id: 'arthur', nom: 'Arthur', kind: 'PJ', carac: carac(60, 60, 60, 70, 70), chance: 50, competences: COMPS, armeMelee: 'poing' },
  { id: 'bruno', nom: 'Bruno', kind: 'PNJ', camp: 'ennemi', carac: carac(60, 60, 60, 60, 50), competences: COMPS, armeMelee: 'couteau-grand', armeTir: 'revolver-32' },
  { id: 'entite', nom: 'Entité Ancienne', kind: 'CREATURE', camp: 'ennemi', carac: carac(170, 100, 100, 65, 80), competences: { 'Corps à corps': 60, Esquive: 30 }, armeMelee: 'poing' }
]) RESERVE = ajouterProfil(RESERVE, p);

const des = (d100 = [], lancers = []) => {
  const j = [...d100], l = [...lancers], appels = [];
  return {
    appels,
    d100(net, pour) {
      if (!j.length) throw new RangeError(`d100 manquant (net=${net}, pour=${pour})`);
      const v = j.shift();
      appels.push(['d100', v, net ?? 0, pour ?? null]);
      return { jet: v, candidats: [v] };
    },
    lancer(e, pour) {
      if (/^[+-]?\d+$/.test(String(e).trim())) return Number(e);
      if (!l.length) throw new RangeError(`lancer manquant (${e}, pour=${pour})`);
      const v = l.shift();
      appels.push(['lancer', String(e), v, pour ?? null]);
      return v;
    },
    restants: () => ({ d100: j.length, lancer: l.length })
  };
};

const scene = (ids = ['hale', 'bruno'], patch = {}) => {
  const s = R.commencerRound(R.composerRencontre(RESERVE, ids));
  return { ...s, participants: s.participants.map(p => ({ ...p, ...patch[p.id] })) };
};
const texte = s => s.journal.map(j => j.texte).join('\n');

function envois(avant, action) {
  let etat = avant;
  const sent = [];
  const carte = creerLiaisonCarte({
    channel: { postMessage: m => sent.push(structuredClone(m)), onmessage: null },
    getEtat: () => ({ reserve: RESERVE, rencontre: etat }), now: () => 0, setTimer: () => 0, clearTimer: () => {}
  });
  carte.onMessage({ v: 3, type: 'map.hello', seq: 1, at: 0, from: 'map', payload: {} });
  carte.refresh();
  sent.length = 0;
  const apres = action(avant);
  etat = apres;
  carte.apresAction(avant, apres);
  carte.refresh();
  for (const m of sent) assert.deepEqual(validerMessage(m), [], m.type);
  return { apres, fx: sent.filter(m => m.type.startsWith('fx.') && m.type !== 'fx.wound').map(m => [m.type, m.payload]) };
}

// --- CA3 : lancerSort (catalogue et sort libre, coûts, SAN -> folie, 0 SAN permis, occupe le tour) --------------------

test('CA3 · sort libre du MJ : coûts PM/SAN/POU, SAN >= 5 passe par le chemin normal (INT -> folie), occupe l’action du tour', () => {
  let s = scene(['hale', 'bruno'], { hale: { sortsMaitrises: ['rayon-noir'] } });
  const d = des([20, 30, 80], [6]); // SAN 1D6 = 6 (>= 5) -> INT 20 réussi -> folie temporaire ; POU vs POU : 30 vs 80
  s = R.lancerSort(s, {
    lanceurId: 'hale', cibleId: 'bruno',
    sortLibre: { id: 'rayon-noir', nom: 'Rayon Noir', coutPM: '4', coutSAN: '1D6', coutPOU: '2', tempsRounds: 0, opposition: true, degats: '1D8' }
  }, d);
  const h = R.participant(s, 'hale');
  assert.equal(h.pm, 12 - 4);
  assert.equal(h.san, 60 - 6);
  assert.equal(h.folie, 'temporaire', 'perte de SAN >= 5 + INT réussi -> folie temporaire (Gardien p. 140 et 165)');
  assert.equal(h.carac.POU, 58, 'coût permanent de 2 POU déduit');
  assert.equal(h.pmMax, 11, 'pmMax recalculé sur le nouveau POU (58 ÷ 5 = 11)');
  assert.equal(h.attaquesRound, 1, 'occupe l’action du tour comme une attaque');
  s = R.resoudreEnAttente(s, des([], [5])); // 1D8 = 5 dégâts
  assert.equal(R.participant(s, 'bruno').pv, 12 - 5);
});

test('CA3 · SAN à 0 n’empêche pas de lancer un sort (Gardien p. 164)', () => {
  let s = scene(['hale', 'bruno'], { hale: { san: 0, folie: 'permanente', sortsMaitrises: ['fletrissement'] } });
  s = R.lancerSort(s, { lanceurId: 'hale', sortId: 'fletrissement', cibleId: 'bruno', pmInvestis: 4 }, des([20, 80]));
  s = R.resoudreEnAttente(s, des());
  assert.equal(R.participant(s, 'hale').san, 0);
  assert.equal(R.participant(s, 'hale').pm, 12 - 4);
  assert.equal(R.participant(s, 'bruno').pv, 12 - 4);
});

// --- CA4 : Premier lancement (PJ seulement), maîtrise, échec, redoublement × 1D6 + 1D8, Chance -------------------------

test('CA4 · PJ premier lancement réussi : test majeur de POU, maîtrise conservée au report sur la réserve ; ensuite plus de test', () => {
  let s = scene(['hale', 'bruno']);
  // Hale POU 60 -> test majeur = 30. Jet 25 réussit. Flétrissement 4 PM / 2 SAN.
  s = R.lancerSort(s, { lanceurId: 'hale', sortId: 'fletrissement', cibleId: 'bruno', pmInvestis: 4 }, des([25]));
  assert.equal(s.enAttente.type, 'sort');
  assert.equal(s.enAttente.phase, 'premier-lancement');
  assert.equal(s.enAttente.test.reussi, true);
  // Résolution du 1er lancement : maîtrise enregistrée + opposition POU vs POU (20 vs 80 -> Hale gagne)
  s = R.resoudreEnAttente(s, des([20, 80]));
  assert.equal(R.estSortMaitrise(R.participant(s, 'hale'), 'fletrissement'), true);
  s = R.resoudreEnAttente(s, des());
  assert.equal(R.participant(s, 'bruno').pv, 12 - 4);

  // Report sur la réserve puis nouvelle rencontre : plus aucun test majeur de POU !
  const r2 = R.reporterSurReserve(RESERVE, s);
  assert.ok(trouverProfil(r2, 'hale').suivi.sortsMaitrises.includes('fletrissement'));
  let s2 = R.commencerRound(R.composerRencontre(r2, ['hale', 'bruno']));
  assert.equal(R.estSortMaitrise(R.participant(s2, 'hale'), 'fletrissement'), true);
  // Seulement 2 d100 (opposition POU vs POU), pas de test majeur !
  const d2 = des([20, 80]);
  s2 = R.lancerSort(s2, { lanceurId: 'hale', sortId: 'fletrissement', cibleId: 'bruno', pmInvestis: 2 }, d2);
  assert.equal(s2.enAttente.phase, 'effet');
  assert.deepEqual(d2.restants(), { d100: 0, lancer: 0 });
});

test('CA4 · PNJ et créatures ne font jamais de test de premier lancement', () => {
  let s = scene(['bruno', 'hale']);
  const d = des([20, 80]); // uniquement POU vs POU
  s = R.lancerSort(s, { lanceurId: 'bruno', sortId: 'fletrissement', cibleId: 'hale', pmInvestis: 4 }, d);
  assert.equal(s.enAttente.phase, 'effet');
  assert.deepEqual(d.restants(), { d100: 0, lancer: 0 });
});

test('CA4 · premier lancement raté : coût payé, rien ne se passe ; Chance autorisée sur 1er jet (hors maladresse) mais interdite au redoublement', () => {
  // 1) Échec 35 sur seuil majeur 30 : Chance peut acheter 5 points -> réussit !
  let s = scene(['hale', 'bruno']);
  s = R.lancerSort(s, { lanceurId: 'hale', sortId: 'fletrissement', cibleId: 'bruno', pmInvestis: 4 }, des([35]));
  assert.equal(R.participant(s, 'hale').pm, 8, 'coût payé même en cas d’échec (Gardien p. 164-165)');
  assert.equal(R.coutChance(s, 'incantation', 'majeure'), 5);
  const avecChance = R.depenserChanceEnAttente(s, { role: 'incantation', niveauVise: 'majeure' });
  assert.equal(R.participant(avecChance, 'hale').chance, 65);
  assert.equal(avecChance.enAttente.test.reussi, true);

  // 2) Sans Chance : résolu en échec -> rien ne se passe, sort noté pour redoublement
  const rate = R.resoudreEnAttente(s, des());
  assert.equal(R.participant(rate, 'bruno').pv, 12, 'rien ne se passe');
  assert.equal(R.estSortMaitrise(R.participant(rate, 'hale'), 'fletrissement'), false);
  assert.equal(R.sortsEnAttenteRedoublement(rate, 'hale').length, 1);

  // 3) Redoublement raté (exemple de Matthew p. 165) : repayé, puis coût × 1D6 (un seul dé) + table 1D8 (commutable / ligne au choix), sort part ET maîtrisé !
  // Hale a 8 PM, redouble 4 PM -> 4 PM restants ; jet redoublé 55 échoue (> 30).
  let push = R.redoublerSort(rate, { lanceurId: 'hale', sortId: 'fletrissement' }, des([55]));
  assert.equal(R.participant(push, 'hale').pm, 4, 'coût repayé au redoublement');
  assert.equal(push.enAttente.type, 'sort-redoublement-rate');
  // Chance interdite sur un test redoublé (p. 87) !
  assert.equal(R.coutChance(push, 'incantation', 'majeure'), null);
  // Le MJ peut changer de table (table 2) ou choisir la ligne directement (ligne 3)
  push = R.choisirEnAttente(push, { table: 2, ligne: 3 });
  assert.equal(push.enAttente.table, 2);
  assert.equal(push.enAttente.ligne, 3);
  // Résolution : 1D6 = 3 -> 4 × 3 = 12 PM (4 PM pris, 8 PV de débordement sur 12 PV max -> blessure grave -> CON 30 réussit !),
  // SAN : 2 × 3 = 6 SAN (>= 5 -> INT 90 rate -> pas de folie). Pas de 1D8 puisque ligne 3 choisie !
  // Puis le sort fonctionne (opposition POU vs POU : 20 vs 80 -> Hale gagne) !
  const dPush = des([30, 90, 20, 80], [3]);
  push = R.resoudreEnAttente(push, dPush);
  assert.equal(R.participant(push, 'hale').pm, 0);
  assert.equal(R.participant(push, 'hale').pv, 12 - 8, '8 PV de débordement PM → PV');
  assert.equal(R.participant(push, 'hale').blessureGrave, true);
  assert.equal(R.participant(push, 'hale').san, 60 - 2 - 2 - 6, 'SAN payée 1ère fois + redoublement + × 3');
  assert.equal(R.estSortMaitrise(R.participant(push, 'hale'), 'fletrissement'), true, 'maîtrisé même après redoublement raté (p. 164)');
  assert.match(texte(push), /Des seaux de sang tombent du ciel/, 'effet collatéral Table 2 ligne 3 écrit au journal');
  // Le sort part effectivement !
  assert.equal(push.enAttente.type, 'sort');
  assert.equal(push.enAttente.phase, 'effet');
  push = R.resoudreEnAttente(push, des());
  assert.equal(R.participant(push, 'bruno').pv, 12 - 4);
});

// --- CA5 : Temps d'incantation (instantané DEX+50, 1 round, n rounds, interruption) -----------------------------------

test('CA5 · temps instantané (DEX + 50), sort long (incantation en cours jusqu’au round n, coût payé une fois) et interruption', () => {
  // DEX + 50 pour sort instantané prêt : Hale (DEX 50 + 50 = 100) passe avant Bruno (DEX 60)
  let s = R.composerRencontre(RESERVE, ['hale', 'bruno']);
  s = R.basculerSortPret(s, 'hale');
  s = R.commencerRound(s);
  assert.equal(R.acteurCourant(s).id, 'hale', 'Hale agit au rang DEX 50 + 50 = 100 avant Bruno (60)');

  // Sort long : Immunisation (5 rounds, coût payé une fois) par Bruno (PNJ)
  s = R.passerTour(s); // tour de Bruno (round 1)
  s = R.lancerSort(s, { lanceurId: 'bruno', sortId: 'immunisation', pmInvestis: 2 }, des([], []));
  assert.equal(R.participant(s, 'bruno').pm, 12 - 2, 'coût payé une seule fois au lancement');
  assert.equal(R.participant(s, 'bruno').incantation.roundFin, 5, '5 rounds : aboutit au round 5 (p. 227)');
  assert.equal(s.enAttente, null);

  // Round 2 : Hale blesse Bruno pendant son incantation -> question au MJ « interrompu / continue » (p. 165)
  s = R.passerTour(s); // round 2, tour de Hale
  s = R.tirer(s, { tireurId: 'hale', cibleId: 'bruno', distance: 10 }, des([20]));
  s = R.resoudreEnAttente(s, des([], [3])); // 3 dégâts -> Bruno blessé pendant incantation !
  assert.equal(R.interruptionsEnAttente(s).length, 1);
  assert.equal(R.interruptionsEnAttente(s)[0].id, 'bruno');
  // Si le MJ décide « continue », l'incantation se poursuit jusqu'au round 5 !
  s = R.deciderInterruption(s, { id: 'bruno', interrompre: false });
  assert.equal(R.interruptionsEnAttente(s).length, 0);
  assert.ok(R.participant(s, 'bruno').incantation);
  // Avancer jusqu'au tour de Bruno du round 5
  while (!(s.round === 5 && R.acteurCourant(s)?.id === 'bruno')) s = R.passerTour(s);
  assert.equal(R.participant(s, 'bruno').incantation, undefined, 'incantation terminée');
  assert.equal(s.enAttente?.type, 'sort');
  assert.equal(s.enAttente?.phase, 'effet');
  s = R.resoudreEnAttente(s, des([], [8])); // 2D6 = 8 points d'armure Immunisation
  assert.equal(R.participant(s, 'bruno').immunisation.points, 8);
  assert.equal(R.participant(s, 'bruno').pm, 10, 'coût payé une seule fois, pas repayé au round 5');

  // Si le MJ décide « interrompu », l'incantation s'arrête et le coût reste payé
  let sInt = R.commencerRound(R.composerRencontre(RESERVE, ['bruno', 'hale'])); // Bruno DEX 60 > Hale 50
  sInt = R.lancerSort(sInt, { lanceurId: 'bruno', sortId: 'immunisation', pmInvestis: 3 }, des());
  sInt = R.passerTour(sInt); // Hale tire sur Bruno
  sInt = R.tirer(sInt, { tireurId: 'hale', cibleId: 'bruno', distance: 10 }, des([20]));
  sInt = R.resoudreEnAttente(sInt, des([], [2]));
  assert.equal(R.interruptionsEnAttente(sInt).length, 1);
  sInt = R.deciderInterruption(sInt, { id: 'bruno', interrompre: true });
  assert.equal(R.participant(sInt, 'bruno').incantation, undefined);
  assert.equal(R.participant(sInt, 'bruno').pm, 12 - 3, 'coût reste payé (Gardien p. 165)');
});

// --- CA6 : POU contre POU (4 choix égalité, écart >= 100 sans jet y compris testOppose libre, rappel gain POU) --------

test('CA6 · POU contre POU : écart >= 100 sans jet (sort et testOppose libre), 4 choix d’égalité parfaite, rappel gain de POU', () => {
  // 1) Écart >= 100 sans jet dans testOppose libre (POU 170 vs POU 60 -> 0 d100 !)
  let s = scene(['entite', 'hale']);
  const d0 = des();
  s = R.testOppose(s, { aId: 'entite', aCompetence: 'POU', bId: 'hale', bCompetence: 'POU' }, d0);
  assert.equal(s.dernierOppose.vainqueur, 'entite');
  assert.equal(s.dernierOppose.auto, true);
  assert.equal(d0.appels.length, 0, 'aucun jet de dé à 100+ d’écart (p. 227)');

  // 2) Écart >= 100 sans jet lors d’un sort : Entité (POU 170) lance Flétrissement sur Hale (POU 60)
  const dAuto = des();
  let sAuto = R.lancerSort(scene(['entite', 'hale']), { lanceurId: 'entite', sortId: 'fletrissement', cibleId: 'hale', pmInvestis: 3 }, dAuto);
  assert.equal(dAuto.appels.length, 0, 'aucun d100 jeté');
  assert.equal(sAuto.enAttente.phase, 'effet');
  sAuto = R.resoudreEnAttente(sAuto, des());
  assert.equal(R.participant(sAuto, 'hale').pv, 12 - 3);
  assert.match(texte(sAuto), /Gain de POU.*1D100.*96.*\+1D10/i, 'rappel gain de POU p. 166');

  // 3) Égalité parfaite (même niveau, même POU 60 vs 60) : 4 choix du MJ (a, b, deux, rien)
  let sEg = R.lancerSort(scene(['bruno', 'hale']), { lanceurId: 'bruno', sortId: 'fletrissement', cibleId: 'hale', pmInvestis: 3 }, des([40, 40]));
  assert.equal(sEg.enAttente.type, 'egalite-pou');
  const dec = R.decisionEgalite(sEg);
  assert.deepEqual(dec.issues.map(i => i.id), ['a', 'b', 'deux', 'rien']);

  // Choix « deux » : les deux sont affectés !
  let sDeux = R.trancherEgalite(sEg, { issue: 'deux' }, des());
  sDeux = R.resoudreEnAttente(sDeux, des());
  assert.equal(R.participant(sDeux, 'hale').pv, 12 - 3);
  assert.equal(R.participant(sDeux, 'bruno').pv, 12 - 3);

  // Choix « rien » : personne n'est affecté
  const sRien = R.trancherEgalite(sEg, { issue: 'rien' }, des());
  assert.equal(sRien.enAttente, null);
  assert.equal(R.participant(sRien, 'hale').pv, 12);
  assert.equal(R.participant(sRien, 'bruno').pv, 12);
});

// --- CA9 : Carte (Lancer un sort / Rater un sort partent tout seuls, boutons manuels gardés, contrat v3) --------------

test('CA9 · carte : « Lancer un sort » et « Rater un sort » partent tout seuls ; boutons manuels restent', () => {
  // Boutons manuels gardés
  const boutons = montrablesDe(R.participant(scene(), 'hale'), null);
  assert.ok(boutons.includes('Lancer un sort') && boutons.includes('Rater un sort'));

  // Sort réussi -> fx.spell cast mythos
  const pret = R.lancerSort(scene(['bruno', 'hale']), { lanceurId: 'bruno', sortId: 'fletrissement', cibleId: 'hale', pmInvestis: 3 }, des([20, 80]));
  const { fx: fxCast } = envois(pret, s => R.resoudreEnAttente(s, des()));
  assert.deepEqual(fxCast, [['fx.spell', { casterRef: 'p:bruno', outcome: 'cast', domain: 'mythos', targets: [{ ref: 'pj:hale' }] }]]);

  // Sort raté (opposition perdue) -> fx.spell failed mythos
  const rate = R.lancerSort(scene(['bruno', 'hale']), { lanceurId: 'bruno', sortId: 'fletrissement', cibleId: 'hale', pmInvestis: 3 }, des([80, 20]));
  const { fx: fxFail } = envois(rate, s => R.resoudreEnAttente(s, des()));
  assert.deepEqual(fxFail, [['fx.spell', { casterRef: 'p:bruno', outcome: 'failed', domain: 'mythos', targets: [{ ref: 'pj:hale' }] }]]);
});

test('CA4 · maladresse au premier lancement : ni Chance ni redoublement, effet carte Rater un sort ; redoublement réussi sans conséquence', () => {
  // Maladresse (seuil majeur 30 < 50 -> 96-100 = maladresse)
  const { apres: fum, fx: fxFum } = envois(scene(['hale', 'bruno']),
    s => R.lancerSort(s, { lanceurId: 'hale', sortId: 'fletrissement', cibleId: 'bruno', pmInvestis: 2 }, des([97])));
  assert.equal(fum.enAttente, null);
  assert.equal(R.sortsEnAttenteRedoublement(fum, 'hale').length, 0, 'pas de redoublement après maladresse (p. 79)');
  assert.deepEqual(fxFum, [
    ['fx.point', { ref: 'pj:hale', point: 'sanity' }],
    ['fx.spell', { casterRef: 'pj:hale', outcome: 'failed', domain: 'mythos', targets: [{ ref: 'p:bruno' }] }]
  ]);

  // Redoublement réussi : pas de surcoût × 1D6, pas d'effet collatéral, sort maîtrisé
  let s = R.lancerSort(scene(['hale', 'bruno']), { lanceurId: 'hale', sortId: 'fletrissement', cibleId: 'bruno', pmInvestis: 2 }, des([45]));
  s = R.resoudreEnAttente(s, des()); // échec -> noté dans sortsRates
  s = R.redoublerSort(s, { lanceurId: 'hale', sortId: 'fletrissement' }, des([20, 20, 80])); // redoublement 20 réussi <= 30, puis POU vs POU 20 vs 80
  assert.equal(R.estSortMaitrise(R.participant(s, 'hale'), 'fletrissement'), true);
  assert.equal(s.enAttente.phase, 'effet');
  assert.equal(R.participant(s, 'hale').pm, 12 - 2 - 2);
  s = R.resoudreEnAttente(s, des());
  assert.equal(R.participant(s, 'bruno').pv, 10);
});

test('CA4 · sort libre avec sacrifice de POU -> Table 2 par défaut et 1D8 tiré quand le MJ ne choisit pas de ligne', () => {
  let s = R.lancerSort(scene(['hale', 'bruno']), {
    lanceurId: 'hale', cibleId: 'bruno',
    sortLibre: { nom: 'Pacte Ancien', coutPM: '2', coutSAN: '1', coutPOU: '1', tempsRounds: 0, opposition: false }
  }, des([50])); // échec premier lancement
  let push = R.redoublerSort(s, { lanceurId: 'hale' }, des([60])); // redoublement raté
  assert.equal(push.enAttente.type, 'sort-redoublement-rate');
  assert.equal(push.enAttente.table, 2, 'sacrifice de POU -> Table 2 par défaut (p. 164)');
  // 1D6 = 2 (coût × 2 : 4 PM, 2 SAN, 2 POU), 1D8 = 1 (Table 2 ligne 1 : Tremblement de terre)
  push = R.resoudreEnAttente(push, des([], [2, 1]));
  assert.match(texte(push), /Tremblement de terre, les murs s’effondrent/);
  assert.equal(R.participant(push, 'hale').carac.POU, 60 - 1 - 1 - 2);
});

test('CA6 · Chance sur opposition POU vs POU peut retourner le résultat ou créer une égalité parfaite ; choix b affecte le lanceur', () => {
  // Hale (maîtrisé, POU 60) vs Bruno (POU 60) : Hale fait 65 (échec), Bruno fait 40 (ordinaire) -> Bruno gagne
  let s = scene(['hale', 'bruno'], { hale: { sortsMaitrises: ['fletrissement'] } });
  s = R.lancerSort(s, { lanceurId: 'hale', sortId: 'fletrissement', cibleId: 'bruno', pmInvestis: 3 }, des([65, 40]));
  assert.deepEqual(s.enAttente.ciblesEffet, []);
  // Hale dépense 5 de Chance (65 -> 60 ordinaire) -> même niveau et même POU -> égalité parfaite !
  const eg = R.depenserChanceEnAttente(s, { role: 'lanceur', niveauVise: 'ordinaire' });
  assert.equal(eg.enAttente.type, 'egalite-pou');
  // Choix 'b' (le lanceur est affecté)
  let sB = R.trancherEgalite(eg, { issue: 'b' }, des());
  sB = R.resoudreEnAttente(sB, des());
  assert.equal(R.participant(sB, 'hale').pv, 9);
  assert.equal(R.participant(sB, 'bruno').pv, 12);
});
