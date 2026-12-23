/**
 * Synchronisation d'une séance de jeu entre postes (Cthulhu, Imperium, L'Ombre ; docs/specs/synchro-jeux/spec.md).
 * Ce module décide : il ne connaît ni Firebase (`depot`), ni la page (`surEtat`, `surConflit`, `surReception`),
 * ni les règles d'un jeu (`port`, rendu par `js/core/seance-locale.js`).
 *
 * Document en ligne : `{ revision, version, ecriture, date, etat }`. `ecriture` identifie un envoi ; le curseur du poste
 * garde celle du dernier point commun. Rien n'est écrasé si l'écriture en ligne n'est plus celle du curseur.
 */
const identifiant = () => globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2) + Date.now().toString(36);

const octetsVersTexte = octets => {
  let binaire = '';
  for (let i = 0; i < octets.length; i += 0x8000) binaire += String.fromCharCode(...octets.subarray(i, i + 0x8000));
  return btoa(binaire);
};
const passer = async (blob, flux) => new Response(blob.stream().pipeThrough(flux));

/** Limite de la règle d'accès, sous celle de Firebase (10 Mo par texte). */
export const TAILLE_MAX = 8_000_000;

/** État → texte : JSON compressé (« gz: »), ou JSON nu (« js: ») si le navigateur ne sait pas compresser. */
export async function encoderEtat(contenu) {
  const json = JSON.stringify(contenu);
  if (typeof CompressionStream !== 'function') return `js:${json}`;
  const reponse = await passer(new Blob([json]), new CompressionStream('gzip'));
  return `gz:${octetsVersTexte(new Uint8Array(await reponse.arrayBuffer()))}`;
}

export async function decoderEtat(texte) {
  if (typeof texte !== 'string') throw new RangeError('Séance en ligne illisible.');
  if (texte.startsWith('js:')) return JSON.parse(texte.slice(3));
  if (!texte.startsWith('gz:')) throw new RangeError('Séance en ligne illisible.');
  const octets = Uint8Array.from(atob(texte.slice(3)), c => c.charCodeAt(0));
  return JSON.parse(await (await passer(new Blob([octets]), new DecompressionStream('gzip'))).text());
}

const cle = document => document?.ecriture ?? null;
const estRefus = erreur => /permission.?denied/i.test(`${erreur?.code ?? ''} ${erreur?.message ?? ''}`);
const DELAIS_REPRISE = [5_000, 15_000, 60_000];

/**
 * @param {object} o
 * @param {string} o.uid - compte connecté.
 * @param {object} o.port - `seance.synchro`.
 * @param {object} o.depot - `{ observer({ surDocument, surConnexion, surErreur }) => arrêter, transaction(fn) => { ecrit, document } }`.
 * @param {(etat: { code: string, erreur?: Error }) => void} [o.surEtat] - codes : `connexion`, `a-jour`, `envoi`, `hors-ligne`,
 *   `choix`, `version`, `refus`, `erreur`.
 * @param {(conflit: object | null) => void} [o.surConflit] - conflit ouvert, remplacé ou clos (`null`).
 * @param {() => void} [o.surReception] - la séance du poste vient d'être remplacée par celle du compte.
 */
export function creerSynchroJeu({ uid, port, depot, surEtat = () => {}, surConflit = () => {}, surReception = () => {},
  delai = 800, maintenant = () => Date.now(), minuterie = globalThis }) {
  let distant; // undefined : pas encore lu ; null : rien en ligne
  let connecte = null;
  let conflit = null;
  let etat = { code: 'connexion' };
  let arreter = () => {};
  let fermee = false, refusee = false;
  let enCours = null, encore = false;
  let minuteur = null, echecs = 0;
  /** Envois partis de cette page : écriture → jeton. Un accusé perdu se reconnaît quand le document revient. */
  const partis = new Map();

  const curseur = () => { const c = port.curseur(); return c?.uid === uid ? c : null; };
  const modifiee = () => curseur()?.jeton !== port.modification().jeton;
  const curseurDe = (document, jeton) => ({ uid, ecriture: cle(document), revision: document.revision, jeton });

  function annoncer(code, erreur) {
    etat = erreur ? { code, erreur } : { code };
    if (!fermee) surEtat(etat);
  }
  /** Au repos : hors ligne d'abord, puis ce qu'il reste à envoyer. */
  function annoncerRepos() {
    if (refusee || conflit || etat.code === 'version') return;
    if (connecte === false) annoncer('hors-ligne');
    else if (distant === undefined) annoncer('connexion');
    else annoncer(modifiee() && !(distant === null && !curseur() && port.vierge()) ? 'envoi' : 'a-jour');
  }
  function poserConflit(suivant) {
    if (!suivant && !conflit) return;
    if (suivant && conflit && suivant.id === conflit.id) return;
    conflit = suivant;
    if (suivant) annoncer('choix');
    if (!fermee) surConflit(conflit);
  }

  function planifier(attente) {
    if (fermee || refusee) return;
    minuterie.clearTimeout(minuteur);
    minuteur = minuterie.setTimeout(() => { minuteur = null; travailler(); }, attente);
  }

  /** Un seul passage à la fois ; une demande arrivée pendant un passage en relance un. */
  function travailler() {
    if (fermee || refusee) return Promise.resolve();
    if (enCours) { encore = true; return enCours; }
    minuterie.clearTimeout(minuteur);
    minuteur = null;
    enCours = (async () => {
      try {
        do { encore = false; } while ((await passage() || encore) && !fermee && !refusee);
        echecs = 0;
        annoncerRepos();
      } catch (erreur) {
        // La lecture passe (sinon `surErreur` aurait tout arrêté) : un envoi refusé se retente, moins souvent à chaque fois.
        annoncer(connecte === false ? 'hors-ligne' : estRefus(erreur) ? 'refus' : 'erreur', erreur);
        planifier(DELAIS_REPRISE[Math.min(echecs++, DELAIS_REPRISE.length - 1)]);
      } finally { enCours = null; }
    })();
    return enCours;
  }

  /** Rend vrai s'il faut repasser aussitôt. */
  async function passage() {
    if (distant === undefined) return false;
    const connu = curseur();
    if (distant && (!connu || cle(distant) !== connu.ecriture)) return accueillir(distant);
    poserConflit(null);
    if (!modifiee() && distant) return false;
    if (!distant && !connu && port.vierge()) return false;
    return envoyer(connu);
  }

  /** Le compte contient une écriture que ce poste n'a pas. */
  async function accueillir(document) {
    if (partis.has(document.ecriture)) { // notre propre envoi, dont l'accusé s'est perdu
      await port.poserCurseur(curseurDe(document, partis.get(document.ecriture)));
      return true;
    }
    if (Number.isInteger(document.version) && document.version > port.version) {
      poserConflit(null);
      annoncer('version');
      return false;
    }
    if (etat.code === 'version') annoncer('connexion');
    let recu;
    try {
      if (!document.ecriture || !Number.isInteger(document.version)) throw new RangeError('Séance en ligne illisible.');
      recu = port.lire(await decoderEtat(document.etat));
    } catch (erreur) {
      poserConflit({ id: cle(document) ?? 'illisible', illisible: true, erreur, document, get local() { return decrireLocal(); } });
      return false;
    }
    if (document !== distant) return true;
    const jeton = port.modification().jeton;
    if (port.memeContenu(recu)) {
      await port.poserCurseur(curseurDe(document, jeton));
      return true;
    }
    if (!modifiee() || (!curseur() && port.vierge())) {
      await port.recevoir(recu, { curseur: curseurDe(document), date: document.date });
      poserConflit(null);
      if (!fermee) surReception();
      return true;
    }
    poserConflit({ id: document.ecriture, illisible: false, document, recu,
      premiere: !curseur(), get local() { return decrireLocal(); }, enLigne: { date: document.date, bilan: port.bilan(recu) } });
    return false;
  }
  const decrireLocal = () => ({ date: port.modification().le, bilan: port.bilan() });

  async function envoyer(connu) {
    if (connecte !== false) annoncer('envoi');
    const { jeton } = port.modification();
    const texte = await encoderEtat(port.contenu());
    if (texte.length > TAILLE_MAX) throw new RangeError('La séance est trop volumineuse pour être synchronisée.');
    const document = { revision: 0, version: port.version, ecriture: identifiant(), date: maintenant(), etat: texte };
    partis.set(document.ecriture, jeton);
    if (partis.size > 20) partis.delete(partis.keys().next().value);
    const attendue = connu?.ecriture ?? null;
    const { ecrit, document: courant } = await depot.transaction(actuel => {
      // Firebase propose parfois `null` avant d'avoir lu la vraie valeur : proposer l'envoi, le serveur le refuse et rappelle.
      if (!actuel) return { ...document, revision: (connu?.revision ?? 0) + 1 };
      if (cle(actuel) !== attendue) return undefined;
      return { ...document, revision: (Number.isInteger(actuel.revision) ? actuel.revision : 0) + 1 };
    });
    distant = courant ?? null;
    if (ecrit) await port.poserCurseur(curseurDe(distant, jeton));
    return true;
  }

  function recevoirDocument(document) {
    const suivant = document ?? null;
    // Un avis en retard sur un envoi déjà confirmé ne ramène pas en arrière.
    if (suivant && distant && suivant.revision < distant.revision) return;
    distant = suivant;
    travailler();
  }

  const cesserEcoute = port.ecouter(() => {
    if (fermee || refusee) return;
    annoncerRepos();
    if (!conflit) planifier(delai);
  });

  return {
    get etat() { return etat; },
    get conflit() { return conflit; },
    demarrer() {
      annoncer('connexion');
      arreter = depot.observer({
        surDocument: recevoirDocument,
        surConnexion(ouverte) {
          connecte = ouverte;
          if (!enCours) annoncerRepos();
          else if (!ouverte) annoncer('hors-ligne');
          if (ouverte) travailler();
        },
        surErreur(erreur) {
          if (estRefus(erreur)) { refusee = true; annoncer('refus', erreur); } else annoncer('erreur', erreur);
        }
      }) ?? arreter;
    },
    /** Envoie sans attendre le délai (page masquée, départ). */
    pousser: () => travailler(),

    /**
     * Réponse du MJ : `ici` garde la séance du poste (celle du compte passe dans les versions précédentes, puis l'envoi part),
     * `ailleurs` prend celle du compte (celle du poste passe dans les versions précédentes).
     * `id` : conflit affiché ; s'il a changé entre-temps, rien n'est fait et la nouvelle question est déjà ouverte.
     */
    async resoudre(choix, id) {
      if (!conflit || conflit.id !== id) return false;
      const { document, recu, illisible } = conflit;
      if (choix === 'ailleurs') {
        if (illisible) return false;
        await port.recevoir(recu, { curseur: curseurDe(document), date: document.date, raison: 'avant-synchro' });
        if (!fermee) surReception();
      } else {
        await port.garderIci(illisible ? null : recu, { uid, ecriture: cle(document), revision: document.revision, jeton: null });
      }
      poserConflit(null);
      travailler();
      return true;
    },
    fermer() {
      fermee = true;
      minuterie.clearTimeout(minuteur);
      arreter();
      cesserEcoute();
    }
  };
}
