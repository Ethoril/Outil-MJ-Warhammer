// Lot I30b : sous-vue Véhicules, montures, familiers (imperium/ui-vehicules-montures.js) —
// rendu pur en chaîne HTML (contrat POINT-8) : 35 véhicules du catalogue instanciés à id
// unique, 8 actions MRG et 4 tables critiques sondées, Monter/Descendre filtrés par `peutMonter`
// (monture liée comprise), panneau Familiers Inquisition distinct des Tech-thralls. Chaque
// requête de REQUETES_ZONES est sondée par sondeAction : champs présents, libellés français.
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { sondeAction } from '../../../imperium/saisie-des.js';
import {
  composerRencontre, commencerRound, participant,
  ajouterVehicule, embarquerVehicule, monterSurCreature, descendreDeMonture,
  actionsVehiculeConnues, donneesVehiculeR4
} from '../../../imperium/rencontre.js';
import { reserveDeDepart } from '../../../imperium/donnees-depart.js';
import { ajouterProfil } from '../../../imperium/profils.js';
import { VEHICULES_CATALOGUE } from '../../../imperium/donnees/catalogue.js';
import { peutMonter, TABLES_CRITIQUES_VEHICULE } from '../../../imperium/vehicules.js';
import {
  REQUETES_ZONES, rendrePanneauMonture, rendrePanneauVehicules,
  trouverVehiculeCatalogue, prochainIdVehicule, instancierVehicule
} from '../../../imperium/ui-vehicules-montures.js';

/** Applique fn à l'état sans jamais le mutter : vérifie la pureté à chaque action. */
function pur(s, fn) {
  const snapshot = JSON.stringify(s);
  const r = fn(s);
  assert.equal(JSON.stringify(s), snapshot, 'l’état passé en paramètre ne doit pas être muté');
  return r;
}

const CARAC_BASE = { CC: 40, CT: 50, F: 30, E: 40, Ag: 60, Int: 40, Per: 60, FM: 51, Soc: 40 };

function profilBase(id, extra = {}) {
  return {
    id, nom: id, kind: 'PNJ', role: 'troupe', camp: 'ennemi',
    taille: 'moyenne', vitesse: 'normale',
    carac: { ...CARAC_BASE }, competences: {},
    armure: 0, armes: [], resolution: 3, destinMax: 3,
    source: 'profil de test I30b', ...extra
  };
}

const ZONES2 = [{ id: 'zone-1', nom: 'Zone 1', traits: [] }, { id: 'zone-2', nom: 'Zone 2', traits: [] }];

/**
 * Rencontre de test : pilote (PJ, Ag 60 -> acteur courant, Pilotage + Tech (Automates)),
 * passager, ennemi, une monture grande, une créature petite (non éligible), un Disque lié
 * (IGG p. 173), un Tech-thrall, un familier Inquisition ; trois véhicules en zone-1.
 */
function rencontreBase() {
  let reserve = reserveDeDepart();
  reserve = ajouterProfil(reserve, profilBase('pilote', {
    kind: 'PJ', camp: 'pj', carac: { ...CARAC_BASE, Ag: 60 },
    competences: { Pilotage: 50, 'Tech (Automates)': 40, 'Tech (Ingénierie)': 40 }
  }));
  reserve = ajouterProfil(reserve, profilBase('passager', { kind: 'PJ', camp: 'pj', carac: { ...CARAC_BASE, Ag: 40 } }));
  reserve = ajouterProfil(reserve, profilBase('ennemi', { carac: { ...CARAC_BASE, Ag: 30 } }));
  reserve = ajouterProfil(reserve, profilBase('monture', { taille: 'grande', vitesse: 'rapide', carac: { ...CARAC_BASE, Ag: 25 } }));
  reserve = ajouterProfil(reserve, profilBase('petite', { taille: 'petite', carac: { ...CARAC_BASE, Ag: 24 } }));
  reserve = ajouterProfil(reserve, profilBase('disque', { taille: 'moyenne', carac: { ...CARAC_BASE, Ag: 23 } }));
  reserve = ajouterProfil(reserve, profilBase('thrall', { taille: 'grande', carac: { ...CARAC_BASE, Ag: 22 } }));
  reserve = ajouterProfil(reserve, profilBase('fam', { carac: { ...CARAC_BASE, Ag: 21 } }));
  reserve = ajouterProfil(reserve, profilBase('mecano', { carac: { ...CARAC_BASE, Ag: 20 }, competences: { Pilotage: 45 } }));
  let s = composerRencontre(reserve, ['pilote', 'passager', 'ennemi', 'monture', 'petite', 'disque', 'thrall', 'fam', 'mecano'], { zones: ZONES2 });
  // champs étendus du profil (monture liée IGG p. 173, Tech-thrall PL p. 116-120, familier IPG p. 101)
  const etendus = { disque: { montureLiee: true }, thrall: { techThrall: true }, fam: { modeFamilier: 'familier-inquisition', categorieFamilier: 'familier' } };
  s = { ...s, participants: s.participants.map(p => etendus[p.id] ? { ...p, ...etendus[p.id] } : p) };
  s = commencerRound(s);
  assert.equal(s.ordre[0], 'pilote');
  // trois véhicules du catalogue, instances à id unique, en zone-1 (p. 225-226)
  s = pur(s, st => ajouterVehicule(st, instancierVehicule(st, 'cargo-hauler', 'zone-1')));
  s = pur(s, st => ajouterVehicule(st, instancierVehicule(st, 'chimera', 'zone-1')));
  s = pur(s, st => ajouterVehicule(st, instancierVehicule(st, 'archaeopter', 'zone-1')));
  assert.deepEqual(s.vehicules.map(v => v.id), ['cargo-hauler-1', 'chimera-1', 'archaeopter-1']);
  // embarquement : pilote conducteur et passager passager du porteur, ennemi conducteur de l'aéronef (p. 225-226)
  s = pur(s, st => embarquerVehicule(st, { id: 'pilote', vehiculeId: 'cargo-hauler-1', poste: 'conducteur' }));
  s = pur(s, st => embarquerVehicule(st, { id: 'passager', vehiculeId: 'cargo-hauler-1', poste: 'passager' }));
  s = pur(s, st => embarquerVehicule(st, { id: 'ennemi', vehiculeId: 'archaeopter-1', poste: 'conducteur' }));
  s = pur(s, st => embarquerVehicule(st, { id: 'mecano', vehiculeId: 'chimera-1', poste: 'conducteur' }));
  return s;
}

/** Exige un libellé français explicite (non vide, distinct de l'expression du dé) par champ sondé. */
function exigeLibelles(champs) {
  for (const c of champs) {
    assert.ok(c.libelle && c.libelle.trim().length > 0, `libellé vide pour la clé ${c.cle}`);
    const suffixe = ` (${c.des})`;
    assert.ok(c.libelle.endsWith(suffixe), `libellé sans expression : ${c.libelle}`);
    const sansExpr = c.libelle.slice(0, c.libelle.length - suffixe.length);
    const detail = sansExpr.includes(' — ') ? sansExpr.split(' — ').pop() : sansExpr;
    assert.notEqual(detail, c.des, `libellé brut pour la clé ${c.cle} : ${c.libelle}`);
    assert.ok(!/^[a-z0-9+-]+d\d+$/i.test(detail), `libellé retombe sur le dé : ${c.libelle}`);
  }
}

/** Sonde une requête produite par REQUETES_ZONES : champs présents et libellés français non vides. */
function sonder(s, type, dataset) {
  const requete = REQUETES_ZONES[type](dataset, s);
  assert.ok(requete && typeof requete.action === 'string', `requête produite pour la zone ${type}`);
  const plan = sondeAction(s, requete);
  assert.equal(plan.erreur, undefined, `sondeAction sans erreur pour ${type} : ${plan.erreur}`);
  assert.ok(plan.champs.length >= 1, `au moins un champ de dé sondé pour ${type}`);
  exigeLibelles(plan.champs);
  return { requete, plan };
}

// ---------------------------------------------------------------------------
// Catalogue, instances à id unique, 8 actions MRG, 4 tables critiques
// ---------------------------------------------------------------------------

test('catalogue : 35 véhicules, instance à id unique <id>-<n>, ajout sans règle (p. 225-226)', () => {
  assert.equal(VEHICULES_CATALOGUE.length, 35, 'les 35 véhicules du catalogue (Core + Mechanicus + Macharian R3)');
  const s = rencontreBase();
  // prochain id libre : cargo-hauler-1 est pris -> cargo-hauler-2 (sans règle, juste un id unique)
  assert.equal(prochainIdVehicule(s, 'cargo-hauler'), 'cargo-hauler-2');
  const instance = instancierVehicule(s, 'cargo-hauler', 'zone-2');
  assert.equal(instance.id, 'cargo-hauler-2');
  assert.equal(instance.zoneId, 'zone-2');
  assert.equal(instance.nom, trouverVehiculeCatalogue('cargo-hauler').nom, 'l’objet du catalogue est transmis tel quel');
  // ajouterVehicule refuse un id en double (p. 225-226) : la rencontre reste inchangée
  const r = pur(s, st => ajouterVehicule(st, { ...trouverVehiculeCatalogue('cargo-hauler'), id: 'cargo-hauler-1', zoneId: 'zone-1' }));
  assert.equal(r.vehicules.length, 3);
  assert.ok(r.journal[r.journal.length - 1].texte.includes('déjà présent'));
  // après ajout de l'instance, l'id suivant est incrémenté
  const s2 = pur(s, st => ajouterVehicule(st, instancierVehicule(st, 'cargo-hauler', 'zone-2')));
  assert.equal(prochainIdVehicule(s2, 'cargo-hauler'), 'cargo-hauler-3');
  assert.equal(trouverVehiculeCatalogue('inconnu'), null);
});

test('moteur R4 lu par la sous-vue : 8 actions MRG (p. 69-71) et 4 tables critiques (p. 227, 72-73)', () => {
  const actions = actionsVehiculeConnues();
  assert.equal(actions.length, 8);
  assert.deepEqual(actions.map(a => a.id), [
    'abattre-aeronef', 'ecraser-vehicule', 'atterrissage-urgence', 'se-rapprocher',
    'sauter-sur-vehicule', 'prendre-le-volant', 'faufiler-vehicule', 'utiliser-arme-vehicule'
  ]);
  for (const type of ['roues', 'chenilles', 'marcheur', 'aeronef']) assert.ok(TABLES_CRITIQUES_VEHICULE[type], `table ${type}`);
  const donnees = donneesVehiculeR4();
  assert.ok(Object.keys(donnees.traits).length > 0 && donnees.quirks.quirks.length + donnees.quirks.deficiencies.length > 0, 'traits et quirks MRG p. 120');
});

// ---------------------------------------------------------------------------
// REQUETES_ZONES : chaque requête produite est sondée par sondeAction (champs non vides, français)
// ---------------------------------------------------------------------------

test('REQUETES_ZONES véhicules de base sondées : attaque (Avant/Côté), manœuvre évasive, éperonner, réparer, critique (p. 226-227, PL p. 103)', () => {
  const s = rencontreBase();
  const rAtt = sonder(s, 'attaque-vehicule', { vehiculeid: 'chimera-1', degats: '20', face: 'avant', type: 'distance' });
  assert.equal(rAtt.requete.action, 'attaquerVehicule');
  assert.deepEqual(rAtt.requete.params, { vehiculeId: 'chimera-1', degats: 20, face: 'avant', type: 'distance', armeId: undefined });
  assert.ok(rAtt.plan.champs.some(c => c.des === 'd100' || /1d10/.test(c.des)), 'le critique 1d10 est sondé (dégâts > armure, p. 226)');
  const rCote = sonder(s, 'attaque-vehicule', { vehiculeid: 'chimera-1', degats: '12', face: 'cote', type: 'melee' });
  assert.equal(rCote.requete.params.face, 'cote', 'face Côté (p. 225)');
  assert.equal(rCote.requete.params.type, undefined, 'mêlée : pas de manœuvre évasive (p. 226-227)');
  const rEv = sonder(s, 'manoeuvre-evasive', { vehiculeid: 'cargo-hauler-1' });
  assert.deepEqual(rEv.requete, { action: 'manoeuvreEvasiveVehicule', params: { vehiculeId: 'cargo-hauler-1' } });
  const rEp = sonder(s, 'eperonner', { vehiculeid: 'chimera-1', cibleid: 'monture', ciblevehiculeid: '', facecible: 'avant', defensemode: 'esquive' });
  assert.equal(rEp.requete.action, 'eperonnerVehicule');
  assert.equal(rEp.requete.params.cibleId, 'monture');
  assert.equal(rEp.requete.params.cibleVehiculeId, undefined, 'champ vide = non transmis');
  assert.ok(rEp.plan.champs.length >= 2, 'test opposé Pilotage/Esquive sondé (p. 227)');
  const rRep = sonder(s, 'reparer-vehicule', { vehiculeid: 'cargo-hauler-1', technicienid: 'passager', choix: 'bossele,arme' });
  assert.equal(rRep.requete.action, 'reparerVehicule');
  assert.deepEqual(rRep.requete.params.choix, ['bossele', 'arme'], 'jusqu’à 2 réparations (PL p. 103)');
  const rCrit = sonder(s, 'critique-vehicule', { vehiculeid: 'cargo-hauler-1', bonus: '2', face: 'cote' });
  assert.equal(rCrit.requete.action, 'critiqueVehicule');
  assert.equal(rCrit.requete.params.bonus, 2);
  assert.ok(rCrit.plan.champs.some(c => c.des === '1d10'), 'le jet de la table 1d10 est sondé (p. 227, MRG p. 72-73)');
});

test('REQUETES_ZONES « action-vehicule » : les 8 actions MRG sondées (p. 69-71)', () => {
  const s = rencontreBase();
  const cas = [
    ['abattre-aeronef', { vehiculeid: 'cargo-hauler-1', action: 'abattre-aeronef', attaquantid: 'pilote', ciblevehiculeid: 'archaeopter-1', ausol: '0' }],
    ['ecraser-vehicule', { vehiculeid: 'chimera-1', action: 'ecraser-vehicule', cibleid: 'monture', facecible: 'avant' }],
    ['atterrissage-urgence', { vehiculeid: 'archaeopter-1', action: 'atterrissage-urgence', ausol: '1' }],
    ['se-rapprocher', { vehiculeid: 'cargo-hauler-1', action: 'se-rapprocher', ciblevehiculeid: 'chimera-1' }],
    ['sauter-sur-vehicule', { vehiculeid: 'cargo-hauler-1', action: 'sauter-sur-vehicule', personnageid: 'monture', ciblevehiculeid: 'chimera-1', conducteur: '0' }],
    ['prendre-le-volant', { vehiculeid: 'cargo-hauler-1', action: 'prendre-le-volant', nouveauconducteurid: 'passager', opposeparid: 'pilote' }],
    ['faufiler-vehicule', { vehiculeid: 'cargo-hauler-1', action: 'faufiler-vehicule', difficulte: 'difficile' }],
    ['utiliser-arme-vehicule', { vehiculeid: 'cargo-hauler-1', action: 'utiliser-arme-vehicule', tireurid: 'passager', armeid: 'cargo-hauler-mitrailleuse-lourde' }]
  ];
  for (const [action, dataset] of cas) {
    const { requete } = sonder(s, 'action-vehicule', dataset);
    assert.equal(requete.action, 'actionVehicule');
    assert.equal(requete.params.action, action);
    assert.equal(requete.params.vehiculeId, dataset.vehiculeid);
  }
  // auSol / conducteur : cases à cocher transmises en booléen (p. 69-70)
  const rSol = REQUETES_ZONES['action-vehicule']({ vehiculeid: 'archaeopter-1', action: 'atterrissage-urgence', ausol: '1', conducteur: 'true' }, s);
  assert.equal(rSol.params.auSol, true);
  assert.equal(rSol.params.conducteur, true);
});

test('REQUETES_ZONES éjection, instinct Tech-thrall, entretien familier sondées (p. 226, MRG p. 84, PL p. 113, IPG p. 101)', () => {
  const s = rencontreBase();
  const rEj = sonder(s, 'ejection', { occupantid: 'passager', degatsejection: '1d10', difficulte: 'intermediaire' });
  assert.equal(rEj.requete.action, 'testEjectionHorsDeControle');
  assert.deepEqual(rEj.requete.params, { occupantId: 'passager', degatsEjection: '1d10', difficulte: 'intermediaire' });
  const rIns = sonder(s, 'instinct-tech-thrall', { technicienid: 'pilote', techthrallid: 'thrall', type: 'combat', nouvelinstinct: 'distance' });
  assert.equal(rIns.requete.action, 'changerInstinctTechThrall');
  assert.deepEqual(rIns.requete.params, { technicienId: 'pilote', techThrallId: 'thrall', type: 'combat', nouvelInstinct: 'distance' });
  const rEnt = sonder(s, 'entretien-familier', { familierid: 'fam', echecsconsecutifs: '1' });
  assert.equal(rEnt.requete.action, 'verifierEntretienImpayeFamilier');
  assert.deepEqual(rEnt.requete.params, { familierId: 'fam', echecsConsecutifs: 1 });
});

// ---------------------------------------------------------------------------
// Montures : peutMonter (monture liée comprise, IGG p. 173), Monter / Descendre sans dé (p. 203)
// ---------------------------------------------------------------------------

test('peutMonter filtre les candidates : taille +1 (p. 203), monture liée de même taille acceptée (IGG p. 173)', () => {
  const s = rencontreBase();
  const pilote = participant(s, 'pilote');
  assert.equal(peutMonter(pilote, participant(s, 'monture')).ok, true, 'grande monture pour cavalier moyen');
  assert.equal(peutMonter(pilote, participant(s, 'petite')).ok, false, 'petite créature refusée (p. 203)');
  assert.equal(peutMonter(pilote, participant(s, 'disque')).ok, true, 'Disque lié : cavalier de même taille accepté (IGG p. 173)');
  const monte = pur(s, st => monterSurCreature(st, { id: 'pilote', montureId: 'monture', sanglage: true }));
  assert.equal(participant(monte, 'pilote').montureId, 'monture');
  assert.equal(participant(monte, 'pilote').sanglage, true, 'case Sanglé transmise (p. 203)');
  assert.equal(participant(monte, 'monture').monteePar, 'pilote');
  assert.equal(peutMonter(pilote, participant(monte, 'monture')).ok, false, 'monture déjà montée refusée (p. 203)');
  const descendu = pur(monte, st => descendreDeMonture(st, { id: 'pilote' }));
  assert.equal(participant(descendu, 'pilote').montureId, null);
  assert.equal(participant(descendu, 'monture').monteePar, null);
});

// ---------------------------------------------------------------------------
// Rendu des panneaux : chaînes HTML pures, zones vides, boutons, 35 véhicules, 8 actions, 4 tables
// ---------------------------------------------------------------------------

test('rendrePanneauMonture : sélecteur filtré par peutMonter, Sanglé, Monter/Descendre, panneaux Tech-thrall et Familier Inquisition distincts', () => {
  const s = rencontreBase();
  const html = rendrePanneauMonture(s);
  assert.equal(typeof html, 'string');
  // candidates : monture (grande) et disque (lié), PAS la créature petite
  const select = html.match(/<select id="monture-candidate">[\s\S]*?<\/select>/)[0];
  assert.match(select, /<option value="monture"/);
  assert.match(select, /<option value="disque"/);
  assert.doesNotMatch(select, /<option value="petite"/);
  assert.match(html, /id="monture-sanglage"/);
  assert.match(html, /Sanglé/);
  assert.match(html, /<button type="button" data-action="monter" data-id="pilote" data-monture-id="monture">Monter<\/button>/);
  assert.match(html, /<button type="button" data-action="descendre" data-id="pilote" disabled>Descendre<\/button>/, 'pas monté -> Descendre désactivé (p. 203)');
  // panneau Tech-thrall (PL p. 112-114) distinct du panneau Familiers Inquisition (IPG p. 101-103)
  assert.match(html, /Tech-thralls \(PL p\. 112-114\) — distinct des familiers Inquisition/);
  assert.match(html, /<select id="thrall-cible"><option value="thrall"/);
  assert.match(html, /Familiers Inquisition \(IPG p\. 101-103\) — mode distinct des Tech-thralls/);
  assert.match(html, /<select id="familier-cible"><option value="fam"/);
  assert.match(html, /data-action="obeissance-familier" data-familier-id="fam"/);
  // zones de dés VIDES (app.js les remplira par sondeAction : cases vides + bouton « Lancer »)
  for (const type of ['instinct-tech-thrall', 'entretien-familier']) {
    const m = html.match(new RegExp(`<span class="saisie-des" id="des-[^"]+" data-zone-des="${type}"[^>]*></span>`));
    assert.ok(m, `zone vide data-zone-des="${type}"`);
    assert.ok(!m[0].includes('<input'), `la zone ${type} ne contient aucune case de dé avant sondage`);
  }
  assert.match(html, /data-zone-des="instinct-tech-thrall" data-technicienid="pilote" data-techthrallid="thrall"/);
  assert.match(html, /data-zone-des="entretien-familier" data-familierid="fam" data-echecsconsecutifs="0"/);
  // monté : le bouton Descendre s'active et la monture est indiquée
  const monte = pur(s, st => monterSurCreature(st, { id: 'pilote', montureId: 'monture', sanglage: false }));
  const htmlM = rendrePanneauMonture(monte);
  assert.match(htmlM, /monté sur <strong>monture<\/strong>/);
  assert.match(htmlM, /data-action="descendre" data-id="pilote">Descendre<\/button>/);
});

test('rendrePanneauVehicules : 35 véhicules du catalogue, instance à id unique, fiches, zones vides, 8 actions MRG, 4 tables critiques, éjection', () => {
  let s = rencontreBase();
  // un véhicule hors de contrôle -> bloc éjection rendu (p. 226, MRG p. 84)
  s = { ...s, vehicules: s.vehicules.map(v => v.id === 'cargo-hauler-1' ? { ...v, horsDeControle: true, bossele: 1 } : v) };
  const html = rendrePanneauVehicules(s);
  assert.equal(typeof html, 'string');
  // ajout : 35 options du catalogue + id d'instance unique proposé (cargo-hauler-1 pris -> -2)
  const select = html.match(/<select id="vehicule-catalogue">[\s\S]*?<\/select>/)[0];
  assert.equal(select.match(/<option /g).length, 35);
  assert.match(html, /<button type="button" data-action="ajouter-vehicule" data-vehicule="cargo-hauler" data-zoneid="zone-1" data-instance-id="cargo-hauler-2">Ajouter le véhicule<\/button>/);
  // fiches des 3 véhicules en jeu (Armure Avant/Côté, Vitesse, Équipage, Bosselé, armes endommagées)
  assert.match(html, /<fieldset class="vehicule" data-vehicule-id="cargo-hauler-1">/);
  assert.match(html, /Armure Avant\/Côté : <strong>10\/6<\/strong> \(Bosselé \+1, p\. 227\)/);
  assert.match(html, /Hors de contrôle \(p\. 226\)/);
  assert.match(html, /Conducteur\/équipage : pilote · Passagers : passager/);
  // boutons sans dé (câblés par I32) : embarquer, déplacer
  assert.match(html, /data-action="embarquer-vehicule" data-vehiculeid="cargo-hauler-1"/);
  assert.match(html, /data-action="deplacer-vehicule" data-vehiculeid="cargo-hauler-1"/);
  // zones de dés VIDES pour chaque véhicule et chaque type sondé
  for (const type of ['attaque-vehicule', 'manoeuvre-evasive', 'eperonner', 'reparer-vehicule', 'critique-vehicule', 'action-vehicule', 'ejection']) {
    const m = html.match(new RegExp(`<span class="saisie-des" id="des-[^"]+" data-zone-des="${type}"[^>]*></span>`));
    assert.ok(m, `zone vide data-zone-des="${type}"`);
    assert.ok(!m[0].includes('<input'), `la zone ${type} ne contient aucune case de dé avant sondage`);
  }
  assert.match(html, /data-zone-des="attaque-vehicule" data-vehiculeid="chimera-1" data-degats="0" data-face="avant" data-type="melee"/);
  assert.match(html, /data-zone-des="action-vehicule" data-vehiculeid="cargo-hauler-1" data-action="abattre-aeronef"/);
  // les 8 actions MRG proposées (p. 69-71)
  const selectAction = html.match(/<select class="veh-action">[\s\S]*?<\/select>/)[0];
  assert.equal(selectAction.match(/<option /g).length, 8);
  // les 4 tables critiques en lecture (Core p. 227, MRG p. 72-73)
  for (const type of ['roues', 'chenilles', 'marcheur', 'aeronef']) assert.match(html, new RegExp(`<details class="table-critique" data-type="${type}">`));
  // boutons d'action avec classe principal, comme app.js
  assert.match(html, /<button type="button" class="principal veh-attaquer">Attaquer le véhicule \(p\. 226-227\)<\/button>/);
  assert.match(html, /Manœuvre évasive \(p\. 226-227\)/);
  assert.match(html, /Éperonner \(p\. 227\)/);
  assert.match(html, /Réparer en combat \(PL p\. 103\)/);
  // sans véhicule en jeu : avis + ajout toujours proposé
  const vide = { ...s, vehicules: [] };
  const htmlVide = rendrePanneauVehicules(vide);
  assert.match(htmlVide, /Aucun véhicule en jeu \(p\. 225-226\)/);
  assert.match(htmlVide, /data-action="ajouter-vehicule" data-vehicule="cargo-hauler" data-zoneid="zone-1" data-instance-id="cargo-hauler-1"/);
});

test('ui-vehicules-montures.js : module pur sans DOM, rendu en chaîne, imports dans imperium/ uniquement', () => {
  const source = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '../../../imperium/ui-vehicules-montures.js'), 'utf8');
  assert.ok(!/\bdocument\./.test(source) && !/\bwindow\./.test(source), 'aucun accès DOM');
  const imports = [...source.matchAll(/(?:import|export)\s[^'"]*?from\s*['"]([^'"]+)['"]/g)].map(m => m[1]);
  for (const spec of imports) assert.ok(spec.startsWith('./'), `import interne à imperium/ : ${spec}`);
  assert.ok(imports.includes('./rencontre.js') && imports.includes('./vehicules.js') && imports.includes('./donnees/catalogue.js'));
  // le rendu ne recode aucune règle : aucun calcul de dégâts/armure ici (délégation au moteur)
  assert.ok(!/armureEffective\s*=/.test(source) && !/resoudreDegats/.test(source), 'aucun calcul de règle dans la sous-vue');
  assert.equal(typeof rendrePanneauMonture(rencontreBase()), 'string');
  assert.equal(typeof rendrePanneauVehicules(rencontreBase()), 'string');
});

test('éjection : aucun dégât imposé par défaut, le livre n’en imprime pas (Core p. 226, MRG p. 84)', () => {
  const r = REQUETES_ZONES.ejection({ occupantid: 'passager', degatsejection: '', difficulte: 'intermediaire' });
  assert.equal(r.params.degatsEjection, null);
});
