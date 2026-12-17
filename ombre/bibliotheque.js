import { normaliserProfil, validerProfil, ajouterProfil, idDepuisNom } from './profils.js';

function nomCanonique(nom) {
  return String(nom ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();
}

function sansIdentifiants(profil) {
  const copie = { ...profil };
  delete copie.id;
  delete copie.modeleId;
  return copie;
}

function memeFiche(a, b) {
  return JSON.stringify(sansIdentifiants(a)) === JSON.stringify(sansIdentifiants(b));
}

export function indexerBestiaire(bestiaire) {
  const idsValides = [];
  return bestiaire.map((brut) => {
    const fiche = normaliserProfil(brut);
    const erreurs = validerProfil(fiche);
    let id = null;
    if (erreurs.length === 0) {
      id = idDepuisNom(fiche.nom, idsValides);
      fiche.id = id;
      idsValides.push(id);
    }
    return { id, fiche, erreurs };
  });
}

export function exemplaires(modele, reserve) {
  const ficheModele = normaliserProfil(modele);
  const profils = reserve?.profils ?? [];
  return profils
    .filter((profil) => {
      if (profil.kind === 'PJ') return false;
      const memeSource =
        profil.source?.livre === ficheModele.source?.livre &&
        profil.source?.page === ficheModele.source?.page;
      const lie =
        (profil.modeleId ?? profil.id) === ficheModele.id && memeSource;
      const memeId = profil.id === ficheModele.id;
      const memeNom =
        nomCanonique(profil.nom) === nomCanonique(ficheModele.nom);
      return lie || memeId || memeNom;
    })
    .map((profil) => {
      const memeSource =
        profil.source?.livre === ficheModele.source?.livre &&
        profil.source?.page === ficheModele.source?.page;
      const lie =
        (profil.modeleId ?? profil.id) === ficheModele.id && memeSource;
      const modifie = !lie || !memeFiche(profil, ficheModele);
      return { profil, modifie, lie };
    });
}

export function preparerCreature(etat, compo, modele, choix, quantite) {
  if (etat?.rencontre != null) {
    throw new Error('Préparation interdite pendant une rencontre.');
  }
  const fiche = normaliserProfil(modele);
  const erreurs = validerProfil(fiche);
  if (erreurs.length > 0) {
    throw new Error('Modèle invalide : ' + erreurs.join(' '));
  }
  if (!fiche.id) {
    throw new Error('Modèle sans identifiant : impossible de déterminer les exemplaires.');
  }
  if (!Number.isInteger(quantite) || quantite < 1 || quantite > 99) {
    throw new Error('Quantité invalide : entier strict entre 1 et 99 requis.');
  }
  if (choix == null) {
    throw new Error('Choix absent : préciser un exemplaire local ou une copie.');
  }
  if (choix.copie === true && choix.local != null) {
    throw new Error('Choix ambigu : local et copie sont exclusifs.');
  }
  const reserve = etat.reserve;
  let profilId;
  let nouvelleReserve = reserve;
  if (choix.local != null) {
    const trouves = exemplaires(fiche, reserve).filter(
      (e) => e.profil.id === choix.local
    );
    if (trouves.length !== 1) {
      throw new Error(
        'Choix ambigu ou inconnu : aucun exemplaire local unique pour cet identifiant.'
      );
    }
    profilId = choix.local;
  } else if (choix.copie === true) {
    const idsLocaux = (reserve?.profils ?? []).map((p) => p.id);
    const idCopie = idDepuisNom(fiche.nom + ' copie', idsLocaux);
    nouvelleReserve = ajouterProfil(reserve, {
      ...fiche,
      id: idCopie,
      modeleId: fiche.id,
    });
    profilId = idCopie;
  } else {
    throw new Error('Choix absent ou ambigu : utiliser {local:id} ou {copie:true}.');
  }
  const nouvelleCompo = { ...(compo ?? {}) };
  const precedent = nouvelleCompo[profilId]?.n ?? 0;
  if (precedent + quantite > 99) {
    throw new Error('Limite de 99 atteinte pour ce profil.');
  }
  nouvelleCompo[profilId] = { n: precedent + quantite };
  return { reserve: nouvelleReserve, compo: nouvelleCompo, profilId };
}
