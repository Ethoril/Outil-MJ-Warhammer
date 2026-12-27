// Cthulhu 7e, second contrôle des lots 5a et 5b (27/12/2026) : cinq défauts moyens et un ordre de journal.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as R from '../../../cthulhu/rencontre.js';
import { ajouterProfil, trouverProfil } from '../../../cthulhu/profils.js';
import { reserveDeDepart } from '../../../cthulhu/donnees-depart.js';
import { fournisseurStrict } from '../../../cthulhu/saisie-des.js';

const carac = (POU, DEX, CON = 60, TAI = 60) => ({ FOR: 55, CON, TAI, DEX, APP: 50, INT: 60, POU, EDU: 65 });
const COMPS = { 'Corps à corps': 50, Esquive: 45 };
let RESERVE = reserveDeDepart();
for (const p of [
  { id: 'hale', nom: 'Hale', kind: 'PJ', carac: carac(60, 80), chance: 70, competences: COMPS, armeMelee: 'poing' },
  { id: 'sorcier', nom: 'Sorcier', kind: 'PNJ', camp: 'ennemi', carac: carac(80, 70), competences: COMPS, armeMelee: 'poing' },
  { id: 'cible', nom: 'Cible', kind: 'PNJ', camp: 'pj', carac: carac(50, 50), competences: COMPS, armeMelee: 'poing' }
]) RESERVE = ajouterProfil(RESERVE, p);

const des = (d100 = [], lancers = []) => fournisseurStrict({ d100, lancers });
const scene = (ids, patch = {}) => {
  const s = R.commencerRound(R.composerRencontre(RESERVE, ids));
  return { ...s, participants: s.participants.map(p => ({ ...p, ...patch[p.id] })) };
};
const P = (s, id) => R.participant(s, id);
const jusqua = (s, round, id) => { while (!(s.round === round && R.acteurCourant(s)?.id === id)) s = R.passerTour(s, des()); return s; };
const texte = s => s.journal.map(j => j.texte).join('\n');

// --- 1. Lanceur inconscient, « Continue » ------------------------------------------------------------------------------

const abattue = () => {
  const s = scene(['hale', 'cible'], { hale: { pm: 0, sortsMaitrises: ['fusion-chair'] } });
  return R.lancerSort(s, { lanceurId: 'hale', sortId: 'fusion-chair', cibleId: 'cible', chairVivante: true, tranchesTai: 2 }, des([99], [3]));
};

test('lanceur inconscient, « Continue » : la question revient au round où le sort doit aboutir (Gardien p. 165)', () => {
  let s = R.deciderInterruption(abattue(), { id: 'hale', interrompre: false });
  assert.equal(R.interruptionsEnAttente(s).length, 0);
  s = jusqua(s, 4, 'cible');
  assert.equal(R.interruptionsEnAttente(s).length, 0, 'pas de question avant l’échéance');
  s = jusqua(s, 5, 'cible');
  assert.deepEqual(R.interruptionsEnAttente(s).map(q => [q.id, q.motif]), [['hale', 'abattu']]);
  const stop = R.deciderInterruption(s, { id: 'hale', interrompre: true });
  assert.equal(P(stop, 'hale').incantation, undefined);
  assert.equal(stop.enAttente, null);
  // « Continue » à l'échéance : le Gardien laisse le sort aboutir.
  const suite = R.deciderInterruption(s, { id: 'hale', interrompre: false });
  assert.equal(P(suite, 'hale').incantation, undefined);
  assert.deepEqual([suite.enAttente?.type, suite.enAttente?.phase, suite.enAttente?.lanceurId], ['sort', 'effet', 'hale']);
  assert.equal(P(R.resoudreEnAttente(suite, des([], [4])), 'cible').pv, P(s, 'cible').pv - 4);
});

test('« Continue » à l’échéance pendant une autre action en attente : l’action reste, la question revient au round suivant', () => {
  let s = jusqua(R.deciderInterruption(abattue(), { id: 'hale', interrompre: false }), 5, 'cible');
  const enAttente = { type: 'essai' };
  s = R.deciderInterruption({ ...s, enAttente }, { id: 'hale', interrompre: false });
  assert.equal(s.enAttente, enAttente);
  assert.ok(P(s, 'hale').incantation);
  s = jusqua({ ...s, enAttente: null }, 6, 'cible');
  assert.equal(R.interruptionsEnAttente(s).length, 1);
});

test('lanceur abattu avant son rang au round de l’échéance : « Continue » attend son rang (Gardien p. 165 et 227)', () => {
  let s = scene(['hale', 'cible'], { cible: { sortsMaitrises: [] } });
  s = R.passerTour(s, des());
  s = R.lancerSort(s, { lanceurId: 'cible', sortId: 'immunisation', pmInvestis: 1 }, des());
  s = jusqua(s, 5, 'hale');
  s = { ...s, participants: s.participants.map(p => (p.id === 'cible' ? { ...p, etat: 'inconscient', incantation: { ...p.incantation, interruptionEnAttente: { motif: 'abattu', round: 5 } } } : p)) };
  s = R.deciderInterruption(s, { id: 'cible', interrompre: false });
  assert.equal(s.enAttente, null, 'DEX 50 après DEX 80 : pas encore son rang');
  s = R.passerTour(s, des());
  assert.equal(R.interruptionsEnAttente(s).length, 1);
});

test('Sortilège de Mort, sorcier inconscient, « Continue » : la question revient dès le round suivant, opposition comprise (Gardien p. 265)', () => {
  let s = R.lancerSort(scene(['sorcier', 'cible'], { sorcier: { pm: 16 } }), { lanceurId: 'sorcier', sortId: 'sortilege-mort', cibleId: 'cible' }, des([99, 20, 80], [3]));
  s = R.deciderInterruption(R.resoudreEnAttente(s, des()), { id: 'sorcier', interrompre: false });
  s = jusqua(s, 2, 'cible');
  assert.deepEqual(R.interruptionsEnAttente(s).map(q => q.id), ['sorcier']);
  s = R.deciderInterruption(s, { id: 'sorcier', interrompre: false });
  assert.equal(s.enAttente?.phase, 'concentration-a-jeter');
});

test('lanceur réduit à l’impuissance : son incantation ne reste pas suspendue sans question (Gardien p. 165)', () => {
  let s = scene(['hale', 'cible'], { hale: { sortsMaitrises: ['fusion-chair'] } });
  s = R.lancerSort(s, { lanceurId: 'hale', sortId: 'fusion-chair', cibleId: 'cible', chairVivante: true, tranchesTai: 2 }, des([], [3]));
  s = { ...s, participants: s.participants.map(p => (p.id === 'hale' ? { ...p, etourdi: { jusqua: 9, duree: 9 } } : p)) };
  s = jusqua(s, 5, 'cible');
  assert.deepEqual(R.interruptionsEnAttente(s).map(q => q.motif), ['hors d’état d’agir']);
});

test('journal : « commence l’incantation » précède la question au Gardien', () => {
  const t = abattue().journal.map(j => j.texte);
  const debut = t.findIndex(x => x.includes('commence l’incantation')), question = t.findIndex(x => x.includes('question au Gardien'));
  assert.ok(debut >= 0 && question > debut, `${debut} < ${question}`);
});

// --- 2. Pertes permanentes reportées --------------------------------------------------------------------------------------

test('Atrophie d’un Membre : la CON perdue reste perdue dans la réserve et à la rencontre suivante (Gardien p. 232)', () => {
  let s = R.passerTour(scene(['hale', 'sorcier']), des());
  s = R.lancerSort(s, { lanceurId: 'sorcier', sortId: 'atrophie-membre', cibleId: 'hale' }, des([20, 80]));
  s = R.resoudreEnAttente(s, des([20], [2, 4, 1]));
  assert.equal(P(s, 'hale').carac.CON, 56);
  const r = R.reporterSurReserve(RESERVE, s);
  assert.equal(trouverProfil(r, 'hale').carac.CON, 56);
  const suite = P(R.composerRencontre(r, ['hale']), 'hale');
  assert.deepEqual([suite.carac.CON, suite.pvMax, suite.pertesCarac], [56, 11, undefined]);
  // La réserve corrigée pendant la rencontre garde la correction du Gardien : on retire la perte, on ne recopie pas la valeur.
  const corrigee = { ...RESERVE, profils: RESERVE.profils.map(p => (p.id === 'hale' ? { ...p, carac: { ...p.carac, CON: 70 } } : p)) };
  assert.equal(trouverProfil(R.reporterSurReserve(corrigee, s), 'hale').carac.CON, 66);
});

test('Terrible Malédiction d’Azathoth : le POU perdu reste perdu (Gardien p. 265)', () => {
  let s = R.passerTour(scene(['hale', 'sorcier']), des());
  s = R.lancerSort(s, { lanceurId: 'sorcier', sortId: 'malediction-azathoth', cibleId: 'hale' }, des([20, 80]));
  s = R.resoudreEnAttente(s, des([], [4]));
  assert.equal(trouverProfil(R.reporterSurReserve(RESERVE, s), 'hale').carac.POU, 56);
});

test('Chant d’Hastur : APP et CON perdues au fil des rounds, cumulées et reportées (Gardien p. 233)', () => {
  let s = scene(['hale', 'sorcier'], { hale: { pv: 100, pvMax: 100 } });
  s = { ...s, effetsSorts: [{ id: 'ch', sortId: 'chant-hastur', nom: 'Chant d’Hastur', lanceurId: 'sorcier', cibleId: 'hale', lieAuLanceur: true, depuisRound: 1, roundFin: null, toursActifs: 1 }] };
  s = R.commencerRound(s, des([], [1, 1, 5]));
  s = R.commencerRound(s, des([], [1, 1]));
  s = R.commencerRound(s, des([], [1, 1, 6, 7]));
  assert.deepEqual([P(s, 'hale').carac.APP, P(s, 'hale').carac.CON], [39, 53]);
  const c = trouverProfil(R.reporterSurReserve(RESERVE, s), 'hale').carac;
  assert.deepEqual([c.APP, c.CON, c.POU], [39, 53, 60]);
});

test('POU dépensé pour lancer un sort : perdu aussi dans la réserve (dépense permanente, Gardien p. 227)', () => {
  let s = scene(['hale', 'cible']);
  s = R.lancerSort(s, { lanceurId: 'hale', sortLibre: { nom: 'Essai', coutPOU: '5' }, maitrise: true }, des());
  assert.equal(P(s, 'hale').carac.POU, 55);
  assert.equal(trouverProfil(R.reporterSurReserve(RESERVE, s), 'hale').carac.POU, 55);
});

// --- 3. Instiller la Peur et la concentration -----------------------------------------------------------------------------

test('Instiller la Peur brise les sorts maintenus par concentration de la victime, pas les autres (Gardien p. 240, 260, 264)', () => {
  const effet = (sortId, lieAuLanceur, plus = {}) => ({ id: sortId, sortId, nom: sortId, lanceurId: 'sorcier', cibleId: null, lieAuLanceur, depuisRound: 1, roundFin: null, ...plus });
  let s = scene(['hale', 'sorcier', 'cible'], { cible: { paralyse: true } });
  s = { ...s, effetsSorts: [effet('signe-rouge-shudde-mell', true, { ciblesZone: [{ id: 'hale', zone: 'proche' }] }),
    effet('poigne-nyogtha', true, { cibleId: 'cible' }), effet('brume-rlyeh', false)] };
  s = R.fixerPm(s, { id: 'hale', pm: 12 });
  s = R.lancerSort(s, { lanceurId: 'hale', sortId: 'instiller-peur', cibleId: 'sorcier', maitrise: true }, des([], [1]));
  s = R.resoudreEnAttente(s, des());
  assert.deepEqual(s.effetsSorts.map(e => e.sortId), ['brume-rlyeh']);
  assert.equal(P(s, 'cible').paralyse, undefined);
  const pv = P(s, 'hale').pv;
  assert.equal(P(R.commencerRound(s, des()), 'hale').pv, pv);
});

// --- 4. Poussière de Suleiman -----------------------------------------------------------------------------------------------

const poudrer = (cibleId, plus = {}) => {
  const s = scene(['sorcier', cibleId]);
  return R.lancerSort({ ...s, indexTour: s.ordre.findIndex(o => o.id === 'sorcier') }, { lanceurId: 'sorcier', sortId: 'poussiere-suleiman', cibleId, ...plus }, des());
};

test('Poussière de Suleiman, réglage « auto » : sans effet sur un humain, PJ ou PNJ (Gardien p. 262)', () => {
  for (const id of ['hale', 'cible']) {
    const s = R.resoudreEnAttente(poudrer(id), des());
    assert.equal(P(s, id).pv, P(s, id).pvMax, id);
    assert.match(texte(s), /Poussière de Suleiman sans effet sur/);
  }
});

test('Poussière de Suleiman, réglage « auto » : le mi-go est touché, le Profond non (nommés p. 262)', () => {
  const mg = R.resoudreEnAttente(poudrer('mi-go'), des([], [2]));
  assert.equal(P(mg, 'mi-go').pv, P(mg, 'mi-go').pvMax - 2);
  const pr = R.resoudreEnAttente(poudrer('profond'), des());
  assert.equal(P(pr, 'profond').pv, P(pr, 'profond').pvMax);
});

test('Poussière de Suleiman sur une créature que la p. 262 ne nomme pas : au Gardien de choisir, avant tout paiement', () => {
  const s = poudrer('goule');
  assert.equal(s.enAttente, null);
  assert.equal(P(s, 'sorcier').pm, 16, 'rien n’est payé');
  assert.match(s.journal.at(-1).texte, /262/);
  assert.equal(s.journal.at(-1).type, 'erreur');
  const oui = R.resoudreEnAttente(poudrer('goule', { cibleValide: true }), des([], [2]));
  assert.equal(P(oui, 'goule').pv, P(oui, 'goule').pvMax - 2);
  const non = R.resoudreEnAttente(poudrer('goule', { cibleValide: false }), des());
  assert.equal(P(non, 'goule').pv, P(non, 'goule').pvMax);
});

test('Poussière de Suleiman sur un PNJ que le Gardien dit venu d’ailleurs : son choix l’emporte', () => {
  const s = R.resoudreEnAttente(poudrer('cible', { cibleValide: true }), des([], [2]));
  assert.equal(P(s, 'cible').pv, P(s, 'cible').pvMax - 2);
});

// --- 5. Tourmenter ------------------------------------------------------------------------------------------------------------

const tourmentee = () => {
  const s = R.lancerSort(scene(['sorcier', 'cible']), { lanceurId: 'sorcier', sortId: 'tourmenter', cibleId: 'cible' }, des([20, 80]));
  return R.resoudreEnAttente(s, des([], [1]));
};

test('Tourmenter : la cécité cesse après 1D6 rounds, l’impuissance dure 3D10 minutes, jusqu’à la levée du Gardien (Gardien p. 265)', () => {
  let s = tourmentee();
  assert.deepEqual(P(s, 'cible').marques, ['stunned', 'blinded']);
  for (let i = 0; i < 12; i++) s = R.commencerRound(s, des());
  assert.deepEqual(P(s, 'cible').marques, ['stunned']);
  assert.equal(R.peutAgir(P(s, 'cible')), false);
  assert.equal(s.journal.filter(j => /retrouve la vue/.test(j.texte)).length, 1, 'annoncé une seule fois');
  s = R.leverImpuissance(s, { id: 'cible' });
  assert.equal(R.peutAgir(P(s, 'cible')), true);
  assert.deepEqual(P(s, 'cible').marques, []);
  assert.equal(R.leverImpuissance(s, { id: 'cible' }).journal.at(-1).type, 'erreur');
});

test('Tourmenter, puis un étourdissement ordinaire : l’impuissance ne s’arrête pas avec lui (Gardien p. 265 et 404)', () => {
  let s = R.commencerRound(R.commencerRound(tourmentee(), des()), des()); // round 3 : la vue est revenue
  s = { ...s, armes: { ...s.armes, choc: { id: 'choc', nom: 'Choc', competence: 'Corps à corps', des: '1', empalante: false, aImpact: false, type: 'melee', etourdit: true } } };
  s = { ...s, participants: s.participants.map(p => (p.id === 'sorcier' ? { ...p, armeMelee: 'choc' } : p)) };
  s = R.attaquerMelee(s, { attaquantId: 'sorcier', cibleId: 'cible', mode: 'sansReaction' }, des([20]));
  s = R.resoudreEnAttente(s, des([], [2]));
  for (let i = 0; i < 6; i++) s = R.commencerRound(s, des());
  assert.equal(R.peutAgir(P(s, 'cible')), false);
});

test('Tourmenter : retirer « Sonné » à la main retire aussi « Aveuglé », sans marque orpheline', () => {
  const s = R.basculerMarque(tourmentee(), { id: 'cible', marque: 'stunned' });
  assert.deepEqual(P(s, 'cible').marques, []);
  assert.equal(R.peutAgir(P(s, 'cible')), true);
});
