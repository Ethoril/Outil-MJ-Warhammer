/**
 * Écran Jouer d'Imperium : modèle de la frise. Fonctions pures, sans DOM (docs/specs/refonte-imperium/spec.md, sur le modèle de
 * cthulhu/ecran-jouer.js) ; les briques communes viennent de js/ui/socle-ecran.js. Aucune règle n'est recalculée ici : chaque valeur
 * est lue là où `rendreParticipants` (ui-jouer.js) et `ui-psychique.js` la lisent. Un champ absent se lit comme vide, sans rien réécrire.
 */
import { participantCamp } from '../js/core/participant-camp.js';
import { esc } from '../js/ui/socle-jeu.js';
import { cartouchesHtml, jaugeHtml } from '../js/ui/socle-ecran.js';
import * as R from './rencontre.js';
import { seuilWarpDe } from './psychique.js';
import { ETATS, viseUneCible } from './regles.js';
import { rendreAttaqueZone, rendreMine } from './ui-armes.js';
import { LIBELLE_ROLE, LIBELLE_CAMP, LIBELLE_LOCALISATION } from './ui-preparer.js';

/** Textes de la frise, dans l'ordre où l'œil les cherche : Blessures, critiques, Destin (PJ), Charge Warp (psyker), rôle. */
function detailDe(p) {
  const parts = [];
  if (p.blessures != null && p.blessuresMax != null) parts.push(`Blessures ${p.blessures}/${p.blessuresMax}`);
  const aTraiter = (p.critiques ?? []).filter(c => c.traitementRequis && !c.traitee).length;
  if (aTraiter > 0) parts.push(`${aTraiter} critique${aTraiter > 1 ? 's' : ''} à traiter`);
  if (p.kind === 'PJ' && p.destin != null && p.destinMax != null) parts.push(`Destin ${p.destin}/${p.destinMax}`);
  if (p.psyker) parts.push(`Charge Warp ${p.chargeWarp ?? 0}/${seuilWarpDe(p)}`);
  if (p.role) parts.push(LIBELLE_ROLE[p.role] ?? p.role);
  return parts.join(' · ');
}

/**
 * Portraits dans l'ordre du round (`r.ordre`) ; avant le premier round, dans l'ordre des participants, sans rang. Un participant hors de
 * l'ordre (renfort, hors jeu) suit, sans rang. `avecDecision` : ids marqués « à décider » (voir `participantsVises`).
 */
export function portraitsDe(r, avecDecision = new Set()) {
  const ordre = r.ordre ?? [];
  const rangs = new Map(ordre.map((id, i) => [id, i + 1]));
  const acteurId = ordre.length ? R.acteurCourant(r)?.id ?? null : null;
  const rangActeur = rangs.get(acteurId) ?? 0;
  return [...r.participants].sort((a, b) => (rangs.get(a.id) ?? 999) - (rangs.get(b.id) ?? 999)).map(p => {
    const rang = rangs.get(p.id) ?? null;
    const restant = p.blessuresMax != null ? Math.max(0, Number(p.blessuresMax) - (Number(p.blessures) || 0)) : 0;
    return { id: p.id, nom: p.nom, camp: participantCamp({ camp: p.camp, kind: p.kind }), rang, detail: detailDe(p),
      valeur: restant, max: p.blessuresMax ?? 0, tour: acteurId === p.id, joue: rang !== null && rang < rangActeur,
      hors: !R.enJeu(p), cachee: p.cachee === true, decision: avecDecision.has(p.id) };
  });
}

/**
 * Participants que l'attente du moteur (`r.enAttente`) concerne, et eux seuls : une inversion ne marque que le côté qui choisit (`cote`),
 * un tir en mêlée le tireur et les victimes possibles, pas la cible d'origine.
 */
export function participantsVises(r) {
  const e = r.enAttente;
  const ids = new Set();
  if (!e) return ids;
  const connus = new Set(r.participants.map(p => p.id));
  const { id: qui, cibleId, idA, idB } = e.params ?? {};
  const cotes = e.type === 'inversion' ? (e.inversions ?? []).map(i => i.cote) : null;
  const actifs = cotes ? [!cotes.every(c => c === 'defense' || c === 'b') && (qui ?? idA), cotes.includes('defense') && cibleId, cotes.includes('b') && idB]
    : [qui, idA, idB, e.candidats ? null : cibleId];
  for (const id of [e.a, e.b, ...actifs, ...(e.candidats ?? []), ...(e.ids ?? [])]) {
    if (id && connus.has(id)) ids.add(id);
  }
  return ids;
}

/** Armes de l'acteur d'un type, comme les listes d'arme de l'action les proposent (`optionsArmes` de ui-jouer.js). */
const armesDe = (r, acteur, type) => (acteur?.armes ?? []).map(id => r.armes[id]).filter(a => a && a.type === type && (type !== 'tir' || viseUneCible(a)));

/** Les quatre domaines de la rencontre, chacun sa carte et son bloc (`details.domaine[data-domaine]` logé dans le bloc du même nom). */
export const DOMAINES = Object.freeze(['psychique', 'corruption', 'montures', 'vehicules']);

/**
 * Cartes des blocs qui se consultent : les quatre domaines, les zones, l'état de la rencontre et le journal. Toujours présentes, même pendant
 * une décision en attente (le moteur n'accepte alors rien d'autre : leurs commandes sont désactivées, on les lit seulement).
 */
function cartesDeConsultation(r) {
  return [
    { bloc: 'psychique', titre: 'Psychique', detail: 'pouvoirs, Warp' },
    { bloc: 'corruption', titre: 'Corruption', detail: 'suivi, possession' },
    { bloc: 'montures', titre: 'Montures', detail: 'monter, familiers' },
    { bloc: 'vehicules', titre: 'Véhicules', detail: 'conduite' },
    { bloc: 'zones', titre: 'Zones', detail: 'traits, engagements' },
    { bloc: 'rencontre', titre: 'Rencontre', detail: 'options actives' },
    { bloc: 'journal', titre: 'Journal', detail: `${r.journal?.length ?? 0} ligne${(r.journal?.length ?? 0) > 1 ? 's' : ''}` }
  ];
}

/**
 * Cartes de la barre du bas : un bloc du centre chacune, jusqu'à treize. Ni Tirer (sans arme à distance) ni Explosion (rien à proposer) ne sont
 * présentes quand la commande n'existe pas : le rendu de l'action ne les produit pas non plus. Avant le premier round, pas d'acteur : Test et les
 * blocs à consulter (et Explosion si une mine cérébrale est dans la rencontre). « Commencer » n'est pas une carte : il est toujours visible.
 * Pendant une décision en attente, seules les cartes à consulter sont présentes.
 */
export function cartesActions(r, acteur) {
  const consultation = cartesDeConsultation(r);
  if (r.enAttente) return consultation;
  const cartes = [];
  const melee = armesDe(r, acteur, 'melee')[0], tir = armesDe(r, acteur, 'tir')[0];
  if (acteur) cartes.push({ bloc: 'melee', titre: 'Mêlée', detail: melee?.nom ?? 'Mains nues' });
  if (tir) cartes.push({ bloc: 'tir', titre: 'Tirer', detail: tir.nom });
  // Mêmes fonctions que le rendu : la carte est là exactement quand le bloc a quelque chose à montrer.
  const zone = acteur ? rendreAttaqueZone(r, acteur, false) !== '' : false;
  const mine = rendreMine(r, '') !== '';
  if (zone || mine) cartes.push({ bloc: 'explosion', titre: 'Explosion', detail: zone && mine ? 'zone, mine cérébrale' : zone ? 'attaque de zone' : 'mine cérébrale' });
  if (acteur) cartes.push({ bloc: 'tactique', titre: 'Tactique', detail: 'viser, couvert, recharger' }, { bloc: 'soins', titre: 'Soins', detail: 'premiers soins, critiques' });
  cartes.push({ bloc: 'test', titre: 'Test', detail: 'libre ou opposé' }, ...consultation);
  return cartes;
}

/** Titre de la case « À décider » : le compte n'est écrit que s'il y a quelque chose à décider. */
export const titreADecider = n => `À décider${n > 0 ? ` · ${n}` : ''}`;

/**
 * Premier bloc montré : la mêlée (le tir pour qui n'a pas d'arme de mêlée) pendant un tour, le test avant le premier round, aucun pendant
 * une décision en attente (elle a toute la place, les commandes sont désactivées).
 */
export function blocParDefaut(r, acteur, presents) {
  if (r.enAttente) return null;
  const sansMelee = acteur && !armesDe(r, acteur, 'melee').length && armesDe(r, acteur, 'tir').length;
  const voulus = acteur ? [sansMelee ? 'tir' : 'melee', 'melee', 'tir', 'tactique', 'soins', 'test'] : ['test'];
  return voulus.find(b => presents.has(b)) ?? [...presents][0] ?? null;
}

/**
 * Cible marquée après un rendu : la cible gardée si une liste d'attaque la propose encore, sinon ce que la première de ces listes montre
 * vraiment. `listes` : `[{ valeur, options: [ids proposés] }]`. Jamais un cartouche marqué et une liste qui dit autre chose.
 */
export function cibleApresRendu(gardee, listes) {
  const avecOptions = listes.filter(l => l.options.length);
  if (gardee && avecOptions.some(l => l.options.includes(gardee))) return gardee;
  return avecOptions[0]?.valeur || null;
}

/** Cibles possibles, groupées par zone de la rencontre (`r.zones`) ; les retirés et hors de combat n'y sont pas, comme dans les listes de cible. */
export function cartouchesParZone(r, acteur = null) {
  const cibles = r.participants.filter(p => R.enJeu(p) && p.id !== acteur?.id);
  const engages = new Set((r.engages ?? []).flatMap(e => (Array.isArray(e) ? e : [e.a, e.b])));
  const cartouche = p => ({ id: p.id, nom: p.nom, camp: participantCamp({ camp: p.camp, kind: p.kind }),
    detail: [p.blessures != null && p.blessuresMax != null ? `${p.blessures}/${p.blessuresMax}` : null, LIBELLE_CAMP[p.camp] ?? p.camp, engages.has(p.id) ? 'engagé' : null].filter(Boolean).join(' · ') });
  const zones = r.zones.map(zone => ({ zone, cibles: cibles.filter(p => p.zoneId === zone.id).map(cartouche) }));
  const sansZone = cibles.filter(p => !r.zones.some(z => z.id === p.zoneId));
  if (sansZone.length) zones.push({ zone: { id: '', nom: 'Hors zone' }, cibles: sansZone.map(cartouche) });
  return zones.filter(g => g.cibles.length);
}

/** Cartouches en groupes de zone ; le nom de la zone n'est écrit que s'il y en a plusieurs. */
export function cartouchesParZoneHtml(r, acteur = null) {
  return cartouchesParZone(r, acteur).map(g => `<div class="groupe-zone" data-groupe-zone="${esc(g.zone.id)}">${r.zones.length > 1 ? `<h3 class="nom-zone">${esc(g.zone.nom)}</h3>` : ''}<div class="cartouches">${cartouchesHtml(g.cibles)}</div></div>`).join('');
}

/** Fiche de la cible à droite, en lecture : ce qui sert à décider d'une attaque. Les gestes sont dans sa fiche complète. */
export function ficheCibleHtml(r, p) {
  const badges = [];
  const armure = typeof p.armure === 'number' ? (p.armure > 0 ? String(p.armure) : '') : Object.entries(p.armure ?? {}).filter(([, v]) => v).map(([k, v]) => `${LIBELLE_LOCALISATION[k] ?? k} ${v}`).join(', ');
  if (armure) badges.push(['', `Armure ${armure}`]);
  if (p.champForce) badges.push(['', `Champ de force ${p.champForce.nom}${p.champForce.horsService ? ' (hors service)' : p.champForce.actif ? ' (actif)' : ' (inactif)'}`]);
  for (const e of p.etats ?? []) badges.push(['etat', (ETATS.find(x => x.id === e.id)?.libelle ?? e.id) + (e.niveau ? ` (${e.niveau})` : '')]);
  const engagesAvec = (r.engages ?? []).map(e => (Array.isArray(e) ? e : [e.a, e.b])).filter(e => e.includes(p.id)).map(e => r.participants.find(x => x.id === (e[0] === p.id ? e[1] : e[0]))?.nom).filter(Boolean);
  if (engagesAvec.length) badges.push(['', `Engagé avec ${engagesAvec.join(', ')}`]);
  const zone = r.zones?.find(z => z.id === p.zoneId)?.nom;
  if (zone) badges.push(['', `Zone : ${zone}`]);
  const restant = p.blessuresMax != null ? Math.max(0, Number(p.blessuresMax) - (Number(p.blessures) || 0)) : 0;
  return `<div class="cadre fiche-cible" data-fiche-cible="${esc(p.id)}" hidden><h2>Cible</h2><h3>${esc(p.nom)}</h3>
    ${p.blessures != null && p.blessuresMax != null ? jaugeHtml({ nom: 'Blessures', valeur: restant, max: p.blessuresMax, texte: `${p.blessures}/${p.blessuresMax}` }) : ''}
    <p>${badges.map(([ton, t]) => `<span class="badge${ton ? ` ${ton}` : ''}">${esc(t)}</span>`).join(' ')}</p>
    <p><button type="button" data-nav data-voir-fiche="${esc(p.id)}">Voir sa fiche</button></p></div>`;
}

/** Fiche de la cible sans cible : une courte ligne. */
export const ficheCibleVideHtml = () => '<div class="cadre fiche-cible" data-fiche-cible-vide><h2>Cible</h2><p class="rien"><small>Aucune cible choisie.</small></p></div>';
