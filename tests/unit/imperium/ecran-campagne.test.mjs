// Écran Campagne d'Imperium (docs/specs/refonte-imperium/spec.md, § 3 bis, lot 8) : fonctions pures de imperium/ecran-campagne.js.
// Les dix cartes, le détail lu dans l'état, la marque de « Tables du MJ », chaque rendu de bloc de ui-campagne.js placé une fois et une seule.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { ajouterProfil } from '../../../imperium/profils.js';
import { etatDeDepart } from '../../../imperium/seance.js';
import * as C from '../../../imperium/campagne.js';
import * as U from '../../../imperium/ui-campagne.js';
import * as E from '../../../imperium/ecran-campagne.js';

const carac = { CC: 30, CT: 30, F: 30, E: 40, Ag: 30, Int: 40, Per: 40, FM: 50, Soc: 40 };
const pj = { kind: 'PJ', camp: 'pj', taille: 'moyenne', vitesse: 'normale', armure: 2, resolution: 2, destinMax: 3, carac, armes: [], competences: {} };
let reserve = etatDeDepart().reserve;
reserve = ajouterProfil(reserve, { ...pj, id: 'acolyte', nom: 'Acolyte', source: 'test' });
reserve = ajouterProfil(reserve, { ...pj, id: 'psy', nom: 'Psyker', source: 'test' });
const neuve = () => ({ reserve, campagne: null });
const remplie = () => {
  let c = C.definirPatronPredefini(C.creerCampagne(), C.PATRONS_PREDEFINIS[0].id);
  for (let i = 0; i < 4; i++) c = C.ajouterContact(c, { nom: `Contact ${i + 1}`, factionId: C.FACTIONS_IMPERIUM[0].id, persoId: 'acolyte', influence: 1, role: '' });
  c = C.ajouterHireling(c, { nom: 'Garde', type: C.TARIFS_HIRELINGS[0].id, factionId: null, persoId: 'acolyte', loyaute: 1, role: '' });
  c = C.activerSubtilite(c, { actif: true, note: 7 });
  c = { ...c, evenements: [{ id: 'e1', nom: 'Un événement', table: 'core', jet: 12 }, { id: 'e2', nom: 'Un autre', table: 'core', jet: 40 }] };
  return { reserve, campagne: c };
};
const carte = (cartes, bloc) => cartes.find(c => c.bloc === bloc);
const balises = html => [...html.matchAll(/<(?:fieldset|details) class="([^"]+)"/g)].map(m => m[1]).sort();
const ids = html => [...html.matchAll(/ id="([^"]+)"/g)].map(m => m[1]).sort();

test('dix cartes, dans l’ordre de la spec, une par bloc', () => {
  const cartes = E.cartesCampagne(neuve(), {});
  assert.deepEqual(cartes.map(c => c.bloc), ['patron', 'influence', 'contacts', 'subtilite', 'mercenaires', 'requisition', 'tables', 'evenements', 'activites', 'archives']);
  assert.deepEqual(cartes.map(c => c.titre), ['Patron', 'Influence', 'Contacts', 'Subtilité', 'Mercenaires', 'Réquisition et débriefing', 'Tables du MJ', 'Événements', 'Activités', 'Archives et tarifs']);
  assert.deepEqual(E.BLOCS_CAMPAGNE, cartes.map(c => c.bloc));
  assert.ok(cartes.every(c => c.detail), 'chaque carte dit quelque chose');
});

test('le détail est lu dans l’état : Patron ou « aucun », nombres, Subtilité', () => {
  const n = E.cartesCampagne(neuve(), {});
  assert.equal(carte(n, 'patron').detail, 'aucun');
  assert.match(carte(n, 'contacts').detail, /^0 contact/);
  assert.match(carte(n, 'mercenaires').detail, /^0 mercenaire/);
  assert.match(carte(n, 'evenements').detail, /^0 événement/);
  assert.match(carte(n, 'subtilite').detail, /inactive/);
  const p = E.cartesCampagne(remplie(), {});
  assert.equal(carte(p, 'patron').detail, C.PATRONS_PREDEFINIS[0].nom);
  assert.match(carte(p, 'contacts').detail, /^4 contacts/);
  assert.match(carte(p, 'mercenaires').detail, /^1 mercenaire(?!s)/);
  assert.match(carte(p, 'evenements').detail, /^2 événements/);
  assert.match(carte(p, 'subtilite').detail, /7/);
  assert.ok(!/inactive/.test(carte(p, 'subtilite').detail));
});

test('la marque de « Tables du MJ » tient tant qu’un tirage attend « Donner au Patron »', () => {
  assert.equal(carte(E.cartesCampagne(neuve(), {}), 'tables').marque, undefined);
  assert.equal(carte(E.cartesCampagne(neuve(), { tiragePatron: null }), 'tables').marque, undefined);
  assert.equal(carte(E.cartesCampagne(neuve(), { tiragePatron: {} }), 'tables').marque, undefined);
  assert.equal(carte(E.cartesCampagne(neuve(), { tiragePatron: { boon: 'x' } }), 'tables').marque, true);
  assert.equal(carte(E.cartesCampagne(neuve(), { tiragePatron: { liability: 'y' } }), 'tables').marque, true);
  assert.equal(E.cartesCampagne(neuve(), { tiragePatron: { boon: 'x' } }).filter(c => c.marque).length, 1);
  const html = E.barreCampagneHtml(E.cartesCampagne(neuve(), { tiragePatron: { boon: 'x' } }));
  assert.equal([...html.matchAll(/marque-propose/g)].length, 1);
  assert.match(html, /<button data-propose[^>]*data-choisir-bloc="tables"/);
  assert.equal(E.barreCampagneHtml(E.cartesCampagne(neuve(), {})).includes('marque-propose'), false);
});

test('chaque rendu de bloc de ui-campagne.js est placé une fois et une seule', () => {
  const source = readFileSync(fileURLToPath(new URL('../../../imperium/ui-campagne.js', import.meta.url)), 'utf8');
  const rendus = [...source.matchAll(/^export function (rendre\w+)/gm)].map(m => m[1]).filter(n => n !== 'rendrePanneauCampagne');
  assert.equal(rendus.length, 12);
  const places = Object.values(E.RENDUS_PAR_BLOC).flat();
  assert.deepEqual([...places].sort(), [...rendus].sort());
  assert.deepEqual(Object.keys(E.RENDUS_PAR_BLOC), E.BLOCS_CAMPAGNE);
  for (const nom of places) assert.equal(typeof U[nom], 'function', nom);
});

test('les blocs contiennent exactement ce que rendrePanneauCampagne contient : mêmes fieldset, mêmes identifiants, une fois chacun', () => {
  for (const etat of [neuve(), remplie()]) {
    const ui = { tiragePatron: { boon: 'x' } };
    const blocs = E.blocsCampagneHtml(etat, ui);
    assert.equal([...blocs.matchAll(/data-bloc="/g)].length, 10);
    const ancien = U.rendrePanneauCampagne(etat, ui);
    assert.deepEqual(balises(blocs), balises(ancien).filter(c => c !== 'panneau-campagne')); // le cadre est posé par ecranCampagneHtml
    assert.deepEqual(ids(blocs.replace(/ data-bloc="[^"]*"/g, '')), ids(ancien));
    const tous = ids(blocs);
    assert.deepEqual(tous, [...new Set(tous)], 'aucun identifiant en double');
  }
});

test('chaque carte a son bloc et inversement', () => {
  const blocs = E.blocsCampagneHtml(neuve(), {});
  const cartes = E.barreCampagneHtml(E.cartesCampagne(neuve(), {}));
  assert.deepEqual([...blocs.matchAll(/data-bloc="([^"]+)"/g)].map(m => m[1]), E.BLOCS_CAMPAGNE);
  assert.deepEqual([...cartes.matchAll(/data-choisir-bloc="([^"]+)"/g)].map(m => m[1]), E.BLOCS_CAMPAGNE);
});

test('bloc choisi : Patron par défaut, un nom inconnu se lit comme le défaut', () => {
  assert.equal(E.blocDeCampagne({}), 'patron');
  assert.equal(E.blocDeCampagne({ blocCampagne: 'contacts' }), 'contacts');
  assert.equal(E.blocDeCampagne({ blocCampagne: 'melee' }), 'patron');
  assert.equal(E.blocDeCampagne(undefined), 'patron');
});

test('trois zones : centre, droite, bas, avec les classes et data-zone du socle', () => {
  const html = E.ecranCampagneHtml(remplie(), { blocCampagne: 'influence' });
  assert.deepEqual([...html.matchAll(/<section class="(zone-\w+)" data-zone="(\w+)"/g)].map(m => [m[1], m[2]]),
    [['zone-centre', 'centre'], ['zone-droite', 'droite'], ['zone-bas', 'bas']]);
  assert.ok(html.includes('id="carte-campagne"') && html.includes('class="panneau-campagne"'));
  assert.equal([...html.matchAll(/id="journal-campagne"/g)].length, 1);
  const vide = E.ecranCampagneHtml(neuve(), {});
  assert.equal([...vide.matchAll(/id="journal-campagne"/g)].length, 0, 'sans journal : l’avis, pas de liste');
  assert.match(vide, /Aucune entrée pour l’instant/);
});

test('journal de campagne : une ligne par entrée, libellé du type et texte français', () => {
  const etat = remplie();
  const html = E.journalCampagneHtml(etat.campagne, etat.reserve.profils);
  assert.ok(etat.campagne.journal.length > 0);
  assert.equal([...html.matchAll(/<li class="j-/g)].length, etat.campagne.journal.length);
  assert.ok(html.includes('id="t-journal-campagne"') && html.includes('id="journal-campagne"'));
  assert.ok(html.includes(U.LIBELLE_JOURNAL_CAMPAGNE.patron));
});
