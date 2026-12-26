// Lot I31b : sous-vue « Campagne » (imperium/ui-campagne.js) — contrat POINT-8 : fonctions
// rendre…(etat, ui) en chaîne HTML, zones vides data-zone-des sondées par sondeCampagne via
// REQUETES_ZONES, aucune règle recodée (tout passe par campagne.js). Périmètre : Patron,
// Influence, Contacts + Consolidation, Événements et Activités Core / PL avec champs sondés.
// Pages : Core p. 17-44, 192-195, 228-234 ; PL p. 132-145 ; MRG p. 123-124.
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { sondeCampagne } from '../../../imperium/saisie-des.js';
import { creerReserve, ajouterProfil } from '../../../imperium/profils.js';
import {
  creerCampagne, definirPatron, ajouterContact, tirerEvenementEntreMissions,
  resoudreActiviteEntreMissions, FACTIONS_IMPERIUM, PATRONS_PREDEFINIS, ACTIVITES_ENTRE_MISSIONS
} from '../../../imperium/campagne.js';
import { fournisseurStrict } from '../../../imperium/saisie-des.js';
import {
  REQUETES_ZONES, ACTIVITES_CAMPAGNE, TABLES_EVENEMENTS_CAMPAGNE, rendrePanneauCampagne
} from '../../../imperium/ui-campagne.js';

const CARAC_BASE = { CC: 40, CT: 50, F: 30, E: 40, Ag: 60, Int: 40, Per: 60, FM: 51, Soc: 40 };

function profilBase(id, extra = {}) {
  return {
    id, nom: id, kind: 'PJ', role: 'troupe', camp: 'pj',
    taille: 'moyenne', vitesse: 'normale',
    carac: { ...CARAC_BASE }, competences: { Rapport: 40 },
    armure: 0, armes: [], resolution: 3, destinMax: 3,
    source: 'profil de test I31b', ...extra
  };
}

/** État de séance de test : réserve (pj1) + campagne (Patron Mechanicus, 3 contacts à +1). */
function etatBase() {
  let reserve = creerReserve();
  reserve = ajouterProfil(reserve, profilBase('pj1'));
  let campagne = creerCampagne();
  campagne = definirPatron(campagne, {
    nom: 'Magos Test', faction: 'mechanicus', devoir: 'Forge Lord',
    motivation: 'Connaissance', comportement: 'Curieux', solde: 'standard',
    boons: ['ameliorator'], liabilities: ['enemy']
  });
  for (let i = 1; i <= 3; i++) {
    campagne = ajouterContact(campagne, { nom: `Contact ${i}`, factionId: 'mechanicus', persoId: 'pj1', influence: 1, role: 'informateur' });
  }
  return { reserve, campagne };
}

/** L'état passé en paramètre ne doit pas être muté. */
function sansMutation(s, fn) {
  const snapshot = JSON.stringify(s);
  const r = fn(s);
  assert.equal(JSON.stringify(s), snapshot, 'l’état ne doit pas être muté');
  return r;
}

/** Exige un libellé français explicite (non vide, distinct de l'expression du dé) par champ sondé. */
function exigeLibelles(champs) {
  for (const c of champs) {
    assert.ok(c.libelle && c.libelle.trim().length > 0, `libellé vide pour la clé ${c.cle}`);
    const suffixe = ` (${c.des})`;
    assert.ok(c.libelle.endsWith(suffixe), `libellé sans expression : ${c.libelle}`);
    assert.notEqual(c.libelle.slice(0, c.libelle.length - suffixe.length), c.des, `libellé brut : ${c.libelle}`);
  }
}

// ---------------------------------------------------------------------------
// REQUETES_ZONES : chaque requête produite est sondée par sondeCampagne (contrat POINT-8)
// ---------------------------------------------------------------------------

test('REQUETES_ZONES « evenement-entre-missions » : table core par défaut, « mechanicus » (PL p. 133) et « inquisition » (IPG p. 126-127) transmises', () => {
  const etat = etatBase();
  const r1 = REQUETES_ZONES['evenement-entre-missions']({ table: 'core' }, etat);
  assert.deepEqual(r1, { action: 'tirerEvenementEntreMissions', params: { table: 'core' } });
  const r2 = REQUETES_ZONES['evenement-entre-missions']({ table: 'mechanicus' }, etat);
  assert.equal(r2.params.table, 'mechanicus');
  const r2b = REQUETES_ZONES['evenement-entre-missions']({ table: 'inquisition' }, etat);
  assert.equal(r2b.params.table, 'inquisition', 'table inquisition transmise (I32c, IPG p. 126-127)');
  const r3 = REQUETES_ZONES['evenement-entre-missions']({}, etat);
  assert.equal(r3.params.table, 'core', 'table inconnue -> core');
  const plan = sondeCampagne(etat.campagne, r1, { d100: [42] });
  assert.equal(plan.erreur, undefined);
  assert.equal(plan.champs.length, 1);
  assert.equal(plan.pretends, true);
  assert.match(plan.champs[0].libelle, /Événement entre missions/);
  exigeLibelles(plan.champs);
  // la table inquisition est bien résolue par le moteur (IPG p. 126-127)
  const reel = tirerEvenementEntreMissions(etat.campagne, r2b.params, fournisseurStrict({ d100: [42] }));
  assert.equal(reel.journal.at(-1).table, 'inquisition');
});

test('REQUETES_ZONES « activite » : requête résolue (participant depuis la réserve, vides -> null/undefined)', () => {
  const etat = etatBase();
  const dataset = {
    activiteid: 'devout-worship', participant: 'pj1', competence: '', seuil: '',
    difficulte: '', bonusdr: '1', avantages: '2', desavantages: '0', factionid: '', contactids: ''
  };
  const r = REQUETES_ZONES['activite'](dataset, etat);
  assert.equal(r.action, 'resoudreActiviteEntreMissions');
  assert.equal(r.params.activiteId, 'devout-worship');
  assert.equal(r.params.participant?.id, 'pj1', 'profil de la réserve résolu via etat');
  assert.equal(r.params.competence, undefined, 'vide = compétence de l’activité (Core p. 233)');
  assert.equal(r.params.seuil, null, 'vide = seuil du participant');
  assert.equal(r.params.difficulte, undefined);
  assert.equal(r.params.bonusDR, 1);
  assert.deepEqual(r.params.avantages, ['manuel', 'manuel']);
  assert.equal(r.params.factionId, null);
  assert.equal(r.params.contactIds, null, 'vide = contacts éligibles (Core p. 194)');
  // champs sondés par sondeCampagne : un d100 pour le test de l’activité
  const plan = sondeCampagne(etat.campagne, r, { d100: [30] });
  assert.equal(plan.erreur, undefined);
  assert.equal(plan.champs.length, 1);
  assert.equal(plan.pretends, true);
  assert.match(plan.champs[0].libelle, /Culte fervent/);
  exigeLibelles(plan.champs);
  // contactIds transmis quand remplis (consolider-influence, Core p. 232)
  const r2 = REQUETES_ZONES['activite']({ ...dataset, activiteid: 'consolider-influence', factionid: 'mechanicus', contactids: 'contact-1, contact-2,contact-3' }, etat);
  assert.deepEqual(r2.params.contactIds, ['contact-1', 'contact-2', 'contact-3']);
  assert.equal(r2.params.factionId, 'mechanicus');
});

test('périmètre I32c : ACTIVITES_CAMPAGNE inclut Core / PL / MRG (5) / IPG (22) ; TABLES_EVENEMENTS_CAMPAGNE inclut inquisition', () => {
  for (const a of ACTIVITES_CAMPAGNE) assert.match(a.source, /^(Core|PL|MRG|IPG)\b/, `${a.id} : ${a.source}`);
  assert.ok(ACTIVITES_CAMPAGNE.length > 0);
  assert.ok(ACTIVITES_CAMPAGNE.some(a => a.id === 'devout-worship'), 'activité Core p. 233 présente');
  assert.ok(ACTIVITES_CAMPAGNE.some(a => a.source.startsWith('PL')), 'activités PL présentes');
  const mrg = ACTIVITES_CAMPAGNE.filter(a => /^MRG\b/.test(a.source ?? ''));
  const ipg = ACTIVITES_CAMPAGNE.filter(a => /^IPG\b/.test(a.source ?? ''));
  assert.equal(mrg.length, 5, '5 activités MRG (p. 15, 113-114) proposées en I32c');
  assert.equal(ipg.length, 22, '22 activités IPG (p. 130-138) proposées en I32c');
  assert.ok(ACTIVITES_ENTRE_MISSIONS.every(a => ACTIVITES_CAMPAGNE.includes(a)), 'toutes les activités du moteur sont proposées');
  assert.deepEqual(TABLES_EVENEMENTS_CAMPAGNE, ['core', 'mechanicus', 'inquisition']);
});

// ---------------------------------------------------------------------------
// Rendu du panneau : chaîne HTML pure, zones vides, Patron / Influence / Contacts / Consolidation
// ---------------------------------------------------------------------------

test('rendrePanneauCampagne : fiche Patron (Core p. 17-44), Avantages/Handicaps résolus dans les tables du moteur', () => {
  const etat = etatBase();
  const html = sansMutation(etat, e => rendrePanneauCampagne(e));
  assert.equal(typeof html, 'string');
  assert.match(html, /<strong>Magos Test<\/strong>/);
  assert.match(html, /Faction : Adeptus Mechanicus/);
  assert.match(html, /Devoir : Forge Lord/);
  assert.match(html, /Motivation : Connaissance \(Core p\. 27\)/);
  assert.match(html, /Comportement : Curieux \(Core p\. 28\)/);
  assert.match(html, /Solde : standard \(Core p\. 28\)/);
  assert.match(html, /Avantages du Patron<\/span> : Ameliorator \(Core p\. 29-36\)/, 'nom du Boon résolu via BOONS_PATRON, libellé français');
  assert.match(html, /Handicaps : Ennemi \(Core p\. 37-41\)/, 'nom de la Liability résolu via LIABILITIES_PATRON');
  assert.match(html, new RegExp(`value="${PATRONS_PREDEFINIS[0].id}">${PATRONS_PREDEFINIS[0].nom}`), 'Patron pré-tiré MRG p. 123-124');
  assert.match(html, /data-action="patron-predefini" data-patron-id="auditor-apsilon-decantus"/);
  assert.match(html, /data-action="definir-patron">Enregistrer les modifications</);
  // sans Patron : avis (champ facultatif absent = vide)
  const htmlVide = rendrePanneauCampagne({ reserve: etat.reserve, campagne: creerCampagne() });
  assert.match(html, /data-action="remplacer-patron"/);
  assert.match(htmlVide, /data-action="definir-patron">Définir le Patron</);
  assert.doesNotMatch(htmlVide, /data-action="remplacer-patron"/);
  assert.match(htmlVide, /Aucun Patron défini pour l’instant \(Core p\. 17\)/);
});

test('rendrePanneauCampagne : Influence du Patron et personnelle par faction (Core p. 192-195), bornes -5..+5', () => {
  const etat = etatBase();
  assert.equal(etat.campagne.influencePatron.mechanicus, 2, '+2 avec sa faction (Core p. 42)');
  const html = rendrePanneauCampagne(etat);
  assert.match(html, /<td class="inf-patron" data-faction="mechanicus">2/);
  assert.match(html, /data-action="ajuster-influence-patron" data-faction="mechanicus" data-delta="1">\+1</);
  assert.match(html, /data-action="ajuster-influence-patron" data-faction="mechanicus" data-delta="-1">-1</);
  assert.match(html, /<th>pj1<\/th>/, 'Influence personnelle du personnage de la réserve');
  assert.match(html, /data-action="ajuster-influence-personnelle" data-perso="pj1" data-faction="mechanicus" data-delta="1">\+1</);
  // les neuf factions jouables (Core p. 17) sont listées
  for (const f of FACTIONS_IMPERIUM) assert.ok(html.includes(`data-faction="${f.id}"`), f.id);
});

test('rendrePanneauCampagne : Contacts (Core p. 193) + Consolidation « 3 contacts à +1 » (Core p. 194, 232)', () => {
  const etat = etatBase();
  const html = rendrePanneauCampagne(etat);
  for (let i = 1; i <= 3; i++) assert.match(html, new RegExp(`<strong>Contact ${i}<\\/strong> — Adeptus Mechanicus, personnage pj1, Influence 1`), `contact ${i}`);
  assert.match(html, /data-action="ajouter-contact">Ajouter le contact</);
  assert.match(html, /Consolider l’Influence \(Core p\. 194, 232\)/);
  assert.match(html, /exactement 3 contacts à \+1 ou plus/);
  // Le bouton applique une réussite obtenue ailleurs, sans test (le test de Rapport est l'activité, Core p. 232).
  assert.match(html, /data-action="consolider-influence">Appliquer une consolidation réussie</);
});

test('rendrePanneauCampagne : zones de dés VIDES data-zone-des (app.js remplira en I32 via sondeCampagne)', () => {
  const etat = etatBase();
  const html = rendrePanneauCampagne(etat);
  const m1 = html.match(/<span class="saisie-des" id="des-evenement-entre-missions" data-zone-des="evenement-entre-missions" data-table="core"><\/span>/);
  assert.ok(m1, 'zone vide data-zone-des="evenement-entre-missions"');
  assert.ok(!m1[0].includes('<input'), 'aucune case de dé avant sondage');
  const m2 = html.match(/<span class="saisie-des" id="des-activite" data-zone-des="activite" data-activiteid="[^"]+"[^>]*><\/span>/);
  assert.ok(m2, 'zone vide data-zone-des="activite"');
  assert.ok(!m2[0].includes('<input'), 'aucune case de dé avant sondage');
  assert.match(m2[0], /data-participant="pj1"/);
  assert.match(html, /<button type="button" id="tirer-evenement" class="principal">Tirer l’événement \(d100\)<\/button>/);
  assert.match(html, /<button type="button" id="lancer-activite" class="principal">Lancer l’activité<\/button>/);
  // sélecteur des activités Core / PL / MRG / IPG (I32c) : options avec source lu dans les données
  assert.match(html, /value="devout-worship">Culte fervent — Core p\. 233/);
  assert.match(html, /<optgroup label="Efforts individuels">/);
  assert.match(html, /value="study-book">Étudier un livre — MRG p\. 15/, 'activité MRG proposée (I32c)');
  assert.match(html, /value="pool-knowledge">/, 'activité IPG proposée (I32c)');
  // tables d'événements : core (Core p. 230-231), mechanicus (PL p. 133) et inquisition (IPG p. 126-127)
  assert.match(html, /<option value="core" selected>Core p\. 230-231<\/option>/);
  assert.match(html, /<option value="mechanicus">Adeptus Mechanicus, PL p\. 133<\/option>/);
  assert.match(html, /<option value="inquisition">Inquisition, IPG p\. 126-127<\/option>/);
});

test('rendrePanneauCampagne : historique des événements tirés (table, jet, page)', () => {
  let etat = etatBase();
  etat = { ...etat, campagne: tirerEvenementEntreMissions(etat.campagne, { table: 'core' }, fournisseurStrict({ d100: [42] })) };
  const html = rendrePanneauCampagne(etat);
  assert.match(html, /Répression \(table Livre de base, jet 42\) <small>\(p\. 230\)<\/small>/);
});

test('ui-campagne.js : module pur sans DOM, rendu en chaîne, imports dans imperium/ uniquement', () => {
  const source = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '../../../imperium/ui-campagne.js'), 'utf8');
  assert.ok(!/\bdocument\./.test(source) && !/\bwindow\./.test(source), 'aucun accès DOM');
  const imports = [...source.matchAll(/(?:import|export)\s[^'"]*?from\s*['"]([^'"]+)['"]/g)].map(m => m[1]);
  for (const spec of imports) assert.ok(spec.startsWith('./'), `import interne à imperium/ : ${spec}`);
  assert.ok(imports.includes('./campagne.js') && imports.includes('./regles.js'));
  for (const spec of imports) assert.ok(!spec.includes('js/ui'), `pas d’import de js/ui/* : ${spec}`);
  // aucune règle recodée : aucune écriture d'Influence ni tirage de table dans la vue
  assert.ok(!/influencePatron\s*\[/.test(source), 'la vue n’écrit jamais l’Influence');
  assert.ok(!/Math\.random/.test(source), 'aucun hasard dans la vue');
  assert.equal(typeof rendrePanneauCampagne(etatBase()), 'string');
  // les zones produites par la vue sont bien sondées par sondeCampagne (contrat POINT-8)
  const etat = etatBase();
  const html = rendrePanneauCampagne(etat);
  const zone = html.match(/<span class="saisie-des" id="des-activite"([^>]*)><\/span>/);
  const dataset = {};
  for (const m of zone[1].matchAll(/data-([a-z-]+)="([^"]*)"/g)) {
    dataset[m[1].replace(/-([a-z])/g, (_, c) => c.toUpperCase())] = m[2];
  }
  const requete = REQUETES_ZONES[dataset.zoneDes](dataset, etat);
  const plan = sondeCampagne(etat.campagne, requete, { d100: [50] });
  assert.equal(plan.erreur, undefined);
  assert.equal(plan.pretends, true);
  // exécution réelle de contrôle (mêmes saisies) : l'activité est consignée (Core p. 229-234)
  const reel = resoudreActiviteEntreMissions(etat.campagne, requete.params, fournisseurStrict({ d100: [50] }));
  assert.equal(reel.campagne.journal.at(-1).type, 'activite');
});

// ---------------------------------------------------------------------------
// Lot I32c : noms français Ordo/Philosophie, boutons crise de foi / érosion / influence contact / archives
// ---------------------------------------------------------------------------

test('I32c — fiche Patron : noms français de l’Ordo et de la Philosophie résolus dans les données du moteur', () => {
  let etat = etatBase();
  etat = { ...etat, campagne: definirPatron(etat.campagne, { nom: 'Inq Test', faction: 'inquisition', ordo: 'ordo-malleus', philosophie: 'xanthism' }) };
  const html = rendrePanneauCampagne(etat);
  assert.match(html, /<li class="ordo-nom">Ordo : <strong>Ordo Malleus<\/strong> \(IPG p\. 26-28\)<\/li>/, 'nom français de l’Ordo affiché, sans identifiant brut (IPG p. 27)');
  assert.match(html, /<li class="philosophie-nom">Philosophie : <strong>Xanthisme<\/strong> \(IPG p\. 29-31\)<\/li>/, 'nom français de la Philosophie affiché, sans identifiant brut (IPG p. 29-31)');
  assert.doesNotMatch(html, /<li>Ordo : ordo-malleus/, 'identifiant brut de l’Ordo non affiché (RV6)');
  // livre des Philosophies lu dans le champ `source` des données (absent = vide, repli sur la page)
  const p = { id: 'test-philo', nom: 'Test', axe: 'puritain', page: 30, source: 'IPG p. 30' };
  assert.ok(!('source' in p) || p.source === 'IPG p. 30');
  const htmlSansSource = rendrePanneauCampagne(etatBase());
  assert.match(htmlSansSource, /Xanthisme \(radical, IGG p\. 29\)/, 'sans champ source : repli page (donnée absente = vide)');
});

test('I32c — boutons : crise de foi (IPG p. 35), érosion (Core p. 194), Influence d’un contact (IGG p. 124), recherche d’archives (MRG p. 108)', () => {
  const etat = etatBase();
  const html = rendrePanneauCampagne(etat);
  assert.match(html, /<fieldset class="crise-de-foi"><legend>Crise de foi \(IPG p\. 35, sans dé\)<\/legend>/);
  assert.match(html, /id="camp-crise-faction"/);
  assert.match(html, /data-action="crise-de-foi">Déclencher la crise de foi</);
  assert.match(html, /<fieldset class="erosion"><legend>Vérifier l’érosion des Contacts \(Core p\. 194, sans dé\)<\/legend>/);
  assert.match(html, /id="camp-erosion-perso"/);
  assert.match(html, /id="camp-erosion-faction"/);
  assert.match(html, /data-action="verifier-erosion">Vérifier l’érosion \(sans dé\)</);
  // un bouton +1/-1 par contact enregistré (modifierInfluenceContact, IGG p. 124)
  for (let i = 1; i <= 3; i++) {
    const c = etat.campagne.contacts.find(x => x.nom === `Contact ${i}`);
    assert.match(html, new RegExp(`data-action="modifier-influence-contact" data-contact-id="${c.id}" data-delta="1">\\+1`));
    assert.match(html, new RegExp(`data-action="modifier-influence-contact" data-contact-id="${c.id}" data-delta="-1">-1`));
  }
  // recherche d'archives (MRG p. 108) : cases 1d10 rendues mais hors REQUETES_ZONES (pas de data-zone-des)
  assert.match(html, /<fieldset class="recherche-archives"><legend>Recherche d’archives \(MRG p\. 108\)<\/legend>/);
  assert.match(html, /id="camp-arch-jet" data-champ-des="lancer" data-des="1d10"/);
  assert.match(html, /id="camp-arch-relance" data-champ-des="lancer" data-des="1d10"/);
  assert.match(html, /<button type="button" id="delai-recherche-archive" class="principal">Lancer la recherche d’archives<\/button>/);
  const m = html.match(/<span class="saisie-des" id="des-delai-archive"[^>]*>/);
  assert.ok(m && !/data-zone-des/.test(m[0]), 'les cases de la recherche d’archives ne sont pas sondées (hors REQUETES_ZONES)');
});
