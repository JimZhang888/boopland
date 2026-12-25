(() => {
  'use strict';
  // Each row is one message in the same eight languages as the lobby.
  const langs=['zh-CN','en','ja','ko','fr','de','es','pt-BR'];
  const messages=Object.fromEntries(langs.map(l=>[l,{}]));
  const rows={
    title:'冰淇淋别倒！|Wobble Cone!|ぐらぐらアイス！|아이스크림 지키기|Cornet en équilibre|Wackeleis!|¡Que no se caiga!|Segura o sorvete!',
    help:'怎么玩|How to play|遊び方|게임 방법|Comment jouer|Spielanleitung|Cómo jugar|Como jogar',
    field:'左右拖动，也可以用方向键移动甜筒|Drag or use the arrow keys to move the cone|ドラッグか矢印キーでコーンを移動|드래그하거나 방향키로 콘을 옮기세요|Déplace le cornet en glissant ou avec les flèches|Die Waffel ziehen oder mit Pfeiltasten bewegen|Arrastra el cono o usa las flechas|Arraste a casquinha ou use as setas',
    pause:'暂停|Pause|一時停止|일시 정지|Pause|Pause|Pausa|Pausar',
    left:'往左|Move left|左へ|왼쪽|À gauche|Nach links|A la izquierda|Para a esquerda',
    right:'往右|Move right|右へ|오른쪽|À droite|Nach rechts|A la derecha|Para a direita',
    again:'重来|Retry|やり直す|다시 하기|Rejouer|Nochmal|Reintentar|Repetir',
    slow:'慢速练习|Slow practice|ゆっくり練習|천천히 연습|Entraînement|Zeitlupe|Práctica lenta|Treino lento',
    endless:'无尽叠高|Endless|エンドレス|끝없이 쌓기|Sans fin|Endlos|Sin fin|Sem fim',
    orders:'选订单|Orders|注文一覧|주문 목록|Commandes|Aufträge|Pedidos|Pedidos',
    order:'订单 {n}|Order {n}|注文 {n}|주문 {n}|Nº {n}|Nr. {n}|N.º {n}|Nº {n}',
    close:'关闭|Close|閉じる|닫기|Fermer|Schließen|Cerrar|Fechar',
    soundOn:'开启音效|Enable sound|効果音をオン|소리 켜기|Activer le son|Ton an|Activar sonido|Ativar som',
    soundOff:'关闭音效|Mute|効果音をオフ|소리 끄기|Couper le son|Ton aus|Silenciar|Desativar som',
    ready:'左右拖动甜筒，接住 {n} 球|Drag the cone to catch {n} scoops|左右に動かして{n}個キャッチ|콘을 끌어 {n}개 받으세요|Glisse le cornet sous les {n} boules|Waffel ziehen, {n} Kugeln fangen|Mueve el cono y atrapa {n} bolas|Arraste e pegue {n} bolas',
    climb:'拖动甜筒，试试能叠多高|Drag to stack as high as you can|動かしてどこまで積めるかな？|드래그해 높이 쌓아 보세요|Glisse pour empiler les boules|Zieh die Waffel und stapele hoch|Arrastra y apila sin parar|Arraste para empilhar sem parar',
    fall:'让塔顶对准绿虚线|Line up the top with the green line|一番上を緑の線に合わせよう|맨 위를 초록 점선에 맞춰요|Aligne le sommet sur le trait vert|Spitze an der grünen Linie ausrichten|Alinea la cima con la línea verde|Alinhe o topo com a linha verde',
    choose:'只接打勾的{f}|Catch the marked scoop · {f}|チェックのついた{f}を取ろう|체크된 {f}만 받아요|Prends la boule cochée · {f}|Nur mit Häkchen · {f}|Atrapa la marcada · {f}|Pegue a marcada · {f}',
    steady:'稳住一秒，放上樱桃|Hold still for 1 second|1秒止めてチェリーをのせよう|1초간 멈춰 체리를 올려요|Ne bouge plus pendant 1 s|1 Sekunde stillhalten|Mantén el equilibrio 1 s|Pare por 1 segundo',
    serve:'慢慢移到小碟上|Slide gently to the saucer|ゆっくりお皿へ運ぼう|천천히 접시로 옮겨요|Glisse vers la soucoupe|Langsam zum Teller ziehen|Llévalo despacio al plato|Leve devagar até o prato',
    bumps:'慢慢过凸起，送到碟上|Ease over the bumps to the saucer|段差をゆっくり越えてお皿へ|턱을 천천히 넘어 접시로 가요|Passe les bosses en douceur|Vorsichtig über die Hügel zum Teller|Pasa despacio los baches|Passe devagar pelos solavancos',
    easeL:'往左轻挪，托住它|Ease left to steady it|左へ少し動かそう|왼쪽으로 살짝 옮겨요|Un peu à gauche|Etwas nach links|Un poco a la izquierda|Um pouco para a esquerda',
    easeR:'往右轻挪，托住它|Ease right to steady it|右へ少し動かそう|오른쪽으로 살짝 옮겨요|Un peu à droite|Etwas nach rechts|Un poco a la derecha|Um pouco para a direita',
    perfect:'正中！|Spot on!|ど真ん中！|정중앙!|En plein centre !|Volltreffer!|¡En el centro!|Na mosca!',
    catch:'接住了！|Caught it!|キャッチ！|잡았다!|Bien reçu !|Gefangen!|¡Atrapada!|Pegou!',
    served:'樱桃到位！|Cherry on top!|仕上げのチェリー！|체리까지 완성!|La cerise !|Die Kirsche sitzt!|¡La guinda!|A cereja do bolo!',
    win:'稳稳送达！|Nicely served!|できあがり！|주문 완성!|C’est servi !|Serviert!|¡Servido!|Pedido servido!',
    done:'全部订单完成！|All orders served!|全注文クリア！|모든 주문 완성!|Tout est servi !|Alles serviert!|¡Todo servido!|Todos os pedidos prontos!',
    tip:'哎呀，倒了！|It toppled!|倒れちゃった！|무너졌어요!|Ça bascule !|Umgekippt!|¡Se cayó!|Tombou!',
    tipHint:'别急着折返。塔往哪边斜，就往那边轻挪筒底。|Avoid sudden turns. Ease the cone toward the lean.|急に切り返さず、傾いた方にコーンを少し動かそう。|급하게 방향을 바꾸지 말고 기우는 쪽으로 콘을 살짝 옮겨요.|Évite les gestes brusques. Déplace le cornet du côté où il penche.|Wende sanft. Schieb die Waffel etwas in die Richtung, in die der Turm kippt.|Evita los giros bruscos. Mueve el cono hacia donde se incline la torre.|Evite virar de repente. Mova a casquinha na direção da inclinação.',
    miss:'差一点！|So close!|惜しい！|아깝다!|Presque !|Knapp vorbei!|¡Por poco!|Quase!',
    missL:'球落在左边了。早点把塔顶移到绿线下。|It fell to the left. Line up the top a little earlier.|左に落ちたよ。一番上を早めに緑の線に合わせよう。|왼쪽에 떨어졌어요. 맨 위를 조금 일찍 초록 선에 맞춰요.|La boule est tombée à gauche. Aligne le sommet un peu plus tôt.|Die Kugel fiel links vorbei. Richte die Spitze früher aus.|Cayó a la izquierda. Alinea la cima un poco antes.|Caiu à esquerda. Alinhe o topo um pouco antes.',
    missR:'球落在右边了。早点把塔顶移到绿线下。|It fell to the right. Line up the top a little earlier.|右に落ちたよ。一番上を早めに緑の線に合わせよう。|오른쪽에 떨어졌어요. 맨 위를 조금 일찍 초록 선에 맞춰요.|La boule est tombée à droite. Aligne le sommet un peu plus tôt.|Die Kugel fiel rechts vorbei. Richte die Spitze früher aus.|Cayó a la derecha. Alinea la cima un poco antes.|Caiu à direita. Alinhe o topo um pouco antes.',
    wrong:'接错口味啦|Wrong flavour!|味が違うよ！|다른 맛이에요!|Pas ce parfum !|Falsche Sorte!|¡Otro sabor!|Sabor errado!',
    next:'下一单|Next order|次の注文|다음 주문|Suite|Weiter|Siguiente|Próximo',
    resume:'继续|Resume|つづける|계속|Reprendre|Weiter|Continuar|Continuar',
    saved:'接着上次玩|Continue your game|前回の続き|이어서 하기|Partie en cours|Spiel fortsetzen|Partida guardada|Continuar o jogo',
    confirm:'重新开局？|Start over?|最初から？|처음부터 할까요?|Recommencer ?|Neu starten?|¿Empezar de nuevo?|Recomeçar?',
    change:'这会结束当前这一局。|This will end the current run.|今のプレイは終了します。|지금 게임이 끝나요.|La partie en cours prendra fin.|Die aktuelle Runde endet dann.|Terminará la partida actual.|A partida atual vai acabar.',
    normal:'普通速度|Normal speed|ふつうの速さ|보통 속도|Vitesse normale|Normales Tempo|Velocidad normal|Velocidade normal',
    cancel:'取消|Cancel|キャンセル|취소|Annuler|Abbrechen|Cancelar|Cancelar',
    best:'最高 {n} 球|Best · {n}|最高 {n}個|최고 {n}개|Record · {n}|Rekord · {n}|Récord · {n}|Recorde · {n}',
    score:'接住 {n} 球 · 正中 {c} 球|Caught {n} · Centred {c}|キャッチ {n}個 · 真ん中 {c}個|받은 수 {n} · 정중앙 {c}|Attrapées {n} · Centrées {c}|Gefangen {n} · Mittig {c}|Atrapadas {n} · Al centro {c}|Pegou {n} · No centro {c}',
    record:'最长连中 {n} 球|Best streak · {n}|連続ど真ん中 {n}個|최대 연속 정중앙 {n}개|Meilleure série · {n}|Beste Serie · {n}|Mejor racha · {n}|Melhor sequência · {n}',
    rating:'完成、全部正中、从未歪到红区，各得一星。|One star each for finishing, centring every catch and staying out of the red.|完成、すべて真ん中、赤いゾーンに入らない、で星が1つずつ。|완성, 모두 정중앙, 빨간 구역 피하기에 별 하나씩 받아요.|Une étoile pour finir, une pour tout centrer et une pour éviter le rouge.|Je ein Stern fürs Servieren, alle Treffer mittig und eine Runde ohne roten Bereich.|Una estrella por terminar, otra por centrar todas y otra por evitar la zona roja.|Ganhe uma estrela por terminar, outra por acertar todas no centro e outra por evitar o vermelho.',
    practice:'慢速练习不计星和纪录。|Slow practice earns no stars or records.|練習では星や記録は残りません。|연습은 별과 기록에 포함되지 않아요.|L’entraînement au ralenti ne compte ni étoiles ni records.|In Zeitlupe gibt es keine Sterne oder Rekorde.|La práctica lenta no suma estrellas ni récords.|O treino lento não vale estrelas nem recordes.',
    how1:'在纸上左右拖动或点落点，也能按住方向键。让最上面那球对准绿虚线。|Drag, tap a spot or hold an arrow key. Line up the top scoop with the green line.|ドラッグ、タップ、矢印キーで動かし、一番上を緑の線に合わせよう。|드래그, 터치, 방향키로 맨 위의 아이스크림을 초록 점선에 맞춰요.|Glisse, touche un point ou maintiens une flèche. Aligne la boule du haut sur le trait vert.|Zieh die Waffel, tippe oder halte eine Pfeiltaste. Richte die oberste Kugel an der grünen Linie aus.|Arrastra, toca o mantén una flecha. Alinea la bola de arriba con la línea verde.|Arraste, toque ou segure uma seta. Alinhe a bola de cima com a linha verde.',
    how2:'两球一起落时，只接打勾的。提前收手，塔歪了就顺着歪的方向轻挪甜筒。|Catch only the ticked scoop when two fall. Brake early and nudge the cone toward the lean.|2個同時ならチェックのある方へ。早めに止め、傾く方に少し動かそう。|둘이 떨어지면 체크된 것만 받아요. 일찍 멈추고 기우는 쪽으로 콘을 살짝 옮겨요.|Si deux boules tombent, prends celle qui est cochée. Freine tôt et suis doucement l’inclinaison.|Bei zwei Kugeln zählt die mit Häkchen. Bremse früh und lenke sanft in Kipprichtung.|Si caen dos, atrapa la marcada. Frena pronto y sigue la inclinación con suavidad.|Se caírem duas, pegue a marcada. Pare cedo e acompanhe a inclinação com cuidado.',
    how3:'接齐后稳住一秒，樱桃就会落下。有小碟时先移到碟上，过凸起要放慢。|Hold still for a second to add the cherry. If a plate appears, move there first. Slow down over bumps.|お皿が出たら段差をゆっくり越えてお皿へ。1秒止まるとチェリーがのるよ。|접시가 나오면 턱을 천천히 넘어 접시로 가요. 1초간 멈추면 체리가 올라가요.|Reste immobile une seconde pour la cerise. Si une soucoupe apparaît, rejoins-la en douceur.|Falls ein Teller erscheint, fahre vorsichtig über die Hügel dorthin. Halte für die Kirsche eine Sekunde still.|Si aparece un plato, llega hasta él despacio. Mantén el equilibrio un segundo para la guinda.|Se aparecer um prato, vá devagar até ele. Pare por um segundo para ganhar a cereja.',
    offline:'无法保存，进度仅本次有效。|Storage unavailable. Progress lasts this session only.|保存できないため、進捗は今回のみ有効です。|저장할 수 없어 이번 게임에서만 진행이 유지돼요.|Stockage indisponible. Progression limitée à cette session.|Speichern nicht möglich. Fortschritt nur für diese Sitzung.|No se puede guardar. El progreso dura esta sesión.|Não foi possível salvar. Progresso válido só nesta sessão.',
    f0:'草莓|Strawberry|いちご|딸기|Fraise|Erdbeere|Fresa|Morango',
    f1:'薄荷|Mint|ミント|민트|Menthe|Minze|Menta|Menta',
    f2:'芒果|Mango|マンゴー|망고|Mangue|Mango|Mango|Manga',
    f3:'蓝莓|Blueberry|ブルーベリー|블루베리|Myrtille|Blaubeere|Arándano|Mirtilo',
    f4:'香草|Vanilla|バニラ|바닐라|Vanille|Vanille|Vainilla|Baunilha',
    f5:'巧克力|Chocolate|チョコ|초콜릿|Chocolat|Schokolade|Chocolate|Chocolate'
  };
  for(const [key,row] of Object.entries(rows)){
    row.split('|').forEach((value,i)=>{messages[langs[i]][key]=value});
  }
  BooplandI18n.register('wobble-cone',messages);
})();