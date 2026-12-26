// Imperium Maledictum : écarts relevés à la relecture des livres (un test par point corrigé).
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { roulerCritiqueVehicule, tousLesTraitsVehicule } from '../../../imperium/vehicules.js';
import { VEHICULES_CATALOGUE, POUVOIRS_CATALOGUE } from '../../../imperium/donnees/catalogue.js';
import { rendreBibliotheque } from '../../../imperium/ui-bibliotheque.js';
import { TALENTS_INQUISITION_JOUEUR } from '../../../imperium/regles.js';
import { rendrePanneauCampagne } from '../../../imperium/ui-campagne.js';
import { creerCampagne, TABLE_RENCONTRES_WARP } from '../../../imperium/campagne.js';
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

// ---------------------------------------------------------------------------
// 4-5. Pouvoirs : Cautérisation (4 moins le DR), Flétrissement et Cri psychique (différence de DR du test opposé)
// ---------------------------------------------------------------------------

const ligneBiblio = id => {
  const html = rendreBibliotheque({ reserve: creerReserve(), rencontre: null, campagne: null }, { biblio: { onglet: 'pouvoirs' } });
  const m = html.match(new RegExp('<li class="biblio-ligne" data-id="' + id + '">.*?</li>', 's'));
  assert.ok(m, id);
  return m[0];
};

test('Cautérisation (Core p. 177) : l’affichage dit « 4 moins le DR », pas « dégâts 4 »', () => {
  const l = ligneBiblio('cauterise');
  assert.match(l, /dégâts 4 − DR/);
  assert.doesNotMatch(l, /dégâts 4(?! − DR)/);
});

test('Flétrissement (p. 173) et Cri psychique (p. 184) : pas de « + DR » du test de manifestation', () => {
  for (const id of ['fletrissement', 'psychic-shriek']) {
    assert.equal(POUVOIRS_CATALOGUE.find(p => p.id === id).ajouteDR, false, id);
    assert.doesNotMatch(ligneBiblio(id), /\+DR/, id);
  }
});

// ---------------------------------------------------------------------------
// 6-7. Résumés : Chair ferrocrète, Scrutation psychique, Radiesthésie, Apôtre du Lex
// ---------------------------------------------------------------------------

const resumePouvoir = id => POUVOIRS_CATALOGUE.find(p => p.id === id).resume;

test('Chair ferrocrète (Core p. 172) : le test qui met fin au pouvoir, avec la coquille de difficulté', () => {
  const r = resumePouvoir('chair-ferrocrete');
  assert.match(r, /Endurance/);
  assert.match(r, /opposé/);
  assert.match(r, /Intermédiaire \(\+0 ; le livre imprime \+20\)/);
});

test('Scrutation psychique (Core p. 169) : « talent ou Trait » et compétence au choix du MJ', () => {
  const r = resumePouvoir('scrutation-psychique');
  assert.match(r, /talent ou Trait/);
  assert.match(r, /choix du MJ/);
});

test('Radiesthésie (Core p. 174) : direction et distance, sans « exactes »', () => {
  const r = resumePouvoir('radiesthesie');
  assert.doesNotMatch(r, /exacte/);
  assert.match(r, /direction et distance/);
});

test('Apôtre du Lex (IPG p. 63) : Présence seulement contre qui peut craindre la loi impériale ; Rapport avec les enforcers', () => {
  const t = TALENTS_INQUISITION_JOUEUR.find(x => x.id === 'apostle-of-the-lex');
  assert.match(t.resume, /peut craindre/);
  assert.match(t.resume, /loi impériale/);
  assert.match(t.resume, /enforcers/);
});

// ---------------------------------------------------------------------------
// 8. Tarifs des services du MRG, en consultation (p. 89, 104-105, 107) ; Murmures en écho (p. 92)
// ---------------------------------------------------------------------------

test('Campagne : section repliée « Tarifs des services » (passages p. 89, soins p. 104-105, communications p. 107)', () => {
  const html = rendrePanneauCampagne({ reserve: creerReserve(), campagne: creerCampagne() });
  const m = html.match(/<details class="tarifs-services">(.*?)<\/details>\s*(?=<fieldset|$)/s);
  assert.ok(m, 'section repliée présente');
  const s = m[1];
  assert.match(s, /<summary>Tarifs des services/);
  assert.doesNotMatch(html, /<details class="tarifs-services" open/);
  // passages : 5 000 solars entre systèmes, 500 dans un même système (÷ 10)
  assert.match(s, /Pauvre/);
  assert.match(s, /5.000 solars/);
  assert.match(s, /500 solars dans un même système/);
  assert.match(s, /100.000 solars/);
  assert.match(s, /10.000 solars dans un même système/);
  // soins : 4 qualités x 7 actes, difficulté en français, page citée
  assert.equal((s.match(/Soigner les blessures/g) ?? []).length, 4);
  assert.match(s, /Médecine \(Int\), Accessible \(\+20\)/);
  assert.match(s, /MRG p\. 104/);
  assert.match(s, /MRG p\. 105/);
  assert.match(s, /300 solars \+ coût de l&#39;augmétique/);
  // communications : 9 méthodes, faction, note du livre
  assert.match(s, /Chœur astropathique/);
  assert.match(s, /6.000 solars/);
  assert.match(s, /Adeptus Astra Telepathica/);
  assert.match(s, /effort, les faveurs ou les pots-de-vin/);
  assert.match(s, /MRG p\. 107/);
  // consultation seule : aucun bouton, aucun champ
  assert.doesNotMatch(s, /<button|<input|<select/);
});

test('Murmures en écho (MRG p. 92, « Echoing Whispers »)', () => {
  const e = TABLE_RENCONTRES_WARP.find(x => x.id === 'murmures-echoiques');
  assert.equal(e.nom, 'Murmures en écho');
  assert.equal(e.page, 92);
});

test('Inflict sans niveau : la donnée reste telle quelle (mineur par défaut)', () => {
  const arme = { id: 'test-flamme', nom: 'Flamme', type: 'tir', specialisation: 'Tir (Arme longue)', degatsBase: 12, portee: 'moyenne', traits: [{ id: 'inflict', valeur: 'enflamme' }] };
  assert.deepEqual(normaliserArme(arme).traits, [{ id: 'inflict', valeur: 'enflamme' }]);
});
