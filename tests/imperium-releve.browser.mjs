// Relevé des fonctions d'Imperium (docs/specs/refonte-imperium/spec.md, CA5) : chaque ligne du relevé (releve-fonctions.md) est accessible en
// DEUX OUVERTURES AU PLUS depuis l'onglet de son écran. Une ouverture = un clic sur une carte de la barre d'actions, un portrait de la frise, « ⋯ »,
// un `details`, ou un bouton / une liste qui en révèle un autre. Le changement d'onglet principal ne compte pas. Chaque ligne a sa vérification :
// un état de départ, un chemin d'ouverture joué par de vrais clics (jamais forcé), puis chaque commande réellement visible et unique dans la page.
// Le test lit le relevé : il échoue si une ligne n'a pas de vérification, si une vérification n'a pas de ligne, ou si les cases [x] du relevé ne sont
// pas exactement les lignes vérifiées (--cocher les réécrit). Les lignes qu'un navigateur ne peut pas vérifier sont listées à part (APART).
// Montages : tests/imperium-ecran.browser.mjs (douze combattants, sept attentes), tests/imperium-campagne-ecran.browser.mjs,
// tests/imperium-preparer-ecran.browser.mjs. À lancer sous `timeout 120`, à 1440 × 800.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { expect } from 'playwright/test';
import { launchBrowser } from './helpers/browser.mjs';
import { blockExternalNetwork, startStaticServer } from './helpers/static-server.mjs';
import { simulerFirebaseDeconnecte } from './helpers/firebase-deconnecte.mjs';
import { ajouterArme, ajouterProfil, creerReserve } from '../imperium/profils.js';
import { trouverArmeCatalogue } from '../imperium/donnees/catalogue.js';
import { etatDeDepart, FORMAT_FICHIER, VERSION_FICHIER } from '../imperium/seance.js';
import { fournisseurStrict } from '../imperium/saisie-des.js';
import { instancierVehicule } from '../imperium/ui-vehicules-montures.js';
import * as R from '../imperium/rencontre.js';
import * as C from '../imperium/campagne.js';

const RELEVE = new URL('../docs/specs/refonte-imperium/releve-fonctions.md', import.meta.url);

// ------------------------------------------------------------------------------------------------ Lecture du relevé
const LETTRES = 'ABCDEFGHI'; // une lettre par section du relevé, dans l'ordre
const ECRAN_DE = { A: 'jouer', B: 'jouer', C: 'jouer', D: 'jouer', E: 'jouer', F: 'jouer', G: 'jouer', H: 'preparer', I: 'campagne' };
const texteReleve = readFileSync(RELEVE, 'utf8');
const lignes = [];
{
  let section = -1;
  const compte = {};
  texteReleve.split('\n').forEach((l, i) => {
    if (l.startsWith('## ')) section += 1;
    const m = l.match(/^\| \[( |x)\] \| (.*?) \| (.*?) \| (.*) \|$/);
    if (!m) return;
    compte[section] = (compte[section] ?? 0) + 1;
    lignes.push({ no: i, cle: LETTRES[section] + compte[section], coche: m[1] === 'x', ident: m[2], role: m[3], lieu: m[4] });
  });
}
assert.equal(lignes.length, 129, 'le relevé compte 129 lignes');
assert.equal(new Set(lignes.map(l => l.cle)).size, 129);

// ------------------------------------------------------------------------------------------------ Montages
const contenu = etatDeDepart();
const pj = { kind: 'PJ', camp: 'pj', taille: 'moyenne', vitesse: 'normale', armure: 2, resolution: 2, destinMax: 3 };
const carac = { CC: 30, CT: 30, F: 30, E: 40, Ag: 30, Int: 40, Per: 40, FM: 50, Soc: 40 };
const ARMES_EN_PLUS = ['grenade-hallucinogene', 'bolter', 'lance-flammes', 'lance-grenades', 'pistolet-graviton', 'baton-null', 'baton-de-vrai-nom', 'epee-de-pouvoir-aeldari', 'mine-cerebrale-empyrienne'];
for (const id of ARMES_EN_PLUS) {
  const arme = trouverArmeCatalogue(id);
  assert.ok(arme, `arme ${id} du catalogue`);
  contenu.reserve = ajouterArme(contenu.reserve, arme);
}
contenu.reserve = ajouterProfil(contenu.reserve, { ...pj, id: 'acolyte', nom: 'Acolyte', carac, armes: ['epee', 'pistolet-laser', ...ARMES_EN_PLUS],
  competences: { Mêlée: 50, Tir: 50, Vigilance: 50, Discipline: 60 }, source: 'Livre de base p. 334' });
contenu.reserve = ajouterProfil(contenu.reserve, { ...pj, id: 'psy', nom: 'Psyker', carac: { ...carac, Ag: 35 }, armes: ['pistolet-laser'],
  competences: { Tir: 50, 'Discipline (Psychique)': 50 }, psyker: { assermente: true, seuilWarpBonus: 0, pouvoirs: ['smite'] }, source: 'tests/imperium-attentes' });
const entrees = ['acolyte', 'psy', 'ganger', 'ganger', 'ganger', 'ganger', 'cultiste', 'cultiste', 'executeur', 'chasseur-de-primes', 'chef-de-gang', 'chef-de-culte'];

const des = (d100 = [], lancers = []) => fournisseurStrict({ d100, lancers });
const sansEgalites = r => { for (let i = 0; i < 20 && r.enAttente?.type === 'egalite-init'; i++) r = R.resoudreEgaliteInitiative(r, r.enAttente.a); return r; };
const jusqua = (r, id) => { for (let i = 0; i < 30 && R.acteurCourant(r).id !== id; i++) r = R.passerTour(r, des()); return r; };
const deuxZones = [{ id: 'zone-1', nom: 'Zone 1', traits: [] }, { id: 'zone-2', nom: 'Zone 2', traits: [] }];
const composee = R.composerRencontre(contenu.reserve, entrees);
const egalite = R.commencerRound(composee);
const tourPJ = jusqua(sansEgalites(egalite), 'acolyte');
const tourPsy = jusqua(sansEgalites(egalite), 'psy');
const act = { id: 'acolyte', cibleId: 'ganger' };
const inversion = R.attaquerMelee(tourPJ, { ...act, armeId: 'epee', modeDefense: 'aucune', avantages: ['manuel'] }, des([72]));
const egaliteParfaite = R.testOppose(tourPJ, { idA: 'ganger', competenceA: 'Mêlée', idB: 'ganger-2', competenceB: 'Mêlée' }, des([50, 50]));
const debutee = (options = {}) => jusqua(sansEgalites(R.commencerRound(R.composerRencontre(contenu.reserve, entrees, options))), 'acolyte');
const avecPsy = (s, patch) => ({ ...s, participants: s.participants.map(p => (p.id === 'psy' ? { ...p, ...patch } : p)) });
const balle = R.attaquerDistance(R.engager(R.engager(debutee({ optionsRegles: { tirEnMelee: true } }), 'psy', 'ganger'), 'cultiste', 'ganger'),
  { ...act, armeId: 'pistolet-laser', modeDefense: 'aucune' }, des([40]));
const deuxZonesDebutee = debutee({ zones: deuxZones });
const entreeZone = R.deplacerZone(R.attaquerZone(deuxZonesDebutee, { id: 'acolyte', armeId: 'grenade-hallucinogene', zoneId: 'zone-2', esquive: 'aucune' }, des([30])), 'acolyte', 'zone-2');
const rouleau = R.purgerWarp(avecPsy(tourPsy, { chargeWarp: 3, rouleauConsacre: true }), { id: 'psy', consecratedScroll: true }, des([20, 31]));
const mutation = R.testerSeuilCorruption(avecPsy(tourPJ, { corruption: 12, destin: 3, destinBrule: 0 }), { id: 'psy', competence: 'Discipline', caracFallback: 'FM' }, des([90, 3], [4]));
const suivant = tourPJ.ordre[tourPJ.indexTour + 1];
const enflamme = R.appliquerEtat(tourPJ, { id: suivant, etat: 'enflamme', niveau: 'mineur' });
const ATTENTES = { 'egalite-init': egalite, inversion, egalite: egaliteParfaite, 'tir-en-melee': balle, 'entree-zone': entreeZone, 'relance-scroll': rouleau, 'forger-ame': mutation };
for (const [type, r] of Object.entries(ATTENTES)) assert.equal(r.enAttente?.type, type, `montage ${type}`);

/** Rencontre chargée de tout ce que les fiches et les blocs savent montrer, pour que `acteurId` joue (deux zones, un véhicule, des critiques…). */
function riche(acteurId) {
  let r = R.composerRencontre(contenu.reserve, entrees, { zones: deuxZones, optionsRegles: { possessionDemoniaque: true } });
  r = R.ajouterVehicule(r, instancierVehicule(r, 'cargo-hauler', 'zone-1'));
  r = R.embarquerVehicule(r, { id: 'ganger-2', vehiculeId: 'cargo-hauler-1', poste: 'conducteur' });
  r = R.embarquerVehicule(r, { id: 'ganger-3', vehiculeId: 'cargo-hauler-1', poste: 'equipage' });
  r = R.engager(r, 'cultiste', 'chef-de-culte');
  r = jusqua(sansEgalites(R.commencerRound(r)), acteurId);
  r = R.ajusterSuperiorite(r, 1, 'relevé');
  r = R.appliquerEtat(r, { id: 'acolyte', etat: 'enflamme', niveau: 'mineur' });
  const patch = {
    acolyte: { champForce: { id: 'rosarius', nom: 'Rosarius', actif: true, horsService: false }, bouclier: { nom: 'Bouclier de test', rating: 3 }, rouleauConsacre: true,
      montureId: 'executeur', destinBrule: 1, critiques: [{ localisation: 'tete', nom: 'Critique', page: 212, traitementRequis: true, traitee: false }],
      effetsTemporaires: [{ cle: 'halluc-1', nom: 'Gaz hallucinogène', rounds: 3, page: 89, effet: 'Hallucinations.', livre: 'IPG' }] },
    psy: { chargeWarp: 20, pouvoirsSoutenus: [{ id: 'smite', nom: 'Smite', warpRating: 2 }] },
    cultiste: { techThrall: true }, 'cultiste-2': { modeFamilier: 'familier-inquisition' }, executeur: { capacites: ['nier-sorcier'], taille: 'grande' },
    ganger: { mutations: ['tentacule-cinglant'], malignites: ['coeur-noir'], perilsTech: ['voix-des-morts'], marquesChaos: ['bec'], corruption: 5, possession: { actif: true }, connecteNoosphere: true },
    'ganger-2': { evasionVehiculeDR: 2 }
  };
  r = { ...r, participants: r.participants.map(p => (patch[p.id] ? { ...p, ...patch[p.id] } : p)),
    zones: r.zones.map(z => (z.id === 'zone-1' ? { ...z, nuages: [{ id: 'gaz-hallucinogene', rounds: 3 }] } : z)),
    vehicules: r.vehicules.map(v => ({ ...v, horsDeControle: true })) };
  r = { ...r, participants: r.participants.map(p => (['cultiste', 'cultiste-2', 'chef-de-culte', 'executeur'].includes(p.id) ? { ...p, zoneId: 'zone-2' } : p)) };
  return r;
}
const ETATS = { sans: null, composee, acolyte: riche('acolyte'), psy: riche('psy'), enflamme, ...ATTENTES };
ETATS['composee-critique'] = { ...composee, participants: composee.participants.map(p => (p.id === 'acolyte'
  ? { ...p, critiques: [{ localisation: 'tete', nom: 'Critique', page: 212, traitementRequis: true, traitee: false }] } : p)) };

// ------------------------------------------------------------------------------------------------ Campagne et Préparer
const f = C.FACTIONS_IMPERIUM;
const DEUX = [
  { ...pj, id: 'acolyte', nom: 'Acolyte', carac, armes: ['epee'], competences: {}, source: 'Livre de base p. 334' },
  { ...pj, id: 'psy', nom: 'Psyker', carac, armes: [], competences: {}, source: 'tests/imperium-attentes' }
];
const departBase = etatDeDepart();
const reserveDeux = DEUX.reduce((r, p) => ajouterProfil(r, p), departBase.reserve);
const campagneRemplie = () => {
  let camp = C.definirPatron(C.creerCampagne(), { ...C.PATRONS_INQUISITION_MJ[0], axe: 'Xanthite', notes: 'Note du MJ' });
  for (let i = 0; i < 4; i++) camp = C.ajouterContact(camp, { nom: `Contact ${i + 1}`, factionId: f[i % 3].id, persoId: i % 2 ? 'psy' : 'acolyte', influence: 1, role: 'informateur' });
  camp = C.ajouterHireling(camp, { nom: 'Garde', type: C.TARIFS_HIRELINGS[0].id, factionId: null, persoId: 'acolyte', loyaute: 1, role: 'escorte' });
  return { ...camp, subtilite: { ...(camp.subtilite ?? {}), actif: true, note: 10 } };
};
void creerReserve;

// ------------------------------------------------------------------------------------------------ Vérifications
// `L(clé, identifiant, ...cas)` : une ligne du relevé. `K(état, ouvrir, voir)` : un cas. `ouvrir` : au plus deux étapes —
//   'carte:X' (carte de la barre d'actions), 'portrait:X' (frise), 'menu' (⋯), 'details:SEL', 'choisir:SEL=VALEUR', { clic, defaire } (bouton qui en révèle d'autres).
// `voir` : sélecteur (une fois dans la page, visible), [sélecteur, n] (n fois, ou '+' pour au moins une, toutes visibles), { sel, texte }, { sel, attache } (présent mais
// sans taille propre), { absent: sélecteur }.
const L = (k, ident, ...cas) => ({ k, ident, cas });
const K = (etat, ouvrir, voir, extra = {}) => ({ etat, ouvrir, voir, ...extra });
/** Zone de dés : présente (une fois, ou n), et visible dès qu'elle a une case à saisir (sans case, aucun dé n'est demandé dans cet état). */
const zd = (nom, n = 1) => ({ sel: `[data-zone-des="${nom}"]`, zone: true, n });
const ids = (...xs) => xs.map(x => '#' + x);
const fiche = s => `.fiche:not([hidden]) ${s}`;
const VEH = 'cargo-hauler-1';

/** Lignes qu'un navigateur ne peut pas vérifier : listées avec leur raison, jamais cochées. */
const APART = {
  A13: '« Actualiser » (#btn-maj-appliquer) n\'apparaît qu\'avec une nouvelle version déployée : hors service worker (bloqué dans les tests), il reste caché et n\'a pas de commande à voir.'
};

const V = [
  // ---- A : barre du haut
  L('A1', '#ecran-connexion', K('connexion', [], [], { run: 'connexion' })),
  L('A2', '#onglet-preparer', K('acolyte', [], ids('onglet-preparer', 'onglet-jouer', 'onglet-campagne', 'onglet-bibliotheque'))),
  L('A3', 'touches `1`', K('acolyte', [], [], { run: 'raccourcis' })),
  L('A4', '#round', K('acolyte', [], [{ sel: '#round', texte: /Round/ }])),
  L('A5', '#superiorite-entete', K('acolyte', [], ['#superiorite-entete', '[data-action="superiorite-moins"]', '[data-action="superiorite-plus"]', '#superiorite-outils'])),
  L('A6', '#annuler', K('acolyte', [], ['#annuler', '#retablir'])),
  L('A7', '#statut-sauvegarde', K('acolyte', [], [{ sel: '#statut-sauvegarde', texte: /\S/ }])),
  L('A8', '#fin-tour', K('acolyte', [], ['#fin-tour']), K('enflamme', [], ['#fin-tour', '#des-tour', '#des-tour input[data-champ-des]'])),
  L('A9', 'terminer-rencontre', K('acolyte', [], ['#terminer-rencontre'])),
  L('A10', 'abandonner-rencontre', K('acolyte', ['menu'], ['#abandonner-rencontre'])),
  L('A11', '#app-menu-jeux', K('acolyte', ['menu'], ['#app-menu-jeux', '#app-menu-jeux-liste', '#btn-theme-toggle'])),
  L('A12', 'details.fichiers', K('acolyte', ['menu'], ['[data-action="exporter"]', '[data-action="importer"]', '[data-action="versions"]', '[data-action="effacer"]', { sel: '#fichier-import', attache: true }]),
    K('acolyte', ['menu', { clic: '[data-action="versions"]', defaire: '[data-action="versions"]' }], ['#versions'])),
  L('A13', '#btn-maj-recherche', K('acolyte', ['menu'], ['#btn-maj-recherche'])),
  L('A14', '#message', K('acolyte', [], [], { run: 'message' })),

  // ---- B : rencontre composée, décisions
  L('B1', 'carte « Aucune rencontre', K('sans', [], [{ sel: '#panneau-jouer [data-onglet="preparer"]', texte: 'Aller à Préparer' }])),
  L('B2', '#commencer', K('composee', [], ['#commencer', { sel: '#des-commencer', zone: true }])),
  L('B3', '#decision', K('egalite-init', [], ['#decision', '#titre-decision'])),
  L('B4', '#egalite-init', K('egalite-init', [], ['#egalite-init', ['[data-egalite-init]', 2], zd('egalite-init', 2)])),
  L('B5', '#inversion', K('inversion', [], ['#inversion', ['[data-inversion]', '+'], zd('inversion', '+')])),
  L('B6', '#egalite', K('egalite', [], ['#egalite', ['[data-egalite]', 3], zd('egalite')])),
  L('B7', 'data-tir-en-melee', K('tir-en-melee', [], [['[data-tir-en-melee]', '+'], zd('tir-en-melee', '+')])),
  L('B8', '.relance-scroll', K('relance-scroll', [], ['.relance-scroll', ['[data-relance-scroll]', 2], { sel: '#des-relance-scroll-relancer', zone: true }, { sel: '#des-relance-scroll-garder', zone: true }])),
  L('B9', '#entree-zone', K('entree-zone', [], ['#entree-zone', zd('entree-zone')])),
  L('B10', '.forger-ame', K('forger-ame', [], ['.forger-ame', ['[data-forger-ame]', 2]])),
  L('B11', 'lien « Revenir', K('acolyte', ['carte:psychique'], [{ sel: 'details[data-domaine="psychique"] > a', texte: 'Revenir à l’action' }, '#a-decider']),
    K('inversion', ['carte:psychique'], [{ sel: 'details[data-domaine="psychique"] > a', texte: 'Revenir à la décision' }, '#decision'])),

  // ---- C : frise et fiche
  L('C1', 'rang, nom', K('acolyte', ['portrait:ganger'], [{ sel: '[data-zone="frise"] .portrait[data-voir-fiche="ganger"]', texte: /\d+\s*Ganger/ }, { sel: fiche('[data-libelle="Nom"]'), texte: /Ganger.*PNJ.* · Troupe · ennemi/is }])),
  L('C2', 'Blessures x/max', K('acolyte', ['portrait:ganger'], [{ sel: '[data-zone="frise"] .portrait[data-voir-fiche="ganger"] .detail', texte: /Blessures \d+\/\d+/ }, { sel: fiche('[data-libelle="Blessures"]'), texte: /\d+\/\d+/ }])),
  L('C3', 'Résolution, Init', K('psy', ['portrait:psy'], [{ sel: fiche('[data-libelle="Nom"]'), texte: /Résolution.*Init.*Psyker.*Charge Warp.*Corruption.*Seuil/s }])),
  L('C4', 'champ de force', K('acolyte', ['portrait:acolyte'], [{ sel: fiche('[data-action="basculer-champ-force"]'), texte: 'Désactiver' }, { sel: fiche('[data-libelle="Nom"]'), texte: 'Champ de force Rosarius (actif)' }])),
  L('C5', 'bouclier (nom', K('acolyte', ['portrait:acolyte'], [{ sel: fiche('[data-libelle="Nom"]'), texte: 'Bouclier Bouclier de test 3' }, '#parer-zone-acolyte', '[data-parer-zone]', '[data-action="parer-bouclier-zone"]'])),
  L('C6', 'rouleau consacré', K('acolyte', ['portrait:acolyte'], [{ sel: fiche('[data-libelle="Nom"]'), texte: /Rouleau consacré.*Monté sur/s }])),
  L('C7', 'details.traits-profil', K('acolyte', ['portrait:ganger', 'details:.fiche:not([hidden]) details.traits-profil'], [{ sel: fiche('details.traits-profil[data-traits-de="ganger"]'), texte: /\S/ }, { sel: fiche('details.traits-profil > small'), texte: /\S/ }])),
  L('C8', 'scene-carte', K('acolyte', ['portrait:ganger', 'details:.fiche:not([hidden]) details:has([data-action="scene-carte"])'], [fiche('[data-action="scene-carte"][data-trait="reveal"]'), fiche('[data-action="scene-carte"][data-trait="vanish"]')])),
  L('C9', '#zone-p-', K('acolyte', ['portrait:ganger'], ['#zone-p-ganger', fiche('[data-zone-p]')])),
  L('C10', 'critiques, `traiter-critique`', K('acolyte', ['portrait:acolyte'], [fiche('[data-action="traiter-critique"]'), { sel: fiche('[data-libelle="Critiques"]'), texte: '1 à traiter' },
    { sel: '[data-zone="frise"] .portrait[data-voir-fiche="acolyte"] .detail', texte: '1 critique à traiter' }]),
    K('composee-critique', ['portrait:acolyte'], [{ sel: fiche('[data-libelle="Critiques"]'), texte: 'à traiter au round 1' }])),
  L('C11', 'retirer-etat', K('acolyte', ['portrait:acolyte'], [fiche('[data-action="retirer-etat"]'), '#etat-add-acolyte', '#etat-niveau-acolyte', fiche('[data-action="ajouter-etat"]')])),
  L('C12', 'rendreEffetsTemporaires', K('acolyte', ['portrait:acolyte'], [fiche('[data-action="terminer-effet"]')])),
  L('C13', '.badge.destin', K('acolyte', ['portrait:acolyte'], [{ sel: fiche('.badge.destin'), textes: [/Destin \d+\/\d+/, /brûlé 1/], n: 2 }, { sel: '[data-zone="frise"] .portrait[data-voir-fiche="acolyte"] .detail', texte: /Destin \d+\/\d+/ }])),
  L('C14', '#destin-effet-', K('acolyte', ['portrait:acolyte', 'choisir:#destin-effet-acolyte=retirerEtat'], ['#destin-effet-acolyte', '#destin-etat-acolyte', '#des-destin-acolyte', fiche('[data-action="depenser-destin"]')])),
  L('C15', '#destin-brule-', K('acolyte', ['portrait:acolyte', 'choisir:#destin-brule-acolyte=pourEmpereur'], ['#destin-brule-acolyte', '#destin-jet-acolyte', fiche('[data-action="bruler-destin"]')])),
  L('C16', 'munitions par arme', K('acolyte', ['portrait:acolyte'], [{ sel: fiche('[data-libelle="Munitions"]'), texte: /\d+\/\d+/ }])),

  // ---- D : zones et engagements
  L('D1', '.zone[data-zone-id]', K('acolyte', [], [['[data-groupe-zone]', 2], ['.nom-zone', 2]]), K('acolyte', ['carte:zones'], [['.zone[data-zone-id]', 2], '.zone.courante'])),
  L('D2', '#traits-zone-', K('acolyte', ['carte:zones'], [['[data-traits-zone]', 2], '#traits-zone-zone-1'])),
  L('D3', 'rendreNuages', K('acolyte', ['carte:zones'], ['[data-action="dissiper-nuage"]'])),
  L('D4', 'badges d\'engagement', K('acolyte', ['carte:zones'], ['[data-action="desengager"]', { sel: '.engagements .badge', texte: 'engagé avec' }]),
    K('acolyte', [], [{ sel: '.cartouche[data-choisir-cible="cultiste"] b', texte: 'engagé' }])),
  L('D5', '#engager-a', K('acolyte', ['carte:zones'], ['#engager-a', '#engager-b', '[data-action="engager"]'])),
  L('D6', '.options-actives', K('acolyte', ['carte:rencontre'], [{ sel: '.options-actives', texte: 'Options actives' }])),

  // ---- E : actions du tour
  L('E1', '.action-melee', K('acolyte', ['carte:melee'], ['.action-melee', ...ids('melee-arme', 'melee-cible', 'melee-defense', 'melee-localisation', 'melee-charge', 'melee-retenir', 'melee-superiorite', 'melee-avantages', 'melee-desavantages', 'attaquer'),
    { sel: '#melee-options', attache: true }, zd('melee')])),
  L('E2', '.action-tir', K('acolyte', ['carte:tir'], ['.action-tir', ...ids('tir-arme', 'tir-mode', 'tir-cible', 'tir-defense', 'tir-localisation', 'tir-retenir', 'tir-superiorite', 'tir-avantages', 'tir-desavantages', 'tirer'),
    { sel: '#tir-options', attache: true }, zd('tir')]),
    K('acolyte', ['carte:tir', 'choisir:#tir-arme=lance-flammes'], ['#tir-dispersion-champ', '#tir-dispersion'])),
  L('E3', '[data-option-arme]', K('acolyte', ['carte:melee', 'choisir:#melee-arme=epee-de-pouvoir-aeldari'], ['#melee-options [data-option-arme="carac"]']),
    K('acolyte', ['carte:melee', 'choisir:#melee-arme=baton-de-vrai-nom'], ['#melee-options [data-option-arme="vrai-nom"]']),
    K('acolyte', ['carte:melee', 'choisir:#melee-arme=baton-null'], ['#melee-options [data-option-arme="premiere"]']),
    K('acolyte', ['carte:tir', 'choisir:#tir-arme=bolter'], ['#tir-options [data-option-arme="munition"]']),
    K('acolyte', ['carte:tir', 'choisir:#tir-arme=pistolet-graviton'], ['#tir-options [data-option-arme="lourde"]']),
    K('acolyte', ['carte:tir', 'choisir:#tir-arme=lance-grenades'], ['#tir-options [data-option-arme="projectile"]'])),
  L('E4', '.action-zone', K('acolyte', ['carte:explosion'], ['.action-zone', ...ids('zone-arme', 'zone-projectile', 'zone-couvert', 'zone-esquive', 'zone-visee', 'zone-superiorite', 'zone-avantages', 'zone-desavantages', 'attaquer-zone'), zd('attaque-zone')])),
  L('E5', '.action-tactiques', K('acolyte', ['carte:tactique'], ['.action-tactiques', ...['viser', 'esquiver', 'se-couvrir', 'se-desengager', 'prendre-initiative', 'recharger', 'aider', 'fuir'].map(a => `[data-action="${a}"]`),
    ...ids('tactique-couvert', 'tactique-recharger', 'tactique-aider')])),
  L('E6', '.action-soins', K('acolyte', ['carte:soins'], ['.action-soins', ...ids('soins-cible', 'soins-mode', 'soins-competence', 'soigner'), zd('soins')])),

  // ---- F : outils
  L('F1', '.outil-libre', K('acolyte', ['carte:test'], ['.outil-libre', ...ids('libre-qui', 'libre-competence', 'libre-difficulte', 'libre-avantages', 'libre-desavantages', 'libre-superiorite', 'libre-lancer'), zd('libre')])),
  L('F2', '.outil-oppose', K('acolyte', ['carte:test'], ['.outil-oppose', ...ids('oppose-a', 'oppose-a-comp', 'oppose-a-dr', 'oppose-b', 'oppose-b-comp', 'oppose-b-dr', 'oppose-pouvoir', 'oppose-difficulte', 'oppose-lancer'), zd('oppose')])),
  L('F3', '.outil-mine', K('acolyte', ['carte:explosion'], ['.outil-mine', '#mine-cible', '#mine-declencher', zd('mine-cerebrale')])),
  L('F4', '#filtre-round', K('acolyte', ['carte:journal'], ['#filtre-round', '#journal']), K('acolyte', [], [{ sel: '[data-zone="bas"] [data-choisir-bloc="journal"] small', texte: /ligne/ }])),

  // ---- G : domaines
  L('G1', 'nav.acces-domaines', K('psy', ['carte:psychique'], ['nav.acces-domaines', '.acces-domaines details', '.suggestions', ['.suggestions [data-ouvrir]', '+'], { sel: '[data-zone="bas"] [data-choisir-bloc="psychique"] .marque-propose', texte: '!' }])),
  L('G2', '.jauges-warp', K('psy', ['carte:psychique'], ['.jauges-warp', ['.jauge-psyker', '+'], ['p.jauge-warp', '+'], '.jauge-warp .alerte', 'ul.pouvoirs-soutenus', ['[data-action="cesser-pouvoir-soutenu"]', 2],
    { sel: '[data-zone="frise"] .portrait[data-voir-fiche="psy"] .detail', texte: /Charge Warp/ }])),
  L('G3', '#manifester', K('psy', ['carte:psychique'], ['#manifester', zd('manifester'), ...ids('psy-pouvoir', 'psy-cible', 'psy-pousser', 'psy-antipsy-null-zone', 'psy-antipsy-null-courte', 'psy-antipsy-null-hood', 'psy-antipsy-armure-gravee',
    'psy-antipsy-sceaux', 'psy-antipsy-relais', 'psy-antipsy-emprunte-sens', 'psy-bonusdr', 'psy-avantages', 'psy-desavantages')])),
  L('G4', '#purgation', K('psy', ['carte:psychique'], ['#purgation', zd('purgation'), ...ids('psy-horscombat', 'psy-scroll', 'psy-aide', 'psy-subtle', 'psy-relancesur')])),
  L('G5', 'fieldset.antipsy', K('psy', ['carte:psychique'], ['fieldset.antipsy', 'p.abjurations-adverses'])),
  L('G6', '.action-abjuration', K('psy', ['carte:psychique'], ['.action-abjuration', ...ids('abj-psyker', 'abj-difficulte', 'abj-abhor', 'abj-boon', 'abj-avantages', 'abj-desavantages', 'abjurer'), zd('abjuration')])),
  L('G7', '.action-psyk-out', K('psy', ['carte:psychique'], ['.action-psyk-out', '#psykout-zone', zd('psyk-out'), '#psyk-out', '.action-null-rod', '#nullrod-cible', '#nullrod-premiere', zd('null-rod'), '#null-rod',
    '.action-warp-buffer', '#buffer-maitre', '#buffer-familier', zd('warp-buffer'), '#warp-buffer'])),
  L('G8', '.action-invocation', K('psy', ['carte:psychique'], ['.action-invocation', '#invocation-id', '#invocation-dr', zd('invocation'), '#invocation', '.action-daemonhost', '#dh-attaque', '#dh-dr', '#dh-jet', '#daemonhost'])),
  L('G9', '.jauges-corruption', K('psy', ['carte:corruption'], ['.jauges-corruption', ['p.jauge-corruption[data-participant]', '+'], { sel: '.jauge-corruption[data-participant="ganger"]', texte: /possédé.*noosphère/s }])),
  L('G10', '#exposer-corruption', K('psy', ['carte:corruption'], ['#exposer-corruption', zd('exposition'), ...ids('corr-cible-expo', 'corr-niveau', 'corr-origine', 'corr-nbaugmetiques', 'corr-bonusdr', 'corr-avantages', 'corr-desavantages', 'corr-inspireddefiance')])),
  L('G11', '#tester-seuil', K('psy', ['carte:corruption'], ['#tester-seuil', zd('test-seuil'), ...ids('seuil-cible', 'seuil-origine', 'seuil-competence', 'seuil-taintedvessel', 'seuil-mutationssubtiles', 'seuil-marqueschaos', 'seuil-avantages', 'seuil-desavantages')])),
  L('G12', '#executer-rite', K('psy', ['carte:corruption'], ['#executer-rite', zd('rite-binaire'), ...ids('rite-id', 'rite-competence', 'rite-difficulte', 'rite-origineobjet', 'rite-avantages', 'rite-desavantages')])),
  L('G13', 'attache de données', K('psy', ['carte:corruption'], [{ sel: '.action-noosphere > p.avis', texte: 'attache de données' }, '#connecter-noosphere', zd('connexion-noosphere'), ...ids('noos-id', 'noos-avantages', 'noos-desavantages')])),
  L('G14', 'fieldset.duel-noosphere', K('psy', ['carte:corruption'], ['fieldset.duel-noosphere', '#duel-noosphere', zd('duel-noosphere'), ...ids('duel-a', 'duel-b', 'duel-avantagesa', 'duel-desavantagesa', 'duel-avantagesb', 'duel-desavantagesb')])),
  L('G15', '.possession-initier', K('psy', ['carte:corruption'], ['.possession-initier', '#initier-possession', zd('initier-possession'), ...ids('poss-id', 'poss-demon', 'poss-bruledestin'),
    '.possession-resister', '#resister-possession', zd('resister-possession'), ...ids('poss-resister-id', 'poss-avantages', 'poss-desavantages')])),
  L('G16', '.possession-dechainer', K('psy', ['carte:corruption'], ['.possession-dechainer', '#dechainer-demon', zd('dechainement-demon'), ...ids('poss-dechainer-id', 'poss-choix'),
    '.possession-exorciser', '#exorciser-demon', zd('exorcisme'), ...ids('poss-exorciser-id', 'poss-progression', 'poss-drajoute')])),
  L('G17', '.possession-lier', K('psy', ['carte:corruption'], ['.possession-lier', ...ids('lier-role', 'lier-progression', 'lier-drajoute', 'lier-maladresse'), '[data-action="lier-demon"]'])),
  L('G18', '#tirer-daemonblade', K('psy', ['carte:corruption'], ['#tirer-daemonblade', zd('tirer-daemonblade'), ...ids('lame-id', 'lame-avantages', 'lame-desavantages', 'lame-destin'), '[data-action="corruption-daemonblade"]'])),
  L('G19', '#fortify-sanctity', K('psy', ['carte:corruption'], ['#fortify-sanctity', zd('fortify-sanctity'), ...ids('sanctity-id', 'sanctity-niveau', 'sanctity-competence', 'sanctity-avantages', 'sanctity-desavantages')])),
  L('G20', '.options-regles', K('psy', ['carte:corruption'], ['#panneau-jouer .options-regles', ['#panneau-jouer .option-regle', '+'], ['[data-action="basculer-option"]', '+'], ['[id^="opt-jouer-"]', '+']])),
  L('G21', '.listes-corruption', K('psy', ['carte:corruption', 'choisir:#corr-liste-cible=ganger'], ['#corr-liste-cible',
    { sel: '.listes-corruption', texte: /Mutations \(p\. 222\) : Tentacule cinglant.*Malignités \(p\. 223\) : Cœur noir.*Périls de la Technologie \(p\. 128\) : Voix des morts.*Marques du Chaos.*Bec/s }])),
  L('G22', '#monture-candidate', K('psy', ['carte:montures'], ['#monture-candidate', '#monture-sanglage', '[data-action="monter"]', '[data-action="descendre"]'])),
  L('G23', '#changer-instinct', K('psy', ['carte:montures'], ['#changer-instinct', zd('instinct-tech-thrall'), ...ids('thrall-cible', 'thrall-type', 'thrall-instinct')])),
  L('G24', '#entretien-familier', K('psy', ['carte:montures'], ['#entretien-familier', zd('entretien-familier'), ...ids('familier-cible', 'familier-ordre', 'familier-conforme', 'familier-missions', 'familier-echecs'), '[data-action="obeissance-familier"]'])),
  L('G25', '#vehicule-catalogue', K('psy', ['carte:vehicules'], ['#vehicule-catalogue', '#vehicule-zone', '[data-action="ajouter-vehicule"]'])),
  L('G26', 'fieldset.vehicule[', K('psy', ['carte:vehicules'], [`fieldset.vehicule[data-vehicule-id="${VEH}"]`, 'p.fiche-vehicule', 'p.occupants-vehicule', { sel: 'p.fiche-vehicule', texte: 'Hors de contrôle' },
    { sel: '.actions-vehicule-base', texte: '-2 DR actif' }, 'p.traits-vehicule-mrg'])),
  L('G27', '.actions-vehicule-base', K('psy', ['carte:vehicules'], ['.actions-vehicule-base', '.veh-embarquer-id', '.veh-embarquer-poste', '[data-action="embarquer-vehicule"]', '.veh-descendre-id', '[data-action="descendre-vehicule"]', '.veh-deplacer-zone', '[data-action="deplacer-vehicule"]'])),
  L('G28', 'dans `.actions-vehicule-base`', K('psy', ['carte:vehicules'], ['.veh-degats', '.veh-face', '.veh-type-attaque', '.veh-arme-attaque', '.veh-seuil-tir', '.veh-attaquer', '.veh-evasive',
    '.veh-cible-id', '.veh-cible-vehicule', '.veh-face-cible', '.veh-eperonner', '.actions-vehicule-combat', '.veh-technicien', '.choix-reparation', ['.veh-choix-reparation', 5], '.veh-reparer', '.veh-bonus-critique', '.veh-face-critique', '.veh-critique'])),
  L('G29', 'dans `.actions-vehicule-combat`', K('psy', ['carte:vehicules'], ['.veh-action', '.veh-mrg-cible-id', '.veh-mrg-cible-vehicule', '.veh-mrg-personne', '.veh-mrg-oppose', '.veh-mrg-occupant', '.veh-mrg-arme', '.veh-mrg-ausol', '.veh-mrg-conducteur', '.veh-action-mrg',
    '.actions-vehicule-ejection', '[data-action="reprendre-controle-vehicule"]', '.veh-ejection-occupant', '.veh-ejection-degats', '.veh-ejection'])),
  L('G30', 'zones par véhicule', K('psy', ['carte:vehicules'], ['attaque', 'evasive', 'eperonner', 'reparer', 'critique', 'action', 'ejection'].map(z => ({ sel: `#des-${z}-${VEH}`, zone: true })))),
  L('G31', 'fieldset.tables-critiques-vehicule', K('psy', ['carte:vehicules', 'details:details.table-critique[data-type="roues"]'], ['fieldset.tables-critiques-vehicule', ['details.table-critique', 4], 'details.table-critique[data-type="roues"] ul']))
];
// ---- H : Préparer (l'Acolyte garde un suivi, avec un état à retirer : « Corriger l'état » existe pour lui)
const reservePreparer = (() => {
  let r = ajouterProfil(contenu.reserve, { ...pj, id: 'figurant', nom: 'Figurant', carac, armes: ['epee'], competences: {}, role: 'troupe', kind: 'PNJ', camp: 'ennemi' });
  const rencontreTerminee = R.appliquerEtat(R.composerRencontre(r, ['acolyte']), { id: 'acolyte', etat: 'aveugle' });
  return R.reporterSurReserve(r, rencontreTerminee);
})();
assert.ok(reservePreparer.profils.find(p => p.id === 'acolyte').suivi, 'l’Acolyte a un suivi');
const enCours = R.composerRencontre(reservePreparer, ['acolyte', 'ganger']);
const FERMER_FORMULAIRE = '[data-action="fermer-formulaire"]';
const premier = sel => [sel, 'premier'];
const LIGNE = 'tr[data-profil="acolyte"]';
V.push(
  L('H1', 'tr.groupe', K('preparer', [], [premier('tr.groupe'), premier('tr[data-profil]'), premier('[data-compo]'), premier('[data-compo-zone]')])),
  L('H2', 'valeurs dérivées', K('preparer', [], [{ sel: LIGNE, texte: /Blessures \d+ · Critiques \d+ · Init \d+ · Armure \d+ · Résolution \d+ · .*Épée/ }])),
  L('H3', 'suivi affiché', K('preparer', [], [{ sel: LIGNE, texte: /Blessures \d+\/\d+ · Critiques \d+\/\d+ · Destin \d+\/\d+ · Corruption \d+/ }, { sel: LIGNE, texte: 'Aveuglé' }])),
  L('H4', 'modifier-profil', K('preparer', [], ['[data-action="nouveau-profil"]', `${LIGNE} [data-action="modifier-profil"]`, `${LIGNE} [data-action="supprimer-profil"]`])),
  L('H5', 'details.corriger-suivi', K('preparer', [`details:${LIGNE} details.corriger-suivi:has([data-action="corriger-destin"])`], [`${LIGNE} [data-action="corriger-destin"]`, `${LIGNE} [data-suivi="destin"]`]),
    K('preparer', [`details:${LIGNE} details.corriger-suivi:has([data-action="corriger-suivi"])`], [`${LIGNE} [data-action="corriger-suivi"]`, `${LIGNE} [data-suivi="blessures"]`, `${LIGNE} [data-suivi="corruption"]`, `${LIGNE} [data-suivi="etat"]`, premier(`${LIGNE} [data-suivi-retirer]`)])),
  L('H6', '#form-profil', K('preparer', [{ clic: '[data-action="nouveau-profil"]', defaire: `#form-profil ${FERMER_FORMULAIRE}` }], ['#form-profil', '#derives', `#form-profil ${FERMER_FORMULAIRE}`])),
  L('H7', '#profil-augmetiques', K('preparer', [{ clic: '[data-action="nouveau-profil"]', defaire: `#form-profil ${FERMER_FORMULAIRE}` }], ['#profil-augmetiques', premier('#profil-augmetiques .groupe-augmetiques'), premier('#profil-augmetiques [name="augmetiques"]')])),
  L('H8', 'champsWarpProfil', K('preparer', [{ clic: '[data-action="nouveau-profil"]', defaire: `#form-profil ${FERMER_FORMULAIRE}` }], ['#form-profil legend:has-text("Démon et protections anti-Warp")', '#form-profil legend:has-text("Capacités appliquées par l’outil")',
    ...['demon', 'armureDes', 'formeEphemere', 'protectionGaz'].map(n => `#form-profil [name="${n}"]`), premier('#form-profil [name="protections"]'), premier('#form-profil [name="capacites"]')])),
  L('H9', 'nouvelle-seance', K('preparer', [], ['nouvelle-seance', 'repos-nuit', 'repos-journee', 'fin-de-mission'].map(a => `[data-action="${a}"]`))),
  L('H10', '#liste-zones', K('preparer', [], ['#liste-zones', premier('[data-zone-nom]'), '[data-action="ajouter-zone"]', premier('[data-action="supprimer-zone"]')])),
  L('H11', '#superiorite-initiale', K('preparer', ['details:details.options-regles'], ['#superiorite-initiale', '#surprise', ...['tirEnMelee', 'resistanceEtats', 'possessionDemoniaque', 'marquesPhysiquesChaos'].map(o => `[data-option-regle="${o}"]`)])),
  L('H12', '#composer', K('preparer', [], ['#composer']), K('preparer-encours', [], [{ sel: '#panneau-preparer', texte: 'Une rencontre est en cours' }])),
  L('H13', 'lignes d\'armes', K('preparer', [], [premier('[data-action="modifier-arme"]'), premier('[data-action="supprimer-arme"]'), '[data-action="nouvelle-arme"]']),
    K('preparer', [{ clic: '[data-action="nouvelle-arme"]', defaire: `#form-arme ${FERMER_FORMULAIRE}` }], ['#form-arme'])),
  L('H14', 'fieldset.tirage-lame', K('preparer', [{ clic: '[data-action="nouvelle-arme"]', defaire: `#form-arme ${FERMER_FORMULAIRE}` }], ['fieldset.tirage-lame', ['[data-tirage-lame]', 3], ...['pouvoir', 'bizarrerie', 'defaut'].map(n => `#demon-${n} + button`), '#demon-pouvoir', '#demon-bizarrerie', '#demon-defaut', '#form-arme [name="bizarrerie"]']))
);

// ---- I : Campagne
const CAMPAGNE_DE = (campagne, apres) => ({ contenu: { ...departBase, reserve: reserveDeux, campagne, rencontre: null }, onglet: 'campagne', apres });
const fiche_patron = 'Patron';
void fiche_patron;
V.push(
  L('I1', '#carte-campagne', K('campagne', [], ['#carte-campagne', 'fieldset.panneau-campagne'])),
  L('I2', '.fiche-patron', K('campagne', ['carte:patron'], ['.fiche-patron', '.patron-nom', { sel: '#panneau-campagne [data-zone="bas"] [data-choisir-bloc="patron"] small', texte: 'Ksenia Baek' }, '.ordo-nom', '.philosophie-nom', { sel: '.fiche-patron', texte: /Faction.*Devoir.*Motivation.*Comportement.*Solde.*Axe.*Avantages.*Handicaps/s }]),
    K('campagne-neuve', ['carte:patron'], ['#panneau-campagne .avis:has-text("Aucun Patron défini")'])),
  L('I3', '#camp-patron-predef', K('campagne', ['carte:patron'], ['#camp-patron-predef', '[data-action="patron-predefini"]'])),
  L('I4', '#camp-patron-iggj', K('campagne', ['carte:patron'], ['#camp-patron-iggj', '[data-action="patron-inquisition-mj"]'])),
  L('I5', '.patron-form', K('campagne-neuve', ['carte:patron'], ['.patron-form', ...ids('camp-patron-nom', 'camp-patron-faction', 'camp-patron-ordo', 'camp-patron-philosophie', 'camp-patron-devoir', 'camp-patron-motivation', 'camp-patron-comportement',
    'camp-patron-solde', 'camp-patron-boons', 'camp-patron-liabilities', 'camp-patron-notes'), '[data-action="definir-patron"]']),
    K('campagne', ['carte:patron'], ['[data-action="definir-patron"]', '[data-action="remplacer-patron"]'])),
  L('I6', '.crise-de-foi', K('campagne', ['carte:patron'], ['.crise-de-foi', ...ids('camp-crise-philosophie', 'camp-crise-faction', 'camp-crise-boon', 'camp-crise-liability'), '[data-action="crise-de-foi"]'])),
  L('I7', '.influence', K('campagne', ['carte:influence'], ['.influence', '#camp-inf-motif', '.table-influence', premier('td.inf-patron'), premier('td.inf-perso'), premier('[data-action="ajuster-influence-patron"]'), premier('[data-action="ajuster-influence-personnelle"]')])),
  L('I8', '.liste-contacts', K('campagne', ['carte:contacts'], ['.liste-contacts', premier('.liste-contacts li'), { sel: '#panneau-campagne [data-zone="bas"] [data-choisir-bloc="contacts"] small', texte: /^4 contacts/ }, premier('[data-action="modifier-influence-contact"]')]),
    K('campagne-neuve', ['carte:contacts'], ['#panneau-campagne .avis:has-text("Aucun contact")'])),
  L('I9', '.contact-form', K('campagne', ['carte:contacts'], ['.contact-form', ...ids('camp-contact-nom', 'camp-contact-faction', 'camp-contact-perso', 'camp-contact-influence', 'camp-contact-role'), '[data-action="ajouter-contact"]'])),
  L('I10', '.contact-predef', K('campagne', ['carte:contacts'], ['.contact-predef', '#camp-contact-predef', '[data-action="contact-predefini"]'])),
  L('I11', '.consolidation', K('campagne', ['carte:contacts'], ['.consolidation', '#camp-consol-perso', '#camp-consol-faction', '[data-action="consolider-influence"]'])),
  L('I12', '.erosion', K('campagne', ['carte:contacts'], ['.erosion', '#camp-erosion-perso', '#camp-erosion-faction', '[data-action="verifier-erosion"]'])),
  L('I13', '.subtilite-etat', K('campagne', ['carte:subtilite'], ['.subtilite-etat', { sel: '#panneau-campagne [data-zone="bas"] [data-choisir-bloc="subtilite"] small', texte: /note 10/ }, '#camp-sub-note', '[data-action="activer-subtilite"][data-actif="1"]', '[data-action="activer-subtilite"][data-actif="0"]']),
    K('campagne-neuve', ['carte:subtilite'], ['#panneau-campagne .avis:has-text("Subtilité inactive")', '#camp-sub-note', premier('[data-action="activer-subtilite"]')])),
  L('I14', '.checklist-subtilite', K('campagne', ['carte:subtilite'], ['.checklist-subtilite', ...ids('camp-sub-temoins', 'camp-sub-preuves', 'camp-sub-positif'), '[data-action="appliquer-checklist-subtilite"]'])),
  L('I15', '.jauger-subtilite', K('campagne', ['carte:subtilite'], ['.jauger-subtilite', ...ids('camp-sub-participant', 'camp-sub-competence', 'camp-sub-seuil', 'camp-sub-difficulte', 'camp-sub-bonusdr', 'camp-sub-avantages', 'camp-sub-desavantages', 'jauger-subtilite'), zd('jauger-subtilite')])),
  L('I16', '.liste-hirelings', K('campagne', ['carte:mercenaires'], ['.liste-hirelings', premier('.liste-hirelings li'), { sel: '#panneau-campagne [data-zone="bas"] [data-choisir-bloc="mercenaires"] small', texte: /^1 mercenaire/ }, premier('[data-action="ajuster-loyaute-hireling"]')]),
    K('campagne-neuve', ['carte:mercenaires'], ['#panneau-campagne .avis:has-text("Aucun mercenaire")'])),
  L('I17', '.hireling-form', K('campagne', ['carte:mercenaires'], ['.hireling-form', ...ids('camp-hire-nom', 'camp-hire-type', 'camp-hire-faction', 'camp-hire-perso', 'camp-hire-loyaute', 'camp-hire-role', 'camp-loy-motif'), '[data-action="ajouter-hireling"]'])),
  L('I18', '.requisitions', K('campagne', ['carte:requisition'], ['.requisitions', ...ids('camp-req-participant', 'camp-req-faction', 'camp-req-ressource', 'camp-req-patron', 'camp-req-autorite', 'camp-req-contact', 'camp-req-competence', 'camp-req-seuil', 'camp-req-difficulte',
    'camp-req-bonusdr', 'camp-req-avantages', 'camp-req-desavantages', 'lancer-requisition'), zd('requisition-inquisition')])),
  L('I19', '.debriefing', K('campagne', ['carte:requisition'], ['.debriefing', ...ids('camp-deb-participant', 'camp-deb-preuves', 'camp-deb-competence', 'camp-deb-seuil', 'camp-deb-difficulte', 'camp-deb-bonusdr', 'camp-deb-avantages', 'camp-deb-desavantages', 'lancer-debriefing'), zd('debriefing')])),
  L('I20', '.table-mrg', K('campagne', ['carte:tables'], ['.table-mrg', '#camp-table-mrg', '#camp-table-mrg-modif', zd('table-mrg'), '#tirer-table-mrg'])),
  L('I21', '.table-iggj', K('campagne', ['carte:tables'], ['.table-iggj', '#camp-table-iggj', zd('table-inquisition-mj'), '#tirer-table-iggj', '.table-ordo', '#camp-table-ordo', zd('table-ordo'), '#tirer-table-ordo'])),
  L('I22', '.tirage-patron', K('campagne-tirage', ['carte:tables'], ['.tirage-patron', '[data-action="donner-au-patron"]'])),
  L('I23', '.evenements', K('campagne', ['carte:evenements'], ['.evenements', '#camp-evt-table', zd('evenement-entre-missions'), '#tirer-evenement', '#panneau-campagne .avis:has-text("Aucun événement")']),
    K('campagne-evenement', ['carte:evenements'], ['.liste-evenements', { sel: '#panneau-campagne [data-zone="bas"] [data-choisir-bloc="evenements"] small', texte: /^1 événement/ }, premier('.liste-evenements li')])),
  L('I24', '.activites', K('campagne', ['carte:activites'], ['.activites', ...ids('camp-act-activite', 'camp-act-participant', 'camp-act-competence', 'camp-act-seuil', 'camp-act-difficulte', 'camp-act-bonusdr', 'camp-act-avantages', 'camp-act-desavantages',
    'camp-act-faction', 'camp-act-contactids', 'camp-act-concerne', 'lancer-activite'), zd('activite')])),
  L('I25', '.recherche-archives', K('campagne', ['carte:archives'], ['.recherche-archives', ...ids('camp-arch-faction', 'camp-arch-perso', 'camp-arch-jet', 'camp-arch-relance', 'delai-recherche-archive'), { sel: '#des-delai-archive', zone: true }])),
  L('I26', 'details.tarifs-services', K('campagne', ['carte:archives', 'details:details.tarifs-services'], ['details.tarifs-services', { sel: 'details.tarifs-services', texte: /voidship/i }, { sel: 'details.tarifs-services', texte: /Medicae/i }])),
  L('I27', '#t-journal-campagne', K('campagne', [], ['#t-journal-campagne', '#journal-campagne', premier('#journal-campagne li[class^="j-"]')]), K('campagne-neuve', [], ['#panneau-campagne .avis:has-text("Aucune entrée")']))
);
const MONTAGES_SUITE = [
  { nom: 'preparer', contenu: { ...contenu, reserve: reservePreparer, rencontre: null }, onglet: 'preparer' },
  { nom: 'preparer-encours', contenu: { ...contenu, reserve: reservePreparer, rencontre: enCours }, onglet: 'preparer' },
  { nom: 'campagne-neuve', ...CAMPAGNE_DE(null) },
  { nom: 'campagne', ...CAMPAGNE_DE(campagneRemplie()) },
  { nom: 'campagne-tirage', ...CAMPAGNE_DE(campagneRemplie(), async p => {
    await p.locator('#panneau-campagne [data-choisir-bloc="tables"]').click();
    await p.locator('#des-table-ordo input[data-champ-des]').fill('5');
    await p.locator('#tirer-table-ordo').click();
    await expect(p.locator('.tirage-patron')).toHaveCount(1);
  }) },
  { nom: 'campagne-evenement', ...CAMPAGNE_DE(campagneRemplie(), async p => {
    await p.locator('#panneau-campagne [data-choisir-bloc="evenements"]').click();
    await p.locator('#des-evenement-entre-missions input[data-champ-des]').fill('45');
    await p.locator('#tirer-evenement').click();
    await expect(p.locator('.liste-evenements li')).toHaveCount(1);
  }) }
];

// ------------------------------------------------------------------------------------------------ Cohérence du relevé et de la table
const seuls = process.argv[2]?.startsWith('--seul=') ? process.argv[2].slice(7).split(',') : null; // mise au point : --seul=A,B ne joue que ces sections
const tous = V;
{
  const vues = new Set();
  for (const v of tous) {
    assert.ok(!vues.has(v.k), `vérification en double : ${v.k}`);
    vues.add(v.k);
    const ligne = lignes.find(l => l.cle === v.k);
    assert.ok(ligne, `vérification ${v.k} sans ligne dans le relevé`);
    assert.ok(ligne.ident.includes(v.ident), `vérification ${v.k} : « ${v.ident} » n'est pas dans « ${ligne.ident} »`);
    assert.ok(v.cas.length > 0 && v.cas.every(c => c.ouvrir.length <= 2), `${v.k} : au plus deux ouvertures par cas`);
  }
  if (!seuls) for (const l of lignes) assert.ok(vues.has(l.cle), `ligne ${l.cle} du relevé sans vérification : ${l.ident}`);
  for (const k of Object.keys(APART)) assert.ok(vues.has(k), `${k} : ligne à part sans vérification`);
}

// ------------------------------------------------------------------------------------------------ Navigateur
const serveur = await startStaticServer();
const browser = await launchBrowser();
const echecs = [];
const zonesSansCase = [];
const reussies = new Set();
try {
  const contexte = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 1440, height: 800 } });
  await blockExternalNetwork(contexte, serveur.port);
  const page = await contexte.newPage();
  page.setDefaultTimeout(5000);
  const erreursPage = [];
  page.on('pageerror', e => erreursPage.push(e.message));
  const fichierDe = contenuEtat => ({ jeu: 'imperium', format: FORMAT_FICHIER, formatVersion: VERSION_FICHIER, contenu: contenuEtat });
  const charger = async (nom, contenuEtat, onglet = 'jouer') => {
    await page.goto(`${serveur.origin}/imperium/`);
    await expect(page.locator('body[data-pret="1"]')).toHaveCount(1);
    await page.locator('#fichier-import').setInputFiles({ name: `${nom}.json`, mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(fichierDe(contenuEtat))) });
    await expect(page.locator('#message')).toContainText('Sauvegarde chargée');
    await page.locator(`#onglet-${onglet}`).click();
  };
  const MONTAGES = {
    ...Object.fromEntries(Object.keys(ETATS).map(nom => [nom, () => charger(nom, { ...contenu, rencontre: ETATS[nom] })])),
    ...Object.fromEntries(MONTAGES_SUITE.map(m => [m.nom, async () => { await charger(m.nom, m.contenu, m.onglet); await m.apres?.(page); }]))
  };

  /** Une étape d'ouverture, jouée par un vrai clic ; `defaire` reçoit de quoi remettre l'écran comme il était. */
  const etape = async (ecran, e, defaire) => {
    if (typeof e === 'object') {
      await page.locator(e.clic).click();
      if (e.defaire) defaire.push(() => page.locator(e.defaire).click());
      return;
    }
    const [genre, ...reste] = e.split(':');
    const arg = reste.join(':');
    if (genre === 'carte') {
      const carte = page.locator(`#panneau-${ecran} [data-zone="bas"] [data-choisir-bloc="${arg}"]`);
      if ((await carte.getAttribute('aria-pressed')) !== 'true') await carte.click();
    } else if (genre === 'portrait') {
      await page.locator(`[data-zone="frise"] .portrait[data-voir-fiche="${arg}"]`).click();
    } else if (genre === 'menu') {
      const resume = page.locator('details.fichiers > summary');
      await resume.click();
      defaire.push(() => resume.click());
    } else if (genre === 'details') {
      const details = page.locator(arg);
      const resume = page.locator(`${arg} > summary`);
      if (!(await details.evaluate(d => d.open))) { await resume.click(); defaire.push(() => resume.click()); }
    } else if (genre === 'choisir') {
      const [sel, valeur] = arg.split('=');
      const liste = page.locator(sel);
      const avant = await liste.inputValue();
      await liste.selectOption(valeur);
      defaire.push(() => liste.selectOption(avant));
    } else throw new Error(`étape inconnue : ${e}`);
  };
  /** Avant chaque cas, un bloc neutre est montré : un bloc laissé ouvert par la ligne précédente ne doit pas dispenser d'une ouverture. */
  const neutraliser = async (ecran, nom, c) => {
    if (nom in ATTENTES || !(ecran === 'jouer' || ecran === 'campagne')) return;
    const [neutre, autre] = ecran === 'jouer' ? ['rencontre', 'journal'] : ['archives', 'patron'];
    const bloc = c.ouvrir.includes(`carte:${neutre}`) ? autre : neutre;
    const carte = page.locator(`#panneau-${ecran} [data-zone="bas"] [data-choisir-bloc="${bloc}"]`);
    if ((await carte.count()) && (await carte.getAttribute('aria-pressed')) !== 'true') await carte.click();
  };
  const normaliser = v => (typeof v === 'string' ? { sel: v } : Array.isArray(v) ? { sel: v[0], n: v[1] } : v);
  const verifier = async (voir, contexteTexte) => {
    const v = normaliser(voir);
    const loc = page.locator(v.sel);
    if (v.absent) { await expect(loc, `${contexteTexte} : ${v.sel} absent`).toHaveCount(0); return; }
    const n = v.n ?? 1;
    if (n === '+' || n === 'premier') assert.ok((await loc.count()) >= 1, `${contexteTexte} : ${v.sel} absent`);
    else await expect(loc, `${contexteTexte} : ${v.sel} doit être unique (${n})`).toHaveCount(n);
    const total = n === 'premier' ? 1 : await loc.count(); // une liste longue : son premier élément
    if (v.attache) return;
    if (v.zone && !(await loc.locator('input').count())) { zonesSansCase.push(v.sel); return; }
    for (let i = 0; i < total; i++) await expect(loc.nth(i), `${contexteTexte} : ${v.sel} visible`).toBeVisible();
    if (v.textes) await expect(loc, `${contexteTexte} : textes de ${v.sel}`).toContainText(v.textes);
    if (v.texte !== undefined) await expect(loc.first(), `${contexteTexte} : texte de ${v.sel}`).toContainText(v.texte);
  };

  const RUNS = {
    async connexion() {
      // Porte de connexion : plein écran avant tout écran ; Google quand personne n'est connecté, « Réessayer » quand le compte n'a pas pu démarrer.
      for (const [scenario, bouton, texte] of [[null, '[data-connexion-google]', /Connectez-vous/], [{ code: 'auth/not-initialized', uninitialized: true }, '[data-connexion-reessayer]', /n’a pas pu démarrer/]]) {
        const ctx = await browser.newContext({ serviceWorkers: 'block', compteFactice: false, viewport: { width: 1440, height: 800 } });
        await blockExternalNetwork(ctx, serveur.port);
        if (scenario) await simulerFirebaseDeconnecte(ctx, scenario);
        const p = await ctx.newPage();
        await p.goto(`${serveur.origin}/imperium/`);
        await expect(p.locator('#ecran-connexion')).toBeVisible();
        await expect(p.locator('[data-connexion-statut]')).toContainText(texte, { timeout: 15000 });
        await expect(p.locator(bouton)).toBeVisible();
        const b = await p.locator('#ecran-connexion').boundingBox();
        assert.ok(b.width >= 1439 && b.height >= 799, 'la porte occupe tout l\'écran');
        await ctx.close();
      }
    },
    async raccourcis() {
      await page.locator('#onglet-jouer').click();
      for (const [touche, ecran] of [['1', 'preparer'], ['3', 'campagne'], ['4', 'bibliotheque'], ['2', 'jouer']]) {
        await page.evaluate(() => document.activeElement?.blur());
        await page.keyboard.press(touche);
        await expect(page.locator(`#panneau-${ecran}`), `touche ${touche}`).toBeVisible();
        await expect(page.locator(`#onglet-${ecran}`)).toHaveAttribute('aria-selected', 'true');
      }
    },
    async message() {
      await page.locator('#onglet-jouer').click();
      await page.locator('[data-zone="bas"] [data-choisir-bloc="tactique"]').click();
      await page.locator('[data-action="esquiver"]').click();
      await expect(page.locator('#message')).toBeVisible();
      await expect(page.locator('#message')).toContainText(/\S/);
    }
  };
  const MUTANTES = new Set(['message']); // ces cas changent la rencontre : l'état est rechargé ensuite

  // Les cas sont groupés par état de départ : on ne recharge que quand l'état change (ou après un cas qui a modifié la rencontre).
  const cas = [];
  tous.forEach(v => v.cas.forEach(c => cas.push({ v, c })));
  const ordre = [...new Set(cas.map(x => x.c.etat))];
  const echecsDe = new Map();
  let courant = null;
  for (const nom of ordre) {
    for (const { v, c } of cas.filter(x => x.c.etat === nom)) {
      if (seuls && !seuls.includes(v.k[0])) continue;
      const ecran = ECRAN_DE[v.k[0]];
      try {
        if (!c.run || c.run === 'message' || c.run === 'raccourcis') {
          if (courant !== nom) { await MONTAGES[nom](); courant = nom; }
        }
        if (c.run) await RUNS[c.run]();
        else {
          await page.locator(`#onglet-${ecran}`).click();
          await neutraliser(ecran, nom, c);
          const defaire = [];
          for (const e of c.ouvrir) await etape(ecran, e, defaire);
          for (const voir of c.voir) await verifier(voir, v.k);
          for (const d of defaire.reverse()) await d();
        }
        if (MUTANTES.has(c.run)) courant = null;
      } catch (e) {
        courant = null;
        echecsDe.set(v.k, [...(echecsDe.get(v.k) ?? []), `${nom} [${c.ouvrir.map(o => (typeof o === 'string' ? o : o.clic)).join(' > ')}] : ${String(e.message).split('\n').slice(0, 9).join(' / ').slice(0, 700)}`]);
      }
    }
  }
  for (const v of tous) {
    if (seuls && !seuls.includes(v.k[0])) continue;
    if (echecsDe.has(v.k)) echecs.push(`${v.k} (${v.ident}) : ${echecsDe.get(v.k).join(' || ')}`);
    else reussies.add(v.k);
  }
  assert.deepEqual(erreursPage, [], 'aucune erreur de page');
} finally {
  await browser.close();
  await serveur.close();
}

// ------------------------------------------------------------------------------------------------ Relevé : cases cochées
const acocher = new Set([...reussies].filter(k => !(k in APART)));
console.log(`${acocher.size} ligne(s) vérifiée(s) sur ${lignes.length}.`);
if (echecs.length) console.log(`Échecs :\n  ${echecs.join('\n  ')}`);
console.log(`Zones de dés présentes sans case (aucun dé demandé dans leur état) : ${[...new Set(zonesSansCase)].join(' ') || 'aucune'}`);
console.log('À part (non cochées) :');
for (const [k, raison] of Object.entries(APART)) console.log(`  ${k} : ${raison}`);
if (!seuls) {
  const maj = texteReleve.split('\n').map((l, i) => {
    const ligne = lignes.find(x => x.no === i);
    return ligne ? l.replace(/^\| \[[ x]\]/, `| [${acocher.has(ligne.cle) ? 'x' : ' '}]`) : l;
  }).join('\n');
  if (process.argv.includes('--cocher')) { if (maj !== texteReleve) writeFileSync(RELEVE, maj); }
  else assert.equal(maj, texteReleve, 'les cases [x] du relevé ne sont pas exactement les lignes vérifiées (--cocher pour les réécrire)');
}
assert.deepEqual(echecs, [], `\n${echecs.join('\n')}`);
console.log('Relevé des fonctions d\'Imperium : chaque ligne vérifiée est accessible en deux ouvertures au plus.');
