// Fin de rencontre : l'état du personnage (mort, Mourant, Inconscient, familier retiré du service) le suit d'une
// rencontre à l'autre et se corrige dans Préparer (Core p. 214-215 ; IPG p. 101) ; un familier, un Tech-thrall ou
// une monture liée gardent leur suivi ; « Terminer » nomme la Charge Warp, les pouvoirs soutenus et les Périls en
// attente qu'elle efface (Core p. 162, 163, 166).
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import {
  composerRencontre, reporterSurReserve, commencerRound, passerTour, attaquerMelee, participant,
  verifierEntretienImpayeFamilier, appliquerEtat
} from '../../../imperium/rencontre.js';
import { reserveDeDepart } from '../../../imperium/donnees-depart.js';
import { ajouterProfil, modifierProfil, normaliserProfil } from '../../../imperium/profils.js';
import { copierProfilPourReserve } from '../../../imperium/donnees/catalogue.js';
import { corrigerSuivi, effacesALaCloture } from '../../../imperium/seance.js';
import { participantsPourLaCarte } from '../../../imperium/projection-carte.js';
import { pageImperium, R } from '../audit-2112/page-imperium.helper.mjs';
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

const CARAC = { CC: 40, CT: 40, F: 37, E: 40, Ag: 40, Int: 40, Per: 40, FM: 51, Soc: 40 };
const ZONE = { zones: [{ id: 'z', nom: 'Z', traits: [] }] };
const avecEtat = (s, id, etat) => ({ ...s, participants: s.participants.map(p => (p.id === id ? { ...p, etat } : p)) });

/** Sœur Helza (scénario de rencontre.test.js) : 4 critiques non traitées, la 5e la rend Mourante, elle meurt en fin de round (p. 215). */
function helzaMorte() {
  const crit = { id: 'laceration', nom: 'Lacération', localisation: 'corps', severite: 3, traitementRequis: true, traitee: false, mortImmediate: false, blessure: null, page: 360 };
  const reserve = ajouterProfil(reserveDeDepart(), {
    id: 'helza', nom: 'Sœur Helza', kind: 'PJ', camp: 'pj', taille: 'moyenne', vitesse: 'normale', carac: { ...CARAC },
    competences: { Mêlée: 42, Endurance: 50 }, armure: 2, armes: ['epee'], resolution: 3, destinMax: 3,
    suivi: { blessures: 10, critiques: [crit, { ...crit }, { ...crit }, { ...crit }], destin: 3, destinBrule: 0, etats: [] }
  });
  const des = desScriptes({ d100: [45, 30], lancer: [['1d10', 8]] });
  let s = composerRencontre(reserve, ['helza', 'executeur'], { surprise: 'ennemi' });
  s = commencerRound(s);
  s = attaquerMelee(s, { id: 'executeur', cibleId: 'helza', armeId: 'electro-matraque' }, des);
  s = passerTour(s, des);
  return { reserve, s };
}

test('Un PJ mort en rencontre reste mort à la rencontre suivante (Core p. 215)', () => {
  const { reserve, s } = helzaMorte();
  assert.equal(participant(s, 'helza').etat, 'mort', 'préalable : elle meurt en fin de round');
  const apres = reporterSurReserve(reserve, s); // « Terminer la rencontre »
  assert.equal(apres.profils.find(p => p.id === 'helza').suivi.etat, 'mort');
  assert.equal(participant(composerRencontre(apres, ['helza', 'executeur']), 'helza').etat, 'mort');
});

test('Mourant et Inconscient à la clôture suivent le personnage ; fui et vaincu redeviennent actifs', () => {
  const reserve = ajouterProfil(reserveDeDepart(), { id: 'pj', nom: 'Pj', kind: 'PJ', camp: 'pj', carac: { ...CARAC }, competences: {}, armes: [] });
  const s = composerRencontre(reserve, ['pj', 'ganger']);
  for (const etat of ['mourant', 'inconscient']) {
    const apres = reporterSurReserve(reserve, avecEtat(s, 'pj', etat));
    assert.equal(composerRencontre(apres, ['pj']).participants[0].etat, etat);
  }
  for (const etat of ['fui', 'vaincu', 'actif']) {
    const apres = reporterSurReserve(reserve, avecEtat(s, 'pj', etat));
    assert.equal(apres.profils.find(p => p.id === 'pj').suivi.etat, undefined, `${etat} : rien d’écrit`);
    assert.equal(composerRencontre(apres, ['pj']).participants[0].etat, 'actif');
  }
});

test('Une donnée ancienne sans `etat` dans le suivi se lit « actif », sans réécriture', () => {
  const reserve = ajouterProfil(reserveDeDepart(), { id: 'pj', nom: 'Pj', kind: 'PJ', camp: 'pj', carac: { ...CARAC }, competences: {}, armes: [],
    suivi: { blessures: 2, critiques: [], destin: 3, destinBrule: 0, etats: [] } });
  assert.equal(composerRencontre(reserve, ['pj']).participants[0].etat, 'actif');
  assert.equal('etat' in reserve.profils.find(p => p.id === 'pj').suivi, false);
});

function rencontreAvecMastiff() {
  const reserve = copierProfilPourReserve('cyber-mastiff', reserveDeDepart()).reserve;
  const s = composerRencontre(reserve, ['cyber-mastiff', 'ganger']);
  return { reserve, s, id: s.participants.find(p => p.profilId === 'cyber-mastiff').id };
}

test('Familier retiré du service (3e échec d’entretien) : il ne revient pas actif (IPG p. 101)', () => {
  const { reserve, s, id } = rencontreAvecMastiff();
  const apresTest = verifierEntretienImpayeFamilier(s, { familierId: id, echecsConsecutifs: 2 }, desScriptes({ d100: [99] }));
  assert.equal(participant(apresTest, id).etat, 'retire-du-service', 'préalable : « removed from the character’s service »');
  const suivante = composerRencontre(reporterSurReserve(reserve, apresTest), ['cyber-mastiff']);
  assert.equal(suivante.participants[0].etat, 'retire-du-service');
});

test('Familier Exténué par l’entretien impayé : il le reste tant que l’entretien n’est pas payé (IPG p. 101)', () => {
  const { reserve, s, id } = rencontreAvecMastiff();
  const apresTest = verifierEntretienImpayeFamilier(s, { familierId: id, echecsConsecutifs: 0 }, desScriptes({ d100: [99] }));
  assert.ok(participant(apresTest, id).etats.some(e => e.id === 'extenue'), 'préalable : Exténué (mineur)');
  const suivante = composerRencontre(reporterSurReserve(reserve, apresTest), ['cyber-mastiff']);
  assert.ok(suivante.participants[0].etats.some(e => e.id === 'extenue'));
});

test('Tech-thrall et monture liée gardent blessures et conditions ; un PNJ du bestiaire repart neuf', () => {
  let reserve = reserveDeDepart();
  const pnj = (id, plus) => ({ id, nom: id, kind: 'PNJ', role: 'troupe', camp: 'pj', carac: { ...CARAC }, competences: {}, armes: [], resolution: 1, ...plus });
  reserve = ajouterProfil(reserve, pnj('thrall', { techThrall: true }));
  reserve = ajouterProfil(reserve, pnj('destrier', { montureLiee: true, taille: 'grande' }));
  let s = composerRencontre(reserve, ['thrall', 'destrier', 'ganger']);
  s = { ...s, participants: s.participants.map(p => ({ ...p, blessures: 3 })) };
  for (const id of ['thrall', 'destrier', 'ganger']) s = appliquerEtat(s, { id, etat: 'a-terre' });
  const apres = reporterSurReserve(reserve, s);
  const suivante = composerRencontre(apres, ['thrall', 'destrier', 'ganger']);
  for (const id of ['thrall', 'destrier']) {
    const p = participant(suivante, id);
    assert.deepEqual([p.blessures, p.etats.map(e => e.id)], [3, ['a-terre']], id);
  }
  const g = participant(suivante, 'ganger');
  assert.deepEqual([g.blessures, g.etats], [0, []], 'un modèle de bestiaire n’a pas de suivi');
  assert.equal(apres.profils.find(p => p.id === 'ganger').suivi, null);
  // normaliserProfil garde le suivi d'un PNJ attaché, et seulement le sien
  assert.equal(normaliserProfil({ kind: 'PNJ', techThrall: true, suivi: { blessures: 1 } }).suivi.blessures, 1);
  assert.equal(normaliserProfil({ kind: 'PNJ', suivi: { blessures: 1 } }).suivi, null);
});

test('Deux exemplaires d’un même familier : seul le premier porte et reçoit le suivi', () => {
  const reserve = copierProfilPourReserve('cyber-mastiff', reserveDeDepart()).reserve;
  let s = composerRencontre(reserve, ['cyber-mastiff', 'cyber-mastiff']);
  const [premier, second] = s.participants.map(p => p.id);
  s = { ...s, participants: s.participants.map(p => ({ ...p, blessures: p.id === premier ? 2 : 5 })) };
  const apres = reporterSurReserve(reserve, s);
  assert.equal(apres.profils.find(p => p.id === 'cyber-mastiff').suivi.blessures, 2);
  const suivante = composerRencontre(apres, ['cyber-mastiff', 'cyber-mastiff']);
  assert.deepEqual(suivante.participants.map(p => p.blessures), [2, 0], `${premier} / ${second}`);
});

test('corrigerSuivi : l’état revient à « actif », une condition est retirée, une ligne au journal', () => {
  const { reserve, s, id } = rencontreAvecMastiff();
  const apresTest = verifierEntretienImpayeFamilier(s, { familierId: id, echecsConsecutifs: 0 }, desScriptes({ d100: [99] }));
  const mort = { reserve: reporterSurReserve(reserve, avecEtat(apresTest, id, 'mort')), campagne: null };
  const corrige = corrigerSuivi(mort, 'cyber-mastiff', { etat: 'actif', retirer: ['extenue'] });
  const suivi = corrige.reserve.profils.find(p => p.id === 'cyber-mastiff').suivi;
  assert.equal('etat' in suivi, false, 'actif = champ absent');
  assert.deepEqual(suivi.etats, []);
  assert.deepEqual(corrige.campagne.journal.at(-1), { type: 'suivi-corrige', persoId: 'cyber-mastiff', etat: 'Mort → Actif', etatsRetires: 'Exténué' });
  assert.equal(composerRencontre(corrige.reserve, ['cyber-mastiff']).participants[0].etat, 'actif');
  assert.throws(() => corrigerSuivi(mort, 'cyber-mastiff', { etat: 'zombie' }), /État inconnu/);
});

test('corrigerSuivi : un Inconscient ramené à « Actif » perd aussi la condition (p. 357)', () => {
  const { reserve, s, id } = rencontreAvecMastiff();
  const inconscient = avecEtat(s, id, 'inconscient');
  const fin = { ...inconscient, participants: inconscient.participants.map(p => (p.id === id ? { ...p, etats: [{ id: 'inconscient', niveau: 'mineur' }] } : p)) };
  const corrige = corrigerSuivi({ reserve: reporterSurReserve(reserve, fin), campagne: null }, 'cyber-mastiff', { etat: 'actif' });
  assert.deepEqual(corrige.reserve.profils.find(p => p.id === 'cyber-mastiff').suivi.etats, []);
});

test('La carte montre un PJ hors scène avec l’état de son suivi', () => {
  const { reserve, s } = helzaMorte();
  const apres = reporterSurReserve(reserve, s);
  assert.equal(participantsPourLaCarte({ reserve: apres, rencontre: null }).find(p => p.id === 'helza').etat, 'mort');
});

// --- Écran Préparer et « Terminer la rencontre » ---

const ligne = (page, id) => page.$(`tr[data-profil="${id}"]`).textContent.replace(/\s+/g, ' ');
const blocSuivi = (page, id) => [...page.doc.querySelectorAll(`tr[data-profil="${id}"] details.corriger-suivi`)].find(d => d.textContent.includes('Corriger le suivi'));

test('Préparer dit qu’un PJ est mort ; « Corriger le suivi » le ramène, annulable par ↶', async () => {
  const page = await pageImperium({ rencontre: false });
  page.seance.agir('prep', etat => {
    const r = avecEtat(R.composerRencontre(etat.reserve, ['alix', 'boris'], ZONE), 'alix', 'mort');
    return { ...etat, reserve: R.reporterSurReserve(etat.reserve, r) };
  }, null);
  page.clic('[data-onglet="preparer"]');
  assert.match(ligne(page, 'alix'), /Mort \(rencontre précédente/);
  assert.doesNotMatch(ligne(page, 'boris'), /Mort \(rencontre/);
  const bloc = blocSuivi(page, 'alix');
  assert.equal(bloc.querySelector('[data-suivi="etat"]').value, 'mort');
  bloc.querySelector('[data-suivi="etat"]').value = 'actif';
  page.clic(bloc.querySelector('[data-action="corriger-suivi"]'));
  assert.doesNotMatch(ligne(page, 'alix'), /Mort \(rencontre/, page.message());
  page.clic('[data-onglet="campagne"]');
  assert.match(page.doc.querySelectorAll('#journal-campagne li').at(-1).textContent, /Suivi corrigé — personnage : Alix · état Mort → Actif/);
  page.seance.annuler();
  assert.equal(page.seance.etat.reserve.profils.find(p => p.id === 'alix').suivi.etat, 'mort');
});

test('Préparer montre le suivi d’un familier (état et conditions) et permet de retirer Exténué', async () => {
  const page = await pageImperium({ rencontre: false });
  page.seance.agir('prep', etat => {
    const reserve = copierProfilPourReserve('cyber-mastiff', etat.reserve).reserve;
    return { ...etat, reserve: modifierProfil(reserve, 'cyber-mastiff', { suivi: { blessures: 1, critiques: [], etats: [{ id: 'extenue', niveau: 'mineur' }] } }) };
  }, null);
  page.clic('[data-onglet="preparer"]');
  assert.match(ligne(page, 'cyber-mastiff'), /Blessures 1\/\d+ · Critiques 0\/\d+ · Corruption 0 · Exténué/);
  assert.doesNotMatch(ligne(page, 'cyber-mastiff'), /Corriger le Destin/, 'pas de Destin pour un familier');
  const bloc = blocSuivi(page, 'cyber-mastiff');
  bloc.querySelector('[data-suivi-retirer="extenue"]').checked = true;
  page.clic(bloc.querySelector('[data-action="corriger-suivi"]'));
  assert.deepEqual(page.seance.etat.reserve.profils.find(p => p.id === 'cyber-mastiff').suivi.etats, [], page.message());
});

test('« Terminer » nomme la Charge Warp, les pouvoirs soutenus et les Périls en attente avant de les effacer (Core p. 162, 163, 166)', async () => {
  const page = await pageImperium();
  assert.deepEqual(effacesALaCloture(page.seance.etat.rencontre), []);
  page.seance.agir('psy', etat => ({ ...etat, rencontre: { ...etat.rencontre, participants: etat.rencontre.participants.map(p => (p.id === 'alix'
    ? { ...p, chargeWarp: 4, pouvoirsSoutenus: [{ id: 'bouclier', nom: 'Bouclier psychique' }], perilsEnAttente: { excedent: 1 } } : p)) } }), null);
  page.clic('[data-onglet="jouer"]');
  const bouton = page.$('[data-action="terminer-rencontre"]');
  page.clic(bouton);
  assert.ok(page.seance.etat.rencontre, 'premier clic : rien n’est effacé');
  assert.equal(bouton.textContent, 'Confirmer la fin');
  assert.match(page.message(), /Alix : Charge Warp 4, pouvoir\(s\) soutenu\(s\) Bouclier psychique, Périls du Warp en attente/);
  assert.match(page.message(), /p\. 162, 163, 166/);
  page.clic(bouton);
  assert.equal(page.seance.etat.rencontre, null, 'second clic : la rencontre est terminée');
  page.seance.annuler();
  assert.equal(page.seance.etat.rencontre.participants.find(p => p.id === 'alix').chargeWarp, 4, '↶ rend la rencontre');
});

test('« Terminer » sans Charge, soutien ni Périls : un seul clic, comme avant', async () => {
  const page = await pageImperium();
  page.clic('[data-onglet="jouer"]');
  page.clic('[data-action="terminer-rencontre"]');
  assert.equal(page.seance.etat.rencontre, null);
});
