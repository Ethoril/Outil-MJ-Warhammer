// K5 : un dé saisi d'Imperium (1d10, 1d5, 1dN) est borné comme le dé. Une durée d'hallucination à 90 pour « 1d10 »
// est refusée comme un d100 hors bornes (même message, même geste), à la saisie (lireChamps) et dans le moteur
// (RangeError, rien n'est appliqué). Le sondage garde la case et les suivantes affichées.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bornesExpression, validerEntier } from '../../../js/core/saisie-commune.js';
import { normaliserLancer } from '../../../imperium/regles.js';
import * as R from '../../../imperium/rencontre.js';
import { roulerCritiqueVehicule } from '../../../imperium/vehicules.js';
import { creerReserve, ajouterArme, ajouterProfil } from '../../../imperium/profils.js';
import { trouverArmeCatalogue } from '../../../imperium/donnees/catalogue.js';
import { sondeAction, sondeCampagne, fournisseurStrict } from '../../../imperium/saisie-des.js';
import { creerSocleJeu } from '../../../js/ui/socle-jeu.js';

test('bornesExpression : bornes du total que le dé peut rendre ; null sans dé', () => {
  assert.deepEqual(bornesExpression('1d10'), { min: 1, max: 10 });
  assert.deepEqual(bornesExpression('1d5'), { min: 1, max: 5 });
  assert.deepEqual(bornesExpression('2d10'), { min: 2, max: 20 });
  assert.deepEqual(bornesExpression('1d10+10'), { min: 11, max: 20 });
  assert.deepEqual(bornesExpression('1d10-1'), { min: 0, max: 9 });
  assert.deepEqual(bornesExpression('1d100'), { min: 1, max: 100 });
  assert.equal(bornesExpression('3'), null);
  assert.equal(bornesExpression(''), null);
});

test('normaliserLancer : hors bornes ou non entier → RangeError ; dans les bornes → la valeur', () => {
  assert.equal(normaliserLancer(3, '1d10'), 3);
  assert.equal(normaliserLancer(10, '1d10'), 10);
  assert.throws(() => normaliserLancer(90, '1d10'), RangeError);
  assert.throws(() => normaliserLancer(0, '1d10'), RangeError);
  assert.throws(() => normaliserLancer(2.5, '1d10'), RangeError);
  assert.throws(() => normaliserLancer(6, '1d5'), RangeError);
  assert.equal(normaliserLancer(7, '7'), 7); // constante : pas de dé, rien à borner
});

// --- Gaz hallucinogène : durée 1d10 (IPG p. 89-90) ---------------------------------------------------------------

const RESERVE = (() => {
  let r = creerReserve();
  for (const id of ['grenade-hallucinogene', 'mine-cerebrale-empyrienne', 'epee']) r = ajouterArme(r, trouverArmeCatalogue(id));
  const base = { carac: { CC: 50, CT: 50, F: 40, E: 40, Ag: 40, Int: 40, Per: 40, FM: 40, Soc: 40 }, competences: { Mêlée: 60, Tir: 60, Endurance: 40 }, armure: 0, destinMax: 3 };
  r = ajouterProfil(r, { ...base, id: 'vex', nom: 'Vex', initiativeFixe: 9, kind: 'PJ', camp: 'pj', armes: ['grenade-hallucinogene', 'mine-cerebrale-empyrienne'] });
  r = ajouterProfil(r, { ...base, id: 'gros', nom: 'Gros', initiativeFixe: 5, kind: 'PNJ', role: 'elite', camp: 'ennemi', armes: ['epee'] });
  return r;
})();
const ZONES = [1, 2].map(n => ({ id: `zone-${n}`, nom: `Zone ${n}`, traits: [] }));
function gazSurZone2() {
  const s = R.composerRencontre(RESERVE, ['vex', 'gros'], { zones: ZONES });
  const depart = { ...s, armes: RESERVE.armes, round: 1, ordre: ['vex', 'gros'], indexTour: 0, participants: s.participants.map(({ armureDes: _d, ...p }) => ({ ...p, zoneId: 'zone-1' })) };
  const gaz = R.attaquerZone(depart, { id: 'vex', armeId: 'grenade-hallucinogene', zoneId: 'zone-2' }, fournisseurStrict({ d100: [30] }));
  return R.deplacerZone(gaz, 'vex', 'zone-2'); // Vex entre à son tour : l'entrée attend ses dés
}

test('moteur : durée 90 pour 1d10 refusée (RangeError), rien n’est appliqué ; 3 passe', () => {
  const attente = gazSurZone2();
  assert.equal(attente.enAttente?.type, 'entree-zone');
  const avant = JSON.stringify(attente);
  assert.throws(() => R.resoudreEntreeZone(attente, fournisseurStrict({ d100: [95, 65], lancers: [90] })), /hors de 1-10 : 90/);
  assert.equal(JSON.stringify(attente), avant, 'la rencontre n’a pas bougé');
  const fin = R.resoudreEntreeZone(attente, fournisseurStrict({ d100: [95, 65], lancers: [3] }));
  assert.equal(fin.enAttente, null);
  assert.ok((R.participant(fin, 'vex').effetsTemporaires ?? []).some(e => e.rounds === 3));
});

test('sondage : la durée 90 garde sa case et la case suivante (effet), le dé reste à corriger', () => {
  const attente = gazSurZone2();
  const vide = sondeAction(attente, { action: 'resoudreEntreeZone', params: {} }, {});
  assert.deepEqual(vide.champs.map(c => c.des), ['d100', '1d10', 'd100']);
  const parCle = new Map([[vide.champs[0].cle, 95], [vide.champs[1].cle, 90], [vide.champs[2].cle, 65]]);
  const plan = sondeAction(attente, { action: 'resoudreEntreeZone', params: {} }, { parCle });
  assert.equal(plan.erreur, undefined);
  assert.deepEqual(plan.champs.map(c => [c.des, c.valeurSaisie]), [['d100', 95], ['1d10', 90], ['d100', 65]]);
  assert.equal(plan.pretends, false);
  // Le d100 hors bornes suit le même chemin.
  const parCle2 = new Map([[vide.champs[0].cle, 95], [vide.champs[1].cle, 3], [vide.champs[2].cle, 165]]);
  const plan2 = sondeAction(attente, { action: 'resoudreEntreeZone', params: {} }, { parCle: parCle2 });
  assert.equal(plan2.erreur, undefined);
  assert.equal(plan2.pretends, false);
});

test('sondage de campagne : une saisie hors du dé ne fait pas tomber le sondage', () => {
  const ok = sondeCampagne(undefined, { action: 'tirerEvenementEntreMissions', params: {} }, { d100: [150] });
  assert.equal(ok.erreur, undefined);
  assert.equal(ok.pretends, false);
});

test('moteur des véhicules : 14 pour 1d10 refusé (la table se lit avec le bonus, pas avec un dé impossible)', () => {
  const des = { d100: () => 50, lancer: () => 14 };
  assert.throws(() => roulerCritiqueVehicule({ vehicule: { type: 'roues' } }, des), /hors de 1-10 : 14/);
});

// --- Cthulhu et L'Ombre : même borne pour les dés saisis (dégâts, perte de SAN, expressions) ----------------------

test('Cthulhu et L’Ombre : le fournisseur strict refuse un dé hors de ses bornes, accepte le reste', async () => {
  const cthulhu = await import('../../../cthulhu/saisie-des.js');
  const ombre = await import('../../../ombre/saisie-des.js');
  assert.throws(() => cthulhu.fournisseurStrict({ lancers: [7] }).lancer('1D6'), /hors de 1-6 : 7/);
  assert.equal(cthulhu.fournisseurStrict({ lancers: [6] }).lancer('1D6'), 6);
  assert.equal(cthulhu.fournisseurStrict({ lancers: [] }).lancer('2'), 2); // constante : rien à saisir
  assert.throws(() => ombre.fournisseurStrict({ lancers: [14] }).lancer('2d6 + 1'), /hors de 3-13 : 14/);
  assert.equal(ombre.fournisseurStrict({ lancers: [13] }).lancer('2d6 + 1'), 13);
});

// --- Saisie (lireChamps, socle commun des trois jeux)------------------------------------------------------------

test('lireChamps : 90 pour un 1d10 refusé avec le message du d100 hors bornes ; 3 accepté', () => {
  const valeurs = { '#d': '95', '#t': '90', '#e': '65' };
  const ancien = globalThis.document;
  globalThis.document = { querySelector: sel => (sel in valeurs ? { value: valeurs[sel] } : null) };
  try {
    const socle = creerSocleJeu({ jeu: 'imperium', ui: {}, creerSeance: () => null, creerLiaisonCarte: () => null, tirerCase: () => 1 });
    const champs = [
      { sel: '#d', id: 'd', type: 'd100', des: 'd100', libelle: 'Endurance' },
      { sel: '#t', id: 't', type: 'lancer', des: '1d10', libelle: 'Durée' },
      { sel: '#e', id: 'e', type: 'd100', des: 'd100', libelle: 'Effet' }
    ];
    const refus = socle.lireChamps(champs);
    assert.equal(refus.ok, false);
    assert.equal(refus.message, 'Durée : 90 est hors limites (un entier de 1 à 10 attendu).');
    // Même forme que le d100 hors bornes.
    assert.equal(validerEntier('165', { min: 1, max: 100, libelle: 'Effet' }).message, 'Effet : 165 est hors limites (un entier de 1 à 100 attendu).');
    valeurs['#t'] = '2.5';
    assert.equal(socle.lireChamps(champs).ok, false);
    valeurs['#t'] = '3';
    assert.deepEqual(socle.lireChamps(champs), { ok: true, d100: [95, 65], lancers: [3] });
    // Sans expression de dé connue (champ ancien sans « des ») : la règle d'avant reste (entier ≥ 0).
    assert.equal(socle.lireChamps([{ sel: '#t', id: 't', type: 'lancer', libelle: 'Durée' }]).ok, true);
  } finally {
    globalThis.document = ancien;
  }
});
