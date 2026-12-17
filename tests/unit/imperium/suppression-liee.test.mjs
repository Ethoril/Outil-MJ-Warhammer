import { test } from 'node:test';
import assert from 'node:assert/strict';
import { IDBFactory } from 'fake-indexeddb';
import { creerSeance, etatDeDepart, supprimerProfilDeSeance, terminerRencontre } from '../../../imperium/seance.js';
import { ajouterProfil, trouverProfil } from '../../../imperium/profils.js';
import { composerRencontre } from '../../../imperium/rencontre.js';
import * as C from '../../../imperium/campagne.js';

const lia = { nom: 'Lia', kind: 'PJ', destinMax: 2,
  carac: { CC: 40, CT: 40, F: 35, E: 45, Ag: 40, Int: 40, Per: 40, FM: 30, Soc: 40 } };
const homonyme = { ...lia, nom: 'Lîa', destinMax: 7 };
const influence = c => C.ajusterInfluencePersonnelle(c, 'lia', 'mechanicus', 1, 'Enquête');
const contact = c => C.ajouterContact(c, { persoId: 'lia', nom: 'Ami', factionId: 'mechanicus' });
const mercenaire = c => C.ajouterHireling(c, { persoId: 'lia', nom: 'Guide', type: 'pilot' });

function preparer() {
  const etat = etatDeDepart();
  return { ...etat, reserve: ajouterProfil(etat.reserve, lia) };
}

test('Suppression refusée dès la composition, puis autorisée après report si le PJ est libre', () => {
  const etat = preparer();
  etat.rencontre = composerRencontre(etat.reserve, ['lia']);
  assert.throws(() => supprimerProfilDeSeance(etat, 'lia'), /rencontre.*suivi/i);
  const fin = terminerRencontre(etat);
  assert.equal(trouverProfil(fin.reserve, 'lia').suivi.destin, 2);
  assert.equal(trouverProfil(supprimerProfilDeSeance(fin, 'lia').reserve, 'lia'), null);
});

test('Lia conserve son suivi et ses liens après refus, reprise, ajout d’une homonyme et clôture', async t => {
  const indexedDB = new IDBFactory();
  const ouvrir = () => {
    const s = creerSeance({ indexedDB, stockage: null });
    t.after(async () => { await s.attendre(); s.fermer(); });
    return s;
  };
  const s = ouvrir();
  await s.demarrer();
  const etat = preparer();
  etat.rencontre = composerRencontre(etat.reserve, ['lia']);
  etat.campagne = mercenaire(contact(influence(etat.campagne)));
  s.agir('preparation', () => etat);
  const avant = structuredClone(s.etat);
  const historique = s.historique;
  const refus = s.agir('profil-supprime', e => supprimerProfilDeSeance(e, 'lia'));
  assert.equal(refus.change, false);
  assert.ok(refus.erreur instanceof RangeError);
  assert.deepEqual(s.etat, avant);
  assert.equal(s.historique, historique);
  await s.attendre();

  const reprise = ouvrir();
  assert.equal(await reprise.demarrer(), 'reprise');
  assert.deepEqual(reprise.etat, avant);
  reprise.agir('profil-cree', e => ({ ...e, reserve: ajouterProfil(e.reserve, homonyme) }));
  assert.equal(reprise.agir('fin-rencontre', terminerRencontre).change, true);
  const { reserve, campagne } = reprise.exporter().contenu;
  assert.equal(trouverProfil(reserve, 'lia').nom, 'Lia');
  assert.equal(trouverProfil(reserve, 'lia').suivi.destin, 2);
  assert.equal(trouverProfil(reserve, 'lia-2').suivi, null);
  assert.equal(trouverProfil(reserve, 'lia-2').destinMax, 7);
  assert.deepEqual(campagne, avant.campagne);
  assert.throws(() => supprimerProfilDeSeance(reprise.etat, 'lia'), /campagne/i);
  assert.equal(reprise.agir('profil-supprime', e => supprimerProfilDeSeance(e, 'lia-2')).change, true);
  assert.equal(trouverProfil(reprise.etat.reserve, 'lia-2'), null);
  assert.equal(reprise.annuler(), true);
  assert.deepEqual(reprise.etat.reserve, reserve);
});

for (const [motif, lien] of [
  ['Influence', { influencePersonnelle: influence(C.creerCampagne()).influencePersonnelle }],
  ['contact', { contacts: contact(C.creerCampagne()).contacts }],
  ['mercenaire', { hirelings: mercenaire(C.creerCampagne()).hirelings }],
  ['journal', { journal: [{ type: 'erosion', persoId: 'lia' }] }],
  ['journal', { journal: [{ type: 'activite', participant: 'lia' }] }],
  ['journal', { journal: contact(C.creerCampagne()).journal }],
  ['journal', { journal: mercenaire(C.creerCampagne()).journal }]
]) {
  const champ = lien.journal ? `journal de campagne (${lien.journal[0].type})` : motif;
  test(`Suppression refusée hors rencontre pour un lien isolé de campagne — ${champ}`, () => {
    const etat = preparer();
    etat.campagne = { ...etat.campagne, ...lien };
    assert.throws(() => supprimerProfilDeSeance(etat, 'lia'), new RegExp(motif, 'i'));
  });
}

test('Un PNJ en scène sans lien de campagne reste supprimable, même en séance ancienne', () => {
  const { reserve } = preparer();
  const rencontre = composerRencontre(reserve, ['lia', 'ganger', 'ganger']);
  const apres = supprimerProfilDeSeance({ reserve, rencontre }, 'ganger');
  assert.equal(trouverProfil(apres.reserve, 'ganger'), null);
  assert.equal(apres.rencontre, rencontre);
  assert.throws(() => supprimerProfilDeSeance(apres, 'ganger'), /introuvable/);
});
