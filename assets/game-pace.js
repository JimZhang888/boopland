/* Optional per-game pace. Scale simulated time only, never input or the frame clock. */
(() => {
  'use strict';
  const i18n = window.BooplandI18n;
  i18n.register('gamePace', {
    'zh-CN': { speed: '游戏速度', shot: '出手后速度', stroke: '击球后速度' },
    'en': { speed: 'Game speed', shot: 'Speed after launch', stroke: 'Speed after the shot' },
    'ja': { speed: 'ゲーム速度', shot: '発射後の速度', stroke: '打球後の速度' },
    'ko': { speed: '게임 속도', shot: '발사 후 속도', stroke: '공을 친 후 속도' },
    'fr': { speed: 'Vitesse du jeu', shot: 'Vitesse après le tir', stroke: 'Vitesse après le coup' },
    'de': { speed: 'Spieltempo', shot: 'Tempo nach dem Schuss', stroke: 'Tempo nach dem Schlag' },
    'es': { speed: 'Velocidad del juego', shot: 'Velocidad tras el lanzamiento', stroke: 'Velocidad tras el golpe' },
    'pt-BR': { speed: 'Velocidade do jogo', shot: 'Velocidade após o lançamento', stroke: 'Velocidade após a tacada' },
    'vi': { speed: 'Tốc độ trò chơi', shot: 'Tốc độ sau khi bắn', stroke: 'Tốc độ sau cú đánh' },
    'tr': { speed: 'Oyun hızı', shot: 'Atış sonrası hız', stroke: 'Vuruş sonrası hız' },
    'id': { speed: 'Kecepatan permainan', shot: 'Kecepatan setelah diluncurkan', stroke: 'Kecepatan setelah pukulan' },
    'zh-TW': { speed: '遊戲速度', shot: '出手後速度', stroke: '擊球後速度' },
    'ru': { speed: 'Скорость игры', shot: 'Скорость после запуска', stroke: 'Скорость после удара' },
    'it': { speed: 'Velocità di gioco', shot: 'Velocità dopo il lancio', stroke: 'Velocità dopo il colpo' }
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
  const stroke = document.currentScript.dataset.shot === 'stroke';
  title.dataset.i18n = stroke ? 'gamePace.stroke' : shot ? 'gamePace.shot' : 'gamePace.speed';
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
