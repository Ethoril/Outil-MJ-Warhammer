import { test } from 'node:test';
import assert from 'node:assert/strict';
import { portraitsDe, participantsVises } from '../../../imperium/ecran-jouer.js';
import { friseHtml } from '../../../js/ui/socle-ecran.js';
import { seuilWarpDe } from '../../../imperium/psychique.js';
import { ajouterProfil } from '../../../imperium/profils.js';
import { etatDeDepart } from '../../../imperium/seance.js';
import * as R from '../../../imperium/rencontre.js';

const carac = { CC: 30, CT: 30, F: 30, E: 40, Ag: 30, Int: 40, Per: 40, FM: 50, Soc: 40 };
const pj = { kind: 'PJ', camp: 'pj', taille: 'moyenne', vitesse: 'normale', armure: 2, resolution: 2, destinMax: 3, carac };
let reserve = etatDeDepart().reserve;
reserve = ajouterProfil(reserve, { ...pj, id: 'acolyte', nom: 'Acolyte', armes: ['epee'], competences: { Mêlée: 50 }, source: 'test' });
reserve = ajouterProfil(reserve, { ...pj, id: 'psy', nom: 'Psyker', carac: { ...carac, Ag: 35 }, armes: ['pistolet-laser'], competences: { Tir: 50 },
  psyker: { assermente: true, seuilWarpBonus: 0, pouvoirs: ['smite'] }, source: 'test' });
const composee = () => R.composerRencontre(reserve, ['acolyte', 'psy', 'ganger', 'ganger', 'chef-de-gang']);
const commencee = () => {
  let r = R.commencerRound(composee());
  for (let i = 0; i < 20 && r.enAttente?.type === 'egalite-init'; i++) r = R.resoudreEgaliteInitiative(r, r.enAttente.a);
  return r;
};
const de = (portraits, id) => portraits.find(p => p.id === id);
const avec = (r, id, patch) => ({ ...r, participants: r.participants.map(p => (p.id === id ? { ...p, ...patch } : p)) });

test('la frise suit l’ordre du round, un rang chacun, le tour marqué et les tours joués', () => {
  const r = commencee();
  const portraits = portraitsDe(r);
  assert.deepEqual(portraits.map(p => p.id), r.ordre);
  assert.deepEqual(portraits.map(p => p.rang), r.ordre.map((_, i) => i + 1));
  const acteur = R.acteurCourant(r).id;
  assert.deepEqual(portraits.filter(p => p.tour).map(p => p.id), [acteur]);
  assert.deepEqual(portraits.filter(p => p.joue).map(p => p.id), r.ordre.slice(0, r.indexTour));
  const suivant = R.passerTour(r);
  const apres = portraitsDe(suivant);
  assert.equal(apres.find(p => p.tour).id, R.acteurCourant(suivant).id);
  assert.deepEqual(apres.filter(p => p.joue).map(p => p.id), suivant.ordre.slice(0, suivant.indexTour));
});

test('avant le premier round : l’ordre des participants, sans rang ni tour', () => {
  const r = composee();
  assert.deepEqual(r.ordre, []);
  const portraits = portraitsDe(r);
  assert.deepEqual(portraits.map(p => p.id), r.participants.map(p => p.id));
  assert.ok(portraits.every(p => p.rang === null && !p.tour && !p.joue));
});

test('le détail lit Blessures, critiques à traiter, Destin, Charge Warp et rôle là où l’écran les lit', () => {
  let r = commencee();
  r = avec(r, 'acolyte', { blessures: 2, critiques: [{ localisation: 'tete', traitementRequis: true, traitee: false }, { localisation: 'corps', traitementRequis: true, traitee: true }, { localisation: 'bras-d', traitementRequis: false }], destin: 2 });
  r = avec(r, 'psy', { chargeWarp: 3 });
  const portraits = portraitsDe(r);
  const acolyte = de(portraits, 'acolyte'), psy = de(portraits, 'psy'), ganger = de(portraits, 'ganger'), chef = de(portraits, 'chef-de-gang');
  const max = r.participants.find(p => p.id === 'acolyte').blessuresMax;
  assert.equal(acolyte.detail, `Blessures 2/${max} · 1 critique à traiter · Destin 2/3`);
  assert.deepEqual([acolyte.valeur, acolyte.max], [max - 2, max]);
  assert.equal(de(portraits, 'psy').detail.startsWith('Blessures 0/'), true);
  assert.ok(psy.detail.includes(`Charge Warp 3/${seuilWarpDe(r.participants.find(p => p.id === 'psy'))}`), psy.detail);
  assert.ok(ganger.detail.endsWith('Troupe') && !ganger.detail.includes('Destin'), ganger.detail);
  assert.ok(chef.detail.endsWith('Chef'), chef.detail);
  assert.ok(!acolyte.detail.includes('Warp') && !/Troupe|Élite|Chef/.test(acolyte.detail), acolyte.detail);
});

test('un champ absent ne s’affiche pas, sans rien réécrire', () => {
  let r = commencee();
  const sans = { ...r.participants.find(p => p.id === 'ganger') };
  for (const cle of ['role', 'critiques', 'psyker', 'destin', 'destinMax', 'chargeWarp']) delete sans[cle];
  r = { ...r, participants: r.participants.map(p => (p.id === 'ganger' ? sans : p)) };
  const avant = structuredClone(r);
  const detail = de(portraitsDe(r), 'ganger').detail;
  assert.equal(detail, `Blessures ${sans.blessures}/${sans.blessuresMax}`);
  assert.deepEqual(r, avant);
  const vide = { ...r, participants: [{ id: 'x', nom: 'X', kind: 'PNJ', camp: 'ennemi' }], ordre: [], round: 0 };
  assert.equal(portraitsDe(vide)[0].detail, '');
  assert.doesNotMatch(friseHtml(portraitsDe(vide)), /undefined|NaN/);
});

test('hors de combat, camp et marque « à décider »', () => {
  const r = avec(commencee(), 'ganger-2', { etat: 'mort' });
  const portraits = portraitsDe(r, new Set(['psy']));
  assert.equal(de(portraits, 'ganger-2').hors, true);
  assert.equal(de(portraits, 'ganger').hors, false);
  for (const etat of ['vaincu', 'fui', 'retire-du-service']) assert.equal(de(portraitsDe(avec(commencee(), 'ganger-2', { etat })), 'ganger-2').hors, true, etat);
  assert.deepEqual(portraits.filter(p => p.decision).map(p => p.id), ['psy']);
  assert.deepEqual([de(portraits, 'acolyte').camp, de(portraits, 'ganger').camp], ['pj', 'ennemi']);
  assert.equal(portraitsDe(r).some(p => p.decision), false);
});

test('participantsVises : ceux que l’attente du moteur concerne, et eux seuls', () => {
  const r = commencee();
  assert.deepEqual([...participantsVises(r)], []);
  const vises = enAttente => [...participantsVises({ ...r, enAttente })].sort();
  assert.deepEqual(vises({ type: 'egalite-init', a: 'ganger', b: 'ganger-2' }), ['ganger', 'ganger-2']);
  const inversion = (params, ...cotes) => vises({ type: 'inversion', params, inversions: cotes.map(cote => ({ cote })) });
  assert.deepEqual(inversion({ id: 'psy', cibleId: 'ganger' }, 'attaque'), ['psy']);
  assert.deepEqual(inversion({ id: 'psy', cibleId: 'ganger' }, 'defense'), ['ganger']);
  assert.deepEqual(inversion({ id: 'psy', cibleId: 'ganger' }, 'attaque', 'defense'), ['ganger', 'psy']);
  assert.deepEqual(inversion({ id: 'psy', cibleId: 'ganger' }, 'test'), ['psy']);
  assert.deepEqual(inversion({ idA: 'acolyte', idB: 'ganger' }, 'b'), ['ganger']);
  assert.deepEqual(vises({ type: 'egalite', params: { idA: 'acolyte', idB: 'ganger' } }), ['acolyte', 'ganger']);
  assert.deepEqual(vises({ type: 'tir-en-melee', params: { id: 'psy', cibleId: 'ganger-2' }, candidats: ['acolyte', 'ganger'] }), ['acolyte', 'ganger', 'psy']);
  assert.deepEqual(vises({ type: 'entree-zone', params: { id: 'ganger' }, ids: ['ganger', 'chef-de-gang'] }), ['chef-de-gang', 'ganger']);
  assert.deepEqual(vises({ type: 'forger-ame', params: { id: 'psy' } }), ['psy']);
  assert.deepEqual(vises({ type: 'relance-scroll', params: { id: 'inconnu' } }), [], 'un id hors de la rencontre est ignoré');
});

test('la frise rendue marque le tour, la décision et la barre de Blessures', () => {
  const r = { ...commencee() };
  const html = friseHtml(portraitsDe(r, new Set(['psy'])));
  assert.equal((html.match(/class="portrait /g) ?? []).length, r.participants.length);
  assert.equal((html.match(/aria-current="true"/g) ?? []).length, 1);
  assert.equal((html.match(/marque-decision/g) ?? []).length, 1);
});
