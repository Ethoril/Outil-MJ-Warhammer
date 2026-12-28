/**
 * Interface de l’écran Préparer de Cthulhu : réserve (investigateurs, PNJ, créatures, armes), formulaires, composition de la
 * rencontre. Critères et sélection sans DOM : `ecran-preparer.js`.
 */
import { participantCamp } from '../js/core/participant-camp.js';
import { esc } from '../js/ui/socle-jeu.js';
import { filtresHtml, appliquerFiltre } from '../js/ui/socle-ecran.js';
import {
  investigateurChoisi, GENRES_PROFILS, GENRES_ARMES, choisisHtml, composerSelection, supprimerProfilDeSeance
} from './ecran-preparer.js';
import { NATURES } from './regles.js';
import { validerEntier } from './saisie-des.js';
import {
  valeursDerivees, trouverProfil, CARACS, DEGATS_MINIMAUX, MECANISMES, ALIMENTATIONS, ecrireTranches, normaliserProfil,
  ajouterProfil, lireTranches, modifierArme, ajouterArme, idDepuisNom, supprimerArme, fixerPmReserve, recupererPmReserve,
  nouvelleJournee
} from './profils.js';
import { LISTE_SORTS } from './sorts.js';
import { CREATURES_DEPART } from './donnees-depart.js';
import { EFFETS_AU_CHOIX } from './effets-carte.js';
import { ecrireCompetences, lireCompetences, remplacerProfil, corrigerSuivi } from './seance.js';
import { ETAT, pluriel, $ } from './ui-commun.js';

const SOURCES = Object.fromEntries(CREATURES_DEPART.map(c => [c.id, c.source]));
const LIBELLE_KIND = { PJ: 'Investigateurs', PNJ: 'PNJ', CREATURE: 'Créatures' };
const LIBELLE_CAMP = { pj: 'investigateurs', ennemi: 'adversaires', neutre: 'neutre' };

/**
 * `ui` : état d'affichage de la page (édition, composition, filtres) ; `lireEtat()` : état de la séance ; le reste vient du socle.
 */
export function creerPreparer({ ui, lireEtat, rencontre, message, agir, rendre, confirmer, bloquerSaisie }) {
  const pmActuelReserve = p => {
    const d = valeursDerivees(p);
    return p.kind === 'PJ' && p.suivi && Number.isFinite(p.suivi.pm) ? p.suivi.pm : d.pm;
  };

  function etatDuSuivi(p) {
    const s = p.suivi;
    if (!s) return '<small>neuf</small>';
    const d = valeursDerivees(p);
    const pm = Number.isFinite(s.pm) ? s.pm : d.pm;
    return `<small>PV ${s.pv}/${d.pvMax}${s.blessureGrave ? ' (blessure grave)' : ''} · PM ${pm}/${d.pm} · SAN ${s.san} · Chance ${s.chance}${s.folie ? ` · folie ${esc(s.folie)}` : ''}${s.etat !== 'actif' ? ` · ${ETAT[s.etat]}` : ''}</small>`;
  }

  /** Le Gardien corrige ce que l'investigateur garde entre deux rencontres ; pendant la sienne, c'est elle qui fait foi. */
  function correctionDuSuivi(p) {
    const s = p.suivi;
    if (!s || rencontre()?.participants.some(x => x.profilId === p.id)) return '';
    const d = valeursDerivees(p);
    const pm = Number.isFinite(s.pm) ? s.pm : d.pm;
    const options = (liste, choisi) => liste.map(([v, nom]) => `<option value="${v}"${v === choisi ? ' selected' : ''}>${nom}</option>`).join('');
    return `<details class="corriger-suivi"><summary>Corriger l’état de ${esc(p.nom)}</summary>
      <label>PV <input type="number" min="0" max="${d.pvMax}" data-suivi="pv" value="${s.pv}"></label>
      <label>PM <input type="number" min="0" data-suivi="pm" value="${pm}" title="Surplus au-dessus du maximum (${d.pm}) permis — Gardien p. 163"></label>
      <label>Chance <input type="number" min="0" max="99" data-suivi="chance" value="${s.chance ?? ''}"></label>
      <label>État <select data-suivi="etat">${options(Object.keys(ETAT).map(k => [k, ETAT[k]]), s.etat)}</select></label>
      <label>Folie <select data-suivi="folie">${options([['', 'aucune'], ['temporaire', 'temporaire'], ['persistante', 'persistante'], ['permanente', 'permanente']], s.folie ?? '')}</select></label>
      <label><input type="checkbox" data-suivi="blessureGrave"${s.blessureGrave ? ' checked' : ''}> blessure grave</label>
      <button type="button" data-action="corriger-suivi" data-id="${esc(p.id)}">Enregistrer l’état</button></details>`;
  }

  function ligneProfil(p) {
    const d = valeursDerivees(p);
    const pmActuel = pmActuelReserve(p);
    const enRencontre = Boolean(rencontre()?.participants.some(x => x.profilId === p.id));
    const c = ui.compo[p.id] ?? { n: 0, cachee: p.cachee };
    const source = SOURCES[p.id];
    const compo = p.kind === 'PJ'
      ? `<label title="Dans la rencontre"><input type="checkbox" data-compo="${esc(p.id)}"${c.n ? ' checked' : ''}> présent</label>`
      : `<label>× <input type="number" min="0" max="9" value="${c.n}" data-compo="${esc(p.id)}" aria-label="Nombre de ${esc(p.nom)} dans la rencontre"></label>
         <label title="Cachée au départ"><input type="checkbox" data-cachee="${esc(p.id)}"${c.cachee ? ' checked' : ''}> cachée</label>`;
    const reglagePm = p.kind === 'PJ' && !enRencontre
      ? `<span class="reglage-pm-reserve"><label>PM <input type="number" min="0" data-reserve-pm="${esc(p.id)}" value="${pmActuel}" class="pm-inline" aria-label="Points de magie de ${esc(p.nom)}"></label> <button type="button" data-action="fixer-pm-reserve" data-id="${esc(p.id)}" title="Fixer les PM (surplus au-dessus du maximum autorisé, Gardien p. 163)">Fixer PM</button></span>`
      : '';
    const valeurs = `PV ${d.pvMax} · PM ${pmActuel}/${d.pm} · DEX ${p.carac.DEX} · MVT ${d.mvt}${p.armure ? ` · armure ${p.armure}` : ''}${p.attaquesParRound > 1 ? ` · ${p.attaquesParRound} attaques/round` : ''}${p.coutSan ? ` · SAN ${esc(p.coutSan)}` : ''}${p.sorts?.length ? ` · ${p.sorts.length} sort(s) connu(s)` : ''}`;
    return `<tr class="camp-${participantCamp({ camp: p.camp, kind: p.kind })}" data-profil="${esc(p.id)}" data-genre="${esc(p.kind)}" data-cherche="${esc(`${p.nom} ${source?.livre ?? ''}`)}">
      <td class="compo">${compo}</td>
      <td><strong>${esc(p.nom)}</strong>${source ? `<br><small>${esc(source.livre)} p. ${esc(source.pages.at(-1))}</small>` : ''}${p.kind === 'PJ' ? `<br>${etatDuSuivi(p)}${reglagePm ? `<br>${reglagePm}` : ''}${correctionDuSuivi(p)}` : ''}</td>
      <td><small>${valeurs}</small></td>
      <td class="actions"><button type="button" data-action="modifier-profil" data-id="${esc(p.id)}">Modifier</button>
        <button type="button" data-action="supprimer-profil" data-id="${esc(p.id)}">Supprimer</button></td>
    </tr>`;
  }

  /** Armes rangées par catégorie (Table XVII, Gardien p. 405-407), dans l'ordre de première apparition ; sans catégorie : « Autres armes », en dernier. */
  function groupesDArmes(armes) {
    const groupes = new Map();
    for (const a of armes) {
      const c = a.categorie || 'Autres armes';
      if (!groupes.has(c)) groupes.set(c, []);
      groupes.get(c).push(a);
    }
    const autres = groupes.get('Autres armes');
    groupes.delete('Autres armes');
    return [...groupes, ...(autres ? [['Autres armes', autres]] : [])];
  }

  const optionsArmes = (reserve, type, choisie, vide) => {
    const option = a => `<option value="${esc(a.id)}"${a.id === choisie ? ' selected' : ''}>${esc(a.nom)}</option>`;
    const groupes = groupesDArmes(Object.values(reserve.armes).filter(a => a.type === type));
    return `<option value="">${vide}</option>` + (groupes.length === 1 ? groupes[0][1].map(option).join('')
      : groupes.map(([c, liste]) => `<optgroup label="${esc(c)}">${liste.map(option).join('')}</optgroup>`).join(''));
  };

  function formulaireProfil(reserve) {
    const p = ui.edition.id ? trouverProfil(reserve, ui.edition.id) : null;
    const nombre = (nom, valeur, extra = '') => `<label>${nom} <input type="number" min="0" max="999" name="carac-${nom}" value="${valeur ?? ''}" ${extra}></label>`;
    return `<form id="form-profil" class="formulaire" aria-label="${p ? `Modifier ${esc(p.nom)}` : 'Nouveau profil'}">
      <h3>${p ? `Modifier ${esc(p.nom)}` : 'Nouveau profil'}</h3>
      <div class="defile">
      <div class="champs">
        <label>Nom <input type="text" name="nom" required value="${esc(p?.nom)}"></label>
        <label>Type <select name="kind">${['PJ', 'PNJ', 'CREATURE'].map(k => `<option value="${k}"${(p?.kind ?? 'PJ') === k ? ' selected' : ''}>${{ PJ: 'Investigateur', PNJ: 'PNJ', CREATURE: 'Créature' }[k]}</option>`).join('')}</select></label>
        <label>Camp <select name="camp">${['pj', 'ennemi', 'neutre'].map(k => `<option value="${k}"${(p?.camp ?? 'pj') === k ? ' selected' : ''}>${LIBELLE_CAMP[k]}</option>`).join('')}</select></label>
      </div>
      <fieldset><legend>Caractéristiques</legend>${CARACS.map(c => nombre(c, p ? p.carac[c] : '')).join('')}
        <label>Chance (investigateur) <input type="number" min="0" max="999" name="chance" value="${p?.chance ?? ''}"></label></fieldset>
      <p id="derives" class="derives" aria-live="polite"></p>
      <label class="large">Compétences, une par ligne (« Esquive 40 »)<textarea name="competences" rows="5">${esc(ecrireCompetences(p?.competences))}</textarea></label>
      <div class="champs">
        <label>Arme de mêlée <select name="armeMelee">${optionsArmes(reserve, 'melee', p ? p.armeMelee : 'poing', 'aucune')}</select></label>
        <label>Arme à feu <select name="armeTir">${optionsArmes(reserve, 'feu', p?.armeTir, 'aucune')}</select></label>
        <label>Attaques par round <input type="number" min="1" max="20" name="attaquesParRound" value="${p?.attaquesParRound ?? 1}"></label>
        <label>Armure <input type="number" min="0" max="99" name="armure" value="${p?.armure ?? 0}"></label>
        <label>Coût de SAN (1/1D6) <input type="text" name="coutSan" value="${esc(p?.coutSan)}" placeholder="aucun"></label>
        <label>MVT (sinon calculé) <input type="number" min="0" max="99" name="mvt" value="${p?.mvt ?? ''}"></label>
        <label>Image (maps/tokens/…) <input type="text" name="image" value="${esc(p?.image)}"></label>
      </div>
      <div class="champs">
        <label><input type="checkbox" name="reductionFeu"${p?.reductionFeu ? ' checked' : ''}> moitié des dégâts des armes à feu</label>
        <label><input type="checkbox" name="reductionPerforantes"${p?.reductionPerforantes ? ' checked' : ''}> moitié des dégâts des armes perforantes</label>
        <label>Dégâts minimaux des <select name="degatsMinimaux"><option value="">aucune arme</option>${Object.entries(DEGATS_MINIMAUX).map(([id, nom]) => `<option value="${id}"${p?.degatsMinimaux === id ? ' selected' : ''}>${esc(nom)}</option>`).join('')}</select></label>
        <label><input type="checkbox" name="armeFeuPrete"${p?.armeFeuPrete ? ' checked' : ''}> arme à feu déjà en main</label>
        <label><input type="checkbox" name="cachee"${p?.cachee ? ' checked' : ''}> cachée au départ</label>
      </div>
      <div class="champs">
        <label><input type="checkbox" name="immunise"${p?.immuniteSauf ? ' checked' : ''}> immunisé contre toute arme, sauf :</label>
        ${Object.entries(NATURES).map(([id, nom]) => `<label><input type="checkbox" name="immunite-${id}"${(p?.immuniteSauf ?? []).includes(id) ? ' checked' : ''}> ${esc(nom)}</label>`).join(' ')}
        <label>Régénération (PV par round) <input type="number" min="0" max="99" name="regeneration" value="${p?.regeneration || ''}"></label>
        <label><input type="checkbox" name="mortParArgent"${p?.mortParArgent ? ' checked' : ''}> l’argent le tue (moitié de ses PV en un round) et ne se régénère pas</label>
      </div>
      ${(() => {
        const connus = new Set(p?.sorts ?? []);
        const maitrises = new Set([...(p?.sortsMaitrises ?? []), ...(p?.suivi?.sortsMaitrises ?? [])]);
        const idsCat = new Set(LISTE_SORTS.map(s => s.id));
        const autresMaitrises = [...maitrises].filter(id => !idsCat.has(id));
        return `<details class="sorts-profil"${connus.size || maitrises.size ? ' open' : ''}><summary>Sorts connus et maîtrisés (facultatif ; vide = tout le catalogue)</summary>
          <fieldset><legend>Sorts connus (laisser tout décoché pour proposer tout le catalogue)</legend><div class="sorts-grille">${LISTE_SORTS.map(s => `<label><input type="checkbox" name="sort-connu-${esc(s.id)}"${connus.has(s.id) ? ' checked' : ''}> ${esc(s.nom)} <small>(p. ${s.page})</small></label>`).join('')}</div></fieldset>
          <fieldset><legend>Sorts déjà maîtrisés (pas de test majeur de POU au premier lancement)</legend><div class="sorts-grille">${LISTE_SORTS.map(s => `<label><input type="checkbox" name="sort-maitrise-${esc(s.id)}"${maitrises.has(s.id) ? ' checked' : ''}> ${esc(s.nom)}</label>`).join('')}</div>
            <label class="large">Autres sorts maîtrisés (sorts libres, identifiants séparés par des virgules)<input type="text" name="sortsMaitrisesLibres" value="${esc(autresMaitrises.join(', '))}"></label></fieldset></details>`;
      })()}
      <label class="large">Notes <textarea name="notes" rows="2">${esc(p?.notes)}</textarea></label>
      </div>
      <p class="pied"><button type="submit" class="principal">${p ? 'Enregistrer' : 'Créer le profil'}</button> <button type="button" data-action="fermer-formulaire">Annuler</button></p>
    </form>`;
  }

  function formulaireArme() {
    const reserve = lireEtat().reserve;
    const a = ui.edition.id ? reserve.armes[ui.edition.id] : null;
    return `<form id="form-arme" class="formulaire" aria-label="${a ? `Modifier ${esc(a.nom)}` : 'Nouvelle arme'}">
      <h3>${a ? `Modifier ${esc(a.nom)}` : 'Nouvelle arme'}</h3>
      <div class="defile">
      <div class="champs">
        <label>Nom <input type="text" name="nom" required value="${esc(a?.nom)}"></label>
        <label>Compétence <input type="text" name="competence" required value="${esc(a?.competence ?? 'Corps à corps')}"></label>
        <label>Dégâts (1D6+2) <input type="text" name="des" value="${esc(a?.des)}"></label>
        <label>Type <select name="type"><option value="melee"${(a?.type ?? 'melee') === 'melee' ? ' selected' : ''}>mêlée</option><option value="feu"${a?.type === 'feu' ? ' selected' : ''}>arme à feu</option></select></label>
        <label>Portée de base (m, arme à feu) <input type="number" min="0" step="0.5" name="portee" value="${a?.portee ?? ''}"></label>
        <label>Capacité (coups, arme à feu) <input type="number" min="0" name="capacite" value="${a?.capacite ?? ''}"></label>
        <label title="Jet d’attaque au seuil ou plus : le tir ne part pas (Gardien p. 102 et 404)">Panne (seuil ; vide : aucune) <input type="number" min="1" max="100" name="panne" value="${a?.panne ?? ''}"></label>
        <label>En cas de panne <select name="mecanisme"><option value="">au Gardien de choisir (mécanisme non rangé)</option>${Object.entries(MECANISMES).map(([id, nom]) => `<option value="${id}"${a?.mecanisme === id ? ' selected' : ''}>${esc(nom)}</option>`).join('')}</select></label>
        <label>Effet sur la carte <select name="effet"><option value="">selon l’arme</option>${Object.entries(EFFETS_AU_CHOIX).map(([id, nom]) => `<option value="${id}"${a?.effet === id ? ' selected' : ''}>${esc(nom)}</option>`).join('')}</select></label>
      </div>
      <div class="champs">
        <label><input type="checkbox" name="empalante"${a?.empalante ? ' checked' : ''}> empalante (perforante)</label>
        <label><input type="checkbox" name="aImpact"${a?.aImpact ? ' checked' : ''}> ajoute l’Impact</label>
        <label title="« Imp/2 » de la Table XVII (Gardien p. 405) : moitié de l’Impact, arrondie vers zéro par l’outil"><input type="checkbox" name="impactMoitie"${a?.impactMoitie ? ' checked' : ''}> moitié de l’Impact seulement</label>
        <label>Catégorie (range le choix d’arme) <input type="text" name="categorie" value="${esc(a?.categorie ?? '')}"></label>
      </div>
      <label class="large">Notes <textarea name="notes" rows="2">${esc(a?.notes ?? '')}</textarea></label>
      <fieldset><legend>Nature (feu, argent…)</legend>${Object.entries(NATURES).map(([id, nom]) => `<label><input type="checkbox" name="nature-${id}"${(a?.natures ?? []).includes(id) ? ' checked' : ''}> ${esc(nom)}</label>`).join(' ')}</fieldset>
      <details${a && (a.ignoreProtection || a.usagesParRound || a.parCharge || a.fonte || a.parTranche || a.rechargeComplete || a.tirSansRecharge || a.rechargeRounds || a.alimentation || a.tranches || a.ballePleine || a.rayon || a.enflamme || a.etourdit || Number.isFinite(a.carrureMax) || a.surPlace || a.tirsMax || a.tirsSansMalus || a.rafale || a.auto || a.competenceAuto) ? ' open' : ''}><summary>Règles particulières</summary>
        <div class="champs">
          <label><input type="checkbox" name="ignoreProtection"${a?.ignoreProtection ? ' checked' : ''}> ignore la protection de la cible</label>
          <label>Usages par round (vide : sans limite) <input type="number" min="1" max="20" name="usagesParRound" value="${a?.usagesParRound ?? ''}"></label>
          <label title="Rayon nominal d’une explosion en mètres (Gardien p. 404)">Rayon d’explosion (m) <input type="number" min="0" step="0.5" name="rayon" value="${a?.rayon ?? ''}"></label>
          <label title="« Feu » (Gardien p. 404) : test de Chance ou la cible prend feu"><input type="checkbox" name="enflamme"${a?.enflamme ? ' checked' : ''}> met le feu (« Feu »)</label>
          <label title="« Étourd. » (Gardien p. 404) : la cible n’agit plus pendant 1D6 rounds"><input type="checkbox" name="etourdit"${a?.etourdit ? ' checked' : ''}> étourdit (« Étourd. »)</label>
          <label title="Sans effet au-delà de cette carrure (note 2, p. 408) : vide si sans limite">Carrure maximale <input type="number" min="-2" max="99" name="carrureMax" value="${Number.isFinite(a?.carrureMax) ? a.carrureMax : ''}"></label>
          <label title="Engin posé, sans jet d’attaque : se déclenche par « Faire exploser » (Gardien p. 404)"><input type="checkbox" name="surPlace"${a?.surPlace ? ' checked' : ''}> engin posé (« Sur place »)</label>
        </div>
        <div class="champs"><small>Arme à feu :</small>
          <label><input type="checkbox" name="parCharge"${a?.parCharge ? ' checked' : ''}> charges au choix (dégâts par charge)</label>
          <label><input type="checkbox" name="rechargeComplete"${a?.rechargeComplete ? ' checked' : ''}> rechargée en entier en un round</label>
          <label><input type="checkbox" name="tirSansRecharge"${a?.tirSansRecharge ? ' checked' : ''}> un tir par round, sans recharge (arc)</label>
          <label>Fonte au-delà de (charges) <input type="number" min="0" max="999" name="fonteAuDela" value="${a?.fonte?.auDela ?? ''}"></label>
          <label>% par charge en plus <input type="number" min="1" max="100" name="fonteRisque" value="${a?.fonte?.risque ?? ''}"></label>
          <label>Par tranche de portée : dés malus <input type="number" min="0" max="9" name="trancheMalus" value="${a?.parTranche?.malus ?? ''}"></label>
          <label>et dégâts en moins <input type="number" min="0" max="99" name="trancheDegats" value="${a?.parTranche?.degats ?? ''}"></label>
          <label>Rounds pour charger (cadence 1/2 : 1, 1/3 : 2 — Gardien p. 404) <input type="number" min="1" max="9" name="rechargeRounds" value="${a?.rechargeRounds ?? ''}"></label>
          <label>Alimentation <select name="alimentation"><option value="">balles, chargeur ou barillet</option>${Object.entries(ALIMENTATIONS).map(([id, nom]) => `<option value="${id}"${a?.alimentation === id ? ' selected' : ''}>${esc(nom)}</option>`).join('')}</select></label>
        </div>
        <div class="champs"><small>Cadence (Gardien p. 100-101 et 404) :</small>
          <label title="Cadence « 1 (N) » : jusqu’à N tirs annoncés dans le round, un test par tir ; vide : un tir">Tirs par round au coup par coup <input type="number" min="2" max="20" name="tirsMax" value="${a?.tirsMax ?? ''}"></label>
          <label title="Cadence « 2 » : deux tirs dans le round, sans dé malus (Gardien p. 404)"><input type="checkbox" name="tirsSansMalus"${a?.tirsSansMalus ? ' checked' : ''}> tirs multiples sans dé malus</label>
          <label title="Une salve de 2 ou 3 balles, un seul test (Gardien p. 101)">Rafale <select name="rafale"><option value="">aucune</option>${[2, 3].map(n => `<option value="${n}"${a?.rafale === n ? ' selected' : ''}>${n} balles</option>`).join('')}</select></label>
          <label title="Salves de 3 balles au moins, jusqu’au dixième de la compétence (Gardien p. 101-102)"><input type="checkbox" name="auto"${a?.auto ? ' checked' : ''}> tir automatique</label>
          <label title="Pas de coup par coup : chaque tir passe par une annonce en automatique"><input type="checkbox" name="autoSeul"${a?.autoSeul ? ' checked' : ''}> automatique seulement</label>
          <label title="Vide : la compétence de l’arme ; « Mitraillettes » pour un fusil d’assaut (note 8, p. 408)">Compétence de la rafale et de l’automatique <input type="text" name="competenceAuto" value="${esc(a?.competenceAuto ?? '')}"></label>
        </div>
        <div class="champs"><small>Fusil de chasse (Gardien p. 406) :</small>
          <label title="portée:dés[:dégâts d’une réussite extrême], de la plus courte à la plus longue">Tranches (10:4D6:24 / 20:2D6 / 50:1D6) <input type="text" name="tranches" value="${esc(ecrireTranches(a?.tranches))}"></label>
          <label>Balles pleines : dégâts <input type="text" name="balleDes" value="${esc(a?.ballePleine?.des ?? '')}"></label>
          <label>et portée (m) <input type="number" min="0" name="ballePortee" value="${a?.ballePleine?.portee ?? ''}"></label>
        </div></details>
      </div>
      <p class="pied"><button type="submit" class="principal">${a ? 'Enregistrer' : 'Créer l’arme'}</button> <button type="button" data-action="fermer-formulaire">Annuler</button></p>
    </form>`;
  }

  const boutonEnquete = '<button type="button" class="principal" data-action="enquete">Commencer une scène d’enquête</button>';

  function majBoutonsEnquete() {
    const { rencontre: r, reserve } = lireEtat();
    const motif = r ? 'Une rencontre est déjà en cours.' : !investigateurChoisi(reserve, ui.compo)
      ? 'Sélectionnez au moins un investigateur.' : '';
    for (const b of document.querySelectorAll('[data-action="enquete"]')) {
      b.disabled = Boolean(motif);
      b.title = motif || 'Tests, oppositions et SAN sans commencer de round';
    }
  }

  /** Place de chaque longue liste, notée quand le MJ la fait défiler : une liste cachée (formulaire, autre onglet) la perd. */
  const hautsListes = new Map();
  document.addEventListener('scroll', ev => {
    const liste = ev.target.dataset?.liste;
    if (liste && ev.target.clientHeight) hautsListes.set(liste, ev.target.scrollTop);
  }, true);

  function rendrePreparer() {
    const { reserve, rencontre: r } = lireEtat();
    const groupe = kind => {
      const lignes = reserve.profils.filter(p => p.kind === kind).map(ligneProfil).join('');
      return lignes ? `<tbody data-groupe><tr class="groupe"><th colspan="4">${LIBELLE_KIND[kind]}</th></tr>${lignes}</tbody>` : '';
    };
    const porteeArme = a => (a.portee > 0 ? `${a.portee} m` : a.porteeTexte || (a.surPlace ? 'Sur place' : null));
    const ligneArme = a => `<tr data-genre="${esc(a.type)}" data-cherche="${esc(`${a.nom} ${a.competence} ${a.categorie ?? ''}`)}"><td><strong>${esc(a.nom)}</strong></td>
      <td><small>${esc(a.competence)} · ${esc(a.tranches ? a.tranches.map(t => `${t.des} à ${t.portee} m`).join(' / ') : (a.des || (a.etourdit ? 'Étourd. (aucun dégât)' : '')))}${a.aImpact ? (a.impactMoitie ? ' + Impact ÷ 2' : ' + Impact') : ''}${a.empalante ? ' · empalante' : ''}${a.natures?.length ? ` · ${esc(a.natures.map(n => NATURES[n] ?? n).join(', '))}` : ''}${a.ignoreProtection ? ' · ignore la protection' : ''}${a.type === 'feu' ? `${porteeArme(a) ? ` · portée ${esc(porteeArme(a))}` : ''} · ${pluriel(a.capacite, a.parCharge ? 'charge' : 'coup')}` : ''}${a.usagesParRound ? ` · ${a.usagesParRound} fois par round` : ''}${a.panne ? ` · panne ${a.panne}` : ''}${a.rechargeRounds ? ` · ${pluriel(a.rechargeRounds, 'round')} pour charger` : ''}${a.notes ? `<br>${esc(a.notes)}` : ''}</small></td>
      <td class="actions"><button type="button" data-action="modifier-arme" data-id="${esc(a.id)}">Modifier</button>
        <button type="button" data-action="supprimer-arme" data-id="${esc(a.id)}">Supprimer</button></td></tr>`;
    const armes = groupesDArmes(Object.values(reserve.armes)).map(([categorie, liste]) =>
      `<tbody data-groupe><tr class="groupe"><th colspan="3">${esc(categorie)}</th></tr>${liste.map(ligneArme).join('')}</tbody>`).join('');
    const enCours = r !== null;
    // Un refus ou un changement d'onglet redessine Préparer : garder les saisies du même
    // formulaire tant que ni la fiche de départ ni les choix proposés n'ont changé.
    const cible = ui.edition?.cible ?? null;
    const modele = cible === 'profil' ? formulaireProfil(reserve) : cible === 'arme' ? formulaireArme() : '';
    const brouillon = modele && ui.edition.modele === modele ? $(`#form-${cible}`) : null;
    const hautBrouillon = brouillon?.querySelector('.defile').scrollTop ?? 0;
    if (modele) ui.edition.modele = modele;
    const panneau = $('#panneau-preparer');
    panneau.innerHTML = `
      <section class="carte pleine" aria-labelledby="t-reserve">
        <div class="titre-liste"><h2 id="t-reserve">Réserve</h2>
          ${filtresHtml('profils', { libelle: 'Chercher un profil', genres: GENRES_PROFILS, actif: ui.filtres.profils })}
          <button type="button" data-action="nouveau-profil">Nouveau profil</button></div>
        <div class="defile" data-liste="profils"><table><thead class="sr-only"><tr><th>Rencontre</th><th>Profil</th><th>Valeurs</th><th>Actions</th></tr></thead>
          ${groupe('PJ')}${groupe('PNJ')}${groupe('CREATURE')}</table>
        ${reserve.profils.length ? '' : '<p>La réserve est vide : créez un profil.</p>'}</div>
      </section>
      <div class="colonne">
      <section class="carte" aria-labelledby="t-composer">
        <h2 id="t-composer">La rencontre</h2>
        ${enCours ? '<p class="avis">Une rencontre est en cours : terminez-la ou abandonnez-la dans l’onglet Jouer avant d’en composer une autre.</p>' : ''}
        <div id="choisis" class="choisis"></div>
        <p class="barre">
          <button type="button" id="composer" class="principal" data-action="composer"${enCours ? ' disabled' : ''}>Composer la rencontre</button>
          ${boutonEnquete}
          <button type="button" data-action="nouvelle-journee"${enCours ? ' disabled' : ''} title="Le cumul des pertes de SAN du jour repart de la SAN actuelle de chaque investigateur">Nouvelle journée</button>
        </p>
        ${reserve.profils.some(p => p.kind === 'PJ') ? `<p class="barre barre-pm">
          <label>Récupérer PM : <select id="reserve-pm-qui"${enCours ? ' disabled' : ''}><option value="">tous les investigateurs</option>${reserve.profils.filter(p => p.kind === 'PJ').map(p => `<option value="${esc(p.id)}">${esc(p.nom)}</option>`).join('')}</select></label>
          <label>Heures <input type="number" min="0" step="1" id="reserve-pm-heures" value="1" class="d100-inline"${enCours ? ' disabled' : ''}></label>
          <button type="button" data-action="recuperer-pm-reserve"${enCours ? ' disabled' : ''} title="1 PM/h, 2 si POU > 100, 3 si POU > 200 ; ne rogne pas un surplus (Gardien p. 162-163)">Récupérer les PM</button>
        </p>` : ''}
      </section>
      ${modele ? `<section class="carte pleine" data-edition>${modele}</section>` : ''}
      <section class="carte pleine" aria-labelledby="t-armes"${modele ? ' hidden' : ''}>
        <div class="titre-liste"><h2 id="t-armes">Armes</h2>
          ${filtresHtml('armes', { libelle: 'Chercher une arme', genres: GENRES_ARMES, actif: ui.filtres.armes })}
          <button type="button" data-action="nouvelle-arme">Nouvelle arme</button></div>
        <div class="defile" data-liste="armes"><table>${armes}</table></div>
      </section>
      </div>`;
    if (brouillon) {
      const neuf = $(`#form-${cible}`);
      neuf.after(brouillon);
      neuf.remove();
      brouillon.querySelector('.defile').scrollTop = hautBrouillon;
    }
    majChoisis();
    for (const liste of ['profils', 'armes']) appliquerFiltre(panneau, liste, ui.filtres[liste]);
    for (const [liste, haut] of hautsListes) panneau.querySelector(`[data-liste="${liste}"]`).scrollTop = haut;
    majDerives();
  }

  function majChoisis() {
    const zone = $('#choisis');
    if (zone) zone.innerHTML = choisisHtml(lireEtat().reserve.profils, ui.compo);
  }

  /** Ce qui vient d'être enregistré reste à l'écran : la recherche s'efface si la ligne n'y répond plus, et la liste défile jusqu'à elle. */
  function montrerLigne(liste, action, id) {
    const ligne = $(`#panneau-preparer [data-action="${action}"][data-id="${CSS.escape(id)}"]`).closest('[data-cherche]');
    if (ligne.hidden) {
      filtrer(liste, { texte: '', genre: '' });
      $(`[data-filtre-texte="${liste}"]`).value = '';
    }
    const zone = ligne.closest('.defile');
    const l = ligne.getBoundingClientRect(), z = zone.getBoundingClientRect();
    if (l.top < z.top || l.bottom > z.bottom) zone.scrollTop += l.top - z.top - (z.height - l.height) / 2;
    ligne.scrollIntoView({ block: 'nearest' });
  }

  /** Le curseur dans le nom amène aussi le formulaire à l'écran, là où la page défile (téléphone). */
  function ouvrirFormulaire(cible, id) {
    ui.edition = { cible, id };
    rendre();
    $(`#form-${cible} [name="nom"]`).focus();
  }

  const idsDe = liste => (liste === 'armes' ? Object.keys(lireEtat().reserve.armes) : lireEtat().reserve.profils.map(p => p.id));
  const idNeuf = (liste, avant) => idsDe(liste).find(id => !avant.includes(id));

  function filtrer(liste, changement) {
    Object.assign(ui.filtres[liste], changement);
    appliquerFiltre($('#panneau-preparer'), liste, ui.filtres[liste]);
    $(`[data-liste="${liste}"]`).scrollTop = 0;
    hautsListes.set(liste, 0);
  }

  function lireFormulaireProfil(form) {
    const f = new FormData(form);
    const texte = k => String(f.get(k) ?? '').trim();
    const kind = texte('kind');
    const sorts = LISTE_SORTS.filter(s => f.get(`sort-connu-${s.id}`) === 'on').map(s => s.id);
    const autresLibres = texte('sortsMaitrisesLibres').split(',').map(x => x.trim()).filter(Boolean);
    const sortsMaitrises = [...new Set([...LISTE_SORTS.filter(s => f.get(`sort-maitrise-${s.id}`) === 'on').map(s => s.id), ...autresLibres])];
    return {
      nom: texte('nom'), kind, camp: texte('camp'),
      carac: Object.fromEntries(CARACS.map(c => [c, f.get(`carac-${c}`)])),
      chance: kind === 'PJ' ? f.get('chance') : null,
      competences: lireCompetences(f.get('competences')),
      armeMelee: texte('armeMelee') || null, armeTir: texte('armeTir') || null,
      attaquesParRound: f.get('attaquesParRound'), armure: f.get('armure'),
      coutSan: texte('coutSan') || null, mvt: f.get('mvt'), image: texte('image') || null,
      reductionFeu: f.get('reductionFeu') ? 'moitie' : null, armeFeuPrete: f.get('armeFeuPrete') === 'on', cachee: f.get('cachee') === 'on',
      reductionPerforantes: f.get('reductionPerforantes') ? 'moitie' : null, degatsMinimaux: texte('degatsMinimaux') || null,
      immuniteSauf: f.get('immunise') ? Object.keys(NATURES).filter(n => f.get(`immunite-${n}`) === 'on') : null,
      regeneration: f.get('regeneration'), mortParArgent: f.get('mortParArgent') === 'on',
      ...(sorts.length ? { sorts } : {}),
      sortsMaitrises,
      notes: texte('notes')
    };
  }

  function majDerives() {
    const form = $('#form-profil');
    const cible = $('#derives');
    if (!form || !cible) return;
    try {
      const donnees = lireFormulaireProfil(form);
      const p = normaliserProfil(donnees);
      if (!['FOR', 'CON', 'TAI', 'DEX', 'POU'].every(c => Number.isFinite(p.carac[c]))) { cible.textContent = 'Renseignez FOR, CON, TAI, DEX et POU pour voir les valeurs dérivées.'; return; }
      const d = valeursDerivees(p);
      cible.textContent = `Dérivées : PV max ${d.pvMax} · Impact ${d.impact} · Carrure ${d.carrure} · MVT ${d.mvt} · PM ${d.pm}${p.kind === 'PJ' ? ` · SAN de départ ${d.sanDepart}` : ''}`;
    } catch { cible.textContent = ''; }
  }

  function enregistrerProfil(form) {
    let donnees;
    try { donnees = lireFormulaireProfil(form); } catch (erreur) { return message(erreur.message, 'erreur'); }
    const id = ui.edition.id;
    const avant = idsDe('profils');
    const r = agir(id ? 'profil-modifie' : 'profil-cree', etat => ({ ...etat,
      reserve: id ? remplacerProfil(etat.reserve, id, donnees) : ajouterProfil(etat.reserve, donnees) }));
    if (r.change) { ui.edition = null; rendre(); montrerLigne('profils', 'modifier-profil', id ?? idNeuf('profils', avant)); message(id ? 'Profil enregistré.' : 'Profil créé.'); }
  }

  function enregistrerArme(form) {
    const f = new FormData(form);
    const texte = k => String(f.get(k) ?? '').trim();
    const donnees = { nom: texte('nom'), competence: texte('competence'), des: texte('des'), type: texte('type'),
      portee: f.get('portee'), capacite: f.get('capacite'), empalante: f.get('empalante') === 'on', aImpact: f.get('aImpact') === 'on', effet: texte('effet'),
      natures: Object.keys(NATURES).filter(n => f.get(`nature-${n}`) === 'on'), ignoreProtection: f.get('ignoreProtection') === 'on',
      usagesParRound: texte('usagesParRound') || null, panne: texte('panne') || null, mecanisme: texte('mecanisme') || null, parCharge: f.get('parCharge') === 'on', rechargeComplete: f.get('rechargeComplete') === 'on', tirSansRecharge: f.get('tirSansRecharge') === 'on',
      fonte: texte('fonteAuDela') && texte('fonteRisque') ? { auDela: texte('fonteAuDela'), risque: texte('fonteRisque') } : null,
      parTranche: texte('trancheMalus') || texte('trancheDegats') ? { malus: texte('trancheMalus') || 0, degats: texte('trancheDegats') || 0 } : null,
      impactMoitie: f.get('impactMoitie') === 'on', categorie: texte('categorie') || null, notes: texte('notes'),
      rechargeRounds: texte('rechargeRounds') || null, alimentation: texte('alimentation') || null,
      rayon: texte('rayon') !== '' ? texte('rayon') : null, enflamme: f.get('enflamme') === 'on', etourdit: f.get('etourdit') === 'on',
      carrureMax: texte('carrureMax') !== '' ? texte('carrureMax') : null, surPlace: f.get('surPlace') === 'on',
      tirsMax: texte('tirsMax') || null, tirsSansMalus: f.get('tirsSansMalus') === 'on', rafale: texte('rafale') || null,
      auto: f.get('auto') === 'on', autoSeul: f.get('autoSeul') === 'on', competenceAuto: texte('competenceAuto') || null,
      tranches: lireTranches(texte('tranches')), ballePleine: texte('balleDes') ? { des: texte('balleDes'), portee: texte('ballePortee') } : null };
    const id = ui.edition.id;
    const avant = idsDe('armes');
    const r = agir(id ? 'arme-modifiee' : 'arme-creee', etat => ({ ...etat,
      reserve: id ? modifierArme(etat.reserve, id, donnees) : ajouterArme(etat.reserve, { ...donnees, id: idDepuisNom(donnees.nom, Object.keys(etat.reserve.armes)) }) }));
    if (r.change) { ui.edition = null; rendre(); montrerLigne('armes', 'modifier-arme', id ?? idNeuf('armes', avant)); message(id ? 'Arme enregistrée.' : 'Arme créée.'); }
  }

  function composer(enquete = false) {
    agir('composition', etat => composerSelection(etat, ui.compo, { enquete }), {
      avantRendre: r => { if (r.change) ui.onglet = 'jouer'; }
    });
  }

  // --- Événements : chaque fonction rend vrai si le geste était pour cet écran ------------------------------------------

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
      majBoutonsEnquete();
      // Au clavier, le focus passe au voisin au lieu de repartir du haut de la page.
      const restants = [...document.querySelectorAll('[data-retirer-compo]')];
      (restants[rang] ?? restants.at(-1) ?? $('#composer:not(:disabled)') ?? $('[data-filtre-texte="profils"]')).focus();
      return true;
    }
    const id = b.dataset.id;
    switch (b.dataset.action ?? b.id) {
      case 'composer': composer(); break;
      case 'enquete': composer(true); break;
      case 'creer-investigateur':
        ui.onglet = 'preparer';
        ouvrirFormulaire('profil', null); break;
      case 'nouveau-profil': ouvrirFormulaire('profil', null); break;
      case 'modifier-profil': ouvrirFormulaire('profil', id); break;
      case 'nouvelle-arme': ouvrirFormulaire('arme', null); break;
      case 'modifier-arme': ouvrirFormulaire('arme', id); break;
      case 'supprimer-profil': confirmer(b, 'Confirmer la suppression', () => agir('profil-supprime', etat => supprimerProfilDeSeance(etat, id))); break;
      case 'supprimer-arme': agir('arme-supprimee', etat => ({ ...etat, reserve: supprimerArme(etat.reserve, id) })); break;
      case 'corriger-suivi': {
        const champ = nom => b.closest('.corriger-suivi').querySelector(`[data-suivi="${nom}"]`);
        const changements = { pv: champ('pv').value, etat: champ('etat').value, folie: champ('folie').value, blessureGrave: champ('blessureGrave').checked };
        if (champ('pm') && champ('pm').value !== '') changements.pm = champ('pm').value;
        if (champ('chance').value !== '') changements.chance = champ('chance').value;
        agir('suivi-corrige', etat => ({ ...etat, reserve: corrigerSuivi(etat.reserve, id, changements) })); break;
      }
      case 'fixer-pm-reserve': {
        const el = document.querySelector(`[data-reserve-pm="${CSS.escape(id)}"]`);
        const val = validerEntier(el?.value, { min: 0, max: Infinity, libelle: 'Points de magie' });
        if (!val.ok) { bloquerSaisie(el, val.message); break; }
        agir('fixer-pm-reserve', etat => ({ ...etat, reserve: fixerPmReserve(etat.reserve, { id, pm: val.valeur }) })); break;
      }
      case 'recuperer-pm-reserve': {
        const el = $('#reserve-pm-heures');
        const h = Number(el?.value);
        if (!Number.isFinite(h) || h < 0) { bloquerSaisie(el, 'Heures écoulées : un nombre positif ou nul est attendu.'); break; }
        const qui = $('#reserve-pm-qui')?.value || null;
        agir('recuperer-pm-reserve', etat => ({ ...etat, reserve: recupererPmReserve(etat.reserve, { id: qui, heures: h }) })); break;
      }
      case 'nouvelle-journee': agir('journee', etat => ({ ...etat, reserve: nouvelleJournee(etat.reserve) })); break;
      default: return false;
    }
    return true;
  }

  function changement(el) {
    const idCompo = el.dataset?.compo ?? el.dataset?.enquetePj;
    if (idCompo) {
      const courant = ui.compo[idCompo] ?? { n: 0, cachee: trouverProfil(lireEtat().reserve, idCompo)?.cachee === true };
      ui.compo[idCompo] = { ...courant, n: el.type === 'checkbox' ? Number(el.checked) : Math.max(0, Math.min(9, Number(el.value) || 0)) };
      majChoisis();
      majBoutonsEnquete();
    } else if (el.dataset?.cachee) {
      const courant = ui.compo[el.dataset.cachee] ?? { n: 0 };
      ui.compo[el.dataset.cachee] = { ...courant, cachee: el.checked };
      majChoisis();
    } else return false;
    return true;
  }

  function saisie(el) {
    if (el.dataset?.filtreTexte) filtrer(el.dataset.filtreTexte, { texte: el.value });
    else if (el.closest?.('#form-profil')) majDerives();
    else return false;
    return true;
  }

  function envoi(form) {
    if (form.id === 'form-profil') enregistrerProfil(form);
    else if (form.id === 'form-arme') enregistrerArme(form);
  }

  return { rendrePreparer, majBoutonsEnquete, boutonEnquete, clic, changement, saisie, envoi };
}
