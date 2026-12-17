// EV-01 : glossaire des termes de règle V5 et infobulles (survol, focus clavier). Faux DOM : aucun navigateur.
import test from 'node:test';
import assert from 'node:assert/strict';
import { V5_GLOSSAIRE, entreeSourcee, termeGlossaire } from '../../../js/data/v5-glossaire.js';
import { reperer, texteAvecTermes, decorerSelonNom, entreeQualite, elementQualite } from '../../../js/ui/glossaire-infobulles.js';
import { V5_CRIT_DATA } from '../../../js/data/v5-crits.js';

class El {
  constructor(tag) { Object.assign(this, { tagName: tag, children: [], attrs: {}, className: '', textContent: '' }); }
  setAttribute(key, value) { this.attrs[key] = String(value); }
  append(...items) { this.children.push(...items); }
}
const avecDom = work => {
  const ancien = globalThis.document;
  globalThis.document = { createElement: tag => new El(tag) };
  try { return work(); } finally { globalThis.document = ancien; }
};

test('toute entrée non vide a un livre et une page ; les entrées vides ne produisent rien', () => {
  for (const e of V5_GLOSSAIRE) {
    if (!e.resume.trim()) { assert.equal(termeGlossaire(e.noms[0]), null, `${e.id} vide`); continue; }
    assert.ok(e.livre && Number.isInteger(e.page) && e.page > 0, `${e.id} : livre et page`);
    assert.ok(entreeSourcee(e));
  }
  assert.ok(V5_GLOSSAIRE.filter(entreeSourcee).length >= 15);
  assert.equal(termeGlossaire('Blessé'), null);
  assert.equal(entreeSourcee({ livre: 'Livre de base V5', page: null, resume: 'Sans source' }), false);
  assert.equal(entreeSourcee({ livre: 'Livre de base V5', page: 180, resume: '' }), false);
});

test('les deux maladies des critiques renvoient à leur règle V5, y compris les variantes du suivi', () => {
  for (const [critique, id, page, noms] of [
    ['Blessure au ventre', 'blessure-purulente', 180, ['Blessure purulente', 'Plaie purulente', 'Plaies purulentes', 'Festering Wound']],
    ['Hémorragie interne', 'pourriture-du-sang', 179, ['Pourriture du sang', 'Blood Rot']]
  ]) {
    const { eff } = V5_CRIT_DATA.BODY.find(row => row.name === critique);
    const segments = reperer(eff);
    assert.equal(segments.map(s => s.texte).join(''), eff);
    assert.equal(segments.filter(s => s.entree?.id === id).length, 1, critique);
    for (const nom of noms) {
      const mentions = reperer('« ' + nom.toUpperCase() + ' »,').filter(s => s.entree);
      assert.equal(mentions.length, 1, nom);
      const { entree } = mentions[0];
      assert.deepEqual([entree.id, entree.livre, entree.page], [id, 'Livre de base V5', page]);
      assert.match(entree.resume, /1d10 jours/i);
      assert.match(entree.resume, /fièvre/i);
      assert.match(entree.resume, /malaise/i);
    }
  }
  assert.match(termeGlossaire('Blessure purulente').resume, /guérison/i);
  assert.match(termeGlossaire('Pourriture du sang').resume, /Endurance.*\+2 DR/);
  assert.match(termeGlossaire('Pourriture du sang').resume, /mort/i);
});

test('pages du livre : Suffocation et Noyade p. 169, États p. 185–187', () => {
  assert.equal(termeGlossaire('suffocation').page, 169);
  assert.equal(termeGlossaire('Noyade').page, 169);
  assert.equal(termeGlossaire('Sonné').page, 186);
  assert.equal(termeGlossaire('Surpris').page, 187);
  assert.equal(termeGlossaire('Enflammé').page, 185);
  assert.match(termeGlossaire('Hémorragique').resume, /Blessure/);
});

test('« Suffocation » est repéré dans un texte de critique ; un terme sans entrée ne l’est pas', () => {
  const souffle = V5_CRIT_DATA.BODY.find(row => row.name === 'Souffle coupé');
  const segments = reperer(souffle.eff);
  const trouves = segments.filter(s => s.entree).map(s => s.texte);
  assert.deepEqual(trouves, ['Suffocation']);
  assert.equal(segments.map(s => s.texte).join(''), souffle.eff);
  assert.ok(segments.every(s => !s.entree || s.entree.page === 169));
  assert.deepEqual(reperer('Lâcher l’objet ; Dextérité +2 DR.').filter(s => s.entree), []);
  assert.deepEqual(reperer('Insuffocation').filter(s => s.entree), []);
});

test('les États cités dans les critiques sont repérés, sans « Aveuglé 2 » tronqué', () => {
  const trouves = reperer('Sonné 1 pendant 1 Round et Souillé ; échec : À Terre ; amputation moyenne').filter(s => s.entree).map(s => s.texte);
  assert.deepEqual(trouves, ['Sonné', 'Souillé', 'À Terre', 'amputation']);
});

test('la pastille d’État porte l’infobulle (attribut et texte) et est focalisable', () => avecDom(() => {
  const pastille = decorerSelonNom(Object.assign(document.createElement('span'), { textContent: 'Sonné 2' }), 'Sonné');
  assert.match(pastille.className, /terme-regle/);
  assert.equal(pastille.attrs.tabindex, '0');
  const bulle = pastille.attrs['data-infobulle'];
  assert.ok(bulle.includes(termeGlossaire('Sonné').resume));
  assert.match(bulle, /Livre de base V5 p\. 186$/);
  assert.equal(pastille.attrs['aria-description'], bulle);
  assert.equal(pastille.textContent, 'Sonné 2');
  const inconnu = decorerSelonNom(Object.assign(document.createElement('span'), { textContent: 'Blessé' }), 'Blessé');
  assert.deepEqual([inconnu.className, inconnu.attrs], ['', {}]);
}));

test('texte avec termes : chaînes pour le texte ordinaire, span focalisable pour le terme', () => avecDom(() => {
  const noeuds = texteAvecTermes('Suffocation durant 1 Round.');
  assert.equal(noeuds.length, 2);
  assert.equal(noeuds[0].textContent, 'Suffocation');
  assert.equal(noeuds[0].attrs.tabindex, '0');
  assert.equal(noeuds[1], ' durant 1 Round.');
  assert.deepEqual(texteAvecTermes('Rien à signaler'), ['Rien à signaler']);
}));

test('qualités d’armes : effet et page lus dans le registre des mots-clés', () => avecDom(() => {
  const entree = entreeQualite({ id: 'a-enroulement' });
  assert.equal(entree.page, 305);
  assert.match(entree.livre, /Livre de base V5/);
  assert.match(entree.resume, /-1 DR/);
  const span = elementQualite('À Enroulement', { id: 'a-enroulement' }, { focalisable: false });
  assert.match(span.attrs['data-infobulle'], /p\. 305$/);
  assert.equal(span.attrs.tabindex, undefined);
  assert.equal(entreeQualite({ id: 'qualite-inconnue-xyz' }), null);
  assert.equal(elementQualite('Inconnue', { id: 'qualite-inconnue-xyz' }), 'Inconnue');
}));

test('EV-01 contre-vérification — Souillé : Désavantage aux Tests de Sociabilité seulement (V5 p. 185), rien sur les Plaies purulentes', () => {
  const e = termeGlossaire('Souillé');
  assert.ok(e && /Sociabilité/.test(e.resume), 'Souillé a son résumé sourcé');
  assert.doesNotMatch(e.resume, /purulent/i, 'aucune clause absente du livre');
});
