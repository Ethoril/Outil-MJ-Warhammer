/**
 * Variantes de profils imprimées dans le livre de base (Core), ajoutées sur décision de David le 27/12/2026 :
 * Troupiers spécialistes et équipe d'armes lourdes (p. 328-329), Biomancien et Pyromancien primaris (p. 321).
 *
 * Le livre les décrit comme le profil de base plus un encadré : chaque variante recopie le profil de base et ne
 * change que ce que l'encadré imprime. Les valeurs d'attaque des encadrés d'armes (50) sont la seule valeur de
 * compétence imprimée : elles sont portées dans `competences` sous la spécialisation de l'arme, lue par le moteur.
 */
import { BESTIAIRE_CORE_1 } from './bestiaire-core-1.js';
import { BESTIAIRE_CORE_2 } from './bestiaire-core-2.js';

const TROUPIER = BESTIAIRE_CORE_2.find(p => p.id === 'trooper');
const PRIMARIS = BESTIAIRE_CORE_1.find(p => p.id === 'primaris-psyker');
const src = pages => `Livre de base p. ${pages}`;
const POSSESSIONS = 'Possessions du Troupier (p. 329)';

/** Gèle un profil et ses champs composés, comme les autres fichiers du bestiaire. */
const geler = o => {
  if (o && typeof o === 'object' && !Object.isFrozen(o)) { Object.values(o).forEach(geler); Object.freeze(o); }
  return o;
};
const attaque = (id, competence, valeur, degatsBase, portee, note) => ({ id, competence, valeur, degatsBase, ajouteBF: false, portee, ...(note ? { note } : {}) });
const sansLaser = liste => liste.filter(x => (x.id ?? x) !== 'fusil-laser');

const { 'Maîtrise psychique (Télékinésie)': _telekinesie, ...COMPETENCES_PRIMARIS } = PRIMARIS.competences;

export const BESTIAIRE_CORE_VARIANTES = geler([
  {
    ...TROUPIER, id: 'trooper-medic', nom: 'Troupier, médecin', nomEn: 'Trooper (Medic)',
    competences: { ...TROUPIER.competences, 'Médecine (Humains)': 50 }, // p. 328
    notes: `${POSSESSIONS}, plus une trousse de chirurgien (p. 328).`, source: src('328-329')
  },
  {
    ...TROUPIER, id: 'trooper-vox', nom: 'Troupier, spécialiste vox', nomEn: 'Trooper (Vox-Specialist)',
    competences: { ...TROUPIER.competences, 'Tech (Ingénierie)': 30 }, // p. 328
    notes: `${POSSESSIONS}, plus un vox-caster (p. 328).`, source: src('328-329')
  },
  {
    ...TROUPIER, id: 'trooper-lascutter', nom: 'Troupier, lascutter', nomEn: 'Trooper (Lascutter)',
    competences: { ...TROUPIER.competences, 'Tech (Ingénierie)': 30 }, // p. 328
    armes: [...TROUPIER.armes, 'charge-explosive'],
    armesProfil: [...TROUPIER.armesProfil, attaque('charge-explosive', 'Tir (Lancer)', 30, 10, 'moyenne')], // p. 329
    notes: `${POSSESSIONS}, plus un lascutter et une charge de brèche, dont l’attaque est la charge explosive de l’encadré des spécialistes (p. 328-329).`,
    source: src('328-329')
  },
  {
    ...TROUPIER, id: 'trooper-weapons-specialist', nom: 'Troupier, spécialiste d’armes', nomEn: 'Trooper (Weapons Specialist)',
    competences: { ...TROUPIER.competences, 'Tir (Arme longue)': 50, 'Tir (Artillerie)': 50 }, // attaques à 50, p. 329
    armes: ['fusil-de-sniper', 'lance-flammes', 'lance-grenades', 'fusil-melta', 'fusil-plasma', 'charge-explosive', ...sansLaser(TROUPIER.armes)],
    armesProfil: [ // p. 329
      attaque('fusil-de-sniper', 'Tir (Arme longue)', 50, 8, 'extreme'),
      attaque('lance-flammes', 'Tir (Arme longue)', 50, 8, 'moyenne'),
      attaque('lance-grenades', 'Tir (Artillerie)', 50, 6, 'longue', 'Lance-grenades : 6 dégâts, ceux de la grenade à fragmentation (p. 329, 136)'),
      attaque('fusil-melta', 'Tir (Arme longue)', 50, 16, 'moyenne'),
      attaque('fusil-plasma', 'Tir (Arme longue)', 50, 10, 'longue'),
      attaque('charge-explosive', 'Tir (Lancer)', 30, 10, 'moyenne'),
      ...sansLaser(TROUPIER.armesProfil)
    ],
    notes: `Une seule des six armes de l’encadré remplace le fusil laser : décochez les autres dans le profil (p. 328-329). ${POSSESSIONS}. Le fusil melta est imprimé sans Bruyant p. 329 ; l’outil garde le tableau d’armes (p. 133).`,
    source: src('328-329')
  },
  {
    ...TROUPIER, id: 'trooper-heavy-weapons-team', nom: 'Troupier, équipe d’armes lourdes', nomEn: 'Heavy Weapons Team',
    competences: { ...TROUPIER.competences, 'Tir (Artillerie)': 50 }, // attaques à 50, p. 329
    armes: ['bolter-lourd', 'lance-missiles', 'canon-laser', ...TROUPIER.armes],
    armesProfil: [ // p. 329
      attaque('bolter-lourd', 'Tir (Artillerie)', 50, 10, 'longue'),
      attaque('lance-missiles', 'Tir (Artillerie)', 50, 8, 'extreme', 'Lance-missiles (missile frag) : 8 dégâts, Explosion (p. 329)'),
      attaque('lance-missiles', 'Tir (Artillerie)', 50, 16, 'extreme', 'Lance-missiles (missile krak) : 16 dégâts, Pénétrant (6), Dispersion (p. 329)'),
      attaque('canon-laser', 'Tir (Artillerie)', 50, 18, 'extreme'),
      ...TROUPIER.armesProfil
    ],
    notes: `Deux Troupiers servent une seule des armes lourdes de l’encadré, en plus de leurs propres armes : ajoutez deux profils et décochez les autres armes lourdes. Si l’un des deux subit un état ou meurt, l’autre tire avec Désavantage (p. 328-329). ${POSSESSIONS}.`,
    source: src('328-329')
  },
  {
    ...PRIMARIS, id: 'primaris-biomancer', nom: 'Biomancien primaris', nomEn: 'Primaris Biomancer',
    competences: { ...COMPETENCES_PRIMARIS, 'Maîtrise psychique (Biomancie)': 80 }, // p. 321
    psyker: { ...PRIMARIS.psyker, pouvoirs: ['convocation-de-la-vermine', 'douleur-emoussee', 'levitation', 'sens-preternaturels', 'sceller-les-plaies', 'chatiment', 'spasme', 'affliction', 'eclair-vital', 'emballement-metabolique', 'faconner-la-chair'] },
    traitsTexte: 'Psyker assermenté : Seuil Warp doublé (p. 321). Pouvoirs mineurs : Convocation de la vermine, Douleur émoussée, Lévitation, Sens préternaturels, Sceller les plaies, Châtiment, Spasme ; pouvoirs de Biomancie : Affliction, Éclair vital, Emballement métabolique, Façonner la chair (p. 321).',
    notes: 'Variante du Psyker primaris : la Biomancie remplace la Télékinésie (p. 321). Possessions : uniforme de psyker primaris, psy focus (p. 321).'
  },
  {
    ...PRIMARIS, id: 'primaris-pyromancer', nom: 'Pyromancien primaris', nomEn: 'Primaris Pyromancer',
    competences: { ...COMPETENCES_PRIMARIS, 'Maîtrise psychique (Pyromancie)': 80 }, // p. 321
    psyker: { ...PRIMARIS.psyker, pouvoirs: ['combustion', 'presence-angoissante', 'levitation', 'ignition', 'nova', 'regard-brulant', 'brulure', 'chatiment', 'fire-storm', 'inferno', 'molten-beam', 'plasma-torch'] },
    traitsTexte: 'Psyker assermenté : Seuil Warp doublé (p. 321). Pouvoirs mineurs : Combustion, Présence angoissante, Lévitation, Ignition, Nova, Regard brûlant, Brûlure, Châtiment ; pouvoirs de Pyromancie : Tempête de feu, Inferno, Faisceau en fusion, Torche à plasma (p. 321).',
    notes: 'Variante du Psyker primaris : la Pyromancie remplace la Télékinésie (p. 321). Possessions : uniforme de psyker primaris, psy focus (p. 321).'
  }
]);
