// Lot RV1 — corrections de la recette v2, partie A (brief RV1.md, 8 corrections).
// Renfort dans la Zone d'arrivée choisie (décision MJ 30/11), fiche de la Bibliothèque en noms
// français (jamais l'identifiant d'arme, libellé « Rôle / camp / type »), Notes du bestiaire sans
// nom de champ entre accents graves, nomEn des trois armes de profils (core.raw.txt p. 323, 344,
// 340), journal de rencontre sans identifiant technique, tir refusé proprement sans arme à distance.
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import {
  composerRencontre, commencerRound, ajouterRenfort, participant, acteurCourant,
  testLibre, choisirInversion, brulerDestin, attaquerDistance
} from '../../../imperium/rencontre.js';
import { ajouterProfil } from '../../../imperium/profils.js';
import { reserveDeDepart, ARMES_DEPART } from '../../../imperium/donnees-depart.js';
import { BESTIAIRE_CATALOGUE, trouverArmeCatalogue } from '../../../imperium/donnees/catalogue.js';
import { rendreBibliotheque } from '../../../imperium/ui-bibliotheque.js';

const CARAC = { CC: 30, CT: 30, F: 30, E: 30, Ag: 30, Int: 30, Per: 30, FM: 30, Soc: 30 };
const ZONES2 = [{ id: 'zone-1', nom: 'Zone 1', traits: [] }, { id: 'zone-2', nom: 'Abri', traits: [] }];

function profilBase(id, extra = {}) {
  return {
    id, nom: id, kind: 'PNJ', role: 'troupe', camp: 'ennemi',
    taille: 'moyenne', vitesse: 'normale',
    carac: { ...CARAC }, competences: {},
    armure: 0, armes: [], resolution: 3, destinMax: 3,
    source: 'profil de test RV1', ...extra
  };
}

/** Dés scriptés : d100 dans l'ordre, lancer d'expressions simples autorisées. */
function desScriptes({ d100 = [] } = {}) {
  const jets = [...d100];
  return {
    d100() {
      const e = jets.shift();
      if (e === undefined) throw new RangeError('d100 non scripté demandé');
      return e;
    },
    lancer(expression) {
      if (/^[+-]?\d+$/.test(String(expression).trim())) return Number(expression);
      throw new RangeError(`lancer inattendu (${expression})`);
    }
  };
}

const desVides = () => desScriptes();

// ---------------------------------------------------------------------------
// 1. Renfort : la Zone passée arrive dans la Zone choisie (décision MJ 30/11)
// ---------------------------------------------------------------------------

test('renfort : ajouterRenfort avec zoneId place le participant dans cette Zone, sinon dans la première', () => {
  const reserve = reserveDeDepart();
  let s = composerRencontre(reserve, ['ganger'], { zones: ZONES2 });
  s = commencerRound(s, { des: desVides() });
  s = ajouterRenfort(s, reserve, 'serviteur', { zoneId: 'zone-2', n: 1 });
  assert.equal(participant(s, 'serviteur').zoneId, 'zone-2', 'renfort arrivé dans la 2e Zone choisie');
  const s2 = ajouterRenfort(s, reserve, 'executeur', { n: 1 });
  assert.equal(participant(s2, 'executeur').zoneId, 'zone-1', 'sans zoneId : première Zone par défaut');
});

test('Bibliothèque : la liste « Zone d’arrivée » n’accompagne « Ajouter à la rencontre (N) » qu’en rencontre, première Zone par défaut', () => {
  const etatHors = { reserve: reserveDeDepart(), rencontre: null, campagne: null };
  const htmlHors = rendreBibliotheque(etatHors, { biblio: { texte: 'ganger' } });
  assert.ok(!htmlHors.includes('Zone d’arrivée'), 'hors rencontre (composition) : pas de liste de zone');

  const rencontre = composerRencontre(reserveDeDepart(), ['ganger'], { zones: ZONES2 });
  const etatEn = { reserve: reserveDeDepart(), rencontre, campagne: null };
  const htmlEn = rendreBibliotheque(etatEn, { biblio: { texte: 'ganger' } });
  assert.ok(htmlEn.includes('Zone d’arrivée'), 'en rencontre : liste « Zone d’arrivée »');
  assert.ok(htmlEn.includes('data-biblio-zone-arrivee="ganger"'), 'sélecteur repéré par data-biblio-zone-arrivee');
  const sel = htmlEn.match(/<label>Zone d’arrivée <select id="biblio-zone-ganger"[^>]*>([\s\S]*?)<\/select><\/label>/);
  assert.ok(sel, 'label associé au sélecteur des zones');
  assert.ok(sel[1].includes('<option value="zone-1" selected>Zone 1</option>'), 'première Zone par défaut');
  assert.ok(sel[1].includes('<option value="zone-2">Abri</option>'), 'les Zones de la rencontre sont proposées');
});

// ---------------------------------------------------------------------------
// 2-3. Fiche : noms français des armes (infobulle anglaise), jamais l’identifiant ; « Rôle / camp / type »
// ---------------------------------------------------------------------------

test('fiche : « Attaques du profil » affiche le nom français du catalogue avec l’anglais en infobulle, jamais l’identifiant', () => {
  const etat = { reserve: reserveDeDepart(), rencontre: null, campagne: null };
  const html = rendreBibliotheque(etat, { biblio: { fiche: 'voidship-captain', texte: 'vaisseau du vide' } });
  assert.ok(!html.includes('pistolet-laser-hot-shot'), 'identifiant d’arme absent de la fiche');
  assert.ok(!html.includes('>epee ('), 'identifiant « epee » absent des attaques');
  const att = html.match(/Attaques du profil :<\/strong> <small>([\s\S]*?)<\/small>/);
  assert.ok(att, 'ligne « Attaques du profil » présente');
  assert.ok(att[1].includes('Pistolet laser hot-shot'), 'nom français du catalogue (p. 132)');
  assert.ok(att[1].includes('Épée'), 'nom français de l’épée');
  assert.match(att[1], /<strong title="[^"]+">Pistolet laser hot-shot<\/strong>/, 'nom anglais du livre en infobulle (title)');
  // Attaques hors catalogue (Hôte de démon, IGG p. 172) : nom lu en tête de la note, pas l’identifiant.
  const html2 = rendreBibliotheque(etat, { biblio: { fiche: 'hote-de-demon', texte: 'Daemonhost' } });
  assert.ok(!html2.includes('regard-impie'), 'identifiant « regard-impie » absent de la fiche');
  assert.ok(html2.includes('Regard impie'), 'nom français de l’attaque psychique (p. 172)');
});

test('fiche : libellé « Rôle / camp / type » (plus « kind »)', () => {
  const etat = { reserve: reserveDeDepart(), rencontre: null, campagne: null };
  const html = rendreBibliotheque(etat, { biblio: { fiche: 'voidship-captain', texte: 'vaisseau du vide' } });
  assert.ok(html.includes('Rôle / camp / type'), 'libellé français attendu');
  assert.ok(!/Rôle \/ camp \/ kind/.test(html) && !/kind :/.test(html), 'plus de « kind » anglais');
});

// ---------------------------------------------------------------------------
// 4. Notes du bestiaire : aucun nom de champ entre accents graves
// ---------------------------------------------------------------------------

test('bestiaire : aucune Note (notes / note / noteCoquille) ne contient de nom entre accents graves', () => {
  for (const p of BESTIAIRE_CATALOGUE) {
    for (const champ of ['notes', 'note', 'noteCoquille']) {
      const v = p[champ];
      if (v === null || v === undefined) continue;
      assert.ok(!/`/.test(String(v)), `${p.id}.${champ} : aucun accent grave (constaté : ${String(v).slice(0, 100)})`);
    }
  }
});

// ---------------------------------------------------------------------------
// 5. Les trois armes de profils ont un nomEn imprimé (core.raw.txt p. 323, 344, 340)
// ---------------------------------------------------------------------------

test('armes de départ : griffe-serviteur, griffes du Warp et poings du citoyen ont un nomEn du livre', () => {
  assert.equal(ARMES_DEPART['griffe-serviteur'].nomEn, 'Servo Claw', '« Servo Claw » p. 323');
  assert.equal(ARMES_DEPART['griffes-du-warp'].nomEn, 'Unarmed (Warp Claws)', '« Unarmed (Warp Claws) » p. 344');
  assert.equal(ARMES_DEPART['poings-citoyen'].nomEn, 'Unarmed', '« Unarmed » p. 340 (le livre n’imprime pas « Citizen’s Fists »)');
  assert.equal(trouverArmeCatalogue('griffe-serviteur')?.nomEn, 'Servo Claw', 'infobulle présente dans l’armurerie');
  assert.equal(trouverArmeCatalogue('griffes-du-warp')?.nomEn, 'Unarmed (Warp Claws)');
  assert.equal(trouverArmeCatalogue('poings-citoyen')?.nomEn, 'Unarmed');
});

// ---------------------------------------------------------------------------
// 8. Journal : inversion, Destin et égalité d’Initiative sans identifiant technique
// ---------------------------------------------------------------------------

test('journal : attente et choix d’inversion en français (« inverser le jet », « jet inversé », p. 189 gardée)', () => {
  let reserve = reserveDeDepart();
  reserve = ajouterProfil(reserve, profilBase('garde', { kind: 'PJ', camp: 'pj', competences: { Vigilance: 50 } }));
  let s = composerRencontre(reserve, ['garde']);
  s = commencerRound(s, { des: desVides() });
  // Avantage + échec (jet 90 contre Vigilance 50) : inversion au choix (p. 189).
  let s2 = testLibre(s, { id: 'garde', competence: 'Vigilance', avantages: ['avantage'] }, desScriptes({ d100: [90] }));
  assert.equal(s2.enAttente?.type, 'inversion');
  assert.match(s2.journal.at(-1).texte, /inverser le jet/);
  assert.ok(!/choisirInversion/.test(s2.journal.at(-1).texte), 'plus d’identifiant choisirInversion');
  // Refus pendant l'attente : libellé français.
  const bloque = testLibre(s2, { id: 'garde', competence: 'Vigilance' }, desVides());
  assert.equal(bloque.journal.at(-1).type, 'erreur');
  assert.ok(!/(choisirInversion|trancherEgalite|resoudreEgaliteInitiative)/.test(bloque.journal.at(-1).texte));
  // Choix d'inversion : « jet inversé » au lieu de « attaque:reverse ».
  s2 = choisirInversion(s2, 'reverse', desScriptes());
  assert.equal(s2.enAttente, null);
  assert.ok(s2.journal.some(j => /Choix d’inversion \(p\. 189\)/.test(j.texte) && /jet inversé/.test(j.texte)), 'choix d’inversion en français');
  for (const j of s2.journal) assert.ok(!/(choisirInversion|attaque:reverse|Inversion «)/.test(j.texte), `journal sans identifiant : ${j.texte}`);
});

test('journal : Destin brûlé « Renverser le cours » en français (p. 220 gardée)', () => {
  let reserve = reserveDeDepart();
  reserve = ajouterProfil(reserve, profilBase('garde', { kind: 'PJ', camp: 'pj' }));
  let s = composerRencontre(reserve, ['garde']);
  s = commencerRound(s, { des: desVides() });
  s = brulerDestin(s, 'garde', 'renverserCours');
  assert.match(s.journal.at(-1).texte, /brûle un point de Destin \(« Renverser le cours », p\. 220\)/);
  assert.ok(!/renverserCours/.test(s.journal.at(-1).texte), 'plus d’identifiant renverserCours au journal');
});

test('journal : égalité d’Initiative en français (« résoudre l’égalité d’Initiative », p. 198 gardée)', () => {
  let reserve = reserveDeDepart();
  reserve = ajouterProfil(reserve, profilBase('alpha', { initiativeFixe: 50 }));
  reserve = ajouterProfil(reserve, profilBase('beta', { initiativeFixe: 50 }));
  let s = composerRencontre(reserve, ['alpha', 'beta']);
  s = commencerRound(s, { des: desVides() });
  assert.equal(s.enAttente?.type, 'egalite-init');
  const notes = s.journal.filter(j => /Égalité d'Initiative/.test(j.texte)).map(j => j.texte).join('\n');
  assert.match(notes, /résoudre l’égalité d’Initiative \(p\. 198\)/);
  assert.ok(!/resoudreEgaliteInitiative/.test(notes), 'plus d’identifiant resoudreEgaliteInitiative');
});

// ---------------------------------------------------------------------------
// 7. Tir : refusé proprement quand le profil n’a aucune arme à distance (p. 212)
// ---------------------------------------------------------------------------

test('tir : un participant sans arme à distance obtient un refus propre, pas « Arme inconnue … : . »', () => {
  let reserve = reserveDeDepart();
  // Profil sans arme de tir (attaque de mêlée seule), plus rapide que sa cible.
  reserve = ajouterProfil(reserve, profilBase('demonette-test', { armes: ['griffes-du-warp'], carac: { ...CARAC, Per: 60, Ag: 60 } }));
  let s = composerRencontre(reserve, ['demonette-test', 'serviteur']);
  s = commencerRound(s, { des: desVides() });
  assert.equal(acteurCourant(s).id, 'demonette-test');
  const r = attaquerDistance(s, { id: 'demonette-test', cibleId: 'serviteur', armeId: '' }, desVides());
  assert.equal(r.journal.at(-1).type, 'erreur');
  assert.match(r.journal.at(-1).texte, /n’a aucune arme à distance/);
  assert.ok(!/Arme inconnue/.test(r.journal.at(-1).texte), 'plus de « Arme inconnue pour … : . »');
});
