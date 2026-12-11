// Minimal DOM shim for rendering js/ui/* panels under node:test (no jsdom available).
// Only implements what the resolution panel and its sub-renderers actually touch.
export class ShimElement {
  constructor(tag) {
    this.tagName = String(tag).toUpperCase();
    this.children = [];
    this.parentElement = null;
    this.listeners = {};
    this.attributes = {};
    this.dataset = {};
    this.style = {};
    this.classList = {
      _set: new Set(),
      add: (...names) => names.forEach(n => this.classList._set.add(n)),
      remove: (...names) => names.forEach(n => this.classList._set.delete(n)),
      contains: name => this.classList._set.has(name),
      toggle: (name, force) => { const on = force === undefined ? !this.classList._set.has(name) : Boolean(force); on ? this.classList._set.add(name) : this.classList._set.delete(name); return on; }
    };
    this.className = '';
    this.textContent = '';
    this.value = '';
    this.checked = false;
    this.disabled = false;
    this.hidden = false;
    this.type = '';
    this.isConnected = true;
    this.options = [];
    this.id = '';
    this.title = '';
    this.multiple = false;
    this.scrollWidth = 0;
    this.clientWidth = 0;
    this.scrollLeft = 0;
  }
  get childNodes() { return this.children; }
  get firstChild() { return this.children[0] || null; }
  get lastChild() { return this.children.at(-1) || null; }
  get selectedOptions() { return this.options.filter(o => o.selected); }
  append(...items) { for (const item of items) { if (item == null) continue; if (typeof item === 'string') { const t = new ShimElement('#text'); t.textContent = item; this.children.push(t); } else { item.parentElement = this; this.children.push(item); } } }
  appendChild(item) { this.append(item); return item; }
  prepend(...items) { for (const item of items) { if (item == null) continue; if (typeof item === 'string') { const t = new ShimElement('#text'); t.textContent = item; this.children.unshift(t); } else { item.parentElement = this; this.children.unshift(item); } } }
  replaceChildren(...items) { this.children = []; this.append(...items); }
  after(...items) { if (!this.parentElement) return; const idx = this.parentElement.children.indexOf(this); for (const item of items) { if (item && typeof item === 'object') { item.parentElement = this.parentElement; this.parentElement.children.splice(idx + 1, 0, item); } } }
  setAttribute(name, value) { this.attributes[name] = String(value); if (name === 'id') this.id = String(value); }
  getAttribute(name) { return name in this.attributes ? this.attributes[name] : null; }
  hasAttribute(name) { return name in this.attributes; }
  removeAttribute(name) { delete this.attributes[name]; }
  addEventListener(name, handler) { (this.listeners[name] ||= []).push(handler); }
  removeEventListener(name, handler) { this.listeners[name] = (this.listeners[name] || []).filter(h => h !== handler); }
  dispatchEvent(event) { event.target ||= this; for (const h of this.listeners[event.type] || []) h.call(this, event); return true; }
  emit(name, event = {}) { event.type = name; event.target = this; for (const h of this.listeners[name] || []) h.call(this, event); }
  click() { this.emit('click', { preventDefault() {} }); }
  focus() {}
  remove() { this.isConnected = false; if (this.parentElement) this.parentElement.children = this.parentElement.children.filter(c => c !== this); }
  closest() { return null; }
  querySelector() { return null; }
  querySelectorAll() { return []; }
  getBoundingClientRect() { return { left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0 }; }
  insertAdjacentElement(_pos, el) { this.appendChild(el); return el; }
  replaceWith(el) { if (this.parentElement) { const idx = this.parentElement.children.indexOf(this); this.parentElement.children[idx] = el; el.parentElement = this.parentElement; } }
}

export class ShimOption {
  constructor(text, value) { this.text = text; this.value = value === undefined ? text : String(value); this.selected = false; }
}

export function installDom() {
  const original = { document: globalThis.document, Option: globalThis.Option, CustomEvent: globalThis.CustomEvent, Event: globalThis.Event };
  globalThis.document = {
    activeElement: null,
    body: new ShimElement('body'),
    createElement: tag => new ShimElement(tag),
    createTextNode: text => { const el = new ShimElement('#text'); el.textContent = text; return el; },
    querySelector: () => null,
    querySelectorAll: () => []
  };
  globalThis.Option = ShimOption;
  globalThis.CustomEvent = class CustomEvent { constructor(type, init = {}) { this.type = type; Object.assign(this, init); } };
  globalThis.Event = class Event { constructor(type, init = {}) { this.type = type; Object.assign(this, init); } };
  return () => {
    if (original.document === undefined) delete globalThis.document; else globalThis.document = original.document;
    if (original.Option === undefined) delete globalThis.Option; else globalThis.Option = original.Option;
    if (original.CustomEvent === undefined) delete globalThis.CustomEvent; else globalThis.CustomEvent = original.CustomEvent;
    if (original.Event === undefined) delete globalThis.Event; else globalThis.Event = original.Event;
  };
}

// Depth-first walk collecting elements matching a predicate.
export function collect(root, predicate, out = []) {
  if (!root || typeof root !== 'object') return out;
  if (predicate(root)) out.push(root);
  for (const child of root.children || []) collect(child, predicate, out);
  return out;
}

export function inputsByLabel(root, fragment) {
  return collect(root, el => (el.tagName === 'INPUT' || el.tagName === 'SELECT') && String(el.attributes?.['aria-label'] || '').includes(fragment));
}
