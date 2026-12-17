/**
 * Glossaire unique des termes de règle Warhammer V5 (EV-01) : un résumé court, le livre et la page imprimée.
 * Règle : le texte vient du livre. Une entrée sans résumé sourcé (résumé vide ou page absente) reste vide et ne produit
 * aucune infobulle : rien n'est inventé. Les qualités d'armes ne sont pas dupliquées ici ; elles se lisent dans le
 * registre des mots-clés (effet, source et page par entrée), voir js/ui/glossaire-infobulles.js.
 */
import { V5_RULES } from './v5-rules.js';

export const LIVRE_DE_BASE_V5 = 'Livre de base V5';

const normaliser = valeur => String(valeur ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLocaleLowerCase('fr-FR').trim();
export const cleTerme = normaliser;

// Résumés des États : repris tels quels de js/data/v5-rules.js (fiche « États V5 »), lignes « Nom : effet ».
const resumesEtats = (() => {
  const table = new Map();
  const fiche = V5_RULES.find(rule => rule.id === 'v5-etats');
  for (const section of fiche?.sections || []) for (const ligne of section.ul || []) {
    const trouve = /^([^:(]+?)(?: \([^)]*\))? : (.+)$/su.exec(ligne);
    if (trouve) table.set(normaliser(trouve[1]), trouve[2].trim());
  }
  return table;
})();

// Page imprimée de chaque État dans le livre (liste « Master Condition List », pp. 185–187). « Blessé » n'y figure pas : vide.
const ETATS = [
  ['Enflammé', 185], ['Souillé', 185], ['Hémorragique', 185], ['Aveuglé', 185], ['Brisé', 185],
  ['Assourdi', 186], ['Enchevêtré', 186], ['Exténué', 186], ['Empoisonné', 186], ['À terre', 186], ['Sonné', 186],
  ['Surpris', 187], ['Inconscient', 187], ['Blessé', null]
];

const entree = (id, noms, resume, page) => Object.freeze({ id, noms: Object.freeze(noms), resume: resume || '', livre: LIVRE_DE_BASE_V5, page: page ?? null });

const entreesEtats = ETATS.map(([nom, page]) => entree(`etat-${normaliser(nom).replace(/\s+/g, '-')}`, [nom], resumesEtats.get(normaliser(nom)), page));

// Transcrit du livre (anglais) en français. Suffocation et Noyade : « Drowning and Suffocation », p. 169 imprimée
// (la p. 181 citée par le livre français et par certains sorts est la pagination française, pas celle du livre V5 EN).
const entreesTranscrites = [
  entree('suffocation', ['Suffocation'], 'Chaque Round de suffocation fait perdre 1 Blessure. À 0 Blessure, l’État Inconscient est immédiat ; la mort par suffocation survient ensuite en BE Rounds. Retenir son souffle : BE × 10 secondes sans Test.', 169),
  entree('noyade', ['Noyade'], 'Mêmes règles que la Suffocation : 1 Blessure perdue par Round, Inconscient à 0 Blessure, puis mort par noyade en BE Rounds. Retenir son souffle : BE × 10 secondes sans Test.', 169),
  entree('fracture-mineure', ['Fracture mineure'], 'Os fracturé mais encore aligné : il peut guérir sans Soins médicaux. La localisation est inutilisable jusqu’à la guérison, en 30 + 1d10 jours.', 177),
  entree('fracture-majeure', ['Fracture majeure'], 'Os gravement brisé, peu susceptible de guérir correctement sans Soins médicaux. Mêmes règles que la fracture mineure ; la guérison prend 10 jours de plus.', 177),
  entree('dechirure-mineure', ['Déchirure mineure'], 'Muscle foulé ou déchiré : −1 DR aux Tests impliquant la localisation (Mouvement réduit de moitié pour une jambe). Guérison partielle en 30 − BE jours.', 177),
  entree('dechirure-majeure', ['Déchirure majeure'], 'Mêmes effets que la déchirure mineure, avec −2 DR aux Tests. Après 30 − BE jours la pénalité passe à −1 DR ; guérison complète après 30 − BE jours de plus.', 177),
  entree('amputation', ['Amputation'], 'Critique marqué « Amputation (Difficulté) » : réussir un Test d’Endurance de cette difficulté, sinon gagner À terre ; échec (−1 DR) ou pire : aussi Sonné ; échec impressionnant (−4 DR ou pire) : Inconscient. Guérison seulement par chirurgie.', 178),
  // Livre de base V5, anglais v3, p. 179–180. Les séquelles utilisent aussi les noms anglais.
  entree('blessure-purulente', ['Blessure purulente', 'Plaie purulente', 'Plaies purulentes', 'Festering Wound'],
    'Fièvre et malaise après 1d10 jours, ou immédiatement si la blessure résulte d’une autre maladie ou d’une infection. Les symptômes durent jusqu’à la guérison.', 180),
  entree('pourriture-du-sang', ['Pourriture du sang', 'Blood Rot'],
    'Fièvre et malaise immédiats pendant 1d10 jours. Test quotidien d’Endurance à +2 DR (p. 181). Au premier échec, Inconscient jusqu’à la fin de ce symptôme. Au deuxième, mort.', 179)
];

export const V5_GLOSSAIRE = Object.freeze([...entreesEtats, ...entreesTranscrites]);

/** Vrai si l'entrée est exploitable : résumé non vide, livre et page. Sinon : aucune infobulle. */
export const entreeSourcee = e => Boolean(e && String(e.resume).trim() && e.livre && Number.isInteger(e.page) && e.page > 0);

const index = new Map();
for (const e of V5_GLOSSAIRE) for (const nom of e.noms) index.set(normaliser(nom), e);

/** Entrée sourcée d'un terme (insensible à la casse et aux accents), ou `null`. */
export const termeGlossaire = nom => { const e = index.get(normaliser(nom)); return entreeSourcee(e) ? e : null; };

/** Noms des entrées sourcées, du plus long au plus court (repérage dans un texte). */
export const nomsGlossaire = () => V5_GLOSSAIRE.filter(entreeSourcee).flatMap(e => e.noms).sort((a, b) => b.length - a.length);
