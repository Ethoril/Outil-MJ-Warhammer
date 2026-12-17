// bibliotheque-creatures.js — détail et sélection d'une créature de la bibliothèque.
import { exemplaires, preparerCreature } from './bibliotheque.js';
import { esc, libelleSource } from './presentation.js';

// HTML du détail ouvert d'un seul modèle.
export function detailCreature(etat, modele, ui) {
  const m = modele;
  if (m.erreurs && m.erreurs.length) {
    return '<p class="erreur">' + esc(m.erreurs.join(' ')) + '</p>';
  }
  if (etat.rencontre || ui.edition) {
    const motif = etat.rencontre
      ? 'Une rencontre est en cours : aucune sélection possible.'
      : 'Une édition est en cours : aucune sélection possible.';
    return '<p class="erreur">' + esc(motif) + '</p>';
  }
  const candidats = exemplaires(m.fiche, etat.reserve);
  let options = '<option value="">— Choisir un exemplaire —</option>';
  let pre = '';
  if (candidats.length === 1 && candidats[0].lie && !candidats[0].modifie) pre = 'local:' + candidats[0].profil.id;
  for (const c of candidats) {
    const p = c.profil;
    let lib = esc(p.nom) + ' (' + esc(p.id) + ') — ' + (p.source ? libelleSource(p.source) : 'origine non renseignée');
    if (c.lie && c.modifie) lib += ' — modifié';
    if (!c.lie) lib += ' — non lié (homonyme ou origine distincte)';
    const deja = (ui.compo && ui.compo[p.id]) ? ui.compo[p.id].n : 0;
    if (deja > 0) lib += ' — quantité déjà sélectionnée : ' + deja;
    const val = 'local:' + p.id;
    options += '<option value="' + esc(val) + '"' + (val === pre ? ' selected' : '') + '>' + lib + '</option>';
  }
  options += '<option value="copie">Créer une copie distincte du modèle dans la réserve</option>';
  return '' +
    '<div class="detail-creature" data-modele="' + esc(m.id) + '">' +
      '<label for="exemplaire-' + esc(m.id) + '">Exemplaire</label>' +
      '<select id="exemplaire-' + esc(m.id) + '" data-exemplaire>' + options + '</select>' +
      '<label for="quantite-' + esc(m.id) + '">Quantité</label>' +
      '<input type="number" id="quantite-' + esc(m.id) + '" data-quantite min="1" max="99" step="1" value="1">' +
      '<button type="button" data-action="preparer-creature" data-id="' + esc(m.id) + '">Ajouter à la sélection</button>' +
      '<p class="explication">Sélection temporaire à confirmer dans Préparer avec Composer. ' +
      'Une copie est enregistrée dans la réserve et annulable.</p>' +
    '</div>';
}

// Appelée au clic sur le bouton du détail.
export function selectionnerCreature(zone, modele, seance, ui, agir, rendre, message) {
  const etat = seance.etat;
  if (ui.edition) return message('Une édition est en cours : aucune sélection possible.', 'erreur');
  if (etat.rencontre) return message('Une rencontre est en cours : aucune sélection possible.', 'erreur');
  const select = zone.querySelector('[data-exemplaire]');
  const input = zone.querySelector('[data-quantite]');
  const brut = select ? select.value : '';
  if (!brut) return message('Veuillez choisir un exemplaire.', 'erreur');
  if (brut !== 'copie' && !brut.startsWith('local:')) return message('Exemplaire refusé : valeur inattendue.', 'erreur');
  const q = input ? Number(input.value) : NaN;
  if (!Number.isInteger(q) || q < 1 || q > 99) return message('Quantité invalide : entier entre 1 et 99.', 'erreur');
  const choix = brut === 'copie' ? { copie: true } : { local: brut.slice('local:'.length) };
  let r;
  try {
    r = preparerCreature(etat, ui.compo, modele.fiche, choix, q);
  } catch (e) {
    return message(e.message, 'erreur');
  }
  if (choix.copie) {
    const res = agir('copie-modele', courant => {
      if (courant !== etat || courant.rencontre) throw new Error('La copie du modèle est refusée : la séance a changé ou une rencontre est en cours.');
      return { ...courant, reserve: r.reserve };
    });
    if (!res.change) return;
  }
  ui.compo = r.compo;
  rendre();
  message('Sélection mise à jour : ' + r.profilId + ', quantité totale ' + r.compo[r.profilId].n + '.', 'succes');
}
