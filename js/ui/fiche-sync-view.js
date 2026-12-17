import { ficheSnapshot, matchFiches, planProfileSync, ficheErrorMessage, profileSyncFingerprint, planHealthSync, previewPersistentSync } from '../core/fiche-sync.js';
import { userMessage, userError } from './messages.js';
import { ficheUnavailableReason } from '../core/fiche-source.js';
import { resolveKeyword } from '../core/creature-keywords.js';
import { readOptionalChoices } from '../core/optional-traits.js';
import { mountProfileId } from '../core/mounts.js';
import { FICHE_KEYWORD_TYPES } from '../data/fiche-keyword-types.js';

const shown = value => (value === null || value === undefined || value === '' ? '—' : String(value));
const MISSING = '__introuvable';
const NEW_PROFILE = '__nouveau';
const KEYWORD_TYPE_LABELS = FICHE_KEYWORD_TYPES;
const plural = (count, word) => `${count} ${word}${count > 1 ? 's' : ''}`;
const mountName = (name, label) => (label && label !== name ? `« ${name} » (${label})` : `« ${name} »`);
/**
 * Ligne d'aperçu de la monture déclarée par la fiche (voir planMountSync) ; '' quand rien ne change. `current` : profil `monture-<PJ>` en
 * place (facultatif) ; quand ce profil est reconstruit (espèce changée, ou monture retirée puis redéclarée d'une autre espèce) et qu'il
 * porte des Traits optionnels cochés, la ligne annonce leur retrait (CA23).
 */
export function mountLineOf(mount, current = null) {
  const checked = readOptionalChoices(current);
  const lost = checked.traits.length + checked.attacks.length + checked.armour.length > 0;
  if (mount?.kind === 'replace' && lost)
    return `${mountLineOf(mount)} Ses Traits optionnels cochés sont retirés : le nouveau profil repart sans coche.`;
  if (mount?.kind === 'create' && lost)
    return `${mountLineOf(mount)} Le profil de monture resté en bibliothèque${current?.name ? ` (« ${current.name} »)` : ''} est remplacé : ses Traits optionnels cochés sont retirés, le nouveau profil repart sans coche.`;
  switch (mount?.kind) {
    case 'create': return `Monture : ${mountName(mount.name, mount.label)} déclarée par la fiche (profil créé depuis le bestiaire et lié en combat).`;
    case 'redeclare': return `Monture : ${mountName(mount.name, mount.label)} de nouveau déclarée par la fiche (profil existant réutilisé, image et PV conservés).`;
    case 'rename': return `Monture : renommée ${mountName(mount.toolName, '')} → ${mountName(mount.name, '')} (profil conservé, image et PV inchangés).`;
    case 'replace': return `Monture : remplacée ${mountName(mount.toolName, mount.toolLabel)} → ${mountName(mount.name, mount.label)} (profil reconstruit depuis le bestiaire, image et PV de l’ancienne perdus).`;
    case 'remove': return `Monture : ${mountName(mount.toolName, mount.toolLabel)} retirée du profil, la fiche n’en déclare plus (le profil de la monture reste en bibliothèque).`;
    case 'disagree': return !mount.key ? `Monture : la fiche n’en déclare aucune, l’outil garde ${mountName(mount.toolName, mount.toolLabel)} (la fiche n’a pas changé depuis la dernière lecture).` : `Monture en désaccord : la fiche porte ${mountName(mount.name, mount.label)}, l’outil garde ${mountName(mount.toolName, mount.toolLabel)} (la fiche n’a pas changé depuis la dernière lecture).`;
    default: return '';
  }
}

/**
 * Mise à jour des PJ depuis leurs fiches : connexion, lecture, aperçu des écarts, puis application
 * en un seul geste. `source` ({ getUser, signIn, signOut, fetchAll }) est fourni par l'appelant ;
 * `getContext()` renvoie { profiles } à jour. `hosted` : la fenêtre porte déjà le titre.
 */
export function initFicheSyncView({ mount, hosted = false, source, getContext, callbacks = {},
  avantDeconnexion = async action => { await action(); return true; } } = {}) {
  if (!mount || typeof mount.replaceChildren !== 'function') throw new TypeError('fiche-sync-view nécessite un mount');
  let phase = 'checking';
  let userName = '';
  let error = '';
  let snapshots = [];
  let missing = [];
  let selections = new Map();
  let previewRevision;

  const fail = cause => { error = ficheErrorMessage(cause, { online: globalThis.navigator?.onLine !== false }); };
  const pjs = () => (getContext().profiles || []).filter(profile => profile.kind === 'PJ');
  // Premier import : une fiche sans profil crée un profil PJ vierge, rempli par la synchronisation comme une mise à jour.
  const blankProfile = snapshot => {
    const taken = new Set((getContext().profiles || []).map(row => row.id));
    let id = `pj-${snapshot.charId}`;
    for (let n = 2; taken.has(id); n += 1) id = `pj-${snapshot.charId}-${n}`;
    return { id, name: snapshot.name || snapshot.charId, kind: 'PJ', caracs: {}, skills: [], talents: [], equipment: [], diceLines: [], extensions: {} };
  };
  const profileOf = (selection, charId) => {
    if (selection.profileId !== NEW_PROFILE) return pjs().find(row => row.id === selection.profileId);
    selection.newProfile ??= blankProfile(snapshots.find(row => row.charId === charId) || { charId });
    return selection.newProfile;
  };
  // Entrée transmise à applyFicheSync : la même sert à l'aperçu des persistants et à l'application.
  const entryOf = (charId, selection) => ({ charId, profileId: selection.newProfile && selection.profileId === NEW_PROFILE ? selection.newProfile.id : selection.profileId, ...(selection.profileId === NEW_PROFILE ? { newProfile: selection.newProfile } : {}), snapshot: snapshots.find(item => item.charId === charId), links: selection.links, convert: selection.convert, equipmentLinks: selection.equipmentLinks, adoptActions: selection.adoptActions, adoptPersistents: [...(selection.adoptPersistents || [])], replaceAssociation: selection.replaceAssociation === true });
  const draftOf = () => { const context = getContext(); return { reserve: context.profiles || [], persistentCharacters: context.persistentCharacters || [], encounters: context.encounters || [], combat: { participants: context.participants || [] } }; };

  async function check() {
    phase = 'checking'; render();
    try {
      const user = await source.getUser();
      if (!user) { phase = 'signin'; render(); return; }
      userName = user.name;
      await load();
    } catch (cause) { fail(cause); phase = 'signin'; render(); }
  }

  async function signIn() {
    error = ''; phase = 'checking'; render();
    try { userName = (await source.signIn()).name; await load(); }
    catch (cause) { fail(cause); phase = 'signin'; render(); }
  }

  async function load() {
    phase = 'loading'; error = ''; render();
    try {
      const fetched = await source.fetchAll();
      snapshots = fetched.filter(item => item.data).map(item => ficheSnapshot(item.charId, item.data, item.metadata));
      missing = fetched.filter(item => !item.data).map(item => `${item.charId} (${ficheUnavailableReason(item, ficheErrorMessage)})`);
      previewRevision = getContext().revision;
      const matches = matchFiches(snapshots, getContext().profiles || []);
      const noPj = !pjs().length;
      selections = new Map(snapshots.map(snapshot => [snapshot.charId, { profileId: matches[snapshot.charId] || (noPj ? NEW_PROFILE : undefined), links: {}, convert: {}, equipmentLinks: {}, adoptActions: {}, adoptPersistents: [], replaceAssociation: false, fingerprint: null }]));
      phase = 'preview';
    } catch (cause) { fail(cause); phase = 'signin'; }
    render();
  }

  function button(text, handler, className = '') {
    const node = document.createElement('button'); node.type = 'button'; node.textContent = text;
    if (className) node.className = className;
    node.dataset.key = text.split(' ')[0];
    node.addEventListener('click', handler);
    return node;
  }

  function labelled(text, control) {
    const label = document.createElement('label'); label.append(`${text} `, control);
    return label;
  }

  function diffLine(label, from, to) {
    const item = document.createElement('li'); item.textContent = `${label} : ${shown(from)} → ${shown(to)}`;
    return item;
  }

  // Détail nommé de ce que la synchronisation écrit sur le profil (même calcul que planProfileSync → applyFicheSync).
  function detailList(details) {
    const list = document.createElement('ul'); list.className = 'fiche-sync-details';
    const line = text => { const item = document.createElement('li'); item.textContent = text; list.appendChild(item); };
    if (details?.movement) line(`Mouvement : ${shown(details.movement.old)} → ${shown(details.movement.new)}`);
    for (const counter of details?.counters || []) line(`${counter.label} : ${shown(counter.old)} → ${shown(counter.new)}`);
    for (const [key, label] of [['talents', 'Talents'], ['equipment', 'Objets']]) {
      if (details?.[key]?.added.length) line(`${label} ajoutés : ${details[key].added.join(', ')}`);
      if (details?.[key]?.removed.length) line(`${label} retirés : ${details[key].removed.join(', ')}`);
    }
    return list;
  }

  // Persistants modifiés (calculés en appliquant sur une copie) et homonymes sans lien à rattacher explicitement.
  function appendPersistents(card, snapshot, selection) {
    const entry = entryOf(snapshot.charId, selection);
    const preview = previewPersistentSync(draftOf(), entry);
    const info = document.createElement('p'); info.className = 'fiche-sync-persistents';
    info.textContent = preview.blocked ? 'Personnages persistants : aucun tant que l’application est bloquée.'
      : preview.changed.length ? `Personnages persistants modifiés : ${preview.changed.map(row => row.name || row.id).join(', ')}.` : 'Aucun personnage persistant modifié.';
    card.appendChild(info);
    for (const row of preview.proposed) {
      const check = document.createElement('input'); check.type = 'checkbox'; check.dataset.key = `persistant:${snapshot.charId}:${row.id}`;
      check.checked = (selection.adoptPersistents || []).includes(row.id);
      check.addEventListener('change', () => {
        const chosen = new Set(selection.adoptPersistents || []);
        if (check.checked) chosen.add(row.id); else chosen.delete(row.id);
        selection.adoptPersistents = [...chosen]; render();
      });
      card.appendChild(labelled(`Rattacher à cette fiche le personnage persistant « ${row.name} » (même nom, aucun lien enregistré)`, check));
    }
  }

  function entryCard(snapshot) {
    const selection = selections.get(snapshot.charId);
    const card = document.createElement('article'); card.className = 'import-text-profile fiche-sync-entry';
    const title = document.createElement('h3'); title.className = 'combatant-name'; title.textContent = `${snapshot.name || snapshot.charId} (${snapshot.charId})`; card.appendChild(title);

    const choose = document.createElement('select');
    choose.append(new Option('Ignorer cette fiche', ''));
    pjs().forEach(profile => choose.append(new Option(profile.name, profile.id)));
    choose.append(new Option('Créer un nouveau profil PJ', NEW_PROFILE));
    choose.dataset.key = `profil:${snapshot.charId}`;
    choose.value = selection.profileId || '';
    choose.addEventListener('change', () => { selection.profileId = choose.value || null; selection.links = {}; selection.convert = {}; selection.equipmentLinks = {}; selection.adoptActions = {}; selection.adoptPersistents = []; selection.replaceAssociation = false; selection.fingerprint = null; render(); });
    card.appendChild(labelled('Profil à mettre à jour', choose));

    const profile = profileOf(selection, snapshot.charId);
    if (!profile) {
      const none = document.createElement('p'); none.className = 'muted';
      none.textContent = pjs().length ? 'Aucun profil PJ ne correspond : fiche ignorée tant qu’aucun profil n’est choisi.' : 'Aucun profil : la réserve ne contient pas de PJ.';
      card.appendChild(none);
      return card;
    }
    const plan = planProfileSync(snapshot, profile, { ...selection, library: getContext().profiles });
    selection.fingerprint ??= plan.precondition.profileFingerprint;
    const sourceInfo = document.createElement('p'); sourceInfo.className = 'muted';
    sourceInfo.textContent = `${selection.newProfile ? `Un profil PJ « ${profile.name} » sera créé dans la bibliothèque. ` : ''}Source : fiche ${snapshot.charId} · révision ${snapshot.source?.revision ?? 'non fournie'}.`;
    card.appendChild(sourceInfo);
    if (profile.extensions?.ficheId && profile.extensions.ficheId !== snapshot.charId) {
      const previousId = profile.extensions.ficheId;
      const notice = document.createElement('p'); notice.className = 'error';
      notice.textContent = `Ce profil est lié à la fiche ${previousId}. Le remplacement par ${snapshot.charId} actualise ses caractéristiques et les collections valides ci-dessous, et retire les actions de l’ancien équipement remplacé. Les données absentes ou invalides et les actions locales sont conservées.`;
      card.appendChild(notice);
      const confirm = document.createElement('input'); confirm.type = 'checkbox'; confirm.dataset.key = `replace:${snapshot.charId}`; confirm.checked = selection.replaceAssociation === true;
      confirm.addEventListener('change', () => { selection.replaceAssociation = confirm.checked; render(); });
      card.appendChild(labelled(`Je confirme le remplacement de la fiche ${previousId} par ${snapshot.charId}`, confirm));
    }
    const labels = { mount: 'Monture', keywords: 'Mots-clés', skills: 'Compétences', talents: 'Talents', equipment: 'Équipement', spells: 'Sorts (consultation)', prayers: 'Prières (consultation)' };
    const collections = document.createElement('ul');
    Object.entries(plan.collections || {}).forEach(([key, diff]) => {
      const row = document.createElement('li');
      row.textContent = `${labels[key] || key} : ${diff.coverage === 'present' ? `${diff.added.length} ajout(s), ${diff.changed.length} modification(s), ${diff.removed.length} retrait(s)` : `source ${diff.coverage === 'invalid' ? 'invalide' : 'absente'}, données précédentes conservées`}`;
      collections.appendChild(row);
    });
    card.appendChild(collections);
    card.appendChild(detailList(plan.details));
    appendPersistents(card, snapshot, selection);
    if (snapshot.familiars?.length || snapshot.keywordTargets?.length) {
      const declared = document.createElement('p'); declared.className = 'muted';
      declared.textContent = [snapshot.familiars?.length ? `Familiers : ${snapshot.familiars.map(row => row.name).join(', ')} (profils créés et liés en combat)` : '',
        snapshot.keywordTargets?.length ? `Mots-clés : ${snapshot.keywordTargets.map(row => `${KEYWORD_TYPE_LABELS[row.id] || row.id} (${resolveKeyword(row.target)?.nameFr || row.target})`).join(', ')}` : ''].filter(Boolean).join(' · ');
      card.appendChild(declared);
    }
    const mountLine = mountLineOf(plan.mount, (getContext().profiles || []).find(row => row.id === mountProfileId(profile.id)));
    if (mountLine) { const info = document.createElement('p'); info.dataset.key = `monture:${snapshot.charId}`; info.textContent = mountLine; card.appendChild(info); }
    const active = (getContext().participants || []).filter(row => row.profileId === profile.id || row.extensions?.ficheId === snapshot.charId);
    active.forEach(row => {
      const health = planHealthSync(row, snapshot.woundsMax);
      const info = document.createElement('p');
      info.textContent = `${row.name} en scène : ${health.old}/${health.oldMax ?? '?'} → ${health.new}/${health.newMax ?? '?'} PV (blessures subies conservées).`;
      card.appendChild(info);
    });
    if (plan.protection?.new) {
      const info = document.createElement('p');
      info.textContent = `PA : ${Object.entries(plan.protection.new).map(([key, ap]) => `${({head:'Tête',body:'Corps',rightArm:'Bras D',leftArm:'Bras G',rightLeg:'Jambe D',leftLeg:'Jambe G'})[key] || key} ${ap}`).join(' · ')}. Boucliers séparés.`;
      card.appendChild(info);
    }
    for (const warning of plan.warnings || []) {
      const info = document.createElement('p'); info.className = 'error';
      info.textContent = `À vérifier : ${labels[warning.field] || warning.field || 'fiche'} — ${warning.message || warning.code || 'donnée non reconnue'}.`;
      card.appendChild(info);
    }
    if (plan.equipmentActions?.length) {
      const heading = document.createElement('h4'); heading.textContent = 'Actions issues des armes et boucliers'; card.appendChild(heading);
      for (const action of plan.equipmentActions) {
        const item = document.createElement('div'); item.className = 'fiche-sync-actions';
        const skill = document.createElement('select'); skill.dataset.key = `equipment:${action.key}`;
        skill.append(new Option('Compétence à choisir — action indisponible', ''));
        snapshot.skills.filter(entry => Number.isFinite(entry.total) && entry.status !== 'open').forEach(entry => skill.append(new Option(`${entry.name} (${entry.total})`, entry.id || entry.name)));
        const selected = snapshot.skills.find(entry => entry.name === action.skill);
        skill.value = selected?.id || action.skill || '';
        skill.addEventListener('change', () => { selection.equipmentLinks[action.key] = skill.value; render(); });
        item.append(labelled(`${action.name} (${action.change})`, skill));
        if (action.requiresLink && action.proposed) item.appendChild(button(`Confirmer ${action.proposed}`, () => { selection.equipmentLinks[action.key] = action.proposed; render(); }));
        if (action.change === 'added' || action.change === 'adopted') {
          const adopt = document.createElement('select'); adopt.dataset.key = `adopt:${action.key}`;
          adopt.append(new Option('Créer une action distincte', ''));
          action.adoptCandidates.forEach(candidate => adopt.append(new Option(`Remplacer l’action locale : ${candidate.name}`, candidate.id)));
          adopt.value = selection.adoptActions[action.key] || '';
          adopt.addEventListener('change', () => { selection.adoptActions[action.key] = adopt.value; render(); });
          item.append(labelled('Rapprochement explicite', adopt));
        }
        card.appendChild(item);
      }
    }
    if (plan.removedActions?.length) { const info = document.createElement('p'); info.textContent = `Actions source retirées : ${plan.removedActions.map(row => row.name).join(', ')}.`; card.appendChild(info); }

    const changes = document.createElement('ul'); changes.className = 'fiche-sync-diff';
    plan.caracs.filter(item => item.changed).forEach(item => changes.appendChild(diffLine(item.key, item.old, item.new)));
    if (String(plan.initiative.old) !== String(plan.initiative.new)) changes.appendChild(diffLine('Initiative', plan.initiative.old, plan.initiative.new));
    if (!plan.hp.computable) changes.appendChild(diffLine('PV max', plan.health.oldMax, 'non calculable (données de santé incomplètes) : inchangé'));
    else if (String(plan.health.oldMax) !== String(plan.health.newMax)) changes.appendChild(diffLine('PV max', plan.health.oldMax, plan.health.newMax));
    if (changes.children.length) card.appendChild(changes);
    const unchanged = plan.caracs.filter(item => !item.changed).length;
    const summary = document.createElement('p'); summary.className = 'muted';
    summary.textContent = [changes.children.length ? '' : 'Caractéristiques, initiative et PV max à jour.', unchanged ? `${plural(unchanged, 'caractéristique')} inchangée${unchanged > 1 ? 's' : ''}.` : ''].filter(Boolean).join(' ');
    if (summary.textContent) card.appendChild(summary);

    if (plan.actions.length) {
      const heading = document.createElement('h4'); heading.textContent = 'Actions'; card.appendChild(heading);
      const list = document.createElement('ul'); list.className = 'fiche-sync-actions';
      plan.actions.forEach(action => {
        const item = document.createElement('li');
        const skill = document.createElement('select');
        if (action.missing) skill.append(new Option(`Compétence « ${action.missing} » introuvable dans la fiche`, MISSING));
        skill.append(new Option('Aucune compétence', ''));
        snapshot.skills.filter(entry => Number.isFinite(entry.total) && entry.status !== 'open').forEach(entry => skill.append(new Option(`${entry.name} (${entry.total})`, entry.name)));
        skill.value = action.missing ? MISSING : action.skill;
        skill.dataset.key = `skill:${snapshot.charId}:${action.id}`;
        skill.addEventListener('change', () => { if (skill.value === MISSING) delete selection.links[action.id]; else selection.links[action.id] = skill.value; render(); });
        item.append(labelled(`${action.name || 'Action sans nom'} — compétence`, skill));
        const result = document.createElement('span'); result.className = 'muted';
        result.textContent = action.missing
          ? ` jet ${shown(action.oldBase)} conservé, lien « ${action.missing} » conservé : choisissez une compétence pour le remplacer`
          : action.skill
          ? ` jet ${shown(action.oldBase)}${action.baseChanged ? ` → ${action.newBase}` : ' (inchangé)'}${action.proposed ? ' · lien proposé' : ''}`
          : ` jet ${shown(action.oldBase)} conservé`;
        item.appendChild(result);
        if (action.proposed && !action.confirmed) item.appendChild(button(`Confirmer ${action.proposed}`, () => { selection.links[action.id] = action.proposed; render(); }));
        if (action.damage) {
          const check = document.createElement('input'); check.type = 'checkbox'; check.dataset.key = `degats:${snapshot.charId}:${action.id}`; check.checked = action.damage.enabled;
          check.addEventListener('change', () => { selection.convert[action.id] = check.checked; render(); });
          const label = document.createElement('label'); label.append(check, ` Dégâts fixes ${action.damage.from} → ${action.damage.formula} (suit la Force)`);
          item.appendChild(label);
        }
        list.appendChild(item);
      });
      card.appendChild(list);
    }
    return card;
  }

  function render() {
    // Le rendu reconstruit tout : le focus revient au contrôle équivalent (repéré par data-key).
    const focusKey = mount.contains(document.activeElement) ? document.activeElement.dataset?.key : null;
    mount.replaceChildren();
    const root = document.createElement('section'); root.className = 'fiche-sync-view'; root.setAttribute('aria-label', 'Mettre à jour les PJ');
    if (!hosted) { const title = document.createElement('h2'); title.textContent = 'Mettre à jour les PJ'; root.appendChild(title); }
    if (error) { const alert = document.createElement('p'); alert.className = 'error'; alert.setAttribute('role', 'alert'); alert.textContent = error; root.appendChild(alert); }
    const actions = document.createElement('div'); actions.className = 'actions';
    if (phase === 'checking' || phase === 'loading') {
      const status = document.createElement('p'); status.className = 'muted'; status.setAttribute('role', 'status');
      status.textContent = phase === 'checking' ? 'Vérification de la connexion…' : 'Lecture des fiches…';
      root.appendChild(status);
    } else if (phase === 'signin') {
      const help = document.createElement('p'); help.textContent = 'Les fiches sont lues dans l’application des joueurs : connectez-vous avec le compte Google du MJ.';
      root.appendChild(help);
      actions.appendChild(button('Connexion Google (fiches)', signIn));
    } else {
      const who = document.createElement('p'); who.className = 'muted'; who.textContent = `Connecté : ${userName}`; root.appendChild(who);
      const scope = document.createElement('p'); scope.className = 'muted';
      scope.textContent = 'La bibliothèque et les PJ déjà en combat seront mis à jour. Les blessures subies sont conservées : les PV actuels suivent la variation du maximum. Les états et le tour en cours sont conservés. Talents et magie restent consultables sans nouvelle automatisation.';
      root.appendChild(scope);
      snapshots.forEach(snapshot => root.appendChild(entryCard(snapshot)));
      if (missing.length) { const absent = document.createElement('p'); absent.className = 'muted'; absent.textContent = `Fiche absente : ${missing.join(', ')}.`; root.appendChild(absent); }
      const chosen = [...selections.entries()].filter(([, selection]) => selection.profileId);
      const unconfirmedReplacement = chosen.some(([charId, selection]) => { const profile = profileOf(selection, charId); return profile?.extensions?.ficheId && profile.extensions.ficheId !== charId && selection.replaceAssociation !== true; });
      const arbitrationRequired = chosen.some(([charId, selection]) => {
        const profile = profileOf(selection, charId);
        const snapshot = snapshots.find(row => row.charId === charId);
        return profile && snapshot && planProfileSync(snapshot, profile, selection).warnings.some(warning => warning.code === 'moved-instance-arbitration-required');
      });
      const duplicate = chosen.length !== new Set(chosen.map(([charId, selection]) => profileOf(selection, charId)?.id)).size;
      const adoptions = chosen.flatMap(([,selection]) => Object.values(selection.adoptActions || {}).filter(Boolean));
      const duplicateAdoption = adoptions.length !== new Set(adoptions).size;
      if (duplicateAdoption) { const warn = document.createElement('p'); warn.className='error';warn.setAttribute('role','alert');warn.textContent='Une action locale ne peut remplacer qu’une seule action source. Changez le rapprochement.';root.appendChild(warn); }
      if (duplicate) { const warn = document.createElement('p'); warn.className = 'error'; warn.setAttribute('role', 'alert'); warn.textContent = 'Deux fiches visent le même profil : changez l’une des deux.'; root.appendChild(warn); }
      if (arbitrationRequired) { const warn = document.createElement('p'); warn.className = 'error'; warn.setAttribute('role', 'alert'); warn.textContent = 'Synchronisation suspendue : les IDs ne permettent pas d’identifier sûrement les exemplaires déplacés. Corrigez ou arbitrez les objets dans la fiche, puis relisez-la.'; root.appendChild(warn); }
      const apply = button(chosen.length ? `Appliquer (${plural(chosen.length, 'fiche')})` : 'Appliquer', async () => {
        apply.disabled = true;
        try {
          const context = getContext();
          if (previewRevision !== undefined && context.revision !== previewRevision) throw userError('La séance a changé depuis l’aperçu. Relisez les fiches avant d’appliquer.');
          for (const [charId, selection] of chosen) {
            if (selection.profileId === NEW_PROFILE) continue;
            const profile = (context.profiles || []).find(row => row.id === selection.profileId);
            if (!profile || profileSyncFingerprint(profile) !== selection.fingerprint) throw userError('Un profil a changé depuis l’aperçu. Relisez les fiches.');
            if (profile.extensions?.ficheId && profile.extensions.ficheId !== charId && selection.replaceAssociation !== true) throw userError('Confirmez le remplacement de la fiche avant d’appliquer.');
          }
          const fresh = await source.fetchAll();
          for (const [charId] of chosen) {
            const current = fresh.find(row => row.charId === charId);
            const previous = snapshots.find(row => row.charId === charId);
            if (!current?.data || ficheSnapshot(charId, current.data, current.metadata).source.fingerprint !== previous.source.fingerprint) throw userError('Une fiche a changé ou est injoignable. Relisez les fiches avant d’appliquer.');
          }
          if (previewRevision !== undefined && getContext().revision !== previewRevision) throw userError('La séance a changé pendant la relecture. Relisez les fiches avant d’appliquer.');
          for (const [, selection] of chosen) {
            if (selection.profileId === NEW_PROFILE) continue;
            const profile = (getContext().profiles || []).find(row => row.id === selection.profileId);
            if (!profile || profileSyncFingerprint(profile) !== selection.fingerprint) throw userError('Un profil a changé pendant la relecture. Relisez les fiches.');
          }
          // Familiers de la fiche : profils types du bestiaire chargés avant l'application (vierges si le chargement échoue).
          const familiarProfiles = new Map();
          for (const [charId] of chosen) {
            const familiars = snapshots.find(item => item.charId === charId)?.familiars || [];
            familiarProfiles.set(charId, familiars.length ? await Promise.resolve(callbacks.familiarProfiles?.(familiars)).catch(() => ({})) || {} : {});
          }
          // Monture de la fiche (création ou remplacement) : profil type du bestiaire chargé avant l'application ; sans lui, on n'applique pas.
          const mountTemplates = new Map();
          for (const [charId, selection] of chosen) {
            const snapshot = snapshots.find(item => item.charId === charId), profile = profileOf(selection, charId);
            if (!planProfileSync(snapshot, profile, { ...selection, library: getContext().profiles }).mount.build) continue;
            const template = await Promise.resolve(callbacks.mountProfile?.(snapshot.mount.key)).catch(() => null);
            if (!template) throw userError('Profil de la monture introuvable dans le bestiaire : réessayez.');
            mountTemplates.set(charId, template);
          }
          await callbacks.onApply?.(chosen.map(([charId, selection]) => ({ ...entryOf(charId, selection), familiarProfiles: familiarProfiles.get(charId), mountTemplate: mountTemplates.get(charId), expectedProfileFingerprint: selection.fingerprint })), { expectedLocalRevision: previewRevision });
        } catch (cause) { error = userMessage(cause, 'Mise à jour non appliquée : réessayez.'); render(); }
      });
      apply.disabled = !chosen.length || duplicate || duplicateAdoption || unconfirmedReplacement || arbitrationRequired;
      actions.append(apply, button('Relire les fiches', load, 'ghost'), button('Déconnexion', async () => {
        try {
          if (!await avantDeconnexion(() => source.signOut())) return;
          error = '';
        } catch (cause) { fail(cause); return; }
        userName = ''; phase = 'signin'; render();
      }, 'ghost'));
    }
    actions.appendChild(button('Fermer', () => callbacks.onCancel?.(), 'ghost'));
    root.appendChild(actions); mount.appendChild(root);
    if (focusKey) mount.querySelector(`[data-key="${CSS.escape(focusKey)}"]`)?.focus();
  }

  return { render, start: check };
}
