(() => {
  const keys = ('title|help|retry|previous|next|menu|slow|close|go|pause|resume|gesture|keep|tier|sleep|prank|both|more|moving|partial|dropped|awake|split|spill|jarLeft|bravo|clear|tally|how1|how2|how3').split('|');
  const rows={
    'zh-CN':[
      '抽桌布大师|怎么玩|重来|上一桌|下一桌|选一桌|慢放|关闭|开抽|暂停|继续',
      '按住桌布，朝任意方向快抽|让杯盘都留在桌上|稳住三层蛋糕和杯子|别吵醒小猫，杯子也要站稳|只甩掉红盖果酱罐|只甩掉果酱，别惊醒猫或弄倒蛋糕|还剩 {n} 层|抽布中…|接着抽剩下的布',
      '滑出桌边啦|小猫醒了！|蛋糕散架了！|杯子倒了！|果酱还在桌上|妙手！|成功！|稳住 {a}/{b} · {s} 分',
      '抓住桌布任意一处，朝任意方向快速划动并松手。没抽完可以接着拉。|慢拖会带着杯盘走。沿着桌心直抽，少拐弯、少挪动餐具，用更少的次数赢三星。|有红盖果酱罐时，朝它那侧抽，给它一点滑出桌边的时间。其他东西要留在原处。|晨光早餐|草莓下午茶|高脚杯宴会|双层魔术|午睡时间|果酱恶作剧|双份甜点|碰杯之前|三层障眼法|猫的好梦|果酱潜逃|魔术师的谢幕'
    ],
    en:[
      'Tablecloth Trick|How to play|Retry|Previous|Next|Choose a table|Slow-mo|Close|Play|Pause|Resume',
      'Grab the cloth and flick in any direction|Keep all the dishes on the table|Keep all three tiers and the cups steady|Let the cat sleep and keep the drinks upright|Slide only the red-lidded jam jar off|Lose only the jam. Keep the cat asleep and cake intact.|Layers left · {n}|Pulling…|Pull the rest of the cloth',
      'Over the edge!|The cat woke up!|Cake collapse!|Spilled!|The jam stayed put|Flawless!|Success!|{a}/{b} safe · {s} pts',
      'Grab anywhere on the cloth, swipe quickly and release. Pull again if any cloth remains.|Slow pulls carry dishes along. Pull straight through the middle with minimal drift and as few pulls as possible for three stars.|Aim toward the red lid and allow the jam jar time to slide off. Leave everything else in place.|Early breakfast|Berry teatime|Crystal banquet|Double trick|Catnap|Jam prank|Two cakes|Before the toast|Triple illusion|Sweet dreams|Runaway jam|Curtain call'
    ],
    ja:[
      'テーブルクロスの達人|遊び方|やり直す|前へ|次へ|テーブル選択|スロー|閉じる|遊ぶ|一時停止|再開',
      '布をつかんで好きな方向に素早く引こう|食器を全部テーブルに残そう|３段のケーキとカップを崩さずに|猫を起こさず、飲み物もこぼさずに|赤いふたのジャムだけを落とそう|猫を起こさずケーキを守り、ジャムだけ落とそう|残り {n} 枚|引いています…|残った布を引こう',
      '落ちちゃった！|猫が起きた！|ケーキが崩れた！|こぼれた！|ジャムが残ったよ|お見事！|成功！|無事 {a}/{b} · {s} 点',
      '布の好きな場所をつかみ、素早くスワイプして指を離そう。布が残ったらもう一度。|ゆっくり引くと食器も動くよ。中央を通るようにまっすぐ引いて、食器のずれと回数を抑えれば星３つ。|赤いふたの瓶があれば、そちらに引いてジャムだけが滑り落ちるようにしよう。|朝ごはん|いちごのお茶会|グラスの宴|二枚重ね|お昼寝|ジャムのいたずら|ケーキがふたつ|乾杯の前に|三枚の手品|猫の夢|逃げるジャム|手品のフィナーレ'
    ],
    ko:[
      '식탁보 마술사|게임 방법|다시|이전|다음|식탁 선택|느리게|닫기|시작|일시 정지|계속',
      '식탁보를 잡고 아무 방향으로나 휙 당겨요|그릇을 모두 식탁에 남겨요|3단 케이크와 잔을 지켜요|고양이를 깨우지 말고 잔도 지켜요|빨간 뚜껑의 잼 병만 떨어뜨려요|고양이와 케이크를 지키고 잼만 떨어뜨려요|{n}장 남음|당기는 중…|남은 천을 당겨요',
      '떨어졌어요!|고양이가 깼어요!|케이크가 무너졌어요!|쏟았어요!|잼이 남았어요|완벽해요!|성공!|{a}/{b}개 안전 · {s}점',
      '식탁보 아무 곳이나 잡고 재빨리 밀어 손을 떼세요. 천이 남으면 다시 당겨요.|천천히 당기면 그릇이 따라와요. 가운데를 지나도록 곧게 당겨 그릇을 거의 움직이지 않고 적은 횟수로 끝내면 별 셋!|빨간 뚜껑 쪽으로 당겨 잼 병만 미끄러져 떨어질 시간을 주세요. 나머지는 그대로 두세요.|아침 식사|딸기 티타임|유리잔 연회|두 겹 마술|낮잠 시간|잼 장난|케이크 두 개|건배 직전|세 겹의 환상|고양이의 꿈|도망가는 잼|마지막 무대'
    ],
    fr:[
      'Le tour de nappe|Comment jouer|Rejouer|Précédent|Suite|Choisir une table|Ralenti|Fermer|Jouer|Pause|Reprendre',
      'Tire la nappe d’un coup dans le sens de ton choix|Garde la vaisselle sur la table|Préserve les trois étages et les tasses|Laisse dormir le chat et garde les verres debout|Fais tomber seulement le pot à couvercle rouge|Fais tomber la confiture sans réveiller le chat ni abîmer le gâteau|Nappes restantes · {n}|En mouvement…|Tire le reste de la nappe',
      'Par terre !|Le chat se réveille !|Gâteau écroulé !|Renversé !|Le pot est resté|Bravo !|Réussi !|{a}/{b} sauvés · {s} pts',
      'Saisis la nappe où tu veux, glisse vite et lâche. Recommence si la nappe est encore là.|En tirant lentement, tu entraînes la vaisselle. Vise le centre en ligne droite et limite les écarts et les essais pour gagner trois étoiles.|Tire vers le couvercle rouge. Laisse au pot le temps de glisser hors de la table, sans déplacer le reste.|Petit déjeuner|Goûter aux fraises|Verres à pied|Double tour|Sieste|Pot piégé|Deux desserts|Avant le toast|Triple illusion|Rêve de chat|Pot en fuite|Dernier acte'
    ],
    de:[
      'Tischtuchtrick|Spielanleitung|Nochmal|Zurück|Weiter|Tisch wählen|Zeitlupe|Fertig|Los|Pause|Weiter',
      'Zieh das Tuch schnell in eine beliebige Richtung|Halte das Geschirr auf dem Tisch|Schütze alle drei Etagen und die Tassen|Lass die Katze schlafen und die Gläser stehen|Nur das Glas mit rotem Deckel soll fallen|Nur die Marmelade soll fallen. Schütze Katze und Torte.|Lagen · {n}|In Bewegung…|Zieh das restliche Tuch weg',
      'Heruntergefallen!|Die Katze ist wach!|Torte zerfallen!|Verschüttet!|Das Glas ist noch da|Meisterhaft!|Geschafft!|{a}/{b} sicher · {s} Pkt.',
      'Greif das Tuch an einer beliebigen Stelle, wische schnell und lass los. Zieh bei Bedarf erneut.|Langsames Ziehen bewegt das Geschirr mit. Zieh gerade durch die Mitte. Wenig Versatz und wenige Züge bringen drei Sterne.|Zieh in Richtung des roten Deckels. Lass dem Marmeladenglas Zeit zum Abrutschen. Der Rest soll stehen bleiben.|Frühstück|Erdbeerzeit|Festmahl|Doppeltrick|Mittagsschlaf|Süßer Streich|Zwei Torten|Vor dem Toast|Dreifachtrick|Katzenträume|Ausreißer|Großes Finale'
    ],
    es:[
      'El truco del mantel|Cómo jugar|Repetir|Anterior|Siguiente|Elegir mesa|Cámara lenta|Cerrar|Jugar|Pausa|Seguir',
      'Tira rápido del mantel en cualquier dirección|Deja toda la vajilla en la mesa|Cuida los tres pisos del pastel y las tazas|Que el gato siga dormido y las copas en pie|Tira solo el frasco de tapa roja al suelo|Tira solo la mermelada y cuida al gato y el pastel|Manteles · {n}|En movimiento…|Tira del resto del mantel',
      '¡Al suelo!|¡El gato se despertó!|¡Se cayó el pastel!|¡Se volcó!|El frasco sigue ahí|¡Impecable!|¡Bien hecho!|{a}/{b} a salvo · {s} pts',
      'Sujeta el mantel en cualquier punto, desliza rápido y suelta. Si queda tela, vuelve a tirar.|Si tiras despacio, arrastras la vajilla. Para ganar tres estrellas, tira en línea recta por el centro y minimiza los tirones y el desplazamiento.|Tira hacia la tapa roja. Dale tiempo al frasco para deslizarse por el borde y deja lo demás en su sitio.|Desayuno|Té con fresas|Banquete de copas|Doble truco|La siesta|Dulce broma|Dos pasteles|Antes del brindis|Triple ilusión|Sueño gatuno|Frasco a la fuga|Gran final'
    ],
    'pt-BR':[
      'Truque da toalha|Como jogar|Repetir|Anterior|Próxima|Escolher mesa|Câmera lenta|Fechar|Jogar|Pausar|Continuar',
      'Puxe a toalha rápido em qualquer direção|Deixe toda a louça na mesa|Proteja as três camadas e as xícaras|Deixe o gato dormir e as taças em pé|Derrube só o pote de tampa vermelha|Derrube só a geleia e proteja o gato e o bolo|Toalhas · {n}|Em movimento…|Puxe o resto da toalha',
      'Caiu no chão!|O gato acordou!|O bolo desabou!|Derramou!|O pote ficou|Impecável!|Conseguiu!|{a}/{b} a salvo · {s} pts',
      'Pegue a toalha em qualquer ponto, deslize rápido e solte. Se sobrar pano, puxe de novo.|Puxar devagar arrasta a louça. Para ganhar três estrelas, puxe em linha reta pelo centro com poucos puxões e desloque a louça o mínimo possível.|Puxe na direção da tampa vermelha. Dê tempo para o pote de geleia deslizar para fora e deixe o resto no lugar.|Café da manhã|Chá de morango|Festa de taças|Truque duplo|Soneca|Doce pegadinha|Dois bolos|Antes do brinde|Ilusão tripla|Sonho de gato|Geleia em fuga|Grande final'
    ]
  };
  for(let i=0;i<12;i++) keys.push('name'+i);
  const drift={
    'zh-CN':'滑移 {d} cm', en:'Drift {d} cm', ja:'ずれ {d} cm', ko:'이동 {d} cm',
    fr:'Écart {d} cm', de:'Versatz {d} cm', es:'Desvío {d} cm', 'pt-BR':'Desvio {d} cm'
  };
  const savedJar={
    'zh-CN':'果酱已滑走，守住剩下的物件和小猫',en:'Jam gone! Keep the rest safe and the cat asleep.',
    ja:'ジャムは落ちたよ。猫を起こさず残りを守ろう',ko:'잼이 떨어졌어요. 고양이를 깨우지 말고 나머지를 지켜요.',
    fr:'Pot tombé ! Préserve le reste sans réveiller le chat.',
    de:'Glas weg! Schütze den Rest und lass die Katze schlafen.',
    es:'¡Cayó el frasco! Cuida el resto sin despertar al gato.',
    'pt-BR':'O pote caiu! Proteja o resto sem acordar o gato.'
  };
  const dictionary={};
  for(const [code,lines] of Object.entries(rows)) {
    const values=lines.join('|').split('|');
    dictionary[code]=Object.fromEntries(keys.map((k,i)=>[k,values[i]]));
    dictionary[code].drift=drift[code];
    dictionary[code].savedJar=savedJar[code];
  }
  BooplandI18n.register('tablecloth',dictionary);
})();
