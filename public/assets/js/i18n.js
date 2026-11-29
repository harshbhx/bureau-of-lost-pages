// Tiny translation helper: t(key, vars) with English fallback, and applyStatic() for data-i18n markup.

import { STRINGS } from './strings.js';

const SUPPORTED = Object.keys(STRINGS);
let current = 'en';

export function detectLang(saved) {
  if (saved && SUPPORTED.includes(saved)) return saved;
  const nav = (navigator.languages || [navigator.language || 'en']).map((l) => String(l).slice(0, 2).toLowerCase());
  return nav.find((l) => SUPPORTED.includes(l)) || 'en';
}

export function setLang(lang) {
  current = SUPPORTED.includes(lang) ? lang : 'en';
  document.documentElement.lang = current;
  return current;
}

export const lang = () => current;
export const languages = () => SUPPORTED;

/** True when the current language (or English) has this key. */
export const has = (key) => key in (STRINGS[current] || {}) || key in STRINGS.en;

export function t(key, vars = {}) {
  const table = STRINGS[current] || STRINGS.en;
  const raw = table[key] ?? STRINGS.en[key] ?? key;
  return raw.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? `{${k}}`));
}

/** Fill every [data-i18n] element's text and [data-i18n-placeholder] placeholder. */
export function applyStatic(root = document) {
  for (const el of root.querySelectorAll('[data-i18n]')) el.textContent = t(el.dataset.i18n);
  for (const el of root.querySelectorAll('[data-i18n-placeholder]')) el.placeholder = t(el.dataset.i18nPlaceholder);
}
