// Lot 5 de la liste commune d'effets : ce que L'Appel de Cthulhu envoie à la carte pour un coup, un rechargement, des soins, une Chance, la SAN,
// une mort, une marque ou un pouvoir montré par le Gardien (contrat §9.2 à §9.9). Chaque message envoyé est validé contre le contrat.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as R from '../../../cthulhu/rencontre.js';
import { ajouterProfil, modifierArme } from '../../../cthulhu/profils.js';
import { reserveDeDepart } from '../../../cthulhu/donnees-depart.js';
import { creerLiaisonCarte, causesDesMorts, etatPionDe } from '../../../cthulhu/projection-carte.js';
import { EFFETS_AU_CHOIX, GESTES_CTHULHU, POUVOIRS_CTHULHU, cibleRequise, dessinDeLArme, montrablesDe } from '../../../cthulhu/effets-carte.js';
import { listesDe } from '../../../js/data/effets-communs.js';
import { validerMessage } from '../../fixtures/liaison-carte-exemples.mjs';

const HALE = { id: 'hale', nom: 'Margaret Hale', kind: 'PJ', carac: { FOR: 55, CON: 60, TAI: 55, DEX: 80, APP: 60, INT: 70, POU: 65, EDU: 65 }, chance: 70,
  competences: { 'Corps à corps': 45, 'Armes de poing': 60, Esquive: 50 }, armeMelee: 'couteau-grand', armeTir: 'revolver-38' };
let RESERVE = ajouterProfil(reserveDeDepart(), HALE);
// Le lance-flammes du livre est au catalogue (lot 4) : le choix « flamer » du MJ s'écrit dessus.
RESERVE = modifierArme(RESERVE, 'lance-flammes', { effet: 'flamer' });
RESERVE = ajouterProfil(RESERVE, { id: 'spectre', nom: 'Spectre', kind: 'CREATURE', carac: { FOR: 10, CON: 10, TAI: 10, DEX: 50, INT: 50, POU: 90 }, competences: {} });

/** d100 dans l'ordre ; tout lancer de dégâts ou de SAN vaut `lancer`, un nombre fixe vaut sa valeur. */
const des = (d100 = [], lancer = 3) => { const file = [...d100]; return { d100: () => { const jet = file.shift(); assert.ok(jet !== undefined, 'd100 manquant'); return { jet, candidats: [jet] }; }, lancer: e => (/^\d+$/.test(String(e)) ? Number(e) : lancer) }; };
const scene = (ids = ['hale', 'goule'], patch = {}) => {
  const s = R.commencerRound(R.composerRencontre(RESERVE, ids));
  return { ...s, participants: s.participants.map(p => ({ ...p, ...patch[p.id] })), armes: { ...s.armes, ...patch.armes } };
};

/** Joue `action` comme le socle et rend les effets partis vers la carte, dans l'ordre, tous conformes au contrat. */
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
  const lire = () => sent.filter(m => m.type.startsWith('fx.') && m.type !== 'fx.wound').map(m => [m.type, m.payload]);
  const fx = lire();
  // Annuler puis rétablir : la liaison ne reçoit qu'un `refresh`, rien ne se rejoue.
  sent.length = 0; etat = avant; carte.refresh(); etat = apres; carte.refresh();
  assert.deepEqual(lire().filter(([type]) => type !== 'fx.death'), [], 'rejoué au rétablissement');
  return { apres, fx };
}
const tir = (jet, { patch, lancer = 3, ...plus } = {}) => {
  const vise = R.tirer(scene(['hale', 'goule'], patch), { tireurId: 'hale', cibleId: 'goule', distance: 10, ...plus }, des([jet]));
  return envois(vise, s => R.resoudreEnAttente(s, des([99], lancer))).fx;
};
const melee = (jets, plus = {}, patch = {}, lancer = 3) => {
  const e = R.attaquerMelee(scene(['hale', 'goule'], patch), { attaquantId: 'hale', cibleId: 'goule', mode: 'aucune', ...plus }, des(jets));
  return envois(e, s => R.resoudreEnAttente(s, des([99], lancer))).fx;
};
const base = { attackerRef: 'pj:hale', targetRef: 'p:goule' };

test('tir : balles, abri, maladresse ; un tir qui empale et blesse gravement le dit', () => {
  assert.deepEqual(tir(40, { lancer: 4 }), [['fx.attack', { ...base, outcome: 'hit', damage: 2, weapon: 'slugs' }]]);
  assert.deepEqual(tir(65, { couvert: true }), [['fx.attack', { ...base, outcome: 'miss', weapon: 'slugs', defence: 'cover' }]]);
  // Le revolver cal. 38 du livre tombe en panne sur 100 (Gardien p. 406) : la maladresse seule se voit avec une arme sans seuil.
  const sansPanne = { armes: { 'revolver-38': { ...RESERVE.armes['revolver-38'], panne: null } } };
  assert.deepEqual(tir(100, { patch: sansPanne }), [['fx.attack', { ...base, outcome: 'miss', weapon: 'slugs', mishap: 'fumble' }]]);
  // Maladresse et panne : le Gardien choisit la panne (p. 102) ; le dessin « Arme enrayée » part seul, sans trait de tir.
  const panne = R.choisirEnAttente(R.tirer(scene(), { tireurId: 'hale', cibleId: 'goule', distance: 10 }, des([100])), { choixPanne: 'panne' });
  assert.deepEqual(envois(panne, s => R.resoudreEnAttente(s, des())).fx, [['fx.attack', { ...base, outcome: 'miss', mishap: 'jam' }]]);
  // Réussite extrême : 10 (maximum) + 8 (empalement), moitié pour une goule = 9 sur 13 PV.
  assert.deepEqual(tir(5, { lancer: 8 }), [['fx.attack', { ...base, outcome: 'hit', damage: 9, weapon: 'slugs', impale: true, grave: true }]]);
});

test('mêlée : lame ordinaire, empalement ; l’arme de la riposte est celle de la cible, sans la maladresse de l’attaquant', () => {
  assert.deepEqual(melee([40]), [['fx.attack', { ...base, outcome: 'hit', damage: 3 }]]);
  assert.deepEqual(melee([5])[0][1].impale, true);
  assert.deepEqual(melee([100, 20], { mode: 'rendre' }), [['fx.attack', { attackerRef: 'p:goule', targetRef: 'pj:hale', outcome: 'hit', damage: 6, weapon: 'claws', grave: true }]]);
  assert.deepEqual(melee([100, 20], { mode: 'esquiver' }), [['fx.attack', { ...base, outcome: 'dodged', mishap: 'fumble' }]]);
  const blindee = { goule: { armure: 99 } };
  assert.deepEqual(melee([5], {}, blindee), [['fx.attack', { ...base, outcome: 'hit', damage: 0 }]], 'un coup arrêté par l’armure n’empale pas');
});

test('dessin d’une arme : le choix du MJ, puis l’arme du livre, puis des balles pour une arme à feu', () => {
  assert.deepEqual(dessinDeLArme({ id: 'winchester', type: 'feu', effet: 'scatter' }), { weapon: 'scatter' });
  assert.deepEqual(dessinDeLArme({ id: 'revolver-38', type: 'feu', effet: 'sniper' }), { weapon: 'sniper' });
  assert.deepEqual(dessinDeLArme({ id: 'arme-foudre', type: 'feu' }), { weapon: 'yith' });
  assert.deepEqual(dessinDeLArme({ id: 'winchester', type: 'feu' }), { weapon: 'slugs' });
  for (const a of [{ id: 'hache', type: 'melee' }, { id: 'toString', type: 'melee', effet: 'toString' }, undefined]) assert.deepEqual(dessinDeLArme(a), {});
  assert.deepEqual(Object.keys(EFFETS_AU_CHOIX).filter(id => !listesDe('fx.attack').weapon.includes(id)), []);
  assert.equal(RESERVE.armes['lance-flammes'].effet, 'flamer');
  assert.ok(!('effet' in RESERVE.armes['revolver-38']), 'rien n’est écrit sur une arme sans choix');
  assert.ok(!('effet' in modifierArme(RESERVE, 'lance-flammes', { effet: '' }).armes['lance-flammes']), 'choix retiré');
});

test('mort : le lance-flammes calcine, l’explosif démembre, le poison emporte un mourant ; un renvoi ouvre une faille', () => {
  const tuer = effet => tir(40, { lancer: 60, patch: { armes: { 'revolver-38': { ...RESERVE.armes['revolver-38'], effet } } } }).filter(([type]) => type === 'fx.death');
  assert.deepEqual(tuer('flamer'), [['fx.death', { ref: 'p:goule', cause: 'fire' }]]);
  assert.deepEqual(tuer('bomb'), [['fx.death', { ref: 'p:goule', cause: 'dismemberment' }]]);
  assert.deepEqual(tuer('slugs'), [['fx.death', { ref: 'p:goule', cause: 'blood' }]]);
  const mourant = marques => scene(['hale', 'goule'], { hale: { pv: 0, etat: 'mourant', marques } });
  const succombe = marques => envois(mourant(marques), s => R.jetMourant(s, { id: 'hale' }, des([90]))).fx;
  assert.deepEqual(succombe(['poisoned']), [['fx.death', { ref: 'pj:hale', cause: 'poison' }]]);
  assert.deepEqual(succombe(['ablaze', 'poisoned']), [['fx.death', { ref: 'pj:hale', cause: 'fire' }]]);
  assert.deepEqual(succombe(undefined), [['fx.death', { ref: 'pj:hale', cause: 'blood' }]]);
  const { apres, fx } = envois(scene(), s => R.renvoyerCreature(s, { id: 'goule' }));
  assert.deepEqual(fx, [['fx.death', { ref: 'p:goule', cause: 'banished' }]]);
  assert.equal(R.participant(apres, 'goule').etat, 'mort');
  const brule = scene(['hale', 'goule'], { goule: { pv: 0, etat: 'mort', marques: ['ablaze'] } });
  assert.deepEqual(causesDesMorts(brule, { ...brule }), [], 'un mort ne remeurt pas');
  assert.deepEqual(envois(apres, s => R.recharger({ ...s, participants: s.participants.map(p => ({ ...p, munitions: 1 })) }, { id: 'hale' })).fx,
    [['fx.action', { ref: 'pj:hale', action: 'reload' }]], 'seul le fait nouveau part');
});

test('renvoi : créature seulement, jamais au milieu d’une action ; au tour de la créature, on passe au suivant', () => {
  for (const [avant, id] of [[scene(), 'hale'], [scene(), 'inconnu'], [R.tirer(scene(), { tireurId: 'hale', cibleId: 'goule', distance: 5 }, des([40])), 'goule']]) {
    const apres = R.renvoyerCreature(avant, { id });
    assert.equal(apres.journal.at(-1).type, 'erreur');
    assert.equal(apres.participants, avant.participants);
  }
  const s = scene(['goule', 'loup-garou', 'hale'], { });
  const auTourDuLoup = R.passerTour(s);
  const actif = R.acteurCourant(auTourDuLoup);
  assert.equal(actif.kind, 'CREATURE');
  assert.notEqual(R.acteurCourant(R.renvoyerCreature(auTourDuLoup, { id: actif.id })).id, actif.id);
});

test('rechargement, premiers soins, Chance, apparition : un effet chacun, rien pour un refus', () => {
  const vide = scene(['hale', 'goule'], { hale: { munitions: 1, pv: 5 } });
  assert.deepEqual(envois(vide, s => R.recharger(s, { id: 'hale' })).fx, [['fx.action', { ref: 'pj:hale', action: 'reload' }]]);
  assert.deepEqual(envois(scene(), s => R.recharger(s, { id: 'hale' })).fx, [], 'chargeur plein');
  const recharge = R.recharger(vide, { id: 'hale' });
  assert.deepEqual(envois(recharge, s => R.premiersSoins(s, { id: 'hale' })).fx, [['fx.action', { ref: 'pj:hale', action: 'first-aid' }]]);
  const rate = R.tirer(scene(), { tireurId: 'hale', cibleId: 'goule', distance: 10 }, des([65]));
  const fortune = [['fx.point', { ref: 'pj:hale', point: 'fortune' }]];
  assert.deepEqual(envois(rate, s => R.depenserChanceEnAttente(s, { role: 'attaque' })).fx, fortune);
  const test_ = R.testLibre(scene(), { id: 'hale', competence: 'Esquive' }, des([55]));
  assert.deepEqual(envois(test_, s => R.chanceSurDernierTest(s)).fx, fortune);
  const pauvre = { ...test_, participants: test_.participants.map(p => (p.id === 'hale' ? { ...p, chance: 0 } : p)) };
  assert.deepEqual(envois(pauvre, s => R.chanceSurDernierTest(s)).fx, [], 'Chance refusée');
});

test('Santé mentale : frisson, perte lourde, puis la folie à la place de la perte ; rien si rien n’est perdu', () => {
  const san = (lancer, d100, patch = {}) => envois(scene(['hale', 'goule'], { hale: patch }), s => R.jetSan(s, { id: 'hale', cout: '0/1D20' }, des(d100, lancer))).fx.map(([type, p]) => { assert.deepEqual([type, p.ref], ['fx.point', 'pj:hale']); return p.point; });
  assert.deepEqual(san(3, [90]), ['sanity']);
  assert.deepEqual(san(5, [90, 95]), ['sanity-major'], 'INT ratée : pas de folie');
  assert.deepEqual(san(5, [90, 10]), ['insanity-temporary']);
  assert.deepEqual(san(13, [90, 10]), ['insanity-indefinite'], 'la plus grave l’emporte');
  assert.deepEqual(san(20, [90, 10], { san: 10 }), ['insanity-permanent']);
  assert.deepEqual(san(3, [10]), [], 'jet réussi à coût nul');
  // Une folie ancienne ne se remontre pas à chaque petite perte.
  assert.deepEqual(san(3, [90], { folie: 'temporaire' }), ['sanity']);
  const { fx } = envois(R.commencerRound(R.composerRencontre(RESERVE, ['hale', { id: 'goule', cachee: true }])), s => R.revelerCreature(s, { id: 'goule' }, des([90], 2)));
  assert.deepEqual(fx, [['fx.trait', { ref: 'p:goule', trait: 'reveal' }], ['fx.point', { ref: 'pj:hale', point: 'sanity' }]]);
});

test('marques : posées et retirées par le MJ, avec celle de l’état ; un mort ne porte rien', () => {
  let s = R.basculerMarque(scene(), { id: 'hale', marque: 'ablaze', libelle: 'En feu' });
  s = R.basculerMarque(s, { id: 'hale', marque: 'prone' });
  const marques = (etat, id = 'hale') => etatPionDe(R.participant(etat, id)).markers;
  assert.deepEqual(marques(s), ['ablaze', 'prone']);
  assert.match(s.journal.at(-2).texte, /En feu/);
  assert.deepEqual(marques(R.basculerMarque(s, { id: 'hale', marque: 'ablaze' })), ['prone']);
  assert.deepEqual(etatPionDe({ ...R.participant(s, 'hale'), etat: 'mourant' }).markers, ['dying', 'ablaze', 'prone']);
  assert.deepEqual(etatPionDe({ ...R.participant(s, 'hale'), etat: 'mort' }).markers, []);
  assert.deepEqual(etatPionDe({ ...R.participant(s, 'hale'), marques: ['inconnue'] }).markers, []);
});

test('montrer : chaque pouvoir et chaque geste envoie son dessin, vers sa cible quand il en a une', () => {
  for (const nom of [...Object.keys(POUVOIRS_CTHULHU), ...Object.keys(GESTES_CTHULHU)]) {
    const montrer = cibleId => envois(scene(), s => R.montrerSurLaCarte(s, { id: 'goule', nom, cibleId })).fx;
    const vers = montrer('hale');
    assert.equal(vers.length, 1, nom);
    assert.ok(JSON.stringify(vers).includes('pj:hale'), nom);
    if (!cibleRequise(nom)) assert.equal(montrer(null).length, 1, `${nom} sans cible`);
  }
  const fx = (nom, cibleId = null) => envois(scene(), s => R.montrerSurLaCarte(s, { id: 'hale', nom, cibleId })).fx;
  assert.deepEqual(fx('Arme de Yith qui fond', 'goule'), [['fx.attack', { ...base, outcome: 'miss', weapon: 'yith', mishap: 'melt' }]]);
  assert.deepEqual(fx('Rater un sort'), [['fx.spell', { casterRef: 'pj:hale', outcome: 'failed', domain: 'mythos' }]]);
  assert.deepEqual(fx('Invoquer une créature'), [['fx.spell', { casterRef: 'pj:hale', outcome: 'cast', domain: 'mythos', form: 'summon' }]]);
  assert.deepEqual(fx('Pouvoir inventé'), []);
  const avant = scene();
  assert.equal(R.montrerSurLaCarte(avant, { id: 'hale', nom: 'Viser' }).participants, avant.participants, 'aucune règle appliquée');
});

test('montrables : les pouvoirs de la fiche du livre, tous pour une créature du MJ, les gestes du tireur s’il tire', () => {
  const de = (id, arme) => { const s = scene(['hale', id].filter((x, i, l) => l.indexOf(x) === i)); const p = R.participant(s, id); return montrablesDe(p, arme === undefined ? s.armes[p.armeTir] : arme); };
  const communs = ['Se mettre à couvert', 'Lancer un sort', 'Rater un sort', 'Invoquer une créature'];
  assert.deepEqual(de('goule'), communs);
  assert.deepEqual(de('polype-volant').slice(0, 2), ['Bourrasque', 'Invisibilité']);
  assert.ok(de('hale').includes('Arme enrayée') && !de('hale').includes('Arme de Yith qui fond'));
  assert.ok(de('grande-race-de-yith').includes('Arme de Yith qui fond'));
  assert.deepEqual(de('spectre'), [...Object.keys(POUVOIRS_CTHULHU), ...communs]);
});

test('explosion multi-cibles : chaque cible reçoit son fx.attack, et la mort de la 2e cible a la cause dismemberment', () => {
  // Effet 6 : envoi carte d'une explosion touchant deux cibles (tranche 0 et tranche 1).
  let s = R.declencher(scene(['hale', 'goule', 'profond']), { auteurId: 'hale', armeId: 'mine-antipersonnel' });
  s = R.choisirEnAttente(s, { zone: [{ id: 'goule', tranche: 0 }, { id: 'profond', tranche: 1 }] });
  const { fx } = envois(s, x => R.resoudreEnAttente(x, des([30], 6))); // 6 -> goule (6), profond (6÷2−1 = 2)
  assert.deepEqual(fx, [
    ['fx.attack', { attackerRef: 'pj:hale', targetRef: 'p:goule', outcome: 'hit', damage: 6, weapon: 'bomb' }],
    ['fx.attack', { attackerRef: 'pj:hale', targetRef: 'p:profond', outcome: 'hit', damage: 2, weapon: 'bomb' }]
  ]);

  // Effet 7 : mort immédiate des deux cibles dans la même explosion -> dismemberment sur la 1re ET la 2e cible.
  let sMort = R.declencher(scene(['hale', 'goule', 'profond']), { auteurId: 'hale', armeId: 'mine-antipersonnel' });
  sMort = R.choisirEnAttente(sMort, { zone: [{ id: 'goule', tranche: 0 }, { id: 'profond', tranche: 0 }] });
  const { apres: apresMort, fx: fxMort } = envois(sMort, x => R.resoudreEnAttente(x, des([], 20)));
  assert.deepEqual(causesDesMorts(sMort, apresMort), [['goule', 'dismemberment'], ['profond', 'dismemberment']]);
  assert.deepEqual(fxMort.filter(([type]) => type === 'fx.death'), [
    ['fx.death', { ref: 'p:goule', cause: 'dismemberment' }],
    ['fx.death', { ref: 'p:profond', cause: 'dismemberment' }]
  ]);
});

test('dessins automatiques bomb, flamer et shock des armes du lot 4 (sans choix effet du MJ)', () => {
  // Effet 8 : sur la réserve de départ brute (sans modifierArme), les armes du lot 4 portent leurs dessins automatiques.
  const depart = reserveDeDepart();
  for (const id of ['baton-de-dynamite', 'mine-antipersonnel', 'grenade-a-main']) {
    assert.deepEqual(dessinDeLArme(depart.armes[id]), { weapon: 'bomb' }, id);
  }
  for (const id of ['lance-flammes', 'cocktail-molotov', 'pistolet-lance-fusees']) {
    assert.deepEqual(dessinDeLArme(depart.armes[id]), { weapon: 'flamer' }, id);
  }
  for (const id of ['cable-electrique-220-volts', 'matraque-electrique', 'pistolet-electrique']) {
    assert.deepEqual(dessinDeLArme(depart.armes[id]), { weapon: 'shock' }, id);
  }
  // Vérification par le vrai chemin de la rencontre (tir + mêlée) sans surcharge effet :
  const r = ajouterProfil(depart, { ...HALE, competences: { ...HALE.competences, Lancer: 60 }, armeTir: 'cocktail-molotov', armeMelee: 'matraque-electrique' });
  const init = R.commencerRound(R.composerRencontre(r, ['hale', 'profond']));
  const feu = R.tirer(init, { tireurId: 'hale', cibleId: 'profond', distance: 6, portee: 10 }, des([20]));
  const fxFeu = envois(feu, x => R.resoudreEnAttente(x, des([], 4))).fx;
  assert.equal(fxFeu[0][1].weapon, 'flamer');
  const choc = R.attaquerMelee(init, { attaquantId: 'hale', cibleId: 'profond', mode: 'sansReaction' }, des([20]));
  const fxChoc = envois(choc, x => R.resoudreEnAttente(x, des([], 2))).fx;
  assert.equal(fxChoc[0][1].weapon, 'shock');
});
