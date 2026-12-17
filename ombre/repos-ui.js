import { preparerRepos } from './repos-pj.js';

const LIBELLE = 'Récupérer les sorts après repos';

function pjs(etat) {
  return ((etat.reserve && etat.reserve.profils) || []).filter(p => p.kind === 'PJ');
}

function fmtAvant(avant) {
  return avant === null || avant === undefined ? 'non renseigné' : String(avant);
}

function nomsEnDouble(profils) {
  const comptes = new Map();
  for (const p of profils) comptes.set(p.nom, (comptes.get(p.nom) || 0) + 1);
  return new Set(Array.from(comptes.entries()).filter(([, n]) => n > 1).map(([nom]) => nom));
}

function libellePj(p, homonymes) {
  return homonymes.has(p.nom) ? p.nom + ' (' + p.id + ')' : p.nom;
}

export function rendreRepos(etat, catalogue, esc, edition) {
  const profils = pjs(etat);

  if (etat.rencontre || edition) {
    const motif = etat.rencontre
      ? 'Repos indisponible pendant une rencontre en cours.'
      : 'Repos indisponible en mode édition.';
    return '<button type="button" data-action="repos-pj" disabled>' + esc(LIBELLE) + '</button> ' +
      '<span>' + esc(motif) + '</span>';
  }

  const bilan = profils.length ? preparerRepos(etat, profils.map(p => p.id), catalogue) : null;
  const parId = new Map(((bilan && bilan.bilans) || []).map(b => [b.id, b]));
  const homonymes = nomsEnDouble(profils);

  const blocs = profils.map(p => {
    const b = parId.get(p.id) || { lignes: [], avis: [] };
    const modifie = b.lignes.some(l => l.avant !== l.apres);
    const lignes = b.lignes.map(l =>
      '<div>' + esc(l.nom) + ' : ' + esc(fmtAvant(l.avant)) + ' → ' + esc(String(l.apres)) + '</div>'
    ).join('');
    const avis = b.avis.map(a => '<div>' + esc(a) + '</div>').join('');
    return '<label><input type="checkbox" data-repos-pj value="' + esc(p.id) + '"' +
      (modifie ? '' : ' disabled') + '> ' + esc(libellePj(p, homonymes)) + '</label>' + lignes + avis;
  }).join('');

  const disabled = !profils.length || !(bilan && bilan.modifie) ? ' disabled' : '';
  return '<details id="repos-pj"><summary>' + esc(LIBELLE) + '</summary>' +
    (profils.length
      ? blocs + '<p>Seuls les soldes de sorts reviennent après le repos.</p>'
      : '<p>Aucun personnage joueur dans la réserve : aucun repos possible.</p>') +
    '<button type="button" data-action="repos-pj"' + disabled + '>' + esc(LIBELLE) + '</button></details>';
}

export function confirmerRepos(seance, catalogue, agir, message, edition) {
  if (edition) return;
  if (seance.etat.rencontre) {
    message('Repos indisponible pendant une rencontre en cours.', 'erreur');
    return;
  }

  const etatAvant = seance.etat;
  const ids = Array.from(document.querySelectorAll('input[data-repos-pj]:checked')).map(el => el.value);
  const apercu = preparerRepos(etatAvant, ids, catalogue);
  for (const e of apercu.erreurs) message(e, 'erreur');
  if (!ids.length || !apercu.modifie) return;

  const homonymes = nomsEnDouble(pjs(etatAvant));
  const texte = apercu.bilans.map(b => {
    const ls = b.lignes.filter(l => l.avant !== l.apres)
      .map(l => l.nom + ' : ' + fmtAvant(l.avant) + ' → ' + l.apres).join(', ');
    const p = pjs(etatAvant).find(x => x.id === b.id);
    const nom = p ? libellePj(p, homonymes) : b.nom;
    return nom + ' (' + ls + ')';
  }).join('\n');
  if (!window.confirm('Récupérer les sorts après repos pour :\n' + texte + '\nConfirmer ?')) return;

  const res = agir('repos-pj', etat => {
    if (etat.rencontre) throw new Error('Repos indisponible pendant une rencontre en cours.');
    if (etat !== etatAvant) throw new Error('La séance a changé entre-temps, repos annulé.');
    return { ...etat, reserve: apercu.reserve };
  });
  if (res && res.change) message('Sorts récupérés après le repos.');
}
