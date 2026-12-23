/**
 * Auras déclarées par le MJ autour d'un participant (contrat de liaison §10.2) : moteur pur, commun aux quatre jeux.
 * Une aura se range sur le participant de la rencontre, dans le champ facultatif `aurasCarte` (Warhammer :
 * `extensions.aurasCarte`) :
 * `{ id, nom, rayonM, nature: 'zone'|'light'|'darkness', obscures: 'partial'|'total'|null, suit, depuisRound, rounds|null, source|null }`.
 *
 * - Création validée (`creerAura`), erreurs en français ; rayon en mètres, virgule acceptée à la saisie.
 * - Durée : une aura à durée est en cours tant que `round < depuisRound + rounds` (le round de la déclaration compte pour le
 *   premier) ; sans durée, jusqu'à ce que le MJ la finisse. La fin par la durée est **calculée à la lecture** : rien n'est
 *   réécrit, annuler un changement de round fait revenir l'aura.
 * - Lecture tolérante : champ absent ou non liste = aucune aura ; une entrée mal formée est ignorée.
 * - `payloadsDesAuras` : les auras en cours de tous les participants, en charges de `mj.aura` sans `ref` (le protocole la
 *   résout par `refOf`). 1 m = 1 case (contrat §4) : `radiusCells = rayonM`.
 */

export const NATURES_AURA = Object.freeze(['zone', 'light', 'darkness']);
export const OBSCURITES_AURA = Object.freeze(['partial', 'total']);
export const NOM_AURA_MAX = 40;

const estObjet = valeur => valeur !== null && typeof valeur === 'object' && !Array.isArray(valeur);
const entierPositif = valeur => Number.isInteger(valeur) && valeur >= 1;

/** Round lu pour calculer les durées : entier ≥ 1, sinon 1 (avant le début du combat, c'est le premier round). */
export const roundLu = round => (Number.isInteger(round) && round >= 1 ? round : 1);

/** Identifiant d'une aura : unique et stable (il sert d'`auraId` à la carte). */
export function nouvelIdAura() {
  const hasard = typeof globalThis.crypto?.randomUUID === 'function' ? globalThis.crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  return `aura-${hasard}`;
}

/** Rayon saisi (nombre ou texte, virgule acceptée) : nombre fini > 0, sinon `null`. */
export function lireRayon(saisie) {
  if (typeof saisie === 'number') return Number.isFinite(saisie) && saisie > 0 ? saisie : null;
  if (typeof saisie !== 'string') return null;
  const texte = saisie.trim().replace(',', '.');
  if (!/^(\d+(\.\d*)?|\.\d+)$/.test(texte)) return null;
  const nombre = Number(texte);
  return Number.isFinite(nombre) && nombre > 0 ? nombre : null;
}

/**
 * Crée une aura à partir de la saisie du MJ. `round` : round courant (au moins 1 est retenu) ; `id` injectable (tests).
 * Rend `{ ok: true, aura }` ou `{ ok: false, champ, erreur }` (texte français, première erreur rencontrée ; `champ` : `nom`, `nature`, `rayon`, `obscures`, `rounds`).
 */
export function creerAura(saisie = {}, { round = 1, id = nouvelIdAura } = {}) {
  const nom = typeof saisie.nom === 'string' ? saisie.nom.trim() : '';
  if (!nom) return { ok: false, champ: 'nom', erreur: 'Donnez un nom à l’aura.' };
  if ([...nom].length > NOM_AURA_MAX) return { ok: false, champ: 'nom', erreur: `Le nom de l’aura tient en ${NOM_AURA_MAX} caractères au plus.` };
  const nature = saisie.nature;
  if (!NATURES_AURA.includes(nature)) return { ok: false, champ: 'nature', erreur: 'Choisissez la nature de l’aura : zone, lumière ou ténèbres.' };
  const rayonM = lireRayon(saisie.rayon);
  if (rayonM === null) return { ok: false, champ: 'rayon', erreur: 'Le rayon est un nombre de mètres supérieur à 0 (la virgule est acceptée).' };
  let obscures = null;
  if (nature === 'darkness') {
    if (!OBSCURITES_AURA.includes(saisie.obscures)) return { ok: false, champ: 'obscures', erreur: 'Choisissez si les ténèbres sont partielles ou totales.' };
    obscures = saisie.obscures;
  }
  let rounds = null;
  const brut = typeof saisie.rounds === 'string' ? saisie.rounds.trim() : saisie.rounds;
  if (brut !== '' && brut !== null && brut !== undefined) {
    const nombre = typeof brut === 'string' ? (/^\d+$/.test(brut) ? Number(brut) : NaN) : brut;
    if (!entierPositif(nombre)) return { ok: false, champ: 'rounds', erreur: 'La durée est un nombre entier de rounds, 1 au moins (laissez vide pour une aura sans limite).' };
    rounds = nombre;
  }
  const source = typeof saisie.source === 'string' && saisie.source.trim() ? saisie.source.trim() : null;
  return { ok: true, aura: {
    id: typeof id === 'function' ? id() : String(id), nom, rayonM, nature, obscures,
    // La lumière est toujours portée (contrat §10.2) : elle suit forcément son porteur.
    suit: nature === 'light' ? true : saisie.suit === true,
    depuisRound: roundLu(round), rounds, source
  } };
}

/** Une entrée relue : bien formée telle quelle, ou `null` (ignorée). */
function lireEntree(brute) {
  if (!estObjet(brute)) return null;
  const { id, nom, rayonM, nature, obscures, suit, depuisRound, rounds, source } = brute;
  if (typeof id !== 'string' || !id) return null;
  if (typeof nom !== 'string' || !nom.trim()) return null;
  if (typeof rayonM !== 'number' || !Number.isFinite(rayonM) || rayonM <= 0) return null;
  if (!NATURES_AURA.includes(nature)) return null;
  if (typeof suit !== 'boolean') return null;
  if (!entierPositif(depuisRound)) return null;
  if (rounds !== null && !entierPositif(rounds)) return null;
  return { id, nom: nom.trim(), rayonM, nature, obscures: nature === 'darkness' && OBSCURITES_AURA.includes(obscures) ? obscures : null,
    suit, depuisRound, rounds, source: typeof source === 'string' && source ? source : null };
}

/** Auras rangées sur un participant (Warhammer : `extensions.aurasCarte`), sans filtre de durée. Absent ou illisible : `[]`. */
export function lireAuras(participant) {
  const liste = participant?.aurasCarte ?? participant?.extensions?.aurasCarte;
  if (!Array.isArray(liste)) return [];
  const vues = new Set();
  const lues = [];
  for (const brute of liste) {
    const aura = lireEntree(brute);
    if (!aura || vues.has(aura.id)) continue;
    vues.add(aura.id);
    lues.push(aura);
  }
  return lues;
}

/** Vrai tant que l'aura court au round donné (calculé à la lecture, rien n'est réécrit). */
export const auraEnCours = (aura, round) => aura.rounds === null || roundLu(round) < aura.depuisRound + aura.rounds;

/** Auras en cours d'un participant au round donné. */
export const aurasEnCours = (participant, round) => lireAuras(participant).filter(aura => auraEnCours(aura, round));

/** Dernier round couvert par une aura à durée (`depuisRound + rounds - 1`), `null` sans durée. */
export const dernierRoundDeLAura = aura => (aura.rounds === null ? null : aura.depuisRound + aura.rounds - 1);

/** Durée restante affichée au MJ. */
export const texteDureeAura = aura => (aura.rounds === null ? 'jusqu’à ce que vous la finissiez' : `jusqu’à la fin du round ${dernierRoundDeLAura(aura)}`);

const LIBELLES_NATURE = Object.freeze({ zone: 'Zone', light: 'Lumière', darkness: 'Ténèbres' });
const LIBELLES_OBSCURITE = Object.freeze({ partial: 'partielles', total: 'totales' });
export const libelleNatureAura = aura => (aura.nature === 'darkness' && aura.obscures
  ? `${LIBELLES_NATURE.darkness} ${LIBELLES_OBSCURITE[aura.obscures]}` : LIBELLES_NATURE[aura.nature]);
export { LIBELLES_NATURE };

/**
 * Nouvelle liste à ranger sur le participant après une déclaration : les auras déjà rangées (illisibles comprises, jamais
 * réécrites) puis la nouvelle.
 */
export function aurasApresAjout(participant, aura) {
  const liste = participant?.aurasCarte ?? participant?.extensions?.aurasCarte;
  return [...(Array.isArray(liste) ? liste : []), aura];
}

/** Nouvelle liste à ranger après la fin d'une aura par le MJ : toutes les autres entrées restent telles quelles. */
export function aurasApresFin(participant, auraId) {
  const liste = participant?.aurasCarte ?? participant?.extensions?.aurasCarte;
  return (Array.isArray(liste) ? liste : []).filter(entree => entree?.id !== auraId);
}

/**
 * Rencontre des trois jeux sans magasin (Ombre, Cthulhu, Imperium) avec la liste d'auras rangée sur le participant `id`
 * (champ `aurasCarte`). Participant inconnu : `RangeError`. À jouer par l'action ordinaire du jeu (annulable, sauvegardée).
 */
export function rencontreAvecAuras(rencontre, id, auras) {
  if (!Array.isArray(rencontre?.participants) || !rencontre.participants.some(participant => participant?.id === id)) {
    throw new RangeError('Ce participant n’est plus dans la rencontre.');
  }
  return { ...rencontre, participants: rencontre.participants.map(participant => (participant?.id === id ? { ...participant, aurasCarte: auras } : participant)) };
}

/**
 * Charges de `mj.aura` (sans `ref`) pour les auras en cours de `participants` au round donné, avec le participant :
 * `{ participant, auraId, label, radiusCells, kind, obscures?, fixed? }`. `fixed: true` si l'aura ne suit pas, jamais pour la
 * lumière ; `obscures` pour les ténèbres seulement (absent : total par défaut côté carte). Un `auraId` n'apparaît qu'une fois.
 */
export function payloadsDesAuras(participants, round) {
  const sorties = [];
  const vus = new Set();
  for (const participant of Array.isArray(participants) ? participants : []) {
    for (const aura of aurasEnCours(participant, round)) {
      if (vus.has(aura.id)) continue;
      vus.add(aura.id);
      sorties.push({
        participant, auraId: aura.id, label: [...aura.nom].slice(0, NOM_AURA_MAX).join(''), radiusCells: aura.rayonM, kind: aura.nature,
        ...(aura.nature === 'darkness' && aura.obscures ? { obscures: aura.obscures } : {}),
        ...(aura.nature !== 'light' && !aura.suit ? { fixed: true } : {})
      });
    }
  }
  return sorties;
}
