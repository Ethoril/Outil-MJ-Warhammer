/** Synchronisation entre postes, à l'écran : état dans l'en-tête et question quand deux postes ont changé chacun de leur côté. */
import { creerSynchroJeu } from '../core/synchro-jeux.js';
import { ouvrirDepot } from '../core/depot-jeux.js';

export const TEXTES_SYNCHRO = Object.freeze({
  connexion: 'Synchronisation : connexion…',
  'a-jour': 'Synchronisé avec le compte',
  envoi: 'Envoi au compte…',
  'hors-ligne': 'Hors ligne',
  choix: 'Deux versions de la séance : choisir',
  version: 'Séance écrite par un outil plus récent : mettez l’outil à jour pour synchroniser',
  navigateur: 'Navigateur trop ancien pour synchroniser : séance gardée sur ce poste',
  refus: 'Synchronisation refusée par le serveur : séance gardée sur ce poste',
  erreur: 'Synchronisation en échec : nouvel essai automatique'
});

const quand = date => (Number.isFinite(date) && date > 0 ? `modifiée le ${new Date(date).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })}` : 'date inconnue');

/**
 * @param {object} o
 * @param {{ uid: string }} o.compte
 * @param {string} o.jeu
 * @param {object} o.seance
 * @param {HTMLElement} o.apres - l'état s'affiche juste après cet élément.
 * @param {(bilan: object) => string} o.resume - « 3 profil(s), rencontre en cours ».
 * @param {(texte: string, type?: string) => void} o.message
 * @param {(contenu: object, suffixe: string) => void} o.telecharger - enregistre une séance écartée dans un fichier.
 * @param {() => void} o.surReception - la séance vient d'être remplacée : écran à refaire.
 */
export async function brancherSynchro({ compte, jeu, seance, apres, resume, message, telecharger, surReception, ouvrir = ouvrirDepot, doc = document }) {
  const statut = doc.createElement('span');
  statut.id = 'statut-synchro';
  statut.className = 'statut';
  const bouton = doc.createElement('button');
  bouton.type = 'button';
  bouton.id = 'synchro-choisir';
  bouton.textContent = TEXTES_SYNCHRO.choix;
  bouton.hidden = true;
  apres.after(statut, bouton);

  const montrer = ({ code, erreur, enAttente }) => {
    statut.dataset.etat = code;
    // Les envois ordinaires ne sont pas lus à voix haute ; une coupure, un refus ou un échec, oui.
    statut.setAttribute('aria-live', ['connexion', 'envoi', 'a-jour'].includes(code) ? 'off' : 'polite');
    statut.textContent = `${TEXTES_SYNCHRO[code] ?? ''}${code === 'hors-ligne' && enAttente ? ' : envoi au retour du réseau' : ''}`;
    statut.title = erreur?.message ?? '';
    statut.hidden = code === 'choix';
    bouton.hidden = code !== 'choix';
  };
  montrer({ code: 'connexion' });

  let depot;
  try { depot = await ouvrir(compte.uid, jeu); } catch (erreur) {
    console.warn('⚠️ Synchronisation indisponible :', erreur);
    montrer({ code: 'erreur', erreur });
    statut.textContent = 'Synchronisation indisponible : séance gardée sur ce poste';
    return null;
  }
  if (!depot) { statut.remove(); bouton.remove(); return null; }

  let dialogue = null;
  let reporte = false; // « Décider plus tard » : la question ne se rouvre que par le bouton
  const synchro = creerSynchroJeu({
    uid: compte.uid, port: seance.synchro, depot, surEtat: montrer,
    surConflit(conflit) {
      if (!conflit) reporte = false;
      const ouverte = dialogue;
      dialogue = null;
      ouverte?.close();
      if (conflit && (ouverte || !reporte)) demander(conflit); // question rouverte à la main puis changée sous les yeux : la reposer à jour
    },
    surReception: () => { surReception(); message('Séance reçue de votre compte.'); },
    surRelecture: () => { surReception(); message('Séance reprise : un autre onglet de ce poste l’avait changée.'); }
  });

  function demander(conflit) {
    const boite = doc.createElement('dialog');
    dialogue = boite;
    boite.className = 'synchro-jeu';
    boite.setAttribute('aria-labelledby', 'synchro-titre');
    boite.setAttribute('aria-describedby', 'synchro-texte');
    boite.innerHTML = `
      <h2 id="synchro-titre"></h2>
      <p id="synchro-texte" data-texte></p>
      <dl><dt>Sur ce poste</dt><dd data-local></dd><dt>Sur le compte</dt><dd data-en-ligne></dd></dl>
      <p data-suite></p>
      <p role="alert" data-erreur hidden></p>
      <div data-secours hidden><button type="button" data-choix="fichier">Enregistrer la version écartée dans un fichier</button>
      <button type="button" data-choix="sans-copie" class="danger" disabled>Continuer sans copie sur ce poste</button></div>
      <div><button type="button" data-choix="ici">Garder celle de ce poste</button>
      <button type="button" data-choix="ailleurs">Prendre celle du compte</button>
      <button type="button" data-choix="tard" autofocus>Décider plus tard</button></div>`;
    const ecrire = (zone, texte) => { boite.querySelector(zone).textContent = texte; };
    const { local, enLigne, illisible, premiere } = conflit;
    ecrire('h2', illisible ? 'La séance du compte est illisible' : 'Quelle séance garder ?');
    ecrire('[data-texte]', illisible ? 'L’outil n’arrive pas à lire la séance enregistrée sur le compte. Elle n’a pas été touchée.'
      : premiere ? 'Ce poste et votre compte contiennent chacun une séance différente.'
        : 'La séance a changé sur ce poste et sur un autre depuis leur dernière synchronisation.');
    ecrire('[data-local]', `${resume(local.bilan)}, ${quand(local.date)}`);
    ecrire('[data-en-ligne]', illisible ? 'illisible' : `${resume(enLigne.bilan)}, ${quand(enLigne.date)}`);
    ecrire('[data-suite]', illisible ? 'Garder celle de ce poste remplacera définitivement celle du compte.'
      : 'L’autre restera dans « Fichiers », « Versions précédentes » de ce poste. Rien n’est envoyé tant que vous n’avez pas choisi.');
    boite.querySelector('[data-choix=ailleurs]').hidden = illisible;
    let refuse = null; // choix dont la copie de secours a échoué
    boite.addEventListener('click', async ev => {
      let choix = ev.target.closest('[data-choix]')?.dataset.choix;
      if (!choix) return;
      if (choix === 'fichier') {
        telecharger(synchro.fichierEcarte(refuse), 'ecartee');
        boite.querySelector('[data-choix="sans-copie"]').disabled = false;
        return;
      }
      const sansCopie = choix === 'sans-copie';
      if (sansCopie) choix = refuse;
      if (choix === 'tard') return boite.close();
      const boutons = boite.querySelectorAll('button');
      for (const b of boutons) b.disabled = true;
      try {
        if (await synchro.resoudre(choix, conflit.id, { sansCopie }) && choix === 'ici') message('Séance de ce poste gardée. L’envoi au compte suit.');
      } catch (erreur) {
        console.warn('⚠️ Choix de synchronisation refusé :', erreur);
        const sansSecours = erreur.code !== 'sans-copie';
        if (!sansSecours) refuse = choix;
        ecrire('[data-erreur]', sansSecours ? `Choix non appliqué, réessayez : ${erreur.message}` : 'Ce poste n’a pas pu garder une copie de la version écartée. Enregistrez-la d’abord dans un fichier, puis continuez.');
        boite.querySelector('[data-erreur]').hidden = false;
        boite.querySelector('[data-secours]').hidden = sansSecours;
        for (const b of boutons) b.disabled = b.dataset.choix === 'sans-copie';
      }
    });
    boite.addEventListener('close', () => {
      boite.remove();
      if (dialogue !== boite) return; // fermée par la synchronisation
      dialogue = null;
      reporte = Boolean(synchro.conflit);
    });
    doc.body.append(boite);
    boite.showModal();
  }
  bouton.addEventListener('click', () => { if (synchro.conflit && !dialogue) demander(synchro.conflit); });
  // Page masquée ou quittée : ne pas attendre le délai d'envoi.
  doc.addEventListener('visibilitychange', () => { if (doc.visibilityState === 'hidden') synchro.pousser(); });

  synchro.demarrer();
  return synchro;
}
