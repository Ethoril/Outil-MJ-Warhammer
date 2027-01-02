// Les raccourcis de Jouer ne font que déplacer le focus dans les quatre panneaux.
// Les droits, les coûts et les dés restent du ressort de la rencontre et de ses sondes.
import { acteurCourant, enJeu } from './rencontre.js';
import { estPsykerOuCreatureWarp } from './regles.js';
import { monturesCandidates } from './ui-vehicules-montures.js';

const noms = {
  psychique: 'Psychique', corruption: 'Corruption et possession',
  montures: 'Montures et familiers', vehicules: 'Véhicules'
};

/** Une cible explicitement choisie prime sur l’acteur pour le suivi de la Corruption. */
export function proposerDomaines(r, cibleId, exposition = false) {
  if (r.enAttente) return [];
  const acteur = acteurCourant(r);
  const cible = cibleId ? r.participants.find(p => p.id === cibleId && enJeu(p)) : acteur;
  const choix = [];
  if (acteur && estPsykerOuCreatureWarp(acteur)) {
    choix.push({ domaine: 'psychique', libelle: 'Psychique', champ: '#psy-pouvoir' });
  }
  if (cible && (exposition || cible.corruption > 0 || cible.possession?.actif)) {
    const possession = cible.possession?.actif && r.options?.possessionDemoniaque === true;
    choix.push({ domaine: 'corruption', libelle: (possession ? 'Possession' : 'Corruption') + ' · ' + cible.nom, cibleId: cible.id });
  }
  if (acteur?.montureId || (acteur && monturesCandidates(r, acteur).length)) {
    choix.push({ domaine: 'montures', libelle: acteur.montureId ? 'En selle' : 'Montures', champ: '#monture-candidate' });
  }
  const vehicule = acteur?.posteVehicule === 'conducteur' && r.vehicules?.find(v => v.id === acteur.vehiculeId);
  if (vehicule) choix.push({ domaine: 'vehicules', libelle: 'Conduite · ' + vehicule.nom, vehiculeId: vehicule.id });
  return choix;
}

export function navigationDomaines() {
  return `<nav class="acces-domaines" aria-label="Accès rapide aux domaines">
    <div class="suggestions"></div>
    <details><summary>Tous les domaines</summary><div>
      ${Object.entries(noms).map(([id, nom]) => `<button type="button" data-ouvrir="${id}">${nom}</button>`).join('')}
    </div></details>
  </nav>`;
}

export const ciblesDomaines = ['melee-cible', 'tir-cible', 'corr-cible-expo', 'seuil-cible', 'poss-id', 'poss-resister-id'];

/** Marque la carte (barre d'actions) de chaque domaine proposé, retire la marque des autres : affichage seul, aucun nouveau rendu. */
function marquerCartes(panneau, choix) {
  for (const id of Object.keys(noms)) {
    const carte = panneau.querySelector(`[data-zone="bas"] [data-choisir-bloc="${id}"]`);
    if (!carte) continue;
    const propose = choix.find(c => c.domaine === id);
    if (propose) {
      carte.setAttribute('data-propose', '');
      carte.setAttribute('title', `Proposé : ${propose.libelle}`);
    } else {
      carte.removeAttribute('data-propose');
      carte.removeAttribute('title');
    }
    let marque = carte.querySelector('.marque-propose');
    if (propose && !marque) {
      marque = document.createElement('span');
      marque.className = 'marque-propose';
      marque.setAttribute('aria-hidden', 'true');
      marque.textContent = '!';
      carte.append(marque);
    } else if (!propose) marque?.remove();
  }
}

export function actualiserDomaines(panneau, r) {
  const source = panneau.dataset.sourceCible;
  const cible = source && panneau.querySelector('#' + source);
  const choix = proposerDomaines(r, cible?.value, cible?.id === 'corr-cible-expo');
  marquerCartes(panneau, choix);
  const liens = panneau.querySelector('.suggestions');
  if (!liens) return;
  liens.replaceChildren(...choix.map(c => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = c.libelle;
    b.dataset.ouvrir = c.domaine;
    if (c.champ) b.dataset.champ = c.champ;
    if (c.cibleId) b.dataset.cibleId = c.cibleId;
    if (c.vehiculeId) b.dataset.vehiculeId = c.vehiculeId;
    return b;
  }));
}

/** Aucun nouveau rendu, même si plusieurs panneaux restent ouverts avec des saisies en cours. */
export function ouvrirDomaine(bouton) {
  const { ouvrir, champ, cibleId, vehiculeId } = bouton.dataset;
  const panneau = bouton.closest('#panneau-jouer');
  const details = panneau.querySelector(`details[data-domaine="${ouvrir}"]`);
  details.open = true;
  let destination;
  if (vehiculeId) destination = details.querySelector(`[data-vehicule-id="${CSS.escape(vehiculeId)}"] .veh-deplacer-zone`);
  else if (cibleId) destination = details.querySelector(`.jauge-corruption[data-participant="${CSS.escape(cibleId)}"]`);
  else if (champ) destination = details.querySelector(champ);
  const precedent = details.dernierChamp;
  if (precedent?.isConnected && !cibleId && (!vehiculeId || precedent.closest('fieldset.vehicule')?.dataset.vehiculeId === vehiculeId)) {
    destination = precedent;
  }
  destination ??= details.querySelector('summary');
  if (destination.matches('.jauge-corruption')) destination.tabIndex = -1;
  destination.focus();
}
