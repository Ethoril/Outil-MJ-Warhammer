// Lot RV7 (recette v2, V2-2 et V2-10) :
// - le profil porte les augmétiques du catalogue (formulaire de profil) et la composition comme le renfort les
//   recopient au participant ; la Noosphère (PL p. 97, 131) lit `augmetiques` du participant ;
// - la remonte est vérifiée par la carte (contrat §8.2) : `verifierRemonte` interroge `requestMount` de la liaison,
//   la mise en selle n'est appliquée que sur { ok: true }.
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { creerReserve, ajouterProfil, trouverProfil } from '../../../imperium/profils.js';
import {
  composerRencontre, commencerRound, ajouterRenfort, participant, monterSurCreature, connecterNoosphere
} from '../../../imperium/rencontre.js';
import { AUGMETIQUES_CORE } from '../../../imperium/donnees/protections-core.js';
import { AUGMETIQUES_MECHANICUS } from '../../../imperium/donnees/protections-mechanicus.js';
import { AUGMETIQUES_MACHARIAN } from '../../../imperium/donnees/protections-macharian.js';
import { AUGMETIQUES_INQUISITION } from '../../../imperium/donnees/protections-inquisition.js';
import { verifierRemonte } from '../../../imperium/projection-carte.js';

const CARAC = { CC: 30, CT: 30, F: 30, E: 30, Ag: 30, Int: 30, Per: 30, FM: 40, Soc: 30 };
const TETHER = 'lien-de-donnees-noospherique';

function reserve() {
  let r = creerReserve();
  r = ajouterProfil(r, { id: 'tech', nom: 'Tech-Prêtre', kind: 'PJ', camp: 'pj', carac: { ...CARAC }, competences: { Discipline: 40 }, armes: [], augmetiques: [TETHER, 'bras-augmetique'] });
  r = ajouterProfil(r, { id: 'nu', nom: 'Sans lien', kind: 'PJ', camp: 'pj', carac: { ...CARAC }, competences: {}, armes: [] });
  r = ajouterProfil(r, { id: 'cavalier', nom: 'Cavalier', kind: 'PJ', camp: 'pj', carac: { ...CARAC }, competences: {}, armes: [] });
  r = ajouterProfil(r, { id: 'destrier', nom: 'Destrier', kind: 'PNJ', role: 'troupe', camp: 'pj', taille: 'grande', carac: { ...CARAC }, competences: {}, armes: [] });
  return r;
}

test('toutes les augmétiques des quatre livres sont acceptées par un profil et recopiées au participant', () => {
  const tout = [AUGMETIQUES_CORE, AUGMETIQUES_MECHANICUS, AUGMETIQUES_MACHARIAN, AUGMETIQUES_INQUISITION].flat();
  assert.ok(tout.length > 20);
  for (const a of tout) assert.ok(a.id && a.nom && a.nomEn && a.source, `fiche incomplète : ${a.id}`);
  const ids = [...new Set(tout.map(a => a.id))];
  const r = ajouterProfil(creerReserve(), { id: 'x', nom: 'X', kind: 'PJ', camp: 'pj', carac: { ...CARAC }, competences: {}, armes: [], augmetiques: ids });
  assert.deepEqual(participant(composerRencontre(r, ['x']), 'x').augmetiques, ids);
});

test('profil : les augmétiques valides sont conservées, composition et renfort les recopient', () => {
  const r = reserve();
  assert.deepEqual(trouverProfil(r, 'tech').augmetiques, [TETHER, 'bras-augmetique']);
  const s = composerRencontre(r, ['tech', 'nu']);
  assert.deepEqual(participant(s, 'tech').augmetiques, [TETHER, 'bras-augmetique']);
  const s2 = ajouterRenfort(s, r, 'cavalier', { n: 1 });
  assert.deepEqual(participant(s2, 'cavalier').augmetiques, []);
  let rr = creerReserve();
  rr = ajouterProfil(rr, { id: 'a', nom: 'A', kind: 'PJ', camp: 'pj', carac: { ...CARAC }, competences: {}, armes: [] });
  rr = ajouterProfil(rr, { id: 'b', nom: 'B', kind: 'PNJ', role: 'troupe', camp: 'ennemi', carac: { ...CARAC }, competences: {}, armes: [], augmetiques: [TETHER] });
  const s3 = ajouterRenfort(composerRencontre(rr, ['a']), rr, 'b', { n: 1 });
  assert.deepEqual(participant(s3, 'b').augmetiques, [TETHER]);
});

test('Noosphère : avec l’attache de données le PJ se connecte (test lancé), sans elle refus', () => {
  const des = { d100: () => 10, lancer: e => (/^[+-]?d+$/.test(String(e).trim()) ? Number(e) : 5) };
  const jouer = id => connecterNoosphere(commencerRound(composerRencontre(reserve(), [id]), { des }), { id }, des);
  const avec = jouer('tech');
  assert.equal(participant(avec, 'tech').connecteNoosphere, true);
  const sans = jouer('nu');
  assert.equal(participant(sans, 'nu').connecteNoosphere, false);
  assert.match(sans.journal.at(-1).texte, /Data-Tether noosphérique requise/);
});

function rencontreMontee() { return composerRencontre(reserve(), ['cavalier', 'destrier']); }

test('remonte : requestMount { ok: false } -> refus avec le message de la carte, état inchangé', async () => {
  const s = rencontreMontee();
  const appels = [];
  const liaison = { requestMount: async arg => { appels.push(arg); return { ok: false, reason: 'not-adjacent', message: 'Rapprochez le cavalier de sa monture sur la carte' }; } };
  const v = await verifierRemonte(liaison, s, { id: 'cavalier', montureId: 'destrier' });
  assert.equal(v.ok, false);
  assert.equal(v.message, 'Rapprochez le cavalier de sa monture sur la carte');
  assert.equal(appels.length, 1);
  assert.equal(appels[0].rider.id, 'cavalier');
  assert.equal(appels[0].mount.id, 'destrier');
  assert.equal(participant(s, 'cavalier').montureId, null);
});

test('remonte : { ok: true } -> la mise en selle s’applique ; sans liaison, ok', async () => {
  const s = rencontreMontee();
  const v = await verifierRemonte({ requestMount: async () => ({ ok: true }) }, s, { id: 'cavalier', montureId: 'destrier' });
  assert.equal(v.ok, true);
  const monte = monterSurCreature(s, { id: 'cavalier', montureId: 'destrier' });
  assert.equal(participant(monte, 'cavalier').montureId, 'destrier');
  assert.equal((await verifierRemonte(null, s, { id: 'cavalier', montureId: 'destrier' })).ok, true);
});
