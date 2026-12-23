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
import { brancherSortieJeu } from '../js/ui/sortie-sure.js';
import { initThemeManager } from '../js/ui/theme.js';
import { renderMapLinkIndicator, renderMapLinkPending } from '../js/ui/map-link-indicator.js';
import { creerSeance } from './seance.js';
import * as R from './rencontre.js';
import { sondeAction, fournisseurStrict, tirerCase, validerEntier } from './saisie-des.js';
import { ajouterProfil, supprimerProfil, modifierProfil, trouverProfil, normaliserProfil, valeursDerivees, KINDS } from './profils.js';
import { AFFLICTIONS, ARMURES, ATTRIBUTS } from './regles.js';
import { traditionDe, utilisationsParRang } from './magie.js';
import { brancherBibliotheque } from './bibliotheque-ui.js';
import { rendreRepos, confirmerRepos } from './repos-ui.js';
import { preparerMagiePJ } from './magie-pj.js';
import { creerLiaisonCarte } from './projection-carte.js';
import { creerAurasCarte } from '../js/ui/auras-carte.js';
import { rencontreAvecAuras } from '../js/core/auras-carte.js';
import { SORTS } from './donnees/sorts.js';
import { choixSorts, choixDuSort } from './references-sorts.js';
import { ARMES_LDB } from './donnees/armes-ldb.js';
import { BESTIAIRE } from './donnees/bestiaire.js';
import { VOIES_LDB } from './donnees/voies-ldb.js';
import { ASCENDANCES_LDB } from './donnees/ascendances-ldb.js';
import { esc, libelleSource, optionsAscendance, LIBELLE_LIVRE } from './presentation.js';
import { exigerConnexion } from '../js/core/connexion-requise.js';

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

// --- Voies et talents des PJ (livre de base, p. 55+) -------------------------------------------------------------------
// `VOIES_LDB` : voies de rang 'novice' (niveaux 1, 2, 5, 8), 'expert' (3, 6, 9) et 'maitre' (7, 10), avec
// pour chaque niveau ses talents et, facultativement, des `listes` de talents au choix (« Talent de <voie> »).
// Clé d'un talent de niveau : « <voieId>/<niveau>/<nom> » ; d'une liste : « <voieId>/liste/<nom> » (contrat du
// moteur, `donnees/effets-talents-ldb.js`).

const RANGS_VOIES = ['novice', 'expert', 'maitre'];
const LIBELLE_RANG = { novice: 'Voie novice', expert: 'Voie expert', maitre: 'Voie maître' };

/** Voie d'un rang donné à partir de son id, null si inconnue. */
const voieDe = id => VOIES_LDB.find(v => v.id === id) ?? null;

/** Ascendance d'un profil à partir de son id, null si absente ou inconnue. */
const ascendanceDe = id => ASCENDANCES_LDB.find(a => a.id === id) ?? null;

/** Vrai quand un talent de niveau est un choix dans les `listes` de la voie (« Talent de roublard »…). */
const estTalentDeListe = nom => /^Talents?\s+de\s+/i.test(String(nom ?? ''));

/**
 * Talents d'une voie pour un niveau donné : `[{ cle, nom, page, liste }]` — `liste` vaut la voie quand le
 * niveau donne un talent au choix dans ses `listes` (clé posée par les cases à cocher, pas ici).
 */
function talentsDeVoie(voieId, niveau) {
  const voie = voieDe(voieId);
  if (!voie) return [];
  const atteints = [];
  for (const n of voie.niveaux ?? []) {
    if (!Number.isInteger(niveau) || n.niveau > niveau) continue;
    for (const t of n.talents ?? []) atteints.push({ t, n });
  }
  // « X remplace le talent Y » (Imprécation renforcée, p. 68) : Y n'est plus listé
  const remplaces = new Set(atteints.map(({ t }) => String(t.texte ?? '').match(/remplace le talent ([^.]+?)\./)?.[1]).filter(Boolean));
  const liste = [];
  let choix = null;
  for (const { t, n } of atteints) {
    if (estTalentDeListe(t.nom)) {
      // un « Talent de <voie> » = 1 choix ; « Choisissez deux » (Talents de voleur, p. 76) = 2
      const nombre = /Choisissez deux/i.test(String(t.texte ?? '')) ? 2 : 1;
      if (choix) choix.quota += nombre;
      else choix = { nom: t.nom, page: n.page, liste: voie, quota: nombre };
      continue;
    }
    if (remplaces.has(t.nom)) continue;
    liste.push({ cle: `${voieId}/${n.niveau}/${t.nom}`, nom: t.nom, page: n.page });
    // « un des effets suivants » : toutes les options de la liste sont acquises (Imprécation renforcée, p. 68)
    if (/un des effets suivants/.test(String(t.texte ?? ''))) {
      for (const l of voie.listes ?? []) for (const lt of l.talents ?? []) liste.push({ cle: `${voieId}/liste/${lt.nom}`, nom: lt.nom, page: l.page });
    }
  }
  if (choix) liste.push(choix);
  return liste;
}

/** Voies et niveau d'un profil lus depuis ses talents (édition du formulaire). */
function voiesDepuisTalents(talents) {
  const voies = { novice: null, expert: null, maitre: null };
  let niveau = 1;
  for (const cle of Array.isArray(talents) ? talents : []) {
    const m = String(cle).match(/^([^/]+)\/(\d+)\//);
    const voieId = m ? m[1] : String(cle).match(/^([^/]+)\/liste\//)?.[1];
    const voie = voieDe(voieId);
    if (!voie) continue;
    voies[voie.rang] = voie.id;
    if (m) niveau = Math.max(niveau, Number(m[2]));
  }
  return { voies, niveau };
}

/** Libellé abrégé du formulaire, qui ne décrit pas tous les effets d’une attaque. */
export const texteAttaque = a => `${a.nom} (${a.type === 'melee' ? 'mêlée' : 'portée'}) +${a.bonus ?? 0} (${a.degats})`;

/** « Épée (mêlée) +5 (1d6 + 2) », une attaque par ligne, format du livre (p. 217). */
export function lireAttaques(texte, anciennes = []) {
  const saisie = String(texte ?? '').replace(/\r\n?/g, '\n');
  const libelles = anciennes.map(texteAttaque);
  if (saisie === libelles.join('\n')) return anciennes;
  const lignes = saisie.split('\n').map(l => l.trim()).filter(Boolean);
  // Garder d’abord les lignes en place, puis les lignes déplacées, une seule fois chacune.
  const deplacees = new Map();
  libelles.forEach((libelle, i) => {
    if (lignes[i] === libelle) return;
    if (!deplacees.has(libelle)) deplacees.set(libelle, []);
    deplacees.get(libelle).push(anciennes[i]);
  });
  const attaques = [];
  for (const [i, t] of lignes.entries()) {
    const intacte = t === libelles[i] ? anciennes[i] : deplacees.get(t)?.shift();
    if (intacte) { attaques.push(intacte); continue; }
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

/** Le report de fin de rencontre retrouve le PJ par profilId, même si sa fiche a changé. */
export function supprimerProfilDeSeance(etat, id) {
  if (etat.rencontre?.participants.some(p => p.kind === 'PJ' && p.profilId === id)) {
    throw new RangeError('Terminez d’abord la rencontre pour reporter le suivi de ce PJ.');
  }
  return { ...etat, reserve: supprimerProfil(etat.reserve, id) };
}

function lancerInterface() {
  const $ = sel => document.querySelector(sel);
  const ui = { onglet: 'preparer', edition: null, compo: {}, versions: false, epique: null };
  let seance = null;
  let envelopper;
  let carte = null;
  let auras = null;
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
      if (!res.ok) { bloquerSaisie(res.el ?? el, res.message); return { change: false, erreur: null }; }
      files[c.type === 'lancer' ? 'lancers' : c.type].push(res.valeur);
    }
    return surRencontre(type, (s, d) => executerMoteur(s, requete, d), fournisseurStrict(files));
  }

  // --- Zones de dés -----------------------------------------------------------------------------------------------------

  /** Effets de talents cochés d'un formulaire d'action : `[{ cle, index, rangSort? }]`, dans l'ordre des cases. */
  function talentsCoches(fs) {
    const coches = [];
    for (const el of fs?.querySelectorAll('input[type=checkbox][data-talent]:checked') ?? []) {
      const t = { cle: el.dataset.talent, index: Number(el.dataset.index) };
      const rang = fs.querySelector(`input[data-rang-sort="${t.cle}#${t.index}"]`);
      const vr = String(rang?.value ?? '').trim();
      if (vr !== '') t.rangSort = Number(vr);
      coches.push(t);
    }
    return coches;
  }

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
        return { action: 'attaquer', params: { attaquantId: a.id, cibleId, attaque: Number(val(fs, '#attaque-num') ?? 0), talents: talentsCoches(fs) } };
      }
      case 'test':
        if (!a) return null;
        return { action: 'testAttribut', params: { id: a.id, attribut: val(fs, '#test-attribut') ?? 'force', talents: talentsCoches(fs) } };
      case 'sort': {
        const lanceur = lanceurDuForm(r, fs);
        const choix = lanceur && choixDuSort(lanceur, val(fs, '#sort-id'));
        if (!choix || choix.motif) return null;
        const cibleBrute = val(fs, '#sort-cible');
        const cibleManuelle = !!fs.querySelector('#sort-cible').selectedOptions[0]?.hasAttribute('data-manuelle');
        const cibleId = cibleManuelle ? null : (cibleBrute || null);
        const consentante = !fs.querySelector('#sort-reticente')?.checked;
        if (R.motifCibleSort(choix.sort, { cibleId, cibleManuelle, consentante })) return null;
        return { action: 'lancerSortEnCombat', params: {
          lanceurId: lanceur.id, sort: choix.sort, cibleId, cibleManuelle, consentante, talents: talentsCoches(fs),
          actionEpique: lanceur.adversaireEpique === true
        } };
      }
      case 'concentration': {
        return { action: 'testerConcentration', params: { id: fs.dataset.id } };
      }
      case 'degats': {
        const cibleId = val(fs, '#degats-cible');
        const expression = String(val(fs, '#degats-expression') ?? '').trim();
        if (!cibleId || !expression) return null;
        const source = String(val(fs, '#degats-source') ?? '').trim() || null;
        return { action: 'lancerDegats', params: { cibleId, expression, source, talents: talentsCoches(fs) } };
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
   * Vrai pendant le remplacement d'une zone (innerHTML) : un `focusin` déclenché par la suppression de
   * l'élément focalisé (les talents ajoutent des cases à cocher dans le formulaire) ne doit pas relancer un
   * rendu sur la même zone, sinon le remplacement en cours échoue (« node to be removed is no longer a
   * child of this node »).
   */
  let renduZoneEnCours = false;

  /**
   * (Re)dessine la zone de dés d'un formulaire : sonde du moteur sur copie avec les saisies courantes,
   * une case par dé demandé (libellé français de la sonde, « Avantage »/« Désavantage » pour les d6),
   * valeurs déjà saisies conservées, bouton « Lancer » à côté de chaque case.
   */
  function rendreZoneDes(zone, requete, prefix) {
    if (!zone || renduZoneEnCours) return;
    renduZoneEnCours = true;
    try {
      const r = rencontre();
      if (!r || !requete) { zone.innerHTML = ''; return; }
      let sonde;
      try { sonde = sondeAction(r, requete, lireSaisiesZone(zone)); } catch (erreur) {
        zone.innerHTML = `<p><small>${esc(erreur.message)}</small></p>`;
        return;
      }
      if (!sonde.champs.length) {
        zone.innerHTML = '<p><small>Aucun dé à saisir pour cette action.</small></p>';
        return;
      }
      // Garder les champs inchangés, y compris le curseur entre deux chiffres.
      // Seule la fin de la liste de dés peut changer avec le résultat saisi.
      const inputs = [...zone.querySelectorAll('input[data-champ-des]')];
      const valeurs = new Map(inputs.map(el => [el.dataset.cle, el.value]));
      let debut = 0;
      while (debut < sonde.champs.length && debut < inputs.length) {
        const c = sonde.champs[debut], el = inputs[debut];
        if (el.dataset.cle !== c.cle || el.dataset.champDes !== c.type || el.dataset.des !== c.des
          || el.getAttribute('aria-label') !== c.libelle) break;
        debut++;
      }
      while (zone.children.length > debut) zone.lastElementChild.remove();
      for (let i = debut; i < sonde.champs.length; i++) {
        const c = sonde.champs[i];
        zone.insertAdjacentHTML('beforeend', `<label>${esc(c.libelle)} <input type="number" class="dice-inline" id="${prefix}-${i}" data-champ-des="${esc(c.type)}" data-des="${esc(c.des)}" data-cle="${esc(c.cle)}" value="${esc(valeurs.get(c.cle) ?? '')}" inputmode="numeric" aria-label="${esc(c.libelle)}"></label>`);
      }
      ajouterBoutonsLancer(zone);
    } finally {
      renduZoneEnCours = false;
    }
  }

  /** Sonde la zone de dés d'un formulaire (attaque, test, sort, round…). */
  function majZoneForm(fs) {
    const zone = fs?.querySelector('[data-des-zone]');
    if (!zone) return;
    if (fs.dataset.form === 'sort') majInfoSort(fs);
    const prefixe = fs.dataset.form === 'concentration' ? fs.dataset.form + '-' + encodeURIComponent(fs.dataset.id) : fs.dataset.form;
    rendreZoneDes(zone, requeteDeForm(fs), prefixe);
  }

  /**
   * Contexte d'action pour `talentsApplicables` d'un formulaire : attaque (ligne visée), test (attribut),
   * sort (sort choisi) ou dégâts (cible et source visées — les talents de la cible comptent ici).
   */
  function contexteTalents(fs) {
    const r = rencontre();
    const a = lanceurDuForm(r, fs);
    if (!r || !a) return null;
    const val = sel => fs.querySelector(sel)?.value;
    switch (fs.dataset.form) {
      case 'attaque': return { id: a.id, action: 'attaque', attaque: Number(val('#attaque-num') ?? 0) };
      case 'test': return { id: a.id, action: 'test', attribut: val('#test-attribut') ?? 'force' };
      case 'sort': {
        const choix = choixDuSort(a, val('#sort-id'));
        return choix && !choix.motif ? { id: a.id, action: 'sort', sort: choix.sort } : null;
      }
      case 'degats': {
        const cibleId = val('#degats-cible') || r.participants.find(p => p.id !== a.id)?.id || null;
        if (!cibleId) return null;
        return { id: cibleId, action: 'degats', source: String(val('#degats-source') ?? '').trim() || null };
      }
      default: return null;
    }
  }

  /**
   * (Re)dessine la zone « Talents » d'un formulaire d'action : une case par effet applicable
   * (`talentsApplicables`), cochée d'office quand l'effet est sans condition (`coche`), avec sa condition
   * et, pour un facteur « rang-sort », une petite case de rang. L'état des cases est conservé d'un rendu
   * à l'autre (`avant` lu dans la zone, sinon `gardees` du rendu complet, sinon `coche`).
   */
  function majTalentsForm(fs, gardees = null) {
    const zone = fs?.querySelector('[data-talents-zone]');
    if (!zone || renduZoneEnCours) return;
    renduZoneEnCours = true;
    try {
      const r = rencontre();
      const ctx = r ? contexteTalents(fs) : null;
      let liste = [];
      if (ctx) { try { liste = R.talentsApplicables(r, ctx); } catch { liste = []; } }
      const avant = new Map([...zone.querySelectorAll('input[data-talent]')].map(el => [el.id, el.checked]));
      const rangsAvant = new Map([...zone.querySelectorAll('input[data-rang-sort]')].map(el => [el.dataset.rangSort, el.value]));
      const form = fs.dataset.form;
      // l'id d'une case de talent reprend le participant actif : deux participants n'ont pas les mêmes cases
      const idP = ctx?.id ?? r?.actif ?? '';
      const idTalent = (cle, index) => `tal-${idP}-${form}-${cle}-${index}`.replace(/\s+/g, '_');
      zone.innerHTML = liste.length ? liste.map(e => {
        const id = idTalent(e.cle, e.index);
        const checked = avant.has(id) ? avant.get(id) : (gardees?.has(id) ? gardees.get(id) : e.coche);
        const cond = e.condition ? ` — ${esc(e.condition)}` : '';
        const rang = e.effet?.par === 'rang-sort'
          ? ` <input type="number" min="0" class="rang-sort" id="rang-${esc(id)}" data-rang-sort="${esc(e.cle)}#${e.index}" value="${esc(rangsAvant.get(`${e.cle}#${e.index}`) ?? gardees?.get(`rang-${id}`) ?? '1')}" aria-label="Rang du sort pour ${esc(e.nom)}">`
          : '';
        return `<label class="talent"><input type="checkbox" id="${esc(id)}" data-talent="${esc(e.cle)}" data-index="${e.index}"${e.choix ? ` data-choix="${esc(e.choix)}"` : ''}${checked ? ' checked' : ''}> ${esc(e.nom)} (p. ${e.page})${cond}${rang}</label>`;
      }).join('') : '<p><small>Aucun talent applicable à cette action.</small></p>';
    } finally {
      renduZoneEnCours = false;
    }
  }

  /** Re-sonde un formulaire d'action : ses talents (repliés) et sa zone de dés. */
  function majForm(fs, gardees = null) {
    majTalentsForm(fs, gardees);
    majZoneForm(fs);
  }

  // --- Rendu : préparer -----------------------------------------------------------------------------------------------

  function ligneProfil(p) {
    const c = ui.compo[p.id] ?? { n: 0 };
    const compo = p.kind === 'PJ'
      ? `<label><input type="checkbox" data-compo="${esc(p.id)}"${c.n ? ' checked' : ''}> dans la rencontre</label>`
      : `<label>× <input type="number" min="0" max="99" value="${c.n}" data-compo="${esc(p.id)}" aria-label="Nombre de ${esc(p.nom)} dans la rencontre"></label>`;
    const source = p.source ? `${libelleSource(p.source) || `${esc(p.source.livre)} p. ?`}` : '';
    const infos = [
      LIBELLE_KIND[p.kind] ?? esc(p.kind),
      p.modeleId ? `Copie · ${esc(p.id)}` : null,
      p.difficulte !== null && p.difficulte !== undefined ? `Difficulté ${p.difficulte}` : null,
      `Santé ${p.sante}`,
      source
    ].filter(Boolean).join(' · ');
    const attaques = (p.attaques ?? []).map(a => `${esc(a.nom)} (${a.type === 'melee' ? 'mêlée' : 'portée'}) +${a.bonus ?? 0} (${esc(a.degats)})`).join('<br>');
    return `<tr class="camp-${participantCamp(p)}" data-profil="${esc(p.id)}">
      <td class="compo">${compo}</td>
      <td><strong>${esc(p.nom)}</strong>${p.descripteur ? ` <small>(${esc(p.descripteur)})</small>` : ''}<br><small>${infos}</small></td>
      <td><small>${attaques || '—'}</small></td>
      <td class="actions"><button type="button" data-action="modifier-profil" data-id="${esc(p.id)}">Modifier</button> <button type="button" data-action="supprimer-profil" data-id="${esc(p.id)}">Supprimer</button></td>
    </tr>`;
  }

  /** Options d'un select de voie : les voies de ce rang, « aucune voie » en tête, `choisie` présélectionnée. */
  const optionsVoie = (rang, choisie = '') =>
    `<option value="">aucune voie</option>${VOIES_LDB.filter(v => v.rang === rang).map(v => `<option value="${esc(v.id)}"${v.id === choisie ? ' selected' : ''}>${esc(v.nom)}</option>`).join('')}`;

  /** Formulaire de profil (création, ou modification de `profil` : mêmes contrôles pré-remplis). */
  function formulaireProfil(profil = null) {
    const enEdition = profil !== null;
    // voies et niveau du profil gardés tels quels à l'enregistrement (p. 55+) ; absent = déduits des talents
    const deduit = enEdition ? voiesDepuisTalents(profil.talents) : { voies: { novice: null, expert: null, maitre: null }, niveau: 1 };
    const voies = enEdition && profil.voies
      ? { novice: profil.voies.novice ?? null, expert: profil.voies.expert ?? null, maitre: profil.voies.maitre ?? null }
      : deduit.voies;
    const niveau = enEdition && profil.niveau !== null && profil.niveau !== undefined ? Number(profil.niveau) : deduit.niveau;
    const val = (cle, def = '') => enEdition && profil[cle] !== undefined && profil[cle] !== null ? String(profil[cle]) : def;
    const attrVal = a => enEdition && profil.attributs?.[a] !== null && profil.attributs?.[a] !== undefined ? String(profil.attributs[a]) : '';
    const attaquesTexte = enEdition ? (profil.attaques ?? []).map(texteAttaque).join('\n') : '';
    const voieSel = rang => enEdition ? (voies[rang] ?? '') : '';
    const ascSel = enEdition ? (profil.ascendance ?? '') : '';
    // magie (transcription de fiche, PJ uniquement) : pré-remplie en édition, vide sinon
    const magie = enEdition ? (profil.magie ?? null) : null;
    const puisVal = magie && magie.puissance !== null && magie.puissance !== undefined ? String(magie.puissance) : '';
    const sortsInit = magie?.sorts?.map(s => (s && s.id !== null && s.id !== undefined ? String(s.id) : '')) ?? [];
    const ascSortIdInit = enEdition && profil.ascendanceSortId ? String(profil.ascendanceSortId) : '';
    return `<form id="form-profil" class="formulaire" aria-label="${enEdition ? 'Modifier le profil' : 'Nouveau profil'}">
      <h3>${enEdition ? 'Modifier le profil' : 'Nouveau profil'}</h3>
      <div class="champs">
        <label>Nom <input type="text" name="nom" required value="${esc(val('nom'))}"></label>
        <label>Genre ${profil?.kind === 'PJ'
          ? '<input name="kind" value="PJ" readonly>'
          : `<select name="kind">${KINDS.map(k => `<option value="${k}"${enEdition && profil.kind === k ? ' selected' : ''}>${LIBELLE_KIND[k]}</option>`).join('')}</select>`}</label>
      </div>
      <fieldset><legend>Attributs</legend>
        ${ATTRIBUTS.map(a => `<label>${LIBELLE_ATTR[a]} <input type="number" name="${a}" min="1" max="30" value="${esc(attrVal(a))}"></label>`).join('')}
      </fieldset>
      <div class="champs">
        <label>Santé <input type="number" name="sante" min="1" max="999" required value="${esc(val('sante'))}"></label>
        <label>Vitesse <input type="number" name="vitesse" min="0" max="99" value="${esc(val('vitesse'))}"></label>
        <label>Armure <select name="armure"><option value="">aucune</option>${ARMURES.map(a => `<option value="${esc(a.id)}"${enEdition && profil.armure === a.id ? ' selected' : ''}>${esc(a.libelle ?? a.id)}</option>`).join('')}</select></label>
      </div>
      <label class="large">Attaques, une par ligne, format du livre (« Épéé (mêlée) +5 (1d6 + 2) »)<textarea name="attaques" rows="4" placeholder="Épée (mêlée) +5 (1d6 + 2)">${esc(attaquesTexte)}</textarea></label>
      <fieldset id="bloc-voies"><legend>Voies et niveau (PJ, p. 55+)</legend>
        <div class="champs">
          <label>Ascendance <select name="ascendance">${optionsAscendance(ASCENDANCES_LDB, ascSel)}</select></label>
          ${RANGS_VOIES.map(rang => `<label>${LIBELLE_RANG[rang]} <select name="voie-${rang}" data-rang="${rang}">${optionsVoie(rang, voieSel(rang))}</select></label>`).join('')}
          <label>Niveau <input type="number" name="niveau" min="1" max="10" value="${enEdition ? Math.max(1, Math.min(10, Number(niveau) || 1)) : 1}"></label>
        </div>
        <div id="talents-profil" class="talents-profil" aria-live="polite"></div>
      </fieldset>
      <fieldset id="bloc-magie"><legend>Magie — transcription de fiche (PJ)</legend>
        <div class="champs">
          <label>Puissance <input type="number" name="magie-puissance" min="0" max="10" value="${esc(puisVal)}" placeholder="0-10, vide = aucune"></label>
        </div>
        <label class="large">Rechercher un sort (nom ou tradition) <input type="text" name="magie-recherche" autocomplete="off" value=""></label>
        <div id="resultats-sorts" aria-live="polite"></div>
        <div id="sorts-inscrits" aria-live="polite">${sortsInit.map(id => `<input type="hidden" name="magie-sort-id" value="${esc(id)}">`).join('')}${ascSortIdInit ? `<input type="hidden" name="magie-ascendance-sort-id" value="${esc(ascSortIdInit)}">` : ''}</div>
      </fieldset>
      <p id="derives" class="derives" aria-live="polite"></p>
      <p><button type="submit" class="principal">${enEdition ? 'Enregistrer les modifications' : 'Créer le profil'}</button> <button type="button" data-action="fermer-formulaire">Annuler</button></p>
    </form>`;
  }

  function rendrePreparer() {
    const { reserve, rencontre: r } = seance.etat;
    // Une copie annulée ou supprimée ne doit pas transmettre sa sélection au prochain profil du même id.
    const presents = new Set(reserve.profils.map(p => p.id));
    for (const id of Object.keys(ui.compo)) if (!presents.has(id)) delete ui.compo[id];
    const groupe = kind => {
      const lignes = reserve.profils.filter(p => p.kind === kind).map(ligneProfil).join('');
      return lignes ? `<tbody><tr class="groupe"><th colspan="4">${LIBELLE_KIND[kind]}</th></tr>${lignes}</tbody>` : '';
    };
    const enCours = r !== null;
    // Un refus ou un changement d'onglet redessine Préparer : garder les saisies du même
    // formulaire tant que ni la fiche de départ ni les choix proposés n'ont changé.
    const modele = ui.edition ? formulaireProfil(ui.edition.profilId ? trouverProfil(seance.etat.reserve, ui.edition.profilId) : null) : '';
    const brouillon = modele && ui.edition.modele === modele ? $('#form-profil') : null;
    if (modele) ui.edition.modele = modele;
    $('#panneau-preparer').innerHTML = `
      <section class="carte" aria-labelledby="t-reserve">
        <h2 id="t-reserve">Réserve de profils</h2>
        ${rendreRepos(seance.etat, SORTS, esc, ui.edition)}
        ${enCours ? '<p class="avis">Une rencontre est en cours : terminez-la ou abandonnez-la dans l’onglet Jouer avant d’en composer une autre.</p>' : ''}
        <table><thead><tr><th>Rencontre</th><th>Profil</th><th>Attaques</th><th><span class="sr-only">Actions</span></th></tr></thead>
          ${groupe('PJ')}${groupe('PNJ')}${groupe('CREATURE')}</table>
        <p class="barre">
          <button type="button" class="principal" data-action="composer"${enCours ? ' disabled' : ''}>Composer la rencontre</button>
          <button type="button" data-action="nouveau-profil">Nouveau profil</button>
        </p>
        ${modele}
      </section>`;
    if (brouillon) {
      // Conserver les saisies, mais reprendre le genre verrouillé de la fiche (un PJ reste un PJ).
      const genre = brouillon.querySelector('[name="kind"]');
      if (genre?.readOnly) genre.value = genre.defaultValue;
      const neuf = $('#form-profil');
      neuf.after(brouillon);
      neuf.remove();
    }
    // à l'ouverture du formulaire, les talents de liste cochés viennent du profil édité (le formulaire est encore vide)
    const profilEdition = ui.edition?.profilId ? trouverProfil(seance.etat.reserve, ui.edition.profilId) : null;
    majFormProfil(profilEdition ? (profilEdition.talents ?? []).filter(cle => /\/liste\//.test(String(cle))) : null);
  }

  function lireFormulaireProfil(form) {
    const ancien = ui.edition?.profilId ? trouverProfil(seance.etat.reserve, ui.edition.profilId) : null;
    const f = new FormData(form);
    const texte = k => String(f.get(k) ?? '').trim();
    const num = k => { const t = texte(k); return t === '' ? null : Number(t); };
    // voies et niveau du PJ (p. 55+) : talents des niveaux atteints, plus les talents de listes cochés
    const voies = Object.fromEntries(RANGS_VOIES.map(rang => [rang, texte(`voie-${rang}`) || null]));
    const niveauBrut = num('niveau');
    const niveau = Number.isInteger(niveauBrut) ? Math.max(1, Math.min(10, niveauBrut)) : 1;
    const estPJ = texte('kind') === 'PJ';
    // ascendance du PJ (p. 11-22) : gardée telle quelle, absente = null ; au niveau 4, un sort peut
    // remplacer le talent d'expert (case « ascendance-sort »)
    const ascendanceId = estPJ ? (texte('ascendance') || null) : null;
    const ascendanceSort = estPJ && f.get('ascendance-sort') === 'on';
    const talents = [];
    if (estPJ) {
      for (const rang of RANGS_VOIES) {
        if (!voies[rang]) continue;
        for (const t of talentsDeVoie(voies[rang], niveau)) if (t.cle && !talents.includes(t.cle)) talents.push(t.cle);
      }
      // talents au choix, dans la limite du nombre de choix que donnent les niveaux atteints
      const quotas = new Map();
      for (const rang of RANGS_VOIES) {
        const c = voies[rang] ? talentsDeVoie(voies[rang], niveau).find(t => t.quota) : null;
        if (c) quotas.set(voies[rang], c.quota);
      }
      for (const cle of f.getAll('talent-liste').map(String)) {
        const voieId = cle.match(/^([^/]+)\/liste\//)?.[1];
        const reste = quotas.get(voieId) ?? 0;
        if (reste > 0 && !talents.includes(cle)) { talents.push(cle); quotas.set(voieId, reste - 1); }
      }
      // talents de l'ascendance (p. 11-22) : tous les traits, et au niveau 4 le talent d'expert (sauf sort choisi)
      const asc = ascendanceDe(ascendanceId);
      if (asc) {
        for (const t of asc.traits) {
          const cle = `ascendance/${asc.id}/${t.nom}`;
          if (!talents.includes(cle)) talents.push(cle);
        }
        if (niveau >= 4 && !ascendanceSort) {
          const cle = `ascendance/${asc.id}/${asc.niveau4.talent.nom}`;
          if (!talents.includes(cle)) talents.push(cle);
        }
      }
    }
    return {
      nom: texte('nom'),
      kind: texte('kind') || 'PJ',
      attributs: Object.fromEntries(ATTRIBUTS.map(a => [a, num(a)])),
      sante: num('sante'),
      vitesse: num('vitesse'),
      armure: texte('armure') || null,
      attaques: lireAttaques(f.get('attaques'), ancien?.attaques),
      voies,
      niveau,
      talents,
      ascendance: ascendanceId,
      ascendanceSort,
      // automate (p. 13) : « Défense 13 » au lieu de l'Agilité ; avec une armure, le livre ne dit rien : calcul habituel
      ...(estPJ && ascendanceDe(ascendanceId)?.defenseFixe != null
        ? { defense: texte('armure') ? null : ascendanceDe(ascendanceId).defenseFixe }
        // l'ancienne ascendance avait une Défense fixe et pas la nouvelle : on l'efface, sinon la fusion garderait l'ancienne valeur
        : estPJ && ascendanceDe(ancien?.ascendance)?.defenseFixe != null ? { defense: null } : {})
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

  /**
   * Liste en direct des talents du profil en cours de saisie (PJ) : pour chaque voie choisie, les talents
   * des niveaux ≤ niveau, chacun avec sa page ; un niveau « Talent de <voie> » propose les talents des
   * `listes` de la voie en cases à cocher (clé « <voieId>/liste/<nom> »). L'ascendance choisie (p. 11-22)
   * liste ses traits et, au niveau 4, son talent d'expert avec une case « un sort au lieu de … ».
   * Le bloc n'apparaît que pour un PJ.
   */
  function majFormProfil(cochesInitiales = null) {
    majDerives();
    const form = $('#form-profil');
    const zone = form?.querySelector('#talents-profil');
    const bloc = form?.querySelector('#bloc-voies');
    if (!form || !zone) return;
    const f = new FormData(form);
    const estPJ = String(f.get('kind') ?? '') === 'PJ';
    if (bloc) bloc.hidden = !estPJ;
    if (!estPJ) { zone.innerHTML = ''; majFormMagie(); return; }
    const voies = Object.fromEntries(RANGS_VOIES.map(rang => [rang, String(f.get(`voie-${rang}`) ?? '') || null]));
    const niveauBrut = Number(String(f.get('niveau') ?? '').trim());
    const niveau = Number.isInteger(niveauBrut) ? Math.max(1, Math.min(10, niveauBrut)) : 1;
    const coches = new Set([...(cochesInitiales ?? []), ...f.getAll('talent-liste').map(String)]);
    const parties = [];
    for (const rang of RANGS_VOIES) {
      const voieId = voies[rang];
      if (!voieId) continue;
      const voie = voieDe(voieId);
      const talents = talentsDeVoie(voieId, niveau);
      if (!voie || !talents.length) continue;
      const lignes = [];
      for (const t of talents) {
        if (t.liste) {
          // plafond : au-delà de `quota` cases cochées, les autres sont désactivées
          const cles = (t.liste.listes ?? []).flatMap(l => (l.talents ?? []).map(lt => `${voieId}/liste/${lt.nom}`));
          const retenues = cles.filter(c => coches.has(c)).slice(0, t.quota);
          const plein = retenues.length >= t.quota;
          const choix = (t.liste.listes ?? []).map(liste =>
            `<li class="liste-talents"><strong>${esc(liste.nom)} (p. ${liste.page})</strong><ul>${(liste.talents ?? []).map(lt => {
              const cle = `${voieId}/liste/${lt.nom}`;
              const coche = retenues.includes(cle);
              return `<li><label><input type="checkbox" name="talent-liste" value="${esc(cle)}"${coche ? ' checked' : ''}${plein && !coche ? ' disabled' : ''}> ${esc(lt.nom)}</label></li>`;
            }).join('')}</ul></li>`).join('');
          lignes.push(`<li>${esc(t.nom)} (p. ${t.page}) : ${retenues.length} sur ${t.quota} au choix<ul>${choix || '<li>aucun talent au choix</li>'}</ul></li>`);
        } else {
          lignes.push(`<li>${esc(t.nom)} — p. ${t.page}</li>`);
        }
      }
      parties.push(`<h4>${esc(voie.nom)} — ${LIBELLE_RANG[rang]}, niveau ${niveau}</h4><ul>${lignes.join('')}</ul>`);
    }
    // ascendance (p. 11-22) : ses traits ; au niveau 4, son talent d’expert ou un sort à la place (case à cocher)
    const asc = ascendanceDe(String(f.get('ascendance') ?? ''));
    if (asc) {
      const profilEdition = ui.edition?.profilId ? trouverProfil(seance.etat.reserve, ui.edition.profilId) : null;
      const lignes = asc.traits.map(t => `<li>${esc(t.nom)} — p. ${asc.page}</li>`);
      if (niveau >= 4) {
        // à l'ouverture (cochesInitiales fournies) le choix vient du profil édité, ensuite de la case elle-même
        const sortCoche = cochesInitiales !== null ? profilEdition?.ascendanceSort === true : f.get('ascendance-sort') === 'on';
        lignes.push(`<li>${esc(asc.niveau4.talent.nom)} — p. ${asc.niveau4.page} <label><input type="checkbox" name="ascendance-sort"${sortCoche ? ' checked' : ''}> un sort au lieu de ${esc(asc.niveau4.talent.nom)} (p. ${asc.niveau4.page})</label></li>`);
      }
      parties.push(`<h4>${esc(asc.nom)} — ascendance (p. ${asc.page})</h4><ul>${lignes.join('')}</ul>`);
    }
    zone.innerHTML = parties.length
      ? parties.join('')
      : '<p><small>Aucune voie ou ascendance choisie : choisissez une ascendance, une voie et un niveau pour voir les talents du personnage (p. 11-22, 55+).</small></p>';
    // après reconstruction du bloc des talents : la case « ascendance-sort » existe maintenant dans le DOM
    majFormMagie();
  }

  /** Normalise pour la recherche de sorts : minuscules, accents retirés. */
  function normaliserTexte(t) {
    return String(t ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  }

  /**
   * Bloc magie du formulaire (PJ uniquement) : résultats de recherche (nom/tradition, insensible
   * casse et accents, limités) et sorts inscrits avec soldes/maximum. Les zones sont reconstruites
   * depuis le FormData à chaque appel : la saisie et le focus des champs hors zone sont préservés.
   * Les références inconnues restent visibles et retirables.
   */
  function majFormMagie() {
    const form = $('#form-profil');
    const bloc = form?.querySelector('#bloc-magie');
    if (!form || !bloc) return;
    const f = new FormData(form);
    const estPJ = String(f.get('kind') ?? '') === 'PJ';
    bloc.hidden = !estPJ;
    if (!estPJ) return;
    const zoneRes = form.querySelector('#resultats-sorts');
    const zoneSel = form.querySelector('#sorts-inscrits');
    if (!zoneRes || !zoneSel) return;
    const recherche = String(f.get('magie-recherche') ?? '').trim();
    const puissance = String(f.get('magie-puissance') ?? '').trim();
    const pNum = Number(puissance);
    const pOk = puissance !== '' && Number.isInteger(pNum) && pNum >= 0 && pNum <= 10;
    const ids = f.getAll('magie-sort-id').map(String);
    const selectionnes = new Set(ids);
    if (recherche) {
      const cible = normaliserTexte(recherche);
      const trouves = SORTS.filter(s =>
        normaliserTexte(s.nom).includes(cible)
        || normaliserTexte(s.tradition ?? '').includes(cible)
        || normaliserTexte(traditionDe(s.tradition)?.libelle ?? '').includes(cible)
        || normaliserTexte(s.voie ?? '').includes(cible)
      ).slice(0, 20);
      zoneRes.innerHTML = trouves.length
        ? `<ul>${trouves.map(s => {
          const max = pOk ? utilisationsParRang(pNum, s.rang) : null;
          const deja = selectionnes.has(s.id);
          const trad = traditionDe(s.tradition)?.libelle ?? s.tradition ?? s.voie ?? '';
          return `<li>${esc(s.nom)} — ${esc(trad)}, rang ${s.rang}${max !== null ? `, max ${max}` : ''}, ${libelleSource(s.source)} <button type="button" data-ajouter="${esc(s.id)}"${deja ? ' disabled' : ''}>Ajouter</button></li>`;
        }).join('')}</ul>`
        : '<p><small>Aucun sort trouvé.</small></p>';
    } else {
      zoneRes.innerHTML = '';
    }
    const ancien = ui.edition?.profilId ? trouverProfil(seance.etat.reserve, ui.edition.profilId) : null;
    const reserve = ancien?.suivi?.reserveSorts ?? {};
    const lignes = ids.map(id => {
      const s = SORTS.find(x => x.id === id);
      const retrait = `<button type="button" data-retirer="${esc(id)}">Retirer</button>`;
      if (!s) return `<li><input type="hidden" name="magie-sort-id" value="${esc(id)}"> <em>${esc(id)}</em> (sort inconnu, conservé) ${retrait}</li>`;
      const max = pOk ? utilisationsParRang(pNum, s.rang) : null;
      const solde = reserve[id];
      const trad = traditionDe(s.tradition)?.libelle ?? s.tradition ?? s.voie ?? '';
      return `<li><input type="hidden" name="magie-sort-id" value="${esc(id)}"> <strong>${esc(s.nom)}</strong> — ${esc(trad)}, rang ${s.rang}${max !== null ? `, max ${max}` : ''}${solde !== undefined ? `, solde ${esc(String(solde))}` : ''}, ${libelleSource(s.source)} ${retrait}</li>`;
    });
    // sort d'ascendance : choix explicite parmi les sorts inscrits ; conservé même case décochée
    let choixAsc = '';
    const engage = ui.edition?.profilId
      ? (seance.etat.rencontre?.participants?.some(p => p.profilId === ui.edition.profilId) ?? false)
      : false;
    const avisEngage = engage ? '<p class="avis">PJ en rencontre. Terminez ou abandonnez la rencontre avant de modifier sa magie.</p>' : '';
    if (f.get('ascendance-sort') === 'on') {
      // pas de rétablissement automatique : une sélection volontairement vidée reste vidée
      const courant = String(f.get('magie-ascendance-sort-id') ?? '');
      const options = ids.map(id => {
        const s = SORTS.find(x => x.id === id);
        return s ? `<option value="${esc(id)}"${id === courant ? ' selected' : ''}>${esc(s.nom)} (rang ${s.rang})</option>` : '';
      }).join('');
      choixAsc = `<p><label>Sort au lieu du talent de niveau 4 <select name="magie-ascendance-sort-id"><option value="">— choix à compléter —</option>${options}</select></label></p>`;
    } else if (ancien?.ascendanceSortId) {
      choixAsc = `<input type="hidden" name="magie-ascendance-sort-id" value="${esc(ancien.ascendanceSortId)}">`;
    }
    zoneSel.innerHTML = `${avisEngage}<ul>${lignes.join('') || '<li><small>Aucun sort inscrit.</small></li>'}</ul>${choixAsc}`;
  }

  // boutons libres (type=button sans data-action) : ajout sans doublon, retrait explicite
  document.addEventListener('click', e => {
    const bouton = e.target instanceof Element ? e.target.closest('button[data-ajouter], button[data-retirer]') : null;
    const form = bouton?.closest('#form-profil');
    if (!bouton || !form) return;
    e.preventDefault();
    const zone = form.querySelector('#sorts-inscrits');
    if (bouton.dataset.ajouter) {
      const id = bouton.dataset.ajouter;
      if (!form.querySelector(`input[name="magie-sort-id"][value="${CSS.escape(id)}"]`)) {
        const h = document.createElement('input');
        h.type = 'hidden';
        h.name = 'magie-sort-id';
        h.value = id;
        zone.appendChild(h);
      }
    } else if (bouton.dataset.retirer !== undefined) {
      form.querySelectorAll('input[name="magie-sort-id"]').forEach(h => { if (h.value === bouton.dataset.retirer) h.remove(); });
    }
    majFormProfil();
  });

  function enregistrerProfil(form) {
    let donnees;
    try { donnees = lireFormulaireProfil(form); } catch (erreur) { return message(erreur.message, 'erreur'); }
    if (!donnees.nom) return message('Le nom est obligatoire.', 'erreur');
    const enEdition = ui.edition?.profilId ?? null;
    const ancien = enEdition ? trouverProfil(seance.etat.reserve, enEdition) : null;
    const engage = enEdition ? (seance.etat.rencontre?.participants?.some(p => p.profilId === enEdition) ?? false) : false;
    if (donnees.kind === 'PJ') {
      const fm = new FormData(form);
      const saisie = {
        puissance: String(fm.get('magie-puissance') ?? '').trim(),
        ids: fm.getAll('magie-sort-id').map(String),
        voies: donnees.voies,
        niveau: donnees.niveau,
        ascendance: ascendanceDe(donnees.ascendance),
        ascendanceSort: donnees.ascendanceSort,
        ascendanceSortId: String(fm.get('magie-ascendance-sort-id') ?? '').trim() || null
      };
      // changement effectif depuis l'ancien profil (null = fiche vierge) : puissance ('' distinct de '0'),
      // tableau ordonné des ids, choix d'ascendance (booléen et lien si coché), ou disparition d'une voie
      // nécessaire à l'un des sorts choisis
      const ancienMagie = ancien?.magie ?? null;
      const ancienPuis = ancienMagie && ancienMagie.puissance !== null && ancienMagie.puissance !== undefined ? String(ancienMagie.puissance) : '';
      const ancienIds = (ancienMagie?.sorts ?? []).map(s => (s && s.id !== null && s.id !== undefined ? String(s.id) : ''));
      // case « ascendance-sort » : son existence dans le DOM (FormData ne voit pas les cases décochées) ;
      // absente (niveau/ascendance incomplets à l'ouverture) : garder booléen et lien de l'ancienne fiche
      const casePresente = form.querySelector('input[name="ascendance-sort"]') !== null;
      const ancienAscId = ancien?.ascendanceSortId ? String(ancien.ascendanceSortId) : null;
      const ancAlt = Number(ancien?.niveau) >= 4 && ascendanceDe(ancien?.ascendance)?.niveau4?.alternative === 'sort';
      const altMaintenant = donnees.niveau >= 4 && ascendanceDe(donnees.ascendance)?.niveau4?.alternative === 'sort';
      // perte de l'alternative « sort » (niveau < 4, ascendance retirée ou sans alternative) = décochage, même si la case a disparu du DOM
      const decochage = (ancien?.ascendanceSort === true && ancAlt && !altMaintenant) || (casePresente && ancien?.ascendanceSort === true && !saisie.ascendanceSort);
      let ascSortEff;
      let ascLie;
      if (!casePresente && !decochage) {
        // case absente dès l'origine (ancienne fiche incomplète non concernée) : garder booléen et lien de l'ancienne fiche
        ascSortEff = ancien?.ascendanceSort === true;
        ascLie = ascSortEff ? ancienAscId : null;
      } else {
        ascSortEff = saisie.ascendanceSort;
        if (decochage) {
          // refuser si le sort lié reste inscrit, sinon ôter lien et booléen pour revenir au talent
          if (ancienAscId && saisie.ids.includes(ancienAscId)) {
            const sLie = SORTS.find(x => x.id === ancienAscId);
            return message(`Le sort « ${sLie ? sLie.nom : ancienAscId} » est toujours inscrit : retirez-le avant de reprendre le talent de niveau 4.`, 'erreur');
          }
          ascSortEff = false;
        }
        ascLie = ascSortEff ? saisie.ascendanceSortId : null;
      }
      saisie.ascendanceSort = ascSortEff;
      saisie.ascendanceSortId = ascLie;
      const memeIds = saisie.ids.length === ancienIds.length && saisie.ids.every((v, i) => v === ancienIds[i]);
      const voiesAvant = new Set(Object.values(ancien?.voies ?? {}).filter(Boolean));
      const voiesApres = new Set(Object.values(donnees.voies ?? {}).filter(Boolean));
      const voiePerdue = saisie.ids.some(id => {
        const s = SORTS.find(x => x.id === id);
        return !!s?.voie && voiesAvant.has(s.voie) && !voiesApres.has(s.voie);
      });
      const change = saisie.puissance !== ancienPuis
        || !memeIds
        || ascSortEff !== (ancien?.ascendanceSort === true)
        || (ascSortEff && ascLie !== ancienAscId)
        || voiePerdue;
      if (change) {
        const res = preparerMagiePJ(ancien, saisie, SORTS, engage);
        if (res.erreurs.length) { res.erreurs.forEach(m => message(m, 'erreur')); return; }
        if (!window.confirm(`Bilan magie :\n${res.bilan.join('\n')}\n\nEnregistrer ?`)) return;
        donnees = { ...donnees, ...res.changements };
      } else {
        // inchangé (simple renommage, recherche, ancienne magie partielle) : rien à confirmer ni recalculer
        donnees = { ...donnees, magie: ancienMagie, ascendanceSort: ascSortEff, ascendanceSortId: ascLie };
      }
    }
    const r = enEdition
      ? agir('profil-modifie', etat => ({ ...etat, reserve: modifierProfil(etat.reserve, enEdition, donnees) }), null)
      : agir('profil-cree', etat => ({ ...etat, reserve: ajouterProfil(etat.reserve, donnees) }), null);
    if (r.change) { ui.edition = null; rendre(); message(enEdition ? 'Profil modifié.' : 'Profil créé.'); }
  }

  function composer() {
    if (rencontre()) return message('Une rencontre est déjà en cours.', 'erreur');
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
      const aff = (p.afflictions ?? []).map(a => { const lib = AFFLICTIONS[a]?.libelle ?? a; return `<span class="badge affliction">${esc(lib)} <button type="button" class="retirer-affliction" data-action="retirer-affliction" data-id="${esc(p.id)}" data-retirer="${esc(a)}" aria-label="Retirer « ${esc(lib)} » de ${esc(p.nom)}" title="Retirer cette affliction">✕</button></span>`; }).join(' ');
      const effets = (p.effets ?? []).map(e => {
        const infos = [R.nomEffet(r, e)];
        if (e.finRound != null) infos.push(`fin round ${e.finRound}`);
        else if (e.sortId) infos.push('durée hors combat');
        if (e.concentration) infos.push('Concentration');
        if (e.aura) infos.push(e.aura.rayonM != null ? `aura ${e.aura.rayonM} m` : 'aura (rayon à vérifier)');
        const boutons = [];
        if (r.actif === e.lanceurId && e.sortId) {
          boutons.push(`<button type="button" data-action="revoquer" data-id="${esc(p.id)}" data-lanceur-id="${esc(e.lanceurId)}" data-sort-id="${esc(e.sortId)}">Révoquer</button>`);
          if (e.concentration) boutons.push(`<button type="button" data-action="concentrer" data-lanceur-id="${esc(e.lanceurId)}" data-sort-id="${esc(e.sortId)}">Concentrer</button>`);
        }
        return `<small>${infos.map(esc).join(' · ')}</small>${boutons.join('')}`;
      }).join('<br>') + (p.concentrationMenacee && r.participants.some(q => (q.effets ?? []).some(e => e?.concentration === true && e.lanceurId === p.id && !e.finie)) ? `<fieldset data-form="concentration" data-id="${esc(p.id)}"><div class="saisie-des" data-des-zone></div><button type="button" data-jouer="concentration">Tester la concentration</button></fieldset>` : '');
      // talents durables à condition du participant (p. 55+) : une case par effet, basculée par le MJ (`basculerTalent`)
      let talentsEtat = [];
      try { talentsEtat = R.talentsApplicables(r, { id: p.id, action: 'etat' }); } catch { talentsEtat = []; }
      const etats = talentsEtat.length
        ? talentsEtat.map(e => `<label class="talent-etat"><input type="checkbox" data-talent-etat="${esc(e.cle)}" data-index="${e.index}"${e.coche ? ' checked' : ''}> ${esc(e.nom)} (p. ${e.page})</label>`).join(' ')
        : '—';
      const folie = p.folie !== null && p.folie !== undefined ? ` <span class="badge folie">Folie ${p.folie}</span>` : '';
      const corruption = p.corruption !== null && p.corruption !== undefined ? ` <span class="badge corruption">Corruption ${p.corruption}</span>` : '';
      return `<tr data-participant="${esc(p.id)}" class="camp-${participantCamp(p)} ${r.actif === p.id ? 'courant' : ''} etat-${esc(p.etat)}">
        <td><strong>${esc(p.nom)}</strong><br><small>${LIBELLE_KIND[p.kind] ?? esc(p.kind)}${p.profilId && p.profilId !== p.id ? ` (${esc(p.profilId)})` : ''}${folie}${corruption}</small></td>
        <td class="defense">Défense ${p.defense ?? '—'}</td>
        <td>Santé ${p.degats}/${p.sante}</td>
        <td>${ETAT_LIB[p.etat] ?? esc(p.etat)}</td>
        <td>${aff || '—'}</td>
        <td>${effets || '—'}</td>
        <td class="talents-etat">${etats}</td>
        <td class="actions">
          ${typePhase === 'rapide' && attendus.has(p.id) ? `<button type="button" data-action="tour" data-id="${esc(p.id)}" data-tour="rapide">Tour rapide</button>` : ''}
          ${typePhase === 'lent' && attendus.has(p.id) ? `<button type="button" data-action="tour" data-id="${esc(p.id)}" data-tour="lent">Tour lent</button>` : ''}
          ${p.adversaireEpique && p.reserveSorts && r.round?.actionsEpiques?.[p.id] > 0 && phase !== 'fin-de-round' && p.etat !== 'mort'
            ? `<button type="button" data-action="sorts-epiques" data-id="${esc(p.id)}">Sorts épiques (${esc(r.round.actionsEpiques[p.id])})</button>` : ''}
          <select data-affliction="${esc(p.id)}" aria-label="Affliction à poser sur ${esc(p.nom)}"><option value="">affliction…</option>${affOptions}</select>
          <button type="button" data-action="poser-affliction" data-id="${esc(p.id)}">Poser</button>
        </td>
      </tr>`;
    }).join('');
    return `<table id="participants"><thead><tr><th>Participant</th><th>Défense</th><th>Santé</th><th>État</th><th>Afflictions</th><th>Effets</th><th>Talents d’état</th><th><span class="sr-only">Actions</span></th></tr></thead><tbody>${lignes}</tbody></table>`;
  }

  // Un sort épique interrompt le panneau de sorts seulement. Le participant en tour reste actif.
  function lanceurDuForm(r, fs) {
    const id = fs?.dataset.lanceur ?? r?.actif;
    return id && r ? R.participant(r, id) : null;
  }

  function rendreSorts(r, a) {
    if (!a) return '';
    const choix = choixSorts(a);
    const lignes = choix.map(c => {
      const solde = c.cles.length ? [...new Set(c.cles.map(cle => a.reserveSorts[cle]))].join(' et ') : 'solde inconnu';
      const etat = c.motif && c.solde !== 0 ? ' · manuel' : '';
      return `<option value="${esc(c.id)}">${esc(c.nom)} · ${esc(solde)}${etat}</option>`;
    });
    const epique = a.adversaireEpique === true;
    const titre = epique ? `Sort épique de ${esc(a.nom)} · ${esc(r.round.actionsEpiques?.[a.id] ?? 0)} action(s)` : 'Sort';
    const cibles = [a, ...r.participants.filter(p => p.id !== a.id)];
    let valManuelle = 'hors-tableau';
    let nManuel = 1;
    while (r.participants.some(p => p.id === valManuelle)) valManuelle = `hors-tableau-${nManuel++}`;
    return `<fieldset data-form="sort" data-lanceur="${esc(a.id)}"><legend>${titre}</legend>
        <label>Sort et utilisations restantes <select id="sort-id">${lignes.join('') || '<option value="">aucun sort connu</option>'}</select></label>
        <div data-info-sort aria-live="polite"></div>
        <label>Cible <select id="sort-cible"><option value="">aucune</option><option value="${esc(valManuelle)}" data-manuelle>Hors tableau · résolution manuelle</option>${options(cibles)}</select></label>
        <label data-reticence-zone style="display:none"><input type="checkbox" id="sort-reticente"> Cible réticente</label>
        <div class="saisie-des" data-des-zone></div>
        <fieldset class="talents"><legend>Talents</legend><div data-talents-zone></div></fieldset>
        <button type="button" data-jouer="sort">${epique ? 'Lancer le sort et dépenser une action épique' : 'Lancer le sort'}</button>
        ${epique ? '<button type="button" data-action="fermer-sorts-epiques">Fermer les sorts épiques</button>' : ''}
      </fieldset>`;
  }

  function majInfoSort(fs) {
    const p = lanceurDuForm(rencontre(), fs);
    const choix = p && choixDuSort(p, fs.querySelector('#sort-id').value);
    const source = s => s?.page ? `${s.livre} p. ${s.page}` : '';
    const cibleSel = fs.querySelector('#sort-cible');
    const reticente = fs.querySelector('#sort-reticente');
    const reticenceZone = fs.querySelector('[data-reticence-zone]');
    const details = [];
    let motifCible = '';
    if (choix) {
      const { sort, motif, rappel } = choix;
      if (p.source) details.push(`Fiche de ${p.nom} · ${source(p.source)}`);
      if (sort) {
        details.push([traditionDe(sort.tradition)?.libelle ?? sort.tradition ?? sort.voie, `rang ${sort.rang}`, source(sort.source)].filter(Boolean).join(' · '));
        if (sort.type) details.push(`Type · ${sort.type}`);
        if (sort.conditions) details.push(sort.conditions);
        if (sort.cible || sort.zone) details.push(sort.cible || sort.zone);
        if (sort.effet) details.push(`Effet · ${sort.effet}`);
        if (sort.duree) details.push(`Durée · ${sort.duree}`);
        if (sort.jet20) details.push(`20+ · ${sort.jet20}`);
        if (sort.type === 'attaque' || (sort.type === 'utilitaire' && sort.cible && reticente.checked)) details.push('Rappel · lancer manuellement les dégâts en cas de réussite d\'attaque');
      }
      if (motif) details.push(motif);
      else if (rappel) details.push('Résolution manuelle. ' + rappel);
      const sortId = fs.querySelector('#sort-id').value;
      if (fs.dataset.dernierSort !== undefined && fs.dataset.dernierSort !== sortId) {
        cibleSel.value = '';
        if (reticente) reticente.checked = false;
      }
      fs.dataset.dernierSort = sortId;
      if (fs.dataset.derniereCible !== undefined && fs.dataset.derniereCible !== cibleSel.value && reticente) reticente.checked = false;
      fs.dataset.derniereCible = cibleSel.value;

      const exigeCible = !!(sort && sort.cible);
      const manuel = cibleSel.querySelector('option[data-manuelle]');
      if (manuel) manuel.disabled = !exigeCible;
      if (!exigeCible) {
        cibleSel.value = '';
        cibleSel.disabled = true;
      } else {
        cibleSel.disabled = false;
      }

      const cibleManuelle = !!cibleSel.selectedOptions[0]?.hasAttribute('data-manuelle');
      const cibleParticipant = !!(cibleSel.value && !cibleManuelle);
      const utilitaire = !!(sort && sort.type === 'utilitaire' && sort.cible && cibleParticipant);
      if (reticenceZone) reticenceZone.style.display = utilitaire ? '' : 'none';
      if (!utilitaire && reticente) reticente.checked = false;

      const cibleBrute = cibleSel.value;
      const cibleId = cibleManuelle ? null : (cibleBrute || null);
      motifCible = sort ? R.motifCibleSort(sort, { cibleId, cibleManuelle, consentante: !reticente.checked }) : '';
      if (motifCible) details.push(motifCible);
    } else {
      const manuel = cibleSel.querySelector('option[data-manuelle]');
      if (manuel) manuel.disabled = true;
      if (reticenceZone) reticenceZone.style.display = 'none';
      if (reticente) reticente.checked = false;
    }
    fs.querySelector('[data-info-sort]').innerHTML = details.map(d => `<small>${esc(d)}</small>`).join('<br>');
    fs.querySelector('[data-jouer="sort"]').disabled = !choix || !!choix.motif || !!motifCible;
  }

  function rendreAction(r) {
    if (!r.round) return '<p>Les participants sont en place : commencez le combat pour ouvrir le round 1.</p>';
    const a = r.actif ? R.participant(r, r.actif) : null;
    const epique = ui.epique && r.round.actionsEpiques?.[ui.epique] > 0 && r.round.phase !== 'fin-de-round'
      ? R.participant(r, ui.epique) : null;
    const sorts = rendreSorts(r, epique || a);
    if (!a) return `<div id="zone-sorts">${sorts || '<p>Aucun participant actif. Choisissez un tour ou un sort épique dans le tableau des participants.</p>'}</div>`;
    const cibles = r.participants.filter(p => p.id !== a.id);
    const attaques = a.attaques ?? [];
    const avecEffroi = r.participants.filter(p => p.effroi && p.id !== a.id);
    // actions de talents du participant actif, rappelées sur son panneau (leur usage n'est pas automatisé)
    let actionsTalents = [];
    try { actionsTalents = R.actionsDeTalents(r, { id: a.id }); } catch { actionsTalents = []; }
    const zoneTalents = '<fieldset class="talents"><legend>Talents</legend><div data-talents-zone></div></fieldset>';
    return `<h3>${esc(a.nom)}</h3>
      ${actionsTalents.length ? `<fieldset class="rappels-talents"><legend>Actions de talents de ${esc(a.nom)} (rappel, p. 55+)</legend><ul>${actionsTalents.map(x => `<li>${esc(x.nom)} — p. ${x.page}${x.condition ? ` <small>(${esc(x.condition)})</small>` : ''}</li>`).join('')}</ul></fieldset>` : ''}
      <fieldset data-form="attaque"><legend>Attaque</legend>
        <label>Cible <select id="attaque-cible">${options(cibles)}</select></label>
        <label>Attaque <select id="attaque-num">${attaques.map((at, i) => `<option value="${i}">${esc(at.nom)} (${at.type === 'melee' ? 'mêlée' : 'portée'}) +${at.bonus ?? 0} (${esc(at.degats)})</option>`).join('') || '<option value="0">aucune</option>'}</select></label>
        <div class="saisie-des" data-des-zone></div>
        ${zoneTalents}
        <button type="button" data-jouer="attaque" id="attaquer">Attaquer</button>
      </fieldset>
      <fieldset data-form="test"><legend>Test d’attribut</legend>
        <label>Attribut <select id="test-attribut">${ATTRIBUTS_TEST.map(x => `<option value="${x}">${x === 'perception' ? 'Perception' : LIBELLE_ATTR[x]}</option>`).join('')}</select></label>
        <div class="saisie-des" data-des-zone></div>
        ${zoneTalents}
        <button type="button" data-jouer="test">Tester</button>
      </fieldset>
      <div id="zone-sorts">${sorts}</div>
      <fieldset data-form="degats"><legend>Dégâts lancés</legend>
        <label>Cible <select id="degats-cible">${options(cibles)}</select></label>
        <label>Expression <input type="text" id="degats-expression" size="8" value="1d6"></label>
        <label>Type <input type="text" id="degats-source" size="8" placeholder="feu, froid… (p. 217)"></label>
        <div class="saisie-des" data-des-zone></div>
        ${zoneTalents}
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
    const ancienLanceur = panneau.querySelector('[data-lanceur]')?.dataset.lanceur;
    const gardees = new Map();
    for (const el of panneau.querySelectorAll('[id]')) {
      if (el.hasAttribute('data-champ-des')) continue; // les cases de dés repartent à vide à chaque rendu
      if (el.matches('input[data-talent]')) continue; // une coche manuelle de talent repart à son état par défaut (case d'office) après l'action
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
        <p class="barre">
          <button type="button" data-action="terminer-rencontre">Terminer la rencontre</button>
          <button type="button" data-action="abandonner-rencontre">Abandonner la rencontre</button>
        </p>
      </section>
      <section class="carte"><h2>Participants</h2><div id="zone-participants">${rendreParticipants(r)}</div></section>
      <section class="carte"><h2>Action</h2><div id="action">${rendreAction(r)}</div></section>
      <section class="carte"><h2>Journal</h2>
        <ol id="journal">${r.journal.map(l => `<li class="j-${esc(l.type)}">${l.round ? `<span class="r">R${l.round}</span> ` : ''}${esc(l.texte)}</li>`).join('')}</ol></section>`;
    if (ancienLanceur !== panneau.querySelector('[data-lanceur]')?.dataset.lanceur) {
      gardees.delete('sort-id');
      gardees.delete('sort-cible');
      gardees.delete('sort-reticente');
    }
    rendreChamps(panneau, gardees);
    for (const fs of panneau.querySelectorAll('[data-form]')) majTalentsForm(fs, gardees);
    majZoneForm(panneau.querySelector('[data-form="phase"]'));
    majZoneForm(panneau.querySelector('[data-form="attaque"]'));
    majZoneForm(panneau.querySelector('[data-form="sort"]'));
    for (const fs of panneau.querySelectorAll('[data-form="concentration"]')) majZoneForm(fs);
    ajouterBoutonsLancer(panneau);
    const journal = $('#journal');
    if (journal) journal.scrollTop = journal.scrollHeight;
  }

  // --- Rendu : bibliothèque ---------------------------------------------------------------------------------------------

  function rendreBiblio() {
    const zone = $('#biblio-listes');
    if (!zone) return;
    // apostrophe droite ou typographique indifférente : « Coussin d'air » trouve « Coussin d’air » (recette du 06/12)
    const plier = t => String(t ?? '').toLowerCase().replace(/[’‘ʼ]/g, "'");
    const q = plier($('#biblio-recherche')?.value).trim();
    const dans = texte => !q || plier(texte).includes(q);
    const sorts = SORTS.filter(s => dans(`${s.nom} ${traditionDe(s.tradition)?.libelle ?? s.tradition ?? ''} ${s.effet ?? ''} ${s.type ?? ''}`));
    const creatures = BESTIAIRE.filter(c => dans(`${c.nom} ${c.descripteur ?? ''} ${LIBELLE_LIVRE[c.source?.livre] ?? ''}`));
    const armes = ARMES_LDB.filter(a => dans(`${a.nom} ${a.categorie}`));
    zone.innerHTML = `
      <h3>Sorts (${sorts.length})</h3>
      <ul>${sorts.map(s => `<li>${envelopper('sort', s, `<strong>${esc(s.nom)}</strong> — ${esc(traditionDe(s.tradition)?.libelle ?? s.tradition ?? '—')} · ${esc(s.type ?? '')} · rang ${s.rang ?? 0}${s.source?.page ? ` · ${libelleSource(s.source)}` : ''}`)}</li>`).join('') || '<li>aucun</li>'}</ul>
      <h3>Créatures (${creatures.length})</h3>
      <ul>${creatures.map(c => `<li>${envelopper('creature', c, `<strong>${esc(c.nom)}</strong>${c.descripteur ? ` — ${esc(c.descripteur)}` : ''}${c.difficulte !== null && c.difficulte !== undefined ? ` · Difficulté ${c.difficulte}` : ''}${c.sante ? ` · Santé ${c.sante}` : ''}${c.source?.page ? ` · ${libelleSource(c.source)}` : ''}`)}</li>`).join('') || '<li>aucune</li>'}</ul>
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
    // Fenêtre « Auras » (contrat §10.2) : l'aura se range sur le participant (`aurasCarte`) par l'action ordinaire de la séance,
    // donc annulable, sauvegardée et exportée comme le reste de la rencontre.
    auras = creerAurasCarte({
      jeu: 'ombre',
      apres: aPoser,
      getParticipants: () => rencontre()?.participants ?? [],
      getRound: () => rencontre()?.round?.numero,
      enregistrer: (id, liste) => {
        const r = surRencontre('aura-carte', rencontreCourante => rencontreAvecAuras(rencontreCourante, id, liste));
        return r.erreur ? { ok: false, erreur: r.erreur.message } : { ok: true };
      }
    });
    setInterval(lien.tick, MAP_LINK_PING_MS);
    return lien;
  }

  // --- Rendu général ------------------------------------------------------------------------------------------------------

  function rendre() {
    carte?.refresh();
    auras?.actualiser();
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
    if (ui.onglet === 'bibliotheque') rendreBiblio();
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
    if (b.dataset.action === 'sorts-epiques' || b.dataset.action === 'fermer-sorts-epiques') {
      ui.epique = id ?? null;
      const r = rencontre();
      const p = R.participant(r, ui.epique ?? r.actif);
      if (p) {
        // Préserver les dés saisis dans les autres panneaux quand on consulte un sort épique.
        $('#zone-sorts').innerHTML = rendreSorts(r, p);
        majForm($('#zone-sorts [data-form="sort"]'));
      } else {
        rendreJouer();
      }
      $('#sort-id')?.focus();
      return;
    }
    if (!b.dataset.jouer) ui.epique = null;
    if (b.dataset.jouer) {
      const fs = b.closest('[data-form]');
      const requete = requeteDeForm(fs);
      if (!requete) return message('Choisissez d’abord les paramètres de l’action (cible, sort, expression…).', 'erreur');
      return jouerActionSondee(`action-${b.dataset.jouer}`, requete, fs.querySelector('[data-des-zone]'));
    }
    switch (b.dataset.action ?? b.id) {
      case 'repos-pj': return confirmerRepos(seance, SORTS, agir, message, ui.edition);
      case 'composer': return composer();
      case 'nouveau-profil': ui.edition = { type: 'profil' }; return rendre();
      case 'modifier-profil': ui.edition = { type: 'profil', profilId: id }; return rendre();
      case 'fermer-formulaire': ui.edition = null; return rendre();
      case 'supprimer-profil': return confirmer(b, 'Confirmer la suppression', () => agir('profil-supprime', etat => supprimerProfilDeSeance(etat, id), null));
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
      case 'revoquer': return surRencontre('revoquer', s => R.revoquerEffet(s, { lanceurId: b.dataset.lanceurId, sortId: b.dataset.sortId, cibleId: id }));
      case 'concentrer': return surRencontre('concentrer', s => R.seConcentrerSur(s, { lanceurId: b.dataset.lanceurId, sortId: b.dataset.sortId }));
      case 'poser-affliction': {
        const sel = document.querySelector(`tr[data-participant="${CSS.escape(id)}"] select[data-affliction]`);
        const affliction = sel?.value;
        if (!affliction) return bloquerSaisie(sel, 'Choisissez une affliction à poser.');
        return surRencontre('affliction', s => R.poserAffliction(s, { id, affliction }));
      }
      // Une affliction posée à la main n'a pas de durée : sans ce bouton, seul « Annuler » l'ôtait (p. 42).
      case 'retirer-affliction': return surRencontre('affliction', s => R.retirerAffliction(s, { id, affliction: b.dataset.retirer }));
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
      case 'restaurer': return seance.restaurer(id).then(() => { ui.versions = false; ui.compo = {}; rendre(); message('Version précédente restaurée.'); }, e => message(e.message, 'erreur'));
      case 'effacer': return confirmer(b, 'Confirmer : repartir de la réserve de départ', async () => {
        try { await seance.effacer(); } catch (erreur) { return message(erreur.message, 'erreur'); }
        ui.edition = null; ui.compo = {}; ui.onglet = 'preparer'; rendre();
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
    // case d'un talent durable à condition sur la ligne d'un participant : bascule par le MJ (annulable comme les autres actions)
    if (el.dataset?.talentEtat) {
      const pid = el.closest('tr[data-participant]')?.dataset.participant;
      if (!pid) return;
      return surRencontre('talent-etat', s => R.basculerTalent(s, { id: pid, cle: el.dataset.talentEtat, index: Number(el.dataset.index), actif: el.checked }));
    }
    if (el.closest?.('#form-profil')) {
      // change d'un champ texte/nombre : « input » a déjà tout mis à jour, ne pas reconstruire
      // (reconstruire détruirait la cible du clic) ; le sélecteur de sort d'ascendance est
      // lu à la validation, pas besoin de reconstruire non plus
      if (el.matches?.('input[type="text"], input[type="number"], textarea, select[name="magie-ascendance-sort-id"]')) return;
      return majFormProfil();
    }
    const fs = el.closest?.('[data-form]');
    if (fs) {
      // talents à choix exclusif (« soit… soit ») : cocher l'un décoche les autres du même groupe
      if (el.matches?.('input[data-talent][data-choix]') && el.checked) {
        for (const autre of fs.querySelectorAll(`input[data-talent][data-choix="${el.dataset.choix}"]`)) if (autre !== el) autre.checked = false;
      }
      return majForm(fs);
    }
  });
  document.addEventListener('input', ev => {
    const el = ev.target;
    if (el.closest?.('#form-profil')) return majFormProfil();
    if (el.id === 'biblio-recherche') return rendreBiblio();
    const fs = el.closest?.('[data-form]');
    if (fs) return majForm(fs);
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
    message('Téléchargement demandé. Vérifiez le fichier de sauvegarde.');
  }

  function importerFichier(input) {
    const fichier = input.files[0];
    if (!fichier) return;
    const lecteur = new FileReader();
    lecteur.onload = async () => {
      try {
        const bilan = await seance.importer(String(lecteur.result));
        ui.edition = null; ui.compo = {}; ui.epique = null; rendre();
        message(`Sauvegarde chargée : ${bilan.profils} profil(s)${bilan.rencontre ? ', rencontre en cours' : ''}. ${seance.etatSauvegarde().disponible ? 'La séance précédente reste dans « Versions précédentes ».' : 'En mémoire uniquement. Exportez avant de quitter.'}`);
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
    envelopper = brancherBibliotheque($('#biblio-listes'), seance, ui, ascendanceDe, agir, rendre, message);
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
  }
  demarrer();
}

// Porte de connexion (10/12/2026) : l'interface ne se lance qu'une fois le compte Google connecté.
let sortie;
if (typeof document !== 'undefined' && document.getElementById('ombre-app')) {
  exigerConnexion(undefined, () => sortie?.fermer()).then(lancerInterface);
}
