// Page Imperium ouverte avec une rencontre en cours : deux PJ, un ennemi, deux Zones.
import { ouvrir, RACINE } from './page-jeu.helper.mjs';
export const R = await import(RACINE + 'imperium/rencontre.js');
const { ajouterProfil } = await import(RACINE + 'imperium/profils.js');
export const pj = (id, nom, Ag, plus = {}) => ({ id, nom, kind: 'PJ', camp: 'pj', taille: 'moyenne', vitesse: 'normale',
  carac: { CC: 40, CT: 40, F: 30, E: 40, Ag, Int: 40, Per: 40, FM: 40, Soc: 40 }, competences: {}, armure: 0, armes: [], resolution: 3, destinMax: 3, ...plus });
export async function pageImperium({ rencontre = true, commencer = true } = {}) {
  const page = await ouvrir('imperium');
  page.seance.agir('prep', etat => {
    let reserve = ajouterProfil(etat.reserve, pj('alix', 'Alix', 20));
    reserve = ajouterProfil(reserve, pj('boris', 'Boris', 70));
    let r = null;
    if (rencontre) {
      r = R.composerRencontre(reserve, ['alix', 'boris', 'ganger'], { zones: [{ id: 'z1', nom: 'Hangar', traits: [] }, { id: 'z2', nom: 'Quai', traits: [] }] });
      if (commencer) r = R.commencerRound(r, { des: { d100: () => 50, lancer: () => 5 } });
    }
    return { ...etat, reserve, rencontre: r };
  }, null);
  return page;
}
export const texteDe = select => select.selectedOptions[0]?.text;
