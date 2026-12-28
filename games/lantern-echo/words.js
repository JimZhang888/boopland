(() => {
  const rows = {
    'zh-CN': [
      '萤火回声','玩法','音效','关闭','选关','慢速','重播','无尽','第 {n} 关','第 {n} 轮',
      '记住亮灯顺序','轮到你，按顺序点灯','再看看这盏灯','回声完美！','点亮啦！','三十曲，全部点亮！','下一关','再试一次','再玩一次','继续','跟着点',
      '先看萤火虫点灯，再按相同顺序轻点。不限时，同一盏灯也会连亮。','首次看完就答对，收集金花。慢速也能得花。','每轮多一盏，满 12 盏后换掉最早一盏。每局可重播一次，点错就结算。','知道了','已点亮 {n} / 30','金花 {n}','答对 {n} 轮','最佳 {n} 轮','新纪录 · {n} 轮','开始挑战','返回关卡','还差一点 · {n} 轮','花朵','月亮','树叶','星星','爱心','水滴','这一盏','第 {n} 步','先看看','首看答对','通关','使用示范手势'
    ],
    en: [
      'Firefly Echo','How to play','Sound','Close','Levels','Slow','Replay','Endless','Level {n}','Round {n}',
      'Watch the lanterns','Your turn! Tap in order','This one was next','Perfect echo!','All lit!','All 30 tunes complete!','Next','Retry','Again','Continue','Guide me',
      'Watch the firefly, then tap in the same order. Take your time. A lantern can flash twice in a row.','Earn a gold flower by getting it right in one viewing. Slow mode counts too.','One more light per round. After 12, the oldest drops off. One replay per run. A miss ends the run.','Got it','{n} / 30 lit','Gold flowers · {n}','Rounds cleared · {n}','Best · {n} rounds','New best · {n} rounds','Start run','Back to levels','So close · {n} cleared','Flower','Moon','Leaf','Star','Heart','Drop','This one','Step {n}','Watch first','First viewing','Cleared','Show tap hints'
    ],
    ja: [
      'ホタルのこだま','遊び方','音','閉じる','ステージ','ゆっくり','もう一度','エンドレス','ステージ {n}','ラウンド {n}',
      '光る順番を覚えよう','同じ順にタップ！','次はこの灯り','ぴったり！','全部ついた！','全30曲クリア！','次へ','再挑戦','もう一度','続ける','ヒント付き',
      'ホタルを見て、光った順にタップ。時間制限はありません。同じ灯りが続くことも。','お手本を一度見て正解すると金の花を獲得。ゆっくりでもOK。','毎回灯りが一つ増え、12個を超えると最初の一つが消えます。再生は1回だけ。間違えると終了です。','わかった','クリア {n} / 30','金の花 {n} 個','{n} 回クリア','最高 {n} 回','新記録 · {n} 回','挑戦する','ステージに戻る','惜しい！ {n} 回クリア','花','月','葉','星','ハート','しずく','ここ','{n} 番目','まず見てね','一度で正解','クリア','タップのヒントを表示'
    ],
    ko: [
      '반딧불 메아리','게임 방법','소리','닫기','단계 선택','천천히','다시 보기','무한','{n}단계','{n}라운드',
      '불이 켜지는 순서를 기억해요','같은 순서로 눌러요','다음은 이 등이에요','완벽한 메아리!','모두 켰어요!','30곡 모두 성공!','다음','재도전','다시 하기','계속','따라 하기',
      '반딧불이를 보고 같은 순서로 눌러요. 시간제한은 없어요. 같은 등이 연달아 켜질 수도 있어요.','한 번 보고 맞히면 황금꽃을 받아요. 천천히 봐도 돼요.','매번 하나씩 늘어나고 12개가 되면 가장 오래된 것부터 바뀌어요. 다시 보기는 한 번만 가능하며 틀리면 끝나요.','확인','성공 {n} / 30','황금꽃 {n}개','{n}라운드 성공','최고 {n}라운드','신기록 · {n}라운드','도전 시작','단계로 돌아가기','아쉬워요 · {n}라운드 성공','꽃','달','잎','별','하트','물방울','여기','{n}번째','먼저 봐요','한 번에 성공','성공','누를 곳 표시'
    ],
    fr: [
      'Écho de luciole','Règles du jeu','Son','Fermer','Niveaux','Ralenti','Revoir','Infini','Niveau {n}','Manche {n}',
      'Mémorise les lumières','À toi ! Touche dans l’ordre','Voici la suivante','Écho parfait !','Tout brille !','Les 30 airs sont joués !','Suite','Réessayer','Rejouer','Continuer','Me guider',
      'Observe la luciole, puis touche les lanternes dans le même ordre. Prends ton temps. Une lanterne peut briller plusieurs fois de suite.','Réussis après une seule démonstration pour gagner une fleur d’or, même au ralenti.','Une lumière de plus par manche. Après 12, la plus ancienne disparaît. Tu peux revoir la suite une fois par partie. Une erreur met fin au défi.','Compris','{n} / 30 réussis','Fleurs d’or · {n}','Manches réussies · {n}','Record · {n} manches','Record battu · {n}','Jouer','Retour aux niveaux','Dommage ! Score · {n}','Fleur','Lune','Feuille','Étoile','Cœur','Goutte','Ici','Étape {n}','Observe d’abord','Du premier coup','Réussi','Afficher les gestes'
    ],
    de: [
      'Leuchtecho','Spielanleitung','Ton','Schließen','Level','Langsam','Nochmal','Endlos','Level {n}','Runde {n}',
      'Merk dir die Lichter','Jetzt in derselben Folge tippen','Dieses Licht war dran','Perfektes Echo!','Alle leuchten!','Alle 30 Melodien geschafft!','Weiter','Neustart','Nochmal','Weiter','Mit Hilfe',
      'Folge dem Glühwürmchen. Tippe dann in derselben Reihenfolge. Kein Zeitdruck. Ein Licht kann mehrmals hintereinander aufleuchten.','Schaffst du es nach einmaligem Ansehen, bekommst du eine Goldblume. Das gilt auch im langsamen Modus.','Pro Runde kommt ein Licht hinzu. Ab 12 fällt das älteste weg. Eine Wiederholung pro Spiel. Ein Fehler beendet das Spiel.','Verstanden','{n} / 30 geschafft','Goldblumen · {n}','Runden geschafft · {n}','Rekord · {n} Runden','Neuer Rekord · {n}','Los geht’s','Zur Levelwahl','Fast! Geschafft · {n}','Blume','Mond','Blatt','Stern','Herz','Tropfen','Hier','Schritt {n}','Erst zuschauen','Beim ersten Ansehen','Geschafft','Tipphilfe anzeigen'
    ],
    es: [
      'Eco de luciérnaga','Cómo jugar','Sonido','Cerrar','Niveles','Lento','Repetir','Infinito','Nivel {n}','Ronda {n}',
      'Memoriza las luces','¡Toca en el mismo orden!','Seguía esta luz','¡Eco perfecto!','¡Todo brilla!','¡30 melodías completas!','Siguiente','Reintentar','Otra vez','Seguir','Con guía',
      'Mira la luciérnaga y toca los faroles en el mismo orden. Sin prisa. Una luz puede encenderse varias veces seguidas.','Gana una flor de oro al acertar tras ver la secuencia una sola vez, incluso en modo lento.','Una luz más por ronda. Tras 12, se quita la más antigua. Puedes repetir la secuencia una vez por partida. Un error termina el desafío.','Entendido','{n} / 30 superados','Flores de oro · {n}','Rondas superadas · {n}','Récord · {n} rondas','Nuevo récord · {n}','Empezar','Volver a niveles','Casi · {n} superadas','Flor','Luna','Hoja','Estrella','Corazón','Gota','Aquí','Paso {n}','Primero observa','A la primera','Superado','Mostrar dónde tocar'
    ],
    'pt-BR': [
      'Eco do vagalume','Como jogar','Som','Fechar','Fases','Devagar','Rever','Infinito','Fase {n}','Rodada {n}',
      'Memorize as luzes','Toque na mesma ordem','Era a vez desta luz','Eco perfeito!','Tudo aceso!','30 melodias completas!','Próxima','Tentar','De novo','Continuar','Com guia',
      'Veja o vagalume e toque nas lanternas na mesma ordem. Sem pressa. A mesma lanterna pode acender várias vezes seguidas.','Acerte depois de ver a sequência uma só vez para ganhar uma flor de ouro. Vale até no modo lento.','Mais uma luz por rodada. Após 12, sai a mais antiga. Dá para rever uma vez por partida. Um erro encerra o desafio.','Entendi','{n} / 30 concluídas','Flores de ouro · {n}','Rodadas vencidas · {n}','Recorde · {n} rodadas','Novo recorde · {n}','Começar','Voltar às fases','Quase · {n} vencidas','Flor','Lua','Folha','Estrela','Coração','Gota','Aqui','Passo {n}','Observe primeiro','De primeira','Concluída','Mostrar onde tocar'
    ],
    "vi": [
      "Tiếng vọng đom đóm", "Cách chơi", "Âm thanh", "Đóng", "Chọn màn", "Chậm", "Xem lại", "Vô tận", "Màn {n}", "Vòng {n}", "Cẩn thận với đèn", "Đến lượt anh! Nhấn theo thứ tự",
      "Đây là người kế tiếp", "Được rồi, được rồi.", "Đèn sáng hết rồi!", "Tất cả 30 bài hát đã hoàn thành!", "Tiếp", "Thử lại", "Lần nữa", "Tiếp tục", "Đưa tôi đi",
      "Xem con đom đóm, sau đó gõ theo cùng một thứ tự. Cứ bình tĩnh đi, một cái đèn có thể bật sáng hai lần liên tiếp.", "Kiếm được một bông hoa vàng bằng cách nhìn đúng trong một lần xem. Chế độ chậm cũng được tính.",
      "Thêm một đèn nữa mỗi vòng. Sau 12, người lớn tuổi nhất sẽ bỏ đi. Một lần chơi lại mỗi lượt, nếu trượt thì kết thúc lượt chơi.", "Đã hiểu", "{n} / 30 inch",
      "Hoa vàng · {n}", "Đã xong · {n}", "Kỷ lục · {n} viên đạn", "Kỷ lục mới · {n} viên đạn", "Bắt đầu chạy", "Quay lại các cấp độ", "Gần như vậy · {n} đã được giải phóng",
      "Hoa", "Mặt Trăng", "Lá", "Sao", "Tình yêu", "Bỏ xuống", "Cái này", "Bước {n}", "Xem trước đi", "Xem lần đầu", "Đã qua", "Hiện gợi ý gõ"
    ],
    "tr": [
      "Ateş böceği yankısı", "Nasıl oynanır", "Ses", "Kapat", "Bölümler", "Yavaş", "İzle", "Sonsuz", "Bölüm {n}", "Tur {n}", "Fenerlere dikkat et", "Sıra sende! Sırasıyla dokun",
      "Bu sıradakiydi", "Mükemmel yankı!", "Her şey aydınlık!", "30 şarkı tamam!", "İleri", "Tekrar dene", "Tekrar", "Devam", "Bana rehberlik et", "Ateş böceğine bak, sonra aynı sırayla vurun. Zamanını al, fener iki kez birden parlıyor.",
      "Bir kez doğru görüntüleyerek altın bir çiçek kazan. Yavaş modu da önemli.", "Her turda bir ışık daha. 12'den sonra en yaşlısı ayrılır. Her bir vuruş için bir tekrar.",
      "Anladım", "{n}/30 lit", "Altın çiçekler · {n}", "Toplar temiz · {n}", "Rekor · {n} mermi", "Yeni rekor · {n} mermi", "Başlat", "Seviyelere geri dön",
      "Çok yakın · {n} temizlendi", "Çiçek", "Ay", "Yaprak", "Yıldız", "Kalp", "At", "Bu", "Adım {n}", "Önce izle", "İlk görüntülenme", "Geçildi", "Tap ipuçlarını göster"
    ],
    "id": [
      "Gema Kunang-Kunang", "Cara bermain", "Suara", "Tutup", "Level", "Lambat", "Putar", "Tanpa batas", "Level {n}", "Ronde {n}", "Perhatikan lampu-lampunya",
      "Giliranmu! Tap dalam urutan", "Ini adalah berikutnya", "Echo sempurna!", "Semuanya terang!", "Semua 30 lagu selesai!", "Lanjut", "Coba lagi", "Lagi",
      "Lanjut", "Panduan saya", "Lihat kunang-kunang, lalu tekan dengan urutan yang sama. Ambil waktumu, lampu bisa berkedip dua kali berturut-turut.",
      "Dapatkan bunga emas dengan mendapatkannya dengan benar dalam satu penonton. Mode lambat juga dihitung.", "Satu lampu lagi per putaran. Setelah 12, yang tertua turun. Satu replay per run.",
      "Paham", "{n} / 30 pt", "Bunga emas · {n}", "Rounds cleared · {n}", "Terbaik · {n} putaran", "Rekor baru · {n} putaran", "Mulai jalankan", "Kembali ke level",
      "Sangat dekat · {n} dibebaskan", "Bunga", "Bulan", "Daun", "Bintang", "Cinta", "Turunkan", "Yang ini", "Langkah {n}", "Lihat dulu", "Pelihat pertama", "Selesai",
      "Tampilkan petunjuk tap"
    ],
    "zh-TW": [
      "螢火回聲", "玩法", "音效", "關閉", "選關", "慢速", "重播", "無盡", "第 {n} 關", "第 {n} 輪", "記住亮燈順序", "輪到你，按順序點燈", "再看看這盞燈", "回聲完美！", "點亮啦！", "三十曲，全部點亮！", "下一關", "再試一次", "再玩一次", "繼續",
      "跟著點", "先看螢火蟲點燈，再按相同順序輕點。不限時，同一盞燈也會連亮。", "首次看完就答對，收集金花。慢速也能得花。", "每輪多一盞，滿 12 盞後換掉最早一盞。每局可重播一次，點錯就結算。", "知道了", "已點亮 {n} / 30", "金花 {n}", "答對 {n} 輪", "最佳 {n} 輪",
      "新紀錄 · {n} 輪", "開始挑戰", "返回關卡", "還差一點 · {n} 輪", "花朵", "月亮", "樹葉", "星星", "愛心", "水滴", "這一盞", "第 {n} 步", "先看看", "首看答對", "通關", "使用示範手勢"
    ],
    "ru": [
      "Эхо светлячков", "Как играть", "Звук", "Закрыть", "Уровни", "Медленно", "Повтор", "Без конца", "Уровень {n}", "Раунд {n}", "Смотрите на фонари", "Ваша очередь! Нажмите в порядке",
      "Этот был следующим", "Идеальное эхо!", "Все освещено!", "Все 30 мелодий закончены!", "Далее", "Ещё раз", "Ещё раз", "Продолжить", "Ведите меня", "Смотрите на светлячка, а затем нажмите в том же порядке. Не торопитесь. Фонарь может вспыхнуть дважды подряд.",
      "Заработать золотой цветок, получая его право в одном просмотре. Медленный режим тоже считается.", "Еще по одному огню в раунд. После 12-ти, старейший выпадает. Один повтор за раунд. Промах заканчивает раунд.",
      "Понятно", "{n}/30 литров", "Золотое цветение · {n}", "Число уничтоженных снарядов · {n}", "Рекорд · {n} выстрела", "Новый рекорд · {n} выстрела", "Начать запуск",
      "Вернуться к уровням", "Так близко · {n} разминированных", "Цветок", "Луна", "Лист", "Звезда", "Сердце", "Капля", "Этот", "Шаг {n}", "Смотреть первый", "Первый просмотр",
      "Пройдено", "Показать подсказки к нажатию"
    ],
    "it": [
      "Eco di lucciole", "Come si gioca", "Audio", "Chiudi", "Livelli", "Lento", "Rivedi", "Infinito", "Livello {n}", "Turno {n}", "Guarda le lanterne", "E' il tuo turno! Toccare in ordine",
      "Questo era il prossimo", "Eco perfetta!", "Tutto acceso!", "Tutte le 30 melodie complete!", "Avanti", "Riprova", "Ancora", "Continua", "Guida me", "Guarda la lucciola, poi tocca nello stesso ordine. Prendetevi il vostro tempo. Una lanterna può lampeggiare due volte di seguito.",
      "Guadagna un fiore d'oro ottenendo il diritto in una visualizzazione. Anche la modalità lenta conta.", "Una luce in più per round. Dopo 12, il più vecchio cade fuori. Una ripetizione per run. Un fallo termina la run.",
      "Capito", "{n}/30 lit", "Fiori d'oro · {n}", "Giri cancellati · {n}", "Record · {n} colpi", "Nuovo best · {n} colpi", "Inizia a correre", "Torna ai livelli",
      "Così vicino · {n} cancellati", "Fiore", "Luna", "Foglia", "Stella", "Cuore", "Goccia", "Questo uno", "Fase {n}", "Guarda per primo", "Prima visione", "Superato",
      "Mostra suggerimenti di tap"
    ]
  };
  const keys = 'title help sound close levels slow replay infinite level round watch turn wrong perfect clear finish next retry again continue guide how earn rule ok count gold cleared best record start back over flower moon leaf star heart drop here step first clean passed show'.split(' ');
  const dict = {};
  for(const [lang,values] of Object.entries(rows)) {
    dict[lang] = Object.fromEntries(keys.map((key,i)=>[key,values[i]]));
  }
  BooplandI18n.register('lantern-echo',dict);
})();
