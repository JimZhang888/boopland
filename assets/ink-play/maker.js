'use strict';

// Codes can be mixed case. Only the book's own parser can commit a pasted draft.
Ink.makeEditor = function (kit, { T, frame, icon, choicePosition, refocusChoice, play }) {
  const label = (key, index) => {
    if (['copy', 'copied', 'manual', 'draft', 'bad'].includes(key)) return BooplandCodes.label(key);
    const text = BooplandI18n.t('inkMaker.' + key);
    return index == null ? text : text.split('/')[index];
  };
  const panel = document.getElementById('content');
  const byId = id => document.getElementById(id);
  const button = name => panel.querySelector('[data-to="' + name + '"]');
  let design, origin, code, draft, metric, beforePick;
  let past = [], future = [];
  let message = '', revision = 0;
  const pending = () => draft.trim() !== code;
  const ready = () => !pending() && !beforePick && metric != null;

  function open(source) {
    // Dismissing the sheet to consult the rules should not throw away an edit.
    if (design && origin === source) return;
    origin = source;
    past = [];
    future = [];
    beforePick = null;
    design = kit.open(source || null);
    draft = code = kit.code(design);
    message = '';
  }

  function html(shelf, records) {
    const history = shelf.map((val, i) => `<button data-shelf="${i}">${T('mine')} ${i + 1}${records['c:' + val] ? ' ★' : ''}</button>`);
    const move = (id, key) => `<button data-to="${id}" title="${T(key)}" aria-label="${T(key)}">${icon(key)}</button>`;
    return `<div id="drawboard" role="group" aria-label="${T('make')}" aria-describedby="editGuide"></div>
      <div class="editControls">
        <div class="editHistory">
          ${move('retract', 'undo')}
          <div class="status" role="status"></div>
          ${move('restore', 'redo')}
        </div>
        <p class="recipe" id="editGuide">${T('makeHow')}</p>
        <div class="row">
          <button data-to="fresh">${T('fresh')}</button>
          <button class="strong" data-to="run">${T('try')}</button>
        </div>
        <textarea id="share" rows="1" maxlength="64" autocomplete="off" autocapitalize="off"
          autocorrect="off" spellcheck="false" enterkeyhint="done" dir="ltr"
          aria-label="${T('code')}" aria-describedby="codeTip"></textarea>
        <div class="row">
          <button data-to="load">${T('load')}</button>
          <button data-to="copy">${label('copy')}</button>
        </div>
        <p id="codeTip" role="status"></p>
        ${history.length ? '<div class="shelf">' + history.join('') + '</div>' : ''}
      </div>`;
  }

  function fitCode() {
    const field = byId('share');
    if (!field || !field.clientWidth) return;
    field.style.height = 'auto';
    field.style.height = field.scrollHeight + 2 + 'px';
  }
  window.addEventListener('resize', fitCode);

  function refresh() {
    revision++;
    const field = byId('share');
    if (field.value !== draft) {
      field.value = draft;
      fitCode();
    }
    const waiting = pending();
    field.setAttribute('aria-invalid', String(message === 'bad'));
    byId('drawboard').setAttribute('aria-disabled', String(waiting));
    button('run').disabled = button('copy').disabled = !ready();
    button('retract').disabled = !waiting && !beforePick && !past.length;
    button('restore').disabled = waiting || !!beforePick || !future.length;
    button('load').classList.toggle('strong', waiting);
    const status = panel.querySelector('.status');
    status.classList.toggle('solved', ready());
    status.textContent = waiting ? label(message === 'bad' ? 'bad' : 'draft')
      : beforePick ? label('next')
      : metric == null ? T('invalid')
      : label(kit.metric || 'shortest') + ' · ' + metric;
    const tip = byId('codeTip');
    tip.classList.toggle('warning', waiting);
    tip.textContent = message ? label(message) : waiting ? label('draft') : T('copy');
  }

  function draw(keyboard) {
    const focused = choicePosition(panel, keyboard);
    byId('drawboard').innerHTML = frame(kit.draw(design, T), kit.height);
    for (const piece of byId('drawboard').querySelectorAll('[data-choice]')) {
      const [name, pressed, disabled] = kit.control(design, piece.dataset.choice, label);
      piece.setAttribute('aria-label', name);
      if (pressed != null) piece.setAttribute('aria-pressed', String(pressed));
      if (disabled) {
        piece.setAttribute('aria-disabled', 'true');
        piece.setAttribute('tabindex', '-1');
      }
    }
    metric = kit.preview ? kit.preview(design) : kit.check(design) || null;
    refresh();
    if (focused) refocusChoice(focused);
  }

  function change(next, keyboard = false) {
    const updated = kit.code(next);
    // A first tap can select a piece, a tool or a day without changing the puzzle.
    // Keep a whole edit in one undo step, including boards with no valid code yet.
    if (updated !== code) {
      past.push(beforePick || design);
      if (past.length > 64) past.shift();
      future = [];
    }
    beforePick = kit.pending?.(next) ? beforePick || design : null;
    design = next;
    draft = code = updated;
    message = '';
    draw(keyboard);
  }

  function history(redo) {
    if (redo && (pending() || beforePick)) return;
    if (pending()) draft = code;
    else if (beforePick) {
      design = beforePick;
      beforePick = null;
    } else {
      const from = redo ? future : past;
      if (!from.length) return;
      (redo ? past : future).push(design);
      design = from.pop();
      draft = code = kit.code(design);
    }
    message = '';
    draw();
  }

  function edit(piece, keyboard) {
    if (pending() || piece.getAttribute('aria-disabled') === 'true') return;
    const next = structuredClone(design);
    kit.toggle(next, piece.dataset.choice);
    change(next, keyboard);
  }

  function load() {
    const text = draft.trim();
    const parsed = text && text.length <= 64 && kit.open(text, true);
    if (parsed) change(parsed);
    else {
      message = 'bad';
      refresh();
    }
  }

  async function copy() {
    if (!ready()) return;
    const field = byId('share');
    const requested = ++revision;
    const current = () => requested === revision && field.isConnected && panel.closest('dialog').open;
    const result = await BooplandCodes.copy(code, field, current);
    if (result) {
      message = result;
      refresh();
    }
  }

  function click(e, shelf) {
    const piece = e.target.closest('[data-choice]');
    if (piece) return edit(piece, !e.detail);
    const b = e.target.closest('button');
    if (!b) return;
    if (b.hasAttribute('data-shelf')) {
      const next = kit.open(shelf[+b.dataset.shelf], true);
      if (next) change(next);
      return;
    }
    switch (b.dataset.to) {
      case 'fresh': change(kit.open(null)); break;
      case 'retract': history(false); break;
      case 'restore': history(true); break;
      case 'load': load(); break;
      case 'copy': copy(); break;
      case 'run':
        if (ready()) {
          origin = code;
          play(code);
        }
        break;
    }
  }

  function keydown(e) {
    if (e.isComposing || e.keyCode === 229 || e.repeat || e.altKey) return;
    const field = e.target.id === 'share';
    if (e.ctrlKey || e.metaKey) {
      const k = e.key.toLowerCase();
      if (!field && ['z', 'y'].includes(k)) {
        e.preventDefault();
        history(k === 'y' || e.shiftKey);
      }
      return;
    }
    if (field && e.key === 'Enter') {
      e.preventDefault();
      load();
      return;
    }
    const piece = e.target.closest('[data-choice]');
    if (piece && [' ', 'Enter'].includes(e.key)) {
      e.preventDefault();
      edit(piece, true);
    }
  }

  function input(field) {
    draft = field.value;
    message = '';
    fitCode();
    refresh();
  }

  return { open, html, draw, click, keydown, input };
};

BooplandI18n.register("inkMaker", {
  "zh-CN": {
    "next": "再选一格，完成编辑",
    "shortest": "最少步数",
    "duel": "双方总手数",
    "half": "所需半天数",
    "hp": "剩余体力上限",
    "price": "最少金币",
    "road": "最少调香次数",
    "places": "最多终点数",
    "points": "最高得分",
    "tile": "格子",
    "empty": "空",
    "pearl": "正面/背面/上锁/爱心/波纹/星星/叶子",
    "harbor": "水面/礁石/涡流/绿船/红船/绿旗/红旗",
    "match": "冠军/亚军/选手/消耗",
    "weather": "晴/雨/雷暴/演出场次/刷漆/缝纫",
    "pet": "熊/猫/兔子/圆点/条纹/方格/星格/手中/送礼/补位",
    "heart": "体力/盾牌/断桥/石墙/反击/伤害",
    "slide": "勇者/出发拍/列/赏金/每步拍数",
    "seal": "邮票/春/夏/秋/冬/横向连票/纵向连票",
    "fruit": "桃子/梨/苹果/胡萝卜/香气/风向",
    "lens": "草地/水面/金钉/单镜/中心对称/左右对称",
    "spell": "水/雷/火/液层/敌人/火盾/轮转/增加/减少",
    "date": "第{n}天",
    "night": "第{n}晚",
    "any": "不限"
  },
  "en": {
    "next": "Pick a second spot",
    "shortest": "Fewest moves",
    "duel": "Moves by both sides",
    "half": "Half-days needed",
    "hp": "Best remaining HP",
    "price": "Minimum coins",
    "road": "Fewest scent changes",
    "places": "Most possible endpoints",
    "points": "Top score",
    "tile": "Cell",
    "empty": "Empty",
    "pearl": "Front/Back/Lock/Heart/Waves/Star/Leaf",
    "harbor": "Water/Reef/Whirlpool/Green boat/Red boat/Green flag/Red flag",
    "match": "Champion/Runner-up/Player/Cost",
    "weather": "Sun/Rain/Storm/Shows/Paint/Sew",
    "pet": "Bear/Cat/Rabbit/Dots/Stripes/Checks/Star cell/In hand/Gift/Reserve",
    "heart": "Health/Shields/Broken bridge/Wall/Counter/Damage",
    "slide": "Hero/Start beat/Column/Bounty/Beats per step",
    "seal": "Stamp/Spring/Summer/Autumn/Winter/Horizontal pair/Vertical pair",
    "fruit": "Peach/Pear/Apple/Carrot/Scent/Wind",
    "lens": "Grass/Water/Pin/Single lens/Point symmetry/Left-right symmetry",
    "spell": "Water/Lightning/Fire/Layer/Enemy/Fire shield/Rotate/Add/Remove",
    "date": "Day {n}",
    "night": "Night {n}",
    "any": "Any"
  },
  "ja": {
    "next": "もう1か所選んでください",
    "shortest": "最短手数",
    "duel": "両者の合計手数",
    "half": "必要な半日の数",
    "hp": "最大残り体力",
    "price": "最少コイン",
    "road": "香りの調整回数の最小値",
    "places": "終点の最大候補数",
    "points": "最高得点",
    "tile": "マス",
    "empty": "なし",
    "pearl": "表/裏/ロック/ハート/波/星/葉",
    "harbor": "水面/岩礁/渦/緑の船/赤の船/緑の旗/赤の旗",
    "match": "優勝/準優勝/選手/消費",
    "weather": "晴れ/雨/雷雨/公演数/塗装/裁縫",
    "pet": "クマ/ネコ/ウサギ/水玉/しま/チェック/星マス/手持ち/贈り物/補充",
    "heart": "体力/盾/壊れた橋/石壁/反撃/ダメージ",
    "slide": "勇者/出発の拍/列/賞金/一歩の拍数",
    "seal": "切手/春/夏/秋/冬/横のペア/縦のペア",
    "fruit": "モモ/ナシ/リンゴ/ニンジン/香り/風向き",
    "lens": "草地/水面/ピン/単レンズ/点対称/左右対称",
    "spell": "水/雷/火/層/敵/炎の盾/回転/追加/削除",
    "date": "{n}日目",
    "night": "{n}日目の夜",
    "any": "指定なし"
  },
  "ko": {
    "next": "한 칸 더 고르세요",
    "shortest": "최소 수",
    "duel": "양측 총 수",
    "half": "필요한 반나절 수",
    "hp": "최대 잔여 체력",
    "price": "최소 동전 수",
    "road": "최소 향 조절 횟수",
    "places": "최대 도착 후보 수",
    "points": "최고 점수",
    "tile": "칸",
    "empty": "없음",
    "pearl": "앞면/뒷면/잠금/하트/물결/별/잎",
    "harbor": "물/암초/소용돌이/초록 배/빨간 배/초록 깃발/빨간 깃발",
    "match": "우승/준우승/선수/소모",
    "weather": "맑음/비/뇌우/공연 수/칠하기/바느질",
    "pet": "곰/고양이/토끼/물방울/줄무늬/체크/별 칸/손패/선물/보충",
    "heart": "체력/방패/끊긴 다리/돌벽/반격/피해",
    "slide": "용사/출발 박자/열/현상금/한 걸음의 박자 수",
    "seal": "우표/봄/여름/가을/겨울/가로 쌍/세로 쌍",
    "fruit": "복숭아/배/사과/당근/향/바람",
    "lens": "풀밭/물/핀/단일 렌즈/점대칭/좌우 대칭",
    "spell": "물/번개/불/층/적/화염 방패/회전/추가/제거",
    "date": "{n}일째",
    "night": "{n}일 밤",
    "any": "제한 없음"
  },
  "fr": {
    "next": "Choisissez une autre case",
    "shortest": "Coups minimum",
    "duel": "Total des deux joueurs",
    "half": "Demi-journées requises",
    "hp": "PV restants au mieux",
    "price": "Pièces minimum",
    "road": "Réglages d’odeur min.",
    "places": "Arrivées possibles max.",
    "points": "Score maximal",
    "tile": "Case",
    "empty": "Vide",
    "pearl": "Face/Dos/Verrou/Cœur/Vagues/Étoile/Feuille",
    "harbor": "Eau/Récif/Tourbillon/Bateau vert/Bateau rouge/Drapeau vert/Drapeau rouge",
    "match": "Gagnant/Deuxième/Joueur/Coût",
    "weather": "Soleil/Pluie/Orage/Spectacles/Peinture/Couture",
    "pet": "Ours/Chat/Lapin/Pois/Rayures/Carreaux/Case étoile/En main/Cadeau/Réserve",
    "heart": "Vie/Boucliers/Pont brisé/Mur/Riposte/Dégâts",
    "slide": "Héros/Départ/Colonne/Prime/Temps par pas",
    "seal": "Timbre/Printemps/Été/Automne/Hiver/Paire horizontale/Paire verticale",
    "fruit": "Pêche/Poire/Pomme/Carotte/Odeur/Vent",
    "lens": "Herbe/Eau/Punaise/Lentille simple/Symétrie centrale/Symétrie gauche-droite",
    "spell": "Eau/Foudre/Feu/Couche/Ennemi/Bouclier de feu/Rotation/Ajouter/Retirer",
    "date": "Jour {n}",
    "night": "Nuit {n}",
    "any": "Au choix"
  },
  "de": {
    "next": "Zweites Feld wählen",
    "shortest": "Min. Züge",
    "duel": "Züge beider Seiten",
    "half": "Benötigte Halbtage",
    "hp": "Max. Restleben",
    "price": "Min. Münzen",
    "road": "Min. Duftwechsel",
    "places": "Max. mögliche Ziele",
    "points": "Höchstpunktzahl",
    "tile": "Feld",
    "empty": "Leer",
    "pearl": "Vorderseite/Rückseite/Sperre/Herz/Wellen/Stern/Blatt",
    "harbor": "Wasser/Riff/Strudel/Grünes Boot/Rotes Boot/Grüne Flagge/Rote Flagge",
    "match": "Sieger/Zweiter/Spieler/Kosten",
    "weather": "Sonne/Regen/Gewitter/Aufführungen/Streichen/Nähen",
    "pet": "Bär/Katze/Hase/Punkte/Streifen/Karos/Sternfeld/Auf der Hand/Geschenk/Vorrat",
    "heart": "Leben/Schilde/Kaputte Brücke/Mauer/Konter/Schaden",
    "slide": "Held/Starttakt/Spalte/Prämie/Takte pro Schritt",
    "seal": "Marke/Frühling/Sommer/Herbst/Winter/Waagerechtes Paar/Senkrechtes Paar",
    "fruit": "Pfirsich/Birne/Apfel/Karotte/Duft/Wind",
    "lens": "Gras/Wasser/Stift/Einzellinse/Punktsymmetrie/Links-rechts-Symmetrie",
    "spell": "Wasser/Blitz/Feuer/Schicht/Gegner/Feuerschild/Drehen/Hinzufügen/Entfernen",
    "date": "Tag {n}",
    "night": "Nacht {n}",
    "any": "Beliebig"
  },
  "es": {
    "next": "Elige otra casilla",
    "shortest": "Mínimo de jugadas",
    "duel": "Jugadas de ambos",
    "half": "Medios días necesarios",
    "hp": "Vida restante máx.",
    "price": "Mínimo de monedas",
    "road": "Ajustes de olor mín.",
    "places": "Máx. destinos posibles",
    "points": "Puntuación máxima",
    "tile": "Casilla",
    "empty": "Vacío",
    "pearl": "Anverso/Reverso/Candado/Corazón/Olas/Estrella/Hoja",
    "harbor": "Agua/Arrecife/Remolino/Barco verde/Barco rojo/Bandera verde/Bandera roja",
    "match": "Campeón/Subcampeón/Jugador/Coste",
    "weather": "Sol/Lluvia/Tormenta/Funciones/Pintura/Costura",
    "pet": "Oso/Gato/Conejo/Lunares/Rayas/Cuadros/Casilla estrella/En mano/Regalo/Reserva",
    "heart": "Vida/Escudos/Puente roto/Muro/Contraataque/Daño",
    "slide": "Héroe/Pulso inicial/Columna/Recompensa/Pulsos por paso",
    "seal": "Sello/Primavera/Verano/Otoño/Invierno/Par horizontal/Par vertical",
    "fruit": "Melocotón/Pera/Manzana/Zanahoria/Aroma/Viento",
    "lens": "Hierba/Agua/Chincheta/Lente única/Simetría central/Simetría izquierda-derecha",
    "spell": "Agua/Rayo/Fuego/Capa/Enemigo/Escudo de fuego/Rotación/Añadir/Quitar",
    "date": "Día {n}",
    "night": "Noche {n}",
    "any": "Sin requisito"
  },
  "pt-BR": {
    "next": "Escolha outra casa",
    "shortest": "Mínimo de jogadas",
    "duel": "Jogadas dos dois",
    "half": "Meios dias necessários",
    "hp": "Vida restante máx.",
    "price": "Mínimo de moedas",
    "road": "Ajustes de cheiro mín.",
    "places": "Máx. destinos possíveis",
    "points": "Pontuação máxima",
    "tile": "Casa",
    "empty": "Vazio",
    "pearl": "Frente/Verso/Trava/Coração/Ondas/Estrela/Folha",
    "harbor": "Água/Recife/Redemoinho/Barco verde/Barco vermelho/Bandeira verde/Bandeira vermelha",
    "match": "Campeão/Vice-campeão/Jogador/Custo",
    "weather": "Sol/Chuva/Tempestade/Espetáculos/Pintura/Costura",
    "pet": "Urso/Gato/Coelho/Bolinhas/Listras/Xadrez/Casa estrela/Na mão/Presente/Reserva",
    "heart": "Vida/Escudos/Ponte quebrada/Muro/Contra-ataque/Dano",
    "slide": "Herói/Batida inicial/Coluna/Recompensa/Batidas por passo",
    "seal": "Selo/Primavera/Verão/Outono/Inverno/Par horizontal/Par vertical",
    "fruit": "Pêssego/Pera/Maçã/Cenoura/Cheiro/Vento",
    "lens": "Grama/Água/Pino/Lente única/Simetria central/Simetria lateral",
    "spell": "Água/Raio/Fogo/Camada/Inimigo/Escudo de fogo/Rotação/Adicionar/Remover",
    "date": "Dia {n}",
    "night": "Noite {n}",
    "any": "Sem restrição"
  },
  "vi": {
    "next": "Chọn thêm một ô",
    "shortest": "Ít bước nhất",
    "duel": "Tổng lượt hai bên",
    "half": "Số buổi ít nhất",
    "hp": "Máu còn lại tối đa",
    "price": "Ít xu nhất",
    "road": "Ít lần đổi mùi nhất",
    "places": "Số đích tối đa",
    "points": "Điểm cao nhất",
    "tile": "Ô",
    "empty": "Trống",
    "pearl": "Mặt trước/Mặt sau/Khóa/Tim/Sóng/Sao/Lá",
    "harbor": "Nước/Đá ngầm/Xoáy/Thuyền xanh/Thuyền đỏ/Cờ xanh/Cờ đỏ",
    "match": "Vô địch/Á quân/Đấu thủ/Chi phí",
    "weather": "Nắng/Mưa/Bão/Số buổi diễn/Sơn/May",
    "pet": "Gấu/Mèo/Thỏ/Chấm bi/Sọc/Ca rô/Ô sao/Đang cầm/Quà/Dự bị",
    "heart": "Máu/Khiên/Cầu gãy/Tường đá/Phản công/Sát thương",
    "slide": "Dũng sĩ/Nhịp đi/Cột/Tiền thưởng/Nhịp mỗi bước",
    "seal": "Tem/Xuân/Hạ/Thu/Đông/Cặp ngang/Cặp dọc",
    "fruit": "Đào/Lê/Táo/Cà rốt/Mùi/Hướng gió",
    "lens": "Cỏ/Nước/Đinh/Một kính/Đối xứng tâm/Đối xứng trái phải",
    "spell": "Nước/Sét/Lửa/Lớp/Địch/Khiên lửa/Xoay/Thêm/Bớt",
    "date": "Ngày {n}",
    "night": "Đêm {n}",
    "any": "Bất kỳ"
  },
  "tr": {
    "next": "İkinci kareyi seç",
    "shortest": "En az hamle",
    "duel": "İki tarafın toplam hamlesi",
    "half": "Gereken yarım gün",
    "hp": "En yüksek kalan can",
    "price": "En az altın",
    "road": "En az koku ayarı",
    "places": "En çok olası hedef",
    "points": "En yüksek puan",
    "tile": "Kare",
    "empty": "Boş",
    "pearl": "Ön/Arka/Kilit/Kalp/Dalga/Yıldız/Yaprak",
    "harbor": "Su/Resif/Girdap/Yeşil tekne/Kırmızı tekne/Yeşil bayrak/Kırmızı bayrak",
    "match": "Şampiyon/İkinci/Oyuncu/Maliyet",
    "weather": "Güneş/Yağmur/Fırtına/Gösteriler/Boyama/Dikiş",
    "pet": "Ayı/Kedi/Tavşan/Benekli/Çizgili/Kareli/Yıldızlı kare/Eldeki/Hediye/Yedek",
    "heart": "Can/Kalkan/Kırık köprü/Duvar/Karşı saldırı/Hasar",
    "slide": "Kahraman/Çıkış vuruşu/Sütun/Ödül/Adım başına vuruş",
    "seal": "Pul/İlkbahar/Yaz/Sonbahar/Kış/Yatay çift/Dikey çift",
    "fruit": "Şeftali/Armut/Elma/Havuç/Koku/Rüzgâr",
    "lens": "Çim/Su/Raptiye/Tek mercek/Nokta simetrisi/Sağ-sol simetrisi",
    "spell": "Su/Şimşek/Ateş/Katman/Düşman/Ateş kalkanı/Döndür/Ekle/Çıkar",
    "date": "Gün {n}",
    "night": "Gece {n}",
    "any": "Fark etmez"
  },
  "id": {
    "next": "Pilih satu petak lagi",
    "shortest": "Langkah minimum",
    "duel": "Total langkah kedua pihak",
    "half": "Minimal paruh hari",
    "hp": "Sisa nyawa tertinggi",
    "price": "Koin minimum",
    "road": "Perubahan aroma minimum",
    "places": "Tujuan terbanyak",
    "points": "Skor tertinggi",
    "tile": "Petak",
    "empty": "Kosong",
    "pearl": "Depan/Belakang/Kunci/Hati/Ombak/Bintang/Daun",
    "harbor": "Air/Karang/Pusaran/Perahu hijau/Perahu merah/Bendera hijau/Bendera merah",
    "match": "Juara/Peringkat dua/Pemain/Biaya",
    "weather": "Cerah/Hujan/Badai/Pertunjukan/Cat/Jahit",
    "pet": "Beruang/Kucing/Kelinci/Bintik/Garis/Kotak/Petak bintang/Di tangan/Hadiah/Cadangan",
    "heart": "Nyawa/Perisai/Jembatan rusak/Dinding/Serangan balik/Kerusakan",
    "slide": "Pahlawan/Ketukan awal/Kolom/Imbalan/Ketukan per langkah",
    "seal": "Prangko/Semi/Panas/Gugur/Dingin/Pasangan mendatar/Pasangan tegak",
    "fruit": "Persik/Pir/Apel/Wortel/Aroma/Angin",
    "lens": "Rumput/Air/Pin/Lensa tunggal/Simetri titik/Simetri kiri-kanan",
    "spell": "Air/Petir/Api/Lapisan/Musuh/Perisai api/Putar/Tambah/Kurangi",
    "date": "Hari {n}",
    "night": "Malam {n}",
    "any": "Bebas"
  },
  "zh-TW": {
    "next": "再選一格，完成編輯",
    "shortest": "最少步數",
    "duel": "雙方合計手數",
    "half": "最少半天數",
    "hp": "最多剩餘體力",
    "price": "最少金幣",
    "road": "最少調香次數",
    "places": "最多可能終點",
    "points": "最高得分",
    "tile": "格子",
    "empty": "空",
    "pearl": "正面/背面/上鎖/愛心/波紋/星星/葉子",
    "harbor": "水面/礁石/渦流/綠船/紅船/綠旗/紅旗",
    "match": "冠軍/亞軍/選手/消耗",
    "weather": "晴/雨/雷暴/演出場次/刷漆/縫紉",
    "pet": "熊/貓/兔子/圓點/條紋/方格/星格/手中/送禮/補位",
    "heart": "體力/盾牌/斷橋/石牆/反擊/傷害",
    "slide": "勇者/出發拍/欄/賞金/每步拍數",
    "seal": "郵票/春/夏/秋/冬/橫向連票/縱向連票",
    "fruit": "桃子/梨/蘋果/胡蘿蔔/香氣/風向",
    "lens": "草地/水面/金釘/單鏡/中心對稱/左右對稱",
    "spell": "水/雷/火/液層/敵人/火盾/輪轉/增加/減少",
    "date": "第{n}天",
    "night": "第{n}晚",
    "any": "不限"
  },
  "ru": {
    "next": "Выберите вторую клетку",
    "shortest": "Минимум ходов",
    "duel": "Всего ходов обеих сторон",
    "half": "Отрезков по полдня",
    "hp": "Макс. остаток здоровья",
    "price": "Минимум монет",
    "road": "Мин. изменений запаха",
    "places": "Максимум конечных точек",
    "points": "Максимум очков",
    "tile": "Клетка",
    "empty": "Пусто",
    "pearl": "Лицевая сторона/Оборот/Замок/Сердце/Волны/Звезда/Лист",
    "harbor": "Вода/Риф/Водоворот/Зелёная лодка/Красная лодка/Зелёный флаг/Красный флаг",
    "match": "Победитель/Второе место/Участник/Затраты",
    "weather": "Солнце/Дождь/Гроза/Спектакли/Покраска/Шитьё",
    "pet": "Медведь/Кот/Кролик/Горошек/Полосы/Клетка/Звёздное поле/В руке/Подарок/Запас",
    "heart": "Здоровье/Щиты/Сломанный мост/Стена/Ответный удар/Урон",
    "slide": "Герой/Такт старта/Столбец/Награда/Тактов на шаг",
    "seal": "Марка/Весна/Лето/Осень/Зима/Пара по горизонтали/Пара по вертикали",
    "fruit": "Персик/Груша/Яблоко/Морковь/Запах/Ветер",
    "lens": "Трава/Вода/Булавка/Одна линза/Центральная симметрия/Симметрия слева и справа",
    "spell": "Вода/Молния/Огонь/Слой/Враг/Огненный щит/Вращение/Добавить/Убрать",
    "date": "День {n}",
    "night": "Ночь {n}",
    "any": "Любой"
  },
  "it": {
    "next": "Scegli una seconda casella",
    "shortest": "Mosse minime",
    "duel": "Mosse complessive",
    "half": "Mezze giornate",
    "hp": "Vita residua massima",
    "price": "Monete minime",
    "road": "Modifiche minime alla scia",
    "places": "Massimo di mete possibili",
    "points": "Punteggio massimo",
    "tile": "Casella",
    "empty": "Vuoto",
    "pearl": "Fronte/Retro/Blocco/Cuore/Onde/Stella/Foglia",
    "harbor": "Acqua/Scoglio/Vortice/Barca verde/Barca rossa/Bandiera verde/Bandiera rossa",
    "match": "Campione/Secondo posto/Giocatore/Costo",
    "weather": "Sole/Pioggia/Temporale/Spettacoli/Pittura/Cucito",
    "pet": "Orso/Gatto/Coniglio/Pois/Righe/Quadri/Casella stella/In mano/Regalo/Riserva",
    "heart": "Vita/Scudi/Ponte rotto/Muro/Contrattacco/Danno",
    "slide": "Eroe/Battito iniziale/Colonna/Ricompensa/Battiti per passo",
    "seal": "Francobollo/Primavera/Estate/Autunno/Inverno/Coppia orizzontale/Coppia verticale",
    "fruit": "Pesca/Pera/Mela/Carota/Odore/Vento",
    "lens": "Erba/Acqua/Puntina/Lente singola/Simmetria centrale/Simmetria sinistra-destra",
    "spell": "Acqua/Fulmine/Fuoco/Strato/Nemico/Scudo di fuoco/Rotazione/Aggiungi/Togli",
    "date": "Giorno {n}",
    "night": "Notte {n}",
    "any": "Qualsiasi"
  }
});
