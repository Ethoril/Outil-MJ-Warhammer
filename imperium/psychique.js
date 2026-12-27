/**
 * Imperium Maledictum : moteur psychique pur (Chapitre VI du Core Book, p. 161-166) — Seuil Warp,
 * Charge Warp, Manifestation (Poussée, Abjuration « Deny the Witch! »), pouvoirs soutenus,
 * Purgation, Phénomènes psychiques (table p. 164) et Périls du Warp (table p. 165).
 *
 * Module pur : aucun accès au DOM, aucun hasard implicite. Tous les dés passent par le
 * fournisseur injecté `des = { d100(meta), lancer(expression, meta) }` (ou directement une
 * fonction `rng` -> [0, 1[), avec un `meta.motif` explicite pour chaque jet, afin d'être sondé
 * plus tard par `saisie-des.js` : 'manifestation', 'abjurer-sorcier', 'poussee-warp',
 * 'purgation', 'phenomenes-psychiques', 'controle-warp', 'perils-warp'.
 *
 * Seul import autorisé : ./regles.js. Page PDF = page imprimée du Core Book, citée en commentaire.
 * Yards = mètres, même valeur sans conversion. Un champ facultatif absent se lit comme vide au
 * point de lecture (ex. `acteur.chargeWarp` absent -> 0). Aucune donnée d'entrée n'est mutée :
 * chaque fonction retourne de nouveaux objets.
 *
 * Acteur (profil) : `{ id, carac: { FM, ... }, competences: { 'Maîtrise psychique': 50, ... },
 * psyker: null | { assermente, seuilWarpBonus, pouvoirs }, chargeWarp, soutenus, corruption,
 * etats, perilsEnAttente }`. Pouvoir : `{ id, nom, warpRating, competence?, caracFallback?,
 * difficulte?, kind? }` (`kind` = 'test' par défaut, 'melee'/'tir' pour une attaque psychique).
 */
import { DIFFICULTES, drFocusPsy, ETATS, surcroitEveilPsychique, bonusCarac, normaliserJet, normaliserLancer, inverserJet, prevoirTest, selectionnerOptionTest, lancerExpression } from './regles.js';

// ---------------------------------------------------------------------------
// Dés injectés : un appel par dé, RangeError si le dé manque
// ---------------------------------------------------------------------------

/** Accepte `{ d100(meta), lancer(expr, meta) }` ou une fonction `rng`. */
function normaliserDes(des) {
  if (typeof des === 'function') {
    const rng = des;
    return {
      d100: () => 1 + Math.floor(rng() * 100),
      lancer: expr => lancerExpression(expr, rng)
    };
  }
  if (des && typeof des.d100 === 'function' && typeof des.lancer === 'function') return des;
  throw new RangeError('Fournisseur de dés absent : des = { d100(meta), lancer(expression, meta) } ou rng requis.');
}

function d100(des, meta) {
  const r = des.d100(meta);
  const jet = typeof r === 'number' ? r : r?.jet;
  return normaliserJet(jet); // RangeError si hors 1-100
}

function lancerDes(des, expression, meta) {
  const v = des.lancer(expression, meta);
  if (!Number.isFinite(v)) throw new RangeError(`Dé manquant pour « ${expression} » (${JSON.stringify(meta)}).`);
  return normaliserLancer(v, expression); // RangeError si hors des bornes du dé (K5)
}

// ---------------------------------------------------------------------------
// Constantes et tables (p. 160-165)
// ---------------------------------------------------------------------------

/** Les six disciplines psychiques (p. 160-161 : pouvoirs mineurs + cinq disciplines). */
export const DISCIPLINES = Object.freeze(['mineur', 'biomancie', 'divination', 'pyromancie', 'telekinesis', 'telepathie']);

/** Libellé de la spécialisation de Maîtrise psychique par discipline (p. 98 : Biomancy, Divination, Pyromancy, Telekinesis, Telepathy). */
const LABEL_DISCIPLINE = Object.freeze({
  biomancie: 'Biomancie', divination: 'Divination', pyromancie: 'Pyromancie',
  telekinesis: 'Télékinésie', telepathie: 'Télépathie'
});

/**
 * Table des Phénomènes psychiques (p. 164). La table imprimée commence à 11 : un jet de 01-10
 * est sans effet (entrée 'aucun'). 101-125 : relancer et appliquer les deux effets ; 126+ :
 * relancer sur la table des Périls (p. 165) comme si le test de contrôle de la Charge Warp
 * était raté. `etat` = condition possible (avec son déclencheur en `si`).
 */
export const TABLE_PHENOMENES_PSYCHIQUES = Object.freeze([
  Object.freeze({ min: 1, max: 10, id: 'aucun', nom: 'Aucun phénomène', resume: 'La table imprimée commence à 11 (p. 164) : aucun effet.', persistantResume: 'Aucun.', page: 164 }),
  Object.freeze({ min: 11, max: 45, id: 'givre', nom: 'Givre', resume: 'La zone se couvre d’une fine couche de givre et d’un froid contre nature qui traverse vêtements et armures.', persistantResume: 'Le froid devient permanent.', page: 164 }),
  Object.freeze({ min: 46, max: 49, id: 'hurlement-banshee', nom: 'Hurlement de banshee', resume: 'Un cri strident emplit la zone et couvre par intermittence tous les autres sons.', persistantResume: 'Des cris assourdissants se font entendre chaque jour.', page: 164 }),
  Object.freeze({ min: 50, max: 52, id: 'larmes-de-sang', nom: 'Larmes de sang', resume: 'Images, icônes et statues de la zone semblent saigner.', persistantResume: 'Le saignement devient permanent.', page: 164 }),
  Object.freeze({ min: 53, max: 55, id: 'sangsue-respiratoire', nom: 'Sangsue respiratoire', resume: 'L’air est aspiré des poumons de tous les présents : test d’Endurance (Résistance) +0 ou Sonné pendant 1 round.', persistantResume: 'L’air de la zone devient définitivement irrespirable (comme une grenade suffocante, p. 135).', etat: [{ id: 'sonne', niveau: 'mineur', si: 'test d’Endurance +0 raté' }], page: 164 }),
  Object.freeze({ min: 56, max: 58, id: 'sombre-presage', nom: 'Sombre présage', resume: 'Une brise sifflante emplit la zone et inspire à ceux qui sont proches une angoisse indicible.', persistantResume: 'La zone devient définitivement oppressante : quiconque y entre doit réussir un test de Discipline (Peur) +0 ou devenir Effrayé.', page: 164 }),
  Object.freeze({ min: 59, max: 62, id: 'reflet-deforme', nom: 'Reflet distordu', resume: 'Les surfaces réfléchissantes de la zone montrent une version déformée et troublante de la réalité.', persistantResume: 'Les surfaces ne reflètent plus jamais ce qui est réellement présent.', page: 164 }),
  Object.freeze({ min: 63, max: 67, id: 'chute-vers-le-haut', nom: 'Chute vers le haut', resume: 'La gravité s’inverse quelques secondes : test de Réflexes (Acrobaties) +0 ou chute de 10 mètres.', persistantResume: 'La gravité de la zone est définitivement altérée (surchargé, p. 357).', page: 164 }),
  Object.freeze({ min: 68, max: 71, id: 'froid-glacial', nom: 'Froid glacial', resume: 'Les surfaces proches deviennent glaciales et l’haleine forme de la buée.', persistantResume: 'La zone reste froide et compte comme un environnement froid (p. 218).', page: 164 }),
  Object.freeze({ min: 72, max: 76, id: 'ver-memoire', nom: 'Ver de mémoire', resume: 'Chacun peine à se souvenir de détails mineurs (noms, heure).', persistantResume: 'La zone devient un lieu d’oubli permanent.', page: 164 }),
  Object.freeze({ min: 77, max: 81, id: 'paranoia-montante', nom: 'Paranoïa montante', resume: 'Chacun a la conviction soudaine et inébranlable d’être observé.', persistantResume: 'La zone baigne dans une méfiance permanente.', page: 164 }),
  Object.freeze({ min: 82, max: 85, id: 'pourriture', nom: 'Pourriture et décomposition', resume: 'Les denrées périssables deviennent immangeables et la petite faune périt.', persistantResume: 'La zone garde une odeur de pourriture et les maladies y sont fréquentes.', page: 164 }),
  Object.freeze({ min: 86, max: 95, id: 'voile-de-tenebres', nom: 'Voile de ténèbres', resume: 'Toutes les sources de lumière faiblissent nettement : la zone devient mal éclairée.', persistantResume: 'L’obscurcissement devient permanent.', page: 164 }),
  Object.freeze({ min: 96, max: 100, id: 'echos-du-warp', nom: 'Échos du Warp', resume: 'Tous ceux qui sont dans la zone entendent des voix d’événements passés ou à venir : test de Discipline +0 ou Sonné.', persistantResume: 'Des voix hantent la zone pour toujours.', etat: [{ id: 'sonne', niveau: 'mineur', si: 'test de Discipline +0 raté' }], page: 164 }),
  Object.freeze({ min: 101, max: 125, id: 'perforation-psychique', nom: 'Perforation psychique', resume: 'Relancer sur cette table (en ignorant les 101+) et appliquer les deux effets, standard et persistant.', persistantResume: 'Les deux effets persistants s’appliquent.', page: 164 }),
  Object.freeze({ min: 126, max: Infinity, id: 'perils-du-warp', nom: 'Périls du Warp', resume: 'Relancer sur la table des Périls du Warp (p. 165), comme si le test de contrôle de la Charge Warp accumulée était raté.', persistantResume: 'Idem.', page: 164 })
]);

/**
 * Table des Périls du Warp (p. 165). `corruption` = points de Corruption subis ; `degatsExpr` =
 * dégâts à appliquer par le MJ (expression de dés) ; `etats` = conditions subies directement ;
 * `blessures` = Blessures subies directement (appliquées par la rencontre) ; `autour` = effet sur
 * les autres personnages, à résoudre par le MJ (noté au journal).
 * La table imprimée commence à 11 et se termine à 171+ : un total hors bornes est ramené à
 * l’entrée extrême.
 */
export const TABLE_PERILS_WARP = Object.freeze([
  Object.freeze({ min: 11, max: 40, id: 'rattled', nom: 'Ébranlé', resume: 'Un aperçu d’une chose du Warp fait frissonner le psyker.', corruption: 1, etats: [{ id: 'effraye', niveau: 'mineur' }], page: 165 }),
  Object.freeze({ min: 41, max: 45, id: 'gritted-teeth', nom: 'Dents serrées', resume: 'La puissance vous traverse : le psyker subit 3 blessures.', corruption: 1, degatsExpr: '3', blessures: 3, page: 165 }),
  Object.freeze({ min: 46, max: 50, id: 'decharge-psychique', nom: 'Décharge psychique', resume: 'Tous les appareils électroniques portés perdent leur charge.', corruption: 1, page: 165 }),
  Object.freeze({ min: 51, max: 55, id: 'cascade-warplight', nom: 'Cascade de warplight', resume: 'Des arcs de lumière irisée jaillissent : tous les autres personnages à Courte portée subissent une touche à 1d10+6 dégâts (esquive comme un tir avec +1 DR).', corruption: 1, degatsExpr: '1d10+6', autour: 'tous les autres personnages à Courte portée subissent une touche à 1d10+6 dégâts (esquive comme un tir à 1 DR)', page: 165 }),
  Object.freeze({ min: 56, max: 60, id: 'backlash', nom: 'Retour de flamme', resume: 'Une décharge violente abîme l’esprit du psyker.', corruption: 2, etats: [{ id: 'sonne', niveau: 'mineur' }], page: 165 }),
  Object.freeze({ min: 61, max: 65, id: 'stolen-tongue', nom: 'Langue volée', resume: 'Le psyker est incapable de parler pendant 1d10 heures.', corruption: 2, page: 165 }),
  Object.freeze({ min: 66, max: 70, id: 'photosensibilite', nom: 'Photosensibilité', resume: 'Pendant 1d10 heures, le psyker voit dans une obscurité presque totale mais est Aveuglé par la lumière vive.', corruption: 2, page: 165 }),
  Object.freeze({ min: 71, max: 75, id: 'feature-creep', nom: 'Dérapage physique', resume: 'Un détail de l’apparence change subtilement et définitivement (au choix du MJ).', corruption: 2, page: 165 }),
  Object.freeze({ min: 76, max: 80, id: 'gibbering-wreck', nom: 'Ruine babillante', resume: 'Le psyker hurle, l’esprit tordu par de terribles visions, et subit une source de Corruption modérée.', corruption: 2, etats: [{ id: 'sonne', niveau: 'mineur' }], page: 165 }),
  Object.freeze({ min: 81, max: 85, id: 'soul-sear', nom: 'Brûlure d’âme', resume: 'Pendant 1d10 heures, le psyker ne peut utiliser aucun pouvoir psychique.', corruption: 2, page: 165 }),
  Object.freeze({ min: 86, max: 90, id: 'locked-in', nom: 'Enfermé', resume: 'Le corps du psyker est immobilisé par une force invisible (Force 50) pendant 1d10 rounds.', corruption: 2, etats: [{ id: 'entrave', niveau: 'mineur' }], page: 165 }),
  Object.freeze({ min: 91, max: 95, id: 'concussive-blast', nom: 'Onde de choc', resume: 'Le psyker est rendu Inconscient ; à Courte portée, test d’Endurance +0 ou Sonné.', corruption: 3, etats: [{ id: 'inconscient' }], autour: 'les personnages à Courte portée font un test d’Endurance Intermédiaire (+0) ou sont Sonnés', page: 165 }),
  Object.freeze({ min: 96, max: 100, id: 'blood-rain', nom: 'Pluie de sang', resume: 'Une tempête psychique couvre la zone de sang ; dans la zone, la Charge Warp des pouvoirs est doublée.', corruption: 3, page: 165 }),
  Object.freeze({ min: 101, max: 105, id: 'timeslip', nom: 'Glissement temporel', resume: 'Le psyker est projeté 1d10 rounds dans le futur (il disparaît aux yeux des autres).', corruption: 3, page: 165 }),
  Object.freeze({ min: 106, max: 110, id: 'daemonic-emergence', nom: 'Émergence démoniaque', resume: 'Un démon jaillit du Warp à Courte portée (1d10 : 1-3 Portepeste p. 352, 4-6 Sanguinaire p. 351, 7-8 Démonette p. 352, 9-10 Horreur rose p. 353).', corruption: 3, page: 165 }),
  Object.freeze({ min: 111, max: 140, id: 'cataclysmic-blast', nom: 'Décharge cataclysmique', resume: 'Le psyker et tous les personnages à Courte portée subissent une touche à 3d10 dégâts (Énergie) ; tout son équipement est détruit.', corruption: 3, degatsExpr: '3d10', autour: 'le psyker et tous les personnages à Courte portée subissent une touche à 3d10 dégâts (Énergie) ; tout son équipement est détruit', page: 165 }),
  Object.freeze({ min: 141, max: 150, id: 'mass-possession', nom: 'Possession de masse', resume: 'Des entités démoniaques utilisent le psyker comme pont : chaque round, 1d10, sur 8+ l’effet cesse ; le psyker ne peut pas se déplacer, doit consacrer son Action à retenir la horde démoniaque et est une source de Corruption modérée tant que l’effet dure.', corruption: 5, page: 165 }),
  Object.freeze({ min: 151, max: 170, id: 'daemonhost', nom: 'Hôte de démon', resume: 'Test de Discipline Très ardu (-30) immédiat ou le psyker est possédé par un démon (presque sûrement mort).', corruption: 10, page: 165 }),
  Object.freeze({ min: 171, max: Infinity, id: 'eye-of-terror', nom: 'Œil de la Terreur', resume: 'Une immense porte vers l’immaterium s’ouvre et quelque chose de terrible en émerge (au choix du MJ).', corruption: 5, page: 165 })
]);

/** Consulte la table des Phénomènes psychiques (p. 164) ; jet de 1 à +infini (101+ possible après modificateur). */
export function consulterPhenomene(jet) {
  return consulterPlage(TABLE_PHENOMENES_PSYCHIQUES, jet);
}

/** Consulte la table des Périls du Warp (p. 165) ; total borné à l’entrée extrême si hors table (table 11 à 171+). */
export function consulterPerils(total) {
  return consulterPlage(TABLE_PERILS_WARP, total);
}

function consulterPlage(table, valeur) {
  const v = Number(valeur);
  if (!Number.isInteger(v) || v < 1) throw new RangeError(`Valeur de table hors de 1+ : ${valeur}`);
  const trouvee = table.find(e => v >= e.min && v <= e.max);
  if (trouvee) return trouvee;
  return v < table[0].min ? table[0] : table[table.length - 1]; // borné au max (p. 164-165 : dernières entrées 126+ / 171+)
}

// ---------------------------------------------------------------------------
// Seuil Warp et plancher des pouvoirs soutenus (p. 162-163)
// ---------------------------------------------------------------------------

/**
 * Seuil Warp = bonus de FM, DOUBLÉ pour un psyker assermenté (talent Sanctioned Psyker, p. 115 ;
 * p. 163 : « ajusté par certains effets tels que le talent Psyker assermenté »), + bonus propre au
 * psyker (`seuilWarpBonus`), + bonus de FM du Psyber-Familier lié
 * (`acteur.familier.categorieFamilier === 'psyber-familier'`, p. 107) + bonus d'objet
 * (`acteur.psyker.bonusSeuilWarpObjet`, ex. Daemonblade « familier » +4, p. 80) - `malusSeuilWarp`
 * (malus positif retranché, ex. grenade Psyk-out +2, p. 91). Chaque champ absent vaut 0.
 */
export function seuilWarpDe(acteur) {
  const bfm = bonusCarac(acteur?.carac?.FM);
  let seuil = acteur?.psyker?.assermente === true ? 2 * bfm : bfm; // p. 115 : assermenté -> double du bonus de FM ; sinon base = bonus de FM, p. 163
  seuil += Number(acteur?.psyker?.seuilWarpBonus ?? 0) || 0; // p. 163 : bonus propre au psyker
  const fam = acteur?.familier;
  if (fam && (fam?.categorieFamilier === 'psyber-familier' || fam?.type === 'psyber')) {
    seuil += bonusCarac(fam?.carac?.FM); // p. 107 : +BFM du Psyber-Familier lié
  }
  seuil += Number(acteur?.psyker?.bonusSeuilWarpObjet ?? 0) || 0; // ex. Daemonblade « familier » +4, p. 80
  seuil -= Number(acteur?.malusSeuilWarp ?? acteur?.psyker?.malusSeuilWarp ?? 0) || 0; // p. 91 : Psyk-out, malus +2 retranché (Seuil réduit de 2)
  return seuil;
}

/** Plancher de Charge Warp = somme des Warp Rating des pouvoirs actuellement soutenus, p. 162. */
export function plancherWarpSoutenu(soutenus = []) {
  return (soutenus ?? []).reduce((s, p) => s + (Number(p?.warpRating ?? 0) || 0), 0);
}

/** Seuil d'un test de compétence (p. 92, 316) : compétence, compétence parente, puis caractéristique de repli. */
function seuilDe(acteur, competence, caracFallback = 'FM') {
  const c = acteur?.competences ?? {};
  if (c[competence] !== null && c[competence] !== undefined) return Number(c[competence]);
  const m = String(competence).match(/^(.+)\s*\((.+)\)$/);
  if (m && c[m[1].trim()] !== null && c[m[1].trim()] !== undefined) return Number(c[m[1].trim()]);
  return Number(acteur?.carac?.[caracFallback] ?? 0);
}

/** Applique des conditions à un acteur (p. 356-357 : condition à paliers repetée -> majeure). */
function appliquerEtats(acteur, etats) {
  let cur = acteur.etats ?? [];
  for (const e of etats ?? []) {
    const def = ETATS.find(d => d.id === e.id);
    if (!def) throw new RangeError(`État inconnu : ${e.id}.`);
    if (def.niveaux) {
      const existant = cur.find(x => x.id === e.id);
      cur = existant
        ? cur.map(x => (x.id === e.id ? { id: e.id, niveau: 'majeur' } : x))
        : [...cur, { id: e.id, niveau: e.niveau === 'majeur' ? 'majeur' : 'mineur' }];
    } else if (!cur.some(x => x.id === e.id)) {
      cur = [...cur, { id: e.id }];
    }
  }
  // Une nouvelle cause détache l'état de l'hallucination ou de la mine qui l'avait posé (IPG p. 89-90)
  const poses = (etats ?? []).map(e => e.id);
  return { ...acteur, etats: cur, ...(acteur.etatsTemporaires?.length ? { etatsTemporaires: acteur.etatsTemporaires.filter(e => !poses.includes(e)) } : {}) };
}

// ---------------------------------------------------------------------------
// Manifestation d'un pouvoir (p. 161-163)
// ---------------------------------------------------------------------------

/**
 * Manifeste un pouvoir psychique (p. 161-163).
 * params : `{ acteur, pouvoir, difficulte?, avantages = [], desavantages = [], bonusDR = 0,
 * pousser = false, abjurations = [], optionId?, antiPsy = null, modifDifficulte = 0 }` ; `des` en second argument.
 * - `antiPsy` (IPG p. 78, 93, 95-96, 108) : sources anti-psychiques en jeu (arme Null, Capuche de
 *   Null, Armure gravée, Sceaux hexagrammiques, relais Warp) ; les Désavantages et le cran de
 *   difficulté du relais Warp sont calculés ici via `modificateursAntiPsychiques`, jamais au DR.
 * - `modifDifficulte` : cran de difficulté supplémentaire ajouté au seuil (p. 188), défaut 0.
 *
 * - Test de Maîtrise psychique (compétence du pouvoir, carac de repli 'FM') à la difficulté du
 *   pouvoir ; `kind` = pouvoir.kind ?? 'test' (p. 162 : pas de coup critique direct, un double
 *   réussi réduit seulement le Warp Rating de BFM, min 1).
 * - Poussée (`pousser`, p. 162) : Avantage ajouté au test + 1d10 de Charge Warp (motif
 *   'poussee-warp') quel que soit le résultat ; échec + maladresse -> Périls du Warp immédiats.
 * - Abjuration (`abjurations`, p. 163) : liste de DR bruts des psykers adverses ; pénalité
 *   cumulée -1 DR à partir de la 2e tentative, chaque DR positif restant retranche 1 DR au test.
 * - Gain de Charge Warp (p. 162) : succès -> Warp Rating (double : max(1, WR - BFM)) ;
 *   échec -> min(WR, |DR|) ; maladresse (99-00 ou double en échec) -> gain doublé.
 * - Si l'Avantage laisse le choix d'inverser (p. 189) et sans `optionId`, retourne
 *   `{ enAttenteInversion: true, apercu }` sans jamais contourner le choix du MJ.
 */
export function manifesterPouvoir(params, des) {
  const { acteur, pouvoir, difficulte, avantages = [], desavantages = [], bonusDR = 0, pousser = false, abjurations = [], optionId, antiPsy = null, modifDifficulte = 0 } = params ?? {};
  if (!acteur || !pouvoir) throw new RangeError('manifesterPouvoir exige params.acteur et params.pouvoir.');
  const desN = normaliserDes(des);
  // p. 98 : la manifestation se teste à la spécialisation de la discipline du pouvoir
  // (ex. primaris p. 321 : Maîtrise psychique (Télékinésie) 80) ; repli sur la compétence parente
  // puis la caractéristique dans `seuilDe` (p. 92). Priorité : `competence` explicite, puis
  // `specialisation` (pouvoir mineur, p. 166-171 et IPG p. 68-69 : « la spécialisation de
  // <discipline> s'applique au test de Manifestation »), puis la discipline, sinon la Maîtrise
  // psychique de base.
  const labelSpecialisation = LABEL_DISCIPLINE[pouvoir.specialisation];
  const labelDiscipline = LABEL_DISCIPLINE[pouvoir.discipline];
  const competence = pouvoir.competence
    ?? (labelSpecialisation ? `Maîtrise psychique (${labelSpecialisation})` : labelDiscipline ? `Maîtrise psychique (${labelDiscipline})` : 'Maîtrise psychique');
  const caracFallback = pouvoir.caracFallback ?? 'FM';
  const seuil = seuilDe(acteur, competence, caracFallback);
  const diff = difficulte ?? pouvoir.difficulte ?? 'intermediaire';
  const kind = pouvoir.kind ?? 'test';
  const av = pousser ? [...avantages, 'poussee'] : [...avantages]; // p. 162 : la Poussée donne un Avantage
  let desavantagesN = desavantages;
  let modifDiff = Number(modifDifficulte) || 0;
  if (antiPsy) {
    // IPG p. 78, 93, 95-96, 108 : Désavantages anti-psychiques + relais Warp au-delà de la Longue
    // portée = cran de difficulté du test (p. 108 : « la difficulté augmente »), donc au seuil, pas au DR.
    const mods = modificateursAntiPsychiques(antiPsy);
    desavantagesN = [...desavantages, ...mods.desavantagesManifestation];
    modifDiff += mods.malusTestRelaisWarp; // p. 108 : -10 cité-ruche, -20 continent, -30 au-delà
  }
  let bonusDRTotal = (Number(bonusDR) || 0) + drFocusPsy(acteur); // Core p. 150
  (abjurations ?? []).forEach((a, i) => {
    const dr = typeof a === 'number' ? a : Number(a?.dr ?? 0);
    const apresPenalite = dr - i; // p. 163 : -1 DR cumulé à partir de la 2e tentative contre le même pouvoir
    if (apresPenalite > 0) bonusDRTotal -= apresPenalite; // chaque +DR restant retranche 1 DR au test
  });
  const jet = d100(desN, { id: acteur.id, competence, motif: 'manifestation', pouvoir: pouvoir.id ?? pouvoir.nom ?? null, pousser: pousser === true });
  let ap = prevoirTest({ seuil, jet, difficulte: diff, avantages: av, desavantages: desavantagesN, bonusDR: bonusDRTotal, modifDifficulte: modifDiff, kind });
  // p. 162 : un pouvoir psychique ne cause jamais de coup critique -> critique false sur le
  // test retenu et sur chaque option d'inversion (une blessure critique ne peut venir que du
  // dépassement des blessures max de la cible, hors de ce test)
  ap = { ...ap, critique: false, options: ap.options.map(o => ({ ...o, critique: false })) };
  if (ap.choixRequis) {
    if (optionId) {
      ap = selectionnerOptionTest(ap, optionId); // p. 189 : le MJ a choisi l'inversion
    } else {
      return { enAttenteInversion: true, apercu: ap, acteur }; // choix explicite du MJ requis
    }
  }
  const jetEff = ap.jet;
  const double = jetEff === 100 || jetEff % 11 === 0; // p. 213
  const maladresse = ap.maladresseAuto || (double && !ap.reussi); // p. 188, 213, 162 (maladresseAuto fourni par regles.js)
  const bfm = bonusCarac(acteur.carac?.FM);
  const wr = Number(pouvoir.warpRating ?? 0) || 0;
  let gain;
  if (ap.reussi) {
    gain = double ? Math.max(1, wr - bfm) : wr; // p. 162 : critique -> WR - BFM, min 1
  } else {
    gain = Math.min(wr, Math.abs(ap.dr)); // p. 162 : 1 Charge par -DR, max WR (min 0)
  }
  if (maladresse) gain *= 2; // p. 162 : maladresse -> Charge doublée
  let pousseeJet = null;
  if (pousser) {
    pousseeJet = lancerDes(desN, '1d10', { id: acteur.id, motif: 'poussee-warp' }); // p. 162 : +1d10 dans tous les cas
    gain += pousseeJet;
  }
  let acteur2 = { ...acteur, chargeWarp: (Number(acteur.chargeWarp ?? 0) || 0) + gain };
  let perils = null;
  if (pousser && !ap.reussi && maladresse) {
    // p. 162 : Poussée + échec + maladresse -> Périls du Warp immédiats (comme un test de contrôle raté, p. 166)
    const excedent = Math.max(0, (acteur2.chargeWarp ?? 0) - seuilWarpDe(acteur));
    perils = resoudrePerilsWarpInterne(acteur2, excedent, desN);
    acteur2 = perils.acteur;
  }
  return {
    enAttenteInversion: false,
    acteur: acteur2,
    test: ap,
    gainWarp: gain,
    chargeWarp: acteur2.chargeWarp,
    pousseeJet,
    double,
    maladresse,
    perils
  };
}

/**
 * Test d'Abjuration « Deny the Witch! » (p. 163) : Maîtrise psychique (+0) d'un psyker adverse
 * à Courte portée. Passe le DR brut à `manifesterPouvoir` (via `abjurations`), qui applique la
 * pénalité cumulée (-1 DR à partir de la 2e tentative contre le même pouvoir).
 * Options IPG (3e argument facultatif, absent = comportement p. 163 inchangé) :
 * - `abhorTheWitch: true` : +10 au test (talent Psyber du familier, p. 108) — comme toute
 *   difficulté/modificateur de test (p. 188), le +10 s'ajoute au seuil, pas au DR ;
 * - `condemnorsBoon: 1|2|3` : rang du talent (p. 64) -> Avantage au test à partir du rang 1,
 *   portée 'moyenne' au rang 2, 'longue' au rang 3 (Courte portée par défaut, p. 163).
 * - `trait: true` : trait imprimé du profil (Core p. 332, 335, 353-354) : « a Willpower Test with the same
 *   Difficulty as the Psychic Power », portée Moyenne ; `difficulte` est celle du pouvoir visé.
 */
export function abjurerSorcier(acteur, des, opts = {}) {
  if (!acteur) throw new RangeError('abjurerSorcier exige un acteur.');
  const { abhorTheWitch = false, condemnorsBoon = 0, avantages = [], desavantages = [], optionId, trait = false } = opts ?? {};
  const desN = normaliserDes(des);
  const competence = trait ? 'Force Mentale' : 'Maîtrise psychique';
  const difficulte = trait && DIFFICULTES[opts.difficulte] ? opts.difficulte : 'intermediaire'; // Challenging (+0), p. 163
  const bonusSeuil = abhorTheWitch ? 10 : 0; // p. 108 Abhor the Witch : +10 au test « Deny the Witch! » (ajouté au seuil, p. 188)
  const seuil = (trait ? Number(acteur.carac?.FM) || 0 : seuilDe(acteur, competence, 'FM')) + bonusSeuil;
  const rang = Number(condemnorsBoon) || 0;
  const av = rang >= 1 ? [...avantages, 'condemnors-boon'] : [...avantages]; // p. 64 : Avantage au test
  const portee = rang >= 3 ? 'longue' : rang === 2 || trait ? 'moyenne' : 'courte'; // p. 64 (rangs 2/3) ; trait, p. 332 ; Courte par défaut, p. 163
  const jet = d100(desN, { id: acteur.id, competence, motif: 'abjurer-sorcier', abhorTheWitch: abhorTheWitch === true, rangCondemnorsBoon: rang });
  let ap = prevoirTest({ seuil, jet, difficulte, kind: 'test', avantages: av, desavantages, bonusDR: trait ? 0 : drFocusPsy(acteur) }); // Core p. 150 : Maîtrise psychique seulement
  if (ap.choixRequis) {
    if (optionId) {
      ap = selectionnerOptionTest(ap, optionId); // p. 189 : le MJ a choisi l'inversion
    } else {
      return { enAttenteInversion: true, test: ap, dr: ap.dr, reussi: ap.reussi, portee, bonusSeuil, difficulte, acteur };
    }
  }
  return { test: ap, dr: ap.dr, reussi: ap.reussi, enAttenteInversion: ap.choixRequis === true, portee, bonusSeuil, rangCondemnorsBoon: rang, abhorTheWitch: abhorTheWitch === true, difficulte, page: trait ? 332 : 163 };
}

/**
 * Modificateurs anti-psychiques s'appliquant à une tentative de manifestation (IPG) :
 * - `nullWeaponDansZoneCible` / `nullWeaponACourtePortee` : arme Null (p. 78) -> la
 *   manifestation ciblant la zone du porteur, un individu de cette zone, ou faite à Courte
 *   portée d'un porteur, est à Désavantage ; la zone du porteur est un danger mineur pour les démons ;
 * - `nullHoodPortee` : Capuche de Null (p. 96) -> Désavantage ;
 * - `wardedArmourPortee` : Armure gravée de sceaux (p. 93) -> Désavantage ;
 * - `sceauxHexagrammiquesActifs` : Sceaux hexagrammiques portés et non encore grillés (p. 95)
 *   -> Désavantage à la 1re manifestation, puis le sceau est grillé (`sceauxHexagrammiquesGrilles`) ;
 * - `relaisWarp` : pouvoir lancé via le familier comme point d'origine (p. 108) ; au-delà de la
 *   Longue portée, malus au test de Maîtrise psychique (`malusTestRelaisWarp`) : -10 dans une
 *   cité-ruche, -20 à l'échelle d'un continent, et ainsi de suite (-30 au-delà) ;
 * - `emprunteSens` : Borrow Senses actif (p. 108) -> -20 aux tests de Vigilance et de Réflexes.
 * Chaque source de Désavantage est listée dans `desavantagesManifestation` (p. 189).
 */
export function modificateursAntiPsychiques({
  nullWeaponDansZoneCible = false,
  nullWeaponACourtePortee = false,
  nullHoodPortee = false,
  wardedArmourPortee = false,
  sceauxHexagrammiquesActifs = false,
  relaisWarp = null,
  emprunteSens = false
} = {}) {
  const desavantagesManifestation = [];
  if (nullWeaponDansZoneCible || nullWeaponACourtePortee) desavantagesManifestation.push('null-weapon'); // p. 78
  if (nullHoodPortee) desavantagesManifestation.push('null-hood'); // p. 96
  if (wardedArmourPortee) desavantagesManifestation.push('warded-armour'); // p. 93
  if (sceauxHexagrammiquesActifs) desavantagesManifestation.push('sceaux-hexagrammiques'); // p. 95 : 1re manifestation, puis grillé
  let malusTestRelaisWarp = 0;
  if (relaisWarp === 'cite-ruche') malusTestRelaisWarp = -10; // p. 108 : au-delà de la Longue portée
  else if (relaisWarp === 'continent') malusTestRelaisWarp = -20; // p. 108
  else if (relaisWarp === 'au-dela') malusTestRelaisWarp = -30; // p. 108 : « et ainsi de suite », -10 par cran d'échelle au-delà du continent
  return {
    desavantagesManifestation,
    nbDesavantages: desavantagesManifestation.length,
    malusTestRelaisWarp, // p. 108 : cran de difficulté du test de Maîtrise psychique (au seuil, pas au DR ni au Seuil Warp)
    malusSensEmprunt: emprunteSens ? -20 : 0, // p. 108 : Vigilance/Réflexes -20 pendant l'emprunt des sens
    sceauxHexagrammiquesGrilles: sceauxHexagrammiquesActifs === true, // p. 95 : après la 1re manifestation, le sceau « brûle » et est grillé
    zoneNullWeaponDangerMineur: nullWeaponDansZoneCible, // p. 78 : les démons traitent la zone comme un danger mineur
    page: 78
  };
}

/**
 * Grenade Psyk-out (IPG p. 91) : toute créature avec un Seuil Warp dans la zone fait un test
 * de Maîtrise psychique Difficile (-10) ou est Sonnée (mineur) ; son Seuil Warp est réduit de 2
 * pendant 3 rounds.
 * Convention de signe unique : `malusSeuilWarp` est un malus POSITIF que `seuilWarpDe` retranche
 * (Seuil 4 -> 2 après la grenade). La durée est suivie sur la cible : `malusSeuilWarpRounds`
 * = rounds restants (3), décrémenté à chaque round par `finRoundPsykOut`.
 */
export function resoudrePsykOutGrenade({ cible }, des) {
  if (!cible) throw new RangeError('resoudrePsykOutGrenade exige params.cible.');
  const desN = normaliserDes(des);
  const seuil = seuilDe(cible, 'Maîtrise psychique', 'FM');
  const jet = d100(desN, { id: cible.id, competence: 'Maîtrise psychique', motif: 'psyk-out' });
  const ap = prevoirTest({ seuil, jet, difficulte: 'difficile', kind: 'test', bonusDR: drFocusPsy(cible) }); // p. 91 : Difficult (-10) ; Focus psy, Core p. 150
  const etat = ap.reussi ? null : { id: 'sonne', niveau: 'mineur' }; // p. 91 : échec -> Sonné
  let cible2 = { ...cible };
  if (etat) cible2 = appliquerEtats(cible2, [etat]);
  // p. 91 : Seuil Warp réduit de 2 (malus positif retranché par seuilWarpDe), effets persistants 3 rounds
  // Une seconde grenade avant la fin de la première prolonge l'effet, sans l'ajouter : l'expiration ne rend que 2
  cible2.malusSeuilWarp = (Number(cible.malusSeuilWarp ?? 0) || 0) + (Number(cible.malusSeuilWarpRounds ?? 0) > 0 ? 0 : 2);
  cible2.malusSeuilWarpRounds = 3;
  return { test: ap, reussi: ap.reussi, etat, malusSeuilWarp: 2, dureeRounds: 3, cible: cible2, page: 91 };
}

/**
 * Fin de round pour une cible sous l'effet d'une grenade Psyk-out (p. 91 : les effets durent
 * 3 rounds) : décrémente `malusSeuilWarpRounds` et, à 0, retire la contribution de la grenade
 * (-2) de `malusSeuilWarp`. Retourne la nouvelle cible sans jamais modifier l'entrée.
 */
export function finRoundPsykOut(cible) {
  const rounds = Number(cible?.malusSeuilWarpRounds ?? 0) || 0;
  if (rounds <= 0) {
    return { cible: { ...cible }, malusSeuilWarp: Number(cible?.malusSeuilWarp ?? 0) || 0, roundsRestants: 0, expire: false };
  }
  const restants = rounds - 1;
  const malus = restants > 0 ? (Number(cible.malusSeuilWarp ?? 0) || 0) : Math.max(0, (Number(cible.malusSeuilWarp ?? 0) || 0) - 2); // p. 91 : -2 retiré à l'expiration
  return { cible: { ...cible, malusSeuilWarp: malus, malusSeuilWarpRounds: restants }, malusSeuilWarp: malus, roundsRestants: restants, expire: restants === 0 };
}

/**
 * Bâton de Null (Null Rod, IPG p. 79) contre une cible avec un Seuil Warp : la touche gagne
 * Rend (X) avec X = Charge Warp actuelle de la cible ; la première fois où le bâton touche un
 * psyker dans la journée, celui-ci fait un test de Maîtrise psychique Difficile (-10) ou subit
 * les Périls du Warp (p. 165-166 : 1d100 + 10 x points au-delà du Seuil Warp).
 */
export function resoudreNullRodSurPsyker({ cible, premiereFoisDuJour = false }, des) {
  if (!cible) throw new RangeError('resoudreNullRodSurPsyker exige params.cible.');
  const desN = normaliserDes(des);
  const charge = Number(cible.chargeWarp ?? 0) || 0;
  const rend = charge; // p. 79 : Rend (X), X = Charge Warp actuelle de la cible
  let test = null, perils = null, cible2 = { ...cible };
  if (premiereFoisDuJour === true) {
    const seuil = seuilDe(cible, 'Maîtrise psychique', 'FM');
    const jet = d100(desN, { id: cible.id, competence: 'Maîtrise psychique', motif: 'null-rod' });
    test = prevoirTest({ seuil, jet, difficulte: 'difficile', kind: 'test', bonusDR: drFocusPsy(cible) }); // p. 79 : Difficult (-10) ; Focus psy, Core p. 150
    if (!test.reussi) {
      const excedent = Math.max(0, charge - seuilWarpDe(cible)); // p. 166 : +10 au jet de Périls par point au-delà du Seuil
      perils = resoudrePerilsWarpInterne(cible, excedent, desN);
      cible2 = perils.acteur;
    }
  }
  return { rend, premiereFoisDuJour: premiereFoisDuJour === true, test, reussi: test ? test.reussi : null, perils, cible: cible2, page: 79 };
}

/**
 * Soul-ground (talent Psyber du familier, IPG p. 108) : en fin de tour, le maître perd
 * 1 Charge Warp, sans jamais descendre sous le plancher des pouvoirs soutenus (p. 162).
 */
export function soulGroundFinDeTour(acteur) {
  if (!acteur) throw new RangeError('soulGroundFinDeTour exige un acteur.');
  const charge = Number(acteur.chargeWarp ?? 0) || 0;
  const plancher = plancherWarpSoutenu(acteur.soutenus ?? []);
  const nouvelle = Math.max(plancher, charge - 1); // p. 108 : la Charge des pouvoirs soutenus ne peut pas être retirée
  return { acteur: { ...acteur, chargeWarp: nouvelle }, perte: charge - nouvelle, plancher, page: 108 };
}

/**
 * Warp Buffer (talent Psyber du familier, IPG p. 108) : si le maître doit lancer sur la table
 * des Périls du Warp (p. 165), le Psyber-Familier peut être désigné comme cible des RÉSULTATS
 * à la place. Le jet est 1d100 + 10 x `excedent` (p. 166, repli sur `maitre.perilsEnAttente.excedent`),
 * mais la procédure des Périls (p. 166) reste celle du maître : Charge Warp remise à 0, pouvoirs
 * soutenus terminés, attente levée. Seuls les résultats de la table (Corruption, états, dégâts)
 * frappent le familier.
 */
export function appliquerWarpBuffer({ maitre, familier, excedent = null }, des) {
  const desN = normaliserDes(des);
  const ex = Number(excedent ?? maitre?.perilsEnAttente?.excedent ?? 0) || 0; // p. 166 : +10 par point au-delà du Seuil
  const jet = d100(desN, { id: maitre?.id ?? familier?.id ?? null, motif: 'perils-warp', cible: 'familier', excedent: ex });
  const total = jet + 10 * ex; // p. 166
  const entree = consulterPerils(total);
  // p. 166 : la procédure des Périls s'applique au maître (Charge Warp à 0, soutiens terminés, attente levée)
  const eveil = surcroitEveilPsychique(maitre); // p. 223 : c'est le maître qui lance sur la table
  const maitre2 = { ...(maitre ?? {}), ...(eveil ? { corruption: (Number(maitre.corruption ?? 0) || 0) + eveil } : {}), chargeWarp: 0, soutenus: [], perilsEnAttente: null };
  // p. 108 : seuls les résultats de la table sont désignés sur le familier
  let fam2 = { ...(familier ?? {}), corruption: (Number(familier?.corruption ?? 0) || 0) + entree.corruption }; // p. 166
  fam2 = appliquerEtats(fam2, entree.etats ?? []);
  return { maitre: maitre2, familier: fam2, jet, total, excedent: ex, entree, redirigeSurFamilier: true, page: 108 };
}

// ---------------------------------------------------------------------------
// Pouvoirs soutenus (p. 162)
// ---------------------------------------------------------------------------

/** Enregistre un pouvoir soutenu (durée 'Sustained') : plancher de Charge Warp tant qu'il dure, p. 162. */
export function soutenirPouvoir(acteur, pouvoir) {
  if (!acteur || !pouvoir) throw new RangeError('soutenirPouvoir exige acteur et pouvoir.');
  const soutenus = [...(acteur.soutenus ?? []), { ...pouvoir, soutenu: true }];
  return { acteur: { ...acteur, soutenus }, pouvoir };
}

/** Met fin à un pouvoir soutenu (ou à tous si `pouvoirId` est omis), p. 162. */
export function cesserSoutien(acteur, pouvoirId) {
  if (!acteur) throw new RangeError('cesserSoutien exige un acteur.');
  const soutenus = pouvoirId === undefined || pouvoirId === null
    ? []
    : (acteur.soutenus ?? []).filter(s => s.id !== pouvoirId);
  return { acteur: { ...acteur, soutenus } };
}

// ---------------------------------------------------------------------------
// Purgation (p. 163-164)
// ---------------------------------------------------------------------------

/**
 * Purgation (p. 163-164). Action : test de Discipline (Psychique) (+0), avec les
 * `avantages`/`desavantages` transmis au test (p. 189 ; `optionId` pour valider le choix
 * d'inversion du MJ).
 * - Succès : retire jusqu'à BFM + DR de Charge Warp, sans jamais descendre sous le plancher des
 *   pouvoirs soutenus ni sous 0 ; puis 1d100 sur la table des Phénomènes (p. 164) avec +10 au
 *   résultat par Charge Warp retirée (p. 163). 101-125 : relance ; 126+ : Périls du Warp.
 * - Échec : aucune Charge retirée, pas de jet de Phénomènes (p. 163).
 * - Hors combat (`horsCombat: true`, p. 163) : aucun test, la Charge retombe au plancher soutenu
 *   et un seul jet de Phénomènes, sans modificateur.
 * - Options IPG facultatives (absentes = comportement p. 163 inchangé) :
 *   - `purgationAide: 1` : Avantage au test de Purgation (talent Psyber du familier, p. 108) ; le
 *     familier subit 1 blessure par Charge Warp dissipée (`blessuresFamilier = retrait`, p. 108) ;
 *   - `purgationAide: 2` : Avantage aussi au jet de Phénomènes, avant le +10 x retrait (p. 108) ;
 *   - `subtlePsyker: true` : -10 au jet de Phénomènes (total ramené à 1 minimum, p. 67) ;
 *   - `consecratedScroll: true` + `relanceScrollSur: 'phenomenes'|'perils'` (défaut 'phenomenes') :
 *     le Rouleau consacré permet de relancer UNE SEULE fois le jet désigné (p. 95), AU CHOIX du
 *     porteur après lecture du premier résultat. `relancerScroll: true` -> relance (le second jet
 *     est retenu, les deux jets sont rendus dans `relanceScroll`, rouleau détruit :
 *     `scrollConsomme`) ; `relancerScroll: false` -> premier jet retenu, rouleau intact
 *     (`relanceScroll: null`, `scrollConsomme: false`) ; `relancerScroll` absent -> arrêt juste
 *     après le premier jet du jet désigné, rien n'est appliqué, et retour de
 *     `{ enAttenteRelanceScroll: true, jetScroll, motif, acteur }` (acteur inchangé) : le caller
 *     rejoue le même appel avec les mêmes dés et son choix (`relancerScroll`).
 * Hors combat, aucune blessure de familier : pas de test de Purgation hors combat (p. 163), donc
 * l'aide du familier (p. 108) ne s'applique pas.
 */
export function purgerWarp(acteur, { horsCombat = false, optionId, avantages = [], desavantages = [], purgationAide = 0, subtlePsyker = false, consecratedScroll = false, relanceScrollSur = 'phenomenes', relancerScroll } = {}, des) {
  if (!acteur) throw new RangeError('purgerWarp exige un acteur.');
  if (relanceScrollSur !== 'phenomenes' && relanceScrollSur !== 'perils') {
    throw new RangeError(`relanceScrollSur inconnu : ${relanceScrollSur} (attendu : 'phenomenes' ou 'perils', p. 95)`);
  }
  const desN = normaliserDes(des);
  const rangAide = Number(purgationAide) || 0;
  const av = rangAide >= 1 ? [...avantages, 'purgation-aide'] : [...avantages]; // p. 108 : Avantage au test de Purgation
  const optsPhenomenes = {
    avantagePhenomenes: rangAide >= 2, // p. 108 : 2e rang -> Avantage aussi au jet de Phénomènes
    subtlePsyker: subtlePsyker === true, // p. 67 : -10 au jet de Phénomènes
    consecratedScroll: consecratedScroll === true, // p. 95 : rouleau disponible
    relanceScrollSur, // p. 95 : jet désigné pour l'unique relance
    relancerScroll // p. 95 : choix du porteur (undefined = en attente, true = relancer, false = garder)
  };
  const charge = Number(acteur.chargeWarp ?? 0) || 0;
  const plancher = plancherWarpSoutenu(acteur.soutenus ?? []);
  if (horsCombat) {
    const retrait = Math.max(0, charge - plancher); // p. 163 : hors stress, on retire toute la Charge (plancher soutenu excepté)
    let acteur2 = { ...acteur, chargeWarp: charge - retrait }; // comme en combat : jamais au-dessus de la charge actuelle
    const jet = d100(desN, { id: acteur.id, motif: 'phenomenes-psychiques', horsCombat: true });
    const res = resoudrePhenomenes(acteur2, jet, 0, desN, optsPhenomenes); // un seul jet, sans modificateur, p. 163
    if (res.enAttenteRelanceScroll) {
      // p. 95 : le porteur choisit de relancer ou non après lecture du premier jet -> rien n'est appliqué
      return { enAttenteRelanceScroll: true, jetScroll: res.jetScroll, motif: res.motif, acteur };
    }
    acteur2 = res.acteur;
    return {
      enAttenteInversion: false, acteur: acteur2, reussi: true, horsCombat: true, retrait, chargeWarp: acteur2.chargeWarp, test: null,
      phenomenes: res.phenomenes, perils: res.perils, relanceScroll: res.relanceScroll ?? null,
      blessuresFamilier: 0, // p. 163 : pas de test de Purgation hors combat -> l'aide du familier (p. 108) ne s'applique pas
      scrollConsomme: res.scrollConsomme === true
    };
  }
  const competence = 'Discipline (Psychique)';
  const seuil = seuilDe(acteur, competence, 'FM');
  const jet = d100(desN, { id: acteur.id, competence, motif: 'purgation' });
  let ap = prevoirTest({ seuil, jet, difficulte: 'intermediaire', kind: 'test', avantages: av, desavantages }); // Challenging (+0), p. 163
  if (ap.choixRequis) {
    if (optionId) ap = selectionnerOptionTest(ap, optionId); // p. 189 : le MJ a choisi l'inversion
    else return { enAttenteInversion: true, apercu: ap, acteur };
  }
  if (!ap.reussi) {
    return { enAttenteInversion: false, acteur, reussi: false, test: ap, retrait: 0, chargeWarp: charge, phenomenes: [], perils: null, blessuresFamilier: 0, scrollConsomme: false }; // p. 163 : échec -> rien
  }
  const bfm = bonusCarac(acteur.carac?.FM);
  const retrait = Math.min(bfm + ap.dr, Math.max(0, charge - plancher)); // p. 163 : BFM + DR, plancher soutenu et 0 respectés
  let acteur2 = { ...acteur, chargeWarp: charge - retrait };
  const jetP = d100(desN, { id: acteur.id, motif: 'phenomenes-psychiques' });
  const res = resoudrePhenomenes(acteur2, jetP, 10 * retrait, desN, optsPhenomenes); // p. 163 : +10 par Charge Warp retirée
  if (res.enAttenteRelanceScroll) {
    // p. 95 : le porteur choisit de relancer ou non après lecture du premier jet -> rien n'est appliqué
    return { enAttenteRelanceScroll: true, jetScroll: res.jetScroll, motif: res.motif, acteur };
  }
  acteur2 = res.acteur;
  return {
    enAttenteInversion: false, acteur: acteur2, reussi: true, test: ap, retrait, chargeWarp: acteur2.chargeWarp,
    phenomenes: res.phenomenes, perils: res.perils, relanceScroll: res.relanceScroll ?? null,
    blessuresFamilier: rangAide >= 1 ? retrait : 0, // p. 108 : 1 blessure du familier par Charge dissipée
    scrollConsomme: res.scrollConsomme === true
  };
}

/**
 * Relance éventuelle des Phénomènes (101-125, p. 164) puis délégation à 126+ (Périls, p. 164-165).
 * p. 164 « Perforation psychique » : dès qu'un jet tombe en 101-125, on relance en ignorant
 * tous les résultats 101+ (y compris 126+ : jamais de Périls depuis 101-125) et on applique
 * les effets standard ET persistant du résultat final (`persistant: true`). Si le modificateur
 * est >= 100, aucune relance ne peut passer sous 101 : on relance alors sans modificateur pour
 * garantir un résultat 11-100.
 */
function resoudrePhenomenes(acteur, jet, modificateur, desN, opts = {}) {
  const phenomenes = [];
  let jetRetenu = jet;
  let avantagePhenomenes = null;
  if (opts.avantagePhenomenes) {
    // p. 108 (Purgation Aide, 2e rang) : Avantage au jet de Phénomènes -> on retient le meilleur des deux lectures (p. 189)
    const inverse = inverserJet(jet);
    avantagePhenomenes = { jet, inverse, jetRetenu: Math.min(jet, inverse) };
    jetRetenu = Math.min(jet, inverse);
  }
  let relanceScroll = null;
  // p. 95 : le Rouleau consacré permet de relancer UNE SEULE fois le jet désigné
  // (`relanceScrollSur`), au choix du porteur après lecture du premier résultat.
  if (opts.consecratedScroll && opts.relanceScrollSur !== 'perils') {
    if (opts.relancerScroll === undefined) {
      // p. 95 : choix du porteur requis -> arrêt après le premier jet, rien n'est appliqué
      return { acteur, enAttenteRelanceScroll: true, jetScroll: jetRetenu, motif: 'phenomenes' };
    }
    if (opts.relancerScroll === true) {
      // p. 95 : relance choisie -> le second jet est retenu, le rouleau est détruit
      const jet2 = d100(desN, { id: acteur.id, motif: 'phenomenes-psychiques', relanceScroll: true });
      relanceScroll = { jet: jetRetenu, jetRelance: jet2 };
      jetRetenu = jet2;
    }
    // relancerScroll === false : premier jet retenu, rouleau intact
  }
  // p. 67 (Subtle Psyker) : -10 au jet de Phénomènes ; le total est ramené à 1 minimum (la table commence à 01)
  const mod = (Number(modificateur) || 0) + (opts.subtlePsyker ? -10 : 0);
  let entree = consulterPhenomene(Math.max(1, jetRetenu + mod));
  if (entree.id === 'perforation-psychique') { // p. 164 : relancer en ignorant tous les 101+
    phenomenes.push(entree);
    const modRelance = mod >= 100 ? 0 : mod; // mod >= 100 : relancer sans modificateur
    let relances = 0;
    do {
      entree = consulterPhenomene(Math.max(1, d100(desN, { id: acteur.id, motif: 'phenomenes-psychiques' }) + modRelance));
      relances += 1;
    } while (entree.min >= 101 && relances < 5); // ignorer 101-125 et 126+
    if (entree.min >= 101) { // sécurité : retombe sans modificateur pour garantir un résultat 11-100
      entree = consulterPhenomene(Math.max(1, d100(desN, { id: acteur.id, motif: 'phenomenes-psychiques' })));
    }
    entree = { ...entree, persistant: true }; // p. 164 : les deux effets, standard et persistant, s'appliquent
  }
  phenomenes.push(entree);
  let perils = null;
  let acteur2 = acteur;
  if (entree.id === 'perils-du-warp') { // p. 164 : Périls comme si le test de contrôle était raté (p. 166)
    const excedent = Math.max(0, (Number(acteur.chargeWarp ?? 0) || 0) - seuilWarpDe(acteur));
    // p. 95 : une seule relance par rouleau — si elle a déjà servi sur les Phénomènes, les Périls ne sont pas relancés
    perils = resoudrePerilsWarpInterne(acteur, excedent, desN, {
      consecratedScroll: opts.consecratedScroll === true && opts.relanceScrollSur === 'perils',
      relancerScroll: opts.relancerScroll
    });
    if (perils.enAttenteRelanceScroll) {
      // p. 95 : choix du porteur requis sur le jet de Périls désigné -> rien n'est appliqué
      return { acteur, enAttenteRelanceScroll: true, jetScroll: perils.jetScroll, motif: 'perils' };
    }
    acteur2 = perils.acteur;
  }
  return { acteur: acteur2, phenomenes, perils, avantagePhenomenes, relanceScroll, scrollConsomme: relanceScroll !== null || (perils?.relanceScroll ?? null) !== null };
}

// ---------------------------------------------------------------------------
// Dépassement du Seuil Warp en fin de tour (p. 166) et Périls du Warp (p. 163, 165)
// ---------------------------------------------------------------------------

/**
 * Fin de tour (p. 166) : si Charge Warp > Seuil Warp, test de Maîtrise psychique (+0), avec les
 * `avantages`/`desavantages` transmis au test (p. 189).
 * - Succès : la Charge est contenue, les pouvoirs soutenus deviennent Overt (p. 166).
 * - Échec : marque `perilsEnAttente = { excedent }` sur l’acteur pour le début du prochain tour.
 */
export function verifierDepassementWarp(acteur, des, { avantages = [], desavantages = [], optionId = null } = {}) {
  if (!acteur) throw new RangeError('verifierDepassementWarp exige un acteur.');
  const desN = normaliserDes(des);
  const charge = Number(acteur.chargeWarp ?? 0) || 0;
  const seuil = seuilWarpDe(acteur);
  if (charge <= seuil) return { enAttenteInversion: false, acteur, depasse: false, reussi: null, test: null, perilsEnAttente: null };
  const competence = 'Maîtrise psychique';
  const seuilTest = seuilDe(acteur, competence, 'FM');
  const jet = d100(desN, { id: acteur.id, competence, motif: 'controle-warp' });
  let ap = prevoirTest({ seuil: seuilTest, jet, difficulte: 'intermediaire', kind: 'test', avantages, desavantages, bonusDR: drFocusPsy(acteur) }); // Challenging (+0), p. 166 ; Focus psy, p. 150
  if (ap.choixRequis) {
    if (optionId) {
      ap = selectionnerOptionTest(ap, optionId); // p. 189 : le MJ a choisi l'inversion (VERIF-I10)
    } else {
      return { enAttenteInversion: true, apercu: ap, acteur, depasse: true };
    }
  }
  if (ap.reussi) {
    // p. 166 : le pouvoir à peine contenu devient évident, les pouvoirs soutenus deviennent Overt
    const soutenus = (acteur.soutenus ?? []).map(s => ({ ...s, overt: true }));
    return { enAttenteInversion: false, acteur: { ...acteur, soutenus }, depasse: true, reussi: true, test: ap, overt: true, perilsEnAttente: null };
  }
  const excedent = charge - seuil; // p. 166 : +10 au jet de Périls par point de Charge au-delà du Seuil
  return {
    enAttenteInversion: false,
    acteur: { ...acteur, perilsEnAttente: { excedent } },
    depasse: true,
    reussi: false,
    test: ap,
    perilsEnAttente: { excedent }
  };
}

/**
 * Résout les Périls du Warp (p. 165-166) : 1d100 + 10 × excédent (par défaut celui de
 * `perilsEnAttente`), consultation de la table p. 165, Corruption appliquée, Charge Warp
 * remise à 0 et pouvoirs soutenus terminés (p. 162, 166).
 * `params.consecratedScroll: true` (p. 95) : le Rouleau consacré permet de relancer UNE SEULE
 * fois ce jet de Périls, au choix du porteur après lecture du premier résultat :
 * `params.relancerScroll: true` -> relance (le second jet est retenu, les deux jets sont rendus
 * dans `relanceScroll`, rouleau détruit : `scrollConsomme`) ; `params.relancerScroll: false` ->
 * premier jet retenu, rouleau intact ; `params.relancerScroll` absent -> arrêt juste après le
 * premier jet, rien n'est appliqué, et retour de
 * `{ enAttenteRelanceScroll: true, jetScroll, motif: 'perils', acteur }` (acteur inchangé) :
 * le caller rejoue le même appel avec les mêmes dés et son choix.
 */
export function resoudrePerilsWarp(acteur, params = {}, des) {
  if (!acteur) throw new RangeError('resoudrePerilsWarp exige un acteur.');
  const desN = normaliserDes(des);
  const excedent = Number(params.excedent ?? acteur.perilsEnAttente?.excedent ?? 0) || 0;
  // p. 95 : Rouleau consacré -> relance au choix du porteur (`params.relancerScroll`)
  const res = resoudrePerilsWarpInterne(acteur, excedent, desN, { consecratedScroll: params.consecratedScroll === true, relancerScroll: params.relancerScroll });
  if (res.enAttenteRelanceScroll) {
    // p. 95 : le porteur choisit de relancer ou non après lecture du premier jet -> rien n'est appliqué
    return { enAttenteRelanceScroll: true, jetScroll: res.jetScroll, motif: 'perils', acteur };
  }
  return { ...res, scrollConsomme: res.relanceScroll !== null };
}

function resoudrePerilsWarpInterne(acteur, excedent, desN, opts = {}) {
  let jet = d100(desN, { id: acteur.id, motif: 'perils-warp', excedent }); // p. 165
  let relanceScroll = null;
  if (opts.consecratedScroll) {
    // p. 95 : Rouleau consacré -> le porteur choisit de relancer une fois ce jet
    if (opts.relancerScroll === undefined) {
      // p. 95 : choix du porteur requis -> arrêt après le premier jet, rien n'est appliqué
      return { acteur, jet, total: null, excedent, entree: null, relanceScroll: null, enAttenteRelanceScroll: true, jetScroll: jet };
    }
    if (opts.relancerScroll === true) {
      // p. 95 : relance choisie -> le second jet est retenu, le rouleau est détruit
      const jet2 = d100(desN, { id: acteur.id, motif: 'perils-warp', relanceScroll: true, excedent });
      relanceScroll = { jet, jetRelance: jet2 };
      jet = jet2;
    }
    // relancerScroll === false : premier jet retenu, rouleau intact
  }
  const total = jet + 10 * excedent; // p. 166 : +10 par point de Charge au-delà du Seuil
  const entree = consulterPerils(total);
  let acteur2 = {
    ...acteur,
    corruption: (Number(acteur.corruption ?? 0) || 0) + entree.corruption + surcroitEveilPsychique(acteur), // p. 166 : Corruption indiquée par la table ; p. 223 : Éveil psychique
    chargeWarp: 0, // p. 166 : la Charge Warp retombe à 0
    soutenus: [], // p. 162 : tous les pouvoirs soutenus prennent fin immédiatement
    perilsEnAttente: null
  };
  acteur2 = appliquerEtats(acteur2, entree.etats ?? []);
  return { acteur: acteur2, jet, total, excedent, entree, relanceScroll };
}

// ---------------------------------------------------------------------------
// Effets Warp directs et attaques de Daemonhost (IGG p. 83, 172)
// ---------------------------------------------------------------------------

/**
 * Déclenche un effet direct du Warp (IGG p. 83, 172) : un seul 1d100 sur la table demandée,
 * sans test de contrôle intermédiaire.
 * params : `{ acteur, table = 'phenomenes', modificateur = 0, excedent = 0 }` ; `des` en second
 * argument.
 *
 * - `table: 'phenomenes'` -> 1d100 (motif 'phenomenes-psychiques') sur `TABLE_PHENOMENES_PSYCHIQUES`
 *   (p. 164), avec `modificateur` ajouté au jet (règles de relance 101-125 / délégation 126+ de la
 *   table p. 164 appliquées) : utilisé pour la blessure critique « Conduit to the Warp » du
 *   Daemonhost (IGG p. 172) et les maladresses de la Liaison d'un démon (IGG p. 83).
 * - `table: 'perils'` -> 1d100 (motif 'perils-warp') sur `TABLE_PERILS_WARP` (p. 165) avec
 *   `total = jet + 10 x excedent` (p. 166) : utilisé pour la mort du Daemonhost (IGG p. 172) et
 *   les maladresses de la Liaison (IGG p. 83). La procédure des Périls s'applique (Corruption de
 *   la table, Charge Warp remise à 0, soutiens terminés, p. 162, 166).
 */
export function declencherEffetWarpDirect({ acteur, table = 'phenomenes', modificateur = 0, excedent = 0 } = {}, des) {
  if (!acteur) throw new RangeError('declencherEffetWarpDirect exige params.acteur.');
  const desN = normaliserDes(des);
  if (table === 'phenomenes') {
    const jet = d100(desN, { id: acteur.id, motif: 'phenomenes-psychiques', source: 'effet-warp-direct' }); // IGG p. 172 / 83
    const res = resoudrePhenomenes(acteur, jet, Number(modificateur) || 0, desN);
    return {
      enAttenteInversion: false,
      acteur: res.acteur, table, jet, modificateur: Number(modificateur) || 0,
      phenomenes: res.phenomenes, perils: res.perils, page: 164
    };
  }
  if (table === 'perils') {
    const res = resoudrePerilsWarpInterne(acteur, Number(excedent) || 0, desN); // 1d100 motif 'perils-warp', total = jet + 10 x excedent (p. 166)
    return {
      enAttenteInversion: false,
      acteur: res.acteur, table, jet: res.jet, total: res.total, excedent: res.excedent,
      entree: res.entree, phenomenes: null, perils: { jet: res.jet, total: res.total, excedent: res.excedent, entree: res.entree },
      page: 165
    };
  }
  throw new RangeError(`table inconnue : ${table} (attendu 'phenomenes' ou 'perils', IGG p. 83, 172)`);
}

/**
 * Oppose une attaque de Daemonhost (IGG p. 172) par « Deny the Witch! » (Core p. 163).
 * params : `{ attaque, abjurations = [] }` — fonction pure, aucun dé.
 *
 * - `attaque` : `{ id: 'regard-impie' | 'poigne-warp', seuil = 60, jet | dr, ... }` —
 *   Regard impie (Unholy Gaze) : Maîtrise psychique (Télékinésie) 60, 3 + DR dégâts, portée
 *   moyenne, Inflige (Effrayé) ; Poigne du Warp (Warp Grasp) : 60, 5 + DR dégâts, portée
 *   immédiate, Inflige (À terre) (p. 172). Le DR de l'attaque se lit dans `attaque.dr`, ou se
 *   calcule depuis `attaque.jet` contre `attaque.seuil` (Intermédiaire +0). Les dégâts
 *   « 3/5 + DR » de p. 172 supposent un test opposé : l'attaque est un pouvoir psychique
 *   contraire, opposable par « Deny the Witch! » comme tout autre pouvoir (note p. 172).
 * - `abjurations` : DR bruts des tests « Deny the Witch! » (résultats d'`abjurerSorcier`) ;
 *   chaque +DR réduit le DR de l'attaque de 1, avec une pénalité cumulée de -1 DR à partir de
 *   la 2e tentative contre la même attaque (Core p. 163).
 * - Issue de l'attaque (comme toute abjuration, c'est un ajustement du test d'attaque,
 *   p. 163, 187) : DR net >= 0 -> l'attaque touche (DR net 0 = réussite marginale, p. 187),
 *   dégâts = base + DR net et l'état est infligé ; DR net < 0 -> aucune touche, 0 dégât.
 *   Si l'abjuration a fait passer une attaque réussie (DR > 0) sous 0, elle est « abjurée »
 *   (`abjure: true`) ; si l'attaque était déjà ratée de elle-même (DR < 0 sans abjuration
 *   efficace), elle est « ratée » (`ratee: true`).
 */
export function opposerAttaqueDaemonhost({ attaque, abjurations = [] } = {}) {
  if (!attaque) throw new RangeError('opposerAttaqueDaemonhost exige params.attaque.');
  const id = String(attaque.id ?? '').toLowerCase();
  const defauts = {
    'regard-impie': { nom: 'Regard impie', degatsBase: 3, portee: 'moyenne', etat: { id: 'effraye', libelle: 'Effrayé' } },
    'poigne-warp': { nom: 'Poigne du Warp', degatsBase: 5, portee: 'immediate', etat: { id: 'a-terre', libelle: 'À terre' } }
  };
  const def = defauts[id] ?? { nom: attaque.nom ?? id, degatsBase: Number(attaque.degatsBase ?? 0) || 0, portee: attaque.portee ?? null, etat: attaque.etat ?? null };
  const seuil = Number(attaque.seuil ?? 60); // p. 172 : Maîtrise psychique (Télékinésie) 60
  let dr;
  if (attaque.dr !== undefined && attaque.dr !== null && Number.isFinite(Number(attaque.dr))) {
    dr = Number(attaque.dr);
  } else {
    if (attaque.jet === undefined || attaque.jet === null) throw new RangeError('opposerAttaqueDaemonhost exige attaque.dr ou attaque.jet (p. 172).');
    const ap = prevoirTest({ seuil, jet: normaliserJet(attaque.jet), difficulte: 'intermediaire', kind: 'test' });
    dr = ap.dr;
  }
  // Core p. 163 : 1re tentative normale, puis -1 DR cumulé par tentative suivante
  let reduction = 0;
  const detail = (abjurations ?? []).map((a, i) => {
    const drA = typeof a === 'number' ? a : Number(a?.dr ?? 0);
    const penalite = i; // -1 DR dès la 2e tentative (i = 1), -2 à la 3e, etc.
    const applique = Math.max(0, drA - penalite);
    reduction += applique;
    return { tentative: i + 1, dr: drA, penalite, applique };
  });
  const drNet = dr - reduction;
  // p. 163 + p. 187 : l'abjuration ajuste le test d'attaque ; DR net 0 = réussite marginale (touche)
  const touche = drNet >= 0;
  const abjure = touche ? false : (reduction > 0 && dr >= 0); // abjuration a fait échouer une attaque qui aurait touché (DR 0 = réussite marginale, p. 187)
  const ratee = touche ? false : !abjure; // l'attaque était déjà ratée de elle-même
  const degats = touche ? Math.max(0, def.degatsBase + drNet) : 0;
  return {
    attaque: { id, nom: def.nom, seuil, dr, degatsBase: def.degatsBase, portee: def.portee, etat: def.etat },
    abjurations: detail,
    reduction,
    drNet,
    touche,
    abjure,
    ratee,
    degats,
    etatSubi: touche ? def.etat : null,
    page: 172
  };
}
