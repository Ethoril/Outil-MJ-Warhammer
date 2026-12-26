// Tests de contrat de la liaison outil MJ ↔ RPG Map Display (contrat de liaison, version 3) : un décalage entre émetteur
// et récepteur doit se voir ici, pas à la table. Le jeu de messages exemples et sa validation de forme vivent dans
// tests/fixtures/liaison-carte-exemples.mjs, source unique recopiée dans RPG Map Display (tests/contratLiaisonExemples.mjs)
// par tools/recopier-donnees-communes.mjs. Côté outil MJ :
// - ce qu'émettent les producteurs réels (Warhammer, Imperium Maledictum, L'Appel de Cthulhu) passe la validation, et
//   Warhammer émet chaque type du sens outil → carte au moins une fois ;
// - le récepteur de l'outil traite chaque exemple du sens carte → outil, avec l'effet attendu.
// Le récepteur de la carte et ses producteurs ont leur pendant dans RPG Map Display (tests/contratLiaison.test.mjs).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  VERSION_LIAISON, TYPES_OUTIL_VERS_CARTE, TYPES_CARTE_VERS_OUTIL, MARQUEURS, ISSUES_ATTAQUE, LABEL_IMPACT_MAX, LABEL_AURA_MAX, NATURES_AURA, OBSCURITES_AURA,
  EXEMPLES, EXEMPLES_INVALIDES, validerMessage
} from '../../fixtures/liaison-carte-exemples.mjs';
import { createMapLink, MOUNT_NOT_ADJACENT_MESSAGE } from '../../../js/core/map-link.js';
import { MAP_LINK_VERSION, MARQUEURS_CARTE, ATTACK_OUTCOMES, IMPACT_LABEL_MAX } from '../../../js/core/map-link-protocol.js';
import { payloadsDesAuras, NOM_AURA_MAX, NATURES_AURA as NATURES_MOTEUR, OBSCURITES_AURA as OBSCURITES_MOTEUR } from '../../../js/core/auras-carte.js';
import { offScenePjParticipants, mapMaxHpOf } from '../../../js/core/map-link-state.js';
import { BEAST_PROFILES, applyBeastForm, revertBeastForm } from '../../../js/core/v5-magic-arbitrations.js';
import { LIAISON_CARTE } from '../../../js/data/donnees-communes.js';
import { recopier, RECOPIES, SOURCE_EXEMPLES_LIAISON } from '../../../tools/recopier-donnees-communes.mjs';
import { ajouterProfil as ajouterProfilImperium } from '../../../imperium/profils.js';
import { reserveDeDepart as reserveImperium } from '../../../imperium/donnees-depart.js';
import * as RencontreImperium from '../../../imperium/rencontre.js';
import { creerLiaisonCarte as liaisonImperium } from '../../../imperium/projection-carte.js';
import { creerReserve as reserveCthulhu, ajouterArme as ajouterArmeCthulhu, ajouterProfil as ajouterProfilCthulhu } from '../../../cthulhu/profils.js';
import { ARMES_DEPART as ARMES_CTHULHU, CREATURES_DEPART as CREATURES_CTHULHU } from '../../../cthulhu/donnees-depart.js';
import * as RencontreCthulhu from '../../../cthulhu/rencontre.js';
import { creerLiaisonCarte as liaisonCthulhu } from '../../../cthulhu/projection-carte.js';

const racine = new URL('../../../', import.meta.url);

/** Erreurs de validation d'une suite de messages, chacune préfixée de son numéro d'ordre et de son type. */
const erreursDe = messages => messages.flatMap((message, i) => validerMessage(message).map(erreur => `#${i} ${erreur}`));
/** Canal factice : garde une copie de chaque message posté. */
const canal = envoyes => ({ postMessage: message => envoyes.push(structuredClone(message)), onmessage: null, close() {} });
/** Message de la carte vers l'outil MJ, comme le poste RPG Map Display. */
const deLaCarte = (type, payload = {}) => ({ v: MAP_LINK_VERSION, type, seq: 1, at: 0, from: 'map', payload });

// --- Le jeu d'exemples ----------------------------------------------------------------------------------------------

test('jeu d’exemples : chaque type des deux sens a son exemple, chaque exemple est conforme, noms uniques', () => {
  const types = new Set(EXEMPLES.map(exemple => exemple.message.type));
  for (const type of [...TYPES_OUTIL_VERS_CARTE, ...TYPES_CARTE_VERS_OUTIL]) assert.ok(types.has(type), `aucun exemple pour ${type}`);
  assert.equal(new Set(EXEMPLES.map(exemple => exemple.nom)).size, EXEMPLES.length, 'noms d’exemples uniques');
  for (const exemple of EXEMPLES) {
    assert.deepEqual(validerMessage(exemple.message), [], exemple.nom);
    assert.ok(exemple.effet, `${exemple.nom} : effet attendu décrit`);
  }
  assert.ok(Object.isFrozen(EXEMPLES) && Object.isFrozen(EXEMPLES[0].message.payload), 'exemples gelés');
});

test('validation : chaque exemple invalide est refusé avec son erreur, en français', () => {
  assert.ok(EXEMPLES_INVALIDES.length >= 10);
  for (const { nom, message, erreur } of EXEMPLES_INVALIDES) {
    const erreurs = validerMessage(message);
    assert.ok(erreurs.some(texte => texte.includes(erreur)), `${nom} : « ${erreur} » attendu dans ${JSON.stringify(erreurs)}`);
  }
  assert.deepEqual(validerMessage(null), ['message : un objet { v, type, seq, at, from, payload } est attendu (§2.2)']);
});

test('jeu d’exemples et outil MJ partagent les mêmes constantes du contrat (version, marqueurs, issues, libellé)', () => {
  assert.equal(VERSION_LIAISON, LIAISON_CARTE.version);
  assert.equal(VERSION_LIAISON, MAP_LINK_VERSION);
  assert.deepEqual([...MARQUEURS], [...MARQUEURS_CARTE]);
  assert.deepEqual([...ISSUES_ATTAQUE], [...ATTACK_OUTCOMES]);
  assert.equal(LABEL_IMPACT_MAX, IMPACT_LABEL_MAX);
  // Auras (§10.2) : libellé, natures et obscurité du moteur = celles du contrat
  assert.equal(LABEL_AURA_MAX, NOM_AURA_MAX);
  assert.deepEqual([...NATURES_AURA], [...NATURES_MOTEUR]);
  assert.deepEqual([...OBSCURITES_AURA], [...OBSCURITES_MOTEUR]);
});

test('recopie : le jeu d’exemples part dans la carte seulement, en LF ; une copie modifiée fait échouer --check', () => {
  const recopie = RECOPIES.find(entree => entree.source === SOURCE_EXEMPLES_LIAISON);
  assert.deepEqual(recopie?.copies, { carte: 'tests/contratLiaisonExemples.mjs' });
  assert.ok(!readFileSync(new URL(SOURCE_EXEMPLES_LIAISON, racine), 'utf8').includes('\r'), 'source en LF');
  const carte = join(mkdtempSync(join(tmpdir(), 'exemples-liaison-')), 'carte');
  mkdirSync(carte);
  assert.equal(recopier({ depots: { carte }, check: true, recopies: [recopie] }).ok, false, 'copie absente');
  assert.equal(recopier({ depots: { carte }, recopies: [recopie] }).ok, true);
  assert.equal(recopier({ depots: { carte }, check: true, recopies: [recopie] }).ok, true);
  const copie = join(carte, recopie.copies.carte);
  writeFileSync(copie, readFileSync(copie, 'utf8').replace("'fx.attack'", "'fx.atack'"));
  const derive = recopier({ depots: { carte }, check: true, recopies: [recopie] });
  assert.equal(derive.ok, false);
  assert.match(derive.lignes.join('\n'), /carte : copie différente de la source \(.*contratLiaisonExemples\.mjs\) ← tests\/fixtures\/liaison-carte-exemples\.mjs/);
});

// --- Producteurs de l'outil MJ : Warhammer ---------------------------------------------------------------------------

const profils = {
  'prof-r': { id: 'prof-r', name: 'Renaut (profil)', kind: 'PJ', tokenColor: '#AA3322', maxHp: 12, movement: 4, caracs: { M: 4 } }
};
const renaut = {
  id: 'r', kind: 'PJ', persistentCharacterId: 'c1', profileId: 'prof-r', name: 'Renaut', camp: 'pj', zone: 'active', hp: 12, maxHp: 12,
  init: 50, fortune: 2, movement: 4,
  caracs: { CC: 40, CT: 40, F: 30, E: 30, Int: 52, FM: 45, Ag: 40, I: 40, Dex: 40, Soc: 31, M: 4 },
  skills: [{ name: 'Langue (Magick)', total: 60 }, { name: 'Focalisation', total: 60 }], talents: [], states: [], equipment: [],
  armor: { head: 0, body: 0, arms: 0, legs: 0 }, extensions: { v5: { ownMountId: 'h' } }
};
const orc = {
  id: 'o', kind: 'PNJ', name: 'Orc', camp: 'ennemi', zone: 'active', hp: 10, maxHp: 10, movement: 4,
  states: [{ name: 'Sonné', level: 2 }, { name: 'À terre' }, { name: 'Bénédiction de Sigmar', level: 1 }], extensions: { v5: {} }
};
const destrier = {
  id: 'h', kind: 'Créature', name: 'Destrier', camp: 'pj', zone: 'active', hp: 20, maxHp: 22, size: 'Grande', movement: 8,
  states: [{ name: 'Exténué', level: 1 }], extensions: { v5: { mountOf: 'r' } }
};
const sauteur = {
  id: 'g', kind: 'Créature', name: 'Gnoblar sauteur', camp: 'ennemi', zone: 'active', hp: 6, maxHp: 6, movement: 3,
  traits: ['Bounce'], states: [], extensions: { v5: {} }
};
const avecV5 = (participant, patch) => ({ ...participant, extensions: { ...participant.extensions, v5: { ...participant.extensions.v5, ...patch } } });

/** Liaison Warhammer (`createMapLink`, celle de js/main.js) sur une scène modifiable. */
function liaisonWarhammer({ scene: depart = [], onRan, onTurnReset } = {}) {
  let scene = depart;
  let actif = null;
  let horloge = 1_000;
  const envoyes = [];
  const lien = createMapLink({
    channel: canal(envoyes),
    getParticipants: () => [...scene, ...offScenePjParticipants([{ id: 'c1', profileId: 'prof-r', name: 'Renaut', hp: 12, maxHp: 12, states: [] }], scene, id => profils[id] ?? null)],
    getActiveId: () => actif,
    getAuras: () => payloadsDesAuras(scene, 1), // comme js/main.js : auras en cours des participants de la scène
    maxHpOf: participant => mapMaxHpOf(participant, profils[participant.profileId]),
    imageUrlOf: participant => (participant.id === 'h' ? 'maps/tokens/destrier.webp' : participant.kind === 'PNJ' ? 'maps/tokens/orc.webp' : null),
    formImageUrlOf: participant => (participant.extensions?.v5?.beastForm ? 'maps/tokens/loup.webp' : null),
    colorOf: participant => profils[participant.profileId]?.tokenColor ?? null,
    now: () => horloge,
    ...(onRan ? { onRan } : {}), ...(onTurnReset ? { onTurnReset } : {}),
    setTimer: () => 0, clearTimer: () => {}
  });
  return {
    lien, envoyes,
    carte: (type, payload) => { horloge += 100; lien.onMessage(deLaCarte(type, payload)); },
    poser: suivante => { scene = suivante; lien.refresh(); },
    annuler: suivante => { scene = suivante; lien.undone(); lien.refresh(); },
    activer: id => { actif = id; lien.refresh(); },
    attendre: ms => { horloge += ms; }
  };
}

test('producteurs Warhammer : chaque type du sens outil → carte est émis, et tout ce qui part est conforme au contrat', async () => {
  const t = liaisonWarhammer();
  t.carte('map.hello'); // mj.snapshot, mj.roster, mj.engagements, mj.turn
  t.poser([renaut, orc, destrier, sauteur]); // token.add (PNJ, monture, porteur de Bond)
  for (const ref of ['pj:c1', 'p:o', 'p:h', 'p:g']) t.carte('map.placed', { ref, levelId: 'rdc' });
  t.activer('r'); // mj.turn
  t.lien.queryDistance(renaut, orc); // mj.distanceQuery
  const impact = t.lien.queryImpact({ label: 'Boule de feu', radiusCells: 3, caster: renaut, candidates: [orc, sauteur] }); // mj.impactQuery
  t.lien.cancelImpact(impact.queryId); // mj.impactCancel
  // Résolution d'attaque appliquée par le Store (Bus 'resolution:applied') : fx.attack, coup qui porte et dégâts chiffrés.
  t.lien.onResolutionApplied({ status: 'applied', resolution: { attack: true, hit: true, targetId: 'o', input: { actor: { id: 'r' }, target: { id: 'o', hp: 10 } } },
    state: { participants: [{ id: 'o', hp: 6 }] } });
  t.lien.onResolutionApplied({ status: 'applied', resolution: { attack: true, hit: false, targetId: 'r', opposition: { winner: 'defender' },
    defenderTest: { kind: 'melee' }, input: { actor: { id: 'o' }, target: { id: 'r', hp: 12 } } }, state: { participants: [] } });
  // Commandes appliquées par le Store (Bus 'command:applied') : sort chiffré, prière, Régénération, Élan pris.
  const etat = (...participants) => ({ combat: { participants }, log: [] });
  t.lien.onCommandApplied({ type: 'v5-spell-execution-apply', facts: { power: 'spell', actorId: 'r', targetIds: ['o'], contract: { domain: 'fire', effects: { type: 'magic-missile' } }, result: { spellSuccess: true } },
    before: etat(renaut, orc), after: etat(renaut, { ...orc, hp: orc.hp - 2 }) }); // fx.spell
  t.lien.onCommandApplied({ type: 'v5-divine-prayer', facts: { power: 'prayer', actorId: 'r', targetIds: ['r'], contract: { deity: 'Sigmar', type: 'blessing' }, result: { success: true, wrath: { triggered: false } } },
    before: etat(renaut, orc), after: etat(renaut, orc) }); // fx.prayer
  t.lien.onCommandApplied({ type: 'regeneration', before: etat(orc), after: { ...etat(avecV5(orc, { hasMomentum: true })), log: [{ id: 'l1', actorId: 'o', detail: { kind: 'regeneration', healed: 3 } }] } }); // fx.trait, fx.point
  t.lien.onCommandApplied({ type: 'set-participant-position', before: etat(renaut), after: etat(avecV5(renaut, { position: { cover: true } })) }); // fx.action
  const orcBlesse = { ...orc, hp: 6 };
  t.poser([renaut, orcBlesse, destrier, sauteur]); // token.state + fx.wound
  const torche = { id: 'aura-torche', nom: 'Éclat intérieur', rayonM: 6, nature: 'light', obscures: null, suit: true, depuisRound: 1, rounds: null, source: null };
  const nuit = { id: 'aura-nuit', nom: 'Nuée de projectiles', rayonM: 1, nature: 'darkness', obscures: 'partial', suit: false, depuisRound: 1, rounds: null, source: null };
  t.poser([{ ...renaut, extensions: { ...renaut.extensions, aurasCarte: [torche] } }, { ...orcBlesse, extensions: { ...orcBlesse.extensions, aurasCarte: [nuit] } }, destrier, sauteur]); // mj.aura
  t.poser([{ ...renaut, extensions: { ...renaut.extensions, aurasCarte: [torche] } }, orcBlesse, destrier, sauteur]); // mj.auraEnd (l'Orc perd la sienne)
  const remonte = t.lien.requestMount({ rider: renaut, mount: destrier }); // mount.request
  t.carte('mount.accepted', { riderRef: 'pj:c1', mountRef: 'p:h' });
  assert.deepEqual(await remonte, { ok: true });
  t.poser([avecV5(renaut, { mounted: true, mountId: 'h' }), orcBlesse, destrier, sauteur]); // pion monté (rider)
  t.poser([avecV5(renaut, { mounted: false }), orcBlesse, destrier, sauteur]); // mount.split
  const loup = applyBeastForm(renaut, BEAST_PROFILES.wolf).participant;
  t.poser([loup, orcBlesse, destrier, sauteur]); // formImageUrl
  t.poser([revertBeastForm({ ...loup, hp: loup.hp - 3 }).participant, orcBlesse, destrier, sauteur]);
  const engage = (personne, ...autres) => avecV5(personne, { engagements: Object.fromEntries(autres.map(id => [id, { since: 1, lastAttackRound: 1 }])) });
  t.poser([engage(renaut, 'o'), engage(orcBlesse, 'r'), destrier, sauteur]); // mj.engagements
  t.poser([renaut, avecV5({ ...orc, hp: 0 }, { dead: true, deathCause: 'fire' }), destrier, sauteur]); // fx.death
  t.lien.undone(); // rien n'a changé : rien ne part
  t.poser([renaut, destrier, sauteur]); // token.remove
  t.annuler([renaut, orc, destrier, sauteur]); // fx.undo : la mort s'efface, le pion revient
  t.activer(null); // mj.turn hors tour
  t.attendre(5_000);
  t.lien.tick(); // mj.ping

  assert.deepEqual(erreursDe(t.envoyes), []);
  const emis = new Set(t.envoyes.map(message => message.type));
  assert.deepEqual(TYPES_OUTIL_VERS_CARTE.filter(type => !emis.has(type)), [], 'types du contrat jamais émis par Warhammer');
  assert.ok(t.envoyes.every(message => TYPES_OUTIL_VERS_CARTE.includes(message.type)), 'rien d’émis hors du sens outil → carte');
  const etats = t.envoyes.filter(message => message.type === 'token.state' || message.type === 'token.add').map(message => message.payload);
  assert.ok(etats.some(etat => etat.mounted === true && etat.rider?.ref === 'p:h'), 'un pion monté a bien été émis');
  assert.ok(etats.some(etat => etat.formImageUrl === 'maps/tokens/loup.webp'), 'une Forme bestiale a bien été émise');
  assert.ok(etats.some(etat => etat.bondCells > 0), 'un porteur de Bond a bien été émis');
  assert.deepEqual(t.envoyes.filter(message => message.type === 'mj.aura').map(message => message.payload.auraId), ['aura-torche', 'aura-nuit'], 'auras posées');
  assert.deepEqual(t.envoyes.filter(message => message.type === 'mj.auraEnd').map(message => message.payload.auraId), ['aura-nuit', 'aura-torche'], 'auras finies');
  assert.ok(etats.some(etat => etat.markers.includes('fatigued') && !('fatigued' in etat.markerLevels)), 'niveau 1 : marqueur sans niveau');
});

test('producteurs Warhammer : les 49 messages du scénario d’or (tests/fixtures/liaison-carte-messages-golden.json) sont conformes', () => {
  const { messages } = JSON.parse(readFileSync(new URL('tests/fixtures/liaison-carte-messages-golden.json', racine), 'utf8'));
  assert.ok(messages.length >= 40);
  // La fixture d'or retire `at` (horodatage variable) : on le remet pour la validation.
  assert.deepEqual(erreursDe(messages.map(message => ({ ...message, at: 0 }))), []);
});

// --- Producteurs de l'outil MJ : Imperium Maledictum et L'Appel de Cthulhu -------------------------------------------

/** Liaison d'un autre jeu (`creerLiaisonCarte`) sur un état de séance `{ reserve, rencontre }` modifiable. */
function liaisonAutreJeu(creer, reserve) {
  let etat = { reserve, rencontre: null };
  const envoyes = [];
  const lien = creer({ channel: canal(envoyes), getEtat: () => etat, now: () => 1000, setTimer: () => 0, clearTimer: () => {} });
  lien.onMessage(deLaCarte('map.hello'));
  return { lien, envoyes, poser: rencontre => { etat = { reserve, rencontre }; lien.refresh(); } };
}

test('producteurs Imperium : conditions mineures et majeures, monture, engagement, tour, blessure, mort, retrait — tout est conforme', () => {
  let reserve = reserveImperium();
  reserve = ajouterProfilImperium(reserve, { id: 'helza', nom: 'Sœur Helza', kind: 'PJ', camp: 'pj', taille: 'moyenne', vitesse: 'normale',
    image: 'maps/tokens/joueurs/helza.webp', carac: { CC: 40, CT: 40, F: 37, E: 40, Ag: 40, Int: 40, Per: 40, FM: 51, Soc: 40 },
    competences: { Mêlée: 42 }, armure: 2, armes: ['epee'], resolution: 3, destinMax: 3 });
  reserve = ajouterProfilImperium(reserve, { id: 'destrier', nom: 'Destrier de guerre', kind: 'PNJ', role: 'troupe', camp: 'ennemi',
    taille: 'enorme', vitesse: 'rapide', image: 'maps/tokens/bestiaire/destrier.webp',
    carac: { CC: 45, CT: 30, F: 50, E: 50, Ag: 35, Int: 20, Per: 35, FM: 30, Soc: 20 }, competences: {}, armure: 3, armes: ['mains-nues'], resolution: 2 });
  const t = liaisonAutreJeu(liaisonImperium, reserve);
  let r = RencontreImperium.composerRencontre(reserve, ['helza', 'ganger', 'destrier']);
  t.poser(r);
  const changer = (id, patch) => ({ ...r, participants: r.participants.map(p => (p.id === id ? { ...p, ...patch } : p)) });
  const conditions = ['enflamme', 'hemorragique', 'extenue', 'empoisonne', 'entrave', 'sonne'];
  r = changer('ganger', { etats: conditions.map(id => ({ id, niveau: 'mineur' })) });
  t.poser(r);
  r = changer('ganger', { etats: conditions.map(id => ({ id, niveau: 'majeur' })) });
  t.poser(r);
  r = RencontreImperium.monterSurCreature(r, { id: 'helza', montureId: 'destrier' });
  t.poser(r);
  r = changer('destrier', { etats: [{ id: 'sonne', niveau: 'mineur' }, { id: 'a-terre' }] });
  t.poser(r);
  r = RencontreImperium.engager(r, 'helza', 'ganger');
  t.poser(r);
  r = RencontreImperium.commencerRound(r);
  t.poser(r);
  r = changer('ganger', { blessures: 5 });
  t.poser(r);
  r = changer('ganger', { etat: 'mort' });
  t.poser(r);
  t.poser(null);
  t.lien.tick();

  assert.deepEqual(erreursDe(t.envoyes), []);
  const emis = new Set(t.envoyes.map(message => message.type));
  for (const type of ['mj.snapshot', 'token.add', 'token.state', 'mj.engagements', 'mj.turn', 'fx.wound', 'fx.death', 'token.remove']) {
    assert.ok(emis.has(type), `Imperium n’a pas émis ${type}`);
  }
  const etats = t.envoyes.filter(message => message.type === 'token.state').map(message => message.payload);
  assert.ok(etats.some(etat => etat.markers.includes('ablaze') && !('ablaze' in etat.markerLevels)), 'condition mineure : marqueur sans niveau');
  assert.ok(etats.some(etat => etat.markerLevels.ablaze === 2), 'condition majeure : niveau 2');
  assert.ok(etats.some(etat => etat.mounted === true && etat.rider?.markers.includes('stunned')), 'monture fusionnée avec ses conditions');
});

test('producteurs Cthulhu : instantané, réserve, blessure, inconscient, mort, retrait — tout est conforme', () => {
  let reserve = reserveCthulhu();
  for (const id of ['poing', 'couteau-grand', 'revolver-38', 'griffes-goule']) reserve = ajouterArmeCthulhu(reserve, ARMES_CTHULHU[id]);
  reserve = ajouterProfilCthulhu(reserve, { id: 'hale', nom: 'Margaret Hale', kind: 'PJ', image: 'maps/tokens/joueurs/hale.webp',
    carac: { FOR: 55, CON: 60, TAI: 55, DEX: 80, APP: 60, INT: 70, POU: 65, EDU: 65 }, chance: 70,
    competences: { 'Corps à corps': 45, Esquive: 50 }, armeMelee: 'couteau-grand', armeTir: 'revolver-38' });
  reserve = ajouterProfilCthulhu(reserve, CREATURES_CTHULHU.find(creature => creature.id === 'goule'));
  const t = liaisonAutreJeu(liaisonCthulhu, reserve);
  let r = RencontreCthulhu.composerRencontre(reserve, ['hale', 'goule']);
  t.poser(r);
  const changer = (id, patch) => ({ ...r, participants: r.participants.map(p => (p.id === id ? { ...p, ...patch } : p)) });
  r = RencontreCthulhu.commencerRound(r);
  t.poser(r);
  r = changer('goule', { pv: r.participants.find(p => p.id === 'goule').pv - 5 });
  t.poser(r);
  r = changer('hale', { pv: 0, etat: 'inconscient' });
  t.poser(r);
  r = changer('hale', { pv: 0, etat: 'mort' });
  t.poser(r);
  t.poser(null);
  t.lien.tick();

  assert.deepEqual(erreursDe(t.envoyes), []);
  const emis = new Set(t.envoyes.map(message => message.type));
  for (const type of ['mj.snapshot', 'token.add', 'token.state', 'mj.turn', 'fx.wound', 'fx.death', 'token.remove']) {
    assert.ok(emis.has(type), `Cthulhu n’a pas émis ${type}`);
  }
});

// --- Récepteur de l'outil MJ : chaque exemple du sens carte → outil -------------------------------------------------

/** Liaison Warhammer connectée, Renaut, l'Orc et le Destrier en scène (pj:c1, p:o, p:h), éventuellement posés. */
function outilConnecte({ poses = [] } = {}) {
  const vus = { ran: [], resets: [], adjacences: [], placements: [] };
  const t = liaisonWarhammer({ scene: [renaut, orc, destrier], onRan: ref => vus.ran.push(ref), onTurnReset: ref => vus.resets.push(ref) });
  t.lien.on('adjacency', paires => vus.adjacences.push(paires));
  t.lien.on('placement', vue => vus.placements.push(vue));
  t.carte('map.hello');
  for (const ref of poses) t.carte('map.placed', { ref, levelId: 'rdc' });
  t.envoyes.length = 0;
  return { ...t, vus, recevoir: exemple => t.lien.onMessage(structuredClone(exemple.message)) };
}

/** Effet attendu de chaque type reçu de la carte (contrat §2.3, §8.2, §10, §10.1). */
const RECEPTION_OUTIL = {
  'map.hello': async exemple => {
    const t = liaisonWarhammer({ scene: [renaut, orc] });
    t.envoyes.length = 0;
    t.lien.onMessage(structuredClone(exemple.message));
    assert.equal(t.lien.status(), 'connected');
    const instantane = t.envoyes.find(message => message.type === 'mj.snapshot');
    assert.deepEqual(instantane?.payload.tokens.map(etat => etat.ref).sort(), ['p:o', 'pj:c1'], 'instantané complet en réponse');
    assert.ok(t.envoyes.some(message => message.type === 'mj.roster'));
  },
  'map.ping': async exemple => {
    const t = liaisonWarhammer();
    t.envoyes.length = 0;
    t.lien.onMessage(structuredClone(exemple.message));
    assert.equal(t.lien.status(), 'connected');
    assert.deepEqual(t.envoyes.map(message => message.type), ['mj.ping'], 'écho du battement');
  },
  'map.placed': async exemple => {
    const t = outilConnecte();
    t.recevoir(exemple);
    assert.ok(t.lien.placement().placed.includes(exemple.message.payload.ref), 'participant « posé »');
    assert.equal(t.lien.isPlaced(orc), true);
  },
  'map.unplaced': async exemple => {
    const t = outilConnecte({ poses: [exemple.message.payload.ref] });
    t.recevoir(exemple);
    assert.ok(!t.lien.placement().placed.includes(exemple.message.payload.ref));
    assert.ok(t.lien.placement().pending.some(pion => pion.ref === exemple.message.payload.ref), 'de nouveau « à poser »');
  },
  'map.adjacency': async exemple => {
    const t = outilConnecte();
    t.recevoir(exemple);
    assert.deepEqual(t.vus.adjacences, [exemple.message.payload.pairs], 'suggestion d’engagement transmise');
  },
  'map.distance': async exemple => {
    const t = outilConnecte({ poses: ['pj:c1', 'p:o'] });
    const reponse = t.lien.queryDistance(renaut, orc);
    assert.equal(t.envoyes.at(-1).payload.queryId, exemple.message.payload.queryId, 'la demande attendue par l’exemple');
    t.recevoir(exemple);
    const { cells } = exemple.message.payload;
    const attendu = cells === null ? { ok: false, reason: 'unmeasurable' } : { ok: true, cells };
    const recu = await reponse;
    assert.deepEqual({ ok: recu.ok, ...(recu.ok ? { cells: recu.cells } : { reason: recu.reason }) }, attendu);
  },
  'map.ran': async exemple => {
    const t = outilConnecte();
    t.recevoir(exemple);
    assert.deepEqual(t.vus.ran, [exemple.message.payload.ref]);
  },
  'map.turnReset': async exemple => {
    const t = outilConnecte();
    t.recevoir(exemple);
    assert.deepEqual(t.vus.resets, [exemple.message.payload.ref]);
  },
  'map.impact': async exemple => {
    const t = outilConnecte();
    const { queryId, answer } = t.lien.queryImpact({ label: 'Boule de feu', radiusCells: 3, caster: renaut, candidates: [renaut, orc] });
    assert.equal(queryId, exemple.message.payload.queryId, 'la demande attendue par l’exemple');
    t.recevoir(exemple);
    const recu = await answer;
    if (exemple.message.payload.cancelled) assert.deepEqual(recu, { ok: false, reason: 'cancelled', queryId });
    else assert.deepEqual(recu, { ok: true, queryId, levelId: 'rdc', cell: exemple.message.payload.cell, refs: exemple.message.payload.refs, ids: ['r', 'o'] });
    assert.equal(t.lien.impactPending(), null);
  },
  'mount.accepted': async exemple => {
    const t = outilConnecte({ poses: ['pj:c1', 'p:h'] });
    const reponse = t.lien.requestMount({ rider: renaut, mount: destrier });
    t.recevoir(exemple);
    assert.deepEqual(await reponse, { ok: true });
  },
  'mount.refused': async exemple => {
    const t = outilConnecte({ poses: ['pj:c1', 'p:h'] });
    const reponse = t.lien.requestMount({ rider: renaut, mount: destrier });
    t.recevoir(exemple);
    assert.deepEqual(await reponse, { ok: false, reason: 'not-adjacent', message: MOUNT_NOT_ADJACENT_MESSAGE });
  }
};

test('récepteur de l’outil MJ : un effet attendu pour chaque type du sens carte → outil', () => {
  assert.deepEqual(Object.keys(RECEPTION_OUTIL).sort(), [...TYPES_CARTE_VERS_OUTIL].sort());
});

test('récepteur de l’outil MJ : chaque exemple de la carte est traité, avec l’effet attendu', async t => {
  for (const exemple of EXEMPLES.filter(e => TYPES_CARTE_VERS_OUTIL.includes(e.message.type))) {
    await t.test(exemple.nom, () => RECEPTION_OUTIL[exemple.message.type](exemple));
  }
});
