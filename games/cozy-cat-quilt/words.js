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
    ]
  };
  const messages={};
  for(const [lang,values] of Object.entries(rows)) messages[lang]=Object.fromEntries(keys.map((key,i)=>[key,values[i]]));
  for (const [lang,one] of Object.entries({
    en:['Photo saved · 1 pull','Best · 1 pull'],
    fr:['Photo enregistrée · 1 geste','Record · 1 geste'],
    de:['Foto im Album · 1 Zug','Rekord · 1 Zug'],
    es:['Foto en el álbum · 1 tirón','Récord · 1 tirón'],
    'pt-BR':['Foto no álbum · 1 puxão','Recorde · 1 puxão']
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
    'pt-BR':['Solte para tirar a foto!','Manter a foto ao jogar de novo','Remover dos favoritos','Mais fotos']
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
    es:'Foto favorita guardada · Tirones {x}','pt-BR':'Foto favorita mantida · Puxões {x}'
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
    'pt-BR':['Sua foto favorita foi mantida.','Não afeta as estrelas']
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
    'pt-BR':'3 estrelas com 90% ou mais sem acordar. Puxe à vontade.'
  };
  for(const [lang,text] of Object.entries(goals))messages[lang].goal=text;
  BooplandI18n.register('cozy-cat-quilt',messages);
})();
