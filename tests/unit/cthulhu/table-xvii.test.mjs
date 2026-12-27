// Cthulhu 7e, lot 2 : catalogue des armes de la Table XVII (Manuel du Gardien p. 405-408), généré par
// `tools/cthulhu-table-xvii.mjs`. Chaque ligne du relevé versionné (tests/fixtures/cthulhu-table-xvii.json) est soit une arme
// de départ, soit laissée de côté avec sa raison ; les valeurs des armes sont comparées champ par champ au relevé.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ARMES_TABLE_XVII, TABLE_XVII_DEJA_LA, TABLE_XVII_LAISSEES } from '../../../cthulhu/armes-table-xvii.js';
import { ARMES_DEPART, reserveDeDepart, completerDepuisDepart } from '../../../cthulhu/donnees-depart.js';
import { reconstruireReserve } from '../../../cthulhu/seance.js';
import { ajouterProfil, validerArme, normaliserArme, supprimerArme } from '../../../cthulhu/profils.js';
import { dessinDeLArme } from '../../../cthulhu/effets-carte.js';
import * as R from '../../../cthulhu/rencontre.js';
import { fournisseurStrict } from '../../../cthulhu/saisie-des.js';

const RELEVE = JSON.parse(readFileSync(new URL('../../fixtures/cthulhu-table-xvii.json', import.meta.url), 'utf8'));
const parNom = nom => Object.values(ARMES_TABLE_XVII).find(a => a.nom === nom);
// « 4 000 » (Minigun, p. 407) : un nombre écrit avec une espace des milliers.
const nombre = t => { const m = /\d+(?:[  ]\d{3})*/.exec(t); return m ? Number(m[0].replace(/[  ]/g, '')) : null; };
const degatsImprimes = a => `${a.des}${a.aImpact ? (a.impactMoitie ? '+Imp/2' : '+Imp') : ''}${a.rayon > 0 ? `/${a.rayon} m` : ''}${a.enflamme ? '+Feu' : ''}${a.etourdit ? (a.des ? '+Étourd.' : 'Étourd.') : ''}${a.empalante ? ' (E)' : ''}`;
// Portée imprimée : en mètres, ou le texte du livre (« FOR/3 m », « Sur place ») pour les engins que le livre ne chiffre pas.
const porteeImprimee = a => (a.portee > 0 ? (a.portee >= 1000 && a.portee % 1000 === 0 ? `${a.portee / 1000} km` : `${a.portee} m`) : a.porteeTexte);

test('chaque ligne du relevé est une arme de départ, une arme déjà présente ou une arme laissée de côté, une seule fois', () => {
  for (const ligne of RELEVE) {
    const ou = [parNom(ligne.nom), TABLE_XVII_DEJA_LA[ligne.nom], TABLE_XVII_LAISSEES.find(l => l.nom === ligne.nom)].filter(Boolean);
    assert.equal(ou.length, 1, ligne.nom);
  }
  assert.equal(Object.keys(ARMES_TABLE_XVII).length + Object.keys(TABLE_XVII_DEJA_LA).length + TABLE_XVII_LAISSEES.length, RELEVE.length);
  for (const l of TABLE_XVII_LAISSEES) assert.ok(l.raison.length > 10 && Number.isInteger(l.page), l.nom);
  assert.ok(RELEVE.some(l => l.nom === 'Bergmann MP18I/MP28II'), 'nom relu sur l’image de la p. 407');
});

test('valeurs des armes ajoutées = valeurs du relevé : compétence, dégâts, portée, capacité, panne, page', () => {
  for (const ligne of RELEVE) {
    const a = parNom(ligne.nom);
    if (!a) continue;
    assert.deepEqual(validerArme(normaliserArme(a)), [], a.id);
    assert.equal(a.competence, ligne.competence, a.nom);
    assert.equal(a.categorie, ligne.categorie, a.nom);
    assert.equal(a.page, ligne.page, a.nom);
    assert.match(a.notes, new RegExp(`Gardien p\\. ${ligne.page}`), a.nom);
    if (a.tranches) {
      assert.equal(a.tranches.map(t => t.des).join('/'), ligne.degats.replace(' Feu', '+Feu'), a.nom);
      assert.equal(`${a.tranches.map(t => t.portee).join('/')} m`, ligne.portee, a.nom);
    } else {
      assert.equal(degatsImprimes(a), ligne.degats.replace(' Feu', '+Feu'), a.nom);
      if (a.type === 'feu') assert.equal(porteeImprimee(a), ligne.portee === '—' ? 'Sur place' : ligne.portee, a.nom);
      else assert.ok(['Allonge', '3 m', '2 m'].includes(ligne.portee), a.nom);
    }
    if (a.type === 'feu') assert.equal(a.capacite, nombre(ligne.capacite) ?? 1, a.nom);
    assert.equal(a.panne, nombre(ligne.panne), a.nom);
    const fraction = /^1\/(\d)$/.exec(ligne.cadence);
    if (a.type === 'feu') assert.equal(a.rechargeRounds, fraction ? Number(fraction[1]) - 1 : null, a.nom);
  }
});

test('armes déjà présentes : leurs valeurs suivent le relevé, leur nom et leur identifiant ne changent pas', () => {
  for (const [nom, id] of Object.entries(TABLE_XVII_DEJA_LA)) {
    const ligne = RELEVE.find(l => l.nom === nom);
    const a = ARMES_DEPART[id];
    assert.equal(degatsImprimes(a), ligne.degats.replace(' Feu', '+Feu'), id);
    assert.equal(a.categorie, ligne.categorie, id);
    if (a.type === 'feu') assert.deepEqual([`${a.portee} m`, a.capacite, a.panne], [ligne.portee, nombre(ligne.capacite), nombre(ligne.panne)], id);
  }
  assert.equal(ARMES_DEPART['revolver-38'].nom, 'Revolver cal. 38');
});

test('cas particuliers du tableau : Imp/2, panne vide, cadences 1/2 à 1/4, levier, fusils de chasse, coup par coup', () => {
  assert.equal(parNom('Revolver cal. 41').panne, null, 'case de panne vide au livre (p. 406)');
  assert.equal(parNom('Revolver cal. 41').mecanisme, 'cartouche');
  assert.deepEqual([parNom('Fouet').impactMoitie, parNom('Fouet').type], [true, 'melee']);
  assert.deepEqual([parNom('Arc').impactMoitie, parNom('Arc').panne, parNom('Arc').type], [true, 97, 'feu']);
  assert.deepEqual([parNom('Arbalète').capacite, parNom('Arbalète').rechargeRounds, parNom('Arbalète').empalante], [1, 1, true]);
  assert.equal(parNom('Fusil Martini–Henry cal. 45').rechargeRounds, 2);
  assert.equal(parNom('Mousquet Springfield cal. 58').rechargeRounds, 3);
  assert.equal(parNom('Pistolet à poudre noire').rechargeRounds, 3);
  assert.equal(parNom('Carabine cal. 30 (à levier)').mecanisme, 'levier');
  assert.equal(parNom('Calibre 12 (2C)').mecanisme, null, '« 2C » = canon double (p. 404) : le livre ne dit pas « à bascule »');
  assert.deepEqual(parNom('Calibre 12 (2C)').tranches, [{ portee: 10, des: '4D6', extreme: 24 }, { portee: 20, des: '2D6' }, { portee: 50, des: '1D6' }]);
  assert.deepEqual(parNom('Calibre 10 (2C)').ballePleine, { des: '1D10+7', portee: 50 });
  assert.deepEqual(parNom('Calibre 20 (2C)').ballePleine, { des: '1D10+4', portee: 50 });
  assert.deepEqual(parNom('Calibre 12 (2C, canon scié)').tranches.map(t => t.portee), [5, 10]);
  assert.match(parNom('Calibre 12 (2C)').notes, /le livre ne chiffre pas/);
  // Lot 6 : la rafale et le tir automatique se jouent ; plus aucune arme n'est dite « coup par coup seulement ».
  for (const a of Object.values(ARMES_TABLE_XVII)) assert.doesNotMatch(a.notes, /Coup par coup seulement|n’en joue qu’un par round/, a.nom);
  assert.match(parNom('AK–47 ou AKM').notes, /Fusils.*Mitraillettes/);
  assert.match(parNom('Thompson').notes, /20, 30, 50/);
  assert.equal(parNom('Thompson').capacite, 20);
  assert.equal(parNom('Fusil auto. Browning M1918').competence, 'Mitrailleuses');
  assert.match(parNom('Automatique cal. 22 court').notes, /dé malus/);
  for (const nom of ['Garrot', 'Javeline']) {
    assert.ok(TABLE_XVII_LAISSEES.some(l => l.nom === nom), nom);
  }
  for (const nom of ['Poing américain', 'Shuriken', 'Spray lacrymogène', 'Torche enflammée', 'Tronçonneuse']) {
    assert.ok(parNom(nom), `${nom} recalé au catalogue`);
    assert.match(parNom(nom).notes, /Ligne décalée dans le livre \(p\. 405\), recalée par l’outil avec l’accord du MJ/);
  }
});

test('lot 6 : modes de tir d’après la cadence (p. 404-407, notes 8 et 9 p. 408) ; les six automatiques entrent au catalogue', () => {
  const modes = a => [a.tirsMax ?? null, a.tirsSansMalus ?? false, a.rafale ?? null, a.auto ?? false, a.autoSeul ?? false, a.competenceAuto ?? null];
  assert.deepEqual(modes(parNom('Automatique cal. 22 court')), [3, false, null, false, false, null], '1 (3)');
  assert.deepEqual(modes(parNom('Carabine SKS')), [2, false, null, false, false, null], '1 (2)');
  assert.deepEqual(modes(parNom('Thompson')), [null, false, null, true, false, null], '1 ou auto');
  assert.deepEqual(modes(parNom('Uzi SMG')), [2, false, null, true, false, null], '1 (2) ou auto');
  assert.deepEqual(modes(parNom('AK–47 ou AKM')), [2, false, 3, true, false, 'Mitraillettes'], 'fusil d’assaut : rafale de 3 pour tous (note 8)');
  assert.deepEqual(modes(parNom('M4')), [null, false, 3, false, false, 'Mitraillettes'], '1 ou raf. 3');
  assert.deepEqual(modes(parNom('Beretta M70/90')), [null, false, 3, true, false, 'Mitraillettes']);
  // Note 8 (p. 408) : toutes les armes qui y renvoient, et elles seules, ont la rafale à la compétence Mitraillettes.
  for (const ligne of RELEVE) {
    const arme = parNom(ligne.nom);
    if (!arme) continue;
    const note8 = (ligne.notes ?? []).includes(8);
    assert.deepEqual([arme.rafale ?? null, arme.competenceAuto ?? null], note8 ? [3, 'Mitraillettes'] : [null, null], ligne.nom);
  }
  assert.deepEqual(modes(parNom('Shuriken')), [2, true, null, false, false, null], 'cadence 2 (p. 405)');
  assert.deepEqual(modes(parNom('Calibre 12 (semi–auto.)')), [2, true, null, false, false, null], 'cadence 2 (p. 406)');
  for (const nom of ['Calibre 12 (2C)', 'Fusil à éléphant (2C)', 'Mortier de 81 mm', 'Canon de marine 5 pouces anti-recul (monté sur un navire)']) {
    assert.deepEqual(modes(parNom(nom)), [null, false, null, false, false, null], `${nom} : inchangé`);
  }
  for (const nom of ['Browning cal. 30 M1917A1 (bande)', 'Fusil Lewis Mark I', 'Gatling modèle 1882', 'Minigun', 'Mitrailleuse Vickers cal. 303', 'FN Minimi, 5,56 mm']) {
    const a = parNom(nom);
    assert.ok(a, `${nom} au catalogue`);
    assert.deepEqual([a.auto, a.autoSeul, a.competence], [true, true, 'Mitrailleuses'], nom);
    assert.ok(!TABLE_XVII_LAISSEES.some(l => l.nom === nom), nom);
  }
  assert.equal(parNom('Minigun').capacite, 4000, '« 4 000 » au livre');
  assert.equal(parNom('Minigun').carrureMinSansSupport, 2);
  assert.match(parNom('Minigun').notes, /carrure de 2.*note 9/);
  assert.equal(parNom('Browning cal. 30 M1917A1 (bande)').alimentation, 'bande');
  assert.match(parNom('Shuriken').notes, /sans dé malus/);
});

test('les armes du tableau sont dans la réserve de départ, rangées par catégorie, avec leur dessin sur la carte', () => {
  const r = reserveDeDepart();
  for (const id of Object.keys(ARMES_TABLE_XVII)) assert.ok(r.armes[id], id);
  assert.deepEqual(r.armesProposees.slice().sort(), Object.keys(ARMES_DEPART).sort());
  assert.equal(r.armes.poing.categorie, 'Mains nues');
  assert.equal(r.armes['griffes-goule'].categorie, 'Créatures');
  assert.deepEqual(dessinDeLArme(r.armes.arc), { weapon: 'arrow' });
  assert.deepEqual(dessinDeLArme(r.armes.fouet), { weapon: 'whip' });
  assert.deepEqual(dessinDeLArme(r.armes['calibre-12-2c']), { weapon: 'scatter' });
  assert.deepEqual(dessinDeLArme(r.armes['luger-modele-p08']), { weapon: 'slugs' });
});

test('réserve enregistrée avant le catalogue : les nouvelles armes arrivent, une arme supprimée par le MJ ne revient pas', () => {
  // Réserve du lot 1 : ni `armesProposees`, ni armes du tableau ; le MJ avait supprimé le revolver .32.
  const lot1 = Object.keys(ARMES_DEPART).filter(id => !Object.hasOwn(ARMES_TABLE_XVII, id));
  const brute = JSON.parse(JSON.stringify({ version: 1, profils: [], armes: Object.fromEntries(lot1.filter(id => id !== 'revolver-32').map(id => [id, ARMES_DEPART[id]])) }));
  const relue = reconstruireReserve(brute);
  assert.ok(relue.armes.thompson, 'arme du tableau ajoutée');
  assert.equal(relue.armes['revolver-32'], undefined, 'supprimée par le MJ : pas réimposée');
  assert.deepEqual(relue.armesProposees.slice().sort(), Object.keys(ARMES_DEPART).sort());
  // Plus tard, le MJ supprime le Thompson : il ne revient pas au chargement suivant.
  const sansThompson = JSON.parse(JSON.stringify(supprimerArme(relue, 'thompson')));
  assert.equal(reconstruireReserve(sansThompson).armes.thompson, undefined);
  // Une arme du MJ qui porte déjà l'identifiant d'une arme du tableau n'est pas remplacée.
  const sienne = { ...brute, armes: { ...brute.armes, arc: { id: 'arc', nom: 'Arc du MJ', competence: 'Arcs', des: '1D8', type: 'melee' } } };
  assert.equal(completerDepuisDepart(sienne).armes.arc.nom, 'Arc du MJ');
});

test('une arme du tableau se joue : Martini-Henry (cadence 1/3) se charge en deux rounds entiers', () => {
  let reserve = reserveDeDepart();
  reserve = ajouterProfil(reserve, { id: 'hale', nom: 'Margaret Hale', kind: 'PJ', chance: 70,
    carac: { FOR: 60, CON: 60, TAI: 55, DEX: 70, APP: 60, INT: 70, POU: 65, EDU: 65 }, competences: { Fusils: 60, Esquive: 40 }, armeTir: 'fusil-martini-henry-cal-45' });
  let s = R.commencerRound(R.composerRencontre(reserve, ['hale', 'ghast']));
  assert.equal(R.participant(s, 'hale').munitions, 1);
  s = R.resoudreEnAttente(R.tirer(s, { tireurId: 'hale', cibleId: 'ghast', distance: 30 }, fournisseurStrict({ d100: [90] })), fournisseurStrict());
  s = R.recharger(R.commencerRound(s), { id: 'hale' });
  assert.equal(R.participant(s, 'hale').munitions, 0);
  s = R.recharger(R.commencerRound(s), { id: 'hale' });
  assert.equal(R.participant(s, 'hale').munitions, 1);
  assert.match(s.journal.map(j => j.texte).join('\n'), /cadence 1\/3/);
});
