// Véhicules et montures d'Imperium Maledictum : occupants, conducteur, critiques et montures.
// Chaque test passe par l'action publique de la rencontre (imperium/rencontre.js), comme app.js,
// et affirme le comportement du livre (Core p. 203, 225-227 ; MRG p. 69-73, 78, 84 ; PL p. 103).
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { IDBFactory } from 'fake-indexeddb';
import {
  composerRencontre, participant, deplacerZone,
  monterSurCreature, appliquerEtat,
  ajouterVehicule, embarquerVehicule, descendreVehicule, deplacerVehicule, attaquerVehicule, manoeuvreEvasiveVehicule,
  eperonnerVehicule, reparerVehicule, critiqueVehicule, actionVehicule
} from '../../../imperium/rencontre.js';
import * as R from '../../../imperium/rencontre.js';
import { REQUETES_ZONES, instancierVehicule, rendrePanneauVehicules } from '../../../imperium/ui-vehicules-montures.js';
import { sondeAction } from '../../../imperium/saisie-des.js';
import { creerSeance } from '../../../imperium/seance.js';
import { reserveDeDepart } from '../../../imperium/donnees-depart.js';
import { ajouterProfil } from '../../../imperium/profils.js';

/**
 * Dés : `d100` = liste dépilée (puis `d100Defaut`) ; `lancer(expr)` = file propre à l'expression
 * (puis `defaut`). L'ordre entre expressions différentes n'est pas imposé, pour ne pas lier le
 * test à l'ordre interne des jets.
 */
function des({ d100 = [], d100Defaut = 10, files = {}, defaut = 1 } = {}) {
  const jets = [...d100];
  const q = Object.fromEntries(Object.entries(files).map(([k, v]) => [k, [...v]]));
  return {
    d100() { return jets.length ? jets.shift() : d100Defaut; },
    lancer(expr) {
      if (/^[+-]?\d+$/.test(String(expr).trim())) return Number(expr);
      const f = q[expr];
      return f && f.length ? f.shift() : defaut;
    }
  };
}

const ZONES2 = [{ id: 'zone-1', nom: 'Zone 1', traits: [] }, { id: 'zone-2', nom: 'Zone 2', traits: [] }];
const CARAC = { CC: 40, CT: 50, F: 30, E: 40, Ag: 60, Int: 40, Per: 60, FM: 51, Soc: 40 };

function reserve(extra = []) {
  let r = reserveDeDepart();
  r = ajouterProfil(r, {
    id: 'psy', nom: 'Pilote', kind: 'PJ', camp: 'pj', taille: 'moyenne', vitesse: 'normale', carac: { ...CARAC },
    competences: { Tir: 60, Mêlée: 60, Tech: 60, Pilotage: 50, Athlétisme: 40 },
    armure: 0, armes: ['pistolet-laser'], resolution: 3, destinMax: 3,
    suivi: { corruption: 0, mutations: [], malignites: [], perilsTech: [], blessures: 0, critiques: [], destin: 3, destinBrule: 0, etats: [] },
    source: 'tests véhicules'
  });
  for (const [id, plus] of [['temoin', {}], ...extra]) {
    r = ajouterProfil(r, {
      id, nom: id, kind: 'PNJ', role: 'elite', camp: 'pj', taille: 'moyenne', vitesse: 'normale',
      carac: { CC: 35, CT: 35, F: 30, E: 40, Ag: 40, Int: 20, Per: 30, FM: 30, Soc: 20 },
      competences: { Mêlée: 40, Tir: 40 }, armure: 0, armes: ['couteau'], resolution: 1, source: 'tests véhicules', ...plus
    });
  }
  return r;
}

const CHENILLE = { id: 'v1', nom: 'Chenillé', type: 'chenilles', armureAvant: 5, armureCote: 4, vitesse: 'normale', taille: 'grande', equipageMin: 1, passagersMax: 4 };
const veh = (s, id) => s.vehicules.find(v => v.id === id);
const avecEtat = (s, id, etat) => ({ ...s, participants: s.participants.map(p => (p.id === id ? { ...p, etat } : p)) });

/** psy conducteur, temoin passager, dans le chenillé v1. */
function avecChenille(vehicule = CHENILLE) {
  let s = composerRencontre(reserve(), ['psy', 'temoin'], { zones: ZONES2 });
  s = ajouterVehicule(s, vehicule);
  s = embarquerVehicule(s, { id: 'psy', vehiculeId: vehicule.id, poste: 'conducteur' });
  return embarquerVehicule(s, { id: 'temoin', vehiculeId: vehicule.id, poste: 'passager' });
}

/** Séance neuve (base IndexedDB factice) portant la rencontre donnée ; fermée en fin de test. */
async function seanceAvec(t, rencontre) {
  let temps = 1_700_000_000_000;
  const s = creerSeance({ indexedDB: new IDBFactory(), stockage: null, maintenant: () => (temps += 1000) });
  t.after(async () => { await s.attendre(); s.fermer(); });
  await s.demarrer();
  s.agir('preparation', etat => ({ ...etat, rencontre }));
  return s;
}

/** Joue une action dans la séance, l'annule, et vérifie que la rencontre revient exactement à l'état d'avant. */
function annulerEntierement(seance, type, action) {
  const avant = structuredClone(seance.etat.rencontre);
  seance.agir(type, etat => ({ ...etat, rencontre: action(etat.rencontre) }));
  assert.notDeepEqual(seance.etat.rencontre, avant, 'prérequis : l\'action a changé la rencontre');
  seance.annuler();
  assert.deepEqual(seance.etat.rencontre, avant, 'Annuler rend la rencontre d\'avant l\'action, entièrement');
}

// ---------------------------------------------------------------------------
// Critiques : contrôle « si le conducteur est touché », coup de l'attaque (Core p. 227, MRG p. 72-73)
// ---------------------------------------------------------------------------

test('critique 8-9 : la victime tirée au sort est le conducteur, le test de contrôle +0 est exigé (Core p. 227)', () => {
  // dégâts 8 contre armure 5 -> excédent 3 ; 1d10 = 5 -> total 8 « Équipage/passagers touchés » ;
  // 1d2 = 1 -> le conducteur (psy) est la victime ; Pilotage 50, jet 90 -> échec -> hors de contrôle.
  const s = attaquerVehicule(avecChenille(), { vehiculeId: 'v1', degats: 8, face: 'avant' },
    des({ d100: [90], files: { '1d10': [5, 4, 6], '1d2': [1] } }));
  assert.equal(veh(s, 'v1').horsDeControle, true, 'conducteur touché sur 8-9 : test Intermédiaire (+0) raté -> hors de contrôle (p. 227)');
  assert.ok(s.journal.some(j => /Pilotage \(contrôle intermediaire\) 90 : échec/.test(j.texte)), 'le test de contrôle est noté au journal');
});

test('critique 8-9 : la victime est un passager, aucun test de contrôle (Core p. 227)', () => {
  const s = attaquerVehicule(avecChenille(), { vehiculeId: 'v1', degats: 8, face: 'avant' },
    des({ d100: [90], files: { '1d10': [5, 4, 6], '1d2': [2] } }));
  assert.equal(veh(s, 'v1').horsDeControle, false);
  assert.ok(!s.journal.some(j => /Pilotage \(contrôle/.test(j.texte)));
});

test('critique « Crew Stunned » d\'un marcheur : le conducteur visé déclenche aussi le contrôle (MRG p. 73)', () => {
  const marcheur = { ...CHENILLE, type: 'marcheur' };
  // Critique hors attaque : 1d10 = 3 + 5 = 8 -> « Équipage sonné » ; 1d2 = 1 -> psy ; Endurance jet 10, contrôle jet 95.
  const s = critiqueVehicule(avecChenille(marcheur), { vehiculeId: 'v1', bonus: 5 }, des({ d100: [10, 95], files: { '1d10': [3], '1d2': [1] } }));
  assert.equal(veh(s, 'v1').horsDeControle, true, 'conducteur sonné visé : contrôle +0 raté (MRG p. 73)');
  assert.ok(s.journal.some(j => /Pilotage \(contrôle/.test(j.texte)), 'critiqueVehicule note aussi le contrôle');
});

test('critique « équipage touché » causé par une attaque du panneau : la victime subit le coup de l\'attaque, pas 1d10 (Core p. 227)', () => {
  // dégâts 12 contre armure 5 -> excédent 7 ; 1d10 = 1 -> total 8 ; 1d2 = 2 -> temoin (armure 0).
  // Livre : coup de l'attaque, armure du véhicule ajoutée -> 12 - (0 + 5) = 7 blessures.
  const req = REQUETES_ZONES['attaque-vehicule']({ vehiculeid: 'v1', degats: '12', face: 'avant', type: 'melee', armeid: '', seuiltir: '' });
  const s = R[req.action](avecChenille(), req.params, des({ files: { '1d10': [1, 3, 6], '1d2': [2] } }));
  assert.equal(participant(s, 'temoin').blessures, 7);
});

test('critique causé par un critique hors attaque : la victime reçoit 1d10 (Core p. 227)', () => {
  // critiqueVehicule (pas d'attaque) : 1d10 = 3 + 5 = 8 ; 1d2 = 2 -> temoin ; 1d10 dégâts = 9 -> 9 - (0 + 5) = 4.
  const s = critiqueVehicule(avecChenille(), { vehiculeId: 'v1', bonus: 5 }, des({ files: { '1d10': [3, 9, 6], '1d2': [2] } }));
  assert.equal(participant(s, 'temoin').blessures, 4);
});

test('panneau véhicule : l\'arme de l\'attaque se choisit, ses traits (Pénétrante) jouent sur l\'armure (p. 124-125)', () => {
  const s0 = avecChenille();
  const html = rendrePanneauVehicules(s0);
  assert.match(html, /class="veh-arme-attaque"/, 'sélecteur d\'arme dans le bloc d\'attaque');
  assert.match(html, /data-armeid=""/, 'la zone de dés porte l\'arme choisie');
  const app = readFileSync(new URL('../../../imperium/app.js', import.meta.url), 'utf8');
  assert.match(app, /'veh-arme-attaque': \['attaque', 'armeid'\]/, 'app.js recopie l\'arme dans la zone de dés');
  assert.match(app, /'veh-seuil-tir': \['attaque', 'seuiltir'\]/, 'app.js recopie le seuil du tir dans la zone de dés');
  // Arme Pénétrante (3) contre armure 5 : armure effective 2, dégâts 4 -> excédent 2 (sans arme : aucun effet).
  const s1 = { ...s0, armes: { ...s0.armes, perce: { id: 'perce', nom: 'Perce', type: 'tir', degatsBase: 4, traits: [{ id: 'penetrating', valeur: 3 }] } } };
  const req = REQUETES_ZONES['attaque-vehicule']({ vehiculeid: 'v1', degats: '4', face: 'avant', type: 'distance', armeid: 'perce', seuiltir: '' });
  const s = R[req.action](s1, req.params, des({ files: { '1d10': [2] } }));
  assert.ok(s.journal.some(j => /armure 2 -> touche/.test(j.texte)), 'Pénétrante (3) : armure 5 -> 2');
});

// ---------------------------------------------------------------------------
// Manœuvre évasive : le tir du panneau se résout (Core p. 226-227)
// ---------------------------------------------------------------------------

test('manœuvre évasive réussie : un tir « Distance » lancé depuis le panneau véhicule ne plante pas (Core p. 226-227)', () => {
  const s = manoeuvreEvasiveVehicule(avecChenille(), { vehiculeId: 'v1' }, des({ d100: [10] }));
  assert.ok(participant(s, 'psy').evasionVehiculeDR > 0, 'prérequis : manœuvre évasive active');
  // Requête exactement telle que la construit le panneau (ui-vehicules-montures.js).
  const req = REQUETES_ZONES['attaque-vehicule']({ vehiculeid: 'v1', degats: '8', face: 'avant', type: 'distance', armeid: '' });
  assert.doesNotThrow(() => R[req.action](s, req.params, des()));
  // Sans seuil, l'écran affiche ce qu'il manque au lieu de planter.
  const plan = sondeAction(s, req);
  assert.match(plan.erreur ?? '', /seuil du test de tir/);
});

test('manœuvre évasive : le seuil saisi et le jet en case de dé résolvent le tir, DR évasif soustrait (Core p. 226-227)', () => {
  // Manœuvre : Pilotage 50, jet 10, vitesse normale (+0) -> DR 4 soustrait aux tirs.
  const s = manoeuvreEvasiveVehicule(avecChenille(), { vehiculeId: 'v1' }, des({ d100: [10] }));
  assert.equal(participant(s, 'psy').evasionVehiculeDR, 4);
  assert.match(rendrePanneauVehicules(s), /class="veh-seuil-tir"[^]*-4 DR actif/, 'le panneau montre le malus actif et le champ du seuil');
  const req = REQUETES_ZONES['attaque-vehicule']({ vehiculeid: 'v1', degats: '12', face: 'avant', type: 'distance', armeid: '', seuiltir: '60' });
  // L'écran demande le jet du tir comme case de dé.
  const plan = sondeAction(s, req);
  assert.ok(plan.champs.some(c => c.type === 'd100' && /Jet du test de tir/.test(c.libelle)), 'case « Jet du test de tir »');
  // Jet 20 contre 60 : DR 4 - 4 = 0, touche ; dégâts 12 - 4 + 0 = 8 contre armure 5 -> critique 1d10 = 1 + 3 = 4 (Bosselé).
  const touche = R[req.action](s, req.params, des({ d100: [20], files: { '1d10': [1] } }));
  assert.equal(veh(touche, 'v1').bossele, 1);
  // Jet 50 contre 60 : DR 1 - 4 = -3, la touche devient un échec (p. 226-227).
  const rate = R[req.action](s, req.params, des({ d100: [50] }));
  assert.equal(veh(rate, 'v1').bossele, 0);
  assert.ok(rate.journal.some(j => /le tir échoue/.test(j.texte)));
});

// ---------------------------------------------------------------------------
// Éperonnage et Écraser d'un véhicule : occupants (Core p. 227, MRG p. 69-70)
// ---------------------------------------------------------------------------

function avecBelier() {
  let s = composerRencontre(reserve(), ['psy', 'temoin'], { zones: ZONES2 });
  s = ajouterVehicule(s, { id: 'belier', nom: 'Bélier', type: 'chenilles', armureAvant: 20, armureCote: 20, vitesse: 'normale', taille: 'grande', equipageMin: 1, passagersMax: 2 });
  s = ajouterVehicule(s, { id: 'cible', nom: 'Cible', type: 'roues', armureAvant: 0, armureCote: 0, vitesse: 'normale', taille: 'moyenne', equipageMin: 1, passagersMax: 2 });
  s = embarquerVehicule(s, { id: 'psy', vehiculeId: 'belier', poste: 'conducteur' });
  return embarquerVehicule(s, { id: 'temoin', vehiculeId: 'cible', poste: 'passager' });
}

test('éperonnage d\'un véhicule : « Détruit » blesse et enflamme les occupants de la cible (Core p. 227)', () => {
  // Pilotage 50 jet 1 contre 40 jet 90 : touche ; 10 + DR >= 16 au-delà d'une armure 0 -> « Détruit » ;
  // occupants : 1d10 (1) + 10 = 11 dégâts et Enflammé (p. 227). Le bélier (armure 20) n'est pas pénétré.
  const s = eperonnerVehicule(avecBelier(), { vehiculeId: 'belier', cibleVehiculeId: 'cible', faceCible: 'avant' }, des({ d100: [1, 90] }));
  assert.equal(veh(s, 'cible').detruit, true, 'prérequis : la cible est détruite');
  assert.equal(participant(s, 'temoin').blessures, 11, 'occupant de la cible : 1d10+10');
  assert.ok(participant(s, 'temoin').etats.some(e => e.id === 'enflamme'), 'occupant de la cible : Enflammé');
});

test('éperonnage d\'un véhicule : le bélier subit aussi le choc, ses occupants et son contrôle compris (Core p. 227)', () => {
  let s = composerRencontre(reserve(), ['psy', 'temoin'], { zones: ZONES2 });
  // Bélier peu blindé (armure avant 9) contre une cible lourde : le choc 10 + DR pénètre le bélier.
  s = ajouterVehicule(s, { id: 'belier', nom: 'Bélier', type: 'roues', armureAvant: 9, armureCote: 9, vitesse: 'normale', taille: 'grande', equipageMin: 1, passagersMax: 2 });
  s = ajouterVehicule(s, { id: 'cible', nom: 'Cible', type: 'roues', armureAvant: 40, armureCote: 40, vitesse: 'normale', taille: 'moyenne', equipageMin: 1, passagersMax: 2 });
  s = embarquerVehicule(s, { id: 'psy', vehiculeId: 'belier', poste: 'conducteur' });
  s = embarquerVehicule(s, { id: 'temoin', vehiculeId: 'belier', poste: 'passager' });
  // Jets 1 / 90 : le bélier touche, total >= 10 + 4 ; contre son armure 9 -> critique 1d10 = 9 + excédent >= 16 : Détruit.
  s = eperonnerVehicule(s, { vehiculeId: 'belier', cibleVehiculeId: 'cible', faceCible: 'avant' }, des({ d100: [1, 90], files: { '1d10': [9, 2, 6, 6] } }));
  assert.equal(veh(s, 'belier').detruit, true);
  assert.equal(participant(s, 'temoin').blessures, 12, 'occupant du bélier : 1d10 (2) + 10');
  assert.ok(participant(s, 'temoin').etats.some(e => e.id === 'enflamme'));
});

test('éperonnage : « Équipage touché » inflige le coup du choc, pas 1d10 (Core p. 227)', () => {
  let s = avecBelier();
  s = { ...s, vehicules: s.vehicules.map(v => (v.id === 'cible' ? { ...v, armureAvant: 18, armureCote: 18 } : v)) };
  // Jets 1 / 90 -> choc de 24 ; contre armure 18 -> excédent 6 ; critique 1d10 = 2 -> total 8 « Équipage touché ».
  const choc = eperonnerVehicule(s, { vehiculeId: 'belier', cibleVehiculeId: 'cible', faceCible: 'avant' }, des({ d100: [1, 90], files: { '1d10': [2, 6], '1d1': [1] } }));
  const ligne = choc.journal.find(j => /« Cible » subit (\d+) dégâts bruts/.test(j.texte)).texte;
  const total = Number(/subit (\d+) dégâts bruts/.exec(ligne)[1]);
  const critique = Number(/= (\d+) :/.exec(ligne)?.[1]);
  assert.ok(critique >= 8 && critique <= 9, `prérequis : « Équipage touché » (total ${critique})`);
  // Seul occupant : temoin, armure 0 ; coup = total du choc, armure du véhicule (18) ajoutée -> 24 - 18 = 6 (1d10 aurait donné 2 - 18 = 0).
  assert.equal(total, 24);
  assert.equal(participant(choc, 'temoin').blessures, 6);
});

test('Écraser un véhicule : « Équipage touché » inflige le coup de l\'écrasement, pas 1d10 (MRG p. 69, Core p. 227)', () => {
  let s = composerRencontre(reserve(), ['psy', 'temoin'], { zones: ZONES2 });
  s = ajouterVehicule(s, { id: 'char', nom: 'Char', type: 'chenilles', armureAvant: 20, armureCote: 20, vitesse: 'normale', taille: 'enorme', equipageMin: 1, passagersMax: 2 });
  s = ajouterVehicule(s, { id: 'cible', nom: 'Cible', type: 'roues', armureAvant: 21, armureCote: 21, vitesse: 'normale', taille: 'moyenne', equipageMin: 1, passagersMax: 2 });
  s = embarquerVehicule(s, { id: 'psy', vehiculeId: 'char', poste: 'conducteur' });
  s = embarquerVehicule(s, { id: 'temoin', vehiculeId: 'cible', poste: 'passager' });
  // Pilotage 50 - 10, jet 31 ; défense (cible sans conducteur) jet 90 -> coup de 25, excédent 4 sur l'armure 21 ;
  // critique 1d10 = 1 + 2 x 4 = 9 « Équipage touché ».
  const r = actionVehicule(s, { vehiculeId: 'char', action: 'ecraser-vehicule', cibleVehiculeId: 'cible' }, des({ d100: [31, 90], files: { '1d10': [1, 6] } }));
  const ligne = r.journal.find(j => /subit (\d+) dégâts au-delà de son armure/.test(j.texte)).texte;
  assert.equal(Number(/subit (\d+) dégâts/.exec(ligne)[1]), 4, 'prérequis : excédent 4 -> total 9');
  // Coup de l'écrasement = 25 ; la victime ajoute l'armure du véhicule (21) -> 4 blessures (1d10 = 6 aurait donné 0).
  assert.equal(participant(r, 'temoin').blessures, 4);
});

// ---------------------------------------------------------------------------
// Conducteur et volant (Core p. 225-226, MRG p. 70-71)
// ---------------------------------------------------------------------------

test('conducteur hors de combat : un passager ne conduit pas d\'office (MRG p. 71, Core p. 225)', () => {
  const s = manoeuvreEvasiveVehicule(avecEtat(avecChenille(), 'psy', 'vaincu'), { vehiculeId: 'v1' }, des({ d100: [10] }));
  assert.equal(participant(s, 'temoin').evasionVehiculeDR ?? 0, 0, 'le passager doit d\'abord « Prendre le volant »');
  assert.match(s.journal.at(-1).texte, /Prendre le volant/);
});

test('conducteur inconscient : il ne conduit plus (MRG p. 71 « incapacitated »)', () => {
  const s = manoeuvreEvasiveVehicule(avecEtat(avecChenille(), 'psy', 'inconscient'), { vehiculeId: 'v1' }, des({ d100: [10] }));
  assert.equal(participant(s, 'psy').evasionVehiculeDR ?? 0, 0);
  assert.equal(s.journal.at(-1).type, 'erreur');
});

test('rencontre ancienne où un passager conduisait d\'office : « Prendre le volant » la rend jouable (MRG p. 71)', () => {
  let s = avecEtat(avecChenille(), 'psy', 'vaincu');
  // Sans opposant : Pilotage +0 (Ag 40), jet 5 -> temoin devient conducteur.
  s = actionVehicule(s, { vehiculeId: 'v1', action: 'prendre-le-volant', nouveauConducteurId: 'temoin' }, des({ d100: [5] }));
  assert.equal(participant(s, 'temoin').posteVehicule, 'conducteur');
  assert.equal(participant(s, 'psy').posteVehicule, 'passager', 'l\'ancien conducteur hors de combat n\'est plus au volant');
  assert.ok(veh(s, 'v1').equipageIds.includes('temoin') && !veh(s, 'v1').passagersIds.includes('temoin'));
  s = manoeuvreEvasiveVehicule(s, { vehiculeId: 'v1' }, des({ d100: [5] }));
  assert.ok(participant(s, 'temoin').evasionVehiculeDR > 0, 'le nouveau conducteur fait la manœuvre évasive');
});

test('sans conducteur, les actions de pilotage MRG sont refusées avec la marche à suivre (MRG p. 71)', () => {
  let s = avecEtat(avecChenille(), 'psy', 'vaincu');
  s = ajouterVehicule(s, { id: 'v2', nom: 'Autre', type: 'roues', armureAvant: 4, armureCote: 4, vitesse: 'normale', taille: 'grande', equipageMin: 1, passagersMax: 2 });
  const r = actionVehicule(s, { vehiculeId: 'v1', action: 'se-rapprocher', cibleVehiculeId: 'v2' }, des({ d100: [5] }));
  assert.equal(r.journal.at(-1).type, 'erreur');
  assert.match(r.journal.at(-1).texte, /Prendre le volant/);
});

test('« Prendre le volant » gagné contre le conducteur : l\'ancien conducteur n\'est plus conducteur (MRG p. 71)', () => {
  // temoin (Ag 40) jet 5 contre psy (Pilotage 50) jet 95 : temoin gagne et prend le contrôle.
  const s = actionVehicule(avecChenille(), { vehiculeId: 'v1', action: 'prendre-le-volant', nouveauConducteurId: 'temoin', opposeParId: 'psy' }, des({ d100: [5, 95] }));
  assert.equal(participant(s, 'temoin').posteVehicule, 'conducteur', 'prérequis : temoin a gagné');
  assert.notEqual(participant(s, 'psy').posteVehicule, 'conducteur', 'deux conducteurs : psy, premier de la liste, garde le volant');
  assert.deepEqual(veh(s, 'v1').equipageIds, ['temoin']);
  assert.deepEqual(veh(s, 'v1').passagersIds, ['psy']);
  // Le panneau propose l'opposant (conducteur en place) et app.js le recopie dans la zone de dés.
  assert.match(rendrePanneauVehicules(avecChenille()), /class="veh-mrg-oppose"[^]*value="psy"/);
  assert.match(readFileSync(new URL('../../../imperium/app.js', import.meta.url), 'utf8'), /'veh-mrg-oppose': \['action', 'opposeparid'\]/);
});

test('« Prendre le volant » perdu : rien ne change de poste (MRG p. 71)', () => {
  const s = actionVehicule(avecChenille(), { vehiculeId: 'v1', action: 'prendre-le-volant', nouveauConducteurId: 'temoin', opposeParId: 'psy' }, des({ d100: [95, 5] }));
  assert.equal(participant(s, 'psy').posteVehicule, 'conducteur');
  assert.equal(participant(s, 'temoin').posteVehicule, 'passager');
});

test('embarquer comme conducteur quand un conducteur est en place : refusé, le volant se prend (Core p. 226, MRG p. 71)', () => {
  const s = embarquerVehicule(avecChenille(), { id: 'temoin', vehiculeId: 'v1', poste: 'conducteur' });
  assert.equal(s.journal.at(-1).type, 'erreur');
  assert.equal(participant(s, 'temoin').posteVehicule, 'passager');
});

test('embarquer à un autre poste ou dans un autre véhicule libère la place précédente (p. 225-226)', () => {
  let s = avecChenille();
  s = ajouterVehicule(s, { id: 'v2', nom: 'Autre', type: 'roues', armureAvant: 4, armureCote: 4, vitesse: 'normale', taille: 'grande', equipageMin: 1, passagersMax: 2 });
  s = embarquerVehicule(s, { id: 'temoin', vehiculeId: 'v1', poste: 'equipage' });
  assert.deepEqual(veh(s, 'v1').passagersIds, []);
  assert.deepEqual(veh(s, 'v1').equipageIds, ['psy', 'temoin']);
  s = embarquerVehicule(s, { id: 'temoin', vehiculeId: 'v2', poste: 'passager' });
  assert.deepEqual(veh(s, 'v1').equipageIds, ['psy']);
  assert.deepEqual(veh(s, 'v2').passagersIds, ['temoin']);
});

// ---------------------------------------------------------------------------
// Descendre, changer de zone (Core p. 225-226)
// ---------------------------------------------------------------------------

test('un occupant qui change de zone ne reste pas à bord d\'un véhicule resté ailleurs (Core p. 225-226)', () => {
  const s = deplacerZone(avecChenille(), 'temoin', 'zone-2');
  const t = participant(s, 'temoin');
  assert.ok(!(t.vehiculeId === 'v1' && t.zoneId !== veh(s, 'v1').zoneId),
    `état incohérent : temoin en ${t.zoneId}, toujours à bord de v1 en ${veh(s, 'v1').zoneId}`);
  assert.equal(t.vehiculeId, null);
  assert.ok(!veh(s, 'v1').passagersIds.includes('temoin'), 'sa place se libère');
  // Le véhicule qui se déplace ne le ramène plus, et ses critiques ne le touchent plus.
  const loin = deplacerVehicule(s, { vehiculeId: 'v1', zoneId: 'zone-1' });
  assert.equal(participant(loin, 'temoin').zoneId, 'zone-2');
});

test('« Descendre » : l\'occupant quitte son poste et reste dans la zone du véhicule, sans test (p. 225-226)', () => {
  let s = avecChenille();
  s = descendreVehicule(s, { id: 'temoin' });
  const t = participant(s, 'temoin');
  assert.equal(t.vehiculeId, null);
  assert.equal(t.posteVehicule, null);
  assert.equal(t.zoneId, veh(s, 'v1').zoneId);
  assert.deepEqual(veh(s, 'v1').passagersIds, []);
  // Le conducteur descend : le journal rappelle qu'un passager peut prendre le volant (MRG p. 71).
  s = descendreVehicule(avecChenille(), { id: 'psy' });
  assert.match(s.journal.at(-1).texte, /Prendre le volant/);
  // Personne à bord : refus.
  assert.equal(descendreVehicule(s, { id: 'psy' }).journal.at(-1).type, 'erreur');
});

test('panneau véhicule : bouton « Descendre » avec la liste des occupants, câblé dans app.js', () => {
  const html = rendrePanneauVehicules(avecChenille());
  assert.match(html, /<select class="veh-descendre-id"><option value="psy">Pilote<\/option><option value="temoin">temoin<\/option><\/select>/);
  assert.match(html, /data-action="descendre-vehicule" data-vehiculeid="v1">Descendre/);
  assert.match(readFileSync(new URL('../../../imperium/app.js', import.meta.url), 'utf8'), /case 'descendre-vehicule'[^]*R\.descendreVehicule\(s, \{ id: fs\?\.querySelector\('\.veh-descendre-id'\)/);
});

// ---------------------------------------------------------------------------
// Hors de contrôle (Core p. 225-226, MRG p. 71) : choix de David du 23/12/2026, points 15 et 17
// ---------------------------------------------------------------------------

const deuxAuPoste = () => embarquerVehicule(avecChenille({ ...CHENILLE, equipageMin: 1 }), { id: 'temoin', vehiculeId: 'v1', poste: 'equipage' });
const hors = s => veh(s, 'v1').horsDeControle;

test('équipage sous le minimum dans un véhicule qui a bougé à son dernier tour : hors de contrôle aussitôt (Core p. 225)', () => {
  const roule = deplacerVehicule(avecChenille(), { vehiculeId: 'v1', zoneId: 'zone-2' });
  const seul = descendreVehicule(roule, { id: 'psy' });
  assert.equal(hors(seul), true);
  assert.equal(seul.journal.filter(l => /hors de contrôle/.test(l.texte) && /équipage/.test(l.texte)).length, 1);
  assert.equal(hors(descendreVehicule(avecChenille(), { id: 'psy' })), false, 'véhicule à l’arrêt : rien (« and it moved during its last turn »)');
  assert.equal(hors(descendreVehicule(roule, { id: 'temoin' })), false, 'un passager ne compte pas dans l’équipage');
  const deux = deplacerVehicule(deuxAuPoste(), { vehiculeId: 'v1', zoneId: 'zone-2' });
  assert.equal(hors(descendreVehicule(deux, { id: 'temoin' })), false, 'il reste assez d’équipage');
  assert.equal(hors(descendreVehicule(deplacerVehicule(avecChenille({ ...CHENILLE, equipageMin: 0 }), { vehiculeId: 'v1', zoneId: 'zone-2' }), { id: 'psy' })), false, 'minimum non renseigné : rien');
});

test('conducteur inconscient dans un véhicule en marche : hors de contrôle (Core p. 225)', () => {
  const roule = deplacerVehicule(avecChenille(), { vehiculeId: 'v1', zoneId: 'zone-2' });
  assert.equal(hors(appliquerEtat(roule, { id: 'psy', etat: 'inconscient' })), true);
});

test('changer de poste ou prendre le volant ne met pas hors de contrôle quand l’équipage suffit (Core p. 225)', () => {
  const roule = deplacerVehicule(avecChenille(), { vehiculeId: 'v1', zoneId: 'zone-2' });
  const change = embarquerVehicule(roule, { id: 'psy', vehiculeId: 'v1', poste: 'equipage' });
  assert.equal(hors(change), false);
  assert.equal(change.journal.some(l => /hors de contrôle/.test(l.texte)), false);
  const pris = actionVehicule(roule, { vehiculeId: 'v1', action: 'prendre-le-volant', nouveauConducteurId: 'temoin', opposeParId: 'psy' }, des({ d100: [2, 95] }));
  assert.equal(participant(pris, 'temoin').posteVehicule, 'conducteur');
  assert.equal(hors(pris), false);
  assert.equal(hors(embarquerVehicule(roule, { id: 'psy', vehiculeId: 'v1', poste: 'passager' })), true, 'le conducteur passe passager : plus d’équipage');
});

test('« dernier tour » : un véhicule resté sur place au tour suivant n’est plus en marche (Core p. 225)', () => {
  let s = R.commencerRound(deplacerVehicule(avecChenille(), { vehiculeId: 'v1', zoneId: 'zone-2' }), { des: des() });
  const auTourDe = id => { let n = 0; while (R.acteurCourant(s)?.id !== id && n++ < 6) s = R.passerTour(s, des()); assert.equal(R.acteurCourant(s)?.id, id); };
  auTourDe('psy');
  assert.equal(hors(descendreVehicule(s, { id: 'psy' })), true, 'pendant son tour : il a bougé au dernier');
  auTourDe('temoin');
  auTourDe('psy');
  assert.equal(hors(descendreVehicule(s, { id: 'psy' })), false, 'un tour entier sans bouger');
});

test('hors de contrôle jusqu’à la reprise en main : bouton « Repris en main », ou « Prendre le volant » réussi (Core p. 226, MRG p. 71)', () => {
  const perdu = descendreVehicule(deplacerVehicule(avecChenille(), { vehiculeId: 'v1', zoneId: 'zone-2' }), { id: 'psy' });
  const repris = R.reprendreControleVehicule(perdu, { vehiculeId: 'v1' });
  assert.equal(hors(repris), false);
  assert.match(repris.journal.at(-1).texte, /repris en main/);
  assert.equal(R.reprendreControleVehicule(repris, { vehiculeId: 'v1' }).journal.at(-1).type, 'erreur');
  const volant = actionVehicule(perdu, { vehiculeId: 'v1', action: 'prendre-le-volant', nouveauConducteurId: 'temoin' }, des({ d100: [2] }));
  assert.equal(hors(volant), false);
  assert.match(rendrePanneauVehicules(perdu), /data-action="reprendre-controle-vehicule" data-vehiculeid="v1">Repris en main/);
  assert.doesNotMatch(rendrePanneauVehicules(repris), /reprendre-controle-vehicule/);
  assert.match(readFileSync(new URL('../../../imperium/app.js', import.meta.url), 'utf8'), /case 'reprendre-controle-vehicule'[^]*R\.reprendreControleVehicule/);
});

// ---------------------------------------------------------------------------
// Montures (Core p. 203)
// ---------------------------------------------------------------------------

function avecChevaux() {
  return composerRencontre(reserve([['chevalA', { taille: 'grande' }], ['chevalB', { taille: 'grande' }]]), ['psy', 'chevalA', 'chevalB'], { zones: ZONES2 });
}

test('monter sur une seconde monture libère la première (Core p. 203)', () => {
  let s = monterSurCreature(avecChevaux(), { id: 'psy', montureId: 'chevalA' });
  s = monterSurCreature(s, { id: 'psy', montureId: 'chevalB' });
  const a = participant(s, 'chevalA');
  assert.ok(!(a.monteePar === 'psy' && participant(s, 'psy').montureId !== 'chevalA'),
    'chevalA se croit encore monté par psy, qui est sur chevalB');
});

test('rencontre ancienne : une monture quittée sans être libérée n\'entraîne plus son ancien cavalier (Core p. 203)', () => {
  let s = monterSurCreature(avecChevaux(), { id: 'psy', montureId: 'chevalB' });
  s = { ...s, participants: s.participants.map(p => (p.id === 'chevalA' ? { ...p, monteePar: 'psy' } : p)) };
  // chevalA déplacé : psy, sur chevalB, ne le suit pas.
  const d = deplacerZone(s, 'chevalA', 'zone-2', des({ d100: [90] }));
  assert.equal(participant(d, 'psy').zoneId, 'zone-1');
  assert.equal(participant(d, 'psy').montureId, 'chevalB');
  // chevalA mis à terre : psy ne teste pas sa chute depuis chevalB.
  const t = appliquerEtat(s, { id: 'chevalA', etat: 'a-terre' }, des({ d100: [90] }));
  assert.equal(participant(t, 'psy').montureId, 'chevalB');
  assert.ok(!participant(t, 'psy').etats.some(e => e.id === 'a-terre'));
});

test('monture déplacée par le sélecteur de zone (sans dés, app.js) : le cavalier ne reste pas en selle dans l\'ancienne zone (Core p. 203)', () => {
  let s = composerRencontre(reserve([['chevalA', { taille: 'grande' }]]), ['psy', 'chevalA'], { zones: ZONES2 });
  s = monterSurCreature(s, { id: 'psy', montureId: 'chevalA' });
  s = deplacerZone(s, 'chevalA', 'zone-2'); // appel d'app.js, sans fournisseur de dés
  const p = participant(s, 'psy');
  assert.ok(p.montureId === null || p.zoneId === 'zone-2',
    `psy reste en ${p.zoneId}, toujours monté sur chevalA partie en zone-2`);
  assert.equal(p.zoneId, 'zone-2', 'mouvement dirigé : le cavalier suit en selle');
  assert.equal(p.montureId, 'chevalA');
  assert.ok(!p.etats.some(e => e.id === 'a-terre'), 'aucun test de chute sans dés');
});

// ---------------------------------------------------------------------------
// Données et réparation (MRG p. 71, 78, 84 ; PL p. 103)
// ---------------------------------------------------------------------------

test('Goliath, Open (Passengers) : un membre d\'équipage touché ajoute l\'armure du véhicule (MRG p. 84)', () => {
  let s = composerRencontre(reserve(), ['psy'], { zones: ZONES2 });
  s = ajouterVehicule(s, instancierVehicule(s, 'goliath-truck', 'zone-1'));
  const id = s.vehicules[0].id;
  s = embarquerVehicule(s, { id: 'psy', vehiculeId: id, poste: 'conducteur' });
  // Critique hors attaque : Robuste 2x1d10 (2, 2) + 6 = 8 -> équipage touché ; victime psy (équipage) ;
  // 1d10 = 8 dégâts contre armure 0 + armure du véhicule 12 -> 0 blessure.
  s = critiqueVehicule(s, { vehiculeId: id, bonus: 6, face: 'avant' }, des({ files: { '1d10': [2, 2, 8, 6] } }));
  assert.equal(participant(s, 'psy').blessures, 0);
});

test('Goliath, Open (Passengers) : un passager touché n\'ajoute pas l\'armure du véhicule (MRG p. 84)', () => {
  let s = composerRencontre(reserve(), ['temoin'], { zones: ZONES2 });
  s = ajouterVehicule(s, instancierVehicule(s, 'goliath-truck', 'zone-1'));
  const id = s.vehicules[0].id;
  s = embarquerVehicule(s, { id: 'temoin', vehiculeId: id, poste: 'passager' });
  s = critiqueVehicule(s, { vehiculeId: id, bonus: 6, face: 'avant' }, des({ files: { '1d10': [2, 2, 8, 6] } }));
  assert.equal(participant(s, 'temoin').blessures, 8);
});

test('réparation en combat : la vitesse ne dépasse pas la vitesse d\'origine (PL p. 103, MRG p. 71)', () => {
  let s = composerRencontre(reserve(), ['psy', 'temoin'], { zones: ZONES2 });
  s = ajouterVehicule(s, instancierVehicule(s, 'goliath-truck', 'zone-1')); // vitesse d'origine : normale
  const id = s.vehicules[0].id;
  s = embarquerVehicule(s, { id: 'temoin', vehiculeId: id, poste: 'conducteur' });
  s = embarquerVehicule(s, { id: 'psy', vehiculeId: id, poste: 'passager' });
  // Tech 60 - 30 = 30, jet 5 : succès.
  const intact = reparerVehicule(s, { vehiculeId: id, technicienId: 'psy', choix: ['vitesse'] }, des({ d100: [5] }));
  assert.equal(veh(intact, id).vitesse, 'normale');
  // Ralenti à « lente » : la réparation rend un cran, jusqu'à « normale ».
  const lent = { ...s, vehicules: s.vehicules.map(v => ({ ...v, vitesse: 'lente' })) };
  assert.equal(veh(reparerVehicule(lent, { vehiculeId: id, technicienId: 'psy', choix: ['vitesse'] }, des({ d100: [5] })), id).vitesse, 'normale');
});

test('réparation en combat d\'un véhicule ajouté avant la vitesse d\'origine : champ lu vide, rien n\'est réécrit (PL p. 103)', () => {
  let s = avecChenille();
  s = { ...s, vehicules: s.vehicules.map(({ vitesseMax, ...v }) => v) }; // rencontre enregistrée sans le champ
  const r = reparerVehicule(s, { vehiculeId: 'v1', technicienId: 'temoin', choix: ['vitesse'] }, des({ d100: [1] }));
  assert.equal(veh(r, 'v1').vitesse, 'rapide', 'vitesse d\'origine inconnue : seul le plafond « véloce » s\'applique');
  assert.equal('vitesseMax' in veh(r, 'v1'), false, 'le champ absent n\'est pas inventé');
});

test('Armoured Tracks déjà consommé : une attaque qui ne pénètre pas ne le réarme pas (MRG p. 78)', () => {
  let s = composerRencontre(reserve(), ['psy'], { zones: ZONES2 });
  s = ajouterVehicule(s, instancierVehicule(s, 'chimera', 'zone-1')); // 14/8, rapide, Rugged, Armoured Tracks
  const id = s.vehicules[0].id;
  s = embarquerVehicule(s, { id: 'psy', vehiculeId: id, poste: 'conducteur' });
  // 1er Engine/Wheels Hit (2x1d10 = 1, 1 ; +13 = 14) : ignoré par Armoured Tracks.
  s = critiqueVehicule(s, { vehiculeId: id, bonus: 13 }, des({ files: { '1d10': [1, 1] } }));
  assert.equal(veh(s, id).vitesse, 'rapide', 'prérequis : 1er Engine/Wheels Hit ignoré');
  // Tir de 3 dégâts contre armure 14 : aucun effet sur le véhicule.
  s = attaquerVehicule(s, { vehiculeId: id, degats: 3, face: 'avant' }, des());
  // 2e Engine/Wheels Hit : il s'applique (contrôle Pilotage 50 - 10, jet 10 : réussi).
  s = critiqueVehicule(s, { vehiculeId: id, bonus: 13 }, des({ files: { '1d10': [1, 1] } }));
  assert.equal(veh(s, id).vitesse, 'normale');
});

test('malus -10 au contrôle d\'un aéronef touché au moteur : gardé après une action sans effet (MRG p. 72)', () => {
  let s = composerRencontre(reserve(), ['psy'], { zones: ZONES2 });
  s = ajouterVehicule(s, { id: 'av', nom: 'Avion', type: 'aeronef', armureAvant: 5, armureCote: 5, vitesse: 'rapide', taille: 'grande', equipageMin: 1, passagersMax: 2 });
  s = ajouterVehicule(s, { id: 'av2', nom: 'Autre', type: 'aeronef', armureAvant: 5, armureCote: 5, vitesse: 'rapide', taille: 'grande', equipageMin: 1, passagersMax: 2 });
  s = embarquerVehicule(s, { id: 'psy', vehiculeId: 'av', poste: 'conducteur' });
  s = { ...s, vehicules: s.vehicules.map(v => (v.id === 'av' ? { ...v, malusControle: -10 } : v)) };
  s = attaquerVehicule(s, { vehiculeId: 'av', degats: 2, face: 'avant' }, des());
  assert.equal(veh(s, 'av').malusControle, -10, 'attaque sans pénétration');
  s = actionVehicule(s, { vehiculeId: 'av', action: 'se-rapprocher', cibleVehiculeId: 'av2' }, des({ d100: [99] }));
  assert.equal(veh(s, 'av').malusControle, -10, '« Se rapprocher » raté');
  s = actionVehicule(s, { vehiculeId: 'av', action: 'faufiler-vehicule' }, des({ d100: [99] }));
  assert.equal(veh(s, 'av').malusControle, -10, '« Se faufiler » raté');
});

// ---------------------------------------------------------------------------
// Sauter sur un véhicule (MRG p. 70)
// ---------------------------------------------------------------------------

test('« Sauter sur un véhicule » réussi : le sauteur quitte la liste des passagers de son véhicule d\'origine (MRG p. 70)', () => {
  let s = composerRencontre(reserve(), ['psy', 'temoin'], { zones: ZONES2 });
  s = ajouterVehicule(s, { ...CHENILLE });
  s = ajouterVehicule(s, { id: 'v2', nom: 'Origine', type: 'roues', armureAvant: 4, armureCote: 4, vitesse: 'normale', taille: 'grande', equipageMin: 1, passagersMax: 1 });
  s = embarquerVehicule(s, { id: 'psy', vehiculeId: 'v1', poste: 'conducteur' });
  s = embarquerVehicule(s, { id: 'temoin', vehiculeId: 'v2', poste: 'passager' });
  s = actionVehicule(s, { vehiculeId: 'v2', action: 'sauter-sur-vehicule', personnageId: 'temoin', cibleVehiculeId: 'v1' }, des({ d100: [5] }));
  assert.equal(participant(s, 'temoin').vehiculeId, 'v1', 'prérequis : le saut réussit');
  assert.ok(!veh(s, 'v2').passagersIds.includes('temoin'), 'la place passager de v2 reste occupée par temoin');
  assert.ok(veh(s, 'v1').passagersIds.includes('temoin'));
});

function cibleePleine() {
  let s = composerRencontre(reserve([['x', {}]]), ['psy', 'temoin', 'x'], { zones: ZONES2 });
  s = ajouterVehicule(s, { ...CHENILLE, passagersMax: 1 });
  s = ajouterVehicule(s, { id: 'v2', nom: 'Origine', type: 'roues', armureAvant: 4, armureCote: 4, vitesse: 'normale', taille: 'grande', equipageMin: 1, passagersMax: 2 });
  s = embarquerVehicule(s, { id: 'psy', vehiculeId: 'v1', poste: 'conducteur' });
  s = embarquerVehicule(s, { id: 'x', vehiculeId: 'v1', poste: 'passager' });
  return embarquerVehicule(s, { id: 'temoin', vehiculeId: 'v2', poste: 'passager' });
}

test('« Sauter sur un véhicule », cible pleine, poussée réussie : l\'occupant poussé quitte le véhicule (MRG p. 70)', () => {
  // Saut (F 30 - 10) jet 5 : succès ; poussée Athlétisme (F 30) jet 5 contre Réflexes (Ag 40) jet 95 : poussée réussie.
  const s = actionVehicule(cibleePleine(), { vehiculeId: 'v2', action: 'sauter-sur-vehicule', personnageId: 'temoin', cibleVehiculeId: 'v1', occupantCible: 'x' }, des({ d100: [5, 5, 95] }));
  assert.notEqual(participant(s, 'x').vehiculeId, 'v1', 'x a été poussé hors du véhicule');
  assert.deepEqual(veh(s, 'v1').passagersIds, ['temoin'], 'le sauteur prend la place libérée');
  // Le panneau permet de désigner l'occupant à pousser (zone de dés « occupantcible »).
  assert.match(rendrePanneauVehicules(cibleePleine()), /class="veh-mrg-occupant"[^]*value="x"/);
  assert.match(readFileSync(new URL('../../../imperium/app.js', import.meta.url), 'utf8'), /'veh-mrg-occupant': \['action', 'occupantcible'\]/);
});

test('« Sauter sur un véhicule » : pousser dehors le conducteur fait du sauteur le nouveau conducteur (MRG p. 70)', () => {
  const s = actionVehicule(cibleePleine(), { vehiculeId: 'v2', action: 'sauter-sur-vehicule', personnageId: 'temoin', cibleVehiculeId: 'v1', occupantCible: 'psy' }, des({ d100: [5, 5, 95] }));
  assert.equal(participant(s, 'psy').vehiculeId, null);
  assert.equal(participant(s, 'temoin').posteVehicule, 'conducteur');
  assert.deepEqual(veh(s, 'v1').equipageIds, ['temoin']);
});

test('« Sauter sur un véhicule », cible pleine, poussée ratée : accroché au flanc, sans place à bord (MRG p. 70)', () => {
  const s = actionVehicule(cibleePleine(), { vehiculeId: 'v2', action: 'sauter-sur-vehicule', personnageId: 'temoin', cibleVehiculeId: 'v1', occupantCible: 'x' }, des({ d100: [5, 95, 5] }));
  assert.equal(participant(s, 'x').vehiculeId, 'v1');
  assert.equal(participant(s, 'temoin').vehiculeId, null, 'accroché au flanc : ni passager de v1, ni à bord de v2');
  assert.ok(!veh(s, 'v2').passagersIds.includes('temoin'));
  assert.match(s.journal.at(-1).texte, /s'accroche au flanc/);
});

// ---------------------------------------------------------------------------
// Annulation : chaque action corrigée s'annule entièrement
// ---------------------------------------------------------------------------

test('Annuler un éperonnage qui détruit la cible rend l\'état d\'avant, occupants compris', async t => {
  const seance = await seanceAvec(t, avecBelier());
  annulerEntierement(seance, 'eperonner', r => eperonnerVehicule(r, { vehiculeId: 'belier', cibleVehiculeId: 'cible', faceCible: 'avant' }, des({ d100: [1, 90] })));
  assert.equal(participant(seance.etat.rencontre, 'temoin').blessures, 0);
});

test('Annuler « Prendre le volant » rend le volant à l\'ancien conducteur', async t => {
  const seance = await seanceAvec(t, avecChenille());
  annulerEntierement(seance, 'action-vehicule', r => actionVehicule(r, { vehiculeId: 'v1', action: 'prendre-le-volant', nouveauConducteurId: 'temoin', opposeParId: 'psy' }, des({ d100: [5, 95] })));
  assert.equal(participant(seance.etat.rencontre, 'psy').posteVehicule, 'conducteur');
});

test('Annuler un changement de zone ou une descente remet l\'occupant à bord', async t => {
  const seance = await seanceAvec(t, avecChenille());
  annulerEntierement(seance, 'deplacer-zone', r => deplacerZone(r, 'temoin', 'zone-2'));
  annulerEntierement(seance, 'descendre-vehicule', r => descendreVehicule(r, { id: 'temoin' }));
  assert.equal(participant(seance.etat.rencontre, 'temoin').vehiculeId, 'v1');
  assert.ok(veh(seance.etat.rencontre, 'v1').passagersIds.includes('temoin'));
});
