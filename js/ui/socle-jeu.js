/**
 * Socle commun d'interface des pages de Cthulhu, d'Imperium et de L'Ombre (lot 7A).
 *
 * `creerSocleJeu({...})` est appelé une fois par `lancerInterface` de chaque jeu. Il porte ce que les trois pages
 * faisaient à l'identique : messages, bouton « Lancer » des cases de dés, lecture et refus des saisies, actions passées
 * par la séance (`agir`, `jouer`, `jouerSaisi`), double clic de confirmation, champs gardés d'un rendu à l'autre,
 * liaison avec RPG Map Display et fenêtre « Auras », partie commune du rendu (carte, auras, en-tête, onglets),
 * versions précédentes, export, import, démarrage et clics communs (annuler, rétablir, fichiers, onglets).
 * Ce qui diffère d'un jeu à l'autre arrive en paramètre ou en crochet ; le socle ne teste jamais le nom du jeu.
 *
 * Imports : uniquement des modules communs du chapeau (liste de tests/unit/chapeau/modules-communs.test.mjs).
 * Les fonctions propres au jeu (moteur, liaison carte, séance, tirage d'une case) sont injectées.
 */
import { MAP_LINK_CHANNEL, MAP_LINK_PING_MS } from '../core/map-link-protocol.js';
import { rencontreAvecAuras } from '../core/auras-carte.js';
import { validerEntier, bornesExpression } from '../core/saisie-commune.js';
import { brancherSortieJeu } from './sortie-sure.js';
import { initThemeManager } from './theme.js';
import { renderMapLinkIndicator, renderMapLinkPending } from './map-link-indicator.js';
import { creerAurasCarte } from './auras-carte.js';
import { brancherSynchro } from './synchro-jeu.js';

/** Échappement HTML des textes insérés dans les gabarits. */
export const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const LIBELLES_VERSIONS = { 'avant-import': 'avant un import', 'avant-effacement': 'avant un effacement', 'avant-restauration': 'avant une restauration', illisible: 'sauvegarde illisible',
  'avant-synchro': 'de ce poste, avant de prendre celle du compte', 'autre-poste': 'du compte, écartée au profit de celle de ce poste', 'autre-onglet': 'd’un autre onglet de ce poste' };

/**
 * @param {object} o
 * @param {string} o.jeu - identifiant du jeu (nom du fichier exporté, fenêtre « Auras »).
 * @param {object} o.ui - état d'écran du jeu, partagé : le socle lit et écrit `onglet`, `edition` et `versions`.
 * @param {Function} o.creerSeance - fabrique de la séance du jeu (`seance.js`).
 * @param {Function} o.creerLiaisonCarte - liaison du jeu avec la carte (`projection-carte.js`).
 * @param {Function} o.tirerCase - `(dé, random, case)` : tirage d'une case au bouton « Lancer » (`saisie-des.js`).
 * @param {Function} [o.fournisseurStrict] - fournisseur strict `({ d100, lancers })` de `jouerSaisi`.
 * @param {Function} o.texteRound - `(rencontre | null) => texte` de `#round`.
 * @param {Function} [o.apresEntete] - `(rencontre | null) => void`, après `#round` (ex. Supériorité d'Imperium).
 * @param {Function} o.rendrePanneaux - rendu des panneaux du jeu, appelé par `rendre`.
 * @param {Function} o.remettreAZero - écran propre (formulaire, composition, saisies) après import, restauration et effacement.
 * @param {Function} o.resumeImport - `bilan => texte` du message d'import (« 3 profil(s), 2 arme(s) »).
 * @param {Function} [o.estOnglet] - `bouton => bool` : le bouton change-t-il d'onglet ?
 * @param {Function} [o.roundAuras] - `rencontre => round` lu par la fenêtre « Auras ».
 * @param {Function} [o.enregistrerAura] - `(id, liste) => résultat d'action` ; défaut : `jouer('aura-carte', …)`.
 * @param {Function} [o.surRefus] - `(el, texte) => void`, crochet de `bloquerSaisie` (motif affiché près de la case).
 * @param {Function} [o.apresCreerSeance] - `seance => void`, juste après la création de la séance.
 * @param {object} [o.champs] - crochets de `garderChamps` / `rendreChamps` : `garder(zone, valeurs)`,
 *   `rendre(zone, cle, valeur) => bool` (vrai : entrée traitée par le jeu), `apres(el)` (après chaque champ rendu).
 */
export function creerSocleJeu({
  jeu, ui, creerSeance, creerLiaisonCarte, tirerCase, fournisseurStrict = null,
  texteRound, apresEntete = null, rendrePanneaux, remettreAZero, resumeImport,
  estOnglet = b => Boolean(b.dataset.onglet), roundAuras = r => r?.round, enregistrerAura = null,
  surRefus = null, apresCreerSeance = null, champs = {}
}) {
  const $ = sel => document.querySelector(sel);
  let seance = null;
  let carte = null;
  let auras = null;
  let sortie = null;
  let synchro = null;
  let delaiMessage = null;

  const rencontre = () => seance.etat.rencontre;

  // --- Messages -------------------------------------------------------------------------------------------------------

  function message(texte, type = 'info') {
    const el = $('#message');
    el.textContent = texte;
    el.dataset.type = type;
    el.hidden = false;
    clearTimeout(delaiMessage);
    delaiMessage = setTimeout(() => { el.hidden = true; }, type === 'erreur' ? 9000 : 5000);
  }

  // --- Dés : saisis par le MJ dans chaque action, avec un bouton « Lancer » à côté de chaque case ---------------------

  /**
   * Bouton « Lancer » ajouté à côté de chaque case de dé (`input[data-champ-des]`, attribut `data-des`) : au clic,
   * la case reçoit la valeur tirée par `tirerCase` puis les événements `input` et `change` sont déclenchés, comme
   * une saisie clavier (les cases suivantes apparaissent alors normalement). Le bouton ne valide aucune action :
   * le MJ clique ensuite sur le bouton de l'action. `aria-label` « Lancer (<dé>) », `title` = libellé du champ.
   * Sans effet sur une case déjà équipée.
   */
  function ajouterBoutonsLancer(root) {
    for (const input of root?.querySelectorAll?.('input[data-champ-des]') || []) {
      if (input.dataset.boutonLancer) continue;
      const des = input.dataset.des || (input.dataset.champDes === 'd100' ? 'd100' : '');
      if (!des) continue;
      input.dataset.boutonLancer = '1';
      const libelle = (input.getAttribute('aria-label') || input.closest('label')?.textContent || input.placeholder || '').trim();
      const bouton = document.createElement('button');
      bouton.type = 'button';
      bouton.className = 'bouton-lancer';
      bouton.textContent = 'Lancer';
      bouton.disabled = input.disabled;
      bouton.setAttribute('aria-label', `Lancer (${des})`);
      bouton.title = libelle;
      bouton.addEventListener('click', () => {
        input.value = String(tirerCase(des, undefined, input)); // 3e argument : la case, pour un jeu qui y lit des dés nets (Cthulhu)
        input.dispatchEvent(new Event('input', { bubbles: true }));
        input.dispatchEvent(new Event('change', { bubbles: true }));
      });
      input.insertAdjacentElement('afterend', bouton);
    }
  }

  /** Ids des champs de dés consommés par la dernière action réussie : vidés au rendu suivant (fin de `rendre`). */
  const champsAVider = new Set();

  /**
   * Lit et valide une liste de champs de saisie. `champs` : `[{ sel, id, type: 'd100' | 'lancer', libelle }]` ;
   * `type` dit dans quelle file va la valeur (les d100 d'abord, dans l'ordre des champs, comme le moteur les
   * demande). Toute case vide ou invalide bloque l'action : `{ ok: false, el, message }`, message en français.
   * K5 : un dé d'expression (`des` : « 1d10 », « 1d5 »…) est borné comme le dé (1 à 10, 1 à 5), même refus qu'un d100.
   */
  function lireChamps(liste) {
    const d100 = [], lancers = [];
    for (const c of liste) {
      const el = document.querySelector(c.sel);
      if (!el) return { ok: false, el: null, message: `${c.libelle} : champ de saisie introuvable.` };
      const bornes = c.type === 'd100' ? null : bornesExpression(c.des);
      const r = validerEntier(el.value, c.type === 'd100'
        ? { min: 1, max: 100, libelle: c.libelle }
        : bornes ? { ...bornes, libelle: c.libelle } : { min: 0, max: Infinity, libelle: c.libelle });
      if (!r.ok) return { ok: false, el, message: r.message };
      (c.type === 'd100' ? d100 : lancers).push(r.valeur);
    }
    return { ok: true, d100, lancers };
  }

  /** Refus de validation : message en français, `aria-invalid` et focus sur le premier champ en défaut, aucun tirage. */
  function bloquerSaisie(el, texte) {
    for (const e of document.querySelectorAll('[aria-invalid="true"]')) e.removeAttribute('aria-invalid');
    surRefus?.(el, texte);
    if (el) { el.setAttribute('aria-invalid', 'true'); el.focus(); }
    message(texte, 'erreur');
  }

  // --- Actions --------------------------------------------------------------------------------------------------------

  /**
   * Toute modification d'état passe par `seance.agir` (historique + sauvegarde) ; l'erreur éventuelle s'affiche.
   * `des` : fournisseur de dés de l'action ; `avantRendre(r)` est appelé avant le rendu.
   */
  function agir(type, fn, { des = null, avantRendre = null } = {}) {
    const r = seance.agir(type, fn, des);
    if (r.erreur) message(`Impossible : ${r.erreur.message}`, 'erreur');
    if (avantRendre) avantRendre(r);
    rendre();
    return r;
  }

  /** Action sur la rencontre en cours ; une ligne d'erreur ajoutée au journal par le moteur s'affiche aussi en message. */
  function jouer(type, fn, des = null, opts = {}) {
    const avant = rencontre()?.journal.length ?? 0;
    const rencontreAvant = rencontre(); // contrat §9.3 : l'attaque finalisée se lit en comparant avant/après l'action
    const r = agir(type, (etat, d) => {
      const suivante = fn(etat.rencontre, d);
      return suivante === etat.rencontre ? etat : { ...etat, rencontre: suivante };
    }, { ...opts, des,
      avantRendre: res => {
        opts.avantRendre?.(res);
        // contrat §9.3 : fx.attack part ici, avant le rendre() (agir appelle avantRendre avant rendre) et son token.state
        if (res.change) carte?.apresAction?.(rencontreAvant, rencontre());
      }
    });
    const derniere = rencontre()?.journal.at(-1);
    if (r.change && derniere?.type === 'erreur' && rencontre().journal.length > avant) message(derniere.texte, 'erreur');
    return r;
  }

  /**
   * Action du moteur avec les dés saisis. `champs` est lu et validé avant tout appel à `seance.agir` (case vide ou
   * invalide → refus, aucune action, aucun tirage) puis joué avec un `fournisseurStrict` : si le moteur demande un dé
   * qui n'a pas été saisi, il lève et le message d'erreur français s'affiche, sans tirer au hasard. Les champs
   * consommés sont vidés au rendu suivant si l'action réussit.
   */
  function jouerSaisi(type, fn, liste, opts = {}) {
    const lu = lireChamps(liste);
    if (!lu.ok) { bloquerSaisie(lu.el, lu.message); return { change: false, erreur: null }; }
    const des = fournisseurStrict({ d100: lu.d100, lancers: lu.lancers });
    return jouer(type, fn, des, {
      ...opts,
      avantRendre: r => { if (r.change) for (const c of liste) if (c.id) champsAVider.add(c.id); }
    });
  }

  /** Double clic de confirmation : le premier clic arme le bouton (texte `texte`), le second exécute. */
  const confirmer = (bouton, texte, action) => {
    if (bouton.dataset.confirmer !== '1') {
      bouton.dataset.confirmer = '1';
      bouton.dataset.libelle = bouton.textContent;
      bouton.textContent = texte;
      return;
    }
    bouton.dataset.confirmer = '';
    bouton.textContent = bouton.dataset.libelle;
    action();
  };

  // --- Champs gardés d'un rendu à l'autre -----------------------------------------------------------------------------

  /**
   * Les champs identifiés d'une zone gardent leur valeur d'un rendu à l'autre (cible, distance, dés saisis…) :
   * `Map(id → valeur)`. `ignorer(el)` écarte un champ ; le crochet `champs.garder` ajoute les entrées propres au jeu.
   */
  function garderChamps(zone, ignorer = null) {
    const valeurs = new Map();
    for (const el of zone.querySelectorAll('[id]')) {
      if (ignorer?.(el)) continue;
      if (el.matches('input[type=checkbox]')) valeurs.set(el.id, el.checked);
      else if (el.matches('select[multiple]')) valeurs.set(el.id, [...el.selectedOptions].map(o => o.value).join(','));
      else if (el.matches('input, select, textarea')) valeurs.set(el.id, el.value);
    }
    champs.garder?.(zone, valeurs);
    return valeurs;
  }

  /** Remet dans `zone` les valeurs gardées par `garderChamps` (une option absente d'une liste n'est pas forcée). */
  function rendreChamps(zone, valeurs) {
    for (const [id, valeur] of valeurs) {
      if (champs.rendre?.(zone, id, valeur)) continue;
      const el = zone.querySelector(`#${CSS.escape(id)}`);
      if (!el) continue;
      if (el.matches('input[type=checkbox]')) el.checked = valeur;
      else if (el.matches('select[multiple]')) { for (const o of el.options) o.selected = String(valeur ?? '').split(',').includes(o.value); }
      else if (el.matches('select')) { if ([...el.options].some(o => o.value === valeur || o.text === valeur)) el.value = valeur; }
      else el.value = valeur;
      champs.apres?.(el);
    }
  }

  // --- Liaison avec RPG Map Display -------------------------------------------------------------------------------------
  // Même canal et même protocole que Warhammer (js/core/map-link-protocol.js) ; la projection des pions est celle du jeu
  // (`creerLiaisonCarte`). L'indicateur « Carte connectée » et le compte « À poser (N) » sont créés ici, à côté de l'état
  // de la sauvegarde ; leurs styles sont dans js/ui/chapeau-theme.css.

  function indicateurCarte() {
    const indicateur = document.createElement('span');
    indicateur.id = 'map-link-indicator';
    indicateur.className = 'map-link-indicator';
    indicateur.setAttribute('role', 'status');
    indicateur.setAttribute('aria-live', 'polite');
    indicateur.title = 'Liaison avec RPG Map Display';
    indicateur.innerHTML = '<span class="status-dot" aria-hidden="true"></span><span class="map-link-label"></span>';
    const aPoser = document.createElement('span');
    aPoser.id = 'map-link-pending';
    aPoser.className = 'map-link-pending';
    aPoser.hidden = true;
    $('#statut-sauvegarde').after(indicateur, aPoser);
    renderMapLinkIndicator(indicateur, 'disconnected');
    return { indicateur, aPoser };
  }

  /** Branche la séance sur la carte ; rien si le navigateur n'a pas de BroadcastChannel. */
  function brancherCarte() {
    if (typeof BroadcastChannel !== 'function') return null;
    const { indicateur, aPoser } = indicateurCarte();
    const lien = creerLiaisonCarte({
      channel: new BroadcastChannel(MAP_LINK_CHANNEL),
      getEtat: () => seance.etat,
      onStatus: statut => { if (renderMapLinkIndicator(indicateur, statut) && statut === 'disconnected') message('Carte déconnectée.'); }
    });
    lien.on('placement', vue => renderMapLinkPending(aPoser, vue));
    // Fenêtre « Auras » (contrat §10.2) : l'aura se range sur le participant (`aurasCarte`) par l'action ordinaire de la séance,
    // donc annulable, sauvegardée et exportée comme le reste de la rencontre.
    auras = creerAurasCarte({
      jeu,
      apres: aPoser,
      getParticipants: () => rencontre()?.participants ?? [],
      getRound: () => roundAuras(rencontre()),
      enregistrer: (id, liste) => {
        const r = enregistrerAura
          ? enregistrerAura(id, liste)
          : jouer('aura-carte', rencontreCourante => rencontreAvecAuras(rencontreCourante, id, liste), null);
        return r.erreur ? { ok: false, erreur: r.erreur.message } : { ok: true };
      }
    });
    setInterval(lien.tick, MAP_LINK_PING_MS);
    return lien;
  }

  // --- Rendu ------------------------------------------------------------------------------------------------------------

  /** Partie commune du rendu : carte, auras, en-tête, Annuler/Rétablir, onglets, puis les panneaux du jeu et les fichiers. */
  function rendre() {
    carte?.refresh?.();
    auras?.actualiser();
    const r = rencontre();
    $('#round').textContent = texteRound(r);
    apresEntete?.(r);
    $('#annuler').disabled = !seance.peutAnnuler();
    $('#retablir').disabled = !seance.peutRetablir();
    for (const onglet of document.querySelectorAll('[role=tab]')) {
      const actif = onglet.dataset.onglet === ui.onglet;
      onglet.setAttribute('aria-selected', String(actif));
      $(`#panneau-${onglet.dataset.onglet}`).hidden = !actif;
    }
    rendrePanneaux();
    rendreFichiers();
    // Les champs de dés consommés par la dernière action réussie sont vidés une seule fois, après tous les panneaux :
    // un rendu intermédiaire ne doit pas les rendre à nouveau.
    champsAVider.clear();
  }

  const rendreFichiers = () => { $('#versions').hidden = !ui.versions; };

  async function rendreVersions() {
    const liste = await seance.versions();
    $('#versions').innerHTML = liste.length
      ? `<ul>${liste.map(v => `<li>${new Date(v.createdAt).toLocaleString('fr-FR')} — ${esc(LIBELLES_VERSIONS[v.reason] ?? v.reason)}
          <button type="button" data-action="restaurer" data-id="${esc(v.id)}">Restaurer</button></li>`).join('')}</ul>`
      : '<p>Aucune version précédente.</p>';
  }

  // --- Fichiers ---------------------------------------------------------------------------------------------------------

  function telecharger(contenu, suffixe = '') {
    const blob = new Blob([JSON.stringify(contenu, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${jeu}-sauvegarde-${suffixe ? `${suffixe}-` : ''}${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function exporter() {
    telecharger(seance.exporter());
    message('Téléchargement demandé. Vérifiez le fichier de sauvegarde.');
  }

  function importerFichier(input) {
    const fichier = input.files[0];
    if (!fichier) return;
    const lecteur = new FileReader();
    lecteur.onload = async () => {
      try {
        const bilan = await seance.importer(String(lecteur.result));
        remettreAZero();
        rendre();
        message(`Sauvegarde chargée : ${resumeImport(bilan)}${bilan.rencontre ? ', rencontre en cours' : ''}. ${seance.etatSauvegarde().disponible ? 'La séance précédente reste dans « Versions précédentes ».' : 'En mémoire uniquement. Exportez avant de quitter.'}`);
      } catch (erreur) { message(`Sauvegarde non chargée : ${erreur.message}`, 'erreur'); }
    };
    lecteur.readAsText(fichier);
    input.value = '';
  }

  // --- Clics communs ----------------------------------------------------------------------------------------------------

  /**
   * Clics communs aux trois jeux : onglets, Annuler, Rétablir, fichiers (exporter, importer, versions, restaurer,
   * effacer) et fermeture du formulaire. Rend vrai si le clic est traité ; le jeu appelle cette fonction depuis son
   * propre écouteur, à l'endroit qui garde l'ordre de ses autres branches.
   */
  function cliquer(b) {
    if (estOnglet(b)) { ui.onglet = b.dataset.onglet; rendre(); return true; }
    const id = b.dataset.id;
    switch (b.dataset.action ?? b.id) {
      case 'annuler': if (seance.annuler()) { carte?.undone?.(); rendre(); } return true;
      case 'retablir': if (seance.retablir()) rendre(); return true;
      case 'exporter': exporter(); return true;
      case 'importer': $('#fichier-import').click(); return true;
      case 'versions': ui.versions = !ui.versions; rendre(); if (ui.versions) rendreVersions(); return true;
      // Après une restauration, l'écran repart propre comme après un import (formulaire, composition, saisies oubliés).
      case 'restaurer':
        seance.restaurer(id).then(() => { ui.versions = false; remettreAZero(); rendre(); message('Version précédente restaurée.'); }, e => message(e.message, 'erreur'));
        return true;
      case 'effacer':
        confirmer(b, 'Confirmer : repartir de la réserve de départ', async () => {
          try { await seance.effacer(); } catch (erreur) { return message(erreur.message, 'erreur'); }
          remettreAZero();
          ui.onglet = 'preparer';
          rendre();
          message('Séance effacée. L’ancienne reste dans « Versions précédentes ».');
        });
        return true;
      case 'fermer-formulaire': ui.edition = null; rendre(); return true;
      default: return false;
    }
  }

  // --- Démarrage --------------------------------------------------------------------------------------------------------

  /** Séance suivie d'un poste à l'autre par le compte connecté (js/ui/synchro-jeu.js). Sans compte, rien. */
  async function brancherCompte(compte) {
    if (!compte?.uid) return;
    synchro = await brancherSynchro({
      compte, jeu, seance, apres: $('#statut-sauvegarde'), message, telecharger,
      resume: bilan => `${resumeImport(bilan)}${bilan.rencontre ? ', rencontre en cours' : ''}`,
      surReception: () => { remettreAZero(); rendre(); if (ui.versions) rendreVersions(); }
    });
  }

  async function demarrer(compte = null) {
    seance = creerSeance({
      surSauvegarde: erreur => { $('#statut-sauvegarde').textContent = erreur ? `Sauvegarde impossible : ${erreur.message}` : `Sauvegardé à ${new Date().toLocaleTimeString('fr-FR')}`; }
    });
    apresCreerSeance?.(seance);
    sortie = brancherSortieJeu(seance, exporter);
    initThemeManager();
    let issue;
    try { issue = await seance.demarrer(); } catch (erreur) {
      issue = 'sans';
      $('#statut-sauvegarde').textContent = `Sans sauvegarde : ${erreur.message}`;
    }
    if (issue === 'illisible') message('La sauvegarde était illisible : repartie de la réserve de départ (l’ancienne reste dans « Versions précédentes »).', 'erreur');
    $('#statut-sauvegarde').textContent ||= issue === 'reprise' ? 'Séance reprise depuis la sauvegarde' : 'Nouvelle séance';
    ui.onglet = rencontre() ? 'jouer' : 'preparer';
    carte = brancherCarte();
    rendre();
    document.body.dataset.pret = '1';
    await brancherCompte(compte);
  }

  return {
    message, ajouterBoutonsLancer, champsAVider, lireChamps, bloquerSaisie, agir, jouer, jouerSaisi, confirmer,
    garderChamps, rendreChamps, rendre, rendreFichiers, rendreVersions, exporter, importerFichier, cliquer, demarrer,
    rencontre,
    get seance() { return seance; },
    get carte() { return carte; },
    get sortie() { return sortie; },
    get synchro() { return synchro; }
  };
}
