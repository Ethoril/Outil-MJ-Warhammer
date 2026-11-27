// Imperium Maledictum : extensions Inquisition GM's Guide (IGG) du moteur de campagne (lot Q7).
// Valeurs vérifiées contre inquisition-mj.txt (page PDF = page imprimée, citée en
// commentaire) ; alignements de tableaux lus dans inquisition-mj.raw.txt :
// 14 Philosophies et table d100 IGG p. 15-29 ; 6 Patrons Inquisiteurs IGG p. 62-73 avec
// leurs 6 tables d10 Boons/Liabilities p. 63, 65, 67, 69, 71, 73 (dont Utter Purity p. 71) ;
// règles Contacts p. 123-124 (Contact hors faction, chantage verrouillant l'Influence,
// dégradation d'un Contact inactif, Influence effective bornée -5..+5) ; Débriefing p. 60
// (+1 DR par preuve sur les tests de Sociabilité avec le Patron, justification de
// Intermédiaire +0 à Très ardu -30) ; 10 Contacts nommés p. 125-134 (dont le servo-crâne
// Modesta p. 126 et Lethic Arandir hors faction p. 131) ; 8 tables d10 MJ p. 56-61
// (20 fonctions de Rosettes p. 57, états sonne/assourdi/empoisonne de regles.js).
// Coquilles / écarts imprimés notés : « Sanctum Obscuris » p. 73 (le texte de la règle
// prime, id normalisé) ; Ksenia Baek citée Ordo Malleus dans l'encart IPG p. 27 mais
// Ordo Hereticus sur sa fiche IGG p. 62-63 (la fiche IGG prime).
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { ETATS } from '../../../imperium/regles.js';
import {
  ORDOS_INQUISITION,
  PHILOSOPHIES_INQUISITION, PHILOSOPHIES_INQUISITION_IGG, PHILOSOPHIES_INQUISITION_COMPLETES,
  consulterPhilosophieInquisition,
  consulterBoon, consulterLiability,
  PATRONS_INQUISITION_MJ, TABLES_BOONS_LIABILITES_PATRONS_MJ,
  CONTACTS_INQUISITION_MJ,
  creerCampagne, ajouterContact, modifierInfluenceContact,
  degraderContactInactif, influenceEffectiveContact,
  ajusterInfluencePersonnelle,
  calculerBonusDebriefing, resoudreDebriefing,
  TABLES_INQUISITION_MJ, consulterTableInquisitionMJ, tirerTableInquisitionMJ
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
// 14 Philosophies et table d100 (IGG p. 15-29)
// ---------------------------------------------------------------------------

test('PHILOSOPHIES_INQUISITION (7, IPG p. 29-31) + PHILOSOPHIES_INQUISITION_IGG (7 inédites, IGG p. 17-29) : 14 philosophies, plages d100 couvrant 1..100 (IGG p. 15)', () => {
  // Les 7 du secteur Macharien restent dans PHILOSOPHIES_INQUISITION (rétrocompatibilité Q5).
  assert.deepEqual(PHILOSOPHIES_INQUISITION.map(p => [p.id, p.axe]), [
    ['amalathian', 'puritain'], ['isstvanian', 'radical'], ['monodominant', 'puritain'],
    ['oblationist', 'radical'], ['polypsykana', 'radical'], ['recongregator', 'radical'],
    ['thorian', 'puritain']
  ]);
  // Les 7 inédites de l'IGG, toutes radicales.
  assert.deepEqual(PHILOSOPHIES_INQUISITION_IGG.map(p => p.id), [
    'horusian', 'libricar', 'ocularian', 'phaenonite', 'plutonian', 'seculos-attendous', 'xanthism'
  ]);
  for (const p of PHILOSOPHIES_INQUISITION_IGG) assert.equal(p.axe, 'radical', p.id);
  // 14 au total, triées par plage d100.
  assert.equal(PHILOSOPHIES_INQUISITION_COMPLETES.length, 14);
  const plagesAttendues = {
    amalathian: [1, 7], horusian: [8, 14], isstvanian: [15, 21], libricar: [22, 28],
    monodominant: [29, 36], oblationist: [37, 43], ocularian: [44, 50], phaenonite: [51, 57],
    plutonian: [58, 64], polypsykana: [65, 71], recongregator: [72, 78],
    'seculos-attendous': [79, 85], thorian: [86, 93], xanthism: [94, 100]
  };
  for (const p of PHILOSOPHIES_INQUISITION_COMPLETES) {
    assert.deepEqual([p.jet.min, p.jet.max], plagesAttendues[p.id], p.id);
  }
  // Couverture 1..100 sans trou : chaque jet retombe sur une philosophie, 14 au total.
  const couvertes = new Set();
  for (let j = 1; j <= 100; j++) {
    const p = consulterPhilosophieInquisition(j);
    assert.ok(j >= p.jet.min && j <= p.jet.max, `jet ${j} hors plage de ${p.id}`);
    couvertes.add(p.id);
  }
  assert.equal(couvertes.size, 14);
  // Axes : seules Amalathien, Monodominant et Thorien sont puritaines.
  for (const p of PHILOSOPHIES_INQUISITION_COMPLETES) {
    assert.equal(p.axe, ['amalathian', 'monodominant', 'thorian'].includes(p.id) ? 'puritain' : 'radical', p.id);
  }
});

test('consulterPhilosophieInquisition : par id, par jet, « 00 » vaut 100 (Xanthisme), RangeError hors table (IGG p. 15)', () => {
  assert.equal(consulterPhilosophieInquisition('horusian').id, 'horusian');
  assert.equal(consulterPhilosophieInquisition(1).id, 'amalathian');
  assert.equal(consulterPhilosophieInquisition(14).id, 'horusian');
  assert.equal(consulterPhilosophieInquisition(15).id, 'isstvanian');
  assert.equal(consulterPhilosophieInquisition(93).id, 'thorian');
  assert.equal(consulterPhilosophieInquisition(94).id, 'xanthism');
  assert.equal(consulterPhilosophieInquisition(100).id, 'xanthism');
  assert.equal(consulterPhilosophieInquisition('00').id, 'xanthism'); // « 00 » = 100, IGG p. 15
  assert.throws(() => consulterPhilosophieInquisition(0), RangeError);
  assert.throws(() => consulterPhilosophieInquisition(101), RangeError);
  assert.throws(() => consulterPhilosophieInquisition('philosophie-inconnue'), RangeError);
});

// ---------------------------------------------------------------------------
// 6 Patrons Inquisiteurs pré-tirés et leurs tables d10 (IGG p. 62-73)
// ---------------------------------------------------------------------------

test('PATRONS_INQUISITION_MJ : 6 fiches complètes, boons/liabilities résolvables, influences lues (IGG p. 62-73)', () => {
  assert.deepEqual(PATRONS_INQUISITION_MJ.map(p => p.id), [
    'ksenia-baek', 'aegidius-halikarn', 'sylvestrine-horst', 'alis-raud', 'konstan-serranus', 'eskender-thracius'
  ]);
  const ordosIds = ORDOS_INQUISITION.map(o => o.id);
  const influencesAttendues = {
    'ksenia-baek': { inquisition: 2, 'astra-telepathica': 1 },
    'aegidius-halikarn': { inquisition: 2, mechanicus: -1, ministorum: -1, administratum: -1, 'libre-marchand': -1 },
    'sylvestrine-horst': { inquisition: 2, ministorum: 2 },
    'alis-raud': { inquisition: 2, infractionnistes: 2, 'astra-telepathica': -1, 'flotte-imperiale': -1 },
    'konstan-serranus': { inquisition: 2, mechanicus: 2 },
    'eskender-thracius': { inquisition: 2, mechanicus: -1, administratum: -1 }
  };
  for (const p of PATRONS_INQUISITION_MJ) {
    assert.equal(p.faction, 'inquisition');
    assert.equal(p.solde, 'standard');
    assert.ok(ordosIds.includes(p.ordo), `${p.id} : ordo ${p.ordo}`);
    assert.equal(consulterPhilosophieInquisition(p.philosophie).id, p.philosophie, `${p.id} : philosophie`);
    for (const b of p.boons) assert.equal(consulterBoon(b).id, b, `${p.id} boon ${b}`);
    for (const l of p.liabilities) assert.equal(consulterLiability(l).id, l, `${p.id} liability ${l}`);
    assert.deepEqual({ ...p.influencePatron }, influencesAttendues[p.id], `${p.id} : influencePatron`);
    assert.ok(Object.hasOwn(TABLES_BOONS_LIABILITES_PATRONS_MJ, p.tableAdditionnelle), `${p.id} : tableAdditionnelle`);
    assert.match(p.source, /^IGG p\. /);
  }
  // Écart noté : fiche IGG Ordo Hereticus contre encart IPG p. 27 Ordo Malleus.
  const baek = PATRONS_INQUISITION_MJ.find(p => p.id === 'ksenia-baek');
  assert.equal(baek.ordo, 'ordo-hereticus'); // IGG p. 62-63 prime sur IPG p. 27
  assert.match(baek.note, /IPG p\. 27/);
});

test('TABLES_BOONS_LIABILITES_PATRONS_MJ : 6 tables d10 de 5 tranches couvrant 1..10, entrées résolvables (IGG p. 63-73)', () => {
  assert.deepEqual(Object.keys(TABLES_BOONS_LIABILITES_PATRONS_MJ).sort(), PATRONS_INQUISITION_MJ.map(p => p.tableAdditionnelle).sort());
  for (const p of PATRONS_INQUISITION_MJ) {
    const t = TABLES_BOONS_LIABILITES_PATRONS_MJ[p.tableAdditionnelle];
    assert.equal(t.de, 'd10');
    assert.equal(t.entrees.length, 5, p.id);
    for (let j = 1; j <= 10; j++) {
      const e = t.entrees.find(e => j >= e.min && j <= e.max);
      assert.ok(e, `${p.id} : trou pour ${j}`);
      assert.equal(consulterBoon(e.boon.id).id, e.boon.id, `${p.id} jet ${j} boon`);
      assert.equal(consulterLiability(e.liability.id).id, e.liability.id, `${p.id} jet ${j} liability`);
    }
  }
  // Coquille imprimée « Sanctum Obscuris » p. 73 : id normalisé, note visible.
  const thracius78 = TABLES_BOONS_LIABILITES_PATRONS_MJ['eskender-thracius'].entrees.find(e => e.min === 7);
  assert.equal(thracius78.boon.id, 'sanctum-obscurus');
  assert.match(thracius78.boon.note, /Obscuris/);
});

test('LIABILITIES_PATRON : utter-purity présent, sans delta d\'Influence (IGG p. 71)', () => {
  const u = consulterLiability('utter-purity');
  assert.equal(u.id, 'utter-purity');
  assert.equal(u.source, 'IGG p. 71');
  assert.equal(u.influenceDelta, undefined);
  assert.equal(u.deltas, undefined);
  assert.equal(u.siFactionPatron, undefined);
  const serranus = PATRONS_INQUISITION_MJ.find(p => p.id === 'konstan-serranus');
  assert.ok(serranus.liabilities.includes('utter-purity')); // IGG p. 70-71
});

test('Boons Core des fiches IGG : Flamme purificatrice, Protection psychique, Rituels de purification, Strategos extremis, Réputation terrifiante (Core p. 31-35)', () => {
  // Core p. 31 : liste des cinq options offertes en début de mission.
  const flamme = consulterBoon('cleansing-flame');
  for (const m of ['lance-flammes à main', 'lance-flammes', 'Inferno', 'bombes incendiaires', 'Exterminator']) {
    assert.ok(flamme.resume.includes(m), `cleansing-flame : option manquante « ${m} »`);
  }
  assert.ok(!/sanctifiées/.test(flamme.resume), 'cleansing-flame : ne doit plus parler d\'armes de trait sanctifiées');
  // Core p. 34 : Avantage aux tests de Discipline (Psychique) jusqu'à un échec.
  const psy = consulterBoon('psychic-protection');
  assert.match(psy.resume, /Discipline \(Psychique\)/);
  assert.match(psy.resume, /Avantage/);
  assert.match(psy.resume, /échec/);
  // Core p. 34 : Avantage au premier test contre la Corruption + Corruption divisée par deux en fin de mission.
  const rituels = consulterBoon('purification-rituals');
  assert.match(rituels.resume, /premier test/);
  assert.match(rituels.resume, /Corruption/);
  assert.match(rituels.resume, /divise par deux/);
  // Core p. 35 : +1 Supériorité.
  assert.match(consulterBoon('strategos-extremis').resume, /\+1 Supériorité/);
  // Core p. 32 : test Ardu (-20) de Discipline (Peur) (book « Hard (-20) » = ardu -20 dans regles.js).
  const rep = consulterBoon('fearsome-reputation');
  assert.match(rep.resume, /-20/);
  assert.match(rep.resume, /Discipline \(Peur\)/);
  assert.match(rep.resume, /Effrayés/);
});

test('Liabilities Core des fiches IGG : Corrompu, Surdimensionné, Révisionniste, Visions déformées (Core p. 37-41)', () => {
  // Core p. 37 : sert une autre force que le Dieu-Emperor, jusqu'aux Puissances du Chaos (pas « corrompu par le Warp/démon »).
  const corrompu = consulterLiability('corrupt');
  assert.match(corrompu.resume, /autre force/);
  assert.match(corrompu.resume, /Puissances du Chaos/);
  assert.ok(!/démon/.test(corrompu.resume), 'corrupt : ne doit plus dire « par le Warp ou un démon »');
  // Core p. 40 : infos/équipement/argent presque impossibles à obtenir en mission.
  assert.match(consulterLiability('overextended').resume, /presque impossible/);
  // Core p. 40 : falsifie les rapports, exige que le groupe vive sa version.
  const rev = consulterLiability('revisionist');
  assert.match(rev.resume, /falsifie/);
  assert.match(rev.resume, /rapports/);
  // Core p. 41 : visions qui envoient sur de fausses pistes.
  assert.match(consulterLiability('warped-visions').resume, /fausses pistes/);
});

// ---------------------------------------------------------------------------
// 10 Contacts nommés (IGG p. 125-134)
// ---------------------------------------------------------------------------

test('CONTACTS_INQUISITION_MJ : 10 présets structurés, Arandir hors faction, Modesta compagnon (IGG p. 125-134)', () => {
  assert.deepEqual(CONTACTS_INQUISITION_MJ.map(c => c.id), [
    'agira-chernov', 'celestina-visconti', 'darius-dauphine', 'hogarth-drevet',
    'vesta-lorraine', 'jerithin-hammer', 'lethic-arandir', 'mizo-leskar',
    'orhys-phi-07et', 'zarin-varuna'
  ]);
  const factionsAttendues = {
    'agira-chernov': 'administratum', 'celestina-visconti': 'ministorum',
    'darius-dauphine': 'astra-militarum', 'hogarth-drevet': 'ministorum',
    'vesta-lorraine': 'libre-marchand', 'jerithin-hammer': 'infractionnistes',
    'lethic-arandir': null, 'mizo-leskar': 'astra-telepathica',
    'orhys-phi-07et': 'mechanicus', 'zarin-varuna': 'libre-marchand'
  };
  for (let i = 0; i < CONTACTS_INQUISITION_MJ.length; i++) {
    const c = CONTACTS_INQUISITION_MJ[i];
    assert.ok(c.nom && c.role && c.statblockBase && c.modifsProfil, c.id);
    assert.equal(c.factionId, factionsAttendues[c.id], `${c.id} : factionId`);
    assert.equal(c.source, `IGG p. ${125 + i}`, `${c.id} : source`);
  }
  assert.equal(CONTACTS_INQUISITION_MJ.find(c => c.id === 'lethic-arandir').factionId, null); // hors faction, IGG p. 131
  const modesta = CONTACTS_INQUISITION_MJ.find(c => c.id === 'celestina-visconti').compagnon;
  assert.equal(modesta.id, 'modesta'); // servo-crâne assistant, IGG p. 126
  assert.match(modesta.statblockBase, /Servo-crâne/);
});

// ---------------------------------------------------------------------------
// Règles Contacts (IGG p. 123-124)
// ---------------------------------------------------------------------------

test('ajouterContact : factionId null accepté (hors faction, IGG p. 123), chaîne inconnue -> RangeError, secret/verrouilleChantage à false par défaut', () => {
  let c = creerCampagne();
  c = ajouterContact(c, { nom: 'Arandir', factionId: null, persoId: 'p1' });
  const horsFaction = c.contacts.at(-1);
  assert.equal(horsFaction.factionId, null);
  assert.equal(horsFaction.secret, false);
  assert.equal(horsFaction.verrouilleChantage, false);
  c = ajouterContact(c, { nom: 'Chanteur', factionId: 'infractionnistes', persoId: 'p1', secret: true, verrouilleChantage: true, influence: 2 });
  const chanteur = c.contacts.at(-1);
  assert.equal(chanteur.factionId, 'infractionnistes');
  assert.equal(chanteur.secret, true);
  assert.equal(chanteur.verrouilleChantage, true);
  assert.equal(chanteur.influence, 2);
  assert.throws(() => ajouterContact(creerCampagne(), { nom: 'X', factionId: 'mars', persoId: 'p1' }), RangeError);
});

test('ajouterContact : factionId absent (undefined) lu comme null — règle du projet « champ facultatif absent = vide »', () => {
  const c = ajouterContact(creerCampagne(), { nom: 'SansFaction', persoId: 'p1' });
  const ct = c.contacts.at(-1);
  assert.equal(ct.factionId, null); // undefined se comporte comme null
  assert.equal(ct.secret, false);
  assert.equal(ct.verrouilleChantage, false);
  // Une chaîne inconnue reste un RangeError.
  assert.throws(() => ajouterContact(creerCampagne(), { nom: 'X', factionId: 'mars', persoId: 'p1' }), RangeError);
});

test('modifierInfluenceContact : le chantage verrouille la dégradation (IGG p. 124), forcer déverrouille', () => {
  let c = creerCampagne();
  c = ajouterContact(c, { nom: 'Chanteur', factionId: 'infractionnistes', persoId: 'p1', influence: 2, verrouilleChantage: true });
  const id = c.contacts.at(-1).id;
  // Dégradation bloquée : applique 0, entrée de journal marquée bloque.
  let r = modifierInfluenceContact(c, id, -1, 'test');
  assert.equal(r.contacts.find(x => x.id === id).influence, 2);
  let j = r.journal.at(-1);
  assert.equal(j.type, 'contact-influence');
  assert.equal(j.delta, -1);
  assert.equal(j.applique, 0);
  assert.equal(j.bloque, true);
  // forcer contourne le verrou (déverrouillage, IGG p. 124).
  r = modifierInfluenceContact(r, id, -1, 'test', { forcer: true });
  assert.equal(r.contacts.find(x => x.id === id).influence, 1);
  j = r.journal.at(-1);
  assert.equal(j.applique, -1);
  assert.equal(j.bloque, undefined);
  // Une hausse n'est jamais bloquée.
  r = modifierInfluenceContact(r, id, +2, 'test');
  assert.equal(r.contacts.find(x => x.id === id).influence, 3);
  assert.equal(r.journal.at(-1).applique, 2);
  assert.throws(() => modifierInfluenceContact(c, 'contact-inconnu', -1), RangeError);
});

test('degraderContactInactif : -1 sur un Contact négligé (IGG p. 123), verrouillé par le chantage, inconnu -> RangeError', () => {
  let c = creerCampagne();
  c = ajouterContact(c, { nom: 'Négligé', factionId: 'administratum', persoId: 'p1', influence: 3 });
  const id = c.contacts.at(-1).id;
  let r = degraderContactInactif(c, id);
  assert.equal(r.contacts.find(x => x.id === id).influence, 2);
  const j = r.journal.at(-1);
  assert.equal(j.type, 'contact-inactif');
  assert.equal(j.applique, -1);
  assert.equal(j.bloque, undefined);
  // Verrouillé par le chantage : aucune dégradation (IGG p. 124).
  let c2 = ajouterContact(creerCampagne(), { nom: 'Chanteur', factionId: 'administratum', persoId: 'p1', influence: 3, verrouilleChantage: true });
  const id2 = c2.contacts.at(-1).id;
  const r2 = degraderContactInactif(c2, id2);
  assert.equal(r2.contacts.find(x => x.id === id2).influence, 3);
  assert.equal(r2.journal.at(-1).applique, 0);
  assert.equal(r2.journal.at(-1).bloque, true);
  assert.throws(() => degraderContactInactif(c, 'contact-inconnu'), RangeError);
});

test('degraderContactInactif : note « choix de l\'outil » dans le journal (IGG p. 123 ne dit que « loyauté dégradée »)', () => {
  let c = ajouterContact(creerCampagne(), { nom: 'Négligé', factionId: 'administratum', persoId: 'p1', influence: 3 });
  const id = c.contacts.at(-1).id;
  const r = degraderContactInactif(c, id);
  const j = r.journal.at(-1);
  assert.equal(j.applique, -1); // pas fixe de -1 : choix de l'outil
  assert.match(j.note, /IGG p\. 123/);
  assert.match(j.note, /choix de l'outil/);
  // Contact verrouillé par le chantage : la note est conservée, aucune dégradation.
  const c2 = ajouterContact(creerCampagne(), { nom: 'Chanteur', factionId: 'administratum', persoId: 'p1', influence: 3, verrouilleChantage: true });
  const r2 = degraderContactInactif(c2, c2.contacts.at(-1).id);
  assert.equal(r2.journal.at(-1).applique, 0);
  assert.match(r2.journal.at(-1).note, /choix de l'outil/);
});

test('influenceEffectiveContact : Contact + faction, bornée -5..+5 (IGG p. 123), patron en option, hors faction', () => {
  let c = creerCampagne();
  c = ajouterContact(c, { nom: 'Contact', factionId: 'mechanicus', persoId: 'p1', influence: 2 });
  const id = c.contacts.at(-1).id;
  c = ajusterInfluencePersonnelle(c, 'p1', 'mechanicus', -1, 'test'); // -1 perso avec le Mechanicus
  // +2 (contact) + -1 (faction perso) = +1 effectif.
  let e = influenceEffectiveContact(c, id);
  assert.equal(e.influenceContact, 2);
  assert.equal(e.influenceFaction, -1);
  assert.equal(e.factionId, 'mechanicus');
  assert.equal(e.effective, 1);
  // Option Patron : +2 (contact) + +3 (patron) = +5.
  let c2 = { ...c, influencePatron: { mechanicus: 3 } };
  e = influenceEffectiveContact(c2, id, { utiliserPatron: true });
  assert.equal(e.influenceFaction, 3);
  assert.equal(e.effective, 5);
  // Bornes : +4 et +4 -> +5 ; -4 et -4 -> -5.
  let c3 = ajouterContact(creerCampagne(), { nom: 'Haut', factionId: 'mechanicus', persoId: 'p1', influence: 4 });
  const id3 = c3.contacts.at(-1).id;
  c3 = ajusterInfluencePersonnelle(c3, 'p1', 'mechanicus', 4, 'test');
  assert.equal(influenceEffectiveContact(c3, id3).effective, 5);
  let c4 = ajouterContact(creerCampagne(), { nom: 'Bas', factionId: 'mechanicus', persoId: 'p1', influence: -4 });
  const id4 = c4.contacts.at(-1).id;
  c4 = ajusterInfluencePersonnelle(c4, 'p1', 'mechanicus', -4, 'test');
  assert.equal(influenceEffectiveContact(c4, id4).effective, -5);
  // Hors faction : seule l'Influence personnelle du Contact compte.
  let c5 = ajouterContact(creerCampagne(), { nom: 'Arandir', factionId: null, persoId: 'p1', influence: 3 });
  const id5 = c5.contacts.at(-1).id;
  e = influenceEffectiveContact(c5, id5);
  assert.equal(e.factionId, null);
  assert.equal(e.influenceFaction, 0);
  assert.equal(e.effective, 3);
  assert.throws(() => influenceEffectiveContact(c, 'contact-inconnu'), RangeError);
});

// ---------------------------------------------------------------------------
// Débriefing (IGG p. 60)
// ---------------------------------------------------------------------------

test('calculerBonusDebriefing : +1 DR par preuve, jamais négatif (IGG p. 60)', () => {
  assert.equal(calculerBonusDebriefing(), 0);
  assert.equal(calculerBonusDebriefing({ nbPreuves: 3 }), 3);
  assert.equal(calculerBonusDebriefing({ nbPreuves: -2 }), 0); // jamais négatif
  assert.equal(calculerBonusDebriefing({ nbPreuves: 2.7 }), 2); // tronqué
});

test('resoudreDebriefing : justification de Intermédiaire à Très ardu, +1 DR par preuve, journal (IGG p. 60)', () => {
  const participant = { id: 'p1', competences: { Rapport: 50 }, carac: { Soc: 40 } };
  // Succès : 42 <= 50 (Intermédiaire +0), 2 preuves -> bonusDR 2.
  let r = resoudreDebriefing(creerCampagne(), { participant, nbPreuves: 2 }, desScriptes({ d100: [42] }));
  assert.equal(r.resultat.reussi, true);
  assert.equal(r.bonusDR, 2);
  assert.equal(r.nbPreuves, 2);
  const j = r.campagne.journal.at(-1);
  assert.equal(j.type, 'debriefing');
  assert.equal(j.participant, 'p1');
  assert.equal(j.nbPreuves, 2);
  assert.equal(j.bonusDR, 2);
  assert.equal(j.resultat.reussi, true);
  // Échec : 80 > 50.
  r = resoudreDebriefing(creerCampagne(), { participant }, desScriptes({ d100: [80] }));
  assert.equal(r.resultat.reussi, false);
  assert.equal(r.bonusDR, 0);
  // bonusDR du MJ s'ajoute au bonus de preuves : 1 preuve + 2 -> 3.
  r = resoudreDebriefing(creerCampagne(), { participant, nbPreuves: 1, bonusDR: 2 }, desScriptes({ d100: [42] }));
  assert.equal(r.bonusDR, 3);
  // Très ardu accepté (-30) : seuil 50 - 30 = 20, jet 10 -> succès.
  r = resoudreDebriefing(creerCampagne(), { participant, difficulte: 'tres-ardu' }, desScriptes({ d100: [10] }));
  assert.equal(r.resultat.reussi, true);
  // Seuil explicite prioritaire sur le profil.
  r = resoudreDebriefing(creerCampagne(), { participant, seuil: 60 }, desScriptes({ d100: [55] }));
  assert.equal(r.resultat.reussi, true);
  // Hors de la plage imprimée Challenging..Very Hard (IGG p. 60) -> RangeError.
  assert.throws(() => resoudreDebriefing(creerCampagne(), { participant, difficulte: 'facile' }, desScriptes({ d100: [42] })), RangeError);
  assert.throws(() => resoudreDebriefing(creerCampagne(), { participant, difficulte: 'tres-facile' }, desScriptes({ d100: [42] })), RangeError);
  // dé non fourni -> RangeError.
  assert.throws(() => resoudreDebriefing(creerCampagne(), { participant }), RangeError);
});

// ---------------------------------------------------------------------------
// 8 tables d10 MJ (IGG p. 56-61) et tirage injectable
// ---------------------------------------------------------------------------

test('TABLES_INQUISITION_MJ : 8 tables d10 couvrant 1..10, 20 fonctions de Rosettes, états valides (IGG p. 56-61)', () => {
  assert.deepEqual(Object.keys(TABLES_INQUISITION_MJ), [
    'rosetteConstruction', 'rosetteHereticus', 'rosetteMalleus', 'rosetteXenos',
    'rosetteUniverselle', 'convolutedCommunicae', 'safehouses', 'strangeMeetingPlaces'
  ]);
  const tailleAttendue = { rosetteConstruction: 10, rosetteHereticus: 5, rosetteMalleus: 5, rosetteXenos: 5, rosetteUniverselle: 5, convolutedCommunicae: 10, safehouses: 10, strangeMeetingPlaces: 10 };
  const pageAttendue = { rosetteConstruction: 56, rosetteHereticus: 57, rosetteMalleus: 57, rosetteXenos: 57, rosetteUniverselle: 57, convolutedCommunicae: 58, safehouses: 60, strangeMeetingPlaces: 61 };
  const etatsIds = ETATS.map(e => e.id);
  for (const [nom, t] of Object.entries(TABLES_INQUISITION_MJ)) {
    assert.equal(t.de, 'd10', nom);
    assert.equal(t.page, pageAttendue[nom], nom);
    assert.equal(t.entrees.length, tailleAttendue[nom], nom);
    for (let j = 1; j <= 10; j++) {
      const e = consulterTableInquisitionMJ(nom, j);
      assert.ok(j >= e.min && j <= e.max, `${nom} : trou pour ${j}`);
      assert.ok(e.id && e.nom && e.resume, `${nom} jet ${j}`);
    }
  }
  // 20 fonctions mécaniques de Rosettes sur les 4 tables d'Ordo/universelle (p. 57).
  let nbRosettes = 0;
  for (const nom of ['rosetteHereticus', 'rosetteMalleus', 'rosetteXenos', 'rosetteUniverselle']) {
    for (const e of TABLES_INQUISITION_MJ[nom].entrees) {
      nbRosettes++;
      for (const s of e.etats ?? []) assert.ok(etatsIds.includes(s), `${nom} ${e.id} : état ${s} hors regles.js`);
    }
  }
  assert.equal(nbRosettes, 20);
  // États mécaniques relevés : sonné (Hereticus 3-4), assourdi+sonné (Xenos 7-8), empoisonné (Universelle 9-10).
  assert.deepEqual(TABLES_INQUISITION_MJ.rosetteHereticus.entrees.find(e => e.min === 3).etats, ['sonne']);
  assert.deepEqual(TABLES_INQUISITION_MJ.rosetteXenos.entrees.find(e => e.min === 7).etats, ['assourdi', 'sonne']);
  assert.deepEqual(TABLES_INQUISITION_MJ.rosetteUniverselle.entrees.find(e => e.min === 9).etats, ['empoisonne']);
  // Points de contrôle : construction p. 56, communicae p. 58, safehouses p. 60, lieux p. 61.
  assert.equal(consulterTableInquisitionMJ('rosetteConstruction', 1).id, 'argent-electoo');
  assert.equal(consulterTableInquisitionMJ('rosetteConstruction', 10).id, 'sceaux-purete');
  assert.equal(consulterTableInquisitionMJ('convolutedCommunicae', 3).id, 'cyphres-livres-vox');
  assert.equal(consulterTableInquisitionMJ('safehouses', 10).id, 'cathedrum');
  assert.equal(consulterTableInquisitionMJ('strangeMeetingPlaces', 1).id, 'cathedrum-passage-secret');
  // Hors table -> RangeError.
  assert.throws(() => consulterTableInquisitionMJ('table-inconnue', 5), RangeError);
  assert.throws(() => consulterTableInquisitionMJ('rosetteConstruction', 0), RangeError);
  assert.throws(() => consulterTableInquisitionMJ('rosetteConstruction', 11), RangeError);
});

test('tirerTableInquisitionMJ : jet fourni ou dé injecté (1d10, un appel par dé) (IGG p. 56-61)', () => {
  // Jet fourni directement : aucun dé consommé.
  let r = tirerTableInquisitionMJ('safehouses', { jet: 10 });
  assert.equal(r.table, 'safehouses');
  assert.equal(r.jet, 10);
  assert.equal(r.entree.id, 'cathedrum');
  // Tirage via dés injectés.
  const des = desScriptes({ lancers: [3] });
  r = tirerTableInquisitionMJ('convolutedCommunicae', {}, des);
  assert.equal(r.jet, 3);
  assert.equal(r.entree.id, 'cyphres-livres-vox');
  assert.equal(des.restants(), 0); // un seul appel pour 1d10
  // Table inconnue -> RangeError même avec jet fourni.
  assert.throws(() => tirerTableInquisitionMJ('table-inconnue', { jet: 1 }), RangeError);
  // Sans jet ni fournisseur de dés -> RangeError.
  assert.throws(() => tirerTableInquisitionMJ('safehouses', {}, null), RangeError);
});

test('Rosettes IGG p. 57 : champ Geller avec alternative « monde réel », aura-scrye auspex Core p. 145, port de données et exigences d\'accès', () => {
  const geller = TABLES_INQUISITION_MJ.rosetteMalleus.entrees.find(e => e.id === 'geller-miniature'); // 9-10
  assert.match(geller.resume, /pouvoirs psychiques/);
  assert.match(geller.resume, /monde réel/); // « or shunt them from the Warp into realspace », IGG p. 57
  const scrye = TABLES_INQUISITION_MJ.rosetteMalleus.entrees.find(e => e.id === 'aura-scrye'); // 7-8
  assert.match(scrye.resume, /auspex \(Core p\. 145\)/);
  const port = TABLES_INQUISITION_MJ.rosetteUniverselle.entrees.find(e => e.id === 'port-donnees'); // 7-8
  assert.match(port.resume, /\+1 DR/);
  assert.match(port.resume, /exigences d'accès/); // « capable of overwriting any access requirements »
});

test('Coquilles françaises corrigées : hymne disjoint (p. 56), de l\'Adeptus Mechanicus (p. 61), psykers errants (p. 131), Commerce silencieux (p. 129), différence de DR (p. 128)', () => {
  const sceaux = consulterTableInquisitionMJ('rosetteConstruction', 10);
  assert.match(sceaux.resume, /disjoint/);
  assert.ok(!/disjointe/.test(sceaux.resume));
  const sat = consulterTableInquisitionMJ('strangeMeetingPlaces', 2);
  assert.equal(sat.id, 'satellite-vox');
  assert.match(sat.resume, /de l'Adeptus Mechanicus/);
  assert.ok(!/du Adeptus/.test(sat.resume));
  const lethic = CONTACTS_INQUISITION_MJ.find(c => c.id === 'lethic-arandir');
  assert.match(lethic.statblockBase, /Psykers errants/);
  assert.match(lethic.role, /psykers errants/);
  const vesta = CONTACTS_INQUISITION_MJ.find(c => c.id === 'vesta-lorraine');
  assert.ok(Object.hasOwn(vesta.modifsProfil.ajouterCompetences, 'Lore (Commerce silencieux)')); // Silent Trade, IGG p. 129
  assert.equal(vesta.modifsProfil.ajouterCompetences['Lore (Commerce silencieux)'], 70);
  const hogarth = CONTACTS_INQUISITION_MJ.find(c => c.id === 'hogarth-drevet');
  assert.equal(hogarth.modifsProfil.armes[0].degats, '5 + différence de DR'); // « 5 + SL difference », IGG p. 128
});
