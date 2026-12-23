// Suite du lot 7B : Forme éphémère (Core p. 353-354, IGG p. 139), zone d'une arme Null (IPG p. 78), lames démoniaques
// (IPG p. 80, 134), armes digitales (IPG p. 85) et attaque d'une zone : Explosion (Core p. 124), grenades (IPG p. 89-91).
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import * as R from '../../../imperium/rencontre.js';
import { creerReserve, ajouterArme, ajouterProfil, normaliserArme, normaliserProfil } from '../../../imperium/profils.js';
import { trouverArmeCatalogue, copierProfilPourReserve, completerProfil, BESTIAIRE_CATALOGUE, POUVOIRS_CATALOGUE } from '../../../imperium/donnees/catalogue.js';
import { ARMES_DIGITALES, TABLE_DAEMONBLADE_FEATURES, TABLE_DEFAUTS_DAEMONBLADE } from '../../../imperium/donnees/armes-inquisition.js';
import { ARMES_CORE } from '../../../imperium/donnees/armes-core.js';
import { EFFETS_ARMES_INQUISITION, protectionContreGaz, viseUneCible, viseUneZone } from '../../../imperium/regles.js';
import { seuilWarpDe } from '../../../imperium/psychique.js';
import { sondeAction } from '../../../imperium/saisie-des.js';
import { tirageLame, lireEffetsArme, lireWarpProfil, rendreAttaqueZone, rendreNuages } from '../../../imperium/ui-armes.js';

/** Dés par motif : { motif: valeur | [valeurs] } ; un motif non prévu fait échouer le test. */
function des(parMotif) {
  const files = Object.fromEntries(Object.entries(parMotif).map(([k, v]) => [k, [].concat(v)]));
  const vus = [];
  const tirer = meta => {
    vus.push(meta?.motif);
    const v = files[meta?.motif]?.shift();
    if (v === undefined) throw new RangeError(`dé non prévu : ${JSON.stringify(meta)}`);
    return v;
  };
  return { vus, d100: tirer, lancer: (expr, meta) => (/^\d+$/.test(expr) ? Number(expr) : tirer(meta)) };
}

const lame = (id, ...effets) => ({ ...trouverArmeCatalogue('lame-daemoniaque'), id, nom: id, effets: [...(trouverArmeCatalogue('lame-daemoniaque').effets ?? []), ...effets.map(e => ({ id: e, page: 80 }))] });
const LAMES = [...TABLE_DAEMONBLADE_FEATURES, ...TABLE_DEFAUTS_DAEMONBLADE].map(x => x.effetId);
const frag = Object.values(ARMES_CORE).find(a => a.traits.some(t => t.id === 'blast') && a.chargeur === null && a.degatsBase > 0);

const RESERVE = (() => {
  let r = creerReserve();
  const armes = [...['grenade-hallucinogene', 'grenade-psychotroke', 'grenade-psyk-out-ipg', 'grenade-rad', 'baton-null', 'epee-energetique', 'hache', 'epee', 'bombe-incendiaire', 'grenade-suffocante', 'grenade-a-toile', 'grenade-cant', 'charge-demolition', 'pistolet-a-toile'].map(trouverArmeCatalogue),
    frag, ...Object.values(ARMES_DIGITALES), ...LAMES.map(e => lame(e, e)), lame('lame-nue')];
  for (const a of armes) { assert.ok(a); r = ajouterArme(r, a); }
  const base = {
    carac: { CC: 50, CT: 50, F: 40, E: 40, Ag: 40, Int: 40, Per: 40, FM: 40, Soc: 40 },
    competences: { Mêlée: 60, Tir: 60, Endurance: 40, Réflexes: 40 }, armure: 0, destinMax: 3
  };
  r = ajouterProfil(r, { ...base, id: 'vex', nom: 'Vex', initiativeFixe: 9, kind: 'PJ', camp: 'pj', armes: armes.map(a => a.id).filter(a => a !== 'baton-null' && a !== 'enivrante') });
  r = ajouterProfil(r, { ...base, id: 'brann', nom: 'Brann', initiativeFixe: 7, kind: 'PJ', camp: 'pj', armes: ['baton-null'] });
  r = ajouterProfil(r, { ...base, id: 'gros', nom: 'Gros', initiativeFixe: 5, kind: 'PNJ', role: 'elite', camp: 'ennemi', blessuresMaxFixe: 60, armes: ['epee'] });
  r = ajouterProfil(r, { ...base, id: 'psy', nom: 'Psy', kind: 'PJ', camp: 'ennemi', armes: ['familier-demon'], psyker: { assermente: true, seuilWarpBonus: 0, pouvoirs: ['chatiment'] } });
  for (const id of ['horreur-rose', 'sanguinaire']) r = copierProfilPourReserve(id, r).reserve;
  return r;
})();
const ZONES = [1, 2, 3].map(n => ({ id: `zone-${n}`, nom: `Zone ${n}`, traits: [] }));
/** Rencontre prête, `acteur` au tour, dé d'armure des démons retiré pour isoler chaque effet. */
function rencontre(ids, { acteur = 'vex', patch = {}, zonesDe = {} } = {}) {
  const s = R.composerRencontre(RESERVE, ids, { zones: ZONES });
  return {
    ...s, armes: RESERVE.armes, round: 1, ordre: [acteur, ...ids.filter(i => i !== acteur)], indexTour: 0,
    participants: s.participants.map(({ armureDes: _d, ...p }) => ({ ...p, zoneId: zonesDe[p.id] ?? 'zone-1', ...patch[p.id] }))
  };
}
const P = (s, id) => R.participant(s, id);
/** Effets temporaires en cours : « clé:rounds ». */
const effets = (s, id) => (P(s, id).effetsTemporaires ?? []).map(e => `${e.cle}:${e.rounds}`);
const etats = (s, id) => P(s, id).etats.map(e => e.id).sort();
const dit = (s, re) => s.journal.some(l => re.test(l.texte));
/** Mêlée sans défense : l'Avantage qui en découle demande un choix d'inversion, le jet d'origine est gardé. */
function frappe(s, armeId, cibleId, d) {
  const r = R.attaquerMelee(s, { id: 'vex', cibleId, armeId, modeDefense: 'aucune' }, d);
  return r.enAttente?.type === 'inversion' ? R.choisirInversion(r, 'keep', d) : r;
}

// --- Données ---------------------------------------------------------------------------------------------------

test('Forme éphémère : les quatre horreurs la portent, et les fiches copiées avant le lot aussi', () => {
  assert.deepEqual(BESTIAIRE_CATALOGUE.filter(p => p.formeEphemere).map(p => p.id).sort(), ['gaazrek-weavemaster', 'horreur-bleue', 'horreur-de-soufre', 'horreur-rose']);
  const { formeEphemere: _f, ...ancienne } = BESTIAIRE_CATALOGUE.find(p => p.id === 'horreur-rose');
  assert.equal(completerProfil(ancienne).formeEphemere, true);
  assert.equal('formeEphemere' in normaliserProfil({ nom: 'X' }), false);
  assert.equal('protectionGaz' in normaliserProfil({ nom: 'X' }), false);
});

test('armes digitales (IPG p. 85, 87) : dégâts et traits du pistolet, plus Discret ; un tir, portée Courte', () => {
  for (const [id, pistolet] of [['laser', 'pistolet-laser'], ['inferno', 'pistolet-inferno'], ['aiguilles', 'pistolet-a-aiguilles']]) {
    const a = ARMES_DIGITALES[`arme-digitale-${id}`], p = ARMES_CORE[pistolet];
    const traits = l => l.map(t => `${t.id} ${t.valeur ?? ''}`.trim()).filter(t => t !== 'subtle').sort();
    assert.equal(a.degatsBase, p.degatsBase, id);
    assert.deepEqual(traits(a.traits), traits(p.traits), id);
    assert.ok(a.traits.some(t => t.id === 'subtle'));
    assert.deepEqual([a.chargeur, a.portee], [1, 'courte']);
  }
  const s = rencontre(['vex', 'gros'], { patch: { vex: { munitionsParArme: { 'arme-digitale-laser': 0 } } } });
  const r = R.recharger(s, { id: 'vex', armeId: 'arme-digitale-laser' });
  assert.equal(P(r, 'vex').munitionsParArme['arme-digitale-laser'], 0);
  assert.ok(dit(r, /ne se recharge pas/));
});

test('tables des lames démoniaques : chaque ligne mène à un effet connu du moteur', () => {
  const connus = new Set(EFFETS_ARMES_INQUISITION.map(e => e.id));
  for (const id of LAMES) assert.ok(connus.has(id), id);
  assert.equal(tirageLame('pouvoir', 35).coche, 'miroir');
  assert.equal(tirageLame('pouvoir', 35).decoche.length, 9);
  assert.equal(tirageLame('defaut', 100).coche, 'insoutenable');
  assert.equal(tirageLame('bizarrerie', 1).bizarrerie, TABLE_DAEMONBLADE_FEATURES[0].quirk);
  for (const jet of [0, 101, NaN]) assert.equal(tirageLame('pouvoir', jet), null);
  assert.equal(normaliserArme(lireEffetsArme(null, '', [], 'Un œil')).bizarrerie, 'Un œil');
  assert.equal('bizarrerie' in lireEffetsArme(null, '', []), false);
  assert.deepEqual(lireWarpProfil(null, { demon: false, armureDes: '', protections: [], formeEphemere: true, protectionGaz: 'bouchons' }), { formeEphemere: true, protectionGaz: 'bouchons' });
  assert.deepEqual(lireWarpProfil(null, { demon: false, armureDes: '', protections: [] }), {});
});

// --- Forme éphémère --------------------------------------------------------------------------------------------

test('Forme éphémère : Pénétrant et Déchirant ne comptent pas contre elle, et comptent contre un autre', () => {
  for (const armeId of ['epee-energetique', 'hache']) {
    const jouer = formeEphemere => frappe(rencontre(['vex', 'horreur-rose'], { patch: { 'horreur-rose': { armure: 4, blessuresMax: 60, formeEphemere } } }), armeId, 'horreur-rose', des({ 'attaque-melee': 45 }));
    const avec = jouer(true), sans = jouer(undefined);
    if (armeId === 'epee-energetique') assert.equal(P(sans, 'horreur-rose').blessures - P(avec, 'horreur-rose').blessures, 4, 'Pénétrant 4');
    else assert.deepEqual([P(avec, 'horreur-rose').armure, P(sans, 'horreur-rose').armure], [4, 3], 'Déchirant 1 n’use pas l’armure');
    assert.ok(dit(avec, /Forme éphémère/) && !dit(sans, /Forme éphémère/));
  }
});

// --- Zone d'une arme Null --------------------------------------------------------------------------------------

test('arme Null (IPG p. 78) : Désavantage au pouvoir visant sa zone ou manifesté dans sa zone, pas ailleurs', () => {
  const manifester = zonesDe => R.manifesterPouvoir(rencontre(['psy', 'brann', 'gros'], { acteur: 'psy', zonesDe }), { id: 'psy', pouvoir: POUVOIRS_CATALOGUE.find(p => p.id === 'chatiment'), cibleId: 'gros' }, { d100: () => 13, lancer: () => 1 });
  const nul = s => dit(s, /Arme Null de Brann : Désavantage/);
  // jet 13 : avec un Désavantage, lu 31
  const lu31 = s => dit(s, /\b31\b/);
  const dansZoneCible = manifester({ brann: 'zone-3', gros: 'zone-3' }), courte = manifester({ gros: 'zone-2' }), ailleurs = manifester({ brann: 'zone-3', gros: 'zone-2' });
  assert.deepEqual([dansZoneCible, courte, ailleurs].map(nul), [true, true, false]);
  assert.deepEqual([dansZoneCible, courte, ailleurs].map(lu31), [true, true, false]);
});

test('arme Null : un démon qui entre dans la zone subit 5 dégâts moins son armure ; pas un humain', () => {
  const depart = rencontre(['vex', 'sanguinaire', 'brann', 'gros'], { zonesDe: { brann: 'zone-2' }, patch: { sanguinaire: { armure: 2 } } });
  const demon = R.deplacerZone(depart, 'sanguinaire', 'zone-2');
  assert.equal(P(demon, 'sanguinaire').blessures, 3);
  assert.equal(demon.enAttente ?? null, null);
  assert.equal(P(R.deplacerZone(depart, 'gros', 'zone-2'), 'gros').blessures, 0);
  assert.equal(P(R.deplacerZone(depart, 'sanguinaire', 'zone-3'), 'sanguinaire').blessures, 0);
});

test('arme Null : armure par localisation, l’entrée attend le dé de localisation', () => {
  const depart = rencontre(['vex', 'sanguinaire', 'brann'], { zonesDe: { brann: 'zone-2' }, patch: { sanguinaire: { armure: { tete: 5, corps: 1 } } } });
  const attente = R.deplacerZone(depart, 'sanguinaire', 'zone-2');
  assert.equal(attente.enAttente.type, 'entree-zone');
  assert.equal(P(attente, 'sanguinaire').blessures, 0);
  const sonde = sondeAction(attente, { action: 'resoudreEntreeZone', params: {} }, {});
  assert.equal(sonde.champs.length, 1);
  assert.match(sonde.champs[0].libelle, /Localisation/);
  const fin = R.resoudreEntreeZone(attente, des({ 'localisation-danger': 1 }));
  assert.equal(fin.enAttente, null);
  assert.equal(P(fin, 'sanguinaire').blessures, 0, 'tête, armure 5');
});

test('arme Null : le démon qui commence son tour dans la zone est touché', () => {
  const s = rencontre(['vex', 'sanguinaire', 'brann'], { patch: { sanguinaire: { armure: 0 } } });
  assert.equal(P(R.passerTour(s, des({})), 'sanguinaire').blessures, 5);
});

// --- Lames démoniaques -----------------------------------------------------------------------------------------

test('pouvoirs « Infliger » des lames (IPG p. 80) : l’état suit la frappe, pas avec une lame nue', () => {
  const attendu = { 'flamme-warp': 'enflamme', 'toucher-fetide': 'extenue', 'horreur-hurlante': 'effraye', siphon: 'hemorragique', 'venin-impie': 'empoisonne', 'sangsue-mentale': 'sonne' };
  for (const [armeId, etat] of Object.entries(attendu)) {
    assert.ok(etats(frappe(rencontre(['vex', 'gros']), armeId, 'gros', des({ 'attaque-melee': 45 })), 'gros').includes(etat), armeId);
  }
  assert.deepEqual(etats(frappe(rencontre(['vex', 'gros']), 'lame-nue', 'gros', des({ 'attaque-melee': 45 })), 'gros'), []);
});

test('Siphon : le porteur récupère 1 blessure quand Hémorragique est infligé, pas si la cible l’avait déjà au maximum', () => {
  const jouer = patch => P(frappe(rencontre(['vex', 'gros'], { patch }), 'siphon', 'gros', des({ 'attaque-melee': 45 })), 'vex').blessures;
  assert.equal(jouer({ vex: { blessures: 4 } }), 3);
  assert.equal(jouer({ vex: { blessures: 0 } }), 0);
  assert.equal(jouer({ vex: { blessures: 4 }, gros: { etats: [{ id: 'hemorragique', niveau: 'majeur' }] } }), 4);
});

test('Miroir et Présomptueuse : Désavantage à la défense de la cible, ou du porteur de la lame', () => {
  const degats = (armeId, defArme) => {
    const s = rencontre(['vex', 'gros'], { patch: { gros: { armes: [defArme] } } });
    // défense 05 : avec un Désavantage, elle est lue 50 et l'attaque passe
    return P(R.attaquerMelee(s, { id: 'vex', cibleId: 'gros', armeId, modeDefense: 'opposition' }, { d100: m => (m.motif === 'defense' ? 5 : 25), lancer: () => 1 }), 'gros').blessures;
  };
  assert.equal(degats('lame-nue', 'epee'), 0);
  assert.ok(degats('miroir', 'epee') > 0);
  assert.ok(degats('lame-nue', 'presomptueuse') > 0);
});

test('Punitive : une attaque ratée coûte 1 blessure au porteur, sans dépasser le maximum', () => {
  const jouer = (jet, blessures) => P(frappe(rencontre(['vex', 'gros'], { patch: { vex: { blessures } } }), 'punitive', 'gros', des({ 'attaque-melee': jet })), 'vex').blessures;
  const max = P(rencontre(['vex', 'gros']), 'vex').blessuresMax;
  assert.equal(jouer(97, 2), 3);
  assert.equal(jouer(97, max), max); // blessure « non critique »
  // au maximum atteint, test d'Endurance (Douleur) comme pour tout dégât (Core p. 214)
  const limite = rencontre(['vex', 'gros'], { patch: { vex: { blessures: max - 1 } } });
  const vus = [];
  frappe(limite, 'punitive', 'gros', { d100: m => { vus.push(m.competence); return m.motif === 'attaque-melee' ? 97 : 1; }, lancer: () => 1 });
  assert.ok(vus.includes('Endurance (Douleur)'), vus.join());
  assert.equal(jouer(45, 2), 2);
});

test('Familier : +4 au Seuil Warp d’un psyker qui porte la lame', () => {
  const s = rencontre(['psy'], { acteur: 'psy' });
  const { bonusSeuilWarpObjet, ...psyker } = P(s, 'psy').psyker;
  assert.equal(bonusSeuilWarpObjet, 4);
  assert.equal(seuilWarpDe(P(s, 'psy')) - seuilWarpDe({ ...P(s, 'psy'), psyker }), 4);
  assert.equal(P(rencontre(['vex']), 'vex').psyker, null);
});

test('Toxine soporifique : première touche seulement, un tirage par tour de la victime, puis fin', () => {
  let s = frappe(rencontre(['vex', 'gros']), 'toxine-soporifique', 'gros', des({ 'attaque-melee': 45, 'duree-hallucination': 2 }));
  assert.deepEqual(effets(s, 'gros'), ['toxine:2']);
  assert.deepEqual(effets(frappe(s, 'toxine-soporifique', 'gros', des({ 'attaque-melee': 45 })), 'gros'), ['toxine:2']);
  s = R.passerTour(s, des({ 'effet-hallucinogene': 65 }));
  assert.deepEqual(etats(s, 'gros'), ['aveugle']);
  s = R.passerTour(s, des({})); // tour de Vex : rien ne change
  assert.deepEqual(etats(s, 'gros'), ['aveugle']);
  s = R.passerTour(s, des({ 'effet-hallucinogene': 75 }));
  assert.deepEqual([etats(s, 'gros'), P(s, 'gros').vitesse], [[], 'lente']);
  s = R.passerTour(R.passerTour(s, des({})), des({}));
  assert.deepEqual([effets(s, 'gros'), P(s, 'gros').vitesse], [[], 'normale']);
});

// --- Attaque d'une zone ----------------------------------------------------------------------------------------

const lancer = (s, armeId, zoneId, d, extra = {}) => R.attaquerZone(s, { id: 'vex', armeId, zoneId, ...extra }, d);
const brut = frag.degatsBase; // armure 0

test('Explosion (Core p. 124) : un jet, chacun esquive avec sa Réaction, alliés compris, hors de la zone rien', () => {
  const s = rencontre(['vex', 'brann', 'gros', 'horreur-rose'], { zonesDe: { brann: 'zone-2', gros: 'zone-2' } });
  const d = des({ 'attaque-zone': 30, 'esquive-zone': [1, 95] });
  const r = lancer(s, frag.id, 'zone-2', d);
  assert.deepEqual(d.vus.slice(0, 3), ['attaque-zone', 'esquive-zone', 'esquive-zone']);
  assert.equal(P(r, 'brann').blessures, 0);
  assert.ok(P(r, 'gros').blessures > 0);
  assert.equal(P(r, 'horreur-rose').blessures, 0);
  assert.deepEqual(['gros', 'brann', 'horreur-rose'].map(i => P(r, i).reactionUtilisee), [true, true, false]);
  assert.deepEqual([r.derniereAttaque.cibleId, r.derniereAttaque.issue], ['gros', 'hit']);
  // sans Réaction, pas d'esquive : DR de l'attaque seule
  const sans = lancer(rencontre(['vex', 'gros'], { zonesDe: { gros: 'zone-2' }, patch: { gros: { reactionUtilisee: true } } }), frag.id, 'zone-2', des({ 'attaque-zone': 30 }));
  assert.equal(P(sans, 'gros').blessures, brut + 3);
});

test('Explosion : attaque ratée, personne n’est touché ; une grenade ne vise pas une cible', () => {
  const s = rencontre(['vex', 'gros'], { zonesDe: { gros: 'zone-2' } });
  assert.equal(P(lancer(s, frag.id, 'zone-2', des({ 'attaque-zone': 90 })), 'gros').blessures, 0);
  assert.ok(dit(R.attaquerDistance(s, { id: 'vex', cibleId: 'gros', armeId: frag.id }, des({})), /vise une zone, pas une cible/));
  assert.ok(dit(lancer(s, 'arme-digitale-laser', 'zone-2', des({})), /pas le trait Explosion/));
});

test('Explosion : contourner le couvert durcit le test et ignore le couvert (Core p. 134)', () => {
  const s = rencontre(['vex', 'gros'], { zonesDe: { gros: 'zone-2' }, patch: { gros: { couvertActif: 'leger', reactionUtilisee: true } } });
  const blessures = (jet, extra) => P(lancer(s, frag.id, 'zone-2', des({ 'attaque-zone': jet }), extra), 'gros').blessures;
  assert.equal(blessures(30, { contournerCouvert: 'leger' }), brut + 2); // DR +2 au lieu de +3, sans couvert
  assert.ok(blessures(30) < brut + 3);
  assert.equal(blessures(51, { contournerCouvert: 'leger' }), 0);
});

test('attaque de zone avec Avantage : le choix d’inversion précède les esquives', () => {
  const s = rencontre(['vex', 'gros'], { zonesDe: { gros: 'zone-2' }, patch: { vex: { avantageProchainTest: true } } });
  const a = lancer(s, frag.id, 'zone-2', des({ 'attaque-zone': 42 }));
  assert.equal(a.enAttente?.type, 'inversion');
  const r = R.choisirInversion(a, 'reverse', des({ 'esquive-zone': 95 }));
  assert.equal(r.enAttente, null);
  assert.ok(P(r, 'gros').blessures > 0);
});

test('grenade rad (IPG p. 91) : Endurance Difficile ; échec, 5 dégâts et Exténué, pour tous dans la zone', () => {
  const s = rencontre(['vex', 'brann', 'gros'], { zonesDe: { brann: 'zone-2', gros: 'zone-2' }, patch: { gros: { armure: 2 } } });
  const r = lancer(s, 'grenade-rad', 'zone-2', des({ 'attaque-zone': 30, 'grenade-rad': [30, 31] }));
  assert.deepEqual([P(r, 'brann').blessures, etats(r, 'brann')], [0, []]); // 40 - 10 = 30
  assert.deepEqual([P(r, 'gros').blessures, etats(r, 'gros')], [3, ['extenue']]);
});

test('grenade Psyk-out lancée (IPG p. 91) : elle suit le test de Tir', () => {
  const s = rencontre(['vex', 'psy'], { zonesDe: { psy: 'zone-2' } });
  const seuil = x => seuilWarpDe(P(x, 'psy'));
  const touche = lancer(s, 'grenade-psyk-out-ipg', 'zone-2', { d100: m => (m.motif === 'attaque-zone' ? 30 : 95), lancer: () => 1 });
  assert.equal(seuil(s) - seuil(touche), 2);
  assert.equal(seuil(lancer(s, 'grenade-psyk-out-ipg', 'zone-2', des({ 'attaque-zone': 90 }))), seuil(s));
});

test('gaz hallucinogène (IPG p. 89) : 3 rounds dans la zone, test au début du tour, effet puis fin', () => {
  let s = lancer(rencontre(['vex', 'gros'], { zonesDe: { gros: 'zone-2' } }), 'grenade-hallucinogene', 'zone-2', des({ 'attaque-zone': 30 }));
  assert.deepEqual(s.zones[1].nuages, [{ id: 'gaz-hallucinogene', rounds: 3 }]);
  assert.match(rendreNuages(s.zones[1]), /Gaz hallucinogène, 3 round/);
  s = R.passerTour(s, des({ 'gaz-hallucinogene': 31, 'duree-hallucination': 1, 'effet-hallucinogene': 5 }));
  assert.deepEqual(etats(s, 'gros'), ['a-terre', 'neutralise']);
  s = R.passerTour(s, des({})); // fin du round : 1 round d'hallucination
  assert.deepEqual(etats(s, 'gros'), []);
  assert.equal(s.zones[1].nuages[0].rounds, 2);
  s = R.passerTour(s, des({ 'gaz-hallucinogene': 30 })); // 40 - 10 : réussi de justesse
  assert.deepEqual(effets(s, 'gros'), []);
  s = R.passerTour(R.passerTour(s, des({})), des({ 'gaz-hallucinogene': 1 }));
  s = R.passerTour(s, des({}));
  assert.deepEqual(s.zones[1].nuages, []);
});

test('gaz psychotroke (IPG p. 90) : 5 rounds, Endurance Très ardue', () => {
  const s = lancer(rencontre(['vex', 'gros'], { zonesDe: { gros: 'zone-2' } }), 'grenade-psychotroke', 'zone-2', des({ 'attaque-zone': 30 }));
  assert.equal(s.zones[1].nuages[0].rounds, 5);
  assert.deepEqual(effets(R.passerTour(s, des({ 'gaz-psychotroke': 10 })), 'gros'), []); // 40 - 30 = 10
  assert.equal(effets(R.passerTour(s, des({ 'gaz-psychotroke': 11, 'duree-hallucination': 4, 'effet-hallucinogene': 95 })), 'gros').length, 1);
});

test('gaz : entrer à son tour demande le test, être déplacé hors de son tour non', () => {
  const s = { ...rencontre(['vex', 'gros']), zones: ZONES.map(z => (z.id === 'zone-2' ? { ...z, nuages: [{ id: 'gaz-hallucinogene', rounds: 3 }] } : z)) };
  const entre = R.deplacerZone(s, 'vex', 'zone-2');
  assert.equal(entre.enAttente?.type, 'entree-zone');
  assert.equal(R.passerTour(entre, des({})).indexTour, 0, 'le reste de la rencontre attend');
  const r = R.resoudreEntreeZone(entre, des({ 'gaz-hallucinogene': 90, 'duree-hallucination': 3, 'effet-hallucinogene': 15 }));
  assert.deepEqual([r.enAttente, etats(r, 'vex')], [null, ['effraye']]);
  assert.equal(R.deplacerZone(s, 'gros', 'zone-2').enAttente ?? null, null);
  const fini = R.terminerEffetTemporaire(r, { id: 'vex', cle: P(r, 'vex').effetsTemporaires[0].cle });
  assert.deepEqual([effets(fini, 'vex'), etats(fini, 'vex')], [[], []]);
  assert.deepEqual(R.dissiperNuage(s, { zoneId: 'zone-2', nuage: 'gaz-hallucinogene' }).zones[1].nuages, []);
});

test('gaz : bouchons +2 DR, augmétique +2 DR, respirateur protégé, défaut Enivrante -1 DR', () => {
  assert.deepEqual(protectionContreGaz({}), { automatique: false, bonusDR: 0 });
  assert.equal(protectionContreGaz({ protectionGaz: 'bouchons', augmetiques: ['systeme-respiratoire-augmetique'] }).bonusDR, 4);
  const epargne = (patch, jet) => {
    const s = { ...rencontre(['vex', 'gros'], { patch: { gros: patch } }), zones: ZONES.map((z, i) => (i ? z : { ...z, nuages: [{ id: 'gaz-hallucinogene', rounds: 3 }] })) };
    return !effets(R.passerTour(s, des({ ...(jet ? { 'gaz-hallucinogene': jet } : {}), 'duree-hallucination': 1, 'effet-hallucinogene': 95 })), 'gros').length;
  };
  assert.equal(epargne({}, 45), false); // seuil 30, DR -1
  assert.equal(epargne({ protectionGaz: 'bouchons' }, 45), true);
  assert.equal(epargne({ protectionGaz: 'respirateur' }, null), true);
  assert.equal(epargne({ protectionGaz: 'bouchons' }, 50), true); // DR -2 + 2
  assert.equal(epargne({ protectionGaz: 'bouchons', armes: ['enivrante'] }, 50), false);
});

test('mine cérébrale (IPG p. 89) : Réflexes Difficile, sinon Sonné 1d5 rounds', () => {
  const s = rencontre(['vex', 'gros']);
  assert.deepEqual(etats(R.mineCerebrale(s, { cibleId: 'gros' }, des({ 'mine-cerebrale': 30 })), 'gros'), []);
  let r = R.mineCerebrale(s, { cibleId: 'gros' }, des({ 'mine-cerebrale': 31, 'duree-mine': 1 }));
  assert.deepEqual(etats(r, 'gros'), ['sonne']);
  r = R.passerTour(R.passerTour(r, des({})), des({}));
  assert.deepEqual([etats(r, 'gros'), effets(r, 'gros')], [[], []]);
});

test('écran : l’attaque de zone n’apparaît qu’avec une arme à Explosion, et ses dés sont demandés un à un', () => {
  const s = rencontre(['vex', 'gros', 'brann'], { zonesDe: { gros: 'zone-2' } });
  assert.match(rendreAttaqueZone(s, P(s, 'vex'), false), /id="zone-arme"/);
  assert.equal(rendreAttaqueZone(s, P(s, 'brann'), false), '');
  const requete = { action: 'attaquerZone', params: { id: 'vex', armeId: frag.id, zoneId: 'zone-2' } };
  const un = sondeAction(s, requete, {});
  assert.match(un.champs[0].libelle, /Attaque de zone/);
  const deux = sondeAction(s, requete, { parCle: new Map([[un.champs[0].cle, 30]]) });
  assert.ok(deux.champs.some(c => /Esquive de l’explosion/.test(c.libelle)));
});

// --- Constats de la contre-vérification ------------------------------------------------------------------------

const gazSur = (s, ...ids) => ({ ...s, zones: ZONES.map((z, i) => (i ? z : { ...z, nuages: ids.map(id => ({ id, rounds: 3 })) })) });

test('effets temporaires : deux hallucinations se cumulent, l’état commun part avec la dernière', () => {
  const s = gazSur(rencontre(['vex', 'gros']), 'gaz-hallucinogene', 'gaz-psychotroke');
  const r = R.passerTour(s, des({ 'gaz-hallucinogene': 90, 'gaz-psychotroke': 90, 'duree-hallucination': [1, 4], 'effet-hallucinogene': [15, 65] }));
  assert.equal(effets(r, 'gros').length, 2);
  assert.deepEqual(etats(r, 'gros'), ['aveugle', 'effraye']);
  const fin = R.passerTour({ ...r, zones: ZONES }, des({}));
  assert.deepEqual([effets(fin, 'gros').length, etats(fin, 'gros')], [1, ['aveugle']]);
  // même effet tiré deux fois : une seule ligne, la durée la plus longue
  const meme = R.passerTour(s, des({ 'gaz-hallucinogene': 90, 'gaz-psychotroke': 90, 'duree-hallucination': [5, 2], 'effet-hallucinogene': [15, 15] }));
  assert.deepEqual([effets(meme, 'gros').map(e => e.split(':')[1]), etats(meme, 'gros')], [['5'], ['effraye']]);
});

test('effets temporaires : l’état d’une autre cause survit, un Inconscient reste à terre, la réserve ne garde rien', () => {
  const mine = R.mineCerebrale(rencontre(['vex', 'gros']), { cibleId: 'gros' }, des({ 'mine-cerebrale': 31, 'duree-mine': 1 }));
  const fin = s => R.terminerEffetTemporaire(s, { id: 'gros', cle: 'mine' });
  assert.deepEqual([etats(fin(mine), 'gros'), P(fin(mine), 'gros').etatsTemporaires], [[], []]);
  // deux effets temporaires pour le même état : il ne part qu'avec le second
  const double = { ...mine, participants: mine.participants.map(p => (p.id === 'gros' ? { ...p, effetsTemporaires: [...p.effetsTemporaires, { ...p.effetsTemporaires[0], cle: 'autre' }] } : p)) };
  assert.deepEqual(etats(fin(double), 'gros'), ['sonne']);
  assert.deepEqual(etats(R.terminerEffetTemporaire(fin(double), { id: 'gros', cle: 'autre' }), 'gros'), []);
  assert.deepEqual(P(fin(R.appliquerEtat(mine, { id: 'gros', etat: 'sonne' })), 'gros').etats, [{ id: 'sonne', niveau: 'majeur' }]);
  const retire = R.appliquerEtat(R.retirerEtat(mine, { id: 'gros', etat: 'sonne' }), { id: 'gros', etat: 'sonne' });
  assert.deepEqual(etats(fin(retire), 'gros'), ['sonne']);
  const hallu = R.passerTour(gazSur(rencontre(['gros', 'vex'], { acteur: 'gros' }), 'gaz-hallucinogene'), des({ 'gaz-hallucinogene': 90, 'duree-hallucination': 3, 'effet-hallucinogene': 5 }));
  assert.deepEqual(etats(hallu, 'vex'), ['a-terre', 'neutralise']);
  const cle = P(hallu, 'vex').effetsTemporaires[0].cle;
  const ko = { ...hallu, participants: hallu.participants.map(p => (p.id === 'vex' ? { ...p, etat: 'inconscient' } : p)) };
  assert.deepEqual(etats(R.terminerEffetTemporaire(ko, { id: 'vex', cle }), 'vex'), ['a-terre']);
  assert.deepEqual(R.reporterSurReserve(RESERVE, ko).profils.find(p => p.id === 'vex').suivi.etats, [{ id: 'a-terre' }], 'pas Neutralisé à la rencontre suivante');
  // moteur psychique : Sonné par une mine, puis par une grenade Psyk-out ratée
  const psy = R.mineCerebrale(rencontre(['vex', 'psy']), { cibleId: 'psy' }, { d100: () => 99, lancer: () => 1 });
  const deux = R.psykOutGrenade(psy, { zoneId: 'zone-1' }, { d100: () => 99, lancer: () => 1 });
  assert.deepEqual(P(R.terminerEffetTemporaire(deux, { id: 'psy', cle: 'mine' }), 'psy').etats, [{ id: 'sonne', niveau: 'majeur' }]);
  assert.deepEqual(R.reporterSurReserve(RESERVE, hallu).profils.find(p => p.id === 'vex').suivi.etats, []);
  assert.deepEqual(etats(hallu, 'vex'), ['a-terre', 'neutralise'], 'la rencontre reste telle quelle');
});

test('armes sans dégâts (Core p. 123-124) : toucher suffit pour infliger l’état, sans blessure', () => {
  const s = rencontre(['vex', 'gros'], { zonesDe: { gros: 'zone-2' }, patch: { vex: { munitionsParArme: { 'pistolet-a-toile': 3 } } } });
  const tir = (armeId, jet) => P(R.attaquerDistance(s, { id: 'vex', cibleId: 'gros', armeId, modeDefense: 'aucune' }, { d100: () => jet, lancer: () => 1 }), 'gros');
  for (const [armeId, etat] of [['pistolet-a-toile', 'entrave'], ['bombe-incendiaire', 'enflamme'], ['grenade-cant', 'assourdi']]) {
    assert.deepEqual([tir(armeId, 12).blessures, tir(armeId, 12).etats.map(e => e.id)], [0, [etat]], armeId);
    assert.deepEqual(tir(armeId, 94).etats, [], armeId);
  }
  // esquivée : un double reste un critique (p. 213), mais l'arme n'a pas touché
  const esquive = P(R.attaquerDistance(s, { id: 'vex', cibleId: 'gros', armeId: 'pistolet-a-toile', modeDefense: 'esquive' }, { d100: m => (m.motif === 'attaque-tir' ? 44 : 1), lancer: () => 1 }), 'gros');
  assert.ok(esquive.critiques.length > 0);
  assert.ok(!esquive.etats.some(e => e.id === 'entrave'));
  const r = lancer(s, 'grenade-a-toile', 'zone-2', des({ 'attaque-zone': 12 }));
  assert.deepEqual([P(r, 'gros').blessures, etats(r, 'gros'), dit(r, /à appliquer par le MJ/)], [0, [], true]);
  assert.ok(dit(R.attaquerDistance(s, { id: 'vex', cibleId: 'gros', armeId: 'grenade-suffocante' }, des({})), /vise une zone/));
});

test('fioles chimiques (IGG p. 147) : « 0 » n’est pas « — », le DR fait les dégâts et l’armure ne compte pas', () => {
  const s = rencontre(['vex', 'gros'], { zonesDe: { gros: 'zone-2' }, patch: { vex: { armes: ['fioles-chimiques'] }, gros: { reactionUtilisee: true, armure: 3 } } });
  const r = lancer({ ...s, armes: { ...s.armes, 'fioles-chimiques': trouverArmeCatalogue('fioles-chimiques') } }, 'fioles-chimiques', 'zone-2', des({ 'attaque-zone': 30 }));
  assert.deepEqual([P(r, 'gros').blessures, etats(r, 'gros')], [3, ['empoisonne']]);
});

test('réveil (Core p. 214) : un Inconscient soigné d’une blessure reprend conscience, à terre', () => {
  const s = rencontre(['vex', 'gros'], { patch: { gros: { etat: 'inconscient', blessures: 60, etats: [{ id: 'a-terre' }] } } });
  const soin = jet => P(R.premiersSoins(s, { id: 'vex', cibleId: 'gros' }, { d100: () => jet, lancer: () => 1 }), 'gros');
  assert.deepEqual([soin(1).etat, soin(1).etats.map(e => e.id)], ['actif', ['a-terre']]);
  assert.equal(soin(99).etat, 'inconscient');
});

test('« Je coule » puis une maladresse qui ralentit (Core p. 355) : la vitesse Lente reste', () => {
  const s = gazSur(rencontre(['vex', 'gros']), 'gaz-hallucinogene');
  const lent = R.passerTour(s, des({ 'gaz-hallucinogene': 90, 'duree-hallucination': 3, 'effet-hallucinogene': 75 }));
  assert.deepEqual([P(lent, 'gros').vitesse, P(lent, 'gros').vitesseAvant], ['lente', 'normale']);
  // maladresse 5 en mêlée de Gros contre Vex
  const m = R.attaquerMelee(lent, { id: 'gros', cibleId: 'vex', armeId: 'epee', modeDefense: 'aucune' }, { d100: () => 99, lancer: () => 5 });
  const fait = m.enAttente?.type === 'inversion' ? R.choisirInversion(m, 'keep', { d100: () => 99, lancer: () => 5 }) : m;
  assert.ok(dit(fait, /[Mm]aladresse/));
  assert.equal(P(R.terminerEffetTemporaire(fait, { id: 'gros', cle: P(fait, 'gros').effetsTemporaires[0].cle }), 'gros').vitesse, 'lente');
  assert.equal(P(R.terminerEffetTemporaire(lent, { id: 'gros', cle: P(lent, 'gros').effetsTemporaires[0].cle }), 'gros').vitesse, 'normale');
});

test('explosif d’Ingénierie (Core p. 134) : ni tiré, ni lancé, ni proposé', () => {
  const s = rencontre(['vex', 'gros']);
  assert.ok(dit(R.attaquerDistance(s, { id: 'vex', cibleId: 'gros', armeId: 'charge-demolition' }, des({})), /se pose et se déclenche/));
  assert.ok(dit(lancer(s, 'charge-demolition', 'zone-1', des({})), /se pose et se déclenche/));
  assert.equal(viseUneCible(trouverArmeCatalogue('charge-demolition')), false);
  assert.equal(viseUneCible(trouverArmeCatalogue('fusee-de-secours')), true); // Macharian p. 59 : elle se lance
  assert.deepEqual([viseUneZone(trouverArmeCatalogue('mines')), viseUneCible(trouverArmeCatalogue('multi-melta-mrg'))], [false, true]);
});

test('bombe incendiaire sur une zone (Core p. 135, 206) : danger mineur 3 rounds, 5 dégâts au début du tour et en entrant', () => {
  const s = lancer(rencontre(['vex', 'gros'], { zonesDe: { gros: 'zone-2' } }), 'bombe-incendiaire', 'zone-2', des({ 'attaque-zone': 30 }));
  assert.deepEqual([s.zones[1].nuages, P(s, 'gros').blessures], [[{ id: 'bombe-incendiaire', rounds: 3 }], 0]);
  assert.equal(P(R.passerTour(s, des({})), 'gros').blessures, 5);
  assert.equal(P(R.deplacerZone(s, 'vex', 'zone-2'), 'vex').blessures, 5);
});

test('zone : bouclier qui pare la zone du lanceur (p. 142), couvert trop lourd pour le lancer (p. 134)', () => {
  const blessures = (patch, extra) => P(lancer(rencontre(['vex', 'gros'], { zonesDe: { gros: 'zone-2' }, patch: { gros: { reactionUtilisee: true, ...patch } } }), frag.id, 'zone-2', des({ 'attaque-zone': 12 }), extra), 'gros').blessures;
  const nu = blessures({});
  assert.ok(blessures({ bouclier: { rating: 2 }, bouclierZoneBloquee: 'zone-1' }) < nu);
  assert.equal(blessures({ bouclier: { rating: 2 }, bouclierZoneBloquee: 'zone-3' }), nu);
  // Déchirant (p. 142) : bouclier détruit ; valeur au moins égale, l'explosion n'a aucun effet
  const dechirant = rating => {
    const s = rencontre(['vex', 'gros'], { zonesDe: { gros: 'zone-2' }, patch: { gros: { reactionUtilisee: true, bouclier: { rating }, bouclierZoneBloquee: 'zone-1' } } });
    const r = lancer({ ...s, armes: { ...s.armes, [frag.id]: { ...frag, traits: [...frag.traits, { id: 'rend', valeur: 4 }] } } }, frag.id, 'zone-2', des({ 'attaque-zone': 12 }));
    assert.equal(dit(r, /Gros subit [0-9]+ dégâts/), rating < 4);
    return P(r, 'gros');
  };
  assert.deepEqual([dechirant(4).blessures, dechirant(4).bouclier.rating], [0, 0]);
  assert.ok(dechirant(2).blessures > 0);
  assert.equal(dechirant(2).bouclier.rating, 0);
  const leger = blessures({}, { contournerCouvert: 'leger' });
  assert.equal(blessures({ couvertActif: 'leger' }, { contournerCouvert: 'leger' }), leger);
  assert.equal(blessures({ couvertActif: 'lourd' }, { contournerCouvert: 'leger' }), Math.max(0, leger - 6));
});

test('zone : une esquive ratée n’augmente pas les dégâts (Core p. 212) ; le lanceur n’est pas annoncé comme cible', () => {
  const s = rencontre(['vex', 'gros'], { zonesDe: { gros: 'zone-2' } });
  assert.equal(P(lancer(s, frag.id, 'zone-2', des({ 'attaque-zone': 30, 'esquive-zone': 95 })), 'gros').blessures, brut + 3);
  const seul = lancer(s, frag.id, 'zone-1', des({ 'attaque-zone': 30, 'esquive-zone': 95 }));
  assert.ok(P(seul, 'vex').blessures > 0);
  assert.notEqual(seul.derniereAttaque?.cibleId, 'vex');
});

test('Psyk-out relancée avant la fin : la durée repart, le Seuil Warp ne baisse qu’une fois', () => {
  const s = rencontre(['vex', 'psy'], { zonesDe: { psy: 'zone-2' } });
  const d = { d100: m => (m.motif === 'attaque-zone' ? 30 : 1), lancer: () => 1 };
  const deux = lancer({ ...lancer(s, 'grenade-psyk-out-ipg', 'zone-2', d), indexTour: 0 }, 'grenade-psyk-out-ipg', 'zone-2', d);
  assert.equal(seuilWarpDe(P(s, 'psy')) - seuilWarpDe(P(deux, 'psy')), 2);
});

test('arme digitale (IPG p. 85) : un tir simple vide le chargeur, le second est refusé', () => {
  const s = rencontre(['vex', 'gros'], { patch: { vex: { munitionsParArme: { 'arme-digitale-laser': 1 } } } });
  const tirer = x => R.attaquerDistance(x, { id: 'vex', cibleId: 'gros', armeId: 'arme-digitale-laser', modeDefense: 'aucune' }, { d100: () => 12, lancer: () => 1 });
  const r = tirer(s);
  assert.equal(P(r, 'vex').munitionsParArme['arme-digitale-laser'], 0);
  assert.ok(dit(tirer(r), /Munitions insuffisantes/));
});

test('Enivrante (IPG p. 134) : -1 DR aussi pour résister à Empoisonné (option p. 314)', () => {
  const s = armes => ({ ...rencontre(['vex', 'gros'], { patch: { gros: { armes } } }), options: { resistanceEtats: true } });
  const jet = x => etats(R.appliquerEtat(x, { id: 'gros', etat: 'empoisonne' }, des({ 'resistance-etat': 40 })), 'gros');
  assert.deepEqual([jet(s([])), jet(s(['enivrante']))], [[], ['empoisonne']]);
});

test('véhicule : ses occupants subissent la zone où il entre ; avant le round 1, placer ne coûte rien', () => {
  const s = rencontre(['sanguinaire', 'brann'], { acteur: 'sanguinaire', zonesDe: { brann: 'zone-2' }, patch: { sanguinaire: { armure: 0, vehiculeId: 'v1' } } });
  const avec = { ...s, vehicules: [{ id: 'v1', nom: 'Char', zoneId: 'zone-1' }] };
  assert.equal(P(R.deplacerVehicule(avec, { vehiculeId: 'v1', zoneId: 'zone-2' }), 'sanguinaire').blessures, 5);
  assert.equal(P(R.deplacerZone({ ...s, ordre: [], round: 0 }, 'sanguinaire', 'zone-2'), 'sanguinaire').blessures, 0);
});

test('écran : plus de cinquante dés pour une grande zone', () => {
  const s = rencontre(['vex', 'gros'], { zonesDe: { gros: 'zone-2' } });
  const foule = Array.from({ length: 60 }, (_, i) => ({ ...P(s, 'gros'), id: `gros-${i}`, nom: `Gros ${i}` }));
  const x = { ...s, participants: [...s.participants, ...foule] };
  const requete = { action: 'attaquerZone', params: { id: 'vex', armeId: frag.id, zoneId: 'zone-2' } };
  const cle = sondeAction(x, requete, {}).champs[0].cle;
  assert.ok(sondeAction(x, requete, { parCle: new Map([[cle, 12]]) }).champs.length > 60);
});
