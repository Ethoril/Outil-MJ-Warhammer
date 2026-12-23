/** Synchronisation entre postes, à l'écran : état dans l'en-tête et question quand deux postes ont changé chacun de leur côté. */
import { creerSynchroJeu } from '../core/synchro-jeux.js';
import { ouvrirDepot } from '../core/depot-jeux.js';

export const TEXTES_SYNCHRO = Object.freeze({
  connexion: 'Synchronisation : connexion…',
  'a-jour': 'Synchronisé avec le compte',
  envoi: 'Envoi au compte…',
  'hors-ligne': 'Hors ligne : envoi au retour du réseau',
  choix: 'Deux versions de la séance : choisir',
  version: 'Séance du compte plus récente que l’outil : mettez l’outil à jour',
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
 * @param {() => void} o.surReception - la séance vient d'être remplacée : écran à refaire.
 */
export async function brancherSynchro({ compte, jeu, seance, apres, resume, message, surReception, ouvrir = ouvrirDepot, doc = document }) {
  const statut = doc.createElement('span');
  statut.id = 'statut-synchro';
  statut.className = 'statut';
  const bouton = doc.createElement('button');
  bouton.type = 'button';
  bouton.id = 'synchro-choisir';
  bouton.textContent = TEXTES_SYNCHRO.choix;
  bouton.hidden = true;
  apres.after(statut, bouton);

  const montrer = ({ code, erreur }) => {
    statut.dataset.etat = code;
    statut.textContent = TEXTES_SYNCHRO[code] ?? '';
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
  const synchro = creerSynchroJeu({
    uid: compte.uid, port: seance.synchro, depot, surEtat: montrer,
    surConflit: conflit => { dialogue?.close(); if (conflit) demander(conflit); },
    surReception: () => { surReception(); message('Séance reçue de votre compte.'); }
  });

  function demander(conflit) {
    const boite = doc.createElement('dialog');
    dialogue = boite;
    boite.className = 'synchro-jeu';
    boite.setAttribute('aria-labelledby', 'synchro-titre');
    boite.innerHTML = `
      <h2 id="synchro-titre"></h2>
      <p data-texte></p>
      <dl><dt>Sur ce poste</dt><dd data-local></dd><dt>Sur le compte</dt><dd data-en-ligne></dd></dl>
      <p data-suite></p>
      <p role="alert" data-erreur hidden></p>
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
    boite.addEventListener('click', async ev => {
      const choix = ev.target.closest('[data-choix]')?.dataset.choix;
      if (!choix) return;
      if (choix === 'tard') return boite.close();
      const boutons = boite.querySelectorAll('button');
      for (const b of boutons) b.disabled = true;
      try {
        if (await synchro.resoudre(choix, conflit.id) && choix === 'ici') message('Séance de ce poste gardée et envoyée au compte.');
      } catch (erreur) {
        ecrire('[data-erreur]', erreur.message);
        boite.querySelector('[data-erreur]').hidden = false;
        for (const b of boutons) b.disabled = false;
      }
    });
    boite.addEventListener('close', () => { boite.remove(); if (dialogue === boite) dialogue = null; });
    doc.body.append(boite);
    boite.showModal();
  }
  bouton.addEventListener('click', () => { if (synchro.conflit && !dialogue) demander(synchro.conflit); });
  // Page masquée ou quittée : ne pas attendre le délai d'envoi.
  doc.addEventListener('visibilitychange', () => { if (doc.visibilityState === 'hidden') synchro.pousser(); });

  synchro.demarrer();
  return synchro;
}
