import { test } from 'node:test';
import assert from 'node:assert/strict';
import { IDBFactory } from 'fake-indexeddb';
import { createPersistence, MAX_RESTORE_POINTS } from '../../../js/core/persistence.js';
import { creerSeance as cthulhu } from '../../../cthulhu/seance.js';
import { creerSeance as imperium } from '../../../imperium/seance.js';
import { creerSeance as ombre } from '../../../ombre/seance.js';

for (const [jeu, creer] of Object.entries({ cthulhu, imperium, ombre })) {
  function banc(t) {
    const indexedDB = new IDBFactory();
    const p = createPersistence({ indexedDB, dbName: 'outil-mj-' + jeu + '-v1', contextId: 'local' });
    t.after(() => p.close());
    const ouvrir = () => {
      const s = creer({ indexedDB, stockage: null });
      t.after(() => s.fermer());
      return s;
    };
    const s = ouvrir();
    const fichier = JSON.stringify(s.exporter());
    const v1 = { ...s.exporter().contenu, version: 1 };
    const future = { version: 2, champInconnu: [jeu, 17], historique: { past: [{ type: 'témoin' }] } };
    return { p, s, ouvrir, fichier, v1, future };
  }
  const modifier = s => s.agir('modification', e => ({
    ...e, reserve: { ...e.reserve, profils: e.reserve.profils.slice(1) }
  }));
  test(jeu + ' · ouverture sur une version future, aucune écriture ni rotation, travail exportable', async t => {
    const { p, s, ouvrir, fichier, v1, future } = banc(t);
    await p.saveAtomic({ state: future, restore: { reason: 'avant', state: v1 } });
    const points = await p.listRestorePoints();
    await assert.rejects(s.demarrer(), /version plus récente/i);
    assert.equal(s.etatSauvegarde().disponible, false);
    assert.equal(s.etatSauvegarde().modifiee, false);
    assert.deepEqual(await p.load(), future);
    for (let i = 0; i <= MAX_RESTORE_POINTS; i++) await assert.rejects(s.effacer());
    await assert.rejects(s.restaurer(points[0].id));
    await s.importer(fichier);
    assert.ok(modifier(s).change);
    const modifie = s.exporter().contenu;
    assert.ok(s.annuler());
    assert.ok(s.retablir());
    await s.attendre();
    assert.deepEqual(s.exporter().contenu, modifie);
    assert.equal(s.etatSauvegarde().modifiee, true);
    await assert.rejects(s.importer(fichier));
    await assert.rejects(ouvrir().demarrer(), /version plus récente/i);
    assert.deepEqual(await p.load(), future);
    assert.deepEqual(await p.listRestorePoints(), points);
    // Un lecteur compatible peut ensuite reprendre une v1 replacée par le banc de test.
    await p.saveAtomic({ state: v1 });
    assert.equal(await ouvrir().demarrer(), 'reprise');
  });

  test(jeu + ' · un onglet déjà ouvert ne remplace pas un état plus récent', async t => {
    const { p, s, fichier, v1, future } = banc(t);
    await s.demarrer();
    await p.saveAtomic({ state: future, restore: { reason: 'avant', state: v1 } });
    const points = await p.listRestorePoints();
    await assert.rejects(s.effacer());
    await assert.rejects(s.restaurer(points[0].id));
    await assert.rejects(s.importer(fichier));
    assert.ok(modifier(s).change);
    await s.attendre();
    assert.match(s.etatSauvegarde().erreur.message, /version plus récente/i);
    assert.equal(s.etatSauvegarde().modifiee, true);
    assert.ok(s.annuler());
    assert.ok(s.retablir());
    await s.attendre();
    assert.deepEqual(await p.load(), future);
    assert.deepEqual(await p.listRestorePoints(), points);
  });

  test(jeu + ' · une v1 abîmée conserve sa récupération habituelle', async t => {
    const { p, s } = banc(t);
    const abime = { version: 1, reserve: { profils: 'invalide' } };
    await p.saveAtomic({ state: abime });
    assert.equal(await s.demarrer(), 'illisible');
    const [point] = await p.listRestorePoints();
    assert.equal(point.reason, 'illisible');
    assert.deepEqual(point.state, abime);
    assert.equal((await p.load()).version, 1);
    assert.equal(s.etatSauvegarde().disponible, true);
  });
}
