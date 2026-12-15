/* One small note per visible loading screen, shared by lobby and direct visits. */
(() => {
  'use strict';
  const notes = {
    'zh-CN': [
      '这一刻，留给自己', '今天也辛苦啦', '慢慢来，不着急', '给你留了靠窗的位子',
      '风把好心情捎来了', '先把烦恼放一放', '偷一点时间，做个梦', '愿你今天有个小惊喜',
      '给你一个轻轻的拥抱', '口袋里藏了一点甜', '阳光刚好，歇一会儿', '把快乐折进纸飞机',
      '今天也要对自己好一点', '晚风会替你捎个好梦', '小小的开心也算数', '你来啦，真好'
    ],
    en: [
      'A moment just for you', 'You’ve done well today', 'Take your time', 'We saved you a window seat',
      'A little joy on the breeze', 'Set your worries down', 'Steal a moment to dream', 'A little surprise awaits',
      'Here’s a welcome hug', 'Something sweet in your pocket', 'A little rest in the sun', 'Fold joy into a paper plane',
      'Be kind to yourself today', 'Sweet dreams on the breeze', 'Little joys count too', 'So glad you’re here'
    ],
    ja: [
      '今だけは、自分の時間', '今日もおつかれさま', 'ゆっくりでいいよ', '窓辺の席を空けておいたよ',
      '風が運ぶ小さな幸せ', '心配ごとはひと休み', '少しだけ夢を見よう', '小さな驚きがありますように',
      'おかえり、ぎゅっとしよう', 'ポケットに甘いものをひとつ', '日だまりでひと休み', '紙飛行機に喜びをのせて',
      '自分にもやさしくね', '夜風が運ぶいい夢を', '小さな喜びも大切に', '会えてうれしいよ'
    ],
    ko: [
      '오롯이 나를 위한 시간', '오늘도 수고했어요', '천천히 해도 괜찮아요', '창가 자리를 비워 뒀어요',
      '바람에 실려 온 기쁨', '걱정은 잠시 내려놔요', '잠깐 꿈을 꿔 볼까요', '작은 선물 같은 하루 되세요',
      '반가워요, 꼭 안아 줄게요', '주머니 속 작은 달콤함', '햇살 아래 잠깐 쉬어요', '종이비행기에 기쁨을 담아',
      '오늘은 나에게도 다정하게', '저녁 바람이 전하는 달콤한 꿈', '작은 기쁨도 소중해요', '와 줘서 기뻐요'
    ],
    fr: [
      'Un instant rien qu’à toi', 'Bravo pour ta journée', 'Prends ton temps', 'Ta place près de la fenêtre',
      'Un souffle de joie', 'Oublie un peu tes soucis', 'Un instant pour rêver', 'Une petite surprise pour toi',
      'Un câlin de bienvenue', 'Une douceur dans ta poche', 'Une pause au soleil', 'Un avion de papier plein de joie',
      'Prends soin de toi', 'De beaux rêves au fil du vent', 'Les petits bonheurs comptent', 'Quel plaisir de te voir'
    ],
    de: [
      'Ein Moment nur für dich', 'Das hast du gut gemacht', 'Lass dir Zeit', 'Dein Platz am Fenster ist frei',
      'Ein Hauch von Glück', 'Lass die Sorgen kurz ruhen', 'Zeit zum Träumen', 'Eine kleine Überraschung für dich',
      'Fühl dich umarmt', 'Etwas Süßes für unterwegs', 'Eine Pause in der Sonne', 'Ein Papierflieger voller Glück',
      'Sei heute lieb zu dir', 'Süße Träume im Abendwind', 'Auch kleine Freuden zählen', 'Schön, dass du da bist'
    ],
    es: [
      'Un momento solo para ti', 'Hoy lo hiciste muy bien', 'Tómate tu tiempo', 'Tu sitio junto a la ventana',
      'La brisa te trae alegría', 'Deja las preocupaciones aquí', 'Un ratito para soñar', 'Una pequeña sorpresa para ti',
      'Un abrazo de bienvenida', 'Un dulce en el bolsillo', 'Un descanso al sol', 'Un avión de papel lleno de alegría',
      'Hoy cuídate un poquito', 'Dulces sueños en la brisa', 'Las pequeñas alegrías cuentan', 'Qué gusto verte aquí'
    ],
    'pt-BR': [
      'Um momento só seu', 'Você mandou bem hoje', 'Vá no seu ritmo', 'Seu lugar junto à janela',
      'A brisa traz alegria', 'Deixe as preocupações de lado', 'Um tempinho para sonhar', 'Uma pequena surpresa para você',
      'Um abraço de boas-vindas', 'Um doce no bolso', 'Uma pausa ao sol', 'Um avião de papel cheio de alegria',
      'Cuide de você hoje', 'Bons sonhos na brisa da noite', 'Pequenas alegrias também contam', 'Que bom ter você aqui'
    ]
  };

  const storageKey = 'boopland-seen-notes';
  const indices = notes.en.map((_, i) => i);
  let seen = [];
  window.pickBooplandNote = () => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(storageKey));
      if (Array.isArray(saved)) seen = saved;
    } catch { /* Keep the in-memory round when storage is unavailable. */ }
    let choices = indices.filter(i => !seen.includes(i));
    if (!choices.length) {
      // Don't repeat the last note across the boundary between rounds.
      choices = indices.filter(i => i !== seen[seen.length - 1]);
      seen = [];
    }
    const index = choices[Math.floor(Math.random() * choices.length)];
    seen.push(index);
    try { sessionStorage.setItem(storageKey, JSON.stringify(seen)); } catch { /* Storage is optional. */ }
    return language => (notes[language] || notes.en)[index];
  };

  if (window.FontFace && document.fonts) {
    const url = new URL('assets/fonts/huiwen-loading.woff2?v=a85361fde530', document.currentScript.src);
    const font = new FontFace('Huiwen Loading', 'url("' + url.href + '")', { display: 'swap' });
    document.fonts.add(font);
    // Let the lobby finish loading its covers before a game needs this font.
    if (document.currentScript.dataset.preloadFont) font.load().catch(() => {});
  }
})();
