// Imperium Maledictum : extensions Macharian Requisition Guide (MRG) du moteur de campagne.
// Valeurs vérifiées contre macharian.txt (page PDF = page imprimée, citée en commentaire) :
// Boons/Liabilities du Patron MRG p. 109-112 ; Patron pré-tiré Auditor Apsilon Decantus
// MRG p. 123-124 (table d10 p. 124) ; activités d'entre-missions MRG p. 15, 113-114 (table
// des audits p. 114) ; Mercenaires (Hirelings) MRG p. 97-98, profils p. 99-103 ; services
// voidship MRG p. 89-92 ; Medicae MRG p. 104-105 (variante MRG, Core p. 156-157 inchangé) ;
// communications MRG p. 107 ; recherche d'archives MRG p. 108 ; légalité locale MRG p. 117 ;
// complications véhicules MRG p. 121. Alignements de tableaux lus dans macharian.raw.txt.
// Tarifs en affichage seul (zéro calcul d'économie), activités sans XP.
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import {
  BOONS_PATRON, LIABILITIES_PATRON, ACTIVITES_ENTRE_MISSIONS,
  PATRON_APSILON_DECANTUS, PATRONS_PREDEFINIS, TABLE_BOONS_LIABILITES_DECANTUS,
  TABLE_AUDIT_INDEPENDANT, RECOMPENSES_AUDIT_INDEPENDANT,
  TARIFS_HIRELINGS, TABLE_LOYAUTE_HIRELING, MODIFICATEURS_LOYAUTE_HIRELING,
  TABLE_TYPES_VOIDSHIP, TABLE_TARIFS_VOIDSHIP,
  TABLE_RENCONTRES_PASSAGERS, TABLE_RENCONTRES_VAISSEAUX, TABLE_RENCONTRES_WARP,
  TABLES_MEDICAE_MRG, TABLE_SERVICES_COMMS, TABLE_LEGALITE_LOCALE, TABLE_COMPLICATIONS_VEHICULE,
  TABLES_MRG,
  consulterBoon, consulterLiability, consulterActivite, consulterAuditIndependant,
  consulterTypeHireling, consulterLoyauteHireling, consulterTableMRG,
  creerCampagne, definirPatron, definirPatronPredefini,
  ajusterInfluencePersonnelle, ajouterHireling, ajusterLoyauteHireling, clampLoyaute,
  tirerTableMRG, delaiRechercheArchive, resoudreActiviteEntreMissions
} from '../../../imperium/campagne.js';

/** Fournisseur de dés scriptés : un appel par dé ; dé manquant -> RangeError. */
function desScriptes({ d100 = [], lancers = [] } = {}) {
  const jets = [...d100];
  const des = [...lancers];
  return {
    d100(meta) {
      const e = jets.shift();
      if (e === undefined) throw new RangeError(`d100 non scripté demandé (${JSON.stringify(meta)})`);
      return typeof e === 'number' ? e : { jet: e };
    },
    lancer(expression, meta) {
      if (String(expression).trim() !== '1d10') throw new RangeError(`lancer non scripté demandé (${expression})`);
      const e = des.shift();
      if (e === undefined) throw new RangeError(`1d10 non scripté demandé (${JSON.stringify(meta)})`);
      return e;
    },
    restants: () => jets.length + des.length
  };
}

// ---------------------------------------------------------------------------
// Boons et Liabilities MRG (p. 109-112)
// ---------------------------------------------------------------------------

test('BOONS_PATRON MRG : les 11 Boons p. 109-110 avec leurs deltas, plus 2 Boons de référence Core sans delta', () => {
  const ids = BOONS_PATRON.map(b => b.id);
  for (const attendu of ['appropriator', 'deathly-congregation', 'guild-factor', 'munitioneer',
    'patron-of-artisans', 'pattern-holder', 'personal-library', 'repair-bay', 'solars-as-abstraction',
    'supply-line-audit', 'void-logistician']) {
    assert.ok(ids.includes(attendu), `Boon MRG manquant : ${attendu}`);
  }
  // p. 109 : sans delta d'Influence.
  for (const id of ['appropriator', 'deathly-congregation', 'guild-factor', 'pattern-holder', 'personal-library', 'repair-bay', 'solars-as-abstraction']) {
    assert.equal(consulterBoon(id).influenceDelta, undefined, id);
    assert.equal(consulterBoon(id).source, 'MRG p. 109'.replace('109', id === 'pattern-holder' || id === 'personal-library' || id === 'repair-bay' || id === 'solars-as-abstraction' ? '110' : '109'));
  }
  // p. 110 : deltas d'Influence.
  assert.deepEqual(
    (({ id, faction, influenceDelta, source }) => ({ id, faction, influenceDelta, source }))(consulterBoon('munitioneer')),
    { id: 'munitioneer', faction: 'administratum', influenceDelta: +1, source: 'MRG p. 110' } // Adeptus Administratum +1
  );
  // Departmento Munitorum = branche de l'Administratum (Core p. 18) : FACTIONS_IMPERIUM ne le
  // distingue pas, le delta vise donc 'administratum' (documenté dans le resume).
  assert.deepEqual(
    (({ id, faction, influenceDelta, source }) => ({ id, faction, influenceDelta, source }))(consulterBoon('patron-of-artisans')),
    { id: 'patron-of-artisans', faction: 'administratum', influenceDelta: +1, source: 'MRG p. 110' }
  );
  assert.match(consulterBoon('patron-of-artisans').resume, /Departmento Munitorum/);
  // p. 110 : l'équipement fourni commence avec une Singularité aléatoire (positive, p. 118-120),
  // pas un Défaut (le Défaut aléatoire est le handicap Scraping the Barrel, p. 111).
  assert.match(consulterBoon('patron-of-artisans').resume, /Singularité aléatoire/);
  assert.doesNotMatch(consulterBoon('patron-of-artisans').resume, /Défaut/);
  assert.match(consulterLiability('scraping-the-barrel').resume, /Défaut aléatoire/);
  // p. 110 : Solars as Abstraction, l'objet reçu peut être de n'importe quelle disponibilité.
  assert.match(consulterBoon('solars-as-abstraction').resume, /quelle que soit sa disponibilité/);
  // p. 110 : Munitioneer, spécialisations Tir (Arme longue) ou Tir (Pistolet).
  assert.match(consulterBoon('munitioneer').resume, /Tir \(Arme longue\) ou Tir \(Pistolet\)/);
  assert.deepEqual(
    (({ id, faction, influenceDelta }) => ({ id, faction, influenceDelta }))(consulterBoon('supply-line-audit')),
    { id: 'supply-line-audit', faction: 'administratum', influenceDelta: +2 } // +2, p. 110
  );
  assert.deepEqual(
    (({ id, faction, influenceDelta }) => ({ id, faction, influenceDelta }))(consulterBoon('void-logistician')),
    { id: 'void-logistician', faction: 'flotte-imperiale', influenceDelta: +1 } // Imperial Fleet +1, p. 110
  );
  // Boons de référence sans delta ajoutés pour cohérence avec Decantus (MRG p. 124).
  assert.equal(consulterBoon('data-vault-access').influenceDelta, undefined);
  assert.equal(consulterBoon('data-vault-access').source, 'Core p. 31');
  assert.equal(consulterBoon('tithe-inspection').influenceDelta, undefined);
  assert.equal(consulterBoon('tithe-inspection').source, 'Core p. 18');
});

test('LIABILITIES_PATRON MRG : les 10 Liabilities p. 111-112 avec leurs deltas', () => {
  const ids = LIABILITIES_PATRON.map(l => l.id);
  for (const attendu of ['all-consuming-task', 'dubious-procurement', 'filed-in-triplicate', 'meat-grinder',
    'mistreatment-of-the-machine-spirit', 'scraping-the-barrel', 'smuggler', 'unclean-provenance',
    'under-audit', 'void-renegade']) {
    assert.ok(ids.includes(attendu), `Liability MRG manquante : ${attendu}`);
  }
  // p. 111 : sans delta sauf Mistreatment of the Machine Spirit.
  for (const id of ['all-consuming-task', 'dubious-procurement', 'filed-in-triplicate', 'meat-grinder', 'scraping-the-barrel']) {
    assert.equal(consulterLiability(id).influenceDelta, undefined, id);
    assert.equal(consulterLiability(id).source, 'MRG p. 111');
  }
  // p. 111 : Filed in Triplicate, jusqu'à trois tentatives pour réussir UN test Difficile (-10),
  // chaque échec renvoyant la paperasse à resoumettre (et non trois tests exigés).
  assert.match(consulterLiability('filed-in-triplicate').resume, /trois tentatives pour réussir un test Difficile \(-10\)/);
  assert.match(consulterLiability('filed-in-triplicate').resume, /resoumettre/);
  assert.deepEqual(
    (({ id, faction, influenceDelta }) => ({ id, faction, influenceDelta }))(consulterLiability('mistreatment-of-the-machine-spirit')),
    { id: 'mistreatment-of-the-machine-spirit', faction: 'mechanicus', influenceDelta: -1 } // Mechanicus -1, p. 111
  );
  // p. 112.
  for (const id of ['smuggler', 'unclean-provenance']) {
    assert.equal(consulterLiability(id).influenceDelta, undefined, id);
    assert.equal(consulterLiability(id).source, 'MRG p. 112');
  }
  assert.deepEqual(
    (({ id, faction, influenceDelta }) => ({ id, faction, influenceDelta }))(consulterLiability('under-audit')),
    { id: 'under-audit', faction: 'administratum', influenceDelta: -1 } // Administratum -1, p. 112
  );
  assert.deepEqual(
    (({ id, faction, influenceDelta }) => ({ id, faction, influenceDelta }))(consulterLiability('void-renegade')),
    { id: 'void-renegade', faction: 'flotte-imperiale', influenceDelta: -2 } // Imperial Fleet -2, p. 112
  );
});

test('les Boons/Liabilities MRG s\'appliquent via definirPatron comme les entrées Core/PL', () => {
  let c = definirPatron(creerCampagne(), { nom: 'P', faction: 'administratum', boons: ['supply-line-audit', 'munitioneer'], liabilities: ['under-audit', 'mistreatment-of-the-machine-spirit', 'void-renegade'] });
  // +2 base Administratum (Core p. 42) +2 audit +1 munitionnaire -1 under audit = +4 ; Mechanicus -1 ; Flotte -2.
  assert.equal(c.influencePatron['administratum'], 4);
  assert.equal(c.influencePatron['mechanicus'], -1);
  assert.equal(c.influencePatron['flotte-imperiale'], -2);
});

// ---------------------------------------------------------------------------
// Patron pré-tiré : Auditor Apsilon Decantus (MRG p. 123-124)
// ---------------------------------------------------------------------------

test('PATRON_APSILON_DECANTUS : fiche p. 123-124 et Influence résultante p. 124', () => {
  assert.deepEqual(PATRONS_PREDEFINIS.map(p => p.id), ['auditor-apsilon-decantus']);
  assert.deepEqual(
    (({ id, nom, faction, devoir, motivation, comportement, solde }) => ({ id, nom, faction, devoir, motivation, comportement, solde }))(PATRON_APSILON_DECANTUS),
    { id: 'auditor-apsilon-decantus', nom: 'Auditor Apsilon Decantus', faction: 'administratum', devoir: 'Tithe Prefectus', motivation: 'Materiel', comportement: 'Sombre', solde: 'standard' }
  );
  assert.deepEqual([...PATRON_APSILON_DECANTUS.boons], ['data-vault-access', 'supply-line-audit', 'tithe-inspection']);
  assert.deepEqual([...PATRON_APSILON_DECANTUS.liabilities], ['all-consuming-task', 'known-meddler', 'enemy']);
  assert.deepEqual(PATRON_APSILON_DECANTUS.influenceResultante, { administratum: 2, mechanicus: -1, 'astra-militarum': -1 }); // p. 124
  // Application : +2 base (Core p. 42) +2 Supply Line Audit -2 Enemy (Administratum) = +2 ;
  // Known Meddler -1 Mechanicus et -1 Astra Militarum (p. 124).
  const c = definirPatronPredefini(creerCampagne());
  assert.equal(c.patron.nom, 'Auditor Apsilon Decantus');
  assert.deepEqual(c.influencePatron, { administratum: 2, mechanicus: -1, 'astra-militarum': -1 });
  assert.deepEqual(c.influencePatron, PATRON_APSILON_DECANTUS.influenceResultante);
  assert.equal(c.journal.at(-1).type, 'influence-patron'); // ajustements journalisés
  assert.throws(() => definirPatronPredefini(creerCampagne(), 'inconnu'), RangeError);
});

test('TABLE_BOONS_LIABILITES_DECANTUS : table d10 p. 124, 5 entrées couvrant 1-10', () => {
  assert.equal(TABLE_BOONS_LIABILITES_DECANTUS.length, 5);
  for (let j = 1; j <= 10; j++) {
    const t = tirerTableMRG('boons-liabilities-decantus', { jet: j });
    assert.ok(j >= t.entree.min && j <= t.entree.max);
    assert.equal(t.entree.page, 124);
    assert.equal(typeof t.entree.boon.id, 'string');
    assert.equal(typeof t.entree.liability.id, 'string');
  }
  assert.equal(tirerTableMRG('boons-liabilities-decantus', { jet: 1 }).entree.boon.id, 'administratum-censorium'); // 1-2, Core p. 29
  assert.equal(tirerTableMRG('boons-liabilities-decantus', { jet: 2 }).entree.liability.id, 'data-addict'); // Core p. 38
  assert.equal(tirerTableMRG('boons-liabilities-decantus', { jet: 5 }).entree.boon.id, 'clerk-cadre'); // 5-6, Core p. 31
  assert.equal(tirerTableMRG('boons-liabilities-decantus', { jet: 8 }).entree.liability.id, 'shaky-authority'); // 7-8, Core p. 41
  assert.equal(tirerTableMRG('boons-liabilities-decantus', { jet: 9 }).entree.boon.id, 'void-logistician'); // 9-10, MRG p. 110
  assert.equal(tirerTableMRG('boons-liabilities-decantus', { jet: 10 }).entree.liability.id, 'tithe-obsessed'); // Core p. 41
  // Tirage via le fournisseur injecté (d10) quand le jet n'est pas fourni.
  const t = tirerTableMRG('boons-liabilities-decantus', {}, desScriptes({ lancers: [7] }));
  assert.equal(t.jet, 7);
  assert.equal(t.entree.boon.id, 'munitorum-surplus'); // 7-8, Core p. 33
  assert.throws(() => tirerTableMRG('boons-liabilities-decantus', {}, desScriptes()), RangeError); // dé manquant
  assert.throws(() => tirerTableMRG('inconnue', { jet: 5 }), RangeError);
});

// ---------------------------------------------------------------------------
// Activités MRG (p. 15, 113-114) et table d'audit (p. 114)
// ---------------------------------------------------------------------------

test('ACTIVITES_ENTRE_MISSIONS MRG : les 5 activités p. 15, 113-114', () => {
  const ids = ACTIVITES_ENTRE_MISSIONS.map(a => a.id);
  for (const attendu of ['study-book', 'high-risk-income', 'independent-audit', 'modify-vehicle', 'vehicle-practice']) {
    assert.ok(ids.includes(attendu), `activité MRG manquante : ${attendu}`);
  }
  // Study Book (p. 15) : sans test, Avantage unique non cumulable, hors XP.
  const study = consulterActivite('study-book');
  assert.equal(study.competence, null);
  assert.equal(study.difficulte, null);
  assert.equal(study.avantageUnique, true);
  assert.equal(study.source, 'MRG p. 15');
  // High Risk Income (p. 113-114) : malus volontaire -10 à -40, blessure critique garantie.
  const hri = consulterActivite('high-risk-income');
  assert.deepEqual(hri.malusVolontaire, { min: -40, max: -10, pas: 10, gainParDR: '100 solaires (affichage seul)' });
  assert.equal(hri.blessureCritiqueGarantie, true);
  assert.equal(hri.source, 'MRG p. 113-114');
  // Independent Audit (p. 114) : Logique Intermédiaire (+0), prérequis Influence >= +4 Administratum.
  const audit = consulterActivite('independent-audit');
  assert.equal(audit.competence, 'Logique');
  assert.equal(audit.carac, 'Int');
  assert.equal(audit.difficulte, 'intermediaire'); // Challenging (+0), p. 114
  assert.deepEqual(audit.prerequisInfluence, { factionId: 'administratum', min: 4 });
  assert.equal(audit.tableResultats, 'audit-independant');
  // Modify Vehicle (p. 114) : Tech (Ingénierie) Intermédiaire (+0), 3 modifications.
  const mod = consulterActivite('modify-vehicle');
  assert.equal(mod.competence, 'Tech (Ingénierie)');
  assert.equal(mod.difficulte, 'intermediaire');
  assert.deepEqual(mod.modifications.map(x => x.id), ['plaques-de-blindage', 'point-d-ancrage', 'reglage-performance']);
  // Vehicle Practice (p. 114) : Pilotage Ardu (-20), réserve de +1 DR par succès.
  const vp = consulterActivite('vehicle-practice');
  assert.equal(vp.competence, 'Pilotage');
  assert.equal(vp.carac, 'Ag');
  assert.equal(vp.difficulte, 'ardu'); // Hard (-20), p. 114
  assert.equal(vp.reserveDR, true);
});

test('TABLE_AUDIT_INDEPENDANT : 5 paliers de DR (MRG p. 114) et récompenses', () => {
  assert.equal(TABLE_AUDIT_INDEPENDANT.length, 5);
  assert.equal(consulterAuditIndependant(-3).id, 'ligne-franchie'); // -1 ou moins
  assert.equal(consulterAuditIndependant(-1).id, 'ligne-franchie');
  assert.equal(consulterAuditIndependant(0).id, 'audit-incomplet');
  assert.equal(consulterAuditIndependant(1).id, 'impropriete-mysterieuse'); // 1-2
  assert.equal(consulterAuditIndependant(2).id, 'impropriete-mysterieuse');
  assert.equal(consulterAuditIndependant(3).id, 'resultats-positifs'); // 3-4
  assert.equal(consulterAuditIndependant(4).id, 'resultats-positifs');
  assert.equal(consulterAuditIndependant(5).id, 'resultats-exceptionnels'); // 5+
  assert.equal(consulterAuditIndependant(12).id, 'resultats-exceptionnels');
  assert.ok(TABLE_AUDIT_INDEPENDANT.every(e => e.page === 114));
  assert.throws(() => consulterAuditIndependant('x'), RangeError);
  assert.equal(RECOMPENSES_AUDIT_INDEPENDANT.length, 4); // 4 récompenses au choix, p. 114
  // p. 114 : « For a successful audit, choose one » -> tout audit réussi (1-2 et 3-4) rapporte
  // UNE récompense au choix ; « Fantastic Results » (5+) en rapporte deux.
  assert.match(consulterAuditIndependant(1).resume, /une récompense au choix parmi RECOMPENSES_AUDIT_INDEPENDANT/);
  assert.match(consulterAuditIndependant(2).resume, /une récompense au choix parmi RECOMPENSES_AUDIT_INDEPENDANT/);
  assert.match(consulterAuditIndependant(3).resume, /une récompense au choix parmi RECOMPENSES_AUDIT_INDEPENDANT/);
  assert.match(consulterAuditIndependant(4).resume, /une récompense au choix parmi RECOMPENSES_AUDIT_INDEPENDANT/);
  assert.match(consulterAuditIndependant(5).resume, /deux récompenses au choix parmi RECOMPENSES_AUDIT_INDEPENDANT/);
  assert.doesNotMatch(consulterAuditIndependant(-1).resume, /récompense/); // audit échoué : aucune
  assert.doesNotMatch(consulterAuditIndependant(0).resume, /récompense/);
});

test('resoudreActiviteEntreMissions fonctionne sur les activités MRG (étude sans test, audit avec test)', () => {
  const c = creerCampagne();
  // study-book : aucun dé consommé, resultat null (p. 15).
  const r1 = resoudreActiviteEntreMissions(c, { activiteId: 'study-book', participant: { id: 'leo', competences: {}, carac: {} } }, desScriptes());
  assert.equal(r1.resultat, null);
  assert.equal(r1.campagne.journal.at(-1).type, 'activite');
  assert.equal(r1.campagne.journal.at(-1).resultat, null);
  // independent-audit : test de Logique (seuil depuis la carac Int de repli), Intermédiaire (+0), p. 114.
  const r2 = resoudreActiviteEntreMissions(c, { activiteId: 'independent-audit', participant: { id: 'leo', competences: { Logique: 45 }, carac: { Int: 30 } } }, desScriptes({ d100: [20] }));
  assert.equal(r2.resultat.reussi, true);
  assert.equal(r2.resultat.dr, 2); // 45 - 20 = 25 -> 2 DR + succès, p. 188
  assert.equal(r2.resultat.difficulte, 'intermediaire');
  assert.equal(consulterAuditIndependant(r2.resultat.dr).id, 'impropriete-mysterieuse'); // 1-2, p. 114
  // modify-vehicle : Tech (Ingénierie) Intermédiaire (+0), p. 114.
  const r3 = resoudreActiviteEntreMissions(c, { activiteId: 'modify-vehicle', participant: { id: 'leo', competences: { 'Tech (Ingénierie)': 50 }, carac: { Int: 30 } } }, desScriptes({ d100: [50] }));
  assert.equal(r3.resultat.reussi, true);
  assert.equal(r3.resultat.dr, 0); // 50 - 50, réussi avec 0 DR
  // vehicle-practice : Pilotage Ardu (-20), p. 114.
  const r4 = resoudreActiviteEntreMissions(c, { activiteId: 'vehicle-practice', participant: { id: 'leo', competences: { Pilotage: 60 }, carac: { Ag: 40 } } }, desScriptes({ d100: [80] }));
  assert.equal(r4.resultat.reussi, false); // seuil effectif 40, jet 80
  assert.equal(r4.resultat.difficulte, 'ardu');
});

// ---------------------------------------------------------------------------
// Mercenaires (Hirelings) : tarifs p. 97, loyauté -5..+5 p. 98
// ---------------------------------------------------------------------------

test('TARIFS_HIRELINGS : 9 types et tarifs par mission (MRG p. 97, affichage seul)', () => {
  assert.deepEqual(TARIFS_HIRELINGS.map(t => t.id), [
    'astropath', 'fence', 'hired-muscle', 'infiltrator', 'local-guide',
    'medicae-professional', 'pilot', 'sanctioned-psyker', 'scholar'
  ]);
  // Tarifs p. 97 (alignement lu dans macharian.raw.txt, l'extraction -layout décale les coûts).
  assert.deepEqual(TARIFS_HIRELINGS.map(t => t.tarif), ['5 000', '100 + %', '500', '700', '100', '600', '500', '1 500', '600']);
  assert.deepEqual(TARIFS_HIRELINGS.map(t => t.profilPage), [99, 99, 100, 101, 101, 102, 102, 103, 103]); // profils p. 99-103
  assert.ok(TARIFS_HIRELINGS.every(t => t.page === 97));
  assert.equal(consulterTypeHireling('fence').nom, 'Receleur'); // « Fence » p. 99 : vente de biens volés ou illicites
  assert.throws(() => consulterTypeHireling('inconnu'), RangeError);
});

test('TABLE_LOYAUTE_HIRELING : 11 paliers de -5 à +5 (MRG p. 98) et MODIFICATEURS_LOYAUTE_HIRELING', () => {
  assert.deepEqual(TABLE_LOYAUTE_HIRELING.map(e => e.niveau), [5, 4, 3, 2, 1, 0, -1, -2, -3, -4, -5]);
  assert.equal(consulterLoyauteHireling(0).comportement.includes('raisonnables'), true);
  assert.equal(consulterLoyauteHireling(5).comportement.includes('allié permanent'), true);
  assert.equal(consulterLoyauteHireling(-5).comportement.includes('trahir'), true);
  assert.throws(() => consulterLoyauteHireling(6), RangeError);
  assert.throws(() => consulterLoyauteHireling(-6), RangeError);
  // Modificateurs p. 98 : +1/+1/+2/+1 et -1/-2/-2/-2.
  assert.deepEqual(MODIFICATEURS_LOYAUTE_HIRELING.map(m => [m.id, m.delta]), [
    ['paiement-a-temps', +1], ['paiement-augmente', +1], ['vie-sauvee', +2], ['alignement-moral', +1],
    ['paiement-en-retard', -1], ['antagonisme', -2], ['remuneration-insuffisante', -2], ['acte-contre-moral', -2]
  ]);
  assert.equal(clampLoyaute(9), 5);
  assert.equal(clampLoyaute(-9), -5);
  assert.equal(clampLoyaute(3), 3);
});

test('ajouterHireling / ajusterLoyauteHireling : loyauté à 0 ou alignée sur l\'Influence de faction (MRG p. 98), bornée -5..+5', () => {
  // Champ facultatif absent : hirelings lu comme [] au point de lecture.
  let c = creerCampagne();
  assert.equal(c.hirelings, undefined);
  c = ajouterHireling(c, { nom: 'Vex', type: 'hired-muscle' });
  assert.equal(c.hirelings.length, 1);
  assert.equal(c.hirelings[0].id, 'hireling-1');
  assert.equal(c.hirelings[0].loyaute, 0); // départ à 0, p. 98
  assert.equal(c.journal.at(-1).type, 'hireling');
  // Aligné sur l'Influence du Patron avec la faction liée (ex. +2 Mechanicus -> +2, p. 98).
  c = definirPatron(c, { nom: 'Magos', faction: 'mechanicus' }); // +2 Mechanicus, Core p. 42
  c = ajouterHireling(c, { nom: 'Tech-prêtre', type: 'scholar', factionId: 'mechanicus' });
  assert.equal(c.hirelings[1].loyaute, 2);
  // Aligné sur l'Influence personnelle du personnage avec la faction liée quand elle est supérieure.
  c = ajusterInfluencePersonnelle(c, 'leo', 'mechanicus', +4, 'mission'); // +4 perso
  c = ajouterHireling(c, { nom: 'Astropath', type: 'astropath', factionId: 'mechanicus', persoId: 'leo' });
  assert.equal(c.hirelings[2].loyaute, 4); // max(Influence Patron +2, Influence perso +4), p. 98
  // loyaute explicite prioritaire, bornée.
  c = ajouterHireling(c, { nom: 'Pilote', type: 'pilot', loyaute: 9 });
  assert.equal(c.hirelings[3].loyaute, 5); // borné à +5
  c = ajouterHireling(c, { nom: 'Passeur', type: 'fence', loyaute: -12 });
  assert.equal(c.hirelings[4].loyaute, -5); // borné à -5
  // Ajustements bornés et journalisés (p. 98).
  c = ajusterLoyauteHireling(c, 'hireling-1', +2, 'vie-sauvee');
  assert.equal(c.hirelings[0].loyaute, 2);
  c = ajusterLoyauteHireling(c, 'hireling-1', +9, 'paiement-augmente');
  assert.equal(c.hirelings[0].loyaute, 5); // borné
  c = ajusterLoyauteHireling(c, 'hireling-1', -20, 'antagonisme');
  assert.equal(c.hirelings[0].loyaute, -5); // borné
  const j = c.journal.at(-1);
  assert.equal(j.type, 'loyaute-hireling');
  assert.deepEqual([j.hirelingId, j.delta, j.avant, j.apres, j.motif], ['hireling-1', -20, 5, -5, 'antagonisme']);
  assert.throws(() => ajusterLoyauteHireling(c, 'hireling-99', +1), RangeError);
  assert.throws(() => ajouterHireling(c, { nom: 'X', type: 'inconnu' }), RangeError);
  assert.throws(() => ajouterHireling(c, { type: 'pilot' }), RangeError); // nom requis
  assert.throws(() => ajouterHireling(c, { nom: 'X', type: 'pilot', factionId: 'mars' }), RangeError);
  // Entrée non mutée.
  const avant = JSON.stringify(c);
  ajouterHireling(c, { nom: 'Y', type: 'pilot' });
  ajusterLoyauteHireling(c, 'hireling-1', +1, 'x');
  assert.equal(JSON.stringify(c), avant);
  // 100 % sérialisable JSON.
  assert.deepEqual(JSON.parse(JSON.stringify(c)), c);
});

test('ajouterHireling : une Influence de faction négative enregistrée n\'est pas écrasée par un 0 par défaut (MRG p. 98)', () => {
  // Apsilon Decantus : Mechanicus -1 (p. 124) ; sans persoId, la Loyauté démarre à -1, pas à 0.
  let c = definirPatronPredefini(creerCampagne());
  assert.equal(c.influencePatron['mechanicus'], -1);
  c = ajouterHireling(c, { nom: 'Tech-prêtre', type: 'scholar', factionId: 'mechanicus' });
  assert.equal(c.hirelings[0].loyaute, -1);
  // Influence personnelle négative seule (aucune entrée Patron pour la faction) : idem.
  c = creerCampagne();
  c = ajusterInfluencePersonnelle(c, 'leo', 'mechanicus', -3, 'mission');
  c = ajouterHireling(c, { nom: 'Pilote', type: 'pilot', factionId: 'mechanicus', persoId: 'leo' });
  assert.equal(c.hirelings[0].loyaute, -3);
  // Aucune Influence enregistrée pour la faction : départ à 0 (p. 98).
  c = ajouterHireling(c, { nom: 'Guide', type: 'local-guide', factionId: 'astra-militarum' });
  assert.equal(c.hirelings[1].loyaute, 0);
  // Patron et perso tous deux enregistrés : la plus haute des deux l'emporte (ex. +2 Patron, -3 perso -> +2).
  c = definirPatron(c, { nom: 'Magos', faction: 'mechanicus' }); // +2 Mechanicus, Core p. 42
  c = ajouterHireling(c, { nom: 'Astropath', type: 'astropath', factionId: 'mechanicus', persoId: 'leo' });
  assert.equal(c.hirelings[2].loyaute, 2);
});

// ---------------------------------------------------------------------------
// Voidship (MRG p. 89-92)
// ---------------------------------------------------------------------------

test('TABLE_TYPES_VOIDSHIP : 1d10, modificateurs de transit de +20 à -20 (MRG p. 89)', () => {
  assert.equal(TABLE_TYPES_VOIDSHIP.length, 10);
  assert.deepEqual(TABLE_TYPES_VOIDSHIP.map(e => e.modifTransit), [+20, +15, +10, +5, 0, 0, -5, -10, -15, -20]);
  assert.deepEqual(TABLE_TYPES_VOIDSHIP.map(e => [e.min, e.max]), [[1, 1], [2, 2], [3, 3], [4, 4], [5, 5], [6, 6], [7, 7], [8, 8], [9, 9], [10, 10]]);
  assert.equal(tirerTableMRG('types-voidship', { jet: 1 }).entree.id, 'transport-marchand'); // +20
  assert.equal(tirerTableMRG('types-voidship', { jet: 10 }).entree.modifTransit, -20); // cuirassé
  // Tirage via d10 injecté.
  const t = tirerTableMRG('types-voidship', {}, desScriptes({ lancers: [7] }));
  assert.equal(t.jet, 7);
  assert.equal(t.entree.id, 'vaisseau-noir-telepathica'); // -5, p. 89
  assert.throws(() => tirerTableMRG('types-voidship', {}, desScriptes()), RangeError);
  assert.throws(() => consulterTableMRG('types-voidship', 11), RangeError);
});

test('TABLE_TARIFS_VOIDSHIP : 4 qualités de passage (MRG p. 89), note ÷10 en intra-système', () => {
  assert.deepEqual(TABLE_TARIFS_VOIDSHIP.map(q => q.id), ['pauvre', 'standard', 'bon', 'excellent']);
  assert.deepEqual(TABLE_TARIFS_VOIDSHIP.map(q => q.cout), [5000, 10000, 50000, 100000]); // p. 89
  assert.ok(TABLE_TARIFS_VOIDSHIP.every(q => q.coutIntraSystemeDivisePar === 10)); // note p. 89 : ÷10 en intra-système
  assert.ok(TABLE_TARIFS_VOIDSHIP.every(q => q.page === 89));
});

test('tables d100 des rencontres : 20 entrées chacune couvrant 1-100 (MRG p. 90, 91, 92)', () => {
  for (const [nom, table] of [['rencontres-passagers', TABLE_RENCONTRES_PASSAGERS], ['rencontres-vaisseaux', TABLE_RENCONTRES_VAISSEAUX], ['rencontres-warp', TABLE_RENCONTRES_WARP]]) {
    assert.equal(table.length, 20, nom);
    for (let j = 1; j <= 100; j++) {
      const e = consulterTableMRG(nom, j);
      assert.ok(j >= e.min && j <= e.max, `trou ${j} sur ${nom}`);
    }
  }
  // Alignements lus dans macharian.raw.txt (l'extraction -layout décale les plages p. 90-92).
  assert.equal(consulterTableMRG('rencontres-passagers', 1).id, 'epaves-humaines'); // 01-05, p. 90
  assert.equal(consulterTableMRG('rencontres-passagers', 55).id, 'tech-pretre'); // 51-55, p. 90
  assert.equal(consulterTableMRG('rencontres-passagers', 100).id, 'space-marine'); // 96-00, p. 90
  assert.equal(consulterTableMRG('rencontres-vaisseaux', 6).id, 'space-hulk'); // 06-10, p. 91
  assert.equal(consulterTableMRG('rencontres-vaisseaux', 95).id, 'grele-de-meteorites'); // 91-95, p. 91
  assert.equal(consulterTableMRG('rencontres-vaisseaux', 100).id, 'fretier'); // 96-00, p. 91
  assert.equal(consulterTableMRG('rencontres-warp', 10).id, 'manifestation-demoniaque'); // 06-10, p. 92
  assert.equal(consulterTableMRG('rencontres-warp', 60).id, 'leviathan-warp'); // 56-60, p. 92
  assert.equal(consulterTableMRG('rencontres-warp', 100).id, 'tremblement-du-geller'); // 96-00, p. 92
  // Tirage d100 via le fournisseur injecté.
  const t = tirerTableMRG('rencontres-warp', {}, desScriptes({ d100: [42] }));
  assert.equal(t.jet, 42);
  assert.equal(t.entree.id, 'infini-tordu'); // 41-45, p. 92
  assert.throws(() => tirerTableMRG('rencontres-warp', {}, desScriptes()), RangeError);
  assert.throws(() => consulterTableMRG('rencontres-warp', 0), RangeError);
  // p. 92, 16-20 : test de Discipline ou état Sonné (ETATS 'sonne', regles.js) ; id sans coquille.
  assert.match(consulterTableMRG('rencontres-warp', 16).resume, /état Sonné/);
  assert.doesNotMatch(consulterTableMRG('rencontres-warp', 16).resume, /Sonner/);
  assert.equal(consulterTableMRG('rencontres-warp', 86).id, 'lueur-irreelle'); // 86-90, p. 92
  // p. 90 : « Épaves humaines » sans espace initiale ; « Combinaisons tachées » avec l'espace.
  assert.equal(consulterTableMRG('rencontres-passagers', 1).nom, 'Épaves humaines');
  assert.match(consulterTableMRG('rencontres-passagers', 11).resume, /Combinaisons tachées/);
});

// ---------------------------------------------------------------------------
// Medicae MRG (p. 104-105) : 4 qualités x 7 actes, variante MRG sans écraser Core p. 157
// ---------------------------------------------------------------------------

test('TABLES_MEDICAE_MRG : 4 qualités (pauvre/standard/bon/excellent) x 7 actes (MRG p. 104-105)', () => {
  assert.deepEqual(Object.keys(TABLES_MEDICAE_MRG), ['pauvre', 'standard', 'bon', 'excellent']);
  for (const qualite of Object.keys(TABLES_MEDICAE_MRG)) {
    const actes = TABLES_MEDICAE_MRG[qualite];
    assert.equal(actes.length, 7, qualite);
    assert.deepEqual(actes.map(a => a.id), ['soigner-blessures', 'traiter-maladie', 'soins-de-fortune', 'os-casse-mineur', 'os-casse-majeur', 'amputation', 'installation-augmetique']);
  }
  // Coûts et difficultés p. 104 (pauvre) : libellés livre -> ids DIFFICULTES (regles.js p. 188).
  const pauvre = TABLES_MEDICAE_MRG.pauvre;
  assert.equal(pauvre[0].cout, '100'); // Soigner les blessures
  assert.equal(pauvre[0].test.difficulte, 'intermediaire'); // Challenging (+0)
  assert.match(pauvre[0].issueTypique, /3 blessures/);
  assert.equal(pauvre[1].cout, '25-125'); // Traiter une maladie, coût variable p. 104
  assert.equal(pauvre[3].test.difficulte, 'difficile'); // Broken Bone (Minor), Difficult (-10)
  assert.equal(pauvre[4].cout, '200'); // Broken Bone (Major)
  assert.equal(pauvre[4].delaiRetrait, 'deux semaines');
  assert.equal(pauvre[5].test.difficulte, 'ardu'); // Amputation, Hard (-20)
  assert.equal(pauvre[6].cout, '300 + coût de l\'augmétique');
  assert.equal(pauvre[6].test.competence, 'Tech (Augmétiques)');
  // p. 105 (standard/bon/excellent).
  assert.equal(TABLES_MEDICAE_MRG.standard[0].cout, '200');
  assert.equal(TABLES_MEDICAE_MRG.standard[0].test.difficulte, 'accessible'); // Routine (+20)
  assert.equal(TABLES_MEDICAE_MRG.standard[1].cout, '50-250');
  assert.equal(TABLES_MEDICAE_MRG.bon[0].cout, '600');
  assert.match(TABLES_MEDICAE_MRG.bon[0].issueTypique, /9 blessures/);
  // Coquille interne du livre relevée en note (MRG p. 105) : colonne Test « soigne DR + 6 »
  // mais issue typique imprimée « soigne 9 blessures » ; les deux reportées telles quelles.
  assert.match(TABLES_MEDICAE_MRG.bon[0].note, /Coquille interne/);
  assert.match(TABLES_MEDICAE_MRG.bon[0].note, /DR \+ 6/);
  assert.match(TABLES_MEDICAE_MRG.bon[0].note, /p\. 105/);
  assert.equal(TABLES_MEDICAE_MRG.bon[4].delaiRetrait, 'une semaine');
  assert.equal(TABLES_MEDICAE_MRG.excellent[0].cout, '1 200');
  assert.equal(TABLES_MEDICAE_MRG.excellent[0].test.difficulte, 'facile'); // Easy (+40)
  assert.match(TABLES_MEDICAE_MRG.excellent[0].issueTypique, /12 blessures/);
  assert.equal(TABLES_MEDICAE_MRG.excellent[1].cout, '300-1 500');
  assert.equal(TABLES_MEDICAE_MRG.excellent[4].cout, '2 400');
  assert.equal(TABLES_MEDICAE_MRG.excellent[4].delaiRetrait, 'quelques jours');
  assert.equal(TABLES_MEDICAE_MRG.excellent[5].test.difficulte, 'accessible'); // Amputation Routine (+20)
  assert.equal(TABLES_MEDICAE_MRG.excellent[6].cout, '3 600 + coût de l\'augmétique');
  // Soins de fortune : test selon la table des blessures critiques (Core p. 358-361), pas de difficulté propre.
  assert.equal(TABLES_MEDICAE_MRG.pauvre[2].test.difficulte, null);
  assert.match(TABLES_MEDICAE_MRG.pauvre[2].test.note, /Core p\. 358-361/);
  // Variantes MRG distinctes de Core : les 4 qualités ont des coûts différents (pas la table Core p. 157).
  assert.notEqual(TABLES_MEDICAE_MRG.pauvre[0].cout, TABLES_MEDICAE_MRG.excellent[0].cout);
});

// ---------------------------------------------------------------------------
// Communications (MRG p. 107) et recherche d'archives (MRG p. 108)
// ---------------------------------------------------------------------------

test('TABLE_SERVICES_COMMS : 9 méthodes en 3 portées (MRG p. 107)', () => {
  assert.equal(TABLE_SERVICES_COMMS.length, 9);
  assert.deepEqual(TABLE_SERVICES_COMMS.map(m => m.portee), ['planetes', 'planetes', 'planetes', 'systeme', 'systeme', 'inter-systemes', 'inter-systemes', 'inter-systemes', 'inter-systemes']);
  // Coûts p. 107 (colonne Cost relue dans macharian.raw.txt, l'extraction -layout l'empile).
  assert.deepEqual(TABLE_SERVICES_COMMS.map(m => [m.id, m.cout]), [
    ['chiffre', 300], ['relais-vox-locaux', 100], ['courrier-personnel', 50],
    ['faisceau-serre-satellite', 2000], ['relais-vox-systeme', 1000],
    ['choeur-astropathique', 6000], ['astropath-personnel', 8000],
    ['livraison-voidship', 4000], ['relais-voidship', 400]
  ]);
  assert.deepEqual(TABLE_SERVICES_COMMS[0].factions, ['administratum']);
  assert.deepEqual(TABLE_SERVICES_COMMS[1].factions, ['mechanicus', 'astra-militarum']);
  assert.deepEqual(TABLE_SERVICES_COMMS[2].factions, ['administratum', 'infractionnistes']);
  assert.deepEqual(TABLE_SERVICES_COMMS[5].factions, ['astra-telepathica']);
  assert.deepEqual(TABLE_SERVICES_COMMS[7].factions, ['flotte-imperiale']);
  assert.ok(TABLE_SERVICES_COMMS.every(m => m.page === 107));
});

test('delaiRechercheArchive : 1d10 - Influence Patron - Influence perso, min « quelques heures », relance sur 10 (MRG p. 108)', () => {
  // 1d10 = 5, influences 2 + 1 -> total 2 jours.
  const r = delaiRechercheArchive({ influencePatron: 2, influencePersonnelle: 1 }, desScriptes({ lancers: [5] }));
  assert.deepEqual([r.jet, r.total, r.jours, r.delaiMinimal, r.relance], [5, 2, 2, false, 0]);
  // total <= 1 -> retour en « quelques heures » (delaiMinimal), p. 108.
  const r2 = delaiRechercheArchive({ influencePatron: 2, influencePersonnelle: 2 }, desScriptes({ lancers: [3] }));
  assert.deepEqual([r2.total, r2.delaiMinimal, r2.jours, r2.relance], [-1, true, 0, 0]);
  const r3 = delaiRechercheArchive({ influencePatron: 0, influencePersonnelle: 0 }, desScriptes({ lancers: [1] }));
  assert.equal(r3.delaiMinimal, true); // total 1 -> quelques heures
  // 10 naturel : relance bureaucratique de +1d10 jours (deuxième 1d10 consommé), p. 108.
  const r4 = delaiRechercheArchive({ influencePatron: 1, influencePersonnelle: 0 }, desScriptes({ lancers: [10, 7] }));
  assert.deepEqual([r4.jet, r4.total, r4.relance, r4.jours], [10, 9, 7, 16]);
  assert.equal(r4.delaiMinimal, false);
  // 10 naturel avec influences élevées : total <= 1 -> quelques heures, mais la relance s'ajoute quand même.
  const r5 = delaiRechercheArchive({ influencePatron: 5, influencePersonnelle: 5 }, desScriptes({ lancers: [10, 3] }));
  assert.deepEqual([r5.total, r5.delaiMinimal, r5.relance, r5.jours], [0, true, 3, 3]);
  // Champs facultatifs absents lus comme 0.
  const r6 = delaiRechercheArchive({}, desScriptes({ lancers: [8] }));
  assert.deepEqual([r6.influencePatron, r6.influencePersonnelle, r6.jours], [0, 0, 8]);
  // Dés injectés : un appel par dé, RangeError si le dé manque.
  assert.throws(() => delaiRechercheArchive({}, desScriptes()), RangeError);
  assert.throws(() => delaiRechercheArchive({}, desScriptes({ lancers: [10] })), RangeError); // relance manquante sur 10
  assert.throws(() => delaiRechercheArchive({}, null), RangeError);
});

// ---------------------------------------------------------------------------
// Légalité locale (MRG p. 117) et complications véhicules (MRG p. 121)
// ---------------------------------------------------------------------------

test('TABLE_LEGALITE_LOCALE : 4 paliers (MRG p. 117)', () => {
  assert.deepEqual(TABLE_LEGALITE_LOCALE.map(t => t.id), ['sanctifiee', 'controlee', 'permissive', 'sans-loi']);
  assert.deepEqual(TABLE_LEGALITE_LOCALE.map(t => t.nom), ['Sanctifiée', 'Contrôlée', 'Permissive', 'Sans loi']);
  assert.equal(TABLE_LEGALITE_LOCALE[0].regles.length, 5); // Sanctified, p. 117
  assert.equal(TABLE_LEGALITE_LOCALE[1].regles.length, 6); // Controlled, p. 117
  assert.equal(TABLE_LEGALITE_LOCALE[2].regles.length, 4); // Permissive, p. 117
  assert.equal(TABLE_LEGALITE_LOCALE[3].regles.length, 4); // Lawless, p. 117
  assert.ok(TABLE_LEGALITE_LOCALE.every(t => t.page === 117));
  assert.match(TABLE_LEGALITE_LOCALE[2].regles[2], /n'attirent pas l'attention/); // p. 117, Permissive
});

test('TABLE_COMPLICATIONS_VEHICULE : 1d10, 10 entrées (MRG p. 121) via tirerTableMRG', () => {
  assert.equal(TABLE_COMPLICATIONS_VEHICULE.length, 10);
  assert.deepEqual(TABLE_COMPLICATIONS_VEHICULE.map(e => e.min), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  assert.equal(tirerTableMRG('complications-vehicule', { jet: 1 }).entree.id, 'route-brisee'); // p. 121
  assert.equal(tirerTableMRG('complications-vehicule', { jet: 6 }).entree.id, 'patrouille-ennemie');
  // p. 121, entrée 3 : remarquer à temps / ruser pour passer (et non la chute de l'entrée 6).
  const emb = tirerTableMRG('complications-vehicule', { jet: 3 }).entree;
  assert.equal(emb.id, 'embuscade-checkpoint');
  assert.match(emb.resume, /remarque-t-il à temps/);
  assert.match(emb.resume, /ruser pour passer/);
  assert.doesNotMatch(emb.resume, /se cacher/);
  assert.equal(tirerTableMRG('complications-vehicule', { jet: 10 }).entree.id, 'long-tunnel');
  const t = tirerTableMRG('complications-vehicule', {}, desScriptes({ lancers: [7] }));
  assert.equal(t.entree.id, 'champ-de-mines');
  assert.throws(() => tirerTableMRG('complications-vehicule', {}, desScriptes()), RangeError);
  assert.throws(() => consulterTableMRG('complications-vehicule', 11), RangeError);
});

// ---------------------------------------------------------------------------
// Pureté et sérialisation
// ---------------------------------------------------------------------------

test('module MRG : un seul import (./regles.js), aucun accès DOM, état 100 % sérialisable JSON', () => {
  const src = readFileSync(new URL('../../../imperium/campagne.js', import.meta.url), 'utf8');
  const imports = [...src.matchAll(/^import\s[^;]*from\s+'([^']+)'/gm)].map(m => m[1]);
  assert.deepEqual(imports, ['./regles.js']);
  assert.doesNotMatch(src, /\b(document|window|localStorage)\b/);
  // Toutes les nouvelles tables sont sérialisables JSON telles quelles.
  const donnees = {
    boons: BOONS_PATRON, liabilities: LIABILITIES_PATRON, activites: ACTIVITES_ENTRE_MISSIONS,
    patron: PATRON_APSILON_DECANTUS, tableDecantus: TABLE_BOONS_LIABILITES_DECANTUS,
    audit: TABLE_AUDIT_INDEPENDANT, recompenses: RECOMPENSES_AUDIT_INDEPENDANT,
    tarifs: TARIFS_HIRELINGS, loyaute: TABLE_LOYAUTE_HIRELING, modifs: MODIFICATEURS_LOYAUTE_HIRELING,
    voidship: [TABLE_TYPES_VOIDSHIP, TABLE_TARIFS_VOIDSHIP, TABLE_RENCONTRES_PASSAGERS, TABLE_RENCONTRES_VAISSEAUX, TABLE_RENCONTRES_WARP],
    medicae: TABLES_MEDICAE_MRG, comms: TABLE_SERVICES_COMMS, legalite: TABLE_LEGALITE_LOCALE,
    complications: TABLE_COMPLICATIONS_VEHICULE, tables: TABLES_MRG
  };
  assert.deepEqual(JSON.parse(JSON.stringify(donnees)), donnees);
  // État de campagne avec mercenaires : sérialisable et non muté par les fonctions.
  let c = definirPatronPredefini(creerCampagne());
  c = ajouterHireling(c, { nom: 'Vex', type: 'hired-muscle' });
  c = ajusterLoyauteHireling(c, 'hireling-1', +1, 'paiement-a-temps');
  assert.deepEqual(JSON.parse(JSON.stringify(c)), c);
  const snapshot = JSON.stringify(c);
  ajusterLoyauteHireling(c, 'hireling-1', -5, 'antagonisme');
  ajouterHireling(c, { nom: 'Kao', type: 'local-guide' });
  assert.equal(JSON.stringify(c), snapshot);
});
