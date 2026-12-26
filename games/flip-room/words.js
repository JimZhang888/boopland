(() => {
  'use strict';
  const rows={
    inProgress:'可续玩|Resume|つづきから|이어하기|Reprendre|Fortsetzen|Continuar|Continuar',
    title:'翻屋找鱼干|Flip for Fish|くるりんおさかな探し|방을 돌려 생선 찾기|Le chat renversant|Fisch im Drehzimmer|Gira y pesca|Gire e pesque',
    select:'选关|Rooms|部屋を選ぶ|방 선택|Chambres|Zimmer|Habitaciones|Quartos',
    board:'立体纸盒，拖动观察|Drag to inspect the room|ドラッグで部屋を見回す|드래그로 방 둘러보기|Faites glisser pour voir la pièce|Zum Umsehen ziehen|Arrastra para observar|Arraste para olhar',
    help:'怎么玩|How to play|遊び方|게임 방법|Règles|Spielregeln|Cómo jugar|Como jogar',
    look:'切换视角|Change view|視点を変える|시점 전환|Changer de vue|Ansicht ändern|Cambiar vista|Mudar visão',
    mute:'关闭音效|Mute|消音|소리 끄기|Couper le son|Ton aus|Silenciar|Silenciar',
    unmute:'打开音效|Sound on|音を出す|소리 켜기|Activer le son|Ton an|Activar sonido|Ativar som',
    flips:'翻转|Turns|回転|회전|Coups|Züge|Giros|Giros',
    par:'最少|Par|最少|최소|Minimum|Minimum|Mínimo|Mínimo',
    undo:'撤销|Undo|戻す|무르기|Annuler|Zurück|Deshacer|Desfazer',
    reset:'重来|Retry|やり直す|다시|Rejouer|Neustart|Repetir|Repetir',
    hint:'提示|Hint|ヒント|힌트|Indice|Tipp|Pista|Dica',
    close:'关闭|Close|閉じる|닫기|Fermer|Schließen|Cerrar|Fechar',
    U:'向后翻|Roll away|奥へ回す|뒤로 굴리기|Vers le fond|Nach hinten|Hacia el fondo|Para o fundo',
    L:'向左翻|Roll left|左へ回す|왼쪽으로|À gauche|Nach links|A la izquierda|À esquerda',
    R:'向右翻|Roll right|右へ回す|오른쪽으로|À droite|Nach rechts|A la derecha|À direita',
    D:'向前翻|Roll toward you|手前へ回す|앞으로 굴리기|Vers vous|Nach vorn|Hacia ti|Para a frente',
    grip:'抓垫|Grip|つかむ|잡기|Tenir|Halt|Agarrar|Segurar',
    letgo:'松爪|Let go|離す|놓기|Lâcher|Los|Soltar|Soltar',
    start:'点右箭头，让猫落在鱼干上。|Tap → to land on the fish.|右矢印でおさかなに着地しよう。|→를 눌러 생선에 착지하세요.|Touchez → pour atterrir sur le poisson.|Tippe auf → und lande auf dem Fisch.|Pulsa → para caer sobre el pescado.|Toque em → para cair no peixe.',
    back:'先按 ↑ 翻向后墙，再借木柜停住。|Roll to the back wall ↑. Let the dresser stop you.|↑ で奥の壁へ。たんすで止まろう。|↑로 뒷벽에 가서 서랍장에 기대세요.|Roulez vers le fond ↑. La commode vous arrêtera.|Mit ↑ zur Rückwand, dann am Schrank stoppen.|Ve al fondo ↑ y frena con la cómoda.|Vá para o fundo ↑ e pare na cômoda.',
    lock:'带锁的绿箱固定不动。|Green blocks with locks stay put.|錠前付きの緑の箱は動かないよ。|자물쇠가 달린 초록 상자는 고정돼요.|Les blocs verts à cadenas sont fixes.|Grüne Kisten mit Schloss sitzen fest.|Las cajas verdes con candado no se mueven.|Caixas verdes com cadeado são fixas.',
    preview:'按住方向键看落点，移开可取消。|Hold an arrow to preview. Slide off to cancel.|矢印を長押しで着地点を確認。ずらすと取消。|화살표를 길게 누르면 미리 보기, 벗어나면 취소.|Maintenez une flèche pour prévoir la chute. Glissez hors du bouton pour annuler.|Pfeil halten für Vorschau. Zum Abbrechen wegziehen.|Mantén una flecha para ver la caída. Sal para cancelar.|Segure a seta para prever. Deslize para fora para cancelar.',
    grab:'点猫爪抓住红垫，让柜子先落下。|Tap the paw to grip the red mat. Let the dresser fall first.|肉球で赤いマットをつかみ、たんすを先に落とそう。|발바닥을 눌러 매트를 잡고 서랍장부터 떨어뜨려요.|Tenez le tapis avec la patte et laissez tomber la commode.|Pfote antippen, Matte greifen, Schrank zuerst fallen lassen.|Pulsa la pata para agarrarte y deja caer la cómoda.|Toque na pata para se segurar. Deixe a cômoda cair.',
    twice:'抓稳啦！连续向右翻两次。|Hold tight! Roll right twice.|つかんだ！右へ連続で2回転。|잘 잡았어요! 오른쪽으로 두 번 굴려요.|Bien accroché ! Deux tours à droite.|Gut festhalten! Zweimal nach rechts.|¡Bien! Gira dos veces a la derecha.|Segure firme! Gire duas vezes à direita.',
    once:'再向右翻一次。|Roll right once more.|もう一度右へ。|오른쪽으로 한 번 더.|Encore une fois à droite.|Noch einmal nach rechts.|Otra vez a la derecha.|Mais uma vez à direita.',
    ready:'现在松爪，正好落到鱼干上！|Let go to land on the fish!|ここで離すとおさかなに着地！|이제 놓으면 생선에 착지해요!|Lâchez pour attraper le poisson !|Jetzt loslassen und auf dem Fisch landen!|¡Suéltate para caer en el pescado!|Solte para cair no peixe!',
    held:'爪子已抓牢。等落点合适再松爪。|Holding tight. Let go when the landing looks right.|つかみ中。着地点を見てから離そう。|잡았어요. 착지할 곳을 보고 놓으세요.|Bien accroché. Lâchez au bon moment.|Gut festgekrallt. Lass im richtigen Moment los.|Estás sujeto. Suéltate en el sitio justo.|Segurando. Solte quando for a hora.',
    mat:'先落到红垫上，才能抓住它。|Land on a red mat to grip it.|赤いマットに乗るとつかめるよ。|빨간 매트에 착지해야 잡을 수 있어요.|Atterrissez sur un tapis rouge pour vous accrocher.|Erst auf der roten Matte kannst du dich festkrallen.|Cae en una alfombra roja para agarrarte.|Caia no tapete vermelho para se segurar.',
    yarn:'毛线球也会落下，可以用来垫脚。|The yarn ball falls too. Use it as a step.|毛糸玉も落ちるよ。足場にしよう。|실뭉치도 떨어져요. 발판으로 써 보세요.|La pelote tombe aussi. Utilisez-la comme marche.|Auch das Knäuel fällt. Nutze es als Stufe.|El ovillo también cae. Úsalo como escalón.|O novelo também cai. Use-o como degrau.',
    water:'别停在蓝水滴上，猫爪会沾湿。|Keep paws dry. Avoid landing on blue drops.|青いしずくに止まると足がぬれるよ。|파란 물방울에 착지하면 발이 젖어요.|Évitez les gouttes bleues pour garder les pattes sèches.|Lande nie auf einem blauen Tropfen. Sonst gibt es nasse Pfoten.|Evita las gotas azules para no mojarte las patas.|Não pouse nas gotas azuis ou vai molhar as patas.',
    rail:'双箭头抽屉只能沿滑轨移动。|The ↔ drawer slides only along its rail.|↔ の引き出しはレールに沿って動くよ。|↔ 서랍은 레일을 따라서만 움직여요.|Le tiroir ↔ ne glisse que sur son rail.|Die Schublade ↔ gleitet nur auf der Schiene.|El cajón ↔ solo se mueve por su riel.|A gaveta ↔ só desliza pelo trilho.',
    both:'两条鱼干都要拿到，顺序不限。|Catch both fish in either order.|順番は自由。2匹とも集めよう。|순서에 상관없이 생선 두 마리를 모으세요.|Attrapez les deux poissons dans l’ordre de votre choix.|Hol beide Fische in beliebiger Reihenfolge.|Atrapa los dos peces en cualquier orden.|Pegue os dois peixes em qualquer ordem.',
    one:'吃到一条！再找另一条。|One down, one to go!|あと1匹！|이제 한 마리만 더!|Encore un poisson !|Noch ein Fisch!|¡Solo falta uno!|Falta só um!',
    stop:'要停在鱼干上，路过不算哦。|Stop on the fish. Passing through won’t count.|通過はだめ。おさかなに止まろう。|지나치지 말고 생선 위에 멈춰요.|Il faut s’arrêter sur le poisson.|Bleib auf dem Fisch stehen, um ihn zu fangen.|Debes detenerte en el pescado.|Pare sobre o peixe para pegá-lo.',
    orbit:'拖动纸盒看侧面，不计步。|Drag to look around for free.|ドラッグで見回しても手数は増えないよ。|드래그로 둘러봐도 횟수는 그대로예요.|Faites glisser pour observer sans jouer.|Zum Umsehen ziehen. Das kostet keinen Zug.|Arrastra para mirar sin gastar giros.|Arraste para observar sem gastar giros.',
    solution:'{action} · 还需翻 {n} 次|{action} · Turns left {n}|{action} · あと{n}回転|{action} · 남은 회전 {n}|{action} · Coups restants {n}|{action} · Noch {n} Züge|{action} · Giros restantes {n}|{action} · Giros restantes {n}',
    stuck:'这里走不通，撤销试试。|No route from here. Try Undo.|ここからは行けないよ。戻してみよう。|여기서는 길이 없어요. 한 수 물려 보세요.|Impasse. Annulez un coup.|Sackgasse. Nimm einen Zug zurück.|Sin salida. Prueba a deshacer.|Sem saída. Tente desfazer.',
    landing:'爪印是猫的落点，圆点是家具的落点。|Paw for the cat, dots for other pieces.|肉球は猫の着地、点は家具の着地。|발자국은 고양이, 점은 가구의 착지점이에요.|Patte pour le chat, points pour les objets.|Pfote für die Katze, Punkte für die Objekte.|Huella para el gato, puntos para los objetos.|Pata para o gato, pontos para os objetos.',
    dry:'会落进水里！移开可取消。|Wet landing! Slide away to cancel.|ぬれちゃう！ずらして取り消そう。|젖겠어요! 밖으로 밀어서 취소하세요.|Chute dans l’eau ! Écartez le doigt pour annuler.|Nasse Pfoten! Zum Abbrechen wegziehen.|¡Agua! Desliza fuera para cancelar.|Água! Deslize para fora para cancelar.',
    win:'鱼干到爪！|Fish caught!|とれた！|생선을 잡았어요!|Poisson attrapé !|Fisch gefangen!|¡Pescado!|Pegou o peixe!',
    perfect:'一爪不多，刚刚好！|Perfect in every turn!|ぴったり最少手！|최소 회전 성공!|Parcours parfait !|Perfekt gedreht!|¡Giros perfectos!|Giros perfeitos!',
    wet:'肉垫沾水啦|Wet paws!|足がぬれちゃった|발이 젖었어요|Pattes mouillées !|Nasse Pfoten!|¡Patas mojadas!|Patas molhadas!',
    next:'下一关|Next room|次の部屋|다음 방|Suite|Weiter|Siguiente|Próximo',
    best:'最佳|Best|ベスト|최고|Record|Rekord|Récord|Recorde',
    progress:'已过 {n}/20 · 最少步 {m}/20|Cleared {n}/20 · Perfect {m}/20|クリア {n}/20 · 最少 {m}/20|완료 {n}/20 · 최소 {m}/20|Réussies {n}/20 · Parfaites {m}/20|Gelöst {n}/20 · Perfekt {m}/20|Superadas {n}/20 · Perfectas {m}/20|Concluídos {n}/20 · Perfeitos {m}/20',
    restart:'从头再试？|Start over?|最初から？|처음부터 할까요?|Recommencer ?|Neu beginnen?|¿Empezar de nuevo?|Recomeçar?',
    cancel:'继续玩|Resume|続ける|계속|Continuer|Weiter|Continuar|Continuar',
    rules:'每次翻转 90°，猫和家具一起下落。停在每条鱼干上就过关，翻转越少越好。|Each turn rolls the room 90°. Everything falls together. Stop on every fish in as few turns as possible.|90° 回すたび猫と家具が落ちます。少ない回転ですべての魚に止まろう。|90° 돌리면 고양이와 가구가 함께 떨어져요. 최대한 적게 돌려 모든 생선에 멈추세요.|À chaque quart de tour, chat et meubles tombent ensemble. Arrêtez-vous sur chaque poisson en un minimum de coups.|Pro Vierteldrehung fallen Katze und Möbel zusammen. Lande mit möglichst wenigen Zügen auf jedem Fisch.|Cada giro de 90° hace caer al gato y los muebles. Detente en cada pescado en el mínimo de giros.|A cada giro de 90°, gato e móveis caem juntos. Pare em cada peixe com o mínimo de giros.',
    gripHelp:'在红垫上点猫爪，猫能原地等多次翻转。再点松爪。抓垫次数有限，松爪不计步。|On a red mat, tap the paw to stay put for several turns. Tap again to drop. Grips are limited. Letting go is free.|赤いマットで肉球を押すと回しても動きません。もう一度押すと落下。つかむ回数は有限で、離すのは無料。|빨간 매트에서 발을 누르면 여러 회전 동안 버텨요. 다시 누르면 떨어져요. 잡기 횟수는 제한되고 놓기는 무료예요.|Sur le tapis rouge, touchez la patte pour rester en place plusieurs tours. Retouchez pour lâcher sans coût. Prises limitées.|Auf der roten Matte hältst du dich per Pfote mehrere Züge fest. Erneut tippen zum kostenlosen Loslassen. Begrenzte Griffe.|En la alfombra roja pulsa la pata para sujetarte varios giros. Pulsa otra vez para soltarte gratis. Agarrones limitados.|No tapete vermelho, toque na pata para ficar por vários giros. Toque de novo para soltar sem custo. Usos limitados.',
    keys:'方向键翻转 · 空格抓放 · Z 撤销 · H 提示 · R 重来|Arrows to roll · Space to grip or release · Z undo · H hint · R retry|矢印で回転 · 空白でつかむ／離す · Z 戻す · H ヒント · R やり直す|화살표 회전 · 스페이스 잡기/놓기 · Z 무르기 · H 힌트 · R 다시|Flèches pour tourner · Espace pour tenir ou lâcher · Z annuler · H indice · R rejouer|Pfeile drehen · Leertaste hält oder löst · Z zurück · H Tipp · R Neustart|Flechas para girar · Espacio para agarrar o soltar · Z deshacer · H pista · R repetir|Setas para girar · Espaço segura ou solta · Z desfaz · H dica · R repetir'
  };
  const dict={};
  const langs=['zh-CN','en','ja','ko','fr','de','es','pt-BR'];
  for(const [key,value] of Object.entries(rows)) {
    value.split('|').forEach((text,i)=>{(dict[langs[i]]??={})[key]=text});
  }
  BooplandI18n.register('flip-room', dict);
})();
