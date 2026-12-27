// Lot 4 de la liste commune d'effets : ce que L'Ombre du Seigneur Démon envoie à la carte pour un coup, un sort, la folie, la corruption, la
// destinée, une mort ou un pouvoir montré par le MJ (contrat §9.2 à §9.9). Chaque message envoyé est validé contre le contrat.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as R from '../../../ombre/rencontre.js';
import { creerReserve, ajouterProfil } from '../../../ombre/profils.js';
import { DEMENCES } from '../../../ombre/regles.js';
import { BESTIAIRE } from '../../../ombre/donnees/bestiaire.js';
import { SORTS } from '../../../ombre/donnees/sorts.js';
import { creerLiaisonCarte, causesDesMorts, etatPionDe } from '../../../ombre/projection-carte.js';
import { TRADITIONS_OMBRE, cibleRequise, dessinDeLAttaque, montrablesDe } from '../../../ombre/effets-carte.js';
import { validerMessage } from '../../fixtures/liaison-carte-exemples.mjs';

/** Dés en file par type ; un dé manquant arrête le test. */
const des = (files = {}) => {
  const tirer = type => () => { const v = files[type]?.shift(); if (v === undefined) throw new RangeError(`dé manquant : ${type}`); return v; };
  return { d20: tirer('d20'), d6: tirer('d6'), d3: tirer('d3'), lancer: tirer('lancer') };
};
const creature = (nom, id) => ({ ...BESTIAIRE.find(c => c.nom === nom), id });
const sort = tradition => SORTS.find(s => s.tradition === tradition && s.type === 'attaque' && !s.zone && s.rang <= 1) ?? SORTS.find(s => s.tradition === tradition);
const LYNA = { id: 'lyna', nom: 'Lyna', kind: 'PJ', camp: 'pj', sante: 14, vitesse: 10, gabarit: '1', folie: 0, corruption: 0, perception: 10,
  attributs: { force: 12, agilite: 12, intellect: 13, volonte: 11 },
  attaques: [{ nom: 'Arc', type: 'distance', bonus: 4, avantages: 0, degats: '1d6' }, { nom: 'Dague', type: 'melee', bonus: 4, avantages: 0, degats: '1d3' }, { nom: 'Dague', type: 'distance', bonus: 4, avantages: 0, degats: '1d3' },
    { nom: 'Torche', type: 'melee', bonus: 4, avantages: 0, degats: '1d6' }] };
const BRAN = { ...LYNA, id: 'bran', nom: 'Bran' };
const EN_SCENE = [LYNA, BRAN, creature('Gobelin', 'gob'), creature('Reen', 'reen'), creature('Dragon', 'dragon'), creature('Fantôme', 'fantome'), creature('Chasseur de Têtes Homours', 'homours')];
const RESERVE = EN_SCENE.reduce((r, p) => ajouterProfil(r, p), creerReserve());
const scene = (patch = {}) => {
  const s = R.commencerCombat(R.composerRencontre(RESERVE, EN_SCENE.map(p => ({ profilId: p.id }))), des({ d3: [1, 1, 1, 1] }));
  return { ...s, participants: s.participants.map(p => ({ ...p, ...patch[p.id] })) };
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
const coup = (attaque, plus = {}, jet = { d20: [15], lancer: [2] }) => envois(scene(), s => R.attaquer(s, { attaquantId: 'lyna', cibleId: 'gob', attaque, ...plus }, des(jet))).fx;

test('arme : l’arc tire, la dague ne vole que lancée, la torche brûle ; l’abri part avec le coup', () => {
  const base = { attackerRef: 'pj:lyna', targetRef: 'p:gob', outcome: 'hit', damage: 2 };
  assert.deepEqual(coup(0), [['fx.attack', { ...base, weapon: 'arrow' }]]);
  assert.deepEqual(coup(1), [['fx.attack', base]]);
  assert.deepEqual(coup(2), [['fx.attack', { ...base, weapon: 'thrown' }]]);
  assert.deepEqual(coup(3), [['fx.attack', { ...base, element: 'fire' }]]);
  assert.deepEqual(coup(0, { abri: 'mineur' }, { d20: [4], d6: [3] }), [['fx.attack', { attackerRef: 'pj:lyna', targetRef: 'p:gob', outcome: 'miss', weapon: 'arrow', defence: 'cover' }]]);
  assert.deepEqual(coup(0, { abri: 'total' }), [], 'attaque impossible : rien');
  assert.deepEqual(dessinDeLAttaque({ nom: 'arbalète', type: 'distance' }), { weapon: 'arrow' }, 'nom saisi au formulaire, sans majuscule');
  assert.deepEqual(dessinDeLAttaque({ nom: 'Appendices suintants', type: 'melee' }), { weapon: 'tentacles', element: 'corrosion' });
  assert.deepEqual(dessinDeLAttaque({ nom: 'Arme inventée', type: 'melee' }), {});
});

test('sort : la tradition part avec sa cible, raté ou non, sans faux coup', () => {
  for (const tradition of ['feu', 'runique', 'telekinesie'].filter(sort)) {
    const s = sort(tradition);
    const avecSort = scene({ lyna: { magie: { puissance: 4, sorts: [{ id: s.id, rang: s.rang }] }, reserveSorts: { [s.id]: 3 } } });
    const lancer = d20 => envois(avecSort, e => R.lancerSortEnCombat(e, { lanceurId: 'lyna', sort: s, cibleId: 'gob' }, des({ d20: [d20], d6: [1, 1], lancer: [1, 1] }))).fx;
    const domain = TRADITIONS_OMBRE[tradition].effet;
    const partis = lancer(20);
    assert.deepEqual(partis, [['fx.spell', { casterRef: 'pj:lyna', outcome: 'cast', domain, targets: [{ ref: 'p:gob' }] }]], tradition);
    if (s.type === 'attaque') assert.equal(lancer(1)[0][1].outcome, 'failed', tradition);
  }
});

test('concentration : tenue, elle tourne ; rompue, elle se brise ; sans concentration, rien', () => {
  const s = SORTS.find(x => x.dureeNorm?.type === 'concentration' && x.tradition);
  const effet = { sortId: s.id, nom: s.nom, lanceurId: 'lyna', debutRound: 1, finRound: 2, maxRounds: 6, concentration: true, finie: false, duree: { type: 'rounds', n: 1 } };
  const depart = scene({ lyna: { magie: { puissance: 5, sorts: [{ id: s.id, rang: s.rang }] }, reserveSorts: { [s.id]: 1 }, effets: [effet] } });
  const forme = r => r.fx.map(([type, p]) => [type, p.form, p.domain]);
  const domain = TRADITIONS_OMBRE[s.tradition].effet;
  assert.deepEqual(forme(envois(depart, e => R.seConcentrerSur(e, { lanceurId: 'lyna', sortId: s.id }))), [['fx.spell', 'concentrate', domain]]);
  assert.deepEqual(forme(envois(depart, e => R.testerConcentration(e, { id: 'lyna' }, des({ d20: [18] })))), [['fx.spell', 'concentrate', domain]]);
  assert.deepEqual(forme(envois(depart, e => R.testerConcentration(e, { id: 'lyna' }, des({ d20: [2] })))), [['fx.spell', 'concentrate-broken', domain]]);
  assert.deepEqual(envois(scene(), e => R.testerConcentration(e, { id: 'lyna' }, des({ d20: [2] }))).fx, []);
});

test('Folie, démence, Corruption et Marque des ténèbres ; un PNJ ne montre pas sa Corruption', () => {
  const points = r => r.fx.filter(([type]) => type === 'fx.point').map(([, p]) => p.point);
  assert.deepEqual(points(envois(scene(), s => R.gagnerFolieEnCombat(s, { id: 'lyna', gain: 1 }, des()))), ['madness']);
  const vues = new Set();
  for (let d20 = 1; d20 <= 20; d20++) {
    const [point, ...reste] = points(envois(scene({ lyna: { folie: 10 } }), s => R.gagnerFolieEnCombat(s, { id: 'lyna', gain: 5 }, des({ d20: [d20] }))));
    assert.match(point, /^madness-/, `jet ${d20}`);
    assert.deepEqual(reste, []);
    vues.add(point);
  }
  assert.equal(vues.size, DEMENCES.length);
  const corrompre = (id, d20) => points(envois(scene(), s => R.gagnerCorruptionEnCombat(s, { id, gain: 3 }, des({ d20 }))));
  assert.deepEqual(corrompre('lyna', [15]), ['blight']);
  assert.deepEqual(corrompre('lyna', [1, 7]), ['blight', 'dark-mark']);
  assert.deepEqual(corrompre('gob', [1, 7]), []);
});

test('destinée : agonie, mort et rétablissement ; un jet sans changement ne montre rien', () => {
  const finDeRound = (etat, d6) => envois({ ...scene({ lyna: { etat, degats: 14, afflictions: etat === 'agonise' ? ['vulnerable', 'inconscient'] : ['vulnerable'] } }), round: { ...scene().round, phase: 'fin-de-round' } },
    s => R.finirRound(s, des({ d6: [d6], d3: [1, 1, 1, 1] })));
  const points = r => r.fx.filter(([type]) => type === 'fx.point').map(([, p]) => p);
  assert.deepEqual(points(finDeRound('hors-de-combat', 1)), [{ ref: 'pj:lyna', point: 'doom-dying' }]);
  assert.deepEqual(points(finDeRound('agonise', 1)), [{ ref: 'pj:lyna', point: 'doom-death' }]);
  assert.deepEqual(points(finDeRound('hors-de-combat', 6)), [{ ref: 'pj:lyna', point: 'doom-recovered' }]);
  assert.deepEqual(points(finDeRound('hors-de-combat', 3)), []);
  assert.deepEqual(points(finDeRound('agonise', 3)), []);
});

test('agonise : la marque Mourant, sans le sommeil d’Inconscient ; un simple inconscient garde la sienne', () => {
  const marques = patch => etatPionDe({ ...LYNA, ...patch }).markers;
  assert.deepEqual(marques({ etat: 'agonise', afflictions: ['vulnerable', 'inconscient'] }), ['defenseless', 'dying']);
  assert.deepEqual(marques({ etat: 'inconscient', afflictions: ['inconscient'] }), ['unconscious']);
});

test('stabiliser et action épique ; un soin raté ne montre rien', () => {
  const blesse = scene({ bran: { etat: 'hors-de-combat', degats: 14, afflictions: ['vulnerable'] } });
  const soigner = d20 => envois(blesse, s => R.stabiliser(s, { id: 'lyna', cibleId: 'bran' }, des({ d20: [d20] }))).fx;
  assert.deepEqual(soigner(18), [['fx.action', { ref: 'pj:lyna', action: 'first-aid', targets: [{ ref: 'pj:bran' }] }]]);
  assert.deepEqual(soigner(2), []);
  const s = scene();
  const epique = { ...s, round: { ...s.round, phase: 'rapide-mj', actionsEpiques: { dragon: 2 } } };
  const r = R.utiliserActionEpique(epique, { id: 'dragon' });
  assert.equal(r.ok, true, r.raison);
  assert.deepEqual(envois(epique, () => r.etat).fx, [['fx.action', { ref: 'p:dragon', action: 'epic' }]]);
});

test('première vue : la créature se dévoile une fois, au premier qui la voit', () => {
  const voir = (s, id) => R.premiereVue(s, { id, sourceIds: ['dragon'] }, des({ d20: [18] }));
  const premier = envois(scene(), s => voir(s, 'lyna'));
  assert.deepEqual(premier.fx, [['fx.trait', { ref: 'p:dragon', trait: 'reveal' }]]);
  assert.deepEqual(envois(premier.apres, s => voir(s, 'bran')).fx, []);
  assert.deepEqual(envois(scene(), s => R.premiereVue(s, { id: 'lyna', sourceIds: ['gob'] }, des())).fx, [], 'un gobelin n’effraie personne');
});

test('cause de la mort : explosion du Reen, feu, poison, magie, décapitation, sinon effondrement', () => {
  const cause = (avant, action) => { const r = envois(avant, action); return r.fx.find(([type]) => type === 'fx.death')?.[1].cause; };
  const frapper = (attaque, cibleId = 'gob') => s => R.attaquer(s, { attaquantId: 'lyna', cibleId, attaque }, des({ d20: [19], lancer: [99] }));
  assert.equal(cause(scene(), frapper(1)), 'blood');
  assert.equal(cause(scene(), frapper(3)), 'fire');
  assert.equal(cause(scene(), frapper(1, 'reen')), 'explosion');
  const direct = source => cause(scene(), s => R.lancerDegats(s, { cibleId: 'gob', expression: '9d6', source }, des({ lancer: [99] })));
  assert.deepEqual([direct('feu'), direct('Poisons'), direct('froid'), direct(null)], ['fire', 'poison', 'blood', 'blood']);
  // Un sort réussi, puis ses dégâts lancés à part : la cible se dissipe, sauf si le type des dégâts dit mieux. Un autre mort, ou un sort raté, non.
  const apresSort = (fait, cibleId = 'gob', source = null) => cause({ ...scene(), faits: [{ acte: 'lancerSortEnCombat', id: 'lyna', tradition: 'arcanique', issue: 'lance', cibles: ['gob'], ...fait }] },
    s => R.lancerDegats(s, { cibleId, expression: '9d6', source }, des({ lancer: [99] })));
  assert.deepEqual([apresSort({}), apresSort({ cibles: [] }), apresSort({}, 'gob', 'feu'), apresSort({}, 'homours'), apresSort({ issue: 'rate' })], ['magic', 'magic', 'fire', 'blood', 'blood']);
  assert.equal(cause({ ...scene({ gob: { folie: 9 } }), faits: [{ acte: 'lancerSortEnCombat', id: 'lyna', issue: 'lance', cibles: ['gob'] }] }, s => R.gagnerFolieEnCombat(s, { id: 'gob', gain: 9 }, des({ d20: [1] }))), 'blood', 'mort de démence');
  // Décapitation (ARC p. 90) : montrée d'abord, elle vaut pour le coup qui suit, sur la même cible.
  const annonce = cibleId => R.montrerSurLaCarte(scene(), { id: 'homours', nom: 'Décapitation', cibleId });
  const coupDeHomours = s => R.attaquer(s, { attaquantId: 'homours', cibleId: 'gob', attaque: 0 }, des({ d20: [19], d6: [1, 1, 1], lancer: [99] }));
  assert.deepEqual(envois(scene(), () => annonce('gob')).fx, [], 'l’annonce seule ne montre rien');
  assert.equal(cause(annonce('gob'), coupDeHomours), 'decapitation');
  assert.equal(cause(annonce('reen'), coupDeHomours), 'blood');
  const mort = scene({ gob: { etat: 'mort' } });
  assert.deepEqual(causesDesMorts(mort, frapper(3)(mort)), [], 'déjà mort');
});

test('pouvoirs montrés par le MJ : souffle vers sa cible, trait sur l’auteur, possession sur le possédé', () => {
  const montrer = (id, nom, cibleId = null) => envois(scene(), s => R.montrerSurLaCarte(s, { id, nom, cibleId })).fx;
  assert.ok(montrablesDe(EN_SCENE[4]).includes('Souffle de feu'));
  assert.deepEqual(montrer('dragon', 'Souffle de feu', 'lyna'), [['fx.attack', { attackerRef: 'p:dragon', targetRef: 'pj:lyna', outcome: 'hit', weapon: 'breath', element: 'fire' }]]);
  assert.deepEqual(montrer('fantome', 'Manifestation'), [['fx.trait', { ref: 'p:fantome', trait: 'manifest' }]]);
  assert.deepEqual(montrer('fantome', 'Possession', 'lyna'), [['fx.trait', { ref: 'pj:lyna', trait: 'possession' }]]);
  assert.deepEqual(montrer('dragon', 'Piétinement', 'lyna'), [['fx.trait', { ref: 'p:dragon', trait: 'trample', targets: [{ ref: 'pj:lyna' }] }]]);
  assert.deepEqual(montrer('lyna', 'Arme enrayée', 'gob'), [['fx.attack', { attackerRef: 'pj:lyna', targetRef: 'p:gob', outcome: 'miss', mishap: 'jam' }]]);
  assert.deepEqual(montrer('lyna', 'Recharger l’arme à poudre'), [['fx.action', { ref: 'pj:lyna', action: 'reload' }]]);
  assert.deepEqual(['Souffle de feu', 'Arme enrayée', 'Décapitation', 'Manifestation', 'Viser'].map(cibleRequise), [true, true, true, false, false]);
  assert.deepEqual(montrablesDe({ attaques: [{ nom: 'Fusil', type: 'distance' }, { nom: 'Arbalète de poing', type: 'distance' }] }), ['Viser'], 'ces armes se rechargent dans l’outil');
  assert.deepEqual(montrablesDe({ attaques: [{ nom: 'Canon de bras', type: 'distance' }] }), ['Viser', 'Recharger l’arme à poudre', 'Arme enrayée']);
  assert.deepEqual(montrablesDe({ attaques: [{ nom: 'Épée', type: 'melee' }] }), []);
});
