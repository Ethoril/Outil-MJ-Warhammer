// Entre deux rencontres : nouvelle séance (Core p. 220), repos (p. 219), effets chiffrés des activités jusqu'à la fin
// de la mission (Core p. 233-234 ; IPG p. 129-135 ; MRG p. 114), Cœur noir et Éveil psychique (Core p. 223),
// Régénération du Warp (p. 222), modificateur de transit (MRG p. 88). Choix du MJ du 26/12/2026.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { composerRencontre, reporterSurReserve, exposerCorruption, participant, commencerRound, passerTour, warpBuffer } from '../../../imperium/rencontre.js';
import { creerReserve, ajouterProfil, valeursDerivees, destinMaxDe } from '../../../imperium/profils.js';
import { nouvelleSeance, reposer, finDeMission, jouerActivite, reconstruireReserve } from '../../../imperium/seance.js';
import { creerCampagne, resoudreActiviteEntreMissions, tirerTableMRG, ajouterContact, prerequisManquant, ACTIVITES_ENTRE_MISSIONS } from '../../../imperium/campagne.js';
import { pageImperium } from '../audit-2112/page-imperium.helper.mjs';
after(() => setTimeout(() => process.exit(), 50));

const CARAC = { CC: 40, CT: 40, F: 40, E: 40, Ag: 40, Int: 40, Per: 40, FM: 40, Soc: 40 }; // 16 Blessures, seuil de Corruption 8
const suivi = s => ({ blessures: 0, critiques: [], destin: 3, destinBrule: 0, etats: [], corruption: 0, mutations: [], malignites: [], ...s });
const etatAvec = (...profils) => ({
  reserve: profils.reduce((r, p) => ajouterProfil(r, { kind: 'PJ', carac: CARAC, competences: {}, ...p }), creerReserve()),
  rencontre: null, campagne: creerCampagne()
});
const des = (...jets) => {
  const file = [...jets];
  const suivant = () => { if (!file.length) throw new RangeError('dé non scripté'); return file.shift(); };
  return { d100: suivant, lancer: e => (/^[+-]?\d+$/.test(String(e).trim()) ? Number(e) : suivant()) };
};
const profil = (etat, id) => etat.reserve.profils.find(p => p.id === id);
const activite = (etat, activiteId, jets, params = {}) => jouerActivite(etat, { activiteId, participant: profil(etat, 'kalli'), ...params }, des(...jets));
const ZONE = { zones: [{ id: 'z', nom: 'Z', traits: [] }] };

test('Nouvelle séance : Destin dépensé rendu, brûlé perdu, réserve et rencontre (Core p. 220)', () => {
  let etat = etatAvec({ id: 'kalli', nom: 'Kalli', suivi: suivi({ destin: 0, destinBrule: 1 }) }, { id: 'leo', nom: 'Léo', suivi: suivi({ destin: 1 }) },
    { id: 'mut', nom: 'Mut', suivi: suivi({ destin: 0, mutations: ['regeneration-du-warp'] }) }, { id: 'neuf', nom: 'Neuf' });
  etat = { ...etat, rencontre: composerRencontre(etat.reserve, ['leo'], ZONE) };
  assert.equal(participant(etat.rencontre, 'leo').destin, 1, 'préalable');
  const r = nouvelleSeance(etat);
  assert.equal(profil(r, 'kalli').suivi.destin, 2);
  assert.equal(participant(r.rencontre, 'leo').destin, 3);
  assert.equal(profil(r, 'mut').suivi.destin, 0); // p. 222 : le Destin ne se regagne pas
  assert.equal(profil(r, 'neuf').suivi, null);
  // rencontre enregistrée avant la 1re prise en compte de la mutation : destinMax y vaut encore 3
  const vieille = composerRencontre(etat.reserve, ['mut'], ZONE);
  const s = { ...vieille, participants: vieille.participants.map(p => ({ ...p, destinMax: 3 })) };
  assert.equal(participant(nouvelleSeance({ ...etat, rencontre: s }).rencontre, 'mut').destin, 0);
  assert.match(r.campagne.journal.at(-1).destin, /Kalli 0 → 2, Léo 1 → 3/);
});

test('Repos : bonus d’E en une nuit, double en une journée ; ni mort, ni pendant une rencontre (Core p. 219)', () => {
  const etat = etatAvec({ id: 'kalli', nom: 'Kalli', suivi: suivi({ blessures: 10 }) }, { id: 'leo', nom: 'Léo', suivi: suivi({ blessures: 3 }) },
    { id: 'mort', nom: 'Feu', suivi: suivi({ blessures: 10, etat: 'mort' }) });
  assert.deepEqual(reposer(etat).reserve.profils.map(p => p.suivi.blessures), [6, 0, 10]);
  assert.deepEqual(reposer(etat, { journee: true }).reserve.profils.map(p => p.suivi.blessures), [2, 0, 10]);
  assert.throws(() => reposer({ ...etat, rencontre: composerRencontre(etat.reserve, ['kalli'], ZONE) }), /Terminez d’abord/);
});

test('Sanitation mentale : -1 Corruption, -2 si réussie, -2 Blessures max jusqu’à la fin de la mission (IPG p. 131)', () => {
  const etat = etatAvec({ id: 'kalli', nom: 'Kalli', competences: { 'Discipline (Sang-froid)': 50 }, suivi: suivi({ corruption: 5, blessures: 16 }) });
  assert.equal(profil(activite(etat, 'mental-sanitisation', [90]), 'kalli').suivi.corruption, 4);
  let r = activite(etat, 'mental-sanitisation', [10]);
  assert.equal(profil(r, 'kalli').suivi.corruption, 3);
  assert.equal(valeursDerivees(profil(r, 'kalli')).blessuresMax, 14);
  assert.equal(profil(r, 'kalli').suivi.blessures, 14);
  // l'effet traverse la rencontre, la sauvegarde, puis finit avec la mission
  const rencontre = composerRencontre(reconstruireReserve(JSON.parse(JSON.stringify(r.reserve))), ['kalli'], ZONE);
  assert.equal(participant(rencontre, 'kalli').blessuresMax, 14);
  r = { ...r, reserve: reporterSurReserve(r.reserve, rencontre) };
  assert.equal(valeursDerivees(profil(r, 'kalli')).blessuresMax, 14);
  r = finDeMission(r);
  assert.equal(valeursDerivees(profil(r, 'kalli')).blessuresMax, 16);
  assert.equal(profil(r, 'kalli').suivi.effetsMission, undefined);
  // une seule fois par mission : refaire l'activité ne cumule pas les Blessures max
  const deux = activite(activite(etat, 'mental-sanitisation', [90]), 'mental-sanitisation', [90]);
  assert.equal(valeursDerivees(profil(deux, 'kalli')).blessuresMax, 14);
});

test('Rejuvenat : +2 Blessures max, même sans suivi (IPG p. 131) ; Culte fervent : +1 Destin total (Core p. 233)', () => {
  const etat = etatAvec({ id: 'kalli', nom: 'Kalli', competences: { 'Lore (Théologie)': 50 } });
  assert.equal(valeursDerivees(profil(activite(etat, 'rejuvenat-treatment', []), 'kalli')).blessuresMax, 18);
  assert.equal(profil(activite(etat, 'devout-worship', [90]), 'kalli').suivi, null, 'échec : rien');
  let r = activite(etat, 'devout-worship', [10]);
  assert.equal(profil(r, 'kalli').suivi.destin, 4);
  const p = participant(composerRencontre(r.reserve, ['kalli'], ZONE), 'kalli');
  assert.deepEqual([p.destin, p.destinMax], [4, 4]);
  r = finDeMission(r);
  assert.deepEqual([profil(r, 'kalli').suivi.destin, destinMaxDe(profil(r, 'kalli'))], [3, 3]);
});

test('Corruption des activités : vrai nom, culte, lame (IPG p. 134-135), Cœur noir en plus et alerte de seuil (Core p. 221, 223)', () => {
  const etat = etatAvec({ id: 'kalli', nom: 'Kalli', competences: { 'Discipline (Psychique)': 40, 'Rapport (Tromperie)': 40, 'Tech (Ingénierie)': 40 }, suivi: suivi({ corruption: 8, malignites: ['coeur-noir'] }) });
  const seuil = 8; // bonus FM + bonus E, p. 221
  const c = (id, jets, params) => profil(activite(etat, id, jets, params), 'kalli').suivi.corruption;
  assert.equal(c('learn-a-true-name', [90]), 10);
  assert.equal(c('learn-a-true-name', [1]), 8);
  assert.equal(c('infiltrate-a-cult', [90]), 8);
  assert.equal(c('infiltrate-a-cult', [90], { concerne: true }), 10);
  assert.equal(c('craft-daemonblade', [90]), 8);
  assert.equal(c('craft-daemonblade', [90], { concerne: true }), 11);
  assert.match(activite(etat, 'learn-a-true-name', [90]).campagne.journal.at(-1).alerte, new RegExp(`Seuil de Corruption \\(${seuil}\\) dépassé`));
  const enJeu = { ...etat, rencontre: composerRencontre(etat.reserve, ['kalli'], ZONE) };
  assert.throws(() => activite(enJeu, 'learn-a-true-name', [90]), /Terminez d’abord la rencontre de Kalli/);
});

test('Réputation : +1 jusqu’à la fin de la mission, 1re maladresse notée et Difficile, 2e : -1 (Core p. 234)', () => {
  const etat = etatAvec({ id: 'kalli', nom: 'Kalli', competences: { 'Rapport (Charme)': 50 } });
  const inf = e => e.campagne.influencePersonnelle?.kalli?.mechanicus ?? 0;
  const params = { factionId: 'mechanicus' };
  assert.throws(() => activite(etat, 'garner-reputation', [10]), /faction/);
  let r = activite(etat, 'garner-reputation', [10], params);
  assert.equal(inf(r), 1);
  assert.equal(inf(finDeMission(r)), 0);
  r = activite(etat, 'garner-reputation', [99], params);
  assert.equal(inf(r), 0);
  r = activite(r, 'garner-reputation', [99], params);
  assert.equal(r.campagne.journal.findLast(l => l.type === 'activite').resultat.difficulte, 'difficile');
  assert.equal(inf(r), -1);
});

test('Réseau +1 (IPG p. 129) ; audit 1-2 DR : -2 jusqu’à la fin de la mission (MRG p. 114) ; contacts -1 par -2 DR (IPG p. 132)', () => {
  const kalli = { id: 'kalli', nom: 'Kalli', competences: { 'Rapport (Enquête)': 50, Logique: 50 } };
  const etat = etatAvec(kalli);
  const inf = e => e.campagne.influencePersonnelle?.kalli?.mechanicus ?? 0;
  const reseau = activite(etat, 'cultivate-network', [10], { factionId: 'mechanicus' });
  assert.equal(inf(reseau), 1);
  assert.equal(inf(finDeMission(reseau)), 0); // « for the next mission only »
  const audit = activite(etat, 'independent-audit', [35], { factionId: 'mechanicus' });
  assert.equal(inf(audit), -2);
  assert.match(audit.campagne.journal.findLast(l => l.type === 'activite').palierAudit, /MRG p\. 114/);
  assert.equal(inf(finDeMission(audit)), 0);
  assert.equal(inf(activite(etat, 'independent-audit', [5], { factionId: 'mechanicus' })), 0);
  let campagne = etat.campagne;
  for (const nom of ['A', 'B']) campagne = ajouterContact(campagne, { nom, factionId: 'mechanicus', persoId: 'kalli', influence: 2 });
  const contactIds = campagne.contacts.map(c => c.id);
  assert.throws(() => activite({ ...etat, campagne }, 'secure-information-network', [90]), /un à trois contacts/);
  const r = activite({ ...etat, campagne }, 'secure-information-network', [97], { contactIds }); // 5 - 9 = -4 DR
  assert.deepEqual(r.campagne.contacts.map(c => c.influence), [1, 1]);
});

test('Prérequis non rempli : signalé au journal, jamais bloquant ; Vénérer l’Omnimessie demande une compétence (PL p. 142)', () => {
  const participantK = { id: 'kalli', competences: { 'Discipline (Psychique)': 40 }, carac: CARAC };
  const r = resoudreActiviteEntreMissions(creerCampagne(), { activiteId: 'learn-a-true-name', participant: participantK }, des(1));
  assert.match(r.campagne.journal.at(-1).prerequisManquant, /Ordo Malleus/);
  for (const a of ACTIVITES_ENTRE_MISSIONS) prerequisManquant(creerCampagne(), a, 'kalli'); // tout prérequis se lit
  assert.throws(() => resoudreActiviteEntreMissions(creerCampagne(), { activiteId: 'venerer-omnissiah', participant: participantK }, des(10)), RangeError);
});

test('Cœur noir : +1 à chaque gain en rencontre, une seule fois, alerte de seuil comprise (Core p. 221, 223)', () => {
  const etat = etatAvec({ id: 'kalli', nom: 'Kalli', suivi: suivi({ corruption: 7, malignites: ['coeur-noir'] }) }, { id: 'leo', nom: 'Léo', suivi: suivi({ corruption: 7 }) });
  const s = composerRencontre(etat.reserve, ['kalli', 'leo'], ZONE);
  const gain = id => { const r = exposerCorruption(s, { id, niveau: 'mineure' }, des(99)); return [participant(r, id).corruption, r.journal.some(l => /dépasse son Seuil/.test(l.texte))]; };
  assert.deepEqual(gain('leo'), [8, false]);
  assert.deepEqual(gain('kalli'), [9, true]);
});

test('Éveil psychique : +1 à chaque jet de Périls, pour qui lance (Core p. 223 ; IPG p. 108)', () => {
  const mk = (malignites, reserveSeule = false) => {
    const { reserve } = etatAvec({ id: 'kalli', nom: 'Kalli', suivi: suivi({ malignites }) }, { id: 'leo', nom: 'Léo' });
    return reserveSeule ? reserve : composerRencontre(reserve, ['kalli', 'leo'], ZONE);
  };
  const gain = m => { // Périls en attente, joués au début du tour (p. 166)
    const s = composerRencontre(mk(m, true), ['kalli'], ZONE);
    const pret = { ...s, participants: s.participants.map(p => ({ ...p, perilsEnAttente: { excedent: 0 } })) };
    let r = commencerRound(pret, { des: des(48) }); // Décharge psychique : 1
    if (participant(r, 'kalli').perilsEnAttente) r = passerTour(r, des(48));
    return participant(r, 'kalli').corruption;
  };
  assert.equal(gain([]), 1);
  assert.equal(gain(['eveil-psychique']), 2);
  assert.equal(gain(['eveil-psychique', 'coeur-noir']), 3);
  const r = warpBuffer(mk(['eveil-psychique']), { maitreId: 'kalli', familierId: 'leo' }, des(48));
  assert.deepEqual([participant(r, 'kalli').corruption, participant(r, 'leo').corruption], [1, 1]);
});

test('Transit : le modificateur s’ajoute aux seules tables de rencontres, total borné à 1-100 (MRG p. 88)', () => {
  assert.equal(tirerTableMRG('rencontres-warp', { jet: 90, modificateur: 20 }).total, 100);
  assert.equal(tirerTableMRG('rencontres-warp', { jet: 5, modificateur: -20 }).total, 1);
  assert.equal(tirerTableMRG('types-voidship', { jet: 5, modificateur: 20 }).entree.id, 'fregate-flotte-imperiale');
});

test('Écran : les quatre boutons répondent, le transit tiré se reporte sur la table suivante', async () => {
  const page = await pageImperium({ rencontre: false });
  for (const a of ['nouvelle-seance', 'repos-nuit', 'repos-journee', 'fin-de-mission']) page.clic(`[data-action="${a}"]`);
  page.clic('[data-onglet="campagne"]');
  assert.match(page.$('#journal-campagne').textContent, /Nouvelle séance[^]*Bonne nuit de repos[^]*Journée entière de repos[^]*Fin de mission/);
  const de = v => { for (const el of page.doc.querySelectorAll('#des-table-mrg input[data-champ-des]')) { el.value = v; el.dispatchEvent({ type: 'input', bubbles: true }); } };
  de('1');
  page.clic('#tirer-table-mrg');
  assert.equal(page.$('#camp-table-mrg-modif').value, '20');
  page.$('#camp-table-mrg').value = 'rencontres-warp';
  page.$('#camp-table-mrg').dispatchEvent({ type: 'change', bubbles: true });
  de('30');
  page.clic('#tirer-table-mrg');
  assert.match(page.message(), /jet 30 \+20 de transit = 50/);
});
