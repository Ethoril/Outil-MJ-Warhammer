// Synchronisation des trois jeux entre postes (docs/specs/synchro-jeux/spec.md) : vraies séances, vrai enregistrement local
// (fake-indexeddb), compte simulé en mémoire. Chaque « poste » a sa propre base.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { IDBFactory, IDBObjectStore } from 'fake-indexeddb';
import { creerSynchroJeu, encoderEtat, decoderEtat, plusRecente } from '../../../js/core/synchro-jeux.js';
import * as Cthulhu from '../../../cthulhu/seance.js';
import * as Imperium from '../../../imperium/seance.js';
import * as Ombre from '../../../ombre/seance.js';
import * as C from '../../../cthulhu/rencontre.js';
import * as I from '../../../imperium/rencontre.js';
import * as O from '../../../ombre/rencontre.js';

const JEUX = {
  cthulhu: { module: Cthulhu, composer: r => C.composerRencontre(r, ['goule']) },
  imperium: { module: Imperium, composer: r => I.composerRencontre(r, ['ganger']) },
  ombre: { module: Ombre, composer: r => O.composerRencontre(r, [{ profilId: 'gobelin' }]) }
};
const json = x => JSON.parse(JSON.stringify(x));
const pause = (ms = 0) => new Promise(r => setTimeout(r, ms));
async function jusqua(condition, quoi) {
  for (let i = 0; i < 400; i++) { if (condition()) return; await pause(5); }
  assert.fail(`délai dépassé : ${quoi}`);
}

/** Compte en ligne : un document, une transaction comme celle de Firebase (d'abord une supposition, puis la vraie valeur). */
function compte() {
  const c = { document: null, postes: new Set(), ecritures: 0, refus: false };
  c.diffuser = () => { for (const p of c.postes) if (p.ouverte) { p.vu = JSON.stringify(c.document); p.surDocument(json(c.document)); } };
  c.poser = document => { c.document = document; c.diffuser(); };
  return c;
}
function depotDe(c, poste) {
  const attentes = [];
  const lien = { ouverte: poste.enLigne !== false, surDocument() {} };
  poste.couper = () => { lien.ouverte = false; lien.surConnexion(false); };
  poste.rebrancher = () => { lien.ouverte = true; lien.surConnexion(true); if (JSON.stringify(c.document) !== lien.vu) lien.surDocument(json(c.document)); for (const f of attentes.splice(0)) f(); };
  return {
    observer({ surDocument, surConnexion, surErreur }) {
      Object.assign(lien, { surDocument, surConnexion });
      if (c.refus) { surErreur(Object.assign(new Error('permission_denied at /jeux-v1'), { code: 'PERMISSION_DENIED' })); return () => {}; }
      c.postes.add(lien);
      if (lien.ouverte) { lien.vu = JSON.stringify(c.document); surConnexion(true); surDocument(json(c.document)); } else surConnexion(false);
      return () => c.postes.delete(lien);
    },
    async transaction(fn) {
      if (!lien.ouverte) await new Promise(r => attentes.push(r));
      await pause();
      if (poste.panne) { const e = poste.panne; poste.panne = null; throw e; }
      fn(null); // supposition sans lecture, rejetée par le serveur
      const propose = fn(json(c.document));
      if (propose === undefined) return { ecrit: false, document: json(c.document) };
      if (c.document) assert.equal(propose.revision, c.document.revision + 1, 'la règle exige la révision suivante');
      c.ecritures++;
      c.poser(json(propose));
      if (poste.accusePerdu) { poste.accusePerdu = false; throw new Error('disconnect'); }
      return { ecrit: true, document: json(propose) };
    }
  };
}

let horloge = 1_700_000_000_000;
async function poste(c, jeu, { idb = new IDBFactory(), uid = 'david', enLigne = true, avant = null, minuterie = globalThis, outil } = {}) {
  const p = { idb, enLigne, conflits: [], receptions: 0, etats: [] };
  p.seance = JEUX[jeu].module.creerSeance({ indexedDB: idb, stockage: null, maintenant: () => ++horloge });
  await p.seance.demarrer().catch(e => { p.sansBase = e; });
  avant?.(p);
  p.synchro = creerSynchroJeu({ uid, port: p.seance.synchro, depot: depotDe(c, p), delai: 1, minuterie, outil, maintenant: () => ++horloge,
    surEtat: e => p.etats.push(e.code), surConflit: x => p.conflits.push(x), surReception: () => p.receptions++ });
  p.synchro.demarrer();
  p.code = () => p.synchro.etat.code;
  p.jouer = () => p.seance.agir('rencontre', e => ({ ...e, rencontre: JEUX[jeu].composer(e.reserve) }));
  p.ranger = () => p.seance.agir('ranger', e => ({ ...e, rencontre: null }));
  p.retirer = n => p.seance.agir('retirer', e => ({ ...e, reserve: { ...e.reserve, profils: e.reserve.profils.slice(n) } }));
  p.contenu = () => json(p.seance.exporter().contenu);
  p.fermer = async () => { p.synchro.fermer(); await p.seance.attendre(); p.seance.fermer(); };
  p.repos = () => jusqua(() => p.code() === 'a-jour', `poste à jour (${p.code()}, ${p.synchro.etat.erreur?.message})`);
  return p;
}
const raisons = async p => (await p.seance.versions()).map(v => v.reason).sort();

test('encodage : aller-retour d’un contenu avec accents, valeurs nulles, listes vides et grands nombres', async () => {
  const contenu = { a: null, b: [], c: { 0: 'é', 1: '☠' }, n: 2 ** 53, t: 'x'.repeat(200_000) };
  const texte = await encoderEtat(contenu);
  assert.ok(texte.startsWith('gz:') && texte.length < 5_000);
  assert.deepEqual(await decoderEtat(texte), contenu);
  assert.deepEqual(await decoderEtat('js:{"a":[]}'), { a: [] });
  await assert.rejects(decoderEtat('zz:1'));
  await assert.rejects(decoderEtat(undefined));
});

for (const jeu of Object.keys(JEUX)) {
  test(`${jeu} · une action passe d’un poste à l’autre et à un poste neuf, sans question ni version précédente`, async () => {
    const c = compte();
    const a = await poste(c, jeu), b = await poste(c, jeu);
    await a.repos(); await b.repos();
    assert.equal(c.document, null, 'un poste neuf n’envoie rien tant que rien n’a été fait');
    assert.equal(a.jouer().change, true);
    await jusqua(() => b.receptions === 1, 'réception par B');
    await a.repos(); await b.repos();
    assert.deepEqual(b.contenu(), a.contenu());
    assert.ok(b.contenu().rencontre);
    assert.equal(b.seance.peutAnnuler(), false);
    assert.equal(a.seance.peutAnnuler(), true, 'l’annulation reste au poste qui a agi');
    const n = await poste(c, jeu);
    await jusqua(() => n.receptions === 1, 'réception par C'); await n.repos();
    assert.deepEqual(n.contenu(), a.contenu());
    assert.equal(c.ecritures, 1, 'recevoir ne renvoie rien');
    // dans l'autre sens, puis annulation
    b.retirer(1);
    await jusqua(() => a.receptions === 1, 'réception par A');
    assert.deepEqual(a.contenu(), b.contenu());
    await b.repos();
    assert.equal(b.seance.annuler(), true);
    await jusqua(() => a.receptions === 2, 'annulation reçue par A');
    assert.deepEqual(a.contenu(), b.contenu());
    for (const p of [a, b, n]) { assert.deepEqual(p.conflits, []); assert.deepEqual(await raisons(p), []); await p.fermer(); }
    // la réception est bien enregistrée sur le poste
    const relu = JEUX[jeu].module.creerSeance({ indexedDB: a.idb, stockage: null });
    assert.equal(await relu.demarrer(), 'reprise');
    assert.deepEqual(json(relu.exporter().contenu), b.contenu());
    relu.fermer();
  });
}

test('hors ligne : le travail continue et part au retour du réseau, en un seul envoi final à jour', async () => {
  const c = compte();
  const a = await poste(c, 'imperium'), b = await poste(c, 'imperium');
  await a.repos();
  a.couper();
  assert.equal(a.code(), 'hors-ligne');
  a.jouer(); await pause(20); a.retirer(1); await pause(20);
  assert.equal(a.code(), 'hors-ligne');
  assert.equal(c.document, null);
  a.rebrancher();
  await a.repos();
  await jusqua(() => JSON.stringify(b.contenu()) === JSON.stringify(a.contenu()), 'B rattrape A');
  assert.deepEqual(b.conflits, []);
  await a.fermer(); await b.fermer();
});

test('hors ligne puis page fermée : l’envoi part à la réouverture', async () => {
  const c = compte();
  const a = await poste(c, 'cthulhu');
  a.jouer(); await a.repos();
  a.couper(); a.retirer(1); await a.fermer();
  const a2 = await poste(c, 'cthulhu', { idb: a.idb });
  await jusqua(() => c.ecritures === 2, 'envoi à la réouverture');
  await a2.repos();
  assert.deepEqual(a2.conflits, []);
  const b = await poste(c, 'cthulhu');
  await jusqua(() => b.receptions === 1, 'réception par B');
  assert.deepEqual(b.contenu(), a2.contenu());
  await a2.fermer(); await b.fermer();
});

test('réouverture sans rien de nouveau : aucun envoi, aucune question ; en retard : réception sans question', async () => {
  const c = compte();
  const a = await poste(c, 'imperium'), b = await poste(c, 'imperium');
  a.jouer(); await a.repos(); await jusqua(() => b.receptions === 1, 'B'); await b.repos(); await b.fermer();
  const b2 = await poste(c, 'imperium', { idb: b.idb });
  await b2.repos(); await pause(20);
  assert.equal(c.ecritures, 1); assert.equal(b2.receptions, 0);
  await b2.fermer();
  a.retirer(1); await a.repos();
  const b3 = await poste(c, 'imperium', { idb: b.idb });
  await jusqua(() => b3.receptions === 1, 'rattrapage'); await b3.repos();
  assert.deepEqual(b3.contenu(), a.contenu()); assert.deepEqual(b3.conflits, []);
  await a.fermer(); await b3.fermer();
});

async function enConflit(jeu = 'imperium') {
  const c = compte();
  const a = await poste(c, jeu), b = await poste(c, jeu);
  a.jouer(); await a.repos(); await jusqua(() => b.receptions === 1, 'B'); await b.repos();
  b.couper(); b.retirer(1);
  a.retirer(2); await a.repos();
  const enLigne = json(c.document);
  b.rebrancher();
  await jusqua(() => b.synchro.conflit, 'conflit sur B');
  return { c, a, b, enLigne };
}

test('conflit : la question s’ouvre, rien n’est écrasé tant que le MJ n’a pas répondu', async () => {
  const { c, a, b, enLigne } = await enConflit();
  const mienne = b.contenu();
  assert.equal(b.code(), 'choix');
  assert.equal(b.synchro.conflit.premiere, false);
  assert.equal(b.synchro.conflit.local.bilan.profils, mienne.reserve.profils.length);
  assert.equal(b.synchro.conflit.enLigne.bilan.profils, a.contenu().reserve.profils.length);
  assert.ok(b.synchro.conflit.local.date > 0 && b.synchro.conflit.enLigne.date > 0);
  b.ranger(); await pause(30);
  assert.deepEqual(c.document, enLigne);
  c.diffuser(); await pause(20);
  assert.equal(b.conflits.length, 1, 'un avis répété ne rouvre pas la question');
  assert.equal(b.contenu().rencontre, null, 'le MJ peut continuer à jouer');
  assert.equal(b.code(), 'choix');
  await b.synchro.pousser(); assert.deepEqual(c.document, enLigne);
  // fermer sans répondre : la question revient
  await b.fermer();
  const b2 = await poste(c, 'imperium', { idb: b.idb });
  await jusqua(() => b2.synchro.conflit, 'question de nouveau posée');
  assert.deepEqual(c.document, enLigne);
  await a.fermer(); await b2.fermer();
});

test('conflit · garder ce poste : envoyé aux autres, la version du compte reste restaurable ici', async () => {
  const { a, b } = await enConflit();
  const mienne = b.contenu(), autre = a.contenu();
  assert.equal(await b.synchro.resoudre('ici', 'autre-id'), false);
  assert.equal(await b.synchro.resoudre('ici', b.synchro.conflit.id), true);
  await b.repos();
  await jusqua(() => a.receptions >= 1 && JSON.stringify(a.contenu()) === JSON.stringify(mienne), 'A reçoit B');
  assert.deepEqual(b.contenu(), mienne);
  assert.equal(b.seance.peutAnnuler(), true);
  assert.deepEqual(await raisons(b), ['autre-poste']);
  assert.equal(b.conflits.at(-1), null);
  await b.seance.restaurer((await b.seance.versions())[0].id);
  assert.deepEqual(b.contenu(), autre);
  await b.repos(); await jusqua(() => JSON.stringify(a.contenu()) === JSON.stringify(autre), 'la restauration part aussi');
  await a.fermer(); await b.fermer();
});

test('conflit · prendre l’autre poste : la séance d’ici reste restaurable, rien n’est renvoyé', async () => {
  const { c, a, b, enLigne } = await enConflit('cthulhu');
  const mienne = b.contenu();
  assert.equal(await b.synchro.resoudre('ailleurs', b.synchro.conflit.id), true);
  await b.repos();
  assert.deepEqual(b.contenu(), a.contenu());
  assert.deepEqual(c.document, enLigne);
  assert.deepEqual(await raisons(b), ['avant-synchro']);
  await b.seance.restaurer((await b.seance.versions())[0].id);
  assert.deepEqual(b.contenu(), mienne);
  await a.fermer(); await b.fermer();
});

test('conflit · l’autre poste change encore pendant la question : la question se met à jour', async () => {
  const { a, b } = await enConflit();
  const premier = b.synchro.conflit.id;
  a.ranger(); await a.repos();
  await jusqua(() => b.synchro.conflit?.id !== premier, 'nouvelle question');
  assert.equal(await b.synchro.resoudre('ailleurs', premier), false, 'une réponse à l’ancienne question ne fait rien');
  assert.equal(b.synchro.conflit.enLigne.bilan.rencontre, false);
  await b.synchro.resoudre('ailleurs', b.synchro.conflit.id); await b.repos();
  assert.deepEqual(b.contenu(), a.contenu());
  await a.fermer(); await b.fermer();
});

test('première connexion : deux postes déjà remplis → question ; identiques → aucune', async () => {
  const c = compte();
  const a = await poste(c, 'imperium', { avant: p => p.seance.agir('x', e => ({ ...e, rencontre: JEUX.imperium.composer(e.reserve) })) });
  await jusqua(() => c.ecritures === 1, 'le premier poste rempli envoie'); await a.repos();
  const b = await poste(c, 'imperium', { avant: p => p.seance.agir('x', e => ({ ...e, reserve: { ...e.reserve, profils: e.reserve.profils.slice(1) } })) });
  await jusqua(() => b.synchro.conflit, 'question');
  assert.equal(b.synchro.conflit.premiere, true);
  assert.equal(c.ecritures, 1);
  const memes = await poste(c, 'imperium', { avant: p => { p.attendu = p.seance.importer(JSON.stringify(a.seance.exporter())); } });
  await memes.attendu; await memes.repos();
  assert.deepEqual(memes.conflits, []); assert.equal(memes.receptions, 0); assert.equal(c.ecritures, 1);
  for (const p of [a, b, memes]) await p.fermer();
});

test('séance enregistrée avant la synchronisation (sans jeton ni curseur) : envoyée telle quelle au compte vide', async () => {
  const idb = new IDBFactory();
  const vieux = Imperium.creerSeance({ indexedDB: idb, stockage: null });
  await vieux.demarrer(); vieux.agir('x', e => ({ ...e, rencontre: JEUX.imperium.composer(e.reserve) })); await vieux.attendre(); vieux.fermer();
  const { createPersistence } = await import('../../../js/core/persistence.js');
  const base = createPersistence({ indexedDB: idb, dbName: 'outil-mj-imperium-v1', contextId: 'local' });
  const { modification, ...etat } = await base.load();
  assert.ok(modification.jeton);
  await base.clearContext(); await base.saveAtomic({ state: etat }); base.close();
  const c = compte();
  const a = await poste(c, 'imperium', { idb });
  await jusqua(() => c.ecritures === 1, 'envoi'); await a.repos(); await a.fermer();
  const a2 = await poste(c, 'imperium', { idb });
  await a2.repos(); await pause(20);
  assert.equal(c.ecritures, 1, 'pas de second envoi à la réouverture');
  await a2.fermer();
});

test('accusé perdu : l’envoi est reconnu au retour, sans question ni perte', async () => {
  const c = compte();
  const a = await poste(c, 'cthulhu');
  await a.repos();
  a.accusePerdu = true; a.jouer();
  await jusqua(() => c.ecritures === 1, 'écrit'); a.retirer(1);
  await jusqua(() => c.ecritures === 2, 'la suite part'); await a.repos();
  assert.deepEqual(a.conflits, []);
  assert.deepEqual(json(a.seance.synchro.lire(await decoderEtat(c.document.etat))), a.contenu());
  await a.fermer();
});

test('poste arrêté entre l’envoi et l’enregistrement de l’accusé : même contenu, aucune question', async () => {
  const c = compte();
  const a = await poste(c, 'imperium');
  await a.repos();
  a.seance.synchro.poserCurseur = () => new Promise(() => {}); // le poste s'éteint ici
  a.jouer(); await jusqua(() => c.ecritures === 1, 'écrit'); await a.fermer();
  const a2 = await poste(c, 'imperium', { idb: a.idb });
  await a2.repos();
  assert.deepEqual(a2.conflits, []); assert.equal(c.ecritures, 1);
  await a2.fermer();
});

test('enregistrement local en panne après l’envoi : à la réouverture, question au lieu d’écraser', async () => {
  const c = compte();
  const a = await poste(c, 'imperium');
  a.jouer(); await a.repos(); await a.seance.attendre();
  // copie de la base au moment où elle cesse d'enregistrer, puis une action envoyée au compte seulement
  const { createPersistence } = await import('../../../js/core/persistence.js');
  const ouvrir = () => createPersistence({ indexedDB: a.idb, dbName: 'outil-mj-imperium-v1', contextId: 'local' });
  const base = ouvrir(); const etat = await base.load(), session = await base.readSession();
  a.retirer(1); await a.repos(); await a.fermer();
  await base.saveAtomic({ state: { ...etat, rencontre: null, modification: { jeton: 'autre', le: 1 } }, session }); base.close();
  const avant = json(c.document);
  const a2 = await poste(c, 'imperium', { idb: a.idb });
  await jusqua(() => a2.synchro.conflit, 'question');
  assert.deepEqual(c.document, avant);
  await a2.fermer();
});

test('format plus récent en ligne : ni lu ni écrasé, même après une action', async () => {
  const c = compte();
  c.document = { revision: 3, version: 99, ecriture: 'futur', date: 1, etat: 'zz:' };
  const a = await poste(c, 'ombre');
  await jusqua(() => a.code() === 'version', 'version');
  a.jouer(); await pause(30);
  assert.equal(a.code(), 'version'); assert.equal(c.document.ecriture, 'futur'); assert.deepEqual(a.conflits, []);
  await a.fermer();
});

for (const [cas, abime] of [['texte abîmé', { revision: 3, version: 1, ecriture: 'x', date: 1, etat: 'gz:%%%' }],
  ['contenu refusé par le jeu', { revision: 3, version: 1, ecriture: 'x', date: 1, etat: 'js:{"reserve":3}' }],
  ['document sans identifiant', { revision: 3 }]]) {
  test(`séance en ligne illisible (${cas}) : jamais écrasée sans accord, remplacée après`, async () => {
    const c = compte(); c.document = abime;
    const a = await poste(c, 'imperium');
    a.jouer();
    await jusqua(() => a.synchro.conflit, 'question'); await pause(20);
    assert.equal(a.synchro.conflit.illisible, true);
    assert.deepEqual(c.document, abime);
    assert.equal(await a.synchro.resoudre('ailleurs', a.synchro.conflit.id), false);
    assert.equal(await a.synchro.resoudre('ici', a.synchro.conflit.id), true);
    await a.repos();
    assert.equal(c.document.revision, 4);
    assert.deepEqual(json(a.seance.synchro.lire(await decoderEtat(c.document.etat))), a.contenu());
    await a.fermer();
  });
}

test('serveur qui refuse : le jeu continue sur le poste et le dit', async () => {
  const c = compte(); c.refus = true;
  const a = await poste(c, 'cthulhu');
  assert.equal(a.code(), 'refus');
  a.jouer(); await a.seance.attendre();
  assert.equal(a.code(), 'refus'); assert.equal(a.seance.etatSauvegarde().modifiee, false);
  await a.fermer();
});

test('envoi en échec passager : retenté, sans rien perdre', async () => {
  const c = compte();
  const a = await poste(c, 'cthulhu');
  await a.repos();
  a.panne = new Error('maxretry'); a.jouer();
  await jusqua(() => a.etats.includes('erreur'), 'erreur dite');
  await a.synchro.pousser(); await a.repos();
  assert.equal(c.ecritures, 1);
  await a.fermer();
});

test('autre compte sur le même poste : le point commun de l’ancien compte ne compte pas', async () => {
  const c1 = compte(), c2 = compte();
  const a = await poste(c1, 'imperium'); a.jouer(); await a.repos(); await a.fermer();
  const autre = await poste(c2, 'imperium'); autre.retirer(1); await autre.repos(); await autre.fermer();
  const avant = json(c2.document);
  const a2 = await poste(c2, 'imperium', { idb: a.idb, uid: 'autre' });
  await jusqua(() => a2.synchro.conflit, 'question');
  assert.deepEqual(c2.document, avant);
  await a2.fermer();
});

test('import et effacement partent aussi vers les autres postes', async () => {
  const c = compte();
  const a = await poste(c, 'imperium'), b = await poste(c, 'imperium');
  a.jouer(); await a.repos(); await jusqua(() => b.receptions === 1, 'B');
  const fichier = JSON.stringify(a.seance.exporter());
  await a.seance.effacer(); await a.repos();
  await jusqua(() => b.contenu().rencontre === null, 'effacement reçu');
  await a.seance.importer(fichier); await a.repos();
  await jusqua(() => b.contenu().rencontre !== null, 'import reçu');
  assert.deepEqual(b.conflits, []);
  await a.fermer(); await b.fermer();
});

test('sans enregistrement local : le poste reçoit et envoie, et ne propose pas d’écraser sans garder l’autre version', async () => {
  const c = compte();
  const a = await poste(c, 'imperium'); a.jouer(); await a.repos();
  const b = await poste(c, 'imperium', { idb: null });
  assert.ok(b.sansBase);
  await jusqua(() => b.receptions === 1, 'réception en mémoire'); await b.repos();
  assert.deepEqual(b.contenu(), a.contenu());
  assert.equal(b.seance.etatSauvegarde().modifiee, false);
  b.retirer(1); await jusqua(() => a.receptions === 1, 'A reçoit'); await b.repos();
  b.couper(); b.retirer(1); a.ranger(); await a.repos(); b.rebrancher();
  await jusqua(() => b.synchro.conflit, 'question');
  await assert.rejects(b.synchro.resoudre('ici', b.synchro.conflit.id), /point de restauration/);
  assert.equal(b.code(), 'choix');
  await a.fermer(); await b.fermer();
});

test('une action pendant l’envoi part à la suite', async () => {
  const c = compte();
  const a = await poste(c, 'cthulhu');
  await a.repos();
  a.jouer(); await jusqua(() => a.code() === 'envoi', 'envoi'); a.synchro.pousser(); a.retirer(1);
  await jusqua(() => c.document && a.code() === 'a-jour', 'fini');
  assert.deepEqual(json(a.seance.synchro.lire(await decoderEtat(c.document.etat))), a.contenu());
  await a.fermer();
});

test('envoi en échec : nouvel essai tout seul, de plus en plus espacé, et aussitôt au retour du réseau', async () => {
  const c = compte(), attentes = [];
  const minuterie = { setTimeout: (f, ms) => { attentes.push(ms); return setTimeout(f, ms > 1000 && attentes.filter(x => x > 1000).length < 5 ? 1 : ms); }, clearTimeout };
  const a = await poste(c, 'cthulhu', { minuterie });
  await a.repos();
  Object.defineProperty(a, 'panne', { get: () => (c.ecritures ? null : a.casse ? new Error('maxretry') : null), set() {} });
  a.casse = true; a.jouer();
  await jusqua(() => attentes.filter(x => x > 1000).length === 5, 'cinq essais');
  assert.deepEqual(attentes.filter(x => x > 1000), [5000, 15000, 60000, 60000, 60000]);
  a.casse = false; a.couper(); a.rebrancher();
  await a.repos();
  assert.equal(c.ecritures, 1);
  await a.fermer();
});

test('avis en retard sur un ancien envoi : ignoré, ni retour en arrière ni question', async () => {
  const c = compte();
  const a = await poste(c, 'cthulhu');
  a.jouer(); await a.repos(); const ancien = json(c.document);
  a.retirer(1); await a.repos(); const contenu = a.contenu();
  for (const p of c.postes) p.surDocument(ancien);
  await pause(30);
  assert.deepEqual(a.contenu(), contenu); assert.equal(a.receptions, 0); assert.deepEqual(a.conflits, []);
  await a.fermer();
});

test('séance retirée du compte à la main : le poste la remet', async () => {
  const c = compte();
  const a = await poste(c, 'imperium');
  a.jouer(); await a.repos();
  c.poser(null);
  await jusqua(() => c.ecritures === 2, 'remise en ligne'); await a.repos();
  assert.deepEqual(a.conflits, []);
  await a.fermer();
});

test('même contenu écrit dans un autre ordre : aucune question', async () => {
  const c = compte();
  const inverser = v => (Array.isArray(v) ? v.map(inverser) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).reverse().map(([k, x]) => [k, inverser(x)])) : v);
  const a = await poste(c, 'cthulhu', { avant: p => {
    p.seance.agir('x', e => ({ ...e, rencontre: JEUX.cthulhu.composer(e.reserve) }));
    c.document = { revision: 4, version: 1, ecriture: 'z', date: 1, etat: 'js:' + JSON.stringify(inverser(p.seance.synchro.contenu())) };
  } });
  await a.repos();
  assert.deepEqual(a.conflits, []); assert.equal(c.ecritures, 0);
  await a.fermer();
});

test('deux onglets du même poste, l’un resté hors ligne : à la réouverture, question au lieu d’écraser', async () => {
  const c = compte();
  const t1 = await poste(c, 'imperium'); t1.jouer(); await t1.repos();
  const t2 = await poste(c, 'imperium', { idb: t1.idb }); await t2.repos();
  t2.couper();
  t1.retirer(1); await t1.repos(); await t1.seance.attendre();
  t2.retirer(3); await t2.seance.attendre(); // enregistre par-dessus, sans connaître le dernier envoi de l'autre onglet
  const avant = json(c.document);
  await t2.fermer(); await t1.fermer();
  const t3 = await poste(c, 'imperium', { idb: t1.idb });
  await jusqua(() => t3.synchro.conflit, 'question');
  assert.deepEqual(c.document, avant);
  await t3.fermer();
});

test('poste fermé juste après une réception, puis l’autre continue : rattrapage sans question', async () => {
  const c = compte();
  const a = await poste(c, 'imperium'), b = await poste(c, 'imperium');
  a.jouer(); await a.repos(); await jusqua(() => b.receptions === 1, 'B'); await b.repos(); await b.fermer();
  a.retirer(1); await a.repos();
  const b2 = await poste(c, 'imperium', { idb: b.idb });
  await jusqua(() => b2.receptions === 1 || b2.synchro.conflit, 'réouverture');
  assert.deepEqual(b2.conflits, []); assert.deepEqual(b2.contenu(), a.contenu());
  await a.fermer(); await b2.fermer();
});

// --- Première contre-vérification du 23/12/2026 ---

test('onglet dormant : il ne recouvre pas le travail non envoyé d’un autre onglet du poste, la question se pose', async () => {
  const c = compte();
  const t1 = await poste(c, 'imperium'); t1.jouer(); await t1.repos();
  const t2 = await poste(c, 'imperium', { idb: t1.idb }); await t2.repos();
  const b = await poste(c, 'imperium'); await jusqua(() => b.receptions === 1, 'B'); await b.repos();
  t1.couper(); t2.couper();
  t1.retirer(1); const travail = t1.contenu(); await t1.fermer();
  b.retirer(3); await b.repos();
  t2.rebrancher();
  await jusqua(() => t2.synchro.conflit, 'question');
  assert.deepEqual(t2.contenu(), travail, 'l’onglet a repris le travail de l’autre');
  assert.equal(t2.seance.peutAnnuler(), true);
  await t2.synchro.resoudre('ailleurs', t2.synchro.conflit.id); await t2.repos();
  assert.deepEqual(t2.contenu(), b.contenu());
  assert.deepEqual(await raisons(t2), ['avant-synchro']);
  await t2.fermer(); await b.fermer();
});

test('deux onglets ouverts et en ligne : une action de l’un passe à l’autre, et l’accusé ne recouvre rien', async () => {
  const c = compte();
  const t1 = await poste(c, 'cthulhu'), t2 = await poste(c, 'cthulhu', { idb: t1.idb });
  await t1.repos(); await t2.repos();
  t1.jouer(); await t1.repos();
  await jusqua(() => JSON.stringify(t2.contenu()) === JSON.stringify(t1.contenu()), 'T2 suit'); await t2.repos();
  t2.retirer(1); await t2.repos();
  await jusqua(() => JSON.stringify(t2.contenu()) === JSON.stringify(t1.contenu()), 'T1 suit');
  for (const t of [t1, t2]) { assert.deepEqual(t.conflits, []); await t.fermer(); }
  assert.equal(c.ecritures, 2);
});

test('accusé d’un onglet arrivé après l’enregistrement d’un autre : la séance de l’autre reste sur le poste', async () => {
  const idb = new IDBFactory();
  const un = Imperium.creerSeance({ indexedDB: idb, stockage: null }), deux = Imperium.creerSeance({ indexedDB: idb, stockage: null });
  await un.demarrer(); await deux.demarrer();
  deux.agir('x', e => ({ ...e, reserve: { ...e.reserve, profils: e.reserve.profils.slice(2) } })); await deux.attendre();
  await un.synchro.poserCurseur({ uid: 'david', ecriture: 'k', revision: 1, jeton: un.synchro.modification().jeton });
  assert.equal(un.etatSauvegarde().erreur, null);
  const relu = Imperium.creerSeance({ indexedDB: idb, stockage: null }); await relu.demarrer();
  assert.deepEqual(json(relu.exporter().contenu), json(deux.exporter().contenu));
  assert.equal(relu.synchro.curseur(), null);
  for (const s of [un, deux, relu]) s.fermer();
});

test('sans enregistrement local : un import après une réception est refusé au lieu d’effacer la séance du compte', async () => {
  const c = compte();
  const a = await poste(c, 'imperium'); a.jouer(); await a.repos();
  const b = await poste(c, 'imperium', { idb: null });
  await jusqua(() => b.receptions === 1, 'réception'); await b.repos();
  const avant = json(c.document), fichier = b.seance.exporter();
  await assert.rejects(b.seance.importer(JSON.stringify({ ...fichier, contenu: { ...fichier.contenu, rencontre: null } })), /depuis un autre poste/);
  await pause(20); assert.deepEqual(c.document, avant);
  await a.fermer(); await b.fermer();
});

for (const choix of ['ici', 'ailleurs']) {
  test(`sans enregistrement local, conflit (${choix}) : la version écartée se télécharge, puis le choix aboutit`, async () => {
    const c = compte();
    const a = await poste(c, 'imperium'); a.jouer(); await a.repos();
    const b = await poste(c, 'imperium', { idb: null });
    await jusqua(() => b.receptions === 1, 'réception'); await b.repos();
    b.couper(); b.retirer(1); a.ranger(); await a.repos(); b.rebrancher();
    await jusqua(() => b.synchro.conflit, 'question');
    const deA = a.contenu(), deB = b.contenu(), { id } = b.synchro.conflit;
    await assert.rejects(b.synchro.resoudre(choix, id), /point de restauration/);
    assert.equal(b.synchro.conflit.id, id);
    assert.deepEqual(json(b.synchro.fichierEcarte(choix).contenu), choix === 'ici' ? deA : deB);
    assert.equal(await b.synchro.resoudre(choix, id, { sansCopie: true }), true);
    await b.repos();
    assert.deepEqual(b.contenu(), choix === 'ici' ? deB : deA);
    await jusqua(() => JSON.stringify(a.contenu()) === JSON.stringify(b.contenu()), 'A suit');
    await a.fermer(); await b.fermer();
  });
}

test('outil plus récent en ligne : l’ancien ne lit ni n’écrit ; le même ou un plus ancien, si', async () => {
  assert.equal(plusRecente('4.14.0', '4.9.9'), true);
  assert.equal(plusRecente('4.9.9', '4.14.0'), false);
  assert.equal(plusRecente('4.14.0', '4.14.0'), false);
  assert.equal(plusRecente(undefined, '4.14.0'), false);
  const c = compte();
  const a = await poste(c, 'cthulhu', { outil: '4.15.0' }), b = await poste(c, 'cthulhu', { outil: '4.14.0' });
  a.jouer(); await a.repos();
  await jusqua(() => b.code() === 'version', 'version');
  const avant = json(c.document);
  b.retirer(1); await pause(30); b.couper(); b.rebrancher(); await pause(10);
  assert.equal(b.code(), 'version'); assert.deepEqual(c.document, avant); assert.equal(b.receptions, 0);
  await b.fermer();
  // l'outil mis à jour : la question se pose alors, rien n'a été perdu
  const b2 = await poste(c, 'cthulhu', { idb: b.idb, outil: '4.15.0' });
  await jusqua(() => b2.synchro.conflit, 'question');
  const n = await poste(c, 'cthulhu', { outil: '4.16.0' }); await jusqua(() => n.receptions === 1, 'plus récent : lit');
  for (const p of [a, b2, n]) await p.fermer();
});

test('page fermée avant l’accusé, puis l’autre poste continue : rattrapage sans question', async () => {
  const c = compte();
  const a = await poste(c, 'imperium');
  await a.repos();
  a.seance.synchro.poserCurseur = () => new Promise(() => {});
  a.jouer(); await jusqua(() => c.ecritures === 1, 'écrit'); await a.fermer();
  const b = await poste(c, 'imperium'); await jusqua(() => b.receptions === 1, 'B'); await b.repos();
  b.retirer(1); await b.repos(); b.retirer(1); await b.repos();
  const a2 = await poste(c, 'imperium', { idb: a.idb });
  await jusqua(() => a2.receptions === 1 || a2.synchro.conflit, 'A rattrape'); await a2.repos();
  assert.deepEqual(a2.conflits, []); assert.deepEqual(a2.contenu(), b.contenu());
  await a2.fermer(); await b.fermer();
});

test('coupure pendant un conflit : l’état reste « choix », la question reste accessible', async () => {
  const { a, b } = await enConflit();
  const passage = b.synchro.pousser(); b.couper(); b.rebrancher(); await passage; await b.synchro.pousser();
  assert.equal(b.code(), 'choix'); assert.ok(b.synchro.conflit);
  b.couper(); assert.equal(b.code(), 'choix');
  await a.fermer(); await b.fermer();
});

test('navigateur sans décompression : le dit, sans déclarer la séance illisible ni proposer de l’écraser', async () => {
  const c = compte();
  const a = await poste(c, 'cthulhu'); a.jouer(); await a.repos(); await a.fermer();
  const avant = json(c.document), garde = globalThis.DecompressionStream;
  delete globalThis.DecompressionStream;
  try {
    const b = await poste(c, 'cthulhu'); b.retirer(1); await pause(30);
    assert.equal(b.code(), 'navigateur'); assert.deepEqual(b.conflits, []); assert.deepEqual(c.document, avant);
    await b.fermer();
  } finally { globalThis.DecompressionStream = garde; }
});

test('hors ligne sans rien à envoyer : rien n’est annoncé en attente', async () => {
  const c = compte();
  const a = await poste(c, 'cthulhu'); a.jouer(); await a.repos();
  a.couper(); assert.equal(a.synchro.etat.enAttente, false);
  a.retirer(1); assert.equal(a.synchro.etat.enAttente, true);
  await a.fermer();
});

test('séance trop récente puis remplacée par une lisible : la synchronisation reprend toute seule', async () => {
  const c = compte();
  const a = await poste(c, 'cthulhu', { outil: '4.14.0' }); a.jouer(); await a.repos();
  const lisible = json(c.document);
  c.poser({ ...lisible, revision: 2, ecriture: 'futur', outil: '9.0.0' });
  await jusqua(() => a.code() === 'version', 'version');
  c.poser({ ...lisible, revision: 3, ecriture: 'suite' });
  await a.repos();
  await a.fermer();
});

for (const choix of ['ici', 'ailleurs']) {
  test(`deux onglets hors ligne et un conflit (${choix}) : ce que l’autre onglet avait enregistré reste restaurable`, async () => {
    const c = compte();
    const t1 = await poste(c, 'imperium'); t1.jouer(); await t1.repos();
    const t2 = await poste(c, 'imperium', { idb: t1.idb }); await t2.repos();
    const b = await poste(c, 'imperium'); await jusqua(() => b.receptions === 1, 'B'); await b.repos();
    t1.couper(); t2.couper();
    t2.retirer(1); await t2.seance.attendre();
    t1.retirer(4); const deT1 = t1.contenu(); await t1.fermer();
    b.ranger(); await b.repos(); t2.rebrancher();
    await jusqua(() => t2.synchro.conflit, 'question');
    await t2.synchro.resoudre(choix, t2.synchro.conflit.id); await t2.repos();
    assert.deepEqual(await raisons(t2), ['autre-onglet', choix === 'ici' ? 'autre-poste' : 'avant-synchro']);
    await t2.seance.restaurer((await t2.seance.versions()).find(v => v.reason === 'autre-onglet').id);
    assert.deepEqual(t2.contenu(), deT1);
    await t2.fermer(); await b.fermer();
  });
}

test('onglet dormant en retard sur une réception de l’autre onglet : rattrapage sans question', async () => {
  const c = compte();
  const t1 = await poste(c, 'imperium'); t1.jouer(); await t1.repos();
  const t2 = await poste(c, 'imperium', { idb: t1.idb }); await t2.repos();
  const b = await poste(c, 'imperium'); await jusqua(() => b.receptions === 1, 'B'); await b.repos();
  t2.couper();
  b.retirer(1); await b.repos(); await jusqua(() => t1.receptions === 1, 'T1 reçoit'); await t1.repos(); await t1.fermer();
  b.retirer(1); await b.repos();
  t2.rebrancher();
  await jusqua(() => t2.synchro.conflit || JSON.stringify(t2.contenu()) === JSON.stringify(b.contenu()), 'T2 rattrape');
  assert.deepEqual(t2.conflits, []); await t2.repos();
  await t2.fermer(); await b.fermer();
});

// --- Seconde contre-vérification ---

test('séance retirée du compte puis recréée ailleurs pendant une coupure : question, sans boucle d’envoi', async () => {
  const c = compte();
  const a = await poste(c, 'cthulhu'); a.jouer(); await a.repos(); a.ranger(); await a.repos(); a.jouer(); await a.repos();
  a.couper(); c.document = null;
  const b = await poste(c, 'cthulhu'); b.retirer(1); await b.repos();
  assert.equal(c.document.revision, 1);
  a.retirer(2); const avant = json(c.document);
  a.rebrancher();
  await jusqua(() => a.synchro.conflit, 'question'); await pause(30);
  assert.deepEqual(c.document, avant);
  await a.fermer(); await b.fermer();
});

test('même cas sans action du poste : il reçoit la nouvelle séance', async () => {
  const c = compte();
  const a = await poste(c, 'cthulhu'); a.jouer(); await a.repos(); a.ranger(); await a.repos();
  a.couper(); c.document = null;
  const b = await poste(c, 'cthulhu'); b.retirer(1); await b.repos();
  a.rebrancher();
  await jusqua(() => a.receptions === 1, 'réception');
  assert.deepEqual(a.contenu(), b.contenu());
  await a.fermer(); await b.fermer();
});

const { createPersistence } = await import('../../../js/core/persistence.js');
const baseImperium = idb => createPersistence({ indexedDB: idb, dbName: 'outil-mj-imperium-v1', contextId: 'local' });

test('onglet resté sur un outil d’avant la synchronisation (sans jeton) : son travail n’est pas recouvert', async () => {
  const c = compte();
  const a = await poste(c, 'imperium'), b = await poste(c, 'imperium');
  a.jouer(); await a.repos(); await jusqua(() => b.receptions === 1, 'B'); await b.repos();
  const base = baseImperium(a.idb), { modification, ...ancien } = await base.load();
  await base.saveAtomic({ state: { ...ancien, reserve: { ...ancien.reserve, profils: ancien.reserve.profils.slice(4) } } }); base.close();
  b.retirer(1); await b.repos();
  await jusqua(() => a.synchro.conflit, 'question');
  assert.equal(a.contenu().reserve.profils.length, ancien.reserve.profils.length - 4);
  await a.fermer(); await b.fermer();
});

function casserEcritures(idb, combien) {
  const vraie = IDBObjectStore.prototype.put; let reste = combien;
  IDBObjectStore.prototype.put = function (...args) { if (reste > 0 && this.name === 'contexts') { reste--; throw new DOMException('plein', 'QuotaExceededError'); } return vraie.apply(this, args); };
  return () => { IDBObjectStore.prototype.put = vraie; };
}

test('écriture locale ratée une fois : l’accusé la répare', async () => {
  const c = compte();
  const a = await poste(c, 'imperium'); await a.repos();
  const reparer = casserEcritures(a.idb, 1);
  try { a.jouer(); await a.repos(); await a.seance.attendre(); } finally { reparer(); }
  assert.equal(a.seance.etatSauvegarde().erreur, null); assert.equal(a.seance.etatSauvegarde().modifiee, false);
  const base = baseImperium(a.idb); assert.ok((await base.load()).rencontre); base.close();
  await a.fermer();
});

test('base locale pleine : « prendre celle du compte » aboutit en mémoire après l’accord, et l’erreur reste dite', async () => {
  const { a, b } = await enConflit();
  await b.seance.attendre();
  const reparer = casserEcritures(b.idb, Infinity), { id } = b.synchro.conflit;
  try {
    await assert.rejects(b.synchro.resoudre('ailleurs', id), { code: 'sans-copie' });
    assert.equal(await b.synchro.resoudre('ailleurs', id, { sansCopie: true }), true);
    await b.repos();
    assert.deepEqual(b.contenu(), a.contenu());
    assert.ok(b.seance.etatSauvegarde().erreur); assert.equal(b.seance.etatSauvegarde().modifiee, true);
  } finally { reparer(); }
  await a.fermer(); await b.fermer();
});

test('poste neuf ouvert hors ligne : rien n’est annoncé en attente', async () => {
  const c = compte();
  const a = await poste(c, 'ombre', { enLigne: false });
  assert.equal(a.code(), 'hors-ligne'); assert.equal(a.synchro.etat.enAttente, false);
  a.retirer(1); assert.equal(a.synchro.etat.enAttente, true);
  await a.fermer();
});

test('avis en retard d’une séance venue d’un autre poste : pas de retour en arrière', async () => {
  const c = compte();
  const a = await poste(c, 'cthulhu'), b = await poste(c, 'cthulhu');
  b.jouer(); await b.repos(); await jusqua(() => a.receptions === 1, 'première'); const ancien = json(c.document);
  b.retirer(1); await b.repos(); await jusqua(() => a.receptions === 2, 'seconde'); await a.repos();
  for (const p of c.postes) p.surDocument(ancien);
  await pause(30);
  assert.equal(a.receptions, 2); assert.deepEqual(a.contenu(), b.contenu());
  await a.fermer(); await b.fermer();
});

for (const jeu of Object.keys(JEUX)) {
  test(`${jeu} · une action faite pendant qu’une séance arrive du compte est gardée : la question se pose, rien n’est perdu`, async () => {
    const c = compte();
    const a = await poste(c, jeu); a.jouer(); await a.repos();
    const pendant = {};
    const b = await poste(c, jeu, { avant(p) {
      const recevoir = p.seance.synchro.recevoir;
      p.seance.synchro.recevoir = (...args) => { const r = recevoir(...args); pendant.agir?.(); pendant.agir = null; return r; };
    } });
    await jusqua(() => b.receptions === 1, 'B à jour'); await b.repos();
    let resultat;
    pendant.agir = () => { resultat = b.retirer(1); };
    a.ranger(); await a.repos();
    await jusqua(() => resultat, 'action de B pendant la réception');
    assert.equal(resultat.change, true, 'l’action n’est pas refusée');
    await jusqua(() => b.synchro.conflit, 'question sur B');
    assert.ok(!b.etats.includes('erreur'), 'la réception interrompue ne s’affiche pas comme une panne');
    const deB = b.contenu();
    assert.ok(deB.rencontre, 'B montre encore sa séance, avec son action');
    assert.equal(deB.reserve.profils.length, a.contenu().reserve.profils.length - 1);
    // La séance de B est bien celle enregistrée sur le poste.
    await b.seance.attendre();
    const relu = JEUX[jeu].module.creerSeance({ indexedDB: b.idb, stockage: null });
    await relu.demarrer(); assert.deepEqual(json(relu.exporter().contenu), deB); relu.fermer();
    await b.synchro.resoudre('ici', b.synchro.conflit.id); await b.repos(); await jusqua(() => a.receptions === 1, 'choix de B reçu par A'); await a.repos();
    assert.deepEqual(a.contenu(), deB);
    // « ↶ » au même moment : même règle.
    let annule;
    pendant.agir = () => { annule = b.seance.annuler(); };
    a.retirer(1); await a.repos();
    await jusqua(() => annule !== undefined, '« ↶ » de B pendant la réception');
    assert.equal(annule, true);
    await jusqua(() => b.synchro.conflit, 'question après « ↶ »');
    await a.fermer(); await b.fermer();
  });
}
