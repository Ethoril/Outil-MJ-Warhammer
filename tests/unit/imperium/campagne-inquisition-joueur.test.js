// Imperium Maledictum : extensions Inquisition Player's Guide (IPG) du moteur de campagne.
// Valeurs vérifiées contre inquisition-joueur.txt (page PDF = page imprimée, citée en
// commentaire) ; alignements de tableaux lus dans inquisition-joueur.raw.txt :
// 3 Ordos et leurs 12 tables d10 (Boons/Liabilities puritain/radical) IPG p. 26-28 ;
// 7 Philosophies IPG p. 29-31 ; 18 Boons p. 32-35 + Duty Boon p. 25 (dont encart Liens qui
// unissent p. 32 et table Jokaero d100 p. 34) ; Liabilities p. 35-36 (Crise de foi p. 35,
// Réquisitions et Autorité illimitée IPG p. 25, 33, 98-99 ; Subtilité (option éteinte par
// défaut) IPG p. 116-124 ; table d'événements inquisition d100 IPG p. 126-127 (13 entrées) ;
// 22 activités d'entre-missions IPG p. 127-138 (4 groupe, 10 individuelles, 8 long terme),
// sans calcul d'XP. Coquilles imprimées notées : « Astra Miliarum » p. 34, « Challenging (-0) »
// p. 126, « Déni plausible » sans astérisque dans la table Ordo Xenos p. 28.
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import {
  ORDOS_INQUISITION, consulterOrdo,
  PHILOSOPHIES_INQUISITION, consulterPhilosophie,
  BOONS_PATRON, LIABILITIES_PATRON, consulterBoon, consulterLiability,
  THE_TIES_THAT_BIND, TABLE_MODIFICATIONS_JOKAERO, consulterModificationJokaero,
  TABLE_EVENEMENTS_ENTRE_MISSIONS, consulterEvenement,
  ACTIVITES_ENTRE_MISSIONS, consulterActivite, resoudreActiviteEntreMissions,
  NIVEAUX_SUBTILITE, CHECKLIST_SUBTILITE,
  creerCampagne, definirPatron,
  ajusterInfluencePatron, ajusterInfluencePersonnelle, bonusDRInfluence,
  activerSubtilite, consulterNiveauSubtilite, ajusterSubtilite,
  appliquerChecklistSubtilite, jaugerSubtilite,
  resoudreRequisitionInquisition, declencherCriseDeFoi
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

const pick = (o, champs) => Object.fromEntries(champs.map(k => [k, o[k]]));

// ---------------------------------------------------------------------------
// 3 Ordos Majoris et leurs 12 tables d10 (IPG p. 26-28)
// ---------------------------------------------------------------------------

test('ORDOS_INQUISITION : 3 Ordos, 12 tables d10 de 10 entrees, boonDevoir limitless-authority (IPG p. 26-28)', () => {
  assert.deepEqual(ORDOS_INQUISITION.map(o => o.id), ['ordo-hereticus', 'ordo-malleus', 'ordo-xenos']);
  assert.deepEqual(ORDOS_INQUISITION.map(o => o.page), [26, 27, 28]);
  let nbTables = 0;
  for (const o of ORDOS_INQUISITION) {
    assert.equal(o.boonDevoir, 'limitless-authority'); // Duty Boon de tout Inquisiteur, p. 25-28
    for (const table of ['puritain', 'radical']) {
      for (const sorte of ['tablesBoons', 'tablesLiabilities']) {
        const t = o[sorte][table];
        nbTables++;
        assert.equal(t.length, 10, `${o.id} ${sorte} ${table}`);
        for (let j = 1; j <= 10; j++) {
          assert.ok(t.some(e => j >= e.min && j <= e.max), `${o.id} ${sorte} ${table} : trou pour ${j}`);
        }
      }
    }
  }
  assert.equal(nbTables, 12); // 3 Ordos x 4 tables d10
  // Points de contrôle lus dans inquisition-joueur.raw.txt p. 26-28.
  const h = consulterOrdo('ordo-hereticus');
  assert.equal(h.tablesBoons.puritain.find(e => e.min === 1).id, 'beacon-of-judgement'); // p. 26
  assert.equal(h.tablesBoons.radical.find(e => e.min === 6).id, 'plausible-deniability');
  assert.equal(h.tablesBoons.radical.find(e => e.min === 6).star, true); // astérisque p. 26
  assert.equal(h.tablesLiabilities.radical.find(e => e.min === 1).id, 'crisis-of-faith'); // p. 26
  const m = consulterOrdo('ordo-malleus');
  assert.equal(m.tablesBoons.radical.find(e => e.min === 1).id, 'blackmailer'); // p. 27
  assert.equal(m.tablesBoons.radical.find(e => e.min === 1).star, undefined); // sans astérisque p. 27
  assert.equal(m.tablesBoons.radical.find(e => e.min === 9).id, 'psyker-prep');
  assert.equal(m.tablesBoons.radical.find(e => e.min === 9).star, true); // astérisque p. 27
  assert.equal(m.tablesLiabilities.radical.find(e => e.min === 4).id, 'heretek-connection');
  const x = consulterOrdo('ordo-xenos');
  const pd = x.tablesBoons.radical.find(e => e.min === 9);
  assert.equal(pd.id, 'plausible-deniability');
  assert.equal(pd.star, undefined); // sans astérisque dans ce tableau (IPG p. 28)
  assert.equal(x.tablesBoons.radical.find(e => e.min === 7).id, 'jokaero-technician'); // p. 28
  assert.equal(x.tablesLiabilities.radical.find(e => e.min === 3).id, 'heretek-connection');
  assert.equal(m.tablesLiabilities.puritain.find(e => e.min === 9).id, 'wheels-within-wheels'); // p. 27
  assert.throws(() => consulterOrdo('ordo-phantasm'), RangeError);
});

// ---------------------------------------------------------------------------
// 7 Philosophies (IPG p. 29-31) et conservation par definirPatron
// ---------------------------------------------------------------------------

test('PHILOSOPHIES_INQUISITION : 7 philosophies avec leur axe puritain/radical (IPG p. 29-31)', () => {
  assert.equal(PHILOSOPHIES_INQUISITION.length, 7);
  assert.deepEqual(PHILOSOPHIES_INQUISITION.map(p => [p.id, p.axe]), [
    ['amalathian', 'puritain'], // p. 30
    ['isstvanian', 'radical'], // p. 30
    ['monodominant', 'puritain'], // p. 30-31
    ['oblationist', 'radical'], // p. 31
    ['polypsykana', 'radical'], // p. 31
    ['recongregator', 'radical'], // p. 30
    ['thorian', 'puritain'] // p. 31
  ]);
  assert.equal(consulterPhilosophie('thorian').axe, 'puritain');
  assert.throws(() => consulterPhilosophie('inconnue'), RangeError);
});

test('definirPatron conserve les champs facultatifs ordo/philosophie/axe (IPG p. 25-31)', () => {
  // Sans champs Inquisition : aucune clé ajoutée (rétrocompatibilité stricte).
  const base = definirPatron(creerCampagne(), { nom: 'P', faction: 'administratum' });
  assert.ok(!('ordo' in base.patron));
  assert.ok(!('philosophie' in base.patron));
  assert.ok(!('axe' in base.patron));
  // Avec Ordo + Philosophie : conservés, axe déduit de la Philosophie.
  const c = definirPatron(creerCampagne(), {
    nom: 'Inquisiteur', faction: 'inquisition',
    ordo: 'ordo-hereticus', philosophie: 'thorian',
    boons: ['limitless-authority'], liabilities: ['crisis-of-faith']
  });
  assert.equal(c.patron.ordo, 'ordo-hereticus');
  assert.equal(c.patron.philosophie, 'thorian');
  assert.equal(c.patron.axe, 'puritain'); // Thorian = puritain, p. 31
  assert.equal(c.influencePatron.inquisition, 2); // +2 avec sa faction, Core p. 42
  // Philosophie radicale -> axe radical.
  const r = definirPatron(creerCampagne(), { nom: 'I', faction: 'inquisition', philosophie: 'isstvanian' });
  assert.equal(r.patron.axe, 'radical');
  // axe explicite conservé tel quel.
  const a = definirPatron(creerCampagne(), { nom: 'I', faction: 'inquisition', axe: 'radical' });
  assert.equal(a.patron.axe, 'radical');
  assert.ok(!('philosophie' in a.patron));
  // Ordo/Philosophie inconnus -> RangeError.
  assert.throws(() => definirPatron(creerCampagne(), { nom: 'I', faction: 'inquisition', ordo: 'ordo-phantasm' }), RangeError);
  assert.throws(() => definirPatron(creerCampagne(), { nom: 'I', faction: 'inquisition', philosophie: 'inconnue' }), RangeError);
  // Deltas d'Influence des Boons IPG appliqués via definirPatron (p. 32-35).
  const d = definirPatron(creerCampagne(), {
    nom: 'I', faction: 'inquisition',
    boons: ['adeptus-arbites-ties', 'officio-assassinorum-ties', 'ordo-tempestus-ties', 'psyker-prep']
  });
  assert.equal(d.influencePatron.inquisition, 2);
  assert.equal(d.influencePatron.administratum, +2); // Arbites +1, Assassinorum +1, p. 32, 34
  assert.equal(d.influencePatron['astra-militarum'], +1); // Ordo Tempestus, p. 34
  assert.equal(d.influencePatron['astra-telepathica'], +1); // Psyker Prep, p. 35
});

// ---------------------------------------------------------------------------
// 18 Boons IPG + Duty Boon (p. 25, 32-35), encart p. 32, table Jokaero p. 34
// ---------------------------------------------------------------------------

test('BOONS_PATRON IPG : les 18 Boons p. 32-35 plus le Duty Boon limitless-authority p. 25', () => {
  const ids18 = ['adeptus-arbites-ties', 'arms-of-the-alien', 'beacon-of-judgement', 'chapter-ties',
    'daemonshield', 'death-cult-agents', 'deathwatch-sanction', 'dubious-allies', 'grey-knights-sanction',
    'hunting-hounds', 'jokaero-technician', 'officio-assassinorum-ties', 'ordo-tempestus-ties',
    'pall-in-the-warp', 'psychic-instruction', 'psyker-prep', 'silent-trader', 'sororitas-sanction'];
  const ids = BOONS_PATRON.map(b => b.id);
  for (const id of ids18) assert.ok(ids.includes(id), `Boon IPG manquant : ${id}`);
  assert.ok(ids.includes('limitless-authority'));
  for (const id of [...ids18, 'limitless-authority']) assert.match(consulterBoon(id).source, /^IPG p\. /, id);
  assert.equal(consulterBoon('limitless-authority').source, 'IPG p. 25');
  // Deathwatch Sanction et Dubious Allies (p. 33) : aucun ajustement d'Influence (pas d'astérisque p. 33).
  assert.equal(consulterBoon('deathwatch-sanction').source, 'IPG p. 33');
  assert.equal(consulterBoon('dubious-allies').source, 'IPG p. 33');
  assert.equal(consulterBoon('deathwatch-sanction').influenceDelta, undefined);
  assert.equal(consulterBoon('dubious-allies').influenceDelta, undefined);
  // Les ids des 12 tables d10 des Ordos qui appartiennent aux Boons IPG p. 32-35 résolvent via consulterBoon.
  for (const o of ORDOS_INQUISITION) {
    for (const ax of ['puritain', 'radical']) {
      for (const e of o.tablesBoons[ax]) {
        if (ids18.includes(e.id)) assert.equal(consulterBoon(e.id).id, e.id);
      }
    }
  }
  // Deltas d'Influence (astérisque du livre, p. 25).
  assert.deepEqual(pick(consulterBoon('adeptus-arbites-ties'), ['faction', 'influenceDelta']),
    { faction: 'administratum', influenceDelta: +1 }); // p. 32
  assert.deepEqual(pick(consulterBoon('officio-assassinorum-ties'), ['faction', 'influenceDelta']),
    { faction: 'administratum', influenceDelta: +1 }); // p. 34
  assert.deepEqual(pick(consulterBoon('ordo-tempestus-ties'), ['faction', 'influenceDelta']),
    { faction: 'astra-militarum', influenceDelta: +1 }); // p. 34
  // Coquille imprimée « Astra Miliarum » p. 34 notée.
  assert.match(consulterBoon('ordo-tempestus-ties').noteCoquille, /Astra Miliarum/);
  assert.deepEqual(pick(consulterBoon('psyker-prep'), ['faction', 'influenceDelta']),
    { faction: 'astra-telepathica', influenceDelta: +1 }); // p. 35
  // Arms of the Alien : 5 espèces xenos, prenable plusieurs fois (p. 32).
  const aota = consulterBoon('arms-of-the-alien');
  assert.equal(aota.especes.length, 5);
  assert.deepEqual(aota.especes.map(e => e.id), ['aeldari', 'drukhari', 'ligues-de-votann', 'kroot', 'tau']);
  assert.ok(aota.especes.every(e => e.armes.length >= 2));
  assert.equal(aota.repeatable, true);
  // Jokaero Technician renvoie à la table des modifications (p. 34) : équipement déterminé au hasard.
  assert.equal(consulterBoon('jokaero-technician').tableModifications, 'jokaero');
  assert.match(consulterBoon('jokaero-technician').resume, /déterminé au hasard/); // p. 34
  // Règle de Subtilité des trois déploiements (chute au rang 4 Ouvert, ou -1 si déjà <= 4) : p. 32, 33, 34.
  for (const id of ['adeptus-arbites-ties', 'chapter-ties', 'ordo-tempestus-ties']) {
    assert.match(consulterBoon(id).resume, /rang 4 Ouvert.*-1 Subtilité si déjà à 4 ou moins/, id);
  }
  // Psychic Instruction : hors calcul XP (décision MJ), p. 35.
  assert.equal(consulterBoon('psychic-instruction').sansXP, true);
  assert.throws(() => consulterBoon('inconnu'), RangeError);
});

test('THE_TIES_THAT_BIND (IPG p. 32) et TABLE_MODIFICATIONS_JOKAERO d100 en 4 tranches (IPG p. 34)', () => {
  assert.deepEqual([...THE_TIES_THAT_BIND.boons], ['deploy-devout', 'drop-squad', 'psyker-support', 'seconded-troopers']);
  assert.equal(THE_TIES_THAT_BIND.frequence, 'une-fois-par-campagne');
  assert.equal(THE_TIES_THAT_BIND.subtiliteMin, -1);
  assert.equal(THE_TIES_THAT_BIND.subtiliteMax, -3);
  assert.equal(THE_TIES_THAT_BIND.page, 32);
  // Table d100 p. 34 (alignement lu dans inquisition-joueur.raw.txt p. 34).
  assert.equal(TABLE_MODIFICATIONS_JOKAERO.length, 4);
  assert.equal(consulterModificationJokaero(1).id, 'lightweight'); // 01-25
  assert.equal(consulterModificationJokaero(25).id, 'lightweight');
  assert.equal(consulterModificationJokaero(26).id, 'master-crafted'); // 26-50
  assert.equal(consulterModificationJokaero(50).id, 'master-crafted');
  assert.equal(consulterModificationJokaero(51).id, 'ornamental'); // 51-75
  assert.equal(consulterModificationJokaero(75).id, 'ornamental');
  assert.equal(consulterModificationJokaero(76).id, 'durable'); // 76-00
  assert.equal(consulterModificationJokaero(100).id, 'durable');
  assert.ok(TABLE_MODIFICATIONS_JOKAERO.every(e => e.page === 34));
  assert.throws(() => consulterModificationJokaero(0), RangeError);
  assert.throws(() => consulterModificationJokaero(101), RangeError);
});

// ---------------------------------------------------------------------------
// 10 Liabilities IPG (p. 35-36), Crise de foi et Rouages dans les rouages
// ---------------------------------------------------------------------------

test('LIABILITIES_PATRON IPG : les 10 Liabilities p. 35-36 dont Heretek Connection (mechanicus -1)', () => {
  const ids10 = ['crisis-of-faith', 'deadly-assignments', 'enemy-operatives', 'heretek-connection',
    'hidden-philosophy', 'lost-and-the-damned', 'obsessive-objective', 'sanction-denied',
    'sleeper-agent', 'wheels-within-wheels'];
  const ids = LIABILITIES_PATRON.map(l => l.id);
  for (const id of ids10) assert.ok(ids.includes(id), `Liability IPG manquante : ${id}`);
  for (const id of ids10) assert.match(consulterLiability(id).source, /^IPG p\. 3[56]$/, id);
  assert.deepEqual(pick(consulterLiability('heretek-connection'), ['faction', 'influenceDelta']),
    { faction: 'mechanicus', influenceDelta: -1 }); // p. 36
  assert.throws(() => consulterLiability('inconnue'), RangeError);
  // Application via definirPatron.
  const c = definirPatron(creerCampagne(), { nom: 'I', faction: 'inquisition', liabilities: ['heretek-connection'] });
  assert.equal(c.influencePatron.inquisition, 2);
  assert.equal(c.influencePatron.mechanicus, -1);
});

test('declencherCriseDeFoi : retire crisis-of-faith, bascule laxe, -1 inquisition et +1 factionGain, non repetable (IPG p. 35)', () => {
  let c = definirPatron(creerCampagne(), {
    nom: 'I', faction: 'inquisition', philosophie: 'thorian',
    boons: ['limitless-authority'], liabilities: ['crisis-of-faith']
  });
  assert.equal(c.influencePatron.inquisition, 2);
  const c2 = declencherCriseDeFoi(c, { nouvellePhilosophie: 'isstvanian', nouveauBoon: 'beacon-of-judgement', nouvelleLiability: 'enemy', factionGain: 'mechanicus' });
  assert.ok(!c2.patron.liabilities.includes('crisis-of-faith')); // retirée, p. 35
  assert.ok(c2.patron.liabilities.includes('enemy'));
  assert.ok(c2.patron.boons.includes('beacon-of-judgement'));
  assert.equal(c2.patron.philosophie, 'isstvanian'); // remplace la Philosophie, p. 35
  assert.equal(c2.patron.axe, 'radical'); // Thorien puritain -> Isstvanien radical, p. 35
  assert.equal(c2.influencePatron.inquisition, 1); // -1 Inquisition, p. 35
  assert.equal(c2.influencePatron.mechanicus, 1); // +1 faction au choix, p. 35
  const j = c2.journal.at(-1);
  assert.equal(j.type, 'crise-de-foi');
  assert.deepEqual([j.axeAvant, j.axeApres, j.factionGain], ['puritain', 'radical', 'mechanicus']);
  assert.deepEqual([j.philosophieAvant, j.philosophieApres], ['thorian', 'isstvanian']);
  // Non répétable : seconde crise impossible (p. 35).
  assert.throws(() => declencherCriseDeFoi(c2, { nouvellePhilosophie: 'thorian' }), RangeError);
  // Non reprenable : la Liability crisis-of-faith ne peut pas être réattribuée (p. 35).
  assert.throws(() => declencherCriseDeFoi(c, { nouvellePhilosophie: 'isstvanian', nouvelleLiability: 'crisis-of-faith' }), RangeError);
  // Bascule inverse depuis une philosophie radicale.
  const r = definirPatron(creerCampagne(), { nom: 'I', faction: 'inquisition', philosophie: 'polypsykana', liabilities: ['crisis-of-faith'] });
  assert.equal(declencherCriseDeFoi(r, { nouvellePhilosophie: 'thorian' }).patron.axe, 'puritain');
  // Sans Patron ou sans axe determined : RangeError.
  assert.throws(() => declencherCriseDeFoi(creerCampagne(), {}), RangeError);
  const sansAxe = definirPatron(creerCampagne(), { nom: 'I', faction: 'inquisition', liabilities: ['crisis-of-faith'] });
  assert.throws(() => declencherCriseDeFoi(sansAxe, {}), RangeError);
  // Entrée non mutée.
  assert.equal(c.patron.axe, 'puritain');
  assert.equal(c.influencePatron.inquisition, 2);
});

test('Wheels Within Wheels : factionRedirigee dans ajusterInfluencePatron, Influence personnelle intacte (IPG p. 36)', () => {
  let c = definirPatron(creerCampagne(), { nom: 'I', faction: 'inquisition' });
  // Le delta est redirigé vers la faction choisie.
  const c2 = ajusterInfluencePatron(c, 'mechanicus', +2, 'test', { factionRedirigee: 'administratum' });
  assert.equal(c2.influencePatron.mechanicus, undefined);
  assert.equal(c2.influencePatron.administratum, 2);
  assert.equal(c2.journal.at(-1).type, 'influence-patron');
  assert.equal(c2.journal.at(-1).factionRedirigee, 'administratum');
  // Un delta négatif est redirigé aussi.
  const c3 = ajusterInfluencePatron(c2, 'mechanicus', -1, 'test', { factionRedirigee: 'administratum' });
  assert.equal(c3.influencePatron.administratum, 1);
  assert.equal(c3.influencePatron.mechanicus, undefined);
  // L'Influence personnelle n'est PAS redirigée (p. 36).
  const c4 = ajusterInfluencePersonnelle(c, 'leo', 'mechanicus', +2, 'test', { factionRedirigee: 'administratum' });
  assert.equal(c4.influencePersonnelle.leo.mechanicus, 2);
  assert.equal(c4.influencePersonnelle.leo.administratum, undefined);
  // factionRedirigee inconnue -> RangeError ; sans option, comportement Core inchangé.
  assert.throws(() => ajusterInfluencePatron(c, 'mechanicus', +1, 't', { factionRedirigee: 'mars' }), RangeError);
  const c5 = ajusterInfluencePatron(c, 'mechanicus', +1, 't');
  assert.equal(c5.influencePatron.mechanicus, 1);
  assert.equal(c5.journal.at(-1).factionRedirigee, undefined);
});

// ---------------------------------------------------------------------------
// Réquisitions, Autorité illimitée et Phare de jugement (IPG p. 25, 33, 98-99)
// ---------------------------------------------------------------------------

test('bonusDRInfluence : autoriteIllimitee utilise Influence Patron avec inquisition, doublee avec beacon-of-judgement, +1 DR en Exposé (IPG p. 25, 33, 117, 122)', () => {
  const c = definirPatron(creerCampagne(), { nom: 'I', faction: 'inquisition', boons: ['limitless-authority'] });
  assert.equal(c.influencePatron.inquisition, 2);
  // Autorité illimitée : Influence du Patron avec l'Inquisition au lieu de la faction cible (p. 25).
  assert.equal(bonusDRInfluence(c, { persoId: 'leo', factionId: 'mechanicus', autoriteIllimitee: true }), 2);
  // Sans autoriteIllimitee, utiliserPatron vise la faction cible (0 ici).
  assert.equal(bonusDRInfluence(c, { persoId: 'leo', factionId: 'mechanicus', utiliserPatron: true }), 0);
  // Phare de jugement : doublée dans les tests sociaux (p. 33).
  const cb = definirPatron(creerCampagne(), { nom: 'I', faction: 'inquisition', boons: ['limitless-authority', 'beacon-of-judgement'] });
  assert.equal(bonusDRInfluence(cb, { persoId: 'leo', factionId: 'mechanicus', autoriteIllimitee: true }), 4);
  // Le doublement n'est pas une note d'Influence : pas de plafond (p. 33, choix du MJ du 26/12/2026) ; 5 x 2 = 10.
  const c5 = ajusterInfluencePatron(cb, 'inquisition', +3, 'test');
  assert.equal(c5.influencePatron.inquisition, 5);
  assert.equal(bonusDRInfluence(c5, { persoId: 'leo', factionId: 'mechanicus', autoriteIllimitee: true }), 10);
  // Subtilité active au niveau Exposé : +1 DR sur toute Influence du Patron utilisée (p. 117, 122).
  const ce = activerSubtilite(c, { note: 1 });
  assert.equal(consulterNiveauSubtilite(1).id, 'expose');
  assert.equal(bonusDRInfluence(ce, { persoId: 'leo', factionId: 'mechanicus', autoriteIllimitee: true }), 3); // 2 + 1
  assert.equal(bonusDRInfluence(ce, { persoId: 'leo', factionId: 'inquisition', utiliserPatron: true }), 3); // 2 + 1
  // Le +1 DR Exposé s'ajoute au doublement : 5 x 2 + 1 (p. 33, 117, 122).
  const c5e = activerSubtilite(c5, { note: 1 });
  assert.equal(bonusDRInfluence(c5e, { persoId: 'leo', factionId: 'mechanicus', autoriteIllimitee: true }), 11);
  // Hors Exposé, aucun +1 (p. 117).
  const cs = activerSubtilite(c, { note: 5 });
  assert.equal(bonusDRInfluence(cs, { persoId: 'leo', factionId: 'mechanicus', autoriteIllimitee: true }), 2);
  // L'Influence personnelle n'est pas concernée par le +1 Exposé.
  const cp = ajusterInfluencePersonnelle(ce, 'leo', 'mechanicus', +2, 'test');
  assert.equal(bonusDRInfluence(cp, { persoId: 'leo', factionId: 'mechanicus' }), 2);
});

test('resoudreRequisitionInquisition : test de Rapport + Influence, -1 Subtilite en Discret/Suspect sur usage Patron, risque signale en echec perso (IPG p. 98-99, 117)', () => {
  const leo = { id: 'leo', competences: { Rapport: 50 }, carac: { Soc: 30 } };
  const c = definirPatron(creerCampagne(), { nom: 'I', faction: 'inquisition', boons: ['limitless-authority'] });
  // Succès via Autorité illimitée : bonusDR = Influence Patron avec l'Inquisition = 2 (p. 25, 98-99).
  const des1 = desScriptes({ d100: [30] });
  const r1 = resoudreRequisitionInquisition(c, { participant: leo, factionId: 'mechanicus', autoriteIllimitee: true, ressource: 'Pistolet laser', seuil: 50 }, des1);
  assert.equal(r1.bonusDR, 2);
  assert.equal(r1.resultat.reussi, true); // seuil 50, jet 30, +2 DR -> DR 4
  assert.equal(r1.resultat.dr, 4);
  assert.equal(r1.ressourceAccordee, true);
  assert.equal(r1.deltaSubtilite, 0); // Subtilité éteinte : aucun effet
  assert.equal(r1.risqueBaisseSubtilite, false);
  assert.equal(des1.restants(), 0);
  assert.equal(r1.campagne.journal.at(-1).type, 'requisition');
  // Usage de l'Influence du Patron en Discret (note 8) : -1 Subtilité (p. 117).
  let cd = activerSubtilite(c, { note: 8 });
  cd = ajusterInfluencePatron(cd, 'mechanicus', +3, 'test'); // Influence Patron mechanicus = 3
  const r2 = resoudreRequisitionInquisition(cd, { participant: leo, factionId: 'mechanicus', utiliserPatron: true, seuil: 50 }, desScriptes({ d100: [30] }));
  assert.equal(r2.bonusDR, 3);
  assert.equal(r2.resultat.reussi, true);
  assert.equal(r2.deltaSubtilite, -1);
  assert.equal(r2.campagne.subtilite.note, 7); // Discret 8 -> Suspect 7
  // Autorité illimitée en Suspect : idem (p. 117).
  const cs = activerSubtilite(c, { note: 5 });
  const r3 = resoudreRequisitionInquisition(cs, { participant: leo, factionId: 'mechanicus', autoriteIllimitee: true, seuil: 50 }, desScriptes({ d100: [30] }));
  assert.equal(r3.deltaSubtilite, -1);
  assert.equal(r3.campagne.subtilite.note, 4); // Suspect 5 -> Overt 4
  // En Overt (note 3), aucun -1 (p. 117).
  const co = activerSubtilite(cd, { note: 3 });
  const r4 = resoudreRequisitionInquisition(co, { participant: leo, factionId: 'mechanicus', utiliserPatron: true, seuil: 50 }, desScriptes({ d100: [30] }));
  assert.equal(r4.deltaSubtilite, 0);
  assert.equal(r4.campagne.subtilite.note, 3);
  // Échec sur Influence personnelle avec Subtilité active : risque de baisse signalé (p. 99).
  const cp = activerSubtilite(c, { note: 6 });
  const r5 = resoudreRequisitionInquisition(cp, { participant: leo, factionId: 'mechanicus', seuil: 50 }, desScriptes({ d100: [80] }));
  assert.equal(r5.resultat.reussi, false); // seuil 50, jet 80, DR -3
  assert.equal(r5.ressourceAccordee, false);
  assert.equal(r5.risqueBaisseSubtilite, true);
  assert.equal(r5.deltaSubtilite, 0); // pas de -1 immédiat, seul le risque est signalé
  assert.equal(r5.campagne.journal.at(-1).type, 'requisition-risque-subtilite');
  // Échec perso sans Subtilité active : aucun signal (option éteinte).
  const r6 = resoudreRequisitionInquisition(c, { participant: leo, factionId: 'mechanicus', seuil: 50 }, desScriptes({ d100: [80] }));
  assert.equal(r6.risqueBaisseSubtilite, false);
  // Erreurs : factionId requis, faction inconnue, fournisseur de dés requis.
  assert.throws(() => resoudreRequisitionInquisition(c, { participant: leo }, desScriptes()), RangeError);
  assert.throws(() => resoudreRequisitionInquisition(c, { participant: leo, factionId: 'mars' }, desScriptes()), RangeError);
  assert.throws(() => resoudreRequisitionInquisition(c, { participant: leo, factionId: 'mechanicus', seuil: 50 }, null), RangeError);
});

// ---------------------------------------------------------------------------
// Subtilité : option éteinte par défaut, 4 paliers, verrou, checklist, jauge
// ---------------------------------------------------------------------------

test('Subtilite eteinte par defaut : creerCampagne sans cle subtilite, aucun effet sans activerSubtilite (IPG p. 116-118)', () => {
  const c = creerCampagne();
  assert.ok(!('subtilite' in c)); // champ facultatif absent = option désactivée
  // Aucun effet tant que l'option est éteinte.
  assert.deepEqual(ajusterSubtilite(c, -5, 'test'), c);
  assert.deepEqual(appliquerChecklistSubtilite(c, { temoins: true, preuves: true }), c);
  const des = desScriptes();
  const j = jaugerSubtilite(c, { participant: { id: 'leo', competences: {}, carac: {} } }, des);
  assert.equal(j.actif, false);
  assert.equal(j.resultat, null);
  assert.equal(des.restants(), 0); // aucun dé consommé
  // Activation : note par défaut 10 (Discret), bornée 1..10 (p. 118).
  assert.deepEqual(activerSubtilite(c).subtilite, { actif: true, note: 10 });
  assert.deepEqual(activerSubtilite(c, { note: 4 }).subtilite, { actif: true, note: 4 });
  assert.deepEqual(activerSubtilite(c, { actif: false, note: 4 }).subtilite, { actif: false, note: 4 });
  assert.equal(activerSubtilite(c, { note: 7 }).journal.at(-1).type, 'subtilite');
  assert.throws(() => activerSubtilite(c, { note: 0 }), RangeError);
  assert.throws(() => activerSubtilite(c, { note: 11 }), RangeError);
  assert.throws(() => activerSubtilite(c, { note: 'x' }), RangeError);
});

test('NIVEAUX_SUBTILITE : 4 paliers (10-8 Discret, 7-5 Suspect, 4-2 Ouvert, 1 Exposé) et consulterNiveauSubtilite (IPG p. 117-118)', () => {
  assert.equal(NIVEAUX_SUBTILITE.length, 4);
  assert.deepEqual(NIVEAUX_SUBTILITE.map(n => [n.id, n.min, n.max, n.nomLivre]), [
    ['discret', 8, 10, 'Covert'],
    ['suspect', 5, 7, 'Suspicious'],
    ['ouvert', 2, 4, 'Overt'],
    ['expose', 1, 1, 'Exposed']
  ]);
  assert.equal(consulterNiveauSubtilite(10).id, 'discret');
  assert.equal(consulterNiveauSubtilite(8).id, 'discret');
  assert.equal(consulterNiveauSubtilite(7).id, 'suspect');
  assert.equal(consulterNiveauSubtilite(5).id, 'suspect');
  assert.equal(consulterNiveauSubtilite(4).id, 'ouvert');
  assert.equal(consulterNiveauSubtilite(2).id, 'ouvert');
  assert.equal(consulterNiveauSubtilite(1).id, 'expose');
  assert.equal(consulterNiveauSubtilite(1).verrou, true); // verrouillé à 1 jusqu'à la fin de la mission, p. 122
  assert.match(NIVEAUX_SUBTILITE[3].influencePatron, /\+1 DR/); // +1 DR sur Influence du Patron en Exposé, p. 117, 122
  assert.ok(NIVEAUX_SUBTILITE.every(n => n.page === 117));
  assert.throws(() => consulterNiveauSubtilite(0), RangeError);
  assert.throws(() => consulterNiveauSubtilite(11), RangeError);
  assert.throws(() => consulterNiveauSubtilite('x'), RangeError);
});

test('ajusterSubtilite : bornee 1..10, verrouillee a 1 en Exposé sans forcer, plafonnee a 7 avec Phare de jugement (IPG p. 118, 122, 33)', () => {
  let c = activerSubtilite(creerCampagne(), { note: 5 });
  const r = ajusterSubtilite(c, -9, 'baisse');
  assert.equal(r.subtilite.note, 1); // bornée à 1
  const r2 = ajusterSubtilite(c, +99, 'hausse');
  assert.equal(r2.subtilite.note, 10); // bornée à 10
  assert.equal(r2.journal.at(-1).type, 'subtilite');
  assert.deepEqual([r2.journal.at(-1).delta, r2.journal.at(-1).avant, r2.journal.at(-1).apres], [99, 5, 10]);
  // Verrou Exposé (p. 122) : à 1, la note ne monte plus jusqu'à la fin de la mission.
  const e = activerSubtilite(creerCampagne(), { note: 1 });
  const rv = ajusterSubtilite(e, +3, 'test');
  assert.equal(rv.subtilite.note, 1);
  assert.equal(rv.journal.at(-1).verrou, true);
  // forcer: true lève le verrou (fin de mission simulée par le MJ).
  const rf = ajusterSubtilite(e, +3, 'test', { forcer: true });
  assert.equal(rf.subtilite.note, 4);
  // Plafond 7 avec le Boon Phare de jugement : jamais Discret (p. 33).
  const b = activerSubtilite(definirPatron(creerCampagne(), { nom: 'I', faction: 'inquisition', boons: ['beacon-of-judgement'] }), { note: 10 });
  assert.equal(ajusterSubtilite(b, 0, 'plafond').subtilite.note, 7);
  const b2 = activerSubtilite(definirPatron(creerCampagne(), { nom: 'I', faction: 'inquisition', boons: ['beacon-of-judgement'] }), { note: 5 });
  assert.equal(ajusterSubtilite(b2, +5, 'plafond').subtilite.note, 7); // 10 -> plafonné 7
  // Le plafond s'applique dès l'activation (p. 33) : activerSubtilite à 10 -> note 7.
  assert.deepEqual(activerSubtilite(definirPatron(creerCampagne(), { nom: 'I', faction: 'inquisition', boons: ['beacon-of-judgement'] }), { note: 10 }).subtilite, { actif: true, note: 7 });
  // Idem si definirPatron ajoute le Boon alors que la Subtilité est déjà active (p. 33).
  const pre = activerSubtilite(creerCampagne(), { note: 10 });
  const apres = definirPatron(pre, { nom: 'I', faction: 'inquisition', boons: ['beacon-of-judgement'] });
  assert.equal(apres.subtilite.note, 7);
  assert.equal(apres.journal.filter(j => j.type === 'subtilite').at(-1).motif, 'plafond-phare-de-jugement');
  // Sans le Boon, la note 10 reste à 10.
  const s = activerSubtilite(creerCampagne(), { note: 10 });
  assert.equal(ajusterSubtilite(s, +5, 'x').subtilite.note, 10);
  // Activation sans le Boon : aucuneicap.
  assert.deepEqual(activerSubtilite(creerCampagne(), { note: 10 }).subtilite, { actif: true, note: 10 });
});

test('appliquerChecklistSubtilite : 3 questions, les negatifs comptent -1 chacun puis +1 max, net borne -2..+1 (IPG p. 117, 123-124)', () => {
  assert.equal(CHECKLIST_SUBTILITE.questions.length, 3);
  assert.deepEqual(CHECKLIST_SUBTILITE.questions.map(q => [q.id, q.effet]),
    [['temoins', -1], ['preuves', -1], ['positif', +1]]);
  assert.equal(CHECKLIST_SUBTILITE.netMin, -2);
  assert.equal(CHECKLIST_SUBTILITE.netMax, 1);
  const c = activerSubtilite(creerCampagne(), { note: 5 });
  assert.equal(appliquerChecklistSubtilite(c, { temoins: true, preuves: true, positif: true }).subtilite.note, 4); // net -1
  assert.equal(appliquerChecklistSubtilite(c, { temoins: true, preuves: true }).subtilite.note, 3); // net -2
  assert.equal(appliquerChecklistSubtilite(c, { temoins: true, positif: true }).subtilite.note, 5); // net 0
  assert.equal(appliquerChecklistSubtilite(c, { positif: true }).subtilite.note, 6); // net +1
  assert.equal(appliquerChecklistSubtilite(c, {}).subtilite.note, 5); // net 0
  // Net borné : depuis 2, -2 -> reste à 1 (borne 1..10, p. 118).
  const e = activerSubtilite(creerCampagne(), { note: 2 });
  assert.equal(appliquerChecklistSubtilite(e, { temoins: true, preuves: true }).subtilite.note, 1);
});

test('jaugerSubtilite : test secret, succes revele le niveau, echec fausse information, maladresse -1 Subtilite (IPG p. 118)', () => {
  const leo = { id: 'leo', competences: { 'Rapport (Enquête)': 50 }, carac: { Soc: 30 } };
  const c = activerSubtilite(creerCampagne(), { note: 8 });
  // Succès : le MJ révèle le niveau réel (Discret, note 8).
  const des1 = desScriptes({ d100: [20] });
  const r1 = jaugerSubtilite(c, { participant: leo }, des1);
  assert.equal(r1.actif, true);
  assert.equal(r1.resultat.reussi, true); // seuil 50, jet 20 -> DR 3
  assert.deepEqual(r1.niveau, { note: 8, id: 'discret', nom: 'Discret' });
  assert.equal(r1.fausseInformation, false);
  assert.equal(r1.maladresse, false);
  assert.equal(r1.campagne.subtilite.note, 8); // inchangée
  assert.equal(des1.restants(), 0);
  // Échec simple : fausse information, niveau non révélé, note inchangée.
  const r2 = jaugerSubtilite(c, { participant: leo }, desScriptes({ d100: [90] }));
  assert.equal(r2.resultat.reussi, false);
  assert.equal(r2.niveau, null);
  assert.equal(r2.fausseInformation, true);
  assert.equal(r2.maladresse, false); // 90 n'est 99-00
  assert.equal(r2.campagne.subtilite.note, 8);
  // Maladresse (99-00) : -1 Subtilité (p. 118, 188).
  const r3 = jaugerSubtilite(c, { participant: leo }, desScriptes({ d100: [100] }));
  assert.equal(r3.maladresse, true);
  assert.equal(r3.campagne.subtilite.note, 7);
  // Un double en échec n'est une maladresse qu'en Mêlée et au Tir (p. 188, 213) : la Subtilité ne bouge pas.
  const r4 = jaugerSubtilite(c, { participant: leo }, desScriptes({ d100: [66] }));
  assert.equal(r4.resultat.reussi, false);
  assert.equal(r4.maladresse, false);
  assert.equal(r4.campagne.subtilite.note, 8);
  // Seuil par défaut depuis le profil (carac de repli Soc = 30 ici sans compétence).
  const r5 = jaugerSubtilite(c, { participant: { id: 'sam', competences: {}, carac: { Soc: 40 } } }, desScriptes({ d100: [35] }));
  assert.equal(r5.resultat.seuil, 40);
  assert.equal(r5.resultat.reussi, true); // 40 vs 35, DR +1 (difficulté intermediaire +0)
  // Option éteinte : aucun dé consommé, aucun effet.
  const des6 = desScriptes();
  const r6 = jaugerSubtilite(creerCampagne(), { participant: leo }, des6);
  assert.equal(r6.actif, false);
  assert.equal(r6.resultat, null);
  assert.equal(des6.restants(), 0);
  // Option active mais fournisseur absent -> RangeError.
  assert.throws(() => jaugerSubtilite(c, { participant: leo }, null), RangeError);
});

// ---------------------------------------------------------------------------
// Table d'événements inquisition : 13 entrées d100 couvrant 1..100 (IPG p. 126-127)
// ---------------------------------------------------------------------------

test('TABLE_EVENEMENTS_ENTRE_MISSIONS.inquisition : 13 entrees couvrant 1..100 (IPG p. 126-127)', () => {
  const t = TABLE_EVENEMENTS_ENTRE_MISSIONS.inquisition;
  assert.equal(t.length, 13);
  for (let j = 1; j <= 100; j++) {
    const e = consulterEvenement('inquisition', j);
    assert.ok(j >= e.min && j <= e.max, `trou ${j}`);
    assert.ok(e.id && e.nom && e.resume);
  }
  assert.equal(consulterEvenement('inquisition', 1).id, 'commercants-clandestins'); // 01-07, p. 126
  assert.equal(consulterEvenement('inquisition', 7).id, 'commercants-clandestins');
  assert.equal(consulterEvenement('inquisition', 8).id, 'etrange-individu'); // 08-15, p. 126
  assert.equal(consulterEvenement('inquisition', 31).id, 'tache-urgente'); // 31-37, p. 126
  assert.equal(consulterEvenement('inquisition', 61).id, 'source-corrompue'); // 61-67, p. 126
  assert.match(consulterEvenement('inquisition', 61).resume, /Exténué/); // état Exténué (et non « Fatigué »), p. 126
  assert.equal(consulterEvenement('inquisition', 100).id, 'peurs-semees'); // 92-00, p. 127
  assert.equal(consulterEvenement('inquisition', 92).id, 'peurs-semees');
  // Coquille imprimée « Challenging (-0) » p. 126 notée et lue intermediaire (+0).
  const urg = consulterEvenement('inquisition', 31);
  assert.match(urg.noteCoquille, /Challenging \(-0\)/);
  assert.match(urg.resume, /Intermédiaire \(\+0\)/);
  // Les tables core et mechanicus existantes sont préservées.
  assert.ok(Array.isArray(TABLE_EVENEMENTS_ENTRE_MISSIONS.core));
  assert.ok(Array.isArray(TABLE_EVENEMENTS_ENTRE_MISSIONS.mechanicus));
  assert.throws(() => consulterEvenement('inquisition', 0), RangeError);
  assert.throws(() => consulterEvenement('inquisition', 101), RangeError);
  assert.throws(() => consulterEvenement('inconnue', 5), RangeError);
});

// ---------------------------------------------------------------------------
// 22 activités d'entre-missions IPG, sans XP (p. 127-138)
// ---------------------------------------------------------------------------

test('ACTIVITES_ENTRE_MISSIONS IPG : 22 activités (4 groupe, 10 individuelles, 8 long terme), sans XP (IPG p. 127-138)', () => {
  const ipg = ACTIVITES_ENTRE_MISSIONS.filter(a => /^IPG /.test(a.source));
  assert.equal(ipg.length, 22);
  const groupe = ['prepare-hexagrammatic-wards', 'search-for-xenos-infiltration', 'punish-dissent', 'pool-knowledge'];
  const indiv = ['condemn-nemesis', 'cultivate-network', 'erase-truth', 'familiar-training', 'fortify-sanctity',
    'litanies-of-recollection', 'mental-sanitisation', 'petition-for-guidance', 'rejuvenat-treatment', 'secure-information-network'];
  const longTerme = ['craft-anointed-weapon', 'craft-daemonblade', 'infiltrate-a-cult', 'learn-a-true-name',
    'prepare-a-ritual-of-binding', 'reinforce-anti-xenos-propaganda', 'research-cultist-network-ciphers', 'xenos-diplomacy'];
  for (const id of [...groupe, ...indiv, ...longTerme]) assert.ok(ipg.some(a => a.id === id), `activité IPG manquante : ${id}`);
  assert.deepEqual(ipg.filter(a => a.type === 'groupe').map(a => a.id).sort(), [...groupe].sort());
  assert.deepEqual(ipg.filter(a => a.type === 'individuelle').map(a => a.id).sort(), [...indiv].sort());
  assert.deepEqual(ipg.filter(a => a.type === 'long-terme').map(a => a.id).sort(), [...longTerme].sort());
  // Sans XP : aucune activité ne porte de champ XP ; Familiar Training marqué sansXP (p. 130).
  assert.ok(ipg.every(a => !('xp' in a) && !('coutXP' in a)));
  assert.equal(consulterActivite('familiar-training').sansXP, true);
  // Prérequis d'Ordo (p. 127-138).
  assert.equal(consulterActivite('prepare-hexagrammatic-wards').prerequisOrdo, 'ordo-malleus');
  assert.equal(consulterActivite('prepare-hexagrammatic-wards').competence, null); // sans test, p. 127
  assert.equal(consulterActivite('search-for-xenos-infiltration').prerequisOrdo, 'ordo-xenos');
  assert.equal(consulterActivite('search-for-xenos-infiltration').competence, 'Présence (Intimidation)');
  assert.equal(consulterActivite('search-for-xenos-infiltration').difficulte, 'intermediaire'); // p. 128
  assert.equal(consulterActivite('punish-dissent').prerequisOrdo, 'ordo-hereticus');
  assert.equal(consulterActivite('punish-dissent').competence, 'Présence (Interrogatoire)');
  // Punir la dissidence : +1 DR par participant réussi, uniquement sur les tests de Présence réussis (p. 128).
  assert.match(consulterActivite('punish-dissent').resume, /\+1 DR par participant ayant réussi, uniquement sur les tests de Présence réussis/);
  // Préparer des sceaux hexagrammatiques : Exténué sur échec de Discipline, phénomènes jamais permanents,
  // -2 Armure démons (min 1) (p. 127).
  assert.match(consulterActivite('prepare-hexagrammatic-wards').resume, /échec -> état Exténué/);
  assert.match(consulterActivite('prepare-hexagrammatic-wards').resume, /jamais permanents/);
  assert.match(consulterActivite('prepare-hexagrammatic-wards').resume, /-2 à l'Armure de Démon mineur ou assimilé \(min 1\)/);
  // Entraînement du familier : une activité couvre tous les familiers, changement d'Instinct sans test (p. 130).
  assert.match(consulterActivite('familiar-training').resume, /tous les familiers du personnage à la fois/);
  assert.match(consulterActivite('familiar-training').resume, /sans test/);
  // Fortifier la sainteté : Blessures max réduites jusqu'au bonus d'Endurance (p. 130).
  assert.match(consulterActivite('fortify-sanctity').resume, /jusqu'au bonus d'Endurance \(BE\)/);
  assert.equal(consulterActivite('pool-knowledge').prerequisPatronInquisition, true);
  assert.equal(consulterActivite('pool-knowledge').difficulte, 'difficile'); // p. 128
  assert.deepEqual(consulterActivite('craft-anointed-weapon').prerequisOrdo, ['ordo-hereticus', 'ordo-malleus']); // p. 133
  assert.ok(Object.isFrozen(consulterActivite('craft-anointed-weapon').prerequisOrdo));
  assert.match(consulterActivite('craft-anointed-weapon').resume, /bonus de Force Mentale \(BFM\)/); // p. 133
  assert.equal(consulterActivite('craft-daemonblade').prerequisOrdo, 'ordo-malleus');
  assert.equal(consulterActivite('craft-daemonblade').difficulte, 'tres-ardu'); // p. 134
  assert.match(consulterActivite('craft-daemonblade').resume, /Lore \(Interdit\)/); // p. 134
  assert.equal(consulterActivite('infiltrate-a-cult').difficulte, 'ardu'); // p. 134-135
  // Infiltrate a Cult : +1 Corruption sur échec de l'infiltrateur, test de Rapport (Tromperie) contre l'éjection (p. 135).
  assert.match(consulterActivite('infiltrate-a-cult').resume, /\+1 Corruption/);
  assert.match(consulterActivite('infiltrate-a-cult').resume, /si tous échouent.*Rapport \(Tromperie\).*éjecté/s); // test d'éjection seulement si tous échouent (p. 135)
  assert.equal(consulterActivite('learn-a-true-name').prerequisOrdo, 'ordo-malleus');
  assert.equal(consulterActivite('learn-a-true-name').competence, 'Discipline (Psychique)'); // p. 135
  assert.equal(consulterActivite('learn-a-true-name').carac, 'FM');
  assert.equal(consulterActivite('learn-a-true-name').difficulte, 'ardu');
  assert.equal(consulterActivite('prepare-a-ritual-of-binding').prerequisOrdo, 'ordo-malleus'); // p. 136
  assert.equal(consulterActivite('reinforce-anti-xenos-propaganda').prerequisOrdo, 'ordo-xenos'); // p. 136-137
  assert.equal(consulterActivite('research-cultist-network-ciphers').prerequisOrdo, 'ordo-hereticus'); // p. 137
  assert.equal(consulterActivite('research-cultist-network-ciphers').competence, 'Linguistique (Chiffre)');
  assert.equal(consulterActivite('xenos-diplomacy').prerequisOrdo, 'ordo-xenos');
  assert.equal(consulterActivite('xenos-diplomacy').competence, 'Lore (Interdit)'); // p. 138
  assert.equal(consulterActivite('xenos-diplomacy').difficulte, 'ardu');
  // Individuelles : prérequis et détails (p. 129-132).
  assert.deepEqual(consulterActivite('petition-for-guidance').prerequisInfluence, { factionId: 'inquisition', min: 2 }); // p. 131
  assert.equal(consulterActivite('litanies-of-recollection').competence, 'Logique (Investigation)');
  assert.equal(consulterActivite('litanies-of-recollection').difficulte, 'ardu'); // p. 131
  assert.equal(consulterActivite('mental-sanitisation').competence, 'Discipline (Sang-froid)');
  assert.equal(consulterActivite('mental-sanitisation').carac, 'FM'); // p. 131
  assert.equal(consulterActivite('mental-sanitisation').difficulte, 'intermediaire');
  assert.equal(consulterActivite('rejuvenat-treatment').competence, null); // sans test, p. 131
  assert.match(consulterActivite('rejuvenat-treatment').cout, /5 000/);
  assert.equal(consulterActivite('condemn-nemesis').competence, null); // sans test, p. 129
  assert.equal(consulterActivite('fortify-sanctity').competence, null); // sans test, p. 130
  assert.throws(() => consulterActivite('inconnue'), RangeError);
  // Résolution : une activité sans test ne consomme aucun dé ; une avec test consomme un d100 ;
  // aucun XP n'est produit (le moteur ne calcule pas d'XP).
  const c = creerCampagne();
  const des0 = desScriptes();
  const r1 = resoudreActiviteEntreMissions(c, { activiteId: 'prepare-hexagrammatic-wards', participant: { id: 'leo' } }, des0);
  assert.equal(r1.resultat, null);
  assert.equal(des0.restants(), 0);
  assert.equal(r1.campagne.journal.at(-1).type, 'activite');
  const r2 = resoudreActiviteEntreMissions(c, { activiteId: 'punish-dissent', participant: { id: 'leo', competences: { 'Présence (Interrogatoire)': 50 }, carac: { Soc: 30 } } }, desScriptes({ d100: [30] }));
  assert.equal(r2.resultat.reussi, true); // seuil 50, jet 30, intermediaire +0 -> DR 2
  assert.equal(r2.resultat.difficulte, 'intermediaire');
  assert.ok(!('xp' in r2.campagne));
});

// ---------------------------------------------------------------------------
// Pureté et sérialisation
// ---------------------------------------------------------------------------

test('module IPG : un seul import (./regles.js), aucun accès DOM, état 100 % sérialisable JSON', () => {
  const src = readFileSync(new URL('../../../imperium/campagne.js', import.meta.url), 'utf8');
  const imports = [...src.matchAll(/^import\s[^;]*from\s+'([^']+)'/gm)].map(m => m[1]);
  assert.deepEqual(imports, ['./regles.js']);
  assert.doesNotMatch(src, /\b(document|window|localStorage)\b/);
  // Toutes les nouvelles tables sont sérialisables JSON telles quelles.
  const donnees = {
    ordos: ORDOS_INQUISITION, philosophies: PHILOSOPHIES_INQUISITION,
    ties: THE_TIES_THAT_BIND, jokaero: TABLE_MODIFICATIONS_JOKAERO,
    niveaux: NIVEAUX_SUBTILITE, checklist: CHECKLIST_SUBTILITE,
    evenements: TABLE_EVENEMENTS_ENTRE_MISSIONS, activites: ACTIVITES_ENTRE_MISSIONS,
    boons: BOONS_PATRON, liabilities: LIABILITIES_PATRON
  };
  assert.deepEqual(JSON.parse(JSON.stringify(donnees)), donnees);
  // État de campagne complet (Patron Inquisition + Subtilité) : aller-retour JSON identique.
  let c = definirPatron(creerCampagne(), {
    nom: 'Inquisiteur', faction: 'inquisition', ordo: 'ordo-xenos', philosophie: 'polypsykana',
    boons: ['limitless-authority', 'jokaero-technician'], liabilities: ['crisis-of-faith', 'wheels-within-wheels']
  });
  c = activerSubtilite(c, { note: 6 });
  c = ajusterSubtilite(c, -1, 'test');
  c = ajusterInfluencePatron(c, 'mechanicus', +1, 'test', { factionRedirigee: 'administratum' });
  assert.deepEqual(JSON.parse(JSON.stringify(c)), c);
  assert.equal(c.patron.axe, 'radical'); // Polypsykana, p. 31
  assert.equal(c.subtilite.note, 5);
});
