/**
 * Contrastes WCAG AA (4,5 ; 3 pour un grand texte) des textes visibles, dans le thème demandé. Fonds semi-transparents et opacités
 * composés ; commandes désactivées exemptées. Rend la liste des défauts, sans doublon. `portee` : sélecteur des éléments examinés
 * (toute la page par défaut).
 */
export async function contrastes(page, theme, portee = 'body *') {
  const avant = await page.evaluate(t => { const a = document.documentElement.dataset.theme; document.documentElement.dataset.theme = t; return a; }, theme);
  const defauts = await page.evaluate(portee => {
    const ctx = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
    const rgba = c => { ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = c; ctx.fillRect(0, 0, 1, 1); const d = ctx.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
    const poser = (dessus, dessous, a = dessus[3]) => [0, 1, 2].map(i => dessus[i] * a + dessous[i] * (1 - a)).concat(1);
    const lum = c => { const [r, g, b] = c.map(v => { const x = v / 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
    const fondDe = el => { // de la racine vers l'élément
      const chaine = []; for (let e = el; e; e = e.parentElement) chaine.unshift(e);
      let fond = [255, 255, 255, 1], exterieur = fond, opacite = 1;
      for (const e of chaine) {
        const s = getComputedStyle(e), o = Number(s.opacity);
        if (o < 1) { exterieur = fond; opacite *= o; }
        fond = poser(rgba(s.backgroundColor), fond);
      }
      return { fond, exterieur, opacite };
    };
    const out = new Set();
    for (const el of document.querySelectorAll(portee)) {
      if (el.closest('#ecran-connexion, script, style, option, optgroup, .sr-only') || !el.getClientRects().length || el.matches(':disabled')) continue;
      const champ = el.matches('input:not([type=checkbox]):not([type=radio]):not([type=file]), select, textarea');
      const texte = champ ? (el.value || el.placeholder) : [...el.childNodes].filter(n => n.nodeType === 3).map(n => n.data).join('').trim();
      if (!texte) continue;
      const s = getComputedStyle(el, champ && !el.value && el.placeholder ? '::placeholder' : null);
      const { fond, exterieur, opacite } = fondDe(el);
      let encre = poser(rgba(s.color), fond), f = fond;
      if (opacite < 1) { encre = poser(encre, exterieur, opacite); f = poser(fond, exterieur, opacite); }
      const [a, b] = [lum(encre), lum(f)].sort((x, y) => y - x), ratio = (a + 0.05) / (b + 0.05);
      const px = parseFloat(s.fontSize), grand = px >= 24 || (px >= 18.66 && Number(s.fontWeight) >= 700);
      if (ratio < (grand ? 3 : 4.5)) out.add(`${el.localName}${el.id ? `#${el.id}` : ''}.${[...el.classList].join('.')} « ${texte.slice(0, 24)} » ${ratio.toFixed(2)}${opacite < 1 ? ` (opacité ${opacite.toFixed(2)})` : ''}`);
    }
    return [...out];
  }, portee);
  await page.evaluate(t => { document.documentElement.dataset.theme = t; }, avant);
  return defauts.map(d => `${theme} : ${d}`);
}
