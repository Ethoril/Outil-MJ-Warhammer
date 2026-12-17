import test from 'node:test';
import assert from 'node:assert/strict';
import { texteAttaque, lireAttaques, supprimerProfilDeSeance } from '../../../ombre/app.js';
import { creerReserve, ajouterProfil, modifierProfil, trouverProfil } from '../../../ombre/profils.js';
import { indexerBestiaire, preparerCreature } from '../../../ombre/bibliotheque.js';
import { BESTIAIRE } from '../../../ombre/donnees/bestiaire.js';
import { composerRencontre, appliquerDegatsDirects, reporterSurReserve } from '../../../ombre/rencontre.js';

const ligne = 'Test (portée courte) +4 avec 2 avantages (1d6)';
const ada = { nom: 'Ada', kind: 'PJ', sante: 10 };

test('une réédition sans toucher aux attaques conserve la portée et les avantages saisis', () => {
  const reserve = ajouterProfil(creerReserve(), { ...ada, attaques: lireAttaques(ligne) });
  const [attaque] = reserve.profils[0].attaques;
  const attaques = lireAttaques(texteAttaque(attaque), [attaque]);
  const modifie = modifierProfil(reserve, 'ada', { nom: 'Ada II', attaques }).profils[0];
  assert.equal(modifie.attaques[0].portee, 'courte');
  assert.equal(modifie.attaques[0].avantages, 2);
});

test('les attaques des copies du bestiaire restent intactes après renommage', () => {
  let total = 0, pertes = 0;
  for (const { id, fiche } of indexerBestiaire(BESTIAIRE)) {
    if (!id) continue;
    const { reserve, profilId } = preparerCreature({ reserve: creerReserve() }, {}, fiche, { copie: true }, 1);
    const avant = structuredClone(reserve.profils[0].attaques);
    const texte = avant.map(texteAttaque).join('\n');
    const attaques = lireAttaques(texte, reserve.profils[0].attaques);
    const apres = modifierProfil(reserve, profilId, { nom: 'Copie', attaques }).profils[0];
    if (JSON.stringify(apres.attaques) !== JSON.stringify(avant)) pertes++;
    total++;
  }
  assert.equal(total, 368);
  assert.equal(pertes, 0);
});

test('seules les lignes ajoutées ou modifiées sont relues, chacune une fois', () => {
  const a = { ...lireAttaques(ligne)[0], extra20: 'Effet', allonge: 2 };
  const b = { ...lireAttaques('B (mêlée) +2 (1d6)')[0], attributLocal: 7 };
  const anciennes = [a, b];
  const modifiee = 'C (mêlée) +3 (2d6)';
  const texte = [texteAttaque(b), modifiee, texteAttaque(a), texteAttaque(a)].join('\r\n');
  const relues = lireAttaques(texte, anciennes);
  assert.deepEqual(relues, [b, ...lireAttaques(modifiee), a, ...lireAttaques(texteAttaque(a))]);
  assert.deepEqual(lireAttaques('', anciennes), []);
  assert.throws(() => lireAttaques('invalide', anciennes), /illisible/);
  assert.deepEqual(anciennes, [a, b]);
});

test('deux lignes de même libellé conservent leurs détails propres', () => {
  const a = { ...lireAttaques(ligne)[0], extra20: 'Premier' };
  const b = { ...a, extra20: 'Second' };
  const texte = texteAttaque(a) + '\n' + texteAttaque(b);
  assert.deepEqual(lireAttaques(texte, [a, b]), [a, b]);
  assert.deepEqual(lireAttaques('C (mêlée) +3 (2d6)\n' + texteAttaque(b), [a, b])[1], b);
});

for (const suivi of [null, { degats: 4 }]) {
  test(`un PJ ${suivi ? 'avec' : 'sans'} suivi ne peut devenir ni PNJ ni créature`, () => {
    const reserve = ajouterProfil(creerReserve(), { ...ada, suivi });
    const avant = structuredClone(reserve);
    for (const kind of ['PNJ', 'CREATURE', null, undefined]) {
      assert.throws(() => modifierProfil(reserve, 'ada', { kind }), /PJ.*PNJ.*créature/);
    }
    assert.deepEqual(reserve, avant);
    const modifie = modifierProfil(reserve, 'ada', { nom: 'Ada II' });
    assert.equal(trouverProfil(modifie, 'ada').kind, 'PJ');
    assert.deepEqual(trouverProfil(modifie, 'ada').suivi, suivi);
  });
}

test('le suivi d’un PJ engagé ne peut pas être transféré à son homonyme', () => {
  const reserve = ajouterProfil(creerReserve(), ada);
  const rencontre = appliquerDegatsDirects(composerRencontre(reserve, ['ada']), { id: 'ada', montant: 4 });
  const etat = { reserve, rencontre };
  assert.throws(() => supprimerProfilDeSeance(etat, 'ada'), /rencontre.*suivi/i);
  assert.equal(trouverProfil(reserve, 'ada').suivi, null);
  const fin = { reserve: reporterSurReserve(reserve, rencontre), rencontre: null };
  assert.equal(trouverProfil(fin.reserve, 'ada').suivi.degats, 4);
  const libre = supprimerProfilDeSeance(fin, 'ada');
  const homonyme = ajouterProfil(libre.reserve, { ...ada, sante: 20 });
  assert.equal(trouverProfil(homonyme, 'ada').suivi, null);
});

test('le lien à protéger est celui du participant, sans bloquer les autres suppressions', () => {
  let reserve = ajouterProfil(creerReserve(), ada);
  reserve = ajouterProfil(reserve, { nom: 'Brume', kind: 'PNJ', sante: 10 });
  reserve = ajouterProfil(reserve, { ...ada, nom: 'Elie' });
  const rencontre = composerRencontre(reserve, ['ada', 'brume']);
  // Ancienne séance incohérente : la fiche a changé de genre après le début du combat.
  const profils = reserve.profils.map(p => p.id === 'ada' ? { ...p, kind: 'PNJ' } : p);
  const etat = { reserve: { ...reserve, profils }, rencontre };
  assert.throws(() => supprimerProfilDeSeance(etat, 'ada'), /rencontre.*suivi/i);
  const sansPNJ = supprimerProfilDeSeance(etat, 'brume');
  const seul = supprimerProfilDeSeance(sansPNJ, 'elie');
  assert.deepEqual(seul.reserve.profils.map(p => p.id), ['ada']);
  assert.equal(seul.rencontre, rencontre);
  assert.throws(() => supprimerProfilDeSeance(seul, 'absent'), /introuvable/);
});
