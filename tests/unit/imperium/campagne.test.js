// Imperium Maledictum : moteur pur de campagne (Patrons, Influence, Contacts, Entre-missions).
// Toutes les valeurs citees viennent des livres (page PDF = page imprimée, citée en commentaire) :
// Patrons Core p. 17-44 (factions p. 17, solde p. 28, Boons/Liabilities p. 29-41, +2 Influence p. 42) ;
// sous-options Mechanicus PL p. 31-47 ; Triumvirat de Fer MJ p. 50-60 ; Influence et Contacts Core
// p. 192-195 (bornes p. 192, Contacts p. 193, consolidation/érosion p. 194, temporaire et +1 max p. 195,
// plafond +3 p. 232) ; entre-missions Core p. 228-234 (événements p. 230-231, efforts p. 229-234) et PL p. 132-145.
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import {
  FACTIONS_IMPERIUM, TRIUMVIRAT_FER, BOONS_PATRON, LIABILITIES_PATRON,
  TABLE_EVENEMENTS_ENTRE_MISSIONS, ACTIVITES_ENTRE_MISSIONS,
  consulterFaction, consulterBoon, consulterLiability, consulterEvenement, consulterActivite,
  creerCampagne, clampInfluence, definirPatron,
  ajusterInfluencePatron, ajusterInfluencePersonnelle, bonusDRInfluence,
  ajouterContact, modifierInfluenceContact, consoliderInfluence, verifierErosionContacts,
  tirerEvenementEntreMissions, resoudreActiviteEntreMissions
} from '../../../imperium/campagne.js';

/** Fournisseur de dés scriptés : un appel par dé ; dé manquant -> RangeError. */
function desScriptes({ d100 = [] } = {}) {
  const jets = [...d100];
  return {
    d100(meta) {
      const e = jets.shift();
      if (e === undefined) throw new RangeError(`d100 non scripté demandé (${JSON.stringify(meta)})`);
      return typeof e === 'number' ? e : { jet: e };
    },
    lancer(expression) {
      if (/^[+-]?\d+$/.test(String(expression).trim())) return Number(expression);
      throw new RangeError(`lancer non scripté demandé (${expression})`);
    },
    restants: () => jets.length
  };
}

/** Le module reste pur : un seul import (./regles.js) et aucun accès au DOM. */
test('module pur : importe uniquement ./regles.js et n\'accède pas au DOM', () => {
  const src = readFileSync(new URL('../../../imperium/campagne.js', import.meta.url), 'utf8');
  const imports = [...src.matchAll(/^import\s[^;]*from\s+'([^']+)'/gm)].map(m => m[1]);
  assert.deepEqual(imports, ['./regles.js']);
  assert.doesNotMatch(src, /\b(document|window|localStorage)\b/);
});

// ---------------------------------------------------------------------------
// Référentiels
// ---------------------------------------------------------------------------

test('FACTIONS_IMPERIUM : les neuf factions et leur plage d100 (Core p. 17)', () => {
  assert.deepEqual(FACTIONS_IMPERIUM.map(f => f.id), [
    'administratum', 'astra-telepathica', 'mechanicus', 'ministorum', 'astra-militarum',
    'flotte-imperiale', 'infractionnistes', 'inquisition', 'libre-marchand'
  ]);
  // Plages de la table p. 17 : 01-10, 11-15, 16-30, 31-39, 40-54, 55-64, 65-74, 75-94, 95-00.
  assert.deepEqual(FACTIONS_IMPERIUM.map(f => [f.jet.min, f.jet.max]), [
    [1, 10], [11, 15], [16, 30], [31, 39], [40, 54], [55, 64], [65, 74], [75, 94], [95, 100]
  ]);
  assert.ok(FACTIONS_IMPERIUM.every(f => f.page === 17));
  assert.throws(() => consulterFaction('mars'), RangeError);
});

test('sous-options Mechanicus (Core p. 20 ; PL p. 32-40) et Triumvirat de Fer (MJ p. 50-60)', () => {
  const mech = consulterFaction('mechanicus');
  assert.equal(mech.sousOptions.length, 10); // d10 des devoirs PL p. 32, dont Forge Lord et Magos Biologis Core p. 20
  assert.deepEqual(mech.sousOptions.map(s => s.id), [
    'forge-lord', 'magos-biologis', 'cybernetica-dominus', 'explorator-majoris', 'fabricator-locum',
    'invictus-acquisitor', 'lexico-arcanus', 'master-of-skitarii', 'tech-priest-dominus', 'technoarcheologist'
  ]);
  assert.equal(TRIUMVIRAT_FER.length, 3); // MJ p. 50-51 : patrons possibles, profils p. 54-59
  assert.deepEqual(TRIUMVIRAT_FER.map(t => t.id), ['obsidian-5-penta', 'lathe-axis-438', 'tolmet-quartic-9']);
  assert.ok(TRIUMVIRAT_FER.every(t => t.faction === 'mechanicus' && t.page >= 54 && t.page <= 58));
});

test('BOONS_PATRON / LIABILITIES_PATRON : catalogue structuré { id, nom, faction?, influenceDelta?, resume, source }', () => {
  for (const b of [...BOONS_PATRON, ...LIABILITIES_PATRON]) {
    assert.equal(typeof b.id, 'string');
    assert.equal(typeof b.nom, 'string');
    assert.equal(typeof b.resume, 'string');
    assert.equal(typeof b.source, 'string');
    if ('influenceDelta' in b) assert.equal(typeof b.influenceDelta, 'number');
  }
  // Exemples vérifiés contre les livres.
  assert.deepEqual(
    (({ id, nom, faction, influenceDelta, resume, source }) => ({ id, faction, influenceDelta, source }))(consulterBoon('administratum-training-facility')),
    { id: 'administratum-training-facility', faction: 'administratum', influenceDelta: +1, source: 'Core p. 29' }
  );
  assert.deepEqual(
    (({ id, faction, influenceDelta, source }) => ({ id, faction, influenceDelta, source }))(consulterBoon('explorator-transport')),
    { id: 'explorator-transport', faction: 'mechanicus', influenceDelta: +1, source: 'PL p. 34' }
  );
  assert.equal(consulterLiability('craven').faction, 'astra-militarum'); // -2 Astra Militarum, Core p. 37
  assert.equal(consulterLiability('craven').influenceDelta, -2);
  assert.equal(consulterLiability('excommunicated').faction.length, 7); // -3 avec sept factions impériales, Core p. 38
  assert.equal(consulterLiability('excommunicated').influenceDelta, -3);
  assert.equal(consulterLiability('dogmatic').influenceDelta, undefined); // Dogmatic : aucun delta d'Influence, Core p. 38
  assert.equal(consulterBoon('ameliorator').influenceDelta, undefined); // Ameliorator : aucun delta, Core p. 30
  assert.equal(consulterLiability('deteriorated-cognition').influenceDelta, undefined); // Cognition dégradée : aucun delta, PL p. 45
  assert.deepEqual(
    (({ id, faction, influenceDelta, source }) => ({ id, faction, influenceDelta, source }))(consulterBoon('deploy-devout')),
    { id: 'deploy-devout', faction: 'ministorum', influenceDelta: +1, source: 'Core p. 31' }
  );
  assert.equal(consulterLiability('abrupt').choixMJ, true); // trois factions au choix du MJ, Core p. 37
  assert.equal(consulterLiability('harvester').influenceDelta, -1); // faction cible au choix du MJ, PL p. 45
  assert.equal(consulterLiability('emotionless-calculator').source, 'PL p. 45');
  assert.throws(() => consulterBoon('inconnu'), RangeError);
  assert.throws(() => consulterLiability('inconnu'), RangeError);
});

test('TABLE_EVENEMENTS_ENTRE_MISSIONS : d100 Core p. 230-231 et d100 Mechanicus PL p. 133, plages couvrantes', () => {
  for (const table of ['core', 'mechanicus']) {
    const entrees = TABLE_EVENEMENTS_ENTRE_MISSIONS[table];
    assert.ok(entrees.length >= 15);
    for (let j = 1; j <= 100; j++) {
      const e = consulterEvenement(table, j);
      assert.ok(j >= e.min && j <= e.max, `trou ${j} sur ${table}`);
    }
  }
  // Core p. 230-231.
  assert.equal(consulterEvenement('core', 1).id, 'arrete'); // 01-05, p. 230
  assert.equal(consulterEvenement('core', 63).id, 'patron-en-difficulte'); // 63 seul, p. 231
  assert.equal(consulterEvenement('core', 100).id, 'visiteur-tres-important'); // 96-00, p. 231
  // PL p. 133.
  assert.equal(consulterEvenement('mechanicus', 1).id, 'sabotage'); // 01-06, PL p. 133
  assert.equal(consulterEvenement('mechanicus', 97).id, 'benediction-de-l-omnissiah'); // 97-00, PL p. 133
  assert.equal(consulterEvenement('mechanicus', 15).id, 'rumeur-binarique'); // 13-18, PL p. 133
  assert.throws(() => consulterEvenement('inconnue', 50), RangeError);
});

test('ACTIVITES_ENTRE_MISSIONS : efforts de groupe, individuels et long terme (Core p. 229-234 ; PL p. 134-145)', () => {
  const ids = ACTIVITES_ENTRE_MISSIONS.map(a => a.id);
  for (const attendu of ['campagne-de-murmures', 'entrainement-au-combat', 'bolster-defences',
    'speculation', 'commission', 'consolider-influence', 'crafting', 'garner-reputation', 'income',
    'training-rites', 'scout-surroundings', 'consult-savant', 'devout-worship', 'medicae-in-extremis',
    'creer-arme-combi', 'ameliorer-serviteur', 'ameliorer-arme', 'maintenir-systemes', 'sanctifier-vehicule',
    'analyse-de-bataille', 'construire-vehicule', 'fabrication-de-masse', 'venerer-omnissiah',
    'recherche-archeotech', 'etablir-manufactorum']) {
    assert.ok(ids.includes(attendu), `activité manquante : ${attendu}`);
  }
  for (const a of ACTIVITES_ENTRE_MISSIONS) {
    assert.ok(['groupe', 'individuelle', 'long-terme'].includes(a.type));
    assert.equal(typeof a.source, 'string');
  }
  // Core p. 232, 194 : consolider l\'Influence = Rapport Intermédiaire (+0), pas une spécialisation.
  const consolider = consulterActivite('consolider-influence');
  assert.equal(consolider.competence, 'Rapport');
  assert.equal(consolider.difficulte, 'intermediaire');
  assert.equal(consulterActivite('analyse-de-bataille').competence, 'Vigilance (Vue)'); // Awareness (Sight), PL p. 139
  assert.equal(consulterActivite('campagne-de-murmures').difficulte, 'ardu'); // Hard (-20), Core p. 229
  assert.equal(consulterActivite('presenter-recherche').difficulte, 'tres-ardu'); // Very Hard (-30), PL p. 138
  assert.throws(() => consulterActivite('inconnue'), RangeError);
});

// ---------------------------------------------------------------------------
// État de campagne et Patron
// ---------------------------------------------------------------------------

test('creerCampagne : état initial sérialisable, champs facultatifs vides', () => {
  const c = creerCampagne();
  assert.deepEqual(c, { version: 1, patron: null, influencePatron: {}, influencePersonnelle: {}, contacts: [], evenements: [], journal: [] });
  assert.deepEqual(JSON.parse(JSON.stringify(c)), c);
});

test('definirPatron : normalisation et Influence du Patron à +2 avec sa faction (Core p. 42)', () => {
  let c = creerCampagne();
  c = definirPatron(c, { nom: 'Fabricator-General', faction: 'mechanicus', devoir: 'fabricator-locum', motivation: 'Information', comportement: 'Sombre', boons: ['explorator-transport'], liabilities: ['offended-the-omnissiah'] });
  assert.equal(c.patron.nom, 'Fabricator-General');
  assert.equal(c.patron.solde, 'standard'); // grade Standard par défaut, Core p. 28
  // +2 avec le Mechanicus (p. 42) + boon de devoir du Fabricator Locum (conclave-of-expertise, +1, PL p. 35)
  // + boon explorator-transport (+1, PL p. 34) - liability offended-the-omnissiah (-2, Core p. 40) = +2.
  assert.equal(c.influencePatron['mechanicus'], 2);
  assert.equal(c.journal.at(-1).type, 'patron');
  // Champs facultatifs absents lus comme vides.
  const c2 = definirPatron(creerCampagne(), { nom: 'Seigneur', faction: 'astra-militarum' });
  assert.deepEqual(c2.patron.boons, []);
  assert.deepEqual(c2.patron.liabilities, []);
  assert.equal(c2.patron.notes, '');
  assert.equal(c2.influencePatron['astra-militarum'], 2);
  assert.throws(() => definirPatron(creerCampagne(), { nom: 'X', faction: 'mars' }), RangeError);
  assert.throws(() => definirPatron(creerCampagne(), { faction: 'mechanicus' }), RangeError);
});

test('definirPatron : deltas conditionnels (ideologue-crusader, Core p. 32) et multi-signes (ideologue-dominus, PL p. 42)', () => {
  // Patron de la Garde + Croisé idéologue -> +1 Influence avec le Ministorum (Core p. 32).
  let c = definirPatron(creerCampagne(), { nom: 'Général', faction: 'astra-militarum', boons: ['ideologue-crusader'] });
  assert.equal(c.influencePatron['astra-militarum'], 2); // +2 avec sa faction, p. 42
  assert.equal(c.influencePatron['ministorum'], 1);
  assert.equal(c.influencePatron['flotte-imperiale'], undefined);
  // Patron Ministorum + Croisé idéologue -> +1 avec la Garde ou la Flotte au choix (Core p. 32).
  c = definirPatron(creerCampagne(), { nom: 'Cardinal', faction: 'ministorum', boons: ['ideologue-crusader'] });
  assert.equal(c.influencePatron['ministorum'], 2);
  assert.equal(c.influencePatron['astra-militarum'], 1); // première cible listée par défaut
  assert.equal(c.influencePatron['flotte-imperiale'], undefined);
  c = definirPatron(creerCampagne(), { nom: 'Cardinal', faction: 'ministorum', boons: ['ideologue-crusader'], choix: { 'ideologue-crusader': 'flotte-imperiale' } });
  assert.equal(c.influencePatron['flotte-imperiale'], 1);
  assert.equal(c.influencePatron['astra-militarum'], undefined);
  // Patron Libre-Marchand + Croisé idéologue -> +1 Ministorum (Core p. 32).
  c = definirPatron(creerCampagne(), { nom: 'Marchand', faction: 'libre-marchand', boons: ['ideologue-crusader'] });
  assert.equal(c.influencePatron['ministorum'], 1);
  // Ideologue Dominus (PL p. 42) : +1 avec Ministorum/Garde/Flotte et -1 avec le Mechanicus.
  c = definirPatron(creerCampagne(), { nom: 'Magos', faction: 'mechanicus', boons: ['ideologue-dominus'] });
  assert.equal(c.influencePatron['mechanicus'], 1); // +2 (p. 42) - 1
  assert.equal(c.influencePatron['ministorum'], 1);
  assert.equal(c.influencePatron['astra-militarum'], 1);
  assert.equal(c.influencePatron['flotte-imperiale'], 1);
  // Déploiement de dévots (Core p. 31) : +1 Ministorum.
  c = definirPatron(creerCampagne(), { nom: 'Prêtre', faction: 'administratum', boons: ['deploy-devout'] });
  assert.equal(c.influencePatron['administratum'], 2);
  assert.equal(c.influencePatron['ministorum'], 1);
  // Ameliorator (Core p. 30) : aucun delta d'Influence.
  c = definirPatron(creerCampagne(), { nom: 'Biologis', faction: 'mechanicus', devoir: 'magos-biologis', boons: ['ameliorator'] });
  assert.deepEqual(c.influencePatron, { mechanicus: 2 });
  // Excommunié (Core p. 38) : -3 avec les sept factions impériales listées.
  c = definirPatron(creerCampagne(), { nom: 'Traître', faction: 'inquisition', liabilities: ['excommunicated'] });
  for (const f of ['astra-telepathica', 'mechanicus', 'administratum', 'astra-militarum', 'ministorum', 'inquisition', 'flotte-imperiale']) {
    assert.equal(c.influencePatron[f], f === 'inquisition' ? -1 : -3, f); // +2 p. 42 puis -3, sauf sa faction
  }
  assert.equal(c.influencePatron['infractionnistes'], undefined); // non listée p. 38
  assert.equal(c.influencePatron['libre-marchand'], undefined);
});

// ---------------------------------------------------------------------------
// Influence : bornes, ajustements, bonus de DR social
// ---------------------------------------------------------------------------

test('clampInfluence : bornes strictes -5..+5 (Core p. 192)', () => {
  assert.equal(clampInfluence(0), 0);
  assert.equal(clampInfluence(7), 5);
  assert.equal(clampInfluence(-9), -5);
  assert.equal(clampInfluence(3), 3);
  assert.equal(clampInfluence(undefined), 0);
});

test('ajusterInfluencePatron / ajusterInfluencePersonnelle : bornes -5..+5 et journal (Core p. 192)', () => {
  let c = definirPatron(creerCampagne(), { nom: 'P', faction: 'administratum' });
  c = ajusterInfluencePatron(c, 'mechanicus', +9, 'mission héroïque');
  assert.equal(c.influencePatron['mechanicus'], 5); // borné à +5
  c = ajusterInfluencePatron(c, 'mechanicus', -12, 'trahison');
  assert.equal(c.influencePatron['mechanicus'], -5); // borné à -5
  c = ajusterInfluencePatron(c, 'administratum', -1, 'débriefing');
  assert.equal(c.influencePatron['administratum'], 1); // 2 - 1
  assert.equal(c.journal.at(-1).type, 'influence-patron');
  // Contrôle optionnel : +1 max positif par mission (Core p. 195).
  c = ajusterInfluencePatron(c, 'ministorum', +3, 'exploit', { limiteMission: true });
  assert.equal(c.influencePatron['ministorum'], 1);
  c = ajusterInfluencePatron(c, 'ministorum', +3, 'exploit'); // sans le contrôle, +3 passant par la borne
  assert.equal(c.influencePatron['ministorum'], 4);
  // Influence personnelle.
  c = ajusterInfluencePersonnelle(c, 'leo', 'infractionnistes', +2, 'indic');
  assert.equal(c.influencePersonnelle['leo']['infractionnistes'], 2);
  c = ajusterInfluencePersonnelle(c, 'leo', 'infractionnistes', -8, ' bavure ');
  assert.equal(c.influencePersonnelle['leo']['infractionnistes'], -5);
  c = ajusterInfluencePersonnelle(c, 'leo', 'inquisition', +1, 'dénonciation', { limiteMission: true });
  assert.equal(c.influencePersonnelle['leo']['inquisition'], 1);
  assert.throws(() => ajusterInfluencePatron(c, 'mars', 1, 'x'), RangeError);
});

test('bonusDRInfluence : modificateur de DR social = Influence (-5..+5) + temporaire (Core p. 42, 192, 193, 195)', () => {
  let c = definirPatron(creerCampagne(), { nom: 'P', faction: 'mechanicus' }); // +2 Mechanicus, p. 42
  c = ajusterInfluencePersonnelle(c, 'wilkus', 'mechanicus', +1, 'mission'); // +1 perso
  assert.equal(bonusDRInfluence(c, { persoId: 'wilkus', factionId: 'mechanicus' }), 1); // Influence personnelle seule par défaut ; chaque point = +1 DR, p. 42, 192
  assert.equal(bonusDRInfluence(c, { persoId: 'wilkus', factionId: 'mechanicus', utiliserPatron: true }), 2); // Influence du Patron à la place de la vôtre, p. 42, 193
  assert.equal(bonusDRInfluence(c, { persoId: 'inconnu', factionId: 'mechanicus' }), 0);
  assert.equal(bonusDRInfluence(c, { persoId: 'wilkus', factionId: 'mechanicus', temporaire: 2 }), 3); // + temporaire, p. 195
  c = ajusterInfluencePersonnelle(c, 'wilkus', 'infractionnistes', -4, 'rixe');
  assert.equal(bonusDRInfluence(c, { persoId: 'wilkus', factionId: 'infractionnistes' }), -4);
  // Contact : Influence du contact + Influence de la faction (Core p. 193).
  c = ajouterContact(c, { nom: 'Rho-Assay 7', factionId: 'mechanicus', persoId: 'wilkus', influence: 3 });
  const contactId = c.contacts.at(-1).id;
  assert.equal(bonusDRInfluence(c, { persoId: 'wilkus', factionId: 'mechanicus', contactId }), 4); // +1 faction +3 contact
  assert.throws(() => bonusDRInfluence(c, { persoId: 'wilkus', factionId: 'mechanicus', contactId: 'contact-99' }), RangeError);
  // Le contact doit appartenir à la faction et au personnage demandés (Core p. 193).
  assert.throws(() => bonusDRInfluence(c, { persoId: 'wilkus', factionId: 'astra-militarum', contactId }), RangeError); // autre faction
  assert.throws(() => bonusDRInfluence(c, { persoId: 'autre', factionId: 'mechanicus', contactId }), RangeError); // autre perso
});

// ---------------------------------------------------------------------------
// Contacts : ajout, modification, consolidation et érosion (Core p. 193-194)
// ---------------------------------------------------------------------------

test('ajouterContact / modifierInfluenceContact : influence à +1 par défaut, bornée -5..+5 (Core p. 192-193)', () => {
  let c = creerCampagne();
  c = ajouterContact(c, { nom: 'Garon Bleak', factionId: 'mechanicus', persoId: 'leo' });
  assert.equal(c.contacts.length, 1);
  assert.equal(c.contacts[0].influence, 1); // +1 par défaut
  assert.equal(c.contacts[0].id, 'contact-1');
  c = ajouterContact(c, { nom: 'Tech-prêtre', factionId: 'mechanicus', persoId: 'leo', influence: 9, role: 'forgeron', source: 'MJ p. 172' });
  assert.equal(c.contacts[1].influence, 5); // borné
  c = modifierInfluenceContact(c, 'contact-1', -7, 'altercation');
  assert.equal(c.contacts[0].influence, -5); // borné à -5, p. 192
  assert.equal(c.journal.at(-1).type, 'contact-influence');
  assert.throws(() => modifierInfluenceContact(c, 'contact-99', 1), RangeError);
  assert.throws(() => ajouterContact(c, { nom: 'X', factionId: 'mars', persoId: 'leo' }), RangeError);
});

test('consoliderInfluence : exactement 3 contacts différents à +1 ou plus -> +1 faction et -1 sur chaque contact (Core p. 194, 232)', () => {
  let c = creerCampagne();
  c = ajusterInfluencePersonnelle(c, 'kalli', 'astra-militarum', +1, 'mission'); // +1 faction
  for (const nom of ['A', 'B', 'C']) c = ajouterContact(c, { nom, factionId: 'astra-militarum', persoId: 'kalli', influence: 1 });
  c = consoliderInfluence(c, { persoId: 'kalli', factionId: 'astra-militarum', contactIds: ['contact-1', 'contact-2', 'contact-3'] });
  assert.equal(c.influencePersonnelle['kalli']['astra-militarum'], 2); // +1 faction, p. 194
  assert.deepEqual(c.contacts.map(x => x.influence), [0, 0, 0]); // -1 sur chaque contact choisi
  // Sans contactIds : les 3 premiers éligibles sont utilisés.
  for (const nom of ['D', 'E', 'F']) c = ajouterContact(c, { nom, factionId: 'astra-militarum', persoId: 'kalli', influence: 1 });
  c = consoliderInfluence(c, { persoId: 'kalli', factionId: 'astra-militarum' });
  assert.equal(c.influencePersonnelle['kalli']['astra-militarum'], 3); // +1, plafond +3 atteint, p. 232
  assert.deepEqual(c.contacts.map(x => x.influence), [0, 0, 0, 0, 0, 0]); // -1 sur les 3 éligibles utilisés
  // Plafond +3 (Core p. 232) : consolidation refusée à +3 ou au-delà (plus de min() ni de conso à +0 gain).
  for (const nom of ['G', 'H', 'I']) c = ajouterContact(c, { nom, factionId: 'astra-militarum', persoId: 'kalli', influence: 2 });
  assert.throws(() => consoliderInfluence(c, { persoId: 'kalli', factionId: 'astra-militarum', contactIds: ['contact-7', 'contact-8', 'contact-9'] }), RangeError);
  let c3 = ajusterInfluencePersonnelle(creerCampagne(), 'kalli', 'astra-militarum', +4, 'mission'); // +4
  for (const nom of ['A', 'B', 'C']) c3 = ajouterContact(c3, { nom, factionId: 'astra-militarum', persoId: 'kalli', influence: 1 });
  assert.throws(() => consoliderInfluence(c3, { persoId: 'kalli', factionId: 'astra-militarum' }), RangeError); // +4 refusé aussi
  // Exige exactement 3 contacts différents : doublons et > 3 IDs refusés (p. 194, 232).
  let c4 = creerCampagne();
  for (const nom of ['A', 'B', 'C', 'D']) c4 = ajouterContact(c4, { nom, factionId: 'mechanicus', persoId: 'leo', influence: 1 });
  assert.throws(() => consoliderInfluence(c4, { persoId: 'leo', factionId: 'mechanicus', contactIds: ['contact-1', 'contact-1', 'contact-1'] }), RangeError); // doublons
  assert.throws(() => consoliderInfluence(c4, { persoId: 'leo', factionId: 'mechanicus', contactIds: ['contact-1', 'contact-2', 'contact-3', 'contact-4'] }), RangeError); // > 3 IDs
  c4 = modifierInfluenceContact(c4, 'contact-4', -2, 'rixe'); // contact-4 ramené à -1 : plus éligible
  // contactIds partiellement inéligibles -> RangeError.
  assert.throws(() => consoliderInfluence(c4, { persoId: 'leo', factionId: 'mechanicus', contactIds: ['contact-1', 'contact-2', 'contact-4'] }), RangeError);
  // Moins de 3 contacts éligibles -> RangeError (p. 194, 232).
  let c2 = creerCampagne();
  c2 = ajouterContact(c2, { nom: 'A', factionId: 'mechanicus', persoId: 'leo', influence: 1 });
  c2 = ajouterContact(c2, { nom: 'B', factionId: 'mechanicus', persoId: 'leo', influence: 1 });
  assert.throws(() => consoliderInfluence(c2, { persoId: 'leo', factionId: 'mechanicus' }), RangeError);
});

test('verifierErosionContacts : 3 contacts à -1 ou moins -> -1 faction automatique et +1 sur ces contacts (Core p. 194)', () => {
  let c = creerCampagne();
  c = ajusterInfluencePersonnelle(c, 'leo', 'infractionnistes', +2, 'mission');
  for (const nom of ['A', 'B', 'C']) c = ajouterContact(c, { nom, factionId: 'infractionnistes', persoId: 'leo', influence: -1 });
  c = verifierErosionContacts(c, { persoId: 'leo', factionId: 'infractionnistes' });
  assert.equal(c.influencePersonnelle['leo']['infractionnistes'], 1); // -1 automatique, p. 194
  assert.deepEqual(c.contacts.map(x => x.influence), [0, 0, 0]); // +1 sur chacun des 3 contacts
  assert.equal(c.journal.at(-1).erosion, true);
  // Sans érosion : journal négatif, état inchangé.
  let c2 = creerCampagne();
  c2 = ajouterContact(c2, { nom: 'A', factionId: 'mechanicus', persoId: 'leo', influence: -1 });
  c2 = verifierErosionContacts(c2, { persoId: 'leo', factionId: 'mechanicus' });
  assert.equal(c2.journal.at(-1).erosion, false);
  assert.equal(c2.contacts[0].influence, -1);
  assert.deepEqual(c2.influencePersonnelle, {});
  // 4 contacts négatifs : une seule tranche de 3 -> -1 faction et +1 sur les 3 premiers seulement (Core p. 194).
  let c3 = creerCampagne();
  c3 = ajusterInfluencePersonnelle(c3, 'leo', 'infractionnistes', +2, 'mission');
  for (const nom of ['A', 'B', 'C', 'D']) c3 = ajouterContact(c3, { nom, factionId: 'infractionnistes', persoId: 'leo', influence: -1 });
  c3 = verifierErosionContacts(c3, { persoId: 'leo', factionId: 'infractionnistes' });
  assert.equal(c3.influencePersonnelle['leo']['infractionnistes'], 1); // un seul -1, p. 194
  assert.deepEqual(c3.contacts.map(x => x.influence), [0, 0, 0, -1]); // +1 sur 3 contacts seulement
  assert.equal(c3.journal.at(-1).erosion, true);
  assert.equal(c3.journal.at(-1).tranches, 1);
});

// ---------------------------------------------------------------------------
// Entre-missions : événements et activités
// ---------------------------------------------------------------------------

test('tirerEvenementEntreMissions : consulte la table Core p. 230-231 ou Mechanicus PL p. 133 et consigne', () => {
  let c = creerCampagne();
  c = tirerEvenementEntreMissions(c, { table: 'core', jet: 63 });
  assert.deepEqual(c.evenements[0], { table: 'core', jet: 63, id: 'patron-en-difficulte', nom: 'Patron en difficulté' });
  c = tirerEvenementEntreMissions(c, { table: 'core', jet: 96 });
  assert.equal(c.evenements[1].id, 'visiteur-tres-important'); // 96-00, p. 231
  c = tirerEvenementEntreMissions(c, { table: 'mechanicus', jet: 40 }, null);
  assert.equal(c.evenements[2].id, 'l-oeil-de-vos-superieurs'); // 40-46, PL p. 133
  // Jet tiré via le fournisseur injecté quand non fourni.
  c = tirerEvenementEntreMissions(c, { table: 'core' }, desScriptes({ d100: [5] }));
  assert.equal(c.evenements[3].jet, 5);
  assert.equal(c.evenements[3].id, 'arrete'); // 01-05, p. 230
  assert.equal(c.journal.at(-1).type, 'evenement');
  assert.throws(() => tirerEvenementEntreMissions(c, { table: 'inconnue', jet: 50 }), RangeError);
  assert.throws(() => tirerEvenementEntreMissions(c, { table: 'core' }, desScriptes()), RangeError); // dé manquant
});

test('resoudreActiviteEntreMissions : teste la compétence via prevoirTest et consigne le résultat (Core p. 229-234)', () => {
  let c = creerCampagne();
  const participant = { id: 'kalli', competences: { 'Lore (Théologie)': 40 }, carac: { Int: 35 } };
  // devout-worship : Lore (Théologie) Intermédiaire (+0), Core p. 233 ; 40 vs jet 20 -> DR +2, réussi.
  const r = resoudreActiviteEntreMissions(c, { activiteId: 'devout-worship', participant }, desScriptes({ d100: [20] }));
  assert.equal(r.activite.id, 'devout-worship');
  assert.equal(r.resultat.reussi, true);
  assert.equal(r.resultat.dr, 2);
  assert.equal(r.resultat.seuil, 40);
  assert.equal(r.campagne.journal.at(-1).type, 'activite');
  // Échec : jet 96-00 toujours raté (p. 188).
  const r2 = resoudreActiviteEntreMissions(c, { activiteId: 'devout-worship', participant }, desScriptes({ d100: [100] }));
  assert.equal(r2.resultat.reussi, false);
  // Seuil depuis la carac de repli quand la compétence manque (Int 35).
  const r3 = resoudreActiviteEntreMissions(c, { activiteId: 'presenter-recherche', participant: { id: 'x', competences: {}, carac: { Int: 35 } } }, desScriptes({ d100: [10] }));
  assert.equal(r3.resultat.seuil, 35);
  assert.equal(r3.resultat.difficulte, 'tres-ardu'); // PL p. 138
  // Difficulté surchargée par l\'appelant.
  const r4 = resoudreActiviteEntreMissions(c, { activiteId: 'devout-worship', participant, difficulte: 'difficile' }, desScriptes({ d100: [20] }));
  assert.equal(r4.resultat.difficulte, 'difficile');
  assert.equal(r4.resultat.seuilEffectif, 30); // 40 - 10
  assert.throws(() => resoudreActiviteEntreMissions(c, { activiteId: 'inconnue' }, desScriptes({ d100: [50] })), RangeError);
});

test('resoudreActiviteEntreMissions « consolider-influence » : applique la consolidation (Core p. 232, 194)', () => {
  let c = creerCampagne();
  c = ajusterInfluencePersonnelle(c, 'kalli', 'astra-militarum', 1, 'mission');
  for (const nom of ['A', 'B', 'C']) c = ajouterContact(c, { nom, factionId: 'astra-militarum', persoId: 'kalli', influence: 1 });
  const participant = { id: 'kalli', competences: { Rapport: 65 }, carac: { Soc: 40 } }; // compétence Rapport, Core p. 232
  const ids = ['contact-1', 'contact-2', 'contact-3'];
  // Réussite : 65 vs jet 30, Intermédiaire -> DR +3 -> +1 faction, -1 sur chaque contact.
  const r = resoudreActiviteEntreMissions(c, { activiteId: 'consolider-influence', participant, factionId: 'astra-militarum', contactIds: ids }, desScriptes({ d100: [30] }));
  assert.equal(r.resultat.reussi, true);
  assert.equal(r.campagne.influencePersonnelle['kalli']['astra-militarum'], 2); // p. 232, 194
  assert.deepEqual(r.campagne.contacts.map(x => x.influence), [0, 0, 0]);
  assert.equal(r.campagne.journal.some(j => j.type === 'consolider-influence'), true);
  // Maladresse 99 sur seuil 65 (99-00, p. 188) : -1 Influence sur le premier contact choisi, p. 232.
  const r2 = resoudreActiviteEntreMissions(r.campagne, { activiteId: 'consolider-influence', participant, factionId: 'astra-militarum', contactIds: ids }, desScriptes({ d100: [99] }));
  assert.equal(r2.resultat.reussi, false);
  assert.equal(r2.resultat.maladresseAuto, true);
  assert.equal(r2.campagne.influencePersonnelle['kalli']['astra-militarum'], 2); // inchangé à l'échec
  assert.equal(r2.campagne.contacts[0].influence, -1); // -1 sur le contact, p. 232
  // Double en échec (66 = 6 x 11, p. 213) sur seuil 65 : maladresse -> -1 sur le premier contact.
  const r3 = resoudreActiviteEntreMissions(r2.campagne, { activiteId: 'consolider-influence', participant, factionId: 'astra-militarum', contactIds: ids }, desScriptes({ d100: [66] }));
  assert.equal(r3.resultat.reussi, false);
  assert.equal(r3.resultat.palier.id, '-0'); // DR 0 en échec, pas un « échec éclatant » DR -5
  assert.equal(r3.campagne.contacts[0].influence, -2); // double en échec = maladresse, p. 213, 232
  // 91 sur seuil 35 : échec sans maladresse (ni 99-00 ni double) -> aucun effet, p. 188, 213.
  const p35 = { id: 'kalli', competences: { Rapport: 35 }, carac: { Soc: 30 } };
  const r4 = resoudreActiviteEntreMissions(r3.campagne, { activiteId: 'consolider-influence', participant: p35, factionId: 'astra-militarum', contactIds: ids }, desScriptes({ d100: [91] }));
  assert.equal(r4.resultat.reussi, false);
  assert.equal(r4.resultat.maladresseAuto, false);
  assert.equal(r4.resultat.palier.id, '-5'); // DR <= -5 ne suffit pas : ce n'est pas une maladresse
  assert.equal(r4.campagne.influencePersonnelle['kalli']['astra-militarum'], 2);
  assert.equal(r4.campagne.contacts[0].influence, -2); // aucun changement
  // Échec simple (70 sur seuil 65, ni 99-00 ni double) : aucun effet (p. 232).
  const r5 = resoudreActiviteEntreMissions(r4.campagne, { activiteId: 'consolider-influence', participant, factionId: 'astra-militarum', contactIds: ids }, desScriptes({ d100: [70] }));
  assert.equal(r5.resultat.reussi, false);
  assert.equal(r5.campagne.influencePersonnelle['kalli']['astra-militarum'], 2);
  assert.equal(r5.campagne.contacts[0].influence, -2); // aucun changement supplémentaire
  // Maladresse sans contactIds : le premier contact éligible est pénalisé (p. 232, 194).
  let c5 = creerCampagne();
  for (const nom of ['A', 'B', 'C']) c5 = ajouterContact(c5, { nom, factionId: 'mechanicus', persoId: 'leo', influence: 2 });
  const r6 = resoudreActiviteEntreMissions(c5, { activiteId: 'consolider-influence', participant: { id: 'leo', competences: { Rapport: 50 }, carac: { Soc: 40 } }, factionId: 'mechanicus' }, desScriptes({ d100: [100] }));
  assert.equal(r6.resultat.reussi, false);
  assert.equal(r6.resultat.maladresseAuto, true);
  assert.equal(r6.campagne.contacts[0].influence, 1); // -1 sur le premier éligible, p. 232
  assert.equal(r6.campagne.contacts[1].influence, 2); // inchangé
});

test('dés injectés : la chaîne « 00 » vaut 100, et une activité sans test ne consomme aucun dé', () => {
  let c = creerCampagne();
  // Chaîne '00' -> jet 100 (normaliserJet, regles.js).
  c = tirerEvenementEntreMissions(c, { table: 'core' }, desScriptes({ d100: ['00'] }));
  assert.equal(c.evenements[0].jet, 100);
  assert.equal(c.evenements[0].id, 'visiteur-tres-important'); // 96-00, p. 231
  // Activité sans test (compétence null) : aucun d100 tiré, resultat null.
  const r = resoudreActiviteEntreMissions(c, { activiteId: 'entrainement-au-combat', participant: { id: 'leo', competences: {}, carac: {} } }, desScriptes({ d100: [] }));
  assert.equal(r.resultat, null);
  assert.equal(r.campagne.journal.at(-1).type, 'activite');
  assert.equal(r.campagne.journal.at(-1).resultat, null);
  // Une compétence passée par l'appelant est testée normalement (ex. Revenus avec un skill choisi).
  const r2 = resoudreActiviteEntreMissions(c, { activiteId: 'income', participant: { id: 'leo', competences: { Tir: 45 }, carac: {} }, competence: 'Tir' }, desScriptes({ d100: [20] }));
  assert.equal(r2.resultat.reussi, true);
  assert.equal(r2.resultat.seuil, 45);
});

test('état partiel : champs facultatifs absents (journal, influencePersonnelle, contacts) lus comme vides', () => {
  const c = definirPatron({}, { nom: 'P', faction: 'mechanicus' }); // état sans journal
  assert.equal(c.influencePatron['mechanicus'], 2); // +2, Core p. 42
  assert.equal(c.journal.length, 1);
  const c2 = ajusterInfluencePatron({}, 'mechanicus', -1, 'test'); // sans journal ni influencePatron
  assert.equal(c2.influencePatron['mechanicus'], -1);
  assert.equal(c2.journal.length, 1);
  const c3 = verifierErosionContacts({ contacts: [{ id: 'contact-1', nom: 'A', factionId: 'mechanicus', persoId: 'leo', influence: -1 }] }, { persoId: 'leo', factionId: 'mechanicus' });
  assert.equal(c3.journal.at(-1).erosion, false); // un seul contact négatif : pas d'érosion
  const c4 = consoliderInfluence({ contacts: [
    { id: 'a', nom: 'A', factionId: 'mechanicus', persoId: 'leo', influence: 1 },
    { id: 'b', nom: 'B', factionId: 'mechanicus', persoId: 'leo', influence: 1 },
    { id: 'c', nom: 'C', factionId: 'mechanicus', persoId: 'leo', influence: 1 }
  ] }, { persoId: 'leo', factionId: 'mechanicus' }); // sans journal ni influencePersonnelle
  assert.equal(c4.influencePersonnelle['leo']['mechanicus'], 1);
  assert.deepEqual(c4.contacts.map(x => x.influence), [0, 0, 0]);
});
