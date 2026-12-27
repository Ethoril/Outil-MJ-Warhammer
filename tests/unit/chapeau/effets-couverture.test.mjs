// Couverture des effets, jeu par jeu (docs/CADRAGE-EFFETS-COMMUNS-2026-12-26.md, lot 1) : toute arme, attaque, action, Trait ou pouvoir
// a sa ligne dans la table de son jeu : un effet de la liste commune, une attente ou une raison. Un oubli fait échouer ce fichier.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { defautsDeCouverture } from '../../../js/core/rattachement-effets.js';
import { listesDe } from '../../../js/data/effets-communs.js';
import { getReferenceCatalogue } from '../../../js/core/reference-catalog.js';
import { weaponSkillGroupInfo } from '../../../js/core/equipment.js';
import { getAllSpellContracts } from '../../../js/core/v5-spell-contracts.js';
import { spellFormOf, spellDomainOf } from '../../../js/core/map-link-effects.js';
import { CREATURE_TRAIT_CATALOGUE } from '../../../js/data/creature-trait-catalogue.js';
import { ARMES_WARHAMMER, TRAITS_WARHAMMER, SORTS_SANS_FORME_WARHAMMER, COMMANDES_WARHAMMER, effetDuTir } from '../../../js/data/effets-warhammer.js';
import { ARMES_DEPART, CREATURES_DEPART, SANS_BLOC_DEPART } from '../../../cthulhu/donnees-depart.js';
import { MARQUEURS } from '../../fixtures/liaison-carte-exemples.mjs';
import { ARMES_CTHULHU, ACTIONS_CTHULHU, POUVOIRS_CTHULHU, POUVOIRS_DES_CREATURES, GESTES_CTHULHU, MARQUES_CTHULHU } from '../../../cthulhu/effets-carte.js';
import { TABLE_PHENOMENES_PSYCHIQUES, TABLE_PERILS_WARP } from '../../../imperium/psychique.js';
import { ARMES_CATALOGUE, POUVOIRS_CATALOGUE, BESTIAIRE_CATALOGUE } from '../../../imperium/donnees/catalogue.js';
import { TIRS_IMPERIUM, FAMILLE_DES_TIRS_SANS_FAMILLE, MELEES_IMPERIUM, ARMES_IMPERIUM, POUVOIRS_IMPERIUM, PHENOMENES_IMPERIUM, PERILS_IMPERIUM, ACTIONS_IMPERIUM } from '../../../imperium/effets-carte.js';
import { ARMES_LDB } from '../../../ombre/donnees/armes-ldb.js';
import { BESTIAIRE } from '../../../ombre/donnees/bestiaire.js';
import { SORTS } from '../../../ombre/donnees/sorts.js';
import { DEMENCES } from '../../../ombre/regles.js';
import { ARMES_OMBRE, ATTAQUES_OMBRE, TRADITIONS_OMBRE, ACTIONS_OMBRE, DEMENCES_OMBRE, POUVOIRS_OMBRE, GESTES_OMBRE, MORT_PAR_TRAIT, pouvoirsImprimes } from '../../../ombre/effets-carte.js';

const RACINE = new URL('../../../', import.meta.url);
const lire = chemin => readFileSync(new URL(chemin, RACINE), 'utf8');
const couvert = (table, noms, quoi) => {
  assert.ok(noms.length, `${quoi} : aucune donnée lue`);
  assert.deepEqual(defautsDeCouverture(table, noms), [], quoi);
};
/** Actions d'un moteur de rencontre : ses fonctions exportées qui reçoivent l'état. */
const actionsDe = jeu => [...lire(`${jeu}/rencontre.js`).matchAll(/^export (?:async )?function (\w+)\(state\b/gm)].map(m => m[1])
  .filter(nom => !['participant', 'reporterSurReserve'].includes(nom));

test('Warhammer : chaque arme du catalogue a son groupe, et chaque groupe son effet ou sa raison', () => {
  const armes = getReferenceCatalogue().items.filter(item => item.kind === 'weapon');
  const groupes = armes.map(item => ({ item, groupe: weaponSkillGroupInfo(item.category, item) }));
  assert.deepEqual(groupes.filter(({ groupe }) => !groupe).map(({ item }) => item.name), [], 'arme sans groupe');
  const utilises = kind => [...new Set(groupes.filter(({ groupe }) => groupe.kind === kind).map(({ groupe }) => groupe.specialty))];
  // Une arme d'entraves peut aussi servir au contact : la ligne existe sans arme du catalogue.
  couvert(ARMES_WARHAMMER.melee, [...utilises('melee'), 'Entraves'], 'mêlée');
  couvert(ARMES_WARHAMMER.ranged, utilises('ranged'), 'distance');
});

test('Warhammer : l’effet de chaque arme à distance du catalogue, affiné par ses Atouts et son nom', () => {
  const effets = {};
  for (const item of getReferenceCatalogue().items.filter(row => row.kind === 'weapon')) {
    const groupe = weaponSkillGroupInfo(item.category, item);
    if (groupe?.kind === 'ranged') (effets[effetDuTir(groupe.specialty, (item.keywords || []).map(row => row?.id ?? row), item.name)] ??= []).push(item.name.replace(/ \(2M\)$/, ''));
  }
  assert.ok(!('null' in effets), `sans effet : ${effets.null}`);
  // Les effets courants (flèches, poudre, lancer) se jugent par défaut : seules les armes particulières sont nommées.
  const { arrow, powder, thrown, ...particulieres } = effets;
  assert.ok(arrow.includes('Arc long') && powder.includes('Pistolet') && thrown.includes('Javelot'));
  assert.deepEqual(powder.filter(nom => /canon (naval|nain)|mortier n|bombarde|tromblon|répétition/i.test(nom)), []);
  const tries = Object.fromEntries(Object.entries(particulieres).map(([effet, noms]) => [effet, noms.sort()]));
  assert.deepEqual(tries, {
    repeater: ['Arbalète de poing à Répétition Druchii', 'Arbalète à Répétition Druchii'],
    ballista: ['Baliste Faucheuse (Reaper Bolt Thrower) Druchii', 'Baliste navale', 'Faucheuse des cieux (Sky Reaper) Druchii'],
    scatter: ['Canon Pivotant (avec balles) Nain', 'Mitrailleuse (Clattergun) Nain', 'Pistolet Griffonsfoot', 'Tromblon', 'Tromblon à mèche'],
    cannon: ['Bombarde (petit canon) Nain', 'Canon Fracasseur (Breaker) Nain', 'Canon Nain', 'Canon Tempête (Tempest) Nain', 'Canon Tonnerre (Thunder) Nain', 'Canon naval (moyen)', 'Canon naval (petit)', 'Mortier Nain', 'Mortier naval'],
    net: ['Bolas', 'Filet', 'Lasso'],
    bomb: ['Bombe', 'Bombe Cinderblast', 'Bombe incendiaire', 'Globe de Vent Empoisonné Skaven'],
    sling: ['Fronde', 'Fustibale'],
    volley: ['Arquebuse Naine à Répétition', 'Arquebuse à répétition', 'Mitrailleuse Ratling Skaven', 'Mousquet double canon', 'Pistolet à répétition', 'Poivrière'],
    flamethrower: ['Lance-Feu à Malepierre Skaven'],
    blowpipe: ['Sarbacane Homme Lézard'],
    catapult: ['Catapulte (moyenne)', 'Catapulte (petite)'],
  });
});

test('Warhammer : chaque Trait de créature du catalogue', () => {
  couvert(TRAITS_WARHAMMER, CREATURE_TRAIT_CATALOGUE.map(trait => trait.name), 'Traits');
});

test('Warhammer : chaque sort a son domaine, et sa forme ou la raison de son absence', () => {
  const sorts = getAllSpellContracts();
  const { domain, form } = listesDe('fx.spell');
  assert.deepEqual(sorts.filter(sort => !domain.includes(spellDomainOf(sort))).map(sort => sort.name), [], 'domaine');
  const formes = sorts.map(sort => [sort, spellFormOf(sort)]);
  assert.deepEqual(formes.filter(([, forme]) => forme && !form.includes(forme)).map(([sort]) => sort.name), [], 'forme');
  couvert(SORTS_SANS_FORME_WARHAMMER, formes.filter(([, forme]) => !forme).map(([sort]) => String(sort.effects?.type)), 'sorts sans forme');
});

test('Warhammer : chaque commande nommée du Store', () => {
  const sources = readdirSync(new URL('js/', RACINE), { recursive: true }).map(String).filter(nom => nom.endsWith('.js')).map(nom => lire(`js/${nom.replaceAll('\\', '/')}`)).join('\n');
  const noms = [...sources.matchAll(/executeCommand\([^,]*?'([a-z0-9-]+)'(?:\s*:\s*'([a-z0-9-]+)')?/g)].flatMap(m => [m[1], m[2]]).filter(Boolean);
  couvert(COMMANDES_WARHAMMER, noms, 'commandes');
});

test('Cthulhu : chaque arme et chaque action', () => {
  couvert(ARMES_CTHULHU, Object.keys(ARMES_DEPART), 'armes');
  couvert(ACTIONS_CTHULHU, actionsDe('cthulhu'), 'actions');
  // Chaque pouvoir vient d'une créature du livre ; le fantôme n'a pas de bloc, donc pas de profil de départ.
  assert.deepEqual(Object.keys(POUVOIRS_DES_CREATURES).filter(id => !CREATURES_DEPART.some(creature => creature.id === id)), [], 'créature inconnue');
  assert.ok(SANS_BLOC_DEPART.some(creature => creature.id === 'fantome'));
  couvert(POUVOIRS_CTHULHU, [...Object.values(POUVOIRS_DES_CREATURES).flat(), 'Assaut mental'], 'pouvoirs');
  couvert(GESTES_CTHULHU, Object.keys(GESTES_CTHULHU), 'gestes');
  assert.deepEqual(Object.keys(MARQUES_CTHULHU).filter(marque => !MARQUEURS.includes(marque)), [], 'marque hors du contrat');
  assert.deepEqual([ARMES_CTHULHU, ACTIONS_CTHULHU].flatMap(table => Object.entries(table).filter(([, ligne]) => 'lot' in ligne)), [], 'effet encore en attente');
});

test('Imperium : chaque arme, chaque pouvoir et chaque action', () => {
  const armes = Object.values(ARMES_CATALOGUE), tirs = armes.filter(arme => arme.type === 'tir');
  const sansFamille = tirs.filter(arme => !arme.famille).map(arme => arme.id);
  assert.deepEqual(sansFamille.filter(id => !Object.hasOwn(FAMILLE_DES_TIRS_SANS_FAMILLE, id)), [], 'arme de tir sans famille');
  assert.deepEqual(Object.keys(FAMILLE_DES_TIRS_SANS_FAMILLE).filter(id => !sansFamille.includes(id)), [], 'famille donnée à une arme absente ou déjà rangée');
  couvert(TIRS_IMPERIUM, tirs.map(arme => arme.famille || FAMILLE_DES_TIRS_SANS_FAMILLE[arme.id]), 'tirs');
  couvert(MELEES_IMPERIUM, armes.filter(arme => arme.type !== 'tir').map(arme => arme.specialisation), 'mêlées');
  couvert(ARMES_IMPERIUM, armes.map(arme => arme.id).filter(id => Object.hasOwn(ARMES_IMPERIUM, id)), 'armes rattachées une par une');
  couvert(PHENOMENES_IMPERIUM, TABLE_PHENOMENES_PSYCHIQUES.map(ligne => ligne.id), 'phénomènes');
  couvert(PERILS_IMPERIUM, TABLE_PERILS_WARP.map(ligne => ligne.id), 'périls');
  assert.deepEqual([TIRS_IMPERIUM, MELEES_IMPERIUM, ARMES_IMPERIUM, POUVOIRS_IMPERIUM, ACTIONS_IMPERIUM].flatMap(table => Object.entries(table).filter(([, ligne]) => 'lot' in ligne)), [], 'effet encore en attente');
  assert.deepEqual(BESTIAIRE_CATALOGUE.flatMap(profil => (profil.armes ?? []).filter(id => !Object.hasOwn(ARMES_CATALOGUE, id)).map(id => `${profil.nom} : ${id}`)), [], 'arme de créature hors du catalogue');
  couvert(POUVOIRS_IMPERIUM, POUVOIRS_CATALOGUE.map(pouvoir => pouvoir.discipline), 'pouvoirs');
  couvert(ACTIONS_IMPERIUM, actionsDe('imperium'), 'actions');
});

test('L’Ombre : chaque arme, attaque de créature, sort et action', () => {
  couvert(ARMES_OMBRE, ARMES_LDB.map(arme => arme.id), 'armes');
  couvert(ATTAQUES_OMBRE, BESTIAIRE.flatMap(creature => (creature.attaques ?? []).map(attaque => attaque.nom)), 'attaques');
  couvert(TRADITIONS_OMBRE, SORTS.map(sort => sort.tradition ?? 'sans-tradition'), 'sorts');
  couvert(ACTIONS_OMBRE, actionsDe('ombre'), 'actions');
  couvert(DEMENCES_OMBRE, DEMENCES.map(demence => demence.id), 'démences');
  // Un pouvoir n'a un bouton que si un dessin a été gardé : la table dit lesquels, et chacun existe sous ce nom dans le bestiaire.
  const imprimes = new Set(BESTIAIRE.flatMap(pouvoirsImprimes));
  couvert(POUVOIRS_OMBRE, [...imprimes].filter(nom => Object.hasOwn(POUVOIRS_OMBRE, nom)), 'pouvoirs');
  assert.deepEqual(Object.keys(MORT_PAR_TRAIT).filter(nom => !imprimes.has(nom)), [], 'trait de mort absent du bestiaire');
  couvert(GESTES_OMBRE, Object.keys(GESTES_OMBRE), 'gestes');
  assert.deepEqual([ARMES_OMBRE, ATTAQUES_OMBRE, TRADITIONS_OMBRE, ACTIONS_OMBRE].flatMap(table => Object.entries(table).filter(([, ligne]) => 'lot' in ligne)), [], 'effet encore en attente');
  const domaines = Object.values(TRADITIONS_OMBRE).map(ligne => ligne.effet).filter(Boolean);
  assert.equal(new Set(domaines).size, domaines.length, 'deux traditions sous le même dessin');
});
