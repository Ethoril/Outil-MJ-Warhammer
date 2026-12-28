export const qs = (s) => document.querySelector(s);
export const qsa = (s) => Array.from(document.querySelectorAll(s));
export const escapeHtml = (s) => String(s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
export const on = (el, evt, fn) => { if (el) { el.addEventListener(evt, fn); } };

export const DOM = {
  tabs: qsa('.tab'),
  panels: { reserve: qs('#panel-reserve'), workspace: qs('#panel-workspace'), rules: qs('#panel-rules') },
  reserve: { list: qs('#reserve-list'), search: qs('#search-reserve'), form: qs('#form-add'), seed: qs('#seed-reserve'), clear: qs('#clear-reserve') },
  fileInput: qs('#file-input'),
  btnVersion: qs('#btn-version')
};
