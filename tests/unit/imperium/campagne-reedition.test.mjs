// Réédition du Patron et changements de Subtilité sans rejouer la création de campagne.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as C from '../../../imperium/campagne.js';

test('la modification du Patron garde les ajustements, la source et les champs hors formulaire', () => {
  const camp = C.ajusterInfluencePatron(C.definirPatronPredefini(C.creerCampagne()), 'mechanicus', 1, 'accord');
  camp.patron.autre = 'champ ancien';
  const suivant = C.modifierPatron(camp, { notes: 'audience' });
  assert.deepEqual(suivant.patron, { ...camp.patron, notes: 'audience' });
  assert.deepEqual(suivant.influencePatron, camp.influencePatron);
  assert.notEqual(camp.patron.notes, 'audience');
  assert.equal(suivant.journal.length, camp.journal.length + 1);
  assert.equal(C.modifierPatron(suivant, {}), suivant, 'pas de commande vide');
  assert.throws(() => C.modifierPatron(camp, { nom: ' ' }), /nom/);
  const nouveau = C.definirPatron(suivant, { nom: 'Vane', faction: 'inquisition' });
  assert.equal(nouveau.patron.source, '');
  assert.deepEqual(nouveau.influencePatron, { inquisition: 2 });
});

test('la réédition après crise conserve les choix, un changement volontaire de Philosophie actualise son axe', () => {
  const initial = C.definirPatron(C.creerCampagne(), {
    nom: 'Pia', faction: 'inquisition', philosophie: 'thorian', liabilities: ['crisis-of-faith']
  });
  const crise = C.declencherCriseDeFoi(initial, {
    nouvellePhilosophie: 'isstvanian', factionGain: 'mechanicus', nouveauBoon: 'beacon-of-judgement', nouvelleLiability: 'enemy'
  });
  const modifie = C.modifierPatron(crise, { notes: 'après la crise' });
  assert.deepEqual(modifie.patron, { ...crise.patron, notes: 'après la crise' });
  assert.deepEqual(modifie.influencePatron, crise.influencePatron);
  assert.throws(() => C.declencherCriseDeFoi(modifie, {}), /Crise de foi/);
  const changement = C.modifierPatron(modifie, { philosophie: 'thorian' });
  assert.equal(changement.patron.axe, 'puritain');
  const sans = C.modifierPatron(changement, { philosophie: '' });
  assert.equal(sans.patron.philosophie, undefined);
  assert.equal(sans.patron.axe, undefined);
});

test('une Subtilité inactive laisse le même état, la note reste disponible pour la réactivation', () => {
  const debut = C.creerCampagne();
  const depense = C.appliquerChecklistSubtilite(C.activerSubtilite(debut, { note: 8 }), { temoins: true, preuves: true });
  const pause = C.activerSubtilite(depense, { actif: false });
  assert.deepEqual(pause.subtilite, { actif: false, note: 6 });
  for (const camp of [debut, pause]) {
    assert.equal(C.appliquerChecklistSubtilite(camp, { temoins: true }), camp);
    assert.equal(C.jaugerSubtilite(camp).campagne, camp);
  }
  assert.deepEqual(C.activerSubtilite(pause).subtilite, { actif: true, note: 6 });
  assert.deepEqual(C.activerSubtilite(pause, { note: 9 }).subtilite, { actif: true, note: 9 });
});
