import { utilisationsParRang } from './magie.js';

// Transcrit la saisie du formulaire de magie d'un PJ en fiche validée.
// Fonction pure : aucune mutation des entrées, aucun effet de bord.
export function transcrireMagiePJ(saisie, catalogue) {
  const sansMagie = { erreurs: [], magie: null, maxima: {}, ascendanceSortId: null };
  const refus = (erreurs) => ({ erreurs, magie: null, maxima: {}, ascendanceSortId: null });
  const s = saisie || {};
  const sorts = Array.isArray(catalogue) ? catalogue : [];
  const erreurs = [];

  // Puissance : chaîne de formulaire ou nombre ; vide, espaces, null, undefined = absence (distinct de 0).
  const brut = s.puissance;
  const absent = brut === null || brut === undefined || (typeof brut === 'string' && brut.trim() === '');
  let puissance = null;
  if (!absent) {
    if (typeof brut === 'boolean') {
      erreurs.push('Puissance invalide : valeur booléenne refusée.');
    } else if (typeof brut !== 'string' && typeof brut !== 'number') {
      erreurs.push('Puissance invalide : valeur non numérique refusée.');
    } else {
      const n = typeof brut === 'string' ? Number(brut.trim()) : brut;
      if (!Number.isInteger(n)) erreurs.push(`Puissance invalide : « ${brut} » n’est pas un entier.`);
      else if (n < 0 || n > 10) erreurs.push(`Puissance hors bornes : ${n} (entier de 0 à 10 attendu).`);
      else puissance = n;
    }
  }

  // Liste des identifiants de sorts choisis.
  let ids = [];
  if (s.ids !== null && s.ids !== undefined) {
    if (!Array.isArray(s.ids)) erreurs.push('Liste de sorts mal formée : tableau d’identifiants attendu.');
    else ids = s.ids;
  }
  if (ids.some((id) => typeof id !== 'string' || id.trim() === '')) {
    erreurs.push('Liste de sorts mal formée : identifiants textuels non vides attendus.');
  }

  // Validation de chaque sort choisi, dans l’ordre saisi, par correspondance exacte d'identifiant.
  const voies = s.voies && typeof s.voies === 'object' ? Object.values(s.voies) : [];
  const vus = new Set();
  const choisis = [];
  for (const id of ids) {
    if (typeof id !== 'string' || id.trim() === '') continue;
    const sort = sorts.find((x) => x && x.id === id);
    const nom = sort ? `« ${sort.nom} » (${id})` : `(${id})`;
    if (vus.has(id)) {
      erreurs.push(`Double sélection du sort ${nom}.`);
      continue;
    }
    vus.add(id);
    if (!sort) {
      erreurs.push(`Sort inconnu du catalogue : ${nom}, aucune correspondance exacte.`);
      continue;
    }
    if (!Number.isInteger(sort.rang) || sort.rang < 0 || sort.rang > 10) {
      erreurs.push(`Rang invalide pour ${nom} : entier de 0 à 10 attendu (reçu ${sort.rang}).`);
    } else if (puissance !== null && sort.rang > puissance) {
      erreurs.push(`Rang trop élevé pour ${nom} : rang ${sort.rang} supérieur à la puissance ${puissance}.`);
    }
    if (sort.voie !== null && sort.voie !== undefined && !voies.includes(sort.voie)) {
      erreurs.push(`Voie absente pour ${nom} : la voie « ${sort.voie} » doit être sélectionnée.`);
    }
    choisis.push({ id: sort.id, rang: sort.rang });
  }

  // Case « remplacer le talent d’expert par un sort » ; résidu du sélecteur ignoré si décochée.
  let ascendanceSortId = null;
  if (s.ascendanceSort) {
    const idA = s.ascendanceSortId;
    if (typeof idA !== 'string' || idA.trim() === '') {
      erreurs.push('Choix à compléter : case « sort » cochée sans identifiant de sort sélectionné.');
    } else {
      ascendanceSortId = idA;
      if (!Number.isInteger(s.niveau) || s.niveau < 4) {
        erreurs.push(`Niveau insuffisant : ${s.niveau} — niveau 4 au moins requis pour l’ascendance « sort ».`);
      }
      const alt = s.ascendance && s.ascendance.niveau4 && s.ascendance.niveau4.alternative;
      if (alt !== 'sort') {
        erreurs.push('Alternative « sort » non proposée au niveau 4 de l’ascendance.');
      }
      if (!ids.includes(idA)) {
        erreurs.push(`Sort d’ascendance « ${idA} » absent des sorts choisis de la fiche.`);
      }
    }
  }

  // Puissance requise dès qu’un sort est choisi ou que la case est cochée.
  if (absent && (ids.length > 0 || s.ascendanceSort)) {
    erreurs.push('Puissance absente : requise dès qu’un sort est choisi ou que la case « sort » est cochée.');
  }

  if (erreurs.length > 0) return refus(erreurs);
  if (puissance === null) return sansMagie;
  const maxima = {};
  for (const c of choisis) maxima[c.id] = utilisationsParRang(puissance, c.rang);
  return { erreurs: [], magie: { puissance, sorts: choisis }, maxima, ascendanceSortId };
}

// ---------------------------------------------------------------------------
// Préparation d'une écriture de magie (fiche neuve ou modification explicite)
// ---------------------------------------------------------------------------

const clePresente = (o, k) => Object.prototype.hasOwnProperty.call(o, k)
const soldeValide = (v) => Number.isInteger(v) && v >= 0
const rangValide = (r) => Number.isInteger(r) && r >= 0 && r <= 10;
// utilisationsParRang exige deux entiers 0..10 : sinon données invalides, maximum inconnu
const maxCalcule = (p, r) => (rangValide(p) && rangValide(r) ? utilisationsParRang(p, r) : null)
const fmtPuissance = (p) => (p === null || p === undefined ? 'absente' : String(p));

/**
 * Prépare les `changements` à fusionner aux autres champs du formulaire avant `ajouterProfil`
 * (fiche neuve : `ancien` null) ou `modifierProfil` (modification EXPLICITE de la magie du PJ).
 *
 * `saisie` : celle de `transcrireMagiePJ` ; `catalogue` : [{id, nom, rang, ...}] ;
 * `engage` : true si le PJ est engagé dans une rencontre (modification refusée).
 *
 * Retour toujours `{ erreurs, changements, bilan }` : si erreur ou PJ engagé, `changements` null et
 * `bilan` vide (messages en français) ; sinon `changements` = { magie, ascendanceSort, ascendanceSortId,
 * suivi? } — `suivi` créé seulement en cas de besoin (fiche neuve initialisée aux maxima implicites :
 * pas de suivi). `bilan` : lignes en français à confirmer avant l'écriture.
 *
 * Soldes par id exact (y compris « 0 » et un solde de 0), jamais par position : sort conservé → solde de
 * `suivi.reserveSorts`, sinon `utilisations` explicites de l'ancienne entrée, sinon ancien maximum si
 * données valides ; Puissance changée → solde plafonné au nouveau maximum, jamais remonté ; solde
 * introuvable (fiche ancienne incomplète) → initialisé au nouveau maximum, à confirmer (bilan) ; solde
 * présent invalide pour un sort sélectionné → blocage avec motif ; sort nouveau → au maximum ; sort
 * retiré → solde archivé dans `suivi.sortsRetires` (jamais jouable, réutilisé en cas de retour) ; clés
 * inconnues des soldes archivées elles aussi ; métadonnées des anciennes entrées de même id conservées ;
 * ancienne entrée sans id → retrait explicité dans le bilan. Le talent exclu par l'ascendance « sort »
 * reste géré par le formulaire ; Corruption, repos et progression ne sont pas touchés.
 *
 * Fonction pure : aucune mutation des entrées, aucun effet de bord.
 */
export function preparerMagiePJ(ancien, saisie, catalogue, engage = false) {
  const echoue = (erreurs) => ({ erreurs, changements: null, bilan: [] });
  const t = transcrireMagiePJ(saisie, catalogue);
  const erreurs = [];

  if (engage) erreurs.push('PJ engagé dans une rencontre : la magie ne peut pas être modifiée pour l’instant.');

  erreurs.push(...t.erreurs);
  if (erreurs.length > 0) return echoue(erreurs);

  const a = ancien ?? {};
  const ancMagie = a.magie ?? null;
  const anciennePuissance = ancMagie?.puissance ?? null;
  const ancSorts = Array.isArray(ancMagie?.sorts) ? ancMagie.sorts : [];
  const ancSuivi = a.suivi ?? null;
  const ancReserve = ancSuivi?.reserveSorts && typeof ancSuivi.reserveSorts === 'object' && !Array.isArray(ancSuivi.reserveSorts)
    ? ancSuivi.reserveSorts : {};
  const ancArchive = ancSuivi?.sortsRetires && typeof ancSuivi.sortsRetires === 'object' && !Array.isArray(ancSuivi.sortsRetires)
    ? ancSuivi.sortsRetires : {};

  const nouvellePuissance = t.magie ? t.magie.puissance : null;
  const choisis = t.magie ? t.magie.sorts : [];
  const maxNouv = t.maxima ?? {};
  const sortsCat = Array.isArray(catalogue) ? catalogue : [];
  const nomSort = (id) => {
    const s = sortsCat.find((x) => x && x.id === id);
    return s ? `« ${s.nom} »` : `(${id})`;
  };

  const ancParId = new Map();
  for (const e of ancSorts) if (e && typeof e.id === 'string' && e.id.trim() !== '') ancParId.set(e.id, e);
  const idsChoisis = new Set(choisis.map((c) => c.id));

  const bilan = [`Puissance : ${fmtPuissance(anciennePuissance)} → ${fmtPuissance(nouvellePuissance)}.`];
  const reserveNouv = new Map();
  const archiveNouv = new Map(Object.entries(ancArchive));
  const nouveauxSorts = [];

  for (const c of choisis) {
    const id = c.id;
    const rang = c.rang;
    const max = maxNouv[id];
    const entreeAvant = ancParId.get(id);
    let soldeAvant = null;
    let depuisArchive = false;
    let introuvable = false;
    if (clePresente(ancReserve, id)) {
      const v = ancReserve[id];
      if (!soldeValide(v)) return echoue([`Solde invalide pour le sort ${nomSort(id)} : ${JSON.stringify(v)} (entier positif ou nul attendu).`]);
      soldeAvant = v;
    } else if (entreeAvant && clePresente(entreeAvant, 'utilisations')) {
      if (!soldeValide(entreeAvant.utilisations)) return echoue([`Utilisations invalides pour le sort ${nomSort(id)} : ${JSON.stringify(entreeAvant.utilisations)} (entier positif ou nul attendu).`]);
      soldeAvant = entreeAvant.utilisations;
    } else if (clePresente(ancArchive, id)) {
      const v = ancArchive[id];
      if (!soldeValide(v)) return echoue([`Solde archivé invalide pour le sort ${nomSort(id)} : ${JSON.stringify(v)} (entier positif ou nul attendu).`]);
      soldeAvant = v;
      depuisArchive = true;
      archiveNouv.delete(id);
    } else if (entreeAvant) {
      soldeAvant = maxCalcule(anciennePuissance, rangValide(entreeAvant.rang) ? entreeAvant.rang : rang);
      introuvable = soldeAvant === null;
    }
    let soldeApres;
    if (soldeAvant === null) soldeApres = max; // sort nouveau, ou initialisation explicite au maximum
    else if (soldeAvant > max) {
      if (!depuisArchive && anciennePuissance === nouvellePuissance) return echoue([`Solde invalide pour le sort ${nomSort(id)} : ${soldeAvant} dépasse le maximum ${max}.`]);
      soldeApres = max; // au-dessus du plafond (y compris retour d'archive) : plafonné au maximum, sans le remonter
    } else soldeApres = soldeAvant;
    reserveNouv.set(id, soldeApres); // suivi transmis → une valeur pour CHAQUE sort de la nouvelle liste, même au maximum
    const entree = entreeAvant ? { ...entreeAvant, id, rang } : { id, rang };
    if (entreeAvant && clePresente(entreeAvant, 'utilisations') && anciennePuissance !== nouvellePuissance && soldeValide(max)) entree.utilisations = max; // utilisations resynchronisé sur le nouveau maximum
    nouveauxSorts.push(entree);
    if (!entreeAvant) {
      bilan.push(depuisArchive
        ? `Sort de retour : ${nomSort(id)}, rang ${rang} — solde repris de l’archive ${soldeAvant} → ${soldeApres}, maximum ${max}.`
        : `Sort ajouté : ${nomSort(id)}, rang ${rang} — solde — → ${soldeApres}, maximum ${max}.`);
    } else if (introuvable) {
      bilan.push(`Sort ${nomSort(id)}, rang ${rang} : solde introuvable (fiche ancienne incomplète) — initialisation explicite au maximum ${max} à confirmer.`);
    } else if (soldeAvant !== soldeApres || maxCalcule(anciennePuissance, rangValide(entreeAvant.rang) ? entreeAvant.rang : rang) !== max) {
      bilan.push(`Sort maintenu : ${nomSort(id)}, rang ${rang} — solde ${soldeAvant} → ${soldeApres}, maximum ${max}.`);
    }
  }

  for (const e of ancSorts) {
    if (!e || typeof e.id !== 'string' || e.id.trim() === '') {
      bilan.push(`Entrée ancienne de sort sans identifiant retirée de la fiche (rang ${rangValide(e?.rang) ? e.rang : 'inconnu'}).`);
      continue;
    }
    if (idsChoisis.has(e.id)) continue;
    let solde = null;
    if (clePresente(ancReserve, e.id)) {
      if (!soldeValide(ancReserve[e.id])) return echoue([`Solde invalide pour le sort ${nomSort(e.id)} : ${JSON.stringify(ancReserve[e.id])} (entier positif ou nul attendu).`]);
      solde = ancReserve[e.id];
    } else if (clePresente(e, 'utilisations')) {
      if (!soldeValide(e.utilisations)) return echoue([`Utilisations invalides pour le sort ${nomSort(e.id)} : ${JSON.stringify(e.utilisations)} (entier positif ou nul attendu).`]);
      solde = e.utilisations;
    } else solde = maxCalcule(anciennePuissance, rangValide(e.rang) ? e.rang : null);
    if (solde !== null) archiveNouv.set(e.id, solde);
    bilan.push(`Sort retiré : ${nomSort(e.id)}, rang ${rangValide(e.rang) ? e.rang : 'inconnu'} — solde ${solde === null ? 'inconnu, rien de gardé de côté' : `${solde} gardé de côté`}.`);
  }
  for (const k of Object.keys(ancReserve)) {
    if (!idsChoisis.has(k) && !archiveNouv.has(k)) {
      const v = ancReserve[k];
      if (!soldeValide(v)) return echoue([`Solde invalide pour le sort ${nomSort(k)} : ${JSON.stringify(v)} (entier positif ou nul attendu).`]);
      archiveNouv.set(k, v);
    }
  }

  const ancAscId = a.ascendanceSort === true && typeof a.ascendanceSortId === 'string' && a.ascendanceSortId.trim() !== ''
    ? a.ascendanceSortId : null;
  if (ancAscId !== t.ascendanceSortId) {
    const fmtAsc = (id) => (id === null ? 'aucun' : nomSort(id));
    bilan.push(`Sort d’ascendance : ${fmtAsc(ancAscId)} → ${fmtAsc(t.ascendanceSortId)}.`);
  }

  const changements = {
    magie: t.magie ? { puissance: t.magie.puissance, sorts: nouveauxSorts } : null,
    ascendanceSort: t.ascendanceSortId !== null,
    ascendanceSortId: t.ascendanceSortId
  };
  const soldeModifie = [...reserveNouv].some(([id, solde]) => solde !== maxNouv[id]);
  if (ancSuivi !== null || archiveNouv.size > 0 || soldeModifie) {
    const aRetires = archiveNouv.size > 0 || (ancSuivi !== null && 'sortsRetires' in ancSuivi);
    changements.suivi = { ...(ancSuivi ?? {}), reserveSorts: Object.fromEntries(reserveNouv), ...(aRetires ? { sortsRetires: Object.fromEntries(archiveNouv) } : {}) };
  }
  return { erreurs: [], changements, bilan };
}
