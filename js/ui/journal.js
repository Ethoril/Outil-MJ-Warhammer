/**
 * Journal affiché de la rencontre : une ligne par entrée `{ type, round, texte }`, la dernière en vue.
 * Socle commun à Cthulhu et à L'Ombre : n'importer ici rien d'un jeu.
 */
import { esc } from './socle-jeu.js';

export const journalHtml = journal => `<ol id="journal">${journal.map(l => `<li class="j-${esc(l.type)}">${l.round ? `<span class="r">R${l.round}</span> ` : ''}${esc(l.texte)}</li>`).join('')}</ol>`;

export function defilerJournal() {
  const journal = document.querySelector('#journal');
  journal.scrollTop = journal.scrollHeight;
}
