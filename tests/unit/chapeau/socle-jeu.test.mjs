// Lot 7A : socle commun d'interface des pages de Cthulhu, d'Imperium et de L'Ombre (js/ui/socle-jeu.js).
// 1. Les fonctions portées par le socle ne sont redéfinies dans aucun app.js (une seule copie, partagée).
// 2. Après « Restaurer » une version précédente, l'écran repart propre comme après un import, dans les trois jeux :
//    formulaire de profil fermé, composition oubliée (vraie page, sous le mini DOM de tests/unit/audit-2112).
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ouvrir, RACINE } from '../audit-2112/page-jeu.helper.mjs';

after(() => setTimeout(() => process.exit(), 50)); // la page garde des minuteries (messages, liaison)

const JEUX = ['cthulhu', 'imperium', 'ombre'];

const DEPLACEES = [
  'esc', 'message', 'ajouterBoutonsLancer', 'lireChamps', 'bloquerSaisie', 'agir', 'jouer', 'jouerSaisi', 'confirmer',
  'garderChamps', 'rendreChamps', 'indicateurCarte', 'brancherCarte', 'rendreFichiers', 'rendreVersions', 'exporter',
  'importerFichier', 'demarrer', 'rendre', 'champsAVider'
];

for (const jeu of JEUX) {
  test(`${jeu}/app.js : aucune fonction du socle n'y est redéfinie, et la page passe par creerSocleJeu`, () => {
    const source = readFileSync(new URL(`${jeu}/app.js`, RACINE), 'utf8');
    for (const nom of DEPLACEES) {
      const definition = new RegExp(`(?:function\\s*\\*?\\s*${nom}\\s*\\(|(?:const|let|var)\\s+${nom}\\s*=)`);
      assert.ok(!definition.test(source), `${nom} est redéfini dans ${jeu}/app.js`);
    }
    assert.match(source, /import \{[^}]*\bcreerSocleJeu\b[^}]*\} from '\.\.\/js\/ui\/socle-jeu\.js'/);
    assert.match(source, /creerSocleJeu\(\{/);
    // Les clics communs passent par le socle : plus de branche « restaurer » propre au jeu.
    assert.doesNotMatch(source, /case 'restaurer'/);
  });
}

const attendre = async (condition, quoi) => {
  for (let i = 0; i < 400; i++) {
    if (condition()) return;
    await new Promise(r => setTimeout(r, 5));
  }
  assert.fail(`délai dépassé : ${quoi}`);
};

for (const jeu of JEUX) {
  test(`${jeu} : après « Restaurer », formulaire fermé et composition oubliée, comme après un import`, async () => {
    const page = await ouvrir(jeu);
    // Une version précédente à restaurer : « Tout effacer » (double clic) range la séance de départ.
    page.clic('[data-action="effacer"]');
    page.clic('[data-action="effacer"]');
    await attendre(() => page.message().startsWith('Séance effacée'), 'effacement');

    // Brouillon à l'écran : formulaire de profil ouvert et un profil mis dans la composition.
    page.clic('[data-action="nouveau-profil"]');
    assert.ok(page.doc.querySelector('#form-profil'), 'le formulaire est ouvert avant la restauration');
    const compo = page.doc.querySelector('[data-compo]');
    assert.ok(compo, 'la réserve de départ a au moins un profil à composer');
    const profil = compo.dataset.compo;
    page.saisir(`[data-compo="${profil}"]`, compo.type === 'checkbox' ? true : '2');
    page.clic('[data-action="nouveau-profil"]'); // redessine Préparer avec la composition en cours
    const avant = page.doc.querySelector(`[data-compo="${profil}"]`);
    assert.ok(avant.type === 'checkbox' ? avant.checked : avant.value === '2', 'la composition est à l’écran avant la restauration');

    page.clic('[data-action="versions"]');
    await attendre(() => page.doc.querySelector('[data-action="restaurer"]'), 'liste des versions');
    page.clic('[data-action="restaurer"]');
    await attendre(() => page.message() === 'Version précédente restaurée.', 'restauration');

    assert.equal(page.doc.querySelector('#form-profil'), null, 'le formulaire de l’ancienne séance est fermé');
    const apres = page.doc.querySelector(`[data-compo="${profil}"]`);
    assert.ok(apres, 'le profil composé est encore dans la réserve restaurée');
    assert.ok(apres.type === 'checkbox' ? !apres.checked : apres.value === '0', 'la composition de l’ancienne séance est oubliée');
    assert.ok(page.doc.querySelector('#versions').hidden, 'la liste des versions est refermée');
  });
}
