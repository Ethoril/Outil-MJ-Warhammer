import { createPersistence } from './persistence.js';
import { creerSuiviSauvegarde } from './suivi-sauvegarde.js';
import { createCompactStateCommand, applyStateChanges } from './commands.js';
import { createHistory, recordCommand, undo, redo, canUndo, canRedo } from './history.js';
import { JEUX } from './jeux.js';

export const FORMAT_FICHIER = 'outil-mj-sauvegarde';
export const VERSION_FICHIER = 1;

/** Jeu nommé par un fichier d’export, ou Warhammer pour son ancien format ; `null` si ce n’est pas une sauvegarde. */
export function jeuDuFichier(donnees) {
  if (!donnees || typeof donnees !== 'object' || Array.isArray(donnees)) return null;
  if (donnees.format === FORMAT_FICHIER && typeof donnees.jeu === 'string') {
    return JEUX.find(jeu => jeu.id === donnees.jeu) ?? { id: donnees.jeu, nom: donnees.nomJeu || donnees.jeu };
  }
  if ('combat' in donnees && 'reserve' in donnees) return JEUX.find(jeu => jeu.id === 'warhammer');
  return null;
}

/**
 * Séance locale d’un jeu : état courant, historique des commandes, sauvegarde suivie,
 * fichiers d’export et versions précédentes.
 * Le jeu fournit ses métadonnées, la fabrication, la relecture et la comparaison de son état,
 * sa part durable et le bilan d’un import.
 * Rend la séance publique commune, le remplacement atomique et la liste des points.
 */
export function creerSeanceLocale({ indexedDB, jeu, contexte, version, etatInitial, lireInstantane, partDurable, memeEtat, bilanImport, maintenant, surSauvegarde }) {
  let etat = etatInitial();
  let historique = createHistory();
  let compteur = 0;

  const suivi = creerSuiviSauvegarde({
    creerPersistance: () => createPersistence({ indexedDB, dbName: jeu.base, contextId: contexte }),
    version,
    instantane: (avecHistorique = true) => ({ version, ...partDurable(etat), ...(avecHistorique ? { historique } : {}) }),
    surSauvegarde,
    reprendre(brut) {
      etat = lireInstantane(brut);
      historique = brut.historique && typeof brut.historique === 'object' ? brut.historique : createHistory();
    }
  });

  /** Remplace tout l’état et repart d’un historique vide, après un point de restauration. */
  function remplacer(reason, lireEtat) {
    return suivi.remplacer(reason, async () => {
      const suivant = await lireEtat();
      const commandes = createHistory();
      return {
        state: { version, ...suivant, historique: commandes },
        appliquer() { etat = suivant; historique = commandes; }
      };
    });
  }

  /**
   * Applique `fn(etat, des)` (qui rend le nouvel état, ou le même s'il n'y a rien à faire), l'enregistre dans l'historique
   * et le sauvegarde. Rend `{ change, erreur }` ; une exception de `fn` laisse tout intact.
   */
  function agir(type, fn, des = null) {
    if (suivi.remplacementEnCours()) return { change: false, erreur: new Error('Remplacement de séance en cours.') };
    const avant = etat;
    let apres;
    try { apres = fn(avant, des); } catch (erreur) { return { change: false, erreur }; }
    if (apres === avant || memeEtat(avant, apres)) return { change: false, erreur: null };
    historique = recordCommand(historique, createCompactStateCommand({ id: `c${maintenant()}-${++compteur}`, type, before: avant, after: apres }));
    etat = apres;
    suivi.ecrire();
    return { change: true, erreur: null };
  }

  /** Annule (`undo`, `inverse`) ou rétablit (`redo`, `result`) la commande voisine. */
  function rejouer(deplacer, cote) {
    if (suivi.remplacementEnCours()) return false;
    const r = deplacer(historique);
    if (!r.command) return false;
    historique = r.history;
    etat = applyStateChanges(etat, r.command[cote].changes);
    suivi.ecrire();
    return true;
  }

  const seance = {
    get etat() { return etat; },
    get historique() { return historique; },
    peutAnnuler: () => canUndo(historique),
    peutRetablir: () => canRedo(historique),
    etatSauvegarde: suivi.etatSauvegarde,
    attendre: suivi.attendre,
    demarrer: suivi.demarrer,
    agir,
    annuler: () => rejouer(undo, 'inverse'),
    retablir: () => rejouer(redo, 'result'),
    fermer: suivi.fermer,

    /** Fichier d'export : il nomme son jeu, pour que l'autre jeu le refuse en le nommant. Aucune clé de premier niveau `reserve` ni `combat` (Warhammer le refuse). */
    exporter() {
      return { format: FORMAT_FICHIER, formatVersion: VERSION_FICHIER, jeu: jeu.id, nomJeu: jeu.nom,
        exporteLe: new Date(maintenant()).toISOString(), contenu: partDurable(etat) };
    },

    /** Remplace la séance par le contenu d'un fichier (la séance précédente reste dans les versions précédentes). */
    async importer(texte) {
      let donnees;
      try { donnees = JSON.parse(texte); } catch { throw new RangeError('Ce fichier n’est pas une sauvegarde lisible (JSON invalide).'); }
      const origine = jeuDuFichier(donnees);
      if (!origine) throw new RangeError('Ce fichier n’est pas une sauvegarde de l’Outil MJ.');
      if (origine.id !== jeu.id) throw new RangeError(`Ce fichier est une sauvegarde de ${origine.nom}, pas de ${jeu.nom} : ouvrez-le depuis ${origine.nom}.`);
      if (!Number.isInteger(donnees.formatVersion) || donnees.formatVersion < 1) throw new RangeError('Ce fichier n’est pas une sauvegarde lisible (version absente).');
      if (donnees.formatVersion > VERSION_FICHIER) throw new RangeError('Ce fichier vient d’une version plus récente de l’outil : mettez l’outil à jour pour le lire.');
      const suivant = lireInstantane({ version, ...donnees.contenu });
      await remplacer('avant-import', () => suivant);
      return bilanImport(etat);
    },

    /** Repart de l’état de départ ; la séance effacée reste dans les versions précédentes. */
    async effacer() {
      await remplacer('avant-effacement', etatInitial);
    },

    async versions() {
      return (await suivi.points()).map(({ id, createdAt, reason }) => ({ id, createdAt, reason }));
    },

    /** Relit le point dans la section protégée du remplacement. */
    async restaurer(id) {
      await remplacer('avant-restauration', async () => {
        const point = (await suivi.points()).find(p => p.id === id);
        if (!point) throw new RangeError('Cette version précédente n’existe plus.');
        return lireInstantane(point.state);
      });
    }
  };
  return { seance, remplacer, points: suivi.points };
}
