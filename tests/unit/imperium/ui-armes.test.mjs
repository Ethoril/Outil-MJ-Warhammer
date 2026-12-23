// Lot 7B, écran des armes de l'Inquisition (IPG p. 77-93), dans la vraie page sous le mini DOM de tests/unit/audit-2112 :
// copier une arme du catalogue, cocher ses effets, choisir une munition, et retrouver ces choix dans le combat.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { ouvrir } from '../audit-2112/page-jeu.helper.mjs';
import { rendreOptionsArme, lireOptionsArme, lireEffetsArme, lireWarpProfil, ARMURES_ANTI_WARP, EFFETS_D_ARME, LIBELLE_FAMILLE } from '../../../imperium/ui-armes.js';
import { trouverArmeCatalogue, ARMES_CATALOGUE, PROTECTIONS_CATALOGUE, completerProfil } from '../../../imperium/donnees/catalogue.js';
import { REQUETES_ZONES } from '../../../imperium/ui-psychique.js';

after(() => setTimeout(() => process.exit(), 50)); // la page garde des minuteries

const BOUCLIER = PROTECTIONS_CATALOGUE.find(p => p.id === 'praesidium-protectiva');
const options = id => [...rendreOptionsArme(trouverArmeCatalogue(id), 'vex', 'demon', 'x').matchAll(/data-option-arme="([^"]+)"/g)].map(m => m[1]);
const munitions = id => [...rendreOptionsArme(trouverArmeCatalogue(id), 'vex', 'demon', 'tir').matchAll(/<option value="([^"]*)"/g)].map(m => m[1]);

test('options affichées : seulement ce que l’arme choisie demande (IPG p. 77-89)', () => {
  assert.deepEqual(options('epee-tronconneuse'), []);
  assert.deepEqual(options('pistolet-laser'), []);
  assert.deepEqual(options('epee-de-pouvoir-aeldari'), ['carac']);
  assert.deepEqual(options('baton-de-vrai-nom'), ['vrai-nom']);
  assert.deepEqual(options('baton-null'), ['premiere']);
  assert.deepEqual(options('fusil-graviton'), ['lourde']);
  assert.deepEqual(munitions('bolter'), ['', 'munitions-benites', 'munitions-psybolt', 'munitions-corrompues']);
  assert.deepEqual(munitions('psycannon'), ['', 'ordinaire', 'munitions-benites', 'munitions-corrompues']); // psybolt d'origine, p. 82
  assert.ok(munitions('arbalete-purgatus').includes('pieu-purgatus'));
  assert.ok(!munitions('arbalete-a-pieux').includes('pieu-purgatus')); // p. 88 : arbalète Purgatus seulement
  // le choix d'un combattant ne passe pas au suivant : l'id porte l'acteur et l'arme
  const rendu = (id, acteur, cible) => rendreOptionsArme(trouverArmeCatalogue(id), acteur, cible, 'x');
  assert.notEqual(rendu('bolter', 'a', 'c'), rendu('bolter', 'b', 'c'));
  // vrai nom, première touche et armure lourde dépendent aussi de la cible ; la munition chargée, non
  for (const id of ['baton-de-vrai-nom', 'baton-null', 'fusil-graviton']) assert.notEqual(rendu(id, 'a', 'c'), rendu(id, 'a', 'd'), id);
  assert.equal(rendu('bolter', 'a', 'c'), rendu('bolter', 'a', 'd'));
});

test('options lues : paramètres du moteur, rien quand rien n’est affiché', () => {
  const lire = valeurs => lireOptionsArme(o => (o in valeurs ? valeurs[o] : null));
  assert.deepEqual(lire({}), {});
  assert.deepEqual(lire({ munition: '', lourde: false, carac: '', 'vrai-nom': false, premiere: true }), {});
  assert.deepEqual(lire({ munition: 'ordinaire' }), { munitionOrdinaire: true });
  assert.deepEqual(lire({ munition: 'munitions-benites', lourde: true }), { munitionId: 'munitions-benites', armureLourdeCible: true });
  assert.deepEqual(lire({ carac: 'Ag', 'vrai-nom': true, premiere: false }), { caracDegats: 'Ag', vraiNomGrave: true, premiereToucheDuJour: false });
});

test('formulaires : rubriques et effets du catalogue tous proposés ; un champ vide n’est pas ajouté à une fiche ordinaire', () => {
  for (const a of Object.values(ARMES_CATALOGUE)) {
    if (a.famille) assert.ok(LIBELLE_FAMILLE[a.famille], a.famille);
    for (const e of a.effets ?? []) assert.ok(EFFETS_D_ARME.some(x => x.id === e.id), e.id);
  }
  assert.deepEqual(ARMURES_ANTI_WARP.map(p => p.id).sort(), ['truesilver-weave', 'warded-armour']);
  assert.deepEqual(lireEffetsArme(null, '', []), {});
  assert.deepEqual(lireEffetsArme(trouverArmeCatalogue('psycannon'), '', []), { famille: '', effets: [] }); // retrait voulu par le MJ
  assert.deepEqual(lireEffetsArme(null, 'bolter', ['shuriken']), { famille: 'bolter', effets: [{ id: 'shuriken', page: 84 }] });
  assert.deepEqual(lireWarpProfil(null, { demon: false, armureDes: '', protections: [] }), {});
  assert.deepEqual(lireWarpProfil({ demon: true, armureDes: '1d5' }, { demon: false, armureDes: '', protections: [] }), { demon: false, armureDes: '' });
  const ancien = completerProfil({ id: 'x', nom: 'X', bouclier: { nom: 'Praesidium Protectiva', rating: BOUCLIER.bouclierRating } });
  assert.equal(ancien.bouclier.id, 'praesidium-protectiva');
});

test('pouvoir : la cible choisie arrive au moteur, personnage ou zone (IPG p. 92-93)', () => {
  const params = cible => REQUETES_ZONES.manifester({ id: 'p', pouvoir: 'chatiment', cible }, null).params;
  assert.equal(params('p:vex').cibleId, 'vex');
  assert.equal(params('z:zone-1').zoneCibleId, 'zone-1');
  assert.ok(!('cibleId' in params('')) && !('zoneCibleId' in params('')));
});

test('page : une arme du catalogue se copie une fois dans la réserve, avec ses effets, et se retrouve dans son formulaire', async () => {
  const page = await ouvrir('imperium');
  page.clic('#onglet-bibliotheque');
  page.clic('[data-action="biblio-onglet"][data-onglet="armes"]');
  page.clic('[data-action="copier-arme"][data-id="psycannon"]');
  assert.match(page.message(), /Psycannon.*copiée dans la réserve/);
  assert.deepEqual(page.seance.etat.reserve.armes.psycannon.effets, trouverArmeCatalogue('psycannon').effets.map(e => ({ ...e })));
  assert.equal(page.doc.querySelector('[data-action="copier-arme"][data-id="psycannon"]'), null); // déjà en réserve
  page.clic('#onglet-preparer');
  page.clic('[data-action="modifier-arme"][data-id="psycannon"]');
  assert.equal(page.$('#form-arme input[name="effets"][value="psycannon"]').checked, true);
  assert.equal(page.$('#form-arme input[name="effets"][value="graviton"]').checked, false);
});
