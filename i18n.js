/* Shared language settings for the welcome page, lobby, and every game.
   Plain script, relative URLs, and no fetch: also works when opened with file://. */
(() => {
  'use strict';
  if (window.BooplandI18n) return;
  const key = 'boopland-language';
  const fallback = 'en';
  const languages = Object.freeze([
    { code: 'zh-CN', name: '简体中文' }, { code: 'en', name: 'English' },
    { code: 'ja', name: '日本語' }, { code: 'ko', name: '한국어' },
    { code: 'fr', name: 'Français' }, { code: 'de', name: 'Deutsch' },
    { code: 'es', name: 'Español' }, { code: 'pt-BR', name: 'Português' },
    { code: 'vi', name: 'Tiếng Việt' }, { code: 'tr', name: 'Türkçe' },
    { code: 'id', name: 'Bahasa Indonesia' }, { code: 'zh-TW', name: '繁體中文' },
    { code: 'ru', name: 'Русский' }, { code: 'it', name: 'Italiano' }
  ].map(Object.freeze));
  const valid = value => languages.some(item => item.code === value);
  function systemLanguage() {
    const preferred = typeof navigator === 'undefined' ? '' : navigator.language || navigator.languages?.[0] || '';
    const tag = preferred.toLowerCase().replaceAll('_', '-');
    if (/^zh-(?:hant(?:-|$)|(?:tw|hk|mo)(?:-|$))/.test(tag)) return 'zh-TW';
    const base = tag.split('-')[0];
    if (base === 'in') return 'id';
    return languages.find(item => item.code.toLowerCase().split('-')[0] === base)?.code || fallback;
  }
  const read = () => { try { return localStorage.getItem(key); } catch { return null; } };
  const save = value => {
    try { localStorage.setItem(key, value); } catch { /* URL propagation remains available. */ }
  };
  function orderedLanguages() {
    // Ethnologue 200 (2026), L1 + L2 speakers in millions. Both Chinese scripts share one rank.
    const speakers = {
      en: 1493, zh: 1183, es: 561, fr: 334, pt: 269, id: 255, ru: 210,
      de: 133, ja: 126, vi: 97, tr: 94, ko: 82, it: 66
    };
    const total = item => speakers[item.code.split('-')[0]] ?? 0;
    // Only sort a copy. Games use the original indices as dictionary columns.
    return [...languages].sort((a, b) => total(b) - total(a));
  }
  const siteRoot = new URL('./', document.currentScript.src);
  const catalogues = Object.create(null);
  const requested = new URL(location.href).searchParams.get('lang');
  const saved = read();
  let language = valid(requested) ? requested : valid(saved) ? saved : systemLanguage();

  // Static metadata is readable before JS. Only game entries embed this small
  // catalogue, so direct links need no lobby request. Never translate the game
  // controls or reset their state from this hook.
  const metadata = document.head?.querySelector('#game-locales');
  if (metadata) {
    const copies = JSON.parse(metadata.textContent);
    const description = document.head.querySelector('meta[name="description"]');
    function updateMetadata() {
      const [title, summary] = copies[language] || copies.en;
      if (document.title !== title) document.title = title;
      description.content = summary;
    }
    // Some games also set their tab title during setup and language changes.
    const afterSetup = () => queueMicrotask(updateMetadata);
    document.addEventListener('DOMContentLoaded', afterSetup);
    window.addEventListener('boopland:languagechange', afterSetup);
  }

  catalogues.common = {
    'zh-CN': { language: '选择语言', back: '返回大厅', home: '回到首页 ↗', sessionOnly: '仅本页有效' },
    en: { language: 'Choose language', back: 'Back to the lobby', home: 'Back home ↗', sessionOnly: 'This page only' },
    ja: { language: '言語を選択', back: 'ロビーに戻る', home: 'ホームへ ↗', sessionOnly: 'このページのみ' },
    ko: { language: '언어 선택', back: '로비로 돌아가기', home: '홈으로 ↗', sessionOnly: '이 페이지에서만 유효' },
    fr: { language: 'Choisir la langue', back: 'Retour aux jeux', home: 'Accueil ↗', sessionOnly: 'Sur cette page uniquement' },
    de: { language: 'Sprache auswählen', back: 'Zurück zur Spielewelt', home: 'Zur Startseite ↗', sessionOnly: 'Nur auf dieser Seite' },
    es: { language: 'Elegir idioma', back: 'Volver a los juegos', home: 'Inicio ↗', sessionOnly: 'Solo en esta página' },
    'pt-BR': { language: 'Escolher idioma', back: 'Voltar aos jogos', home: 'Início ↗', sessionOnly: 'Só nesta página' },
    vi: { language: 'Chọn ngôn ngữ', back: 'Về sảnh', home: 'Về trang chủ ↗', sessionOnly: 'Chỉ trên trang này' },
    tr: { language: 'Dil seç', back: 'Lobiye dön', home: 'Ana sayfaya dön ↗', sessionOnly: 'Yalnızca bu sayfada' },
    id: { language: 'Pilih bahasa', back: 'Kembali ke lobi', home: 'Ke beranda ↗', sessionOnly: 'Hanya di halaman ini' },
    'zh-TW': { language: '選擇語言', back: '返回大廳', home: '回到首頁 ↗', sessionOnly: '僅本頁有效' },
    ru: { language: 'Выбрать язык', back: 'К играм', home: 'На главную ↗', sessionOnly: 'Только на этой странице' },
    it: { language: 'Scegli la lingua', back: 'Torna ai giochi', home: 'Torna alla home ↗', sessionOnly: 'Solo su questa pagina' }
  };

  function t(messageKey, values = {}) {
    const dot = messageKey.indexOf('.');
    const scope = dot < 0 ? document.documentElement.dataset.i18nScope : messageKey.slice(0, dot);
    const name = dot < 0 ? messageKey : messageKey.slice(dot + 1);
    const catalogue = catalogues[scope];
    const message = catalogue?.[language]?.[name] ?? catalogue?.[fallback]?.[name] ?? catalogue?.['zh-CN']?.[name];
    if (typeof message !== 'string') return messageKey;
    return message.replace(/\{(\w+)\}/g, (match, name) => Object.hasOwn(values, name) ? String(values[name]) : match);
  }

  function withLanguage(value) {
    try {
      const url = new URL(value, location.href);
      if (!['http:', 'https:', 'file:'].includes(url.protocol) || url.protocol !== siteRoot.protocol || url.host !== siteRoot.host || !url.pathname.startsWith(siteRoot.pathname)) return value;
      if (!/\.html?$/i.test(url.pathname) && !url.pathname.endsWith('/')) return value;
      url.searchParams.set('lang', language);
      return url.href;
    } catch { return value; }
  }

  function localizeLink(link) {
    const raw = link.getAttribute('href');
    if (!raw || raw.startsWith('#') || link.hasAttribute('download') || link.hasAttribute('data-no-lang')) return;
    const next = withLanguage(raw);
    if (next !== link.href) link.setAttribute('href', next);
  }

  const bindings = Object.entries({
    'data-i18n': null, 'data-i18n-placeholder': 'placeholder', 'data-i18n-label': 'aria-label',
    'data-i18n-title': 'title', 'data-i18n-content': 'content'
  });
  const translatedNodes = bindings.map(([name]) => '[' + name + ']').join(',');
  function translateNode(node) {
    for (const [binding, attribute] of bindings) {
      const messageKey = node.getAttribute(binding);
      if (!messageKey) continue;
      const text = t(messageKey);
      if (text === messageKey) continue; // The dictionary may be registered later.
      if (attribute) {
        if (node.getAttribute(attribute) !== text) node.setAttribute(attribute, text);
      } else if (node.firstElementChild || node.textContent !== text) {
        node.textContent = text;
      }
    }
  }

  function apply(container = document) {
    // One traversal for all five bindings, including controls with several labels.
    if (container.getAttribute) translateNode(container);
    container.querySelectorAll(translatedNodes).forEach(translateNode);
    container.querySelectorAll('a[href]').forEach(localizeLink);
  }

  function updatePage(translate = true) {
    if (document.documentElement.lang !== language) document.documentElement.lang = language;
    if (document.head?.lang) document.head.lang = language;
    // Explicit URL state carries the setting between local HTML files even when
    // the browser isolates file:// storage or the visitor blocks localStorage.
    try {
      const url = new URL(location.href);
      if (url.searchParams.get('lang') !== language) {
        url.searchParams.set('lang', language);
        history.replaceState(history.state, '', url.href);
      }
    } catch { /* Some file:// browsers disallow history replacement. */ }
    // If the language stays the same, no languagechange handler will run
    // to restore live labels such as Resume, scores and the current level.
    if (translate) apply();
  }

  function setLanguage(next, persist = true) {
    if (!valid(next)) return false;
    const changed = next !== language;
    language = next;
    if (persist) save(language);
    updatePage(changed);
    if (changed) window.dispatchEvent(new CustomEvent('boopland:languagechange', { detail: { language } }));
    return true;
  }

  window.BooplandI18n = Object.freeze({
    get language() { return language; }, languages, orderedLanguages, t, apply, withLanguage, setLanguage,
    register(scope, messages) {
      catalogues[scope] = { ...catalogues[scope], ...messages };
      apply();
    }
  });
  // Only an explicit choice is saved; automatic detection stays a default.
  updatePage();
  document.addEventListener('DOMContentLoaded', () => {
    apply();
    // Dynamic cards inherit the setting; no game state is reset or reloaded.
    new MutationObserver(records => {
      for (const record of records) for (const node of record.addedNodes) {
        if (node.nodeType !== 1 || !node.isConnected) continue;
        if (node.localName === 'a') localizeLink(node);
        if (node.firstElementChild) node.querySelectorAll('a[href]').forEach(localizeLink);
      }
    }).observe(document.body, { childList: true, subtree: true });
  });
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) setLanguage(valid(event.newValue) ? event.newValue : systemLanguage(), false);
  });
  window.addEventListener('pageshow', event => {
    // DOMContentLoaded already applied the initial language. A second pass on
    // first paint can overwrite labels the game updated while starting.
    if (!event.persisted) return;
    const latest = read();
    if (valid(latest)) setLanguage(latest, false);
    else updatePage(false);
  });
})();

// This script runs on every game entry, including bookmarks and shared links.
(() => {
  'use strict';
  const root = new URL('./games/', document.currentScript.src).pathname;
  const key = 'boopland-play-history:' + root;
  function gameId(url) {
    const path = new URL(url).pathname;
    if (!path.startsWith(root)) return null;
    return /^([a-z0-9-]+)(?:\/(?:index\.html)?)?$/.exec(path.slice(root.length))?.[1];
  }
  function decode(text) {
    try {
      const data = JSON.parse(text);
      if (data && typeof data === 'object' && !Array.isArray(data)) {
        for (const [id, time] of Object.entries(data)) {
          if (!Number.isSafeInteger(time) || time <= 0 || !Number.isFinite(new Date(time).getTime())) delete data[id];
        }
        return data;
      }
    } catch { /* Storage may be unavailable or damaged. */ }
    return {};
  }
  function read() {
    try { return decode(localStorage.getItem(key)); } catch { return {}; }
  }
  function record(url) {
    const id = gameId(url);
    if (!id) return;
    try {
      // A malformed list can be repaired. If reads are blocked, preserve
      // the unseen history even when this browser would still accept writes.
      const data = decode(localStorage.getItem(key));
      data[id] = Date.now();
      localStorage.setItem(key, JSON.stringify(data));
    } catch { /* Playing still works. */ }
  }
  window.BooplandHistory = Object.freeze({ key, gameId, read, record });
  if (gameId(location.href)) {
    const visit = () => record(location.href);
    if (document.prerendering) document.addEventListener('prerenderingchange', visit, { once: true });
    else visit();
    window.addEventListener('pageshow', event => { if (event.persisted) visit(); });
  }
})();
