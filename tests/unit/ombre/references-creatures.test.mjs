// Lot 04. Les renvois indiqués viennent des fiches et des ouvrages contrôlés.
// Cette table de contrôle n'attribue aucun sort en jeu. Pas de résolution par suffixe.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { IDBFactory } from 'fake-indexeddb';
import { reserveDeDepart } from '../../../ombre/donnees-depart.js';
import { SORTS } from '../../../ombre/donnees/sorts.js';
import { idDepuisNom } from '../../../ombre/profils.js';
import { composerRencontre, lancerSortEnCombat } from '../../../ombre/rencontre.js';
import { choixSorts } from '../../../ombre/references-sorts.js';
import { RENVOIS } from '../../../ombre/donnees/renvois-sorts.js';
import { creerSeance } from '../../../ombre/seance.js';

const lignes = readFileSync(new URL('./fixtures/references-creatures.tsv', import.meta.url), 'utf8')
  .trimEnd().split(/\r?\n/).slice(1);
const controle = new Map(lignes.map(ligne => {
  const [profil, source, cle, utilisations, reference, ouvrage, rang] = ligne.split('\t');
  return [profil + '/' + cle, { source, utilisations: Number(utilisations), reference, ouvrage, rang: Number(rang) }];
}));

// Conditions de réexamen des sept occurrences conservées en résolution manuelle.
const manuels = {
  'enchantement-contraindre': 'Trois fiches sans effet. Établir le renvoi à Contrainte par erratum ou description.',
  'feerie-leurrer': 'Plusieurs sorts du rang attendu. Retrouver un renvoi ou un effet en Féérie. Leurre est en Illusion.',
  'telepathie-coquille-vie': 'AT2 p. 60 renvoie au Compagnon, Coquille vide est au LDB p. 143. Attendre une source concordante.'
};

test('69 lanceurs composés, 569 couples, une référence vérifiée ou un motif manuel par clé non exacte', () => {
  const catalogue = new Map(SORTS.map(s => [s.id, s]));
  assert.equal(catalogue.size, SORTS.length, 'identifiants de catalogue uniques');
  assert.equal(controle.size, lignes.length, 'un seul avis par couple');
  assert.equal(Object.values(RENVOIS).reduce((n, table) => n + Object.keys(table).length, 0), 145);
  const reserve = reserveDeDepart();
  const ids = reserve.profils.filter(p => p.magie?.sorts?.length).map(p => p.id);
  const { participants } = composerRencontre(reserve, ids);
  assert.equal(participants.length, 69);
  const aVoir = new Map(controle);
  const bilan = { exacts: 0, identifies: 0, manuels: 0 };
  for (const p of participants) {
    const compteurs = new Set();
    const choix = choixSorts(p);
    assert.equal(choix.length, p.magie.sorts.length, 'un choix par sort de ' + p.nom);
    for (const sort of p.magie.sorts) {
      const cle = sort.tradition + '-' + idDepuisNom(sort.nom);
      const couple = p.profilId + '/' + cle;
      assert.ok(!compteurs.has(cle), 'doublon ' + couple);
      compteurs.add(cle);
      const avisAttendu = controle.get(couple);
      const id = avisAttendu && avisAttendu.reference !== 'manuel' ? avisAttendu.reference : cle;
      assert.equal(p.reserveSorts[id], sort.utilisations, couple);
      const ligne = choix.find(c => c.id === id);
      assert.ok(ligne && ligne.nom !== cle, 'libellé absent ' + couple);
      assert.equal(ligne.solde, sort.utilisations, couple);
      if (avisAttendu?.reference === 'manuel') {
        assert.match(ligne.motif, /manuel/i, couple);
        assert.equal(ligne.sort, undefined, couple);
      } else {
        assert.equal(ligne.sort?.id, id, couple);
      }
      let cible = catalogue.get(cle);
      if (cible) {
        bilan.exacts++;
        assert.equal(idDepuisNom(cible.nom), idDepuisNom(sort.nom), couple);
      } else {
        const avis = aVoir.get(couple);
        assert.ok(avis, 'Référence non documentée ' + couple);
        aVoir.delete(couple);
        assert.equal(avis.source, p.source.livre + '-' + p.source.page, couple);
        assert.equal(avis.utilisations, sort.utilisations, couple);
        if (avis.reference === 'manuel') {
          assert.ok(Object.hasOwn(manuels, cle), 'Motif absent ' + couple);
          bilan.manuels++;
          continue;
        }
        cible = catalogue.get(avis.reference);
        assert.ok(cible, 'Entrée de catalogue absente ' + couple);
        assert.equal(cible.source.livre + '-' + cible.source.page, avis.ouvrage, couple);
        assert.equal(cible.rang, avis.rang, couple);
        bilan.identifies++;
      }
      assert.equal(cible.tradition ?? cible.voie, sort.tradition, couple);
    }
    assert.equal(Object.keys(p.reserveSorts).length, compteurs.size, 'décompte unique ' + p.nom);
  }
  assert.deepEqual([...aVoir.keys()], [], 'avis en trop ou devenus caducs');
  assert.deepEqual(bilan, { exacts: 417, identifies: 145, manuels: 7 });
});

test('la séance v1 conserve le zéro, les soldes en conflit et les effets pendant la reprise et l’annulation', async () => {
  const options = { indexedDB: new IDBFactory(), stockage: null };
  const s = creerSeance(options);
  await s.demarrer();
  const fichier = s.exporter();
  const rencontre = composerRencontre(s.etat.reserve, ['lutin', 'lutin']);
  const [premier, second] = rencontre.participants;
  delete premier.reserveSorts['sec-feerie-disparition']; // une seule clé, celle d’avant le raccordement
  premier.reserveSorts['feerie-disparition'] = 0;
  second.reserveSorts['feerie-disparition'] = 1;
  second.reserveSorts['sec-feerie-disparition'] = 2;
  premier.effets.push({ sortId: 'feerie-disparition', lanceurId: premier.id, finRound: 2 });
  fichier.contenu.rencontre = rencontre;
  const texte = JSON.stringify(fichier);
  await s.importer(texte);
  const attendu = JSON.parse(texte).contenu.rencontre;
  assert.deepEqual(s.etat.rencontre, attendu);
  s.agir('abandon', etat => ({ ...etat, rencontre: null }));
  await s.attendre();
  s.fermer();
  const reprise = creerSeance(options);
  assert.equal(await reprise.demarrer(), 'reprise');
  assert.ok(reprise.annuler());
  assert.deepEqual(reprise.exporter().contenu.rencontre, attendu);
  assert.ok(reprise.retablir());
  assert.equal(reprise.etat.rencontre, null);
  await reprise.attendre();
  reprise.fermer();
});

test('raccordement et dépense sur les 569 couples, même en relisant les anciens identifiants', () => {
  const reserve = reserveDeDepart();
  const ids = reserve.profils.filter(p => p.magie?.sorts?.length).map(p => p.id);
  let identifies = 0, blocages = 0, lances = 0;
  for (const id of ids) {
    const r = composerRencontre(reserve, [id]);
    const p = r.participants[0];
    const v1 = structuredClone(r);
    const ancien = v1.participants[0];
    ancien.reserveSorts = Object.fromEntries(p.magie.sorts.map(s => [s.tradition + '-' + idDepuisNom(s.nom), s.utilisations]));
    for (const c of choixSorts(ancien)) {
      const [cle] = c.cles;
      const avis = controle.get(id + '/' + cle);
      const manuel = avis?.reference === 'manuel';
      const condition = id === 'efrit' && c.id === 'sec-feu-trait-de-feu-infernal';
      const incomplet = c.id === 'arc-malediction-jugement-du-fomore';
      if (!manuel) identifies++;
      if (c.motif) blocages++;
      else lances++;
      assert.equal(!!c.motif, manuel || condition || incomplet, id + '/' + cle);
      for (const [etat, compteur] of [[r, c.id], [v1, cle]]) {
        const soldes = etat.participants[0].reserveSorts;
        const attendu = { ...soldes };
        if (!c.motif) attendu[compteur]--;
        const apres = lancerSortEnCombat(etat, { lanceurId: id, sort: c.sort ?? { id: cle }, cibleManuelle: !!c.sort?.cible });
        assert.deepEqual(apres.participants[0].reserveSorts, attendu, id + '/' + cle);
        if (c.motif) assert.equal(apres.journal.at(-1).type, 'erreur');
        else assert.ok(apres.journal.some(l => l.texte.includes('lance « ' + c.nom + ' »')));
      }
    }
  }
  assert.deepEqual({ identifies, blocages, lances }, { identifies: 562, blocages: 9, lances: 560 });
});
