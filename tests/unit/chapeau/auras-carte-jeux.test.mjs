// Auras sur la carte (contrat §10.2) dans Ombre, Cthulhu et Imperium : l'aura se range sur le participant (`aurasCarte`) par l'action
// ordinaire de la séance (`seance.agir`, avec `rencontreAvecAuras`, exactement ce que fait `enregistrer` de chaque app.js) ; la
// liaison du jeu (`creerLiaisonCarte`) en fait un `mj.aura`. Séance réelle sur fake-indexeddb, faux canal.
import test from 'node:test';
import assert from 'node:assert/strict';
import { IDBFactory } from 'fake-indexeddb';
import * as Cthulhu from '../../../cthulhu/seance.js';
import * as Imperium from '../../../imperium/seance.js';
import * as Ombre from '../../../ombre/seance.js';
import * as C from '../../../cthulhu/rencontre.js';
import * as I from '../../../imperium/rencontre.js';
import * as O from '../../../ombre/rencontre.js';
import { creerLiaisonCarte as liaisonCthulhu } from '../../../cthulhu/projection-carte.js';
import { creerLiaisonCarte as liaisonImperium } from '../../../imperium/projection-carte.js';
import { creerLiaisonCarte as liaisonOmbre } from '../../../ombre/projection-carte.js';
import { MAP_LINK_VERSION } from '../../../js/core/map-link-protocol.js';
import { creerAura, aurasApresAjout, aurasApresFin, rencontreAvecAuras, lireAuras } from '../../../js/core/auras-carte.js';

const DES_OMBRE = { d20: () => 12, d6: () => 2, d3: () => 2, lancer: () => 3 };
const jeux = [
  { id: 'cthulhu', module: Cthulhu, liaison: liaisonCthulhu, profil: 'goule', composer: r => C.composerRencontre(r, ['goule', 'goule']), commencer: C.commencerRound,
    aRound: (r, n) => ({ ...r, round: n }) },
  { id: 'imperium', module: Imperium, liaison: liaisonImperium, profil: 'ganger', composer: r => I.composerRencontre(r, ['ganger', 'ganger']), commencer: I.commencerRound,
    aRound: (r, n) => ({ ...r, round: n }) },
  { id: 'ombre', module: Ombre, liaison: liaisonOmbre, profil: 'gobelin', composer: r => O.composerRencontre(r, [{ profilId: 'gobelin', nombre: 2 }]),
    commencer: r => O.commencerCombat(r, DES_OMBRE), aRound: (r, n) => ({ ...r, round: { ...r.round, numero: n } }) }
];
const json = x => JSON.parse(JSON.stringify(x));
const map = (type, payload = {}) => ({ v: MAP_LINK_VERSION, type, seq: 0, at: 0, from: 'map', payload });

for (const jeu of jeux) {
  /** Séance démarrée, rencontre composée et commencée, liaison branchée (comme brancherCarte de l'app), canal factice. */
  async function table(indexedDB = new IDBFactory()) {
    const seance = jeu.module.creerSeance({ indexedDB, stockage: null, maintenant: () => 1_700_000_000_000 });
    await seance.demarrer();
    if (!seance.etat.rencontre) {
      const rencontre = jeu.composer(seance.etat.reserve);
      assert.equal(seance.agir('composition', etat => ({ ...etat, rencontre })).change, true);
      assert.equal(seance.agir('round', etat => ({ ...etat, rencontre: jeu.commencer(etat.rencontre) })).change, true);
    }
    const envoyes = [];
    const lien = jeu.liaison({ channel: { postMessage: message => envoyes.push(structuredClone(message)), onmessage: null }, getEtat: () => seance.etat,
      now: () => 0, setTimer: () => 0, clearTimer: () => {} });
    envoyes.length = 0;
    const du = type => envoyes.filter(message => message.type === type);
    const porteur = () => seance.etat.rencontre.participants[0];
    /** Ce que fait `enregistrer` de l'app : une action de séance sur la rencontre. */
    const ranger = liste => seance.agir('aura-carte', etat => ({ ...etat, rencontre: rencontreAvecAuras(etat.rencontre, porteur().id, liste) }));
    const sync = () => { envoyes.length = 0; lien.refresh(); };
    return { seance, lien, envoyes, du, porteur, ranger, sync };
  }
  const aura = (extra = {}) => creerAura({ nom: 'Chant de séduction', rayon: '2,5', nature: 'zone', suit: true, ...extra }, { round: 1, id: () => 'aura-1' }).aura;

  test(`${jeu.id} · déclarer : le message part avec la ref du participant et l’aura est rangée sur lui`, async () => {
    const t = await table();
    const { change, erreur } = t.ranger(aurasApresAjout(t.porteur(), aura()));
    assert.deepEqual([change, erreur], [true, null]);
    t.sync();
    assert.deepEqual(t.du('mj.aura').map(message => message.payload), [{ auraId: 'aura-1', ref: `p:${t.porteur().id}`, label: 'Chant de séduction', radiusCells: 2.5, kind: 'zone' }]);
    assert.deepEqual(t.porteur().aurasCarte, [aura()]);
    assert.equal(t.seance.etat.rencontre.participants.length, 2);
    assert.equal(t.seance.etat.rencontre.participants[1].aurasCarte, undefined, 'l’autre participant n’est pas touché');
    t.seance.fermer();
  });

  test(`${jeu.id} · annuler fait partir mj.auraEnd, rétablir la repose ; finir par le MJ part aussi`, async () => {
    const t = await table();
    t.ranger(aurasApresAjout(t.porteur(), aura()));
    t.sync();
    assert.equal(t.seance.annuler(), true);
    t.sync();
    assert.deepEqual(t.du('mj.auraEnd').map(message => message.payload), [{ auraId: 'aura-1' }]);
    assert.equal(lireAuras(t.porteur()).length, 0);
    assert.equal(t.seance.retablir(), true);
    t.sync();
    assert.deepEqual(t.du('mj.aura').map(message => message.payload.auraId), ['aura-1']);
    t.ranger(aurasApresFin(t.porteur(), 'aura-1'));
    t.sync();
    assert.deepEqual(t.du('mj.auraEnd').map(message => message.payload), [{ auraId: 'aura-1' }]);
    t.seance.fermer();
  });

  test(`${jeu.id} · la durée suit le round de la rencontre, calculée à la lecture`, async () => {
    const t = await table();
    const courte = creerAura({ nom: 'Brume', rayon: '1', nature: 'zone', rounds: '1' }, { round: 1, id: () => 'brume' }).aura;
    t.ranger(aurasApresAjout(t.porteur(), courte));
    t.sync();
    assert.deepEqual(t.du('mj.aura').map(message => message.payload.auraId), ['brume']);
    t.seance.agir('round', etat => ({ ...etat, rencontre: jeu.aRound(etat.rencontre, 2) }));
    t.sync();
    assert.deepEqual(t.du('mj.auraEnd').map(message => message.payload), [{ auraId: 'brume' }]);
    assert.equal(t.porteur().aurasCarte.length, 1, 'rien n’est réécrit');
    assert.equal(t.seance.annuler(), true); // le changement de round est annulé : l’aura revient
    t.sync();
    assert.deepEqual(t.du('mj.aura').map(message => message.payload.auraId), ['brume']);
    t.seance.fermer();
  });

  test(`${jeu.id} · sauvegarder puis recharger : l’aura revient, l’instantané la porte`, async () => {
    const idb = new IDBFactory();
    const t = await table(idb);
    t.ranger(aurasApresAjout(t.porteur(), aura()));
    await t.seance.attendre();
    t.seance.fermer();
    const apres = await table(idb);
    assert.deepEqual(lireAuras(apres.porteur()), [aura()]);
    apres.lien.onMessage(map('map.hello'));
    assert.deepEqual(apres.du('mj.snapshot')[0].payload.auras.map(row => [row.auraId, row.ref, row.radiusCells]), [['aura-1', `p:${apres.porteur().id}`, 2.5]]);
    assert.equal(apres.du('mj.aura').length, 0);
    apres.seance.fermer();
  });

  test(`${jeu.id} · export puis import : le fichier garde l’aura et l’import ne la refuse pas`, async () => {
    const t = await table();
    t.ranger([...aurasApresAjout(t.porteur(), aura()), { illisible: true }]);
    const fichier = json(t.seance.exporter());
    assert.deepEqual(fichier.contenu.rencontre.participants[0].aurasCarte.map(row => row.id), ['aura-1', undefined]);
    const autre = await table();
    await autre.seance.importer(JSON.stringify(fichier));
    assert.equal(autre.porteur().aurasCarte.length, 2, 'l’entrée illisible reste telle quelle, jamais réécrite');
    assert.deepEqual(lireAuras(autre.porteur()), [aura()]);
    t.seance.fermer();
    autre.seance.fermer();
  });

  test(`${jeu.id} · terminer la rencontre : l’aura s’efface de la carte et rien n’est reporté sur la réserve`, async () => {
    const t = await table();
    // Un PJ porteur : le report de fin de rencontre lit les participants PJ.
    const id = t.porteur().id;
    t.seance.agir('pj', etat => ({ ...etat, rencontre: { ...etat.rencontre, participants: etat.rencontre.participants.map((p, i) => (i === 0 ? { ...p, kind: 'PJ', profilId: jeu.profil, journeeSan: null } : p)) } }));
    t.ranger(aurasApresAjout(t.porteur(), aura()));
    t.sync();
    assert.equal(t.porteur().id, id);
    const reserve = jeu.module === Ombre ? O.reporterSurReserve(t.seance.etat.reserve, t.seance.etat.rencontre)
      : jeu.module === Cthulhu ? C.reporterSurReserve(t.seance.etat.reserve, t.seance.etat.rencontre) : I.reporterSurReserve(t.seance.etat.reserve, t.seance.etat.rencontre);
    assert.doesNotMatch(JSON.stringify(reserve), /aurasCarte/);
    t.seance.agir('fin-rencontre', etat => ({ ...etat, reserve, rencontre: null }));
    t.sync();
    assert.deepEqual(t.du('mj.auraEnd').map(message => message.payload.auraId), ['aura-1']);
    assert.doesNotMatch(JSON.stringify(t.seance.etat), /aurasCarte/);
    t.seance.fermer();
  });
}
