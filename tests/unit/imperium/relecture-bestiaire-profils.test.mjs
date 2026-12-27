// Imperium Maledictum : profils du bestiaire relus contre le Core (lots 2 et 3 du 27/12/2026), un test par point.
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import {
  composerRencontre, manifesterPouvoir, participant, attaquerDistance, attaquerMelee, abjurerSorcier, testOppose, testLibre, viser, depenserDestin,
  choisirInversion, passerTour, attaquerZone, deplacerZone
} from '../../../imperium/rencontre.js';
import { importerCatalogueCompletDansReserve, completerReserve, completerProfil, copierProfilPourReserve, POUVOIRS_CATALOGUE, BESTIAIRE_CATALOGUE, ARMES_CATALOGUE } from '../../../imperium/donnees/catalogue.js';
import { creerReserve, ajouterProfil, normaliserProfil, seuilCompetence, destinMaxDe, validerProfil } from '../../../imperium/profils.js';
import { CAPACITES_PROFIL, resoudreChampForce, armeChargee } from '../../../imperium/regles.js';
import { rendrePanneauPsychique, REQUETES_ZONES } from '../../../imperium/ui-psychique.js';
import { rendreBibliotheque } from '../../../imperium/ui-bibliotheque.js';
import { lireWarpProfil, champsWarpProfil } from '../../../imperium/ui-armes.js';

// Dés scriptés, puis 50 pour les jets de suite (douleur, critiques) qui ne sont pas l'objet du test.
const des = (d100 = [], lancer = 1) => ({ d100: () => (d100.length ? d100.shift() : 50), lancer: e => (/^\d+$/.test(e) ? Number(e) : lancer) });
const profil = id => BESTIAIRE_CATALOGUE.find(p => p.id === id);
const pouvoir = id => POUVOIRS_CATALOGUE.find(p => p.id === id);
const reserveCore = () => completerReserve(importerCatalogueCompletDansReserve(creerReserve()));
// Le premier profil joue ; il est d'un autre camp que les suivants.
const rencontre = ids => {
  const s = composerRencontre(reserveCore(), ids);
  return { ...s, round: 1, ordre: [ids[0]], indexTour: 0, participants: s.participants.map(p => ({ ...p, camp: p.id === ids[0] ? 'pj' : 'ennemi' })) };
};
const lignes = (avant, apres) => apres.journal.slice(avant.journal.length).map(l => l.texte);

test('Destin : aucun pour un PNJ sans valeur imprimée, 1 pour Foi sincère (p. 331-332), 3 pour un PJ (p. 220)', () => {
  const s = rencontre(['trooper', 'battle-sister', 'preacher'].filter(id => profil(id)));
  assert.equal(participant(s, 'trooper').destinMax, 0);
  assert.equal(participant(s, 'battle-sister').destinMax, 1);
  assert.equal(destinMaxDe({ kind: 'PJ' }), 3);
  const refuse = depenserDestin(s, 'trooper', 'ignorerCritiques');
  assert.equal(participant(refuse, 'trooper').ignoreCritiquesTour, false);
});

test('Rapport (Inquiry, p. 99) : les deux noms français se lisent l’un pour l’autre', () => {
  const acolyte = BESTIAIRE_CATALOGUE.find(p => p.competences?.['Rapport (Questionnement)'] === 60);
  assert.ok(acolyte);
  assert.equal(seuilCompetence(acolyte, 'Rapport (Enquête)', 'Soc'), 60);
  assert.equal(seuilCompetence({ competences: { 'Rapport (Enquête)': 55 }, carac: { Soc: 20 } }, 'Rapport (Questionnement)', 'Soc'), 55);
});

test('Abjurer le sorcier, trait (p. 332) : FM à la difficulté du pouvoir, portée moyenne, Réaction dépensée', () => {
  const s = rencontre(['astropath', 'battle-sister']);
  const fm = participant(s, 'battle-sister').carac.FM;
  const s1 = abjurerSorcier(s, { id: 'battle-sister', difficulte: 'difficile' }, des([12]));
  const texte = lignes(s, s1).at(-1);
  assert.match(texte, /test de FM Difficile.*portée moyenne, p\. 332/);
  assert.equal(s1.abjurationsEnCours.at(-1).dr, Math.floor((fm - 10) / 10) - 1);
  assert.equal(participant(s1, 'battle-sister').reactionUtilisee, true);
  assert.match(lignes(s1, abjurerSorcier(s1, { id: 'battle-sister' }, des([12]))).at(-1), /déjà utilisé sa Réaction/);
});

test('Abjurer le sorcier, règle générale (p. 163) : Maîtrise psychique, courte portée, Réaction gardée', () => {
  const s = rencontre(['cult-leader', 'primaris-psyker']);
  const s1 = abjurerSorcier(s, { id: 'primaris-psyker', difficulte: 'difficile' }, des([12]));
  assert.match(lignes(s, s1).at(-1), /Maîtrise psychique 12.*portée courte, p\. 163/);
  assert.equal(s1.abjurationsEnCours.at(-1).dr, 7, 'Maîtrise 70, +0 ; dizaines 7 - 1, +1 du Focus psy');
  assert.equal(participant(s1, 'primaris-psyker').reactionUtilisee, false);
});

test('Interface : la Sœur de bataille, non psyker, peut abjurer et choisit la difficulté', () => {
  const html = rendrePanneauPsychique(rencontre(['trooper', 'battle-sister']), {});
  assert.match(html, /id="abj-psyker"><option value="battle-sister"/);
  assert.match(html, /id="abj-difficulte"/);
  assert.equal(REQUETES_ZONES.abjuration({ id: 'x', difficulte: 'ardu' }).params.difficulte, 'ardu');
  assert.doesNotMatch(rendrePanneauPsychique(rencontre(['trooper']), {}), /id="abj-psyker"/);
});

test('Rosarius du Prêtre (p. 332) : 1d10, surcharge à 10, jamais de flash', () => {
  const pretre = BESTIAIRE_CATALOGUE.find(p => p.champForce?.nom === 'Rosarius');
  const res = resoudreChampForce({ champ: pretre.champForce, degatsEntrants: 15, lancer: () => 10 });
  assert.equal(res.surcharge, true);
  assert.equal(res.flashZone, false);
  assert.equal(resoudreChampForce({ champ: pretre.champForce, degatsEntrants: 9, lancer: () => 4 }).degatsApresChamp, 5);
});

test('Focus psy (p. 150) : +1 DR à la manifestation ; rien sans lui', () => {
  const s = rencontre(['astropath', 'trooper']);
  const avec = manifesterPouvoir(s, { id: 'astropath', pouvoir: pouvoir('chatiment'), cibleId: 'trooper' }, des([21]));
  assert.ok(lignes(s, avec).some(t => /Focus psy.*\+1 DR/.test(t)));
  const nu = { ...s, participants: s.participants.map(({ capacites: _c, ...p }) => p) };
  const sans = manifesterPouvoir(nu, { id: 'astropath', pouvoir: pouvoir('chatiment'), cibleId: 'trooper' }, des([21]));
  assert.equal(participant(avec, 'trooper').blessures - participant(sans, 'trooper').blessures, 1);
  assert.ok(!lignes(nu, sans).some(t => /Focus psy/.test(t)));
});

test('Paria de la Sœur du Silence (p. 320) : Désavantage au pouvoir qui la vise, elle ou sa zone, pas ailleurs', () => {
  const s = rencontre(['astropath', 'sister-of-silence', 'trooper']);
  const zones = [{ id: 'z1', nom: 'Z1' }, { id: 'z2', nom: 'Z2' }];
  const place = zoneSoeur => ({ ...s, zones, participants: s.participants.map(p => ({ ...p, zoneId: p.id === 'sister-of-silence' ? zoneSoeur : 'z1' })) });
  const jouer = (etat, cibleId) => lignes(etat, manifesterPouvoir(etat, { id: 'astropath', pouvoir: pouvoir('chatiment'), cibleId }, des([33])));
  assert.ok(jouer(place('z2'), 'sister-of-silence').some(t => /^Paria, .*Désavantage à la manifestation \(Core p\. 320\)/.test(t)));
  assert.ok(!jouer(place('z2'), 'trooper').some(t => /Paria/.test(t)));
});

test('Chasseuse de sorcières (p. 320) : +1 DR contre un psyker, rien contre un Troupier', () => {
  const s = rencontre(['sister-of-silence', 'astropath', 'trooper']);
  const tirer = cibleId => attaquerDistance(s, { id: 'sister-of-silence', cibleId, armeId: 'bolter', mode: 'normal', modeDefense: 'aucune' }, des([21]));
  assert.ok(lignes(s, tirer('astropath')).some(t => /Chasseuse de sorcières.*\+1 DR.*p\. 320/.test(t)));
  assert.ok(!lignes(s, tirer('trooper')).some(t => /Chasseuse/.test(t)));
  const arme = participant(s, 'sister-of-silence').armes.find(a => s.armes[a].type === 'melee');
  const melee = attaquerMelee(s, { id: 'sister-of-silence', cibleId: 'astropath', armeId: arme, modeDefense: 'aucune' }, des([33]));
  assert.ok(lignes(s, melee).some(t => /Chasseuse de sorcières/.test(t)));
});

test('Tireur d’élite (Deadeye, Core p. 348, PL p. 150) : +1 DR au tir après Viser seulement', () => {
  const s = rencontre(['aeldari-ranger', 'trooper']);
  const tir = etat => attaquerDistance(etat, { id: 'aeldari-ranger', cibleId: 'trooper', armeId: 'fusil-long-aeldari', mode: 'normal', modeDefense: 'aucune' }, des([21]));
  const vise = viser(s, { id: 'aeldari-ranger' });
  const apres = tir(vise);
  assert.ok(lignes(vise, apres).some(t => /Tireur d’élite.*\+1 DR.*p\. 348/.test(t)));
  assert.equal(participant(apres, 'trooper').blessures - participant(tir(s), 'trooper').blessures, 1);
  for (const id of ['skitarii-ranger', 'skitarii-ranger-alpha']) assert.ok(profil(id).capacites.includes('tireur-apres-viser'), id);
});

test('Résister à un pouvoir : Endurci +1 DR (p. 321), la Paria gagne d’office (p. 320), rien hors pouvoir', () => {
  const s = rencontre(['astropath', 'black-ship-crewmember', 'sister-of-silence']);
  const opposer = (idB, contrePouvoir) => testOppose(s, { idA: 'astropath', competenceA: 'Maîtrise psychique', idB, competenceB: 'Discipline', caracFallbackB: 'FM', ...(contrePouvoir ? { contrePouvoir } : {}) }, des([22, 21]));
  assert.equal(opposer('black-ship-crewmember', true).dernierOppose.apB.dr - opposer('black-ship-crewmember').dernierOppose.apB.dr, 1);
  assert.match(lignes(s, opposer('sister-of-silence', true)).at(-1), /gagne d'office \(Paria, p\. 320\)/);
  assert.ok(opposer('sister-of-silence').dernierOppose);
});

test('Capacités : ids connus, gardées par la réserve, retrouvées par une copie ancienne, réglables au formulaire', () => {
  for (const p of BESTIAIRE_CATALOGUE) for (const c of p.capacites ?? []) assert.ok(CAPACITES_PROFIL[c], `${p.id} : ${c}`);
  assert.deepEqual(BESTIAIRE_CATALOGUE.filter(p => p.capacites?.includes('nier-sorcier')).map(p => p.id).sort(),
    ['battle-sister', 'gaazrek-weavemaster', 'horreur-bleue', 'horreur-de-soufre', 'horreur-rose', 'interrogator']);
  const { capacites: _c, ...ancienne } = normaliserProfil(profil('astropath'));
  assert.deepEqual(completerProfil(ancienne).capacites, ['focus-psy']);
  assert.deepEqual(completerProfil({ ...ancienne, capacites: [] }).capacites, [], 'choix du MJ gardé');
  assert.equal('capacites' in normaliserProfil({ nom: 'X' }), false);
  assert.match(champsWarpProfil(profil('astropath')), /value="focus-psy" checked/);
  assert.deepEqual(lireWarpProfil(null, { demon: false, armureDes: '', protections: [], capacites: ['paria'] }), { capacites: ['paria'] });
});

test('Variantes du Core (p. 321, 328-329) : valides, montables, avec leurs seuils et leurs pouvoirs', () => {
  const ids = ['trooper-medic', 'trooper-vox', 'trooper-lascutter', 'trooper-weapons-specialist', 'trooper-heavy-weapons-team', 'primaris-biomancer', 'primaris-pyromancer'];
  for (const id of ids) {
    assert.deepEqual(validerProfil(normaliserProfil(profil(id))), [], id);
    const s = composerRencontre(copierProfilPourReserve(id, creerReserve()).reserve, [id]);
    assert.equal(s.participants.length, 1, id);
  }
  assert.equal(profil('trooper-medic').competences['Médecine (Humains)'], 50);
  assert.equal(profil('trooper-vox').competences['Tech (Ingénierie)'], 30);
  assert.equal(seuilCompetence(profil('trooper-heavy-weapons-team'), 'Tir (Artillerie)', 'CT'), 50);
  assert.ok(!profil('trooper-weapons-specialist').armes.includes('fusil-laser'));
  for (const [id, discipline, n] of [['primaris-biomancer', 'Biomancie', 11], ['primaris-pyromancer', 'Pyromancie', 12]]) {
    const p = profil(id);
    assert.equal(p.competences[`Maîtrise psychique (${discipline})`], 80);
    assert.equal(p.competences['Maîtrise psychique (Télékinésie)'], undefined);
    assert.equal(p.psyker.pouvoirs.length, n);
    for (const x of p.psyker.pouvoirs) assert.ok(pouvoir(x), x);
  }
  const s = rencontre(['trooper-heavy-weapons-team', 'cult-leader']);
  const tir = attaquerDistance(s, { id: 'trooper-heavy-weapons-team', cibleId: 'cult-leader', armeId: 'canon-laser', mode: 'normal', modeDefense: 'aucune' }, des([49]));
  assert.ok(participant(tir, 'cult-leader').blessures > 0 || participant(tir, 'cult-leader').etat !== 'actif', 'touche à 49 contre 50');
  const m = rencontre(['primaris-pyromancer', 'trooper']);
  assert.ok(lignes(m, manifesterPouvoir(m, { id: 'primaris-pyromancer', pouvoir: pouvoir('molten-beam'), cibleId: 'trooper' }, des([12]))).some(t => /Faisceau en fusion.*succès/.test(t)));
});

test('Bibliothèque : le seuil lancé, et la valeur imprimée quand elle diffère (Kabalite, p. 348)', () => {
  const html = rendreBibliotheque({ reserve: creerReserve(), rencontre: null }, { biblio: { onglet: 'bestiaire', fiche: 'drukhari-kabalite-warrior' } });
  assert.match(html, /Mêlée \(Une main\) 75, imprimé 50 dans le bloc d’attaques/);
  assert.match(profil('drukhari-kabalite-warrior').notes, /Tir 60 et Mêlée \(Une main\) 75/);
});

test('Textes et données : Paria, Troupier, chargeur du pistolet silencieux', () => {
  assert.match(profil('sister-of-silence').traitsTexte, /indétectable par la seule Psyniscience/);
  assert.equal(profil('trooper').nomEn, 'Astra Militarum Trooper');
  assert.equal(reserveCore().armes['pistolet-automatique-lourd-silencieux'].chargeur, 2);
});

test('Focus psy : tous les tests de Maîtrise psychique (p. 150), libres ou opposés, pas les autres', () => {
  const s = rencontre(['astropath', 'trooper']);
  const nu = { ...s, participants: s.participants.map(({ capacites: _c, ...p }) => p) };
  const libre = (etat, competence) => testLibre(etat, { id: 'astropath', competence, caracFallback: 'FM' }, des([31])).dernierTest.ap.dr;
  assert.equal(libre(s, 'Maîtrise psychique (Télépathie)') - libre(nu, 'Maîtrise psychique (Télépathie)'), 1);
  assert.equal(libre(s, 'Discipline') - libre(nu, 'Discipline'), 0);
  const oppose = etat => testOppose(etat, { idA: 'astropath', competenceA: 'Maîtrise psychique', idB: 'trooper', competenceB: 'Discipline', caracFallbackB: 'FM' }, des([31, 60])).dernierOppose.apA.dr;
  assert.equal(oppose(s) - oppose(nu), 1);
});

test('Paria (p. 320) : le Désavantage inverse vraiment le jet, et sa zone blesse un démon qui y entre', () => {
  const s = rencontre(['astropath', 'sister-of-silence', 'trooper']);
  const jouer = (etat, jet) => participant(manifesterPouvoir(etat, { id: 'astropath', pouvoir: pouvoir('chatiment'), cibleId: 'trooper' }, des([jet])), 'trooper').blessures;
  const sans = { ...s, participants: s.participants.map(({ capacites: c, ...p }) => (p.id === 'sister-of-silence' ? p : { ...p, capacites: c })) };
  assert.ok(jouer(sans, 19) > 0);
  assert.equal(jouer(s, 19), 0, '19 devient 91 : échec');
  const zones = [{ id: 'z1', nom: 'Z1', traits: [] }, { id: 'z2', nom: 'Z2', traits: [] }];
  const d = rencontre(['horreur-rose', 'sister-of-silence']);
  const place = { ...d, zones, participants: d.participants.map(p => ({ ...p, armure: 0, zoneId: p.id === 'sister-of-silence' ? 'z2' : 'z1' })) };
  const apres = deplacerZone(place, 'horreur-rose', 'z2', des());
  assert.ok(lignes(place, apres).some(t => /^Paria, .*danger mineur pour le démon/.test(t)));
  assert.ok(participant(apres, 'horreur-rose').blessures > 0);
});

test('Focus psy au contrôle de la Charge Warp en fin de tour (p. 150, 166)', () => {
  const s = rencontre(['astropath', 'trooper']);
  const charge = { ...s, participants: s.participants.map(p => (p.id === 'astropath' ? { ...p, chargeWarp: 30 } : p)) };
  const nu = { ...charge, participants: charge.participants.map(({ capacites: _c, ...p }) => p) };
  const dr = etat => Number(/succès, DR \+(\d+)/.exec(lignes(etat, passerTour(etat, des([21]))).find(t => /contient sa Charge Warp/.test(t)))[1]);
  assert.equal(dr(charge) - dr(nu), 1);
});

test('Tireur d’élite après Viser : aussi dans l’attaque d’une zone (p. 348)', () => {
  const r = ajouterProfil(reserveCore(), { ...profil('aeldari-ranger'), id: 'grenadier', nom: 'Grenadier', armes: ['grenade-fragmentation'] });
  const s = { ...composerRencontre(r, ['grenadier', 'trooper']), round: 1, ordre: ['grenadier'], indexTour: 0 };
  const lancer = etat => lignes(etat, attaquerZone(etat, { id: 'grenadier', armeId: 'grenade-fragmentation', zoneId: 'zone-1', esquive: 'aucune' }, des([22])));
  assert.ok(lancer(viser(s, { id: 'grenadier' })).some(t => /Tireur d’élite.*\+1 DR/.test(t)));
  assert.ok(!lancer(s).some(t => /Tireur d’élite/.test(t)));
});

test('Abjuration par trait et inversion du jet (p. 189, 332) : la difficulté du pouvoir tient, la Réaction part une fois', () => {
  const s = rencontre(['astropath', 'battle-sister']);
  const attente = abjurerSorcier(s, { id: 'battle-sister', difficulte: 'difficile', avantages: ['x'] }, des([21]));
  assert.equal(attente.enAttente?.type, 'inversion');
  const s1 = choisirInversion(attente, 'keep', des());
  assert.match(lignes(attente, s1).at(-1), /test de FM Difficile, Réaction utilisée, 21/);
  assert.equal(s1.abjurationsEnCours.at(-1).dr, Math.floor((participant(s, 'battle-sister').carac.FM - 10) / 10) - 2);
  assert.equal(participant(s1, 'battle-sister').reactionUtilisee, true);
});

test('Lanceur chargé : ni Lancer ni Instable de la munition (p. 130, 134), le reste des traits passe', () => {
  const ids = armeChargee(ARMES_CATALOGUE['lance-grenades'], ARMES_CATALOGUE['grenade-krak']).traits.map(t => t.id);
  assert.ok(ARMES_CATALOGUE['grenade-krak'].traits.some(t => t.id === 'unstable'));
  assert.ok(!ids.includes('unstable') && !ids.includes('thrown') && ids.includes('spread'));
});
