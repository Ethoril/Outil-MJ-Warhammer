/**
 * Écran Jouer de Cthulhu : modèles de la frise et de la barre d'actions, fiche de la cible. Fonctions pures, sans DOM
 * (docs/specs/refonte-cthulhu/spec.md) ; les briques communes viennent de js/ui/socle-ecran.js.
 */
import { participantCamp } from '../js/core/participant-camp.js';
import { esc } from '../js/ui/socle-jeu.js';
import { jaugeHtml } from '../js/ui/socle-ecran.js';
import * as R from './rencontre.js';

const LIBELLE_ETAT = { inconscient: 'Inconscient', mourant: 'Mourant', mort: 'Mort' };

/** Portraits dans l'ordre du round ; hors de l'ordre (cachés, morts, scène d'enquête) à la suite, sans rang. */
export function portraitsDe(r, avecDecision = new Set()) {
  const rangs = new Map((r.ordre ?? []).map((o, i) => [o.id, { rang: i + 1, dex: o.dex }]));
  const acteur = r.round ? R.acteurCourant(r) : null;
  const rangActeur = rangs.get(acteur?.id)?.rang ?? 0;
  return [...r.participants].sort((a, b) => (rangs.get(a.id)?.rang ?? 99) - (rangs.get(b.id)?.rang ?? 99)).map(p => {
    const o = r.round ? rangs.get(p.id) : null;
    const etat = p.cachee ? 'Cachée' : LIBELLE_ETAT[p.etat] ?? `DEX ${o?.dex ?? p.carac.DEX}`;
    return { id: p.id, nom: p.nom, camp: participantCamp({ camp: p.camp, kind: p.kind }), rang: o?.rang ?? null,
      detail: `${etat} · ${p.kind === 'PJ' && p.etat === 'actif' ? `SAN ${p.san}` : `${p.pv}/${p.pvMax}`}`,
      valeur: p.pv, max: p.pvMax, tour: acteur?.id === p.id, joue: Boolean(o) && o.rang < rangActeur,
      hors: p.etat === 'mort', cachee: p.cachee === true, decision: avecDecision.has(p.id) };
  });
}

/** Cartes de la barre du bas ; `resolution` : l'action en attente remplace les actions du tour, les outils restent. */
export function cartesActions(r, acteur, { resolution = false, viser = false } = {}) {
  const cartes = [];
  const tour = Boolean(r.round && acteur && !resolution);
  if (resolution) cartes.push({ bloc: 'resolution', titre: r.enAttente ? 'Résolution' : r.serieTir ? 'Série de tirs' : 'Rencontre', detail: r.enAttente ? 'action en attente' : r.serieTir ? 'test suivant' : '' });
  if (tour) {
    const melee = r.armes[acteur.armeMelee], tir = r.armes[acteur.armeTir];
    const valeur = arme => `${arme.competence} ${acteur.competences[arme.competence] ?? '?'}`;
    if (melee) cartes.push({ bloc: 'melee', titre: 'Mêlée', detail: `${melee.nom} · ${valeur(melee)}` });
    if (tir) cartes.push({ bloc: 'tir', titre: 'Tirer', detail: `${tir.nom} · ${valeur(tir)}` });
    if (viser) cartes.push({ bloc: 'viser', titre: 'Viser', detail: 'passe le tour, 1 dé bonus ensuite' });
    cartes.push({ bloc: 'manoeuvre', titre: 'Manœuvre', detail: 'saisir, désarmer, mettre à terre' });
    cartes.push({ bloc: 'sort', titre: 'Sort', detail: `PM ${R.pmDe(acteur)}/${R.pmMaxDe(acteur)}` });
  }
  const cachees = r.participants.filter(p => p.cachee).length;
  const effets = R.effetsSortsActifs(r).length, auSol = (r.auSol ?? []).length;
  cartes.push({ bloc: 'test', titre: 'Test', detail: 'simple ou opposé, Chance' },
    { bloc: 'horreur', titre: 'Horreur', detail: cachees ? `${cachees} créature${cachees > 1 ? 's' : ''} cachée${cachees > 1 ? 's' : ''}` : 'jet de SAN' },
    { bloc: 'magie', titre: 'Magie en cours', detail: effets ? `${effets} effet${effets > 1 ? 's' : ''}` : 'effets, points de magie' },
    { bloc: 'autres', titre: 'Autres', detail: auSol ? `${auSol} arme${auSol > 1 ? 's' : ''} au sol` : 'engins, marques, carte' },
    { bloc: 'journal', titre: 'Journal', detail: r.journal.at(-1)?.texte ?? '' });
  return cartes;
}

/** Premier bloc montré : la résolution, sinon le tir d'une arme prête, la mêlée, ou le test hors combat. */
export function blocParDefaut(r, acteur, presents) {
  const voulu = presents.has('resolution') ? 'resolution' : acteur?.armeFeuPrete && presents.has('tir') ? 'tir' : 'melee';
  return [voulu, 'melee', 'tir', 'manoeuvre', 'test'].find(b => presents.has(b)) ?? [...presents][0] ?? null;
}

/** Fiche de la cible, en lecture : ce qui sert à décider d'une attaque. Les gestes sont dans sa fiche complète. */
export function ficheCibleHtml(r, p) {
  const c = p.competences ?? {};
  const infos = [`Corps à corps ${c['Corps à corps'] ?? '?'}`, `Esquive ${c.Esquive ?? '?'}`, `Impact ${p.impact}`];
  if (p.armure) infos.push(`Armure ${p.armure}`);
  const alertes = [];
  if (p.reductionFeu) alertes.push('Armes à feu : dégâts ÷ 2');
  if (p.reductionPerforantes) alertes.push('Armes qui empalent : dégâts réduits');
  if (p.immuniteSauf) alertes.push('Immunité : voir le profil');
  if (p.blessureGrave) alertes.push('Blessure grave');
  if (LIBELLE_ETAT[p.etat]) alertes.push(LIBELLE_ETAT[p.etat]);
  return `<div class="cadre fiche-cible" data-fiche-cible="${esc(p.id)}" hidden><h2>Cible</h2><h3>${esc(p.nom)}</h3>
    ${jaugeHtml({ nom: 'PV', valeur: p.pv, max: p.pvMax })}
    <p>${infos.map(t => `<span class="badge">${esc(t)}</span>`).join('')}${alertes.map(t => `<span class="badge grave">${esc(t)}</span>`).join('')}</p>
    <p><button type="button" data-nav data-voir-fiche="${esc(p.id)}">Voir sa fiche</button></p></div>`;
}
