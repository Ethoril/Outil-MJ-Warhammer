// Lot RV6 : corrections de la recette v2 sur la Campagne (points V2-12 et V2-13).
// - Journal de campagne lisible : plus d'identifiant brut ni de booléen brut, pour chaque type
//   d'entrée (texteEntreeJournalCampagne, ui-campagne.js).
// - Résultat d'une Activité affiché (réussite/échec, jet, DR, palier) au lieu de « voir détail ».
// - Fiche Patron en français (devoir/motivation/comportement du livre en infobulle seulement,
//   Ordo sans identifiant brut) ; formulaire « Définir le Patron » avec Avantages/Handicaps des
//   listes du moteur.
// - Crise de foi (IPG p. 35) : Handicap « Crise de foi » ajoutable au formulaire, crise aboutie
//   avec Avantage et Handicap de remplacement choisis par le MJ (notés fiche + journal), refus
//   libellé en français (« le Handicap « Crise de foi » », plus l'identifiant anglais).
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import {
  creerCampagne, definirPatron, definirPatronPredefini, declencherCriseDeFoi,
  ajusterInfluencePatron, ajusterInfluencePersonnelle, ajouterContact, modifierInfluenceContact,
  degraderContactInactif, verifierErosionContacts, tirerEvenementEntreMissions,
  resoudreActiviteEntreMissions, ajouterHireling, ajusterLoyauteHireling,
  activerSubtilite, ajusterSubtilite, jaugerSubtilite, resoudreRequisitionInquisition,
  resoudreDebriefing, nomChampPatron, BOONS_PATRON, LIABILITIES_PATRON, PATRONS_INQUISITION_MJ
} from '../../../imperium/campagne.js';
import { texteEntreeJournalCampagne, LIBELLE_JOURNAL_CAMPAGNE, rendrePanneauCampagne } from '../../../imperium/ui-campagne.js';
import { creerReserve, ajouterProfil } from '../../../imperium/profils.js';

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
    }
  };
}

const PROFILS = [{ id: 'acolyte', nom: 'Acolyte' }];
const OPTS = c => ({ campagne: c, profils: PROFILS });

/** Construit une campagne dont le journal couvre chaque type d'entrée, et rend chaque ligne en français. */
function campagneComplete() {
  let c = creerCampagne();
  c = definirPatronPredefini(c); // entrées « patron » + « influence-patron » (motif patron-predefini:…)
  c = ajusterInfluencePatron(c, 'mechanicus', +1, 'service rendu');
  c = ajusterInfluencePersonnelle(c, 'acolyte', 'mechanicus', +1, 'service rendu');
  c = ajouterContact(c, { nom: 'Informateur', factionId: 'mechanicus', persoId: 'acolyte', influence: 1, role: 'informateur' });
  c = modifierInfluenceContact(c, c.contacts[0].id, -1, 'maladresse-consolider-influence');
  c = degraderContactInactif(c, c.contacts[0].id);
  c = verifierErosionContacts(c, { persoId: 'acolyte', factionId: 'mechanicus' }); // érosion : non
  c = tirerEvenementEntreMissions(c, { table: 'core', jet: 51 }); // « Faveurs rendues » (Core p. 230)
  c = resoudreActiviteEntreMissions(c, { activiteId: 'campagne-de-murmures', participant: { id: 'acolyte', competences: { 'Rapport (Charme)': 50 }, carac: { Soc: 30 } }, seuil: 50 }, desScriptes({ d100: [24] })).campagne; // réussite, DR +2
  c = resoudreActiviteEntreMissions(c, { activiteId: 'study-book', participant: { id: 'acolyte' } }, desScriptes()).campagne; // sans test (MRG p. 15)
  c = resoudreActiviteEntreMissions(c, { activiteId: 'consolider-influence', participant: { id: 'acolyte', competences: { Rapport: 50 }, carac: { Soc: 30 } }, factionId: 'mechanicus', seuil: 50 }, desScriptes({ d100: [80] })).campagne; // échec -> entrée consolider-influence
  c = ajouterHireling(c, { nom: 'Garde du corps', type: 'hired-muscle', persoId: 'acolyte', loyaute: 0 });
  c = ajusterLoyauteHireling(c, c.hirelings[0].id, +1, 'Paiement reçu à temps.');
  c = activerSubtilite(c, { actif: true, note: 8 });
  c = ajusterSubtilite(c, -1, 'checklist-subtilite'); // verrouillée : non
  c = activerSubtilite(c, { actif: true, note: 1 });
  c = ajusterSubtilite(c, +1, 'test'); // verrouillée : oui (IPG p. 122)
  c = jaugerSubtilite(c, { participant: { id: 'acolyte', competences: { 'Rapport (Enquête)': 50 }, carac: { Soc: 30 } }, seuil: 50 }, desScriptes({ d100: [30] })).campagne;
  c = resoudreRequisitionInquisition(c, { participant: { id: 'acolyte', competences: { Rapport: 50 }, carac: { Soc: 30 } }, factionId: 'mechanicus', seuil: 50, ressource: 'Navette' }, desScriptes({ d100: [70] })).campagne; // échec -> risque de Subtilité
  c = resoudreDebriefing(c, { participant: { id: 'acolyte', competences: { Rapport: 50 }, carac: { Soc: 30 } }, nbPreuves: 2, seuil: 50 }, desScriptes({ d100: [30] })).campagne;
  return c;
}

test('RV6 — journal de campagne : chaque type d’entrée rendu en français, sans identifiant ni booléen brut', () => {
  const c = campagneComplete();
  assert.ok(c.journal.length >= 15, `journal d’exemple complet (${c.journal.length} entrées)`);
  const textes = c.journal.map(l => ({ type: l.type, texte: texteEntreeJournalCampagne(l, OPTS(c)) }));
  for (const { type, texte } of textes) {
    assert.ok(LIBELLE_JOURNAL_CAMPAGNE[type], `type connu : ${type}`);
    assert.ok(!/\b(true|false)\b/.test(texte), `booléen brut dans « ${type} » : ${texte}`);
    assert.ok(!/(faction|activité|participant|personnage|contact|mercenaire|id) [a-z]+-[a-z-]+/.test(texte), `identifiant brut dans « ${type} » : ${texte}`);
    assert.ok(!/patron-(predefini|iggj):/.test(texte), `motif patron brut dans « ${type} » : ${texte}`);
  }
  const de = t => textes.find(x => x.type === t)?.texte ?? '';
  assert.match(de('patron'), /faction : Adeptus Administratum/);
  assert.match(de('influence-patron'), /Influence auprès de Adeptus Administratum : -2 \(Patron pré-tiré : Auditor Apsilon Decantus\)/);
  assert.match(de('influence-personnelle'), /Influence de Acolyte auprès de Adeptus Mechanicus : \+1 \(service rendu\)/);
  assert.match(de('contact'), /contact : Informateur/);
  assert.match(de('contact-influence'), /Informateur : -1 \(maladresse lors de la consolidation d’Influence \(Core p\. 232\)\)/);
  assert.match(de('contact-inactif'), /\(contact inactif \(IGG p\. 123\)\)/);
  assert.match(de('erosion'), /érosion : non/);
  assert.match(de('evenement'), /table : Livre de base · jet 51 · nom Faveurs rendues/);
  assert.doesNotMatch(de('evenement'), /id faveurs-rendues/);
  assert.match(de('hireling'), /mercenaire : Garde du corps/);
  assert.match(de('loyaute-hireling'), /mercenaire : Garde du corps/);
  const sub = textes.filter(t => /verrouillée : (oui|non)/.test(t.texte));
  assert.equal(sub.length, 2, 'les deux ajustements de Subtilité rendent « verrouillée » en oui/non');
  assert.match(de('requisition'), /faction : Adeptus Mechanicus/);
  assert.match(de('requisition'), /ressource Navette/);
  assert.match(de('requisition-risque-subtilite'), /participant : Acolyte/);
  assert.match(de('activite'), /activité : Campagne de murmures/);
  assert.match(de('activite'), /participant : Acolyte/);
});

test('RV6 — journal : résultat d’une Activité affiché (réussite/échec, jet, DR, palier), « sans test » sinon', () => {
  const c = campagneComplete();
  const textes = c.journal.map(l => texteEntreeJournalCampagne(l, OPTS(c)));
  const actAvecTest = textes.find(t => /activité : Campagne de murmures/.test(t));
  assert.match(actAvecTest, /résultat : réussite, jet 24, DR \+1, Réussite/);
  assert.doesNotMatch(actAvecTest, /voir détail/);
  const actSansTest = textes.find(t => /activité : Étudier un livre/.test(t));
  assert.match(actSansTest, /résultat : sans test/);
  // Échec aussi lisible (consolider-influence, jet 80 contre seuil 50).
  const actEchec = textes.find(t => /activité : Consolider l'Influence/.test(t));
  assert.match(actEchec, /résultat : échec, jet 80, DR -3, Échec impressionnant/);
});

test('RV6 — fiche Patron : noms français affichés, valeurs anglaises du livre en infobulle seulement, Ordo sans identifiant', () => {
  let reserve = creerReserve();
  reserve = ajouterProfil(reserve, { id: 'acolyte', nom: 'Acolyte', kind: 'PJ', role: 'troupe', camp: 'pj', taille: 'moyenne', vitesse: 'normale', carac: { CC: 30, CT: 30, F: 30, E: 40, Ag: 30, Int: 40, Per: 40, FM: 50, Soc: 40 }, competences: {}, armure: 0, armes: [], resolution: 3, destinMax: 3 });
  // Patron pré-tiré Decantus (MRG p. 123-124) : devoir/motivation du livre en anglais.
  const cDec = definirPatronPredefini(creerCampagne());
  const htmlDec = rendrePanneauCampagne({ reserve, campagne: cDec });
  assert.match(htmlDec, /Devoir : <span title="Tithe Prefectus \(Core p\. 18\)">Préfet de la dîme<\/span>/);
  assert.match(htmlDec, /Motivation : <span title="Materiel \(MRG p\. 124\)">Matériel<\/span> \(Core p\. 27\)/);
  assert.doesNotMatch(htmlDec, /Devoir : Tithe Prefectus/);
  assert.doesNotMatch(htmlDec, /Motivation : Materiel/);
  // Patron Inquisiteur pré-tiré (IGG p. 62-63) : comportement « Zealous », Ordo sans id brut.
  const fiche = PATRONS_INQUISITION_MJ[0]; // Ksenia Baek
  const cInq = definirPatron(creerCampagne(), {
    nom: fiche.nom, faction: fiche.faction, ordo: fiche.ordo, philosophie: fiche.philosophie,
    comportement: fiche.comportement, solde: fiche.solde, boons: [...fiche.boons], liabilities: [...fiche.liabilities], source: fiche.source
  });
  const htmlInq = rendrePanneauCampagne({ reserve, campagne: cInq });
  const ficheInq = htmlInq.slice(0, htmlInq.indexOf('<label>Patron pré-tiré'));
  assert.match(ficheInq, /Comportement : <span title="Zealous \(Core p\. 28\)">Zélé<\/span> \(Core p\. 28\)/);
  assert.doesNotMatch(ficheInq, /Comportement : Zealous/);
  assert.match(ficheInq, /<li class="ordo-nom">Ordo : <strong>Ordo Hereticus<\/strong> \(IPG p\. 26-28\)<\/li>/);
  assert.doesNotMatch(ficheInq, /ordo-hereticus/);
  // Traductions du moteur.
  assert.equal(nomChampPatron('devoir', 'Tithe Prefectus')?.nom, 'Préfet de la dîme');
  assert.equal(nomChampPatron('comportement', 'Zealous')?.nom, 'Zélé');
  assert.equal(nomChampPatron('motivation', 'Connaissance') ?? null, null, 'saisie libre non traduite');
});

test('RV6 — formulaire « Définir le Patron » : choix des Avantages et Handicaps dans les listes du moteur (Core p. 29-41)', () => {
  const html = rendrePanneauCampagne({ reserve: { profils: [] }, campagne: creerCampagne() });
  assert.match(html, /<select id="camp-patron-boons" multiple[^>]*>/);
  assert.match(html, /<select id="camp-patron-liabilities" multiple[^>]*>/);
  for (const b of BOONS_PATRON) assert.ok(html.includes(`value="${b.id}"`), `option Boon ${b.id}`);
  for (const l of LIABILITIES_PATRON) assert.ok(html.includes(`value="${l.id}"`), `option Liability ${l.id}`);
  assert.ok(html.includes('value="crisis-of-faith"'), 'le Handicap « Crise de foi » est sélectionnable (IPG p. 35)');
  // Formulaire crise de foi : Avantage et Handicap de remplacement au choix du MJ (IPG p. 35).
  assert.match(html, /<select id="camp-crise-boon">/);
  assert.match(html, /<select id="camp-crise-liability">/);
  const blocLiability = html.slice(html.indexOf('id="camp-crise-liability"'));
  assert.ok(!blocLiability.slice(0, 4000).includes('value="crisis-of-faith"'), '« Crise de foi » non reprenable, non proposé comme remplacement (IPG p. 35)');
});

test('RV6 — crise de foi aboutie (IPG p. 35) : remplaçant choisi par le MJ, noté sur la fiche et au journal', () => {
  const c = definirPatron(creerCampagne(), {
    nom: 'Inquisiteur Test', faction: 'inquisition', philosophie: 'thorian',
    boons: ['limitless-authority'], liabilities: ['crisis-of-faith']
  });
  const c2 = declencherCriseDeFoi(c, { nouvellePhilosophie: 'isstvanian', nouveauBoon: 'beacon-of-judgement', nouvelleLiability: 'enemy', factionGain: 'mechanicus' });
  // Fiche : Handicap retiré, Avantage et Handicap de remplacement ajoutés, Philosophie remplacée, axe basculé, Influence ajustée.
  assert.ok(!c2.patron.liabilities.includes('crisis-of-faith'));
  assert.ok(c2.patron.liabilities.includes('enemy'));
  assert.ok(c2.patron.boons.includes('beacon-of-judgement'));
  assert.equal(c2.patron.philosophie, 'isstvanian'); // Thorien -> Isstvanien, p. 35
  assert.equal(c2.patron.axe, 'radical'); // axe opposé, il suit la Philosophie (IPG p. 35)
  assert.equal(c2.influencePatron.inquisition, 1); // -1 Inquisition
  assert.equal(c2.influencePatron.mechanicus, 1); // +1 faction au choix
  // Journal : entrée « crise-de-foi » avec les remplaçants résolus en français.
  const j = c2.journal.at(-1);
  assert.equal(j.type, 'crise-de-foi');
  const texte = texteEntreeJournalCampagne(j, OPTS(c2));
  assert.match(texte, /axe avant puritain/);
  assert.match(texte, /axe après radical/);
  assert.match(texte, /Philosophie : Thorien → Isstvanien/);
  assert.match(texte, /Avantage ajouté : Phare de jugement/);
  assert.match(texte, /Handicap ajouté : Ennemi/);
  assert.match(texte, /faction gagnée : Adeptus Mechanicus/);
  // La fiche rendue par l’UI montre les remplaçants en français (la liste du formulaire, elle, porte les ids).
  const html = rendrePanneauCampagne({ reserve: { profils: [] }, campagne: c2 });
  const fiche = html.slice(0, html.indexOf('<label>Patron pré-tiré'));
  assert.match(fiche, /Phare de jugement/);
  assert.match(fiche, /Handicaps : Ennemi/);
  assert.doesNotMatch(fiche, /crisis-of-faith/);
});

test('RV6 — refus de crise de foi libellé en français : « le Handicap « Crise de foi » », sans identifiant anglais', () => {
  const avec = definirPatron(creerCampagne(), { nom: 'I', faction: 'inquisition', philosophie: 'thorian', liabilities: ['crisis-of-faith'] });
  const aboutie = declencherCriseDeFoi(avec, { nouvellePhilosophie: 'isstvanian' });
  assert.throws(() => declencherCriseDeFoi(aboutie, { nouvellePhilosophie: 'isstvanian' }), err => {
    assert.match(err.message, /le Handicap « Crise de foi » n'est pas sur la fiche du Patron/);
    assert.doesNotMatch(err.message, /crisis-of-faith/);
    return true;
  });
  assert.throws(() => declencherCriseDeFoi(avec, { nouvelleLiability: 'crisis-of-faith' }), err => {
    assert.match(err.message, /le Handicap « Crise de foi » ne peut pas être réattribué/);
    assert.doesNotMatch(err.message, /crisis-of-faith/);
    return true;
  });
});
