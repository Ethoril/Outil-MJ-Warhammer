// Auras sur la carte (contrat de liaison §10.2) : moteur pur `js/core/auras-carte.js`.
import test, { describe } from 'node:test';
import assert from 'node:assert/strict';
import {
  creerAura, lireAuras, auraEnCours, aurasEnCours, payloadsDesAuras, aurasApresAjout, aurasApresFin, rencontreAvecAuras,
  texteDureeAura, libelleNatureAura, lireRayon, roundLu, dernierRoundDeLAura
} from '../../../js/core/auras-carte.js';

const cree = (saisie, options = { round: 3, id: () => 'a1' }) => creerAura({ nom: 'Brume', rayon: '4', nature: 'zone', ...saisie }, options);
const aura = (extra = {}) => ({ id: 'a1', nom: 'Brume', rayonM: 4, nature: 'zone', obscures: null, suit: true, depuisRound: 3, rounds: null, source: null, ...extra });

describe('création validée', () => {
  test('une saisie valable rend l’aura complète, au round courant', () => {
    assert.deepEqual(cree({ suit: true, rounds: '2' }), { ok: true, aura: aura({ rounds: 2 }) });
  });

  test('le nom : 1 à 40 caractères, espaces rognés', () => {
    assert.equal(cree({ nom: '   ' }).ok, false);
    assert.equal(cree({ nom: '   ' }).champ, 'nom');
    assert.equal(cree({ nom: 'x'.repeat(41) }).ok, false);
    assert.equal(cree({ nom: 'x'.repeat(40) }).ok, true);
    assert.equal(cree({ nom: '  Brume  ' }).aura.nom, 'Brume');
  });

  test('le rayon : nombre fini > 0, virgule acceptée, rien d’autre', () => {
    assert.equal(cree({ rayon: '2,5' }).aura.rayonM, 2.5);
    assert.equal(cree({ rayon: ' 3 ' }).aura.rayonM, 3);
    assert.equal(cree({ rayon: 7 }).aura.rayonM, 7);
    for (const mauvais of ['', '0', '-1', 'abc', '1e3', '0x10', '2,5,1', Infinity, NaN, null, undefined]) {
      const r = cree({ rayon: mauvais });
      assert.equal(r.ok, false, `rayon ${String(mauvais)}`);
      assert.equal(r.champ, 'rayon');
      assert.match(r.erreur, /rayon/);
    }
    assert.equal(lireRayon('.5'), 0.5);
  });

  test('la nature est obligatoire, les ténèbres demandent partielles ou totales', () => {
    assert.equal(cree({ nature: 'feu' }).ok, false);
    assert.equal(cree({ nature: 'feu' }).champ, 'nature');
    const sans = cree({ nature: 'darkness' });
    assert.equal(sans.ok, false);
    assert.equal(sans.champ, 'obscures');
    assert.equal(cree({ nature: 'darkness', obscures: '' }).ok, false);
    assert.equal(cree({ nature: 'darkness', obscures: 'partial' }).aura.obscures, 'partial');
    assert.equal(cree({ nature: 'darkness', obscures: 'total' }).aura.obscures, 'total');
    // hors ténèbres, la valeur éventuelle est écartée
    assert.equal(cree({ nature: 'zone', obscures: 'total' }).aura.obscures, null);
  });

  test('les rounds : entier ≥ 1 ou vide', () => {
    for (const vide of ['', '  ', null, undefined]) assert.equal(cree({ rounds: vide }).aura.rounds, null);
    assert.equal(cree({ rounds: '5' }).aura.rounds, 5);
    assert.equal(cree({ rounds: 1 }).aura.rounds, 1);
    for (const mauvais of ['0', '-2', '1,5', '2.5', 'trois', 0, 1.5, -1]) {
      const r = cree({ rounds: mauvais });
      assert.equal(r.ok, false, `rounds ${String(mauvais)}`);
      assert.equal(r.champ, 'rounds');
    }
  });

  test('depuisRound = round courant, au moins 1', () => {
    assert.equal(cree({}, { round: 5, id: () => 'x' }).aura.depuisRound, 5);
    for (const rond of [0, null, undefined, -3, 2.5, 'x']) assert.equal(cree({}, { round: rond, id: () => 'x' }).aura.depuisRound, 1);
    assert.equal(roundLu(4), 4);
  });

  test('la lumière suit toujours son porteur ; zone et ténèbres suivent selon le choix', () => {
    assert.equal(cree({ nature: 'light', suit: false }).aura.suit, true);
    assert.equal(cree({ nature: 'zone', suit: false }).aura.suit, false);
    assert.equal(cree({ nature: 'zone' }).aura.suit, false);
    assert.equal(cree({ nature: 'zone', suit: true }).aura.suit, true);
  });

  test('la source du livre est gardée, vide devient null ; l’identifiant est généré s’il n’est pas fourni', () => {
    assert.equal(cree({ source: 'Livre de base p. 227' }).aura.source, 'Livre de base p. 227');
    assert.equal(cree({ source: '  ' }).aura.source, null);
    const a = creerAura({ nom: 'x', rayon: '1', nature: 'zone' }).aura, b = creerAura({ nom: 'x', rayon: '1', nature: 'zone' }).aura;
    assert.match(a.id, /^aura-./);
    assert.notEqual(a.id, b.id);
  });
});

describe('durée calculée à la lecture', () => {
  test('en cours tant que round < depuisRound + rounds ; le round de la déclaration compte pour le premier', () => {
    const a = aura({ depuisRound: 3, rounds: 2 });
    assert.equal(auraEnCours(a, 3), true);
    assert.equal(auraEnCours(a, 4), true);
    assert.equal(auraEnCours(a, 5), false);
    assert.equal(auraEnCours(a, 9), false);
    assert.equal(auraEnCours(aura({ depuisRound: 3, rounds: 1 }), 3), true);
    assert.equal(auraEnCours(aura({ depuisRound: 3, rounds: 1 }), 4), false);
    assert.equal(dernierRoundDeLAura(a), 4);
  });

  test('sans durée : jusqu’à ce que le MJ la finisse', () => {
    assert.equal(auraEnCours(aura({ rounds: null }), 1), true);
    assert.equal(auraEnCours(aura({ rounds: null }), 9999), true);
    assert.equal(dernierRoundDeLAura(aura()), null);
  });

  test('rien n’est réécrit : revenir au round précédent fait revenir l’aura', () => {
    const porteur = { id: 'p', aurasCarte: [aura({ depuisRound: 3, rounds: 2 })] };
    const avant = JSON.stringify(porteur);
    assert.equal(aurasEnCours(porteur, 5).length, 0);
    assert.equal(JSON.stringify(porteur), avant);
    assert.equal(aurasEnCours(porteur, 4).length, 1);
  });

  test('le texte de durée restante', () => {
    assert.equal(texteDureeAura(aura({ depuisRound: 4, rounds: 2 })), 'jusqu’à la fin du round 5');
    assert.equal(texteDureeAura(aura()), 'jusqu’à ce que vous la finissiez');
    assert.equal(libelleNatureAura(aura({ nature: 'darkness', obscures: 'partial' })), 'Ténèbres partielles');
    assert.equal(libelleNatureAura(aura({ nature: 'light' })), 'Lumière');
  });
});

describe('lecture tolérante', () => {
  test('champ absent, null ou de mauvais type : aucune aura', () => {
    for (const participant of [undefined, null, {}, { aurasCarte: null }, { aurasCarte: 'x' }, { aurasCarte: {} }, { extensions: {} }, { extensions: { aurasCarte: 4 } }]) {
      assert.deepEqual(lireAuras(participant), []);
    }
  });

  test('Warhammer range les auras dans extensions.aurasCarte', () => {
    assert.equal(lireAuras({ extensions: { aurasCarte: [aura()] } }).length, 1);
  });

  test('une entrée mal formée est ignorée, les autres sont gardées', () => {
    const mauvaises = [null, 4, 'x', [], {}, aura({ id: '' }), aura({ id: 5 }), aura({ nom: ' ' }), aura({ nom: 3 }), aura({ rayonM: 0 }), aura({ rayonM: -2 }),
      aura({ rayonM: '4' }), aura({ rayonM: Infinity }), aura({ nature: 'feu' }), aura({ suit: 'oui' }), aura({ depuisRound: 0 }), aura({ depuisRound: 1.5 }),
      aura({ rounds: 0 }), aura({ rounds: '2' }), aura({ rounds: undefined })];
    const bonne = aura({ id: 'bonne' });
    const lues = lireAuras({ aurasCarte: [...mauvaises, bonne] });
    assert.deepEqual(lues, [bonne]);
  });

  test('un doublon d’identifiant n’est lu qu’une fois ; `obscures` invalide devient null', () => {
    assert.equal(lireAuras({ aurasCarte: [aura(), aura({ nom: 'Autre' })] }).length, 1);
    assert.equal(lireAuras({ aurasCarte: [aura({ nature: 'darkness', obscures: 'beaucoup' })] })[0].obscures, null);
    assert.equal(lireAuras({ aurasCarte: [aura({ nature: 'zone', obscures: 'total' })] })[0].obscures, null);
  });

  test('lire ne modifie rien', () => {
    const porteur = { aurasCarte: [aura(), { n: 'x' }] };
    const avant = JSON.stringify(porteur);
    lireAuras(porteur);
    assert.equal(JSON.stringify(porteur), avant);
  });
});

describe('payloads mj.aura', () => {
  const p1 = { id: 'p1', aurasCarte: [aura({ id: 'z', nom: 'Frisson', rayonM: 3, nature: 'zone', suit: false }),
    aura({ id: 'l', nom: 'Torche', rayonM: 6, nature: 'light', suit: true }),
    aura({ id: 'd', nom: 'Nuit', rayonM: 5, nature: 'darkness', obscures: 'partial', suit: true })] };
  const p2 = { id: 'p2', extensions: { aurasCarte: [aura({ id: 'f', nom: 'Fixe', rayonM: 1.5, depuisRound: 2, rounds: 1, suit: false })] } };

  test('rayonM → radiusCells (1 m = 1 case), kind, fixed seulement si l’aura ne suit pas, obscures pour les ténèbres', () => {
    const [z, l, d] = payloadsDesAuras([p1], 3);
    assert.deepEqual({ ...z, participant: undefined }, { participant: undefined, auraId: 'z', label: 'Frisson', radiusCells: 3, kind: 'zone', fixed: true });
    assert.deepEqual({ ...l, participant: undefined }, { participant: undefined, auraId: 'l', label: 'Torche', radiusCells: 6, kind: 'light' });
    assert.deepEqual({ ...d, participant: undefined }, { participant: undefined, auraId: 'd', label: 'Nuit', radiusCells: 5, kind: 'darkness', obscures: 'partial' });
    assert.equal(z.participant, p1);
  });

  test('jamais fixed pour la lumière, même si l’entrée dit qu’elle ne suit pas', () => {
    const [l] = payloadsDesAuras([{ id: 'x', aurasCarte: [aura({ id: 'l', nature: 'light', suit: false })] }], 3);
    assert.equal('fixed' in l, false);
  });

  test('pas d’obscures hors ténèbres', () => {
    for (const payload of payloadsDesAuras([p1], 3).filter(row => row.kind !== 'darkness')) assert.equal('obscures' in payload, false);
  });

  test('seules les auras en cours partent, tous participants confondus', () => {
    assert.deepEqual(payloadsDesAuras([p1, p2], 2).map(row => row.auraId), ['z', 'l', 'd', 'f']);
    assert.deepEqual(payloadsDesAuras([p1, p2], 3).map(row => row.auraId), ['z', 'l', 'd']);
  });

  test('round absent ou invalide : round 1', () => {
    for (const rond of [undefined, null, 0, 'x']) assert.deepEqual(payloadsDesAuras([p2], rond).map(row => row.auraId), ['f']);
  });

  test('un auraId n’apparaît qu’une fois ; entrée sans liste : vide', () => {
    assert.equal(payloadsDesAuras([p1, { id: 'copie', aurasCarte: [aura({ id: 'z' })] }], 3).filter(row => row.auraId === 'z').length, 1);
    assert.deepEqual(payloadsDesAuras(undefined, 1), []);
    assert.deepEqual(payloadsDesAuras([null, {}], 1), []);
  });

  test('le libellé tient en 40 caractères', () => {
    const [long] = payloadsDesAuras([{ id: 'x', aurasCarte: [aura({ nom: 'é'.repeat(40) })] }], 3);
    assert.equal([...long.label].length, 40);
  });
});

describe('rangement', () => {
  test('ajout et fin : les autres entrées (même illisibles) restent telles quelles', () => {
    const porteur = { id: 'p', aurasCarte: [aura({ id: 'a' }), { illisible: true }] };
    const apres = aurasApresAjout(porteur, aura({ id: 'b' }));
    assert.deepEqual(apres.map(row => row.id), ['a', undefined, 'b']);
    assert.deepEqual(aurasApresFin({ aurasCarte: apres }, 'a').map(row => row.id), [undefined, 'b']);
    assert.deepEqual(aurasApresAjout({ id: 'x' }, aura()), [aura()]);
    assert.deepEqual(aurasApresFin({ id: 'x' }, 'a'), []);
    assert.deepEqual(aurasApresAjout({ extensions: { aurasCarte: [aura({ id: 'w' })] } }, aura({ id: 'v' })).map(row => row.id), ['w', 'v']);
  });

  test('rencontreAvecAuras : copie la rencontre, ne touche que le participant visé', () => {
    const rencontre = { round: 1, participants: [{ id: 'a', nom: 'A' }, { id: 'b', nom: 'B' }] };
    const apres = rencontreAvecAuras(rencontre, 'b', [aura()]);
    assert.notEqual(apres, rencontre);
    assert.equal(apres.participants[0], rencontre.participants[0]);
    assert.deepEqual(apres.participants[1].aurasCarte, [aura()]);
    assert.equal(rencontre.participants[1].aurasCarte, undefined);
    assert.throws(() => rencontreAvecAuras(rencontre, 'zz', []), /plus dans la rencontre/);
  });
});
