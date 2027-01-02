import { test } from 'node:test';
import assert from 'node:assert/strict';
import { portraitsDe, participantsVises } from '../../../imperium/ecran-jouer.js';
import * as ecran from '../../../imperium/ecran-jouer.js';
import { friseHtml, barreActionsHtml } from '../../../js/ui/socle-ecran.js';
import { seuilWarpDe } from '../../../imperium/psychique.js';
import { ajouterProfil, ajouterArme } from '../../../imperium/profils.js';
import { trouverArmeCatalogue } from '../../../imperium/donnees/catalogue.js';
import { etatDeDepart } from '../../../imperium/seance.js';
import * as R from '../../../imperium/rencontre.js';

const carac = { CC: 30, CT: 30, F: 30, E: 40, Ag: 30, Int: 40, Per: 40, FM: 50, Soc: 40 };
const pj = { kind: 'PJ', camp: 'pj', taille: 'moyenne', vitesse: 'normale', armure: 2, resolution: 2, destinMax: 3, carac };
let reserve = etatDeDepart().reserve;
reserve = ajouterProfil(reserve, { ...pj, id: 'acolyte', nom: 'Acolyte', armes: ['epee'], competences: { Mêlée: 50 }, source: 'test' });
reserve = ajouterProfil(reserve, { ...pj, id: 'psy', nom: 'Psyker', carac: { ...carac, Ag: 35 }, armes: ['pistolet-laser'], competences: { Tir: 50 },
  psyker: { assermente: true, seuilWarpBonus: 0, pouvoirs: ['smite'] }, source: 'test' });
const composee = () => R.composerRencontre(reserve, ['acolyte', 'psy', 'ganger', 'ganger', 'chef-de-gang']);
const commencee = () => {
  let r = R.commencerRound(composee());
  for (let i = 0; i < 20 && r.enAttente?.type === 'egalite-init'; i++) r = R.resoudreEgaliteInitiative(r, r.enAttente.a);
  return r;
};
const de = (portraits, id) => portraits.find(p => p.id === id);
const avec = (r, id, patch) => ({ ...r, participants: r.participants.map(p => (p.id === id ? { ...p, ...patch } : p)) });

test('la frise suit l’ordre du round, un rang chacun, le tour marqué et les tours joués', () => {
  const r = commencee();
  const portraits = portraitsDe(r);
  assert.deepEqual(portraits.map(p => p.id), r.ordre);
  assert.deepEqual(portraits.map(p => p.rang), r.ordre.map((_, i) => i + 1));
  const acteur = R.acteurCourant(r).id;
  assert.deepEqual(portraits.filter(p => p.tour).map(p => p.id), [acteur]);
  assert.deepEqual(portraits.filter(p => p.joue).map(p => p.id), r.ordre.slice(0, r.indexTour));
  const suivant = R.passerTour(r);
  const apres = portraitsDe(suivant);
  assert.equal(apres.find(p => p.tour).id, R.acteurCourant(suivant).id);
  assert.deepEqual(apres.filter(p => p.joue).map(p => p.id), suivant.ordre.slice(0, suivant.indexTour));
});

test('avant le premier round : l’ordre des participants, sans rang ni tour', () => {
  const r = composee();
  assert.deepEqual(r.ordre, []);
  const portraits = portraitsDe(r);
  assert.deepEqual(portraits.map(p => p.id), r.participants.map(p => p.id));
  assert.ok(portraits.every(p => p.rang === null && !p.tour && !p.joue));
});

test('le détail lit Blessures, critiques à traiter, Destin, Charge Warp et rôle là où l’écran les lit', () => {
  let r = commencee();
  r = avec(r, 'acolyte', { blessures: 2, critiques: [{ localisation: 'tete', traitementRequis: true, traitee: false }, { localisation: 'corps', traitementRequis: true, traitee: true }, { localisation: 'bras-d', traitementRequis: false }], destin: 2 });
  r = avec(r, 'psy', { chargeWarp: 3 });
  const portraits = portraitsDe(r);
  const acolyte = de(portraits, 'acolyte'), psy = de(portraits, 'psy'), ganger = de(portraits, 'ganger'), chef = de(portraits, 'chef-de-gang');
  const max = r.participants.find(p => p.id === 'acolyte').blessuresMax;
  assert.equal(acolyte.detail, `Blessures 2/${max} · 1 critique à traiter · Destin 2/3`);
  assert.deepEqual([acolyte.valeur, acolyte.max], [max - 2, max]);
  assert.equal(de(portraits, 'psy').detail.startsWith('Blessures 0/'), true);
  assert.ok(psy.detail.includes(`Charge Warp 3/${seuilWarpDe(r.participants.find(p => p.id === 'psy'))}`), psy.detail);
  assert.ok(ganger.detail.endsWith('Troupe') && !ganger.detail.includes('Destin'), ganger.detail);
  assert.ok(chef.detail.endsWith('Chef'), chef.detail);
  assert.ok(!acolyte.detail.includes('Warp') && !/Troupe|Élite|Chef/.test(acolyte.detail), acolyte.detail);
});

test('un champ absent ne s’affiche pas, sans rien réécrire', () => {
  let r = commencee();
  const sans = { ...r.participants.find(p => p.id === 'ganger') };
  for (const cle of ['role', 'critiques', 'psyker', 'destin', 'destinMax', 'chargeWarp']) delete sans[cle];
  r = { ...r, participants: r.participants.map(p => (p.id === 'ganger' ? sans : p)) };
  const avant = structuredClone(r);
  const detail = de(portraitsDe(r), 'ganger').detail;
  assert.equal(detail, `Blessures ${sans.blessures}/${sans.blessuresMax}`);
  assert.deepEqual(r, avant);
  const vide = { ...r, participants: [{ id: 'x', nom: 'X', kind: 'PNJ', camp: 'ennemi' }], ordre: [], round: 0 };
  assert.equal(portraitsDe(vide)[0].detail, '');
  assert.doesNotMatch(friseHtml(portraitsDe(vide)), /undefined|NaN/);
});

test('hors de combat, camp et marque « à décider »', () => {
  const r = avec(commencee(), 'ganger-2', { etat: 'mort' });
  const portraits = portraitsDe(r, new Set(['psy']));
  assert.equal(de(portraits, 'ganger-2').hors, true);
  assert.equal(de(portraits, 'ganger').hors, false);
  for (const etat of ['vaincu', 'fui', 'retire-du-service']) assert.equal(de(portraitsDe(avec(commencee(), 'ganger-2', { etat })), 'ganger-2').hors, true, etat);
  assert.deepEqual(portraits.filter(p => p.decision).map(p => p.id), ['psy']);
  assert.deepEqual([de(portraits, 'acolyte').camp, de(portraits, 'ganger').camp], ['pj', 'ennemi']);
  assert.equal(portraitsDe(r).some(p => p.decision), false);
});

test('participantsVises : ceux que l’attente du moteur concerne, et eux seuls', () => {
  const r = commencee();
  assert.deepEqual([...participantsVises(r)], []);
  const vises = enAttente => [...participantsVises({ ...r, enAttente })].sort();
  assert.deepEqual(vises({ type: 'egalite-init', a: 'ganger', b: 'ganger-2' }), ['ganger', 'ganger-2']);
  const inversion = (params, ...cotes) => vises({ type: 'inversion', params, inversions: cotes.map(cote => ({ cote })) });
  assert.deepEqual(inversion({ id: 'psy', cibleId: 'ganger' }, 'attaque'), ['psy']);
  assert.deepEqual(inversion({ id: 'psy', cibleId: 'ganger' }, 'defense'), ['ganger']);
  assert.deepEqual(inversion({ id: 'psy', cibleId: 'ganger' }, 'attaque', 'defense'), ['ganger', 'psy']);
  assert.deepEqual(inversion({ id: 'psy', cibleId: 'ganger' }, 'test'), ['psy']);
  assert.deepEqual(inversion({ idA: 'acolyte', idB: 'ganger' }, 'b'), ['ganger']);
  assert.deepEqual(vises({ type: 'egalite', params: { idA: 'acolyte', idB: 'ganger' } }), ['acolyte', 'ganger']);
  assert.deepEqual(vises({ type: 'tir-en-melee', params: { id: 'psy', cibleId: 'ganger-2' }, candidats: ['acolyte', 'ganger'] }), ['acolyte', 'ganger', 'psy']);
  assert.deepEqual(vises({ type: 'entree-zone', params: { id: 'ganger' }, ids: ['ganger', 'chef-de-gang'] }), ['chef-de-gang', 'ganger']);
  assert.deepEqual(vises({ type: 'forger-ame', params: { id: 'psy' } }), ['psy']);
  assert.deepEqual(vises({ type: 'relance-scroll', params: { id: 'inconnu' } }), [], 'un id hors de la rencontre est ignoré');
});

test('la frise rendue marque le tour, la décision et la barre de Blessures', () => {
  const r = { ...commencee() };
  const html = friseHtml(portraitsDe(r, new Set(['psy'])));
  assert.equal((html.match(/class="portrait /g) ?? []).length, r.participants.length);
  assert.equal((html.match(/aria-current="true"/g) ?? []).length, 1);
  assert.equal((html.match(/marque-decision/g) ?? []).length, 1);
});

// --- Lot 4 : cartouches par zone, barre d'actions, fiche de la cible (docs/specs/refonte-imperium/spec.md, § 2, 3 et CA2, CA3) ---
const reserveGrenade = () => ajouterProfil(ajouterArme(reserve, trouverArmeCatalogue('grenade-hallucinogene')), { ...pj, id: 'lanceur', nom: 'Lanceur', armes: ['epee', 'pistolet-laser', 'grenade-hallucinogene'], competences: { Mêlée: 50, Tir: 50 }, source: 'test' });
const blocs = cartes => cartes.map(c => c.bloc);
const CONSULTATION = ['psychique', 'corruption', 'montures', 'vehicules', 'zones', 'rencontre', 'journal'];

test('cartesActions : avant le premier round, Test et les blocs à consulter seuls ; Commencer n’est pas une carte', () => {
  assert.deepEqual(blocs(ecran.cartesActions(composee(), null)), ['test', ...CONSULTATION]);
});

test('cartesActions : au tour d’un participant, Mêlée, Tirer, Tactique, Soins, Test et les blocs à consulter ; Tirer absente sans arme à distance', () => {
  const r = commencee();
  const avecTir = r.participants.find(p => p.id === 'psy');
  const sansTir = r.participants.find(p => p.id === 'acolyte');
  assert.deepEqual(blocs(ecran.cartesActions(r, avecTir)), ['melee', 'tir', 'tactique', 'soins', 'test', ...CONSULTATION]);
  assert.deepEqual(blocs(ecran.cartesActions(r, sansTir)), ['melee', 'tactique', 'soins', 'test', ...CONSULTATION]);
  const melee = ecran.cartesActions(r, avecTir).find(c => c.bloc === 'melee');
  assert.equal(melee.titre, 'Mêlée');
  assert.ok(ecran.cartesActions(r, avecTir).every(c => c.titre && typeof c.detail === 'string'));
});

test('cartesActions : Explosion seulement quand l’acteur a une attaque de zone, ou que la rencontre porte une mine cérébrale', () => {
  const r = commencee();
  assert.equal(blocs(ecran.cartesActions(r, r.participants[0])).includes('explosion'), false);
  const rg = R.commencerRound(R.composerRencontre(reserveGrenade(), ['lanceur', 'ganger']));
  const lanceur = rg.participants.find(p => p.id === 'lanceur');
  assert.deepEqual(blocs(ecran.cartesActions(rg, lanceur)), ['melee', 'tir', 'explosion', 'tactique', 'soins', 'test', ...CONSULTATION]);
  assert.equal(ecran.cartesActions(rg, lanceur).length, 13, 'treize cartes au plus');
  const mine = { ...r, armes: { ...r.armes, 'mine-test': { id: 'mine-test', nom: 'Mine', type: 'tir', effets: [{ id: 'mine-cerebrale' }] } } };
  assert.equal(blocs(ecran.cartesActions(mine, null)).includes('explosion'), true, 'la mine se déclenche aussi avant le round 1');
});

test('cartesActions : pendant une décision en attente, seules les cartes des blocs à consulter (les autres commandes sont désactivées)', () => {
  const r = { ...commencee(), enAttente: { type: 'egalite', params: {} } };
  assert.deepEqual(blocs(ecran.cartesActions(r, R.acteurCourant(r))), CONSULTATION);
});

test('cartesActions : un champ absent ne fait rien planter et ne réécrit rien', () => {
  const r = commencee();
  const avant = structuredClone(r);
  assert.doesNotThrow(() => ecran.cartesActions(r, { ...r.participants[0], armes: [] }));
  assert.deepEqual(r, avant);
  assert.doesNotMatch(barreActionsHtml(ecran.cartesActions(r, r.participants[0])), /undefined|NaN/);
});

test('blocParDefaut : Mêlée (ou Tirer sans arme de mêlée), Test avant le round 1, aucun pendant une attente', () => {
  const r = commencee();
  const acolyte = r.participants.find(p => p.id === 'acolyte');
  const presents = new Set(['melee', 'tir', 'tactique', 'soins', 'test', ...CONSULTATION]);
  assert.equal(ecran.blocParDefaut(r, acolyte, presents), 'melee');
  assert.equal(ecran.blocParDefaut(r, acolyte, new Set(['tactique', 'test'])), 'tactique');
  assert.equal(ecran.blocParDefaut(composee(), null, new Set(['test', ...CONSULTATION])), 'test');
  assert.equal(ecran.blocParDefaut({ ...r, enAttente: { type: 'egalite', params: {} } }, acolyte, presents), null);
  assert.equal(ecran.blocParDefaut(r, null, new Set()), null);
  assert.equal(ecran.blocParDefaut(r, { ...acolyte, armes: ['pistolet-laser'] }, presents), 'tir', 'sans arme de mêlée, le tir d’abord');
});

test('cibleApresRendu : la cible gardée si une liste d’attaque la propose, sinon ce que la première liste montre', () => {
  const listes = [{ valeur: 'b', options: ['a', 'b'] }, { valeur: 'a', options: ['a', 'b', 'c'] }];
  assert.equal(ecran.cibleApresRendu('a', listes), 'a');
  assert.equal(ecran.cibleApresRendu('c', listes), 'c', 'proposée par une des listes seulement');
  assert.equal(ecran.cibleApresRendu('z', listes), 'b', 'plus proposée : la liste montre b, le cartouche marqué aussi');
  assert.equal(ecran.cibleApresRendu(null, listes), 'b');
  assert.equal(ecran.cibleApresRendu('a', []), null);
  assert.equal(ecran.cibleApresRendu('a', [{ valeur: '', options: [] }]), null);
});

test('cartouches : groupés par zone, retirés exclus, Blessures, camp et engagement sur le cartouche', () => {
  let r = commencee();
  r = { ...r, zones: [{ id: 'z1', nom: 'Couloir', traits: [] }, { id: 'z2', nom: 'Salle', traits: [] }],
    participants: r.participants.map(p => ({ ...p, zoneId: p.id === 'chef-de-gang' ? 'z2' : 'z1' })), engages: [['acolyte', 'ganger']] };
  r = avec(avec(r, 'ganger-2', { etat: 'mort' }), 'ganger', { blessures: 2 });
  const groupes = ecran.cartouchesParZone(r);
  assert.deepEqual(groupes.map(g => g.zone.nom), ['Couloir', 'Salle']);
  const tous = groupes.flatMap(g => g.cibles);
  assert.equal(tous.some(c => c.id === 'ganger-2'), false, 'un mort n’est pas une cible');
  assert.deepEqual(groupes[1].cibles.map(c => c.id), ['chef-de-gang']);
  const ganger = tous.find(c => c.id === 'ganger');
  const max = r.participants.find(p => p.id === 'ganger').blessuresMax;
  assert.match(ganger.detail, new RegExp(`^2/${max}`));
  assert.match(ganger.detail, /engagé/);
  assert.doesNotMatch(tous.find(c => c.id === 'psy').detail, /engagé/);
  assert.equal(ganger.camp, 'ennemi');
  const html = ecran.cartouchesParZoneHtml(r);
  assert.equal((html.match(/data-choisir-cible=/g) ?? []).length, tous.length);
  assert.match(html, /Couloir/);
  assert.match(html, /Salle/);
  const une = ecran.cartouchesParZoneHtml({ ...r, zones: [r.zones[0]], participants: r.participants.map(p => ({ ...p, zoneId: 'z1' })) });
  assert.equal(une.includes('Couloir'), false, 'une seule zone : pas de nom de zone');
});

test('ficheCibleHtml : lecture seule, Blessures, armure, états, engagement, zone, « Voir sa fiche »', () => {
  let r = commencee();
  r = avec(r, 'ganger', { blessures: 3, armure: 2, etats: [{ id: 'aveugle' }] });
  r = { ...r, engages: [['acolyte', 'ganger']] };
  const html = ecran.ficheCibleHtml(r, r.participants.find(p => p.id === 'ganger'));
  assert.match(html, /data-fiche-cible="ganger"/);
  assert.match(html, /data-voir-fiche="ganger"/);
  assert.match(html, /Voir sa fiche/);
  assert.match(html, /Blessures/);
  assert.match(html, /Armure 2/);
  assert.match(html, /Acolyte/, 'engagé avec');
  assert.match(html, new RegExp(r.zones[0].nom));
  assert.doesNotMatch(html, /<(input|select|textarea)|data-action=/, 'lecture seule');
  assert.doesNotMatch(html, /undefined|NaN/);
  const nu = { id: 'x', nom: 'X', kind: 'PNJ', camp: 'ennemi' };
  const vide = ecran.ficheCibleHtml({ ...r, engages: undefined }, nu);
  assert.doesNotMatch(vide, /undefined|NaN|Armure|Engagé|Blessures 0|\(\)/, 'un champ absent ne s’affiche pas');
  assert.match(ecran.ficheCibleVideHtml(), /Aucune cible/);
});

// --- Lot 5 : « À décider », domaines en blocs, zones, rencontre, journal ---
test('titreADecider : le compte n’est écrit que s’il y a quelque chose à décider', () => {
  assert.equal(ecran.titreADecider(0), 'À décider');
  assert.equal(ecran.titreADecider(1), 'À décider · 1');
  assert.equal(ecran.titreADecider(2), 'À décider · 2');
});

test('cartesActions : le journal annonce ses lignes ; un journal absent se lit comme vide, sans rien réécrire', () => {
  const r = commencee();
  const journal = ecran.cartesActions(r, R.acteurCourant(r)).find(c => c.bloc === 'journal');
  assert.equal(journal.detail, `${r.journal.length} ligne${r.journal.length > 1 ? 's' : ''}`);
  const sans = { ...r, journal: undefined };
  assert.equal(ecran.cartesActions(sans, R.acteurCourant(r)).find(c => c.bloc === 'journal').detail, '0 ligne');
  assert.equal(sans.journal, undefined);
  assert.deepEqual(ecran.DOMAINES, ['psychique', 'corruption', 'montures', 'vehicules']);
});
