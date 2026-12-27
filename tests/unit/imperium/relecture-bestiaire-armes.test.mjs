// Imperium Maledictum : seconde lecture du bestiaire et des armes du Core (un test par point corrigé).
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { composerRencontre, manifesterPouvoir, participant } from '../../../imperium/rencontre.js';
import { importerCatalogueCompletDansReserve, completerReserve, POUVOIRS_CATALOGUE } from '../../../imperium/donnees/catalogue.js';
import { creerReserve, ajouterProfil } from '../../../imperium/profils.js';

/** Dés scriptés : un appel par dé ; dé manquant -> RangeError. */
function desScriptes({ d100 = [], lancer = [] } = {}) {
  const jets = [...d100], valeurs = [...lancer];
  return {
    d100(meta) {
      const e = jets.shift();
      if (e === undefined) throw new RangeError(`d100 non scripté (${JSON.stringify(meta)})`);
      return e;
    },
    lancer(expression, meta) {
      if (/^[+-]?\d+$/.test(String(expression).trim())) return Number(expression);
      const e = valeurs.shift();
      if (!e) throw new RangeError(`lancer non scripté (${expression}, ${JSON.stringify(meta)})`);
      assert.equal(e[0], expression);
      return e[1];
    }
  };
}

const reserveCore = () => completerReserve(importerCatalogueCompletDansReserve(creerReserve()));
const pouvoir = id => POUVOIRS_CATALOGUE.find(p => p.id === id);
const enTour = (s, id) => ({ ...s, round: 1, ordre: [id], indexTour: 0 });
const nouvellesLignes = (avant, apres) => apres.journal.slice(avant.journal.length).map(l => l.texte);

// ---------------------------------------------------------------------------
// N° 1. Châtiment (Core p. 170) : 2 + bonus de FM + DR, ignore l'Armure
// ---------------------------------------------------------------------------

test('Châtiment manifesté par l’Astropathe (p. 170, 320) : 2 + bonus de FM 6 + DR 4 = 12 dégâts, sans armure', () => {
  const s = enTour(composerRencontre(reserveCore(), ['astropath', 'cult-leader']), 'astropath');
  // Maîtrise psychique (Télépathie) 70, Difficile (-10) -> seuil 60 ; jet 21 -> DR +4
  const s1 = manifesterPouvoir(s, { id: 'astropath', pouvoir: pouvoir('chatiment'), cibleId: 'cult-leader' }, desScriptes({ d100: [21] }));
  assert.equal(participant(s1, 'cult-leader').blessures, 12, 'l’armure 2 du chef de culte est ignorée');
  assert.equal(participant(s1, 'astropath').chargeWarp, 2, 'la Charge Warp reste gagnée');
  assert.ok(nouvellesLignes(s, s1).some(t => /Châtiment.*2 \+ bonus de FM 6 \+ DR 4 = 12.*ignore l’armure.*p\. 170/.test(t)));
});

test('Châtiment raté : aucun dégât', () => {
  const s = enTour(composerRencontre(reserveCore(), ['astropath', 'cult-leader']), 'astropath');
  const s1 = manifesterPouvoir(s, { id: 'astropath', pouvoir: pouvoir('chatiment'), cibleId: 'cult-leader' }, desScriptes({ d100: [88] }));
  assert.equal(participant(s1, 'cult-leader').blessures, 0);
});

test('Châtiment sans cible désignée : le journal donne la formule, rien n’est appliqué', () => {
  const s = enTour(composerRencontre(reserveCore(), ['astropath', 'cult-leader']), 'astropath');
  const s1 = manifesterPouvoir(s, { id: 'astropath', pouvoir: pouvoir('chatiment') }, desScriptes({ d100: [21] }));
  assert.equal(participant(s1, 'cult-leader').blessures, 0);
  assert.ok(nouvellesLignes(s, s1).some(t => /2 \+ bonus de FM 6 \+ DR 4 = 12.*désignez la cible/.test(t)));
});

test('Châtiment d’un PJ psyker : dégâts appliqués une seule fois', () => {
  let r = ajouterProfil(reserveCore(), {
    id: 'pj-psyker', nom: 'Psyker PJ', kind: 'PJ', camp: 'pj',
    carac: { CC: 30, CT: 30, F: 30, E: 30, Ag: 30, Int: 30, Per: 30, FM: 50, Soc: 30 },
    competences: { 'Maîtrise psychique': 60 }, armure: 0, armes: [], destinMax: 3,
    psyker: { assermente: false, seuilWarpBonus: 0, pouvoirs: ['chatiment'] }
  });
  const s = enTour(composerRencontre(r, ['pj-psyker', 'cult-leader']), 'pj-psyker');
  // seuil 60 - 10 = 50 ; jet 30 -> DR +2 ; 2 + 5 + 2 = 9
  const s1 = manifesterPouvoir(s, { id: 'pj-psyker', pouvoir: pouvoir('chatiment'), cibleId: 'cult-leader' }, desScriptes({ d100: [30] }));
  assert.equal(participant(s1, 'cult-leader').blessures, 9);
});

test('Autres pouvoirs à dégâts des profils du Core (Nova, p. 169) : le journal donne le total et renvoie au livre', () => {
  const s = enTour(composerRencontre(reserveCore(), ['rogue-psyker', 'cult-leader']), 'rogue-psyker');
  const s1 = manifesterPouvoir(s, { id: 'rogue-psyker', pouvoir: pouvoir('nova') }, desScriptes({ d100: [11] }));
  assert.equal(participant(s1, 'cult-leader').blessures, 0, 'Nova n’est pas appliquée d’office (test opposé, armure)');
  assert.ok(nouvellesLignes(s, s1).some(t => /Nova.*4 \+ bonus de FM 5 \+ DR \d+ = \d+.*p\. 169/.test(t)));
});
