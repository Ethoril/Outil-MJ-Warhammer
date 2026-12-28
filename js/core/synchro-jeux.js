/**
 * Synchronisation d'une séance de jeu entre postes (Cthulhu, Imperium, L'Ombre ; docs/specs/synchro-jeux/spec.md).
 * Ce module décide : il ne connaît ni Firebase (`depot`), ni la page (`surEtat`, `surConflit`, `surReception`),
 * ni les règles d'un jeu (`port`, rendu par `js/core/seance-locale.js`).
 *
 * Document en ligne : `{ revision, version, outil, ecriture, suite, date, etat }`. `ecriture` est le jeton de la modification
 * envoyée ; le curseur du poste garde celle du dernier point commun. Rien n'est écrasé si l'écriture en ligne n'est plus
 * celle du curseur. `suite` rappelle les écritures précédentes : un poste qui y retrouve son jeton n'a rien à perdre.
 * `outil` est la version de l'outil qui a écrit : un outil plus ancien pourrait perdre ce qu'il ne connaît pas, il s'abstient.
 */
import { APP_VERSION } from '../version.js';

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

/** Le navigateur sait-il lire ce texte ? */
const lisibleIci = texte => !(typeof texte === 'string' && texte.startsWith('gz:') && typeof DecompressionStream !== 'function');

export async function decoderEtat(texte) {
  if (typeof texte !== 'string') throw new RangeError('Séance en ligne illisible.');
  if (texte.startsWith('js:')) return JSON.parse(texte.slice(3));
  if (!texte.startsWith('gz:')) throw new RangeError('Séance en ligne illisible.');
  const octets = Uint8Array.from(atob(texte.slice(3)), c => c.charCodeAt(0));
  return JSON.parse(await (await passer(new Blob([octets]), new DecompressionStream('gzip'))).text());
}

const cle = document => document?.ecriture ?? null;
const estRefus = erreur => /permission.?denied/i.test(`${erreur?.code ?? ''} ${erreur?.message ?? ''}`);
const nombres = version => String(version ?? '').split('.').map(n => Number(n) || 0);
/** `a` est-elle une version de l'outil plus récente que `b` ? */
export function plusRecente(a, b) {
  const [x, y] = [nombres(a), nombres(b)];
  for (let i = 0; i < 3; i++) if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) > (y[i] ?? 0);
  return false;
}
const SUITE_MAX = 50;
const suiteDe = document => (typeof document?.suite === 'string' ? document.suite.split(' ').filter(Boolean) : []);
/** États où l'outil s'abstient de lire et d'écrire en ligne, jusqu'à un nouveau document. */
const ABSTENTIONS = ['version', 'navigateur'];
const DELAIS_REPRISE = [5_000, 15_000, 60_000];

/**
 * @param {object} o
 * @param {string} o.uid - compte connecté.
 * @param {object} o.port - `seance.synchro`.
 * @param {object} o.depot - `{ observer({ surDocument, surConnexion, surErreur }) => arrêter, transaction(fn) => { ecrit, document } }`.
 * @param {(etat: { code: string, erreur?: Error }) => void} [o.surEtat] - codes : `connexion`, `a-jour`, `envoi`, `hors-ligne`,
 *   `choix`, `version`, `navigateur`, `refus`, `erreur` ; `enAttente` : il reste quelque chose à envoyer.
 * @param {(conflit: object | null) => void} [o.surConflit] - conflit ouvert, remplacé ou clos (`null`).
 * @param {() => void} [o.surReception] - la séance du poste vient d'être remplacée par celle du compte.
 * @param {() => void} [o.surRelecture] - elle vient d'être relue : un autre onglet du poste l'avait changée.
 */
export function creerSynchroJeu({ uid, port, depot, surEtat = () => {}, surConflit = () => {}, surReception = () => {}, surRelecture = surReception, outil = APP_VERSION,
  delai = 800, maintenant = () => Date.now(), minuterie = globalThis }) {
  let distant; // undefined : pas encore lu ; null : rien en ligne
  let connecte = null;
  let conflit = null;
  let etat = { code: 'connexion' };
  let arreter = () => {};
  let fermee = false, refusee = false;
  let enCours = null, encore = false;
  let minuteur = null, echecs = 0;
  /** Envois partis de cette page. Un accusé perdu se reconnaît quand le document revient. */
  const partis = new Set();

  const curseur = () => { const c = port.curseur(); return c?.uid === uid ? c : null; };
  const modifiee = () => curseur()?.jeton !== port.modification().jeton;
  /** Séance d'un poste neuf, sans point commun : rien à envoyer. Calculé une fois par modification (coûteux pour L'Ombre). */
  let vierge = {};
  function posteNeuf() {
    const { jeton } = port.modification();
    if (vierge.jeton !== jeton) vierge = { jeton, vrai: port.vierge() };
    return vierge.vrai;
  }
  const aEnvoyer = () => modifiee() && !(!distant && !curseur() && posteNeuf());
  const curseurDe = (document, jeton) => ({ uid, ecriture: cle(document), revision: document.revision, jeton });

  function annoncer(code, erreur) {
    etat = { code, enAttente: aEnvoyer(), ...(erreur ? { erreur } : {}) };
    if (!fermee) surEtat(etat);
  }
  /** Au repos : hors ligne d'abord, puis ce qu'il reste à envoyer. */
  function annoncerRepos() {
    if (refusee || ABSTENTIONS.includes(etat.code)) return;
    if (conflit) annoncer('choix');
    else if (connecte === false) annoncer('hors-ligne');
    else if (distant === undefined) annoncer('connexion');
    else annoncer(aEnvoyer() ? 'envoi' : 'a-jour');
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
        annoncer(conflit ? 'choix' : connecte === false ? 'hors-ligne' : estRefus(erreur) ? 'refus' : 'erreur', erreur);
        planifier(DELAIS_REPRISE[Math.min(echecs++, DELAIS_REPRISE.length - 1)]);
      } finally { enCours = null; }
    })();
    return enCours;
  }

  /** Rend vrai s'il faut repasser aussitôt. */
  async function passage() {
    if (distant === undefined) return false;
    const connu = curseur();
    if (distant && ((Number.isInteger(distant.version) && distant.version > port.version) || plusRecente(distant.outil, outil))) return abstenir('version');
    if (distant && !lisibleIci(distant.etat)) return abstenir('navigateur');
    if (ABSTENTIONS.includes(etat.code)) annoncer('connexion');
    if (distant && (!connu || cle(distant) !== connu.ecriture)) return accueillir(distant);
    poserConflit(null);
    if (!modifiee() && distant) return false;
    if (!distant && !connu && posteNeuf()) return false;
    return envoyer(connu);
  }

  function abstenir(code) {
    poserConflit(null);
    annoncer(code);
    return false;
  }

  /** Le compte contient une écriture que ce poste n'a pas. */
  async function accueillir(document) {
    if (partis.has(document.ecriture)) { // notre propre envoi, dont l'accusé s'est perdu
      await port.poserCurseur(curseurDe(document, document.ecriture));
      return true;
    }
    let recu;
    try {
      if (!document.ecriture || !Number.isInteger(document.version)) throw new RangeError('Séance en ligne illisible.');
      recu = port.lire(await decoderEtat(document.etat), document.version);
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
    // Rien à perdre ici : rien de changé, séance d'un poste neuf, ou dernier état du poste déjà envoyé puis continué ailleurs.
    if (!modifiee() || suiteDe(document).includes(jeton) || (!curseur() && posteNeuf())) {
      try { await port.recevoir(recu, { curseur: curseurDe(document), date: document.date }); } catch (erreur) {
        if (erreur.code === 'action-locale') return true; // le MJ a agi entre-temps : repasser, la question se posera
        if (erreur.code !== 'autre-onglet') throw erreur;
        await port.relire();
        if (!fermee) surRelecture();
        return true;
      }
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
    const document = { revision: 0, version: port.version, outil, ecriture: jeton, suite: '', date: maintenant(), etat: texte };
    partis.add(jeton);
    if (partis.size > 20) partis.delete(partis.values().next().value);
    const attendue = connu?.ecriture ?? null;
    const { ecrit, document: courant } = await depot.transaction(actuel => {
      // Firebase propose parfois `null` avant d'avoir lu la vraie valeur : proposer l'envoi, le serveur le refuse et rappelle.
      if (!actuel) return { ...document, revision: (connu?.revision ?? 0) + 1 };
      if (cle(actuel) !== attendue) return undefined;
      return { ...document, suite: [...suiteDe(actuel), cle(actuel)].filter(Boolean).slice(-SUITE_MAX).join(' '),
        revision: (Number.isInteger(actuel.revision) ? actuel.revision : 0) + 1 };
    });
    // Un avis plus récent a pu arriver avant l'accusé. Un refus, lui, rend toujours l'état réel du serveur.
    if (!ecrit || !depasse(courant)) distant = courant ?? null;
    if (ecrit) await port.poserCurseur(curseurDe(courant, jeton));
    return true;
  }

  /** Écriture déjà suivie d'autres dans le document connu : avis en retard. (La révision ne suffit pas : elle repart à 1 après un retrait.) */
  const depasse = document => Boolean(cle(document)) && cle(document) !== cle(distant) && suiteDe(distant).includes(cle(document));

  function recevoirDocument(document) {
    const suivant = document ?? null;
    // Un avis en retard sur un envoi déjà confirmé ne ramène pas en arrière.
    if (depasse(suivant)) return;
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
          annoncerRepos();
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
     * `sansCopie` : le poste n'a pas pu garder la version écartée, le MJ accepte de continuer sans elle.
     */
    async resoudre(choix, id, { sansCopie = false } = {}) {
      if (!conflit || conflit.id !== id) return false;
      const { document, recu, illisible } = conflit;
      if (choix === 'ailleurs') {
        if (illisible) return false;
        await port.recevoir(recu, { curseur: curseurDe(document), date: document.date, raison: 'avant-synchro', sansCopie });
        if (!fermee) surReception();
      } else {
        await port.garderIci(illisible ? null : recu, { uid, ecriture: cle(document), revision: document.revision, jeton: null }, { sansCopie });
      }
      poserConflit(null);
      travailler();
      return true;
    },
    /** Contenu, prêt à télécharger, de la version que ce choix écarterait. */
    fichierEcarte: choix => (choix === 'ici' ? port.fichier(conflit.recu) : port.fichier()),
    fermer() {
      fermee = true;
      minuterie.clearTimeout(minuteur);
      arreter();
      cesserEcoute();
    }
  };
}
