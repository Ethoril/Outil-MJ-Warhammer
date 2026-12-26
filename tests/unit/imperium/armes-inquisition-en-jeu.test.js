// Lot 7B — armes de l'Inquisition en jeu (IPG p. 77-93) : chaque effet est joué par une vraie attaque
// (attaquerMelee / attaquerDistance) ou une vraie manifestation, avec les ids du catalogue et des
// profils du bestiaire. Pour chaque effet : une cible où il agit, une où il n'agit pas, et la même
// attaque avec l'arme dépouillée de ses `effets` (copie « --sans ») qui doit donner exactement l'état
// d'avant le lot. Pages citées : IPG = Inquisition Player's Guide, Core = livre de base.
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import {
  composerRencontre, attaquerMelee, attaquerDistance, choisirInversion, trancherEgalite,
  manifesterPouvoir, participant
} from '../../../imperium/rencontre.js';
import { creerReserve, ajouterArme, ajouterProfil, normaliserArme, normaliserProfil, validerArme, validerProfil } from '../../../imperium/profils.js';
import {
  trouverArmeCatalogue, copierProfilPourReserve, completerReserve, POUVOIRS_CATALOGUE, BESTIAIRE_CATALOGUE, ARMES_CATALOGUE
} from '../../../imperium/donnees/catalogue.js';
import { ARMES_DIGITALES, ARMES_INQUISITION, MUNITIONS_INQUISITION } from '../../../imperium/donnees/armes-inquisition.js';
import { ARMES_CORE } from '../../../imperium/donnees/armes-core.js';
import { ARMES_MECHANICUS } from '../../../imperium/donnees/armes-mechanicus.js';
import { ARMES_MACHARIAN } from '../../../imperium/donnees/armes-macharian.js';
import { ARMURES_INQUISITION, CHAMPS_FORCE_INQUISITION } from '../../../imperium/donnees/protections-inquisition.js';
import {
  EFFETS_ARMES_INQUISITION, MUNITIONS_INQUISITION_EFFETS, PROTECTIONS_INQUISITION_EFFETS,
  estDemon, aSeuilWarp, estPsyker, estPsykerOuCreatureWarp, verifierMunition, munitionDuTir
} from '../../../imperium/regles.js';
import { sondeAction } from '../../../imperium/saisie-des.js';

/** Dés scriptés : un appel par dé, motifs relevés ; dé manquant -> RangeError. */
function desScriptes({ d100 = [], lancer = [] } = {}) {
  const jets = [...d100], valeurs = [...lancer], motifs = [];
  return {
    motifs,
    d100(meta) {
      motifs.push(meta?.motif);
      const e = jets.shift();
      if (e === undefined) throw new RangeError(`d100 non scripté demandé (${JSON.stringify(meta)})`);
      return e;
    },
    lancer(expression, meta) {
      if (/^[+-]?\d+$/.test(String(expression).trim())) return Number(expression);
      motifs.push(meta?.motif);
      const e = valeurs.shift();
      if (e === undefined) throw new RangeError(`lancer non scripté demandé (${expression}, ${JSON.stringify(meta)})`);
      assert.equal(e[0], expression, 'expression de dé inattendue');
      return e[1];
    },
    restants: () => ({ d100: jets.length, lancer: valeurs.length })
  };
}

// ---------------------------------------------------------------------------
// Réserve : armes du catalogue (et leur copie sans `effets`), profils du bestiaire
// ---------------------------------------------------------------------------

const ARMES = [
  'marteau-daemoniaque-une-main', 'marteau-nemesis-une-main', 'baton-de-vrai-nom', 'baton-null', 'lame-teleportee',
  'epee-de-pouvoir-aeldari', 'pieu-de-pouvoir', 'lame-xenophase', 'lame-corrompue',
  'psycannon', 'incinerateur', 'fusil-graviton', 'fusil-hell', 'fusil-shuriken', 'bolter',
  'arbalete-a-pieux', 'arbalete-purgatus', 'fusil-a-pompe'
];
const SANS = id => `${id}--sans`;

const RESERVE = (() => {
  let r = creerReserve();
  for (const id of ARMES) {
    const a = trouverArmeCatalogue(id);
    assert.ok(a, id);
    r = ajouterArme(r, a);
    const { effets: _e, ...sans } = a;
    r = ajouterArme(r, { ...sans, id: SANS(id), nom: a.nom });
  }
  // Variante « Faim éthérique » (IPG p. 80, bizarrerie de lame démoniaque) : effet ajouté par le MJ
  const lame = trouverArmeCatalogue('lame-corrompue');
  r = ajouterArme(r, { ...lame, id: 'lame-corrompue-affamee', effets: [...lame.effets, { id: 'faim-etheree', page: 80 }] });
  for (const id of ['sanguinaire', 'portepeste', 'primaris-psyker', 'arbitrator', 'nurgling']) r = copierProfilPourReserve(id, r).reserve;
  const armesInq = [...ARMES, ...ARMES.map(SANS), 'lame-corrompue-affamee'];
  r = ajouterProfil(r, {
    id: 'inq', nom: 'Inquisitrice Vex', kind: 'PJ', camp: 'pj',
    carac: { CC: 50, CT: 50, F: 40, E: 40, Ag: 50, Int: 40, Per: 40, FM: 45, Soc: 40 },
    competences: { Mêlée: 60, Tir: 60, Discipline: 50, Endurance: 50 },
    armure: 3, armes: armesInq, psyker: { assermente: true, seuilWarpBonus: 0, pouvoirs: [] }, destinMax: 3
  });
  r = ajouterProfil(r, {
    id: 'acolyte', nom: 'Acolyte Brann', kind: 'PJ', camp: 'pj',
    carac: { CC: 40, CT: 40, F: 40, E: 40, Ag: 40, Int: 40, Per: 40, FM: 40, Soc: 40 },
    competences: { Mêlée: 50 }, armure: 2, armes: ['bolter'], destinMax: 3
  });
  return r;
})();

const ZONES2 = [{ id: 'zone-1', nom: 'Zone 1', traits: [] }, { id: 'zone-2', nom: 'Zone 2', traits: [] }];

/**
 * Rencontre prête : `acteur` agit ; `patch` modifie des participants (Charge Warp, Corruption, protections…).
 * Le dé d'armure des démons mineurs (`armureDes`, Core p. 351-354) est retiré sauf `armureDes: true`, pour
 * isoler chaque effet ; il a sa propre section plus bas.
 */
function rencontre(ids, { acteur = 'inq', patch = {}, zones = undefined, optionsRegles = null, armureDes = false } = {}) {
  let s = composerRencontre(RESERVE, ids, { ...(zones ? { zones } : {}), optionsRegles });
  const sansDe = ({ armureDes: _d, ...p }) => p;
  s = { ...s, round: 1, ordre: [acteur], indexTour: 0, participants: s.participants.map(p => (armureDes ? p : sansDe(p))).map(p => (patch[p.id] ? { ...p, ...patch[p.id] } : p)) };
  return s;
}

const cible = (s, id) => participant(s, id);
/** État des participants sans les chargeurs (les copies « --sans » ont leur propre compteur). */
const etat = s => s.participants.map(({ munitionsParArme: _m, ...p }) => p);
/** Idem, sans les protections portées (pour comparer un porteur et un non-porteur). */
const etatSansProtections = s => etat(s).map(({ protections: _p, ...p }) => p);
const lignesEffet = s => s.journal.filter(l => / \(IPG p\. \d+\)\.$/.test(l.texte) && l.type !== 'erreur');
const ligne = (s, re) => s.journal.find(l => re.test(l.texte));
const melee = (s, armeId, cibleId, des, extra = {}) => attaquerMelee(s, { id: 'inq', cibleId, armeId, modeDefense: 'aucune', ...extra }, des);
const tir = (s, armeId, cibleId, des, extra = {}) => attaquerDistance(s, { id: 'inq', cibleId, armeId, modeDefense: 'aucune', ...extra }, des);

// ---------------------------------------------------------------------------
// Données : effets, familles, démons, cohérence avec les tables du moteur
// ---------------------------------------------------------------------------

test('catalogue (IPG p. 77-93) : chaque effet porté est connu du moteur, avec sa page', () => {
  const connus = new Map(EFFETS_ARMES_INQUISITION.map(e => [e.id, e.page]));
  const porteurs = [...Object.values(ARMES_INQUISITION), ...MUNITIONS_INQUISITION, ...ARMURES_INQUISITION, ...CHAMPS_FORCE_INQUISITION]
    .filter(o => o.effets);
  assert.equal(porteurs.length, 25 + 6 + 5); // dont 5 grenades et explosifs p. 89-91 et les armes digitales p. 85
  for (const o of porteurs) {
    for (const e of o.effets) {
      assert.ok(connus.has(e.id), `${o.id} : effet inconnu ${e.id}`);
      assert.ok(e.page >= 77 && e.page <= 93, `${o.id} : page de ${e.id}`); // fiche de l'objet, IPG p. 77-93
    }
  }
  // munitions : le champ `effets` du catalogue = la table du moteur
  for (const m of MUNITIONS_INQUISITION) assert.deepEqual(m.effets.map(e => e.id), [MUNITIONS_INQUISITION_EFFETS[m.id].effet], m.id);
  // protections : ids, malus et « démons seulement » identiques
  for (const p of [...ARMURES_INQUISITION, ...CHAMPS_FORCE_INQUISITION]) {
    assert.deepEqual(p.effets.map(({ page: _p, ...e }) => e), PROTECTIONS_INQUISITION_EFFETS[p.id].map(e => ({ ...e })), p.id);
    assert.equal(p.effets.find(e => e.id === 'anti-warp').malus, p.penaliteDemons, p.id); // p. 92-93
  }
  // aucune arme reconnue à son nom : sans `effets`, le moteur ne voit rien
  // les armes de force du livre de base et de son bestiaire portent le même effet (Core p. 128)
  const horsInquisition = Object.values(ARMES_CATALOGUE).filter(a => a.effets && !ARMES_INQUISITION[a.id] && !ARMES_DIGITALES[a.id] && a.id !== 'bombe-incendiaire' && a.id !== 'grenade-scrambler-mentale'); // bombe incendiaire : Core p. 135 ; mindscrambler : PL p. 84
  assert.deepEqual(horsInquisition.map(a => a.id).sort(), ['baton-de-force', 'baton-de-force-primaris', 'baton-de-force-sanctionne', 'baton-du-chaos', 'epee-de-force']);
  for (const a of horsInquisition) assert.deepEqual(a.effets, [{ id: 'arme-de-force', page: 128 }], a.id);
  assert.equal(Object.values(ARMES_CATALOGUE).filter(a => a.effets).length, 25 + 3 + 5 + 1 + 1); // + la grenade mindscrambler (PL p. 84)
});

test('familles (rubriques des tableaux d’armes) : toute arme à distance des quatre armureries en a une', () => {
  for (const armurerie of [ARMES_CORE, ARMES_MECHANICUS, ARMES_MACHARIAN, ARMES_INQUISITION]) {
    for (const a of Object.values(armurerie).filter(x => x.type === 'tir')) assert.ok(a.famille, a.id);
    for (const a of Object.values(armurerie).filter(x => x.type === 'melee')) assert.equal(a.famille, undefined, a.id);
  }
  // familles des munitions spéciales (IPG p. 88-89)
  assert.equal(trouverArmeCatalogue('bolter').famille, 'bolter'); // Core p. 132
  assert.equal(trouverArmeCatalogue('psycannon').famille, 'bolter'); // IPG p. 82, 86
  assert.equal(trouverArmeCatalogue('arbalete-purgatus').famille, 'arbalete'); // IPG p. 86
  assert.equal(trouverArmeCatalogue('condemnor-boltgun-arbalete').famille, 'arbalete'); // IPG p. 82 : élément arbalète
  assert.equal(trouverArmeCatalogue('fusil-a-pompe').famille, 'fusil-a-pompe'); // Core p. 133
  assert.equal(trouverArmeCatalogue('fusil-arbites').famille, 'fusil-a-pompe'); // IPG p. 87
  assert.equal(trouverArmeCatalogue('pistolet-automatique').famille, 'projectiles-solides'); // Core p. 133
  assert.equal(trouverArmeCatalogue('pistolet-laser').famille, 'las');
  // les armes de bestiaire, sans rubrique imprimée, restent sans famille (aucune munition spéciale)
  assert.equal(trouverArmeCatalogue('flammes-coruscantes').famille, undefined);
});

test('démons du bestiaire (ligne de type « Daemon ») : `demon: true`, sans Seuil Warp (Core p. 353-354)', () => {
  const demons = BESTIAIRE_CATALOGUE.filter(p => p.demon).map(p => p.id).sort();
  assert.deepEqual(demons, ['chaos-spawn', 'demonette', 'disque-de-tzeentch', 'gaazrek-weavemaster', 'horreur-bleue',
    'horreur-de-soufre', 'horreur-rose', 'le-faucheur', 'nurgling', 'portepeste', 'sanguinaire', 'valastra']);
  const horreur = BESTIAIRE_CATALOGUE.find(p => p.id === 'horreur-rose');
  assert.equal(estPsyker(horreur), true); // connaît Châtiment, Core p. 353
  assert.equal(aSeuilWarp(horreur), false); // « As a daemon, they have no Warp Threshold », Core p. 353-354
  assert.equal(estPsykerOuCreatureWarp(horreur), true); // créature du Warp (démon)
  const hote = BESTIAIRE_CATALOGUE.find(p => p.id === 'hote-de-demon');
  assert.equal(estDemon(hote), false); // IGG : « Medium Human (Chaos) », pas « Daemon »
  assert.equal(aSeuilWarp(BESTIAIRE_CATALOGUE.find(p => p.id === 'primaris-psyker')), true);
  assert.equal(aSeuilWarp(BESTIAIRE_CATALOGUE.find(p => p.id === 'arbitrator')), false);
});

test('profils : `effets`, `famille`, `demon`, `protections`, `bouclier.id` conservés ; absents = vides, sans réécriture', () => {
  const a = normaliserArme(trouverArmeCatalogue('baton-null'));
  assert.deepEqual(a.effets, [{ id: 'arme-null', page: 79 }]);
  assert.equal('famille' in a, false);
  const b = normaliserArme(trouverArmeCatalogue('bolter'));
  assert.equal(b.famille, 'bolter');
  assert.equal('effets' in b, false); // absent = vide, jamais ajouté
  assert.deepEqual(validerArme({ ...b, effets: [{ nom: 'x' }] }).length, 1);
  const p = normaliserProfil({ nom: 'X', demon: true, protections: ['truesilver-weave'], bouclier: { id: 'crusader-storm-shield', nom: 'B', rating: 4 } });
  assert.equal(p.demon, true);
  assert.deepEqual(p.protections, ['truesilver-weave']);
  assert.equal(p.bouclier.id, 'crusader-storm-shield');
  const q = normaliserProfil({ nom: 'Y', bouclier: { nom: 'B', rating: 2 } });
  assert.equal('demon' in q, false);
  assert.equal('protections' in q, false);
  assert.deepEqual(q.bouclier, { nom: 'B', rating: 2 });
  // la rencontre recopie demon et protections
  const s = rencontre(['inq', 'sanguinaire'], { patch: {} });
  assert.equal(cible(s, 'sanguinaire').demon, true);
  assert.equal('demon' in cible(s, 'inq'), false);
});

// ---------------------------------------------------------------------------
// Armes anti-démons (IPG p. 77-78)
// ---------------------------------------------------------------------------

test('arme de force (IPG p. 78) : + Charge Warp du psyker, doublée contre un démon ; rien pour un non-psyker', () => {
  const patch = { inq: { chargeWarp: 3 } };
  // contre l'Arbitre (Core p. 327) : +3
  const avec = melee(rencontre(['inq', 'arbitrator'], { patch }), 'marteau-nemesis-une-main', 'arbitrator', desScriptes({ d100: [45] }));
  const sans = melee(rencontre(['inq', 'arbitrator'], { patch }), SANS('marteau-nemesis-une-main'), 'arbitrator', desScriptes({ d100: [45] }));
  assert.equal(cible(avec, 'arbitrator').blessures, cible(sans, 'arbitrator').blessures + 3);
  assert.match(ligne(avec, /Arme de force/).texte, /\+3 dégâts \(Charge Warp 3\) \(IPG p\. 78\)\.$/);
  // contre un démon (Sanguinaire, Core p. 351) : +6 ; Discipline réussie (20), le démon reste
  const d1 = desScriptes({ d100: [45, 20] });
  const demon = melee(rencontre(['inq', 'sanguinaire'], { patch }), 'marteau-nemesis-une-main', 'sanguinaire', d1);
  const demonSans = melee(rencontre(['inq', 'sanguinaire'], { patch }), SANS('marteau-nemesis-une-main'), 'sanguinaire', desScriptes({ d100: [45] }));
  assert.equal(cible(demon, 'sanguinaire').blessures, cible(demonSans, 'sanguinaire').blessures + 6);
  // non-psyker : exactement l'état de l'arme sans effet
  const p2 = { inq: { chargeWarp: 3, psyker: null } };
  const np = melee(rencontre(['inq', 'arbitrator'], { patch: p2 }), 'marteau-nemesis-une-main', 'arbitrator', desScriptes({ d100: [45] }));
  const npSans = melee(rencontre(['inq', 'arbitrator'], { patch: p2 }), SANS('marteau-nemesis-une-main'), 'arbitrator', desScriptes({ d100: [45] }));
  assert.deepEqual(etat(np), etat(npSans));
  assert.equal(lignesEffet(np).length, 0);
});

test('Marteau Nemesis (IPG p. 78) : démon frappé -> Discipline +0 ou anéanti, même sans blessure ; jamais contre un non-démon', () => {
  const d = desScriptes({ d100: [45, 80] });
  const s = melee(rencontre(['inq', 'sanguinaire']), 'marteau-nemesis-une-main', 'sanguinaire', d);
  assert.deepEqual(d.motifs, ['attaque-melee', 'aneantissement-demon']);
  assert.equal(cible(s, 'sanguinaire').etat, 'mort'); // FM 40 (pas de Discipline), 80 -> échec
  assert.match(ligne(s, /frappe le démon/).texte, /anéanti \(IPG p\. 78\)\.$/);
  // même sans blessure : armure 30, 0 dégât, le test est dû (« struck »)
  const blinde = { sanguinaire: { armure: 30 } };
  const d2 = desScriptes({ d100: [45, 20] });
  const s2 = melee(rencontre(['inq', 'sanguinaire'], { patch: blinde }), 'marteau-nemesis-une-main', 'sanguinaire', d2);
  assert.equal(cible(s2, 'sanguinaire').blessures, 0);
  assert.deepEqual(d2.motifs, ['attaque-melee', 'aneantissement-demon']);
  assert.equal(cible(s2, 'sanguinaire').etat, 'actif');
  // contre l'Arbitre : aucun dé de plus
  const d3 = desScriptes({ d100: [45] });
  melee(rencontre(['inq', 'arbitrator'], { patch: { inq: { psyker: null } } }), 'marteau-nemesis-une-main', 'arbitrator', d3);
  assert.deepEqual(d3.motifs, ['attaque-melee']);
  // attaque ratée : rien
  const d4 = desScriptes({ d100: [94] });
  const rate = melee(rencontre(['inq', 'sanguinaire']), 'marteau-nemesis-une-main', 'sanguinaire', d4);
  assert.deepEqual(d4.motifs, ['attaque-melee']);
  assert.equal(cible(rate, 'sanguinaire').blessures, 0);
});

test('Bâton de vrai nom (IPG p. 78) : test d’anéantissement seulement si le nom du démon est gravé (`vraiNomGrave`) ; pas arme de force par défaut', () => {
  const patch = { inq: { chargeWarp: 3 } };
  const d = desScriptes({ d100: [45] });
  const sans = melee(rencontre(['inq', 'sanguinaire'], { patch }), 'baton-de-vrai-nom', 'sanguinaire', d);
  assert.deepEqual(d.motifs, ['attaque-melee']); // nom non gravé : pas de test
  const ref = melee(rencontre(['inq', 'sanguinaire'], { patch }), SANS('baton-de-vrai-nom'), 'sanguinaire', desScriptes({ d100: [45] }));
  assert.deepEqual(etat(sans), etat(ref)); // ni Charge Warp (pas arme de force), ni test
  const d2 = desScriptes({ d100: [45, 90] });
  const grave = melee(rencontre(['inq', 'sanguinaire'], { patch }), 'baton-de-vrai-nom', 'sanguinaire', d2, { vraiNomGrave: true });
  assert.deepEqual(d2.motifs, ['attaque-melee', 'aneantissement-demon']);
  assert.equal(cible(grave, 'sanguinaire').etat, 'mort');
  assert.match(ligne(grave, /frappe le démon/).texte, /\(IPG p\. 78\)\.$/);
});

test('Marteau démoniaque (IPG p. 77) : sans dé d’armure démoniaque, rien d’autre ne change', () => {
  const avec = melee(rencontre(['inq', 'sanguinaire']), 'marteau-daemoniaque-une-main', 'sanguinaire', desScriptes({ d100: [45] }));
  const sans = melee(rencontre(['inq', 'sanguinaire']), SANS('marteau-daemoniaque-une-main'), 'sanguinaire', desScriptes({ d100: [45] }));
  assert.deepEqual(etat(avec), etat(sans));
});

// ---------------------------------------------------------------------------
// Bâton de Null (IPG p. 78-79)
// ---------------------------------------------------------------------------

test('Bâton de Null (IPG p. 79) : Déchirant = Charge Warp contre une créature à Seuil Warp ; 1re touche du jour sur un psyker -> Maîtrise -10 ou Périls', () => {
  const patch = { 'primaris-psyker': { chargeWarp: 4 } };
  const d = desScriptes({ d100: [45, 30] });
  const s = melee(rencontre(['inq', 'primaris-psyker'], { patch }), 'baton-null', 'primaris-psyker', d);
  assert.deepEqual(d.motifs, ['attaque-melee', 'null-rod']);
  assert.match(ligne(s, /gagne Déchirant \(4\)/).texte, /\(IPG p\. 79\)\.$/);
  assert.match(ligne(s, /Bâton de Null, première touche/).texte, /Maîtrise psychique 30 \(Difficile -10\) : succès/);
  const ref = melee(rencontre(['inq', 'primaris-psyker'], { patch }), SANS('baton-null'), 'primaris-psyker', desScriptes({ d100: [45] }));
  assert.notDeepEqual(cible(s, 'primaris-psyker').armure, cible(ref, 'primaris-psyker').armure); // p. 125 : Rend réduit l'armure
  assert.equal(cible(s, 'primaris-psyker').batonNullSubi, true);
  // 2e touche dans la rencontre : plus de test
  const d2 = desScriptes({ d100: [45] });
  melee({ ...s, enAttente: null }, 'baton-null', 'primaris-psyker', d2);
  assert.deepEqual(d2.motifs, ['attaque-melee']);
  // le MJ indique que ce n'est pas la première touche du jour
  const d3 = desScriptes({ d100: [45] });
  melee(rencontre(['inq', 'primaris-psyker'], { patch }), 'baton-null', 'primaris-psyker', d3, { premiereToucheDuJour: false });
  assert.deepEqual(d3.motifs, ['attaque-melee']);
  // échec -> Périls du Warp (moteur psychique.js, IPG p. 79, Core p. 165-166)
  const d4 = desScriptes({ d100: [45, 95, 10], lancer: [['1d10', 1], ['1d10', 1], ['1d10', 1], ['1d5', 1]] });
  const perils = melee(rencontre(['inq', 'primaris-psyker'], { patch }), 'baton-null', 'primaris-psyker', d4);
  assert.deepEqual(d4.motifs.slice(0, 3), ['attaque-melee', 'null-rod', 'perils-warp']);
  assert.match(ligne(perils, /Bâton de Null/).texte, /échec, Périls du Warp/);
  // contre l'Arbitre (sans Seuil Warp) : l'arme sans effet
  const a = melee(rencontre(['inq', 'arbitrator']), 'baton-null', 'arbitrator', desScriptes({ d100: [45] }));
  const aSans = melee(rencontre(['inq', 'arbitrator']), SANS('baton-null'), 'arbitrator', desScriptes({ d100: [45] }));
  assert.deepEqual(etat(a), etat(aSans));
});

test('Bâton de Null contre un bouclier (Core p. 142) : le Déchirant gagné détruit le bouclier', () => {
  const patch = { 'primaris-psyker': { chargeWarp: 4, bouclier: { nom: 'Bouclier', rating: 2 } } };
  const s = attaquerMelee(rencontre(['inq', 'primaris-psyker'], { patch }), { id: 'inq', cibleId: 'primaris-psyker', armeId: 'baton-null' }, desScriptes({ d100: [13, 89, 30] }));
  assert.equal(cible(s, 'primaris-psyker').bouclier.rating, 0);
  assert.ok(ligne(s, /détruit par l'attaque Rend \(4\)/));
  const sansCharge = attaquerMelee(rencontre(['inq', 'primaris-psyker'], { patch: { 'primaris-psyker': { bouclier: { nom: 'Bouclier', rating: 2 } } } }), { id: 'inq', cibleId: 'primaris-psyker', armeId: 'baton-null' }, desScriptes({ d100: [13, 89, 30] }));
  assert.equal(cible(sansCharge, 'primaris-psyker').bouclier.rating, 2);
});

// ---------------------------------------------------------------------------
// Autres armes de mêlée (IPG p. 77, 79-80)
// ---------------------------------------------------------------------------

test('Lame téléportante (IPG p. 77) : ignore la qualité Défensive de l’arme adverse', () => {
  // le bâton de force du psyker primaris (Core p. 321) est Défensif -> Avantage en défense (inversion possible)
  const avec = attaquerMelee(rencontre(['inq', 'primaris-psyker']), { id: 'inq', cibleId: 'primaris-psyker', armeId: 'lame-teleportee' }, desScriptes({ d100: [45, 52] }));
  const sans = attaquerMelee(rencontre(['inq', 'primaris-psyker']), { id: 'inq', cibleId: 'primaris-psyker', armeId: SANS('lame-teleportee') }, desScriptes({ d100: [45, 52] }));
  assert.equal(avec.enAttente, null);
  assert.match(ligne(avec, /ignore la qualité Défensive/).texte, /\(IPG p\. 77\)\.$/);
  assert.deepEqual(sans.enAttente?.inversions.map(i => i.cote), ['defense']); // l'Avantage Défensif demeure
  // sans arme Défensive en face : identique à l'arme sans effet
  const a = attaquerMelee(rencontre(['inq', 'arbitrator']), { id: 'inq', cibleId: 'arbitrator', armeId: 'lame-teleportee' }, desScriptes({ d100: [45, 52] }));
  const b = attaquerMelee(rencontre(['inq', 'arbitrator']), { id: 'inq', cibleId: 'arbitrator', armeId: SANS('lame-teleportee') }, desScriptes({ d100: [45, 52] }));
  assert.deepEqual(etat(a), etat(b));
});

test('Épée de pouvoir aeldari (IPG p. 79) : bonus de Force ou d’Agilité, le meilleur par défaut, `caracDegats` au choix', () => {
  const avec = melee(rencontre(['inq', 'arbitrator']), 'epee-de-pouvoir-aeldari', 'arbitrator', desScriptes({ d100: [45] }));
  const sans = melee(rencontre(['inq', 'arbitrator']), SANS('epee-de-pouvoir-aeldari'), 'arbitrator', desScriptes({ d100: [45] }));
  assert.equal(cible(avec, 'arbitrator').blessures, cible(sans, 'arbitrator').blessures + 1); // BAg 5 au lieu de BF 4
  assert.match(ligne(avec, /bonus d’Agilité 5/).texte, /\(IPG p\. 79\)\.$/);
  const force = melee(rencontre(['inq', 'arbitrator']), 'epee-de-pouvoir-aeldari', 'arbitrator', desScriptes({ d100: [45] }), { caracDegats: 'F' });
  assert.equal(cible(force, 'arbitrator').blessures, cible(sans, 'arbitrator').blessures);
});

test('Pieu de pouvoir (IPG p. 79) : Enflammé contre une créature à Seuil Warp, jamais contre un démon', () => {
  const d = desScriptes({ d100: [45] });
  const psy = melee(rencontre(['inq', 'primaris-psyker']), 'pieu-de-pouvoir', 'primaris-psyker', d);
  assert.ok(cible(psy, 'primaris-psyker').etats.some(e => e.id === 'enflamme'));
  assert.match(ligne(psy, /est Enflammé/).texte, /\(IPG p\. 79\)\.$/);
  for (const id of ['sanguinaire', 'arbitrator']) {
    const a = melee(rencontre(['inq', id]), 'pieu-de-pouvoir', id, desScriptes({ d100: [45] }));
    const b = melee(rencontre(['inq', id]), SANS('pieu-de-pouvoir'), id, desScriptes({ d100: [45] }));
    assert.deepEqual(etat(a), etat(b), id);
  }
});

test('Lame Xenophase (IPG p. 79, 81) : ne laisse que la moitié de l’armure et de la Protection du champ de force', () => {
  const lourd = { arbitrator: { armure: 12 } };
  const avec = melee(rencontre(['inq', 'arbitrator'], { patch: lourd }), 'lame-xenophase', 'arbitrator', desScriptes({ d100: [45] }));
  const sans = melee(rencontre(['inq', 'arbitrator'], { patch: lourd }), SANS('lame-xenophase'), 'arbitrator', desScriptes({ d100: [45] }));
  // Pénétrant 4 : 12 -> 8 ; Xenophase : moitié de 12 = 6
  assert.equal(cible(avec, 'arbitrator').blessures, cible(sans, 'arbitrator').blessures + 2);
  assert.match(ligne(avec, /armure 8 -> 6/).texte, /\(IPG p\. 79\)\.$/);
  // armure 5 : Pénétrant 4 fait mieux que la moitié -> rien ne change
  const a = melee(rencontre(['inq', 'arbitrator']), 'lame-xenophase', 'arbitrator', desScriptes({ d100: [45] }));
  const b = melee(rencontre(['inq', 'arbitrator']), SANS('lame-xenophase'), 'arbitrator', desScriptes({ d100: [45] }));
  assert.deepEqual(etat(a), etat(b));
  // champ de force : Protection 8 -> 4
  const champ = { arbitrator: { champForce: { id: 'refracteur', nom: 'Champ', protection: '1d10', overload: 30, actif: true, horsService: false } } };
  const c1 = melee(rencontre(['inq', 'arbitrator'], { patch: champ }), 'lame-xenophase', 'arbitrator', desScriptes({ d100: [45], lancer: [['1d10', 8]] }));
  const c2 = melee(rencontre(['inq', 'arbitrator'], { patch: champ }), SANS('lame-xenophase'), 'arbitrator', desScriptes({ d100: [45], lancer: [['1d10', 8]] }));
  assert.equal(cible(c1, 'arbitrator').blessures, cible(c2, 'arbitrator').blessures + 4);
  assert.ok(ligne(c1, /moitié de sa Protection \(8 -> 4\)/));
});

test('armes corrompues (IPG p. 80) : + Corruption plafonnée au BFM, doublée par Faim éthérique ; rien sans Corruption', () => {
  const corrompue = { inq: { corruption: 7 } };
  const avec = melee(rencontre(['inq', 'arbitrator'], { patch: corrompue }), 'lame-corrompue', 'arbitrator', desScriptes({ d100: [45] }));
  const sans = melee(rencontre(['inq', 'arbitrator'], { patch: corrompue }), SANS('lame-corrompue'), 'arbitrator', desScriptes({ d100: [45] }));
  assert.equal(cible(avec, 'arbitrator').blessures, cible(sans, 'arbitrator').blessures + 4); // min(7, BFM 4)
  assert.match(ligne(avec, /Arme corrompue/).texte, /\+4 dégâts .*\(IPG p\. 80\)\.$/);
  const faim = melee(rencontre(['inq', 'arbitrator'], { patch: corrompue }), 'lame-corrompue-affamee', 'arbitrator', desScriptes({ d100: [45] }));
  assert.equal(cible(faim, 'arbitrator').blessures, cible(sans, 'arbitrator').blessures + 8);
  const pure = melee(rencontre(['inq', 'arbitrator']), 'lame-corrompue', 'arbitrator', desScriptes({ d100: [45] }));
  const pureSans = melee(rencontre(['inq', 'arbitrator']), SANS('lame-corrompue'), 'arbitrator', desScriptes({ d100: [45] }));
  assert.deepEqual(etat(pure), etat(pureSans));
});

test('les dégâts bonus comptent pour le champ de force et sa Surcharge (Core p. 142)', () => {
  const champ = { inq: { chargeWarp: 3 }, arbitrator: { champForce: { id: 'refracteur', nom: 'Champ', protection: '1d10', overload: 13, actif: true, horsService: false } } };
  // Nemesis 5 + BF 4 + DR 2 = 11 < 13 sans effet ; + 3 (Charge Warp) = 14 -> Surcharge
  const avec = melee(rencontre(['inq', 'arbitrator'], { patch: champ }), 'marteau-nemesis-une-main', 'arbitrator', desScriptes({ d100: [45] }));
  assert.equal(cible(avec, 'arbitrator').champForce.horsService, true);
  const sans = melee(rencontre(['inq', 'arbitrator'], { patch: champ }), SANS('marteau-nemesis-une-main'), 'arbitrator', desScriptes({ d100: [45], lancer: [['1d10', 3]] }));
  assert.equal(cible(sans, 'arbitrator').champForce.horsService, false);
});

test('inversion (Core p. 189) : les effets s’appliquent à l’attaque finalisée après le choix', () => {
  const patch = { inq: { chargeWarp: 3 } };
  const s = melee(rencontre(['inq', 'arbitrator'], { patch }), 'marteau-nemesis-une-main', 'arbitrator', desScriptes({ d100: [52] }));
  assert.equal(s.enAttente?.type, 'inversion');
  const r = choisirInversion(s, 'reverse', desScriptes({}));
  assert.ok(ligne(r, /Arme de force .*\+3 dégâts/));
});

// ---------------------------------------------------------------------------
// Armes à distance et munitions (IPG p. 82-89)
// ---------------------------------------------------------------------------

test('munitions (IPG p. 88-89) : munition incompatible refusée au journal, aucun dé, rien de dépensé', () => {
  const s = rencontre(['inq', 'sanguinaire'], { zones: ZONES2 });
  for (const [arme, mun] of [['bolter', 'pieu-argente'], ['arbalete-a-pieux', 'pieu-purgatus'], ['fusil-a-pompe', 'munitions-psybolt'], ['arbalete-a-pieux', 'munitions-psybolt'], ['bolter', 'inconnue']]) {
    const d = desScriptes({});
    const r = tir(s, arme, 'sanguinaire', d, { munitionId: mun });
    assert.deepEqual(r.participants, s.participants, `${arme} + ${mun}`);
    assert.equal(r.journal.at(-1).type, 'erreur');
    assert.match(r.journal.at(-1).texte, /refusée/);
    assert.deepEqual(d.motifs, []);
  }
  assert.equal(verifierMunition(trouverArmeCatalogue('arbalete-purgatus'), 'pieu-purgatus').ok, true); // p. 88 : Purgatus seulement
  assert.equal(verifierMunition(trouverArmeCatalogue('fusil-a-pompe'), 'munitions-benites').ok, true); // p. 88-89
  assert.equal(verifierMunition(trouverArmeCatalogue('fusil-a-pompe'), 'munitions-corrompues').ok, true); // p. 88 (texte retenu)
  assert.equal(verifierMunition(trouverArmeCatalogue('pistolet-laser'), 'munitions-benites').ok, false);
});

test('Munitions bénites (IPG p. 88) : + BFM contre un démon ou une créature à Seuil Warp', () => {
  const s = id => rencontre(['inq', id], { zones: ZONES2 });
  const demon = tir(s('sanguinaire'), 'bolter', 'sanguinaire', desScriptes({ d100: [45] }), { munitionId: 'munitions-benites' });
  const ref = tir(s('sanguinaire'), 'bolter', 'sanguinaire', desScriptes({ d100: [45] }));
  assert.equal(cible(demon, 'sanguinaire').blessures, cible(ref, 'sanguinaire').blessures + 4);
  assert.match(ligne(demon, /Munitions bénites .*\+4 dégâts/).texte, /\(IPG p\. 88\)\.$/);
  const a = tir(s('arbitrator'), 'bolter', 'arbitrator', desScriptes({ d100: [45] }), { munitionId: 'munitions-benites' });
  const b = tir(s('arbitrator'), 'bolter', 'arbitrator', desScriptes({ d100: [45] }));
  assert.deepEqual(etat(a), etat(b));
});

test('Munitions psybolt et Psycannon (IPG p. 82, 88) : dégâts doublés après réductions contre un démon ou un psyker', () => {
  const s = id => rencontre(['inq', id], { zones: ZONES2 });
  // Psycannon : psybolt d'origine (p. 82)
  const psy = tir(s('primaris-psyker'), 'psycannon', 'primaris-psyker', desScriptes({ d100: [45, 90], lancer: [['1d10', 3]] }));
  assert.match(ligne(psy, /dégâts doublés après réductions, (\d+) -> (\d+)/).texte, /\(IPG p\. 88\)\.$/);
  const [, avant, apres] = ligne(psy, /doublés après réductions, (\d+) -> (\d+)/).texte.match(/(\d+) -> (\d+)/);
  assert.equal(Number(apres), 2 * Number(avant));
  assert.equal(munitionDuTir(trouverArmeCatalogue('psycannon'), {}), 'munitions-psybolt');
  // munitions ordinaires (p. 82) : comme l'arme sans effet
  const ord = tir(s('primaris-psyker'), 'psycannon', 'primaris-psyker', desScriptes({ d100: [45] }), { munitionOrdinaire: true });
  const ordSans = tir(s('primaris-psyker'), SANS('psycannon'), 'primaris-psyker', desScriptes({ d100: [45] }));
  assert.deepEqual(etat(ord), etat(ordSans));
  // contre l'Arbitre : pas de doublement
  const a = tir(s('arbitrator'), 'bolter', 'arbitrator', desScriptes({ d100: [45] }), { munitionId: 'munitions-psybolt' });
  const b = tir(s('arbitrator'), 'bolter', 'arbitrator', desScriptes({ d100: [45] }));
  assert.deepEqual(etat(a), etat(b));
});

test('pieux (IPG p. 88) : empoisonné (toute cible), argent (Sonné contre démon/Seuil Warp), purgatus (Déchirant = BFM)', () => {
  const s = id => rencontre(['inq', id], { zones: ZONES2 });
  const poison = tir(s('arbitrator'), 'arbalete-a-pieux', 'arbitrator', desScriptes({ d100: [45] }), { munitionId: 'pieu-empoisonne' });
  assert.ok(cible(poison, 'arbitrator').etats.some(e => e.id === 'empoisonne'));
  assert.ok(ligne(poison, /Pieu empoisonné .*Infliger/));
  const argent = tir(s('sanguinaire'), 'arbalete-a-pieux', 'sanguinaire', desScriptes({ d100: [45] }), { munitionId: 'pieu-argente' });
  assert.ok(cible(argent, 'sanguinaire').etats.some(e => e.id === 'sonne'));
  const argentHumain = tir(s('arbitrator'), 'arbalete-a-pieux', 'arbitrator', desScriptes({ d100: [45] }), { munitionId: 'pieu-argente' });
  const ref = tir(s('arbitrator'), 'arbalete-a-pieux', 'arbitrator', desScriptes({ d100: [45] }));
  assert.deepEqual(etat(argentHumain), etat(ref));
  const purgatus = tir(s('sanguinaire'), 'arbalete-purgatus', 'sanguinaire', desScriptes({ d100: [45] }), { munitionId: 'pieu-purgatus' });
  const purgRef = tir(s('sanguinaire'), 'arbalete-purgatus', 'sanguinaire', desScriptes({ d100: [45] }));
  assert.ok(ligne(purgatus, /gagne Déchirant \(4\)/));
  assert.notDeepEqual(cible(purgatus, 'sanguinaire').armure, cible(purgRef, 'sanguinaire').armure); // Core p. 125
});

test('Munitions corrompues et Fusil maléfique (IPG p. 84, 88) : + Corruption plafonnée au BFM', () => {
  const s = rencontre(['inq', 'arbitrator'], { zones: ZONES2, patch: { inq: { corruption: 2 } } });
  const mun = tir(s, 'fusil-a-pompe', 'arbitrator', desScriptes({ d100: [45] }), { munitionId: 'munitions-corrompues' });
  const ref = tir(s, 'fusil-a-pompe', 'arbitrator', desScriptes({ d100: [45] }));
  assert.equal(cible(mun, 'arbitrator').blessures, cible(ref, 'arbitrator').blessures + 2);
  const hell = tir(s, 'fusil-hell', 'arbitrator', desScriptes({ d100: [45] }));
  const hellSans = tir(s, SANS('fusil-hell'), 'arbitrator', desScriptes({ d100: [45] }));
  assert.equal(cible(hell, 'arbitrator').blessures, cible(hellSans, 'arbitrator').blessures + 2);
  assert.match(ligne(hell, /Arme maléfique/).texte, /\(IPG p\. 84\)\.$/);
});

test('Incinérateur (IPG p. 83) : + BFM contre un démon ou une créature à Seuil Warp', () => {
  const s = id => rencontre(['inq', id], { zones: ZONES2 });
  for (const id of ['sanguinaire', 'primaris-psyker']) {
    const a = tir(s(id), 'incinerateur', id, desScriptes({ d100: [45], lancer: [['1d5', 1], ['1d5', 1]] }));
    const b = tir(s(id), SANS('incinerateur'), id, desScriptes({ d100: [45], lancer: [['1d5', 1], ['1d5', 1]] }));
    assert.equal(cible(a, id).blessures, cible(b, id).blessures + 4, id);
    assert.ok(ligne(a, /Psyflamme .*\+4 dégâts/), id);
  }
  const a = tir(s('arbitrator'), 'incinerateur', 'arbitrator', desScriptes({ d100: [45], lancer: [['1d5', 1]] }));
  const b = tir(s('arbitrator'), SANS('incinerateur'), 'arbitrator', desScriptes({ d100: [45], lancer: [['1d5', 1]] }));
  assert.deepEqual(etat(a), etat(b));
});

test('Shuriken (IPG p. 84) : +1 DR à l’attaque', () => {
  const s = rencontre(['inq', 'arbitrator'], { zones: ZONES2 });
  const a = tir(s, 'fusil-shuriken', 'arbitrator', desScriptes({ d100: [45] }));
  const b = tir(s, SANS('fusil-shuriken'), 'arbitrator', desScriptes({ d100: [45] }));
  assert.equal(cible(a, 'arbitrator').blessures, cible(b, 'arbitrator').blessures + 1);
  assert.match(ligne(a, /Arme shuriken : \+1 DR/).texte, /\(IPG p\. 84\)\.$/);
});

test('Graviton (IPG p. 83) : + armure de la cible ; Endurance +0 (-1 DR armure, -2 DR lourde) si elle subit des dégâts, sinon À terre', () => {
  const s = id => rencontre(['inq', id], { zones: ZONES2 });
  const d = desScriptes({ d100: [45, 90] });
  const a = tir(s('arbitrator'), 'fusil-graviton', 'arbitrator', d);
  const b = tir(s('arbitrator'), SANS('fusil-graviton'), 'arbitrator', desScriptes({ d100: [45] }));
  assert.equal(cible(a, 'arbitrator').blessures, cible(b, 'arbitrator').blessures + 5); // armure 5, Core p. 327
  assert.deepEqual(d.motifs, ['attaque-tir', 'graviton']);
  assert.ok(cible(a, 'arbitrator').etats.some(e => e.id === 'a-terre'));
  assert.match(ligne(a, /Graviton : Arbitre — Endurance 90 \(-1 DR, armure\)/).texte, /\(IPG p\. 83\)\.$/);
  const lourde = tir(s('arbitrator'), 'fusil-graviton', 'arbitrator', desScriptes({ d100: [45, 30] }), { armureLourdeCible: true });
  assert.ok(ligne(lourde, /\(-2 DR, armure lourde\) : succès/));
  assert.ok(!cible(lourde, 'arbitrator').etats.some(e => e.id === 'a-terre'));
  // sans armure (Nurgling, armure « 1d5 », partie fixe 0) : pas de bonus, mais le test reste dû
  const n = desScriptes({ d100: [45, 90] });
  const nurgling = tir(rencontre(['inq', 'nurgling'], { zones: ZONES2, patch: { nurgling: { blessuresMax: 30 } } }), 'fusil-graviton', 'nurgling', n);
  assert.deepEqual(n.motifs, ['attaque-tir', 'graviton']);
  assert.equal(ligne(nurgling, /Graviton : \+/), undefined);
  assert.match(ligne(nurgling, /Graviton : Nurgling — Endurance 90 : échec/).texte, /\(IPG p\. 83\)\.$/); // sans armure : pas de malus
  // aucun dégât subi (champ de force en Surcharge, Core p. 142) : pas de test (« takes damage »)
  const z = desScriptes({ d100: [45] });
  const champ = { arbitrator: { champForce: { id: 'refracteur', nom: 'Champ', protection: '1d10', overload: 5, actif: true, horsService: false } } };
  const zero = tir(rencontre(['inq', 'arbitrator'], { zones: ZONES2, patch: champ }), 'fusil-graviton', 'arbitrator', z);
  assert.deepEqual(z.motifs, ['attaque-tir']);
  assert.equal(cible(zero, 'arbitrator').blessures, 0);
});

test('tir en mêlée et balle perdue (Core p. 314) : les effets se lisent contre la victime réellement touchée', () => {
  const s = rencontre(['inq', 'sanguinaire', 'acolyte'], { zones: ZONES2, optionsRegles: { tirEnMelee: true } });
  const placee = {
    ...s,
    participants: s.participants.map(p => (p.id === 'inq' ? p : { ...p, zoneId: 'zone-2' })),
    engages: [['acolyte', 'sanguinaire']]
  };
  // 60 contre Tir 60 : DR +0 réussi, -1 DR (un engagé) -> échec qui aurait réussi -> balle perdue sur l'Acolyte
  const avec = tir(placee, 'bolter', 'sanguinaire', desScriptes({ d100: [60] }), { munitionId: 'munitions-benites' });
  const sans = tir(placee, 'bolter', 'sanguinaire', desScriptes({ d100: [60] }));
  assert.ok(ligne(avec, /Balle perdue/));
  assert.ok(cible(avec, 'acolyte').blessures > 0);
  assert.deepEqual(etat(avec), etat(sans)); // l'Acolyte n'est ni démon ni à Seuil Warp : pas de + BFM
  assert.equal(cible(avec, 'sanguinaire').blessures, 0);
  // même tir, la balle perdue frappant un démon : l'effet s'applique à lui (Acolyte et démon intervertis)
  const inverse = {
    ...placee,
    participants: placee.participants.map(p => (p.id === 'acolyte' ? { ...p, camp: 'ennemi' } : p))
  };
  const surAcolyte = tir(inverse, 'bolter', 'acolyte', desScriptes({ d100: [60] }), { munitionId: 'munitions-benites' });
  const surAcolyteSans = tir(inverse, 'bolter', 'acolyte', desScriptes({ d100: [60] }));
  assert.equal(cible(surAcolyte, 'sanguinaire').blessures, cible(surAcolyteSans, 'sanguinaire').blessures + 4);
  assert.ok(ligne(surAcolyte, /Munitions bénites .*\+4 dégâts/));
});

// ---------------------------------------------------------------------------
// Protections anti-Warp (IPG p. 92-93)
// ---------------------------------------------------------------------------

test('protections (IPG p. 92-93) : malus au test d’attaque d’un démon ou d’une créature à Seuil Warp, le plus fort seulement', () => {
  const attaque = (patch, acteur = 'sanguinaire') => attaquerMelee(
    rencontre(['inq', acteur], { acteur, patch }),
    { id: acteur, cibleId: 'inq', armeId: participant(rencontre(['inq', acteur]), acteur).armes[0], modeDefense: 'aucune' },
    desScriptes({ d100: [45, 90, 90], lancer: [['1d10', 3], ['1d10', 3]] })
  );
  const dr = s => Number(ligne(s, /attaque de mêlée/).texte.match(/DR ([+-]\d+)/)[1]);
  const nu = attaque({});
  const vraiArgent = attaque({ inq: { protections: ['truesilver-weave'] } });
  assert.equal(dr(vraiArgent), dr(nu) - 1); // -10 (p. 93)
  assert.match(ligne(vraiArgent, /Tissage de vrai-argent/).texte, /-10 au test de Sanguinaire \(IPG p\. 93\)\.$/);
  const deux = attaque({ inq: { protections: ['truesilver-weave'], bouclier: { id: 'praesidium-protectiva', nom: 'Praesidium', rating: 6 } } });
  assert.equal(dr(deux), dr(nu) - 2); // -20 seulement (le plus fort, p. 93)
  const gravee = attaque({ inq: { protections: ['warded-armour'] } });
  assert.equal(dr(gravee), dr(nu) - 1); // démon : -10 (p. 93)
  const icone = attaque({ inq: { champForce: { id: 'icon-of-the-just', nom: 'Icône du Juste', protection: '1d10+5', overload: 15, actif: false, horsService: false } } });
  assert.equal(dr(icone), dr(nu) - 2); // -20 (p. 92)
  // un attaquant ordinaire (l'Arbitre) n'a aucun malus
  const humain = attaque({ inq: { protections: ['truesilver-weave'] } }, 'arbitrator');
  assert.deepEqual(etatSansProtections(humain), etatSansProtections(attaque({}, 'arbitrator')));
  assert.equal(humain.journal.filter(l => l.type === 'effet').length, 0);
  // l'Armure gravée ne gêne que les démons : psyker primaris sans malus
  const psy = attaque({ inq: { protections: ['warded-armour'] } }, 'primaris-psyker');
  assert.deepEqual(etatSansProtections(psy), etatSansProtections(attaque({}, 'primaris-psyker')));
  assert.equal(dr(attaque({ inq: { protections: ['truesilver-weave'] } }, 'primaris-psyker')), dr(attaque({}, 'primaris-psyker')) - 1);
});

test('protections : pas de malus au test de défense du démon attaqué par le porteur ; le malus survit à l’égalité (Core p. 190)', () => {
  const opp = (patch, d) => attaquerMelee(rencontre(['inq', 'sanguinaire'], { patch }), { id: 'inq', cibleId: 'sanguinaire', armeId: 'marteau-daemoniaque-une-main' }, d);
  const a = opp({ inq: { protections: ['truesilver-weave'] } }, desScriptes({ d100: [45, 90] }));
  const b = opp({}, desScriptes({ d100: [45, 90] }));
  assert.deepEqual(etat(a).filter(p => p.id === 'sanguinaire'), etat(b).filter(p => p.id === 'sanguinaire'));
  // démon (Mêlée 80 - 10 = 70) contre l'Inquisitrice (Mêlée 60 + Défensive 0) : égalité parfaite forcée
  const s = rencontre(['inq', 'sanguinaire'], { acteur: 'sanguinaire', patch: { inq: { protections: ['truesilver-weave'], competences: { Mêlée: 70 } } } });
  const e = attaquerMelee(s, { id: 'sanguinaire', cibleId: 'inq', armeId: 'lame-des-enfers' }, desScriptes({ d100: [30, 30] }));
  assert.equal(e.enAttente?.type, 'egalite');
  assert.equal(e.enAttente.inputs.attaque.seuil, 70); // malus porté sur le seuil, conservé pour la relance
  const r = trancherEgalite(e, 'relancer', desScriptes({ d100: [50, 60] }));
  assert.match(ligne(r, /Test opposé/).texte, /Sanguinaire DR \+2/);
});

test('protections et pouvoirs (IPG p. 92-93) : malus à la manifestation visant le porteur, Désavantage de l’Armure gravée (porteur ou zone)', () => {
  const chatiment = POUVOIRS_CATALOGUE.find(p => p.id === 'chatiment');
  const manif = (patch, extra) => manifesterPouvoir(rencontre(['inq', 'primaris-psyker'], { acteur: 'primaris-psyker', patch }), { id: 'primaris-psyker', pouvoir: chatiment, ...extra }, desScriptes({ d100: [25] }));
  const drDe = s => Number(ligne(s, /manifeste « Châtiment »/).texte.match(/DR ([+-]\d+)/)[1]);
  const nu = manif({}, { cibleId: 'inq' });
  const va = manif({ inq: { protections: ['truesilver-weave'] } }, { cibleId: 'inq' });
  assert.equal(drDe(va), drDe(nu) - 1);
  assert.match(ligne(va, /au test de manifestation/).texte, /\(IPG p\. 93\)\.$/);
  // sans cible désignée : rien
  assert.deepEqual(etatSansProtections(manif({ inq: { protections: ['truesilver-weave'] } }, {})), etatSansProtections(manif({}, {})));
  // Armure gravée : Désavantage (25 inversé en 52), visée directe ou zone
  const g1 = manif({ inq: { protections: ['warded-armour'] } }, { cibleId: 'inq' });
  assert.match(ligne(g1, /manifeste « Châtiment »/).texte, / : 52 -> /);
  assert.match(ligne(g1, /Armure gravée/).texte, /\(IPG p\. 93\)\.$/);
  const g2 = manif({ inq: { protections: ['warded-armour'] } }, { zoneCibleId: 'zone-1' });
  assert.match(ligne(g2, /manifeste « Châtiment »/).texte, / : 52 -> /);
});

test('dés étiquetés (saisie-des) : Graviton et anéantissement du démon ont un libellé français', () => {
  const s = rencontre(['inq', 'sanguinaire']);
  const nemesis = sondeAction(s, { action: 'attaquerMelee', params: { id: 'inq', cibleId: 'sanguinaire', armeId: 'marteau-nemesis-une-main', modeDefense: 'aucune' } }, { d100: [45] });
  assert.equal(nemesis.champs[1].libelle, 'Sanguinaire — Démon frappé : résister à l’anéantissement (Discipline, IPG p. 78) (d100)');
  const g = rencontre(['inq', 'arbitrator'], { zones: ZONES2 });
  const graviton = sondeAction(g, { action: 'attaquerDistance', params: { id: 'inq', cibleId: 'arbitrator', armeId: 'fusil-graviton', modeDefense: 'aucune' } }, { d100: [45] });
  assert.equal(graviton.champs[1].libelle, 'Arbitre — Arme Graviton : résister à la chute (Endurance, IPG p. 83) (d100)');
});

// ---------------------------------------------------------------------------
// §4 — Dé d'armure des démons mineurs (Core p. 351-354 ; IPG p. 77-78, 82)
// ---------------------------------------------------------------------------

test('armureDes (Core p. 351-354) : 11 démons au trait Démon mineur, « 1d5 » ; partie fixe dans `armure`', () => {
  const avecDe = BESTIAIRE_CATALOGUE.filter(p => p.armureDes).map(p => p.id).sort();
  assert.deepEqual(avecDe, ['demonette', 'disque-de-tzeentch', 'gaazrek-weavemaster', 'horreur-bleue', 'horreur-de-soufre',
    'horreur-rose', 'le-faucheur', 'nurgling', 'portepeste', 'sanguinaire', 'valastra']);
  assert.ok(BESTIAIRE_CATALOGUE.filter(p => p.armureDes).every(p => p.armureDes === '1d5' && p.demon === true));
  assert.equal(BESTIAIRE_CATALOGUE.find(p => p.id === 'chaos-spawn').armureDes, undefined); // armure 2 fixe, sans le trait
  assert.equal(normaliserProfil({ nom: 'X', armureDes: '1D5' }).armureDes, '1d5');
  assert.equal('armureDes' in normaliserProfil({ nom: 'X' }), false);
  const invalide = normaliserProfil({ nom: 'X', armureDes: 'beaucoup', carac: { CC: 1, CT: 1, F: 1, E: 1, Ag: 1, Int: 1, Per: 1, FM: 1, Soc: 1 } });
  assert.ok(validerProfil(invalide).some(e => /armureDes/.test(e)));
  assert.equal(cible(rencontre(['inq', 'sanguinaire'], { armureDes: true }), 'sanguinaire').armureDes, '1d5');
});

test('armureDes : lancé à chaque attaque qui touche et ajouté à l’armure ; rien si l’attaque rate', () => {
  const s = rencontre(['inq', 'sanguinaire'], { zones: ZONES2, armureDes: true });
  const d = desScriptes({ d100: [45], lancer: [['1d5', 3]] });
  const avec = tir(s, 'bolter', 'sanguinaire', d);
  const sansDe = tir(rencontre(['inq', 'sanguinaire'], { zones: ZONES2 }), 'bolter', 'sanguinaire', desScriptes({ d100: [45] }));
  assert.deepEqual(d.motifs, ['attaque-tir', 'armure-demon']);
  const pen = trouverArmeCatalogue('bolter').traits.find(t => t.id === 'penetrating')?.valeur ?? 0; // Core p. 132
  assert.equal(cible(sansDe, 'sanguinaire').blessures - cible(avec, 'sanguinaire').blessures, Math.max(0, 2 + 3 - pen) - Math.max(0, 2 - pen));
  assert.match(ligne(avec, /Démon mineur : Sanguinaire lance 1d5 = 3/).texte, /armure 2 \+ 3 = 5 .*\(Core p\. 351-354\)\.$/);
  const rate = desScriptes({ d100: [94] });
  tir(s, 'bolter', 'sanguinaire', rate);
  assert.deepEqual(rate.motifs, ['attaque-tir']);
  const m = desScriptes({ d100: [45], lancer: [['1d5', 5]] });
  melee(rencontre(['inq', 'sanguinaire'], { armureDes: true }), SANS('marteau-daemoniaque-une-main'), 'sanguinaire', m);
  assert.deepEqual(m.motifs, ['attaque-melee', 'armure-demon']);
});

test('armes tueuses de démons (IPG p. 77-78) : pas de dé d’armure, partie fixe seule', () => {
  const s = () => rencontre(['inq', 'sanguinaire'], { armureDes: true });
  const d = desScriptes({ d100: [45] });
  const avec = melee(s(), 'marteau-daemoniaque-une-main', 'sanguinaire', d);
  assert.deepEqual(d.motifs, ['attaque-melee']);
  assert.match(ligne(avec, /pas de dé d’armure pour le démon Sanguinaire/).texte, /armure 2 sans 1d5 \(IPG p\. 77\)\.$/);
  const sans = melee(s(), SANS('marteau-daemoniaque-une-main'), 'sanguinaire', desScriptes({ d100: [45], lancer: [['1d5', 4]] }));
  assert.equal(cible(avec, 'sanguinaire').blessures, cible(sans, 'sanguinaire').blessures + 4);
  // Nemesis et Bâton de vrai nom aussi (p. 78)
  for (const arme of ['marteau-nemesis-une-main', 'baton-de-vrai-nom']) {
    const dd = desScriptes({ d100: [45, 20] });
    melee(s(), arme, 'sanguinaire', dd);
    assert.ok(!dd.motifs.includes('armure-demon'), arme);
  }
});

test('Psycannon (IPG p. 82) : ignore l’armure des traits démoniaques -> armure 0 contre un démon mineur', () => {
  const s = () => rencontre(['inq', 'portepeste'], { zones: ZONES2, armureDes: true });
  // Portepeste, « 1d5 + 3 » (Core p. 352) ; munitions ordinaires pour isoler l'effet du psybolt
  const d = desScriptes({ d100: [45] });
  const avec = tir(s(), 'psycannon', 'portepeste', d, { munitionOrdinaire: true });
  assert.deepEqual(d.motifs, ['attaque-tir']);
  assert.match(ligne(avec, /Psycannon : l’armure démoniaque/).texte, /-> 0 \(IPG p\. 82\)\.$/);
  const sans = tir(s(), SANS('psycannon'), 'portepeste', desScriptes({ d100: [45], lancer: [['1d5', 5]] }));
  // Pénétrant (5) : 3 + 5 = 8 -> 3 restants sans l'effet, 0 avec
  assert.equal(cible(avec, 'portepeste').blessures, cible(sans, 'portepeste').blessures + 3);
});

test('armureDes et balle perdue (Core p. 314) : le dé est celui de la victime réellement touchée', () => {
  const s = rencontre(['inq', 'sanguinaire', 'acolyte'], { zones: ZONES2, optionsRegles: { tirEnMelee: true }, armureDes: true });
  const placee = {
    ...s,
    participants: s.participants.map(p => (p.id === 'inq' ? p : { ...p, zoneId: 'zone-2', ...(p.id === 'acolyte' ? { camp: 'ennemi' } : {}) })),
    engages: [['acolyte', 'sanguinaire']]
  };
  const d = desScriptes({ d100: [60], lancer: [['1d5', 2]] });
  const r = tir(placee, 'bolter', 'acolyte', d);
  assert.ok(ligne(r, /Balle perdue/));
  assert.deepEqual(d.motifs, ['attaque-tir', 'armure-demon']);
  assert.ok(ligne(r, /Démon mineur : Sanguinaire lance 1d5 = 2/));
});

test('dés étiquetés (saisie-des) : le dé d’armure du démon mineur a un libellé français', () => {
  const s = rencontre(['inq', 'sanguinaire'], { zones: ZONES2, armureDes: true });
  const plan = sondeAction(s, { action: 'attaquerDistance', params: { id: 'inq', cibleId: 'sanguinaire', armeId: 'bolter', modeDefense: 'aucune' } }, { d100: [45] });
  assert.match(plan.champs[1].libelle, /^Sanguinaire — Armure de démon mineur \(1d5, Core p\. 351-354\)/);
});

// ---------------------------------------------------------------------------
// Corrections de la contre-vérification : riposte critique, copies anciennes, bouclier détruit, armes de force
// ---------------------------------------------------------------------------

/** Le Sanguinaire attaque l'Inquisitrice, qui défend sur un double réussi : riposte critique (Core p. 213). */
function riposte(armeInq, lancer, d100 = []) {
  const s = rencontre(['inq', 'sanguinaire'], { acteur: 'sanguinaire', armureDes: true, patch: { inq: { chargeWarp: 3, armes: [armeInq] } } });
  const d = desScriptes({ d100: [30, 11, ...d100], lancer });
  const params = { id: 'sanguinaire', cibleId: 'inq', armeId: participant(s, 'sanguinaire').armes[0], modeDefense: 'opposition' };
  return { r: attaquerMelee(s, params, d), d, s, params };
}

test('riposte critique (Core p. 213) : le Nemesis y garde sa Charge Warp doublée et l’anéantissement (IPG p. 78)', () => {
  const crit = [['1d10', 3], ['1d10', 5]];
  const avec = riposte('marteau-nemesis-une-main', crit, [90]);
  assert.ok(ligne(avec.r, /riposte par un coup critique/));
  assert.ok(ligne(avec.r, /Arme de force .* \+6 dégâts \(Charge Warp 3 x2 contre un démon\)/));
  assert.equal(cible(avec.r, 'sanguinaire').etat, 'mort'); // Discipline ratée
  assert.deepEqual(avec.d.restants(), { d100: 0, lancer: 0 });
  // sans ses effets, la même riposte lance le dé d'armure du démon et n'anéantit rien
  const sans = riposte(SANS('marteau-nemesis-une-main'), [['1d5', 1], ...crit]);
  assert.equal(cible(sans.r, 'sanguinaire').blessures, cible(avec.r, 'sanguinaire').blessures - 6); // Pénétrant absorbe l'armure 2 + 1
  assert.notEqual(cible(sans.r, 'sanguinaire').etat, 'mort');
});

test('riposte critique : le dé d’armure du démon touché compte et la sonde le demande (Core p. 351)', () => {
  const crit = [['1d10', 3], ['1d10', 5]];
  const bas = riposte('lame-teleportee', [['1d5', 1], ...crit]), haut = riposte('lame-teleportee', [['1d5', 3], ...crit]);
  assert.equal(cible(bas.r, 'sanguinaire').blessures, cible(haut.r, 'sanguinaire').blessures + 2);
  const plan = sondeAction(bas.s, { action: 'attaquerMelee', params: bas.params }, { d100: [30, 11] });
  assert.ok(plan.champs.some(c => /Sanguinaire — Armure de démon mineur \(1d5/.test(c.libelle)), plan.champs.map(c => c.libelle).join(' | '));
});

test('copies du catalogue d’avant ces champs : complétées à la lecture, sans réécrire la réserve ; la clé du MJ l’emporte', () => {
  const nue = ({ effets: _e, famille: _f, ...a }) => a, profilNu = ({ demon: _d, armureDes: _a, ...p }) => p;
  const ancienne = {
    ...RESERVE,
    armes: { ...RESERVE.armes, bolter: nue(RESERVE.armes.bolter), psycannon: nue(RESERVE.armes.psycannon),
      'baton-null': { ...RESERVE.armes['baton-null'], effets: [] }, 'fusil-hell': { ...nue(RESERVE.armes['fusil-hell']), nom: 'Fusil de Vex' } },
    profils: RESERVE.profils.map(p => (p.id === 'sanguinaire' ? profilNu(p) : p.id === 'portepeste' ? normaliserProfil({ ...p, demon: false, armureDes: '' }) : p))
  };
  const avant = structuredClone(ancienne);
  const lue = completerReserve(ancienne);
  assert.deepEqual(ancienne, avant); // rien n'est réécrit
  assert.equal(lue.armes.bolter.famille, 'bolter');
  assert.deepEqual(lue.armes.psycannon.effets, trouverArmeCatalogue('psycannon').effets);
  assert.deepEqual(lue.armes['baton-null'].effets, []); // choix du MJ
  assert.equal(lue.armes['fusil-hell'].effets, undefined); // renommée : création du MJ
  const profil = id => lue.profils.find(p => p.id === id);
  assert.equal(profil('sanguinaire').demon, true);
  assert.equal(profil('sanguinaire').armureDes, '1d5');
  assert.equal(profil('portepeste').demon, false);
  assert.equal(profil('portepeste').armureDes, '');
  assert.equal(profil('inq'), ancienne.profils.find(p => p.id === 'inq'));
  // en jeu : le psybolt est accepté par le bolter ancien une fois la réserve lue ainsi
  const s = composerRencontre(lue, ['inq', 'sanguinaire'], {});
  assert.equal(verifierMunition(s.armes.bolter, 'munitions-psybolt').ok, true);
  assert.equal(participant(s, 'sanguinaire').armureDes, '1d5');
});

test('bouclier détruit (valeur 0, Core p. 142) : il ne protège plus contre le Warp (IPG p. 92-93)', () => {
  const malus = bouclier => ligne(attaquerMelee(
    rencontre(['inq', 'sanguinaire'], { acteur: 'sanguinaire', patch: { inq: { bouclier, protections: ['praesidium-protectiva'] } } }),
    { id: 'sanguinaire', cibleId: 'inq', armeId: participant(rencontre(['sanguinaire'], { acteur: 'sanguinaire' }), 'sanguinaire').armes[0], modeDefense: 'aucune' },
    desScriptes({ d100: [45] })
  ), /Praesidium Protectiva.*-20 au test/);
  assert.ok(malus({ id: 'praesidium-protectiva', nom: 'Praesidium', rating: 6 }));
  assert.equal(malus({ id: 'praesidium-protectiva', nom: 'Praesidium', rating: 0 }), undefined);
});

test('Épée et bâton de force du livre de base (Core p. 128) : + Charge Warp pour un psyker, doublée contre un démon', () => {
  let res = RESERVE;
  for (const id of ['epee-de-force', 'baton-de-force']) {
    const a = trouverArmeCatalogue(id), { effets: _e, ...sans } = a;
    res = ajouterArme(ajouterArme(res, a), { ...sans, id: SANS(id) });
  }
  for (const id of ['epee-de-force', 'baton-de-force']) {
    for (const [victime, bonus] of [['sanguinaire', 6], ['arbitrator', 3]]) {
      const coup = armeId => {
        let s = composerRencontre({ ...res, profils: res.profils.map(p => (p.id === 'inq' ? { ...p, armes: [id, SANS(id)] } : p)) }, ['inq', victime], {});
        s = { ...s, round: 1, ordre: ['inq'], indexTour: 0, participants: s.participants.map(p => ({ ...p, ...(p.id === 'inq' ? { chargeWarp: 3 } : { armure: 0, armureDes: undefined, armureParLocalisation: undefined }) })) };
        return cible(melee(s, armeId, victime, desScriptes({ d100: [45] })), victime).blessures;
      };
      assert.equal(coup(id) - coup(SANS(id)), bonus, `${id} contre ${victime}`);
    }
  }
});
