/**
 * Imperium Maledictum : bestiaire de l'Inquisition GM's Guide (Guide Inquisition MJ) —
 * 20 statblocks : 12 Menaces du Secteur (Ch. VII p. 137-157) et 8 Annexe 1 Bestiaire
 * (p. 172-174), l'encart Ion Pistol (p. 168) et la table 1d10 Twisted Science (p. 147).
 * Module de données pur : 0 import, aucun accès au DOM.
 *
 * Chaque valeur de jeu est relevée telle qu'imprimée dans inquisition-mj.raw.txt (page PDF =
 * page imprimée, citée dans `source`) : caractéristiques CC CT F E Ag Int Per FM Soc
 * (WS BS Str Tgh Ag Int Per Wil Fel), armure, blessures, critiques, initiative, vitesse,
 * résolution, compétences, attaques et pouvoirs psychiques. Aucune valeur inventée, aucun
 * texte du livre recopié : `traitsTexte`/`notes`/`resume` sont des paraphrases courtes en
 * français. Yards = mètres, même valeur.
 *
 * Schéma d'un profil (champs facultatifs absents = lus comme vides), identique aux autres
 * bestiaires : `{ id, nom, nomEn, dossier, kind: 'PNJ', role, camp: 'ennemi', taille, vitesse,
 *   vol?, montureLiee?, carac, competences, armure, armureVariable?, armes, armesProfil?,
 *   resolution, blessuresMaxFixe?, critiquesMaxFixe?, initiativeFixe?, psyker?, demon?, armureDes?, traitsNoms,
 *   traitsTexte, noteCoquille?, notes, source }`.
 * - `role` : 'troupe' | 'elite' | 'chef' (Troop / Elite / Leader).
 * - Armures aléatoires imprimées (« 1d5+2 »…) : base numérique fixe dans `armure` (pour
 *   `validerProfil`) + formule dans `armureVariable` + mention en `traitsTexte` ; le dé est
 *   lancé à chaque attaque subie (trait Démon mineur).
 * - `armes` : ids d'armes des catalogues existants (ARMES_CORE, ARMES_MECHANICUS,
 *   ARMES_INQUISITION, ARMES_MACHARIAN, bestiaires) ou ARMES_BESTIAIRE_INQUISITION_MJ
 *   ci-dessous pour les attaques propres à ces statblocks.
 * - `armesProfil` : attaques imprimées `{ id, competence, valeur, degatsBase, ajouteBF,
 *   portee, traits?, warpRating?, note? }` ; mêlée : dégâts imprimés = base + bonus de F
 *   (p. 316), sauf si dégâts imprimés < bonus de F ou attaque psychique (`ajouteBF: false`).
 * - `traitsNoms` : traits moteurs référencés par leur nom anglais (Bound Mount, Lesser
 *   Daemon, Source of Corruption, Conduit to the Warp — lots Q6), résumés en français dans
 *   `traitsTexte` ; aucune règle n'est codée ici.
 * - `psyker` : `{ assermente, seuilWarpBonus, pouvoirs }` (p. 161-163) ; pouvoirs = ids des
 *   catalogues pouvoirs-core-1/2 et pouvoirs-inquisition.
 * - Coquilles IGG tranchées (valeur imprimée retenue + note visible `noteCoquille`) :
 *   Baleblast/Blast Pistol 4 dégâts sans + DR et Blast sans rang (p. 157), écarts Skills
 *   contre attaques (p. 141, 153, 172), renvoi Disc of Tzeentch p. 172 au lieu de 173
 *   (p. 139), orthographe Druhkari/Aeldrai (p. 157, 174).
 */
const t = (id, valeur) => (valeur === undefined ? { id } : { id, valeur });
const figer = o => {
  if (o && typeof o === 'object' && !Object.isFrozen(o)) {
    for (const v of Object.values(o)) figer(v);
    Object.freeze(o);
  }
  return o;
};

const LIVRE = 'Inquisition MJ';
const src = p => `${LIVRE} p. ${p}`;

/**
 * Armes propres aux 20 statblocks de ce bestiaire, absentes des armureries existantes.
 * Schéma d'arme de profils.js : `{ id, nom, type, specialisation, degatsBase, ajouteBF,
 * portee, chargeur, traits, source }` (+ `nomEn`, `resume`, `noteCoquille?`). `chargeur` :
 * non imprimé dans les statblocks -> null. Mêlée : dégâts imprimés = base + bonus de F.
 */
export const ARMES_BESTIAIRE_INQUISITION_MJ = Object.freeze({
  'armes-improvisees-poxwalker': figer({ id: 'armes-improvisees-poxwalker', nom: 'Armes improvisées du Poxwalker', nomEn: 'Improvised Weapons', type: 'melee', specialisation: 'Mêlée (Une main)', degatsBase: 0, ajouteBF: true, portee: 'immediate', chargeur: null, traits: [t('inflict', 'empoisonne')], resume: 'Armes improvisées du Poxwalker : 3 + DR imprimés pour F 35 (0 + bonus de F 3), inflige l’état Empoisonné (p. 137).', source: src(137) }),
  'lame-gladiatoriale': figer({ id: 'lame-gladiatoriale', nom: 'Lame gladiatoriale', nomEn: 'Gladiatorial Blade', type: 'melee', specialisation: 'Mêlée (Une main)', degatsBase: 2, ajouteBF: true, portee: 'immediate', chargeur: null, traits: [t('rend', 1)], resume: 'Lame gladiatoriale des Fidèles de Mizrax : 8 + DR imprimés pour F 60 (2 + bonus de F 6), Déchirant (1) (p. 141).', source: src(141) }),
  'fauchon-de-peste': figer({ id: 'fauchon-de-peste', nom: 'Fauchon de bataille rongé de peste', nomEn: 'Plague-ridden Battle Scythe', type: 'melee', specialisation: 'Mêlée (Deux mains)', degatsBase: 2, ajouteBF: true, portee: 'immediate', chargeur: null, traits: [t('defensive'), t('inflict', 'empoisonne')], resume: 'Grande faucille du Faucheur : 8 + DR imprimés pour F 60 (2 + bonus de F 6), Défensif, inflige l’état Empoisonné (p. 149).', source: src(149) }),
  'scattergun-kroot': figer({ id: 'scattergun-kroot', nom: 'Scattergun kroot', nomEn: 'Kroot Scattergun', type: 'tir', specialisation: 'Tir (Arme longue)', degatsBase: 6, ajouteBF: false, portee: 'moyenne', chargeur: null, traits: [t('inflict', 'a-terre'), t('loud'), t('spread'), t('two-handed')], resume: 'Scattergun de Nar’itor : 6 + DR, portée moyenne, met à terre, bruyant, dispersion, deux mains (p. 143).', source: src(143) }),
  'lames-rituelles-doubles': figer({ id: 'lames-rituelles-doubles', nom: 'Lames rituelles jumelles', nomEn: 'Twin Ritual Blades', type: 'melee', specialisation: 'Mêlée (Une main)', degatsBase: 2, ajouteBF: true, portee: 'immediate', chargeur: null, traits: [], resume: 'Lames rituelles de Nar’itor : 6 + DR imprimés pour F 40 (2 + bonus de F 4), deux lames maniées sans Désavantage (p. 143).', source: src(143) }),
  'fioles-chimiques': figer({ id: 'fioles-chimiques', nom: 'Fioles chimiques', nomEn: 'Chemical Vials', type: 'tir', specialisation: 'Tir (Lancer)', degatsBase: 0, ajouteBF: false, portee: 'moyenne', chargeur: null, traits: [t('blast', 1), t('inflict', 'empoisonne'), t('unstable'), t('ignore-armure')], resume: 'Fioles du Biophagus : 0 dégâts, portée moyenne, Explosion (1), inflige Empoisonné, instable, ignore l’armure ; la zone devient Obscurcie et danger mineur jusqu’à la fin du prochain tour (p. 147).', source: src(147) }),
  'aiguillon-injecteur': figer({ id: 'aiguillon-injecteur', nom: 'Aiguillon injecteur', nomEn: 'Injector Goad', type: 'melee', specialisation: 'Mêlée (Deux mains)', degatsBase: 0, ajouteBF: true, portee: 'immediate', chargeur: null, traits: [t('defensive'), t('inflict', 'empoisonne')], resume: 'Aiguillon du Biophagus : 4 + DR imprimés pour F 40 (0 + bonus de F 4), Défensif, inflige Empoisonné (p. 147).', source: src(147) }),
  'revolver-bolt-igg': figer({ id: 'revolver-bolt-igg', nom: 'Revolver bolt', nomEn: 'Bolt Revolver', type: 'tir', specialisation: 'Tir (Pistolet)', degatsBase: 9, ajouteBF: false, portee: 'courte', chargeur: null, traits: [t('close'), t('penetrating', 4)], resume: 'Revolver bolt du Hernkyn Yaegir : 9 + DR, portée courte, Rapprochée, Pénétrant (4) ; chargeur non imprimé (p. 153).', source: src(153) }),
  'couteau-plasma-igg': figer({ id: 'couteau-plasma-igg', nom: 'Couteau à plasma', nomEn: 'Plasma Knife', type: 'melee', specialisation: 'Mêlée (Une main)', degatsBase: 2, ajouteBF: true, portee: 'immediate', chargeur: null, traits: [t('penetrating', 3)], noteCoquille: 'Variante IGG p. 153 : 2 + BF = 6 + DR imprimés pour F 40, Pénétrant (3) ; distincte du couteau à plasma du Guide Mechanicus MJ p. 183 (0 + BF = 4 + DR).', resume: 'Couteau à plasma du Hernkyn Yaegir : 6 + DR imprimés pour F 40 (2 + bonus de F 4), Pénétrant (3) (p. 153).', source: src(153) }),
  'lame-glimmersteel': figer({ id: 'lame-glimmersteel', nom: 'Lame d’acier scintillant', nomEn: 'Glimmersteel Blade', type: 'melee', specialisation: 'Mêlée (Une main)', degatsBase: 0, ajouteBF: true, portee: 'immediate', chargeur: null, traits: [t('inflict', 'extenue'), t('penetrating', 1)], resume: 'Lame de la Mandrake : 5 + DR imprimés pour F 50 (0 + bonus de F 5), inflige Exténué, Pénétrant (1) (p. 157).', source: src(157) }),
  'baleblast-igg': figer({ id: 'baleblast-igg', nom: 'Baleblast', nomEn: 'Baleblast', type: 'tir', specialisation: 'Tir (Pistolet)', degatsBase: 4, ajouteBF: false, portee: 'moyenne', chargeur: null, traits: [t('penetrating', 1), t('rapid-fire', 2)], noteCoquille: 'Écart IGG p. 157 : 4 dégâts imprimés sans + DR (valeur imprimée retenue ; la règle de tir Core p. 208 ajoute habituellement + DR).', resume: 'Baleblast de la Mandrake : 4 dégâts imprimés (sans + DR, valeur retenue), portée moyenne, Pénétrant (1), Tir rapide (2) (p. 157).', source: src(157) }),
  'epees-sybarites': figer({ id: 'epees-sybarites', nom: 'Épées de sybarite', nomEn: 'Sybarite Swords', type: 'melee', specialisation: 'Mêlée (Une main)', degatsBase: 2, ajouteBF: true, portee: 'immediate', chargeur: null, traits: [t('penetrating', 1), t('rend', 2)], resume: 'Épées de Varon Vipersong : 6 + DR imprimés pour F 40 (2 + bonus de F 4), Pénétrant (1), Déchirant (2) (p. 157).', source: src(157) }),
  'pistolet-blast-igg': figer({ id: 'pistolet-blast-igg', nom: 'Pistolet à blast', nomEn: 'Blast Pistol', type: 'tir', specialisation: 'Tir (Pistolet)', degatsBase: 4, ajouteBF: false, portee: 'moyenne', chargeur: null, traits: [t('blast'), t('inflict', 'sonne')], noteCoquille: 'Écart IGG p. 157 : 4 dégâts sans + DR et Blast sans valeur numérique (valeurs imprimées retenues, aucun rang inventé).', resume: 'Pistolet à blast de Varon Vipersong : 4 dégâts imprimés (sans + DR, valeur retenue), portée moyenne, Blast sans rang imprimé, inflige Sonné (p. 157).', source: src(157) }),
  'grande-epee-igg': figer({ id: 'grande-epee-igg', nom: 'Grande épée', nomEn: 'Greatsword', type: 'melee', specialisation: 'Mêlée (Deux mains)', degatsBase: 4, ajouteBF: true, portee: 'immediate', chargeur: null, traits: [t('heavy', 4)], resume: 'Grande épée de Valastra : 9 + DR imprimés pour F 50 (4 + bonus de F 5), Lourde (4) (p. 155).', source: src(155) }),
  'griffes-serrees': figer({ id: 'griffes-serrees', nom: 'Griffes dentelées', nomEn: 'Serrated Claws', type: 'melee', specialisation: 'Mêlée (Mains nues)', degatsBase: 4, ajouteBF: true, portee: 'immediate', chargeur: null, traits: [t('rend', 2)], resume: 'Griffes dentelées de Valastra : 9 + DR imprimés pour F 50 (4 + bonus de F 5), Déchirant (2) (p. 155).', source: src(155) }),
  'griffes-rendantes': figer({ id: 'griffes-rendantes', nom: 'Griffe lacérante', nomEn: 'Rending Claw', type: 'melee', specialisation: 'Mêlée (Mains nues)', degatsBase: 0, ajouteBF: true, portee: 'immediate', chargeur: null, traits: [t('penetrating', 2), t('rend', 2)], resume: 'Griffe lacérante de l’Acolyte Hybrid : 5 + DR imprimés pour F 50 (0 + bonus de F 5), Pénétrant (2), Déchirant (2) (p. 172).', source: src(172) }),
  'morsure-lamproie': figer({ id: 'morsure-lamproie', nom: 'Morsure de lamproie', nomEn: 'Lamprey Bite', type: 'melee', specialisation: 'Mêlée (Mains nues)', degatsBase: 0, ajouteBF: true, portee: 'immediate', chargeur: null, traits: [], resume: 'Morsure du Disque de Tzeentch : 3 + DR imprimés pour F 30 (0 + bonus de F 3) (p. 173).', source: src(173) }),
  'fusil-kroot-igg': figer({ id: 'fusil-kroot-igg', nom: 'Fusil kroot (tir)', nomEn: 'Kroot Rifle (Shooting)', type: 'tir', specialisation: 'Tir (Arme longue)', degatsBase: 7, ajouteBF: false, portee: 'longue', chargeur: null, traits: [t('heavy', 4), t('loud'), t('penetrating', 2), t('rapid-fire', 2), t('two-handed')], noteCoquille: 'Variante IGG p. 173 du fusil kroot IPG p. 84/86 : mêmes valeurs de tir, profil mêlée sans le trait Défensif (p. 173 contre p. 84).', resume: 'Fusil kroot du Kroot Carnivore (tir) : 7 + DR, portée longue, Lourde (4), bruyant, Pénétrant (2), Tir rapide (2), deux mains (p. 173).', source: src(173) }),
  'fusil-kroot-lames-igg': figer({ id: 'fusil-kroot-lames-igg', nom: 'Fusil kroot (lames)', nomEn: 'Kroot Rifle (Blades)', type: 'melee', specialisation: 'Mêlée (Deux mains)', degatsBase: 2, ajouteBF: true, portee: 'immediate', chargeur: null, traits: [t('heavy', 4), t('two-handed')], noteCoquille: 'Variante IGG p. 173 : le profil mêlée imprime Lourde (4) et Deux mains, sans le trait Défensif de la variante IPG p. 84 (valeur imprimée retenue).', resume: 'Fusil kroot du Kroot Carnivore (lames) : 6 + DR imprimés pour F 40 (2 + bonus de F 4), Lourde (4), deux mains, sans Défensif (p. 173).', source: src(173) }),
  'crocs-dechireurs': figer({ id: 'crocs-dechireurs', nom: 'Crocs déchireurs', nomEn: 'Ripping Fangs', type: 'melee', specialisation: 'Mêlée (Mains nues)', degatsBase: 1, ajouteBF: true, portee: 'immediate', chargeur: null, traits: [], resume: 'Crocs du Chien Kroot : 4 + DR imprimés pour F 30 (1 + bonus de F 3) (p. 173).', source: src(173) }),
  'canon-spectre-igg': figer({ id: 'canon-spectre-igg', nom: 'Canon-spectre', nomEn: 'Wraithcannon', type: 'tir', specialisation: 'Tir (Arme longue)', degatsBase: 19, ajouteBF: false, portee: 'longue', chargeur: null, traits: [t('heavy', 4), t('loud'), t('penetrating', 4), t('rapid-fire', 4), t('reliable'), t('two-handed')], resume: 'Canon-spectre du Wraithguard : 19 + DR, portée longue, Lourde (4), bruyant, Pénétrant (4), Tir rapide (4), fiable, deux mains (p. 174).', source: src(174) }),
  'faux-d-igg': figer({ id: 'faux-d-igg', nom: 'Faux-d', nomEn: 'D-Scythe', type: 'tir', specialisation: 'Tir (Arme longue)', degatsBase: 10, ajouteBF: false, portee: 'longue', chargeur: null, traits: [t('heavy', 6), t('penetrating', 6)], resume: 'Faux-d du Wraithguard : 10 + DR, portée longue, Lourde (6), Pénétrant (6) ; ne blesse que les créatures dotées d’une âme, sans son ni dégâts visibles (p. 174).', source: src(174) }),
  'poing-ospectre-igg': figer({ id: 'poing-ospectre-igg', nom: 'Poing d’ospectre', nomEn: 'Wraithbone Fist', type: 'melee', specialisation: 'Mêlée (Une main)', degatsBase: 5, ajouteBF: false, portee: 'immediate', chargeur: null, traits: [t('inflict', 'a-terre')], noteCoquille: 'IGG p. 174 : 5 + DR imprimés pour F 60, dégâts inférieurs au bonus de F 6, ajouteBF false retenu (pas de bonus de F ajouté).', resume: 'Poing d’ospectre du Wraithguard : 5 + DR imprimés (ajouteBF false, dégâts < bonus de F 6), inflige À terre (p. 174).', source: src(174) }),
  'pistolet-ion-igg': figer({ id: 'pistolet-ion-igg', nom: 'Pistolet ionique', nomEn: 'Ion Pistol', type: 'tir', specialisation: 'Tir (Pistolet)', degatsBase: 7, ajouteBF: false, portee: 'moyenne', chargeur: null, traits: [t('rend', 2), t('supercharge', 4)], noteCoquille: 'Doublon IGG p. 168 / Mechanicus MJ p. 183 : mêmes valeurs imprimées (7 + DR, portée moyenne, Déchirant (2), Supercharge (4)) ; chargeur non imprimé dans les deux livres, laissé null.', resume: 'Pistolet ionique des Leagues of Votann (encart p. 168) : 7 + DR, portée moyenne, Déchirant (2), Supercharge (4) ; chargeur non imprimé (p. 168).', source: src(168) }),
});

/**
 * Les 20 statblocks de l'Inquisition GM's Guide (12 Menaces du Secteur p. 137-157,
 * 8 Annexe 1 Bestiaire p. 172-174), dans l'ordre du livre.
 * Chaque profil passe `validerProfil(normaliserProfil(p)) === []` (test unitaire associé).
 */
export const BESTIAIRE_INQUISITION_MJ = Object.freeze([
  {
    id: 'poxwalker', nom: 'Marcheur de la Peste', nomEn: 'Poxwalker', dossier: 'Inquisition MJ / Menaces du secteur',
    kind: 'PNJ', role: 'troupe', camp: 'ennemi', taille: 'moyenne', vitesse: 'lente',
    // p. 137 : CC 25 CT 25 F 35 E 40 Ag 25 Int 25 Per 20 FM 20 Soc 45 ; armure 0, blessures 13, critiques 0, initiative 4, vitesse lente, résolution 2
    carac: { CC: 25, CT: 25, F: 35, E: 40, Ag: 25, Int: 25, Per: 20, FM: 20, Soc: 45 },
    competences: { Endurance: 50, Mêlée: 40 }, // p. 137
    armure: 0, armes: ['armes-improvisees-poxwalker'], resolution: 2,
    armesProfil: [
      { id: 'armes-improvisees-poxwalker', competence: 'Mêlée (Une main)', valeur: 40, degatsBase: 0, ajouteBF: true, portee: 'immediate' } // 3 + DR imprimés = 0 + bonus de F 3, p. 137
    ],
    traitsNoms: ['Source of Corruption'],
    traitsTexte: 'Malédiction de la Pox véhiculée : un personnage tué par les attaques de mêlée d’un Poxwalker revient à la vie après 1d100 minutes en Poxwalker, avec des blessures égales à sa Corruption (p. 137). Source de Corruption : voir un Poxwalker = exposition mineure, test Intermédiaire (+0) de Discipline (Psychique) contre 1 point de Corruption, chaque DR réduit le gain de 1 ; contact physique = exposition modérée, test Intermédiaire (+0) d’Endurance contre 2 points, chaque DR réduit d’autant (p. 137).',
    notes: 'Possessions : aucune (p. 137). Taille « Medium (Chaos) » imprimée (p. 137).',
    source: src(137)
  },
  {
    id: 'gaazrek-weavemaster', nom: 'Gaazrek Weavemaster', nomEn: 'Gaazrek Weavemaster', dossier: 'Inquisition MJ / Menaces du secteur',
    demon: true, // IGG p. 139 : type « Medium (Daemon), Leader »
    armureDes: '1d5', // trait Démon mineur, IGG p. 139 : « roll 1d5 + 2 to determine its Armour » ; partie fixe dans `armure`
    formeEphemere: true, // trait Forme éphémère, IGG p. 139 : immunisée aux traits Pénétrant et Déchirant
    kind: 'PNJ', role: 'chef', camp: 'ennemi', taille: 'moyenne', vitesse: 'normale',
    // p. 139 : CC 45 CT 40 F 30 E 30 Ag 35 Int 75 Per 30 FM 70 Soc 30 ; armure « 1d5+2 », blessures 16, critiques 3, initiative 6, vitesse normale, résolution 4
    carac: { CC: 45, CT: 40, F: 30, E: 30, Ag: 35, Int: 75, Per: 30, FM: 70, Soc: 30 },
    competences: { Vigilance: 50, Intuition: 40, Linguistique: 80, Erudition: 90, Mêlée: 50, 'Maîtrise psychique': 85, Tir: 50 }, // p. 139
    armure: 2, armureVariable: '1d5+2', armes: ['flammes-coruscantes', 'griffes-demoniaques'], resolution: 4,
    psyker: { assermente: false, seuilWarpBonus: null, pouvoirs: ['chatiment'] }, // p. 139 : Smite, aucun plafond de Seuil Warp pour un démon
    armesProfil: [
      { id: 'flammes-coruscantes', competence: 'Tir (Lancer)', valeur: 50, degatsBase: 6, ajouteBF: false, portee: 'moyenne' }, // p. 139
      { id: 'griffes-demoniaques', competence: 'Mêlée (Mains nues)', valeur: 50, degatsBase: 0, ajouteBF: true, portee: 'immediate' }, // 3 + DR imprimés = 0 + bonus de F 3, p. 139
      { id: 'chatiment', competence: 'Maîtrise psychique', valeur: 85, degatsBase: 9, ajouteBF: false, portee: 'moyenne', traits: [t('ignore-armure')], warpRating: 2, note: 'Châtiment : 9 + DR, ignore l’armure, Warp Rating 2 (p. 139)' }
    ],
    traitsNoms: ['Lesser Daemon', 'Source of Corruption'],
    capacites: ['nier-sorcier'],
    traitsTexte: 'Abjurer le sorcier : en réaction quand un psyker à portée moyenne manifeste un pouvoir, test de FM de même difficulté ; en cas de réussite, le DR du psyker est réduit d’autant, pouvant faire échouer le pouvoir (p. 139). Forme éphémère : immunisé aux traits Pénétrant et Déchirant (p. 139). Énergie du Changement : une blessure critique des Flammes coruscantes impose un test Intermédiaire (+0) de FM à la cible, qui se transforme en Spawn du Chaos en cas d’échec (p. 139). Démon mineur : à chaque attaque subie, son armure est de 1d5+2 (p. 139). Psyker : connaît le pouvoir Châtiment ; en tant que démon, aucun plafond à son Seuil Warp (p. 139). Source de Corruption : voir Gaazrek = exposition mineure, test Intermédiaire (+0) de Discipline (Psychique) contre 1 point, chaque DR réduit de 1 ; contact physique = exposition modérée, test Intermédiaire (+0) d’Endurance contre 2 points (p. 139).',
    noteCoquille: 'Coquille IGG p. 139 : renvoie au Disc of Tzeentch p. 172 alors que le statblock est p. 173.',
    notes: 'Armure imprimée « 1d5+2 » (p. 139) : armure 2, plus 1d5 lancé à chaque attaque subie. Possessions : aucune (p. 139). Seuil Warp : aucun plafond imprimé pour ce démon, aucun bonus de Seuil ajouté (p. 139).',
    source: src(139)
  },
  {
    id: 'mizrax-tallian', nom: 'Mizrax Tallian', nomEn: 'Mizrax Tallian', dossier: 'Inquisition MJ / Menaces du secteur',
    kind: 'PNJ', role: 'chef', camp: 'ennemi', taille: 'moyenne', vitesse: 'normale',
    // p. 141 : CC 70 CT 30 F 80 E 60 Ag 50 Int 50 Per 50 FM 50 Soc 50 ; armure 2, blessures 25, critiques 6, initiative 10, vitesse normale, résolution 3
    carac: { CC: 70, CT: 30, F: 80, E: 60, Ag: 50, Int: 50, Per: 50, FM: 50, Soc: 50 },
    competences: { Athlétisme: 80, Vigilance: 65, Dextérité: 65, Discipline: 60, Endurance: 75, Mêlée: 90, 'Présence (Intimidation)': 75, Réflexes: 65 }, // p. 141
    armure: 2, armes: ['hache-a-chaine'], resolution: 3,
    armesProfil: [
      { id: 'hache-a-chaine', competence: 'Mêlée (Une main)', valeur: 75, degatsBase: 3, ajouteBF: true, portee: 'immediate' } // 11 + DR imprimés = 3 + bonus de F 8, p. 141
    ],
    traitsTexte: 'Ferveur du sang : quand une blessure critique est infligée à longue portée de Mizrax, il peut choisir une zone à longue portée dont les personnages deviennent frénétiques : test Difficile (-10) de Discipline (Sang-froid) au début de leur prochain tour ; en cas d’échec, bonus de F +1, immunité à l’état Effrayé, et obligation d’engager l’ennemi le plus proche en mêlée (p. 141). Favorisé par Khorne : un test Difficile (-10) de Vigilance (Psyniscience) à portée immédiate détecte les distorsions de l’espace réel qui l’entourent ; si Mizrax est vaincu sans qu’on lui rappelle ses anciens faits d’honneur, une faille s’ouvre et libère 1d10 Sanguinaires (p. 141).',
    noteCoquille: 'Écart IGG p. 141 : Mêlée 90 dans Skills contre 75 sur Chainaxe ; Armure 2 imprimée sans pièce d’armure dans Possessions (valeurs imprimées retenues).',
    notes: 'Possessions : 200 solars (p. 141). Compétence Mêlée 90 retenue telle qu’imprimée à la ligne des compétences (règle PNJ Core p. 316) ; l’attaque de Chainaxe garde sa valeur imprimée 75 (p. 141).',
    source: src(141)
  },
  {
    id: 'fideles-de-mizrax', nom: 'Fidèles de Mizrax', nomEn: "Mizrax's Faithful", dossier: 'Inquisition MJ / Menaces du secteur',
    kind: 'PNJ', role: 'elite', camp: 'ennemi', taille: 'moyenne', vitesse: 'normale',
    // p. 141 : CC 60 CT 30 F 60 E 60 Ag 40 Int 30 Per 30 FM 50 Soc 40 ; armure 0, blessures 24, critiques 1, initiative 7, vitesse normale, résolution 3
    carac: { CC: 60, CT: 30, F: 60, E: 60, Ag: 40, Int: 30, Per: 30, FM: 50, Soc: 40 },
    competences: { Athlétisme: 75, Vigilance: 35, Dextérité: 45, Discipline: 55, Endurance: 70, Mêlée: 70, Présence: 55, Réflexes: 45 }, // p. 141
    armure: 0, armes: ['lame-gladiatoriale'], resolution: 3,
    blessuresMaxFixe: 24, // p. 141 : 24 imprimées contre 23 selon la formule p. 88 (F 60, E 60, FM 50)
    armesProfil: [
      { id: 'lame-gladiatoriale', competence: 'Mêlée (Une main)', valeur: 70, degatsBase: 2, ajouteBF: true, portee: 'immediate' } // 8 + DR imprimés = 2 + bonus de F 6, p. 141
    ],
    traitsTexte: 'Marque de Khorne : +10 CC et +10 F (le +10 F augmente les blessures de +1, déjà inclus dans les valeurs imprimées, p. 141). Assaut déchaîné : quand un Fidèle de Mizrax subit une blessure, il a l’Avantage à sa prochaine attaque de Mêlée (p. 141).',
    notes: 'Possessions : aucune (p. 141). Blessures imprimées 24 contre 23 selon la formule p. 88 : blessures 24 retenues (p. 141).',
    source: src(141)
  },
  {
    id: 'naritor', nom: 'Nar’itor, Shaper de chair', nomEn: "Nar'itor, Flesh Shaper", dossier: 'Inquisition MJ / Menaces du secteur',
    kind: 'PNJ', role: 'chef', camp: 'ennemi', taille: 'moyenne', vitesse: 'normale',
    // p. 143 : CC 50 CT 40 F 40 E 50 Ag 60 Int 60 Per 60 FM 60 Soc 60 ; armure 2, blessures 20, critiques 5, initiative 12, vitesse normale, résolution 3
    carac: { CC: 50, CT: 40, F: 40, E: 50, Ag: 60, Int: 60, Per: 60, FM: 60, Soc: 60 },
    competences: { Athlétisme: 50, Vigilance: 70, Discipline: 70, Endurance: 60, Intuition: 70, Linguistique: 70, Mêlée: 60, 'Navigation (Surface)': 70, Présence: 70, Tir: 50, Rapport: 70, Discrétion: 70, Tech: 65 }, // p. 143
    armure: 2, armes: ['scattergun-kroot', 'lames-rituelles-doubles'], resolution: 3,
    armesProfil: [
      { id: 'scattergun-kroot', competence: 'Tir (Arme longue)', valeur: 50, degatsBase: 6, ajouteBF: false, portee: 'moyenne' }, // p. 143
      { id: 'lames-rituelles-doubles', competence: 'Mêlée (Une main)', valeur: 60, degatsBase: 2, ajouteBF: true, portee: 'immediate' } // 6 + DR imprimés = 2 + bonus de F 4, p. 143
    ],
    traitsTexte: 'Embuscade : test de Discrétion intégré à son déplacement si sa zone a un couvert (p. 143). Rites de festin : les Kroot à longue portée de Nar’itor gagnent +1 Résolution, ceux dans sa zone +1 armure, et +1 armure supplémentaire jusqu’à la fin de la rencontre s’ils dévorent un ennemi à terre (p. 143). Chasseur furtif : +1 armure du couvert (p. 143). Lames jumelles : attaque avec ses deux lames rituelles sans Désavantage (p. 143).',
    notes: 'Possessions : combi-outil, haillons de cuir léger (p. 143). Encart p. 143 — Quilles hypersensibles : les Kroot de la bande ont consommé des créatures hyper-vigilantes ; ils détectent les mouvements à portée moyenne avec Avantage et peuvent révéler des créatures cachées (p. 143).',
    source: src(143)
  },
  {
    id: 'le-murmureur', nom: 'Le Murmureur', nomEn: 'The Murmurer', dossier: 'Inquisition MJ / Menaces du secteur',
    kind: 'PNJ', role: 'chef', camp: 'ennemi', taille: 'moyenne', vitesse: 'normale',
    // p. 145 : CC 10* CT 10* F 10* E 10* Ag 10* Int 50 Per 35 FM 60 Soc 40 ; armure 0*, blessures 9*, critiques 1*, initiative 4*, vitesse normale*, résolution 5
    carac: { CC: 10, CT: 10, F: 10, E: 10, Ag: 10, Int: 50, Per: 35, FM: 60, Soc: 40 },
    competences: { Vigilance: 45, 'Vigilance (Psyniscience)': 65, Erudition: 65, 'Erudition (Secteur Macharien)': 85, Présence: 70, 'Présence (Commandement)': 75, 'Maîtrise psychique': 75, 'Maîtrise psychique (Télépathie)': 95 }, // p. 145
    armure: 0, armes: [], resolution: 5,
    psyker: { assermente: false, seuilWarpBonus: 0, pouvoirs: ['beacon', 'convocation-de-la-vermine', 'graine-de-code', 'compel', 'dominate', 'presence-angoissante', 'erasure', 'hallucination', 'mental-interrogation', 'statique-psychique', 'vision-des-ames', 'telepathic-link'] }, // p. 145 : Seuil Warp 6 + 12 pouvoirs
    armesProfil: [], // p. 145 : aucune attaque physique imprimée
    traitsTexte: 'Télépathe puissant : pouvoirs Balise, Convocation de la vermine, Graine de code, Injonction, Domination, Présence angoissante, Effacement, Hallucination, Interrogatoire mental, Statique psychique, Vision des âmes, Lien télépathique (p. 145). Marionnettiste : tant qu’il domine une créature, il contrôle directement son corps, perçoit par ses sens et manifeste ses pouvoirs par son intermédiaire (p. 145). Corps transitoire : les valeurs marquées d’une astérisque sont celles du corps alors possédé (p. 145). Puissance amplifiée : la Machine à échos étend sa psyniscience et ses pouvoirs à tout le secteur, Avantage aux tests de manifestation (p. 145). Seuil Warp 6 : tant qu’il est branché à la Machine à échos, toute Charge Warp locale est automatiquement dissipée (p. 145).',
    notes: 'Taille non imprimée dans le statblock (p. 145) : taille moyenne retenue par défaut, notée ici. Caractéristiques, armure, blessures, critiques, initiative et vitesse marquées « * » (p. 145) : déterminées par le corps possédé à ce moment ; les valeurs de base de Balen Kho sont retenues comme caractéristiques. Seuil Warp 6 = bonus de FM 6, aucun bonus de Seuil ajouté (p. 145, 163). Aucune possession imprimée (p. 145).',
    source: src(145)
  },
  {
    id: 'gantus-black', nom: 'Gantus Black, Biophagus', nomEn: 'Gantus Black, Biophagus', dossier: 'Inquisition MJ / Menaces du secteur',
    kind: 'PNJ', role: 'chef', camp: 'ennemi', taille: 'moyenne', vitesse: 'normale',
    // p. 147 : CC 40 CT 40 F 40 E 50 Ag 40 Int 70 Per 60 FM 70 Soc 70 ; armure 2, blessures 21, critiques 5, initiative 10, vitesse normale, résolution 4
    carac: { CC: 40, CT: 40, F: 40, E: 50, Ag: 40, Int: 70, Per: 60, FM: 70, Soc: 70 },
    competences: { Vigilance: 70, Dextérité: 55, 'Discipline (Sang-froid)': 80, 'Intuition (Humains)': 70, 'Logique (Enquête)': 80, 'Médecine (Interdit)': 80, 'Médecine (Humains)': 80, 'Présence (Commandement)': 80, 'Tir (Lancer)': 50, 'Rapport (Tromperie)': 80, 'Discrétion (Dissimulation)': 50, Tech: 80 }, // p. 147
    armure: 2, armes: ['pistolet-automatique', 'fioles-chimiques', 'aiguillon-injecteur'], resolution: 4,
    armesProfil: [
      { id: 'pistolet-automatique', competence: 'Tir (Pistolet)', valeur: 40, degatsBase: 5, ajouteBF: false, portee: 'moyenne', traits: [t('close'), t('loud')], note: 'Autopistolet de Gantus Black : seuls les traits close et loud sont imprimés p. 147, sans le Tir rapide (3) de l’arme de l’armurerie' }, // p. 147
      { id: 'fioles-chimiques', competence: 'Tir (Lancer)', valeur: 50, degatsBase: 0, ajouteBF: false, portee: 'moyenne' }, // p. 147
      { id: 'aiguillon-injecteur', competence: 'Mêlée (Deux mains)', valeur: 40, degatsBase: 0, ajouteBF: true, portee: 'immediate' } // 4 + DR imprimés = 0 + bonus de F 4, p. 147
    ],
    traitsTexte: 'Guerre biologique : jusqu’à deux autres personnages du culte Genestealer accompagnant le Biophagus gagnent l’attaque Fioles chimiques (p. 147). Science difforme : en action, il injecte à un allié du culte à portée immédiate une mixture génétique améliorante ; 1d10 sur la table Twisted Science (p. 147, voir TABLE_TWISTED_SCIENCE), une seule fois par rencontre et par personnage (p. 147).',
    notes: 'Possessions : 300 solars, robes de culte, savoir interdit sur la biologie des cultes Genestealer, produits chimiques non identifiés (p. 147). Fioles chimiques : la zone touchée devient Obscurcie et un danger mineur jusqu’à la fin du prochain tour du Biophagus (p. 147).',
    source: src(147)
  },
  {
    id: 'le-faucheur', nom: 'Le Faucheur', nomEn: 'The Reaper', dossier: 'Inquisition MJ / Menaces du secteur',
    demon: true, // IGG p. 149 : type « Medium Daemon (Nurgle), Leader »
    armureDes: '1d5', // trait Démon mineur, IGG p. 149 : « roll 1d5 + 3 to determine its Armour » ; partie fixe dans `armure`
    kind: 'PNJ', role: 'chef', camp: 'ennemi', taille: 'moyenne', vitesse: 'lente',
    // p. 149 : CC 50 CT 10 F 60 E 70 Ag 10 Int 20 Per 20 FM 40 Soc 20 ; armure « 3 + 1d5 », blessures 24, critiques 7, initiative 3, vitesse lente, résolution 3
    carac: { CC: 50, CT: 10, F: 60, E: 70, Ag: 10, Int: 20, Per: 20, FM: 40, Soc: 20 },
    competences: { Endurance: 80, Médecine: 30, Mêlée: 60 }, // p. 149
    armure: 3, armureVariable: '3+1d5', armes: ['fauchon-de-peste'], resolution: 3,
    armesProfil: [
      { id: 'fauchon-de-peste', competence: 'Mêlée (Deux mains)', valeur: 60, degatsBase: 2, ajouteBF: true, portee: 'immediate' } // 8 + DR imprimés = 2 + bonus de F 6, p. 149
    ],
    traitsNoms: ['Lesser Daemon', 'Source of Corruption'],
    traitsTexte: 'Résilience dégoûtante : quand le Faucheur subirait des blessures, test Intermédiaire (+0) d’Endurance pour réduire les blessures subies du DR (p. 149). Démon mineur : à chaque attaque subie, son armure est de 1d5+3 (p. 149). Source de Corruption : voir le Faucheur = exposition mineure, test Intermédiaire (+0) de Discipline (Psychique) contre 1 point, chaque DR réduit de 1 ; contact physique = exposition modérée, test Intermédiaire (+0) d’Endurance contre 2 points (p. 149).',
    notes: 'Armure imprimée « 3 + 1d5 » (p. 149) : armure 3, plus 1d5 lancé à chaque attaque subie (le trait Démon mineur imprime « 1d5 + 3 », même total). Possessions : aucune (p. 149).',
    source: src(149)
  },
  {
    id: 'hernkyn-yaegir', nom: 'Hernkyn Yaegir', nomEn: 'Hernkyn Yaegir', dossier: 'Inquisition MJ / Menaces du secteur',
    kind: 'PNJ', role: 'elite', camp: 'ennemi', taille: 'moyenne', vitesse: 'normale',
    // p. 153 : CC 40 CT 40 F 40 E 55 Ag 35 Int 50 Per 30 FM 40 Soc 50 ; armure 3, blessures 18, critiques 1, initiative 6, vitesse normale, résolution 3
    carac: { CC: 40, CT: 40, F: 40, E: 55, Ag: 35, Int: 50, Per: 30, FM: 40, Soc: 50 },
    competences: { Dextérité: 50, Endurance: 65, 'Logique (Évaluation)': 60, Mêlée: 50, Navigation: 60, Tir: 50, Tech: 60 }, // p. 153
    armure: 3, armes: ['revolver-bolt-igg', 'couteau-plasma-igg'], resolution: 3,
    armesProfil: [
      { id: 'revolver-bolt-igg', competence: 'Tir (Pistolet)', valeur: 45, degatsBase: 9, ajouteBF: false, portee: 'courte' }, // p. 153
      { id: 'couteau-plasma-igg', competence: 'Mêlée (Une main)', valeur: 40, degatsBase: 2, ajouteBF: true, portee: 'immediate' } // 6 + DR imprimés = 2 + bonus de F 4, p. 153
    ],
    traitsTexte: 'Tireur d’élite hernkyn : quand le Hernkyn Yaegir Vise ou se Cache, le trait Pénétrant de l’arme utilisée gagne +1 à sa prochaine attaque ; les armes sans Pénétrant ne sont pas affectées (p. 153).',
    noteCoquille: 'Écart IGG p. 153 : Tir/Mêlée 50 dans Skills contre 45 sur Bolt Revolver et 40 sur Plasma Knife (valeurs imprimées retenues : compétences 50, attaques 45 et 40).',
    notes: 'Possessions : icône ancestrale, combi-outil, manteau de tranchée, combinaison spatiale (p. 153).',
    source: src(153)
  },
  {
    id: 'valastra', nom: 'Valastra du Murmure sans fin', nomEn: 'Valastra', dossier: 'Inquisition MJ / Menaces du secteur',
    demon: true, // IGG p. 155 : type « Medium Daemon (Slaanesh), Leader »
    armureDes: '1d5', // trait Démon mineur, IGG p. 155 : « roll 1d5 + 2 to determine its Armour » ; partie fixe dans `armure`
    kind: 'PNJ', role: 'chef', camp: 'ennemi', taille: 'moyenne', vitesse: 'normale',
    // p. 155 : CC 50 CT 10 F 50 E 60 Ag 70 Int 60 Per 50 FM 60 Soc 70 ; armure « 1d5+2 », blessures 23, critiques 6, initiative 12, vitesse normale, résolution 3
    carac: { CC: 50, CT: 10, F: 50, E: 60, Ag: 70, Int: 60, Per: 50, FM: 60, Soc: 70 },
    competences: { Athlétisme: 70, Vigilance: 70, Dextérité: 80, Discipline: 70, 'Endurance (Douleur)': 80, 'Erudition (Interdit)': 70, 'Présence (Intimidation)': 75, 'Rapport (Charme)': 80, 'Rapport (Tromperie)': 80 }, // p. 155
    armure: 2, armureVariable: '1d5+2', armes: ['grande-epee-igg', 'griffes-serrees'], resolution: 3,
    armesProfil: [
      { id: 'grande-epee-igg', competence: 'Mêlée (Deux mains)', valeur: 50, degatsBase: 4, ajouteBF: true, portee: 'immediate' }, // 9 + DR imprimés = 4 + bonus de F 5, p. 155
      { id: 'griffes-serrees', competence: 'Mêlée (Mains nues)', valeur: 50, degatsBase: 4, ajouteBF: true, portee: 'immediate' } // 9 + DR imprimés = 4 + bonus de F 5, p. 155
    ],
    traitsNoms: ['Lesser Daemon', 'Source of Corruption'],
    traitsTexte: 'Appendices supplémentaires : à son tour, Valastra attaque deux cibles à portée immédiate, l’une avec sa grande épée, l’autre avec ses griffes dentelées (p. 155). Démon mineur : à chaque attaque subie, son armure est de 1d5+2 (p. 155). Source de Corruption : voir Valastra = exposition mineure, test Intermédiaire (+0) de Discipline contre 1 point, chaque DR réduit de 1 ; contact physique = exposition modérée, test Intermédiaire (+0) d’Endurance contre 2 points (p. 155). Tentation obsessionnelle : les personnages Corrompus par Valastra ont l’Avantage aux tests d’Int (Logique) et (Erudition) mais le Désavantage aux tests de FM (Discipline) et (Présence), jusqu’à guérison de leur Corruption (p. 155).',
    notes: 'Armure imprimée « 1d5+2 » (p. 155) : armure 2, plus 1d5 lancé à chaque attaque subie. Possessions : aucune (p. 155).',
    source: src(155)
  },
  {
    id: 'mandrake', nom: 'Mandrake', nomEn: 'Mandrake', dossier: 'Inquisition MJ / Menaces du secteur',
    kind: 'PNJ', role: 'elite', camp: 'ennemi', taille: 'moyenne', vitesse: 'rapide',
    // p. 157 : CC 60 CT 40 F 50 E 40 Ag 50 Int 30 Per 30 FM 50 Soc 30 ; armure 1, blessures 18, critiques 1, initiative 8, vitesse rapide, résolution 3
    carac: { CC: 60, CT: 40, F: 50, E: 40, Ag: 50, Int: 30, Per: 30, FM: 50, Soc: 30 },
    competences: { Athlétisme: 60, Vigilance: 50, 'Mêlée (Une main)': 75, 'Présence (Intimidation)': 60, Discrétion: 70 }, // p. 157
    armure: 1, armes: ['lame-glimmersteel', 'baleblast-igg'], resolution: 3,
    armesProfil: [
      { id: 'lame-glimmersteel', competence: 'Mêlée (Une main)', valeur: 75, degatsBase: 0, ajouteBF: true, portee: 'immediate' }, // 5 + DR imprimés = 0 + bonus de F 5, p. 157
      { id: 'baleblast-igg', competence: 'Tir (Pistolet)', valeur: 40, degatsBase: 4, ajouteBF: false, portee: 'moyenne' } // 4 dégâts imprimés sans + DR, p. 157
    ],
    traitsTexte: 'Artiste de la lame : toute attaque de mêlée avec une arme de lame gagne le trait Pénétrant (+1) (p. 157). Disparition : en action, devient invisible à l’œil nu dans une zone Sombre, Obscurcie ou Mal éclairée, avec Avantage aux tests de Discrétion ; dure jusqu’à une action non-mouvement (attaque, interaction avec un objet, p. 157). Créature des ombres : subit toujours moitié moins de dégâts, sauf ceux des pouvoirs psychiques et phénomènes du Warp (p. 157).',
    noteCoquille: 'Coquille IGG p. 157 : imprimé Druhkari (Drukhari retenu). Écart IGG p. 157 : 4 dégâts imprimés sans + DR sur le Baleblast (valeur imprimée retenue ; la règle de tir Core p. 208 ajoute habituellement + DR).',
    notes: 'Possessions : aucune (p. 157).',
    source: src(157)
  },
  {
    id: 'varon-vipersong', nom: 'Varon Vipersong', nomEn: 'Varon Vipersong', dossier: 'Inquisition MJ / Menaces du secteur',
    kind: 'PNJ', role: 'elite', camp: 'ennemi', taille: 'moyenne', vitesse: 'rapide',
    // p. 157 : CC 50 CT 50 F 40 E 40 Ag 40 Int 35 Per 35 FM 40 Soc 50 ; armure 5, blessures 16, critiques 1, initiative 7, vitesse rapide, résolution 5
    carac: { CC: 50, CT: 50, F: 40, E: 40, Ag: 40, Int: 35, Per: 35, FM: 40, Soc: 50 },
    competences: { Athlétisme: 50, 'Endurance (Douleur)': 50, Intuition: 40, 'Mêlée (Une main)': 75, 'Présence (Commandement)': 50, 'Présence (Interrogatoire)': 50, 'Tir (Pistolet)': 60, 'Rapport (Tromperie)': 60, Réflexes: 50 }, // p. 157
    armure: 5, armes: ['epees-sybarites', 'pistolet-blast-igg'], resolution: 5,
    armesProfil: [
      { id: 'epees-sybarites', competence: 'Mêlée (Une main)', valeur: 75, degatsBase: 2, ajouteBF: true, portee: 'immediate' }, // 6 + DR imprimés = 2 + bonus de F 4, p. 157
      { id: 'pistolet-blast-igg', competence: 'Tir (Pistolet)', valeur: 60, degatsBase: 4, ajouteBF: false, portee: 'moyenne' } // 4 dégâts sans + DR, Blast sans rang, p. 157
    ],
    traitsTexte: 'Artiste de la lame : toute attaque de mêlée avec une arme de lame gagne Pénétrant (+1) (p. 157). Maître des lames : deux attaques avec ses épées de sybarite par tour, sans Désavantage en maniant deux armes de mêlée, qui gagnent alors le trait Défensif (p. 157). Raider sadique : les Drukhari à longue portée de Varon choisissent le résultat de leur jet quand leur trait Puissance de la douleur s’active (Varon gagne aussi le bonus choisi) (p. 157).',
    noteCoquille: 'Coquille IGG p. 157 : imprimé Druhkari (Drukhari retenu). Écart IGG p. 157 : 4 dégâts sans + DR et Blast sans valeur numérique sur le Blast Pistol (valeurs imprimées retenues, aucun rang inventé).',
    notes: 'Possessions : 300 solars, une collection de trophées de bataille horrifiques, une armure de kabalite (p. 157).',
    source: src(157)
  },
  {
    id: 'acolyte-hybride', nom: 'Acolyte hybride', nomEn: 'Acolyte Hybrid', dossier: 'Inquisition MJ / Bestiaire',
    kind: 'PNJ', role: 'elite', camp: 'ennemi', taille: 'moyenne', vitesse: 'normale',
    // p. 172 : CC 40 CT 30 F 50 E 50 Ag 60 Int 30 Per 40 FM 60 Soc 20 ; armure 2, blessures 21, critiques 1, initiative 10, vitesse normale, résolution 3
    carac: { CC: 40, CT: 30, F: 50, E: 50, Ag: 60, Int: 30, Per: 40, FM: 60, Soc: 20 },
    competences: { 'Athlétisme (Escalade)': 65, Mêlée: 60, 'Mêlée (Mains nues)': 70, 'Présence (Intimidation)': 70, 'Tir (Pistolet)': 45, Discrétion: 60, 'Discrétion (Dissimulation)': 75 }, // p. 172
    armure: 2, armes: ['pistolet-automatique', 'couteau', 'griffes-rendantes'], resolution: 3,
    armesProfil: [
      { id: 'pistolet-automatique', competence: 'Tir (Pistolet)', valeur: 40, degatsBase: 5, ajouteBF: false, portee: 'moyenne' }, // p. 172
      { id: 'couteau', competence: 'Mêlée (Une main)', valeur: 60, degatsBase: 0, ajouteBF: true, portee: 'immediate' }, // 5 + DR imprimés = 0 + bonus de F 5, p. 172
      { id: 'griffes-rendantes', competence: 'Mêlée (Mains nues)', valeur: 70, degatsBase: 0, ajouteBF: true, portee: 'immediate' } // 5 + DR imprimés = 0 + bonus de F 5, p. 172
    ],
    traitsTexte: 'Mutation genestealer : connecté à l’esprit de ruche, Avantage aux tests de Discipline à longue portée d’un psyker Genestealer (p. 172). Main secourable : un membre supplémentaire lui permet de manier une arme une main de plus en combat (p. 172).',
    noteCoquille: 'Écart IGG p. 172 : Tir (Pistolet) 45 dans Skills contre 40 sur Autopistol (valeurs imprimées retenues : compétence 45, attaque 40).',
    notes: 'Possessions : cape, icônes de culte, armure de fortune (p. 172).',
    source: src(172)
  },
  {
    id: 'hote-de-demon', nom: 'Hôte de démon', nomEn: 'Daemonhost', dossier: 'Inquisition MJ / Bestiaire',
    kind: 'PNJ', role: 'elite', camp: 'ennemi', taille: 'moyenne', vitesse: 'lente',
    // p. 172 : CC 30 CT 30 F 30 E 60 Ag 30 Int 60 Per 60 FM 40 Soc 50 ; armure « 1 +1d5 », blessures 19, critiques 5, initiative 9, vitesse lente, résolution 3*
    carac: { CC: 30, CT: 30, F: 30, E: 60, Ag: 30, Int: 60, Per: 60, FM: 40, Soc: 50 },
    competences: { 'Vigilance (Psyniscience)': 70, 'Discipline (Psychique)': 50, 'Endurance (Résistance)': 70, 'Linguistique (Interdit)': 70, 'Présence (Intimidation)': 55, 'Maîtrise psychique (Télékinésie)': 60 }, // p. 172
    armure: 1, armureVariable: '1+1d5', armes: [], resolution: 3,
    critiquesMaxFixe: 5, // p. 172 : 5 imprimées contre 1 selon la formule p. 88 (élite) ; bonus de FM inclus (Wards maléfiques)
    armesProfil: [
      { id: 'regard-impie', competence: 'Maîtrise psychique (Télékinésie)', valeur: 60, degatsBase: 3, ajouteBF: false, portee: 'moyenne', traits: [t('inflict', 'effraye')], note: 'Regard impie : attaque psychique, 3 + DR, portée moyenne, inflige Effrayé (p. 172)' },
      { id: 'prise-du-warp', competence: 'Maîtrise psychique (Télékinésie)', valeur: 60, degatsBase: 5, ajouteBF: false, portee: 'immediate', traits: [t('inflict', 'a-terre')], note: 'Prise du Warp : attaque psychique, 5 + DR, portée immédiate, inflige À terre (p. 172)' }
    ],
    traitsNoms: ['Conduit to the Warp', 'Source of Corruption'],
    traitsTexte: 'Conduit vers le Warp : à chaque blessure critique subie, 1d100 sur la table des Phénomènes psychiques (Livre de base p. 164) ; à sa mort, 1d100 sur la table des Périls du Warp (p. 165) (p. 172). Wards maléfiques : blessures critiques supplémentaires égales au bonus de FM (inclus ci-dessus) ; les alliés à longue portée dont le vrai nom est inscrit sur ses sceaux ou sa chair gagnent +1d5 armure (p. 172). Source de Corruption : voir l’Hôte = exposition mineure, test Intermédiaire (+0) de Discipline (Psychique) contre 1 point, chaque DR réduit de 1 ; contact physique = exposition modérée, test Intermédiaire (+0) d’Endurance contre 2 points ; les personnages dans la compagnie de l’Hôte doivent réussir ces tests au moins une fois par jour (p. 172).',
    notes: 'Armure imprimée « 1 + 1d5 » (p. 172) : armure 1, plus 1d5 lancé à chaque attaque subie. Blessures critiques imprimées 5 contre 1 selon la formule p. 88 (élite) : 5 retenues (p. 172). Résolution imprimée « 3* » (p. 172) : le Sarcophage de chaînes (Sarcophagus of Chains) (possession) la porte à 5 quand la créature est libérée. Possessions : Sarcophage de chaînes (p. 172). Les attaques psychiques (Regard impie, Prise du Warp) peuvent être contrées par Abjurer le sorcier comme tout pouvoir psychique (Livre de base p. 163) (p. 172).',
    source: src(172)
  },
  {
    id: 'disque-de-tzeentch', nom: 'Disque de Tzeentch', nomEn: 'Disc of Tzeentch', dossier: 'Inquisition MJ / Bestiaire',
    demon: true, // IGG p. 173 : type « Medium (Daemon), Elite »
    armureDes: '1d5', // trait Démon mineur, IGG p. 173 : « roll 1d5 + 1 to determine its Armour » ; partie fixe dans `armure`
    kind: 'PNJ', role: 'elite', camp: 'ennemi', taille: 'moyenne', vitesse: 'rapide',
    vol: true, montureLiee: true,
    // p. 173 : CC 40 CT 10 F 30 E 40 Ag 30 Int 40 Per 30 FM 40 Soc 20 ; armure « 1d5+1 », blessures 15, critiques 1, initiative 6, vitesse « Fast, Fly », résolution 2
    carac: { CC: 40, CT: 10, F: 30, E: 40, Ag: 30, Int: 40, Per: 30, FM: 40, Soc: 20 },
    competences: { Vigilance: 40, 'Mêlée (Mains nues)': 50 }, // p. 173
    armure: 1, armureVariable: '1d5+1', armes: ['morsure-lamproie'], resolution: 2,
    armesProfil: [
      { id: 'morsure-lamproie', competence: 'Mêlée (Mains nues)', valeur: 50, degatsBase: 0, ajouteBF: true, portee: 'immediate' } // 3 + DR imprimés = 0 + bonus de F 3, p. 173
    ],
    traitsNoms: ['Bound Mount', 'Lesser Daemon', 'Source of Corruption'],
    traitsTexte: 'Monture liée : le Disque vole et peut porter un cavalier ; les personnages liés à lui sont immunisés à sa Source de Corruption tant qu’ils ont au moins 2 Corruption (p. 173). Démon mineur : à chaque attaque subie, son armure est de 1d5+1 (p. 173). Source de Corruption : voir le Disque = exposition mineure, test Intermédiaire (+0) de Discipline (Psychique) contre 1 point, chaque DR réduit de 1 ; contact physique = exposition modérée, test Intermédiaire (+0) d’Endurance contre 2 points (p. 173).',
    notes: 'Armure imprimée « 1d5+1 » (p. 173) : armure 1, plus 1d5 lancé à chaque attaque subie. Vitesse imprimée « Fast, Fly » (p. 173) : vitesse rapide et vol. Possessions : aucune (p. 173).',
    source: src(173)
  },
  {
    id: 'kroot-carnivore', nom: 'Carnivore kroot', nomEn: 'Kroot Carnivore', dossier: 'Inquisition MJ / Bestiaire',
    kind: 'PNJ', role: 'troupe', camp: 'ennemi', taille: 'moyenne', vitesse: 'normale',
    // p. 173 : CC 30 CT 30 F 40 E 30 Ag 40 Int 30 Per 30 FM 30 Soc 30 ; armure 1, blessures 13, critiques 0, initiative 7, vitesse normale, résolution 2
    carac: { CC: 30, CT: 30, F: 40, E: 30, Ag: 40, Int: 30, Per: 30, FM: 30, Soc: 30 },
    competences: { Athlétisme: 40, Vigilance: 35, Mêlée: 45, Tir: 35, Discrétion: 45 }, // p. 173
    armure: 1, armes: ['fusil-kroot-igg', 'fusil-kroot-lames-igg'], resolution: 2,
    armesProfil: [
      { id: 'fusil-kroot-igg', competence: 'Tir (Arme longue)', valeur: 35, degatsBase: 7, ajouteBF: false, portee: 'longue' }, // p. 173
      { id: 'fusil-kroot-lames-igg', competence: 'Mêlée (Deux mains)', valeur: 45, degatsBase: 2, ajouteBF: true, portee: 'immediate' } // 6 + DR imprimés = 2 + bonus de F 4, p. 173
    ],
    traitsTexte: 'Embuscade : test de Discrétion intégré à son déplacement si sa zone a un couvert (p. 173).',
    notes: 'Possessions : haillons de cuir léger (p. 173).',
    source: src(173)
  },
  {
    id: 'chien-kroot', nom: 'Chien Kroot', nomEn: 'Kroot Hound', dossier: 'Inquisition MJ / Bestiaire',
    kind: 'PNJ', role: 'troupe', camp: 'ennemi', taille: 'moyenne', vitesse: 'rapide',
    // p. 173 : CC 40 CT 10 F 30 E 30 Ag 50 Int 30 Per 40 FM 30 Soc 20 ; armure 1, blessures 12, critiques 0, initiative 9, vitesse rapide, résolution 2
    carac: { CC: 40, CT: 10, F: 30, E: 30, Ag: 50, Int: 30, Per: 40, FM: 30, Soc: 20 },
    competences: { Athlétisme: 35, Vigilance: 50, Mêlée: 45, Discrétion: 55 }, // p. 173
    armure: 1, armes: ['crocs-dechireurs'], resolution: 2,
    armesProfil: [
      { id: 'crocs-dechireurs', competence: 'Mêlée (Mains nues)', valeur: 45, degatsBase: 1, ajouteBF: true, portee: 'immediate' } // 4 + DR imprimés = 1 + bonus de F 3, p. 173
    ],
    traitsTexte: 'Embuscade : test de Discrétion intégré à son déplacement si sa zone a un couvert (p. 173). Bond fougueux : pas de Désavantage aux tests de Mêlée et Réflexes pour se défendre après une charge (p. 173).',
    notes: 'Possessions : aucune (p. 173).',
    source: src(173)
  },
  {
    id: 'garde-spectre', nom: 'Garde spectre', nomEn: 'Wraithguard', dossier: 'Inquisition MJ / Bestiaire',
    kind: 'PNJ', role: 'elite', camp: 'ennemi', taille: 'grande', vitesse: 'lente',
    // p. 174 : CC 50 CT 60 F 60 E 60 Ag 40 Int 30 Per 40 FM 30 Soc 10 ; armure 5, blessures 21, critiques 1, initiative 8, vitesse lente, résolution 3
    carac: { CC: 50, CT: 60, F: 60, E: 60, Ag: 40, Int: 30, Per: 40, FM: 30, Soc: 10 },
    competences: { Vigilance: 55, Discipline: 40, Endurance: 70, Intuition: 50, 'Réflexes (Équilibre)': 50, 'Tech (Aeldari)': 50 }, // p. 174
    armure: 5, armes: ['canon-spectre-igg', 'faux-d-igg', 'poing-ospectre-igg'], resolution: 3,
    armesProfil: [
      { id: 'canon-spectre-igg', competence: 'Tir (Arme longue)', valeur: 60, degatsBase: 19, ajouteBF: false, portee: 'longue' }, // p. 174
      { id: 'faux-d-igg', competence: 'Tir (Arme longue)', valeur: 60, degatsBase: 10, ajouteBF: false, portee: 'longue' }, // p. 174
      { id: 'poing-ospectre-igg', competence: 'Mêlée (Une main)', valeur: 50, degatsBase: 5, ajouteBF: false, portee: 'immediate' } // 5 + DR imprimés < bonus de F 6, ajouteBF false, p. 174
    ],
    traitsTexte: 'Construct de guerre aeldari : immunisé aux états Aveuglé, Exténué, Effrayé et Empoisonné ; équipé soit d’un canon-spectre, soit d’une faux-d, jamais les deux (p. 174).',
    noteCoquille: 'Coquille IGG p. 174 : imprimé Aeldrai (Aeldari retenu).',
    notes: 'Possessions : pierres d’esprit aeldari (p. 174). Taille « Large » imprimée (p. 174). Faux-d : ne blesse que les créatures dotées d’une âme, sans son ni dégâts visibles ; les blessures critiques infligées débilitent définitivement les membres touchés (p. 174). Poing d’ospectre : 5 + DR imprimés, inférieur au bonus de F 6, dégâts fixes sans bonus de F retenus (p. 174).',
    source: src(174)
  },
  {
    id: 'garde-traitre', nom: 'Garde traître', nomEn: 'Traitor Guardsman', dossier: 'Inquisition MJ / Bestiaire',
    kind: 'PNJ', role: 'troupe', camp: 'ennemi', taille: 'moyenne', vitesse: 'normale',
    // p. 174 : CC 30 CT 30 F 40 E 40 Ag 30 Int 25 Per 30 FM 25 Soc 20 ; armure 4, blessures 14, critiques 0, initiative 6, vitesse normale, résolution 2
    carac: { CC: 30, CT: 30, F: 40, E: 40, Ag: 30, Int: 25, Per: 30, FM: 25, Soc: 20 },
    competences: { 'Erudition (Interdit)': 30, Mêlée: 40, Tir: 40 }, // p. 174
    armure: 4, armes: ['fusil-laser', 'couteau'], resolution: 2,
    armesProfil: [
      { id: 'fusil-laser', competence: 'Tir (Arme longue)', valeur: 40, degatsBase: 6, ajouteBF: false, portee: 'longue' }, // p. 174
      { id: 'couteau', competence: 'Mêlée (Une main)', valeur: 40, degatsBase: 0, ajouteBF: true, portee: 'immediate' } // 4 + DR imprimés = 0 + bonus de F 4, p. 174
    ],
    traitsTexte: 'Pour le Chaos ! : en action, le garde traître subit 1d5 dégâts ignorant l’armure et gagne l’état À terre pour donner l’Avantage aux alliés de sa zone à leur prochain test d’attaque (p. 174).',
    notes: 'Possessions : armure de flak de l’Astra Militarum dégradée, outil de tranchée, lambeaux d’écrits hérétiques, équipement de survie en sac à dos, uniforme en lambeaux (p. 174).',
    source: src(174)
  },
  {
    id: 'enforcer-traitre', nom: 'Enforcer traître', nomEn: 'Traitor Enforcer', dossier: 'Inquisition MJ / Bestiaire',
    kind: 'PNJ', role: 'chef', camp: 'ennemi', taille: 'moyenne', vitesse: 'normale',
    // p. 174 : CC 35 CT 35 F 40 E 40 Ag 30 Int 25 Per 40 FM 30 Soc 20 ; armure 4, blessures 15, critiques 4, initiative 7, vitesse normale, résolution 3
    carac: { CC: 35, CT: 35, F: 40, E: 40, Ag: 30, Int: 25, Per: 40, FM: 30, Soc: 20 },
    competences: { Athlétisme: 50, Vigilance: 50, Endurance: 60, Mêlée: 50, Tir: 50, 'Tir (Arme longue)': 60, Réflexes: 40 }, // p. 174
    armure: 4, armes: ['fusil-laser', 'epee-energetique'], resolution: 3,
    armesProfil: [
      { id: 'fusil-laser', competence: 'Tir (Arme longue)', valeur: 60, degatsBase: 6, ajouteBF: false, portee: 'longue' }, // p. 174
      { id: 'epee-energetique', competence: 'Mêlée (Une main)', valeur: 50, degatsBase: 4, ajouteBF: true, portee: 'immediate' } // 8 + DR imprimés = 4 + bonus de F 4, p. 174
    ],
    traitsTexte: 'Tir de sommation : en action, ordonne à tous les gardes traîtres de sa zone de tirer avec leur arme à distance à leur prochain tour, avec +1 DR supplémentaire (p. 174). Vies sans valeur : les gardes traîtres désespérés dans la même zone qu’un Enforcer ne fuient ni ne se rendent pas (p. 174).',
    notes: 'Possessions : armure de flak de l’Astra Militarum dégradée, outil de tranchée, équipement de survie en sac à dos, symbole des Dieux Sombres, uniforme en lambeaux (p. 174).',
    source: src(174)
  }
].map(figer));

/**
 * Table 1d10 Twisted Science du Biophagus Gantus Black (p. 147) : 1d10, cinq effets
 * (imprimé « 9-0 » pour 9-10). Chaque personnage ne peut en bénéficier qu’une fois par rencontre.
 */
export const TABLE_TWISTED_SCIENCE = Object.freeze([
  figer({ min: 1, max: 2, nom: 'Sens exacerbés', nomEn: 'Heightened Senses', effet: 'Avantage à tous les tests de Vigilance, Intuition et Réflexes.', source: src(147) }),
  figer({ min: 3, max: 4, nom: 'Masse régénérante', nomEn: 'Regenerating Mass', effet: 'Au début de chacun de ses tours, le personnage récupère des blessures égales à son bonus d’E.', source: src(147) }),
  figer({ min: 5, max: 6, nom: 'Carcasse massive', nomEn: 'Hulking Frame', effet: 'Blessures supplémentaires égales au bonus d’E, et le bonus de F est ajouté aux DR des tests de F et aux dégâts de mêlée.', source: src(147) }),
  figer({ min: 7, max: 8, nom: 'Chair carapacée', nomEn: 'Carapaced Flesh', effet: '+2 armure.', source: src(147) }),
  figer({ min: 9, max: 10, nom: 'Instincts de combat', nomEn: 'Combat Instincts', effet: 'Avantage à tous les tests de Discipline, Mêlée, Tir et Discrétion. (Imprimé « 9-0 », lu 9-10.)', source: src(147) })
]);
