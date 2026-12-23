/** Pure V5 prayer and divine-effect engine. All dice, choices and expiry timing are explicit. */
import { previewV5Test, selectV5Test, normalizeV5Roll } from './v5-roll.js';
import { acquireV5Conditions, healV5Wounds } from './v5-effects.js';
import DIVINE_REGISTRY from '../data/v5-divine-contracts.json' with { type: 'json' };
import { SUPPLEMENT_DIVINE_CONTRACTS, isSupplementDivineContract } from './supplement-loader.js';
import {creaturePrayerBase} from './creature-magic-traits.js';
import {resolveDivineAccess,emptyDivineAccess,resolveDivineTalentRestriction,readDivineSin} from './v5-divine-access.js';
import {applyPrayerSLCaps,getPrayerSLModifiers} from './v5-divine-prayer-caps.js';
import {v5ResourceIdentity} from './v5-resources.js';
import {resolveV5ConditionTestContext,withV5TestTalents} from './v5-test-context.js';
import {campaignDurationSeconds} from './v5-game-time.js';
import {calendarDurationUnits,targetRuleFactFields} from './v5-divine-grammar.js';
import {effectHandler,effectNeeds,isLayerlessEffect,hasImplicitCasterTarget} from './v5-divine-effect-handlers.js';
import {isDivineStasisLayer} from './v5-divine-effects-gear.js';
// Cycle d'import connu (v5-magic-talents → v5-magic-effects → …) : fonction appelée seulement à l'exécution.
import {collectTestEffects} from './v5-magic-talents.js';

export const V5_DIVINE_ENGINE_VERSION = 'v5-divine-engine-2026-10-21.3';
const clone = value => structuredClone(value);
const fold = value => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
const freeze = value => {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(freeze);
    Object.freeze(value);
  }
  return value;
};
const stable = value => Array.isArray(value) ? value.map(stable)
  : value && typeof value === 'object' ? Object.fromEntries(Object.keys(value).sort().map(key => [key, stable(value[key])])) : value;
const sameCanonical = (left, right) => JSON.stringify(stable(left)) === JSON.stringify(stable(right));
const asParticipants = state => Array.isArray(state?.combat?.participants)
  ? state.combat.participants
  : Array.isArray(state?.participants) ? state.participants : [];
const fail = (status, error, needsInput = []) => ({
  ready: false, status, error, needsInput, preview: null, ruleVersion: V5_DIVINE_ENGINE_VERSION
});
const need = (field, label) => ({ field, label });
const finiteInteger = value => {
  if (typeof value === 'number') return Number.isSafeInteger(value) ? value : null;
  if (typeof value === 'string' && value.trim() !== '' && Number.isSafeInteger(Number(value))) return Number(value);
  return null;
};
const objectValue = value => Boolean(value && typeof value === 'object' && !Array.isArray(value));

function sourceError(contract, input = {}) {
  if (!contract || typeof contract.id !== 'string') return 'Contrat divin v1 requis.';
  if (!contract.source || !contract.sourceReceipt) return 'Source et reçu de source requis.';
  // Livre de base V5, ou supplément déclaré par le registre (sourceManifest.supplementBooks) pour un module de miracles.
  // Prière de supplément déclarée en JSON (U8 L7) : sa source est le supplément chargé et validé au démarrage.
  const supplement = isSupplementDivineContract(contract) || DIVINE_REGISTRY.sourceManifest?.supplementBooks?.some(book => book.document === contract.source.document && book.fileSha256 === contract.source.fileSha256);
  if (contract.source.document !== 'Livre de base V5 EN v2.pdf' && !supplement) return 'La source V5 EN canonique est requise; le catalogue ou le Livre FR V4 ne confirme pas cette règle.';
  if (input.sourceFingerprint !== DIVINE_REGISTRY.sourceFingerprint) return 'L’empreinte du registre divin canonique est absente ou obsolète.';
  const canonical = [...(DIVINE_REGISTRY.contracts || []), ...SUPPLEMENT_DIVINE_CONTRACTS].find(row => row.id === contract.id);
  // The Store attaches registry envelope metadata to its canonical contract.
  // Those two fields are authenticated independently above; all domain fields
  // still have to match the generated row byte-for-byte after key ordering.
  const { schemaVersion: _schemaVersion, sourceFingerprint: _sourceFingerprint, ...domainContract } = contract;
  if (!canonical || !sameCanonical(domainContract, canonical)) return 'Le contrat ou son reçu ne correspond pas au registre divin canonique.';
  if (contract.source.sourceTextHash && contract.sourceReceipt.sourceTextHash
    && contract.source.sourceTextHash !== contract.sourceReceipt.sourceTextHash) return 'Reçu de source incohérent.';
  if (contract.status === 'blocked') return 'Contrat divin bloqué par une source ou un arbitrage manquant.';
  if (!['blessing', 'miracle'].includes(contract.type)) return 'Type de prière inconnu.';
  if (!['implemented', 'assisted', 'manual'].includes(contract.status)) return 'Statut du contrat divin inconnu.';
  return null;
}

/** Bénédiction au Contact (Guérison, Convalescence) : « Range: +6 yards » par palier s'ajoute au Contact (exemple du livre de base p. 220). */
const blessingTouch = (contract, key) => key === 'range' && contract.type === 'blessing' && contract.params?.range?.kind === 'special' && contract.params.range.sourceText === 'Touch';

function numericParam(value, actor) {
  if (typeof value === 'number') return Number.isSafeInteger(value) && value >= 0 ? { value, unit: null } : null;
  if (!objectValue(value)) return null;
  const fixed = finiteInteger(value.value);
  if (['fixed', 'count', undefined].includes(value.kind) && fixed !== null && fixed >= 0) return { value: fixed, unit: value.unit || null };
  if (value.kind === 'instant' || value.unit === 'instant' || /instant/i.test(String(value.value))) return { value: null, unit: 'instant' };
  if (value.kind === 'special' || value.kind === 'self') return { value: null, unit: value.kind };
  if (value.kind === 'touch') return { value: 0, unit: 'touch' };
  // Zone en caractéristique entière (« Fellowship yards »), à la différence de characteristicBonus.
  if (value.kind === 'area' && typeof value.characteristic === 'string') {
    const score = finiteInteger(actor?.caracs?.[value.characteristic] ?? actor?.caracs?.[value.characteristic.toLowerCase()]);
    return score !== null && score >= 0 && score <= 100 ? { value: score, unit: value.unit || null, characteristic: value.characteristic } : null;
  }
  if (value.kind === 'characteristic' && typeof value.characteristic === 'string') {
    const amount = actor?.caracs?.[value.characteristic] ?? actor?.caracs?.[value.characteristic.toLowerCase()];
    const score = finiteInteger(amount);
    return score !== null && score >= 0 && score <= 100 ? { value: score, unit: value.unit || null, characteristic: value.characteristic } : null;
  }
  if (value.kind === 'characteristic-bonus' && typeof value.characteristic === 'string') {
    const amount = actor?.caracs?.[value.characteristic] ?? actor?.caracs?.[value.characteristic.toLowerCase()];
    const score = finiteInteger(amount);
    return score !== null && score >= 0 && score <= 100 ? { value: Math.floor(score / 10), unit: value.unit || null, characteristic: value.characteristic } : null;
  }
  if (value.kind === 'area' && typeof value.characteristicBonus === 'string') {
    const characteristic = value.characteristicBonus;
    const amount = actor?.caracs?.[characteristic] ?? actor?.caracs?.[characteristic.toLowerCase()];
    const score = finiteInteger(amount);
    return score !== null && score >= 0 && score <= 100 ? { value: Math.floor(score / 10), unit: value.unit || null, characteristic } : null;
  }
  if (value.kind === 'instant' || value.kind === 'special') return { value: null, unit: value.kind };
  return null;
}

function strengthValue(source, actor, prayer) {
  if (source.kind === 'success-levels') return Math.max(0, prayer.sl);
  const score = finiteInteger(actor?.caracs?.[source.characteristic] ?? actor?.caracs?.[String(source.characteristic).toLowerCase()]);
  if (score === null || score < 0 || score > 100) return null;
  return source.kind === 'characteristic-bonus' ? Math.floor(score / 10) : score;
}

function resolvePrayerChoices(contract, prayer, actor, input, targets = []) {
  const choices = Object.hasOwn(input, 'choices') ? input.choices : {};
  if (!objectValue(choices)) return { error: 'Les choix d’extension doivent être un objet de nombres entiers.',
    needs: [need('choices', 'Choix d’extension structurés')] };
  const allowed = new Set(['range', 'targets', 'duration', 'effect']);
  const invalidKey = Object.keys(choices).find(key => !allowed.has(key));
  if (invalidKey) return { error: `Choix d’extension non pris en charge : ${invalidKey}.`, needs: [need(`choices.${invalidKey}`, 'Choix d’extension déclaré')] };
  const counts = Object.fromEntries([...allowed].map(key => [key, Object.hasOwn(choices, key) ? choices[key] : 0]));
  if (Object.values(counts).some(value => !Number.isSafeInteger(value) || value < 0))
    return { error: 'Les choix d’extension doivent être des nombres entiers positifs ou nuls.', needs: [need('choices', 'Choix entiers explicites')] };
  const extension = (contract.extensions || []).find(row => Number.isSafeInteger(row.everySuccessLevels));
  const budget = Math.floor(Math.max(0, prayer.sl) / (extension?.everySuccessLevels || 2));
  const spent = Object.values(counts).reduce((sum, value) => sum + value, 0);
  if (spent > budget) return { error: `Les extensions choisies coûtent ${spent} paliers; le Test n’en autorise que ${budget}.`, needs: [need('choices', 'Dépenses dans les paliers de DR disponibles')] };
  if (extension?.repeatable !== true && spent > 1) return { error: 'Cette extension n’est pas déclarée répétable.', needs: [need('choices', 'Une seule extension autorisée par tranche')] };
  if (counts.range > 0 && contract.params?.range?.kind === 'touch')
    return { error: 'La Portée Contact ne peut pas être étendue.', needs: [need('choices.range', 'Aucune extension d’une Portée Contact')] };
  const rangeIsYou = contract.params?.range?.kind === 'self';
  const targetIsYou = contract.params?.targets?.kind === 'self';
  if (extension?.restrictions?.youAndYouCannotIncreaseRangeOrTargets
    && ((counts.range > 0 && rangeIsYou) || (counts.targets > 0 && (targetIsYou || contract.params?.targets?.kind === 'special'))))
    return { error: 'La Portée ou la Cible est « Vous » et ne peut pas être étendue selon la règle V5.', needs: [need('choices.range/targets', 'Aucune extension d’une Portée/Cible Soi')] };
  const increments = {};
  for (const [key, count] of Object.entries(counts)) {
    if (!count) continue;
    const declaration = extension?.choices?.find(row => row.param === key || Object.hasOwn(row, key));
    const specification = declaration?.[key];
    const step = declaration?.add ?? specification?.add ?? (typeof specification === 'number' ? specification : null);
    const ruleEffect = extension?.effect || declaration?.effect;
    if (!declaration && !(key === 'effect' && ruleEffect)) return { error: `Le contrat ne déclare pas l’extension ${key}.`, needs: [need(`choices.${key}`, 'Extension autorisée par le contrat')] };
    if (key === 'effect') {
      if ((contract.effects || []).some(effect => effect.perSuccessLevels)) {
        if (count) return { error: 'Cette progression d’effet est automatique par tranche de DR; elle ne peut pas être choisie une seconde fois.', needs: [need('choices.effect', 'Progression automatique du contrat')] };
        continue;
      }
      if (!ruleEffect || !contract.effects?.length) return { error: 'L’extension d’effet ne possède pas de résolution structurée.', needs: [need('choices.effect', 'Effet structuré')] };
      increments.effect = { ...clone(ruleEffect), count };
      continue;
    }
    const base = blessingTouch(contract, key) ? { value: 0, unit: 'yards' } : numericParam(contract.params?.[key], actor);
    if (!base || base.value === null) return { error: `La valeur de base ${key} est inconnue ou spéciale.`, needs: [need(`params.${key}`, 'Fait ou valeur de base requis')] };
    const amount = specification?.addBaseValue === true || declaration?.addBaseValue === true ? base.value : finiteInteger(step);
    if (amount === null || amount < 0) return { error: `Pas d’extension numérique résolue pour ${key}.`, needs: [need(`params.${key}`, 'Valeur de base entière sourcée')] };
    increments[key] = { value: amount * count, unit: declaration?.unit || base.unit || null };
  }
  const resolvedParams = {};
  for (const key of ['range', 'targets', 'duration']) {
    const base = increments[key] && blessingTouch(contract, key) ? { value: 0, unit: 'yards' } : numericParam(contract.params?.[key], actor);
    if (!base && contract.params?.[key] !== undefined && contract.status !== 'manual') return { error: `La valeur de base ${key} ne peut être résolue.`, needs: [need(`params.${key}`, 'Caractéristique ou fait nécessaire')] };
    if (base) resolvedParams[key] = { ...base, value: base.value === null ? null : base.value + (increments[key]?.value || 0), unit: base.unit || increments[key]?.unit || null };
    else if (contract.params?.[key] !== undefined) resolvedParams[key] = { value: null, unit: 'source-text-only', source: clone(contract.params[key]) };
  }
  if (increments.effect) {
    const effect = increments.effect;
    const healingExtension = effect.type === 'wound-heal' && contract.effects[0]?.type === 'wound-heal';
    if (!healingExtension && (effect.type !== 'condition' || effect.key !== contract.effects[0]?.key && effect.name !== contract.effects[0]?.name))
      return { error: 'Cette extension d’effet ne correspond pas à l’effet structuré du contrat.', needs: [need('choices.effect', 'Correspondance explicite de l’effet')] };
  }
  const resolvedEffects = clone(contract.effects || []);
  if (increments.effect?.type === 'wound-heal') resolvedEffects[0].extraHeals = increments.effect.count;
  else if (increments.effect) {
    const amount = Number(increments.effect.add ?? increments.effect.value ?? increments.effect.level ?? 1) * increments.effect.count;
    if (!Number.isSafeInteger(amount) || !resolvedEffects[0] || !Number.isSafeInteger(resolvedEffects[0].level ?? 1))
      return { error: 'L’intensité de l’effet étendu est invalide.', needs: [need('choices.effect', 'Intensité résoluble')] };
    resolvedEffects[0].level = (resolvedEffects[0].level ?? 1) + amount;
  }
  // Les effets ne sont résolus (crochet `handler.resolve`) que s'ils seront appliqués.
  const resolvesEffects = prayer.success && ['implemented', 'assisted'].includes(contract.status);
  for (const [effectIndex, effect] of resolvedEffects.entries()) {
    const declaredDuration = numericParam(contract.params?.duration, actor);
    const durationFollowsParameter = effect.duration?.sourceParameter === 'params.duration'
      || effect.duration?.unit === 'catalogue-duration'
      || (declaredDuration && effect.duration?.unit === declaredDuration.unit && effect.duration?.value === declaredDuration.value);
    if (durationFollowsParameter && resolvedParams.duration?.value !== null && resolvedParams.duration)
      effect.duration = { value: resolvedParams.duration.value, unit: resolvedParams.duration.unit };
    // Durée numérique résolue par le moteur : `{base, fromSuccessLevels:true, unit}` -> `{value: base + DR, unit}` (nulle : échéance à arbitrer).
    if (effect.duration && effect.duration.value === undefined && (effect.duration.fromSuccessLevels === true || effect.duration.base !== undefined)) {
      const value = (effect.duration.base ?? 0) + (effect.duration.fromSuccessLevels === true ? Math.max(0, prayer.sl) : 0);
      if (resolvesEffects && !(Number.isSafeInteger(value) && value >= 1)) return { error: 'La durée de l’effet, calculée depuis les DR, est nulle : échéance à arbitrer.', needs: [need('contract.effects.duration', 'Durée chiffrée par la source ou le MJ')] };
      effect.duration = { value, unit: effect.duration.unit || 'rounds' };
    }
    // Force d'État : la source remplace le niveau de base, la progression par DR s'y ajoute ensuite.
    if (effect.strengthFrom) {
      const strength = strengthValue(effect.strengthFrom, actor, prayer);
      if (strength === null || strength < 1) return { error: 'La force de l’État ne peut pas être résolue ou est nulle.', needs: [need('contract.effects.strengthFrom', 'Caractéristique ou DR donnant une force d’État positive')] };
      // target:'source' : la force est celle de la source de l'État (Enchevêtré), son niveau reste inchangé.
      if (effect.strengthFrom.target === 'source') effect.strength = strength; else effect.level = strength;
    }
    const progression = effect.perSuccessLevels;
    if (progression && Number.isSafeInteger(progression.every) && progression.every > 0 && Number.isSafeInteger(progression.add)) {
      const field = progression.field || 'level';
      const base = Number.isFinite(effect[field]) ? effect[field] : field === 'level' ? 1 : 0;
      effect[field] = base + Math.floor(Math.max(0, prayer.sl) / progression.every) * progression.add;
    }
    // Valeurs dynamiques du gestionnaire (Bonus de caractéristique, DR, taille de foule…) : une fois par effet, résultat figé.
    const resolver = resolvesEffects ? effectHandler(effect.type)?.resolve : null;
    if (resolver) {
      const resolved = resolver(clone(effect), { actor, prayer, input, targets, contract });
      if (resolved?.error) return { error: resolved.error, needs: resolved.needs || [need('contract.effects', 'Valeur de l’effet à résoudre')] };
      if (resolved) resolvedEffects[effectIndex] = freeze(clone(resolved));
    }
  }
  return { resolvedParams, resolvedEffects, choices: counts, spent, budget };
}

function validateTargetRules(contract, targets, input, resolvedParams = {}, actor = null) {
  const targetIds = targets.map(target => target?.id);
  if (targetIds.some(id => typeof id !== 'string' || !id) || new Set(targetIds).size !== targetIds.length)
    return { error: 'Chaque cible doit être identifiée une seule fois.', needs: [need('targetIds', 'Identifiants de cibles uniques')] };
  const rules = contract.targetRules || (contract.extensions || []).flatMap(row => row.targetRules || []);
  const targetLimit = resolvedParams.targets?.value;
    // Manual effects still obey sourced range/target constraints. A self-target
    // can be implicit in preview; selected targets must always match the source.
    if (resolvedParams.targets?.unit === 'self' && targets.length && (targets.length !== 1 || targets[0]?.id !== actor?.id))
    return { error: 'La prière se cible elle-même; choisissez uniquement le prêtre auteur.', needs: [need('targetIds', 'Cible propre du contrat')] };
    // Tous les effets sont portés par le prêtre (invocations, capteurs) : il est la cible implicite, ni cible explicite ni fait de portée ;
    // comme pour une cible propre, une cible superflue (autre que le prêtre seul) est refusée (R22).
    if (hasImplicitCasterTarget(contract)) {
      if (targets.length && (targets.length !== 1 || targets[0]?.id !== actor?.id))
        return { error: 'La prière se cible elle-même; choisissez uniquement le prêtre auteur.', needs: [need('targetIds', 'Cible propre du contrat')] };
      return null;
    }
    if (!targets.length) {
      if (resolvedParams.targets?.unit === 'self') return null;
      if (rules.length || resolvedParams.range?.unit === 'touch' || resolvedParams.targets?.unit === 'yards' || resolvedParams.targets?.unit === 'allies'
        || Number.isFinite(resolvedParams.range?.value) && resolvedParams.range.value > 0
        || Number.isFinite(targetLimit) && targetLimit > 0)
        return { error: 'Le contrat requiert une ou plusieurs cibles explicites.', needs: [need('targetIds', 'Cibles du miracle')] };
      return null;
    }
  if (resolvedParams.targets?.unit !== 'yards' && Number.isFinite(targetLimit) && targets.length > targetLimit)
    return { error: `Le contrat autorise au plus ${targetLimit} cible(s).`, needs: [need('targetIds', 'Nombre maximal de cibles')] };
  if (!rules.length && !Number.isFinite(resolvedParams.range?.value)) return null;
  if (!targets.length) return { error: 'Le contrat requiert une ou plusieurs cibles explicites.', needs: [need('targetIds', 'Cibles du miracle')] };
  const facts = input.facts?.targets || {};
  const aliases = targetRuleFactFields;
  for (const target of targets) {
    const requiredFacts = [...rules];
    if (Number.isFinite(resolvedParams.range?.value) && resolvedParams.range.value > 0) requiredFacts.push('within-range');
    if (resolvedParams.targets?.unit === 'allies') requiredFacts.push('ally');
    if (resolvedParams.targets?.unit === 'yards') requiredFacts.push('within-range');
    // Portée Contact : la cible doit être touchable, sans quoi la prière est refusée.
    if (resolvedParams.range?.unit === 'touch') requiredFacts.push('withinTouch');
    for (const rule of [...new Set(requiredFacts)]) {
      const field = aliases[rule];
      if (!field) return { error: `Règle de cible non prise en charge : ${rule}.`, needs: [need('targetRules', 'Règle de cible à raccorder')] };
      const fact = facts[target.id]?.[field];
      if (fact === undefined) return { error: `Le fait ${rule} doit être fourni pour ${target.name || target.id}.`, needs: [need(`facts.targets.${target.id}.${field}`, rule)] };
      if (fact !== true) return { error: `${target.name || target.id} ne satisfait pas ${rule}.`, needs: [need(`facts.targets.${target.id}.${field}`, rule)] };
    }
  }
  return null;
}

// L08 p.93–99 ; Q10 du MJ étend l'exemption aux cultes elfes.
// Khaine sans qualification désigne aussi un culte humain (L02 p.51).
const elvenCults = new Set([
  'Asuryan','Vaul','Isha','Kurnous','Hoeth','Lileath','Loec','Mathlann',
  'Khaela Mensha Khaine','Khaine (elfique)','Khaine (elfe)','Ereth Khial',
  'Anath Raema','Morai-Heg','Hekarti','Atharti','Ladrielle','Drakira',
  'Nethu','Eldrazor','Ellinill','Addaioth','Hukon'
].map(fold));
const elfSinSource = Object.freeze({bookId:'L08',document:'Supplément Elfe - High elf Players Guide v2.pdf',printedPage:99,
  fileSha256:'45e527e991a87cf48fb30af05277f6c849d72395079dcbbf100334270caf97cf'});
export const isElvenDivineCult = cult => elvenCults.has(fold(cult));
export function divineSinPolicy(contract) {
  const cult = contract?.requiredTalent?.specialization || contract?.deity || null;
  return {cult,exempt:isElvenDivineCult(cult),decisionId:'COURROUX-Q10-2026-10-21',source:elfSinSource};
}
const divineAccessIds = new Set(['talent-bless','talent-invoke',...DIVINE_REGISTRY.contracts.flatMap(row =>
  [row.requiredTalent?.id,row.requiredTalent?.catalogueTalentId].filter(Boolean))]);
export function actorDivineCults(actor) {
  const cults = new Map();
  for (const row of Array.isArray(actor?.talents) ? actor.talents : []) {
    if (row?.status !== 'resolved' || !divineAccessIds.has(row.id) || !Number.isSafeInteger(Number(row.rank)) || Number(row.rank) < 1) continue;
    const canonical = DIVINE_REGISTRY.contracts.find(contract => contract.requiredTalent?.catalogueTalentId === row.id)?.requiredTalent;
    const cult = row.specialization ?? row.specialty ?? canonical?.specialization;
    if (typeof cult === 'string' && cult.trim()) cults.set(fold(cult),cult.trim());
  }
  return [...cults.values()];
}
/** Le total historique partagé n'est pas effacé par une prière elfique. */
/** B18 (L21 p.7) : relique d'un dieu, +1 à +3 DR aux Tests de Prière et −10 à −30 au résultat de table de Courroux. */
export function readDivineRelics(actor,deity){
  const rows=actor?.extensions?.v5?.divineRelics??[];
  if(!Array.isArray(rows))return {ok:false,error:'Reliques de la fiche invalides.',relics:[]};
  const relics=[];
  for(const row of rows){
    if(!row||typeof row!=='object'||typeof row.id!=='string'||!row.id||typeof row.deity!=='string'||![1,2,3].includes(row.prayerSL)||![10,20,30].includes(row.wrathReduction))return {ok:false,error:'Relique invalide sur la fiche : valeurs hors de la source.',relics:[]};
    if(fold(row.deity)===fold(deity))relics.push(row);
  }
  if(relics.length>1)return {ok:false,error:'Plusieurs reliques du même dieu : cumul non défini par la source.',relics:[]};
  return {ok:true,relics};
}
export function resolveSinAdjustmentCult(actor,requestedCult) {
  const cults = actorDivineCults(actor);
  const requested = typeof requestedCult === 'string' ? requestedCult.trim() : null;
  if (requestedCult !== undefined && !requested) return {ok:false,error:'Choisissez un culte valide pour cet ajustement.'};
  if (requested && cults.length && !cults.some(cult => fold(cult) === fold(requested)))
    return {ok:false,error:'Le culte choisi pour les Péchés n’est pas acquis sur cette fiche.'};
  const policies = new Set(cults.map(isElvenDivineCult));
  if (!requested && policies.size > 1) return {ok:false,error:'Plusieurs cultes de règles différentes : choisissez le culte de cet ajustement.'};
  const cult = requested || (cults.length === 1 || policies.has(true) ? cults[0] : null);
  if (isElvenDivineCult(cult)) return {ok:false,error:`${cult} : culte elfe exempt du Péché et du Courroux (L08 p.99, arbitrage Q10).`};
  return {ok:true,cult};
}

const readSin = readDivineSin;

function readObjectValueCaseInsensitive(record, key) {
  if (!objectValue(record)) return { found: false, value: undefined, invalid: false };
  const matches = Object.keys(record).filter(candidate => fold(candidate) === fold(key));
  if (!matches.length) return { found: false, value: undefined, invalid: false };
  const values = matches.map(candidate => record[candidate]);
  if (values.some(value => value !== values[0])) return { found: true, value: undefined, invalid: true };
  return { found: true, value: values[0], invalid: false };
}

function readSkillScore(actor, { derogation = false } = {}) {
  const skillRows = Array.isArray(actor?.skills) ? actor.skills : [];
  const candidates = skillRows.filter(skill => ['pray', 'priere'].includes(fold(skill?.name ?? skill?.nom)));
  // Béni et Miracles : un porteur sans compétence Prière prie à Sociabilité+10 ; même base pour un PNJ autorisé par dérogation DIV-02 (décision MJ 11/12/2026).
  if (!candidates.length) return creaturePrayerBase(actor, { derogation });
  if (candidates.some(skill => skill?.status !== 'resolved')) return null;
  const scores = candidates.map(skill => finiteInteger(skill?.total));
  if (scores.some(score => score === null || score < 0) || new Set(scores).size !== 1) return null;
  const characteristics = new Set(candidates.map(skill => fold(skill?.carac || 'Soc')));
  if (characteristics.size !== 1) return null;
  const key = candidates[0]?.carac || 'Soc';
  const baseStats = actor?.extensions?.v5?.baseCaracs ?? actor?.baseCaracs;
  if (baseStats != null && !objectValue(baseStats) || actor?.caracs != null && !objectValue(actor.caracs)) return null;
    const baseValue = readObjectValueCaseInsensitive(baseStats, key);
    const currentValue = readObjectValueCaseInsensitive(actor?.caracs, key);
    if (baseValue.invalid || currentValue.invalid) return null;
    const hasBase = baseValue.found;
    const hasCurrent = currentValue.found;
  if (hasBase && !hasCurrent) return null;
  let characteristicAdjustment = 0;
  if (hasCurrent) {
      const currentCarac = finiteInteger(currentValue.value);
    if (currentCarac === null || currentCarac < 0 || currentCarac > 100) return null;
    if (hasBase) {
        const baseCarac = finiteInteger(baseValue.value);
      if (baseCarac === null || baseCarac < 0 || baseCarac > 100) return null;
      characteristicAdjustment = currentCarac - baseCarac;
    }
  }

  return Math.max(0, scores[0] + characteristicAdjustment);
}


/** B07 : une cible porte le rejet du culte, indépendamment du prêtre suivant. */
export function wrathDeityRejections(subject){
 const layers=(subject?.extensions?.v5?.divineEffects||[]).filter(row=>row.type==='wrath-deity-rejection');
 if(new Set(layers.map(row=>row.id)).size!==layers.length)return {ok:false,layers:[],needsInput:[need('target.extensions.v5.divineEffects','Occurrence du Courroux dupliquée.')]};
 const row=DIVINE_REGISTRY.wrathTable.find(row=>row.id==='wrath:41-45');
 const fiche=subject?.extensions?.ficheId||subject?.ficheSnapshot?.charId;
 const keys=new Set(['instance:'+subject?.id,'persistent:'+subject?.id,...(fiche?['fiche:'+fiche]:[]),...(subject?.persistentCharacterId?['persistent:'+subject.persistentCharacterId]:[]),...(subject?.extensions?.v5?.resourceCharacterId?['local:'+subject.extensions.v5.resourceCharacterId]:[])]);
 for(const layer of layers){const d=layer.duration,p=layer.wrathProof;
  if(layer.resultId!==row.id||layer.ruleVersion!==1||!keys.has(layer.subjectKey)||typeof layer.cult!=='string'||!layer.cult.trim()||typeof layer.originExecutionId!=='string'||!layer.originExecutionId||layer.id!=='wrath-rejection:'+layer.originExecutionId+':'+layer.subjectKey||!sameCanonical(layer.source,row.source)
   ||!Number.isSafeInteger(d?.roll)||d.roll<1||d.roll>10||!Number.isSafeInteger(d.sinAtTrigger)||d.sinAtTrigger<1||d.value!==d.roll+d.sinAtTrigger||d.unit!=='days'||d.seconds!==d.value*86400
   ||!Number.isSafeInteger(layer.clockAnchor?.campaignSeconds)||layer.clockAnchor.campaignSeconds<0||!Number.isSafeInteger(layer.clockAnchor.clockRevision)||layer.clockAnchor.clockRevision<0
   ||layer.deadline?.kind!=='campaign-time'||!Number.isSafeInteger(layer.deadline.atSeconds)||layer.deadline.atSeconds!==layer.clockAnchor.campaignSeconds+d.seconds
   ||!p||p.resultId!==row.id||p.sinAtTest!==d.sinAtTrigger||!Number.isSafeInteger(p.roll)||p.roll<1||p.roll>100||![0,10,20,30].includes(p.roll+10*p.sinAtTest-p.modifiedRoll)||p.modifiedRoll<41||p.modifiedRoll>45)
   return {ok:false,layers:[],needsInput:[need('target.extensions.v5.divineEffects','Rejet du culte du Courroux invalide ou non sourcé.')]};
 }
 return {ok:true,layers:clone(layers),needsInput:[]};
}

// Q15 du MJ (06/11) : le Test de Prière lit aussi les clés de Sociabilité (`carac:soc`, « Sociabilité »).
const PRAYER_TEST_KEYS = ['all', 'tous les tests', 'pray', 'prayer', 'priere', 'carac:soc', 'sociabilite'];
/**
 * Modificateurs du Test de Prière lus sur la fiche. Avec des couches (sorts, prières), cumul par Test résolu par le moteur d'effets
 * (U8 L3, `collectTestEffects`) : meilleur bonus et pire pénalité dans chaque famille (R3 p. 235 ; Q10), une couche = une source
 * (Q13), sorts et prières sommés (Q2). Sans couche, le résumé par clé est lu tel quel.
 */
export function readPrayerModifiers(actor) {
  const v5 = actor?.extensions?.v5 || {};
  const modifiers = v5.testModifiers || {};
  if (!objectValue(modifiers)) return null;
  const isPrayerKey = key => PRAYER_TEST_KEYS.includes(fold(key));
  const layers = [...(Array.isArray(v5.spellEffects) ? v5.spellEffects : []), ...(Array.isArray(v5.divineEffects) ? v5.divineEffects : [])]
    .filter(layer => objectValue(layer?.testModifiers));
  const keys = [...Object.keys(modifiers), ...layers.flatMap(layer => Object.keys(layer.testModifiers))];
  if (keys.some(key => /^(pray|prayer|priere)\s*\(/i.test(fold(key)))) return null;
  const relevant = layers.length
    ? collectTestEffects(actor, { skill: 'Prière' }, { applies: isPrayerKey }).layerRows.map(row => [row.key, row.amount])
    : Object.entries(modifiers).filter(([key]) => isPrayerKey(key));
  if (relevant.some(([, value]) => !Number.isSafeInteger(value))) return null;
  return relevant.map(([key, amount]) => ({ id: `divine-test:${key}`, label: `Modificateur de Test : ${key}`, amount }));
}

function accessError(actor, contract) {
  const required = contract.requiredTalent;
  if (!required?.id || !required?.specialization) return 'Le contrat ne déclare pas le talent d’accès et son culte.';
  // Character sheets use the normalized talent id; reference snapshots keep
  // the fully-specialized catalogue id. Both are registry-pinned aliases.
  const talentIds = new Set([required.id, required.catalogueTalentId].filter(Boolean));
  const acquired = (actor?.talents || []).some(row => row?.status === 'resolved'
    && talentIds.has(row.id) && Number.isSafeInteger(Number(row.rank)) && Number(row.rank) >= 1
    && fold(row.specialization ?? row.specialty ?? required.specialization) === fold(required.specialization));
  if (!acquired) return `Talent d’accès ${required.name || required.id} (${required.specialization}) non acquis.`;
  if (contract.type === 'miracle') {
    const knownName = fold(contract.catalogueName || contract.labels?.canonicalName || contract.name);
    const known = (actor?.prayers || []).some(row => !['unresolved', 'open', 'blocked'].includes(row?.status)
      && fold(row?.nom || row?.name) === knownName);
    if (!known) return 'L’acquisition de ce miracle par le personnage n’est pas établie.';
  }
  return null;
}

// Durée en secondes de campagne d'une durée minutes/heures/jours entière ; null sinon (jamais d'échéance inventée).
function calendarSeconds(duration) {
  if (!duration || !calendarDurationUnits.has(duration.unit) || !Number.isSafeInteger(duration.value) || duration.value < 1) return null;
  try { return campaignDurationSeconds(duration.value, duration.unit); } catch { return null; }
}
const hasClockAnchor = anchor => Boolean(anchor) && Number.isSafeInteger(anchor.campaignSeconds) && anchor.campaignSeconds >= 0;
// Durée chiffrée d'un effet (hors instantané), ou null.
function timedDuration(effect) {
  if (effect?.duration?.unit === 'instant') return null;
  if (Number.isSafeInteger(effect?.duration?.value)) return effect.duration;
  return Number.isSafeInteger(effect?.durationRounds) ? { value: effect.durationRounds, unit: 'rounds' } : null;
}
const isCalendarEffect = effect => calendarSeconds(timedDuration(effect)) !== null;

// Portée d'un effet : `appliesTo` ('caster' | 'targets', défaut 'targets'; `casterOnly` en alias), puis le prédicat `applies` du gestionnaire.
// Filtre à la fois la couche et `applyInstant` d'un participant visé ; ctx = {actorId, actor, contract, prayer, input, targets}.
const effectApplies = (effect, participant, ctx) => {
  const scope = effect.appliesTo ?? (effect.casterOnly === true ? 'caster' : 'targets');
  if (scope === 'caster' && participant?.id !== ctx.actorId) return false;
  if (scope === 'targets' && ctx.designated && !ctx.designated.some(row => row.id === participant?.id)) return false;
  return effectHandler(effect.type)?.applies?.(effect, participant, ctx) !== false;
};

// Identifiant stable d'une couche ; un 2e effet du même type dans un contrat reçoit un suffixe d'ordre.
const layerId = (executionId, targetId, contract, effect, ordinal = 0) =>
  `${executionId}:${targetId}:${contract.id}:${effect.type}${ordinal ? ':' + (ordinal + 1) : ''}`;
const sameTypeOrdinal = (effects, index) => effects.slice(0, index).filter(row => row.type === effects[index].type).length;

function effectLayer(effect, { contract, actorId, targetId, executionId, expiry, clockAnchor, ordinal = 0, input }) {
  const layer = {
    id: layerId(executionId, targetId, contract, effect, ordinal),
    executionId, prayerId: contract.id, casterId: actorId, targetId,
    source: clone(contract.source), sourceReceipt: clone(contract.sourceReceipt),
    type: effect.type, expiry: clone(expiry)
  };
  Object.assign(layer, effectHandler(effect.type)?.buildLayer?.(effect, { contract, actorId, targetId, executionId, input }));
  if (effect.duration) layer.duration = clone(effect.duration);
  else if (Number.isSafeInteger(effect.durationRounds)) layer.duration = { value: effect.durationRounds, unit: 'rounds' };
  // Durée en minutes/heures/jours : échéance calendaire absolue ancrée sur l'horloge de l'aperçu, sans échéance de Round.
  const seconds = calendarSeconds(timedDuration(effect));
  if (seconds !== null) {
    if (!hasClockAnchor(clockAnchor)) throw new TypeError('Ancre d’horloge requise pour dater une durée calendaire.');
    layer.expiry = null;
    layer.clockAnchor = clone(clockAnchor);
    layer.deadline = { kind: 'campaign-time', atSeconds: clockAnchor.campaignSeconds + seconds };
  }
  return layer;
}

// Rappel enrichi (L9) : libellé court, portée, cibles et note de durée d'une prière de combat, lus sans calcul sur les paramètres résolus.
// Une prière en relève si `labels.combatReminder` vaut true ou si une de ses clauses `manual` porte un `shortLabel`. Libellé : `labels.shortLabel`,
// sinon les `shortLabel` de ces clauses, sinon le nom du contrat.
export function combatReminderInfo(contract, params = {}) {
  const clauseLabels = (contract?.clauses || []).filter(clause => clause.mode === 'manual' && clause.shortLabel).map(clause => clause.shortLabel);
  if (contract?.labels?.combatReminder !== true && !clauseLabels.length) return null;
  const { range, targets } = params;
  const rangeText = range?.unit === 'touch' ? 'contact' : range?.unit === 'self' ? 'le prêtre' : range?.unit === 'yards' && Number.isFinite(range.value) ? `${range.value} m` : null;
  const targetText = targets?.unit === 'self' ? 'le prêtre' : targets?.unit === 'yards' && Number.isFinite(targets.value) ? `zone de ${targets.value} m`
    : targets?.unit === 'allies' && Number.isFinite(targets.value) ? `${targets.value} allié${targets.value > 1 ? 's' : ''}` : !targets?.unit && Number.isFinite(targets?.value) ? `${targets.value} cible${targets.value > 1 ? 's' : ''}` : null;
  return { label: contract.labels.shortLabel || clauseLabels.join(' · ') || contract.name, range: rangeText, targets: targetText, ...(contract.labels.durationNote ? { durationNote: contract.labels.durationNote } : {}) };
}

/** Preview a known divine action; no state or source object is mutated. */
export function previewDivineExecution(actor, contract, targets = [], input = {}) {
  const contractProblem = sourceError(contract, input);
  if (contractProblem) return fail(contract?.status === 'blocked' || /V5 EN canonique|incohérent|registre divin canonique|correspond pas au registre/.test(contractProblem) ? 'blocked' : 'needs-input', contractProblem,
    contract?.needsInput || [need('contract.sourceReceipt', 'Reçu de source V5 requis')]);
  const restriction=resolveDivineTalentRestriction(actor,{cult:contract.deity,talentId:contract.requiredTalent?.id});
  if(!restriction.allowed)return fail(restriction.status,restriction.reason,restriction.needsInput);
  let accessDecision=null;
  if(input.divineAccessState!==undefined){
    accessDecision=resolveDivineAccess(input.divineAccessState,{actor,subjectKey:input.divineSubjectKey,contract,activeScene:input.divineActiveScene,executionId:input.executionId});
    if(!accessDecision.allowed)return fail('blocked',accessDecision.reason,[need('actor.talents',accessDecision.reason)]);
  }else{
    const accessProblem=accessError(actor,contract);if(accessProblem)return fail('blocked',accessProblem,[need('actor.talents',accessProblem)]);
  }
  const cannotSpeak = actor?.extensions?.v5?.specialStates?.cannotSpeak === true
    || (Array.isArray(actor?.states) && actor.states.some(state => ['inconscient', 'unconscious'].includes(fold(state?.key || state?.name || state?.nom))));
  if (cannotSpeak) return fail('blocked', 'Le personnage ne peut pas parler pour prier.', [need('canSpeak', 'Capacité à parler selon l’état actuel')]);
  if (input.canSpeak !== true) return fail('needs-input', 'Le personnage doit pouvoir parler pour prier.', [need('canSpeak', 'Capacité à parler')]);
  const skillScore = readSkillScore(actor, { derogation: accessDecision?.mode === 'grant' });
  if (skillScore === null) return fail('needs-input', 'Compétence Prière/Pray et caractéristique associée requises sur la fiche.', [need('actor.skills.Pray', 'Compétence Prière/Pray acquise et score courant')]);
  const conditionOverrides=input.conditionContext===undefined?{}:input.conditionContext;
  if(!objectValue(conditionOverrides))return fail('needs-input','Le contexte des États de la Prière doit être un objet.',[need('conditionContext','Arbitrage DIV-05 structuré')]);
  const conditionTestContext=resolveV5ConditionTestContext(actor,{participants:input.participants||[],
    characteristic:'Soc',isAction:true,involvesMovement:false,runningOrHiding:false,requiresSight:false,reliesOnSight:false,
    // Q6 T1 : talents génériques du Test de Prière (calcul commun), contexte des talents saisi avec celui des États.
    skill:'Prière',skillId:'skill-50_72_69_e8_72_65-base',talentContext:conditionOverrides,
    conditionPenaltyMode:conditionOverrides.conditionPenaltyMode,
    conditionPenaltyReason:conditionOverrides.conditionPenaltyReason
  });
  if(!conditionTestContext.ready){
    const status=conditionTestContext.restrictions.length?'blocked':'needs-input';
    const needs=conditionTestContext.needsInput.map(row=>need(`conditionContext.${row.field}`,row.label));
    return {...fail(status,conditionTestContext.restrictions.join(' ')||conditionTestContext.needsInput.map(row=>row.label).join(' '),needs),conditionTestContext:clone(conditionTestContext)};
  }
  const sheetModifiers = readPrayerModifiers(actor);
  if (sheetModifiers === null) return fail('needs-input', 'Modificateur de Test de Prière invalide sur la fiche.', [need('actor.extensions.v5.testModifiers', 'DR entiers issus des couches actives')]);
  const prayerModifiers=getPrayerSLModifiers(actor,input.prayerSLContext||{});
  if(!prayerModifiers.ok)return fail('needs-input','Le malus de Prière du Courroux doit être vérifié avant ce Test.',prayerModifiers.needsInput.map(row=>need(row.path,row.message)));
  const relicRead=readDivineRelics(actor,contract.deity);
  if(!relicRead.ok)return fail('needs-input',relicRead.error,[need('actor.extensions.v5.divineRelics','Reliques valides, une par dieu')]);
  const relic=relicRead.relics[0]||null;
  const testLists=withV5TestTalents(actor,conditionTestContext,{slModifiers:[...sheetModifiers,...conditionTestContext.slModifiers,...prayerModifiers.modifiers,...(relic?[{id:'relic:'+relic.id,label:'Relique : '+relic.label,amount:relic.prayerSL}]:[])],
    advantageSources:conditionTestContext.advantageSources,disadvantageSources:conditionTestContext.disadvantageSources});
  const slModifiers=testLists.slModifiers;
  const sinPolicy = divineSinPolicy(contract);
  const sin = sinPolicy.exempt ? 0 : readSin(actor);
  if (sin === null) return fail('needs-input', 'Le score de Péché doit être enregistré dans la fiche.', [need('actor.extensions.v5.divine.sin', 'Péché courant')]);
  if (input.roll === undefined) return fail('needs-input', 'Jet de Prière d100 explicite requis.', [need('roll', 'Résultat du jet d100')]);
  // Une Chance temporaire dépensée ne laisse qu'une couche vide jusqu'à la fin de la séance : à 0 point, le miracle se réinvoque (p. 224).
  const spentFortune = effect => effect.type === 'temporary-fortune' && !(effect.remainingTempFortune > 0);
  const activePrayer = [actor, ...(input.participants || [])].some(participant =>
    (participant?.extensions?.v5?.divineEffects || []).some(effect => effect.prayerId === contract.id && effect.casterId === actor.id && !spentFortune(effect)));
  if (activePrayer) return fail('blocked', 'Cette prière est déjà active; attendre sa fin avant de la réutiliser.', [need('prayerExpiry', 'Expiration de la prière déjà active')]);
  let testPreview;
  try {
    // Séquelles : Caractéristique perdue (MJ 09/11 CA13).
    testPreview = previewV5Test({ score: Math.max(0, skillScore + (conditionTestContext.scoreDelta || 0)), roll: normalizeV5Roll(input.roll), kind: 'test', slModifiers,
      advantageSources:testLists.advantageSources,disadvantageSources:testLists.disadvantageSources });
  } catch (error) { return fail('invalid', error.message, [need('roll', 'Résultat d100 entre 1 et 100')]); }
  let prayer;
  if (testPreview.choiceRequired && !input.testOptionId) {
    return {...fail('needs-input', 'Le choix de l’issue du Test de Prière est requis.', [need('testOptionId', 'Option du Test de Prière')]),
      preview:freeze({contractId:contract.id,actorId:actor?.id||null,testOptions:clone(testPreview.options),testSummary:clone(testPreview.advantage),conditionTestContext:clone(conditionTestContext)})};
  }
  try { prayer = selectV5Test(testPreview, input.testOptionId || (testPreview.forcedInversion?'reverse':'keep')); }
  catch (error) { return fail('invalid', error.message, [need('testOptionId', 'Option du Test de Prière')]); }
  const rawPrayerSL=prayer.sl;
  const cappedPrayer=applyPrayerSLCaps(actor,prayer);
  if(!cappedPrayer.ok)return fail('needs-input','La sanction calendaire de Prière est invalide.',cappedPrayer.needsInput);
  prayer=cappedPrayer.test;
  const rejectionTargets=targets?.length?[...targets]:[actor];
  if((contract.effects||[]).some(effect=>(effect.appliesTo??(effect.casterOnly?'caster':null))==='caster')&&!rejectionTargets.some(row=>row.id===actor.id))rejectionTargets.push(actor);
  const targetChecks=rejectionTargets.map(target=>({target,check:wrathDeityRejections(target)}));
  if(targetChecks.some(row=>!row.check.ok))return fail('needs-input','Rejet du culte à vérifier sur les cibles.',targetChecks.flatMap(row=>row.check.needsInput));
  const targetRejections=targetChecks.flatMap(({target,check})=>check.layers.filter(layer=>fold(layer.cult)===fold(contract.deity)).map(layer=>({targetId:target.id,originExecutionId:layer.originExecutionId,cult:layer.cult,source:clone(layer.source),deadline:clone(layer.deadline)})));
  // B-C15 : le rejet ne vaut que pour la cible réprouvée ; la prière s'applique aux autres cibles, et échoue seulement si toutes sont rejetées.
  const rejectedTargetIds=[...new Set(targetRejections.map(row=>row.targetId))];
  const allTargetsRejected=rejectionTargets.every(target=>rejectedTargetIds.includes(target.id));
  const effectiveSuccess=prayer.success&&!allTargetsRejected,effectivePrayer={...prayer,success:effectiveSuccess};
  const resultRoll = prayer.roll;
  const unit = resultRoll % 10;
  const sinTrigger = !sinPolicy.exempt && sin > 0 && unit <= sin;
  const wrathTriggered = !sinPolicy.exempt && sin > 0 && (prayer.fumble || sinTrigger);
  // `contract.reminders` : rappels permanents du culte ou de la prière (ex. Solkan : aucun Péché ni Corruption toléré).
  const reminders = [...(contract.reminders || [])];
  if (contract.status === 'manual') reminders.push('Prière résolue; effet laissé au rappel MJ selon le contrat source.');
  // assisted : les effets structurés sont appliqués, les clauses non automatisées sortent en rappels MJ.
  const appliesEffects = ['implemented', 'assisted'].includes(contract.status);
  if (contract.status === 'assisted' && effectiveSuccess) reminders.push('Effets structurés appliqués; clauses restantes laissées au rappel MJ.',
    ...(contract.clauses || []).filter(clause => clause.mode !== 'engine' && clause.text).map(clause => clause.text));
  // Durée suivie par le moteur mais absente du livre (Q13 des miracles narratifs) : le MJ en est averti au résultat.
  if (effectiveSuccess && appliesEffects && contract.labels?.durationNote) reminders.push(`Attention : ${contract.labels.durationNote}.`);
  if(targetRejections.length)reminders.push(allTargetsRejected?'Courroux 41–45 : cette invocation visant une cible réprouvée est rejetée par ce culte ; le Test de Prière et son risque de Courroux restent résolus.':'Courroux 41–45 : la prière échoue pour la cible réprouvée seule ; elle s’applique aux autres cibles.');
  const effects = effectiveSuccess && appliesEffects ? (contract.effects || []) : [];
  const effectTargets = (targets?.length ? targets : [actor]).filter(target => !rejectedTargetIds.includes(target.id));
  const unresolvedEffects = effects.flatMap(effect => effectNeeds(effect, { targets: effectTargets, input, actor }));
  const choiceResult = resolvePrayerChoices(contract, effectivePrayer, actor, input, effectTargets);
  if (choiceResult.error) return { ...fail('needs-input', choiceResult.error, choiceResult.needs), preview: freeze({ prayer, success: prayer.success, skillScore, contractId: contract.id, source: clone(contract.source), sourceReceipt: clone(contract.sourceReceipt) }) };
  const targetProblem = validateTargetRules(contract, targets || [], input, choiceResult.resolvedParams, actor);
  if (targetProblem) return { ...fail('needs-input', targetProblem.error, targetProblem.needs), preview: freeze({ prayer, success: prayer.success, skillScore, contractId: contract.id, source: clone(contract.source), sourceReceipt: clone(contract.sourceReceipt), resolvedParams: clone(choiceResult.resolvedParams) }) };
  const resolvedEffects = effectiveSuccess && appliesEffects ? choiceResult.resolvedEffects : [];
  let wrathRoll = null;
  let wrathResult = null;
  let wrathConsequences = null;
  if (wrathTriggered && input.wrathRoll !== undefined) {
    try { wrathRoll = normalizeV5Roll(input.wrathRoll); }
    catch (error) { return fail('invalid', error.message, [need('wrathRoll', 'Résultat du jet de Courroux d100')]); }
  }
  const relicReduction = relic ? relic.wrathReduction : 0;
  const wrathTotal = wrathRoll === null ? null : wrathRoll + 10 * sin - relicReduction;
  let wrathAvoided = false;
  if (wrathTriggered && wrathRoll !== null) {
    const modifiedRoll = wrathTotal;
    if (relicReduction && modifiedRoll <= 0) wrathAvoided = true;
    else wrathResult = (DIVINE_REGISTRY.wrathTable || []).find(row => modifiedRoll >= row.min
      && (row.max === undefined || row.max === null || modifiedRoll <= row.max)) || null;
  }
  if (wrathTriggered && typeof input.wrathConsequences === 'string' && input.wrathConsequences.trim()) {
    wrathConsequences = input.wrathConsequences.trim();
  }
  if (wrathTriggered && !wrathAvoided && (!wrathRoll || !wrathResult || !wrathConsequences)) reminders.push('Courroux divin déclenché; le résultat du Courroux reste à résoudre selon la table V5.');
  const preview = freeze({
    ruleVersion: V5_DIVINE_ENGINE_VERSION,
    contractId: contract.id, contractType: contract.type, source: clone(contract.source), sourceReceipt: clone(contract.sourceReceipt),
    actorId: actor?.id || null, targetIds: (targets || []).map(target => target?.id).filter(Boolean),
    skill: 'Pray', skillScore, slModifiers, sinAtTest: sin,
    prayer, prayerSLAdjustment:cappedPrayer.status==='applied'?{rawSL:rawPrayerSL,effectiveSL:prayer.sl,caps:clone(cappedPrayer.caps)}:null,
    unit, success: effectiveSuccess, targetRejections:clone(targetRejections), rejectedTargetIds:[...rejectedTargetIds], conditionTestContext:clone(conditionTestContext),
    wrath: { triggered: wrathTriggered, reason: wrathTriggered ? (prayer.fumble ? 'fumble' : 'sin-threshold') : null,
      ...(sinPolicy.exempt ? {exempt:true,exemption:clone(sinPolicy)} : {}),
      sinTrigger, sinAtTest: sin, sinAfter: wrathTriggered && wrathRoll && wrathResult && wrathConsequences ? Math.max(0, sin - 1) : sin,
      ...(relic ? { relic: { id: relic.id, label: relic.label, wrathReduction: relic.wrathReduction, prayerSL: relic.prayerSL }, rawRoll: wrathRoll } : {}), ...(wrathAvoided ? { avoided: true } : {}),
      unit, roll: wrathRoll, modifiedRoll: wrathTotal,
      outcome: wrathResult ? { ...clone(wrathResult), resultId: wrathResult.id } : null, consequences: wrathConsequences },
    effects: clone(resolvedEffects), unresolvedEffects, reminders,
    limitations: ['Avantage, Désavantage et dépense de Chance ne sont pas résolus par ce moteur; le d100 fourni est traité tel quel.'],
    params: clone(contract.params || {}), resolvedParams: clone(choiceResult.resolvedParams),
    choices: clone(choiceResult.choices), extensionBudget: { available: choiceResult.budget, spent: choiceResult.spent },
    expiry: input.expiry ? clone(input.expiry) : null
  });
  if (unresolvedEffects.length) return { ...fail('needs-input', 'Un ou plusieurs effets demandent un fait ou un raccordement explicite.', unresolvedEffects), preview, sourceReceipt: clone(contract.sourceReceipt) };
  if (wrathTriggered && !wrathAvoided && (!wrathRoll || !wrathResult || !wrathConsequences)) {
    const missing = [];
    if (!wrathRoll) missing.push(need('wrathRoll', 'Jet de Courroux d100'));
    if (wrathRoll && !wrathResult) missing.push(need('wrathRoll', 'Résultat dans la plage de la table de Courroux'));
    if (!wrathConsequences) missing.push(need('wrathConsequences', 'Conséquences de Courroux traitées par le MJ'));
    return { ...fail('needs-wrath-resolution', 'Le Test est visible, mais le Courroux doit être résolu depuis sa table avant application.', missing), preview, sourceReceipt: clone(contract.sourceReceipt) };
  }
  const duration = choiceResult.resolvedParams.duration;
  const timedEffects = resolvedEffects.filter(effect => timedDuration(effect));
  const hasTimedManualPrayer = contract.status === 'manual' && duration && duration.value !== null && duration.unit !== 'instant';
  const manualCalendar = hasTimedManualPrayer && calendarSeconds(duration) !== null;
  // Minutes/heures/jours : échéance calendaire sur l'horloge de jeu, jamais devinée sans elle.
  if (effectiveSuccess && (timedEffects.some(isCalendarEffect) || manualCalendar) && !hasClockAnchor(input.clockAnchor))
    return { ...fail('needs-input', 'Horloge de jeu requise pour dater cette durée en minutes, heures ou jours.', [need('clockAnchor', 'Horloge de jeu de la partie')]), preview, sourceReceipt: clone(contract.sourceReceipt) };
  // Durées en Rounds (ou non résolues) : échéance de Round explicite, alignée sur chaque durée sourcée.
  const roundDurations = [...timedEffects.filter(effect => !isCalendarEffect(effect)).map(timedDuration), ...(hasTimedManualPrayer && !manualCalendar ? [duration] : [])];
  if (effectiveSuccess && roundDurations.length && !input.expiry)
    return { ...fail('needs-input', 'Échéance explicite requise pour suivre cette prière active.', [need('expiry', 'Fin du Tour auteur ou fin de Round choisie par le MJ')]), preview, sourceReceipt: clone(contract.sourceReceipt) };
  if (prayer.success && roundDurations.length) {
    const expiryError = validateExpiry(input.expiry);
    const durationError = roundDurations.map(row => validateDurationDeadline(input.expiry, row, input.round, actor.id)).find(Boolean);
    if (expiryError || durationError) return { ...fail('needs-input', expiryError || durationError, [need('expiry', 'Échéance alignée sur la durée sourcée')]), preview, sourceReceipt: clone(contract.sourceReceipt) };
  }
  return { ready: true, status: contract.status === 'manual' ? 'reminder' : 'ready', preview, sourceReceipt: clone(contract.sourceReceipt), needsInput: [], ruleVersion: V5_DIVINE_ENGINE_VERSION };
}

/** Append an explicitly resolved prayer and its supported effect layers atomically. */
export function applyDivineExecution(state, contract, input = {}) {
  if (!state || typeof state !== 'object') return fail('invalid', 'État requis.');
  if (typeof input.executionId !== 'string' || !input.executionId.trim()) return fail('needs-input', 'Identifiant d’exécution stable requis.', [need('executionId', 'Identifiant idempotent')]);
  const currentExecutions = state.extensions?.v5?.divineExecutions || [];
  if (currentExecutions.some(row => row.executionId === input.executionId)) {
    return { ready: false, status: 'duplicate', error: 'Cette prière a déjà été appliquée.', needsInput: [], state: clone(state), receipt: null, executionId: input.executionId };
  }
  const participants = asParticipants(state);
  const actorId = input.actorId || state.combat?.currentActorId;
  const actor = participants.find(row => row.id === actorId);
  const subjectKey=v5ResourceIdentity(state,actor)||(actor?.extensions?.v5?.divineSubjectId?'divine-local:'+actor.extensions.v5.divineSubjectId:'instance:'+actorId);
  const canonicalAccess=state.extensions?.v5?.divineAccess||emptyDivineAccess();
  const canonicalScene=state.activeScene||null;
  if (!actor) return fail('needs-input', 'Personnage priant introuvable.', [need('actorId', 'Personnage priant')]);
  const targetIds = input.targetIds || [];
  const targets = targetIds.map(id => participants.find(row => row.id === id)).filter(Boolean);
  if (targets.length !== targetIds.length) return fail('needs-input', 'Une ou plusieurs cibles sont introuvables.', [need('targetIds', 'Cibles du contrat')]);
  const applyAccess=resolveDivineAccess(canonicalAccess,{actor,subjectKey,contract,activeScene:canonicalScene,executionId:input.executionId});
  const previewResult = previewDivineExecution(actor, contract, targets, { ...input, participants,divineAccessState:canonicalAccess,divineSubjectKey:subjectKey,divineActiveScene:canonicalScene });
  if (!previewResult.ready) return { ...previewResult, state: clone(state), receipt: null, executionId: input.executionId };
  const preview = previewResult.preview;
  if (preview.success && preview.effects.length && !targets.length && preview.resolvedParams.targets?.unit !== 'self' && !hasImplicitCasterTarget(contract))
    return { ...fail('needs-input', 'Choisissez les cibles avant application.', [need('targetIds', 'Cibles explicites du contrat')]), state: clone(state), receipt: null, executionId: input.executionId, preview };
  let next = clone(state);
  const designated = preview.success && (['implemented', 'assisted'].includes(contract.status) || contract.status === 'manual' && previewResult.status === 'reminder') ? (targets.length ? targets : [actor]).filter(row => !(preview.rejectedTargetIds || []).includes(row.id)) : [];
  // Un effet réservé au prêtre (appliesTo 'caster') l'atteint même s'il n'est pas désigné ; les effets de cibles ne touchent que les désignées.
  const casterScoped = preview.effects.some(effect => (effect.appliesTo ?? (effect.casterOnly === true ? 'caster' : 'targets')) === 'caster');
  const appliedTargets = designated.length && casterScoped && !designated.some(row => row.id === actor.id) && !(preview.rejectedTargetIds || []).includes(actor.id) ? [...designated, actor] : designated;
  const layerEffects = preview.effects.filter(effect => !isLayerlessEffect(effect)
    && !(effect.duration?.unit === 'instant' || effect.durationRounds === 0));
  const effectReceipts = [];
  const activeDuration = contract.params?.duration ?? contract.duration;
  const timedManual = preview.success && contract.status === 'manual' && activeDuration !== undefined && activeDuration !== null
    && !/instant/i.test(typeof activeDuration === 'string' ? activeDuration : JSON.stringify(activeDuration));
  // Durée manuelle en minutes/heures/jours : la couche de rappel porte l'échéance calendaire de la durée résolue.
  const manualCalendarDuration = timedManual && calendarSeconds(preview.resolvedParams.duration) !== null ? { value: preview.resolvedParams.duration.value, unit: preview.resolvedParams.duration.unit } : null;
  const calendarLayerEffects = layerEffects.filter(isCalendarEffect);
  // Rappel enrichi (L9). Une prière `assisted` le porte sur sa première couche d'effet datée (aucune couche en plus) ; sans couche, elle reçoit une couche de rappel
  // seulement si sa durée se date (Rounds avec échéance, ou calendaire avec horloge) ou reste spéciale (fin à la main).
  const reminderInfo = preview.success ? combatReminderInfo(contract, preview.resolvedParams) : null;
  const reminderDuration = preview.resolvedParams.duration;
  const assistedReminderDuration = reminderInfo && contract.status === 'assisted' && reminderDuration && reminderDuration.unit !== 'instant'
    && (reminderDuration.unit === 'special' || Number.isSafeInteger(reminderDuration.value) && reminderDuration.value > 0
      && (calendarSeconds(reminderDuration) !== null ? hasClockAnchor(input.clockAnchor) : reminderDuration.unit === 'rounds' && Boolean(input.expiry)))
    ? (reminderDuration.unit === 'special' ? { value: null, unit: 'special' } : { value: reminderDuration.value, unit: reminderDuration.unit }) : null;
  const withReminder = layer => {
    if (!reminderInfo) return layer;
    layer.reminder = clone(reminderInfo);
    if (Number.isSafeInteger(reminderDuration?.value) && reminderDuration.value > 0) layer.duration = { value: reminderDuration.value, unit: reminderDuration.unit };
    return layer;
  };
  const appliesContext = { actorId, actor, contract, prayer: preview.prayer, input, targets: appliedTargets, designated };
  if ((preview.effects.length || timedManual) && appliedTargets.length) {
    if ((calendarLayerEffects.length || manualCalendarDuration) && !hasClockAnchor(input.clockAnchor))
      return { ...fail('needs-input', 'Horloge de jeu requise pour dater cette durée en minutes, heures ou jours.', [need('clockAnchor', 'Horloge de jeu de la partie')]), state: clone(state), receipt: null, executionId: input.executionId };
    if (!input.expiry && layerEffects.some(effect => !isCalendarEffect(effect) && ((effect.duration && !['instant', 'session'].includes(effect.duration.unit)) || Number.isSafeInteger(effect.durationRounds))))
      return { ...fail('needs-input', 'Échéance explicite requise pour une prière temporaire.', [need('expiry', 'Instant d’expiration choisi')]), state: clone(state), receipt: null, executionId: input.executionId };
    // Durée « spéciale » (Abri de Rhya p. 225, Seuil du portail p. 223) : aucune échéance à inventer, le MJ termine la prière à la main.
    if (timedManual && !manualCalendarDuration && !input.expiry && preview.resolvedParams.duration?.unit !== 'special') return { ...fail('needs-input', 'Échéance explicite requise pour suivre cette prière manuelle active.', [need('expiry', 'Instant d’expiration choisi')]), state: clone(state), receipt: null, executionId: input.executionId };
    const expiryError = validateExpiry(input.expiry);
    if (input.expiry && expiryError) return { ...fail('invalid', expiryError, [need('expiry', 'Échéance explicite valide')]), state: clone(state), receipt: null, executionId: input.executionId };
    next = replaceParticipants(next, participants.map(participant => {
      // `participants` comes from the caller's preview snapshot. Reinsert only
      // clones into `next`; otherwise resolving Wrath below can mutate the
      // original caster when a different participant is the prayer's target.
      if (!appliedTargets.some(target => target.id === participant.id)) return clone(participant);
      // L'ordinal reste calculé sur tous les effets à couche : l'identifiant d'une couche ne dépend pas du filtre de portée.
      const layered = layerEffects.map((effect, index) => ({ effect, index })).filter(({ effect }) => effectApplies(effect, participant, appliesContext));
      const layers = layered.map(({ effect, index }) => effectLayer(effect, { contract, actorId, targetId: participant.id, executionId: input.executionId, expiry: input.expiry || null, clockAnchor: input.clockAnchor, ordinal: sameTypeOrdinal(layerEffects, index), input }));
      if (timedManual && !layers.length) layers.push(withReminder(effectLayer({ type: 'manual-prayer-reminder', duration: manualCalendarDuration || clone(activeDuration) }, { contract, actorId, targetId: participant.id, executionId: input.executionId, expiry: input.expiry || null, clockAnchor: input.clockAnchor })));
      else if (reminderInfo && contract.status === 'assisted' && layers.length) (layers.find(row => row.expiry || row.deadline) || layers[0]).reminder = clone(reminderInfo);
      else if (assistedReminderDuration) layers.push(withReminder(effectLayer({ type: 'manual-prayer-reminder', duration: assistedReminderDuration }, { contract, actorId, targetId: participant.id, executionId: input.executionId, expiry: input.expiry, clockAnchor: input.clockAnchor })));
      const updated = clone(participant);
      updated.extensions ||= {}; updated.extensions.v5 ||= {};
      updated.extensions.v5.divineEffects = [...(updated.extensions.v5.divineEffects || []), ...layers];
      for (const [index, effect] of preview.effects.entries()) {
        const handler = effectHandler(effect.type);
        if (!handler?.applyInstant || !effectApplies(effect, participant, appliesContext)) continue;
        const layer = layers[layered.findIndex(row => row.effect === effect)];
        const context = { contract, executionId: input.executionId, targetId: participant.id, targetName: participant.name, index, layer, expiry: input.expiry, round: input.round, input, actor, prayer: preview.prayer, combat: state.combat };
        const result = handler.applyInstant(updated, effect, context);
        const row = handler.receipt?.(effect, context, result);
        if (row) effectReceipts.push(row);
      }
      return updated;
    }));
  }
  // Crochet `createParticipants` (invocations) : de vrais participants créés dans la même commande, après les couches du prêtre, sans
  // toucher à l'ordre ni à l'acteur courant. Un identifiant déjà présent n'est pas recréé (la protection principale reste `duplicate`).
  const summonedIds = [];
  for (const [index, effect] of preview.effects.entries()) {
    const handler = effectHandler(effect.type);
    const layerIndex = layerEffects.indexOf(effect);
    const owner = asParticipants(next).find(row => row.id === actorId);
    if (!handler?.createParticipants || layerIndex < 0 || !owner || !effectApplies(effect, owner, appliesContext)) continue;
    const layerKey = layerId(input.executionId, actorId, contract, effect, sameTypeOrdinal(layerEffects, layerIndex));
    const layer = (owner.extensions?.v5?.divineEffects || []).find(row => row.id === layerKey);
    const context = { contract, executionId: input.executionId, targetId: actorId, actorId, actor: owner, index, layer, expiry: input.expiry, round: input.round, input, participants: asParticipants(next) };
    const created = (handler.createParticipants(effect, context) || []).filter(row => !asParticipants(next).some(existing => existing.id === row.id));
    if (!created.length) continue;
    next = replaceParticipants(next, [...asParticipants(next), ...created.map(clone)]);
    summonedIds.push(...created.map(row => row.id));
    const row = handler.receipt?.(effect, context, created);
    if (row) effectReceipts.push(row);
  }
  const afterActor = asParticipants(next).find(row => row.id === actorId);
  if (preview.wrath.triggered) {
    afterActor.extensions ||= {}; afterActor.extensions.v5 ||= {}; afterActor.extensions.v5.divine ||= {};
    afterActor.extensions.v5.divine.sin = preview.wrath.sinAfter;
  }
  const receipt = {
    executionId: input.executionId, contractId: contract.id, actorId,
    source: clone(contract.source), sourceReceipt: clone(contract.sourceReceipt),
    prayer: clone(preview.prayer),effectiveSuccess:preview.success,targetRejections:clone(preview.targetRejections||[]), prayerSLAdjustment:clone(preview.prayerSLAdjustment), testContext:clone(preview.conditionTestContext), wrath: clone(preview.wrath),
    wrathResolution: preview.wrath.triggered ? { status: input.wrathResult?.resolvedBy==='source-contract'?'resolved-by-source-contract':'resolved-by-mj', trigger: preview.wrath.reason,
      sinBefore: preview.wrath.sinAtTest, sinAfter: preview.wrath.sinAfter,
      roll: preview.wrath.roll, modifiedRoll: preview.wrath.modifiedRoll, result: clone(preview.wrath.outcome),
      consequences: preview.wrath.consequences } : null,
    appliedEffectIds: appliedTargets.flatMap(target => layerEffects.flatMap((effect, index) => effectApplies(effect, target, appliesContext)
      ? [layerId(input.executionId, target.id, contract, effect, sameTypeOrdinal(layerEffects, index))] : [])),
    effectReceipts, ...(summonedIds.length ? { summonedIds } : {}),
    reminders: clone(preview.reminders), status: preview.status || previewResult.status
  };
  next.extensions ||= {}; next.extensions.v5 ||= {};
  next.extensions.v5.divineExecutions = [...(next.extensions.v5.divineExecutions || []), receipt];
  return { ready: true, status: previewResult.status, state: next, receipt, executionId: input.executionId, preview };
}


const EXPIRY_PHASES = new Set(['startOfTurn', 'endOfTurn', 'endOfRound', 'attackAttempt']);
function validateExpiry(expiry) {
  if (!expiry || typeof expiry !== 'object') return 'Échéance explicite invalide.';
  if (!['endOfTurn', 'endOfRound'].includes(expiry.phase) || !Number.isSafeInteger(expiry.round) || expiry.round < 1) return 'Phase ou Round d’expiration invalide.';
  if (['startOfTurn', 'endOfTurn'].includes(expiry.phase)
    && (typeof expiry.actorId !== 'string' || !expiry.actorId)) return 'Auteur requis pour cette échéance.';
  if (expiry.turn !== undefined && (!Number.isSafeInteger(expiry.turn) || expiry.turn < 0)) return 'Numéro du Tour invalide.';
  if (expiry.moment !== undefined && !['beforeEffects', 'afterEffects'].includes(expiry.moment)) return 'Instant d’expiration invalide.';
  return null;
}

function validateDurationDeadline(expiry, duration, currentRound, casterId) {
  if (!duration || duration.value === null || duration.unit === 'instant') return null;
  // Minutes/heures/jours : pas d'échéance de Round, la couche porte une échéance calendaire.
  if (calendarSeconds(duration) !== null) return null;
  if (duration.unit !== 'rounds' || !Number.isSafeInteger(duration.value) || duration.value < 1) return 'Durée sourcée non résolue : échéance à arbitrer.';
  const startRound = Number.isSafeInteger(currentRound) && currentRound > 0 ? currentRound : 1;
  if (expiry.round !== startRound + duration.value - 1) return `L’échéance doit suivre la durée sourcée de ${duration.value} Round(s).`;
  if (expiry.phase === 'endOfTurn' && expiry.actorId !== casterId) return 'Une expiration en fin de Tour doit suivre le Tour du prêtre auteur.';
  return null;
}

/** Expire only divine layers whose explicit, absolute deadline has passed. */
export function expireDivineEffects(participant, transition = {}) {
  const next = clone(participant);
  const layers = next?.extensions?.v5?.divineEffects || [];
  const removed = [];
  const expiredLayers = [];
  const expiredConditionStateIds = new Set();
  const keep = layers.filter(layer => {
    // Calendar deadlines are handled only by their explicit source-backed clock adapter.
    if(layer?.deadline?.kind==='campaign-time')return true;
    // The 11–15 Prayer sanction is removed only after a clock receipt attests
    // its end-of-Round phase; callers with a raw phase list cannot expire it.
    if(layer?.type==='prayer-sl-modifier')return true;
    const expiry = layer.expiry;
    if (!expiry || expiry.phase !== transition.phase || (expiry.moment || 'afterEffects') !== (transition.moment || 'afterEffects')) return true;
    if (expiry.actorId && expiry.actorId !== transition.actorId) return true;
    if (!Number.isSafeInteger(transition.round) || transition.round < expiry.round) return true;
    if (transition.round === expiry.round && expiry.turn !== undefined
      && (!Number.isSafeInteger(transition.turn) || transition.turn < expiry.turn)) return true;
    removed.push(layer.id);
    expiredLayers.push(layer);
      if (Array.isArray(layer.conditionStateIds)) layer.conditionStateIds.forEach(id => expiredConditionStateIds.add(id));
    return false;
  });
  const retainedConditionStateIds = new Set(keep.flatMap(layer => Array.isArray(layer.conditionStateIds) ? layer.conditionStateIds : []));
  const unreferencedExpiredStateIds = new Set([...expiredConditionStateIds].filter(id => !retainedConditionStateIds.has(id)));
  if (unreferencedExpiredStateIds.size) next.states = (next.states || []).filter(state => !unreferencedExpiredStateIds.has(state.id));
  if (next?.extensions?.v5) next.extensions.v5.divineEffects = keep;
  // Fin d'effet : certains types posent un État de suite (conditionsOnExpiry).
  for (const layer of expiredLayers) effectHandler(layer.type)?.onExpire?.(next, layer, transition);
  return { participant: next, removed, status: removed.length ? 'expired' : 'unchanged' };
}

/** Stase : seules les couches de stase du porteur expirent (même échéance que expireDivineEffects) ; ses autres couches attendent. */
export function expireDivineStasis(participant, transition = {}) {
  const layers = participant?.extensions?.v5?.divineEffects || [];
  const out = expireDivineEffects({ ...participant, extensions: { ...participant.extensions, v5: { ...participant.extensions.v5, divineEffects: layers.filter(isDivineStasisLayer) } } }, transition);
  if (!out.removed.length) return { participant, removed: [] };
  const next = clone(participant);
  next.extensions.v5.divineEffects = next.extensions.v5.divineEffects.filter(layer => !out.removed.includes(layer.id));
  return { participant: next, removed: out.removed };
}

function replaceParticipants(state, participants) {
  if (Array.isArray(state?.combat?.participants)) return { ...state, combat: { ...state.combat, participants } };
  return { ...state, participants };
}




