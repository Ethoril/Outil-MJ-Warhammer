// Lot I30a : sous-vue Psychique (imperium/ui-psychique.js) et correctif préalable de
// `abjurerSorcier` (rencontre.js) : le DR d'une abjuration faite hors du tour de l'acteur
// courant doit être rangé dans la rencontre (abjurationsEnCours) pour que le formulaire de
// manifestation le relise et le passe à manifesterPouvoir(..., { abjurations }) (Core p. 163).
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { sondeAction } from '../../../imperium/saisie-des.js';
import {
  composerRencontre, commencerRound, participant, abjurerSorcier, purgerWarp, definirOptionsRegles
} from '../../../imperium/rencontre.js';
import { reserveDeDepart } from '../../../imperium/donnees-depart.js';
import { ajouterProfil } from '../../../imperium/profils.js';
import { POUVOIRS_CATALOGUE } from '../../../imperium/donnees/catalogue.js';
import { seuilWarpDe } from '../../../imperium/psychique.js';
import { REQUETES_ZONES, rendrePanneauPsychique, rendreRelanceScroll, trouverPouvoir } from '../../../imperium/ui-psychique.js';

/** Fournisseur de dés scriptés : un appel par dé ; dé manquant -> RangeError. */
function desScriptes({ d100 = [], lancer = [] } = {}) {
  const jets = [...d100], valeurs = [...lancer];
  return {
    d100() { const e = jets.shift(); if (e === undefined) throw new RangeError('d100 non scripté demandé'); return e; },
    lancer(expression) {
      if (/^[+-]?\d+$/.test(String(expression).trim())) return Number(expression);
      const e = valeurs.shift(); if (!e) throw new RangeError(`lancer non scripté demandé (${expression})`);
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

const CARAC_BASE = { CC: 40, CT: 50, F: 30, E: 40, Ag: 60, Int: 40, Per: 60, FM: 51, Soc: 40 };

function profilBase(id, extra = {}) {
  return {
    id, nom: id, kind: 'PNJ', role: 'troupe', camp: 'ennemi',
    taille: 'moyenne', vitesse: 'normale',
    carac: { ...CARAC_BASE }, competences: {},
    armure: 0, armes: [], resolution: 3, destinMax: 3,
    source: 'profil de test I30a', ...extra
  };
}

/** Rencontre à deux psykers : c'est le tour de psy, psy2 abjure hors du tour (Core p. 163). */
function rencontreDeuxPsykers() {
  let reserve = reserveDeDepart();
  reserve = ajouterProfil(reserve, profilBase('psy', {
    kind: 'PJ', camp: 'pj',
    competences: { 'Maîtrise psychique': 50 },
    psyker: { assermente: true, seuilWarpBonus: 0 }
  }));
  reserve = ajouterProfil(reserve, profilBase('psy2', {
    kind: 'PNJ', camp: 'ennemi', carac: { ...CARAC_BASE, Ag: 30 },
    competences: { 'Maîtrise psychique': 45 },
    psyker: { assermente: true, seuilWarpBonus: 0 }
  }));
  let s = composerRencontre(reserve, ['psy', 'psy2']);
  s = commencerRound(s);
  assert.equal(s.ordre[0], 'psy'); // Ag 60 avant Ag 30 : c'est le tour du manifestant
  return s;
}

test('abjurerSorcier range son DR dans abjurationsEnCours pour le formulaire de manifestation (I30a, Core p. 163)', () => {
  const s = rencontreDeuxPsykers();
  // psy2 abjure pendant le tour de psy : jet 20, seuil 45 -> DR +2 (p. 163)
  const r = pur(s, st => abjurerSorcier(st, { id: 'psy2' }, desScriptes({ d100: [20] })));
  assert.equal(r.enAttente, null);
  // le résultat est rangé : le formulaire de manifestation relit ces DR (abjurations)
  assert.ok(Array.isArray(r.abjurationsEnCours), 'abjurationsEnCours doit être une liste');
  assert.equal(r.abjurationsEnCours.length, 1);
  assert.equal(r.abjurationsEnCours[0].id, 'psy2');
  assert.equal(r.abjurationsEnCours[0].dr, 2);
  // une seconde abjuration s'ajoute à la liste (pénalité cumulée appliquée par le moteur, p. 163)
  const r2 = pur(r, st => abjurerSorcier(st, { id: 'psy2' }, desScriptes({ d100: [10] })));
  assert.equal(r2.abjurationsEnCours.length, 2);
  assert.equal(r2.abjurationsEnCours[1].dr, 3); // jet 10, seuil 45 -> DR +3 (comme le moteur)
  // la table des requêtes de la sous-vue existe (contrat POINT-8)
  assert.equal(typeof REQUETES_ZONES, 'object');
});

// ---------------------------------------------------------------------------
// Helpers pour la sous-vue : rencontre avec psykers, familier psyber, deux zones
// ---------------------------------------------------------------------------

const ZONES2 = [{ id: 'zone-1', nom: 'Zone 1', traits: [] }, { id: 'zone-2', nom: 'Zone 2', traits: [] }];

function profilPsy(id, camp, extra = {}) {
  return profilBase(id, {
    kind: camp === 'pj' ? 'PJ' : 'PNJ', camp,
    competences: { 'Maîtrise psychique': 50, 'Discipline (Psychique)': 50, 'Discipline (Sang-froid)': 40 },
    psyker: { assermente: true, seuilWarpBonus: 0 },
    suivi: { corruption: 3, blessures: 0, critiques: [], destin: 3, destinBrule: 0, etats: [] },
    ...extra
  });
}

/** Rencontre : psy (PJ, tour 1), psy2 (ennemi), fam (Psyber-Familier) — tous en zone-1. */
function rencontreBase() {
  let reserve = reserveDeDepart();
  reserve = ajouterProfil(reserve, profilPsy('psy', 'pj', { carac: { ...CARAC_BASE, Ag: 60 } }));
  reserve = ajouterProfil(reserve, profilPsy('psy2', 'ennemi', { carac: { ...CARAC_BASE, Ag: 30 } }));
  reserve = ajouterProfil(reserve, profilBase('fam', {
    kind: 'PNJ', camp: 'pj', carac: { ...CARAC_BASE, Ag: 20, FM: 20 }
  }));
  let s = composerRencontre(reserve, ['psy', 'psy2', 'fam'], { zones: ZONES2 });
  s = commencerRound(s);
  assert.equal(s.ordre[0], 'psy');
  // familier Psyber (p. 107-108) : champ lu tel quel sur le participant
  s = { ...s, participants: s.participants.map(p => p.id === 'fam' ? { ...p, categorieFamilier: 'psyber-familier' } : p) };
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
// REQUETES_ZONES : chaque requête produite est sondée par sondeAction (champs non vides, français)
// ---------------------------------------------------------------------------

test('REQUETES_ZONES « manifester » : pouvoir du catalogue, Pousser, abjurations relues (p. 161-163)', () => {
  const s = rencontreBase();
  // psy2 abjure hors du tour -> DR rangé ; le formulaire de manifestation le relit (p. 163)
  const sAbj = pur(s, st => abjurerSorcier(st, { id: 'psy2' }, desScriptes({ d100: [20] })));
  assert.deepEqual(sAbj.abjurationsEnCours.map(a => a.dr), [3]); // jet 20, seuil 50 -> DR +3
  const dataset = { id: 'psy', pouvoir: POUVOIRS_CATALOGUE[0].id, pousser: '0', abjurations: '', antipsy: '', bonusdr: '0', avantages: '0', desavantages: '0' };
  const { requete, plan } = sonder(sAbj, 'manifester', dataset);
  assert.equal(requete.action, 'manifesterPouvoir');
  assert.equal(requete.params.id, 'psy');
  assert.equal(requete.params.pouvoir, POUVOIRS_CATALOGUE[0], 'l’objet pouvoir du catalogue est transmis tel quel');
  assert.deepEqual(requete.params.abjurations, [3], 'DR de l’abjuration rangée relus depuis la rencontre (p. 163)');
  assert.equal(requete.params.pousser, false);
  assert.ok(plan.champs.some(c => c.cle.startsWith('manifestation')), 'champ de manifestation sondé');
  // Pousser coché : la Poussée Warp (1d10) apparaît en aval (p. 162)
  const { plan: planPoussee } = sonder(s, 'manifester', { ...dataset, pousser: '1', abjurations: '2' });
  assert.deepEqual(planPoussee.champs.length >= 1, true);
  // anti-psychique transmis tel quel (IPG p. 78)
  const rAnti = REQUETES_ZONES['manifester']({ ...dataset, antipsy: 'null-zone,relais-cite' }, s);
  assert.deepEqual(rAnti.params.antiPsy, { nullWeaponDansZoneCible: true, relaisWarp: 'cite-ruche' });
});

test('REQUETES_ZONES « purgation », « abjuration », « psyk-out », « null-rod », « warp-buffer », « invocation » sondées (p. 163, 95, 91, 79, 108, IGG p. 82)', () => {
  let s = rencontreBase();
  s = pur(s, st => definirOptionsRegles(st, { possessionDemoniaque: true })); // IGG p. 82
  sonder(s, 'purgation', { id: 'psy', horscombat: '0', scroll: '0', aide: '0', subtle: '0', relancesur: 'phenomenes' });
  sonder(s, 'purgation', { id: 'psy', horscombat: '1', scroll: '0', aide: '0', subtle: '0', relancesur: 'phenomenes' });
  const rAbj = sonder(s, 'abjuration', { id: 'psy2', abhor: '0', boon: '0', avantages: '0', desavantages: '0' });
  assert.equal(rAbj.requete.action, 'abjurerSorcier');
  assert.equal(rAbj.requete.params.id, 'psy2', 'abjuration hors du tour de l’acteur courant (p. 163)');
  const rOut = sonder(s, 'psyk-out', { zoneid: 'zone-1' });
  assert.equal(rOut.requete.action, 'psykOutGrenade');
  assert.ok(rOut.plan.champs.length >= 2, 'un champ par psyker de la zone (p. 91)');
  const rRod = sonder(s, 'null-rod', { cibleid: 'psy', premiere: '1' });
  assert.equal(rRod.requete.action, 'nullRodSurPsyker');
  assert.equal(rRod.requete.params.premiereFoisDuJour, true);
  const rBuf = sonder(s, 'warp-buffer', { maitreid: 'psy', familierid: 'fam' });
  assert.equal(rBuf.requete.action, 'warpBuffer');
  assert.deepEqual([rBuf.requete.params.maitreId, rBuf.requete.params.familierId], ['psy', 'fam']);
  const rInv = sonder(s, 'invocation', { id: 'psy', drajoute: '' });
  assert.equal(rInv.requete.action, 'resoudreInvocationDemon');
  assert.equal(rInv.requete.params.drAjoute, null, 'DR vide = test de Discipline (Sang-froid), p. 82');
});

// ---------------------------------------------------------------------------
// relance-scroll (Rouleau consacré, IPG p. 95) : bloc .relance-scroll « Relancer » / « Garder »
// ---------------------------------------------------------------------------

/** État avec une attente relance-scroll : Purgation réussie + Rouleau consacré (p. 95). */
function rencontreAttenteScroll() {
  let s = rencontreBase();
  s = { ...s, participants: s.participants.map(p => p.id === 'psy' ? { ...p, chargeWarp: 6 } : p) };
  // test de Purgation réussi (jet 20, seuil 50) puis jet de Phénomènes (50) : attente de relance (p. 95)
  return pur(s, st => purgerWarp(st, { id: 'psy', consecratedScroll: true }, desScriptes({ d100: [20, 50] })));
}

test('REQUETES_ZONES « relance-scroll » : Relancer sonde le jet relancé, Garder garde le premier (IPG p. 95)', () => {
  const s = rencontreAttenteScroll();
  assert.equal(s.enAttente?.type, 'relance-scroll');
  const relancer = sonder(s, 'relance-scroll', { id: 'psy', relancer: 'true' });
  assert.equal(relancer.requete.action, 'relancerScroll');
  assert.deepEqual(relancer.requete.params, { id: 'psy', relancer: true });
  assert.ok(relancer.plan.champs.length >= 1, 'le jet relancé est sondé (1d100)');
  const garder = sondeAction(s, REQUETES_ZONES['relance-scroll']({ id: 'psy', relancer: 'false' }, s));
  assert.equal(garder.erreur, undefined);
  assert.deepEqual(REQUETES_ZONES['relance-scroll']({ id: 'psy', relancer: 'false' }, s).params.relancer, false);
  // rendu du bloc .relance-scroll
  const html = rendreRelanceScroll(s);
  assert.match(html, /class="relance-scroll"/);
  assert.match(html, />Relancer</);
  assert.match(html, />Garder</);
  assert.match(html, /data-zone-des="relance-scroll" data-id="psy" data-relancer="true"/);
  assert.match(html, /data-zone-des="relance-scroll" data-id="psy" data-relancer="false"/);
  assert.match(html, /1d100 = 50/);
  assert.equal(rendreRelanceScroll(rencontreBase()), '', 'rien à rendre sans attente relance-scroll');
});

// ---------------------------------------------------------------------------
// Rendu du panneau psychique : chaîne HTML pure, zones vides, jauge, 91 pouvoirs
// ---------------------------------------------------------------------------

test('rendrePanneauPsychique : chaîne HTML, jauge Charge Warp / Seuil, alerte si dépassement (p. 163, 166)', () => {
  let s = rencontreBase();
  s = { ...s, participants: s.participants.map(p => p.id === 'psy' ? { ...p, chargeWarp: 3 } : p) };
  const html = rendrePanneauPsychique(s);
  assert.equal(typeof html, 'string');
  assert.match(html, /Charge Warp : <strong>3 \/ Seuil 10<\/strong>/, 'RV3 : seuil = double du bonus de FM 5, assermenté (p. 115, rappel p. 162)');
  assert.doesNotMatch(html, /Dépassement du Seuil/);
  // dépassement : alerte affichée (p. 166)
  // RV3 : Seuil 10 = double du BFM 5 (assermenté, p. 115) -> charge 11 pour le dépassement
  s = { ...s, participants: s.participants.map(p => p.id === 'psy' ? { ...p, chargeWarp: 11 } : p) };
  const htmlAlerte = rendrePanneauPsychique(s);
  assert.match(htmlAlerte, /Charge Warp : <strong>11 \/ Seuil 10<\/strong>/);
  assert.match(htmlAlerte, /Dépassement du Seuil/);
  assert.equal(seuilWarpDe(participant(s, 'psy')), 10, 'RV3 : seuil lu par le moteur = 10, assermenté (p. 115, psychique.js)');
});

test('rendrePanneauPsychique : 91 pouvoirs proposés, case Pousser, abjurations adverses, zones vides data-zone-des (p. 161-163)', () => {
  const s = rencontreBase();
  const sAbj = pur(s, st => abjurerSorcier(st, { id: 'psy2' }, desScriptes({ d100: [20] })));
  const html = rendrePanneauPsychique(sAbj);
  // sélecteur des 91 pouvoirs du catalogue (Core + Inquisition)
  const options = html.match(/<select id="psy-pouvoir">[\s\S]*?<\/select>/)[0].match(/<option /g);
  assert.equal(options.length, POUVOIRS_CATALOGUE.length);
  assert.equal(POUVOIRS_CATALOGUE.length, 91);
  assert.match(html, /id="psy-pousser"/);
  assert.match(html, /Pousser/);
  // abjuration adverse listée (DR rangé par abjurerSorcier, p. 163)
  assert.match(html, /Abjurations adverses en cours/);
  assert.match(html, /psy2 DR \+3/);
  assert.match(html, /data-zone-des="manifester" data-id="psy" data-pouvoir="[^"]+" data-pousser="0" data-abjurations="3"/);
  // zones de dés VIDES (app.js les remplira par sondeAction : cases vides + bouton « Lancer »)
  for (const type of ['manifester', 'purgation', 'abjuration', 'psyk-out', 'null-rod', 'warp-buffer', 'invocation']) {
    const m = html.match(new RegExp(`<span class="saisie-des" id="des-[^"]+" data-zone-des="${type}"[^>]*></span>`));
    assert.ok(m, `zone vide data-zone-des="${type}"`);
    assert.ok(!m[0].includes('<input'), `la zone ${type} ne contient aucune case de dé avant sondage`);
  }
  // boutons d'action (dice box + « Lancer » gérés par app.js, comme le reste de l'interface)
  assert.match(html, /<button type="button" id="manifester" class="principal">Manifester le pouvoir<\/button>/);
  assert.match(html, /<button type="button" id="purgation" class="principal">Purger la Charge Warp<\/button>/);
  assert.match(html, /<button type="button" id="abjurer" class="principal">Abjurer le sorcier<\/button>/);
  // abjuration hors du tour : psy2 proposé comme abjurateur (p. 163)
  assert.match(html, /<select id="abj-psyker"><option value="psy">psy<\/option><option value="psy2">psy2<\/option>/);
});

test('rendrePanneauPsychique : pouvoirs soutenus avec « Cesser le soutien », Psyk-out / Null / Tampon Warp / Invocation / Daemonhost', () => {
  let s = rencontreBase();
  const smite = trouverPouvoir('eclair-de-force') ?? POUVOIRS_CATALOGUE[0];
  s = {
    ...s,
    participants: s.participants.map(p => p.id === 'psy'
      ? { ...p, chargeWarp: 4, pouvoirsSoutenus: [{ id: smite.id, nom: smite.nom, warpRating: smite.warpRating }] }
      : p)
  };
  const html = rendrePanneauPsychique(s);
  assert.match(html, /plancher des pouvoirs soutenus : 2/); // WR 2 de l'éclair de force (p. 162)
  assert.match(html, new RegExp(`data-action="cesser-pouvoir-soutenu" data-pouvoir-id="${smite.id}"`));
  assert.match(html, />Cesser le soutien</);
  assert.match(html, /Grenade Psyk-out \(IPG p\. 91\)/);
  assert.match(html, /data-zone-des="psyk-out" data-zoneid="zone-1"/);
  assert.match(html, /Bâton de Null \(IPG p\. 79\)/);
  assert.match(html, /data-zone-des="null-rod" data-cibleid="psy" data-premiere="0"/);
  assert.match(html, /Tampon Warp du Psyber-Familier \(IPG p\. 108\)/);
  assert.match(html, /<select id="buffer-familier"><option value="fam">fam<\/option>/);
  assert.match(html, /Invocation de démon \(IGG p\. 82\)/);
  assert.match(html, /Attaque de Daemonhost \(IGG p\. 172\) — sans dé/);
  assert.match(html, /data-action="opposer-attaque-daemonhost"/);
  assert.match(html, /Regard impie/);
  assert.match(html, /Poigne du Warp/);
});

test('ui-psychique.js : module pur sans DOM, rendu en chaîne, imports dans imperium/ uniquement', () => {
  const source = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '../../../imperium/ui-psychique.js'), 'utf8');
  assert.ok(!/\bdocument\./.test(source) && !/\bwindow\./.test(source), 'aucun accès DOM');
  const imports = [...source.matchAll(/(?:import|export)\s[^'"]*?from\s*['"]([^'"]+)['"]/g)].map(m => m[1]);
  for (const spec of imports) assert.ok(spec.startsWith('./'), `import interne à imperium/ : ${spec}`);
  assert.ok(imports.some(s => s === './donnees/catalogue.js') && imports.some(s => s === './rencontre.js'));
  // le rendu ne recode aucune règle : aucun calcul de seuil/dégâts ici (délégation au moteur)
  assert.ok(!/chargeWarp\s*[+\-*/]=/.test(source.replace(/Number\(p\?\.chargeWarp/g, '')), 'aucune mutation de Charge Warp');
  assert.equal(typeof rendrePanneauPsychique(rencontreBase()), 'string');
  assert.equal(typeof rendreRelanceScroll(rencontreBase()), 'string');
});

test('manifester : seules les abjurations du round en cours sont transmises (Core p. 163)', () => {
  const rencontre = { round: 2, abjurationsEnCours: [{ id: 'psy2', dr: 3, reussi: true, round: 1 }, { id: 'psy2', dr: 1, reussi: true, round: 2 }] };
  const requete = REQUETES_ZONES.manifester({ id: 'psy', pouvoir: 'smite' }, rencontre);
  assert.deepEqual(requete.params.abjurations, [1], 'l’abjuration du round 1 ne pèse plus au round 2');
});
