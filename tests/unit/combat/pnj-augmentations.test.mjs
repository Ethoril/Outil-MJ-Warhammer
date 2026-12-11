import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { previewResolution } from '../../../js/core/resolution.js';
import { buildParticipantFromBestiary } from '../../../js/core/bestiary-profiles.js';
import { defenseOptions } from '../../../js/ui/resolution-panel.js';

// Dieter Schmiedehammer, L28 p.116 : profil imprimé, valeurs finales, aucune augmentation.
const library = JSON.parse(readFileSync(new URL('../../../js/data/bestiary/L28.json', import.meta.url), 'utf8')).profiles;
const dieter = buildParticipantFromBestiary('E0-P-1034', { library, camp: 'ennemi', idFactory: () => 'dieter' });
const attacker = { id: 'elysia', name: 'Elysia', hp: 11, caracs: { CC: 62, F: 40, E: 28, Ag: 45, I: 58 }, states: [], skills: [] };
const attack = { id: 'lance', type: 'attack', note: 'Lance (2M)', base: 82, attr: 'CC', damage: 8, qualities: [] };
const BLOCK = /augmentations de cette compétence avancée|compétence avancée ne peut pas être testée/i;

test('PNJ — une compétence avancée imprimée (valeur finale) se défend sans demander d’augmentations', () => {
  const option = defenseOptions(dieter, []).find(o => o.statLabel === 'Corps à corps (Deux mains)');
  assert.ok(option, 'option de défense Deux mains proposée');
  const result = previewResolution({ actor: attacker, target: dieter, action: attack, defense: { ...option, label: option.statLabel, roll: 80 }, roll: 8, baseRevision: 0 });
  assert.equal(result.unresolved.some(text => BLOCK.test(text)), false, result.unresolved.join(' | '));
});

test('PNJ — un Test de compétence avancée imprimée ne demande pas d’augmentations', () => {
  const skill = dieter.skills.find(s => s.name === 'Corps à corps (Escrime)');
  const action = { id: 'escrime', type: 'skill', note: skill.name, base: skill.total, attr: 'CC', extensions: { fiche: { skillId: skill.id } } };
  const result = previewResolution({ actor: dieter, target: attacker, action, roll: 40, baseRevision: 0 });
  assert.equal(result.unresolved.some(text => BLOCK.test(text)), false, result.unresolved.join(' | '));
});
