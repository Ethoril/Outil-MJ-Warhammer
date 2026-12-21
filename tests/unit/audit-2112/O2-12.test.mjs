// O2-12 : la liste « Mutations, Malignités… » ne suit pas le Participant choisi.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { pageImperium } from './page-imperium.helper.mjs';
import { RACINE } from './page-jeu.helper.mjs';
const { TABLE_MUTATIONS } = await import(RACINE + 'imperium/corruption.js');
after(() => setTimeout(() => process.exit(), 50));

test('choisir Alix montre la mutation d’Alix', async () => {
  const page = await pageImperium();
  const m = TABLE_MUTATIONS[0];
  page.seance.agir('mutation', e => ({ ...e, rencontre: { ...e.rencontre, participants: e.rencontre.participants.map(p => (p.id === 'alix' ? { ...p, mutations: [m.id] } : p)) } }), null);
  page.clic('[data-onglet="jouer"]');
  page.saisir('#corr-liste-cible', 'alix');
  page.clic('[data-onglet="jouer"]');
  assert.equal(page.$('#corr-liste-cible').value, 'alix', 'contrôle : Alix est choisie');
  const liste = page.$('.listes-corruption ul').textContent;
  assert.ok(liste.includes(m.nom), `attendu « ${m.nom} » ; affiché « ${liste.slice(0, 90)} »`);
});
