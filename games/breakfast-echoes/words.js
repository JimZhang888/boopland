(() => {
  'use strict';
  // One row per message, in the order used by BooplandI18n.
  const codes=['zh-CN','en','ja','ko','fr','de','es','pt-BR'];
  const messages=Object.fromEntries(codes.map(code=>[code,{}]));
  const rows=`
title|分身早餐车|Breakfast Echoes|分身モーニング|분신 아침 식당|Brigade du matin|Frühstück im Team|Desayuno en bucle|Café em equipe
menu|菜单|Menu|メニュー|메뉴|Menu|Menü|Menú|Menu
help|怎么玩|How to play|遊び方|게임 방법|Règles|Spielhilfe|Cómo jugar|Como jogar
level|第 {n} 单|Order {n}|注文 {n}|주문 {n}|Commande {n}|Auftrag {n}|Pedido {n}|Pedido {n}
chef|{n} 号浣熊|Chef {n}|アライグマ {n}|{n}번 라쿤|Chef {n}|Koch {n}|Chef {n}|Chef {n}
toast|烤吐司|Toast|トースト|토스트|Tartine|Toast|Tostada|Torrada
egg|煎蛋|Egg|目玉焼き|달걀|Œuf|Spiegelei|Huevo|Ovo
coffee|咖啡|Coffee|コーヒー|커피|Café|Kaffee|Café|Café
tray|拼盘|Plate|お皿|접시|Assiette|Teller|Plato|Prato
pack|打包|Pack|袋詰め|포장|Emballer|Packen|Envasar|Embalar
serve|送餐|Serve|お渡し|전달|Servir|Servieren|Servir|Servir
packed|打包好啦|Packed|準備完了|포장 완료|Prêt|Verpackt|Listo|Pronto
play|开始|Start|スタート|시작|Jouer|Start|Jugar|Jogar
speed|变速|Speed|速さ|속도|Vitesse|Tempo|Velocidad|Velocidade
pause|暂停|Pause|一時停止|일시 정지|Pause|Pause|Pausa|Pausa
resume|继续|Resume|再開|계속|Reprendre|Weiter|Continuar|Continuar
paused|已暂停，继续后再点厨具。|Paused. Resume to use the kitchen.|一時停止中。再開すると操作できます。|일시 정지 중이에요. 계속을 누르세요.|En pause. Reprenez pour cuisiner.|Pause. Weiter zum Kochen.|En pausa. Continúa para cocinar.|Em pausa. Continue para cozinhar.
reset|重新录制|Start over|やり直し|다시 녹화|Recommencer|Neu starten|Reiniciar|Reiniciar
close|关闭|Close|閉じる|닫기|Fermer|Schließen|Cerrar|Fechar
edit|重录|Retake|撮り直す|다시 녹화|Refaire|Neu aufnehmen|Regrabar|Regravar
restore|恢复原来的动作|Restore old actions|元の動きに戻す|이전 동작 복구|Rétablir les gestes|Alte Aktionen laden|Recuperar acciones|Restaurar ações
one|重录 {n} 号|Retake chef {n}|{n} 番を撮り直す|{n}번 다시 녹화|Refaire le chef {n}|Nr. {n} neu aufnehmen|Regrabar al chef {n}|Regravar chef {n}
all|清空本单，重新开始|Clear this order and restart|この注文を最初から|이 주문 처음부터|Reprendre cette commande à zéro|Auftrag neu starten|Reiniciar este pedido|Reiniciar pedido
confirm|重录一只会保留其他分身。清空本单后，最佳成绩仍会保留。|Retake one chef to keep the others. Restarting the order keeps your records.|撮り直すのは１匹だけ。他の分身は残ります。最初からでも記録は残ります。|한 마리만 다시 녹화하면 나머지는 유지돼요. 처음부터 해도 최고 기록은 남아요.|Refaites un seul chef pour garder les autres. Vos records restent même en repartant de zéro.|Bei einer Neuaufnahme bleiben die anderen Köche. Deine Rekorde bleiben auch beim Neustart.|Regraba un chef para conservar a los demás. Tus récords se guardan al reiniciar.|Regrave um chef para manter os demais. Seus recordes ficam salvos ao reiniciar.
keep|只替换这只浣熊的动作，其他分身照常回放。|Only this chef changes. The others replay their actions.|この子だけ撮り直せます。他の分身は前の動きを繰り返します。|이 라쿤만 바꿔요. 다른 분신은 그대로 움직여요.|Seul ce chef change. Les autres répètent leurs gestes.|Nur dieser Koch ändert sich. Die anderen spielen ihre Aktionen ab.|Solo cambia este chef. Los demás repiten sus acciones.|Só este chef muda. Os demais repetem as ações.
cancel|取消|Cancel|キャンセル|취소|Annuler|Abbrechen|Cancelar|Cancelar
again|再来一次|Play again|もう一度|다시 하기|Rejouer|Nochmal|Otra vez|De novo
next|下一单|Next order|次の注文|다음 주문|Suite|Nächster Auftrag|Otro pedido|Próximo pedido
relay|保存分身，接力|Save & add chef|分身を残す|분신 추가|Ajouter un chef|Koch dazu|Añadir chef|Adicionar chef
rush|快进出餐|Fast-forward|早送り|빨리 감기|Avance rapide|Vorspulen|Avanzar|Acelerar
watch|循环回放|Watch loop|リプレイ|반복 재생|Revoir|Zuschauen|Repetir|Rever
exitWatch|退出回放|Exit replay|リプレイ終了|재생 종료|Quitter|Zurück|Volver|Voltar
watching|回放中，看看大家怎样配合吧。|Replaying the whole team.|みんなの動きを再生中。|다 같이 일하는 모습을 보세요.|Toute l’équipe en boucle.|Dein Team in Aktion.|Tu equipo en acción.|Sua equipe em ação.
first|点烤吐司，浣熊会自动送到盘里。|Tap Toast. Your chef plates it for you.|トーストをタップ。焼いたらお皿まで運ぶよ。|토스트를 눌러요. 접시까지 가져다줘요.|Touchez Tartine. Le chef la mettra dans l’assiette.|Tippe Toast an. Der Koch bringt ihn zum Teller.|Toca Tostada. El chef la llevará al plato.|Toque em Torrada. O chef leva ao prato.
pick|点「{item}」，做好自动装盘。|Tap {item} to cook and plate it.|「{item}」をタップ。自動でお皿まで運ぶよ。|{item} 선택. 다 되면 접시에 담아요.|Touchez « {item} » pour garnir l’assiette.|Tippe auf „{item}“ zum Zubereiten.|Toca «{item}» para preparar y emplatar.|Toque em {item} para preparar e servir no prato.
nextItem|点「{item}」，分身会同时开工。|Tap {item}. Your echoes start too.|「{item}」で分身も一緒に動くよ。|{item} 선택. 분신도 함께 일해요.|Touchez « {item} ». Les doubles démarrent aussi.|Tippe „{item}“ an. Die anderen starten mit.|Toca «{item}». Tus copias también empiezan.|Toque em {item}. As cópias começam junto.
againItem|再点一次「{item}」，连做两份。|Tap {item} again for another serving.|もう一度「{item}」で２つ作ろう。|{item} 한 번 더 눌러 두 개를 만들어요.|Retouchez « {item} » pour en faire deux.|Noch einmal „{item}“ für die zweite Portion.|Toca «{item}» otra vez para hacer dos.|Toque em {item} de novo para fazer dois.
relayHint|点「保存分身」，下一只从 0 秒接力。|Save this chef. The next one starts at 0 s.|分身を残そう。次の子も０秒からスタート！|분신을 추가해요. 다음은 0초부터 시작해요.|Ajoutez un chef. Il repart à 0 s.|Koch dazu. Beide starten bei 0 s.|Añade un chef. Empezará desde 0 s.|Adicione um chef. Ele começa em 0 s.
bag|点纸袋打包，没上齐会自动等。|Tap the bag. It waits for the full plate.|袋をタップ。揃うまで待ってくれるよ。|봉투를 눌러요. 다 나올 때까지 기다려요.|Touchez le sac. Le chef attend les plats.|Tippe auf die Tüte. Der Koch wartet aufs Essen.|Toca la bolsa. El chef esperará la comida.|Toque no saco. O chef espera a comida.
ring|点铃送餐，可以提前点。|Tap the bell now to queue delivery.|今ベルを押すと袋詰めの後に渡すよ。|미리 종을 눌러도 배달해요.|Touchez la cloche pour prévoir le service.|Tippe jetzt zum Servieren auf die Glocke.|Toca ya la campana para servir después.|Toque no sino para programar a entrega.
onWay|配合得好！等着出餐，或点快进。|All set! Watch or fast-forward.|息ぴったり！早送りもできるよ。|준비 끝! 기다리거나 빨리 감아요.|Tout est prêt ! Vous pouvez accélérer.|Alles bereit! Du kannst vorspulen.|¡Todo listo! Puedes acelerar.|Tudo certo! Você pode acelerar.
try|点厨具开始这 10 秒。|Tap a station to start the 10 s loop.|道具をタップして10秒を始めよう。|도구를 눌러 10초를 시작해요.|Touchez un poste pour lancer les 10 s.|Eine Station startet die 10 Sekunden.|Toca un puesto para iniciar los 10 s.|Toque em uma estação para iniciar os 10 s.
notReady|时间到。用下一只补齐餐盘吧。|Time! Add a chef to fill the plate.|時間切れ。分身を増やして料理を揃えよう。|시간 끝! 분신을 추가해 접시를 채워요.|Temps écoulé. Ajoutez un chef pour finir le plat.|Zeit um! Lass einen Koch den Teller füllen.|¡Tiempo! Añade un chef para completar el plato.|Tempo! Adicione um chef para completar o prato.
late|来不及送完。让另一只早点打包。|Too late. Have another chef pack sooner.|時間切れ。別の子に早めに袋詰めを頼もう。|다 못 보냈어요. 다른 분신이 일찍 포장하게 해요.|Trop tard. Demandez à un autre chef d’emballer plus tôt.|Zu spät. Lass einen anderen Koch früher packen.|Sin tiempo. Haz que otro chef envase antes.|Faltou tempo. Peça a outro chef para embalar antes.
limit|点下方编号，可单独重录一只。|Tap a number below to retake one chef.|下の番号から１匹ずつ撮り直せるよ。|아래 번호로 하나씩 다시 녹화해요.|Touchez un numéro pour refaire ce chef.|Wähle unten eine Nummer zur Neuaufnahme.|Toca un número para regrabar a un chef.|Toque num número para regravar um chef.
busy|{n} 号在等 {who} 号让开「{item}」。|#{n} waits for #{who} at {item}.|{n} 番は「{item}」で {who} 番を待ってるよ。|{n}번이 {item} 앞에서 {who}번을 기다려요.|Nº {n} attend nº {who} au poste {item}.|Nr. {n} wartet bei „{item}“ auf Nr. {who}.|N.º {n} espera a {who} en «{item}».|Nº {n} espera nº {who} em {item}.
taken|{who} 号先拿走了最后一份「{item}」。|#{who} got the last {item} first.|最後の「{item}」は {who} 番が取ったよ。|{who}번이 마지막 {item} 가져갔어요.|Nº {who} a pris la dernière portion de {item}.|Nr. {who} hat die letzte Portion „{item}“.|El chef {who} tomó lo último de «{item}».|Nº {who} pegou a última porção de {item}.
extra|{who} 号已在打包最后一份。|#{who} got the last bag.|最後の袋は {who} 番が担当中。|{who}번이 마지막 봉투를 맡았어요.|Nº {who} a le dernier sac.|Nr. {who} hat die letzte Tüte.|El chef {who} tiene la última bolsa.|Nº {who} pegou o último saco.
empty|{n} 号空手到铃前了，要先打包。|#{n} has no bag. Pack before ringing.|{n} 番は手ぶら。ベルの前に袋詰めしよう。|{n}번은 빈손이에요. 종보다 포장이 먼저예요.|Nº {n} n’a pas de sac. Emballez d’abord.|Nr. {n} hat keine Tüte. Erst packen!|El chef {n} no tiene bolsa. Envasa primero.|Nº {n} está sem saco. Embale antes.
missing|{n} 号等「{item}」上盘。|#{n} is waiting for {item}.|{n} 番は「{item}」待ち。|{n}번이 {item} 기다리는 중.|Nº {n} attend « {item} ».|Nr. {n} wartet auf „{item}“.|El chef {n} espera «{item}».|Nº {n} espera por {item}.
full|{n} 号提着袋子，先点铃送餐。|#{n} has a bag. Ring the bell first.|{n} 番は袋を持ってるよ。先にベルを押そう。|{n}번은 봉투를 들었어요. 먼저 종을 눌러요.|Nº {n} a un sac. Sonnez d’abord.|Nr. {n} hat eine Tüte. Erst klingeln.|El chef {n} lleva bolsa. Toca la campana.|Nº {n} tem um saco. Toque o sino primeiro.
unused|这单不需要「{item}」。|No {item} in this order.|今回は「{item}」は不要だよ。|이번에는 {item} 필요 없어요.|Pas de « {item} » ici.|„{item}“ ist nicht bestellt.|No hace falta «{item}».|Este pedido não leva {item}.

great|早餐送到啦！|Breakfast served!|できあがり！|아침 배달 완료!|À table !|Frühstück ist da!|¡A desayunar!|Café servido!
resultTitle|本轮收工|Shift complete|今回の結果|이번 결과|Fin du service|Schichtende|Fin de turno|Fim do turno
result|送出 {n} 份|Served {n}|{n} 食お届け|{n}개 전달|Servis · {n}|Serviert · {n}|Entregas · {n}|Entregas · {n}
target|用了 {n} 只浣熊，{goal} 只内得星|Crew of {n}. Star for {goal} or fewer.|{n} 匹で完成。{goal} 匹以内で星！|{n}마리로 완료. {goal}마리 이하면 별!|Équipe de {n}. Étoile à {goal} ou moins.|Team mit {n}. Stern für höchstens {goal}.|Equipo de {n}. Estrella con {goal} o menos.|Equipe de {n}. Estrela com até {goal}.
fastest|最快 {time}|Fastest {time}|最速 {time}|최단 {time}|Record {time}|Bestzeit {time}|Récord {time}|Recorde {time}
free|自由经营|Free play|自由営業|자유 영업|Jeu libre|Freies Spiel|Juego libre|Jogo livre
sandbox|选一种或多种食物，试试 10 秒能送几份。更换套餐或布局会重置自由经营的分身。|Pick foods and serve as many orders as you can in 10 s. Changing food or layout clears your free-play team.|好きな品を選んで10秒で何食渡せるか試そう。品や配置を変えると自由営業の分身はリセット。|음식을 골라 10초 동안 최대한 많이 팔아요. 음식이나 배치를 바꾸면 자유 영업 분신이 초기화돼요.|Choisissez le repas et servez un maximum en 10 s. Changer de plat ou de cuisine efface l’équipe libre.|Wähle Speisen und liefere in 10 s so viel wie möglich. Änderungen an Essen oder Küche löschen das freie Team.|Elige los alimentos y sirve todo lo posible en 10 s. Cambiar la comida o cocina reinicia el equipo libre.|Escolha a comida e sirva o máximo em 10 s. Mudar o pedido ou a cozinha reinicia a equipe livre.
layout|厨房布局|Kitchen layout|キッチン配置|주방 배치|Disposition|Küchenaufbau|Cocina|Cozinha
best|纪录 {n} 份|Best {n}|最高 {n} 食|최고 {n}개|Record {n}|Rekord {n}|Récord {n}|Recorde {n}
tip1|每轮 10 秒。点厨具或把它拖到盘子上，浣熊会做好并装盘。连续点选会按顺序做。|Each loop lasts 10 s. Tap an appliance or drag it to the plate to cook and plate a dish. Queue actions by tapping in order.|１周10秒。調理器具をタップかお皿にドラッグして盛り付けよう。連続タップで予約もできるよ。|한 판은 10초예요. 조리 기구를 누르거나 접시로 끌면 요리해 담아요. 차례로 누르면 순서대로 해요.|Chaque boucle dure 10 s. Touchez un appareil ou faites-le glisser vers l’assiette. Les gestes sont exécutés dans l’ordre.|Jede Runde dauert 10 s. Tippe auf ein Gerät oder ziehe es zum Teller. Mehrere Eingaben werden der Reihe nach ausgeführt.|Cada ciclo dura 10 s. Toca un aparato o arrástralo al plato para cocinar. Los toques se ejecutan en orden.|Cada volta dura 10 s. Toque no aparelho ou arraste até o prato para cozinhar. Os toques seguem a ordem escolhida.
tip2|随时保存分身，时间就回到开头。新浣熊和分身一起开工，分身照原来的时刻重复点选。|Save a chef at any time to rewind. Start the next chef and your echoes repeat each tap at its original time.|分身を残すと時間が戻るよ。次の子を動かすと、分身は同じタイミングで動くよ。|언제든 분신을 추가해 시간을 되돌려요. 다음 라쿤가 시작하면 분신도 같은 시간에 행동해요.|Ajoutez un chef pour remonter le temps. Au départ du nouveau chef, les doubles rejouent vos gestes aux mêmes instants.|Füge einen Koch hinzu, um zurückzuspulen. Beim Start wiederholen die anderen deine Eingaben zum selben Zeitpunkt.|Añade un chef para volver al inicio. Al empezar, las copias repiten cada toque en su momento exacto.|Adicione um chef para voltar ao início. Quando ele começar, as cópias repetem os toques nos mesmos instantes.
tip3|点纸袋再点铃，或从纸袋拖到铃。打包会等齐一份餐。多人到同一处时排队，同时到按编号从小到大。|Tap bag then bell, or drag between them. Packing waits for a full meal. Stations serve in arrival order, lowest number first in a tie.|袋からベルへドラッグか順にタップ。袋詰めは料理が揃うまで待つよ。先着順で同時なら小さい番号が先。|봉투와 종을 차례로 누르거나 연결해요. 음식이 모이면 포장해요. 먼저 온 순서로, 동시에 오면 작은 번호부터 해요.|Touchez le sac puis la cloche ou glissez de l’un à l’autre. Le chef attend le repas complet. En cas d’arrivée simultanée, le numéro inférieur passe avant.|Tippe erst Tüte, dann Glocke oder ziehe von einer zur anderen. Der Koch wartet auf das ganze Essen. Wer zuerst ankommt, ist dran. Bei Gleichstand zählt die kleinere Nummer.|Toca la bolsa y la campana o arrastra de una a otra. Se espera al plato completo. Se atiende por llegada y, si hay empate, por número menor.|Toque no saco e no sino ou arraste de um ao outro. O chef espera o prato completo. Vale a ordem de chegada. Em empate, o menor número tem prioridade.
tip4|点编号查动作、单独重录。每单最多 5 只。用更少的浣熊完成订单可得星。|Tap a number to inspect or retake one chef. Up to 5 chefs per order. Use a smaller crew to earn a star.|番号から動きを確認したり、１匹だけ撮り直せるよ。最大５匹。少ない人数で星を狙おう。|번호를 눌러 한 마리만 확인하고 다시 녹화해요. 최대 5마리. 적게 쓰면 별을 받아요.|Touchez un numéro pour voir ou refaire les gestes. Maximum 5 chefs. Une petite équipe gagne une étoile.|Tippe eine Nummer an, um Aktionen zu prüfen oder neu aufzunehmen. Bis zu 5 Köche. Kleine Teams verdienen einen Stern.|Toca un número para ver o regrabar. Máximo 5 chefs. Con menos chefs ganas una estrella.|Toque no número para ver ou regravar. Até 5 chefs. Uma equipe menor ganha uma estrela.
ok|知道了|Got it|わかった|확인|Compris|Verstanden|Entendido|Entendi
`;
  for(const row of rows.trim().split(/\r?\n/).filter(Boolean)) {
    const [key,...values]=row.split('|');
    codes.forEach((code,i)=>messages[code][key]=values[i]);
  }
  BooplandI18n.register('echoes',messages);
})();

