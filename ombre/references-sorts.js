// Identité des sorts de L’Ombre. La lecture n’altère ni les fiches v1, ni les soldes,
// ni les commandes d’annulation. Le catalogue n’est jamais interrogé par suffixe.
import { idDepuisNom } from './profils.js';
import { utilisationsParRang, lancerSort } from './magie.js';
import { SORTS } from './donnees/sorts.js';
import { RENVOIS } from './donnees/renvois-sorts.js';

const catalogue = new Map(SORTS.map(s => [s.id, s]));
const manuels = new Map([
  ['feerie-leurrer', 'Pas de renvoi confirmé en Féérie. Leurre relève de l’Illusion.'],
  ['enchantement-contraindre', 'Le lien avec Contrainte n’est pas établi.'],
  ['telepathie-coquille-vie', 'Le renvoi au Compagnon ne concorde pas avec Coquille vide dans le livre de base.']
]);

// L’identification bibliographique ne valide pas toutes les conséquences du sort.
const rappels = new Map([
  ['sec-feerie-egarement', 'Vérifier la ligne 5 du tableau de SEC p. 71.'],
  ['phi-arcanique-conflagration-arcanique', 'Les deux états indiqués diffèrent dans PHI p. 26.'],
  ['phi-demonologie-appel-d-un-demon-superieur', 'Lire le tableau original de PHI p. 47.']
]);

const cleImprimee = s => s?.tradition && s.nom ? s.tradition + '-' + idDepuisNom(s.nom) : null;
const titre = nom => nom.charAt(0).toUpperCase() + nom.slice(1);
const profilId = p => (p?.kind !== 'PJ' && typeof p?.modeleId === 'string' && p.modeleId !== '' ? p.modeleId : p?.profilId ?? p?.id);

export function identiteSort(p, cle) {
  if (!cle || catalogue.has(cle)) return cle;
  const renvois = RENVOIS[profilId(p) + '/' + p?.source?.livre + '-' + p?.source?.page];
  const id = renvois?.[cle];
  return catalogue.has(id) ? id : cle;
}

export function entreeSort(p, id) {
  return (p?.magie?.sorts ?? []).find(s => s && identiteSort(p, s.id ?? cleImprimee(s)) === id);
}

export function nomSort(p, cle) {
  const id = identiteSort(p, cle);
  const nom = entreeSort(p, id)?.nom;
  // Conserver notamment les deux graphies lisibles d’Abalard et du Père Justin.
  if (typeof nom === 'string' && nom.trim()) return titre(nom.trim());
  return catalogue.get(id)?.nom ?? `Sort non identifié (${cle})`;
}

// Une seule clé à la composition. Ne pas recalculer les valeurs imprimées à partir du rang.

// Validation avant toute dépense pour un PJ (la fiche n'est pas modifiée) : Puissance entière
// entre 0 et 10, rang entier dans les bornes et au plus égal à la Puissance.
function motifDonneesMagie(p, entree) {
  const puissance = p?.magie?.puissance;
  if (!Number.isInteger(puissance) || puissance < 0 || puissance > 10) {
    return 'Puissance invalide : entier entre 0 et 10 attendu. Vérifier la fiche avant tout lancement.';
  }
  const rang = entree?.rang;
  if (!Number.isInteger(rang) || rang < 0 || rang > 10 || rang > puissance) {
    return 'Rang invalide pour ce sort : entier entre 0 et ' + puissance + ' attendu. Vérifier la fiche avant tout lancement.';
  }
  return '';
}

export function reserveDeSorts(profil) {
  const { sorts, puissance } = profil.magie;
  const reserve = {};
  const puiss = Number.isInteger(puissance) && puissance >= 0 && puissance <= 10 ? puissance : null;
  for (const s of Array.isArray(sorts) ? sorts : []) {
    if (!s) continue;
    const cle = s?.id ?? cleImprimee(s);
    if (!cle) continue;
    const id = identiteSort(profil, cle);
    // Fiche incomplète : sort non calculable ignoré ici (signalé avec un motif dans choixSorts), jamais d'exception.
    const calculable = puiss !== null && !!s.id && Number.isInteger(s.rang) && s.rang >= 0 && s.rang <= puiss;
    const total = profil.kind === 'PJ'
      ? (s.utilisations ?? (calculable ? utilisationsParRang(puiss, s.rang) : null))
      : (s.utilisations ?? (s.id ? utilisationsParRang(puissance, s.rang) : null));
    if (total != null) reserve[id] = total;
  }
  return reserve;
}

// Une ligne par identité, même si deux graphies subsistent dans un ancien fichier.
// L’ordre des soldes et les noms de clés restent ceux de la sauvegarde.
export function choixSorts(p) {
  const index = new Map();
  for (const [cle, n] of Object.entries(p.reserveSorts ?? {})) {
    const id = identiteSort(p, cle);
    if (!index.has(id)) {
      const nom = nomSort(p, id);
      const fiche = catalogue.get(id);
      const sort = fiche && (fiche.nom === nom ? fiche : { ...fiche, nom });
      const rappel = rappels.get(id);
      index.set(id, { id, nom, sort, rappel, cles: [], solde: n, motif: '' });
    }
    const choix = index.get(id);
    choix.cles.push(cle);
    if (choix.solde !== n) {
      choix.motif = `Conflit de soldes (${choix.solde} et ${n}). Les deux valeurs sont conservées. Résoudre manuellement.`;
    } else if (!choix.sort) {
      choix.motif = 'Résolution manuelle. ' + (manuels.get(id) ?? 'Référence absente ou non vérifiée pour cette fiche.');
    } else if (!Number.isSafeInteger(n) || n < 0) {
      choix.motif = 'Solde invalide. Vérifier la fiche avant tout lancement.';
    } else if (n === 0) {
      choix.motif = 'Plus d’utilisation disponible.';
    } else if (id === 'arc-malediction-jugement-du-fomore') {
      choix.motif = 'Résolution manuelle. Lire ARC p. 84 pour les caractéristiques et la transformation à 20+, absentes du catalogue.';
    } else if (id === 'sec-feu-trait-de-feu-infernal' && !(p.corruption >= 1)) {
      choix.motif = 'Résolution manuelle. Corruption suffisante non établie (SEC p. 139).';
    }
    // PJ : un solde de sort retiré de la liste, ou des données de magie invalides, bloque la dépense.
    if (!choix.motif && p.kind === 'PJ') {
      const entree = p.magie ? entreeSort(p, id) : undefined;
      if (!entree) {
        choix.motif = 'Sort retiré de la liste du PJ : le solde est conservé mais non dépensable.';
      } else {
        choix.motif = motifDonneesMagie(p, entree);
        const fiche = catalogue.get(id);
        if (!choix.motif && fiche && entree.rang !== fiche.rang) {
          choix.motif = 'Rang différent du catalogue';
        }
      }
    }
  }
  // PJ : un sort de la fiche absent des soldes (fiche incomplète ou suivi partiel) est signalé, jamais recalculé.
  if (p.kind === 'PJ' && p.magie) {
    for (const s of Array.isArray(p.magie.sorts) ? p.magie.sorts : []) {
      if (!s) continue;
      const cle = s?.id ?? cleImprimee(s);
      if (!cle) continue;
      const id = identiteSort(p, cle);
      if (index.has(id)) continue;
      const nom = nomSort(p, id);
      const fiche = catalogue.get(id);
      const sort = fiche && (fiche.nom === nom ? fiche : { ...fiche, nom });
      const rappel = rappels.get(id);
      const entree = entreeSort(p, id);
      const motif = !sort
        ? 'Sort inconnu du catalogue : résolution manuelle.'
        : (!entree || motifDonneesMagie(p, entree))
          ? 'Sort incomplet (puissance ou rang manquant ou invalide) : solde inconnu, aucune utilisation déduite.'
          : 'Solde absent du suivi : non rechargé, aucun solde enregistré.';
      index.set(id, { id, nom, sort, rappel, cles: [], solde: null, motif });
    }
  }
  return [...index.values()];
}

export function choixDuSort(p, cle) {
  const id = identiteSort(p, cle);
  return choixSorts(p).find(c => c.id === id);
}

export function depenserSort(p, choix) {
  // Deux alias de même solde reflètent la même dépense. Un conflit bloque avant tout jet.
  if (!choix || choix.motif) throw new RangeError(choix?.motif || 'Sort inconnu.');
  const [cle, ...alias] = choix.cles;
  const dep = lancerSort(p.reserveSorts, cle);
  if (!dep.ok) throw new RangeError('Utilisation indisponible.');
  for (const autre of alias) dep.reserve[autre] = dep.reserve[cle];
  return dep.reserve;
}
