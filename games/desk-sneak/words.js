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
      "Lẻn qua bàn", "Mặt bàn 3D. Chạm mũi tên bên cạnh để đi một ô.", "Cách chơi", "Bật âm", "Tắt âm", "Chọn màn", "Đóng", "Xoay trái", "Xoay phải", "Chờ",
      "Gợi ý một bước", "Lùi một bước", "Chơi lại", "{n} bước", "Huy chương vàng · {n} bước", "Ô sọc đỏ sẽ nguy hiểm ở lượt tới", "Chạm mũi tên lấy sao rồi đến cờ xanh.",
      "Mũi tên đỏ chỉ vị trí tiếp theo của đèn.", "Mỗi bước lên hoặc xuống một tầng sách. Cốc và sách chắn sáng.", "Từ sách đi qua cầu thước để vượt khe bàn.",
      "Vào một ngăn kéo tím để ra ở ngăn còn lại.", "Nhặt đủ sao rồi đến cờ xanh.", "Đã đủ sao. Đến cờ xanh thôi!",
      "Mau rời ô này, đừng đứng chờ!", "Thử đi theo mũi tên vàng.", "Đứng chờ một lượt.", "Hết đường an toàn. Hãy lùi vài bước.", "Lối này bị chặn.",
      "Chạm mũi tên bên cạnh, mỗi lần đi một ô.", "Bị phát hiện rồi!", "Thử lại", "Đã thoát!", "Đã qua tất cả các màn!", "Màn tiếp", "Đã hiểu",
      "Kỷ lục · {n} bước", "Vàng · Đường ngắn nhất", "Đã qua {n} / {total} màn", "Chạm mũi tên bên cạnh để nhặt hết sao, rồi đến cờ xanh. Đèn tuần tra chỉ di chuyển khi bạn đi một bước hoặc chờ một lượt.",
      "Ô sọc đỏ là vùng nguy hiểm ở lượt tới. Nếu dừng ở đó, bạn sẽ bị phát hiện. Mũi tên đỏ chỉ vị trí tiếp theo của đèn tuần tra.", "Cốc và sách chắn ánh sáng. Mỗi bước chỉ lên hoặc xuống được một tầng sách. Đi trên thước để vượt khe bàn.",
      "Các ngăn kéo tím nối thành cặp. Vào ngăn này sẽ ra ở ngăn kia. Kéo mặt bàn để xoay góc nhìn.", "Phím mũi tên hoặc WASD để đi, phím cách để chờ, Q / E để xoay, Z để lùi.",
      "Tránh ô sọc đỏ. Có thể lùi lại một bước.", "Tiếp tục"
    ],
    "tr": [
      "Masadan kaçış", "3B masa. İlerlemek için yanındaki oka dokun.", "Nasıl oynanır", "Sesi aç", "Sesi kapat", "Bir seviye seç", "Kapat", "Sola döndür",
      "Sağa döndür", "Bekle", "Hamle öner", "Geri al", "Baştan", "{n} hamle", "Altın hedefi · {n} hamle", "Kırmızı çizgili yerler sonraki tur tehlikeli",
      "Oklara dokun, yıldızı al ve yeşil bayrağa git.", "Kırmızı ok devriyenin sıradaki yerini gösterir.", "Her adımda bir kitap çık veya in. Kupa ve kitap ışığı keser.",
      "Kitaptan cetvel köprüye geç ve aralığı aş.", "Mor çekmeceden gir, diğerinden çık.", "Tüm yıldızları topla, sonra yeşil bayrağa git.", "Yıldızlar tamam. Yeşil bayrağa git!",
      "Hemen uzaklaş, bekleme!", "Altın oku izle.", "Bir tur bekle.", "Güvenli yol kalmadı. Birkaç hamleyi geri al.", "Bu yol kapalı.", "Yanındaki oka dokunup bir kare ilerle.",
      "Yakalandın!", "Tekrar dene", "Kaçmayı başardın!", "Tüm bölümler tamam!", "Sonraki", "Anladım", "Rekor · {n} hamle", "Altın · En kısa yol", "Geçilen bölüm {n} / {total}",
      "Yanındaki oklara dokun, tüm yıldızları topla ve yeşil bayrağa ulaş. Devriye ışıkları yalnızca adım attığında veya beklediğinde hareket eder.", "Kırmızı çizgili kareler sonraki turda tehlikelidir. Hamleni orada bitirirsen yakalanırsın. Kırmızı ok devriyenin bir sonraki konumunu gösterir.",
      "Kupalar ve kitaplar ışığı keser. Her adımda en fazla bir kitap yüksekliğinde çıkıp inebilirsin. Aralıkları cetvellerden geçerek aş.", "Mor çekmeceler çiftler hâlinde bağlantılıdır. Birinden girince diğerinden çıkarsın. Görünümü döndürmek için masayı sürükle.",
      "Oklar veya WASD ile ilerle. Boşluk bekler, Q / E döndürür, Z geri alır.", "Kırmızı çizgili karelerden kaçın. Son hamleni geri alabilirsin.", "Devam et"
    ],
    "id": [
      "Penyusup di Meja", "Meja 3D. Ketuk panah di sebelahmu untuk bergerak.", "Cara bermain", "Aktifkan suara", "Matikan suara", "Pilih level", "Tutup",
      "Putar ke kiri", "Putar ke kanan", "Tunggu", "Beri petunjuk langkah", "Urungkan langkah", "Ulang", "{n} langkah", "Target emas · {n} langkah", "Petak bergaris merah berbahaya di giliran berikut",
      "Ketuk panah untuk mengambil bintang, lalu menuju bendera hijau.", "Panah merah menunjuk posisi lampu berikutnya.", "Naik atau turun satu buku per langkah. Cangkir dan buku menghalangi cahaya.",
      "Dari buku, seberangi celah lewat jembatan penggaris.", "Masuk ke satu laci ungu untuk keluar dari pasangannya.", "Kumpulkan semua bintang lalu menuju bendera hijau.", "Bintang lengkap. Ayo ke bendera hijau!",
      "Segera pindah, jangan menunggu!", "Ikuti panah emas.", "Tunggu satu giliran.", "Tak ada jalan aman. Urungkan beberapa langkah.", "Jalan ini terhalang.",
      "Ketuk panah di sebelahmu untuk maju satu petak.", "Ketahuan!", "Coba lagi", "Berhasil lolos!", "Semua level selesai!", "Berikutnya", "Paham", "Terbaik · {n} langkah",
      "Emas · Rute terpendek", "Level selesai {n} / {total}", "Ketuk panah di sebelahmu untuk mengumpulkan semua bintang lalu menuju bendera hijau. Lampu patroli hanya bergerak saat kamu melangkah atau menunggu.",
      "Petak bergaris merah berbahaya di giliran berikutnya. Jika berhenti di sana, kamu ketahuan. Panah merah menunjukkan posisi lampu patroli selanjutnya.",
      "Cangkir dan buku menghalangi cahaya. Setiap langkah hanya bisa naik atau turun setinggi satu buku. Seberangi celah lewat penggaris.", "Laci ungu terhubung berpasangan. Masuk ke satu laci untuk keluar dari pasangannya. Seret meja untuk memutar tampilan.",
      "Panah atau WASD untuk bergerak, Spasi untuk menunggu, Q / E untuk memutar, Z untuk mengurungkan langkah.", "Hindari petak bergaris merah. Kamu bisa mengurungkan langkah tadi.",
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
      "Лазутчик на столе", "Объёмный стол. Нажмите на стрелку рядом с собой, чтобы сделать шаг.", "Как играть", "Включить звук", "Выключить звук", "Выбор уровня", "Закрыть",
      "Повернуть влево", "Повернуть вправо", "Ждать", "Показать ход", "Отменить ход", "Заново", "Ходов — {n}", "Цель для золота · Ходов — {n}", "Красные полосы — опасность на следующем ходу",
      "Стрелками дойдите до звезды, затем до зелёного флага.", "Красная стрелка указывает следующий шаг патруля.", "Шаг — одна книга вверх или вниз. Кружки и книги заслоняют свет.",
      "С книги перейдите по линейке через щель в столе.", "Войдите в один фиолетовый ящик и выйдите из другого.", "Соберите все звёзды и дойдите до зелёного флага.", "Звёзды собраны. К зелёному флагу!",
      "Скорее уходите отсюда, не ждите!", "Следуйте за золотой стрелкой.", "Подождите один ход.", "Безопасного пути нет. Отмените несколько ходов.", "Проход закрыт.",
      "Нажмите на соседнюю стрелку, чтобы пройти одну клетку.", "Вас заметили!", "Ещё раз", "Вы выбрались!", "Все уровни пройдены!", "Дальше", "Понятно",
      "Рекорд · Ходов — {n}", "Золото · Кратчайший путь", "Пройдено уровней — {n} / {total}", "Нажимайте на стрелки рядом с собой. Соберите все звёзды и дойдите до зелёного флага. Патрульные фонари двигаются, только когда вы делаете шаг или ждёте.",
      "Клетки с красными полосами опасны на следующем ходу. Если окажетесь там, вас заметят. Красная стрелка показывает, куда шагнёт патруль.", "Книги и кружки закрывают свет. За ход можно подняться или спуститься не больше чем на одну книгу. Через щели переходите по линейкам.",
      "Фиолетовые ящики связаны попарно. Войдите в один, чтобы выйти из другого. Ведите по столу, чтобы повернуть обзор.", "Стрелки или WASD — шаг, пробел — ждать, Q / E — поворот, Z — отмена хода.",
      "Избегайте клеток с красными полосами. Последний ход можно отменить.", "Продолжить"
    ],
    "it": [
      "Furtivo sul tavolo", "Scrivania in 3D. Tocca una freccia vicina per avanzare di una casella.", "Come si gioca", "Attiva audio", "Disattiva audio", "Scegli il livello",
      "Chiudi", "Ruota a sinistra", "Ruota a destra", "Aspetta", "Suggerisci una mossa", "Annulla mossa", "Riavvia", "Mosse {n}", "Obiettivo oro · {n} mosse", "Strisce rosse — pericolo al prossimo turno",
      "Tocca le frecce per prendere la stella, poi raggiungi la bandiera verde.", "La freccia rossa indica la prossima posizione della pattuglia.",
      "Sali o scendi di un libro per passo. Tazze e libri bloccano la luce.", "Dal libro attraversa la fessura sul ponte di righelli.", "Entra in un cassetto viola per uscire dall’altro.",
      "Raccogli tutte le stelle e raggiungi la bandiera verde.", "Stelle al completo. Vai alla bandiera verde!", "Spostati subito, non aspettare!",
      "Segui la freccia dorata.", "Aspetta un turno.", "Non ci sono vie sicure. Annulla qualche mossa.", "Passaggio bloccato.", "Tocca una freccia vicina per muoverti di una casella.",
      "Ti hanno visto!", "Riprova", "Sei in salvo!", "Tutti i livelli completati!", "Avanti", "Capito", "Record · {n} mosse", "Oro · Percorso più breve", "Livelli superati {n} / {total}",
      "Tocca le frecce vicine per raccogliere tutte le stelle, poi raggiungi la bandiera verde. Le luci di pattuglia si muovono solo quando fai un passo o aspetti.",
      "Le caselle a strisce rosse saranno pericolose al prossimo turno. Se ci finisci sopra, ti scoprono. La freccia rossa indica dove andrà la pattuglia.", "Tazze e libri bloccano la luce. A ogni passo puoi salire o scendere al massimo di un libro. Usa i righelli per attraversare le fessure.",
      "I cassetti viola sono collegati a coppie. Entra in uno per uscire dall’altro. Trascina il piano della scrivania per ruotare la vista.", "Frecce o WASD per muoverti, Spazio per aspettare, Q / E per ruotare, Z per annullare.",
      "Evita le caselle a strisce rosse. Puoi annullare l’ultima mossa.", "Riprendi"
    ]
  };
  const moves={
    "zh-CN":["向上","向右","向下","向左"],en:["Move up","Move right","Move down","Move left"],
    ja:["上へ","右へ","下へ","左へ"],ko:["위","오른쪽","아래","왼쪽"],
    fr:["Monter","À droite","Descendre","À gauche"],de:["Nach oben","Nach rechts","Nach unten","Nach links"],
    es:["Arriba","Derecha","Abajo","Izquierda"],"pt-BR":["Cima","Direita","Baixo","Esquerda"],
  "vi": ["Đi lên","Sang phải","Đi xuống","Sang trái"],
  "tr": ["Yukarı","Sağa","Aşağı","Sola"],
  "id": ["Ke atas","Ke kanan","Ke bawah","Ke kiri"],
  "zh-TW": ["向上","向右","向下","向左"],
  "ru": ["Вверх","Вправо","Вниз","Влево"],
  "it": ["In alto","A destra","In basso","A sinistra"]
  };
  const timing={
    "zh-CN": ["长按箭头，左右滑选等待时机。","横滑选时机","← → · 回车","长按箭头，左右滑选等待次数。绿色预演落脚后的下一步，松手按计划走，每次等待都算一步。红色或上下划取消。也能用 Shift 加方向键预演，左右选时机，回车执行。"],
    "en": ["Hold an arrow and slide sideways to time a move.","Slide to time","← → · Enter","Hold an arrow and slide sideways to choose how many turns to wait. Green shows the next choices after arrival. Release to go. Each wait costs one turn. Red or a vertical swipe cancels. Or use Shift + arrow, then ← → and Enter."],
    "ja": ["矢印を長押しして左右に滑らせ、待つ回数を選ぼう。","横に滑らせる","← → · Enter","矢印を長押しして左右に滑らせて待つ回数を選びます。緑なら移動後の次の手が見え、離すと実行。待つたびに１手使います。赤か上下に滑らせると中止。Shift＋矢印、次に左右と Enter でも操作できます。"],
    "ko": ["화살표를 길게 눌러 좌우로 밀면 대기 시간을 골라요.","좌우로 밀기","← → · Enter","화살표를 길게 누르고 좌우로 밀어 기다릴 횟수를 고르세요. 녹색은 도착 후의 상황이에요. 놓으면 이동하고 기다릴 때마다 한 턴이 들어요. 빨간색이거나 위아래로 밀면 취소돼요. Shift+방향키, 좌우, Enter로도 가능해요."],
    "fr": ["Maintenez une flèche et glissez pour régler l’attente.","Glissez de côté","← → · Entrée","Maintenez une flèche et glissez de côté pour choisir le nombre de tours à attendre. Le vert montre les choix après le trajet. Relâchez pour partir. Chaque attente coûte un tour. Rouge ou geste vertical pour annuler. Ou Maj + flèche, puis ← → et Entrée."],
    "de": ["Pfeil halten und seitlich ziehen, um zu warten.","Seitlich ziehen","← → · Eingabe","Pfeil halten und seitlich ziehen, um die Wartezeit zu wählen. Grün zeigt die Optionen nach der Ankunft. Loslassen zum Gehen. Jedes Warten kostet einen Zug. Rot oder senkrechtes Wischen bricht ab. Alternativ Umschalt + Pfeil, dann ← → und Eingabe."],
    "es": ["Mantén una flecha y desliza a los lados para elegir la espera.","Desliza a los lados","← → · Intro","Mantén una flecha y desliza a los lados para elegir cuántos turnos esperar. En verde verás los movimientos al llegar. Suelta para ir. Cada espera cuesta un turno. El rojo o un gesto vertical cancela. También puedes usar Mayús + flecha y luego ← → e Intro."],
    "pt-BR": ["Segure uma seta e deslize para os lados para escolher a espera.","Deslize de lado","← → · Enter","Segure uma seta e deslize para os lados para escolher quantos turnos esperar. Verde mostra as opções após a chegada. Solte para ir. Cada espera custa um turno. Vermelho ou gesto vertical cancela. Ou use Shift + seta, depois ← → e Enter."],
    "vi": ["Giữ mũi tên rồi trượt ngang để chọn số lượt chờ.","Trượt ngang","← → · Enter","Giữ mũi tên, trượt ngang để chọn số lượt chờ. Màu xanh cho biết nước đi sau khi tới nơi. Thả ra để đi. Mỗi lần chờ mất một lượt. Màu đỏ hoặc vuốt dọc để hủy. Hoặc dùng Shift + mũi tên rồi ← → và Enter."],
    "tr": ["Oku basılı tut, bekleme süresi için yana kaydır.","Yana kaydır","← → · Enter","Bir oku basılı tutup yana kaydırarak kaç tur bekleyeceğini seç. Yeşil, varıştan sonraki seçenekleri gösterir. Gitmek için bırak. Her bekleme bir tur sürer. Kırmızıda veya dikey kaydırınca iptal olur. Shift + ok, sonra ← → ve Enter da kullanılabilir."],
    "id": ["Tahan panah dan geser ke samping untuk mengatur waktu tunggu.","Geser ke samping","← → · Enter","Tahan panah dan geser ke samping untuk memilih lama menunggu. Hijau menunjukkan pilihan setelah tiba. Lepaskan untuk pergi. Tiap kali menunggu perlu satu giliran. Merah atau usapan vertikal membatalkan. Bisa juga Shift + panah, lalu ← → dan Enter."],
    "zh-TW": ["長按箭頭，左右滑選等待時機。","橫滑選時機","← → · 回車","長按箭頭，左右滑選等待次數。綠色預演落腳後的下一步，鬆手按計畫走，每次等待都算一步。紅色或上下劃取消。也能用 Shift 加方向鍵預演，左右選時機，回車執行。"],
    "ru": ["Зажмите стрелку и ведите вбок, чтобы выбрать паузу.","Ведите вбок","← → · Enter","Зажмите стрелку и ведите вбок для выбора паузы. Зелёный показывает ходы после прибытия. Отпустите, чтобы идти. Каждое ожидание занимает ход. Красный или движение по вертикали отменяет план. Либо Shift + стрелка, затем ← → и Enter."],
    "it": ["Tieni premuta una freccia e scorri di lato per scegliere l’attesa.","Scorri di lato","← → · Invio","Tieni premuta una freccia e scorri di lato per scegliere quanti turni attendere. Il verde mostra le mosse dopo l’arrivo. Rilascia per partire. Ogni attesa costa un turno. Il rosso o un gesto verticale annulla. Oppure usa Maiusc + freccia, poi ← → e Invio."]
  };
  const catalog={};
  for (const [code,lines] of Object.entries(messages)) {
    catalog[code]=Object.fromEntries(keys.concat(["up","right","down","left","timing","slideTime","keyTime","timingGuide"]).map((key,i)=>[key,[...lines,...moves[code],...timing[code]][i]]));
  }
  BooplandI18n.register("desk-sneak",catalog);
})();
