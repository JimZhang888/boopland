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
      "Tiếng vọng đom đóm", "Cách chơi", "Âm thanh", "Đóng", "Chọn màn", "Chậm", "Xem lại", "Vô tận", "Màn {n}", "Vòng {n}", "Nhớ thứ tự đèn sáng", "Lượt bạn. Chạm đèn theo thứ tự",
      "Hãy nhìn lại đèn này", "Lặp lại hoàn hảo!", "Đèn đã sáng!", "Cả 30 màn đều sáng!", "Màn sau", "Thử lại", "Chơi lại", "Tiếp tục", "Chạm theo mẫu",
      "Nhìn đom đóm thắp đèn rồi chạm theo thứ tự đó. Không giới hạn thời gian. Một đèn có thể sáng liên tiếp.", "Đúng ngay lần xem đầu tiên sẽ được hoa vàng. Chế độ chậm vẫn được tính.",
      "Mỗi vòng thêm một đèn. Khi đủ 12, đèn đầu tiên nhường chỗ cho đèn mới. Mỗi lượt chơi được xem lại một lần. Chạm sai là kết thúc.", "Đã hiểu", "Đã sáng {n} / 30",
      "Hoa vàng · {n}", "Đúng {n} vòng", "Kỷ lục · {n} vòng", "Kỷ lục mới · {n} vòng", "Bắt đầu", "Về chọn màn", "Suýt được · {n} vòng",
      "Hoa", "Mặt Trăng", "Lá", "Sao", "Trái tim", "Giọt nước", "Đèn này", "Bước {n}", "Nhìn trước nhé", "Đúng ngay lần đầu", "Qua màn", "Hiện thao tác mẫu"
    ],
    "tr": [
      "Ateş böceği yankısı", "Nasıl oynanır", "Ses", "Kapat", "Bölümler", "Yavaş", "Tekrar izle", "Sonsuz", "Bölüm {n}", "Tur {n}", "Işık sırasını hatırla", "Sıra sende. Fenerlere sırayla dokun",
      "Bu fenere tekrar bak", "Kusursuz yankı!", "Işıklar yandı!", "30 bölüm de aydınlandı!", "Sonraki", "Tekrar dene", "Yine oyna", "Devam", "Sırayı takip et", "Ateş böceğini izle, ardından fenerlere aynı sırayla dokun. Süre sınırı yok. Aynı fener art arda yanabilir.",
      "İlk izleyişte doğru yaparsan altın çiçek alırsın. Yavaş modda da kazanabilirsin.", "Her tur bir ışık eklenir. 12’ye ulaşınca en eskisi çıkar. Oyun başına bir kez tekrar izleyebilirsin. Yanlış dokunuş oyunu bitirir.",
      "Anladım", "Aydınlanan {n} / 30", "Altın çiçek · {n}", "Geçilen tur · {n}", "Rekor · {n} tur", "Yeni rekor · {n} tur", "Başla", "Bölümlere dön",
      "Az kaldı · {n} tur", "Çiçek", "Ay", "Yaprak", "Yıldız", "Kalp", "Su damlası", "Bu fener", "Adım {n}", "Önce izle", "İlk izleyişte doğru", "Geçildi", "Dokunuşları göster"
    ],
    "id": [
      "Gema Kunang-Kunang", "Cara bermain", "Suara", "Tutup", "Level", "Lambat", "Putar ulang", "Tanpa batas", "Level {n}", "Ronde {n}", "Ingat urutan lentera",
      "Giliranmu. Ketuk lentera sesuai urutan", "Lihat lagi lentera ini", "Gema sempurna!", "Menyala!", "Semua 30 level menyala!", "Level berikut", "Coba lagi", "Main lagi",
      "Lanjutkan", "Ikuti contoh", "Amati kunang-kunang lalu ketuk sesuai urutan nyala lentera. Tidak ada batas waktu. Lentera yang sama bisa menyala berturut-turut.",
      "Dapatkan bunga emas dengan menjawab benar setelah sekali melihat. Mode lambat juga dihitung.", "Tiap ronde bertambah satu cahaya. Setelah 12, cahaya paling awal diganti. Kamu boleh memutar ulang sekali tiap permainan. Salah ketuk mengakhiri permainan.",
      "Paham", "Menyala {n} / 30", "Bunga emas · {n}", "Ronde benar · {n}", "Terbaik · {n} ronde", "Rekor baru · {n} ronde", "Mulai", "Kembali ke level",
      "Hampir · {n} ronde", "Bunga", "Bulan", "Daun", "Bintang", "Hati", "Tetes air", "Lentera ini", "Langkah {n}", "Lihat dulu", "Benar tanpa mengulang", "Selesai",
      "Tampilkan contoh ketukan"
    ],
    "zh-TW": [
      "螢火回聲", "玩法", "音效", "關閉", "選關", "慢速", "重播", "無盡", "第 {n} 關", "第 {n} 輪", "記住亮燈順序", "輪到你，按順序點燈", "再看看這盞燈", "回聲完美！", "點亮啦！", "三十曲，全部點亮！", "下一關", "再試一次", "再玩一次", "繼續",
      "跟著點", "先看螢火蟲點燈，再按相同順序輕點。不限時，同一盞燈也會連亮。", "首次看完就答對，收集金花。慢速也能得花。", "每輪多一盞，滿 12 盞後換掉最早一盞。每局可重播一次，點錯就結算。", "知道了", "已點亮 {n} / 30", "金花 {n}", "答對 {n} 輪", "最佳 {n} 輪",
      "新紀錄 · {n} 輪", "開始挑戰", "返回關卡", "還差一點 · {n} 輪", "花朵", "月亮", "樹葉", "星星", "愛心", "水滴", "這一盞", "第 {n} 步", "先看看", "首看答對", "通關", "使用示範手勢"
    ],
    "ru": [
      "Эхо светлячков", "Как играть", "Звук", "Закрыть", "Уровни", "Медленно", "Повторить", "Без конца", "Уровень {n}", "Раунд {n}", "Запомните порядок огоньков", "Теперь зажгите фонари в том же порядке",
      "Присмотритесь к этому фонарю", "Идеальное эхо!", "Огоньки зажглись!", "Все 30 уровней пройдены!", "Дальше", "Повторить", "Сыграть ещё", "Продолжить", "По подсказке", "Следите за светлячком и нажимайте на фонари в том же порядке. Время не ограничено. Один фонарь может вспыхнуть несколько раз подряд.",
      "Золотой цветок даётся за верный ответ после одного просмотра. Замедление тоже разрешено.", "Каждый раунд добавляется огонёк. После 12 самый ранний исчезает. За игру доступен один повтор. Ошибка завершает игру.",
      "Понятно", "Зажжено {n} / 30", "Золотые цветы · {n}", "Раундов пройдено · {n}", "Рекорд · {n}", "Новый рекорд · {n}", "Начать",
      "К уровням", "Почти! Пройдено · {n}", "Цветок", "Луна", "Лист", "Звезда", "Сердце", "Капля", "Этот фонарь", "Шаг {n}", "Сначала смотрите", "С первого раза",
      "Пройдено", "Показывать касания"
    ],
    "it": [
      "Eco di lucciole", "Come si gioca", "Audio", "Chiudi", "Livelli", "Lento", "Rivedi", "Infinito", "Livello {n}", "Turno {n}", "Ricorda l’ordine delle luci", "Tocca le lanterne nello stesso ordine",
      "Guarda di nuovo questa lanterna", "Eco perfetta!", "Luci accese!", "Tutti i 30 livelli accesi!", "Avanti", "Riprova", "Rigioca", "Continua", "Segui la guida", "Guarda la lucciola e poi tocca le lanterne nello stesso ordine. Non c’è fretta. Una lanterna può lampeggiare più volte di seguito.",
      "Ripeti la sequenza dopo una sola visione per ottenere un fiore dorato. Vale anche la modalità lenta.", "Ogni turno aggiunge una luce. Dopo 12 esce la più vecchia. Puoi rivedere la sequenza una volta per partita. Un errore conclude la partita.",
      "Capito", "Accese {n} / 30", "Fiori dorati · {n}", "Turni superati · {n}", "Record · {n} turni", "Nuovo record · {n} turni", "Inizia", "Ai livelli",
      "Quasi! Turni superati · {n}", "Fiore", "Luna", "Foglia", "Stella", "Cuore", "Goccia", "Questa lanterna", "Passo {n}", "Prima osserva", "Alla prima visione", "Superato",
      "Mostra i tocchi"
    ]
  };
  const keys = 'title help sound close levels slow replay infinite level round watch turn wrong perfect clear finish next retry again continue guide how earn rule ok count gold cleared best record start back over flower moon leaf star heart drop here step first clean passed show'.split(' ');
  const modes = {
    mirror: ["镜中接力","Mirror run","鏡リレー","거울 도전","Miroir","Spiegellauf","Espejo","Espelho","Chơi gương","Ayna","Cermin","鏡中接力","Зеркало","Specchio"],
    backward: ["倒序点灯","Tap last to first","逆順にタップ","역순으로 누르기","À l’envers","Rückwärts tippen","Pulsa al revés","Toque ao contrário","Chạm từ cuối","Tersten dokun","Ketuk terbalik","倒序點燈","В обратном порядке","Tocca al contrario"],
    reflection: ["左右对调点灯","Swap left and right","左右を入れ替える","좌우 바꿔 누르기","Inverse gauche et droite","Links und rechts tauschen","Cambia izquierda y derecha","Troque esquerda e direita","Đổi trái và phải","Sağ ile solu değiştir","Tukar kiri dan kanan","左右對調點燈","Поменяй лево и право","Scambia destra e sinistra"],
    both: ["倒序并左右对调","Reverse and swap sides","逆順で左右も入れ替え","역순과 좌우 바꾸기","À l’envers et en miroir","Rückwärts und gespiegelt","Al revés y en espejo","Inverta e espelhe","Đảo thứ tự và trái phải","Tersten ve aynalı","Balik urutan dan sisi","倒序並左右對調","Наоборот и зеркально","Al contrario e a specchio"],
    mirrorRule: ["每轮轮换规则。先倒序，再左右对调，第三轮两者一起用。对调时同排左右互换，中间不动。每局可重播一次。","Rules cycle each round. Start with the last light first, then swap left and right, then do both. Swap within each row and leave the middle in place. One replay per run.","逆順、左右入れ替え、両方の順に毎回交代。左右は同じ段で入れ替え、中央はそのまま。リプレイは１ゲーム１回。","역순, 좌우 바꾸기, 두 가지 모두 순서로 매번 바뀌어요. 같은 줄에서 좌우만 바꾸고 가운데는 그대로 둬요. 한 게임에 다시 보기 한 번.","Les règles alternent. Ordre inverse, puis miroir, puis les deux. Échange la gauche et la droite dans chaque rangée sans changer le milieu. Une rediffusion par partie.","Die Regeln wechseln. Erst rückwärts, dann links und rechts tauschen, dann beides. Jede Reihe bleibt zusammen, die Mitte bleibt gleich. Eine Wiederholung pro Spiel.","Las reglas rotan. Primero al revés, luego cambia izquierda y derecha y después haz ambas cosas. Se intercambian los extremos de cada fila, el centro queda igual. Una repetición por partida.","Alterne entre ordem inversa, espelho e os dois juntos. Troque esquerda e direita na mesma fileira, mantendo o centro. Uma repetição por partida.","Mỗi vòng đổi luật. Đầu tiên đảo thứ tự, sau đó đổi trái phải, rồi làm cả hai. Đổi trong từng hàng, giữ nguyên đèn giữa. Xem lại một lần mỗi lượt chơi.","Kural her tur değişir. Önce sondan başa, sonra sağ ve sol yer değiştirir, ardından ikisi birden. Aynı sırada ortadaki sabit kalır. Oyun başına bir tekrar.","Aturan bergilir. Urutan terbalik, tukar kiri dan kanan, lalu keduanya. Tukar di baris yang sama, biarkan tengah tetap. Satu tayangan ulang per permainan.","每輪輪換規則。先倒序，再左右對調，第三輪兩者一起用。對調時同排左右互換，中間不動。每局可重播一次。","Правила меняются. Сначала обратный порядок, затем меняй лево и право, потом оба сразу. Меняй края каждого ряда, центр остаётся на месте. Один повтор за игру.","Le regole cambiano a ogni turno. Prima in ordine inverso, poi a specchio, poi entrambi. Scambia destra e sinistra nella stessa fila, il centro resta fermo. Una ripetizione a partita."],
  };
  const dict = {};
  let language = 0;
  for(const [lang,values] of Object.entries(rows)) {
    dict[lang] = Object.fromEntries(keys.map((key,i)=>[key,values[i]]));
    for(const [key,row] of Object.entries(modes))dict[lang][key]=row[language];
    language++;
  }
  BooplandI18n.register('lantern-echo',dict);
})();
