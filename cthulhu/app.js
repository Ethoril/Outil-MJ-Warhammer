/**
 * Page de L'Appel de Cthulhu 7e (lot C3 du chantier multi-jeux).
 *
 * Ce fichier porte l'interface, lancée seulement dans un navigateur : l'assemblage de l'écran Jouer, ses événements et le démarrage.
 * Préparer : `ui-preparer.js` ; attaques : `ui-attaques.js` ; magie : `ui-magie.js` ; dés saisis : `js/ui/zone-des.js` ; journal : `js/ui/journal.js`.
 * La séance (`creerSeance` : état, historique, sauvegarde, fichiers) vit dans `seance.js`, sans DOM ; son API est
 * réexportée ici pour les imports existants.
 *
 * Imports : uniquement `cthulhu/` et les modules communs du chapeau (liste gardée par
 * tests/unit/chapeau/modules-communs.test.mjs). Rien de Warhammer. Le nom de la base et le préfixe des clés viennent du
 * registre `js/core/jeux.js` : aucune base ni clé `wfrp` n'est lue, écrite ni supprimée.
 */
import { participantCamp } from '../js/core/participant-camp.js';
import { creerSocleJeu, esc } from '../js/ui/socle-jeu.js';
import {
  jaugeHtml, montrerFiche, montrerBloc, grilleHtml, friseHtml, cartouchesHtml, decisionsHtml, barreActionsHtml
} from '../js/ui/socle-ecran.js';
import { blocParDefaut, portraitsDe, ficheCibleHtml, cartesActions } from './ecran-jouer.js';
import { filtresVides } from './ecran-preparer.js';
import { creerLiaisonCarte } from './projection-carte.js';
import { LIBELLE_DIFFICULTE, horsCarrure } from './regles.js';
import {
  tirerCase, tirerD100, fournisseurStrict, planJetSan, evaluerZone, evaluerJetConBlessure, validerEntier, planAction,
  planPassageTour, planActionMagie, planDebutRound, planResolution, planLancerSort, planRedoublerSort, evaluerResolutionSort
} from './saisie-des.js';
import { CARACS } from './profils.js';
import { MARQUES_CTHULHU, montrablesDe, cibleRequise } from './effets-carte.js';
import { exigerConnexion } from '../js/core/connexion-requise.js';
import { creerSeance } from './seance.js';
import { $, ETAT, options, rendreTest, pluriel, nombre } from './ui-commun.js';
import { creerZoneDes, zoneDesNets } from '../js/ui/zone-des.js';
import { journalHtml, defilerJournal } from '../js/ui/journal.js';
import { creerPreparer } from './ui-preparer.js';
import { creerMagie } from './ui-magie.js';
import { creerAttaques } from './ui-attaques.js';
import * as R from './rencontre.js';

export * from './seance.js';
export { composerSelection, supprimerProfilDeSeance } from './ecran-preparer.js';

export const estEnquete = r => r?.round === 0 && r.participants.some(p => p.kind === 'PJ');

// ---------------------------------------------------------------------------
// Interface (navigateur seulement)
// ---------------------------------------------------------------------------

/** Champs de l'action remis à zéro à chaque changement de tour (« Fin du tour », « Viser »…). */
const CHAMPS_TOUR = Object.freeze([
  'melee-attaque-d100', 'melee-defense-d100', 'melee-bonus', 'melee-malus',
  'man-attaque-d100', 'man-defense-d100', 'man-bonus', 'man-malus', 'man-bonus-cible', 'man-malus-cible',
  'tir-d100', 'tir-fonte-d100', 'plonge-d100', 'tir-bonus', 'tir-malus', 'tir-plonge', 'tir-foulee', 'tir-deplace',
  'tir-mode', 'tir-balles', 'tir-salve', 'tir-metres',
  'reparer-rounds', 'reparer-d100'
]);

function lancerInterface(compte) {
  const ui = { onglet: 'preparer', edition: null, compo: {}, versions: false, filtres: filtresVides() };
  let seance = null;

  const { lances, tirerCaseDeLaPage, majZoneDemandes, champsZoneDemandes, saisirD100, poserDesNets } = creerZoneDes({
    tirerCase, tirerD100, ajouterBoutonsLancer: zone => socle.ajouterBoutonsLancer(zone)
  });

  // Socle commun (js/ui/socle-jeu.js) : messages, dés saisis, actions, carte et auras, rendu commun, fichiers, démarrage.
  const socle = creerSocleJeu({
    jeu: 'cthulhu', ui, creerSeance, creerLiaisonCarte, tirerCase: tirerCaseDeLaPage, fournisseurStrict,
    apresCreerSeance: s => { seance = s; },
    texteRound: r => !r ? 'Aucune rencontre' : estEnquete(r) ? 'Scène d’enquête' : r.round ? `Round ${r.round}` : 'Avant le combat',
    rendrePanneaux: () => {
      // Avant les panneaux : sans la hauteur fixe, une liste ne peut pas reprendre sa place.
      document.body.classList.toggle('ecran-fixe', ui.onglet === 'preparer' || Boolean(rencontre()));
      preparer.rendrePreparer(); rendreJouer(); preparer.majBoutonsEnquete();
    },
    remettreAZero: () => { ui.edition = null; ui.compo = {}; acteurDuRendu = null; lances.clear(); },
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

  const preparer = creerPreparer({ ui, lireEtat: () => seance.etat, rencontre, message, agir, rendre, confirmer, bloquerSaisie });
  const {
    paramsSort, majSortDes, majSortZone, rendreResolutionSort, majResSortDes, majResRedoublerDes, rendreRedoublerSortDiffere,
    majRedoublerDiffereDes, majEgalitePouDes, rendreLancerSort, badgesEffetsSorts, rendreMagieEnCours
  } = creerMagie({ rencontre, rendreChamps, majZoneDemandes, lirePlanRes: () => planRes });
  const {
    defenseZoneHtml, majMeleeDefense, majContre, optionsModes, majModesDefense, majTirPlonger, champsBut, majNatures, majTirCible,
    majTirPlonge, majTirFonte, viserHtml, visable, rendreTir, majTirMode, majTirMetres, majSalve, majApercuSerie, rendreEngins,
    rendreReparation, paramsMelee, paramsManoeuvre, paramsTir, majArmesVisees
  } = creerAttaques({ rencontre, ajouterBoutonsLancer });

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
      if (e.type === 'sort' || e.type === 'sort-redoublement-rate') return rendreResolutionSort(r, e, planRes = planResolution(r));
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
      <p class="barre">${preparer.boutonEnquete}</p>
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
  const vue = { cible: null, fiche: null, contexte: null, bloc: null, memoire: new Map(), ciblesDesTours: new Map() };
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

  /** Sort ouvert avec sa propre cible (Immunisation, sort libre) : c'est elle qui est montrée, pas celle des autres actions. */
  function afficherCible() {
    const panneau = $('#panneau-jouer');
    const duSort = $('#sort-cible');
    const montree = vue.bloc === 'sort' && duSort && !('suitCible' in duSort.dataset) ? duSort.value : vue.cible;
    for (const b of panneau.querySelectorAll('[data-choisir-cible]')) b.setAttribute('aria-pressed', String(b.dataset.choisirCible === montree));
    for (const f of panneau.querySelectorAll('[data-fiche-cible]')) f.hidden = f.dataset.ficheCible !== montree;
  }

  /**
   * Changement de tour : note la cible du tour quitté. Un tour déjà noté est un retour par « ↶ » : sa cible est rendue, et les tours
   * suivants sont oubliés, pour repartir de leur cible par défaut quand ils seront rejoués.
   */
  function cibleDuTourRetrouve(quitte, tour) {
    const notees = vue.ciblesDesTours;
    if (!quitte || !tour) { notees.clear(); return null; }
    if (!notees.has(tour)) { notees.set(quitte, vue.cible); return null; }
    const cible = notees.get(tour);
    const cles = [...notees.keys()];
    for (const cle of cles.slice(cles.indexOf(tour))) notees.delete(cle);
    return cible;
  }

  /** Après un rendu : cible, fiche et bloc du contexte (résolution, tour d'un personnage, scène d'enquête). */
  function placerVue(r, nouveauTour, retrouvee) {
    const panneau = $('#panneau-jouer');
    const acteur = R.acteurCourant(r);
    const possibles = r.participants.filter(p => R.enJeu(p) && p.id !== acteur?.id).map(p => p.id);
    const rendue = possibles.includes(retrouvee) ? retrouvee : null;
    if (rendue) vue.cible = rendue;
    if (acteur && !r.enAttente) {
      const tenant = nouveauTour ? R.tenantsDe(r, acteur.id)[0] : null;
      const memeCamp = p => (p?.camp === 'pj') === (acteur.camp === 'pj');
      // Jamais relu dans les listes : elles viennent de reprendre la cible du tour précédent, peut-être un allié de celui qui joue.
      const adversaire = possibles.find(id => !memeCamp(R.participant(r, id)));
      const garde = possibles.includes(vue.cible) && !(nouveauTour && memeCamp(R.participant(r, vue.cible)));
      choisirCible(rendue ?? tenant ?? (garde ? vue.cible : adversaire ?? possibles[0] ?? null), { rendu: true });
    }
    if (nouveauTour || !R.participant(r, vue.fiche)) vue.fiche = null;
    montrerFiche(panneau, vue.fiche ?? acteur?.id ?? (r.participants.find(p => p.kind === 'PJ') ?? r.participants[0])?.id);
    const presents = new Set([...panneau.querySelectorAll('[data-choisir-bloc]')].map(b => b.dataset.choisirBloc));
    const contexte = presents.has('resolution') ? `resolution:${r.enAttente?.type ?? 'phase'}` : acteur && r.round ? `tour:${acteur.id}` : 'scene';
    if (contexte !== vue.contexte) vue.bloc = contexte.startsWith('resolution') ? 'resolution' : vue.memoire.get(contexte) ?? null;
    vue.contexte = contexte;
    if (!presents.has(vue.bloc)) vue.bloc = blocParDefaut(r, acteur, presents);
    montrerBloc(panneau, vue.bloc);
    afficherCible();
  }

  function rendreJouer() {
    const panneau = $('#panneau-jouer');
    const r = rencontre();
    panneau.classList.toggle('ecran-jeu', Boolean(r));
    if (!r) {
      rendreBarreTour(null, null, 0, false);
      vue.memoire.clear(); vue.ciblesDesTours.clear(); vue.cible = vue.fiche = vue.contexte = vue.bloc = null;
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
    const retrouvee = nouveauTour ? cibleDuTourRetrouve(acteurDuRendu, cleActeur) : null;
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
        <div data-bloc="journal"><h2>Journal</h2>${journalHtml(r.journal)}</div></div>`,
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
    placerVue(r, nouveauTour, retrouvee);
    majDesNets();
    // Un bouton « Lancer » à côté de chaque case de dé affichée (les zones dynamiques viennent d'être réécrites).
    ajouterBoutonsLancer(panneau);
    defilerJournal();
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

  const bornes = v => ({ bonus: Math.max(0, v), malus: Math.max(0, -v) });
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
    const plan = (action, params) => { try { return planAction(r, action, params).nets; } catch { return null; } };
    if (acteur && !r.enAttente) {
      if ($('#melee-attaque-d100')) poserDesNets(['melee-attaque-d100', 'melee-defense-d100'], plan(R.attaquerMelee, paramsMelee(acteur)));
      if ($('#man-attaque-d100')) { const m = paramsManoeuvre(acteur); poserDesNets(['man-attaque-d100', 'man-defense-d100'], plan(m.action, m.base)); }
      if ($('#tir-d100')) {
        majSalve(acteur);
        poserDesNets(['tir-d100', 'tir-fonte-d100'], plan(R.tirer, paramsTir(acteur)));
        majApercuSerie(r, paramsTir(acteur));
        if ($('#plonge-d100')) poserDesNets(['plonge-d100'], plan(R.plongerACouvert, { id: $('#tir-cible').value }));
      }
    }
    if ($('#libre-d100')) poserDesNets(['libre-d100'], plan(R.testLibre, paramsLibre()));
    if ($('#redoubler-d100')) poserDesNets(['redoubler-d100'], plan((s, _, d) => R.redoublerDernierTest(s, d), {}));
    if ($('#oppose-a-d100')) poserDesNets(['oppose-a-d100', 'oppose-b-d100'], plan(R.testOppose, paramsOppose()));
    if ($('#egalite-a-d100')) poserDesNets(['egalite-a-d100', 'egalite-b-d100'], plan(R.trancherEgalite, { issue: 'relance' }));
  }

  document.addEventListener('click', ev => {
    const b = ev.target.closest('button');
    if (!b || b.disabled) return;
    if (cliquer(b)) return; // onglets, Annuler, Rétablir, fichiers, fermeture du formulaire (socle)
    if (preparer.clic(b)) return;
    if (b.dataset.choisirBloc) {
      vue.bloc = b.dataset.choisirBloc;
      vue.memoire.set(vue.contexte, vue.bloc);
      montrerBloc($('#panneau-jouer'), vue.bloc);
      afficherCible();
      if (vue.bloc === 'journal') defilerJournal();
      return;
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
    if (preparer.changement(el)) return;
    if (el.id === 'melee-mode' || el.id === 'man-mode') { majMeleeDefense(el.id === 'man-mode' ? 'man' : 'melee'); majContre(); }
    else if (['melee-cible', 'man-cible', 'tir-cible'].includes(el.id)) { suivreReglage(el); choisirCible(el.value, { sauf: el.id }); }
    else if (el.id === 'tir-mode') majTirMode(true);
    else if (el.id === 'sort-id') { majSortZone(); choisirCible(vue.cible, { rendu: true }); }
    else if (el.id === 'sort-libre-opposition') { const m = $('#sort-libre-mods'); if (m) m.hidden = !el.checked; majSortDes(); }
    else if (el.id === 'sort-cible') { suivreReglage(el); if ('suitCible' in el.dataset) choisirCible(el.value, { sauf: el.id }); else afficherCible(); }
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
    if (preparer.saisie(el)) return;
    if (el.id && el.dataset?.champDes === 'd100') saisirD100(el);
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
    preparer.envoi(ev.target);
  });

  socle.demarrer(compte);
  return socle;
}

// Porte de connexion (10/12/2026) : l'interface ne se lance qu'une fois le compte Google connecté.
let socle;
if (typeof document !== 'undefined' && document.getElementById('cthulhu-app')) {
  exigerConnexion(undefined, () => socle?.sortie?.fermer()).then(compte => { socle = lancerInterface(compte); });
}
