// Imperium Maledictum : écarts relevés à la relecture des livres (un test par point corrigé).
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { roulerCritiqueVehicule, tousLesTraitsVehicule } from '../../../imperium/vehicules.js';
import { VEHICULES_CATALOGUE } from '../../../imperium/donnees/catalogue.js';
import { composerRencontre, attaquerDistance, participant } from '../../../imperium/rencontre.js';
import { creerReserve, ajouterArme, ajouterProfil, normaliserArme } from '../../../imperium/profils.js';

/** Dés scriptés : un appel par dé ; dé manquant -> RangeError. */
function desScriptes({ d100 = [], lancer = [] } = {}) {
  const jets = [...d100], valeurs = [...lancer];
  return {
    d100(meta) {
      const e = jets.shift();
      if (e === undefined) throw new RangeError(`d100 non scripté (${JSON.stringify(meta)})`);
      return typeof e === 'number' ? e : { jet: e.jet };
    },
    lancer(expression) {
      if (/^[+-]?\d+$/.test(String(expression).trim())) return Number(expression);
      const e = valeurs.shift();
      if (!e) throw new RangeError(`lancer non scripté (${expression})`);
      assert.equal(e[0], expression);
      return e[1];
    }
  };
}

const vehicule = id => VEHICULES_CATALOGUE.find(v => v.id === id);

// ---------------------------------------------------------------------------
// 1. Skorpius Dunerider (PL p. 111) : seule la zone des passagers est ouverte
// ---------------------------------------------------------------------------

test('Dunerider (PL p. 111) : trait open-passengers, pas open', () => {
  const v = vehicule('skorpius-dunerider');
  assert.ok(v.traits.some(t => t.id === 'open-passengers'));
  assert.ok(!v.traits.some(t => t.id === 'open'));
});

test('Dunerider : critique « chaque occupant » (aéronef 8-9) — le passager seul perd l’armure du véhicule', () => {
  const v = { ...vehicule('skorpius-dunerider'), equipageIds: ['pilote'], passagersIds: ['passager'] };
  const des = desScriptes({ d100: [10, 10], lancer: [['1d10', 8], ['1d10', 3], ['1d10', 3]] });
  const r = roulerCritiqueVehicule({ vehicule: v, occupants: [{ id: 'pilote' }, { id: 'passager' }] }, des);
  assert.equal(r.detail.chaqueOccupant, true);
  const par = Object.fromEntries(r.detail.occupants.map(o => [o.id, o.ignoreArmureVehicule]));
  assert.deepEqual(par, { pilote: false, passager: true });
});

test('open-passengers : la définition cite le MRG p. 84 et le Dunerider (PL p. 111)', () => {
  const d = tousLesTraitsVehicule()['open-passengers'];
  assert.equal(d.page, 84);
  assert.match(d.resume, /Mechanicus Joueur p\. 111/);
});

// ---------------------------------------------------------------------------
// 3. Inflict (état, majeur) : Hellhound p. 80 (Ablaze, Major), Bane Wolf p. 79 (même profil, Poisoned)
// ---------------------------------------------------------------------------

function tirerAvec(armeVehiculeId, vehiculeId) {
  const arme = vehicule(vehiculeId).armes.find(a => a.id === armeVehiculeId);
  assert.ok(arme, armeVehiculeId);
  let r = creerReserve();
  r = ajouterArme(r, arme);
  r = ajouterProfil(r, {
    id: 'tireur', nom: 'Tireur', kind: 'PJ', camp: 'pj',
    carac: { CC: 40, CT: 50, F: 40, E: 40, Ag: 40, Int: 40, Per: 40, FM: 40, Soc: 40 },
    competences: { Tir: 50 }, armure: 0, armes: [arme.id], destinMax: 3
  });
  r = ajouterProfil(r, {
    id: 'cible', nom: 'Cible', kind: 'PNJ', camp: 'ennemi',
    carac: { CC: 40, CT: 40, F: 40, E: 40, Ag: 40, Int: 40, Per: 40, FM: 40, Soc: 40 },
    competences: {}, armure: 0, armes: [], destinMax: 0
  });
  let s = composerRencontre(r, ['tireur', 'cible']);
  s = { ...s, round: 1, ordre: ['tireur'], indexTour: 0 };
  return attaquerDistance(s, { id: 'tireur', cibleId: 'cible', armeId: arme.id, modeDefense: 'aucune' },
    desScriptes({ d100: [45, 50, 50], lancer: [['1d10', 5], ['1d10', 5], ['1d10', 5]] }));
}

test('Hellhound (MRG p. 80) : le canon inferno enflamme (majeur) par une vraie attaque', () => {
  const s = tirerAvec('hellhound-canon-inferno', 'hellhound');
  assert.deepEqual(participant(s, 'cible').etats.find(e => e.id === 'enflamme'), { id: 'enflamme', niveau: 'majeur' });
});

test('Bane Wolf (MRG p. 79) : le canon chimique empoisonne (majeur), même profil que le canon inferno', () => {
  const s = tirerAvec('hellhound-bane-wolf-canon-chimique', 'hellhound-bane-wolf');
  assert.deepEqual(participant(s, 'cible').etats.find(e => e.id === 'empoisonne'), { id: 'empoisonne', niveau: 'majeur' });
});

test('Inflict sans niveau : la donnée reste telle quelle (mineur par défaut)', () => {
  const arme = { id: 'test-flamme', nom: 'Flamme', type: 'tir', specialisation: 'Tir (Arme longue)', degatsBase: 12, portee: 'moyenne', traits: [{ id: 'inflict', valeur: 'enflamme' }] };
  assert.deepEqual(normaliserArme(arme).traits, [{ id: 'inflict', valeur: 'enflamme' }]);
});
