// Lot RV8 : sept remarques mineures de la contre-vérification de la recette v2.
// - Crise de foi (IPG p. 35) : `nouvellePhilosophie` obligatoire quand le Patron a une
//   Philosophie, de l'axe opposé, de `PHILOSOPHIES_INQUISITION` ; elle remplace la
//   Philosophie et l'axe suit ; le journal note « Philosophie : <avant> → <après> ».
// - Refus : « n'est pas sur la fiche du Patron ».
// - Attaque de mêlée à mains nues (Core p. 128 : Mêlée (Mains nues), 0 + BF, Inefficace)
//   pour un participant sans arme de mêlée.
// - Journal d'Influence en phrase française ; nom français de la table d'événements.
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import {
  creerCampagne, definirPatron, declencherCriseDeFoi,
  ajusterInfluencePatron, ajusterInfluencePersonnelle,
  consulterEvenement, LIBELLE_TABLE_EVENEMENTS, PHILOSOPHIES_INQUISITION
} from '../../../imperium/campagne.js';
import { texteEntreeJournalCampagne, rendrePanneauCampagne } from '../../../imperium/ui-campagne.js';
import { composerRencontre, commencerRound, attaquerMelee, participant, acteurCourant } from '../../../imperium/rencontre.js';
import { reserveDeDepart } from '../../../imperium/donnees-depart.js';
import { ajouterProfil } from '../../../imperium/profils.js';

/** Fournisseur de dés scriptés : un appel par dé ; dé manquant -> RangeError. */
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
      return e[1];
    }
  };
}

const PROFILS = [{ id: 'acolyte', nom: 'Acolyte' }];
const OPTS = c => ({ campagne: c, profils: PROFILS });

function patronAvecCrise(philosophie = 'thorian') {
  return definirPatron(creerCampagne(), {
    nom: 'Inquisiteur Test', faction: 'inquisition', philosophie,
    boons: ['limitless-authority'], liabilities: ['crisis-of-faith']
  });
}

// ---------------------------------------------------------------------------
// 1. Crise de foi : nouvellePhilosophie (IPG p. 35)
// ---------------------------------------------------------------------------

test('RV8 — crise de foi : nouvellePhilosophie de l\'axe opposé acceptée, remplace la Philosophie, l\'axe suit (IPG p. 35)', () => {
  const c = patronAvecCrise('thorian'); // puritain
  const c2 = declencherCriseDeFoi(c, { nouvellePhilosophie: 'isstvanian', nouveauBoon: 'beacon-of-judgement', nouvelleLiability: 'enemy', factionGain: 'mechanicus' });
  assert.equal(c2.patron.philosophie, 'isstvanian');
  assert.equal(c2.patron.axe, 'radical'); // l'axe suit la nouvelle Philosophie
  assert.equal(c2.influencePatron.inquisition, 1); // -1 Inquisition, p. 35
  assert.equal(c2.influencePatron.mechanicus, 1); // +1 faction au choix, p. 35
  const j = c2.journal.at(-1);
  assert.equal(j.type, 'crise-de-foi');
  assert.deepEqual([j.philosophieAvant, j.philosophieApres], ['thorian', 'isstvanian']);
  const texte = texteEntreeJournalCampagne(j, OPTS(c2));
  assert.match(texte, /Philosophie : Thorien → Isstvanien/);
  // Entrée non mutée.
  assert.equal(c.patron.philosophie, 'thorian');
  assert.equal(c.patron.axe, 'puritain');
});

test('RV8 — crise de foi : nouvellePhilosophie du même axe, inconnue ou absente refusées (RangeError, IPG p. 35)', () => {
  const c = patronAvecCrise('thorian'); // axe puritain
  // Même axe refusé.
  assert.throws(() => declencherCriseDeFoi(c, { nouvellePhilosophie: 'monodominant' }), err => {
    assert.ok(err instanceof RangeError);
    assert.match(err.message, /axe opposé/);
    assert.match(err.message, /IPG p\. 35/);
    return true;
  });
  // Philosophie inconnue refusée.
  assert.throws(() => declencherCriseDeFoi(c, { nouvellePhilosophie: 'inconnue' }), err => {
    assert.ok(err instanceof RangeError);
    assert.match(err.message, /Philosophie inconnue : inconnue/);
    return true;
  });
  // IPG p. 35 ne limite pas le choix : les quatorze Philosophies (IPG p. 29-31 ; IGG p. 15-29). Une radicale
  // de l'IGG est acceptée depuis une puritaine, et refusée pour l'axe depuis une radicale.
  assert.equal(declencherCriseDeFoi(c, { nouvellePhilosophie: 'xanthism' }).patron.philosophie, 'xanthism');
  assert.throws(() => declencherCriseDeFoi(patronAvecCrise('polypsykana'), { nouvellePhilosophie: 'xanthism' }), /axe opposé/);
  // Exigée quand le Patron a une Philosophie.
  assert.throws(() => declencherCriseDeFoi(c, {}), err => {
    assert.ok(err instanceof RangeError);
    assert.match(err.message, /nouvellePhilosophie est obligatoire/);
    assert.match(err.message, /IPG p\. 35/);
    return true;
  });
  // La campagne d'entrée n'est pas modifiée par les refus.
  assert.equal(c.patron.philosophie, 'thorian');
  assert.ok(c.patron.liabilities.includes('crisis-of-faith'));
});

test('RV8 — crise de foi : Patron sans Philosophie, axe déterminé -> bascule seule (IPG p. 35)', () => {
  const c = definirPatron(creerCampagne(), { nom: 'I', faction: 'inquisition', axe: 'puritain', liabilities: ['crisis-of-faith'] });
  const c2 = declencherCriseDeFoi(c, {});
  assert.equal(c2.patron.axe, 'radical');
  assert.equal(c2.patron.philosophie, undefined);
  const j = c2.journal.at(-1);
  assert.equal(j.philosophieApres, null);
  assert.doesNotMatch(texteEntreeJournalCampagne(j, OPTS(c2)), /Philosophie :/);
});

test('RV8 — crise de foi : refus « n\'est pas sur la fiche du Patron » (IPG p. 35)', () => {
  const c = patronAvecCrise('thorian');
  const aboutie = declencherCriseDeFoi(c, { nouvellePhilosophie: 'isstvanian' });
  assert.throws(() => declencherCriseDeFoi(aboutie, { nouvellePhilosophie: 'isstvanian' }), err => {
    assert.ok(err instanceof RangeError);
    assert.match(err.message, /le Handicap « Crise de foi » n'est pas sur la fiche du Patron \(IPG p\. 35\)/);
    assert.doesNotMatch(err.message, /crisis-of-faith/);
    return true;
  });
});

test('RV8 — formulaire crise de foi : « Nouvelle Philosophie » ne propose que l\'axe opposé (noms français, nom anglais en infobulle)', () => {
  const html = rendrePanneauCampagne({ reserve: { profils: [] }, campagne: patronAvecCrise('thorian') });
  const bloc = html.slice(html.indexOf('id="camp-crise-philosophie"'), html.indexOf('id="camp-crise-faction"'));
  assert.match(bloc, /id="camp-crise-philosophie"[^>]*>/);
  // Axe opposé au Patron (Thorien = puritain) : les 4 Philosophies radicales de l'IPG.
  for (const id of ['isstvanian', 'oblationist', 'polypsykana', 'recongregator']) assert.ok(bloc.includes(`value="${id}"`), `option ${id} attendue`);
  for (const id of ['thorian', 'amalathian', 'monodominant']) assert.ok(!bloc.includes(`value="${id}"`), `option ${id} de l'axe puritain refusée`);
  // Nom français affiché, nom anglais en infobulle.
  assert.match(bloc, /<option value="isstvanian" title="Isstvanian">Isstvanien<\/option>/);
  // Patron sans Philosophie ni axe : « aucune » proposée, liste complète.
  const sansPhilo = definirPatron(creerCampagne(), { nom: 'I', faction: 'inquisition', liabilities: ['crisis-of-faith'] });
  const html2 = rendrePanneauCampagne({ reserve: { profils: [] }, campagne: sansPhilo });
  const bloc2 = html2.slice(html2.indexOf('id="camp-crise-philosophie"'), html2.indexOf('id="camp-crise-faction"'));
  assert.ok(bloc2.includes('<option value="">aucune</option>'));
  assert.ok(bloc2.includes('value="thorian"') && bloc2.includes('value="isstvanian"'));
  // PHILOSOPHIES_INQUISITION porte un nomEn pour chaque Philosophie de l'IPG p. 29-31.
  for (const p of PHILOSOPHIES_INQUISITION) assert.ok(p.nomEn && p.nomEn.length > 0, `nomEn manquant pour ${p.id}`);
});

// ---------------------------------------------------------------------------
// 2. Attaque de mêlée à mains nues (Core p. 128)
// ---------------------------------------------------------------------------

const ZONES2 = [{ id: 'zone-1', nom: 'Zone 1', traits: [] }, { id: 'zone-2', nom: 'Zone 2', traits: [] }];

/** Réserve de départ + un PJ sans arme de mêlée (seulement un pistolet laser). */
function reserveSansMelee() {
  let r = reserveDeDepart();
  r = ajouterProfil(r, {
    id: 'acolyte', nom: 'Acolyte', kind: 'PJ', camp: 'pj',
    taille: 'moyenne', vitesse: 'normale',
    carac: { CC: 30, CT: 30, F: 30, E: 30, Ag: 50, Int: 30, Per: 30, FM: 30, Soc: 30 },
    competences: { Mêlée: 60, Tir: 40, Réflexes: 40 },
    armure: 0, armes: ['pistolet-laser'], resolution: 1, destinMax: 3,
    source: 'profil de test (sans arme de mêlée)'
  });
  return r;
}

test('RV8 — mêlée à mains nues : acceptée pour un participant sans arme de mêlée, dégâts 0 + BF, Inefficace (Core p. 128)', () => {
  const reserve = reserveSansMelee();
  let s = composerRencontre(reserve, ['acolyte', 'ganger'], { zones: ZONES2 });
  // p. 128 : l'arme « mains-nues » est dans les armes de la rencontre même sans arme de mêlée portée.
  assert.ok(s.armes['mains-nues'], 'mains-nues présent dans state.armes (p. 128)');
  assert.equal(s.armes['mains-nues'].degatsBase, 0);
  assert.equal(s.armes['mains-nues'].ajouteBF, true); // 0 + BF
  assert.deepEqual(s.armes['mains-nues'].traits, [{ id: 'ineffective' }]); // Inefficace, p. 128
  s = commencerRound(s);
  assert.equal(acteurCourant(s).id, 'acolyte'); // Ag 50 -> initiative 10 > 7
  const des = desScriptes({ d100: [30, 70] }); // attaque 30 (Mêlée 60 -> DR +3), défense 70 (Mêlée 40 -> DR -3)
  const avant = participant(s, 'ganger').blessures;
  s = attaquerMelee(s, { id: 'acolyte', cibleId: 'ganger', armeId: 'mains-nues' }, des);
  const j = s.journal.map(l => l.texte).join('\n');
  assert.match(j, /Attaque de mêlée : Acolyte \(Mains nues\) contre Ganger/);
  assert.match(j, /\(Mêlée \(Mains nues\)\) 30 : succès DR \+3/);
  // dégâts = 0 + BF 3 + diff. DR 6 - armure 2 doublée (Inefficace, p. 124) = 5 blessures (p. 211).
  assert.equal(participant(s, 'ganger').blessures - avant, 5);
});

test('RV8 — mêlée à mains nues : refusée pour un participant qui a une arme de mêlée, ou une arme qu\'il ne porte pas', () => {
  let r = reserveDeDepart();
  r = ajouterProfil(r, {
    id: 'helza', nom: 'Sœur Helza', kind: 'PJ', camp: 'pj',
    taille: 'moyenne', vitesse: 'normale',
    carac: { CC: 40, CT: 40, F: 37, E: 40, Ag: 50, Int: 40, Per: 40, FM: 51, Soc: 40 },
    competences: { Mêlée: 42, Tir: 40 }, armure: 2, armes: ['epee', 'pistolet-laser'], resolution: 3, destinMax: 3,
    source: 'Core Book p. 211'
  });
  let s = composerRencontre(r, ['helza', 'ganger'], { zones: ZONES2 });
  s = commencerRound(s);
  assert.equal(acteurCourant(s).id, 'helza');
  const des = desScriptes({ d100: [50] });
  // Helza porte une épée : « mains-nues » n'est pas dans sa liste -> refus.
  s = attaquerMelee(s, { id: 'helza', cibleId: 'ganger', armeId: 'mains-nues' }, des);
  assert.match(s.journal.at(-1).texte, /Arme inconnue pour Sœur Helza : mains-nues\./);
  // Une arme de mêlée qu'elle ne porte pas reste refusée aussi.
  s = attaquerMelee(s, { id: 'helza', cibleId: 'ganger', armeId: 'hache' }, des);
  assert.match(s.journal.at(-1).texte, /Arme inconnue pour Sœur Helza : hache\./);
  // L'arme mains nues de la rencontre reste utilisable par un participant sans arme de mêlée (pas de régression).
  const r2 = reserveSansMelee();
  let s2 = composerRencontre(r2, ['acolyte', 'ganger'], { zones: ZONES2 });
  s2 = commencerRound(s2);
  const des2 = desScriptes({ d100: [30, 70] });
  s2 = attaquerMelee(s2, { id: 'acolyte', cibleId: 'ganger', armeId: 'mains-nues' }, des2);
  assert.doesNotMatch(s2.journal.at(-1).texte, /Arme inconnue/);
});

// ---------------------------------------------------------------------------
// 3. Journal d'Influence en phrase française ; nom français de la table d'événements
// ---------------------------------------------------------------------------

test('RV8 — journal d\'Influence : « Influence auprès de <faction> : +1 (motif) », sans « variation · applique »', () => {
  let c = definirPatron(creerCampagne(), { nom: 'I', faction: 'inquisition' });
  c = ajusterInfluencePatron(c, 'mechanicus', +1, 'service rendu');
  const jP = c.journal.at(-1);
  assert.equal(jP.type, 'influence-patron');
  const tP = texteEntreeJournalCampagne(jP, OPTS(c));
  assert.equal(tP, 'Influence auprès de Adeptus Mechanicus : +1 (service rendu)');
  c = ajusterInfluencePersonnelle(c, 'acolyte', 'mechanicus', -2, 'insulte');
  const jS = c.journal.at(-1);
  assert.equal(jS.type, 'influence-personnelle');
  const tS = texteEntreeJournalCampagne(jS, OPTS(c));
  assert.equal(tS, 'Influence de Acolyte auprès de Adeptus Mechanicus : -2 (insulte)');
  for (const t of [tP, tS]) {
    assert.doesNotMatch(t, /variation/);
    assert.doesNotMatch(t, /applique/);
    assert.doesNotMatch(t, /mechanicus/); // identifiant brut de faction
  }
});

test('RV8 — table d\'événements : nom français « Inquisition » au journal et dans la liste (IPG p. 126-127)', () => {
  assert.equal(LIBELLE_TABLE_EVENEMENTS.inquisition, 'Inquisition');
  const entree = consulterEvenement('inquisition', 8);
  assert.equal(entree.id, 'etrange-individu'); // IPG p. 126
  let c = creerCampagne();
  c = { ...c, evenements: [{ id: 'etrange-individu', nom: 'Étrange individu', table: 'inquisition', jet: 8 }] };
  const html = rendrePanneauCampagne({ reserve: { profils: [] }, campagne: c });
  assert.match(html, /Étrange individu \(table Inquisition, jet 8\)/);
  assert.doesNotMatch(html, /table inquisition/);
  // Entrée de journal « evenement » : table résolue en français.
  const j = { type: 'evenement', id: 'etrange-individu', nom: 'Étrange individu', table: 'inquisition', jet: 8 };
  assert.match(texteEntreeJournalCampagne(j, OPTS(c)), /table : Inquisition/);
});
