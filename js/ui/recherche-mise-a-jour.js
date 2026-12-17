/**
 * Bouton « Rechercher une mise à jour » des quatre jeux (Warhammer, Cthulhu, Imperium, L'Ombre).
 * Interroge le service worker partagé (sw.js) via registration.update() ; une mise à jour prête
 * est appliquée par le message « wfrp-activate-update » puis la page se recharge.
 */

const MESSAGE_INDISPONIBLE = 'Recherche de mise à jour indisponible ici (pas de service worker).';
const MESSAGE_SANS_SAUVEGARDE = 'Mise à jour reportée : la sauvegarde locale n’est pas confirmée. Gardez cette page ouverte et vérifiez votre export.';
const MESSAGE_HORS_LIGNE = 'Recherche de mise à jour impossible hors connexion.';

/**
 * Demande au service worker de chercher une mise à jour et conclut sur son état.
 * @param {object} [options]
 * @param {Navigator} [options.navigatorRef] - Navigateur à utiliser (testable).
 * @param {Function} [options.setTimeoutRef] - setTimeout injectable.
 * @param {Function} [options.clearTimeoutRef] - clearTimeout injectable.
 * @param {number} [options.attenteMs] - Attente max de la fin d'installation (ms).
 * @returns {Promise<{ etat: 'indisponible'|'hors-ligne'|'disponible'|'telechargement'|'interrompue'|'aucune', message: string }>}
 */
export async function rechercherMiseAJour({ navigatorRef = globalThis.navigator, setTimeoutRef = globalThis.setTimeout, clearTimeoutRef = globalThis.clearTimeout, attenteMs = 60000 } = {}) {
  const serviceWorker = navigatorRef?.serviceWorker;
  if (typeof serviceWorker?.getRegistration !== 'function') {
    return { etat: 'indisponible', message: MESSAGE_INDISPONIBLE };
  }
  let registration;
  try {
    registration = await serviceWorker.getRegistration();
  } catch {
    registration = null;
  }
  if (!registration) return { etat: 'indisponible', message: MESSAGE_INDISPONIBLE };

  try {
    await registration.update();
  } catch {
    return { etat: 'hors-ligne', message: MESSAGE_HORS_LIGNE };
  }

  // Un nouveau worker s'installe : attendre qu'il sorte de « installing » avant de conclure.
  const installing = registration.installing;
  if (installing && installing.state === 'installing') {
    await new Promise(resolve => {
      let timer = null;
      const nettoyer = () => {
        if (timer !== null) clearTimeoutRef(timer);
        installing.removeEventListener('statechange', onStateChange);
      };
      const onStateChange = () => {
        if (installing.state !== 'installing') {
          nettoyer();
          resolve();
        }
      };
      installing.addEventListener('statechange', onStateChange);
      timer = setTimeoutRef(() => {
        nettoyer();
        resolve();
      }, attenteMs);
    });
  }

  if (registration.waiting && serviceWorker.controller) {
    return { etat: 'disponible', message: 'Mise à jour disponible.' };
  }
  if (installing && installing.state === 'installing') {
    return { etat: 'telechargement', message: 'Mise à jour en cours de téléchargement : elle sera proposée dès qu’elle sera prête.' };
  }
  if (installing && installing.state === 'redundant') {
    return { etat: 'interrompue', message: 'Téléchargement de la mise à jour interrompu. Réessayez.' };
  }
  return { etat: 'aucune', message: 'Aucune mise à jour disponible.' };
}

// Si une commande arrive après l'activation, « Actualiser » doit pouvoir reprendre sans second worker.
const rechargementsDifferes = new WeakSet();

/**
 * Active la mise à jour en attente : message au worker, puis rechargement au changement de contrôleur.
 * @param {object} [options]
 * @param {Navigator} [options.navigatorRef] - Navigateur à utiliser (testable).
 * @param {Location} [options.locationRef] - Location à recharger (testable).
 * @returns {Promise<boolean>} true si une mise à jour en attente a été activée.
 */
export async function appliquerMiseAJour({ navigatorRef = globalThis.navigator, locationRef = globalThis.location,
  sortie, reporter = () => {} } = {}) {
  try {
    const serviceWorker = navigatorRef?.serviceWorker;
    if (typeof serviceWorker?.getRegistration !== 'function') return false;
    const registration = await serviceWorker.getRegistration();
    const waiting = registration?.waiting;
    if (!waiting && !rechargementsDifferes.has(serviceWorker)) return false;
    // Une commande peut arriver pendant la recherche du worker, puis pendant son activation.
    if (sortie && !await sortie.actualisable()) { reporter(); return false; }
    const recharger = () => {
      if (!sortie) return locationRef.reload();
      return sortie.actualisable().then(ok => {
        if (ok && sortie.confirmee()) locationRef.reload();
        else {
          rechargementsDifferes.add(serviceWorker);
          reporter();
        }
      });
    };
    if (sortie && !sortie.confirmee()) { reporter(); return false; }
    if (!waiting) {
      rechargementsDifferes.delete(serviceWorker);
      locationRef.reload();
      return true;
    }
    serviceWorker.addEventListener('controllerchange', recharger, { once: true });
    try { waiting.postMessage({ type: 'wfrp-activate-update' }); }
    catch (e) { serviceWorker.removeEventListener?.('controllerchange', recharger); throw e; }
    return true;
  } catch {
    return false;
  }
}

/**
 * Branche le bouton « Rechercher une mise à jour » : libellé, état pendant la recherche, résultat.
 * @param {object} options
 * @param {HTMLElement} options.bouton - Bouton de recherche.
 * @param {HTMLElement} options.statut - Zone de statut (role="status").
 * @param {Function} [options.rechercher] - Recherche injectable (défaut : rechercherMiseAJour).
 * @param {Function|null} [options.surDisponible] - Rappel quand etat === 'disponible'.
 * @returns {{ detach: Function }} - detach() retire l'écouteur de clic.
 */
export function brancherBoutonMiseAJour({ bouton, statut, rechercher = rechercherMiseAJour, surDisponible = null }) {
  bouton.textContent = 'Rechercher une mise à jour';
  bouton.setAttribute('aria-busy', 'false');
  let rechercheEnCours = false;
  const onClick = async () => {
    if (rechercheEnCours) return;
    rechercheEnCours = true;
    bouton.textContent = 'Recherche en cours…';
    bouton.disabled = true;
    bouton.setAttribute('aria-busy', 'true');
    statut.textContent = 'Recherche de mise à jour en cours…';
    statut.hidden = false;
    let resultat;
    try {
      resultat = await rechercher();
    } catch {
      resultat = { etat: 'hors-ligne', message: MESSAGE_HORS_LIGNE };
    }
    statut.textContent = resultat.message;
    bouton.textContent = 'Rechercher une mise à jour';
    bouton.disabled = false;
    bouton.setAttribute('aria-busy', 'false');
    rechercheEnCours = false;
    if (resultat.etat === 'disponible') surDisponible?.(resultat);
  };
  bouton.addEventListener('click', onClick);
  return {
    detach() {
      bouton.removeEventListener('click', onClick);
    }
  };
}

/**
 * Branche le trio bouton / statut / « Actualiser » des pages Cthulhu, Imperium et L'Ombre.
 * @param {Document} [documentRef] - Document de la page.
 * @returns {object|null} Le branchement du bouton, ou null si un élément manque.
 */
export function brancherMiseAJourJeu(documentRef = globalThis.document, sortie) {
  const bouton = documentRef.getElementById('btn-maj-recherche');
  const statut = documentRef.getElementById('maj-statut');
  const boutonAppliquer = documentRef.getElementById('btn-maj-appliquer');
  if (!bouton || !statut || !boutonAppliquer) return null;
  const branche = brancherBoutonMiseAJour({
    bouton,
    statut,
    surDisponible: () => { boutonAppliquer.hidden = false; }
  });
  // Un téléchargement plus long que l'attente se termine plus tard : sw.js l'annonce par « wfrp-update-ready ».
  globalThis.navigator?.serviceWorker?.addEventListener?.('message', event => {
    if (event.data?.type !== 'wfrp-update-ready') return;
    boutonAppliquer.hidden = false;
    statut.textContent = 'Mise à jour disponible.';
    statut.hidden = false;
  });
  boutonAppliquer.addEventListener('click', async () => {
    if (boutonAppliquer.disabled) return;
    boutonAppliquer.disabled = true;
    let reportee = false;
    const reporter = () => {
      reportee = true;
      boutonAppliquer.disabled = false;
      statut.hidden = false;
      statut.textContent = MESSAGE_SANS_SAUVEGARDE;
    };
    if (!sortie) return reporter();
    const appliquee = await appliquerMiseAJour({ sortie, reporter });
    if (appliquee || reportee) return;
    boutonAppliquer.disabled = false;
    boutonAppliquer.hidden = true;
    statut.textContent = 'Aucune mise à jour en attente.';
  });
  return branche;
}
