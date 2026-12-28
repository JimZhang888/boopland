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
    'Gassenbasketball|Etappen|30 Sek.|Training|Spielanleitung|Pause|Weiter|Ton an|Ton aus|Etappen',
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
    "Ném rổ đầu ngõ|Giai đoạn|30 giây|Luyện tập|Cách chơi|Tạm dừng|Tiếp tục|Bật âm|Tắt âm|Giai đoạn", "Bộ|Trống rỗng|Ngân hàng|Đường kẻ|Swish Stripe|Bố ơi!|Đường x{n}|{n} lõi rỗng liên tục|Đưa vào ngân hàng|Thử bắn thật đi|Quá ngắn|Quá xa|Răng ra|Còn {n} viên đạn",
    "Điểm|Kỷ lục|Kỷ lục mới|Đi khỏi sân khấu!|Xong hết!|Thời gian đã hết|Chơi lại|Giai đoạn tiếp theo|Chơi lại", "Gần|Trung|Tháng Tư|Thay đổi khoảng cách|Thay sân|Đi vòng quay|Đường cây bông|Cầu Mặt Trời lặn|Vịnh Beacon",
    "Vẽ lên vòng tròn và thả ra|Bắn đầu tiên bắt đầu đồng hồ|Đánh thẳng vào nó để nó rơi ra khỏi bàn|Đưa vòng quay đi", "Đưa nó tới vòng tròn. Giữ để xem trước. Một cú kéo dài sẽ cho độ cao cao hơn, một cú phẳng sẽ cho độ rộng hơn. Đẩy lại để hủy.",
    "Swing không chạm vào bảng hoặc rìa. Để nó ở ngoài tấm bảng. Dọn sạch một sân khấu với hai phát còn lại để có ba ngôi sao.", "Tìm được 2 cho mỗi cái rổ, cộng thêm 1 cho mỗi cái swish hay bank. Những đường thẳng thêm 3, những đường thẳng liên tiếp thêm 1.",
    "Dùng ← → cho tầm xa, ↑ ↓ cho cao độ, Space để bắn và Esc để hủy hoặc tạm dừng."
  ],
  "tr": [
    "Sokak basketi|Sahneler|30 saniye|Alıştırma|Nasıl oynanır|Duraklatıldı|Devam et|Sesi aç|Sesi kapat|Sahneler", "Başlayın|Boş|Tablo|Çizgi|Swish çizgisi|Kova!|{n}'ye kadar|{n} kez döndü|Bankayı aç|Temiz bir atış dene|Çok kısa|Çok uzak|Çık|Geride {n} atış kaldı",
    "Puan|Rekor|Yeni rekor|Sahne temiz!|Hepsi tamam!|Zaman doldu|Tekrar oyna|Bir sonraki aşama|Baştan", "Yakında|Orta|Baba|Mesafeyi değiştir|Mahkeme değiştir|Hareketli çubuk|Uçak ağaç şeridi|Günbatımı Köprüsü|Lighthouse Cove",
    "Kolyeye doğru kaydırın ve bırakın|İlk atış saatin başlamasını sağlar|Daha düz nişan al, tahtı atmak için|Hareketli halkayı yönet", "Kolyeye doğru kaydır. Önizleme için tut. Daha uzun bir sürüş daha yüksek bir yükseklik verir, daha düz bir sürüş daha fazla bir mesafe verir. İptal etmek için geri kaydır.",
    "Tahta veya çizgiye dokunmadan dön. Bankayı kapatın. Üç yıldız için iki atış kala bir sahneyi temizle.", "Sepete 2, banka veya swish'e 1 kazanırsın. Sıralar 3'e kadar ekleniyor, sıralı swish'ler 1'e kadar.",
    "Kullan ← → menzilli, ↑ ↓ yükseklikli, Space ateş etmek için ve Esc iptal etmek veya durdurmak için."
  ],
  "id": [
    "Basket Gang|Tahap|30 detik|Latihan|Cara bermain|Dijeda|Lanjutkan|Aktifkan suara|Matikan suara|Tahap", "Basket|Kosong|Pembersih|Berturut-turut|Hollow Continuous|Gol!|Streak x{n}|Continuous Hollow Core x {n}|Bank itu dalam|Coba tembakan bersih|Terlalu pendek|Terlalu jauh|Rim keluar|{n} tembakan tersisa",
    "Skor|Terbaik|Rekor baru|Lantai bebas!|Semua selesai!|Waktu habis|Main lagi|Tahap berikutnya|Ulang", "Dekat|Tengah|Ayah|Ubah jarak|Pengganti lapangan|Memindahkan hoop|Lane pohon pesawat|Jembatan Sunset|Lighthouse Bay",
    "Seret ke arah lingkaran dan lepaskan|Tembak pertama memulai jam|Aim flatter untuk bank itu dari papan|Memimpin lingkaran bergerak", "Seret ke arah lingkaran. Pegang untuk pralihat. Semakin lama menyentuh akan lebih tinggi, lebih datar satu rentang lebih. Slide kembali untuk membatalkan.",
    "Swish tanpa menyentuh papan atau rim. Bank itu di luar papan. Kosongkan panggung dengan dua tembakan tersisa untuk tiga bintang.", "Dapatkan 2 per keranjang, ditambah 1 untuk swish atau bank. Streaks menambahkan hingga 3 lagi, swishes berturut-turut 1 lagi.",
    "Gunakan ← → untuk jarak, ↑ ↓ untuk tinggi, Space untuk menembak dan Esc untuk membatalkan atau menghentikan."
  ],
  "zh-TW": [
    "巷口投籃|闖關|30 秒|練習|玩法|暫停|繼續|開啟聲音|關閉聲音|選關", "投進|空心|擦板|連中|連續空心|進球！|連中 ×{n}|連續空心 ×{n}|需要擦板|要空心進網|短了|過了|碰圈彈出|還剩 {n} 球", "分數|最佳|新紀錄|過關啦！|全線通關！|時間到|再來一局|下一關|重新開始",
    "近|中|遠|切換距離|切換球場|移動籃筐|梧桐巷|落日橋|燈塔灣", "向籃筐輕劃，鬆手投球|首球出手開始計時|劃平一點，讓球先碰板|瞄在籃筐前方，留點提前量", "朝籃筐劃一下。按住看弧線，劃得越長弧線越高，越平投得越遠。拖回起點取消。", "避開籃板和籃圈就是空心。擦板球要先碰到籃板再進。闖關時看剩餘球數，過關時多留兩球就有三星。",
    "投進得 2 分，空心或擦板加 1 分。連中最多再加 3 分，連續空心另加 1 分。", "鍵盤可用左右鍵調遠近，上下鍵調弧度，空格投球，Esc 取消或暫停。"
  ],
  "ru": [
    "Баскетбол во дворе|Стажировки|30 сек|Тренировка|Как играть|Пауза|Продолжить|Включить звук|Выключить звук|Стажировки", "Баскетбол|Свиш|Банки|Стрик|Свиш-стрик|Ведро!|Стрик ×{n}|Свишет ×{n}|Банк в|Попробуйте чистый выстрел|Слишком короткий|Слишком далеко|Выброс кольца|Осталось {n} выстрела",
    "Счёт|Рекорд|Новый рекорд|Сцена чиста!|Всё пройдено!|Время истекло|Ещё раз|Следующий этап|Заново", "Близко|Средний|Фар|Изменить расстояние|Изменение суда|Двигающийся обруч|Плейн-Три-Лэйн|Мост Сансет|Бикон-Бей",
    "Смахните в сторону обруч и отпустите|Первый выстрел начинает часы|Цель плоский, чтобы банк его с доски|Ведите движущийся обруч", "Перетащить к обручу. Удерживайте, чтобы просмотреть. Длительное перемещение дает больше высоты, плоский один больше диапазон. Скользите назад, чтобы отменить.",
    "Свиш без прикосновения к доске или ободу. Вкладывай деньги в банк. Очистить этап с двумя выстрелами осталось три звезды.", "Получаете 2 балла за корзину, плюс 1 балл за swish или банк. Стриты добавляют до 3 дополнительных очков, последовательные свиш-игры добавляют еще 1.",
    "← → — дальность, ↑ ↓ — дуга броска, пробел — бросить, Esc — отменить или поставить на паузу."
  ],
  "it": [
    "Canestri nel vicolo|Stage|30 secondi|Allenamento|Come si gioca|In pausa|Riprendi|Attiva audio|Disattiva audio|Stage", "Cestini|Vuoto|Banche|Striscia|Striscia di Swish|Gol!|Striscia ×{n}|Continuo vuoto × {n}|Banca in esso|Prova un colpo pulito|Troppo corto|Troppo lontano|E' uscito|{n} colpi lasciati",
    "Punti|Record|Nuovo best|Libero il palco!|Tutto fatto!|Il tempo è scaduto|Rigioca|La prossima tappa|Riavvia", "Vicino|Metà|Lontano|Cambia distanza|Cambiare il campo|Canestro mobile|Albero di Piante|Ponte del tramonto|Guida di Lighthouse Bay",
    "Scorrere verso il cerchio e rilasciare|Il primo colpo fa partire l'orologio|Mira più piatto per bancarlo fuori dalla tavola|Guida il cerchio in movimento",
    "Scorri verso il cerchio. Un movimento più lungo dà più altezza, un movimento più piatto un'altra gamma. Scorri indietro per annullare.", "Un canestro pulito non tocca né il tabellone né il ferro. Per un tiro di sponda, colpisci prima il tabellone. Completa il livello con due tiri di riserva per ottenere tre stelle.",
    "Guadagna 2 per ogni carrello, più 1 per uno swish o banca. Le strisce aggiungono fino a 3 più, swishes consecutivi un altro 1.", "Uso ← → per la portata, ↑ ↓ per l'altezza, Spazio per sparare e Esc per annullare o mettere in pausa."
  ]
};
const keys='title play rush free help pause resume mute sound levels hit swish bank run pure in combo hot needBank needPure short long rim left score best record win finished over again next retry near mid far dist scene move s0 s1 s2 hint start bankTip lead guide skills points keys'.split(' ');
const dict={};
for(const [lang,lines] of Object.entries(rows)){
  const values=lines.join('|').split('|');
  dict[lang]=Object.fromEntries(keys.map((key,i)=>[key,values[i]]))
}
Object.entries({'zh-CN':'球用完了',en:'Out of shots',ja:'残り 0 球',ko:'공을 다 썼어요',fr:'Plus de tirs',de:'Keine Würfe mehr',es:'Sin tiros', 'pt-BR':'Acabaram os arremessos', "vi": "Không còn đạn nữa", "tr": "Atış yok", "id": "Kehabisan tembakan", "zh-TW": "球用完了", "ru": "Из-за снимков", "it": "Fuori di colpi"})
  .forEach(([lang,text])=>dict[lang].lost=text);
BooplandI18n.register('hoop',dict);
})();
