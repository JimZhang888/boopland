// The English catalogue and all links work without JavaScript. Reuse the
// lobby's dictionaries and fetch only the selected description column.
(() => {
  'use strict';
  const api = window.BooplandI18n;
  if (!api || !window.GAME_LIST) return;
  const names = {
    collections: ['游戏分类', 'Game Collections', 'ゲーム特集', '게임 모음', 'Collections de jeux',
      'Spielesammlungen', 'Colecciones de juegos', 'Coleções de jogos', 'Bộ sưu tập trò chơi',
      'Oyun koleksiyonları', 'Koleksi permainan', '遊戲分類', 'Подборки игр', 'Raccolte di giochi'],
    cats: ['猫咪游戏', 'Cat Games', '猫ゲーム', '고양이 게임', 'Jeux de chats', 'Katzenspiele',
      'Juegos de gatos', 'Jogos de gatos', 'Trò chơi mèo', 'Kedi oyunları', 'Permainan kucing',
      '貓咪遊戲', 'Игры с котами', 'Giochi di gatti'],
    intro: ['选一张喜欢的封面，打开就能玩，无需下载。', 'Choose a cover to play in your browser.',
      '好きな絵を選んですぐに遊べます。ダウンロードは不要です。', '마음에 드는 그림을 고르면 다운로드 없이 바로 즐길 수 있어요.',
      'Choisissez une image pour jouer sans téléchargement.', 'Wähle ein Bild und spiele direkt im Browser.',
      'Elige una imagen para jugar sin descargar nada.', 'Escolha uma capa para jogar sem baixar nada.',
      'Chọn một ảnh bìa để chơi ngay mà không cần tải xuống.', 'Bir kapak seç ve indirmeden oyna.',
      'Pilih gambar untuk langsung bermain tanpa mengunduh.', '選一張喜歡的封面，打開就能玩，無需下載。',
      'Выберите обложку и играйте прямо в браузере.', 'Scegli una copertina per giocare senza scaricare nulla.']
  };
  const entries = new Map(window.GAME_LIST.map((g, index) => [g.path.split('/')[2], { g, index }]));
  const original = new Map();
  const remember = el => {
    if (!original.has(el)) original.set(el, el.textContent);
    return original.get(el);
  };
  const columnUrl = document.getElementById('catalogue').src;
  const requests = new Map();
  const pageTitle = document.title;
  function render() {
    const lang = api.language;
    const col = api.languages.findIndex(l => l.code === lang);
    const label = (key, el) => {
      const english = remember(el);
      if (lang === 'en') return english;
      return names[key]?.[col] || api.t('lobby.' + key);
    };
    for (const el of document.querySelectorAll('[data-label]')) {
      el.textContent = label(el.dataset.label, el);
    }
    document.title = lang === 'en' ? pageTitle : document.querySelector('h1 span').textContent + ' · Boopland';
    const intro = document.querySelector('.intro');
    const englishIntro = remember(intro);
    intro.textContent = lang === 'en' ? englishIntro : names.intro[col];
    for (const card of document.querySelectorAll('[data-shelf]')) {
      const name = card.querySelector('h2 span');
      name.textContent = label(card.dataset.shelf, name);
      const copy = card.querySelector('p');
      const english = remember(copy);
      copy.textContent = lang === 'en' ? english : card.dataset.picks.split(' ').map(id => {
        const game = entries.get(id)?.g;
        return game?.locales[lang]?.title || game?.title;
      }).filter(Boolean).join(' · ');
    }
    const cards = document.querySelectorAll('[data-game]');
    if (!cards.length) return;
    const key = window.GAME_DESCRIPTION_VERSIONS?.[lang];
    const descriptions = window.GAME_DESCRIPTIONS?.[key];
    for (const card of cards) {
      const item = entries.get(card.dataset.game);
      if (!item) continue;
      const { g, index } = item;
      const words = lang === 'zh-CN' ? g : g.locales[lang];
      const name = card.querySelector('h2 span');
      const copy = card.querySelector('p');
      const en = remember(copy);
      name.textContent = words.title;
      copy.textContent = lang === 'en' ? en : words.description || descriptions?.[index] || en;
    }
    if (lang === 'en' || !key || descriptions || requests.has(key)) return;
    const script = document.createElement('script');
    script.src = new URL('descriptions-' + lang + '.js?v=' + key, columnUrl);
    requests.set(key, script);
    script.onload = () => { if (api.language === lang) render(); };
    script.onerror = () => requests.delete(key);
    document.head.append(script);
  }
  render();
  window.addEventListener('boopland:languagechange', render);
})();
