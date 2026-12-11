// Audit des blocages (11/12/2026), cas C1 : « Rendre les coups » par une cible sans arme de mêlée.
// Avant : l'attente était enregistrée puis sa résolution levait une TypeError (armes[undefined]) et le panneau plantait.
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { composerRencontre, attaquerMelee, participant } from '../../../cthulhu/rencontre.js';
import { creerReserve, ajouterArme, ajouterProfil } from '../../../cthulhu/profils.js';

const CARAC = { FOR: 50, CON: 60, TAI: 60, DEX: 60, APP: 50, INT: 70, POU: 60, EDU: 60 };
const aucunDe = { d100() { throw new Error('aucun dé attendu'); }, lancer() { throw new Error('aucun dé attendu'); } };

function rencontre() {
  let r = creerReserve();
  r = ajouterArme(r, { id: 'machette', nom: 'Machette', competence: 'Machette', des: '1D8', empalante: true, aImpact: true, type: 'melee' });
  r = ajouterProfil(r, { nom: 'Alice', kind: 'PJ', carac: CARAC, chance: 50, competences: { Machette: 50 }, armeMelee: 'machette' });
  r = ajouterProfil(r, { nom: 'Bruno', kind: 'PNJ', carac: CARAC, competences: { 'Corps à corps': 60, Esquive: 30 }, armeMelee: null });
  return composerRencontre(r, ['alice', 'bruno']);
}

test('rendre les coups sans arme de mêlée : refus clair, rien en attente, rien consommé', () => {
  const s = attaquerMelee(rencontre(), { attaquantId: 'alice', cibleId: 'bruno', mode: 'rendre' }, aucunDe);
  assert.equal(s.enAttente, null);
  assert.equal(s.journal.at(-1).type, 'erreur');
  assert.match(s.journal.at(-1).texte, /^Bruno n’a pas d’arme de mêlée pour rendre les coups/);
  assert.equal(participant(s, 'alice').attaquesRound, 0);
  assert.equal(participant(s, 'bruno').defensesRound, 0);
});
