// Écran Préparer : lecture du Destin (Core p. 220), suivi corrigé à la main entre deux rencontres (Blessures,
// Corruption), fiche supprimée pendant son édition, armure globale et localisations (p. 211, 316).
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { pageImperium, R } from '../audit-2112/page-imperium.helper.mjs';
import { corrigerSuivi } from '../../../imperium/seance.js';
import { ajouterProfil, modifierProfil } from '../../../imperium/profils.js';
after(() => setTimeout(() => process.exit(), 50));

/** Page sans rencontre, Alix et Boris ont un suivi (rencontre jouée puis terminée). `suivi` remplace des champs. */
async function pageAvecSuivi(suivi = {}) {
  const page = await pageImperium({ rencontre: false });
  page.seance.agir('prep', etat => {
    const r = R.composerRencontre(etat.reserve, ['alix', 'boris'], { zones: [{ id: 'z', nom: 'Z', traits: [] }] });
    let reserve = R.reporterSurReserve(etat.reserve, r);
    for (const [id, champs] of Object.entries(suivi)) {
      const p = reserve.profils.find(x => x.id === id);
      reserve = modifierProfil(reserve, id, { suivi: { ...p.suivi, ...champs } });
    }
    return { ...etat, reserve };
  }, null);
  page.clic('[data-onglet="preparer"]');
  return page;
}
const ligne = (page, id) => page.$(`tr[data-profil="${id}"]`).textContent.replace(/\s+/g, ' ');
const profil = (page, id) => page.seance.etat.reserve.profils.find(p => p.id === id);

test('Préparer lit « Destin restant/maximum » comme Jouer, les points brûlés à part (Core p. 220)', async () => {
  const page = await pageAvecSuivi({ boris: { destin: 1, destinBrule: 1 } });
  assert.match(ligne(page, 'alix'), /Destin 3\/3/);
  assert.doesNotMatch(ligne(page, 'alix'), /brûlé/);
  assert.match(ligne(page, 'boris'), /Destin 1\/3 · brûlé 1/);
});

test('Destin max abaissé dans la fiche : le Destin restant suit le maximum, en Préparer comme en rencontre (Core p. 220)', async () => {
  const page = await pageAvecSuivi();
  page.seance.agir('fiche', etat => ({ ...etat, reserve: modifierProfil(etat.reserve, 'boris', { destinMax: 1 }) }), null);
  page.clic('[data-onglet="preparer"]');
  assert.match(ligne(page, 'boris'), /Destin 1\/1/);
  assert.equal(page.$('tr[data-profil="boris"] [data-suivi="destin"]').value, '1');
  const p = R.composerRencontre(page.seance.etat.reserve, ['boris'], { zones: [{ id: 'z', nom: 'Z', traits: [] }] }).participants[0];
  assert.deepEqual([p.destin, p.destinMax], [1, 1]);
  // Un point brûlé plafonne aussi : maximum 3, brûlé 1 -> 2 au plus.
  const page2 = await pageAvecSuivi({ boris: { destin: 3, destinBrule: 1 } });
  const q = R.composerRencontre(page2.seance.etat.reserve, ['boris'], { zones: [{ id: 'z', nom: 'Z', traits: [] }] }).participants[0];
  assert.equal(q.destin, 2);
});

test('Préparer affiche la Corruption du suivi', async () => {
  const page = await pageAvecSuivi({ alix: { corruption: 4 } });
  assert.match(ligne(page, 'alix'), /Corruption 4/);
  assert.match(ligne(page, 'boris'), /Corruption 0/);
});

test('« Corriger le suivi » : Blessures et Corruption, une ligne au journal de campagne, annulable par ↶', async () => {
  const page = await pageAvecSuivi({ alix: { corruption: 4, blessures: 5 } });
  const bloc = [...page.doc.querySelectorAll('tr[data-profil="alix"] details.corriger-suivi')].find(d => d.textContent.includes('Corriger le suivi'));
  assert.ok(bloc, 'bloc « Corriger le suivi » à côté de « Corriger le Destin »');
  const champ = cle => bloc.querySelector(`[data-suivi="${cle}"]`);
  assert.equal(champ('corruption').value, '4');
  champ('corruption').value = '2';
  champ('blessures').value = '0';
  page.clic(bloc.querySelector('[data-action="corriger-suivi"]'));
  assert.deepEqual([profil(page, 'alix').suivi.corruption, profil(page, 'alix').suivi.blessures], [2, 0], page.message());
  assert.match(ligne(page, 'alix'), /Corruption 2/);
  const j = page.seance.etat.campagne.journal.at(-1);
  assert.deepEqual(j, { type: 'suivi-corrige', persoId: 'alix', blessures: '5 → 0', corruption: '4 → 2' });
  page.clic('[data-onglet="campagne"]');
  assert.match(page.doc.querySelectorAll('#journal-campagne li').at(-1).textContent,/Suivi corrigé — personnage : Alix · Blessures 5 → 0 · Corruption 4 → 2/);
  page.seance.annuler();
  assert.equal(profil(page, 'alix').suivi.corruption, 4);
  assert.equal(page.seance.etat.campagne.journal.length, 0);
});

test('corrigerSuivi refuse une valeur hors bornes et ne change rien sans écart', async () => {
  const page = await pageAvecSuivi();
  const etat = page.seance.etat;
  assert.throws(() => corrigerSuivi(etat, 'alix', { blessures: 999 }), /Blessures : un nombre entier de 0 à \d+/);
  assert.throws(() => corrigerSuivi(etat, 'alix', { corruption: -1 }), /Corruption : un nombre entier positif ou nul/);
  assert.throws(() => corrigerSuivi(etat, 'ganger', { corruption: 1 }), /Aucun suivi/);
  assert.equal(corrigerSuivi(etat, 'alix', { blessures: '0', corruption: '0' }), etat);
});

test('Profil supprimé pendant son édition : le formulaire se ferme, aucun « Profil introuvable »', async () => {
  const page = await pageImperium({ rencontre: false });
  page.clic('[data-onglet="preparer"]');
  page.clic('[data-action="modifier-profil"][data-id="miserable"]');
  assert.ok(page.doc.querySelector('#form-profil'));
  page.clic('[data-action="supprimer-profil"][data-id="miserable"]');
  page.clic('[data-action="supprimer-profil"][data-id="miserable"]');
  assert.equal(profil(page, 'miserable'), undefined, page.message());
  assert.equal(page.doc.querySelector('#form-profil'), null, 'formulaire fermé');
  // ↶ rend le profil ; le formulaire d'un autre profil n'est pas touché par une suppression.
  page.seance.annuler();
  page.clic('[data-action="modifier-profil"][data-id="ganger"]');
  page.clic('[data-action="supprimer-profil"][data-id="miserable"]');
  page.clic('[data-action="supprimer-profil"][data-id="miserable"]');
  assert.match(page.$('#form-profil h3').textContent, /Modifier Ganger/);
});

test('Arme supprimée pendant son édition : le formulaire se ferme aussi', async () => {
  const page = await pageImperium({ rencontre: false });
  const { reserve } = page.seance.etat;
  const libre = Object.keys(reserve.armes).find(a => !reserve.profils.some(p => (p.armes ?? []).includes(a)));
  assert.ok(libre, 'une arme que personne ne porte');
  page.clic('[data-onglet="preparer"]');
  page.clic(`[data-action="modifier-arme"][data-id="${libre}"]`);
  assert.ok(page.doc.querySelector('#form-arme'));
  page.clic(`[data-action="supprimer-arme"][data-id="${libre}"]`);
  assert.equal(page.seance.etat.reserve.armes[libre], undefined, page.message());
  assert.equal(page.doc.querySelector('#form-arme'), null, 'formulaire fermé');
});

test('Armure globale et casque : l’armure globale remplit les localisations vides (p. 211, 316)', async () => {
  const page = await pageImperium({ rencontre: false });
  page.clic('[data-onglet="preparer"]');
  page.clic('[data-action="modifier-profil"][data-id="ganger"]');
  assert.equal(page.$('#form-profil [name="armure"]').value, '2');
  assert.match(page.$('#form-profil [name="armure"]').parentElement.textContent, /remplit celles laissées vides/);
  page.$('#form-profil [name="armure-tete"]').value = '4';
  page.envoyer('#form-profil');
  assert.deepEqual(profil(page, 'ganger').armure, { tete: 4, brasG: 2, brasD: 2, corps: 2, jambeG: 2, jambeD: 2 }, page.message());
});

test('Armure : une valeur commune aux deux bras d’un ancien profil n’est pas écrasée par l’armure globale', async () => {
  const page = await pageImperium({ rencontre: false });
  page.seance.agir('prep', etat => ({ ...etat, reserve: ajouterProfil(etat.reserve, {
    id: 'vieux', nom: 'Vieux', kind: 'PNJ', camp: 'ennemi', taille: 'moyenne', vitesse: 'normale',
    carac: { CC: 30, CT: 30, F: 30, E: 30, Ag: 30, Int: 30, Per: 30, FM: 30, Soc: 30 }, competences: {}, armure: { bras: 3 }, armes: []
  }) }), null);
  page.clic('[data-onglet="preparer"]');
  page.clic('[data-action="modifier-profil"][data-id="vieux"]');
  page.$('#form-profil [name="armure"]').value = '1';
  page.$('#form-profil [name="armure-tete"]').value = '4';
  page.envoyer('#form-profil');
  const a = profil(page, 'vieux').armure;
  assert.deepEqual([a.tete, a.bras, a.brasG, a.corps, a.jambeD], [4, 3, undefined, 1, 1], JSON.stringify(a));
});
