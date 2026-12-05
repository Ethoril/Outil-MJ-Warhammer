/**
 * Page de L'Ombre du Seigneur Démon (lot O8 du chantier multi-jeux), sur le modèle de la page Cthulhu.
 *
 * L'interface (navigateur seulement) s'appuie sur la séance du jeu (`./seance.js` : état, historique
 * annuler / rétablir, sauvegarde, fichiers) et sur le moteur pur (`./rencontre.js`) sondé par
 * `sondeAction` (`./saisie-des.js`) pour afficher exactement les cases de dés de chaque action ;
 * chaque case a son bouton « Lancer » (`tirerCase`) et les valeurs saisies alimentent un
 * `fournisseurStrict` : aucun jet n'est tiré au hasard par la page.
 *
 * Imports : uniquement `ombre/` et les modules communs du chapeau (liste gardée par
 * tests/unit/chapeau/modules-communs.test.mjs). Rien de Warhammer, de Cthulhu ni d'Imperium.
 */
import { participantCamp } from '../js/core/participant-camp.js';
import { MAP_LINK_CHANNEL, MAP_LINK_PING_MS } from '../js/core/map-link-protocol.js';
import { initSelecteurJeu } from '../js/ui/selecteur-jeu.js';
import { initThemeManager } from '../js/ui/theme.js';
import { renderMapLinkIndicator, renderMapLinkPending } from '../js/ui/map-link-indicator.js';
import { creerSeance } from './seance.js';
import * as R from './rencontre.js';
import { sondeAction, fournisseurStrict, tirerCase, validerEntier } from './saisie-des.js';
import { ajouterProfil, supprimerProfil, normaliserProfil, valeursDerivees, KINDS } from './profils.js';
import { AFFLICTIONS, ARMURES, ATTRIBUTS } from './regles.js';
import { traditionDe } from './magie.js';
import { creerLiaisonCarte } from './projection-carte.js';
import { SORTS_LDB } from './donnees/sorts-ldb.js';
import { ARMES_LDB } from './donnees/armes-ldb.js';
import { BESTIAIRE_LDB } from './donnees/bestiaire-ldb.js';

const LIBELLE_KIND = { PJ: 'PJ', PNJ: 'PNJ', CREATURE: 'Créature' };
const LIBELLE_ATTR = { force: 'Force', agilite: 'Agilité', intellect: 'Intellect', volonte: 'Volonté' };
const ATTRIBUTS_TEST = [...ATTRIBUTS, 'perception'];
const ETAT_LIB = { actif: 'actif', mort: 'mort', 'hors-de-combat': 'hors de combat', agonise: 'agonise', inconscient: 'inconscient', retabli: 'rétabli' };
const PHASE_LIB = {
  'rapide-pj': 'tours rapides des PJ',
  'rapide-mj': 'tours rapides du MJ',
  'lent-pj': 'tours lents des PJ',
  'lent-mj': 'tours lents du MJ',
  'fin-de-round': 'fin de round'
};
const LIBELLE_LIVRE = { LDB: 'Livre de base' };
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

function lancerInterface() {
  const $ = sel => document.querySelector(sel);
  const ui = { onglet: 'preparer', edition: null, compo: {}, versions: false };
  let seance = null;
  let carte = null;
  let delaiMessage = null;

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
   * Bouton « Lancer » ajouté juste après chaque case de dé (`input[data-champ-des]`, attribut `data-des`) :
   * au clic, la case reçoit la valeur tirée par `tirerCase` puis les événements `input` et `change` sont
   * déclenchés, comme une saisie clavier (les cases suivantes apparaissent alors normalement). Le bouton ne
   * valide aucune action : le MJ clique ensuite sur le bouton de l'action. `aria-label` « Lancer (<dé>) ».
   */
  function ajouterBoutonsLancer(root) {
    for (const input of root?.querySelectorAll?.('input[data-champ-des]') || []) {
      if (input.dataset.boutonLancer) continue;
      const des = input.dataset.des;
      if (!des) continue;
      input.dataset.boutonLancer = '1';
      const libelle = input.getAttribute('aria-label') || input.closest('label')?.textContent?.trim() || des;
      const bouton = document.createElement('button');
      bouton.type = 'button';
      bouton.className = 'bouton-lancer';
      bouton.textContent = 'Lancer';
      bouton.setAttribute('aria-label', `Lancer (${des})`);
      bouton.title = libelle;
      bouton.addEventListener('click', () => {
        input.value = String(tirerCase(des));
        input.dispatchEvent(new Event('input', { bubbles: true }));
        input.dispatchEvent(new Event('change', { bubbles: true }));
      });
      input.insertAdjacentElement('afterend', bouton);
    }
  }

  /** Refus de validation : message en français, `aria-invalid` et focus sur le premier champ en défaut, aucun tirage. */
  function bloquerSaisie(el, texte) {
    for (const e of document.querySelectorAll('[aria-invalid="true"]')) e.removeAttribute('aria-invalid');
    if (el) { el.setAttribute('aria-invalid', 'true'); el.focus(); }
    message(texte, 'erreur');
  }

  // --- Actions du moteur ------------------------------------------------------------------------------------------------

  const rencontre = () => seance.etat.rencontre;

  function agir(type, fn, des = null) {
    const r = seance.agir(type, fn, des);
    if (r.erreur) message(`Impossible : ${r.erreur.message}`, 'erreur');
    rendre();
    return r;
  }

  /** Action sur la rencontre en cours ; une ligne d'erreur ajoutée au journal par le moteur s'affiche aussi en message. */
  function surRencontre(type, fn, des = null) {
    const avant = rencontre()?.journal.length ?? 0;
    const r = agir(type, etat => {
      const suiv = fn(etat.rencontre, des);
      return suiv === etat.rencontre ? etat : { ...etat, rencontre: suiv };
    }, des);
    const derniere = rencontre()?.journal.at(-1);
    if (r.change && derniere?.type === 'erreur' && (rencontre()?.journal.length ?? 0) > avant) message(derniere.texte, 'erreur');
    return r;
  }

  /** Exécute l'action du moteur demandée par la sonde, avec les signatures exactes du moteur. */
  function executerMoteur(s, requete, des) {
    const { action, params = {} } = requete;
    switch (action) {
      case 'attaquer': return R.attaquer(s, params, des);
      case 'testAttribut': return R.testAttribut(s, params, des);
      case 'lancerSortEnCombat': return R.lancerSortEnCombat(s, params, des);
      case 'gagnerFolieEnCombat': return R.gagnerFolieEnCombat(s, params, des);
      case 'gagnerCorruptionEnCombat': return R.gagnerCorruptionEnCombat(s, params, des);
      case 'testerConcentration': return R.testerConcentration(s, params, des);
      case 'finirRound': return R.finirRound(s, des);
      case 'commencerCombat': return R.commencerCombat(s, des);
      case 'lancerDegats': return R.lancerDegats(s, params, des);
      case 'premiereVue': return R.premiereVue(s, params, des);
      case 'stabiliser': return R.stabiliser(s, params, des);
      default: throw new RangeError(`Action inconnue : ${action}.`);
    }
  }

  /** Saisies déjà entrées dans une zone de dés, rangées par file comme le fournisseur strict les consomme. */
  function lireSaisiesZone(zone) {
    const saisies = { d20: [], d6: [], d3: [], lancers: [] };
    for (const el of zone?.querySelectorAll('input[data-champ-des]') ?? []) {
      const v = String(el.value ?? '').trim();
      if (v === '') continue;
      const n = Number(v);
      if (!Number.isFinite(n)) continue;
      const t = el.dataset.champDes;
      if (t === 'd20') saisies.d20.push(n);
      else if (t === 'd6') saisies.d6.push(n);
      else if (t === 'd3') saisies.d3.push(n);
      else saisies.lancers.push(n);
    }
    return saisies;
  }

  /**
   * Joue une action du moteur avec les dés saisis dans `zone` : la sonde dit quels dés l'action demande
   * (avec les valeurs déjà saisies consommées dans l'ordre) ; toute case vide ou invalide bloque l'action
   * (message en français, `aria-invalid`, aucun tirage, journal inchangé), sinon l'action est jouée avec un
   * `fournisseurStrict` alimenté par les cases, dans l'ordre.
   */
  function jouerActionSondee(type, requete, zone) {
    const r = rencontre();
    if (!r || !requete) return { change: false };
    const inputs = [...(zone?.querySelectorAll('input[data-champ-des]') ?? [])];
    const sonde = sondeAction(r, requete, lireSaisiesZone(zone));
    const files = { d20: [], d6: [], d3: [], lancers: [] };
    for (let i = 0; i < sonde.champs.length; i++) {
      const c = sonde.champs[i];
      const el = inputs[i] ?? null;
      const [min, max] = c.type === 'd20' ? [1, 20] : c.type === 'd6' ? [1, 6] : c.type === 'd3' ? [1, 3] : [0, Infinity];
      // le libellé du message reprend l’expression du dé (« d20 », « 1d6 + 2 »…) pour nommer la case refusée
      const libelle = c.libelle.includes(`(${c.des})`) ? c.libelle : `${c.libelle} (${c.des})`;
      const res = el
        ? validerEntier(el.value, { min, max, libelle })
        : { ok: false, el: null, message: `${libelle} : case de dé introuvable.` };
      if (!res.ok) { bloquerSaisie(res.el, res.message); return { change: false, erreur: null }; }
      files[c.type === 'lancer' ? 'lancers' : c.type].push(res.valeur);
    }
    return surRencontre(type, (s, d) => executerMoteur(s, requete, d), fournisseurStrict(files));
  }

  // --- Zones de dés -----------------------------------------------------------------------------------------------------

  /** Requête sondée d'un formulaire d'action (`data-form`) du panneau « Action » ou de la section « Round ». */
  function requeteDeForm(fs) {
    const r = rencontre();
    const a = r?.actif ? R.participant(r, r.actif) : null;
    const val = (fs, sel) => fs?.querySelector(sel)?.value;
    switch (fs?.dataset.form) {
      case 'phase':
        if (!r) return null;
        return r.round ? { action: 'finirRound' } : { action: 'commencerCombat' };
      case 'attaque': {
        if (!a) return null;
        const cibleId = val(fs, '#attaque-cible');
        if (!cibleId) return null;
        return { action: 'attaquer', params: { attaquantId: a.id, cibleId, attaque: Number(val(fs, '#attaque-num') ?? 0) } };
      }
      case 'test':
        if (!a) return null;
        return { action: 'testAttribut', params: { id: a.id, attribut: val(fs, '#test-attribut') ?? 'force' } };
      case 'sort': {
        if (!a) return null;
        const sid = val(fs, '#sort-id');
        const sort = SORTS_LDB.find(s => s.id === sid);
        if (!sort) return null;
        const cibleId = val(fs, '#sort-cible') || null;
        return { action: 'lancerSortEnCombat', params: { lanceurId: a.id, sort, cibleId } };
      }
      case 'degats': {
        const cibleId = val(fs, '#degats-cible');
        const expression = String(val(fs, '#degats-expression') ?? '').trim();
        if (!cibleId || !expression) return null;
        return { action: 'lancerDegats', params: { cibleId, expression } };
      }
      case 'folie': {
        const id = val(fs, '#folie-cible') ?? a?.id;
        if (!id) return null;
        return { action: 'gagnerFolieEnCombat', params: { id, gain: Number(val(fs, '#folie-gain') ?? 1) } };
      }
      case 'corruption': {
        const id = val(fs, '#corruption-cible') ?? a?.id;
        if (!id) return null;
        return { action: 'gagnerCorruptionEnCombat', params: { id, gain: Number(val(fs, '#corruption-gain') ?? 1) } };
      }
      case 'premiere-vue': {
        if (!a) return null;
        const src = val(fs, '#pv-source');
        if (!src) return null;
        return { action: 'premiereVue', params: { id: a.id, sourceIds: [src] } };
      }
      default: return null;
    }
  }

  /**
   * (Re)dessine la zone de dés d'un formulaire : sonde du moteur sur copie avec les saisies courantes,
   * une case par dé demandé (libellé français de la sonde, « Avantage »/« Désavantage » pour les d6),
   * valeurs déjà saisies conservées, bouton « Lancer » à côté de chaque case.
   */
  function rendreZoneDes(zone, requete, prefix) {
    if (!zone) return;
    const r = rencontre();
    if (!r || !requete) { zone.innerHTML = ''; return; }
    let sonde;
    try { sonde = sondeAction(r, requete, lireSaisiesZone(zone)); } catch (erreur) {
      zone.innerHTML = `<p><small>${esc(erreur.message)}</small></p>`;
      return;
    }
    const valeurs = new Map([...zone.querySelectorAll('input[data-champ-des]')].map(el => [el.dataset.cle, el.value]));
    zone.innerHTML = sonde.champs.length
      ? sonde.champs.map((c, i) => `<label>${esc(c.libelle)} <input type="number" class="dice-inline" id="${prefix}-${i}" data-champ-des="${esc(c.type)}" data-des="${esc(c.des)}" data-cle="${esc(c.cle)}" value="${esc(valeurs.get(c.cle) ?? '')}" inputmode="numeric" aria-label="${esc(c.libelle)}"></label>`).join('')
      : '<p><small>Aucun dé à saisir pour cette action.</small></p>';
    ajouterBoutonsLancer(zone);
  }

  /** Sonde la zone de dés d'un formulaire (attaque, test, sort, round…). */
  function majZoneForm(fs) {
    const zone = fs?.querySelector('[data-des-zone]');
    if (!zone) return;
    rendreZoneDes(zone, requeteDeForm(fs), fs.dataset.form);
  }

  // --- Rendu : préparer -----------------------------------------------------------------------------------------------

  /** « Épée (mêlée) +5 (1d6 + 2) », une attaque par ligne, format du livre (p. 217). */
  function lireAttaques(texte) {
    const attaques = [];
    for (const ligne of String(texte ?? '').split(/\r?\n/)) {
      const t = ligne.trim();
      if (!t) continue;
      const m = t.match(/^(.*?)\s*\(([^)]*)\)\s*(.*)$/s);
      if (!m || !m[1].trim()) throw new RangeError(`Attaque illisible : « ${t} » (forme attendue : « Nom (mêlée) +5 (1d6 + 2) »).`);
      const nom = m[1].trim();
      const typeTexte = m[2].trim();
      const reste = m[3].trim();
      const type = /m[êe]l[ée]e/i.test(typeTexte) ? 'melee' : 'distance';
      const portee = /courte/i.test(typeTexte) ? 'courte' : /moyenne/i.test(typeTexte) ? 'moyenne' : /longue/i.test(typeTexte) ? 'longue' : null;
      const bonus = reste.match(/\+\s*(\d+)/);
      const avantages = reste.match(/avec\s+(\d+)\s+avantages?/i);
      const degats = reste.match(/\(([^)]*)\)\s*$/);
      attaques.push({
        nom, type, portee,
        bonus: bonus ? Number(bonus[1]) : 0,
        avantages: avantages ? Number(avantages[1]) : 0,
        degats: degats ? degats[1].trim() : ''
      });
    }
    return attaques;
  }

  function ligneProfil(p) {
    const c = ui.compo[p.id] ?? { n: 0 };
    const compo = p.kind === 'PJ'
      ? `<label><input type="checkbox" data-compo="${esc(p.id)}"${c.n ? ' checked' : ''}> dans la rencontre</label>`
      : `<label>× <input type="number" min="0" max="99" value="${c.n}" data-compo="${esc(p.id)}" aria-label="Nombre de ${esc(p.nom)} dans la rencontre"></label>`;
    const source = p.source ? `${LIBELLE_LIVRE[p.source.livre] ?? esc(p.source.livre)} p. ${p.source.page ?? '?'}` : '';
    const infos = [
      LIBELLE_KIND[p.kind] ?? esc(p.kind),
      p.difficulte !== null && p.difficulte !== undefined ? `Difficulté ${p.difficulte}` : null,
      `Santé ${p.sante}`,
      source
    ].filter(Boolean).join(' · ');
    const attaques = (p.attaques ?? []).map(a => `${esc(a.nom)} (${a.type === 'melee' ? 'mêlée' : 'portée'}) +${a.bonus ?? 0} (${esc(a.degats)})`).join('<br>');
    return `<tr class="camp-${participantCamp(p)}" data-profil="${esc(p.id)}">
      <td class="compo">${compo}</td>
      <td><strong>${esc(p.nom)}</strong>${p.descripteur ? ` <small>(${esc(p.descripteur)})</small>` : ''}<br><small>${infos}</small></td>
      <td><small>${attaques || '—'}</small></td>
      <td class="actions"><button type="button" data-action="supprimer-profil" data-id="${esc(p.id)}">Supprimer</button></td>
    </tr>`;
  }

  function formulaireProfil() {
    return `<form id="form-profil" class="formulaire" aria-label="Nouveau profil">
      <h3>Nouveau profil</h3>
      <div class="champs">
        <label>Nom <input type="text" name="nom" required></label>
        <label>Genre <select name="kind">${KINDS.map(k => `<option value="${k}">${LIBELLE_KIND[k]}</option>`).join('')}</select></label>
      </div>
      <fieldset><legend>Attributs</legend>
        ${ATTRIBUTS.map(a => `<label>${LIBELLE_ATTR[a]} <input type="number" name="${a}" min="1" max="30"></label>`).join('')}
      </fieldset>
      <div class="champs">
        <label>Santé <input type="number" name="sante" min="1" max="999" required></label>
        <label>Vitesse <input type="number" name="vitesse" min="0" max="99"></label>
        <label>Armure <select name="armure"><option value="">aucune</option>${ARMURES.map(a => `<option value="${esc(a.id)}">${esc(a.libelle ?? a.id)}</option>`).join('')}</select></label>
      </div>
      <label class="large">Attaques, une par ligne, format du livre (« Épéé (mêlée) +5 (1d6 + 2) »)<textarea name="attaques" rows="4" placeholder="Épée (mêlée) +5 (1d6 + 2)"></textarea></label>
      <p id="derives" class="derives" aria-live="polite"></p>
      <p><button type="submit" class="principal">Créer le profil</button> <button type="button" data-action="fermer-formulaire">Annuler</button></p>
    </form>`;
  }

  function rendrePreparer() {
    const { reserve, rencontre: r } = seance.etat;
    const groupe = kind => {
      const lignes = reserve.profils.filter(p => p.kind === kind).map(ligneProfil).join('');
      return lignes ? `<tbody><tr class="groupe"><th colspan="4">${LIBELLE_KIND[kind]}</th></tr>${lignes}</tbody>` : '';
    };
    const enCours = r !== null;
    $('#panneau-preparer').innerHTML = `
      <section class="carte" aria-labelledby="t-reserve">
        <h2 id="t-reserve">Réserve de profils</h2>
        ${enCours ? '<p class="avis">Une rencontre est en cours : terminez-la ou abandonnez-la dans l’onglet Jouer avant d’en composer une autre.</p>' : ''}
        <table><thead><tr><th>Rencontre</th><th>Profil</th><th>Attaques</th><th><span class="sr-only">Actions</span></th></tr></thead>
          ${groupe('PJ')}${groupe('PNJ')}${groupe('CREATURE')}</table>
        <p class="barre">
          <button type="button" class="principal" data-action="composer"${enCours ? ' disabled' : ''}>Composer la rencontre</button>
          <button type="button" data-action="nouveau-profil">Nouveau profil</button>
        </p>
        ${ui.edition === 'profil' ? formulaireProfil() : ''}
      </section>`;
    majDerives();
  }

  function lireFormulaireProfil(form) {
    const f = new FormData(form);
    const texte = k => String(f.get(k) ?? '').trim();
    const num = k => { const t = texte(k); return t === '' ? null : Number(t); };
    return {
      nom: texte('nom'),
      kind: texte('kind') || 'PJ',
      attributs: Object.fromEntries(ATTRIBUTS.map(a => [a, num(a)])),
      sante: num('sante'),
      vitesse: num('vitesse'),
      armure: texte('armure') || null,
      attaques: lireAttaques(f.get('attaques'))
    };
  }

  /** Résumé en direct des valeurs dérivées (p. 34) du profil en cours de saisie. */
  function majDerives() {
    const form = $('#form-profil');
    const cible = $('#derives');
    if (!form || !cible) return;
    try {
      const p = normaliserProfil(lireFormulaireProfil(form));
      const d = valeursDerivees(p);
      cible.textContent = `Défense ${d.defense ?? '—'} · Perception ${d.perception ?? '—'} · guérison ${d.vitesseGuerison} · seuil blessé ${d.seuilBlesse}`;
    } catch (erreur) { cible.textContent = erreur.message; }
  }

  function enregistrerProfil(form) {
    let donnees;
    try { donnees = lireFormulaireProfil(form); } catch (erreur) { return message(erreur.message, 'erreur'); }
    if (!donnees.nom) return message('Le nom est obligatoire.', 'erreur');
    const r = agir('profil-cree', etat => ({ ...etat, reserve: ajouterProfil(etat.reserve, donnees) }), null);
    if (r.change) { ui.edition = null; rendre(); message('Profil créé.'); }
  }

  function composer() {
    const entrees = [];
    for (const p of seance.etat.reserve.profils) {
      const c = ui.compo[p.id] ?? { n: 0 };
      if (p.kind === 'PJ') { if (c.n) entrees.push({ profilId: p.id }); continue; }
      if (c.n > 0) entrees.push({ profilId: p.id, nombre: c.n });
    }
    if (!entrees.length) return message('Cochez au moins un profil pour composer la rencontre.', 'erreur');
    const r = agir('composition', etat => ({ ...etat, rencontre: R.composerRencontre(etat.reserve, entrees) }), null);
    if (r.change) { ui.onglet = 'jouer'; rendre(); }
  }

  // --- Rendu : jouer --------------------------------------------------------------------------------------------------

  const options = (liste, choisi) => liste.map(p => `<option value="${esc(p.id)}"${p.id === choisi ? ' selected' : ''}>${esc(p.nom)}</option>`).join('');

  function rendreParticipants(r) {
    const phase = r.round?.phase ?? null;
    const typePhase = phase === 'rapide-pj' || phase === 'rapide-mj' ? 'rapide' : phase === 'lent-pj' || phase === 'lent-mj' ? 'lent' : null;
    const attendus = new Set(R.participantsAttendus(r));
    const affOptions = Object.entries(AFFLICTIONS).map(([id, a]) => `<option value="${esc(id)}">${esc(a.libelle)}</option>`).join('');
    const lignes = r.participants.map(p => {
      const aff = (p.afflictions ?? []).map(a => `<span class="badge affliction">${esc(AFFLICTIONS[a]?.libelle ?? a)}</span>`).join(' ');
      const effets = (p.effets ?? []).map(e => `<small>${esc(e.nom ?? e.sortId ?? e.affliction ?? '')}</small>`).join('<br>');
      const folie = p.folie !== null && p.folie !== undefined ? ` <span class="badge folie">Folie ${p.folie}</span>` : '';
      const corruption = p.corruption !== null && p.corruption !== undefined ? ` <span class="badge corruption">Corruption ${p.corruption}</span>` : '';
      return `<tr data-participant="${esc(p.id)}" class="camp-${participantCamp(p)} ${r.actif === p.id ? 'courant' : ''} etat-${esc(p.etat)}">
        <td><strong>${esc(p.nom)}</strong><br><small>${LIBELLE_KIND[p.kind] ?? esc(p.kind)}${p.profilId && p.profilId !== p.id ? ` (${esc(p.profilId)})` : ''}${folie}${corruption}</small></td>
        <td>Santé ${p.degats}/${p.sante}</td>
        <td>${ETAT_LIB[p.etat] ?? esc(p.etat)}</td>
        <td>${aff || '—'}</td>
        <td>${effets || '—'}</td>
        <td class="actions">
          ${typePhase === 'rapide' && attendus.has(p.id) ? `<button type="button" data-action="tour" data-id="${esc(p.id)}" data-tour="rapide">Tour rapide</button>` : ''}
          ${typePhase === 'lent' && attendus.has(p.id) ? `<button type="button" data-action="tour" data-id="${esc(p.id)}" data-tour="lent">Tour lent</button>` : ''}
          <select data-affliction="${esc(p.id)}" aria-label="Affliction à poser sur ${esc(p.nom)}"><option value="">affliction…</option>${affOptions}</select>
          <button type="button" data-action="poser-affliction" data-id="${esc(p.id)}">Poser</button>
        </td>
      </tr>`;
    }).join('');
    return `<table id="participants"><thead><tr><th>Participant</th><th>Santé</th><th>État</th><th>Afflictions</th><th>Effets</th><th><span class="sr-only">Actions</span></th></tr></thead><tbody>${lignes}</tbody></table>`;
  }

  function rendreAction(r) {
    if (!r.round) return '<p>Les participants sont en place : commencez le combat pour ouvrir le round 1.</p>';
    const a = r.actif ? R.participant(r, r.actif) : null;
    if (!a) return '<p>Aucun participant actif : choisissez un tour dans le tableau des participants.</p>';
    const cibles = r.participants.filter(p => p.id !== a.id);
    const attaques = a.attaques ?? [];
    const sortsConnus = Object.keys(a.reserveSorts ?? {});
    const avecEffroi = r.participants.filter(p => p.effroi && p.id !== a.id);
    return `<h3>${esc(a.nom)}</h3>
      <fieldset data-form="attaque"><legend>Attaque</legend>
        <label>Cible <select id="attaque-cible">${options(cibles)}</select></label>
        <label>Attaque <select id="attaque-num">${attaques.map((at, i) => `<option value="${i}">${esc(at.nom)} (${at.type === 'melee' ? 'mêlée' : 'portée'}) +${at.bonus ?? 0} (${esc(at.degats)})</option>`).join('') || '<option value="0">aucune</option>'}</select></label>
        <div class="saisie-des" data-des-zone></div>
        <button type="button" data-jouer="attaque" id="attaquer">Attaquer</button>
      </fieldset>
      <fieldset data-form="test"><legend>Test d’attribut</legend>
        <label>Attribut <select id="test-attribut">${ATTRIBUTS_TEST.map(x => `<option value="${x}">${x === 'perception' ? 'Perception' : LIBELLE_ATTR[x]}</option>`).join('')}</select></label>
        <div class="saisie-des" data-des-zone></div>
        <button type="button" data-jouer="test">Tester</button>
      </fieldset>
      <fieldset data-form="sort"><legend>Sort</legend>
        <label>Sort <select id="sort-id">${sortsConnus.length ? sortsConnus.map(id => `<option value="${esc(id)}">${esc(SORTS_LDB.find(s => s.id === id)?.nom ?? id)}</option>`).join('') : '<option value="">aucun sort connu</option>'}</select></label>
        <label>Cible <select id="sort-cible"><option value="">aucune</option>${options(cibles)}</select></label>
        <div class="saisie-des" data-des-zone></div>
        <button type="button" data-jouer="sort">Lancer le sort</button>
      </fieldset>
      <fieldset data-form="degats"><legend>Dégâts lancés</legend>
        <label>Cible <select id="degats-cible">${options(cibles)}</select></label>
        <label>Expression <input type="text" id="degats-expression" size="8" value="1d6"></label>
        <div class="saisie-des" data-des-zone></div>
        <button type="button" data-jouer="degats">Lancer les dégâts</button>
      </fieldset>
      <fieldset data-form="direct"><legend>Dégâts directs</legend>
        <label>Cible <select id="direct-cible">${options(cibles)}</select></label>
        <label>Montant <input type="number" id="direct-montant" min="0" value="1"></label>
        <button type="button" data-action="degats-directs">Appliquer</button>
      </fieldset>
      <fieldset data-form="soin"><legend>Soigner</legend>
        <label>Cible <select id="soin-cible">${options(r.participants)}</select></label>
        <label>Montant <input type="number" id="soin-montant" min="0" value="1"></label>
        <button type="button" data-action="soigner">Soigner</button>
      </fieldset>
      <fieldset data-form="folie"><legend>Folie</legend>
        <label>Qui <select id="folie-cible">${options(r.participants, a.id)}</select></label>
        <label>Gain <input type="number" id="folie-gain" min="0" value="1"></label>
        <div class="saisie-des" data-des-zone></div>
        <button type="button" data-jouer="folie">Gagner la Folie</button>
      </fieldset>
      <fieldset data-form="corruption"><legend>Corruption</legend>
        <label>Qui <select id="corruption-cible">${options(r.participants, a.id)}</select></label>
        <label>Gain <input type="number" id="corruption-gain" min="0" value="1"></label>
        <div class="saisie-des" data-des-zone></div>
        <button type="button" data-jouer="corruption">Gagner la Corruption</button>
      </fieldset>
      <fieldset data-form="premiere-vue"><legend>Première vue (p. 216)</legend>
        <label>Source <select id="pv-source">${avecEffroi.length ? options(avecEffroi) : '<option value="">aucune créature effrayante</option>'}</select></label>
        <div class="saisie-des" data-des-zone></div>
        <button type="button" data-jouer="premiere-vue">Première vue</button>
      </fieldset>
      <fieldset data-form="divers"><legend>Divers</legend>
        <p class="barre">
          <button type="button" data-action="action-declenchee" data-id="${esc(a.id)}">Action déclenchée</button>
          <button type="button" data-action="action-epique" data-id="${esc(a.id)}">Action épique</button>
          <button type="button" data-action="finir-tour" data-id="${esc(a.id)}" id="finir-tour" class="principal">Finir le tour</button>
        </p>
      </fieldset>`;
  }

  /** Les champs identifiés d'une zone gardent leur valeur d'un rendu à l'autre (cibles, montants…). */
  function rendreChamps(zone, valeurs) {
    for (const [id, valeur] of valeurs) {
      const el = zone.querySelector(`#${CSS.escape(id)}`);
      if (!el) continue;
      if (el.matches('input[type=checkbox]')) el.checked = valeur;
      else if (el.matches('select')) { if ([...el.options].some(o => o.value === valeur || o.text === valeur)) el.value = valeur; }
      else el.value = valeur;
    }
  }

  function rendreJouer() {
    const panneau = $('#panneau-jouer');
    const r = rencontre();
    if (!r) {
      panneau.innerHTML = `<section class="carte"><h2>Aucune rencontre en cours</h2>
        <p>Composez une rencontre depuis la réserve, dans l’onglet Préparer.</p>
        <p><button type="button" class="principal" data-onglet="preparer">Aller à Préparer</button></p></section>`;
      return;
    }
    const gardees = new Map();
    for (const el of panneau.querySelectorAll('[id]')) {
      if (el.hasAttribute('data-champ-des')) continue; // les cases de dés repartent à vide à chaque rendu
      if (el.matches('input[type=checkbox]')) gardees.set(el.id, el.checked);
      else if (el.matches('input, select, textarea')) gardees.set(el.id, el.value);
    }
    panneau.innerHTML = `
      <section class="carte"><h2>Round</h2>
        <div data-form="phase">
          <p class="barre">
            ${r.round ? `
              <button type="button" data-action="phase-suivante">Phase suivante</button>
              <button type="button" data-action="finir-round">Finir le round</button>`
            : '<button type="button" class="principal" data-action="commencer-combat">Commencer le combat</button>'}
          </p>
          <div id="des-phase" class="saisie-des" data-des-zone></div>
        </div>
      </section>
      <section class="carte"><h2>Participants</h2><div id="zone-participants">${rendreParticipants(r)}</div></section>
      <section class="carte"><h2>Action</h2><div id="action">${rendreAction(r)}</div></section>
      <section class="carte"><h2>Journal</h2>
        <ol id="journal">${r.journal.map(l => `<li class="j-${esc(l.type)}">${l.round ? `<span class="r">R${l.round}</span> ` : ''}${esc(l.texte)}</li>`).join('')}</ol></section>`;
    rendreChamps(panneau, gardees);
    majZoneForm(panneau.querySelector('[data-form="phase"]'));
    majZoneForm(panneau.querySelector('[data-form="attaque"]'));
    ajouterBoutonsLancer(panneau);
    const journal = $('#journal');
    if (journal) journal.scrollTop = journal.scrollHeight;
  }

  // --- Rendu : bibliothèque ---------------------------------------------------------------------------------------------

  function rendreBiblio() {
    const zone = $('#biblio-listes');
    if (!zone) return;
    const q = String($('#biblio-recherche')?.value ?? '').trim().toLowerCase();
    const dans = texte => !q || texte.toLowerCase().includes(q);
    const sorts = SORTS_LDB.filter(s => dans(`${s.nom} ${traditionDe(s.tradition)?.libelle ?? s.tradition ?? ''} ${s.effet ?? ''} ${s.type ?? ''}`));
    const creatures = BESTIAIRE_LDB.filter(c => dans(`${c.nom} ${c.descripteur ?? ''}`));
    const armes = ARMES_LDB.filter(a => dans(`${a.nom} ${a.categorie}`));
    zone.innerHTML = `
      <h3>Sorts (${sorts.length})</h3>
      <ul>${sorts.map(s => `<li><strong>${esc(s.nom)}</strong> — ${esc(traditionDe(s.tradition)?.libelle ?? s.tradition ?? '—')} · ${esc(s.type ?? '')} · rang ${s.rang ?? 0}${s.source?.page ? ` · p. ${s.source.page}` : ''}</li>`).join('') || '<li>aucun</li>'}</ul>
      <h3>Créatures (${creatures.length})</h3>
      <ul>${creatures.map(c => `<li><strong>${esc(c.nom)}</strong>${c.descripteur ? ` — ${esc(c.descripteur)}` : ''}${c.difficulte !== null && c.difficulte !== undefined ? ` · Difficulté ${c.difficulte}` : ''}${c.sante ? ` · Santé ${c.sante}` : ''}${c.source?.page ? ` · ${LIBELLE_LIVRE[c.source.livre] ?? esc(c.source.livre)} p. ${c.source.page}` : ''}</li>`).join('') || '<li>aucune</li>'}</ul>
      <h3>Armes (${armes.length})</h3>
      <ul>${armes.map(a => `<li><strong>${esc(a.nom)}</strong> — ${esc(a.categorie)} · ${esc(a.degats)}${a.source?.page ? ` · p. ${a.source.page}` : ''}</li>`).join('') || '<li>aucune</li>'}</ul>`;
  }

  // --- Rendu : versions précédentes --------------------------------------------------------------------------------------

  const rendreFichiers = () => { $('#versions').hidden = !ui.versions; };

  async function rendreVersions() {
    const liste = await seance.versions();
    const libelles = { 'avant-import': 'avant un import', 'avant-effacement': 'avant un effacement', 'avant-restauration': 'avant une restauration', illisible: 'sauvegarde illisible' };
    $('#versions').innerHTML = liste.length
      ? `<ul>${liste.map(v => `<li>${new Date(v.createdAt).toLocaleString('fr-FR')} — ${esc(libelles[v.reason] ?? v.reason)}
          <button type="button" data-action="restaurer" data-id="${esc(v.id)}">Restaurer</button></li>`).join('')}</ul>`
      : '<p>Aucune version précédente.</p>';
  }

  // --- Liaison avec RPG Map Display ---------------------------------------------------------------------------------------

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
    setInterval(lien.tick, MAP_LINK_PING_MS);
    return lien;
  }

  // --- Rendu général ------------------------------------------------------------------------------------------------------

  function rendre() {
    carte?.refresh();
    const r = rencontre();
    $('#round').textContent = r ? (r.round ? `Round ${r.round.numero} — ${PHASE_LIB[r.round.phase] ?? r.round.phase}` : 'Avant le combat') : 'Aucune rencontre';
    $('#annuler').disabled = !seance.peutAnnuler();
    $('#retablir').disabled = !seance.peutRetablir();
    for (const onglet of document.querySelectorAll('.onglets [data-onglet]')) {
      const actif = onglet.dataset.onglet === ui.onglet;
      onglet.setAttribute('aria-selected', String(actif));
      $(`#panneau-${onglet.dataset.onglet}`).hidden = !actif;
    }
    rendrePreparer();
    rendreJouer();
    rendreBiblio();
    rendreFichiers();
  }

  // --- Événements ---------------------------------------------------------------------------------------------------------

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

  document.addEventListener('click', ev => {
    const b = ev.target.closest('button');
    if (!b || b.disabled) return;
    if (b.dataset.onglet) { ui.onglet = b.dataset.onglet; return rendre(); }
    const id = b.dataset.id;
    if (b.dataset.jouer) {
      const fs = b.closest('[data-form]');
      const requete = requeteDeForm(fs);
      if (!requete) return message('Choisissez d’abord les paramètres de l’action (cible, sort, expression…).', 'erreur');
      return jouerActionSondee(`action-${b.dataset.jouer}`, requete, fs.querySelector('[data-des-zone]'));
    }
    switch (b.dataset.action ?? b.id) {
      case 'composer': return composer();
      case 'nouveau-profil': ui.edition = 'profil'; return rendre();
      case 'fermer-formulaire': ui.edition = null; return rendre();
      case 'supprimer-profil': return confirmer(b, 'Confirmer la suppression', () => agir('profil-supprime', etat => ({ ...etat, reserve: supprimerProfil(etat.reserve, id) }), null));
      case 'commencer-combat': return jouerActionSondee('commencer', requeteDeForm(document.querySelector('[data-form="phase"]')), $('#des-phase'));
      case 'phase-suivante': return surRencontre('phase', s => R.passerPhase(s));
      case 'finir-round': return jouerActionSondee('finir-round', requeteDeForm(document.querySelector('[data-form="phase"]')), $('#des-phase'));
      case 'tour': {
        return surRencontre('tour', s => {
          const res = R.choisirTour(s, { id, type: b.dataset.tour });
          if (!res.ok) throw new Error(`Tour refusé : ${res.raison}.`);
          return res.etat;
        });
      }
      case 'finir-tour': return surRencontre('tour', s => R.finirTour(s, { id }));
      case 'poser-affliction': {
        const sel = document.querySelector(`tr[data-participant="${CSS.escape(id)}"] select[data-affliction]`);
        const affliction = sel?.value;
        if (!affliction) return bloquerSaisie(sel, 'Choisissez une affliction à poser.');
        return surRencontre('affliction', s => R.poserAffliction(s, { id, affliction }));
      }
      case 'action-declenchee': return surRencontre('declenchee', s => {
        const res = R.utiliserActionDeclenchee(s, { id });
        if (!res.ok) throw new Error(`Action déclenchée refusée : ${res.raison}.`);
        return res.etat;
      });
      case 'action-epique': return surRencontre('epique', s => {
        const res = R.utiliserActionEpique(s, { id });
        if (!res.ok) throw new Error(`Action épique refusée : ${res.raison}.`);
        return res.etat;
      });
      case 'degats-directs': {
        const fs = b.closest('[data-form]');
        const cibleId = fs.querySelector('#direct-cible')?.value;
        const montant = Number(fs.querySelector('#direct-montant')?.value ?? 0);
        if (!cibleId) return message('Choisissez une cible.', 'erreur');
        return surRencontre('degats-directs', s => R.appliquerDegatsDirects(s, { id: cibleId, montant }));
      }
      case 'soigner': {
        const fs = b.closest('[data-form]');
        const cibleId = fs.querySelector('#soin-cible')?.value;
        const montant = Number(fs.querySelector('#soin-montant')?.value ?? 0);
        if (!cibleId) return message('Choisissez qui soigner.', 'erreur');
        return surRencontre('soin', s => R.soigner(s, { id: cibleId, montant }));
      }
      case 'terminer-rencontre': return confirmer(b, 'Confirmer : reporter sur la réserve', () => {
        agir('fin-rencontre', etat => ({ reserve: R.reporterSurReserve(etat.reserve, etat.rencontre), rencontre: null }), null);
        ui.onglet = 'preparer'; rendre();
      });
      case 'abandonner-rencontre': return confirmer(b, 'Confirmer : rien n’est reporté', () => {
        agir('abandon-rencontre', etat => ({ ...etat, rencontre: null }), null);
        ui.onglet = 'preparer'; rendre();
      });
      case 'annuler': if (seance.annuler()) rendre(); return;
      case 'retablir': if (seance.retablir()) rendre(); return;
      case 'exporter': return exporter();
      case 'importer': return $('#fichier-import').click();
      case 'versions': ui.versions = !ui.versions; rendre(); if (ui.versions) rendreVersions(); return;
      case 'restaurer': return seance.restaurer(id).then(() => { ui.versions = false; rendre(); message('Version précédente restaurée.'); }, e => message(e.message, 'erreur'));
      case 'effacer': return confirmer(b, 'Confirmer : repartir de la réserve de départ', async () => {
        await seance.effacer(); ui.edition = null; ui.compo = {}; ui.onglet = 'preparer'; rendre();
        message('Séance effacée. L’ancienne reste dans « Versions précédentes ».');
      });
      default:
    }
  });

  document.addEventListener('change', ev => {
    const el = ev.target;
    if (el.dataset?.compo) {
      const courant = ui.compo[el.dataset.compo] ?? { n: 0 };
      ui.compo[el.dataset.compo] = { ...courant, n: el.type === 'checkbox' ? Number(el.checked) : Math.max(0, Math.min(99, Number(el.value) || 0)) };
      return;
    }
    if (el.id === 'fichier-import') return importerFichier(el);
    if (el.closest?.('#form-profil')) return majDerives();
    const fs = el.closest?.('[data-form]');
    if (fs) majZoneForm(fs);
  });
  document.addEventListener('input', ev => {
    const el = ev.target;
    if (el.closest?.('#form-profil')) return majDerives();
    if (el.id === 'biblio-recherche') return rendreBiblio();
    const fs = el.closest?.('[data-form]');
    if (fs) return majZoneForm(fs);
  });
  document.addEventListener('focusin', ev => {
    if (ev.target.closest?.('button')) return;
    const fs = ev.target.closest?.('[data-form]');
    if (fs && !fs.querySelector('[data-des-zone] input[data-champ-des]')) majZoneForm(fs);
  });
  document.addEventListener('submit', ev => {
    ev.preventDefault();
    if (ev.target.id === 'form-profil') enregistrerProfil(ev.target);
  });

  function exporter() {
    const blob = new Blob([JSON.stringify(seance.exporter(), null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ombre-sauvegarde-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    message('Fichier de sauvegarde téléchargé.');
  }

  function importerFichier(input) {
    const fichier = input.files[0];
    if (!fichier) return;
    const lecteur = new FileReader();
    lecteur.onload = async () => {
      try {
        const bilan = await seance.importer(String(lecteur.result));
        ui.edition = null; ui.compo = {}; rendre();
        message(`Sauvegarde chargée : ${bilan.profils} profil(s)${bilan.rencontre ? ', rencontre en cours' : ''}. La séance précédente reste dans « Versions précédentes ».`);
      } catch (erreur) { message(`Sauvegarde non chargée : ${erreur.message}`, 'erreur'); }
    };
    lecteur.readAsText(fichier);
    input.value = '';
  }

  // --- Démarrage ----------------------------------------------------------------------------------------------------------

  async function demarrer() {
    seance = creerSeance({
      surSauvegarde: erreur => { $('#statut-sauvegarde').textContent = erreur ? `Sauvegarde impossible : ${erreur.message}` : `Sauvegardé à ${new Date().toLocaleTimeString('fr-FR')}`; }
    });
    initSelecteurJeu();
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
  }
  demarrer();
}

if (typeof document !== 'undefined' && document.getElementById('ombre-app')) lancerInterface();
