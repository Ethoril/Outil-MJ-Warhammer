/** Attente active d'une condition évaluée dans la page, synchrone ou asynchrone.
 *  `page.waitForFunction(async () => …)` ne convient pas : la fonction rend une promesse, valeur toujours vraie,
 *  et l'attente cède aussitôt, même si la condition est fausse. Ici, chaque essai attend la réponse réelle
 *  de la page ; on recommence jusqu'au délai, puis on échoue en nommant la condition.
 *  Une erreur d'évaluation (page en cours de rechargement, donnée pas encore là) compte comme « pas encore ». */
export async function attendre(page, condition, arg, { delai = 15000, pas = 100, message = '' } = {}) {
  const fin = Date.now() + delai;
  let derniereErreur = null;
  for (;;) {
    try {
      const valeur = await page.evaluate(condition, arg);
      if (valeur) return valeur;
      derniereErreur = null;
    } catch (erreur) {
      derniereErreur = erreur;
    }
    if (Date.now() >= fin) {
      const texte = String(condition).replace(/\s+/g, ' ').slice(0, 240);
      throw new Error(`${message || 'Condition jamais remplie'} après ${delai} ms : ${texte}`
        + (derniereErreur ? ` (dernière erreur : ${derniereErreur.message})` : ''), { cause: derniereErreur || undefined });
    }
    await new Promise(done => setTimeout(done, pas));
  }
}
