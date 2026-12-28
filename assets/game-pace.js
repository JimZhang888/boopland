/* Optional per-game pace. Scale simulated time only, never input or the frame clock. */
(() => {
  'use strict';
  const i18n = window.BooplandI18n;
  i18n.register('gamePace', {
    'zh-CN': { speed: '游戏速度', shot: '出手后速度' },
    en: { speed: 'Game speed', shot: 'Shot speed' },
    ja: { speed: 'ゲーム速度', shot: '発射後の速度' },
    ko: { speed: '게임 속도', shot: '발사 후 속도' },
    fr: { speed: 'Vitesse du jeu', shot: 'Vitesse après le tir' },
    de: { speed: 'Spieltempo', shot: 'Tempo nach dem Schuss' },
    es: { speed: 'Velocidad del juego', shot: 'Velocidad tras el tiro' },
    'pt-BR': { speed: 'Velocidade do jogo', shot: 'Velocidade após o tiro' },
    "vi": {"speed": "Tốc độ trò chơi", "shot": "Tốc độ bắn"},
    "tr": {"speed": "Oyun hızı", "shot": "Atış hızı"},
    "id": {"speed": "Kecepatan permainan", "shot": "Kecepatan tembakan"},
    "zh-TW": {"speed": "遊戲速度", "shot": "出手後速度"},
    "ru": {"speed": "Скорость игры", "shot": "Скорость выстрела"},
    "it": {"speed": "Velocità di gioco", "shot": "Velocità di colpo"}
  });
  const shot = document.currentScript.hasAttribute('data-shot');
  const rates = shot ? [0.5, 1, 1.5, 2] : [0.5, 0.75, 1, 1.25];
  const key = 'boopland-pace-' + location.pathname.split('/').at(-2);
  let rate = 1;
  try {
    const saved = Number(localStorage.getItem(key));
    if (rates.includes(saved)) rate = saved;
  } catch { /* Session only. */ }

  const row = document.createElement('label');
  row.className = 'game-pace';
  const title = document.createElement('span');
  title.dataset.i18n = shot ? 'gamePace.shot' : 'gamePace.speed';
  title.textContent = i18n.t(title.dataset.i18n);
  const select = document.createElement('select');
  for (const n of rates) select.add(new Option(n + '×', String(n), false, n === rate));
  select.addEventListener('keydown', event => {
    if (event.key !== 'Tab') event.stopPropagation();
  });
  select.addEventListener('change', () => {
    rate = Number(select.value);
    try { localStorage.setItem(key, String(rate)); } catch { /* Session only. */ }
  });
  row.append(title, select);
  window.GamePace = Object.freeze({
    get rate() { return rate; },
    mount(container) { container.prepend(row); }
  });
})();
