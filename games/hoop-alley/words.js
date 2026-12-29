(() => {
const rows={
  'zh-CN':[
    '巷口投篮|闯关|30 秒|练习|玩法|暂停|继续|开启声音|关闭声音|选关',
    '投进|空心|擦板|连中|连续空心|进球！|连中 ×{n}|连续空心 ×{n}|需要擦板|要空心进网|短了|过了|碰圈弹出|还剩 {n} 球',
    '分数|最佳|新纪录|过关啦！|全线通关！|时间到|再来一局|下一关|重新开始',
    '近|中|远|切换距离|切换球场|移动篮筐|梧桐巷|落日桥|灯塔湾',
    '向篮筐轻划，松手投球|首球出手开始计时|划平一点，让球先碰板|瞄在篮筐前方，留点提前量',
    '朝篮筐划一下。按住看弧线，划得越长弧线越高，越平投得越远。拖回起点取消。',
    '避开篮板和篮圈就是空心。擦板球要先碰到篮板再进。闯关时看剩余球数，过关时多留两球就有三星。',
    '投进得 2 分，空心或擦板加 1 分。连中最多再加 3 分，连续空心另加 1 分。',
    '键盘可用左右键调远近，上下键调弧度，空格投球，Esc 取消或暂停。'
  ],
  en:[
    'Alley Hoops|Stages|30 sec|Practice|How to play|Paused|Resume|Turn sound on|Mute sound|Stages',
    'Baskets|Swishes|Banks|Streak|Swish streak|Bucket!|Streak ×{n}|Swishes ×{n}|Bank it in|Try a clean shot|Too short|Too far|Rim out|{n} shots left',
    'Score|Best|New best|Stage clear!|All clear!|Time’s up|Play again|Next stage|Restart',
    'Near|Mid|Far|Change distance|Change court|Moving hoop|Plane Tree Lane|Sunset Bridge|Beacon Bay',
    'Swipe toward the hoop and release|First shot starts the clock|Aim flatter to bank it off the board|Lead the moving hoop',
    'Swipe toward the hoop. Hold to preview. A longer swipe gives more height, a flatter one more range. Slide back to cancel.',
    'Swish without touching board or rim. Bank it in off the board. Clear a stage with two shots left for three stars.',
    'Earn 2 per basket, plus 1 for a swish or bank. Streaks add up to 3 more, consecutive swishes another 1.',
    'Use ← → for range, ↑ ↓ for height, Space to shoot and Esc to cancel or pause.'
  ],
  ja:[
    '路地裏バスケ|ステージ|30 秒|練習|遊び方|一時停止|続ける|音をオン|音をオフ|ステージ選択',
    'ゴール|スウィッシュ|バンク|連続成功|連続スウィッシュ|ナイス！|連続成功 ×{n}|連続スウィッシュ ×{n}|板に当てよう|リングに触れずに|届かない|強すぎた|リングで跳ねた|残り {n} 球',
    '得点|ベスト|新記録|クリア！|全ステージ制覇！|時間切れ|もう一度|次へ|やり直す',
    '近距離|中距離|遠距離|距離を変更|コート変更|動くゴール|並木の小道|夕焼け橋|灯台の入り江',
    'ゴールへスワイプして離そう|最初の一投で計測開始|角度を下げて板に当てよう|動く方向の少し先を狙おう',
    'ゴールに向けてスワイプ。押したままで軌道を確認。長いほど高く、水平に近いほど遠くへ。元に戻すとキャンセル。',
    '板にもリングにも触れずに入るとスウィッシュ。板に当てて入れるとバンク。残り 2 球以上でクリアすると星 3 つ。',
    '1 ゴール 2 点。スウィッシュかバンクで 1 点追加。連続成功で最大 3 点、連続スウィッシュでさらに 1 点。',
    '← → で距離、↑ ↓ で高さを調整。スペースで投げ、Esc でキャンセルまたは一時停止。'
  ],
  ko:[
    '골목 농구|도전|30초|연습|게임 방법|일시 정지|계속|소리 켜기|소리 끄기|단계 선택',
    '골|클린 슛|뱅크 슛|연속 골|연속 클린 슛|골인!|연속 골 ×{n}|연속 클린 슛 ×{n}|보드를 맞혀요|깔끔하게 넣어요|짧아요|너무 멀어요|림에 튕겼어요|{n}개 남음',
    '점수|최고|신기록|성공!|모두 완료!|시간 종료|한 번 더|다음 단계|다시 시작',
    '가까이|중간|멀리|거리 변경|코트 변경|움직이는 골대|나무 골목|노을 다리|등대 해변',
    '골대를 향해 밀고 손을 떼세요|첫 슛과 함께 시간 시작|각도를 낮춰 보드를 맞혀요|골대가 움직이는 쪽을 노리세요',
    '골대를 향해 밀고 누른 채로 궤적을 확인하세요. 길게 밀면 높이, 수평에 가깝게 밀면 멀리 날아가요. 시작점으로 돌아가면 취소돼요.',
    '보드와 림에 닿지 않으면 클린 슛, 보드를 맞혀 넣으면 뱅크 슛이에요. 공을 2개 이상 남기고 성공하면 별 3개!',
    '한 골에 2점, 클린 슛과 뱅크 슛은 1점 추가. 연속 골은 최대 3점, 연속 클린 슛은 1점 더 받아요.',
    '← → 거리, ↑ ↓ 높이, 스페이스바로 슛, Esc로 취소 또는 일시 정지.'
  ],
  fr:[
    'Paniers de rue|Défis|30 s|Entraînement|Comment jouer|Pause|Reprendre|Activer le son|Couper le son|Défis',
    'Paniers|Ficelles|Planche|Série|Ficelles de suite|Panier !|Série ×{n}|Ficelles ×{n}|Vise la planche|Sans toucher le cercle|Trop court|Trop loin|Sur le cercle|{n} tirs restants',
    'Score|Record|Nouveau record|Défi réussi !|Tous les défis réussis !|Temps écoulé|Rejouer|Défi suivant|Recommencer',
    'Près|Milieu|Loin|Changer la distance|Changer de terrain|Panier mobile|Allée des arbres|Pont du soir|Baie du phare',
    'Glisse vers le panier et relâche|Le premier tir lance le chrono|Vise plus à plat pour toucher la planche|Anticipe le mouvement du panier',
    'Glisse vers le panier et maintiens pour voir la trajectoire. Plus le geste est long, plus le tir monte. Vise à plat pour tirer loin. Reviens au départ pour annuler.',
    'Une ficelle ne touche ni cercle ni planche. Pour un tir avec la planche, fais rebondir le ballon dessus. Garde au moins 2 tirs pour obtenir 3 étoiles.',
    'Un panier vaut 2 points, plus 1 pour une ficelle ou un tir avec la planche. Une série ajoute jusqu’à 3 points et les ficelles de suite encore 1.',
    '← → distance, ↑ ↓ hauteur, espace pour tirer, Échap pour annuler ou faire une pause.'
  ],
  de:[
    'Gassenbasketball|Etappen|30 Sek.|Training|Anleitung|Pause|Weiter|Ton an|Ton aus|Etappen',
    'Körbe|Swishes|Mit Brett|Serie|Swish-Serie|Treffer!|Serie ×{n}|Swishes ×{n}|Spiel übers Brett|Ohne Ring und Brett|Zu kurz|Zu weit|Am Ring abgeprallt|Noch {n} Würfe',
    'Punkte|Rekord|Neuer Rekord|Geschafft!|Alle geschafft!|Zeit vorbei|Noch mal|Weiter|Neustart',
    'Nah|Mitte|Weit|Distanz ändern|Platz wechseln|Bewegter Korb|Baumgasse|Abendbrücke|Leuchtturmbucht',
    'Zum Korb wischen und loslassen|Der erste Wurf startet die Uhr|Für einen Brettwurf flacher zielen|Ziele vor den bewegten Korb',
    'Wische zum Korb und halte für die Vorschau. Je länger, desto höher. Je flacher, desto weiter. Zurück zum Startpunkt zum Abbrechen.',
    'Ein Swish berührt weder Ring noch Brett. Beim Brettwurf prallt der Ball vom Brett in den Korb. Für drei Sterne müssen zwei Würfe übrig bleiben.',
    'Pro Korb 2 Punkte, für Swish oder Brettwurf 1 extra. Serien geben bis zu 3 Punkte mehr, mehrere Swishes in Folge noch 1.',
    '← → Distanz, ↑ ↓ Höhe, Leertaste zum Werfen, Esc für Abbruch oder Pause.'
  ],
  es:[
    'Canastas de calle|Retos|30 s|Práctica|Cómo jugar|Pausa|Continuar|Activar sonido|Silenciar|Retos',
    'Canastas|Limpias|Con tablero|Racha|Racha limpia|¡Canasta!|Racha ×{n}|Limpias ×{n}|Usa el tablero|Sin tocar el aro|Muy corto|Muy lejos|Rebotó en el aro|Quedan {n} tiros',
    'Puntos|Récord|Nuevo récord|¡Reto superado!|¡Todo superado!|Se acabó el tiempo|Otra partida|Siguiente|Reiniciar',
    'Cerca|Medio|Lejos|Cambiar distancia|Cambiar cancha|Aro móvil|Calle arbolada|Puente del ocaso|Bahía del faro',
    'Desliza hacia el aro y suelta|El primer tiro inicia el reloj|Apunta más bajo para usar el tablero|Apunta por delante del aro',
    'Desliza hacia el aro y mantén para ver la trayectoria. Un gesto largo da altura y uno más horizontal da alcance. Vuelve al inicio para cancelar.',
    'Una canasta limpia no toca el aro ni el tablero. Para usar el tablero, haz que el balón rebote en él. Guarda dos tiros para lograr tres estrellas.',
    'Cada canasta vale 2 puntos, más 1 si es limpia o con tablero. La racha suma hasta 3 más y las limpias seguidas otro punto.',
    '← → distancia, ↑ ↓ altura, espacio para tirar, Esc para cancelar o pausar.'
  ],
  'pt-BR':[
    'Basquete de rua|Fases|30 s|Treino|Como jogar|Pausa|Continuar|Ativar som|Desativar som|Fases',
    'Cestas|Limpas|Na tabela|Sequência|Limpas seguidas|Cesta!|Sequência ×{n}|Limpas ×{n}|Use a tabela|Sem tocar no aro|Muito curto|Muito longe|Bateu no aro|Faltam {n} arremessos',
    'Pontos|Recorde|Novo recorde|Fase concluída!|Tudo concluído!|Tempo esgotado|Jogar de novo|Próxima|Reiniciar',
    'Perto|Meio|Longe|Mudar distância|Mudar quadra|Cesta móvel|Rua das árvores|Ponte do poente|Baía do farol',
    'Deslize até a cesta e solte|O primeiro arremesso inicia o tempo|Mire mais baixo para usar a tabela|Mire à frente da cesta em movimento',
    'Deslize em direção à cesta e segure para ver a trajetória. Deslize mais para ganhar altura ou mais na horizontal para ir longe. Volte ao início para cancelar.',
    'A cesta limpa não toca no aro nem na tabela. Para usar a tabela, faça a bola bater nela antes de entrar. Termine com dois arremessos sobrando para ganhar três estrelas.',
    'Cada cesta vale 2 pontos, mais 1 se for limpa ou na tabela. Uma sequência rende até 3 a mais e cestas limpas seguidas dão mais 1.',
    '← → distância, ↑ ↓ altura, espaço para arremessar, Esc para cancelar ou pausar.'
  ],
  "vi": [
    "Ném rổ đầu ngõ|Vượt màn|30 giây|Luyện tập|Cách chơi|Tạm dừng|Tiếp tục|Bật âm|Tắt âm|Chọn màn", "Vào rổ|Lọt lưới|Bật bảng|Liên tiếp|Lọt lưới liên tiếp|Vào rồi!|Liên tiếp ×{n}|Lọt lưới ×{n}|Phải bật bảng|Cần ném lọt lưới|Quá ngắn|Quá xa|Chạm vành bật ra|Còn {n} bóng",
    "Điểm|Kỷ lục|Kỷ lục mới|Qua màn!|Đã qua mọi màn!|Thời gian đã hết|Chơi lại|Màn tiếp theo|Chơi lại", "Gần|Vừa|Xa|Đổi cự ly|Đổi sân|Rổ di động|Ngõ ngô đồng|Cầu hoàng hôn|Vịnh hải đăng",
    "Vuốt về phía rổ rồi thả để ném|Lần ném đầu tiên bắt đầu tính giờ|Vuốt ngang hơn để bóng bật bảng|Nhắm đón trước hướng rổ đang đi", "Vuốt về phía rổ. Giữ để xem đường bóng. Vuốt dài thì bóng bay cao hơn, vuốt ngang hơn thì bóng đi xa hơn. Kéo về điểm đầu để hủy.",
    "Ném lọt lưới là vào rổ mà không chạm bảng hay vành. Ném bật bảng phải chạm bảng trước khi vào. Qua màn khi còn ít nhất 2 bóng để nhận 3 sao.", "Mỗi lần vào rổ được 2 điểm. Lọt lưới hoặc bật bảng cộng 1. Ném trúng liên tiếp cộng tối đa 3. Lọt lưới liên tiếp cộng thêm 1.",
    "Dùng ← → để chỉnh tầm xa, ↑ ↓ để chỉnh độ cao, phím cách để ném, Esc để hủy hoặc tạm dừng."
  ],
  "tr": [
    "Sokak basketi|Bölümler|30 saniye|Alıştırma|Nasıl oynanır|Duraklatıldı|Devam et|Sesi aç|Sesi kapat|Bölüm seç", "İsabet|Temiz|Panyalı|Seri|Temiz seri|İsabet!|Seri ×{n}|Temiz seri ×{n}|Panyadan sektir|Temiz atış gerekli|Çok kısa|Çok uzak|Çemberden sekti|{n} top kaldı",
    "Puan|Rekor|Yeni rekor|Bölüm geçildi!|Tüm bölümler tamam!|Zaman doldu|Tekrar oyna|Sonraki bölüm|Baştan", "Yakın|Orta|Uzak|Mesafeyi değiştir|Sahayı değiştir|Hareketli pota|Çınar Sokağı|Gün Batımı Köprüsü|Fener Koyu",
    "Potaya doğru kaydırıp bırak|İlk atışta süre başlar|Panyaya çarptırmak için daha yatay kaydır|Potanın gideceği yere nişan al", "Potaya doğru kaydır. Yayı görmek için basılı tut. Uzun kaydırma daha yüksek, yatay kaydırma daha uzak atış sağlar. İptal etmek için başlangıca dön.",
    "Temiz atışta top panyaya ve çembere değmeden girer. Panyalı atışta önce panyaya çarpar. Bölümü en az 2 top artırarak tamamlarsan 3 yıldız alırsın.", "İsabet 2 puan. Temiz veya panyalı atışa 1 puan eklenir. İsabet serisi en fazla 3, art arda temiz atışlar ayrıca 1 puan getirir.",
    "← → ile menzili, ↑ ↓ ile yayı ayarla. Boşluk tuşuyla atış yap. Esc iptal eder veya duraklatır."
  ],
  "id": [
    "Basket Gang|Level|30 detik|Latihan|Cara bermain|Dijeda|Lanjutkan|Aktifkan suara|Matikan suara|Pilih level", "Masuk|Bersih|Pantul papan|Beruntun|Bersih beruntun|Masuk!|Beruntun ×{n}|Bersih ×{n}|Harus kena papan|Harus masuk bersih|Terlalu pendek|Terlalu jauh|Memantul dari ring|Sisa {n} bola",
    "Skor|Terbaik|Rekor baru|Level selesai!|Semua level selesai!|Waktu habis|Main lagi|Level berikutnya|Ulang", "Dekat|Sedang|Jauh|Ubah jarak|Ganti lapangan|Ring bergerak|Gang Platan|Jembatan Senja|Teluk Mercusuar",
    "Usap ke arah ring lalu lepaskan|Waktu mulai saat lemparan pertama|Usap lebih datar agar bola menyentuh papan dulu|Bidik sedikit di depan arah gerak ring", "Usap ke arah ring dan tahan untuk melihat lintasan. Usapan lebih panjang menghasilkan busur lebih tinggi, sedangkan usapan lebih datar membuat bola melaju lebih jauh. Tarik kembali ke titik awal untuk batal.",
    "Bola masuk bersih jika tidak menyentuh papan atau ring. Untuk pantul papan, bola harus mengenai papan sebelum masuk. Selesaikan level dengan setidaknya 2 bola tersisa untuk meraih 3 bintang.", "Tiap bola masuk bernilai 2 poin. Tambah 1 untuk tembakan bersih atau pantul papan, hingga 3 untuk tembakan masuk beruntun, dan 1 lagi untuk tembakan bersih beruntun.",
    "Atur jarak dengan ← → dan lengkungan dengan ↑ ↓. Tekan spasi untuk melempar, Esc untuk membatalkan atau menjeda."
  ],
  "zh-TW": [
    "巷口投籃|闖關|30 秒|練習|玩法|暫停|繼續|開啟聲音|關閉聲音|選關", "投進|空心|擦板|連中|連續空心|進球！|連中 ×{n}|連續空心 ×{n}|需要擦板|要空心進網|短了|過了|碰圈彈出|還剩 {n} 球", "分數|最佳|新紀錄|過關啦！|全線通關！|時間到|再來一局|下一關|重新開始",
    "近|中|遠|切換距離|切換球場|移動籃筐|梧桐巷|落日橋|燈塔灣", "向籃筐輕劃，鬆手投球|首球出手開始計時|劃平一點，讓球先碰板|瞄在籃筐前方，留點提前量", "朝籃筐劃一下。按住看弧線，劃得越長弧線越高，越平投得越遠。拖回起點取消。", "避開籃板和籃圈就是空心。擦板球要先碰到籃板再進。闖關時看剩餘球數，過關時多留兩球就有三星。",
    "投進得 2 分，空心或擦板加 1 分。連中最多再加 3 分，連續空心另加 1 分。", "鍵盤可用左右鍵調遠近，上下鍵調弧度，空格投球，Esc 取消或暫停。"
  ],
  "ru": [
    "Баскетбол во дворе|Уровни|30 сек|Тренировка|Как играть|Пауза|Продолжить|Включить звук|Выключить звук|Выбор уровня", "Попадания|Чистые|От щита|Серия|Чистая серия|Попадание!|Серия ×{n}|Чистая серия ×{n}|Нужен отскок от щита|Бросьте без касания|Слишком короткий|Слишком далеко|Отскок от кольца|Осталось мячей — {n}",
    "Счёт|Рекорд|Новый рекорд|Уровень пройден!|Все уровни пройдены!|Время истекло|Ещё раз|Дальше|Заново", "Близко|Средне|Далеко|Изменить дистанцию|Сменить площадку|Подвижное кольцо|Платановый переулок|Закатный мост|Бухта маяка",
    "Проведите к кольцу и отпустите|Время пойдёт с первого броска|Снизьте дугу, чтобы попасть в щит|Цельтесь чуть впереди движущегося кольца", "Проведите в сторону кольца. Удерживайте, чтобы увидеть дугу. Чем длиннее жест, тем выше бросок. Чем положе дуга, тем дальше полетит мяч. Для отмены вернитесь в начальную точку.",
    "Чистый бросок не касается щита и кольца. Для броска от щита мяч сначала должен удариться о щит. Завершите уровень с запасом хотя бы в 2 мяча и получите 3 звезды.", "Попадание даёт 2 очка. Чистый бросок или отскок от щита добавляет 1 очко. Серия попаданий приносит до 3 дополнительных очков, серия чистых бросков — ещё 1.",
    "← → меняют дальность, ↑ ↓ — высоту дуги. Пробел — бросок, Esc — отмена или пауза."
  ],
  "it": [
    "Canestri nel vicolo|Livelli|30 secondi|Allenamento|Come si gioca|In pausa|Riprendi|Attiva audio|Disattiva audio|Scegli livello", "Canestri|Puliti|Di tabella|Serie|Serie pulita|Canestro!|Serie ×{n}|Serie pulita ×{n}|Usa il tabellone|Serve un tiro pulito|Troppo corto|Troppo lontano|Rimbalzo sul ferro|Palloni rimasti — {n}",
    "Punti|Record|Nuovo record|Livello superato!|Tutti i livelli superati!|Il tempo è scaduto|Rigioca|Prossimo livello|Riavvia", "Vicino|Medio|Lontano|Cambia distanza|Cambia campo|Canestro mobile|Vicolo dei platani|Ponte del tramonto|Baia del faro",
    "Scorri verso il canestro e rilascia|Il tempo parte dal primo tiro|Abbassa la traiettoria per colpire il tabellone|Anticipa il movimento del canestro",
    "Scorri verso il canestro. Tieni premuto per vedere la traiettoria. Un gesto più lungo alza la parabola, uno più orizzontale manda la palla più lontano. Torna al punto iniziale per annullare.", "Un canestro pulito non tocca né il tabellone né il ferro. Per segnare di tabella colpisci prima il tabellone. Supera il livello con almeno 2 palloni rimasti per ottenere 3 stelle.",
    "Ogni canestro vale 2 punti. Un tiro pulito o di tabella ne aggiunge 1. I canestri consecutivi aggiungono fino a 3 punti e i tiri puliti consecutivi ne danno 1 in più.", "Regola la distanza con ← → e la parabola con ↑ ↓. Premi spazio per tirare ed Esc per annullare o mettere in pausa."
  ]
};
const keys='title play rush free help pause resume mute sound levels hit swish bank run pure in combo hot needBank needPure short long rim left score best record win finished over again next retry near mid far dist scene move s0 s1 s2 hint start bankTip lead guide skills points keys'.split(' ');
const dict={};
for(const [lang,lines] of Object.entries(rows)){
  const values=lines.join('|').split('|');
  dict[lang]=Object.fromEntries(keys.map((key,i)=>[key,values[i]]))
}
Object.entries({'zh-CN':'球用完了',en:'Out of shots',ja:'残り 0 球',ko:'공을 다 썼어요',fr:'Plus de tirs',de:'Keine Würfe mehr',es:'Sin tiros', 'pt-BR':'Acabaram os arremessos', "vi": "Hết bóng rồi", "tr": "Toplar bitti", "id": "Bola habis", "zh-TW": "球用完了", "ru": "Мячи закончились", "it": "Palloni esauriti"})
  .forEach(([lang,text])=>dict[lang].lost=text);
const gates={
 'zh-CN':['双路连投','越过红带上方、下方各进一球。碰红带或投失就重新配对。','碰到红带'],
 en:['Split shots','Score above and below the red band in either order. A miss or red crossing resets the pair.','Red crossing'],
 ja:['上下シュート','赤い帯の上下を通して一本ずつ決めよう。外すか赤い帯に当たるとやり直し。','赤い帯に接触'],
 ko:['위아래 슛','빨간 띠 위와 아래로 한 번씩 넣으세요. 빗나가거나 띠에 닿으면 다시 시작해요.','띠에 닿았어요'],
 fr:['Tirs croisés','Marquez une fois au-dessus et une fois sous la bande rouge. Un raté ou un contact annule la paire.','Bande touchée'],
 de:['Doppelwurf','Triff einmal über und einmal unter dem roten Band. Bei Kontakt oder Fehlwurf beginnt das Paar neu.','Band berührt'],
 es:['Tiro doble','Encesta por encima y por debajo de la franja roja. Un fallo o tocar la franja reinicia el par.','Franja tocada'],
 'pt-BR':['Dupla de arremessos','Marque acima e abaixo da faixa vermelha. Um erro ou toque na faixa reinicia a dupla.','Tocou a faixa'],
 vi:['Ném đôi','Ghi điểm một lần trên và một lần dưới dải đỏ. Trượt hoặc chạm dải đỏ thì bắt đầu lại cặp.','Chạm dải đỏ'],
 tr:['Çift atış','Kırmızı şeridin üstünden ve altından birer basket at. Iska veya şeride temas çifti sıfırlar.','Şeride temas'],
 id:['Tembakan ganda','Cetak angka di atas dan di bawah pita merah. Meleset atau menyentuh pita mengulang pasangan.','Pita tersentuh'],
 'zh-TW':['雙路連投','越過紅帶上方、下方各進一球。碰紅帶或投失就重新配對。','碰到紅帶'],
 ru:['Два броска','Забросьте мяч над красной полосой и под ней. Промах или касание полосы сбрасывает пару.','Касание полосы'],
 it:['Doppio tiro','Segna sopra e sotto la fascia rossa. Un errore o un contatto azzera la coppia.','Fascia toccata']
};
for(const [lang,text] of Object.entries(gates))[dict[lang].gate,dict[lang].gateTip,dict[lang].red]=text;
BooplandI18n.register('hoop',dict);
})();
