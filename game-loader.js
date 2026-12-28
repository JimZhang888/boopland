/* Shared by game entries only. Load before styles and scripts so even a
   parser-blocking download can report progress or offer a way back. */
(() => {
  'use strict';
  const entry = document.currentScript;
  // A held Enter key generates another native click on every repeat, even if
  // the first click transferred focus to the dialog's return link.
  window.addEventListener('keydown', event => {
    if (event.repeat && event.key === 'Enter' &&
        (event.target instanceof HTMLButtonElement || event.target instanceof HTMLAnchorElement)) {
      event.preventDefault();
    }
  }, true);
  // Only a same-origin game opened by the lobby has a live list to return to.
  const player = window.frameElement?.booplandPlayer;
  const params = new URL(location.href).searchParams;
  // Only independent games opt in. A feed page owns its saves for this visit,
  // including actions taken after startup (retry, next, pagehide, etc.).
  if (!player && params.get('random') === '1' && !params.has('trial') && entry.hasAttribute('data-random-start')) {
    const saves = new Map();
    const historyKey = 'boopland-feed-recent:' + new URL('.', location.href).pathname;
    const saveNotes = {
      'zh-CN': '进度仅本次有效', en: 'This session only', ja: '今回のみ保存', ko: '이번 플레이만 저장',
      fr: 'Session en cours', de: 'Nur diese Sitzung', es: 'Solo esta sesión', 'pt-BR': 'Só nesta sessão',
      vi: 'Chỉ lưu trong phiên này',
      tr: 'Yalnızca bu oturumda',
      id: 'Hanya sesi ini',
      'zh-TW': '進度僅本次有效',
      ru: 'Только в этом сеансе',
      it: 'Solo per questa sessione'
    };
    let start;
    window.BooplandFeed = Object.freeze({
      get saveNote() { return saveNotes[window.BooplandI18n?.language] ?? saveNotes.en; },
      storage: {
        getItem(key) { return saves.get(key) ?? null; },
        setItem(key, value) { saves.set(key, String(value)); },
        removeItem(key) { saves.delete(key); }
      },
      // Return a zero-based index once per page, even if a game reinitializes.
      pick(total) {
        if (start !== undefined) return start;
        const size = Math.max(1, Math.floor(total / 2));
        const avoid = Math.min(5, size - 1);
        let recent = [];
        try {
          const saved = JSON.parse(localStorage.getItem(historyKey));
          if (Array.isArray(saved)) recent = saved.filter(i => Number.isInteger(i) && i >= 0 && i < size).slice(0, avoid);
        } catch { /* Blocked or damaged storage still allows a random start. */ }
        const choices = Array.from({ length: size }, (_, i) => i).filter(i => !recent.includes(i));
        start = choices[Math.floor(Math.random() * choices.length)];
        try { localStorage.setItem(historyKey, JSON.stringify([start, ...recent].slice(0, avoid))); }
        catch { /* History is optional. */ }
        return start;
      }
    });
  }
  // A lobby that owns the loading screen keeps it until the game is playable.
  // Direct visits and older lobbies still use the standalone dialog below.
  const reportProgress = player?.reportProgress;
  const total = Number(entry.dataset.scripts) || Infinity;
  const root = document.documentElement;
  const lobby = new URL('games.html', entry.src);
  // A direct entry can paint before the optional notes or i18n have downloaded.
  let note;
  const words = {
    'zh-CN': ['正在准备', '返回大厅', '加载时间较长', '加载失败', '重新加载', '正在返回大厅…', '这一刻，留给自己'],
    en: ['Loading', 'Back to the lobby', 'Taking longer than usual', 'Could not load the game', 'Retry', 'Returning to the lobby…', 'A moment just for you'],
    ja: ['準備中', 'ロビーに戻る', '読み込みに時間がかかっています', '読み込めませんでした', '再試行', 'ロビーに戻っています…', '今だけは、自分の時間'],
    ko: ['준비 중', '로비로 돌아가기', '로딩이 지연되고 있어요', '게임을 불러오지 못했어요', '다시 시도', '로비로 돌아가는 중…', '오롯이 나를 위한 시간'],
    fr: ['Chargement', 'Retour aux jeux', 'Le chargement prend du temps', 'Chargement impossible', 'Réessayer', 'Retour aux jeux…', 'Un instant rien qu’à toi'],
    de: ['Wird geladen', 'Zurück zur Spielewelt', 'Das Laden dauert etwas länger', 'Laden fehlgeschlagen', 'Erneut versuchen', 'Zurück zur Spielewelt…', 'Ein Moment nur für dich'],
    es: ['Cargando', 'Volver a los juegos', 'La carga tarda más de lo habitual', 'No se pudo cargar el juego', 'Reintentar', 'Volviendo a los juegos…', 'Un momento solo para ti'],
    'pt-BR': ['Carregando', 'Voltar aos jogos', 'O carregamento está demorando', 'Falha ao carregar o jogo', 'Tentar novamente', 'Voltando aos jogos…', 'Um momento só seu'],
    vi: ['Đang tải', 'Về sảnh', 'Tải lâu hơn dự kiến', 'Không tải được trò chơi', 'Thử lại', 'Đang về sảnh…', 'Một phút cho riêng bạn'],
    tr: ['Yükleniyor', 'Lobiye dön', 'Yükleme uzun sürüyor', 'Oyun yüklenemedi', 'Tekrar dene', 'Lobiye dönülüyor…', 'Kendine bir an ayır'],
    id: ['Memuat', 'Kembali ke lobi', 'Pemuatan lebih lama dari biasanya', 'Gagal memuat permainan', 'Coba lagi', 'Kembali ke lobi…', 'Sejenak untukmu'],
    'zh-TW': ['正在準備', '返回大廳', '載入時間較長', '載入失敗', '重新載入', '正在返回大廳…', '這一刻，留給自己'],
    ru: ['Загрузка', 'К играм', 'Загрузка занимает больше времени', 'Не удалось загрузить игру', 'Повторить', 'Возвращаемся к играм…', 'Минута для себя'],
    it: ['Caricamento', 'Torna ai giochi', 'Il caricamento richiede più tempo', 'Impossibile caricare il gioco', 'Riprova', 'Ritorno ai giochi…', 'Un momento per te']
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

  // i18n.js may still be downloading. Match its preference order so that
  // cancelling an early load also returns to the lobby in the right language.
  function initialLanguage() {
    const requested = params.get('lang');
    if (Object.hasOwn(words, requested)) return requested;
    try {
      const saved = localStorage.getItem('boopland-language');
      if (Object.hasOwn(words, saved)) return saved;
    } catch { /* Browser preferences still work without storage. */ }
    const preferred = navigator.language || navigator.languages?.[0] || '';
    const tag = preferred.toLowerCase().replaceAll('_', '-');
    if (/^zh-(?:hant(?:-|$)|(?:tw|hk|mo)(?:-|$))/.test(tag)) return 'zh-TW';
    const base = tag.split('-')[0];
    if (base === 'in') return 'id';
    return Object.keys(words).find(code => code.split('-')[0] === base) || 'en';
  }
  let loadingLanguage;
  function paint() {
    if (!host || leaving) return;
    const i18n = window.BooplandI18n;
    const code = i18n?.language || (loadingLanguage ??= initialLanguage());
    const text = words[code];
    if (host.lang !== code) {
      host.lang = code;
      lobby.searchParams.set('lang', code);
      back.href = lobby.href;
      back.querySelector('span').textContent = text[1];
      retry.textContent = text[4];
      title.textContent = note ? note(code) : text[6];
    }
    retry.hidden = !slow && !failed;
    const message = text[failed ? 3 : slow ? 2 : 0];
    if (status.textContent !== message) status.textContent = message;
    bar.setAttribute('aria-valuenow', progress);
    bar.style.setProperty('--progress', progress + '%');
    value.textContent = progress + '%';
  }

  function show() {
    if (finished || host) return;
    note = window.pickBooplandNote?.();
    // Fast direct entries never need this extra request or its font face.
    // Slow and offline entries can already show the local fallback sentence.
    if (!note) {
      const notes = document.createElement('script');
      notes.async = true;
      notes.fetchPriority = 'low';
      notes.src = new URL('loading-notes.js?v=14lang', entry.src).href;
      notes.onload = () => {
        if (finished || leaving) return;
        note = window.pickBooplandNote?.();
        if (note) title.textContent = note(host.lang);
      };
      document.head.append(notes);
    }
    host = document.createElement('div');
    host.id = 'boopland-loader';
    const shadow = host.attachShadow({ mode: 'open' });
    shadow.innerHTML = `
      <style>
        :host { all: initial; }
        dialog {
          position: fixed; inset: 0; margin: 0; border: 0; box-sizing: border-box;
          width: 100vw; height: 100vh; height: 100dvh; max-width: none; max-height: none; place-content: center;
          padding: max(20px,env(safe-area-inset-top)) 24px max(76px,10svh);
          text-align: center; color: #394437; font: 15px/1.5 "Huiwen Loading","Segoe UI","PingFang SC","Microsoft YaHei",sans-serif;
          background: radial-gradient(ellipse at 48% 38%, #fcfbf5, #f7f5ec);
        }
        dialog[open], :host([inert]) dialog { display: grid; z-index: 2147483647; }
        :host([inert]) dialog { pointer-events: none; }
        dialog::backdrop { background: #f8f5ed; }
        section { display: grid; grid-template-columns: minmax(0,350px); outline: none; }
        [hidden] { display: none !important; }
        img {
          display: block; justify-self: center; width: 100%; height: clamp(94px,15svh,132px);
          object-fit: contain; margin: 0 0 clamp(22px,3.4svh,32px);
        }
        h1 {
          margin: 0; font: 400 clamp(20px,5.6vw,26px)/1.5 "Huiwen Loading",Georgia,"Songti SC",STSong,SimSun,serif;
          text-wrap: balance; overflow-wrap: anywhere;
        }
        h1:lang(zh) { letter-spacing: .06em; padding-left: .06em; }
        .track {
          width: min(100%,206px); justify-self: center; height: 2px;
          margin-top: clamp(26px,4svh,36px); border-radius: 2px; background: #e3e3d7;
        }
        .track::before {
          content: ""; display: block; width: var(--progress); height: 100%; border-radius: inherit; background: #829174;
        }
        .row {
          display: flex; justify-content: center; align-items: baseline; gap: 10px;
          margin-top: 14px; color: #696f61; font-size: 14px; font-variant-numeric: tabular-nums;
        }
        .row:lang(zh) { letter-spacing: .08em; }
        #value { width: 5ch; margin-right: -1ch; text-align: left; letter-spacing: .025em; }
        nav {
          position: absolute; inset-inline: 0; bottom: max(5svh,env(safe-area-inset-bottom));
          display: flex; align-items: center; justify-content: center;
        }
        :is(a,button) {
          display: inline-flex; align-items: center; justify-content: center; min-height: 44px;
          gap: 9px; padding: 0 14px; border: 0; color: #656d5e; font: inherit;
          background: transparent; text-decoration: none; cursor: pointer;
        }
        a:lang(zh) { letter-spacing: .08em; }
        a svg { width: 18px; }
        button { color: #40563a; font-weight: 600; }
        :is(a,button):is(:hover,:active) { color: #344631; }
        :is(a,button):focus-visible { outline: 2px solid #75855e; outline-offset: 2px; border-radius: 6px; }
        @media (prefers-reduced-motion: no-preference) {
          .track::before { transition: width .22s ease-out; }
        }
        @media (min-height: 440px) {
          nav { flex-direction: column-reverse; }
        }
        @media (max-height: 520px) {
          dialog { padding-block: max(8px,env(safe-area-inset-top)) max(56px,calc(44px + env(safe-area-inset-bottom))); }
          img { height: clamp(56px,21svh,88px); margin-bottom: 12px; }
          h1 { font-size: 21px; }
          .track { margin-top: 16px; }
          .row { margin-top: 9px; }
          nav { bottom: max(5px,env(safe-area-inset-bottom)); }
        }
      </style>
      <dialog aria-labelledby="name">
        <section tabindex="-1" autofocus>
          <img alt="">
          <h1 id="name"></h1>
          <div class="track" role="progressbar" aria-labelledby="status" aria-valuemin="0" aria-valuemax="100"></div>
          <div class="row"><span id="status" role="status"></span><span id="value"></span></div>
          <nav><a><svg width="21" height="14" viewBox="0 0 21 14" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 7Q12 6 1 7M8 1Q5 4 1 7Q5 9 8 13"/></svg><span></span></a><button type="button" hidden></button></nav>
        </section>
      </dialog>`;
    shadow.querySelector('img').src = new URL('assets/paper-plane.svg', entry.src).href;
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
    if (leaving || Math.round(percent) <= progress) return;
    progress = Math.round(percent);
    if (reportProgress) return reportProgress(progress);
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
    if (reportProgress) return reportProgress(progress, true);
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
  let delay, timeout;
  if (reportProgress) {
    reportProgress(progress);
  } else {
    delay = setTimeout(show, Math.max(0, 300 - (player ? player.elapsed() : performance.now())));
    timeout = setTimeout(() => { slow = true; paint(); }, 15000);
    window.addEventListener('boopland:languagechange', paint);
  }
  document.addEventListener('load', loaded, true);
  window.addEventListener('error', error, true);
  document.addEventListener('readystatechange', parsed);
  document.addEventListener('DOMContentLoaded', start, { once: true });
})();
