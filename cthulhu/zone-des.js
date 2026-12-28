/**
 * Zone de dés d'un écran de jeu : cases à saisir ou à lancer, dés bonus et malus nets affichés à côté, cases qui suivent les
 * demandes du moteur sans perdre la saisie ni le focus. Aucune règle ici : les tirages et les demandes viennent de l'appelant.
 * Destinée au socle commun (`js/ui/`) avant le chantier d'Imperium : n'importer ici rien de `cthulhu/`.
 */
import { esc } from '../js/ui/socle-jeu.js';

/** Texte à côté d'une case de d100 : les dés bonus ou malus nets que le moteur y appliquera, puis le détail du dernier tirage. */
export const libelleDesNets = net => (net ? `${Math.abs(net)} dé${Math.abs(net) > 1 ? 's' : ''} ${net > 0 ? 'bonus' : 'malus'}` : '');
function rendreDesNets(zone) {
  const net = Number(zone.dataset.net) || 0;
  zone.textContent = [libelleDesNets(net), zone.dataset.detail].filter(Boolean).join(' — ');
}
export const zoneDesNets = id => `<small class="des-nets" data-pour="${id}" aria-live="polite"></small>`;

/**
 * Zone de dés d'une page. `tirerCase(des, random)` : tirage ordinaire ; `tirerD100(net, random)` : d100 avec dés nets, `{ jet, detail }` ;
 * `ajouterBoutonsLancer(zone)` : pose les boutons « Lancer » (socle).
 */
export function creerZoneDes({ tirerCase, tirerD100, ajouterBoutonsLancer }) {
  const $ = sel => document.querySelector(sel);
  /** Dernier tirage fait au bouton « Lancer » par id de case d100 : permet d'effacer un jet périmé quand les dés nets changent. */
  const lances = new Map();

  /**
   * Bouton « Lancer » d'une case de d100 : avec des dés bonus ou malus nets sur la case (`data-net`, posé par `majDesNets` d'après le
   * moteur), il tire une unité et 1 + n dizaines et garde le meilleur ou le pire (p. 87-89), puis écrit les dés tirés à côté de la case.
   */
  function tirerCaseDeLaPage(des, random, input) {
    if (String(des).toLowerCase() !== 'd100') return tirerCase(des, random);
    const net = Number(input?.dataset?.net) || 0;
    const zone = input?.id ? document.querySelector(`.des-nets[data-pour="${input.id}"]`) : null;
    let jet, detail = '';
    if (net) {
      const t = tirerD100(net, random);
      jet = t.jet;
      detail = t.detail;
    } else {
      jet = tirerCase(des, random);
    }
    if (zone) {
      if (detail) zone.dataset.detail = detail; else delete zone.dataset.detail;
      rendreDesNets(zone);
    }
    if (input?.id) lances.set(input.id, { valeur: String(jet), net, detail, justeLance: true });
    return jet;
  }

  /** Assigne à chaque demande de `plan.demandes` son identifiant DOM et sa clé sémantique stable (`type|pour|qui|occ`). */
  function indexerDemandes(prefixe, demandes = []) {
    let iD100 = 0, iLancer = 0;
    const occ = Object.create(null);
    return demandes.map(d => {
      const base = `${d.type}|${d.pour ?? ''}|${d.qui ?? ''}`;
      const rang = (occ[base] = (occ[base] ?? 0) + 1) - 1;
      const cle = `${base}|${rang}`;
      const id = d.type === 'd100' ? `${prefixe}-d100-${iD100++}` : `${prefixe}-lancer-${iLancer++}`;
      return { ...d, id, cle };
    });
  }

  /** Lit les saisies actuelles d'une zone dynamique : `{ d100, lancers }` dans l'ordre du DOM (`undefined` si vide ou invalide). */
  function lireSaisiesZone(zone) {
    const d100 = [], lancers = [];
    if (!zone) return { d100, lancers };
    for (const el of zone.querySelectorAll('input[data-champ-des]')) {
      const brut = String(el.value ?? '').trim();
      const n = brut === '' ? NaN : Number(brut);
      const v = Number.isInteger(n) ? n : undefined;
      if (el.dataset.champDes === 'd100') d100.push(v);
      else lancers.push(v);
    }
    return { d100, lancers };
  }

  /** HTML des cases de dés prédites par `sonderMagie` (chaque d100 porte son `data-net` et sa zone `.des-nets`). */
  function casesDemandesHtml(prefixe, plan) {
    const items = indexerDemandes(prefixe, plan?.demandes ?? []);
    return items.map(d => {
      if (d.type === 'd100') {
        const net = d.net || 0;
        return `<label>${esc(d.libelle)} <input type="number" min="1" max="100" id="${esc(d.id)}" data-champ-des="d100" data-des="d100" data-net="${net}" data-cle-demande="${esc(d.cle)}" class="d100-inline" aria-label="${esc(d.libelle)}"></label>${zoneDesNets(d.id)}`;
      }
      return `<label>${esc(d.libelle)} <input type="number" min="${d.min ?? 0}"${d.max !== null && d.max !== undefined ? ` max="${d.max}"` : ''} id="${esc(d.id)}" data-champ-des="lancer" data-des="${esc(d.expression)}" data-cle-demande="${esc(d.cle)}" class="d100-inline" inputmode="numeric" aria-label="${esc(d.libelle)}"></label>`;
    }).join(' ');
  }

  /** Met à jour en place une zone de dés dynamiques : conserve les saisies par clé sémantique et le focus de la case active. */
  function majZoneDemandes(zone, prefixe, sonder, gardees = null, secondePasse = false) {
    if (!zone) return null;
    const actifEl = document.activeElement;
    const actifCle = actifEl && zone.contains(actifEl) ? (actifEl.dataset?.cleDemande || actifEl.id) : null;
    const avantParCle = new Map();
    const avantExprParCle = new Map();
    const avantParId = new Map();
    for (const i of zone.querySelectorAll('input[data-champ-des]')) {
      if (i.dataset?.cleDemande) {
        avantParCle.set(i.dataset.cleDemande, i.value);
        avantExprParCle.set(i.dataset.cleDemande, i.dataset.des ?? '');
      }
      if (i.id) avantParId.set(i.id, i.value);
    }
    const saisies = lireSaisiesZone(zone);
    let plan = null;
    try { plan = sonder(saisies); } catch { plan = { demandes: [], d100: 0, lancers: [], nets: [], pret: false }; }
    const html = casesDemandesHtml(prefixe, plan);
    const change = zone.dataset.htmlDemandes !== html;
    if (change) {
      zone.dataset.htmlDemandes = html;
      zone.innerHTML = html;
    }
    const items = indexerDemandes(prefixe, plan?.demandes ?? []);
    let restaure = false;
    for (const d of items) {
      const el = zone.querySelector(`#${CSS.escape(d.id)}`);
      if (!el) continue;
      if (change) {
        const exprAttendue = d.type === 'd100' ? 'd100' : String(d.expression ?? '');
        const memeExpr = avantParCle.has(d.cle) && avantExprParCle.get(d.cle) === exprAttendue;
        const v = memeExpr ? avantParCle.get(d.cle) : (gardees?.get(d.id) ?? (avantParCle.has(d.cle) ? '' : avantParId.get(d.id)));
        if (v !== undefined) { el.value = v; if (String(v).trim() !== '') restaure = true; }
      }
      if (d.type === 'd100') {
        const net = d.net || 0;
        const lance = lances.get(d.id);
        const zNet = zone.querySelector(`.des-nets[data-pour="${d.id}"]`);
        if (el.value === '') { lances.delete(d.id); if (zNet) delete zNet.dataset.detail; }
        else if (lance && lance.net !== net) { el.value = ''; lances.delete(d.id); if (zNet) delete zNet.dataset.detail; }
        else if (lance && lance.valeur === el.value && lance.detail && zNet) zNet.dataset.detail = lance.detail;
        el.dataset.net = String(net);
        if (zNet) { zNet.dataset.net = String(net); rendreDesNets(zNet); }
      }
    }
    if (change && actifCle) {
      const cibleFocus = zone.querySelector(`[data-cle-demande="${CSS.escape(actifCle)}"]`) ?? zone.querySelector(`#${CSS.escape(actifCle)}`);
      if (cibleFocus && document.activeElement !== cibleFocus) cibleFocus.focus();
    }
    ajouterBoutonsLancer(zone);
    if (change && restaure && !secondePasse) return majZoneDemandes(zone, prefixe, sonder, null, true);
    return plan;
  }

  /** Liste des champs à passer à `jouerSaisi` pour une zone dynamique (synchronise d'abord la zone avec les saisies courantes). */
  function champsZoneDemandes(zone, prefixe, sonder) {
    const plan = majZoneDemandes(zone, prefixe, sonder);
    if (!plan) return [];
    return indexerDemandes(prefixe, plan.demandes).map(d => ({
      sel: `#${d.id}`, id: d.id, type: d.type, ...(d.type === 'lancer' ? { des: d.expression } : {}), libelle: d.libelle
    }));
  }

  /** Le MJ tape lui-même un d100 : le détail du dernier tirage ne vaut plus. */
  function saisirD100(el) {
    const lance = lances.get(el.id);
    if (lance?.justeLance) lance.justeLance = false;
    else {
      lances.delete(el.id);
      const zone = document.querySelector(`.des-nets[data-pour="${el.id}"]`);
      if (zone) { delete zone.dataset.detail; rendreDesNets(zone); }
    }
  }

  /**
   * Pose les dés nets de chaque case : affichés à côté, et sur la case (`data-net`) pour que « Lancer » tire les bons dés.
   * Un jet tiré avec d'autres dés nets est vidé, avec son détail.
   */
  function poserDesNets(ids, nets) {
    ids.forEach((id, i) => {
      const zone = document.querySelector(`.des-nets[data-pour="${id}"]`);
      if (!zone) return;
      const el = $(`#${id}`);
      const net = nets?.[i] ?? 0;
      const lance = lances.get(id);
      if (el) {
        if (el.value === '') { lances.delete(id); delete zone.dataset.detail; }
        else if (lance && lance.net !== net) { el.value = ''; lances.delete(id); delete zone.dataset.detail; }
        else if (lance && lance.valeur === el.value && lance.detail) zone.dataset.detail = lance.detail;
        el.dataset.net = String(net);
      }
      zone.dataset.net = String(net);
      rendreDesNets(zone);
    });
  }

  return { lances, tirerCaseDeLaPage, majZoneDemandes, champsZoneDemandes, saisirD100, poserDesNets };
}
