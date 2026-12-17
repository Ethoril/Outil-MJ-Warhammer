// Effets de touche des armes de Reikland Miscellanea (L31), automatisés sur décision du MJ du 17/12 :
//  - Encensoir (Fléau-encensoir, p. 33) : « A censer-flail gives a struck target +SL Ablaze Conditions » : la cible touchée gagne autant
//    d'états Enflammé que les DR de l'attaque. Précédent pour 0 DR : `conditionsPerSl` des sorts (v5-spell-contracts.js,
//    `level: Math.max(0, sl)`) : 0 DR, 0 état.
//  - Arachnéenne X (Spiderborn, p. 15) : l'attaque de l'arme applique le Trait Web (X) exactement comme le moteur le fait pour une créature
//    qui a Web (`planNaturalAttack(…, 'web')` de creature-combat.js) : Enchevêtré de Force X sur toute touche. La règle de Web n'est pas recopiée.
// Module pur : rend les états proposés, sans rien écrire.

import { planNaturalAttack, naturalEffectState } from './creature-combat.js';
import { eonirQualityGrants } from './eonir-qualities.js';

const idsOf = qualities => (Array.isArray(qualities) ? qualities : []).map(word => (typeof word === 'string' ? word : word?.id));

/**
 * États que les Qualités Reikland de l'arme infligent à la cible touchée.
 * `{ qualities, resolutionId, authorId, dr }` : `dr` est le DR de l'attaque (net en opposition) ; `[]` sans touche (l'appelant ne l'invoque qu'à la touche).
 */
export function reiklandWeaponHitStates({ qualities = [], resolutionId = '', authorId = null, dr = 0 } = {}) {
  const states = [];
  const ids = idsOf(qualities);
  if (ids.includes('encensoir')) {
    const level = Math.max(0, Math.trunc(Number(dr)) || 0);
    if (level > 0) states.push({ id: `${resolutionId}:quality:encensoir`, key: 'enflamme', name: 'Enflammé', level, source: { kind: 'quality', keywordId: 'encensoir', authorId } });
  }
  const web = eonirQualityGrants({ keywords: qualities }).traits.find(trait => trait.name === 'Web');
  if (web) {
    const plan = planNaturalAttack({ traits: [{ name: 'Web', rating: web.rating }] }, 'web');
    for (const effect of plan.effects) if (effect.trigger === 'touche' && effect.state) states.push(naturalEffectState(resolutionId, plan.key, effect));
  }
  return states;
}
