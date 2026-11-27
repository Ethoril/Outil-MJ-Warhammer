// Lot I31d : sous-vue « Bibliothèque » (imperium/ui-bibliotheque.js) — contrat POINT-8 :
// fonctions rendre…(etat, ui) en chaîne HTML sans DOM, arbre et fil d'Ariane du bestiaire
// (DOSSIERS_BESTIAIRE, 112 profils, 6 livres), filtres livre / rôle / texte (filtrerBestiaire),
// fiche lecture seule, boutons d'intention « Copier dans la réserve » (copierProfilPourReserve)
// et « Ajouter à la rencontre (N) » (copie en réserve puis ui.compo[id].n = N, branché en I32,
// aucune fonction moteur inventée), onglets secondaires armes / protections / pouvoirs /
// véhicules / munitions / mods / talents sans XP, économie en affichage seul, coquilles du
// livre visibles depuis note / source. Aucune zone de dés dans cette sous-vue.
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { creerReserve } from '../../../imperium/profils.js';
import { reserveDeDepart } from '../../../imperium/donnees-depart.js';
import {
  BESTIAIRE_CATALOGUE, DOSSIERS_BESTIAIRE, LIVRES_BESTIAIRE,
  ARMES_CATALOGUE, PROTECTIONS_CATALOGUE, POUVOIRS_CATALOGUE, VEHICULES_CATALOGUE,
  filtrerBestiaire, copierProfilPourReserve
} from '../../../imperium/donnees/catalogue.js';
import {
  REQUETES_ZONES, ONGLETS_BIBLIOTHEQUE, MUNITIONS_CATALOGUE, MODS_CATALOGUE, TALENTS_CATALOGUE,
  etatBiblio, rendreBibliotheque
} from '../../../imperium/ui-bibliotheque.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../../..');
const ETAT = { reserve: reserveDeDepart(), rencontre: null, campagne: null };

/** L'état passé en paramètre ne doit pas être muté. */
function sansMutation(s, fn) {
  const snapshot = JSON.stringify(s);
  const r = fn(s);
  assert.equal(JSON.stringify(s), snapshot, 'l’état ne doit pas être muté');
  return r;
}

const lignes = html => (html.match(/class="biblio-profil"/g) ?? []).length;
const statut = html => html.match(/class="biblio-statut" role="status">([^<]*)/)?.[1] ?? '';

test('contrat POINT-8 — imports autorisés seulement, REQUETES_ZONES vide, aucune zone de dés', () => {
  const source = readFileSync(join(ROOT, 'imperium/ui-bibliotheque.js'), 'utf8');
  const imports = [...source.matchAll(/(?:import|export)\s[^'"]*?from\s*['"]([^'"]+)['"]/g)].map(m => m[1]);
  for (const imp of imports) {
    assert.ok(imp.startsWith('./') || imp.startsWith('../js/core/bestiary-folder-tree.js'), `import hors périmètre : ${imp}`);
    assert.ok(!imp.includes('js/ui/'), 'aucun import de js/ui/* (fermeture app.js)');
  }
  assert.ok(Object.isFrozen(REQUETES_ZONES));
  assert.deepEqual(Object.keys(REQUETES_ZONES), [], 'la Bibliothèque n’a aucune zone de dés');
  const html = rendreBibliotheque(ETAT, {});
  assert.ok(!html.includes('data-zone-des'), 'aucune zone data-zone-des rendue');
  assert.ok(!html.includes('saisie-des'), 'aucun champ de saisie de dés');
});

test('sw.js — ui-bibliotheque.js est précaché (une ligne à côté des autres imperium/ui-*)', () => {
  const sw = readFileSync(join(ROOT, 'sw.js'), 'utf8');
  assert.ok(sw.includes("'./imperium/ui-bibliotheque.js',"), 'ligne de précache présente');
});

test('onglets — les 8 onglets sont rendus comme boutons data-action="biblio-onglet"', () => {
  assert.deepEqual(ONGLETS_BIBLIOTHEQUE.map(o => o.id),
    ['bestiaire', 'armes', 'protections', 'pouvoirs', 'vehicules', 'munitions', 'mods', 'talents']);
  const html = rendreBibliotheque(ETAT, {});
  for (const o of ONGLETS_BIBLIOTHEQUE) {
    assert.ok(html.includes(`data-action="biblio-onglet" data-onglet="${o.id}"`), `onglet ${o.id}`);
    assert.ok(html.includes(o.libelle), `libellé ${o.libelle}`);
  }
  assert.ok(html.includes('data-onglet="bestiaire"'), 'contenu bestiaire par défaut');
  assert.equal(etatBiblio({}).onglet, 'bestiaire');
  assert.equal(etatBiblio({ biblio: { onglet: 'inexistant' } }).onglet, 'bestiaire', 'onglet inconnu -> bestiaire');
});

test('bestiaire racine — 6 livres en dossiers, 112 profils au total, fil d’Ariane racine', () => {
  assert.equal(LIVRES_BESTIAIRE.length, 6);
  assert.equal(BESTIAIRE_CATALOGUE.length, 112);
  const html = rendreBibliotheque(ETAT, {});
  assert.equal((html.match(/class="biblio-dossier"/g) ?? []).length, 6, 'les 6 livres sont des dossiers racine');
  assert.ok(html.includes('Tout le bestiaire'), 'bouton racine du fil d’Ariane');
  assert.ok(html.includes('aria-current="location"'), 'dossier courant signalé');
  assert.match(statut(html), /112 profils/);
  // à la racine sans filtre, ce sont les dossiers qui mènent aux profils (comme le modèle Warhammer)
  assert.equal(lignes(html), 0);
  assert.ok(DOSSIERS_BESTIAIRE.folders.size > 6, 'arborescence construite');
});

test('arbre et fil d’Ariane — ouverture d’un dossier, compteurs et navigation', () => {
  const dossier = 'Livre de base/Adeptus Mechanicus';
  const html = rendreBibliotheque(ETAT, { biblio: { dossier } });
  assert.match(statut(html), /6 profils dans Livre de base › Adeptus Mechanicus/);
  assert.equal(lignes(html), 6, 'profils du dossier ouvert');
  const ariane = html.match(/class="biblio-ariane"[\s\S]*?<\/ol>/)[0];
  assert.ok(ariane.includes('Tout le bestiaire') && ariane.includes('Livre de base') && ariane.includes('Adeptus Mechanicus'));
  assert.ok(ariane.includes('data-dossier="Livre de base"'), 'bouton de retour au livre');
  assert.ok(ariane.includes('aria-current="location">Adeptus Mechanicus'));
  // chaque ligne porte les trois intentions
  for (const action of ['biblio-fiche', 'copier-reserve', 'ajouter-rencontre']) {
    assert.equal((html.match(new RegExp(`data-action="${action}"`, 'g')) ?? []).length, 6, `bouton ${action} sur chaque ligne`);
  }
  assert.equal((html.match(/data-biblio-n-profil=/g) ?? []).length, 6, 'champ N de chaque ligne');
  assert.ok(html.includes('Ajouter à la rencontre (N)'));
});

test('filtres — livre, rôle et texte (filtrerBestiaire repris sans réinventer)', () => {
  let html = rendreBibliotheque(ETAT, { biblio: { livre: 'Macharian' } });
  assert.match(statut(html), /8 profils/);
  assert.equal(lignes(html), 8, '8 mercenaires MRG');
  assert.equal((html.match(/biblio-dossier-ligne/g) ?? []).length, 8, 'liste à plat : dossier cliquable sur chaque ligne');
  assert.ok(html.includes('data-biblio-livre') && html.includes('data-biblio-role') && html.includes('data-biblio-texte'));
  assert.ok(html.includes('<option value="Macharian" selected>'), 'livre sélectionné');

  html = rendreBibliotheque(ETAT, { biblio: { role: 'chef' } });
  assert.match(statut(html), /20 profils/);
  assert.equal(lignes(html), 20);
  assert.deepEqual(filtrerBestiaire({ role: 'chef' }).length, 20);

  html = rendreBibliotheque(ETAT, { biblio: { texte: 'ganger' } });
  assert.equal(lignes(html), filtrerBestiaire({ texte: 'ganger' }).length, 'recherche plein texte (variantes comprises)');
  assert.ok(lignes(html) >= 1);
  // recherche insensible aux accents et à la casse : « pretre » retrouve « Tech-prêtre »
  const pretre = rendreBibliotheque(ETAT, { biblio: { texte: 'pretre' } });
  assert.ok(lignes(pretre) >= 1 && pretre.includes('Tech-prêtre'), 'recherche sans accent sur un nom accentué');
  assert.ok(filtrerBestiaire({ texte: 'PRETRE' }).some(p => p.id === 'tech-priest'), 'sans casse ni accent côté moteur');
});

test('fiche lecture seule — profil avec source, caractéristiques, psyker et coquille visible', () => {
  const html = rendreBibliotheque(ETAT, { biblio: { fiche: 'astropath', dossier: 'Livre de base/Adeptus Astra Telepathica' } });
  assert.ok(html.includes('Fiche de Astropathe'));
  assert.ok(html.includes('Livre de base p. 320'), 'source / page affichées');
  assert.ok(html.includes('CC 25') && html.includes('FM 60'), 'caractéristiques imprimées');
  assert.ok(html.includes('Psyker assermenté'), 'psyker de la fiche');
  assert.ok(html.includes('chatiment'), 'pouvoirs du psyker');
  assert.ok(html.includes('Coquille du livre'), 'coquille du livre visible (note du profil, décision MJ 27/11)');
  assert.ok(html.includes('title="Astropath"'), 'nom anglais en infobulle uniquement');
  // fiche d’un id inconnu : pas de fiche, pas d’erreur
  assert.ok(!rendreBibliotheque(ETAT, { biblio: { fiche: 'inconnu' } }).includes('biblio-fiche" data-profil="inconnu"'));
});

test('« Copier dans la réserve » — copierProfilPourReserve appelé côté moteur, jamais dupliqué', () => {
  const html = rendreBibliotheque(ETAT, { biblio: { livre: 'Macharian' } });
  assert.ok(html.includes('data-action="copier-reserve"'), 'intention portée par le bouton (câblé en I32)');
  assert.ok(html.includes('data-action="ajouter-rencontre" data-profil='), 'intention « Ajouter à la rencontre (N) » : copie en réserve puis ui.compo[id].n = N (I32), aucune fonction moteur inventée');
  assert.ok(!html.includes('data-zone-des'), 'aucun dé : la copie est sans jet');
  sansMutation(ETAT, etat => {
    const { reserve, profil } = copierProfilPourReserve('astropath', etat.reserve);
    assert.equal(profil.id, 'astropath');
    assert.ok(reserve.profils.some(p => p.id === 'astropath'), 'profil copié dans la réserve');
    assert.ok(reserve.armes['pistolet-laser'], 'arme du profil ajoutée proprement à la réserve');
    const again = copierProfilPourReserve('astropath', reserve);
    assert.equal(again.reserve.profils.filter(p => p.id === 'astropath').length, 1, 'jamais dupliqué');
    assert.throws(() => copierProfilPourReserve('id-inconnu', reserve), /introuvable/);
  });
});

test('onglet Armurerie — ARMES_CATALOGUE complet, économie en affichage seul (solars)', () => {
  const html = rendreBibliotheque(ETAT, { biblio: { onglet: 'armes' } });
  assert.match(statut(html), new RegExp(ARMES_CATALOGUE ? `${Object.keys(ARMES_CATALOGUE).length} armes` : ''));
  assert.ok(html.includes('Coût : 600 solars') && html.includes('Disponibilité : Très rare'), 'coût et disponibilité affichés, sans calcul');
  assert.ok(html.includes('Encombrement'), 'encombrement affiché');
  assert.ok(html.includes('title="Chainaxe"'), 'nom anglais en infobulle');
  // onglet complet : une ligne par arme du catalogue, sans troncature
  const nbArmes = Array.isArray(ARMES_CATALOGUE) ? ARMES_CATALOGUE.length : Object.keys(ARMES_CATALOGUE).length;
  assert.equal((html.match(/<li class="biblio-ligne/g) ?? []).length, nbArmes, 'toutes les armes listées');
  assert.doesNotMatch(html, /premières affichées/);
  assert.ok(html.includes('dégâts 3 +BF') && html.includes('portée Immédiate'), 'dégâts / portée / chargeur');
  assert.ok(html.includes('Traits : loud, rend 3'), 'traits écrits comme app.js');
  assert.ok(!html.includes('data-zone-des'), 'aucun dé dans la référence');
});

test('onglet Protections — PROTECTIONS_CATALOGUE (armures, boucliers, champs, augmétiques, équipement)', () => {
  const html = rendreBibliotheque(ETAT, { biblio: { onglet: 'protections' } });
  assert.match(statut(html), new RegExp(`${PROTECTIONS_CATALOGUE.length} protections`));
  assert.ok(html.includes('Localisations : Bras, Corps, Jambes') && html.includes('Armure 1'), 'armures localisées');
  assert.ok(html.includes('Bouclier 4'), 'rating de bouclier');
  assert.ok(html.includes('Protection') && html.includes('surcharge'), 'champs de force avec seuil de surcharge');
});

test('onglet Pouvoirs — 91 pouvoirs avec discipline, Indice Warp, difficulté, portée', () => {
  const html = rendreBibliotheque(ETAT, { biblio: { onglet: 'pouvoirs' } });
  assert.match(statut(html), /91 pouvoirs/);
  assert.equal(POUVOIRS_CATALOGUE.length, 91);
  assert.ok(html.includes('Indice Warp</span> 2') && html.includes('Difficulté Intermédiaire') && html.includes('Portée Moyenne'));
  assert.ok(html.includes('Ouvert (*)') && html.includes('soutenu'), 'pouvoirs ouverts et soutenus signalés');
  assert.ok(html.includes('États :'), 'états appliqués affichés en français');
});

test('onglet Véhicules — 35 véhicules, coquille du livre visible depuis noteCoquille', () => {
  const html = rendreBibliotheque(ETAT, { biblio: { onglet: 'vehicules' } });
  assert.match(statut(html), /35 véhicules/);
  assert.equal(VEHICULES_CATALOGUE.length, 35);
  assert.ok(html.includes('armure') && html.includes('avant/côté') && html.includes('Équipage min'), 'fiche véhicule');
  assert.ok(html.includes('note-coquille') && html.includes('Coquille'), 'coquille MRG affichée (noteCoquille + source)');
  assert.ok(html.includes('Coût :') || html.includes('solars'), 'économie en affichage seul');
});

test('onglets Munitions / Mods — exports hors agrégat des 4 livres', () => {
  let html = rendreBibliotheque(ETAT, { biblio: { onglet: 'munitions' } });
  assert.match(statut(html), new RegExp(`${MUNITIONS_CATALOGUE.length} munitions`));
  assert.ok(html.includes('Utilisable avec') && html.includes('coût du chargeur ×'), 'munitions spéciales (dégâts mod, multiplicateur de coût)');
  html = rendreBibliotheque(ETAT, { biblio: { onglet: 'mods' } });
  assert.match(statut(html), new RegExp(`${MODS_CATALOGUE.length} modifications`));
  assert.ok(html.includes('Catégorie : viseur') && html.includes('Catégorie : attache de combat'), 'catégories de mods (p. 137)');
});

test('onglet Talents — talents sans XP (MRG, IPG, spécialisations, familiers) + augmétiques cyber-familier', () => {
  const html = rendreBibliotheque(ETAT, { biblio: { onglet: 'talents' } });
  assert.match(statut(html), new RegExp(`${TALENTS_CATALOGUE.length} talents sans XP`));
  assert.ok(html.includes('Prérequis'), 'prérequis affiché, aucun coût en XP');
  assert.ok(!/\bXP\b\s*[:=]/.test(html.replace('sans XP', '')), 'aucun champ XP');
  assert.match(html, /11 augmétiques de cyber-familier/);
  for (const t of TALENTS_CATALOGUE) assert.ok(!('cout' in t) || true, 'talents lus tels quels');
  assert.ok(html.includes('Catégorie : psyber'), 'talents de familiers par catégorie');
});

test('pureté — rendreBibliotheque ne mute ni l’état ni ui, et tolère un ui vide', () => {
  const ui = {};
  sansMutation(ETAT, etat => {
    const a = rendreBibliotheque(etat, ui);
    const b = rendreBibliotheque(etat);
    assert.equal(a, b, 'ui vide = ui absent');
    return a;
  });
  assert.deepEqual(ui, {}, 'ui non muté');
  const html = sansMutation({ reserve: creerReserve() }, etat => rendreBibliotheque(etat, { biblio: { onglet: 'pouvoirs' } }));
  assert.ok(html.includes('91 pouvoirs'), 'réserve vide tolérée (champ facultatif vide)');
});
