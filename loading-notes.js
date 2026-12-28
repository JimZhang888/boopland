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
    ],
    "vi": [
      "Một phút cho riêng bạn", "Hôm nay bạn đã cố gắng nhiều rồi", "Cứ từ từ nhé", "Chỗ bên cửa sổ dành cho bạn đấy",
      "Gió mang niềm vui đến rồi", "Tạm gác những lo âu nhé", "Dành một phút để mơ màng", "Có bất ngờ nho nhỏ chờ bạn",
      "Gửi bạn một cái ôm thật nhẹ", "Trong túi có chút ngọt ngào", "Nắng đẹp rồi, nghỉ một lát nhé", "Gấp niềm vui vào máy bay giấy",
      "Hôm nay nhớ thương mình một chút", "Gió đêm mang theo giấc mơ đẹp", "Niềm vui nhỏ cũng đáng quý", "Mừng bạn đến chơi"
    ],
    "tr": [
      "Kendine bir an ayır", "Bugün de çok emek verdin", "Acelen yok", "Cam kenarındaki yerin hazır",
      "Rüzgâr neşe getirdi", "Dertleri biraz kenara bırak", "Hayal kurmaya vakit ayır", "Seni küçük bir sürpriz bekliyor",
      "Sana kocaman bir kucak dolusu sevgi", "Cebinde tatlı bir sürpriz var", "Güneşte biraz dinlen", "Neşeni bir kâğıt uçağa katla",
      "Bugün kendine iyi davran", "Akşam esintisi tatlı düşler getirsin", "Küçük sevinçler de değerli", "İyi ki geldin"
    ],
    "id": [
      "Sejenak untukmu", "Hari ini kamu sudah berusaha keras", "Santai saja, tak perlu buru-buru", "Kursi dekat jendela khusus untukmu",
      "Angin membawa kabar gembira", "Lupakan dulu beban pikiranmu", "Luangkan waktu untuk melamun", "Ada kejutan kecil menantimu",
      "Peluk hangat untukmu", "Ada yang manis di sakumu", "Yuk, berjemur sebentar", "Selipkan senyum di pesawat kertas",
      "Hari ini, sayangi dirimu juga", "Angin malam membawa mimpi indah", "Bahagia itu bisa sesederhana ini", "Senang kamu datang"
    ],
    "zh-TW": ["這一刻，留給自己","今天也辛苦啦","慢慢來，不著急","給你留了靠窗的位子","風把好心情捎來了","先把煩惱放一放","偷一點時間，做個夢","願你今天有個小驚喜","給你一個輕輕的擁抱","口袋裡藏了一點甜","陽光剛好，歇一會兒","把快樂折進紙飛機","今天也要對自己好一點","晚風會替你捎個好夢","小小的開心也算數","你來啦，真好"],
    "ru": [
      "Минута для себя", "Ты сегодня молодец", "Можно не спешить", "Твоё место у окна свободно",
      "Ветер принёс хорошее настроение", "Пусть заботы немного подождут", "Найди минутку помечтать", "Тебя ждёт маленький сюрприз",
      "Тихонько обнимаем тебя", "В кармане спрятана конфета", "Отдохни немного на солнце", "Отправь радость на бумажном самолётике",
      "Побалуй себя сегодня", "Пусть ветер навеет добрые сны", "Маленькие радости тоже важны", "Как хорошо, что ты здесь"
    ],
    "it": [
      "Un momento solo per te", "Oggi hai dato tanto", "Fai con calma", "Ti abbiamo tenuto il posto alla finestra",
      "Il vento porta il buonumore", "Lascia da parte i pensieri per un po’", "Prenditi un minuto per sognare", "Ti aspetta una piccola sorpresa",
      "Un abbraccio leggero per te", "Hai un dolcetto in tasca", "Riposati un po’ al sole", "Affida un sorriso a un aereo di carta",
      "Oggi prenditi cura di te", "Il vento della sera porta bei sogni", "Anche le piccole gioie contano", "Che bello averti qui"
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
    const url = new URL('assets/fonts/huiwen-loading.woff2?v=b87b2af99299', document.currentScript.src);
    const font = new FontFace('Huiwen Loading', 'url("' + url.href + '")', { display: 'swap' });
    document.fonts.add(font);
  }
})();
