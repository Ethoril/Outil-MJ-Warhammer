/**
 * Imperium Maledictum : sous-vue « Psychique » (lot I30a) — rendu PUR en chaîne HTML, sans DOM,
 * à brancher en I32 dans imperium/app.js (qui fournira les aides de dés : ajouterBoutonsLancer,
 * champHtml, sondeZone, requeteDeZone, jouerSaisi — fermetures internes d'app.js, non importables).
 *
 * Contrat POINT-8 :
 * - fonctions `rendre…(etat, ui)` -> chaîne HTML, comme app.js ;
 * - zones vides `<span class="saisie-des" id="des-…" data-zone-des="<type>" data-…>` que app.js
 *   remplira par `sondeAction` (cases `input[data-champ-des]` vides + bouton « Lancer ») ;
 * - table exportée `REQUETES_ZONES = { <type>: (dataset, rencontre) => ({ action, params }) }` :
 *   app.js fusionne cette table dans sa `requeteDeZone` ; `dataset` reprend les attributs `data-…`
 *   de la zone (I32 les resynchronise depuis les champs du formulaire à chaque changement).
 *
 * Comportement repris de l'interface Warhammer (js/ui/resolution-panel/magic.js, v5-magic-controls.js,
 * dice-buttons.js) sans les importer : sélecteur des 91 pouvoirs, case « Pousser », abjurations
 * adverses (Courte portée, Core p. 163), pouvoirs soutenus avec « Cesser le soutien », bouton
 * « Purgation », jauge Charge Warp / Seuil Warp (alerte si dépassement), bloc `.relance-scroll`
 * « Relancer » / « Garder » (Rouleau consacré, IPG p. 95). Aucune règle n'est recodée ici : tout
 * calcul passe par le moteur (rencontre.js / psychique.js), sondé par `sondeAction`.
 *
 * Actions sans dé (boutons `data-action`, câblés par I32, hors REQUETES_ZONES) :
 * - `cesser-pouvoir-soutenu` -> `cesserPouvoirSoutenu(state, { id, pouvoirId })` (p. 162) ;
 * - `opposer-attaque-daemonhost` -> `opposerAttaqueDaemonhost(state, { attaque, abjurations })`
 *   (IGG p. 172 ; champs lus dans #dh-attaque / #dh-dr / #dh-jet + `abjurationsEnCours`).
 *
 * Imports : imperium/* et modules communs seulement. Interface en français. Pages : Core p. 161-166,
 * IPG p. 78-79 (Null), 91 (Psyk-out), 95 (Rouleau consacré), 108 (Psyber-Familier), IGG p. 82/172.
 * Yards = mètres. Champ facultatif absent = vide au point de lecture.
 */
import { DISCIPLINES, seuilWarpDe, plancherWarpSoutenu } from './psychique.js';
import { acteurCourant, enJeu } from './rencontre.js';
import { estPsykerOuCreatureWarp, aCapacite, DIFFICULTES } from './regles.js';
import { POUVOIRS_CATALOGUE } from './donnees/catalogue.js';

const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/** Pouvoir du catalogue par id : le formulaire passe l'objet entier au moteur (p. 161). */
export const trouverPouvoir = id => POUVOIRS_CATALOGUE.find(p => p.id === id) ?? null;

/** Psykers et créatures du Warp en jeu (p. 163 : tout psyker a un Seuil Warp). */
const psykersEnJeu = etat => (etat?.participants ?? []).filter(p => enJeu(p) && estPsykerOuCreatureWarp(p));

const LIBELLE_DISCIPLINE = Object.freeze({
  mineur: 'Pouvoirs mineurs', biomancie: 'Biomancie', divination: 'Divination',
  pyromancie: 'Pyromancie', telekinesis: 'Télékinésie', telepathie: 'Télépathie'
});

/** `n` libellés « manuel » (même convention que app.js `avantagesDe`). */
const repeter = (n, libelle = 'manuel') => Array.from({ length: Math.max(0, Number(n) || 0) }, () => libelle);

/** DR des abjurations adverses : sélection du dataset (« 3,-1 »), sinon toutes celles rangées (p. 163). */
function drAbjurations(dataset, rencontre) {
  const brut = String(dataset?.abjurations ?? '').trim();
  if (brut) return brut.split(',').map(s => Number(s.trim())).filter(Number.isFinite);
  return abjurationsDuRound(rencontre).map(a => Number(a?.dr ?? 0)).filter(Number.isFinite);
}

/** Abjurations rangées pour le round en cours seulement : une abjuration vise la tentative en cours (p. 163). */
function abjurationsDuRound(rencontre) {
  const round = rencontre?.round ?? null;
  return (rencontre?.abjurationsEnCours ?? []).filter(a => (a?.round ?? null) === round);
}

/** Participant (« p: ») ou zone (« z: ») visés par le pouvoir, pour les protections portées (IPG p. 92-93) ; vide = aucun. */
function cibleDuPouvoir(dataset) {
  const v = String(dataset?.cible ?? '');
  return v.startsWith('p:') ? { cibleId: v.slice(2) } : v.startsWith('z:') ? { zoneCibleId: v.slice(2) } : {};
}

/** Sources anti-psychiques cochées (IPG p. 78, 93, 95-96, 108) -> objet `antiPsy` transmis au moteur. */
const ANTIPSY = Object.freeze({
  'null-zone': ['nullWeaponDansZoneCible', true],       // p. 78 : arme Null dans la zone cible
  'null-courte': ['nullWeaponACourtePortee', true],     // p. 78 : arme Null à Courte portée
  'null-hood': ['nullHoodPortee', true],                // p. 96 : Capuche de Null
  'armure-gravee': ['wardedArmourPortee', true],        // p. 93 : Armure gravée
  'sceaux': ['sceauxHexagrammiquesActifs', true],       // p. 95 : Sceaux hexagrammiques
  'relais-cite': ['relaisWarp', 'cite-ruche'],           // p. 108 : relais Warp, cité-ruche
  'relais-continent': ['relaisWarp', 'continent'],       // p. 108 : relais Warp, continent
  'relais-au-dela': ['relaisWarp', 'au-dela'],           // p. 108 : relais Warp, au-delà
  'emprunte-sens': ['emprunteSens', true]               // p. 108 : Borrow Senses
});

function lireAntiPsy(dataset) {
  const brut = String(dataset?.antipsy ?? '').trim();
  if (!brut) return null;
  const antiPsy = {};
  for (const cle of brut.split(',')) {
    const def = ANTIPSY[cle.trim()];
    if (def) antiPsy[def[0]] = def[1];
  }
  return Object.keys(antiPsy).length ? antiPsy : null;
}

// ---------------------------------------------------------------------------
// REQUETES_ZONES : requête sondée par sondeAction pour chaque zone `data-zone-des` (contrat POINT-8)
// ---------------------------------------------------------------------------

export const REQUETES_ZONES = Object.freeze({
  // Manifester un pouvoir (p. 161-163) : dataset = data-id, data-pouvoir, data-pousser,
  // data-abjurations, data-cible, data-antipsy, data-bonusdr, data-avantages, data-desavantages
  'manifester': (dataset, rencontre) => ({
    action: 'manifesterPouvoir',
    params: {
      id: dataset?.id,
      pouvoir: trouverPouvoir(dataset?.pouvoir),
      pousser: dataset?.pousser === '1' || dataset?.pousser === 'true',
      abjurations: drAbjurations(dataset, rencontre), // DR rangés par abjurerSorcier (p. 163)
      antiPsy: lireAntiPsy(dataset),
      bonusDR: Number(dataset?.bonusdr ?? 0) || 0,
      avantages: repeter(dataset?.avantages),
      desavantages: repeter(dataset?.desavantages),
      ...cibleDuPouvoir(dataset)
    }
  }),
  // Purgation (p. 163-164) : data-id, data-horscombat, data-scroll, data-aide, data-subtle, data-relancesur
  'purgation': dataset => ({
    action: 'purgerWarp',
    params: {
      id: dataset?.id,
      horsCombat: dataset?.horscombat === '1' || dataset?.horscombat === 'true',
      consecratedScroll: dataset?.scroll === '1' || dataset?.scroll === 'true', // p. 95
      purgationAide: Number(dataset?.aide ?? 0) || 0, // p. 108
      subtlePsyker: dataset?.subtle === '1' || dataset?.subtle === 'true', // p. 67
      relanceScrollSur: dataset?.relancesur === 'perils' ? 'perils' : 'phenomenes' // p. 95
    }
  }),
  // Abjuration du sorcier hors du tour (p. 163) : data-id, data-abhor, data-boon, data-avantages, data-desavantages
  'abjuration': dataset => ({
    action: 'abjurerSorcier',
    params: {
      id: dataset?.id,
      abhorTheWitch: dataset?.abhor === '1' || dataset?.abhor === 'true', // p. 108
      condemnorsBoon: Number(dataset?.boon ?? 0) || 0, // p. 64
      ...(dataset?.difficulte ? { difficulte: dataset.difficulte } : {}), // trait du profil, p. 332
      avantages: repeter(dataset?.avantages),
      desavantages: repeter(dataset?.desavantages)
    }
  }),
  // Grenade Psyk-out dans une zone (IPG p. 91) : data-zoneid
  'psyk-out': dataset => ({ action: 'psykOutGrenade', params: { zoneId: dataset?.zoneid } }),
  // Bâton de Null sur un psyker (IPG p. 79) : data-cibleid, data-premiere
  'null-rod': dataset => ({
    action: 'nullRodSurPsyker',
    params: { cibleId: dataset?.cibleid, premiereFoisDuJour: dataset?.premiere === '1' || dataset?.premiere === 'true' }
  }),
  // Tampon Warp du Psyber-Familier (IPG p. 108) : data-maitreid, data-familierid
  'warp-buffer': dataset => ({ action: 'warpBuffer', params: { maitreId: dataset?.maitreid, familierId: dataset?.familierid } }),
  // Invocation de démon (IGG p. 82) : data-id, data-drajoute (vide = test de Discipline (Sang-froid))
  'invocation': dataset => ({
    action: 'resoudreInvocationDemon',
    params: { id: dataset?.id, drAjoute: String(dataset?.drajoute ?? '').trim() === '' ? null : Number(dataset?.drajoute) }
  }),
  // Rouleau consacré (IPG p. 95) : data-id, data-relancer (« true » = Relancer, « false » = Garder)
  'relance-scroll': dataset => ({
    action: 'relancerScroll',
    params: { id: dataset?.id, relancer: dataset?.relancer === 'true' || dataset?.relancer === '1' }
  })
});

// ---------------------------------------------------------------------------
// Rendu (chaînes HTML, comme app.js) — helpers internes
// ---------------------------------------------------------------------------

/** Les 91 pouvoirs du catalogue, groupés par discipline (Core p. 166-176, IPG p. 68-75). */
function optionsPouvoirs(selectionId) {
  return DISCIPLINES
    .map(d => [d, POUVOIRS_CATALOGUE.filter(p => p.discipline === d)])
    .filter(([, liste]) => liste.length)
    .map(([d, liste]) => '<optgroup label="' + esc(LIBELLE_DISCIPLINE[d] ?? d) + '">' +
      liste.map(p => '<option value="' + esc(p.id) + '"' + (p.id === selectionId ? ' selected' : '') + '>' +
        esc(p.nom) + ' (Indice Warp ' + (p.warpRating ?? 0) + ')</option>').join('') + '</optgroup>')
    .join('');
}

function optionsParticipants(etat, filtre, selection) {
  return (etat?.participants ?? []).filter(p => enJeu(p)).filter(filtre ?? (() => true))
    .map(p => '<option value="' + esc(p.id) + '"' + (p.id === selection ? ' selected' : '') + '>' + esc(p.nom) + '</option>').join('');
}

function optionsZones(etat) {
  return (etat?.zones ?? []).map(z => '<option value="' + esc(z.id) + '">' + esc(z.nom) + '</option>').join('');
}

const estPsyberFamilier = p => (p?.familier?.categorieFamilier === 'psyber-familier') || p?.categorieFamilier === 'psyber-familier' || p?.type === 'psyber';

/** Jauge Charge Warp / Seuil (p. 163), alerte si dépassement, pouvoirs soutenus (p. 162). */
function rendreJaugeWarp(p) {
  const charge = Number(p?.chargeWarp ?? 0) || 0;
  const seuil = seuilWarpDe(p);
  const soutenus = p?.pouvoirsSoutenus ?? p?.soutenus ?? [];
  const plancher = plancherWarpSoutenu(soutenus);
  let html = '<p class="jauge-warp">Charge Warp : <strong>' + charge + ' / Seuil ' + seuil + '</strong>';
  if (charge > seuil) html += ' <span class="alerte" role="alert">Dépassement du Seuil — Périls du Warp (p. 166)</span>';
  if (plancher > 0) html += ' <small>(plancher des pouvoirs soutenus : ' + plancher + ', p. 162)</small>';
  html += '</p>';
  if (soutenus.length) {
    html += '<ul class="pouvoirs-soutenus">';
    for (const s of soutenus) {
      html += '<li>' + esc(s.nom ?? s.id) + ' (Indice Warp ' + (s.warpRating ?? 0) + ') ' +
        '<button type="button" data-action="cesser-pouvoir-soutenu" data-pouvoir-id="' + esc(s.id) + '">Cesser le soutien</button></li>';
    }
    html += '<li><button type="button" data-action="cesser-pouvoir-soutenu" data-pouvoir-id="">Cesser tous les soutiens</button></li></ul>';
  }
  return html;
}

// ---------------------------------------------------------------------------
// Rendu du panneau psychique
// ---------------------------------------------------------------------------

/**
 * Panneau psychique de la rencontre : jauges Charge Warp / Seuil des psykers en jeu, pouvoirs
 * soutenus, formulaire « Manifester un pouvoir » (91 pouvoirs, case Pousser, abjurations adverses,
 * anti-psychique), « Purgation », puis les actions hors du tour (abjuration, Psyk-out, Null,
 * Tampon Warp, invocation, hôte de démon). `etat` = la rencontre ; `ui` = sélections mémorisées
 * (ex. `ui.pouvoir`). Retourne une chaîne HTML intégrable dans #action (app.js, I32).
 */
export function rendrePanneauPsychique(etat, ui = {}) {
  const acteur = acteurCourant(etat);
  const psykers = psykersEnJeu(etat);
  const estPsyker = acteur && estPsykerOuCreatureWarp(acteur);
  let html = '<fieldset class="action-psychique"><legend>Psychique (Core p. 161-166)</legend>';

  // Jauges Charge Warp / Seuil des psykers et créatures du Warp en jeu (p. 163)
  if (psykers.length) {
    html += '<div class="jauges-warp">';
    for (const p of psykers) html += '<div class="jauge-psyker"><strong>' + esc(p.nom) + '</strong> ' + rendreJaugeWarp(p) + '</div>';
    html += '</div>';
  } else {
    html += '<p class="avis">Aucun psyker en jeu (p. 163 : tout psyker a un Seuil Warp).</p>';
  }

  // --- Manifester un pouvoir (p. 161-163) ---
  if (estPsyker) {
    const abj = abjurationsDuRound(etat);
    const drs = abj.map(a => Number(a?.dr ?? 0)).join(',');
    const premier = ui.pouvoir ?? POUVOIRS_CATALOGUE[0]?.id ?? '';
    html += '<fieldset class="action-manifester"><legend>Manifester un pouvoir (p. 161-163)</legend>' +
      '<label>Pouvoir <select id="psy-pouvoir">' + optionsPouvoirs(premier) + '</select></label>' +
      '<label>Cible <select id="psy-cible"><option value="">sans protection à compter</option>' +
      '<optgroup label="Personnages">' + etat.participants.filter(p => enJeu(p) && p.id !== acteur.id).map(p => '<option value="p:' + esc(p.id) + '">' + esc(p.nom) + '</option>').join('') + '</optgroup>' +
      '<optgroup label="Zones entières">' + (etat.zones ?? []).map(z => '<option value="z:' + esc(z.id) + '">' + esc(z.nom) + '</option>').join('') + '</optgroup></select></label>' +
      '<label><input type="checkbox" id="psy-pousser"> Pousser (Avantage + 1d10 Charge Warp, p. 162)</label>' +
      '<fieldset class="antipsy"><legend>Anti-psychique en jeu (IPG p. 78, 93, 95-96, 108)</legend>' +
      '<label><input type="checkbox" id="psy-antipsy-null-zone" value="null-zone"> Autre arme Null dans la zone cible (p. 78 ; comptée d’office si un combattant la porte)</label>' +
      '<label><input type="checkbox" id="psy-antipsy-null-courte" value="null-courte"> Autre arme Null à Courte portée (p. 78)</label>' +
      '<label><input type="checkbox" id="psy-antipsy-null-hood" value="null-hood"> Capuche de Null portée (p. 96)</label>' +
      '<label><input type="checkbox" id="psy-antipsy-armure-gravee" value="armure-gravee"> Armure gravée portée (p. 93)</label>' +
      '<label><input type="checkbox" id="psy-antipsy-sceaux" value="sceaux"> Sceaux hexagrammiques actifs (p. 95)</label>' +
      '<label>Relais Warp <select id="psy-antipsy-relais"><option value="">aucun (p. 108)</option><option value="relais-cite">cité-ruche (-10)</option><option value="relais-continent">continent (-20)</option><option value="relais-au-dela">au-delà (-30)</option></select></label>' +
      '<label><input type="checkbox" id="psy-antipsy-emprunte-sens" value="emprunte-sens"> Sens empruntés (p. 108)</label>' +
      '</fieldset>' +
      '<label>Bonus de DR <input type="number" min="-5" max="5" id="psy-bonusdr" value="0"></label>' +
      '<label>Avantages <input type="number" min="0" max="5" id="psy-avantages" value="0"></label>' +
      '<label>Désavantages <input type="number" min="0" max="5" id="psy-desavantages" value="0"></label>' +
      (abj.length
        ? '<p class="abjurations-adverses">Abjurations adverses en cours (Courte portée, p. 163) : ' +
          abj.map(a => esc((etat.participants.find(x => x.id === a.id)?.nom ?? a.id)) + ' DR ' + (Number(a.dr) >= 0 ? '+' : '') + a.dr).join(', ') + '</p>'
        : '<p class="abjurations-adverses">Aucune abjuration adverse en cours (p. 163).</p>') +
      '<span class="saisie-des" id="des-manifester" data-zone-des="manifester" data-id="' + esc(acteur.id) +
      '" data-pouvoir="' + esc(premier) + '" data-pousser="0" data-abjurations="' + esc(drs) +
      '" data-cible="" data-antipsy="" data-bonusdr="0" data-avantages="0" data-desavantages="0"></span>' +
      '<button type="button" id="manifester" class="principal">Manifester le pouvoir</button></fieldset>';
  }

  // --- Purgation (p. 163-164) ---
  if (estPsyker) {
    html += '<fieldset class="action-purgation"><legend>Purgation (p. 163-164)</legend>' +
      '<label><input type="checkbox" id="psy-horscombat"> Hors combat (aucun test, p. 163)</label>' +
      '<label><input type="checkbox" id="psy-scroll"> Rouleau consacré (relance une fois, p. 95)</label>' +
      '<label>Aide du Psyber-Familier <select id="psy-aide"><option value="0">aucune (p. 108)</option>' +
      '<option value="1">rang 1 : Avantage au test</option><option value="2">rang 2 : Avantage aussi aux Phénomènes</option></select></label>' +
      '<label><input type="checkbox" id="psy-subtle"> Psyker subtil (-10 aux Phénomènes, p. 67)</label>' +
      '<label>Relancer sur <select id="psy-relancesur"><option value="phenomenes">Phénomènes (p. 95)</option><option value="perils">Périls du Warp (p. 95)</option></select></label>' +
      '<span class="saisie-des" id="des-purgation" data-zone-des="purgation" data-id="' + esc(acteur.id) +
      '" data-horscombat="0" data-scroll="0" data-aide="0" data-subtle="0" data-relancesur="phenomenes"></span>' +
      '<button type="button" id="purgation" class="principal">Purger la Charge Warp</button></fieldset>';
  }

  // --- Abjurer le sorcier, y compris hors du tour de l'acteur courant (p. 163) ---
  // Core p. 332, 335, 353-354 : des profils non psykers l'ont comme trait (test de FM à la difficulté du pouvoir, portée Moyenne, Réaction)
  const peutAbjurer = p => estPsykerOuCreatureWarp(p) || aCapacite(p, 'nier-sorcier');
  const abjurateurs = (etat?.participants ?? []).filter(p => enJeu(p) && peutAbjurer(p));
  if (abjurateurs.length) {
    html += '<fieldset class="action-abjuration"><legend>Abjurer le sorcier (p. 163, Courte portée)</legend>' +
      '<label>Abjurateur <select id="abj-psyker">' + optionsParticipants(etat, peutAbjurer) + '</select></label>' +
      (abjurateurs.some(p => aCapacite(p, 'nier-sorcier'))
        ? '<label>Difficulté du pouvoir visé (trait du profil, portée Moyenne, p. 332) <select id="abj-difficulte">' + Object.values(DIFFICULTES).map(d =>
          '<option value="' + esc(d.id) + '"' + (d.id === 'intermediaire' ? ' selected' : '') + '>' + esc(d.libelle) + ' (' + (d.modif > 0 ? '+' : '') + d.modif + ')</option>').join('') + '</select></label>'
        : '') +
      '<label><input type="checkbox" id="abj-abhor"> Abhorre la sorcière (+10, p. 108)</label>' +
      '<label>Faveur du condamnateur <select id="abj-boon"><option value="0">rang 0 (Courte portée)</option><option value="1">rang 1 (Avantage)</option>' +
      '<option value="2">rang 2 (Moyenne portée)</option><option value="3">rang 3 (Longue portée)</option></select></label>' +
      '<label>Avantages <input type="number" min="0" max="5" id="abj-avantages" value="0"></label>' +
      '<label>Désavantages <input type="number" min="0" max="5" id="abj-desavantages" value="0"></label>' +
      '<span class="saisie-des" id="des-abjuration" data-zone-des="abjuration" data-id="' + esc(abjurateurs[0].id) +
      '" data-difficulte="intermediaire" data-abhor="0" data-boon="0" data-avantages="0" data-desavantages="0"></span>' +
      '<button type="button" id="abjurer" class="principal">Abjurer le sorcier</button></fieldset>';
  }

  // --- Grenade Psyk-out (IPG p. 91), Bâton de Null (IPG p. 79), Tampon Warp (IPG p. 108) ---
  html += '<fieldset class="action-psyk-out"><legend>Grenade Psyk-out (IPG p. 91)</legend>' +
    '<label>Zone <select id="psykout-zone">' + optionsZones(etat) + '</select></label>' +
    '<span class="saisie-des" id="des-psyk-out" data-zone-des="psyk-out" data-zoneid="' + esc(etat?.zones?.[0]?.id ?? '') + '"></span>' +
    '<button type="button" id="psyk-out" class="principal">Lancer la grenade</button></fieldset>';

  if (psykers.length) {
    html += '<fieldset class="action-null-rod"><legend>Bâton de Null (IPG p. 79)</legend>' +
      '<label>Cible <select id="nullrod-cible">' + optionsParticipants(etat, p => estPsykerOuCreatureWarp(p)) + '</select></label>' +
      '<label><input type="checkbox" id="nullrod-premiere"> Première touche de la journée (p. 79)</label>' +
      '<span class="saisie-des" id="des-null-rod" data-zone-des="null-rod" data-cibleid="' + esc(psykers[0].id) + '" data-premiere="0"></span>' +
      '<button type="button" id="null-rod" class="principal">Frapper avec le bâton</button></fieldset>';

    html += '<fieldset class="action-warp-buffer"><legend>Tampon Warp du Psyber-Familier (IPG p. 108)</legend>' +
      '<label>Maître <select id="buffer-maitre">' + optionsParticipants(etat, p => estPsykerOuCreatureWarp(p)) + '</select></label>' +
      '<label>Familier <select id="buffer-familier">' + optionsParticipants(etat, estPsyberFamilier) + '</select></label>' +
      '<span class="saisie-des" id="des-warp-buffer" data-zone-des="warp-buffer" data-maitreid="' + esc(psykers[0].id) +
      '" data-familierid="' + esc((etat?.participants ?? []).find(p => enJeu(p) && estPsyberFamilier(p))?.id ?? '') + '"></span>' + // le familier affiché en premier par la liste
      '<button type="button" id="warp-buffer" class="principal">Désigner le familier</button></fieldset>';
  }

  // --- Invocation de démon (IGG p. 82) et attaque de Daemonhost (IGG p. 172, sans dé) ---
  html += '<fieldset class="action-invocation"><legend>Invocation de démon (IGG p. 82)</legend>' +
    '<label>Invocateur <select id="invocation-id">' + optionsParticipants(etat, null, acteur?.id ?? etat?.participants?.[0]?.id ?? '') + '</select></label>' +
    '<label>DR ajouté <input type="number" min="-5" max="9" id="invocation-dr" value=""> <small>(vide = test de Discipline (Sang-froid), p. 82)</small></label>' +
    '<span class="saisie-des" id="des-invocation" data-zone-des="invocation" data-id="' + esc(acteur?.id ?? etat?.participants?.[0]?.id ?? '') + '" data-drajoute=""></span>' +
    '<button type="button" id="invocation" class="principal">Invoquer le démon</button></fieldset>';

  html += '<fieldset class="action-daemonhost"><legend>Attaque de Daemonhost (IGG p. 172) — sans dé</legend>' +
    '<label>Attaque <select id="dh-attaque"><option value="regard-impie">Regard impie (3 + DR dégâts, Effrayé, p. 172)</option>' +
    '<option value="poigne-warp">Poigne du Warp (5 + DR dégâts, À terre, p. 172)</option></select></label>' +
    '<label>DR de l’attaque <input type="number" min="-9" max="9" id="dh-dr" value="0"></label>' +
    '<label>Jet de l’attaque <input type="number" min="1" max="100" id="dh-jet" value=""> <small>(si DR vide, seuil 60, p. 172)</small></label>' +
    '<button type="button" id="daemonhost" data-action="opposer-attaque-daemonhost">Opposer l’attaque (abjurations en cours)</button></fieldset>';

  return html + '</fieldset>';
}

// ---------------------------------------------------------------------------
// Attente « relance-scroll » : bloc .relance-scroll avec « Relancer » / « Garder » (IPG p. 95)
// ---------------------------------------------------------------------------

/**
 * Bloc `.relance-scroll` rendu quand `etat.enAttente.type === 'relance-scroll'` (Rouleau consacré,
 * IPG p. 95) : le MJ choisit de relancer une seule fois le jet désigné (1d100) ou de garder le
 * premier. Chaque bouton est accompagné de sa zone de dés `data-zone-des="relance-scroll"`
 * (`data-relancer="true"` pour « Relancer »). L'inversion de verifierWarp / manifesterPouvoir /
 * purgerWarp / abjurerSorcier reste rendue par app.js (rien à faire ici).
 */
export function rendreRelanceScroll(etat, ui = {}) {
  const e = etat?.enAttente;
  if (!e || e.type !== 'relance-scroll') return '';
  const id = e.params?.id ?? '';
  const jet = e.jetScroll ?? '?';
  return '<div class="relance-scroll" role="alert">' +
    '<p>Rouleau consacré (IPG p. 95) : 1d100 = ' + esc(jet) + ' (' + esc(e.motif ?? '') + ') — relancer une seule fois le jet désigné, ou garder le premier résultat ?</p>' +
    '<div><button type="button" data-relance-scroll="true">Relancer</button>' +
    '<span class="saisie-des" id="des-relance-scroll-relancer" data-zone-des="relance-scroll" data-id="' + esc(id) + '" data-relancer="true"></span></div>' +
    '<div><button type="button" data-relance-scroll="false">Garder</button>' +
    '<span class="saisie-des" id="des-relance-scroll-garder" data-zone-des="relance-scroll" data-id="' + esc(id) + '" data-relancer="false"></span></div>' +
    '</div>';
}
