import test from 'node:test';
import assert from 'node:assert/strict';
import { applyResolution, previewResolution } from '../../../js/core/resolution.js';
import { planMountedAttack } from '../../../js/core/v5-mounted-combat.js';

const v5ReachRank = async () => (await import('../../../js/core/v5-mounted-combat.js')).v5ReachRank;
const mountedCombatInputsRequired = async () => (await import('../../../js/ui/resolution-panel.js')).mountedCombatInputsRequired;

// Audit 1.23 : (a) Empêtré sans arme durable dans `equipment` (action seule comme lien),
// (b) allonge d'arme vide/« Variable »/« Personnel » en combat monté (repli sur le sélecteur
// d'allonge existant du MJ, aucun rang inventé), (c) mountedSizeChoices affiché dès que
// l'aperçu signale une taille manquante, même hors mêlée+Cavalerie.

const person = (id, extra = {}) => ({
  id, name: id, kind: 'PJ', camp: id === 'a' ? 'pj' : 'ennemi', zone: 'active', initiative: 50,
  hp: 20, maxHp: 20, caracs: { CC: 60, CT: 40, F: 40, E: 40, Ag: 40 }, skills: [], talents: [],
  equipment: [], states: [], armor: { head: 0, body: 0, arms: 0, legs: 0 }, extensions: { v5: {} }, ...extra
});
const horse = () => ({ id: 'horse', kind: 'Créature', zone: 'active', size: 'large', caracs: { F: 50 }, traits: [], states: [] });
const mountedRider = (extra = {}) => person('t', { extensions: { v5: { mounted: true, mountId: 'horse' } }, ...extra });
const meleeAttack = weaponId => ({ id: 'atk-1', type: 'attack', attr: 'CC', base: 60, damage: 4, extensions: { fiche: { equipmentId: weaponId } } });

test('1.23a — Inflige (Empêtré) sans exemplaire durable : l’action elle-même sert de lien d’arme', () => {
  const netThrower = person('a', { kind: 'Créature' });
  const net = { id: 'filet-1', type: 'attack', attr: 'CT', base: 60, name: 'Filet', damage: 2,
    qualities: [{ id: 'inflige', parameter: 'Empêtré 35' }], extensions: { v5: { kind: 'ranged' } } };
  const preview = previewResolution({
    resolutionId: 'audit-1-23a', actor: netThrower, target: person('t'), baseRevision: 0, round: 1, roll: 11,
    action: structuredClone(net), v5: { kind: 'ranged' }, attackContext: { ranged: true }
  });
  assert.equal(preview.unresolved.some(text => /Empêtré : relier/u.test(text)), false,
    `sans arme durable, l’action nommée doit pouvoir porter le lien Empêtré : ${JSON.stringify(preview.unresolved)}`);
  assert.equal(preview.entanglement?.weaponId, 'action:filet-1');
  assert.equal(preview.entanglement?.weaponLocked, false, 'rien à verrouiller dans un inventaire inexistant');
});

test('1.23b — allonge « Variable »/vide en combat monté : le MJ choisit l’allonge via le sélecteur existant (context.weaponReach)', async () => {
  const v5ReachRankFn = await v5ReachRank();
  for (const reach of ['Variable', '']) {
    const attacker = person('a', { size: 'small', equipment: [{ id: 'w1', kind: 'weapon', name: 'Lance', category: 'Corps à corps', reach, keywords: [] }] });
    const rider = mountedRider();
    const roster = [attacker, rider, horse()];
    const blocked = previewResolution({ resolutionId: `audit-1-23b-${reach || 'vide'}`, actor: attacker, target: rider, baseRevision: 0, round: 1, roll: 11,
      action: structuredClone(meleeAttack('w1')), v5: { kind: 'melee' }, v5State: { participants: roster } });
    assert.ok(blocked.unresolved.some(text => /Allonge de l’arme requise/u.test(text)),
      `allonge ${JSON.stringify(reach)} inconnue : le blocage doit signaler le sélecteur d’allonge, pas un mur : ${JSON.stringify(blocked.unresolved)}`);
    const chosen = previewResolution({ resolutionId: `audit-1-23b-choix-${reach || 'vide'}`, actor: attacker, target: rider, baseRevision: 0, round: 1, roll: 11,
      action: structuredClone(meleeAttack('w1')), v5: { kind: 'melee', context: { weaponReach: 'Longue' } }, v5State: { participants: roster } });
    assert.equal(chosen.unresolved.some(text => /Allonge de l’arme requise/u.test(text)), false,
      `le choix MJ d’allonge « Longue » doit débloquer l’attaque sur cavalier protégé : ${JSON.stringify(chosen.unresolved)}`);
    assert.equal(chosen.mountedCombat?.disadvantageSources?.length ?? 0, 0, 'allonge Longue = plus de Désavantage de cavalier protégé');
  }
  // « Personnel » est un rang connu (comme « Personnelle » déjà accepté) : rang 0, jamais un mur.
  assert.equal(v5ReachRankFn('Personnel'), 0);
  const attacker = person('a', { size: 'small', equipment: [{ id: 'w1', kind: 'weapon', name: 'Dague', category: 'Corps à corps', reach: 'Personnel', keywords: [] }] });
  const rider = mountedRider();
  const preview = previewResolution({ resolutionId: 'audit-1-23b-personnel', actor: attacker, target: rider, baseRevision: 0, round: 1, roll: 11,
    action: structuredClone(meleeAttack('w1')), v5: { kind: 'melee' }, v5State: { participants: [attacker, rider, horse()] } });
  assert.equal(preview.unresolved.some(text => /Allonge de l’arme requise/u.test(text)), false,
    `« Personnel » doit être traité comme une allonge connue (rang 0) : ${JSON.stringify(preview.unresolved)}`);
  assert.ok(preview.mountedCombat?.disadvantageSources?.some(row => row.id === 'mounted:protected-rider'));
});

test('1.23b — planMountedAttack : rang d’allonge inconnu = null (le MJ tranche, aucun rang inventé)', async () => {
  const v5ReachRankFn = await v5ReachRank();
  assert.equal(v5ReachRankFn('Variable'), null);
  assert.equal(v5ReachRankFn(''), null);
  assert.equal(v5ReachRankFn('Longue'), 1);
  assert.equal(v5ReachRankFn('Très longue'), 2);
  assert.equal(v5ReachRankFn('Massive'), 3);
  assert.equal(v5ReachRankFn('Courte'), 0);
  const rider = mountedRider({ size: 'average' });
  const attacker = person('a', { size: 'small' });
  const plan = planMountedAttack({ actor: attacker, target: rider, targetMount: horse(), weapon: { category: 'Corps à corps', reach: 'Variable' }, kind: 'melee' });
  assert.ok(plan.unresolved.some(text => /Allonge de l’arme requise/u.test(text)));
});

test('1.23c — mountedSizeChoices affiché dès que l’aperçu signale une taille manquante, même en attaque à distance', async () => {
  const inputsRequired = await mountedCombatInputsRequired();
  const rider = mountedRider({ size: null });
  const attacker = person('a', { size: 'small' });
  const blindHorse = { ...horse(), size: null };
  // Aperçu réel : filet à distance retenu sur cavalier dont la monture a une taille supposée.
  const preview = previewResolution({ resolutionId: 'audit-1-23c', actor: attacker, target: rider, baseRevision: 0, round: 1, roll: 11,
    action: { id: 'filet-1', type: 'attack', attr: 'CT', base: 60, name: 'Filet', damage: 2,
      qualities: [{ id: 'inflige', parameter: 'Empêtré 35' }], extensions: { v5: { kind: 'ranged' } } },
    v5: { kind: 'ranged', context: { mountedRideScore: 55, mountedRideRoll: 25, mountedForceRolls: { holder: 20, rider: 50 } } },
    attackContext: { ranged: true }, v5State: { participants: [attacker, rider, blindHorse] } });
  assert.ok(preview.unresolved.some(text => /taille/i.test(text)), `l’aperçu doit signaler la taille manquante : ${JSON.stringify(preview.unresolved)}`);
  // L’interface doit alors rendre les sélecteurs de taille même hors mêlée+Cavalerie.
  const inputs = inputsRequired({ type: 'attack', kind: 'ranged', actor: attacker, target: rider, preview });
  assert.equal(inputs.sizeChoices, true, 'les listes mountedSizeChoices doivent être rendues pour cette attaque à distance');
  // Et le sélecteur d’allonge quand l’aperçu réclame l’allonge contre cavalier protégé.
  const reachPreview = { unresolved: ['Allonge de l’arme requise pour attaquer un cavalier protégé par sa monture.'] };
  assert.equal(inputsRequired({ type: 'attack', kind: 'melee', actor: attacker, target: rider, preview: reachPreview }).reachSelect, true,
    'le sélecteur d’allonge existant doit être proposé contre un cavalier protégé');
  // Sans signal ni monture, rien n’est rendu de plus.
  assert.deepEqual(inputsRequired({ type: 'attack', kind: 'melee', actor: person('x'), target: person('y'), preview: { unresolved: [] } }),
    { sizeChoices: false, reachSelect: false });
});

test('1.23 — un même filet sans inventaire reste inutilisable jusqu’à sa libération', () => {
  const holder = person('a', { kind: 'Créature' });
  const first = person('t');
  const second = person('u');
  const net = { id: 'filet-1', type: 'attack', attr: 'CT', base: 60, name: 'Filet', damage: 2,
    qualities: [{ id: 'inflige', parameter: 'Empêtré 35' }], extensions: { v5: { kind: 'ranged' } } };
  const attack = (target, participants, id) => previewResolution({
    resolutionId: id, actor: holder, target, baseRevision: 0, round: 1, roll: 23, action: net,
    attackContext: { ranged: true }, v5: { kind: 'ranged' }, v5State: { participants }
  });
  const caught = attack(first, [holder, first, second], 'capture');
  assert.deepEqual(caught.unresolved, []);
  const applied = applyResolution(caught, { revision: 0, round: 1, participants: [holder, first, second] });
  const participants = applied.state.participants;
  assert.ok(participants.find(row => row.id === 't').states.some(row => row.source?.linkId === caught.entanglement.linkId));
  const retry = attack(second, participants, 'second-filet');
  assert.ok(retry.unresolved.some(text => /Entrave.*retenue/.test(text)));
  const release = previewResolution({
    resolutionId: 'liberer-filet', actor: holder, target: participants.find(row => row.id === 't'),
    baseRevision: applied.state.revision, round: 1, roll: 23, action: { type: 'skill', attr: 'F', base: 40 },
    v5: { kind: 'test', context: { releaseEntanglementLinkId: caught.entanglement.linkId } },
    v5State: { participants }
  });
  assert.deepEqual(release.unresolved, []);
  const freed = applyResolution(release, applied.state);
  assert.equal(freed.status, 'applied', 'le porteur peut libérer volontairement la cible');
  assert.equal(attack(second, freed.state.participants, 'filet-libéré').unresolved.some(text => /Entrave.*retenue/.test(text)), false);
});
