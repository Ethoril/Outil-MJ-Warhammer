import { preparerMagiePJ } from './magie-pj.js';
import { esc } from './presentation.js';

export function propositionSort(p, sort, catalogue, ascendanceDe) {
  const erreurs = [];
  if (!p || p.kind !== 'PJ') {
    erreurs.push("Le profil sélectionné n'est pas un PJ.");
    return { erreurs, changements: null, bilan: erreurs };
  }
  const magie = p.magie;
  if (!magie) {
    erreurs.push("Le PJ n'a pas de bloc magie.");
  } else {
    if (magie.puissance == null) erreurs.push('La puissance de magie est absente (0 est valide).');
    if (!Array.isArray(magie.sorts)) {
      erreurs.push('La liste des sorts du PJ est mal formée.');
    } else {
      const sorts = magie.sorts;
      if (sorts.some(s => s && s.id === sort.id)) erreurs.push(`Le sort « ${sort.nom} » est déjà inscrit.`);
      if (sorts.some(s => !s || s.id == null || s.rang == null)) erreurs.push('Liste ou rang enregistré incomplet (id ou rang manquant).');
      const identifiant = sorts.map(s => s && s.id);
      if (identifiant.some(id => id == null || !catalogue.some(c => c.id === id)) || new Set(identifiant).size !== identifiant.length) {
        erreurs.push('Les sorts enregistrés ne correspondent pas aux identifiants exacts actuels.');
      }
      if (sorts.some(s => s && s.id != null && s.rang != null) && sorts.some(s => {
        const c = s && catalogue.find(c => c.id === s.id);
        return s && s.id != null && s.rang != null && c && s.rang !== c.rang;
      })) {
        erreurs.push('Un rang enregistré ne correspond pas au rang exact du catalogue.');
      }
    }
  }
  const suivi = p.suivi;
  if (suivi != null) {
    const objetSimple = v => v != null && typeof v === 'object' && !Array.isArray(v);
    const malForme = typeof suivi !== 'object' || Array.isArray(suivi)
      || (suivi.reserveSorts != null && !objetSimple(suivi.reserveSorts))
      || (suivi.sortsRetires != null && !objetSimple(suivi.sortsRetires));
    if (malForme) {
      erreurs.push('Le suivi du PJ est mal formé.');
    } else if (suivi.reserveSorts != null && magie && Array.isArray(magie.sorts)) {
      const manquants = magie.sorts.filter(s => s && s.id != null && !Object.hasOwn(suivi.reserveSorts, s.id));
      if (manquants.length) erreurs.push('Soldes partiels pour des anciens sorts : clé manquante, utilisez Préparer avant d\'inscrire.');
    }
  }
  if (erreurs.length) return { erreurs, changements: null, bilan: erreurs };
  return preparerMagiePJ(p, {
    puissance: p.magie.puissance,
    ids: [...p.magie.sorts.map(s => s.id), sort.id],
    voies: p.voies,
    niveau: p.niveau,
    ascendance: ascendanceDe(p.ascendance),
    ascendanceSort: p.ascendanceSort,
    ascendanceSortId: p.ascendanceSortId
  }, catalogue, false);
}

export function detailSort(etat, sort, catalogue, ascendanceDe, edition) {
  const champs = [
    ['conditions', 'Conditions'],
    ['cible', 'Cible'],
    ['zone', 'Zone'],
    ['duree', 'Durée'],
    ['effet', 'Effet'],
    ['sacrifice', 'Sacrifice']
  ];
  let html = '<div class="detail-sort">';
  for (const [c, libelle] of champs) {
    if (sort[c] != null && sort[c] !== '') html += `<p><strong>${esc(libelle)}</strong> : ${esc(String(sort[c]))}</p>`;
  }
  const profils = ((etat && etat.reserve && etat.reserve.profils) || []).filter(p => p && p.kind === 'PJ');
  if ((etat && etat.rencontre) || edition) {
    html += `<p class="motif">${esc("Inscription indisponible pendant une rencontre ou en édition.")}</p>`;
  } else {
    const admissibles = [];
    let motifs = '';
    for (const p of profils) {
      const r = propositionSort(p, sort, catalogue, ascendanceDe);
      if (r.erreurs && r.erreurs.length) motifs += `<li>${esc(p.nom)} (${esc(String(p.id))}) : ${esc(r.erreurs.join(' '))}</li>`;
      else admissibles.push(p);
    }
    if (admissibles.length) {
      const selectId = `select-pj-sort-${sort.id}`;
      html += `<label for="${esc(selectId)}">${esc('PJ')}</label>`;
      html += `<select id="${esc(selectId)}" data-pj-sort><option value="">${esc('Choisir un PJ')}</option>`;
      for (const p of admissibles) html += `<option value="${esc(p.id)}">${esc(p.nom)} (${esc(String(p.id))})</option>`;
      html += '</select>';
      html += `<button type="button" data-action="inscrire-sort" data-id="${esc(sort.id)}">${esc('Inscrire sur la fiche')}</button>`;
    }
    if (motifs || !profils.length) {
      html += '<ul class="motifs">' + (motifs || `<li>${esc('Aucun PJ disponible.')}</li>`) + '</ul>';
    }
  }
  return html + '</div>';
}

export function inscrireSort(seance, sort, pjId, catalogue, ascendanceDe, agir, message, edition) {
  const refus = t => { message(t, 'erreur'); return { change: false, erreur: t }; };
  if (edition) return refus("Inscription refusée en édition.");
  const etat = seance && seance.etat;
  if (!etat || etat.rencontre) return refus('Inscription refusée pendant une rencontre.');
  const p = ((etat.reserve && etat.reserve.profils) || []).find(x => x.id === pjId);
  if (!p) return refus('PJ invalide.');
  const prop = propositionSort(p, sort, catalogue, ascendanceDe);
  if (prop.erreurs && prop.erreurs.length) return refus(prop.erreurs.join(' '));
  const bilan = (prop.bilan || []).join('\n');
  if (!window.confirm(`Inscrire le sort « ${sort.nom} » sur ${p.nom} (${p.id}) ?\n\n${bilan}`)) return { change: false, erreur: null };
  const res = agir('inscription-sort', courant => {
    if (courant !== etat || courant.rencontre) throw new Error('État modifié depuis la confirmation.');
    return {
      ...courant,
      reserve: {
        ...courant.reserve,
        profils: courant.reserve.profils.map(x => x.id === pjId ? { ...x, ...prop.changements } : x)
      }
    };
  });
  if (res && res.change) message(`Le sort « ${sort.nom} » est inscrit sur ${p.nom}.`, 'succes');
  return res;
}
