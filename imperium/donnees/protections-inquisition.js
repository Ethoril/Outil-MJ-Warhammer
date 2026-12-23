/**
 * Imperium Maledictum : catalogue Inquisition, lot Q3 — protections, champ de force,
 * outils/equipements personnels et augmetiques du Guide du Joueur Inquisition
 * (Inquisition Player’s Guide, p. 92-97), plus les 3 stimulants sécrétés par la
 * Glande de combat (p. 95).
 * Module de donnees pur : 0 import, aucun acces au DOM.
 *
 * Chaque valeur de jeu est relevee telle qu’imprimee (page PDF = page imprimee, citee dans
 * `source`). Aucune valeur inventee, aucun texte du livre recopié : `resume` est une
 * paraphrase courte en français. Yards = mètres, même valeur sans conversion.
 * Les tableaux ont ete lus dans l’extraction raw du livre (inquisition-joueur.raw.txt,
 * une ligne par entree) : dans le .txt avec mise en page, les colonnes AVAIL/TRAITS de
 * p. 92 et ENC de p. 94 sont decalees par rapport aux lignes.
 *
 * Disponibilite (traduction, comme dans protections-core.js) : Common 'Commune',
 * Scarce 'Rare', Rare 'Très rare', Exotic 'Exotique'.
 *
 * Schema :
 * - Armure (`ARMURES_INQUISITION`, tableau p. 92, fiches p. 92-93, schéma aligné sur I17) :
 *   `{ id, nom, nomEn, localisations, armure, bouclierRating, traits, encombrement,
 *      cout, disponibilite, penaliteDemons, resume, source }`.
 *   - `localisations` : 'tete' | 'bras' | 'corps' | 'jambe' | 'toutes' ; « Special »
 *     (boucliers tenus en main) se lit comme un tableau vide, la protection passant
 *     par `bouclierRating`.
 *   - `armure` : valeur du livre, null pour les boucliers (colonne « - »).
 *   - `penaliteDemons` : malus imprimé (-10 ou -20) applique aux démons et créatures
 *     avec un Seuil Warp pour tous leurs tests contre le porteur (p. 92-93).
 *   - `effets` : effets lus par le moteur (PROTECTIONS_INQUISITION_EFFETS de regles.js) —
 *     `anti-warp` (malus, `demonsSeulement` pour l'Armure gravée), `anti-manifestation` (p. 93).
 * - Champ de force (`CHAMPS_FORCE_INQUISITION`, tableau p. 92) :
 *   `{ id, nom, nomEn, protection, overload, typeChamp, encombrement, cout,
 *      disponibilite, penaliteDemons, resume, source }` ; `typeChamp` reprend le type
 *     de champ de force du livre de base p. 142 ('conversion').
 * - Equipement (`EQUIPEMENTS_INQUISITION`, tableau p. 94 + fiches p. 94-97) :
 *   `{ id, nom, nomEn, categorie: 'outil'|'equipement-personnel', cout, disponibilite,
 *      encombrement, resume, source }`.
 * - Augmetique (`AUGMETIQUES_INQUISITION`, tableau p. 94 + fiches p. 94-96) :
 *   `{ id, nom, nomEn, cout, disponibilite, resume, source }` (ENC « - » du livre = champ absent).
 * - Stimulant (`STIMULANTS_COMBAT_GLAND`, texte p. 95) :
 *   `{ id, nom, nomEn, bonus, duree, fin, resume, source }` ; la règle de fin imprimée
 *   s’applique à n’importe quel stimulant de la glande (p. 95) : test d’Endurance
 *   (Résistance) Intermédiaire (+0) ou état Exténué (mineur).
 */
const figer = o => {
  if (Object.isFrozen(o)) return o;
  for (const k of Object.keys(o)) {
    const v = o[k];
    if (Array.isArray(v)) o[k] = Object.freeze(v.map(x => (x !== null && typeof x === 'object' ? figer(x) : x)));
    else if (v !== null && typeof v === 'object') o[k] = figer(v);
  }
  return Object.freeze(o);
};
const t = (id, valeur) => Object.freeze(valeur === undefined ? { id } : { id, valeur });

const LIVRE = 'Inquisition Joueur';
const src = p => `${LIVRE} p. ${p}`;

/**
 * Armures et boucliers de l’Inquisition, tableau p. 92 (fiches p. 92-93).
 * « Special » = tenu en main (bouclier) : localisations vide, armure null, rating dans `bouclierRating`.
 */
export const ARMURES_INQUISITION = Object.freeze([
  figer({
    id: 'crusader-storm-shield', nom: 'Bouclier tempête de Croisé', nomEn: 'Crusader Storm Shield',
    localisations: [], armure: null, bouclierRating: 4, traits: [], encombrement: 4,
    cout: 1000, disponibilite: 'Exotique', penaliteDemons: -10, effets: [{ id: 'anti-warp', malus: -10, page: 92 }],
    resume: 'Pavois de plasteel et céramite sanctifié, gravé de sceaux hexagrammiques contre l’Immaterium : bouclier rating 4 (p. 142 du livre de base), encombrement 4, 1 000 solars, Exotique ; un démon ou une créature avec un Seuil Warp subit -10 à tous ses tests contre le porteur (p. 92).',
    source: src(92)
  }),
  figer({
    id: 'praesidium-protectiva', nom: 'Praesidium Protectiva', nomEn: 'Praesidium Protectiva',
    localisations: [], armure: null, bouclierRating: 6, traits: [], encombrement: 4,
    cout: 1500, disponibilite: 'Exotique', penaliteDemons: -20, effets: [{ id: 'anti-warp', malus: -20, page: 93 }],
    resume: 'Bouclier contenant selon la rumeur un éclat de l’armure de l’Empereur, en armaplas et céramite (protection égale à une armure de puissance) : ne peut être porté que par un personnage en armure de puissance, bouclier rating 6 (p. 142 du livre de base), encombrement 4, 1 500 solars, Exotique ; un démon ou une créature avec un Seuil Warp subit -20 à tous ses tests contre le porteur (p. 92-93).',
    source: src(93)
  }),
  figer({
    id: 'truesilver-weave', nom: 'Tissage de vrai-argent', nomEn: 'Truesilver Weave',
    localisations: ['bras', 'corps', 'jambe'], armure: 3, bouclierRating: null, traits: [], encombrement: 3,
    cout: 5000, disponibilite: 'Exotique', penaliteDemons: -10, effets: [{ id: 'anti-warp', malus: -10, page: 93 }],
    resume: 'Bandes d’argent sanctifié (vrai-argent) et de fer tissées dans le tissu des manteaux et filigranées dans les plaques de plasteel : armure 3 sur bras, corps et jambes, encombrement 3, 5 000 solars, Exotique ; un démon ou une créature avec un Seuil Warp subit -10 à tous ses tests contre le porteur (p. 92-93).',
    source: src(93)
  }),
  figer({
    id: 'warded-armour', nom: 'Armure gravée de sceaux', nomEn: 'Warded Armour',
    localisations: ['bras', 'corps', 'jambe'], armure: 5, bouclierRating: null, traits: [t('heavy', 4), t('loud')], encombrement: 4,
    cout: 8000, disponibilite: 'Exotique', penaliteDemons: -10, effets: [{ id: 'anti-warp', malus: -10, demonsSeulement: true, page: 93 }, { id: 'anti-manifestation', page: 93 }],
    resume: 'Couches de plasteel et céramite semblables à la carapace, gravées de sceaux hexagrammiques bénis : armure 5 sur bras, corps et jambes, lourd (Heavy 4) et bruyante (Loud), encombrement 4, 8 000 solars, Exotique ; toute tentative de manifestation d’un pouvoir psychique ciblant le porteur ou sa zone est à Désavantage, et un démon subit -10 à tous ses tests contre le porteur (p. 92-93).',
    source: src(93)
  })
]);

/** Champ de force de l’Inquisition, tableau p. 92 (fiche p. 92). */
export const CHAMPS_FORCE_INQUISITION = Object.freeze([
  figer({
    id: 'icon-of-the-just', nom: 'Icône du Juste', nomEn: 'Icon of the Just',
    protection: '1d10+5', overload: 15, typeChamp: 'conversion', encombrement: 0,
    cout: 7000, disponibilite: 'Exotique', penaliteDemons: -20, effets: [{ id: 'anti-warp', malus: -20, page: 92 }],
    resume: 'Symbole de l’Inquisition ou sigillo-sceptre de l’Ordo Malleus intégrant un générateur de champ de force sanctifié : compte comme un champ de conversion (livre de base p. 142) avec protection 1d10+5 et surcharge 15, encombrement 0, 7 000 solars, Exotique ; un démon ou une créature avec un Seuil Warp subit -20 à tous ses tests contre le porteur (p. 92).',
    source: src(92)
  })
]);

/**
 * Outils (6) et équipements personnels (3) de l’Inquisition, tableau p. 94
 * (fiches p. 94-97) : 9 entrées au total.
 */
export const EQUIPEMENTS_INQUISITION = Object.freeze([
  figer({
    id: 'bio-sample-extractor', nom: 'Extracteur bio-échantillons', nomEn: 'Bio-sample Extractor',
    categorie: 'outil', cout: 150, disponibilite: 'Rare', encombrement: 1,
    resume: 'Outil d’Arbites : test de Tech (Sécurité) Intermédiaire (+0) sur une scène pour récolter des échantillons biologiques, puis l’appareil sert à suivre la cible (plus précis avec sang ou chair, plus difficile sur phéromones seules), et fonctionne aussi comme auspex (p. 94).',
    source: src(94)
  }),
  figer({
    id: 'consecrated-scrolls', nom: 'Rouleaux consacrés', nomEn: 'Consecrated Scrolls',
    categorie: 'outil', cout: 250, disponibilite: 'Exotique', encombrement: 1,
    resume: 'Parchemins bénis aux encres sanctifiées : quand le porteur doit lancer sur la table des Phénomènes psychiques ou des Périls du Warp, il peut relancer le résultat, mais le rouleau est alors détruit (p. 94-95).',
    source: src(95)
  }),
  figer({
    id: 'hexagrammic-wards-equipement', nom: 'Sceaux hexagrammiques (équipement)', nomEn: 'Hexagrammic Wards (Personal Equipment)',
    categorie: 'equipement-personnel', cout: 1000, disponibilite: 'Exotique', encombrement: 0,
    resume: 'Porte-bonheur et cantiques de foi : portés, la première tentative de manifestation d’un pouvoir psychique ciblant le porteur est à Désavantage, puis le sceau « grille » brièvement et se restaure en une heure de méditation ; version chirurgicale (augmétique) distincte (p. 94-95).',
    source: src(95)
  }),
  figer({
    id: 'inquisitorial-tome', nom: 'Tome inquisitorial', nomEn: 'Inquisitorial Tome',
    categorie: 'outil', cout: 1000, disponibilite: 'Exotique', encombrement: 0,
    resume: 'Recueil blindé de protocoles et savoirs des Ordos (ex. Liber Heresius) : lu comme une entreprise, donne Avantage au prochain test pour identifier un culte hérétique, ses méthodes et les moyens de s’y opposer, et peut servir une fois contre un culte précis pour gagner de la Supériorité (p. 196 du livre de base) ; effets en jeu uniquement, hors XP (p. 96).',
    source: src(96)
  }),
  figer({
    id: 'listening-vox', nom: 'Vox d’écoute', nomEn: 'Listening Vox',
    categorie: 'outil', cout: 300, disponibilite: 'Très rare', encombrement: 0,
    resume: 'Vox-caster compact enregistrant et relayant l’audio dans une zone, portée d’émission 100 miles à pairer avec un vox-émetteur (p. 151 du livre de base) ; batterie ~24 h, détectable par auspex (test de Tech (Sécurité) Ardu (-20)) et brouillable (p. 96).',
    source: src(96)
  }),
  figer({
    id: 'null-hood', nom: 'Capuche de Null', nomEn: 'Null Hood',
    categorie: 'equipement-personnel', cout: 5000, disponibilite: 'Exotique', encombrement: 1,
    resume: 'Collier lourd à capuche de cristaux alignés créant une matrice psychique nullifiante : un psyker ennemi subit un Désavantage à tous ses tests de manifestation d’un pouvoir psychique ciblant le porteur (p. 96).',
    source: src(96)
  }),
  figer({
    id: 'polymorphine', nom: 'Polymorphine', nomEn: 'Polymorphine',
    categorie: 'outil', cout: 1000, disponibilite: 'Exotique', encombrement: 0,
    resume: 'Drogue exotique des assassins Callidus : transformation en 1d5 rounds après un test d’Endurance (Résistance) Intermédiaire (+0) ; en cas d’échec, le personnage reste figé dans la transformation, subit l’état Exténué (mineur) et y reste 30 minutes ; réussite = nouvelle forme (humain seulement sans entraînement) pendant 2 h max, avec Avantage aux tests où le déguisement sert (p. 97).',
    source: src(97)
  }),
  figer({
    id: 'psyocculum', nom: 'Psyocculum', nomEn: 'Psyocculum',
    categorie: 'equipement-personnel', cout: 5000, disponibilite: 'Exotique', encombrement: 0,
    resume: 'Lunettes de « sorcière » à verres traités psychiquement : Avantage à tous les tests pour percevoir démons et créatures à Seuil Warp, +10 aux attaques à distance contre elles, mais Désavantage à tous les tests de Perception ordinaires (p. 97).',
    source: src(97)
  }),
  figer({
    id: 'soulguilt-scanner', nom: 'Scanner de culpabilité d’âme', nomEn: 'Soulguilt Scanner',
    categorie: 'outil', cout: 2000, disponibilite: 'Exotique', encombrement: 1,
    resume: 'Instruments d’enquête ésotériques lisant les émanations du Warp autour de l’esprit d’une créature : +2 DR aux tests de Vigilance et d’Intuition pour identifier et traquer malfaiteurs, hérétiques et criminels (p. 97).',
    source: src(97)
  })
]);

/** Augmetiques de l’Inquisition, tableau p. 94 (fiches p. 94-96) : 5 entrées. */
export const AUGMETIQUES_INQUISITION = Object.freeze([
  figer({
    id: 'combat-gland', nom: 'Glande de combat', nomEn: 'Combat Gland',
    cout: 10000, disponibilite: 'Exotique',
    resume: 'Glandes surrénales et endocrines modifiées (survivants Gland Warriors du Lostock 23), sécrétant à volonté et en action gratuite les stimulants Frenzon, Onslaught et Spur : voir `STIMULANTS_COMBAT_GLAND` (p. 94-95).',
    source: src(95)
  }),
  figer({
    id: 'engram-implantation', nom: 'Implantation d’engrammes', nomEn: 'Engram Implantation',
    cout: 10000, disponibilite: 'Exotique',
    resume: 'Engrammes chirurgicaux introduits dans l’esprit d’un sujet nettoyé (rituels psycho-viraux) : en action gratuite, le porteur obtient Avantage à un test de la compétence choisie à l’installation, une fois par tranche de six heures de repos (p. 94-95).',
    source: src(95)
  }),
  figer({
    id: 'hexagrammic-wards-augmetique', nom: 'Sceaux hexagrammiques (augmétique)', nomEn: 'Hexagrammic Wards (Augmetic)',
    cout: 5000, disponibilite: 'Exotique',
    resume: 'Sceaux gravés dans le crâne, filigrane de vrai-argent sous la peau, difficiles à remarquer hors face-à-face : mêmes effets que la version équipement (Désavantage à la première manifestation ciblant le porteur), restauration en une heure avec une trousse de chirurgien ou un service médical spécialisé (p. 156 du livre de base) (p. 94-95).',
    source: src(95)
  }),
  figer({
    id: 'implanted-digital-weapon', nom: 'Arme digitale implantée', nomEn: 'Implanted Digital Weapon',
    cout: 3000, disponibilite: 'Exotique',
    resume: 'Arme digitale (p. 85) implantée en remplacement d’un œil ou d’un doigt, tir en action gratuite comme une arme digitale normale, réparations selon les règles des augmétiques (p. 152 du livre de base) avec difficulté augmentée de -20 (p. 94, 96).',
    source: src(96)
  }),
  figer({
    id: 'memory-partition-cogitator', nom: 'Cogitateur à partition mémorielle', nomEn: 'Memory Partition Cogitator',
    cout: 10000, disponibilite: 'Exotique',
    resume: 'Cogitateur synaptique à partitions profondes : +1 DR aux tests de Logique (Enquête) ou d’Erudition, et +5 Intelligence (p. 94, 96).',
    source: src(96)
  })
]);

/**
 * Stimulants sécrétés par la Glande de combat, texte p. 95 : 3 entrées.
 * La règle de fin imprimée s’applique à n’importe quel stimulant de la glande :
 * à la fin des effets, test d’Endurance (Résistance) Intermédiaire (+0) ou état Exténué (mineur).
 */
export const STIMULANTS_COMBAT_GLAND = Object.freeze([
  figer({
    id: 'frenzon', nom: 'Frenzon', nomEn: 'Frenzon',
    bonus: figer({ BF: 1, immunite: Object.freeze(['effraye']) }),
    duree: '1d10 rounds',
    fin: 'test d’Endurance (Résistance) Intermédiaire (+0) ou état Exténué (mineur)',
    resume: 'Induit un état frénétique fanatique : +1 au bonus de Force et immunité à l’état effrayé, pendant 1d10 rounds (p. 95).',
    source: src(95)
  }),
  figer({
    id: 'onslaught', nom: 'Onslaught', nomEn: 'Onslaught',
    bonus: figer({ DR: figer({ competences: Object.freeze(['Vigilance', 'Réflexes']), valeur: 1 }), vitesse: 'rapide' }),
    duree: '1d10 rounds',
    fin: 'test d’Endurance (Résistance) Intermédiaire (+0) ou état Exténué (mineur)',
    resume: 'Neuro-amplificateur de réflexes et de perception : +1 DR aux tests de Vigilance et de Réflexes et vitesse rapide, pendant 1d10 rounds ; l’usage prolongé dégrade les voies neurales (p. 95). La dose est aussi connue sous le surnom « Slaught » (p. 95).',
    source: src(95)
  }),
  figer({
    id: 'spur', nom: 'Spur', nomEn: 'Spur',
    bonus: figer({ DR: figer({ competences: Object.freeze(['CT', 'CC']), valeur: 1 }), avantage: Object.freeze(['Réflexes (Esquive)']) }),
    duree: '1d10 rounds',
    fin: 'test d’Endurance (Résistance) Intermédiaire (+0) ou état Exténué (mineur)',
    resume: 'Hyper-stimulant réflexe (tremblements visibles) : +1 DR aux tests de CT et de CC et Avantage à toute tentative d’Esquive, pendant 1d10 rounds (p. 95).',
    source: src(95)
  })
]);
