// Lot I27 : extension du moteur de rencontre (options p. 314, psychique, corruption, montures, vehicules).
// Toutes les regles sont deleguees aux moteurs purs (regles.js, psychique.js, corruption.js, vehicules.js) ;
// ce fichier ne teste que le relais : pages Core Book citees (page PDF = page imprimée), PL = Mechanicus joueur.
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import {
  composerRencontre, definirOptionsRegles, reporterSurReserve,
  commencerRound, passerTour,
  attaquerMelee, attaquerDistance, choisirTirEnMelee, choisirInversion, engager, desengager, relancerScroll,
  basculerChampForce, parerBouclierZone,
  manifesterPouvoir, purgerWarp, cesserPouvoirSoutenu,
  exposerCorruption, testerSeuilCorruption, choisirForgerAme, executerRiteBinaire, connecterNoosphere, duelNoospherique,
  monterSurCreature, descendreDeMonture, deplacerZone,
  ajouterVehicule, embarquerVehicule, deplacerVehicule, attaquerVehicule,
  manoeuvreEvasiveVehicule, eperonnerVehicule, reparerVehicule,
  initierPossession, resisterPossession, dechainerDemon, exorciserDemon, lierDemon,
  tirerDaemonblade, corruptionDaemonblade, fortifySanctity,
  actionVehicule, critiqueVehicule, actionsVehiculeConnues, donneesVehiculeR4,
  quirkDeficienceVehicule, effetsTraitsVehicule,
  participant, retirerEtat, appliquerEtat, depenserDestin
} from '../../../imperium/rencontre.js';
import { reserveDeDepart } from '../../../imperium/donnees-depart.js';
import { ARMES_CORE } from '../../../imperium/donnees/armes-core.js';
import { ajouterProfil, trouverProfil } from '../../../imperium/profils.js';

/** Fournisseur de des scriptes : un appel par dé ; dé manquant -> RangeError. */
function desScriptes({ d100 = [], lancer = [] } = {}) {
  const jets = [...d100], valeurs = [...lancer];
  return {
    d100(meta) {
      const e = jets.shift();
      if (e === undefined) throw new RangeError(`d100 non scripté demandé (${JSON.stringify(meta)})`);
      return typeof e === 'number' ? e : { jet: e.jet };
    },
    lancer(expression) {
      if (/^[+-]?\d+$/.test(String(expression).trim())) return Number(expression);
      const e = valeurs.shift();
      if (!e) throw new RangeError(`lancer non scripté demandé (${expression})`);
      assert.equal(e[0], expression, 'expression de dé inattendue');
      return e[1];
    }
  };
}

/** Applique fn à l'état sans jamais le mutter : vérifie la pureté à chaque action. */
function pur(s, fn) {
  const snapshot = JSON.stringify(s);
  const r = fn(s);
  assert.equal(JSON.stringify(s), snapshot, 'l’état passé en paramètre ne doit pas être muté');
  return r;
}

/** Participants déjà connectés à la noosphère (PL p. 131), comme après une connexion réussie. */
const connectes = (s, ...ids) => ({ ...s, participants: s.participants.map(p => (ids.includes(p.id) ? { ...p, connecteNoosphere: true } : p)) });

const ZONES2 =[{ id: 'zone-1', nom: 'Zone 1', traits: [] }, { id: 'zone-2', nom: 'Zone 2', traits: [] }];

const CARAC_BASE = { CC: 40, CT: 50, F: 30, E: 40, Ag: 60, Int: 40, Per: 60, FM: 51, Soc: 40 };

/** Réserve avec un PJ psyker (champ réfracteur + bouclier) et un PJ simple témoin. */
function reservePsyker() {
  let r = reserveDeDepart();
  r = ajouterProfil(r, {
    id: 'psy', nom: 'Psyker', kind: 'PJ', camp: 'pj',
    taille: 'moyenne', vitesse: 'normale', carac: { ...CARAC_BASE },
    competences: { Tir: 60, Mêlée: 60, 'Maîtrise psychique': 50, 'Discipline (Psychique)': 50, 'Discipline': 40, 'Endurance (Douleur)': 50, Tech: 60, Pilotage: 50, Athlétisme: 40 },
    armure: 0, armes: ['pistolet-laser', 'canon-a-main', 'electro-matraque'], resolution: 3, destinMax: 3,
    psyker: { assermente: true, seuilWarpBonus: 0, pouvoirs: ['smite'] },
    champForce: { id: 'refractor', nom: 'Champ réfracteur', protection: '1d10', overload: 10, actif: true, horsService: false },
    bouclier: { nom: 'Bouclier énergétique', rating: 3 },
    suivi: { corruption: 3, mutations: ['mutation-x'], malignites: [], perilsTech: ['peril-y'], blessures: 0, critiques: [], destin: 3, destinBrule: 0, etats: [] },
    source: 'profil de test I27'
  });
  return r;
}

/** Profil PNJ cible simple (camp ennemi, zone 1). */
function profilCible(id, extra = {}) {
  return {
    id, nom: id, kind: 'PNJ', role: 'troupe', camp: 'ennemi',
    taille: 'moyenne', vitesse: 'normale',
    carac: { CC: 35, CT: 35, F: 30, E: 40, Ag: 40, Int: 20, Per: 30, FM: 30, Soc: 20 },
    competences: { Mêlée: 40, Tir: 40, Endurance: 50, 'Endurance (Douleur)': 50 },
    armure: 0, armes: ['couteau'], resolution: 1, ...extra, source: 'profil de test I27'
  };
}

// ---------------------------------------------------------------------------
// Etat initial etendu et options p. 314 (desactivees par defaut)
// ---------------------------------------------------------------------------

test('composerRencontre : champs etendus I27 initialises, options p. 314 eteintes par defaut, definirOptionsRegles (p. 314)', () => {
  const reserve = reservePsyker();
  const s = composerRencontre(reserve, ['psy', 'ganger']);
  const p = participant(s, 'psy');
  assert.equal(p.chargeWarp, 0);
  assert.deepEqual(p.pouvoirsSoutenus, []);
  assert.equal(p.perilsEnAttente, null);
  assert.equal(p.corruption, 3); // repris du suivi (p. 221-224)
  assert.deepEqual(p.mutations, ['mutation-x']);
  assert.deepEqual(p.malignites, []);
  assert.deepEqual(p.perilsTech, ['peril-y']);
  assert.equal(p.montureId, null);
  assert.equal(p.sanglage, false);
  assert.equal(p.champForce.id, 'refractor'); // clone du profil (p. 142)
  assert.equal(p.champForce.actif, true);
  assert.equal(p.bouclier.rating, 3);
  assert.equal(p.bouclierZoneBloquee, null);
  assert.equal(p.evasionVehiculeDR, 0);
  assert.deepEqual(s.vehicules, []);
  assert.deepEqual(s.options, { tirEnMelee: false, resistanceEtats: false, possessionDemoniaque: false, marquesPhysiquesChaos: false });
  // definirOptionsRegles : patch fusionne, desactivable a tout moment (p. 314)
  const s2 = pur(s, st => definirOptionsRegles(st, { tirEnMelee: true }));
  assert.equal(s2.options.tirEnMelee, true);
  assert.equal(s2.options.resistanceEtats, false);
  const s3 = pur(s2, st => definirOptionsRegles(st, { tirEnMelee: false, resistanceEtats: true }));
  assert.equal(s3.options.tirEnMelee, false);
  assert.equal(s3.options.resistanceEtats, true);
  assert.throws(() => definirOptionsRegles(s, 'tirEnMelee'), RangeError);
});

test('Daemonhost : 70 de Corruption a l\'entree uniquement avec l\'option possessionDemoniaque (IGG p. 81)', () => {
  let reserve = reserveDeDepart();
  reserve = ajouterProfil(reserve, profilCible('hote-de-demon', { nom: 'Hôte de démon' }));
  const sans = composerRencontre(reserve, ['hote-de-demon']);
  assert.equal(participant(sans, 'hote-de-demon').corruption, 0);
  const avec = composerRencontre(reserve, ['hote-de-demon'], { optionsRegles: { possessionDemoniaque: true } });
  assert.equal(participant(avec, 'hote-de-demon').corruption, 70); // IGG p. 81
  assert.equal(avec.options.possessionDemoniaque, true);
});

// ---------------------------------------------------------------------------
// Report sur reserve : corruption et suites (p. 221-224)
// ---------------------------------------------------------------------------

test('reporterSurReserve reporte aussi corruption, mutations, malignites, perilsTech sur le suivi du PJ', () => {
  const reserve = reservePsyker();
  let s = composerRencontre(reserve, ['psy']);
  // exposition mineure a la Corruption, test de Discipline echoue -> gain integral 1 (p. 221)
  const des = desScriptes({ d100: [80] }); // Discipline 40, jet 80 : échec
  s = pur(s, st => exposerCorruption(st, { id: 'psy', niveau: 'mineure' }, des));
  assert.equal(participant(s, 'psy').corruption, 4); // 3 + 1 (p. 221)
  const r2 = reporterSurReserve(reserve, s);
  const suivi = trouverProfil(r2, 'psy').suivi;
  assert.equal(suivi.corruption, 4);
  assert.deepEqual(suivi.mutations, ['mutation-x']);
  assert.deepEqual(suivi.perilsTech, ['peril-y']);
  assert.deepEqual(suivi.malignites, []);
});

// ---------------------------------------------------------------------------
// Champs de force (p. 142) : reduction avant l'armure, Surcharge, flash de conversion
// ---------------------------------------------------------------------------

test('champ de force : reduction avant l\'armure (p. 142), Surcharge -> hors service, basculerChampForce', () => {
  let reserve = reserveDeDepart();
  reserve = ajouterProfil(reserve, profilCible('cible', { camp: 'pj',
    champForce: { id: 'refractor', nom: 'Champ réfracteur', protection: '1d10', overload: 10, actif: true, horsService: false }
  }));
  reserve = ajouterProfil(reserve, {
    id: 'tireur', nom: 'Tireur', kind: 'PNJ', role: 'elite', camp: 'ennemi',
    taille: 'moyenne', vitesse: 'normale',
    carac: { CC: 40, CT: 50, F: 30, E: 40, Ag: 70, Int: 40, Per: 70, FM: 30, Soc: 40 },
    competences: { Tir: 60 }, armure: 0, armes: ['pistolet-laser', 'canon-a-main'], resolution: 2,
    source: 'profil de test I27'
  });
  let s = composerRencontre(reserve, ['cible', 'tireur'], { zones: ZONES2 });
  s = commencerRound(s); // initiative : tireur (14) avant cible (7)
  assert.equal(s.ordre[0], 'tireur');
  // tir 1 : pistolet-laser (5) jet 30 -> DR +3, entrants 5+3 = 8 < Surcharge 10 ; champ 1d10=4 absorbe 4 -> reste 4 ; armure 0 -> 4 dégâts
  let des = desScriptes({ d100: [30], lancer: [['1d10', 4]] });
  s = pur(s, st => attaquerDistance(st, { id: 'tireur', cibleId: 'cible', armeId: 'pistolet-laser', modeDefense: 'aucune' }, des));
  assert.equal(participant(s, 'cible').blessures, 4); // p. 142 : le champ réduit le total arme+DR AVANT l'armure
  assert.equal(participant(s, 'cible').champForce.actif, true);
  assert.equal(participant(s, 'cible').champForce.horsService, false);
  // tir 2 : canon-a-main (8) jet 10 -> DR +5, entrants 8+5 = 13 >= Surcharge 10 -> dégâts annulés, champ hors service (p. 142)
  des = desScriptes({ d100: [10] }); // DR +5
  s = pur(s, st => attaquerDistance(st, { id: 'tireur', cibleId: 'cible', armeId: 'canon-a-main', modeDefense: 'aucune' }, des));
  const c = participant(s, 'cible');
  assert.equal(c.champForce.horsService, true);
  assert.equal(c.champForce.actif, false);
  assert.equal(c.blessures, 4); // Surcharge : 0 dégât, les blessures restent à 4 (p. 142)
  // basculerChampForce : refuse sur un champ hors service, sinon active/desactive (p. 142)
  const bloque = basculerChampForce(s, { id: 'cible', actif: true });
  assert.equal(bloque.journal.at(-1).type, 'erreur');
  let s2 = composerRencontre(reserve, ['cible', 'tireur']);
  s2 = pur(s2, st => basculerChampForce(st, { id: 'cible', actif: false }));
  assert.equal(participant(s2, 'cible').champForce.actif, false);
  assert.throws(() => basculerChampForce(s2, { id: 'cible', actif: 'oui' }), RangeError);
});

test('champ de conversion : flash aveuglant sur 10+ dégâts réduits, toute la Zone sauf le porteur (p. 142, 356)', () => {
  let reserve = reserveDeDepart();
  reserve = ajouterProfil(reserve, {
    id: 'conv', nom: 'Porteur', kind: 'PJ', camp: 'pj',
    taille: 'moyenne', vitesse: 'normale', carac: { ...CARAC_BASE },
    competences: {}, armure: 0, armes: ['epee'], resolution: 3, destinMax: 3,
    champForce: { id: 'conversion', nom: 'Champ de conversion', protection: '2d10', overload: 20, actif: true, horsService: false },
    source: 'profil de test I27'
  });
  reserve = ajouterProfil(reserve, {
    id: 'temoin', nom: 'Témoin', kind: 'PJ', camp: 'pj',
    taille: 'moyenne', vitesse: 'normale', carac: { ...CARAC_BASE, Per: 20, Ag: 20 },
    competences: {}, armure: 0, armes: ['epee'], resolution: 3, destinMax: 3, source: 'profil de test I27'
  });
  reserve = ajouterProfil(reserve, {
    id: 'lourd', nom: 'Lourd', kind: 'PNJ', role: 'elite', camp: 'ennemi',
    taille: 'moyenne', vitesse: 'normale',
    carac: { CC: 50, CT: 35, F: 60, E: 40, Ag: 70, Int: 20, Per: 70, FM: 30, Soc: 20 },
    competences: { Mêlée: 60 }, armure: 0, armes: ['arme-lourde'], resolution: 2, source: 'profil de test I27'
  });
  let s = composerRencontre(reserve, ['conv', 'temoin', 'lourd']);
  s = commencerRound(s);
  assert.equal(s.ordre[0], 'lourd');
  // mêlée arme-lourde : 4 + BF 6 (F 60) = 10 dégâts de base ; jet 10 -> DR +5 ; le champ reçoit les 15 dégâts
  // (arme + DR, p. 211) et absorbe 2d10=10 -> flash sur 10+ dégâts réduits (p. 142)
  const des = desScriptes({ d100: [10], lancer: [['2d10', 10]] });
  s = pur(s, st => attaquerMelee(st, { id: 'lourd', cibleId: 'conv', armeId: 'arme-lourde', modeDefense: 'aucune' }, des));
  assert.equal(s.enAttente?.type, 'inversion'); // Avantage « non opposé » (p. 211) -> choix d'inversion (p. 189)
  s = pur(s, st => choisirInversion(st, 'keep', des));
  const conv = participant(s, 'conv');
  const temoin = participant(s, 'temoin');
  assert.ok(temoin.etats.some(e => e.id === 'aveugle'), 'le témoin de la Zone est Aveuglé (p. 142, 356)');
  assert.ok(!conv.etats.some(e => e.id === 'aveugle'), 'le porteur du champ de conversion est exclu du flash (p. 142)');
  assert.equal(conv.blessures, 5); // 15 dégâts (arme 10 + DR 5) - 10 absorbés par le champ - armure 0
  assert.equal(conv.champForce.actif, true); // 15 < overload 20 : pas de Surcharge
});

test('bouclier parant une Zone : +rating d\'armure contre les tirs hors de la Zone (p. 142, 207)', () => {
  let reserve = reserveDeDepart();
  reserve = ajouterProfil(reserve, {
    id: 'pareur', nom: 'Porteur', kind: 'PJ', camp: 'pj',
    taille: 'moyenne', vitesse: 'normale', carac: { ...CARAC_BASE, Per: 20, Ag: 20 },
    competences: {}, armure: 0, armes: ['epee'], resolution: 3, destinMax: 3,
    bouclier: { nom: 'Bouclier énergétique', rating: 3 }, source: 'profil de test I27'
  });
  reserve = ajouterProfil(reserve, {
    id: 'tireur2', nom: 'Tireur', kind: 'PNJ', role: 'elite', camp: 'ennemi',
    taille: 'moyenne', vitesse: 'normale',
    carac: { CC: 40, CT: 50, F: 30, E: 40, Ag: 70, Int: 40, Per: 70, FM: 30, Soc: 40 },
    competences: { Tir: 60 }, armure: 0, armes: ['fusil-laser'], resolution: 2,
    zoneId: undefined, source: 'profil de test I27'
  });
  let s = composerRencontre(reserve, [
    { id: 'pareur', zoneId: 'zone-1' },
    { id: 'tireur2', zoneId: 'zone-2' }
  ], { zones: ZONES2 });
  s = commencerRound(s);
  assert.equal(s.ordre[0], 'tireur2');
  s = pur(s, st => parerBouclierZone(st, { id: 'pareur', zoneSourceId: 'zone-2' }));
  assert.equal(participant(s, 'pareur').bouclierZoneBloquee, 'zone-2');
  // fusil-laser (6) jet 30 -> DR +3 ; armure 0 + bouclier 3 -> 6+3-3 = 6 dégâts (p. 142)
  const des = desScriptes({ d100: [30] });
  s = pur(s, st => attaquerDistance(st, { id: 'tireur2', cibleId: 'pareur', armeId: 'fusil-laser', modeDefense: 'aucune' }, des));
  assert.equal(participant(s, 'pareur').blessures, 6);
  // hors de la zone bloquee ou sans bouclier : pas de bonus (p. 142)
  const des2 = desScriptes({ d100: [30] });
  let s2 = pur(s, st => attaquerDistance(st, { id: 'tireur2', cibleId: 'pareur', armeId: 'fusil-laser', modeDefense: 'aucune' }, des2));
  // bouclierZoneBloquee reste 'zone-2' mais ne s'applique qu'au prochain tour du porteur : toujours actif ici
  assert.equal(participant(s2, 'pareur').blessures, 12);
});

// ---------------------------------------------------------------------------
// Option p. 314 « Tir en mêlée » : -1 DR par engagé, balle perdue
// ---------------------------------------------------------------------------

test('option tirEnMelee : balle perdue automatique (1 engagé) puis choix du MJ via choisirTirEnMelee (p. 314)', () => {
  let reserve = reservePsyker();
  reserve = ajouterProfil(reserve, profilCible('cible'));
  reserve = ajouterProfil(reserve, { id: 'allie1', nom: 'Allié 1', kind: 'PJ', camp: 'pj', taille: 'moyenne', vitesse: 'normale', carac: { ...CARAC_BASE, Per: 10, Ag: 10 }, competences: {}, armure: 0, armes: ['epee'], resolution: 3, destinMax: 3, source: 'test I27' });
  reserve = ajouterProfil(reserve, { id: 'allie2', nom: 'Allié 2', kind: 'PJ', camp: 'pj', taille: 'moyenne', vitesse: 'normale', carac: { ...CARAC_BASE, Per: 10, Ag: 20 }, competences: {}, armure: 0, armes: ['epee'], resolution: 3, destinMax: 3, source: 'test I27' });
  let s = composerRencontre(reserve, ['psy', 'cible', 'allie1', 'allie2'], { zones: ZONES2, optionsRegles: { tirEnMelee: true } });
  s = commencerRound(s);
  assert.equal(s.ordre[0], 'psy'); // initiative 12
  s = pur(s, st => engager(st, 'allie1', 'cible'));
  s = pur(s, st => engager(st, 'allie2', 'cible'));
  // jet 60 = seuil Tir 60 (DR +0) ; -1 DR par engagé (2 engagés) -> DR -2 : échec, mais aurait réussi sans pénalité -> balle perdue
  let des = desScriptes({ d100: [60] });
  let s2 = pur(s, st => attaquerDistance(st, { id: 'psy', cibleId: 'cible', armeId: 'pistolet-laser', modeDefense: 'aucune' }, des));
  assert.equal(s2.enAttente?.type, 'tir-en-melee');
  assert.deepEqual(s2.enAttente.candidats.sort(), ['allie1', 'allie2']);
  assert.equal(participant(s2, 'cible').blessures, 0);
  // le MJ choisit allie2 comme victime de la balle perdue (p. 314)
  des = desScriptes({});
  s2 = pur(s2, st => choisirTirEnMelee(st, 'allie2', des));
  assert.equal(s2.enAttente, null);
  assert.ok(participant(s2, 'allie2').blessures > 0, 'la balle perdue touche allie2 (p. 314)');
  assert.equal(participant(s2, 'cible').blessures, 0);
  const rate = choisirTirEnMelee(s2, 'inconnu', des);
  assert.equal(rate.journal.at(-1).type, 'erreur');
  // un seul engagé éligible : balle perdue appliquée directement, sans attente
  let s3 = pur(s, st => desengager(st, 'allie2', 'cible'));
  des = desScriptes({ d100: [60] });
  s3 = pur(s3, st => attaquerDistance(st, { id: 'psy', cibleId: 'cible', armeId: 'pistolet-laser', modeDefense: 'aucune' }, des));
  assert.equal(s3.enAttente, null);
  assert.ok(participant(s3, 'allie1').blessures > 0, 'balle perdue automatique sur le seul engagé (p. 314)');
  assert.equal(participant(s3, 'cible').blessures, 0);
  // sans l'option, le même jet (DR +0, jet = seuil) touche la cible normalement
  let s4 = composerRencontre(reserve, ['psy', 'cible', 'allie1'], { zones: ZONES2 });
  s4 = commencerRound(s4);
  s4 = pur(s4, st => engager(st, 'allie1', 'cible'));
  des = desScriptes({ d100: [60] });
  s4 = pur(s4, st => attaquerDistance(st, { id: 'psy', cibleId: 'cible', armeId: 'pistolet-laser', modeDefense: 'aucune' }, des));
  assert.ok(participant(s4, 'cible').blessures > 0, 'sans l\'option p. 314, pas de pénalité de mêlée');
});

// ---------------------------------------------------------------------------
// Option p. 314 « Résistance aux États » : test avant Inflict (p. 314, 124)
// ---------------------------------------------------------------------------

test('option resistanceEtats : test de résistance avant la condition Inflict (p. 314)', () => {
  let reserve = reservePsyker();
  reserve = ajouterProfil(reserve, profilCible('c1'));
  // Per distincte pour c2 : évite l'égalité d'Initiative c1/c2 (décision en attente, p. 198)
  reserve = ajouterProfil(reserve, profilCible('c2', { carac: { CC: 35, CT: 35, F: 30, E: 40, Ag: 40, Int: 20, Per: 40, FM: 30, Soc: 20 } }));
  let s = composerRencontre(reserve, ['psy', 'c1', 'c2'], { optionsRegles: { resistanceEtats: true } });
  s = commencerRound(s);
  assert.equal(s.ordre[0], 'psy');
  // attaque 1 sur c1 : matraque (2+BF 3 = 5, armure 0) touche ; résistance à Sonné (Endurance (Douleur) 50) jet 30 -> succès, pas d'état
  let des = desScriptes({ d100: [20, 30] });
  s = pur(s, st => attaquerMelee(st, { id: 'psy', cibleId: 'c1', armeId: 'electro-matraque', modeDefense: 'aucune' }, des));
  s = pur(s, st => choisirInversion(st, 'keep', des)); // Avantage « non opposé » (p. 189)
  assert.ok(!participant(s, 'c1').etats.some(e => e.id === 'sonne'), 'résistance réussie : pas de condition (p. 314)');
  // attaque 2 sur c2 : résistance jet 90 -> échec, c2 est Sonné (Inflict, p. 124, 314)
  des = desScriptes({ d100: [20, 90] });
  s = pur(s, st => attaquerMelee(st, { id: 'psy', cibleId: 'c2', armeId: 'electro-matraque', modeDefense: 'aucune' }, des));
  s = pur(s, st => choisirInversion(st, 'keep', des));
  assert.ok(participant(s, 'c2').etats.some(e => e.id === 'sonne'), 'résistance ratée : condition Sonné appliquée (p. 314)');
  // sans l'option, la condition est appliquée sans test (p. 124)
  let s2 = composerRencontre(reserve, ['psy', 'c1'], {});
  s2 = commencerRound(s2);
  des = desScriptes({ d100: [20] }); // un seul d100 : attaque seule, aucun test de résistance
  s2 = pur(s2, st => attaquerMelee(st, { id: 'psy', cibleId: 'c1', armeId: 'electro-matraque', modeDefense: 'aucune' }, des));
  s2 = pur(s2, st => choisirInversion(st, 'keep', des));
  assert.ok(participant(s2, 'c1').etats.some(e => e.id === 'sonne'));
});

// ---------------------------------------------------------------------------
// Psychique (p. 161-166) : manifestation, purgation, soutiens, Périls du Warp
// ---------------------------------------------------------------------------

test('psychique : manifesterPouvoir (Charge Warp), purgerWarp, cesserPouvoirSoutenu (p. 161-163)', () => {
  const reserve = reservePsyker();
  let s = composerRencontre(reserve, ['psy']);
  s = commencerRound(s);
  assert.equal(s.ordre[0], 'psy');
  // manifestation de Smite (Warp Rating 3) : Maîtrise psychique 50, jet 20 -> DR +3, succès -> Charge Warp +3 (p. 162)
  let des = desScriptes({ d100: [20] });
  s = pur(s, st => manifesterPouvoir(st, { id: 'psy', pouvoir: { id: 'smite', nom: 'Smite', warpRating: 3, difficulte: 'intermediaire' } }, des));
  assert.equal(participant(s, 'psy').chargeWarp, 3);
  // purgation : Discipline (Psychique) 50, jet 20 -> DR +3, retrait min(BFM 5 + 3, 3) = 3 -> Charge 0 ; phénomènes 1 + 30 = 31 (p. 163-164)
  des = desScriptes({ d100: [20, 1] });
  s = pur(s, st => purgerWarp(st, { id: 'psy' }, des));
  assert.equal(participant(s, 'psy').chargeWarp, 0);
  // cesserPouvoirSoutenu : un pouvoir puis tous (p. 162)
  const avecSoutien = { ...s, participants: s.participants.map(p => p.id === 'psy' ? { ...p, pouvoirsSoutenus: [{ id: 'bouclier-psy', warpRating: 2 }, { id: 'autre', warpRating: 1 }] } : p) };
  const s2 = pur(avecSoutien, st => cesserPouvoirSoutenu(st, { id: 'psy', pouvoirId: 'bouclier-psy' }));
  assert.deepEqual(participant(s2, 'psy').pouvoirsSoutenus, [{ id: 'autre', warpRating: 1 }]);
  const s3 = pur(s2, st => cesserPouvoirSoutenu(st, { id: 'psy' }));
  assert.deepEqual(participant(s3, 'psy').pouvoirsSoutenus, []);
  assert.throws(() => purgerWarp(s, { id: 'psy' }), RangeError); // des manquant -> le moteur leve
});

test('fin de tour : Charge Warp > Seuil -> test de contrôle, échec -> Périls du Warp au tour suivant (p. 166, 165)', () => {
  const reserve = reservePsyker();
  let s = composerRencontre(reserve, ['psy']);
  s = commencerRound(s);
  // RV3 : Seuil 10 = double du BFM 5 (assermenté, p. 115, rappel p. 162) ; Charge 13 > 10 -> excédent 3
  // fin de tour, test de Maîtrise psychique (50) jet 90 -> échec, perilsEnAttente excedent 3 (p. 166)
  const charge8 = { ...s, participants: s.participants.map(p => p.id === 'psy' ? { ...p, chargeWarp: 13 } : p) };
  const des = desScriptes({ d100: [90, 20] }); // 90 = contrôle-warp (échec) ; 20 = perils-warp -> total 20 + 30 = 50 (p. 165)
  s = pur(charge8, st => passerTour(st, des));
  const p = participant(s, 'psy');
  assert.equal(p.perilsEnAttente, null); // consommé au début du tour suivant (p. 166)
  assert.equal(p.chargeWarp, 0); // remis à 0 après les Périls (p. 166)
  assert.equal(p.corruption, 4); // entrée 46-50 : +1 Corruption (p. 165)
  // sans dépassement, aucun test de contrôle n'est demandé (p. 166)
  const desVide = desScriptes({ d100: [] });
  const s2 = pur(s, st => passerTour(st, desVide));
  assert.equal(participant(s2, 'psy').chargeWarp, 0);
});

// ---------------------------------------------------------------------------
// Corruption & Mechanicus (Core p. 220-224, PL p. 125-131)
// ---------------------------------------------------------------------------

test('corruption : exposerCorruption, testerSeuilCorruption, rite binaire, noosphère, duel noosphérique (p. 221-224, PL p. 125-131)', () => {
  let reserve = reservePsyker();
  reserve = ajouterProfil(reserve, profilCible('c1', { carac: { CC: 35, CT: 35, F: 30, E: 40, Ag: 40, Int: 50, Per: 30, FM: 30, Soc: 20 } }));
  let s = composerRencontre(reserve, ['psy', 'c1']);
  s = commencerRound(s);
  // test de seuil : Corruption 12 > seuil 9 (BFM 5 + BE 4) ; Discipline 40, jet 20 -> DR +2, succès -> résiste (p. 221)
  const corrompu = { ...s, participants: s.participants.map(p => p.id === 'psy' ? { ...p, corruption: 12 } : p) };
  let des = desScriptes({ d100: [20] });
  let s2 = pur(corrompu, st => testerSeuilCorruption(st, { id: 'psy', competence: 'Discipline', caracFallback: 'FM' }, des));
  assert.match(s2.journal.at(-1).texte, /résiste/);
  // rite binaire : Tech 60, jet 30 -> succès (PL p. 125)
  des = desScriptes({ d100: [30] });
  s2 = pur(s2, st => executerRiteBinaire(st, { id: 'psy', competence: 'Tech' }, des));
  assert.match(s2.journal.at(-1).texte, /rite binaire/);
  // noosphère sans data-tether : connexion refusée, aucun dé (PL p. 97, 131)
  des = desScriptes({ d100: [] });
  s2 = pur(s2, st => connecterNoosphere(st, { id: 'psy' }, des));
  assert.equal(participant(s2, 'psy').connecteNoosphere, false);
  // duel noosphérique : psy Tech... psy Int 40 (Tech 60 en compétence) ; c1 Int 50, pas de compétence Tech -> 50
  // jet psy 20 (Tech 60 -> DR +4) vs c1 80 (50 -> DR -3) : psy gagne, drNet 7 -> c1 subit 7 blessures, armure ignorée (PL p. 131)
  // sans connexion, aucun duel ni dé (PL p. 131 : « each with noospheric access »)
  des = desScriptes({ d100: [] });
  const refus = pur(s2, st => duelNoospherique(st, { idA: 'psy', idB: 'c1', competenceA: 'Tech', competenceB: 'Tech', caracFallbackA: 'Int', caracFallbackB: 'Int' }, des));
  assert.match(refus.journal.at(-1).texte, /pas connectés à la noosphère/);
  assert.equal(participant(refus, 'c1').blessures, 0);
  s2 = connectes(s2, 'psy', 'c1'); // préalable : les deux sont connectés (PL p. 131)
  des = desScriptes({ d100: [20, 80] });
  s2 = pur(s2, st => duelNoospherique(st, { idA: 'psy', idB: 'c1', competenceA: 'Tech', competenceB: 'Tech', caracFallbackA: 'Int', caracFallbackB: 'Int' }, des));
  assert.equal(participant(s2, 'c1').blessures, 7); // PL p. 131 : |DR net| = 4 - (-3), armure ignorée
});

// ---------------------------------------------------------------------------
// Montures (p. 203) : monter, déplacement synchronisé + chute, descendre
// ---------------------------------------------------------------------------

test('montures : monterSurCreature, deplacerZone synchronisé avec test de chute, descendreDeMonture (p. 203)', () => {
  let reserve = reservePsyker();
  reserve = ajouterProfil(reserve, {
    id: 'destrier', nom: 'Destrier', kind: 'PNJ', role: 'troupe', camp: 'pj',
    taille: 'grande', vitesse: 'rapide',
    carac: { CC: 45, CT: 35, F: 50, E: 50, Ag: 50, Int: 20, Per: 10, FM: 20, Soc: 20 },
    competences: {}, armure: 0, armes: [], resolution: 1, source: 'test I27'
  });
  let s = composerRencontre(reserve, ['psy', 'destrier'], { zones: ZONES2 });
  // taille insuffisante refuse : une monture 'moyenne' pour un cavalier 'moyenne' (p. 203)
  let petite = { ...s, participants: s.participants.map(p => p.id === 'destrier' ? { ...p, taille: 'moyenne' } : p) };
  const refuse = monterSurCreature(petite, { id: 'psy', montureId: 'destrier' });
  assert.equal(refuse.journal.at(-1).type, 'erreur');
  // monte : le cavalier rejoint la zone de la monture (p. 203)
  s = pur(s, st => monterSurCreature(st, { id: 'psy', montureId: 'destrier', sanglage: false }));
  assert.equal(participant(s, 'psy').montureId, 'destrier');
  assert.equal(participant(s, 'destrier').monteePar, 'psy');
  // déplacement volontaire du cavalier : la monture suit, AUCUN test de chute (p. 203)
  const desVide = desScriptes({ d100: [] });
  s = pur(s, st => deplacerZone(st, 'psy', 'zone-2', desVide));
  assert.equal(participant(s, 'psy').zoneId, 'zone-2');
  assert.equal(participant(s, 'destrier').zoneId, 'zone-2'); // mouvement synchronisé (p. 203)
  assert.equal(participant(s, 'psy').montureId, 'destrier');
  assert.ok(!participant(s, 'psy').etats.some(e => e.id === 'a-terre'));
  // la monture déplacée contre son gré -> test d'Athlétisme (Équitation) 40, jet 80 -> échec : cavalier à terre et descendu (p. 203)
  let des = desScriptes({ d100: [80] });
  s = pur(s, st => deplacerZone(st, 'destrier', 'zone-1', des));
  assert.equal(participant(s, 'destrier').zoneId, 'zone-1');
  assert.equal(participant(s, 'psy').zoneId, 'zone-1', 'chute : le cavalier tombe à portée Immédiate de la monture, dans sa Zone (p. 203)');
  assert.ok(participant(s, 'psy').etats.some(e => e.id === 'a-terre'), 'chute : le cavalier tombe à terre (p. 203)');
  assert.equal(participant(s, 'psy').montureId, null);
  assert.equal(participant(s, 'destrier').monteePar, null);
  // remonter, puis monture mise à terre : test de Réflexes (Ag 60), jet 80 -> échec -> à terre + descendu (p. 203)
  s = pur(s, st => retirerEtat(st, { id: 'psy', etat: 'a-terre' }));
  s = pur(s, st => monterSurCreature(st, { id: 'psy', montureId: 'destrier', sanglage: false }));
  des = desScriptes({ d100: [80] });
  s = pur(s, st => appliquerEtat(st, { id: 'destrier', etat: 'a-terre' }, des));
  assert.ok(participant(s, 'psy').etats.some(e => e.id === 'a-terre'), 'monture à terre, Réflexes raté : le cavalier tombe (p. 203)');
  assert.equal(participant(s, 'psy').montureId, null);
  // succès du test de Réflexes (jet 20) : le cavalier saute de sa monture et retombe sur ses pieds (p. 203)
  s = pur(s, st => retirerEtat(st, { id: 'psy', etat: 'a-terre' }));
  s = pur(s, st => retirerEtat(st, { id: 'destrier', etat: 'a-terre' }));
  s = pur(s, st => monterSurCreature(st, { id: 'psy', montureId: 'destrier', sanglage: false }));
  des = desScriptes({ d100: [20] });
  s = pur(s, st => appliquerEtat(st, { id: 'destrier', etat: 'a-terre' }, des));
  assert.equal(participant(s, 'psy').montureId, null);
  assert.ok(!participant(s, 'psy').etats.some(e => e.id === 'a-terre'), 'succès : retombe sur ses pieds (p. 203)');
  // sanglé : monture déplacée contre son gré -> succès automatique, aucun dé consommé (p. 203)
  s = pur(s, st => retirerEtat(st, { id: 'destrier', etat: 'a-terre' }));
  s = pur(s, st => monterSurCreature(st, { id: 'psy', montureId: 'destrier', sanglage: true }));
  s = pur(s, st => deplacerZone(st, 'destrier', 'zone-2', desVide));
  assert.equal(participant(s, 'psy').montureId, 'destrier');
  assert.ok(!participant(s, 'psy').etats.some(e => e.id === 'a-terre'));
  // descendre : le cavalier se sépare (p. 203)
  s = pur(s, st => descendreDeMonture(st, { id: 'psy' }));
  assert.equal(participant(s, 'psy').montureId, null);
  assert.equal(participant(s, 'destrier').monteePar, null);
});

// ---------------------------------------------------------------------------
// Véhicules (Core p. 225-227, PL p. 103) : ajout, embarquement, manœuvre, attaque, éperonnage, réparation
// ---------------------------------------------------------------------------

test('véhicules : ajouterVehicule, embarquer, deplacerVehicule, manœuvre évasive, attaque sans pénétration (p. 225-227)', () => {
  const reserve = reservePsyker();
  let s = composerRencontre(reserve, ['psy'], { zones: ZONES2 });
  s = pur(s, st => ajouterVehicule(st, {
    id: 'v1', nom: 'Chimère', type: 'chenilles', armureAvant: 5, armureCote: 4,
    vitesse: 'normale', taille: 'grande', equipageMin: 1, passagersMax: 4, bossele: 1
  }));
  assert.equal(s.vehicules.length, 1);
  assert.equal(s.vehicules[0].zoneId, 'zone-1');
  // embarquement conducteur + passager ; le passager rejoint la zone du véhicule (p. 225-226)
  s = pur(s, st => embarquerVehicule(st, { id: 'psy', vehiculeId: 'v1', poste: 'conducteur' }));
  assert.equal(participant(s, 'psy').vehiculeId, 'v1');
  assert.equal(participant(s, 'psy').posteVehicule, 'conducteur');
  assert.throws(() => embarquerVehicule(s, { id: 'psy', vehiculeId: 'v1', poste: 'canonnier' }), RangeError);
  // déplacement du véhicule : les occupants suivent (p. 225-226)
  s = pur(s, st => deplacerVehicule(st, { vehiculeId: 'v1', zoneId: 'zone-2' }));
  assert.equal(s.vehicules[0].zoneId, 'zone-2');
  assert.equal(participant(s, 'psy').zoneId, 'zone-2');
  // manœuvre évasive : Pilotage 50, jet 30 -> DR +2 -> -2 aux tirs contre le véhicule jusqu'au prochain tour (p. 227)
  let des = desScriptes({ d100: [30] });
  s = pur(s, st => manoeuvreEvasiveVehicule(st, { vehiculeId: 'v1' }, des));
  assert.equal(participant(s, 'psy').evasionVehiculeDR, 2);
  // attaque : 3 dégâts - 2 (évasion) = 1 < armure frontale 5 -> aucune pénétration, aucun jet de critique (p. 226)
  des = desScriptes({ d100: [] });
  s = pur(s, st => attaquerVehicule(st, { vehiculeId: 'v1', degats: 3, face: 'avant' }, des));
  assert.equal(s.vehicules[0].bossele, 1); // inchangé
  assert.equal(s.vehicules[0].detruit, false);
  const introuvable = attaquerVehicule(s, { vehiculeId: 'vX', degats: 3 }, des);
  assert.equal(introuvable.journal.at(-1).type, 'erreur');
});

test('véhicules : éperonner une cible à pied (p. 227) et réparer en combat (PL p. 103)', () => {
  let reserve = reservePsyker();
  reserve = ajouterProfil(reserve, profilCible('ennemi'));
  // mécano passager : c'est lui qui répare (PL p. 103 : jamais le conducteur)
  reserve = ajouterProfil(reserve, profilCible('mecano', { camp: 'pj', carac: { CC: 35, CT: 35, F: 30, E: 40, Ag: 40, Int: 50, Per: 50, FM: 30, Soc: 20 }, competences: { 'Tech (Ingénierie)': 60 } }));
  let s = composerRencontre(reserve, ['psy', 'ennemi', 'mecano'], { zones: ZONES2 });
  s = pur(s, st => ajouterVehicule(st, {
    id: 'v1', nom: 'Chimère', type: 'chenilles', armureAvant: 5, armureCote: 4,
    vitesse: 'normale', taille: 'grande', equipageMin: 1, passagersMax: 4, bossele: 1
  }));
  s = pur(s, st => embarquerVehicule(st, { id: 'psy', vehiculeId: 'v1', poste: 'conducteur' }));
  s = pur(s, st => embarquerVehicule(st, { id: 'mecano', vehiculeId: 'v1', poste: 'passager' }));
  // éperonnage : Pilotage 50 jet 20 (DR +3) vs Esquive de la cible (Ag 40 -> Réflexes 40) jet 40 (DR +0) -> touche (p. 227)
  // taille grande : base 10 + DR net 3 = 13 dégâts de base ; armure 0 de la cible -> 13 blessures (p. 227)
  let des = desScriptes({ d100: [20, 40] });
  s = pur(s, st => eperonnerVehicule(st, { vehiculeId: 'v1', cibleId: 'ennemi' }, des));
  assert.equal(participant(s, 'ennemi').blessures, 13);
  // réparation en combat : Tech (Ingénierie) 60, jet 30 vs Très ardu (-30) -> seuil effectif 30, DR +0 -> succès ; 'bossele' retiré (PL p. 103)
  des = desScriptes({ d100: [30] });
  s = pur(s, st => reparerVehicule(st, { vehiculeId: 'v1', technicienId: 'mecano', choix: ['bossele'] }, des));
  assert.equal(s.vehicules[0].bossele, 0);
  // le conducteur ne répare pas en conduisant (PL p. 103)
  const refuse = reparerVehicule(s, { vehiculeId: 'v1', technicienId: 'psy', choix: [] }, des);
  assert.equal(refuse.journal.at(-1).type, 'erreur');
});

// ---------------------------------------------------------------------------
// Bouclier vs Rend : le bouclier ne subit Rend que s'il a servi (p. 142)
// ---------------------------------------------------------------------------

test('bouclier vs Rend : opposition en mêlée ou Zone parée à distance, sinon le bouclier ne sert pas (p. 142)', () => {
  let reserve = reserveDeDepart();
  reserve = ajouterProfil(reserve, {
    id: 'cible', nom: 'Cible', kind: 'PJ', camp: 'pj', taille: 'moyenne', vitesse: 'normale',
    carac: { ...CARAC_BASE }, competences: { Mêlée: 60, Tir: 60 }, armure: 0,
    armes: ['epee'], resolution: 3, destinMax: 3,
    bouclier: { nom: 'Bouclier énergétique', rating: 3 }, source: 'test I27'
  });
  reserve = ajouterProfil(reserve, {
    id: 'ennemi', nom: 'Ennemi', kind: 'PNJ', role: 'elite', camp: 'ennemi', taille: 'moyenne', vitesse: 'normale',
    carac: { CC: 40, CT: 50, F: 30, E: 40, Ag: 70, Int: 40, Per: 70, FM: 30, Soc: 40 },
    competences: { Mêlée: 60, Tir: 60 }, armure: 0, armes: ['hache', 'epee-tronconneuse'], resolution: 2, source: 'test I27'
  });
  // mêlée SANS opposition : le bouclier n'a pas servi -> intact malgré Rend (1), dégâts normaux (p. 142)
  let s = composerRencontre(reserve, ['cible', 'ennemi'], { zones: ZONES2 });
  s = commencerRound(s);
  assert.equal(s.ordre[0], 'ennemi');
  let des = desScriptes({ d100: [30] }); // Mêlée 60, jet 30 -> DR +3, touche (hache 2+BF 3 = 5)
  s = pur(s, st => attaquerMelee(st, { id: 'ennemi', cibleId: 'cible', armeId: 'hache', modeDefense: 'aucune' }, des));
  s = pur(s, st => choisirInversion(st, 'keep', des));
  assert.equal(participant(s, 'cible').bouclier.rating, 3, 'sans opposition le bouclier ne subit pas Rend (p. 142)');
  assert.equal(participant(s, 'cible').blessures, 8); // 5 + 3
  // mêlée AVEC opposition : hache Rend (1) <= rating 3 -> attaque annulée, bouclier détruit (p. 142)
  let s2 = composerRencontre(reserve, ['cible', 'ennemi'], { zones: ZONES2 });
  s2 = commencerRound(s2);
  des = desScriptes({ d100: [30, 50] }); // attaque DR +3 vs défense DR +1 (bouclier -> Avantage, inversion)
  s2 = pur(s2, st => attaquerMelee(st, { id: 'ennemi', cibleId: 'cible', armeId: 'hache', modeDefense: 'opposition' }, des));
  s2 = pur(s2, st => choisirInversion(st, 'keep', des));
  assert.equal(participant(s2, 'cible').bouclier.rating, 0, 'bouclier utilisé contre Rend : détruit (p. 142)');
  assert.equal(participant(s2, 'cible').blessures, 0, 'Rend (1) <= rating (3) : attaque annulée (p. 142)');
  // mêlée AVEC opposition, Rend (2) > rating (1) : bouclier détruit, dégâts normaux (p. 142)
  let s3 = composerRencontre(reserve, ['cible', 'ennemi'], { zones: ZONES2 });
  s3 = { ...s3, participants: s3.participants.map(p => p.id === 'cible' ? { ...p, bouclier: { nom: 'Bouclier énergétique', rating: 1 } } : p) };
  s3 = commencerRound(s3);
  des = desScriptes({ d100: [30, 50] });
  s3 = pur(s3, st => attaquerMelee(st, { id: 'ennemi', cibleId: 'cible', armeId: 'epee-tronconneuse', modeDefense: 'opposition' }, des));
  s3 = pur(s3, st => choisirInversion(st, 'keep', des));
  assert.equal(participant(s3, 'cible').bouclier.rating, 0, 'Rend (2) > rating (1) : bouclier quand même détruit (p. 142)');
  assert.equal(participant(s3, 'cible').blessures, 8); // 3+BF 3 = 6 + DR net 2
});

// ---------------------------------------------------------------------------
// Manœuvre évasive : malus de DR aux seuls tirs contre le véhicule (p. 226-227)
// ---------------------------------------------------------------------------

test('manœuvre évasive : -DR au tir uniquement, une touche peut devenir un échec ; rien en mêlée (p. 226-227)', () => {
  const reserve = reservePsyker();
  let s = composerRencontre(reserve, ['psy'], { zones: ZONES2 });
  s = pur(s, st => ajouterVehicule(st, {
    id: 'v1', nom: 'Chimère', type: 'chenilles', armureAvant: 5, armureCote: 4,
    vitesse: 'normale', taille: 'grande', equipageMin: 1, passagersMax: 4, bossele: 1
  }));
  s = pur(s, st => embarquerVehicule(st, { id: 'psy', vehiculeId: 'v1', poste: 'conducteur' }));
  let des = desScriptes({ d100: [30] }); // Pilotage 50, jet 30 -> DR +2
  s = pur(s, st => manoeuvreEvasiveVehicule(st, { vehiculeId: 'v1' }, des));
  assert.equal(participant(s, 'psy').evasionVehiculeDR, 2);
  // tir avec DR +3 (jet 20, seuil 60) : malus -2 au TEST délégué au moteur -> DR final +1, 7 - 3 + 1 = 5
  // entrants, <= armure 5 -> pas de pénétration (p. 226-227)
  des = desScriptes({ d100: [] });
  s = pur(s, st => attaquerVehicule(st, { vehiculeId: 'v1', degats: 7, dr: 3, type: 'distance', face: 'avant', apAttaque: { jet: 20, seuilEffectif: 60, dr: 3, reussi: true } }, des));
  assert.equal(s.vehicules[0].bossele, 1);
  assert.equal(s.vehicules[0].detruit, false);
  // tir avec DR +1 (jet 50) : 1 - 2 < 0 -> la touche devient un échec, 0 dégât (p. 226-227)
  des = desScriptes({ d100: [] });
  s = pur(s, st => attaquerVehicule(st, { vehiculeId: 'v1', degats: 7, dr: 1, type: 'distance', face: 'avant', apAttaque: { jet: 50, seuilEffectif: 60, dr: 1, reussi: true } }, des));
  assert.equal(s.vehicules[0].bossele, 1);
  assert.ok(s.journal.some(j => /tir échoue/.test(j.texte)), 'touche devenue échec (p. 226-227)');
  // jet 03 : 01-05 reste TOUJOURS un succès malgré le malus (p. 188) -> DR final +0, 7 - 1 + 0 = 6 > armure 5
  // -> pénétration, critique 1d10=3 + excédent 1 + cabossé 1 = 5 -> « cabossé » (p. 226-227, 188)
  des = desScriptes({ d100: [], lancer: [['1d10', 3]] });
  s = pur(s, st => attaquerVehicule(st, { vehiculeId: 'v1', degats: 7, dr: 1, type: 'distance', face: 'avant', apAttaque: { jet: 3, seuilEffectif: 60, dr: 1, reussi: true } }, des));
  assert.equal(s.vehicules[0].bossele, 2, '01-05 toujours réussi : le tir touche malgré l\'évasion (p. 188, 226-227)');
  // mêlée : aucune soustraction, 7 dégâts entrants > armure 5 -> pénétration et critique (p. 226-227)
  des = desScriptes({ d100: [], lancer: [['1d10', 2]] }); // critique : 2 + excédent 2 + cabossé 2 = 6 -> « cabossé »
  s = pur(s, st => attaquerVehicule(st, { vehiculeId: 'v1', degats: 7, type: 'melee', face: 'avant' }, des));
  assert.equal(s.vehicules[0].bossele, 3, 'mêlée : l\'évasion ne s\'applique pas (p. 226-227)');
});

// ---------------------------------------------------------------------------
// Tir en mêlée : chaque combattant engagé avec la cible, tous camps (p. 314)
// ---------------------------------------------------------------------------

test('option tirEnMelee : tous les combattants engagés comptent, tireur compris (p. 314)', () => {
  let reserve = reservePsyker();
  reserve = ajouterProfil(reserve, profilCible('cible'));
  // Per distincte pour eviter l'egalite d'Initiative cible/ennemi2 (p. 198)
  reserve = ajouterProfil(reserve, profilCible('ennemi2', { carac: { CC: 35, CT: 35, F: 30, E: 40, Ag: 40, Int: 20, Per: 10, FM: 30, Soc: 20 } }));
  let s = composerRencontre(reserve, ['psy', 'cible', 'ennemi2'], { zones: ZONES2, optionsRegles: { tirEnMelee: true } });
  s = commencerRound(s);
  assert.equal(s.ordre[0], 'psy');
  s = pur(s, st => engager(st, 'ennemi2', 'cible'));
  // jet 60 = seuil Tir 60 (DR +0) ; -1 DR (ennemi2 engagé, camp ennemi) -> échec de justesse -> balle perdue sur ennemi2
  let des = desScriptes({ d100: [60] });
  let s2 = pur(s, st => attaquerDistance(st, { id: 'psy', cibleId: 'cible', armeId: 'pistolet-laser', modeDefense: 'aucune' }, des));
  assert.equal(s2.enAttente, null); // un seul candidat -> balle perdue automatique
  assert.equal(participant(s2, 'cible').blessures, 0);
  assert.equal(participant(s2, 'ennemi2').blessures, 4); // 5 - DR final 1 (p. 314)
  // le tireur lui-même engagé est compté et peut être touché (p. 314)
  let s3 = pur(s, st => engager(st, 'psy', 'cible'));
  des = desScriptes({ d100: [60] });
  s3 = pur(s3, st => attaquerDistance(st, { id: 'psy', cibleId: 'cible', armeId: 'pistolet-laser', modeDefense: 'aucune' }, des));
  assert.equal(s3.enAttente?.type, 'tir-en-melee');
  assert.deepEqual(s3.enAttente.candidats.sort(), ['ennemi2', 'psy']); // le tireur est candidat
});

// ---------------------------------------------------------------------------
// Rouleau consacré : « garder le résultat » rejoue le premier jet (p. 95)
// ---------------------------------------------------------------------------

test('relancerScroll : relancer:false rejoue le premier jet sans nouveau dé, relancer:true relance vraiment (p. 95)', () => {
  const reserve = reservePsyker();
  const mk = () => {
    let s = composerRencontre(reserve, ['psy']);
    s = commencerRound(s);
    return { ...s, participants: s.participants.map(p => p.id === 'psy' ? { ...p, chargeWarp: 3, rouleauConsacre: true } : p) };
  };
  // purgation : Discipline (Psychique) 20 (DR +3) puis Phénomènes 31 -> relais du Rouleau en attente
  let des = desScriptes({ d100: [20, 31] });
  let s = pur(mk(), st => purgerWarp(st, { id: 'psy', consecratedScroll: true }, des));
  assert.equal(s.enAttente?.type, 'relance-scroll');
  assert.equal(s.enAttente.jetScroll, 31);
  // relancer:false -> premier jet retenu, rejoué à l'identique, AUCUN nouveau d100 consommé
  const desVide = desScriptes({ d100: [] });
  let s2 = pur(s, st => relancerScroll(st, { id: 'psy', relancer: false }, desVide));
  assert.equal(s2.enAttente, null);
  assert.equal(participant(s2, 'psy').chargeWarp, 0);
  assert.ok(s2.journal.some(j => /premier jet retenu/.test(j.texte)));
  const phenoGarde = s2.journal.find(j => /Phénomène psychique/.test(j.texte))?.texte;
  // relancer:true -> seul le jet des Phénomènes est relancé (second jet retenu, rouleau consommé)
  des = desScriptes({ d100: [20, 31] });
  let s3 = pur(mk(), st => purgerWarp(st, { id: 'psy', consecratedScroll: true }, des));
  des = desScriptes({ d100: [50] });
  s3 = pur(s3, st => relancerScroll(st, { id: 'psy', relancer: true }, des));
  assert.equal(s3.enAttente, null);
  assert.ok(s3.journal.some(j => /relance du jet/.test(j.texte)));
  assert.ok(s3.journal.some(j => /Rouleau consacré consommé/.test(j.texte)));
  const phenoRelance = s3.journal.find(j => /Phénomène psychique/.test(j.texte))?.texte;
  assert.ok(phenoGarde && phenoRelance && phenoRelance !== phenoGarde, 'la relance change le résultat des Phénomènes (p. 95)');
});

// ---------------------------------------------------------------------------
// Duel noosphérique : l'option d'inversion va au bon côté (p. 189)
// ---------------------------------------------------------------------------

test('duel noosphérique : choisirInversion attribue l\'option au bon côté (p. 189)', () => {
  let reserve = reservePsyker();
  reserve = ajouterProfil(reserve, profilCible('c1', { carac: { CC: 35, CT: 35, F: 30, E: 40, Ag: 40, Int: 50, Per: 30, FM: 30, Soc: 20 } }));
  let s = composerRencontre(reserve, ['psy', 'c1']);
  s = connectes(commencerRound(s), 'psy', 'c1'); // PL p. 131 : duel entre connectés
  // psy Tech 60 avec Avantage, jet 72 (inversable en 27) -> choix requis côté 'a' ; c1 Int 50, jet 50 (DR +0)
  let des = desScriptes({ d100: [72, 50] });
  let s2 = pur(s, st => duelNoospherique(st, { idA: 'psy', idB: 'c1', competenceA: 'Tech', competenceB: 'Tech', caracFallbackA: 'Int', caracFallbackB: 'Int', avantagesA: ['test'] }, des));
  assert.equal(s2.enAttente?.type, 'inversion');
  assert.deepEqual(s2.enAttente.inversions.map(i => i.cote), ['a']);
  // « a:keep » : l'option va bien à A (72 retenu, DR -1) ; c1 (DR +0) gagne, psy perdant prend 1 blessure
  des = desScriptes({ d100: [] });
  s2 = pur(s2, st => choisirInversion(st, 'a:keep', des));
  assert.equal(s2.enAttente, null, 'l\'option « keep » appliquée à A fige le duel (pas de nouvelle attente)');
  assert.equal(participant(s2, 'psy').blessures, 1); // |DR net| = 0 - (-1), armure ignorée (PL p. 131)
});

// ---------------------------------------------------------------------------
// Véhicules : effets du critique sur les occupants et colonne Contrôle (p. 226-227)
// ---------------------------------------------------------------------------

test('véhicules : « équipage touché » avec arme + armure du véhicule, « armure brisée » + contrôle, « détruit » 1d10+10 (p. 226-227)', () => {
  let reserve = reservePsyker();
  reserve = ajouterProfil(reserve, profilCible('temoin', { camp: 'pj' }));
  const mk = () => {
    let s = composerRencontre(reserve, ['psy', 'temoin'], { zones: ZONES2 });
    s = pur(s, st => ajouterVehicule(st, { id: 'v1', nom: 'Chimère', type: 'chenilles', armureAvant: 5, armureCote: 4, vitesse: 'normale', taille: 'grande', equipageMin: 1, passagersMax: 4, bossele: 0 }));
    s = pur(s, st => embarquerVehicule(st, { id: 'psy', vehiculeId: 'v1', poste: 'conducteur' }));
    return pur(s, st => embarquerVehicule(st, { id: 'temoin', vehiculeId: 'v1', poste: 'passager' }));
  };
  // 8-9 « équipage touché » par une arme : la victime subit le coup de l'arme avec l'armure du véhicule ajoutée
  // degats 8, armure 5 -> excédent 3 ; critique 1d10=5 -> total 8 ; choix victime 1d2=1 ; loc 1d10=6 (corps)
  // La victime (1d2=1) est psy, le conducteur : contrôle Intermédiaire (+0) exigé (p. 227), Pilotage 50 jet 10 -> réussi
  let des = desScriptes({ d100: [10], lancer: [['1d10', 5], ['1d2', 1], ['1d10', 6]] });
  let s = pur(mk(), st => attaquerVehicule(st, { vehiculeId: 'v1', degats: 8, armeId: 'pistolet-laser', type: 'distance', face: 'avant' }, des));
  assert.equal(participant(s, 'psy').blessures + participant(s, 'temoin').blessures, 3); // 8 - (0 + 5), une seule victime (p. 227)
  assert.ok(s.journal.some(j => /Pilotage \(contrôle intermediaire\) 10 : succès/.test(j.texte)), 'conducteur touché : contrôle +0 (p. 227)');
  assert.equal(s.vehicules[0].horsDeControle, false);
  // 12-13 « armure brisée » : test de Pilotage du conducteur exigé (colonne Contrôle) ; échec -> hors de contrôle
  // degats 15 -> excédent 10 ; critique 1d10=2 -> total 12 ; Pilotage 50 jet 90 -> échec ; armure -1d5=2
  des = desScriptes({ d100: [90], lancer: [['1d10', 2], ['1d5', 2]] });
  s = pur(s, st => attaquerVehicule(st, { vehiculeId: 'v1', degats: 15, type: 'distance', face: 'avant' }, des));
  assert.equal(s.vehicules[0].armureAvant, 3);
  assert.equal(s.vehicules[0].horsDeControle, true, 'test de contrôle raté : hors de contrôle (p. 226-227)');
  assert.ok(s.journal.some(j => /Pilotage \(contrôle/.test(j.texte)), 'colonne Contrôle relayée (p. 226-227)');
  // 16+ « détruit » : chaque occupant subit 1d10+10 à une localisation aléatoire (armure du véhicule NON ajoutée) + Enflammé
  // degats 20 -> excédent 15 ; critique 1d10=1 -> total 16 ; dégâts occupants 1d10=3 -> 13 ; loc psy 6, temoin 2
  des = desScriptes({ d100: [], lancer: [['1d10', 1], ['1d10', 3], ['1d10', 6], ['1d10', 2]] });
  s = pur(mk(), st => attaquerVehicule(st, { vehiculeId: 'v1', degats: 20, type: 'distance', face: 'avant' }, des));
  assert.equal(s.vehicules[0].detruit, true);
  assert.equal(participant(s, 'psy').blessures, 13);
  assert.equal(participant(s, 'temoin').blessures, 13);
  assert.ok(participant(s, 'psy').etats.some(e => e.id === 'enflamme') && participant(s, 'temoin').etats.some(e => e.id === 'enflamme'), 'véhicule détruit : occupants Enflammés (p. 227)');
});

test('aéronef 8-9 : 1d10 par occupant SANS l\'armure du véhicule ; « détruit » : 1d10+10 sans les traits de l\'arme (p. 72, 227)', () => {
  let reserve = reservePsyker();
  reserve = ajouterProfil(reserve, profilCible('temoin', { camp: 'pj', armure: 4 }));
  reserve = { ...reserve, armes: { ...reserve.armes, 'lance-foudre': { id: 'lance-foudre', nom: 'Lance-foudre', type: 'tir', specialisation: 'Tir', degatsBase: 8, portee: 'longue', chargeur: null, traits: [{ id: 'penetrating', valeur: 5 }], source: 'test I27' } } };
  const mk = () => {
    let s = composerRencontre(reserve, ['psy', 'temoin'], { zones: ZONES2 });
    s = pur(s, st => ajouterVehicule(st, { id: 'v1', nom: 'Valkyrie', type: 'aeronef', armureAvant: 3, armureCote: 2, vitesse: 'rapide', taille: 'enorme', equipageMin: 1, passagersMax: 6, bossele: 0 }));
    s = pur(s, st => embarquerVehicule(st, { id: 'psy', vehiculeId: 'v1', poste: 'conducteur' }));
    return pur(s, st => embarquerVehicule(st, { id: 'temoin', vehiculeId: 'v1', poste: 'passager' }));
  };
  // 8-9 aéronef : degats 8, armure 3 -> excédent 5 ; critique 1d10=4 -> total 9 ; chaque occupant teste
  // Endurance (E 40) jet 90 -> échec -> 1d10 dégâts (psy 5, temoin 7), loc aléatoires (6, 2) ;
  // l'armure du véhicule (3) n'est JAMAIS ajoutée (MRG p. 72)
  // Le pilote (psy) rate son Endurance et prend le coup : contrôle +0 exigé (MRG p. 72), jet 95 -> hors de contrôle
  let des = desScriptes({ d100: [90, 90, 95], lancer: [['1d10', 4], ['1d10', 5], ['1d10', 7], ['1d10', 6], ['1d10', 2]] });
  let s = pur(mk(), st => attaquerVehicule(st, { vehiculeId: 'v1', degats: 8, type: 'distance', face: 'avant' }, des));
  assert.equal(s.vehicules[0].horsDeControle, true, 'pilote touché, contrôle raté : hors de contrôle (MRG p. 72)');
  assert.equal(participant(s, 'psy').blessures, 5, 'aéronef 8-9 : 1d10 sans l\'armure du véhicule (p. 72)');
  assert.equal(participant(s, 'temoin').blessures, 3, 'aéronef 8-9 : 7 - armure 4 du temoin, pas celle du véhicule (p. 72)');
  // 16+ « détruit » avec une arme Penetrating (5) : 1d10+10 = 13 sans appliquer le trait à l'armure
  // (temoin : 13 - 4 = 9, et non 13) ; loc psy 6, temoin 2
  des = desScriptes({ d100: [], lancer: [['1d10', 1], ['1d10', 3], ['1d10', 6], ['1d10', 2]] });
  s = pur(mk(), st => attaquerVehicule(st, { vehiculeId: 'v1', degats: 20, armeId: 'lance-foudre', type: 'distance', face: 'avant' }, des));
  assert.equal(s.vehicules[0].detruit, true);
  assert.equal(participant(s, 'psy').blessures, 13, 'détruit : 1d10+10 = 13, armure 0 (p. 227)');
  assert.equal(participant(s, 'temoin').blessures, 9, 'détruit : les traits de l\'arme ne s\'appliquent pas (13 - armure 4, p. 227)');
});

// ---------------------------------------------------------------------------
// Bouclier vs Rend à distance + parade de Zone une seule fois par round (p. 142)
// ---------------------------------------------------------------------------

test('bouclier vs Rend à distance : détruit/annulé seulement si la Zone est parée ; une seule Zone par round (p. 142)', () => {
  let reserve = reserveDeDepart();
  reserve = { ...reserve, armes: { ...reserve.armes, 'pistolet-inferno': ARMES_CORE['pistolet-inferno'] } }; // Rend (5), p. 133
  reserve = ajouterProfil(reserve, {
    id: 'cible', nom: 'Cible', kind: 'PJ', camp: 'pj', taille: 'moyenne', vitesse: 'normale',
    carac: { ...CARAC_BASE }, competences: { Tir: 60 }, armure: 10, armes: ['epee'], resolution: 3, destinMax: 3,
    bouclier: { nom: 'Bouclier énergétique', rating: 6 }, source: 'test I27'
  });
  reserve = ajouterProfil(reserve, {
    id: 'tireur3', nom: 'Tireur', kind: 'PNJ', role: 'elite', camp: 'ennemi', taille: 'moyenne', vitesse: 'normale',
    carac: { CC: 40, CT: 50, F: 30, E: 40, Ag: 70, Int: 40, Per: 70, FM: 30, Soc: 40 },
    competences: { Tir: 60 }, armure: 0, armes: ['pistolet-inferno'], resolution: 2, source: 'test I27'
  });
  const mk = () => commencerRound(composerRencontre(reserve, [{ id: 'cible', zoneId: 'zone-1' }, { id: 'tireur3', zoneId: 'zone-2' }], { zones: ZONES2 }));
  const desVide = () => desScriptes({ d100: [] });
  // SANS parade de Zone : le bouclier n'a pas servi -> intact malgré Rend (5) ; dégâts 16+3-10 = 9 (p. 142)
  let s = pur(mk(), st => attaquerDistance(st, { id: 'tireur3', cibleId: 'cible', armeId: 'pistolet-inferno', modeDefense: 'aucune' }, desScriptes({ d100: [30] })));
  s = pur(s, st => choisirInversion(st, 'keep', desVide()));
  assert.equal(participant(s, 'cible').bouclier.rating, 6, 'sans parade le bouclier ne subit pas Rend (p. 142)');
  assert.equal(participant(s, 'cible').blessures, 9);
  // Zone parée, Rend (5) <= rating (6) : attaque annulée, bouclier détruit (p. 142)
  let s2 = pur(mk(), st => parerBouclierZone(st, { id: 'cible', zoneSourceId: 'zone-2' }));
  s2 = pur(s2, st => attaquerDistance(st, { id: 'tireur3', cibleId: 'cible', armeId: 'pistolet-inferno', modeDefense: 'aucune' }, desScriptes({ d100: [30] })));
  s2 = pur(s2, st => choisirInversion(st, 'keep', desVide()));
  assert.equal(participant(s2, 'cible').bouclier.rating, 0, 'bouclier utilisé contre Rend : détruit (p. 142)');
  assert.equal(participant(s2, 'cible').blessures, 0, 'Rend (5) <= rating (6) : attaque annulée (p. 142)');
  // Zone parée, Rend (5) > rating (3) : bouclier détruit, dégâts 16+2-13 = 5 (p. 142)
  let s3 = pur(mk(), st => ({ ...st, participants: st.participants.map(p => p.id === 'cible' ? { ...p, bouclier: { nom: 'Bouclier énergétique', rating: 3 } } : p) }));
  s3 = pur(s3, st => parerBouclierZone(st, { id: 'cible', zoneSourceId: 'zone-2' }));
  s3 = pur(s3, st => attaquerDistance(st, { id: 'tireur3', cibleId: 'cible', armeId: 'pistolet-inferno', modeDefense: 'aucune' }, desScriptes({ d100: [30] })));
  s3 = pur(s3, st => choisirInversion(st, 'keep', desVide()));
  assert.equal(participant(s3, 'cible').bouclier.rating, 0);
  assert.equal(participant(s3, 'cible').blessures, 6);
  // une seule Zone parée par round (p. 142)
  let s4 = pur(mk(), st => parerBouclierZone(st, { id: 'cible', zoneSourceId: 'zone-2' }));
  const encore = parerBouclierZone(s4, { id: 'cible', zoneSourceId: 'zone-2' });
  assert.equal(encore.journal.at(-1).type, 'erreur', 'déjà paré ce round (p. 142)');
});

// ---------------------------------------------------------------------------
// Résistance aux États : toute condition subie, pas seulement Inflict (p. 314)
// ---------------------------------------------------------------------------

test('option resistanceEtats : résistance aussi hors Inflict, ex. condition directe (p. 314)', () => {
  let reserve = reservePsyker();
  reserve = ajouterProfil(reserve, profilCible('c1'));
  let s = composerRencontre(reserve, ['psy', 'c1'], { optionsRegles: { resistanceEtats: true } });
  s = commencerRound(s);
  // condition subie directement (ex. critique) : test de résistance avant, Endurance (Douleur) 50, jet 30 -> succès
  let des = desScriptes({ d100: [30] });
  let s2 = pur(s, st => appliquerEtat(st, { id: 'c1', etat: 'sonne' }, des));
  assert.ok(!participant(s2, 'c1').etats.some(e => e.id === 'sonne'), 'résistance réussie : pas de condition (p. 314)');
  // jet 90 -> échec, la condition est appliquée
  des = desScriptes({ d100: [90] });
  s2 = pur(s2, st => appliquerEtat(st, { id: 'c1', etat: 'sonne' }, des));
  assert.ok(participant(s2, 'c1').etats.some(e => e.id === 'sonne'), 'résistance ratée : condition appliquée (p. 314)');
});

// ---------------------------------------------------------------------------
// Éperonnage : localisation au jet et Spread si taille grande (p. 211, 227)
// ---------------------------------------------------------------------------

test('éperonnage : localisation au jet de l\'attaque et Spread si taille grande (p. 211, 227)', () => {
  let reserve = reservePsyker();
  reserve = ajouterProfil(reserve, profilCible('ennemi'));
  reserve = ajouterProfil(reserve, profilCible('temoin', { carac: { CC: 35, CT: 35, F: 30, E: 40, Ag: 40, Int: 20, Per: 10, FM: 30, Soc: 20 } }));
  let s = composerRencontre(reserve, ['psy', 'ennemi', 'temoin'], { zones: ZONES2 });
  s = pur(s, st => ajouterVehicule(st, { id: 'v1', nom: 'Chimère', type: 'chenilles', armureAvant: 5, armureCote: 4, vitesse: 'normale', taille: 'grande', equipageMin: 1, passagersMax: 4, bossele: 0 }));
  s = pur(s, st => embarquerVehicule(st, { id: 'psy', vehiculeId: 'v1', poste: 'conducteur' }));
  // Pilotage 50 jet 21 (DR +3, unités 1 -> tête) vs Esquive 40 jet 40 (DR +0) -> touche, 10+3 = 13
  // Spread (taille grande, p. 227) : le MJ désigne la victime en portée Immédiate de la cible
  // (victimesSpreadIds, comme le tir rapide) ; temoin Esquive 40 jet 80 -> échec, moitié 13/2 = 6,5 arrondie au supérieur = 7 (p. 7, 172), loc 1d10=6 (corps)
  const des = desScriptes({ d100: [21, 40, 80], lancer: [['1d10', 6]] });
  s = pur(s, st => eperonnerVehicule(st, { vehiculeId: 'v1', cibleId: 'ennemi', victimesSpreadIds: ['temoin'] }, des));
  assert.equal(participant(s, 'ennemi').blessures, 13);
  assert.ok(s.journal.some(j => /t[eê]te/.test(j.texte)), 'localisation au jet (unités = 1 -> tête, p. 211)');
  assert.equal(participant(s, 'temoin').blessures, 7, 'Spread : moitié des 13 dégâts, arrondie au supérieur (p. 125, 227)');
  // sans victime désignée, personne d'autre que la cible n'est touché (le MJ désigne, p. 125)
  let s2 = composerRencontre(reserve, ['psy', 'ennemi', 'temoin'], { zones: ZONES2 });
  s2 = pur(s2, st => ajouterVehicule(st, { id: 'v1', nom: 'Chimère', type: 'chenilles', armureAvant: 5, armureCote: 4, vitesse: 'normale', taille: 'grande', equipageMin: 1, passagersMax: 4, bossele: 0 }));
  s2 = pur(s2, st => embarquerVehicule(st, { id: 'psy', vehiculeId: 'v1', poste: 'conducteur' }));
  s2 = pur(s2, st => eperonnerVehicule(st, { vehiculeId: 'v1', cibleId: 'ennemi' }, desScriptes({ d100: [21, 40], lancer: [['1d10', 6]] })));
  assert.equal(participant(s2, 'ennemi').blessures, 13);
  assert.equal(participant(s2, 'temoin').blessures, 0, 'sans victimesSpreadIds, aucune victime Spread automatique (p. 125)');
});

// ---------------------------------------------------------------------------
// Début de tour : le relais du Rouleau n'empêche pas le reste (Désespéré, p. 95, 197)
// ---------------------------------------------------------------------------

test('début de tour : le relais du Rouleau consacré laisse le reste du début de tour s\'appliquer (Désespéré, p. 95, 197)', () => {
  let reserve = reservePsyker();
  reserve = ajouterProfil(reserve, profilCible('c1'));
  let s = composerRencontre(reserve, ['c1']);
  s = commencerRound(s);
  const charge = { ...s, superiorite: 10, participants: s.participants.map(p => p.id === 'c1' ? { ...p, perilsEnAttente: { excedent: 3 }, rouleauConsacre: true } : p) };
  const des = desScriptes({ d100: [20] }); // jet des Périls du Warp
  s = pur(charge, st => passerTour(st, des));
  assert.equal(s.enAttente?.type, 'relance-scroll', 'relance du Rouleau en attente (p. 95)');
  assert.ok(participant(s, 'c1').etats.some(e => e.id === 'desespere'), 'Désespéré appliqué malgré le relais (p. 197)');
});

// ---------------------------------------------------------------------------
// Correctif VERIF-I27 n°8 : relais Q6, R4, mortSubiteRole, optionId de verifierWarp, Daemonhost
// ---------------------------------------------------------------------------

test('Daemonhost : possession active (palier Réceptacle) posée avec les 70 Corruption (IGG p. 81-82)', () => {
  let reserve = reserveDeDepart();
  reserve = ajouterProfil(reserve, profilCible('hote-de-demon', { nom: 'Hôte de démon' }));
  const avec = composerRencontre(reserve, ['hote-de-demon'], { optionsRegles: { possessionDemoniaque: true } });
  const p = participant(avec, 'hote-de-demon');
  assert.equal(p.corruption, 70); // IGG p. 81
  assert.deepEqual(p.possession, { actif: true, palier: 'receptacle', demonId: null }); // 61-99 = Réceptacle (p. 81)
  // les fonctions de possession voient le Daemonhost comme possédé : résistance au palier Réceptacle
  // (Endurance 50, Très ardu -30 -> seuil 20 ; jet 20 = DR +0 succès ; 1d5 = 3 rounds de contrôle repris, p. 82)
  const des = desScriptes({ d100: [20], lancer: [['1d5', 3]] });
  const s2 = pur(avec, st => resisterPossession(st, { id: 'hote-de-demon' }, des));
  assert.match(s2.journal.at(-1).texte, /résiste au démon/);
  assert.equal(participant(s2, 'hote-de-demon').possession.actif, true);
  assert.equal(participant(s2, 'hote-de-demon').possession.tentativesResistance, 1); // BFM 3 tentatives/jour (p. 82)
  // sans l'option : ni Corruption ni possession (IGG p. 79-81)
  const sans = composerRencontre(reserve, ['hote-de-demon']);
  assert.equal(participant(sans, 'hote-de-demon').corruption, 0);
  assert.equal(participant(sans, 'hote-de-demon').possession, null);
});

test('verifierWarp : optionId réellement appliqué par verifierDepassementWarp via choisirInversion (p. 166, 189)', () => {
  const reserve = reservePsyker();
  let s = composerRencontre(reserve, ['psy']);
  s = commencerRound(s);
  // RV3 : Seuil 10 (assermenté, p. 115) -> Charge 13 > 10
  const charge8 = { ...s, participants: s.participants.map(p => p.id === 'psy' ? { ...p, chargeWarp: 13 } : p) };
  // jet 72 avec Avantage (inverse 27 < 72) -> choix requis -> attente 'verifierWarp' (p. 189)
  let des = desScriptes({ d100: [72] });
  let s2 = pur(charge8, st => passerTour(st, des, { avantages: ['avantage-test'] }));
  assert.equal(s2.enAttente?.type, 'inversion');
  assert.equal(s2.enAttente?.action, 'verifierWarp');
  assert.equal(s2.enAttente?.apercus.test.jet, 72);
  // optionId 'reverse' : le moteur applique l'inversion (27) -> Maîtrise 50, DR +2 -> succès, pas de Périls (p. 166)
  des = desScriptes({ d100: [] });
  s2 = pur(s2, st => choisirInversion(st, 'test:reverse', des));
  assert.equal(s2.enAttente, null);
  assert.equal(participant(s2, 'psy').perilsEnAttente, null);
  // optionId 'keep' : 72 -> échec (DR -2) -> Périls en attente, excédent 13 - 10 = 3 (p. 166, seuil p. 115)
  des = desScriptes({ d100: [72] });
  let s3 = pur(charge8, st => passerTour(st, des, { avantages: ['avantage-test'] }));
  des = desScriptes({ d100: [] });
  s3 = pur(s3, st => choisirInversion(st, 'test:keep', des));
  assert.deepEqual(participant(s3, 'psy').perilsEnAttente, { excedent: 3 });
  // sans optionId transmis, le cas verifierWarp retombe en attente (pas de code mort)
  des = desScriptes({ d100: [72] });
  const s4 = pur(charge8, st => passerTour(st, des, { avantages: ['avantage-test'] }));
  assert.equal(s4.enAttente?.action, 'verifierWarp');
});

test('Q6 possession : initierPossession pose possession + 2d10 Corruption (IGG p. 81), résister/déchaîner (p. 81-82)', () => {
  let reserve = reservePsyker();
  reserve = ajouterProfil(reserve, profilCible('possede', { camp: 'ennemi', competences: { 'Discipline (Sang-froid)': 40 } }));
  let s = composerRencontre(reserve, ['psy', 'possede'], { optionsRegles: { possessionDemoniaque: true } });
  // option éteinte : aucun effet, aucun dé consommé (IGG p. 79)
  let sSans = composerRencontre(reserve, ['possede']);
  const desVide = desScriptes({ d100: [], lancer: [] });
  sSans = pur(sSans, st => initierPossession(st, { id: 'possede', demon: 'd1' }, desVide));
  assert.equal(participant(sSans, 'possede').corruption, 0);
  assert.equal(participant(sSans, 'possede').possession, null);
  // option active : +2d10=7 Corruption immédiate et possession { actif, palier Marionnette (01-30), demonId } (p. 81)
  let des = desScriptes({ lancer: [['2d10', 7]] });
  s = pur(s, st => initierPossession(st, { id: 'possede', demon: { id: 'd1', nom: 'Démon de Slaanesh' } }, des));
  let p = participant(s, 'possede');
  assert.equal(p.corruption, 7);
  assert.deepEqual(p.possession, { actif: true, palier: 'marionnette', demonId: 'd1' });
  // résister (Marionnette) : Discipline (Sang-froid) 40, jet 20 -> DR +2 succès -> Corruption gagnée max(0, 2-2) = 0 (p. 81)
  des = desScriptes({ d100: [20] });
  s = pur(s, st => resisterPossession(st, { id: 'possede' }, des));
  assert.match(s.journal.at(-1).texte, /résiste au démon/);
  assert.equal(participant(s, 'possede').corruption, 7);
  // déchaîner le démon (choix 'soin') : Discipline 40, jet 30 -> DR +1 succès -> +1d5 Corruption (p. 81)
  des = desScriptes({ d100: [30], lancer: [['1d5', 4]] });
  s = pur(s, st => dechainerDemon(st, { id: 'possede', choix: 'soin' }, des));
  assert.match(s.journal.at(-1).texte, /déchaîne le démon/);
  assert.equal(participant(s, 'possede').corruption, 11); // 7 + 4
  // exorcisme : DR cumulés >= Corruption totale -> démon exorcisé, possession inactive, talent Vase souillé (p. 82, IPG p. 67)
  des = desScriptes({ d100: [] });
  s = pur(s, st => exorciserDemon(st, { id: 'possede', progression: 5, drAjoute: 6 }, des));
  p = participant(s, 'possede');
  assert.equal(p.possession.actif, false);
  assert.ok(p.talents.includes('tainted-vessel'));
  // liaison (p. 83) : test prolongé de groupe, Troupe = seuil 25 ; DR fournis -> lié, Corruption initiale 25
  des = desScriptes({ d100: [] });
  s = pur(s, st => lierDemon(st, { roleDemon: 'troupe', progression: 10, drAjoute: 15 }, des));
  assert.match(s.journal.at(-1).texte, /lié/);
});

test('Q6 : tirage de Lame de démon (IPG p. 80) avec inversion choisie via choisirInversion, Fortify Sanctity (IPG p. 130)', () => {
  const reserve = reservePsyker();
  let s = composerRencontre(reserve, ['psy']);
  // tirage Daemonblade : Discipline 40, jet 72 avec Avantage (inverse 27) -> attente, puis 'reverse' -> succès, +0 Corruption (p. 80)
  let des = desScriptes({ d100: [72] });
  let s2 = pur(s, st => tirerDaemonblade(st, { id: 'psy', avantages: ['avantage-test'] }, des));
  assert.equal(s2.enAttente?.action, 'tirerDaemonblade');
  des = desScriptes({ d100: [] });
  s2 = pur(s2, st => choisirInversion(st, 'test:reverse', des));
  assert.equal(participant(s2, 'psy').corruption, 3); // inchangé (succès)
  // 'keep' : 72 -> échec -> +2 Corruption (p. 80)
  des = desScriptes({ d100: [72] });
  let s3 = pur(s, st => tirerDaemonblade(st, { id: 'psy', avantages: ['avantage-test'] }, des));
  des = desScriptes({ d100: [] });
  s3 = pur(s3, st => choisirInversion(st, 'test:keep', des));
  assert.equal(participant(s3, 'psy').corruption, 5); // 3 + 2
  // Fortify Sanctity (exposition mineure = Intermédiaire +0) : Discipline (Sang-froid) non -> FM 51, jet 30 -> succès, annulée (p. 130)
  des = desScriptes({ d100: [30] });
  s = pur(s, st => fortifySanctity(st, { id: 'psy', niveau: 'mineure' }, des));
  assert.match(s.journal.at(-1).texte, /annulée/);
  // arme Tainted : +2 Corruption par Point de Destin dépensé avec l'arme (IPG p. 80), fonction pure
  const s4 = pur(s, st => corruptionDaemonblade(st, { id: 'psy', depenseOuBruleDestin: true }));
  assert.equal(participant(s4, 'psy').corruption, 5); // s3 avait 5... non : s repart de s (corruption 3) -> 3+2 = 5
});

test('mortSubiteRole : une Troupe est vaincue par tout critique même si les critiques sont ignorés (p. 216, 317)', () => {
  let reserve = reservePsyker();
  reserve = ajouterProfil(reserve, profilCible('t1', { role: 'troupe', armure: 0, destinMax: 1 })); // un PNJ n’a de Destin que s’il est imprimé (p. 331-332)
  let s = composerRencontre(reserve, ['psy', 't1']);
  s = commencerRound(s);
  // Destin brûlé 'ignorerCritiques' (p. 220) : les effets des critiques sont ignorés ce tour
  s = pur(s, st => depenserDestin(st, 't1', 'ignorerCritiques'));
  assert.equal(participant(s, 't1').ignoreCritiquesTour, true);
  // attaque de mêlée qui déborde le max de blessures -> critique déclaré par le moteur (excédent > 0, p. 215) ;
  // le moteur signale mortSubiteRole (p. 317) et le relais vainc la Troupe malgré 'ignorerCritiques'
  const t1Max = { ...s, participants: s.participants.map(p => p.id === 't1' ? { ...p, blessures: p.blessuresMax - 1 } : p) };
  const des = desScriptes({ d100: [20] }); // attaque 20 (Mêlée 60, DR +4) sans opposition ; l'excédent déclare le critique (p. 215)
  s = pur(t1Max, st => attaquerMelee(st, { id: 'psy', cibleId: 't1', armeId: 'electro-matraque', modeDefense: 'aucune' }, des));
  s = pur(s, st => choisirInversion(st, 'keep', des)); // Avantage « non opposé » (p. 189)
  assert.equal(participant(s, 't1').etat, 'vaincu'); // mort subite du rôle relayée (p. 216, 317)
  assert.equal(participant(s, 't1').critiques.length, 0); // critique non enregistré (effets ignorés, p. 220)
});

test('R4 : relais des actions de véhicule MRG (p. 69-71) via actionVehicule', () => {
  let reserve = reservePsyker();
  reserve = ajouterProfil(reserve, profilCible('ennemi', { competences: { Mêlée: 40, Tir: 40, Endurance: 50, 'Endurance (Douleur)': 50, Athlétisme: 40 } }));
  let s = composerRencontre(reserve, ['psy', 'ennemi'], { zones: ZONES2 });
  // 8 actions MRG relayées (p. 69-71)
  assert.equal(actionsVehiculeConnues().length, 8);
  assert.throws(() => actionVehicule(s, { vehiculeId: 'v1', action: 'inconnue' }, desScriptes({})), RangeError);
  s = pur(s, st => ajouterVehicule(st, { id: 'v1', nom: 'Chimère', type: 'chenilles', armureAvant: 5, armureCote: 4, vitesse: 'normale', taille: 'grande', equipageMin: 1, passagersMax: 4, armes: ['mitrailleuse'], bossele: 0 }));
  s = pur(s, st => ajouterVehicule(st, { id: 'v2', nom: 'Valkyrie', type: 'aeronef', armureAvant: 3, armureCote: 2, vitesse: 'rapide', taille: 'enorme', equipageMin: 1, passagersMax: 6 }));
  s = pur(s, st => embarquerVehicule(st, { id: 'psy', vehiculeId: 'v1', poste: 'conducteur' }));
  s = pur(s, st => embarquerVehicule(st, { id: 'ennemi', vehiculeId: 'v2', poste: 'conducteur' }));
  // se-rapprocher : Pilotage 50, jet 20 -> DR +3 succès -> portée immédiate (p. 70)
  let des = desScriptes({ d100: [20] });
  s = pur(s, st => actionVehicule(st, { vehiculeId: 'v1', action: 'se-rapprocher', cibleVehiculeId: 'v2' }, des));
  assert.equal(s.vehicules.find(v => v.id === 'v1').porteeCible, 'immediate');
  // faufiler : Pilotage Difficile (-10) -> seuil 40, jet 20 -> DR +2 succès (p. 71)
  des = desScriptes({ d100: [20] });
  s = pur(s, st => actionVehicule(st, { vehiculeId: 'v1', action: 'faufiler-vehicule' }, des));
  assert.match(s.journal.at(-1).texte, /succès/);
  // prendre le volant par un passager : psy est déjà conducteur ; test simple (pas d'opposé) jet 20 -> succès (p. 71)
  des = desScriptes({ d100: [20] });
  s = pur(s, st => actionVehicule(st, { vehiculeId: 'v1', action: 'prendre-le-volant', nouveauConducteurId: 'psy' }, des));
  assert.equal(participant(s, 'psy').posteVehicule, 'conducteur');
  // abattre un aéronef : Tir CT 50, jet 20 -> DR +3 succès -> v2 descend d'une Zone (p. 69)
  des = desScriptes({ d100: [20] });
  s = pur(s, st => actionVehicule(st, { vehiculeId: 'v1', action: 'abattre-aeronef', cibleVehiculeId: 'v2', attaquantId: 'psy' }, des));
  assert.equal(s.vehicules.find(v => v.id === 'v2').descendUneZone, true);
  // sauter sur un véhicule : 'ennemi' est le conducteur de v2 -> Hard (-20, p. 70), pas -10 ;
  // Athlétisme 40, seuil 20, jet 80 -> échec DR -6 -> chute, 6 dégâts à une localisation aléatoire (1d10=5)
  // et v2 part hors de contrôle (le conducteur a sauté, p. 70)
  des = desScriptes({ d100: [80], lancer: [['1d10', 5]] });
  s = pur(s, st => actionVehicule(st, { vehiculeId: 'v2', action: 'sauter-sur-vehicule', personnageId: 'ennemi', cibleVehiculeId: 'v1' }, des));
  assert.equal(participant(s, 'ennemi').blessures, 6, 'conducteur : -20 -> DR -6 -> 6 dégâts de chute (p. 70)');
  assert.equal(s.vehicules.find(v => v.id === 'v2').horsDeControle, true, 'le conducteur a sauté : v2 hors de contrôle (p. 70)');
  // utiliser une arme de véhicule : arme montée 'mitrailleuse', tireur psy (équipage), Tir CT 50, jet 20 -> succès (p. 71)
  des = desScriptes({ d100: [20] });
  s = pur(s, st => actionVehicule(st, { vehiculeId: 'v1', action: 'utiliser-arme-vehicule', tireurId: 'psy', armeId: 'mitrailleuse', role: 'equipage' }, des));
  assert.match(s.journal.at(-1).texte, /succès/);
  // écraser une cible à pied : chenilles taille grande OK ; Pilotage 50 vs Esquive 40, jets 20/40 -> touche ->
  // blessure critique directe 1d10=7 (p. 69-70) ; 'ennemi' est une Troupe : mort subite (p. 317)
  des = desScriptes({ d100: [20, 40], lancer: [['1d10', 7]] });
  s = pur(s, st => actionVehicule(st, { vehiculeId: 'v1', action: 'ecraser-vehicule', cibleId: 'ennemi' }, des));
  assert.equal(participant(s, 'ennemi').etat, 'vaincu'); // blessure critique directe -> mort subite Troupe (p. 69, 317)
  assert.equal(participant(s, 'ennemi').critiques.length, 1);
});

test('R4 : atterrissage d\'urgence, critique de véhicule et traits/quirks délégués (p. 69, 72-73, 120)', () => {
  let reserve = reservePsyker();
  let s = composerRencontre(reserve, ['psy'], { zones: ZONES2 });
  s = pur(s, st => ajouterVehicule(st, { id: 'v2', nom: 'Valkyrie', type: 'aeronef', armureAvant: 3, armureCote: 2, vitesse: 'rapide', taille: 'enorme', equipageMin: 1, passagersMax: 6, traits: [{ id: 'manoeuvrable' }, { id: 'sturdy-wheels' }] }));
  s = pur(s, st => embarquerVehicule(st, { id: 'psy', vehiculeId: 'v2', poste: 'conducteur' }));
  // atterrissage d'urgence : Pilotage 50 (+1 DR Manœuvrable), jet 80 -> échec -> table aéronef (1d10=5 -> bosselé, p. 72)
  // + auSol -> chaque passager subit 1d5=3 dégâts (p. 69)
  let des = desScriptes({ d100: [80], lancer: [['1d10', 5], ['1d5', 3]] });
  s = pur(s, st => actionVehicule(st, { vehiculeId: 'v2', action: 'atterrissage-urgence', auSol: true }, des));
  const v2 = s.vehicules.find(v => v.id === 'v2');
  assert.equal(v2.descendUneZone, true); // échec -> descente d'une Zone (p. 69)
  assert.equal(v2.bossele, 1); // critique 5 sur la table aéronef (p. 72)
  assert.equal(participant(s, 'psy').blessures, 3); // 1d5 dégâts au contact du sol (p. 69)
  // critique de véhicule relayé : 1d10=2 -> « aucun » sur la table aéronef (p. 72)
  des = desScriptes({ lancer: [['1d10', 2]] });
  s = pur(s, st => critiqueVehicule(st, { vehiculeId: 'v2', bonus: 0 }, des));
  assert.match(s.journal.at(-1).texte, /Critique de/);
  // traits et quirks délégués au moteur (MRG p. 74-85, 120)
  const eff = effetsTraitsVehicule(s, 'v2');
  assert.deepEqual(eff.highGround, []); // High Ground exige une cible en contrebas (p. 75)
  assert.equal(eff.terrainsDifficilesIgnores, true); // Sturdy Wheels (p. 78-80)
  assert.equal(eff.sluggish, 'rapide'); // pas le trait Sluggish : vitesse inchangée (p. 84)
  const q = quirkDeficienceVehicule('vehicules', 'quirk', 5); // table MRG p. 120
  assert.ok(q && (q.id || q.nom));
  assert.ok(Object.keys(donneesVehiculeR4().traits).length >= 9);
  assert.ok(Object.keys(donneesVehiculeR4().quirks).length >= 1);
});

test('verifierWarp à deux participants : l’attente n’est pas chaînée à elle-même, le contrôle n’est pas redemandé (p. 166, 189)', () => {
  let r = reservePsyker();
  r = ajouterProfil(r, {
    id: 'lent', nom: 'Lent', kind: 'PJ', camp: 'pj', taille: 'moyenne', vitesse: 'normale',
    carac: { ...CARAC_BASE, Ag: 20, Per: 20 }, competences: {}, armure: 0, armes: [], resolution: 3, destinMax: 0,
    source: 'profil de test I27'
  });
  let s = composerRencontre(r, ['psy', 'lent']);
  s = commencerRound(s);
  assert.equal(s.participants[s.indexTour].id, 'psy', 'le psyker agit en premier (Initiative plus haute, p. 198)');
  // RV3 : Seuil 10 (assermenté, p. 115) -> Charge 13 > 10
  const charge8 = { ...s, participants: s.participants.map(p => p.id === 'psy' ? { ...p, chargeWarp: 13 } : p) };
  let s2 = pur(charge8, st => passerTour(st, desScriptes({ d100: [72] }), { avantages: ['avantage-test'] }));
  assert.equal(s2.enAttente?.action, 'verifierWarp');
  assert.equal(s2.enAttente?.apres, undefined, 'aucun chaînage de l’attente sur elle-même');
  s2 = pur(s2, st => choisirInversion(st, 'test:keep', desScriptes({ d100: [] })));
  assert.equal(s2.enAttente, null, 'le choix n’est pas redemandé');
  assert.deepEqual(participant(s2, 'psy').perilsEnAttente, { excedent: 3 });
});

test('Forger son âme : le choix se fait APRÈS le tirage, seulement sur une Mutation (Core p. 220, 224)', () => {
  const reserve = reservePsyker();
  let s = commencerRound(composerRencontre(reserve, ['psy']));
  s = { ...s, participants: s.participants.map(p => p.id === 'psy' ? { ...p, corruption: 12, destin: 3, destinBrule: 0, destinMax: 3 } : p) };
  // Discipline 40, jet 90 -> échec ; Dissolution tirée d'abord : 1d10 = 4 (pair -> Mutation p. 224), 1d100 = 3 (marque-de-sorciere, p. 222)
  // RV3 : p. 220, le choix « Forger son âme » est proposé APRÈS le tirage -> attente 'forger-ame'
  const des = desScriptes({ d100: [90, 3], lancer: [['1d10', 4]] });
  const s2 = pur(s, st => testerSeuilCorruption(st, { id: 'psy', competence: 'Discipline', caracFallback: 'FM' }, des));
  assert.equal(s2.enAttente?.type, 'forger-ame');
  // forger: true -> 1 Destin brûlé, la mutation tirée est refusée, aucune perte de Corruption (p. 220)
  const s3 = pur(s2, st => choisirForgerAme(st, { forger: true }));
  const p = participant(s3, 'psy');
  assert.equal(p.destinBrule, 1);
  assert.equal(p.destin, 2);
  assert.equal(p.corruption, 12); // p. 220 : on ne mutate pas, aucune perte de Corruption
  assert.deepEqual(p.mutations, ['mutation-x']); // la mutation tirée est refusée
  assert.ok(s3.journal.some(j => /Forger son âme/.test(j.texte) && /p. 220/.test(j.texte)));
  // forger: false -> la mutation tirée est appliquée (p. 224)
  const s4 = pur(s, st => testerSeuilCorruption(st, { id: 'psy', competence: 'Discipline', caracFallback: 'FM' }, desScriptes({ d100: [90, 3], lancer: [['1d10', 4]] })));
  const s5 = pur(s4, st => choisirForgerAme(st, { forger: false }));
  assert.deepEqual(participant(s5, 'psy').mutations, ['mutation-x', 'marque-de-sorciere']);
  assert.equal(participant(s5, 'psy').destinBrule, 0);
  // plus aucun Destin à brûler : plus de proposition, la dissolution s'applique directement (p. 220)
  const sans = { ...s, participants: s.participants.map(q => q.id === 'psy' ? { ...q, destinBrule: 3 } : q) };
  const s6 = pur(sans, st => testerSeuilCorruption(st, { id: 'psy', competence: 'Discipline', caracFallback: 'FM' }, desScriptes({ d100: [90, 3], lancer: [['1d10', 4]] })));
  assert.equal(s6.enAttente, null);
  assert.deepEqual(participant(s6, 'psy').mutations, ['mutation-x', 'marque-de-sorciere']);
});

test('pouvoir Soutenu : une manifestation réussie le met en soutien (plancher de Charge Warp), Cesser le retire (p. 162)', () => {
  const reserve = reservePsyker();
  let s = commencerRound(composerRencontre(reserve, ['psy']));
  const soutenu = { id: 'barriere-test', nom: 'Barrière', warpRating: 2, difficulte: 'intermediaire', soutenu: true };
  // Maîtrise psychique 50, jet 20 -> succès : le pouvoir est soutenu
  s = pur(s, st => manifesterPouvoir(st, { id: 'psy', pouvoir: soutenu }, desScriptes({ d100: [20] })));
  assert.deepEqual(participant(s, 'psy').pouvoirsSoutenus.map(p => p.id), ['barriere-test']);
  assert.ok(s.journal.some(j => /soutient « Barrière »/.test(j.texte)));
  // un échec ne soutient rien
  let e = commencerRound(composerRencontre(reserve, ['psy']));
  e = pur(e, st => manifesterPouvoir(st, { id: 'psy', pouvoir: soutenu }, desScriptes({ d100: [90] })));
  assert.deepEqual(participant(e, 'psy').pouvoirsSoutenus, []);
  // Cesser le soutien
  s = pur(s, st => cesserPouvoirSoutenu(st, { id: 'psy', pouvoirId: 'barriere-test' }));
  assert.deepEqual(participant(s, 'psy').pouvoirsSoutenus, []);
});
