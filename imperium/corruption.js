/**
 * Imperium Maledictum : moteur Corruption et Technologie corrompue.
 * - Core Book p. 220-225 : Destin (Brûler 1 Destin « Forger son âme » p. 220), expositions à la
 *   Corruption et test de résistance (p. 221), tables Mutations (p. 222) et Malignités (p. 223),
 *   Dissolution et Limite de l'âme (p. 224, Chaos Spawn p. 345), Absolution (p. 225).
 * - Adeptus Mechanicus Player's Guide (PL) : data-tether noosphérique (p. 97), Rites binaires
 *   (p. 122-124), Tech Fumbles (p. 125), Corruption technologique et réduction Tech-Adept
 *   (p. 126-127), Périls de la Technologie (p. 128), Noosphère (p. 129-131).
 *
 * Module pur : aucun accès au DOM, aucun hasard implicite. Tous les dés passent par le
 * fournisseur injecté `des = { d100(meta), lancer(expression, meta) }` (ou directement une
 * fonction `rng` -> [0, 1[), avec un `meta.motif` explicite pour chaque jet : 'resistance-corruption',
 * 'test-seuil-corruption', 'dissolution-type', 'table-mutation', 'table-malignite',
 * 'table-peril-technologie', 'rite-binaire', 'tech-fumble', 'connexion-noosphere',
 * 'duel-noospherique'.
 *
 * Seul import autorisé : ./regles.js. Page PDF = page imprimée, citée en commentaire.
 * Yards = mètres, même valeur sans conversion. Un champ facultatif absent se lit comme vide au
 * point de lecture (ex. `acteur.corruption` absent -> 0). Aucune donnée d'entrée n'est mutée :
 * chaque fonction retourne de nouveaux objets.
 *
 * Acteur (profil) : `{ id, carac: { FM, E, ... }, competences: { 'Discipline': 50, ... },
 * corruption, mutations: [id], malignites: [id], perilsTech: [id], augmetiques: [id | { id, nom }] }`.
 */
import { bonusCarac, normaliserJet, normaliserLancer, prevoirTest, selectionnerOptionTest, resoudreTestOppose, lancerExpression, OPTIONS_REGLES_DEFAUT, possedeTalent, apportTestEtendu, testEtenduEchoue } from './regles.js';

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

/** Seuil d'un test de compétence (p. 92, 316) : compétence, compétence parente, puis caractéristique de repli. */
function seuilDe(acteur, competence, caracFallback = 'FM') {
  const c = acteur?.competences ?? {};
  if (c[competence] !== null && c[competence] !== undefined) return Number(c[competence]);
  const m = String(competence).match(/^(.+)\s*\((.+)\)$/);
  if (m && c[m[1].trim()] !== null && c[m[1].trim()] !== undefined) return Number(c[m[1].trim()]);
  return Number(acteur?.carac?.[caracFallback] ?? 0);
}

/** Maladresse d'un test non-combat (p. 188, 213) : 99-00, ou double (11, 22, ... 100) en échec. */
function estMaladresse(ap) {
  const jet = ap.jet;
  const double = jet === 100 || jet % 11 === 0; // p. 213
  // p. 188 : 99-00 est toujours une maladresse (maladresseAuto fourni par regles.js)
  const auto = ap.maladresseAuto ?? jet >= 99;
  return auto || (double && !ap.reussi);
}

/** Caractéristique de repli d'après la compétence parente (p. 92 : Endurance -> E, Tech -> Int, Erudition -> Int, Discipline -> FM). */
function caracFallbackDe(competence) {
  const c = String(competence ?? '');
  if (/^Endurance/.test(c)) return 'E';
  if (/^(Tech|Erudition)/.test(c)) return 'Int';
  return 'FM';
}

// ---------------------------------------------------------------------------
// Constantes et tables
// ---------------------------------------------------------------------------

/**
 * Gravité d'une exposition à la Corruption (Core p. 221 ; PL p. 127) :
 * mineure = 1, modérée = 2, majeure = 4 points de Corruption.
 */
export const EXPOSITIONS_CORRUPTION = Object.freeze({ mineure: 1, moderee: 2, majeure: 4 });

/** Ordre des gravités pour la réduction Tech-Adept (PL p. 126). */
const NIVEAUX_EXPOSITION = Object.freeze(['aucune', 'mineure', 'moderee', 'majeure']);

/**
 * Table des Mutations (Core p. 222), d100 01-05 à 96-00.
 * `resume` = paraphrase courte en français ; ne jamais recopier le texte du livre.
 */
export const TABLE_MUTATIONS = Object.freeze([
  Object.freeze({ min: 1, max: 5, id: 'marque-de-sorciere', nom: 'Marque de sorcière', resume: 'Une petite marque (dieu du Chaos ou étoile à huit branches) apparaît sur la peau ; la localisation se lance à la table des touches (p. 211).', page: 222 }),
  Object.freeze({ min: 6, max: 10, id: 'corps-deperissant', nom: 'Corps dépérissant', resume: 'Pâleur cadavérique et fonte musculaire : E diminuée de 10 en permanence et les progressions d’Athlétisme ou d’Endurance coûtent le double en XP.', page: 222 }),
  Object.freeze({ min: 11, max: 15, id: 'tentacule-cinglant', nom: 'Tentacule cinglant', resume: 'Un tentacule pousse (table des touches p. 211) ; sur un membre, il le remplace. Les attaques à mains nues avec le tentacule gagnent Allonge et Inflige (Entravé).', page: 222 }),
  Object.freeze({ min: 16, max: 20, id: 'beaute-inhumaine', nom: 'Beauté inhumaine', resume: '+10 en Soc tant que le visage est visible ; la peau ne se marque ni ne cicatrise jamais.', page: 222 }),
  Object.freeze({ min: 21, max: 25, id: 'peau-de-fer', nom: 'Peau de fer', resume: '+2 en armure sur toutes les localisations, mais Ag diminuée de 10 en permanence.', page: 222 }),
  Object.freeze({ min: 26, max: 30, id: 'bouche-supplementaire', nom: 'Bouche supplémentaire', resume: 'Une seconde bouche pousse (table des touches p. 211) ; elle agit seule, chuchotant et poussant des cris dans une langue inconnue.', page: 222 }),
  Object.freeze({ min: 31, max: 35, id: 'sang-ardent', nom: 'Sang ardent', resume: 'Les veines charrient de l’acide ou du goudron bouillant ; quand vous perdez des blessures ou subissez l’état Hémorragique, les créatures à Portée immédiate subissent autant de dégâts que de blessures perdues.', page: 222 }),
  Object.freeze({ min: 36, max: 40, id: 'ombre-vivante', nom: 'Ombre vivante', resume: 'Votre ombre ne suit pas vos mouvements et paraît immense ; dans l’obscurité, conviction inébranlable qu’elle fait quelque chose de terrible.', page: 222 }),
  Object.freeze({ min: 41, max: 45, id: 'brute-boursouflee', nom: 'Brute boursouflée', resume: 'Forme corpulente ou excessivement musclée : Avantage aux tests opposés d’Athlétisme.', page: 222 }),
  Object.freeze({ min: 46, max: 50, id: 'oeil-supplementaire', nom: 'Œil supplémentaire', resume: 'Un œil apparaît quelque part sur le corps (table des touches p. 211) ; regarder à travers lui équivaut à porter des photo-viseurs (p. 144).', page: 222 }),
  Object.freeze({ min: 51, max: 55, id: 'cornes-torsadees', nom: 'Cornes torsadées', resume: 'Des excroissances osseuses poussent sur la tête ; les attaques à mains nues avec les cornes ne sont pas Inefficaces.', page: 222 }),
  Object.freeze({ min: 56, max: 60, id: 'visage-demoniaque', nom: 'Visage démoniaque', resume: '-2 DR aux tests de Soc tant que le visage est visible, sauf Rapport (Intimidation) qui gagne +2 DR.', page: 222 }),
  Object.freeze({ min: 61, max: 65, id: 'jambes-digitigrades', nom: 'Jambes digitigrades', resume: 'Jambes tordues et fortement musclées : Avantage aux tests d’Athlétisme pour courir, sauter ou toute autre utilisation des jambes.', page: 222 }),
  Object.freeze({ min: 66, max: 70, id: 'plumes', nom: 'Plumes', resume: 'Des plumes poussent par plaques (deux lancers à la table des touches p. 211), de n’importe quelle couleur, éventuellement plusieurs couleurs.', page: 222 }),
  Object.freeze({ min: 71, max: 75, id: 'griffes-du-warp', nom: 'Griffes du Warp', resume: 'Les doigts se changent en griffes sombres et acérées : les attaques à mains nues perdent Inefficace et gagnent Déchirant (1).', page: 222 }),
  Object.freeze({ min: 76, max: 80, id: 'irregularite-photonique', nom: 'Irrégularité photonique', resume: 'Vous n’apparaissez plus dans les miroirs ni les surfaces réfléchissantes, ni sur les enregistrements vidéo en lumière visible.', page: 222 }),
  Object.freeze({ min: 81, max: 85, id: 'plaie-purulente', nom: 'Plaie purulente', resume: 'Une ancienne blessure critique est revenue et ne peut plus guérir : vous comptez toujours une blessure critique non traitée.', page: 222 }),
  Object.freeze({ min: 86, max: 90, id: 'langue-ballante', nom: 'Langue ballante', resume: 'La langue devient encombrante et sujette à des spasmes : -10 à tous les tests nécessitant la parole.', page: 222 }),
  Object.freeze({ min: 91, max: 95, id: 'chair-metal', nom: 'Chair-métal', resume: 'Armure et implants cybernétiques fusionnent avec la chair et peuvent se régénérer ; réparation au moyen d’Endurance, les réparations de Tech subissent un Désavantage ; impossible de changer d’armure ou d’en enfiler une.', page: 222 }),
  Object.freeze({ min: 96, max: 100, id: 'regeneration-du-warp', nom: 'Régénération du Warp', resume: 'Destin réduit à 0 définitivement et irrécupérable ; vous régénérez 1 blessure au début de chacun de vos tours et les membres perdus repoussent en 1 jour.', page: 222 })
]);

/**
 * Table des Malignités (Core p. 223), d100 01-05 à 96-00.
 */
export const TABLE_MALIGNITES = Object.freeze([
  Object.freeze({ min: 1, max: 5, id: 'coeur-noir', nom: 'Cœur noir', resume: 'Cruauté, froideur et vindicativité croissantes : à chaque gain de Corruption, vous en gagnez 1 de plus.', page: 223 }),
  Object.freeze({ min: 6, max: 10, id: 'envies-affreuses', nom: 'Envies affreuses', resume: 'Forte envie d’une substance non comestible ou socialement inacceptable ; plus d’une semaine sans la satisfaire et vous subissez l’état Exténué.', page: 223 }),
  Object.freeze({ min: 11, max: 15, id: 'obsession-devorante', nom: 'Obsession dévorante', resume: 'Obsession pour ce qui a causé la mutation ; en temps libre, test Difficile (-10) de Discipline pour entreprendre une entreprise.', page: 223 }),
  Object.freeze({ min: 16, max: 20, id: 'malchanceux', nom: 'Malchanceux', resume: 'À chaque dépense d’un point de Destin, lancez 1d10 : sur 7-10, le point est dépensé sans aucun effet.', page: 223 }),
  Object.freeze({ min: 21, max: 25, id: 'nausee-irrationnelle', nom: 'Nausée irrationnelle', resume: 'Répulsion pour quelque chose d’inoffensif (livres de prière, chérubins, rire humain, nourriture fraîche) ; à sa rencontre, état Sonné jusqu’à la fin de votre prochain tour.', page: 223 }),
  Object.freeze({ min: 26, max: 30, id: 'paranoia-inebranlable', nom: 'Paranoïa inébranlable', resume: 'Méfiance constante envers tous, même vos plus proches alliés : vous ne pouvez plus utiliser ni bénéficier de l’action Aider (p. 208).', page: 223 }),
  Object.freeze({ min: 31, max: 35, id: 'murmures-sombres', nom: 'Murmures sombres', resume: 'Des voix aliens et contre nature murmurent constamment à vos oreilles : Désavantage aux tests de Perception (Ouïe).', page: 223 }),
  Object.freeze({ min: 36, max: 40, id: 'souvenirs-fantomes', nom: 'Souvenirs fantômes', resume: 'Vous avez des souvenirs d’événements qui n’ont jamais eu lieu ; impossible de distinguer vos vrais souvenirs des faux.', page: 223 }),
  Object.freeze({ min: 41, max: 45, id: 'peur-irrationnelle', nom: 'Peur irrationnelle', resume: 'Horreur et répulsion pour une chose inoffensive choisie avec le MJ ; à sa rencontre, test Intermédiaire (+0) de Discipline (Peur) ou état Effrayé.', page: 223 }),
  Object.freeze({ min: 46, max: 50, id: 'absences', nom: 'Absences', resume: 'Pertes de connaissance inexpliquées : à chaque maladresse, test Intermédiaire (+0) d’Endurance (Résistance) ou état Neutralisé pendant 1d10 rounds (p. 357).', page: 223 }),
  Object.freeze({ min: 51, max: 55, id: 'fascination-morbide', nom: 'Fascination morbide', resume: 'Obsession pour le sang et les blessures : si quelqu’un de votre Zone, y compris vous-même, subit une blessure critique, test Intermédiaire (+0) de Discipline ou état Sonné jusqu’à la fin de votre prochain tour.', page: 223 }),
  Object.freeze({ min: 56, max: 60, id: 'rouages-dans-les-rouages', nom: 'Rouages dans les rouages', resume: 'Vous percevez tous les tics et signes révélateurs des désirs des mortels : Avantage à tous les tests d’Intuition (Humains).', page: 223 }),
  Object.freeze({ min: 61, max: 65, id: 'demangeaison-inextirpable', nom: 'Démangeaison inextirpable', resume: 'Sensation constante qu’une chose répugnante rampe sous votre peau.', page: 223 }),
  Object.freeze({ min: 66, max: 70, id: 'sens-du-warp', nom: 'Sens du Warp', resume: 'Les yeux fermés, vous voyez le frémissement de l’immaterium sous la réalité : +1 progression en Perception (Psyniscience), même sans le talent Psyker.', page: 223 }),
  Object.freeze({ min: 71, max: 75, id: 'les-yeux', nom: 'Les Yeux', resume: 'Chaque ombre semble grouiller d’yeux qui vous observent : test Difficile (-10) de Discipline (Peur) pour entrer dans l’ombre ou l’obscurité, sinon état Effrayé.', page: 223 }),
  Object.freeze({ min: 76, max: 80, id: 'regard-du-vide', nom: 'Regard du vide', resume: 'Les horreurs indicibles du vide scintillent dans vos yeux : les créatures qui croisent votre regard nu doivent réussir un test Intermédiaire (+0) de Discipline (Peur) ou être Effrayées par vous.', page: 223 }),
  Object.freeze({ min: 81, max: 85, id: 'gout-de-cendre', nom: 'Goût de cendre', resume: 'Tout ce que vous mangez a le goût de cendre, de sang ou d’os.', page: 223 }),
  Object.freeze({ min: 86, max: 90, id: 'propheties-sombres', nom: 'Prophéties sombres', resume: 'Une fois par jour, quand vous devriez subir une blessure critique à la suite d’une attaque, vous pouvez déclarer l’avoir pressentie : l’attaque est évitée sans dégâts, mais vous gagnez 1 Corruption.', page: 223 }),
  Object.freeze({ min: 91, max: 95, id: 'patron-du-warp', nom: 'Patron du Warp', resume: 'Une entité démoniaque s’intéresse à vous : +1 point de Destin, mais chaque dépense ou brûlure de Destin (p. 220) compte comme une Exposition mineure à la Corruption.', page: 223 }),
  Object.freeze({ min: 96, max: 100, id: 'eveil-psychique', nom: 'Éveil psychique', resume: 'Votre connexion au Warp s’est violemment ouverte : vous gagnez le talent Psyker (p. 114) et un pouvoir psychique mineur aléatoire (p. 160) ; à chaque jet à la table des Périls du Warp (p. 165), vous gagnez 1 Corruption de plus.', page: 223 })
]);

/**
 * Table des Tech Fumbles (PL p. 125), 1d100 : 1-7, 8-14, ... 96-00.
 */
export const TABLE_TECH_FUMBLES = Object.freeze([
  Object.freeze({ min: 1, max: 7, id: 'crissement-binharic', nom: 'Crissement binharic', resume: 'Le système émet un son audible de tous les personnages à Longue portée.', page: 125 }),
  Object.freeze({ min: 8, max: 14, id: 'defaut-augmetique', nom: 'Défaut augmétique', resume: 'Une décharge de la Force Motrice vous fait lâcher ce que vous teniez ; vos augmétiques cessent de fonctionner pendant 1 round.', page: 125 }),
  Object.freeze({ min: 15, max: 21, id: 'foi-ebranlee', nom: 'Foi ébranlée', resume: 'L’esprit de la machine se comporte de façon terrifiante : vous subissez l’état Effrayé.', page: 125 }),
  Object.freeze({ min: 22, max: 29, id: 'redemarrage-systeme', nom: 'Redémarrage du système', resume: 'L’esprit de la machine paraît épuisé : il faut arrêter l’appareil et le redémarrer avant qu’il ne fonctionne à nouveau, ce qui prend 1d10 rounds.', page: 125 }),
  Object.freeze({ min: 30, max: 36, id: 'fumee-de-deplaisir', nom: 'Fumée de déplaisir', resume: 'La machine émet une épaisse fumée : sa Zone devient légèrement voilée pendant 1d10 rounds.', page: 125 }),
  Object.freeze({ min: 37, max: 44, id: 'decharge-de-la-force-motrice', nom: 'Décharge de la Force Motrice', resume: 'La Force Motrice trace des arcs autour de vous, signe d’un esprit de machine blessé ou furieux : 1d5 dégâts à une localisation aléatoire (p. 211).', page: 125 }),
  Object.freeze({ min: 45, max: 52, id: 'force-motrice-immobilisee', nom: 'Force Motrice immobilisée', resume: 'Un arc de puissance traverse votre cœur (ou l’équivalent qui fait circuler vos fluides vitaux) : état Sonné (mineur).', page: 125 }),
  Object.freeze({ min: 53, max: 60, id: 'surchauffe-violente', nom: 'Surchauffe violente', resume: 'Le système prend feu : vous subissez l’état Enflammé.', page: 125 }),
  Object.freeze({ min: 61, max: 66, id: 'etincelles', nom: 'Étincelles', resume: 'La Force Motrice jaillit de la machine et remplit la Zone d’arcs de puissance dangereux : la Zone devient un danger mineur pendant 1d10 rounds.', page: 125 }),
  Object.freeze({ min: 67, max: 71, id: 'arret-augmetique', nom: 'Arrêt augmétique', resume: 'Un arc de Force Motrice vous traverse : tous vos augmétiques cessent de fonctionner pendant 1d10 rounds et l’un d’eux exige une réparation.', page: 125 }),
  Object.freeze({ min: 72, max: 80, id: 'fumee-toxique', nom: 'Fumée toxique', resume: 'La Zone de la machine devient fortement voilée et un danger mineur : d’épaisses vapeurs toxiques emplissent les poumons ou les appareils respiratoires des présents.', page: 125 }),
  Object.freeze({ min: 81, max: 90, id: 'la-chair-est-faible', nom: 'La Chair est faible', resume: 'Une décharge ou une chaleur venue de la machine brûle ce qui reste de votre chair : compte comme une Exposition mineure à la Corruption (p. 127).', page: 125 }),
  Object.freeze({ min: 91, max: 95, id: 'effondrement-du-systeme', nom: 'Effondrement du système', resume: 'Le système ou l’appareil auquel vous tentiez d’accéder s’arrête complètement : récitation de la Libation de l’Éveil (p. 123) pendant 1d10 minutes avant de pouvoir tenter de le redémarrer.', page: 125 }),
  Object.freeze({ min: 96, max: 100, id: 'defaillance-en-cascade', nom: 'Défaillance en cascade', resume: 'L’esprit de la machine s’emporte : l’appareil est cassé et doit être réparé, et tous les autres appareils de la Zone cessent brièvement de fonctionner pendant 1d10 rounds.', page: 125 })
]);

/**
 * Table des Périls de la Technologie (PL p. 128), d100 01-05 à 96-00.
 */
export const TABLE_PERILS_TECHNOLOGIE = Object.freeze([
  Object.freeze({ min: 1, max: 5, id: 'binaires-contamines', nom: 'Binaires contaminés', resume: 'Vos affichages de uns et de zéros sont parfois rompus par une abomination : un deux. À chaque test de Tech raté par un double (maladresse), état Sonné pendant 1d5 rounds.', page: 128 }),
  Object.freeze({ min: 6, max: 10, id: 'raison-circulaire', nom: 'Raisonnement circulaire', resume: 'Les chiffres infinis de pi infestent vos streams de prière et d’incantation : à chaque test de Tech prolongé, la durée du test est allongée d’au moins un round après le moment où il aurait dû se terminer.', page: 128 }),
  Object.freeze({ min: 11, max: 15, id: 'voix-des-morts', nom: 'Voix des morts', resume: 'De vieux enregistrements submergent parfois vos capteurs auditifs et débordent de votre unité vox : à chaque test de Tech raté, état Assourdi jusqu’à la fin de votre prochain tour.', page: 128 }),
  Object.freeze({ min: 16, max: 20, id: 'pourriture-des-donnees', nom: 'Pourriture des données', resume: 'D’anciennes données ont infesté vos augmétiques et emplissent votre esprit de demi-vérités et de mensonges mêlés de fulgurances : le MJ lance en secret tous vos tests de Lore et, quel que soit le résultat, vous êtes convaincu que ce qui vous vient à l’esprit est la vérité absolue.', page: 128 }),
  Object.freeze({ min: 21, max: 25, id: 'donnees-tentatrices', nom: 'Données tentatrices', resume: 'Un fragment de code partiellement déchiffré pèse sur votre esprit : en temps libre, la difficulté de base de tous vos tests passe à Difficile (-10), ou bien vous choisissez d’entreprendre une entreprise de moins pour nier cet effet.', page: 128 }),
  Object.freeze({ min: 26, max: 30, id: 'programmation-dominante', nom: 'Programmation dominante', resume: 'Un esprit de machine dégradé triomphe parfois de votre volonté et vous enferre dans sa programmation répétitive : si vous subissez des dégâts à la tête, test Difficile (-10) de Discipline (Sang-froid) ou vous devez consacrer votre prochain tour à répéter l’action du tour précédent.', page: 128 }),
  Object.freeze({ min: 31, max: 35, id: 'sequence-de-verrouillage', nom: 'Séquence de verrouillage', resume: 'Un mécanisme d’archeotech destiné à protéger un appareil s’est infiltré dans vos systèmes : à chaque blessure critique, test Intermédiaire (+0) de Discipline (Sang-froid), sinon état Entravé jusqu’à la fin de votre prochain tour.', page: 128 }),
  Object.freeze({ min: 36, max: 40, id: 'fantome-augmetique', nom: 'Fantôme augmétique', resume: 'Les restes binharic fracturés d’un Tech-Priest mort ont infesté vos augmétiques ; sa forme apparaît parfois à côté de vous quand vous contemplez la noosphère, capable d’une faible communication.', page: 128 }),
  Object.freeze({ min: 41, max: 45, id: 'addiction-aux-donnees', nom: 'Addiction aux données', resume: 'Votre esprit augmenté réclame un flux constant d’informations nouvelles : test Difficile (-10) de Discipline (Sang-froid) pour résister à chaque occasion d’acquérir de la connaissance ; à l’échec, vous devez consacrer l’une de vos prochaines entreprises à ce sujet (le MJ peut vous accorder une progression).', page: 128 }),
  Object.freeze({ min: 46, max: 50, id: 'charge-meurtriere', nom: 'Charge meurtrière', resume: 'Vous crépitez d’électricité, gorgé de Force Motrice : quiconque vous touche subit immédiatement 1 blessure.', page: 128 }),
  Object.freeze({ min: 51, max: 55, id: 'arret-aleatoire', nom: 'Arrêt aléatoire', resume: 'Du code ancien corrompu perturbe vos augmétiques : une fois par session, un augmétique aléatoire s’éteint au pire moment et met une minute à se réactiver.', page: 128 }),
  Object.freeze({ min: 56, max: 60, id: 'traces-xenotech', nom: 'Traces xénotes', resume: 'Un archeotech avec lequel vous avez interagi portait une Corruption alien qui vous habite encore : les esprits de machines ordinaires vous craignent et la difficulté des tests pour interagir avec ces dispositifs est toujours au moins Intermédiaire (+0).', page: 128 }),
  Object.freeze({ min: 61, max: 65, id: 'paroles-des-morts', nom: 'Paroles des morts', resume: 'Une langue morte vous a été instillée : en parlant, vous pouvez passer aléatoirement à cette langue incompréhensible, avec un Désavantage à tous les tests de Rapport.', page: 128 }),
  Object.freeze({ min: 66, max: 70, id: 'saturation-radioactive', nom: 'Saturation radioactive', resume: 'Votre corps est saturé de radiations non confinées : vous et les personnages dans la même Zone subissez l’état Empoisonné (mineur) tant que vous y êtes.', page: 128 }),
  Object.freeze({ min: 71, max: 75, id: 'la-chair-est-faible', nom: 'La Chair est faible', resume: 'Une partie non augmentée de votre corps commence à pourrir ou à s’atrophier : avec le temps, vous perdez la vue (yeux non augmentés), la parole (sans implant vox) ou même la motricité (sans augmétique de remplacement).', page: 128 }),
  Object.freeze({ min: 76, max: 80, id: 'aveugle-a-la-corruption', nom: 'Aveugle à la Corruption', resume: 'La ligne entre le permis et l’interdit se brouille de plus en plus : le MJ suit votre Corruption en secret et lance en secret à votre place tous les tests associés.', page: 128 }),
  Object.freeze({ min: 81, max: 85, id: 'discours-deraille', nom: 'Discours déréglé', resume: 'Un esprit malveillant ou une pulsion irrésistible s’est installé dans votre esprit, votre cogitator ou votre implant vox : une fois par session, le MJ peut parler à votre place et dit alors ce qui vous gênera le plus.', page: 128 }),
  Object.freeze({ min: 86, max: 90, id: 'rejet-augmetique', nom: 'Rejet augmétique', resume: 'Même la force de l’acier finit par lâcher : votre corps se dégrade et dévore vos augmétiques à une vitesse incroyable, qui exigent d’être fréquemment remplacés et réparés (au moins un par mission, souvent au pire moment).', page: 128 }),
  Object.freeze({ min: 91, max: 95, id: 'chair-depensable', nom: 'Chair dépensable', resume: 'Un code viral pousse vos augmétiques à se protéger en sacrifiant votre chair : quand vous subissez une blessure critique, lancez deux fois et appliquez le résultat le plus élevé.', page: 128 }),
  Object.freeze({ min: 96, max: 100, id: 'esprit-de-fer', nom: 'Esprit de fer', resume: 'Une intelligence abominable (ou qui en prend l’apparence) a transféré sa conscience hérétique dans vos augmétiques : elle peut transformer un test de Tech ou de Lore raté en réussite avec +1 DR, mais chaque fois que vous le faites, vous gagnez 1 Corruption.', page: 128 })
]);

/** Consulte la table des Mutations (p. 222) pour un jet de 1 à 100. */
export function consulterMutation(jet) {
  return consulterPlage(TABLE_MUTATIONS, jet);
}

/** Consulte la table des Malignités (p. 223) pour un jet de 1 à 100. */
export function consulterMalignite(jet) {
  return consulterPlage(TABLE_MALIGNITES, jet);
}

/** Consulte la table des Tech Fumbles (PL p. 125) pour un jet de 1 à 100. */
export function consulterTechFumble(jet) {
  return consulterPlage(TABLE_TECH_FUMBLES, jet);
}

/** Consulte la table des Périls de la Technologie (PL p. 128) pour un jet de 1 à 100. */
export function consulterPerilTechnologie(jet) {
  return consulterPlage(TABLE_PERILS_TECHNOLOGIE, jet);
}

function consulterPlage(table, jet) {
  const v = normaliserJet(jet); // RangeError si hors 1-100
  const trouvee = table.find(e => v >= e.min && v <= e.max);
  if (!trouvee) throw new RangeError(`Aucune entrée de table pour le jet ${v}.`);
  return trouvee;
}

// ---------------------------------------------------------------------------
// Table des Mutations subtiles (IPG p. 66) — lue dans l'extraction raw du livre
// ---------------------------------------------------------------------------

/**
 * Table des Mutations subtiles (IPG p. 66, 1d100 : 10 plages 01-10 .. 91-00). Les deux colonnes
 * sont deux listes INDÉPENDANTES (p. 66 : on lance pour une mutation positive ET pour une négative,
 * soit deux 1d100) : chaque entrée ne sert que de liste de correspondance plage -> id. Chaque entrée
 * donne une Mutation/Malignité « positive » et une « négative », identifiées par les ids canoniques de
 * `TABLE_MUTATIONS` (p. 222) et `TABLE_MALIGNITES` (p. 223) (`positifTable`/`negatifTable`).
 * Coquilles imprimées p. 66 tranchées (le nom de la règle prime, note visible `noteCoquille`) :
 * - 61-70 négatif : imprimé « Fascination morbide (Malignités, 56-60) » ; Fascination morbide
 *   vaut Malignités 51-55 (Core p. 223), 56-60 étant Rouages dans les rouages -> `fascination-morbide` ;
 * - 71-80 négatif : imprimé « Sang ardent (Mutations, 21-25) » ; Sang ardent vaut Mutations 31-35
 *   (Core p. 222), 21-25 étant Peau de fer -> `sang-ardent`.
 */
export const TABLE_MUTATIONS_SUBTILES = Object.freeze([
  Object.freeze({ min: 1, max: 10, positif: 'propheties-sombres', positifTable: 'malignites', negatif: 'gout-de-cendre', negatifTable: 'malignites', page: 66 }),
  Object.freeze({ min: 11, max: 20, positif: 'chair-metal', positifTable: 'mutations', negatif: 'envies-affreuses', negatifTable: 'malignites', page: 66 }),
  Object.freeze({ min: 21, max: 30, positif: 'beaute-inhumaine', positifTable: 'mutations', negatif: 'absences', negatifTable: 'malignites', page: 66 }),
  Object.freeze({ min: 31, max: 40, positif: 'peau-de-fer', positifTable: 'mutations', negatif: 'demangeaison-inextirpable', negatifTable: 'malignites', page: 66 }),
  Object.freeze({ min: 41, max: 50, positif: 'irregularite-photonique', positifTable: 'mutations', negatif: 'nausee-irrationnelle', negatifTable: 'malignites', page: 66 }),
  Object.freeze({ min: 51, max: 60, positif: 'eveil-psychique', positifTable: 'malignites', negatif: 'langue-ballante', negatifTable: 'mutations', page: 66 }),
  Object.freeze({
    min: 61, max: 70, positif: 'brute-boursouflee', positifTable: 'mutations', negatif: 'fascination-morbide', negatifTable: 'malignites', page: 66,
    noteCoquille: 'Coquille p. 66 : le négatif imprimé « Fascination morbide (Malignités, 56-60) » contredit le Core p. 223 (Fascination morbide = 51-55 ; 56-60 = Rouages dans les rouages). Le nom de la règle prime : `fascination-morbide`.'
  }),
  Object.freeze({
    min: 71, max: 80, positif: 'regeneration-du-warp', positifTable: 'mutations', negatif: 'sang-ardent', negatifTable: 'mutations', page: 66,
    noteCoquille: 'Coquille p. 66 : le négatif imprimé « Sang ardent (Mutations, 21-25) » contredit le Core p. 222 (Sang ardent = 31-35 ; 21-25 = Peau de fer). Le nom de la règle prime : `sang-ardent`.'
  }),
  Object.freeze({ min: 81, max: 90, positif: 'sens-du-warp', positifTable: 'malignites', negatif: 'paranoia-inebranlable', negatifTable: 'malignites', page: 66 }),
  Object.freeze({ min: 91, max: 100, positif: 'rouages-dans-les-rouages', positifTable: 'malignites', negatif: 'corps-deperissant', negatifTable: 'mutations', page: 66 })
]);

/**
 * Consulte la table des Mutations subtiles (IPG p. 66) pour un jet de 1 à 100. Renvoie les
 * `id` canoniques de `TABLE_MUTATIONS`/`TABLE_MALIGNITES` (`positif`/`negatif`), avec la table
 * d'origine et l'éventuelle `noteCoquille` (p. 66).
 * p. 66 : on lance POUR une mutation positive ET POUR une négative — les deux colonnes de la
 * table sont deux listes indépendantes. Avec `colonne = 'positif'|'negatif'`, ne renvoie que le
 * côté demandé : `{ jet, colonne, min, max, id, table, noteCoquille, page }`.
 */
export function consulterMutationSubtile(jet, colonne = null) {
  const v = normaliserJet(jet);
  if (colonne !== null && colonne !== 'positif' && colonne !== 'negatif') {
    throw new RangeError(`Colonne inconnue : ${colonne} (attendu : 'positif' ou 'negatif', p. 66)`);
  }
  const e = TABLE_MUTATIONS_SUBTILES.find(x => v >= x.min && v <= x.max);
  if (!e) throw new RangeError(`Aucune entrée de Mutations subtiles pour le jet ${v} (p. 66).`);
  if (colonne === 'positif' || colonne === 'negatif') {
    // p. 66 : chaque colonne se lance indépendamment (1d100 chacune)
    const table = (colonne === 'positif' ? e.positifTable : e.negatifTable) === 'mutations' ? TABLE_MUTATIONS : TABLE_MALIGNITES;
    const entree = table.find(t => t.id === (colonne === 'positif' ? e.positif : e.negatif));
    if (!entree) throw new RangeError(`Entrée de Mutations subtiles incohérente (p. 66) : ${colonne} ${e.positif}/${e.negatif}.`);
    return {
      jet: v, colonne, min: e.min, max: e.max,
      id: entree.id, table: colonne === 'positif' ? e.positifTable : e.negatifTable,
      noteCoquille: e.noteCoquille ?? null,
      page: 66
    };
  }
  const tablePos = e.positifTable === 'mutations' ? TABLE_MUTATIONS : TABLE_MALIGNITES;
  const tableNeg = e.negatifTable === 'mutations' ? TABLE_MUTATIONS : TABLE_MALIGNITES;
  const pos = tablePos.find(t => t.id === e.positif);
  const neg = tableNeg.find(t => t.id === e.negatif);
  if (!pos || !neg) throw new RangeError(`Entrée de Mutations subtiles incohérente (p. 66) : ${e.positif}/${e.negatif}.`);
  return {
    jet: v, min: e.min, max: e.max,
    positif: pos.id, positifTable: e.positifTable,
    negatif: neg.id, negatifTable: e.negatifTable,
    noteCoquille: e.noteCoquille ?? null,
    page: 66
  };
}

// ---------------------------------------------------------------------------
// Options Inquisition (IGG) et table optionnelle des Marques physiques du Chaos (IGG p. 50)
// ---------------------------------------------------------------------------

/**
 * Options Inquisition par défaut : le dictionnaire d'options booléennes de `regles.js` (I9,
 * OPTIONS_REGLES_DEFAUT, inchangé) complété par deux options éteintes par défaut —
 * `possessionDemoniaque` (IGG p. 79-83) et `marquesPhysiquesChaos` (IGG p. 50). Toute fonction
 * dépendant d'une option lit `options?.possessionDemoniaque === true` (ou
 * `options?.marquesPhysiquesChaos === true`) ; option éteinte -> aucun effet et aucun dé consommé.
 */
export const OPTIONS_INQUISITION_DEFAUT = Object.freeze({
  ...OPTIONS_REGLES_DEFAUT,
  possessionDemoniaque: false,
  marquesPhysiquesChaos: false
});

/**
 * Table des Marques physiques du Chaos (IGG p. 50, 1d100 : 20 plages 01-05 .. 96-100), lue dans
 * l'extraction raw du livre. DISTINCTE des 4 Marques de dieux du Core p. 344 (Khorne, Nurgle,
 * Slaanesh, Tzeentch). Optionnelle : activable dans `resoudreTestSeuilCorruption` seulement si
 * `options?.marquesPhysiquesChaos === true` et `utiliserMarquesChaos === true`.
 * `resume` = paraphrase courte en français ; ne jamais recopier le texte du livre.
 * Coquille IGG p. 50 tranchée (texte de la règle prime, note visible `noteCoquille`) :
 * 46-50 Pincer imprime « 4 + SL » ; la règle de mêlée Core p. 211 (dégâts = dégâts de l'arme +
 * différence de DR) s'applique aux attaques à mains nues -> on retient 4 + ΔDR.
 */
export const TABLE_MARQUES_CHAOS = Object.freeze([
  Object.freeze({ min: 1, max: 5, id: 'bec', nom: 'Bec', resume: 'La chair autour de la bouche se tord et durcit en un bec d’oiseau : -10 en Soc, mais les attaques à mains nues perdent Inefficace et gagnent Déchirant (1).', page: 50 }),
  Object.freeze({ min: 6, max: 10, id: 'coloration-bizarre', nom: 'Coloration bizarre', resume: 'Des plaques de peau prennent des teintes étranges (vert vif, bleu profond, pourpre) à des endroits aléatoires.', page: 50 }),
  Object.freeze({ min: 11, max: 15, id: 'pics-osseux', nom: 'Pics osseux', resume: 'Le squelette produit des pics osseux durs aux coudes et genoux : vêtements et armure à modifier sinon Désavantage à tous les tests d’Athlétisme ; attaques à mains nues : 2 + BF dégâts, perdent Inefficace (pics dégagés).', page: 50 }),
  Object.freeze({ min: 16, max: 20, id: 'organe-chaos', nom: 'Organe du Chaos', resume: 'Un kyste contre nature et palpitant sort du cou : -10 en Soc, mais +10 en E.', page: 50 }),
  Object.freeze({ min: 21, max: 25, id: 'nuage-de-mouches', nom: 'Nuage de mouches', resume: 'Une nuée de mouches bourdonnantes entoure constamment le personnage : -5 en Soc, mais pas de Désavantage en mêlée sans arme de mêlée ni bouclier.', page: 50 }),
  Object.freeze({ min: 26, max: 30, id: 'sabots-fendus', nom: 'Sabots fendus', resume: 'Les pieds deviennent des moignons durcis fendus en sabots : -1 DR aux tests d’escalade ou profitant de vrais pieds ; les coups de pied en mêlée comptent comme un Marteau ; pas de jambières normales sans article spécial.', page: 50 }),
  Object.freeze({ min: 31, max: 35, id: 'couronne-de-chair', nom: 'Couronne de chair', resume: 'Un anneau de protubérances charnues se forme autour de la tête (polypes, doigts, orteils, langues ou petits tentacules).', page: 50 }),
  Object.freeze({ min: 36, max: 40, id: 'mauvais-oeil', nom: 'Mauvais œil', resume: 'Un œil brille d’une malignance (facettes d’insecte, deux pupilles, ou cramoisi bouillonnant) : -1 DR aux tests de Soc quand l’œil est visible, mais +10 aux tests de Présence (Intimidation).', page: 50 }),
  Object.freeze({ min: 41, max: 45, id: 'visage-lisse', nom: 'Visage lisse', resume: 'Le visage devient un masque de peau lisse et sans traits (on voit, sent et parle encore) : -2 DR aux tests de Soc si le visage est visible ; pas d’effet des blessures aux yeux, nez, bouche ; plus besoin de manger ni de boire.', page: 50 }),
  Object.freeze({
    min: 46, max: 50, id: 'pince', nom: 'Pince',
    resume: 'Une main et un avant-bras se durcissent et se fendent en une pince de crabe, qui peut tenir des objets : Désavantage aux tests exigeant une manipulation fine de cette main ; attaques à mains nues de cette main : 4 + ΔDR dégâts, perdent Inefficace et gagnent Pénétrant (2).',
    noteCoquille: 'Écart IGG p. 50 : Pincer imprime 4 + SL, la règle de mêlée Livre de base p. 211 utilise 4 + ΔDR.',
    page: 50
  }),
  Object.freeze({ min: 51, max: 55, id: 'queue-prehensile', nom: 'Queue préhensile', resume: 'Une queue sinueuse et préhensile pousse à la base de la colonne : -10 en Soc si la queue est visible ; tant qu’elle est libre, elle compte comme un bras supplémentaire (sans doigts) et donne +1 DR aux attaques à mains nues.', page: 50 }),
  Object.freeze({ min: 56, max: 60, id: 'peau-radiante', nom: 'Peau radiante', resume: 'La chair émet une lueur douce, diffuse et étrangement séduisante : -1 DR à tous les tests de Discrétion (Se cacher).', page: 50 }),
  Object.freeze({ min: 61, max: 65, id: 'langue-de-serpent', nom: 'Langue de serpent', resume: 'La langue devient longue, sinueuse et fourchue : -1 DR aux tests impliquant la parole, mais +1 DR aux tests de Vigilance (Goût).', page: 50 }),
  Object.freeze({ min: 66, max: 70, id: 'museau', nom: 'Museau', resume: 'Le nez se déforme en un groin noueux de porc : -5 en Soc, mais Avantage à tous les tests de Vigilance (Odorat).', page: 50 }),
  Object.freeze({ min: 71, max: 75, id: 'doigts-tentacules', nom: 'Doigts tentacules', resume: 'Les doigts deviennent des tentacules souples et agités : -1 DR aux tests de Dextérité, mais Avantage aux tests d’empoignade ou résistant au désarmement.', page: 50 }),
  Object.freeze({ min: 76, max: 80, id: 'traces-de-glaire', nom: 'Traces de glaire', resume: 'Des empreintes gluantes sont laissées quel que soit le chaussage : quiconque vous piste à la trace a Avantage aux tests correspondants.', page: 50 }),
  Object.freeze({ min: 81, max: 85, id: 'peau-transparente', nom: 'Peau transparente', resume: 'Des portions de peau deviennent translucides, révélant tissus et organes sous-jacents.', page: 50 }),
  Object.freeze({ min: 86, max: 90, id: 'appetit-contre-nature', nom: 'Appétit contre nature', resume: 'Compulsion de manger chaque jour une portion d’une « nourriture » immangeable choisie (araignées, mouches, vermine, moisissure) : sinon Empoisonné (mineur) jusqu’à consommation, puis -1 DR aux tests de Soc auprès de quiconque a assisté au spectacle.', page: 50 }),
  Object.freeze({ min: 91, max: 95, id: 'peau-verrueuse', nom: 'Peau verruqueuse', resume: 'Le corps se couvre de grosses verrues velues : +1 armure sur toutes les localisations.', page: 50 }),
  Object.freeze({ min: 96, max: 100, id: 'plaies-purulentes', nom: 'Plaies purulentes', resume: 'Des plaies suintantes couvrent le corps, toujours à un endroit visible (visage, dos de la main) : -1 DR aux tests de Medicae pour vous soigner.', page: 50 })
]);

/** Consulte la table des Marques physiques du Chaos (IGG p. 50) pour un jet de 1 à 100. */
export function consulterMarqueChaos(jet) {
  return consulterPlage(TABLE_MARQUES_CHAOS, jet);
}

// ---------------------------------------------------------------------------
// Possession démoniaque, Liaison de démons et Savoir interdit (IGG p. 78-83)
// ---------------------------------------------------------------------------

/**
 * Paliers de possession (table « Possession Tracker », IGG p. 81), selon la Corruption totale :
 * 01-30 Marionnette (Difficile -10), 31-60 Portail (Ardu -20), 61-99 Réceptacle (Très ardu -30),
 * 100+ Élu (« Impossible » : aucun test possible, le démon a le contrôle total, p. 82).
 * `difficulte` reprend le vocabulaire de `DIFFICULTES` (regles.js) ; 'impossible' n'y figure pas
 * volontairement : à ce palier, aucun test de résistance n'est lancé (p. 82).
 * Un Daemonhost (IGG p. 172) débute à 70 Corruption, soit le palier `receptacle` (p. 82).
 */
export const PALIERS_POSSESSION = Object.freeze([
  Object.freeze({ min: 1, max: 30, id: 'marionnette', nom: 'Marionnette', difficulte: 'difficile', modifSeuil: -10, page: 81 }),
  Object.freeze({ min: 31, max: 60, id: 'portail', nom: 'Portail', difficulte: 'ardu', modifSeuil: -20, page: 81 }),
  Object.freeze({ min: 61, max: 99, id: 'receptacle', nom: 'Réceptacle', difficulte: 'tres-ardu', modifSeuil: -30, page: 81 }),
  Object.freeze({ min: 100, max: Infinity, id: 'elu', nom: 'Élu', difficulte: 'impossible', modifSeuil: null, page: 81 })
]);

/**
 * Palier de possession d'après la Corruption totale (IGG p. 81) : renvoie l'entrée de
 * `PALIERS_POSSESSION`, ou null si la Corruption est < 1 (la table imprimée commence à 01).
 */
export function palierPossessionDe(corruption) {
  const c = Number(corruption ?? 0) || 0;
  if (c < 1) return null;
  return PALIERS_POSSESSION.find(p => c >= p.min && c <= p.max) ?? PALIERS_POSSESSION[PALIERS_POSSESSION.length - 1];
}

/** Met à jour le palier de possession de l'acteur d'après sa Corruption (IGG p. 81). */
export function avecPalierPossession(acteur) {
  const palier = palierPossessionDe(acteur?.corruption ?? 0);
  return {
    ...acteur,
    possession: {
      ...(acteur?.possession ?? {}),
      actif: true,
      palier: palier?.id ?? null
    }
  };
}

/** Un Pariah/Blank (gène Pariah, p. 79) ne peut pas être possédé. */
function estPariahOuBlank(acteur) {
  return acteur?.pariah === true || acteur?.blank === true
    || possedeTalent(acteur?.talents, 'pariah') || possedeTalent(acteur?.talents, 'blank');
}

/**
 * Initie une possession démoniaque (IGG p. 79-81). params : `{ acteur, demon, options,
 * bruleDestin = false }` ; `des` en second argument.
 *
 * - Option `options?.possessionDemoniaque === true` requise ; sinon aucun effet et aucun dé.
 * - Refusée si l'acteur est un Pariah/Blank (p. 79 : le gène Pariah épargne ses porteurs).
 * - Refusée si l'acteur possède le talent `tainted-vessel` (IPG p. 67) contre CE démon
 *   (même entité que `acteur.possession.demonId` / `demonsExorcises`).
 * - `bruleDestin: true` annule la possession (veto, p. 79 : Brûler 1 Destin, Core p. 220) ;
 *   aucun dé consommé.
 * - Sinon : +2d10 Corruption immédiate (motif 'possession-initiale', p. 81) et
 *   `acteur.possession = { actif: true, demonId, palier }` (palier mis à jour, p. 81).
 */
export function initierPossession({ acteur, demon = null, options = null, bruleDestin = false } = {}, des) {
  if (!acteur) throw new RangeError('initierPossession exige params.acteur.');
  const raisonBase = { actif: options?.possessionDemoniaque === true, refusee: false, raison: null };
  const corruptionAvant = Number(acteur.corruption ?? 0) || 0;
  if (options?.possessionDemoniaque !== true) {
    // option éteinte -> aucun effet et aucun dé consommé
    return { ...raisonBase, actif: false, acteur, gain: 0, corruptionAvant, corruptionApres: corruptionAvant, palier: null, page: 79 };
  }
  const demonId = typeof demon === 'string' ? demon : (demon?.id ?? demon?.nom ?? null);
  if (bruleDestin === true) {
    // p. 79 + Core p. 220 : Brûler 1 Destin annule la possession (veto du joueur)
    return { ...raisonBase, refusee: true, raison: 'brule-destin', acteur, gain: 0, corruptionAvant, corruptionApres: corruptionAvant, palier: acteur?.possession?.palier ?? null, page: 79 };
  }
  if (estPariahOuBlank(acteur)) {
    return { ...raisonBase, refusee: true, raison: 'pariah-blank', acteur, gain: 0, corruptionAvant, corruptionApres: corruptionAvant, palier: null, page: 79 };
  }
  const memeDemon = demonId !== null && (
    acteur?.possession?.demonId === demonId
    || (Array.isArray(acteur?.possession?.demonsExorcises) && acteur.possession.demonsExorcises.includes(demonId))
  );
  if (possedeTalent(acteur?.talents, 'tainted-vessel') && memeDemon) {
    // IPG p. 67 : immunisé contre une nouvelle possession par la même entité
    return { ...raisonBase, refusee: true, raison: 'tainted-vessel-meme-demon', acteur, gain: 0, corruptionAvant, corruptionApres: corruptionAvant, palier: acteur?.possession?.palier ?? null, page: 67 };
  }
  const desN = normaliserDes(des);
  const gain = lancerDes(desN, '2d10', { id: acteur.id, motif: 'possession-initiale', demon: demonId }); // p. 81 : +2d10 Corruption immédiate
  const corruptionApres = corruptionAvant + gain;
  const acteur2 = avecPalierPossession({ ...acteur, corruption: corruptionApres });
  return {
    ...raisonBase,
    demonId,
    gain, corruptionAvant, corruptionApres,
    acteur: { ...acteur2, possession: { ...acteur2.possession, demonId } }, // chaque possession enregistre le nouveau démon (IPG p. 67)
    palier: acteur2.possession?.palier ?? null,
    page: 81
  };
}

/**
 * Résiste / contrôle le démon (IGG p. 81-82). params : `{ acteur, options, avantages = [],
 * desavantages = [], optionId? }` ; `des` en second argument. Le palier se lit sur la Corruption
 * totale (table p. 81). Option `possessionDemoniaque` requise ET `acteur.possession.actif === true` ;
 * sinon aucun effet et aucun dé consommé.
 *
 * - `marionnette` (p. 81) : le démon offre +2 DR à un test de compétence correspondant, contre
 *   2 Corruption ; résistance par test Intermédiaire (+0) de Discipline (Sang-froid), chaque +DR
 *   réduisant de 1 la Corruption gagnée (`gainCorruption = max(0, 2 - DR)` en cas de succès, 2 sinon).
 * - `portail` (p. 81) : Discipline (Sang-froid) à la difficulté du palier (Ardu -20) ; échec ->
 *   le démon prend le contrôle `1d5 + |DR|` rounds/min et l'acteur subit `|DR|` Corruption.
 * - `receptacle` (p. 82) : Endurance (Résistance) à la difficulté du palier (Très ardu -30),
 *   au plus BFM fois par jour (`tentativesRestantes`) ; succès -> contrôle repris
 *   `1d5 + DR` rounds/min.
 * - `elu` (p. 82) : 'impossible', aucun test ; le démon a le contrôle total et utiliser ses
 *   caractéristiques coûte +2 Corruption à chaque fois (`coutCaracDemon: 2`).
 */
export function resisterPossession(params, des) {
  const { acteur, options = null, avantages = [], desavantages = [], optionId } = params ?? {};
  if (!acteur) throw new RangeError('resisterPossession exige params.acteur.');
  const actif = options?.possessionDemoniaque === true && acteur?.possession?.actif === true;
  const corruption = Number(acteur.corruption ?? 0) || 0;
  const palier = palierPossessionDe(corruption) ?? PALIERS_POSSESSION.find(p => p.id === acteur?.possession?.palier) ?? null;
  const baseRetour = { actif, palier: palier?.id ?? null, page: 81 };
  if (!actif || !palier) {
    // option éteinte ou non possédé -> aucun effet et aucun dé consommé
    const raison = options?.possessionDemoniaque !== true ? 'option-possession-desactivee'
      : acteur?.possession?.actif !== true ? 'non-possede' : 'palier-indetermine';
    return { ...baseRetour, actif: false, test: null, reussi: null, controleDemon: false, gainCorruption: 0, acteur, raison };
  }
  const desN = normaliserDes(des);
  if (palier.id === 'elu') {
    // p. 82 : contrôle total du démon, aucun test ; caracs du démon = +2 Corruption à chaque usage
    return {
      ...baseRetour, test: null, reussi: null, impossible: true, controleDemon: true,
      coutCaracDemon: 2, gainCorruption: 0, dureeControle: null, acteur, page: 82
    };
  }
  if (palier.id === 'receptacle') {
    // p. 82 : BFM tentatives par jour pour arracher le contrôle
    const tentativesMax = bonusCarac(acteur.carac?.FM);
    const tentatives = Number(acteur?.possession?.tentativesResistance ?? 0) || 0;
    if (tentatives >= tentativesMax) {
      return {
        ...baseRetour, test: null, reussi: null, bloque: true, raison: 'tentatives-epuisees',
        tentativesMax, tentativesRestantes: 0, controleDemon: true, gainCorruption: 0, dureeControle: null, acteur, page: 82
      };
    }
    const competence = 'Endurance (Résistance)'; // p. 82 : Fortitude (Endurance) ; repli E (p. 92)
    const seuil = seuilDe(acteur, competence, 'E');
    const jet = d100(desN, { id: acteur.id, competence, motif: 'resister-possession', palier: palier.id });
    let ap = prevoirTest({ seuil, jet, difficulte: palier.difficulte, kind: 'test', avantages, desavantages }); // difficulté du palier, p. 81
    if (ap.choixRequis) {
      if (optionId) ap = selectionnerOptionTest(ap, optionId);
      else return { ...baseRetour, enAttenteInversion: true, apercu: ap, acteur };
    }
    const acteur2 = {
      ...acteur,
      possession: { ...(acteur.possession ?? {}), actif: true, palier: palier.id, tentativesResistance: tentatives + 1 }
    };
    if (ap.reussi) {
      // p. 82 : contrôle repris 1d5 rounds + 1 round par +DR (ou autant de minutes en narratif)
      const duree = lancerDes(desN, '1d5', { id: acteur.id, motif: 'controle-demon', palier: palier.id, issue: 'succes' }) + Math.max(0, ap.dr);
      return {
        ...baseRetour, test: ap, reussi: true, controleDemon: false, gainCorruption: 0,
        dureeControle: { valeur: duree, unite: 'rounds/min' },
        tentativesMax, tentativesRestantes: Math.max(0, tentativesMax - (tentatives + 1)),
        acteur: acteur2, page: 82
      };
    }
    return {
      ...baseRetour, test: ap, reussi: false, controleDemon: true, gainCorruption: 0, dureeControle: null,
      tentativesMax, tentativesRestantes: Math.max(0, tentativesMax - (tentatives + 1)),
      acteur: acteur2, page: 82
    };
  }
  // marionnette / portail : Discipline (Sang-froid), difficulté du palier (p. 81)
  const competence = 'Discipline (Sang-froid)';
  const seuil = seuilDe(acteur, competence, 'FM');
  const jet = d100(desN, { id: acteur.id, competence, motif: 'resister-possession', palier: palier.id });
  const diff = palier.id === 'marionnette' ? 'intermediaire' : palier.difficulte; // p. 81 : Marionnette = Challenging (+0)
  let ap = prevoirTest({ seuil, jet, difficulte: diff, kind: 'test', avantages, desavantages });
  if (ap.choixRequis) {
    if (optionId) ap = selectionnerOptionTest(ap, optionId);
    else return { ...baseRetour, enAttenteInversion: true, apercu: ap, acteur };
  }
  if (palier.id === 'marionnette') {
    // p. 81 : +2 DR offert par le démon contre 2 Corruption, -1 Corruption par +DR de résistance
    const bonusOffertParDemon = 2;
    const gainCorruption = ap.reussi ? Math.max(0, 2 - Math.max(0, ap.dr)) : 2;
    return {
      ...baseRetour, test: ap, reussi: ap.reussi, bonusOffertParDemon, corruptionDue: 2,
      controleDemon: false, gainCorruption, dureeControle: null,
      acteur: avecPalierPossession({ ...acteur, corruption: corruption + gainCorruption }), page: 81
    };
  }
  // portail (p. 81) : échec -> contrôle 1d5 + |DR| rounds/min et |DR| Corruption
  if (ap.reussi) {
    return { ...baseRetour, test: ap, reussi: true, controleDemon: false, gainCorruption: 0, dureeControle: null, acteur: avecPalierPossession(acteur), page: 81 };
  }
  const drAbs = Math.abs(Math.min(0, ap.dr));
  const duree = lancerDes(desN, '1d5', { id: acteur.id, motif: 'controle-demon', palier: palier.id, issue: 'echec' }) + drAbs;
  return {
    ...baseRetour, test: ap, reussi: false, controleDemon: true, gainCorruption: drAbs,
    dureeControle: { valeur: duree, unite: 'rounds/min' },
    acteur: avecPalierPossession({ ...acteur, corruption: corruption + drAbs }), page: 81
  };
}

/**
 * Déchaîne le démon (« Unleash the Daemon », IGG p. 81-82). params : `{ acteur, choix, options,
 * avantages = [], desavantages = [], optionId? }` ; `des` en second argument.
 * `choix` : 'bonus-competence' (+2 DR à un test de compétence correspondant au type du démon),
 * 'talent' (talent associé au démon pendant BFM + dizaine(Corruption) heures) ou 'soin'
 * (récupère BFM + dizaine(Corruption) blessures). Option `possessionDemoniaque` requise ET
 * possession active ; sinon aucun effet et aucun dé consommé.
 *
 * - Test de Discipline (Sang-froid) à la difficulté du palier (p. 81) ; en `elu`, le démon se
 *   déchaîne à volonté (p. 82) : succès automatique, aucun dé de test.
 * - Succès : le bénéfice choisi s'applique, puis +1d5 Corruption (motif 'dechainement-demon').
 * - Échec : le bénéfice ne dure qu'une Action / une minute, puis le démon prend le contrôle
 *   comme un échec de résistance (p. 81) : `1d5 + |DR|` rounds/min et `|DR|` Corruption.
 */
export function dechainementDemon(params, des) {
  const { acteur, choix = 'bonus-competence', options = null, avantages = [], desavantages = [], optionId } = params ?? {};
  if (!acteur) throw new RangeError('dechainementDemon exige params.acteur.');
  if (!['bonus-competence', 'talent', 'soin'].includes(choix)) {
    throw new RangeError(`choix inconnu : ${choix} (attendu 'bonus-competence', 'talent' ou 'soin', p. 81)`);
  }
  const actif = options?.possessionDemoniaque === true && acteur?.possession?.actif === true;
  const corruption = Number(acteur.corruption ?? 0) || 0;
  const palier = palierPossessionDe(corruption) ?? PALIERS_POSSESSION.find(p => p.id === acteur?.possession?.palier) ?? null;
  const baseRetour = { actif, palier: palier?.id ?? null, choix, page: 81 };
  if (!actif || !palier) {
    const raison = options?.possessionDemoniaque !== true ? 'option-possession-desactivee'
      : acteur?.possession?.actif !== true ? 'non-possede' : 'palier-indetermine';
    return { ...baseRetour, actif: false, test: null, reussi: null, controleDemon: false, gainCorruption: 0, acteur, raison };
  }
  const desN = normaliserDes(des);
  const bfm = bonusCarac(acteur.carac?.FM);
  const dizaine = Math.floor(corruption / 10); // p. 81 : la dizaine de la Corruption courante
  let ap = null;
  let automatique = false;
  if (palier.id === 'elu') {
    automatique = true; // p. 82 : l'Élu déchaîne le démon quand il veut
  } else {
    const competence = 'Discipline (Sang-froid)';
    const seuil = seuilDe(acteur, competence, 'FM');
    const jet = d100(desN, { id: acteur.id, competence, motif: 'dechainement-demon', palier: palier.id, choix });
    ap = prevoirTest({ seuil, jet, difficulte: palier.difficulte, kind: 'test', avantages, desavantages }); // difficulté du palier, p. 81
    if (ap.choixRequis) {
      if (optionId) ap = selectionnerOptionTest(ap, optionId);
      else return { ...baseRetour, enAttenteInversion: true, apercu: ap, acteur };
    }
  }
  const reussi = automatique || ap.reussi;
  const jetD5 = lancerDes(desN, '1d5', { id: acteur.id, motif: 'dechainement-demon', palier: palier.id, choix }); // p. 81 : +1d5 Corruption
  const gainCorruption = jetD5;
  const benefice = choix === 'bonus-competence'
    ? { type: 'bonus-competence', bonusDR: 2 }
    : choix === 'talent'
      ? { type: 'talent', dureeHeures: bfm + dizaine }
      : { type: 'soin', blessures: bfm + dizaine };
  if (reussi) {
    return {
      ...baseRetour,
      test: ap, automatique, reussi: true, benefice,
      controleDemon: false, gainCorruption,
      acteur: avecPalierPossession({ ...acteur, corruption: corruption + gainCorruption }),
      page: 81
    };
  }
  // p. 81 : échec -> bénéfice pour une Action / une minute, puis contrôle pris par le démon
  // (comme un échec de résistance : 1d5 + |DR| rounds/min et |DR| Corruption, p. 81)
  const drAbs = Math.abs(Math.min(0, ap.dr));
  const duree = lancerDes(desN, '1d5', { id: acteur.id, motif: 'controle-demon', palier: palier.id, issue: 'echec' }) + drAbs;
  return {
    ...baseRetour,
    test: ap, automatique, reussi: false,
    benefice: { ...benefice, dureeLimitee: '1 action / 1 minute' }, // p. 81
    controleDemon: true, gainCorruption: gainCorruption + drAbs,
    dureeControle: { valeur: duree, unite: 'rounds/min' },
    acteur: avecPalierPossession({ ...acteur, corruption: corruption + gainCorruption + drAbs }),
    page: 81
  };
}

/**
 * Exorcisme (IGG p. 82) : test prolongé à la difficulté du palier de possession (p. 81) ;
 * la somme des DR doit atteindre la Corruption totale du possédé. params : `{ acteur,
 * progression = 0, drAjoute = null, competence = 'Discipline (Sang-froid)', options }` ;
 * `des` en second argument. `drAjoute` = DR directement fourni (0 = réussite marginale), ou sinon un test est
 * lancé (1d100, motif 'exorcisme'). Test étendu (Core p. 190) : un succès ajoute au moins 1 DR, un échec en
 * retire au moins 1 (`apport`) ; un total sous 0 fait échouer l'exorcisme (`echoue: true`), à recommencer.
 * Option `possessionDemoniaque` requise ET possession active ; sinon aucun effet, aucun dé.
 * Palier `elu` (100+, p. 81-82) : difficulté « Impossible », plus aucun espoir — refusé
 * sans aucun test (`impossible: true`), même avec un DR fourni.
 * Succès (`exorcise: true`) : l'hôte recouvre le contrôle total (`possession.actif = false`),
 * le démon exorcisé est ajouté à `possession.demonsExorcises` (IPG p. 67 : immunisé contre une
 * nouvelle possession par la même entité) et le talent `tainted-vessel` est octroyé
 * gratuitement (IPG p. 67).
 */
export function resoudreExorcisme({ acteur, progression = 0, drAjoute = null, competence = 'Discipline (Sang-froid)', options = null } = {}, des) {
  if (!acteur) throw new RangeError('resoudreExorcisme exige params.acteur.');
  const actif = options?.possessionDemoniaque === true && acteur?.possession?.actif === true;
  const corruption = Number(acteur.corruption ?? 0) || 0;
  const palier = palierPossessionDe(corruption) ?? PALIERS_POSSESSION.find(p => p.id === acteur?.possession?.palier) ?? null;
  if (!actif || !palier) {
    const raison = options?.possessionDemoniaque !== true ? 'option-possession-desactivee'
      : acteur?.possession?.actif !== true ? 'non-possede' : 'palier-indetermine';
    return {
      actif: false, exorcise: false, raison,
      progressionTotale: Number(progression) || 0, cibleCorruption: corruption, test: null, acteur, page: 82
    };
  }
  if (palier.id === 'elu') {
    // p. 81-82 : difficulté « Impossible », plus aucun espoir -> aucun test lancé
    return {
      actif: true, exorcise: false, impossible: true, raison: 'palier-impossible',
      palier: palier.id, difficulte: palier.difficulte, competence,
      progressionTotale: Number(progression) || 0, cibleCorruption: corruption,
      test: null, acteur, page: 82
    };
  }
  const desN = normaliserDes(des);
  const caracFallback = caracFallbackDe(competence);
  let apport;
  let ap = null;
  if (drAjoute !== null && drAjoute !== undefined && Number.isFinite(Number(drAjoute))) {
    apport = apportTestEtendu({ dr: drAjoute }); // DR fourni directement (test prolongé déjà lancé ailleurs), Core p. 190
  } else {
    const seuil = seuilDe(acteur, competence, caracFallback);
    const jet = d100(desN, { id: acteur.id, competence, motif: 'exorcisme', palier: palier.id });
    ap = prevoirTest({ seuil, jet, difficulte: palier.difficulte, kind: 'test' }); // difficulté du palier, p. 82
    apport = apportTestEtendu(ap); // Core p. 190 : au moins +1 sur un succès, au moins -1 sur un échec
  }
  const progressionTotale = (Number(progression) || 0) + apport; // p. 82 : les DR s'accumulent
  const echoue = testEtenduEchoue(progressionTotale); // Core p. 190 : total sous 0 -> échec du test étendu
  const exorcise = !echoue && progressionTotale >= corruption; // p. 82 : DR total >= Corruption totale -> démon exorcisé
  let acteur2 = acteur;
  if (exorcise) {
    // p. 82 : contrôle total retrouvé ; IPG p. 67 : talent Vase souillé (tainted-vessel) gratuit
    // et immunité contre une nouvelle possession par la même entité (démon ajouté à demonsExorcises)
    const talents = acteur.talents ?? [];
    const demonId = acteur?.possession?.demonId ?? null;
    const exorcises = [...(acteur.possession?.demonsExorcises ?? [])];
    if (demonId !== null && !exorcises.includes(demonId)) exorcises.push(demonId);
    acteur2 = {
      ...acteur,
      talents: possedeTalent(talents, 'tainted-vessel') ? talents : [...talents, 'tainted-vessel'],
      possession: { ...(acteur.possession ?? {}), actif: false, exorcise: true, palier: palier.id, demonId, demonsExorcises: exorcises }
    };
  }
  return {
    actif: true, exorcise, echoue, raison: null,
    palier: palier.id, difficulte: palier.difficulte, competence,
    apport, progressionTotale, cibleCorruption: corruption,
    test: ap, talentTaintedVesselOffert: exorcise, acteur: acteur2, page: 82
  };
}

/**
 * Invocation de démon (IGG p. 82) : méthode inverse de l'exorcisme — on ajoute les DR positifs
 * à la Corruption de l'hôte jusqu'à 100+ (manifestation du démon). params : `{ acteur,
 * drAjoute = null, competence = 'Discipline (Sang-froid)', options }` ; `des` en second argument.
 * `drAjoute` = DR fourni directement, ou sinon un test est lancé (1d100, motif
 * 'invocation-demon'). Option `possessionDemoniaque` requise ; sinon aucun effet, aucun dé.
 */
export function resoudreInvocationDemon({ acteur, drAjoute = null, competence = 'Discipline (Sang-froid)', options = null } = {}, des) {
  if (!acteur) throw new RangeError('resoudreInvocationDemon exige params.acteur.');
  const actif = options?.possessionDemoniaque === true;
  const corruptionAvant = Number(acteur.corruption ?? 0) || 0;
  if (!actif) {
    return { actif: false, manifeste: false, raison: 'option-possession-desactivee', gain: 0, corruptionAvant, corruptionApres: corruptionAvant, test: null, acteur, page: 82 };
  }
  const desN = normaliserDes(des);
  const caracFallback = caracFallbackDe(competence);
  let apport;
  let ap = null;
  if (drAjoute !== null && drAjoute !== undefined && Number.isFinite(Number(drAjoute))) {
    apport = Number(drAjoute);
  } else {
    const seuil = seuilDe(acteur, competence, caracFallback);
    const jet = d100(desN, { id: acteur.id, competence, motif: 'invocation-demon' });
    ap = prevoirTest({ seuil, jet, difficulte: 'intermediaire', kind: 'test' });
    apport = ap.dr;
  }
  const gain = Math.max(0, apport); // p. 82 : seuls les DR positifs s'ajoutent à la Corruption
  const corruptionApres = corruptionAvant + gain;
  return {
    actif: true, manifeste: corruptionApres >= 100, // p. 82 : 100 Corruption ou plus -> le démon se manifeste
    gain, corruptionAvant, corruptionApres, test: ap, acteur: { ...acteur, corruption: corruptionApres }, page: 82
  };
}

/**
 * Seuils de liaison d'un démon (IGG p. 83) : test prolongé de groupe dont le nombre de succès
 * requis dépend du rôle du démon — Troupe 25 (Exposition mineure), Élite 50 (modérée),
 * Chef 75 (majeure). Un Daemonhost lié de cette façon débute avec une Corruption égale au
 * seuil atteint (p. 83).
 */
export const SEUILS_LIEN_DEMON = Object.freeze({
  troupe: Object.freeze({ seuil: 25, exposition: 'mineure', page: 83 }),
  elite: Object.freeze({ seuil: 50, exposition: 'moderee', page: 83 }),
  chef: Object.freeze({ seuil: 75, exposition: 'majeure', page: 83 })
});

/**
 * Résout une étape de la liaison d'un démon (IGG p. 83). params : `{ roleDemon, progression = 0,
 * drAjoute = 0, maladresse = false, options }` — fonction pure, aucun dé. Option
 * `possessionDemoniaque` requise ; sinon aucun effet.
 *
 * - `lie: true` si `progression + drAjoute >= seuil` (succès du test prolongé de groupe) ;
 *   `corruptionInitiale` = le seuil atteint (Corruption de départ du Daemonhost lié, p. 83).
 *   Test étendu de groupe (Core p. 190) : `drAjoute` saisi (0 = réussite marginale) apporte au moins +1 sur
 *   un succès, au moins -1 sur un échec ; un total sous 0 fait échouer la liaison (`echoue: true`).
 * - `exposition` = gravité de Corruption à résister pour les personnages impliqués
 *   (mineure/moderee/majeure, p. 83).
 * - `maladresse` (échec grave) -> `risquePhenomenesOuPerils: true` (p. 83 : un effet des tables
 *   Phénomènes psychiques (p. 164) ou Périls du Warp (p. 165) peut en résulter) et
 *   `hausseDifficulte: true` (p. 83 : une maladresse peut augmenter la difficulté du test
 *   prolongé).
 * Les entreprises « Nom véritable » et « Rituel de liaison » (IPG p. 135-136) préparent la
 * liaison en amont.
 */
export function resoudreLienDemon({ roleDemon, progression = 0, drAjoute = 0, maladresse = false, options = null } = {}) {
  const seuilDef = SEUILS_LIEN_DEMON[roleDemon];
  if (!seuilDef) throw new RangeError(`roleDemon inconnu : ${roleDemon} (attendu 'troupe', 'elite' ou 'chef', p. 83)`);
  const actif = options?.possessionDemoniaque === true;
  if (!actif) {
    return { actif: false, lie: false, raison: 'option-possession-desactivee', roleDemon, seuil: seuilDef.seuil, progressionTotale: 0, corruptionInitiale: null, exposition: seuilDef.exposition, risquePhenomenesOuPerils: false, hausseDifficulte: false, page: 83 };
  }
  const apport = apportTestEtendu({ dr: drAjoute }); // Core p. 190 (test étendu de groupe, IGG p. 83)
  const progressionTotale = (Number(progression) || 0) + apport;
  const echoue = testEtenduEchoue(progressionTotale); // Core p. 190 : total sous 0 -> échec
  const lie = !echoue && progressionTotale >= seuilDef.seuil;
  return {
    actif: true,
    lie,
    echoue,
    apport,
    roleDemon,
    seuil: seuilDef.seuil,
    progressionTotale,
    corruptionInitiale: lie ? seuilDef.seuil : null, // p. 83 : Corruption initiale du Daemonhost lié
    exposition: seuilDef.exposition, // p. 83 : Corruption à résister par les personnages impliqués
    risquePhenomenesOuPerils: maladresse === true, // p. 83 : échec grave / maladresse -> Phénomènes ou Périls (p. 164-165)
    hausseDifficulte: maladresse === true, // p. 83 : la maladresse peut augmenter la difficulté du test prolongé
    page: 83
  };
}

/**
 * Gravité d'un Savoir interdit (IGG p. 78), par Ordo : `mineure` / `majeure`.
 * `resume` = paraphrase courte en français ; ne jamais recopier le texte du livre.
 */
export const SEVERITE_SAVOIR_INTERDIT = Object.freeze({
  hereticus: Object.freeze({
    mineure: Object.freeze({ id: 'mineure', resume: 'Contact avec des personnages infracteurs connus pour travailler avec des agents radicaux de l’Ordo Hereticus (hereteks, psykers renégats, contrebandiers).', page: 78 }),
    majeure: Object.freeze({ id: 'majeure', resume: 'Connaissance de la sorcellerie du Warp et de pouvoirs psychiques interdits, hors des bornes de l’Impérium.', page: 78 })
  }),
  malleus: Object.freeze({
    mineure: Object.freeze({ id: 'mineure', resume: 'Identification de connaissances sur les démons, le Chaos et les cultes qui seraient autrement censurées.', page: 78 }),
    majeure: Object.freeze({ id: 'majeure', resume: 'Connaissance de la façon d’invoquer et de lier des démons (hôtes de démons, Lames de démons).', page: 78 })
  }),
  xenos: Object.freeze({
    mineure: Object.freeze({ id: 'mineure', resume: 'Connaissance d’objets xenos, comment les obtenir et les utiliser.', page: 78 }),
    majeure: Object.freeze({ id: 'majeure', resume: 'Connaissance des services xenos, comment les contacter et les utiliser (chasseurs de primes xenos, guides en espace frontalier).', page: 78 })
  })
});

/**
 * Conséquences d'un Savoir interdit (IGG p. 78) : réponses sociétales (communes aux trois
 * Ordos), effets négatifs et effets positifs (dont Supériorité contre les ennemis concernés,
 * `superiorite: true`). Chaque effet négatif/positif porte l'`ordo` auquel il se rapporte
 * (colonnes de la table p. 78 : Hereticus, Malleus, Xenos).
 */
export const CONSEQUENCES_SAVOIR_INTERDIT = Object.freeze({
  societales: Object.freeze([
    Object.freeze({ id: 'autorites-imperiales', resume: 'La connaissance interdite attire l’attention des autorités impériales (Arbites, investigateurs du Ministorum, inquisiteurs) qui cherchent à l’éradiquer et à purger ceux qui la détiennent, personnages compris.', page: 78 }),
    Object.freeze({ id: 'ennemis', resume: 'Les ennemis des personnages cherchent à s’emparer de la connaissance ou à les détourner de l’Impérium (démons en négociation, Aeldari perfides).', page: 78 })
  ]),
  negatives: Object.freeze([
    Object.freeze({ id: 'foi-affaiblie', ordo: 'hereticus', resume: 'Connaissances de cultes, outils d’infracteurs et fréquentation d’abhumains ou de misérables affaiblissent la foi en l’Impérium et tachent l’âme comme un gain de Corruption.', page: 78 }),
    Object.freeze({ id: 'subtilite-recidive', ordo: 'hereticus', resume: 'L’usage de ressources de récidivistes peut se répandre et peser sur la Subtilité.', page: 78 }),
    Object.freeze({ id: 'tomes-du-chaos', ordo: 'malleus', resume: 'Tomes du Chaos, connaissance du Warp et consorts transmettent de la Corruption.', page: 78 }),
    Object.freeze({ id: 'phenomenes-warp', ordo: 'malleus', resume: 'Toute activité démoniaque dans la zone peut causer des Phénomènes psychiques, pesant sur la Subtilité.', page: 78 }),
    Object.freeze({ id: 'esprit-marque-xenos', ordo: 'xenos', resume: 'Le contact avec des créatures ou de l’équipement xenos peut briser l’esprit ou laisser une tache sur la psyché, équivalente à de la Corruption.', page: 78 }),
    Object.freeze({ id: 'subtilite-xenos', ordo: 'xenos', resume: 'La fréquentation d’entités xenos peut se répandre et peser sur la Subtilité.', page: 78 })
  ]),
  positifs: Object.freeze([
    Object.freeze({ id: 'cultes-identifies', ordo: 'hereticus', superiorite: true, resume: 'Identifier les cultes et leurs différences : Supériorité contre les ennemis concernés.', page: 78 }),
    Object.freeze({ id: 'demons-bannis', ordo: 'malleus', superiorite: true, resume: 'Connaître la façon de bannir les démons et leurs capacités : Supériorité contre les ennemis concernés.', page: 78 }),
    Object.freeze({ id: 'tactiques-xenos', ordo: 'xenos', superiorite: true, resume: 'Connaître leurs tactiques, armes et capacités : Supériorité contre les ennemis concernés.', page: 78 })
  ]),
  page: 78
});

// ---------------------------------------------------------------------------
// Exposition à la Corruption et réduction Tech-Adept (Core p. 221 ; PL p. 126-127)
// ---------------------------------------------------------------------------

/**
 * Seuil de Corruption = bonus de FM + bonus d'E, son somme (Core p. 221 ;
 * PL p. 127 : idem pour le Tech-Adept). Au-delà, danger de succomber.
 */
export function seuilCorruptionDe(acteur) {
  return bonusCarac(acteur?.carac?.FM) + bonusCarac(acteur?.carac?.E);
}

/**
 * Niveau d'exposition effectif (PL p. 126-127) : un Tech-Adept possédant au moins 2 augmétiques
 * (`nbAugmetiques >= 2`) voit toute exposition ordinaire réduite d'un cran (majeure -> moderee ->
 * mineure -> aucune). Une exposition d'origine technologique n'est jamais réduite (PL p. 126-127).
 */
export function niveauExpositionEffectif(niveau, { origine = 'ordinaire', nbAugmetiques = 0 } = {}) {
  if (niveau !== 'aucune' && !(niveau in EXPOSITIONS_CORRUPTION)) {
    throw new RangeError(`Niveau d'exposition inconnu : ${niveau}`);
  }
  if (origine === 'ordinaire' && (Number(nbAugmetiques) || 0) >= 2) {
    const i = NIVEAUX_EXPOSITION.indexOf(niveau);
    return NIVEAUX_EXPOSITION[Math.max(0, i - 1)]; // un cran de moins, « aucune » reste « aucune »
  }
  return niveau; // origine technologique (PL p. 126-127) ou moins de 2 augmétiques : inchangé
}

/**
 * Résout une exposition à la Corruption (Core p. 221 ; PL p. 126-127).
 * params : `{ acteur, niveau, origine = 'ordinaire', competenceResistance?, caracFallback?,
 * nbAugmetiques = 0, bonusDR = 0, avantages = [], desavantages = [],
 * optionId? }` ; `des` en second argument. Sans compétence explicite : Tech (repli Int) pour une
 * origine technologique (PL p. 126), Discipline (repli FM) sinon ; `caracFallback` suit la
 * compétence parente (p. 92 : Endurance -> E).
 *
 * - Niveau réduit à 'aucune' (Tech-Adept, PL p. 126) -> gain 0, aucun test.
 * - Sinon test de résistance Intermédiaire (+0) : Endurance pour une influence physique,
 *   Discipline pour une corruption spirituelle (Core p. 221), Tech pour une origine
 *   technologique (PL p. 126). En succès, le gain est réduit du DR (min 0, p. 221) ;
 *   en échec, le gain est intégral.
 * - Si l'Avantage laisse le choix d'inverser (p. 189) et sans `optionId`, retourne
 *   `{ enAttenteInversion: true, apercu }` sans jamais contourner le choix du MJ.
 * - `inspiredDefiance: true` (talent IPG p. 65) ajoute un Avantage au test quand la compétence
 *   de résistance est Discipline ou Endurance/Fortitude (jamais Tech).
 */
export function resoudreExpositionCorruption(params, des) {
  const {
    acteur, niveau, origine = 'ordinaire', nbAugmetiques = 0, bonusDR = 0,
    avantages = [], desavantages = [], optionId, inspiredDefiance = false
  } = params ?? {};
  // PL p. 126 : une origine technologique se résiste avec Tech (carac. Int), sinon Discipline (FM) ;
  // une compétence explicite prime, avec sa caractéristique de repli (p. 92 : Endurance -> E).
  const competenceResistance = params?.competenceResistance ?? (origine === 'technologique' ? 'Tech' : 'Discipline');
  const caracFallback = params?.caracFallback ?? caracFallbackDe(competenceResistance);
  if (!acteur) throw new RangeError('resoudreExpositionCorruption exige params.acteur.');
  if (niveau !== 'aucune' && !(niveau in EXPOSITIONS_CORRUPTION)) {
    throw new RangeError(`Niveau d'exposition inconnu : ${niveau}`);
  }
  const desN = normaliserDes(des);
  const niveauEff = niveauExpositionEffectif(niveau, { origine, nbAugmetiques });
  const corruptionAvant = Number(acteur.corruption ?? 0) || 0;
  const seuil = seuilCorruptionDe(acteur);
  const base = {
    enAttenteInversion: false, gain: 0, corruptionApres: corruptionAvant,
    depasseSeuil: corruptionAvant > seuil, niveauEffectif: niveauEff, origine,
    page: origine === 'technologique' ? 126 : 221
  };
  if (niveauEff === 'aucune') {
    // PL p. 126 : une exposition mineure ne gêne pas du tout le Tech-Adept (>= 2 augmétiques)
    return { ...base, test: null };
  }
  const seuilTest = seuilDe(acteur, competenceResistance, caracFallback);
  // IPG p. 65 (Inspired Defiance) : Avantage aux tests d'Endurance (Fortitude) et de Discipline pour résister à la Corruption
  const avantagesEff = inspiredDefiance === true && /(Discipline|Fortitude|Endurance)/.test(competenceResistance)
    ? [...avantages, 'inspired-defiance']
    : avantages;
  const jet = d100(desN, { id: acteur.id, competence: competenceResistance, motif: 'resistance-corruption', origine, niveau });
  let ap = prevoirTest({ seuil: seuilTest, jet, difficulte: 'intermediaire', kind: 'test', avantages: avantagesEff, desavantages, bonusDR }); // Challenging (+0), p. 221
  if (ap.choixRequis) {
    if (optionId) {
      ap = selectionnerOptionTest(ap, optionId); // p. 189 : le MJ a choisi l'inversion
    } else {
      return { enAttenteInversion: true, apercu: ap, acteur, niveauEffectif: niveauEff, origine };
    }
  }
  const brut = EXPOSITIONS_CORRUPTION[niveauEff];
  const gain = ap.reussi ? Math.max(0, brut - ap.dr) : brut; // p. 221 : réussite -> réduction de DR, min 0
  const corruptionApres = corruptionAvant + gain;
  return {
    ...base, gain, corruptionApres,
    depasseSeuil: corruptionApres > seuil,
    test: ap
  };
}

// ---------------------------------------------------------------------------
// Test de seuil, Dissolution et Limite de l'âme (Core p. 220-224 ; PL p. 127-128)
// ---------------------------------------------------------------------------

/**
 * Lance 1d100 sur `table` en ignorant/relançant tout résultat déjà possédé par l'acteur
 * (Core p. 224 : on relance tant que le résultat tiré est déjà possédé par l'acteur).
 * Retourne `{ jet, entree, relances }` (relances = nombre de jets écartés).
 */
function tirerTableSansDoublon(desN, acteurId, possedes, table, motif) {
  const ids = new Set((possedes ?? []).map(p => (typeof p === 'string' ? p : p?.id)));
  let relances = 0;
  for (let tentative = 0; tentative < 100; tentative++) {
    const jet = d100(desN, { id: acteurId, motif, jet: tentative + 1 });
    const entree = consulterPlage(table, jet);
    if (!ids.has(entree.id)) return { jet, entree, relances };
    relances += 1; // p. 224 : résultat déjà possédé -> on relance
  }
  throw new RangeError('Table épuisée : tous les résultats sont déjà possédés (p. 224).');
}

/** Types de Dissolution qui sont une « mutation tirée » au sens de p. 220 (« Forger son âme »). */
const TYPES_MUTATION_TIREE = Object.freeze(['mutation', 'marque-chaos', 'mutations-subtiles']);

/** Nom français d'une entrée des tables, résolu par `id` (Mutations p. 222, Malignités p. 223). */
export function nomEntreeTable(id) {
  return TABLE_MUTATIONS.find(e => e.id === id)?.nom ?? TABLE_MALIGNITES.find(e => e.id === id)?.nom ?? id;
}

/**
 * Nom français lisible d'une Dissolution : nom de l'entrée pour une Mutation (p. 222), une
 * Malignité (p. 223), une Marque du Chaos (IGG p. 50) ou un Péril de la Technologie (PL p. 128) ;
 * « <positive> et <négative> » pour les Mutations subtiles (IPG p. 66, ids résolus dans
 * `TABLE_MUTATIONS` / `TABLE_MALIGNITES`). Renvoie `null` si `dissolution` est null.
 */
export function nomDissolution(dissolution) {
  if (!dissolution) return null;
  if (dissolution.type === 'mutations-subtiles') {
    return `${nomEntreeTable(dissolution.positif)} et ${nomEntreeTable(dissolution.negatif)}`;
  }
  return dissolution.entree?.nom ?? null;
}

/**
 * Test de seuil de Corruption (Core p. 221, 224 ; PL p. 127) : quand la Corruption dépasse le
 * seuil, test Intermédiaire (+0) d'Endurance ou de Discipline (Core p. 221) — de Tech pour un
 * Tech-Adept submergé par la Corruption technologique (PL p. 127).
 * params : `{ acteur, competence = 'Discipline', caracFallback = 'FM', forgerAme?,
 * origine?, avantages = [], desavantages = [], optionId? }` ; `des` en second argument.
 * `forgerAme` absent (`undefined`) se distingue de `false` : il signifie « proposer le choix
 * après le tirage » (p. 220).
 *
 * - Succès -> `resiste: true` (à retester au prochain gain tant que corruption > seuil, p. 221).
 * - Échec (p. 224 ; PL p. 127) -> Dissolution : on retire d'abord bonusCarac(FM) points de
 *   Corruption (min 0), puis 1d10 (pair -> Mutation p. 222, impair -> Malignité p. 223 ;
 *   pour une dissolution technologique, 1d100 direct sur les Périls de la Technologie,
 *   PL p. 128), puis 1d100 en relançant tout résultat déjà possédé (p. 224).
 * - Limite de l'âme (p. 224) : plus de mutations que le bonus d'E, ou plus de malignités que
 *   le bonus de FM -> `progenitureChaos: true` (Chaos Spawn p. 345, sous contrôle du MJ).
 * - `taintedVessel: true` (talent IPG p. 67) : immunisé contre les effets mutants de la Corruption —
 *   la perte de Corruption (bonus de FM, p. 224) s'applique toujours, mais `dissolution` vaut `null`
 *   et le retour porte `immuniseMutation: true`.
 * - `utiliserMutationsSubtiles: true` (talent IPG p. 66) : en cas de Dissolution, on lance deux
 *   1d100 indépendants (un pour la colonne positive, un pour la colonne négative de
 *   `TABLE_MUTATIONS_SUBTILES`, p. 66), en relançant seulement la colonne en doublon (p. 66, 224),
 *   et l'on applique la paire obtenue, `dissolution.type === 'mutations-subtiles'`.
 * - Options IGG (éteintes par défaut, voir `OPTIONS_INQUISITION_DEFAUT`) :
 *   - `options.possessionDemoniaque === true` + `acteur.possession.actif === true` : la limite de
 *     l'âme Core p. 224 est levée (IGG p. 80 : `progenitureChaos` forcé à false malgré mutations
 *     > BE ou malignités > BFM) et le palier de possession de l'acteur est mis à jour
 *     (`palierPossessionDe`) ;
 *   - `options.marquesPhysiquesChaos === true` + `utiliserMarquesChaos === true` : en cas de
 *     Dissolution standard, la table des Marques physiques du Chaos (IGG p. 50, avec relance
 *     de doublon p. 224) se SUBSTITUE à celle des Mutations quand le 1d10 est pair — un seul
 *     résultat par Dissolution (p. 224 ; p. 49 : la table p. 50 élargit l'éventail des
 *     malformations, elle n'ajoute pas un second tirage). La marque est ajoutée à
 *     `acteur.marquesChaos` et rapportée dans `dissolution` (`type: 'marque-chaos'`, avec
 *     l'éventuelle `noteCoquille`).
 * - « Forger son âme » (Brûler 1 Destin, p. 220) : le choix se fait APRÈS le tirage, et seulement
 *   quand la Dissolution tire une « mutation tirée » au sens de p. 220 : une Mutation (p. 222),
 *   une Marque du Chaos tirée à sa place (option IGG p. 49-50, 1d10 pair) ou la paire de
 *   Mutations subtiles (talent IPG p. 66 — la paire est indivisible, on refuse les deux ou on
 *   garde les deux). Jamais pour une Malignité (p. 223), un Péril de la Technologie (PL p. 128)
 *   ou un Réceptacle souillé (Tainted Vessel, IPG p. 67) :
 *   - `forgerAme: true` + mutation tirée -> refusée : `forgerAme: true`, `perteCorruption: 0`,
 *     acteur inchangé (p. 220 : « la mutation est refusée, donc on ne perd aucune Corruption »),
 *     la dissolution reste tirée et rapportée ;
 *   - `forgerAme` absent (`undefined`, distinct de `false`) + mutation tirée ->
 *     `{ enAttenteForgerAme: true, acteurApres }` (`acteur` = acteur inchangé) : le MJ choisit ;
 *   - toute autre dissolution (malignité, péril tech) n'est jamais proposée.
 */
export function resoudreTestSeuilCorruption(params, des) {
  const {
    acteur, forgerAme, origine = null, avantages = [], desavantages = [], optionId,
    taintedVessel = false, utiliserMutationsSubtiles = false, utiliserMarquesChaos = false,
    options = null
  } = params ?? {};
  // PL p. 127 : un Tech-Adept submergé par la Corruption technologique teste Tech (carac. Int) ;
  // une compétence explicite prime, avec sa caractéristique de repli (p. 92 : Endurance -> E).
  const competence = params?.competence ?? (origine === 'technologique' ? 'Tech' : 'Discipline');
  const caracFallback = params?.caracFallback ?? caracFallbackDe(competence);
  if (!acteur) throw new RangeError('resoudreTestSeuilCorruption exige params.acteur.');
  const desN = normaliserDes(des);
  // IGG p. 80 : sous possession démoniaque (option activée), la limite de l'âme p. 224 est levée
  const possessionActive = options?.possessionDemoniaque === true && acteur?.possession?.actif === true;
  const acteurBase = possessionActive ? avecPalierPossession(acteur) : acteur;
  const seuilC = seuilCorruptionDe(acteur);
  const corruptionAvant = Number(acteur.corruption ?? 0) || 0;
  const seuilTest = seuilDe(acteur, competence, caracFallback);
  const jet = d100(desN, { id: acteur.id, competence, motif: 'test-seuil-corruption' });
  let ap = prevoirTest({ seuil: seuilTest, jet, difficulte: 'intermediaire', kind: 'test', avantages, desavantages }); // Challenging (+0), p. 221
  if (ap.choixRequis) {
    if (optionId) {
      ap = selectionnerOptionTest(ap, optionId); // p. 189 : le MJ a choisi l'inversion
    } else {
      return { enAttenteInversion: true, apercu: ap, acteur };
    }
  }
  const base = {
    enAttenteInversion: false, acteur: acteurBase, test: ap, resiste: false,
    depasseSeuil: corruptionAvant > seuilC,
    progenitureChaos: possessionActive ? false : limiteAme(acteur), // IGG p. 80 : limite de l'âme levée
    palierPossession: possessionActive ? (acteurBase.possession?.palier ?? null) : null
  };
  if (ap.reussi) {
    // p. 221 : on résiste pour l'instant, mais il faudra retester au prochain gain de Corruption
    return { ...base, resiste: true, dissolution: null, forgerAme: false };
  }
  // Échec -> Dissolution (p. 224 ; PL p. 127 pour la Corruption technologique) — toujours tirée,
  // même si « Forger son âme » sera finalement refusé (p. 220 : le choix se fait APRÈS le tirage)
  const technologique = origine === 'technologique' || competence === 'Tech'; // PL p. 127 : test de Tech
  const perte = bonusCarac(acteur.carac?.FM); // p. 224 / PL p. 127 : on retire d'abord le bonus de FM
  let acteur2 = { ...acteur, corruption: Math.max(0, corruptionAvant - perte) };
  let dissolution;
  if (technologique) {
    // PL p. 127-128 : 1d100 direct sur la table des Périls de la Technologie
    const { jet: jetD100, entree, relances } = tirerTableSansDoublon(desN, acteur.id, acteur2.perilsTech ?? [], TABLE_PERILS_TECHNOLOGIE, 'table-peril-technologie');
    acteur2 = { ...acteur2, perilsTech: [...(acteur2.perilsTech ?? []), entree.id] };
    dissolution = { type: 'peril-tech', jetD100, entree, relances, page: 128 };
  } else if (taintedVessel === true) {
    // IPG p. 67 (Tainted Vessel) : immunisé contre les effets mutants de la Corruption — la perte de
    // Corruption (bonus de FM, p. 224) s'applique toujours, mais aucune mutation/malignité n'est tirée.
    dissolution = null; // le retour porte `immuniseMutation: true`
  } else if (utiliserMutationsSubtiles === true) {
    // IPG p. 66 (Subtle Mutation) : on lance POUR une mutation positive ET POUR une négative ;
    // les deux colonnes de la table sont deux listes indépendantes -> deux 1d100 (un par colonne),
    // en relançant seulement la colonne dont le résultat est déjà possédé (p. 66 : « on relance
    // si l'on obtient un doublon » ; p. 224)
    const idsPossedes = new Set([...(acteur2.mutations ?? []), ...(acteur2.malignites ?? [])].map(p => (typeof p === 'string' ? p : p?.id)));
    const tirerColonne = (colonne) => {
      let relances = 0;
      for (let tentative = 0; tentative < 100; tentative++) {
        const jetC = d100(desN, { id: acteur.id, motif: `table-mutation-subtile-${colonne}`, jet: tentative + 1 });
        const r = consulterMutationSubtile(jetC, colonne);
        if (!idsPossedes.has(r.id)) return { jet: jetC, entree: r, relances };
        relances += 1; // p. 66 + p. 224 : doublon -> on relance la seule colonne concernée
      }
      throw new RangeError('Table des Mutations subtiles épuisée : tous les résultats sont déjà possédés (p. 66, 224).');
    };
    const pos = tirerColonne('positif');
    const neg = tirerColonne('negatif');
    let muts = acteur2.mutations ?? [];
    let mals = acteur2.malignites ?? [];
    if (pos.entree.table === 'mutations') muts = [...muts, pos.entree.id]; else mals = [...mals, pos.entree.id];
    if (neg.entree.table === 'mutations') muts = [...muts, neg.entree.id]; else mals = [...mals, neg.entree.id];
    acteur2 = { ...acteur2, mutations: muts, malignites: mals };
    dissolution = {
      type: 'mutations-subtiles',
      jetD100Positif: pos.jet, jetD100Negatif: neg.jet, // p. 66 : deux 1d100 indépendants
      positif: pos.entree.id, negatif: neg.entree.id,
      relancesPositif: pos.relances, relancesNegatif: neg.relances, relances: pos.relances + neg.relances,
      noteCoquille: pos.entree.noteCoquille ?? neg.entree.noteCoquille ?? null,
      page: 66
    };
  } else {
    const jetD10 = lancerDes(desN, '1d10', { id: acteur.id, motif: 'dissolution-type' });
    const type = jetD10 % 2 === 0 ? 'mutation' : 'malignite'; // p. 224 : pair -> Mutations, impair -> Malignancies
    const marques = options?.marquesPhysiquesChaos === true && utiliserMarquesChaos === true && type === 'mutation';
    // IGG p. 49-50 (option activée) : un seul résultat par Dissolution (p. 224) — quand le 1d10
    // est pair, la table des Marques du Chaos (p. 50) se substitue à celle des Mutations (p. 222)
    if (marques) {
      const { jet: jetD100, entree, relances } = tirerTableSansDoublon(desN, acteur.id, acteur2.marquesChaos ?? [], TABLE_MARQUES_CHAOS, 'table-marques-chaos');
      acteur2 = { ...acteur2, marquesChaos: [...(acteur2.marquesChaos ?? []), entree.id] };
      dissolution = {
        type: 'marque-chaos', jetD10, jetD100, entree, relances,
        noteCoquille: entree.noteCoquille ?? null, page: 50
      };
    } else {
      const table = type === 'mutation' ? TABLE_MUTATIONS : TABLE_MALIGNITES;
      const possedes = type === 'mutation' ? (acteur2.mutations ?? []) : (acteur2.malignites ?? []);
      const { jet: jetD100, entree, relances } = tirerTableSansDoublon(desN, acteur.id, possedes, table, type === 'mutation' ? 'table-mutation' : 'table-malignite');
      acteur2 = type === 'mutation'
        ? { ...acteur2, mutations: [...possedes, entree.id] }
        : { ...acteur2, malignites: [...possedes, entree.id] };
      dissolution = { type, jetD10, jetD100, entree, relances, page: type === 'mutation' ? 222 : 223 };
    }
  }
  const acteurFinal = possessionActive ? avecPalierPossession(acteur2) : acteur2; // IGG p. 81 : palier mis à jour
  const resFinal = {
    ...base,
    acteur: acteurFinal,
    resiste: false,
    forgerAme: false,
    perteCorruption: perte,
    dissolution,
    immuniseMutation: taintedVessel === true, // IPG p. 67 (Tainted Vessel)
    // p. 221 + p. 224 : après Dissolution, le bonus de FM a été retiré -> on réévalue le dépassement du seuil
    depasseSeuil: acteurFinal.corruption > seuilC,
    progenitureChaos: possessionActive ? false : limiteAme(acteurFinal), // p. 224 ; IGG p. 80 : limite levée sous possession
    ...(possessionActive ? { palierPossession: acteurFinal.possession?.palier ?? null } : {})
  };
  if (TYPES_MUTATION_TIREE.includes(dissolution?.type) && forgerAme === true) {
    // p. 220 « Forger son âme » : la mutation tirée (Mutation p. 222, Marque du Chaos IGG p. 50
    // ou paire de Mutations subtiles IPG p. 66) est refusée — aucune perte de Corruption,
    // l'acteur reste inchangé (la dissolution a quand même été tirée et reste rapportée)
    return {
      ...resFinal,
      acteur: acteurBase,
      forgerAme: true,
      perteCorruption: 0, // p. 220 : la mutation est refusée, donc on ne perd aucune Corruption
      depasseSeuil: corruptionAvant > seuilC,
      progenitureChaos: possessionActive ? false : limiteAme(acteurBase),
      ...(possessionActive ? { palierPossession: acteurBase.possession?.palier ?? null } : {})
    };
  }
  if (TYPES_MUTATION_TIREE.includes(dissolution?.type) && forgerAme === undefined) {
    // p. 220 : le choix se fait APRÈS le tirage — proposition au MJ (acteurApres = après dissolution)
    return { ...resFinal, enAttenteForgerAme: true, acteur: acteurBase, acteurApres: acteurFinal, forgerAme: false };
  }
  return resFinal;
}

/** Limite de l'âme (p. 224) : plus de mutations que le bonus d'E, ou plus de malignités que le bonus de FM. */
function limiteAme(acteur) {
  return (acteur?.mutations ?? []).length > bonusCarac(acteur?.carac?.E)
    || (acteur?.malignites ?? []).length > bonusCarac(acteur?.carac?.FM);
}

// ---------------------------------------------------------------------------
// Absolution (Core p. 225)
// ---------------------------------------------------------------------------

/**
 * Absolution (p. 225) : réduit la Corruption de `montant` (sans jamais passer sous 0).
 * Le montant exact des efforts requis est laissé au MJ (p. 225).
 */
export function appliquerAbsolution({ corruption = 0, montant = 0 } = {}) {
  const avant = Number(corruption) || 0;
  const m = Math.max(0, Number(montant) || 0);
  return { avant, montant: m, apres: Math.max(0, avant - m), page: 225 };
}

// ---------------------------------------------------------------------------
// Talents et activités de l'Inquisition (IPG p. 65-67, 80, 130)
// ---------------------------------------------------------------------------

/**
 * Tirage d'une Lame de démon (Daemonblade) à la dégainée (IPG p. 80) : une fois par rencontre,
 * test Intermédiaire (+0) de Discipline ; en échec, le porteur gagne 2 points de Corruption.
 * params : `{ acteur, avantages = [], desavantages = [], optionId? }` ; `des` en second argument.
 */
export function resoudreTirageDaemonblade({ acteur, avantages = [], desavantages = [], optionId } = {}, des) {
  if (!acteur) throw new RangeError('resoudreTirageDaemonblade exige params.acteur.');
  const desN = normaliserDes(des);
  const competence = 'Discipline';
  const seuilTest = seuilDe(acteur, competence, 'FM');
  const jet = d100(desN, { id: acteur.id, competence, motif: 'tirage-daemonblade' });
  let ap = prevoirTest({ seuil: seuilTest, jet, difficulte: 'intermediaire', kind: 'test', avantages, desavantages }); // Challenging (+0), p. 80
  if (ap.choixRequis) {
    if (optionId) {
      ap = selectionnerOptionTest(ap, optionId); // p. 189 : le MJ a choisi l'inversion
    } else {
      return { enAttenteInversion: true, apercu: ap, acteur };
    }
  }
  const corruptionAvant = Number(acteur.corruption ?? 0) || 0;
  const gain = ap.reussi ? 0 : 2; // p. 80 : échec -> +2 Corruption
  const corruptionApres = corruptionAvant + gain;
  return {
    enAttenteInversion: false,
    test: ap,
    reussi: ap.reussi,
    gain,
    corruptionAvant,
    corruptionApres,
    acteur: { ...acteur, corruption: corruptionApres },
    page: 80
  };
}

/**
 * Arme Tainted (p. 80) : chaque fois que le porteur dépense ou brûle un Point de Destin en rapport
 * avec l'arme, il gagne 2 points de Corruption. Fonction pure (aucun dé).
 */
export function corruptionArmeTainted(acteur, { depenseOuBruleDestin = false } = {}) {
  if (!acteur) throw new RangeError('corruptionArmeTainted exige un acteur.');
  const corruptionAvant = Number(acteur.corruption ?? 0) || 0;
  const gain = depenseOuBruleDestin ? 2 : 0; // p. 80 : +2 Corruption par Point de Destin dépensé/brûlé avec l'arme
  const corruptionApres = corruptionAvant + gain;
  return {
    depenseOuBruleDestin,
    gain,
    corruptionAvant,
    corruptionApres,
    acteur: { ...acteur, corruption: corruptionApres },
    page: 80
  };
}

/** Difficultés du test d'annulation d'une exposition par Fortify Sanctity (IPG p. 130). */
const DIFFICULTES_FORTIFY_SANCTITY = Object.freeze({ mineure: 'intermediaire', moderee: 'difficile', majeure: 'tres-ardu' });

/**
 * Fortify Sanctity (IPG p. 130) : pour chaque point de blessures max réduit (jusqu'à BE) lors de
 * la préparation, le personnage peut tenter d'annuler une Exposition à la Corruption lors de la
 * prochaine mission, par un test de `competence` (Discipline (Sang-froid) ou Endurance (Douleur)) ;
 * difficulté selon la gravité : mineure = Intermédiaire (+0), modérée = Difficile (-10),
 * majeure = Très ardu (-30). Succès -> l'exposition est annulée (`annuleExposition: true`).
 * `chargesMax` = BE : nombre max d'expositions annulables (autant que de points de blessures max réduits).
 * params : `{ acteur, niveau, competence = 'Discipline (Sang-froid)', caracFallback?, avantages = [],
 * desavantages = [], optionId? }` ; `des` en second argument.
 */
export function resoudreFortifySanctity({ acteur, niveau, competence = 'Discipline (Sang-froid)', caracFallback, avantages = [], desavantages = [], optionId } = {}, des) {
  if (!acteur) throw new RangeError('resoudreFortifySanctity exige params.acteur.');
  if (!(niveau in EXPOSITIONS_CORRUPTION)) throw new RangeError(`Niveau d'exposition inconnu : ${niveau}`);
  const desN = normaliserDes(des);
  const diff = DIFFICULTES_FORTIFY_SANCTITY[niveau]; // p. 130
  // p. 92 : Fortitude/Endurance -> E ; Discipline -> FM (via caracFallbackDe)
  const fb = caracFallback ?? (/^(Endurance|Fortitude)/.test(competence) ? 'E' : caracFallbackDe(competence));
  const seuilTest = seuilDe(acteur, competence, fb);
  const jet = d100(desN, { id: acteur.id, competence, motif: 'fortify-sanctity', niveau });
  let ap = prevoirTest({ seuil: seuilTest, jet, difficulte: diff, kind: 'test', avantages, desavantages });
  if (ap.choixRequis) {
    if (optionId) {
      ap = selectionnerOptionTest(ap, optionId); // p. 189 : le MJ a choisi l'inversion
    } else {
      return { enAttenteInversion: true, apercu: ap, acteur, niveau };
    }
  }
  return {
    enAttenteInversion: false,
    test: ap,
    reussi: ap.reussi,
    annuleExposition: ap.reussi, // p. 130 : succès -> la Corruption ne s'installe pas
    niveau,
    difficulte: diff,
    competence,
    chargesMax: bonusCarac(acteur.carac?.E), // p. 130 : max BE expositions annulables
    page: 130
  };
}

// ---------------------------------------------------------------------------
// Rites binaires et Noosphère (PL p. 122-125, 129-131)
// ---------------------------------------------------------------------------

/**
 * Rite binaire (PL p. 122-125). params : `{ acteur, competence = 'Tech', caracFallback = 'Int',
 * difficulte = 'intermediaire', origineObjet = 'imperium', avantages = [], desavantages = [],
 * optionId? }` ; `des` en second argument. Le rite n'accorde Avantage que si le MJ juge le rite
 * approprié, sinon Désavantage (p. 122) : passer `avantages: ['rite-binaire']` ou
 * `desavantages: ['rite-inapproprie']`.
 *
 * - Si le test est une maladresse (double en échec ou 99-00, p. 188, 213), on consulte la table
 *   des Tech Fumbles (PL p. 125) avec un nouveau 1d100.
 * - Si l'objet est d'origine xenos ou porte la marque du Chaos, on lance deux 1d100 et on
 *   retient le plus élevé (PL p. 125), et l'on signale le risque d'Exposition à la Corruption
 *   dès la manipulation de telles machines (PL p. 125, 126) ; le fumble 81-90 vaut en outre
 *   Exposition mineure à la Corruption même sur un objet impérial (PL p. 125, 127).
 */
export function resoudreRiteBinaire(params, des) {
  const {
    acteur, competence = 'Tech', caracFallback = 'Int', difficulte = 'intermediaire',
    origineObjet = 'imperium', avantages = [], desavantages = [], optionId
  } = params ?? {};
  if (!acteur) throw new RangeError('resoudreRiteBinaire exige params.acteur.');
  const desN = normaliserDes(des);
  const seuil = seuilDe(acteur, competence, caracFallback);
  const jet = d100(desN, { id: acteur.id, competence, motif: 'rite-binaire', origineObjet });
  let ap = prevoirTest({ seuil, jet, difficulte, kind: 'test', avantages, desavantages });
  if (ap.choixRequis) {
    if (optionId) {
      ap = selectionnerOptionTest(ap, optionId); // p. 189 : le MJ a choisi l'inversion
    } else {
      return { enAttenteInversion: true, apercu: ap, acteur, origineObjet };
    }
  }
  const maladresse = estMaladresse(ap);
  const xenosOuChaos = origineObjet === 'xenos' || origineObjet === 'chaos';
  let fumble = null;
  if (maladresse) {
    // PL p. 125 : maladresse -> on lance sur la table des Tech Fumbles
    if (xenosOuChaos) {
      // PL p. 125 : objet xenos ou du Chaos -> deux jets 1d100, on retient le plus élevé
      const j1 = d100(desN, { id: acteur.id, motif: 'tech-fumble', essai: 1, origineObjet });
      const j2 = d100(desN, { id: acteur.id, motif: 'tech-fumble', essai: 2, origineObjet });
      const jetRetenu = Math.max(j1, j2);
      fumble = { jets: [j1, j2], jetRetenu, entree: consulterTechFumble(jetRetenu), doubleJet: true, page: 125 };
    } else {
      const jetRetenu = d100(desN, { id: acteur.id, motif: 'tech-fumble', origineObjet });
      fumble = { jets: [jetRetenu], jetRetenu, entree: consulterTechFumble(jetRetenu), doubleJet: false, page: 125 };
    }
  }
  return {
    enAttenteInversion: false,
    acteur,
    test: ap,
    maladresse,
    origineObjet,
    fumble,
    // PL p. 125 : manipuler une machine xenos ou touchée par le Chaos compte souvent comme une
    // Exposition à la Corruption (p. 126), même sans maladresse ; et le fumble 81-90 (la-chair-est-faible)
    // vaut Exposition mineure à la Corruption (p. 127), même sur un objet impérial.
    risqueExpositionCorruption: xenosOuChaos || fumble?.entree?.id === 'la-chair-est-faible'
  };
}

/** Présence de l’augmétique noosphérique « Noospheric data-tether » (PL p. 97) dans `acteur.augmetiques`. */
export function aDataTetherNoospherique(acteur) {
  const augs = acteur?.augmetiques ?? [];
  return (augs ?? []).find(a => {
    const texte = typeof a === 'string' ? a : `${a?.id ?? ''} ${a?.nom ?? ''}`;
    return /noosph[eé]r/i.test(texte);
  }) ?? null;
}

/**
 * Connexion à la noosphère (PL p. 131). Règle dure : il faut impérativement l’augmétique
 * « Noospheric data-tether » (PL p. 97). Test Intermédiaire (+0) de Discipline (Sang-froid) ;
 * en échec, la noosphère rejette la connexion et l’on peut réessayer à un tour ultérieur.
 * params : `{ acteur, avantages = [], desavantages = [], optionId? }` ; `des` en second argument.
 */
export function connexionNoosphere(params, des) {
  const { acteur, avantages = [], desavantages = [], optionId } = params ?? {};
  if (!acteur) throw new RangeError('connexionNoosphere exige params.acteur.');
  const desN = normaliserDes(des);
  const tether = aDataTetherNoospherique(acteur);
  if (!tether) {
    // PL p. 131 : règle dure — sans data-tether noosphérique, pas de connexion (PL p. 97)
    return { enAttenteInversion: false, connecte: false, ok: false, raison: 'data-tether-noospherique-absent', acteur, test: null, page: 131 };
  }
  const competence = 'Discipline (Sang-froid)';
  const seuil = seuilDe(acteur, competence, 'FM');
  const jet = d100(desN, { id: acteur.id, competence, motif: 'connexion-noosphere' });
  let ap = prevoirTest({ seuil, jet, difficulte: 'intermediaire', kind: 'test', avantages, desavantages }); // Challenging (+0), PL p. 131
  if (ap.choixRequis) {
    if (optionId) {
      ap = selectionnerOptionTest(ap, optionId); // p. 189 : le MJ a choisi l'inversion
    } else {
      return { enAttenteInversion: true, apercu: ap, acteur, ok: true };
    }
  }
  return { enAttenteInversion: false, ok: true, connecte: ap.reussi, acteur, test: ap, page: 131 };
}

/**
 * Duel noosphérique (PL p. 131) : test opposé (p. 190) de Tech (Security) — ou des compétences
 * passées — entre deux personnages connectés à la même noosphère pour contrôler un système.
 * params : `{ attaquant, defenseur, competenceA = 'Tech', competenceB = 'Tech',
 * caracFallbackA = 'Int', caracFallbackB = 'Int', avantagesA = [], desavantagesA = [],
 * avantagesB = [], desavantagesB = [], optionIdA?, optionIdB? }` ; `des` en second argument.
 *
 * - Le perdant du test opposé subit des blessures (armure ignorée) égales à |drNet|
 *   (PL p. 131 : différence de SL, comme en mêlée).
 * - Toute maladresse dans la noosphère risque la Corruption technologique (PL p. 131, p. 126).
 */
export function duelNoospherique(params, des) {
  const {
    attaquant, defenseur, competenceA = 'Tech', competenceB = 'Tech',
    caracFallbackA = 'Int', caracFallbackB = 'Int',
    avantagesA = [], desavantagesA = [], avantagesB = [], desavantagesB = [],
    optionIdA, optionIdB
  } = params ?? {};
  if (!attaquant || !defenseur) throw new RangeError('duelNoospherique exige params.attaquant et params.defenseur.');
  const desN = normaliserDes(des);
  const jetA = d100(desN, { id: attaquant.id, competence: competenceA, motif: 'duel-noospherique', role: 'attaquant' });
  let apA = prevoirTest({ seuil: seuilDe(attaquant, competenceA, caracFallbackA), jet: jetA, difficulte: 'intermediaire', kind: 'test', avantages: avantagesA, desavantages: desavantagesA });
  const jetB = d100(desN, { id: defenseur.id, competence: competenceB, motif: 'duel-noospherique', role: 'defenseur' });
  let apB = prevoirTest({ seuil: seuilDe(defenseur, competenceB, caracFallbackB), jet: jetB, difficulte: 'intermediaire', kind: 'test', avantages: avantagesB, desavantages: desavantagesB });
  if (apA.choixRequis && !optionIdA) return { enAttenteInversion: true, apercuA: apA, apercuB: apB, attaquant, defenseur };
  if (apB.choixRequis && !optionIdB) return { enAttenteInversion: true, apercuA: apA, apercuB: apB, attaquant, defenseur };
  if (apA.choixRequis) apA = selectionnerOptionTest(apA, optionIdA);
  if (apB.choixRequis) apB = selectionnerOptionTest(apB, optionIdB);
  const oppose = resoudreTestOppose(apA, apB); // p. 190
  const drNet = Math.abs(oppose.drNet);
  // PL p. 131 : seul le perdant du test opposé subit |drNet| blessures (armure ignorée) ;
  // en égalité parfaite, personne ne subit de blessures (laissé au MJ, p. 190).
  const perdant = oppose.gagnant === 'init' ? 'defenseur' : oppose.gagnant === 'adv' ? 'attaquant' : null;
  const cote = (id, ap, role) => ({
    id,
    test: ap,
    reussi: ap.reussi,
    blessures: perdant === role ? drNet : 0, // PL p. 131 : blessures = différence de SL, armure ignorée
    ignoreArmure: perdant === role && drNet > 0,
    maladresse: estMaladresse(ap),
    risqueCorruptionTechnologique: estMaladresse(ap) // PL p. 131 : toute maladresse dans la noosphère risque la Corruption technologique (p. 126)
  });
  return {
    enAttenteInversion: false,
    gagnant: oppose.gagnant === 'init' ? 'attaquant' : oppose.gagnant === 'adv' ? 'defenseur' : null,
    perdant,
    egaliteParfaite: oppose.egaliteParfaite,
    drNet: oppose.drNet,
    attaquant: cote(attaquant.id, apA, 'attaquant'),
    defenseur: cote(defenseur.id, apB, 'defenseur'),
    page: 131
  };
}
