// Modules communs du chapeau (multi-jeux, lot L2, plan §2) : la liste est déclarée ici, et la fermeture d'imports
// (statiques, réexports et `import()` dynamiques) de chacun reste dans la liste. C'est ce test qui tient lieu de déplacement physique des fichiers.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');

/** Plan §2 (tableau « Périmètre du chapeau »), plus le sélecteur de jeu ajouté par le lot L2. */
const MODULES_COMMUNS = Object.freeze([
  'js/core/persistence.js', 'js/core/safe-storage.js', 'js/core/commands.js', 'js/core/history.js',
  'js/core/participant-camp.js', 'js/core/token-library-path.js', 'js/core/bestiary-folder-tree.js',
  'js/core/scene-events.js', 'js/core/auth-errors.js',
  'js/ui/bus.js', 'js/ui/dom.js', 'js/ui/toast.js', 'js/ui/messages.js', 'js/ui/status-summary.js', 'js/ui/map-link-indicator.js',
  'js/ui/theme.js', 'js/ui/side-panel.js',
  'js/core/suivi-sauvegarde.js', 'js/core/seance-locale.js', 'js/ui/sortie-sure.js', 'js/ui/recherche-mise-a-jour.js',
  'js/data/donnees-communes.js',
  // Liste commune des effets de la carte, et rattachement des données de chaque jeu.
  'js/data/effets-communs.js', 'js/core/rattachement-effets.js',
  'js/core/map-link-protocol.js', 'js/core/jeux.js', 'js/ui/selecteur-jeu.js',
  // Auras sur la carte (contrat de liaison §10.2) : moteur, fenêtre et auras du livre, communs aux quatre jeux.
  'js/core/auras-carte.js', 'js/ui/auras-carte.js', 'js/data/auras-livres.js',
  // Porte de connexion des jeux (10/12/2026) : le même compte Google que Warhammer, SDK embarqué.
  'js/core/connexion-requise.js', 'js/core/firebase-config.js', 'vendor/firebase/firebase-app.js', 'vendor/firebase/firebase-auth.js',
  // Socle commun d’interface des pages de Cthulhu, d’Imperium et de L’Ombre (lot 7A) et saisie commune des dés.
  // Synchronisation de ces trois jeux entre postes (lot 8).
  'js/core/synchro-jeux.js', 'js/core/depot-jeux.js', 'js/ui/synchro-jeu.js', 'js/version.js', 'vendor/firebase/firebase-database.js',
  'js/ui/socle-jeu.js', 'js/ui/socle-jeu.css', 'js/ui/socle-ecran.js', 'js/ui/socle-ecran.css', 'js/core/saisie-commune.js',
  // Zone de dés saisis et journal, communs à Cthulhu et à L’Ombre (lot 1 de la refonte d’Imperium).
  'js/ui/zone-des.js', 'js/ui/journal.js'
]);

function fermeture(entree) {
  const vus = new Set(), file = [join(ROOT, entree)];
  while (file.length) {
    const fichier = file.pop();
    const source = readFileSync(fichier, 'utf8');
    const specifieurs = [...source.matchAll(/(?:import|export)\s[^'"]*?from\s*['"]([^'"]+)['"]|import\s*\(\s*['"]([^'"]+)['"]\s*\)|import\s*['"]([^'"]+)['"]/g)]
      .map(m => m[1] ?? m[2] ?? m[3]).filter(spec => spec.startsWith('.'));
    for (const spec of specifieurs) {
      const cible = resolve(dirname(fichier), spec);
      assert.ok(existsSync(cible), `import introuvable : ${spec} dans ${relative(ROOT, fichier)}`);
      const cle = relative(ROOT, cible).replaceAll('\\', '/');
      if (!vus.has(cle)) { vus.add(cle); file.push(cible); }
    }
  }
  return [...vus].sort();
}

test('la liste des modules communs : fichiers existants, sans doublon, figée', () => {
  assert.ok(Object.isFrozen(MODULES_COMMUNS));
  assert.equal(new Set(MODULES_COMMUNS).size, MODULES_COMMUNS.length);
  for (const chemin of MODULES_COMMUNS) assert.ok(existsSync(join(ROOT, chemin)), `${chemin} existe`);
});

for (const module of MODULES_COMMUNS) {
  test(`fermeture d’imports de ${module} : reste dans la liste des modules communs`, () => {
    const dehors = fermeture(module).filter(chemin => !MODULES_COMMUNS.includes(chemin));
    assert.deepEqual(dehors, [], `${module} importe hors du chapeau : ${dehors.join(', ')}`);
  });
}

// Une seule passe, chaînes gardées : un « // » dans une chaîne n’avale pas le code qui suit.
const sansCommentaires = src => src.replace(/('(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*`)|\/\*[\s\S]*?\*\/|\/\/.*$/gm, '$1');

test('CA9 : socle-ecran, zone-des et journal ne testent jamais le nom du jeu (hors commentaires)', () => {
  for (const chemin of ['js/ui/socle-ecran.js', 'js/ui/zone-des.js', 'js/ui/journal.js']) {
    const code = sansCommentaires(readFileSync(join(ROOT, chemin), 'utf8')).replace(/[nN]ombre/g, '');
    assert.doesNotMatch(code, /imperium|cthulhu|ombre|warhammer|wfrp/i, `${chemin} cite un nom de jeu`);
    assert.doesNotMatch(code, /core\/jeux\.js/, `${chemin} importe js/core/jeux.js`);
  }
});

test('le registre des jeux et le sélecteur ne chargent aucune règle d’un jeu', () => {
  assert.deepEqual(fermeture('js/core/jeux.js'), []);
  assert.deepEqual(fermeture('js/ui/selecteur-jeu.js'), ['js/core/jeux.js']);
});
