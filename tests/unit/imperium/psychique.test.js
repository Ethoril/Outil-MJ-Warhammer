// Imperium Maledictum : moteur psychique pur (lot I10) — Charge Warp, Seuil Warp, Manifestation
// (Poussée, Abjuration), soutiens, Purgation, Phénomènes psychiques et Périls du Warp.
// Tous les exemples chiffrés viennent du Core Book, Chapitre VI (page citée en commentaire ;
// page PDF = page imprimée) : exemples Sear / Vortex of Doom p. 162, tables p. 164-165.
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import {
  DISCIPLINES, TABLE_PHENOMENES_PSYCHIQUES, TABLE_PERILS_WARP,
  consulterPhenomene, consulterPerils, seuilWarpDe, plancherWarpSoutenu,
  manifesterPouvoir, abjurerSorcier, soutenirPouvoir, cesserSoutien,
  purgerWarp, verifierDepassementWarp, resoudrePerilsWarp
} from '../../../imperium/psychique.js';

/** Fournisseur de dés scriptés : un appel par dé, avec relevé des motifs ; dé manquant -> RangeError. */
function desScriptes({ d100 = [], lancer = [] } = {}) {
  const jets = [...d100], valeurs = [...lancer], motifs = [];
  return {
    motifs,
    d100(meta) {
      motifs.push(meta?.motif);
      const e = jets.shift();
      if (e === undefined) throw new RangeError(`d100 non scripté demandé (${JSON.stringify(meta)})`);
      return typeof e === 'number' ? e : { jet: e.jet };
    },
    lancer(expression, meta) {
      motifs.push(meta?.motif);
      if (/^[+-]?\d+$/.test(String(expression).trim())) return Number(expression);
      const e = valeurs.shift();
      if (e === undefined) throw new RangeError(`lancer non scripté demandé (${expression})`);
      assert.equal(e[0], expression, 'expression de dé inattendue');
      return e[1];
    },
    restants: () => ({ d100: jets.length, lancer: valeurs.length })
  };
}

/**
 * Psyker d'exemple : FM 45 (BFM 4) + seuilWarpBonus 2 -> Seuil Warp 6 (p. 163) ;
 * Maîtrise psychique 50, Discipline (Psychique) 45.
 */
function psyker(extra = {}) {
  return {
    id: 'psy', nom: 'Psyker test',
    carac: { FM: 45, E: 40 },
    competences: { 'Maîtrise psychique': 50, 'Discipline (Psychique)': 45 },
    psyker: { assermente: true, seuilWarpBonus: 2, pouvoirs: ['sear'] },
    chargeWarp: 0, soutenus: [], corruption: 0, etats: [],
    ...extra
  };
}

const SEAR = { id: 'sear', nom: 'Sear', warpRating: 1 }; // Warp Rating 1, p. 162
const VORTEX = { id: 'vortex-of-doom', nom: 'Vortex of Doom', warpRating: 4 }; // Warp Rating 4, p. 162

// ---------------------------------------------------------------------------
// Constantes et tables (p. 160-165)
// ---------------------------------------------------------------------------

test('DISCIPLINES : les six disciplines psychiques, p. 160-161', () => {
  assert.deepEqual([...DISCIPLINES], ['mineur', 'biomancie', 'divination', 'pyromancie', 'telekinesis', 'telepathie']);
});

test('TABLE_PHENOMENES_PSYCHIQUES (p. 164) : plages 11-45 a 96-100, 101-125, 126+ ; 01-10 sans effet (table imprimée commence à 11)', () => {
  const ids = TABLE_PHENOMENES_PSYCHIQUES.map(e => `${e.min}-${e.max}:${e.id}`);
  assert.deepEqual(ids, [
    '1-10:aucun', '11-45:givre', '46-49:hurlement-banshee', '50-52:larmes-de-sang',
    '53-55:sangsue-respiratoire', '56-58:sombre-presage', '59-62:reflet-deforme',
    '63-67:chute-vers-le-haut', '68-71:froid-glacial', '72-76:ver-memoire',
    '77-81:paranoia-montante', '82-85:pourriture', '86-95:voile-de-tenebres',
    '96-100:echos-du-warp', '101-125:perforation-psychique', '126-Infinity:perils-du-warp'
  ]);
  assert.ok(TABLE_PHENOMENES_PSYCHIQUES.every(e => e.page === 164));
  // chaque entrée a les champs du brief : min, max, id, nom, resume, persistantResume, etat?, page
  for (const e of TABLE_PHENOMENES_PSYCHIQUES) {
    assert.equal(typeof e.min, 'number');
    assert.equal(typeof e.max, 'number');
    assert.equal(typeof e.id, 'string');
    assert.equal(typeof e.nom, 'string');
    assert.equal(typeof e.resume, 'string');
    assert.equal(typeof e.persistantResume, 'string');
  }
});

test('consulterPhenomene : consulte la table p. 164, bornes et modificateurs > 100 compris', () => {
  assert.equal(consulterPhenomene(5).id, 'aucun'); // sous 11 : la table imprimée commence à 11 (p. 164)
  assert.equal(consulterPhenomene(11).id, 'givre');
  assert.equal(consulterPhenomene(45).id, 'givre');
  assert.equal(consulterPhenomene(46).id, 'hurlement-banshee');
  assert.equal(consulterPhenomene(96).id, 'echos-du-warp');
  assert.equal(consulterPhenomene(100).id, 'echos-du-warp');
  assert.equal(consulterPhenomene(101).id, 'perforation-psychique');
  assert.equal(consulterPhenomene(125).id, 'perforation-psychique');
  assert.equal(consulterPhenomene(126).id, 'perils-du-warp');
  assert.equal(consulterPhenomene(200).id, 'perils-du-warp'); // borné au max (126+)
  assert.throws(() => consulterPhenomene(0), RangeError);
});

test('TABLE_PHENOMENES_PSYCHIQUES 56-58 (p. 164) : le test de Discipline (Peur) / Effrayé appartient à l’effet persistant seul', () => {
  const e = consulterPhenomene(57);
  assert.equal(e.id, 'sombre-presage');
  assert.equal(e.etat, undefined); // aucun état sur l'effet standard (p. 164)
  assert.ok(!/Peur|Effrayé/.test(e.resume), 'l’effet standard est purement atmosphérique (p. 164)');
  assert.ok(/Discipline \(Peur\)/.test(e.persistantResume) && /Effrayé/.test(e.persistantResume),
    'le test de Peur / Effrayé est décrit dans l’effet persistant (p. 164)');
});

test('TABLE_PERILS_WARP (p. 165) : 19 plages de 11-40 a 171+, Corruption exacte de chaque entrée', () => {
  const attendu = [
    ['11-40', 'rattled', 1], ['41-45', 'gritted-teeth', 1], ['46-50', 'decharge-psychique', 1],
    ['51-55', 'cascade-warplight', 1], ['56-60', 'backlash', 2], ['61-65', 'stolen-tongue', 2],
    ['66-70', 'photosensibilite', 2], ['71-75', 'feature-creep', 2], ['76-80', 'gibbering-wreck', 2],
    ['81-85', 'soul-sear', 2], ['86-90', 'locked-in', 2], ['91-95', 'concussive-blast', 3],
    ['96-100', 'blood-rain', 3], ['101-105', 'timeslip', 3], ['106-110', 'daemonic-emergence', 3],
    ['111-140', 'cataclysmic-blast', 3], ['141-150', 'mass-possession', 5], ['151-170', 'daemonhost', 10],
    ['171-Infinity', 'eye-of-terror', 5]
  ];
  assert.deepEqual(TABLE_PERILS_WARP.map(e => [`${e.min}-${e.max}`, e.id, e.corruption]), attendu);
  assert.ok(TABLE_PERILS_WARP.every(e => e.page === 165));
  assert.ok(TABLE_PERILS_WARP.every(e => typeof e.nom === 'string' && typeof e.resume === 'string' && typeof e.corruption === 'number'));
});

test('consulterPerils : consulte la table p. 165, bornée au max si >= 171 et au min sous 11 (table imprimée commence à 11)', () => {
  assert.equal(consulterPerils(11).id, 'rattled');
  assert.equal(consulterPerils(40).id, 'rattled');
  assert.equal(consulterPerils(41).id, 'gritted-teeth');
  assert.equal(consulterPerils(91).id, 'concussive-blast');
  assert.equal(consulterPerils(100).id, 'blood-rain');
  assert.equal(consulterPerils(111).id, 'cataclysmic-blast');
  assert.equal(consulterPerils(151).id, 'daemonhost');
  assert.equal(consulterPerils(171).id, 'eye-of-terror');
  assert.equal(consulterPerils(500).id, 'eye-of-terror'); // borné au max
  assert.equal(consulterPerils(5).id, 'rattled'); // sous 11 : ramené à la première entrée
  // champs optionnels du brief : degatsExpr / etats
  assert.equal(consulterPerils(43).degatsExpr, '3'); // 41-45 : 3 blessures, p. 165
  assert.equal(consulterPerils(53).degatsExpr, '1d10+6'); // 51-55 : touche à 1d10+6 à Courte portée, p. 165
  assert.equal(consulterPerils(120).degatsExpr, '3d10'); // 111-140 : 3d10 Énergie, p. 165
  assert.deepEqual(consulterPerils(20).etats, [{ id: 'effraye', niveau: 'mineur' }]); // 11-40 Ébranlé, p. 165
  assert.deepEqual(consulterPerils(58).etats, [{ id: 'sonne', niveau: 'mineur' }]); // 56-60 Retour de flamme, p. 165
  assert.deepEqual(consulterPerils(93).etats, [{ id: 'inconscient' }]); // 91-95 Onde de choc, p. 165
});

// ---------------------------------------------------------------------------
// Seuil Warp et plancher soutenu (p. 162-163)
// ---------------------------------------------------------------------------

test('seuilWarpDe = BFM + bonus de Seuil du psyker (p. 163 : ex. talent Psyker assermenté)', () => {
  // RV3 : psyker assermenté -> Seuil = double du bonus de FM (talent Psyker assermenté), p. 115, rappel p. 162
  assert.equal(seuilWarpDe(psyker()), 10); // FM 45 -> BFM 4, doublé = 8, +2 = 10
  assert.equal(seuilWarpDe(psyker({ psyker: null })), 4); // champ absent lu comme vide
  assert.equal(seuilWarpDe(psyker({ psyker: { assermente: false, seuilWarpBonus: null, pouvoirs: [] } })), 4);
  assert.equal(seuilWarpDe(psyker({ carac: { FM: 51 } })), 12); // RV3 : assermenté, p. 115 -> BFM 5 doublé = 10, +2 = 12
});

test('plancherWarpSoutenu = somme des Warp Rating des pouvoirs soutenus (p. 162)', () => {
  assert.equal(plancherWarpSoutenu([]), 0);
  assert.equal(plancherWarpSoutenu(), 0); // absent -> vide
  assert.equal(plancherWarpSoutenu([{ id: 'a', warpRating: 2 }, { id: 'b', warpRating: 3 }]), 5);
  assert.equal(plancherWarpSoutenu([{ id: 'a' }]), 0); // warpRating absent -> 0
});

// ---------------------------------------------------------------------------
// Manifestation (p. 161-163) : exemples du livre p. 162
// ---------------------------------------------------------------------------

test('manifesterPouvoir : exemples p. 162 — Sear (WR 1) raté à -3 DR -> +1 Charge ; Vortex of Doom (WR 4) raté à -2 -> +2', () => {
  // Sear, test 50, jet 83 -> DR -3, échec : gain = min(1, 3) = 1, p. 162
  const r1 = manifesterPouvoir({ acteur: psyker(), pouvoir: SEAR }, desScriptes({ d100: [83] }));
  assert.equal(r1.test.dr, -3);
  assert.equal(r1.test.reussi, false);
  assert.equal(r1.gainWarp, 1);
  assert.equal(r1.acteur.chargeWarp, 1);
  assert.equal(r1.maladresse, false);
  // Vortex of Doom, jet 72 -> DR -2, échec : gain = min(4, 2) = 2, p. 162
  const r2 = manifesterPouvoir({ acteur: psyker(), pouvoir: VORTEX }, desScriptes({ d100: [72] }));
  assert.equal(r2.test.dr, -2);
  assert.equal(r2.gainWarp, 2);
  assert.equal(r2.acteur.chargeWarp, 2);
});

test('manifesterPouvoir : succès -> gain = Warp Rating du pouvoir (p. 162)', () => {
  const r = manifesterPouvoir({ acteur: psyker(), pouvoir: VORTEX }, desScriptes({ d100: [30] })); // DR +2
  assert.equal(r.test.reussi, true);
  assert.equal(r.gainWarp, 4);
  assert.equal(r.acteur.chargeWarp, 4);
});

test('manifesterPouvoir : double réussi (critique) -> Warp Rating - BFM, min 1, sans coup critique direct (p. 162)', () => {
  // jet 22 (double), seuil 50 -> DR +3, réussi : WR 6 - BFM 4 = 2
  const r1 = manifesterPouvoir({ acteur: psyker(), pouvoir: { id: 'p6', nom: 'P6', warpRating: 6 } }, desScriptes({ d100: [22] }));
  assert.equal(r1.double, true);
  assert.equal(r1.test.reussi, true);
  assert.equal(r1.test.critique, false); // p. 162 : les pouvoirs psychiques ne font pas de coup critique
  assert.equal(r1.gainWarp, 2);
  // WR 3 - BFM 4 -> min 1, p. 162
  const r2 = manifesterPouvoir({ acteur: psyker(), pouvoir: { id: 'p3', nom: 'P3', warpRating: 3 } }, desScriptes({ d100: [33] }));
  assert.equal(r2.double, true);
  assert.equal(r2.gainWarp, 1); // max(1, 3 - 4)
});

test('manifesterPouvoir : maladresse (99-00 ou double en échec) -> gain doublé (p. 162, 188, 213)', () => {
  // jet 99 : échec automatique + maladresse, DR -4 ; WR 2 -> min(2, 4) = 2, doublé = 4
  const r1 = manifesterPouvoir({ acteur: psyker(), pouvoir: { id: 'p2', nom: 'P2', warpRating: 2 } }, desScriptes({ d100: [99] }));
  assert.equal(r1.maladresse, true);
  assert.equal(r1.test.reussi, false);
  assert.equal(r1.gainWarp, 4);
  // jet 66 (double en échec), DR -1 ; WR 3 -> min(3, 1) = 1, doublé = 2
  const r2 = manifesterPouvoir({ acteur: psyker(), pouvoir: { id: 'p3', nom: 'P3', warpRating: 3 } }, desScriptes({ d100: [66] }));
  assert.equal(r2.maladresse, true);
  assert.equal(r2.double, true);
  assert.equal(r2.gainWarp, 2);
});

test('manifesterPouvoir : Poussée ajoute un Avantage et +1d10 de Charge quel que soit le résultat (p. 162)', () => {
  const des = desScriptes({ d100: [38], lancer: [['1d10', 7]] });
  const r = manifesterPouvoir({ acteur: psyker(), pouvoir: VORTEX, pousser: true }, des);
  assert.equal(r.test.avantage.net, 1); // 'poussee' ajouté aux avantages, p. 162
  assert.ok(des.motifs.includes('poussee-warp'));
  assert.equal(r.pousseeJet, 7);
  assert.equal(r.test.reussi, true); // jet 38, seuil 50 -> DR +2
  assert.equal(r.gainWarp, 4 + 7); // WR + 1d10, p. 162
  assert.equal(r.perils, null); // pas de Périls sans échec + maladresse
  // Poussée avec échec simple (pas de maladresse) : le 1d10 est quand même ajouté, pas de Périls
  // jet 56 : échec marginal -0 (56 > seuil 50), pas un double, inverse 65 défavorable -> pas de choix
  const r2 = manifesterPouvoir({ acteur: psyker(), pouvoir: SEAR, pousser: true }, desScriptes({ d100: [56], lancer: [['1d10', 3]] }));
  assert.equal(r2.test.reussi, false);
  assert.equal(r2.maladresse, false);
  assert.equal(r2.gainWarp, 0 + 3); // min(WR 1, |−0|) = 0, + 1d10, p. 162
  assert.equal(r2.perils, null);
});

test('manifesterPouvoir : Poussée + échec + maladresse -> Périls du Warp immédiats (p. 162, 166)', () => {
  // RV3 : seuil 10 (assermenté, double du BFM, p. 115) ; charge initiale 4 + gain 7 = 11 > 10 -> excédent 1
  const acteur = psyker({ chargeWarp: 4, soutenus: [{ id: 'sear', nom: 'Sear', warpRating: 1, soutenu: true }] });
  // jet 99 (maladresse), WR 1 -> gain min(1,4)*2 = 2, +1d10 = 5 -> gain 7 ; charge 11 > seuil 10 -> excédent 1
  // Périls : 1d100 = 50, total = 50 + 10*1 = 60 -> entrée 56-60 'backlash' (Corruption 2, Sonné), p. 165
  const des = desScriptes({ d100: [99, 50], lancer: [['1d10', 5]] });
  const r = manifesterPouvoir({ acteur, pouvoir: SEAR, pousser: true }, des);
  assert.equal(r.maladresse, true);
  assert.equal(r.gainWarp, 7);
  assert.ok(des.motifs.includes('perils-warp'));
  assert.equal(r.perils.entree.id, 'backlash');
  assert.equal(r.perils.total, 60); // 1d100 + 10 x excédent, p. 166
  assert.equal(r.acteur.corruption, 2); // Corruption de la table p. 165
  assert.deepEqual(r.acteur.etats, [{ id: 'sonne', niveau: 'mineur' }]);
  assert.equal(r.acteur.chargeWarp, 0); // remise à 0 après les Périls, p. 166
  assert.deepEqual(r.acteur.soutenus, []); // pouvoirs soutenus terminés, p. 162
});

test('manifesterPouvoir : Abjuration, -1 DR cumulé à partir de la 2e tentative, chaque DR positif retranche 1 DR (p. 163)', () => {
  // deux abjurateurs avec DR brut 3 : pénalités 0 puis -1 -> retranches 3 puis 2 -> bonusDR -5
  const des = desScriptes({ d100: [40] });
  const r = manifesterPouvoir({ acteur: psyker(), pouvoir: VORTEX, abjurations: [3, 3] }, des);
  assert.equal(r.test.bonusDR, -5);
  assert.equal(r.test.dr, 1 - 5); // jet 40, seuil 50 -> DR base +1, puis -5 -> -4, échec
  assert.equal(r.test.reussi, false);
  assert.equal(r.gainWarp, 4); // min(WR 4, |−4|)
  // un seul abjurateur DR 2 : bonusDR -2, DR final -1, gain min(4, 1) = 1
  const r2 = manifesterPouvoir({ acteur: psyker(), pouvoir: VORTEX, abjurations: [{ dr: 2 }] }, desScriptes({ d100: [40] }));
  assert.equal(r2.test.bonusDR, -2);
  assert.equal(r2.test.dr, -1);
  assert.equal(r2.gainWarp, 1);
  // DR insuffisant après pénalité : 3e tentative DR 1 -> 1 - 2 = -1, aucune retranche
  const r3 = manifesterPouvoir({ acteur: psyker(), pouvoir: VORTEX, abjurations: [5, 5, 1] }, desScriptes({ d100: [40] }));
  assert.equal(r3.test.bonusDR, -(5 + 4)); // la 3e ne contribue pas (1 - 2 < 0)
});

test('abjurerSorcier : test de Maîtrise psychique (+0) d’un psyker adverse, motif tracé (p. 163)', () => {
  const des = desScriptes({ d100: [30] });
  const r = abjurerSorcier(psyker(), des);
  assert.equal(r.dr, 2); // jet 30, seuil 50 -> DR +2
  assert.equal(r.reussi, true);
  assert.ok(des.motifs.includes('abjurer-sorcier'));
  // le DR brut est ensuite passé à manifesterPouvoir (pénalité cumulée appliquée par le moteur)
  const r2 = manifesterPouvoir({ acteur: psyker(), pouvoir: VORTEX, abjurations: [r.dr] }, desScriptes({ d100: [40] }));
  assert.equal(r2.test.bonusDR, -2);
});

test('manifesterPouvoir : Avantage avec choix d’inversion -> enAttenteInversion, jamais contourné (p. 189)', () => {
  const acteur = psyker();
  const des = desScriptes({ d100: [72] }); // 72 -> 27 inversé, avantage 'cache'
  const r = manifesterPouvoir({ acteur, pouvoir: VORTEX, avantages: ['cache'] }, des);
  assert.equal(r.enAttenteInversion, true);
  assert.equal(r.apercu.choixRequis, true);
  assert.equal(r.acteur.chargeWarp, 0); // rien n'est appliqué tant que le MJ n'a pas choisi
  assert.equal(des.restants().d100, 0);
  // avec optionId explicite, le choix est appliqué (p. 189)
  const r2 = manifesterPouvoir({ acteur, pouvoir: VORTEX, avantages: ['cache'], optionId: 'reverse' }, desScriptes({ d100: [72] }));
  assert.equal(r2.enAttenteInversion, false);
  assert.equal(r2.test.jet, 27);
  assert.equal(r2.test.dr, 3);
  assert.equal(r2.gainWarp, 4); // succès, pas de double sur 27
});

test('manifesterPouvoir : compétence du pouvoir et carac de repli FM (p. 161-162)', () => {
  // pouvoir avec compétence propre 'Télépathie (Communication)' absente -> compétence parente absente -> FM 45
  const r = manifesterPouvoir(
    { acteur: psyker({ competences: {} }), pouvoir: { id: 'p', nom: 'P', warpRating: 2, competence: 'Télépathie (Communication)' } },
    desScriptes({ d100: [40] })
  );
  assert.equal(r.test.seuil, 45); // repli sur la caractéristique FM, p. 92/316
  assert.equal(r.test.dr, 0); // jet 40, seuil 45 -> dizaines 4-4 = 0, jet <= seuil -> réussite marginale +0
  assert.equal(r.test.reussi, true);
  assert.equal(r.gainWarp, 2);
  // kind 'melee' pour une attaque psychique : jamais de coup critique, même sur un double (p. 162)
  const r2 = manifesterPouvoir(
    { acteur: psyker(), pouvoir: { id: 'smite', nom: 'Smite', warpRating: 3, kind: 'melee' } },
    desScriptes({ d100: [22] })
  );
  assert.equal(r2.test.critique, false); // p. 162 : les pouvoirs psychiques ne causent pas de coups critiques
  assert.ok(r2.test.options.every(o => o.critique === false)); // idem sur chaque option d'inversion
  assert.equal(r2.double, true);
  assert.equal(r2.gainWarp, 1); // p. 162 : double réussi -> WR 3 - BFM 4, min 1
  // idem en 'tir', et aussi dans l'aperçu tant que le MJ n'a pas choisi (p. 162, 189)
  const r3 = manifesterPouvoir(
    { acteur: psyker(), pouvoir: { id: 'smite', nom: 'Smite', warpRating: 3, kind: 'tir' } },
    desScriptes({ d100: [22] })
  );
  assert.equal(r3.test.critique, false);
  const r4 = manifesterPouvoir(
    { acteur: psyker(), pouvoir: { id: 'smite', nom: 'Smite', warpRating: 3, kind: 'melee' }, avantages: ['cache'] },
    desScriptes({ d100: [72] })
  );
  assert.equal(r4.enAttenteInversion, true);
  assert.ok(r4.apercu.options.every(o => o.critique === false)); // aucune option ne signale de critique
});

test('manifesterPouvoir : dé manquant -> RangeError ; fournisseur rng accepté ; acteur non muté', () => {
  assert.throws(() => manifesterPouvoir({ acteur: psyker(), pouvoir: SEAR }, desScriptes({})), RangeError);
  // des = fonction rng : d100 = 1 + floor(rng() * 100) ; 0.29 -> jet 29, seuil 50 -> DR +3, succès, gain = WR
  const r = manifesterPouvoir({ acteur: psyker(), pouvoir: VORTEX }, () => 0.29);
  assert.equal(r.test.jet, 1 + Math.floor(0.29 * 100));
  assert.equal(r.test.reussi, true);
  assert.equal(r.gainWarp, 4);
  // pureté : l'acteur passé en paramètre n'est jamais muté
  const acteur = psyker({ chargeWarp: 2 });
  const snapshot = JSON.stringify(acteur);
  manifesterPouvoir({ acteur, pouvoir: VORTEX }, desScriptes({ d100: [30] }));
  purgerWarp(acteur, {}, desScriptes({ d100: [30, 20] })); // test de Purgation puis Phénomènes
  verifierDepassementWarp(psyker({ chargeWarp: 9 }), desScriptes({ d100: [80] }));
  assert.equal(JSON.stringify(acteur), snapshot);
});

// ---------------------------------------------------------------------------
// Pouvoirs soutenus (p. 162)
// ---------------------------------------------------------------------------

test('soutenirPouvoir / cesserSoutien : plancher de Charge Warp tant que le pouvoir est soutenu (p. 162)', () => {
  let r = soutenirPouvoir(psyker(), VORTEX);
  assert.equal(r.acteur.soutenus.length, 1);
  assert.equal(r.acteur.soutenus[0].soutenu, true);
  assert.equal(plancherWarpSoutenu(r.acteur.soutenus), 4);
  r = soutenirPouvoir(r.acteur, SEAR);
  assert.equal(plancherWarpSoutenu(r.acteur.soutenus), 5); // 4 + 1
  r = cesserSoutien(r.acteur, 'vortex-of-doom');
  assert.deepEqual(r.acteur.soutenus.map(s => s.id), ['sear']);
  r = cesserSoutien(r.acteur); // sans id : tous les soutiens cessent
  assert.deepEqual(r.acteur.soutenus, []);
});

// ---------------------------------------------------------------------------
// Purgation (p. 163-164)
// ---------------------------------------------------------------------------

test('purgerWarp : succès, test Discipline (Psychique) +0, retire BFM + DR sans descendre sous le plancher ni 0 (p. 163)', () => {
  // Discipline (Psychique) 45, jet 40 -> DR +0 réussite marginale ; BFM 4 -> retire 4 ; charge 10 -> 6
  const des = desScriptes({ d100: [40, 30] }); // test de Purgation, puis Phénomènes
  const r = purgerWarp(psyker({ chargeWarp: 10 }), {}, des);
  assert.equal(r.reussi, true);
  assert.equal(r.test.dr, 0);
  assert.equal(r.retrait, 4); // BFM 4 + DR 0, p. 163
  assert.equal(r.acteur.chargeWarp, 6);
  assert.ok(des.motifs.includes('purgation'));
  assert.ok(des.motifs.includes('phenomenes-psychiques'));
  // Phénomènes p. 164 : 1d100 = 30, +10 par Charge retirée (p. 163) -> total 30 + 40 = 70 -> 68-71 'froid-glacial'
  assert.equal(r.phenomenes.length, 1);
  assert.equal(r.phenomenes[0].id, 'froid-glacial');
  assert.equal(r.perils, null);
});

test('purgerWarp : le plancher soutenu est respecté (p. 162-163)', () => {
  // charge 6, soutenu WR 5 -> plancher 5 ; jet 30 -> DR +1 ; retire min(BFM 4 + 1, 6 - 5) = 1 -> charge 5
  const acteur = psyker({ chargeWarp: 6, soutenus: [{ id: 'v', warpRating: 5, soutenu: true }] });
  const r = purgerWarp(acteur, {}, desScriptes({ d100: [30, 10] })); // phénomènes : 10 + 10 = 20 -> 11-45 'givre'
  assert.equal(r.retrait, 1);
  assert.equal(r.acteur.chargeWarp, 5); // jamais sous le plancher soutenu
  assert.equal(r.phenomenes[0].id, 'givre');
});

test('purgerWarp : échec -> aucune Charge retirée, pas de jet de Phénomènes (p. 163)', () => {
  const des = desScriptes({ d100: [90] }); // Discipline 45, jet 90 -> DR -5, échec
  const r = purgerWarp(psyker({ chargeWarp: 10 }), {}, des);
  assert.equal(r.reussi, false);
  assert.equal(r.retrait, 0);
  assert.equal(r.acteur.chargeWarp, 10);
  assert.deepEqual(r.phenomenes, []);
  assert.equal(des.restants().d100, 0); // aucun dé de Phénomènes consommé
});

test('purgerWarp horsCombat : remet à plancher soutenu, un seul jet de Phénomènes sans modificateur (p. 163)', () => {
  const acteur = psyker({ chargeWarp: 10, soutenus: [{ id: 'v', warpRating: 5, soutenu: true }] });
  const des = desScriptes({ d100: [47] }); // un seul d100, sans test de Purgation
  const r = purgerWarp(acteur, { horsCombat: true }, des);
  assert.equal(r.horsCombat, true);
  assert.equal(r.reussi, true);
  assert.equal(r.test, null); // aucun test hors stress, p. 163
  assert.equal(r.retrait, 5); // 10 - plancher 5
  assert.equal(r.acteur.chargeWarp, 5);
  assert.equal(r.phenomenes[0].id, 'hurlement-banshee'); // jet 47 -> 46-49, sans modificateur
  assert.equal(des.restants().d100, 0);
  assert.ok(des.motifs.includes('phenomenes-psychiques'));
});

test('purgerWarp : Phénomènes 126+ -> Périls du Warp comme si le test de contrôle était raté (p. 164, 166)', () => {
  // charge 10, plancher 0 ; Purgation jet 40 -> DR +0, retire 4 -> charge 6 (= seuil, excédent 0)
  // Phénomènes : 95 + 40 = 135 -> 126+ Périls ; jet de Périls 11 -> total 11 -> 'rattled' (Corruption 1)
  const des = desScriptes({ d100: [40, 95, 11] });
  const r = purgerWarp(psyker({ chargeWarp: 10 }), {}, des);
  assert.equal(r.phenomenes.at(-1).id, 'perils-du-warp');
  assert.equal(r.perils.entree.id, 'rattled');
  assert.equal(r.perils.total, 11); // excédent 0 -> pas de +10
  assert.equal(r.acteur.corruption, 1);
  assert.equal(r.acteur.chargeWarp, 0); // remise à 0 après les Périls, p. 166
});

test('purgerWarp : Phénomènes 101-125 (Perforation psychique) -> relance en ignorant les 101+, effet final persistant, jamais de Périls (p. 164)', () => {
  // +10 par Charge retirée (p. 163) : Purgation jet 40 -> DR +0, retrait 4 -> +40 ;
  // Phénomènes 80 + 40 = 120 -> 101-125 ; relance 90 + 40 = 130 -> 126+ ignoré ; relance 60 + 40 = 100 -> 96-100
  const des = desScriptes({ d100: [40, 80, 90, 60] });
  const r = purgerWarp(psyker({ chargeWarp: 10 }), {}, des);
  assert.equal(r.phenomenes.length, 2);
  assert.equal(r.phenomenes[0].id, 'perforation-psychique');
  assert.equal(r.phenomenes[1].id, 'echos-du-warp');
  assert.equal(r.phenomenes[1].persistant, true); // p. 164 : effets standard ET persistant du résultat final
  assert.equal(r.perils, null); // jamais de Périls depuis 101-125, même sur une relance à 126+
  assert.equal(des.restants().d100, 0);
  // borne 125 atteinte : plancher soutenu 7 -> retrait min(BFM 4, 10 - 7) = 3 -> +30 ;
  // Phénomènes 95 + 30 = 125 -> 101-125 ; relance 100 + 30 = 130 -> 126+ ignoré ; relance 65 + 30 = 95 -> 86-95
  const acteur = psyker({ chargeWarp: 10, soutenus: [{ id: 'v', warpRating: 7, soutenu: true }] });
  const des2 = desScriptes({ d100: [40, 95, 100, 65] });
  const r2 = purgerWarp(acteur, {}, des2);
  assert.equal(r2.retrait, 3);
  assert.equal(r2.phenomenes[0].id, 'perforation-psychique');
  assert.equal(r2.phenomenes[1].id, 'voile-de-tenebres');
  assert.equal(r2.phenomenes[1].persistant, true);
  assert.equal(r2.perils, null);
  assert.equal(des2.restants().d100, 0);
});

test('purgerWarp : modificateur >= 100 (10+ Charges purgées, +10 chacune p. 163) -> relance sans modificateur pour garantir un résultat 11-100 (p. 164)', () => {
  // Discipline (Psychique) 65, jet 5 -> DR +6 (réussite auto 01-05, p. 188) ; BFM 4 + 6 = 10 ; charge 12 -> retrait 10 -> +100
  const acteur = psyker({ chargeWarp: 12, competences: { 'Maîtrise psychique': 50, 'Discipline (Psychique)': 65 } });
  // Phénomènes : 20 + 100 = 120 -> 101-125 ; relance sans modificateur (mod >= 100) : 30 -> 11-45 'givre'
  const des = desScriptes({ d100: [5, 20, 30] });
  const r = purgerWarp(acteur, {}, des);
  assert.equal(r.retrait, 10);
  assert.equal(r.phenomenes.length, 2);
  assert.equal(r.phenomenes[0].id, 'perforation-psychique');
  assert.equal(r.phenomenes[1].id, 'givre');
  assert.equal(r.phenomenes[1].persistant, true);
  assert.equal(r.perils, null); // la relance à 101+ n'a jamais déclenché les Périls
  assert.equal(r.acteur.chargeWarp, 2); // 12 - 10
  assert.equal(des.restants().d100, 0);
});

test('purgerWarp horsCombat : la Charge ne remonte jamais au-dessus de sa valeur actuelle (plancher soutenu > charge)', () => {
  // charge 3, soutenu WR 5 -> plancher 5 ; retrait = max(0, 3 - 5) = 0 -> chargeWarp = charge - retrait = 3 (et non 5)
  const acteur = psyker({ chargeWarp: 3, soutenus: [{ id: 'v', warpRating: 5, soutenu: true }] });
  const r = purgerWarp(acteur, { horsCombat: true }, desScriptes({ d100: [20] })); // 20 -> 11-45 'givre'
  assert.equal(r.retrait, 0);
  assert.equal(r.acteur.chargeWarp, 3);
  assert.equal(r.phenomenes[0].id, 'givre');
});

test('purgerWarp / verifierDepassementWarp : Avantage avec choix d’inversion transmis -> enAttenteInversion (p. 189)', () => {
  const r = purgerWarp(psyker({ chargeWarp: 10 }), { avantages: ['cache'] }, desScriptes({ d100: [72] })); // 72 -> 27, choix requis
  assert.equal(r.enAttenteInversion, true);
  assert.equal(r.apercu.choixRequis, true);
  // RV3 : seuil 10 (p. 115) -> charge 11 pour dépasser
  const r2 = verifierDepassementWarp(psyker({ chargeWarp: 11 }), desScriptes({ d100: [72] }), { avantages: ['cache'] });
  assert.equal(r2.depasse, true);
  assert.equal(r2.enAttenteInversion, true);
  assert.equal(r2.apercu.choixRequis, true);
});

// ---------------------------------------------------------------------------
// Dépassement du Seuil Warp (p. 166) et Périls (p. 165)
// ---------------------------------------------------------------------------

test('verifierDepassementWarp : charge <= seuil -> rien (p. 166)', () => {
  const des = desScriptes({});
  const r = verifierDepassementWarp(psyker({ chargeWarp: 6 }), des); // seuil 6
  assert.equal(r.depasse, false);
  assert.equal(r.acteur.chargeWarp, 6);
  assert.equal(des.restants().d100, 0); // aucun dé consommé
});

test('verifierDepassementWarp : dépassement, échec du test de contrôle -> perilsEnAttente { excedent } (p. 166)', () => {
  const des = desScriptes({ d100: [80] }); // Maîtrise psychique 50, jet 80 -> DR -3, échec
  // RV3 : seuil 10 (p. 115) -> charge 12, excédent 2
  const r = verifierDepassementWarp(psyker({ chargeWarp: 12 }), des);
  assert.equal(r.depasse, true);
  assert.equal(r.reussi, false);
  assert.deepEqual(r.perilsEnAttente, { excedent: 2 }); // 12 - 10
  assert.deepEqual(r.acteur.perilsEnAttente, { excedent: 2 });
  assert.ok(des.motifs.includes('controle-warp'));
});

test('verifierDepassementWarp : succès -> pouvoirs soutenus deviennent Overt (p. 166)', () => {
  // RV3 : seuil 10 (p. 115) -> charge 11 pour dépasser
  const acteur = psyker({ chargeWarp: 11, soutenus: [{ id: 'sear', warpRating: 1, soutenu: true }] });
  const r = verifierDepassementWarp(acteur, desScriptes({ d100: [30] })); // DR +2, succès
  assert.equal(r.reussi, true);
  assert.equal(r.overt, true);
  assert.equal(r.acteur.soutenus[0].overt, true);
  assert.equal(r.acteur.perilsEnAttente ?? null, null);
  assert.equal(r.acteur.chargeWarp, 11); // la Charge n'est pas retirée, p. 166
});

test('resoudrePerilsWarp : 1d100 + 10 x excédent, Corruption appliquée, charge remise à 0, soutiens terminés (p. 165-166)', () => {
  // perilsEnAttente { excedent: 2 } ; jet 50 -> total 50 + 20 = 70 -> 66-70 'photosensibilite' (Corruption 2)
  const acteur = psyker({ chargeWarp: 8, corruption: 1, perilsEnAttente: { excedent: 2 }, soutenus: [{ id: 'sear', warpRating: 1, soutenu: true }] });
  const des = desScriptes({ d100: [50] });
  const r = resoudrePerilsWarp(acteur, {}, des);
  assert.equal(r.jet, 50);
  assert.equal(r.total, 70); // +10 par point au-delà du Seuil, p. 166
  assert.equal(r.entree.id, 'photosensibilite');
  assert.equal(r.entree.corruption, 2);
  assert.equal(r.acteur.corruption, 3); // 1 + 2
  assert.equal(r.acteur.chargeWarp, 0); // p. 166
  assert.deepEqual(r.acteur.soutenus, []); // p. 162
  assert.equal(r.acteur.perilsEnAttente, null);
  assert.ok(des.motifs.includes('perils-warp'));
  // excédent explicite prioritaire
  const r2 = resoudrePerilsWarp(psyker(), { excedent: 3 }, desScriptes({ d100: [10] })); // 10 + 30 = 40 -> 'rattled'
  assert.equal(r2.total, 40);
  assert.equal(r2.entree.id, 'rattled');
  assert.equal(r2.acteur.corruption, 1);
  assert.deepEqual(r2.acteur.etats, [{ id: 'effraye', niveau: 'mineur' }]); // 11-40 Ébranlé, p. 165
});

// ---------------------------------------------------------------------------
// Contrat du module : import unique, aucun DOM
// ---------------------------------------------------------------------------

test('psychique.js : seul import autorisé ./regles.js, aucun accès au DOM', () => {
  const src = readFileSync(new URL('../../../imperium/psychique.js', import.meta.url), 'utf8');
  const imports = [...src.matchAll(/^\s*import\s+[^;]*from\s+'([^']+)'/gm)].map(m => m[1]);
  assert.deepEqual(imports, ['./regles.js']);
  assert.ok(!/\bdocument\b|\bwindow\b|localStorage|fetch\(/.test(src), 'aucun accès au DOM ou au réseau');
});
