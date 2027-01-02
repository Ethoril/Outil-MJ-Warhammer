/**
 * Écran Campagne d'Imperium : dix cartes, un seul bloc montré, le journal à droite (docs/specs/refonte-imperium/spec.md, § 3 bis).
 * Fonctions pures, sans DOM. Les rendus de blocs sont ceux de `ui-campagne.js`, placés tels quels : chacun une fois, dans le bloc de sa carte
 * (`RENDUS_PAR_BLOC`, relu par `tests/unit/imperium/ecran-campagne.test.mjs`). Aucune règle n'est recalculée ici : le détail d'une carte est lu
 * dans l'état, là où le bloc le lit. Un champ absent se lit comme vide, sans rien réécrire.
 * Trois `section` aux `data-zone` et classes du socle (`js/ui/socle-ecran.js`, qui n'est pas modifié) : `grilleHtml` porte les libellés d'un
 * écran de combat, Campagne compose les siens.
 */
import { esc } from '../js/ui/socle-jeu.js';
import { barreActionsHtml } from '../js/ui/socle-ecran.js';
import { creerCampagne, FACTIONS_IMPERIUM } from './campagne.js';
import * as U from './ui-campagne.js';

/** Blocs du centre, dans l'ordre de la barre d'actions ; le premier est montré tant que le MJ n'en a pas choisi un autre. */
export const BLOCS_CAMPAGNE = Object.freeze(['patron', 'influence', 'contacts', 'subtilite', 'mercenaires', 'requisition', 'tables', 'evenements', 'activites', 'archives']);

/** Rendus de `ui-campagne.js` logés dans chaque bloc (les douze, une fois chacun). */
export const RENDUS_PAR_BLOC = Object.freeze({
  patron: ['rendrePatron'],
  influence: ['rendreInfluence'],
  contacts: ['rendreContacts'],
  subtilite: ['rendreSubtilite'],
  mercenaires: ['rendreHirelings'],
  requisition: ['rendreRequisitions', 'rendreDebriefing'],
  tables: ['rendreTablesMJ'],
  evenements: ['rendreEvenements'],
  activites: ['rendreActivites'],
  archives: ['rendreRechercheArchives', 'rendreTarifsServices']
});

/** Arguments de chaque rendu : ils ne sont pas tous les mêmes dans `ui-campagne.js`. */
const APPEL = {
  rendrePatron: (etat, campagne) => U.rendrePatron(campagne),
  rendreInfluence: (etat, campagne) => U.rendreInfluence(etat, campagne),
  rendreContacts: (etat, campagne) => U.rendreContacts(etat, campagne),
  rendreSubtilite: (etat, campagne, ui) => U.rendreSubtilite(etat, campagne, ui),
  rendreHirelings: (etat, campagne) => U.rendreHirelings(etat, campagne),
  rendreRequisitions: (etat, campagne, ui) => U.rendreRequisitions(etat, campagne, ui),
  rendreDebriefing: (etat, campagne, ui) => U.rendreDebriefing(etat, ui),
  rendreTablesMJ: (etat, campagne, ui) => U.rendreTablesMJ(ui),
  rendreEvenements: (etat, campagne, ui) => U.rendreEvenements(campagne, ui),
  rendreActivites: (etat, campagne, ui) => U.rendreActivites(etat, campagne, ui),
  rendreRechercheArchives: (etat, campagne, ui) => U.rendreRechercheArchives(etat, ui),
  rendreTarifsServices: () => U.rendreTarifsServices()
};

const campagneDe = etat => etat?.campagne ?? creerCampagne();
const nombre = (n, un, plusieurs = `${un}s`) => `${n} ${n > 1 ? plusieurs : un}`;

/** Un tirage d'Avantage ou de Handicap attend « Donner au Patron » (`ui.tiragePatron`, gardé par `app.js`). */
const tirageEnAttente = ui => Boolean(ui?.tiragePatron?.boon || ui?.tiragePatron?.liability);

/** Bloc choisi : celui de `ui.blocCampagne` s'il existe, Patron sinon (un nom inconnu se lit comme le défaut). */
export const blocDeCampagne = ui => (BLOCS_CAMPAGNE.includes(ui?.blocCampagne) ? ui.blocCampagne : BLOCS_CAMPAGNE[0]);

/**
 * Cartes de la barre du bas : `{ bloc, titre, detail, marque? }`. Le détail est lu dans l'état : nom du Patron ou « aucun », nombres,
 * Subtilité inactive ou sa note. `marque` : un tirage attend « Donner au Patron », la carte « Tables du MJ » le dit tant qu'il est là.
 */
export function cartesCampagne(etat, ui = {}) {
  const c = campagneDe(etat);
  const s = c.subtilite;
  const evenements = c.evenements?.length ?? 0;
  const detail = {
    patron: c.patron?.nom || 'aucun',
    influence: `${FACTIONS_IMPERIUM.length} factions`,
    contacts: nombre(c.contacts?.length ?? 0, 'contact'),
    subtilite: s?.actif === true ? `note ${s.note ?? 10}` : 'inactive',
    mercenaires: nombre(c.hirelings?.length ?? 0, 'mercenaire'),
    requisition: 'deux tests',
    tables: 'MRG, IGG, Ordo',
    evenements: `${nombre(evenements, 'événement')} tiré${evenements > 1 ? 's' : ''}`,
    activites: 'entre missions',
    archives: 'délai, tarifs'
  };
  const titre = { patron: 'Patron', influence: 'Influence', contacts: 'Contacts', subtilite: 'Subtilité', mercenaires: 'Mercenaires', requisition: 'Réquisition et débriefing',
    tables: 'Tables du MJ', evenements: 'Événements', activites: 'Activités', archives: 'Archives et tarifs' };
  return BLOCS_CAMPAGNE.map(bloc => ({ bloc, titre: titre[bloc], detail: detail[bloc], ...(bloc === 'tables' && tirageEnAttente(ui) ? { marque: true } : {}) }));
}

/** Barre d'actions (socle) ; la carte marquée porte la marque et `data-propose`, comme celle d'un domaine proposé dans Jouer. */
export const barreCampagneHtml = cartes => cartes.map(carte => {
  const html = barreActionsHtml([carte]);
  if (!carte.marque) return html;
  return html.replace('<button ', '<button data-propose title="Un tirage attend « Donner au Patron »" ').replace(/<\/button>$/, '<span class="marque-propose" aria-hidden="true">!</span></button>');
}).join('');

/** Les dix blocs du centre, chacun dans son `div[data-bloc]` : aucun n'est caché ici, `montrerBloc` (socle) montre celui du MJ après le rendu. */
export function blocsCampagneHtml(etat, ui = {}) {
  const campagne = campagneDe(etat);
  return BLOCS_CAMPAGNE.map(bloc => `<div data-bloc="${bloc}">${RENDUS_PAR_BLOC[bloc].map(nom => APPEL[nom](etat, campagne, ui)).join('')}</div>`).join('');
}

/** Journal de campagne : libellé du type d'entrée et texte français de chaque ligne (`ui-campagne.js`), ou l'avis s'il est vide. */
export function journalCampagneHtml(campagne, profils = []) {
  const entrees = campagne?.journal ?? [];
  return `<h2 id="t-journal-campagne">Journal de campagne</h2>
        ${entrees.length
          ? '<ol id="journal-campagne">' + entrees.map(l => '<li class="j-' + esc(l.type || 'note') + '"><strong>' + esc(U.LIBELLE_JOURNAL_CAMPAGNE[l.type] ?? l.type ?? 'note') + '</strong> — ' + esc(U.texteEntreeJournalCampagne(l, { campagne, profils })) + '</li>').join('') + '</ol>'
          : '<p class="avis">Aucune entrée pour l’instant.</p>'}`;
}

/**
 * Les trois zones : le centre (un bloc, dans `#carte-campagne` autour de `fieldset.panneau-campagne`), la droite (journal) et le bas
 * (dix cartes). Mêmes `data-zone` et classes que la grille du socle.
 */
export function ecranCampagneHtml(etat, ui = {}) {
  const campagne = campagneDe(etat);
  return `<section class="zone-centre" data-zone="centre" aria-label="Campagne">
      <section class="cadre action" id="carte-campagne"><fieldset class="panneau-campagne"><legend>Campagne (Core p. 17-44, 192-195, 228-234 ; PL p. 132-145)</legend>${blocsCampagneHtml(etat, ui)}</fieldset></section>
    </section>
    <section class="zone-droite" data-zone="droite" aria-label="Journal de campagne"><section class="cadre" aria-labelledby="t-journal-campagne">${journalCampagneHtml(campagne, etat?.reserve?.profils ?? [])}</section></section>
    <section class="zone-bas" data-zone="bas" aria-label="Blocs de la campagne">${barreCampagneHtml(cartesCampagne(etat, ui))}</section>`;
}
