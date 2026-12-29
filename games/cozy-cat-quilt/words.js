(() => {
  if (!window.BooplandI18n)return;
  const keys = 'title help night count album close undo reset how paw tip done photo next extra again resume best watch lost'.split(' ');
  const rows = {
    'zh-CN': [
      '给猫盖被子','怎么玩','第 {n} 夜','睡着 {x} / {n}','睡眠相册','关闭','撤回上一步','这一夜重来',
      '抓住被角或被边，拖到猫咪的下巴。','小爪子按住了被边。直接拖爪子就能松开。','换一处被边拉一拉，小心另一边露出脚。','都睡着啦','照片已收进相册 · 拉了 {x} 次','下一夜','加映夜','再玩一次','继续','最少拉动 {x} 次','回看照片','照片仅在本次游戏中保留'
    ],
    en: [
      'Tuck In the Cats','How to play','Night {n}','Asleep {x} / {n}','Album','Close','Undo','Restart night',
      'Drag a quilt corner or edge up to a kitten’s chin.','A paw is holding the edge. Drag the paw to free it.','Try a different edge. Watch the paws on the other side.','All asleep','Photo saved · {x} pulls','Next night','Bonus night','Play again','Continue','Fewest pulls · {x}','View photo','Photos will only last this session.'
    ],
    ja: [
      '猫におふとん','遊び方','{n} 日目の夜','すやすや {x} / {n}','アルバム','閉じる','ひとつ戻す','やり直す',
      'ふとんの角や端をつかんで、猫のあごまで引こう。','前足でふとんを押さえているよ。足を引くと離すよ。','反対側の足が出ないように、別の端を引こう。','みんなすやすや','写真を保存したよ · {x} 回','次の夜','おまけの夜','もう一度','続ける','最少 {x} 回','写真を見る','写真は今回のプレイ中だけ残るよ。'
    ],
    ko: [
      '냥이 이불 덮기','놀이 방법','{n}번째 밤','잠든 냥이 {x} / {n}','앨범','닫기','한 번 되돌리기','다시 시작',
      '이불 모서리나 가장자리를 잡고 턱까지 당겨요.','앞발로 이불을 누르고 있어요. 발을 당기면 놓아줘요.','다른 쪽을 당겨 봐요. 반대편 발도 살펴 주세요.','모두 잠들었어요','사진 저장 완료 · {x}번 당김','다음 밤','보너스 밤','다시 하기','계속','최소 {x}번','사진 보기','사진은 이번 게임 동안만 남아요.'
    ],
    fr: [
      'Bonne nuit, minous','Comment jouer','Nuit {n}','Endormis {x} / {n}','Album','Fermer','Annuler','Recommencer',
      'Tire un coin ou un bord de la couette jusqu’au menton.','Une patte retient la couette. Tire dessus pour la libérer.','Essaie un autre bord en surveillant les pattes en face.','Tous endormis','Photo dans l’album · {x} gestes','Nuit suivante','Nuit bonus','Rejouer','Continuer','Record · {x} gestes','Voir la photo','Photos conservées pour cette partie seulement.'
    ],
    de: [
      'Katzen zudecken','Spielanleitung','Nacht {n}','Schlafen {x} / {n}','Album','Schließen','Rückgängig','Nacht neu starten',
      'Zieh die Decke an einer Ecke oder Kante bis ans Kinn.','Eine Pfote hält die Decke fest. Zieh daran, um sie zu lösen.','Zieh an einer anderen Kante. Achte auf die Pfoten gegenüber.','Alle schlafen','Foto im Album · {x} Züge','Weiter','Bonusnacht','Nochmal','Weiter','Rekord · {x} Züge','Foto ansehen','Fotos bleiben nur für diese Runde erhalten.'
    ],
    es: [
      'Arropa a los gatos','Cómo jugar','Noche {n}','Duermen {x} / {n}','Álbum','Cerrar','Deshacer','Reiniciar la noche',
      'Tira de una esquina o un borde de la manta hasta la barbilla.','Una patita sujeta la manta. Tira de ella para soltarla.','Prueba otro borde. Vigila las patas del otro lado.','Todos dormidos','Foto en el álbum · {x} tirones','Siguiente','Noche extra','Repetir','Seguir','Récord · {x} tirones','Ver foto','Las fotos solo durarán esta partida.'
    ],
    'pt-BR': [
      'Cubra os gatinhos','Como jogar','Noite {n}','Dormindo {x} / {n}','Álbum','Fechar','Desfazer','Reiniciar a noite',
      'Puxe um canto ou a borda da coberta até o queixo.','Uma pata está segurando a coberta. Arraste a pata para soltar.','Tente outra borda e fique de olho nas patas do outro lado.','Todos dormindo','Foto no álbum · {x} puxões','Próxima','Noite extra','Jogar de novo','Continuar','Recorde · {x} puxões','Ver foto','As fotos só ficam disponíveis nesta partida.'
    ],
    "vi": [
      "Đắp chăn cho mèo", "Cách chơi", "Đêm {n}", "Đã ngủ {x} / {n}", "Bộ sưu tập", "Đóng", "Hoàn tác", "Bắt đầu lại đêm nay", "Kéo góc hay mép chăn đến cằm mèo.",
      "Chân mèo đang đè mép chăn. Kéo chân ra để gỡ.", "Thử kéo chỗ khác, đừng để hở chân bên kia.", "Tất cả ngủ rồi", "Ảnh đã lưu · {x} lần kéo",
      "Đêm mai", "Đêm thưởng", "Chơi lại", "Tiếp tục", "Ít lần kéo nhất · {x}", "Xem ảnh", "Ảnh chỉ được giữ trong lần chơi này."
    ],
    "tr": [
      "Kediyi ört", "Nasıl oynanır", "Gece {n}", "Uyuyan {x} / {n}", "Albüm", "Kapat", "Geri al", "Geceyi yeniden başlat", "Battaniyenin köşesini veya kenarını kedinin çenesine çek.",
      "Pati örtüyü tutuyor. Serbest bırakmak için patiyi sürükle.", "Başka bir kenardan çek. Öbür taraftaki patiler açıkta kalmasın.", "Hepsi uyuyor", "Fotoğraf kaydedildi · {x} çekiş",
      "Gelecek gece", "Bonus gece", "Tekrar oyna", "Devam", "En az çekiş · {x}", "Fotoğrafı Gör", "Fotoğraflar yalnızca bu oturumda saklanır."
    ],
    "id": [
      "Selimuti Kucing", "Cara bermain", "Malam {n}", "Tidur {x} / {n}", "Album", "Tutup", "Urung", "Ulangi malam ini", "Tarik sudut atau tepi selimut hingga dagu kucing.",
      "Kaki kucing menahan selimut. Geser kakinya agar terlepas.", "Tarik tepi lain. Jangan sampai kaki di sisi seberang terbuka.", "Semua tidur", "Foto disimpan · {x} tarikan",
      "Malam berikutnya", "Malam bonus", "Main lagi", "Lanjut", "Tarikan paling sedikit · {x}", "Lihat foto", "Foto hanya disimpan selama sesi ini."
    ],
    "zh-TW": ["給貓蓋被子","怎麼玩","第 {n} 夜","睡著 {x} / {n}","睡眠相簿","關閉","撤回上一步","這一夜重來","抓住被角或被邊，拖到貓咪的下巴。","小爪子按住了被邊。直接拖爪子就能鬆開。","換一處被邊拉一拉，小心另一邊露出腳。","都睡著啦","照片已收進相簿 · 拉了 {x} 次","下一夜","加映夜","再玩一次","繼續","最少拉動 {x} 次","回看照片","照片僅在本次遊戲中保留"],
    "ru": [
      "Укрой котёнка", "Как играть", "Ночь {n}", "Спят {x} / {n}", "Альбом", "Закрыть", "Отмена", "Начать ночь заново", "Тяни угол или край одеяла до подбородка котёнка.",
      "Лапка держит край одеяла. Потяни за лапку, чтобы освободить его.", "Потяни за другой край. Смотри, чтобы с той стороны не показались лапки.", "Все спят", "Фото сохранено · движений {x}",
      "Следующая ночь", "Бонусная ночь", "Ещё раз", "Продолжить", "Минимум движений · {x}", "Посмотреть фото", "Фотографии сохранятся только до конца сеанса."
    ],
    "it": [
      "Copri i gattini", "Come si gioca", "La notte {n}", "Dormono {x} / {n}", "Album", "Chiudi", "Annulla", "Ricomincia la notte", "Trascina il bordo o un angolo della coperta fino al mento del gatto.",
      "La zampa blocca la coperta. Trascinala per liberare il bordo.", "Tira da un altro punto e controlla che le zampe restino coperte dall’altro lato.", "Tutti addormentati",
      "Foto salvata · {x} tiri", "Prossima notte", "Notte bonus", "Rigioca", "Continua", "Minimo di tiri · {x}", "Vedi foto", "Le foto restano solo per questa sessione."
    ]
  };
  const messages={};
  for(const [lang,values] of Object.entries(rows)) messages[lang]=Object.fromEntries(keys.map((key,i)=>[key,values[i]]));
  for (const [lang,one] of Object.entries({
    en:['Photo saved · 1 pull','Best · 1 pull'],
    fr:['Photo enregistrée · 1 geste','Record · 1 geste'],
    de:['Foto im Album · 1 Zug','Rekord · 1 Zug'],
    es:['Foto en el álbum · 1 tirón','Récord · 1 tirón'],
    'pt-BR':['Foto no álbum · 1 puxão','Recorde · 1 puxão'],
    "vi": ["Ảnh đã lưu · 1 lần kéo","Kỷ lục · 1 lần kéo"],
    "tr": ["Fotoğraf kaydedildi · 1 çekiş","Rekor · 1 çekiş"],
    "id": ["Foto disimpan · 1 tarikan","Terbaik · 1 tarikan"],
    "zh-TW": ["照片已收進相簿 · 拉了 1 次","最少拉動 1 次"],
    "ru": ["Фото сохранено · 1 движение","Рекорд · 1 движение"],
    "it": ["Foto salvata · 1 tiro","Record · 1 tiro"]
  })) {
    [messages[lang].photoOne,messages[lang].bestOne]=one;
  }
  for (const dict of Object.values(messages)){
    dict.photoOne??=dict.photo;
    dict.bestOne??=dict.best;
  }
  const extras={
    'zh-CN':['松手，拍下睡颜吧！','收藏这张照片，重玩时保留','取消收藏','更多照片'],
    en:['Let go to take a photo!','Keep this photo on replays','Remove from favorites','More photos'],
    ja:['手を離して寝顔を撮ろう！','お気に入りにして、再プレイ時も残す','お気に入りから外す','もっと見る'],
    ko:['손을 떼고 사진을 찍어요!','즐겨찾기에 추가해 다시 해도 사진 유지','즐겨찾기 해제','사진 더 보기'],
    fr:['Relâche pour prendre la photo !','Garder cette photo en rejouant','Retirer des favoris','Plus de photos'],
    de:['Loslassen für ein Foto!','Foto beim Wiederholen behalten','Aus Favoriten entfernen','Mehr Fotos'],
    es:['¡Suelta para sacar la foto!','Conservar esta foto al volver a jugar','Quitar de favoritos','Más fotos'],
    'pt-BR':['Solte para tirar a foto!','Manter a foto ao jogar de novo','Remover dos favoritos','Mais fotos'],
    "vi": ["Thả tay để chụp ảnh mèo ngủ!","Yêu thích ảnh này để giữ lại khi chơi lại","Bỏ yêu thích","Thêm ảnh"],
    "tr": ["Fotoğraf çekmek için bırakın!","Tekrar oynarken korumak için favorilere ekle","Favorilerden sil","Daha fazla fotoğraf"],
    "id": ["Lepaskan untuk mengambil foto!","Favoritkan agar foto tetap ada saat bermain ulang","Hapus dari favorit","Lebih banyak foto"],
    "zh-TW": ["鬆手，拍下睡顏吧！","收藏這張照片，重玩時保留","取消收藏","更多照片"],
    "ru": ["Отпусти, чтобы сделать фото!","Добавить в избранное и сохранить при переигровке","Удалить из избранного","Больше фотографий"],
    "it": ["Rilascia per fare una foto!","Salva nei preferiti per tenere la foto quando rigiochi","Rimuovi dai preferiti","Altre foto"]
  };
  for(const [lang,row] of Object.entries(extras)){
    const dict=messages[lang];
    [dict.release,dict.keep,dict.unkeep,dict.more]=row;
  }
  const retained={
    'zh-CN':'保留了收藏的照片 · 这次拉了 {x} 次',
    en:'Favorite kept · Pulls {x}',ja:'お気に入りを残したよ · 今回は {x} 回',
    ko:'즐겨찾기 사진 유지 · 이번에는 {x}번',
    fr:'Photo favorite gardée · Gestes {x}',de:'Lieblingsfoto behalten · Züge {x}',
    es:'Foto favorita guardada · Tirones {x}','pt-BR':'Foto favorita mantida · Puxões {x}', "vi": "Giữ ảnh yêu thích · Lần này kéo {x} lần", "tr": "Favori saklandı · Bu kez {x} çekiş", "id": "Foto favorit tetap ada · {x} tarikan kali ini", "zh-TW": "保留了收藏的照片 · 這次拉了 {x} 次", "ru": "Избранное сохранено · Движений сейчас {x}", "it": "Foto preferita conservata · Stavolta {x} tiri"
  };
  for(const [lang,message] of Object.entries(retained))messages[lang].retained=message;
  const watchKeys=('guard easy pause warmCount timer begin started quiet soon roll kick stretch steal burrow cuddle '+
    'fix chilly awake sleep3 sleep2 sleep1 score great faster warmer rules rating relax start pull empty exposed').split(' ');
  const watch={
    'zh-CN': [
      '守护 {n} 秒','轻松盖被','暂停','暖和 {x} / {n}','距天亮 {n} 秒','松手，开始守护到天亮！',
      '都睡着啦！留意翻身，露脚就补盖。','睡得正香，留意下一次动静。','快天亮了，再陪它们一会儿。',
      '要翻身啦！看它把被子卷到哪边。','后脚动了，小心踢开被子！','伸个大懒腰，留意小脚。','小爪子在抢被子，看看旁边的猫。','往被窝里钻啦，留意被边。','挤在一起睡更香。看看谁露了脚？',
      '顺箭头补盖 · {n} 秒内盖好不扣分','在发冷！再过 {n} 秒就要醒了','冻醒啦！拉回被边，哄它入睡。',
      '天亮啦，好梦','天亮啦，浅眠','天亮啦，没睡稳','保暖 {warmth}% · 惊醒 {wakes} 次',
      '整夜睡得香，睡颜已收入相册。','下次在 8 秒内补盖，别让小猫冻醒。','每次露脚 4 秒内补好，保暖就不减。',
      '都盖好后松手。留意叹号，顺箭头补盖。每次受凉前 4 秒不扣分，之后按整床受凉时长降低保暖率。连续 8 秒才惊醒一次。',
      '保暖至少 90% 且没惊醒得三星，至少 70% 且惊醒不超过一次得两星，其余一星。拉几次都不扣分。',
      '选「轻松盖被」就不限时，全盖好松手即拍照。',
      '右上角往上拉，盖住肚子和后脚。','雪花表示还冷，盖好肚子和后脚。','完成第一夜，收下第一张睡颜。','超时受凉 {n} 秒'
    ],
    en: [
      'Watch · {n}s','Relax','Pause','Warm {x} / {n}','Dawn in {n}s','Let go to watch until dawn.',
      'All asleep! Tuck them back in after they roll.','Sleeping soundly. Watch for a wiggle.','Stay close. It’s almost dawn.',
      'Rolling over! Watch the quilt move.','A kick is coming!','Big stretch! Check those toes.','Quilt thief! Check the next kitten.','Diving under the covers!','Snuggling up. Any paws sticking out?',
      'Pull along the arrow within {n}s for full warmth.','Getting cold! Waking in {n}s.','Wide awake! Pull the quilt back over.',
      'Dawn · Sweet dreams','Dawn · Light sleep','Dawn · Restless','Warmth {warmth}% · Woken {wakes}×',
      'A cozy night! Photo saved to the album.','Cover them within 8s to avoid waking them.','Tuck them in within 4s to keep full warmth.',
      'Let go when all are covered. Watch for ! and follow the arrow. Only time with a cold bed beyond 4s per spell reduces warmth. At 8s it counts as one wake-up.',
      '3 stars for 90% warmth or more with no wake-ups. 2 for at least 70% with at most one wake-up. Otherwise 1. Pull as often as you like.',
      'Relax has no timer. Cover everyone and let go for a photo.',
      'Pull the top right corner up over tummy and paws.','Snowflake? Cover tummy and back paws.','Finish a night to collect your first photo.','Cold past grace · {n}s'
    ],
    ja: [
      '見守る · {n}秒','のんびり','一時停止','ぽかぽか {x} / {n}','朝まで {n}秒','手を離して朝まで見守ろう。',
      'みんな寝たよ。寝返りをうったらかけ直そう。','すやすや。モゾモゾしたら注目。','もうすぐ朝。あと少しだよ。',
      '寝返りだ！ふとんの動きに注目。','後ろ足で蹴りそう！','ぐーんと伸びるよ。足元に注目。','ふとんを独り占め！隣の子は大丈夫？','ふとんにもぐるよ。','寄り添って眠るよ。足は出ていない？',
      'あと{n}秒以内に矢印の方へ引こう。','寒いよ！あと{n}秒で起きちゃう。','起きちゃった！かけ直そう。',
      '朝だよ・ぐっすり','朝だよ・浅い眠り','朝だよ・寝不足','ぬくもり {warmth}% · 目覚め {wakes}回',
      'いい夢を見たね。写真をアルバムに入れたよ。','8秒以内にかけ直して、起こさないようにしよう。','4秒以内ならぬくもりは減らないよ。',
      'みんなにかけたら手を離そう。「！」に注目して矢印の方へ。寒い時間が4秒を超えた分だけベッド全体のぬくもりが減り、8秒続くと一度だけ目が覚めるよ。',
      'ぬくもり90%以上で目覚めゼロなら星3つ。70%以上で1回以内なら星2つ。それ以外は星1つ。何度引いても大丈夫。',
      '「のんびり」は時間制限なし。全員にかけて手を離すと撮影するよ。',
      '右上の角を引き上げて、おなかと後ろ足にかけよう。','雪の印は寒い合図。おなかと後ろ足にかけよう。','最初の夜を終えると写真がもらえるよ。','冷えた時間 {n}秒'
    ],
    ko: [
      '{n}초 돌보기','느긋하게','일시 정지','따뜻해요 {x} / {n}','아침까지 {n}초','손을 떼고 아침까지 지켜봐요.',
      '모두 잠들었어요! 뒤척이면 다시 덮어 줘요.','새근새근. 꼼지락대면 살펴봐요.','곧 아침이에요. 조금만 더 함께해요.',
      '뒤집으려 해요! 이불이 어디로 갈까요?','뒷발로 이불을 차려 해요!','쭉 기지개를 켜요. 발을 살펴봐요.','이불을 뺏어 가요! 옆 친구를 봐요.','이불 속으로 쏙 들어가요.','꼭 붙어 자요. 발이 나왔나요?',
      '{n}초 안에 화살표를 따라 덮어 줘요.','추워요! {n}초 뒤에 깨겠어요.','깼어요! 이불을 당겨 재워 줘요.',
      '아침 · 꿀잠','아침 · 선잠','아침 · 뒤척였어요','온기 {warmth}% · 깬 횟수 {wakes}회',
      '포근한 밤! 사진을 앨범에 담았어요.','8초 안에 다시 덮으면 깨지 않아요.','4초 안에 덮으면 온기가 줄지 않아요.',
      '모두 덮고 손을 떼요. 느낌표를 보고 화살표를 따라 당겨요. 추울 때마다 4초를 넘긴 시간만큼 침대의 온기가 줄고 8초가 되면 한 번 깨요.',
      '온기 90% 이상, 깨지 않으면 별 3개. 70% 이상, 한 번 이하로 깨면 별 2개. 그 외에는 별 1개예요. 몇 번 당겨도 돼요.',
      '느긋하게 모드에는 시간제한이 없어요. 모두 덮고 손을 떼면 사진을 찍어요.',
      '오른쪽 위 모서리를 올려 배와 뒷발을 덮어요.','눈송이가 보이면 배와 뒷발을 덮어요.','첫날 밤을 마치면 사진이 생겨요.','추위 초과 {n}초'
    ],
    fr: [
      'Veille · {n} s','Détente','Pause','Au chaud {x} / {n}','Aube dans {n} s','Relâche pour veiller jusqu’à l’aube.',
      'Tous endormis ! Recouvre-les après chaque pirouette.','Quel calme ! Guette le moindre mouvement.','Encore un peu, le jour se lève.',
      'Il se retourne ! Suis la couette.','Attention au coup de patte !','Il s’étire. Surveille ses pattes.','Il tire la couette ! Regarde son voisin.','Il plonge sous la couette !','Ils se blottissent. Des pattes à l’air ?',
      'Suis la flèche sous {n} s pour garder la chaleur.','Il a froid ! Réveil dans {n} s.','Le froid l’a réveillé ! Recouvre-le.',
      'Aube · Beaux rêves','Aube · Sommeil léger','Aube · Nuit agitée','Chaleur {warmth}% · Réveils {wakes}',
      'Belle nuit ! Photo dans l’album.','Recouvre-les en moins de 8 s pour éviter un réveil.','Recouvre-les en 4 s pour garder la chaleur.',
      'Relâche quand tous sont couverts. Guette le « ! » et suis la flèche. Seul le temps au froid au-delà de 4 s par épisode réduit la chaleur du lit. À 8 s, on compte un seul réveil.',
      '3 étoiles dès 90 % sans réveil, 2 dès 70 % avec un réveil au plus, sinon 1. Tire autant de fois que tu veux.',
      'Détente, sans chrono. Couvre tout le monde et relâche pour la photo.',
      'Remonte le coin droit sur le ventre et les pattes.','Un flocon ? Couvre le ventre et les pattes arrière.','Termine une nuit pour obtenir ta première photo.','Froid en trop · {n} s'
    ],
    de: [
      'Wache · {n} s','Entspannt','Pause','Warm {x} / {n}','Morgen in {n} s','Lass los und wache bis zum Morgen.',
      'Alle schlafen! Nach dem Umdrehen wieder zudecken.','Alles ruhig. Achte auf Bewegungen.','Bleib noch kurz. Es wird bald hell.',
      'Gleich dreht es sich! Achte auf die Decke.','Gleich strampelt es!','Es streckt sich. Schau auf die Pfoten.','Deckendieb! Schau nebenan nach.','Es kriecht unter die Decke.','Kuschelzeit! Schauen Pfoten heraus?',
      'Folge in {n} s dem Pfeil, damit es warm bleibt.','Es friert! In {n} s wacht es auf.','Aufgewacht! Zieh die Decke zurück.',
      'Morgen · Schöne Träume','Morgen · Leichter Schlaf','Morgen · Unruhige Nacht','Wärme {warmth}% · Aufgewacht {wakes}×',
      'Gut geschlafen! Foto im Album.','Decke sie vor Ablauf von 8 s wieder zu.','Decke sie in 4 s zu, um die Wärme zu halten.',
      'Lass los, sobald alle zugedeckt sind. Achte auf das ! und folge dem Pfeil. Pro Kältephase sinkt die Bettwärme erst nach 4 s. Nach 8 s zählt einmaliges Aufwachen.',
      '3 Sterne ab 90 % ohne Aufwachen, 2 ab 70 % mit höchstens einmal Aufwachen, sonst 1. Zieh so oft du willst.',
      'Entspannt spielen ohne Zeitlimit. Alle zudecken und fürs Foto loslassen.',
      'Zieh die rechte obere Ecke über Bauch und Pfoten.','Schneeflocke? Decke Bauch und Hinterpfoten zu.','Nach einer Nacht gibt es dein erstes Foto.','Kältezeit · {n} s'
    ],
    es: [
      'Cuidar · {n} s','Sin prisa','Pausa','Al calor {x} / {n}','Amanece en {n} s','Suelta para cuidar hasta el alba.',
      '¡Ya duermen! Tápalos si se dan la vuelta.','Qué tranquilidad. Vigila si se mueven.','Un poquito más. Ya casi amanece.',
      '¡Se da la vuelta! Mira la manta.','¡Va a dar una patada!','Se estira. Mira las patitas.','¡Roba la manta! Mira al de al lado.','¡Se mete bajo la manta!','Se acurrucan. ¿Alguna patita fuera?',
      'Tira siguiendo la flecha en {n} s para conservar el calor.','¡Tiene frío! Se despierta en {n} s.','¡Se despertó! Vuelve a taparlo.',
      'Alba · Dulces sueños','Alba · Sueño ligero','Alba · Noche agitada','Calor {warmth}% · Despertares {wakes}',
      '¡Qué buena noche! Foto en el álbum.','Tápalos antes de 8 s para que no se despierten.','Tápalos en 4 s para conservar el calor.',
      'Suelta cuando estén tapados. Fíjate en el signo ! y sigue la flecha. Solo baja el calor de la cama por el tiempo que pase de 4 s en cada episodio de frío. A los 8 s cuenta un solo despertar.',
      '3 estrellas con al menos 90 % y sin despertares. 2 con al menos 70 % y un despertar como máximo. En otro caso, 1. Tira cuantas veces quieras.',
      'Sin prisa no tiene límite de tiempo. Tapa a todos y suelta para la foto.',
      'Sube la esquina derecha sobre la barriga y las patas.','¿Un copo de nieve? Tapa la barriga y las patas traseras.','Termina una noche para conseguir tu primera foto.','Frío extra · {n} s'
    ],
    'pt-BR': [
      'Cuidar · {n} s','Sem pressa','Pausa','Quentinhos {x} / {n}','Amanhece em {n} s','Solte para cuidar deles até amanhecer.',
      'Todos dormindo! Cubra de novo se virarem.','Tudo calmo. Veja se eles se mexem.','Falta pouco para amanhecer.',
      'Vai virar! Olhe a coberta.','Lá vem um chute!','Vai se espreguiçar. Olhe as patinhas.','Roubou a coberta! Veja o vizinho.','Mergulho na coberta!','Que aconchego! Tem patinhas de fora?',
      'Siga a seta em {n} s para manter o calor.','Que frio! Vai acordar em {n} s.','Acordou! Cubra de novo.',
      'Amanheceu · Bons sonhos','Amanheceu · Sono leve','Amanheceu · Noite agitada','Calor {warmth}% · Despertares {wakes}',
      'Que noite boa! Foto no álbum.','Cubra antes de 8 s para ninguém acordar.','Cubra em 4 s para manter o calor.',
      'Solte quando todos estiverem cobertos. Veja o sinal ! e siga a seta. A cama só perde calor pelo tempo além de 4 s em cada período de frio. Aos 8 s conta um único despertar.',
      '3 estrelas a partir de 90% sem despertar. 2 a partir de 70% com no máximo um despertar. Nos demais casos, 1. Puxe quantas vezes quiser.',
      'Sem pressa não tem limite de tempo. Cubra todos e solte para tirar a foto.',
      'Suba o canto direito sobre a barriga e as patas.','Floco de neve? Cubra a barriga e as patas de trás.','Termine uma noite para ganhar sua primeira foto.','Frio extra · {n} s'
    ],
    "vi": [
      "Canh {n} giây", "Thư giãn", "Tạm dừng", "Ấm {x} / {n}", "Còn {n} giây tới bình minh", "Thả tay rồi canh đến sáng!", "Tất cả ngủ rồi! Nếu mèo trở mình hở chân, kéo chăn đắp lại.",
      "Mèo ngủ say rồi. Chú ý khi mèo lại cựa mình.", "Sắp sáng rồi. Ở bên mèo thêm chút nữa.", "Mèo sắp trở mình! Xem chăn cuốn về bên nào.", "Chân sau cựa rồi! Coi chừng mèo đạp chăn ra.", "Mèo vươn vai! Để mắt tới chân nhé.",
      "Mèo đang giành chăn. Kiểm tra chú bên cạnh.", "Mèo chui vào chăn. Để ý mép chăn nhé.", "Mèo rúc vào nhau ngủ. Chú nào hở chân không?", "Kéo theo mũi tên trong {n} giây để giữ điểm",
      "Lạnh rồi! Còn {n} giây nữa sẽ tỉnh", "Lạnh quá nên mèo tỉnh rồi! Kéo chăn đắp lại.", "Sáng sớm · Giấc mơ ngọt ngào", "Bình minh · Ngủ nông", "Bình minh · Ngủ chập chờn",
      "Độ ấm {warmth}% · Tỉnh {wakes} lần", "Một đêm ấm áp! Bức ảnh đã được lưu vào album.", "Lần sau đắp lại trong 8 giây để mèo không tỉnh vì lạnh.", "Mỗi lần hở chân, đắp lại trong 4 giây để giữ nguyên độ ấm.",
      "Đắp kín rồi thả tay. Thấy dấu chấm than thì kéo theo mũi tên. Mỗi lần hở chăn có 4 giây không trừ điểm. Sau đó độ ấm giảm theo thời gian lạnh của cả giường. Lạnh liên tục 8 giây mới tỉnh một lần.",
      "3 sao nếu giữ ít nhất 90% độ ấm và không tỉnh lần nào. 2 sao nếu giữ ít nhất 70% và tỉnh tối đa một lần. Còn lại 1 sao. Số lần kéo không trừ điểm.",
      "Chọn «Thư giãn» để chơi không giới hạn giờ. Đắp kín rồi thả tay để chụp ảnh.", "Kéo góc trên phải lên, che bụng và chân sau.", "Bông tuyết nghĩa là mèo còn lạnh. Đắp kín bụng và chân sau.",
      "Kết thúc một đêm để thu thập bức ảnh đầu tiên của bạn.", "Bị lạnh quá hạn · {n} giây"
    ],
    "tr": [
      "{n} sn nöbet", "Rahat mod", "Duraklat", "Sıcak {x} / {n}", "Şafağa {n} sn", "Bırak ve gün doğana kadar bekle!", "Hepsi uyudu! Dönünce patileri açıkta kalırsa tekrar ört.",
      "Mışıl mışıl uyuyorlar. Bir sonraki kıpırtıyı izle.", "Şafak yakın. Biraz daha yanlarında kal.", "Kedi dönecek! Battaniyenin hangi yana kaydığına bak.", "Arka pati kıpırdadı. Örtüyü tekmeleyebilir!", "Kedi geriniyor. Patilere dikkat!",
      "Pati battaniyeyi çekiyor. Yanındaki kediye bak.", "Örtünün altına giriyor. Kenarı izle.", "Birbirlerine sokuldular. Açıkta pati var mı?", "{n} sn içinde ok yönünde ört, puan kaybetme",
      "Üşüyor! {n} sn sonra uyanacak", "Üşüdü ve uyandı! Örtüyü çekip tekrar uyut.", "Şafak · Tatlı rüyalar", "Şafak · Hafif uyku", "Şafak · Huzursuz uyku", "Sıcaklık %{warmth} · Uyanma {wakes}",
      "Güzel bir gece! Fotoğraf albümde kaydedildi.", "Üşüyüp uyanmadan 8 sn içinde tekrar ört.", "Sıcaklık düşmesin diye açıkta kalan patileri 4 sn içinde ört.", "Hepsini örtüp bırak. Ünlem görünce ok yönünde tekrar ört. Her açılışta ilk 4 saniye puan kaybetmezsin. Sonra yatakta soğuk geçen süre sıcaklığı düşürür. Kesintisiz 8 saniye soğukta kalınca bir uyanma sayılır.",
      "En az %90 sıcaklık ve sıfır uyanma 3 yıldız, en az %70 ve en çok bir uyanma 2 yıldız, diğer sonuçlar 1 yıldız. Çekiş sayısı puanı etkilemez.", "Rahat modda süre yok. Hepsini örtüp fotoğraf için bırak.",
      "Sağ üst köşeyi yukarı çek. Karnı ve arka patileri ört.", "Kar tanesi hâlâ üşüdüğünü gösterir. Karnı ve arka patileri ört.", "İlk fotoğrafını almak için geceyi bitir.", "Süreyi aşan soğuk · {n} sn"
    ],
    "id": [
      "Jaga {n} dtk", "Santai", "Jeda", "Hangat {x} / {n}", "Fajar dalam {n} detik", "Lepas dan jaga sampai pagi!", "Semua tidur! Selimuti lagi bila kaki terbuka saat berguling.",
      "Tidur nyenyak. Awasi gerakan berikutnya.", "Hampir pagi. Temani mereka sebentar lagi.", "Kucing mau berguling! Lihat ke mana selimut bergeser.", "Kaki belakang bergerak. Selimut bisa tertendang!", "Kucing menggeliat! Perhatikan kakinya.",
      "Ada yang menarik selimut. Periksa kucing di sebelahnya.", "Kucing menyusup ke balik selimut. Awasi tepinya.", "Mereka tidur berdekatan. Ada kaki yang terbuka?", "Ikuti panah dalam {n} dtk agar poin tetap utuh",
      "Kedinginan! Bangun dalam {n} dtk", "Kucing terbangun kedinginan! Tarik selimut agar ia tidur lagi.", "Pagi hari · Mimpi indah", "Pagi hari · Tidur ringan", "Fajar · Tidur gelisah",
      "Hangat {warmth}% · Terbangun {wakes}×", "Malam yang menyenangkan! Foto disimpan ke album.", "Selimuti lagi dalam 8 detik agar kucing tak terbangun kedinginan.",
      "Tutup kembali kaki yang terbuka dalam 4 detik agar kehangatan tetap penuh.", "Selimuti semua lalu lepas. Saat tanda seru muncul, tarik mengikuti panah. Tiap kali terbuka, 4 detik pertama gratis. Setelah itu kehangatan berkurang sesuai lama tempat tidur terkena dingin. Dingin 8 detik berturut-turut dihitung satu kali terbangun.",
      "Minimal 90% tanpa terbangun memberi 3 bintang. Minimal 70% dan paling banyak sekali terbangun memberi 2 bintang. Lainnya 1 bintang. Jumlah tarikan tidak mengurangi poin.",
      "Mode Santai tanpa batas waktu. Selimuti semua lalu lepas untuk memotret.", "Tarik sudut kanan atas ke atas untuk menutupi perut dan kaki belakang.", "Keping salju berarti masih dingin. Tutup perut dan kaki belakang.",
      "Selesaikan malam pertama untuk mendapat foto pertama.", "Dingin melebihi batas · {n} dtk"
    ],
    "zh-TW": [
      "守護 {n} 秒", "輕鬆蓋被", "暫停", "暖和 {x} / {n}", "距天亮 {n} 秒", "鬆手，開始守護到天亮！", "都睡著啦！留意翻身，露腳就補蓋。", "睡得正香，留意下一次動靜。", "快天亮了，再陪它們一會兒。", "要翻身啦！看它把被子捲到哪邊。", "後腳動了，小心踢開被子！",
      "伸個大懶腰，留意小腳。", "小爪子在搶被子，看看旁邊的貓。", "往被窩裡鑽啦，留意被邊。", "擠在一起睡更香。看看誰露了腳？", "順箭頭補蓋 · {n} 秒內蓋好不扣分", "在發冷！再過 {n} 秒就要醒了", "凍醒啦！拉回被邊，哄它入睡。", "天亮啦，好夢", "天亮啦，淺眠", "天亮啦，沒睡穩",
      "保暖 {warmth}% · 驚醒 {wakes} 次", "整夜睡得香，睡顏已收入相簿。", "下次在 8 秒內補蓋，別讓小貓凍醒。", "每次露腳 4 秒內補好，保暖就不減。", "都蓋好後鬆手。留意歎號，順箭頭補蓋。每次受涼前 4 秒不扣分，之後按整床受涼時長降低保暖率。連續 8 秒才驚醒一次。",
      "保暖至少 90% 且沒驚醒得三星，至少 70% 且驚醒不超過一次得兩星，其餘一星。拉幾次都不扣分。", "選「輕鬆蓋被」就不限時，全蓋好鬆手即拍照。", "右上角往上拉，蓋住肚子和後腳。", "雪花表示還冷，蓋好肚子和後腳。", "完成第一夜，收下第一張睡顏。", "超時受涼 {n} 秒"
    ],
    "ru": [
      "Дозор {n} с", "Без таймера", "Пауза", "В тепле {x} / {n}", "До рассвета {n} с", "Отпусти и дежурь до рассвета!", "Все спят! Когда котята повернутся, укрой торчащие лапки.",
      "Крепко спят. Следи за следующим движением.", "Скоро рассвет. Побудь с ними ещё немного.", "Котёнок перевернётся! Смотри, куда потянет одеяло.", "Задняя лапка шевелится. Может сбросить одеяло!",
      "Котёнок потягивается. Следи за лапками.", "Лапка тянет одеяло. Проверь соседнего котёнка.", "Ныряет под одеяло. Следи за краем.", "Прижались друг к другу. У кого торчат лапки?", "Укрой по стрелке за {n} с без потери очков",
      "Мёрзнет! Проснётся через {n} с", "Котёнок проснулся от холода! Подтяни одеяло и убаюкай его.", "Рассвет · Сладкие сны", "Рассвет · Легкий сон", "Рассвет · Беспокойный сон",
      "Тепло {warmth}% · Пробуждений {wakes}", "Уютная ночь! Фото сохранено в альбоме.", "Укрой котят за 8 секунд, чтобы они не проснулись от холода.", "Укрывай лапки за 4 секунды каждый раз, чтобы сохранить тепло.",
      "Укрой всех и отпусти. При виде восклицательного знака подтяни одеяло по стрелке. Первые 4 секунды холода каждый раз без штрафа. Дальше тепло убывает за общее время холода на кровати. После 8 секунд подряд засчитывается пробуждение.",
      "Для 3 звёзд нужно хотя бы 90% тепла без пробуждений. Для 2 звёзд — хотя бы 70% и не больше одного пробуждения. Иначе 1 звезда. За число движений штрафа нет.",
      "Выбери «Без таймера». Укрой всех и отпусти одеяло для фото.", "Потяни правый верхний угол вверх, укрой живот и задние лапки.", "Снежинка значит, что котёнок мёрзнет. Укрой животик и задние лапы.",
      "Заверши первую ночь и получи первый снимок.", "Холод сверх нормы · {n} с"
    ],
    "it": [
      "Veglia {n} s", "Relax", "Pausa", "Al caldo {x} / {n}", "Alba fra {n} s", "Lascia e veglia fino all’alba!", "Dormono tutti! Se si girano e scoprono le zampe, coprile di nuovo.",
      "Dormono profondamente. Occhio al prossimo movimento.", "È quasi l’alba. Resta con loro ancora un po’.", "Si sta girando! Guarda da che parte tira la coperta.", "Si muove la zampa posteriore. Occhio al calcio!",
      "Si stiracchia! Occhio alle zampette.", "Una zampa tira la coperta. Controlla il gatto accanto.", "Si infila sotto la coperta. Tieni d’occhio il bordo.", "Dormono vicini. A chi spuntano le zampe?",
      "Segui la freccia entro {n} s per non perdere punti", "Ha freddo! Si sveglia fra {n} s", "Il freddo l’ha svegliato! Tiragli su la coperta per farlo riaddormentare.",
      "Al mattino presto · Dolci sogni a tutti", "Al mattino presto · Sonno leggero", "Alba · Sonno agitato", "Calore {warmth}% · Risvegli {wakes}",
      "Una notte accogliente! Foto salvata nell'album.", "Ricoprili entro 8 secondi perché non si sveglino dal freddo.", "Ricopri ogni volta le zampe entro 4 secondi per non perdere calore.",
      "Copri tutti e lascia. Quando vedi il punto esclamativo tira nella direzione della freccia. Ogni volta hai 4 secondi senza penalità. Poi il calore cala in base al tempo al freddo sul letto. Dopo 8 secondi consecutivi al freddo conta un risveglio.",
      "Con almeno il 90% di calore e zero risvegli ottieni 3 stelle. Con almeno il 70% e al massimo un risveglio ne ottieni 2. Altrimenti 1. Il numero di tiri non penalizza.",
      "In modalità Relax non c’è limite di tempo. Copri tutti e rilascia per scattare.", "Tira su l’angolo in alto a destra per coprire pancia e zampe posteriori.", "Il fiocco di neve indica freddo. Copri la pancia e le zampe posteriori.",
      "Termina una notte per raccogliere la tua prima foto.", "Freddo oltre il limite · {n} s"
    ]
  };
  for(const [lang,row] of Object.entries(watch)){
    watchKeys.forEach((key,i)=>messages[lang][key]=row[i]);
  }
  const albumNotes={
    'zh-CN':['已保留原先收藏的睡颜。','仅供参考'],
    en:['Your favorite photo was kept.','No effect on stars'],
    ja:['お気に入りの寝顔を残したよ。','星には影響しないよ'],
    ko:['즐겨찾기 사진을 보관했어요.','별점과 무관해요'],
    fr:['Ta photo favorite est conservée.','Sans effet sur les étoiles'],
    de:['Dein Lieblingsfoto bleibt erhalten.','Ohne Einfluss auf die Sterne'],
    es:['Se conservó tu foto favorita.','No afecta a las estrellas'],
    'pt-BR':['Sua foto favorita foi mantida.','Não afeta as estrelas'],
    "vi": ["Đã giữ ảnh yêu thích ban đầu.","Không ảnh hưởng đến các ngôi sao"],
    "tr": ["En sevdiğin fotoğrafı sakladın.","Yıldızlar üzerinde etki yok"],
    "id": ["Foto favoritmu disimpan.","Tidak ada efek pada bintang"],
    "zh-TW": ["已保留原先收藏的睡顏。","僅供參考"],
    "ru": ["Твоя любимая фотография осталась.","Не влияет на звезды"],
    "it": ["La tua foto preferita è stata mantenuta.","Nessun effetto sulle stelle"]
  };
  for(const [lang,notes] of Object.entries(albumNotes))[messages[lang].favorite,messages[lang].reference]=notes;
  const goals={
    'zh-CN':'三星要保暖至少 90%，整夜不惊醒。拉几次都行。',
    en:'3 stars for 90% warmth and no wake-ups. Pull freely.',
    ja:'ぬくもり90%以上で起こさずに星3つ。何度引いてもOK。',
    ko:'온기 90% 이상, 깨지 않으면 별 3개. 여러 번 당겨도 돼요.',
    fr:'3 étoiles dès 90 % sans réveil. Tire à volonté.',
    de:'3 Sterne ab 90 % ohne Aufwachen. Zieh beliebig oft.',
    es:'3 estrellas con 90 % o más y sin despertar. Tira sin límite.',
    'pt-BR':'3 estrelas com 90% ou mais sem acordar. Puxe à vontade.',
    "vi": "Đạt ít nhất 90% độ ấm, không mèo nào thức giấc để nhận 3 sao. Kéo bao lần cũng được.",
    "tr": "En az %90 sıcaklık ve hiç uyanma olmadan 3 yıldız kazan. İstediğin kadar çek.",
    "id": "Raih 3 bintang dengan kehangatan minimal 90% dan tanpa ada yang terbangun. Tarik sesering perlu.",
    "zh-TW": "三星要保暖至少 90%，整夜不驚醒。拉幾次都行。",
    "ru": "Для 3 звёзд сохрани хотя бы 90% тепла и никого не разбуди. Тяни сколько угодно.",
    "it": "Per 3 stelle mantieni almeno il 90% di calore senza risvegli. Tira quante volte vuoi."
  };
  for(const [lang,text] of Object.entries(goals))messages[lang].goal=text;
  const remix={
    "zh-CN": ["变奏夜","按被 ×{n}","松开","拉被盖好猫。翻身顺序会变，可提前按被减轻下一次拉扯。","变奏夜有六种翻身安排。按被只减轻下一次拉扯，猫照常翻身。次数有限，动作开始前可松开。"],
    "en": ["Shuffle","Brace ×{n}","Release","Tuck them in. Turns vary. Brace early to soften the next tug.","Shuffle has six schedules per night. Brace reduces one tug but the cat still moves. Uses are limited. Release before movement to cancel."],
    "ja": ["気まぐれ","押さえる ×{n}","離す","ふとんをかけよう。寝返りの順は毎回変化。先に押さえて次の引きを弱めよう。","気まぐれは一晩に6通り。押さえると次の引きだけが弱まり、猫は動きます。回数制限あり。動く前に離せば取り消せます。"],
    "ko": ["변주","잡기 ×{n}","놓기","이불을 덮어 주세요. 뒤척이는 순서가 달라요. 미리 잡으면 다음 당김이 약해져요.","변주에는 밤마다 여섯 순서가 있어요. 잡아도 고양이는 움직이고 다음 당김만 약해져요. 횟수는 제한되며 움직이기 전 놓으면 취소돼요."],
    "fr": ["Surprise","Tenir ×{n}","Lâcher","Borde les chats. L’ordre change. Tiens avant le prochain tirage pour l’adoucir.","Surprise a six ordres par nuit. Tenir atténue un seul tirage. Le chat bouge quand même. Essais limités. Lâche avant le mouvement pour annuler."],
    "de": ["Zufall","Halten ×{n}","Loslassen","Deck alle zu. Die Reihenfolge wechselt. Halten mildert den nächsten Ruck.","Zufall hat sechs Abläufe je Nacht. Halten dämpft nur den nächsten Ruck. Die Katze bewegt sich trotzdem. Begrenzte Einsätze. Vor der Bewegung loslassen zum Abbrechen."],
    "es": ["Azar","Sujetar ×{n}","Soltar","Arrópalos. Los giros cambian de orden. Sujeta antes del tirón para suavizarlo.","Azar tiene seis secuencias por noche. Sujetar suaviza un tirón, pero el gato se mueve. Usos limitados. Suelta antes del movimiento para cancelar."],
    "pt-BR": ["Sorteio","Segurar ×{n}","Soltar","Cubra os gatos. A ordem muda. Segure antes para suavizar o próximo puxão.","Sorteio tem seis ordens por noite. Segurar reduz um puxão e o gato ainda se mexe. Usos limitados. Solte antes do movimento para cancelar."],
    "vi": ["Đổi lượt","Giữ ×{n}","Thả","Đắp cho mèo. Thứ tự trở mình đổi. Giữ trước để giảm lực kéo tiếp theo.","Đổi lượt có sáu thứ tự mỗi đêm. Giữ chỉ giảm một lần kéo, mèo vẫn động đậy. Số lần có hạn. Thả trước khi mèo động để hủy."],
    "tr": ["Karışık","Tut ×{n}","Bırak","Üstlerini ört. Dönüş sırası değişir. Sonraki çekişi hafifletmek için önceden tut.","Her gece altı farklı sıra var. Tutmak sadece bir çekişi hafifletir, kedi yine döner. Haklar sınırlı. İptal etmek için hareketten önce bırak."],
    "id": ["Acak","Tahan ×{n}","Lepas","Selimuti kucing. Urutannya berubah. Tahan dulu untuk meredam tarikan berikutnya.","Ada enam urutan tiap malam acak. Tahan meredam satu tarikan saja, kucing tetap bergerak. Kesempatan terbatas. Lepas sebelum gerakan untuk membatalkan."],
    "zh-TW": ["變奏夜","按被 ×{n}","鬆開","拉被蓋好貓。翻身順序會變，可提前按被減輕下一次拉扯。","變奏夜有六種翻身安排。按被只減輕下一次拉扯，貓照常翻身。次數有限，動作開始前可鬆開。"],
    "ru": ["Сюрприз","Держать ×{n}","Отпустить","Укрой котят. Порядок меняется. Удержи одеяло заранее, чтобы смягчить рывок.","В режиме «Сюрприз» шесть вариантов на ночь. Удержание смягчает один рывок, но котёнок двигается. Попытки ограничены. Отпусти до движения, чтобы отменить."],
    "it": ["Casuale","Tieni ×{n}","Lascia","Coprili. L’ordine cambia. Tieni la coperta in anticipo per ridurre lo strattone.","Casuale ha sei sequenze per notte. Tieni attenua un solo strattone. Il gatto si muove comunque. Usi limitati. Lascia prima del movimento per annullare."]
  };
  for(const [lang,row] of Object.entries(remix)){
    const text=messages[lang];
    [text.mix,text.brace,text.unbrace,text.mixIntro,text.mixGuide]=row;
  }
  BooplandI18n.register('cozy-cat-quilt',messages);
})();
