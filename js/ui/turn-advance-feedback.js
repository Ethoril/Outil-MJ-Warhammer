/** Audit 1.5 — « Terminer le tour » / « Jouer son tour maintenant » : un aperçu de transition non appliqué ne doit
 *  jamais rester silencieux, et la fenêtre d'effets ne s'ouvre que si elle a réellement des champs à remplir.
 *  `openDialog: true` → ouvrir `openV5EffectInputDialog` ; `toast` → afficher ce message au MJ (jamais un no-op). */
export function turnAdvanceFeedback(result) {
  if (!result || result.status === 'cancelled') return { openDialog: false, toast: null };
  if (result.status === 'requires-input' && Array.isArray(result.requests) && result.requests.length > 0) return { openDialog: true, toast: null };
  if (result.status === 'stale' || result.status === 'ready' || result.status === 'applied' || result.ok === true) return { openDialog: false, toast: null };
  const text = typeof result.error === 'string' && result.error.trim() ? result.error : `Le tour n’a pas pu avancer (${result.status || 'état inconnu'}).`;
  return { openDialog: false, toast: { text, type: 'error' } };
}
