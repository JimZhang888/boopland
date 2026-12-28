(() => {
  "use strict";
  const keys = "title board help soundOn soundOff levels close ccw cw wait hint undo reset steps par nextLight begin patrol climb bridge drawers goal home alert recommend suggestWait trap blocked tooFar spotted again escaped complete next done best medal progress how1 how2 how3 how4 keys tryHere back".split(" ");
  const messages = {
    "zh-CN": [
      "桌面潜行者","立体桌面，点击相邻箭头移动","玩法说明","打开音效","关闭音效","选择关卡","关闭","向左旋转","向右旋转","等待","提示一步","撤销一步","重新开始","{n} 步","金牌目标 · {n} 步","红纹格下一步有危险",
      "点箭头拿星星，再到绿色小旗。","红箭头指向巡逻灯下一步的位置。","每步可上下一级书本。杯子和书都能挡光。","从书上走过尺桥，跨过桌缝。","走进紫色抽屉，从另一头钻出来。","收齐星星，再到绿色小旗。","星星齐了，去绿色小旗！","快离开这里，别原地等待！","试试金色箭头。","原地等一步。","这条路走不通了，试着撤销几步。","这边走不通。","点身边的箭头，每次走一格。",
      "被发现了！","重试","成功撤离！","全部关卡完成！","下一关","知道了","最佳 · {n} 步","金牌 · 最短路线","已通过 {n} / {total} 关",
      "点身边的箭头收集所有星星，再走到绿旗。走一步或等一次，巡逻灯才会行动。","红纹是下一步的危险区，落在里面就会被发现。灯前的红箭头指向它的下一站。","杯子和书会挡光。每步最多上下一级书，沿尺桥跨过桌缝。","紫色抽屉成对相通，走进去就会从另一头出来。拖动桌面可以转动视角。","方向键或 WASD 移动，空格等待，Q / E 旋转，Z 撤销。","避开红纹格。可以撤销刚才那一步。","继续游戏"
    ],
    en: [
      "Desk Sneak","3D desk. Tap an adjacent arrow to move.","How to play","Turn sound on","Mute","Choose a level","Close","Rotate left","Rotate right","Wait","Show a move","Undo","Restart","{n} moves","Gold in {n} moves","Red stripes mean danger next turn",
      "Tap arrows to get the star, then reach the green flag.","The red arrow shows where the patrol moves next.","Climb one book at a time. Mugs and books block light.","Cross the gap on a ruler bridge.","Purple drawers connect to each other.","Collect all stars and reach the green flag.","All stars collected. Head to the green flag!","Move out of the light. Don’t wait!","Follow the gold arrow.","Wait one turn.","No safe route from here. Undo a few moves.","That way is blocked.","Tap a nearby arrow to move one space.",
      "Spotted!","Retry","Safe getaway!","All levels clear!","Next level","Got it","Best · {n} moves","Gold · shortest route","{n} / {total} levels clear",
      "Tap nearby arrows to collect all stars and reach the green flag. Lights only act when you move or wait.","Red stripes show danger on the next turn. Landing there gets you caught. A red arrow marks the patrol’s next stop.","Mugs and books block light. Go up or down one book at a time. Use rulers to cross gaps.","Step into a purple drawer to pop out of its twin. Drag the desk to rotate the view.","Arrows or WASD to move, Space to wait, Q / E to turn, Z to undo.","Avoid the stripes. You can undo that move.","Resume"
    ],
    ja: [
      "机の上のかくれんぼ","立体の机。隣の矢印をタップして移動","遊び方","音を出す","消音","ステージ選択","閉じる","左に回転","右に回転","待つ","ヒント","一手戻す","やり直す","{n} 手","金メダルは {n} 手","赤いしま模様は次の手で危険",
      "矢印をタップ。星を取って緑の旗へ。","赤い矢印はライトの次の移動先。","本は一段ずつ上り下り。カップや本は光を遮るよ。","定規の橋で隙間を渡ろう。","紫の引き出しは対になっているよ。","星を全部集めて緑の旗へ。","星がそろった！ 緑の旗へ。","ここから離れよう。待つと危険！","金色の矢印に進もう。","一手待とう。","ここからは進めないよ。何手か戻そう。","こちらは通れないよ。","隣の矢印をタップして一マス移動。",
      "見つかった！","もう一度","脱出成功！","全ステージクリア！","次へ","わかった","最短記録 · {n} 手","金メダル · 最短ルート","{n} / {total} クリア",
      "隣の矢印をタップして星を全部集め、緑の旗へ。移動するか待つとライトも動きます。","赤いしま模様のマスに次の手でいると見つかります。赤い矢印はライトの次の移動先です。","カップや本は光を遮ります。本は一段ずつ上り下りし、定規の橋で隙間を渡ります。","紫の引き出しに入るともう一方から出ます。机をドラッグして回転できます。","方向キーまたは WASD で移動、スペースで待機、Q / E で回転、Z で一手戻す。","赤いしま模様を避けよう。一手戻せるよ。","続ける"
    ],
    ko: [
      "책상 위 잠입 작전","입체 책상에서 옆 칸의 화살표를 눌러 이동","게임 방법","소리 켜기","소리 끄기","단계 선택","닫기","왼쪽 회전","오른쪽 회전","대기","힌트","한 수 취소","다시 시작","{n}수","금메달 목표 {n}수","빨간 줄무늬는 다음 차례에 위험해요",
      "화살표를 눌러 별을 얻고 초록 깃발로 가세요.","빨간 화살표는 순찰등이 갈 곳이에요.","책은 한 권씩 오르내려요. 컵과 책은 빛을 막아요.","자로 만든 다리로 틈을 건너세요.","보라색 서랍은 서로 이어져 있어요.","모든 별을 모아 초록 깃발로 가세요.","별을 다 모았어요. 초록 깃발로 가세요!","기다리지 말고 여기를 벗어나세요!","금색 화살표를 따라가세요.","한 번 기다리세요.","안전한 길이 없어요. 몇 수 되돌리세요.","막힌 길이에요.","옆 화살표를 눌러 한 칸 이동하세요.",
      "들켰어요!","다시 도전","탈출 성공!","모든 단계 완료!","다음 단계","확인","최고 기록 · {n}수","금메달 · 최단 경로","{n} / {total}단계 완료",
      "옆 칸 화살표를 눌러 별을 모으고 초록 깃발로 가세요. 이동하거나 기다리면 순찰등도 움직여요.","다음 차례에 빨간 줄무늬 칸에 있으면 들켜요. 빨간 화살표는 순찰등이 갈 곳을 표시해요.","컵과 책은 빛을 막아요. 책은 한 권씩 오르내리고 틈은 자로 만든 다리로 건너세요.","보라색 서랍에 들어가면 다른 서랍으로 나와요. 책상을 드래그해 시점을 돌려 보세요.","방향키 또는 WASD로 이동, 스페이스로 대기, Q / E로 회전, Z로 취소해요.","빨간 줄무늬를 피하세요. 한 수 되돌릴 수 있어요.","계속"
    ],
    fr: [
      "Discrétion sur le bureau","Bureau en 3D. Touchez une flèche voisine pour avancer.","Règles","Activer le son","Couper le son","Niveaux","Fermer","Tourner à gauche","Tourner à droite","Attendre","Indice","Annuler","Recommencer","{n} pas","Or en {n} pas","Rayures rouges = danger au prochain tour",
      "Touchez les flèches. Prenez l’étoile puis rejoignez le drapeau vert.","La flèche rouge indique la prochaine case de la patrouille.","Un livre à la fois. Tasses et livres bloquent la lumière.","Traversez le vide sur une règle.","Les tiroirs violets communiquent.","Prenez les étoiles et rejoignez le drapeau vert.","Toutes les étoiles sont là. Au drapeau vert !","Vite, quittez cette case !","Suivez la flèche dorée.","Attendez un tour.","Aucun passage sûr. Annulez quelques pas.","Passage bloqué.","Touchez une flèche voisine pour avancer d’une case.",
      "Repéré !","Réessayer","Évasion réussie !","Tous les niveaux terminés !","Suite","Compris","Record · {n} pas","Or · trajet optimal","{n} / {total} niveaux terminés",
      "Touchez les flèches pour ramasser les étoiles puis rejoindre le drapeau vert. Les lampes agissent quand vous avancez ou attendez.","Si vous terminez le prochain tour sur les rayures rouges, vous serez repéré. La flèche rouge annonce le déplacement de la patrouille.","Tasses et livres bloquent la lumière. Montez ou descendez d’un livre à la fois. Les règles font office de ponts.","Entrez dans un tiroir violet pour ressortir par l’autre. Faites glisser le bureau pour le tourner.","Flèches ou WASD pour avancer, espace pour attendre, Q / E pour tourner et Z pour annuler.","Évitez les rayures. Vous pouvez annuler ce pas.","Reprendre"
    ],
    de: [
      "Schleichgang am Schreibtisch","3D-Schreibtisch. Zum Gehen einen benachbarten Pfeil antippen.","Spielanleitung","Ton an","Ton aus","Level wählen","Schließen","Nach links drehen","Nach rechts drehen","Warten","Tipp","Zug zurück","Neustart","Zug {n}","Gold mit {n} Zügen","Rot gestreift heißt Gefahr im nächsten Zug",
      "Tippe auf Pfeile. Hol den Stern und geh zur grünen Fahne.","Der rote Pfeil zeigt den nächsten Halt der Wache.","Bücher und Tassen spenden Schatten. Steige Buch für Buch.","Überquere die Lücke auf dem Lineal.","Die lila Schubladen sind verbunden.","Sammle alle Sterne und geh zur grünen Fahne.","Alle Sterne da. Auf zur grünen Fahne!","Geh hier weg. Warte nicht!","Folge dem goldenen Pfeil.","Warte einen Zug.","Kein sicherer Weg mehr. Nimm einige Züge zurück.","Dieser Weg ist versperrt.","Tippe auf einen nahen Pfeil, um ein Feld zu gehen.",
      "Entdeckt!","Nochmal","Entkommen!","Alle Level geschafft!","Weiter","Verstanden","Rekord · {n} Züge","Gold · kürzester Weg","{n} / {total} Level geschafft",
      "Tippe auf die Pfeile, sammle alle Sterne und geh zur grünen Fahne. Die Lampen bewegen sich, wenn du gehst oder wartest.","Endest du im nächsten Zug auf roten Streifen, wirst du entdeckt. Der rote Pfeil zeigt den nächsten Halt der Wache.","Tassen und Bücher blockieren Licht. Steige je ein Buch hoch oder runter. Lineale dienen als Brücken.","Betritt eine lila Schublade und komm aus der anderen heraus. Ziehe zum Drehen über den Tisch.","Pfeile oder WASD zum Gehen, Leertaste zum Warten, Q / E zum Drehen und Z für einen Zug zurück.","Meide die Streifen. Du kannst den Zug zurücknehmen.","Fortsetzen"
    ],
    es: [
      "Sigilo de escritorio","Escritorio en 3D. Toca una flecha cercana para moverte.","Cómo jugar","Activar sonido","Silenciar","Niveles","Cerrar","Girar a la izquierda","Girar a la derecha","Esperar","Pista","Deshacer","Reiniciar","Pasos {n}","Oro en {n} pasos","Rayas rojas = peligro en el próximo turno",
      "Toca las flechas. Toma la estrella y llega a la bandera verde.","La flecha roja marca la próxima parada de la patrulla.","Tazas y libros dan sombra. Sube de libro en libro.","Usa la regla como puente.","Los cajones morados están conectados.","Reúne las estrellas y llega a la bandera verde.","¡Ya las tienes! Ve a la bandera verde.","¡Sal de aquí, no esperes!","Sigue la flecha dorada.","Espera un turno.","Ya no hay ruta segura. Deshaz unos pasos.","Paso bloqueado.","Toca una flecha cercana para moverte una casilla.",
      "¡Te vieron!","Reintentar","¡Escapaste!","¡Completaste todos los niveles!","Siguiente","Entendido","Récord · {n} pasos","Oro · ruta más corta","{n} / {total} niveles superados",
      "Toca las flechas cercanas para recoger todas las estrellas y llegar a la bandera verde. Los focos solo actúan si avanzas o esperas.","Si acabas el próximo turno en las rayas rojas, te verán. La flecha roja marca la próxima parada de la patrulla.","Tazas y libros bloquean la luz. Sube o baja un libro por turno. Usa las reglas para cruzar los huecos.","Entra en un cajón morado para salir por el otro. Arrastra el escritorio para girarlo.","Flechas o WASD para avanzar, espacio para esperar, Q / E para girar y Z para deshacer.","Evita las rayas. Puedes deshacer el último paso.","Continuar"
    ],
    "pt-BR": [
      "Fuga na escrivaninha","Mesa em 3D. Toque em uma seta ao lado para andar.","Como jogar","Ligar som","Desligar som","Fases","Fechar","Girar à esquerda","Girar à direita","Esperar","Dica","Desfazer","Reiniciar","{n} passos","Ouro em {n} passos","Listras vermelhas indicam perigo no próximo turno",
      "Toque nas setas. Pegue a estrela e vá até a bandeira verde.","A seta vermelha mostra a próxima parada da patrulha.","Canecas e livros dão sombra. Suba um livro por vez.","Atravesse o vão pela régua.","As gavetas roxas estão conectadas.","Pegue as estrelas e vá até a bandeira verde.","Você pegou todas! Vá até a bandeira verde.","Saia daqui, não espere!","Siga a seta dourada.","Espere um turno.","Não há rota segura. Desfaça alguns passos.","Caminho bloqueado.","Toque em uma seta ao lado para andar uma casa.",
      "Viram você!","Tentar de novo","Você escapou!","Todas as fases concluídas!","Próxima","Entendi","Recorde · {n} passos","Ouro · rota mais curta","{n} / {total} fases concluídas",
      "Toque nas setas para pegar as estrelas e chegar à bandeira verde. As luzes só agem quando você anda ou espera.","Se terminar o próximo turno nas listras vermelhas, vão ver você. A seta vermelha indica a próxima parada da patrulha.","Canecas e livros bloqueiam a luz. Suba ou desça um livro por vez. Use as réguas para atravessar os vãos.","Entre em uma gaveta roxa para sair pela outra. Arraste a mesa para girar a visão.","Setas ou WASD para andar, espaço para esperar, Q / E para girar e Z para desfazer.","Evite as listras. Você pode desfazer o último passo.","Continuar"
    ],
    "vi": [
      "Lén lút trên bàn", "Bàn 3D. Nhấn vào mũi tên để di chuyển.", "Cách chơi", "Bật âm", "Tắt âm", "Chọn một cấp độ", "Đóng", "Xoay trái", "Xoay phải", "Khoan đã",
      "Hiện hành động", "Hoàn tác", "Chơi lại", "{n} bước", "Vàng trong {n} nước đi", "Đường màu đỏ là nguy hiểm trong vòng tiếp theo", "Nhấn mũi tên để lấy ngôi sao, rồi đến cờ xanh.",
      "Mũi tên đỏ cho thấy nơi tuần tra di chuyển tiếp theo.", "Lên sách một cuốn một lần. Cốc và sách che ánh sáng.", "Vượt qua khoảng cách trên cây cầu.",
      "Những cái hộp màu tím kết nối với nhau.", "Thu thập tất cả các ngôi sao và đạt được lá cờ xanh.", "Tất cả các ngôi sao đã được thu thập. Đi tới cờ xanh!",
      "Tránh xa ánh sáng ra. Đừng đợi!", "Theo mũi tên vàng.", "Chờ một vòng.", "Không có đường an toàn nào từ đây. Hủy một vài bước.", "Đường đó bị chặn.",
      "Nhấn vào mũi tên gần đó để di chuyển một khoảng trống.", "Được!", "Thử lại", "Trốn thoát an toàn!", "Tất cả các tầng đều sạch!", "Màn tiếp", "Đã hiểu",
      "Kỷ lục · {n} bước", "Vàng · đường ngắn nhất", "{n} / {total} cấp độ sạch", "Nhấn vào các mũi tên gần đó để thu thập tất cả các ngôi sao và đến cờ xanh. Đèn chỉ hoạt động khi anh di chuyển hoặc đợi.",
      "Vạch đỏ cho thấy nguy hiểm ở vòng tiếp theo. Nếu hạ cánh ở đó, anh sẽ bị bắt.", "Cốc và sách che ánh sáng. Đi lên hay xuống một cuốn sách một lúc. Dùng thước để vượt qua khoảng cách.",
      "Đi vào một cái thùng màu tím để nhảy ra từ con sinh đôi của nó. Kéo bàn để xoay hình ảnh.", "Mũi tên hoặc WASD để di chuyển, Space để đợi, Q / E để quay, Z để hủy bỏ.",
      "Tránh những vết xước. Anh có thể hủy bước đó.", "Tiếp tục"
    ],
    "tr": [
      "Masada gizlilik", "3D masa. Hareket etmek için yakındaki oklara dokun.", "Nasıl oynanır", "Sesi aç", "Sesi kapat", "Bir seviye seç", "Kapat", "Sola döndür",
      "Sağa döndür", "Bekle", "Bir hareket göster", "Geri al", "Baştan", "{n} hamle", "{n} hamlede altın", "Kırmızı çizgiler bir sonraki turda tehlike demektir",
      "Yıldızı almak için oklara dokun, sonra yeşil bayrağa ulaş.", "Kırmızı ok devriyenin bir sonraki hareket yeridir.", "Bir kitaptan diğerine tırman. Bardaklar ve kitaplar ışığı engeller.",
      "Bir çizgi köprüsünün üstünden geçin.", "Mor çekmeceler birbirlerine bağlanıyor.", "Tüm yıldızları topla ve yeşil bayrağa ulaş.", "Tüm yıldızlar toplandı. Yeşil bayrağa doğru!",
      "Işıktan uzak dur. Bekleme!", "Altın ok'u izle.", "Bir tur bekle.", "Buradan güvenli bir yol yok. Birkaç hareketi geri al.", "O yol kapandı.", "Bir boşluk hareket etmek için yakındaki bir ok'a dokun.",
      "Gözlemlendi!", "Tekrar dene", "Güvenli kaç!", "Tüm katlar temiz!", "Sonraki bölüm", "Anladım", "Rekor · {n} hamle", "Altın · en kısa yol", "{n} / {total} seviye temiz",
      "Tüm yıldızları toplayıp yeşil bayrağa ulaşmak için yakındaki oklara dokun. Işıklar sadece hareket ettiğinizde veya beklediğinizde çalışır.", "Kırmızı çizgiler bir sonraki turda tehlikeyi gösterir. Oraya inersen yakalanırsın. Kırmızı bir ok devriyenin bir sonraki durağını gösteriyor.",
      "Bardaklar ve kitaplar ışığı engeller. Bir kitaptan sonra yukarı ya da aşağı git. Boşlukları doldurmak için çizgi kullan.", "Mor bir çekmeceye gir ve ikizlerini çıkar. Görünümü döndürmek için masayı çekin.",
      "Oklar veya WASD hareket etmek, Uzay beklemek, Q / E dönmek, Z geri almak için.", "Çizgilerden kaçının. Bu hareketi geri alabilirsiniz.", "Devam et"
    ],
    "id": [
      "Penyusup Meja", "Meja 3D. Tekan panah yang berdekatan untuk bergerak.", "Cara bermain", "Aktifkan suara", "Matikan suara", "Pilih tingkat", "Tutup",
      "Putar ke kiri", "Putar ke kanan", "Tunggu", "Tunjukkan sebuah gerakan", "Urung", "Ulang", "{n} langkah", "Emas dalam {n} gerakan", "Garis merah berarti bahaya putaran berikutnya",
      "Tekan panah untuk mendapatkan bintang, lalu mencapai bendera hijau.", "Panah merah menunjukkan di mana patroli bergerak selanjutnya.", "Mendaki satu buku per kali. Cangkir dan buku menghalangi cahaya.",
      "Melintasi celah di jembatan penguasa.", "Laci ungu saling terhubung.", "Kumpulkan semua bintang dan mencapai bendera hijau.", "Semua bintang dikumpulkan. Kembali ke bendera hijau!",
      "Keluar dari cahaya. Jangan tunggu!", "Ikuti panah emas.", "Tunggu satu putaran.", "Tidak ada rute aman dari sini. Batalkan beberapa gerakan.", "Jalan itu terkunci.",
      "Tekan panah di dekatnya untuk pindah satu ruang.", "Ditemukan!", "Coba lagi", "Pelarian aman!", "Semua tingkat aman!", "Level berikut", "Paham", "Terbaik · {n} langkah",
      "Emas · rute terpendek", "{n} / {total} level clear", "Tekan panah di dekatnya untuk mengumpulkan semua bintang dan mencapai bendera hijau. Cahaya hanya bertindak ketika Anda bergerak atau menunggu.",
      "Garis merah menunjukkan bahaya pada putaran berikutnya. Pendaratan di sana membuatmu tertangkap./ Panah merah menandai perhentian patroli berikutnya.",
      "Cangkir dan buku menghalangi cahaya. Pergi ke atas atau ke bawah satu buku per kalinya. Gunakan penguasa untuk melintasi celah.", "Masuk ke laci ungu untuk keluar dari kembarnya. Seret meja untuk memutar tampilan.",
      "Anak panah atau WASD untuk bergerak, Space untuk menunggu, Q / E untuk berputar, Z untuk membatalkan.", "Hindari garis-garis. Kau bisa membatalkan langkah itu.",
      "Lanjutkan"
    ],
    "zh-TW": [
      "桌面潛行者", "立體桌面，點選相鄰箭頭移動", "玩法說明", "開啟音效", "關閉音效", "選擇關卡", "關閉", "向左旋轉", "向右旋轉", "等待", "提示一步", "復原一步", "重新開始", "{n} 步", "金牌目標 · {n} 步", "紅紋格下一步有危險", "點箭頭拿星星，再到綠色小旗。",
      "紅箭頭指向巡邏燈下一步的位置。", "每步可上下一級書本。杯子和書都能擋光。", "從書上走過尺橋，跨過桌縫。", "走進紫色抽屜，從另一頭鑽出來。", "收齊星星，再到綠色小旗。", "星星齊了，去綠色小旗！", "快離開這裡，別原地等待！", "試試金色箭頭。", "原地等一步。", "這條路走不通了，試著復原幾步。",
      "這邊走不通。", "點身邊的箭頭，每次走一格。", "被發現了！", "重試", "成功撤離！", "全部關卡完成！", "下一關", "知道了", "最佳 · {n} 步", "金牌 · 最短路線", "已透過 {n} / {total} 關", "點身邊的箭頭收集所有星星，再走到綠旗。走一步或等一次，巡邏燈才會行動。",
      "紅紋是下一步的危險區，落在裡面就會被發現。燈前的紅箭頭指向它的下一站。", "杯子和書會擋光。每步最多上下一級書，沿尺橋跨過桌縫。", "紫色抽屜成對相通，走進去就會從另一頭出來。拖曳桌面可以轉動視角。", "方向鍵或 WASD 移動，空格等待，Q / E 旋轉，Z 復原。", "避開紅紋格。可以復原剛才那一步。",
      "繼續遊戲"
    ],
    "ru": [
      "Лазутчик на столе", "3D стол. Нажмите соседнюю стрелку, чтобы переместить.", "Как играть", "Включить звук", "Выключить звук", "Выберите уровень", "Закрыть",
      "Повернуть налево", "Повернуть вправо", "Подожди", "Показать ход", "Отмена", "Заново", "Ходов — {n}", "Золото в {n} ходах", "Красные полосы означают опасность следующего хода",
      "Нажмите стрелки, чтобы получить звезду, а затем достичь зеленый флаг.", "Красная стрелка показывает, куда патруль будет двигаться дальше.", "Поднимайтесь по одной книге за раз. Кружки и книги блокируют свет.",
      "Перейти через разрыв на мосту линейке.", "Фиолетовые ящики соединяются друг с другом.", "Соберите все звезды и достичь зеленый флаг.", "Все звезды собраны. Направляйтесь к зеленому флагу!",
      "Убирайся от света. Не ждите!", "Следуйте за золотой стрелкой.", "Подожди минутку.", "Безопасного пути отсюда нет. Отменить несколько ходов.", "Этот путь заблокирован.",
      "Нажмите на близлежащую стрелку, чтобы переместить одно пространство.", "Заметил!", "Ещё раз", "Безопасный побег!", "Все уровни ясные!", "Дальше", "Понятно",
      "Рекорд · Ходов — {n}", "Золото · кратчайший маршрут", "{n}/{total} уровней чисто", "Нажмите на близлежащих стрелок, чтобы собрать все звезды и достичь зеленый флаг. Свет работает только тогда, когда вы двигаетесь или ждете.",
      "Красные полосы указывают на опасность на следующем повороте. Красная стрелка указывает на следующую остановку патруля.", "Кружки и книги блокируют свет. Перейти вверх или вниз по одной книге за раз. Используйте линейки, чтобы пересечь пробелы.",
      "Шаг в фиолетовый ящик, чтобы выпрыгнуть из его близнец. Перетащите стол, чтобы повернуть вид.", "Стрелки или WASD, чтобы двигаться, пространство, чтобы подождать, Q / E, чтобы повернуть, Z, чтобы отменить.",
      "Избегайте полосы. Ты можешь отменить этот ход.", "Продолжить"
    ],
    "it": [
      "Furtivo sul tavolo", "Scrivania in 3D. Toccare una freccia adiacente per spostare.", "Come si gioca", "Attiva audio", "Disattiva audio", "Scegli un livello",
      "Chiudi", "Ruotare a sinistra", "Ruotare a destra", "Aspetta", "Mostra una mossa", "Annulla", "Riavvia", "{n} mosse", "Oro in {n} mosse", "Le strisce rosse significano pericolo al prossimo turno",
      "Toccare le frecce per ottenere la stella, quindi raggiungere la bandiera verde.", "La freccia rossa mostra dove la pattuglia si muove successivamente.",
      "Sali un libro alla volta. Tazze e libri bloccano la luce.", "Attraversare il divario su un ponte righello.", "Cassetti viola si collegano tra loro.",
      "Raccogliere tutte le stelle e raggiungere la bandiera verde.", "Tutte le stelle raccolte. Dirigetevi verso la bandiera verde!", "Uscite dalla luce. Non aspettare!",
      "Seguite la freccia dorata.", "Aspetta un turno.", "Non c'è via sicura da qui. Annullare alcune mosse.", "Quella strada è bloccata.", "Toccare una freccia vicina per spostare uno spazio.",
      "Notato!", "Riprova", "Una fuga sicura!", "Tutti i livelli chiaro!", "Livello dopo", "Capito", "Record · {n} mosse", "Oro · Il percorso più breve", "{n} / {total} livelli chiari",
      "Toccare le frecce vicine per raccogliere tutte le stelle e raggiungere la bandiera verde. Le luci agiscono solo quando ci si muove o si aspetta.",
      "Le strisce rosse indicano il pericolo al turno successivo. Una freccia rossa indica la prossima fermata della pattuglia.", "Tazze e libri bloccano la luce. Vai su o giù un libro alla volta. Usa i righelli per incrociare le lacune.",
      "Entra in un cassetto viola per uscire dal suo gemello. Trascinare la scrivania per ruotare la vista.", "Frecce o WASD per spostare, Spazio per attendere, Q / E per girare, Z per annullare.",
      "Evita le strisce. Puoi annullare quella mossa.", "Riprendi"
    ]
  };
  const moves={
    "zh-CN":["向上","向右","向下","向左"],en:["Move up","Move right","Move down","Move left"],
    ja:["上へ","右へ","下へ","左へ"],ko:["위","오른쪽","아래","왼쪽"],
    fr:["Monter","À droite","Descendre","À gauche"],de:["Nach oben","Nach rechts","Nach unten","Nach links"],
    es:["Arriba","Derecha","Abajo","Izquierda"],"pt-BR":["Cima","Direita","Baixo","Esquerda"],
  "vi": ["Đi lên","Đi sang phải","Di chuyển xuống","Di chuyển sang trái"],
  "tr": ["Yukarı çık","Sağa git","Aşağıya doğru","Sola git"],
  "id": ["Bergerak ke atas","Pindah ke kanan","Bergerak ke bawah","Pindah ke kiri"],
  "zh-TW": ["向上","向右","向下","向左"],
  "ru": ["Движение вверх","Движение вправо","Перейти вниз","Перейти влево"],
  "it": ["Sposta in alto","Spostarsi a destra","Sposta in basso","Spostare a sinistra"]
  };
  const catalog={};
  for (const [code,lines] of Object.entries(messages)) {
    catalog[code]=Object.fromEntries(keys.concat(["up","right","down","left"]).map((key,i)=>[key,[...lines,...moves[code]][i]]));
  }
  BooplandI18n.register("desk-sneak",catalog);
})();
