// Renforts en cours de rencontre (lot I32a, décision MJ 28/11) : `ajouterRenfort` compose le participant
// comme `composerRencontre` puis l'insère à son rang d'Initiative dans le round en cours (rang déjà
// dépassé : il agit au round suivant), comme le renfort « C27 » de Warhammer (js/core/store.js, lu pour
// le comportement). Aucune règle nouvelle : composition déléguée à composerRencontre, rang à trierOrdre (p. 198).
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import {
  composerRencontre, commencerRound, passerTour, ajouterRenfort,
  participant, acteurCourant
} from '../../../imperium/rencontre.js';
import { creerReserve, ajouterProfil } from '../../../imperium/profils.js';

/** Fournisseur de dés scriptés : aucun dé attendu ici (profils simples, pas d'état de début de tour). */
function desVides() {
  return {
    d100() { throw new RangeError('d100 inattendu'); },
    lancer(expression) {
      if (/^[+-]?\d+$/.test(String(expression).trim())) return Number(expression);
      throw new RangeError(`lancer inattendu (${expression})`);
    }
  };
}

const CARAC = { CC: 30, CT: 30, F: 30, E: 30, Ag: 30, Int: 30, Per: 30, FM: 30, Soc: 30 };

/** Réserve de test : un PJ très rapide, un PNJ moyen, deux PNJ lents. */
function reserveTest() {
  let r = creerReserve();
  r = ajouterProfil(r, { nom: 'Éclaireur', kind: 'PJ', camp: 'pj', carac: { ...CARAC }, competences: {}, armes: [], initiativeFixe: 90 });
  r = ajouterProfil(r, { nom: 'Chef de gang', kind: 'PNJ', role: 'chef', camp: 'ennemi', carac: { ...CARAC }, competences: {}, armes: [], initiativeFixe: 50 });
  r = ajouterProfil(r, { nom: 'Recrue', kind: 'PNJ', role: 'troupe', camp: 'ennemi', carac: { ...CARAC }, competences: {}, armes: [], initiativeFixe: 10 });
  r = ajouterProfil(r, { nom: 'Assassin', kind: 'PNJ', role: 'elite', camp: 'ennemi', carac: { ...CARAC }, competences: {}, armes: [], initiativeFixe: 80 });
  r = ajouterProfil(r, { nom: 'Tireur embusqué', kind: 'PNJ', role: 'elite', camp: 'ennemi', carac: { ...CARAC }, competences: {}, armes: [], initiativeFixe: 85 });
  return r;
}

const noms = s => s.ordre.map(id => participant(s, id).nom);

test('avant le round 1 : le renfort rejoint la rencontre, ordre encore vide', () => {
  const reserve = reserveTest();
  let s = composerRencontre(reserve, ['eclaireur', 'chef-de-gang']);
  s = ajouterRenfort(s, reserve, 'recrue', { n: 1 });
  assert.ok(participant(s, 'recrue'), 'participant ajouté');
  assert.equal(s.ordre.length, 0, 'pas d’ordre avant le round 1');
  assert.match(s.journal.at(-1).texte, /rejoint la rencontre/);
});

test('en round : un rang postérieur à l’acteur courant agit dans ce round, à sa place', () => {
  const reserve = reserveTest();
  let s = composerRencontre(reserve, ['eclaireur', 'chef-de-gang']);
  s = commencerRound(s, { des: desVides() }); // ordre : Éclaireur (90), Chef (50)
  assert.deepEqual(noms(s), ['Éclaireur', 'Chef de gang']);
  assert.equal(acteurCourant(s).id, 'eclaireur');
  // Assassin (Init 80) : rang entre les deux, après l’acteur courant -> inséré au milieu, ce round.
  s = ajouterRenfort(s, reserve, 'assassin', { n: 1 });
  assert.deepEqual(noms(s), ['Éclaireur', 'Assassin', 'Chef de gang']);
  assert.equal(s.indexTour, 0, 'acteur courant inchangé');
  assert.equal(acteurCourant(s).id, 'eclaireur');
  assert.match(s.journal.at(-1).texte, /renfort au round 1/);
  // Le round suivant, l’ordre re-trié (p. 198) conserve ce rang.
  s = passerTour(s, desVides());
  s = passerTour(s, desVides());
  s = passerTour(s, desVides());
  assert.equal(s.round, 2);
  assert.deepEqual(noms(s), ['Éclaireur', 'Assassin', 'Chef de gang']);
});

test('en round : un rang déjà dépassé attend le round suivant (acteur courant inchangé)', () => {
  const reserve = reserveTest();
  let s = composerRencontre(reserve, ['eclaireur', 'assassin', 'chef-de-gang']);
  s = commencerRound(s, { des: desVides() }); // ordre : Éclaireur, Assassin, Chef
  s = passerTour(s, desVides()); // acteur courant : Assassin (indexTour 1)
  assert.equal(acteurCourant(s).id, 'assassin');
  // Recrue (Init 10) : rang le plus faible, inséré en fin de piste -> agit encore ce round.
  s = ajouterRenfort(s, reserve, 'recrue', { n: 1 });
  assert.deepEqual(noms(s), ['Éclaireur', 'Assassin', 'Chef de gang', 'Recrue']);
  assert.equal(acteurCourant(s).id, 'assassin');
  // Un renfort rapide (Init 85) alors que l’acteur courant est Assassin (80) : rang déjà dépassé.
  let s2 = commencerRound(composerRencontre(reserve, ['eclaireur', 'assassin']), { des: desVides() });
  s2 = passerTour(s2, desVides());
  assert.equal(acteurCourant(s2).id, 'assassin');
  s2 = ajouterRenfort(s2, reserve, 'tireur-embusque', { n: 1 }); // Init 85 > 80 : rang avant l’acteur courant
  assert.equal(acteurCourant(s2).id, 'assassin', 'l’acteur courant ne change pas');
  const posRenfort = s2.ordre.indexOf('tireur-embusque');
  assert.ok(posRenfort < s2.indexTour, 'le renfort est placé avant l’index courant : il agit au round suivant');
  // Au round suivant, il est bien dans l’ordre re-trié, à son rang.
  s2 = passerTour(s2, desVides());
  s2 = passerTour(s2, desVides());
  assert.equal(s2.round, 2);
  assert.deepEqual(noms(s2), ['Éclaireur', 'Tireur embusqué', 'Assassin']);
});

test('plusieurs exemplaires de PNJ : nommage « -2 », « -3 » comme à la composition', () => {
  const reserve = reserveTest();
  let s = composerRencontre(reserve, ['eclaireur', 'recrue']);
  s = commencerRound(s, { des: desVides() });
  s = ajouterRenfort(s, reserve, 'recrue', { n: 2 });
  assert.ok(participant(s, 'recrue-2') && participant(s, 'recrue-3'), 'deux exemplaires ajoutés');
  assert.equal(participant(s, 'recrue-2').nom, 'Recrue 2');
  assert.ok(noms(s).includes('Recrue 2') && noms(s).includes('Recrue 3'));
});

test('un PJ ne peut pas être renforcé deux fois ; profil inconnu refusé', () => {
  const reserve = reserveTest();
  const s = composerRencontre(reserve, ['eclaireur', 'chef-de-gang']);
  assert.throws(() => ajouterRenfort(s, reserve, 'eclaireur', { n: 2 }), /qu’une fois/);
  assert.throws(() => ajouterRenfort(s, reserve, 'inconnu', { n: 1 }), /Profil introuvable/);
  assert.throws(() => ajouterRenfort(s, reserve, 'recrue', { zoneId: 'zone-x' }), /Zone inconnue/);
});

test('un vaincu resté dans la piste ne décale pas le rang du renfort (p. 198)', () => {
  const reserve = reserveTest();
  let s = composerRencontre(reserve, ['eclaireur', 'assassin', 'chef-de-gang']);
  s = commencerRound(s, { des: desVides() }); // Éclaireur 90, Assassin 80, Chef 50
  s = { ...s, participants: s.participants.map(p => p.id === 'assassin' ? { ...p, etat: 'vaincu' } : p) };
  // Recrue (Init 10) : dernière, après le Chef (50), même si l'Assassin vaincu reste dans la piste
  s = ajouterRenfort(s, reserve, 'recrue', { n: 1 });
  assert.deepEqual(noms(s), ['Éclaireur', 'Assassin', 'Chef de gang', 'Recrue']);
});

test('un PJ déjà en jeu ne peut pas entrer une seconde fois en renfort', () => {
  const reserve = reserveTest();
  let s = composerRencontre(reserve, ['eclaireur', 'chef-de-gang']);
  s = commencerRound(s, { des: desVides() });
  assert.throws(() => ajouterRenfort(s, reserve, 'eclaireur', { n: 1 }), /qu’une fois/);
});
