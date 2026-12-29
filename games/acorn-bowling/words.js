'use strict';
(()=>{
  const keys='title puzzle ten help close reset audio bend swipe goal shot best levels retry again next strike spare miss clear lost finish record score restart cancel aim star guide obstacles scoring keys left right straight perfect roll more results single earlyWind lateWind keyRoll wind'.split(' ');
  const strings={
    'zh-CN':[
      '松果保龄球','花样残局','经典十轮','玩法','关闭','重来','音效','弧线','朝松果划一下','{n} 球清台','第 {n} 球','个人最佳','选关','再试一次','再来一局','下一关','全中！','补中！','擦肩而过','清台！','还剩 {n} 瓶','十轮结束','新纪录！','计分卡','重新开始这局？','取消','松手投球 · 拉回取消','碰星再清台，收集金星。','向上划，划得越长，球速越快。下方箭头选弧线，虚线预览至首次撞瓶。','绕开树桩，借蘑菇反弹。','全中 X 加后两球，补中 / 加后一球。第十轮全中或补中可加投。','键盘 ← → 瞄准，↑ ↓ 调力度，空格投球。按住 Shift 再按 ← → 可快速瞄准。','左弧','右弧','直线','完美大满贯！','投球','还剩 {n} 球','查看结算','1 球清台',
      '近段风','远段风','空格投球','落叶带的箭头越多，侧风越强。越早遇风，球偏得越远。可以逆风瞄准，或划得更长。补球时风不变。'],
    en:[
      'Acorn Bowling','Trick shots','10 frames','How to play','Close','Restart','Sound','Curve','Swipe towards the acorns','Clear in {n}','Ball {n}','Personal best','Choose a lane','Try again','Play again','Next','Strike!','Spare!','Miss!','All clear!','Pins left: {n}','Game over','New record!','Scorecard','Restart this game?','Cancel','Release to roll · Pull back to cancel','Touch the star and clear the pins to earn gold.','Swipe up. Longer swipes roll faster. Pick a curve with the arrows. Dots predict the path up to the first pin.','Avoid stumps. Bounce off mushrooms.','X adds the next two rolls, / adds one. A strike or spare in frame 10 earns bonus rolls.','Keys: ← → aim, ↑ ↓ power, Space to roll. Hold Shift with ← → for larger steps.','Left hook','Right hook','Straight','Perfect game!','Roll','Balls left: {n}','View results','Clear in 1',
      'Early wind','Late wind','Space to roll','More arrows mean stronger wind. An early gust moves the ball farther. Aim into the wind or use a longer swipe. The wind stays the same for a spare.'],
    ja:[
      'どんぐりボウリング','チャレンジ','10フレーム','遊び方','閉じる','やり直す','効果音','カーブ','どんぐりに向かってスワイプ','{n}球で全て倒す','{n}投目','自己ベスト','ステージ選択','もう一度','もう一試合','次へ','ストライク！','スペア！','ミス！','クリア！','残り{n}本','試合終了','新記録！','スコア表','最初からやり直す？','キャンセル','離して投げる · 戻してキャンセル','星を取って全て倒すと金の星を獲得。','上に長くスワイプするほど速くなります。矢印でカーブを選び、点線で最初のピンまでの軌道を確認。','切り株を避け、キノコで跳ね返そう。','X は次の2投、/ は次の1投を加算。第10フレームでは追加投球あり。','← → で狙い、↑ ↓ で強さ、スペースで投球。Shift＋← → で大きく調整。','左カーブ','右カーブ','直球','パーフェクト！','投げる','残り{n}球','結果を見る','1球で全て倒す',
      '手前の風','奥の風','スペースで投球','葉の横の矢印が多いほど強い風です。手前で風を受けるほど大きく流されます。風上を狙うか、長くスワイプしましょう。スペアを狙うときも風は同じです。'],
    ko:[
      '도토리 볼링','묘기 볼링','10프레임','게임 방법','닫기','다시 시작','효과음','커브','도토리를 향해 밀어 보세요','{n}구로 모두 쓰러뜨리기','{n}구','최고 기록','스테이지 선택','다시 도전','한 판 더','다음','스트라이크!','스페어!','빗나갔어요','성공!','남은 핀 {n}개','게임 종료','신기록!','점수표','처음부터 다시 할까요?','취소','놓으면 투구 · 뒤로 당기면 취소','별을 먹고 핀을 모두 쓰러뜨리면 금별 획득!','위로 길게 밀수록 빨라져요. 화살표로 커브를 고르세요. 점선은 첫 핀까지의 경로예요.','그루터기를 피하고 버섯으로 튕기세요.','X는 다음 두 공, /는 다음 한 공의 점수를 더해요. 10프레임에서 성공하면 추가 투구가 있어요.','← → 조준, ↑ ↓ 세기, 스페이스바 투구. Shift와 ← →를 함께 누르면 크게 조절해요.','왼쪽 커브','오른쪽 커브','직선','퍼펙트게임!','투구','남은 공 {n}개','결과 보기','1구로 모두 쓰러뜨리기',
      '앞쪽 바람','뒤쪽 바람','스페이스바로 투구','잎 옆의 화살표가 많을수록 바람이 강해요. 일찍 바람을 맞으면 더 멀리 밀려요. 바람을 거슬러 조준하거나 길게 밀어 보세요. 스페어를 노릴 때는 바람이 그대로예요.'],
    fr:[
      'Bowling des bois','Défis','10 tours','Règles','Fermer','Recommencer','Son','Courbe','Glisse vers les glands','En {n} tirs','Tir {n}','Record','Choisir une piste','Réessayer','Rejouer','Suite','Strike !','Spare !','Raté !','Tout est tombé !','Quilles restantes : {n}','Partie terminée','Nouveau record !','Scores','Recommencer la partie ?','Annuler','Relâche pour tirer · Reviens pour annuler','Touche l’étoile et fais tomber toutes les quilles pour gagner l’or.','Glisse vers le haut. Plus le geste est long, plus la boule va vite. Les flèches règlent la courbe. Les points indiquent le trajet jusqu’à la première quille.','Évite les souches et rebondis sur les champignons.','X ajoute les deux tirs suivants, / le tir suivant. Au 10ᵉ tour, ils donnent des tirs bonus.','← → viser, ↑ ↓ puissance, espace pour tirer. Maj + ← → pour ajuster la visée plus vite.','À gauche','À droite','Tout droit','Partie parfaite !','Tirer','Tirs restants : {n}','Résultats','En 1 tir',
      'Vent au départ','Vent en fin de piste','Espace pour tirer','Plus il y a de flèches, plus le vent est fort. Il dévie davantage la boule en début de piste. Vise contre le vent ou glisse plus loin. Le vent reste le même pour un spare.'],
    de:[
      'Eichel-Bowling','Trickwürfe','10 Runden','Spielhilfe','Schließen','Neustart','Ton','Kurve','Wische zu den Eicheln','Würfe: {n}','Wurf {n}','Bestleistung','Bahn wählen','Noch mal','Neue Partie','Weiter','Strike!','Spare!','Vorbei!','Abgeräumt!','Übrige Pins: {n}','Spielende','Neuer Rekord!','Punkte','Partie neu beginnen?','Abbrechen','Loslassen zum Werfen · Zurück zum Abbrechen','Berühre den Stern und räume alle Pins für Gold ab.','Wische nach oben. Je länger, desto schneller. Wähle die Kurve mit den Pfeilen. Die Punkte zeigen den Weg zum ersten Pin.','Weiche Stümpfen aus und nutze Pilze zum Abprallen.','X zählt die nächsten zwei Würfe dazu, / den nächsten Wurf. In Runde 10 gibt es dafür Bonuswürfe.','← → zielen, ↑ ↓ Stärke, Mit Leertaste werfen. Mit Umschalt + ← → zielst du in größeren Schritten.','Linkskurve','Rechtskurve','Gerade','Perfektes Spiel!','Werfen','Würfe übrig: {n}','Ergebnis','Ein Wurf',
      'Wind vorn','Wind hinten','Mit Leertaste werfen','Mehr Pfeile bedeuten stärkeren Wind. Je früher er einsetzt, desto weiter driftet die Kugel ab. Ziele gegen den Wind oder wische länger. Beim Nachwurf bleibt der Wind gleich.'],
    es:[
      'Bolos de bellota','Retos','10 rondas','Cómo jugar','Cerrar','Reiniciar','Sonido','Curva','Desliza hacia las bellotas','En {n} tiros','Tiro {n}','Récord','Elegir pista','Reintentar','Otra partida','Siguiente','¡Pleno!','¡Semipleno!','¡Fallaste!','¡Todos fuera!','Quedan {n} bolos','Fin de partida','¡Nuevo récord!','Puntuación','¿Reiniciar la partida?','Cancelar','Suelta para lanzar · Vuelve para cancelar','Toca la estrella y derriba todos los bolos para ganar el oro.','Desliza hacia arriba. Cuanto más largo el gesto, más rápida la bola. Elige la curva con las flechas. Los puntos marcan la ruta al primer bolo.','Evita los tocones y rebota en las setas.','X suma los dos tiros siguientes, / el siguiente. En la ronda 10 dan tiros extra.','← → apuntar, ↑ ↓ fuerza, espacio para lanzar. Mayús + ← → para ajustar más rápido.','Izquierda','Derecha','Recta','¡Partida perfecta!','Lanzar','Tiros restantes: {n}','Ver resultados','En 1 tiro',
      'Viento al inicio','Viento al final','Pulsa espacio','Cuantas más flechas veas, más fuerte sopla el viento. Si sopla al inicio, desvía más la bola. Apunta contra el viento o desliza más lejos. El viento se mantiene para el segundo tiro a los mismos bolos.'],
    'pt-BR':[
      'Boliche de bolotas','Desafios','10 rodadas','Como jogar','Fechar','Reiniciar','Som','Curva','Deslize até as bolotas','Em {n} lances','Lance {n}','Recorde','Escolha a pista','Tentar de novo','Jogar de novo','Próxima','Strike!','Spare!','Errou!','Pista limpa!','Faltam {n} pinos','Fim de jogo','Novo recorde!','Placar','Reiniciar a partida?','Cancelar','Solte para lançar · Volte para cancelar','Toque na estrela e derrube todos os pinos para ganhar o ouro.','Deslize para cima. Quanto mais longo o gesto, mais rápida a bola. Escolha a curva nas setas. Os pontos mostram o caminho até o primeiro pino.','Desvie dos tocos e rebata nos cogumelos.','X soma os dois lances seguintes, / soma o próximo. Na 10ª rodada, dão lances extras.','← → mirar, ↑ ↓ força, espaço para lançar. Use Shift + ← → para ajustes maiores.','Esquerda','Direita','Reta','Jogo perfeito!','Lançar','Lances restantes: {n}','Ver resultado','Em 1 lance',
      'Vento no início','Vento no fim','Aperte espaço','Quanto mais setas, mais forte o vento. Se soprar no início, a bola desvia mais. Mire contra o vento ou deslize mais longe. O vento continua igual ao tentar um spare.'],
    "vi": [
      "Bowling quả thông", "Thử thách", "10 lượt", "Cách chơi", "Đóng", "Chơi lại", "Âm thanh", "Độ xoáy", "Vuốt về phía quả thông", "Hạ hết trong {n} lần",
      "Lần ném {n}", "Kỷ lục", "Chọn màn", "Thử lại", "Chơi lại", "Màn tiếp theo", "Strike!", "Spare!", "Trượt rồi!", "Hạ hết rồi!", "Còn {n} ki", "Đã hết 10 lượt", "Kỷ lục mới!",
      "Bảng điểm", "Chơi lại ván này từ đầu?", "Hủy", "Thả để ném · Kéo về để hủy", "Cho bóng chạm sao và hạ hết ki để nhận sao vàng.", "Vuốt lên. Vuốt càng dài, bóng lăn càng nhanh. Chọn độ xoáy bằng mũi tên bên dưới. Đường nét đứt dự báo quỹ đạo đến khi chạm ki đầu tiên.",
      "Tránh gốc cây và cho bóng nảy vào nấm.", "Strike (X) cộng điểm hai lần ném sau, spare (/) cộng điểm một lần. Đạt strike hoặc spare ở lượt 10 sẽ được ném thêm.", "Dùng ← → để ngắm, ↑ ↓ để chỉnh lực và phím cách để ném. Giữ Shift khi nhấn ← → để ngắm nhanh.",
      "Xoáy trái", "Xoáy phải", "Ném thẳng", "Ván đấu hoàn hảo!", "Ném bóng", "Còn {n} lần ném", "Xem kết quả", "Hạ hết trong 1 lần", "Gió đầu làn", "Gió cuối làn", "Nhấn phím cách để ném",
      "Càng nhiều mũi tên trên dải lá, gió ngang càng mạnh. Bóng gặp gió càng sớm càng lệch xa. Hãy ngắm ngược gió hoặc vuốt dài hơn. Gió không đổi khi ném bù."
    ],
    "tr": [
      "Kozalak bovlingi", "Özel atışlar", "10 tur", "Nasıl oynanır", "Kapat", "Baştan", "Ses", "Kavis", "Kozalaklara doğru kaydır", "{n} atışta devir", "Atış {n}", "Rekor",
      "Bölüm seç", "Tekrar dene", "Tekrar oyna", "Sonraki bölüm", "Strike!", "Spare!", "Iska!", "Hepsi devrildi!", "{n} lobut kaldı", "10 tur bitti", "Yeni rekor!",
      "Puan tablosu", "Bu oyuna baştan başlamak ister misin?", "İptal", "Atmak için bırak · İptal için geri çek", "Topla yıldıza dokun ve tüm lobutları devirerek altın yıldızı kazan.",
      "Yukarı kaydır. Ne kadar uzun kaydırırsan top o kadar hızlı gider. Alttaki oklarla kavisi seç. Kesik çizgi ilk lobuta kadar yolu gösterir.", "Kütüklerden kaçın ve topu mantarlardan sektir.",
      "Strike (X) sonraki iki atışın, spare (/) sonraki bir atışın puanını ekler. 10. turda strike veya spare yaparsan ek atış hakkı kazanırsın.", "← → ile nişan al, ↑ ↓ ile gücü ayarla, boşluk tuşuyla at. Hızlı nişan almak için Shift tuşunu basılı tutarak ← → kullan.",
      "Sola kavis", "Sağa kavis", "Düz", "Kusursuz oyun!", "Topu at", "{n} atış kaldı", "Sonuçları gör", "Tek atışta devir", "Başta rüzgâr", "Sonda rüzgâr", "Boşluk tuşuyla at",
      "Yaprak şeridinde ne kadar çok ok varsa yan rüzgâr o kadar güçlüdür. Rüzgâr topa erken ulaşırsa top daha çok sapar. Rüzgâra karşı nişan al veya daha uzun kaydır. Kalan lobutlara atarken rüzgâr değişmez."
    ],
    "id": [
      "Boling Buah Pinus", "Tantangan", "10 ronde", "Cara bermain", "Tutup", "Ulang", "Suara", "Lengkungan", "Usap ke arah pin", "Tuntas dalam {n} lemparan",
      "Lemparan {n}", "Rekor", "Pilih level", "Coba lagi", "Main lagi", "Level berikutnya", "Strike!", "Spare!", "Meleset!", "Semua jatuh!", "Sisa {n} pin",
      "10 ronde selesai", "Rekor baru!", "Kartu skor", "Ulangi permainan ini dari awal?", "Batal", "Lepas untuk melempar · Tarik balik untuk batal",
      "Kenai bintang dengan bola dan jatuhkan semua pin untuk meraih bintang emas.", "Usap ke atas. Makin panjang usapan, makin cepat bolanya. Pilih lengkungan dengan panah di bawah. Garis putus-putus menunjukkan lintasan hingga pin pertama.",
      "Hindari tunggul pohon. Manfaatkan jamur untuk memantulkan bola.", "Strike (X) menambah skor dua lemparan berikutnya, spare (/) satu lemparan berikutnya. Strike atau spare pada ronde ke-10 memberi lemparan tambahan.",
      "Gunakan ← → untuk membidik, ↑ ↓ untuk mengatur kekuatan, dan spasi untuk melempar. Tahan Shift saat menekan ← → untuk membidik lebih cepat.", "Lengkung kiri", "Lengkung kanan", "Lurus", "Permainan sempurna!",
      "Lempar bola", "Sisa {n} lemparan", "Lihat hasil", "Tuntas dalam 1 lemparan", "Angin awal", "Angin akhir", "Spasi untuk melempar", "Makin banyak panah di area daun, makin kuat angin samping. Makin awal angin mengenai bola, makin jauh bola menyimpang. Bidik melawan angin atau usap lebih panjang. Angin tetap sama saat melempar ke pin yang tersisa."
    ],
    "zh-TW": [
      "松果保齡球", "花樣殘局", "經典十輪", "玩法", "關閉", "重來", "音效", "弧線", "朝松果劃一下", "{n} 球清檯", "第 {n} 球", "個人最佳", "選關", "再試一次", "再來一局", "下一關", "全中！", "補中！", "擦肩而過", "清檯！", "還剩 {n} 瓶",
      "十輪結束", "新紀錄！", "計分卡", "重新開始這局？", "取消", "鬆手投球 · 拉回取消", "碰星再清檯，收集金星。", "向上劃，劃得越長，球速越快。下方箭頭選弧線，虛線預覽至首次撞瓶。", "繞開樹樁，借蘑菇反彈。", "全中 X 加後兩球，補中 / 加後一球。第十輪全中或補中可加投。",
      "鍵盤 ← → 瞄準，↑ ↓ 調力度，空格投球。按住 Shift 再按 ← → 可快速瞄準。", "左弧", "右弧", "直線", "完美大滿貫！", "投球", "還剩 {n} 球", "檢視結算", "1 球清檯", "近段風", "遠段風", "空格投球", "落葉帶的箭頭越多，側風越強。越早遇風，球偏得越遠。可以逆風瞄準，或劃得更長。補球時風不變。"
    ],
    "ru": [
      "Боулинг с шишками", "Задачи", "10 фреймов", "Как играть", "Закрыть", "Заново", "Звук", "Подкрутка", "Проведите к шишкам", "Сбить все за {n} броска", "Бросок {n}", "Рекорд",
      "Выбор уровня", "Ещё раз", "Ещё раз", "Дальше", "Страйк!", "Спэр!", "Мимо!", "Все сбиты!", "Осталось кеглей · {n}", "10 фреймов сыграно",
      "Новый рекорд!", "Таблица очков", "Начать партию заново?", "Отмена", "Отпустите для броска · Потяните назад для отмены", "Заденьте звезду шаром и сбейте все кегли, чтобы получить золотую звезду.",
      "Проведите вверх. Чем длиннее жест, тем быстрее шар. Стрелками внизу выберите подкрутку. Пунктир показывает путь до первого касания кегли.", "Огибайте пни и используйте отскоки от грибов.",
      "За страйк (X) прибавляются очки двух следующих бросков, за спэр (/) — одного. В десятом фрейме страйк и спэр дают дополнительные броски.", "← → для прицеливания, ↑ ↓ для настройки силы, пробел для броска. Удерживайте Shift и нажимайте ← → для быстрого прицеливания.",
      "Подкрутка влево", "Подкрутка вправо", "Прямой бросок", "Идеальная партия!", "Бросить шар", "Бросков · {n}", "Итоги", "Сбить все за 1 бросок", "Ветер в начале", "Ветер в конце",
      "Пробел — бросок", "Чем больше стрелок на полосе листьев, тем сильнее боковой ветер. Чем раньше шар попадёт под ветер, тем дальше отклонится. Цельтесь против ветра или удлините жест. При добивании ветер не меняется."
    ],
    "it": [
      "Bowling di pigne", "Sfide", "10 frame", "Come si gioca", "Chiudi", "Riavvia", "Audio", "Effetto", "Scorri verso i birilli", "Tutti in {n} tiri",
      "Tiro {n}", "Record", "Scegli livello", "Riprova", "Rigioca", "Prossimo livello", "Strike!", "Spare!", "Mancato!", "Tutti giù!", "Birilli rimasti · {n}", "Fine dei 10 frame",
      "Nuovo record!", "Segnapunti", "Ricominciare questa partita?", "Annulla", "Rilascia per tirare · Torna indietro per annullare", "Tocca la stella con la palla e abbatti tutti i birilli per ottenere la stella d’oro.",
      "Scorri verso l’alto. Più lungo è il gesto, più veloce è la palla. Scegli l’effetto con le frecce in basso. Il tratteggio mostra il percorso fino al primo birillo.",
      "Evita i ceppi e sfrutta i funghi per far rimbalzare la palla.", "Lo strike (X) aggiunge i punti dei due tiri successivi, lo spare (/) quelli del tiro successivo. Nel decimo frame uno strike o uno spare dà diritto a tiri extra.",
      "Usa ← → per mirare, ↑ ↓ per regolare la forza e la barra spaziatrice per tirare. Tieni premuto Shift con ← → per spostare la mira più velocemente.", "Effetto a sinistra", "Effetto a destra",
      "Tiro dritto", "Partita perfetta!", "Tira", "Tiri rimasti · {n}", "Vedi risultati", "Tutti in 1 tiro", "Vento all’inizio", "Vento in fondo", "Spazio per tirare",
      "Più frecce vedi nella fascia di foglie, più forte è il vento laterale. Se incontra il vento prima, la palla devia di più. Mira controvento o allunga il gesto. Per i birilli rimasti il vento non cambia."
    ]
  };
  BooplandI18n.register('acorn-bowling', Object.fromEntries(Object.entries(strings).map(([lang,row])=>
    [lang,Object.fromEntries(keys.map((key,i)=>[key,row[i]]))])));
})();
