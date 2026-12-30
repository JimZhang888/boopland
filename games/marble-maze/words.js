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
     "Mê cung bi gỗ", "Chọn bàn", "Thử lại", "Tiếp", "Tạm dừng", "Tiếp tục", "Cách chơi", "Đóng", "Viên bi", "Bật âm thanh", "Tắt âm thanh", "Lăn bi tới cờ đỏ và nhặt sao dọc đường.",
     "Kéo để nghiêng bàn\nThả tay để phanh", "Lăn qua nút để mở cổng cùng hình.", "Lăn qua nút cạnh cổng để mở lối tắt.", "Tránh hố đen. Nếu rơi, bi sẽ trở về ngôi sao hoặc nút vừa chạm gần nhất.",
     "Về mốc vừa qua", "Đã mở khóa bi mới!", "Đã qua màn {n}", "Đã qua cả 30 màn!", "Kỷ lục mới!", "Kỷ lục {time}", "Đã nhặt {n} sao",
     "Màn {n}", "Nhanh nhất với 3 sao · {time}", "Kéo nhẹ để lăn chậm, kéo xa để tăng tốc. Cũng có thể dùng phím mũi tên và giữ Shift để chỉnh nhẹ."
   ],
 "tr": [
     "Ahşap bilye labirenti", "Tahta seç", "Tekrar dene", "İleri", "Duraklat", "Devam et", "Nasıl oynanır", "Kapat", "Cam bilye", "Sesi aç", "Sesi kapat", "Bilyeyi kırmızı bayrağa yuvarla, yolda yıldızları topla.",
     "Sürükleyip tahtayı eğ\nFren için bırak", "Aynı şekilli kapıyı açmak için düğmenin üzerinden geç.", "Kestirme yolu açmak için kapının yanındaki düğmeye bas.", "Siyah deliklerden kaçın. Düşersen son yıldıza veya düğmeye dönersin.",
     "Son noktaya dön", "Yeni bilye açıldı!", "{n}. bölüm tamamlandı", "30 bölüm de tamamlandı!", "Yeni rekor!", "Rekor {time}", "{n} yıldız toplandı",
     "Bölüm {n}", "3 yıldızla en iyi süre · {time}", "Yavaş gitmek için biraz, hızlanmak için daha uzağa sürükle. Ok tuşlarıyla da oynayabilir, hassas hareket için Shift tuşunu basılı tutabilirsin."
   ],
 "id": [
     "Labirin Kelereng", "Pilih papan", "Coba lagi", "Lanjut", "Jeda", "Lanjutkan", "Cara bermain", "Tutup", "Kelereng", "Nyalakan suara", "Matikan suara", "Gulirkan kelereng ke bendera merah sambil mengumpulkan bintang.",
     "Seret untuk memiringkan\nLepas untuk mengerem", "Lewati tombol untuk membuka gerbang yang bentuknya sama.", "Lewati tombol di dekat gerbang untuk membuka jalan pintas.", "Hindari lubang hitam. Jika jatuh, kelereng kembali ke bintang atau tombol terakhir.",
     "Kembali ke pos terakhir", "Kelereng baru terbuka!", "Level {n} selesai", "Semua 30 level selesai!", "Rekor baru!", "Terbaik {time}", "Bintang terkumpul · {n}",
     "Level {n}", "Waktu terbaik dengan 3 bintang · {time}", "Seret sedikit untuk bergerak perlahan, lebih jauh untuk mempercepat. Bisa juga gunakan tombol panah dan tahan Shift untuk gerakan halus."
   ],
 "zh-TW": [
     "滾珠木迷宮", "選擇木盤", "重試", "下一關", "暫停", "繼續", "玩法", "關閉", "玻璃珠", "開啟聲音", "關閉聲音", "滾到紅旗處，沿途收集星星。", "拖曳傾斜木盤\n鬆手剎車", "壓下按鈕，開啟同形閘門。", "踩下門邊按鈕，抄近路。", "避開黑洞，掉落會回到最近的星星或按鈕。",
     "回到上一處", "解鎖了新玻璃珠！", "第 {n} 關完成", "30 關全部完成！", "新紀錄！", "最快 {time}", "已收集 {n} 顆星", "第 {n} 關", "收齊三顆星的最快時間 {time}", "輕拖慢滾，拖遠加速。也可用方向鍵，按住 Shift 微調。"
   ],
 "ru": [
     "Лабиринт с шариком", "Выбор поля", "Ещё раз", "Далее", "Пауза", "Продолжить", "Как играть", "Закрыть", "Шарики", "Включить звук", "Выключить звук", "Доведи шарик до красного флага, собирая звёзды по пути.",
     "Тяни для наклона\nОтпусти, чтобы затормозить", "Прокатись по кнопке, чтобы открыть ворота с тем же знаком.", "Нажми шариком на кнопку у ворот, чтобы сократить путь.",
     "Обходи чёрные лунки. При падении шарик вернётся к последней звезде или кнопке.", "К последней отметке", "Открыт новый шарик!", "Уровень {n} пройден",
     "Все 30 уровней пройдены!", "Новый рекорд!", "Рекорд {time}", "Собрано звёзд · {n}", "Уровень {n}", "Рекорд с 3 звёздами · {time}", "Чем дальше тянешь, тем быстрее катится шарик. Можно управлять стрелками. Для точных движений удерживай Shift."
   ],
 "it": [
     "Labirinto di legno", "Scegli la pista", "Riprova", "Avanti", "Pausa", "Riprendi", "Come si gioca", "Chiudi", "Biglie", "Attiva audio", "Disattiva audio", "Guida la biglia fino alla bandierina rossa e raccogli le stelle.",
     "Trascina per inclinare\nRilascia per frenare", "Passa sul pulsante per aprire il cancello con lo stesso simbolo.", "Passa sul pulsante vicino al cancello per aprire una scorciatoia.",
     "Evita le buche nere. Se cadi, torni all’ultima stella o all’ultimo pulsante.", "Torna all’ultima tappa", "Nuova biglia sbloccata!", "Livello {n} completato", "Completati tutti i 30 livelli!",
     "Nuovo record!", "Record {time}", "Stelle raccolte · {n}", "Livello {n}", "Record con 3 stelle · {time}", "Trascina poco per andare piano e più lontano per accelerare. Puoi anche usare le frecce e tenere premuto Maiusc per piccoli spostamenti."
   ]
 };
 const catalog={};
 for(const [code,lines] of Object.entries(text)) catalog[code]=Object.fromEntries(keys.map((key,i)=>[key,lines[i]]));
 const toolText = {
  "zh-CN": {
    "jump": "轻跃",
    "jumpHint": "轻跃或按 J，然后倾斜。跃过陷坑，空中不能转弯、压开关或穿墙。"
  },
  "en": {
    "jump": "Hop",
    "jumpHint": "Tap Hop or press J, then tilt. Clear pits, but you cannot steer, press plates or cross walls in the air."
  },
  "ja": {
    "jump": "跳ぶ",
    "jumpHint": "跳ぶボタンか J の後に傾ける。穴は越せるが、空中では曲がれず、スイッチや壁は通れない。"
  },
  "ko": {
    "jump": "점프",
    "jumpHint": "점프 또는 J를 누르고 기울이세요. 구멍을 넘지만 공중에서는 방향 조절, 스위치 누르기, 벽 통과가 안 돼요."
  },
  "fr": {
    "jump": "Saut",
    "jumpHint": "Touchez Saut ou J, puis inclinez. Sautez les trous. En vol, impossible de tourner, d’activer une dalle ou de traverser un mur."
  },
  "de": {
    "jump": "Sprung",
    "jumpHint": "Drücke Sprung oder J und kippe das Brett. Überspringe Löcher. Im Flug kannst du weder lenken noch Schalter drücken oder Wände überqueren."
  },
  "es": {
    "jump": "Salto",
    "jumpHint": "Toca Salto o pulsa J e inclina. Salta fosos. En el aire no puedes girar, pulsar placas ni cruzar muros."
  },
  "pt-BR": {
    "jump": "Pulo",
    "jumpHint": "Toque em Pulo ou J e incline. Salte buracos. No ar não dá para virar, acionar placas ou atravessar paredes."
  },
  "vi": {
    "jump": "Nhảy",
    "jumpHint": "Chạm Nhảy hoặc nhấn J rồi nghiêng để vượt hố. Trên không không thể rẽ, ấn công tắc hay qua tường."
  },
  "tr": {
    "jump": "Zıpla",
    "jumpHint": "Zıpla veya J’ye bas, sonra eğ. Çukurları aş. Havadayken dönemez, düğmeye basamaz veya duvar aşamazsın."
  },
  "id": {
    "jump": "Lompat",
    "jumpHint": "Ketuk Lompat atau tekan J lalu miringkan. Lewati lubang. Di udara tidak bisa berbelok, menginjak pelat atau menembus dinding."
  },
  "zh-TW": {
    "jump": "輕躍",
    "jumpHint": "輕躍或按 J，然後傾斜。躍過陷坑，空中不能轉彎、壓開關或穿牆。"
  },
  "ru": {
    "jump": "Прыжок",
    "jumpHint": "Нажмите «Прыжок» или J и наклоните поле. Перепрыгивайте ямы. В полёте нельзя рулить, нажимать плиты или проходить сквозь стены."
  },
  "it": {
    "jump": "Salto",
    "jumpHint": "Tocca Salto o premi J, poi inclina. Salta le buche. In aria non puoi sterzare, premere piastre o superare muri."
  }
};
 for (const code of Object.keys(catalog)) Object.assign(catalog[code],toolText[code]);
 BooplandI18n.register('marble-maze',catalog);
})();