(() => {
 const keys='title levels retry next pause resume how close skins audioOn audioOff goal drag switch shortcut pit return unlock success finish newBest best stars level collected keys'.split(' ');
 const text={
 'zh-CN':[
 '滚珠木迷宫','选择木盘','重试','下一关','暂停','继续','玩法','关闭','玻璃珠','开启声音','关闭声音',
 '滚到红旗处，沿途收集星星。','拖动倾斜木盘\n松手刹车','压下按钮，打开同形闸门。','踩下门边按钮，抄近路。','避开黑洞，掉落会回到最近的星星或按钮。','回到上一处','解锁了新玻璃珠！','第 {n} 关完成','30 关全部完成！','新纪录！','最快 {time}','已收集 {n} 颗星','第 {n} 关','收齐三颗星的最快时间 {time}','轻拖慢滚，拖远加速。也可用方向键，按住 Shift 微调。'],
 en:[
 'Marble Maze','Boards','Retry','Next','Pause','Resume','How to play','Close','Marbles','Sound on','Sound off',
 'Roll to the red flag. Pick up stars along the way.','Drag to tilt\nRelease to brake','Press a pad to open its matching gate.','Press the pad by a gate for a shortcut.','Avoid holes. Fall in and you return to the last star or pad.','Back to checkpoint','New marble unlocked!','Board {n} cleared','All 30 boards cleared!','New record!','Best {time}','{n} stars collected','Board {n}','Best with 3 stars · {time}','Drag farther to speed up. Or use arrow keys and hold Shift for precision.'],
 ja:[
 '木の玉ころがし','迷路を選ぶ','もう一度','次へ','一時停止','続ける','遊び方','閉じる','ビー玉','音をオン','音をオフ',
 '星を集めながら赤い旗を目指そう。','ドラッグで傾ける\n離すとブレーキ','ボタンを踏むと同じ印の門が開く。','門の横のボタンで近道が開く。','穴に落ちると直前の星かボタンまで戻る。','チェック地点に復帰','新しいビー玉を獲得！','ステージ {n} クリア','全30ステージクリア！','新記録！','最速 {time}','星 {n} 個','ステージ {n}','星3個での最速 {time}','大きくドラッグすると加速。矢印キーでも操作でき、Shift で微調整。'],
 ko:[
 '구슬 미로','미로 선택','다시 하기','다음','일시 정지','계속','게임 방법','닫기','유리구슬','소리 켜기','소리 끄기',
 '별을 모으며 빨간 깃발까지 굴려 보세요.','끌어서 기울이기\n놓으면 제동','발판을 밟으면 같은 모양의 문이 열려요.','문 옆 발판을 밟아 지름길을 여세요.','구멍에 빠지면 마지막 별이나 발판으로 돌아가요.','저장 지점으로 복귀','새 구슬을 얻었어요!','{n}단계 성공','30단계 모두 성공!','신기록!','최고 기록 {time}','모은 별 {n}개','{n}단계','별 3개 최고 기록 {time}','멀리 끌수록 빨라져요. 방향키로 이동하고 Shift로 미세 조정할 수도 있어요.'],
 fr:[
 'Labyrinthe à bille','Plateaux','Rejouer','Suite','Pause','Reprendre','Comment jouer','Fermer','Billes','Activer le son','Couper le son',
 'Visez le drapeau rouge et ramassez les étoiles.','Glissez pour incliner\nLâchez pour freiner','Passez sur le bouton pour ouvrir la porte du même symbole.','Le bouton près de la porte ouvre un raccourci.','Évitez les trous. En cas de chute, retour à la dernière étoile ou au dernier bouton.','Retour au point de passage','Nouvelle bille débloquée !','Plateau {n} réussi','Les 30 plateaux sont réussis !','Nouveau record !','Record · {time}','Étoiles · {n}','Plateau {n}','Record avec 3 étoiles · {time}','Glissez plus loin pour accélérer. Au clavier, utilisez les flèches et maintenez Maj pour ralentir.'],
 de:[
 'Kugellabyrinth','Spielbretter','Nochmal','Weiter','Pause','Fortsetzen','Spielanleitung','Schließen','Murmeln','Ton an','Ton aus',
 'Rolle zur roten Fahne und sammle Sterne.','Ziehen zum Kippen\nLoslassen bremst','Drücke die Taste, um das Tor mit dem gleichen Symbol zu öffnen.','Die Taste am Tor öffnet eine Abkürzung.','Meide Löcher. Nach einem Sturz geht es am letzten Stern oder Schalter weiter.','Zurück zum Kontrollpunkt','Neue Murmel freigeschaltet!','Brett {n} geschafft','Alle 30 Bretter geschafft!','Neuer Rekord!','Bestzeit · {time}','Sterne · {n}','Brett {n}','Bestzeit mit 3 Sternen · {time}','Zieh weiter, um schneller zu rollen. Oder nutze die Pfeiltasten und halte die Umschalttaste zum Feinsteuern.'],
 es:[
 'Laberinto de canicas','Tableros','Reintentar','Siguiente','Pausa','Continuar','Cómo jugar','Cerrar','Canicas','Activar sonido','Silenciar',
 'Llega a la bandera roja y recoge estrellas.','Arrastra para inclinar\nSuelta para frenar','Pisa el botón para abrir la puerta con el mismo símbolo.','El botón junto a la puerta abre un atajo.','Evita los agujeros. Si caes, vuelves a la última estrella o al último botón.','Vuelta al punto de control','¡Nueva canica desbloqueada!','Tablero {n} superado','¡30 tableros superados!','¡Nuevo récord!','Récord · {time}','Estrellas · {n}','Tablero {n}','Récord con 3 estrellas · {time}','Arrastra más lejos para acelerar. También puedes usar las flechas y mantener Mayús para mayor precisión.'],
 'pt-BR':[
 'Labirinto de bolinhas','Tabuleiros','Repetir','Próximo','Pausa','Continuar','Como jogar','Fechar','Bolinhas','Ativar som','Desativar som',
 'Chegue à bandeira vermelha e colete estrelas.','Arraste para inclinar\nSolte para frear','Pise no botão para abrir o portão com o mesmo símbolo.','O botão perto do portão abre um atalho.','Evite buracos. Se cair, você volta à última estrela ou ao último botão.','De volta ao ponto de controle','Nova bolinha desbloqueada!','Tabuleiro {n} concluído','30 tabuleiros concluídos!','Novo recorde!','Recorde · {time}','Estrelas · {n}','Tabuleiro {n}','Recorde com 3 estrelas · {time}','Arraste mais longe para acelerar. Ou use as setas e segure Shift para ter mais precisão.'],
 "vi": [
     "Mê cung bi gỗ", "Bảng", "Thử lại", "Tiếp", "Tạm dừng", "Tiếp tục", "Cách chơi", "Đóng", "Bóng đá", "Bật âm", "Tắt âm", "Đi tới cờ đỏ. Lấy những ngôi sao trên đường đi.",
     "Kéo để nghiêng\nThả ra để phanh", "Nhấn vào một phím để mở cổng tương ứng.", "Nhấn nút ở cổng để tìm đường tắt.", "Tránh lỗ hổng. Vào và trở lại ngôi sao hay nền cuối cùng.",
     "Quay lại điểm kiểm tra", "Bạch kim mới được mở khóa!", "Bảng {n} đã sạch", "Tất cả 30 bảng đã được dọn dẹp!", "Kỷ lục mới!", "Kỷ lục {time}", "{n} ngôi sao đã được thu thập",
     "Bảng {n}", "Được nhất với 3 sao · {time}", "Kéo xa hơn để tăng tốc. Hoặc dùng phím mũi tên và giữ phím Shift để chính xác."
   ],
 "tr": [
     "Ahşap bilye labirenti", "Tahtalar", "Tekrar dene", "İleri", "Duraklat", "Devam et", "Nasıl oynanır", "Kapat", "Cam bilezik", "Ses açık", "Ses kapalı", "Kırmızı bayrağa doğru dön. Yolda yıldızlar topla.",
     "Çevirmeye çek\nFrene bırak", "Bir pad'e basın ve kapıyı aç.", "Kısa yol için kapının yanındaki tuşa basın.", "Deliklere girme. Düştün ve son yıldıza veya pad'e geri döndün.",
     "Kontrol noktasına geri dön", "Yeni mermer kilidi açıldı!", "{n}. tahta temiz", "30 tahta temizlendi!", "Yeni rekor!", "Rekor {time}", "{n} yıldız toplandı",
     "{n}. Tablo", "3 yıldızlı en iyi · {time}", "Hızlanmak için daha uzakta çek. Ya da doğruluk için ok tuşlarını kullanıp Shift tuşunu tut."
   ],
 "id": [
     "Labirin Kelereng", "Opsi", "Coba lagi", "Lanjut", "Jeda", "Lanjutkan", "Cara bermain", "Tutup", "Manik kaca", "Suara aktif", "Suara mati", "Roll ke bendera merah. Ambil bintang di sepanjang jalan.",
     "Seret untuk miring\nLepaskan untuk rem", "Tekan pad untuk membuka gerbang yang sesuai.", "Tekan pad di gerbang untuk jalan pintas.", "Hindari lubang. Terjatuh dan kau kembali ke bintang atau pad terakhir.",
     "Kembali ke checkpoint", "Marble baru dibuka!", "Board {n} kosong", "Semua 30 papan sudah bersih!", "Rekor baru!", "Terbaik {time}", "{n} bintang dikumpulkan",
     "Gerbang {n}", "Terbaik dengan 3 bintang · {time}", "Seret lebih jauh untuk mempercepat. Atau gunakan tombol panah dan tahan Shift untuk presisi."
   ],
 "zh-TW": [
     "滾珠木迷宮", "選擇木盤", "重試", "下一關", "暫停", "繼續", "玩法", "關閉", "玻璃珠", "開啟聲音", "關閉聲音", "滾到紅旗處，沿途收集星星。", "拖曳傾斜木盤\n鬆手剎車", "壓下按鈕，開啟同形閘門。", "踩下門邊按鈕，抄近路。", "避開黑洞，掉落會回到最近的星星或按鈕。",
     "回到上一處", "解鎖了新玻璃珠！", "第 {n} 關完成", "30 關全部完成！", "新紀錄！", "最快 {time}", "已收集 {n} 顆星", "第 {n} 關", "收齊三顆星的最快時間 {time}", "輕拖慢滾，拖遠加速。也可用方向鍵，按住 Shift 微調。"
   ],
 "ru": [
     "Лабиринт с шариком", "Совета", "Ещё раз", "Далее", "Пауза", "Продолжить", "Как играть", "Закрыть", "Мрамор", "Звук вкл.", "Звук выкл.", "Покачивайтесь к красному флагу. Возьмите звезды по пути.",
     "Перетащите для наклона\nОтпуск тормоза", "Нажмите на подушку, чтобы открыть соответствующие ворота.", "Нажмите на клавишу с воротами для короткого пути.",
     "Избегайте отверстий. Падение в и вы возвращаетесь к последней звезде или подушке.", "Вернуться к предыдущему", "Новый мрамор разблокирован!", "Борт {n} очищен",
     "Все 30 досок очищены!", "Новый рекорд!", "Рекорд {time}", "{n} звезды собраны", "Совет {n}", "Лучший с 3 звездами · {time}", "Перетащите дальше, чтобы ускорить. Или использовать клавиши со стрелками и удерживайте Shift для точности."
   ],
 "it": [
     "Labirinto di legno", "Consigli", "Riprova", "Avanti", "Pausa", "Riprendi", "Come si gioca", "Chiudi", "Marmi", "Audio attivo", "Audio spento", "Roll alla bandiera rossa. Raccogliere le stelle lungo la strada.",
     "Trascinare per inclinare\nRilascio al freno", "Premere un pad per aprire il suo cancello corrispondente.", "Premere il pad vicino a un cancello per una scorciatoia.",
     "Evitare i buchi. Cadere e si torna all'ultima stella o pad.", "Torna al checkpoint", "Nuovo marmo sbloccato!", "Board {n} cancellato", "Tutte le 30 schede cancellate!",
     "Nuovo record!", "Record {time}", "{n} stelle raccolte", "Consiglio {n}", "Hotel a 3 stelle · {time}", "Trascinare più lontano per accelerare. Oppure usare i tasti freccia e tenere premuto Shift per la precisione."
   ]
 };
 const catalog={};
 for(const [code,lines] of Object.entries(text)) catalog[code]=Object.fromEntries(keys.map((key,i)=>[key,lines[i]]));
 BooplandI18n.register('marble-maze',catalog);
})();