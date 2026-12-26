import { withMomentum, momentumAfterChange } from './core/v5-combat-rules.js';
import { safeLocalStorage } from './core/safe-storage.js';
import { hasV5Talent } from './core/v5-talents.js';
import { declaredMountOf, mountAbsentOf } from './core/mounts.js';
import { APP_VERSION } from './version.js';
import { Bus } from './ui/bus.js';
import { DOM, qs, on } from './ui/dom.js';
import { createStore } from './core/store.js';
import { Profile, uid } from './core/models.js';
import { createPersistence } from './core/persistence.js';
import { createCombatEngine } from './core/combat.js';
import { d100 } from './core/dice.js';
import { initReserveUI } from './ui/reserve.js';
import { createBestiaryLibrary } from './ui/bestiary-library.js';
import { registerSummonLibrary, buildReserveProfileFromBestiary } from './core/bestiary-profiles.js';
import { sharedBestiaryLoader } from './core/bestiary-loader.js';
import { initImportModalUI } from './ui/import-modal.js';
import { initCardUI } from './ui/card.js';
import { initCombatViewUI } from './ui/combat-view.js';
import { runDiceLine } from './ui/dice-line.js';
import { renderReferenceTables } from './ui/rules-view.js';
import { renderLog, initLogViewUI } from './ui/journal-view.js';
import { showToast } from './ui/toast.js';
import { appliquerMiseAJour, brancherBoutonMiseAJour } from './ui/recherche-mise-a-jour.js';
import { creerSortieSure } from './ui/sortie-sure.js';
import { createPorteConnexion, decisionPorteContextReady } from './ui/porte-connexion.js';
import { SUPPLEMENT_ERRORS } from './core/supplement-loader.js';
import { mountSupplementErrors } from './ui/supplement-errors-banner.js';
import { initKeyboardShortcuts } from './ui/keyboard.js';
import { initThemeManager } from './ui/theme.js';
import { initSelecteurJeu } from './ui/selecteur-jeu.js';
import { statusSummary, LOCAL_STATUS_LABELS, SYNC_STATUS_LABELS } from './ui/status-summary.js';
import { openV5EffectInputDialog, chooseV5RecoveryMethod, recoveryOptionsFor as normalizeV5RecoveryOptions } from './ui/v5-effect-dialog.js';
import { turnAdvanceFeedback } from './ui/turn-advance-feedback.js';
import { renderObstinateChoice } from './ui/test-questions.js';
import { openV5FortuneDialog } from './ui/v5-fortune-dialog.js';
import { openV5FateDialog } from './ui/v5-fate-dialog.js';
import { openEncounterEndDialog, removeParticipantWithChoice, confirmInTool, confirmParticipantRemoval } from './ui/encounter-end-dialog.js';
import { initWorkspaceView } from './ui/workspace-view.js';
import { initPrepareView } from './ui/prepare-view.js';
import { initTextImportView } from './ui/import-text-view.js';
import { initFicheSyncView } from './ui/fiche-sync-view.js';
import { parseProfileJson, parseProfileInput, PROFILE_JSON_EXAMPLE } from './core/json-profile-import.js';
import { createActionEditor, preserveEditedV5Modifier } from './ui/action-editor.js';
import { createEncounter, normalizeEncounter, normalizeCamp, participantCamp, CAMP_LABELS } from './core/encounters.js';
import { userError, userMessage, contextMessage, refusalError, storeFailure } from './ui/messages.js';
import { deriveReminders, pendingReminders, resolveReminder, REMINDER_DECISIONS } from './core/reminders.js';
import { createScene, proposeSceneEvent } from './core/scene-events.js';
import { normalizeEffects, normalizeState } from './core/effects.js';
import { previewHpLoss, inferActionType } from './core/resolution.js';
import { initCombatBanner } from './ui/combat-banner.js';
import { openCampaignTimeDialog } from './ui/v5-campaign-time-dialog.js';
import { renderMapLinkIndicator } from './ui/map-link-indicator.js';
import { payloadsDesAuras } from './core/auras-carte.js';
import { creerAurasCarte } from './ui/auras-carte.js';
import { createMapLink, MAP_LINK_CHANNEL, MAP_LINK_PING_MS } from './core/map-link.js';
import { offScenePjParticipants, mapMaxHpOf } from './core/map-link-state.js';
import { participantTokenImageUrl, formImageOf } from './core/token-image.js';
import { mountMapLinkFeedback, createMapTurnFlow } from './ui/map-link-feedback.js';
import { setMapDistanceProvider, refreshMapDistance } from './ui/resolution-panel.js';
// Libellés des saisies d'Initiative manquantes (recette G-INI-2 : plus d'identifiants internes).
const INITIATIVE_INPUT_LABELS = Object.freeze({ characteristic: 'Initiative', die: 'd10', combatReflexesDice: 'deux d10 du Combat instinctif',
  combatReflexesChoice: 'choix du Combat instinctif', tieChoice: 'départage de l’égalité', tieOrder: 'ordre de l’égalité',
  initiatorRoll: 'jet du départage', opponentRoll: 'jet de l’adversaire au départage', surprisedCamp: 'camp surpris',
  initiatorChoice: 'résultat retenu au départage', opponentChoice: 'résultat retenu par l’adversaire au départage',
  vigilanceRoll: 'd100 de Vigilance', vigilanceScore: 'Perception (Vigilance)' });

// Indicateur unique de la barre du haut : il résume les deux statuts détaillés
// (#local-status, #sync-status), qui restent lisibles dans la section « État » du menu.

function renderStatusIndicator() {
  const indicator = qs('#status-indicator');
  if (!indicator) return;
  const localEl = qs('#local-status');
  const syncEl = qs('#sync-status');
  const { label, tone } = statusSummary(localEl?.dataset.status, syncEl?.dataset.status);
  const labelEl = indicator.querySelector('.status-label');
  if (labelEl && labelEl.textContent !== label) labelEl.textContent = label;
  indicator.dataset.tone = tone;
  indicator.title = `${localEl?.textContent || 'Local : —'} · Distant : ${syncEl?.textContent || '—'}`;
}

function updateLocalStatus(status) {
  // Le repli localStorage ne contient pas la totalité de la séance Warhammer.
  if (!appPersistence && status === 'saved') status = stockageLocal ? 'partial' : 'unavailable';
  const el = qs('#local-status');
  const labels = LOCAL_STATUS_LABELS;
  if (el) {
    el.textContent = labels[status] || status;
    el.dataset.status = status;
  }
  renderStatusIndicator();
}

function updateSyncStatus(status) {
  const el = qs('#sync-status');
  const labels = SYNC_STATUS_LABELS;
  // BOOT-09 : le bouton de nouvel essai n'apparaît que si le SDK Firebase n'a pas démarré.
  const retry = qs('#btn-sync-retry');
  if (retry) retry.hidden = status !== 'sdkFailed';
  if (el) {
    el.textContent = labels[status] || status;
    el.dataset.status = status;
  }
  renderStatusIndicator();
}

let appPersistence = null;
// Certains navigateurs (cookies bloqués, profil restreint) lèvent une SecurityError dès la LECTURE de
// `indexedDB` : la disponibilité se lit une seule fois, sous garde, et l'outil démarre en mode local sans
// persistance plutôt que d'échouer (recette globale du 06/12/2026, MJ-02.1).
let indexedDbDisponible = false;
const persistenceFactory = contextId => createPersistence({ contextId });
try {
  indexedDbDisponible = typeof indexedDB !== 'undefined';
  if (indexedDbDisponible) {
    appPersistence = persistenceFactory('guest');
  }
} catch (error) {
  indexedDbDisponible = false;
  console.warn('⚠️ Persistance IndexedDB indisponible:', error);
}

// Init Store & Engine
const stockageLocal = safeLocalStorage();
export const Store = createStore({
  storage: stockageLocal,
  sync: null, // Sera injecté lors de la connexion Firebase
  persistence: appPersistence,
  persistenceFactory: indexedDbDisponible ? persistenceFactory : null,
  contextId: 'guest',
  appVersion: APP_VERSION,
  bus: Bus,
  onSyncStatus: updateSyncStatus,
  onLocalStatus: updateLocalStatus
});
const sortie = creerSortieSure({
  etatSauvegarde: Store.etatSauvegarde, attendre: Store.attendreSauvegarde, exporter: sauvegarderFichier
});
function fermerCompte() {
  fermetureEnCours = true;
  compteOuvert = null;
  Store.detachSync();
  sortie.fermer();
  location.reload();
}

// Ne rendre les commandes actives qu’après réhydratation complète. Cela évite
// qu’un Store vide en mémoire n’écrase une sauvegarde IndexedDB asynchrone.
const storeReady = await Store.ready;
const btnUndo = document.getElementById('btn-undo');
const btnRedo = document.getElementById('btn-redo');
const refreshHistoryButtons = () => {
  if (btnUndo) btnUndo.disabled = !Store.canUndo();
  if (btnRedo) btnRedo.disabled = !Store.canRedo?.();
};
refreshHistoryButtons();
btnUndo?.addEventListener('click', async () => { await Store.undo(); refreshHistoryButtons(); });
btnRedo?.addEventListener('click', async () => { await Store.redo?.(); refreshHistoryButtons(); });

// Plus de mode invité (10/12/2026) : l'outil reste derrière l'écran de connexion tant qu'aucun compte n'est ouvert et lu.
// La liaison carte ne démarre qu'à cette ouverture : aucun pion du contexte de démarrage n'est envoyé à la carte.
const loginScreen = document.getElementById('login-screen');
const appContent = document.getElementById('app-content');
let demarrerLiaisonCarte = null;
const porteConnexion = createPorteConnexion({
  loginScreen, appContent,
  statusEl: document.getElementById('startup-status'),
  loginButton: document.getElementById('btn-google-login-screen'),
  retryButton: document.getElementById('btn-startup-retry'),
  onOpen: () => demarrerLiaisonCarte?.(),
  // Un compte ouvert qui se ferme : la page repart de zéro sur l'écran de connexion, sans montrer un autre contexte.
  onClose: fermerCompte
});
Bus.on('context:ready', (payload = {}) => {
  // Une lecture IndexedDB peut se terminer après la fin de l’authentification.
  if (!compteOuvert || payload.contextId !== compteOuvert) return;
  const decision = decisionPorteContextReady(payload);
  if (decision === 'hydratation-echouee') {
    // Audit 2.1 : proposer une relecture sans ouvrir l’outil.
    porteConnexion.hydratationEchouee();
    showToast(Store.etatSauvegarde().erreur?.details?.reason === 'version-future'
      ? 'Sauvegarde locale conservée. Elle vient d’une version plus récente de l’outil. Mettez l’application à jour.'
      : 'La sauvegarde locale du compte n’a pas pu être lue : rien n’est ouvert en lecture seule.', 'error', {
      label: 'Réessayer',
      onClick: async () => {
        if (payload.contextId !== compteOuvert) return;
        const retry = await Store.retryHydration();
        if (payload.contextId !== compteOuvert) return;
        if (retry?.ok) {
          Bus.emit('reserve'); Bus.emit('combat'); Bus.emit('log');
          porteConnexion.ouvrir();
        } else {
          showToast('La lecture du compte échoue encore : réessayez dans un instant.', 'error');
        }
      }
    }, 0);
    return;
  }
  if (decision === 'ouvrir' && typeof payload.contextId === 'string' && payload.contextId.startsWith('account:')) porteConnexion.ouvrir();
});
if (!appPersistence && !Store.etatSauvegarde().erreur) updateLocalStatus(stockageLocal ? 'partial' : 'unavailable');
if (storeReady?.ok === false) {
  if (appContent) appContent.dataset.recovery = 'true';
  const futureSave = storeReady.error?.name === 'MigrationError' && storeReady.error.details?.reason === 'version-future';
  showToast(futureSave
    ? 'La sauvegarde locale vient d’une version plus récente de l’outil : mettez l’application à jour. Rien n’est écrit tant qu’elle n’est pas lue.'
    : 'Lecture locale impossible : exportez ce qui reste en mémoire ou réessayez après correction du stockage.', 'error', {
    label: 'Réessayer',
    onClick: async () => {
      // Cette alerte concernait uniquement le contexte du démarrage.
      if (compteOuvert || fermetureEnCours) return;
      updateLocalStatus('loading');
      const retry = await Store.retryHydration();
      if (compteOuvert || fermetureEnCours) return;
      if (retry?.ok) {
        if (appContent) delete appContent.dataset.recovery;
        updateLocalStatus('saved');
        showToast('Lecture locale rétablie', 'success');
        Bus.emit('reserve'); Bus.emit('combat'); Bus.emit('log');
      } else {
        updateLocalStatus('error');
        showToast('Le stockage local reste indisponible : exportez ce qui reste en mémoire', 'error');
      }
    }
  });
}
updateSyncStatus('signedOut');

// Toast « Une mise à jour est prête. » : défini hors du bloc service worker pour que le bouton
// « Rechercher une mise à jour » puisse l'atteindre même sans navigator.serviceWorker.
let updateToastShown = false;
const notifyUpdateAvailable = () => {
  if (updateToastShown) return;
  updateToastShown = true;
  // Cette notification doit rester visible jusqu'à une décision explicite.
  showToast('Une mise à jour est prête.', 'info', {
    label: 'Actualiser',
    onClick: async () => {
      let reportee = false;
      const reporter = () => {
        reportee = true;
        updateToastShown = false;
        showToast('Mise à jour reportée car la sauvegarde locale n’est pas confirmée.', 'warning');
        notifyUpdateAvailable();
      };
      if (!await appliquerMiseAJour({ sortie, reporter }) && !reportee) {
        updateToastShown = false;
        showToast('Aucune mise à jour en attente.', 'info');
      }
    }
  }, 0);
};
if (typeof navigator !== 'undefined' && navigator.serviceWorker) {
  navigator.serviceWorker.addEventListener('message', event => {
    if (event.data?.type !== 'wfrp-update-ready') return;
    notifyUpdateAvailable();
  });
  navigator.serviceWorker.ready.then(registration => {
    let observedInstalling = null;
    const watchInstallation = () => {
      const installing = registration.installing;
      if (!installing || installing === observedInstalling) return;
      observedInstalling = installing;
      installing.addEventListener('statechange', () => {
        if (installing.state === 'installed' && registration.waiting) notifyUpdateAvailable();
      });
    };
    // The worker may already be installing when `ready` resolves; observe it
    // immediately as well as workers announced by later updatefound events.
    watchInstallation();
    registration.addEventListener('updatefound', watchInstallation);
    if (registration.waiting) notifyUpdateAvailable();
  });
}

let compteOuvert = null;
let fermetureEnCours = false;
let remoteAdapterStarting = false;
let remoteAdapterLoaded = false;
let remoteAdapterAttempt = 0;
function startRemoteAdapter() {
  if (remoteAdapterStarting || remoteAdapterLoaded) return;
  remoteAdapterStarting = true;
  const retryQuery = remoteAdapterAttempt === 0 ? '' : `?retry=${remoteAdapterAttempt}`;
  remoteAdapterAttempt++;
  updateSyncStatus('connecting');
  import(`./core/sync.js${retryQuery}`).then(({ initFirebaseSync, firebaseReady }) => {
    initFirebaseSync(
      syncHandle => {
        if (fermetureEnCours) return;
        if (compteOuvert && compteOuvert !== syncHandle.contextId) return fermerCompte();
        compteOuvert = syncHandle.contextId;
        Store.attachSync(syncHandle);
        // Sans stockage local (ou adaptateur sans session v3), aucun changement de contexte n'aura lieu : le compte s'ouvre tout de suite.
        if (!appPersistence || typeof syncHandle?.createSession !== 'function') porteConnexion.ouvrir();
      },
      // BOOT-02 : sans stockage local, le Store refuse la synchronisation ; « Connecté » ne doit pas masquer ce refus.
      status => {
        updateSyncStatus(status === 'connected' && !appPersistence ? 'noLocalStore' : status);
        if (status === 'sdkFailed') porteConnexion.indisponible();
      },
      () => {
        // Avant la première ouverture, la porte ne déclenche pas encore onClose.
        const enLecture = compteOuvert && !porteConnexion.estOuvert();
        porteConnexion.deconnecte();
        if (enLecture) fermerCompte();
      },
      sortie.quitter
    );
    // BOOT-09 : si le SDK n'a pas démarré, l'adaptateur reste relançable (retour en ligne ou bouton « Réessayer la connexion »).
    remoteAdapterLoaded = firebaseReady();
  }).catch(error => {
    console.warn('⚠️ Adaptateur Firebase indisponible :', error);
    updateSyncStatus('offline');
    porteConnexion.indisponible();
  }).finally(() => { remoteAdapterStarting = false; });
}
if (typeof window !== 'undefined') window.addEventListener('online', startRemoteAdapter);
on(qs('#btn-sync-retry'), 'click', startRemoteAdapter);

export const Combat = createCombatEngine(Store);

// Theme Manager (Lot 11.2)
initThemeManager();

// Sélecteur de jeu (chapeau multi-jeux) : le groupe « Jeu » du menu ne s'affiche que si plusieurs jeux sont publiés.
initSelecteurJeu({ aller: url => sortie.quitter(() => location.assign(url)) });

// Version (Lot 10.6 : numéro dans le menu, titre complet au survol)
if (DOM.btnVersion) {
  DOM.btnVersion.textContent = `Version ${APP_VERSION}`;
  DOM.btnVersion.title = `Version ${APP_VERSION} - Outil MJ Warhammer — moteur V5`;
  DOM.btnVersion.addEventListener('click', () => {
    Store.log(`ℹ️ Application en version ${APP_VERSION}`);
    showToast(`Version ${APP_VERSION} active`, 'info');
  });
}

// Bouton « Rechercher une mise à jour » (menu À propos) : une mise à jour trouvée déclenche aussi la toast.
const btnMajRecherche = qs('#btn-maj-recherche');
const majStatut = qs('#maj-statut');
if (btnMajRecherche && majStatut) {
  brancherBoutonMiseAJour({
    bouton: btnMajRecherche,
    statut: majStatut,
    surDisponible: () => notifyUpdateAvailable()
  });
}

// Navigation par onglets ARIA (Lot 11.3)
function switchTab(tabName, workspaceSpace = null) {
  DOM.tabs.forEach(x => {
    const active = x.dataset.tab === tabName && (!workspaceSpace || x.dataset.workspaceSpace === workspaceSpace);
    x.classList.toggle('is-active', active);
    x.setAttribute('aria-selected', String(active));
    x.setAttribute('tabindex', active ? '0' : '-1');
  });
  Object.entries(DOM.panels).forEach(([key, panel]) => {
    if (panel) {
      panel.classList.toggle('is-active', key === tabName);
      panel.hidden = key !== tabName;
    }
  });
}

const tabArray = Array.from(DOM.tabs);
let combatBanner = null;
// Seul point d'entrée pour changer d'espace : onglet actif, panneau, vue de
// travail et bandeau de combat restent ainsi toujours d'accord.
function goToSpace(space) {
  switchTab('workspace', space);
  workspaceView?.setSpace(space);
  combatBanner?.render(space);
}
document.addEventListener('workspace-space-request', event => goToSpace(event.detail?.space || 'prepare'));
const activeSpace = () => document.querySelector('.tab.is-active')?.dataset.workspaceSpace || 'prepare';
tabArray.forEach((t, idx) => {
  t.addEventListener('click', () => goToSpace(t.dataset.workspaceSpace || 'prepare'));
  t.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft' || e.key === 'Home' || e.key === 'End') {
      e.preventDefault();
      const nextIdx = e.key === 'Home' ? 0
        : e.key === 'End' ? tabArray.length - 1
        : (idx + (e.key === 'ArrowRight' ? 1 : -1) + tabArray.length) % tabArray.length;
      const nextTab = tabArray[nextIdx];
      if (nextTab && nextTab.dataset.tab) {
        goToSpace(nextTab.dataset.workspaceSpace || 'prepare');
        nextTab.focus();
      }
    }
  });
});
switchTab('workspace', 'prepare');

// Suppléments (U8 L7, Q5 du MJ) : un élément invalide est écarté au chargement et signalé par un bandeau qui reste affiché,
// sans bloquer l'application.
mountSupplementErrors(qs('#app-content'), SUPPLEMENT_ERRORS);

// Init Sub-modules UI
let profileSavedHandler = null;
const reserveUI = initReserveUI(Store, { onSaved: payload => {
  if (!profileSavedHandler || profileSavedHandler.token !== payload?.editorToken) return;
  profileSavedHandler.fn(payload);
} });
const bestiaryLibrary = createBestiaryLibrary({ container: qs('#bestiary-library-body'), store: Store, notify: (message, type = 'info') => showToast(message, type) });
qs('#bestiary-library').addEventListener('toggle', event => { if (event.target.open) bestiaryLibrary.open(); });
// Les sorts d'invocation (Relever les morts, Réanimation, Manifestation de Démon Mineur) lisent leurs profils dans L06.
sharedBestiaryLoader()
  .book('L06').then(registerSummonLibrary).catch(error => console.warn('Profils d’invocation (L06) indisponibles', error));
const importModalUI = initImportModalUI(Store);
const cardUI = initCardUI(Store, Combat);
const combatViewUI = initCombatViewUI(Store, Combat, cardUI, id => {
  const line = Store.getDiceLines().find(item => item.id === id);
  if (line) {
    const actor = Store.getCombat().participants.get(line.participantId);
    if (!actor || actor.zone !== 'active') { showToast('Faites entrer ce combattant en jeu pour résoudre son action.', 'info'); return; }
  }
  if (line && inferActionType(line) === 'attack') {
    goToSpace('play');
    if (!workspaceView?.openResolution(line)) showToast('Cette action a changé : choisissez son attaque dans Jouer.', 'info');
    return;
  }
  const result = runDiceLine(id, Store);
  if (result?.status === 'requires-resolution' && line) {
    goToSpace('play');
    if (!workspaceView?.openResolution(line, { roll: result.initialRoll })) showToast('Cette action a changé : choisissez son Test dans Jouer.', 'info');
  }
}, (id, zone, beforeId) => moveParticipantWithInitiative(id, zone, beforeId));

initLogViewUI(Store);

// Avance d'un tour, ou démarre le combat s'il n'a pas commencé. Partagé par le
// bandeau, le raccourci N / Espace et la commande « Terminer le tour » de Jouer.
let advancingTurn = false;
// Démarrage direct seulement si chaque combattant actif a son initiative (Store.isCombatInitiativeComplete) ; sinon, plateau.
async function startCombatFromButton() {
  try {
    const result=Store.isCombatInitiativeComplete()?await Combat.start():await startFromInitiativeBoard();
    if(result?.status==='cancelled')return result;
    await awaitStore(result,'Démarrer le combat'); return result;
  } catch(error) { showToast(contextMessage('Combat non démarré',error,'réessayez.'),'error'); return {status:'error'}; }
}
async function advanceTurn() {
  if (advancingTurn) return { status: 'pending' };
  advancingTurn = true;
  try {
    const combat = Store.getCombat();
    let result = combat.round > 0 ? await Combat.nextTurn() : Store.isCombatInitiativeComplete()?await Combat.start():await startFromInitiativeBoard();
    if (result?.status === 'cancelled') return result;
    // Audit 1.5 : la fenêtre d'effets ne s'ouvre que si des demandes existent ; tout autre retour non appliqué est signalé.
    const feedback = turnAdvanceFeedback(result);
    if (feedback.openDialog) result = await openV5EffectInputDialog({ pending: result,
      title: 'Terminer le tour : effets V5', getCurrentRevision: () => Store.getLocalRevision(), getObstinateStatus: id => Store.getObstinateStatus(id), getObstinateIdentity: id => Store.getObstinateIdentity(id),
      submit: (inputs, baseRevision) => Combat.nextTurn({ inputs, baseRevision }) });
    if (feedback.toast) showToast(feedback.toast.text, feedback.toast.type);
    else if (result?.status === 'stale') showToast('La partie a changé : recalculez les effets avant de terminer le tour.', 'info');
    else if (result?.status !== 'cancelled') await awaitStore(result, 'Fin du tour');
    return result;
  } catch (error) { showToast(contextMessage('Tour non terminé', error, 'vérifiez les effets en attente, puis réessayez.'), 'error'); return { status: 'error' }; }
  finally { advancingTurn = false; }
}

// Lot E7a (CA25 bis) : « Jouer son tour maintenant » (frise ou bandeau) passe par le même aperçu que « Tour suivant » ;
// les jets du début de tour de l'avancé se saisissent dans la même fenêtre d'effets, puis une seule commande annulable.
async function playTurnNowFromUi(id) {
  if (advancingTurn) return { status: 'pending' };
  advancingTurn = true;
  try {
    let result = await Store.playTurnNow(id);
    // Audit 1.5 : idem « Terminer le tour » — jamais de fenêtre vide ni de no-op silencieux.
    const feedback = turnAdvanceFeedback(result);
    if (feedback.openDialog) result = await openV5EffectInputDialog({ pending: result,
      title: 'Jouer son tour maintenant : effets V5', getCurrentRevision: () => Store.getLocalRevision(), getObstinateStatus: id => Store.getObstinateStatus(id), getObstinateIdentity: id => Store.getObstinateIdentity(id),
      submit: (inputs, baseRevision) => Store.playTurnNow(id, { inputs, baseRevision }) });
    if (feedback.toast) showToast(feedback.toast.text, feedback.toast.type);
    else if (result?.status === 'stale') showToast('La partie a changé : recalculez les effets avant de jouer ce tour.', 'info');
    else if (result?.status !== 'cancelled') await awaitStore(result, 'Jouer son tour maintenant');
    return result;
  } catch (error) { showToast(contextMessage('Tour non avancé', error, 'réessayez.'), 'error'); return { status: 'error' }; }
  finally { advancingTurn = false; }
}
document.addEventListener('combat-play-turn-now', event => {
  const id = event.detail?.id;
  if (!id) return;
  event.preventDefault();
  playTurnNowFromUi(id);
});

initKeyboardShortcuts(Store, Combat, goToSpace, {
  advanceTurn,
  isCombatVisible: () => Boolean(combatBanner?.isVisible())
});

// E09–E17 workspace integration. The pure modules remain behind callbacks so
// Store stays the only owner of live combat and reserve mutations.
// Fenêtre « Préparer une rencontre » ouverte : sa boîte et la rencontre qu'elle édite (null tant que le brouillon neuf n'est pas enregistré).
let prepareWindow = null;
let launchingEncounter = false;
const deletingEncounters = new Set();

function requireStoreApi(name) {
  if (typeof Store[name] !== 'function') throw new Error(`Fonction Store indisponible : ${name}`);
  return Store[name].bind(Store);
}

async function awaitStore(operation, label = 'Opération locale') {
  const result = await operation;
  // Un refus { ok:false, message } montre sa raison au MJ (voir `refusalError`).
  if (result?.ok === false) throw typeof result.message === 'string' && result.message.trim() ? refusalError({ message: result.message }, label) : result.error || new Error(`${label} impossible.`);
  if (result === false) throw new Error(`${label} impossible.`);
  return result;
}

// Initiative : état de saisie d'un combattant (I, dés, Combat instinctif), semé une fois ; les dés des PNJ sont tirés une fois et gardés.
function seedInitiativeActor(state, actor, staging) {
  const pendingReflexPreparation=actor.extensions?.v5?.combatReflexesPreparation;
  const existingCombat=actor.extensions?.v5?.combatInitiative;
  const saved = existingCombat?.initialized?existingCombat.characteristic:Number.isInteger(actor.caracs?.I) && actor.caracs.I >= 0 ? actor.caracs.I : !pendingReflexPreparation&&Number.isInteger(actor.initiative) && actor.initiative > 0 ? actor.initiative : null;
  state.characteristicById[actor.id] = saved;
  const reflex=hasV5Talent(actor,'talent-combat-reflexes'),prepared=pendingReflexPreparation;
  if(reflex&&existingCombat?.initialized&&Array.isArray(existingCombat.dice)&&['first','second'].includes(existingCombat.choice)){
    state.combatReflexesById[actor.id]={dice:[...existingCombat.dice],choice:existingCombat.choice};
  }else if(reflex&&prepared?.version===1&&prepared.participantId===actor.id&&prepared.characteristic===saved){
    state.combatReflexesById[actor.id]={dice:[...prepared.dice],choice:prepared.choice};
  }else if(reflex){
    state.combatReflexesById[actor.id]={dice:actor.kind==='PJ'?[null,null]:[Math.floor(Math.random()*10)+1,Math.floor(Math.random()*10)+1],choice:''};
  }else state.diceById[actor.id] = existingCombat?.initialized?existingCombat.die:actor.kind!=='PJ'?Math.floor(Math.random()*10)+1:undefined;
}
// G6 : d100 de Vigilance (p. 116) d'un PNJ surpris qui a le talent, tiré une fois (comme ses dés d'initiative) dès que son camp est surpris ; saisi pour un PJ.
function rollNpcVigilance(state, active) {
  if (!state.surprisedCamp) return;
  for (const actor of active) if (actor.kind !== 'PJ' && actor.camp === state.surprisedCamp && hasV5Talent(actor, 'talent-combat-aware') && !Number.isInteger(state.vigilanceRolls[actor.id]))
    state.vigilanceRolls[actor.id] = Math.floor(Math.random() * 100) + 1;
}
function newInitiativeState(staging) {
  return { diceById: {}, combatReflexesById: {}, characteristicById: {}, tieOrders: { ...(staging?.tieOrders||{}) }, opposedRolls: { ...(staging?.opposedRolls||{}) }, tieChoices: { ...(staging?.tieChoices||{}) }, surprisedCamp: '', mountedRideTests: {}, vigilanceRolls: {}, preview: null };
}
// G6-c : la déclaration de la Surprise, en tête de la saisie.
function surpriseHeadline(camp) {
  return camp ? `Surprise : camp ${CAMP_LABELS[camp] || camp} surpris` : 'Surprise : aucune';
}
// G6-b : résultat du Test de Vigilance d'un combattant, d'après l'aperçu.
function vigilanceOutcome(preview, id) {
  const row = (preview?.vigilance || []).find(item => item.participantId === id);
  return row ? `${row.success ? 'Réussi' : 'Raté'} (${row.sl >= 0 ? '+' : ''}${row.sl} DR) : ${row.success ? 'pas Surpris' : 'Surpris'}` : '';
}
// `short` : le nom seul (zone centrale, où la place manque) ; sinon nom, camp et type (feuille).
function initiativeParticipantLabel(active, id, short = false) {
  const actor = active.find(row => row.id === id); if (!actor) return id;
  const sameName = active.filter(row => row.name === actor.name).length;
  const duplicateNumber = sameName > 1 ? ` · ${active.filter(row => row.name === actor.name).findIndex(row => row.id === id) + 1}` : '';
  return short ? `${actor.name}${duplicateNumber}` : `${actor.name}${duplicateNumber} · ${actor.camp || 'sans camp'} · ${actor.kind}`;
}
function captureInitiativeNeeds(state, tieArea, mountedArea) {
  for (const input of tieArea.querySelectorAll('[data-group-key]')) {
    const key = input.dataset.groupKey;
    if (input.dataset.kind === 'tieOrder') state.tieOrders[key] = Array.from(tieArea.querySelectorAll(`[data-group-key="${CSS.escape(key)}"][data-kind="tieOrder"][data-position]`)).sort((a,b)=>Number(a.dataset.position)-Number(b.dataset.position)).map(item=>item.value).filter(Boolean);
    if (input.dataset.kind === 'tieChoice') state.tieChoices[key] = Array.from(tieArea.querySelectorAll(`[data-group-key="${CSS.escape(key)}"][data-kind="tieChoice"][data-position]`)).sort((a,b)=>Number(a.dataset.position)-Number(b.dataset.position)).map(item=>item.value).filter(Boolean);
    if (input.dataset.kind === 'tieFirst') { if (input.value) state.tieChoices[key] = [input.value, ...key.split('|').filter(id => id !== input.value)]; else delete state.tieChoices[key]; }
  }
  for (const input of tieArea.querySelectorAll('[data-match-id]')) {
    const match = input.dataset.matchId, side = input.dataset.side, rolls = state.opposedRolls[match] || {};
    rolls[side] = input.value === '' ? null : input.type === 'number' ? Number(input.value) : input.value; state.opposedRolls[match] = rolls;
  }
  for (const input of mountedArea.querySelectorAll('input[data-vigilance]:not([readonly])')) state.vigilanceRolls[input.dataset.vigilance] = input.value === '' ? null : Number(input.value);
  for (const input of mountedArea.querySelectorAll('[data-mounted-rider]')) {
    const riderId = input.dataset.mountedRider, field = input.dataset.field;
    const answer = state.mountedRideTests[riderId] || {};
    answer[field] = input.value === '' ? null : Number(input.value); state.mountedRideTests[riderId] = answer;
  }
}
function initiativeStatusText(state, active) {
  return !active.length ? 'Aucun combattant actif : passez-les en Actif dans la rencontre' : state.preview.ready
    ? `Ordre calculé : ${state.preview.order.map(id => active.find(row => row.id === id)?.name || id).join(' → ')}`
    : `À compléter : ${[...new Set(state.preview.needsInput.map(item => {
      const who = active.find(row => row.id === item.participantId)?.name;
      const label = INITIATIVE_INPUT_LABELS[item.field] || item.label || item.field;
      return who ? `${label} (${who})` : label;
    }))].join(', ')}`;
}
// Clé stable d'un champ d'égalité ou de Chevauchée : sert au focus quand la vue ou la saisie se redessine.
function initiativeNeedKey(element) {
  const data = element?.dataset || {};
  if (data.vigilance) return `init-v-${data.vigilance}`;
  if (data.mountedRider) return `init-m-${data.mountedRider}-${data.field}`;
  if (data.matchId) return `init-o-${data.matchId}-${data.side}`;
  if (data.groupKey && data.kind) return `init-t-${data.groupKey}-${data.kind}-${data.position || ''}`;
  if (data.rideCondition) return `init-r-${data.rideCondition}`;
  return data.focusKey || null;
}
// Égalités, Chevauchées de surprise : sections sous la saisie, recalculées après chaque réponse. `onError` reçoit le message d'un calcul refusé.
function renderInitiativeNeeds({ state, active, staging, tieArea, mountedArea, recalculate, onError, short = false, vigilanceInRows = false }) {
  const participantLabel = id => initiativeParticipantLabel(active, id, short);
  tieArea.replaceChildren(); mountedArea.replaceChildren();
  // G6-b : Vigilance des surpris qui ont le talent (feuille ; la saisie centrale la met dans la ligne du combattant).
  if (!vigilanceInRows && state.surprisedCamp) for (const actor of active.filter(row => row.camp === state.surprisedCamp && hasV5Talent(row, 'talent-combat-aware'))) {
    const label = document.createElement('label'); label.textContent = `${participantLabel(actor.id)} · Vigilance, d100 de Perception (+0) `;
    label.title = 'Vigilance (p. 116) : réussi, le combattant n’est pas Surpris';
    const input = document.createElement('input'); input.type = 'number'; input.min = '1'; input.max = '100'; input.required = true; input.dataset.vigilance = actor.id;
    input.readOnly = actor.kind !== 'PJ';
    if (Number.isInteger(state.vigilanceRolls[actor.id])) input.value = String(state.vigilanceRolls[actor.id]);
    label.append(input);
    const outcome = vigilanceOutcome(state.preview, actor.id);
    if (outcome) label.append(Object.assign(document.createElement('span'), { className: 'muted', textContent: ` ${outcome}` }));
    mountedArea.append(label);
  }
  for (const need of state.preview.needsInput.filter(item => item.field.startsWith('mountedRide'))) {
    const riderId = need.field.split(':')[1], field = need.field.startsWith('mountedRideScore') ? 'score' : 'roll';
    const rider = active.find(row => row.id === riderId), answer = state.mountedRideTests[riderId] || {};
    if(field==='roll'){
      const choice=renderObstinateChoice(rider,answer.conditionContext?.preRollTalent,value=>{
        state.mountedRideTests[riderId]={...answer,conditionContext:{...(answer.conditionContext||{}),preRollTalent:value}};
        try { recalculate(); } catch(error) { onError(error.message); }
      },{focusKey:`initiative-ride-obstinate-${riderId}`,title:`Obstiné avant le jet — Chevaucher de ${rider?.name||riderId}`,status:rider&&Store.getObstinateStatus(rider.id,rider,staging?.scene)});
      if(choice)mountedArea.append(choice);
    }
    const label = document.createElement('label'); label.textContent = `${need.label} `;
    const input = document.createElement('input'); input.type = 'number'; input.min = String(need.min ?? (field === 'roll' ? 1 : 0)); input.max = String(need.max ?? 100); input.required = true;
    input.dataset.mountedRider = riderId; input.dataset.field = field;
    if (Number.isInteger(answer[field])) input.value = String(answer[field]);
    label.append(input); mountedArea.append(label);
  }
  // T10 : questions d'États ou de séquelle du Test de Chevaucher (Surpris à cheval), réponse dans mountedRideTests.<id>.conditionContext.
  for (const need of state.preview.needsInput.filter(item => /^ride(Condition|Blocked):/.test(item.field || ''))) {
    const [, riderId, ...rest] = need.field.split(':'), field = rest.join(':');
    if (need.field.startsWith('rideBlocked:')) { mountedArea.append(Object.assign(document.createElement('p'), { className: 'workspace-field-error', textContent: need.label })); continue; }
    const answer = state.mountedRideTests[riderId] || {}, context = answer.conditionContext || {};
    const label = document.createElement('label'); label.textContent = `${need.label} `;
    const select = document.createElement('select'); select.setAttribute('aria-label', need.label); select.dataset.rideCondition = need.field;
    if (field === 'conditionPenaltyMode') select.append(new Option('À préciser', ''), new Option('Pénalité en DR', 'sl'), new Option('Désavantage', 'disadvantage'));
    else select.append(new Option('À préciser', ''), new Option('Oui', 'true'), new Option('Non', 'false'));
    select.value = context[field] == null ? '' : String(context[field]);
    select.addEventListener('change', () => {
      const next = { ...(state.mountedRideTests[riderId]?.conditionContext || {}) };
      if (select.value === '') delete next[field]; else next[field] = field === 'conditionPenaltyMode' ? select.value : select.value === 'true';
      state.mountedRideTests[riderId] = { ...(state.mountedRideTests[riderId] || {}), conditionContext: next };
      try { recalculate(); } catch (error) { onError(error.message); }
    });
    label.append(select); mountedArea.append(label);
  }
  for (const fall of state.preview.mountedFall || []) if (fall.test) mountedArea.append(Object.assign(document.createElement('p'), { className: 'muted', textContent: `${active.find(row => row.id === fall.participantId)?.name || fall.participantId} : Chevaucher ${fall.test.roll}, ${fall.test.sl} DR${fall.dismount ? ' — désarçonné' : ' — reste en selle'}.` }));
  for (const group of state.preview.tieGroups) {
    const section = document.createElement('section'); section.className = 'card';
    const heading = document.createElement('strong'); heading.textContent = `Égalité : ${group.participantIds.map(participantLabel).join(' / ')}`; section.append(heading);
    if (group.participantIds.length >= 3) {
      const note = document.createElement('p'); note.textContent = 'Égalité à trois ou plus : choisissez directement l’ordre des ex aequo :'; section.append(note);
      for (let position = 0; position < group.participantIds.length; position++) {
        const label = document.createElement('label'); label.textContent = `Position ${position + 1} `;
        const select = document.createElement('select'); select.dataset.groupKey = group.key; select.dataset.kind = 'tieChoice'; select.dataset.position = String(position); select.required = true;
        const blank = document.createElement('option'); blank.value = ''; blank.textContent = 'Choisir un participant'; select.append(blank);
        for (const id of group.participantIds) { const option = document.createElement('option'); option.value = id; option.textContent = initiativeParticipantLabel(active, id); select.append(option); }
        select.value = state.tieChoices[group.key]?.[position] || '';
        label.append(select); section.append(label);
      }
    } else {
      // Deux ex aequo : un Test opposé d’I (le vainqueur agit en premier), ou le MJ tranche directement.
      const chosenFirst = state.tieChoices[group.key]?.[0] || '';
      const firstLabel = document.createElement('label'); firstLabel.textContent = 'Qui agit en premier ? ';
      const firstSelect = document.createElement('select'); firstSelect.dataset.groupKey = group.key; firstSelect.dataset.kind = 'tieFirst';
      const byTest = document.createElement('option'); byTest.value = ''; byTest.textContent = 'Le vainqueur du Test opposé d’I'; firstSelect.append(byTest);
      for (const id of group.participantIds) { const option = document.createElement('option'); option.value = id; option.textContent = initiativeParticipantLabel(active, id); firstSelect.append(option); }
      firstSelect.value = chosenFirst; firstSelect.addEventListener('change', recalculate);
      firstLabel.append(firstSelect); section.append(firstLabel);
      for (const match of state.preview.oppositions.filter(item => item.groupKey === group.key)) {
        const outcome = document.createElement('p'); outcome.className = 'muted';
        outcome.textContent = `Test opposé : ${participantLabel(match.initiatorId)} (d100 ${match.initiator.roll}, DR ${match.initiator.sl}) contre ${participantLabel(match.opponentId)} (d100 ${match.opponent.roll}, DR ${match.opponent.sl}) · vainqueur : ${participantLabel(match.winnerId)}.`;
        section.append(outcome);
      }
      if (!chosenFirst) {
        for (const need of state.preview.needsInput.filter(item => item.groupKey === group.key && ['initiatorRoll', 'opponentRoll','initiatorChoice','opponentChoice','initiatorConditionPenaltyMode','opponentConditionPenaltyMode'].includes(item.field))) {
          const who = participantLabel(need.participantId);
          const label = document.createElement('label');
          const rolls = state.opposedRolls[need.matchId] || {};
          if (need.field.endsWith('Roll')) {
            label.textContent = `${who} · d100 du Test d’I `;
            const input = document.createElement('input'); input.type = 'number'; input.min = '1'; input.max = '100'; input.dataset.matchId = need.matchId; input.dataset.side = need.field; input.required = true;
            const existing = rolls[input.dataset.side]; if (Number.isInteger(existing)) input.value = String(existing);
            label.append(input);
          } else if (need.field.endsWith('Choice')) {
            label.textContent = `${who} · inversion du Test `;
            const select = document.createElement('select'); select.dataset.matchId = need.matchId; select.dataset.side = need.field; select.required = true;
            const blank = document.createElement('option'); blank.value = ''; blank.textContent = 'Choisir'; select.append(blank);
            for (const id of need.optionIds || []) { const option = document.createElement('option'); option.value = id; option.textContent = id === 'reverse' ? 'Inverser le d100' : 'Garder le d100'; select.append(option); }
            select.value = rolls[need.field] || ''; label.append(select);
          } else {
            label.textContent = `${who} · pénalités d’États `;
            const select = document.createElement('select'); select.dataset.matchId = need.matchId; select.dataset.side = need.field; select.required = true;
            const blank = document.createElement('option'); blank.value = ''; blank.textContent = 'Choisir le mode'; select.append(blank);
            for (const [value,text] of [['sl','Appliquer les DR'],['disadvantage','Appliquer le Désavantage']]) { const option = document.createElement('option'); option.value = value; option.textContent = text; select.append(option); }
            select.value = rolls[need.field] || ''; label.append(select);
          }
          section.append(label);
        }
        for (const need of state.preview.needsInput.filter(item => item.groupKey === group.key && item.field === 'oppositionContext')) {
          const unresolved = document.createElement('p'); unresolved.className = 'muted'; unresolved.textContent = `${participantLabel(need.participantId)} : ${need.label} Vous pouvez aussi choisir directement qui agit en premier.`; section.append(unresolved);
        }
      }
    }
    tieArea.append(section);
  }
  for (const element of [...tieArea.querySelectorAll('input, select'), ...mountedArea.querySelectorAll('input, select')]) {
    const key = initiativeNeedKey(element);
    if (key && !element.dataset.focusKey) element.dataset.focusKey = key;
  }
}

// ── Refonte E5 : initiative de départ saisie dans la zone centrale de Jouer (au lieu d'une feuille latérale) ──────────
// La vue de travail appelle renderInitiativeBoard(hôte) à chaque rendu tant que le combat n'a pas d'initiative (round 0) :
// la liste des combattants est relue du Store à chaque fois (entrée d'un renfort, retrait : elle suit, sans rien fermer),
// la saisie vit dans `initiativeBoard.state` (hors du DOM) et survit aux rendus. Le calcul reste celui de la feuille :
// mêmes aperçus (previewCombatInitialization) et même application (applyCombatInitialization, startCombat).
// `open` : la saisie est ouverte au centre (lancement d'une rencontre, « Commencer le combat ») ; sinon l'écran reste celui d'avant.
const initiativeBoard = { state: null, controller: null, open: false };
function endInitiativeBoard() { initiativeBoard.state = null; initiativeBoard.controller = null; initiativeBoard.open = false; }
function openInitiativeBoard() { initiativeBoard.open = true; goToSpace('play'); workspaceView?.render(); }
function closeInitiativeBoard() { initiativeBoard.open = false; workspaceView?.render(); }

async function removeFromInitiativeBoard(id) {
  try {
    if (!await confirmParticipantRemoval(Store, id)) return;
    showToast('Combattant retiré du combat', 'success', { label: 'Annuler', onClick: () => Store.undo() });
  } catch (error) { showToast(contextMessage('Combattant non retiré', error, 'réessayez.'), 'error'); }
}

function renderInitiativeBoard(host) {
  const active = Store.listParticipants().filter(row => row.zone === 'active');
  const state = initiativeBoard.state || (initiativeBoard.state = newInitiativeState(null));
  for (const actor of active) if (!(actor.id in state.characteristicById)) seedInitiativeActor(state, actor, null);
  const make = (tag, className, text) => { const node = document.createElement(tag); if (className) node.className = className; if (text !== undefined) node.textContent = text; return node; };
  const numberField = (labelText, field, actor, value, { max, readOnly = false, aria }) => {
    const label = make('label', 'workspace-initiative-field');
    const input = make('input'); input.type = 'number'; input.name = `${field}:${actor.id}`; input.min = field === 'characteristic' ? '0' : '1'; input.max = String(max);
    input.required = true; input.readOnly = readOnly; input.dataset.focusKey = `init-${field}-${actor.id}`; input.setAttribute('aria-label', aria);
    if (readOnly) { input.title = 'Dé de PNJ tiré une fois, gardé pendant les recalculs'; input.dataset.rollButton = 'tiré'; }
    if (Number.isInteger(value)) input.value = String(value);
    label.append(make('span', 'workspace-initiative-field-label', labelText), input);
    return label;
  };

  host.setAttribute('aria-label', 'Initiative de départ');
  const head = make('div', 'workspace-initiative-head');
  const close = make('button', 'workspace-secondary workspace-initiative-close', 'Fermer'); close.type = 'button'; close.dataset.focusKey = 'init-close';
  close.title = 'Fermer la saisie (rien n’est perdu, « Commencer le combat » la rouvre)';
  close.addEventListener('click', closeInitiativeBoard);
  const surpriseLine = make('p', 'workspace-initiative-surprise', surpriseHeadline(state.surprisedCamp)); surpriseLine.dataset.surprise = state.surprisedCamp || '';
  surpriseLine.title = 'Surprise (p. 161) : choisissez le camp surpris dans « Camp surpris » ; la Vigilance (p. 116) est tirée ici, avant le round 1.';
  head.append(make('h2', '', 'Démarrer le combat'), make('p', 'workspace-muted', 'I + d10. Dés des PNJ déjà tirés ; dés des PJ à saisir. Combat instinctif : deux d10 et le dé choisi.'), close);
  // Un ordre manuel du MJ existe : l'initiative le remplacera (même avertissement que la feuille).
  if (Store.getOrderMode?.() === 'manual' && Store.getCombat().order.length) head.append(make('p', 'workspace-muted workspace-initiative-manual', 'Un ordre manuel existe déjà : l’initialisation va le remplacer par l’ordre calculé ici.'));
  const form = make('form', 'workspace-initiative-form'); form.addEventListener('submit', event => event.preventDefault());
  const options = make('div', 'workspace-initiative-options');
  const camp = make('label', 'workspace-initiative-field'); camp.append(make('span', 'workspace-initiative-field-label', 'Camp surpris'));
  const surprised = make('select'); surprised.name = 'surprisedCamp'; surprised.setAttribute('aria-label', 'Camp surpris (facultatif)'); surprised.dataset.focusKey = 'init-surprised';
  surprised.append(new Option('Aucun', ''));
  for (const value of [...new Set(active.map(row => row.camp).filter(Boolean))]) surprised.append(new Option(value, value));
  surprised.value = state.surprisedCamp && [...surprised.options].some(option => option.value === state.surprisedCamp) ? state.surprisedCamp : '';
  camp.append(surprised); options.append(surpriseLine, camp);

  // Cavaliers : « monté » ou « sans monture » (déclarée : la monture quitte la rencontre ; sinon : à pied, monture liée).
  const mountFlip = async promise => {
    try { const result = await promise; if (result?.ok === false) throw Object.assign(new Error(result.message || 'Monture non modifiée.'), { userFacing: true }); }
    catch (error) { showToast(contextMessage('Monture non modifiée', error, 'réessayez.'), 'error'); }
  };
  for (const actor of active) {
    const declared = declaredMountOf(actor), mounted = actor.extensions?.v5?.mounted === true;
    if (!declared && !mounted) continue;
    const absent = declared ? mountAbsentOf(actor) : !mounted;
    const group = make('div', 'workspace-initiative-mount'); group.setAttribute('role', 'group'); group.setAttribute('aria-label', `Monture de ${actor.name}`);
    const choice = (label, pressed, key, title, run) => {
      const toggle = make('button', `workspace-secondary workspace-initiative-chip${pressed ? ' is-on' : ''}`, label); toggle.type = 'button';
      toggle.setAttribute('aria-pressed', String(pressed)); toggle.dataset.focusKey = `init-mount-${key}-${actor.id}`; toggle.title = title;
      toggle.addEventListener('click', () => { if (!pressed) mountFlip(run()); });
      return toggle;
    };
    group.append(make('span', 'workspace-initiative-mount-name', actor.name),
      choice('Monté', !absent, 'on', 'Monté sur sa monture', () => declared ? Store.setMountAbsent(actor.id, false) : Store.setMounted(actor.id, true)),
      choice(declared ? 'Sans monture' : 'À pied', absent, 'off', declared ? 'Sans monture pour la rencontre : sa monture quitte le combat' : 'À pied : la monture reste liée', () => declared ? Store.setMountAbsent(actor.id, true) : Store.setMounted(actor.id, false)));
    options.append(group);
  }

  // Une case par combattant, trois colonnes.
  const grid = make('div', 'workspace-initiative-grid');
  if (!active.length) grid.append(make('p', 'workspace-muted', 'Aucun combattant en jeu : faites-en entrer depuis « En attente ».'));
  for (const actor of active) {
    const row = make('div', 'workspace-initiative-row'); row.dataset.initiativeRow = actor.id;
    const top = make('div', 'workspace-initiative-top');
    const name = make('strong', 'workspace-initiative-name combatant-name', actor.name); name.title = `${actor.name} · ${actor.kind} · ${actor.camp || 'sans camp'}`;
    const remove = make('button', 'workspace-secondary danger workspace-initiative-remove', '✕'); remove.type = 'button';
    remove.title = 'Retirer de la rencontre (confirmation, annulable)'; remove.setAttribute('aria-label', `Retirer ${actor.name} de la rencontre`); remove.dataset.focusKey = `init-remove-${actor.id}`;
    remove.addEventListener('click', () => { remove.disabled = true; removeFromInitiativeBoard(actor.id).finally(() => { remove.disabled = false; }); });
    top.append(name, remove); row.append(top);
    const inputs = make('div', 'workspace-initiative-inputs');
    inputs.append(numberField('I', 'characteristic', actor, state.characteristicById[actor.id], { max: 100, aria: `I de ${actor.name}` }));
    if (hasV5Talent(actor, 'talent-combat-reflexes')) {
      const preparation = actor.extensions?.v5?.combatReflexesPreparation, reflex = state.combatReflexesById[actor.id];
      if (preparation?.version === 1 && preparation.participantId === actor.id && preparation.characteristic === state.characteristicById[actor.id]) {
        row.append(make('p', 'workspace-muted workspace-initiative-note', `Combat instinctif déjà choisi : ${preparation.dice.join(' / ')}, dé ${preparation.choice === 'first' ? 'premier' : 'second'} (${preparation.selectedDie}).`));
      } else {
        const own = actor.kind === 'PJ';
        inputs.append(numberField('d10', 'reflexFirst', actor, reflex.dice[0], { max: 10, readOnly: !own, aria: `Combat instinctif de ${actor.name} · premier d10` }),
          numberField('d10', 'reflexSecond', actor, reflex.dice[1], { max: 10, readOnly: !own, aria: `Combat instinctif de ${actor.name} · second d10` }));
        const pick = make('select'); pick.name = `reflexChoice:${actor.id}`; pick.required = true; pick.dataset.focusKey = `init-reflexChoice-${actor.id}`; pick.setAttribute('aria-label', `Dé choisi de ${actor.name}`);
        for (const [value, text] of [['', 'Dé choisi'], ['first', 'Premier'], ['second', 'Second']]) pick.append(new Option(text, value));
        pick.value = reflex.choice; inputs.append(pick);
      }
    } else inputs.append(numberField('d10', 'die', actor, state.diceById[actor.id], { max: 10, readOnly: actor.kind !== 'PJ', aria: `${actor.kind === 'PJ' ? 'd10' : 'd10 tiré'} de ${actor.name}` }));
    // G6-b : colonne Vigilance, visible seulement si le camp de ce porteur du talent est déclaré surpris.
    if (hasV5Talent(actor, 'talent-combat-aware')) {
      const vigil = numberField('Vigil.', 'vigilance', actor, state.vigilanceRolls[actor.id], { max: 100, readOnly: actor.kind !== 'PJ', aria: `Vigilance de ${actor.name} · d100 de Perception` });
      vigil.dataset.vigilanceField = actor.id; vigil.title = 'Vigilance (p. 116) : Test de Perception (+0) ; réussi, pas Surpris';
      const outcome = make('span', 'workspace-initiative-vigilance-result'); outcome.dataset.vigilanceResult = actor.id;
      inputs.append(vigil, outcome);
    }
    row.append(inputs); grid.append(row);
  }

  const tieArea = make('div', 'stack workspace-initiative-needs'); tieArea.dataset.tieArea = 'true';
  const mountedArea = make('div', 'stack workspace-initiative-needs');
  const foot = make('div', 'workspace-initiative-foot');
  const status = make('p', 'workspace-muted workspace-initiative-status'); status.setAttribute('aria-live', 'polite');
  const begin = make('button', 'workspace-primary workspace-initiative-start', 'Commencer le round 1'); begin.type = 'button'; begin.dataset.focusKey = 'init-start';
  begin.disabled = !active.length;
  foot.append(begin, status);
  form.append(options, grid, tieArea, mountedArea, foot);
  host.replaceChildren(head, form);

  function capture() {
    for (const actor of active) {
      const field = name => form.elements.namedItem(`${name}:${actor.id}`);
      state.characteristicById[actor.id] = field('characteristic')?.value === '' ? null : Number(field('characteristic')?.value);
      if (hasV5Talent(actor, 'talent-combat-reflexes')) {
        const first = field('reflexFirst'), second = field('reflexSecond'), choice = field('reflexChoice'), current = state.combatReflexesById[actor.id];
        if (current) state.combatReflexesById[actor.id] = { dice: [first ? (first.value === '' ? null : Number(first.value)) : current.dice[0], second ? (second.value === '' ? null : Number(second.value)) : current.dice[1]], choice: choice ? choice.value : current.choice };
      } else if (field('die')) state.diceById[actor.id] = field('die').value === '' ? null : Number(field('die').value);
      if (field('vigilance') && !field('vigilance').readOnly) state.vigilanceRolls[actor.id] = field('vigilance').value === '' ? null : Number(field('vigilance').value);
    }
    state.surprisedCamp = surprised.value || '';
    captureInitiativeNeeds(state, tieArea, mountedArea);
    rollNpcVigilance(state, active);
  }
  const request = () => { const { preview, ...entries } = state; return { staging: null, startCombat: true, ...entries }; };
  // Les sections d'égalités et de Chevauchée ne sont reconstruites que si ce qu'il y a à saisir a changé : un champ en cours de saisie n'est pas remplacé sous la main.
  let needsSignature = null;
  function recalculate(rebuild = true) {
    capture();
    state.preview = Store.previewCombatInitialization(request());
    const preview = state.preview;
    const signature = JSON.stringify([preview.needsInput, (preview.tieGroups || []).map(group => [group.key, group.participantIds]), (preview.oppositions || []).map(match => [match.id, match.winnerId, match.initiator?.roll, match.opponent?.roll]), (preview.mountedFall || []).map(fall => [fall.participantId, fall.dismount, fall.test?.roll]), state.tieChoices]);
    if (rebuild && signature !== needsSignature) {
      needsSignature = signature;
      renderInitiativeNeeds({ state, active, staging: null, tieArea, mountedArea, recalculate: refresh, short: true, vigilanceInRows: true, onError: message => { status.textContent = message; } });
    }
    surpriseLine.textContent = surpriseHeadline(state.surprisedCamp); surpriseLine.dataset.surprise = state.surprisedCamp || '';
    for (const actor of active) {
      const vigil = grid.querySelector(`[data-vigilance-field="${CSS.escape(actor.id)}"]`); if (!vigil) continue;
      const shown = Boolean(state.surprisedCamp) && actor.camp === state.surprisedCamp;
      const vigilInput = vigil.querySelector('input');
      vigil.hidden = !shown; vigilInput.required = shown;
      if (vigilInput.readOnly) vigilInput.value = Number.isInteger(state.vigilanceRolls[actor.id]) ? String(state.vigilanceRolls[actor.id]) : '';
      const outcome = grid.querySelector(`[data-vigilance-result="${CSS.escape(actor.id)}"]`);
      outcome.hidden = !shown; outcome.textContent = shown ? vigilanceOutcome(preview, actor.id) : '';
    }
    status.textContent = initiativeStatusText(state, active);
    begin.dataset.ready = String(Boolean(state.preview.ready));
  }
  // Les sections d'égalités et de Chevauchée sont reconstruites à chaque calcul : le champ en cours de saisie y retrouve le focus.
  const needKey = initiativeNeedKey;
  // Saisie en cours : seuls « prêt » et la ligne d'état suivent chaque frappe ; les sections d'égalités et de Chevauchée
  // (dont un champ disparaît dès qu'il est valide) attendent une pause, pour ne pas retirer un champ en cours de frappe.
  function quick() { try { recalculate(false); } catch (error) { status.textContent = error.message; } }
  let pause = null;
  const settle = delay => { clearTimeout(pause); pause = setTimeout(() => { pause = null; if (form.isConnected) refresh(); }, delay); };
  function refresh() {
    clearTimeout(pause); pause = null;
    const focused = document.activeElement, key = form.contains(focused) ? needKey(focused) : null;
    let selection = null;
    if (key) try { selection = [focused.selectionStart, focused.selectionEnd]; } catch { selection = null; }
    try { recalculate(); } catch (error) { status.textContent = error.message; }
    if (!key || focused.isConnected) return;
    const again = [...form.querySelectorAll('input, select, button')].find(item => needKey(item) === key);
    if (!again) return;
    again.focus();
    if (selection && selection[0] !== null) try { again.setSelectionRange(selection[0], selection[1]); } catch { /* champ sans sélection */ }
  }
  function focusFirstMissing() {
    const empty = [...form.querySelectorAll('input[required]:not([readonly]), select[required]')].find(item => item.value === '')
      || [...form.querySelectorAll('select[data-kind], input[data-match-id], input[data-mounted-rider], select[data-ride-condition]')].find(item => item.value === '');
    empty?.focus();
  }
  // Une frappe dans une case du tableau relance tout de suite ; dans une section d'égalité ou de Chevauchée, après une pause.
  form.addEventListener('input', event => {
    if (!(event.target instanceof HTMLInputElement)) return;
    if (tieArea.contains(event.target) || mountedArea.contains(event.target)) { quick(); settle(600); } else refresh();
  });
  // « change » part au moment où le focus quitte le champ : la reconstruction attend que le champ suivant ait le focus.
  form.addEventListener('change', () => { quick(); settle(250); });

  let starting = false;
  async function start() {
    if (starting) return { status: 'pending' };
    starting = true; begin.disabled = true;
    try {
      capture();
      const preview = Store.previewCombatInitialization(request());
      if (!preview.ready) { refresh(); focusFirstMissing(); return { status: 'cancelled' }; }
      const result = await Store.applyCombatInitialization(preview);
      if (result?.status === 'stale' || result?.status === 'requires-input') { status.textContent = 'La partie a changé : vérifiez la saisie, puis recommencez.'; refresh(); return { status: 'cancelled' }; }
      const failure = storeFailure(result); if (failure) throw failure;
      await awaitStore(result, 'Démarrer le combat');
      return result;
    } catch (error) {
      status.textContent = contextMessage('Combat non démarré', error, 'corrigez la saisie, puis réessayez.');
      return { status: 'cancelled' };
    } finally { starting = false; begin.disabled = !active.length; }
  }
  begin.addEventListener('click', () => { start(); });
  initiativeBoard.controller = { start, focusFirstMissing };
  refresh();
}

// Bouton « Commencer le combat », touche N ou Espace avant le round 1 : applique la saisie si elle est complète, sinon va au premier champ à saisir.
async function startFromInitiativeBoard() {
  goToSpace('play');
  if (!Store.listParticipants().length) { showToast('Aucun combattant : lancez une rencontre ou ajoutez un profil.', 'info'); return { status: 'cancelled' }; }
  if (!initiativeBoard.open) { openInitiativeBoard(); initiativeBoard.controller?.focusFirstMissing(); return { status: 'cancelled' }; }
  const board = initiativeBoard.controller;
  if (!board) return { status: 'cancelled' };
  const result = await board.start();
  return result?.status === 'applied' ? result : { status: 'cancelled' };
}

function openCombatInitiativeDialog({ staging = null, startCombat = false, title = 'Préparer l’initiative', nested = false } = {}) {
  const participants = staging?.scene?.participants || staging?.participants || Store.listParticipants().filter(row => row.zone === 'active');
  const active = participants.filter(row => row.zone === 'active');
  const state = newInitiativeState(staging);
  for (const actor of active) seedInitiativeActor(state, actor, staging);
  return new Promise(resolve => {
    let settled = false, form, mountRef;
    const finish = result => { if (settled) return; settled = true; resolve(result); };
    const dialog = openOverlay(title, (mount, sheet) => {
      mountRef = mount;
      const help = document.createElement('p'); help.className = 'muted';
      help.textContent = 'Saisissez l’Initiative (I) et les dés des PJ. Les dés PNJ sont tirés une fois et gardés pendant les recalculs. Combat instinctif demande deux d10 et le choix explicite de l’un. À deux, une égalité se résout par Test opposé V5 ; à trois ou plus, fixez directement leur ordre.';
      if((!staging||staging.kind!=='launch')&&Store.getOrderMode?.()==='manual'&&Store.getCombat().order.length){const note=document.createElement('p');note.className='muted';note.textContent='Un ordre manuel existe déjà : l’initialisation va le remplacer par l’ordre calculé ici.';mount.append(note);}
      const surpriseLine = document.createElement('p'); surpriseLine.className = 'workspace-initiative-surprise'; surpriseLine.textContent = surpriseHeadline(state.surprisedCamp);
      mount.append(surpriseLine, help);
      form = document.createElement('form'); form.addEventListener('submit', event => event.preventDefault()); mount.append(form);
      const rows = document.createElement('div'); rows.className = 'stack';
      for (const actor of active) {
        const row = document.createElement('div'); row.className = 'card';
        const label = document.createElement('strong'); label.textContent = `${actor.name} · ${actor.kind} · ${actor.camp || 'sans camp'}`; row.append(label);
        row.append(inputField('I', 'characteristic', actor.id, state.characteristicById[actor.id], { min: 0, max: 100, required: true, readOnly: staging?.kind === 'edit-active-encounter' && actor.extensions?.v5?.combatInitiative?.initialized }));
        if(hasV5Talent(actor,'talent-combat-reflexes')){
          const preparation=actor.extensions?.v5?.combatReflexesPreparation,reflex=state.combatReflexesById[actor.id];
          if(preparation?.version===1&&preparation.participantId===actor.id&&preparation.characteristic===state.characteristicById[actor.id]){
            const note=document.createElement('p');note.className='muted';note.textContent=`Préparation Combat instinctif déjà choisie : ${preparation.dice.join(' / ')}, dé ${preparation.choice==='first'?'premier':'second'} (${preparation.selectedDie}). Elle sera reprise une fois.`;row.append(note);
          }else{
            const diceLabel=actor.kind==='PJ'?'deux d10 PJ':'deux d10 PNJ (tirés une fois)';
            row.append(inputField(`${diceLabel} · premier`, `reflexFirst`, actor.id, reflex.dice[0], { min:1,max:10,required:true,readOnly:actor.kind!=='PJ' }));
            row.append(inputField(`${diceLabel} · second`, `reflexSecond`, actor.id, reflex.dice[1], { min:1,max:10,required:true,readOnly:actor.kind!=='PJ' }));
            const choiceLabel=document.createElement('label');choiceLabel.textContent='Dé choisi ';
            const choice=document.createElement('select');choice.name=`reflexChoice:${actor.id}`;choice.required=true;
            for(const [value,labelText] of [['','Choisir'],['first','Premier'],['second','Second']]){const option=document.createElement('option');option.value=value;option.textContent=labelText;choice.append(option);}
            choice.value=reflex.choice;choiceLabel.append(choice);row.append(choiceLabel);
          }
        }else row.append(inputField(actor.kind === 'PJ' ? 'd10 PJ' : 'd10 PNJ (tiré une fois)', 'die', actor.id, state.diceById[actor.id], { min: 1, max: 10, required: true, readOnly: actor.kind !== 'PJ' || (staging?.kind === 'edit-active-encounter' && actor.extensions?.v5?.combatInitiative?.initialized) }));
        rows.append(row);
      }
      form.append(rows);
      const camp = document.createElement('label'); camp.textContent = 'Camp surpris (facultatif) ';
      const select = document.createElement('select'); select.name = 'surprisedCamp';
      const none = document.createElement('option'); none.value = ''; none.textContent = 'Aucun'; select.append(none);
      for (const value of [...new Set(active.map(row => row.camp).filter(Boolean))]) { const option = document.createElement('option'); option.value = value; option.textContent = value; select.append(option); }
      select.value = state.surprisedCamp; camp.append(select); form.append(camp);
      if (!active.length) { select.disabled = true; select.title = 'Aucun combattant actif : passez-les en Actif dans la rencontre'; }
      if (staging?.kind === 'edit-active-encounter') select.disabled = true;
      const tieArea = document.createElement('div'); tieArea.className = 'stack'; tieArea.dataset.tieArea = 'true'; form.append(tieArea);
      const mountedArea = document.createElement('div'); mountedArea.className = 'stack'; form.append(mountedArea);
      const status = document.createElement('p'); status.className = 'muted'; status.setAttribute('aria-live', 'polite'); form.append(status);
      const calculate = document.createElement('button'); calculate.type = 'button'; calculate.className = 'primary'; calculate.textContent = 'Calculer / actualiser l’ordre'; form.append(calculate);
      const apply = document.createElement('button'); apply.type = 'button'; apply.textContent = 'Confirmer et appliquer'; apply.hidden = true; form.append(apply);
      const cancel = document.createElement('button'); cancel.type = 'button'; cancel.className = 'ghost'; cancel.textContent = 'Annuler'; form.append(cancel);
      cancel.addEventListener('click', () => { sheet.close(); finish({ status: 'cancelled' }); });
      sheet.addEventListener('close', () => finish({ status: 'cancelled' }), { once: true });

      function inputField(labelText, field, id, value, options = {}) {
        const label = document.createElement('label'); label.textContent = `${labelText} `;
        const input = document.createElement('input'); input.type = 'number'; input.name = `${field}:${id}`; input.min = String(options.min); input.max = String(options.max);
        input.required = options.required === true; input.readOnly = options.readOnly === true;
        if (Number.isInteger(value)) input.value = String(value);
        label.append(input); return label;
      }
      function capture() {
        for (const actor of active) {
          const i = form.elements.namedItem(`characteristic:${actor.id}`), die = form.elements.namedItem(`die:${actor.id}`);
          state.characteristicById[actor.id] = i?.value === '' ? null : Number(i?.value);
          if(hasV5Talent(actor,'talent-combat-reflexes')){
            const first=form.elements.namedItem(`reflexFirst:${actor.id}`),second=form.elements.namedItem(`reflexSecond:${actor.id}`),choice=form.elements.namedItem(`reflexChoice:${actor.id}`);
            const current=state.combatReflexesById[actor.id];
            state.combatReflexesById[actor.id]={dice:[first?(first.value===''?null:Number(first.value)):current.dice[0],second?(second.value===''?null:Number(second.value)):current.dice[1]],choice:choice?.value||current.choice};
          }else state.diceById[actor.id] = die?.value === '' ? null : Number(die?.value);
        }
        state.surprisedCamp = form.elements.namedItem('surprisedCamp')?.value || '';
        captureInitiativeNeeds(state, tieArea, mountedArea);
        rollNpcVigilance(state, active);
      }
      const request = () => ({ staging, startCombat, ...state });
      function recalculate() {
        capture();
        state.preview = Store.previewCombatInitialization(request());
        apply.hidden = !state.preview.ready;
        renderInitiativeNeeds({ state, active, staging, tieArea, mountedArea, recalculate, onError: message => { status.textContent = message; } });
        surpriseLine.textContent = surpriseHeadline(state.surprisedCamp); surpriseLine.dataset.surprise = state.surprisedCamp || '';
        status.textContent = initiativeStatusText(state, active);
      }
      select.addEventListener('change', () => { try { recalculate(); } catch (error) { status.textContent = error.message; } });
      calculate.addEventListener('click', () => { try { recalculate(); } catch (error) { status.textContent = error.message; } });
      apply.addEventListener('click', async () => {
        try {
          capture(); const finalPreview = Store.previewCombatInitialization(request());
          if (!finalPreview.ready) { recalculate(); return; }
          const applied = await Store.applyCombatInitialization(finalPreview);
          const failure = storeFailure(applied); if (failure) throw failure;
          const result = await awaitStore(applied, 'Initiative');
          if (result?.status === 'stale') { status.textContent = 'La partie a changé : fermez et recommencez la préparation.'; return; }
          // Le résultat d’abord : la fermeture émet « close », qui conclurait sinon par une annulation.
          finish(result); sheet.close();
        } catch (error) { status.textContent = contextMessage('Initiative non appliquée', error, 'corrigez les données, puis réessayez.'); }
      });
      recalculate();
    }, { nested });
    if (!dialog) finish({ status: 'cancelled' });
  });
}

async function moveParticipantWithInitiative(id, zone, beforeId = null) {
  try {
    const staging=zone==='active'?Store.previewCombatParticipantActivation?.(id):null;
    if(staging){
      const result=await openCombatInitiativeDialog({staging,title:Store.getCombat().round>0?'Renfort en cours de Round · Initiative':'Activer avant le Round 1 · Initiative'});
      if(result?.status==='cancelled')return result;
      await awaitStore(result,'Activation et initiative');
      return result;
    }
    return await awaitStore(Store.moveParticipant(id,zone,beforeId),'Entrée en jeu');
  } catch(error) {
    showToast(contextMessage('Combattant non activé',error,'réessayez.'),'error');
    return {status:'error'};
  }
}

const reminderTransitionLabels = { endTurn: 'Fin de tour', startTurn: 'Début de tour' };
const reminderStatusLabels = { pending: 'À traiter', resolve: 'Résolu', ignore: 'Ignoré', snooze: 'Reporté', snoozed: 'Reporté' };
const reminderKindLabels = { endTurn: 'Fin de tour', startTurn: 'Début de tour', 'effect-expiring': 'État qui expire', 'automatic-announced': 'Effet automatique', consequence: 'Conséquence', reinforcement: 'Renfort', 'participant-reminder': 'Rappel du participant' };
function readableReminder(item) {
  const transition = reminderTransitionLabels[item?.payload?.transitionType || item?.transitionType] || '';
  const kind = reminderKindLabels[item?.kind] || item?.kind || 'Rappel';
  const status = reminderStatusLabels[item?.status] || 'À traiter';
  return `${item?.text || 'Rappel'} · ${kind}${transition && transition !== kind ? ` · ${transition}` : ''} · ${status}`;
}
const sceneConditionLabels = { manual: 'À la demande', roundAtLeast: 'À partir du round', hpBelow: 'Quand les PV passent sous le seuil', participantDown: 'Quand le participant tombe à 0 PV', previousResolved: 'Après résolution d’un événement' };
const sceneConsequenceLabels = { note: 'annoncer une note', addState: 'ajouter un état', reinforcement: 'faire entrer un renfort', advanceClock: 'avancer une jauge' };
const sceneStatusLabels = { proposed: 'Conséquence proposée', 'not-eligible': 'Condition non remplie', 'already-resolved': 'Déjà résolu', duplicate: 'Déjà appliqué', applied: 'Appliqué', error: 'Erreur' };
function readableSceneEvent(event, scene = {}) {
  const { conditionText, consequenceText } = sceneEventParts(event, scene);
  return `${conditionText} : ${consequenceText}`;
}
function sceneEventParts(event, scene = {}) {
  const condition = event?.condition || {}; const consequence = event?.consequence || {};
  const participantName = id => (scene.participants || []).find(item => item.id === id)?.name || 'le participant sélectionné';
  const conditionText = condition.type === 'roundAtLeast' ? `${sceneConditionLabels.roundAtLeast} ${condition.round}`
    : condition.type === 'hpBelow' ? `${sceneConditionLabels.hpBelow} (${participantName(condition.participantId)}, ${condition.hp} PV)`
      : condition.type === 'participantDown' ? `${sceneConditionLabels.participantDown} (${participantName(condition.participantId)})`
        : condition.type === 'previousResolved' ? sceneConditionLabels.previousResolved : (sceneConditionLabels[condition.type] || 'Condition structurée');
  const consequenceText = consequence.type === 'addState' ? `${sceneConsequenceLabels.addState} « ${consequence.name || 'état'} » à ${participantName(consequence.participantId)}`
    : consequence.type === 'reinforcement' ? `${sceneConsequenceLabels.reinforcement} (${participantName(consequence.participantId)})`
      : consequence.type === 'advanceClock' ? `${sceneConsequenceLabels.advanceClock} « ${consequence.clockId || 'jauge'} »`
        : consequence.type === 'note' ? `${sceneConsequenceLabels.note} « ${consequence.text || ''} »` : 'appliquer une conséquence';
  return { conditionText, consequenceText };
}
const restoreReasonLabels = { 'restore-before': 'Avant restauration', 'import-before': 'Avant import', 'import-replace': 'Import remplacé', manual: 'Sauvegarde manuelle' };
const readableRestoreReason = reason => restoreReasonLabels[reason] || 'Version précédente';
const restoreSourceLabels = { 'legacy-localStorage': 'Ancienne sauvegarde locale', 'snapshot-v2': 'Sauvegarde courante' };
const readableRestoreSource = source => restoreSourceLabels[source] || 'Sauvegarde locale';
function readableRestoreDate(value) {
  const date = value instanceof Date ? value : new Date(typeof value === 'number' ? value : String(value || ''));
  return Number.isNaN(date.getTime()) ? 'Date inconnue' : new Intl.DateTimeFormat('fr-FR', { dateStyle: 'short', timeStyle: 'short' }).format(date);
}

function storedScene() {
  return requireStoreApi('getActiveScene')();
}

// Fenêtres d'outils : panneau docké à droite, non modal (onglets, bandeau et
// piste restent utilisables), une seule à la fois. `close()` émet `close` de
// façon synchrone, pour qu'une fenêtre remplacée rende ses éléments empruntés
// (formulaire de profil) avant que la suivante ne les prenne.
const FOCUSABLE = 'input:not([type=hidden]), select, textarea, button, summary, [href], [tabindex]:not([tabindex="-1"])';
let openSheet = null;
const topbar = qs('.topbar');
if (topbar && typeof ResizeObserver === 'function') {
  new ResizeObserver(() => document.documentElement.style.setProperty('--header-h', `${Math.round(topbar.getBoundingClientRect().height)}px`)).observe(topbar);
}

// Le bouton d'origine est souvent recréé par un re-rendu pendant que la fenêtre est
// ouverte : on le retrouve par sa clé de focus ou son id, à défaut par le titre de
// la zone qui le contenait.
function focusMemo(element) {
  if (!element || element === document.body) return null;
  const ancestors = [];
  for (let parent = element.parentElement; parent && parent !== document.body; parent = parent.parentElement) ancestors.push(parent);
  return { element, key: element.dataset?.focusKey || null, id: element.id || null, ancestors };
}

function focusFromMemo(memo) {
  if (!memo) return;
  const visible = item => item && item.isConnected && !item.disabled && item.checkVisibility?.();
  if (memo.element.closest?.('#app-menu')) { qs('#btn-menu')?.focus(); return; }
  const found = [memo.element,
    ...(memo.key ? Array.from(document.querySelectorAll(`[data-focus-key="${CSS.escape(memo.key)}"]`)) : []),
    memo.id ? document.getElementById(memo.id) : null].find(visible);
  if (found) { found.focus(); return; }
  const zone = memo.ancestors.find(item => item.isConnected && item.checkVisibility?.());
  const heading = Array.from(zone?.querySelectorAll('h1, h2, h3') || []).find(visible);
  if (!heading) return;
  if (!heading.hasAttribute('tabindex')) heading.tabIndex = -1;
  heading.focus();
}

function openOverlay(title, build, { nested = false } = {}) {
  const previous = openSheet;
  const active = document.activeElement;
  const opener = previous && (!active || previous.contains(active)) ? previous.returnFocus : focusMemo(active);
  if (!nested) previous?.close({ restoreFocus: false });
  else if (previous) previous.inert = true;

  const dialog = document.createElement('dialog');
  dialog.className = 'tool-sheet';
  dialog.setAttribute('aria-labelledby', `tool-sheet-title-${uid()}`);
  const heading = document.createElement('div'); heading.className = 'tool-sheet-header';
  const label = document.createElement('h2'); label.id = dialog.getAttribute('aria-labelledby'); label.textContent = title;
  const close = document.createElement('button'); close.type = 'button'; close.className = 'ghost'; close.textContent = 'Fermer';
  heading.append(label, close); dialog.appendChild(heading);
  const mount = document.createElement('div'); mount.className = 'tool-sheet-body'; dialog.appendChild(mount);
  dialog.returnFocus = opener;

  let closed = false;
  let restoreFocus = true;
  // Le `close` natif (mis en file par le navigateur) arrive après le nôtre : il est ignoré.
  dialog.addEventListener('close', event => { if (event.isTrusted) event.stopImmediatePropagation(); }, { capture: true });
  dialog.close = ({ restoreFocus: restore = true } = {}) => {
    if (closed) return;
    closed = true; restoreFocus = restore;
    HTMLDialogElement.prototype.close.call(dialog);
    dialog.dispatchEvent(new Event('close'));
  };
  close.addEventListener('click', () => dialog.close());
  document.body.appendChild(dialog);
  openSheet = dialog;
  try { build(mount, dialog); } catch (error) { dialog.remove(); if (nested && previous) previous.inert = false; openSheet = nested ? previous : null; throw error; }
  dialog.show();
  (mount.querySelector('[autofocus]') || Array.from(mount.querySelectorAll(FOCUSABLE)).find(item => !item.disabled && item.checkVisibility()) || close).focus();
  dialog.addEventListener('close', () => {
    dialog.remove();
    if (nested && previous) previous.inert = false;
    if (openSheet === dialog) openSheet = nested && previous?.isConnected ? previous : null;
    if (!restoreFocus) return;
    // Une commande du menu ⋯ n'est plus visible : le focus revient au bouton du menu.
    focusFromMemo(opener);
  }, { once: true });
  return dialog;
}

async function resolveV5EffectOperation(operation, { title = 'Résoudre les effets V5', inputs = {} } = {}) {
  const baseRevision = Store.getLocalRevision();
  let result = await operation(inputs, baseRevision);
  if (result?.status === 'requires-input') result = await openV5EffectInputDialog({ pending: { ...result, inputs }, title,
    getCurrentRevision: () => Store.getLocalRevision(), getObstinateStatus: id => Store.getObstinateStatus(id), getObstinateIdentity: id => Store.getObstinateIdentity(id), submit: operation });
  if (result?.status === 'cancelled') return result;
  if (result?.status === 'stale') throw userError('La partie a changé : recalculez cette action.');
  await awaitStore(result, title);
  if (result?.reminders?.length) showToast(result.reminders.join(' ; '), 'info');
  return result;
}

function editFortuneFor(id) {
  const participant = Store.getCombat().participants.get(id);
  if (!participant) return Promise.resolve(null);
  return openV5FortuneDialog({ participantName: participant.name, fortune: Store.getFortune(id), getCurrentRevision: () => Store.getLocalRevision(), submit: (amount, options) => Store.setFortune(id, amount, options) });
}
function editFateFor(id) {
  const participant=Store.getCombat().participants.get(id);
  if(!participant)return Promise.resolve(null);
  return openV5FateDialog({participantName:participant.name,fate:Store.getFate(id),getCurrentRevision:()=>Store.getLocalRevision(),submit:(amount,options)=>Store.setFate(id,amount,options)});
}

function recoveryOptionsFor(input = {}) {
  return normalizeV5RecoveryOptions(input, Store.getCombat().round);
}

function persistentCharacters() {
  return requireStoreApi('listPersistentCharacters')();
}

// Enregistrement silencieux de la préparation.
async function persistEncounter(draft) {
  const model = normalizeEncounter(draft);
  const stored = Store.listEncounters?.().find(item => item.id === model.id);
  model.status = stored?.status || 'prepared';
  if (prepareWindow) prepareWindow.encounterId = model.id;
  const staging = Store.previewEncounterEdit?.(model);
  if (staging) {
    const result = await openCombatInitiativeDialog({ staging, nested: true, title: 'Initiative des nouveaux combattants' });
    if (result?.status !== 'applied') throw userError('Ajout non enregistré : complétez l’Initiative des nouveaux combattants.');
  } else await awaitStore(requireStoreApi('saveEncounter')(model), 'Rencontre');
  if (Store.getActiveScene()?.encounterId === model.id && stored?.entries.some(entry => !model.entries.some(next => next.id === entry.id) || model.entries.find(next => next.id === entry.id).quantity < entry.quantity)) {
    showToast('Retiré de la rencontre, toujours présent dans le combat en cours', 'info');
  }
  return model;
}

function openPrepareView(encounterId = null) {
  const saved = encounterId ? Store.listEncounters?.().find(item => item.id === encounterId) : null;
  if (encounterId && !saved) throw new Error('Rencontre introuvable.');
  const encounter = saved ? normalizeEncounter(saved) : createEncounter({ title: 'Nouvelle rencontre' });
  return openOverlay(saved ? `Modifier « ${saved.title} »` : 'Préparer une rencontre', (mount, dialog) => {
    const view = initPrepareView({
      mount, hosted: true, Store, encounter,
      persistentCharacters: persistentCharacters(),
      callbacks: {
        getProfiles: () => Store.listProfiles(),
        onDraftChange: draft => persistEncounter(draft),
        onDuplicate: () => { showToast('Rencontre dupliquée', 'success'); },
        onSavePersistentCharacter: async character => { await awaitStore(requireStoreApi('savePersistentCharacter')(character), 'Personnage'); showToast('Personnage persistant ajouté', 'success'); },
        onDeletePersistentCharacter: async id => {
          // CA39 : un personnage suivi qui a des suivis ouverts n'est supprimé qu'après confirmation ; ses suivis sont archivés.
          const pending = typeof Store.previewFollowedCharacterRemoval === 'function' ? Store.previewFollowedCharacterRemoval(id).archived : 0;
          if (pending && !await confirmInTool({ title: 'Supprimer ce personnage persistant ?', confirmLabel: 'Supprimer et archiver',
            text: `Ce personnage a ${pending} suivi${pending > 1 ? 's' : ''} ouvert${pending > 1 ? 's' : ''} (blessure, maladie ou séquelle). Le supprimer archive ce${pending > 1 ? 's' : ''} suivi${pending > 1 ? 's' : ''}.` })) return;
          await awaitStore(requireStoreApi('deletePersistentCharacter')(id), 'Suppression');
          showToast(pending ? `Personnage persistant supprimé, ${pending} suivi(s) archivé(s)` : 'Personnage persistant supprimé', 'success', { label: 'Annuler', onClick: () => Store.undo() });
        },
        onLaunch: async draft => {
          if (!draft.entries.length) throw userError('Ajoutez au moins un profil à la composition avant de lancer.');
          const model = await persistEncounter(draft);
          await launchWithEveryone(model);
          dialog.close();
          openInitiativeBoard();
          showToast('Rencontre lancée', 'success', { label: 'Annuler', onClick: () => Store.undo() });
        }
      }
    });
    const windowState = { dialog, encounterId: saved?.id || null, saving: Promise.resolve(true) };
    prepareWindow = windowState;
    // Toute fermeture (Fermer, Échap, autre fenêtre, lancement) enregistre la saisie en cours.
    dialog.addEventListener('close', () => {
      windowState.saving = view.flush();
      windowState.saving.then(done => { if (!done) showToast('Rencontre : la dernière modification n’a pas été enregistrée.', 'error'); });
      if (prepareWindow === windowState) prepareWindow = null;
    }, { once: true });
    view.render();
  });
}

// Refonte E5 : lancer une rencontre fait entrer tous ses combattants d'un geste (une seule commande, annulable). La composition
// enregistrée n'est pas modifiée : la scène est bâtie sur une copie dont chaque ligne est « actif » (même les lignes « En attente »).
// Le banc reste disponible pour les renforts (profils ajoutés en attente depuis Jouer). L'initiative se saisit ensuite dans la zone centrale.
async function launchWithEveryone(encounter) {
  const everyone = { ...encounter, entries: (encounter.entries || []).map(entry => ({ ...entry, zone: 'active' })) };
  await awaitStore(Store.launchEncounter(everyone), 'Lancement de la rencontre');
}

// Recommence le combat (scène active : retour au lancement ; sinon PV et états remis à zéro). Pas de boîte native (décision du MJ du 06/11) :
// la fenêtre d'Initiative sert de confirmation (Annuler n'efface rien) et le toast final propose ↶.
async function restartCombat() {
  try {
    const staging = requireStoreApi('previewCombatRestart')();
    const initialized = await openCombatInitiativeDialog({ staging, title: 'Recommencer · Initiative' });
    if (initialized?.status === 'cancelled') return false;
    showToast('Combat recommencé', 'success', { label: 'Annuler', onClick: () => Store.undo() });
    return true;
  } catch (error) { showToast(contextMessage('Combat non recommencé', error, 'réessayez.'), 'error'); return false; }
}

// Actions de la liste des rencontres (espaces Préparer et Jouer) : chacune montre ses erreurs en toast
// et renvoie true si elle a abouti (la vue déplace alors le focus).
const encounterListActions = {
  beginEncounter: () => { try { openPrepareView(); } catch (error) { showToast(contextMessage('Préparation impossible', error, 'réessayez.'), 'error'); } },
  editEncounter: id => { try { openPrepareView(id); } catch (error) { showToast(contextMessage('Rencontre non ouverte', error, 'réessayez.'), 'error'); } },
  launchEncounter: async id => {
    if (launchingEncounter) return false;
    launchingEncounter = true;
    try {
      // La fenêtre qui édite cette rencontre se ferme d'abord : sa saisie en cours est enregistrée avant le lancement.
      const editing = prepareWindow?.encounterId === id ? prepareWindow : null;
      // Échec signalé par la fermeture : ne pas lancer une composition périmée.
      if (editing) { editing.dialog.close(); if (!(await editing.saving)) return false; }
      const encounter = Store.listEncounters?.().find(item => item.id === id);
      if (!encounter) throw new Error('Rencontre introuvable.');
      if (!encounter.entries.length) throw userError('Ajoutez au moins un profil à la composition avant de lancer.');
      await launchWithEveryone(encounter);
      prepareWindow?.dialog.close();
      openInitiativeBoard();
      showToast('Rencontre lancée', 'success', { label: 'Annuler', onClick: () => Store.undo() });
      return true;
    } catch (error) { showToast(contextMessage('Rencontre non lancée', error, 'réessayez.'), 'error'); return false; }
    finally { launchingEncounter = false; }
  },
  deleteEncounter: async id => {
    // Double clic : la rencontre est déjà supprimée, ou en train de l'être.
    if (deletingEncounters.has(id) || !Store.listEncounters?.().some(item => item.id === id)) return false;
    deletingEncounters.add(id);
    try {
      // La fenêtre qui l'édite se ferme d'abord : sa saisie en cours est enregistrée avant la suppression, pas après.
      const editing = prepareWindow?.encounterId === id ? prepareWindow : null;
      if (editing) { editing.dialog.close(); await editing.saving; }
      const encounter = Store.listEncounters().find(item => item.id === id);
      if (!encounter) return false;
      await awaitStore(requireStoreApi('deleteEncounter')(id), 'Suppression');
      // La suppression et son annulation incluent le combat associé.
      const deletionRevision = Store.getLocalRevision();
      const restore = async () => {
        if (Store.getLocalRevision() !== deletionRevision) {
          showToast('Utilisez Annuler dans la barre pour revenir sur les actions suivantes, puis sur la suppression.', 'info');
          return;
        }
        try { await awaitStore(Store.undo(), 'Annulation'); showToast(`Rencontre « ${encounter.title} » rétablie`, 'success'); }
        catch (error) { showToast(contextMessage('Rencontre non rétablie', error, 'réessayez.'), 'error'); }
      };
      showToast(`Rencontre « ${encounter.title} » supprimée`, 'success', { label: 'Annuler', onClick: restore });
      return true;
    } catch (error) { showToast(contextMessage('Rencontre non supprimée', error, 'réessayez.'), 'error'); return false; }
    finally { deletingEncounters.delete(id); }
  },
  resumeScene: async sceneId => {
    try {
      await awaitStore(requireStoreApi('resumeScene')(sceneId), 'Reprise');
      goToSpace('play');
      showToast('Séance reprise', 'info');
      return true;
    } catch (error) { showToast(contextMessage('Séance non reprise', error, 'réessayez.'), 'error'); return false; }
  },
  // Sortie d'une scène dont la rencontre a disparu. Le store refuse toute scène encore rattachée à
  // une rencontre : ce bouton ne peut donc pas servir à perdre un combat qu'on retrouverait ailleurs.
  discardOrphanScene: async sceneId => {
    try {
      await awaitStore(requireStoreApi('discardOrphanScene')(sceneId), 'Fermeture');
      showToast('Scène close : sa rencontre n’existait plus', 'warning', { label: 'Annuler', onClick: () => Store.undo() });
      return true;
    } catch (error) { showToast(contextMessage('Scène non close', error, 'réessayez.'), 'error'); return false; }
  },
  suspendScene: async () => {
    try {
      await awaitStore(requireStoreApi('suspendActiveScene')(), 'Suspension');
      showToast('Séance suspendue', 'info');
      return true;
    } catch (error) { showToast(contextMessage('Séance non suspendue', error, 'réessayez.'), 'error'); return false; }
  },
  restartCombat: () => restartCombat(),
  showPlay: () => goToSpace('play')
};

function openCreateProfileView() {
  return openOverlay('Nouveau profil', (mount, dialog) => {
    const form = DOM.reserve.form;
    if (!form) throw new Error('Éditeur de profil indisponible.');
    // Création par collage de JSON : repliée, au-dessus du formulaire manuel. Construite avant
    // d'emprunter le formulaire, pour qu'une erreur ici ne le laisse pas hors de la page.
    const jsonImport = document.createElement('details'); jsonImport.className = 'card';
    const jsonSummary = document.createElement('summary'); jsonSummary.textContent = 'Créer depuis un JSON';
    const jsonMount = document.createElement('div'); jsonImport.append(jsonSummary, jsonMount);
    const jsonView = initTextImportView({
      mount: jsonMount, hosted: true, parser: parseProfileJson,
      texts: {
        title: 'Créer des profils depuis du JSON', help: 'Collez un profil JSON, ou une liste de profils.', inputLabel: 'JSON du profil',
        previewLabel: 'Vérifier le JSON', example: PROFILE_JSON_EXAMPLE, importLabel: count => `Créer ${count} profil${count > 1 ? 's' : ''}`,
        fallback: 'JSON illisible : vérifiez les virgules, guillemets et accolades.',
        stale: 'JSON modifié depuis la vérification : vérifiez-le à nouveau avant de créer.'
      },
      callbacks: {
        onImport: async (parsed, { confirmed = false } = {}) => {
          const count = await storeParsedProfiles(parsed, confirmed);
          dialog.close(); showToast(count > 1 ? `${count} profils créés` : 'Profil créé', 'success');
        },
        // L'aperçu se referme ; le JSON collé reste là pour être corrigé.
        onCancel: () => jsonView.resetPreview()
      }
    });
    jsonView.render();
    const placeholder = document.createComment('form-add-placeholder');
    form.replaceWith(placeholder);
    reserveUI.resetForm?.();
    const editorToken = uid(); form.dataset.editorToken = editorToken;
    form.classList.add('card');
    mount.append(jsonImport, form);
    // `openOverlay` focalise [autofocus] d'abord : sans lui, le résumé ci-dessus prendrait le focus.
    const nameField = form.querySelector('[name=name]'); nameField?.setAttribute('autofocus', '');
    profileSavedHandler = { token: editorToken, fn: () => dialog.close() };
    const finish = () => { nameField?.removeAttribute('autofocus'); if (profileSavedHandler?.token === editorToken) profileSavedHandler = null; delete form.dataset.editorToken; if (placeholder.parentNode) placeholder.replaceWith(form); form.classList.remove('card'); reserveUI.resetForm?.(); };
    dialog.addEventListener('close', finish, { once: true });
    nameField?.focus();
  });
}

// Menu ⋯ : les commandes de séance suivent la scène active et les scènes suspendues.
function renderAppMenu() {
  const active = Store.getActiveScene?.();
  const running = active?.status === 'active';
  ['workspace-reminders', 'workspace-events'].forEach(id => { const button = qs(`#${id}`); if (button) button.disabled = !running; });
  const restart = qs('#workspace-restart-combat'); if (restart) restart.hidden = !(running || Store.getCombat?.().participants?.size > 0);
  const endCombat = qs('#workspace-end-combat'); if (endCombat) endCombat.hidden = !(running || Store.getCombat?.().participants?.size > 0);
  const mount = qs('#app-menu-resume'); if (!mount) return;
  mount.replaceChildren();
  (Store.listSuspendedScenes?.() || []).forEach(scene => {
    const resume = document.createElement('button'); resume.type = 'button';
    resume.textContent = `Reprendre « ${scene.title || 'Séance'} »`; resume.disabled = Boolean(active);
    resume.addEventListener('click', async () => { resume.disabled = true; try { await awaitStore(requireStoreApi('resumeScene')(scene.id), 'Reprise'); goToSpace('play'); } catch (error) { resume.disabled = false; showToast(contextMessage('Séance non reprise', error, 'réessayez.'), 'error'); } });
    mount.appendChild(resume);
  });
}

// Panneau non modal (role="dialog", boutons ordinaires : il contient aussi l'état
// et le compte, qui ne sont pas des commandes). Échap et clic extérieur sont gérés par le navigateur
// (popover="auto") ; on ajoute le placement, le focus et la navigation ↑/↓.
function initAppMenu() {
  const menu = qs('#app-menu'); const trigger = qs('#btn-menu');
  if (!menu || !trigger || typeof menu.showPopover !== 'function') return;
  const items = () => Array.from(menu.querySelectorAll('button')).filter(button => !button.disabled && button.checkVisibility());
  const place = () => {
    const rect = trigger.getBoundingClientRect();
    menu.style.top = `${Math.round(rect.bottom + 6)}px`;
    menu.style.right = `${Math.max(8, Math.round(document.documentElement.clientWidth - rect.right))}px`;
  };
  menu.addEventListener('beforetoggle', event => { if (event.newState === 'open') { renderAppMenu(); place(); } });
  menu.addEventListener('toggle', event => {
    const open = event.newState === 'open';
    trigger.setAttribute('aria-expanded', String(open));
    if (open) { items()[0]?.focus(); return; }
    const focused = document.activeElement;
    if (!focused || focused === document.body || menu.contains(focused)) trigger.focus();
  });
  menu.addEventListener('click', event => {
    const item = event.target.closest('button');
    if (!item || item.hasAttribute('data-keep-open')) return;
    if (menu.matches(':popover-open')) menu.hidePopover();
  });
  menu.addEventListener('keydown', event => {
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
    const list = items(); if (!list.length) return;
    event.preventDefault();
    const index = list.indexOf(document.activeElement);
    const next = event.key === 'Home' ? 0
      : event.key === 'End' ? list.length - 1
        : event.key === 'ArrowDown' ? (index + 1) % list.length : (index - 1 + list.length) % list.length;
    list[next].focus();
  });
  window.addEventListener('resize', () => { if (menu.matches(':popover-open')) place(); });
}

function sceneFromStore() {
  return storedScene();
}

// Import de profils analysés (texte ou JSON) : refusé tant que les points à vérifier ne sont pas confirmés.
async function storeParsedProfiles(parsed, confirmed) {
  if (parsed.status !== 'ready' && !confirmed) throw userError('Confirmez les champs absents ou ambigus avant import.');
  await awaitStore(requireStoreApi('importParsedProfiles')(parsed.profiles), 'Import');
  return parsed.profiles.length;
}

function openTextImportView() {
  return openOverlay('Importer des profils depuis du texte', (mount, dialog) => {
    const view = initTextImportView({
      mount, hosted: true, parser: parseProfileInput,
      texts: { help: 'Texte : un bloc par profil, séparés par une ligne ---. JSON : un profil ou une liste de profils.' },
      callbacks: {
        onImport: async (parsed, { confirmed = false } = {}) => {
          const count = await storeParsedProfiles(parsed, confirmed);
          dialog.close(); showToast(count > 1 ? `${count} profils importés` : `${count} profil importé`, 'success');
        },
        onCancel: () => dialog.close()
      }
    });
    view.render();
  });
}

// Fiches de personnage : les modules Firebase (Firestore, App Check) ne sont chargés qu'à l'ouverture.
async function openFicheSyncView() {
  const { createFicheSource } = await import('./core/fiche-source.js');
  const source = createFicheSource();
  return openOverlay('Mettre à jour les PJ', (mount, dialog) => {
    const view = initFicheSyncView({
      mount, hosted: true, source, avantDeconnexion: sortie.quitter,
      getContext: () => ({ profiles: Store.listProfiles(), participants: [...Store.listParticipants(), ...(Store.listSuspendedScenes?.() || []).flatMap(scene => (scene.participants || []).map(row => ({...row,name:`${row.name} — ${scene.title || 'scène suspendue'}`})))], persistentCharacters: Store.listPersistentCharacters?.() || [], encounters: Store.listEncounters?.() || [], revision: Store.getLocalRevision?.() }),
      callbacks: {
        // Familiers déclarés par la fiche : profil type du bestiaire (homoncules L17, animaux L02), nom français.
        familiarProfiles: async familiars => {
          const { ficheFamiliarTemplate } = await import('./core/fiche-sync.js');
          const loader = sharedBestiaryLoader();
          const profiles = {};
          for (const familiar of familiars) {
            const template = ficheFamiliarTemplate(familiar);
            if (template) profiles[familiar.id] = buildReserveProfileFromBestiary(template.id, { library: await loader.book(template.book), nameFr: true });
          }
          return profiles;
        },
        // Monture déclarée par la fiche : profil type du bestiaire (livre et identifiant de la liste partagée), nom français.
        mountProfile: async key => {
          const { montureFicheDe } = await import('./data/montures-fiches.js');
          const row = montureFicheDe(key);
          return row ? buildReserveProfileFromBestiary(row.id, { library: await sharedBestiaryLoader().book(row.livre), nameFr: true }) : null;
        },
        onApply: async (entries, options) => {
          const result = await awaitStore(requireStoreApi('applyFicheSync')(entries, options), 'Mise à jour des PJ');
          dialog.close();
          if (result?.changed === false) { showToast('Aucun changement : les PJ sont déjà à jour', 'info'); return; }
          showToast(entries.length > 1 ? `${entries.length} PJ mis à jour depuis les fiches` : 'PJ mis à jour depuis la fiche', 'success', { label: 'Annuler', onClick: () => Store.undo() });
        },
        onCancel: () => dialog.close()
      }
    });
    view.start();
  });
}

// Chantier H : écriture en retour vers les fiches (fin de séance). Firebase n'est chargé qu'à l'ouverture, Functions qu'au premier envoi.
async function openFicheWritebackView() {
  const [{ createFicheSource }, { initFicheWritebackView }] = await Promise.all([import('./core/fiche-source.js'), import('./ui/fiche-writeback-view.js')]);
  const source = createFicheSource();
  return openOverlay('Envoyer aux fiches', (mount, dialog) => {
    const view = initFicheWritebackView({
      mount, source,
      api: {
        plan: () => requireStoreApi('planFicheWriteback')(),
        applySuccess: (charId, response, rows, options) => awaitStore(requireStoreApi('applyFicheWritebackSuccess')(charId, response, rows, options), 'Envoi aux fiches'),
        applyChoice: (charId, key, choice, value) => awaitStore(requireStoreApi('applyFicheWritebackConflictChoice')(charId, key, choice, value), 'Conflit de fiche'),
        applyUndoDismissed: (charId, undoOf) => awaitStore(requireStoreApi('applyFicheWritebackUndoDismissed')(charId, undoOf), 'Annulation de fiche')
      },
      callbacks: { onClose: () => dialog.close() }
    });
    view.start();
  });
}

function openRestoresView() {
  return openOverlay('Versions précédentes', (mount, dialog) => {
    const status = document.createElement('p'); status.className = 'muted'; status.textContent = 'Chargement…'; mount.appendChild(status);
    const list = document.createElement('div'); mount.appendChild(list);
    const render = async () => {
      list.replaceChildren();
      try {
        const points = await requireStoreApi('listRestorePoints')();
        status.textContent = points.length ? `${points.length} version${points.length > 1 ? 's' : ''} disponible${points.length > 1 ? 's' : ''}` : 'Aucune version précédente disponible.';
        for (const point of points) {
          const row = document.createElement('article'); row.className = 'card';
          const heading = document.createElement('h3'); heading.textContent = `${readableRestoreReason(point.reason)} · ${readableRestoreDate(point.createdAt)}`;
          const meta = document.createElement('p'); meta.className = 'muted'; meta.textContent = `${readableRestoreSource(point.sourceFormat || 'snapshot-v2')} · révision ${point.localRevision ?? '—'}`;
          const actions = document.createElement('div'); actions.className = 'row';
          const previewButton = document.createElement('button'); previewButton.type = 'button'; previewButton.className = 'ghost small'; previewButton.textContent = 'Voir le contenu';
          const restoreButton = document.createElement('button'); restoreButton.type = 'button'; restoreButton.className = 'danger ghost small'; restoreButton.textContent = 'Restaurer';
          const details = document.createElement('div'); details.className = 'muted';
          const confirmation = document.createElement('div'); confirmation.hidden = true;
          const confirmationText = document.createElement('p'); confirmationText.textContent = 'La partie courante sera remplacée. Confirmez la restauration.';
          const confirmRestore = document.createElement('button'); confirmRestore.type = 'button'; confirmRestore.textContent = 'Confirmer la restauration';
          const cancelRestore = document.createElement('button'); cancelRestore.type = 'button'; cancelRestore.textContent = 'Annuler la restauration';
          confirmation.append(confirmationText, confirmRestore, cancelRestore);
          cancelRestore.addEventListener('click', () => { confirmation.hidden = true; restoreButton.focus(); });
          let preview = null; let previewRevision = Store.getLocalRevision?.();
          previewButton.addEventListener('click', async () => {
            previewButton.disabled = true;
            try {
              preview = await requireStoreApi('previewRestorePoint')(point.id);
              previewRevision = preview.baseRevision;
              details.textContent = `${preview.counts?.profiles || 0} profil(s), ${preview.counts?.participants || 0} participant(s), ${preview.counts?.rejected || 0} rejet(s) · source ${readableRestoreSource(preview.sourceFormat || point.sourceFormat || 'snapshot-v2')}`;
              restoreButton.disabled = false;
            } catch (error) { details.textContent = contextMessage('Contenu illisible', error, 'cette version ne peut pas être restaurée.'); }
            finally { previewButton.disabled = false; }
          });
          restoreButton.disabled = true;
          restoreButton.addEventListener('click', async () => {
            if (!preview) { details.textContent = 'Affichez le contenu de cette version avant de la restaurer.'; return; }
            confirmation.hidden = false;
            confirmRestore.focus();
          });
          confirmRestore.addEventListener('click', async () => {
            restoreButton.disabled = true;
            confirmRestore.disabled = true;
            try {
              const result = await awaitStore(requireStoreApi('restorePoint')(point.id, { expectedRevision: previewRevision, expectedPointRevision: preview.data?.localRevision }), 'Restauration');
              if (result?.status !== 'restored') throw result?.status === 'stale' ? userError('Les données ont changé depuis l’aperçu : rouvrez l’aperçu puis restaurez.') : new Error('Restauration non appliquée.');
              showToast('Version précédente restaurée', 'success', { label: 'Annuler', onClick: () => Store.undo() }); dialog.close();
            } catch (error) { restoreButton.disabled = false; confirmation.hidden = true; details.setAttribute('role', 'alert'); details.textContent = contextMessage('Restauration impossible', error, 'réessayez, ou chargez une sauvegarde depuis un fichier.'); }
            finally { confirmRestore.disabled = false; }
          });
          actions.append(previewButton, restoreButton); row.append(heading, meta, actions, details, confirmation); list.appendChild(row);
        }
      } catch (error) { status.textContent = contextMessage('Versions précédentes indisponibles', error, 'le stockage local ne les conserve pas sur cet appareil.'); }
    };
    void render();
  });
}

function openRemindersView() {
  const scene = storedScene();
  const combat = Store.getCombat();
  const actor = combat.currentActorId ? combat.participants.get(combat.currentActorId) : null;
  const transition = { id: `round-${combat.round || 0}`, type: 'endTurn', actorId: actor?.id || null, round: combat.round || 0 };
  let reminders = requireStoreApi('getReminders')(transition);
  return openOverlay('Rappels de séance', (mount, dialog) => {
    const render = () => {
      mount.replaceChildren();
      const intro = document.createElement('p'); intro.textContent = reminders.length ? `${pendingReminders(reminders).length} rappel(s) en attente.` : 'Aucun rappel à examiner.'; mount.appendChild(intro);
      reminders.forEach(item => {
        const row = document.createElement('div'); row.className = 'card row';
        const text = document.createElement('span'); text.textContent = readableReminder(item);
        row.appendChild(text);
        if (item.status === 'pending') [REMINDER_DECISIONS.RESOLVE, REMINDER_DECISIONS.IGNORE, REMINDER_DECISIONS.SNOOZE].forEach(decision => {
          const button = document.createElement('button'); button.type = 'button'; button.className = 'ghost small'; button.textContent = decision === 'resolve' ? 'Résoudre' : decision === 'ignore' ? 'Ignorer' : 'Reporter';
          button.addEventListener('click', async () => {
            button.disabled = true;
            try {
              await awaitStore(requireStoreApi('resolveReminder')(item.id, decision), 'Rappel'); reminders = requireStoreApi('getReminders')(transition); render();
            } catch (error) { button.disabled = false; showToast(contextMessage('Rappel non enregistré', error, 'réessayez.'), 'error'); }
          }); row.appendChild(button);
        });
        mount.appendChild(row);
      });
    };
    render();
  });
}

// « À traiter » de Jouer : rappels en attente et événements proposés, rien sinon.
// L'aperçu d'un événement survit aux re-rendus de la vue (clé : id de l'événement).
const sceneEventPreviews = new Map();
const sceneEventAlerts = new Set();
Bus.on('scene:event-proposed', proposal => { sceneEventAlerts.add(proposal.evaluation.occurrenceId); });
const TURN_REMINDER_KINDS = ['endTurn', 'startTurn'];
function renderWorkspaceOverview(content) {
  if (!content) return;
  content.replaceChildren();
  const scene = Store.getActiveScene?.();
  if (!scene) return;
  const combat = Store.getCombat(); const actor = combat.currentActorId ? combat.participants.get(combat.currentActorId) : null;
  const transition = { id: `round-${combat.round || 0}`, type: 'endTurn', actorId: actor?.id || null, round: combat.round || 0 };
  // Pas de rappel de tour tant que personne n'a la main (combat pas commencé).
  const reminders = (Store.getReminders?.(transition) || []).filter(item => item.status === 'pending' && (actor || !TURN_REMINDER_KINDS.includes(item.kind)));
  const smallButton = (label, onClick) => {
    const button = document.createElement('button'); button.type = 'button'; button.className = 'ghost small'; button.textContent = label;
    button.addEventListener('click', async () => { button.disabled = true; try { await onClick(); } catch (error) { button.disabled = false; showToast(userMessage(error, 'Action non enregistrée : réessayez.'), 'error'); } });
    return button;
  };
  reminders.forEach(item => {
    const row = document.createElement('div'); row.className = 'workspace-pending-row';
    const label = document.createElement('span'); label.textContent = `${item.text || 'Rappel'} · ${reminderStatusLabels[item.status] || 'À traiter'}`;
    row.appendChild(label);
    [['resolve', 'Résoudre'], ['ignore', 'Ignorer'], ['snooze', 'Reporter']].forEach(([decision, text]) => row.appendChild(smallButton(text, async () => {
      try { await awaitStore(Store.resolveReminder(item.id, decision), 'Rappel'); } catch (error) { throw userError(contextMessage('Rappel non enregistré', error, 'réessayez.')); }
      renderWorkspaceOverview(content);
    })));
    content.appendChild(row);
  });
  const events = Array.isArray(scene.events) ? scene.events : [];
  events.forEach(event => {
    const proposal = Store.previewSceneEvent?.(event, { manual: true });
    if (proposal?.status !== 'proposed') return;
    const row = document.createElement('div'); row.className = 'workspace-pending-row';
    const alerting = sceneEventAlerts.has(proposal.evaluation.occurrenceId);
    const label = document.createElement('span'); label.textContent = `${alerting ? 'Condition remplie : ' : ''}${readableSceneEvent(event, scene)}`; row.appendChild(label);
    if (alerting) {
      const summary = document.createElement('p'); summary.className = 'muted';
      summary.textContent = `Conséquence proposée : ${sceneEventParts(event, scene).consequenceText}`;
      row.append(summary, smallButton('Appliquer', async () => {
        const current = Store.previewSceneEvent(event);
        const result = await Store.applySceneEvent(event, { baseRevision: current.baseRevision, sceneRevision: current.sceneRevision, confirmed: true });
        if (result?.status !== 'applied') throw userError('Événement non appliqué : actualisez la conséquence.');
        sceneEventAlerts.delete(proposal.evaluation.occurrenceId);
        showToast('Conséquence appliquée', 'success');
        renderWorkspaceOverview(content);
      }), smallButton('Plus tard', async () => { sceneEventAlerts.delete(proposal.evaluation.occurrenceId); renderWorkspaceOverview(content); }));
      content.appendChild(row);
      return;
    }
    const preview = sceneEventPreviews.get(event.id);
    if (!preview) {
      row.appendChild(smallButton('Voir la conséquence', async () => {
        sceneEventPreviews.set(event.id, await Store.previewSceneEvent(event, { manual: true }));
        renderWorkspaceOverview(content);
      }));
    } else {
      const summary = document.createElement('p'); summary.className = 'muted';
      summary.textContent = `Conséquence proposée : ${readableSceneEvent(event, scene).split(' : ').slice(1).join(' : ') || 'appliquer une conséquence'}. Rien n’est appliqué avant confirmation.`;
      row.append(summary, smallButton('Appliquer la conséquence', async () => {
        let result;
        try { result = await awaitStore(Store.applySceneEvent(event, { baseRevision: preview.baseRevision, sceneRevision: preview.sceneRevision, confirmed: true }), 'Événement'); }
        catch (error) { sceneEventPreviews.delete(event.id); renderWorkspaceOverview(content); throw userError(contextMessage('Événement non appliqué', error, 'affichez à nouveau la conséquence.')); }
        sceneEventPreviews.delete(event.id);
        if (result?.status !== 'applied') throw userError('Événement non appliqué : la condition n’est plus remplie.');
        showToast('Conséquence appliquée', 'success');
        renderWorkspaceOverview(content);
      }));
    }
    content.appendChild(row);
  });
}

function openEventsView() {
  const source = sceneFromStore();
  const scene = { ...createScene({ id: source.id, round: Number(source.round) || 0, participants: Store.listParticipants(), events: source.events || [], clocks: source.clocks || [] }), resolvedOccurrences: source.resolvedOccurrences || [] };
  return openOverlay('Événements structurés', (mount, dialog) => {
    const form = document.createElement('form'); form.className = 'card';
    form.innerHTML = `<strong>Créer un événement structuré</strong>
      <label>ID<input name="id" required></label>
      <label>Condition<select name="condition"><option value="manual">Manuelle</option><option value="roundAtLeast">À partir du round</option><option value="hpBelow">PV sous le seuil</option><option value="participantDown">Participant à 0 PV</option><option value="previousResolved">Après un événement résolu</option></select></label>
      <label>Participant / événement<select name="value"></select></label>
      <label>Round<input name="round" type="number" min="0" hidden></label>
      <label>Seuil PV<input name="hp" type="number" min="0" hidden></label>
      <label>Conséquence<select name="consequence"><option value="note">Note à annoncer</option><option value="addState">Ajouter un état</option><option value="reinforcement">Faire entrer un renfort</option><option value="advanceClock">Avancer une jauge</option></select></label>
      <label>Cible de la conséquence<select name="target"></select></label>
      <label>Texte / état / jauge<input name="text" placeholder="Contenu structuré"></label>
      <label>Niveau / quantité<input name="amount" type="number" value="1"></label>
      <label>Durée de l’état<input name="duration" type="number" min="1" placeholder="Vide = permanent"></label>
      <label>Récurrent <input name="recurring" type="checkbox"></label>
      <button type="submit">Enregistrer et prévisualiser</button>`;
    const participantChoices = Store.listParticipants();
    const valueInput = form.elements.value;
    const roundInput = form.elements.round;
    const targetSelect = form.elements.target;
    const conditionSelect = form.elements.condition;
    const hpInput = form.elements.hp;
    const consequenceSelect = form.elements.consequence;
    const textInput = form.elements.text;
    const amountInput = form.elements.amount;
    const durationInput = form.elements.duration;
    const refreshFields = () => {
      hpInput.hidden = conditionSelect.value !== 'hpBelow';
      hpInput.required = conditionSelect.value === 'hpBelow';
      valueInput.required = conditionSelect.value !== 'manual';
      valueInput.hidden = conditionSelect.value === 'roundAtLeast'; roundInput.hidden = conditionSelect.value !== 'roundAtLeast';
      valueInput.required = conditionSelect.value !== 'manual' && conditionSelect.value !== 'roundAtLeast';
      textInput.placeholder = consequenceSelect.value === 'note' ? 'Note à annoncer' : consequenceSelect.value === 'addState' ? 'Nom de l’état' : consequenceSelect.value === 'advanceClock' ? 'Identifiant de jauge' : 'Identifiant du renfort';
      durationInput.hidden = consequenceSelect.value !== 'addState';
      amountInput.hidden = consequenceSelect.value === 'note';
      const previousTarget = targetSelect.value;
      targetSelect.replaceChildren(new Option(consequenceSelect.value === 'advanceClock' ? 'Choisir une jauge…' : 'Choisir une cible…', ''));
      (consequenceSelect.value === 'advanceClock' ? scene.clocks : participantChoices).forEach(item => targetSelect.appendChild(new Option(item.name || item.label || item.id, item.id)));
      targetSelect.value = previousTarget;
    };
    // « Après un événement résolu » liste les événements ; les autres conditions ne listent que des combattants.
    const refreshValueChoices = () => {
      const previous = conditionSelect.value === 'previousResolved';
      valueInput.replaceChildren(new Option(previous ? 'Choisir un événement…' : 'Choisir un participant…', ''));
      if (previous) scene.events.forEach(item => valueInput.appendChild(new Option(`Événement : ${item.id}`, item.id)));
      else participantChoices.forEach(item => valueInput.appendChild(new Option(item.name, item.id)));
    };
    conditionSelect.addEventListener('change', refreshFields); consequenceSelect.addEventListener('change', refreshFields); refreshFields();
    conditionSelect.addEventListener('change', refreshValueChoices); refreshValueChoices();
    const chooser = document.createElement('p'); chooser.className = 'muted'; chooser.textContent = 'Les listes affichent les noms ; les identifiants restent internes.'; form.appendChild(chooser);
    const previewMount = document.createElement('div'); previewMount.className = 'scene-event-preview';
    const eventList = document.createElement('div');
    const showPreview = (eventModel, preview) => {
      previewMount.replaceChildren();
      const box = document.createElement('div'); box.className = 'card';
      box.appendChild(Object.assign(document.createElement('strong'), { textContent: eventModel.id }));
      const { conditionText, consequenceText } = sceneEventParts(eventModel, scene);
      const summary = document.createElement('dl'); summary.className = 'scene-event-summary';
      [['Condition', conditionText], ['Conséquence', consequenceText], ['Statut', sceneStatusLabels[preview.status] || 'À vérifier']].forEach(([term, text]) => summary.append(Object.assign(document.createElement('dt'), { textContent: term }), Object.assign(document.createElement('dd'), { textContent: text })));
      box.appendChild(summary);
      if (preview.status === 'proposed') {
        const apply = document.createElement('button'); apply.type = 'button'; apply.textContent = 'Appliquer la conséquence';
        apply.addEventListener('click', async () => { apply.disabled = true; try { const result = await awaitStore(requireStoreApi('applySceneEvent')(eventModel, { baseRevision: preview.baseRevision, sceneRevision: preview.sceneRevision, confirmed: true }), 'Événement'); if (result?.status !== 'applied') throw new Error(result?.reason || 'Conséquence non appliquée.'); showToast('Conséquence appliquée', 'success'); previewMount.replaceChildren(); refreshScene(); } catch (error) { apply.disabled = false; showToast(contextMessage('Conséquence non appliquée', error, 'enregistrez et prévisualisez à nouveau l’événement.'), 'error'); } }); box.appendChild(apply);
      }
      previewMount.appendChild(box);
    };
    form.addEventListener('submit', async event => {
      event.preventDefault();
      const conditionType = form.elements.condition.value;
      const rawValue = valueInput.value.trim();
      const condition = conditionType === 'manual' ? { type: 'manual' } : conditionType === 'roundAtLeast' ? { type: conditionType, round: Number(roundInput.value) } : conditionType === 'hpBelow' ? { type: conditionType, participantId: rawValue, hp: Number(hpInput.value) } : conditionType === 'previousResolved' ? { type: conditionType, occurrenceId: `${scene.id}:${rawValue}:once` } : { type: conditionType, participantId: rawValue };
      const consequenceType = consequenceSelect.value;
      const consequence = consequenceType === 'note' ? { type: 'note', text: textInput.value.trim() } : consequenceType === 'addState' ? { type: 'addState', participantId: targetSelect.value, name: textInput.value.trim(), level: Number(amountInput.value) || 1, duration: durationInput.value ? Number(durationInput.value) : null } : consequenceType === 'reinforcement' ? { type: 'reinforcement', participantId: targetSelect.value } : { type: 'advanceClock', clockId: targetSelect.value || textInput.value.trim(), amount: Number(amountInput.value) || 1 };
      const payload = { id: form.elements.id.value.trim(), condition, consequence, recurring: form.elements.recurring.checked };
      const submit = form.querySelector('button[type=submit]'); submit.disabled = true;
      try {
        const eventModel = requireStoreApi('createSceneEvent')(payload);
        const saved = typeof Store.saveSceneEvent === 'function'
          ? awaitStore(Store.saveSceneEvent(eventModel), 'Événement')
          : awaitStore(requireStoreApi('executeCommand')('create-scene-event', draft => ({ ...draft, activeScene: { ...draft.activeScene, events: [...(draft.activeScene?.events || []), eventModel] } })), 'Événement');
        await saved;
        renderEventList();
        const preview = await requireStoreApi('previewSceneEvent')(eventModel, { manual: true });
        showPreview(eventModel, preview); showToast('Événement enregistré : vérifiez l’aperçu avant de l’appliquer', 'info');
      } catch (error) { showToast(contextMessage('Événement non enregistré', error, 'vérifiez l’identifiant, la condition et la cible.'), 'error'); } finally { submit.disabled = false; }
    });
    mount.append(form, previewMount);
    const intentionForm = document.createElement('form'); intentionForm.className = 'card';
    intentionForm.innerHTML = '<strong>Ajouter une intention</strong><label>Identifiant<input name="id" required></label><label>Participant<select name="participant"><option value="">Scène</option></select></label><label>Motivation<input name="motivation"></label><label>Objectif<input name="objective"></label><label>Condition de repli<input name="retreat"></label><button type="submit">Enregistrer l’intention</button>';
    const participantSelect = intentionForm.elements.participant; Store.listParticipants().forEach(participant => participantSelect.append(new Option(participant.name, participant.id)));
    intentionForm.addEventListener('submit', async event => {
      event.preventDefault(); const submit = intentionForm.querySelector('button'); submit.disabled = true;
      try { await awaitStore(requireStoreApi('createIntention')({ id: intentionForm.elements.id.value.trim(), participantId: participantSelect.value || null, motivation: intentionForm.elements.motivation.value, objective: intentionForm.elements.objective.value, retreatCondition: intentionForm.elements.retreat.value }), 'Intention'); showToast('Intention enregistrée', 'success'); intentionForm.reset(); }
      catch (error) { submit.disabled = false; showToast(contextMessage('Intention non enregistrée', error, 'vérifiez l’identifiant, puis réessayez.'), 'error'); }
    });
    mount.appendChild(intentionForm);
    const clockForm = document.createElement('form'); clockForm.className = 'card';
    clockForm.innerHTML = '<strong>Jauge manuelle</strong><label>Identifiant<input name="id" required></label><label>Valeur<input name="value" type="number" value="0"></label><label>Maximum<input name="max" type="number" min="1" value="6"></label><button type="submit">Créer la jauge</button>';
    clockForm.addEventListener('submit', async event => {
      event.preventDefault(); const submit = clockForm.querySelector('button'); submit.disabled = true;
      try { await awaitStore(requireStoreApi('executeCommand')('create-scene-clock', draft => ({ ...draft, activeScene: { ...draft.activeScene, clocks: [...(draft.activeScene?.clocks || []), { id: clockForm.elements.id.value.trim(), value: Number(clockForm.elements.value.value) || 0, max: Number(clockForm.elements.max.value) || null }] } })), 'Jauge'); showToast('Jauge créée', 'success'); submit.disabled = false; refreshScene(); }
      catch (error) { submit.disabled = false; showToast(contextMessage('Jauge non créée', error, 'vérifiez l’identifiant et le maximum.'), 'error'); }
    });
    mount.appendChild(clockForm);
    const clockList = document.createElement('div');
    mount.appendChild(clockList);
    const renderClockList = () => {
      clockList.replaceChildren();
      (scene.clocks || []).forEach(clock => {
      const row = document.createElement('div'); row.className = 'card row'; row.append(document.createTextNode(`${clock.id} · ${clock.value}/${clock.max ?? '∞'}`));
      const advance = document.createElement('button'); advance.type = 'button'; advance.className = 'ghost small'; advance.textContent = '+1';
      advance.addEventListener('click', async () => { advance.disabled = true; try { await awaitStore(requireStoreApi('advanceSceneClock')(clock.id, 1), 'Jauge'); showToast(`Jauge ${clock.id} avancée`, 'success'); refreshScene(); } catch (error) { advance.disabled = false; showToast(contextMessage('Jauge non avancée', error, 'réessayez.'), 'error'); } }); row.appendChild(advance); clockList.appendChild(row);
      });
    };
    // Jauges et événements relus dans la séance après chaque modification, sans rouvrir le panneau.
    const refreshScene = () => { scene.clocks = Store.getActiveScene()?.clocks || []; renderClockList(); refreshFields(); renderEventList(); };
    renderClockList();
    mount.appendChild(eventList);
    function renderEventList() {
      const current = Store.getActiveScene();
      scene.events = current?.events || [];
      eventList.replaceChildren();
      if (!scene.events.length) { const empty = document.createElement('p'); empty.textContent = 'Aucun événement structuré dans cette séance.'; eventList.appendChild(empty); return; }
      scene.events.forEach(event => {
      const proposal = Store.previewSceneEvent(event, { manual: event.condition?.type === 'manual' });
      const row = document.createElement('div'); row.className = 'card';
      const label = document.createElement('p'); label.textContent = `${readableSceneEvent(event, current)} · ${sceneStatusLabels[proposal.status] || 'À vérifier'}`; row.appendChild(label);
      const open = document.createElement('button'); open.type = 'button'; open.textContent = 'Ouvrir';
      open.addEventListener('click', () => showPreview(event, Store.previewSceneEvent(event, { manual: true })));
      const edit = document.createElement('button'); edit.type = 'button'; edit.textContent = 'Modifier';
      edit.addEventListener('click', () => {
        form.elements.id.value = event.id;
        conditionSelect.value = event.condition.type;
        consequenceSelect.value = event.consequence.type;
        refreshFields(); refreshValueChoices();
        valueInput.value = event.condition.participantId || (event.condition.occurrenceId || '').replace(`${scene.id}:`, '').replace(/:once$/, '');
        roundInput.value = event.condition.round ?? '';
        hpInput.value = event.condition.hp ?? '';
        targetSelect.value = event.consequence.participantId || event.consequence.clockId || '';
        textInput.value = event.consequence.text || event.consequence.name || event.consequence.clockId || '';
        amountInput.value = event.consequence.level ?? event.consequence.amount ?? 1;
        durationInput.value = event.consequence.duration ?? '';
        form.elements.recurring.checked = event.recurring;
        form.scrollIntoView({ block: 'start' });
        form.elements.id.focus();
      });
      const remove = document.createElement('button'); remove.type = 'button'; remove.textContent = 'Supprimer';
      const confirm = document.createElement('button'); confirm.type = 'button'; confirm.textContent = 'Confirmer la suppression'; confirm.hidden = true;
      remove.addEventListener('click', () => { confirm.hidden = false; });
      confirm.addEventListener('click', async () => { try { await awaitStore(Store.deleteSceneEvent(event.id), 'Suppression'); renderEventList(); } catch (error) { showToast(userMessage(error, 'Suppression impossible.'), 'error'); } });
      row.append(open, edit, remove, confirm);
      eventList.appendChild(row);
      });
    }
    renderEventList();
  });
}

// Branché plus bas par la liaison carte (L5) : rend vrai si le pion du participant est posé.
let mapLinkPlacement = null;
const workspaceView = DOM.panels.workspace && qs('#workspace-root') ? initWorkspaceView({
  Store, Combat, Bus, mount: qs('#workspace-root'), showNavigation: false,
  actions: {
    ...encounterListActions,
    renderInitiative: renderInitiativeBoard,
    initiativeOpen: () => initiativeBoard.open,
    endInitiative: endInitiativeBoard,
    showToast,
    isPlacedOnMap: participant => mapLinkPlacement?.(participant) === true,
    // La bibliothèque de bestiaire vit sous la vue de travail et ne se montre que dans l'espace Bibliothèque.
    spaceShown: space => { qs('#bestiary-library').hidden = space !== 'library'; },
    createProfile: openCreateProfileView,
    duplicateProfile: id => awaitStore(Store.duplicateProfile(id), 'Duplication'),
    removeProfile: id => awaitStore(Store.removeProfile(id), 'Suppression'),
    editProfile: id => {
      const profile = Store.getProfile(id);
      if (!profile) throw new Error('Profil introuvable.');
      openOverlay(`Modifier ${profile.name}`, (mount, dialog) => {
        const form = DOM.reserve.form; if (!form) throw new Error('Éditeur de profil indisponible.');
        const placeholder = document.createComment('form-add-placeholder'); form.replaceWith(placeholder); reserveUI.loadProfileIntoForm?.(profile); form.classList.add('card'); mount.appendChild(form);
        const editorToken = uid(); form.dataset.editorToken = editorToken;
        const linked = Store.listParticipants().filter(participant => participant.profileId === id);
        const preview = document.createElement('p'); preview.className = 'muted';
        const updatePreview = () => {
          const optedIn = Boolean(form.querySelector('[name=propagate]')?.checked);
          preview.textContent = linked.length
            ? (optedIn
              ? `${linked.length} exemplaire(s) seront mis à jour pour la fiche, le PV max et les actions ; PV actuels, états et cibles restent inchangés.`
              : `${linked.length} exemplaire(s) en cours. Cochez l’option de mise à jour pour proposer leur actualisation.`)
            : 'Aucun exemplaire en cours.';
        };
        form.prepend(preview); form.querySelector('[name=propagate]')?.addEventListener('change', updatePreview); updatePreview();
        profileSavedHandler = { token: editorToken, fn: () => dialog.close() };
        const restore = () => { preview.remove(); form.querySelector('[name=propagate]')?.removeEventListener('change', updatePreview); if (profileSavedHandler?.token === editorToken) profileSavedHandler = null; delete form.dataset.editorToken; if (placeholder.parentNode) placeholder.replaceWith(form); form.classList.remove('card'); reserveUI.resetForm?.(); };
        dialog.addEventListener('close', restore, { once: true });
      });
    },
    removeParticipant: async (id, { confirm = false } = {}) => {
      try {
        // CA10 : même question qu'à la fin du combat si ce participant a un suivi ouvert ; `confirm` : retrait en cours de rencontre, confirmé dans l'outil (lot C).
        if (!await (confirm ? confirmParticipantRemoval(Store, id) : removeParticipantWithChoice(Store, id))) return;
        showToast('Combattant retiré du combat', 'success', { label: 'Annuler', onClick: () => Store.undo() });
      } catch (error) {
        showToast(contextMessage('Combattant non retiré', error, 'réessayez.'), 'error');
        throw error;
      }
    },
    editParticipant: id => {
      const participant = Store.getCombat().participants.get(id);
      if (!participant) return;
      openOverlay(`Modifier ${participant.name}`, (mount, dialog) => {
        const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
        const form = document.createElement('form'); form.className = 'card';
        form.dataset.participantEditor = id;
        form.innerHTML = `
          <div class="grid-2">
            <label>Nom<input name="name" required></label>
            <label>PV actuels<input name="hp" type="number"></label>
            <label>Initiative<input name="initiative" type="number" step="1"></label>
            <label>Zone
              <select name="zone"><option value="active">Actif</option><option value="bench">En attente</option></select>
            </label>
            <label>Camp
              <select name="camp">${Object.entries(CAMP_LABELS).map(([value, label]) => `<option value="${value}">${label}</option>`).join('')}</select>
            </label>
          </div>
          <section class="participant-state-edit card"><h3>Combat monté</h3><label><input name="mounted" type="checkbox"> Le personnage est monté</label><label>Monture active<select name="mountId"><option value="">Choisir une monture…</option>${[...Store.getCombat().participants.values()].filter(row => row.id !== id && row.zone === 'active').map(row => `<option value="${escapeHtml(row.id)}">${escapeHtml(row.name || row.id)}</option>`).join('')}</select></label><p class="muted">Le lien cavalier-monture est conservé entre les Actions. Une fiche ancienne sans cette donnée est considérée démontée.</p></section>
          <section class="participant-state-edit card participant-weapon-options"><h3>Armes avec choix durable</h3><p class="muted">Les mains de l’épée bâtarde suivent l’instance d’arme et sont modifiables ici.</p><div class="participant-weapon-options-list"></div></section>
          <section class="participant-state-edit card">
            <div class="row"><h3>États — arbitrage du MJ</h3><p class="muted">Cette correction manuelle remplace les états. Pour une acquisition ou une récupération selon les règles, utilisez les commandes de Jouer.</p><button type="button" class="ghost small" data-add-state>Ajouter un état</button></div>
            <div class="participant-state-list"></div>
          </section>
          <section class="participant-action-edit card"><div class="row"><h3>Actions préparées</h3><button type="button" class="ghost small" data-add-action>Ajouter une action</button></div><div class="participant-action-list"></div></section>
          <div class="row participant-order-actions">
            <button type="button" class="ghost small" data-order="up">Monter</button>
            <button type="button" class="ghost small" data-order="down">Descendre</button>
            <button type="button" class="ghost small" data-order="initiative">Trier par initiative</button>
          </div>
          <div class="row"><button type="button" class="danger ghost" data-remove-participant>Retirer du combat</button><span class="spacer"></span><button type="submit">Enregistrer</button></div>`;
        form.elements.name.value = participant.name; form.elements.hp.value = participant.hp;
        form.elements.initiative.value = Number(participant.initiative) || 0;
        form.elements.initiative.readOnly = Boolean(participant.extensions?.ficheId);
        form.elements.zone.value = participant.zone === 'active' ? 'active' : 'bench';
        form.elements.camp.value = participantCamp(participant);
        const originalV5 = participant.extensions?.v5 || {};
        form.elements.mounted.checked = originalV5.mounted === true;
        form.elements.mountId.value = originalV5.mountId || '';
        form.elements.mountId.disabled = !form.elements.mounted.checked;
        form.elements.mounted.addEventListener('change', () => { form.elements.mountId.disabled = !form.elements.mounted.checked; });
        const weaponHandsById = { ...(originalV5.weaponHandsByEquipmentId || {}) };
        const weaponOptionsMount = form.querySelector('.participant-weapon-options-list');
        const handChoices = (participant.equipment || []).filter(item => item.kind === 'weapon' && /épée bâtarde|bastard sword/i.test(item.name || ''));
        if (!handChoices.length) form.querySelector('.participant-weapon-options').hidden = true;
        for (const item of handChoices) {
          const label = document.createElement('label');
          const checkbox = document.createElement('input'); checkbox.type = 'checkbox'; checkbox.dataset.weaponHandsId = item.id;
          checkbox.checked = weaponHandsById[item.id] === 2 || weaponHandsById[item.id] !== 1 && /\(\s*2\s*M\s*\)/i.test(item.name);
          checkbox.setAttribute('aria-label', `${item.name} · utilisée à deux mains`);
          label.append(checkbox, document.createTextNode(`${item.name} · utilisée à deux mains`)); weaponOptionsMount.append(label);
        }
        // Fenêtre non modale : seuls les champs modifiés ici sont envoyés, pour ne pas
        // écraser les PV ou les états changés entre-temps par la fiche ou le tour suivant.
        const fields = ['name', 'hp', 'initiative', 'zone', 'camp'];
        const baseline = Object.fromEntries(fields.map(field => [field, form.elements[field].value]));
        const fieldChanged = field => form.elements[field].value !== baseline[field];
        const baselineMounted = form.elements.mounted.checked;
        const baselineMountId = form.elements.mountId.value;
        const baselineWeaponHands = Object.fromEntries([...form.querySelectorAll('[data-weapon-hands-id]')].map(checkbox => [checkbox.dataset.weaponHandsId, String(checkbox.checked)]));
        const weaponHandsChanged = () => [...form.querySelectorAll('[data-weapon-hands-id]')].some(checkbox => String(checkbox.checked) !== baselineWeaponHands[checkbox.dataset.weaponHandsId]);
        let actionsTouched = false;

        const alertError = message => {
          form.querySelector('[role="alert"]')?.remove();
          const alert = document.createElement('p'); alert.setAttribute('role', 'alert'); alert.textContent = message; form.prepend(alert);
        };
        const setBusy = busy => form.querySelectorAll('button').forEach(button => { button.disabled = busy || button.dataset.sourceReadonly === 'true'; });

        const stateValues = normalizeEffects(participant.states || []).map(state => ({ ...state }));
        baseline.states = JSON.stringify(normalizeEffects(stateValues));
        const statesChanged = () => JSON.stringify(normalizeEffects(stateValues)) !== baseline.states;
        const stateMount = form.querySelector('.participant-state-list');
        const stateNames = ['Blessé', 'À Terre', 'Sonné', 'Inconscient', 'Aveuglé', 'Assourdi', 'Exténué', 'Hémorragique', 'Surpris', 'Enchevêtré', 'Enflammé', 'Brisé', 'Empoisonné', 'Souillé'];
        const renderStates = () => {
          stateMount.replaceChildren();
          stateValues.forEach((state, index) => {
            const row = document.createElement('div'); row.className = 'row state-edit-row';
            const name = document.createElement('input'); name.className = 'state-name'; name.value = state.name || ''; name.placeholder = 'État'; name.setAttribute('list', 'participant-state-names');
            const level = document.createElement('input'); level.className = 'state-level'; level.type = 'number'; level.min = '1'; level.value = state.level || 1; level.title = 'Niveau'; level.style.width = '5rem';
            const duration = document.createElement('input'); duration.className = 'state-duration'; duration.type = 'number'; duration.min = '1'; duration.value = state.duration ?? ''; duration.placeholder = '∞'; duration.title = 'Tours restants (vide = permanent)'; duration.style.width = '6rem';
            const remove = document.createElement('button'); remove.type = 'button'; remove.className = 'danger ghost small'; remove.textContent = 'Supprimer';
            const sync = () => { stateValues[index] = normalizeState({ ...stateValues[index], name: name.value, level: level.value, duration: duration.value }, index); };
            name.addEventListener('change', sync); level.addEventListener('change', sync); duration.addEventListener('change', sync);
            remove.addEventListener('click', () => { stateValues.splice(index, 1); renderStates(); });
            row.append(name, level, duration, remove); stateMount.appendChild(row);
          });
          let datalist = form.querySelector('#participant-state-names');
          if (!datalist) { datalist = document.createElement('datalist'); datalist.id = 'participant-state-names'; stateNames.forEach(value => datalist.appendChild(new Option(value))); form.appendChild(datalist); }
        };
        renderStates();
        form.querySelector('[data-add-state]').addEventListener('click', () => { stateValues.push(normalizeState({ name: 'Sonné', level: 1, duration: null, source: { kind: 'manual' } }, stateValues.length)); renderStates(); stateMount.querySelector('.state-edit-row:last-child .state-name')?.focus(); });

        const actionMount = form.querySelector('.participant-action-list');
        const actionValues = (participant.actions || []).map(action => ({ ...action }));
        const renderActions = () => {
          actionMount.replaceChildren();
          if (!actionValues.length) { const empty = document.createElement('p'); empty.className = 'muted'; empty.textContent = 'Aucune action préparée. Ajoutez une action improvisée ou préparée.'; actionMount.appendChild(empty); }
          actionValues.forEach((action, index) => {
            const container = document.createElement('div'); container.className = 'card';
            const remove = document.createElement('button'); remove.type = 'button'; remove.className = 'danger ghost small'; remove.textContent = 'Retirer cette action'; remove.addEventListener('click', () => { actionsTouched = true; actionValues.splice(index, 1); renderActions(); });
            const header = document.createElement('div'); header.className = 'row'; header.append(document.createElement('strong'), remove); header.firstChild.textContent = action.note || `Action ${index + 1}`;
            container.appendChild(header);
            const sourceObject = Boolean(action.extensions?.fiche?.equipmentId);
            const sourceSkill = Boolean(action.extensions?.ficheSkill);
            const editor = createActionEditor({ container, action, caracs: participant.caracs, onChange: next => {
              actionsTouched = true;
              actionValues[index] = sourceObject ? preserveEditedV5Modifier(action, next) : sourceSkill ? { ...next, id: action.id, base: action.base } : { ...next, id: action.id };
              header.firstChild.textContent = actionValues[index].note || `Action ${index + 1}`;
            } });
            if (sourceObject) {
              remove.disabled = true; remove.dataset.sourceReadonly = 'true'; remove.title = 'Action provenant de la fiche ; actualisez les PJ pour la retirer.';
              for (const field of editor.element.querySelectorAll('input,select,button')) if (!field.classList.contains('action-mod')) { field.disabled = true; field.dataset.sourceReadonly = 'true'; }
            } else if (sourceSkill) editor.element.querySelector('.action-base').readOnly = true;
            actionMount.appendChild(container);
          });
        };
        renderActions();
        form.querySelector('[data-add-action]').addEventListener('click', () => { actionsTouched = true; actionValues.push({ id: uid(), type: '', base: '', mod: 0, note: 'Action improvisée', damage: 0, qualities: [] }); renderActions(); actionMount.lastElementChild?.querySelector('.action-note')?.focus(); });

        const reorder = async direction => {
          try {
            const order = (Store.getEffectiveOrder?.() || Store.getCombat().order || []).filter(Boolean);
            const index = order.indexOf(id); if (index < 0) throw userError('Faites entrer ce combattant en jeu avant de changer sa place.');
            const beforeId = direction === 'up' ? order[index - 1] || null : direction === 'down' ? (order[index + 2] || null) : null;
            await awaitStore(direction === 'initiative' ? Store.rebuildOrder() : Store.moveInOrder(id, beforeId), 'Ordre');
          } catch (error) { alertError(contextMessage('Ordre non modifié', error, 'réessayez.')); }
        };
        form.querySelectorAll('[data-order]').forEach(button => button.addEventListener('click', () => reorder(button.dataset.order)));
        form.querySelector('[data-remove-participant]').addEventListener('click', async () => {
          setBusy(true); try { if (await removeParticipantWithChoice(Store, id)) form.closest('dialog')?.close(); else setBusy(false); } catch (error) { setBusy(false); alertError(contextMessage('Combattant non retiré', error, 'réessayez.')); }
        });
        form.addEventListener('submit', async event => {
          event.preventDefault(); const save = form.querySelector('button[type="submit"]'); setBusy(true);
          try {
            const zone = form.elements.zone.value === 'active' ? 'active' : 'bench';
            const patch = {};
            if (fieldChanged('name')) patch.name = form.elements.name.value.trim() || participant.name;
            if (fieldChanged('hp')) patch.hp = Number(form.elements.hp.value) || 0;
            if (!participant.extensions?.ficheId && fieldChanged('initiative')) patch.initiative = Number(form.elements.initiative.value) || 0;
            if (fieldChanged('camp')) patch.camp = form.elements.camp.value;
            const participantLive = Store.getCombat().participants.get(id) || participant;
            const mountedChanged = form.elements.mounted.checked !== baselineMounted;
            const mountIdChanged = form.elements.mountId.value !== baselineMountId;
            const handsChanged = weaponHandsChanged();
            if (handsChanged) {
              const liveExtensions = participantLive.extensions || {}, liveV5 = liveExtensions.v5 || {}, nextV5 = { ...liveV5 };
              const nextHands = { ...(liveV5.weaponHandsByEquipmentId || {}) };
              for (const checkbox of form.querySelectorAll('[data-weapon-hands-id]')) {
                if (String(checkbox.checked) === baselineWeaponHands[checkbox.dataset.weaponHandsId]) continue;
                nextHands[checkbox.dataset.weaponHandsId] = checkbox.checked ? 2 : 1;
              }
              nextV5.weaponHandsByEquipmentId = nextHands;
              patch.extensions = { ...liveExtensions, v5: nextV5 };
            }
            // Neutre choisi par le MJ sur un PJ : marqué explicite, sinon un PJ au camp par défaut reste `pj` (C24).
            if (fieldChanged('camp')) patch.extensions = { ...(patch.extensions || participantLive.extensions || {}), campExplicit: form.elements.camp.value === 'neutre' };
            if ((mountedChanged || mountIdChanged) && form.elements.mounted.checked && (!form.elements.mountId.value || zone !== 'active')) throw userError('Choisissez une monture active et gardez le cavalier actif.');
            if (statesChanged()) patch.states = normalizeEffects(stateValues);
            if (actionsTouched) {
              const liveActions = Store.getCombat().participants.get(id)?.actions || [];
              // An open editor must also retain source changes applied while it was open.
              patch.actions = actionValues.flatMap(action => {
                const live = liveActions.find(item => item.id === action.id);
                if (live?.extensions?.fiche?.equipmentId) return [preserveEditedV5Modifier(live, action)];
                if (action.extensions?.fiche?.equipmentId) return [];
                return [live?.extensions?.ficheSkill ? preserveEditedV5Modifier({ ...action, base: live.base, extensions: { ...action.extensions, ...live.extensions } }, action) : action];
              });
              for (const live of liveActions) if (live.extensions?.fiche?.equipmentId && !patch.actions.some(action => action.id === live.id)) patch.actions.push(live);
            }
            if (Object.keys(patch).length) await awaitStore(Store.updateParticipant(id, patch, { expectedLocalRevision: Store.getLocalRevision() }), 'Participant');
            if (fieldChanged('zone') && zone === 'active' && Store.getCombat().participants.get(id)?.zone !== 'active') await moveParticipantWithInitiative(id, zone);
            if (mountedChanged || mountIdChanged) await awaitStore(Store.setMountedState(id, { mounted: form.elements.mounted.checked, mountId: form.elements.mountId.value || null, baseRevision: Store.getLocalRevision() }), 'Combat monté');
            if (fieldChanged('zone') && zone === 'bench' && Store.getCombat().participants.get(id)?.zone !== 'bench') await moveParticipantWithInitiative(id, zone);
            form.closest('dialog')?.close();
          } catch (error) { setBusy(false); alertError(contextMessage('Combattant non enregistré', error, 'vérifiez les champs, puis réessayez.')); }
        });
        // PV et états non touchés ici suivent la partie ; un champ en cours d'édition n'est jamais écrasé.
        const refreshLive = () => {
          const live = Store.getCombat().participants.get(id);
          if (!live) return;
          const hpInput = form.elements.hp;
          if (!fieldChanged('hp') && document.activeElement !== hpInput) {
            hpInput.value = live.hp; baseline.hp = hpInput.value;
          }
          if (!statesChanged() && !stateMount.contains(document.activeElement)) {
            const fresh = normalizeEffects(live.states || []).map(state => ({ ...state }));
            stateValues.splice(0, stateValues.length, ...fresh);
            baseline.states = JSON.stringify(normalizeEffects(stateValues));
            renderStates();
          }
        };
        ['combat', 'combat:update'].forEach(event => Bus.on(event, refreshLive));
        dialog.addEventListener('close', () => ['combat', 'combat:update'].forEach(event => Bus.off(event, refreshLive)), { once: true });
        mount.appendChild(form);
      });
    },
    enterParticipant: id => moveParticipantWithInitiative(id, 'active'),
    getFortune: id => Store.getFortune(id),
    editFortune: id => editFortuneFor(id),
    getFate: id => Store.getFate(id),
    editFate: id => editFateFor(id),
    setMomentum: (id, value) => awaitStore(Store.executeCommand('set-momentum', draft => ({ ...draft, combat: { ...draft.combat, participants: (draft.combat?.participants || []).map(participant => participant.id === id ? withMomentum(participant, value) : participant) } })), 'Élan'),
    acquireStates: (id, states, extra = {}) => resolveV5EffectOperation((inputs, baseRevision) => Store.acquireConditions(id, states, { ...(inputs[id] || {}), ...(extra.magical === true ? { magical: true } : {}), baseRevision, authorId: Store.getCombat().currentActorId || id, targetId: id, round: Store.getCombat().round }), { title: 'Ajouter un État V5' }),
    recoverState: async (id, state) => {
      const participant = Store.getCombat().participants.get(id); if (!participant) return { status: 'cancelled' };
      const method = await chooseV5RecoveryMethod({ participantName: participant.name, condition: state, getFortune: () => Store.getFortune(id), editFortune: () => editFortuneFor(id) }); if (!method) return { status: 'cancelled' };
      return resolveV5EffectOperation((inputs, baseRevision) => Store.recoverCondition(id, state.id || state.key || state.name, { method, ...(method === 'medical-attention' ? { medicalAttention: true } : method === 'surgery' ? { surgery: true } : {}), ...recoveryOptionsFor(inputs[id]), baseRevision }), { title: `Récupérer ${state.name}` });
    },
    setStates: (id, states) => awaitStore(Store.updateParticipant(id, { states: normalizeEffects(states) }), 'États'),
    addProfileToCombat: async (id, { withoutMount = false } = {}) => {
      try {
        await awaitStore(Store.addProfilesToCombat([id], { withoutMount }), 'Ajout au combat');
        showToast(`${Store.getProfile(id)?.name || 'Profil'} ajouté en attente`, 'success');
      } catch (error) { showToast(contextMessage('Profil non ajouté au combat', error, 'réessayez.'), 'error'); }
    },
    addProfileToActiveCombat: async (id, { withoutMount = false } = {}) => {
      try {
        const profileName=Store.getProfile(id)?.name||'Profil';
        if(Store.isCombatInitiativeInitialized?.()){
          const staging=requireStoreApi('previewCombatParticipantAddition')(id,{withoutMount});
          const initialized=await openCombatInitiativeDialog({staging,title:`Initiative · Ajout actif de ${profileName}`});
          if(initialized?.status==='cancelled')return false;
          if(initialized?.status!=='applied')throw new Error(initialized?.error||initialized?.reason||'Ajout actif non enregistré.');
          showToast(`${profileName} ajouté actif avec Initiative`, 'success');
          return true;
        }
        await awaitStore(Store.addProfilesToCombat([id],{zone:'active',withoutMount}),'Ajout actif au combat');
        showToast(`${profileName} ajouté actif`, 'success');
        return true;
      } catch (error) { showToast(contextMessage('Profil non ajouté actif', error, 'réessayez.'), 'error'); return false; }
    },
    applyResolution: async preview => {
      const result = await awaitStore(requireStoreApi('applyResolution')(preview), 'Résolution');
      const target = preview.input?.target;
      // Perte de PV réelle : dégâts de l'arme + Blessures du critique cochées.
      const critical = preview.critical?.application;
      const criticalApplied = Boolean(critical?.extraWounds || critical?.states?.length);
      const manual = preview.weapon?.status === 'manual';
      if (result?.status === 'applied') showToast(preview.damage && target ? `${previewHpLoss(preview)} dégâts appliqués à ${target.name}`
        : target && criticalApplied ? `Critique appliqué à ${target.name}${manual ? ' — dégâts de l’arme à arbitrer' : ''}`
          : manual ? 'Résultat enregistré — dégâts à arbitrer' : 'Résultat enregistré', 'success');
      else if (result?.status === 'duplicate') showToast('Résultat déjà appliqué', 'info');
      else if (result?.status !== 'stale') throw new Error(result?.reason || 'Résolution non appliquée.');
      return result;
    },
    declareCombatAction: async input => {
      const preview = Store.previewV5CombatAction(input);
      if (!preview?.ready) throw new Error(preview?.unresolved?.join(' ') || preview?.needsInput?.join(' ') || 'Action de combat indisponible.');
      const result = await awaitStore(Store.applyV5CombatAction(preview), input.kind === 'aim' ? 'Visée' : 'Action défensive');
      if (result?.status !== 'applied') throw new Error(result?.error || result?.reason || 'Action de combat non enregistrée.');
      showToast(input.kind === 'aim' ? 'Visée enregistrée pour la cible choisie.' : 'Action défensive enregistrée.', 'success');
      return result;
    },
    declareCombatMovement: async actorId => {
      const result = await awaitStore(Store.declareV5CombatMovement({ actorId }), 'Déplacement déclaré');
      if (result?.status !== 'applied') throw new Error(result?.error || result?.reason || 'Déplacement non enregistré.');
      showToast('Déplacement déclaré : la Visée est annulée et le prochain tir reçoit −1 DR.', 'success');
      return result;
    },
    renderRules: content => { renderReferenceTables('', content, { getEnvelope:()=>JSON.parse(Store.getFullJSON()) }); },
    renderOverview: renderWorkspaceOverview,
    renderLog: content => { renderLog(Store, content, { contextual: true }); },
    adjustHp: ({ participantId, delta, source }) => {
      if (Number(delta) > 0 && typeof Store.healWounds === 'function') return resolveV5EffectOperation((inputs, baseRevision) => Store.healWounds(participantId, Number(delta), { ...(inputs[participantId] || {}), ...(source ? { source } : {}), baseRevision }), { title: 'Récupérer des Blessures' });
      if (typeof Store.executeCommand === 'function') {
        return awaitStore(Store.executeCommand('adjust-hp', draft => {
          const participants = (draft.combat?.participants || []).map(participant => participant.id === participantId
            ? momentumAfterChange(participant, { ...participant, hp: Math.max(0, (Number(participant.hp) || 0) + Number(delta || 0)) })
            : participant);
          const changed = participants.find(participant => participant.id === participantId);
          return { ...draft, combat: { ...draft.combat, participants }, log: [{ ts: Date.now(), kind: 'damage', actorId: participantId, text: `${changed?.name || 'Participant'} : PV ajustés` }, ...(draft.log || [])].slice(0, 300) };
        }), 'PV');
      }
      const participant = Store.getCombat().participants.get(participantId);
      return participant ? awaitStore(Store.updateParticipant(participantId, { hp: participant.hp + delta }), 'PV') : Promise.resolve(false);
    }
  }
}) : null;

combatBanner = initCombatBanner({ Store, mount: qs('#combat-banner'), onAdvance: advanceTurn, onGoToPlay: () => goToSpace('play') });
combatBanner.render(activeSpace());
initAppMenu();
renderAppMenu();

const safeOpen = operation => { try { operation(); } catch (error) { showToast(userMessage(error, 'Cette fenêtre n’a pas pu s’ouvrir : rechargez la page.'), 'error'); } };
on(qs('#workspace-reminders'), 'click', () => safeOpen(openRemindersView));
on(qs('#workspace-events'), 'click', () => safeOpen(openEventsView));
on(qs('#workspace-campaign-time'), 'click', () => {
  openCampaignTimeDialog({ Store, returnFocus: qs('#workspace-campaign-time') }).catch(error => showToast(userMessage(error, 'Le temps de campagne est indisponible.'), 'error'));
});
on(qs('#workspace-import-text'), 'click', () => safeOpen(openTextImportView));
on(qs('#workspace-fiche-sync'), 'click', () => { openFicheSyncView().catch(error => showToast(contextMessage('Fiches indisponibles', error, 'vérifiez votre connexion, puis réessayez.'), 'error')); });
on(qs('#workspace-fiche-writeback'), 'click', () => { openFicheWritebackView().catch(error => showToast(contextMessage('Fiches indisponibles', error, 'vérifiez votre connexion, puis réessayez.'), 'error')); });
on(qs('#workspace-restart-combat'), 'click', () => { restartCombat(); });
on(qs('#workspace-save'), 'click', () => DOM.combat.btnSaveFile?.click());
on(qs('#workspace-load'), 'click', () => DOM.combat.btnLoadFile?.click());
on(qs('#workspace-restores'), 'click', () => safeOpen(openRestoresView));

// Boutons de combat globaux
on(DOM.combat.btnImport, 'click', () => {
  const fi = qs('#import-filter'); if (fi) fi.value = '';
  importModalUI.renderImportModal();
  DOM.importModal.dialog.showModal();
});
on(qs('#import-filter'), 'input', () => importModalUI.renderImportModal());
on(DOM.importModal.confirm, 'click', async (e) => {
  e.preventDefault();
  const ids = importModalUI.getSelectedIds?.() || [];
  DOM.importModal.confirm.disabled = true;
  try { await awaitStore(Store.importFromReserve(ids), 'Import'); importModalUI.clearSelection?.(); DOM.importModal.dialog.close(); showToast(ids.length > 1 ? `${ids.length} profils importés en combat` : `${ids.length} profil importé en combat`, 'success'); }
  catch (error) { showToast(contextMessage('Import impossible', error, 'réessayez.'), 'error'); }
  finally { DOM.importModal.confirm.disabled = false; }
});
on(DOM.combat.btnExport, 'click', async () => {
  if (await confirmInTool({ title: 'Appliquer les PV aux profils correspondants ?', text: 'Les PV actuels du combat sont reportés sur les profils de la Réserve et sur les fiches liées.', confirmLabel: 'Appliquer' })) {
    try { const result = await awaitStore(Store.exportToReserve(), 'Export'); showToast(result?.warnings?.length ? result.warnings.join(' ') : 'Profils de la réserve mis à jour', result?.warnings?.length ? 'warning' : 'success'); }
    catch (error) { showToast(contextMessage('Export impossible', error, 'réessayez.'), 'error'); }
  }
});
function sauvegarderFichier() {
  const json = Store.getFullJSON({ includeHistory: false });
  const blob = new Blob([json], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `wfrp-save-${new Date().toISOString().split('T')[0]}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast('Téléchargement demandé. Vérifiez le fichier de sauvegarde.', 'info');
}
on(DOM.combat.btnSaveFile, 'click', sauvegarderFichier);
on(DOM.combat.btnLoadFile, 'click', () => { if (DOM.combat.fileInput) DOM.combat.fileInput.click(); });
on(DOM.combat.fileInput, 'change', (e) => {
  const file = e.target.files[0]; if (!file) return;
  const reader = new FileReader();
  reader.onload = async (ev) => {
    try {
      const preview = Store.previewImport(ev.target.result);
      const { profiles, participants, rejected, repaired, replacedProfiles, replacedParticipants } = preview.counts;
      const incomingEncounters = Array.isArray(preview.data?.encounters) ? preview.data.encounters.length : 0;
      // Pas de boîte native (décision du MJ du 06/11, voir plus bas) : l'aperçu s'affiche en toast, le filet est « Annuler » après le chargement.
      const summary = `Import de ${profiles} profil(s), ${participants} participant(s) et ${incomingEncounters} rencontre(s) : ` +
        `la partie actuelle (horloge de campagne, suivis et rencontres) est entièrement remplacée (${replacedProfiles + replacedParticipants} élément(s) remplacé(s), ${repaired} réparé(s), ${rejected} rejeté(s)).`;
      showToast(summary, 'info');
      await awaitStore(Store.loadFromJSON(ev.target.result), 'Chargement');
      showToast('📂 Sauvegarde chargée avec succès', 'success', { label: 'Annuler', onClick: () => Store.undo() });
    } catch (err) {
      showToast(contextMessage('Sauvegarde non chargée', err, 'Ce fichier n’est pas une sauvegarde de l’outil MJ.'), 'error');
    }
  };
  reader.readAsText(file);
  e.target.value = '';
});
on(DOM.combat.btnStart, 'click', startCombatFromButton);
on(DOM.combat.btnNextTurn, 'click', advanceTurn);
on(DOM.combat.btnReset, 'click', () => { DOM.combat.results.replaceChildren(); });
// Un seul gestionnaire pour l'ancien bouton masqué et pour la barre d'outils de séance.
// Décision du MJ (06/11) : pas de boîte native (le navigateur intégré de l'app la refuse sans l'afficher) ; le filet est le toast « Annuler ».
// CAMP-10 : PV, États et Blessures Critiques des personnages suivis sont reportés ; la fenêtre « Garder ou archiver »
// ne s'ouvre que si un PNJ, une créature ou un PJ sans fiche a un suivi ouvert (CA8, CA9). Un seul ↶ annule tout (CA11).
const endCombat = async () => {
  const candidates = typeof Store.previewEncounterEnd === 'function' ? Store.previewEncounterEnd() : [];
  let keepIds = [];
  if (candidates.length) {
    const choice = await openEncounterEndDialog({ candidates });
    if (!choice) return;
    keepIds = choice.keepIds;
  }
  try { await (typeof Store.endEncounter === 'function' ? Store.endEncounter({ keepIds }) : Store.resetCombat()); }
  catch (error) { showToast(contextMessage('Combat non terminé', error, 'réessayez.'), 'error'); return; }
  DOM.combat.results?.replaceChildren();
  const kept = keepIds.length ? ` ; ${keepIds.length} personnage(s) gardé(s) pour le suivi` : '';
  showToast(`Combat terminé : tous les combattants retirés, round remis à zéro${kept}`, 'warning', { label: 'Annuler', onClick: () => Store.undo() });
};
if (DOM.combat.btnEndCombat) on(DOM.combat.btnEndCombat, 'click', endCombat);
on(qs('#workspace-end-combat'), 'click', endCombat);
on(DOM.combat.btnD100, 'click', () => {
  const roll = d100();
  Store.log({ kind: 'roll', text: `🎲 Jet de d100 simple → ${roll}`, detail: { Jet: roll } });
  showToast(`🎲 d100 = ${roll}`, 'info');
});

// Liaison RPG Map Display (docs/CONTRAT_LIAISON_MAP_DISPLAY.md) : onglet gm.html du même navigateur, même origine.
demarrerLiaisonCarte = () => {
  demarrerLiaisonCarte = null;
  if (typeof BroadcastChannel !== 'function') return;
  const showMapLinkStatus = status => {
    if (!renderMapLinkIndicator(qs('#map-link-indicator'), status)) return;
    if (status === 'disconnected') showToast('🗺️ Carte déconnectée', 'info');
  };
  const mapLink = createMapLink({
    channel: new BroadcastChannel(MAP_LINK_CHANNEL),
    // Scène, plus les PJ persistants hors scène : leur pion reste lié en exploration (contrat §3).
    getParticipants: () => { const scene = Store.listParticipants(); return [...scene, ...offScenePjParticipants(Store.listPersistentCharacters(), scene, id => Store.getProfile(id))]; },
    // Tour de jeu (§10, révision du 21/11/2026) : la carte cerne le pion du participant actif, sur l'écran MJ seulement.
    getActiveId: () => Store.getCombat()?.currentActorId ?? null,
    // Ordre du tour et round (§10, révision du 06/12/2026) : l'ordre affiché au MJ pour le round courant
    // (`Store.getEffectiveOrder()`, celui de la frise du bandeau — pas le champ brut `combat.order`, qui diffère en mode
    // manuel), sans recalculer aucune règle d'initiative. `null` sans ordre : la carte n'affiche alors aucune frise.
    getTurnOrder: () => {
      const combat = Store.getCombat();
      if (!combat) return null;
      const order = Store.getEffectiveOrder?.() || combat.order || [];
      if (!Array.isArray(order) || !order.length) return null;
      return { ids: order, round: Number.isInteger(combat.round) && combat.round >= 1 ? combat.round : null };
    },
    // Auras (§10.2) : auras en cours des participants de la scène (`extensions.aurasCarte`), au round courant.
    getAuras: () => payloadsDesAuras(Store.listParticipants(), Store.getCombat()?.round),
    // Image importée, sinon choisie dans la bibliothèque, sinon automatique du bestiaire (docs/specs/images-pions), y compris pour
    // une monture (profil `monture-<id>`) et un participant ajouté depuis le bestiaire sans profil. Un PJ n'envoie rien (map-link-state).
    imageUrlOf: participant => participantTokenImageUrl(participant, id => Store.getProfile(id)),
    // Forme bestiale (S6) : image de la bête dans la variante du vent du sort, PJ compris ; `null` hors forme rend l'image d'avant.
    formImageUrlOf: participant => formImageOf(participant),
    colorOf: participant => Store.getProfile(participant.profileId)?.tokenColor ?? null,
    maxHpOf: participant => mapMaxHpOf(participant, Store.getProfile(participant.profileId)),
    onStatus: showMapLinkStatus,
    // Course (L6) : proposition au MJ, rien n'est décompté sans son clic ; la question reste dans la case « À décider »
    // (E2b, décision 21), une seule par Tour, retirée au changement de Tour (E10, CA30).
    onRan: ref => mapTurn.onRan(ref),
    // Mouvement du tour annulé sur la carte (contrat §10, version 2 ; E10, CA31) : Action de la Course et déplacement rendus.
    onTurnReset: ref => mapTurn.onTurnReset(ref)
  });
  const mapTurn = createMapTurnFlow({ store: Store, showToast });
  Bus.on('combat', mapTurn.onCombatChange);
  Bus.on('combat:update', mapTurn.onCombatChange);
  // Retours de la carte (L5) : « À poser (N) », suggestions d'engagement, distance préremplie, pastille « posé ».
  const mapLinkFeedback = mountMapLinkFeedback({ mapLink, store: Store, showToast, pendingNode: qs('#map-link-pending') });
  setMapDistanceProvider(mapLinkFeedback.distanceBetween);
  // G10 (R14) : la carte envoie `map.adjacency` à chaque fin de déplacement ; la résolution de tir ouverte redemande sa distance.
  mapLink.on('adjacency', () => refreshMapDistance());
  mapLinkPlacement = participant => mapLink.isPlaced(participant);
  mapLink.on('placement', () => workspaceView?.render());
  // Issue d'une attaque (contrat §9.3) : émise par le Store avant `combat`, donc le trait part avant le `token.state` du coup.
  Bus.on('resolution:applied', mapLink.onResolutionApplied);
  Bus.on('command:applied', mapLink.onCommandApplied);
  Bus.on('command:undone', mapLink.onCommandUndone);
  Bus.on('reserve', mapLink.refresh);
  Bus.on('combat', mapLink.refresh);
  Bus.on('combat:update', mapLink.refresh);
  // Fenêtre « Auras » (contrat §10.2) : le bouton suit la scène ; l'aura se range sur le participant (`extensions.aurasCarte`) par
  // `Store.updateParticipant`, donc annulable, sauvegardée et synchronisée comme toute modification de participant.
  const aurasCarte = creerAurasCarte({
    jeu: 'warhammer',
    apres: qs('#map-link-pending'),
    getParticipants: () => Store.listParticipants(),
    getRound: () => Store.getCombat()?.round,
    nomDe: participant => participant.name,
    enregistrer: async (id, liste) => {
      const live = Store.listParticipants().find(participant => participant.id === id);
      if (!live) return { ok: false, erreur: 'Ce participant n’est plus dans la scène.' };
      try {
        await awaitStore(Store.updateParticipant(id, { extensions: { ...(live.extensions || {}), aurasCarte: liste } }), 'Aura');
        return { ok: true };
      } catch (error) { return { ok: false, erreur: error?.message || 'L’aura n’a pas pu être enregistrée.' }; }
    }
  });
  ['reserve', 'combat', 'combat:update'].forEach(event => Bus.on(event, aurasCarte.actualiser));
  // Remonte (contrat §8.2) : la carte vérifie l'adjacence avant la bascule ; refus → message du cartouche ou du formulaire.
  Store.setMountGate(mapLink.requestMount);
  // Point d'impact d'un sort de zone (contrat §10.1, version 3 ; passe G, G4) : demande, attente et annulation exposées au
  // panneau du sort ; la connexion se relit à chaque rendu (`placement` redessine l'écran quand elle change).
  import('./ui/resolution-panel/magic.js').then(({ setMapImpactProvider }) => setMapImpactProvider({
    connected: () => mapLink.status() === 'connected',
    pending: () => mapLink.impactPending(),
    query: request => mapLink.queryImpact(request),
    cancel: queryId => mapLink.cancelImpact(queryId)
  }));
  setInterval(mapLink.tick, MAP_LINK_PING_MS);
};
if (porteConnexion.estOuvert()) demarrerLiaisonCarte();

// Abonnements Bus
Bus.on('reserve', reserveUI.renderReserve);
Bus.on('combat', combatViewUI.renderCombat);
Bus.on('combat', renderAppMenu);
['combat', 'combat:update', 'reserve'].forEach(event => Bus.on(event, () => combatBanner?.render(activeSpace())));
Bus.on('combat:update', ({ id, patch }) => {
  if (!cardUI.updateCardUI(id, patch)) {
    combatViewUI.renderCombat();
  }
});
Bus.on('log', () => renderLog(Store));
Bus.on('reserve', refreshHistoryButtons);
Bus.on('combat', refreshHistoryButtons);
Bus.on('log', refreshHistoryButtons);
Bus.on('sync:conflict', () => {
  const resolve = (operation, message) => Promise.resolve(operation())
    .then(() => {
      reserveUI.renderReserve();
      combatViewUI.renderCombat();
      renderLog(Store);
      showToast(message, 'success');
    })
    .catch(error => showToast(contextMessage('Conflit non résolu', error, 'exportez les deux versions, puis réessayez.'), 'error'));

  const exportBoth = () => {
    let json;
    try { json = Store.exportSyncConflict?.() || Store.getFullJSON(); }
    catch (error) { showToast(contextMessage('Export impossible', error, 'réessayez.'), 'error'); return; }
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `wfrp-conflit-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
    showToast('Versions locale et distante exportées', 'info');
  };

  const preview = () => {
    let json;
    try { json = Store.exportSyncConflict?.() || Store.getFullJSON(); }
    catch (error) { showToast(contextMessage('Aperçu impossible', error, 'réessayez.'), 'error'); return; }
    let previewData;
    try { previewData = JSON.parse(json); } catch { previewData = { export: json }; }
    const modal = document.createElement('div');
    modal.className = 'card';
    modal.style.cssText = 'position:fixed; inset:8vh 8vw; z-index:10000; display:flex; flex-direction:column; gap:10px; padding:16px; background:#201b19; border:1px solid #a98752; box-shadow:0 8px 30px #000;';
    const heading = document.createElement('strong');
    heading.textContent = 'Aperçu du conflit (local et distant)';
    modal.appendChild(heading);
    const pre = document.createElement('pre');
    pre.style.cssText = 'overflow:auto; flex:1; white-space:pre-wrap; font-size:.8em;';
    pre.textContent = JSON.stringify(previewData, null, 2);
    modal.appendChild(pre);
    const row = document.createElement('div');
    row.style.cssText = 'display:flex; gap:8px; justify-content:flex-end;';
    const download = document.createElement('button');
    download.type = 'button'; download.className = 'ghost'; download.textContent = 'Télécharger les deux';
    download.addEventListener('click', exportBoth);
    const close = document.createElement('button');
    close.type = 'button'; close.className = 'ghost'; close.textContent = 'Fermer';
    close.addEventListener('click', () => modal.remove());
    row.append(download, close); modal.appendChild(row); document.body.appendChild(modal);
  };

  showToast('Conflit distant : choisissez une version avant de reprendre l’envoi.', 'warning', {
    actions: [
      { label: 'Garder local', onClick: () => resolve(() => Store.resolveSyncLocal(), 'Version locale conservée et renvoyée') },
      { label: 'Prendre distant', onClick: () => resolve(() => Store.resolveSyncRemote(), 'Version distante appliquée') },
      { label: 'Aperçu / exporter', keepOpen: true, onClick: preview },
      { label: 'Sauvegarder les deux', keepOpen: true, onClick: exportBoth }
    ]
  }, 0);
});
// Données de l'ancien mode invité à côté d'un compte déjà rempli : jamais effacées ni importées d'office ; proposées une
// fois en fichier (rechargeable par « Charger un fichier »). L'empreinte retient ce qui a déjà été exporté sur ce poste.
const CLE_EXPORT_INVITE = 'wfrp-export-invite-fait';
Bus.on('sync:guest-export-available', ({ snapshot } = {}) => {
  if (!snapshot) return;
  const json = JSON.stringify(snapshot);
  const empreinte = `${json.length}:${snapshot.reserve?.length ?? 0}:${snapshot.combat?.participants?.length ?? 0}:${snapshot.log?.length ?? 0}`;
  const stockage = safeLocalStorage();
  if (stockage?.getItem(CLE_EXPORT_INVITE) === empreinte) return;
  showToast('Des données de l’ancien mode invité restent sur ce poste (non importées, non effacées).', 'info', {
    label: 'Exporter dans un fichier',
    onClick: () => {
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `wfrp-ancien-mode-invite-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      stockage?.setItem(CLE_EXPORT_INVITE, empreinte);
      showToast('💾 Données de l’ancien mode invité exportées', 'success');
    }
  }, 0);
});
Bus.on('sync:guest-import-available', ({ snapshot, contextId, kind } = {}) => {
  const source = kind === 'legacy' ? 'Ancienne sauvegarde distante' : 'Données de l’ancien mode invité';
  showToast(`${source} disponible pour ${contextId || 'ce compte'} (non importée automatiquement).`, 'info', {
    label: 'Importer explicitement',
    onClick: () => Promise.resolve(Store.importGuestSnapshot(snapshot))
      .then(result => { if (result?.ok === false) throw result.error || new Error('Import impossible.'); return result; })
      .then(() => showToast(`${source} importée dans le compte`, 'success'))
      .catch(error => showToast(contextMessage('Import impossible', error, 'réessayez.'), 'error'))
  }, 0);
});

// Rendu initial
reserveUI.renderReserve();
combatViewUI.renderCombat();
renderReferenceTables('', null, { getEnvelope:()=>JSON.parse(Store.getFullJSON()) });
renderLog(Store);
startRemoteAdapter();
