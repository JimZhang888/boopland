/* Shared by game entries only. Load before styles and scripts so even a
   parser-blocking download can report progress or offer a way back. */
(() => {
  'use strict';
  const entry = document.currentScript;
  // Only a same-origin game opened by the lobby has a live list to return to.
  const player = window.frameElement?.booplandPlayer;
  const total = Number(entry.dataset.scripts) || Infinity;
  const root = document.documentElement;
  const lobby = new URL('games.html', entry.src);
  const language = new URL(location.href).searchParams.get('lang');
  const originalLang = root.lang;
  const originalTitle = document.title;

  let selectedTitle;
  try {
    const saved = JSON.parse(sessionStorage.getItem('boopland-launch'));
    if (saved?.href === location.href) selectedTitle = saved.title;
  } catch { /* Direct and storage-free visits use the document title. */ }
  const words = {
    'zh-CN': ['正在准备', '返回大厅', '加载时间较长', '加载失败', '重新加载', '正在返回大厅…'],
    en: ['Loading', 'Back to the lobby', 'Taking longer than usual', 'Could not load the game', 'Retry', 'Returning to the lobby…'],
    ja: ['準備中', 'ロビーに戻る', '読み込みに時間がかかっています', '読み込めませんでした', '再試行', 'ロビーに戻っています…'],
    ko: ['준비 중', '로비로 돌아가기', '로딩이 지연되고 있어요', '게임을 불러오지 못했어요', '다시 시도', '로비로 돌아가는 중…'],
    fr: ['Chargement', 'Retour aux jeux', 'Le chargement prend du temps', 'Chargement impossible', 'Réessayer', 'Retour aux jeux…'],
    de: ['Wird geladen', 'Zurück zur Spielewelt', 'Das Laden dauert etwas länger', 'Laden fehlgeschlagen', 'Erneut versuchen', 'Zurück zur Spielewelt…'],
    es: ['Cargando', 'Volver a los juegos', 'La carga tarda más de lo habitual', 'No se pudo cargar el juego', 'Reintentar', 'Volviendo a los juegos…'],
    'pt-BR': ['Carregando', 'Voltar aos jogos', 'O carregamento está demorando', 'Falha ao carregar o jogo', 'Tentar novamente', 'Voltando aos jogos…']
  };

  const hide = document.createElement('style');
  hide.textContent = 'html{background:#f8f5ed!important}body{opacity:0!important;pointer-events:none!important}';
  document.head.append(hide);
  const pending = new Set();
  let completed = 0, progress = 10, slow = false, failed = false, finished = false;
  let host, panel, title, status, bar, value, back, retry;

  let leaving = false, activeExit;
  function resetExit() {
    activeExit?.removeAttribute('aria-busy');
    activeExit = null;
  }

  function returnToLobby(event) {
    if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey ||
        event.shiftKey || event.altKey) return;
    const link = event.composedPath().find(node => node instanceof HTMLAnchorElement);
    if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;
    if (link.origin !== lobby.origin || link.pathname !== lobby.pathname) return;

    if (link === back) event.stopPropagation();
    if (player) {
      event.preventDefault();
      player.close();
      return;
    }
    // A second tap would stop the lobby request itself. Permit a retry if the
    // server is slow, even if the first navigation never completes.
    if (activeExit) {
      event.preventDefault();
      return;
    }
    activeExit = link;
    link.setAttribute('aria-busy', 'true');
    setTimeout(resetExit, 4000);

    if (link === back) {
      // This link is inside the loader's shadow root. Keep game click handlers
      // and rejected image decodes from turning an intentional exit into an error.
      leaving = true;
      cleanup();
      status.textContent = words[host.lang][5];
      bar.style.visibility = 'hidden';
      value.hidden = retry.hidden = true;
    } else if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      link.animate?.([{ opacity: .5 }, { opacity: 1 }], { duration: 650, iterations: 2 });
    }

    // Release connections occupied by artwork before the browser follows the
    // link. Native navigation preserves the language, history and pagehide saves.
    window.stop?.();
  }
  // This handler must stay active after the game is playable.
  window.addEventListener('click', returnToLobby);
  window.addEventListener('pageshow', event => {
    if (!event.persisted) return;
    resetExit();
    // An interrupted startup cannot resume from a cached, half-parsed document.
    if (leaving) location.reload();
  });

  function paint() {
    if (!host || leaving) return;
    const i18n = window.BooplandI18n;
    const lang = i18n?.language || language || navigator.language;
    const code = Object.hasOwn(words, lang) ? lang : 'en';
    const text = words[code];
    host.lang = code;
    lobby.searchParams.set('lang', code);
    back.href = lobby.href;
    back.textContent = text[1];
    retry.textContent = text[4];
    retry.hidden = !slow && !failed;
    const name = document.title.split(/\s+[·|]\s+/)[0].trim();
    const translated = originalLang === code || document.title !== originalTitle;
    title.textContent = (language === code && selectedTitle) || (translated && name) || 'boopland.';
    status.textContent = text[failed ? 3 : slow ? 2 : 0];
    bar.setAttribute('aria-valuenow', progress);
    bar.style.setProperty('--progress', progress + '%');
    value.textContent = progress + '%';
  }

  function show() {
    if (finished || host) return;
    host = document.createElement('div');
    host.id = 'boopland-loader';
    const shadow = host.attachShadow({ mode: 'open' });
    shadow.innerHTML = `
      <style>
        :host { all: initial; }
        dialog {
          position: fixed; inset: 0; margin: 0; border: 0; box-sizing: border-box;
          width: 100vw; height: 100vh; height: 100dvh; max-width: none; max-height: none;
          padding: max(14px,env(safe-area-inset-top)) 20px max(14px,env(safe-area-inset-bottom));
          color: #344b3b; background: #f8f5ed; text-align: center;
          font: 15px/1.5 "Segoe UI","PingFang SC","Microsoft YaHei",sans-serif;
        }
        dialog[open], :host([inert]) dialog { display: grid; place-items: center; z-index: 2147483647; }
        :host([inert]) dialog { pointer-events: none; }
        dialog::backdrop { background: #f8f5ed; }
        section { width: min(264px,100%); min-width: 0; outline: none; }
        svg { width: 126px; height: clamp(46px,12svh,84px); color: #536747; }
        h1 { font: 500 clamp(21px,4.5vw,26px)/1.35 KaiTi,"Kaiti SC",Georgia,serif;
          margin: 10px 0 24px; letter-spacing: .04em; overflow-wrap: anywhere; }
        .track { height: 5px; border-radius: 6px; background: #e1e3d6; }
        .track::after { content: ""; display: block; height: 100%; border-radius: inherit;
          width: var(--progress); background: #80986b; transition: width .16s ease-out; }
        .row { margin-top: 10px; display: flex; justify-content: space-between; gap: 8px;
          color: #596951; font-size: 13px; font-variant-numeric: tabular-nums; text-align: left; }
        a,button { display: inline-flex; align-items: center; justify-content: center;
          color: #596951; font: inherit; font-size: 14px; min-height: 44px; padding: 0 12px;
          cursor: pointer; border: 0; background: transparent; text-decoration: none; }
        a::before { content: '←'; margin-right: 6px; }
        a:active, a[aria-busy="true"] { background: #e3e9d7; border-radius: 8px; }
        a:hover,button:hover { text-decoration: underline; }
        a:focus-visible,button:focus-visible { outline: 2px solid #80986b; border-radius: 8px; }
        button { font-weight: 600; color: #37562b; }
        [hidden] { display: none; }
        nav { margin-top: clamp(16px,5svh,42px); }
        @media (prefers-reduced-motion: no-preference) {
          .plane { animation: drift 2.8s ease-in-out infinite alternate; }
          @keyframes drift { to { transform: translate(3px,-4px); } }
        }
        @media (prefers-reduced-motion: reduce) { .track::after { transition: none; } }
        @media (max-height: 420px) { h1 { margin: 4px 0 14px; } nav { margin-top: 8px; } }
      </style>
      <dialog aria-labelledby="name">
        <section tabindex="-1" autofocus>
          <svg viewBox="0 0 126 84" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M4 70Q31 74 39 61C49 45 28 43 30 56S61 60 69 42" stroke="#a48c66" stroke-width="1.6" stroke-dasharray="4 5"/>
            <g class="plane" stroke="currentColor" stroke-width="1.7">
              <path fill="#abc096" d="M44 30 115 9 92 60 76 46 61 56 62 39Z"/>
              <path fill="#fff3d6" d="M44 30 115 9 62 39Z"/>
              <path fill="#819769" d="M61 56 70 42 115 9 62 39Z"/>
              <path d="M70 42 76 46M92 60 115 9"/>
            </g>
            <path d="M28 16q0 7-6 7 6 0 6 7 0-7 6-7-6 0-6-7Z" stroke="#b48b50" fill="#f4d694"/>
          </svg>
          <h1 id="name"></h1>
          <div class="track" role="progressbar" aria-labelledby="status" aria-valuemin="0" aria-valuemax="100"></div>
          <div class="row"><span id="status" role="status"></span><span id="value"></span></div>
          <nav><button type="button" hidden></button><a></a></nav>
        </section>
      </dialog>`;
    panel = shadow.querySelector('dialog');
    title = shadow.querySelector('h1');
    status = shadow.querySelector('#status');
    value = shadow.querySelector('#value');
    bar = shadow.querySelector('.track');
    back = shadow.querySelector('a');
    retry = shadow.querySelector('button');
    back.addEventListener('click', returnToLobby);
    retry.onclick = () => location.reload();
    panel.oncancel = event => event.preventDefault();
    paint();
    root.append(host);
    window.addEventListener('keydown', guardKeys, true);
    if (panel.showModal) panel.showModal();
    else panel.setAttribute('open', '');
    player?.reveal();
  }

  function guardKeys(event) {
    // Keep game shortcuts from starting a round underneath the loading dialog.
    event.stopImmediatePropagation();
  }

  function advance(percent) {
    progress = Math.max(progress, Math.round(percent));
    paint();
  }
  function cleanup() {
    clearTimeout(delay);
    clearTimeout(timeout);
    delete window.BooplandLoader;
    document.removeEventListener('load', loaded, true);
    window.removeEventListener('error', error, true);
    window.removeEventListener('boopland:languagechange', paint);
    document.removeEventListener('readystatechange', parsed);
    document.removeEventListener('DOMContentLoaded', start);
  }
  function fail() {
    if (failed || finished || leaving) return;
    failed = true;
    // A missing stylesheet can leave full-size artwork wider than a phone viewport.
    hide.textContent += 'html,body{overflow:hidden!important;max-width:100vw!important;height:100vh!important}';
    cleanup();
    show();
    paint();
  }
  function finish() {
    if (failed || finished || leaving) return;
    finished = true;
    cleanup();
    hide.remove();
    player?.reveal();
    if (host) {
      window.removeEventListener('keydown', guardKeys, true);
      advance(100);
      panel.close?.();
      // Release input immediately, even during the last frame of the transition.
      host.setAttribute('inert', '');
      if (host.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const fade = host.animate([{opacity: 1}, {opacity: 0}], {duration: 160, easing: 'ease-in'});
        fade.onfinish = fade.oncancel = () => host.remove();
      } else host.remove();
    }
  }

  // Count executed entry scripts, never analytics or resources fetched during play.
  const required = node => node instanceof HTMLScriptElement && node !== entry &&
    node.src && !node.async && !node.src.endsWith('/analytics.js');
  function loaded(event) {
    if (required(event.target)) {
      completed++;
      advance(20 + Math.min(1, completed / total) * 60);
      parsed();
    } else if (event.target instanceof HTMLLinkElement && event.target.rel === 'stylesheet') {
      advance(20);
    }
  }
  function error(event) {
    const node = event.target;
    if (required(node) || (node instanceof HTMLLinkElement && node.rel === 'stylesheet') ||
        (event instanceof ErrorEvent && event.filename.startsWith(new URL('./', location.href).href))) fail();
  }

  let started = false;
  function parsed() {
    if (document.readyState !== 'loading' && completed >= total) start();
  }
  function start() {
    if (started || failed) return;
    started = true;
    advance(85);
    if (entry.dataset.loadImages && Image.prototype.decode) {
      const urls = new Set();
      for (const node of document.querySelectorAll(entry.dataset.loadImages)) {
        const src = node.currentSrc || node.src || node.getAttribute('href');
        if (!src || urls.has(src)) continue;
        urls.add(src);
        const image = node instanceof HTMLImageElement ? node : new Image();
        if (image !== node) image.src = src;
        pending.add(image.decode());
      }
    }
    const count = pending.size;
    if (!count) return finish();
    for (const task of pending) {
      task.then(() => {
        pending.delete(task);
        if (failed) return;
        advance(85 + 14 * (1 - pending.size / count));
        if (!pending.size) finish();
      }, fail);
    }
  }

  // Only games with asynchronous, essential startup work opt in. Optional
  // illustrations, sound and later levels never hold up a playable board.
  window.BooplandLoader = {
    waitFor(task) {
      if (!started && !failed) pending.add(Promise.resolve(task).catch(fail));
    }
  };
  const delay = setTimeout(show, Math.max(0, 300 - (player ? player.elapsed() : performance.now())));
  const timeout = setTimeout(() => { slow = true; paint(); }, 15000);
  document.addEventListener('load', loaded, true);
  window.addEventListener('error', error, true);
  window.addEventListener('boopland:languagechange', paint);
  document.addEventListener('readystatechange', parsed);
  document.addEventListener('DOMContentLoaded', start, { once: true });
})();
