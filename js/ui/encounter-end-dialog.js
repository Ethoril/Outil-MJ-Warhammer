// Fenêtre « Garder ou archiver » (CAMP-10, CA8 à CA10) : à la fin du combat ou au retrait d'un participant, le MJ
// choisit les participants à suivi ouvert qui deviennent des personnages suivis ; les autres suivis sont archivés.
// Fenêtre de l'outil, jamais une boîte native du navigateur.
// Refonte E2b (décisions 16 et 17, CA7, CA10) : la question figure aussi dans la case « À décider » tant que la fenêtre est
// ouverte ; le retrait d'un participant s'ouvre sans bloquer le reste de l'écran (non modal), seule la confirmation de
// « Terminer le combat » reste modale.
import { publishDecision, withdrawDecision } from './combat-decisions.js';
import { refusalError } from './messages.js';

const el = (tag, text = null, className = '') => {
  const node = document.createElement(tag);
  if (text != null) node.textContent = text;
  if (className) node.className = className;
  return node;
};

/**
 * `candidates` : résultat de `Store.previewEncounterEnd()`. Rend `{ keepIds }`, ou `null` si le MJ annule.
 * `removal` : libellés du retrait d'un seul participant.
 */
export function openEncounterEndDialog({ candidates = [], removal = false } = {}) {
  return new Promise(resolve => {
    const opener = document.activeElement;
    const dialog = el('dialog', null, 'tool-sheet encounter-end-dialog');
    Object.assign(dialog.style, { inset: '0', margin: 'auto', transform: 'none', width: 'min(560px, calc(100vw - 32px))', maxWidth: 'calc(100vw - 32px)', maxHeight: 'calc(100dvh - 32px)', overflow: 'auto', display: 'block' });
    const form = el('form');
    form.append(el('h2', removal ? 'Retirer ce combattant : garder son suivi ?' : 'Terminer le combat : garder ou archiver'),
      el('p', 'Ces participants ont un suivi ouvert (blessure, maladie ou séquelle). Cochez ceux à garder : chacun devient un personnage suivi, soignable depuis Campagne. Les suivis des autres sont archivés.', 'workspace-muted'));
    const list = el('div', null, 'encounter-end-list');
    const boxes = candidates.map(candidate => {
      const label = el('label', null, 'encounter-end-choice');
      const box = el('input'); box.type = 'checkbox'; box.name = 'keep'; box.value = candidate.participantId;
      const suffix = `${candidate.count} suivi${candidate.count > 1 ? 's' : ''} ouvert${candidate.count > 1 ? 's' : ''}${candidate.dead ? ' · mort' : ''}${candidate.conflict ? ' · fiche déjà portée par deux personnages suivis' : ''}`;
      label.append(box, document.createTextNode(` Garder « ${candidate.label || candidate.name} » (${suffix})`));
      list.append(label);
      return box;
    });
    // Refonte E4b (CA20) : séquelles, convalescence et calendrier ont quitté l'écran de combat ; la fin du combat y mène.
    let campaignBox = null;
    if (!removal) {
      const campaign = el('label', null, 'encounter-end-campaign');
      campaignBox = el('input'); campaignBox.type = 'checkbox'; campaignBox.name = 'open-campaign';
      campaign.append(campaignBox, document.createTextNode(' Ouvrir ensuite l’espace Campagne : séquelles, convalescence et calendrier'));
    }
    const controls = el('div', null, 'row');
    const confirm = el('button', removal ? 'Retirer du combat' : 'Terminer le combat'); confirm.type = 'submit';
    const cancel = el('button', 'Annuler', 'ghost'); cancel.type = 'button';
    controls.append(confirm, cancel);
    form.append(list, controls);
    if (campaignBox) controls.before(campaignBox.parentElement);
    dialog.append(form);
    document.body.append(dialog);
    let outcome = null;
    form.addEventListener('submit', event => {
      event.preventDefault();
      outcome = { keepIds: boxes.filter(box => box.checked).map(box => box.value), openCampaign: campaignBox?.checked === true };
      dialog.close();
      // L'espace Campagne s'ouvre une fois le combat terminé (le tour d'après), par son onglet habituel.
      if (outcome.openCampaign) setTimeout(() => document.getElementById('tab-campaign')?.click(), 0);
    });
    cancel.addEventListener('click', () => dialog.close());
    const decisionId = removal ? `retrait:${candidates.map(row => row.participantId).join('+')}` : 'fin-combat';
    publishDecision({ id: decisionId, kind: removal ? 'retrait' : 'fin-combat', participantId: removal ? candidates[0]?.participantId ?? null : null,
      titre: removal ? 'Retrait : garder ou archiver le suivi ?' : 'Terminer le combat : garder ou archiver les suivis ?',
      options: [{ key: 'confirm', label: removal ? 'Retirer du combat' : 'Terminer le combat' }, { key: 'cancel', label: 'Annuler' }],
      onChoose: key => (key === 'confirm' ? form.requestSubmit() : dialog.close()) });
    dialog.addEventListener('close', () => { withdrawDecision(decisionId); dialog.remove(); if (opener?.isConnected) opener.focus(); resolve(outcome); }, { once: true });
    if (removal) dialog.show(); else dialog.showModal();
    (boxes[0] || confirm).focus();
  });
}

/** Retrait d'un participant avec la même règle que la fin du combat (CA10). Rend `false` si le MJ annule ; un refus du
 *  Store (`false` ou `{ ok: false }`) lève une erreur portant sa raison, que l'appelant montre en gardant la feuille ouverte. */
export async function removeParticipantWithChoice(Store, id) {
  const candidates = typeof Store.previewEncounterEnd === 'function' ? Store.previewEncounterEnd({ participantIds: [id] }) : [];
  let keep = false;
  if (candidates.length) {
    const choice = await openEncounterEndDialog({ candidates, removal: true });
    if (!choice) return false;
    keep = choice.keepIds.includes(id);
  }
  const result = await Store.removeParticipant(id, { keep });
  if (result === false || result?.ok === false) throw refusalError(result, 'Retrait');
  return true;
}

/** Confirmation de l'outil (CA39) : rend `true` si le MJ confirme. */
export function confirmInTool({ title, text, confirmLabel = 'Confirmer' } = {}) {
  return new Promise(resolve => {
    const opener = document.activeElement;
    const dialog = el('dialog', null, 'tool-sheet encounter-end-dialog');
    Object.assign(dialog.style, { inset: '0', margin: 'auto', transform: 'none', width: 'min(480px, calc(100vw - 32px))', maxWidth: 'calc(100vw - 32px)', display: 'block' });
    const controls = el('div', null, 'row');
    const confirm = el('button', confirmLabel, 'danger'); confirm.type = 'button';
    const cancel = el('button', 'Annuler', 'ghost'); cancel.type = 'button';
    controls.append(confirm, cancel);
    dialog.append(el('h2', title), el('p', text), controls);
    document.body.append(dialog);
    let outcome = false;
    confirm.addEventListener('click', () => { outcome = true; dialog.close(); });
    cancel.addEventListener('click', () => dialog.close());
    dialog.addEventListener('close', () => { dialog.remove(); if (opener?.isConnected) opener.focus(); resolve(outcome); }, { once: true });
    dialog.showModal();
    cancel.focus();
  });
}

/**
 * Retrait d'un participant en cours de rencontre (lot C du 21/11/2026) : une confirmation dans l'outil, jamais une boîte native.
 * La fenêtre reprend la question des suivis ouverts (CA10) et, pour un cavalier dont la monture est en jeu, propose de la
 * retirer avec lui (cochée par défaut). Rend `false` si le MJ annule ; un refus du Store lève une erreur portant sa raison.
 */
export async function confirmParticipantRemoval(Store, id) {
  const people = Store.listParticipants?.() || [];
  const participant = people.find(row => row.id === id);
  if (!participant) return false;
  const v5 = participant.extensions?.v5 || {};
  const mountId = v5.mounted === true ? v5.mountId : v5.ownMountId;
  const mount = mountId && mountId !== id ? people.find(row => row.id === mountId) : null;
  const ids = [id, ...(mount ? [mount.id] : [])];
  const candidates = typeof Store.previewEncounterEnd === 'function' ? Store.previewEncounterEnd({ participantIds: ids }) : [];
  const outcome = await new Promise(resolve => {
    const opener = document.activeElement;
    const dialog = el('dialog', null, 'tool-sheet encounter-end-dialog participant-removal-dialog');
    Object.assign(dialog.style, { inset: '0', margin: 'auto', transform: 'none', width: 'min(520px, calc(100vw - 32px))', maxWidth: 'calc(100vw - 32px)', height: 'fit-content', maxHeight: 'calc(100dvh - 32px)', overflow: 'auto', display: 'block', padding: '16px 20px' });
    const choice = () => { const label = el('label', null, 'encounter-end-choice'); Object.assign(label.style, { display: 'flex', flexDirection: 'row', gap: '8px', alignItems: 'baseline', margin: '8px 0' }); return label; };
    const checkbox = () => { const box = el('input'); box.type = 'checkbox'; Object.assign(box.style, { width: 'auto', flex: 'none', margin: '0' }); return box; };
    const form = el('form');
    const pj = participant.kind === 'PJ' && participant.persistentCharacterId;
    form.append(el('h2', `Retirer ${participant.name} de la rencontre ?`),
      el('p', `Il quitte l’ordre d’initiative, les mêlées et les empoignades ; ce qui le visait perd sa cible. ${pj ? 'Son pion de PJ reste sur la carte, lié.' : 'Son pion quitte la carte.'} Annulable.`, 'workspace-muted'));
    let mountBox = null;
    if (mount) {
      const label = choice();
      mountBox = checkbox(); mountBox.name = 'withMount'; mountBox.checked = true;
      label.append(mountBox, document.createTextNode(` Retirer aussi sa monture « ${mount.name} » (sinon elle reste, sans cavalier)`));
      form.append(label);
    }
    const boxes = candidates.map(candidate => {
      const label = choice();
      const box = checkbox(); box.name = 'keep'; box.value = candidate.participantId;
      label.append(box, document.createTextNode(` Garder le suivi de « ${candidate.label || candidate.name} » (${candidate.count} suivi${candidate.count > 1 ? 's' : ''} ouvert${candidate.count > 1 ? 's' : ''}, sinon archivé)`));
      form.append(label);
      return box;
    });
    const controls = el('div', null, 'row');
    const confirm = el('button', 'Retirer de la rencontre', 'danger'); confirm.type = 'submit';
    const cancel = el('button', 'Annuler', 'ghost'); cancel.type = 'button';
    controls.append(confirm, cancel);
    form.append(controls);
    dialog.append(form);
    document.body.append(dialog);
    let result = null;
    form.addEventListener('submit', event => {
      event.preventDefault();
      result = { withMount: Boolean(mountBox?.checked), keepIds: boxes.filter(box => box.checked).map(box => box.value) };
      dialog.close();
    });
    cancel.addEventListener('click', () => dialog.close());
    const decisionId = `retrait:${id}`;
    publishDecision({ id: decisionId, kind: 'retrait', participantId: id, titre: `Retirer ${participant.name} de la rencontre ?${mount ? ` (monture : ${mount.name})` : ''}`,
      options: [{ key: 'confirm', label: 'Retirer de la rencontre' }, { key: 'cancel', label: 'Annuler' }],
      onChoose: key => (key === 'confirm' ? form.requestSubmit() : dialog.close()) });
    dialog.addEventListener('close', () => { withdrawDecision(decisionId); dialog.remove(); if (opener?.isConnected) opener.focus(); resolve(result); }, { once: true });
    dialog.show();
    cancel.focus();
  });
  if (!outcome) return false;
  // Refus du Store (`false` en lecture seule, `{ ok: false }` d'une commande refusée) : erreur portant sa raison, que
  // l'appelant (menu ⋯, initiative) montre en « Combattant non retiré » au lieu d'un faux succès.
  const removed = await Store.removeParticipant(id, outcome);
  if (removed === false || removed?.ok === false) throw refusalError(removed, 'Retrait');
  return true;
}
