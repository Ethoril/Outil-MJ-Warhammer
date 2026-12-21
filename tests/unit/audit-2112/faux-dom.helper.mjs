// Faux DOM minimal pour les tests de l'audit du 21/12/2026 sur js/ui (Warhammer).
export class Element {
  constructor(tag) {
    this.tagName = tag.toUpperCase(); this.children = []; this.listeners = {}; this.attributes = {}; this.style = {}; this.dataset = {};
    this.textContent = ''; this.className = ''; this.value = ''; this.checked = false; this.hidden = false; this.disabled = false;
    this.isConnected = true; this.parentElement = null;
  }
  append(...items) { for (const item of items) if (item && typeof item === 'object') { item.parentElement = this; this.children.push(item); } }
  appendChild(item) { this.append(item); return item; }
  prepend(...items) { this.append(...items); }
  replaceChildren(...items) { this.children = []; this.append(...items); }
  remove() { this.isConnected = false; }
  setAttribute(name, value) { this.attributes[name] = String(value); }
  getAttribute(name) { return this.attributes[name] ?? null; }
  addEventListener(name, fn, options) { (this.listeners[name] ||= []).push({ fn, once: options?.once === true }); }
  closest() { return null; }
  focus() {}
  show() { this.open = true; }
  close() { if (this.open) { this.open = false; fire(this, 'close'); } }
  get childElementCount() { return this.children.length; }
  get options() { return this.children.filter(child => child.tagName === 'OPTION'); }
  all() { return [this, ...this.children.flatMap(child => (child.all ? child.all() : []))]; }
  querySelector(selector) { return this.all().slice(1).find(node => correspond(node, selector)) || null; }
  querySelectorAll(selector) { return this.all().slice(1).filter(node => correspond(node, selector)); }
}
const correspond = (node, selector) => {
  const attr = /^\[data-([a-z-]+)(?:="([^"]*)")?\]$/.exec(selector);
  if (!attr) return node.tagName === selector.toUpperCase();
  const key = attr[1].replace(/-([a-z])/g, (_, c) => c.toUpperCase());
  return attr[2] === undefined ? key in node.dataset : node.dataset[key] === attr[2];
};
export const fire = (target, type, event = {}) => {
  const list = target.listeners[type] || [];
  target.listeners[type] = list.filter(row => !row.once);
  for (const row of list) row.fn({ type, target, preventDefault() {}, ...event });
};
export const tick = async (n = 10) => { for (let i = 0; i < n; i++) await new Promise(resolve => setTimeout(resolve, 0)); };
export function installer() {
  const body = new Element('body');
  globalThis.document = { activeElement: null, body, createElement: tag => new Element(tag), createTextNode: text => ({ textContent: text }), querySelectorAll: () => [], querySelector: () => null };
  globalThis.Option = function Option(text, value) { return Object.assign(new Element('option'), { textContent: text, value }); };
  return body;
}
