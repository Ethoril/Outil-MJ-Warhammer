// Campagne : Avantages et Handicaps tirés (Decantus, MRG p. 124 ; Ordos, IPG p. 26-28) puis donnés au Patron,
// Crise de foi (IPG p. 35), et gênes d'écran (noms des personnages, checklist, faction liée, archives MRG p. 108).
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { pageImperium } from '../audit-2112/page-imperium.helper.mjs';
import * as C from '../../../imperium/campagne.js';
after(() => setTimeout(() => process.exit(), 50));

async function ongletCampagne(campagne = null) {
  const page = await pageImperium({ rencontre: false });
  if (campagne) page.seance.agir('prep', etat => ({ ...etat, campagne }), null);
  page.clic('[data-onglet="campagne"]');
  return page;
}
function saisirDe(page, zoneId, valeur) {
  const caseDe = page.$('#' + zoneId + ' input[data-champ-des]');
  caseDe.value = String(valeur);
  caseDe.dispatchEvent({ type: 'input', bubbles: true });
}
const patronInquisiteur = (extra = {}) => C.definirPatron(C.creerCampagne(), { nom: 'Vex', faction: 'inquisition', ...extra });
const journal = page => page.doc.querySelectorAll('#journal-campagne li').map(li => li.textContent);

test('Catalogue : chaque Avantage et Handicap des tables d’Ordo, de Decantus et des Patrons IGG y figure, page citée', () => {
  const boons = new Set(C.BOONS_PATRON.map(b => b.id));
  const libs = new Set(C.LIABILITIES_PATRON.map(l => l.id));
  const manquants = [];
  for (const t of Object.values(C.TABLES_ORDO)) for (const e of t.entrees) if (!(t.sorte === 'boons' ? boons : libs).has(e.id)) manquants.push(e.id);
  for (const e of C.TABLE_BOONS_LIABILITES_DECANTUS) {
    if (!boons.has(e.boon.id)) manquants.push(e.boon.id);
    if (!libs.has(e.liability.id)) manquants.push(e.liability.id);
  }
  for (const t of Object.values(C.TABLES_BOONS_LIABILITES_PATRONS_MJ)) for (const e of t.entrees) {
    if (!boons.has(e.boon.id)) manquants.push(e.boon.id);
    if (!libs.has(e.liability.id)) manquants.push(e.liability.id);
  }
  assert.deepEqual(manquants, []);
  // Les neuf entrées ajoutées : nom français, page du livre de base, aucun effet d'Influence (sans astérisque).
  const attendus = { 'administratum-censorium': 'Core p. 29', 'be-ever-vigilant': 'Core p. 37', 'data-addict': 'Core p. 38', nemesis: 'Core p. 39',
    impostor: 'Core p. 39', 'rumoured-dead': 'Core p. 40', 'shaky-authority': 'Core p. 41', 'sidereal-quests': 'Core p. 41', 'tithe-obsessed': 'Core p. 41' };
  for (const [id, source] of Object.entries(attendus)) {
    const e = C.BOONS_PATRON.find(x => x.id === id) ?? C.LIABILITIES_PATRON.find(x => x.id === id);
    assert.equal(e.source, source, id);
    assert.equal(e.influenceDelta ?? e.deltas ?? e.siFactionPatron, undefined, id);
  }
});

test('Table MRG de Decantus : résultat lisible (Avantage ; Handicap, pages), puis donné au Patron et annulable (MRG p. 124)', async () => {
  const page = await ongletCampagne(C.definirPatronPredefini(C.creerCampagne()));
  page.saisir('#camp-table-mrg', 'boons-liabilities-decantus');
  saisirDe(page, 'des-table-mrg', 3);
  page.clic('#tirer-table-mrg');
  const texte = page.message();
  assert.doesNotMatch(texte, /[{}"]/, texte);
  assert.match(texte, /Avantage : Installation d'entraînement de l'Administratum \(Core p\. 29\) ; Handicap : Mises à jour incessantes \(Core p\. 39\) \(jet 3\), p\. 124/);
  const avant = page.seance.etat.campagne;
  page.clic('[data-action="donner-au-patron"]');
  const apres = page.seance.etat.campagne;
  assert.ok(apres.patron.boons.includes('administratum-training-facility') && apres.patron.liabilities.includes('incessant-updates'), page.message());
  // Installation d'entraînement : +1 Influence du Patron avec l'Administratum (Core p. 29), comme à la création.
  assert.equal(apres.influencePatron.administratum, avant.influencePatron.administratum + 1);
  assert.match(journal(page).at(-1), /Résultat de table donné au Patron — Avantage ajouté : Installation d'entraînement de l'Administratum · Handicap ajouté : Mises à jour incessantes/);
  assert.equal(page.doc.querySelector('[data-action="donner-au-patron"]'), null, 'bouton retiré une fois donné');
  page.seance.annuler();
  assert.deepEqual(page.seance.etat.campagne, avant);
});

test('Table MRG de Decantus 1-2 : les entrées autrefois absentes du catalogue se donnent au Patron (MRG p. 124)', async () => {
  const page = await ongletCampagne(C.definirPatronPredefini(C.creerCampagne()));
  page.saisir('#camp-table-mrg', 'boons-liabilities-decantus');
  saisirDe(page, 'des-table-mrg', 1);
  page.clic('#tirer-table-mrg');
  assert.match(page.message(), /Avantage : Censorium de l'Administratum \(Core p\. 29\) ; Handicap : Accro aux données \(Core p\. 38\)/);
  page.clic('[data-action="donner-au-patron"]');
  const p = page.seance.etat.campagne.patron;
  assert.ok(p.boons.includes('administratum-censorium') && p.liabilities.includes('data-addict'));
  assert.match(page.$('.fiche-patron').textContent, /Censorium de l'Administratum/);
});

test('Tables d’Ordo : tirables à l’écran (1d10 + « Lancer »), le Handicap tiré se donne au Patron (IPG p. 26-28)', async () => {
  const page = await ongletCampagne(patronInquisiteur({ ordo: 'ordo-xenos' }));
  assert.equal(page.doc.querySelectorAll('#camp-table-ordo option').length, 12);
  page.saisir('#camp-table-ordo', 'ordo-xenos:liabilities:radical');
  saisirDe(page, 'des-table-ordo', 4);
  page.clic('#tirer-table-ordo');
  assert.match(page.message(), /Table d’Ordo : Handicap : Imposteur \(Core p\. 39\) \(jet 4\), p\. 28/);
  page.clic('[data-action="donner-au-patron"]');
  assert.ok(page.seance.etat.campagne.patron.liabilities.includes('impostor'), page.message());
  // Un Avantage d'Ordo marqué d'un astérisque ajuste l'Influence : Préparation psyker, +1 Astra Telepathica (IPG p. 35).
  page.saisir('#camp-table-ordo', 'ordo-malleus:boons:radical');
  saisirDe(page, 'des-table-ordo', 9);
  page.clic('#tirer-table-ordo');
  page.clic('[data-action="donner-au-patron"]');
  assert.equal(page.seance.etat.campagne.influencePatron['astra-telepathica'], 1, page.message());
});

test('donnerAuPatron : refus clairs sans Patron ou avec un id inconnu ; une entrée déjà présente n’est pas rejouée', () => {
  assert.throws(() => C.donnerAuPatron(C.creerCampagne(), { boon: 'psyker-prep' }), /Aucun Patron défini/);
  const c = patronInquisiteur({ boons: ['psyker-prep'] });
  assert.throws(() => C.donnerAuPatron(c, { boon: 'inconnu' }), /Boon inconnu/);
  assert.equal(c.influencePatron['astra-telepathica'], 1);
  const d = C.donnerAuPatron(c, { boon: 'psyker-prep' });
  assert.equal(d.influencePatron['astra-telepathica'], 1, 'pas de second +1');
  const tirage = C.tirerTableOrdo('ordo-hereticus:liabilities:puritain', {}, { lancer: () => 6 });
  assert.equal(tirage.entree.id, 'nemesis');
});

test('Crise de foi : l’Avantage et le Handicap gagnés ajustent l’Influence comme à la création (IPG p. 35 ; Core p. 29-41)', () => {
  const c = patronInquisiteur({ philosophie: 'thorian', liabilities: ['crisis-of-faith'] });
  const d = C.declencherCriseDeFoi(c, { nouvellePhilosophie: 'polypsykana', nouveauBoon: 'psyker-prep', nouvelleLiability: 'craven', factionGain: 'mechanicus' });
  assert.equal(d.influencePatron['astra-telepathica'], 1, 'Préparation psyker : +1 Astra Telepathica (IPG p. 35)');
  assert.equal(d.influencePatron['astra-militarum'], -2, 'Lâche : -2 Astra Militarum (Core p. 37)');
  assert.equal(d.influencePatron.inquisition, 1);
  assert.equal(d.influencePatron.mechanicus, 1);
  assert.equal(d.journal.at(-1).type, 'crise-de-foi');
});

test('Crise de foi : la nouvelle Philosophie se choisit parmi les 14 (axe opposé), IGG comprises (IPG p. 35 ; IGG p. 15-29)', async () => {
  const page = await ongletCampagne(patronInquisiteur({ philosophie: 'thorian', liabilities: ['crisis-of-faith'] }));
  const options = page.doc.querySelectorAll('#camp-crise-philosophie option').map(o => o.value);
  const radicales = C.PHILOSOPHIES_INQUISITION_COMPLETES.filter(p => p.axe === 'radical').map(p => p.id);
  assert.deepEqual(options, radicales);
  assert.ok(options.includes('xanthism') && options.includes('horusian'));
  page.saisir('#camp-crise-philosophie', 'xanthism');
  page.saisir('#camp-crise-boon', 'psyker-prep');
  page.clic('[data-action="crise-de-foi"]');
  const camp = page.seance.etat.campagne;
  assert.equal(camp.patron.philosophie, 'xanthism', page.message());
  assert.equal(camp.influencePatron['astra-telepathica'], 1);
});

test('Contacts et mercenaires : le personnage est nommé, pas son identifiant', async () => {
  let c = C.ajouterContact(C.creerCampagne(), { nom: 'Ilse', factionId: 'administratum', persoId: 'alix', influence: 1 });
  c = C.ajouterHireling(c, { nom: 'Brute', type: 'hired-muscle', persoId: 'boris', loyaute: 0 });
  const page = await ongletCampagne(c);
  assert.match(page.$('.liste-contacts').textContent, /personnage Alix,/);
  assert.match(page.$('.liste-hirelings').textContent, /personnage Boris,/);
});

test('« Faction liée » du mercenaire : une seule option vide', async () => {
  const page = await ongletCampagne();
  const vides = page.doc.querySelectorAll('#camp-hire-faction option').filter(o => o.value === '');
  assert.equal(vides.length, 1);
});

test('Checklist de Subtilité : les cases se décochent après « Appliquer » (IPG p. 117)', async () => {
  const page = await ongletCampagne();
  page.clic('[data-action="activer-subtilite"][data-actif="1"]');
  page.saisir('#camp-sub-temoins', true);
  page.saisir('#camp-sub-preuves', true);
  page.clic('[data-action="appliquer-checklist-subtilite"]');
  assert.equal(page.seance.etat.campagne.subtilite.note, 8, page.message());
  assert.deepEqual(['temoins', 'preuves', 'positif'].map(q => page.$('#camp-sub-' + q).checked), [false, false, false]);
});

test('« Appliquer une consolidation réussie » remplace « Consolider l’Influence (sans dé) » (Core p. 232)', async () => {
  const page = await ongletCampagne();
  assert.equal(page.$('[data-action="consolider-influence"]').textContent, 'Appliquer une consolidation réussie');
});

test('Recherche d’archives, 10 naturel : le message nomme la case de relance ; cas extrême : le bon délai (MRG p. 108)', async () => {
  let c = C.ajusterInfluencePatron(C.definirPatron(C.creerCampagne(), { nom: 'P', faction: 'administratum' }), 'administratum', 3, 'test');
  c = C.ajusterInfluencePersonnelle(c, 'alix', 'administratum', 5, 'test');
  const page = await ongletCampagne(c);
  page.saisir('#camp-arch-faction', 'administratum');
  page.saisir('#camp-arch-perso', 'alix');
  page.saisir('#camp-arch-jet', '10');
  page.clic('#delai-recherche-archive');
  assert.match(page.message(), /remplissez aussi la case « 1d10 de relance \(si 10 naturel\) »/);
  page.saisir('#camp-arch-relance', '4');
  page.clic('#delai-recherche-archive');
  // 10 - 5 - 5 = 0 : quelques heures, prolongées de 4 jours.
  assert.match(page.message(), /= 0 -> 4 jour\(s\) \(quelques heures, prolongé de 4 jour\(s\) par un retard bureaucratique\)/);
  page.saisir('#camp-arch-jet', '3');
  page.clic('#delai-recherche-archive');
  assert.match(page.message(), /= -7 -> quelques heures\./);
});
