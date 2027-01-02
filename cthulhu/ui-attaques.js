/**
 * Attaques à l’écran Jouer de Cthulhu : mêlée, manœuvre, tir (séries, engins posés, réparation) et leurs réglages.
 */
import { esc } from '../js/ui/socle-jeu.js';
import {
  MODES_SANS_DEFENSE, MODES_MELEE, naturesQuiComptent, NATURES, risqueFonte, plafondSalve, LIBELLE_DIFFICULTE,
  DIFFICULTES_TRANCHES
} from './regles.js';
import { $, pluriel, nombre } from './ui-commun.js';
import { zoneDesNets, libelleDesNets } from '../js/ui/zone-des.js';
import * as R from './rencontre.js';

export function creerAttaques({ rencontre, ajouterBoutonsLancer }) {
  /** Libellé de la case d100 de défense selon le mode choisi (conteneur vidé pour une défense sans jet). */
  function defenseZoneHtml(prefixe = 'melee') {
    const mode = $(`#${prefixe}-mode`)?.value ?? 'esquiver';
    if (MODES_SANS_DEFENSE.includes(mode)) return '';
    const libelle = mode === 'esquiver' ? 'd100 Esquive' : mode === 'contre' ? 'd100 Contre-manœuvre' : 'd100 Rendre les coups';
    return `<label>${libelle} <input type="number" min="1" max="100" id="${prefixe}-defense-d100" data-champ-des="d100" data-des="d100" class="d100-inline"></label>${zoneDesNets(`${prefixe}-defense-d100`)}`;
  }

  function majMeleeDefense(prefixe = 'melee') {
    const zone = $(`#${prefixe}-defense-zone`);
    if (!zone) return;
    const avant = $(`#${prefixe}-defense-d100`)?.value;
    zone.innerHTML = defenseZoneHtml(prefixe);
    if (avant !== undefined && avant !== '' && $(`#${prefixe}-defense-d100`)) $(`#${prefixe}-defense-d100`).value = avant;
    ajouterBoutonsLancer(zone);
  }

  /** Les champs de la contre-manœuvre ne s'affichent que si la réaction choisie en est une. */
  function majContre() {
    for (const prefixe of ['melee', 'man']) { const zone = $(`#${prefixe}-contre-zone`); if (zone) zone.hidden = $(`#${prefixe}-mode`)?.value !== 'contre'; }
  }

  const MODE_CONTRE = Object.freeze({ id: 'contre', libelle: 'Contre-manœuvre (au lieu de rendre les coups)' });

  const optionsModes = (etourdi = false) => (etourdi
    ? MODES_MELEE.filter(m => m.id === 'sansReaction')
    : [...MODES_MELEE, MODE_CONTRE]).map(m => `<option value="${m.id}">${esc(m.libelle)}</option>`).join('');

  /** Réactions proposées contre la cible : une cible étourdie « ne peut plus agir » (p. 95 et 404) -> « Ne réagit pas » seulement. */
  function majModesDefense(prefixe, gardees = null) {
    const select = $(`#${prefixe}-mode`);
    const r = rencontre();
    if (!select || !r) return;
    const cible = R.participant(r, $(`#${prefixe}-cible`)?.value);
    const avant = gardees?.get(`${prefixe}-mode`) ?? select.value;
    select.innerHTML = optionsModes(Boolean(cible?.etourdi));
    const valeurs = [...select.querySelectorAll('option')].map(o => o.value);
    select.value = valeurs.includes(avant) ? avant : (valeurs[0] ?? 'esquiver');
  }

  const tirPlongerHtml = () => `<label>d100 Esquive de la cible <input type="number" min="1" max="100" id="plonge-d100" data-champ-des="d100" data-des="d100" class="d100-inline"></label>${zoneDesNets('plonge-d100')} <button type="button" id="plonger" title="La cible d’un tir se jette à terre : test d’Esquive, 1 dé malus au tireur si réussi ; elle perd sa prochaine attaque, réussi ou non (Gardien p. 100)">La cible plonge à couvert</button>`;

  /** Une cible étourdie ne peut pas plonger à couvert (p. 404) : le bouton et sa case sont retirés à l'écran. */
  function majTirPlonger(gardees = null) {
    const zone = $('#tir-plonger-zone');
    const r = rencontre();
    if (!zone || !r) return;
    const cible = R.participant(r, $('#tir-cible')?.value);
    if (cible?.etourdi) { zone.innerHTML = ''; return; }
    const avant = gardees?.get('plonge-d100') ?? $('#plonge-d100')?.value;
    if (!$('#plonger')) zone.innerHTML = tirPlongerHtml();
    if (avant !== undefined && $('#plonge-d100')) $('#plonge-d100').value = avant;
    ajouterBoutonsLancer(zone);
  }

  /** But, texte libre, arme visée et désavantage durable d'une manœuvre (Gardien p. 94-95) ; `p` préfixe les identifiants. */
  const champsBut = (p, defaut = 'terre') => `<label>But <select id="${p}-but">${Object.entries(R.BUTS_MANOEUVRE).map(([id, nom]) => `<option value="${id}"${id === defaut ? ' selected' : ''}>${esc(nom)}</option>`).join('')}</select></label>
    <label>Si « autre » <input id="${p}-texte" type="text" maxlength="80" placeholder="but précis"></label>
    <label id="${p}-arme-label" title="Seule une arme tenue en main s’arrache : ni poing, ni griffe, ni morsure (Gardien p. 94)">Arme visée <select id="${p}-arme"><option value="">—</option></select></label>
    <label title="Le livre laisse le choix au Gardien (p. 94) : 1 dé malus à ses actions, ou 1 dé bonus aux alliés contre lui">Désavantage durable <select id="${p}-desav"><option value="">aucun</option>${Object.entries(R.DESAVANTAGES).map(([id, nom]) => `<option value="${id}">${esc(nom)}</option>`).join('')}</select></label>`;

  const lireButs = p => ({ but: $(`#${p}-but`).value, butTexte: $(`#${p}-texte`).value, armeVisee: $(`#${p}-arme`).value || null, desavantage: $(`#${p}-desav`).value || null });

  /**
   * Natures que le MJ peut donner à ce coup (balles d'argent, torche…) : seulement celles qui changent quelque chose contre la
   * cible choisie (`naturesQuiComptent`) ; rien pour une cible ordinaire. `gardees` : cases cochées avant un rendu.
   */
  function majNatures(quoi, gardees = null) {
    const zone = $(`#${quoi}-natures-zone`);
    const r = rencontre();
    if (!zone || !r) return;
    const acteur = R.acteurCourant(r);
    const arme = acteur ? r.armes[quoi === 'tir' ? acteur.armeTir : acteur.armeMelee] : null;
    const cible = R.participant(r, $(`#${quoi}-cible`)?.value);
    const coche = n => { const id = `${quoi}-nature-${n}`; return gardees?.get(id) ?? $(`#${id}`)?.checked ?? false; };
    const utiles = naturesQuiComptent(cible, arme);
    zone.innerHTML = utiles.length ? `<span class="natures">Ce coup est : ${utiles.map(n => `<label><input type="checkbox" id="${quoi}-nature-${n}" data-nature="${n}"${coche(n) ? ' checked' : ''}> ${esc(NATURES[n])}</label>`).join(' ')}</span>` : '';
  }

  const naturesCochees = quoi => [...document.querySelectorAll(`#${quoi}-natures-zone [data-nature]:checked`)].map(el => el.dataset.nature);

  /**
   * Ce que la cible du tir change (Gardien p. 100) : sa carrure (dé bonus ou malus, sans case) et, si son MVT vaut au moins 8, la
   * case « à pleine vitesse », jamais pré-cochée : le livre parle de la vitesse de ce round, que seul le MJ connaît.
   */
  function majTirCible(gardees = null) {
    const zone = $('#tir-cible-zone');
    const r = rencontre();
    if (!zone || !r) return;
    const cible = R.participant(r, $('#tir-cible')?.value);
    const coche = gardees?.get('tir-rapide') ?? $('#tir-rapide')?.checked ?? false;
    const carrure = Number(cible?.carrure) || 0;
    const taille = carrure <= -2 ? `carrure ${carrure} : 1 dé malus` : carrure >= 4 ? `carrure ${carrure} : 1 dé bonus` : '';
    zone.innerHTML = (taille ? `<small>${esc(taille)} (Gardien p. 100)</small> ` : '')
      + ((Number(cible?.mvt) || 0) >= 8 ? `<label title="Cible lancée à pleine vitesse ce round, MVT 8 ou plus : 1 dé malus (Gardien p. 100)"><input type="checkbox" id="tir-rapide"${coche ? ' checked' : ''}> cible à pleine vitesse (MVT ${cible.mvt})</label>` : '');
  }

  /** Case « cible plongée » du tir : cochée d'office tant que la cible a plongé et réussi (le livre ne donne pas la durée : le MJ la décoche), sauf choix déjà fait. */
  function majTirPlonge(gardee = false) {
    const el = $('#tir-plonge');
    if (!el || gardee) return;
    const cible = R.participant(rencontre(), $('#tir-cible')?.value);
    el.checked = Boolean(cible?.aCouvert?.reussi) && R.attaquePerdue(rencontre(), cible.id);
  }

  /** Case du jet de fonte de l'arme à foudre : seulement si les charges choisies dépassent la limite de l'arme. */
  function majTirFonte(gardees = null) {
    const zone = $('#tir-fonte-zone');
    const r = rencontre();
    if (!zone || !r) return;
    const acteur = R.acteurCourant(r);
    const arme = acteur ? r.armes[acteur.armeTir] : null;
    const risque = arme ? risqueFonte({ fonte: arme.fonte, charges: Number($('#tir-charges')?.value) || 1 }) : 0;
    const avant = gardees?.get('tir-fonte-d100') ?? $('#tir-fonte-d100')?.value;
    zone.innerHTML = risque > 0 ? `<label>d100 fonte (${risque} %) <input type="number" min="1" max="100" id="tir-fonte-d100" data-champ-des="d100" data-des="d100" class="d100-inline" aria-label="d100 risque de fonte, ${risque} %"></label>` : '';
    if (avant !== undefined && $('#tir-fonte-d100')) $('#tir-fonte-d100').value = avant;
    ajouterBoutonsLancer(zone);
  }

  const viserHtml = () => `<span id="viser-des-zone" class="saisie-des"></span> <button type="button" id="viser" class="principal" title="Passe le tour : 1 dé bonus au tir du round suivant, perdu s’il se déplace, subit des dégâts ou fait autre chose (Gardien p. 100)">Viser</button>`;

  const visable = (acteur, tir) => Boolean(tir) && !tir.surPlace && !(acteur.armesEnrayees ?? []).includes(tir.id) && !(acteur.armesFondues ?? []).includes(tir.id);

  /** Compétence d'un mode de tir : celle de l'arme au coup par coup, `competenceAuto` en rafale et en automatique (note 8, p. 408). */
  const competenceDuMode = (arme, mode) => (mode === 'rafale' || mode === 'auto' ? arme.competenceAuto || arme.competence : arme.competence);

  /**
   * Bloc « Tir » du tour : tir simple ; pour une arme qui a un mode de série (`R.modesDeSerie`), le choix du mode, les balles et
   * « Annoncer les tirs » (pas de tir simple pour une arme `autoSeul`) ; pendant une série (`serie` : `r.serieTir`), le test suivant :
   * bandeau, salve en automatique, mètres depuis la cible précédente (zone dynamique), « Arrêter les tirs » (Gardien p. 100-102).
   */
  function rendreTir(r, acteur, tir, cibles, serie = null) {
    const modes = serie ? [] : R.modesDeSerie(tir);
    const competence = competenceDuMode(tir, serie?.mode);
    const simplePermis = !serie && !tir.autoSeul;
    let blocSerie = '';
    if (serie) {
      const restant = serie.annoncees - serie.tirees;
      const plafond = plafondSalve(acteur.competences[competence]);
      const salve = Math.max(1, Math.min(plafond, restant, tir.tirSansRecharge ? Infinity : acteur.munitions));
      blocSerie = `<div id="tir-serie" class="avis"><p><strong>${esc(R.MODES_SERIE[serie.mode] ?? serie.mode)}</strong>, ${pluriel(serie.annoncees, 'balle')} annoncée${serie.annoncees > 1 ? 's' : ''} : test n° ${serie.tests + 1}, il reste ${pluriel(restant, 'balle')} annoncée${restant > 1 ? 's' : ''}, ${acteur.munitions} au chargeur.</p>
        <p id="tir-serie-apercu"></p></div>
        ${serie.mode === 'auto' ? `<label title="Salve de 3 balles au moins, jusqu’au dixième de la compétence (${esc(competence)} ${acteur.competences[competence] ?? '?'} %) ; moins seulement pour les dernières balles (Gardien p. 101)">Salve, de 3 à ${plafond} balles <input id="tir-salve" type="number" min="1" max="${plafond}" value="${salve}" data-defaut="${salve}" data-plafond="${Math.min(plafond, restant)}"></label>
        <span id="tir-metres-zone"></span>` : ''}`;
    }
    const vise = serie ? serie.vise === true : acteur.vise?.round === r.round - 1;
    return `<fieldset><legend>Tir (${esc(tir.nom)}, ${serie && competence !== tir.competence ? `${esc(competence)} ` : ''}${acteur.competences[competence] ?? '?'} %, portée ${tir.tranches ? `${tir.tranches.map(t => t.portee).join('/')} m` : `${tir.portee > 0 ? `${tir.portee} m` : tir.porteeTexte}`}${tir.parTranche ? ' puis par tranches' : ''}, ${acteur.munitions} ${tir.parCharge ? 'charges' : 'coups'})</legend>
        ${tir.notes ? `<p><small>${esc(tir.notes)}</small></p>` : ''}
        ${modes.length ? `<details class="autres-reglages serie-tir"${simplePermis ? '' : ' open'}><summary>+ plusieurs tirs…</summary><label title="Annoncé avant le premier jet ; une seule attaque dans le round (Gardien p. 100-102)">Plusieurs tirs <select id="tir-mode">${modes.map(m => `<option value="${m}">${esc(R.MODES_SERIE[m])}</option>`).join('')}</select></label>
          <label>Balles <input id="tir-balles" type="number" min="1"></label> <small id="tir-bornes"></small>
          <button type="button" id="annoncer-tirs">Annoncer les tirs</button></details>` : ''}
        ${blocSerie}
        <label class="choix-cible">Cible <select id="tir-cible">${cibles}</select></label>
        <label>Distance (m) <input id="tir-distance" type="number" min="0" step="0.5" value="8"></label>
        ${tir.portee > 0 ? '' : `<label title="Le livre écrit « ${esc(tir.porteeTexte ?? '?')} » sans l’expliquer (p. 405) ; le Lancer vaut FOR mètres (p. 60) : au Gardien de donner la portée de base">Portée de base (m) <input id="tir-portee" type="number" min="1" step="0.5" value="${Math.max(1, Math.floor((Number(acteur.carac.FOR) || 0) / 3))}"></label>`}
        ${tir.parCharge ? `<label>Charges <input id="tir-charges" type="number" min="1" max="${acteur.munitions}" value="1"></label>` : ''}
        ${tir.ballePleine ? `<label>Munition <select id="tir-munition"><option value="">plombs</option><option value="balle">balles pleines (${esc(tir.ballePleine.des)}, ${tir.ballePleine.portee} m, empalent)</option></select></label>` : ''}
        ${tir.tranches ? `<label title="Le livre ne donne pas la difficulté des tranches du fusil de chasse (p. 406, note 7 p. 408) : au Gardien">Difficulté de la tranche <select id="tir-difficulte"><option value="">par défaut (${tir.tranches.map((t, i) => LIBELLE_DIFFICULTE[DIFFICULTES_TRANCHES[i]] ?? '?').join(', ')})</option>${DIFFICULTES_TRANCHES.map(d => `<option value="${d}">${LIBELLE_DIFFICULTE[d]}</option>`).join('')}</select></label>
          <small>Le livre ne donne pas la difficulté de chaque tranche : choix du Gardien.</small>` : ''}
        <label title="Palissade, meuble, coin de mur : 1 dé malus (Gardien p. 100)"><input id="tir-couvert" type="checkbox"> abri : au moins la moitié du corps cachée</label>
        <label title="1 dé malus, en plus de l’abri (Gardien p. 100). Le livre ne dit pas combien de temps : gardez ou retirez la case à chaque tir"><input id="tir-plonge" type="checkbox"> cible plongée à couvert</label>
        <span id="tir-plonger-zone">${tirPlongerHtml()}</span>
        <label><input id="tir-melee" type="checkbox"> tir dans la mêlée</label>
        <span id="tir-cible-zone"></span>
        ${vise ? '<label title="Se déplacer fait perdre la visée (Gardien p. 100)"><input id="tir-deplace" type="checkbox"> s’est déplacé depuis sa visée</label>' : ''}
        ${simplePermis && !tir.tirSansRecharge && !(tir.rechargeRounds >= 1) && !tir.parCharge && !tir.rechargeComplete && acteur.munitions < tir.capacite ? `<label title="Une balle placée dans la chambre et tirée dans le même round : 1 dé malus (Gardien p. 100)"><input id="tir-foulee" type="checkbox"> une balle et tir dans la foulée (1 dé malus)</label>` : ''}
        <details class="autres-reglages"><summary>+ dés du Gardien…</summary><label>Dés bonus <input id="tir-bonus" type="number" min="0" max="2" value="0"></label>
        <label>Dés malus <input id="tir-malus" type="number" min="0" max="2" value="0"></label></details>
        <span id="tir-natures-zone"></span>
        ${serie || simplePermis ? `<label>d100 tir <input type="number" min="1" max="100" id="tir-d100" data-champ-des="d100" data-des="d100" class="d100-inline"></label>${zoneDesNets('tir-d100')} <span id="tir-fonte-zone"></span>
        <button type="button" id="tirer" class="principal">Tirer</button>` : `<p><small>${esc(tir.nom)} tire en automatique seulement : annoncez les tirs.</small></p>`}
        ${serie ? '<button type="button" id="arreter-tirs" title="Les balles annoncées et non tirées restent au chargeur ; le livre ne dit pas ce qu’elles deviennent (Gardien p. 101-102)">Arrêter les tirs</button>' : ''}</fieldset>`;
  }

  /** Bornes des balles annoncées selon le mode choisi (Gardien p. 100-102) ; `reinit` : le mode vient de changer, la valeur repart du défaut. */
  function majTirMode(reinit = false) {
    const sel = $('#tir-mode'), champ = $('#tir-balles'), bornes = $('#tir-bornes');
    const r = rencontre(), acteur = r && R.acteurCourant(r), tir = acteur && r.armes[acteur.armeTir];
    if (!sel || !champ || !bornes || !tir) return;
    const mode = sel.value;
    const munitions = tir.tirSansRecharge ? Infinity : acteur.munitions;
    let min, max, defaut, texteBornes;
    if (mode === 'multiple') {
      [min, max, defaut] = [2, tir.tirsMax, '2'];
      texteBornes = `2 à ${tir.tirsMax} tirs, un test par tir${tir.tirsSansMalus ? ', sans dé malus (cadence 2, Gardien p. 404)' : ', 1 dé malus à chacun (Gardien p. 100-101)'}`;
    } else if (mode === 'rafale') {
      const n = Math.min(tir.rafale, munitions);
      [min, max, defaut] = [n, n, String(n)];
      texteBornes = `${pluriel(n, 'balle')} : une salve, un seul test (Gardien p. 101)`;
    } else {
      const comp = competenceDuMode(tir, 'auto');
      [min, max, defaut] = [Math.min(3, munitions), munitions, ''];
      texteBornes = `${min} à ${Number.isFinite(munitions) ? munitions : '…'} balles annoncées ; salves de 3 à ${plafondSalve(acteur.competences[comp])} (${comp} ÷ 10, Gardien p. 101-102)`;
    }
    champ.setAttribute('min', String(min));
    if (Number.isFinite(max)) champ.setAttribute('max', String(max)); else champ.removeAttribute('max');
    champ.disabled = mode === 'rafale';
    if (mode === 'rafale' || reinit || (mode === 'multiple' && champ.value === '')) champ.value = defaut;
    bornes.textContent = texteBornes;
  }

  /** En automatique, dès que la cible change : les mètres depuis la cible précédente (une balle perdue par mètre, Gardien p. 102). */
  function majTirMetres(gardees = null) {
    const zone = $('#tir-metres-zone');
    const serie = rencontre()?.serieTir;
    if (!zone || !serie) return;
    const montre = serie.mode === 'auto' && serie.derniereCible !== null && serie.derniereCible !== undefined && $('#tir-cible')?.value !== serie.derniereCible;
    if (!montre) { zone.innerHTML = ''; return; }
    if ($('#tir-metres')) return;
    const avant = gardees?.get('tir-metres');
    const nom = R.participant(rencontre(), serie.derniereCible)?.nom ?? serie.derniereCible;
    zone.innerHTML = `<label title="Une balle perdue par mètre entre deux cibles, retirée du chargeur, hors salve et hors malus (Gardien p. 102)">Mètres depuis la cible précédente (${esc(nom)}) <input id="tir-metres" type="number" min="0" step="1"></label>`;
    if (avant !== undefined) $('#tir-metres').value = avant;
  }

  /** Salve proposée : elle suit les balles perdues entre deux cibles (Gardien p. 102) tant que le MJ n'a pas choisi la sienne. */
  function majSalve(acteur) {
    const champ = $('#tir-salve');
    if (!champ || champ.value !== champ.dataset.defaut) return;
    const tir = rencontre().armes[acteur.armeTir];
    const chargeur = tir?.tirSansRecharge ? Infinity : acteur.munitions - (Number($('#tir-metres')?.value) || 0);
    champ.value = champ.dataset.defaut = String(Math.max(1, Math.min(Number(champ.dataset.plafond), chargeur)));
  }

  /** Bandeau d'une série : dés nets et difficulté du test à venir, lus en jouant le test sur une copie (jet fictif), ou le refus du moteur. */
  function majApercuSerie(r, params) {
    const zone = $('#tir-serie-apercu');
    if (!zone) return;
    let net = 0, apres = null;
    try {
      apres = R.tirer(JSON.parse(JSON.stringify(r)), params, { d100: n => { net = n ?? 0; return { jet: 50, candidats: [50] }; }, lancer: () => 0 });
    } catch { apres = null; }
    const erreur = apres?.journal.slice(r.journal.length).find(j => j.type === 'erreur');
    const difficulte = apres?.enAttente?.attaque?.difficulte;
    zone.textContent = erreur ? `Test refusé : ${erreur.texte}`
      : difficulte ? `Test à venir : ${libelleDesNets(net) || 'ni dé bonus ni dé malus'}, difficulté ${LIBELLE_DIFFICULTE[difficulte] ?? difficulte}.` : '';
  }

  /** Engins posés (mines, charges, bombe tuyau : « Sur place », Gardien p. 404) : pas de jet d'attaque, le Gardien les fait exploser puis place les cibles. */
  function rendreEngins(r, acteur) {
    const engins = Object.values(r.armes).filter(a => a.surPlace && a.rayon > 0);
    if (!engins.length) return '';
    return `<fieldset><legend>Faire exploser un engin posé (Gardien p. 404)</legend>
      <label>Engin <select id="declencher-arme">${engins.map(a => `<option value="${esc(a.id)}">${esc(a.nom)} (rayon ${a.rayon} m)</option>`).join('')}</select></label>
      <button type="button" id="declencher" title="Aucun jet : le Gardien choisit ensuite les cibles et leur distance">Faire exploser</button></fieldset>`;
  }

  /**
   * Arme enrayée (Gardien p. 102) : 1D6 rounds de travail (case du dé à la première tentative), puis un test de Mécanique ou de la
   * compétence de l'arme par round. Les cases suivent ce que le moteur demandera (`planAction`).
   */
  function rendreReparation(r, acteur, arme) {
    const rep = acteur.reparation?.armeId === arme.id ? acteur.reparation : null;
    const possibles = R.competencesDeReparation(acteur, arme);
    const parDefaut = R.competenceDeReparation(acteur, arme);
    let corps;
    if (!rep) corps = '<label>Rounds de travail (1D6) <input type="number" min="1" max="6" id="reparer-rounds" data-champ-des="lancer" data-des="1D6" class="d100-inline"></label>';
    else if (rep.dernierRound === r.round) corps = '<small>Déjà une tentative ce round : une par round.</small>';
    else if (rep.faits < rep.rounds) corps = `<small>Round de travail ${rep.faits + 1} sur ${rep.rounds}, sans jet.</small>`;
    else if (!possibles.length) corps = `<small>${esc(acteur.nom)} n’a ni Mécanique ni ${esc(arme.competence)} : impossible de réparer.</small>`;
    else corps = `<label>Test de <select id="reparer-competence">${possibles.map(n => `<option${n === parDefaut ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select></label>
      <label>d100 <input type="number" min="1" max="100" id="reparer-d100" data-champ-des="d100" data-des="d100" class="d100-inline" aria-label="d100 réparation"></label>`;
    return `<fieldset><legend>${esc(arme.nom)} enrayée</legend>${corps}
      <button type="button" id="reparer" title="1D6 rounds, puis un test de Mécanique ou de ${esc(arme.competence)}, une tentative par round (Gardien p. 102)">Réparer</button></fieldset>`;
  }

  // Paramètres de chaque action tels que le formulaire les donne : lus par le clic sur le bouton et par `majDesNets` (mêmes dés prédits que joués).
  const paramsMelee = acteur => {
    const mode = $('#melee-mode').value, contre = mode === 'contre';
    return { attaquantId: acteur.id, cibleId: $('#melee-cible').value, mode: contre ? 'rendre' : mode, bonus: nombre('#melee-bonus'), malus: nombre('#melee-malus'),
      natures: naturesCochees('melee'), ...(contre ? { contre: lireButs('melee-contre') } : {}) };
  };

  /** Manœuvre du formulaire : se libérer est une manœuvre contre celui qui tient, les autres buts visent la cible choisie. */
  const paramsManoeuvre = acteur => {
    const mode = $('#man-mode').value, contre = mode === 'contre';
    const cibleId = $('#man-cible').value;
    const base = { ...lireButs('man'), competence: $('#man-competence').value, mode: contre ? 'rendre' : mode, ...(contre ? { contre: lireButs('man-contre') } : {}),
      bonus: nombre('#man-bonus'), malus: nombre('#man-malus'), bonusCible: nombre('#man-bonus-cible'), malusCible: nombre('#man-malus-cible') };
    const action = (s, p, des) => (p.but === 'liberer' ? R.seLiberer(s, { id: acteur.id, cibleId, ...p }, des) : R.manoeuvrer(s, { attaquantId: acteur.id, cibleId, ...p }, des));
    return { base, action, mode, contre };
  };

  const paramsTir = acteur => ({ tireurId: acteur.id, cibleId: $('#tir-cible').value, distance: nombre('#tir-distance'),
    couvert: $('#tir-couvert').checked, plonge: $('#tir-plonge').checked, dansMelee: $('#tir-melee').checked, natures: naturesCochees('tir'),
    bonus: nombre('#tir-bonus'), malus: nombre('#tir-malus'), cibleRapide: $('#tir-rapide')?.checked === true, deplace: $('#tir-deplace')?.checked === true,
    munition: $('#tir-munition')?.value || null, difficulteTranche: $('#tir-difficulte')?.value || null,
    ...($('#tir-portee') ? { portee: nombre('#tir-portee') } : {}), ...($('#tir-charges') ? { charges: nombre('#tir-charges') } : {}), ...($('#tir-foulee')?.checked ? { foulee: true } : {}),
    // Série de tirs : taille de la salve (automatique) et mètres depuis la cible précédente ; vides, le moteur prend son défaut ou refuse.
    ...($('#tir-salve') && $('#tir-salve').value !== '' ? { balles: Number($('#tir-salve').value) } : {}),
    ...($('#tir-metres') ? { metres: $('#tir-metres').value === '' ? null : Number($('#tir-metres').value) } : {}) });

  /** « Arme visée » : seulement ce que la cible de la manœuvre tient en main ; deux armes, le MJ choisit ; aucune, le but est refusé par le moteur. */
  function majArmesVisees(gardees = null) {
    const r = rencontre(), acteur = r && R.acteurCourant(r);
    if (!acteur) return;
    for (const [prefixe, victime] of [['man', $('#man-cible')?.value], ['man-contre', acteur.id], ['melee-contre', acteur.id]]) {
      const select = $(`#${prefixe}-arme`);
      if (!select) continue;
      const visible = $(`#${prefixe}-but`)?.value === 'desarmer';
      select.closest('label').hidden = !visible;
      const tenues = victime ? R.armesDesarmables(r, victime) : [];
      const avant = gardees?.get(`${prefixe}-arme`) ?? select.value;
      select.innerHTML = (tenues.length === 1 ? '' : `<option value="">${tenues.length ? '— choisir —' : 'aucune arme tenue'}</option>`)
        + tenues.map(t => `<option value="${t.cle}">${esc(t.nom)}</option>`).join('');
      if (tenues.some(t => t.cle === avant)) select.value = avant;
    }
  }

  return {
    defenseZoneHtml, majMeleeDefense, majContre, optionsModes, majModesDefense, majTirPlonger, champsBut, majNatures, majTirCible,
    majTirPlonge, majTirFonte, viserHtml, visable, rendreTir, majTirMode, majTirMetres, majSalve, majApercuSerie, rendreEngins,
    rendreReparation, paramsMelee, paramsManoeuvre, paramsTir, majArmesVisees
  };
}
