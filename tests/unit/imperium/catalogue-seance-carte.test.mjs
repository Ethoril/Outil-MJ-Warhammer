// Lot I29 : catalogue agrégé (119 profils / 91 pouvoirs / 6 livres, 6 livres du bestiaire), séance `campagne`
// (rétrocompatibilité v1 sans champ `campagne`) et carte `mounted`/`rider` (contrat §8 : le pion du cavalier
// porte l'overlay de sa monture). Tous les agrégats proviennent des fichiers de imperium/donnees/ (valeurs
// déjà citées page par page dans leur `source`) ; aucune valeur n'est inventée ici.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { IDBFactory } from 'fake-indexeddb';
import {
  POUVOIRS_CATALOGUE, ARMES_CATALOGUE, PROTECTIONS_CATALOGUE, VEHICULES_CATALOGUE, BESTIAIRE_CATALOGUE,
  DOSSIERS_BESTIAIRE, LIVRES_BESTIAIRE, ALIAS_ARMES, trouverArmeCatalogue, livreDeProfil, idDossierDe,
  filtrerBestiaire, copierProfilPourReserve, importerCatalogueCompletDansReserve
} from '../../../imperium/donnees/catalogue.js';
import { filterByFolder, folderOfProfile } from '../../../js/core/bestiary-folder-tree.js';
import { creerReserve, ajouterProfil, ajouterArme, modifierArme, modifierProfil, trouverProfil } from '../../../imperium/profils.js';
import { reserveDeDepart, ARMES_DEPART } from '../../../imperium/donnees-depart.js';
import { creerCampagne } from '../../../imperium/campagne.js';
import {
  creerSeance, etatDeDepart, verifierRencontre, verifierCampagne, FORMAT_FICHIER
} from '../../../imperium/seance.js';
import * as R from '../../../imperium/rencontre.js';
import { refCarteDe, etatPionDe, imperiumMapProjection } from '../../../imperium/projection-carte.js';
import { ARMES_CORE } from '../../../imperium/donnees/armes-core.js';

// --- Catalogue agrégé : comptes exacts et zéro collision d'id ---------------------------------------------------------

test('catalogue agrégé : 119 profils de bestiaire, 91 pouvoirs, 6 livres, ids sans collision', () => {
  assert.equal(BESTIAIRE_CATALOGUE.length, 119, '49 Core + 7 variantes du Core + 12 Mechanicus PL + 14 Mechanicus MJ + 8 MRG + 9 IPG + 20 IGG');
  assert.equal(POUVOIRS_CATALOGUE.length, 91, '41 + 30 Core + 20 Inquisition');
  assert.deepEqual(LIVRES_BESTIAIRE, ['Livre de base', 'Mechanicus Joueur', 'Mechanicus MJ', 'Macharian', 'Inquisition Joueur', 'Inquisition MJ']);
  assert.equal(new Set(BESTIAIRE_CATALOGUE.map(p => p.id)).size, 119, 'variantes conservées distinctes');
  assert.equal(new Set(POUVOIRS_CATALOGUE.map(p => p.id)).size, 91);
  assert.equal(VEHICULES_CATALOGUE.length, 35, '12 Core/PL + 23 Macharian');
  // Le livre se déduit du préfixe de `dossier`, aucun champ `livre` n'est exigé.
  for (const profil of BESTIAIRE_CATALOGUE) assert.ok(LIVRES_BESTIAIRE.includes(livreDeProfil(profil)), profil.id);
});

test('armes : l’union de tous les fichiers ne perd rien (315 ids), priorité Core, ARMES_DEPART en complément', () => {
  assert.equal(Object.keys(ARMES_CATALOGUE).length, 315); // dont 3 armes digitales selon le pistolet imité (IPG p. 85)
  for (const id of Object.keys(ARMES_CORE)) assert.ok(ARMES_CATALOGUE[id], `arme Core présente : ${id}`);
  for (const id of Object.keys(ARMES_DEPART)) assert.ok(ARMES_CATALOGUE[id], `arme de départ présente : ${id}`);
  for (const id of Object.keys(ARMES_DEPART)) assert.equal(ARMES_CATALOGUE[id], ARMES_CORE[id] ?? ARMES_DEPART[id], 'Core prioritaire sur ARMES_DEPART');
  // Ion Pistol IGG distinct du Mechanicus MJ.
  assert.ok(ARMES_CATALOGUE['pistolet-ion-igg'] && ARMES_CATALOGUE['pistolet-ion'] && ARMES_CATALOGUE['pistolet-ion-igg'] !== ARMES_CATALOGUE['pistolet-ion']);
  // Toute arme référencée par les 119 profils est trouvée dans le catalogue (dans tous les fichiers).
  const refs = [...new Set(BESTIAIRE_CATALOGUE.flatMap(p => p.armes ?? []))];
  assert.ok(refs.length > 100);
  for (const id of refs) assert.ok(trouverArmeCatalogue(id), `arme du profil trouvée : ${id}`);
});

test('protections : dédoublonnées par id (287 distinctes), les deux « Grav Chute » restent séparées', () => {
  assert.equal(PROTECTIONS_CATALOGUE.length, 287, '291 lignes, 4 protections MJ partagées en moins');
  assert.equal(new Set(PROTECTIONS_CATALOGUE.map(p => p.id)).size, 287);
  assert.ok(PROTECTIONS_CATALOGUE.some(p => p.id === 'parachute-gravitique'), 'Grav Chute Core');
  assert.ok(PROTECTIONS_CATALOGUE.some(p => p.id === 'grav-chute-mrg'), 'Grav Chute MRG');
});

test('alias d’armes (VERIF-I23) : chaque id listé existe dans le catalogue, aucun n’est renommé', () => {
  assert.equal(ALIAS_ARMES.length, 4);
  for (const paire of ALIAS_ARMES) for (const id of paire) assert.ok(trouverArmeCatalogue(id), `alias connu : ${id}`);
});

// --- Dossiers du bestiaire et filtrage ----------------------------------------------------------------------------------

test('dossiers : arbre construit avec createFolderIndex depuis les chemins « Livre / Sous-dossier »', () => {
  assert.ok(DOSSIERS_BESTIAIRE.folders.has('Livre de base'), 'dossier racine = livre');
  assert.ok(DOSSIERS_BESTIAIRE.folders.has('Livre de base/Xenos'), 'sous-dossier avec séparateur « / »');
  assert.equal(DOSSIERS_BESTIAIRE.folders.get('Livre de base/Xenos').parent, 'Livre de base');
  assert.equal(DOSSIERS_BESTIAIRE.folders.get('Livre de base/Xenos').label, 'Xenos');
  assert.equal(DOSSIERS_BESTIAIRE.folderOf.size, 119, 'chaque profil est classé');
  const xenos = filterByFolder(DOSSIERS_BESTIAIRE, BESTIAIRE_CATALOGUE, 'Livre de base/Xenos');
  assert.equal(xenos.length, 4);
  assert.ok(xenos.every(p => idDossierDe(p) === 'Livre de base/Xenos'));
  assert.equal(folderOfProfile(DOSSIERS_BESTIAIRE, { id: 'inconnu' }), 'a-classer', 'profil non classé -> À classer');
});

test('filtrerBestiaire : livre, rôle, texte et dossier, combinés ; un critère vide ne filtre rien', () => {
  assert.equal(filtrerBestiaire({}).length, 119);
  assert.equal(filtrerBestiaire({ livre: 'Mechanicus MJ' }).length, 14);
  assert.equal(filtrerBestiaire({ livre: 'Inquisition MJ' }).length, 20);
  assert.equal(filtrerBestiaire({ role: 'chef' }).length, BESTIAIRE_CATALOGUE.filter(p => p.role === 'chef').length);
  assert.ok(filtrerBestiaire({ role: 'chef' }).length > 0);
  assert.deepEqual(filtrerBestiaire({ texte: 'GANGER' }).map(p => p.id).sort(), ['gang-leader', 'ganger'], 'texte insensible à la casse');
  assert.ok(filtrerBestiaire({ texte: 'psyker' }).length > 0, 'recherche dans les traits/notes');
  const xenos = filtrerBestiaire({ livre: 'Livre de base', dossier: 'Livre de base / Xenos' });
  assert.equal(xenos.length, 4, 'dossier avec séparateur «  /  » accepté');
  assert.equal(filtrerBestiaire({ dossier: 'Inquisition MJ' }).length, 20, 'dossier = livre entier (sous-dossiers compris)');
  assert.equal(filtrerBestiaire({ livre: 'Macharian', role: 'troupe', texte: 'mercenaire' }).length, filtrerBestiaire({ livre: 'Macharian' }).filter(p => p.role === 'troupe').length);
});

// --- Copie vers la réserve (rien d'écrasé ni dupliqué) ------------------------------------------------------------------

test('copierProfilPourReserve : armes manquantes ajoutées (cherchées dans tous les fichiers), profil ajouté une fois', () => {
  let reserve = creerReserve();
  reserve = ajouterArme(reserve, ARMES_DEPART['epee']);
  const { reserve: r1, profil } = copierProfilPourReserve('tech-adept', reserve);
  assert.equal(profil.id, 'tech-adept');
  assert.ok(r1.armes['mechadendrite-d-utilite'], 'arme d’un autre fichier (bestiaire Core 1) trouvée et ajoutée');
  assert.ok(r1.armes['pistolet-laser'], 'arme Core ajoutée');
  assert.equal(r1.armes['epee'].nom, 'Épée', 'arme déjà en réserve laissée telle quelle');
  assert.ok(trouverProfil(r1, 'tech-adept'), 'profil ajouté');
  const { reserve: r2 } = copierProfilPourReserve('tech-adept', r1);
  assert.equal(r2.profils.filter(p => p.id === 'tech-adept').length, 1, 'pas de doublon au second appel');
  assert.throws(() => copierProfilPourReserve('inconnu', reserve), /introuvable/);
});

test('copierProfilPourReserve : un profil déjà en réserve (ganger, PNJ de départ et Core) n’est ni écrasé ni dupliqué', () => {
  const depart = reserveDeDepart();
  assert.ok(trouverProfil(depart, 'ganger'), 'ganger présent dans la réserve de départ');
  const avant = trouverProfil(depart, 'ganger');
  const { reserve: apres, profil } = copierProfilPourReserve('ganger', depart);
  assert.equal(profil.id, 'ganger');
  assert.equal(apres.profils.filter(p => p.id === 'ganger').length, 1, 'toujours un seul ganger');
  assert.equal(trouverProfil(apres, 'ganger'), avant, 'le profil de la réserve n’est pas remplacé par celui du catalogue');
  assert.ok(Object.keys(apres.armes).length >= Object.keys(depart.armes).length);
});

test('importerCatalogueCompletDansReserve : importe les 119 profils sans écraser les créations du MJ', () => {
  let reserve = reserveDeDepart();
  reserve = modifierProfil(reserve, 'ganger', { notes: 'création du MJ' });
  reserve = modifierArme(reserve, 'hache', { nom: 'Hache du MJ' });
  const importee = importerCatalogueCompletDansReserve(reserve);
  assert.equal(importee.profils.filter(p => p.id === 'ganger').length, 1);
  assert.equal(trouverProfil(importee, 'ganger').notes, 'création du MJ', 'profil du MJ non écrasé');
  assert.equal(importee.armes['hache'].nom, 'Hache du MJ', 'arme du MJ non écrasée');
  for (const profil of BESTIAIRE_CATALOGUE) assert.ok(trouverProfil(importee, profil.id), `profil importé : ${profil.id}`);
  assert.equal(importee.profils.length, reserve.profils.length - 1 + 119, 'les 10 PNJ de départ + 119 profils (ganger commun)');
  assert.ok(Object.keys(importee.armes).length >= 312, 'toutes les armes du catalogue sont en réserve');
});

// --- Séance : campagne persistée, rétrocompatibilité v1 -------------------------------------------------------------------------

const horloge = () => { let t = 1_700_000_000_000; return () => (t += 1000); };

test('etatDeDepart : la séance démarre avec une campagne neuve (creerCampagne)', () => {
  const etat = etatDeDepart();
  assert.deepEqual(etat.campagne, creerCampagne());
  assert.equal(etat.rencontre, null);
  assert.ok(etat.reserve.profils.length > 0);
});

test('rétrocompatibilité v1 : un export sans champ `campagne` s’importe sans erreur, campagne neuve', async () => {
  const s = creerSeance({ indexedDB: new IDBFactory(), stockage: null, maintenant: horloge() });
  await s.demarrer();
  s.agir('campagne', etat => ({ ...etat, campagne: { ...etat.campagne, notesTest: 'x' } }));
  const fichier = s.exporter();
  assert.equal(fichier.format, FORMAT_FICHIER);
  assert.ok('campagne' in fichier.contenu, 'l’export inclut la campagne');
  assert.equal(fichier.contenu.campagne.notesTest, 'x');

  // Export v1 : `contenu` sans `campagne` (comme avant I29).
  const v1 = JSON.parse(JSON.stringify(fichier));
  delete v1.contenu.campagne;
  const idb = new IDBFactory();
  const s2 = creerSeance({ indexedDB: idb, stockage: null, maintenant: horloge() });
  await s2.demarrer();
  const bilan = await s2.importer(JSON.stringify(v1));
  assert.equal(bilan.rencontre, false);
  const attendu = { ...v1.contenu, campagne: creerCampagne() };
  assert.deepEqual(s2.etat, attendu, 'seul le champ campagne absent est initialisé');
  s.fermer(); s2.fermer();
  const reprise = creerSeance({ indexedDB: idb, stockage: null, maintenant: horloge() });
  assert.equal(await reprise.demarrer(), 'reprise');
  assert.deepEqual(reprise.etat, attendu);
  assert.equal(reprise.peutAnnuler(), false);
  assert.equal(reprise.peutRetablir(), false);
  reprise.fermer();
});

test('campagne persistée : un rechargement reprend la campagne (même base IndexedDB)', async () => {
  const idb = new IDBFactory();
  const s = creerSeance({ indexedDB: idb, stockage: null, maintenant: horloge() });
  await s.demarrer();
  s.agir('subtilite', etat => ({ ...etat, campagne: { ...etat.campagne, subtilite: { actif: true, note: 8 } } }));
  await s.attendre();
  s.fermer();
  const s2 = creerSeance({ indexedDB: idb, stockage: null, maintenant: horloge() });
  assert.equal(await s2.demarrer(), 'reprise');
  assert.deepEqual(s2.etat.campagne.subtilite, { actif: true, note: 8 }, 'campagne.subtilite relue (Q5, IPG p. 118)');
  // Export -> import dans une autre base : la campagne voyage avec le fichier.
  const texte = JSON.stringify(s2.exporter());
  const s3 = creerSeance({ indexedDB: new IDBFactory(), stockage: null, maintenant: horloge() });
  await s3.demarrer();
  await s3.importer(texte);
  assert.deepEqual(s3.etat.campagne.subtilite, { actif: true, note: 8 });
  assert.equal(verifierCampagne(undefined).version, 1);
  assert.throws(() => verifierCampagne({ version: 9 }), /illisible/);
  s2.fermer(); s3.fermer();
});

test('verifierRencontre : une rencontre v1 sans `vehicules`, `options` ni `chargeWarp` passe et reste jouable', () => {
  let reserve = reserveDeDepart();
  reserve = ajouterProfil(reserve, { id: 'helza', nom: 'Sœur Helza', kind: 'PJ', taille: 'moyenne', vitesse: 'normale',
    carac: { CC: 40, CT: 40, F: 37, E: 40, Ag: 40, Int: 40, Per: 40, FM: 51, Soc: 40 },
    competences: { Mêlée: 42 }, armure: 2, armes: ['epee'], resolution: 3, destinMax: 3 });
  const r = R.composerRencontre(reserve, ['helza', 'ganger']);
  const v1 = { ...r, participants: r.participants.map(p => { const q = { ...p }; delete q.chargeWarp; return q; }) };
  delete v1.vehicules;
  delete v1.options;
  assert.doesNotThrow(() => verifierRencontre(v1), 'vehicules/options facultatifs, lus comme vides');
  assert.equal(verifierRencontre(v1), v1);
  const avecVehicule = R.ajouterVehicule(v1, { id: 'char-1', nom: 'Char testeur', type: 'chenille' });
  assert.ok(avecVehicule.vehicules.some(v => v.id === 'char-1'), 'ajouterVehicule fonctionne sur une rencontre v1 (p. 225-226)');
  // Les options Inquisition (Q6) passent telles quelles quand elles sont présentes.
  const avecOptions = { ...r, options: { ...r.options, possessionDemoniaque: true, marquesPhysiquesChaos: true } };
  assert.equal(verifierRencontre(avecOptions).options.possessionDemoniaque, true);
});

// --- Carte : mounted / rider sur le pion du cavalier (contrat §8, ajustements POINT-7) ---------------------------------------

function reserveAvecMonture() {
  let reserve = reserveDeDepart();
  reserve = ajouterProfil(reserve, { id: 'helza', nom: 'Sœur Helza', kind: 'PJ', camp: 'pj', taille: 'moyenne', vitesse: 'normale',
    image: 'maps/tokens/joueurs/helza.webp',
    carac: { CC: 40, CT: 40, F: 37, E: 40, Ag: 40, Int: 40, Per: 40, FM: 51, Soc: 40 },
    competences: { Mêlée: 42 }, armure: 2, armes: ['epee'], resolution: 3, destinMax: 3 });
  reserve = ajouterProfil(reserve, { id: 'destrier', nom: 'Destrier de guerre', kind: 'PNJ', role: 'troupe', camp: 'ennemi',
    taille: 'enorme', vitesse: 'rapide', image: 'maps/tokens/bestiaire/destrier.webp',
    carac: { CC: 45, CT: 30, F: 50, E: 50, Ag: 35, Int: 20, Per: 35, FM: 30, Soc: 20 },
    competences: {}, armure: 3, armes: ['mains-nues'], resolution: 2 });
  return reserve;
}

test('monté : le pion du cavalier porte mounted: true et rider décrit la monture (ref, label, image, PV, marqueurs)', () => {
  let r = R.composerRencontre(reserveAvecMonture(), ['helza', 'destrier']);
  r = R.monterSurCreature(r, { id: 'helza', montureId: 'destrier' }); // p. 203
  const cavalier = r.participants.find(p => p.id === 'helza');
  const monture = r.participants.find(p => p.id === 'destrier');
  assert.equal(cavalier.montureId, 'destrier');
  const pion = etatPionDe(cavalier, { participants: r.participants });
  assert.equal(pion.mounted, true, 'contrat §8 : mounted sur le pion du cavalier');
  assert.equal(pion.ref, 'pj:helza', 'le pion garde l’identité (ref) du cavalier');
  assert.equal(pion.rider.ref, refCarteDe(monture), 'rider.ref = ref de la monture');
  assert.equal(pion.rider.ref, 'p:destrier');
  assert.equal(pion.rider.label, 'Destrier de guerre');
  assert.equal(pion.rider.imageUrl, 'maps/tokens/bestiaire/destrier.webp', 'image de la monture');
  assert.notEqual(pion.imageUrl, 'maps/tokens/bestiaire/destrier.webp', 'contrat §8.1 : le pion garde le portrait du cavalier, la monture passe par rider.imageUrl');
  assert.equal(pion.imageUrl, 'maps/tokens/joueurs/helza.webp', 'portrait du cavalier en médaillon (contrat §8.1)');
  // PJ sans image dans l'outil : imageUrl null (« ne pas toucher », contrat §6), jamais l'image de la monture
  assert.equal(etatPionDe({ ...cavalier, image: null }, { participants: r.participants }).imageUrl, null);
  assert.equal(pion.sizeCells, 3, 'taille de la monture (enorme -> 3 cases, p. 201, 313)');
  assert.ok(pion.rider.hp.max > 0 && pion.rider.hp.current === pion.rider.hp.max, 'PV de la monture');
  assert.equal(pion.rider.health, 'unharmed');
  assert.deepEqual(pion.rider.markers, []);
  assert.deepEqual(pion.rider.markerLevels, {});
  // Le cavalier garde ses propres PV et marqueurs sur le pion.
  assert.deepEqual(pion.hp, { current: 16, max: 16 }, 'PV du cavalier (Sœur Helza, p. 211 + formule p. 88)');
  assert.equal(pion.health, 'unharmed');
  // La monture blessée se voit dans le rider.
  const blesse = { ...r, participants: r.participants.map(p => (p.id === 'destrier' ? { ...p, blessures: 4 } : p)) };
  const pionB = etatPionDe(avec(blesse, 'helza'), { participants: blesse.participants });
  assert.equal(pionB.rider.hp.current, pionB.rider.hp.max - 4);
  assert.equal(pionB.rider.health, 'wounded');
  // tokenStates passe la liste des participants : la projection montée fonctionne de bout en bout.
  const etats = imperiumMapProjection().tokenStates(r.participants);
  assert.equal(etats['pj:helza'].mounted, true);
  assert.equal(etats['pj:helza'].rider.ref, 'p:destrier');
  assert.equal(etats['p:destrier'].mounted, false, 'la monture elle-même n’est pas « montée »');
  assert.equal(etats['p:destrier'].rider, null);
});

function avec(rencontre, id) { return rencontre.participants.find(p => p.id === id); }

test('monture morte ou absente : mounted: false, rider: null (comportement v1 préservé)', () => {
  let r = R.composerRencontre(reserveAvecMonture(), ['helza', 'destrier']);
  r = R.monterSurCreature(r, { id: 'helza', montureId: 'destrier' });
  const morte = { ...r, participants: r.participants.map(p => (p.id === 'destrier' ? { ...p, etat: 'mort', blessures: 99 } : p)) };
  const cavalierMort = etatPionDe(morte.participants.find(p => p.id === 'helza'), { participants: morte.participants });
  assert.equal(cavalierMort.mounted, false, 'monture morte : plus de fusion (§8.2)');
  assert.equal(cavalierMort.rider, null);
  assert.equal(cavalierMort.imageUrl, 'maps/tokens/joueurs/helza.webp', 'image du cavalier à pied');
  assert.equal(cavalierMort.sizeCells, 1, 'taille du cavalier à pied');
  // Sans la liste des participants (appel v1 à un argument) : mounted false, rider null.
  const helza = r.participants.find(p => p.id === 'helza');
  const pionV1 = etatPionDe(helza);
  assert.equal(pionV1.mounted, false);
  assert.equal(pionV1.rider, null);
  assert.equal(pionV1.imageUrl, 'maps/tokens/joueurs/helza.webp');
  // montureId vers une monture hors de la liste : idem.
  assert.equal(etatPionDe(helza, { participants: [] }).mounted, false);
});
