// Lot I31a : sous-vue « Corruption et possession » (imperium/ui-corruption.js) — contrat POINT-8 :
// fonctions rendre…(etat, ui) en chaîne HTML, zones vides data-zone-des sondées par sondeAction via
// REQUETES_ZONES, options de règles éteintes par défaut (OPTIONS_INQUISITION_DEFAUT, modifiables par
// definirOptionsRegles), aucune règle recodée (tout passe par rencontre.js / corruption.js).
// Pages : Core p. 220-225, PL p. 125-131, IPG p. 65-67, 80, 130, IGG p. 50, 78-83.
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { sondeAction } from '../../../imperium/saisie-des.js';
import {
  composerRencontre, commencerRound, participant, definirOptionsRegles
} from '../../../imperium/rencontre.js';
import { reserveDeDepart } from '../../../imperium/donnees-depart.js';
import { ajouterProfil } from '../../../imperium/profils.js';
import {
  EXPOSITIONS_CORRUPTION, seuilCorruptionDe, OPTIONS_INQUISITION_DEFAUT,
  TABLE_MUTATIONS, TABLE_MALIGNITES, TABLE_PERILS_TECHNOLOGIE, TABLE_MARQUES_CHAOS, SEUILS_LIEN_DEMON
} from '../../../imperium/corruption.js';
import { REQUETES_ZONES, rendrePanneauCorruption } from '../../../imperium/ui-corruption.js';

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
    source: 'profil de test I31a', ...extra
  };
}

/** Rencontre : pj1 (PJ, tour 1, Ag 60) et cible (ennemi) — options par défaut (toutes éteintes). */
function rencontreBase(optionsRegles) {
  let reserve = reserveDeDepart();
  reserve = ajouterProfil(reserve, profilBase('pj1', {
    kind: 'PJ', camp: 'pj',
    competences: { 'Discipline': 40, 'Discipline (Sang-froid)': 40, 'Tech': 40 },
    suivi: { corruption: 3, blessures: 0, critiques: [], destin: 3, destinBrule: 0, etats: [] }
  }));
  reserve = ajouterProfil(reserve, profilBase('cible', {
    camp: 'ennemi', carac: { ...CARAC_BASE, Ag: 30 },
    competences: { 'Discipline': 40, 'Discipline (Sang-froid)': 40, 'Tech': 40 },
    suivi: { corruption: 0, blessures: 0, critiques: [], destin: 3, destinBrule: 0, etats: [] }
  }));
  let s = composerRencontre(reserve, ['pj1', 'cible'], optionsRegles ? { optionsRegles } : undefined);
  s = commencerRound(s);
  assert.equal(s.ordre[0], 'pj1'); // Ag 60 avant Ag 30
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

/** Sonde une requête produite par REQUETES_ZONES : pas d'erreur, libellés français non vides. */
function sonder(s, type, dataset, { auMoinsUn = true } = {}) {
  const requete = REQUETES_ZONES[type](dataset, s);
  assert.ok(requete && typeof requete.action === 'string', `requête produite pour la zone ${type}`);
  const plan = sondeAction(s, requete);
  assert.equal(plan.erreur, undefined, `sondeAction sans erreur pour ${type} : ${plan.erreur}`);
  if (auMoinsUn) assert.ok(plan.champs.length >= 1, `au moins un champ de dé sondé pour ${type}`);
  exigeLibelles(plan.champs);
  return { requete, plan };
}
// ---------------------------------------------------------------------------
// REQUETES_ZONES : chaque requête produite est sondée par sondeAction (contrat POINT-8)
// ---------------------------------------------------------------------------

test('REQUETES_ZONES « exposition » : gravité 1/2/4 (p. 221), origine ordinaire/technologique, réduction Tech-Adept (PL p. 126-127)', () => {
  const s = rencontreBase();
  const { requete, plan } = sonder(s, 'exposition', {
    id: 'pj1', niveau: 'majeure', origine: 'technologique', nbaugmetiques: '3', bonusdr: '1',
    avantages: '1', desavantages: '0', inspireddefiance: '1'
  });
  assert.equal(requete.action, 'exposerCorruption');
  assert.deepEqual(
    { niveau: requete.params.niveau, origine: requete.params.origine, nb: requete.params.nbAugmetiques, insp: requete.params.inspiredDefiance },
    { niveau: 'majeure', origine: 'technologique', nb: 3, insp: true }
  );
  assert.equal(EXPOSITIONS_CORRUPTION[requete.params.niveau], 4, 'valeur lue dans le moteur (p. 221)');
  assert.ok(plan.champs.length >= 1, 'test de résistance sondé (p. 221)');
  // origine ordinaire par défaut
  const r2 = REQUETES_ZONES['exposition']({ id: 'pj1', niveau: 'mineure' }, s);
  assert.equal(r2.params.origine, 'ordinaire');
  assert.equal(r2.params.bonusDR, 0);
});

test('REQUETES_ZONES « test-seuil » : options talents (p. 220, 224 ; le choix « Forger son âme » se fait APRÈS le tirage)', () => {
  const s = rencontreBase();
  const { requete } = sonder(s, 'test-seuil', {
    id: 'pj1', origine: 'technologique', competence: 'Tech',
    taintedvessel: '1', mutationssubtiles: '1', marqueschaos: '1', avantages: '0', desavantages: '2'
  });
  assert.equal(requete.action, 'testerSeuilCorruption');
  // RV3 : p. 220, le choix « Forger son âme » (brûler 1 Destin) se fait APRÈS le tirage, via le bloc
  // .forger-ame (rendreForgerAme) — plus de case cochée avant le jet, donc plus de param forgerAme
  assert.equal('forgerAme' in requete.params, false, 'plus de case « Forger son âme » avant le jet (p. 220)');
  assert.equal(requete.params.origine, 'technologique');
  assert.equal(requete.params.competence, 'Tech');
  assert.equal(requete.params.taintedVessel, true); // IPG p. 67
  assert.equal(requete.params.utiliserMutationsSubtiles, true); // IPG p. 66
  assert.equal(requete.params.utiliserMarquesChaos, true); // option IGG p. 50
  assert.deepEqual(requete.params.desavantages, ['manuel', 'manuel']);
  const r2 = REQUETES_ZONES['test-seuil']({ id: 'pj1' }, s);
  assert.equal('forgerAme' in r2.params, false); // RV3 : idem, p. 220
});

test('REQUETES_ZONES « rite-binaire », « connexion-noosphere », « duel-noosphere » (PL p. 125, 131)', () => {
  const s = rencontreBase();
  const rite = sonder(s, 'rite-binaire', { id: 'pj1', competence: 'Tech', difficulte: 'difficile', origineobjet: 'xenos', avantages: '0', desavantages: '0' });
  assert.equal(rite.requete.action, 'executerRiteBinaire');
  assert.equal(rite.requete.params.origineObjet, 'xenos', 'deux 1d100 au fumble (PL p. 125)');
  assert.equal(rite.requete.params.difficulte, 'difficile');
  const rNoos = sonder(s, 'connexion-noosphere', { id: 'pj1', avantages: '0', desavantages: '0' }, { auMoinsUn: false });
  assert.equal(rNoos.requete.action, 'connecterNoosphere');
  // sans data-tether (PL p. 97) : aucun dé, aucune erreur (règle dure lue par le moteur, PL p. 131)
  assert.equal(rNoos.plan.champs.length, 0);
  // PL p. 131 : duel entre connectés ; sans connexion, aucun dé (refus du moteur)
  const sans = sondeAction(s, REQUETES_ZONES['duel-noosphere']({ ida: 'pj1', idb: 'cible' }, s));
  assert.match(sans.erreur ?? '', /pas connectés à la noosphère/);
  assert.equal(sans.champs.length, 0);
  const connectes = { ...s, participants: s.participants.map(p => ({ ...p, connecteNoosphere: true })) };
  const duel = sonder(connectes, 'duel-noosphere', { ida: 'pj1', idb: 'cible', avantagesa: '1', desavantagesa: '0', avantagesb: '0', desavantagesb: '1' });
  assert.equal(duel.requete.action, 'duelNoospherique');
  assert.deepEqual([duel.requete.params.idA, duel.requete.params.idB], ['pj1', 'cible']);
  assert.deepEqual(duel.requete.params.avantagesA, ['manuel']);
  assert.deepEqual(duel.requete.params.desavantagesB, ['manuel']);
  assert.ok(duel.plan.champs.length >= 2, 'un champ par côté du test opposé (PL p. 131)');
});

test('REQUETES_ZONES possession (IGG p. 79-83) : initier / résister / déchaîner / exorciser', () => {
  const s = rencontreBase({ possessionDemoniaque: true });
  const init = sonder(s, 'initier-possession', { id: 'cible', demon: 'Démon de Slaanesh', bruledestin: '1' }, { auMoinsUn: false });
  assert.equal(init.requete.action, 'initierPossession');
  assert.deepEqual(init.requete.params, { id: 'cible', demon: 'Démon de Slaanesh', bruleDestin: true });
  const rVide = REQUETES_ZONES['initier-possession']({ id: 'cible', demon: '', bruledestin: '0' }, s);
  assert.equal(rVide.params.demon, null, 'démon vide = null');
  assert.equal(rVide.params.bruleDestin, false);
  // résister / déchaîner : option active + possédé -> dés sondés
  let sp = { ...s, participants: s.participants.map(p => p.id === 'cible' ? { ...p, corruption: 7, possession: { actif: true, palier: 'marionnette', demonId: 'd1' } } : p) };
  const res = sonder(sp, 'resister-possession', { id: 'cible', avantages: '0', desavantages: '0' });
  assert.equal(res.requete.action, 'resisterPossession');
  const dech = sonder(sp, 'dechainement-demon', { id: 'cible', choix: 'soin', avantages: '0', desavantages: '0' });
  assert.equal(dech.requete.action, 'dechainerDemon');
  assert.equal(dech.requete.params.choix, 'soin');
  assert.ok(dech.plan.champs.length >= 1, 'test du palier + 1d5 sondés (p. 81-82)');
  // choix inconnu -> repli 'bonus-competence' (p. 81)
  assert.equal(REQUETES_ZONES['dechainement-demon']({ id: 'cible', choix: 'xxx' }, s).params.choix, 'bonus-competence');
  // exorcisme : DR vide = test lancé (p. 82)
  const exo = sonder(sp, 'exorcisme', { id: 'cible', progression: '5', drajoute: '', competence: '' });
  assert.equal(exo.requete.action, 'exorciserDemon');
  assert.equal(exo.requete.params.drAjoute, null, 'DR vide = test lancé (IGG p. 82)');
  assert.equal(exo.requete.params.progression, 5);
  const exo2 = REQUETES_ZONES['exorcisme']({ id: 'cible', progression: '0', drajoute: '3' }, s);
  assert.equal(exo2.params.drAjoute, 3);
});

test('REQUETES_ZONES « tirer-daemonblade » (IPG p. 80) et « fortify-sanctity » (IPG p. 130)', () => {
  const s = rencontreBase();
  const lame = sonder(s, 'tirer-daemonblade', { id: 'pj1', avantages: '0', desavantages: '0' });
  assert.equal(lame.requete.action, 'tirerDaemonblade');
  assert.ok(lame.plan.champs.length >= 1, 'test de Discipline sondé (p. 80)');
  const fs = sonder(s, 'fortify-sanctity', { id: 'pj1', niveau: 'moderee', competence: 'Endurance (Douleur)', avantages: '0', desavantages: '0' });
  assert.equal(fs.requete.action, 'fortifySanctity');
  assert.equal(fs.requete.params.niveau, 'moderee');
  assert.equal(fs.requete.params.competence, 'Endurance (Douleur)');
  assert.ok(fs.plan.champs.length >= 1, 'test d’annulation sondé (Difficile -10, p. 130)');
});
// ---------------------------------------------------------------------------
// Rendu du panneau : chaîne HTML pure, zones vides, jauges, options éteintes par défaut
// ---------------------------------------------------------------------------

test('rendrePanneauCorruption : jauges « Points / Seuil » (seuil = BFM + BE lu par le moteur, p. 221), sans comparaison dans la vue', () => {
  let s = rencontreBase();
  assert.equal(seuilCorruptionDe(participant(s, 'pj1')), 9, 'BFM 5 + BE 4 (p. 221)');
  const html = rendrePanneauCorruption(s);
  assert.equal(typeof html, 'string');
  assert.match(html, /<strong>pj1<\/strong> — Corruption : <strong>3 \/ Seuil 9<\/strong>/);
  assert.doesNotMatch(html, /au-delà du Seuil/);
  // au-delà du seuil : la vue affiche les deux valeurs du moteur sans comparer elle-même (aucune règle dans la vue)
  s = { ...s, participants: s.participants.map(p => p.id === 'pj1' ? { ...p, corruption: 12 } : p) };
  const htmlAlerte = rendrePanneauCorruption(s);
  assert.match(htmlAlerte, /Corruption : <strong>12 \/ Seuil 9<\/strong>/);
  assert.doesNotMatch(htmlAlerte, /au-delà du Seuil/);
});

test('rendrePanneauCorruption : options de règles éteintes par défaut, bascule par data-action (definirOptionsRegles)', () => {
  let s = rencontreBase();
  assert.deepEqual(
    Object.keys(OPTIONS_INQUISITION_DEFAUT).filter(k => s.options[k] === true), [],
    'toutes les options éteintes par défaut (p. 314, IGG p. 50/79-83)'
  );
  let html = rendrePanneauCorruption(s);
  for (const cle of ['tirEnMelee', 'resistanceEtats', 'possessionDemoniaque', 'marquesPhysiquesChaos']) {
    assert.match(html, new RegExp(`data-action="basculer-option" data-option="${cle}" data-valeur="1"`));
    assert.match(html, new RegExp(`<input type="checkbox" id="opt-jouer-${cle}" disabled>`), 'case reflétant l’option, bascule par le bouton (I32 ; id distinct de Préparer, RV4)');
  }
  assert.match(html, />Activer</);
  // option activée en cours de rencontre -> case cochée, bouton « Désactiver »
  s = pur(s, st => definirOptionsRegles(st, { possessionDemoniaque: true }));
  html = rendrePanneauCorruption(s);
  assert.match(html, /<input type="checkbox" id="opt-jouer-possessionDemoniaque" checked disabled>/);
  assert.match(html, /data-action="basculer-option" data-option="possessionDemoniaque" data-valeur="0">Désactiver</);
  assert.match(html, /option <strong>activée<\/strong>/);
});

test('rendrePanneauCorruption : zones de dés VIDES data-zone-des (app.js remplira en I32), boutons « Lancer » gérés par app.js', () => {
  const s = rencontreBase();
  const html = rendrePanneauCorruption(s);
  for (const type of ['exposition', 'test-seuil', 'rite-binaire', 'connexion-noosphere', 'duel-noosphere',
    'initier-possession', 'resister-possession', 'dechainement-demon', 'exorcisme', 'tirer-daemonblade', 'fortify-sanctity']) {
    const m = html.match(new RegExp(`<span class="saisie-des" id="des-[^"]+" data-zone-des="${type}"[^>]*></span>`));
    assert.ok(m, `zone vide data-zone-des="${type}"`);
    assert.ok(!m[0].includes('<input'), `la zone ${type} ne contient aucune case de dé avant sondage`);
  }
  assert.match(html, /data-zone-des="exposition" data-id="pj1" data-niveau="mineure" data-origine="ordinaire"/);
  assert.match(html, /data-zone-des="test-seuil" data-id="pj1"[^>]*data-taintedvessel="0"/);
  // RV3 : p. 220, plus de case « Forger son âme » avant le jet (choix après le tirage, bloc .forger-ame)
  assert.doesNotMatch(html, /seuil-forgerame/);
  assert.doesNotMatch(html, /Brûler 1 Destin : Forger son âme/);
  assert.match(html, /data-zone-des="dechainement-demon" data-id="pj1" data-choix="bonus-competence"/);
  assert.match(html, /<button type="button" id="exposer-corruption" class="principal">Exposer à la Corruption<\/button>/);
  assert.match(html, /<button type="button" id="tester-seuil" class="principal">Lancer le test de seuil<\/button>/);
  // actions sans dé : boutons data-action (hors REQUETES_ZONES, câblés par I32)
  assert.match(html, /data-action="lier-demon" data-role="troupe"/);
  assert.match(html, /data-action="corruption-daemonblade" data-id="pj1"/);
  // rôles de liaison depuis SEUILS_LIEN_DEMON (IGG p. 83)
  assert.equal(Object.keys(SEUILS_LIEN_DEMON).join(','), 'troupe,elite,chef');
  assert.match(html, /seuil 25, Mineure, p\. 83/);
});

test('rendrePanneauCorruption : listes Mutations / Malignités / Périls Tech / Marques du Chaos résolues via les tables du moteur', () => {
  let s = rencontreBase();
  s = {
    ...s,
    participants: s.participants.map(p => p.id === 'pj1' ? {
      ...p,
      mutations: [TABLE_MUTATIONS[0].id], malignites: [TABLE_MALIGNITES[0].id],
      perilsTech: [TABLE_PERILS_TECHNOLOGIE[0].id], marquesChaos: [TABLE_MARQUES_CHAOS[0].id]
    } : p)
  };
  const html = rendrePanneauCorruption(s);
  assert.match(html, new RegExp(`Mutations \\(p\\. 222\\) : ${TABLE_MUTATIONS[0].nom} \\(p\\. 222\\)`));
  assert.match(html, new RegExp(`Malignités \\(p\\. 223\\) : ${TABLE_MALIGNITES[0].nom}`));
  assert.match(html, new RegExp(`Périls de la Technologie \\(p\\. 128\\) : ${TABLE_PERILS_TECHNOLOGIE[0].nom}`));
  assert.match(html, new RegExp(`Marques du Chaos \\(option, IGG p\\. 50\\) \\(p\\. 50\\) : ${TABLE_MARQUES_CHAOS[0].nom}`));
  // aucun péril : avis (p. 222-224, PL p. 128)
  const htmlVide = rendrePanneauCorruption(rencontreBase());
  assert.match(htmlVide, /Aucune mutation, malignité, péril technologique ni marque/);
});

test('ui-corruption.js : module pur sans DOM, rendu en chaîne, imports dans imperium/ uniquement', () => {
  const source = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '../../../imperium/ui-corruption.js'), 'utf8');
  assert.ok(!/\bdocument\./.test(source) && !/\bwindow\./.test(source), 'aucun accès DOM');
  const imports = [...source.matchAll(/(?:import|export)\s[^'"]*?from\s*['"]([^'"]+)['"]/g)].map(m => m[1]);
  for (const spec of imports) assert.ok(spec.startsWith('./'), `import interne à imperium/ : ${spec}`);
  assert.ok(imports.some(s => s === './corruption.js') && imports.some(s => s === './rencontre.js'));
  // aucune import de js/ui/* (contrat POINT-8)
  for (const spec of imports) assert.ok(!spec.includes('js/ui'), `pas d’import de js/ui/* : ${spec}`);
  // le rendu ne recode aucune règle : aucun calcul de seuil ici (délégation à seuilCorruptionDe)
  assert.ok(!/corruption\s*[+\-*/]=/.test(source), 'aucune mutation de Corruption dans la vue');
  assert.equal(typeof rendrePanneauCorruption(rencontreBase()), 'string');
});
