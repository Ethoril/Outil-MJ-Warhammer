import test from 'node:test';
import assert from 'node:assert/strict';
import { previewResolution } from '../../../js/core/resolution.js';
import { previewV5ImpaleProjectile } from '../../../js/core/v5-weapon-qualities.js';

// Audit 1.11 : un profil de bestiaire (attaque imprimée « Arc », aucune entrée `equipment`)
// subit un critique à distance avec Empaleuse : le projectile doit pouvoir être déduit
// de l'action elle-même, sinon le MJ choisit un projectile générique existant.

const bestiaryArcher = {
  id: 'gob', name: 'Gobelin archer', kind: 'Créature', camp: 'ennemi', zone: 'active', hp: 5, maxHp: 5,
  caracs: { CC: 30, CT: 45, F: 20, E: 30, Ag: 40 }, skills: [], talents: [], equipment: [], states: [],
  armor: { head: 0, body: 0, arms: 0, legs: 0 }, extensions: { v5: {} }
};
const victim = {
  id: 'pj', name: 'PJ', kind: 'PJ', camp: 'pj', zone: 'active', hp: 12, maxHp: 12,
  caracs: { CC: 40, CT: 30, F: 35, E: 40, Ag: 35 }, skills: [], talents: [], equipment: [], states: [],
  armor: { head: 0, body: 0, arms: 0, legs: 0 }, extensions: { v5: {} }
};

const arcAction = {
  id: 'arc-gob', type: 'attack', attr: 'CT', base: 45, name: 'Arc', damage: 3,
  qualities: [{ id: 'empaleuse' }], extensions: { v5: { kind: 'ranged' } }
};

test('1.11 — Empaleuse à distance sans équipement : le projectile générique est déduit du nom de l’action (Arc → flèche)', () => {
  const preview = previewResolution({
    resolutionId: 'audit-1-11-arc', actor: structuredClone(bestiaryArcher), target: structuredClone(victim),
    baseRevision: 0, round: 1, roll: 11, criticalRolls: { location: 2, effect: 80 },
    action: structuredClone(arcAction), v5: { kind: 'ranged' }, attackContext: { ranged: true }
  });
  assert.equal(preview.unresolved.some(text => /Empaleuse/u.test(text)), false,
    `le critique Empaleuse du bestiaire ne doit plus être bloqué : ${JSON.stringify(preview.unresolved)}`);
  assert.equal(preview.projectileLodging?.ammunitionType, 'fleche');
  assert.equal(preview.projectileLodging?.genericProjectile, true);
  assert.equal(preview.projectileLodging?.weaponId, 'action:arc-gob');
});

test('1.11 — Empaleuse : un nom d’action non déductible passe par le choix MJ d’un projectile générique existant', () => {
  const breath = { ...structuredClone(arcAction), id: 'souffle', name: 'Souffle empalant', detail: 'souffle corrosif' };
  const blocked = previewResolution({
    resolutionId: 'audit-1-11-souffle', actor: structuredClone(bestiaryArcher), target: structuredClone(victim),
    baseRevision: 0, round: 1, roll: 11, criticalRolls: { location: 2, effect: 80 },
    action: breath, v5: { kind: 'ranged' }, attackContext: { ranged: true }
  });
  assert.equal(blocked.projectileLodging, null, 'sans déduction possible ni choix MJ, le critique reste en attente (pas de blocage définitif)');
  const chosen = previewResolution({
    resolutionId: 'audit-1-11-souffle-choix', actor: structuredClone(bestiaryArcher), target: structuredClone(victim),
    baseRevision: 0, round: 1, roll: 11, criticalRolls: { location: 2, effect: 80 },
    action: breath, v5: { kind: 'ranged', context: { impaleProjectile: 'carreau' } }, attackContext: { ranged: true }
  });
  assert.equal(chosen.unresolved.some(text => /Empaleuse/u.test(text)), false,
    `le choix MJ d’un projectile générique doit débloquer : ${JSON.stringify(chosen.unresolved)}`);
  assert.equal(chosen.projectileLodging?.ammunitionType, 'carreau');
  assert.equal(chosen.projectileLodging?.ammunitionId, 'generic:gm:carreau');
});

test('1.11 — la table des projectiles génériques du module couvre les noms d’armes usuels du bestiaire', async () => {
  const module = await import('../../../js/core/v5-weapon-qualities.js');
  assert.ok(Array.isArray(module.V5_GENERIC_PROJECTILES) && module.V5_GENERIC_PROJECTILES.length >= 4,
    'le sélecteur MJ doit s’appuyer sur la table des projectiles génériques existante');
  assert.equal(module.deduceV5GenericProjectile('Arc'), 'fleche');
  assert.equal(module.deduceV5GenericProjectile('Arbalète'), 'carreau');
  assert.equal(module.deduceV5GenericProjectile('Canon pivotant (avec balles)'), 'balle');
  assert.equal(module.deduceV5GenericProjectile('Arquebuse'), '', 'hors table : le MJ choisit alors un projectile générique dans le sélecteur');
  assert.equal(module.deduceV5GenericProjectile('Javelot'), 'arme-lancee');
  assert.equal(module.deduceV5GenericProjectile('Souffle corrosif'), '');
  // Le niveau bas reste inchangé : sans identifiant d'arme ni munition, toujours bloqué.
  assert.equal(previewV5ImpaleProjectile({ qualities: ['empaleuse'], ranged: true, critical: true, participantId: 't' }).ready, false);
});

test('1.11 — le critique au javelot s’applique sans projectile fiché', () => {
  const preview = previewResolution({
    resolutionId: 'audit-1-11-javelot', actor: structuredClone(bestiaryArcher), target: structuredClone(victim),
    baseRevision: 0, round: 1, roll: 11, criticalRolls: { location: 2, effect: 80 },
    action: { ...arcAction, id: 'javelot', name: 'Javelot' }, v5: { kind: 'ranged' }, attackContext: { ranged: true }
  });
  assert.deepEqual(preview.unresolved, []);
  assert.ok(preview.critical?.items?.length, 'le critique est bien résolu');
  assert.equal(preview.projectileLodging, null);
  const ball = previewV5ImpaleProjectile({
    qualities: ['empaleuse'], ranged: true, critical: true, participantId: 'pj', weaponId: 'action:canon', weaponName: 'Canon'
  });
  assert.equal(ball.lodgedProjectile?.removal, 'surgery');
});
