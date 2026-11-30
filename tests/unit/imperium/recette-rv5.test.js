// Lot RV5 : recette v2 partie B — aucun identifiant technique visible du MJ au journal (aucune règle changée).
// Chaque message est lu tel que le moteur l'écrit : ni camelCase, ni id à tirets, ni true/false bruts.
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import * as R from '../../../imperium/rencontre.js';
import { reserveDeDepart } from '../../../imperium/donnees-depart.js';
import { ajouterProfil } from '../../../imperium/profils.js';

function desScriptes({ d100 = [], lancer = [] } = {}) {
  const jets = [...d100], valeurs = [...lancer];
  return {
    d100(meta) {
      const e = jets.shift();
      if (e === undefined) throw new RangeError(`d100 non scripté demandé (${JSON.stringify(meta)})`);
      return typeof e === 'number' ? e : { jet: e.jet };
    },
    lancer(expression) {
      if (/^[+-]?\d+$/.test(String(expression).trim())) return Number(expression);
      const e = valeurs.shift();
      if (!e) throw new RangeError(`lancer non scripté demandé (${expression})`);
      return e[1];
    }
  };
}

const CARAC = { CC: 40, CT: 50, F: 30, E: 40, Ag: 60, Int: 40, Per: 60, FM: 50, Soc: 40 };
const ZONES = [{ id: 'zone-1', nom: 'Zone 1', traits: [] }, { id: 'zone-2', nom: 'Zone 2', traits: [] }];
const profil = (id, extra = {}) => ({
  id, nom: id, kind: 'PJ', camp: 'pj', taille: 'moyenne', vitesse: 'normale', carac: { ...CARAC },
  competences: { Tir: 60, Mêlée: 60, 'Maîtrise psychique': 50, 'Discipline (Psychique)': 50, Discipline: 40, Tech: 60 },
  armure: 0, armes: ['pistolet-laser', 'canon-a-main'], resolution: 3, destinMax: 3, source: 'test RV5', ...extra
});
const reserveDe = (...profils) => profils.reduce((r, p) => ajouterProfil(r, p), reserveDeDepart());
const dernier = s => s.journal.at(-1).texte;
const modifier = (s, id, patch) => ({ ...s, participants: s.participants.map(p => (p.id === id ? { ...p, ...patch } : p)) });

/** Ni camelCase, ni identifiant à tirets, ni booléen brut, ni nom de fonction du moteur. */
function proprete(texte) {
  assert.doesNotMatch(texte, /\b[a-z]+[A-Z][A-Za-z]*\b/, `camelCase dans : ${texte}`);
  assert.doesNotMatch(texte.replace(/ci-dessus/g, ''), /\b[a-z]{2,}(?:-[a-z0-9]+)+\b/, `id à tirets dans : ${texte}`);
  assert.doesNotMatch(texte, /\b(?:true|false)\b/, `booléen brut dans : ${texte}`);
  assert.doesNotMatch(texte, /\b[a-z]+\(/, `appel de fonction dans : ${texte}`);
}

test('RV5-1/2 : balle perdue à choisir (phrase, p. 314) et garde « choix en attente » sans nom de fonction', () => {
  const reserve = reserveDe(profil('psy'), profil('cible', { nom: 'Cible', kind: 'PNJ', camp: 'ennemi', carac: { ...CARAC, Ag: 30, Per: 30 } }),
    profil('allie1', { nom: 'Allié 1', carac: { ...CARAC, Per: 10, Ag: 10 } }), profil('allie2', { nom: 'Allié 2', carac: { ...CARAC, Per: 10, Ag: 20 } }));
  let s = R.composerRencontre(reserve, ['psy', 'cible', 'allie1', 'allie2'], { zones: ZONES, optionsRegles: { tirEnMelee: true } });
  s = R.commencerRound(s);
  s = R.engager(s, 'allie1', 'cible');
  s = R.engager(s, 'allie2', 'cible');
  const s2 = R.attaquerDistance(s, { id: 'psy', cibleId: 'cible', armeId: 'pistolet-laser', modeDefense: 'aucune' }, desScriptes({ d100: [60] }));
  assert.equal(s2.enAttente?.type, 'tir-en-melee');
  const t = dernier(s2);
  assert.match(t, /choisissez la victime de la balle perdue \(p\. 314\)/);
  assert.doesNotMatch(t, /requis|choisirTirEnMelee/);
  proprete(t);
  const refus = R.engager(s2, 'psy', 'cible');
  assert.equal(refus.journal.at(-1).type, 'erreur');
  assert.match(dernier(refus), /Faites d'abord le choix en attente ci-dessus\./);
  assert.doesNotMatch(dernier(refus), /choisirInversion|trancherEgalite|resoudreEgaliteInitiative|résolvez/);
  proprete(dernier(refus));
});

test('RV5-3 : champ de force — le nom seul, avec élision, sans identifiant du champ', () => {
  const reserve = reserveDe(
    profil('cible', { nom: 'Ennemi', champForce: { id: 'champ-de-conversion', nom: 'Champ de conversion', protection: '1d10', overload: 10, actif: true, horsService: false } }),
    profil('tireur', { nom: 'Tireur', kind: 'PNJ', camp: 'ennemi', carac: { ...CARAC, Ag: 70, Per: 70 } }));
  let s = R.composerRencontre(reserve, ['cible', 'tireur'], { zones: ZONES });
  s = R.commencerRound(s);
  const r = R.attaquerDistance(s, { id: 'tireur', cibleId: 'cible', armeId: 'pistolet-laser', modeDefense: 'aucune' }, desScriptes({ d100: [30], lancer: [['1d10', 4]] }));
  const ligne = r.journal.find(e => /Champ de force/.test(e.texte))?.texte;
  assert.ok(ligne, 'le journal mentionne le champ de force');
  assert.match(ligne, /^Champ de force d'Ennemi : /);
  assert.doesNotMatch(ligne, /champ-de-conversion/);
  proprete(ligne);
  const b = R.basculerChampForce(s, { id: 'cible', actif: false });
  assert.match(dernier(b), /^Champ de force d'Ennemi désactivé/);
  proprete(dernier(b));
});

test('RV5-4 : cesser de soutenir — le nom français du pouvoir, jamais son identifiant', () => {
  const reserve = reserveDe(profil('psy', { nom: 'Psyker' }));
  let s = R.composerRencontre(reserve, ['psy'], { zones: ZONES });
  s = modifier(s, 'psy', { pouvoirsSoutenus: [{ id: 'psychic-barrier', nom: 'Barrière psychique', warpRating: 3 }, { id: 'autre-pouvoir', warpRating: 1 }] });
  const un = R.cesserPouvoirSoutenu(s, { id: 'psy', pouvoirId: 'psychic-barrier' });
  assert.equal(dernier(un), 'Psyker cesse de soutenir Barrière psychique (p. 162).');
  proprete(dernier(un));
  const sansNom = R.cesserPouvoirSoutenu(s, { id: 'psy', pouvoirId: 'autre-pouvoir' });
  assert.doesNotMatch(dernier(sansNom), /autre-pouvoir/);
  assert.match(dernier(R.cesserPouvoirSoutenu(s, { id: 'psy' })), /cesse de soutenir tous ses pouvoirs/);
});

test('RV5-5 : relance du Rouleau consacré en attente — sans nom de fonction', () => {
  const reserve = reserveDe(profil('psy', { nom: 'Psyker', rouleauConsacre: true }));
  let s = R.composerRencontre(reserve, ['psy'], { zones: ZONES });
  s = R.commencerRound(s);
  s = modifier(s, 'psy', { chargeWarp: 3 });
  const p = R.purgerWarp(s, { id: 'psy', consecratedScroll: true }, desScriptes({ d100: [20, 1] }));
  assert.equal(p.enAttente?.type, 'relance-scroll', 'la purgation attend le choix du Rouleau consacré');
  assert.match(dernier(p), /relance du Rouleau consacré en attente \(p\. 95\)\.$/);
  assert.match(dernier(p), /Phénomènes psychiques|Périls du Warp/);
  assert.doesNotMatch(dernier(p), /relancerScroll|phenomenes/);
  proprete(dernier(p));
});

test('RV5-6 : exposition et test de seuil — libellés français accentués, sans nom de fonction', () => {
  const reserve = reserveDe(profil('acolyte', { nom: 'Acolyte' }));
  let s = R.composerRencontre(reserve, ['acolyte'], { zones: ZONES });
  s = R.commencerRound(s);
  s = modifier(s, 'acolyte', { corruption: 9 }); // seuil 9 (BFM 5 + BE 4) : +4 le dépasse
  const e = R.exposerCorruption(s, { id: 'acolyte', niveau: 'majeure' }, desScriptes({ d100: [99] }));
  const textes = e.journal.slice(-3).map(x => x.texte);
  assert.match(textes.find(t => /exposition/.test(t)), /exposition majeure à la Corruption/);
  const seuil = textes.find(t => /test de seuil/.test(t));
  assert.ok(seuil, 'le dépassement du seuil est signalé');
  assert.match(seuil, /test de seuil de Corruption à lancer \(p\. 221\)/);
  assert.doesNotMatch(seuil, /testerSeuilCorruption/);
  textes.forEach(proprete);
  const modere = R.exposerCorruption(s, { id: 'acolyte', niveau: 'moderee' }, desScriptes({ d100: [20] }));
  const lm = modere.journal.find(x => /exposition/.test(x.texte)).texte;
  assert.match(lm, /exposition modérée à la Corruption/);
  assert.doesNotMatch(lm, /moderee/);
  proprete(lm);
});

test('RV5-7 : options de règles — libellé français et page propre à chaque option, jamais true/false', () => {
  const reserve = reserveDe(profil('acolyte', { nom: 'Acolyte' }));
  const s = R.composerRencontre(reserve, ['acolyte'], { zones: ZONES });
  const attendu = {
    tirEnMelee: /Tir en mêlée activée \(p\. 314\)/,
    resistanceEtats: /Résistance aux états activée \(p\. 314\)/,
    possessionDemoniaque: /Possession démoniaque activée \(IGG p\. 79\)/,
    marquesPhysiquesChaos: /Marques physiques du Chaos activée \(IGG p\. 50\)/
  };
  for (const [cle, re] of Object.entries(attendu)) {
    const t = dernier(R.definirOptionsRegles(s, { [cle]: true }));
    assert.match(t, re, cle);
    assert.ok(!t.includes(cle), `l'identifiant ${cle} ne doit pas apparaître`);
    proprete(t);
    const off = dernier(R.definirOptionsRegles(s, { [cle]: false }));
    assert.match(off, /désactivée/);
    proprete(off);
  }
  const ini = dernier(R.initierPossession(s, { id: 'acolyte' }, desScriptes({})));
  assert.match(ini, /option « Possession démoniaque » inactive, IGG p\. 79/);
  proprete(ini);
  const lien = dernier(R.lierDemon(s, { roleDemon: 'troupe' }));
  assert.match(lien, /option « Possession démoniaque » éteinte/);
  assert.doesNotMatch(lien, /possessionDemoniaque/);
});

test("RV5-8 : élision « d'Acolyte » (voyelle ou h muet), « de Garde » sinon, et exorcisme", () => {
  assert.equal(R.de('Acolyte'), "d'Acolyte");
  assert.equal(R.de('Élu'), "d'Élu");
  assert.equal(R.de('Hôte de démon'), "d'Hôte de démon");
  assert.equal(R.de('Hérétique'), "d'Hérétique");
  assert.equal(R.de('Hurleur'), 'de Hurleur');
  assert.equal(R.de('Garde'), 'de Garde');
  assert.equal(R.de('Ganger 2'), 'de Ganger 2');
  const reserve = reserveDe(profil('acolyte', { nom: 'Acolyte' }));
  let s = R.composerRencontre(reserve, ['acolyte'], { zones: ZONES, optionsRegles: { possessionDemoniaque: true } });
  s = R.commencerRound(s);
  s = modifier(s, 'acolyte', { corruption: 30, possession: { actif: true, palier: 'marionnette', demonId: null } });
  const ex = R.exorciserDemon(s, { id: 'acolyte', progression: 1 }, desScriptes({ d100: [20] }));
  assert.match(dernier(ex), /^Exorcisme d'Acolyte /);
  proprete(dernier(ex));
});

test('RV5-9 : balayage — refus de possession en phrases, zone nommée', () => {
  const reserve = reserveDe(profil('acolyte', { nom: 'Acolyte' }));
  const s = R.commencerRound(R.composerRencontre(reserve, ['acolyte'], { zones: ZONES }));
  for (const fn of [
    st => R.resisterPossession(st, { id: 'acolyte' }, desScriptes({ d100: [20] })),
    st => R.dechainerDemon(st, { id: 'acolyte', choix: 'bonus-competence' }, desScriptes({ d100: [20] })),
    st => R.exorciserDemon(st, { id: 'acolyte' }, desScriptes({ d100: [20] }))
  ]) proprete(dernier(fn(s)));
  assert.match(dernier(R.exorciserDemon(s, { id: 'acolyte' }, desScriptes({ d100: [20] }))), /option « Possession démoniaque » inactive/);
  assert.match(dernier(R.definirTraitsZone(s, 'zone-2', [{ id: 'obscurite' }])), /Traits de la zone Zone 2 /);
});
