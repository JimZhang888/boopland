(() => {
  'use strict';
  const keys = `
title solo duo cup run help pause album close sound mute
you one two goal atk def hold slap space up wait pullBtn
attack guard danger miss free next tie lock go early
tugTip tugWait tugGo swap start won lost champ again continue reset retry
steal caught time pull rare best cups pick collection
rules1 rules2 rules3 rules4 rules5
cat0 cat1 cat2 cat3 cat4 cat5 cat6 cat7 cat8
tip0 tip1 tip2 tip3 tip4 tip5 tip6 tip7 tip8
food1 food2 food3`.trim().split(/\s+/);
  const messages = {};
  function add(lang, lines) {
    const values = lines.trim().split(/\s*\|\s*|\n/);
    if (keys.length !== values.length) throw Error(lang+' '+values.length+'/'+keys.length);
    messages[lang] = Object.fromEntries(keys.map((key,i)=>[key,values[i]]));
  }
  add('zh-CN', `
猫爪抢鱼干|单挑|双人|锦标赛|无限连胜|怎么玩|暂停|猫咪图鉴|关闭|打开音效|关闭音效
你|玩家一|玩家二|先得 3 分|偷鱼|守鱼|按住偷鱼|拍爪|空格|松手|等一等|拉！
按住伸爪，松手躲拍|等盘边变橙再拍！|当心拍爪！|拍空啦！|快抢鱼！|交换攻守|平局，再来！|拔河！|拉！|抢跑了
先松开，看到「拉！」再按|已经抢跑了|现在按下！|平局，攻守不变|按一下开始|{name}赢了！|惜败给{name}|锦标赛冠军！|再来一局|继续|重新开始|再试一次
{name}偷到鱼了！|{name}拍中了！|{name}守住了！|{name}拉赢了！|稀有零食 · {food}|最高连胜 {n}|夺冠 {n} 次|选一只猫单挑|零食收藏
每轮限时 6 秒。得分后交换攻守，先得 3 分赢。单人用空格，双人左 A 右 L，也能同时按两边的按钮。|偷鱼时按住不动，爪子够到鱼就得分。松开能缩回，骗对方拍空再出爪。|守鱼时等对方爪子探到盘边再拍，盘沿会变橙。抬爪后才落下，拍空会僵住约一秒。超时守方得分。|同时碰到鱼就拔河。先松手，看到「拉！」再按，快的赢。抢跑会输，平局重来。|点对手名字换猫。锦标赛过九关，输了可重挑战这一关。连胜模式不限场次。赢下稀有零食那一分就能收藏，双人共享。
年糕|闪电|布丁|棉花|胡桃|墨点|蜜桃|奶茶|老虎
容易打盹，偷鱼时可以大胆些|抬爪很快，骗它先拍|爱先伸一下，再来真的|常常等很久才动手|习惯连做两次假动作|会突然拍向空盘|探得很深才缩回|出手时快时慢|会识破浅浅的假动作
金鳞鱼|飞鱼脆|樱花鱼`);
  add('en', `
Paws & Fish|Solo|Duo|Cup|Streak|How to play|Pause|Cat book|Close|Sound on|Sound off
You|P1|P2|First to 3|Steal|Guard|Hold to steal|Swat|Space|Let go|Wait|Pull!
Hold to reach, release to dodge|Swat when the rim turns orange!|Watch that paw!|Missed!|Grab it now!|Swap roles|Draw! Again!|Tug!|Pull!|Too soon!
Release, then press on “Pull!”|False start|Press now!|Draw. Keep your roles.|Press to start|{name} won!|{name} won!|Cup champion!|Play again|Continue|Restart|Try again
{name} stole the fish!|{name} landed a swat!|{name} held out!|{name} won the tug!|Rare treat · {food}|Best streak {n}|Cups {n}|Pick a rival for solo play|Treats
Each point lasts 6 seconds. Swap roles after a point. First to 3 wins. Use Space solo, A and L for two, or press both pads on one screen.|Hold to reach the fish. Let go to dodge, then grab it after a miss.|Swat as the rim turns orange. Your paw winds up first. A miss costs a second. Guard wins on timeout.|Reach the fish together to start a tug. Release, then press on “Pull!” Faster wins. Early presses lose. Replay draws.|Tap the rival’s name to switch cats. Beat all nine for the cup. Retry a lost round or play for a streak. Win a rare treat point to collect it. Both players share the book.
Mochi|Bolt|Pudding|Cotton|Walnut|Inky|Peach|Chai|Tiger
Often dozes off. Try holding.|Swats fast. Bait a miss.|One feint before the steal.|Waits before reaching.|Usually feints twice.|May swipe at thin air.|Reaches far before retreating.|Switches speeds.|Spots a shallow feint.
Goldfin|Flying crisp|Cherry fish`);
  add('ja', `
ねこのお魚争奪戦|ひとり|ふたり|大会|連勝|遊び方|一時停止|ねこ図鑑|閉じる|効果音オン|効果音オフ
あなた|1P|2P|3点先取|取る|守る|長押しで取る|たたく|空白|離す|待って|引け！
長押しで伸ばし、離してよける|お皿の縁がオレンジになったらたたく！|前足に注意！|空振り！|今がチャンス！|攻守交代|引き分け！|綱引き！|引け！|早すぎ！
いったん離して「引け！」で押そう|フライング|今押そう！|攻守はそのまま、もう一度|押して開始|{name}の勝ち！|{name}の勝ち！|大会優勝！|もう一戦|続ける|最初から|再挑戦
{name}が取った！|{name}のねこパンチ！|{name}が守った！|{name}が引き勝った！|レアおやつ · {food}|最高 {n} 連勝|優勝 {n} 回|対戦相手を選ぼう|おやつ帳
1本6秒、得点で攻守交代。3点先取。ひとりはスペース、ふたりは左Aと右L。画面の左右も同時に押せるよ。|長押しで魚を取ろう。離すと前足が戻るよ。フェイントで空振りを誘おう。|皿の縁がオレンジになる頃にたたこう。前足を振り上げてからたたくよ。空振りは約1秒動けない。時間切れは守りの勝ち。|同時につかんだら綱引き。離して「引け！」で押す。早押し勝負だけどフライングは負け。引き分けはやり直し。|名前を押して相手を変更。大会は9匹で再挑戦も可能。連勝は無制限。レアおやつで得点すると図鑑に残るよ。ふたりで共有。
もち|いなずま|プリン|わた|くるみ|すみ|もも|チャイ|トラ
居眠りしがち。長押ししよう|すぐたたく。空振りを誘おう|最初はフェイント|じっくり待って動く|フェイントはふつう2回|急に空のお皿をたたく|深く伸ばしてから戻す|速さを変える|浅いフェイントを見破る
金の魚|トビウオ|桜の魚`);
  add('ko', `
고양이 생선 쟁탈전|혼자|둘이|대회|연승|게임 방법|일시 정지|고양이 도감|닫기|효과음 켜기|효과음 끄기
나|1P|2P|3점 선승|훔치기|수비|꾹 눌러 훔치기|내리치기|스페이스|놓기|기다려|당겨!
꾹 눌러 뻗고 놓아서 피하세요|접시 테두리가 주황색일 때 치세요!|앞발 조심!|헛발질!|지금 잡아요!|공수 교대|무승부!|줄다리기!|당겨!|너무 빨라요!
손을 뗐다가 ‘당겨!’에 누르세요|너무 일찍 눌렀어요|지금 누르세요!|그대로 다시 한 번|눌러서 시작|{name} 승리!|{name} 승리!|대회 우승!|한 판 더|계속|다시 시작|재도전
{name} 생선 획득!|{name} 명중!|{name} 수비 성공!|{name} 줄다리기 승리!|희귀 간식 · {food}|최고 {n}연승|우승 {n}회|혼자 할 때 상대 선택|간식 모음
한 점에 6초, 득점 후 공수 교대. 3점을 먼저 따면 승리해요. 혼자서는 스페이스, 둘이서는 왼쪽 A와 오른쪽 L 또는 양쪽 버튼을 동시에 쓰세요.|꾹 눌러 생선을 잡아요. 손을 떼면 발이 돌아와요. 상대가 헛발질할 때 노려요.|접시 테두리가 주황색이 되면 내리쳐요. 발을 들었다가 쳐요. 빗나가면 약 1초간 멈춰요. 시간 초과는 수비 승리예요.|같이 잡으면 줄다리기예요. 손을 뗐다가 ‘당겨!’에 먼저 누르세요. 미리 누르면 져요. 비기면 다시 해요.|이름을 눌러 상대를 바꿔요. 대회는 9마리로 재도전할 수 있어요. 연승은 무제한이에요. 희귀 간식이 나올 때 득점해 모아요. 두 사람은 도감을 공유해요.
모찌|번개|푸딩|솜이|호두|먹물|복숭아|밀크티|호랑이
자주 졸아요. 꾹 눌러 보세요|빨리 쳐요. 헛발질을 유도해요|처음 한 번은 속임수예요|오래 기다렸다 움직여요|두 번 속이는 걸 좋아해요|갑자기 빈 접시를 쳐요|깊이 뻗었다가 물러나요|속도가 바뀌어요|얕은 속임수를 간파해요
황금 생선|날치 과자|벚꽃 생선`);
  add('fr', `
Duel de pattes|Solo|Duo|Coupe|Série|Règles|Pause|Album|Fermer|Activer le son|Couper le son
Toi|J1|J2|3 points|Vol|Garde|Maintiens pour voler|Tape|Espace|Lâche|Attends|Tire !
Maintiens, lâche pour esquiver|Tape quand le bord devient orange !|Gare à la patte !|Raté !|Attrape-le !|Changez de rôle|Égalité !|Duel !|Tire !|Trop tôt !
Lâche et appuie au signal « Tire ! »|Faux départ|Appuie vite !|Égalité, gardez vos rôles|Appuie pour jouer|Victoire de {name} !|Victoire de {name} !|Coupe remportée !|Rejouer|Continuer|Recommencer|Réessayer
{name} vole le poisson !|{name} touche la patte !|{name} résiste !|{name} gagne le duel !|Friandise rare · {food}|Record de série {n}|Coupes {n}|Choisis ton adversaire en solo|Friandises
6 secondes par point. Changez de rôle après chaque point. Le premier à 3 gagne. Espace en solo, A et L à deux ou les deux boutons à la fois.|Maintiens pour attraper le poisson. Lâche pour esquiver, puis profite du coup raté.|Tape quand le bord devient orange. La patte se lève avant de frapper. Un raté coûte une seconde. Tu gagnes si le temps s’écoule en défense.|Si les pattes se rejoignent, lâche puis appuie à « Tire ! ». Le plus rapide gagne. Un faux départ fait perdre. En cas d’égalité, rejouez.|Touche le nom du rival pour changer. Bats les neuf chats ou enchaîne les victoires. En coupe, tu peux rejouer un match perdu. Marque pour garder une friandise rare dans l’album commun.
Mochi|Éclair|Flan|Coton|Noix|Encre|Pêche|Chaï|Tigre
Somnole souvent. Maintiens !|Frappe vite. Fais une feinte.|Commence par une feinte.|Attend avant de bouger.|Feinte souvent deux fois.|Frappe parfois dans le vide.|Feinte loin devant.|Change de rythme.|Repère les petites feintes.
Dorade|Poisson volant|Fleur de mer`);
  add('de', `
Pfoten am Fisch|Solo|Zu zweit|Pokal|Serie|Spielregeln|Pause|Katzenbuch|Schließen|Ton an|Ton aus
Du|P1|P2|3 Punkte|Klauen|Wache|Zum Klauen halten|Tatzenhieb|Leertaste|Loslassen|Warten|Zieh!
Halte gedrückt, lass zum Ausweichen los|Schlag zu, wenn der Rand orange wird!|Vorsicht!|Verfehlt!|Jetzt klauen!|Rollen wechseln|Remis!|Zweikampf!|Zieh!|Zu früh!
Loslassen und bei „Zieh!“ drücken|Fehlstart|Jetzt drücken!|Remis. Gleiche Rollen.|Zum Starten drücken|{name} gewinnt!|{name} gewinnt!|Pokal gewonnen!|Nochmal|Weiter|Neustart|Nochmal
{name} klaut den Fisch!|{name} trifft!|{name} hält stand!|{name} zieht stärker!|Selten · {food}|Beste Serie {n}|Pokale {n}|Wähle deinen Solo-Gegner|Leckerbissen
6 Sekunden pro Punkt. Danach wechselt ihr die Rollen. 3 Punkte gewinnen. Allein mit Leertaste, zu zweit mit A und L oder beiden Tasten auf dem Bildschirm.|Halte gedrückt, um den Fisch zu klauen. Lass zum Ausweichen los. Greif nach einem Fehlschlag zu.|Schlag zu, sobald der Rand orange wird. Die Pfote holt erst aus. Ein Fehlschlag kostet eine Sekunde. Bei Zeitablauf gewinnt die Wache.|Greift ihr gleichzeitig zu, lasst los und drückt bei „Zieh!“. Wer schneller ist, gewinnt. Fehlstart verliert. Bei Remis wiederholen.|Tippe auf den Namen, um zu wechseln. Besiege neun Katzen oder spiele um die längste Serie. Im Pokal kannst du verlorene Spiele wiederholen. Hol dir seltene Fische mit einem Punkt fürs gemeinsame Buch.
Mochi|Blitz|Pudding|Wolke|Nuss|Tinte|Pfirsich|Chai|Tiger
Döst oft. Halte gedrückt.|Schlägt schnell zu. Täusche an.|Täuscht erst einmal an.|Wartet lange ab.|Täuscht meist zweimal an.|Schlägt manchmal ins Leere.|Streckt die Pfote weit vor.|Wechselt das Tempo.|Erkennt kurze Finten.
Goldflosse|Flugfisch|Blütenfisch`);
  add('es', `
Zarpas y peces|Solo|Dúo|Copa|Racha|Cómo jugar|Pausa|Álbum|Cerrar|Activar sonido|Silenciar
Tú|J1|J2|A 3 puntos|Robar|Defensa|Mantén para robar|Golpea|Espacio|Suelta|Espera|¡Tira!
Mantén y suelta para esquivar|¡Golpea cuando el borde esté naranja!|¡Cuidado!|¡Falló!|¡Atrápalo!|Cambio de roles|¡Empate!|¡Duelo!|¡Tira!|¡Muy pronto!
Suelta y pulsa al ver «¡Tira!»|Salida en falso|¡Pulsa ya!|Empate, mismos roles|Pulsa para empezar|¡Gana {name}!|¡Gana {name}!|¡Ganaste la copa!|Otra ronda|Continuar|Reiniciar|Reintentar
¡{name} robó el pez!|¡{name} acertó!|¡{name} resistió!|¡{name} tiró más fuerte!|Premio raro · {food}|Mejor racha {n}|Copas {n}|Elige rival para jugar a solas|Premios
6 segundos por punto. Cambiad de rol tras cada punto. Gana quien llegue a 3. Usa Espacio a solas, A y L en dúo o ambos botones a la vez.|Mantén para robar el pez. Suelta para esquivar y vuelve a intentarlo tras el fallo.|Golpea cuando el borde esté naranja. La pata se levanta antes del golpe. Si fallas, pierdes un segundo. Si se acaba el tiempo, gana la defensa.|Si agarráis el pez a la vez, soltad y pulsad al ver «¡Tira!». Gana el más rápido. Si te adelantas pierdes. Los empates se repiten.|Toca el nombre para cambiar de rival. Vence a nueve gatos o juega sin límite. En la copa puedes repetir un duelo perdido. Gana el punto con un premio raro para guardarlo en el álbum compartido.
Mochi|Rayo|Flan|Nube|Nuez|Tinta|Mora|Chai|Tigre
Suele dormitar. Mantén pulsado.|Golpea rápido. Haz una finta.|Empieza con una finta.|Espera antes de atacar.|Suele hacer dos fintas.|A veces golpea al aire.|Estira mucho antes de volver.|Cambia de ritmo.|Detecta las fintas cortas.
Pez de oro|Pez volador|Pez en flor`);
  add('pt-BR', `
Patas e peixes|Solo|Dupla|Copa|Série|Como jogar|Pausa|Álbum|Fechar|Ativar som|Desativar som
Você|J1|J2|3 pontos|Roubo|Defesa|Segure para roubar|Bata|Espaço|Solte|Espere|Puxe!
Segure e solte para desviar|Bata quando a borda ficar laranja!|Cuidado!|Errou!|Pegue já!|Troca de papéis|Empate!|Disputa!|Puxe!|Cedo demais!
Solte e aperte quando vir “Puxe!”|Queimou a largada|Aperte já!|Empate, mesmas funções|Aperte para começar|{name} venceu!|{name} venceu!|Campeão da copa!|Jogar de novo|Continuar|Reiniciar|Tentar de novo
{name} roubou o peixe!|{name} acertou!|{name} defendeu!|{name} puxou mais forte!|Petisco raro · {food}|Melhor série {n}|Copas {n}|Escolha o rival do modo solo|Petiscos
6 segundos por ponto. Troquem de função após cada ponto. Ganha quem fizer 3. Use Espaço no solo, A e L em dupla ou os dois botões ao mesmo tempo.|Segure para pegar o peixe. Solte para desviar e tente de novo após um erro.|Bata quando a borda ficar laranja. A pata sobe antes de bater. Se errar, perde um segundo. Se o tempo acabar, a defesa ganha.|Se pegarem juntos, soltem e apertem ao ver “Puxe!”. Ganha quem for mais rápido. Quem se adiantar perde. Empate repete a disputa.|Toque no nome para trocar. Vença nove gatos ou jogue sem limite. Na copa você pode repetir um duelo perdido. Faça o ponto com um petisco raro para guardá-lo no álbum compartilhado.
Mochi|Raio|Pudim|Nuvem|Noz|Tinta|Pêssego|Chai|Tigre
Vive cochilando. Segure!|Bate rápido. Tente enganar.|Finge uma vez antes de atacar.|Espera antes de atacar.|Costuma fingir duas vezes.|Às vezes bate no ar.|Estica bem antes de recuar.|Muda de ritmo.|Percebe fintas curtas.
Peixe dourado|Peixe voador|Peixe-flor`);
  BooplandI18n.register('paws-and-fish',messages);
})();
