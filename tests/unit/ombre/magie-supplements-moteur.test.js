// Sorts des suppléments dans le moteur de rencontre (`ombre/rencontre.js`) : leur id commence par le code du livre
// (« phi-demence-… »), la tradition se lit donc dans le catalogue commun, pas dans le préfixe de l'id.
// Test écrit avant le correctif (Claude), magie noire : 1 avantage par sort appris contre la Folie (LDB p. 111, PHI p. 6).
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { creerReserve, ajouterProfil } from '../../../ombre/profils.js';
import { BESTIAIRE_LDB } from '../../../ombre/donnees/bestiaire-ldb.js';
import { composerRencontre, commencerCombat, poserAffliction, gagnerFolieEnCombat } from '../../../ombre/rencontre.js';

const GOBELIN = BESTIAIRE_LDB.find(c => c.nom === 'Gobelin');
function des({ d20 = [], d6 = [] } = {}) {
  const f = { d20: [...d20], d6: [...d6] };
  const tirer = k => { if (!f[k].length) throw new RangeError(`dé ${k} manquant`); return f[k].shift(); };
  return { d20: () => tirer('d20'), d6: () => tirer('d6'), d3: () => 1, lancer: () => 1 };
}

test('un sort de Démence (PHI) appris sans champ tradition compte comme magie noire', () => {
  const mage = { id: 'elma', nom: 'Elma', kind: 'PJ', camp: 'pj', sante: 10, vitesse: 10, folie: 0, corruption: 0,
    attributs: { force: 9, agilite: 10, intellect: 14, volonte: 13 },
    magie: { puissance: 6, sorts: [{ id: 'phi-demence-terreurs-nocturnes', rang: 6 }] } };
  let r = creerReserve();
  r = ajouterProfil(r, mage);
  r = ajouterProfil(r, { ...GOBELIN, id: 'gobelin' });
  const s = commencerCombat(composerRencontre(r, [{ profilId: 'elma' }, { profilId: 'gobelin' }]), des());
  const apres = gagnerFolieEnCombat(poserAffliction(s, { id: 'elma', affliction: 'effraye' }), { id: 'elma', gain: 1 }, des({ d20: [5], d6: [6] }));
  assert.equal(apres.dernierTest.net.avantages, 1);
});
