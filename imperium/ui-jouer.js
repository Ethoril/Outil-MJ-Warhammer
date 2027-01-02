/**
 * Rendu de l’écran Jouer d’Imperium Maledictum : participants, zones, engagements, décisions en attente (égalités, inversion,
 * tir en mêlée), action du tour et outils. Texte déplacé tel quel depuis `imperium/app.js` (lot im-lot2) ; le contexte de la
 * page est passé en paramètre. `rendreJouer` (assemblage du panneau, dés, domaines) reste dans `app.js`.
 */
import { esc } from '../js/ui/socle-jeu.js';
import { trouverProfil } from './profils.js';
import { ETATS, DIFFICULTES, LOCALISATIONS, viseUneCible } from './regles.js';
import * as R from './rencontre.js';
import { BESTIAIRE_CATALOGUE } from './donnees/catalogue.js';
import { rendreAttaqueZone, rendreMine, rendreEntreeZone, rendreNuages, rendreEffetsTemporaires } from './ui-armes.js';
import { seuilWarpDe } from './psychique.js';
import { seuilCorruptionDe } from './corruption.js';
import { rendreRelanceScroll } from './ui-psychique.js';
import { rendreForgerAme } from './ui-corruption.js';
import { LIBELLE_KIND, LIBELLE_CAMP, LIBELLE_ROLE, ecrireTraits } from './ui-preparer.js';

/** Libellés français des localisations de touche (p. 211). */
const LIBELLE_TOUCHE = Object.freeze({ tete: 'Tête', 'bras-g': 'Bras gauche', 'bras-d': 'Bras droit', 'jambe-g': 'Jambe gauche', 'jambe-d': 'Jambe droite', corps: 'Corps' });

// RV8 : la page (p. 220) est portée par le libellé « Effet » / « Brûler », pour que la liste se lise en entier.
const LIBELLE_EFFET_DESTIN = {
  relancer: 'Relancer le dernier test', avantage: 'Avantage au prochain test',
  plus1DR: '+1 DR au dernier test', agirPremier: 'Agir en premier ce round',
  ignorerCritiques: 'Ignorer les critiques', retirerEtat: 'Retirer une condition'
};
const LIBELLE_EFFET_BRULE = {
  survie: 'Vivre un autre jour', eviterDegats: 'L’Empereur vous protège',
  pourEmpereur: 'Pour l’Empereur : résultat choisi', renverserCours: 'Renverser le cours : +1 Supériorité'
};
const LIBELLE_COUVERT = { leger: 'Léger (+2, p. 204)', moyen: 'Moyen (+4, p. 204)', lourd: 'Lourd (+6, p. 204)' };
const LIBELLE_DEFENSE_MELEE = { opposition: 'Opposition (Mêlée, p. 211)', esquive: 'Esquive (Réflexes, p. 211)', aucune: 'Aucune (p. 211)' };

/**
 * `ui` : état d’affichage de la page ; `lireEtat()` : état de la séance ; `optionsCompetences` reste dans `app.js`, où le rendu de
 * Jouer la partage avec `majCompetences`.
 */
export function creerJouer({ ui, lireEtat, optionsCompetences }) {
  function enJeuListe(r) { return r.participants.filter(p => R.enJeu(p)); }

  function rendreZones(r) {
    let html = '<div class="zones">';
    r.zones.forEach(z => {
      const courante = r.participants.some(p => p.etat === 'actif' && p.zoneId === z.id && r.ordre[r.indexTour] === p.id);
      html += '<span class="zone' + (courante ? ' courante' : '') + '" data-zone-id="' + esc(z.id) + '">' + esc(z.nom) +
        ' <input type="text" class="traits" id="traits-zone-' + esc(z.id) + '" data-traits-zone="' + esc(z.id) + '" value="' + esc(ecrireTraits(z.traits || [])) + '" aria-label="Traits de ' + esc(z.nom) + '">' + rendreNuages(z) + '</span>';
    });
    html += '</div>';
    html += '<div class="engagements">';
    (r.engages || []).forEach(paire => {
      const a = Array.isArray(paire) ? paire[0] : paire.a;
      const b = Array.isArray(paire) ? paire[1] : paire.b;
      const pa = r.participants.find(p => p.id === a);
      const pb = r.participants.find(p => p.id === b);
      if (!pa || !pb) return;
      html += '<span class="badge etat">' + esc(pa.nom) + ' engagé avec ' + esc(pb.nom) +
        ' <button type="button" data-action="desengager" data-a="' + esc(a) + '" data-b="' + esc(b) + '" aria-label="Se désengager de ' + esc(pb.nom) + '">✕</button></span>';
    });
    const enJeu = enJeuListe(r);
    html += '<label>Engager <select id="engager-a">' + enJeu.map(p => '<option value="' + esc(p.id) + '">' + esc(p.nom) + '</option>').join('') + '</select>' +
      ' <select id="engager-b">' + enJeu.map(p => '<option value="' + esc(p.id) + '">' + esc(p.nom) + '</option>').join('') + '</select>' +
      ' <button type="button" data-action="engager">Engager</button></label>';
    html += '</div>';
    return html;
  }

  /** Texte des Traits du profil, replié sous le nom : lu dans la réserve, à défaut dans le bestiaire. */
  function capacitesDe(p) {
    const texte = (trouverProfil(lireEtat().reserve, p.profilId) ?? BESTIAIRE_CATALOGUE.find(x => x.id === p.profilId))?.traitsTexte;
    return texte ? '<details class="traits-profil" data-traits-de="' + esc(p.id) + '"><summary><small>Traits</small></summary><small>' + esc(texte) + '</small></details>' : '';
  }

  function rendreParticipants(r) {
    const rang = {};
    r.ordre.forEach((id, i) => { rang[id] = i + 1; });
    const lignes = r.participants.slice().sort((a, b) => (rang[a.id] || 999) - (rang[b.id] || 999) || a.nom.localeCompare(b.nom, 'fr'));
    let html = '<table id="participants"><thead><tr>' +
      '<th>Rang</th><th>Nom</th><th>Zone</th><th>Blessures</th><th>Critiques</th><th>États</th><th>Destin</th><th>Munitions</th>' +
      '</tr></thead><tbody>';
    lignes.forEach(p => {
      const courant = r.ordre[r.indexTour] === p.id;
      const mort = p.etat === 'mort' || p.etat === 'vaincu';
      // Chaque ligne est la fiche du participant (écran à blocs) : une seule est montrée (`montrerFiche`) ; chaque case porte son intitulé.
      let cls = 'fiche camp-' + (p.camp === 'pj' ? 'pj' : p.camp === 'ennemi' ? 'ennemi' : 'neutre');
      if (courant) cls += ' courant';
      if (mort) cls += ' etat-mort';
      html += '<tr class="' + cls + '" data-participant="' + esc(p.id) + '" data-fiche="' + esc(p.id) + '">';
      html += '<td data-libelle="Rang">' + (rang[p.id] || '—') + '</td>';
      html += '<td data-libelle="Nom"><strong>' + esc(p.nom) + '</strong><br><small>' + esc(LIBELLE_KIND[p.kind] || p.kind || '') + (p.role ? ' · ' + esc(LIBELLE_ROLE[p.role] || p.role) : '') + ' · ' + esc(LIBELLE_CAMP[p.camp] || p.camp) + '</small>' +
        (p.resolution != null ? '<br><small>Résolution ' + p.resolution + '</small>' : '') +
        (p.initiative != null ? '<br><small>Init ' + p.initiative + '</small>' : '') +
        (p.psyker ? '<br><small>Psyker' + (p.psyker.assermente ? ' assermenté' : '') + ' · Charge Warp ' + (p.chargeWarp ?? 0) + '/Seuil ' + seuilWarpDe(p) + ' (p. 163)</small>' : '') +
        '<br><small>Corruption ' + (p.corruption ?? 0) + '/Seuil ' + seuilCorruptionDe(p) + ' (p. 221)</small>' +
        (p.champForce ? '<br><small>Champ de force ' + esc(p.champForce.nom) + (p.champForce.horsService ? ' (hors service, p. 142)' : p.champForce.actif ? ' (actif)' : ' (inactif)') + '</small>' : '') +
        (p.champForce ? '<br><button type="button" data-action="basculer-champ-force" data-id="' + esc(p.id) + '" data-actif="' + (p.champForce.actif ? '0' : '1') + '">' +
          (p.champForce.actif ? 'Désactiver' : 'Activer') + ' le champ de force (action gratuite, p. 142)</button>' : '') +
        (p.bouclier ? '<br><small>Bouclier ' + esc(p.bouclier.nom) + ' ' + p.bouclier.rating + ' (p. 141-142)</small>' : '') +
        (p.bouclier && (p.bouclier.rating ?? 0) > 0
          ? '<br><label>Zone à parer <select id="parer-zone-' + esc(p.id) + '" data-parer-zone="' + esc(p.id) + '" aria-label="Zone parée au bouclier par ' + esc(p.nom) + '">' +
            r.zones.map(z => '<option value="' + esc(z.id) + '"' + (z.id === (r.zones.find(x => x.id !== p.zoneId)?.id ?? p.zoneId) ? ' selected' : '') + '>' + esc(z.nom) + '</option>').join('') + '</select></label>' +
            '<button type="button" data-action="parer-bouclier-zone" data-id="' + esc(p.id) + '">Parer la zone au bouclier (p. 142, 207)</button>' : '') +
        (p.rouleauConsacre ? '<br><small>Rouleau consacré (IPG p. 95)</small>' : '') +
        (p.montureId ? '<br><small>Monté sur ' + esc(r.participants.find(x => x.id === p.montureId)?.nom ?? p.montureId) + ' (p. 203)</small>' : '') +
        capacitesDe(p) +
        (p.kind !== 'PJ' && !mort ? '<details><summary><small>Mise en scène sur la carte</small></summary>' +
          '<button type="button" data-action="scene-carte" data-id="' + esc(p.id) + '" data-trait="reveal">Apparition</button> ' +
          '<button type="button" data-action="scene-carte" data-id="' + esc(p.id) + '" data-trait="vanish">Disparition dans l’ombre</button>' +
          '<br><small>Joue l’effet sur le pion déjà posé ; le pion ne bouge pas.</small></details>' : '') + '</td>';
      html += '<td data-libelle="Zone"><select id="zone-p-' + esc(p.id) + '" data-zone-p="' + esc(p.id) + '">' +
        r.zones.map(z => '<option value="' + esc(z.id) + '"' + (p.zoneId === z.id ? ' selected' : '') + '>' + esc(z.nom) + '</option>').join('') +
        '</select></td>';
      html += '<td data-libelle="Blessures">' + p.blessures + '/' + p.blessuresMax + '</td>';
      const nonTraitees = (p.critiques || []).filter(c => c.traitementRequis && !c.traitee).length;
      html += '<td data-libelle="Critiques">' + (p.critiques || []).map(c => '<span class="badge critique" title="' + esc(c.nom + (c.page ? ' (p. ' + c.page + ')' : '')) + '">' + esc(LIBELLE_TOUCHE[c.localisation] || c.localisation) + '</span>').join('') +
        ' <small>' + (p.critiques || []).length + '/' + p.critiquesMax + (nonTraitees > 0 ? ' — ' + nonTraitees + ' à traiter' : '') + '</small>' +
        (nonTraitees > 0 ? (r.ordre.length && R.acteurCourant(r) ? ' <button type="button" data-action="traiter-critique" data-id="' + esc(p.id) + '">Traiter</button>' : ' <small>(à traiter au round 1 : le soin est l’action d’un participant)</small>') : '') + '</td>';
      let etats = (p.etats || []).map(e => {
        const def = ETATS.find(x => x.id === e.id);
        const lib = def ? def.libelle : e.id;
        const niv = e.niveau ? ' (' + e.niveau + ')' : '';
        const desespere = e.id === 'desespere' ? ' desespere' : '';
        return '<button type="button" class="badge etat' + desespere + '" data-action="retirer-etat" data-id="' + esc(p.id) + '" data-etat="' + esc(e.id) + '" title="Retirer ' + esc(lib) + '">' + esc(lib + niv) + ' ✕</button>';
      }).join('');
      const optsEtats = ETATS.map(e => '<option value="' + esc(e.id) + '">' + esc(e.libelle) + '</option>').join('');
      // Au rendu, l'état sélectionné est le premier de la liste : `hidden` du sélecteur de niveau en découle.
      const defAjout = ETATS[0];
      etats += '<select id="etat-add-' + esc(p.id) + '" data-etat-add="' + esc(p.id) + '" aria-label="Ajouter un état à ' + esc(p.nom) + '">' + optsEtats + '</select>' +
        '<select id="etat-niveau-' + esc(p.id) + '" class="cachee"' + (defAjout.niveaux ? '' : ' hidden') + '><option value="mineur">mineur</option><option value="majeur">majeur</option></select>' +
        '<button type="button" data-action="ajouter-etat" data-id="' + esc(p.id) + '">Ajouter</button>';
      html += '<td data-libelle="États">' + rendreEffetsTemporaires(p) + etats + '</td>';
      if (p.kind === 'PJ') {
        // Au rendu, l'effet / la brûlure sélectionnés sont les premiers de leur liste.
        const effetDestinDefaut = Object.keys(LIBELLE_EFFET_DESTIN)[0];
        const effetBruleDefaut = Object.keys(LIBELLE_EFFET_BRULE)[0];
        html += '<td data-libelle="Destin"><span class="badge destin">Destin ' + p.destin + '/' + p.destinMax + '</span>' +
          (p.destinBrule > 0 ? ' <span class="badge destin">brûlé ' + p.destinBrule + '</span>' : '') +
          '<br><label>Effet (p. 220) <select id="destin-effet-' + esc(p.id) + '" data-destin-effet="' + esc(p.id) + '">' +
          Object.entries(LIBELLE_EFFET_DESTIN).map(([id, lib]) => '<option value="' + esc(id) + '">' + esc(lib) + '</option>').join('') +
          '</select></label>' +
          '<select id="destin-etat-' + esc(p.id) + '" class="cachee"' + (effetDestinDefaut === 'retirerEtat' ? '' : ' hidden') + '>' + optsEtats + '</select>' +
          '<span class="saisie-des" id="des-destin-' + esc(p.id) + '" data-zone-des="destin" data-destin-pid="' + esc(p.id) + '"></span>' +
          ' <button type="button" data-action="depenser-destin" data-id="' + esc(p.id) + '">Dépenser</button>' +
          '<br><label>Brûler (p. 220) <select id="destin-brule-' + esc(p.id) + '" data-destin-brule="' + esc(p.id) + '">' +
          Object.entries(LIBELLE_EFFET_BRULE).map(([id, lib]) => '<option value="' + esc(id) + '">' + esc(lib) + '</option>').join('') +
          '</select></label>' +
          '<input type="number" min="1" max="100" id="destin-jet-' + esc(p.id) + '" class="cachee"' + (effetBruleDefaut === 'pourEmpereur' ? '' : ' hidden') + ' aria-label="Jet de dé pour l’Empereur">' +
          ' <button type="button" data-action="bruler-destin" data-id="' + esc(p.id) + '">Brûler</button></td>';
      } else {
        html += '<td data-libelle="Destin">—</td>';
      }
      const armesMun = p.armes.map(id => r.armes[id]).filter(a => a && a.chargeur).map(a => {
        const m = p.munitionsParArme && p.munitionsParArme[a.id] != null ? p.munitionsParArme[a.id] : a.chargeur;
        return esc(a.nom) + ' ' + m + '/' + a.chargeur;
      }).join('<br>');
      html += '<td data-libelle="Munitions">' + (armesMun || '—') + '</td>';
      html += '</tr>';
    });
    html += '</tbody></table>';
    return html;
  }

  function rendreEgaliteInit(r, e) {
    const nomDe = id => { const p = r.participants.find(x => x.id === id); return p ? p.nom : id; };
    let html = '<div class="egalite" id="egalite-init" role="alert">';
    html += '<p>Égalité d’initiative entre ' + esc(nomDe(e.a)) + ' et ' + esc(nomDe(e.b)) + ' : qui agit en premier ? (p. 198)</p>';
    [e.a, e.b].forEach(id => {
      html += '<div><button type="button" data-egalite-init="' + esc(id) + '">' + esc(nomDe(id)) + ' agit en premier</button>' +
        '<span class="saisie-des" id="des-egalite-init-' + esc(id) + '" data-zone-des="egalite-init" data-gagnant="' + esc(id) + '"></span></div>';
    });
    html += '</div>';
    return html;
  }

  function rendreInversion(r, e) {
    const libCote = { attaque: 'Côté attaquant', defense: 'Côté défenseur', a: 'Côté premier', b: 'Côté second', test: 'Côté test' };
    let html = '<div class="inversion" id="inversion" role="alert">';
    html += '<p>Avantage (p. 189) : le jet peut être inversé — choisissez le résultat.</p>';
    e.inversions.forEach(inv => {
      html += '<fieldset><legend>' + esc(libCote[inv.cote] || inv.cote) + '</legend>';
      inv.apercu.options.forEach(opt => {
        const oid = e.inversions.length > 1 ? inv.cote + ':' + opt.id : opt.id;
        const drSigne = (opt.dr >= 0 ? '+' : '') + opt.dr;
        html += '<div><button type="button" data-inversion="' + esc(oid) + '">' +
          esc(opt.id === 'keep' ? 'Garder' : 'Inverser en ' + opt.jet) + ' (jet ' + opt.jet + ', DR ' + drSigne + (opt.palier ? ', ' + esc(opt.palier.libelle) : '') + ')</button>' +
          '<span class="saisie-des" id="des-inversion-' + esc(oid.replace(/:/g, '-')) + '" data-zone-des="inversion" data-option-id="' + esc(oid) + '"></span></div>';
      });
      html += '</fieldset>';
    });
    html += '</div>';
    return html;
  }

  function rendreEgalite(r, e) {
    const nom = (id, defaut) => esc(r.participants.find(p => p.id === id)?.nom ?? defaut);
    const premier = nom(e.params.idA ?? e.params.id, 'Le premier');
    const second = nom(e.params.idB ?? e.params.cibleId, 'Le second');
    let html = '<div class="egalite" id="egalite" role="alert">';
    html += '<p>Égalité parfaite. Qui l’emporte (p. 190) ?</p>';
    html += '<button type="button" data-egalite="a">' + premier + ' l’emporte</button>' +
      '<button type="button" data-egalite="b">' + second + ' l’emporte</button>' +
      '<button type="button" data-egalite="relancer">Relancer les dés</button>' +
      '<span class="saisie-des" id="des-egalite" data-zone-des="egalite" data-decision="relancer"></span>';
    html += '</div>';
    return html;
  }

  /** Balle perdue du tir en mêlée (option p. 314) : un bouton par candidat, zone `data-zone-des="tir-en-melee"`. */
  function rendreTirEnMelee(r, e) {
    let html = '<div class="tir-en-melee" role="alert">';
    html += '<p>Tir en mêlée (option p. 314) : la balle perdue peut toucher l’un des engagés — qui est visé ?</p>';
    for (const cid of e.candidats ?? []) {
      const p = r.participants.find(x => x.id === cid);
      html += '<div><button type="button" data-tir-en-melee="' + esc(cid) + '">' + esc(p?.nom ?? cid) + '</button>' +
        '<span class="saisie-des" id="des-tir-en-melee-' + esc(cid) + '" data-zone-des="tir-en-melee" data-cible-id="' + esc(cid) + '"></span></div>';
    }
    html += '</div>';
    return html;
  }

  function optionsParticipants(r, filtre) {
    return enJeuListe(r).filter(filtre || (() => true)).map(p => '<option value="' + esc(p.id) + '">' + esc(p.nom) + '</option>').join('');
  }
  function optionsArmes(r, acteur, type) {
    if (!acteur) return '';
    const liste = acteur.armes.map(id => r.armes[id]).filter(a => a && a.type === type && (type !== 'tir' || viseUneCible(a)));
    // p. 128 : sans arme de mêlée, l'attaque à mains nues (0 + BF, Inefficace) est proposée.
    if (type === 'melee' && !liste.length) return '<option value="mains-nues">Mains nues (p. 128)</option>';
    return liste.map(a => '<option value="' + esc(a.id) + '">' + esc(a.nom) + '</option>').join('');
  }

  function rendreAction(r) {
    const e = r.enAttente;
    if (!e && !r.round && !r.ordre.length) {
      // Toujours visible, hors des blocs : avant le premier round, c'est la seule chose à faire. L'accès aux domaines est dans leur bloc.
      return '<div class="commencer"><h3>Rencontre composée</h3>' +
        '<p class="avis">Aucun round commencé. Lancez le round 1 (une surprise éventuelle se jouera en round 0).</p>' +
        '<span class="saisie-des" id="des-commencer" data-zone-des="commencer"></span>' +
        '<button type="button" id="commencer" class="principal">Commencer le round 1</button></div>';
    }
    let html = '';
    const acteur = R.acteurCourant(r);
    if (!acteur) return html;
    html += '<h3>Au tour de ' + esc(acteur.nom) + '</h3>';
    // Un bloc par action (`data-bloc`, un seul montré) ; la décision en attente et les dés du passage de tour sont dans « À décider »
    // (`rendreDecision`, `rendreFinDeTour`), toujours visibles.
    const bloc = (nom, contenu) => contenu ? '<div data-bloc="' + nom + '">' + contenu + '</div>' : '';
    const optsLoc = '<option value="">Aléatoire</option>' + LOCALISATIONS.map(l => '<option value="' + esc(l) + '">' + esc(LIBELLE_TOUCHE[l] || l) + '</option>').join('');
    const optsSup = (r.superiorite > 0 && !acteur.superioriteUtiliseeCeTour) ? '<label><input type="checkbox" id="%s"> Utiliser la supériorité</label>' : '';

    html += '<div data-bloc="melee"><fieldset class="action-melee"><legend>Attaque de mêlée</legend>' +
      '<label>Arme <select id="melee-arme">' + optionsArmes(r, acteur, 'melee') + '</select></label>' +
      '<span id="melee-options"></span>' +
      '<label>Cible <select id="melee-cible">' + optionsParticipants(r, p => p.camp !== acteur.camp) + '</select></label>' +
      '<label>Défense <select id="melee-defense">' + Object.entries(LIBELLE_DEFENSE_MELEE).map(([id, lib]) => '<option value="' + esc(id) + '">' + esc(lib) + '</option>').join('') + '</select></label>' +
      '<label>Localisation <select id="melee-localisation">' + optsLoc + '</select></label>' +
      '<label><input type="checkbox" id="melee-charge"> Charge</label>' +
      '<label><input type="checkbox" id="melee-retenir"> Retenir les coups</label>' +
      (optsSup ? optsSup.replace('%s', 'melee-superiorite') : '') +
      '<label>Avantages <input type="number" min="0" max="5" id="melee-avantages" value="0"></label>' +
      '<label>Désavantages <input type="number" min="0" max="5" id="melee-desavantages" value="0"></label>' +
      '<span class="saisie-des" id="des-melee" data-zone-des="melee"></span>' +
      '<button type="button" id="attaquer" class="principal">Attaquer</button></fieldset></div>';

    // Tir (p. 212) : sans arme à distance, le tir n'est pas proposé (recette RV1), comme Warhammer.
    const optsArmesTir = optionsArmes(r, acteur, 'tir');
    html += '<div data-bloc="tir"><fieldset class="action-tir"><legend>Attaque à distance</legend>';
    if (optsArmesTir) {
      html +=
      '<label>Arme <select id="tir-arme">' + optsArmesTir + '</select></label>' +
      '<span id="tir-options"></span>' +
      '<label>Mode <select id="tir-mode"></select></label>' +
      '<label>Cible <select id="tir-cible">' + optionsParticipants(r, p => p.camp !== acteur.camp) + '</select></label>' +
      // p. 125 : Dispersion (Spread natif, Flamer p. 124, Tir rapide) — créatures en portée Immédiate de la cible, désignées par le MJ
      '<label class="large" id="tir-dispersion-champ" hidden>Victimes de la dispersion (p. 125) <select id="tir-dispersion" multiple size="3" aria-label="Victimes de la dispersion">' +
        optionsParticipants(r, p => p.id !== acteur.id) + '</select></label>' +
      '<label>Défense <select id="tir-defense"><option value="esquive">Esquive</option><option value="aucune">Aucune</option></select></label>' +
      '<label>Localisation <select id="tir-localisation">' + optsLoc + '</select></label>' +
      '<label><input type="checkbox" id="tir-retenir"> Retenir les coups</label>' +
      (optsSup ? optsSup.replace('%s', 'tir-superiorite') : '') +
      '<label>Avantages <input type="number" min="0" max="5" id="tir-avantages" value="0"></label>' +
      '<label>Désavantages <input type="number" min="0" max="5" id="tir-desavantages" value="0"></label>' +
      '<span class="saisie-des" id="des-tir" data-zone-des="tir"></span>' +
      '<button type="button" id="tirer" class="principal">Tirer</button>';
    } else {
      html += '<p class="avis">Aucune arme à distance pour ' + esc(acteur.nom) + '.</p>';
    }
    html += '</fieldset></div>';
    html += bloc('explosion', rendreAttaqueZone(r, acteur, !!optsSup));

    html += '<div data-bloc="tactique"><fieldset class="action-tactiques"><legend>Actions tactiques</legend>' +
      '<button type="button" data-action="viser">Viser</button>' +
      '<button type="button" data-action="esquiver">Esquiver</button>' +
      '<label>Couvert <select id="tactique-couvert">' + Object.entries(LIBELLE_COUVERT).map(([id, lib]) => '<option value="' + esc(id) + '">' + esc(lib) + '</option>').join('') + '</select></label>' +
      '<button type="button" data-action="se-couvrir">Se mettre à couvert</button>' +
      '<button type="button" data-action="se-desengager">Se désengager</button>' +
      '<button type="button" data-action="prendre-initiative">Prendre l’initiative</button>' +
      '<label>Recharger <select id="tactique-recharger">' + acteur.armes.map(id => r.armes[id]).filter(a => a && a.type === 'tir' && a.chargeur && !(a.effets ?? []).some(x => x.id === 'digitale')).map(a => '<option value="' + esc(a.id) + '">' + esc(a.nom) + '</option>').join('') + '</select></label>' +
      '<button type="button" data-action="recharger">Recharger</button>' +
      '<label>Aider <select id="tactique-aider">' + optionsParticipants(r, p => p.camp === acteur.camp && p.id !== acteur.id) + '</select></label>' +
      '<button type="button" data-action="aider">Aider</button>' +
      '<button type="button" data-action="fuir">Fuir</button></fieldset></div>';

    html += '<div data-bloc="soins"><fieldset class="action-soins"><legend>Premiers soins</legend>' +
      '<label>Cible <select id="soins-cible">' + optionsParticipants(r) + '</select></label>' +
      '<label>Mode <select id="soins-mode"><option value="soin">Soin</option><option value="critique">Traiter une critique</option></select></label>' +
      '<label>Compétence <select id="soins-competence">' + optionsCompetences(acteur) + '</select></label>' +
      '<span class="saisie-des" id="des-soins" data-zone-des="soins"></span>' +
      '<button type="button" id="soigner" class="principal">Soigner</button></fieldset></div>';

    return html;
  }

  /**
   * Décision en attente (cadre `#decision`, tel quel), relogée dans « À décider » par `rendreJouer` : elle n'est plus dans `#action`. Vide sans attente.
   */
  function rendreDecision(r) {
    const e = r.enAttente;
    if (!e) return '';
    let html = '';
    if (e.type === 'egalite-init') html += rendreEgaliteInit(r, e);
    else if (e.type === 'inversion') html += rendreInversion(r, e);
    else if (e.type === 'egalite') html += rendreEgalite(r, e);
    else if (e.type === 'relance-scroll') html += rendreRelanceScroll(r, ui); // Rouleau consacré (IPG p. 95)
    else if (e.type === 'tir-en-melee') html += rendreTirEnMelee(r, e); // Balle perdue (option p. 314)
    else if (e.type === 'entree-zone') html += rendreEntreeZone(r, e); // Arme Null, gaz (IPG p. 78, 89-90)
    else if (e.type === 'forger-ame') html += rendreForgerAme(r, ui); // Forger son âme après le tirage (Core p. 220)
    const concerne = r.participants.find(p => p.id === e.params?.id);
    const precision = concerne && e.type !== 'egalite' ? ' · ' + esc(concerne.nom) : '';
    return '<section id="decision" tabindex="-1" aria-labelledby="titre-decision">' +
      '<strong id="titre-decision">Décision en attente' + precision + '</strong>' + html +
      '<small>Résolvez cette décision avant de poursuivre la rencontre.</small></section>';
  }

  /** Dés du passage de tour (`#des-tour`, zone `tour`), relogés dans « À décider » : le cadre ne se montre que s'il a des dés à saisir. */
  function rendreFinDeTour(r) {
    if (!R.acteurCourant(r)) return '';
    return '<fieldset class="action-fin"><legend>Fin de tour</legend>' +
      '<span class="saisie-des" id="des-tour" data-zone-des="tour"></span></fieldset>';
  }

  function rendreOutils(r) {
    const quiOpts = enJeuListe(r).map(p => '<option value="' + esc(p.id) + '">' + esc(p.nom) + '</option>').join('');
    const diffOpts = Object.values(DIFFICULTES).map(d => '<option value="' + esc(d.id) + '"' + (d.id === 'intermediaire' ? ' selected' : '') + '>' + esc(d.libelle) + '</option>').join('');
    let html = '<div data-bloc="test"><fieldset class="outil-libre"><legend>Test libre</legend>' +
      '<label>Qui <select id="libre-qui">' + quiOpts + '</select></label>' +
      '<label>Compétence <select id="libre-competence"></select></label>' +
      '<label>Difficulté <select id="libre-difficulte">' + diffOpts + '</select></label>' +
      '<label>Avantages <input type="number" min="0" max="5" id="libre-avantages" value="0"></label>' +
      '<label>Désavantages <input type="number" min="0" max="5" id="libre-desavantages" value="0"></label>' +
      (r.superiorite > 0 ? '<label><input type="checkbox" id="libre-superiorite"> Utiliser la supériorité</label>' : '') +
      '<span class="saisie-des" id="des-libre" data-zone-des="libre"></span>' +
      '<button type="button" id="libre-lancer" class="principal">Lancer le test</button></fieldset>';
    html += '<fieldset class="outil-oppose"><legend>Test opposé</legend>' +
      '<label>A <select id="oppose-a">' + quiOpts + '</select></label>' +
      '<label>Compétence A <select id="oppose-a-comp"></select></label>' +
      '<label>DR A <input type="number" min="-5" max="5" id="oppose-a-dr" value="0"></label>' +
      '<label>B <select id="oppose-b">' + quiOpts + '</select></label>' +
      '<label>Compétence B <select id="oppose-b-comp"></select></label>' +
      '<label>DR B <input type="number" min="-5" max="5" id="oppose-b-dr" value="0"></label>' +
      '<label><input type="checkbox" id="oppose-pouvoir"> B résiste à un pouvoir psychique (Paria, Endurci : p. 320-321)</label>' +
      '<label>Difficulté <select id="oppose-difficulte">' + diffOpts + '</select></label>' +
      '<span class="saisie-des" id="des-oppose" data-zone-des="oppose"></span>' +
      '<button type="button" id="oppose-lancer" class="principal">Lancer le test opposé</button></fieldset></div>';
    // La mine cérébrale se range avec l'attaque de zone (bloc « Explosion »).
    const mine = rendreMine(r, quiOpts);
    return html + (mine ? '<div data-bloc="explosion">' + mine + '</div>' : '');
  }

  return { rendreZones, rendreParticipants, rendreAction, rendreDecision, rendreFinDeTour, rendreOutils };
}
