/**
 * Panneau de l’onglet Campagne d’Imperium Maledictum : rendu du panneau (fiche de campagne et journal) en gardant les champs
 * saisis, et enregistrement du Patron. Texte déplacé tel quel depuis `imperium/app.js` (lot im-lot7) ; le contexte de la page
 * est passé en paramètre. Restent dans `app.js` : `CHAMPS_ZONES_CAMPAGNE`, `BOUTON_ZONE`, `jouerCampagneSaisi` et les `case`
 * de Campagne.
 */
import { esc } from '../js/ui/socle-jeu.js';
import * as C from './campagne.js';
import { rendrePanneauCampagne, LIBELLE_JOURNAL_CAMPAGNE, texteEntreeJournalCampagne } from './ui-campagne.js';

/**
 * `ui` : état d’affichage de la page ; `lireEtat()` : état de la séance (la séance est réassignée dans `app.js`) ;
 * `champsAVider` : ensemble des champs à ne pas restituer (constante de `app.js`, jamais réassignée).
 */
export function creerPanneauCampagne({ ui, lireEtat, agir, $, garderChamps, rendreChamps, presetsDe, majDesZones, ajouterBoutonsLancer, champsAVider }) {
  // --- Rendu : onglet Campagne ------------------------------------------------------------------------------------------

  // Le libellé du type d'entrée et le texte français de chaque ligne viennent de ui-campagne.js
  // (texteEntreeJournalCampagne : ids résolus en noms français, booléens en oui/non, résultat détaillé).

  // Conserver les brouillons, sans réinjecter l’ancienne fiche après un choix, une crise ou une annulation.
  let fichePatron = new Map();
  let subtiliteRendue;

  function enregistrerPatron(remplacement = false) {
    return agir('patron', etat => {
      const campagne = etat.campagne ?? C.creerCampagne();
      const edition = campagne.patron && !remplacement;
      const donnees = {};
      for (const [id, valeur] of garderChamps($('#panneau-campagne .patron-form'))) {
        if (edition && valeur === fichePatron.get(id)) continue;
        const cle = id.slice('camp-patron-'.length);
        donnees[cle] = ['boons', 'liabilities'].includes(cle) ? valeur.split(',').filter(Boolean) : valeur;
      }
      const suivante = edition ? C.modifierPatron(campagne, donnees) : C.definirPatron(campagne, donnees);
      return suivante === campagne ? etat : { ...etat, campagne: suivante };
    });
  }

  function rendreCampagne() {
    const panneau = $('#panneau-campagne');
    const presets = presetsDe(panneau);
    const gardees = garderChamps(panneau);
    for (const id of champsAVider) gardees.delete(id);
    const campagne = lireEtat().campagne ?? C.creerCampagne();
    const entrees = campagne.journal ?? [];
    panneau.innerHTML = `<section class="carte" id="carte-campagne">${rendrePanneauCampagne(lireEtat(), ui)}</section>
      <section class="carte" aria-labelledby="t-journal-campagne">
        <h2 id="t-journal-campagne">Journal de campagne</h2>
        ${entrees.length
          ? '<ol id="journal-campagne">' + entrees.map(l => '<li class="j-' + esc(l.type || 'note') + '"><strong>' + esc(LIBELLE_JOURNAL_CAMPAGNE[l.type] ?? l.type ?? 'note') + '</strong> — ' + esc(texteEntreeJournalCampagne(l, { campagne, profils: lireEtat()?.reserve?.profils ?? [] })) + '</li>').join('') + '</ol>'
          : '<p class="avis">Aucune entrée pour l’instant.</p>'}
      </section>`;
    const nouvelleFiche = garderChamps(panneau.querySelector('.patron-form'));
    const changement = ['camp-patron-nom', 'camp-patron-faction'].some(id => fichePatron.get(id) !== nouvelleFiche.get(id));
    for (const [id, valeur] of nouvelleFiche) {
      if (changement || fichePatron.get(id) !== valeur) gardees.delete(id);
    }
    fichePatron = nouvelleFiche;
    const subtilite = campagne.subtilite;
    if (subtilite?.actif !== subtiliteRendue?.actif || subtilite?.note !== subtiliteRendue?.note) gardees.delete('camp-sub-note');
    subtiliteRendue = subtilite;
    rendreChamps(panneau, gardees);
    majDesZones(presets);
    ajouterBoutonsLancer(panneau);
  }

  return { rendreCampagne, enregistrerPatron };
}
