// Mini DOM pour l'audit du 21/12/2026 : exécute la VRAIE interface (texte source inchangé, sauf la porte de connexion,
// le menu des jeux et le thème, retirés) de imperium/, cthulhu/ et ombre/ sous Node. Lecture seule du dépôt.
import { readFileSync, writeFileSync, rmSync } from 'node:fs';
import '../../../node_modules/fake-indexeddb/auto/index.mjs';

export const RACINE = new URL('../../../', import.meta.url).href;
const VIDES = new Set(['input', 'br', 'hr', 'img', 'meta', 'link']);
const ENTITES = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'", nbsp: ' ' };
const decoder = s => s.replace(/&(amp|lt|gt|quot|#39|nbsp);/g, (_, e) => ENTITES[e]);
const kebab = s => s.replace(/[A-Z]/g, c => '-' + c.toLowerCase());

class Noeud {}
class Texte extends Noeud {
  constructor(t) { super(); this.data = t; this.parentElement = null; }
  get textContent() { return this.data; }
}
export class El extends Noeud {
  constructor(tag) {
    super();
    this.localName = tag; this.tagName = tag.toUpperCase(); this.attrs = new Map(); this.childNodes = []; this.parentElement = null;
    this._ec = {}; this.style = {}; this.scrollTop = 0; this.scrollHeight = 0;
    const attrs = this.attrs;
    const cle = k => 'data-' + kebab(k);
    this.dataset = new Proxy({}, {
      get: (_, k) => (typeof k === 'string' ? attrs.get(cle(k)) : undefined),
      set: (_, k, v) => { attrs.set(cle(k), String(v)); return true; },
      deleteProperty: (_, k) => { attrs.delete(cle(k)); return true; },
      has: (_, k) => attrs.has(cle(k))
    });
    const lire = () => new Set((attrs.get('class') ?? '').split(/\s+/).filter(Boolean));
    const poser = s => attrs.set('class', [...s].join(' '));
    this.classList = {
      contains: c => lire().has(c),
      add: (...c) => { const s = lire(); c.forEach(x => s.add(x)); poser(s); },
      remove: (...c) => { const s = lire(); c.forEach(x => s.delete(x)); poser(s); },
      toggle: (c, f) => { const s = lire(); const on = f ?? !s.has(c); if (on) s.add(c); else s.delete(c); poser(s); return on; },
      [Symbol.iterator]: () => lire()[Symbol.iterator]()
    };
  }
  get children() { return this.childNodes.filter(n => n instanceof El); }
  get lastElementChild() { return this.children.at(-1) ?? null; }
  get firstElementChild() { return this.children[0] ?? null; }
  getAttribute(n) { return this.attrs.get(n) ?? null; }
  setAttribute(n, v) { this.attrs.set(n, String(v)); }
  hasAttribute(n) { return this.attrs.has(n); }
  removeAttribute(n) { this.attrs.delete(n); }
  get className() { return this.attrs.get('class') ?? ''; }
  set className(v) { this.attrs.set('class', v); }
  get type() { return this.attrs.get('type') ?? (this.localName === 'input' ? 'text' : ''); }
  set type(v) { this.attrs.set('type', v); }
  get textContent() { return this.childNodes.map(n => n.textContent).join(''); }
  set textContent(t) { this.childNodes = []; if (t !== '') this.append(String(t)); }
  get text() { return this.textContent.trim(); }
  get options() { return this.querySelectorAll('option'); }
  get selectedOptions() {
    const o = this.options;
    if (this.hasAttribute('multiple')) return o.filter(x => x.selected);
    const c = o.filter(x => x._s).at(-1) ?? o.find(x => !x.disabled);
    return c ? [c] : [];
  }
  get selected() { return this._s ?? this.attrs.has('selected'); }
  set selected(v) { this._s = !!v; }
  get value() {
    if (this.localName === 'select') return this.selectedOptions[0]?.value ?? '';
    if (this.localName === 'option') return this.attrs.get('value') ?? this.text;
    if (this.localName === 'textarea') return this._v ?? this.textContent;
    if (this.localName === 'input') return this._v ?? this.attrs.get('value') ?? (['checkbox', 'radio'].includes(this.type) ? 'on' : '');
    return this.attrs.get('value') ?? '';
  }
  set value(v) {
    if (this.localName === 'select') { for (const o of this.options) o._s = o.value === String(v); return; }
    this._v = String(v ?? '');
  }
  get checked() { return this._c ?? this.attrs.has('checked'); }
  set checked(v) { this._c = !!v; }
  get innerHTML() { return this._html ?? ''; }
  set innerHTML(h) { this._html = h; this.childNodes = []; analyser(h, this); }
  insertAdjacentHTML(pos, h) { if (pos !== 'beforeend') throw new Error(pos); analyser(h, this); }
  _entrer(x, p) { if (typeof x === 'string') x = new Texte(x); if (x.parentElement) x.parentElement._oter(x); x.parentElement = p; return x; }
  _oter(x) { this.childNodes = this.childNodes.filter(n => n !== x); x.parentElement = null; }
  append(...l) { for (const x of l) { const n = this._entrer(x, this); this.childNodes.push(n); } }
  replaceChildren(...l) { this.childNodes = []; this.append(...l); }
  appendChild(x) { this.append(x); return x; }
  after(...l) {
    const p = this.parentElement;
    let ref = this;
    for (const x of l) { const n = this._entrer(x, p); p.childNodes.splice(p.childNodes.indexOf(ref) + 1, 0, n); ref = n; }
  }
  insertAdjacentElement(pos, x) { if (pos !== 'afterend') throw new Error(pos); this.after(x); return x; }
  remove() { if (this.parentElement) this.parentElement._oter(this); }
  contains(x) { for (let e = x; e; e = e.parentElement) if (e === this) return true; return false; }
  focus() { globalThis.document.activeElement = this; }
  // Aucune mise en page ici : tout est à la même place, rien ne défile.
  getBoundingClientRect() { return { top: 0, bottom: 0, left: 0, right: 0, width: 0, height: 0 }; }
  scrollIntoView() {}
  matches(sel) { return lireSel(sel).some(ch => correspond(this, ch)); }
  closest(sel) { for (let e = this; e; e = e.parentElement) if (e.matches(sel)) return e; return null; }
  querySelectorAll(sel) {
    const l = lireSel(sel), out = [];
    const visiter = n => { for (const c of n.children) { if (l.some(ch => correspond(c, ch))) out.push(c); visiter(c); } };
    visiter(this);
    return out;
  }
  querySelector(sel) { return this.querySelectorAll(sel)[0] ?? null; }
  addEventListener(t, f) { (this._ec[t] ??= []).push(f); }
  removeEventListener(t, f) { this._ec[t] = (this._ec[t] ?? []).filter(x => x !== f); }
  dispatchEvent(ev) {
    let stop = false;
    const e = { type: ev.type, target: this, preventDefault() {}, stopPropagation() { stop = true; } };
    for (let n = this; n && !stop; n = n.parentElement) {
      for (const f of n._ec[ev.type] ?? []) f.call(n, e);
      if (!ev.bubbles) return true;
    }
    if (!stop) for (const f of globalThis.document._ec[ev.type] ?? []) f(e);
    return true;
  }
  click() { if (!this.disabled) this.dispatchEvent({ type: 'click', bubbles: true }); }
}
for (const p of ['hidden', 'disabled', 'open', 'multiple']) {
  Object.defineProperty(El.prototype, p, {
    get() { return this.attrs.has(p); },
    set(v) { if (v) this.attrs.set(p, ''); else this.attrs.delete(p); }
  });
}
for (const p of ['id', 'name', 'title', 'placeholder', 'min', 'max']) {
  Object.defineProperty(El.prototype, p, { get() { return this.attrs.get(p) ?? ''; }, set(v) { this.attrs.set(p, String(v)); } });
}

function analyser(html, racine) {
  const re = /<!--[\s\S]*?-->|<\/([a-zA-Z0-9]+)\s*>|<([a-zA-Z0-9]+)((?:\s+[^\s=>/]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?)*)\s*\/?>|[^<]+|</g;
  let cur = racine, m;
  while ((m = re.exec(html))) {
    if (m[1]) {
      const t = m[1].toLowerCase();
      for (let e = cur; e && e !== racine; e = e.parentElement) if (e.localName === t) { cur = e.parentElement; break; }
      continue;
    }
    if (m[2]) {
      const t = m[2].toLowerCase(), el = new El(t);
      for (const a of (m[3] ?? '').matchAll(/([^\s=>/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) {
        el.attrs.set(a[1].toLowerCase(), decoder(a[2] ?? a[3] ?? a[4] ?? ''));
      }
      if (t === 'option' && el.attrs.has('selected')) el._s = true;
      cur.append(el);
      if (!VIDES.has(t)) cur = el;
      continue;
    }
    if (!m[0].startsWith('<!--')) cur.append(decoder(m[0]));
  }
}

const cache = new Map();
function decouper(s, sep) {
  const out = [];
  let c = '', p = 0, q = null;
  for (let i = 0; i < s.length; i++) {
    const x = s[i];
    if (x === '\\') { c += x + s[++i]; continue; }
    if (q) { if (x === q) q = null; } else if (x === '"' || x === "'") q = x; else if (x === '[' || x === '(') p++; else if (x === ']' || x === ')') p--;
    if (!q && !p && sep.test(x)) { out.push(c); c = ''; } else c += x;
  }
  out.push(c);
  return out.map(x => x.trim()).filter(Boolean);
}
const nu = s => s.replace(/\\(.)/g, '$1');
function lireComposant(comp, sel) {
  const tests = [];
  let s = comp, m;
  while (s) {
    if ((m = /^[a-zA-Z][\w-]*/.exec(s))) { const t = m[0].toLowerCase(); tests.push(e => e.localName === t); }
    else if ((m = /^#((?:\\.|[\w-]|[^\x00-\x7f])+)/.exec(s))) { const i = nu(m[1]); tests.push(e => e.id === i); }
    else if ((m = /^\.([\w-]+)/.exec(s))) { const c = m[1]; tests.push(e => e.classList.contains(c)); }
    else if ((m = /^\[([\w-]+)(?:(\^=|\$=|\*=|=)(?:"((?:\\.|[^"])*)"|'([^']*)'|([^\]]*)))?\]/.exec(s))) {
      const a = m[1], op = m[2], v = nu(m[3] ?? m[4] ?? m[5] ?? '');
      tests.push(e => {
        if (!e.attrs.has(a)) return false;
        const x = e.attrs.get(a);
        return !op || (op === '=' ? x === v : op === '^=' ? x.startsWith(v) : op === '$=' ? x.endsWith(v) : x.includes(v));
      });
    } else if ((m = /^:checked/.exec(s))) tests.push(e => e.checked);
    else if ((m = /^:not\(([^)]*)\)/.exec(s))) { const n = m[1]; tests.push(e => !e.matches(n)); }
    else throw new Error('sélecteur non géré : ' + sel);
    s = s.slice(m[0].length);
  }
  return tests;
}
function lireSel(sel) {
  if (!cache.has(sel)) cache.set(sel, decouper(sel, /,/).map(ch => decouper(ch.replace(/\s*>\s*/g, ' '), /\s/).map(c => lireComposant(c, sel))));
  return cache.get(sel);
}
function correspond(el, ch) {
  let i = ch.length - 1;
  if (!ch[i].every(t => t(el))) return false;
  let e = el.parentElement;
  for (i--; i >= 0; i--) {
    while (e && !ch[i].every(t => t(e))) e = e.parentElement;
    if (!e) return false;
    e = e.parentElement;
  }
  return true;
}

class FormulaireLu {
  constructor(f) {
    this.l = f.querySelectorAll('input, select, textarea')
      .filter(e => e.name && !e.disabled && (!['checkbox', 'radio'].includes(e.type) || e.checked)).map(e => [e.name, e.value]);
  }
  get(n) { return this.l.find(x => x[0] === n)?.[1] ?? null; }
  getAll(n) { return this.l.filter(x => x[0] === n).map(x => x[1]); }
  has(n) { return this.l.some(x => x[0] === n); }
}

/** Lance la page `jeu` ; rend des gestes d'utilisateur. `Canal` : classe qui tient lieu de BroadcastChannel (sans elle, pas de carte). */
export async function ouvrir(jeu, { Canal } = {}) {
  const html = readFileSync(new URL(jeu + '/index.html', RACINE), 'utf8').replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '');
  const body = new El('body');
  analyser(html.slice(html.indexOf('<body>') + 6, html.indexOf('</body>')), body);
  const doc = {
    body, activeElement: null, documentElement: new El('html'), _ec: {},
    createElement: t => new El(t), querySelector: s => body.querySelector(s), querySelectorAll: s => body.querySelectorAll(s),
    getElementById: i => body.querySelectorAll('[id]').find(e => e.id === i) ?? null,
    addEventListener(t, f) { (this._ec[t] ??= []).push(f); }, removeEventListener() {}
  };
  globalThis.indexedDB = new IDBFactory(); // aucune sauvegarde d'une page précédente
  Object.assign(globalThis, {
    document: doc, window: globalThis, Element: El, HTMLElement: El, HTMLDetailsElement: El, FormData: FormulaireLu,
    confirm: () => true, BroadcastChannel: Canal, CSS: { escape: s => String(s).replace(/[^\w-]/g, c => '\\' + c) }
  });
  // Lot 7A : la sortie sûre et le thème sont branchés par le socle commun (js/ui/socle-jeu.js) ; on les retire de sa copie.
  const suffixe = jeu + '-' + process.pid + '-' + Date.now() + '.mjs';
  const socleReel = new URL('js/ui/socle-jeu.js', RACINE);
  const copieSocle = new URL('./socle-gen-' + suffixe, import.meta.url);
  const srcSocle = readFileSync(socleReel, 'utf8')
    .replace(/from '(\.[^']+)'/g, (_, p) => "from '" + new URL(p, socleReel).href + "'")
    .replace('sortie = brancherSortieJeu(seance, exporter);', '')
    .replace('initThemeManager();', '');
  const src = readFileSync(new URL(jeu + '/app.js', RACINE), 'utf8')
    .replace(/from '(\.[^']+)'/g, (_, p) => "from '" + new URL(p, RACINE + jeu + '/').href + "'")
    .replace("from '" + socleReel.href + "'", "from '" + copieSocle.href + "'")
    .replace(/exigerConnexion\(undefined.*/, 'globalThis.__lancer = lancerInterface;');
  const copie = new URL('./page-gen-' + suffixe, import.meta.url);
  writeFileSync(copieSocle, srcSocle);
  writeFileSync(copie, src); // copies temporaires à côté de ce script, retirées aussitôt chargées
  try { await import(copie.href); } finally { rmSync(copie); rmSync(copieSocle); }
  const socle = globalThis.__lancer();
  for (let i = 0; i < 400 && body.dataset.pret !== '1'; i++) await new Promise(r => setTimeout(r, 5));
  if (body.dataset.pret !== '1') throw new Error('page non prête');
  const $ = s => { const e = doc.querySelector(s); if (!e) throw new Error('introuvable : ' + s); return e; };
  return {
    doc, $, seance: socle.seance, message: () => doc.querySelector('#message').textContent,
    clic: s => (typeof s === 'string' ? $(s) : s).click(),
    saisir: (s, v) => {
      const e = $(s);
      if (e.type === 'checkbox') e.checked = v; else e.value = v;
      e.dispatchEvent({ type: 'input', bubbles: true });
      e.dispatchEvent({ type: 'change', bubbles: true });
    },
    envoyer: s => $(s).dispatchEvent({ type: 'submit', bubbles: true })
  };
}
