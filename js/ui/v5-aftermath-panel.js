import { texteAvecTermes } from './glossaire-infobulles.js';
import { aftermathDate, aftermathSkills } from '../core/v5-aftermath.js';
import { requiredSequelaFacts, sequelaAsksPrimary } from '../core/v5-sequelae.js';
import { uid } from '../core/models.js';
import { renderTestQuestions, renderObstinateChoice } from './test-questions.js';

const node = (tag, text = '', className = '') => {
  const element = document.createElement(tag);
  if (text) element.textContent = text;
  if (className) element.className = className;
  return element;
};
const opId = () => `aftermath-${uid()}`;
const EXTERNAL = '__exterieur__';
const REASONS = {
  'campaign-time-requires-input': 'Le temps de campagne demande une saisie (Tests quotidiens, Colère…) : avancez-le depuis le menu ⋯ › Temps de campagne.',
  'incident-source-required': 'Choisissez un critique à suivre ou une cause de Blessures perdues.',
  'critical-occurrence-not-found': 'Cette occurrence critique n’existe plus sur la fiche.',
  'no-wounds-lost': 'Ce personnage n’a perdu aucune Blessure.',
  'incident-for-source-already-exists': 'Cette occurrence a déjà un suivi.',
  'unknown-subject': 'Personnage introuvable.',
  'subject-unavailable': 'Suivi en consultation seule : son personnage n’est ni en rencontre ni suivi hors rencontre.',
  'healer-required': 'Choisissez le soigneur.',
  'external-healer-facts-required': 'Soigneur extérieur : saisissez son nom, son score et son Bonus d’Intelligence.',
  'skill-missing': 'La fiche du soigneur n’a pas la compétence requise.',
  'skill-choice-required': 'Plusieurs compétences conviennent : choisissez-en une.',
  'healer-skill-required': 'Le soigneur doit porter une compétence valable sur sa fiche.',
  'invalid-test-facts': 'Saisissez un d100 entre 1 et 100 (et un d10 en cas de maladresse).',
  'medical-supplies-required': 'Fournitures médicales requises.',
  'treatment-already-used-for-incident': 'Un seul Test de Guérison par incident.',
  'wrong-skill-for-subject': 'Guérison pour une personne, Soins aux animaux pour un animal.',
  'combat-heal-cannot-be-easier-than-challenging': 'En combat, la difficulté ne peut pas être plus facile que +0.',
  'fumble-d10-required': 'Maladresse : saisissez le 1d10 de Blessures.',
  'surgery-talent-required': 'Le soigneur doit posséder le Talent Chirurgie.',
  'surgery-not-required': 'Aucune chirurgie n’est requise.',
  'surgery-not-completed': 'La chirurgie requise n’est pas faite.',
  'infection-still-active': 'Une infection est toujours active.',
  'critical-states-remaining': 'Des États du critique sont encore sur la fiche.',
  'temporary-effects-not-confirmed': 'Confirmez que les malus temporaires sont terminés.',
  'sequelae-follow-up-not-opened': 'Ouvrez d’abord le suivi des séquelles de ce critique (lésions, pertes, effets durables).',
  'sequelae-follow-up-open': 'Une séquelle de ce critique n’est pas terminée : voir « Séquelles des critiques ».',
  'nothing-to-follow': 'Ce critique ne laisse aucune séquelle à suivre.',
  'sequelae-already-open': 'Le suivi des séquelles de ce critique est déjà ouvert.',
  'toughness-bonus-required': 'Le Bonus d’Endurance du patient est introuvable sur sa fiche.',
  'facts-already-set': 'Les faits de cette séquelle sont déjà saisis.',
  'part-already-lost': 'Cette partie du corps est déjà perdue de ce côté.',
  'fracture-not-healing': 'Cette fracture n’est plus en cours de guérison.',
  'immobilization-window-passed': 'La semaine de 8 jours pour immobiliser la fracture est passée.',
  'rebind-window-passed': 'Le délai d’un jour pour rattacher la fracture est passé.',
  'already-bound': 'La fracture est déjà immobilisée.',
  'not-bound': 'La fracture n’est pas immobilisée.',
  'fracture-still-healing': 'La fracture n’a pas encore atteint son jour de guérison.',
  'fracture-already-resolved': 'La guérison de cette fracture est déjà constatée.',
  'heal-does-not-shorten-major-tear': 'Une déchirure majeure ne raccourcit pas avec la Guérison (p.177).',
  'muscle-heal-already-used': 'Le bénéfice de la Guérison ne se gagne qu’une fois.',
  'tear-not-healing': 'Cette déchirure n’est plus en cours de guérison.',
  'deadline-not-reached': 'L’échéance de chirurgie n’est pas dépassée.',
  'decision-required': 'Une décision explicite du MJ est requise.',
  'sequela-already-resolved': 'Cette séquelle est déjà réglée.',
  'unknown-sequela': 'Séquelle introuvable.',
  'invalid-facts': 'Faits invalides : vérifiez le côté, le nombre ou le 1d10.',
  'endurance-score-missing-for-test': 'Le patient n’a ni Résistance ni caractéristique E.',
  'daily-tests-required': 'Il manque un jet de Résistance : saisissez le d100 demandé.',
  'unexpected-daily-test': 'Un jet saisi ne correspond à aucun Test quotidien attendu.',
  'invalid-or-duplicate-daily-test': 'Jet quotidien invalide ou en double.',
  'endurance-score-missing': 'Le patient n’a ni Résistance ni caractéristique E.',
  'heal-advance-required': 'Soigner un malade exige au moins un Avancement en Guérison.',
  'care-already-recorded-today': 'Les soins du jour sont déjà enregistrés.',
  'revision-conflict': 'Le registre a changé : refaites l’aperçu.',
  'surgery-talent-choice-required': 'Talent Chirurgie : choisissez les DR ou le chiffre des unités.',
  'wound-heal-not-used-yet': 'Le soin de Blessures de cet incident n’a pas encore été utilisé.',
  'duplicate-submission': 'Même soigneur et même d100 déjà enregistrés : enregistrement double refusé.',
  'familiar-healing': 'Un homoncule ne guérit que par guérison naturelle ou par magie.',
  'amputation-decision-pending': 'Décidez d’abord du choc d’amputation de ce critique.',
  'subject-still-present': 'Le patient est toujours suivi : clôturez plutôt le suivi.',
  'condition-input-required': 'Un État ou une séquelle du testeur exige une précision : répondez à la question ci-dessous, puis relancez l’opération.'
};
const receiptText = receipt => {
  if (!receipt) return '';
  const head = receipt.status === 'applied' ? 'Enregistré' : 'Refus';
  const DONE = {
    'fully-healed': 'personnage soigné entièrement', 'sequelae-opened': 'suivi des séquelles ouvert', 'sequela-facts-set': 'faits enregistrés', 'fracture-bound': 'fracture immobilisée', 'immobilization-failed': 'immobilisation ratée',
    'binding-removed': 'bandage retiré', 'fracture-healed': 'fracture guérie', 'fracture-healed-bound': 'fracture guérie sans Test (restée attachée)', 'fracture-badly-healed': 'fracture mal soignée : séquelle permanente',
    'tear-shortened': 'déchirure raccourcie', 'tear-heal-failed': 'soin sans effet', 'limb-reset-confirmed': 'membre remis en place', 'post-encounter-passed': 'Test réussi', 'post-encounter-failed': 'Test raté : la perte suit le choc d’amputation',
    'foot-lost-confirmed': 'perte du pied confirmée', 'foot-loss-waived': 'perte du pied écartée', 'hand-relearned': 'pénalité réduite', 'scars-agreed': 'cicatrices accordées', 'scars-declined': 'cicatrices refusées', 'characteristic-loss-recorded': 'perte de caractéristique enregistrée',
    'disease-archived': 'maladie archivée', 'sequela-archived': 'séquelle archivée', 'incident-archived': 'suivi archivé'
  };
  const why = REASONS[receipt.reason] || DONE[receipt.reason] || (String(receipt.reason || '').startsWith('facts-missing:') ? `fait manquant (${receipt.reason.split(':')[1]})` : receipt.reason) || 'opération traitée';
  const test = receipt.roll != null ? ` · d100 ${receipt.roll} contre ${receipt.score} : ${receipt.success ? 'réussite' : 'échec'}${receipt.fumble ? ' (maladresse)' : ''}, ${receipt.sl} DR` : '';
  const wounds = (receipt.healed ? ` · ${receipt.healed} Blessure(s) rendue(s)` : '') + (receipt.bleedingRemoved ? ` · ${receipt.bleedingRemoved} Hémorragique(s) retiré(s)` : '') + (receipt.amountChoice ? ` · Chirurgie : ${receipt.amountChoice === 'units' ? 'chiffre des unités' : 'DR'}` : '');
  // CA5 : chaque modificateur ajouté au score de fiche (États, talents, sorts, prières, difficulté).
  const detailOf = row => (row?.detail?.length ? ` (${row.detail.join(' ; ')})` : '');
  const testDetail = receipt.roll != null ? detailOf(receipt) : (receipt.processedDailyChecks || []).map(row => ` · jour ${row.day} : d100 ${row.roll} contre ${row.score}, ${row.sl} DR${detailOf(row)}`).join('');
  const hurt = receipt.fumbleDamage ? ` · ${receipt.fumbleDamage} Blessure(s) perdue(s)` : '';
  const span = receipt.fromDay != null ? ` · jour ${receipt.fromDay} → ${receipt.toDay}` : '';
  const missing = receipt.missingDailyChecks?.length ? ` · à saisir : ${receipt.missingDailyChecks.map(row => `jour ${row.day}`).join(', ')}` : '';
  const healer = receipt.healerExternal ? ` · soigneur : ${receipt.healerName} (extérieur)` : '';
  return `${head} · ${why}${healer}${test}${testDetail}${wounds}${hurt}${span}${missing}`;
};

export function createV5AftermathPanel({ Store, refresh = () => {} } = {}) {
  if (!Store) throw new TypeError('Store requis pour le suivi des séquelles');
  // État d'interface conservé d'un rendu à l'autre : saisies, sections ouvertes, aperçu du saut, dernier reçu.
  const ui = { values: {}, open: new Set(), preview: null, lastReceipt: null, conditionContext: {}, conditionContexts: {}, conditionFor: null, participants: [] };
  // `cles` : liste exacte des clés à effacer (quand le préfixe ne correspond pas aux noms des champs, ex. volet d'un personnage).
  const clearValues = (prefix, cles = null) => { for (const key of Object.keys(ui.values)) if (cles ? cles.includes(key) : key.startsWith(prefix)) delete ui.values[key]; };
  const run = async (prefix, action, cles = null) => {
    // CA8 : les réponses aux questions d'États ne valent que pour l'opération qui les a demandées, jamais pour une autre.
    // Obstiné reste choisi d'une opération à l'autre (choix du MJ avant le jet), jusqu'à l'enregistrement.
    if (ui.conditionFor !== prefix) { ui.conditionContext = ui.conditionContext.obstinateTesterIds ? { obstinateTesterIds: ui.conditionContext.obstinateTesterIds } : {}; ui.conditionContexts = {}; }
    try {
      const result = await action();
      ui.lastReceipt = result?.receipt || { status: 'refused', reason: result?.reason || 'Commande refusée.' };
      ui.conditionFor = ui.lastReceipt.needsInput?.length || Object.keys(ui.conditionContext).length || Object.keys(ui.conditionContexts).length ? prefix : null;
      if (result?.receipt?.status === 'applied') { clearValues(prefix, cles); ui.preview = null; ui.conditionContext = {}; ui.conditionContexts = {}; }
    } catch (cause) {
      ui.lastReceipt = { status: 'refused', reason: cause?.message || 'Commande impossible.' };
    }
    refresh();
  };
  const remember = (input, key) => {
    const stored = ui.values[key];
    if (stored !== undefined) { if (input.type === 'checkbox') input.checked = stored; else input.value = stored; }
    input.addEventListener(input.type === 'checkbox' || input.tagName === 'SELECT' ? 'change' : 'input', () => {
      const val = input.type === 'checkbox' ? input.checked : input.value;
      ui.values[key] = val;
      // Synchronisation immédiate des champs jumeaux (même name) dans l'arbre pour éviter toute divergence
      const scope = input.closest('.campaign-workspace') || document;
      const peers = scope.querySelectorAll(`[name="${input.name}"]`);
      peers.forEach(peer => {
        if (peer !== input) {
          if (peer.type === 'checkbox') peer.checked = input.checked;
          else peer.value = input.value;
        }
      });
    });
    return input;
  };
  const control = (labelText, key, { type = 'number', value = '', min = null, max = null } = {}) => {
    const label = node('label', labelText, 'workspace-aftermath-field');
    const input = document.createElement('input'); input.name = key; input.type = type;
    if (type === 'number') { input.step = '1'; input.inputMode = 'numeric'; if (min !== null) input.min = min; if (max !== null) input.max = max; }
    if (value !== '') input.value = value;
    remember(input, key); label.appendChild(input); return { label, input };
  };
  const checkbox = (labelText, key, checked = false) => {
    const label = node('label', '', 'workspace-aftermath-checkbox');
    const input = document.createElement('input'); input.type = 'checkbox'; input.name = key; input.checked = checked;
    remember(input, key); label.append(input, document.createTextNode(` ${labelText}`)); return { label, input };
  };
  const select = (labelText, key, options) => {
    const label = node('label', labelText, 'workspace-aftermath-field');
    const input = document.createElement('select'); input.name = key;
    for (const [value, text] of options) { const option = node('option', text); option.value = value; input.appendChild(option); }
    remember(input, key); label.appendChild(input); return { label, input };
  };
  const details = (key, summary) => {
    const element = node('details'); element.appendChild(node('summary', summary)); element.open = ui.open.has(key);
    element.addEventListener('toggle', () => { if (element.open) ui.open.add(key); else ui.open.delete(key); });
    return element;
  };
  const button = (text, handler, className = '') => {
    const element = node('button', text, className); element.type = 'button'; element.addEventListener('click', handler); return element;
  };

  /** Nom d'un sujet : celui de la liste, sinon le nom stable du suivi (jamais un rang d'affichage). */
  const subjectName = (participants, id) => {
    const listed = participants.find(row => row.id === id)?.name;
    if (listed) return listed;
    if (typeof id === 'string' && id.startsWith('external:')) return 'soigneur extérieur';
    let row = null;
    try { const state = Store.getAftermathState(); row = [...state.incidents, ...(state.diseases || []), ...(state.sequelae || [])].find(item => item.participantId === id) || null; } catch { row = null; }
    return (row ? Store.getAftermathRowLabel(row) : null) || id;
  };
  /** Suivi sans sujet soignable dans cet écran : consultation seule, avec la raison (CA13). */
  const consultationText = participantId => {
    const place = Store.getAftermathSubjectPlace(participantId);
    if (place === 'suspendue') return 'Scène suspendue : consultation seule. Reprenez la scène pour soigner.';
    if (place === 'suivi') return 'Personnage suivi hors rencontre : soignez-le depuis Campagne.';
    return 'Ancien suivi sans personnage : consultation seule.';
  };
  const canArchive = participantId => Store.getAftermathSubjectPlace(participantId) === 'aucun';

  const SIDE_OPTIONS = [['', 'Choisir…'], ['left', 'Gauche'], ['right', 'Droit(e)']];
  const PHASE_TEXT = {
    'needs-facts': 'faits à saisir', healing: 'en guérison', 'awaiting-test': 'fin de guérison : Test à faire', healed: 'guérie', permanent: 'permanente',
    severe: 'phase sévère', recovering: 'phase de récupération', open: 'en cours', failed: 'Test raté', resolved: 'décidée', waived: 'écartée par le MJ', 'not-applicable': 'sans objet (partie déjà perdue)'
  };
  const LIFETIME_TEXT = { temporary: 'temporaire', permanent: 'permanent' };

  const healerFields = (prefix, purpose, participants = []) => {
    const healerLabel = node('label', 'Soigneur', 'workspace-aftermath-field');
    const healerInput = document.createElement('select'); healerInput.name = `${prefix}-healer`;
    for (const [value, text] of [['', 'Choisir…'], ...participants.map(row => [row.id, `${row.name || row.id}${row.offEncounter ? ' (hors rencontre)' : ''}`]), [EXTERNAL, 'Soigneur extérieur…']]) {
      const option = node('option', text); option.value = value; healerInput.appendChild(option);
    }
    healerLabel.appendChild(healerInput);
    // CA22 : soigneur extérieur, dont le MJ saisit le nom, le score, le Bonus d'Intelligence et le talent Chirurgie.
    const externalBox = node('div', '', 'workspace-aftermath-external');
    const extName = control('Nom (extérieur)', `${prefix}-ext-name`, { type: 'text' });
    const extScore = control(purpose === 'animal-care' ? 'Score de Soins aux animaux (extérieur)' : 'Score de Guérison (extérieur)', `${prefix}-ext-score`, { min: 0 });
    const extBonus = control('Bonus d’Intelligence (extérieur)', `${prefix}-ext-bonus`, { min: 0 });
    const extSurgery = checkbox('Talent Chirurgie (extérieur)', `${prefix}-ext-surgery`);
    externalBox.append(extName.label, extScore.label, extBonus.label, extSurgery.label);

    const skillLabel = node('label', 'Compétence', 'workspace-aftermath-field');
    const skill = document.createElement('select'); skill.name = `${prefix}-skill`; skillLabel.appendChild(skill);
    remember(skill, `${prefix}-skill`);

    const populateSkillSelect = (selectEl, healerId) => {
      selectEl.replaceChildren();
      const owner = participants.find(row => row.id === healerId);
      const skills = owner ? aftermathSkills(owner, purpose) : [];
      if (!skills.length) selectEl.appendChild(Object.assign(node('option', owner ? 'Aucune compétence sur la fiche' : '—'), { value: '' }));
      for (const row of skills) selectEl.appendChild(Object.assign(node('option', `${row.name} (${row.score})`), { value: String(row.id) }));
      if (ui.values[`${prefix}-skill`] !== undefined && [...selectEl.options].some(o => o.value === ui.values[`${prefix}-skill`])) {
        selectEl.value = ui.values[`${prefix}-skill`];
      }
      ui.values[`${prefix}-skill`] = selectEl.value;
    };

    const syncAllSkills = () => {
      const scope = healerInput.closest('.campaign-workspace') || document;
      const peerSkills = scope.querySelectorAll(`[name="${prefix}-skill"]`);
      if (peerSkills.length) {
        peerSkills.forEach(peerSelect => populateSkillSelect(peerSelect, healerInput.value));
      } else {
        populateSkillSelect(skill, healerInput.value);
      }
    };

    const showExternal = () => { const external = healerInput.value === EXTERNAL; externalBox.hidden = !external; skillLabel.hidden = external; };
    healerInput.addEventListener('change', () => {
      delete ui.values[`${prefix}-skill`];
      syncAllSkills();
      showExternal();
    });

    remember(healerInput, `${prefix}-healer`);
    populateSkillSelect(skill, healerInput.value);
    showExternal();

    const roll = control('d100', `${prefix}-roll`, { min: 1, max: 100 });
    const d10 = control('1d10 de Blessures (maladresse seulement)', `${prefix}-d10`, { min: 1, max: 10 });
    return {
      elements: [healerLabel, skillLabel, externalBox, roll.label, d10.label],
      values: () => ({
        ...(healerInput.value === EXTERNAL
          ? { healerId: null, skillId: null, externalHealer: { name: extName.input.value, score: extScore.input.value === '' ? null : Number(extScore.input.value), intelligenceBonus: extBonus.input.value === '' ? null : Number(extBonus.input.value), hasSurgeryTalent: extSurgery.input.checked } }
          : { healerId: healerInput.value || null, skillId: skill.value || null }),
        roll: roll.input.value === '' ? null : Number(roll.input.value),
        ...(d10.input.value === '' ? {} : { d10: Number(d10.input.value) })
      })
    };
  };

  /** Section « Séquelles » du panneau : tout passe par les commandes du Store, jamais par une valeur de réussite saisie. */
  function renderSequelae(state, participants, nameOf, healerFieldsFn, { participantId = null, allowAbsentActions = false } = {}) {
    const section = node('section'); section.className = 'workspace-aftermath-sequelae'; section.setAttribute('aria-label', 'Séquelles durables et temporaires');
    section.appendChild(node('h4', 'Séquelles des critiques'));
    const overview = Store.listAftermathSequelae();
    const revision = state.revision;

    // 1. Critiques dont les séquelles restent à ouvrir : les faits que le registre ne peut pas lire sont demandés ici.
    const allToOpen = (overview.incidents || []).filter(row => row.needsOpening);
    const toOpen = (participantId ? allToOpen.filter(row => row.participantId === participantId) : allToOpen)
      .filter(row => allowAbsentActions || participants.some(p => p.id === row.participantId));
    const openingKey = participantId ? `sequelae-open-${participantId}` : 'sequelae-open';
    const opening = details(openingKey, `Séquelles à suivre (${toOpen.length})`);
    if (!toOpen.length) opening.appendChild(node('p', 'Aucun critique suivi ne laisse de séquelle sans suivi.'));
    for (const entry of toOpen) {
      const box = node('div'); box.className = 'workspace-aftermath-open';
      const labelLine = `${nameOf(entry.participantId)} · ${entry.planned.map(item => item.label).join(', ')}`;
      const p = node('p', labelLine);
      box.appendChild(p);
      const getters = [];
      for (const item of entry.planned) {
        const need = requiredSequelaFacts(item);
        if (need.includes('side')) { const side = select(`Côté · ${item.label}`, `open-${item.id}-side`, SIDE_OPTIONS); box.appendChild(side.label); getters.push(facts => { if (side.input.value) facts[item.key] = { ...facts[item.key], side: side.input.value }; }); }
        if (need.includes('d10')) { const d10 = control(`1d10 de guérison · ${item.label}`, `open-${item.id}-d10`, { min: 1, max: 10 }); box.appendChild(d10.label); getters.push(facts => { if (d10.input.value !== '') facts[item.key] = { ...facts[item.key], d10: Number(d10.input.value) }; }); }
        if (need.includes('count')) { const count = control(`Nombre · ${item.label}`, `open-${item.id}-count`, { min: 1 }); box.appendChild(count.label); getters.push(facts => { if (count.input.value !== '') facts[item.key] = { ...facts[item.key], count: Number(count.input.value) }; }); }
        if (sequelaAsksPrimary(item)) { const primary = checkbox(`Main directrice · ${item.label}`, `open-${item.id}-primary`); box.appendChild(primary.label); getters.push(facts => { facts[item.key] = { ...facts[item.key], primary: primary.input.checked }; }); }
      }
      box.appendChild(button(`Ouvrir le suivi des séquelles de ${nameOf(entry.participantId)}`, () => {
        const facts = {}; for (const apply of getters) apply(facts);
        void run(`open-${entry.incidentId}`, () => Store.openAftermathSequelae({ operationId: opId(), expectedRevision: revision, incidentId: entry.incidentId, facts }));
      }));
      opening.appendChild(box);
    }
    section.appendChild(opening);

    // 2. Décisions en attente au jour courant.
    const allPending = overview.pending || [];
    const pending = participantId ? allPending.filter(row => row.participantId === participantId) : allPending;
    if (pending.length) {
      const list = node('ul'); list.className = 'workspace-aftermath-pending';
      for (const row of pending) list.appendChild(node('li', `${nameOf(row.participantId)} · ${row.label} : ${{ 'needs-facts': 'faits à saisir', 'fracture-final-test': 'Test de fin de guérison à faire', 'surgery-deadline-missed': 'échéance de chirurgie dépassée, décision du MJ', 'post-encounter-test': 'Test de Résistance après la rencontre' }[row.kind] || row.kind}`));
      section.append(node('p', `Décisions en attente (${pending.length})`), list);
    }

    // 3. Chaque séquelle suivie, avec ses étapes.
    const allSequelae = overview.sequelae || [];
    const sequelae = participantId ? allSequelae.filter(row => row.participantId === participantId) : allSequelae;
    const list = node('div'); list.className = 'workspace-aftermath-sequela-list';
    if (!sequelae.length) list.appendChild(node('p', 'Aucune séquelle suivie.'));
    for (const sequela of sequelae) {
      if (sequela.kind === 'scar-decision' || sequela.kind === 'characteristic-loss') continue;
      const card = node('article'); card.className = 'card workspace-aftermath-sequela';
      const timing = sequela.endDay != null ? ` · ${sequela.kind === 'torn-muscle' && sequela.severity === 'minor' ? 'guérie au terme de 30 − BE jours, au jour' : 'fin au jour'} ${sequela.endDay}${sequela.partialDay != null ? ` (adoucissement au jour ${sequela.partialDay})` : ''}` : (sequela.deadlineDay != null ? ` · chirurgie avant la fin du jour ${sequela.deadlineDay}` : '');
      const titre = node('h5', `${nameOf(sequela.participantId)} · `);
      titre.append(...texteAvecTermes(sequela.label));
      if (sequela.side) titre.append(` (${sequela.side === 'left' ? 'gauche' : 'droit(e)'})`);
      card.appendChild(titre);
      card.appendChild(node('p', `${PHASE_TEXT[sequela.phase] || sequela.phase}${timing}${sequela.count ? ` · ${sequela.count}` : ''}`));
      const isPresent = participants.some(row => row.id === sequela.participantId);
      if (!isPresent && !allowAbsentActions) {
        card.appendChild(node('p', consultationText(sequela.participantId)));
        list.appendChild(card);
        continue;
      }
      const id = sequela.id;
      if (sequela.status === 'needs-facts') {
        const facts = details(`facts-${id}`, 'Saisir les faits manquants');
        const getters = [];
        if (sequela.missing.includes('side')) { const side = select('Côté', `facts-${id}-side`, SIDE_OPTIONS); facts.appendChild(side.label); getters.push(f => { if (side.input.value) f.side = side.input.value; }); }
        if (sequela.missing.includes('d10')) { const d10 = control('1d10 de guérison', `facts-${id}-d10`, { min: 1, max: 10 }); facts.appendChild(d10.label); getters.push(f => { if (d10.input.value !== '') f.d10 = Number(d10.input.value); }); }
        if (sequela.missing.includes('count')) { const count = control('Nombre', `facts-${id}-count`, { min: 1 }); facts.appendChild(count.label); getters.push(f => { if (count.input.value !== '') f.count = Number(count.input.value); }); }
        if (sequelaAsksPrimary(sequela)) { const primary = checkbox('Main directrice', `facts-${id}-primary`); facts.appendChild(primary.label); getters.push(f => { f.primary = primary.input.checked; }); }
        facts.appendChild(button('Enregistrer les faits', () => { const f = {}; for (const apply of getters) apply(f); void run(`facts-${id}`, () => Store.setAftermathSequelaFacts({ operationId: opId(), expectedRevision: revision, sequelaId: id, facts: f })); }));
        if (sequela.kind === 'loss') facts.appendChild(button('Sans objet : partie déjà perdue', () => void run(`facts-${id}-moot`, () => Store.setAftermathSequelaFacts({ operationId: opId(), expectedRevision: revision, sequelaId: id, facts: { alreadyLost: true } }))));
        card.appendChild(facts);
      }
      for (const warning of sequela.warnings || []) card.appendChild(node('p', warning));
      if (sequela.kind === 'broken-bone' && sequela.status === 'open') {
        const imm = sequela.immobilization || {};
        card.appendChild(node('p', `Immobilisation : ${{ none: 'aucune', bound: 'en place', unbound: `retirée au jour ${imm.unboundDay} (nouveau Test avant la fin du jour ${imm.rebindDeadline})` }[imm.state] || imm.state} · Tests : ${imm.attempts?.length || 0}`));
        if (sequela.phase === 'healing') {
          if (imm.state !== 'bound') {
            const bind = details(`bind-${id}`, imm.state === 'unbound' ? 'Rattacher la fracture (nouveau Test)' : 'Immobiliser la fracture');
            const fields = healerFieldsFn(`bind-${id}`, 'heal');
            bind.append(...fields.elements, node('p', `Guérison ${sequela.severity === 'major' ? '+0' : '+2'} DR${imm.state === 'unbound' ? ' dans la journée' : ' dans la semaine de 8 jours'} : le Test de fin de guérison est évité tant que la fracture reste attachée.`),
              button('Enregistrer le Test d’immobilisation', () => void run(`bind-${id}`, () => Store.immobilizeAftermathFracture({ conditionContext: { ...ui.conditionContext }, operationId: opId(), expectedRevision: revision, sequelaId: id, ...fields.values() }))));
            card.appendChild(bind);
          } else card.appendChild(button('Retirer le bandage', () => void run(`unbind-${id}`, () => Store.unbindAftermathFracture({ operationId: opId(), expectedRevision: revision, sequelaId: id }))));
        }
        if (sequela.phase === 'awaiting-test') {
          const waived = imm.state === 'bound' && imm.waiver;
          const done = details(`resolve-${id}`, waived ? 'Constater la guérison (fracture restée attachée)' : 'Test d’Endurance de fin de guérison');
          const roll = control('d100 de Résistance', `resolve-${id}-roll`, { min: 1, max: 100 });
          if (!waived) done.appendChild(roll.label);
          // Patient absent (ancien suivi) : la Résistance se saisit manuellement depuis la fiche papier.
          const manualScore = !isPresent && !waived ? control('Résistance (saisie manuelle, patient absent)', `resolve-${id}-score`, { min: 0 }) : null;
          if (manualScore) done.appendChild(manualScore.label);
          done.append(node('p', waived ? 'Aucun Test : elle est restée attachée.' : `Résistance ${sequela.severity === 'major' ? '+0' : '+2'} DR : un échec laisse une séquelle permanente.`),
            button('Enregistrer', () => void run(`resolve-${id}`, () => Store.resolveAftermathFracture({ conditionContext: { ...ui.conditionContext }, operationId: opId(), expectedRevision: revision, sequelaId: id, roll: roll.input.value === '' ? null : Number(roll.input.value), enduranceScore: manualScore && manualScore.input.value !== '' ? Number(manualScore.input.value) : null }))));
          card.appendChild(done);
        }
      }
      if (sequela.kind === 'torn-muscle' && sequela.status === 'open' && sequela.severity === 'minor' && !sequela.healTest && sequela.phase === 'healing') {
        const heal = details(`muscle-${id}`, 'Soigner la déchirure (raccourcit la durée)');
        const fields = healerFieldsFn(`muscle-${id}`, 'heal');
        const difficulty = control('Modificateur du MJ (DR)', `muscle-${id}-difficulty`, { value: '0' });
        heal.append(...fields.elements, difficulty.label, button('Enregistrer le Test de soin', () => void run(`muscle-${id}`, () => Store.treatAftermathTornMuscle({ conditionContext: { ...ui.conditionContext }, operationId: opId(), expectedRevision: revision, sequelaId: id, difficultyDR: Number(difficulty.input.value) || 0, ...fields.values() }))));
        card.appendChild(heal);
      }
      if (sequela.kind === 'reset-limb' && sequela.status === 'open') card.appendChild(button('Membre remis en place (Test étendu réussi à la table)', () => void run(`reset-${id}`, () => Store.confirmAftermathResetLimb({ operationId: opId(), expectedRevision: revision, sequelaId: id }))));
      if (sequela.kind === 'post-encounter-test' && sequela.status === 'open') {
        const roll = control(`d100 de Résistance (${sequela.difficultyDR >= 0 ? '+' : ''}${sequela.difficultyDR} DR)`, `post-${id}-roll`, { min: 1, max: 100 });
        // Patient absent (ancien suivi) : la Résistance se saisit manuellement depuis la fiche papier.
        const manualScore = !isPresent ? control('Résistance (saisie manuelle, patient absent)', `post-${id}-score`, { min: 0 }) : null;
        card.append(roll.label, ...(manualScore ? [manualScore.label] : []), button('Enregistrer le Test', () => void run(`post-${id}`, () => Store.recordAftermathPostEncounterTest({ conditionContext: { ...ui.conditionContext }, operationId: opId(), expectedRevision: revision, sequelaId: id, roll: roll.input.value === '' ? null : Number(roll.input.value), enduranceScore: manualScore && manualScore.input.value !== '' ? Number(manualScore.input.value) : null }))));
      }
      if (sequela.kind === 'surgery-deadline' && sequela.status === 'open' && sequela.phase !== 'needs-facts' && overview.day > sequela.deadlineDay) {
        const side = select('Côté du pied', `deadline-${id}-side`, SIDE_OPTIONS);
        card.append(node('p', 'Chirurgie manquée dans les délais : le MJ décide du sort du pied.'), side.label,
          button('Le pied est perdu', () => void run(`deadline-${id}`, () => Store.decideAftermathSurgeryDeadline({ operationId: opId(), expectedRevision: revision, sequelaId: id, footLost: true, side: side.input.value || null }))),
          button('Le pied est sauvé (décision du MJ)', () => void run(`deadline-${id}`, () => Store.decideAftermathSurgeryDeadline({ operationId: opId(), expectedRevision: revision, sequelaId: id, footLost: false }))));
      }
      if (sequela.kind === 'disease' && sequela.status === 'open') {
        const diseaseLabel = control('Maladie à suivre', `disease-${id}-label`, { type: 'text', value: sequela.name || '' });
        const duration = control('Durée (jours, d’après la maladie)', `disease-${id}-duration`, { min: 1 });
        card.append(diseaseLabel.label, duration.label, button('Enregistrer la maladie de ce critique', () => void run(`disease-${id}`, () => Store.registerAftermathDisease({ operationId: opId(), expectedRevision: revision, participantId: sequela.participantId, label: diseaseLabel.input.value, durationDays: Number(duration.input.value), sequelaId: id }))));
      }
      if (sequela.kind === 'loss' && ['hand', 'arm'].includes(sequela.part) && sequela.primary && sequela.status === 'permanent' && sequela.relearned < 2) card.appendChild(button('100 PX dépensés pour réapprendre (−1 DR de pénalité)', () => void run(`relearn-${id}`, () => Store.recordAftermathRelearning({ operationId: opId(), expectedRevision: revision, sequelaId: id, hundredsOfXp: 1 }))));
      // Ancien suivi sans personnage : l'archivage est la sortie de secours.
      if (canArchive(sequela.participantId)) card.appendChild(button('Archiver ce suivi', () => void run(`archive-seq-${id}`, () => Store.archiveAftermathSequela({ operationId: opId(), expectedRevision: revision, sequelaId: id }))));
      list.appendChild(card);
    }
    section.appendChild(list);

    // 4. Effets actifs par personnage (Mouvement effectif compris) et pertes de caractéristique à renvoyer à la fiche.
    const effects = node('div'); effects.className = 'workspace-aftermath-effects';
    const effectParticipants = participantId ? participants.filter(row => row.id === participantId) : participants;
    for (const person of effectParticipants) {
      const mirror = person.extensions?.v5?.sequelaEffects;
      if (!mirror) continue;
      const box = node('div');
      box.appendChild(node('h5', `${person.name || person.id} · effets de séquelles`));
      if (mirror.movement && mirror.movement.effective !== mirror.movement.base) box.appendChild(node('p', `Mouvement effectif ${mirror.movement.effective} (base ${mirror.movement.base})`));
      const ul = node('ul');
      for (const row of mirror.rows) ul.appendChild(node('li', `${row.label} · ${LIFETIME_TEXT[row.lifetime] || row.lifetime}`));
      for (const text of mirror.reminders || []) ul.appendChild(node('li', text));
      box.appendChild(ul);
      const totals = overview.characteristics?.[person.id];
      if (totals) box.appendChild(node('p', `À renvoyer à la fiche (jamais écrit par l’outil) : ${Object.entries(totals).map(([key, value]) => `${key} ${value.amount}`).join(', ')}`));
      effects.appendChild(box);
    }
    if (effects.childElementCount) section.appendChild(effects);

    // 5. Décisions du MJ qui ne dépendent d'aucune table : cicatrices impressionnantes et perte de caractéristique.
    const decisions = details(participantId ? `sequelae-decisions-${participantId}` : 'sequelae-decisions', 'Cicatrices impressionnantes et pertes de caractéristique');
    const scarPerson = select('Personnage', `scar-person${participantId ? `-${participantId}` : ''}`, [['', 'Choisir…'], ...participants.map(row => [row.id, row.name || row.id])]);
    if (participantId) scarPerson.input.value = participantId;
    const scarAgreed = checkbox('Le MJ accorde les cicatrices impressionnantes (+1 DR Intimidation, −1 DR Charme)', `scar-agreed${participantId ? `-${participantId}` : ''}`);
    decisions.append(scarPerson.label, scarAgreed.label, button('Enregistrer la décision', () => void run('scar-', () => Store.decideAftermathImpressiveScars({ operationId: opId(), expectedRevision: revision, participantId: scarPerson.input.value, agreed: scarAgreed.input.checked }))));
    const lossPerson = select('Personnage', `closs-person${participantId ? `-${participantId}` : ''}`, [['', 'Choisir…'], ...participants.map(row => [row.id, row.name || row.id])]);
    if (participantId) lossPerson.input.value = participantId;
    const lossCarac = select('Caractéristique', `closs-carac${participantId ? `-${participantId}` : ''}`, [['', 'Choisir…'], ...['CC', 'CT', 'F', 'E', 'I', 'Ag', 'Dex', 'Int', 'FM', 'Soc'].map(key => [key, key])]);
    const lossAmount = control('Perte', `closs-amount${participantId ? `-${participantId}` : ''}`, { min: 1 });
    const lossBase = control('Caractéristique de base actuelle (facultatif)', `closs-base${participantId ? `-${participantId}` : ''}`, { min: 0 });
    const lossAdvances = control('Avancements achetés (facultatif)', `closs-advances${participantId ? `-${participantId}` : ''}`, { min: 0 });
    const lossReason = control('Origine', `closs-reason${participantId ? `-${participantId}` : ''}`, { type: 'text' });
    decisions.append(lossPerson.label, lossCarac.label, lossAmount.label, lossBase.label, lossAdvances.label, lossReason.label, button('Enregistrer la perte de caractéristique', () => void run('closs-', () => Store.recordAftermathCharacteristicLoss({ operationId: opId(), expectedRevision: revision, participantId: lossPerson.input.value, carac: lossCarac.input.value, amount: Number(lossAmount.input.value),
      base: lossBase.input.value === '' ? null : Number(lossBase.input.value), advances: lossAdvances.input.value === '' ? null : Number(lossAdvances.input.value), reason: lossReason.input.value }))));
    section.appendChild(decisions);
    return section;
  }

  function renderIncidentCard(incident, state, participants, nameOf) {
    const card = node('article'); card.className = 'card workspace-aftermath-incident';
    card.dataset.incidentId = incident.id;
    card.dataset.participantId = incident.participantId;
    const patient = participants.find(row => row.id === incident.participantId);
    let origin = '';
    if (incident.source.kind === 'critical') {
      const crit = (patient?.extensions?.v5?.criticalAftermath || []).find(row => row.id === incident.source.criticalId);
      const name = crit?.effectName || incident.source.criticalWoundId || 'Blessure critique';
      const loc = crit?.location ? ` (${crit.location})` : '';
      origin = `critique : ${name}${loc}`;
    } else {
      origin = `Blessures perdues : ${incident.source.cause || 'Sans cause précisée'}`;
    }
    const statusLabel = incident.status === 'open' ? 'en suivi' : (incident.status === 'archived' ? 'archivé' : 'clôturé');
    card.appendChild(node('h4', `${nameOf(incident.participantId)} · blessure du jour ${incident.injuryDay} · ${statusLabel}`));
    const summary = [
      origin,
      incident.subjectKind === 'animal' ? 'animal' : 'personne',
      incident.bandaged ? 'bandé' : 'non bandé',
      incident.infection ? 'infection active' : 'pas d’infection',
      `chirurgie ${incident.requiresSurgery ? (incident.surgeryCompleted ? 'terminée' : 'requise') : 'non requise'}`
    ].join(' · ');
    card.appendChild(node('p', summary));
    card.appendChild(node('p', `Soins utilisés : ${incident.treatments.map(item => `${item.kind} (jour ${item.day})`).join(', ') || 'aucun'} · Tests quotidiens : ${incident.dailyChecks.length}`));

    if (incident.status === 'open') {
      const isPresent = participants.some(row => row.id === incident.participantId);
      if (isPresent) {
        const animal = incident.subjectKind === 'animal';
        const treatment = details(`treat-${incident.id}`, animal ? 'Soins aux animaux' : 'Guérison');
        const fields = healerFields(`treat-${incident.id}`, animal ? 'animal-care' : 'heal', participants);
        const difficulty = control('Difficulté du soin (DR)', `treat-${incident.id}-difficulty`, { value: '0' });
        const supplies = checkbox('Fournitures médicales disponibles', `treat-${incident.id}-supplies`);
        const inCombat = checkbox('Pendant un combat', `treat-${incident.id}-combat`);
        const woundHealUsed = incident.treatments.some(item => ['heal', 'animal-care'].includes(item.kind));
        const choice = select('Talent Chirurgie (hors combat) : valeur retenue', `treat-${incident.id}-choice`, [['', 'Sans Talent'], ['sl', 'DR obtenus'], ['units', 'Chiffre des unités du d100']]);
        if (woundHealUsed) treatment.appendChild(node('p', 'Le soin de Blessures est déjà utilisé : ce Test ne retire que des Hémorragiques (une par Blessure qu’il aurait rendue).'));
        treatment.append(...fields.elements, difficulty.label, supplies.label, inCombat.label, choice.label, button('Enregistrer le Test de soin', () => void run(`treat-${incident.id}`, () => Store.treatAftermathWound({ conditionContext: { ...ui.conditionContext }, operationId: opId(), expectedRevision: state.revision, incidentId: incident.id, ...fields.values(), difficultyDR: Number(difficulty.input.value) || 0, supplies: supplies.input.checked, inCombat: inCombat.input.checked, d10: fields.values().d10 ?? null, surgeryChoice: choice.input.value || null, bleedingOnly: woundHealUsed }))));
        card.appendChild(treatment);
        if (incident.infection) {
          const infection = details(`infection-${incident.id}`, 'Traiter l’infection');
          const infectionFields = healerFields(`infection-${incident.id}`, animal ? 'animal-care' : 'heal', participants);
          const remedy = checkbox('Remède adapté obtenu (sans Test)', `infection-${incident.id}-remedy`);
          infection.append(...infectionFields.elements, remedy.label, button('Enregistrer le traitement', () => void run(`infection-${incident.id}`, () => Store.treatAftermathInfection({ conditionContext: { ...ui.conditionContext }, operationId: opId(), expectedRevision: state.revision, incidentId: incident.id, ...infectionFields.values(), remedy: remedy.input.checked }))));
          card.appendChild(infection);
        }
        if (incident.source.kind === 'critical' && !incident.treatments.some(item => item.kind === 'surgery' && item.succeeded)) {
          const surgery = details(`surgery-${incident.id}`, 'Opérer la blessure critique');
          const surgeryFields = healerFields(`surgery-${incident.id}`, 'heal', participants);
          // Le champ 1d10 de maladresse est celui de healerFields (un seul champ, pas de doublon écrasé à l'envoi).
          surgery.append(...surgeryFields.elements, button('Enregistrer le Test de chirurgie', () => void run(`surgery-${incident.id}`, () => Store.treatAftermathSurgicalIncident({ conditionContext: { ...ui.conditionContext }, operationId: opId(), expectedRevision: state.revision, incidentId: incident.id, ...surgeryFields.values(), d10: surgeryFields.values().d10 ?? null }))));
          card.appendChild(surgery);
        }
        const close = details(`close-${incident.id}`, incident.source.kind === 'critical' ? 'Déclarer le critique guéri' : 'Clore le suivi');
        const ended = checkbox('Les malus temporaires sont terminés', `close-${incident.id}-ended`);
        const statesOk = checkbox('Les États du critique sont retirés (confirmation du MJ, si la fiche ne les rattache pas)', `close-${incident.id}-states`);
        close.append(ended.label, statesOk.label, button('Clore', () => void run(`close-${incident.id}`, () => Store.closeAftermathIncident({ operationId: opId(), expectedRevision: state.revision, incidentId: incident.id, temporaryEffectsEnded: ended.input.checked, statesConfirmed: statesOk.input.checked }))));
        card.appendChild(close);
      } else {
        card.appendChild(node('p', consultationText(incident.participantId)));
        if (canArchive(incident.participantId)) card.appendChild(button('Archiver ce suivi', () => void run(`archive-${incident.id}`, () => Store.archiveAftermathIncident({ operationId: opId(), expectedRevision: state.revision, incidentId: incident.id }))));
      }
    }
    return card;
  }

  function renderProposals(state, participants, filterParticipantId = null) {
    const allProposals = Store.listAftermathProposals();
    const proposals = filterParticipantId ? allProposals.filter(row => row.participantId === filterParticipantId) : allProposals;
    const key = filterParticipantId ? `critical-proposals-${filterParticipantId}` : 'critical-proposals';
    const critical = details(key, `Critiques à suivre (${proposals.length})`);
    critical.className = 'workspace-aftermath-register';
    if (!proposals.length) critical.appendChild(node('p', 'Aucune occurrence critique sans suivi.'));
    for (const proposal of proposals) {
      const row = node('div'); row.className = 'workspace-aftermath-proposal';
      row.appendChild(node('span', `${proposal.participantName || proposal.participantId} · ${proposal.effectName || 'critique'} (${proposal.location || '?'})${proposal.requiresSurgery ? ' · chirurgie requise' : ''}`));
      const kind = select('Sujet', `proposal-kind-${proposal.criticalId}`, [['person', 'Personne'], ['animal', 'Animal']]);
      const bandaged = checkbox('Déjà bandée ou traitée', `proposal-bandaged-${proposal.criticalId}`);
      const open = button(`Ouvrir le suivi de ${proposal.effectName || 'ce critique'}`, () => void run(`proposal-${proposal.criticalId}`, () => Store.registerAftermathIncident({ operationId: opId(), expectedRevision: state.revision, participantId: proposal.participantId, criticalId: proposal.criticalId, subjectKind: kind.input.value, bandaged: bandaged.input.checked })));
      row.append(kind.label, bandaged.label, open); critical.appendChild(row);
    }
    return critical;
  }

  function renderLostWounds(state, participants, filterParticipantId = null) {
    const key = filterParticipantId ? `wounds-lost-${filterParticipantId}` : 'wounds-lost';
    const lost = details(key, 'Blessures perdues hors critique');
    lost.className = 'workspace-aftermath-register';
    const hurt = participants.filter(row => Number(row.hp) < Number(row.maxHp));
    const suffixe = filterParticipantId ? `-${filterParticipantId}` : '';
    const patient = select('Blessé', `lost-patient${suffixe}`, [['', 'Choisir…'], ...hurt.map(row => [row.id, `${row.name || row.id} (${row.hp}/${row.maxHp})`])]);
    if (filterParticipantId) patient.input.value = filterParticipantId;
    const cause = control('Cause', `lost-cause${suffixe}`, { type: 'text' });
    const lostKind = select('Sujet', `lost-kind${suffixe}`, [['person', 'Personne'], ['animal', 'Animal']]);
    const lostBandaged = checkbox('Déjà bandée ou traitée', `lost-bandaged${suffixe}`);
    lost.append(patient.label, cause.label, lostKind.label, lostBandaged.label, button('Créer le suivi', () => void run(`lost-${filterParticipantId || ''}`, () => Store.registerAftermathIncident({ operationId: opId(), expectedRevision: state.revision, participantId: patient.input.value, cause: cause.input.value, subjectKind: lostKind.input.value, bandaged: lostBandaged.input.checked }), [`lost-patient${suffixe}`, `lost-cause${suffixe}`, `lost-kind${suffixe}`, `lost-bandaged${suffixe}`])));
    return lost;
  }

  function renderDiseases(state, participants, nameOf, filterParticipantId = null, { allowAbsentActions = false } = {}) {
    const allDiseases = state.diseases || [];
    const diseasesList = filterParticipantId ? allDiseases.filter(row => row.participantId === filterParticipantId) : allDiseases;
    const key = filterParticipantId ? `diseases-${filterParticipantId}` : 'diseases';
    const diseases = details(key, `Maladies suivies (${diseasesList.length})`);
    diseases.className = 'workspace-aftermath-diseases';
    const suffixe = filterParticipantId ? `-${filterParticipantId}` : '';
    const sick = select('Malade', `disease-patient${suffixe}`, [['', 'Choisir…'], ...participants.map(row => [row.id, row.name || row.id])]);
    // Le personnage absent du volet (scène suspendue, ancien suivi) doit rester sélectionnable ici.
    if (filterParticipantId && !participants.some(row => row.id === filterParticipantId)) {
      sick.input.appendChild(Object.assign(node('option', nameOf(filterParticipantId) || filterParticipantId), { value: filterParticipantId }));
    }
    if (filterParticipantId) sick.input.value = filterParticipantId;
    const label = control('Maladie', `disease-label${suffixe}`, { type: 'text' });
    const duration = control('Durée restante (jours, d’après la maladie)', `disease-duration${suffixe}`, { min: 1 });
    diseases.append(sick.label, label.label, duration.label, button('Enregistrer la maladie', () => void run(`disease-${filterParticipantId || ''}`, () => Store.registerAftermathDisease({ operationId: opId(), expectedRevision: state.revision, participantId: sick.input.value, label: label.input.value, durationDays: Number(duration.input.value) }), [`disease-patient${suffixe}`, `disease-label${suffixe}`, `disease-duration${suffixe}`])));
    for (const disease of diseasesList) {
      const card = node('article'); card.className = 'card workspace-aftermath-disease';
      const resume = node('p');
      resume.append(...texteAvecTermes(disease.label), ` · ${nameOf(disease.participantId)} · ${disease.status === 'active' ? `${disease.remainingDays} jour(s) restant(s)` : (disease.status === 'archived' ? 'archivée' : 'terminée')} · soins : ${disease.careLog.map(row => `jour ${row.day} (${nameOf(row.healerId)})`).join(', ') || 'aucun'}`);
      card.appendChild(resume);
      const isPresent = participants.some(row => row.id === disease.participantId);
      if (disease.status === 'active') {
        if (isPresent || allowAbsentActions) {
          const fields = healerFields(`care-${disease.id}`, 'heal', participants);
          const difficulty = control('Modificateur du MJ (DR)', `care-${disease.id}-difficulty`, { value: '0' });
          const rested = checkbox('Journée de repos sous ses soins', `care-${disease.id}-rested`, true);
          card.append(...fields.elements, difficulty.label, rested.label, button('Enregistrer les soins du jour', () => void run(`care-${disease.id}`, () => Store.careForAftermathDisease({ conditionContext: { ...ui.conditionContext }, operationId: opId(), expectedRevision: state.revision, diseaseId: disease.id, ...fields.values(), difficultyDR: Number(difficulty.input.value) || 0, rested: rested.input.checked }))));
        } else {
          card.appendChild(node('p', consultationText(disease.participantId)));
        }
        // Ancien suivi sans personnage : l'archivage est la sortie de secours.
        if (canArchive(disease.participantId)) card.appendChild(button('Archiver ce suivi', () => void run(`archive-disease-${disease.id}`, () => Store.archiveAftermathDisease({ operationId: opId(), expectedRevision: state.revision, diseaseId: disease.id }))));
      }
      diseases.appendChild(card);
    }
    return diseases;
  }

  function renderAdvance(state, participants, nameOf) {
    const advanceForm = node('form'); advanceForm.className = 'workspace-aftermath-advance';
    advanceForm.addEventListener('submit', event => event.preventDefault());
    const days = control('Jours à avancer', 'advance-days', { min: 1, value: '1' });
    const previewBox = node('div'); previewBox.setAttribute('aria-live', 'polite');
    const confirm = button('Confirmer l’avancement', () => {
      if (!ui.preview || ui.preview.status !== 'ready') { ui.lastReceipt = { status: 'refused', reason: 'Faites un aperçu avant de confirmer.' }; refresh(); return; }
      const dailyTests = ui.preview.requiredDailyChecks.flatMap(check => {
        const raw = ui.values[`daily-${check.incidentId}-${check.day}`];
        return raw === undefined || raw === '' ? [] : [{ incidentId: check.incidentId, day: check.day, roll: Number(raw) }];
      });
      void run('daily-', () => Store.advanceAftermathCalendar({ conditionContext: { ...ui.conditionContext }, conditionContexts: { ...ui.conditionContexts }, operationId: opId(), expectedRevision: state.revision, days: ui.preview.days, dailyTests }));
    });
    confirm.disabled = !ui.preview || ui.preview.status !== 'ready';
    const previewButton = button('Aperçu des échéances', () => {
      ui.preview = Store.previewAftermathAdvance({ days: Number(days.input.value), expectedRevision: state.revision });
      if (ui.preview.status !== 'ready') ui.lastReceipt = { status: 'refused', reason: ui.preview.reason };
      refresh();
    });
    days.input.addEventListener('input', () => { ui.preview = null; confirm.disabled = true; previewBox.replaceChildren(); });
    const week = button('Entre-aventure (environ 8 jours)', () => { ui.values['advance-days'] = '8'; ui.preview = null; refresh(); });
    if (ui.preview?.status === 'ready') {
      const checks = ui.preview.requiredDailyChecks;
      previewBox.appendChild(node('p', `Du jour ${ui.preview.fromDay} au jour ${ui.preview.toDay}. ${checks.length} Test(s) de Résistance +2 DR possible(s) à saisir, un d100 par jour et par blessure non traitée.`));
      if (ui.preview.absentIncidents?.length) previewBox.appendChild(node('p', `Suivi(s) sans patient présent (scène suspendue ou ancien suivi), aucun Test attendu : ${ui.preview.absentIncidents.map(row => `${nameOf(row.participantId)} (incident ${row.incidentId})`).join(', ')}.`));
      for (const event of ui.preview.sequelaEvents || []) previewBox.appendChild(node('p', `Jour ${event.day} · ${event.participantName || event.participantId} · ${event.label} : ${{ 'fracture-heals': event.testNeeded ? 'fin de guérison, Test d’Endurance à faire' : 'fin de guérison (restée attachée, aucun Test)', 'tear-eases': 'la pénalité diminue', 'tear-heals': 'guérison complète', 'surgery-deadline-passes': 'l’échéance de chirurgie passe', 'rebind-window-passes': 'le délai pour rattacher la fracture passe' }[event.kind] || event.kind}`));
      for (const check of checks) {
        const row = node('div'); row.className = 'workspace-aftermath-check';
        const label = `${check.participantName || check.participantId} · fin du jour ${check.day} · Résistance +2 DR${check.score != null ? ` (score de fiche ${check.score}, sans modificateurs ; l’outil ajoute États, talents, sorts et prières)` : ' (score introuvable)'}`;
        row.appendChild(node('span', label));
        if (check.conditional) row.appendChild(node('em', ' — requis seulement si les jours précédents sont réussis'));
        row.appendChild(control(`d100 du jour ${check.day} pour ${check.participantName || check.participantId}`, `daily-${check.incidentId}-${check.day}`, { min: 1, max: 100 }).label);
        previewBox.appendChild(row);
      }
    }
    advanceForm.append(days.label, week, previewButton, previewBox, confirm);
    return advanceForm;
  }

  function renderReceiptStatus(participants) {
    if (Array.isArray(participants)) ui.participants = participants;
    const status = node('p', receiptText(ui.lastReceipt));
    status.setAttribute('role', 'status');
    status.className = 'workspace-aftermath-status';
    const people = ui.participants || [];
    const nameOf = id => people.find(row => row.id === id)?.name || null;
    // T10 : questions d'États ou de séquelle du testeur ; une réponse par patient pour l'avance du calendrier (`byPatient.<id>`,
    // une zone de séquelle n'est pas celle d'un autre patient), sinon commune à l'opération relancée. Libellé « séquelle » quand c'en est une.
    const rows = (ui.lastReceipt?.needsInput || []).filter(row => row && typeof row.label === 'string')
      .map(row => ({ ...row, answerAt: row.participantId && ui.conditionFor === 'daily-' ? `byPatient.${row.participantId}` : '' }));
    const root = { ...ui.conditionContext, byPatient: ui.conditionContexts };
    const sequelaOnly = rows.length && rows.every(row => /^sequela/.test(row.field || ''));
    const questions = renderTestQuestions(rows, { root, nameOf, subjectOf: id => people.find(row => row.id === id) || null,
      title: sequelaOnly ? 'Précision de séquelle du testeur' : 'Précision d’État ou de séquelle du testeur', focusPrefix: 'aftermath-condition',
      onChange: next => { const { byPatient = {}, ...rest } = next; ui.conditionContext = rest; ui.conditionContexts = byPatient; refresh(); } });
    // Obstiné (V5 p. 127) : choisi avant le jet pour chaque testeur qui a le talent ; la commande l'applique au seul testeur choisi.
    const obstinate = people.map(person => renderObstinateChoice(person, (ui.conditionContext.obstinateTesterIds || []).includes(person.id) ? 'strong-minded' : 'none', value => {
      const ids = new Set(ui.conditionContext.obstinateTesterIds || []);
      if (value === 'strong-minded') ids.add(person.id); else ids.delete(person.id);
      ui.conditionContext = { ...ui.conditionContext, obstinateTesterIds: [...ids] };
      if (!ids.size) delete ui.conditionContext.obstinateTesterIds;
      refresh();
    }, { focusKey: `aftermath-obstinate-${person.id}`, title: `Obstiné avant le jet — ${person.name || person.id}`, status: Store.getObstinateStatus?.(person.id) })).filter(Boolean);
    if (!questions && !obstinate.length) return status;
    // CA8 : la réponse vaut pour la prochaine opération relancée, puis s'efface une fois l'opération enregistrée.
    const box = node('div'); box.className = 'workspace-aftermath-condition-questions';
    box.appendChild(status);
    if (questions) box.appendChild(questions);
    for (const control of obstinate) box.appendChild(control);
    return box;
  }

  function renderParticipantConvalescence(participantId, participants = []) {
    ui.participants = participants;
    let state;
    try { state = Store.getAftermathState(); } catch (cause) {
      const err = node('div', `Registre indisponible : ${cause?.message || cause}`);
      return err;
    }
    const isPresent = participants.some(row => row.id === participantId);
    const nameOf = id => subjectName(participants, id);
    const container = node('div');
    container.className = 'workspace-aftermath-participant-actions';
    container.dataset.aftermathScope = 'detail';

    // Suivi sans sujet soignable (scène suspendue, ancien suivi) : consultation, et archivage d'un ancien suivi.
    if (!isPresent) {
      const ownIncidents = (state.incidents || []).filter(row => row.participantId === participantId && row.status === 'open');
      if (ownIncidents.length) {
        const incBox = node('div'); incBox.className = 'workspace-aftermath-incidents';
        for (const incident of ownIncidents) {
          incBox.appendChild(renderIncidentCard(incident, state, participants, nameOf));
        }
        container.appendChild(incBox);
      }
      return container;
    }

    // 1. Proposals for this participant
    const proposals = Store.listAftermathProposals().filter(row => row.participantId === participantId);
    if (proposals.length) {
      container.appendChild(renderProposals(state, participants, participantId));
    }

    // 2. Incidents for this participant
    const ownIncidents = (state.incidents || []).filter(row => row.participantId === participantId && row.status === 'open');
    if (ownIncidents.length) {
      const incBox = node('div'); incBox.className = 'workspace-aftermath-incidents';
      for (const incident of ownIncidents) {
        incBox.appendChild(renderIncidentCard(incident, state, participants, nameOf));
      }
      container.appendChild(incBox);
    }

    // 3. Diseases for this participant
    const ownDiseases = (state.diseases || []).filter(row => row.participantId === participantId && row.status === 'active');
    // Toujours affiché : c'est aussi là qu'une maladie s'ouvre pour ce personnage (CA32).
    void ownDiseases;
    container.appendChild(renderDiseases(state, participants, nameOf, participantId, { allowAbsentActions: false }));

    // 4. Sequelae for this participant
    const overview = Store.listAftermathSequelae();
    const hasSequelae = (overview.sequelae || []).some(row => row.participantId === participantId) ||
      (overview.pending || []).some(row => row.participantId === participantId) ||
      (overview.incidents || []).some(row => row.participantId === participantId && row.needsOpening);
    if (hasSequelae) {
      container.appendChild(renderSequelae(state, participants, nameOf, (prefix, purpose) => healerFields(prefix, purpose, participants), { participantId, allowAbsentActions: false }));
    }

    // 5. Quick action: Lost wounds follow-up if participant is hurt
    const person = participants.find(row => row.id === participantId);
    if (person && Number(person.hp) < Number(person.maxHp)) {
      // « Elle est soignée » : décision du MJ, sans Test ; les critiques gardent leur propre clôture.
      const full = button(`Soigner entièrement (${person.hp} → ${person.maxHp} PV, décision du MJ)`, () => void run(`full-heal-${participantId}`, () => Store.healAftermathFully({ operationId: opId(), expectedRevision: state.revision, participantId })), 'btn-aftermath-full-heal');
      full.title = 'Remet les PV au maximum et clôt les suivis de Blessures perdues hors critique (annulable par ↶).';
      container.appendChild(full);
      container.appendChild(renderLostWounds(state, participants, participantId));
    }

    return container;
  }

  function renderGlobalConvalescence(participants = []) {
    ui.participants = participants;
    let state;
    try { state = Store.getAftermathState(); } catch (cause) {
      const err = node('div', `Registre indisponible : ${cause?.message || cause}`);
      return err;
    }
    const nameOf = id => subjectName(participants, id);
    const container = node('section');
    container.className = 'workspace-aftermath-global';
    container.dataset.aftermathScope = 'global';
    container.setAttribute('aria-label', 'Opérations générales de convalescence');

    container.appendChild(renderProposals(state, participants));
    container.appendChild(renderLostWounds(state, participants));
    container.appendChild(renderDiseases(state, participants, nameOf, null, { allowAbsentActions: false }));
    container.appendChild(renderSequelae(state, participants, nameOf, (prefix, purpose) => healerFields(prefix, purpose, participants), { allowAbsentActions: false }));
    container.appendChild(renderAdvance(state, participants, nameOf));
    return container;
  }

  /**
   * Refonte E2b (CA16, CA20) : arbitrage des séquelles d'un participant absent de la scène, que permettait le panneau
   * « Suites de combat » de Jouer en 3.56.0 (`allowAbsentActions`, mêmes appels au Store). Rend `null` sans séquelle.
   */
  function renderAbsentSequelae(participantId, participants = []) {
    ui.participants = participants;
    let state;
    try { state = Store.getAftermathState(); } catch { return null; }
    const overview = Store.listAftermathSequelae();
    const has = (overview.sequelae || []).some(row => row.participantId === participantId)
      || (overview.pending || []).some(row => row.participantId === participantId)
      || (overview.incidents || []).some(row => row.participantId === participantId && row.needsOpening);
    if (!has) return null;
    return renderSequelae(state, participants, id => subjectName(participants, id), (prefix, purpose) => healerFields(prefix, purpose, participants), { participantId, allowAbsentActions: true });
  }

  /**
   * Refonte E7b (CA16, CA20) : les maladies d'un participant absent de la scène, que permettait le panneau « Suites de combat »
   * de Jouer en 3.56.0 (`allowAbsentActions`, mêmes appels au Store). Rend `null` sans maladie suivie pour ce participant.
   */
  function renderAbsentDiseases(participantId, participants = []) {
    ui.participants = participants;
    let state;
    try { state = Store.getAftermathState(); } catch { return null; }
    if (!(state.diseases || []).some(row => row.participantId === participantId)) return null;
    return renderDiseases(state, participants, id => subjectName(participants, id), participantId, { allowAbsentActions: true });
  }

  return {
    renderReceiptStatus,
    renderParticipantConvalescence,
    renderAbsentSequelae,
    renderAbsentDiseases,
    renderGlobalConvalescence,
    getLastReceipt: () => ui.lastReceipt,
    render(participants = []) {
    ui.participants = participants;
      let state;
      try { state = Store.getAftermathState(); } catch (cause) {
        const panel = node('section'); panel.className = 'workspace-card workspace-aftermath'; panel.setAttribute('aria-label', 'Suivi des séquelles');
        panel.append(node('h3', 'Suivi des séquelles'), node('p', `Registre indisponible : ${cause.message}`)); return panel;
      }
      const nameOf = id => subjectName(participants, id);
      const panel = node('section'); panel.className = 'workspace-card workspace-aftermath'; panel.setAttribute('aria-label', 'Suivi des séquelles et convalescence');
      panel.appendChild(node('h3', 'Séquelles et convalescence'));
      panel.appendChild(renderReceiptStatus());
      const date = aftermathDate(state);
      panel.appendChild(node('p', `Calendrier de convalescence · jour ${date.day} · jour ${date.dayInImperialWeek}/8 de la semaine impériale · origine ${state.calendar.originDay}. Les jours avancés font aussi progresser le temps de campagne.`));

      panel.appendChild(renderAdvance(state, participants, nameOf));
      panel.appendChild(renderProposals(state, participants));
      panel.appendChild(renderLostWounds(state, participants));

      const list = node('div'); list.className = 'workspace-aftermath-incidents';
      if (!state.incidents.length) list.appendChild(node('p', 'Aucun incident enregistré.'));
      for (const incident of state.incidents) {
        list.appendChild(renderIncidentCard(incident, state, participants, nameOf));
      }
      panel.appendChild(list);

      panel.appendChild(renderDiseases(state, participants, nameOf, null, { allowAbsentActions: true }));
      panel.appendChild(renderSequelae(state, participants, nameOf, (prefix, purpose) => healerFields(prefix, purpose, participants), { allowAbsentActions: true }));
      return panel;
    }
  };
}
