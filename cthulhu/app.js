/**
 * Page de L'Appel de Cthulhu 7e (lot C3 du chantier multi-jeux).
 *
 * Ce fichier porte l'interface, lancée seulement dans un navigateur (préparer, jouer, journal, fichiers).
 * La séance (`creerSeance` : état, historique, sauvegarde, fichiers) vit dans `seance.js`, sans DOM ; son API est
 * réexportée ici pour les imports existants.
 *
 * Imports : uniquement `cthulhu/` et les modules communs du chapeau (liste gardée par
 * tests/unit/chapeau/modules-communs.test.mjs). Rien de Warhammer. Le nom de la base et le préfixe des clés viennent du
 * registre `js/core/jeux.js` : aucune base ni clé `wfrp` n'est lue, écrite ni supprimée.
 */
import { participantCamp } from '../js/core/participant-camp.js';
import { esc, creerSocleJeu } from '../js/ui/socle-jeu.js';
import { grilleHtml, friseHtml, cartouchesHtml, barreActionsHtml, decisionsHtml, jaugeHtml, montrerBloc, montrerFiche, filtresHtml, appliquerFiltre } from '../js/ui/socle-ecran.js';
import { portraitsDe, cartesActions, blocParDefaut, ficheCibleHtml } from './ecran-jouer.js';
import { filtresVides, GENRES_PROFILS, GENRES_ARMES, choisisHtml } from './ecran-preparer.js';
import { creerLiaisonCarte } from './projection-carte.js';
import { LIBELLE_NIVEAU, LIBELLE_DIFFICULTE, seuilDeDifficulte, MODES_MELEE, MODES_SANS_DEFENSE, NATURES, naturesQuiComptent, risqueFonte, DIFFICULTES_TRANCHES, horsCarrure, difficulteContreValeur, plafondSalve } from './regles.js';
import {
  validerEntier, tirerCase, tirerD100, fournisseurStrict, planResolution, evaluerJetConBlessure, evaluerZone,
  planJetSan, planAction, planLancerSort, planRedoublerSort, evaluerResolutionSort, planPassageTour, planDebutRound, planActionMagie
} from './saisie-des.js';
import {
  ajouterArme, modifierArme, supprimerArme, ajouterProfil, supprimerProfil, normaliserProfil, valeursDerivees,
  nouvelleJournee, recupererPmReserve, fixerPmReserve, idDepuisNom, trouverProfil, CARACS, DEGATS_MINIMAUX, MECANISMES, ALIMENTATIONS, lireTranches, ecrireTranches
} from './profils.js';
import {
  LISTE_SORTS, TABLES_EFFETS_COLLATERAUX, PALIERS_SUGGESTION, trouverSort, sortsProposes
} from './sorts.js';
import * as R from './rencontre.js';
import { CREATURES_DEPART } from './donnees-depart.js';
import { EFFETS_AU_CHOIX, MARQUES_CTHULHU, cibleRequise, montrablesDe } from './effets-carte.js';
import { exigerConnexion } from '../js/core/connexion-requise.js';
import { creerSeance, remplacerProfil, corrigerSuivi, lireCompetences, ecrireCompetences } from './seance.js';

export * from './seance.js';

// ---------------------------------------------------------------------------
// Composition ordinaire et enquête partagent la sélection et la rencontre v1, même à la reprise.
// ---------------------------------------------------------------------------

const investigateurChoisi = (reserve, compo) => reserve.profils.some(p => p.kind === 'PJ' && compo[p.id]?.n);

export const estEnquete = r => r?.round === 0 && r.participants.some(p => p.kind === 'PJ');

export function composerSelection(etat, compo, { enquete = false } = {}) {
  if (etat.rencontre) return etat;
  if (enquete && !investigateurChoisi(etat.reserve, compo)) {
    throw new RangeError('Sélectionnez au moins un investigateur pour commencer une enquête.');
  }
  const entrees = [];
  for (const p of etat.reserve.profils) {
    const c = compo[p.id];
    if (!c?.n) continue;
    if (p.kind === 'PJ') entrees.push(p.id);
    else for (let i = 0; i < c.n; i++) entrees.push({ id: p.id, cachee: c.cachee ?? p.cachee });
  }
  return { ...etat, rencontre: R.composerRencontre(etat.reserve, entrees) };
}

/** L’identifiant libéré pourrait être réattribué à un homonyme avant le report du suivi. */
export function supprimerProfilDeSeance(etat, id) {
  if (etat.rencontre?.participants.some(p => p.kind === 'PJ' && p.profilId === id)) {
    throw new RangeError('Terminez d’abord la rencontre pour reporter le suivi de cet investigateur.');
  }
  return { ...etat, reserve: supprimerProfil(etat.reserve, id) };
}

// ---------------------------------------------------------------------------
// Interface (navigateur seulement)
// ---------------------------------------------------------------------------

const SOURCES = Object.fromEntries(CREATURES_DEPART.map(c => [c.id, c.source]));
const ETAT = { actif: 'actif', inconscient: 'inconscient', mourant: 'mourant', mort: 'mort' };
const LIBELLE_KIND = { PJ: 'Investigateurs', PNJ: 'PNJ', CREATURE: 'Créatures' };
const LIBELLE_CAMP = { pj: 'investigateurs', ennemi: 'adversaires', neutre: 'neutre' };

/** Texte à côté d'une case de d100 : les dés bonus ou malus nets que le moteur y appliquera, puis le détail du dernier tirage. */
const libelleDesNets = net => (net ? `${Math.abs(net)} dé${Math.abs(net) > 1 ? 's' : ''} ${net > 0 ? 'bonus' : 'malus'}` : '');
function rendreDesNets(zone) {
  const net = Number(zone.dataset.net) || 0;
  zone.textContent = [libelleDesNets(net), zone.dataset.detail].filter(Boolean).join(' — ');
}
const zoneDesNets = id => `<small class="des-nets" data-pour="${id}" aria-live="polite"></small>`;

/** Champs de l'action remis à zéro à chaque changement de tour (« Fin du tour », « Viser »…). */
const CHAMPS_TOUR = Object.freeze([
  'melee-attaque-d100', 'melee-defense-d100', 'melee-bonus', 'melee-malus',
  'man-attaque-d100', 'man-defense-d100', 'man-bonus', 'man-malus', 'man-bonus-cible', 'man-malus-cible',
  'tir-d100', 'tir-fonte-d100', 'plonge-d100', 'tir-bonus', 'tir-malus', 'tir-plonge', 'tir-foulee', 'tir-deplace',
  'tir-mode', 'tir-balles', 'tir-salve', 'tir-metres',
  'reparer-rounds', 'reparer-d100'
]);

function lancerInterface(compte) {
  const $ = sel => document.querySelector(sel);
  const ui = { onglet: 'preparer', edition: null, compo: {}, versions: false, filtres: filtresVides() };
  let seance = null;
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

  // Socle commun (js/ui/socle-jeu.js) : messages, dés saisis, actions, carte et auras, rendu commun, fichiers, démarrage.
  const socle = creerSocleJeu({
    jeu: 'cthulhu', ui, creerSeance, creerLiaisonCarte, tirerCase: tirerCaseDeLaPage, fournisseurStrict,
    apresCreerSeance: s => { seance = s; },
    texteRound: r => !r ? 'Aucune rencontre' : estEnquete(r) ? 'Scène d’enquête' : r.round ? `Round ${r.round}` : 'Avant le combat',
    rendrePanneaux: () => { rendrePreparer(); rendreJouer(); majBoutonsEnquete(); },
    remettreAZero: () => { ui.edition = null; ui.compo = {}; ui.filtres = filtresVides(); acteurDuRendu = null; lances.clear(); },
    resumeImport: bilan => `${bilan.profils} profil(s), ${bilan.armes} arme(s)`
  });
  const {
    message, ajouterBoutonsLancer, champsAVider, lireChamps, bloquerSaisie, agir, jouerSaisi, confirmer,
    garderChamps, rendreChamps, rendre, importerFichier, cliquer, rencontre
  } = socle;

  /** Plan de la résolution en attente affiché dans la fenêtre « Résoudre » (mis à jour à chaque rendu). */
  let planRes = null;
  /** Round et acteur du dernier rendu de l'action : un nouvel acteur reprend les réglages par défaut de la manœuvre (se libérer s'il est tenu). */
  let acteurDuRendu = null;
  /** Réglages du tir (cible, distance, cases) gardés pendant la résolution d'un test de série, rendus au test suivant (lot 6b). */
  let reglagesSerie = null;

  /**
   * Champs d'un jet de SAN pour un investigateur : d100 SAN, puis la perte (si la branche prédite par
   * `planJetSan` contient des dés), puis le d100 INT (si la perte vaut ≥ 5). Le coût invalide laisse le moteur
   * seul juge (il refusera l'action avec son message).
   */
  function champsJetSan(pj, cout, sels) {
    const base = [{ sel: sels.san, id: sels.idSan ?? null, type: 'd100', libelle: `d100 SAN (${pj.nom})` }];
    const lu = lireChamps(base);
    if (!lu.ok) return lu;
    const jet = lu.d100[0];
    const champs = [...base];
    let plan;
    try { plan = planJetSan(pj, cout, { jetSan: jet }); } catch { return { ok: true, champs }; }
    if (plan.champPerte) {
      const perte = { sel: sels.perte, id: sels.idPerte ?? null, type: 'lancer', des: plan.champPerte.expression, libelle: `Perte (${plan.champPerte.expression}) — ${pj.nom}` };
      const luPerte = lireChamps([perte]);
      if (!luPerte.ok) return luPerte;
      champs.push(perte);
      try { plan = planJetSan(pj, cout, { jetSan: jet, perte: luPerte.lancers[0] }); } catch { /* le moteur tranchera */ }
    }
    if (plan.jetIntRequis) champs.push({ sel: sels.int, id: sels.idInt ?? null, type: 'd100', libelle: `d100 INT (${pj.nom})` });
    return { ok: true, champs };
  }

  // --- Rendu : préparer -----------------------------------------------------------------------------------------------

  const pmActuelReserve = p => {
    const d = valeursDerivees(p);
    return p.kind === 'PJ' && p.suivi && Number.isFinite(p.suivi.pm) ? p.suivi.pm : d.pm;
  };

  function etatDuSuivi(p) {
    const s = p.suivi;
    if (!s) return '<small>neuf</small>';
    const d = valeursDerivees(p);
    const pm = Number.isFinite(s.pm) ? s.pm : d.pm;
    return `<small>PV ${s.pv}/${d.pvMax}${s.blessureGrave ? ' (blessure grave)' : ''} · PM ${pm}/${d.pm} · SAN ${s.san} · Chance ${s.chance}${s.folie ? ` · folie ${esc(s.folie)}` : ''}${s.etat !== 'actif' ? ` · ${ETAT[s.etat]}` : ''}</small>`;
  }

  /** Le Gardien corrige ce que l'investigateur garde entre deux rencontres ; pendant la sienne, c'est elle qui fait foi. */
  function correctionDuSuivi(p) {
    const s = p.suivi;
    if (!s || rencontre()?.participants.some(x => x.profilId === p.id)) return '';
    const d = valeursDerivees(p);
    const pm = Number.isFinite(s.pm) ? s.pm : d.pm;
    const options = (liste, choisi) => liste.map(([v, nom]) => `<option value="${v}"${v === choisi ? ' selected' : ''}>${nom}</option>`).join('');
    return `<details class="corriger-suivi"><summary>Corriger l’état de ${esc(p.nom)}</summary>
      <label>PV <input type="number" min="0" max="${d.pvMax}" data-suivi="pv" value="${s.pv}"></label>
      <label>PM <input type="number" min="0" data-suivi="pm" value="${pm}" title="Surplus au-dessus du maximum (${d.pm}) permis — Gardien p. 163"></label>
      <label>Chance <input type="number" min="0" max="99" data-suivi="chance" value="${s.chance ?? ''}"></label>
      <label>État <select data-suivi="etat">${options(Object.keys(ETAT).map(k => [k, ETAT[k]]), s.etat)}</select></label>
      <label>Folie <select data-suivi="folie">${options([['', 'aucune'], ['temporaire', 'temporaire'], ['persistante', 'persistante'], ['permanente', 'permanente']], s.folie ?? '')}</select></label>
      <label><input type="checkbox" data-suivi="blessureGrave"${s.blessureGrave ? ' checked' : ''}> blessure grave</label>
      <button type="button" data-action="corriger-suivi" data-id="${esc(p.id)}">Enregistrer l’état</button></details>`;
  }

  function ligneProfil(p) {
    const d = valeursDerivees(p);
    const pmActuel = pmActuelReserve(p);
    const enRencontre = Boolean(rencontre()?.participants.some(x => x.profilId === p.id));
    const c = ui.compo[p.id] ?? { n: 0, cachee: p.cachee };
    const source = SOURCES[p.id];
    const compo = p.kind === 'PJ'
      ? `<label title="Dans la rencontre"><input type="checkbox" data-compo="${esc(p.id)}"${c.n ? ' checked' : ''}> présent</label>`
      : `<label>× <input type="number" min="0" max="9" value="${c.n}" data-compo="${esc(p.id)}" aria-label="Nombre de ${esc(p.nom)} dans la rencontre"></label>
         <label title="Cachée au départ"><input type="checkbox" data-cachee="${esc(p.id)}"${c.cachee ? ' checked' : ''}> cachée</label>`;
    const reglagePm = p.kind === 'PJ' && !enRencontre
      ? `<span class="reglage-pm-reserve"><label>PM <input type="number" min="0" data-reserve-pm="${esc(p.id)}" value="${pmActuel}" class="pm-inline" aria-label="Points de magie de ${esc(p.nom)}"></label> <button type="button" data-action="fixer-pm-reserve" data-id="${esc(p.id)}" title="Fixer les PM (surplus au-dessus du maximum autorisé, Gardien p. 163)">Fixer PM</button></span>`
      : '';
    const valeurs = `PV ${d.pvMax} · PM ${pmActuel}/${d.pm} · DEX ${p.carac.DEX} · MVT ${d.mvt}${p.armure ? ` · armure ${p.armure}` : ''}${p.attaquesParRound > 1 ? ` · ${p.attaquesParRound} attaques/round` : ''}${p.coutSan ? ` · SAN ${esc(p.coutSan)}` : ''}${p.sorts?.length ? ` · ${p.sorts.length} sort(s) connu(s)` : ''}`;
    return `<tr class="camp-${participantCamp({ camp: p.camp, kind: p.kind })}" data-profil="${esc(p.id)}" data-genre="${esc(p.kind)}" data-cherche="${esc(`${p.nom} ${source?.livre ?? ''}`)}">
      <td class="compo">${compo}</td>
      <td><strong>${esc(p.nom)}</strong>${source ? `<br><small>${esc(source.livre)} p. ${esc(source.pages.at(-1))}</small>` : ''}${p.kind === 'PJ' ? `<br>${etatDuSuivi(p)}${reglagePm ? `<br>${reglagePm}` : ''}${correctionDuSuivi(p)}` : ''}</td>
      <td><small>${valeurs}</small></td>
      <td class="actions"><button type="button" data-action="modifier-profil" data-id="${esc(p.id)}">Modifier</button>
        <button type="button" data-action="supprimer-profil" data-id="${esc(p.id)}">Supprimer</button></td>
    </tr>`;
  }

  /** Armes rangées par catégorie (Table XVII, Gardien p. 405-407), dans l'ordre de première apparition ; sans catégorie : « Autres armes », en dernier. */
  function groupesDArmes(armes) {
    const groupes = new Map();
    for (const a of armes) {
      const c = a.categorie || 'Autres armes';
      if (!groupes.has(c)) groupes.set(c, []);
      groupes.get(c).push(a);
    }
    const autres = groupes.get('Autres armes');
    groupes.delete('Autres armes');
    return [...groupes, ...(autres ? [['Autres armes', autres]] : [])];
  }

  const optionsArmes = (reserve, type, choisie, vide) => {
    const option = a => `<option value="${esc(a.id)}"${a.id === choisie ? ' selected' : ''}>${esc(a.nom)}</option>`;
    const groupes = groupesDArmes(Object.values(reserve.armes).filter(a => a.type === type));
    return `<option value="">${vide}</option>` + (groupes.length === 1 ? groupes[0][1].map(option).join('')
      : groupes.map(([c, liste]) => `<optgroup label="${esc(c)}">${liste.map(option).join('')}</optgroup>`).join(''));
  };

  function formulaireProfil(reserve) {
    const p = ui.edition.id ? trouverProfil(reserve, ui.edition.id) : null;
    const nombre = (nom, valeur, extra = '') => `<label>${nom} <input type="number" min="0" max="999" name="carac-${nom}" value="${valeur ?? ''}" ${extra}></label>`;
    return `<form id="form-profil" class="formulaire" aria-label="${p ? `Modifier ${esc(p.nom)}` : 'Nouveau profil'}">
      <h3>${p ? `Modifier ${esc(p.nom)}` : 'Nouveau profil'}</h3>
      <div class="defile">
      <div class="champs">
        <label>Nom <input type="text" name="nom" required value="${esc(p?.nom)}"></label>
        <label>Type <select name="kind">${['PJ', 'PNJ', 'CREATURE'].map(k => `<option value="${k}"${(p?.kind ?? 'PJ') === k ? ' selected' : ''}>${{ PJ: 'Investigateur', PNJ: 'PNJ', CREATURE: 'Créature' }[k]}</option>`).join('')}</select></label>
        <label>Camp <select name="camp">${['pj', 'ennemi', 'neutre'].map(k => `<option value="${k}"${(p?.camp ?? 'pj') === k ? ' selected' : ''}>${LIBELLE_CAMP[k]}</option>`).join('')}</select></label>
      </div>
      <fieldset><legend>Caractéristiques</legend>${CARACS.map(c => nombre(c, p ? p.carac[c] : '')).join('')}
        <label>Chance (investigateur) <input type="number" min="0" max="999" name="chance" value="${p?.chance ?? ''}"></label></fieldset>
      <p id="derives" class="derives" aria-live="polite"></p>
      <label class="large">Compétences, une par ligne (« Esquive 40 »)<textarea name="competences" rows="5">${esc(ecrireCompetences(p?.competences))}</textarea></label>
      <div class="champs">
        <label>Arme de mêlée <select name="armeMelee">${optionsArmes(reserve, 'melee', p ? p.armeMelee : 'poing', 'aucune')}</select></label>
        <label>Arme à feu <select name="armeTir">${optionsArmes(reserve, 'feu', p?.armeTir, 'aucune')}</select></label>
        <label>Attaques par round <input type="number" min="1" max="20" name="attaquesParRound" value="${p?.attaquesParRound ?? 1}"></label>
        <label>Armure <input type="number" min="0" max="99" name="armure" value="${p?.armure ?? 0}"></label>
        <label>Coût de SAN (1/1D6) <input type="text" name="coutSan" value="${esc(p?.coutSan)}" placeholder="aucun"></label>
        <label>MVT (sinon calculé) <input type="number" min="0" max="99" name="mvt" value="${p?.mvt ?? ''}"></label>
        <label>Image (maps/tokens/…) <input type="text" name="image" value="${esc(p?.image)}"></label>
      </div>
      <div class="champs">
        <label><input type="checkbox" name="reductionFeu"${p?.reductionFeu ? ' checked' : ''}> moitié des dégâts des armes à feu</label>
        <label><input type="checkbox" name="reductionPerforantes"${p?.reductionPerforantes ? ' checked' : ''}> moitié des dégâts des armes perforantes</label>
        <label>Dégâts minimaux des <select name="degatsMinimaux"><option value="">aucune arme</option>${Object.entries(DEGATS_MINIMAUX).map(([id, nom]) => `<option value="${id}"${p?.degatsMinimaux === id ? ' selected' : ''}>${esc(nom)}</option>`).join('')}</select></label>
        <label><input type="checkbox" name="armeFeuPrete"${p?.armeFeuPrete ? ' checked' : ''}> arme à feu déjà en main</label>
        <label><input type="checkbox" name="cachee"${p?.cachee ? ' checked' : ''}> cachée au départ</label>
      </div>
      <div class="champs">
        <label><input type="checkbox" name="immunise"${p?.immuniteSauf ? ' checked' : ''}> immunisé contre toute arme, sauf :</label>
        ${Object.entries(NATURES).map(([id, nom]) => `<label><input type="checkbox" name="immunite-${id}"${(p?.immuniteSauf ?? []).includes(id) ? ' checked' : ''}> ${esc(nom)}</label>`).join(' ')}
        <label>Régénération (PV par round) <input type="number" min="0" max="99" name="regeneration" value="${p?.regeneration || ''}"></label>
        <label><input type="checkbox" name="mortParArgent"${p?.mortParArgent ? ' checked' : ''}> l’argent le tue (moitié de ses PV en un round) et ne se régénère pas</label>
      </div>
      ${(() => {
        const connus = new Set(p?.sorts ?? []);
        const maitrises = new Set([...(p?.sortsMaitrises ?? []), ...(p?.suivi?.sortsMaitrises ?? [])]);
        const idsCat = new Set(LISTE_SORTS.map(s => s.id));
        const autresMaitrises = [...maitrises].filter(id => !idsCat.has(id));
        return `<details class="sorts-profil"${connus.size || maitrises.size ? ' open' : ''}><summary>Sorts connus et maîtrisés (facultatif ; vide = tout le catalogue)</summary>
          <fieldset><legend>Sorts connus (laisser tout décoché pour proposer tout le catalogue)</legend><div class="sorts-grille">${LISTE_SORTS.map(s => `<label><input type="checkbox" name="sort-connu-${esc(s.id)}"${connus.has(s.id) ? ' checked' : ''}> ${esc(s.nom)} <small>(p. ${s.page})</small></label>`).join('')}</div></fieldset>
          <fieldset><legend>Sorts déjà maîtrisés (pas de test majeur de POU au premier lancement)</legend><div class="sorts-grille">${LISTE_SORTS.map(s => `<label><input type="checkbox" name="sort-maitrise-${esc(s.id)}"${maitrises.has(s.id) ? ' checked' : ''}> ${esc(s.nom)}</label>`).join('')}</div>
            <label class="large">Autres sorts maîtrisés (sorts libres, identifiants séparés par des virgules)<input type="text" name="sortsMaitrisesLibres" value="${esc(autresMaitrises.join(', '))}"></label></fieldset></details>`;
      })()}
      <label class="large">Notes <textarea name="notes" rows="2">${esc(p?.notes)}</textarea></label>
      </div>
      <p class="pied"><button type="submit" class="principal">${p ? 'Enregistrer' : 'Créer le profil'}</button> <button type="button" data-action="fermer-formulaire">Annuler</button></p>
    </form>`;
  }

  function formulaireArme() {
    const reserve = seance.etat.reserve;
    const a = ui.edition.id ? reserve.armes[ui.edition.id] : null;
    return `<form id="form-arme" class="formulaire" aria-label="${a ? `Modifier ${esc(a.nom)}` : 'Nouvelle arme'}">
      <h3>${a ? `Modifier ${esc(a.nom)}` : 'Nouvelle arme'}</h3>
      <div class="defile">
      <div class="champs">
        <label>Nom <input type="text" name="nom" required value="${esc(a?.nom)}"></label>
        <label>Compétence <input type="text" name="competence" required value="${esc(a?.competence ?? 'Corps à corps')}"></label>
        <label>Dégâts (1D6+2) <input type="text" name="des" value="${esc(a?.des)}"></label>
        <label>Type <select name="type"><option value="melee"${(a?.type ?? 'melee') === 'melee' ? ' selected' : ''}>mêlée</option><option value="feu"${a?.type === 'feu' ? ' selected' : ''}>arme à feu</option></select></label>
        <label>Portée de base (m, arme à feu) <input type="number" min="0" step="0.5" name="portee" value="${a?.portee ?? ''}"></label>
        <label>Capacité (coups, arme à feu) <input type="number" min="0" name="capacite" value="${a?.capacite ?? ''}"></label>
        <label title="Jet d’attaque au seuil ou plus : le tir ne part pas (Gardien p. 102 et 404)">Panne (seuil ; vide : aucune) <input type="number" min="1" max="100" name="panne" value="${a?.panne ?? ''}"></label>
        <label>En cas de panne <select name="mecanisme"><option value="">au Gardien de choisir (mécanisme non rangé)</option>${Object.entries(MECANISMES).map(([id, nom]) => `<option value="${id}"${a?.mecanisme === id ? ' selected' : ''}>${esc(nom)}</option>`).join('')}</select></label>
        <label>Effet sur la carte <select name="effet"><option value="">selon l’arme</option>${Object.entries(EFFETS_AU_CHOIX).map(([id, nom]) => `<option value="${id}"${a?.effet === id ? ' selected' : ''}>${esc(nom)}</option>`).join('')}</select></label>
      </div>
      <div class="champs">
        <label><input type="checkbox" name="empalante"${a?.empalante ? ' checked' : ''}> empalante (perforante)</label>
        <label><input type="checkbox" name="aImpact"${a?.aImpact ? ' checked' : ''}> ajoute l’Impact</label>
        <label title="« Imp/2 » de la Table XVII (Gardien p. 405) : moitié de l’Impact, arrondie vers zéro par l’outil"><input type="checkbox" name="impactMoitie"${a?.impactMoitie ? ' checked' : ''}> moitié de l’Impact seulement</label>
        <label>Catégorie (range le choix d’arme) <input type="text" name="categorie" value="${esc(a?.categorie ?? '')}"></label>
      </div>
      <label class="large">Notes <textarea name="notes" rows="2">${esc(a?.notes ?? '')}</textarea></label>
      <fieldset><legend>Nature (feu, argent…)</legend>${Object.entries(NATURES).map(([id, nom]) => `<label><input type="checkbox" name="nature-${id}"${(a?.natures ?? []).includes(id) ? ' checked' : ''}> ${esc(nom)}</label>`).join(' ')}</fieldset>
      <details${a && (a.ignoreProtection || a.usagesParRound || a.parCharge || a.fonte || a.parTranche || a.rechargeComplete || a.tirSansRecharge || a.rechargeRounds || a.alimentation || a.tranches || a.ballePleine || a.rayon || a.enflamme || a.etourdit || Number.isFinite(a.carrureMax) || a.surPlace || a.tirsMax || a.tirsSansMalus || a.rafale || a.auto || a.competenceAuto) ? ' open' : ''}><summary>Règles particulières</summary>
        <div class="champs">
          <label><input type="checkbox" name="ignoreProtection"${a?.ignoreProtection ? ' checked' : ''}> ignore la protection de la cible</label>
          <label>Usages par round (vide : sans limite) <input type="number" min="1" max="20" name="usagesParRound" value="${a?.usagesParRound ?? ''}"></label>
          <label title="Rayon nominal d’une explosion en mètres (Gardien p. 404)">Rayon d’explosion (m) <input type="number" min="0" step="0.5" name="rayon" value="${a?.rayon ?? ''}"></label>
          <label title="« Feu » (Gardien p. 404) : test de Chance ou la cible prend feu"><input type="checkbox" name="enflamme"${a?.enflamme ? ' checked' : ''}> met le feu (« Feu »)</label>
          <label title="« Étourd. » (Gardien p. 404) : la cible n’agit plus pendant 1D6 rounds"><input type="checkbox" name="etourdit"${a?.etourdit ? ' checked' : ''}> étourdit (« Étourd. »)</label>
          <label title="Sans effet au-delà de cette carrure (note 2, p. 408) : vide si sans limite">Carrure maximale <input type="number" min="-2" max="99" name="carrureMax" value="${Number.isFinite(a?.carrureMax) ? a.carrureMax : ''}"></label>
          <label title="Engin posé, sans jet d’attaque : se déclenche par « Faire exploser » (Gardien p. 404)"><input type="checkbox" name="surPlace"${a?.surPlace ? ' checked' : ''}> engin posé (« Sur place »)</label>
        </div>
        <div class="champs"><small>Arme à feu :</small>
          <label><input type="checkbox" name="parCharge"${a?.parCharge ? ' checked' : ''}> charges au choix (dégâts par charge)</label>
          <label><input type="checkbox" name="rechargeComplete"${a?.rechargeComplete ? ' checked' : ''}> rechargée en entier en un round</label>
          <label><input type="checkbox" name="tirSansRecharge"${a?.tirSansRecharge ? ' checked' : ''}> un tir par round, sans recharge (arc)</label>
          <label>Fonte au-delà de (charges) <input type="number" min="0" max="999" name="fonteAuDela" value="${a?.fonte?.auDela ?? ''}"></label>
          <label>% par charge en plus <input type="number" min="1" max="100" name="fonteRisque" value="${a?.fonte?.risque ?? ''}"></label>
          <label>Par tranche de portée : dés malus <input type="number" min="0" max="9" name="trancheMalus" value="${a?.parTranche?.malus ?? ''}"></label>
          <label>et dégâts en moins <input type="number" min="0" max="99" name="trancheDegats" value="${a?.parTranche?.degats ?? ''}"></label>
          <label>Rounds pour charger (cadence 1/2 : 1, 1/3 : 2 — Gardien p. 404) <input type="number" min="1" max="9" name="rechargeRounds" value="${a?.rechargeRounds ?? ''}"></label>
          <label>Alimentation <select name="alimentation"><option value="">balles, chargeur ou barillet</option>${Object.entries(ALIMENTATIONS).map(([id, nom]) => `<option value="${id}"${a?.alimentation === id ? ' selected' : ''}>${esc(nom)}</option>`).join('')}</select></label>
        </div>
        <div class="champs"><small>Cadence (Gardien p. 100-101 et 404) :</small>
          <label title="Cadence « 1 (N) » : jusqu’à N tirs annoncés dans le round, un test par tir ; vide : un tir">Tirs par round au coup par coup <input type="number" min="2" max="20" name="tirsMax" value="${a?.tirsMax ?? ''}"></label>
          <label title="Cadence « 2 » : deux tirs dans le round, sans dé malus (Gardien p. 404)"><input type="checkbox" name="tirsSansMalus"${a?.tirsSansMalus ? ' checked' : ''}> tirs multiples sans dé malus</label>
          <label title="Une salve de 2 ou 3 balles, un seul test (Gardien p. 101)">Rafale <select name="rafale"><option value="">aucune</option>${[2, 3].map(n => `<option value="${n}"${a?.rafale === n ? ' selected' : ''}>${n} balles</option>`).join('')}</select></label>
          <label title="Salves de 3 balles au moins, jusqu’au dixième de la compétence (Gardien p. 101-102)"><input type="checkbox" name="auto"${a?.auto ? ' checked' : ''}> tir automatique</label>
          <label title="Pas de coup par coup : chaque tir passe par une annonce en automatique"><input type="checkbox" name="autoSeul"${a?.autoSeul ? ' checked' : ''}> automatique seulement</label>
          <label title="Vide : la compétence de l’arme ; « Mitraillettes » pour un fusil d’assaut (note 8, p. 408)">Compétence de la rafale et de l’automatique <input type="text" name="competenceAuto" value="${esc(a?.competenceAuto ?? '')}"></label>
        </div>
        <div class="champs"><small>Fusil de chasse (Gardien p. 406) :</small>
          <label title="portée:dés[:dégâts d’une réussite extrême], de la plus courte à la plus longue">Tranches (10:4D6:24 / 20:2D6 / 50:1D6) <input type="text" name="tranches" value="${esc(ecrireTranches(a?.tranches))}"></label>
          <label>Balles pleines : dégâts <input type="text" name="balleDes" value="${esc(a?.ballePleine?.des ?? '')}"></label>
          <label>et portée (m) <input type="number" min="0" name="ballePortee" value="${a?.ballePleine?.portee ?? ''}"></label>
        </div></details>
      </div>
      <p class="pied"><button type="submit" class="principal">${a ? 'Enregistrer' : 'Créer l’arme'}</button> <button type="button" data-action="fermer-formulaire">Annuler</button></p>
    </form>`;
  }

  const boutonEnquete = '<button type="button" class="principal" data-action="enquete">Commencer une scène d’enquête</button>';

  function majBoutonsEnquete() {
    const { rencontre: r, reserve } = seance.etat;
    const motif = r ? 'Une rencontre est déjà en cours.' : !investigateurChoisi(reserve, ui.compo)
      ? 'Sélectionnez au moins un investigateur.' : '';
    for (const b of document.querySelectorAll('[data-action="enquete"]')) {
      b.disabled = Boolean(motif);
      b.title = motif || 'Tests, oppositions et SAN sans commencer de round';
    }
  }

  function rendrePreparer() {
    const { reserve, rencontre: r } = seance.etat;
    const groupe = kind => {
      const lignes = reserve.profils.filter(p => p.kind === kind).map(ligneProfil).join('');
      return lignes ? `<tbody data-groupe><tr class="groupe"><th colspan="4">${LIBELLE_KIND[kind]}</th></tr>${lignes}</tbody>` : '';
    };
    const porteeArme = a => (a.portee > 0 ? `${a.portee} m` : a.porteeTexte || (a.surPlace ? 'Sur place' : null));
    const ligneArme = a => `<tr data-genre="${esc(a.type)}" data-cherche="${esc(`${a.nom} ${a.competence} ${a.categorie ?? ''}`)}"><td><strong>${esc(a.nom)}</strong></td>
      <td><small>${esc(a.competence)} · ${esc(a.tranches ? a.tranches.map(t => `${t.des} à ${t.portee} m`).join(' / ') : (a.des || (a.etourdit ? 'Étourd. (aucun dégât)' : '')))}${a.aImpact ? (a.impactMoitie ? ' + Impact ÷ 2' : ' + Impact') : ''}${a.empalante ? ' · empalante' : ''}${a.natures?.length ? ` · ${esc(a.natures.map(n => NATURES[n] ?? n).join(', '))}` : ''}${a.ignoreProtection ? ' · ignore la protection' : ''}${a.type === 'feu' ? `${porteeArme(a) ? ` · portée ${esc(porteeArme(a))}` : ''} · ${pluriel(a.capacite, a.parCharge ? 'charge' : 'coup')}` : ''}${a.usagesParRound ? ` · ${a.usagesParRound} fois par round` : ''}${a.panne ? ` · panne ${a.panne}` : ''}${a.rechargeRounds ? ` · ${pluriel(a.rechargeRounds, 'round')} pour charger` : ''}${a.notes ? `<br>${esc(a.notes)}` : ''}</small></td>
      <td class="actions"><button type="button" data-action="modifier-arme" data-id="${esc(a.id)}">Modifier</button>
        <button type="button" data-action="supprimer-arme" data-id="${esc(a.id)}">Supprimer</button></td></tr>`;
    const armes = groupesDArmes(Object.values(reserve.armes)).map(([categorie, liste]) =>
      `<tbody data-groupe><tr class="groupe"><th colspan="3">${esc(categorie)}</th></tr>${liste.map(ligneArme).join('')}</tbody>`).join('');
    const enCours = r !== null;
    // Un refus ou un changement d'onglet redessine Préparer : garder les saisies du même
    // formulaire tant que ni la fiche de départ ni les choix proposés n'ont changé.
    const cible = ui.edition?.cible ?? null;
    const modele = cible === 'profil' ? formulaireProfil(reserve) : cible === 'arme' ? formulaireArme() : '';
    const brouillon = modele && ui.edition.modele === modele ? $(`#form-${cible}`) : null;
    const hautBrouillon = brouillon?.querySelector('.defile').scrollTop ?? 0;
    if (modele) ui.edition.modele = modele;
    const panneau = $('#panneau-preparer');
    const defilements = new Map([...panneau.querySelectorAll('[data-liste]')].map(el => [el.dataset.liste, el.scrollTop]));
    panneau.innerHTML = `
      <section class="carte pleine" aria-labelledby="t-reserve">
        <div class="titre-liste"><h2 id="t-reserve">Réserve</h2>
          ${filtresHtml('profils', { libelle: 'Chercher un profil', genres: GENRES_PROFILS, actif: ui.filtres.profils })}
          <button type="button" data-action="nouveau-profil">Nouveau profil</button></div>
        <div class="defile" data-liste="profils"><table><thead class="sr-only"><tr><th>Rencontre</th><th>Profil</th><th>Valeurs</th><th>Actions</th></tr></thead>
          ${groupe('PJ')}${groupe('PNJ')}${groupe('CREATURE')}</table>
        ${reserve.profils.length ? '' : '<p>La réserve est vide : créez un profil.</p>'}</div>
      </section>
      <div class="colonne">
      <section class="carte" aria-labelledby="t-composer">
        <h2 id="t-composer">La rencontre</h2>
        ${enCours ? '<p class="avis">Une rencontre est en cours : terminez-la ou abandonnez-la dans l’onglet Jouer avant d’en composer une autre.</p>' : ''}
        <div id="choisis" class="choisis"></div>
        <p class="barre">
          <button type="button" id="composer" class="principal" data-action="composer"${enCours ? ' disabled' : ''}>Composer la rencontre</button>
          ${boutonEnquete}
          <button type="button" data-action="nouvelle-journee"${enCours ? ' disabled' : ''} title="Le cumul des pertes de SAN du jour repart de la SAN actuelle de chaque investigateur">Nouvelle journée</button>
        </p>
        ${reserve.profils.some(p => p.kind === 'PJ') ? `<p class="barre barre-pm">
          <label>Récupérer PM : <select id="reserve-pm-qui"${enCours ? ' disabled' : ''}><option value="">tous les investigateurs</option>${reserve.profils.filter(p => p.kind === 'PJ').map(p => `<option value="${esc(p.id)}">${esc(p.nom)}</option>`).join('')}</select></label>
          <label>Heures <input type="number" min="0" step="1" id="reserve-pm-heures" value="1" class="d100-inline"${enCours ? ' disabled' : ''}></label>
          <button type="button" data-action="recuperer-pm-reserve"${enCours ? ' disabled' : ''} title="1 PM/h, 2 si POU > 100, 3 si POU > 200 ; ne rogne pas un surplus (Gardien p. 162-163)">Récupérer les PM</button>
        </p>` : ''}
      </section>
      ${modele ? `<section class="carte pleine" data-edition>${modele}</section>` : ''}
      <section class="carte pleine" aria-labelledby="t-armes"${modele ? ' hidden' : ''}>
        <div class="titre-liste"><h2 id="t-armes">Armes</h2>
          ${filtresHtml('armes', { libelle: 'Chercher une arme', genres: GENRES_ARMES, actif: ui.filtres.armes })}
          <button type="button" data-action="nouvelle-arme">Nouvelle arme</button></div>
        <div class="defile" data-liste="armes"><table>${armes}</table></div>
      </section>
      </div>`;
    if (brouillon) {
      const neuf = $(`#form-${cible}`);
      neuf.after(brouillon);
      neuf.remove();
      brouillon.querySelector('.defile').scrollTop = hautBrouillon;
    }
    majChoisis();
    for (const liste of ['profils', 'armes']) appliquerFiltre(panneau, liste, ui.filtres[liste]);
    for (const [liste, haut] of defilements) panneau.querySelector(`[data-liste="${liste}"]`).scrollTop = haut;
    majDerives();
  }

  function majChoisis() {
    const zone = $('#choisis');
    if (zone) zone.innerHTML = choisisHtml(seance.etat.reserve.profils, ui.compo);
  }

  function filtrer(liste, changement) {
    Object.assign(ui.filtres[liste], changement);
    appliquerFiltre($('#panneau-preparer'), liste, ui.filtres[liste]);
    $(`[data-liste="${liste}"]`).scrollTop = 0;
  }

  function lireFormulaireProfil(form) {
    const f = new FormData(form);
    const texte = k => String(f.get(k) ?? '').trim();
    const kind = texte('kind');
    const sorts = LISTE_SORTS.filter(s => f.get(`sort-connu-${s.id}`) === 'on').map(s => s.id);
    const autresLibres = texte('sortsMaitrisesLibres').split(',').map(x => x.trim()).filter(Boolean);
    const sortsMaitrises = [...new Set([...LISTE_SORTS.filter(s => f.get(`sort-maitrise-${s.id}`) === 'on').map(s => s.id), ...autresLibres])];
    return {
      nom: texte('nom'), kind, camp: texte('camp'),
      carac: Object.fromEntries(CARACS.map(c => [c, f.get(`carac-${c}`)])),
      chance: kind === 'PJ' ? f.get('chance') : null,
      competences: lireCompetences(f.get('competences')),
      armeMelee: texte('armeMelee') || null, armeTir: texte('armeTir') || null,
      attaquesParRound: f.get('attaquesParRound'), armure: f.get('armure'),
      coutSan: texte('coutSan') || null, mvt: f.get('mvt'), image: texte('image') || null,
      reductionFeu: f.get('reductionFeu') ? 'moitie' : null, armeFeuPrete: f.get('armeFeuPrete') === 'on', cachee: f.get('cachee') === 'on',
      reductionPerforantes: f.get('reductionPerforantes') ? 'moitie' : null, degatsMinimaux: texte('degatsMinimaux') || null,
      immuniteSauf: f.get('immunise') ? Object.keys(NATURES).filter(n => f.get(`immunite-${n}`) === 'on') : null,
      regeneration: f.get('regeneration'), mortParArgent: f.get('mortParArgent') === 'on',
      ...(sorts.length ? { sorts } : {}),
      sortsMaitrises,
      notes: texte('notes')
    };
  }

  function majDerives() {
    const form = $('#form-profil');
    const cible = $('#derives');
    if (!form || !cible) return;
    try {
      const donnees = lireFormulaireProfil(form);
      const p = normaliserProfil(donnees);
      if (!['FOR', 'CON', 'TAI', 'DEX', 'POU'].every(c => Number.isFinite(p.carac[c]))) { cible.textContent = 'Renseignez FOR, CON, TAI, DEX et POU pour voir les valeurs dérivées.'; return; }
      const d = valeursDerivees(p);
      cible.textContent = `Dérivées : PV max ${d.pvMax} · Impact ${d.impact} · Carrure ${d.carrure} · MVT ${d.mvt} · PM ${d.pm}${p.kind === 'PJ' ? ` · SAN de départ ${d.sanDepart}` : ''}`;
    } catch { cible.textContent = ''; }
  }

  function enregistrerProfil(form) {
    let donnees;
    try { donnees = lireFormulaireProfil(form); } catch (erreur) { return message(erreur.message, 'erreur'); }
    const id = ui.edition.id;
    const r = agir(id ? 'profil-modifie' : 'profil-cree', etat => ({ ...etat,
      reserve: id ? remplacerProfil(etat.reserve, id, donnees) : ajouterProfil(etat.reserve, donnees) }));
    if (r.change) { ui.edition = null; if (!id) ui.filtres.profils = filtresVides().profils; rendre(); message(id ? 'Profil enregistré.' : 'Profil créé.'); }
  }

  function enregistrerArme(form) {
    const f = new FormData(form);
    const texte = k => String(f.get(k) ?? '').trim();
    const donnees = { nom: texte('nom'), competence: texte('competence'), des: texte('des'), type: texte('type'),
      portee: f.get('portee'), capacite: f.get('capacite'), empalante: f.get('empalante') === 'on', aImpact: f.get('aImpact') === 'on', effet: texte('effet'),
      natures: Object.keys(NATURES).filter(n => f.get(`nature-${n}`) === 'on'), ignoreProtection: f.get('ignoreProtection') === 'on',
      usagesParRound: texte('usagesParRound') || null, panne: texte('panne') || null, mecanisme: texte('mecanisme') || null, parCharge: f.get('parCharge') === 'on', rechargeComplete: f.get('rechargeComplete') === 'on', tirSansRecharge: f.get('tirSansRecharge') === 'on',
      fonte: texte('fonteAuDela') && texte('fonteRisque') ? { auDela: texte('fonteAuDela'), risque: texte('fonteRisque') } : null,
      parTranche: texte('trancheMalus') || texte('trancheDegats') ? { malus: texte('trancheMalus') || 0, degats: texte('trancheDegats') || 0 } : null,
      impactMoitie: f.get('impactMoitie') === 'on', categorie: texte('categorie') || null, notes: texte('notes'),
      rechargeRounds: texte('rechargeRounds') || null, alimentation: texte('alimentation') || null,
      rayon: texte('rayon') !== '' ? texte('rayon') : null, enflamme: f.get('enflamme') === 'on', etourdit: f.get('etourdit') === 'on',
      carrureMax: texte('carrureMax') !== '' ? texte('carrureMax') : null, surPlace: f.get('surPlace') === 'on',
      tirsMax: texte('tirsMax') || null, tirsSansMalus: f.get('tirsSansMalus') === 'on', rafale: texte('rafale') || null,
      auto: f.get('auto') === 'on', autoSeul: f.get('autoSeul') === 'on', competenceAuto: texte('competenceAuto') || null,
      tranches: lireTranches(texte('tranches')), ballePleine: texte('balleDes') ? { des: texte('balleDes'), portee: texte('ballePortee') } : null };
    const id = ui.edition.id;
    const r = agir(id ? 'arme-modifiee' : 'arme-creee', etat => ({ ...etat,
      reserve: id ? modifierArme(etat.reserve, id, donnees) : ajouterArme(etat.reserve, { ...donnees, id: idDepuisNom(donnees.nom, Object.keys(etat.reserve.armes)) }) }));
    if (r.change) { ui.edition = null; if (!id) ui.filtres.armes = filtresVides().armes; rendre(); message(id ? 'Arme enregistrée.' : 'Arme créée.'); }
  }

  function composer(enquete = false) {
    agir('composition', etat => composerSelection(etat, ui.compo, { enquete }), {
      avantRendre: r => { if (r.change) ui.onglet = 'jouer'; }
    });
  }

  // --- Rendu : jouer --------------------------------------------------------------------------------------------------

  const options = (liste, choisi) => liste.map(p => `<option value="${esc(p.id)}"${p.id === choisi ? ' selected' : ''}>${esc(p.nom)}</option>`).join('');

  function rendreTest(t, titre) {
    if (!t) return '';
    const chance = t.chanceDepensee === true ? 'Chance dépensée' : `Chance −${t.chanceDepensee}`;
    return `<div class="test"><span>${esc(titre)}</span> <strong>${String(t.jet).padStart(2, '0')}</strong> / ${t.valeur}
      ${t.difficulte !== 'ordinaire' ? `(${LIBELLE_DIFFICULTE[t.difficulte]}, seuil ${seuilDeDifficulte(t.valeur, t.difficulte)})` : ''}
      → <span class="niveau n${t.niveau}">${LIBELLE_NIVEAU[t.niveau]}</span>${t.chanceDepensee ? ` <small>(${esc(chance)})</small>` : ''}</div>`;
  }

  function boutonsChance(r, role) {
    const e = r.enAttente;
    const qui = R.participant(r, role === 'attaque' ? e.attaquantId : e.cibleId);
    if (!e[role] || qui.kind !== 'PJ') return '';
    const boutons = R.offresChance(r, role).map(({ niveau, cout }) =>
      `<button type="button" data-chance="${role}" data-niveau="${niveau}">Chance −${cout} → ${LIBELLE_DIFFICULTE[niveau]}</button>`).join('');
    return boutons ? `<div class="chance">${esc(qui.nom)} (Chance ${qui.chance}) : ${boutons}</div>` : '';
  }

  // --- Mises à jour en place des zones de saisie (sans re-rendre le panneau, pour garder le focus) -------------------

  /** Case d'un jet propre à une cible de la zone, la même pour l'afficher et pour la lire : `{ id, type, des, titre, precision }`. */
  const caseDeZone = j => ({
    chance: { id: `res-chance-d100-${j.id}`, type: 'd100', des: 'd100', titre: `d100 Chance de ${j.nom}`, precision: 'ne pas prendre feu' },
    dex: { id: `res-dex-d100-${j.id}`, type: 'd100', des: 'd100', titre: `d100 DEX extrême de ${j.nom}`, precision: 'éviter l’étourdissement' },
    etourdissement: { id: `res-etourd-${j.id}`, type: 'lancer', des: j.expression, titre: `Rounds sans agir de ${j.nom}`, precision: j.expression },
    con: { id: `res-con-d100-${j.id}`, type: 'd100', des: 'd100', titre: `d100 CON de ${j.nom}`, precision: 'blessure grave' }
  })[j.type];

  /** Champs dynamiques de la fenêtre « Résoudre » : 1D6 étourdissement (si non mortel), d100 CON (blessure grave), d100 Chance (feu). */
  function resConHtml(plan, valeurs = {}) {
    if (!plan || plan.touche !== true) return '';
    // Explosion : une case par jet demandé (CON blessure grave, Chance contre le feu, DEX et 1D6 d'un étourdissement), dans l'ordre du moteur (Gardien p. 404).
    if (plan.zone) {
      return evaluerZone(plan, valeurs).jets.map(caseDeZone).map(c => `<label>${esc(c.titre)} (${esc(c.precision)}) <input type="number" min="1"${c.type === 'd100' ? ' max="100"' : ''} id="${esc(c.id)}" data-champ-des="${c.type}" data-des="${esc(c.des)}" class="d100-inline" aria-label="${esc(c.titre)}, ${esc(c.precision)}"></label>`).join('');
    }
    const ev = evaluerJetConBlessure(plan, valeurs);
    const dex = plan.jetDex && (!ev.pret || ev.jetDex === true)
      ? `<label>d100 DEX extrême de ${esc(plan.victime.nom)} (éviter le spray) <input type="number" min="1" max="100" id="res-dex-d100" data-champ-des="d100" data-des="d100" class="d100-inline" aria-label="d100 DEX extrême de ${esc(plan.victime.nom)}, éviter le spray"></label>`
      : '';
    const champEtourd = plan.champsDegats.find(c => c.cle === 'etourdissement');
    const etourd = champEtourd && (!ev.pret || ev.etourdissement === true)
      ? `<label>${esc(champEtourd.libelle)} <input type="number" min="0" id="res-degats-etourdissement" data-champ-des="lancer" data-des="${esc(champEtourd.expression)}" class="d100-inline" inputmode="numeric"></label>`
      : '';
    return dex + etourd
      + (ev.jetCON
        ? `<label>d100 CON (blessure grave) <input type="number" min="1" max="100" id="res-con-d100" data-champ-des="d100" data-des="d100" class="d100-inline" aria-label="d100 CON, blessure grave"></label>`
        : '')
      + (ev.jetChance ? `<label>d100 Chance (ne pas prendre feu) <input type="number" min="1" max="100" id="res-chance-d100" data-champ-des="d100" data-des="d100" class="d100-inline" aria-label="d100 Chance, ne pas prendre feu"></label>` : '');
  }

  function majResCon() {
    const zone = $('#res-con-zone');
    if (!zone || !planRes || planRes.touche !== true) return;
    const valeurs = {};
    for (const c of planRes.champsDegats) {
      if (c.cle === 'etourdissement') continue;
      const brut = $(`#res-degats-${c.cle}`)?.value;
      if (brut !== undefined && String(brut).trim() !== '') valeurs[c.cle] = Number(brut);
    }
    const dexBrut = $('#res-dex-d100')?.value;
    if (dexBrut !== undefined && String(dexBrut).trim() !== '') valeurs.dex = Number(dexBrut);
    for (const i of zone.querySelectorAll('input[id^="res-dex-d100-"]')) if (String(i.value).trim() !== '') valeurs[`dex-${i.id.slice('res-dex-d100-'.length)}`] = Number(i.value);
    const actif = document.activeElement?.id;
    const avant = new Map([...zone.querySelectorAll('input')].map(i => [i.id, i.value]));
    const html = resConHtml(planRes, valeurs);
    if (zone.innerHTML !== html) zone.innerHTML = html;
    for (const i of zone.querySelectorAll('input')) if (avant.has(i.id)) i.value = avant.get(i.id);
    if (actif && avant.has(actif) && document.activeElement?.id !== actif) document.getElementById(actif)?.focus(); // la case en cours de frappe garde la main
    ajouterBoutonsLancer(zone);
  }

  /** Sous-zone du jet de SAN libre : la perte (si la branche prédite contient des dés), puis le d100 INT (perte ≥ 5). */
  function majSanSuite() {
    const zone = $('#san-suite-zone');
    if (!zone) return;
    const r = rencontre();
    const pj = R.participant(r, $('#san-qui')?.value);
    const cout = ($('#san-cout')?.value ?? '').trim();
    const perteAvant = $('#san-perte')?.value;
    const intAvant = $('#san-int-d100')?.value;
    let html = '';
    if (pj && cout) {
      const jet = validerEntier($('#san-d100')?.value, { min: 1, max: 100, libelle: 'd100 SAN' });
      if (jet.ok) {
        try {
          let plan = planJetSan(pj, cout, { jetSan: jet.valeur });
          if (plan.champPerte) {
            html += `<label>Perte (${esc(plan.champPerte.expression)}) <input type="number" min="0" id="san-perte" data-champ-des="lancer" data-des="${esc(plan.champPerte.expression)}" class="d100-inline" aria-label="Perte de SAN saisie"></label>`;
            const pv = validerEntier(perteAvant ?? '', { min: 0, max: Infinity, libelle: 'Perte de SAN' });
            if (pv.ok) plan = planJetSan(pj, cout, { jetSan: jet.valeur, perte: pv.valeur });
          }
          if (plan.jetIntRequis) html += `<label>d100 INT <input type="number" min="1" max="100" id="san-int-d100" data-champ-des="d100" data-des="d100" class="d100-inline" aria-label="d100 INT contre la folie"></label>`;
        } catch { html = ''; }
      }
    }
    zone.innerHTML = html;
    if (perteAvant !== undefined && $('#san-perte')) $('#san-perte').value = perteAvant;
    if (intAvant !== undefined && $('#san-int-d100')) $('#san-int-d100').value = intAvant;
    ajouterBoutonsLancer(zone);
  }

  /** Créature choisie pour « Elle surgit » : l'ancien choix seulement s'il est encore caché, sinon la première cachée. */
  function quiReveler(r) {
    const ancien = $('#reveler-qui')?.value;
    if (ancien && R.participant(r, ancien)?.cachee) return ancien;
    return r.participants.find(p => p.cachee)?.id;
  }

  /** Lignes de « Elle surgit » : un d100 SAN par investigateur conscient qui n'a pas encore vu la créature choisie. */
  function lignesReveler(r) {
    const qui = quiReveler(r);
    const monstre = R.participant(r, qui);
    if (!monstre) return '';
    if (!monstre.coutSan) return '<p><small>Coût de SAN inconnu pour cette créature : aucun jet saisi.</small></p>';
    const lignes = r.participants.filter(p => p.kind === 'PJ' && p.etat === 'actif' && !p.aVu[monstre.id]).map(p =>
      `<p class="ligne-saisie"><label>${esc(p.nom)} — d100 SAN <input type="number" min="1" max="100" id="reveler-san-${esc(p.id)}" data-champ-des="d100" data-des="d100" data-reveler-san="${esc(p.id)}" class="d100-inline"></label> <span id="reveler-suite-${esc(p.id)}"></span></p>`).join('');
    return lignes || '<p><small>Chaque investigateur conscient l’a déjà vue : aucun jet.</small></p>';
  }

  function majRevelerZone() {
    const zone = $('#reveler-des-zone');
    if (zone) { zone.innerHTML = lignesReveler(rencontre()); ajouterBoutonsLancer(zone); }
  }

  /** Sous-zone d'une ligne « Elle surgit » : la perte puis le d100 INT, selon le d100 SAN saisi sur la ligne. */
  function majRevelerSuite(pid) {
    const span = document.querySelector(`#reveler-suite-${CSS.escape(pid)}`);
    if (!span) return;
    const r = rencontre();
    const monstre = R.participant(r, quiReveler(r));
    const pj = R.participant(r, pid);
    const perteAvant = span.querySelector('[data-reveler-perte]')?.value;
    const intAvant = span.querySelector('[data-reveler-int]')?.value;
    let html = '';
    if (monstre?.coutSan && pj) {
      const jet = validerEntier(document.querySelector(`[data-reveler-san="${CSS.escape(pid)}"]`)?.value, { min: 1, max: 100, libelle: `d100 SAN (${pj.nom})` });
      if (jet.ok) {
        try {
          let plan = planJetSan(pj, monstre.coutSan, { jetSan: jet.valeur });
          if (plan.champPerte) {
            html += `<label>Perte (${esc(plan.champPerte.expression)}) <input type="number" min="0" id="reveler-perte-${esc(pid)}" data-champ-des="lancer" data-des="${esc(plan.champPerte.expression)}" data-reveler-perte="${esc(pid)}" class="d100-inline" aria-label="Perte de SAN saisie pour ${esc(pj.nom)}"></label>`;
            const pv = validerEntier(perteAvant ?? '', { min: 0, max: Infinity, libelle: 'Perte de SAN' });
            if (pv.ok) plan = planJetSan(pj, monstre.coutSan, { jetSan: jet.valeur, perte: pv.valeur });
          }
          if (plan.jetIntRequis) html += `<label>d100 INT <input type="number" min="1" max="100" id="reveler-int-${esc(pid)}" data-champ-des="d100" data-des="d100" data-reveler-int="${esc(pid)}" class="d100-inline" aria-label="d100 INT pour ${esc(pj.nom)}"></label>`;
        } catch { html = ''; }
      }
    }
    span.innerHTML = html;
    const perteEl = span.querySelector('[data-reveler-perte]');
    if (perteAvant !== undefined && perteEl) perteEl.value = perteAvant;
    const intEl = span.querySelector('[data-reveler-int]');
    if (intAvant !== undefined && intEl) intEl.value = intAvant;
    ajouterBoutonsLancer(span);
  }

  /** Libellé de la case d100 de défense selon le mode choisi (conteneur vidé pour une défense sans jet). */
  function defenseZoneHtml(prefixe = 'melee') {
    const mode = $(`#${prefixe}-mode`)?.value ?? 'esquiver';
    if (MODES_SANS_DEFENSE.includes(mode)) return '';
    const libelle = mode === 'esquiver' ? 'd100 Esquive' : mode === 'contre' ? 'd100 Contre-manœuvre' : 'd100 Rendre les coups';
    return `<label>${libelle} <input type="number" min="1" max="100" id="${prefixe}-defense-d100" data-champ-des="d100" data-des="d100" class="d100-inline"></label>${zoneDesNets(`${prefixe}-defense-d100`)}`;
  }

  function majMeleeDefense(prefixe = 'melee') {
    const zone = $(`#${prefixe}-defense-zone`);
    if (!zone) return;
    const avant = $(`#${prefixe}-defense-d100`)?.value;
    zone.innerHTML = defenseZoneHtml(prefixe);
    if (avant !== undefined && avant !== '' && $(`#${prefixe}-defense-d100`)) $(`#${prefixe}-defense-d100`).value = avant;
    ajouterBoutonsLancer(zone);
  }

  /** Les champs de la contre-manœuvre ne s'affichent que si la réaction choisie en est une. */
  function majContre() {
    for (const prefixe of ['melee', 'man']) { const zone = $(`#${prefixe}-contre-zone`); if (zone) zone.hidden = $(`#${prefixe}-mode`)?.value !== 'contre'; }
  }

  const MODE_CONTRE = Object.freeze({ id: 'contre', libelle: 'Contre-manœuvre (au lieu de rendre les coups)' });
  const optionsModes = (etourdi = false) => (etourdi
    ? MODES_MELEE.filter(m => m.id === 'sansReaction')
    : [...MODES_MELEE, MODE_CONTRE]).map(m => `<option value="${m.id}">${esc(m.libelle)}</option>`).join('');

  /** Réactions proposées contre la cible : une cible étourdie « ne peut plus agir » (p. 95 et 404) -> « Ne réagit pas » seulement. */
  function majModesDefense(prefixe, gardees = null) {
    const select = $(`#${prefixe}-mode`);
    const r = rencontre();
    if (!select || !r) return;
    const cible = R.participant(r, $(`#${prefixe}-cible`)?.value);
    const avant = gardees?.get(`${prefixe}-mode`) ?? select.value;
    select.innerHTML = optionsModes(Boolean(cible?.etourdi));
    const valeurs = [...select.querySelectorAll('option')].map(o => o.value);
    select.value = valeurs.includes(avant) ? avant : (valeurs[0] ?? 'esquiver');
  }

  const tirPlongerHtml = () => `<label>d100 Esquive de la cible <input type="number" min="1" max="100" id="plonge-d100" data-champ-des="d100" data-des="d100" class="d100-inline"></label>${zoneDesNets('plonge-d100')} <button type="button" id="plonger" title="La cible d’un tir se jette à terre : test d’Esquive, 1 dé malus au tireur si réussi ; elle perd sa prochaine attaque, réussi ou non (Gardien p. 100)">La cible plonge à couvert</button>`;

  /** Une cible étourdie ne peut pas plonger à couvert (p. 404) : le bouton et sa case sont retirés à l'écran. */
  function majTirPlonger(gardees = null) {
    const zone = $('#tir-plonger-zone');
    const r = rencontre();
    if (!zone || !r) return;
    const cible = R.participant(r, $('#tir-cible')?.value);
    if (cible?.etourdi) { zone.innerHTML = ''; return; }
    const avant = gardees?.get('plonge-d100') ?? $('#plonge-d100')?.value;
    if (!$('#plonger')) zone.innerHTML = tirPlongerHtml();
    if (avant !== undefined && $('#plonge-d100')) $('#plonge-d100').value = avant;
    ajouterBoutonsLancer(zone);
  }
  /** But, texte libre, arme visée et désavantage durable d'une manœuvre (Gardien p. 94-95) ; `p` préfixe les identifiants. */
  const champsBut = (p, defaut = 'terre') => `<label>But <select id="${p}-but">${Object.entries(R.BUTS_MANOEUVRE).map(([id, nom]) => `<option value="${id}"${id === defaut ? ' selected' : ''}>${esc(nom)}</option>`).join('')}</select></label>
    <label>Si « autre » <input id="${p}-texte" type="text" maxlength="80" placeholder="but précis"></label>
    <label id="${p}-arme-label" title="Seule une arme tenue en main s’arrache : ni poing, ni griffe, ni morsure (Gardien p. 94)">Arme visée <select id="${p}-arme"><option value="">—</option></select></label>
    <label title="Le livre laisse le choix au Gardien (p. 94) : 1 dé malus à ses actions, ou 1 dé bonus aux alliés contre lui">Désavantage durable <select id="${p}-desav"><option value="">aucun</option>${Object.entries(R.DESAVANTAGES).map(([id, nom]) => `<option value="${id}">${esc(nom)}</option>`).join('')}</select></label>`;
  const lireButs = p => ({ but: $(`#${p}-but`).value, butTexte: $(`#${p}-texte`).value, armeVisee: $(`#${p}-arme`).value || null, desavantage: $(`#${p}-desav`).value || null });

  /**
   * Natures que le MJ peut donner à ce coup (balles d'argent, torche…) : seulement celles qui changent quelque chose contre la
   * cible choisie (`naturesQuiComptent`) ; rien pour une cible ordinaire. `gardees` : cases cochées avant un rendu.
   */
  function majNatures(quoi, gardees = null) {
    const zone = $(`#${quoi}-natures-zone`);
    const r = rencontre();
    if (!zone || !r) return;
    const acteur = R.acteurCourant(r);
    const arme = acteur ? r.armes[quoi === 'tir' ? acteur.armeTir : acteur.armeMelee] : null;
    const cible = R.participant(r, $(`#${quoi}-cible`)?.value);
    const coche = n => { const id = `${quoi}-nature-${n}`; return gardees?.get(id) ?? $(`#${id}`)?.checked ?? false; };
    const utiles = naturesQuiComptent(cible, arme);
    zone.innerHTML = utiles.length ? `<span class="natures">Ce coup est : ${utiles.map(n => `<label><input type="checkbox" id="${quoi}-nature-${n}" data-nature="${n}"${coche(n) ? ' checked' : ''}> ${esc(NATURES[n])}</label>`).join(' ')}</span>` : '';
  }

  const naturesCochees = quoi => [...document.querySelectorAll(`#${quoi}-natures-zone [data-nature]:checked`)].map(el => el.dataset.nature);

  /**
   * Ce que la cible du tir change (Gardien p. 100) : sa carrure (dé bonus ou malus, sans case) et, si son MVT vaut au moins 8, la
   * case « à pleine vitesse », jamais pré-cochée : le livre parle de la vitesse de ce round, que seul le MJ connaît.
   */
  function majTirCible(gardees = null) {
    const zone = $('#tir-cible-zone');
    const r = rencontre();
    if (!zone || !r) return;
    const cible = R.participant(r, $('#tir-cible')?.value);
    const coche = gardees?.get('tir-rapide') ?? $('#tir-rapide')?.checked ?? false;
    const carrure = Number(cible?.carrure) || 0;
    const taille = carrure <= -2 ? `carrure ${carrure} : 1 dé malus` : carrure >= 4 ? `carrure ${carrure} : 1 dé bonus` : '';
    zone.innerHTML = (taille ? `<small>${esc(taille)} (Gardien p. 100)</small> ` : '')
      + ((Number(cible?.mvt) || 0) >= 8 ? `<label title="Cible lancée à pleine vitesse ce round, MVT 8 ou plus : 1 dé malus (Gardien p. 100)"><input type="checkbox" id="tir-rapide"${coche ? ' checked' : ''}> cible à pleine vitesse (MVT ${cible.mvt})</label>` : '');
  }

  /** Case « cible plongée » du tir : cochée d'office tant que la cible a plongé et réussi (le livre ne donne pas la durée : le MJ la décoche), sauf choix déjà fait. */
  function majTirPlonge(gardee = false) {
    const el = $('#tir-plonge');
    if (!el || gardee) return;
    const cible = R.participant(rencontre(), $('#tir-cible')?.value);
    el.checked = Boolean(cible?.aCouvert?.reussi) && R.attaquePerdue(rencontre(), cible.id);
  }

  /** Case du jet de fonte de l'arme à foudre : seulement si les charges choisies dépassent la limite de l'arme. */
  function majTirFonte(gardees = null) {
    const zone = $('#tir-fonte-zone');
    const r = rencontre();
    if (!zone || !r) return;
    const acteur = R.acteurCourant(r);
    const arme = acteur ? r.armes[acteur.armeTir] : null;
    const risque = arme ? risqueFonte({ fonte: arme.fonte, charges: Number($('#tir-charges')?.value) || 1 }) : 0;
    const avant = gardees?.get('tir-fonte-d100') ?? $('#tir-fonte-d100')?.value;
    zone.innerHTML = risque > 0 ? `<label>d100 fonte (${risque} %) <input type="number" min="1" max="100" id="tir-fonte-d100" data-champ-des="d100" data-des="d100" class="d100-inline" aria-label="d100 risque de fonte, ${risque} %"></label>` : '';
    if (avant !== undefined && $('#tir-fonte-d100')) $('#tir-fonte-d100').value = avant;
    ajouterBoutonsLancer(zone);
  }

  // --- Zones de dés dynamiques (magie et passages de tour/round : sondés sur le moteur via `saisie-des.js`) ----------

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

  // --- Magie : formulaire « Lancer un sort » (point 2) ----------------------------------------------------------------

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
  function rendreResolutionSort(r, e) {
    planRes = planResolution(r);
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

  /** Cases d100 du test opposé libre : masquées quand un écart de POU ≥ 100 dispense de tout jet (Gardien p. 227). */
  function majOpposeDes(gardees = null) {
    const r = rencontre();
    const za = $('#oppose-a-des-zone'), zb = $('#oppose-b-des-zone');
    if (!r || !za || !zb) return;
    let nb = 2;
    const params = paramsOppose();
    // Seule l'opposition de POU se passe de jet ; un refus du moteur (égalité à trancher, valeur absente) garde les deux cases.
    if (!r.enAttente && params.aCompetence === 'POU' && params.bCompetence === 'POU') {
      try { nb = planAction(r, R.testOppose, params).d100; } catch { nb = 2; }
    }
    const htmlA = nb >= 1 ? `<label>d100 A <input type="number" min="1" max="100" id="oppose-a-d100" data-champ-des="d100" data-des="d100" class="d100-inline"></label>${zoneDesNets('oppose-a-d100')}` : '<small>(écart de POU ≥ 100 : sans jet, p. 227)</small>';
    const htmlB = nb >= 2 ? `<label>d100 B <input type="number" min="1" max="100" id="oppose-b-d100" data-champ-des="d100" data-des="d100" class="d100-inline"></label>${zoneDesNets('oppose-b-d100')}` : '';
    const vA = gardees?.get('oppose-a-d100') ?? $('#oppose-a-d100')?.value;
    const vB = gardees?.get('oppose-b-d100') ?? $('#oppose-b-d100')?.value;
    if (za.dataset.htmlOpp !== htmlA) { za.dataset.htmlOpp = htmlA; za.innerHTML = htmlA; }
    if (zb.dataset.htmlOpp !== htmlB) { zb.dataset.htmlOpp = htmlB; zb.innerHTML = htmlB; }
    if (vA !== undefined && $('#oppose-a-d100')) $('#oppose-a-d100').value = vA;
    if (vB !== undefined && $('#oppose-b-d100')) $('#oppose-b-d100').value = vB;
    ajouterBoutonsLancer(za);
    ajouterBoutonsLancer(zb);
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

  /** Ce que le plongeon et les manœuvres ont posé sur le participant, avec la levée ou le retrait par le Gardien. */
  function badgesManoeuvres(r, p) {
    const perdue = R.attaquePerdue(r, p.id);
    const vivant = p.etat !== 'mort';
    return (perdue ? ` <span class="badge" title="Il perd son attaque et ne peut qu’esquiver (Gardien p. 100)">à couvert : attaque perdue</span> <button type="button" data-action="lever-couvert" data-id="${esc(p.id)}" title="Le livre ne prévoit pas de levée : choix du Gardien">Lever</button>` : '')
      + R.tenantsDe(r, p.id).map(t => ` <span class="badge">tenu par ${esc(R.participant(r, t)?.nom ?? t)}</span> <button type="button" data-action="lacher" data-id="${esc(t)}" data-cible="${esc(p.id)}" title="${esc(R.participant(r, t)?.nom ?? t)} relâche sa prise (Gardien p. 94)">Lâcher</button>`).join('')
      + (vivant && (p.etourdi?.aveugle || p.etourdi?.impuissant) ? ` <span class="badge" title="Tourmenter : la cécité cesse après 1D6 rounds, l’impuissance dure 3D10 minutes (Gardien p. 265)">impuissant${p.etourdi.aveugle ? `, aveuglé jusqu’au round ${p.etourdi.jusqua}` : ''}</span> <button type="button" data-action="lever-impuissance" data-id="${esc(p.id)}" title="Les 3D10 minutes sont écoulées : il peut agir à nouveau">Récupéré</button>`
        : vivant && p.etourdi ? ` <span class="badge" title="Il n’agit plus (Gardien p. 404)">étourdi jusqu’au round ${p.etourdi.jusqua}</span>` : '')
      + (vivant && p.enFeu ? ` <span class="badge" title="Dégâts minimaux de l’arme, doublés à chaque round (Gardien p. 404)">brûle depuis le round ${p.enFeu.depuis}</span> <button type="button" data-action="eteindre" data-id="${esc(p.id)}">Éteindre</button>` : '')
      + (p.desavantage ? R.desavantagesDe(p).map(d => ` <span class="badge" title="Posé par ${esc(R.participant(r, d.source)?.nom ?? '?')}">${esc(R.DESAVANTAGES[d.type])}</span>`).join('') + ` <button type="button" data-action="retirer-desavantage" data-id="${esc(p.id)}">Retirer</button>` : '')
      + (vivant && p.paralyse ? ' <span class="badge grave">paralysé</span>' : '')
      + (vivant && p.incantation ? ` <span class="badge incantation" title="Incantation en cours (Gardien p. 227)">incante ${esc(p.incantation.sort.nom)} (round ${p.incantation.roundFin})</span>` : '');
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

  function rendreParticipants(r) {
    const acteur = R.acteurCourant(r);
    const ordre = new Map(r.ordre.map((o, i) => [o.id, { ...o, rang: i + 1 }]));
    const fiches = [...r.participants].sort((a, b) => (ordre.get(a.id)?.rang ?? 99) - (ordre.get(b.id)?.rang ?? 99)).map(p => {
      const o = ordre.get(p.id);
      const arme = r.armes[p.armeTir];
      const boutonsEtat = (p.etat !== 'mort' && p.pv < p.pvMax ? ` <button type="button" data-action="premiers-soins" data-id="${esc(p.id)}" title="Premiers soins réussis : stabilise un mourant (1 PV, inconscient), sinon +1 PV">Premiers soins</button>` : '');
      const fondue = arme && (p.armesFondues ?? []).includes(arme.id);
      // Recharger (Gardien p. 100) : deux balles par round ; cadence 1/N : N − 1 rounds entiers (p. 404) ; changer un chargeur ou un
      // barillet : 1 round ; une bande : 2 rounds. Le livre ne dit pas quelles armes ont un chargeur amovible : le MJ choisit le bouton.
      const titreRecharger = arme?.rechargeComplete ? 'Changer la batterie : 1 round — Gardien p. 295'
        : arme?.rechargeRounds > 1 ? `Charger et préparer : ${arme.rechargeRounds} rounds entiers, un clic par round (cadence 1/${arme.rechargeRounds + 1}) — Gardien p. 404`
          : arme?.rechargeRounds === 1 ? 'Charger et préparer : 1 round entier (cadence 1/2) — Gardien p. 404'
            : 'Recharger : 1 round pour deux balles — Gardien p. 100';
      const titreChargeur = arme?.alimentation === 'bande' ? 'Changer la bande : 2 rounds, un clic par round — Gardien p. 100' : 'Changer de chargeur ou de barillet : 1 round, arme pleine — Gardien p. 100';
      const boutonRecharger = arme && !fondue && p.etat !== 'mort' && p.munitions < arme.capacite
        ? ` <button type="button" data-action="recharger" data-id="${esc(p.id)}" title="${titreRecharger}">Recharger</button>`
          + (!arme.rechargeComplete && arme.capacite > 1 ? ` <button type="button" data-action="recharger-chargeur" data-id="${esc(p.id)}" title="${titreChargeur}">${arme.alimentation === 'bande' ? 'Changer de bande' : 'Changer de chargeur'}</button>` : '') : '';
      const pmVal = R.pmDe(p), pmMaxVal = R.pmMaxDe(p);
      const boutonSortPret = p.etat !== 'mort'
        ? ` <button type="button" data-sort-pret="${esc(p.id)}" aria-pressed="${p.sortInstantanePret ? 'true' : 'false'}" title="Sort instantané prêt : +50 DEX au prochain round, sans cumul avec l’arme prête (Gardien p. 227)">${p.sortInstantanePret ? 'Sort prêt ✓' : 'Sort prêt'}</button>`
        : '';
      const celluleArme = fondue ? `${p.munitions}/${arme.capacite} <span class="badge">fondue</span>${boutonSortPret}`
        : arme && p.etat === 'mort' ? `${p.munitions}/${arme.capacite}`
          : arme ? `${p.munitions}/${arme.capacite} <button type="button" data-arme="${esc(p.id)}">${p.armeFeuPrete ? 'Rengainer' : 'Dégainer'}</button>${boutonSortPret}${boutonRecharger}`
            : boutonSortPret || '—';
      const camp = participantCamp({ camp: p.camp, kind: p.kind });
      const fixerPm = p.etat !== 'mort' ? `<span class="fixer-pm"><input type="number" min="0" data-pm-val="${esc(p.id)}" value="${pmVal}" class="pm-inline" aria-label="PM de ${esc(p.nom)}"> <button type="button" data-action="fixer-pm" data-id="${esc(p.id)}" title="Fixer les PM (surplus au-dessus du maximum autorisé, Gardien p. 163)">Fixer</button></span>` : '';
      return `<article class="fiche camp-${camp} etat-${p.etat}${p.cachee ? ' cachee' : ''}" data-fiche="${esc(p.id)}" hidden>
        <h2>${acteur?.id === p.id ? 'Celui qui agit' : 'Fiche consultée'}</h2>
        <h3><strong>${esc(p.nom)}</strong>${p.cachee ? ' <em>(cachée)</em>' : ''}</h3>
        ${jaugeHtml({ nom: 'PV', valeur: p.pv, max: p.pvMax })}
        ${p.kind === 'PJ' ? jaugeHtml({ nom: 'SAN', valeur: p.san, max: 99, ton: 'san', texte: String(p.san) }) + jaugeHtml({ nom: 'Chance', valeur: p.chance, max: 99, ton: 'chance', texte: String(p.chance) }) : ''}
        ${jaugeHtml({ nom: 'PM', valeur: pmVal, max: pmMaxVal, ton: 'pm', html: fixerPm })}
        <div class="caracs">${CARACS.map(c => `<div><small>${esc(c)}</small>${esc(p.carac[c] ?? '—')}</div>`).join('')}</div>
        <p class="etats"><span class="badge">${ETAT[p.etat]}</span>${p.blessureGrave ? ' <span class="badge grave">blessure grave</span>' : ''}${p.folie ? ` <span class="badge folie">${esc(p.folie)}</span>` : ''} <span class="badge">Impact ${esc(p.impact)}</span>${o ? ` <span class="badge" title="+50 DEX pour une arme à feu prête (p. 100) ou un sort instantané prêt (p. 227), sans cumul">DEX du round ${o.dex}</span>` : ''}${(p.marques ?? []).filter(m => p.etat !== 'mort' || (m !== 'ablaze' && m !== 'stunned')).map(m => ` <span class="badge">${esc(MARQUES_CTHULHU[m] ?? m)}</span>`).join('')}${badgesManoeuvres(r, p)}${badgesEffetsSorts(r, p)}</p>
        <p class="arme-fiche">${arme ? `${esc(arme.nom)} ` : ''}${celluleArme}</p>${p.etat !== 'mourant' ? `<p>${boutonsEtat}</p>` : ''}
      </article>`;
    }).join('');
    return `<div id="participants" class="cadre">${fiches}</div>`;
  }

  /** Décisions que l'écran attend du Gardien, dans la case toujours visible : `{ id, titre, detail, html }` (`id` : participant marqué dans la frise). */
  function decisionsDe(r) {
    const liste = [];
    const versCentre = texte => `<button type="button" data-nav data-choisir-bloc="resolution">${texte}</button>`;
    if (R.decisionEgalite(r)) liste.push({ titre: 'Égalité parfaite', detail: 'La rencontre attend votre choix.', html: versCentre('Trancher') });
    if (r.serieTir && !r.enAttente) liste.push({ id: r.serieTir.tireurId, titre: `${R.participant(r, r.serieTir.tireurId)?.nom ?? '?'} : série de tirs en cours`, detail: 'Finissez-la ou arrêtez-la.', html: versCentre('Voir la série') });
    for (const p of r.participants) {
      const q = p.etat !== 'mort' && p.incantation?.interruptionEnAttente;
      if (q) liste.push({ id: p.id, titre: `${p.nom} incante ${p.incantation.sort.nom}`, detail: `${q.motif} : le sort est-il interrompu ?`,
        html: `<button type="button" data-action="decider-interruption" data-id="${esc(p.id)}" data-interrompre="true">Interrompu</button><button type="button" data-action="decider-interruption" data-id="${esc(p.id)}" data-interrompre="false">Continue</button>` });
    }
    for (const p of [...r.participants].filter(x => x.etat === 'mourant').sort((x, y) => Number(y.kind === 'PJ') - Number(x.kind === 'PJ'))) {
      liste.push({ id: p.id, titre: `${p.nom} est mourant`, detail: `CON ${p.carac.CON} en fin de round (Gardien p. 107-108)`,
        html: `<input type="number" min="1" max="100" id="mourant-d100-${esc(p.id)}" data-mourant-d100="${esc(p.id)}" data-champ-des="d100" data-des="d100" placeholder="d100" class="d100-inline" aria-label="d100 CON mourant pour ${esc(p.nom)}">
          <button type="button" data-action="jet-mourant" data-id="${esc(p.id)}" title="Jet de CON en fin de round tant qu’il est mourant (échec : mort, réussite : survit) — Gardien p. 107-108">Jet CON mourant</button>
          <button type="button" data-action="premiers-soins" data-id="${esc(p.id)}" title="Premiers soins réussis : stabilise un mourant (1 PV, inconscient), sinon +1 PV">Premiers soins</button>` });
    }
    return liste;
  }

  /** Effets de sorts en cours et récupération des points de magie. */
  function rendreMagieEnCours(r) {
    const vivantsPm = r.participants.filter(x => x.etat !== 'mort');
    return `<h3>Magie en cours</h3>${rendreEffetsSortsActifs(r) || '<p><small>Aucun effet de sort actif.</small></p>'}
      ${vivantsPm.length ? `<p class="barre barre-pm"><label>Récupérer PM : <select id="rencontre-pm-qui"><option value="">tous les vivants</option>${options(vivantsPm)}</select></label> <label>Heures <input type="number" min="0" step="1" id="rencontre-pm-heures" value="1" class="d100-inline"></label> <button type="button" data-action="recuperer-pm" title="1 PM/h, 2 si POU > 100, 3 si POU > 200 ; ne rogne pas un surplus (Gardien p. 162-163)">Récupérer les PM</button></p>` : ''}`;
  }

  const rendreAuSol = r => (r.auSol ?? []).map((o, i) => `<p>Au sol : ${esc(r.armes[o.armeId]?.nom ?? o.armeId)} (lâchée par ${esc(R.participant(r, o.de)?.nom ?? '?')}) <select id="sol-qui-${i}">${options(r.participants.filter(x => R.peutAgir(x)))}</select> <button type="button" data-action="ramasser" data-rang="${i}">Ramasser</button></p>`).join('');

  function rendreDecisionEgalite(r, decision) {
    const nom = id => R.participant(r, id).nom;
    const estRelance = decision.issues.some(i => i.relance);
    if (!estRelance) {
      const libellesPou = {
        a: `${nom(decision.a.id)} l’emporte (le sort affecte ${nom(decision.b.id)})`,
        b: `${nom(decision.b.id)} l’emporte (le sort affecte ${nom(decision.a.id)})`,
        deux: 'Les deux camps sont affectés',
        rien: 'Match nul : aucun effet'
      };
      const suitePoigne = r.enAttente?.suite === 'poigne-round';
      return `<div class="egalite" role="alert"><h3>Égalité parfaite de POU (Gardien p. 227)</h3>
        <p>${esc(nom(decision.a.id))} et ${esc(nom(decision.b.id))} font exactement le même résultat (même niveau, même POU) : quatre issues au choix du Gardien.</p>
        ${rendreTest(decision.a, `${nom(decision.a.id)} — ${decision.a.competence}`)}${rendreTest(decision.b, `${nom(decision.b.id)} — ${decision.b.competence}`)}
        ${suitePoigne
          ? `<p><label>Issue choisie <select id="egalite-pou-issue">${decision.issues.map(issue => `<option value="${esc(issue.id)}">${esc(libellesPou[issue.id] ?? issue.libelle)}</option>`).join('')}</select></label></p>
            <div id="egalite-pou-des-zone" class="saisie-des"></div>
            <p><button type="button" id="egalite-pou-appliquer" class="principal">Appliquer la décision</button></p>`
          : `<p>${decision.issues.map((issue, i) => `<button type="button" data-egalite="${esc(issue.id)}"${i === 0 ? ' class="principal"' : ''} title="${esc(issue.libelle)}">${esc(libellesPou[issue.id] ?? issue.libelle)}</button>`).join(' ')}</p>`}
      </div>`;
    }
    const libelles = { nul: 'Match nul', relance: 'Relancer' };
    return `<div class="egalite" role="alert"><h3>Égalité parfaite</h3>
      <p>${esc(nom(decision.a.id))} et ${esc(nom(decision.b.id))} font exactement le même résultat (même niveau, même valeur) : le livre laisse au Gardien le choix. La rencontre attend votre décision.</p>
      ${rendreTest(decision.a, `${nom(decision.a.id)} — ${decision.a.competence}`)}${rendreTest(decision.b, `${nom(decision.b.id)} — ${decision.b.competence}`)}
      <p>${decision.issues.map((issue, i) => `<button type="button" data-egalite="${esc(issue.id)}"${i === 0 ? ' class="principal"' : ''} title="${esc(issue.libelle)}">${esc(libelles[issue.id] ?? issue.libelle)}</button>`).join(' ')}</p>
      <p class="saisie-des"><label>d100 ${esc(nom(decision.a.id))} <input type="number" min="1" max="100" id="egalite-a-d100" data-champ-des="d100" data-des="d100" class="d100-inline"></label>${zoneDesNets('egalite-a-d100')}
        <label>d100 ${esc(nom(decision.b.id))} <input type="number" min="1" max="100" id="egalite-b-d100" data-champ-des="d100" data-des="d100" class="d100-inline"></label>${zoneDesNets('egalite-b-d100')}</p>
      <p><small>Relancer : les deux camps relancent les dés (saisissez-les ou cliquez sur « Lancer »). Match nul n’en demande aucun.</small></p></div>`;
  }

  /**
   * Explosion en attente (Gardien p. 404) : le Gardien coche les cibles et donne pour chacune sa tranche (rayon nominal, doublé, triplé) ou sa
   * distance au point d'explosion ; réussite extrême du jet d'attaque : dégâts extrêmes pour tous, case à décocher.
   */
  function rendreZone(r, e) {
    const arme = R.armeDeZone(r, e);
    const choisies = new Map(R.zoneDeLAttente(r, e).map(x => [x.id, x]));
    const lignes = r.participants.filter(p => p.etat !== 'mort' && !p.cachee).map(p => {
      const x = choisies.get(p.id);
      return `<tr><td><label><input type="checkbox" data-zone-cible="${esc(p.id)}"${x ? ' checked' : ''}> ${esc(p.nom)}</label></td>
        <td><select data-zone-tranche="${esc(p.id)}" aria-label="Tranche de ${esc(p.nom)}">${R.LIBELLE_TRANCHES_ZONE.map((l, i) => `<option value="${i}"${x && !Number.isFinite(x.distance) && (x.tranche ?? 0) === i ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select></td>
        <td><input type="number" min="0" step="0.5" data-zone-distance="${esc(p.id)}" value="${x && Number.isFinite(x.distance) ? x.distance : ''}" placeholder="distance (m)" aria-label="Distance de ${esc(p.nom)} au point d’explosion"></td></tr>`;
    }).join('');
    const extreme = e.attaque?.reussi && e.attaque.niveau >= R.NIVEAU.EXTREME && !(e.tresLonguePortee && e.attaque.niveau === R.NIVEAU.EXTREME)
      ? `<label title="Le livre ne dit rien d’une réussite extrême sur une explosion : par défaut, les dégâts extrêmes de l’arme valent pour tous"><input type="checkbox" id="zone-extreme"${e.zoneExtreme === false ? '' : ' checked'}> réussite extrême : dégâts extrêmes de l’arme pour tous</label>` : '';
    const sansEffet = arme.testDexEtourd
      ? `<label title="Efficace seulement contre les humains et la plupart des animaux (Gardien p. 408, note 3)"><input type="checkbox" id="res-sans-effet"${e.sansEffet ? ' checked' : ''}> sans effet</label>` : '';
    const raté = e.type === 'tir' && !e.attaque.reussi ? '<p class="avis">Le projectile tombe à côté de sa cible (Gardien p. 60) : cochez les cibles de la zone si le Gardien le fait exploser quand même, sinon personne n’est touché.</p>' : '';
    return `<fieldset id="zone-explosion"><legend>Explosion de ${esc(arme.nom)} (rayon nominal ${arme.rayon} m : ÷ 2 au rayon doublé, ÷ 4 au triplé, rien au-delà — Gardien p. 404)</legend>
      ${raté}<table><thead><tr><th>Cible</th><th>Tranche</th><th>ou distance</th></tr></thead><tbody>${lignes}</tbody></table>${extreme}${sansEffet}${arme.etourdit && !e.sansEffet ? dureeEtourdHtml(e) : ''}
      <small>Un seul jet de dégâts pour tous ; la protection, la blessure grave et le jet de CON restent propres à chaque cible. Une distance saisie l’emporte sur la tranche.</small></fieldset>`;
  }

  /** Durée d'un étourdissement au choix du Gardien (p. 404), pour un coup comme pour une zone. */
  const dureeEtourdHtml = e =>
    `<label title="Le livre dit 1D6 rounds ou au choix du Gardien (p. 404) : vide, le dé est lancé">durée de l’étourdissement choisie (rounds) <input type="number" min="1" id="res-duree-etourd" value="${Number.isInteger(e.dureeEtourd) ? e.dureeEtourd : ''}" placeholder="1D6"></label>`;

  /** Choix du Gardien que le livre laisse ouvert sur un coup qui touche : spray sans effet (note 3, p. 408) et durée d'un étourdissement (p. 404). */
  function rendreChoixEffets(r, e, plan, cible) {
    if (!plan?.touche || plan.zone || !cible || cible.etat === 'mort') return '';
    const coup = R.coupEnAttente(r);
    const immunise = coup ? R.parametresDegats(r, coup).immunise : false;
    const sansEffet = plan.arme.testDexEtourd && !immunise
      ? `<label title="Efficace seulement contre les humains et la plupart des animaux (Gardien p. 408, note 3)${!(Number(cible.carac?.DEX) > 0) ? ' ; cible sans DEX : le Gardien tranche' : ''}"><input type="checkbox" id="res-sans-effet"${e.sansEffet ? ' checked' : ''}> sans effet sur cette cible</label>` : '';
    const etourd = plan.arme.etourdit && !horsCarrure(plan.arme, cible) && !immunise && !e.sansEffet
      ? dureeEtourdHtml(e) : '';
    const morceaux = [sansEffet, etourd].filter(Boolean);
    return morceaux.length ? `<p>${morceaux.join(' ')}</p>` : '';
  }

  /** Boutons de passage de tour / round : zones dynamiques alimentées par le moteur (brûlure et sorts par round). */
  const finTourPossible = r => Boolean(r.round) && !r.enAttente && !R.decisionEgalite(r) && (r.participants.some(R.peutAgir) || r.participants.some(p => R.enJeu(p) && p.etourdi));
  const viserHtml = () => `<span id="viser-des-zone" class="saisie-des"></span> <button type="button" id="viser" class="principal" title="Passe le tour : 1 dé bonus au tir du round suivant, perdu s’il se déplace, subit des dégâts ou fait autre chose (Gardien p. 100)">Viser</button>`;
  const commencerHtml = (r, classe = '') => `<span id="commencer-des-zone" class="saisie-des"></span> <button type="button" id="commencer"${classe}>Commencer le round 1</button>`;

  function majFinTourDes(gardees = null) {
    const r = rencontre(), zone = $('#fin-tour-des-zone');
    if (!r || !zone || !r.round || r.enAttente) return;
    majZoneDemandes(zone, 'fin-tour', saisies => planPassageTour(r, saisies), gardees);
    $('#fin-tour-bloc').hidden = !zone.querySelector('input');
  }

  function majViserDes(gardees = null) {
    const r = rencontre(), acteur = r && R.acteurCourant(r), zone = $('#viser-des-zone');
    if (!r || !acteur || !zone || !r.round || r.enAttente) return;
    majZoneDemandes(zone, 'viser', saisies => planActionMagie(r, (s, d) => R.viser(s, { id: acteur.id }, d), saisies), gardees);
  }

  function majCommencerDes(gardees = null) {
    const r = rencontre(), zone = $('#commencer-des-zone');
    if (!r || !zone || r.round || r.enAttente) return;
    majZoneDemandes(zone, 'commencer', saisies => planDebutRound(r, saisies), gardees);
  }

  function majRenvoyerDes(gardees = null) {
    const r = rencontre(), zone = $('#renvoyer-des-zone');
    if (!r || !zone) return;
    const qui = $('#renvoyer-qui')?.value ?? r.participants.find(p => R.enJeu(p) && p.kind === 'CREATURE')?.id;
    if (!r.round || !qui || r.enAttente) { zone.dataset.htmlDemandes = ''; zone.innerHTML = ''; return; }
    majZoneDemandes(zone, 'renvoyer', saisies => planActionMagie(r, (s, d) => R.renvoyerCreature(s, { id: qui }, d), saisies), gardees);
  }

  const visable = (acteur, tir) => Boolean(tir) && !tir.surPlace && !(acteur.armesEnrayees ?? []).includes(tir.id) && !(acteur.armesFondues ?? []).includes(tir.id);

  function rendreAction(r) {
    const acteur = R.acteurCourant(r);
    const decision = R.decisionEgalite(r);
    planRes = null;
    if (decision) return rendreDecisionEgalite(r, decision);
    const personneNePeutAgir = !r.participants.some(R.peutAgir);
    const desEtourdis = r.participants.some(p => R.enJeu(p) && p.etourdi);
    if (estEnquete(r)) {
      if (personneNePeutAgir && !desEtourdis) return '<p>Plus aucun participant ne peut agir. Vous pouvez terminer la scène.</p>';
      const etats = R.etatsDernierTest(r);
      const choix = [];
      if (etats?.redoubler.autorise) choix.push('redoubler le test');
      if (etats?.chance.autorise) choix.push(`dépenser ${etats.chance.cout} points de Chance`);
      return `${choix.length ? `<p class="avis">Pour le dernier test, vous pouvez encore ${choix.join(' ou ')}.</p>` : ''}
        <p>En cas de combat, les participants visibles entrent dans l’ordre de DEX. Le journal et les pertes sont conservés.</p>
        ${commencerHtml(r)}`;
    }
    if (!r.round) {
      return personneNePeutAgir && !desEtourdis ? '<p>Plus aucun participant ne peut agir : terminez la rencontre.</p>'
        : `<p>Les participants sont en place. Les créatures cachées entrent dans l’ordre quand elles surgissent.</p>${commencerHtml(r, ' class="principal"')}`;
    }
    const e = r.enAttente;
    if (e) {
      if (e.type === 'sort' || e.type === 'sort-redoublement-rate') return rendreResolutionSort(r, e);
      const a = R.participant(r, e.attaquantId), c = R.participant(r, e.cibleId);
      planRes = planResolution(r);
      const explosion = R.zoneEnAttente(r, e) && !e.panne;
      const manoeuvre = e.type === 'manoeuvre';
      const issue = manoeuvre ? R.issueManoeuvre(e) : null;
      // Une manœuvre n'a pas de coup à rater : elle réussit (ses effets se posent), la cible la fait échouer, ou répond par la sienne.
      const texteManoeuvre = !manoeuvre ? '' : issue.reussie ? `La manœuvre réussit : ${R.libelleBut(e.objectif)}. Aucun dé de dégâts : ses effets se posent à la résolution.`
        : issue.contre ? `${c.nom} fait échouer la manœuvre et répond par la sienne (${R.libelleBut(e.contre)}). Aucun dé de dégâts : ses effets se posent à la résolution.`
          : issue.riposte ? `La manœuvre échoue : ${c.nom} rend les coups et touche ${a.nom}.` : 'La manœuvre échoue : personne ne touche, aucun dé de dégâts.';
      let blocDegats = '';
      if (planRes) {
        const salve = planRes.touche && planRes.salve
          ? `<p>${pluriel(planRes.salve.touchent, 'balle')} sur ${planRes.salve.balles} ${planRes.salve.touchent > 1 ? 'touchent' : 'touche'}${planRes.salve.empalent ? `, dont ${planRes.salve.empalent} qui ${planRes.salve.empalent > 1 ? 'empalent' : 'empale'}` : ''} (Gardien p. 102) : une case par balle, un seul jet de CON sur le total.</p>` : '';
        blocDegats = planRes.touche
          ? `<div class="saisie-des">${salve}${manoeuvre ? `<p>${esc(texteManoeuvre)}</p>` : ''}${planRes.champsDegats.filter(ch => ch.cle !== 'etourdissement').map(ch => `<label>${esc(ch.libelle)} <input type="number" min="0" id="res-degats-${ch.cle}" data-champ-des="lancer" data-des="${esc(ch.expression)}" class="d100-inline" inputmode="numeric"></label>`).join('')}<span id="res-con-zone">${resConHtml(planRes)}</span></div>`
          : `<p class="saisie-des"><small>${manoeuvre ? esc(texteManoeuvre) : 'Le coup ne touche pas : aucun dé de dégâts à saisir.'}</small></p>`;
      }
      // Maladresse en tirant dans la mêlée (Gardien p. 101) : le MJ confirme l'allié touché, proposé selon la plus basse Chance (hors arme de zone).
      const allie = e.type === 'tir' && !R.zoneEnAttente(r, e) && e.dansMelee && e.attaque.niveau === R.NIVEAU.MALADRESSE
        ? `<p><label>Maladresse dans la mêlée, allié touché (plus basse Chance, Gardien p. 101) <select id="tir-allie"><option value="">personne</option>${r.participants.filter(p => R.enJeu(p) && p.id !== a.id)
          .map(p => `<option value="${esc(p.id)}"${p.id === e.allieTouche ? ' selected' : ''}>${esc(p.nom)}${p.kind === 'PJ' ? ` (Chance ${p.chance})` : ''}</option>`).join('')}</select></label></p>` : '';
      // Panne (Gardien p. 102) : le tir ne part pas ; le Gardien choisit ce que le livre lui laisse (panne ou pire, mécanisme non rangé).
      const armeTir = e.type === 'tir' ? r.armes[a.armeTir] : null;
      const choixSelect = (id, libelle, choix, valeur) => `<label>${esc(libelle)} <select id="${id}"><option value="">— au Gardien de choisir —</option>${Object.entries(choix)
        .map(([v, nom]) => `<option value="${v}"${v === valeur ? ' selected' : ''}>${esc(nom)}</option>`).join('')}</select></label>`;
      const panne = e.type === 'tir' && e.panne ? `<div class="avis"><p>Panne : le tir ne part pas (seuil ${armeTir?.panne}, Gardien p. 102) ; la Chance n’y peut rien (p. 87).</p>
        ${e.attaque.niveau === R.NIVEAU.MALADRESSE ? choixSelect('tir-choix-panne', 'Maladresse et panne à la fois :', R.CHOIX_PANNE, e.choixPanne) : ''}
        ${R.panneDemandeMecanisme(armeTir) && e.choixPanne !== 'pire' ? choixSelect('tir-mecanisme', 'Le livre ne range pas ce mécanisme :', R.CHOIX_MECANISME, e.choixMecanisme) : ''}</div>`
        : (e.type === 'melee' || e.type === 'manoeuvre') && (e.panne || e.panneDefense)
          ? '<div class="avis"><p>Panne : l’arme tombe en panne, au Gardien de dire la suite (Gardien p. 102) ; la Chance n’y peut rien (p. 87).</p></div>' : '';
      const titre = e.type === 'explosion' ? `Explosion : ${esc(r.armes[e.armeId]?.nom ?? e.armeId)} (${esc(a.nom)})` : `${e.type === 'tir' ? 'Tir' : manoeuvre ? 'Manœuvre' : 'Mêlée'} : ${esc(a.nom)} → ${esc(c.nom)}`;
      return `<h3>${titre}</h3>
        ${manoeuvre ? `<p>But : ${esc(R.libelleBut(e.objectif))}${e.contre ? ` — contre-manœuvre possible de ${esc(c.nom)} : ${esc(R.libelleBut(e.contre))}` : ''}</p>` : ''}
        ${e.attaque ? rendreTest(e.attaque, e.attaque.competence) : ''}${panne}${allie}
        ${e.defense ? rendreTest(e.defense, e.contre ? 'Contre-manœuvre' : e.mode === 'rendre' ? 'Rendre les coups' : 'Esquive') : ''}
        ${e.attaque ? `${boutonsChance(r, 'attaque')}${boutonsChance(r, 'defense')}` : ''}
        ${explosion ? rendreZone(r, e) : ''}${rendreChoixEffets(r, e, planRes, planRes?.victime)}
        ${blocDegats}
        <p><button type="button" id="resoudre" class="principal">${manoeuvre && !planRes?.touche ? 'Appliquer la manœuvre' : 'Résoudre (dégâts)'}</button> <button type="button" id="abandonner">Abandonner</button></p>`;
    }
    if (!acteur || personneNePeutAgir) {
      if (desEtourdis) return `<h3>Aucun participant ne peut agir ce round</h3><p>Des participants encore vivants sont étourdis : passez au round suivant pour faire avancer l’étourdissement.</p>`;
      return '<h3>Plus personne ne peut agir</h3><p>Tous les participants sont inconscients, mourants ou morts. Terminez la rencontre ou annulez le dernier geste.</p>';
    }
    const adversaires = r.participants.filter(p => R.enJeu(p) && p.id !== acteur.id);
    adversaires.sort((x, y) => Number((x.camp === 'pj') === (acteur.camp === 'pj')) - Number((y.camp === 'pj') === (acteur.camp === 'pj')));
    const cibles = adversaires.map(p => `<option value="${esc(p.id)}">${esc(p.nom)}${(p.camp === 'pj') === (acteur.camp === 'pj') ? ' (même camp)' : ''}</option>`).join('');
    if (!adversaires.length) return `<h3>Plus aucune cible</h3><p>Personne d’autre n’est en jeu.</p>`;
    if (R.attaquePerdue(r, acteur.id)) return `<h3>Au tour de ${esc(acteur.nom)}</h3><p class="avis">${esc(acteur.nom)} a plongé à couvert : il perd cette attaque et ne peut qu’esquiver (Gardien p. 100). Le bouton « Lever » de sa fiche rend l’action au Gardien.</p>`;
    const melee = r.armes[acteur.armeMelee], tir = r.armes[acteur.armeTir];
    const tenus = R.tenantsDe(r, acteur.id);
    const enrayee = tir && (acteur.armesEnrayees ?? []).includes(tir.id);
    // Série de tirs annoncée (Gardien p. 100-102) : le tireur ne fait rien d'autre tant qu'elle n'est ni finie ni arrêtée.
    const serie = r.serieTir?.tireurId === acteur.id ? r.serieTir : null;
    if (serie) {
      return `<h3>Au tour de ${esc(acteur.nom)} : ${esc(R.MODES_SERIE[serie.mode] ?? serie.mode)}</h3>
        ${tir ? rendreTir(r, acteur, tir, cibles, serie) : `<p class="avis">Arme de la série introuvable.</p><p><button type="button" id="arreter-tirs">Arrêter les tirs</button></p>`}
        `;
    }
    return `<h3 class="sr-only">Au tour de ${esc(acteur.nom)}</h3>
      <div data-bloc="melee">${melee ? `<fieldset><legend>Mêlée (${esc(melee.nom)}, ${esc(melee.competence)} ${acteur.competences[melee.competence] ?? '?'} %)</legend>
        <label class="choix-cible">Cible <select id="melee-cible">${cibles}</select></label>
        <label>Défense <select id="melee-mode" title="Surprise ou cible qui ne réagit pas : Gardien p. 95">${optionsModes()}</select></label>
        <details class="autres-reglages"><summary>+ dés du Gardien…</summary><label>Dés bonus <input id="melee-bonus" type="number" min="0" max="2" value="0"></label>
        <label>Dés malus <input id="melee-malus" type="number" min="0" max="2" value="0"></label></details>
        <span id="melee-natures-zone"></span>
        <label>d100 attaque <input type="number" min="1" max="100" id="melee-attaque-d100" data-champ-des="d100" data-des="d100" class="d100-inline"></label>${zoneDesNets('melee-attaque-d100')} <span id="melee-defense-zone">${defenseZoneHtml()}</span>
        <span id="melee-contre-zone" hidden>${champsBut('melee-contre')}</span>
        <button type="button" id="attaquer" class="principal">Attaquer</button></fieldset>` : '<p><small>Pas d’arme de mêlée.</small></p>'}</div>
      <div data-bloc="manoeuvre"><fieldset><legend>Manœuvre (désarmer, saisir, mettre à terre, pousser, se libérer : Gardien p. 94-95)</legend>
        <label class="choix-cible">Cible <select id="man-cible">${tenus.length ? options(adversaires, tenus[0]) : cibles}</select></label>
        ${champsBut('man', tenus.length ? 'liberer' : 'terre')}
        <label title="Corps à corps le plus souvent ; une autre compétence selon la situation (épées pour désarmer un escrimeur) : au Gardien">Compétence <select id="man-competence">${Object.keys(acteur.competences).map(n => `<option${n === 'Corps à corps' ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select></label>
        <label>Réaction de la cible <select id="man-mode">${optionsModes()}</select></label>
        <details class="autres-reglages"><summary>+ dés du Gardien…</summary><label title="Dés du Gardien pour celui qui manœuvre (p. 99 en accorde un)">Dés bonus <input id="man-bonus" type="number" min="0" max="2" value="0"></label>
        <label>Dés malus <input id="man-malus" type="number" min="0" max="2" value="0"></label>
        <label title="Dés du Gardien pour la défense de la cible">Dés bonus de la cible <input id="man-bonus-cible" type="number" min="0" max="2" value="0"></label>
        <label>Dés malus de la cible <input id="man-malus-cible" type="number" min="0" max="2" value="0"></label></details>
        <label>d100 manœuvre <input type="number" min="1" max="100" id="man-attaque-d100" data-champ-des="d100" data-des="d100" class="d100-inline"></label>${zoneDesNets('man-attaque-d100')} <span id="man-defense-zone">${defenseZoneHtml('man')}</span>
        <span id="man-contre-zone" hidden>${champsBut('man-contre')}</span>
        <button type="button" id="manoeuvrer" class="principal">Manœuvre</button>
        <p><small>1 dé malus par point de carrure en moins (2 au plus), impossible à 3 points d’écart ; sans but précis, pas de manœuvre.</small></p></fieldset></div>
      <div data-bloc="tir">${tir ? '' : '<p><small>Pas d’arme à distance.</small></p>'}${tir && (acteur.armesFondues ?? []).includes(tir.id) ? `<p><small>${esc(tir.nom)} a fondu : inutilisable.</small></p>` : ''}
      ${enrayee ? rendreReparation(r, acteur, tir) : ''}
      ${visable(acteur, tir) ? rendreTir(r, acteur, tir, cibles) : ''}</div>
      ${visable(acteur, tir) ? `<div data-bloc="viser"><fieldset><legend>Viser avec ${esc(tir.nom)}</legend><p>Il passe son tour : 1 dé bonus au tir du round suivant, perdu s’il se déplace, subit des dégâts ou fait autre chose (Gardien p. 100).</p>${viserHtml()}</fieldset></div>` : ''}
      <div data-bloc="autres">${rendreEngins(r, acteur)}</div>
      <div data-bloc="sort">${rendreLancerSort(r, acteur)}
      ${rendreRedoublerSortDiffere(r, acteur)}</div>
      `;
  }

  /** Compétence d'un mode de tir : celle de l'arme au coup par coup, `competenceAuto` en rafale et en automatique (note 8, p. 408). */
  const competenceDuMode = (arme, mode) => (mode === 'rafale' || mode === 'auto' ? arme.competenceAuto || arme.competence : arme.competence);
  const pluriel = (n, mot) => `${n} ${mot}${n > 1 ? 's' : ''}`;

  /**
   * Bloc « Tir » du tour : tir simple ; pour une arme qui a un mode de série (`R.modesDeSerie`), le choix du mode, les balles et
   * « Annoncer les tirs » (pas de tir simple pour une arme `autoSeul`) ; pendant une série (`serie` : `r.serieTir`), le test suivant :
   * bandeau, salve en automatique, mètres depuis la cible précédente (zone dynamique), « Arrêter les tirs » (Gardien p. 100-102).
   */
  function rendreTir(r, acteur, tir, cibles, serie = null) {
    const modes = serie ? [] : R.modesDeSerie(tir);
    const competence = competenceDuMode(tir, serie?.mode);
    const simplePermis = !serie && !tir.autoSeul;
    let blocSerie = '';
    if (serie) {
      const restant = serie.annoncees - serie.tirees;
      const plafond = plafondSalve(acteur.competences[competence]);
      const salve = Math.max(1, Math.min(plafond, restant, tir.tirSansRecharge ? Infinity : acteur.munitions));
      blocSerie = `<div id="tir-serie" class="avis"><p><strong>${esc(R.MODES_SERIE[serie.mode] ?? serie.mode)}</strong>, ${pluriel(serie.annoncees, 'balle')} annoncée${serie.annoncees > 1 ? 's' : ''} : test n° ${serie.tests + 1}, il reste ${pluriel(restant, 'balle')} annoncée${restant > 1 ? 's' : ''}, ${acteur.munitions} au chargeur.</p>
        <p id="tir-serie-apercu"></p></div>
        ${serie.mode === 'auto' ? `<label title="Salve de 3 balles au moins, jusqu’au dixième de la compétence (${esc(competence)} ${acteur.competences[competence] ?? '?'} %) ; moins seulement pour les dernières balles (Gardien p. 101)">Salve, de 3 à ${plafond} balles <input id="tir-salve" type="number" min="1" max="${plafond}" value="${salve}" data-defaut="${salve}" data-plafond="${Math.min(plafond, restant)}"></label>
        <span id="tir-metres-zone"></span>` : ''}`;
    }
    const vise = serie ? serie.vise === true : acteur.vise?.round === r.round - 1;
    return `<fieldset><legend>Tir (${esc(tir.nom)}, ${serie && competence !== tir.competence ? `${esc(competence)} ` : ''}${acteur.competences[competence] ?? '?'} %, portée ${tir.tranches ? `${tir.tranches.map(t => t.portee).join('/')} m` : `${tir.portee > 0 ? `${tir.portee} m` : tir.porteeTexte}`}${tir.parTranche ? ' puis par tranches' : ''}, ${acteur.munitions} ${tir.parCharge ? 'charges' : 'coups'})</legend>
        ${tir.notes ? `<p><small>${esc(tir.notes)}</small></p>` : ''}
        ${modes.length ? `<details class="autres-reglages serie-tir"${simplePermis ? '' : ' open'}><summary>+ plusieurs tirs…</summary><label title="Annoncé avant le premier jet ; une seule attaque dans le round (Gardien p. 100-102)">Plusieurs tirs <select id="tir-mode">${modes.map(m => `<option value="${m}">${esc(R.MODES_SERIE[m])}</option>`).join('')}</select></label>
          <label>Balles <input id="tir-balles" type="number" min="1"></label> <small id="tir-bornes"></small>
          <button type="button" id="annoncer-tirs">Annoncer les tirs</button></details>` : ''}
        ${blocSerie}
        <label class="choix-cible">Cible <select id="tir-cible">${cibles}</select></label>
        <label>Distance (m) <input id="tir-distance" type="number" min="0" step="0.5" value="8"></label>
        ${tir.portee > 0 ? '' : `<label title="Le livre écrit « ${esc(tir.porteeTexte ?? '?')} » sans l’expliquer (p. 405) ; le Lancer vaut FOR mètres (p. 60) : au Gardien de donner la portée de base">Portée de base (m) <input id="tir-portee" type="number" min="1" step="0.5" value="${Math.max(1, Math.floor((Number(acteur.carac.FOR) || 0) / 3))}"></label>`}
        ${tir.parCharge ? `<label>Charges <input id="tir-charges" type="number" min="1" max="${acteur.munitions}" value="1"></label>` : ''}
        ${tir.ballePleine ? `<label>Munition <select id="tir-munition"><option value="">plombs</option><option value="balle">balles pleines (${esc(tir.ballePleine.des)}, ${tir.ballePleine.portee} m, empalent)</option></select></label>` : ''}
        ${tir.tranches ? `<label title="Le livre ne donne pas la difficulté des tranches du fusil de chasse (p. 406, note 7 p. 408) : au Gardien">Difficulté de la tranche <select id="tir-difficulte"><option value="">par défaut (${tir.tranches.map((t, i) => LIBELLE_DIFFICULTE[DIFFICULTES_TRANCHES[i]] ?? '?').join(', ')})</option>${DIFFICULTES_TRANCHES.map(d => `<option value="${d}">${LIBELLE_DIFFICULTE[d]}</option>`).join('')}</select></label>
          <small>Le livre ne donne pas la difficulté de chaque tranche : choix du Gardien.</small>` : ''}
        <label title="Palissade, meuble, coin de mur : 1 dé malus (Gardien p. 100)"><input id="tir-couvert" type="checkbox"> abri : au moins la moitié du corps cachée</label>
        <label title="1 dé malus, en plus de l’abri (Gardien p. 100). Le livre ne dit pas combien de temps : gardez ou retirez la case à chaque tir"><input id="tir-plonge" type="checkbox"> cible plongée à couvert</label>
        <span id="tir-plonger-zone">${tirPlongerHtml()}</span>
        <label><input id="tir-melee" type="checkbox"> tir dans la mêlée</label>
        <span id="tir-cible-zone"></span>
        ${vise ? '<label title="Se déplacer fait perdre la visée (Gardien p. 100)"><input id="tir-deplace" type="checkbox"> s’est déplacé depuis sa visée</label>' : ''}
        ${simplePermis && !tir.tirSansRecharge && !(tir.rechargeRounds >= 1) && !tir.parCharge && !tir.rechargeComplete && acteur.munitions < tir.capacite ? `<label title="Une balle placée dans la chambre et tirée dans le même round : 1 dé malus (Gardien p. 100)"><input id="tir-foulee" type="checkbox"> une balle et tir dans la foulée (1 dé malus)</label>` : ''}
        <details class="autres-reglages"><summary>+ dés du Gardien…</summary><label>Dés bonus <input id="tir-bonus" type="number" min="0" max="2" value="0"></label>
        <label>Dés malus <input id="tir-malus" type="number" min="0" max="2" value="0"></label></details>
        <span id="tir-natures-zone"></span>
        ${serie || simplePermis ? `<label>d100 tir <input type="number" min="1" max="100" id="tir-d100" data-champ-des="d100" data-des="d100" class="d100-inline"></label>${zoneDesNets('tir-d100')} <span id="tir-fonte-zone"></span>
        <button type="button" id="tirer" class="principal">Tirer</button>` : `<p><small>${esc(tir.nom)} tire en automatique seulement : annoncez les tirs.</small></p>`}
        ${serie ? '<button type="button" id="arreter-tirs" title="Les balles annoncées et non tirées restent au chargeur ; le livre ne dit pas ce qu’elles deviennent (Gardien p. 101-102)">Arrêter les tirs</button>' : ''}</fieldset>`;
  }

  /** Bornes des balles annoncées selon le mode choisi (Gardien p. 100-102) ; `reinit` : le mode vient de changer, la valeur repart du défaut. */
  function majTirMode(reinit = false) {
    const sel = $('#tir-mode'), champ = $('#tir-balles'), bornes = $('#tir-bornes');
    const r = rencontre(), acteur = r && R.acteurCourant(r), tir = acteur && r.armes[acteur.armeTir];
    if (!sel || !champ || !bornes || !tir) return;
    const mode = sel.value;
    const munitions = tir.tirSansRecharge ? Infinity : acteur.munitions;
    let min, max, defaut, texteBornes;
    if (mode === 'multiple') {
      [min, max, defaut] = [2, tir.tirsMax, '2'];
      texteBornes = `2 à ${tir.tirsMax} tirs, un test par tir${tir.tirsSansMalus ? ', sans dé malus (cadence 2, Gardien p. 404)' : ', 1 dé malus à chacun (Gardien p. 100-101)'}`;
    } else if (mode === 'rafale') {
      const n = Math.min(tir.rafale, munitions);
      [min, max, defaut] = [n, n, String(n)];
      texteBornes = `${pluriel(n, 'balle')} : une salve, un seul test (Gardien p. 101)`;
    } else {
      const comp = competenceDuMode(tir, 'auto');
      [min, max, defaut] = [Math.min(3, munitions), munitions, ''];
      texteBornes = `${min} à ${Number.isFinite(munitions) ? munitions : '…'} balles annoncées ; salves de 3 à ${plafondSalve(acteur.competences[comp])} (${comp} ÷ 10, Gardien p. 101-102)`;
    }
    champ.setAttribute('min', String(min));
    if (Number.isFinite(max)) champ.setAttribute('max', String(max)); else champ.removeAttribute('max');
    champ.disabled = mode === 'rafale';
    if (mode === 'rafale' || reinit || (mode === 'multiple' && champ.value === '')) champ.value = defaut;
    bornes.textContent = texteBornes;
  }

  /** En automatique, dès que la cible change : les mètres depuis la cible précédente (une balle perdue par mètre, Gardien p. 102). */
  function majTirMetres(gardees = null) {
    const zone = $('#tir-metres-zone');
    const serie = rencontre()?.serieTir;
    if (!zone || !serie) return;
    const montre = serie.mode === 'auto' && serie.derniereCible !== null && serie.derniereCible !== undefined && $('#tir-cible')?.value !== serie.derniereCible;
    if (!montre) { zone.innerHTML = ''; return; }
    if ($('#tir-metres')) return;
    const avant = gardees?.get('tir-metres');
    const nom = R.participant(rencontre(), serie.derniereCible)?.nom ?? serie.derniereCible;
    zone.innerHTML = `<label title="Une balle perdue par mètre entre deux cibles, retirée du chargeur, hors salve et hors malus (Gardien p. 102)">Mètres depuis la cible précédente (${esc(nom)}) <input id="tir-metres" type="number" min="0" step="1"></label>`;
    if (avant !== undefined) $('#tir-metres').value = avant;
  }

  /** Salve proposée : elle suit les balles perdues entre deux cibles (Gardien p. 102) tant que le MJ n'a pas choisi la sienne. */
  function majSalve(acteur) {
    const champ = $('#tir-salve');
    if (!champ || champ.value !== champ.dataset.defaut) return;
    const tir = rencontre().armes[acteur.armeTir];
    const chargeur = tir?.tirSansRecharge ? Infinity : acteur.munitions - (Number($('#tir-metres')?.value) || 0);
    champ.value = champ.dataset.defaut = String(Math.max(1, Math.min(Number(champ.dataset.plafond), chargeur)));
  }

  /** Bandeau d'une série : dés nets et difficulté du test à venir, lus en jouant le test sur une copie (jet fictif), ou le refus du moteur. */
  function majApercuSerie(r, params) {
    const zone = $('#tir-serie-apercu');
    if (!zone) return;
    let net = 0, apres = null;
    try {
      apres = R.tirer(JSON.parse(JSON.stringify(r)), params, { d100: n => { net = n ?? 0; return { jet: 50, candidats: [50] }; }, lancer: () => 0 });
    } catch { apres = null; }
    const erreur = apres?.journal.slice(r.journal.length).find(j => j.type === 'erreur');
    const difficulte = apres?.enAttente?.attaque?.difficulte;
    zone.textContent = erreur ? `Test refusé : ${erreur.texte}`
      : difficulte ? `Test à venir : ${libelleDesNets(net) || 'ni dé bonus ni dé malus'}, difficulté ${LIBELLE_DIFFICULTE[difficulte] ?? difficulte}.` : '';
  }

  /** Engins posés (mines, charges, bombe tuyau : « Sur place », Gardien p. 404) : pas de jet d'attaque, le Gardien les fait exploser puis place les cibles. */
  function rendreEngins(r, acteur) {
    const engins = Object.values(r.armes).filter(a => a.surPlace && a.rayon > 0);
    if (!engins.length) return '';
    return `<fieldset><legend>Faire exploser un engin posé (Gardien p. 404)</legend>
      <label>Engin <select id="declencher-arme">${engins.map(a => `<option value="${esc(a.id)}">${esc(a.nom)} (rayon ${a.rayon} m)</option>`).join('')}</select></label>
      <button type="button" id="declencher" title="Aucun jet : le Gardien choisit ensuite les cibles et leur distance">Faire exploser</button></fieldset>`;
  }

  /**
   * Arme enrayée (Gardien p. 102) : 1D6 rounds de travail (case du dé à la première tentative), puis un test de Mécanique ou de la
   * compétence de l'arme par round. Les cases suivent ce que le moteur demandera (`planAction`).
   */
  function rendreReparation(r, acteur, arme) {
    const rep = acteur.reparation?.armeId === arme.id ? acteur.reparation : null;
    const possibles = R.competencesDeReparation(acteur, arme);
    const parDefaut = R.competenceDeReparation(acteur, arme);
    let corps;
    if (!rep) corps = '<label>Rounds de travail (1D6) <input type="number" min="1" max="6" id="reparer-rounds" data-champ-des="lancer" data-des="1D6" class="d100-inline"></label>';
    else if (rep.dernierRound === r.round) corps = '<small>Déjà une tentative ce round : une par round.</small>';
    else if (rep.faits < rep.rounds) corps = `<small>Round de travail ${rep.faits + 1} sur ${rep.rounds}, sans jet.</small>`;
    else if (!possibles.length) corps = `<small>${esc(acteur.nom)} n’a ni Mécanique ni ${esc(arme.competence)} : impossible de réparer.</small>`;
    else corps = `<label>Test de <select id="reparer-competence">${possibles.map(n => `<option${n === parDefaut ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select></label>
      <label>d100 <input type="number" min="1" max="100" id="reparer-d100" data-champ-des="d100" data-des="d100" class="d100-inline" aria-label="d100 réparation"></label>`;
    return `<fieldset><legend>${esc(arme.nom)} enrayée</legend>${corps}
      <button type="button" id="reparer" title="1D6 rounds, puis un test de Mécanique ou de ${esc(arme.competence)}, une tentative par round (Gardien p. 102)">Réparer</button></fieldset>`;
  }

  /** Pouvoirs et gestes que l'outil ne résout pas, marques et renvoi : le Gardien applique la règle, ceci ne fait que la montrer. */
  function rendreMontrer(r) {
    const presents = r.participants.filter(R.enJeu);
    if (!presents.length) return '';
    const creatures = presents.filter(p => p.kind === 'CREATURE');
    return `<h2>Montrer sur la carte</h2>
      <p data-form="montrer"><label>Quoi <select id="montrer-quoi">${presents.map(p => `<optgroup label="${esc(p.nom)}">${montrablesDe(p, r.armes[p.armeTir]).map(nom => `<option value="${esc(JSON.stringify([p.id, nom]))}">${esc(p.nom)} : ${esc(nom)}</option>`).join('')}</optgroup>`).join('')}</select></label>
        <label>Cible <select id="montrer-cible"><option value="">aucune</option>${options(presents)}</select></label>
        <button type="button" data-action="montrer">Montrer</button></p>
      <p><label>Marque sur <select id="marque-qui">${options(presents)}</select></label>
        <label>État <select id="marque-quoi">${Object.entries(MARQUES_CTHULHU).map(([id, nom]) => `<option value="${id}">${esc(nom)}</option>`).join('')}</select></label>
        <button type="button" data-action="marquer">Poser ou retirer</button></p>
      ${creatures.length ? `<p><label>Créature <select id="renvoyer-qui">${options(creatures)}</select></label>
        <span id="renvoyer-des-zone" class="saisie-des"></span><button type="button" data-action="renvoyer" title="La créature quitte le jeu, aspirée par une faille">Renvoyer</button></p>` : ''}
      <p><small>Pour les joueurs seulement : appliquez vous-même la règle du livre.</small></p>`;
  }

  function rendreOutils(r) {
    const cachees = r.participants.filter(p => p.cachee);
    const jets = r.participants.filter(p => p.kind === 'PJ' && p.etat === 'actif');
    const enquete = estEnquete(r);
    const tous = enquete ? [...r.participants].sort((a, b) => Number(b.kind === 'PJ') - Number(a.kind === 'PJ')) : r.participants;
    const qui = ($('#libre-qui')?.value) || tous[0]?.id;
    const nomsDe = id => { const p = R.participant(r, id); return p ? [...Object.keys(p.competences), ...Object.keys(p.carac)] : []; };
    const optionsComp = id => nomsDe(id).map(n => `<option>${esc(n)}</option>`).join('');
    const etats = R.etatsDernierTest(r);
    const d = r.dernierTest;
    const horreur = `<h2>Horreur</h2>
      <p><label>Créature <select id="reveler-qui">${cachees.length ? options(cachees) : '<option value="">aucune créature cachée</option>'}</select></label>
        <button type="button" id="reveler"${cachees.length ? '' : ' disabled'}>Elle surgit (jets de SAN)</button></p>
      <div id="reveler-des-zone" class="saisie-des">${lignesReveler(r)}</div>
      <p><label>Investigateur <select id="san-qui">${jets.length ? options(jets) : '<option value="">aucun investigateur conscient</option>'}</select></label>
        <label>Perte (1/1D6) <input type="text" id="san-cout" size="7" value="1/1D6"></label>
        <label>d100 SAN <input type="number" min="1" max="100" id="san-d100" data-champ-des="d100" data-des="d100" class="d100-inline"></label>
        <button type="button" id="jet-san"${jets.length ? '' : ' disabled'}>Jet de SAN</button></p>
      <div id="san-suite-zone" class="saisie-des"></div>`;
    const tests = `<h2>Test hors combat</h2>
      <p><label>Qui <select id="libre-qui">${options(tous, qui)}</select></label>
        <label>Compétence <select id="libre-competence">${optionsComp(qui)}</select></label>
        <label>Difficulté <select id="libre-difficulte"><option value="ordinaire">ordinaire</option><option value="majeure">majeure</option><option value="extreme">extrême</option></select></label>
        <label>Dés (+bonus, −malus) <input type="number" id="libre-des" min="-2" max="2" value="0"></label>
        <label>d100 <input type="number" min="1" max="100" id="libre-d100" data-champ-des="d100" data-des="d100" class="d100-inline"></label>${zoneDesNets('libre-d100')}
        <button type="button" id="libre-lancer" class="principal">Faire le test</button></p>
      <div id="libre-resultat">${d ? rendreTest(d, `${R.participant(r, d.id).nom} — ${d.competence}${d.redouble ? ' (redoublé)' : ''}`) : ''}</div>
      <p><button type="button" id="redoubler"${etats?.redoubler.autorise ? '' : ' disabled'} title="${esc(etats?.redoubler.raison ?? '')}">Redoubler le test</button>
        ${etats?.redoubler.autorise ? `<label>d100 <input type="number" min="1" max="100" id="redoubler-d100" data-champ-des="d100" data-des="d100" class="d100-inline" aria-label="d100 du test redoublé"></label>${zoneDesNets('redoubler-d100')}` : ''}
        <button type="button" id="chance-libre"${etats?.chance.autorise ? '' : ' disabled'} title="${esc(etats?.chance.raison ?? '')}">${etats?.chance.autorise ? `Dépenser ${etats.chance.cout} Chance` : 'Dépenser la Chance'}</button></p>
      ${enquete && etats && !etats.chance.autorise ? `<p><small>Chance indisponible. ${esc(etats.chance.raison)}</small></p>` : ''}
      <h2>Test opposé</h2>
      <p><label>Camp A <select id="oppose-a">${options(tous, tous[0]?.id)}</select></label>
        <label>Compétence A <select id="oppose-a-comp">${optionsComp(tous[0]?.id)}</select></label>
        <label>Dés A (+bonus, −malus) <input type="number" id="oppose-a-des" min="-2" max="2" value="0"></label>
        <span id="oppose-a-des-zone"><label>d100 A <input type="number" min="1" max="100" id="oppose-a-d100" data-champ-des="d100" data-des="d100" class="d100-inline"></label>${zoneDesNets('oppose-a-d100')}</span></p>
      <p><label>Camp B <select id="oppose-b">${options(tous, (tous[1] ?? tous[0])?.id)}</select></label>
        <label>Compétence B <select id="oppose-b-comp">${optionsComp((tous[1] ?? tous[0])?.id)}</select></label>
        <label>Dés B (+bonus, −malus) <input type="number" id="oppose-b-des" min="-2" max="2" value="0"></label>
        <span id="oppose-b-des-zone"><label>d100 B <input type="number" min="1" max="100" id="oppose-b-d100" data-champ-des="d100" data-des="d100" class="d100-inline"></label>${zoneDesNets('oppose-b-d100')}</span></p>
      <p><button type="button" id="oppose-lancer">Lancer le test opposé</button></p>`;
    return `<div data-bloc="test">${tests}</div><div data-bloc="horreur">${horreur}</div><div data-bloc="autres">${rendreAuSol(r)}${rendreMontrer(r)}</div>`;
  }

  function rendreChoixEnquete() {
    const { profils } = seance.etat.reserve;
    const pj = profils.filter(p => p.kind === 'PJ');
    const autres = profils.filter(p => p.kind !== 'PJ' && ui.compo[p.id]?.n).map(p => {
      const c = ui.compo[p.id];
      return `${c.n} × ${esc(p.nom)}${c.cachee ? ' (cachée)' : ''}`;
    });
    return `<section class="carte"><h2>Aucune rencontre en cours</h2>
      <p>Pour les tests, les oppositions et les jets de SAN, vous pouvez enquêter sans engager le combat.</p>
      ${pj.length ? `<fieldset><legend>Sélectionnez au moins un investigateur</legend>
        ${pj.map(p => `<label><input type="checkbox" data-enquete-pj="${esc(p.id)}"${ui.compo[p.id]?.n ? ' checked' : ''}> ${esc(p.nom)}</label>`).join('')}
        </fieldset>` : `<p>La réserve ne contient aucun investigateur.</p>
          <button type="button" data-action="creer-investigateur">Créer un investigateur</button>`}
      ${autres.length ? `<p>Également dans la scène · ${autres.join(', ')}</p>` : ''}
      <p class="barre">${boutonEnquete}</p>
      <p>Ajoutez les autres participants ou composez une rencontre dans l’onglet Préparer.</p>
      <button type="button" data-onglet="preparer">Aller à Préparer</button></section>`;
  }

  /** Barre du haut : à qui le tour, nombre de décisions, tour suivant, fin de la rencontre. */
  function rendreBarreTour(r, acteur, nbDecisions, enquete) {
    $('#tour-de').textContent = r?.round && acteur ? `au tour de ${acteur.nom}` : '';
    $('#compteur-decisions').textContent = nbDecisions ? `${nbDecisions} à décider` : '';
    $('#compteur-decisions').hidden = !nbDecisions;
    $('#fin-tour').hidden = !r || !finTourPossible(r);
    const fige = Boolean(r) && R.decisionEgalite(r) !== null;
    for (const [id, texte] of [['#terminer-rencontre', enquete ? 'Terminer la scène' : 'Terminer la rencontre'], ['#abandonner-rencontre', enquete ? 'Abandonner la scène' : 'Abandonner la rencontre']]) {
      const b = $(id);
      b.hidden = !r;
      b.disabled = fige;
      b.textContent = texte;
    }
  }

  /** Affichage retenu d'un rendu à l'autre : cible commune à toutes les actions, fiche consultée, bloc ouvert par contexte. */
  const vue = { cible: null, fiche: null, contexte: null, bloc: null, memoire: new Map() };
  const SELECTS_CIBLE = ['melee-cible', 'man-cible', 'tir-cible', 'sort-cible'];

  /**
   * Pose la cible dans chaque action qui la propose, puis dans les cartouches et la fiche de droite. Au `rendu`, un sort qui ne vise pas
   * d'office un adversaire (Immunisation, sort libre) garde la sienne ; seul un clic du MJ la change.
   */
  function choisirCible(id, { sauf = null, rendu = false } = {}) {
    vue.cible = id;
    for (const nom of SELECTS_CIBLE) {
      const el = $(`#${nom}`);
      if (!el || nom === sauf || (rendu && nom === 'sort-cible' && !('suitCible' in el.dataset)) || el.value === id || ![...el.options].some(o => o.value === id)) continue;
      el.value = id;
      suivreReglage(el);
    }
    afficherCible();
  }

  function afficherCible() {
    const panneau = $('#panneau-jouer');
    for (const b of panneau.querySelectorAll('[data-choisir-cible]')) b.setAttribute('aria-pressed', String(b.dataset.choisirCible === vue.cible));
    for (const f of panneau.querySelectorAll('[data-fiche-cible]')) f.hidden = f.dataset.ficheCible !== vue.cible;
  }

  /** Après un rendu : cible, fiche et bloc du contexte (résolution, tour d'un personnage, scène d'enquête). */
  function placerVue(r, nouveauTour) {
    const panneau = $('#panneau-jouer');
    const acteur = R.acteurCourant(r);
    const possibles = r.participants.filter(p => R.enJeu(p) && p.id !== acteur?.id).map(p => p.id);
    if (acteur && !r.enAttente) {
      const tenant = nouveauTour ? R.tenantsDe(r, acteur.id)[0] : null;
      const memeCamp = p => (p?.camp === 'pj') === (acteur.camp === 'pj');
      const garde = possibles.includes(vue.cible) && !(nouveauTour && memeCamp(R.participant(r, vue.cible)));
      choisirCible(tenant ?? (garde ? vue.cible : $('#tir-cible')?.value || $('#melee-cible')?.value || $('#man-cible')?.value || possibles[0] || null), { rendu: true });
    }
    if (nouveauTour || !R.participant(r, vue.fiche)) vue.fiche = null;
    montrerFiche(panneau, vue.fiche ?? acteur?.id ?? (r.participants.find(p => p.kind === 'PJ') ?? r.participants[0])?.id);
    const presents = new Set([...panneau.querySelectorAll('[data-choisir-bloc]')].map(b => b.dataset.choisirBloc));
    const contexte = presents.has('resolution') ? `resolution:${r.enAttente?.type ?? 'phase'}` : acteur && r.round ? `tour:${acteur.id}` : 'scene';
    if (contexte !== vue.contexte) vue.bloc = contexte.startsWith('resolution') ? 'resolution' : vue.memoire.get(contexte) ?? null;
    vue.contexte = contexte;
    if (!presents.has(vue.bloc)) vue.bloc = blocParDefaut(r, acteur, presents);
    montrerBloc(panneau, vue.bloc);
  }

  function rendreJouer() {
    const panneau = $('#panneau-jouer');
    const r = rencontre();
    document.body.classList.toggle('ecran-fixe', ui.onglet === 'preparer' || Boolean(r));
    panneau.classList.toggle('ecran-jeu', Boolean(r));
    if (!r) {
      rendreBarreTour(null, null, 0, false);
      vue.memoire.clear(); vue.cible = vue.fiche = vue.contexte = vue.bloc = null;
      acteurDuRendu = null;
      lances.clear();
      panneau.innerHTML = rendreChoixEnquete();
      return;
    }
    const gardees = garderChamps(panneau);
    const brouillonsZone = new Map([...panneau.querySelectorAll('[data-zone-cible]')].filter(c => !c.checked).map(c => {
      const id = c.dataset.zoneCible;
      return [id, {
        distance: panneau.querySelector(`[data-zone-distance="${CSS.escape(id)}"]`)?.value ?? '',
        tranche: panneau.querySelector(`[data-zone-tranche="${CSS.escape(id)}"]`)?.value ?? '0'
      }];
    }));
    const brouillonsSortZone = new Map([...panneau.querySelectorAll('[data-sort-zone-cible]')].map(c => {
      const id = c.dataset.sortZoneCible;
      return [id, { checked: c.checked, zone: panneau.querySelector(`[data-sort-zone-dist="${CSS.escape(id)}"]`)?.value ?? 'proche' }];
    }));
    // À chaque changement de tour (« Fin du tour », « Viser »…), les cases de dés et réglages de l'action précédente se vident ;
    // un joueur tenu repart en outre sur « se libérer » de celui qui le tient.
    const acteurRendu = R.acteurCourant(r);
    const cleActeur = r.round && acteurRendu ? `${r.round}:${acteurRendu.id}` : null;
    const nouveauTour = cleActeur !== acteurDuRendu;
    if (nouveauTour) {
      if (acteurDuRendu !== null) {
        for (const id of CHAMPS_TOUR) { gardees.delete(id); lances.delete(id); }
        for (const id of [...gardees.keys()]) if (id.startsWith('sort-') || id.startsWith('redoubler-sort-')) { gardees.delete(id); lances.delete(id); }
        brouillonsSortZone.clear();
      }
      if (acteurRendu && R.tenantsDe(r, acteurRendu.id).length) for (const id of ['man-but', 'man-cible', 'man-arme']) gardees.delete(id);
      acteurDuRendu = cleActeur;
    }
    // Les champs de dés consommés par l’action qui vient de réussir ne sont pas recopiés : un jet joué ne reste pas prérempli
    // (le socle vide la liste à la fin du rendu).
    // Série de tirs (lot 6b) : l'écran de résolution d'un test n'a pas les cases du tir ; cible, distance et cases sont gardées pendant
    // la résolution et rendues au test suivant. La salve et les mètres repartent de leur défaut.
    const serie = r.serieTir ?? null;
    if (serie && r.enAttente?.serie) {
      reglagesSerie ??= new Map([...gardees].filter(([id]) => id.startsWith('tir-') && !['tir-d100', 'tir-fonte-d100', 'tir-salve', 'tir-metres'].includes(id)));
    } else {
      if (serie && reglagesSerie) for (const [id, v] of reglagesSerie) if (!gardees.has(id)) gardees.set(id, v);
      reglagesSerie = null;
    }
    // Salve proposée, non choisie par le MJ : elle se recalcule au rendu (`majSalve`) au lieu d'être recopiée comme un choix.
    if ($('#tir-salve') && $('#tir-salve').value === $('#tir-salve').dataset.defaut) gardees.delete('tir-salve');
    for (const id of champsAVider) gardees.delete(id);
    const attente = R.decisionEgalite(r) !== null;
    const enquete = estEnquete(r);
    const htmlAction = rendreAction(r);
    // Une résolution, une série ou l'attente du premier round n'ont qu'un bloc ; le tour ordinaire en a un par action.
    const unSeulBloc = !htmlAction.includes('data-bloc=');
    const acteur = R.acteurCourant(r);
    const decisions = decisionsDe(r);
    const cibles = !r.enAttente && acteur ? r.participants.filter(p => R.enJeu(p) && p.id !== acteur.id) : [];
    const action = `<div id="action">${unSeulBloc && !enquete ? `<div data-bloc="resolution">${htmlAction}</div>` : htmlAction}</div>`;
    panneau.innerHTML = grilleHtml({
      frise: friseHtml(portraitsDe(r, new Set(decisions.map(d => d.id).filter(Boolean)))),
      acteur: rendreParticipants(r),
      centre: `${cibles.length ? `<div class="cadre"><h2>Un clic choisit la cible</h2><div class="cartouches">${cartouchesHtml(cibles.map(p => ({ id: p.id, nom: p.nom, camp: participantCamp({ camp: p.camp, kind: p.kind }), detail: `${p.pv}/${p.pvMax}` })))}</div></div>` : ''}
        <div class="cadre action">${enquete ? '' : action}<div class="outils">${rendreOutils(r)}</div>
        <div data-bloc="magie">${rendreMagieEnCours(r)}</div>
        <div data-bloc="journal"><h2>Journal</h2><ol id="journal">${r.journal.map(l => `<li class="j-${esc(l.type)}">${l.round ? `<span class="r">R${l.round}</span> ` : ''}${esc(l.texte)}</li>`).join('')}</ol></div></div>`,
      droite: `<div class="cadre a-decider">${decisionsHtml(decisions)}<div id="fin-tour-bloc" class="decision" hidden><strong>Avant de passer au tour suivant</strong><span id="fin-tour-des-zone" class="saisie-des"></span></div></div>
        ${enquete ? `<div class="cadre"><h2>Suite de la scène</h2>${action}<p><small>Terminer reporte les pertes et l’état des investigateurs dans la réserve. Abandonner (menu ⋯) laisse la réserve inchangée.</small></p></div>` : ''}
        ${cibles.map(p => ficheCibleHtml(r, p)).join('')}`,
      bas: barreActionsHtml(cartesActions(r, acteur, { resolution: unSeulBloc && !enquete, viser: Boolean(acteur) && visable(acteur, r.armes[acteur.armeTir]) }))
    });
    rendreBarreTour(r, acteur, decisions.length, enquete);
    // Les sélecteurs de personnage d’abord : `majCompetences` peuple leurs listes de compétences, puis les autres
    // champs (dont #libre-competence, #oppose-a-comp, #oppose-b-comp) sont restaurés dans ces nouvelles options.
    const selecteursQui = ['libre-qui', 'oppose-a', 'oppose-b', 'sort-id'];
    const quiGardes = new Map(selecteursQui.map(id => [id, gardees.get(id)]).filter(([, v]) => v !== undefined));
    for (const id of selecteursQui) gardees.delete(id);
    rendreChamps(panneau, quiGardes);
    majCompetences('#libre-qui', '#libre-competence');
    majCompetences('#oppose-a', '#oppose-a-comp');
    majCompetences('#oppose-b', '#oppose-b-comp');
    majSortZone(gardees, brouillonsSortZone);
    rendreChamps(panneau, gardees);
    for (const [id, b] of brouillonsZone) {
      const coche = panneau.querySelector(`[data-zone-cible="${CSS.escape(id)}"]`);
      if (!coche || coche.checked) continue;
      const d = panneau.querySelector(`[data-zone-distance="${CSS.escape(id)}"]`);
      const tr = panneau.querySelector(`[data-zone-tranche="${CSS.escape(id)}"]`);
      if (d && b.distance !== '') d.value = b.distance;
      if (tr) tr.value = b.tranche;
    }
    // Zones de saisie dynamiques remises en place après le rendu (valeurs conservées) : natures du coup et jet de fonte (selon la
    // cible et les charges rendues ci-dessus), CON de la résolution, suite du jet de SAN, « Elle surgit ».
    majModesDefense('melee', gardees);
    majModesDefense('man', gardees);
    majMeleeDefense();
    majMeleeDefense('man');
    majContre();
    majNatures('melee', gardees);
    majNatures('tir', gardees);
    majTirCible(gardees);
    majTirPlonge(gardees.has('tir-plonge'));
    majTirPlonger(gardees);
    majTirFonte(gardees);
    majTirMode();
    majTirMetres(gardees);
    majFinTourDes(gardees);
    majViserDes(gardees);
    majCommencerDes(gardees);
    majRenvoyerDes(gardees);
    majResCon();
    majResSortDes(gardees);
    majResRedoublerDes(gardees);
    majRedoublerDiffereDes(gardees);
    majEgalitePouDes(gardees);
    majOpposeDes(gardees);
    majSanSuite();
    for (const p of r.participants) if (p.kind === 'PJ') majRevelerSuite(p.id);
    majArmesVisees(gardees);
    placerVue(r, nouveauTour);
    majDesNets();
    // Un bouton « Lancer » à côté de chaque case de dé affichée (les zones dynamiques viennent d'être réécrites).
    ajouterBoutonsLancer(panneau);
    const journal = $('#journal');
    journal.scrollTop = journal.scrollHeight;
    if (attente) {
      for (const b of panneau.querySelectorAll('button')) if (!b.closest('.egalite') && !b.hasAttribute('data-nav')) b.disabled = true;
    } else if (r.enAttente) {
      const sel = '[data-action="ramasser"], [data-action="lacher"], [data-action="lever-couvert"], [data-action="lever-impuissance"], [data-action="recharger"], [data-action="recharger-chargeur"], [data-action="retirer-desavantage"], [data-action="eteindre"], [data-action="marquer"], [data-action="renvoyer"], [data-action="fixer-pm"], [data-action="recuperer-pm"]';
      for (const b of panneau.querySelectorAll(sel)) { b.disabled = true; b.title = 'Terminez d’abord l’action en attente.'; }
    } else if (serie) {
      // Pendant une série, le tireur ne fait rien d'autre (le moteur refuse) : ses gestes de la liste sont grisés.
      for (const b of panneau.querySelectorAll('[data-action="recharger"], [data-action="recharger-chargeur"], [data-action="lacher"]')) {
        if (b.dataset.id === serie.tireurId) { b.disabled = true; b.title = 'Série de tirs en cours : finissez-la ou arrêtez-la d’abord.'; }
      }
    }
  }

  /** Les compétences proposées suivent le participant choisi. */
  function majCompetences(selQui, selComp) {
    const r = rencontre();
    const qui = $(selQui), comp = $(selComp);
    if (!r || !qui || !comp) return;
    const p = R.participant(r, qui.value);
    const avant = comp.value;
    const noms = p ? [...Object.keys(p.competences), ...Object.keys(p.carac)] : [];
    comp.innerHTML = noms.map(n => `<option${n === avant ? ' selected' : ''}>${esc(n)}</option>`).join('');
  }

  // --- Événements -----------------------------------------------------------------------------------------------------

  const nombre = id => Number($(id)?.value) || 0;
  const bornes = v => ({ bonus: Math.max(0, v), malus: Math.max(0, -v) });

  // Paramètres de chaque action tels que le formulaire les donne : lus par le clic sur le bouton et par `majDesNets` (mêmes dés prédits que joués).
  const paramsMelee = acteur => {
    const mode = $('#melee-mode').value, contre = mode === 'contre';
    return { attaquantId: acteur.id, cibleId: $('#melee-cible').value, mode: contre ? 'rendre' : mode, bonus: nombre('#melee-bonus'), malus: nombre('#melee-malus'),
      natures: naturesCochees('melee'), ...(contre ? { contre: lireButs('melee-contre') } : {}) };
  };
  /** Manœuvre du formulaire : se libérer est une manœuvre contre celui qui tient, les autres buts visent la cible choisie. */
  const paramsManoeuvre = acteur => {
    const mode = $('#man-mode').value, contre = mode === 'contre';
    const cibleId = $('#man-cible').value;
    const base = { ...lireButs('man'), competence: $('#man-competence').value, mode: contre ? 'rendre' : mode, ...(contre ? { contre: lireButs('man-contre') } : {}),
      bonus: nombre('#man-bonus'), malus: nombre('#man-malus'), bonusCible: nombre('#man-bonus-cible'), malusCible: nombre('#man-malus-cible') };
    const action = (s, p, des) => (p.but === 'liberer' ? R.seLiberer(s, { id: acteur.id, cibleId, ...p }, des) : R.manoeuvrer(s, { attaquantId: acteur.id, cibleId, ...p }, des));
    return { base, action, mode, contre };
  };
  const paramsTir = acteur => ({ tireurId: acteur.id, cibleId: $('#tir-cible').value, distance: nombre('#tir-distance'),
    couvert: $('#tir-couvert').checked, plonge: $('#tir-plonge').checked, dansMelee: $('#tir-melee').checked, natures: naturesCochees('tir'),
    bonus: nombre('#tir-bonus'), malus: nombre('#tir-malus'), cibleRapide: $('#tir-rapide')?.checked === true, deplace: $('#tir-deplace')?.checked === true,
    munition: $('#tir-munition')?.value || null, difficulteTranche: $('#tir-difficulte')?.value || null,
    ...($('#tir-portee') ? { portee: nombre('#tir-portee') } : {}), ...($('#tir-charges') ? { charges: nombre('#tir-charges') } : {}), ...($('#tir-foulee')?.checked ? { foulee: true } : {}),
    // Série de tirs : taille de la salve (automatique) et mètres depuis la cible précédente ; vides, le moteur prend son défaut ou refuse.
    ...($('#tir-salve') && $('#tir-salve').value !== '' ? { balles: Number($('#tir-salve').value) } : {}),
    ...($('#tir-metres') ? { metres: $('#tir-metres').value === '' ? null : Number($('#tir-metres').value) } : {}) });
  const paramsLibre = () => ({ id: $('#libre-qui').value, competence: $('#libre-competence').value, difficulte: $('#libre-difficulte').value, ...bornes(nombre('#libre-des')) });
  const paramsOppose = () => {
    const a = bornes(nombre('#oppose-a-des')), b = bornes(nombre('#oppose-b-des'));
    return { aId: $('#oppose-a').value, aCompetence: $('#oppose-a-comp').value, bId: $('#oppose-b').value, bCompetence: $('#oppose-b-comp').value,
      bonusA: a.bonus, malusA: a.malus, bonusB: b.bonus, malusB: b.malus };
  };

  /**
   * Dés bonus et malus nets de chaque case de d100 (action en cours et outils), lus dans le moteur (`planAction`, pas un second
   * calcul) : écrits à côté de la case (« 1 dé malus ») et posés sur la case (`data-net`) pour que « Lancer » tire les bons dés.
   * Si les dés nets changent après un clic sur « Lancer », le jet périmé et son détail sont vidés.
   */
  function majDesNets() {
    const r = rencontre();
    if (!r) return;
    const acteur = R.acteurCourant(r);
    const poser = (ids, nets) => ids.forEach((id, i) => {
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
    const plan = (action, params) => { try { return planAction(r, action, params).nets; } catch { return null; } };
    if (acteur && !r.enAttente) {
      if ($('#melee-attaque-d100')) poser(['melee-attaque-d100', 'melee-defense-d100'], plan(R.attaquerMelee, paramsMelee(acteur)));
      if ($('#man-attaque-d100')) { const m = paramsManoeuvre(acteur); poser(['man-attaque-d100', 'man-defense-d100'], plan(m.action, m.base)); }
      if ($('#tir-d100')) {
        majSalve(acteur);
        poser(['tir-d100', 'tir-fonte-d100'], plan(R.tirer, paramsTir(acteur)));
        majApercuSerie(r, paramsTir(acteur));
        if ($('#plonge-d100')) poser(['plonge-d100'], plan(R.plongerACouvert, { id: $('#tir-cible').value }));
      }
    }
    if ($('#libre-d100')) poser(['libre-d100'], plan(R.testLibre, paramsLibre()));
    if ($('#redoubler-d100')) poser(['redoubler-d100'], plan((s, _, d) => R.redoublerDernierTest(s, d), {}));
    if ($('#oppose-a-d100')) poser(['oppose-a-d100', 'oppose-b-d100'], plan(R.testOppose, paramsOppose()));
    if ($('#egalite-a-d100')) poser(['egalite-a-d100', 'egalite-b-d100'], plan(R.trancherEgalite, { issue: 'relance' }));
  }

  /** « Arme visée » : seulement ce que la cible de la manœuvre tient en main ; deux armes, le MJ choisit ; aucune, le but est refusé par le moteur. */
  function majArmesVisees(gardees = null) {
    const r = rencontre(), acteur = r && R.acteurCourant(r);
    if (!acteur) return;
    for (const [prefixe, victime] of [['man', $('#man-cible')?.value], ['man-contre', acteur.id], ['melee-contre', acteur.id]]) {
      const select = $(`#${prefixe}-arme`);
      if (!select) continue;
      const visible = $(`#${prefixe}-but`)?.value === 'desarmer';
      select.closest('label').hidden = !visible;
      const tenues = victime ? R.armesDesarmables(r, victime) : [];
      const avant = gardees?.get(`${prefixe}-arme`) ?? select.value;
      select.innerHTML = (tenues.length === 1 ? '' : `<option value="">${tenues.length ? '— choisir —' : 'aucune arme tenue'}</option>`)
        + tenues.map(t => `<option value="${t.cle}">${esc(t.nom)}</option>`).join('');
      if (tenues.some(t => t.cle === avant)) select.value = avant;
    }
  }

  document.addEventListener('click', ev => {
    const b = ev.target.closest('button');
    if (!b || b.disabled) return;
    if (cliquer(b)) return; // onglets, Annuler, Rétablir, fichiers, fermeture du formulaire (socle)
    if (b.dataset.choisirBloc) {
      vue.bloc = b.dataset.choisirBloc;
      vue.memoire.set(vue.contexte, vue.bloc);
      montrerBloc($('#panneau-jouer'), vue.bloc);
      if (vue.bloc === 'journal') $('#journal').scrollTop = $('#journal').scrollHeight;
      return;
    }
    if (b.dataset.filtreGenre) return filtrer(b.dataset.filtreGenre, { genre: b.dataset.valeur });
    if (b.dataset.retirerCompo) {
      const id = b.dataset.retirerCompo;
      ui.compo[id] = { ...ui.compo[id], n: 0 };
      const champ = $(`#panneau-preparer [data-compo="${CSS.escape(id)}"]`);
      if (champ?.type === 'checkbox') champ.checked = false;
      else if (champ) champ.value = '0';
      majChoisis();
      return majBoutonsEnquete();
    }
    if (b.dataset.voirFiche) { vue.fiche = b.dataset.voirFiche; return montrerFiche($('#panneau-jouer'), vue.fiche); }
    if (b.dataset.choisirCible) { choisirCible(b.dataset.choisirCible); majArmesVisees(); return majDesNets(); }
    if (b.dataset.egalite) {
      const decision = R.decisionEgalite(rencontre());
      const nomA = decision ? R.participant(rencontre(), decision.a.id).nom : 'A';
      const nomB = decision ? R.participant(rencontre(), decision.b.id).nom : 'B';
      const champs = b.dataset.egalite === 'relance'
        ? [
            { sel: '#egalite-a-d100', id: 'egalite-a-d100', type: 'd100', libelle: `d100 relance (${nomA})` },
            { sel: '#egalite-b-d100', id: 'egalite-b-d100', type: 'd100', libelle: `d100 relance (${nomB})` }
          ]
        : [];
      return jouerSaisi('egalite', (s, des) => R.trancherEgalite(s, { issue: b.dataset.egalite }, des), champs);
    }
    if (b.dataset.arme) return jouerSaisi('arme', s => R.basculerArmePrete(s, b.dataset.arme), []);
    if (b.dataset.sortPret) return jouerSaisi('sort-pret', s => R.basculerSortPret(s, b.dataset.sortPret), []);
    if (b.dataset.chance) return jouerSaisi('chance', s => R.depenserChanceEnAttente(s, { role: b.dataset.chance, niveauVise: b.dataset.niveau }), []);
    const id = b.dataset.id;
    switch (b.dataset.action ?? b.id) {
      case 'composer': return composer();
      case 'enquete': return composer(true);
      case 'creer-investigateur':
        ui.onglet = 'preparer';
        ui.edition = { cible: 'profil', id: null };
        rendre();
        return $('#form-profil [name="nom"]').focus();
      case 'nouveau-profil': ui.edition = { cible: 'profil', id: null }; return rendre();
      case 'modifier-profil': ui.edition = { cible: 'profil', id }; return rendre();
      case 'nouvelle-arme': ui.edition = { cible: 'arme', id: null }; return rendre();
      case 'modifier-arme': ui.edition = { cible: 'arme', id }; return rendre();
      case 'supprimer-profil': return confirmer(b, 'Confirmer la suppression', () => agir('profil-supprime', etat => supprimerProfilDeSeance(etat, id)));
      case 'supprimer-arme': return agir('arme-supprimee', etat => ({ ...etat, reserve: supprimerArme(etat.reserve, id) }));
      case 'corriger-suivi': {
        const champ = nom => b.closest('.corriger-suivi').querySelector(`[data-suivi="${nom}"]`);
        const changements = { pv: champ('pv').value, etat: champ('etat').value, folie: champ('folie').value, blessureGrave: champ('blessureGrave').checked };
        if (champ('pm') && champ('pm').value !== '') changements.pm = champ('pm').value;
        if (champ('chance').value !== '') changements.chance = champ('chance').value;
        return agir('suivi-corrige', etat => ({ ...etat, reserve: corrigerSuivi(etat.reserve, id, changements) }));
      }
      case 'fixer-pm-reserve': {
        const el = document.querySelector(`[data-reserve-pm="${CSS.escape(id)}"]`);
        const val = validerEntier(el?.value, { min: 0, max: Infinity, libelle: 'Points de magie' });
        if (!val.ok) return bloquerSaisie(el, val.message);
        return agir('fixer-pm-reserve', etat => ({ ...etat, reserve: fixerPmReserve(etat.reserve, { id, pm: val.valeur }) }));
      }
      case 'recuperer-pm-reserve': {
        const el = $('#reserve-pm-heures');
        const h = Number(el?.value);
        if (!Number.isFinite(h) || h < 0) return bloquerSaisie(el, 'Heures écoulées : un nombre positif ou nul est attendu.');
        const qui = $('#reserve-pm-qui')?.value || null;
        return agir('recuperer-pm-reserve', etat => ({ ...etat, reserve: recupererPmReserve(etat.reserve, { id: qui, heures: h }) }));
      }
      case 'fixer-pm': {
        const el = document.querySelector(`[data-pm-val="${CSS.escape(id)}"]`);
        const val = validerEntier(el?.value, { min: 0, max: Infinity, libelle: 'Points de magie' });
        if (!val.ok) return bloquerSaisie(el, val.message);
        return jouerSaisi('fixer-pm', s => R.fixerPm(s, { id, pm: val.valeur }), []);
      }
      case 'recuperer-pm': {
        const el = $('#rencontre-pm-heures');
        const h = Number(el?.value);
        if (!Number.isFinite(h) || h < 0) return bloquerSaisie(el, 'Heures écoulées : un nombre positif ou nul est attendu.');
        const qui = $('#rencontre-pm-qui')?.value || null;
        return jouerSaisi('recuperer-pm', s => R.recupererPm(s, { id: qui, heures: h }), []);
      }
      case 'nouvelle-journee': return agir('journee', etat => ({ ...etat, reserve: nouvelleJournee(etat.reserve) }));
      case 'terminer-rencontre': {
        const maudits = rencontre().participants.filter(p => p.kind === 'PJ' && p.mauvaisOeil && p.etat !== 'mort').map(p => p.nom);
        const pertes = rencontre().participants.filter(p => p.kind === 'PJ' && R.pertesCaracDe(p).length)
          .map(p => `${p.nom} (${R.pertesCaracDe(p).map(([nom, n]) => `${nom} −${n}`).join(', ')})`);
        const r = agir('fin-rencontre', etat => ({ reserve: R.reporterSurReserve(etat.reserve, etat.rencontre), rencontre: null }));
        const suites = [
          maudits.length && `Mauvais Œil encore actif sur ${maudits.join(', ')} : Chance d’avant le sort reportée dans la réserve. Il dure jusqu’au lever du soleil au plus tard (Gardien p. 259), à suivre à la main.`,
          pertes.length && `Caractéristiques perdues, reportées dans la réserve : ${pertes.join(' ; ')}.`
        ].filter(Boolean);
        if (r.change && suites.length) message(suites.join(' '));
        return r;
      }
      case 'abandonner-rencontre': return confirmer(b, 'Confirmer : rien n’est reporté', () => { ui.onglet = 'preparer'; agir('abandon-rencontre', etat => ({ ...etat, rencontre: null })); });
      case 'commencer': {
        const champs = champsZoneDemandes($('#commencer-des-zone'), 'commencer', saisies => planDebutRound(rencontre(), saisies));
        return jouerSaisi('round', (s, des) => R.commencerRound(s, des), champs);
      }
      case 'fin-tour': {
        const champs = champsZoneDemandes($('#fin-tour-des-zone'), 'fin-tour', saisies => planPassageTour(rencontre(), saisies));
        return jouerSaisi('tour', (s, des) => R.passerTour(s, des), champs);
      }
      case 'arreter-effet-sort': {
        const params = b.dataset.effetId ? { effetId: b.dataset.effetId } : { id, sortId: b.dataset.sortId };
        return jouerSaisi('arreter-sort', s => R.arreterEffetSort(s, params), []);
      }
      case 'declencher': { const armeId = $('#declencher-arme').value;
        return jouerSaisi('declencher', s => R.declencher(s, { auteurId: R.acteurCourant(s)?.id, armeId }), []); }
      case 'lever-impuissance': return jouerSaisi('lever-impuissance', s => R.leverImpuissance(s, { id }), []);
      case 'decider-interruption': return jouerSaisi('interruption', s => R.deciderInterruption(s, { id, interrompre: b.dataset.interrompre === 'true' }), []);
      case 'lancer-sort': {
        const acteur = R.acteurCourant(rencontre());
        if (!acteur) return;
        const params = paramsSort(acteur);
        const champs = champsZoneDemandes($('#sort-des-zone'), 'sort', saisies => planLancerSort(rencontre(), params, saisies));
        return jouerSaisi('sort', (s, des) => R.lancerSort(s, params, des), champs);
      }
      case 'jet-mourant': return jouerSaisi('mourant', (s, des) => R.jetMourant(s, { id }, des), [
        { sel: `[data-mourant-d100="${id}"]`, id: `mourant-d100-${id}`, type: 'd100', libelle: `d100 CON mourant (${R.participant(rencontre(), id)?.nom ?? id})` }
      ]);
      case 'premiers-soins': return jouerSaisi('soins', s => R.premiersSoins(s, { id }), []);
      case 'recharger': return jouerSaisi('recharger', s => R.recharger(s, { id }), []);
      case 'recharger-chargeur': return jouerSaisi('recharger', s => R.recharger(s, { id, chargeur: true }), []);
      case 'attaquer': { const acteur = R.acteurCourant(rencontre());
        const mode = $('#melee-mode').value, contre = mode === 'contre';
        const params = paramsMelee(acteur);
        // Autant de cases que de d100 demandés par le moteur : l'attaque, puis la défense si le mode en jette une.
        const possibles = [{ sel: '#melee-attaque-d100', id: 'melee-attaque-d100', type: 'd100', libelle: 'd100 attaque' },
          { sel: '#melee-defense-d100', id: 'melee-defense-d100', type: 'd100', libelle: mode === 'esquiver' ? 'd100 Esquive' : contre ? 'd100 Contre-manœuvre' : 'd100 Rendre les coups' }];
        const champs = possibles.slice(0, planAction(rencontre(), R.attaquerMelee, params).d100);
        return jouerSaisi('melee', (s, des) => R.attaquerMelee(s, params, des), champs); }
      case 'manoeuvrer': { const acteur = R.acteurCourant(rencontre());
        const { base, action: manoeuvre, mode, contre } = paramsManoeuvre(acteur);
        const possibles = [{ sel: '#man-attaque-d100', id: 'man-attaque-d100', type: 'd100', libelle: 'd100 manœuvre' },
          { sel: '#man-defense-d100', id: 'man-defense-d100', type: 'd100', libelle: mode === 'esquiver' ? 'd100 Esquive' : contre ? 'd100 Contre-manœuvre' : 'd100 Rendre les coups' }];
        return jouerSaisi('manoeuvre', (s, des) => manoeuvre(s, base, des), possibles.slice(0, planAction(rencontre(), manoeuvre, base).d100)); }
      case 'plonger': { const cibleId = $('#tir-cible').value;
        champsAVider.add('tir-plonge'); // la case suit l'état de la cible après le plongeon
        return jouerSaisi('plonger', (s, des) => R.plongerACouvert(s, { id: cibleId }, des), [{ sel: '#plonge-d100', id: 'plonge-d100', type: 'd100', libelle: 'd100 Esquive (plongeon)' }]); }
      case 'eteindre': return jouerSaisi('eteindre', s => R.eteindre(s, { id }), []);
      case 'lever-couvert': return jouerSaisi('couvert', s => R.leverCouvert(s, { id }), []);
      case 'retirer-desavantage': return jouerSaisi('desavantage', s => R.retirerDesavantage(s, { id }), []);
      case 'lacher': return jouerSaisi('lacher', s => R.lacher(s, { id, cibleId: b.dataset.cible }), []);
      case 'ramasser': { const rang = Number(b.dataset.rang);
        return jouerSaisi('ramasser', s => R.ramasserArme(s, { id: $(`#sol-qui-${rang}`).value, rang }), []); }
      case 'tirer': { const acteur = R.acteurCourant(rencontre());
        const params = paramsTir(acteur);
        champsAVider.add('tir-foulee'); // la balle chargée et tirée dans la foulée ne vaut que pour ce tir
        // Le tir, puis le jet de fonte de l'arme à foudre quand le moteur le demande.
        const possibles = [{ sel: '#tir-d100', id: 'tir-d100', type: 'd100', libelle: 'd100 tir' },
          { sel: '#tir-fonte-d100', id: 'tir-fonte-d100', type: 'd100', libelle: 'd100 fonte' }];
        return jouerSaisi('tir', (s, des) => R.tirer(s, params, des), possibles.slice(0, planAction(rencontre(), R.tirer, params).d100)); }
      case 'annoncer-tirs': { const acteur = R.acteurCourant(rencontre());
        const mode = $('#tir-mode').value, brut = $('#tir-balles').value;
        // Rafale : le moteur prend la taille de la rafale de l'arme (moins s'il n'en reste pas assez).
        const balles = mode === 'rafale' || brut === '' ? null : Number(brut);
        return jouerSaisi('annonce-tirs', s => R.annoncerTirs(s, { tireurId: acteur.id, mode, balles }), []); }
      case 'arreter-tirs': return jouerSaisi('arreter-tirs', s => R.arreterTirs(s), []);
      case 'res-redoubler-btn': {
        const r = rencontre();
        if (!r?.enAttente) return;
        const lanceurId = r.enAttente.lanceurId;
        const champs = champsZoneDemandes($('#res-redoubler-des-zone'), 'res-redoubler', saisies => planRedoublerSort(r, { lanceurId }, saisies));
        return jouerSaisi('redoubler-sort', (s, des) => R.redoublerSort(s, { lanceurId }, des), champs);
      }
      case 'redoubler-sort-btn': {
        const r = rencontre(), acteur = r && R.acteurCourant(r);
        const cleSort = $('#redoubler-sort-cle')?.value;
        if (!acteur || !cleSort) return;
        const champs = champsZoneDemandes($('#redoubler-sort-des-zone'), 'redoubler-sort', saisies => planRedoublerSort(r, { lanceurId: acteur.id, cleSort }, saisies));
        return jouerSaisi('redoubler-sort', (s, des) => R.redoublerSort(s, { lanceurId: acteur.id, cleSort }, des), champs);
      }
      case 'egalite-pou-appliquer': {
        const r = rencontre();
        const issue = $('#egalite-pou-issue')?.value || 'a';
        const champs = champsZoneDemandes($('#egalite-pou-des-zone'), 'egalite-pou', saisies => planActionMagie(r, (s, d) => R.trancherEgalite(s, { issue }, d), saisies));
        return jouerSaisi('egalite', (s, des) => R.trancherEgalite(s, { issue }, des), champs);
      }
      case 'resoudre': {
        const plan = planRes ?? planResolution(rencontre());
        if (plan?.sort) {
          const champs = champsZoneDemandes($('#res-sort-des-zone'), 'res-sort', saisies => evaluerResolutionSort(plan, saisies));
          return jouerSaisi('resolution', (s, des) => R.resoudreEnAttente(s, des), champs);
        }
        const champsBase = plan.touche ? plan.champsDegats.filter(c => c.cle !== 'etourdissement') : [];
        const champs = champsBase.map(c => ({ sel: `#res-degats-${c.cle}`, id: `res-degats-${c.cle}`, type: 'lancer', des: c.expression, libelle: c.libelle }));
        if (plan.touche) {
          const lu = lireChamps(champs);
          if (!lu.ok) return bloquerSaisie(lu.el, lu.message);
          const valeurs = {};
          champsBase.forEach((c, i) => { valeurs[c.cle] = lu.lancers[i]; });
          if (plan.zone) {
            const enChamp = c => ({ sel: `#${c.id}`, id: c.id, type: c.type, ...(c.type === 'lancer' ? { des: c.des } : {}), libelle: `${c.titre} (${c.precision})` });
            // Les DEX d'abord : une DEX réussie retire le 1D6 de sa cible.
            const jetsDex = evaluerZone(plan, valeurs).jets.filter(j => j.type === 'dex');
            const luDex = lireChamps(jetsDex.map(j => enChamp(caseDeZone(j))));
            if (!luDex.ok) return bloquerSaisie(luDex.el, luDex.message);
            jetsDex.forEach((j, i) => { valeurs[`dex-${j.id}`] = luDex.d100[i]; });
            champs.push(...evaluerZone(plan, valeurs).jets.map(j => enChamp(caseDeZone(j))));
          } else {
            const ev0 = evaluerJetConBlessure(plan, valeurs);
            const d100 = {};
            if (ev0.jetDex) {
              const champDex = { sel: '#res-dex-d100', id: 'res-dex-d100', type: 'd100', libelle: `d100 DEX extrême de ${plan.victime.nom} (éviter le spray)` };
              const luDex = lireChamps([champDex]);
              if (!luDex.ok) return bloquerSaisie(luDex.el, luDex.message);
              valeurs.dex = luDex.d100[0];
              d100.dex = champDex;
            }
            const ev = ev0.jetDex ? evaluerJetConBlessure(plan, valeurs) : ev0;
            if (ev.etourdissement) {
              const et = plan.champsDegats.find(c => c.cle === 'etourdissement');
              champs.push({ sel: '#res-degats-etourdissement', id: 'res-degats-etourdissement', type: 'lancer', des: et.expression, libelle: et.libelle });
            }
            if (ev.jetCON) d100.con = { sel: '#res-con-d100', id: 'res-con-d100', type: 'd100', libelle: 'd100 CON (blessure grave)' };
            if (ev.jetChance) d100.chance = { sel: '#res-chance-d100', id: 'res-chance-d100', type: 'd100', libelle: 'd100 Chance (ne pas prendre feu)' };
            champs.push(...(ev.ordreD100 ?? Object.keys(d100)).map(q => d100[q]).filter(Boolean)); // dans l'ordre où le moteur les demande
          }
        }
        return jouerSaisi('resolution', (s, des) => R.resoudreEnAttente(s, des), champs);
      }
      case 'abandonner': return jouerSaisi('abandon', s => R.annulerEnAttente(s), []);
      case 'viser': {
        const acteurId = R.acteurCourant(rencontre())?.id;
        const champs = champsZoneDemandes($('#viser-des-zone'), 'viser', saisies => planActionMagie(rencontre(), (s, d) => R.viser(s, { id: acteurId }, d), saisies));
        return jouerSaisi('viser', (s, des) => R.viser(s, { id: acteurId }, des), champs);
      }
      case 'reparer': {
        const params = { id: R.acteurCourant(rencontre())?.id, ...($('#reparer-competence') ? { competence: $('#reparer-competence').value } : {}) };
        const plan = planAction(rencontre(), R.reparer, params);
        const champs = [...plan.lancers.map(des => ({ sel: '#reparer-rounds', id: 'reparer-rounds', type: 'lancer', des, libelle: 'Rounds de travail (1D6)' })),
          ...Array.from({ length: plan.d100 }, () => ({ sel: '#reparer-d100', id: 'reparer-d100', type: 'd100', libelle: 'd100 réparation' }))];
        return jouerSaisi('reparer', (s, des) => R.reparer(s, params, des), champs);
      }
      case 'reveler': {
        const r = rencontre();
        const quiMonstre = quiReveler(r);
        const monstre = R.participant(r, quiMonstre);
        const champs = [];
        if (monstre?.coutSan) {
          for (const p of r.participants.filter(p => p.kind === 'PJ' && p.etat === 'actif' && !p.aVu[monstre.id])) {
            const res = champsJetSan(p, monstre.coutSan, {
              san: `[data-reveler-san="${p.id}"]`, idSan: `reveler-san-${p.id}`,
              perte: `[data-reveler-perte="${p.id}"]`, idPerte: `reveler-perte-${p.id}`,
              int: `[data-reveler-int="${p.id}"]`, idInt: `reveler-int-${p.id}`
            });
            if (!res.ok) return bloquerSaisie(res.el, res.message);
            champs.push(...res.champs);
          }
        }
        return jouerSaisi('san', (s, des) => R.revelerCreature(s, { id: quiMonstre }, des), champs);
      }
      case 'jet-san': {
        const r = rencontre();
        const pj = R.participant(r, $('#san-qui').value);
        const champs = [];
        if (pj) {
          const res = champsJetSan(pj, $('#san-cout').value.trim(), { san: '#san-d100', idSan: 'san-d100', perte: '#san-perte', idPerte: 'san-perte', int: '#san-int-d100', idInt: 'san-int-d100' });
          if (!res.ok) return bloquerSaisie(res.el, res.message);
          champs.push(...res.champs);
        }
        return jouerSaisi('san', (s, des) => R.jetSan(s, { id: $('#san-qui').value, cout: $('#san-cout').value.trim() }, des), champs);
      }
      case 'montrer': {
        const [auteurId, nom] = JSON.parse($('#montrer-quoi').value), choix = $('#montrer-cible');
        const cibleId = choix.value || null;
        if (cibleRequise(nom) && (!cibleId || cibleId === auteurId)) return bloquerSaisie(choix, `« ${nom} » : choisissez une autre personne ou créature comme cible.`);
        if (socle.carte?.status?.() !== 'connected') return message('La carte n’est pas connectée : l’effet n’a pas été joué.', 'erreur');
        const joue = jouerSaisi('montrer', s => R.montrerSurLaCarte(s, { id: auteurId, nom, cibleId }), []);
        if (joue.change) message(`« ${nom} » joué sur la carte.`);
        return joue;
      }
      case 'marquer': { const marque = $('#marque-quoi').value;
        return jouerSaisi('marque', s => R.basculerMarque(s, { id: $('#marque-qui').value, marque, libelle: MARQUES_CTHULHU[marque] }), []); }
      case 'renvoyer': {
        const qui = $('#renvoyer-qui').value;
        const champs = champsZoneDemandes($('#renvoyer-des-zone'), 'renvoyer', saisies => planActionMagie(rencontre(), (s, d) => R.renvoyerCreature(s, { id: qui }, d), saisies));
        return jouerSaisi('renvoi', (s, des) => R.renvoyerCreature(s, { id: qui }, des), champs);
      }
      case 'libre-lancer': {
        const params = paramsLibre();
        return jouerSaisi('test', (s, des) => R.testLibre(s, params, des),
          [{ sel: '#libre-d100', id: 'libre-d100', type: 'd100', libelle: 'd100 test' }]);
      }
      case 'redoubler': return jouerSaisi('redoublement', (s, des) => R.redoublerDernierTest(s, des),
        [{ sel: '#redoubler-d100', id: 'redoubler-d100', type: 'd100', libelle: 'd100 redoublement' }]);
      case 'chance-libre':
        if (rencontre()?.dernierTest?.plongeon && $('#tir-cible')?.value === rencontre().dernierTest.id) champsAVider.add('tir-plonge');
        return jouerSaisi('chance', s => R.chanceSurDernierTest(s), []);
      case 'oppose-lancer': {
        const params = paramsOppose();
        const r = rencontre();
        const nomA = R.participant(r, params.aId)?.nom ?? 'A';
        const nomB = R.participant(r, params.bId)?.nom ?? 'B';
        const nb = planAction(r, R.testOppose, params).d100;
        const possibles = [
          { sel: '#oppose-a-d100', id: 'oppose-a-d100', type: 'd100', libelle: `d100 A (${nomA})` },
          { sel: '#oppose-b-d100', id: 'oppose-b-d100', type: 'd100', libelle: `d100 B (${nomB})` }
        ];
        return jouerSaisi('oppose', (s, d) => R.testOppose(s, params, d), possibles.slice(0, nb));
      }
      default:
    }
  });

  /** Suites d'un changement de cible dans une action. */
  function suivreReglage(el) {
    if (el.id === 'melee-cible') { majModesDefense('melee'); majMeleeDefense('melee'); majContre(); majNatures('melee'); }
    else if (el.id === 'man-cible') { majModesDefense('man'); majMeleeDefense('man'); majContre(); }
    else if (el.id === 'tir-cible') { majNatures('tir'); majTirCible(); majTirPlonge(); majTirPlonger(); majTirMetres(); }
    else if (el.id === 'sort-cible') {
      if ($('#sort-tranches-tai') && $('#sort-id')?.value === 'fusion-chair') {
        const cible = R.participant(rencontre(), el.value);
        if (cible) $('#sort-tranches-tai').value = String(Math.max(1, Math.floor((cible.carac?.TAI ?? 15) / 15)));
      }
      majSortDes();
    }
  }

  document.addEventListener('change', ev => {
    const el = ev.target;
    const idCompo = el.dataset?.compo ?? el.dataset?.enquetePj;
    if (idCompo) {
      const courant = ui.compo[idCompo] ?? { n: 0, cachee: trouverProfil(seance.etat.reserve, idCompo)?.cachee === true };
      ui.compo[idCompo] = { ...courant, n: el.type === 'checkbox' ? Number(el.checked) : Math.max(0, Math.min(9, Number(el.value) || 0)) };
      majChoisis();
      majBoutonsEnquete();
    } else if (el.dataset?.cachee) {
      const courant = ui.compo[el.dataset.cachee] ?? { n: 0 };
      ui.compo[el.dataset.cachee] = { ...courant, cachee: el.checked };
      majChoisis();
    } else if (el.id === 'melee-mode' || el.id === 'man-mode') { majMeleeDefense(el.id === 'man-mode' ? 'man' : 'melee'); majContre(); }
    else if (['melee-cible', 'man-cible', 'tir-cible'].includes(el.id)) { suivreReglage(el); choisirCible(el.value, { sauf: el.id }); }
    else if (el.id === 'tir-mode') majTirMode(true);
    else if (el.id === 'sort-id') { majSortZone(); choisirCible(vue.cible, { rendu: true }); }
    else if (el.id === 'sort-libre-opposition') { const m = $('#sort-libre-mods'); if (m) m.hidden = !el.checked; majSortDes(); }
    else if (el.id === 'sort-cible') { suivreReglage(el); if ('suitCible' in el.dataset) choisirCible(el.value, { sauf: el.id }); }
    else if (el.closest?.('#action-sort')) majSortDes();
    else if (el.id === 'res-sort-armure') jouerSaisi('choix', s => R.choisirEnAttente(s, { armureCompte: el.checked }), []);
    else if (el.id === 'res-sort-table') jouerSaisi('choix', s => R.choisirEnAttente(s, { table: Number(el.value) }), []);
    else if (el.id === 'res-sort-ligne') jouerSaisi('choix', s => R.choisirEnAttente(s, { ligne: el.value === '' ? null : Number(el.value) }), []);
    else if (el.id === 'redoubler-sort-cle') majRedoublerDiffereDes();
    else if (el.id === 'egalite-pou-issue') majEgalitePouDes();
    else if (el.dataset?.signeCible !== undefined || el.dataset?.signeZone !== undefined) {
      const cle = el.dataset.signeCible ?? el.dataset.signeZone;
      const sep = cle.lastIndexOf(':');
      const effetId = cle.slice(0, sep);
      if (el.dataset.signeZone !== undefined && !document.querySelector(`[data-signe-cible="${CSS.escape(cle)}"]`)?.checked) return;
      const ciblesZone = [...document.querySelectorAll(`[data-signe-cible^="${CSS.escape(effetId)}:"]`)].filter(c => c.checked).map(c => {
        const cid = c.dataset.signeCible.slice(effetId.length + 1);
        const zone = document.querySelector(`[data-signe-zone="${CSS.escape(c.dataset.signeCible)}"]`)?.value || 'proche';
        return { id: cid, zone };
      });
      jouerSaisi('configurer-sort', s => R.configurerEffetSort(s, { effetId, ciblesZone }), []);
    }
    else if (el.id === 'renvoyer-qui') majRenvoyerDes();
    else if (el.id === 'tir-allie') jouerSaisi('choix', s => R.choisirEnAttente(s, { allieTouche: el.value || null }), []);
    else if (el.id === 'tir-choix-panne') jouerSaisi('choix', s => R.choisirEnAttente(s, { choixPanne: el.value || null }), []);
    else if (el.id === 'res-duree-etourd') jouerSaisi('choix', s => R.choisirEnAttente(s, { dureeEtourd: Number.isInteger(Number(el.value)) && Number(el.value) >= 1 ? Number(el.value) : null }), []);
    else if (el.id === 'res-sans-effet') jouerSaisi('choix', s => R.choisirEnAttente(s, { sansEffet: el.checked }), []);
    else if (el.id === 'zone-extreme') jouerSaisi('choix', s => R.choisirEnAttente(s, { zoneExtreme: el.checked }), []);
    else if (el.dataset?.zoneCible !== undefined || el.dataset?.zoneTranche !== undefined || el.dataset?.zoneDistance !== undefined) {
      const idMod = el.dataset.zoneTranche ?? el.dataset.zoneDistance;
      if (idMod !== undefined && !document.querySelector(`[data-zone-cible="${CSS.escape(idMod)}"]`)?.checked) return;
      const zone = [...document.querySelectorAll('[data-zone-cible]')].filter(c => c.checked).map(c => {
        const id = c.dataset.zoneCible, d = document.querySelector(`[data-zone-distance="${CSS.escape(id)}"]`)?.value ?? '';
        return d !== '' ? { id, distance: Number(d) } : { id, tranche: Number(document.querySelector(`[data-zone-tranche="${CSS.escape(id)}"]`)?.value) || 0 };
      });
      jouerSaisi('choix', s => R.choisirEnAttente(s, { zone }), []);
    }
    else if (el.id === 'tir-mecanisme') jouerSaisi('choix', s => R.choisirEnAttente(s, { choixMecanisme: el.value || null }), []);
    else if (el.id === 'reveler-qui') majRevelerZone();
    else if (el.id === 'san-qui' || el.id === 'san-cout') majSanSuite();
    else if (['libre-qui', 'oppose-a', 'oppose-b'].includes(el.id)) {
      majCompetences('#libre-qui', '#libre-competence'); majCompetences('#oppose-a', '#oppose-a-comp'); majCompetences('#oppose-b', '#oppose-b-comp');
      majOpposeDes();
    } else if (el.id === 'oppose-a-comp' || el.id === 'oppose-b-comp') majOpposeDes();
    else if (el.id === 'fichier-import') importerFichier(el);
  });
  document.addEventListener('input', ev => {
    const el = ev.target;
    if (el.dataset?.filtreTexte) return filtrer(el.dataset.filtreTexte, { texte: el.value });
    if (el.id && el.dataset?.champDes === 'd100') {
      const lance = lances.get(el.id);
      if (lance?.justeLance) lance.justeLance = false;
      else {
        lances.delete(el.id);
        const zone = document.querySelector(`.des-nets[data-pour="${el.id}"]`);
        if (zone) { delete zone.dataset.detail; rendreDesNets(zone); }
      }
    }
    if (el.closest?.('#form-profil')) return majDerives();
    if (el.id?.startsWith('res-dex-d100') || (el.id?.startsWith('res-degats-') && el.id !== 'res-degats-etourdissement')) return majResCon();
    if (el.id === 'san-d100' || el.id === 'san-perte') return majSanSuite();
    if (el.id === 'tir-charges') return majTirFonte();
    if (el.closest?.('#action-sort') && el.id !== 'sort-id') return majSortDes();
    if (el.closest?.('#res-sort-des-zone')) return majResSortDes();
    if (el.closest?.('#res-redoubler-des-zone')) return majResRedoublerDes();
    if (el.closest?.('#redoubler-sort-des-zone')) return majRedoublerDiffereDes();
    if (el.closest?.('#egalite-pou-des-zone')) return majEgalitePouDes();
    if (el.closest?.('#fin-tour-des-zone')) return majFinTourDes();
    if (el.closest?.('#viser-des-zone')) return majViserDes();
    if (el.closest?.('#commencer-des-zone')) return majCommencerDes();
    if (el.closest?.('#renvoyer-des-zone')) return majRenvoyerDes();
    if (el.dataset?.revelerSan || el.dataset?.revelerPerte) return majRevelerSuite(el.dataset.revelerSan ?? el.dataset.revelerPerte);
  });
  // Après les réglages ci-dessus : les armes visées et les dés nets suivent ce que l'action ou les outils viennent de changer.
  const apresReglageAction = ev => {
    if (!ev.target.closest?.('#panneau-jouer')) return;
    if (ev.target.closest?.('#action')) majArmesVisees();
    majDesNets();
  };
  document.addEventListener('change', apresReglageAction);
  document.addEventListener('input', apresReglageAction);
  document.addEventListener('submit', ev => {
    ev.preventDefault();
    if (ev.target.id === 'form-profil') enregistrerProfil(ev.target);
    else if (ev.target.id === 'form-arme') enregistrerArme(ev.target);
  });

  socle.demarrer(compte);
  return socle;
}

// Porte de connexion (10/12/2026) : l'interface ne se lance qu'une fois le compte Google connecté.
let socle;
if (typeof document !== 'undefined' && document.getElementById('cthulhu-app')) {
  exigerConnexion(undefined, () => socle?.sortie?.fermer()).then(compte => { socle = lancerInterface(compte); });
}
