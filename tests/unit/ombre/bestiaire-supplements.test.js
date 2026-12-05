// Lot O5e — Créatures et PNJ des suppléments de L'Ombre du Seigneur Démon : un fichier `ombre/donnees/bestiaire-<code>.js`
// par livre (export `BESTIAIRE_<CODE>`), même forme de fiche que le livre de base (`bestiaire-ldb.js`, lot O5b).
// Tests d'acceptation écrits avant le code (Claude).
//
// Liste attendue : `fixtures/creatures-supplements.json`, produite par `tools/ombre/inventaire-creatures-supplements.mjs`
// (nom en capitales tel qu'imprimé, page imprimée). Page imprimée = page PDF − 2 pour les livres, page PDF pour les trois
// aventures courtes EPR, TEM et NEC (pieds de page). Victimes (VIC) et L'Épreuve de la Foi (EPR) n'ont aucun bloc de
// statistiques : leur fichier existe et la liste est vide. Exclus de l'inventaire : véhicules (CMP p. 36, ARC p. 143),
// forme d'objet d'automate (VIC p. 22), Brume mémorielle (AT2 p. 145, simples modifications de la brume tueuse).
// Rien d'inventé : ce que la fiche ne dit pas (ou ne chiffre pas, ex. Folie « 1d6 ») reste null ou vide.
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { BESTIAIRE_LDB } from '../../../ombre/donnees/bestiaire-ldb.js';
import { normaliserProfil, validerProfil } from '../../../ombre/profils.js';

const INVENTAIRE = JSON.parse(readFileSync(new URL('./fixtures/creatures-supplements.json', import.meta.url), 'utf8'));
const LIVRES = { VIC: '1174', SEC: 'OSD_03', ATL: 'OSD_04', CMP: 'OSD_05', AT2: 'OSD_07', ARC: 'OSD_08', EPR: 'OSD_09', TEM: 'OSD_10', NEC: 'OSD_11' };
const DECALAGE = { EPR: 0, TEM: 0, NEC: 0 }; // page imprimée = page PDF − décalage (2 par défaut)

const DONNEES = {};
for (const code of Object.keys(LIVRES)) {
  try {
    DONNEES[code] = (await import(`../../../ombre/donnees/bestiaire-${code.toLowerCase()}.js`))[`BESTIAIRE_${code}`];
  } catch {
    DONNEES[code] = undefined;
  }
}

/** Nom comparé à l'inventaire : capitales, apostrophe typographique, espaces simples. */
const cle = s => String(s).normalize('NFC').replace(/['‘]/g, '’').replace(/\s+/g, ' ').trim().toUpperCase();
const liste = code => DONNEES[code] ?? [];
const fiche = (code, nomCapitales, page) => liste(code).find(c => cle(c.nom) === nomCapitales && (page === undefined || c.source?.page === page));

test('un fichier ombre/donnees/bestiaire-<code>.js par livre, qui exporte BESTIAIRE_<CODE> (tableau)', () => {
  const manquants = Object.keys(LIVRES).filter(code => !Array.isArray(DONNEES[code]));
  assert.deepEqual(manquants, [], 'fichiers ou exports manquants');
});

const ATTENDU_PAR_LIVRE = { VIC: 0, SEC: 55, ATL: 41, CMP: 33, AT2: 42, ARC: 61, EPR: 0, TEM: 3, NEC: 10 };

test('l’inventaire de référence compte VIC 0, SEC 55, ATL 41, CMP 33, AT2 42, ARC 61, EPR 0, TEM 3, NEC 10', () => {
  const compte = Object.fromEntries(Object.keys(LIVRES).map(c => [c, INVENTAIRE.filter(e => e.livre === c).length]));
  assert.deepEqual(compte, ATTENDU_PAR_LIVRE);
});

for (const code of Object.keys(LIVRES)) {
  test(`${code} : exactement les créatures de l’inventaire, chacune à sa page`, () => {
    assert.ok(Array.isArray(DONNEES[code]), `ombre/donnees/bestiaire-${code.toLowerCase()}.js absent`);
    const attendu = INVENTAIRE.filter(e => e.livre === code).map(e => `${e.nom} @ p. ${e.page}`).sort();
    const obtenu = DONNEES[code].map(c => `${cle(c.nom)} @ p. ${c.source?.page}`).sort();
    assert.deepEqual(obtenu, attendu);
  });
}

const CLES = Object.keys(BESTIAIRE_LDB[0]).filter(k => BESTIAIRE_LDB.every(c => k in c));
const chaines = v => typeof v === 'string' ? [v] : v && typeof v === 'object' ? Object.values(v).flatMap(chaines) : [];

test('chaque fiche : même forme que le livre de base, source du livre, nom en capitalisation normale, texte propre', () => {
  const fautes = [];
  for (const code of Object.keys(LIVRES)) {
    for (const c of liste(code)) {
      const id = `${code} ${c.nom}`;
      const absentes = CLES.filter(k => !(k in c));
      if (absentes.length) fautes.push(`${id} : clés absentes ${absentes.join(', ')}`);
      if (c.kind !== 'CREATURE') fautes.push(`${id} : kind ${c.kind}`);
      if (c.source?.livre !== code || !Number.isInteger(c.source?.page)) fautes.push(`${id} : source ${JSON.stringify(c.source)}`);
      if (c.nom === c.nom.toUpperCase()) fautes.push(`${id} : nom resté en capitales`);
      const textes = chaines(c);
      if (textes.some(s => /Barritaud|@/.test(s))) fautes.push(`${id} : filigrane`);
      if (textes.some(s => /[\u0000-\u0008\n‑]/.test(s))) fautes.push(`${id} : caractère de contrôle, césure insécable ou retour à la ligne`);
    }
  }
  assert.deepEqual(fautes, []);
});

// Fiches dont le livre ne chiffre pas la Santé, ou dont le Gabarit n'est pas une valeur de la table (p. 37) :
// seules ces erreurs-là y sont tolérées.
const TOLERANCES = {
  'SEC CHIMÈRE': /Santé/, // « Santé spécial (Trois têtes) », p. 124
  'SEC FAMILIER': /Santé/, // « Santé égale à la vitesse de guérison de son maître », p. 125
  'ATL APPARITION': /Santé/, // « Santé — », p. 58
  'AT2 APPARITION': /Santé/, // « Santé — », p. 45
  'SEC ASRAÏ': /Gabarit/, // « Gabarit 1/12 », p. 90
  'ARC PRINCE DÉMON': /Gabarit/, // « Gabarit 10+ », p. 109
  'ARC SCORPION GÉANT': /Gabarit/ // « Gabarit 2-3 », p. 146
};

test('chaque fiche est un profil valide (module des profils), sauf Santé ou Gabarit non chiffrés par le livre', () => {
  const fautes = [];
  for (const code of Object.keys(LIVRES)) {
    for (const c of liste(code)) {
      const tol = TOLERANCES[`${code} ${cle(c.nom)}`];
      for (const e of validerProfil(normaliserProfil(c))) if (!tol || !tol.test(e)) fautes.push(`${code} ${c.nom} : ${e}`);
    }
  }
  assert.deepEqual(fautes, []);
});

// ---------------------------------------------------------------------------
// Fiches vérifiées à la main contre le texte du livre (trois par livre qui en a)
// ---------------------------------------------------------------------------

/** Attaque attendue : [nom, type, portée, bonus, avantages, dégâts, extra20, allonge, noms des talents]. */
const A = (nom, type, portee, bonus, avantages, degats, { extra20 = null, allonge = 0, talents = [] } = {}) =>
  [nom, type, portee, bonus, avantages, degats, extra20, allonge, talents];
const VIDE = {
  effroi: null, sens: [], armure: null, bouclier: 0, folie: null, corruption: null, deplacements: [],
  immunites: { degats: [], afflictions: [] }, traits: [], attaques: [], attaquesSpeciales: [], actionsSpeciales: [],
  magie: null, finDuRound: []
};

function verifier(code, nomCapitales, page, attendu) {
  const c = fiche(code, nomCapitales, page);
  assert.ok(c, `${code} ${nomCapitales} p. ${page} absent`);
  const e = { ...VIDE, ...attendu };
  for (const k of ['difficulte', 'descripteur', 'effroi', 'gabarit', 'perception', 'defense', 'armure', 'bouclier', 'sante', 'folie', 'corruption', 'vitesse']) {
    assert.equal(c[k], e[k], `${nomCapitales} : ${k}`);
  }
  assert.deepEqual(c.sens, e.sens, `${nomCapitales} : sens`);
  assert.deepEqual(c.deplacements, e.deplacements, `${nomCapitales} : déplacements`);
  assert.deepEqual(c.attributs, e.attributs, `${nomCapitales} : attributs`);
  assert.deepEqual([c.immunites.degats, c.immunites.afflictions, c.immunites.autres ?? []],
    [e.immunites.degats, e.immunites.afflictions, e.immunites.autres ?? []], `${nomCapitales} : immunités`);
  for (const k of ['traits', 'attaquesSpeciales', 'actionsSpeciales', 'finDuRound']) {
    assert.deepEqual(c[k].map(t => t.nom), e[k], `${nomCapitales} : ${k}`);
  }
  assert.deepEqual(c.attaques.map(a => A(a.nom, a.type, a.portee, a.bonus, a.avantages, a.degats,
    { extra20: a.extra20 ?? null, allonge: a.allonge ?? 0, talents: (a.talents ?? []).map(t => t.nom) })), e.attaques, `${nomCapitales} : attaques`);
  if (e.magie === null) assert.equal(c.magie, null, `${nomCapitales} : magie`);
  else assert.deepEqual([c.magie?.puissance, c.magie?.sorts.map(s => [s.tradition, s.nom, s.utilisations])],
    [e.magie.puissance, e.magie.sorts], `${nomCapitales} : magie`);
  return c;
}

const attr = (force, agilite, intellect, volonte) => ({ force, agilite, intellect, volonte });

test('SEC p. 48 : Seigneur Loup (forme de la cape, sans Difficulté)', () => {
  verifier('SEC', 'SEIGNEUR LOUP', 48, {
    difficulte: null, descripteur: 'Animal', gabarit: '2', perception: 17, sens: ['vision des ténèbres'], defense: 16, sante: 60,
    attributs: attr(15, 13, 12, 13), vitesse: 12,
    attaques: [A('Morsure', 'melee', null, 5, 2, '3d6 + 1 plus Mettre à terre', { talents: ['Mettre à terre'] })],
    attaquesSpeciales: ['Attaque véloce']
  });
});

test('SEC p. 95-96 : Kobold (fiche poursuivie page suivante, magie)', () => {
  verifier('SEC', 'KOBOLD', 95, {
    difficulte: 5, descripteur: 'Fée', gabarit: '1/4', perception: 11, sens: ['vision des ténèbres'], defense: 11, sante: 8,
    attributs: attr(11, 11, 9, 9), vitesse: 8,
    immunites: { degats: ['maladies', 'poison'], afflictions: ['charme', 'malade'], autres: ['cumul de Folie'] },
    traits: ['Se tortiller'],
    attaques: [A('Massue en pierre', 'melee', null, 1, 1, '1d6')],
    attaquesSpeciales: ['Effondrement de tunnel'], actionsSpeciales: ['Octroi d’essence'],
    magie: { puissance: 1, sorts: [['terre', 'écharde terrestre', 2], ['terre', 'façonner la terre et la pierre', 2], ['terre', 'secousse', 1]] }
  });
});

test('SEC p. 125-126 : Familier (Santé non chiffrée, traits collés dans un paragraphe)', () => {
  const c = verifier('SEC', 'FAMILIER', 125, {
    difficulte: 5, descripteur: 'Fée (diable)', gabarit: '1/4', perception: 14, sens: ['vision des ténèbres'], defense: 18, sante: null,
    attributs: attr(5, 12, 10, 10), vitesse: 10,
    immunites: { degats: ['maladies', 'poison'], afflictions: ['charme', 'malade', 'empoisonne'], autres: ['cumul de Folie'] },
    traits: ['Défense contre les sorts', 'Traits animaux', 'Vulnérabilité au fer'],
    attaques: [A('Arme naturelle', 'melee', null, 2, 0, '1d3')],
    actionsSpeciales: ['Octroi d’incantation', 'Tentation impie'], finDuRound: ['Régénération']
  });
  assert.equal(c.finDuRound[0].texte, 'S’il n’est pas neutralisé, le familier régénère 1 dégât.', 'la prose de la Gargouille ne déborde pas');
});

test('ATL p. 60 : Esclave (« Defense » sans accent, Folie 1d6 non chiffrée)', () => {
  verifier('ATL', 'ESCLAVE', 60, {
    difficulte: 1, descripteur: 'Humain', gabarit: '1', perception: 10, defense: 9, sante: 10, folie: null, corruption: 0,
    attributs: attr(10, 9, 10, 8), vitesse: 10,
    traits: ['Brisé'],
    attaques: [A('Mains nues', 'melee', null, 0, 0, '1')]
  });
});

test('ATL p. 60 : Mage de la tour (bâton de magie hors table des armures, quatre traits collés, 19 sorts)', () => {
  const c = verifier('ATL', 'MAGE DE LA TOUR', 60, {
    difficulte: 250, descripteur: 'Humain', gabarit: '1', perception: 15, defense: 13, armure: null, sante: 34, folie: null, corruption: null,
    attributs: attr(10, 12, 15, 14), vitesse: 10,
    traits: ['Grimoire', 'Incantation du grimoire', 'Maîtrise des sorts', 'Bâton de puissance'],
    attaques: [A('Bâton', 'melee', null, 2, 1, '2d6')],
    actionsSpeciales: ['Récupération de sort', 'Contresort'],
    magie: { puissance: 6, sorts: [
      ['arcanique', 'armure arcanique', 8], ['arcanique', 'fléchette magique', 8], ['arcanique', 'bouclier arcanique', 4],
      ['arcanique', 'magie amplifiée', 2], ['arcanique', 'éclair arcanique', 2], ['arcanique', 'châtiment arcanique', 5],
      ['invocation', 'invocation d’objets utiles', 8], ['invocation', 'invocation directe', 8], ['invocation', 'invocation de petit monstre', 4],
      ['illusion', 'clameur', 8], ['illusion', 'déguisement', 8], ['illusion', 'bonneteau', 4], ['illusion', 'fantasme', 2],
      ['magicien', 'perception de la magie', 8],
      ['teleportation', 'renvoi', 8], ['teleportation', 'récupération', 8], ['teleportation', 'foulée illimitée', 2],
      ['teleportation', 'portails', 2], ['teleportation', 'voyage', 1]] }
  });
  assert.ok(c.traits[1].texte.endsWith('raccourci (Téléportation rang 2)'), 'Incantation du grimoire s’arrête avant Maîtrise des sorts');
});

test('ATL p. 73 : Graaken, varg homme-bête (nom et DIFFICULTÉ sur la même ligne, « Sens », Défense sans point-virgule)', () => {
  verifier('ATL', 'GRAAKEN, VARG HOMME-BÊTE', 73, {
    difficulte: 100, descripteur: 'Monstre', effroi: 'effrayant', gabarit: '1', perception: 13, sens: ['vision des ombres'],
    defense: 15, armure: 'mailles', sante: 100, folie: 5, corruption: 8, attributs: attr(15, 11, 11, 13), vitesse: 12,
    immunites: { degats: [], afflictions: ['effraye'] },
    traits: ['Haine contagieuse', 'La fosse est satisfaite'],
    attaques: [A('Faiseur d’orphelins', 'melee', null, 5, 2, '5d6')],
    attaquesSpeciales: ['Bras de la faucheuse', 'Bondir et frapper'], actionsSpeciales: ['Morsure vicieuse']
  });
});

test('CMP p. 29 : Azeen (objet vivant : ni trait ni attaque, la prose d’usage n’est pas un trait)', () => {
  verifier('CMP', 'AZEEN', 29, {
    difficulte: 1, descripteur: 'Monstre', effroi: 'effrayant', gabarit: '1/8', perception: 10, sens: ['aveugle'], defense: 5, sante: 1,
    attributs: attr(5, 5, 3, 10), vitesse: 2, immunites: { degats: [], afflictions: ['aveugle'] }
  });
});

test('CMP p. 51 : Brownie', () => {
  verifier('CMP', 'BROWNIE', 51, {
    difficulte: 10, descripteur: 'Fée', gabarit: '1/8', perception: 14, sens: ['vision des ombres'], defense: 17, sante: 5,
    attributs: attr(7, 17, 12, 9), vitesse: 10, immunites: { degats: ['maladies'], afflictions: ['charme', 'malade'] },
    traits: ['Défense contre les sorts', 'Vulnérabilité au fer'],
    attaques: [A('Aiguille d’os', 'melee', null, 7, 1, '1d3, ou 3d6 à une cible étourdie')],
    attaquesSpeciales: ['Embrouiller'], actionsSpeciales: ['Disparition']
  });
});

test('CMP p. 142 : Troupe de cadavres animés (prose après FIN DU ROUND exclue)', () => {
  const c = verifier('CMP', 'TROUPE DE CADAVRES ANIMÉS', 142, {
    difficulte: 25, descripteur: 'Mort-vivant', effroi: 'effrayant', gabarit: '3', perception: 5, sens: ['vision des ombres'], defense: 8, sante: 40,
    attributs: attr(10, 8, null, 15), vitesse: 6,
    immunites: { degats: ['froid', 'maladie', 'poison'], afflictions: ['endormi', 'aveugle', 'charme', 'etourdi', 'assourdi', 'malade', 'fatigue', 'effraye', 'empoisonne', 'stupefait'], autres: ['cumul de Folie'] },
    traits: ['Troupe', 'Dispersion'],
    attaques: [A('Poing', 'melee', null, 0, 2, '1d6 + 1, plus 2d6 dégâts supplémentaires si la troupe n’est pas blessée')],
    finDuRound: ['Submersion']
  });
  assert.ok(c.finDuRound[0].texte.endsWith('la créature subit 2d6 dégâts.'));
});

test('AT2 p. 5 : Quinta (armure d’écailles, arme de mêlée lançable, magie)', () => {
  verifier('AT2', 'QUINTA', 5, {
    difficulte: 100, descripteur: 'Humain', gabarit: '1', perception: 10, defense: 16, armure: 'ecailles', sante: 82, folie: 3, corruption: 1,
    attributs: attr(15, 12, 10, 11), vitesse: 10,
    traits: ['Sanguinaire'],
    attaques: [
      A('Sabre', 'melee', null, 5, 2, '2d6 + 2'),
      A('Pistolet', 'distance', 'courte', 2, 2, '3d6'),
      A('Dague', 'melee', 'courte', 5, 2, '1d3 plus 1d6 plus poison', { talents: ['Poison'] })],
    attaquesSpeciales: ['Double attaque'],
    magie: { puissance: 2, sorts: [['combat', 'arc de mort', 1], ['combat', 'attaque en puissance', 2], ['combat', 'célérité', 3],
      ['illusion', 'bonneteau', 2], ['illusion', 'déguisement', 3]] }
  });
});

test('AT2 p. 48 : Ouvrier yerath (DIFFICULTÉ imprimée après les statistiques)', () => {
  verifier('AT2', 'OUVRIER YERATH', 48, {
    difficulte: 1, descripteur: 'Yerath', gabarit: '1', perception: 10, defense: 12, sante: 11, folie: 0, corruption: 0,
    attributs: attr(11, 10, 10, 10), vitesse: 10,
    attaques: [A('Massue', 'melee', null, 1, 0, '1d6')],
    attaquesSpeciales: ['Musc'], actionsSpeciales: ['Voleter']
  });
});

test('AT2 p. 133 : Xox', () => {
  verifier('AT2', 'XOX', 133, {
    difficulte: 250, descripteur: 'Ogre', effroi: 'effrayant', gabarit: '2', perception: 8, sens: ['aveugle'], defense: 15, sante: 160, folie: 4, corruption: 3,
    attributs: attr(16, 11, 8, 12), vitesse: 10, immunites: { degats: [], afflictions: ['aveugle'] },
    attaques: [A('Épée à deux mains', 'melee', null, 6, 2, '6d6 plus Décapitation', { talents: ['Décapitation'] })],
    attaquesSpeciales: ['Balayage'], actionsSpeciales: ['Dévorer', 'Régurgitation']
  });
});

test('ARC p. 38 : Trow', () => {
  verifier('ARC', 'TROW', 38, {
    difficulte: 5, descripteur: 'Nain', gabarit: '1/2', perception: 12, sens: ['vision des ténèbres'], defense: 9, sante: 14,
    attributs: attr(11, 8, 11, 9), vitesse: 8,
    traits: ['Robuste constitution', 'Connaissance du milieu souterrain'],
    attaques: [A('Pic', 'melee', null, 1, 0, '1d6 + 2')]
  });
});

test('ARC p. 141 : Cyclope (harnois, talent rattaché à l’attaque qui le cite)', () => {
  verifier('ARC', 'CYCLOPE', 141, {
    difficulte: 100, descripteur: 'Géant', gabarit: '3', perception: 6, defense: 18, armure: 'harnois', sante: 80,
    attributs: attr(18, 11, 8, 12), vitesse: 12, immunites: { degats: ['maladies', 'feu', 'poison'], afflictions: ['empoisonne'] },
    traits: ['Mauvaise perception de la profondeur', 'Piétinement', 'Chute de géant'],
    attaques: [
      A('Épée à deux mains', 'melee', null, 8, 3, '5d6+3 plus Frappe puissante', { talents: ['Frappe puissante'] }),
      A('Rocher', 'distance', 'longue', 8, 3, '5d6+3')]
  });
});

test('ARC p. 146 : Salamandre (grand bouclier, allonge, 20+)', () => {
  verifier('ARC', 'SALAMANDRE', 146, {
    difficulte: 5, descripteur: 'Élémentaire', gabarit: '1', perception: 8, defense: 11, bouclier: 2, sante: 16,
    attributs: attr(10, 9, 9, 10), vitesse: 10, immunites: { degats: ['maladies', 'feu', 'poison'], afflictions: ['malade', 'empoisonne'] },
    traits: ['Intolérante au froid', 'Mort ardente'],
    attaques: [
      A('Lance longue', 'melee', null, 0, 1, '1d6', { allonge: 1 }),
      A('Queue', 'melee', null, 0, 1, '1d3', { extra20: 'la cible est saisie' })]
  });
});

test('TEM p. 2-3 : Glacé (fiche coupée par la page, déplacement après la Vitesse)', () => {
  verifier('TEM', 'GLACÉ', 2, {
    difficulte: 10, descripteur: 'Monstre', effroi: 'terrifiant', gabarit: '1', perception: 11, sens: ['vision des ténèbres'], defense: 13, sante: 15,
    folie: null, corruption: 3, attributs: attr(13, 12, 7, 11), vitesse: 10, deplacements: ['Arpenteur des glaces'],
    immunites: { degats: ['froid'], afflictions: ['effraye'] },
    traits: ['Vulnérabilité au feu', 'Nés de la neige, retour à la neige'],
    attaques: [A('Griffes', 'melee', null, 3, 1, '2d6 plus Geler', { talents: ['Geler'] })]
  });
});

test('TEM p. 5 : Qui (démon amélioré)', () => {
  verifier('TEM', 'QUI (DÉMON AMÉLIORÉ)', 5, {
    difficulte: 100, descripteur: 'Humain', gabarit: '1', perception: 12, sens: ['vision des ténèbres'], defense: 15, armure: 'cuir-bouilli', sante: 72,
    folie: 7, corruption: 1, attributs: attr(12, 13, 11, 10), vitesse: 12,
    immunites: { degats: [], afflictions: ['etourdi', 'effraye', 'stupefait'] },
    traits: ['Ombres de sang'],
    attaques: [A('Long couteau', 'melee', null, 3, 1, '3d6')],
    attaquesSpeciales: ['Double attaque'], actionsSpeciales: ['Déluge de lames'], finDuRound: ['Régénération', 'Accès de violence']
  });
});

test('TEM p. 6 : Puzu (« dommages » pour dégâts ; la prose de la confrontation finale exclue)', () => {
  const c = verifier('TEM', 'PUZU', 6, {
    difficulte: 100, descripteur: 'Démon', effroi: 'terrifiant', gabarit: '1', perception: 13, sens: ['vision véritable'], defense: 19, sante: 79,
    folie: null, corruption: 8, attributs: attr(16, 14, 11, 16), vitesse: 18,
    immunites: { degats: ['maladies', 'poison'], afflictions: ['etourdi', 'fatigue', 'effraye', 'immobilise', 'affaibli', 'empoisonne', 'ralenti', 'stupefait'] },
    traits: ['Défense contre les sorts', 'Ombres démoniaques', 'Création d’un glacé'],
    attaques: [A('Arme naturelle', 'melee', null, 6, 2, '3d6')],
    attaquesSpeciales: ['Attaque frénétique', 'Possession'], actionsSpeciales: ['Pas du Vide']
  });
  assert.ok(c.actionsSpeciales[0].texte.endsWith('avant de pouvoir à nouveau utiliser Pas du vide.'));
});

test('NEC p. 3 : Boucher aveugle (« dégâts causés par », « 20+ » précédé de « de »)', () => {
  verifier('NEC', 'BOUCHER AVEUGLE', 3, {
    difficulte: 100, descripteur: 'Mort-vivant', effroi: 'terrifiant', gabarit: '2', perception: 6, sens: ['aveugle'], defense: 15, sante: 45,
    folie: null, corruption: null, attributs: attr(15, 9, 6, 9), vitesse: 12,
    immunites: { degats: ['froid', 'maladie', 'poison'], afflictions: ['endormi', 'aveugle', 'malade', 'fatigue', 'empoisonne'] },
    traits: ['Déverser les tripes', 'Vulnérabilité au soleil'],
    attaques: [A('Hachoir', 'melee', null, 5, 2, '3d6', { extra20: '3d6' })]
  });
});

test('NEC p. 8 : Huit (« Intelligence » pour Intellect, trait sans point, allonge « mêlée + 1 »)', () => {
  const c = verifier('NEC', 'HUIT', 8, {
    difficulte: 10, descripteur: 'Fée (hobgobelin)', gabarit: '1', perception: 13, sens: ['vision des ombres'], defense: 16, armure: 'brigandine', bouclier: 2,
    sante: 35, folie: 1, corruption: 0, attributs: attr(15, 13, 11, 13), vitesse: 10,
    immunites: { degats: ['maladies'], afflictions: ['charme', 'malade'] },
    traits: ['Vulnérabilité au fer'],
    attaques: [A('Arme d’hast', 'melee', null, 5, 2, '2d6 + 2', { allonge: 1 })],
    finDuRound: ['Frénésie']
  });
  assert.equal(c.traits[0].texte, 'Un hobgobelin est affaibli au contact du fer.');
});

test('NEC p. 11 : Destriers féériques (écaille de bronze)', () => {
  verifier('NEC', 'DESTRIERS FÉÉRIQUES', 11, {
    difficulte: 10, descripteur: 'Animal', gabarit: '2', perception: 15, sens: ['vision des ombres'], defense: 16, armure: 'ecailles', sante: 20,
    folie: 0, corruption: 0, attributs: attr(15, 10, 7, 12), vitesse: 12, immunites: { degats: [], afflictions: ['effraye'] },
    attaques: [A('Sabots et morsure', 'melee', null, 5, 0, '1d6 + 1')],
    actionsSpeciales: ['Galop']
  });
});

// ---------------------------------------------------------------------------
// Fidélité au livre : relit le texte extrait quand il est présent sur le poste du MJ (tmp/ n'est pas versionné).
// Dossier du texte : variable OMBRE_LIVRES (un worktree n'a pas de tmp/), sinon tmp/ombre/livres-brut du dépôt.
// ---------------------------------------------------------------------------

const CORPUS = process.env.OMBRE_LIVRES ? pathToFileURL(process.env.OMBRE_LIVRES.replace(/[\\/]?$/, '/'))
  : new URL('../../../tmp/ombre/livres-brut/', import.meta.url);

/**
 * Normalisation commune au livre et aux fiches : accents, casse, apostrophes, tirets, césures de fin de ligne
 * (« dé- gâts »), espaces avant un chiffre (« 1 000 », « Force10 », « 1d6 + 1 ») ignorés.
 */
const norm = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').normalize('NFKC')
  .replace(/[’‘]/g, "'").replace(/[­\b]/g, '').replace(/[‐‑–—]/g, '-')
  .replace(/[  \s]+/g, ' ').replace(/([a-z])- ([a-z])/gi, '$1$2').replace(/ (?=\d)/g, '').toLowerCase().trim();

// Un champ peut être coupé dans le livre par une autre colonne, un en-tête ou un changement de page :
// on le découpe en fragments, chacun doit figurer dans le texte, dans l'ordre, après le précédent.
const MAX_FRAGMENTS = 6;
function chercher(champ, texte, depuis) {
  const mots = norm(champ).split(' ').filter(Boolean);
  let curseur = depuis, i = 0, nb = 0;
  while (i < mots.length) {
    let j = i, pos = -1;
    for (let k = mots.length; k > i; k--) {
      const p = texte.indexOf(mots.slice(i, k).join(' '), curseur);
      if (p >= 0) { j = k; pos = p; break; }
    }
    if (pos < 0 || ++nb > MAX_FRAGMENTS) return -1;
    curseur = pos + mots.slice(i, j).join(' ').length;
    i = j;
  }
  return curseur;
}
/** Les morceaux doivent se suivre dans le texte ; renvoie le premier morceau introuvable, sinon null. */
function suite(morceaux, texte) {
  let curseur = 0;
  for (const m of morceaux) {
    const c = chercher(m, texte, curseur);
    if (c < 0) return m;
    curseur = c;
  }
  return null;
}

test('fidélité : chaque valeur des fiches se retrouve sur la page de la fiche (ou les deux suivantes), dans l’ordre du livre',
  { skip: !existsSync(CORPUS) && 'texte des livres absent (tmp/ombre)' }, () => {
    const manques = [];
    for (const [code, prefixe] of Object.entries(LIVRES)) {
      if (!liste(code).length) continue;
      const fichier = readdirSync(CORPUS).find(f => f.startsWith(prefixe) && f.endsWith('.txt'));
      const parts = readFileSync(new URL(fichier, CORPUS), 'utf8').split(/=== PAGE PDF (\d+) ===\n/);
      const pages = {};
      for (let i = 1; i < parts.length; i += 2) pages[Number(parts[i]) - (DECALAGE[code] ?? 2)] = norm(parts[i + 1]);
      for (const c of liste(code)) {
        const p = c.source.page;
        const texte = [p, p + 1, p + 2].map(n => pages[n] ?? '').join(' ');
        const verifier = (libelle, morceaux) => {
          const m = suite(morceaux.filter(x => x !== null && x !== undefined && x !== ''), texte);
          if (m !== null) manques.push(`${code} ${c.nom} p. ${p} : ${libelle} « ${m} »`);
        };
        verifier('nom', [c.nom]);
        if (c.difficulte !== null) verifier('difficulté', [`difficulté ${c.difficulte}`]);
        verifier('descripteur', [c.descripteur, `gabarit ${c.gabarit}`]);
        if (c.perception !== null) verifier('perception', [`perception ${c.perception}`, ...c.sens]);
        if (c.defense !== null) verifier('défense', [`défense ${c.defense}`]);
        if (c.sante !== null) verifier('santé', [`santé ${c.sante}`]);
        if (c.folie !== null) verifier('folie', [`folie ${c.folie}`]);
        if (c.corruption !== null) verifier('corruption', [`corruption ${c.corruption}`]);
        const attrs = [['force', 'force'], ['agilite', 'agilité'], ['intellect', 'intellect'], ['volonte', 'volonté']];
        for (const [k, mot] of attrs) {
          const v = c.attributs[k];
          if (v === null) continue;
          // « Intelligence 11 » pour Intellect (NEC p. 8)
          if (suite([`${mot} ${v}`], texte) !== null && !(k === 'intellect' && suite([`intelligence ${v}`], texte) === null)) {
            manques.push(`${code} ${c.nom} p. ${p} : ${mot} ${v}`);
          }
        }
        if (c.vitesse !== null) verifier('vitesse', [`vitesse ${c.vitesse}`, ...c.deplacements]);
        for (const t of [...c.traits, ...c.attaquesSpeciales, ...c.actionsSpeciales, ...c.finDuRound]) verifier(t.nom, [t.nom, t.texte]);
        for (const a of c.attaques) {
          verifier(`attaque ${a.nom}`, [a.nom, `${a.bonus < 0 ? '-' : '+'}${Math.abs(a.bonus)}`, a.degats, a.extra20]);
          for (const t of a.talents ?? []) verifier(`talent ${t.nom}`, [t.nom, t.texte]);
        }
        if (c.magie) {
          verifier('puissance', [`puissance ${c.magie.puissance}`]);
          for (const s of c.magie.sorts) verifier(`sort ${s.nom}`, [`${s.nom} (${s.utilisations})`]);
        }
      }
    }
    assert.deepEqual(manques.slice(0, 30), [], `${manques.length} valeurs introuvables`);
  });
