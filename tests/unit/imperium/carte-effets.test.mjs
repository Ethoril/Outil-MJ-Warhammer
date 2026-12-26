// Lot 3 de la liste commune d'effets : ce qu'Imperium envoie à la carte pour une arme, une attaque de zone, un champ de force, un pouvoir,
// un phénomène, un péril, un point de Destin ou une action (contrat §9.2 à §9.9). Chaque message envoyé est validé contre le contrat.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as R from '../../../imperium/rencontre.js';
import { ajouterProfil, ajouterArme } from '../../../imperium/profils.js';
import { reserveDeDepart } from '../../../imperium/donnees-depart.js';
import { ARMES_CATALOGUE, POUVOIRS_CATALOGUE, trouverArmeCatalogue } from '../../../imperium/donnees/catalogue.js';
import { creerLiaisonCarte, causesDesMorts, pouvoirsDeLaRencontre } from '../../../imperium/projection-carte.js';
import { dessinDeLArme } from '../../../imperium/effets-carte.js';
import { validerMessage } from '../../fixtures/liaison-carte-exemples.mjs';

/** Dés par motif, `defaut` pour les autres. */
const des = (parMotif = {}, defaut = 3) => {
  const files = Object.fromEntries(Object.entries(parMotif).map(([k, v]) => [k, [].concat(v)]));
  const tirer = (meta) => files[meta?.motif]?.shift() ?? defaut;
  return { d100: tirer, lancer: (expr, meta) => (/^\d+$/.test(expr) ? Number(expr) : tirer(meta)) };
};

const ARMES = ['grenade-fragmentation', 'lance-flammes', 'bolter', 'fusil-plasma', 'fusil-automatique', 'epee-energetique', 'fusil-de-sniper'];
const RESERVE = (() => {
  let r = reserveDeDepart();
  for (const id of ARMES) if (!r.armes[id]) r = ajouterArme(r, trouverArmeCatalogue(id));
  const base = { carac: { CC: 50, CT: 50, F: 40, E: 40, Ag: 40, Int: 40, Per: 40, FM: 40, Soc: 40 }, competences: { Mêlée: 60, Tir: 60, Endurance: 40, Réflexes: 40, Médecine: 60 }, armure: 0, destinMax: 3 };
  r = ajouterProfil(r, { ...base, id: 'vex', nom: 'Vex', initiativeFixe: 9, kind: 'PJ', camp: 'pj', armes: ARMES, psyker: { assermente: true, seuilWarpBonus: 0, pouvoirs: [] } });
  r = ajouterProfil(r, { ...base, id: 'brann', nom: 'Brann', initiativeFixe: 8, kind: 'PJ', camp: 'pj', armes: [] });
  for (const [i, id] of ['gros', 'grand', 'loin'].entries()) r = ajouterProfil(r, { ...base, id, nom: id, initiativeFixe: 7 - i, kind: 'PNJ', role: 'elite', camp: 'ennemi', blessuresMaxFixe: 60, armes: [] });
  return r;
})();
const IDS = ['vex', 'brann', 'gros', 'grand', 'loin'];

/** Vex au tour, seul en zone 1 ; Gros et Grand en zone 2 ; Loin en zone 3. */
function scene(patch = {}) {
  const zones = { vex: 'zone-1', brann: 'zone-1', gros: 'zone-2', grand: 'zone-2', loin: 'zone-3' };
  const s = R.composerRencontre(RESERVE, IDS, { zones: [1, 2, 3].map(n => ({ id: `zone-${n}`, nom: `Zone ${n}`, traits: [] })) });
  return { ...s, round: 1, ordre: IDS, indexTour: 0, participants: s.participants.map(p => ({ ...p, zoneId: zones[p.id], ...patch[p.id] })) };
}
/** Avantage (p. 189) : garde le jet tel quel. */
const garder = (s, d) => (s.enAttente?.type === 'inversion' ? R.choisirInversion(s, 'keep', d) : s);
const P = (s, id) => R.participant(s, id);
const change = (s, id, patch) => ({ ...s, participants: s.participants.map(p => (p.id === id ? { ...p, ...patch } : p)) });

/** Joue `action` comme le socle et rend les messages d'effet partis vers la carte, dans l'ordre, tous conformes au contrat. */
function envois(avant, action) {
  let etat = avant;
  const sent = [];
  const carte = creerLiaisonCarte({ channel: { postMessage: m => sent.push(structuredClone(m)), onmessage: null }, getEtat: () => ({ reserve: RESERVE, rencontre: etat }), now: () => 0, setTimer: () => 0, clearTimer: () => {} });
  carte.onMessage({ v: 3, type: 'map.hello', seq: 1, at: 0, from: 'map', payload: {} });
  carte.refresh();
  sent.length = 0;
  const apres = action(avant);
  etat = apres;
  carte.apresAction(avant, apres);
  carte.refresh();
  for (const m of sent) assert.deepEqual(validerMessage(m), [], m.type);
  return { apres, fx: sent.filter(m => m.type.startsWith('fx.')).map(m => [m.type, m.payload]) };
}
const ref = id => (['vex', 'brann'].includes(id) ? `pj:${id}` : `p:${id}`);
const attaque = r => r.fx.find(([type]) => type === 'fx.attack')?.[1];

test('attaque de zone : chaque pion touché part avec ses Blessures, le premier comme cible, celui qui esquive non', () => {
  const lancer = (s, d) => R.attaquerZone(s, { id: 'vex', armeId: 'grenade-fragmentation', zoneId: 'zone-2', esquive: 'aucune' }, d);
  const depart = change(scene(), 'loin', { zoneId: 'zone-2' });
  const tous = envois(depart, s => lancer(s, des({ 'attaque-zone': 21 })));
  const subies = id => P(tous.apres, id).blessures - P(depart, id).blessures;
  assert.ok(subies('gros') > 0);
  assert.deepEqual(attaque(tous), { attackerRef: 'pj:vex', targetRef: 'p:gros', outcome: 'hit', damage: subies('gros'), weapon: 'bomb',
    others: [{ ref: 'p:grand', damage: subies('grand') }, { ref: 'p:loin', damage: subies('loin') }] });
  const esquive = envois(scene(), s => R.attaquerZone(s, { id: 'vex', armeId: 'grenade-fragmentation', zoneId: 'zone-2' }, des({ 'attaque-zone': 51, 'esquive-zone': [4, 90] })));
  assert.equal(attaque(esquive).targetRef, 'p:grand', 'Gros a esquivé : le trait va au premier touché');
  assert.equal(attaque(esquive).others, undefined);
  assert.equal(attaque(envois(scene(), s => lancer(s, des({ 'attaque-zone': 95 })))), undefined, 'zone manquée : rien');
});

test('arme : le dessin suit la famille, l’arme elle-même et le mode de tir', () => {
  const tirer = (armeId, mode = 'normal') => attaque(envois(scene(), s => garder(R.attaquerDistance(s, { id: 'vex', cibleId: 'gros', armeId, mode, modeDefense: 'aucune' }, des({ 'attaque-tir': 21 })), des()))).weapon;
  assert.deepEqual([tirer('bolter'), tirer('fusil-plasma'), tirer('fusil-plasma', 'surcharger'), tirer('fusil-automatique'), tirer('fusil-automatique', 'rapide-degats'), tirer('fusil-de-sniper')],
    ['bolter', 'plasma', 'overcharge', 'slugs', 'burst', 'sniper']);
  assert.deepEqual(dessinDeLArme({ id: 'arme-du-mj', type: 'tir', famille: 'melta' }), { weapon: 'melta' }, 'arme inventée : sa famille');
  assert.deepEqual(dessinDeLArme({ id: 'epee-du-mj', type: 'melee', specialisation: 'Mêlée (Une main)' }), {}, 'lame ordinaire : dessin de base');
  assert.deepEqual(dessinDeLArme(trouverArmeCatalogue('flammes-coruscantes')), { weapon: 'breath', element: 'fire' });
  assert.deepEqual(dessinDeLArme(undefined), {});
});

test('armes de la réserve de départ : même dessin que la fiche du catalogue, qui seule porte une famille', () => {
  for (const [id, fiche] of Object.entries(reserveDeDepart().armes)) {
    if (ARMES_CATALOGUE[id]) assert.deepEqual(dessinDeLArme(fiche), dessinDeLArme(ARMES_CATALOGUE[id]), id);
  }
});

test('mêlée : Charge, maladresse de l’attaquant (et d’elle seule), arme Instable qui se détruit', () => {
  const frapper = (jets, plus = {}, s0 = scene({ gros: { zoneId: 'zone-1' } })) => attaque(envois(s0, s => garder(R.attaquerMelee(s, { id: 'vex', cibleId: 'gros', armeId: 'epee-energetique', modeDefense: 'aucune', ...plus }, des(jets)), des(jets))));
  assert.deepEqual([frapper({ 'attaque-melee': 21 }).weapon, frapper({ 'attaque-melee': 21 }).move], ['power', undefined]);
  assert.equal(frapper({ 'attaque-melee': 21 }, { charge: true }).move, 'charge');
  assert.equal(frapper({ 'attaque-melee': 88, maladresse: 1 }).mishap, 'fumble');
  assert.equal(frapper({ 'attaque-melee': 21 }).mishap, undefined);
  const instable = scene({ gros: { zoneId: 'zone-1' } });
  instable.armes = { ...instable.armes, 'epee-energetique': { ...instable.armes['epee-energetique'], traits: [{ id: 'unstable' }] } };
  assert.equal(frapper({ 'attaque-melee': 88, maladresse: 7 }, {}, instable).mishap, 'explosion');
});

test('champ de force et bouclier (p. 142) : ce qui arrête le coup part avec lui, pour la cible comme pour les autres touchés', () => {
  const champ = (id, overload) => ({ champForce: { id, nom: 'Champ', protection: '1d10', overload, actif: true, horsService: false } });
  const tir = (patch, protection) => attaque(envois(scene({ gros: patch }), s => R.attaquerDistance(s, { id: 'vex', cibleId: 'gros', armeId: 'bolter', modeDefense: 'aucune' }, des({ 'attaque-tir': 21, 'champ-force': protection }))));
  assert.equal(tir(champ('refracteur', 40), 9).defence, 'field');
  assert.equal(tir(champ('refracteur', 5), 9).defence, 'field-overload');
  assert.equal(tir({}, 9).defence, undefined);
  const zone = attaque(envois(scene({ grand: champ('refracteur', 40) }), s => R.attaquerZone(s, { id: 'vex', armeId: 'grenade-fragmentation', zoneId: 'zone-2', esquive: 'aucune' }, des({ 'attaque-zone': 21, 'champ-force': 10 }))));
  assert.equal(zone.defence, undefined);
  assert.equal(zone.others[0].defence, 'field');
});

const pouvoirDe = discipline => POUVOIRS_CATALOGUE.find(p => p.discipline === discipline);
const manifester = (discipline, jets, plus = {}, s0 = scene()) => envois(s0, s => R.manifesterPouvoir(s, { id: 'vex', pouvoir: pouvoirDe(discipline), cibleId: 'gros', ...plus }, des(jets)));

test('pouvoir psychique : discipline, issue, Poussée, pouvoir nié seulement si l’abjuration explique l’échec', () => {
  assert.deepEqual(manifester('pyromancie', { manifestation: 2 }).fx, [['fx.spell', { casterRef: 'pj:vex', outcome: 'cast', domain: 'pyromancy', targets: [{ ref: 'p:gros' }] }]]);
  assert.equal(manifester('biomancie', { manifestation: 95 }).fx[0][1].outcome, 'failed');
  assert.equal(manifester('biomancie', { manifestation: 95 }, { abjurations: [{ dr: 1 }] }).fx[0][1].outcome, 'failed', 'raté de lui-même');
  const nie = manifester('biomancie', { manifestation: 12 }, { abjurations: [{ dr: 9 }] });
  assert.equal(nie.fx[0][1].outcome, 'dispelled');
  assert.equal(manifester('biomancie', { manifestation: 2 }, { pousser: true, optionId: 'keep' }).fx[0][1].push, true);
  const zone = manifester('telepathie', { manifestation: 2 }, { cibleId: null, zoneCibleId: 'zone-2' });
  assert.deepEqual(zone.fx[0][1].targets, [{ ref: 'p:gros' }, { ref: 'p:grand' }]);
});

test('Périls du Warp : le péril part avec le pouvoir qui le cause, et seul quand il éclate au début du tour', () => {
  const pousse = manifester('biomancie', { manifestation: 99, 'perils-warp': 12 }, { pousser: true, optionId: 'keep' }, scene({ vex: { chargeWarp: 4 } }));
  assert.deepEqual(pousse.fx.filter(([t]) => t === 'fx.spell').map(([, p]) => [p.domain, p.outcome, p.push, Boolean(p.peril)]), [['biomancy', 'failed', true, true]]);
  const debut = envois(scene({ brann: { perilsEnAttente: { excedent: 0 }, psyker: { assermente: true } } }), s => R.passerTour(s, des({ 'perils-warp': 97 })));
  assert.deepEqual(debut.fx.filter(([t]) => t === 'fx.spell').map(([, p]) => p), [{ casterRef: 'pj:brann', outcome: 'cast', peril: 'blood-rain' }]);
});

test('purge (p. 163) : le phénomène part avec elle ; une purge ratée ne montre rien', () => {
  const purger = jets => envois(scene({ vex: { chargeWarp: 2 } }), s => R.purgerWarp(s, { id: 'vex' }, des(jets))).fx.map(([, p]) => p);
  assert.deepEqual(purger({ purgation: 2, 'phenomenes-psychiques': 15 }), [{ casterRef: 'pj:vex', outcome: 'cast', form: 'purge', phenomenon: 'frost' }]);
  assert.deepEqual(purger({ purgation: 95 }), []);
});

test('pouvoir soutenu : montré à chaque tour du psyker, vers ses cibles', () => {
  const soutenu = { ...pouvoirDe('divination'), soutenu: true };
  const s = envois(scene(), x => R.manifesterPouvoir(x, { id: 'vex', pouvoir: soutenu, cibleId: 'gros' }, des({ manifestation: 2 }))).apres;
  const passer = x => R.passerTour(x, des());
  let courant = s;
  for (let i = 0; i < 9 && R.acteurCourant(passer(courant)).id !== 'vex'; i++) courant = passer(courant);
  assert.deepEqual(envois(courant, passer).fx.map(([, p]) => p), [{ casterRef: 'pj:vex', outcome: 'cast', domain: 'divination', form: 'sustain', targets: [{ ref: 'p:gros' }] }]);
});

test('actions du tour, Destin et soins : un message par action réussie, rien pour une action refusée', () => {
  const unSeul = (action, s0) => { const { fx } = envois(s0 ?? scene(), action); assert.equal(fx.length, 1); return fx[0]; };
  const action = (nom, targets) => ['fx.action', { ref: 'pj:vex', action: nom, ...(targets ? { targets: targets.map(id => ({ ref: ref(id) })) } : {}) }];
  assert.deepEqual(unSeul(s => R.viser(s, { id: 'vex', cibleId: 'gros' })), action('aim', ['gros']));
  assert.deepEqual(unSeul(s => R.viser(s, { id: 'vex' })), action('aim'));
  assert.deepEqual(unSeul(s => R.esquiver(s, { id: 'vex' })), action('guard'));
  assert.deepEqual(unSeul(s => R.seMettreACouvert(s, { id: 'vex' })), action('cover'));
  assert.deepEqual(unSeul(s => R.prendreInitiative(s, { id: 'vex' })), action('initiative'));
  assert.deepEqual(unSeul(s => R.recharger(s, { id: 'vex', armeId: 'bolter' })), action('reload'));
  assert.deepEqual(unSeul(s => R.aider(s, { id: 'vex', cibleId: 'brann' })), action('aid', ['brann']));
  assert.deepEqual(unSeul(s => R.fuir(s, { id: 'vex' })), action('flee'));
  assert.deepEqual(unSeul(s => R.seDesengager(s, { id: 'vex' }), R.engager(scene({ gros: { zoneId: 'zone-1' } }), 'vex', 'gros')), action('disengage', ['gros']));
  assert.deepEqual(envois(scene(), s => R.seDesengager(s, { id: 'vex' })).fx, [], 'personne à quitter');
  assert.deepEqual(envois(scene(), s => R.viser(s, { id: 'brann' })).fx, [], 'pas son tour');
  const blesse = scene({ brann: { blessures: 3 } });
  assert.deepEqual(unSeul(s => R.premiersSoins(s, { id: 'vex', cibleId: 'brann' }, des({ 'premiers-soins': 21 })), blesse), action('first-aid', ['brann']));
  assert.deepEqual(envois(blesse, s => R.premiersSoins(s, { id: 'vex', cibleId: 'brann' }, des({ 'premiers-soins': 95 }))).fx, [], 'soin raté');
  assert.deepEqual(unSeul(s => R.depenserDestin(s, 'vex', 'avantage')), ['fx.point', { ref: 'pj:vex', point: 'destiny' }]);
  assert.deepEqual(unSeul(s => R.brulerDestin(s, 'vex', 'eviterDegats')), ['fx.point', { ref: 'pj:vex', point: 'destiny-burnt' }]);
});

test('Corruption gagnée : pour un PJ seulement ; mutation : pour tous', () => {
  const avant = scene();
  const de = (id, patch) => pouvoirsDeLaRencontre(avant, change(avant, id, patch)).map(e => e.point ?? e.trait);
  assert.deepEqual(de('vex', { corruption: 3 }), ['corruption']);
  assert.deepEqual(de('gros', { corruption: 3 }), []);
  assert.deepEqual(de('vex', { mutations: ['chair-metal'] }), ['mutation']);
  assert.deepEqual(pouvoirsDeLaRencontre(change(avant, 'vex', { corruption: 3, mutations: ['chair-metal'] }), change(avant, 'vex', { corruption: 1, mutations: [] })), [], 'une perte ne se montre pas');
});

test('un effet ne part qu’une fois, et les faits gardés restent bornés', () => {
  let s = R.esquiver(scene(), { id: 'vex' });
  assert.deepEqual(envois(s, x => ({ ...x, round: 2 })).fx, []);
  for (let i = 0; i < 40; i++) s = R.esquiver(s, { id: 'vex' });
  assert.equal(envois(s, x => R.esquiver(x, { id: 'vex' })).fx.length, 1, 'encore vu quand la liste est pleine');
  assert.ok(s.faits.length <= 24);
});

test('cause de la mort (§9.2) : arme, démembrement, feu, poison, démon renvoyé, péril', () => {
  const presque = { gros: { blessures: 59, critiques: [{ id: 'x' }], critiquesMax: 5, role: 'elite', etats: [] } };
  const tuer = armeId => envois(scene(presque), s => {
    const apres = R.attaquerDistance(s, { id: 'vex', cibleId: 'gros', armeId, modeDefense: 'aucune' }, des({ 'attaque-tir': 21 }));
    return change(apres, 'gros', { etat: 'vaincu', critiques: P(s, 'gros').critiques });
  }).fx.find(([t]) => t === 'fx.death')?.[1].cause;
  assert.deepEqual([tuer('lance-flammes'), tuer('bolter'), tuer('fusil-automatique')], ['fire', 'dismemberment', 'blood']);
  const avant = scene();
  const mort = (patch, plus = {}) => causesDesMorts(change(avant, 'gros', plus), { ...change(avant, 'gros', { ...plus, ...patch, etat: 'mort' }) });
  assert.deepEqual(mort({ critiques: [{ id: 'demembrement' }] }), [['gros', 'dismemberment']]);
  assert.deepEqual(mort({}, { etats: [{ id: 'enflamme' }] }), [['gros', 'fire']]);
  assert.deepEqual(mort({}, { etats: [{ id: 'empoisonne' }] }), [['gros', 'poison']]);
  assert.deepEqual(mort({}, { demon: true }), [['gros', 'banished']]);
  assert.deepEqual(mort({}), []);
  assert.deepEqual(causesDesMorts(avant, { ...change(avant, 'gros', { etat: 'mort' }), faits: [{ acte: 'perilsWarp', id: 'gros', peril: 'backlash' }] }), [['gros', 'magic']]);
});
