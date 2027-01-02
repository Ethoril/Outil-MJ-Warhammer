/**
 * Panneau de l’onglet Campagne d’Imperium Maledictum : rendu du panneau (trois zones de l'écran Campagne, `ecran-campagne.js`) en gardant les
 * champs saisis, le bloc choisi et le défilement des cases, et enregistrement du Patron. Texte déplacé tel quel depuis `imperium/app.js` (lot
 * im-lot7) ; le contexte de la page est passé en paramètre. Restent dans `app.js` : `CHAMPS_ZONES_CAMPAGNE`, `BOUTON_ZONE`,
 * `jouerCampagneSaisi` et les `case` de Campagne.
 */
import { montrerBloc } from '../js/ui/socle-ecran.js';
import * as C from './campagne.js';
import { ecranCampagneHtml, blocDeCampagne } from './ecran-campagne.js';

/**
 * `ui` : état d’affichage de la page ; `lireEtat()` : état de la séance (la séance est réassignée dans `app.js`) ;
 * `champsAVider` : ensemble des champs à ne pas restituer (constante de `app.js`, jamais réassignée).
 * Le bloc choisi est gardé dans `ui.blocCampagne` (affichage seul, jamais dans la sauvegarde).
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

  /** Montre un bloc du centre et le retient (affichage seul) ; un autre bloc se lit depuis son début. */
  function afficherBlocCampagne(nom) {
    const panneau = $('#panneau-campagne');
    const bloc = blocDeCampagne({ blocCampagne: nom });
    if (bloc !== blocDeCampagne(ui)) { panneau.querySelector('#carte-campagne').scrollTop = 0; places.delete('carte-campagne'); }
    ui.blocCampagne = bloc;
    montrerBloc(panneau, bloc);
  }

  /** Cases qui défilent : le bloc (`#carte-campagne`) et le journal ; leur position survit au re-rendu. */
  const CASES_DEFILANTES = ['carte-campagne', 'journal-campagne'];
  /** Place de chaque case, notée quand le MJ la fait défiler : une case cachée (autre onglet) la perd. */
  const places = new Map();
  document.addEventListener('scroll', ev => {
    const el = ev.target;
    if (CASES_DEFILANTES.includes(el.id) && el.clientHeight) places.set(el.id, [el.scrollTop, el.scrollLeft]);
  }, true);

  /** Autre sauvegarde (import, restauration, réception) ou tout effacé : rien de l'ancienne campagne ne reste à l'écran. */
  function oublierSaisiesCampagne() {
    $('#panneau-campagne').replaceChildren();
    places.clear();
    fichePatron = new Map();
    subtiliteRendue = undefined;
    Object.assign(ui, { blocCampagne: null, tiragePatron: null, modifTransit: undefined, participantActivite: undefined });
  }

  function rendreCampagne() {
    const panneau = $('#panneau-campagne');
    const presets = presetsDe(panneau);
    const gardees = garderChamps(panneau);
    for (const id of champsAVider) gardees.delete(id);
    const campagne = lireEtat().campagne ?? C.creerCampagne();
    const actif = document.activeElement;
    const focusId = panneau.contains(actif) && actif.id;
    panneau.classList.add('ecran-jeu', 'ecran-campagne');
    panneau.innerHTML = ecranCampagneHtml(lireEtat(), ui);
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
    // Le bloc choisi est remis après chaque rendu : les dix blocs sont rendus montrés, un seul reste.
    montrerBloc(panneau, blocDeCampagne(ui));
    for (const [id, [haut, gauche]] of places) {
      const el = $('#' + id);
      if (el) { el.scrollTop = haut; el.scrollLeft = gauche; }
    }
    // Le focus revient à la commande qui l'avait, si elle est visible ; jamais sur un élément d'un bloc caché.
    if (focusId && !panneau.hidden) {
      const el = panneau.querySelector('#' + CSS.escape(focusId));
      if (el && !el.closest('[hidden]')) el.focus({ preventScroll: true });
    }
  }

  return { rendreCampagne, enregistrerPatron, afficherBlocCampagne, oublierSaisiesCampagne };
}
