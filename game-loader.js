/* Shared by game entries only. Load before styles and scripts so even a
   parser-blocking download can report progress or offer a way back. */
(() => {
  'use strict';
  const entry = document.currentScript;
  // Many games label their controls with Latin letters. A Cyrillic layout
  // still has the same physical WASD and shortcut positions. Normalize just
  // those game events, including release, without dispatching another press.
  function historyKey(event) {
    return (event.ctrlKey || event.metaKey) && (/^[zy]$/i.test(event.key) ||
      (/^[\u0400-\u04ff]$/.test(event.key) && /^Key[ZY]$/.test(event.code)));
  }
  function editing(event) {
    const el = event.composedPath?.()[0] || event.target;
    // The game designer can keep a dropdown focused while undoing a change.
    // Plain letter keys must still search its options without translation.
    if (historyKey(event) && el?.matches?.('select, input[type="range"]')) return false;
    return el?.isContentEditable ||
      el?.closest?.('input, textarea, select, [role="textbox"], [role="searchbox"], [role="combobox"]');
  }
  // A mapped key may be released with Alt held or after focus moved to a field.
  // Pair it by physical code so the game can stop the original movement.
  const heldLetters = new Map();
  function gameLetter(event) {
    if (event.type === 'keyup' && heldLetters.has(event.code)) {
      const key = heldLetters.get(event.code);
      heldLetters.delete(event.code);
      if (Object.isExtensible(event)) Object.defineProperty(event, 'key', { value: key, configurable: true });
      return;
    }
    if (!/^Key[A-Z]$/.test(event.code) || !/^[\u0400-\u04ff]$/.test(event.key) ||
        event.isComposing || event.keyCode === 229 || event.altKey || editing(event)) return;
    if ((event.metaKey || (event.ctrlKey && event.type === 'keydown')) && !/^Key[ZY]$/.test(event.code)) return;
    if (!Object.isExtensible(event)) return;
    const ch = event.code.slice(3);
    const key = event.key === event.key.toLowerCase() ? ch.toLowerCase() : ch;
    Object.defineProperty(event, 'key', { value: key, configurable: true });
    if (event.type === 'keydown' && !event.repeat) heldLetters.set(event.code, key);
  }
  window.addEventListener('keyup', gameLetter, true);
  // A held Enter key generates another native click on every repeat, even if
  // the first click transferred focus to the dialog's return link.
  window.addEventListener('keydown', event => {
    if (!event.repeat) heldLetters.delete(event.code);
    // Arrows, Space and Enter belong to the IME while composing. Leave the
    // native text action intact and still let games release held keys on keyup.
    if (event.isComposing || event.keyCode === 229) {
      event.stopImmediatePropagation();
      return;
    }
    // Native text history belongs to the editor. Keep the browser default,
    // and never turn an AltGr chord or a held shortcut into board moves.
    if (historyKey(event) && (event.altKey || event.repeat || editing(event))) {
      event.stopImmediatePropagation();
      return;
    }
    gameLetter(event);
    // One press closes one layer. A repeat must neither cancel the next
    // native dialog nor turn a just-resumed game back into a pause screen.
    if (event.repeat && event.key === 'Escape') {
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }
    if (event.repeat && event.key === 'Enter' &&
        (event.target instanceof HTMLButtonElement || event.target instanceof HTMLAnchorElement)) {
      event.preventDefault();
    }
  }, true);
  // A language change can rebuild a picker while the player is using Tab.
  // Keep the same control only when the panel and its action list still match.
  let pendingPanel;
  window.addEventListener('boopland:languagechange', () => {
    pendingPanel?.abort();
    const old = document.activeElement;
    const controls = 'button, a[href], [role="button"], summary';
    if (!old?.matches(controls)) return;
    const panel = old.closest('dialog[open], [role="dialog"], [aria-modal="true"], [data-choice-panel]');
    if (!panel) return;
    const items = panel.querySelectorAll(controls);
    const index = Array.prototype.indexOf.call(items, old);
    const cancel = pendingPanel = new AbortController();
    const stop = () => cancel.abort();
    for (const type of ['keydown', 'pointerdown', 'wheel']) {
      window.addEventListener(type, stop, { capture: true, passive: true, signal: cancel.signal });
    }
    // Run after the game's own rendering and initial focus callbacks. A new
    // gesture or focus outside the panel always takes precedence.
    queueMicrotask(() => requestAnimationFrame(() => {
      if (cancel.signal.aborted) return;
      stop();
      if (!panel.isConnected || !panel.getClientRects().length) return;
      const current = document.activeElement;
      if (current !== document.body && !panel.contains(current)) return;
      const next = panel.querySelectorAll(controls);
      const target = next[index];
      if (!target || next.length !== items.length || target.localName !== old.localName ||
          target.id !== old.id || target.matches(':disabled') || target.closest('[inert], [hidden]')) return;
      for (const key of ['action', 'level', 'stage', 'index', 'id']) {
        if (target.dataset[key] !== old.dataset[key]) return;
      }
      if (target !== current) target.focus({ preventScroll: true });
      if (target === document.activeElement) {
        target.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' });
      }
    }));
  }, true);
  // A fast swipe on a fixed board can start a browser fling even with
  // touch-action:none. The next tap then stops the fling instead of clicking
  // Undo, Pause, etc. Only opt in boards that handle their own gestures.
  function bindBoardGestures() {
    function stopFling(event) {
      if (event.cancelable && !event.defaultPrevented && event.touches.length === 1) {
        event.preventDefault();
      }
    }
    for (const board of document.querySelectorAll('[data-drag-input]')) {
      const mode = board.dataset.dragInput;
      if (mode !== 'pointer' && mode !== 'click') continue;
      // Pointer-only boards handle taps in pointerup. Boards with clickable
      // cells must keep the native click until the finger actually moves.
      const eventName = mode === 'pointer' ? 'touchstart' : 'touchmove';
      board.addEventListener(eventName, stopFling, { passive: false });
      // SVG games sometimes replace the touched piece while handling a
      // pointer event. Touch events still target that detached piece.
      if (board.localName !== 'canvas') {
        board.addEventListener('pointerdown', event => {
          if (event.pointerType === 'touch' && event.target !== board) {
            event.target.addEventListener(eventName, stopFling, { passive: false, once: true });
          }
        }, true);
      }
    }
  }
  document.addEventListener('DOMContentLoaded', bindBoardGestures, { once: true });
  // Only a same-origin game opened by the lobby has a live list to return to.
  const player = window.frameElement?.booplandPlayer;
  const params = new URL(location.href).searchParams;
  // Only calendar-based games need a timer. Use local midnight, including on
  // 23- or 25-hour days. Games refresh their menus without replacing live runs.
  const dayListeners = new Set();
  let observedDay, midnight;
  function checkDay() {
    clearTimeout(midnight);
    if (document.hidden) return;
    const now = new Date();
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const previous = observedDay;
    observedDay = day.toDateString();
    day.setDate(day.getDate() + 1);
    midnight = setTimeout(checkDay, day - now + 50);
    if (previous && previous !== observedDay) {
      for (const refresh of dayListeners) refresh();
    }
  }
  window.BooplandDay = Object.freeze({
    onChange(refresh) {
      if (!dayListeners.size) {
        observedDay = new Date().toDateString();
        document.addEventListener('visibilitychange', checkDay);
        window.addEventListener('pageshow', checkDay);
        window.addEventListener('focus', checkDay);
        checkDay();
      }
      dayListeners.add(refresh);
    }
  });
  // A failed read is different from an empty slot. Some webviews allow
  // writes even when reads fail, or restore access partway through a game.
  // Preserve an unseen save until a fresh page can load it. Let errors reach
  // the game's usual temporary-save handling, including quota errors.
  const seen = new Set(), unread = new Set(), temporary = new Set();
  function readSlot(key) {
    try {
      const text = localStorage.getItem(key);
      seen.add(key);
      if (text === null) unread.delete(key);
      return text;
    } catch (err) {
      if (!seen.has(key)) unread.add(key);
      temporary.add(key);
      throw err;
    }
  }
  function writeSlot(key, value, remove, expected) {
    const current = readSlot(key);
    try {
      if (expected !== undefined) {
        if (current !== expected) throw new Error('Save changed during recovery');
      } else if (unread.has(key)) throw new Error('Save was unavailable on first read');
      if (remove) localStorage.removeItem(key);
      else localStorage.setItem(key, value);
      unread.delete(key);
      temporary.delete(key);
    } catch (err) {
      temporary.add(key);
      throw err;
    }
  }
  window.BooplandStorage = Object.freeze({
    get saveNote() {
      if (temporary.size) return window.BooplandI18n?.t('common.sessionOnly');
    },
    getItem: readSlot,
    setItem(key, value) { writeSlot(key, value, false); },
    removeItem(key) { writeSlot(key, undefined, true); },
    // Only for games that have reloaded and merged the previously hidden
    // data. Never replace a different revision with that merged snapshot.
    replaceItem(key, expected, value) {
      writeSlot(key, value, false, expected);
    }
  });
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

  // On a touch screen the default rectangular flash can cover a cut-out
  // button or a whole canvas. Let the games style their own pressed pieces.
  const touch = document.createElement('style');
  touch.textContent = `
    :where(html) { -webkit-tap-highlight-color: transparent }
    @media (pointer:coarse) {
      :where(button:enabled:active, a[href]:active) { filter: brightness(.94) }
    }
  `;
  document.head.append(touch);
  const hide = document.createElement('style');
  hide.textContent = 'html{background:#f8f5ed!important}body{opacity:0!important;pointer-events:none!important}';
  document.head.append(hide);
  const pending = new Set();
  const loadedStyles = new WeakSet();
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
      loadedStyles.add(event.target);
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
    // WebKit can signal a stylesheet error after DOMContentLoaded, even with
    // a non-null link.sheet. Wait for these entry styles, not window.load.
    for (const link of document.querySelectorAll('link[rel="stylesheet"][href]')) {
      if (!link.disabled && !link.media && !loadedStyles.has(link)) {
        pending.add(new Promise(resolve => link.addEventListener('load', resolve, { once: true })));
      }
    }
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
