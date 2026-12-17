import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

test('activation du service worker · préserver les caches des autres applications de la même origine', async () => {
  const script = readFileSync(new URL('../../../sw.js', import.meta.url), 'utf8');
  const evenements = {};
  const noms = new Set(['wfrp-cache-v0.0.1', 'autre-application', 'wfrp-archives']);
  const self = { addEventListener(type, fn) { evenements[type] = fn; }, clients: { claim() {} } };
  const caches = { keys: async () => [...noms], delete: async nom => noms.delete(nom) };
  const courant = runInNewContext(script + '\nCACHE_NAME', { self, caches });
  noms.add(courant);
  let attente;
  evenements.activate({ waitUntil(p) { attente = p; } });
  await attente;
  assert.deepEqual([...noms], ['autre-application', 'wfrp-archives', courant]);
});
