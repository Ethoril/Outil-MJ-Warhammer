// Imperium Maledictum : seconde lecture du bestiaire et des armes du Core (un test par point corrigé).
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { composerRencontre, manifesterPouvoir, participant, attaquerDistance, attaquerZone, choisirInversion } from '../../../imperium/rencontre.js';
import { importerCatalogueCompletDansReserve, completerReserve, POUVOIRS_CATALOGUE, ARMES_CATALOGUE } from '../../../imperium/donnees/catalogue.js';
import { creerReserve, ajouterProfil } from '../../../imperium/profils.js';
import { rendreOptionsArme, rendreAttaqueZone, lireOptionsArme } from '../../../imperium/ui-armes.js';

/** Dés scriptés : un appel par dé ; dé manquant -> RangeError. */
function desScriptes({ d100 = [], lancer = [] } = {}) {
  const jets = [...d100], valeurs = [...lancer];
  return {
    d100(meta) {
      const e = jets.shift();
      if (e === undefined) throw new RangeError(`d100 non scripté (${JSON.stringify(meta)})`);
      return e;
    },
    lancer(expression, meta) {
      if (/^[+-]?\d+$/.test(String(expression).trim())) return Number(expression);
      const e = valeurs.shift();
      if (!e) throw new RangeError(`lancer non scripté (${expression}, ${JSON.stringify(meta)})`);
      assert.equal(e[0], expression);
      return e[1];
    }
  };
}

const reserveCore = () => completerReserve(importerCatalogueCompletDansReserve(creerReserve()));
const pouvoir = id => POUVOIRS_CATALOGUE.find(p => p.id === id);
const enTour = (s, id) => ({ ...s, round: 1, ordre: [id], indexTour: 0 });
const nouvellesLignes = (avant, apres) => apres.journal.slice(avant.journal.length).map(l => l.texte);

// ---------------------------------------------------------------------------
// N° 1. Châtiment (Core p. 170) : 2 + bonus de FM + DR, ignore l'Armure
// ---------------------------------------------------------------------------

test('Châtiment manifesté par l’Astropathe (p. 170, 320) : 2 + bonus de FM 6 + DR 5 = 13 dégâts, sans armure', () => {
  const s = enTour(composerRencontre(reserveCore(), ['astropath', 'cult-leader']), 'astropath');
  // Maîtrise psychique (Télépathie) 70, Difficile (-10) -> seuil 60 ; jet 21 -> DR +4, +1 du Focus psy (p. 150)
  const s1 = manifesterPouvoir(s, { id: 'astropath', pouvoir: pouvoir('chatiment'), cibleId: 'cult-leader' }, desScriptes({ d100: [21] }));
  assert.equal(participant(s1, 'cult-leader').blessures, 13, 'l’armure 2 du chef de culte est ignorée');
  assert.equal(participant(s1, 'astropath').chargeWarp, 2, 'la Charge Warp reste gagnée');
  assert.ok(nouvellesLignes(s, s1).some(t => /Châtiment.*2 \+ bonus de FM 6 \+ DR 5 = 13.*ignore l’armure.*p\. 170/.test(t)));
});

test('Châtiment raté : aucun dégât', () => {
  const s = enTour(composerRencontre(reserveCore(), ['astropath', 'cult-leader']), 'astropath');
  const s1 = manifesterPouvoir(s, { id: 'astropath', pouvoir: pouvoir('chatiment'), cibleId: 'cult-leader' }, desScriptes({ d100: [88] }));
  assert.equal(participant(s1, 'cult-leader').blessures, 0);
});

test('Châtiment sans cible désignée : le journal donne la formule, rien n’est appliqué', () => {
  const s = enTour(composerRencontre(reserveCore(), ['astropath', 'cult-leader']), 'astropath');
  const s1 = manifesterPouvoir(s, { id: 'astropath', pouvoir: pouvoir('chatiment') }, desScriptes({ d100: [21] }));
  assert.equal(participant(s1, 'cult-leader').blessures, 0);
  assert.ok(nouvellesLignes(s, s1).some(t => /2 \+ bonus de FM 6 \+ DR 5 = 13.*désignez la cible/.test(t)));
});

test('Châtiment d’un PJ psyker : dégâts appliqués une seule fois', () => {
  let r = ajouterProfil(reserveCore(), {
    id: 'pj-psyker', nom: 'Psyker PJ', kind: 'PJ', camp: 'pj',
    carac: { CC: 30, CT: 30, F: 30, E: 30, Ag: 30, Int: 30, Per: 30, FM: 50, Soc: 30 },
    competences: { 'Maîtrise psychique': 60 }, armure: 0, armes: [], destinMax: 3,
    psyker: { assermente: false, seuilWarpBonus: 0, pouvoirs: ['chatiment'] }
  });
  const s = enTour(composerRencontre(r, ['pj-psyker', 'cult-leader']), 'pj-psyker');
  // seuil 60 - 10 = 50 ; jet 30 -> DR +2 ; 2 + 5 + 2 = 9
  const s1 = manifesterPouvoir(s, { id: 'pj-psyker', pouvoir: pouvoir('chatiment'), cibleId: 'cult-leader' }, desScriptes({ d100: [30] }));
  assert.equal(participant(s1, 'cult-leader').blessures, 9);
});

test('Autres pouvoirs à dégâts des profils du Core (Nova, p. 169) : le journal donne le total et renvoie au livre', () => {
  const s = enTour(composerRencontre(reserveCore(), ['rogue-psyker', 'cult-leader']), 'rogue-psyker');
  const s1 = manifesterPouvoir(s, { id: 'rogue-psyker', pouvoir: pouvoir('nova') }, desScriptes({ d100: [11] }));
  assert.equal(participant(s1, 'cult-leader').blessures, 0, 'Nova n’est pas appliquée d’office (test opposé, armure)');
  assert.ok(nouvellesLignes(s, s1).some(t => /Nova.*4 \+ bonus de FM 5 \+ DR \d+ = \d+.*p\. 169/.test(t)));
});

// ---------------------------------------------------------------------------
// Tirs des participants : réserve à trois (tireur, cible, voisin de la cible)
// ---------------------------------------------------------------------------

const CARAC = { CC: 40, CT: 50, F: 40, E: 40, Ag: 40, Int: 40, Per: 40, FM: 40, Soc: 40 };

function rencontreDeTir(armeIds, competences = { Tir: 50 }) {
  let r = reserveCore();
  r = ajouterProfil(r, { id: 'tireur', nom: 'Tireur', kind: 'PJ', camp: 'pj', carac: CARAC, competences, armure: 0, armes: armeIds, destinMax: 3 });
  r = ajouterProfil(r, { id: 'cible', nom: 'Cible', kind: 'PNJ', camp: 'ennemi', role: 'elite', carac: CARAC, competences: {}, armure: 0, armes: [], destinMax: 0 });
  r = ajouterProfil(r, { id: 'voisin', nom: 'Voisin', kind: 'PNJ', camp: 'ennemi', role: 'elite', carac: CARAC, competences: {}, armure: 0, armes: [], destinMax: 0 });
  return enTour(composerRencontre(r, ['tireur', 'cible', 'voisin']), 'tireur');
}

// ---------------------------------------------------------------------------
// N° 4-5. Dispersion (p. 125), Lance-flammes (p. 124), bolters (p. 129)
// ---------------------------------------------------------------------------

test('Bolter, tir normal (Dispersion native, p. 125, 129) : le voisin désigné rate l’esquive et subit la moitié', () => {
  const s = rencontreDeTir(['bolter']);
  // jet 21 -> DR +3 : 8 + 3 = 11 ; voisin : esquive 90 ratée, moitié arrondie au-dessus = 6
  const s1 = attaquerDistance(s, { id: 'tireur', cibleId: 'cible', armeId: 'bolter', modeDefense: 'aucune', victimesSpreadIds: ['voisin'] },
    desScriptes({ d100: [21, 90], lancer: [['1d10', 5]] }));
  assert.equal(participant(s1, 'cible').blessures, 11);
  assert.equal(participant(s1, 'voisin').blessures, 6);
});

test('Bolter en Tir rapide (dispersion) : arme déjà Dispersion -> dégâts pleins au voisin qui rate (p. 125)', () => {
  const s = rencontreDeTir(['bolter']);
  const s1 = attaquerDistance(s, { id: 'tireur', cibleId: 'cible', armeId: 'bolter', mode: 'rapide-spread', modeDefense: 'aucune', victimesSpreadIds: ['voisin'] },
    desScriptes({ d100: [21, 90], lancer: [['1d10', 5]] }));
  assert.equal(participant(s1, 'voisin').blessures, 11);
});

test('Esquive réussie du voisin : aucun dégât (p. 125)', () => {
  const s = rencontreDeTir(['bolter']);
  const s1 = attaquerDistance(s, { id: 'tireur', cibleId: 'cible', armeId: 'bolter', modeDefense: 'aucune', victimesSpreadIds: ['voisin'] },
    desScriptes({ d100: [21, 10] }));
  assert.equal(participant(s1, 'voisin').blessures, 0);
});

test('Lance-flammes (p. 124 « have Spread ») : le voisin désigné subit la moitié', () => {
  const s = rencontreDeTir(['lance-flammes']);
  const s1 = attaquerDistance(s, { id: 'tireur', cibleId: 'cible', armeId: 'lance-flammes', modeDefense: 'aucune', victimesSpreadIds: ['voisin'] },
    desScriptes({ d100: [21, 90, 99, 99, 99, 99], lancer: [['1d10', 5]] }));
  assert.equal(participant(s1, 'voisin').blessures, 6);
});

test('Sans victime désignée, le journal rappelle la règle de Dispersion (test Intermédiaire, moitié, p. 125)', () => {
  const s = rencontreDeTir(['bolter']);
  const s1 = attaquerDistance(s, { id: 'tireur', cibleId: 'cible', armeId: 'bolter', modeDefense: 'aucune' }, desScriptes({ d100: [21] }));
  assert.equal(participant(s1, 'voisin').blessures, 0);
  const lignes = nouvellesLignes(s, s1);
  assert.ok(lignes.some(t => /Dispersion.*Intermédiaire \(\+0\).*Réflexes \(Esquive\).*moitié des dégâts \(6\).*désignez les victimes.*p\. 125/.test(t)), lignes.join('\n'));
});

test('Note du Tir rapide en dispersion (p. 125) : test d’Esquive, et plein si l’arme a déjà Dispersion', () => {
  const s = rencontreDeTir(['bolter']);
  const s1 = attaquerDistance(s, { id: 'tireur', cibleId: 'cible', armeId: 'bolter', mode: 'rapide-spread', modeDefense: 'aucune' }, desScriptes({ d100: [21] }));
  const lignes = nouvellesLignes(s, s1);
  assert.ok(lignes.some(t => /Intermédiaire \(\+0\).*Réflexes \(Esquive\).*dégâts pleins \(11\).*déjà Dispersion.*p\. 125/.test(t)), lignes.join('\n'));
  assert.ok(!lignes.some(t => /subissent la moitié des dégâts \(p\. 125\)/.test(t)), 'plus l’ancienne note sans test');
});

// ---------------------------------------------------------------------------
// N° 6. Plasma en Surcharge : maladresse -> détonation d'office (p. 130)
// ---------------------------------------------------------------------------

test('Pistolet plasma surchargé, maladresse 3 (« Arme lâchée » d’ordinaire) : il détone d’office (p. 130)', () => {
  const s = rencontreDeTir(['pistolet-plasma']);
  // 88 : échec double -> maladresse (p. 213) ; table 1d10 = 3 ; bras droit (Une main) ; 10 dégâts
  const s1 = attaquerDistance(s, { id: 'tireur', cibleId: 'cible', armeId: 'pistolet-plasma', mode: 'surcharger', modeDefense: 'aucune' },
    desScriptes({ d100: [88, 99, 99], lancer: [['1d10', 3]] }));
  assert.ok(!participant(s1, 'tireur').armes.includes('pistolet-plasma'), 'l’arme est détruite');
  assert.ok(participant(s1, 'tireur').blessures > 0);
  assert.ok(nouvellesLignes(s, s1).some(t => /Surcharge.*détone.*p\. 130/.test(t)));
});

test('Pistolet plasma sans Surcharge, maladresse 3 : arme lâchée, pas de détonation (p. 125, 355)', () => {
  const s = rencontreDeTir(['pistolet-plasma']);
  const s1 = attaquerDistance(s, { id: 'tireur', cibleId: 'cible', armeId: 'pistolet-plasma', modeDefense: 'aucune' },
    desScriptes({ d100: [88], lancer: [['1d10', 3]] }));
  assert.ok(participant(s1, 'tireur').armes.includes('pistolet-plasma'));
  assert.equal(participant(s1, 'tireur').blessures, 0);
});

// ---------------------------------------------------------------------------
// N° 7. Armes à toile et à aiguilles (p. 131)
// ---------------------------------------------------------------------------

const etat = (s, id, etatId) => participant(s, id).etats.find(e => e.id === etatId);

test('Toilleur : DR final +4 -> Entravé (majeur) ; DR +3 -> mineur (p. 131)', () => {
  const fort = attaquerDistance(rencontreDeTir(['toilleur']), { id: 'tireur', cibleId: 'cible', armeId: 'toilleur', modeDefense: 'aucune' }, desScriptes({ d100: [10, 99, 99] }));
  assert.equal(etat(fort, 'cible', 'entrave')?.niveau, 'majeur');
  const faible = attaquerDistance(rencontreDeTir(['toilleur']), { id: 'tireur', cibleId: 'cible', armeId: 'toilleur', modeDefense: 'aucune' }, desScriptes({ d100: [21, 99, 99] }));
  assert.equal(etat(faible, 'cible', 'entrave')?.niveau, 'mineur');
});

test('Pistolet à aiguilles : coup à la tête -> Empoisonné (majeur) ; ailleurs -> mineur (p. 131)', () => {
  const tete = attaquerDistance(rencontreDeTir(['pistolet-a-aiguilles']), { id: 'tireur', cibleId: 'cible', armeId: 'pistolet-a-aiguilles', modeDefense: 'aucune', cibleLocalisation: 'tete' },
    desScriptes({ d100: [10, 99, 99] }));
  assert.equal(etat(tete, 'cible', 'empoisonne')?.niveau, 'majeur');
  const corps = attaquerDistance(rencontreDeTir(['pistolet-a-aiguilles']), { id: 'tireur', cibleId: 'cible', armeId: 'pistolet-a-aiguilles', modeDefense: 'aucune', cibleLocalisation: 'corps' },
    desScriptes({ d100: [10, 99, 99] }));
  assert.equal(etat(corps, 'cible', 'empoisonne')?.niveau, 'mineur');
});

// ---------------------------------------------------------------------------
// N° 8. Lance-grenades et lance-missiles (p. 130, 134, 136) : la munition chargée donne dégâts, traits et effets
// ---------------------------------------------------------------------------

const ARTILLEUR = { Tir: 50, 'Tir (Artillerie)': 60 };
const munitionDe = id => ARMES_CATALOGUE[id];

test('Lance-grenades sans grenade choisie : l’outil le dit, aucun dé, aucune munition dépensée (p. 130)', () => {
  const s = rencontreDeTir(['lance-grenades'], ARTILLEUR);
  const s1 = attaquerDistance(s, { id: 'tireur', cibleId: 'cible', armeId: 'lance-grenades', modeDefense: 'aucune' }, desScriptes());
  assert.equal(participant(s1, 'tireur').munitionsParArme['lance-grenades'], 6);
  assert.ok(nouvellesLignes(s, s1).some(t => /Lance-grenades.*choisissez la grenade.*p\. 130, 134/.test(t)));
});

test('Lance-grenades chargé d’une grenade krak : 12 + DR de la grenade, Tir (Artillerie) du lanceur, une munition (p. 130, 136)', () => {
  const s = rencontreDeTir(['lance-grenades'], ARTILLEUR);
  // Artillerie 60, jet 41 -> DR +2 (avec Tir 50, ce serait +1) ; 12 + 2 = 14
  const s1 = attaquerDistance(s, { id: 'tireur', cibleId: 'cible', armeId: 'lance-grenades', modeDefense: 'aucune', projectile: munitionDe('grenade-krak') },
    desScriptes({ d100: [41] }));
  assert.equal(participant(s1, 'cible').blessures, 14);
  assert.equal(participant(s1, 'tireur').munitionsParArme['lance-grenades'], 5);
  assert.deepEqual(s1.armes['lance-grenades'], s.armes['lance-grenades'], 'le lanceur reste lui-même après le tir');
});

test('Lance-missiles : missile krak accepté, grenade krak refusée (missiles et grenades ne s’échangent pas, p. 134)', () => {
  const s = rencontreDeTir(['lance-missiles'], ARTILLEUR);
  const refus = attaquerDistance(s, { id: 'tireur', cibleId: 'cible', armeId: 'lance-missiles', modeDefense: 'aucune', projectile: munitionDe('grenade-krak') }, desScriptes());
  assert.equal(participant(refus, 'cible').blessures, 0);
  assert.ok(nouvellesLignes(s, refus).some(t => /Grenade krak.*refusé/.test(t)));
  // F 40 < Lourd (4) : Désavantage ; jet 14 inversé en 41 -> DR +2 ; 16 + 2 - 0 = 18 -> 16 blessures (maximum), test d'Endurance
  const tir = attaquerDistance(s, { id: 'tireur', cibleId: 'cible', armeId: 'lance-missiles', modeDefense: 'aucune', projectile: munitionDe('missile-krak') },
    desScriptes({ d100: [14, 99, 99], lancer: [['1d10', 1], ['1d10', 1]] }));
  assert.ok(nouvellesLignes(s, tir).some(t => /Lance-missiles portatif \(Missile krak\)/.test(t)));
  assert.equal(participant(tir, 'tireur').munitionsParArme['lance-missiles'], 0);
});

test('Lance-grenades chargé d’une grenade à fragmentation : elle vise une zone (Explosion), 6 + DR à ceux qui n’esquivent pas (p. 124, 136)', () => {
  const s = rencontreDeTir(['lance-grenades'], ARTILLEUR);
  const refus = attaquerDistance(s, { id: 'tireur', cibleId: 'cible', armeId: 'lance-grenades', modeDefense: 'aucune', projectile: munitionDe('grenade-fragmentation') }, desScriptes());
  assert.ok(nouvellesLignes(s, refus).some(t => /vise une zone/.test(t)));
  // une seule zone : tous y sont, lanceur compris ; aucune esquive ; jet 41 -> DR +2 ; 6 + 2 = 8
  const s1 = attaquerZone(s, { id: 'tireur', armeId: 'lance-grenades', zoneId: 'zone-1', esquive: 'aucune', projectile: munitionDe('grenade-fragmentation') }, desScriptes({ d100: [41] }));
  assert.equal(participant(s1, 'cible').blessures, 8);
  assert.equal(participant(s1, 'tireur').munitionsParArme['lance-grenades'], 5);
});

test('Écran : le tir au lanceur propose les munitions qui visent une créature, l’attaque de zone celles à Explosion (p. 130, 134, 136)', () => {
  const tirLG = rendreOptionsArme(ARMES_CATALOGUE['lance-grenades'], 'tireur', 'cible', 'tir');
  assert.match(tirLG, /data-option-arme="projectile"/);
  assert.match(tirLG, /value="grenade-krak"/);
  assert.doesNotMatch(tirLG, /value="grenade-fragmentation"|value="missile-krak"/);
  const tirLM = rendreOptionsArme(ARMES_CATALOGUE['lance-missiles'], 'tireur', 'cible', 'tir');
  assert.match(tirLM, /value="missile-krak"/);
  assert.doesNotMatch(tirLM, /value="grenade-krak"/);
  const s = rencontreDeTir(['lance-grenades'], ARTILLEUR);
  const zone = rendreAttaqueZone(s, participant(s, 'tireur'), false);
  assert.match(zone, /id="zone-projectile"/);
  assert.match(zone, /value="grenade-fragmentation"/);
  assert.doesNotMatch(zone, /value="grenade-krak"/);
  assert.equal(lireOptionsArme(o => (o === 'projectile' ? 'grenade-krak' : null)).projectile.id, 'grenade-krak');
});

// ---------------------------------------------------------------------------
// N° 11. Lance-flammes sur une zone (p. 124) : danger mineur (p. 206) jusqu'à la fin du prochain tour
// ---------------------------------------------------------------------------

test('Lance-flammes visant une zone : danger mineur de 5 dégâts, deux rounds, une munition, sans test (p. 124, 206)', () => {
  const s = rencontreDeTir(['lance-flammes']);
  const s1 = attaquerZone(s, { id: 'tireur', armeId: 'lance-flammes', zoneId: 'zone-1', esquive: 'aucune' }, desScriptes());
  assert.deepEqual(s1.zones.find(z => z.id === 'zone-1').nuages, [{ id: 'lance-flammes', rounds: 2 }]);
  assert.equal(participant(s1, 'tireur').munitionsParArme['lance-flammes'], 3);
  assert.ok(nouvellesLignes(s, s1).some(t => /danger mineur.*5 dégâts.*fin de son prochain tour.*p\. 124, 206/.test(t)));
  assert.match(rendreAttaqueZone(s, participant(s, 'tireur'), false), /value="lance-flammes"/, 'le lance-flammes est proposé dans l’attaque d’une zone');
});

test('Lance-flammes : une zone hors de portée est refusée (p. 124 « a Zone within range »)', () => {
  let r = reserveCore();
  r = ajouterProfil(r, { id: 'tireur', nom: 'Tireur', kind: 'PJ', camp: 'pj', carac: CARAC, competences: { Tir: 50 }, armure: 0, armes: ['flamme-a-main'], destinMax: 3 });
  const zones = [1, 2, 3].map(i => ({ id: `zone-${i}`, nom: `Zone ${i}`, traits: [] }));
  const s = enTour(composerRencontre(r, ['tireur'], { zones }), 'tireur');
  // flamme à main : portée courte (sa zone) ; la zone 3 est à portée longue
  const s1 = attaquerZone(s, { id: 'tireur', armeId: 'flamme-a-main', zoneId: 'zone-3', esquive: 'aucune' }, desScriptes());
  assert.equal(s1.zones.find(z => z.id === 'zone-3').nuages ?? undefined, undefined);
  assert.ok(nouvellesLignes(s, s1).some(t => /hors de portée/.test(t)));
});

// ---------------------------------------------------------------------------
// Carabine laser (p. 132) : « Rapid Fire » sans rang imprimé, rang 2 fixé par le MJ le 27/12/2026
// ---------------------------------------------------------------------------

test('Carabine laser : Tir rapide au rang 2 du MJ, deux munitions et +2 dégâts (p. 125, 132)', () => {
  const s = rencontreDeTir(['carabine-laser']);
  const s1 = attaquerDistance(s, { id: 'tireur', cibleId: 'cible', armeId: 'carabine-laser', mode: 'rapide-degats', modeDefense: 'aucune' }, desScriptes({ d100: [23] }));
  const s2 = s1.enAttente ? choisirInversion(s1, 'keep', desScriptes()) : s1;
  assert.equal(participant(s2, 'tireur').munitionsParArme['carabine-laser'], 4);
  assert.match(ARMES_CATALOGUE['carabine-laser'].resume, /rang 2 fixé par le MJ le 27\/12\/2026/);
});

test('Tir rapide sans rang : les deux modes sont refusés, la Rafale reste permise (p. 124-125)', () => {
  const avec = rencontreDeTir(['carabine-laser']);
  const s = { ...avec, armes: { ...avec.armes, 'carabine-laser': { ...avec.armes['carabine-laser'], traits: avec.armes['carabine-laser'].traits.map(t => (t.id === 'rapid-fire' ? { id: t.id } : t)) } } };
  for (const mode of ['rapide-spread', 'rapide-degats']) {
    const s1 = attaquerDistance(s, { id: 'tireur', cibleId: 'cible', armeId: 'carabine-laser', mode, modeDefense: 'aucune' }, desScriptes());
    assert.equal(participant(s1, 'tireur').munitionsParArme['carabine-laser'], 6, mode);
    assert.ok(nouvellesLignes(s, s1).some(t => /Tir rapide.*sans rang.*p. 124-125/.test(t)), mode);
  }
  const rafale = attaquerDistance(s, { id: 'tireur', cibleId: 'cible', armeId: 'carabine-laser', mode: 'rafale', modeDefense: 'aucune' }, desScriptes({ d100: [21] }));
  assert.equal(participant(rafale, 'tireur').munitionsParArme['carabine-laser'], 5);
  assert.ok(participant(rafale, 'cible').blessures > 0);
});

// ---------------------------------------------------------------------------
// Armes à chaîne (p. 126-127) : « while active, chain weapons impose Disadvantage on Stealth Tests »
// ---------------------------------------------------------------------------

test('Armes à chaîne : le résumé rappelle le Désavantage en Discrétion une fois activées (Core p. 126-127)', () => {
  for (const id of ['hache-a-chaine', 'epee-tronconneuse', 'eviscerateur', 'tronconneuse-burnout-tranlo', 'hallebarde-a-chaine-viridan-mk-ii']) {
    assert.match(ARMES_CATALOGUE[id].resume, /activée.*Désavantage aux tests de Discrétion.*p\. 126-127/, id);
  }
});

test('Attaque de zone au lance-grenades sans grenade choisie : refus clair (p. 130)', () => {
  const s = rencontreDeTir(['lance-grenades'], ARTILLEUR);
  const s1 = attaquerZone(s, { id: 'tireur', armeId: 'lance-grenades', zoneId: 'zone-1', esquive: 'aucune' }, desScriptes());
  assert.ok(nouvellesLignes(s, s1).some(t => /choisissez la grenade/.test(t)));
});

// ---------------------------------------------------------------------------
// Contre-vérification du 27/12/2026 : tirs en attente, défenses des victimes de la Dispersion, anciennes réserves
// ---------------------------------------------------------------------------

// Dés scriptés puis 50 et 1 : jets de suite (douleur, critique) hors sujet.
const desSuite = (d100 = [], lancer = 1) => ({ d100: () => (d100.length ? d100.shift() : 50), lancer: e => (/^\d+$/.test(e) ? Number(e) : lancer) });
const changer = (s, id, champs) => ({ ...s, participants: s.participants.map(p => (p.id === id ? { ...p, ...champs } : p)) });
const costaud = s => ({ ...s, participants: s.participants.map(p => ({ ...p, blessuresMax: 60 })) });

test('Lanceur et inversion du jet (p. 130, 189) : la munition chargée compte encore après le choix', () => {
  for (const [armeId, id, base] of [['lance-grenades', 'grenade-krak', 12], ['lance-missiles', 'missile-krak', 16]]) {
    const s = changer(costaud(rencontreDeTir([armeId], ARTILLEUR)), 'tireur', { carac: { ...CARAC, F: 60 } });
    const attente = attaquerDistance(s, { id: 'tireur', cibleId: 'cible', armeId, modeDefense: 'aucune', avantages: ['x'], projectile: munitionDe(id), victimesSpreadIds: ['voisin'] }, desSuite([41]));
    assert.equal(attente.enAttente?.type, 'inversion', id);
    const s1 = choisirInversion(attente, 'keep', desSuite([90, 90]));
    assert.equal(participant(s1, 'cible').blessures, base + 2, `${id} : dégâts de la munition + DR 2`);
    assert.ok(participant(s1, 'voisin').blessures > 0, `${id} : Dispersion de la munition`);
    assert.deepEqual(s1.armes[armeId], s.armes[armeId], 'le lanceur reprend sa place, sans Instable');
  }
  const s = costaud(rencontreDeTir(['lance-grenades'], ARTILLEUR));
  const zone = attaquerZone(s, { id: 'tireur', armeId: 'lance-grenades', zoneId: 'zone-1', esquive: 'aucune', avantages: ['x'], projectile: munitionDe('grenade-fragmentation') }, desSuite([41]));
  assert.equal(participant(choisirInversion(zone, 'keep', desSuite()), 'cible').blessures, 8);
});

test('Lance-grenades : les grenades « Thrown, Ordnance » de l’Inquisition se chargent (IPG p. 91), pas la grenade à toile', () => {
  const s = rencontreDeTir(['lance-grenades'], ARTILLEUR);
  const zone = rendreAttaqueZone(s, participant(s, 'tireur'), false);
  for (const id of ['grenade-hallucinogene', 'grenade-psychotroke', 'grenade-psyk-out-ipg', 'grenade-rad']) {
    assert.match(zone, new RegExp(`value="${id}"`), id);
    const s1 = attaquerZone(s, { id: 'tireur', armeId: 'lance-grenades', zoneId: 'zone-1', esquive: 'aucune', projectile: munitionDe(id) }, desSuite([21]));
    assert.equal(participant(s1, 'tireur').munitionsParArme['lance-grenades'], 5, id);
  }
  assert.doesNotMatch(zone, /value="grenade-a-toile"/);
});

test('Dispersion : champ de force, forme éphémère et armure de démon de chaque victime (p. 125, 142, 353)', () => {
  const tirer = (cible, voisin, lancer = 1) => {
    const s = changer(changer(costaud(rencontreDeTir(['bolter'])), 'cible', cible), 'voisin', voisin);
    return attaquerDistance(s, { id: 'tireur', cibleId: 'cible', armeId: 'bolter', modeDefense: 'aucune', victimesSpreadIds: ['voisin'] }, desSuite([21, 90], lancer));
  };
  const penetrant = ARMES_CATALOGUE.bolter.traits.find(t => t.id === 'penetrating').valeur;
  // moitié de 11 = 6
  const temoin = participant(tirer({}, { armure: 4 }), 'voisin').blessures;
  assert.equal(temoin, 6 - Math.max(0, 4 - penetrant));
  assert.equal(participant(tirer({}, { armure: 4, formeEphemere: true }), 'voisin').blessures, 2, 'victime éphémère : Pénétrant sans effet');
  assert.equal(participant(tirer({ formeEphemere: true }, { armure: 4 }), 'voisin').blessures, temoin, 'cible éphémère : Pénétrant vaut encore pour le voisin');
  const champForce = { id: 'refractor', nom: 'Champ', protection: '1d10', overload: 10, actif: true, horsService: false };
  assert.equal(participant(tirer({}, { champForce }, 5), 'voisin').blessures, 1, 'champ 5 contre 6 dégâts');
  assert.equal(participant(tirer({}, { armureDes: '1d5', armure: 0, formeEphemere: true }, 3), 'voisin').blessures, 3, 'armure 1d5 = 3 contre 6 dégâts');
});

test('Châtiment ignore l’Armure (p. 170), pas le champ de force (p. 142 « works against all attacks »)', () => {
  const s = enTour(composerRencontre(reserveCore(), ['astropath', 'ministorum-priest']), 'astropath');
  const actif = changer(s, 'ministorum-priest', { champForce: { ...participant(s, 'ministorum-priest').champForce, overload: 30, actif: true } });
  const jouer = etat => participant(manifesterPouvoir(etat, { id: 'astropath', pouvoir: pouvoir('chatiment'), cibleId: 'ministorum-priest' }, desSuite([31], 4)), 'ministorum-priest').blessures;
  assert.equal(jouer(changer(s, 'ministorum-priest', { champForce: null })) - jouer(actif), 4);
});

test('Anciennes réserves : la carabine laser sans rang reçoit le rang 2, le Rosarius du Prêtre perd le flash', () => {
  const r = importerCatalogueCompletDansReserve(creerReserve());
  const carabine = { ...r.armes['carabine-laser'], traits: r.armes['carabine-laser'].traits.map(t => (t.id === 'rapid-fire' ? { id: t.id } : t)) };
  const vieux = p => (p.id === 'ministorum-priest' ? { ...p, champForce: { ...p.champForce, id: 'rosarius' } } : p);
  const lue = completerReserve({ ...r, armes: { ...r.armes, 'carabine-laser': carabine }, profils: r.profils.map(vieux) });
  assert.equal(lue.armes['carabine-laser'].traits.find(t => t.id === 'rapid-fire').valeur, 2);
  assert.equal(lue.profils.find(p => p.id === 'ministorum-priest').champForce.id, 'refractor');
  const rang3 = { ...carabine, traits: carabine.traits.map(t => (t.id === 'rapid-fire' ? { ...t, valeur: 3 } : t)) };
  assert.equal(completerReserve({ ...r, armes: { ...r.armes, 'carabine-laser': rang3 } }).armes['carabine-laser'].traits.find(t => t.id === 'rapid-fire').valeur, 3, 'rang choisi par le MJ gardé');
});
