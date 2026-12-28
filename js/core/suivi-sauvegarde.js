/**
 * File des sauvegardes locales des séances. Les révisions vivent en mémoire.
 * La révision zéro désigne la séance initiale ou relue, sans action du MJ à perdre.
 * Une écriture recopie tout l’état. Sa réussite couvre les révisions antérieures.
 */
export function creerSuiviSauvegarde({ creerPersistance, version, instantane, reprendre, surSauvegarde }) {
  let revision = 0, confirmee = 0, enCours = 0;
  let erreur = null, persistance = null, ouverture = null;
  let remplacement = false; // `reception` : séance reçue sans rien à perdre ici, qui cède si le MJ agit avant la fin
  /** Dernier point commun avec le compte (js/core/synchro-jeux.js), écrit avec la séance dans le même enregistrement. */
  let curseur = null;
  let file = Promise.resolve();

  // Un état local d’une version entière plus récente, même méconnaissable, n’est jamais lu ni écrasé.
  const FUTUR = 'Sauvegarde d’une version plus récente de l’outil conservée : mettez l’outil à jour. Travail en mémoire seulement : exportez-le avant de quitter.';
  function verifier(brut) {
    if (Number.isInteger(brut?.version) && brut.version > version) throw new Error(FUTUR);
  }

  /**
   * Écriture venue de la synchronisation, pas du MJ : elle ne doit pas recouvrir ce qu'un autre onglet du poste a enregistré
   * entre-temps. Le jeton enregistré est comparé, dans la transaction même, au dernier que cette page a lu ou écrit (`enBase`).
   * Un outil d'avant la synchronisation enregistre sans jeton : l'absence compte aussi.
   */
  const jetonDe = brut => brut?.modification?.jeton;
  let enBase;
  const autreOnglet = brut => Boolean(brut) && jetonDe(brut) !== enBase;
  function verifierOnglet(brut) {
    verifier(brut);
    if (autreOnglet(brut)) {
      throw Object.assign(new Error('La séance a changé dans un autre onglet de ce poste.'), { code: 'autre-onglet' });
    }
  }

  function etatSauvegarde() {
    return { revision, confirmee, modifiee: revision > confirmee,
      disponible: persistance !== null, enAttente: enCours > 0, erreur };
  }

  // demarrer() signale son échec à l'appelant, attendre() laisse la file utilisable.
  // Une action peut s'ajouter pendant l'attente. Il faut relire etatSauvegarde() au retour.
  function ajouter(operation) {
    enCours++;
    const resultat = file.then(operation);
    const terminer = () => { enCours--; };
    file = resultat.then(terminer, terminer);
    return resultat;
  }

  async function enregistrer(donnees, numero) {
    try {
      await persistance.saveAtomic({ ...donnees, verifier });
      enBase = jetonDe(donnees.state);
      confirmee = numero;
      erreur = null;
    } catch (e) {
      erreur = e;
    }
    surSauvegarde(erreur);
  }

  function ecrire() {
    const numero = ++revision;
    if (!persistance) return file;
    const donnees = { state: instantane(), session: curseur };
    ajouter(() => enregistrer(donnees, numero));
    return file;
  }

  // Réserver la séance dès le clic, y compris pendant la lecture du point à restaurer.
  // Une écriture ordinaire peut être rattrapée par la suivante. Un point manqué, non.
  // Sans `reason` (séance reçue du compte sans rien à perdre ici), aucun point n'est créé.
  // `preparer` peut rendre un nouveau `curseur` et un `point` à garder à la place de la séance courante.
  // `garde` : remplacement demandé par la synchronisation. Sans `reason`, il échoue (code `autre-onglet`) si un autre onglet a
  // enregistré autre chose ; avec `reason`, cette autre séance passe elle aussi dans les versions précédentes.
  // Une réception sans `reason` ne bloque pas le MJ : s'il agit avant la fin, elle échoue (code `action-locale`) et son action reste.
  // `memeSansEcrire` : le MJ a déjà mis l'autre version à l'abri ; si l'écriture échoue, la séance change en mémoire et l'erreur reste dite.
  async function remplacer(reason, preparer, { garde = false, memeSansEcrire = false } = {}) {
    if (remplacement) throw new Error('Un remplacement de séance est déjà en cours.');
    const reception = garde && !reason;
    const depart = revision;
    remplacement = reception ? 'reception' : true;
    try {
      return await ajouter(async () => {
        const refus = !persistance && curseur && reason === 'avant-import'
          ? 'Ce poste n’enregistre rien : importer ici remplacerait la séance du compte sans en garder de copie. Importez ce fichier depuis un autre poste.'
          : 'La séance est conservée. Impossible de créer le point de restauration. Exportez-la avant de continuer.';
        const sansCopie = cause => Object.assign(new Error(refus, { cause }), { code: 'sans-copie' });
        // Une page vierge sans stockage peut encore ouvrir un premier fichier en mémoire.
        if (!persistance && reason && (revision !== 0 || curseur || reason !== 'avant-import')) throw sansCopie();
        const { state, appliquer, curseur: suivant = curseur, point } = await preparer();
        if (persistance) {
          const restore = reason ? { reason, state: point ?? instantane(false) } : null;
          try {
            if (garde && reason) {
              const enregistre = await persistance.load();
              if (autreOnglet(enregistre)) {
                await persistance.saveAtomic({ restore: { reason: 'autre-onglet', state: enregistre }, verifier });
              }
            }
            await persistance.saveAtomic({ state, session: suivant, restore, verifier: garde && !reason ? verifierOnglet : verifier });
            enBase = jetonDe(state);
            erreur = null;
          } catch (e) {
            if (e.code === 'autre-onglet') throw e;
            erreur = e;
            surSauvegarde(e);
            if (!memeSansEcrire) throw e.message === FUTUR || !reason ? e : sansCopie(e);
          }
        }
        // L'écriture de l'action attend déjà dans la file : elle remettra la séance du poste à la place de celle reçue.
        if (reception && revision !== depart) throw Object.assign(new Error('La séance a changé pendant la réception.'), { code: 'action-locale' });
        curseur = suivant;
        appliquer();
        if (persistance || reason) revision++;
        if (persistance && !(memeSansEcrire && erreur)) {
          confirmee = revision;
          erreur = null;
          surSauvegarde(null);
        }
      });
    } finally {
      remplacement = false;
    }
  }

  /** Déplace le point commun, avec la séance du moment, à son tour dans la file. */
  function poserCurseur(suivant) {
    curseur = suivant;
    if (!persistance) return Promise.resolve();
    return ajouter(async () => {
      const numero = revision, state = instantane();
      try {
        await persistance.saveAtomic({ state, session: curseur, verifier: verifierOnglet });
        enBase = jetonDe(state);
        confirmee = numero;
        erreur = null;
      } catch (e) {
        if (e.code === 'autre-onglet') return; // l'enregistrement de l'autre onglet reste entier, avec son propre point commun
        erreur = e;
      }
      surSauvegarde(erreur);
    });
  }

  /** Reprend la séance enregistrée par un autre onglet du poste. À n'appeler que si cette page n'a rien à perdre. */
  async function relire() {
    if (remplacement) throw new Error('Un remplacement de séance est déjà en cours.');
    remplacement = true;
    try {
      await ajouter(async () => {
        const brut = await persistance.load(), session = await persistance.readSession();
        verifier(brut);
        reprendre(brut);
        enBase = jetonDe(brut);
        curseur = session ?? null;
        confirmee = revision;
      });
    } finally { remplacement = false; }
  }

  async function ouvrir() {
    let base;
    let issue = 'neuve';
    try {
      const candidate = creerPersistance();
      await candidate.open();
      base = candidate;
      const brut = await base.load();
      const session = brut ? await base.readSession?.() : null;
      if (brut) {
        verifier(brut);
        enBase = jetonDe(brut);
        // Ne pas écraser la séance locale ni celle déjà modifiée en mémoire.
        if (revision) throw new Error('Séance modifiée pendant la lecture de la sauvegarde.');
        try {
          reprendre(brut);
          curseur = session ?? null;
          issue = 'reprise';
        } catch {
          await base.saveAtomic({ restore: { reason: 'illisible', state: brut }, verifier });
          issue = 'illisible';
        }
      }
    } catch (e) {
      erreur = e;
      base?.close();
      throw e;
    }
    // Aucune écriture ni relecture implicite si l'ouverture ou la lecture a échoué.
    persistance = base;
    if (issue !== 'reprise') await enregistrer({ state: instantane(), session: curseur }, revision);
    return issue;
  }

  return {
    etatSauvegarde,
    attendre: () => file,
    demarrer: () => ouverture ??= ajouter(ouvrir),
    ecrire, remplacer, poserCurseur, relire,
    curseur: () => curseur,
    remplacementEnCours: () => remplacement === true,
    points: async () => persistance ? persistance.listRestorePoints() : [],
    fermer: () => persistance?.close()
  };
}
