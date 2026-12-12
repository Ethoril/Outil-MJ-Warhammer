// Lot 6 · Cas 1.22 : faits de sort `object`/`spell`/`effect` et prières à arme désignée
// (designatedWeapon) — quand la fiche ne fournit aucune entrée, le <select> est vide ou désactivé
// et bloque définitivement. Une désignation libre par le MJ (« mj:… » côté sorts, texte libre côté
// prières) doit débloquer.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { previewSpellExecution, getSpellContract } from '../../../js/core/v5-spell-contracts.js';
import { renderSpellOptions } from '../../../js/ui/v5-spell-options.js';
import { buildDivineForm, emptyDivineForm, toEngineInput } from '../../../js/ui/v5-divine-form-model.js';
import { createStore } from '../../../js/core/store.js';
import { createGameClock } from '../../../js/core/v5-game-time.js';
import { getDivineContract, getAllDivineContracts } from '../../../js/core/v5-divine-store.js';
import { installDom, collect } from './dom-shim.js';

const mage = { id: 'mage', name: 'Mage', kind: 'PJ', camp: 'pj', zone: 'active', hp: 20, maxHp: 20,
  caracs: { CC: 40, CT: 40, F: 30, E: 30, I: 50, Ag: 40, Int: 50, FM: 50, Soc: 40 },
  skills: [], spells: [], states: [], equipment: [], extensions: { v5: {} } };
// PNJ/créature sans equipment ni action attack : aucune entrée proposée pour un fait `object`.
const pnj = { id: 'pnj', name: 'Bête', kind: 'PNJ', camp: 'ennemi', zone: 'active', hp: 20, maxHp: 20,
  caracs: { CC: 40, CT: 40, F: 40, E: 30, I: 20, Ag: 40 }, skills: [], spells: [], states: [], equipment: [], actions: [], extensions: { v5: {} } };

const RHUIN = 'spell-audit-1e4f079ac6045233dc67'; // Épée Enflammée de Rhuin : fait objectId (perTarget)
const IMPASSE = 'spell-audit-563c5b4f9e1f19479c70'; // Impasse : faits spell / effect / object (perTarget)
const SWORD = 'divine:miracle:verena:sword-of-justice'; // Épée de justice : arme désignée (weaponOwner priest)
const DROITURE = 'divine:blessing:sigmar:righteousness'; // Bénédiction de Droiture : arme de la cible désignée
const baseOptions = { sl: 20, attributeActive: false, roll: 30 };

test('1.22 noyau — fait object sur PNJ sans équipement : bloqué, la désignation libre MJ (mj:…) débloque', () => {
  const blocked = previewSpellExecution(mage, RHUIN, [pnj], { ...baseOptions, targetTests: { pnj: {} } });
  assert.equal(blocked.ready, false);
  assert.equal(blocked.status, 'mj-fact-required', JSON.stringify(blocked));
  const arbitrated = previewSpellExecution(mage, RHUIN, [pnj], { ...baseOptions, targetTests: { pnj: { objectId: 'mj:Griffe de la bête' } } });
  assert.equal(arbitrated.status === 'mj-fact-required', false, arbitrated.error);
  assert.equal(arbitrated.ready, true, arbitrated.error);
});

test('1.22 noyau — fait spell (Impasse) sur cible sans sort listé : la désignation libre MJ débloque', () => {
  const blocked = previewSpellExecution(mage, IMPASSE, [pnj], { ...baseOptions, domainFacts: { deadlockMode: 'spell', spellKnown: true }, targetTests: { pnj: {} } });
  assert.equal(blocked.ready, false);
  assert.equal(blocked.status, 'mj-fact-required', JSON.stringify(blocked));
  const arbitrated = previewSpellExecution(mage, IMPASSE, [pnj], { ...baseOptions, domainFacts: { deadlockMode: 'spell', spellKnown: true }, targetTests: { pnj: { suppressedSpellId: 'mj:Sort du grimoire' } } });
  assert.equal(arbitrated.status === 'mj-fact-required', false, arbitrated.error);
  assert.equal(arbitrated.ready, true, arbitrated.error);
});

test('1.22 UI sorts — saisie libre MJ proposée quand la fiche ne fournit aucune entrée (fait object)', () => {
  const restore = installDom();
  try {
    const selected = [];
    const handlers = { select: patch => selected.push(patch), input: () => {} };
    const nodes = renderSpellOptions({ actor: mage, participants: [mage, pnj], contract: getSpellContract(RHUIN), targetIds: ['pnj'], draft: {}, handlers });
    const selects = collect({ children: nodes }, el => el.tagName === 'SELECT' && String(el.dataset?.focusKey || '') === 'magic-fact-objectId-pnj');
    assert.equal(selects.length, 1, 'le select du fait objectId doit exister');
    const freeOption = (selects[0].children || []).find(option => option.value === 'mj-free');
    assert.ok(freeOption, 'aucune option de saisie libre MJ quand la fiche ne fournit aucune entrée');
    const freeInputs = collect({ children: nodes }, el => el.tagName === 'INPUT' && String(el.dataset?.focusKey || '') === 'magic-fact-objectId-pnj-free');
    assert.equal(freeInputs.length, 1, 'aucun champ texte de désignation libre MJ');
    freeInputs[0].value = 'Griffe de la bête';
    freeInputs[0].emit('input');
    assert.equal(selected.at(-1)?.magicTargetTests?.pnj?.objectId, 'mj:Griffe de la bête',
      'la désignation libre doit alimenter magicTargetTests.pnj.objectId avec le préfixe mj:');
  } finally { restore(); }
});

test('1.22 UI divin — champ « arme désignée » non désactivé et saisie libre quand aucune arme dans la fiche', () => {
  const priest = { ...mage, id: 'priest', prayers: [], equipment: [], actions: [] };
  const ally = { ...pnj, id: 'ally', name: 'Allié', camp: 'pj' };
  const contract = getDivineContract(DROITURE); // Bénédiction de Droiture : arme maniée par la cible
  const model = buildDivineForm(contract, { actor: priest, targets: [ally], participants: [priest, ally], form: emptyDivineForm(), choices: {} });
  const weaponField = model.effectFields.find(field => field.id === 'weapon');
  assert.ok(weaponField, 'champ arme présent');
  assert.equal(weaponField.empty === true && weaponField.kind === 'select', false,
    'le champ arme ne doit pas être un select désactivé quand la fiche ne fournit aucune arme');
  const form = { ...emptyDivineForm(), weaponId: 'Épée du temple' };
  const engineInput = toEngineInput(form, { targetIds: ['ally'], contract, actor: priest });
  assert.equal(engineInput.facts?.weapon?.equipmentId, 'Épée du temple',
    'la désignation libre doit partir vers facts.weapon.equipmentId');
});

const memory = () => { let saved = null; const clone = v => structuredClone(v); return { async load() { return saved && clone(saved); }, async saveAtomic({ state }) { saved = clone(state); return { ok: true }; } }; };
const priestActor = (id, extra = {}) => ({ id, name: id, kind: 'PJ', camp: 'pj', zone: 'active', initiative: 60, hp: 20, maxHp: 30,
  caracs: { CC: 40, CT: 40, F: 30, E: 30, I: 40, Ag: 40, Dex: 40, Int: 50, FM: 50, Soc: 60, M: 4 },
  skills: [{ id: 'skill-50_72_69_e8_72_65-base', name: 'Prière', status: 'resolved', carac: 'Soc', total: 60 }],
  talents: [{ id: 'talent-bless', status: 'resolved', rank: 1, specialization: 'Verena' }, { id: 'talent-invoke', status: 'resolved', rank: 1, specialization: 'Verena' }],
  prayers: getAllDivineContracts().filter(row => row.type === 'miracle').map(row => ({ name: row.catalogueName, status: 'resolved' })),
  equipment: [], actions: [], traits: [], states: [], armor: { head: 0, body: 0, arms: 0, legs: 0 }, extensions: { v5: { divine: { sin: 0 } } }, ...extra });

test('1.22 noyau divin — prière à arme désignée sans arme déclarée : bloquée, texte libre MJ accepté', async () => {
  const store = createStore({ persistence: memory(), storage: null }); await store.ready;
  const snapshot = { schemaVersion: 3, reserve: [], combat: { round: 1, currentActorId: 'priest', order: ['priest', 'ally'], participants: [priestActor('priest'), priestActor('ally', { initiative: 30 })] },
    log: [], diceLines: [], extensions: { v5: { turnIndex: 1 } } };
  snapshot.extensions.v5.gameClock = createGameClock(snapshot);
  await store.loadFromJSON(snapshot);
  const input = (more = {}) => ({ actorId: 'priest', targetIds: [], roll: 45, canSpeak: true, choices: { range: 0, targets: 0, duration: 0, effect: 0 }, expiry: { phase: 'endOfTurn', round: 6, actorId: 'priest' }, ...more });
  const blocked = store.previewDivineExecution(SWORD, input());
  assert.equal(blocked.ready, false);
  assert.ok(blocked.needsInput.some(row => row.field === 'facts.weapon.equipmentId'), JSON.stringify(blocked.needsInput));
  const arbitrated = store.previewDivineExecution(SWORD, input({ facts: { weapon: { equipmentId: 'mj:Épée du temple', classConfirmed: true } } }));
  assert.equal(arbitrated.needsInput.some(row => row.field === 'facts.weapon.equipmentId'), false, JSON.stringify(arbitrated.needsInput));
  assert.equal(arbitrated.ready, true, arbitrated.error);
});

test('1.22 — Impasse empêche ensuite de lancer le sort dont le MJ a saisi l’identifiant', () => {
  const options = { sl: 20, attributeActive: false, round: 1 };
  const cast = previewSpellExecution(mage, IMPASSE, [pnj], {
    ...options, domainFacts: { deadlockMode: 'spell', spellKnown: true },
    targetTests: { pnj: { suppressedSpellId: 'mj:' + RHUIN } }
  });
  assert.equal(cast.spellSuccess, true, cast.error);
  const affected = cast.targetResults[0].appliedSim.participant;
  affected.caracs.FM = 50;
  assert.equal(previewSpellExecution({ ...pnj, caracs: affected.caracs }, RHUIN, [mage], {
    ...options, targetTests: { mage: { objectId: 'mj:Dague' } }
  }).spellSuccess, true, 'sans Impasse le sort fonctionne');
  const tryCast = previewSpellExecution(affected, RHUIN, [mage], {
    ...options, targetTests: { mage: { objectId: 'mj:Dague' } }
  });
  assert.equal(tryCast.status, 'spell-suppressed');
  const previous = structuredClone(affected);
  previous.extensions.v5.suppressedSpellIds = ['mj:' + RHUIN];
  assert.equal(previewSpellExecution(previous, RHUIN, [mage], options).status, 'spell-suppressed',
    'une sauvegarde portant déjà une désignation mj: reste applicable');
});
