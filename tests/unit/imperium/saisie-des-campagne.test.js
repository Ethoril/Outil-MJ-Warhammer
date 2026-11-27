// Lot I31b : sondage de la campagne — `sondeCampagne(campagne, requete, saisies)` dans
// imperium/saisie-des.js : même fournisseur enregistreur que `sondeAction`, sur une copie de la
// campagne, sans aucune règle relue ; libellés des motifs `evenement-entre-missions`
// (Core p. 230-231, PL p. 133) et `activite-*` (Core p. 229-234, PL p. 134-145).
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { sondeCampagne, sondeAction, fournisseurStrict } from '../../../imperium/saisie-des.js';
import {
  creerCampagne, definirPatron, ajouterContact,
  tirerEvenementEntreMissions, resoudreActiviteEntreMissions, consulterEvenement, consulterActivite
} from '../../../imperium/campagne.js';

/** Campagne de test : Patron Mechanicus, 3 contacts à +1 de pj1 (Core p. 193-194). */
function campagneBase() {
  let c = creerCampagne();
  c = definirPatron(c, { nom: 'Magos Test', faction: 'mechanicus', devoir: 'Forge Lord', motivation: 'Connaissance', comportement: 'Curieux', solde: 'standard' });
  for (let i = 1; i <= 3; i++) {
    c = ajouterContact(c, { nom: `Contact ${i}`, factionId: 'mechanicus', persoId: 'pj1', influence: 1, role: 'informateur' });
  }
  return c;
}

/** Profil participant d'une activité (Core p. 231-234) : compétences puis carac de repli. */
const PARTICIPANT = { id: 'pj1', nom: 'pj1', competences: { Rapport: 40 }, carac: { Soc: 40, Int: 40 } };

/** La campagne passée en paramètre ne doit jamais être mutée. */
function sansMutation(c, fn) {
  const snapshot = JSON.stringify(c);
  const r = fn(c);
  assert.equal(JSON.stringify(c), snapshot, 'la campagne ne doit pas être mutée');
  return r;
}

/** Exige un libellé français explicite (non vide, distinct de l'expression du dé) par champ sondé. */
function exigeLibelles(champs) {
  for (const c of champs) {
    assert.ok(c.libelle && c.libelle.trim().length > 0, `libellé vide pour la clé ${c.cle}`);
    const suffixe = ` (${c.des})`;
    assert.ok(c.libelle.endsWith(suffixe), `libellé sans expression : ${c.libelle}`);
    const sansExpr = c.libelle.slice(0, c.libelle.length - suffixe.length);
    assert.notEqual(sansExpr, c.des, `libellé brut pour la clé ${c.cle} : ${c.libelle}`);
    assert.ok(!/^[a-z0-9+-]+d\d+$/i.test(sansExpr), `libellé retombe sur le dé : ${c.libelle}`);
  }
}

test('sondeCampagne : événement entre missions (table core, Core p. 230-231) — un d100 sondé, libellé français', () => {
  const c = campagneBase();
  const requete = { action: 'tirerEvenementEntreMissions', params: { table: 'core' } };
  const p0 = sansMutation(c, st => sondeCampagne(st, requete));
  assert.equal(p0.erreur, undefined);
  assert.equal(p0.champs.length, 1, 'un seul d100 pour la table des événements');
  assert.equal(p0.champs[0].type, 'd100');
  assert.equal(p0.champs[0].des, 'd100');
  assert.match(p0.champs[0].libelle, /Événement entre missions/);
  assert.match(p0.champs[0].libelle, /core/);
  assert.equal(p0.pretends, false, 'dé non saisi -> pas prêt');
  exigeLibelles(p0.champs);
  // Saisie injectée : champ valorisé, prêt à exécuter, même événement que l'exécution réelle
  const p1 = sansMutation(c, st => sondeCampagne(st, requete, { d100: [42] }));
  assert.equal(p1.pretends, true);
  assert.equal(p1.champs[0].valeurSaisie, 42);
  const reel = tirerEvenementEntreMissions(c, { table: 'core' }, fournisseurStrict({ d100: [42] }));
  assert.equal(reel.evenements.at(-1).jet, 42);
  assert.equal(reel.evenements.at(-1).id, consulterEvenement('core', 42).id);
});

test('sondeCampagne : table « mechanicus » (PL p. 133) — libellé de la table lue dans le motif', () => {
  const c = campagneBase();
  const p = sondeCampagne(c, { action: 'tirerEvenementEntreMissions', params: { table: 'mechanicus' } }, { d100: [97] });
  assert.equal(p.pretends, true);
  assert.match(p.champs[0].libelle, /mechanicus/);
  assert.match(p.champs[0].libelle, /PL p\. 133/);
  const reel = tirerEvenementEntreMissions(c, { table: 'mechanicus' }, fournisseurStrict({ d100: [97] }));
  assert.equal(reel.evenements.at(-1).id, consulterEvenement('mechanicus', 97).id);
});

test('sondeCampagne : activité avec test (motif « activite-* », libellé résolu dans ACTIVITES_ENTRE_MISSIONS)', () => {
  const c = campagneBase();
  const requete = { action: 'resoudreActiviteEntreMissions', params: { activiteId: 'devout-worship', participant: PARTICIPANT } };
  const activite = consulterActivite('devout-worship');
  assert.equal(activite.competence, 'Lore (Théologie)');
  const p0 = sansMutation(c, st => sondeCampagne(st, requete));
  assert.equal(p0.erreur, undefined);
  assert.equal(p0.champs.length, 1);
  assert.match(p0.champs[0].libelle, new RegExp(activite.nom.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  assert.match(p0.champs[0].libelle, /Lore \(Théologie\)/);
  assert.match(p0.champs[0].libelle, /activite-devout-worship|Core p\. 233/);
  assert.equal(p0.pretends, false);
  exigeLibelles(p0.champs);
  // Saisie du d100 : prêt, et l'exécution réelle consigne le même résultat (Core p. 233)
  const p1 = sondeCampagne(c, requete, { d100: [30] });
  assert.equal(p1.pretends, true);
  assert.equal(p1.champs[0].valeurSaisie, 30);
  const reel = resoudreActiviteEntreMissions(c, requete.params, fournisseurStrict({ d100: [30] }));
  assert.equal(reel.campagne.journal.at(-1).type, 'activite');
  assert.equal(reel.campagne.journal.at(-1).activiteId, 'devout-worship');
  assert.equal(reel.campagne.journal.at(-1).resultat.reussi, true, '30 <= 40 (Int), Intermédiaire +0');
});

test('sondeCampagne : activité sans test (ex. entraînement de groupe, Core p. 229) — aucun dé, prêt', () => {
  const c = campagneBase();
  const p = sondeCampagne(c, { action: 'resoudreActiviteEntreMissions', params: { activiteId: 'entrainement-au-combat' } });
  assert.equal(p.erreur, undefined);
  assert.equal(p.champs.length, 0, 'aucun dé pour un effort sans test');
  assert.equal(p.pretends, true);
});

test('sondeCampagne : « consolider-influence » (Core p. 232, 194) avec 3 contacts à +1 — test sondé, réussite appliquée sur la copie', () => {
  const c = campagneBase();
  const requete = { action: 'resoudreActiviteEntreMissions', params: { activiteId: 'consolider-influence', participant: PARTICIPANT, factionId: 'mechanicus' } };
  const p = sansMutation(c, st => sondeCampagne(st, requete, { d100: [30] }));
  assert.equal(p.erreur, undefined, `pas d’erreur : ${p.erreur}`);
  assert.equal(p.champs.length, 1);
  assert.match(p.champs[0].libelle, /Consolider l.Influence/);
  assert.equal(p.pretends, true, '30 <= 40 (Rapport), Intermédiaire +0 -> réussite, 3 contacts éligibles');
  // Exécution réelle de contrôle : +1 Influence, -1 sur chacun des 3 contacts (Core p. 194, 232)
  const reel = resoudreActiviteEntreMissions(c, requete.params, fournisseurStrict({ d100: [30] }));
  assert.equal(reel.campagne.influencePersonnelle.pj1.mechanicus, 1);
  assert.deepEqual(reel.campagne.contacts.map(x => x.influence), [0, 0, 0]);
});

test('sondeCampagne : erreurs du moteur remontées sans mutation (action inconnue, activité inconnue, faction manquante)', () => {
  const c = campagneBase();
  const e1 = sondeCampagne(c, { action: 'xxx', params: {} });
  assert.equal(e1.pretends, false);
  assert.match(e1.erreur, /Action inconnue/);
  const e2 = sondeCampagne(c, { action: 'resoudreActiviteEntreMissions', params: { activiteId: 'inconnu' } });
  assert.equal(e2.pretends, false);
  assert.match(e2.erreur, /Activité inconnue/);
  const e3 = sondeCampagne(c, { action: 'resoudreActiviteEntreMissions', params: { activiteId: 'consolider-influence', participant: PARTICIPANT } });
  assert.equal(e3.pretends, false);
  assert.match(e3.erreur, /factionId/);
  // sondeAction (rencontre) inchangé : toujours exporté et fonctionnel
  assert.equal(typeof sondeAction, 'function');
});

test('sondeCampagne : campagne absente (sauvegarde v1) lue comme neuve, sans exception', () => {
  const p = sondeCampagne(undefined, { action: 'tirerEvenementEntreMissions', params: {} });
  assert.ok(Array.isArray(p.champs));
  assert.equal(p.erreur, undefined);
});
