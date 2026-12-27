// Imperium Maledictum : écarts relevés à la relecture des livres (un test par point corrigé).
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { roulerCritiqueVehicule, tousLesTraitsVehicule, encArmeMonteeMax, peutMonterArmeMontee } from '../../../imperium/vehicules.js';
import { VEHICULES_CATALOGUE, POUVOIRS_CATALOGUE, PROTECTIONS_CATALOGUE, ARMES_CATALOGUE } from '../../../imperium/donnees/catalogue.js';
import { TALENTS_FAMILIERS_INQUISITION } from '../../../imperium/donnees/bestiaire-inquisition-joueur.js';
import { readFileSync, readdirSync } from 'node:fs';
import { rendreBibliotheque } from '../../../imperium/ui-bibliotheque.js';
import { TALENTS_INQUISITION_JOUEUR } from '../../../imperium/regles.js';
import { rendrePanneauCampagne } from '../../../imperium/ui-campagne.js';
import { creerCampagne, TABLE_RENCONTRES_WARP } from '../../../imperium/campagne.js';
import { composerRencontre, attaquerDistance, attaquerZone, passerTour, terminerEffetTemporaire, participant, appliquerEtat, mineCerebrale, ajouterVehicule, embarquerVehicule, critiqueVehicule } from '../../../imperium/rencontre.js';
import { rendreEffetsTemporaires, champsEffetsArme } from '../../../imperium/ui-armes.js';
import { verifierRencontre } from '../../../imperium/seance.js';
import { TABLE_TARIFS_VOIDSHIP } from '../../../imperium/campagne.js';
import { trouverArmeCatalogue } from '../../../imperium/donnees/catalogue.js';
import { creerReserve, ajouterArme, ajouterProfil, normaliserArme } from '../../../imperium/profils.js';

/** Dés scriptés : un appel par dé ; dé manquant -> RangeError. */
function desScriptes({ d100 = [], lancer = [] } = {}) {
  const jets = [...d100], valeurs = [...lancer];
  return {
    d100(meta) {
      const e = jets.shift();
      if (e === undefined) throw new RangeError(`d100 non scripté (${JSON.stringify(meta)})`);
      return typeof e === 'number' ? e : { jet: e.jet };
    },
    lancer(expression) {
      if (/^[+-]?\d+$/.test(String(expression).trim())) return Number(expression);
      const e = valeurs.shift();
      if (!e) throw new RangeError(`lancer non scripté (${expression})`);
      assert.equal(e[0], expression);
      return e[1];
    }
  };
}

const vehicule = id => VEHICULES_CATALOGUE.find(v => v.id === id);

// ---------------------------------------------------------------------------
// 1. Skorpius Dunerider (PL p. 111) : seule la zone des passagers est ouverte
// ---------------------------------------------------------------------------

test('Dunerider (PL p. 111) : trait open-passengers, pas open', () => {
  const v = vehicule('skorpius-dunerider');
  assert.ok(v.traits.some(t => t.id === 'open-passengers'));
  assert.ok(!v.traits.some(t => t.id === 'open'));
});

test('Dunerider : critique « chaque occupant » (aéronef 8-9) — le passager seul perd l’armure du véhicule', () => {
  const v = { ...vehicule('skorpius-dunerider'), equipageIds: ['pilote'], passagersIds: ['passager'] };
  const des = desScriptes({ d100: [10, 10], lancer: [['1d10', 8], ['1d10', 3], ['1d10', 3]] });
  const r = roulerCritiqueVehicule({ vehicule: v, occupants: [{ id: 'pilote' }, { id: 'passager' }] }, des);
  assert.equal(r.detail.chaqueOccupant, true);
  const par = Object.fromEntries(r.detail.occupants.map(o => [o.id, o.ignoreArmureVehicule]));
  assert.deepEqual(par, { pilote: false, passager: true });
});

test('open-passengers : la définition cite le MRG p. 84 et le Dunerider (PL p. 111)', () => {
  const d = tousLesTraitsVehicule()['open-passengers'];
  assert.equal(d.page, 84);
  assert.match(d.resume, /Mechanicus Joueur p\. 111/);
});

// ---------------------------------------------------------------------------
// 3. Inflict (état, majeur) : Hellhound p. 80 (Ablaze, Major), Bane Wolf p. 79 (même profil, Poisoned)
// ---------------------------------------------------------------------------

function tirerAvec(armeVehiculeId, vehiculeId) {
  const arme = vehicule(vehiculeId).armes.find(a => a.id === armeVehiculeId);
  assert.ok(arme, armeVehiculeId);
  return tirerArme(arme);
}

function tirerArme(arme, d100 = [45, 50, 50]) {
  let r = creerReserve();
  r = ajouterArme(r, arme);
  r = ajouterProfil(r, {
    id: 'tireur', nom: 'Tireur', kind: 'PJ', camp: 'pj',
    carac: { CC: 40, CT: 50, F: 40, E: 40, Ag: 40, Int: 40, Per: 40, FM: 40, Soc: 40 },
    competences: { Tir: 50, Tech: 50 }, armure: 0, armes: [arme.id], destinMax: 3
  });
  r = ajouterProfil(r, {
    id: 'cible', nom: 'Cible', kind: 'PNJ', camp: 'ennemi',
    carac: { CC: 40, CT: 40, F: 40, E: 40, Ag: 40, Int: 40, Per: 40, FM: 40, Soc: 40 },
    competences: {}, armure: 0, armes: [], destinMax: 0
  });
  let s = composerRencontre(r, ['tireur', 'cible']);
  s = { ...s, round: 1, ordre: ['tireur'], indexTour: 0 };
  return attaquerDistance(s, { id: 'tireur', cibleId: 'cible', armeId: arme.id, modeDefense: 'aucune' },
    desScriptes({ d100, lancer: [['1d10', 5], ['1d10', 5], ['1d10', 5]] }));
}

test('Hellhound (MRG p. 80) : le canon inferno enflamme (majeur) par une vraie attaque', () => {
  const s = tirerAvec('hellhound-canon-inferno', 'hellhound');
  assert.deepEqual(participant(s, 'cible').etats.find(e => e.id === 'enflamme'), { id: 'enflamme', niveau: 'majeur' });
});

test('Fusée de secours (MRG p. 58-59) : Enflammé n’est pas appliqué d’office, le journal rappelle la condition', () => {
  const s = tirerArme(trouverArmeCatalogue('fusee-de-secours'), [21, 50, 50]);
  const cible = participant(s, 'cible');
  assert.ok(cible.blessures > 0, 'la cible est blessée');
  assert.ok(!cible.etats.some(e => e.id === 'enflamme'));
  assert.ok(s.journal.some(l => /matière inflammable.*Macharian p\. 58-59/.test(l.texte)));
});

test('Bane Wolf (MRG p. 79) : le canon chimique empoisonne (majeur), même profil que le canon inferno', () => {
  const s = tirerAvec('hellhound-bane-wolf-canon-chimique', 'hellhound-bane-wolf');
  assert.deepEqual(participant(s, 'cible').etats.find(e => e.id === 'empoisonne'), { id: 'empoisonne', niveau: 'majeur' });
});

// ---------------------------------------------------------------------------
// 4-5. Pouvoirs : Cautérisation (4 moins le DR), Flétrissement et Cri psychique (différence de DR du test opposé)
// ---------------------------------------------------------------------------

const ligneBiblio = id => {
  const html = rendreBibliotheque({ reserve: creerReserve(), rencontre: null, campagne: null }, { biblio: { onglet: 'pouvoirs' } });
  const m = html.match(new RegExp('<li class="biblio-ligne" data-id="' + id + '">.*?</li>', 's'));
  assert.ok(m, id);
  return m[0];
};

test('Cautérisation (Core p. 177) : l’affichage dit « 4 moins le DR », pas « dégâts 4 »', () => {
  const l = ligneBiblio('cauterise');
  assert.match(l, /dégâts 4 − DR/);
  assert.doesNotMatch(l, /dégâts 4(?! − DR)/);
});

test('Flétrissement (p. 173) et Cri psychique (p. 184) : pas de « + DR » du test de manifestation', () => {
  for (const id of ['fletrissement', 'psychic-shriek']) {
    assert.equal(POUVOIRS_CATALOGUE.find(p => p.id === id).ajouteDR, false, id);
    assert.doesNotMatch(ligneBiblio(id), /\+DR/, id);
  }
});

// Dégâts imprimés « N + bonus de Willpower (+ SL) » : Core p. 169, 170, 172, 172-173, 178, 180 ; IPG p. 69, 72, 73, 73
const AVEC_BONUS_FM = [
  ['nova', 4, true], ['chatiment', 2, true], ['eclair-vital', 4, true], ['sangsue-de-vie', 3, false], ['plasma-torch', 4, false],
  ['crush', 3, true], ['eclair-de-force', 6, true], ['impregner-de-flamme', 3, false], ['cercle-de-feu', 3, true], ['lame-psychique', 3, false]
];

test('Pouvoirs à « N + bonus de FM » : la donnée le porte et la Bibliothèque l’affiche', () => {
  for (const [id, base, dr] of AVEC_BONUS_FM) {
    const p = POUVOIRS_CATALOGUE.find(x => x.id === id);
    assert.equal(p.degatsBase, base, id);
    assert.equal(p.ajouteBonusFM, true, id);
    assert.equal(p.ajouteDR, dr, id);
    assert.match(ligneBiblio(id), new RegExp(`dégâts ${base} \\+ bonus de FM${dr ? ' \\+DR' : ''}(?! \\+DR)`), id);
  }
});

test('Les autres pouvoirs à dégâts fixes n’affichent pas de bonus de FM', () => {
  const ids = AVEC_BONUS_FM.map(x => x[0]);
  for (const p of POUVOIRS_CATALOGUE.filter(x => x.degatsBase != null && !ids.includes(x.id))) {
    assert.notEqual(p.ajouteBonusFM, true, p.id);
    assert.doesNotMatch(ligneBiblio(p.id), /bonus de FM/, p.id);
  }
});

// ---------------------------------------------------------------------------
// 10. Options de montage : MRG p. 75 (Jet Bike, enc. 2), 81 (Plateforme de conformité, « a single Encumbrance 3 weapon »),
//     82 (Sentinel, enc. 3), 85 (Quad, enc. 3). Le trait porte sa valeur : sans elle, aucune arme ne se monte.
// ---------------------------------------------------------------------------

test('Options de montage : chaque véhicule porte l’encombrement maximal du livre', () => {
  const attendu = { 'jet-bike': 2, 'strider-compliance-platform': 3, sentinel: 3, 'sentinel-enclosed': 3, quadbike: 3 };
  for (const [id, max] of Object.entries(attendu)) {
    const v = vehicule(id);
    assert.ok(v, id);
    assert.equal(encArmeMonteeMax(v), max, id);
    assert.equal(peutMonterArmeMontee(v, { encombrement: max }), true, id);
    assert.equal(peutMonterArmeMontee(v, { encombrement: max + 1 }), false, id);
  }
});

test('Plateforme de conformité Vigilite : le Strider de base n’a pas de montage, la variante oui', () => {
  assert.ok(!vehicule('strider').traits.some(t => t.id === 'mount-options'));
  assert.ok(vehicule('strider-compliance-platform').traits.some(t => t.id === 'mount-options'));
});

// ---------------------------------------------------------------------------
// 11. Textes : Endurance, Force mentale, Explosion, Quadrupède, types des modifications, Attaque afflictive
// ---------------------------------------------------------------------------

test('Textes des données : « bonus d’Endurance » et « bonus de Force mentale », jamais Robustesse ni Volonté', () => {
  const dossier = new URL('../../../imperium/donnees/', import.meta.url);
  for (const f of readdirSync(dossier).filter(n => n.endsWith('.js'))) {
    const texte = readFileSync(new URL(f, dossier), 'utf8');
    assert.doesNotMatch(texte, /bonus de Robustesse/, f);
    assert.doesNotMatch(texte, /bonus de Volonté/, f);
  }
  assert.match(resumePouvoir('sangsue-de-vie'), /bonus de Force mentale/);
  for (const id of ['sceller-les-plaies', 'chair-ferrocrete', 'fletrissement']) assert.match(resumePouvoir(id), /bonus d’Endurance/, id);
});

test('Grenade à arc (PL p. 83) : l’Explosion du livre, pas une « zone de dispersion »', () => {
  const r = ARMES_CATALOGUE['grenade-a-arc'].resume;
  assert.doesNotMatch(r, /dispersion/);
  assert.match(r, /Explosion/);
});

test('Quadrupède (PL p. 89) : gravité nulle ou faible, murs et plafonds métalliques', () => {
  const r = PROTECTIONS_CATALOGUE.find(p => p.id === 'outil-servo-quadrupede').resume;
  assert.match(r, /Équilibre/);
  assert.match(r, /gravité nulle ou faible/);
  assert.match(r, /murs et plafonds métalliques/);
  assert.match(r, /Intermédiaire \(\+0\)/);
  assert.match(r, /Escalade/);
  assert.match(r, /Acrobaties/);
});

test('Modifications du PL (p. 90) : le livre imprime Sight, Combat, Support (et Armour)', () => {
  const type = id => PROTECTIONS_CATALOGUE.find(p => p.id === id).type;
  assert.equal(type('optiques-de-poursuite-rapide'), 'viseur');
  assert.equal(type('rayage-helicoidal-de-phase'), 'attache de combat');
  assert.equal(type('ventilation-thermique'), 'attache de support');
  assert.equal(type('plaquage-adamantin'), 'armure');
  assert.equal(type('generateur-neurostatique'), 'armure');
  const html = rendreBibliotheque({ reserve: creerReserve(), rencontre: null, campagne: null }, { biblio: { onglet: 'protections' } });
  assert.match(html.match(/data-id="ventilation-thermique">.*?<\/li>/s)[0], /Type : attache de support/);
});

test('Attaque afflictive (IPG p. 103) : l’effet peut changer pendant un repos', () => {
  const r = TALENTS_FAMILIERS_INQUISITION.find(t => t.id === 'inflicting-attack').resume;
  assert.match(r, /pendant un repos ou un temps libre/);
});

// ---------------------------------------------------------------------------
// 6-7. Résumés : Chair ferrocrète, Scrutation psychique, Radiesthésie, Apôtre du Lex
// ---------------------------------------------------------------------------

const resumePouvoir = id => POUVOIRS_CATALOGUE.find(p => p.id === id).resume;

test('Chair ferrocrète (Core p. 172) : le test qui met fin au pouvoir, avec la coquille de difficulté', () => {
  const r = resumePouvoir('chair-ferrocrete');
  assert.match(r, /Endurance/);
  assert.match(r, /opposé/);
  assert.match(r, /Intermédiaire \(\+0 ; le livre imprime \+20\)/);
});

test('Scrutation psychique (Core p. 169) : « talent ou Trait » et compétence au choix du MJ', () => {
  const r = resumePouvoir('scrutation-psychique');
  assert.match(r, /talent ou Trait/);
  assert.match(r, /choix du MJ/);
});

test('Radiesthésie (Core p. 174) : direction et distance, sans « exactes »', () => {
  const r = resumePouvoir('radiesthesie');
  assert.doesNotMatch(r, /exacte/);
  assert.match(r, /direction et distance/);
});

test('Apôtre du Lex (IPG p. 63) : Présence seulement contre qui peut craindre la loi impériale ; Rapport avec les enforcers', () => {
  const t = TALENTS_INQUISITION_JOUEUR.find(x => x.id === 'apostle-of-the-lex');
  assert.match(t.resume, /peut craindre/);
  assert.match(t.resume, /loi impériale/);
  assert.match(t.resume, /enforcers/);
});

// ---------------------------------------------------------------------------
// 8. Tarifs des services du MRG, en consultation (p. 89, 104-105, 107) ; Murmures en écho (p. 92)
// ---------------------------------------------------------------------------

test('Campagne : section repliée « Tarifs des services » (passages p. 89, soins p. 104-105, communications p. 107)', () => {
  const html = rendrePanneauCampagne({ reserve: creerReserve(), campagne: creerCampagne() });
  const m = html.match(/<details class="tarifs-services">(.*?)<\/details>\s*(?=<fieldset|$)/s);
  assert.ok(m, 'section repliée présente');
  const s = m[1];
  assert.match(s, /<summary>Tarifs des services/);
  assert.doesNotMatch(html, /<details class="tarifs-services" open/);
  // passages : 5 000 solars entre systèmes, 500 dans un même système (÷ 10)
  assert.match(s, /Pauvre/);
  assert.match(s, /5.000 solars/);
  assert.match(s, /500 solars dans un même système/);
  assert.match(s, /100.000 solars/);
  assert.match(s, /10.000 solars dans un même système/);
  // soins : 4 qualités x 7 actes, difficulté en français, page citée
  assert.equal((s.match(/Soigner les blessures/g) ?? []).length, 4);
  assert.match(s, /Médecine \(Int\), Accessible \(\+20\)/);
  assert.match(s, /MRG p\. 104/);
  assert.match(s, /MRG p\. 105/);
  assert.match(s, /300 solars \+ coût de l&#39;augmétique/);
  // communications : 9 méthodes, faction, note du livre
  assert.match(s, /Chœur astropathique/);
  assert.match(s, /6.000 solars/);
  assert.match(s, /Adeptus Astra Telepathica/);
  assert.match(s, /effort, les faveurs ou les pots-de-vin/);
  assert.match(s, /MRG p\. 107/);
  // consultation seule : aucun bouton, aucun champ
  assert.doesNotMatch(s, /<button|<input|<select/);
});

test('Murmures en écho (MRG p. 92, « Echoing Whispers »)', () => {
  const e = TABLE_RENCONTRES_WARP.find(x => x.id === 'murmures-echoiques');
  assert.equal(e.nom, 'Murmures en écho');
  assert.equal(e.page, 92);
});

test('Inflict sans niveau : la donnée reste telle quelle (mineur par défaut)', () => {
  const arme = { id: 'test-flamme', nom: 'Flamme', type: 'tir', specialisation: 'Tir (Arme longue)', degatsBase: 12, portee: 'moyenne', traits: [{ id: 'inflict', valeur: 'enflamme' }] };
  assert.deepEqual(normaliserArme(arme).traits, [{ id: 'inflict', valeur: 'enflamme' }]);
});

// ---------------------------------------------------------------------------
// 9. Grenade mindscrambler (PL p. 84) : seuls les non-blessés testent Discipline (Willpower) très ardu (-30) ; échec = Entravé 1d5 rounds
// ---------------------------------------------------------------------------

/** Dés par motif : `{ motif: [valeurs…] }` ; dé non prévu -> RangeError. */
function desParMotif(par) {
  const f = Object.fromEntries(Object.entries(par).map(([k, v]) => [k, [].concat(v)]));
  const tirer = m => {
    const v = f[m?.motif]?.shift();
    if (v === undefined) throw new RangeError('dé non prévu ' + JSON.stringify(m));
    return v;
  };
  return { d100: tirer, lancer: (e, m) => (/^\d+$/.test(e) ? Number(e) : tirer(m)) };
}

const BASE_MIND = { carac: { CC: 50, CT: 50, F: 40, E: 40, Ag: 40, Int: 40, Per: 40, FM: 40, Soc: 40 }, competences: { Tir: 60 }, destinMax: 3 };

/** Vex (zone 1) lance la grenade sur la zone 2, où se tiennent `cibles` : `[id, armure]`. */
function lancerMindscrambler(cibles, des, avant = s => s) {
  const s = avant(preparerMindscrambler(cibles));
  return attaquerZone(s, { id: 'vex', armeId: 'grenade-scrambler-mentale', zoneId: 'zone-2', esquive: 'aucune' }, des);
}

/** Rencontre prête au lancer : Vex en zone 1, `cibles` en zone 2 ; `g` = la grenade telle que la réserve la garde. */
function preparerMindscrambler(cibles, g = trouverArmeCatalogue('grenade-scrambler-mentale')) {
  let r = ajouterArme(creerReserve(), g);
  r = ajouterProfil(r, { ...BASE_MIND, id: 'vex', nom: 'Vex', initiativeFixe: 9, kind: 'PJ', camp: 'pj', armure: 0, armes: [g.id] });
  for (const [id, armure] of cibles) {
    r = ajouterProfil(r, { ...BASE_MIND, id, nom: id, initiativeFixe: 5, kind: 'PNJ', role: 'elite', camp: 'ennemi', armure, blessuresMaxFixe: 60, armes: [] });
  }
  const ids = ['vex', ...cibles.map(c => c[0])];
  const s0 = composerRencontre(r, ids, { zones: [1, 2].map(n => ({ id: `zone-${n}`, nom: `Zone ${n}`, traits: [] })) });
  return {
    ...s0, armes: r.armes, round: 1, ordre: ids, indexTour: 0,
    participants: s0.participants.map(({ armureDes: _d, ...p }) => ({ ...p, zoneId: p.id === 'vex' ? 'zone-1' : 'zone-2', reactionUtilisee: p.id !== 'vex' }))
  };
}

const entrave = (s, id) => participant(s, id).etats.some(e => e.id === 'entrave');
const nbTours = s => s.participants.length;
const finDeRoundComplet = s => { let r = s; for (let i = 0; i < nbTours(s); i++) r = passerTour(r, desParMotif({})); return r; };

test('Mindscrambler : un blessé n’est ni testé ni entravé', () => {
  const s = lancerMindscrambler([['blesse', 0]], desParMotif({ 'attaque-zone': 30 }));
  assert.ok(participant(s, 'blesse').blessures > 0);
  assert.equal(entrave(s, 'blesse'), false);
});

test('Mindscrambler : un non-blessé qui rate le test très ardu (-30) est entravé 1d5 rounds', () => {
  const s = lancerMindscrambler([['arme', 10]], desParMotif({ 'attaque-zone': 30, 'grenade-mindscrambler': 80, 'duree-mindscrambler': 3 }));
  assert.equal(participant(s, 'arme').blessures, 0);
  assert.equal(entrave(s, 'arme'), true);
  assert.equal(participant(s, 'arme').effetsTemporaires[0].rounds, 3);
  assert.match(s.journal.map(l => l.texte).join('\n'), /arme — Discipline \(Willpower du livre, FM\) 80/);
});

test('Mindscrambler : un non-blessé qui réussit le test n’est pas entravé', () => {
  const s = lancerMindscrambler([['arme', 10]], desParMotif({ 'attaque-zone': 30, 'grenade-mindscrambler': 5 }));
  assert.equal(entrave(s, 'arme'), false);
});

test('Mindscrambler : plusieurs cibles, chacune selon son cas (blessé, protégé qui rate, protégé qui réussit)', () => {
  const s = lancerMindscrambler([['blesse', 0], ['rate', 10], ['reussit', 10]],
    desParMotif({ 'attaque-zone': 30, 'grenade-mindscrambler': [80, 5], 'duree-mindscrambler': 2 }));
  assert.deepEqual(['blesse', 'rate', 'reussit'].map(id => entrave(s, id)), [false, true, false]);
});

test('Mindscrambler : l’état part au bout de la durée (fin de round)', () => {
  let s = lancerMindscrambler([['arme', 10]], desParMotif({ 'attaque-zone': 30, 'grenade-mindscrambler': 80, 'duree-mindscrambler': 2 }));
  s = finDeRoundComplet(s);
  assert.equal(entrave(s, 'arme'), true, 'encore un round');
  s = finDeRoundComplet(s);
  assert.equal(entrave(s, 'arme'), false, 'durée écoulée');
});

test('Mindscrambler : le MJ peut mettre fin à l’état avant terme (annulation)', () => {
  const s = lancerMindscrambler([['arme', 10]], desParMotif({ 'attaque-zone': 30, 'grenade-mindscrambler': 80, 'duree-mindscrambler': 4 }));
  const t = terminerEffetTemporaire(s, { id: 'arme', cle: participant(s, 'arme').effetsTemporaires[0].cle });
  assert.equal(entrave(t, 'arme'), false);
  assert.equal(participant(t, 'arme').effetsTemporaires.length, 0);
});

test('Mindscrambler : attaque ratée, personne n’est testé', () => {
  const s = lancerMindscrambler([['arme', 10]], desParMotif({ 'attaque-zone': 90 }));
  assert.equal(entrave(s, 'arme'), false);
});

// ---------------------------------------------------------------------------
// 11. Contre-vérification : critique « chaque occupant » par la rencontre (PL p. 111, MRG p. 72, 84)
// ---------------------------------------------------------------------------

/** Critique 8 (aéronef : chaque occupant teste Endurance) sur `vehiculeId`, par la rencontre ; tous ratent, 8 dégâts chacun. */
function critiqueChaqueOccupant(vehiculeId, occupants) {
  let r = creerReserve();
  for (const [id] of occupants) {
    r = ajouterProfil(r, { ...BASE_MIND, id, nom: id, kind: 'PNJ', camp: 'ennemi', armure: 0, blessuresMaxFixe: 60, armes: [] });
  }
  let s = composerRencontre(r, occupants.map(o => o[0]));
  s = { ...s, round: 1, ordre: occupants.map(o => o[0]), indexTour: 0 };
  s = ajouterVehicule(s, { ...vehicule(vehiculeId), id: 'v' });
  for (const [id, poste] of occupants) s = embarquerVehicule(s, { id, vehiculeId: 'v', poste });
  const n = occupants.length;
  s = critiqueVehicule(s, { vehiculeId: 'v' }, desParMotif({
    'critique-vehicule': [8, 8], 'occupant-endurance': Array(n).fill(90), 'occupant-touche': Array(n).fill(8),
    'controle-vehicule': 90, 'localisation-occupant': Array(n).fill(5)
  }));
  return Object.fromEntries(occupants.map(([id]) => [id, participant(s, id).blessures]));
}

test('Dunerider (PL p. 111, open-passengers) : l’équipage garde l’armure du véhicule (10), le passager la perd', () => {
  assert.deepEqual(critiqueChaqueOccupant('skorpius-dunerider', [['pilote', 'conducteur'], ['passager', 'passager']]), { pilote: 0, passager: 8 });
});

test('Aéronef fermé (Valkyrie) et ouvert (Landspeeder) : résultat inchangé, aucun n’ajoute l’armure du véhicule (MRG p. 72)', () => {
  assert.deepEqual(critiqueChaqueOccupant('valkyrie', [['pilote', 'conducteur'], ['passager', 'passager']]), { pilote: 8, passager: 8 });
  assert.deepEqual(critiqueChaqueOccupant('landspeeder', [['pilote', 'conducteur']]), { pilote: 8 });
});

// ---------------------------------------------------------------------------
// 12. Mindscrambler : livre cité (Mechanicus Joueur p. 84, pas IPG)
// ---------------------------------------------------------------------------

test('Mindscrambler : le badge et la fin de l’effet citent le Mechanicus Joueur p. 84', () => {
  let s = lancerMindscrambler([['c', 10]], desParMotif({ 'attaque-zone': 30, 'grenade-mindscrambler': 80, 'duree-mindscrambler': 1 }));
  const badge = rendreEffetsTemporaires(participant(s, 'c'));
  assert.match(badge, /\(Mechanicus Joueur p\. 84\)/);
  assert.doesNotMatch(badge, /IPG/);
  s = finDeRoundComplet(s);
  const fin = s.journal.map(l => l.texte).find(t => /fin de l'effet/.test(t));
  assert.match(fin, /Mechanicus Joueur p\. 84/);
  assert.doesNotMatch(fin, /IPG/);
});

test('Formulaire d’arme : Mindscrambler cite le Mechanicus Joueur p. 84, les autres effets restent IPG', () => {
  const html = champsEffetsArme(null);
  assert.match(html, /Mindscrambler[^<]*\(Mechanicus Joueur p\. 84\)/);
  assert.match(html, /Mine cérébrale[^<]*\(IPG p\. 89\)/);
  assert.doesNotMatch(html, /Mindscrambler[^<]*IPG/);
});

test('Mine cérébrale : badge toujours IPG p. 89', () => {
  const s = mineCerebrale(preparerMindscrambler([['c', 10]]), { cibleId: 'c' }, desParMotif({ 'mine-cerebrale': 99, 'duree-mine': 2 }));
  assert.match(rendreEffetsTemporaires(participant(s, 'c')), /\(IPG p\. 89\)/);
});

// ---------------------------------------------------------------------------
// 13. Condition subie à nouveau : passe à l'effet majeur (Core p. 356) ; l'état d'origine survit à l'effet
// ---------------------------------------------------------------------------

const niveauEntrave = (s, id) => participant(s, id).etats.find(e => e.id === 'entrave')?.niveau ?? null;
const dejaEntrave = niveau => s => appliquerEtat(s, { id: 'c', etat: 'entrave', niveau });

test('Mindscrambler sur une cible déjà Entravée (mineur) qui rate : majeur, puis retour au mineur à la fin des rounds', () => {
  let s = lancerMindscrambler([['c', 10]], desParMotif({ 'attaque-zone': 30, 'grenade-mindscrambler': 80, 'duree-mindscrambler': 1 }), dejaEntrave('mineur'));
  assert.equal(niveauEntrave(s, 'c'), 'majeur');
  s = finDeRoundComplet(s);
  assert.equal(niveauEntrave(s, 'c'), 'mineur', 'l’état d’origine reste');
});

test('Mindscrambler sur une cible déjà Entravée (mineur) : le MJ met fin à l’effet, retour au mineur', () => {
  const s = lancerMindscrambler([['c', 10]], desParMotif({ 'attaque-zone': 30, 'grenade-mindscrambler': 80, 'duree-mindscrambler': 4 }), dejaEntrave('mineur'));
  const t = terminerEffetTemporaire(s, { id: 'c', cle: 'mindscrambler' });
  assert.equal(niveauEntrave(t, 'c'), 'mineur');
});

test('Mindscrambler sur une cible déjà Entravée (majeur) : rien ne change, ni pendant ni après', () => {
  let s = lancerMindscrambler([['c', 10]], desParMotif({ 'attaque-zone': 30, 'grenade-mindscrambler': 80, 'duree-mindscrambler': 1 }), dejaEntrave('majeur'));
  assert.equal(niveauEntrave(s, 'c'), 'majeur');
  s = finDeRoundComplet(s);
  assert.equal(niveauEntrave(s, 'c'), 'majeur');
});

test('Mine cérébrale sur une cible déjà Sonnée (mineur) : majeur, puis retour au mineur', () => {
  let s = appliquerEtat(preparerMindscrambler([['c', 10]]), { id: 'c', etat: 'sonne', niveau: 'mineur' });
  s = mineCerebrale(s, { cibleId: 'c' }, desParMotif({ 'mine-cerebrale': 99, 'duree-mine': 1 }));
  assert.equal(participant(s, 'c').etats.find(e => e.id === 'sonne').niveau, 'majeur');
  s = finDeRoundComplet(s);
  assert.equal(participant(s, 'c').etats.find(e => e.id === 'sonne')?.niveau, 'mineur');
});

test('Mine cérébrale sur une cible sans état : Sonné mineur, qui part avec l’effet', () => {
  let s = mineCerebrale(preparerMindscrambler([['c', 10]]), { cibleId: 'c' }, desParMotif({ 'mine-cerebrale': 99, 'duree-mine': 1 }));
  assert.equal(participant(s, 'c').etats.find(e => e.id === 'sonne').niveau, 'mineur');
  s = finDeRoundComplet(s);
  assert.equal(participant(s, 'c').etats.some(e => e.id === 'sonne'), false);
});

// ---------------------------------------------------------------------------
// 14. Grenade enregistrée avant le champ `effets` : complétée à la lecture, rencontre en cours comprise
// ---------------------------------------------------------------------------

test('Rencontre en cours relue : la grenade sans `effets` retrouve l’effet mindscrambler', () => {
  const { effets: _e, ...vieille } = trouverArmeCatalogue('grenade-scrambler-mentale');
  const enCours = preparerMindscrambler([['blesse', 0], ['protege', 10]], vieille);
  assert.equal(enCours.armes[vieille.id].effets, undefined);
  const s = attaquerZone(verifierRencontre(enCours), { id: 'vex', armeId: vieille.id, zoneId: 'zone-2', esquive: 'aucune' },
    desParMotif({ 'attaque-zone': 30, 'grenade-mindscrambler': 80, 'duree-mindscrambler': 2 }));
  assert.equal(entrave(s, 'blesse'), false, 'blessé : ni test ni Entravé');
  assert.equal(entrave(s, 'protege'), true);
});

test('Rencontre relue : une liste d’effets vide choisie par le MJ reste vide', () => {
  const choisie = { ...trouverArmeCatalogue('grenade-scrambler-mentale'), effets: [] };
  const s = verifierRencontre(preparerMindscrambler([['c', 10]], choisie));
  assert.deepEqual(s.armes[choisie.id].effets, []);
});

// ---------------------------------------------------------------------------
// 15. Très ardu (-30) et non Intermédiaire (+0) : FM 40, jet 30 = échec
// ---------------------------------------------------------------------------

test('Mindscrambler : jet 30 contre FM 40 rate le test très ardu (seuil 10), qu’un test Intermédiaire réussirait', () => {
  const s = lancerMindscrambler([['c', 10]], desParMotif({ 'attaque-zone': 30, 'grenade-mindscrambler': 30, 'duree-mindscrambler': 2 }));
  assert.equal(entrave(s, 'c'), true);
});

// ---------------------------------------------------------------------------
// 16. Bibliothèque : dégâts sans partie fixe (Core p. 170, 173, 184)
// ---------------------------------------------------------------------------

test('Bibliothèque : Cri psychique, Brûlure et Flétrissement affichent leurs dégâts ; Commandement des flammes aucun', () => {
  assert.match(ligneBiblio('psychic-shriek'), /dégâts bonus de FM \+ différence de DR/);
  assert.match(ligneBiblio('brulure'), /dégâts bonus de FM(?! \+)/);
  assert.match(ligneBiblio('fletrissement'), /dégâts différence de DR/);
  assert.doesNotMatch(ligneBiblio('command-flames'), /dégâts/, 'Core p. 177 : aucun dégât');
});

// ---------------------------------------------------------------------------
// 17. Tarifs des passages, qualité Bon (MRG p. 89, « light freighters »)
// ---------------------------------------------------------------------------

test('Passage « Bon » : cargos légers', () => {
  assert.match(TABLE_TARIFS_VOIDSHIP.find(x => x.id === 'bon').exemples, /cargos légers/);
});
