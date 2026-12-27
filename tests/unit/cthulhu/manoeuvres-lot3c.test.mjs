// Cthulhu 7e, lot 3 corrigé : désavantage durable, désarmer, mains nues, armes au sol, prises, dés du Gardien, Chance du plongeon.
// Manuel du Gardien p. 94 (manœuvres), 98-99 (exemple), 100 (plonger, +50 DEX), 87-89 (dés bonus et malus), 101 et 106 (trois dés malus).
// Tout est joué par la rencontre, dés saisis : un dé que le moteur demande sans qu'il soit prévu fait échouer le test.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as R from '../../../cthulhu/rencontre.js';
import { ajouterProfil } from '../../../cthulhu/profils.js';
import { reserveDeDepart } from '../../../cthulhu/donnees-depart.js';
import { planAction, planResolution, tirerCase } from '../../../cthulhu/saisie-des.js';

const carac = (FOR, TAI, DEX) => ({ FOR, CON: 60, TAI, DEX, APP: 60, INT: 70, POU: 65, EDU: 65 });
const comps = { 'Corps à corps': 60, Esquive: 50, 'Armes de poing': 60, Discrétion: 40 };
let RESERVE = reserveDeDepart();
for (const p of [
  { id: 'alice', nom: 'Alice', kind: 'PJ', chance: 60, carac: carac(50, 60, 80), competences: comps, armeMelee: 'couteau-grand', armeTir: 'revolver-38' },
  { id: 'bruno', nom: 'Bruno', kind: 'PNJ', carac: carac(50, 60, 50), competences: comps, armeMelee: 'couteau-grand', armeTir: 'revolver-38' },
  { id: 'colosse', nom: 'Colosse', kind: 'PNJ', carac: carac(100, 100, 30), competences: comps, armeMelee: 'poing' },
  { id: 'titan', nom: 'Titan', kind: 'PNJ', carac: carac(120, 120, 20), competences: comps, armeMelee: 'poing' },
  { id: 'cora', nom: 'Cora', kind: 'PJ', chance: 50, carac: carac(50, 60, 40), competences: comps, armeMelee: 'poing' },
  { id: 'dina', nom: 'Dina', kind: 'PNJ', carac: carac(50, 60, 45), competences: comps, armeMelee: null, armeTir: 'revolver-38' }
]) RESERVE = ajouterProfil(RESERVE, p);

const scene = ids => R.commencerRound(R.composerRencontre(RESERVE, ids));
const des = (jets = [], lancers = []) => {
  const file = [...jets], l = [...lancers], nets = [];
  return { nets, d100(net) { nets.push(net); if (!file.length) throw new RangeError('d100 manquant'); const jet = file.shift(); return { jet, candidats: [jet] }; },
    lancer() { if (!l.length) throw new RangeError('dé de dégâts manquant'); return l.shift(); } };
};
const texte = s => s.journal.map(j => j.texte).join('\n');
const dernier = s => s.journal.at(-1);
const aller = (s, id) => { while (R.acteurCourant(s)?.id !== id) s = R.passerTour(s); return s; };
const avec = (s, id, changement) => ({ ...s, participants: s.participants.map(p => (p.id === id ? { ...p, ...changement } : p)) });
const manoeuvrer = (s, params, jets) => R.manoeuvrer(s, { attaquantId: 'alice', cibleId: 'bruno', but: 'terre', ...params }, des(jets));
const resoudre = (s, jets = [], lancers = []) => R.resoudreEnAttente(s, des(jets, lancers));
const refuse = (s, apres) => { assert.equal(dernier(apres).type, 'erreur'); assert.equal(apres.enAttente, s.enAttente); return dernier(apres).texte; };
/** Bruno saisi par Alice, avec un dé malus durable. */
const saisi = () => resoudre(manoeuvrer(scene(['alice', 'bruno', 'cora', 'colosse']), { but: 'saisir', desavantage: 'malus' }, [25, 45]));

// 1. Le désavantage durable pèse aussi sur les défenses de la victime (p. 99 : « son immobilisation lui inflige un dé malus »).
test('victime immobilisée : 1 dé malus à son Esquive, sa riposte, sa contre-manœuvre, sa défense d’une manœuvre et son plongeon', () => {
  const s = saisi();
  assert.equal(R.participant(s, 'bruno').desavantage.type, 'malus');
  const defense = (params, jets = [10, 80]) => { const d = des(jets); R.attaquerMelee(s, { attaquantId: 'cora', cibleId: 'bruno', ...params }, d); return d.nets[1]; };
  assert.equal(defense({ mode: 'esquiver' }), -1, 'Esquive');
  assert.equal(defense({ mode: 'rendre' }), -1, 'riposte');
  assert.equal(defense({ mode: 'rendre', contre: { but: 'terre' } }), -1, 'contre-manœuvre');
  const d = des([10, 80]);
  R.manoeuvrer(s, { attaquantId: 'cora', cibleId: 'bruno', but: 'terre' }, d);
  assert.equal(d.nets[1], -1, 'défense d’une manœuvre');
  const p = des([30]);
  R.plongerACouvert(s, { id: 'bruno' }, p);
  assert.equal(p.nets[0], -1, 'Esquive du plongeon');
  assert.match(texte(R.attaquerMelee(s, { attaquantId: 'cora', cibleId: 'bruno', mode: 'esquiver' }, des([10, 80]))), /1 dé malus à sa défense/);
  // Sans désavantage, rien ne change.
  const neuf = des([10, 80]);
  R.attaquerMelee(scene(['alice', 'bruno']), { attaquantId: 'alice', cibleId: 'bruno', mode: 'esquiver' }, neuf);
  assert.equal(neuf.nets[1], 0);
});

test('se libérer : la victime tente avec son dé malus durable', () => {
  const d = des([25, 90]);
  R.seLiberer(aller(saisi(), 'bruno'), { id: 'bruno' }, d);
  assert.deepEqual(d.nets, [-1, 0]);
});

// 2. Désarmer : seulement ce qui se tient en main.
test('désarmer : pas les poings, griffes ni morsures ; l’arme tenue par défaut ; choix quand il y en a plusieurs', () => {
  const s = scene(['alice', 'bruno', 'colosse', 'goule', 'dina']);
  const nu = R.manoeuvrer(s, { attaquantId: 'alice', cibleId: 'colosse', but: 'desarmer' }, des());
  assert.match(refuse(s, nu), /aucune arme/);
  const griffes = R.manoeuvrer(s, { attaquantId: 'alice', cibleId: 'goule', but: 'desarmer' }, des());
  assert.match(refuse(s, griffes), /aucune arme/);
  const deux = R.manoeuvrer(s, { attaquantId: 'alice', cibleId: 'bruno', but: 'desarmer' }, des());
  assert.match(refuse(s, deux), /plusieurs armes/);
  const seule = R.manoeuvrer(s, { attaquantId: 'alice', cibleId: 'dina', but: 'desarmer' }, des([25, 45]));
  assert.ok(seule.enAttente, 'une seule arme tenue : c’est elle');
  assert.equal(seule.enAttente.objectif.armeVisee, 'tir');
  const choisie = R.manoeuvrer(s, { attaquantId: 'alice', cibleId: 'bruno', but: 'desarmer', armeVisee: 'melee' }, des([25, 45]));
  assert.ok(choisie.enAttente);
  const mauvaise = R.manoeuvrer(s, { attaquantId: 'alice', cibleId: 'dina', but: 'desarmer', armeVisee: 'melee' }, des());
  assert.match(refuse(s, mauvaise), /ne tient pas/);
  // La contre-manœuvre « désarmer » obéit à la même règle : l'attaquant n'a que des poings.
  const contre = R.manoeuvrer(s, { attaquantId: 'colosse', cibleId: 'alice', but: 'terre', mode: 'rendre', contre: { but: 'desarmer' } }, des());
  assert.match(refuse(s, contre), /Contre-manœuvre/);
  // Alice attaque Colosse : sa contre-manœuvre vise Alice, qui tient deux armes.
  const sansChoix = R.manoeuvrer(s, { attaquantId: 'alice', cibleId: 'colosse', but: 'terre', mode: 'rendre', contre: { but: 'desarmer' } }, des());
  assert.match(refuse(s, sansChoix), /Contre-manœuvre.*plusieurs armes/);
  const contreOk = R.manoeuvrer(s, { attaquantId: 'alice', cibleId: 'colosse', but: 'terre', mode: 'rendre', contre: { but: 'desarmer', armeVisee: 'melee' } }, des([55, 25]));
  assert.equal(contreOk.enAttente.contre.armeVisee, 'melee');
});

// 3. Un désarmé se bat à mains nues.
test('désarmé : retombe sur le coup de poing (1D3), pour attaquer comme pour rendre les coups', () => {
  const s = resoudre(manoeuvrer(scene(['alice', 'bruno']), { but: 'desarmer', armeVisee: 'melee' }, [25, 45]));
  const bruno = R.participant(s, 'bruno');
  assert.equal(bruno.armeMelee, 'poing');
  assert.equal(s.armes.poing.des, '1D3');
  assert.equal(s.auSol.length, 1);
  const attaque = R.attaquerMelee(aller(s, 'bruno'), { attaquantId: 'bruno', cibleId: 'alice', mode: 'esquiver' }, des([40, 80]));
  assert.ok(attaque.enAttente, 'il attaque à mains nues');
  assert.equal(planResolution(attaque).champsDegats[0].expression, '1D3');
  const rend = R.attaquerMelee(s, { attaquantId: 'alice', cibleId: 'bruno', mode: 'rendre' }, des([90, 10]));
  assert.ok(rend.enAttente, 'il peut rendre les coups à mains nues');
  const riposte = resoudre(rend, [], [2, 0]);
  assert.ok(R.participant(riposte, 'alice').pv < R.participant(s, 'alice').pv, 'sa riposte à mains nues touche');
});

// 4 et 9. Ramasser : l'arme remplacée tombe avec ses munitions et sa panne ; la panne suit l'arme.
test('ramasser : l’arme tenue remplacée tombe au sol avec ses munitions et sa panne ; poings et griffes ne tombent pas', () => {
  const base = avec(avec(scene(['alice', 'bruno', 'cora']), 'alice', { munitions: 3, armesEnrayees: ['revolver-38'] }), 'bruno', { munitions: 5 });
  const desarme = resoudre(manoeuvrer(base, { but: 'desarmer', armeVisee: 'tir' }, [25, 45]));
  assert.deepEqual(desarme.auSol.map(o => [o.armeId, o.de, o.munitions]), [['revolver-38', 'bruno', 5]]);
  const ramasse = R.ramasserArme(desarme, { id: 'alice', rang: 0 });
  const alice = R.participant(ramasse, 'alice');
  assert.equal(alice.munitions, 5, 'les munitions de l’arme ramassée');
  assert.deepEqual(alice.armesEnrayees ?? [], [], 'la panne ne reste pas à celle qu’elle a lâchée… ni ne passe à la nouvelle');
  assert.deepEqual(ramasse.auSol.map(o => [o.armeId, o.de, o.munitions, o.enrayee]), [['revolver-38', 'alice', 3, true]]);
  assert.match(texte(ramasse), /lâche/);
  // Mains nues : le poing ne tombe pas.
  const poing = R.ramasserArme(desarme, { id: 'cora', rang: 0 });
  assert.equal(poing.auSol.length, 0);
  assert.equal(R.participant(poing, 'cora').armeTir, 'revolver-38');
  assert.equal(R.participant(poing, 'cora').munitions, 5);
  // Arme de mêlée remplacée.
  const couteau = resoudre(manoeuvrer(base, { but: 'desarmer', armeVisee: 'melee' }, [25, 45]));
  const echange = R.ramasserArme(couteau, { id: 'alice', rang: 0 });
  assert.deepEqual(echange.auSol.map(o => [o.armeId, o.de]), [['couteau-grand', 'alice']]);
});

test('panne : elle suit l’arme lâchée puis ramassée par un autre', () => {
  const base = avec(scene(['alice', 'bruno', 'cora']), 'bruno', { armesEnrayees: ['revolver-38'], munitions: 4 });
  const desarme = resoudre(manoeuvrer(base, { but: 'desarmer', armeVisee: 'tir' }, [25, 45]));
  assert.equal(desarme.auSol[0].enrayee, true);
  assert.deepEqual(R.participant(desarme, 'bruno').armesEnrayees, [], 'Bruno ne tient plus l’arme enrayée');
  const reprise = R.ramasserArme(desarme, { id: 'cora', rang: 0 });
  assert.deepEqual(R.participant(reprise, 'cora').armesEnrayees, ['revolver-38']);
  assert.match(dernier(R.tirer(aller(reprise, 'cora'), { tireurId: 'cora', cibleId: 'bruno', distance: 5 }, des())).texte, /enrayée/);
});

// 5. Se libérer ne libère que de celui qui tient vraiment.
test('se libérer : refusé pour quelqu’un que personne ne tient et contre un autre que celui qui tient, en manœuvre comme en contre-manœuvre', () => {
  const libre = scene(['alice', 'bruno', 'cora']);
  assert.match(refuse(libre, R.manoeuvrer(libre, { attaquantId: 'bruno', cibleId: 'alice', but: 'liberer' }, des())), /tenu par personne/);
  assert.match(refuse(libre, R.seLiberer(libre, { id: 'bruno', cibleId: 'alice' }, des())), /tenu par personne/);
  const contre = R.manoeuvrer(libre, { attaquantId: 'alice', cibleId: 'bruno', but: 'terre', mode: 'rendre', contre: { but: 'liberer' } }, des());
  assert.match(refuse(libre, contre), /Contre-manœuvre.*tenu par personne/);
  const s = saisi(); // Bruno tenu par Alice
  assert.match(refuse(s, R.manoeuvrer(s, { attaquantId: 'bruno', cibleId: 'cora', but: 'liberer' }, des())), /tenu par Alice/);
  const faux = R.manoeuvrer(s, { attaquantId: 'cora', cibleId: 'bruno', but: 'terre', mode: 'rendre', contre: { but: 'liberer' } }, des());
  assert.match(refuse(s, faux), /Contre-manœuvre/);
  // Celui qui tient vraiment : la contre-manœuvre « se libérer » est permise.
  const bon = R.manoeuvrer(s, { attaquantId: 'alice', cibleId: 'bruno', but: 'terre', mode: 'rendre', contre: { but: 'liberer' } }, des([55, 25]));
  const fin = resoudre(bon);
  assert.equal(R.participant(fin, 'bruno').saisiPar, undefined);
  assert.equal(R.participant(fin, 'bruno').marques.includes('entangled'), false);
});

// 6. Lâcher, et retirer la marque à la main.
test('lâcher : celui qui tient relâche sa prise (p. 94) ; retirer « Entravé » à la main efface aussi le lien et le désavantage de la prise', () => {
  const s = saisi();
  assert.match(refuse(s, R.lacher(s, { id: 'cora', cibleId: 'bruno' })), /ne tient pas/);
  const libre = R.lacher(s, { id: 'alice', cibleId: 'bruno' });
  const bruno = R.participant(libre, 'bruno');
  assert.equal(bruno.saisiPar, undefined);
  assert.equal(bruno.desavantage, undefined);
  assert.equal(bruno.marques.includes('entangled'), false);
  assert.match(texte(libre), /Alice relâche/);
  const main = R.basculerMarque(s, { id: 'bruno', marque: 'entangled' });
  assert.equal(R.participant(main, 'bruno').saisiPar, undefined);
  assert.equal(R.participant(main, 'bruno').desavantage, undefined);
  const autre = R.basculerMarque(avec(s, 'bruno', { desavantage: { type: 'malus', source: 'cora' } }), { id: 'bruno', marque: 'entangled' });
  assert.deepEqual(R.participant(autre, 'bruno').desavantage, { type: 'malus', source: 'cora' }, 'un désavantage qui ne vient pas de la prise reste');
});

// 7. Dés bonus et malus du Gardien sur la manœuvre, pour l'attaquant et la cible.
test('manœuvre : dés bonus et malus du Gardien pour l’attaquant et pour la cible, plafonnés à deux', () => {
  const s = scene(['alice', 'bruno']);
  const nets = params => { const d = des([30, 90]); R.manoeuvrer(s, { attaquantId: 'alice', cibleId: 'bruno', but: 'terre', ...params }, d); return d.nets; };
  assert.deepEqual(nets({}), [0, 0]);
  assert.deepEqual(nets({ bonus: 1 }), [1, 0]);
  assert.deepEqual(nets({ malus: 2 }), [-2, 0]);
  assert.deepEqual(nets({ bonusCible: 1 }), [0, 1]);
  assert.deepEqual(nets({ malusCible: 2 }), [0, -2]);
  assert.deepEqual(nets({ bonus: 1, malus: 1, bonusCible: 2, malusCible: 1 }), [0, 1]);
  assert.deepEqual(planAction(s, R.manoeuvrer, { attaquantId: 'alice', cibleId: 'bruno', but: 'terre', malus: 1, bonusCible: 1 }).nets, [-1, 1]);
  assert.match(texte(R.manoeuvrer(s, { attaquantId: 'alice', cibleId: 'bruno', but: 'terre', malusCible: 1 }, des([30, 90]))), /1 dé\(s\) malus du Gardien à la cible/);
});

// 8. Arme à feu perdue : plus de +50 en DEX.
test('arme à feu perdue : plus de +50 en DEX au round suivant, même sur une rencontre enregistrée avant', () => {
  const pret = avec(scene(['alice', 'bruno']), 'bruno', { armeFeuPrete: true });
  assert.equal(R.commencerRound({ ...pret, round: 1 }).ordre.find(o => o.id === 'bruno').dex, 100);
  const desarme = resoudre(manoeuvrer(pret, { but: 'desarmer', armeVisee: 'tir' }, [25, 45]));
  assert.equal(R.participant(desarme, 'bruno').armeFeuPrete, false);
  assert.equal(R.commencerRound(desarme).ordre.find(o => o.id === 'bruno').dex, 50);
  const ancien = avec(desarme, 'bruno', { armeFeuPrete: true }); // enregistré avant ce lot : l'arme est partie, le drapeau est resté
  assert.equal(R.commencerRound(ancien).ordre.find(o => o.id === 'bruno').dex, 50);
});

// 10. Créature apparue en cours de round.
test('plongeon d’une créature apparue en cours de round : elle n’agit pas ce round, elle perd l’attaque du round suivant', () => {
  const caches = R.commencerRound(R.composerRencontre(RESERVE, ['alice', { id: 'goule', cachee: true }]));
  const apparue = avec(caches, 'goule', { cachee: false });
  assert.equal(apparue.ordre.some(o => o.id === 'goule'), false);
  const s = R.plongerACouvert(apparue, { id: 'goule' }, des([10]));
  assert.equal(R.participant(s, 'goule').aCouvert.round, apparue.round + 1);
  assert.match(texte(s), /du round suivant/);
  assert.equal(R.attaquePerdue(R.commencerRound(s), 'goule'), true, 'au round suivant, elle perd bien son attaque');
});

// 14. Deux personnes tiennent la même cible.
test('deux prises sur la même cible : elles restent toutes les deux, se libérer de l’une ne défait pas l’autre', () => {
  let s = saisi();
  s = resoudre(R.manoeuvrer(s, { attaquantId: 'cora', cibleId: 'bruno', but: 'saisir' }, des([25, 90])));
  assert.deepEqual(R.participant(s, 'bruno').saisiPar, ['alice', 'cora']);
  assert.match(refuse(s, R.seLiberer(s, { id: 'bruno' }, des())), /plusieurs/);
  const une = resoudre(R.seLiberer(s, { id: 'bruno', cibleId: 'alice' }, des([25, 90])));
  assert.equal(R.participant(une, 'bruno').saisiPar, 'cora');
  assert.ok(R.participant(une, 'bruno').marques.includes('entangled'));
  const deux = resoudre(R.seLiberer(une, { id: 'bruno' }, des([25, 90])));
  assert.equal(R.participant(deux, 'bruno').saisiPar, undefined);
  assert.equal(R.participant(deux, 'bruno').marques.includes('entangled'), false);
  // Celui qui tient lâche : l'autre garde sa prise.
  const lache = R.lacher(s, { id: 'alice', cibleId: 'bruno' });
  assert.equal(R.participant(lache, 'bruno').saisiPar, 'cora');
  assert.ok(R.participant(lache, 'bruno').marques.includes('entangled'));
});

// 15. Ramasser : refusé après un plongeon, signalé pour un saisi.
test('ramasser : refusé à celui qui a plongé ; signalé au journal pour quelqu’un de saisi', () => {
  const desarme = resoudre(manoeuvrer(scene(['alice', 'bruno', 'cora']), { but: 'desarmer', armeVisee: 'melee' }, [25, 45]));
  const plonge = R.plongerACouvert(aller(desarme, 'bruno'), { id: 'cora' }, des([30]));
  assert.match(refuse(plonge, R.ramasserArme(plonge, { id: 'cora', rang: 0 })), /plongé/);
  const tenue = resoudre(R.manoeuvrer(desarme, { attaquantId: 'alice', cibleId: 'cora', but: 'saisir' }, des([25, 45])));
  const reprise = R.ramasserArme(tenue, { id: 'cora', rang: 0 });
  assert.equal(R.participant(reprise, 'cora').armeMelee, 'couteau-grand', 'signalé, pas interdit');
  assert.equal(reprise.journal.some(j => j.type === 'alerte' && /saisi par Alice/.test(j.texte)), true);
});

// 16. Chance sur l'Esquive du plongeon.
test('plongeon : la Chance est offerte comme pour toute compétence si elle change l’issue, et le plongeon réussit', () => {
  const s0 = aller(scene(['alice', 'bruno']), 'bruno');
  const rate = R.plongerACouvert(s0, { id: 'alice' }, des([62])); // Esquive 50 : raté de 12
  assert.equal(R.participant(rate, 'alice').aCouvert.reussi, false);
  assert.equal(R.etatsDernierTest(rate).chance.autorise, true);
  assert.equal(R.etatsDernierTest(rate).chance.cout, 12);
  assert.equal(R.etatsDernierTest(rate).redoubler.autorise, false, 'on ne redouble pas un test de combat');
  const sauve = R.chanceSurDernierTest(rate);
  assert.equal(R.participant(sauve, 'alice').aCouvert.reussi, true);
  assert.equal(R.participant(sauve, 'alice').chance, 48);
  assert.match(texte(sauve), /plongeon réussit/);
  // Déjà réussi, ou trop cher : rien n'est offert.
  assert.equal(R.etatsDernierTest(R.plongerACouvert(s0, { id: 'alice' }, des([30]))).chance.autorise, false);
  assert.equal(R.etatsDernierTest(R.plongerACouvert(avec(s0, 'alice', { chance: 10 }), { id: 'alice' }, des([62]))).chance.autorise, false);
  // Un PNJ n'a pas de Chance.
  assert.equal(R.etatsDernierTest(R.plongerACouvert(s0, { id: 'bruno' }, des([62]))).chance.autorise, false);
});

// 17. Plus de deux dés malus.
test('plus de deux dés malus : le plafond reste deux et le journal dit que le surplus est laissé au Gardien', () => {
  const s = scene(['alice', 'bruno']);
  const d = des([40, 40]);
  const e = R.attaquerMelee(s, { attaquantId: 'alice', cibleId: 'bruno', mode: 'esquiver', malus: 3 }, d);
  assert.equal(d.nets[0], -2);
  assert.match(texte(e), /1 dé\(s\) malus de trop.*laissé au Gardien.*tir automatique.*p\. 101 et 106/);
  const sans = des([40, 40]);
  assert.doesNotMatch(texte(R.attaquerMelee(s, { attaquantId: 'alice', cibleId: 'bruno', mode: 'esquiver', malus: 2 }, sans)), /de trop/);
  const tir = des([40]);
  const t = R.tirer(s, { tireurId: 'alice', cibleId: 'bruno', distance: 20, malus: 2, couvert: true }, tir);
  assert.equal(tir.nets[0], -2);
  assert.match(texte(t), /de trop/);
});

// 12. Dés bonus et malus visibles avant le jet : le moteur les dit, le bouton « Lancer » les tire.
test('planAction rend les dés nets de chaque d100 demandé, tels que le moteur les emploie', () => {
  const s = scene(['alice', 'bruno', 'colosse']);
  assert.deepEqual(planAction(s, R.manoeuvrer, { attaquantId: 'alice', cibleId: 'colosse', but: 'terre' }).nets, [-2, 0]);
  assert.deepEqual(planAction(s, R.attaquerMelee, { attaquantId: 'alice', cibleId: 'bruno', mode: 'esquiver', bonus: 1 }).nets, [1, 0]);
  const tir = planAction(s, R.tirer, { tireurId: 'alice', cibleId: 'bruno', distance: 20, plonge: true });
  assert.deepEqual(tir.nets, [-1]);
  assert.deepEqual(planAction(s, R.plongerACouvert, { id: 'bruno' }).nets, [0]);
});

test('bouton « Lancer » : une unité et 1 + n dizaines, le meilleur ou le pire (p. 87-89), 00 et 0 = 100', () => {
  const suite = (...v) => { const f = [...v]; return () => f.shift(); };
  assert.equal(tirerCase('d100', suite(0.7, 0.2), 0), 1 + Math.floor(0.7 * 100), 'sans dé net : un d100 simple, comme avant');
  // unité 7 ; dizaines 2 et 5 : 27 ou 57.
  assert.equal(tirerCase('d100', suite(0.7, 0.2, 0.5), -1), 57, 'un dé malus garde le plus haut');
  assert.equal(tirerCase('d100', suite(0.7, 0.2, 0.5), 1), 27, 'un dé bonus garde le plus bas');
  assert.equal(tirerCase('d100', suite(0.7, 0.2, 0.5, 0.9), -2), 97, 'deux dés malus : trois dizaines, la plus haute');
  assert.equal(tirerCase('d100', suite(0.0, 0.0, 0.5), -1), 100, '00 et 0 donnent 100 : le dé malus le garde face à 50');
  assert.equal(tirerCase('d100', suite(0.0, 0.0, 0.5), 1), 50, 'et le dé bonus garde 50');
});

// 18. Tests renforcés : chacun rougit quand on casse l'effet qu'il garde.
test('contre-manœuvre : 1 dé malus par point de carrure en moins (deux au plus), impossible à 3 points', () => {
  const s = scene(['alice', 'bruno', 'colosse', 'titan']);
  const nets = (attaquantId, cibleId) => { const d = des([55, 25]); R.attaquerMelee(s, { attaquantId, cibleId, mode: 'rendre', contre: { but: 'terre' } }, d); return d.nets; };
  assert.equal(R.participant(s, 'colosse').carrure, 2);
  assert.deepEqual(nets('bruno', 'alice'), [0, 0], 'même carrure : aucun malus');
  assert.deepEqual(nets('colosse', 'alice'), [0, -2], 'Alice contre-manœuvre un colosse de 2 points de plus : deux dés malus');
  assert.deepEqual(nets('colosse', 'bruno'), [0, -2]);
  assert.equal(R.participant(s, 'titan').carrure, 3);
  const trop = R.attaquerMelee(s, { attaquantId: 'titan', cibleId: 'alice', mode: 'rendre', contre: { but: 'terre' } }, des([55, 25]));
  assert.equal(trop.enAttente, null, 'à 3 points d’écart, pas de contre-manœuvre');
  assert.match(dernier(trop).texte, /ne peut pas répondre par une manœuvre/);
  const d = des([55, 25]);
  R.manoeuvrer(s, { attaquantId: 'colosse', cibleId: 'bruno', but: 'terre', mode: 'rendre', contre: { but: 'saisir' } }, d);
  assert.deepEqual(d.nets, [0, -2], 'même règle quand la contre-manœuvre répond à une manœuvre');
});

test('désavantage « malus » : 1 dé malus au tir et à la manœuvre de la victime ; « bonus » : 1 dé bonus aux seuls alliés de celui qui l’a posé', () => {
  const malus = saisi(); // Bruno saisi par Alice, 1 dé malus durable
  const tir = des([40]);
  R.tirer(aller(malus, 'bruno'), { tireurId: 'bruno', cibleId: 'cora', distance: 12 }, tir);
  assert.equal(tir.nets[0], -1, 'tir de la victime');
  const man = des([40, 40]);
  R.manoeuvrer(malus, { attaquantId: 'bruno', cibleId: 'cora', but: 'terre' }, man);
  assert.equal(man.nets[0], -1, 'manœuvre de la victime');
  const bonus = resoudre(manoeuvrer(scene(['alice', 'bruno', 'cora', 'colosse', 'dina']), { desavantage: 'bonus' }, [25, 45]));
  assert.equal(R.participant(bonus, 'bruno').desavantage.type, 'bonus');
  const contreBruno = (attaquantId, ...extra) => { const d = des([40, 40]); R.manoeuvrer(bonus, { attaquantId, cibleId: 'bruno', but: 'terre', ...extra[0] }, d); return d.nets[0]; };
  const tirContre = attaquantId => { const d = des([40]); R.tirer(bonus, { tireurId: attaquantId, cibleId: 'bruno', distance: 12 }, d); return d.nets[0]; };
  // Cora (investigateur, comme Alice) profite du désavantage ; Colosse, du camp de Bruno, n'en profite pas, ni Bruno lui-même.
  assert.equal(contreBruno('cora', {}), 2, 'surnombre + désavantage');
  assert.equal(contreBruno('colosse', {}), 1, 'surnombre seul : le désavantage ne sert pas les ennemis de celui qui l’a posé');
  assert.equal(tirContre('alice'), 1, 'un tir d’un allié de celui qui a posé le désavantage');
  assert.equal(tirContre('dina'), 0, 'un tir de ses ennemis');
  const melee = attaquant => { const d = des([40, 40]); R.attaquerMelee(bonus, { attaquantId: attaquant, cibleId: 'bruno', mode: 'esquiver' }, d); return d.nets[0]; };
  assert.equal(melee('cora'), 2);
  assert.equal(melee('colosse'), 1);
});

test('prise levée : celui qui tient est hors d’état, gravement blessé ou renvoyé ; la marque, le lien et le désavantage tombent', () => {
  const tenu = saisi();
  // Gravement blessé : le même coup que dans le test du lot 3 (la moitié des 12 PV d'Alice).
  const touche = R.attaquerMelee(aller(tenu, 'bruno'), { attaquantId: 'bruno', cibleId: 'alice', mode: 'sansReaction' }, des([40]));
  const abattue = R.resoudreEnAttente(touche, des([50], [6]));
  assert.ok(R.participant(abattue, 'alice').blessureGrave);
  const bruno = R.participant(abattue, 'bruno');
  assert.equal(bruno.saisiPar, undefined);
  assert.equal(bruno.desavantage, undefined);
  assert.equal(bruno.marques.includes('entangled'), false);
  assert.match(texte(abattue), /Alice lâche sa prise sur Bruno \(il est gravement blessé\)/);
  // Renvoyé : une créature qui tient (la goule saisit Alice) est renvoyée par une faille.
  const goule = resoudre(R.manoeuvrer(scene(['alice', 'goule']), { attaquantId: 'goule', cibleId: 'alice', but: 'saisir', desavantage: 'malus' }, des([10, 45])));
  assert.equal(R.participant(goule, 'alice').saisiPar, 'goule');
  const renvoyee = R.renvoyerCreature(goule, { id: 'goule' });
  assert.equal(R.participant(renvoyee, 'alice').saisiPar, undefined);
  assert.equal(R.participant(renvoyee, 'alice').desavantage, undefined);
  assert.equal(R.participant(renvoyee, 'alice').marques.includes('entangled'), false);
  assert.match(texte(renvoyee), /Goule lâche sa prise sur Alice \(elle est renvoyée\)/);
});

test('plongeon : viser, recharger et réparer sont interdits tant que l’attaque est perdue', () => {
  let s = R.plongerACouvert(scene(['alice', 'bruno']), { id: 'bruno' }, des([30]));
  s = avec(s, 'bruno', { munitions: 2, armesEnrayees: ['revolver-38'] });
  for (const [nom, apres] of [['viser', R.viser(s, { id: 'bruno' })], ['recharger', R.recharger(s, { id: 'bruno' })], ['réparer', R.reparer(s, { id: 'bruno' }, des())]]) {
    assert.equal(dernier(apres).type, 'erreur', nom);
    assert.match(dernier(apres).texte, /plongé à couvert/, nom);
    assert.equal(R.participant(apres, 'bruno').munitions, 2, `${nom} ne change rien`);
    assert.equal(R.participant(apres, 'bruno').vise ?? null, null, `${nom} ne pose pas de visée`);
  }
  const leve = R.leverCouvert(s, { id: 'bruno' });
  assert.notEqual(dernier(R.recharger(leve, { id: 'bruno' })).type, 'erreur', 'la levée par le Gardien rend l’action');
});
