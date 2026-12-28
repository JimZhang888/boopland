(() => {
const messages = {
  'zh-CN': {
    pageTitle: '纸飞机 · Boopland', name: '纸飞机', margin: '把白日梦，\n折成飞机。', sideNote: '飞远一点，\n再远一点。', footnote: '小小的飞机，也有大大的天空。',
    score: '得分', best: '最佳', wave: '第 {value} 波', lives: '剩余 {value} 次机会', pause: '暂停 (P / Esc)', resume: '继续飞行', soundOn: '开启音效', soundOff: '关闭音效', canvas: '纸飞机射击游戏。使用鼠标、触摸拖动或方向键移动，自动射击，空格使用橡皮擦，P 暂停。',
    kicker: '一场写在草稿纸上的冒险', intro: '折一架纸飞机，飞过铅笔画的天空。', start: '起飞吧 ↗', restart: '重新起飞', move: '鼠标移动 / 手指拖动 / 方向键或 WASD', fire: '自动射击 · 躲开敌机与弹幕', eraseHelp: '橡皮擦清屏 · 空格或按钮 · 每局 2 次', pickups: '拾取 ↑ 火力、◇ 护盾、＋ 修复', tip: '自由飞行 · 自动射击', eraser: '橡皮擦', eraseLabel: '橡皮擦清屏，剩余 {value} 次 (空格)',
    paused: '歇一小会儿', pausedDesc: '天空会等你，准备好再出发。', over: '这一页，飞得不错', overDesc: '再折一架，让白日梦飞得更远。', result: '{score} 分 · 击落 {kills} 架\n飞行 {seconds} 秒 · 第 {wave} 波', newBest: '新的飞行纪录！', power: '三向火力 · {value} 秒', shield: '护盾 · {value} 秒', gotPower: '三向火力，出发！', gotShield: '护盾就位', gotHeart: '修复纸翼 · 满血时 +30 分', erased: '擦掉烦恼，继续飞！', unavailable: '浏览器暂不支持画布，请换一个现代浏览器再试。'
  },
  en: {
    pageTitle: 'Paper Flight · Boopland', name: 'Paper Flight', margin: 'Fold a daydream\ninto a paper plane.', sideNote: 'A little farther.\nA little higher.', footnote: 'A little plane. A whole sky to explore.',
    score: 'Score', best: 'Best', wave: 'Wave {value}', lives: '{value} lives left', pause: 'Pause (P / Esc)', resume: 'Keep flying', soundOn: 'Enable sound', soundOff: 'Mute sound', canvas: 'Paper plane shooter. Move with the mouse, touch, arrow keys or WASD. Automatic fire. Space uses an eraser. P pauses.',
    kicker: 'AN ADVENTURE IN THE MARGINS', intro: 'Fold a little plane. Fly through a pencil-drawn sky.', start: 'Take flight ↗', restart: 'Start again', move: 'Move mouse / drag / arrow keys or WASD', fire: 'Auto-fire · dodge planes and pencil shots', eraseHelp: 'Eraser clears the sky · Space or button · 2 per flight', pickups: 'Collect ↑ firepower, ◇ shield, ＋ repair', tip: 'Free flight · auto-fire', eraser: 'Eraser', eraseLabel: 'Clear the sky, {value} erasers left (Space)',
    paused: 'A little breather', pausedDesc: 'The sky can wait. Fly again when you are ready.', over: 'A lovely little flight', overDesc: 'Fold another plane. Let your daydream fly farther.', result: '{score} points · {kills} planes\n{seconds} seconds · Wave {wave}', newBest: 'A new flight record!', power: 'Triple shot · {value}s', shield: 'Shield · {value}s', gotPower: 'Triple shot, away we go!', gotShield: 'Shield ready', gotHeart: 'Wings repaired · +30 points at full health', erased: 'A clean slate. Keep flying!', unavailable: 'Canvas is unavailable. Please try a modern browser.'
  },
  ja: {
    pageTitle: '紙飛行機 · Boopland', name: '紙飛行機', margin: '空想を折って、\n紙飛行機に。', sideNote: 'もう少し遠く、\nもう少し高く。', footnote: '小さな飛行機に、大きな空を。',
    score: 'スコア', best: 'ベスト', wave: '第 {value} 波', lives: '残り {value} ライフ', pause: '一時停止 (P / Esc)', resume: '飛行を続ける', soundOn: '効果音をオン', soundOff: '効果音をオフ', canvas: '紙飛行機シューティング。マウス、ドラッグ、矢印キーか WASD で移動。自動射撃。スペースで消しゴム、P で一時停止。',
    kicker: 'ノートの余白で、小さな冒険', intro: '紙飛行機を折って、鉛筆の空を飛ぼう。', start: '飛び立とう ↗', restart: 'もう一度飛ぶ', move: 'マウス / ドラッグ / 矢印キー・WASD', fire: '自動射撃 · 敵機と弾をよけよう', eraseHelp: '消しゴムで一掃 · スペースかボタン · 2 回', pickups: '↑ 火力、◇ シールド、＋ 修理を集めよう', tip: '自由飛行 · 自動射撃', eraser: '消しゴム', eraseLabel: '消しゴムで一掃、残り {value} 回 (スペース)',
    paused: 'ちょっとひとやすみ', pausedDesc: '空は待っています。準備ができたら、また。', over: 'すてきな空の旅', overDesc: 'もう一機折って、もっと遠くまで。', result: '{score} 点 · {kills} 機撃墜\n{seconds} 秒 · 第 {wave} 波', newBest: '新しい飛行記録！', power: '3 方向ショット · {value} 秒', shield: 'シールド · {value} 秒', gotPower: '3 方向ショット！', gotShield: 'シールド装備', gotHeart: '翼を修理 · ライフ満タンなら +30 点', erased: '空をきれいに、飛び続けよう！', unavailable: 'Canvas が使えません。新しいブラウザーでお試しください。'
  },
  ko: {
    pageTitle: '종이비행기 · Boopland', name: '종이비행기', margin: '작은 꿈을 접어\n종이비행기로.', sideNote: '조금 더 멀리,\n조금 더 높이.', footnote: '작은 비행기와 커다란 하늘.',
    score: '점수', best: '최고', wave: '{value} 웨이브', lives: '남은 기회 {value}회', pause: '일시정지 (P / Esc)', resume: '계속 날기', soundOn: '소리 켜기', soundOff: '소리 끄기', canvas: '종이비행기 슈팅 게임. 마우스, 터치, 방향키 또는 WASD로 이동. 자동 발사. 스페이스로 지우개, P로 일시정지.',
    kicker: '노트 여백에 그리는 작은 모험', intro: '종이비행기를 접어 연필로 그린 하늘을 날아요.', start: '날아보자 ↗', restart: '다시 날기', move: '마우스 / 드래그 / 방향키 또는 WASD', fire: '자동 발사 · 적기와 탄환 피하기', eraseHelp: '지우개로 하늘 청소 · 스페이스 또는 버튼 · 2회', pickups: '↑ 화력, ◇ 보호막, ＋ 수리 획득', tip: '자유 비행 · 자동 발사', eraser: '지우개', eraseLabel: '하늘 청소, 지우개 {value}개 남음 (스페이스)',
    paused: '잠깐 쉬어 가요', pausedDesc: '하늘은 기다려 줘요. 준비되면 다시 날아요.', over: '멋진 비행이었어요', overDesc: '한 대 더 접어서 꿈을 더 멀리 날려 봐요.', result: '{score}점 · {kills}대 격추\n{seconds}초 · {wave} 웨이브', newBest: '새로운 비행 기록!', power: '3방향 발사 · {value}초', shield: '보호막 · {value}초', gotPower: '3방향 발사 준비!', gotShield: '보호막 준비 완료', gotHeart: '날개 수리 · 생명이 가득하면 +30점', erased: '깨끗한 하늘로 계속 날아요!', unavailable: 'Canvas를 사용할 수 없어요. 최신 브라우저를 사용해 주세요.'
  },
  fr: {
    pageTitle: 'Vol de papier · Boopland', name: 'Vol de papier', margin: 'Pliez un rêve\nen avion de papier.', sideNote: 'Un peu plus loin.\nUn peu plus haut.', footnote: 'Un petit avion, tout un ciel à explorer.',
    score: 'Score', best: 'Record', wave: 'Vague {value}', lives: '{value} vies restantes', pause: 'Pause (P / Échap)', resume: 'Reprendre le vol', soundOn: 'Activer le son', soundOff: 'Couper le son', canvas: 'Jeu de tir en avion de papier. Souris, toucher, flèches ou WASD pour bouger. Tir automatique. Espace : gomme. P : pause.',
    kicker: 'UNE AVENTURE DANS LES MARGES', intro: 'Pliez un avion. Traversez un ciel dessiné au crayon.', start: 'Décoller ↗', restart: 'Recommencer', move: 'Souris / glisser / flèches ou WASD', fire: 'Tir automatique · évitez avions et projectiles', eraseHelp: 'Gomme : tout effacer · Espace ou bouton · 2 par vol', pickups: 'Attrapez ↑ tir, ◇ bouclier, ＋ réparation', tip: 'Vol libre · tir auto', eraser: 'Gomme', eraseLabel: 'Effacer le ciel, {value} gommes restantes (Espace)',
    paused: 'Une petite pause', pausedDesc: 'Le ciel vous attend. Repartez à votre rythme.', over: 'Un joli petit vol', overDesc: 'Pliez un autre avion. Rêvez un peu plus loin.', result: '{score} points · {kills} avions\n{seconds} secondes · Vague {wave}', newBest: 'Nouveau record de vol !', power: 'Tir triple · {value} s', shield: 'Bouclier · {value} s', gotPower: 'Tir triple, en route !', gotShield: 'Bouclier prêt', gotHeart: 'Ailes réparées · +30 points si vie pleine', erased: 'Le ciel est libre. Continuez !', unavailable: 'Canvas indisponible. Essayez un navigateur récent.'
  },
  de: {
    pageTitle: 'Papierflug · Boopland', name: 'Papierflug', margin: 'Falte einen Traum\nzu einem Flieger.', sideNote: 'Ein Stück weiter.\nEin Stück höher.', footnote: 'Ein kleiner Flieger. Ein Himmel voller Möglichkeiten.',
    score: 'Punkte', best: 'Rekord', wave: 'Welle {value}', lives: '{value} Leben übrig', pause: 'Pause (P / Esc)', resume: 'Weiterfliegen', soundOn: 'Ton einschalten', soundOff: 'Ton ausschalten', canvas: 'Papierflieger-Spiel. Mit Maus, Touch, Pfeiltasten oder WASD bewegen. Automatisches Feuer. Leertaste: Radierer. P: Pause.',
    kicker: 'EIN ABENTEUER AM SEITENRAND', intro: 'Falte einen Flieger. Entdecke den Bleistifthimmel.', start: 'Abheben ↗', restart: 'Neu starten', move: 'Maus / ziehen / Pfeiltasten oder WASD', fire: 'Automatisches Feuer · Fliegern und Schüssen ausweichen', eraseHelp: 'Radierer räumt auf · Leertaste oder Taste · 2 pro Flug', pickups: 'Sammle ↑ Feuerkraft, ◇ Schild, ＋ Reparatur', tip: 'Freier Flug · Autofeuer', eraser: 'Radierer', eraseLabel: 'Himmel leeren, {value} Radierer übrig (Leertaste)',
    paused: 'Eine kleine Pause', pausedDesc: 'Der Himmel wartet. Flieg weiter, wenn du bereit bist.', over: 'Ein schöner kleiner Flug', overDesc: 'Falte noch einen Flieger. Träume ein Stück weiter.', result: '{score} Punkte · {kills} Flieger\n{seconds} Sekunden · Welle {wave}', newBest: 'Ein neuer Flugrekord!', power: 'Dreifachschuss · {value} s', shield: 'Schild · {value} s', gotPower: 'Dreifachschuss, los geht’s!', gotShield: 'Schild bereit', gotHeart: 'Flügel repariert · +30 Punkte bei voller Gesundheit', erased: 'Freie Bahn. Flieg weiter!', unavailable: 'Canvas ist nicht verfügbar. Bitte nutze einen aktuellen Browser.'
  },
  es: {
    pageTitle: 'Vuelo de papel · Boopland', name: 'Vuelo de papel', margin: 'Dobla un sueño\ny hazlo volar.', sideNote: 'Un poco más lejos.\nUn poco más alto.', footnote: 'Un pequeño avión. Todo un cielo por explorar.',
    score: 'Puntos', best: 'Récord', wave: 'Oleada {value}', lives: '{value} vidas restantes', pause: 'Pausa (P / Esc)', resume: 'Seguir volando', soundOn: 'Activar sonido', soundOff: 'Silenciar', canvas: 'Juego de aviones de papel. Muévete con ratón, toque, flechas o WASD. Disparo automático. Espacio: goma. P: pausa.',
    kicker: 'UNA AVENTURA EN LOS MÁRGENES', intro: 'Dobla un avión. Vuela por un cielo dibujado a lápiz.', start: 'Despegar ↗', restart: 'Volver a empezar', move: 'Ratón / arrastrar / flechas o WASD', fire: 'Disparo automático · esquiva aviones y proyectiles', eraseHelp: 'Goma para despejar · Espacio o botón · 2 por vuelo', pickups: 'Recoge ↑ potencia, ◇ escudo, ＋ reparación', tip: 'Vuelo libre · disparo auto', eraser: 'Goma', eraseLabel: 'Despejar el cielo, quedan {value} gomas (Espacio)',
    paused: 'Un pequeño respiro', pausedDesc: 'El cielo te espera. Vuelve cuando quieras.', over: 'Un bonito vuelo', overDesc: 'Dobla otro avión. Lleva tus sueños más lejos.', result: '{score} puntos · {kills} aviones\n{seconds} segundos · Oleada {wave}', newBest: '¡Nuevo récord de vuelo!', power: 'Disparo triple · {value} s', shield: 'Escudo · {value} s', gotPower: '¡Disparo triple, vamos!', gotShield: 'Escudo listo', gotHeart: 'Alas reparadas · +30 puntos con vida completa', erased: 'Cielo despejado. ¡Sigue volando!', unavailable: 'Canvas no está disponible. Prueba un navegador moderno.'
  },
  'pt-BR': {
    pageTitle: 'Voo de papel · Boopland', name: 'Voo de papel', margin: 'Dobre um sonho\nem avião de papel.', sideNote: 'Um pouco mais longe.\nUm pouco mais alto.', footnote: 'Um pequeno avião. Um céu inteiro para explorar.',
    score: 'Pontos', best: 'Recorde', wave: 'Onda {value}', lives: '{value} vidas restantes', pause: 'Pausar (P / Esc)', resume: 'Continuar voando', soundOn: 'Ativar som', soundOff: 'Desativar som', canvas: 'Jogo de aviões de papel. Mova com mouse, toque, setas ou WASD. Tiro automático. Espaço: borracha. P: pausa.',
    kicker: 'UMA AVENTURA NAS MARGENS', intro: 'Dobre um avião. Voe por um céu desenhado a lápis.', start: 'Decolar ↗', restart: 'Voar de novo', move: 'Mouse / arrastar / setas ou WASD', fire: 'Tiro automático · desvie de aviões e projéteis', eraseHelp: 'Borracha limpa o céu · Espaço ou botão · 2 por voo', pickups: 'Pegue ↑ poder, ◇ escudo, ＋ reparo', tip: 'Voo livre · tiro auto', eraser: 'Borracha', eraseLabel: 'Limpar o céu, {value} borrachas restantes (Espaço)',
    paused: 'Uma pequena pausa', pausedDesc: 'O céu espera. Volte quando estiver pronto.', over: 'Um belo pequeno voo', overDesc: 'Dobre outro avião. Leve seus sonhos mais longe.', result: '{score} pontos · {kills} aviões\n{seconds} segundos · Onda {wave}', newBest: 'Novo recorde de voo!', power: 'Tiro triplo · {value} s', shield: 'Escudo · {value} s', gotPower: 'Tiro triplo, vamos lá!', gotShield: 'Escudo pronto', gotHeart: 'Asas reparadas · +30 pontos com vida cheia', erased: 'Céu limpo. Continue voando!', unavailable: 'Canvas indisponível. Tente um navegador moderno.'
  },
  "vi": {
    "pageTitle": "Máy bay giấy · Boopland",
    "name": "Máy bay giấy",
    "margin": "Gấp lại một giấc mơ\nvào một chiếc máy bay giấy.",
    "sideNote": "Xa hơn một chút.\nCao hơn một chút.",
    "footnote": "Một chiếc máy bay nhỏ, một bầu trời để khám phá.",
    "score": "Điểm",
    "best": "Kỷ lục",
    "wave": "Lần thứ {value}",
    "lives": "Còn {value} mạng sống",
    "pause": "Dừng lại (P / Esc)",
    "resume": "Tiếp tục bay đi",
    "soundOn": "Bật âm",
    "soundOff": "Tắt âm",
    "canvas": "Bắn máy bay giấy. Di chuyển bằng chuột, chạm, phím mũi tên hoặc WASD. Bắn tự động. Space dùng bút xóa. P dừng lại.",
    "kicker": "Một cuộc phiêu lưu ở rìa",
    "intro": "Gấp cái máy bay nhỏ. Bay qua bầu trời vẽ bằng bút chì.",
    "start": "Đi bay đi",
    "restart": "Bắt đầu lại",
    "move": "Di chuyển chuột / kéo / phím mũi tên hoặc WASD",
    "fire": "Tự động bắn · tránh máy bay và bắn bút chì",
    "eraseHelp": "Đáy mắt của tôi · Khoảng trống hoặc nút · 2 chuyến/ ngày",
    "pickups": "Thu thập hỏa lực, khiên, sửa chữa",
    "tip": "Chuyến bay tự do · tự động bắn",
    "eraser": "Đổi tên",
    "eraseLabel": "Rửa sạch bầu trời, {value} viên gạch còn lại (Vũ trụ)",
    "paused": "Thư giãn một chút",
    "pausedDesc": "Bầu trời có thể chờ đợi. Khi nào sẵn sàng thì bay lại.",
    "over": "Chuyến bay nhỏ xinh",
    "overDesc": "Gấp một chiếc máy bay khác. Để mơ ước của anh bay xa hơn.",
    "result": "{score} điểm · {kills} máy bay\n{seconds} giây · Lần thứ {wave}",
    "newBest": "Kỷ lục mới!",
    "power": "Ba viên đạn · {value}s",
    "shield": "Khiên · {value}s",
    "gotPower": "Ba phát, đi thôi!",
    "gotShield": "Khiên sẵn sàng",
    "gotHeart": "Cánh được sửa chữa · +30 điểm khi sức khỏe đầy đủ",
    "erased": "Một bảng trắng. Tiếp tục bay!",
    "unavailable": "Canvas không có sẵn. Xin hãy thử một trình duyệt hiện đại."
  },
  "tr": {
    "pageTitle": "Kâğıt uçak · Boopland",
    "name": "Kâğıt uçak",
    "margin": "Bir rüyayı katla\nKağıt uçağa dönüştü.",
    "sideNote": "Biraz daha uzak.\nBiraz daha yukarı.",
    "footnote": "Küçük bir uçak, keşfedilecek bir gökyüzü.",
    "score": "Puan",
    "best": "Rekor",
    "wave": "{value}. dalga",
    "lives": "Geride {value} hayat kaldı",
    "pause": "Durdur (P / Esc)",
    "resume": "Uçmaya devam et",
    "soundOn": "Sesi aç",
    "soundOff": "Sesi kapat",
    "canvas": "Kâğıt uçak oyunu. Fare, dokunma veya oklarla hareket et. Otomatik ateş edersin. Boşluk silgiyi kullanır, P duraklatır.",
    "kicker": "Çok maceracı",
    "intro": "Küçük bir uçak yap. Kalemin çizdiği gökyüzünde uçuyorsun.",
    "start": "Uçuş yap",
    "restart": "Baştan başla",
    "move": "Fareyi hareket ettirin / çekin / ok tuşları veya WASD",
    "fire": "Otomatik ateşleme · Uçaklardan kaç ve kalem atışları yap",
    "eraseHelp": "Gökyüzünü temizleyen silici · Boşluk veya düğme · Uçuş başına 2",
    "pickups": "Topla ↑ ateş gücü, ◇ kalkan, ＋ tamir",
    "tip": "Özgür uçuşu · otomatik ateşleme",
    "eraser": "Silme",
    "eraseLabel": "Silgiyle temizle · Kalan: {value} (Boşluk)",
    "paused": "Biraz nefes alalım",
    "pausedDesc": "Gökyüzü bekleyebilir. Hazır olduğunda tekrar uç.",
    "over": "Harika bir uçuş",
    "overDesc": "Bir uçak daha katla. Bırak rüyalarını daha da uzağa götürsün.",
    "result": "{score} puan · {kills} sayfa\n{seconds} saniye · {wave}. dalga",
    "newBest": "Yeni bir uçuş rekoru!",
    "power": "Üçlü atış · {value}s",
    "shield": "Kalkan · {value}s",
    "gotPower": "Üçlü atış, gidiyoruz!",
    "gotShield": "Kalkan hazır",
    "gotHeart": "Kanat tamir edildi · Tam sağlıkta +30 puan",
    "erased": "Taze bir sayfa. Uçmaya devam et!",
    "unavailable": "Canvas kullanılamaz. Lütfen modern bir tarayıcıyı deneyin."
  },
  "id": {
    "pageTitle": "Pesawat Kertas · Boopland",
    "name": "Pesawat Kertas",
    "margin": "Lipat mimpi\nmenjadi pesawat kertas.",
    "sideNote": "Sedikit lebih jauh.\nSedikit lebih tinggi.",
    "footnote": "Pesawat kecil, langit yang luas untuk dieksplorasi.",
    "score": "Skor",
    "best": "Terbaik",
    "wave": "Wave {value}",
    "lives": "{value} nyawa tersisa",
    "pause": "Jeda (P / Esc)",
    "resume": "Terus terbang",
    "soundOn": "Aktifkan suara",
    "soundOff": "Matikan suara",
    "canvas": "Penembak pesawat kertas. Pergi dengan tetikus, sentuh, panah atau WASD. Tembak otomatis. Space menggunakan penghapus.",
    "kicker": "Sebuah petualangan di margin",
    "intro": "Lipat pesawat kecil. Terbang melalui langit yang digambar dengan pensil.",
    "start": "Ambil penerbangan ↗",
    "restart": "Mulai lagi",
    "move": "Pindahkan tetikus / seret / tombol panah atau WASD",
    "fire": "Tembak otomatis · menghindari pesawat dan tembakan pensil",
    "eraseHelp": "Eraser membersihkan langit · Ruang atau tombol · 2 per penerbangan",
    "pickups": "Mengumpulkan ↑ kekuatan api, ◇ perisai, ＋ perbaikan",
    "tip": "Penerbangan bebas · auto-fire",
    "eraser": "Penghapus",
    "eraseLabel": "Kosongkan langit, {value} penghapus tersisa (Space)",
    "paused": "Sedikit istirahat",
    "pausedDesc": "Langit bisa menunggu. Terbang lagi ketika kau siap.",
    "over": "Sebuah penerbangan kecil yang indah",
    "overDesc": "Lipat pesawat lain. Biarkan mimpimu terbang lebih jauh.",
    "result": "{score} poin · {kills} pesawat\n{seconds} detik · Wave {wave}",
    "newBest": "Rekor penerbangan baru!",
    "power": "Triple shot · {value}s",
    "shield": "Perisai · {value}s",
    "gotPower": "Triple shot, pergilah!",
    "gotShield": "Perisai siap",
    "gotHeart": "Sayap diperbaiki · +30 poin pada kesehatan penuh",
    "erased": "Sebuah papan yang bersih. Terus terbang!",
    "unavailable": "Kanvas tidak tersedia. Silakan coba browser modern."
  },
  "zh-TW": {
    "pageTitle": "紙飛機 · Boopland",
    "name": "紙飛機",
    "margin": "把白日夢，\n折成飛機。",
    "sideNote": "飛遠一點，\n再遠一點。",
    "footnote": "小小的飛機，也有大大的天空。",
    "score": "得分",
    "best": "最佳",
    "wave": "第 {value} 波",
    "lives": "剩餘 {value} 次機會",
    "pause": "暫停 (P / Esc)",
    "resume": "繼續飛行",
    "soundOn": "開啟音效",
    "soundOff": "關閉音效",
    "canvas": "紙飛機射擊遊戲。使用滑鼠、觸控拖曳或方向鍵移動，自動射擊，空格使用橡皮擦，P 暫停。",
    "kicker": "一場寫在草稿紙上的冒險",
    "intro": "折一架紙飛機，飛過鉛筆畫的天空。",
    "start": "起飛吧 ↗",
    "restart": "重新起飛",
    "move": "滑鼠移動 / 手指拖曳 / 方向鍵或 WASD",
    "fire": "自動射擊 · 躲開敵機與彈幕",
    "eraseHelp": "橡皮擦清屏 · 空格或按鈕 · 每局 2 次",
    "pickups": "拾取 ↑ 火力、◇ 護盾、＋ 修復",
    "tip": "自由飛行 · 自動射擊",
    "eraser": "橡皮擦",
    "eraseLabel": "橡皮擦清屏，剩餘 {value} 次 (空格)",
    "paused": "歇一小會兒",
    "pausedDesc": "天空會等你，準備好再出發。",
    "over": "這一頁，飛得不錯",
    "overDesc": "再折一架，讓白日夢飛得更遠。",
    "result": "{score} 分 · 擊落 {kills} 架\n飛行 {seconds} 秒 · 第 {wave} 波",
    "newBest": "新的飛行紀錄！",
    "power": "三向火力 · {value} 秒",
    "shield": "護盾 · {value} 秒",
    "gotPower": "三向火力，出發！",
    "gotShield": "護盾就位",
    "gotHeart": "修復紙翼 · 滿血時 +30 分",
    "erased": "擦掉煩惱，繼續飛！",
    "unavailable": "瀏覽器暫不支援畫布，請換一個現代瀏覽器再試。"
  },
  "ru": {
    "pageTitle": "Бумажный самолёт · Boopland",
    "name": "Бумажный самолёт",
    "margin": "Сложите мечту\nв бумажный самолет.",
    "sideNote": "Немного дальше.\nНемного выше.",
    "footnote": "Маленький самолет, целый небесный мир для исследования.",
    "score": "Счёт",
    "best": "Рекорд",
    "wave": "Волна {value}",
    "lives": "Осталось {value} жизни",
    "pause": "Пауза (P / Esc)",
    "resume": "Продолжайте летать",
    "soundOn": "Включить звук",
    "soundOff": "Выключить звук",
    "canvas": "Управляй бумажным самолётом мышью, пальцем или стрелками. Стрельба автоматическая. Пробел — ластик, P — пауза.",
    "kicker": "Приключение на обочине",
    "intro": "Сложите маленький самолет. Летаете по небу, нарисованному карандашом.",
    "start": "Полететь ↗",
    "restart": "Начать заново",
    "move": "Перемещение мыши / перетаскивания / стрелки или WASD",
    "fire": "Автоматический огонь · Dodge самолеты и карандашные снимки",
    "eraseHelp": "Гума очищает небо · Пространство или кнопка · 2 на рейс",
    "pickups": "Собирать ↑ огневую мощь, ◇ щит, ＋ ремонт",
    "tip": "Свободный полёт · автоматический огонь",
    "eraser": "Гумка",
    "eraseLabel": "Очистить ластиком · Осталось: {value} (пробел)",
    "paused": "Небольшая передышка",
    "pausedDesc": "Небо может подождать. Лети снова, когда будешь готов.",
    "over": "Прекрасный небольшой полет",
    "overDesc": "Сложить еще один самолет. Пусть твоя мечта летит дальше.",
    "result": "{score} пункта · {kills} самолета\n{seconds} секунды · Волна {wave}",
    "newBest": "Новый рекорд полёта!",
    "power": "Тройной выстрел · {value}s",
    "shield": "Щит · {value}s",
    "gotPower": "Тройной выстрел, уходим!",
    "gotShield": "Щит готов",
    "gotHeart": "Ремонт крыла · +30 очков при полном здоровье",
    "erased": "Чистый лист. Продолжайте летать!",
    "unavailable": "Canvas недоступен. Пожалуйста, попробуйте современный браузер."
  },
  "it": {
    "pageTitle": "Aeroplano di carta · Boopland",
    "name": "Aeroplano di carta",
    "margin": "Piegare un sogno ad occhi aperti\nIn un aereo di carta.",
    "sideNote": "Un po' più lontano.\nUn po' più in alto.",
    "footnote": "Un piccolo aereo. Un cielo intero da esplorare.",
    "score": "Punti",
    "best": "Record",
    "wave": "Onda {value}",
    "lives": "{value} vite rimaste",
    "pause": "Pausa (P / Esc)",
    "resume": "Continua a volare",
    "soundOn": "Attiva audio",
    "soundOff": "Disattiva audio",
    "canvas": "Sparatutto aereo di carta. Spostare con il mouse, tocco, tasti freccia o WASD. Fuoco automatico. Spazio usa una gomma. P si ferma.",
    "kicker": "UN’AVVENTURA AI MARGINI",
    "intro": "Piegare un piccolo aereo. Vola attraverso un cielo disegnato a matita.",
    "start": "Prendere il volo ↗",
    "restart": "Inizia di nuovo",
    "move": "Spostare il mouse / trascinare / tasti freccia o WASD",
    "fire": "Fuoco automatico · Schivare aerei e colpi di matita",
    "eraseHelp": "La gomma cancella il cielo · Spazio o pulsante · 2 per volo",
    "pickups": "Raccogliere ↑ potenza di fuoco, ◇ scudo, + riparazione",
    "tip": "Volo libero · Fuoco automatico",
    "eraser": "Gomma",
    "eraseLabel": "Libera il cielo, {value} gomme lasciate (Spazio)",
    "paused": "Un po' di respiro",
    "pausedDesc": "Il cielo può aspettare. Vola di nuovo quando sei pronto.",
    "over": "Un bel po' di volo",
    "overDesc": "Piegare un altro piano. Lascia che il tuo sogno a occhi aperti voli più lontano.",
    "result": "{score} punti · {kills} aerei\n{seconds} secondi · Onda {wave}",
    "newBest": "Un nuovo record di volo!",
    "power": "Triplo colpo · {value}s",
    "shield": "Scudo · {value}s",
    "gotPower": "Triplo colpo, via andiamo!",
    "gotShield": "Scudo pronto",
    "gotHeart": "Ali riparate · +30 punti a piena salute",
    "erased": "Una lavagna pulita. Continua a volare!",
    "unavailable": "Canvas non è disponibile. Si prega di provare un browser moderno."
  }
};
const extra = `help|飞行手册|Flight guide|飛び方|비행 안내|Guide de vol|Flughandbuch|Guía de vuelo|Guia de voo|Hướng dẫn bay|Uçuş rehberi|Panduan penerbangan|飛行手冊|Полетный справочник|Guida di volo
close|关闭|Close|閉じる|닫기|Fermer|Schließen|Cerrar|Fechar|Đóng|Kapat|Tutup|關閉|Закрыть|Chiudi
routes|航线图|Routes|航路図|항로|Parcours|Routen|Rutas|Rotas|Đường|Rotalar|Rute|航線圖|Маршруты|Rotte
endless|无尽飞行|Endless|エンドレス|무한 비행|Vol infini|Endlosflug|Vuelo sin fin|Voo infinito|Vô tận|Sonsuz|Tanpa batas|無盡飛行|Без конца|Infinito
hangar|折纸机库|Hangar|格納庫|격납고|Hangar|Hangar|Hangar|Hangar|Hàng không|Garaj|Garasi|摺紙機庫|Ангар|Garage
next|下一站 ↗|Next flight ↗|次の空へ ↗|다음 비행 ↗|Vol suivant ↗|Weiter ↗|Siguiente ↗|Próximo voo ↗|Chuyến bay tiếp theo ↗|Bir sonraki uçuş ↗|Penerbangan berikutnya ↗|下一站 ↗|Следующий рейс ↗|Prossimo volo ↗
won|顺利抵达|Touchdown!|到着！|도착 성공|Bien arrivé !|Gelandet!|¡Aterrizaje!|Pouso perfeito!|Đánh trúng!|Güzel geldin.|Selamat datang.|順利抵達|Тачдаун!|Buon arrivo.
finish|飞完一整本！|Notebook complete!|全航路クリア！|모든 항로 완주！|Carnet terminé !|Heft geschafft!|¡Cuaderno completo!|Caderno completo!|Sổ ghi chép hoàn tất!|Not defteri tamamlandı!|Notebook lengkap!|飛完一整本！|Ноутбук готов!|Notebook completo!
miss|任务未完成|Goal missed|目標未達|목표 미달|Objectif manqué|Ziel verfehlt|Faltó el objetivo|Meta não atingida|Đánh trượt|Gol kaçırdık|Gol terlewatkan|任務未完成|Неудача|Goal mancato
ribbon|撞到纸带了，瞄准缺口中央。|Hit a strip. Aim for the gap.|紙帯に衝突。すき間の中央を狙おう。|종이띠에 부딪혔어요. 틈 중앙을 노리세요.|Bande heurtée. Visez le milieu du passage.|Papierstreifen getroffen. Ziele in die Lücke.|Chocaste con la tira. Busca el hueco.|Bateu na faixa. Mire no meio da abertura.|Đi chơi đi. Đánh vào khoảng trống.|Striptiz yap. Boşluk için hedef alın.|Berhenti. Arahkan ke celah.|撞到紙帶了，瞄準缺口中央。|Попробуй. Цель для разрыва.|Prendi una striscia. Mirare per il divario.
ink|碰到了墨点，留意闪光。|Hit by ink. Watch for a flash.|インクに命中。光に注意。|잉크에 맞았어요. 섬광을 살피세요.|Touché par l’encre. Guettez les éclats.|Tintentreffer. Achte aufs Aufblitzen.|Te dio la tinta. Vigila los destellos.|A tinta acertou você. Observe os brilhos.|Đánh vào mực. Cẩn thận với chớp sáng.|Mürekkep vuruyor. Bir ışık ışığına dikkat et.|Tertembak tinta. Perhatikan flash.|碰到了墨點，留意閃光。|Пораженный чернилами. Смотри за вспышкой.|Colpito dall'inchiostro. Guarda per un flash.
crash|撞机了，留意交叉飞行。|Collision. Watch crossing paths.|接触！交差する機体に注意。|충돌했어요. 교차 비행에 주의하세요.|Collision. Attention aux croisements.|Kollision. Achte auf Kreuzungen.|Choque. Cuidado con los cruces.|Colisão. Cuidado com os cruzamentos.|Vụ va chạm. Cẩn thận khi đi qua đường.|Çarpışma. Yolları kesin.|Tabrak. Perhatikan jalan yang melintasi.|撞機了，留意交叉飛行。|Столкновение. Смотрите, как пересекаются пути.|Collisione. Guarda i percorsi incrociati.
gates|穿门|Gates|ゲート|통과|Portes|Tore|Puertas|Portais|Cổng|Kapılar|Gerbang|穿門|Входы|Porte
kills|击落|Planes|撃墜|격추|Avions|Flieger|Aviones|Aviões|Phân cấp|Uçaklar|Pesawat|擊落|Самолеты|Aerei
chain|连击|Chain|連続|연속|Série|Serie|Racha|Série|Chuỗi|Zincir|Rantai|連擊|Цепочка|Catena
drafts|借风|Boosts|風力|바람|Élans|Schübe|Impulsos|Impulsos|Tăng tốc|İleri|Boost|借風|Стимулы|Boost
clean|无伤|No hits|無傷|무피해|Intact|Schadlos|Sin daño|Sem dano|Không có kết quả|Hit yok|Tidak ada hits|無傷|Нет результатов|Nessun risultato
spare|不用橡皮|No eraser|消しゴムなし|지우개 없이|Sans gomme|Ohne Radierer|Sin goma|Sem borracha|Không có máy xóa|Silme|Tidak ada penghapus|不用橡皮|Без стержня|Nessuna gomma
ch0|初航|First folds|初飛行|첫 비행|Premier pli|Erster Flug|Primer vuelo|Primeiro voo|Gấp đầu tiên|İlk katlamalar|Lipatan pertama|初航|Первые складки|Le prime pieghe
ch1|逆风|Headwind|向かい風|맞바람|Vent debout|Gegenwind|Contraviento|Contra o vento|Gió đối diện|Karşı rüzgar|Angin kencang|逆風|Встречный ветер|Vento contrario
ch2|岔路|Two paths|分かれ道|갈림길|Bifurcation|Weggabelung|Dos caminos|Dois caminhos|Hai đường|İki yol|Dua jalur|岔路|Два пути|Due percorsi diversi
ch3|回旋|Whirlwind|つむじ風|회오리|Tourbillon|Wirbelwind|Remolino|Redemoinho|Gió xoáy|Çevir|Putar|迴旋|Вихревидение|Rotazione
model0|青芽|Sprout|若葉|새싹|Pousse|Keimling|Brote|Broto|Hokusai|Çiçek|Awalnya|青芽|Побег|Germogli
model1|雨燕|Swift|アマツバメ|칼새|Martinet|Segler|Vencejo|Andorinha|Kỳ Phong|Küçük kız|Kyouba|雨燕|Свифт|No, no
model2|丹顶|Crane|タンチョウ|두루미|Grue|Kranich|Grulla|Grou|White Crow|Dandongchina. kgm|Dandong|丹頂|Крэйн|Gru
spec0|均衡灵巧，连发快|Balanced · rapid fire|標準・速射|균형과 빠른 발사|Équilibré · tir rapide|Ausgewogen · Schnellfeuer|Ágil · tiro rápido|Equilíbrio e tiro rápido|Cân bằng · bắn nhanh|Dengeli · hızlı ateş|Seimbangan · tembakan cepat|均衡靈巧，連發快|Сбалансированная · быстрый огонь|Bilanciato · Fuoco rapido
spec1|小巧高速，能穿透，易偏航|Fast and small · pierces · drifts|小型高速・貫通・風に弱い|작고 빠름 · 관통 · 바람에 약함|Vif et petit · traverse · dérive|Klein, schnell · Durchschuss · driftet|Veloz y pequeño · perfora · deriva|Pequeno e rápido · perfura · deriva|Nhanh và nhỏ · Đáy · Đường cong|Hızlı ve küçük · Delik · sürüklenme|Cepat dan kecil · pierces · drifts|小巧高速，能穿透，易偏航|Быстрый и компактный · пирсинг · дрейф|Veloce e piccolo · Pierces · deriva
spec2|抗风慢行，散射，吸附远|Slow · steady · spread · magnet|低速・耐風・拡散・広域吸引|느림 · 내풍 · 확산 · 먼 거리 흡수|Lent · stable · tir large · aimant|Langsam · stabil · Fächer · Magnet|Lenta · estable · abanico · imán|Lento · estável · leque · ímã|Chậm · ổn định · mở rộng · nam châm|Yavaş · sabit · yay · mıknatıs|Lambat · stabil · lebar · magnet|抗風慢行，散射，吸附遠|Медленно · стабильные · Спред · магнит|Lento · stabile · Spargetevi · Magnete
unlock|通过第 {n} 关解锁|Clear {n} to unlock|{n} 面クリアで解放|{n}단계 완료 시 해제|Terminez le niveau {n}|Ab Level {n} geschafft|Supera el nivel {n}|Conclua a fase {n}|Điền {n} để mở khóa|Kilidi açmak için {n}'yi temizle|Hapus {n} untuk membuka kunci|透過第 {n} 關解鎖|Очистить {n}, чтобы разблокировать|Cancellare {n} per sbloccare
fly|拖动穿过星门，避开纸带|Drag through the star. Dodge strips.|ドラッグで星を通り、帯をよけよう|드래그로 별을 통과하고 띠를 피하세요|Glissez vers l’étoile entre les bandes|Flieg durch die Lücke mit Stern|Arrastra hacia la estrella entre tiras|Arraste até a estrela entre as faixas|Kéo qua ngôi sao. Điên cuồng.|Yıldızın içine çek. Kaçış şeridi.|Tarik melalui bintang. Dodge strip.|拖曳穿過星門，避開紙帶|Перетащите через звезду. Додж-полосок.|Trascinare attraverso la stella. Schiva le strisce.
ride|在风带里飞满 3 秒，激活三向火力|Fly in wind for 3s for triple fire|風の中を計3秒飛んで3方向発射|바람 속 3초마다 3방향 발사|3 s dans le vent pour le tir triple|3 s im Wind für Dreifachschuss|3 s de viento dan tiro triple|3 s no vento para tiro triplo|Đi theo gió trong 3 giây, bắn ba lần|Rüzgarda 3 saniye uç, üçlü ateş için|Terbang di angin untuk 3s untuk tembakan triple|在風帶裡飛滿 3 秒，啟用三向火力|Летает на ветру в течение 3с для тройного огня|Vola nel vento per 3s per triplo fuoco
fork|金门攒橡皮，蓝门换护盾|Gold charges erasers. Blue shields.|金で消しゴム補充、青で防御|금색은 지우개 충전, 파랑은 보호막|Or pour la gomme, bleu pour le bouclier|Gold lädt Radierer, Blau schützt|Oro carga la goma, azul protege|Ouro carrega a borracha, azul protege|Vàng đạn dập. Khiên xanh.|Altın yüklü silici. Mavi kalkanlar.|Emas membayar penghapus. Perisai biru.|金門攢橡皮，藍門換護盾|Золотой заряд стиральных машин. Голубые щиты.|Le gomme d'oro sono cariche. Scudi blu.
comboTip|2.6 秒内接力击落，受伤中断|Chain within 2.6s. Damage resets it.|2.6秒以内に連続撃墜。被弾で解除|2.6초 내 연속 격추, 피해 시 중단|Enchaînez en 2,6 s sans dégâts|Serie in 2,6 s ohne Schaden|Encadena en 2,6 s sin daño|Emende em 2,6 s sem dano|Chuỗi trong 2.6 giây. Tấn công sẽ khôi phục nó.|Zincir 2.6 saniye içinde. Hasar onu yeniden başlatır.|Rantai dalam 2.6s. Kerusakan akan meresetnya.|2.6 秒內接力擊落，受傷中斷|Цепь в течение 2.6с. Урон сбросил его.|Catena entro 2.6s. Il danno lo resetta.
refill|橡皮擦 +1|Eraser +1|消しゴム +1|지우개 +1|Gomme +1|Radierer +1|Goma +1|Borracha +1|Bộ xóa +1|Silgi +1|Penghapus +1|橡皮擦 +1|Гума +1|Gomma da masticare +1
temporary|仅本次有效|Session only|今回のみ|이번만 저장|Session seule|Nur diese Sitzung|Solo esta sesión|Só nesta sessão|Chỉ phiên này|Bu oturumda|Hanya sesi ini|僅本次有效|Только сейчас|Solo per ora
eraseHelp|空格或橡皮擦清屏，初始两次。纸带和门也会消失。|Space or eraser clears the screen, including the gate. Start with two.|スペースか消しゴムでゲートごと一掃。初期2回。|스페이스나 지우개로 문까지 지워요. 처음 2회.|Espace ou gomme efface tout, porte comprise. Deux au départ.|Leertaste oder Radierer löscht auch das Tor. Anfangs zwei.|Espacio o goma borra todo, hasta la puerta. Empiezas con dos.|Espaço ou borracha apaga até o portal. Comece com duas.|Space hoặc Eraser xóa màn hình, bao gồm cả cổng. Bắt đầu với hai.|Boşluk tuşu veya silgi düğmesiyle ekranı temizle. Başlangıçta iki hakkın var. Şeritler ve kapılar da silinir.|Space atau eraser membersihkan layar, termasuk gerbang. Mulai dengan dua.|空格或橡皮擦清屏，初始兩次。紙帶和門也會消失。|Нажми пробел или ластик, чтобы очистить экран. В начале есть два заряда. Ленты и ворота тоже исчезнут.|Spazio o gomma cancella lo schermo, compreso il cancello. Inizia con due.
gateGuide|机心穿过缺口。金门 +50，每过三道补一块橡皮，满时另加 100 分。蓝门给护盾。|Guide the center through gaps. Gold gives 50. Every third gold adds an eraser or 100 if full. Blue gives a shield.|機体の中心をすき間へ。金は50点、3回で消しゴム1個か満杯なら100点追加。青はシールド。|기체 중심을 틈으로. 금색은 50점, 세 번마다 지우개 하나 또는 가득 차면 100점 추가. 파랑은 보호막.|Centrez l’avion dans le passage. Or +50. Tous les trois, une gomme ou 100 si plein. Bleu pour le bouclier.|Mitte durch die Lücke führen. Gold gibt 50, jedes dritte einen Radierer oder 100 bei vollem Vorrat. Blau schützt.|Pasa el centro por el hueco. Oro +50. Cada tres, una goma o 100 si está lleno. Azul da escudo.|Passe o centro pela abertura. Ouro +50. A cada três, uma borracha ou 100 se já tiver duas. Azul dá escudo.|Đưa trung tâm qua các khoảng trống. Vàng cho 50. Every third gold adds an eraser or 100 nếu đầy. Màu xanh cho một tấm khiên.|Merkezi boşluklara yönlendir. Altına 50. Üç altının her biri bir silici ekler ya da doluysa 100. Mavi kalkan verir.|Panduan pusat melalui celah. Emas memberi 50. Setiap tiga emas menambahkan sebuah penghapus atau 100 jika penuh. Biru memberi perisai.|機心穿過缺口。金門 +50，每過三道補一塊橡皮，滿時另加 100 分。藍門給護盾。|Направляйте центр через пробелы. Золото дает 50. Каждое третье золото добавляет стержень или 100, если полный. Синий дает щит.|Guida il centro attraverso le lacune. Oro dà 50. Ogni terzo oro aggiunge una gomma o 100 se pieno. Blu dà uno scudo.
windGuide|青色风带吹偏飞机和笔迹。每累计飞满 3 秒借风一次，获得至少 3 秒三向火力。|Wind bends your path and shots. Every 3s in green currents earns a boost with at least 3s of triple fire.|緑の風で機体と弾が流れる。計3秒ごとに風力獲得、3方向発射が最低3秒続く。|초록 바람에 기체와 탄이 밀려요. 누적 3초마다 바람을 얻어 3방향으로 최소 3초 발사해요.|Le vent dévie avion et tirs. Toutes les 3 s dans le courant vert, un élan et au moins 3 s de tir triple.|Wind lenkt Flug und Schüsse ab. Je 3 s im grünen Wind gibt es einen Schub mit mindestens 3 s Dreifachschuss.|El viento desvía avión y tiros. Cada 3 s en la franja verde ganas un impulso con tiro triple de al menos 3 s.|O vento desvia o avião e os tiros. A cada 3 s na faixa verde, ganhe um impulso com pelo menos 3 s de tiro triplo.|Gió làm mòn đường đi của anh và bắn. Mỗi 3s trong dòng xanh sẽ tăng thêm ít nhất 3s bắn ba lần.|Rüzgar yolunu eğer ve ateş eder. Yeşil akımlardaki her 3s en az 3s üçlü ateş ile bir güçlendirme kazanır.|Angin membengkokkan jalanmu dan tembakan. Setiap 3s dalam arus hijau mendapatkan dorongan dengan setidaknya 3s dari api triple.|青色風帶吹偏飛機和筆跡。每累計飛滿 3 秒借風一次，獲得至少 3 秒三向火力。|Ветер изгибает твой путь и стреляет. Каждые 3с в зеленых течениях получает подъем с по крайней мере 3с тройного огня.|Il vento piega il tuo percorso e colpi. Ogni 3s nelle correnti verdi guadagna un boost con almeno 3s di triplo fuoco.
starsGuide|坚持到倒计时结束并完成目标得一星。无伤、不用橡皮各加一星。|Survive to the end and meet the goal for one star. One extra each for no damage and no eraser.|時間内に目標を達成して最後まで飛ぶと星1つ。無傷と消しゴム未使用で各1つ追加。|끝까지 살아남고 목표를 이루면 별 하나. 무피해와 지우개 미사용 시 각각 하나 더.|Tenez jusqu’au bout avec l’objectif atteint pour une étoile. Une de plus sans dégâts et une sans gomme.|Überlebe bis zum Ende und erreiche das Ziel für einen Stern. Je ein weiterer ohne Schaden und ohne Radierer.|Sobrevive y logra la meta para una estrella. Una más sin daño y otra sin goma.|Sobreviva e cumpra a meta para ganhar uma estrela. Mais uma sem dano e outra sem borracha.|Sống sót đến cuối và đạt được mục tiêu cho một ngôi sao. Một cái thêm cho mỗi người không bị hư hại và không có bút xóa.|Sonuna kadar hayatta kalın ve bir yıldız için hedefe ulaşın. Her biri zarar vermemek ve silinmek için birer tane daha.|Tetap hidup sampai akhir dan memenuhi tujuan untuk satu bintang. Satu ekstra setiap untuk tidak ada kerusakan dan tidak ada penghapus.|堅持到倒計時結束並完成目標得一星。無傷、不用橡皮各加一星。|Выжить до конца и встретить цель для одной звезды. По одному дополнительно для каждого без повреждений и без стержня.|Sopravvivere fino alla fine e raggiungere l'obiettivo per una stella. Uno in più ciascuno per nessun danno e nessuna gomma.`;
for (const row of extra.split('\n')) {
  const [key,...values] = row.split('|');
  Object.keys(messages).forEach((lang,index)=>{messages[lang][key]=values[index];});
}
window.BooplandI18n.register('paperFlight', messages);
})();
