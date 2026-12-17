// Qualités d'objet eonir de Reikland Miscellanea (L31 p. 15) : Spiderborn (40 à 80) et Warded (7+ à 9+).
// Module sans dépendance (lu par les moteurs de nature, de protection et d'équipement, sans cycle).
//  - Spiderborn (id « arachneenne ») : l'arme compte comme ayant le Trait Web (Rating) et comme Magique.
//  - Warded (id « protegee ») : le porteur de l'armure compte comme ayant le Trait Ward (Rating).
// Le Rating est le paramètre de la Qualité ; sans Rating lisible, aucun Trait n'est donné (rien n'est inventé).

export const SPIDERBORN_ID = 'arachneenne';
export const WARDED_ID = 'protegee';

const wordsOf = item => (Array.isArray(item?.keywords) ? item.keywords : [])
  .map(word => (typeof word === 'string' ? { id: word, parameter: '' } : { id: word?.id, parameter: word?.parameter ?? '' }))
  .filter(word => word.id);

const ratingOf = parameter => {
  const value = Number.parseInt(String(parameter ?? '').trim(), 10);
  return Number.isInteger(value) && value >= 1 ? value : null;
};

/**
 * Ce que les Qualités eonir d'un objet donnent : `traits` (Traits de créature « comptés » : Web pour Spiderborn, Ward pour Warded)
 * et `magical` (l'arme compte comme Magique, Spiderborn seulement). Un objet sans ces Qualités donne `{ traits: [], magical: false }`.
 */
export function eonirQualityGrants(item) {
  const traits = [];
  let magical = false;
  for (const word of wordsOf(item)) {
    if (word.id === SPIDERBORN_ID) {
      magical = true;
      const rating = ratingOf(word.parameter);
      if (rating !== null) traits.push({ name: 'Web', rating });
    } else if (word.id === WARDED_ID) {
      const rating = ratingOf(word.parameter);
      if (rating !== null && rating <= 10) traits.push({ name: 'Ward', rating });
    }
  }
  return { traits, magical };
}

/** Vrai si une liste de Qualités (identifiants ou `{ id }`) rend l'arme Magique : Magique elle-même ou Spiderborn. */
export const qualitiesMakeMagical = qualities => (qualities || [])
  .map(word => (typeof word === 'string' ? word : word?.id))
  .some(id => id === 'magique' || id === SPIDERBORN_ID);
