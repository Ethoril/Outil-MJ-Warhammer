// Lot RV2 : corrections de la recette v2 sur les véhicules (point V2-11, RAPPORT-C).
// Aucune règle de jeu ici : seulement des libellés français, des messages muets avant saisie et
// la Zone de la fiche (le véhicule la perdait après sa première action).
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { TABLES_CRITIQUES_VEHICULE, consulterCritiqueVehicule } from '../../../imperium/vehicules.js';
import {
  composerRencontre, commencerRound, ajouterVehicule, embarquerVehicule, actionVehicule, reparerVehicule,
  critiqueVehicule, attaquerVehicule
} from '../../../imperium/rencontre.js';
import { reserveDeDepart } from '../../../imperium/donnees-depart.js';
import { ajouterProfil } from '../../../imperium/profils.js';
import { rendrePanneauVehicules, instancierVehicule } from '../../../imperium/ui-vehicules-montures.js';
import { sondeAction } from '../../../imperium/saisie-des.js';

const CARAC = { CC: 40, CT: 50, F: 30, E: 40, Ag: 60, Int: 40, Per: 60, FM: 51, Soc: 40 };
const profil = (id, extra = {}) => ({
  id, nom: id, kind: 'PJ', role: 'troupe', camp: 'pj', taille: 'moyenne', vitesse: 'normale',
  carac: { ...CARAC }, competences: {}, armure: 0, armes: [], resolution: 3, destinMax: 3, source: 'test RV2', ...extra
});

function rencontre() {
  let reserve = reserveDeDepart();
  reserve = ajouterProfil(reserve, profil('pilote'));
  let s = composerRencontre(reserve, ['pilote'], { zones: [{ id: 'zone-1', nom: 'Zone 1', traits: [] }] });
  s = commencerRound(s);
  s = ajouterVehicule(s, instancierVehicule(s, 'cargo-hauler', 'zone-1'));
  return embarquerVehicule(s, { id: 'pilote', vehiculeId: 'cargo-hauler-1', poste: 'conducteur' });
}

const dernier = s => s.journal[s.journal.length - 1];

test('RV2-1 : chaque entrée des 5 tables de critique de véhicule a un libellé français et son anglais', () => {
  for (const [type, table] of Object.entries(TABLES_CRITIQUES_VEHICULE)) {
    for (const e of table) {
      assert.ok(e.libelle && /[A-ZÉ][a-zéèêàâ]/.test(e.libelle), `${type} ${e.min}-${e.max} : libellé français absent`);
      assert.notEqual(e.libelle, e.effet, `${type} ${e.min}-${e.max} : libellé = identifiant brut`);
      assert.ok(e.libelleEn && e.libelleEn !== e.libelle, `${type} ${e.min}-${e.max} : anglais absent (infobulle)`);
    }
  }
});

test('RV2-1b : libellés au livre (Livre de base p. 227)', () => {
  assert.equal(consulterCritiqueVehicule(3).libelle, 'Éraflé');
  assert.equal(consulterCritiqueVehicule(5).libelle, 'Bosselé');
  assert.equal(consulterCritiqueVehicule(8).libelle, 'Équipage/passagers touchés');
  assert.equal(consulterCritiqueVehicule(10).libelle, 'Cargaison touchée');
  assert.equal(consulterCritiqueVehicule(11).libelle, 'Arme touchée');
  assert.equal(consulterCritiqueVehicule(12).libelle, 'Armure brisée');
  assert.equal(consulterCritiqueVehicule(14).libelle, 'Mobilité touchée');
  assert.equal(consulterCritiqueVehicule(16).libelle, 'Détruit');
  assert.equal(consulterCritiqueVehicule(8, 'marcheur').libelle, 'Équipage sonné');
});

test('RV2-1c : le journal d’un critique affiche le libellé, pas l’identifiant', () => {
  const s = rencontre();
  const des = { d100: () => 50, lancer: e => (e === '1d1' ? 1 : 3) }; // K5 : un 1d1 vaut 1
  const apres = critiqueVehicule(s, { vehiculeId: 'cargo-hauler-1' }, des);
  const ligne = dernier(apres).texte;
  assert.match(ligne, /Critique de « /);
  assert.doesNotMatch(ligne, /: (aucun|bossele|equipage|cargaison|arme|armureBrisee|mobilite|detruit|equipageSonne) \(/);
  assert.match(ligne, /: (Éraflé|Bosselé) \(/);
  const att = attaquerVehicule(s, { vehiculeId: 'cargo-hauler-1', degats: 15, face: 'avant' }, des);
  const l2 = att.journal.map(j => j.texte).find(t => /Attaque contre/.test(t)) ?? '';
  assert.doesNotMatch(l2, /: (aucun|bossele|equipage|cargaison|arme|armureBrisee|mobilite|detruit) *(\(|$)/);
});

test('RV2-2 : la légende de la fiche garde la Zone, même après une action du véhicule', () => {
  let s = rencontre();
  assert.match(rendrePanneauVehicules(s).match(/<legend>Porteur de cargaison[^<]*<\/legend>/)[0], /— Zone 1</);
  s = critiqueVehicule(s, { vehiculeId: 'cargo-hauler-1' }, { d100: () => 50, lancer: () => 3 });
  assert.equal(s.vehicules[0].zoneId, 'zone-1');
  assert.match(rendrePanneauVehicules(s).match(/<legend>Porteur de cargaison[^<]*<\/legend>/)[0], /— Zone 1</);
});

test('RV2-3 : action « Abattre un aéronef » sans attaquant choisi : avis, pas « introuvable : undefined »', () => {
  const s = rencontre();
  const plan = sondeAction(s, { action: 'actionVehicule', params: { vehiculeId: 'cargo-hauler-1', action: 'abattre-aeronef' } });
  const texte = plan.erreur ?? '';
  assert.doesNotMatch(texte, /undefined|introuvable/);
  assert.match(texte, /attaquant/i);
  // un identifiant saisi mais inconnu reste signalé comme introuvable
  const r = actionVehicule(s, { vehiculeId: 'cargo-hauler-1', action: 'abattre-aeronef', attaquantId: 'zzz' }, { d100: () => 50, lancer: () => 1 });
  assert.match(dernier(r).texte, /Attaquant introuvable : zzz/);
});

test('RV2-4 : réparation sans technicien choisi : « aucun technicien à bord », pas « introuvable : . »', () => {
  const s = rencontre();
  for (const params of [{ vehiculeId: 'cargo-hauler-1', technicienId: '' }, { vehiculeId: 'cargo-hauler-1' }]) {
    const r = reparerVehicule(s, params, { d100: () => 50, lancer: () => 1 });
    const texte = dernier(r).texte;
    assert.doesNotMatch(texte, /introuvable/);
    assert.match(texte, /aucun technicien/i);
  }
  const r = reparerVehicule(s, { vehiculeId: 'cargo-hauler-1', technicienId: 'zzz' }, { d100: () => 50, lancer: () => 1 });
  assert.match(dernier(r).texte, /Technicien introuvable ou hors de combat : zzz/);
});
