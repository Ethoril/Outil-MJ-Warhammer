// Lot I31c : suppléments de la sous-vue « Campagne » (imperium/ui-campagne.js) — contrat POINT-8 :
// fonctions rendre…(etat, ui) en chaîne HTML, zones vides data-zone-des, REQUETES_ZONES -> requêtes
// { action, params } pour campagne.js. Périmètre : Subtilité (campagne.subtilite), Ordos et
// 14 Philosophies, Patrons IGG (IGG p. 62-73) et Decantus, 10 Contacts nommés (IGG p. 125-134),
// Réquisitions (IPG p. 98-99), Débriefing (IGG p. 60), Mercenaires/Loyauté (MRG p. 97-98),
// tables à dés MRG (p. 89-92, 121, 124) et IGG (p. 56-61). Chaque jet est sondé par
// sondeCampagne ; les 5 nouveaux actions (jaugerSubtilite, resoudreRequisitionInquisition,
// resoudreDebriefing, tirerTableMRG, tirerTableInquisitionMJ) ne sont pas encore dispatchées par
// sondeCampagne (I31b ne connaît que 2 actions, saisie-des.js hors périmètre I31c) : le test
// vérifie pour chacune qu'elle exige exactement un dé côté moteur et que la requête produite
// suit le contrat (action = nom exporté par campagne.js).
// Pages : IPG p. 25-31, 98-99, 116-124 ; IGG p. 15-29, 56-73, 125-134 ; MRG p. 97-98, 123-124.
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { sondeCampagne, fournisseurStrict } from '../../../imperium/saisie-des.js';
import { creerReserve, ajouterProfil } from '../../../imperium/profils.js';
import {
  creerCampagne, definirPatron, activerSubtilite, ajouterHireling, ajouterContact,
  jaugerSubtilite, resoudreRequisitionInquisition, resoudreDebriefing,
  tirerTableMRG, tirerTableInquisitionMJ,
  ORDOS_INQUISITION, PHILOSOPHIES_INQUISITION_COMPLETES, PATRONS_PREDEFINIS,
  PATRONS_INQUISITION_MJ, CONTACTS_INQUISITION_MJ, TARIFS_HIRELINGS, TABLES_MRG, TABLES_INQUISITION_MJ
} from '../../../imperium/campagne.js';
import { REQUETES_ZONES, rendrePanneauCampagne } from '../../../imperium/ui-campagne.js';

const CARAC_BASE = { CC: 40, CT: 50, F: 30, E: 40, Ag: 60, Int: 40, Per: 60, FM: 51, Soc: 40 };

function profilBase(id, extra = {}) {
  return {
    id, nom: id, kind: 'PJ', role: 'troupe', camp: 'pj',
    taille: 'moyenne', vitesse: 'normale',
    carac: { ...CARAC_BASE }, competences: { Rapport: 50 },
    armure: 0, armes: [], resolution: 3, destinMax: 3,
    source: 'profil de test I31c', ...extra
  };
}

/** État de test : réserve (pj1) + campagne avec Patron Inquisition, Subtilité active, 1 contact, 1 mercenaire. */
function etatBase() {
  let reserve = creerReserve();
  reserve = ajouterProfil(reserve, profilBase('pj1'));
  let campagne = creerCampagne();
  campagne = definirPatron(campagne, {
    nom: 'Inquisiteur Test', faction: 'inquisition', ordo: 'ordo-malleus', philosophie: 'xanthism',
    devoir: '', motivation: '', comportement: 'Pragmatique', solde: 'standard'
  });
  campagne = activerSubtilite(campagne, { actif: true, note: 8 });
  campagne = ajouterContact(campagne, { nom: 'C1', factionId: 'mechanicus', persoId: 'pj1', influence: 2, role: 'informateur' });
  campagne = ajouterHireling(campagne, { nom: 'Bob', type: 'pilot', factionId: 'mechanicus', persoId: 'pj1' });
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

/** Extrait le dataset d'une zone vide rendue dans le HTML (attributs data-… -> camelCase). */
function datasetDeZone(html, idZone) {
  const m = html.match(new RegExp(`<span class="saisie-des" id="${idZone}"([^>]*)><\\/span>`));
  assert.ok(m, `zone vide ${idZone} présente`);
  assert.ok(!m[0].includes('<input'), 'aucune case de dé avant sondage');
  const dataset = {};
  for (const a of m[1].matchAll(/data-([a-z-]+)="([^"]*)"/g)) {
    dataset[a[1].replace(/-([a-z])/g, (_, c) => c.toUpperCase())] = a[2];
  }
  return dataset;
}

// ---------------------------------------------------------------------------
// REQUETES_ZONES des suppléments : formes des requêtes produites
// ---------------------------------------------------------------------------

test('REQUETES_ZONES « jauger-subtilite » / « requisition-inquisition » / « debriefing » : participant résolu, vides -> null/undefined, booléens', () => {
  const etat = etatBase();
  const r1 = REQUETES_ZONES['jauger-subtilite']({ participant: 'pj1', competence: '', seuil: '', difficulte: '', bonusdr: '1', avantages: '2', desavantages: '0' }, etat);
  assert.equal(r1.action, 'jaugerSubtilite');
  assert.equal(r1.params.participant?.id, 'pj1');
  assert.equal(r1.params.competence, undefined);
  assert.equal(r1.params.seuil, null);
  assert.equal(r1.params.bonusDR, 1);
  assert.deepEqual(r1.params.avantages, ['manuel', 'manuel']);

  const r2 = REQUETES_ZONES['requisition-inquisition']({ participant: 'pj1', factionid: 'mechanicus', utiliserpatron: '1', autoriteillimitee: '0', contactid: 'contact-1', ressource: 'Valkyrie', competence: '', seuil: '60', difficulte: '', bonusdr: '0', avantages: '0', desavantages: '0' }, etat);
  assert.equal(r2.action, 'resoudreRequisitionInquisition');
  assert.equal(r2.params.factionId, 'mechanicus');
  assert.equal(r2.params.utiliserPatron, true);
  assert.equal(r2.params.autoriteIllimitee, false);
  assert.equal(r2.params.contactId, 'contact-1');
  assert.equal(r2.params.ressource, 'Valkyrie');
  assert.equal(r2.params.seuil, 60);

  const r3 = REQUETES_ZONES['debriefing']({ participant: 'pj1', nbpreuves: '3', competence: '', seuil: '', difficulte: '' }, etat);
  assert.equal(r3.action, 'resoudreDebriefing');
  assert.equal(r3.params.nbPreuves, 3);
  assert.equal(r3.params.seuil, null);
});

test('REQUETES_ZONES « table-mrg » / « table-inquisition-mj » : nomTable transmis (clé des tables du moteur)', () => {
  const etat = etatBase();
  assert.deepEqual(REQUETES_ZONES['table-mrg']({ table: 'rencontres-warp', modificateur: '-5' }, etat), { action: 'tirerTableMRG', params: { nomTable: 'rencontres-warp', modificateur: -5 } });
  assert.deepEqual(REQUETES_ZONES['table-inquisition-mj']({ table: 'safehouses' }, etat), { action: 'tirerTableInquisitionMJ', params: { nomTable: 'safehouses' } });
  for (const t of Object.keys(TABLES_MRG)) assert.ok(REQUETES_ZONES['table-mrg']({ table: t }, etat).params.nomTable === t);
  for (const t of Object.keys(TABLES_INQUISITION_MJ)) assert.ok(REQUETES_ZONES['table-inquisition-mj']({ table: t }, etat).params.nomTable === t);
});

// ---------------------------------------------------------------------------
// Chaque jet du panneau est sondé par sondeCampagne (contrat POINT-8)
// ---------------------------------------------------------------------------

test('chaque zone de dés du panneau est sondée par sondeCampagne ; les 5 nouveaux jets exigent exactement 1 dé côté moteur', () => {
  const etat = etatBase();
  const html = rendrePanneauCampagne(etat);
  // zones de dés présentes dans le rendu : les 2 du socle I31b + les 5 suppléments I31c
  const zones = ['des-evenement-entre-missions', 'des-activite', 'des-jauger-subtilite', 'des-requisition', 'des-debriefing', 'des-table-mrg', 'des-table-inquisition-mj'];
  // valeurs de formulaire renseignées pour l'exécution de contrôle (la zone rendue est vide)
  const surcharges = { 'des-requisition': { factionid: 'mechanicus', ressource: 'Valkyrie' } };
  const actionsMoteur = { jaugerSubtilite, resoudreRequisitionInquisition, resoudreDebriefing };
  for (const idZone of zones) {
    const dataset = { ...datasetDeZone(html, idZone), ...(surcharges[idZone] ?? {}) };
    const requete = REQUETES_ZONES[dataset.zoneDes](dataset, etat);
    assert.ok(requete?.action, `requête produite pour ${idZone}`);
    // sondage par sondeCampagne, comme app.js en I32
    const plan = sondeCampagne(etat.campagne, requete, { d100: [50], lancers: [7, 7, 7] });
    assert.ok(plan && typeof plan === 'object', `sondeCampagne appelé pour ${dataset.zoneDes}`);
    assert.equal(plan.erreur, undefined, `sondeCampagne dispatche ${requete.action} (I31c)`);
    if (!plan.erreur) {
      // action déjà dispatchée par sondeCampagne (socle I31b) : champs sondés avec libellés FR
      assert.ok(plan.champs.length >= 1, `au moins un champ de dé sondé pour ${dataset.zoneDes}`);
      assert.equal(plan.pretends, true);
      exigeLibelles(plan.champs);
    } else {
      // action I31c non encore dispatchée par sondeCampagne (saisie-des.js hors périmètre I31c) :
      // la requête suit le contrat (action = export campagne.js) et exige exactement 1 dé moteur
      assert.match(plan.erreur, /Action inconnue pour le sondage de campagne/, `sondeCampagne a sondé ${dataset.zoneDes} : ${plan.erreur}`);
      assert.ok(actionsMoteur[requete.action] || requete.action === 'tirerTableMRG' || requete.action === 'tirerTableInquisitionMJ', `action = fonction exportée par campagne.js : ${requete.action}`);
      let n = 0;
      const des = fournisseurStrict({ d100: [50], lancers: [7] });
      const compteur = {
        d100() { n += 1; return des.d100(); },
        lancer(e) { n += 1; return des.lancer(e); }
      };
      if (requete.action === 'tirerTableMRG') tirerTableMRG(requete.params.nomTable, {}, compteur);
      else if (requete.action === 'tirerTableInquisitionMJ') tirerTableInquisitionMJ(requete.params.nomTable, {}, compteur);
      else actionsMoteur[requete.action](etat.campagne, requete.params, compteur);
      assert.equal(n, 1, `exactement un dé exigé pour ${dataset.zoneDes}`);
    }
  }
});

test('exécution réelle de contrôle : jauge de Subtilité, réquisition et débriefing journalisés via les requêtes des zones', () => {
  const etat = etatBase();
  const rJ = REQUETES_ZONES['jauger-subtilite']({ participant: 'pj1' }, etat);
  const j = jaugerSubtilite(etat.campagne, rJ.params, fournisseurStrict({ d100: [30] }));
  assert.equal(j.campagne.journal.at(-1).type, 'jauger-subtilite');
  assert.equal(j.actif, true);
  assert.equal(j.niveau?.id, 'discret', 'note 8 -> Discret (IPG p. 117)');

  const rR = REQUETES_ZONES['requisition-inquisition']({ participant: 'pj1', factionid: 'mechanicus', contactid: 'contact-1', ressource: 'Valkyrie' }, etat);
  const r = resoudreRequisitionInquisition(etat.campagne, rR.params, fournisseurStrict({ d100: [30] }));
  assert.equal(r.campagne.journal.at(-1).type, 'requisition');

  const rD = REQUETES_ZONES['debriefing']({ participant: 'pj1', nbpreuves: '2' }, etat);
  const d = resoudreDebriefing(etat.campagne, rD.params, fournisseurStrict({ d100: [30] }));
  assert.equal(d.campagne.journal.at(-1).type, 'debriefing');
  assert.equal(d.bonusDR, 2, 'bonus de débriefing résolu par le moteur (IGG p. 60)');
});

// ---------------------------------------------------------------------------
// Rendu des panneaux suppléments (chaînes HTML, zones vides)
// ---------------------------------------------------------------------------

test('rendrePanneauCampagne : Subtilité dans campagne.subtilite (jamais une option de rencontre), éteinte par défaut puis active', () => {
  const etat = etatBase();
  const html = sansMutation(etat, e => rendrePanneauCampagne(e));
  // active (note 8 -> Discret, IPG p. 117) : la vue ne recode pas le niveau, résolu par le moteur
  assert.match(html, /Active — note 8 : <strong>Discret<\/strong> \(IPG p\. 117\)/);
  assert.match(html, /data-action="activer-subtilite" data-actif="1" data-note="">Activer la Subtilité</);
  assert.match(html, /data-action="activer-subtilite" data-actif="0">Désactiver la Subtilité</);
  assert.match(html, /data-action="appliquer-checklist-subtilite" data-temoins="0" data-preuves="0" data-positif="0">Appliquer la checklist \(sans dé\)</);
  for (const q of ['temoins', 'preuves', 'positif']) assert.ok(html.includes(`id="camp-sub-${q}"`), `question checklist ${q}`);
  assert.match(html, /<span class="saisie-des" id="des-jauger-subtilite" data-zone-des="jauger-subtilite" data-participant="pj1"[^>]*><\/span>/);
  // éteinte par défaut : campagne neuve, aucun effet (IPG p. 116)
  const htmlNeuf = rendrePanneauCampagne({ reserve: etat.reserve, campagne: creerCampagne() });
  assert.match(htmlNeuf, /Subtilité inactive \(option désactivée par défaut, IPG p\. 116\)/);
  assert.doesNotMatch(htmlNeuf, /Active — note/);
});

test('rendrePanneauCampagne : Ordos (IPG p. 26-28), 14 Philosophies (IPG p. 29-31 ; IGG p. 15-29), Patrons IGG (p. 62-73) et Decantus (MRG p. 123-124)', () => {
  const etat = etatBase();
  const html = rendrePanneauCampagne(etat);
  // fiche Patron : Ordo et Philosophie résolus depuis le moteur, sans identifiant brut (RV6)
  assert.match(html, /<li class="ordo-nom">Ordo : <strong>Ordo Malleus<\/strong> \(IPG p\. 26-28\)<\/li>/);
  assert.match(html, /<li class="philosophie-nom">Philosophie : <strong>Xanthisme<\/strong> \(IPG p\. 29-31\)<\/li>/);
  assert.doesNotMatch(html, /<li>Ordo : ordo-malleus/);
  // formulaire : sélecteurs Ordo et Philosophie
  assert.equal((html.match(/<option value="ordo-[a-z]+"/g) ?? []).length, ORDOS_INQUISITION.length, '3 Ordos (IPG p. 26-28)');
  assert.equal((html.match(/<option value="[a-z-]+"[^>]*>[A-ZÉ][^<]*\((puritain|radical), (IPG|IGG) p\. \d+\)<\/option>/g) ?? []).length, PHILOSOPHIES_INQUISITION_COMPLETES.length, '14 Philosophies');
  assert.ok(PHILOSOPHIES_INQUISITION_COMPLETES.length === 14);
  // Patrons pré-tirés : Decantus (MRG) + 6 Patrons Inquisiteurs (IGG p. 62-73)
  assert.match(html, /data-action="patron-predefini" data-patron-id="auditor-apsilon-decantus"/);
  assert.equal(PATRONS_PREDEFINIS.length, 1);
  for (const p of PATRONS_INQUISITION_MJ) assert.ok(html.includes(`value="${p.id}"`), `option Patron IGG ${p.id}`);
  assert.match(html, /data-action="patron-inquisition-mj" data-patron-id="ksenia-baek">/);
  assert.equal(PATRONS_INQUISITION_MJ.length, 6);
});

test('rendrePanneauCampagne : 10 Contacts nommés (IGG p. 125-134) proposés à l’ajout', () => {
  const etat = etatBase();
  const html = rendrePanneauCampagne(etat);
  assert.equal(CONTACTS_INQUISITION_MJ.length, 10);
  for (const c of CONTACTS_INQUISITION_MJ) assert.ok(html.includes(`value="${c.id}"`), `option contact ${c.id}`);
  assert.match(html, /data-action="contact-predefini" data-contact-id="agira-chernov">Ajouter le contact nommé</);
  // contact enregistré : affiché avec sa source (IGG p. 125-134 possible)
  assert.match(html, /<strong>C1<\/strong> — Adeptus Mechanicus, personnage pj1, Influence 2/);
});

test('rendrePanneauCampagne : Mercenaires et Loyauté (MRG p. 97-98), 9 types, boutons +/-1, aucun tarif affiché', () => {
  const etat = etatBase();
  const html = sansMutation(etat, e => rendrePanneauCampagne(e));
  assert.equal(TARIFS_HIRELINGS.length, 9);
  assert.match(html, /<strong>Bob<\/strong> — Pilote, Adeptus Mechanicus, personnage pj1, Loyauté 0 \(/, 'Loyauté de départ déduite de l’Influence (0 ici, MRG p. 98)');
  assert.match(html, /data-action="ajuster-loyaute-hireling" data-hireling-id="hireling-1" data-delta="1">\+1</);
  assert.match(html, /data-action="ajuster-loyaute-hireling" data-hireling-id="hireling-1" data-delta="-1">-1</);
  assert.match(html, /data-action="ajouter-hireling">Ajouter le mercenaire</);
  assert.equal((html.match(/<option value="[a-z-]+"[^>]*>[^<]*\(profil p\. \d+\)<\/option>/g) ?? []).length, 9, '9 types de mercenaire (MRG p. 97)');
  for (const t of TARIFS_HIRELINGS) assert.ok(html.includes(`${t.nom} (profil p. ${t.profilPage})`), `type ${t.id} listé`);
  const sansServices = html.replace(/<details class="tarifs-services">.*?<\/details>/s, ''); // consultation des services MRG p. 89, 104-107, sans rapport avec les mercenaires
  assert.ok(!/tarif/i.test(sansServices), 'aucun coût affiché dans la vue (économie en affichage seul, MRG p. 97)');
  // sans mercenaire : avis (champ facultatif absent = vide)
  const htmlVide = rendrePanneauCampagne({ reserve: etat.reserve, campagne: creerCampagne() });
  assert.match(htmlVide, /Aucun mercenaire pour l’instant \(MRG p\. 97\)/);
});

test('rendrePanneauCampagne : zones vides des suppléments (réquisition, débriefing, tables MRG 6 et IGG 8)', () => {
  const etat = etatBase();
  const html = rendrePanneauCampagne(etat);
  assert.match(html, /<span class="saisie-des" id="des-requisition" data-zone-des="requisition-inquisition" data-participant="pj1"[^>]*><\/span>/);
  assert.match(html, /<span class="saisie-des" id="des-debriefing" data-zone-des="debriefing" data-participant="pj1"[^>]*><\/span>/);
  assert.match(html, /<span class="saisie-des" id="des-table-mrg" data-zone-des="table-mrg" data-table="types-voidship" data-modificateur="0"><\/span>/);
  assert.match(html, /<span class="saisie-des" id="des-table-inquisition-mj" data-zone-des="table-inquisition-mj" data-table="rosetteConstruction"><\/span>/);
  assert.equal(Object.keys(TABLES_MRG).length, 6, '6 tables MRG (p. 89-92, 121, 124)');
  assert.equal(Object.keys(TABLES_INQUISITION_MJ).length, 8, '8 tables IGG (p. 56-61)');
  assert.equal((html.match(/<option value="[a-z-]+"[^>]*>[^<]*\(MRG p\. \d+, d\d+\)<\/option>/g) ?? []).length, 6);
  assert.equal((html.match(/<option value="[a-zA-Z]+"[^>]*>[^<]*\(IGG p\. \d+, d10\)<\/option>/g) ?? []).length, 8);
  assert.match(html, /<button type="button" id="lancer-requisition" class="principal">Lancer la réquisition<\/button>/);
  assert.match(html, /<button type="button" id="lancer-debriefing" class="principal">Lancer le débriefing<\/button>/);
  assert.match(html, /<button type="button" id="tirer-table-mrg" class="principal">Lancer la table MRG<\/button>/);
  assert.match(html, /<button type="button" id="tirer-table-iggj" class="principal">Lancer la table IGG<\/button>/);
});

test('ui-campagne.js : module pur sans DOM, imports internes à imperium/ uniquement, aucune règle recodée', () => {
  const source = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '../../../imperium/ui-campagne.js'), 'utf8');
  assert.ok(!/\bdocument\./.test(source) && !/\bwindow\./.test(source), 'aucun accès DOM');
  const imports = [...source.matchAll(/(?:import|export)\s[^'"]*?from\s*['"]([^'"]+)['"]/g)].map(m => m[1]);
  for (const spec of imports) assert.ok(spec.startsWith('./'), `import interne à imperium/ : ${spec}`);
  assert.ok(imports.includes('./campagne.js') && imports.includes('./regles.js'));
  assert.ok(!/Math\.random/.test(source), 'aucun hasard dans la vue');
  // la Subtilité vit dans campagne.subtilite : la vue ne l'active jamais directement
  assert.ok(!/activerSubtilite\s*\(/.test(source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*/g, '')), 'la vue n’appelle pas activerSubtilite (bouton data-action, câblé par I32)');
  assert.equal(typeof rendrePanneauCampagne(etatBase()), 'string');
});

test('vue de campagne : aucune borne de règle recopiée dans les champs de saisie (le moteur borne)', () => {
  const html = rendrePanneauCampagne({ reserve: { profils: [], armes: {} }, rencontre: null, campagne: creerCampagne() }, {});
  assert.ok((html.match(/<input type="number"/g) ?? []).length >= 10, 'les champs numériques sont bien rendus');
  assert.doesNotMatch(html, /<input type="number"[^>]*\s(min|max)="/);
});

test('checklist de Subtilité : chaque question affichée par son résumé français du moteur (IPG p. 117)', () => {
  const html = rendrePanneauCampagne({ reserve: { profils: [], armes: {} }, rencontre: null, campagne: creerCampagne() }, {});
  assert.match(html, /Le groupe a-t-il été observé/);
});
