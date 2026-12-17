import { reserveDeSorts } from './references-sorts.js';
import { regagnerApresRepos } from './magie.js';

function estEntier(v) {
  return Number.isInteger(v);
}

function estSoldeValide(v) {
  return estEntier(v) && v >= 0;
}

function estObjetSimple(v) {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

function refus(etat, message) {
  return { reserve: etat && etat.reserve !== undefined ? etat.reserve : etat, bilans: [], erreurs: [message], modifie: false };
}

export function preparerRepos(etat, ids, catalogue) {
  if (!etat || typeof etat !== 'object' || !estObjetSimple(etat.reserve)) {
    return refus(etat, 'État invalide : réserve de profils absente.');
  }
  if (etat.rencontre !== null && etat.rencontre !== undefined) {
    return refus(etat, 'Repos impossible : une rencontre est en cours.');
  }
  if (!Array.isArray(ids) || ids.length === 0) {
    return refus(etat, 'Repos impossible : aucun personnage sélectionné.');
  }

  const profils = Array.isArray(etat.reserve.profils) ? etat.reserve.profils : [];
  const parId = new Map();
  for (const p of profils) {
    if (estObjetSimple(p) && typeof p.id === 'string') parId.set(p.id, p);
  }

  for (const id of ids) {
    if (typeof id !== 'string' || id === '') {
      return refus(etat, 'Repos impossible : identifiant de personnage non textuel ou vide.');
    }
  }
  const selection = [...new Set(ids)];
  for (const id of selection) {
    const p = parId.get(id);
    if (!p) return refus(etat, `Repos impossible : profil « ${id} » introuvable.`);
    if (p.kind !== 'PJ') return refus(etat, `Repos impossible : « ${id} » n'est pas un personnage joueur.`);
  }

  const catalogueParId = new Map();
  if (Array.isArray(catalogue)) {
    for (const entree of catalogue) {
      if (estObjetSimple(entree) && typeof entree.id === 'string') {
        if (!catalogueParId.has(entree.id)) catalogueParId.set(entree.id, []);
        catalogueParId.get(entree.id).push(entree);
      }
    }
  }

  const bilans = [];
  const changementsParId = new Map();

  for (const id of selection) {
    const profil = parId.get(id);
    const bilan = { id: profil.id, nom: profil.nom, lignes: [], avis: [] };
    bilans.push(bilan);

    const magie = profil.magie;
    if (!estObjetSimple(magie) || !estEntier(magie.puissance) || magie.puissance < 0 || magie.puissance > 10 || !Array.isArray(magie.sorts)) {
      bilan.avis.push('Fiche incomplète : magie, puissance entière (0 à 10) ou liste de sorts manquante.');
      continue;
    }
    if (magie.sorts.length === 0) {
      bilan.avis.push('Absence de sorts : aucun sort connu pour ce personnage.');
      continue;
    }

    if (profil.suivi !== undefined && profil.suivi !== null && !estObjetSimple(profil.suivi)) {
      bilan.avis.push('Suivi mal formé : conservé tel quel, aucun solde modifié.');
      continue;
    }
    const reserveSorts = estObjetSimple(profil.suivi) ? profil.suivi.reserveSorts : undefined;
    if (reserveSorts !== undefined && reserveSorts !== null && !estObjetSimple(reserveSorts)) {
      bilan.avis.push('Réserve de sorts mal formée : conservée telle quelle, aucun solde modifié.');
      continue;
    }
    const depuisSuivi = estObjetSimple(reserveSorts);

    const occurrences = new Map();
    for (const sort of magie.sorts) {
      if (estObjetSimple(sort) && typeof sort.id === 'string') {
        occurrences.set(sort.id, (occurrences.get(sort.id) || 0) + 1);
      }
    }

    const valides = [];
    for (const sort of magie.sorts) {
      if (!estObjetSimple(sort) || typeof sort.id !== 'string') {
        bilan.avis.push('Donnée douteuse : entrée de sort mal formée, ignorée.');
        continue;
      }
      if (occurrences.get(sort.id) > 1) {
        bilan.avis.push(`Sort en doublon dans la fiche : « ${sort.id} », solde inchangé.`);
        continue;
      }
      const correspondances = catalogueParId.get(sort.id) || [];
      if (correspondances.length === 0) {
        bilan.avis.push(`Sort inconnu du catalogue : « ${sort.id} », solde inchangé.`);
        continue;
      }
      if (correspondances.length > 1) {
        bilan.avis.push(`Sort ambigu dans le catalogue : « ${sort.id} », solde inchangé.`);
        continue;
      }
      const rangCatalogue = correspondances[0].rang;
      if (!estEntier(sort.rang) || sort.rang < 0 || sort.rang > magie.puissance || sort.rang !== rangCatalogue) {
        bilan.avis.push(`Sort invalide : « ${sort.id} » (rang hors limites ou différent du catalogue), solde inchangé.`);
        continue;
      }
      valides.push({ id: sort.id, rang: sort.rang, nom: correspondances[0].nom });
    }

    if (valides.length === 0) {
      if (bilan.avis.length === 0) bilan.avis.push('Aucun sort valide : rien à récupérer.');
      continue;
    }

    const soldes = depuisSuivi ? reserveSorts : reserveDeSorts(profil);
    const maxima = regagnerApresRepos(valides.map((s) => ({ id: s.id, rang: s.rang })), magie.puissance);

    const changements = [];
    const idsValides = new Set(valides.map((s) => s.id));
    for (const cle of Object.keys(estObjetSimple(soldes) ? soldes : {})) {
      if (!idsValides.has(cle)) {
        bilan.avis.push(`Solde hors liste conservé : « ${cle} ».`);
      }
    }

    for (const s of valides) {
      const present = estObjetSimple(soldes) && Object.prototype.hasOwnProperty.call(soldes, s.id);
      const avant = present ? soldes[s.id] : null;
      if (present && !estSoldeValide(avant)) {
        bilan.avis.push(`Solde douteux pour « ${s.id} » : conservé tel quel.`);
        continue;
      }
      const apres = maxima[s.id];
      bilan.lignes.push({ id: s.id, nom: s.nom, avant, apres });
      if (avant !== apres) changements.push({ id: s.id, apres });
    }

    if (changements.length > 0) changementsParId.set(id, { changements, soldes });
  }

  if (changementsParId.size === 0) {
    return { reserve: etat.reserve, bilans, erreurs: [], modifie: false };
  }

  const nouveauxProfils = profils.map((p) => {
    const c = changementsParId.get(p.id);
    if (!c) return p;
    const base = { ...c.soldes };
    for (const ch of c.changements) base[ch.id] = ch.apres;
    const nouveauSuivi = estObjetSimple(p.suivi) ? { ...p.suivi, reserveSorts: base } : { reserveSorts: base };
    return { ...p, suivi: nouveauSuivi };
  });

  return {
    reserve: { ...etat.reserve, profils: nouveauxProfils },
    bilans,
    erreurs: [],
    modifie: true,
  };
}
