import { initSelecteurJeu } from './selecteur-jeu.js';
import { brancherMiseAJourJeu } from './recherche-mise-a-jour.js';

/** Protège la séance en mémoire. Les envois distants ne conditionnent jamais le départ. */
function demanderDepart({ doc, exporter, lente }) {
  const dialogue = doc.createElement('dialog');
  dialogue.className = 'sortie-jeu';
  dialogue.setAttribute('aria-labelledby', 'sortie-titre');
  dialogue.setAttribute('aria-describedby', 'sortie-message');
  dialogue.innerHTML = `
    <h2 id="sortie-titre">Des modifications risquent d’être perdues</h2>
    <p id="sortie-message">${lente ? 'La sauvegarde locale prend du temps.' : 'La dernière sauvegarde locale n’est pas confirmée.'}
      Vous pouvez rester ou exporter la séance avant de quitter.</p>
    <p role="status" hidden></p>
    <div><button type="button" autofocus>Rester</button>
    <button type="button">Exporter</button>
    <button type="button" class="danger">Quitter malgré la perte</button></div>`;
  const [rester, sauvegarder, quitter] = dialogue.querySelectorAll('button');
  const statut = dialogue.querySelector('[role=status]');
  return new Promise(resoudre => {
    dialogue.addEventListener('close', () => {
      dialogue.remove();
      resoudre(dialogue.returnValue === 'quitter');
    }, { once: true });
    rester.onclick = () => dialogue.close();
    quitter.onclick = () => dialogue.close('quitter');
    sauvegarder.onclick = async () => {
      sauvegarder.disabled = true;
      try {
        const resultat = await exporter();
        statut.textContent = resultat === false ? 'Export annulé. La séance reste ouverte.'
          : 'Téléchargement demandé. Vérifiez le fichier avant de quitter.';
      } catch {
        statut.textContent = 'Export impossible. La séance reste ouverte. Réessayez avant de quitter.';
      } finally {
        statut.hidden = false;
        sauvegarder.disabled = false;
        rester.focus();
      }
    };
    doc.body.append(dialogue);
    dialogue.showModal();
  });
}

export function creerSortieSure({ etatSauvegarde, attendre, exporter, fenetre = globalThis,
  demander = demanderDepart, delai = 4000 }) {
  let decision = false;
  let departAccepte = false;
  let fermee = false;

  // Chaque promesse ne couvre que la file connue lors de sa création. Même limite pour toute l'attente.
  async function stabiliser() {
    if (!etatSauvegarde().enAttente) return true;
    let minuteur;
    const limite = new Promise(resolve => { minuteur = setTimeout(() => resolve(false), delai); });
    try {
      while (etatSauvegarde().enAttente) {
        if (!await Promise.race([attendre().then(() => true), limite])) return false;
        // Rendre la main au navigateur même si une file se renouvelle sans pause.
        if (etatSauvegarde().enAttente) await new Promise(resolve => setTimeout(resolve, 0));
      }
      return true;
    } catch { return false; }
    finally { clearTimeout(minuteur); }
  }

  const aPerdre = etat => etat.modifiee || etat.enAttente || etat.revision > etat.confirmee;
  const avantFermeture = evenement => {
    if (fermee || departAccepte || !aPerdre(etatSauvegarde())) return;
    evenement.preventDefault();
    evenement.returnValue = true;
  };
  fenetre.addEventListener('beforeunload', avantFermeture);
  // Un retour par le cache de navigation ne réutilise jamais l'autorisation précédente.
  fenetre.addEventListener('pageshow', () => { departAccepte = false; });

  async function quitter(partir) {
    if (decision || departAccepte || fermee) return false;
    decision = true;
    try {
      const stable = await stabiliser();
      if (fermee) return false;
      if (!stable || aPerdre(etatSauvegarde())) {
        const accord = await demander({ doc: fenetre.document, exporter, lente: !stable });
        if (!accord || fermee) return false;
      }
      departAccepte = true;
      try { await partir(); }
      finally {
        // Navigation refusée ou déconnexion annulée : ne pas désarmer la prochaine fermeture.
        setTimeout(() => { departAccepte = false; }, 0);
      }
      return true;
    } finally { decision = false; }
  }

  const confirmee = () => {
    const etat = etatSauvegarde();
    return !fermee && !decision && etat.disponible && !etat.erreur && !aPerdre(etat);
  };

  return {
    quitter,
    confirmee,
    actualisable: async () => await stabiliser() && confirmee(),
    // Une déconnexion subie prévaut même sur une demande de départ déjà affichée.
    fermer() {
      fermee = true;
      fenetre.removeEventListener('beforeunload', avantFermeture);
      const doc = fenetre.document;
      doc?.querySelectorAll('dialog[open]').forEach(dialogue => dialogue.close());
      if (doc?.body) doc.body.hidden = true;
    }
  };
}

/** Les trois jeux à séance locale utilisent le même menu. */
export function brancherSortieJeu(seance, exporter) {
  const sortie = creerSortieSure({ etatSauvegarde: seance.etatSauvegarde, attendre: seance.attendre, exporter });
  initSelecteurJeu({ aller: url => sortie.quitter(() => location.assign(url)) });
  brancherMiseAJourJeu(document, sortie);
  return sortie;
}
