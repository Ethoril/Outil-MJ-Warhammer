/**
 * Magie à l’écran Jouer de Cthulhu : lancer un sort, sort en attente de résolution, redoublement, opposition de POU, effets en cours.
 */
import { esc } from '../js/ui/socle-jeu.js';
import { seuilDeDifficulte, LIBELLE_DIFFICULTE, difficulteContreValeur } from './regles.js';
import { planLancerSort, evaluerResolutionSort, planRedoublerSort, planActionMagie } from './saisie-des.js';
import { trouverSort, PALIERS_SUGGESTION, TABLES_EFFETS_COLLATERAUX, sortsProposes } from './sorts.js';
import { options, $, nombre, rendreTest } from './ui-commun.js';
import * as R from './rencontre.js';

/** `lirePlanRes()` : plan de la résolution en attente, tenu par la page ; `majZoneDemandes` vient de `js/ui/zone-des.js`, le reste du socle. */
export function creerMagie({ rencontre, rendreChamps, majZoneDemandes, lirePlanRes }) {
  /** Fiche d'informations affichée avant de lancer : coût, temps, portée, durée, conditions, rappel et page imprimée. */
  function infosSortHtml(acteur, sortId) {
    if (sortId === '__libre__') {
      return '<p><strong>Sort libre du MJ</strong> : saisissez le nom, les coûts, le temps et les effets du sort (Gardien p. 162-165, 227).</p>';
    }
    const sort = trouverSort(sortId);
    if (!sort) return '';
    const couts = [
      sort.coutPM && sort.coutPM !== '0' ? `PM : ${sort.coutPMDetail || sort.coutPM}` : null,
      sort.coutSAN ? `SAN : ${sort.coutSAN}` : null,
      sort.coutPOU ? `POU : ${sort.coutPOU}` : null,
      sort.autreCout ? sort.autreCout : null
    ].filter(Boolean).join(' · ') || 'aucun';
    const premier = acteur?.kind === 'PJ' && !R.estSortMaitrise(acteur, sort.id)
      ? `<p><em>Premier lancement : test majeur de POU (seuil ${seuilDeDifficulte(acteur.carac.POU, 'majeure')} %, Gardien p. 164).</em></p>` : '';
    return `<p><strong>${esc(sort.nom)}</strong> — Manuel du Gardien p. ${esc(sort.pages.join('-'))}</p>
      <p><strong>Coût :</strong> ${esc(couts)} · <strong>Temps :</strong> ${esc(sort.tempsTexte)} · <strong>Portée :</strong> ${esc(sort.portee ?? 'non précisée au livre')}${sort.duree ? ` · <strong>Durée :</strong> ${esc(sort.duree)}` : ''}</p>
      ${sort.conditions ? `<p><strong>Conditions :</strong> ${esc(sort.conditions)}</p>` : ''}
      <p><small>${esc(sort.joue)}${sort.rappel ? ` — ${esc(sort.rappel)}` : ''}</small></p>${premier}`;
  }

  /** Champs de paramètres propres au sort choisi (uniquement ce que ce sort demande). */
  function paramsSortHtml(r, acteur, sortId) {
    const adversaires = r.participants.filter(p => R.enJeu(p) && p.id !== acteur.id);
    adversaires.sort((x, y) => Number((x.camp === 'pj') === (acteur.camp === 'pj')) - Number((y.camp === 'pj') === (acteur.camp === 'pj')));
    const optsAdv = adversaires.map(p => `<option value="${esc(p.id)}">${esc(p.nom)}${(p.camp === 'pj') === (acteur.camp === 'pj') ? ' (même camp)' : ''}</option>`).join('');
    const vivants = r.participants.filter(R.enJeu);
    if (sortId === '__libre__') {
      return `<div class="champs">
        <label>Nom du sort <input type="text" id="sort-libre-nom" placeholder="Nom du sort"></label>
        <label>Coût PM <input type="text" id="sort-libre-pm" value="2" size="6"></label>
        <label>Coût SAN <input type="text" id="sort-libre-san" placeholder="ex. 1D6" size="6"></label>
        <label>Coût POU <input type="text" id="sort-libre-pou" placeholder="ex. 1" size="5"></label>
        <label>Temps (rounds) <input type="text" id="sort-libre-temps" value="0" size="5" title="0 = instantané, entier ≥ 1, ou 1D3"></label>
        <label>Dégâts <input type="text" id="sort-libre-degats" placeholder="ex. 1D8" size="7"></label>
        <label>Durée <input type="text" id="sort-libre-duree" placeholder="rounds ou texte" size="10"></label>
        <label>Effet noté <input type="text" id="sort-libre-effet" placeholder="effet au journal"></label>
      </div>
      <div class="champs">
        <label>Cible <select id="sort-cible"><option value="">aucune cible</option>${options(vivants)}</select></label>
        <label><input type="checkbox" id="sort-libre-opposition"> opposition POU contre POU</label>
        <label><input type="checkbox" id="sort-libre-puissant"> sort puissant (Table 2 par défaut)</label>
        <label title="Par défaut, une protection ne réduit pas les dégâts des attaques par magie (Gardien p. 96)"><input type="checkbox" id="sort-armure"> l’armure compte</label>
      </div>
      <div id="sort-libre-mods" class="champs" hidden>
        <label>Dés bonus lanceur <input type="number" id="sort-bonus-lanceur" min="0" max="2" value="0"></label>
        <label>Dés malus lanceur <input type="number" id="sort-malus-lanceur" min="0" max="2" value="0"></label>
        <label>Dés bonus cible <input type="number" id="sort-bonus-cible" min="0" max="2" value="0"></label>
        <label>Dés malus cible <input type="number" id="sort-malus-cible" min="0" max="2" value="0"></label>
      </div>`;
    }
    const sort = trouverSort(sortId);
    if (!sort) return '';
    const blocs = [];
    if (sort.id === 'immunisation') {
      const tous = [acteur, ...adversaires];
      blocs.push(`<label>Cible <select id="sort-cible">${tous.map(p => `<option value="${esc(p.id)}"${p.id === acteur.id ? ' selected' : ''}>${esc(p.nom)}${p.id === acteur.id ? ' (soi-même)' : ''}</option>`).join('')}</select></label>`);
    } else if (sort.cibleRequise) {
      blocs.push(`<label>Cible <select id="sort-cible" data-suit-cible>${optsAdv}</select></label>`);
    }
    if (sort.id === 'signe-rouge-shudde-mell') {
      const ciblesZone = adversaires.map(p => `<label><input type="checkbox" data-sort-zone-cible="${esc(p.id)}"> ${esc(p.nom)}</label> <select data-sort-zone-dist="${esc(p.id)}" aria-label="Zone de ${esc(p.nom)}"><option value="proche">≤ 10 m (1D3 PV)</option><option value="loin">10-30 m (1 PV)</option></select>`).join(' · ');
      blocs.push(`<div class="champs"><strong>Cibles en zone (dès le round suivant) :</strong> ${ciblesZone || '<small>aucune autre cible en jeu</small>'}</div>`);
    }
    if (['variable_fletrissement', 'variable_immunisation', 'variable_poing'].includes(sort.modeCout)) {
      const def = sort.modeCout === 'variable_poing' ? 2 : 1;
      blocs.push(`<label>PM investis <input type="number" id="sort-pm" min="1" value="${def}" class="d100-inline"></label>`);
    }
    if (sort.modeCout === 'variable_poing') {
      blocs.push(`<label title="+1 PM par tranche de 10 m au-delà des 10 premiers mètres (Gardien p. 260)">Distance (m) <input type="number" id="sort-distance" min="0" step="1" value="10" class="d100-inline"></label>`);
    }
    if (sort.modeCout === 'tranches_tai') {
      const cibleDef = adversaires[0];
      const tranchesDef = Math.max(1, Math.floor((cibleDef?.carac?.TAI ?? 15) / 15));
      blocs.push(`<label><input type="checkbox" id="sort-chair-vivante" checked> chair vivante (5 PM/tranche, 1D6 SAN ; décoché = chair morte, 1 PM, 1D4 SAN)</label>`);
      blocs.push(`<label title="1 tranche par 15 points de TAI de la cible (Gardien p. 240)">Tranches de 15 TAI <input type="number" id="sort-tranches-tai" min="1" value="${tranchesDef}" class="d100-inline"></label>`);
    }
    if (sort.modeCout === 'palier_suggestion') {
      blocs.push(`<label>Palier <select id="sort-palier">${Object.values(PALIERS_SUGGESTION).map(pa => `<option value="${esc(pa.id)}">${esc(pa.libelle)} (${pa.pm} PM, ${pa.san} SAN)</option>`).join('')}</select></label>`);
    }
    if (sort.modeCout === 'dose_suleiman') {
      blocs.push(`<label>Doses <input type="number" id="sort-doses" min="1" value="1" class="d100-inline"></label>`);
      blocs.push(`<label title="0 PM si les doses ont déjà été préparées à l’avance (Gardien p. 262)"><input type="checkbox" id="sort-dose-prete"> dose déjà préparée (0 PM)</label>`);
      blocs.push(`<label title="Extraterrestres et entités d’autres plans seulement ; sans effet sur Profond ou shoggoth (p. 262)">Cible <select id="sort-cible-valide"><option value="">auto (mi-go : oui ; humain, Profond : non ; autre créature : à choisir)</option><option value="true">entité non terrestre valide</option><option value="false">sans effet sur cette cible</option></select></label>`);
    }
    if (sort.opposition === 'POU' || sort.opposition === 'POU_PAR_ROUND' || sort.opposition === 'JET_POU') {
      const de = (libelle, id) => `<label>${libelle} <input type="number" id="${id}" min="0" max="2" value="0"></label>`;
      blocs.push(`<details class="autres-reglages"><summary>+ dés du Gardien…</summary>${de('Dés bonus lanceur', 'sort-bonus-lanceur')}${de('Dés malus lanceur', 'sort-malus-lanceur')}${
        sort.opposition !== 'JET_POU' ? de('Dés bonus cible', 'sort-bonus-cible') + de('Dés malus cible', 'sort-malus-cible') : ''}</details>`);
    }
    if (sort.degats) {
      blocs.push(`<label title="Par défaut, une protection ne réduit pas les dégâts des attaques par magie (Gardien p. 96)"><input type="checkbox" id="sort-armure"> l’armure compte</label>`);
    }
    return blocs.length ? `<div class="champs">${blocs.join(' ')}</div>` : '';
  }

  /** Paramètres lus dans le formulaire « Lancer un sort » pour `R.lancerSort` et `planLancerSort`. */
  function paramsSort(acteur) {
    const sortId = $('#sort-id')?.value;
    const base = {
      lanceurId: acteur.id,
      cibleId: $('#sort-cible')?.value || null,
      armureCompte: $('#sort-armure')?.checked === true,
      bonusLanceur: nombre('#sort-bonus-lanceur'),
      malusLanceur: nombre('#sort-malus-lanceur'),
      bonusCible: nombre('#sort-bonus-cible'),
      malusCible: nombre('#sort-malus-cible')
    };
    if (sortId === '__libre__') {
      const tempsBrut = ($('#sort-libre-temps')?.value ?? '0').trim();
      const tempsRounds = tempsBrut === '1D3' || tempsBrut === '1d3' ? '1D3' : (Number.isInteger(Number(tempsBrut)) && Number(tempsBrut) >= 0 ? Number(tempsBrut) : 0);
      const dureeBrut = ($('#sort-libre-duree')?.value ?? '').trim();
      const duree = dureeBrut === '' ? null : (/^\d+$/.test(dureeBrut) ? Number(dureeBrut) : dureeBrut);
      return {
        ...base,
        sortLibre: {
          nom: ($('#sort-libre-nom')?.value ?? '').trim(),
          coutPM: ($('#sort-libre-pm')?.value ?? '0').trim(),
          coutSAN: ($('#sort-libre-san')?.value ?? '').trim() || null,
          coutPOU: ($('#sort-libre-pou')?.value ?? '').trim() || null,
          tempsRounds,
          opposition: $('#sort-libre-opposition')?.checked === true,
          degats: ($('#sort-libre-degats')?.value ?? '').trim() || null,
          duree,
          effet: ($('#sort-libre-effet')?.value ?? '').trim(),
          puissant: $('#sort-libre-puissant')?.checked === true
        }
      };
    }
    const sort = trouverSort(sortId);
    if (!sort) return base;
    const p = { ...base, sortId: sort.id };
    if ($('#sort-pm')) p.pmInvestis = Number($('#sort-pm').value);
    if ($('#sort-distance')) p.distance = Number($('#sort-distance').value) || 0;
    if ($('#sort-chair-vivante')) p.chairVivante = $('#sort-chair-vivante').checked;
    if ($('#sort-tranches-tai')) p.tranchesTai = Number($('#sort-tranches-tai').value);
    if ($('#sort-palier')) p.palier = $('#sort-palier').value;
    if ($('#sort-doses')) p.doses = Number($('#sort-doses').value);
    if ($('#sort-dose-prete')) p.dosePrete = $('#sort-dose-prete').checked;
    if ($('#sort-cible-valide') && $('#sort-cible-valide').value !== '') p.cibleValide = $('#sort-cible-valide').value === 'true';
    if (sort.id === 'signe-rouge-shudde-mell') {
      p.ciblesZone = [...document.querySelectorAll('[data-sort-zone-cible]:checked')].map(c => ({
        id: c.dataset.sortZoneCible,
        zone: document.querySelector(`[data-sort-zone-dist="${CSS.escape(c.dataset.sortZoneCible)}"]`)?.value || 'proche'
      }));
    }
    return p;
  }

  function majSortDes(gardees = null) {
    const r = rencontre(), acteur = r && R.acteurCourant(r);
    const zone = $('#sort-des-zone');
    if (!r || !acteur || !zone || r.enAttente) return;
    const params = paramsSort(acteur);
    majZoneDemandes(zone, 'sort', saisies => planLancerSort(r, params, saisies), gardees);
  }

  function majSortZone(gardees = null, brouillonsSortZone = null) {
    const r = rencontre(), acteur = r && R.acteurCourant(r);
    const sel = $('#sort-id');
    if (!r || !acteur || !sel) return;
    const sortId = sel.value;
    const infos = $('#sort-infos');
    if (infos) infos.innerHTML = infosSortHtml(acteur, sortId);
    const pZone = $('#sort-params-zone');
    if (pZone) {
      pZone.innerHTML = paramsSortHtml(r, acteur, sortId);
      if (gardees) rendreChamps(pZone, gardees);
      if (brouillonsSortZone) {
        for (const [id, b] of brouillonsSortZone) {
          const cb = pZone.querySelector(`[data-sort-zone-cible="${CSS.escape(id)}"]`);
          const dist = pZone.querySelector(`[data-sort-zone-dist="${CSS.escape(id)}"]`);
          if (cb) cb.checked = b.checked;
          if (dist) dist.value = b.zone;
        }
      }
      const mods = $('#sort-libre-mods');
      if (mods) mods.hidden = !$('#sort-libre-opposition')?.checked;
    }
    majSortDes(gardees);
  }

  function boutonsChanceSort(r, role) {
    const e = r.enAttente;
    if (!e || e.type !== 'sort') return '';
    const id = role === 'cible' ? e.cibleId : e.lanceurId;
    const qui = R.participant(r, id);
    if (!qui || qui.kind !== 'PJ') return '';
    const boutons = R.offresChance(r, role).map(({ niveau, cout }) =>
      `<button type="button" data-chance="${role}" data-niveau="${niveau}">Chance −${cout} → ${LIBELLE_DIFFICULTE[niveau]}</button>`).join('');
    return boutons ? `<div class="chance">${esc(qui.nom)} (Chance ${qui.chance}) : ${boutons}</div>` : '';
  }

  /** Écran de résolution d'un sort ou d'un redoublement raté en attente (point 3). */
  function rendreResolutionSort(r, e, planRes) {
    const lanceur = R.participant(r, e.lanceurId);
    const cible = e.cibleId ? R.participant(r, e.cibleId) : null;
    const pageTxt = e.sort.page ? ` <small>(p. ${e.sort.page})</small>` : '';

    if (e.type === 'sort-redoublement-rate') {
      const listeTable = e.table === 2 ? TABLES_EFFETS_COLLATERAUX.table2 : TABLES_EFFETS_COLLATERAUX.table1;
      return `<h3>Redoublement raté : ${esc(e.sort.nom)} (${esc(lanceur.nom)})${pageTxt}</h3>
        ${rendreTest(e.test, `${lanceur.nom} — POU majeur redoublé`)}
        <p class="avis">Le sort fonctionne quand même et devient maîtrisé, mais son coût habituel est payé en plus × 1D6, avec un effet collatéral (Chance interdite sur un test redoublé, Gardien p. 87 et 164-165).</p>
        <div class="champs">
          <label>Table d’effets collatéraux <select id="res-sort-table">
            <option value="1"${e.table === 1 ? ' selected' : ''}>Table 1 — Sorts moins puissants (p. 164)</option>
            <option value="2"${e.table === 2 ? ' selected' : ''}>Table 2 — Sorts plus puissants (p. 164)</option>
          </select></label>
          <label>Effet (1D8 ou choix du Gardien) <select id="res-sort-ligne">
            <option value=""${e.ligne === null ? ' selected' : ''}>Tirer 1D8</option>
            ${listeTable.map((t, i) => `<option value="${i + 1}"${e.ligne === i + 1 ? ' selected' : ''}>${i + 1}. ${esc(t)}</option>`).join('')}
          </select></label>
        </div>
        <div id="res-sort-des-zone" class="saisie-des"></div>
        <p><button type="button" id="resoudre" class="principal">Appliquer les conséquences</button> <button type="button" id="abandonner">Abandonner</button></p>`;
    }

    const titre = `Sort : ${esc(e.sort.nom)} (${esc(lanceur.nom)}${cible && cible.id !== lanceur.id ? ` → ${esc(cible.nom)}` : ''})${pageTxt}`;

    if (e.phase === 'premier-lancement') {
      const blocRedoubler = !e.test.reussi ? `<fieldset id="res-redoubler-sort"><legend>Redoubler le lancement (repaie le coût, sans Chance — Gardien p. 164)</legend>
        <div id="res-redoubler-des-zone" class="saisie-des"></div>
        <button type="button" id="res-redoubler-btn">Redoubler le lancement</button></fieldset>` : '';
      return `<h3>${titre}</h3>
        ${rendreTest(e.test, `${lanceur.nom} — POU majeur (premier lancement)`)}
        ${boutonsChanceSort(r, 'incantation')}
        <p>${e.test.reussi
          ? 'Premier lancement réussi : le sort est maîtrisé et va s’appliquer (Gardien p. 164).'
          : 'Premier lancement raté : rien ne se passe (coût déjà payé, Gardien p. 164). Dépensez de la Chance ci-dessus, constatez l’échec, ou redoublez ci-dessous.'}</p>
        ${e.test.reussi ? '<div id="res-sort-des-zone" class="saisie-des"></div>' : ''}
        <p><button type="button" id="resoudre" class="principal">${e.test.reussi ? 'Poursuivre le sort' : 'Constater l’échec'}</button> <button type="button" id="abandonner">Abandonner</button></p>
        ${blocRedoubler}`;
    }

    if (e.phase === 'abouti') {
      return `<h3>${titre}</h3>
        <p>L’incantation de <strong>${esc(e.sort.nom)}</strong> aboutit : jetez le test du sort (Gardien p. 227).</p>
        <div id="res-sort-des-zone" class="saisie-des"></div>
        <p><button type="button" id="resoudre" class="principal">Lancer le test du sort</button> <button type="button" id="abandonner">Abandonner</button></p>`;
    }

    if (e.phase === 'concentration-a-jeter') {
      return `<h3>${titre}</h3>
        <p>Concentration sur <strong>${esc(e.sort.nom)}</strong> (round ${r.round}/${e.roundFin}) : opposition de POU requise (Gardien p. 265).</p>
        <div id="res-sort-des-zone" class="saisie-des"></div>
        <p><button type="button" id="resoudre" class="principal">Résoudre la concentration</button> <button type="button" id="abandonner">Abandonner</button></p>`;
    }

    if (e.phase === 'concentration') {
      const oppHtml = e.opposition?.auto
        ? `<p>Opposition de POU automatique : écart ≥ 100 (Gardien p. 227).</p>`
        : `${rendreTest(e.opposition?.lanceur, `${lanceur.nom} — POU`)}${rendreTest(e.opposition?.cible, `${cible?.nom ?? ''} — POU`)}${boutonsChanceSort(r, 'lanceur')}${boutonsChanceSort(r, 'cible')}`;
      return `<h3>${titre}</h3>
        <p>Concentration sur <strong>${esc(e.sort.nom)}</strong> (${e.duree} rounds, aboutit au round ${e.roundFin}).</p>
        ${oppHtml}
        <div id="res-sort-des-zone" class="saisie-des"></div>
        <p><button type="button" id="resoudre" class="principal">Poursuivre la concentration</button> <button type="button" id="abandonner">Abandonner</button></p>`;
    }

    // phase === 'effet'
    const oppHtml = e.opposition
      ? (e.opposition.auto
        ? '<p>Opposition de POU automatique : écart ≥ 100 (Gardien p. 227).</p>'
        : `${rendreTest(e.opposition.lanceur, `${lanceur.nom} — POU`)}${rendreTest(e.opposition.cible, `${cible?.nom ?? ''} — POU`)}${boutonsChanceSort(r, 'lanceur')}${boutonsChanceSort(r, 'cible')}`)
      : e.testPou ? rendreTest(e.testPou, `${lanceur.nom} — POU (${e.sort.nom})`) : '';
    const armureHtml = e.sort.degats && planRes?.touche
      ? `<p><label title="Par défaut, une protection ne réduit pas les dégâts des attaques par magie (Gardien p. 96)"><input type="checkbox" id="res-sort-armure"${e.options?.armureCompte ? ' checked' : ''}> l’armure compte</label></p>`
      : '';
    const poingInfo = e.sort.id === 'poing-yog-sothoth' && planRes?.touche ? '<p id="res-sort-poing-info" aria-live="polite"></p>' : '';
    const zoneDes = planRes?.touche
      ? `<div id="res-sort-des-zone" class="saisie-des"></div>`
      : '<p class="saisie-des"><small>Le sort échoue : aucun effet, aucun dé à saisir.</small></p>';
    return `<h3>${titre}</h3>
      ${oppHtml}${armureHtml}${poingInfo}${zoneDes}
      <p><button type="button" id="resoudre" class="principal">Résoudre le sort</button> <button type="button" id="abandonner">Abandonner</button></p>`;
  }

  function majResSortDes(gardees = null) {
    const r = rencontre();
    const zone = $('#res-sort-des-zone');
    const planRes = lirePlanRes();
    if (!r || !zone || !planRes?.sort) return;
    majZoneDemandes(zone, 'res-sort', saisies => evaluerResolutionSort(planRes, saisies), gardees);
    const infoPoing = $('#res-sort-poing-info');
    if (infoPoing && r.enAttente?.sort?.id === 'poing-yog-sothoth') {
      const cible = R.participant(r, r.enAttente.cibleId);
      const valFor = Number($('#res-sort-lancer-0')?.value);
      if (cible && Number.isInteger(valFor) && valFor > 0) {
        const recul = Math.max(0, Math.floor((valFor - (cible.carac.TAI || 0)) / 3));
        const impossible = valFor >= (cible.carac.CON || 0) + 100;
        const diff = impossible ? 'impossible (FOR ≥ CON + 100, p. 79 : assommé sans jet)' : `test ${LIBELLE_DIFFICULTE[difficulteContreValeur(valFor)]} de CON (${seuilDeDifficulte(cible.carac.CON, difficulteContreValeur(valFor))} %, exemple p. 260 / règle p. 75)`;
        infoPoing.textContent = `FOR ${valFor} contre CON ${cible.carac.CON} : ${diff} ; recul ${recul} m.`;
      } else infoPoing.textContent = '';
    }
  }

  function majResRedoublerDes(gardees = null) {
    const r = rencontre();
    const zone = $('#res-redoubler-des-zone');
    if (!r || !zone || r.enAttente?.type !== 'sort' || r.enAttente.phase !== 'premier-lancement') return;
    majZoneDemandes(zone, 'res-redoubler', saisies => planRedoublerSort(r, { lanceurId: r.enAttente.lanceurId }, saisies), gardees);
  }

  function rendreRedoublerSortDiffere(r, acteur) {
    const rates = R.sortsEnAttenteRedoublement(r, acteur.id);
    if (!rates.length) return '';
    return `<fieldset id="action-redoubler-sort"><legend>Redoubler un sort raté (Gardien p. 164)</legend>
      <label>Sort raté <select id="redoubler-sort-cle">${rates.map(x => `<option value="${esc(x.cleSort)}">${esc(x.sort.nom)}</option>`).join('')}</select></label>
      <div id="redoubler-sort-des-zone" class="saisie-des"></div>
      <button type="button" id="redoubler-sort-btn">Redoubler le sort</button></fieldset>`;
  }

  function majRedoublerDiffereDes(gardees = null) {
    const r = rencontre(), acteur = r && R.acteurCourant(r);
    const zone = $('#redoubler-sort-des-zone');
    if (!r || !acteur || !zone || r.enAttente) return;
    const cleSort = $('#redoubler-sort-cle')?.value;
    if (!cleSort) return;
    majZoneDemandes(zone, 'redoubler-sort', saisies => planRedoublerSort(r, { lanceurId: acteur.id, cleSort }, saisies), gardees);
  }

  function majEgalitePouDes(gardees = null) {
    const r = rencontre();
    const zone = $('#egalite-pou-des-zone');
    if (!r || !zone || r.enAttente?.type !== 'egalite-pou') return;
    const issue = $('#egalite-pou-issue')?.value || 'a';
    majZoneDemandes(zone, 'egalite-pou', saisies => planActionMagie(r, (s, d) => R.trancherEgalite(s, { issue }, d), saisies), gardees);
  }

  function rendreLancerSort(r, acteur) {
    if (acteur.incantation) {
      return `<fieldset id="action-sort"><legend>Magie (PM ${R.pmDe(acteur)}/${R.pmMaxDe(acteur)})</legend>
        <p class="avis">Incantation en cours : <strong>${esc(acteur.incantation.sort.nom)}</strong> — aboutira au round ${acteur.incantation.roundFin} (Gardien p. 227).${acteur.incantation.interruptionEnAttente ? ' Décidez dans « À décider » : interrompu ou continue.' : ''}</p></fieldset>`;
    }
    const proposes = sortsProposes(acteur);
    const opts = proposes.map(s => `<option value="${esc(s.id)}">${esc(s.nom)} (p. ${s.page})${acteur.kind === 'PJ' && R.estSortMaitrise(acteur, s.id) ? ' ★ maîtrisé' : ''}</option>`).join('')
      + '<option value="__libre__">— Sort libre du MJ —</option>';
    return `<fieldset id="action-sort"><legend>Lancer un sort (PM ${R.pmDe(acteur)}/${R.pmMaxDe(acteur)})</legend>
      <label>Sort <select id="sort-id">${opts}</select></label>
      <div id="sort-infos" class="sort-infos"></div>
      <div id="sort-params-zone"></div>
      <div id="sort-des-zone" class="saisie-des"></div>
      <button type="button" id="lancer-sort" class="principal">Lancer le sort</button></fieldset>`;
  }

  /** Badges d'effets de sorts actifs affichés sur la ligne du lanceur, de la cible et des cibles en zone (point 5). */
  function badgesEffetsSorts(r, p) {
    if (p.etat === 'mort') return '';
    const badges = [];
    for (const eff of R.effetsSortsActifs(r, p.id)) {
      const cible = eff.cibleId ? R.participant(r, eff.cibleId) : null;
      const fin = eff.roundFin ? ` (jusqu’au R${eff.roundFin})` : '';
      if (eff.lanceurId === p.id) {
        const prefixe = eff.lieAuLanceur ? 'Maintient' : 'Sort';
        badges.push(`<span class="badge sort-actif" title="${esc(eff.note ?? eff.nom)}">${prefixe} ${esc(eff.nom)}${cible && cible.id !== p.id ? ` → ${esc(cible.nom)}` : ''}${fin}</span>`);
      }
      if (eff.cibleId === p.id && eff.lanceurId !== p.id) {
        badges.push(`<span class="badge sort-actif" title="${esc(eff.note ?? eff.nom)}">Subit ${esc(eff.nom)}${fin}</span>`);
      }
      const z = (eff.ciblesZone ?? []).find(x => x.id === p.id);
      if (z) {
        badges.push(`<span class="badge sort-actif" title="${esc(eff.note ?? eff.nom)}">${esc(eff.nom)} (${z.zone === 'loin' ? '10-30 m' : '≤ 10 m'})</span>`);
      }
    }
    if (p.immunisation?.points > 0) {
      badges.push(`<span class="badge sort-actif" title="Armure contre les attaques non magiques (Gardien p. 240)">Immunisation (${p.immunisation.points}/${p.immunisation.max})</span>`);
    }
    for (const q of r.participants) {
      if (q.id !== p.id && q.etat !== 'mort' && q.immunisation?.points > 0 && q.immunisation.lanceurId === p.id) {
        badges.push(`<span class="badge sort-actif" title="Armure contre les attaques non magiques (Gardien p. 240)">Immunisation → ${esc(q.nom)} (${q.immunisation.points}/${q.immunisation.max})</span>`);
      }
    }
    return badges.length ? ` ${badges.join(' ')}` : '';
  }

  /** Liste des effets de sorts en cours avec bouton d'arrêt et réglage de zone du Signe Rouge (point 5). */
  function rendreEffetsSortsActifs(r) {
    const effets = R.effetsSortsActifs(r);
    const immus = r.participants.filter(p => p.etat !== 'mort' && p.immunisation?.points > 0);
    if (!effets.length && !immus.length) return '';
    const vivants = r.participants.filter(R.enJeu);
    const items = effets.map(eff => {
      const lanceur = R.participant(r, eff.lanceurId);
      const cible = eff.cibleId ? R.participant(r, eff.cibleId) : null;
      const fin = eff.roundFin ? ` — jusqu’au round ${eff.roundFin}` : '';
      let zoneHtml = '';
      if (eff.sortId === 'signe-rouge-shudde-mell') {
        const mapZone = new Map((eff.ciblesZone ?? []).map(z => [z.id, z.zone]));
        const candidats = vivants.filter(p => p.id !== eff.lanceurId);
        zoneHtml = `<div class="champs"><small>Zone du Signe Rouge :</small> ${candidats.map(p => {
          const z = mapZone.get(p.id);
          return `<label><input type="checkbox" data-signe-cible="${esc(eff.id)}:${esc(p.id)}"${z ? ' checked' : ''}> ${esc(p.nom)}</label> <select data-signe-zone="${esc(eff.id)}:${esc(p.id)}" aria-label="Zone du Signe Rouge pour ${esc(p.nom)}"><option value="proche"${z !== 'loin' ? ' selected' : ''}>≤ 10 m (1D3 PV)</option><option value="loin"${z === 'loin' ? ' selected' : ''}>10-30 m (1 PV)</option></select>`;
        }).join(' · ')}</div>`;
      }
      return `<li><strong>${esc(eff.nom)}</strong>${eff.page ? ` <small>(p. ${eff.page})</small>` : ''} — ${esc(lanceur?.nom ?? '?')}${cible ? ` → ${esc(cible.nom)}` : ''}${fin}
        <button type="button" data-action="arreter-effet-sort" data-effet-id="${esc(eff.id)}">Arrêter</button>
        ${eff.note ? `<br><small>${esc(eff.note)}</small>` : ''}${zoneHtml}</li>`;
    });
    for (const p of immus) {
      const lanceur = R.participant(r, p.immunisation.lanceurId);
      items.push(`<li><strong>Immunisation</strong> <small>(p. 240)</small> — ${lanceur && lanceur.id !== p.id ? `${esc(lanceur.nom)} → ` : ''}${esc(p.nom)} : ${p.immunisation.points}/${p.immunisation.max} points d’armure (non magique)
        <button type="button" data-action="arreter-effet-sort" data-id="${esc(p.id)}" data-sort-id="immunisation">Arrêter</button></li>`);
    }
    return `<section id="effets-sorts-actifs" class="effets-sorts" aria-label="Effets de sorts actifs"><h3>Effets de sorts actifs</h3><ul>${items.join('')}</ul></section>`;
  }

  /** Effets de sorts en cours et récupération des points de magie. */
  function rendreMagieEnCours(r) {
    const vivantsPm = r.participants.filter(x => x.etat !== 'mort');
    return `<h3>Magie en cours</h3>${rendreEffetsSortsActifs(r) || '<p><small>Aucun effet de sort actif.</small></p>'}
      ${vivantsPm.length ? `<p class="barre barre-pm"><label>Récupérer PM : <select id="rencontre-pm-qui"><option value="">tous les vivants</option>${options(vivantsPm)}</select></label> <label>Heures <input type="number" min="0" step="1" id="rencontre-pm-heures" value="1" class="d100-inline"></label> <button type="button" data-action="recuperer-pm" title="1 PM/h, 2 si POU > 100, 3 si POU > 200 ; ne rogne pas un surplus (Gardien p. 162-163)">Récupérer les PM</button></p>` : ''}`;
  }

  return {
    paramsSort, majSortDes, majSortZone, rendreResolutionSort, majResSortDes, majResRedoublerDes, rendreRedoublerSortDiffere,
    majRedoublerDiffereDes, majEgalitePouDes, rendreLancerSort, badgesEffetsSorts, rendreMagieEnCours
  };
}
