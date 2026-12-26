// Modificateur de transit des vaisseaux (MRG p. 88-89) et familiers perdus ou Exténués entre deux rencontres (IPG p. 101).
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import {
  composerRencontre, reporterSurReserve, verifierEntretienImpayeFamilier, participant
} from '../../../imperium/rencontre.js';
import { reserveDeDepart } from '../../../imperium/donnees-depart.js';
import { copierProfilPourReserve } from '../../../imperium/donnees/catalogue.js';
import { pageImperium } from '../audit-2112/page-imperium.helper.mjs';
after(() => setTimeout(() => process.exit(), 50));

/** Dés scriptés : un appel par dé ; dé manquant -> RangeError. */
function desScriptes({ d100 = [] } = {}) {
  const jets = [...d100];
  return {
    d100(meta) {
      const e = jets.shift();
      if (e === undefined) throw new RangeError(`d100 non scripté demandé (${JSON.stringify(meta)})`);
      return e;
    },
    lancer(expression) { throw new RangeError(`lancer non scripté demandé (${expression})`); }
  };
}

// --- modificateur de transit du voidship (MRG p. 88-89) ---
const page = await pageImperium({ rencontre: false });
page.clic('[data-onglet="campagne"]');

test('Table MRG « types de vaisseau » : le tirage donne le modificateur de transit à ajouter aux rencontres (MRG p. 88-89)', () => {
  // Table par défaut : types-voidship (d10). 1 = Transport de flotte marchande, modificateur +20 (p. 89).
  assert.equal(page.$('#camp-table-mrg').value, 'types-voidship', 'préalable : table par défaut');
  for (const el of page.doc.querySelectorAll('#des-table-mrg input[data-champ-des]')) {
    el.value = '1'; el.dispatchEvent({ type: 'input', bubbles: true });
  }
  page.clic('#tirer-table-mrg');
  const texte = page.message();
  assert.match(texte, /Transport de flotte marchande/, `préalable : le vaisseau est tiré (« ${texte} »)`);
  // p. 88 : « adding the transit modifier result of their passage onto the roll ».
  assert.match(texte, /\+\s?20/, `le modificateur de transit +20 doit être donné au MJ (« ${texte} »)`);
});

// --- familier retiré du service par l'entretien impayé (IPG p. 101) ---
function rencontreAvecMastiff() {
  const reserve = copierProfilPourReserve('cyber-mastiff', reserveDeDepart()).reserve;
  const s = composerRencontre(reserve, ['cyber-mastiff', 'ganger']); // test hebdomadaire : hors round
  return { reserve, s, id: s.participants.find(p => p.profilId === 'cyber-mastiff').id };
}

test('familier retiré du service (3e échec d’entretien) : il ne revient pas « actif » à la rencontre suivante (IPG p. 101)', () => {
  const { reserve, s, id } = rencontreAvecMastiff();
  const apresTest = verifierEntretienImpayeFamilier(s, { familierId: id, echecsConsecutifs: 2 }, desScriptes({ d100: [99] }));
  assert.equal(participant(apresTest, id).etat, 'retire-du-service', 'préalable : « it dies or is otherwise removed from the character’s service »');
  const apres = reporterSurReserve(reserve, apresTest); // « Terminer la rencontre » (seance.terminerRencontre)
  let suivante = null;
  try { suivante = composerRencontre(apres, ['cyber-mastiff']); } catch { /* un refus est aussi correct */ }
  if (suivante) assert.notEqual(suivante.participants[0].etat, 'actif', 'le familier perdu sert de nouveau son maître');
});

test('familier Exténué par l’entretien impayé : il le reste à la rencontre suivante tant que l’entretien n’est pas payé (IPG p. 101)', () => {
  const { reserve, s, id } = rencontreAvecMastiff();
  const apresTest = verifierEntretienImpayeFamilier(s, { familierId: id, echecsConsecutifs: 0 }, desScriptes({ d100: [99] }));
  assert.ok(participant(apresTest, id).etats.some(e => e.id === 'extenue'), 'préalable : « become Fatigued (Minor) until the full Upkeep Cost is paid »');
  const suivante = composerRencontre(reporterSurReserve(reserve, apresTest), ['cyber-mastiff']);
  assert.ok(suivante.participants[0].etats.some(e => e.id === 'extenue'), 'l’état Exténué est perdu entre deux rencontres');
});
