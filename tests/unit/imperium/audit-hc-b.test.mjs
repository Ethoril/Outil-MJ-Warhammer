// Audit Imperium hors combat, zone B (corruption, psychique, règles, réserve, bibliothèque, carte), 26/12/2026.
// Chaque test décrit le comportement attendu selon le livre ; il échoue tant que le défaut existe.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import {
  composerRencontre, reporterSurReserve, commencerRound, passerTour, attaquerMelee, participant, peutAgir
} from '../../../imperium/rencontre.js';
import { reserveDeDepart } from '../../../imperium/donnees-depart.js';
import { ajouterProfil } from '../../../imperium/profils.js';
import { ouvrir } from '../audit-2112/page-jeu.helper.mjs';
import { R } from '../audit-2112/page-imperium.helper.mjs';
after(() => setTimeout(() => process.exit(), 50));

/** Dés scriptés : un appel par dé ; dé manquant -> RangeError. */
function desScriptes({ d100 = [], lancer = [] } = {}) {
  const jets = [...d100], valeurs = [...lancer];
  return {
    d100(meta) {
      const e = jets.shift();
      if (e === undefined) throw new RangeError(`d100 non scripté demandé (${JSON.stringify(meta)})`);
      return e;
    },
    lancer(expression) {
      if (/^[+-]?\d+$/.test(String(expression).trim())) return Number(expression);
      const e = valeurs.shift();
      if (!e) throw new RangeError(`lancer non scripté demandé (${expression})`);
      return e[1];
    }
  };
}

const CARAC = { CC: 40, CT: 50, F: 30, E: 40, Ag: 60, Int: 40, Per: 60, FM: 51, Soc: 40 };
function reservePsyker() {
  return ajouterProfil(reserveDeDepart(), {
    id: 'psy', nom: 'Psyker', kind: 'PJ', camp: 'pj', taille: 'moyenne', vitesse: 'normale', carac: { ...CARAC },
    competences: { 'Maîtrise psychique': 50, 'Discipline (Psychique)': 50, 'Endurance (Douleur)': 50 },
    armure: 0, armes: [], resolution: 3, destinMax: 3,
    psyker: { assermente: true, seuilWarpBonus: 0, pouvoirs: ['smite'] }
  });
}

/**
 * Périls du Warp joués par le vrai chemin : Charge 11 > Seuil 10 (BFM 5 x 2, assermenté) en fin de tour,
 * test de contrôle raté (90), puis Périls au début du tour suivant : 1d100 + 10 x 1 (Core p. 165-166).
 */
function perilsAvecJet(jet) {
  let s = composerRencontre(reservePsyker(), ['psy']);
  s = commencerRound(s);
  s = { ...s, participants: s.participants.map(p => (p.id === 'psy' ? { ...p, chargeWarp: 11 } : p)) };
  return passerTour(s, desScriptes({ d100: [90, jet] }));
}

test('B1 — Périls 41-45 « Dents serrées » : le psyker subit 3 Blessures (Core p. 165)', () => {
  const s = perilsAvecJet(31); // 31 + 10 = 41
  const p = participant(s, 'psy');
  assert.match(s.journal.at(-1).texte + s.journal.map(e => e.texte).join(' '), /Dents serrées|41/);
  assert.equal(p.blessures, 3, '« you suffer 3 Wounds »');
});

test('B2 — Périls 91-95 « Onde de choc » : le psyker est Inconscient, À terre et ne peut plus agir (Core p. 165, 357)', () => {
  const s = perilsAvecJet(81); // 81 + 10 = 91
  const p = participant(s, 'psy');
  assert.ok(p.etats.some(e => e.id === 'inconscient'), 'condition posée (déjà le cas)');
  assert.equal(p.etat, 'inconscient', '« fall Prone, and become Incapacitated » : même état que l’Endurance ratée (rencontre.js:581)');
  assert.ok(p.etats.some(e => e.id === 'a-terre'), 'À terre');
  assert.equal(peutAgir(p), false);
});

test('B4 — un PJ mort en rencontre ne revient pas « actif » à la rencontre suivante (Core p. 215)', () => {
  // Sœur Helza (scénario de rencontre.test.js) : 4 critiques non traitées, la 5e la rend Mourante, elle meurt en fin de round.
  const crit = { id: 'laceration', nom: 'Lacération', localisation: 'corps', severite: 3, traitementRequis: true, traitee: false, mortImmediate: false, blessure: null, page: 360 };
  const reserve = ajouterProfil(reserveDeDepart(), {
    id: 'helza', nom: 'Sœur Helza', kind: 'PJ', camp: 'pj', taille: 'moyenne', vitesse: 'normale',
    carac: { CC: 40, CT: 40, F: 37, E: 40, Ag: 40, Int: 40, Per: 40, FM: 51, Soc: 40 },
    competences: { Mêlée: 42, Endurance: 50 }, armure: 2, armes: ['epee'], resolution: 3, destinMax: 3,
    suivi: { blessures: 10, critiques: [crit, { ...crit }, { ...crit }, { ...crit }], destin: 3, destinBrule: 0, etats: [] }
  });
  const des = desScriptes({ d100: [45, 30], lancer: [['1d10', 8]] });
  let s = composerRencontre(reserve, ['helza', 'executeur'], { surprise: 'ennemi' });
  s = commencerRound(s);
  s = attaquerMelee(s, { id: 'executeur', cibleId: 'helza', armeId: 'electro-matraque' }, des);
  s = passerTour(s, des);
  assert.equal(participant(s, 'helza').etat, 'mort', 'préalable : elle meurt en fin de round (p. 215)');
  const apres = reporterSurReserve(reserve, s); // « Terminer la rencontre » (seance.terminerRencontre)
  let suivante = null;
  try { suivante = composerRencontre(apres, ['helza', 'executeur']); } catch { /* un refus est aussi correct */ }
  if (suivante) assert.notEqual(participant(suivante, 'helza').etat, 'actif', 'la morte agit de nouveau');
});

// --- Page (sans navigateur) ---
const page = await ouvrir('imperium');
page.seance.agir('prep', etat => {
  let reserve = ajouterProfil(etat.reserve, {
    id: 'psy', nom: 'Vessa', kind: 'PJ', camp: 'pj', taille: 'moyenne', vitesse: 'normale', carac: { ...CARAC },
    competences: {}, armure: 0, armes: [], resolution: 3, destinMax: 3, psyker: { assermente: true, seuilWarpBonus: 0, pouvoirs: ['smite'] }
  });
  reserve = ajouterProfil(reserve, {
    id: 'fam', nom: 'Corbeau psyber', kind: 'PNJ', role: 'troupe', camp: 'pj', taille: 'petite', vitesse: 'normale',
    carac: { CC: 20, CT: 0, F: 10, E: 20, Ag: 50, Int: 20, Per: 50, FM: 30, Soc: 10 }, competences: {}, armure: 0, armes: [],
    resolution: 1, categorieFamilier: 'psyber-familier'
  });
  let r = R.composerRencontre(reserve, ['psy', 'fam', 'ganger']);
  r = R.commencerRound(r, { des: { d100: () => 50, lancer: () => 5 } });
  return { ...etat, reserve, rencontre: r };
}, null);
page.clic('[data-onglet="jouer"]'); // un seul rendu, comme après une reprise de séance

test('B3 — Tampon Warp : le familier affiché est celui de la zone de dés (IPG p. 108)', () => {
  assert.equal(page.$('#buffer-familier').value, 'fam', 'préalable : le familier est affiché');
  assert.equal(page.$('#des-warp-buffer').dataset.familierid, 'fam');
});

test('B3 — « Désigner le familier » sans retoucher la liste ne répond pas « introuvable »', () => {
  for (const el of page.doc.querySelectorAll('#des-warp-buffer input[data-champ-des]')) { el.value = '50'; el.dispatchEvent({ type: 'input', bubbles: true }); }
  page.clic('#warp-buffer');
  assert.doesNotMatch(page.message() + ' ' + page.seance.etat.rencontre.journal.at(-1).texte, /introuvable/);
});
