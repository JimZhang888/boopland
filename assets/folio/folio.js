'use strict';
function Folio(config, create) {
  const id = (x) => document.getElementById(x),
    canvas = id('board'),
    c = canvas.getContext('2d'),
    modal = id('popup'),
    L = BooplandI18n,
    feed = window.BooplandFeed;
  const slug = document.documentElement.dataset.i18nScope,
    key = 'boopland:' + slug + ':1',
    t = (k, v) => L.t(slug + '.' + k, v);
  const W = config.w || 600,
    H = config.h || 600,
    levels = Rules.levels,
    art = {},
    ink = '#523d2f',
    green = '#316957',
    rust = '#b5492a',
    gold = '#f4ba54',
    paper = '#fff9e9',
    line = '#c7b69c';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const clone = (a) => JSON.parse(JSON.stringify(a)),
    dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]),
    clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
    mix = (a, b, t) => a + (b - a) * t;
  const path = (d, fill, stroke, width = 2, dash = []) => {
    if (fill) {
      c.fillStyle = fill;
      c.fill(d);
    }
    if (stroke) {
      c.lineWidth = width;
      c.strokeStyle = stroke;
      c.setLineDash(dash);
      c.stroke(d);
      c.setLineDash([]);
    }
  };
  function box(x, y, w, h, f = paper, s = line, r = 14, l = 2, d = []) {
    let p = new Path2D();
    p.roundRect(x, y, w, h, r);
    path(p, f, s, l, d);
  }
  function circle(x, y, r, f, s, l = 2, d = []) {
    let p = new Path2D();
    p.arc(x, y, r, 0, Math.PI * 2);
    path(p, f, s, l, d);
  }
  function poly(points, f, s, l = 2, d = [], close = true) {
    let p = new Path2D();
    points.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y)));
    if (close) p.closePath();
    path(p, f, s, l, d);
  }
  const stroke = (pts, s = ink, l = 2, d = []) => poly(pts, null, s, l, d, false);
  function text(label, x, y, size = 24, col = ink, max = 590, weight = 600) {
    c.fillStyle = col;
    c.font = weight + ' ' + size + 'px "Segoe UI","Microsoft YaHei",sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(label, x, y, max);
  }
  function local(x, y, angle, fn) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    fn();
    c.restore();
  }
  function pic(k, x, y, w, h = w, a = 0, flip = false) {
    let im = art[k];
    if (!im?.naturalWidth) return;
    let scale = Math.min(w / im.width, h / im.height);
    local(x, y, a, () => {
      c.scale(flip ? -scale : scale, scale);
      c.drawImage(im, -im.width / 2, -im.height / 2);
    });
  }
  function shadow(x, y, w, h) {
    c.save();
    c.translate(x, y);
    c.scale(w, h);
    circle(0, 0, 1, '#80502c22');
    c.restore();
  }
  function sparkle(x, y, r = 10, color = gold) {
    poly(
      Array.from({ length: 8 }, (_, j) => [
        x + Math.sin((Math.PI * j) / 4) * r * (j % 2 ? 0.33 : 1),
        y + Math.cos((Math.PI * j) / 4) * r * (j % 2 ? 0.33 : 1),
      ]),
      color,
    );
  }
  let save = { best: {}, index: 0 },
    g,
    round,
    index,
    finished = null,
    active = null,
    frame = 0,
    prev = 0,
    mode = '',
    epoch = 0,
    fx = [];
  try {
    let data = JSON.parse((feed?.storage ?? localStorage).getItem(key));
    if (data?.best && Number.isInteger(data.index) && levels[data.index]) save = data;
  } catch {}
  function persist() {
    try {
      let data = { pref: save.pref, best: save.best, index, data: g?.save?.(), finished };
      (feed?.storage ?? localStorage).setItem(key, JSON.stringify(data));
    } catch {}
  }
  const best = () => save.best[index];
  function say(k, tone = '', values) {
    const b = id('intro');
    b.textContent = best() ? t('best') + '   ★ ' + best().value : k === 'intro' ? '' : t('intro');
    let n = id('note');
    n.textContent = t(k, values);
    n.className = tone;
  }
  function stats(...pairs) {
    let b = id('score');
    b.replaceChildren();
    for (let [k, n] of pairs) {
      let span = document.createElement('span'),
        v = document.createElement('strong');
      v.textContent = n;
      span.append(t(k), v);
      b.append(span);
    }
  }
  function button(k, fn, cls = '', off = false) {
    let el = document.createElement('button');
    el.type = 'button';
    el.dataset.action = k;
    el.textContent = t(k);
    el.disabled = !!off;
    el.className = cls;
    el.onclick = () => {
      if (!el.disabled) {
        fn();
        refresh();
      }
    };
    return el;
  }
  function tools(...actions) {
    if (finished) actions.push(['result', () => show('result'), 'prime']);
    let b = id('tools');
    b.replaceChildren(...actions.filter(Boolean).map((a) => button(...a)));
  }
  function burst(x, y, color = gold) {
    if (!reduce.matches) {
      fx.push({ x, y, color, time: 0 });
      animate();
    }
  }
  function finish(win, value, extra, heading, desc) {
    if (finished) return;
    let previous = best(),
      record = win && (!previous || (config.max ? value > previous.value : value < previous.value));
    if (record) save.best[index] = { value, extra: extra == null ? extra : clone(extra) };
    finished = { win, value, record, heading, desc };
    persist();
    let e = epoch;
    setTimeout(
      () => {
        if (e === epoch && finished && !modal.open) show('result');
      },
      reduce.matches ? 120 : 640,
    );
  }
  function reset(i = index, data = null, result = null) {
    epoch++;
    cancelAnimationFrame(frame);
    frame = prev = 0;
    fx = [];
    active = null;
    if (modal.open) modal.close();
    mode = '';
    finished = result;
    index = i;
    round = clone(levels[i]);
    g = create(api, round, index, data);
    id('levels').textContent = (config.labels ? config.labels(i) : i + 1 + ' / ' + levels.length) + ' ▾';
    refresh();
  }
  function show(kind) {
    active = null;
    g.cancel?.();
    g.pause?.();
    mode = kind;
    prev = 0;
    let body = document.createElement('section'),
      title = document.createElement('h2'),
      head = document.createElement('div'),
      close = button('close', () => modal.close());
    close.setAttribute('aria-label', t('close'));
    close.textContent = '×';
    head.className = 'row';
    head.append(title, close);
    title.textContent = t(kind);
    body.append(head);
    let p = document.createElement('p'),
      list = document.createElement('div'),
      im = document.createElement('img');
    im.src = art[config.icon].src;
    im.alt = '';
    list.className = 'menu';
    if (kind === 'levels') {
      list.className = 'grid';
      levels.forEach((v, i) => {
        let b = button('play', () => reset(i), (i === index ? 'prime ' : '') + (save.best[i] ? 'done' : ''));
        b.textContent = config.labels ? config.labels(i) : i + 1;
        if (save.best[i]) {
          let s = document.createElement('small');
          s.textContent = '★ ' + save.best[i].value;
          b.append(s);
        }
        list.append(b);
      });
      body.append(list);
    } else if (kind === 'help') {
      p.textContent = t('intro') + '\n\n' + t('rules');
      body.append(im, p);
      let tip = document.createElement('small');
      tip.textContent = (best() ? t('best') + ' ' + best().value + '   ' : '') + (feed?.saveNote || '');
      body.append(
        tip,
        button('resume', () => modal.close(), 'prime'),
      );
    } else {
      let { win, value, heading, desc, record } = finished;
      title.textContent = t(heading || (win ? 'won' : 'lost'));
      p.style.textAlign = 'center';
      p.textContent = (desc ? g.summary?.(desc) || t(desc) : '') + (record ? '  ' + t('record') : '');
      let data = document.createElement('strong');
      data.textContent = g.result?.() ?? String(value);
      list.append(
        button('back', () => modal.close()),
        button('reset', () => reset(), win ? '' : 'prime'),
      );
      if (win)
        list.append(
          index < levels.length - 1
            ? button('next', () => reset(index + 1), 'prime')
            : button('levels', () => show('levels'), 'prime'),
        );
      body.append(im, data, p, list);
    }
    modal.dataset.kind = kind;
    modal.replaceChildren(body);
    modal.scrollTop = 0;
    if (!modal.open) modal.showModal();
    modal.scrollTop = 0;
    refresh();
  }
  function resize() {
    let r = id('stage').getBoundingClientRect(),
      s = Math.min(r.width / W, r.height / H),
      d = Math.min(devicePixelRatio || 1, 2.5);
    if (s <= 0) return;
    if (
      canvas.width === Math.round(s * W * d) &&
      canvas.height === Math.round(s * H * d) &&
      Math.abs(canvas.getBoundingClientRect().width - s * W) < 0.05
    )
      return;
    canvas.style.width = s * W + 'px';
    canvas.style.height = s * H + 'px';
    canvas.width = Math.round(s * W * d);
    canvas.height = Math.round(s * H * d);
    c.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
    c.lineCap = c.lineJoin = 'round';
    draw();
  }
  function draw() {
    if (!g) return;
    c.clearRect(0, 0, W, H);
    c.save();
    g.draw();
    c.restore();
    for (let e of fx) {
      let v = e.time / 0.45;
      for (let j = 0; j < 7; j++)
        sparkle(e.x + Math.sin(j * 2.69) * v * 65, e.y + Math.cos(j * 2.69) * v * 52, 11 * (1 - v), e.color);
    }
  }
  function refresh() {
    if (!g) return;
    g.ui();
    draw();
    persist();
    if (g.moving?.() || fx.length) animate();
  }
  function animate() {
    if (!frame && !document.hidden && !modal.open) frame = requestAnimationFrame(step);
  }
  function step(now) {
    frame = 0;
    if (document.hidden || modal.open) return;
    let dt = prev ? Math.min(0.08, (now - prev) / 1000) : 0;
    prev = now;
    if (g.moving?.()) g.tick(dt);
    fx = fx.filter((e) => (e.time += dt) < 0.45);
    draw();
    if (g.moving?.() || fx.length) animate();
    else prev = 0;
  }
  function point(e) {
    let r = canvas.getBoundingClientRect();
    return [((e.clientX - r.left) * W) / r.width, ((e.clientY - r.top) * H) / r.height];
  }
  canvas.onpointerdown = (e) => {
    if (!g) return;
    if (e.button !== 0 || active !== null || modal.open) return;
    active = e.pointerId;
    canvas.setPointerCapture(active);
    g.down?.(point(e));
    draw();
  };
  canvas.onpointermove = (e) => {
    if (e.pointerId === active && g.drag) {
      g.drag(point(e));
      draw();
    }
  };
  canvas.onpointerup = (e) => {
    if (active !== e.pointerId) return;
    active = null;
    g.up?.(point(e));
    refresh();
  };
  canvas.onpointercancel = () => {
    active = null;
    g.cancel?.();
    refresh();
  };
  function pause() {
    if (!g) return;
    active = null;
    g.cancel?.();
    g.pause?.();
    prev = 0;
    refresh();
  }
  addEventListener('pagehide', pause);
  document.addEventListener('freeze', pause);
  document.addEventListener('visibilitychange', () => (document.hidden ? pause() : refresh()));
  window.addEventListener('blur', () => {
    if (g?.pause) pause();
  });
  modal.addEventListener('close', () => {
    if (!modal.open) {
      mode = '';
      refresh();
    }
  });
  window.addEventListener('boopland:languagechange', () => {
    id('intro').textContent = t('intro');
    refresh();
    if (modal.open) show(mode);
  });
  window.addEventListener('keydown', (e) => {
    if (modal.open || e.repeat) return;
    if (g?.key?.(e.code)) {
      e.preventDefault();
      refresh();
    }
  });
  const api = {
    pref: (save.pref ??= {}),
    c,
    t,
    ink,
    green,
    rust,
    gold,
    paper,
    line,
    box,
    circle,
    path,
    poly,
    stroke,
    pic,
    shadow,
    text,
    local,
    sparkle,
    dist,
    mix,
    clone,
    clamp,
    burst,
    stats,
    tools,
    say,
    best,
    finish,
    reset,
    refresh,
    draw,
    persist,
    animate,
    ended: () => !!finished,
    review: () => {
      epoch++;
      finished = null;
    },
    reduce,
  };
  // Mobile browsers can suppress click for a short interval after a swipe.
  // Commit on a stationary touch release, keeping native keyboard/mouse activation.
  let pressed = null,
    recentTap = -Infinity;
  const toolbar = id('tools');
  toolbar.addEventListener('pointerdown', (e) => {
    // A timed action must sample the frame the player actually saw at press time.
    if (
      e.isPrimary &&
      e.button === 0 &&
      e.target.matches('button:enabled') &&
      config.onPress?.includes(e.target.dataset.action)
    ) {
      e.preventDefault();
      pressed = null;
      e.target.click();
      return;
    }
    if (e.pointerType === 'touch' && e.isPrimary && e.target.matches('button:enabled'))
      pressed = { id: e.pointerId, x: e.clientX, y: e.clientY, button: e.target };
  });
  toolbar.addEventListener('pointercancel', () => (pressed = null));
  toolbar.addEventListener('pointerup', (e) => {
    let p = pressed;
    pressed = null;
    if (
      !p ||
      p.id !== e.pointerId ||
      p.button !== e.target ||
      Math.hypot(e.clientX - p.x, e.clientY - p.y) > 18
    )
      return;
    recentTap = performance.now();
    p.button.click();
  });
  document.addEventListener(
    'click',
    (e) => {
      if (
        e.isTrusted &&
        e.detail &&
        performance.now() - recentTap < 60 &&
        (e.pointerType === 'touch' || e.sourceCapabilities?.firesTouchEvents)
      ) {
        e.stopImmediatePropagation();
        e.preventDefault();
      }
    },
    true,
  );
  let ready = Promise.all(
    config.art.split(' ').map(
      (k) =>
        new Promise((resolve, reject) => {
          let im = (art[k] = new Image());
          im.onload = resolve;
          im.onerror = reject;
          im.src = (['star', 'bunny', 'auto'].includes(k) ? '../../assets/folio/' : './') + k + '.webp';
        }),
    ),
  ).then(() => {
    id('badgeArt').src = art[config.icon].src;
    id('intro').textContent = t('intro');
    id('reset').onclick = () => reset();
    id('help').onclick = () => show('help');
    id('levels').onclick = () => show('levels');
    if (config.drag) canvas.style.touchAction = 'none';
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    reset(feed?.pick(levels.length) ?? save.index, save.data, save.finished);
    new ResizeObserver(resize).observe(id('stage'));
    window.addEventListener('resize', resize);
    resize();
    if (finished) show('result');
  });
  window.BooplandLoader?.waitFor(ready);
}
Folio.register = function (words) {
  const shared = {
    help: ['怎么玩', 'How to play', '遊び方', '게임 방법', 'Règles', 'Anleitung', 'Cómo jugar', 'Como jogar', "Cách chơi", "Nasıl oynanır", "Cara bermain", "怎麼玩", "Как играть", "Come si gioca"],
    levels: ['选关', 'Levels', 'ステージ', '단계', 'Niveaux', 'Stufen', 'Niveles', 'Fases', "Chọn màn", "Bölümler", "Level", "選關", "Уровни", "Livelli"],
    reset: ['重来', 'Restart', 'やり直す', '다시 시작', 'Rejouer', 'Neustart', 'Reiniciar', 'Reiniciar', "Chơi lại", "Baştan", "Ulang", "重來", "Заново", "Riavvia"],
    close: ['关闭', 'Close', '閉じる', '닫기', 'Fermer', 'Schließen', 'Cerrar', 'Fechar', "Đóng", "Kapat", "Tutup", "關閉", "Закрыть", "Chiudi"],
    undo: ['撤回', 'Undo', '戻す', '무르기', 'Annuler', 'Zurück', 'Deshacer', 'Desfazer', "Hoàn tác", "Geri al", "Urung", "撤回", "Отмена", "Annulla"],
    hint: ['提示', 'Hint', 'ヒント', '힌트', 'Indice', 'Tipp', 'Pista', 'Dica', "Gợi ý", "İpucu", "Tips", "提示", "Совет", "Aiuto"],
    start: ['开始', 'Start', '開始', '시작', 'Jouer', 'Start', 'Empezar', 'Iniciar', "Bắt đầu", "Başla", "Mulai", "開始", "Начать", "Inizia"],
    pause: ['暂停', 'Pause', '休止', '일시 정지', 'Pause', 'Pause', 'Pausa', 'Pausar', "Tạm dừng", "Duraklat", "Jeda", "暫停", "Пауза", "Pausa"],
    resume: ['继续', 'Resume', '続ける', '계속', 'Reprendre', 'Weiter', 'Continuar', 'Continuar', "Tiếp tục", "Devam et", "Lanjutkan", "繼續", "Продолжить", "Riprendi"],
    next: ['下一关', 'Next', '次へ', '다음', 'Suite', 'Weiter', 'Siguiente', 'Próxima', "Tiếp", "İleri", "Lanjut", "下一關", "Далее", "Avanti"],
    back: ['看局面', 'Review', '盤面へ', '복기', 'Revoir', 'Ansehen', 'Revisar', 'Rever', "Xem lại", "İncele", "Tinjau", "看局面", "Разбор", "Rivedi"],
    won: ['过关啦！', 'Cleared!', 'クリア！', '성공!', 'Réussi !', 'Geschafft!', '¡Superado!', 'Concluído!', "Đã qua!", "Geçildi!", "Selesai!", "過關啦！", "Пройдено!", "Superato!"],
    lost: [
      '再试一次',
      'Try again',
      'もう一度',
      '다시 도전',
      'Réessaie',
      'Noch mal',
      'Otra vez',
      'Tente de novo',
      "Thử lại",
      "Tekrar dene",
      "Coba lagi",
      "再試一次",
      "Ещё раз",
      "Riprova",
    ],
    best: ['最佳', 'Best', '最高', '최고', 'Record', 'Rekord', 'Récord', 'Recorde', "Kỷ lục", "Rekor", "Terbaik", "最佳", "Рекорд", "Record"],
    goal: ['目标', 'Goal', '目標', '목표', 'But', 'Ziel', 'Meta', 'Meta', "Mục tiêu", "Hedef", "Target", "目標", "Цель", "Obiettivo"],
    left: ['剩余', 'Left', '残り', '남음', 'Reste', 'Übrig', 'Quedan', 'Restam', "Còn lại", "Kalan", "Tersisa", "剩餘", "Осталось", "Restano"],
    round: ['回合', 'Round', 'ラウンド', '라운드', 'Tour', 'Runde', 'Ronda', 'Rodada', "Vòng", "Tur", "Ronde", "回合", "Раунд", "Round"],
    steps: ['步数', 'Moves', '手数', '이동', 'Coups', 'Züge', 'Pasos', 'Jogadas', "Số bước", "Hamle", "Langkah", "步數", "Ходы", "Mosse"],
    stuck: [
      '这条路走不通，撤回试试。',
      'No way through. Undo a move.',
      '行き止まり。戻してみよう。',
      '막혔어요. 한 수 물려 보세요.',
      'Impasse. Annule un coup.',
      'Sackgasse. Geh einen Zug zurück.',
      'Sin salida. Deshaz un paso.',
      'Sem saída. Desfaça uma jogada.',
      "Không có lối nào. Lùi một bước.",
      "İçeri girmeye imkan yok. Bir hamle geri al.",
      "Tidak ada jalan keluar. Mundur satu langkah.",
      "這條路走不通，撤回試試。",
      "Нет выхода. Отмените ход.",
      "Nessun passaggio. Annulla una mossa.",
    ],
    more: [
      '还有机会，试试金色标记。',
      'Try the gold mark.',
      '金色の印を試そう。',
      '금색 표시를 보세요.',
      'Essaie la marque dorée.',
      'Versuch die goldene Markierung.',
      'Prueba la marca dorada.',
      'Tente a marca dourada.',
      "Thử dấu vàng đi.",
      "Altın işareti dene.",
      "Cobalah tanda emas.",
      "還有機會，試試金色標記。",
      "Попробуйте золотой знак.",
      "Prova il marchio d'oro.",
    ],
    result: ['结算', 'Result', '結果', '결과', 'Bilan', 'Ergebnis', 'Resultado', 'Resultado', "Kết quả", "Sonuç", "Hasil", "結算", "Итог", "Risultato"],
    play: ['开局', 'Play', '遊ぶ', '시작', 'Jouer', 'Spielen', 'Jugar', 'Jogar', "Chơi", "Oyna", "Main", "開局", "Играть", "Gioca"],
    record: ['新纪录！', 'New record!', '新記録！', '신기록!', 'Record !', 'Rekord!', '¡Récord!', 'Recorde!', "Kỷ lục mới!", "Yeni rekor!", "Rekor baru!", "新紀錄！", "Новый рекорд!", "Nuovo record!"],
  };
  const rows = Object.entries({ ...shared, ...words }),
    all = {};
  BooplandI18n.languages.forEach(
    ({ code }, i) => (all[code] = Object.fromEntries(rows.map(([key, values]) => [key, values[i]]))),
  );
  BooplandI18n.register(document.documentElement.dataset.i18nScope, all);
};
