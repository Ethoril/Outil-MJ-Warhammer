// Imperium Maledictum : règles optionnelles p. 314 (Tir en mêlée, Résistance aux États),
// boucliers et champs de force p. 142, champs facultatifs des profils (I9).
// Tous les exemples chiffrés viennent du Core Book (page citée en commentaire ; page PDF = page imprimée).
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import {
  OPTIONS_REGLES_DEFAUT, RESISTANCE_ETATS, competenceResistanceEtat, resoudreTirEnMelee,
  resoudreBouclier, CHAMPS_FORCE, resoudreChampForce, critiquesMax
} from '../../../imperium/regles.js';
import { normaliserProfil, validerProfil, valeursDerivees, normaliserArmureLocalisations } from '../../../imperium/profils.js';
import { PNJ_DEPART, reserveDeDepart } from '../../../imperium/donnees-depart.js';

// ---------------------------------------------------------------------------
// Options p. 314
// ---------------------------------------------------------------------------

test('OPTIONS_REGLES_DEFAUT : tirEnMelee et resistanceEtats désactivés par défaut, objet gelé (p. 314)', () => {
  assert.deepEqual({ ...OPTIONS_REGLES_DEFAUT }, { tirEnMelee: false, resistanceEtats: false });
  assert.ok(Object.isFrozen(OPTIONS_REGLES_DEFAUT));
});

test('RESISTANCE_ETATS : les 12 conditions du tableau p. 314 et leur compétence exacte', () => {
  assert.deepEqual(Object.keys(RESISTANCE_ETATS).sort(), [
    'a-terre', 'assourdi', 'effraye', 'empoisonne', 'enflamme', 'entrave', 'extenue',
    'hemorragique', 'inconscient', 'neutralise', 'sonne', 'surcharge'
  ]);
  const attendu = {
    enflamme: ['Réflexes (Esquive)', 'Ag'],
    hemorragique: ['Endurance (Résistance)', 'E'],
    assourdi: ['Endurance (Douleur)', 'E'],
    extenue: ['Endurance (Résistance)', 'E'],
    effraye: ['Discipline (Peur)', 'FM'],
    neutralise: ['Endurance (Résistance)', 'E'],
    surcharge: ['Athlétisme (Force)', 'F'],
    empoisonne: ['Endurance (Poison)', 'E'],
    'a-terre': ['Réflexes (Équilibre)', 'Ag'],
    entrave: ['Athlétisme (Force)', 'F'],
    sonne: ['Endurance (Douleur)', 'E'],
    inconscient: ['Endurance (Résistance)', 'E']
  };
  for (const [etat, [competence, carac]] of Object.entries(attendu)) {
    assert.equal(RESISTANCE_ETATS[etat].competence, competence, etat); // tableau p. 314
    assert.equal(RESISTANCE_ETATS[etat].caracFallback, carac, etat); // caractéristique parente, p. 92
    assert.equal(RESISTANCE_ETATS[etat].page, 314);
  }
});

test('competenceResistanceEtat : renvoie { competence, caracFallback, page: 314 }, null hors tableau (p. 314)', () => {
  assert.deepEqual(competenceResistanceEtat('enflamme'), { competence: 'Réflexes (Esquive)', caracFallback: 'Ag', page: 314 });
  assert.deepEqual(competenceResistanceEtat('empoisonne'), { competence: 'Endurance (Poison)', caracFallback: 'E', page: 314 });
  assert.deepEqual(competenceResistanceEtat('effraye'), { competence: 'Discipline (Peur)', caracFallback: 'FM', page: 314 });
  for (const etat of ['aveugle', 'desespere', 'surpris', 'inconnu']) assert.equal(competenceResistanceEtat(etat), null);
});

test('resoudreTirEnMelee : -1 DR par engagé avec la cible, succès = cible touchée (p. 314)', () => {
  // DR 3 sans pénalité, 2 engagés → DR ajusté 1 → encore réussi, la cible est touchée.
  const r = resoudreTirEnMelee({ apAttaque: { jet: 40, seuilEffectif: 45, dr: 3, reussi: true }, nbEngagesCible: 2, autreEngagesIds: ['a', 'b'] });
  assert.equal(r.toucheCible, true);
  assert.equal(r.toucheAllieOuAutre, false);
  assert.equal(r.drFinal, 1); // 3 - 2, p. 314
  assert.equal(r.page, 314);
  // Aucun engagé : pas de pénalité.
  const r0 = resoudreTirEnMelee({ apAttaque: { jet: 40, seuilEffectif: 45, dr: 3, reussi: true }, nbEngagesCible: 0 });
  assert.equal(r0.drFinal, 3);
  assert.equal(r0.toucheCible, true);
});

test('resoudreTirEnMelee : échec dû seulement à la pénalité → un autre engagé est touché (p. 314)', () => {
  // DR 1 réussi sans pénalité ; 2 engagés → DR ajusté -1 → échec, mais réussi sans la pénalité.
  const r = resoudreTirEnMelee({ apAttaque: { jet: 40, seuilEffectif: 45, dr: 1, reussi: true }, nbEngagesCible: 2, autreEngagesIds: ['ganger', 'cultiste'] });
  assert.equal(r.toucheCible, false);
  assert.equal(r.toucheAllieOuAutre, true);
  assert.deepEqual(r.candidats, ['ganger', 'cultiste']); // le MJ choisit parmi les autres engagés
  assert.equal(r.drFinal, -1);
  assert.equal(r.page, 314);
  // Sans autre engagé disponible, le tir manque tout simplement.
  const rSans = resoudreTirEnMelee({ apAttaque: { jet: 40, seuilEffectif: 45, dr: 1, reussi: true }, nbEngagesCible: 2, autreEngagesIds: [] });
  assert.equal(rSans.toucheCible, false);
  assert.equal(rSans.toucheAllieOuAutre, false);
  // Échec même sans la pénalité : pas de redirection.
  const rDejaRate = resoudreTirEnMelee({ apAttaque: { jet: 80, seuilEffectif: 45, dr: -3, reussi: false }, nbEngagesCible: 1, autreEngagesIds: ['a'] });
  assert.equal(rDejaRate.toucheCible, false);
  assert.equal(rDejaRate.toucheAllieOuAutre, false);
});

test('resoudreTirEnMelee : DR ajusté 0 réussit si le jet est sous le seuil ; 01-05 et 96-00 inchangés (p. 188, 314)', () => {
  // DR 2 - 2 engagés = 0 : jet 40 <= seuil 45 → réussi marginalement, cible touchée.
  const r0 = resoudreTirEnMelee({ apAttaque: { jet: 40, seuilEffectif: 45, dr: 2, reussi: true }, nbEngagesCible: 2, autreEngagesIds: ['a'] });
  assert.equal(r0.reussi, true);
  assert.equal(r0.toucheCible, true);
  // DR 0 et jet au-dessus du seuil → échec, redirection si réussi sans pénalité.
  const r0b = resoudreTirEnMelee({ apAttaque: { jet: 50, seuilEffectif: 45, dr: 2, reussi: true }, nbEngagesCible: 2, autreEngagesIds: ['a'] });
  assert.equal(r0b.reussi, false);
  assert.equal(r0b.toucheAllieOuAutre, true);
  // 01-05 reste toujours réussi malgré la pénalité (p. 188) et le DR final est borné à +0
  // (réussite marginale), comme dans evaluerJet p. 188.
  const r5 = resoudreTirEnMelee({ apAttaque: { jet: 5, seuilEffectif: 45, dr: 3, reussi: true }, nbEngagesCible: 10, autreEngagesIds: ['a'] });
  assert.equal(r5.reussi, true);
  assert.equal(r5.toucheCible, true);
  assert.equal(r5.drFinal, 0); // 3 - 10 = -7 borné à 0 : réussite automatique 01-05 = au pire +0, p. 188
  // 96-00 reste toujours raté (p. 188) et le DR final est borné à -0 (échec marginal).
  const r96 = resoudreTirEnMelee({ apAttaque: { jet: 96, seuilEffectif: 45, dr: 3, reussi: false }, nbEngagesCible: 0, autreEngagesIds: ['a'] });
  assert.equal(r96.reussi, false);
  assert.equal(r96.toucheAllieOuAutre, false);
  assert.equal(r96.drFinal, 0); // +3 borné à 0 : échec automatique 96-00 = au pire -0, p. 188
  // 96-00 reste toujours raté (p. 188) : pas de redirection puisque déjà raté sans pénalité.
  const r97 = resoudreTirEnMelee({ apAttaque: { jet: 97, seuilEffectif: 45, dr: 3, reussi: false }, nbEngagesCible: 1, autreEngagesIds: ['a'] });
  assert.equal(r97.reussi, false);
  assert.equal(r97.toucheAllieOuAutre, false);
  assert.equal(r97.drFinal, 0); // 3 - 1 = +2 borné à 0, p. 188
});

// ---------------------------------------------------------------------------
// Boucliers p. 142
// ---------------------------------------------------------------------------

test('resoudreBouclier : rating > 0 retire le Désavantage de parade, Defensive sur l’arme de mêlée, Avantage Défendre une Zone (p. 142)', () => {
  const r = resoudreBouclier({ rating: 4, armeMelee: true });
  assert.equal(r.sansDesavantageMelee, true); // parade sans arme de mêlée : plus de Désavantage, p. 142
  assert.equal(r.armeMeleeDefensive, true); // arme de mêlée + bouclier → Defensive, p. 142, 124
  assert.equal(r.avantageDefendreZone, true); // Avantage Athlétisme (Force) pour Défendre une Zone, p. 142, 207
  assert.equal(r.bonusArmure, 0);
  assert.equal(r.detruit, false);
  assert.equal(r.annulee, false);
  assert.equal(r.page, 142);
  // Sans arme de mêlée portée en même temps, pas de Defensive.
  assert.equal(resoudreBouclier({ rating: 4, armeMelee: false }).armeMeleeDefensive, false);
  // rating 0 : aucun effet.
  const r0 = resoudreBouclier({ rating: 0, armeMelee: true, attaqueDistanceHorsZone: true });
  assert.equal(r0.sansDesavantageMelee, false);
  assert.equal(r0.armeMeleeDefensive, false);
  assert.equal(r0.avantageDefendreZone, false);
  assert.equal(r0.bonusArmure, 0);
});

test('resoudreBouclier : attaque à distance hors Zone → bonus d’armure = rating jusqu’au prochain tour (p. 142)', () => {
  const r = resoudreBouclier({ rating: 3, attaqueDistanceHorsZone: true });
  assert.equal(r.bonusArmure, 3); // 1 fois par round contre une Zone donnée, p. 142
  assert.equal(resoudreBouclier({ rating: 3, attaqueDistanceHorsZone: false }).bonusArmure, 0);
});

test('resoudreBouclier : trait Rend détruit le bouclier ; Rend > rating → dégâts normaux, sinon attaque annulée (p. 142)', () => {
  const annulee = resoudreBouclier({ rating: 4, rend: 2 });
  assert.equal(annulee.detruit, true); // bouclier détruit par le Rend, p. 142
  assert.equal(annulee.annulee, true); // Rend 2 <= rating 4 → l'attaque n'a aucun effet, p. 142
  const passe = resoudreBouclier({ rating: 4, rend: 5 });
  assert.equal(passe.detruit, true);
  assert.equal(passe.annulee, false); // Rend 5 > rating 4 → les dégâts passent normalement, p. 142
  const sansRend = resoudreBouclier({ rating: 4, rend: 0 });
  assert.equal(sansRend.detruit, false);
  assert.equal(sansRend.annulee, false);
  // Rend égal au rating → attaque annulée (il faut Rend strictement supérieur au rating), p. 142.
  const egale = resoudreBouclier({ rating: 4, rend: 4 });
  assert.equal(egale.detruit, true);
  assert.equal(egale.annulee, true);
  // rating 0 = pas de bouclier : Rend ne détruit rien et n'annule rien, p. 142.
  const sansBouclier = resoudreBouclier({ rating: 0, rend: 2 });
  assert.equal(sansBouclier.detruit, false);
  assert.equal(sansBouclier.annulee, false);
  assert.equal(sansBouclier.bonusArmure, 0);
  // Bouclier détruit par Rend > rating : dégâts normaux ET plus aucun bonus d'armure, p. 142.
  const horsZone = resoudreBouclier({ rating: 4, attaqueDistanceHorsZone: true, rend: 5 });
  assert.equal(horsZone.detruit, true);
  assert.equal(horsZone.annulee, false);
  assert.equal(horsZone.bonusArmure, 0); // bouclier détruit : aucun bonus d'armure, p. 142
  // Bouclier détruit par Rend <= rating : attaque annulée, bonus d'armure aussi nul, p. 142.
  const horsZoneAnnulee = resoudreBouclier({ rating: 4, attaqueDistanceHorsZone: true, rend: 3 });
  assert.equal(horsZoneAnnulee.detruit, true);
  assert.equal(horsZoneAnnulee.annulee, true);
  assert.equal(horsZoneAnnulee.bonusArmure, 0);
});

// ---------------------------------------------------------------------------
// Champs de force p. 142
// ---------------------------------------------------------------------------

test('CHAMPS_FORCE : réfracteur 1d10/10, conversion 2d10/20 (p. 142)', () => {
  assert.equal(CHAMPS_FORCE.refractor.protection, '1d10');
  assert.equal(CHAMPS_FORCE.refractor.overload, 10);
  assert.equal(CHAMPS_FORCE.conversion.protection, '2d10');
  assert.equal(CHAMPS_FORCE.conversion.overload, 20);
  assert.ok(CHAMPS_FORCE.refractor.page === 142 && CHAMPS_FORCE.conversion.page === 142);
});

test('resoudreChampForce : champ absent, inactif ou hors service → dégâts inchangés (p. 142)', () => {
  for (const champ of [null, undefined, { id: 'refractor', actif: false }, { id: 'refractor', actif: true, horsService: true }]) {
    const r = resoudreChampForce({ champ, degatsEntrants: 7, lancer: () => 4 });
    assert.deepEqual(r, { degatsApresChamp: 7, surcharge: false, flashZone: false });
  }
});

test('resoudreChampForce : dégâts >= Overload → annulés mais champ en surcharge et hors service (p. 142)', () => {
  const champ = { id: 'refractor', protection: '1d10', overload: 10, actif: true, horsService: false };
  const r = resoudreChampForce({ champ, degatsEntrants: 10, lancer: () => 9 });
  assert.deepEqual(r, { degatsApresChamp: 0, surcharge: true, horsService: true, flashZone: false, page: 142 });
  const r2 = resoudreChampForce({ champ, degatsEntrants: 15, lancer: () => 9 });
  assert.equal(r2.surcharge, true);
  assert.equal(r2.degatsApresChamp, 0);
});

test('resoudreChampForce : réduction avant armure = lancer(protection), minimum 0 (p. 142)', () => {
  const champ = { id: 'refractor', protection: '1d10', overload: 10, actif: true, horsService: false };
  let expressionRecue = null;
  const r = resoudreChampForce({ champ, degatsEntrants: 8, lancer: e => { expressionRecue = e; return 3; } });
  assert.equal(expressionRecue, '1d10'); // le lancer est injecté et reçoit la Protection du champ
  assert.equal(r.reduction, 3);
  assert.equal(r.degatsApresChamp, 5); // 8 - 3, avant l'armure, p. 142
  assert.equal(r.surcharge, false);
  assert.equal(r.flashZone, false);
  // Réduction supérieure aux dégâts : minimum 0.
  const r0 = resoudreChampForce({ champ, degatsEntrants: 2, lancer: () => 7 });
  assert.equal(r0.degatsApresChamp, 0);
});

test('resoudreChampForce : conversion qui réduit 10+ dégâts embrase la Zone (aveugle 1 round, p. 142, 356)', () => {
  const conversion = { id: 'conversion', protection: '2d10', overload: 20, actif: true, horsService: false };
  const flash = resoudreChampForce({ champ: conversion, degatsEntrants: 15, lancer: () => 12 });
  assert.equal(flash.flashZone, true); // réduction 12 >= 10 → état aveugle 1 round pour toute la Zone, p. 142
  assert.equal(flash.degatsApresChamp, 3);
  const sansFlash = resoudreChampForce({ champ: conversion, degatsEntrants: 15, lancer: () => 9 });
  assert.equal(sansFlash.flashZone, false); // réduction 9 < 10
  // Seul le champ de conversion embrase la Zone, pas le réfracteur.
  const refractor = { id: 'refractor', protection: '1d10', overload: 10, actif: true, horsService: false };
  assert.equal(resoudreChampForce({ champ: refractor, degatsEntrants: 9, lancer: () => 9 }).flashZone, false);
});

test('resoudreChampForce : un champ de profil minimal ({ id, actif }) retombe sur le tableau p. 142', () => {
  const r = resoudreChampForce({ champ: { id: 'conversion', actif: true }, degatsEntrants: 15, lancer: e => (assert.equal(e, '2d10'), 11) });
  assert.equal(r.flashZone, true);
  assert.equal(r.degatsApresChamp, 4);
});

test('resoudreChampForce : le flash de conversion dépend des dégâts réellement réduits, plafonnés aux dégâts entrants (p. 142)', () => {
  const conversion = { id: 'conversion', protection: '2d10', overload: 20, actif: true, horsService: false };
  // Jet de Protection 14 mais seulement 5 dégâts entrants : la réduction réelle est 5 < 10 → pas de flash, p. 142.
  const r = resoudreChampForce({ champ: conversion, degatsEntrants: 5, lancer: () => 14 });
  assert.equal(r.reduction, 5); // plafonnée aux dégâts entrants, p. 142
  assert.equal(r.degatsApresChamp, 0);
  assert.equal(r.flashZone, false); // « réduire 10 dégâts ou plus d'une même attaque », p. 142
  // Exactement 10 dégâts entrants réduits → flash, p. 142.
  const r10 = resoudreChampForce({ champ: conversion, degatsEntrants: 10, lancer: () => 20 });
  assert.equal(r10.reduction, 10);
  assert.equal(r10.degatsApresChamp, 0);
  assert.equal(r10.flashZone, true);
});

test('resoudreChampForce : dégâts entrants nuls → aucun lancer de Protection (p. 142)', () => {
  const champ = { id: 'refractor', protection: '1d10', overload: 10, actif: true, horsService: false };
  let lancerAppele = false;
  const r = resoudreChampForce({ champ, degatsEntrants: 0, lancer: () => { lancerAppele = true; return 8; } });
  assert.equal(lancerAppele, false); // aucun dégât à réduire : on ne lance pas la Protection
  assert.deepEqual(r, { degatsApresChamp: 0, reduction: 0, surcharge: false, horsService: false, flashZone: false, page: 142 });
});

// ---------------------------------------------------------------------------
// Profils : champs facultatifs I9
// ---------------------------------------------------------------------------

const caracBase = { CC: 30, CT: 35, F: 37, E: 40, Ag: 42, Int: 40, Per: 40, FM: 51, Soc: 30 };

test('normaliserProfil : champs facultatifs absents lus comme vides, données d’entrée non réécrites', () => {
  const donnees = { nom: 'Sœur Helza', kind: 'PJ', carac: caracBase };
  const p = normaliserProfil(donnees);
  assert.equal(p.psyker, null);
  assert.equal(p.champForce, null);
  assert.equal(p.bouclier, null);
  assert.deepEqual(p.augmetiques, []);
  assert.equal(p.techThrall, false);
  assert.deepEqual(validerProfil(p), []);
  // L'absence se lit comme vide au point de lecture : l'objet d'entrée n'est pas modifié.
  assert.ok(!('psyker' in donnees) && !('champForce' in donnees) && !('bouclier' in donnees) && !('augmetiques' in donnees) && !('techThrall' in donnees));
});

test('normaliserProfil : psyker, champForce, bouclier, augmetiques, techThrall remplis sont normalisés', () => {
  const p = normaliserProfil({
    nom: 'Tech-prêtre', kind: 'PJ', carac: caracBase,
    psyker: { assermente: true, seuilWarpBonus: 2, pouvoirs: ['Éclair psychique'] },
    champForce: { id: 'refractor', nom: 'Réfracteur', protection: '1d10', overload: 10, actif: true, horsService: false },
    bouclier: { nom: 'Bouclier de combat', rating: 4 },
    augmetiques: ['oeil-bionique', 'bras-mecanique'],
    techThrall: true
  });
  assert.deepEqual(p.psyker, { assermente: true, seuilWarpBonus: 2, pouvoirs: ['Éclair psychique'] });
  assert.deepEqual(p.champForce, { id: 'refractor', nom: 'Réfracteur', protection: '1d10', overload: 10, actif: true, horsService: false });
  assert.deepEqual(p.bouclier, { nom: 'Bouclier de combat', rating: 4 });
  assert.deepEqual(p.augmetiques, ['oeil-bionique', 'bras-mecanique']);
  assert.equal(p.techThrall, true);
  assert.deepEqual(validerProfil(p), []);
  // psyker partiel : assermente false par défaut, pouvoirs vide.
  assert.deepEqual(normaliserProfil({ nom: 'X', carac: caracBase, psyker: {} }).psyker, { assermente: false, seuilWarpBonus: null, pouvoirs: [] });
});

test('suivi PJ : conserve les champs existants et accepte en plus corruption, mutations, malignites, perilsTech', () => {
  const suivi = { blessures: 2, critiques: 0, destin: 2, destinBrule: false, etats: ['a-terre'], corruption: 3, mutations: ['griffes'], malignites: [], perilsTech: 1 };
  const p = normaliserProfil({ nom: 'PJ', kind: 'PJ', carac: caracBase, suivi });
  assert.deepEqual(p.suivi, suivi); // passé tel quel, sans réécrire les données
  assert.equal(normaliserProfil({ nom: 'PNJ', kind: 'PNJ', carac: caracBase, suivi }).suivi, null);
});

test('techThrall : un Tech-thrall de rôle Troupe a des blessures critiques = bonus d’E (Mechanicus Joueur p. 113)', () => {
  assert.equal(critiquesMax({ E: 35 }, 'troupe'), 0); // p. 317
  assert.equal(critiquesMax({ E: 35 }, 'troupe', { techThrall: true }), 3); // exception p. 113
  assert.equal(critiquesMax({ E: 35 }, 'elite', { techThrall: true }), 1); // p. 113 ne vise que le rôle Troupe
  const troupe = normaliserProfil({ nom: 'Thrall', kind: 'PNJ', role: 'troupe', carac: { ...caracBase, E: 40 } });
  assert.equal(valeursDerivees(troupe).critiquesMax, 0);
  const thrall = normaliserProfil({ ...troupe, techThrall: true });
  assert.equal(valeursDerivees(thrall).critiquesMax, 4); // bonus d'E 4, p. 113
  // Une valeur fixe imprimée prime toujours (p. 88, 317).
  assert.equal(valeursDerivees({ ...thrall, critiquesMaxFixe: 2 }).critiquesMax, 2);
});

test('normaliserArmureLocalisations : nombre (armure unique PNJ p. 316), objet par localisation (p. 211), absent → 0', () => {
  assert.equal(normaliserArmureLocalisations(5), 5);
  assert.equal(normaliserArmureLocalisations(undefined), 0);
  assert.deepEqual(normaliserArmureLocalisations({ tete: 3, bras: 2, corps: 4 }), { tete: 3, bras: 2, corps: 4 });
  assert.deepEqual(normaliserArmureLocalisations({ 'brasG': 2 }), { brasG: 2 });
});

test('champ de force d’un profil normalisé s’utilise avec resoudreChampForce (p. 142)', () => {
  const p = normaliserProfil({
    nom: 'Inquisiteur', kind: 'PJ', carac: caracBase,
    champForce: { id: 'conversion', actif: true }
  });
  const r = resoudreChampForce({ champ: p.champForce, degatsEntrants: 18, lancer: () => 10 });
  assert.equal(r.flashZone, true); // conversion, réduction 10 >= 10 → aveugle 1 round, p. 142
  assert.equal(r.degatsApresChamp, 8);
  const rHors = resoudreChampForce({ champ: { ...p.champForce, horsService: true }, degatsEntrants: 18, lancer: () => 10 });
  assert.equal(rHors.degatsApresChamp, 18); // champ hors service : plus de protection, p. 142
});

test('validerProfil : un profil v1 sans les 5 champs facultatifs I9 reste valide, sans réécrire les données', () => {
  // Profil tel que sauvegardé avant I9 : psyker, champForce, bouclier, augmetiques, techThrall absents (undefined).
  const profilV1 = {
    id: 'soldat-imperial', nom: 'Soldat impérial', kind: 'PJ', role: null, camp: 'pj',
    taille: 'moyenne', vitesse: 'normale', image: null,
    carac: { ...caracBase }, competences: { Tir: 40 },
    armure: 3, armes: ['fusil-laser'], resolution: 3, destinMax: 2,
    blessuresMaxFixe: null, critiquesMaxFixe: null, initiativeFixe: null,
    traitsTexte: '', notes: '', source: 'Livre de base p. 340',
    suivi: { blessures: 0, critiques: 0, destin: 2, destinBrule: false, etats: [] }
  };
  const avant = JSON.parse(JSON.stringify(profilV1));
  assert.deepEqual(validerProfil(profilV1), []); // absent = lu comme vide, jamais requis
  assert.deepEqual(profilV1, avant); // jamais réécrit dans les données
  assert.ok(!('psyker' in profilV1) && !('champForce' in profilV1) && !('bouclier' in profilV1)
    && !('augmetiques' in profilV1) && !('techThrall' in profilV1));
});

test('validerProfil : tous les profils de donnees-depart.js sont valides, bruts et normalisés', () => {
  // Statblocks bruts du Core Book : sans aucun des champs facultatifs I9 (ni valeurs fixes absentes).
  for (const p of PNJ_DEPART) assert.deepEqual(validerProfil(p), [], p.id);
  // Profils normalisés de la réserve de départ.
  const reserve = reserveDeDepart();
  for (const p of reserve.profils) assert.deepEqual(validerProfil(p), [], p.id);
});

test('validerProfil : les champs facultatifs I9 invalides sont rejetés (tests négatifs)', () => {
  const base = normaliserProfil({ nom: 'X', kind: 'PJ', carac: caracBase });
  assert.deepEqual(validerProfil(base), []); // profil normalisé vide valide
  assert.ok(validerProfil({ ...base, bouclier: { nom: 'Bouclier', rating: -1 } }).some(e => /bouclier/i.test(e))); // rating < 0, p. 141-142
  assert.ok(validerProfil({ ...base, bouclier: { nom: 'Bouclier', rating: '4' } }).some(e => /bouclier/i.test(e))); // rating non numérique
  assert.ok(validerProfil({ ...base, techThrall: 'oui' }).some(e => /techThrall/i.test(e))); // pas un booléen
  assert.ok(validerProfil({ ...base, augmetiques: 'oeil-bionique' }).some(e => /augm/i.test(e))); // pas une liste
  assert.ok(validerProfil({ ...base, champForce: { id: 'refractor', actif: 'oui', horsService: false } }).some(e => /champForce/i.test(e)));
  assert.ok(validerProfil({ ...base, psyker: { assermente: true, pouvoirs: [42] } }).some(e => /psyker/i.test(e))); // pouvoirs non string
  // Un champ absent (undefined) n'est jamais une erreur, même mélangé à des champs remplis.
  const { psyker, ...sansPsyker } = base;
  assert.deepEqual(validerProfil(sansPsyker), []);
});

test('regles.js n’importe que ./tables-critiques.js (moteur pur)', () => {
  const code = readFileSync(new URL('../../../imperium/regles.js', import.meta.url), 'utf8');
  const imports = [...code.matchAll(/from\s+'([^']+)'/g)].map(m => m[1]);
  // Lot 7A : plus l'analyse commune des expressions de dés (js/core/saisie-commune.js, pure, sans import).
  assert.deepEqual(imports, ['./tables-critiques.js', '../js/core/saisie-commune.js']);
});
