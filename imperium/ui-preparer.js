/**
 * Écran Préparer d’Imperium Maledictum : réserve de profils et d’armes, formulaires, options et composition de la rencontre.
 * Texte déplacé tel quel depuis `imperium/app.js` (lot im-lot2) ; le contexte de la page est passé en paramètre, comme pour
 * `cthulhu/ui-preparer.js`. Exporte aussi les libellés et la lecture des Traits que partage l’écran Jouer (`ui-jouer.js`).
 */
import { participantCamp } from '../js/core/participant-camp.js';
import { esc } from '../js/ui/socle-jeu.js';
import { filtresHtml, appliquerFiltre } from '../js/ui/socle-ecran.js';
import { remplacerProfil, LIBELLE_ETAT_SUIVI, destinDisponible, lireCompetences, ecrireCompetences } from './seance.js';
import {
  KINDS, CAMPS, TYPES_ARME, ajouterArme, modifierArme, ajouterProfil, normaliserProfil, valeursDerivees, idDepuisNom,
  trouverProfil, garderSuivi, destinMaxDe
} from './profils.js';
import { CARACS, PORTEES, VITESSES, TAILLES, ROLES_PNJ, ETATS } from './regles.js';
import * as R from './rencontre.js';
import { AUGMETIQUES_CORE } from './donnees/protections-core.js';
import { AUGMETIQUES_MECHANICUS } from './donnees/protections-mechanicus.js';
import { AUGMETIQUES_MACHARIAN } from './donnees/protections-macharian.js';
import { AUGMETIQUES_INQUISITION } from './donnees/protections-inquisition.js';
import {
  completerArme, completerProfil, completerReserve, POUVOIRS_CATALOGUE, PROTECTIONS_CATALOGUE
} from './donnees/catalogue.js';
import { champsEffetsArme, lireEffetsArme, champsWarpProfil, lireWarpProfil, ARMURES_ANTI_WARP } from './ui-armes.js';
import {
  GENRES_PROFILS, GENRES_ARMES, LIBELLE_TYPE_ARME, genreDeProfil, rechercheDeProfil, rechercheDArme, choisisHtml, nombreOptionsActives, resumeOptions
} from './ecran-preparer.js';

/** Libellés français des 4 options de règles (p. 314, IGG p. 50/79-83), éteintes par défaut. */
const LIBELLE_OPTION = Object.freeze({
  tirEnMelee: 'Tir en mêlée (p. 314)',
  resistanceEtats: 'Résistance aux états (p. 314)',
  possessionDemoniaque: 'Possession démoniaque (IGG p. 79-81)',
  marquesPhysiquesChaos: 'Marques physiques du Chaos (IGG p. 50)'
});

/** Libellés français des localisations d'armure (p. 211, 316). */
const LIBELLE_LOCALISATION = Object.freeze({ tete: 'Tête', bras: 'Bras', brasG: 'Bras G', brasD: 'Bras D', corps: 'Corps', jambe: 'Jambes', jambeG: 'Jambe G', jambeD: 'Jambe D' });

const LIBELLE_KIND = { PJ: 'Personnages-joueurs', PNJ: 'PNJ / Bestiaire' };
const LIBELLE_CAMP = { pj: 'PJ', ennemi: 'ennemi', neutre: 'neutre' };
const LIBELLE_ROLE = { troupe: 'Troupe', elite: 'Élite', chef: 'Chef' };
const LIBELLE_PORTEE = { immediate: 'Immédiate', courte: 'Courte', moyenne: 'Moyenne', longue: 'Longue', extreme: 'Extrême' };
const LIBELLE_TAILLE = { minuscule: 'Minuscule', petite: 'Petite', moyenne: 'Moyenne', grande: 'Grande', enorme: 'Énorme', monstrueuse: 'Monstrueuse' };
const LIBELLE_VITESSE = { lente: 'Lente', normale: 'Normale', rapide: 'Rapide' };
const LIBELLE_ETAT = Object.fromEntries(ETATS.map(e => [e.id, e.libelle]));

/** Traits d’arme saisis en texte (« burst, penetrating 2, inflict sonne ») -> `[{ id, valeur? }]`. */
function lireTraits(texte) {
  return String(texte ?? '').split(',').map(t => t.trim()).filter(Boolean).map(t => {
    const m = t.match(/^(\S+)(?:\s+(.+))?$/);
    const id = m[1].toLowerCase();
    const brut = m[2]?.trim();
    if (brut === undefined) return { id };
    // « inflict enflamme majeur » : niveau majeur d'un Inflict (MRG p. 80) ; sans niveau = mineur
    const niv = id === 'inflict' ? brut.match(/^(\S+)\s+majeur$/i) : null;
    if (niv) return { id, valeur: niv[1], niveau: 'majeur' };
    return { id, valeur: /^-?\d+$/.test(brut) ? Number(brut) : brut };
  });
}
const ecrireTraits = traits => (traits ?? []).map(t => (t.valeur !== undefined ? `${t.id} ${t.valeur}${t.niveau === 'majeur' ? ' majeur' : ''}` : t.id)).join(', ');

export { LIBELLE_KIND, LIBELLE_CAMP, LIBELLE_ROLE, LIBELLE_OPTION, LIBELLE_LOCALISATION, lireTraits, ecrireTraits };

/**
 * `ui` : état d’affichage de la page (édition, composition, zones, options) ; `lireEtat()` : état de la séance ; le reste vient du socle
 * commun (`message`, `agir`, `rendre`, `ajouterBoutonsLancer`) et du document (`$`).
 */
export function creerPreparer({ ui, lireEtat, message, agir, rendre, ajouterBoutonsLancer, $ }) {
  /** Zones configurées pour la rencontre (défaut : une seule zone). */
  const zonesActuelles = () => ui.zones ?? [{ id: 'zone-1', nom: 'Zone 1', traits: [] }];

  /** Suivi d'un personnage dans la liste : état, Blessures, Critiques, Destin (PJ) et conditions (p. 88, 214-215, 220, 356-357). */
  function etatDuSuivi(p, d) {
    const s = p.suivi;
    if (!s) return '<small>neuf</small>';
    const etats = (s.etats ?? []).map(e => `${LIBELLE_ETAT[e.id] ?? e.id}${e.niveau === 'majeur' ? ' (majeur)' : ''}`).join(', ');
    // l'état de la dernière rencontre suit le personnage (p. 214-215, IPG p. 101) : la prochaine le compose ainsi
    const etat = s.etat && s.etat !== 'actif' ? `<strong>${esc(LIBELLE_ETAT_SUIVI[s.etat] ?? s.etat)}</strong> (rencontre précédente ; « Corriger le suivi » pour le changer) · ` : '';
    const destin = p.kind === 'PJ' ? ` · Destin ${Math.min(s.destin ?? 0, destinDisponible(p))}/${destinMaxDe(p)}${s.destinBrule ? ` · brûlé ${s.destinBrule}` : ''}` : '';
    return `<small>${etat}Blessures ${s.blessures ?? 0}/${d.blessuresMax} · Critiques ${(s.critiques ?? []).length}/${d.critiquesMax}${destin} · Corruption ${s.corruption ?? 0}${etats ? ` · ${esc(etats)}` : ''}</small>`;
  }

  /**
   * Le MJ corrige le Destin (PJ), les Blessures, la Corruption, l'état et les conditions qui restent à un personnage
   * suivi entre deux rencontres ; pendant la sienne, c'est elle qui fait foi.
   */
  function correctionDuDestin(p) {
    if (!p.suivi || lireEtat().rencontre?.participants.some(x => x.profilId === p.id)) return '';
    const etatSuivi = p.suivi.etat ?? 'actif';
    const conditions = (p.suivi.etats ?? []).map(e => `<label><input type="checkbox" data-suivi-retirer="${esc(e.id)}"> retirer ${esc(LIBELLE_ETAT[e.id] ?? e.id)}</label>`).join(' ');
    return (p.kind !== 'PJ' ? '' : `<details class="corriger-suivi"><summary>Corriger le Destin de ${esc(p.nom)}</summary>
      <label>Destin restant <input type="number" min="0" max="${destinDisponible(p)}" data-suivi="destin" value="${Math.min(p.suivi.destin ?? 0, destinDisponible(p))}"></label>
      <button type="button" data-action="corriger-destin" data-id="${esc(p.id)}">Enregistrer le Destin</button></details>`) +
      `<details class="corriger-suivi"><summary>Corriger le suivi de ${esc(p.nom)}</summary>
      <label>État <select data-suivi="etat">${Object.entries(LIBELLE_ETAT_SUIVI).map(([v, l]) => `<option value="${v}"${v === etatSuivi ? ' selected' : ''}>${l}</option>`).join('')}</select></label>
      <label>Blessures <input type="number" min="0" max="${valeursDerivees(p).blessuresMax}" data-suivi="blessures" value="${p.suivi.blessures ?? 0}"></label>
      <label>Corruption <input type="number" min="0" data-suivi="corruption" value="${p.suivi.corruption ?? 0}"></label>
      ${conditions}
      <button type="button" data-action="corriger-suivi" data-id="${esc(p.id)}">Enregistrer le suivi</button></details>`;
  }

  function ligneProfil(p) {
    const d = valeursDerivees(p);
    const c = ui.compo[p.id] ?? { n: 0, zoneId: null };
    const zones = zonesActuelles();
    const zoneSel = `<label>Zone <select data-compo-zone="${esc(p.id)}" aria-label="Zone initiale de ${esc(p.nom)}">${zones.map(z => `<option value="${esc(z.id)}"${(c.zoneId ?? zones[0].id) === z.id ? ' selected' : ''}>${esc(z.nom)}</option>`).join('')}</select></label>`;
    const compo = p.kind === 'PJ'
      ? `<label><input type="checkbox" data-compo="${esc(p.id)}"${c.n ? ' checked' : ''}> dans la rencontre</label>${zoneSel}`
      : `<label>× <input type="number" min="0" max="9" value="${c.n}" data-compo="${esc(p.id)}" aria-label="Nombre de ${esc(p.nom)} dans la rencontre"></label>${zoneSel}`;
    const role = p.role ? LIBELLE_ROLE[p.role] : '';
    const profil = `<strong>${esc(p.nom)}</strong>${p.source ? `<br><small>${esc(p.source)}</small>` : ''}<br><small>${[role, LIBELLE_TAILLE[p.taille] ?? p.taille, LIBELLE_VITESSE[p.vitesse] ?? p.vitesse].filter(Boolean).join(' · ')}</small>${garderSuivi(p) ? `<br>${etatDuSuivi(p, d)}${correctionDuDestin(p)}` : ''}`;
    const armure = typeof d.armure === 'number' ? String(d.armure) : Object.entries(d.armure ?? {}).map(([k, v]) => `${LIBELLE_LOCALISATION[k] ?? k} ${v}`).join(', ');
    const armes = (p.armes ?? []).map(id => lireEtat().reserve.armes[id]?.nom ?? id).join(', ');
    const valeurs = `<small>Blessures ${d.blessuresMax} · Critiques ${d.critiquesMax} · Init ${d.initiative} · Armure ${esc(armure)}${p.resolution !== null && p.resolution !== undefined ? ` · Résolution ${p.resolution}` : ''}${armes ? ` · ${esc(armes)}` : ''}</small>`;
    return `<tr class="camp-${participantCamp({ camp: p.camp, kind: p.kind })}" data-profil="${esc(p.id)}" data-genre="${esc(genreDeProfil(p))}" data-cherche="${esc(rechercheDeProfil(p))}">
      <td class="compo">${compo}</td>
      <td>${profil}</td>
      <td>${valeurs}</td>
      <td class="actions"><button type="button" data-action="modifier-profil" data-id="${esc(p.id)}">Modifier</button>
        <button type="button" data-action="supprimer-profil" data-id="${esc(p.id)}">Supprimer</button></td>
    </tr>`;
  }

  /** Augmétiques du catalogue, groupées par livre (décision MJ RV7) : nom français, anglais en infobulle, page. */
  const AUGMETIQUES_PAR_LIVRE = (() => {
    const livres = new Map();
    for (const a of [AUGMETIQUES_CORE, AUGMETIQUES_MECHANICUS, AUGMETIQUES_MACHARIAN, AUGMETIQUES_INQUISITION].flat()) {
      const [, livre, page] = /^(.*?)(?:\s+p\.\s*(\d+).*)?$/.exec(String(a.source ?? 'Autre')) ?? [];
      if (!livres.has(livre)) livres.set(livre, []);
      livres.get(livre).push({ id: a.id, nom: a.nom, nomEn: a.nomEn ?? '', page: page ?? '' });
    }
    return [...livres].map(([livre, augmetiques]) => ({ livre, augmetiques }));
  })();

  const champsForce = PROTECTIONS_CATALOGUE.filter(x => x.protection != null && x.overload != null);
  const boucliers = PROTECTIONS_CATALOGUE.filter(x => (x.bouclierRating ?? 0) > 0 && !(x.localisations ?? []).length);
  const augmetiques = AUGMETIQUES_PAR_LIVRE.flatMap(g => g.augmetiques);

  function formulaireProfil(reserve) {
    const enReserve = ui.edition.id ? trouverProfil(reserve, ui.edition.id) : null;
    const p = enReserve && completerProfil(enReserve);
    const nombre = (nom, valeur) => `<label>${nom} <input type="number" min="0" max="999" name="carac-${nom}" value="${valeur ?? ''}"></label>`;
    const options = (liste, choisi, libelles) => liste.map(v => `<option value="${esc(v)}"${choisi === v ? ' selected' : ''}>${libelles[v] ?? v}</option>`).join('');
    const armureGlobale = typeof p?.armure === 'number' ? p.armure : '';
    const loc = typeof p?.armure === 'object' && p.armure !== null ? p.armure : {};
    const locChamp = cle => `<label>${LIBELLE_LOCALISATION[cle] ?? cle} <input type="number" min="0" name="armure-${cle}" value="${loc[cle] ?? ''}"></label>`;
    const armesCases = Object.values(reserve.armes).map(a => `<label><input type="checkbox" name="armes" value="${esc(a.id)}"${p?.armes?.includes(a.id) ? ' checked' : ''}> ${esc(a.nom)}</label>`).join('');
    return `<form id="form-profil" class="formulaire" aria-label="${p ? `Modifier ${esc(p.nom)}` : 'Nouveau profil'}">
      <h3>${p ? `Modifier ${esc(p.nom)}` : 'Nouveau profil'}</h3>
      <div class="defile">
      <div class="champs">
        <label>Nom <input type="text" name="nom" required value="${esc(p?.nom)}"></label>
        <label>Type ${p?.kind === 'PJ'
          ? '<input name="kind" value="PJ" readonly>'
          : `<select name="kind">${KINDS.map(k => `<option value="${k}"${(p?.kind ?? 'PJ') === k ? ' selected' : ''}>${k}</option>`).join('')}</select>`}</label>
        <label>Rôle <select name="role"><option value="">aucun</option>${ROLES_PNJ.map(r => `<option value="${r}"${p?.role === r ? ' selected' : ''}>${LIBELLE_ROLE[r]}</option>`).join('')}</select></label>
        <label>Camp <select name="camp">${CAMPS.map(k => `<option value="${k}"${(p?.camp ?? 'pj') === k ? ' selected' : ''}>${LIBELLE_CAMP[k]}</option>`).join('')}</select></label>
        <label>Taille <select name="taille">${options(TAILLES, p?.taille ?? 'moyenne', LIBELLE_TAILLE)}</select></label>
        <label>Vitesse <select name="vitesse">${options(VITESSES, p?.vitesse ?? 'normale', LIBELLE_VITESSE)}</select></label>
      </div>
      <fieldset><legend>Caractéristiques (p. 50)</legend>${CARACS.map(c => nombre(c, p ? p.carac[c] : '')).join('')}</fieldset>
      <p id="derives" class="derives" aria-live="polite"></p>
      <label class="large">Compétences, une par ligne (« Mêlée 40 »)<textarea name="competences" rows="5">${esc(ecrireCompetences(p?.competences))}</textarea></label>
      <div class="champs">
        <label>Armure globale <input type="number" min="0" name="armure" value="${armureGlobale}"> <small>(avec des localisations saisies, elle remplit celles laissées vides)</small></label>
      </div>
      <fieldset><legend>Armure par localisation (optionnel, p. 211, 316)</legend>
        ${['tete', 'brasG', 'brasD', 'corps', 'jambeG', 'jambeD'].map(locChamp).join('')}
      </fieldset>
      <fieldset><legend>Armes équipées</legend>${armesCases || '<small>Aucune arme dans la réserve.</small>'}</fieldset>
      <fieldset id="profil-augmetiques"><legend>Augmétiques (nom anglais en infobulle)</legend>
        ${AUGMETIQUES_PAR_LIVRE.map(g => '<div class="groupe-augmetiques"><strong>' + esc(g.livre) + '</strong> ' + g.augmetiques.map(a =>
          '<label title="' + esc(a.nomEn) + '"><input type="checkbox" name="augmetiques" value="' + esc(a.id) + '"' + (p?.augmetiques?.includes(a.id) ? ' checked' : '') + '> ' + esc(a.nom) + (a.page ? ' (p. ' + esc(a.page) + ')' : '') + '</label>').join('') + '</div>').join('')}
      </fieldset>
      <fieldset><legend>Psyker (p. 161-166)</legend>
        <label><input type="checkbox" name="psyker"${p?.psyker ? ' checked' : ''}> Psyker</label>
        <label><input type="checkbox" name="psyker-assermente"${p?.psyker?.assermente ? ' checked' : ''}> Assermenté (p. 161)</label>
        <label>Bonus de Seuil Warp <input type="number" min="0" max="9" name="psyker-seuil" value="${p?.psyker?.seuilWarpBonus ?? ''}"></label>
        <label class="large">Pouvoirs du catalogue <select name="psyker-pouvoirs" multiple size="6" aria-label="Pouvoirs psychiques">${POUVOIRS_CATALOGUE.map(pv => `<option value="${esc(pv.id)}"${p?.psyker?.pouvoirs?.includes(pv.id) ? ' selected' : ''}>${esc(pv.nom)} (Indice Warp ${pv.warpRating ?? 0})</option>`).join('')}</select></label>
      </fieldset>
      <fieldset><legend>Champ de force et bouclier (p. 141-142)</legend>
        ${(() => {
          // Une protection propre à la fiche (Rosarius, réfraction hors catalogue…) reste sélectionnée
          // et le MJ peut toujours choisir « aucun » ou une autre protection.
          const propre = libelle => '<option value="du-profil" selected>' + esc(libelle) + ' (du profil)</option>';
          const champPropre = p?.champForce && !champsForce.some(c => c.id === p.champForce.id);
          const memeBouclier = b => b.nom === p?.bouclier?.nom && b.bouclierRating === p.bouclier.rating;
          const bouclierPropre = p?.bouclier && !boucliers.some(memeBouclier);
          return '<label>Champ de force <select name="champForce"><option value="">aucun</option>' +
            (champPropre ? propre(p.champForce.nom || p.champForce.id || 'Champ de force') : '') +
            champsForce.map(c => `<option value="${esc(c.id)}"${p?.champForce?.id === c.id ? ' selected' : ''}>${esc(c.nom)} (${esc(c.protection)}, surcharge ${c.overload}, ${esc(c.source ?? '')})</option>`).join('') + '</select></label>' +
            '<label>Bouclier <select name="bouclier"><option value="">aucun</option>' +
            (bouclierPropre ? propre(p.bouclier.nom || 'Bouclier') : '') +
            boucliers.map(b => `<option value="${esc(b.id)}"${memeBouclier(b) ? ' selected' : ''}>${esc(b.nom)} (Bouclier ${b.bouclierRating}, p. 141-142)</option>`).join('') + '</select></label>' +
            '<label><input type="checkbox" name="rouleauConsacre"' + (p?.rouleauConsacre ? ' checked' : '') + '> Rouleau consacré (relance Phénomènes/Périls du Warp, IPG p. 95)</label>';
        })()}
      </fieldset>
      ${champsWarpProfil(p)}
      <div class="champs">
        <label>Résolution <input type="number" min="0" name="resolution" value="${p?.resolution ?? ''}"></label>
        <label>Destin max <input type="number" min="0" name="destinMax" value="${p?.destinMax ?? ''}"></label>
        <label>Blessures max fixe <input type="number" min="0" name="blessuresMaxFixe" value="${p?.blessuresMaxFixe ?? ''}"></label>
        <label>Critiques max fixes <input type="number" min="0" name="critiquesMaxFixe" value="${p?.critiquesMaxFixe ?? ''}"></label>
        <label>Initiative fixe <input type="number" min="0" name="initiativeFixe" value="${p?.initiativeFixe ?? ''}"></label>
        <label>Image (maps/tokens/…) <input type="text" name="image" value="${esc(p?.image)}"></label>
      </div>
      <label class="large">Traits <textarea name="traitsTexte" rows="2">${esc(p?.traitsTexte)}</textarea></label>
      <label class="large">Notes <textarea name="notes" rows="2">${esc(p?.notes)}</textarea></label>
      <label>Source <input type="text" name="source" value="${esc(p?.source)}" placeholder="Livre de base p. …"></label>
      </div>
      <p class="pied"><button type="submit" class="principal">${p ? 'Enregistrer' : 'Créer le profil'}</button> <button type="button" data-action="fermer-formulaire">Annuler</button></p>
    </form>`;
  }

  /**
   * L'armure saisie : objet localisé si au moins une localisation est renseignée, sinon le nombre global.
   * Avec les deux, l'armure globale remplit les localisations laissées vides (Armure 2 et un casque 4 :
   * Tête 4, le reste 2), au lieu d'être perdue.
   */
  function lireArmure(f, ancienne) {
    const cles = ['tete', 'brasG', 'brasD', 'corps', 'jambeG', 'jambeD'];
    const loc = {};
    for (const cle of cles) {
      const v = String(f.get(`armure-${cle}`) ?? '').trim();
      if (v !== '') loc[cle] = v;
    }
    const globale = String(f.get('armure') ?? '').trim();
    // Les anciens profils peuvent aussi donner une valeur commune aux deux bras ou aux deux jambes.
    if (!globale || Object.keys(loc).length) {
      for (const cle of ['bras', 'jambe']) if (ancienne?.[cle] != null) loc[cle] = ancienne[cle];
    }
    if (globale !== '' && Object.keys(loc).length) {
      for (const cle of cles) {
        const commune = cle.startsWith('bras') ? 'bras' : cle.startsWith('jambe') ? 'jambe' : null;
        if (loc[cle] === undefined && !(commune && loc[commune] != null)) loc[cle] = globale;
      }
    }
    if (Object.keys(loc).length) return loc;
    return globale === '' ? 0 : Number(globale); // nombre, sinon profils.js efface l'armure globale
  }

  function lireFormulaireProfil(form) {
    const f = new FormData(form);
    const texte = k => String(f.get(k) ?? '').trim();
    const enReserve = ui.edition.id ? trouverProfil(lireEtat().reserve, ui.edition.id) : null;
    const ancien = enReserve && completerProfil(enReserve);
    // Les cases sont présentées dans l’ordre du catalogue. Garder l’ordre de la fiche et les
    // valeurs non proposées, retirer les valeurs décochées et ajouter les nouvelles à la fin.
    const selection = (nom, precedents = [], choix) => {
      const coches = f.getAll(nom).map(String);
      const gardes = precedents.filter(id => coches.includes(id) || !choix.some(c => c.id === id));
      return gardes.concat(coches.filter(id => !precedents.includes(id)));
    };
    const champ = champsForce.find(c => c.id === texte('champForce'));
    const bouclier = boucliers.find(b => b.id === texte('bouclier'));
    return {
      ...ancien, // Tech-thrall, familier, monture liée… ne sont pas des champs du formulaire.
      nom: texte('nom'), kind: texte('kind'), role: texte('role') || null, camp: texte('camp'),
      taille: texte('taille'), vitesse: texte('vitesse'),
      carac: Object.fromEntries(CARACS.map(c => [c, f.get(`carac-${c}`)])),
      competences: lireCompetences(f.get('competences')),
      armure: lireArmure(f, ancien?.armure),
      armes: selection('armes', ancien?.armes, Object.values(lireEtat().reserve.armes)),
      augmetiques: selection('augmetiques', ancien?.augmetiques, augmetiques),
      resolution: f.get('resolution'), destinMax: f.get('destinMax'),
      blessuresMaxFixe: f.get('blessuresMaxFixe'), critiquesMaxFixe: f.get('critiquesMaxFixe'), initiativeFixe: f.get('initiativeFixe'),
      image: texte('image') || null, traitsTexte: texte('traitsTexte'), notes: texte('notes'), source: texte('source'),
      psyker: f.get('psyker') === 'on'
        ? { assermente: f.get('psyker-assermente') === 'on', seuilWarpBonus: f.get('psyker-seuil'), pouvoirs: selection('psyker-pouvoirs', ancien?.psyker?.pouvoirs, POUVOIRS_CATALOGUE) }
        : null,
      // Un champ inchangé conserve aussi ses valeurs imprimées et son état (actif, hors service).
      champForce: texte('champForce') === 'du-profil' || (champ && champ.id === ancien?.champForce?.id)
        ? ancien.champForce
        : champ ? { id: champ.id, nom: champ.nom, protection: champ.protection, overload: champ.overload, actif: true, horsService: false } : null,
      bouclier: texte('bouclier') === 'du-profil' ? ancien.bouclier
        : bouclier ? { id: bouclier.id, nom: bouclier.nom, rating: bouclier.bouclierRating } : null,
      ...lireWarpProfil(ancien, { demon: f.get('demon') === 'on', armureDes: texte('armureDes'), protections: selection('protections', ancien?.protections, ARMURES_ANTI_WARP), capacites: f.getAll('capacites').map(String),
        formeEphemere: f.get('formeEphemere') === 'on', protectionGaz: texte('protectionGaz') }),
      rouleauConsacre: f.get('rouleauConsacre') === 'on' // IPG p. 95 ; case absente -> false
    };
  }

  function majDerives() {
    const form = $('#form-profil');
    const cible = $('#derives');
    if (!form || !cible) return;
    try {
      const p = normaliserProfil(lireFormulaireProfil(form));
      if (!CARACS.every(c => Number.isFinite(p.carac[c]))) { cible.textContent = 'Renseignez les neuf caractéristiques pour voir les valeurs dérivées.'; return; }
      const d = valeursDerivees(p);
      cible.textContent = `Dérivées : Blessures max ${d.blessuresMax} · Critiques max ${d.critiquesMax} · Initiative ${d.initiative} (p. 88).`;
    } catch { cible.textContent = ''; }
  }

  /** Après la suppression d'une fiche, son formulaire d'édition ouvert se ferme. */
  const fermerEditionSupprimee = (cible, id) => r => {
    if (r.change && ui.edition?.cible === cible && ui.edition.id === id) ui.edition = null;
  };

  function enregistrerProfil(form) {
    let donnees;
    try { donnees = lireFormulaireProfil(form); } catch (erreur) { return message(erreur.message, 'erreur'); }
    const id = ui.edition.id;
    const avant = idsDe('profils');
    const r = agir(id ? 'profil-modifie' : 'profil-cree', etat => ({ ...etat,
      reserve: id ? remplacerProfil(etat.reserve, id, donnees) : ajouterProfil(etat.reserve, donnees) }));
    if (r.change) { ui.edition = null; rendre(); montrerLigne('modifier-profil', id ?? idNeuf('profils', avant)); message(id ? 'Profil enregistré.' : 'Profil créé.'); }
  }

  function formulaireArme() {
    const enReserve = ui.edition.id ? lireEtat().reserve.armes[ui.edition.id] : null;
    const a = enReserve && completerArme(enReserve);
    // Une arme de mêlée neuve a une portée Immédiate (contact, p. 201-202) ; une arme de tir neuve, Moyenne.
    const porteeDefaut = a?.portee ?? (a?.type === 'tir' ? 'moyenne' : 'immediate');
    return `<form id="form-arme" class="formulaire" aria-label="${a ? `Modifier ${esc(a.nom)}` : 'Nouvelle arme'}">
      <h3>${a ? `Modifier ${esc(a.nom)}` : 'Nouvelle arme'}</h3>
      <div class="defile">
      <div class="champs">
        <label>Nom <input type="text" name="nom" required value="${esc(a?.nom)}"></label>
        <label>Type <select name="type">${TYPES_ARME.map(t => `<option value="${t}"${(a?.type ?? 'melee') === t ? ' selected' : ''}>${LIBELLE_TYPE_ARME[t]}</option>`).join('')}</select></label>
        <label>Spécialisation <input type="text" name="specialisation" value="${esc(a?.specialisation)}" placeholder="Mêlée (Une main), Tir (Pistolet)…"></label>
        <label>Dégâts de base <input type="number" min="0" name="degatsBase" value="${a?.degatsBase ?? 0}"></label>
        <label><input type="checkbox" name="ajouteBF"${a?.ajouteBF ? ' checked' : ''}> ajoute le bonus de F (p. 128)</label>
        <label>Portée <select name="portee">${PORTEES.map(p => `<option value="${p}"${porteeDefaut === p ? ' selected' : ''}>${LIBELLE_PORTEE[p]}</option>`).join('')}</select></label>
        <label>Chargeur <input type="number" min="1" name="chargeur" value="${a?.chargeur ?? ''}" placeholder="aucun"></label>
      </div>
      <label class="large">Traits, séparés par des virgules (« burst, penetrating 2, inflict sonne »)<textarea name="traits" rows="2">${esc(ecrireTraits(a?.traits))}</textarea></label>
      ${champsEffetsArme(a)}
      <label>Source <input type="text" name="source" value="${esc(a?.source)}" placeholder="Livre de base p. …"></label>
      </div>
      <p class="pied"><button type="submit" class="principal">${a ? 'Enregistrer' : 'Créer l’arme'}</button> <button type="button" data-action="fermer-formulaire">Annuler</button></p>
    </form>`;
  }

  function ligneArme(a) {
    return `<tr data-genre="${esc(a.type)}" data-cherche="${esc(rechercheDArme(a))}"><td><strong>${esc(a.nom)}</strong></td>
      <td><small>${LIBELLE_TYPE_ARME[a.type] ?? a.type}${a.specialisation ? ` · ${esc(a.specialisation)}` : ''} · dégâts ${a.degatsBase}${a.ajouteBF ? ' +BF' : ''} (p. 128) · portée ${LIBELLE_PORTEE[a.portee] ?? a.portee}${a.chargeur !== null ? ` · chargeur ${a.chargeur}` : ''}${a.traits?.length ? ` · ${esc(ecrireTraits(a.traits))}` : ''}${a.source ? ` · ${esc(a.source)}` : ''}</small></td>
      <td class="actions"><button type="button" data-action="modifier-arme" data-id="${esc(a.id)}">Modifier</button>
        <button type="button" data-action="supprimer-arme" data-id="${esc(a.id)}">Supprimer</button></td></tr>`;
  }

  function enregistrerArme(form) {
    const f = new FormData(form);
    const texte = k => String(f.get(k) ?? '').trim();
    const donnees = {
      nom: texte('nom'), type: texte('type'), specialisation: texte('specialisation'),
      degatsBase: f.get('degatsBase'), ajouteBF: f.get('ajouteBF') === 'on',
      portee: texte('portee'), chargeur: f.get('chargeur'), traits: lireTraits(f.get('traits')), source: texte('source'),
      ...lireEffetsArme(ui.edition.id ? completerArme(lireEtat().reserve.armes[ui.edition.id]) : null, texte('famille'), f.getAll('effets').map(String), texte('bizarrerie'))
    };
    const id = ui.edition.id;
    const avant = idsDe('armes');
    const r = agir(id ? 'arme-modifiee' : 'arme-creee', etat => ({ ...etat,
      reserve: id ? modifierArme(etat.reserve, id, donnees) : ajouterArme(etat.reserve, { ...donnees, id: idDepuisNom(donnees.nom, Object.keys(etat.reserve.armes)) }) }));
    if (r.change) { ui.edition = null; rendre(); montrerLigne('modifier-arme', id ?? idNeuf('armes', avant)); message(id ? 'Arme enregistrée.' : 'Arme créée.'); }
  }

  /** « La rencontre » : choisis, zones de départ (minimum 1), Supériorité initiale (p. 196), Surprise (p. 199), options de règles, composer, séance et repos. */
  function carteRencontre(enCours, optionsOuvertes) {
    const zones = zonesActuelles();
    const cles = Object.keys(LIBELLE_OPTION);
    return `<section class="carte" aria-labelledby="t-composer">
      <div class="titre-liste"><h2 id="t-composer">La rencontre</h2>
        <button type="button" data-action="ajouter-zone">Ajouter une zone</button></div>
      ${enCours ? '<p class="avis">Une rencontre est en cours : terminez-la ou abandonnez-la dans l’onglet Jouer avant d’en composer une autre.</p>' : ''}
      <div id="choisis" class="choisis"></div>
      <fieldset class="options-rencontre"><legend class="sr-only">Options de la rencontre</legend>
        <div id="liste-zones">${zones.map(z => `<p><label>Nom de la zone <input type="text" data-zone-nom="${esc(z.id)}" value="${esc(z.nom)}"></label>
          <button type="button" data-action="supprimer-zone" data-id="${esc(z.id)}"${zones.length <= 1 ? ' disabled' : ''} title="${zones.length <= 1 ? 'Au moins une zone est conservée' : 'Retirer cette zone'}">Retirer</button></p>`).join('')}</div>
        <div class="champs ligne-rencontre">
          <label>Supériorité initiale (0-3, p. 196) <input type="number" min="0" max="3" id="superiorite-initiale" value="${ui.superiorite ?? 0}"></label>
          <label>Surprise (p. 199) <select id="surprise">
            <option value=""${ui.surprise === '' ? ' selected' : ''}>aucune</option>
            <option value="pj"${ui.surprise === 'pj' ? ' selected' : ''}>Les PJ surprennent</option>
            <option value="ennemi"${ui.surprise === 'ennemi' ? ' selected' : ''}>L’ennemi surprend</option>
          </select></label>
        </div>
        <details class="options-regles"${optionsOuvertes ? ' open' : ''}><summary>Options de règles (p. 314, IGG p. 50/79-83 — éteintes par défaut) : <span data-resume-options>${resumeOptions(nombreOptionsActives(ui.options, cles), cles.length)}</span></summary>
          ${Object.entries(LIBELLE_OPTION).map(([cle, lib]) => `<label><input type="checkbox" id="opt-${cle}" data-option-regle="${cle}"${ui.options[cle] ? ' checked' : ''}> ${lib}</label>`).join('')}
        </details>
      </fieldset>
      <p class="barre">
        <button type="button" id="composer" class="principal" data-action="composer"${enCours ? ' disabled' : ''}>Composer la rencontre</button>
      </p>
      <p class="barre">
        <button type="button" data-action="nouvelle-seance" title="Chaque PJ retrouve le Destin dépensé, jamais le Destin brûlé (p. 220)">Nouvelle séance</button>
        <button type="button" data-action="repos-nuit" title="Chaque PJ retire son bonus d’Endurance en Blessures, une fois par jour (p. 219)"${enCours ? ' disabled' : ''}>Bonne nuit de repos</button>
        <button type="button" data-action="repos-journee" title="Journée sans effort : deux fois le bonus d’Endurance (p. 219)"${enCours ? ' disabled' : ''}>Journée entière de repos</button>
        <button type="button" data-action="fin-de-mission" title="Retire les effets d’activités qui durent jusqu’à la fin de la mission (p. 233-234)"${enCours ? ' disabled' : ''}>Fin de mission</button>
      </p>
    </section>`;
  }

  /** Place de chaque liste et du corps du formulaire, notée quand le MJ les fait défiler : une liste cachée (formulaire, autre onglet) la perd. */
  document.addEventListener('scroll', ev => {
    const zone = ev.target;
    if (zone.matches?.('.defile') && zone.clientHeight) ui.hauts[zone.dataset.liste ?? 'form'] = zone.scrollTop;
  }, true);

  const visible = el => Boolean(el && el.isConnected && el.getClientRects().length && !el.closest('[hidden]'));
  const premierVisible = (...candidats) => candidats.find(visible);

  /** Ce que le MJ a ouvert, pour lui rendre le focus à la fermeture du formulaire. */
  let retour = null;

  function rendrePreparer() {
    const { reserve, rencontre: r } = lireEtat();
    const panneau = $('#panneau-preparer');
    const groupe = kind => {
      const lignes = reserve.profils.filter(p => p.kind === kind).map(ligneProfil).join('');
      return lignes ? `<tbody data-groupe><tr class="groupe"><th colspan="4">${LIBELLE_KIND[kind]}</th></tr>${lignes}</tbody>` : '';
    };
    const armes = Object.values(reserve.armes).map(ligneArme).join('');
    const enCours = r !== null;
    // Un refus ou un changement d’onglet redessine Préparer. Garder les saisies de la même
    // édition tant que ni la fiche de départ ni les choix proposés n’ont changé.
    const cible = ui.edition?.cible ?? null;
    const modeleProfil = cible === 'profil' ? formulaireProfil(reserve) : '';
    const modeleArme = cible === 'arme' ? formulaireArme() : '';
    const modele = modeleProfil || modeleArme;
    const brouillon = modele && ui.edition.modele === modele ? $(`#form-${cible}`) : null;
    if (modele && !brouillon) ui.hauts.form = 0; // une édition neuve commence en haut
    if (modele) ui.edition.modele = modele;
    const avaitFormulaire = Boolean(panneau.querySelector('[data-edition]'));
    const optionsOuvertes = panneau.querySelector('details.options-regles')?.open ?? false;
    // Le formulaire de profil prend la place de la Réserve, celui d'arme celle des Armes ; la liste remplacée reste dans la page, cachée.
    panneau.innerHTML = `
      ${modeleProfil ? `<section class="carte pleine" data-edition>${modeleProfil}</section>` : ''}
      <section class="carte pleine" aria-labelledby="t-reserve"${modeleProfil ? ' hidden' : ''}>
        <div class="titre-liste"><h2 id="t-reserve">Réserve de profils</h2>
          ${filtresHtml('profils', { libelle: 'Chercher un profil', genres: GENRES_PROFILS, actif: ui.filtres.profils })}
          <button type="button" data-action="nouveau-profil">Nouveau profil</button></div>
        <div class="defile" data-liste="profils"><table><thead class="sr-only"><tr><th>Rencontre</th><th>Profil</th><th>Valeurs</th><th>Actions</th></tr></thead>
          ${groupe('PJ')}${groupe('PNJ')}</table>
          ${reserve.profils.length ? '' : '<p>La réserve est vide : créez un profil.</p>'}</div>
      </section>
      <div class="colonne">
        ${carteRencontre(enCours, optionsOuvertes)}
        ${modeleArme ? `<section class="carte pleine" data-edition>${modeleArme}</section>` : ''}
        <section class="carte pleine" aria-labelledby="t-armes"${modeleArme ? ' hidden' : ''}>
          <div class="titre-liste"><h2 id="t-armes">Armes</h2>
            ${filtresHtml('armes', { libelle: 'Chercher une arme', genres: GENRES_ARMES, actif: ui.filtres.armes })}
            <button type="button" data-action="nouvelle-arme">Nouvelle arme</button></div>
          <div class="defile" data-liste="armes"><table><tbody>${armes}</tbody></table></div>
        </section>
      </div>`;
    if (brouillon) {
      if (cible === 'profil') {
        // Conserver les saisies, mais reprendre le type verrouillé de la fiche.
        const type = brouillon.querySelector('[name="kind"]');
        if (type?.readOnly) type.value = type.defaultValue;
      }
      const neuf = $(`#form-${cible}`);
      neuf.after(brouillon);
      neuf.remove();
    }
    majChoisis();
    for (const liste of ['profils', 'armes']) {
      appliquerFiltre(panneau, liste, ui.filtres[liste]);
      panneau.querySelector(`[data-liste="${liste}"]`).scrollTop = ui.hauts[liste] ?? 0;
    }
    const corps = panneau.querySelector('[data-edition] .defile');
    if (corps) corps.scrollTop = ui.hauts.form ?? 0;
    ajouterBoutonsLancer(panneau); // tirage d'une lame démoniaque (IPG p. 80)
    majDerives();
    // Le formulaire fermé emportait le focus : il revient à ce qui l'avait ouvert, ou au bouton « Nouveau… » (un élément visible).
    const actif = document.activeElement;
    if (avaitFormulaire && !modele && ui.onglet === 'preparer' && (!actif || actif === document.body || !visible(actif))) {
      const o = retour;
      const ouvreur = o?.id ? panneau.querySelector(`[data-action="${o.action}"][data-id="${CSS.escape(o.id)}"]`) : null;
      premierVisible(ouvreur, panneau.querySelector(`[data-action="${o?.vide ?? 'nouveau-profil'}"]`))?.focus();
    }
  }

  function majChoisis() {
    const zone = $('#choisis');
    if (zone) zone.innerHTML = choisisHtml(lireEtat().reserve.profils, ui.compo, zonesActuelles());
  }

  function majResume() {
    const cles = Object.keys(LIBELLE_OPTION);
    const zone = $('[data-resume-options]');
    if (zone) zone.textContent = resumeOptions(nombreOptionsActives(ui.options, cles), cles.length);
  }

  /** Ce qui vient d'être enregistré reste à l'écran : la recherche s'efface si la ligne n'y répond plus, et la liste défile jusqu'à elle. */
  function montrerLigne(action, id) {
    const bouton = $(`#panneau-preparer [data-action="${action}"][data-id="${CSS.escape(id)}"]`);
    const ligne = bouton?.closest('[data-cherche]');
    if (!ligne) return;
    const zone = ligne.closest('.defile');
    const liste = zone.dataset.liste;
    if (ligne.hidden) {
      filtrer(liste, { texte: '', genre: '' });
      $(`[data-filtre-texte="${liste}"]`).value = '';
    }
    const l = ligne.getBoundingClientRect(), z = zone.getBoundingClientRect();
    if (l.top < z.top || l.bottom > z.bottom) zone.scrollTop += l.top - z.top - (z.height - l.height) / 2;
    bouton.focus();
  }

  /** Le curseur dans le nom : le MJ écrit tout de suite, et le formulaire est à l'écran même là où la page défile (téléphone). */
  function ouvrirFormulaire(cible, id) {
    retour = { action: cible === 'profil' ? 'modifier-profil' : 'modifier-arme', id, vide: cible === 'profil' ? 'nouveau-profil' : 'nouvelle-arme' };
    ui.edition = { cible, id };
    rendre();
    $(`#form-${cible} [name="nom"]`)?.focus();
  }

  const idsDe = liste => (liste === 'armes' ? Object.keys(lireEtat().reserve.armes) : lireEtat().reserve.profils.map(p => p.id));
  const idNeuf = (liste, avant) => idsDe(liste).find(id => !avant.includes(id));

  function filtrer(liste, changement) {
    Object.assign(ui.filtres[liste], changement);
    appliquerFiltre($('#panneau-preparer'), liste, ui.filtres[liste]);
    $(`[data-liste="${liste}"]`).scrollTop = 0;
    ui.hauts[liste] = 0;
  }

  /** Gestes propres à Préparer ; rend vrai si le clic était pour cet écran. */
  function clic(b) {
    if (b.dataset.filtreGenre) { filtrer(b.dataset.filtreGenre, { genre: b.dataset.valeur }); return true; }
    if (b.dataset.retirerCompo) {
      const id = b.dataset.retirerCompo;
      ui.compo[id] = { ...ui.compo[id], n: 0 };
      const champ = $(`#panneau-preparer [data-compo="${CSS.escape(id)}"]`);
      if (champ?.type === 'checkbox') champ.checked = false;
      else if (champ) champ.value = '0';
      const rang = [...document.querySelectorAll('[data-retirer-compo]')].indexOf(b);
      majChoisis();
      // Au clavier, le focus passe au voisin au lieu de repartir du haut de la page.
      const restants = [...document.querySelectorAll('[data-retirer-compo]')];
      premierVisible(restants[rang], restants.at(-1), $('#composer:not(:disabled)'), $('[data-filtre-texte="profils"]'), $('[data-action="ajouter-zone"]'))?.focus();
      return true;
    }
    switch (b.dataset.action) {
      case 'nouveau-profil': ouvrirFormulaire('profil', null); return true;
      case 'modifier-profil': ouvrirFormulaire('profil', b.dataset.id); return true;
      case 'nouvelle-arme': ouvrirFormulaire('arme', null); return true;
      case 'modifier-arme': ouvrirFormulaire('arme', b.dataset.id); return true;
      default: return false;
    }
  }

  /** Saisie dans une barre de recherche : rend vrai si elle était pour cet écran. */
  function saisie(el) {
    if (!el.dataset?.filtreTexte) return false;
    filtrer(el.dataset.filtreTexte, { texte: el.value });
    return true;
  }

  function composer() {
    const zones = zonesActuelles();
    const superioriteInitiale = Number($('#superiorite-initiale').value) || 0; // plafonnée par le moteur (p. 196)
    const surpriseBrute = $('#surprise').value;
    const surprise = surpriseBrute === 'pj' || surpriseBrute === 'ennemi' ? surpriseBrute : null; // p. 199
    const entrees = [];
    for (const p of lireEtat().reserve.profils) {
      const c = ui.compo[p.id] ?? { n: 0, zoneId: null };
      const zoneId = c.zoneId || zones[0].id;
      if (p.kind === 'PJ') { if (c.n) entrees.push({ id: p.id, zoneId }); continue; }
      for (let i = 0; i < c.n; i++) entrees.push({ id: p.id, zoneId });
    }
    const r = agir('composition', etat => ({ ...etat, rencontre: R.composerRencontre(completerReserve(etat.reserve), entrees, { zones, superioriteInitiale, surprise, optionsRegles: { ...ui.options } }) }));
    if (r.change) { ui.onglet = 'jouer'; rendre(); message('Rencontre composée.'); }
  }

  return { zonesActuelles, rendrePreparer, composer, enregistrerProfil, enregistrerArme, majDerives, fermerEditionSupprimee, clic, saisie, majChoisis, majResume };
}
