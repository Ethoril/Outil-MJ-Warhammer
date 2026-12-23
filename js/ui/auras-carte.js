/**
 * Fenêtre « Auras » (contrat de liaison §10.2), la même dans les quatre jeux : le MJ déclare une aura sur un participant de la
 * rencontre, la carte la dessine. Le bouton « Auras (N) » se place à côté de l'indicateur de liaison et reste visible dès qu'une
 * rencontre existe, carte connectée ou non.
 *
 * Le jeu fournit : `getParticipants()` (participants de la rencontre), `getRound()` (round courant), `enregistrer(id, auras)`
 * (range la liste sur le participant par l'action ordinaire du jeu ; rend `{ ok: true }` ou `{ ok: false, erreur }`, éventuellement
 * en promesse) et `nomDe(participant)`. Tout texte du MJ passe par `textContent` : rien n'est interprété comme du HTML.
 */
import { aurasDuJeu } from '../data/auras-livres.js';
import {
  creerAura, aurasEnCours, aurasApresAjout, aurasApresFin, texteDureeAura, libelleNatureAura, roundLu, NOM_AURA_MAX
} from '../core/auras-carte.js';

const el = (doc, tag, text, className = '') => {
  const node = doc.createElement(tag);
  if (text !== undefined && text !== null) node.textContent = text;
  if (className) node.className = className;
  return node;
};
const nombreFr = nombre => String(nombre).replace('.', ',');

/** Texte du bouton : « Auras » ou « Auras (2) ». */
export const libelleBoutonAuras = nombre => (nombre > 0 ? `Auras (${nombre})` : 'Auras');

/** Rappel affiché quand le livre de Warhammer donne une Zone d'Effet, qui est un diamètre. */
export const RAPPEL_ZONE_D_EFFET = 'Zone d’Effet = diamètre (Livre de base p. 239) : saisir la moitié';

/** Auras en cours de tous les participants : `[{ participant, aura }]`. */
export function aurasAffichees(participants, round) {
  return (Array.isArray(participants) ? participants : []).flatMap(participant => aurasEnCours(participant, round).map(aura => ({ participant, aura })));
}

/**
 * `apres` : élément après lequel le bouton est inséré (le compte « À poser », sinon l'indicateur). Rend `{ bouton, actualiser,
 * ouvrir, fermer }` ; `actualiser()` est à appeler après chaque rendu du jeu (nombre, liste et porteurs se relisent).
 */
export function creerAurasCarte({ jeu, apres, getParticipants, getRound = () => 1, enregistrer, nomDe = p => p?.nom ?? p?.name ?? '', document: doc = globalThis.document }) {
  const livres = aurasDuJeu(jeu);
  const bouton = el(doc, 'button', 'Auras', 'auras-bouton');
  bouton.type = 'button';
  bouton.id = 'auras-carte-bouton';
  bouton.setAttribute('aria-haspopup', 'dialog');
  bouton.hidden = true;
  apres?.after(bouton);

  const participants = () => (getParticipants() || []).filter(p => p?.id);
  let ouverte = null; // { dialog, liste, porteur, message }

  /** Écrit la liste et rend `{ ok, erreur }` : une exception du jeu ou un refus devient un message pour le MJ. */
  async function ranger(id, auras) {
    try {
      const resultat = await enregistrer(id, auras);
      if (resultat === false || resultat?.ok === false) return { ok: false, erreur: resultat?.erreur || 'L’aura n’a pas pu être enregistrée.' };
      return { ok: true };
    } catch (erreur) {
      return { ok: false, erreur: erreur?.message || 'L’aura n’a pas pu être enregistrée.' };
    }
  }

  function dessinerListe() {
    if (!ouverte) return;
    const round = getRound();
    const lignes = aurasAffichees(participants(), round);
    ouverte.liste.replaceChildren();
    if (!lignes.length) { ouverte.liste.append(el(doc, 'li', 'Aucune aura en cours.', 'auras-vide')); return; }
    for (const { participant, aura } of lignes) {
      const ligne = el(doc, 'li', null, 'auras-ligne');
      const texte = el(doc, 'span', null, 'auras-texte');
      texte.append(el(doc, 'strong', aura.nom), el(doc, 'span',
        ` — ${nomDe(participant)} · rayon ${nombreFr(aura.rayonM)} m · ${libelleNatureAura(aura)} · ${texteDureeAura(aura)}`));
      const finir = el(doc, 'button', 'Finir', 'ghost');
      finir.type = 'button';
      finir.setAttribute('aria-label', `Finir l’aura ${aura.nom} de ${nomDe(participant)}`);
      finir.addEventListener('click', async () => {
        finir.disabled = true;
        const frais = participants().find(p => p.id === participant.id);
        const resultat = frais ? await ranger(frais.id, aurasApresFin(frais, aura.id)) : { ok: false, erreur: 'Ce participant n’est plus dans la rencontre.' };
        if (!resultat.ok && ouverte) { ouverte.message.textContent = ''; ouverte.erreur.textContent = resultat.erreur; ouverte.erreur.hidden = false; }
        actualiser();
        (ouverte?.liste.querySelector('button') ?? ouverte?.porteur)?.focus();
      });
      ligne.append(texte, finir);
      ouverte.liste.append(ligne);
    }
  }

  function dessinerPorteurs() {
    if (!ouverte) return;
    const { porteur } = ouverte;
    const choisi = porteur.value;
    porteur.replaceChildren(...participants().map(p => new Option(nomDe(p), p.id)));
    if (choisi && [...porteur.options].some(option => option.value === choisi)) porteur.value = choisi;
  }

  function actualiser() {
    const liste = participants();
    const nombre = aurasAffichees(liste, getRound()).length;
    bouton.textContent = libelleBoutonAuras(nombre);
    bouton.hidden = liste.length === 0;
    if (ouverte && !liste.length) { fermer(); return; }
    dessinerPorteurs();
    dessinerListe();
  }

  function ouvrir() {
    if (ouverte || !participants().length) return;
    const dialog = el(doc, 'dialog', null, 'dialogue-auras');
    const titre = el(doc, 'h2', 'Auras sur la carte');
    titre.id = 'auras-carte-titre';
    dialog.setAttribute('aria-labelledby', titre.id);
    const intro = el(doc, 'p', 'Une aura est dessinée par la carte autour du pion de son porteur. 1 m = 1 case.', 'auras-aide');
    const liste = el(doc, 'ul', null, 'auras-liste');
    liste.setAttribute('aria-label', 'Auras en cours');

    const form = el(doc, 'form', null, 'auras-formulaire');
    form.noValidate = true;
    const champ = (libelle, controle, classe = '') => {
      const label = el(doc, 'label', null, `auras-champ ${classe}`.trim());
      label.append(el(doc, 'span', libelle), controle);
      return label;
    };
    const porteur = el(doc, 'select'); porteur.name = 'porteur';
    const livre = el(doc, 'select'); livre.name = 'livre';
    livre.append(new Option('Aura libre', ''), ...livres.map(ligne => new Option(ligne.nom, ligne.id)));
    const infos = el(doc, 'p', '', 'auras-aide auras-livre-info'); infos.hidden = true;
    const rappel = el(doc, 'p', '', 'auras-aide auras-rappel'); rappel.hidden = true;
    const nom = el(doc, 'input'); nom.name = 'nom'; nom.type = 'text'; nom.maxLength = NOM_AURA_MAX; nom.autocomplete = 'off';
    const rayon = el(doc, 'input'); rayon.name = 'rayon'; rayon.type = 'text'; rayon.inputMode = 'decimal'; rayon.autocomplete = 'off';
    const nature = el(doc, 'select'); nature.name = 'nature';
    nature.append(new Option('Zone', 'zone'), new Option('Lumière', 'light'), new Option('Ténèbres', 'darkness'));
    const obscures = el(doc, 'select'); obscures.name = 'obscures';
    obscures.append(new Option('À choisir', ''), new Option('Partielles', 'partial'), new Option('Totales', 'total'));
    const suit = el(doc, 'input'); suit.name = 'suit'; suit.type = 'checkbox';
    const rounds = el(doc, 'input'); rounds.name = 'rounds'; rounds.type = 'text'; rounds.inputMode = 'numeric'; rounds.autocomplete = 'off';
    const champObscures = champ('Ténèbres', obscures);
    const champSuit = el(doc, 'label', null, 'auras-champ auras-case');
    champSuit.append(suit, el(doc, 'span', 'Suit le porteur'));
    const erreur = el(doc, 'p', '', 'auras-erreur'); erreur.setAttribute('role', 'alert'); erreur.hidden = true;
    const message = el(doc, 'p', '', 'auras-message'); message.setAttribute('role', 'status');
    const declarer = el(doc, 'button', 'Déclarer l’aura'); declarer.type = 'submit';
    const fermerBouton = el(doc, 'button', 'Fermer', 'ghost'); fermerBouton.type = 'button';
    const actions = el(doc, 'div', null, 'auras-actions');
    actions.append(declarer, fermerBouton);
    form.append(champ('Porteur', porteur), champ('Du livre', livre), infos, rappel, champ('Nom', nom), champ('Rayon (m)', rayon),
      champ('Nature', nature), champObscures, champSuit, champ('Rounds (vide = sans limite)', rounds), erreur, message, actions);

    /** Champs visibles selon la nature : ténèbres seulement pour `darkness`, « suit » caché pour la lumière (toujours portée). */
    const afficherSelonNature = () => {
      champObscures.hidden = nature.value !== 'darkness';
      champSuit.hidden = nature.value === 'light';
    };
    nature.addEventListener('change', afficherSelonNature);

    /** Du livre : préremplit ce que le livre chiffre, laisse vide le reste ; « Aura libre » repart d'une saisie vierge. */
    livre.addEventListener('change', () => {
      const ligne = livres.find(row => row.id === livre.value);
      erreur.hidden = true;
      nom.value = ligne?.nom ?? '';
      rayon.value = ligne?.rayonM != null ? nombreFr(ligne.rayonM) : '';
      nature.value = ligne?.nature ?? 'zone';
      obscures.value = ligne?.obscures ?? '';
      suit.checked = ligne ? ligne.suit === true : false;
      rounds.value = ligne?.rounds != null ? String(ligne.rounds) : '';
      infos.hidden = !ligne;
      infos.textContent = ligne ? [`Source : ${ligne.source}.`, ligne.rayonTexte ? `Rayon du livre : ${ligne.rayonTexte}.` : '', ligne.dureeTexte ? `Durée du livre : ${ligne.dureeTexte}.` : ''].filter(Boolean).join(' ') : '';
      rappel.hidden = !(jeu === 'warhammer' && ligne && /AoE|ZdE/.test(ligne.rayonTexte ?? ''));
      rappel.textContent = rappel.hidden ? '' : `${RAPPEL_ZONE_D_EFFET}.`;
      afficherSelonNature();
    });

    form.addEventListener('submit', async evenement => {
      evenement.preventDefault();
      message.textContent = '';
      erreur.hidden = true;
      const refus = texte => { erreur.textContent = texte; erreur.hidden = false; };
      const porte = participants().find(p => p.id === porteur.value);
      if (!porte) { refus('Choisissez le porteur de l’aura.'); porteur.focus(); return; }
      const ligne = livres.find(row => row.id === livre.value);
      const creation = creerAura({ nom: nom.value, rayon: rayon.value, nature: nature.value, obscures: obscures.value, suit: suit.checked,
        rounds: rounds.value, source: ligne?.source ?? null }, { round: roundLu(getRound()) });
      if (!creation.ok) {
        refus(creation.erreur);
        ({ nom, rayon, obscures, rounds, nature })[creation.champ]?.focus();
        return;
      }
      declarer.disabled = true;
      const resultat = await ranger(porte.id, aurasApresAjout(porte, creation.aura));
      declarer.disabled = false;
      if (!resultat.ok) { refus(resultat.erreur); return; }
      erreur.hidden = true;
      message.textContent = `Aura « ${creation.aura.nom} » déclarée sur ${nomDe(porte)}.`;
      livre.value = '';
      livre.dispatchEvent(new Event('change'));
      actualiser();
      nom.focus();
    });
    fermerBouton.addEventListener('click', () => dialog.close());

    dialog.append(titre, intro, liste, form);
    doc.body.append(dialog);
    ouverte = { dialog, liste, porteur, erreur, message };
    dialog.addEventListener('close', () => {
      ouverte = null;
      dialog.remove();
      if (bouton.isConnected) bouton.focus();
    }, { once: true });
    afficherSelonNature();
    actualiser();
    dialog.showModal();
    porteur.focus();
  }

  function fermer() { ouverte?.dialog.close(); }

  bouton.addEventListener('click', ouvrir);
  actualiser();
  return { bouton, actualiser, ouvrir, fermer };
}
