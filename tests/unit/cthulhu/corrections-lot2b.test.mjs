// Cthulhu 7e, corrections du lot 2 (tir) après contre-vérification : arc, panne dans la mêlée, armes de David, +50 en DEX,
// viser, cadence 1/N, réparation, arbalète, une balle et tirer dans la foulée (Manuel du Gardien p. 100, 102-104, 404-405).
// Joués par la rencontre, dés saisis par le MJ (`fournisseurStrict`).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as R from '../../../cthulhu/rencontre.js';
import { ajouterArme, ajouterProfil } from '../../../cthulhu/profils.js';
import { reserveDeDepart, completerDepuisDepart } from '../../../cthulhu/donnees-depart.js';
import { fournisseurStrict, planResolution } from '../../../cthulhu/saisie-des.js';

const PJ = (id, nom, extra = {}) => ({ id, nom, kind: 'PJ', chance: 70, carac: { FOR: 55, CON: 60, TAI: 55, DEX: 80, APP: 60, INT: 70, POU: 65, EDU: 65 },
  competences: { 'Corps à corps': 50, Arcs: 60, Fusils: 60, 'Armes de poing': 60, Mécanique: 30, Esquive: 50 }, armeMelee: 'couteau-grand', armeTir: 'arc', ...extra });
let RESERVE = reserveDeDepart();
for (const p of [PJ('hale', 'Margaret Hale'), PJ('allie', 'Allié bas', { chance: 20 }), PJ('autre', 'Allié haut', { chance: 80 })]) RESERVE = ajouterProfil(RESERVE, p);

const scene = (armeTir = 'arc', ids = ['hale', 'ghast']) => {
  const s = R.commencerRound(R.composerRencontre(RESERVE, ids));
  const arme = RESERVE.armes[armeTir];
  return { ...s, participants: s.participants.map(p => (p.id === 'hale' ? { ...p, armeTir, munitions: arme.capacite } : p)), armes: { ...s.armes, [armeTir]: arme } };
};
const textes = s => s.journal.map(j => j.texte).join('\n');
const tirer = (s, jet, params = {}) => R.tirer(s, { tireurId: 'hale', cibleId: 'ghast', distance: 10, ...params }, fournisseurStrict({ d100: [jet] }));

// ---------------------------------------------------------------------------
// 1. Arc : cadence 1 = une attaque par round (p. 404-405)
// ---------------------------------------------------------------------------

test('arc : tire à chaque round, sans recharger (cadence 1, p. 404-405)', () => {
  let s = scene('arc');
  s = R.resoudreEnAttente(tirer(s, 90), fournisseurStrict());
  s = R.commencerRound(s);
  const e = tirer(s, 90);
  assert.ok(e.enAttente, 'second tir au round suivant');
  assert.doesNotMatch(textes(e), /plus de munitions/);
});

// ---------------------------------------------------------------------------
// 3. Arme créée par David : jamais complétée d'après le catalogue
// ---------------------------------------------------------------------------

test('arme de David d’avant le lot dont l’identifiant tombe sur une arme du tableau : relue telle quelle', () => {
  const brute = JSON.parse(JSON.stringify({ version: 1, profils: [], armes: {
    arc: { id: 'arc', nom: 'Arc', competence: 'Arcs', des: '1D8', type: 'feu', portee: 20, capacite: 1 },
    hache: { id: 'hache', nom: 'Hache', competence: 'Haches', des: '1D6', type: 'melee' } } }));
  const relue = completerDepuisDepart(brute);
  for (const id of ['arc', 'hache']) {
    assert.equal(Object.hasOwn(relue.armes[id], 'panne'), false, `${id} : pas de panne ajoutée`);
    assert.equal(Object.hasOwn(relue.armes[id], 'categorie'), false, `${id} : pas de catégorie ajoutée`);
  }
});

test('copie d’une arme du lot 1 : complétée à la lecture, la valeur de David est gardée', () => {
  const brute = JSON.parse(JSON.stringify({ version: 1, profils: [], armes: {
    'revolver-38': { id: 'revolver-38', nom: 'Revolver 38', competence: 'Armes de poing', des: '1D10', type: 'feu', portee: 15, capacite: 6, mecanisme: null } } }));
  const relue = completerDepuisDepart(brute);
  assert.equal(relue.armes['revolver-38'].panne, 100);
  assert.equal(relue.armes['revolver-38'].mecanisme, null, 'valeur de David (vidée) gardée');
});

// ---------------------------------------------------------------------------
// 2. Panne + maladresse + « pire » dans la mêlée : le tir garde sa tranche, sa munition, ses natures
// ---------------------------------------------------------------------------

const pireSurAllie = params => {
  const s = scene('calibre-12-2c', ['hale', 'allie', 'ghast']);
  let e = tirer(s, 100, { distance: 30, dansMelee: true, ...params });
  assert.equal(e.enAttente.panne, true);
  assert.equal(e.enAttente.allieTouche, 'allie', 'allié de plus basse Chance');
  e = R.choisirEnAttente(e, { choixPanne: 'pire' });
  return { e, plan: planResolution(e) };
};

test('panne + maladresse + pire sur un allié : plombs à 30 m = 1D6 (tranche gardée), pas 4D6', () => {
  const { plan } = pireSurAllie({});
  assert.deepEqual(plan.champsDegats.map(c => c.expression), ['1D6']);
});

test('panne + maladresse + pire sur un allié : balle pleine du calibre 12 = 1D10+6', () => {
  const { plan } = pireSurAllie({ munition: 'balle' });
  assert.deepEqual(plan.champsDegats.map(c => c.expression), ['1D10+6']);
});

test('panne + maladresse + pire sur un allié : la nature du coup (argent) reste, et l’allié la subit', () => {
  const { e } = pireSurAllie({ natures: ['argent'] });
  assert.deepEqual(e.enAttente.natures, ['argent']);
});

// ---------------------------------------------------------------------------
// 4. +50 en DEX : seulement les armes à feu prêtes à tirer (p. 100), pas l'arc ni l'arbalète
// ---------------------------------------------------------------------------

const dexDuRound = (armeTir, id = 'hale') => {
  let s = scene(armeTir);
  s = { ...s, participants: s.participants.map(p => (p.id === 'hale' ? { ...p, armeFeuPrete: true } : p)) };
  return R.commencerRound(s).ordre.find(o => o.id === id).dex;
};

test('DEX +50 : une arme à feu prête à tirer, pas un arc ni une arbalète', () => {
  assert.equal(dexDuRound('revolver-38'), 130, 'revolver prêt : DEX 80 + 50');
  assert.equal(dexDuRound('arc'), 80);
  assert.equal(dexDuRound('arbalete'), 80);
});

// ---------------------------------------------------------------------------
// 5. Viser prend le round (p. 100, 104)
// ---------------------------------------------------------------------------

const auTourDe = (s, id) => ({ ...s, indexTour: s.ordre.findIndex(o => o.id === id) });

test('viser : refusé si le tireur a déjà agi dans ce round', () => {
  const s = auTourDe(scene('arc'), 'hale');
  const apresTir = R.annulerEnAttente(tirer(s, 90));
  const e = R.viser(apresTir, { id: 'hale' });
  assert.equal(R.participant(e, 'hale').vise ?? null, null);
  assert.match(textes(e), /déjà agi/);
  const apresRecharge = R.viser(R.recharger({ ...s, participants: s.participants.map(p => (p.id === 'hale' ? { ...p, armeTir: 'revolver-38', munitions: 2 } : p)), armes: { ...s.armes, 'revolver-38': RESERVE.armes['revolver-38'] } }, { id: 'hale' }), { id: 'hale' });
  assert.equal(R.participant(apresRecharge, 'hale').vise ?? null, null, 'après une recharge aussi');
});

test('viser : le tir du même round est refusé, celui du round suivant a son dé bonus', () => {
  let s = R.viser(auTourDe(scene('arc'), 'hale'), { id: 'hale' });
  const meme = tirer(auTourDe(s, 'hale'), 90);
  assert.equal(meme.enAttente, null, 'pas de tir dans le round passé à viser');
  assert.match(textes(meme), /passé son round à viser/);
  s = auTourDe(R.commencerRound(s), 'hale');
  assert.equal(tirer(s, 90).enAttente.attaque.net, 1, 'un dé bonus au round suivant');
});

test('viser : un test libre est peut-être une action, le livre ne le dit pas : la visée est gardée et le journal le dit', () => {
  let s = R.viser(auTourDe(scene('arc'), 'hale'), { id: 'hale' });
  s = auTourDe(R.commencerRound(s), 'hale');
  s = R.testLibre(s, { id: 'hale', competence: 'Esquive' }, fournisseurStrict({ d100: [50] }));
  assert.ok(R.participant(s, 'hale').vise, 'visée gardée');
  assert.match(textes(s), /ne dit pas si ce test est une action/);
});

// ---------------------------------------------------------------------------
// 6. Cadence 1/N : un round entier de chargement par round (p. 404)
// ---------------------------------------------------------------------------

const POUDRE = 'pistolet-a-poudre-noire'; // cadence 1/4 : trois rounds entiers pour charger
const videDe = (armeTir = POUDRE) => ({ ...scene(armeTir), participants: scene(armeTir).participants.map(p => (p.id === 'hale' ? { ...p, munitions: 0 } : p)) });
const faits = s => R.participant(s, 'hale').rechargement?.faits ?? 0;

test('cadence 1/N : trois clics « Recharger » dans le même round ne comptent qu’un round', () => {
  let s = videDe();
  s = R.recharger(R.recharger(R.recharger(s, { id: 'hale' }), { id: 'hale' }), { id: 'hale' });
  assert.equal(faits(s), 1);
  assert.equal(R.participant(s, 'hale').munitions, 0, 'pas prête');
  assert.match(textes(s), /déjà chargé .* ce round/);
  s = R.recharger(R.commencerRound(s), { id: 'hale' });
  assert.equal(faits(s), 2);
});

test('cadence 1/N : une autre action remet le compte des rounds entiers à zéro (p. 404)', () => {
  let s = R.recharger(videDe(), { id: 'hale' });
  s = R.commencerRound(s);
  s = auTourDe(s, 'hale');
  s = R.resoudreEnAttente(R.attaquerMelee(s, { attaquantId: 'hale', cibleId: 'ghast', mode: 'esquiver' }, fournisseurStrict({ d100: [90, 90] })), fournisseurStrict());
  assert.equal(R.participant(s, 'hale').rechargement ?? null, null, 'chargement interrompu');
  assert.match(textes(s), /repartent de zéro/);
  s = R.recharger(R.commencerRound(s), { id: 'hale' });
  assert.equal(faits(s), 1, 'recommence au premier round');
});

test('cadence 1/N : un chargement mené jusqu’au bout sans autre action rend l’arme prête', () => {
  let s = videDe();
  for (let i = 0; i < 3; i++) s = R.recharger(i ? R.commencerRound(s) : s, { id: 'hale' });
  assert.equal(R.participant(s, 'hale').munitions, 1);
});

// ---------------------------------------------------------------------------
// 7. Réparation : la compétence proposée est celle que le moteur prendrait (la plus haute)
// ---------------------------------------------------------------------------

test('réparation : la compétence proposée par défaut est la plus haute, et c’est celle que le moteur teste', () => {
  const enrayee = mecanique => {
    const s = scene('automatique-45');
    return { ...s, participants: s.participants.map(p => (p.id === 'hale'
      ? { ...p, competences: { ...p.competences, Mécanique: mecanique, 'Armes de poing': 55 }, armesEnrayees: ['automatique-45'],
        reparation: { armeId: 'automatique-45', rounds: 1, faits: 1, dernierRound: 0 } } : p)) };
  };
  for (const [mecanique, attendue] of [[30, 'Armes de poing'], [80, 'Mécanique']]) {
    const s = enrayee(mecanique);
    const hale = R.participant(s, 'hale');
    assert.equal(R.competenceDeReparation(hale, s.armes['automatique-45']), attendue);
    assert.match(textes(R.reparer(s, { id: 'hale' }, fournisseurStrict({ d100: [99] }))), new RegExp(`${attendue} [(]réparer`));
  }
});

// ---------------------------------------------------------------------------
// 8. Arbalète (cadence 1/2) : un round entier pour charger, pas « deux balles »
// ---------------------------------------------------------------------------

test('arbalète rechargée : le journal parle de la cadence 1/2 (p. 404), pas de deux balles', () => {
  const s = R.recharger(videDe('arbalete'), { id: 'hale' });
  assert.equal(R.participant(s, 'hale').munitions, 1);
  assert.doesNotMatch(textes(s), /deux balles/);
  assert.match(textes(s), /cadence 1\/2.*p\. 404/);
});

// ---------------------------------------------------------------------------
// 9. Une balle dans la chambre et tirer dans la foulée : un dé malus (p. 100)
// ---------------------------------------------------------------------------

test('une balle et tir dans la foulée : arme vide, un dé malus compté une fois, la balle chargée est la balle tirée', () => {
  const s = videDe('revolver-38');
  assert.match(textes(tirer(s, 50)), /plus de munitions/, 'sans la règle : refusé');
  const e = tirer(s, 50, { foulee: true });
  assert.equal(e.enAttente.attaque.net, -1, 'un seul dé malus');
  assert.equal(R.participant(e, 'hale').munitions, 0, 'une balle chargée, une balle tirée');
  assert.match(textes(e), /dans la foulée.*1 dé malus.*p\. 100/);
  const avecAbri = tirer(s, 50, { foulee: true, couvert: true });
  assert.equal(avecAbri.enAttente.attaque.net, -2, 'le malus s’ajoute à celui de l’abri');
});

test('une balle et tir dans la foulée : refusé si le chargeur est plein ou si l’arme veut des rounds entiers (cadence 1/N)', () => {
  const plein = tirer(scene('revolver-38'), 50, { foulee: true });
  assert.equal(plein.enAttente, null);
  assert.match(textes(plein), /chargeur plein/);
  const lente = tirer(videDe(POUDRE), 50, { foulee: true });
  assert.equal(lente.enAttente, null);
  assert.match(textes(lente), /rounds entiers/);
});

// ---------------------------------------------------------------------------
// 10. Tests renforcés : ils rougissent quand on casse l'effet
// ---------------------------------------------------------------------------

const gabarit = (id, force, taille) => ({ id, nom: id, kind: 'CREATURE', carac: { FOR: force, CON: 50, TAI: taille, DEX: 50, INT: 10, POU: 10 }, competences: { 'Corps à corps': 30, Esquive: 20 } });
for (const p of [gabarit('c-moins-2', 32, 32), gabarit('c-moins-1', 33, 32), gabarit('c-3', 142, 142), gabarit('c-4', 143, 142),
  { id: 'rival', nom: 'Rival chanceux', kind: 'PJ', camp: 'ennemi', chance: 5, carac: { FOR: 50, CON: 50, TAI: 50, DEX: 50, INT: 50, POU: 50 }, competences: { 'Corps à corps': 30, Esquive: 20 } },
  { id: 'passant', nom: 'Passant neutre', kind: 'PJ', camp: 'neutre', chance: 3, carac: { FOR: 50, CON: 50, TAI: 50, DEX: 50, INT: 50, POU: 50 }, competences: { 'Corps à corps': 30, Esquive: 20 } }]) RESERVE = ajouterProfil(RESERVE, p);

test('visée : effacée par une recharge, le tir du round suivant n’a plus son dé bonus', () => {
  const partiel = s => ({ ...s, participants: s.participants.map(p => (p.id === 'hale' ? { ...p, armeTir: 'revolver-38', munitions: 2 } : p)), armes: { ...s.armes, 'revolver-38': RESERVE.armes['revolver-38'] } });
  let s = R.viser(auTourDe(partiel(scene('revolver-38')), 'hale'), { id: 'hale' });
  assert.ok(R.participant(s, 'hale').vise, 'visée posée');
  s = R.commencerRound(s);
  assert.equal(tirer(auTourDe(s, 'hale'), 50).enAttente.attaque.net, 1, 'sans recharge : le dé bonus est là');
  s = R.recharger(auTourDe(s, 'hale'), { id: 'hale' });
  assert.equal(R.participant(s, 'hale').vise ?? null, null, 'visée effacée');
  assert.equal(tirer(s, 50).enAttente.attaque.net, 0, 'après la recharge : plus de dé bonus');
});

test('taille de la cible : les seuils exacts, carrure −2 (dé malus) et 4 (dé bonus), pas un cran plus loin', () => {
  const s = scene('arc', ['hale', 'c-moins-2', 'c-moins-1', 'c-3', 'c-4']);
  const net = cibleId => tirer(s, 50, { cibleId }).enAttente.attaque.net;
  assert.deepEqual([R.participant(s, 'c-moins-2').carrure, R.participant(s, 'c-moins-1').carrure, R.participant(s, 'c-3').carrure, R.participant(s, 'c-4').carrure], [-2, -1, 3, 4]);
  assert.deepEqual([net('c-moins-2'), net('c-moins-1'), net('c-3'), net('c-4')], [-1, 0, 0, 1]);
});

test('maladresse dans la mêlée : l’allié touché est du camp du tireur, jamais un ennemi ni un neutre de plus basse Chance', () => {
  const s = scene('arc', ['hale', 'allie', 'autre', 'rival', 'passant', 'ghast']);
  const e = tirer(s, 100, { distance: 10, dansMelee: true });
  assert.equal(e.enAttente.allieTouche, 'allie', 'Chance 20 : la plus basse de son camp (le rival est à 5, le passant à 3)');
});

test('fusil de chasse : 24 points fixes à courte portée même quand le maximum des dés est autre (calibres 10 et 16)', () => {
  for (const calibre of ['calibre-10-2c', 'calibre-16-2c']) {
    const e = tirer(scene(calibre), 5, { distance: 9 });
    const plan = planResolution(e);
    assert.deepEqual(plan.champsDegats, [], `${calibre} : aucun dé`);
    assert.equal(plan.degatsFixes, 24, calibre);
  }
});

test('fusil de chasse : balle pleine du calibre 16 = 1D10+5, empalement 15 au maximum plus le jet', () => {
  const s = scene('calibre-16-2c');
  const ordinaire = tirer(s, 40, { distance: 30, munition: 'balle' });
  assert.deepEqual(planResolution(ordinaire).champsDegats.map(c => c.expression), ['1D10+5']);
  const extreme = tirer(s, 5, { distance: 30, munition: 'balle' });
  const plan = planResolution(extreme);
  assert.deepEqual(plan.champsDegats.map(c => [c.cle, c.expression]), [['empalement', '1D10+5']]);
  const apres = R.resoudreEnAttente(extreme, fournisseurStrict({ lancers: [7] }));
  assert.match(textes(apres), /empalement : 15 max \+ 7.*= 22/);
});
