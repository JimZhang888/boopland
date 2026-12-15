(() => {
  'use strict';
  const keys=['zh-CN','en','ja','ko','fr','de','es','pt-BR'];
  const messages=Object.fromEntries(keys.map(k=>[k,{}]));
  const words={
    title:'透视小镇|Parallax Village|遠近の町|원근 마을|Village en perspective|Blickwinkel-Dorf|Villa en perspectiva|Vila em Perspectiva',
    help:'怎么玩|How to play|遊び方|게임 방법|Comment jouer|Spielanleitung|Cómo jugar|Como jogar',
    pause:'暂停|Pause|一時停止|일시 정지|Pause|Pause|Pausa|Pausa',
    map:'选关|Levels|ステージ選択|레벨 선택|Niveaux|Levelauswahl|Niveles|Fases',
    play:'旋转小镇|Rotate the village|町を回す|마을 회전|Pivoter le village|Dorf drehen|Gira la villa|Gire a vila',
    undo:'撤销|Undo|戻す|실행 취소|Annuler|Zurück|Deshacer|Desfazer',
    left:'向左转|Turn left|左に回す|왼쪽으로 회전|Tourner à gauche|Links drehen|Girar a la izquierda|Girar à esquerda',
    right:'向右转|Turn right|右に回す|오른쪽으로 회전|Tourner à droite|Rechts drehen|Girar a la derecha|Girar à direita',
    hint:'下一步提示|Next hint|次のヒント|다음 힌트|Indice|Tipp|Pista|Dica',
    retry:'重试|Retry|やり直す|다시 시도|Réessayer|Neustart|Reintentar|Tentar de novo',
    close:'关闭|Close|閉じる|닫기|Fermer|Schließen|Cerrar|Fechar',
    resume:'继续|Resume|続ける|계속|Continuer|Weiter|Continuar|Continuar',
    next:'下一关|Next level|次へ|다음 레벨|Niveau suivant|Weiter|Siguiente|Próxima',
    level:'第 {n} 关|Level {n}|ステージ {n}|레벨 {n}|Niveau {n}|Level {n}|Nivel {n}|Fase {n}',
    step:'步数 {n} / {p}|Moves {n} / {p}|手数 {n} / {p}|행동 {n} / {p}|Coups {n} / {p}|Züge {n} / {p}|Pasos {n} / {p}|Ações {n} / {p}',
    best:'最佳 {n}|Best {n}|ベスト {n}|최고 기록 {n}|Record {n}|Bestwert {n}|Récord {n}|Recorde {n}',
    perfect:'最短路线|Shortest route|最短ルート|최단 경로|Trajet optimal|Kürzester Weg|Ruta más corta|Rota mais curta',
    start:'点绿框屋顶，走向红顶小屋|Tap the outlined roof to reach the red house.|緑の枠の屋根をタップして赤い屋根の家へ|초록 테두리 지붕을 눌러 빨간 집으로 가요|Touchez le toit entouré de vert pour rejoindre la maison rouge.|Tippe auf das grün umrandete Dach. Ziel ist das rote Haus.|Toca el techo con borde verde para ir a la casa roja.|Toque no telhado com borda verde para chegar à casa vermelha.',
    turn:'左右滑动，让屋顶的边对齐|Swipe sideways to line up the edges.|左右にスワイプして屋根の辺をつなごう|좌우로 밀어 지붕 모서리를 맞춰요|Glissez pour aligner les bords des toits.|Wische seitlich, bis die Kanten passen.|Desliza para alinear los bordes.|Deslize para alinhar as bordas.',
    walk:'点绿框，沿着接缝走|Follow the seams. Tap a green outline.|つなぎ目に沿って緑の枠をタップ|이어진 초록 테두리를 눌러요|Suivez les raccords verts en touchant les toits.|Folge den Nähten. Tippe auf einen grünen Rand.|Sigue las uniones. Toca un borde verde.|Siga as junções. Toque numa borda verde.',
    need:'集齐小太阳，门才会打开|Collect all the suns to open the door.|太陽を全部集めて扉を開けよう|해를 모두 모아 문을 열어요|Ramassez tous les soleils pour ouvrir la porte.|Sammle alle Sonnen, um die Tür zu öffnen.|Recoge todos los soles para abrir la puerta.|Colete todos os sóis para abrir a porta.',
    lit:'门开了，去红顶小屋|Door open! Head for the red roof.|扉が開いたよ。赤い屋根の家へ|문이 열렸어요. 빨간 집으로 가요|Porte ouverte ! Visez le toit rouge.|Tür offen! Zum roten Dach.|¡Puerta abierta! Ve al techo rojo.|Porta aberta! Vá até o telhado vermelho.',
    lift:'站上蓝台，再点一次升降|Tap again on the blue lift to ride it.|青い台に乗り、もう一度タップで昇降|파란 승강대에 올라 다시 눌러요|Sur la plateforme bleue, retouchez-la pour monter ou descendre.|Auf dem blauen Lift zum Fahren erneut tippen.|Vuelve a tocar el ascensor azul al subirte.|Já na plataforma azul, toque de novo para subir ou descer.',
    lever:'站在红杆旁，再点一次转桥|Tap again at the red lever to turn the bridge.|赤いレバーに着いたら再タップで橋を回す|빨간 레버에 도착해 다시 누르면 다리가 돌아요|Près du levier rouge, retouchez-le pour pivoter le pont.|Am roten Hebel erneut tippen, um die Brücke zu drehen.|Junto a la palanca roja, tócala para girar el puente.|Na alavanca vermelha, toque de novo para girar a ponte.',
    fragile:'离开裂纹屋顶后，它会塌落|Cracked roofs fall when you leave.|ひびのある屋根は離れると崩れるよ|금 간 지붕은 떠나면 무너져요|Les toits fissurés tombent après votre départ.|Rissige Dächer brechen hinter dir weg.|Los techos agrietados caen al salir.|Telhados rachados caem quando você sai.',
    blocked:'这条边没接上，转动试试|No seam here. Try turning.|辺がつながっていないよ。回してみよう|이어지지 않았어요. 돌려 보세요|Bords séparés. Essayez de tourner.|Keine Verbindung. Drehe das Dorf.|Sin unión. Prueba a girar.|Sem ligação. Tente girar.',
    here:'点橙色箭头指向的屋顶|Tap the roof with the orange arrow.|オレンジの矢印の屋根をタップ|주황 화살표가 있는 지붕을 눌러요|Touchez le toit à la flèche orange.|Tippe auf das Dach mit dem orangen Pfeil.|Toca el techo con la flecha naranja.|Toque no telhado com a seta laranja.',
    roof:'屋顶 {n}|Roof {n}|屋根 {n}|지붕 {n}|Toit {n}|Dach {n}|Techo {n}|Telhado {n}',
    goal:'红顶小屋|Red house|赤い屋根の家|빨간 집|Maison rouge|Rotes Haus|Casa roja|Casa vermelha',
    sun:'小太阳|Sun|太陽|해|Soleil|Sonne|Sol|Sol',
    dead:'路断了|Cut off|行き止まり|길이 끊겼어요|Voie coupée|Sackgasse|Sin salida|Sem saída',
    why:'裂纹屋顶只能走一次，这条路走不通。撤销后换条路吧。|Cracked roofs can only be crossed once. Undo and try a different route.|ひびのある屋根は一度しか通れません。戻して別の道を探そう。|금 간 지붕은 한 번만 건널 수 있어요. 되돌리고 다른 길을 찾아요.|Chaque toit fissuré ne se traverse qu’une fois. Annulez et changez de trajet.|Rissige Dächer tragen nur einmal. Mach den Zug rückgängig und suche einen anderen Weg.|Los techos agrietados se cruzan una sola vez. Deshaz el paso y busca otra ruta.|Só dá para passar uma vez por um telhado rachado. Desfaça a ação e tente outra rota.',
    win:'到家啦|Home at last|ただいま！|집에 도착했어요|De retour chez soi|Zu Hause!|¡En casa!|Chegou em casa!',
    end:'走遍了小镇|Village complete|町を踏破！|마을 탐험 완료|Village exploré|Dorf erkundet|¡Villa completada!|Vila completa!',
    confirm:'从本关起点重新出发？|Start this level again?|このステージを最初から？|이 레벨을 처음부터 할까요?|Recommencer ce niveau ?|Level neu beginnen?|¿Reiniciar este nivel?|Reiniciar esta fase?',
    save:'存储不可用，本次进度只保留到关闭页面。|Storage unavailable. Progress lasts until you leave.|保存できません。ページを閉じると記録が消えます。|저장할 수 없어요. 페이지를 닫으면 기록이 사라져요.|Stockage indisponible. La progression sera perdue en quittant.|Speichern nicht möglich. Der Fortschritt geht beim Verlassen verloren.|Sin almacenamiento. Al salir se perderá el progreso.|Sem armazenamento. Ao sair, o progresso será perdido.',
    how:'点绿框屋顶，一次走一格到红顶小屋。横滑或点弯箭头转动小镇。视角对了，远近两条边也能缝在一起。|Tap outlined roofs one at a time to reach the red house. Swipe sideways or use the curved arrows to turn. Even distant edges can meet.|緑の枠を一つずつタップして赤い屋根の家へ。横スワイプか矢印で回すと離れた辺もつながります。|초록 테두리를 한 칸씩 눌러 빨간 집으로 가요. 좌우로 밀거나 화살표를 눌러 돌리면 먼 지붕도 이어져요.|Touchez les toits entourés un par un pour rejoindre la maison rouge. Glissez ou utilisez les flèches pour tourner et joindre des bords éloignés.|Tippe Dach für Dach bis zum roten Haus auf die grünen Ränder. Wische seitlich oder drehe mit den Pfeilen. Auch ferne Kanten können sich treffen.|Toca los techos marcados uno por uno hasta la casa roja. Desliza o usa las flechas para girar y unir bordes lejanos.|Toque nos telhados marcados, um por vez, até a casa vermelha. Deslize ou use as setas para girar e unir bordas distantes.',
    count:'行走、旋转、操作机关各算一步。斜线后是最少步数，超出仍可继续。灯泡只提示下一步。|Walking, turning and using a device each cost one move. The second number is the shortest route, with no limit. The bulb shows one step.|移動、回転、仕掛けの操作は各1手。右の数は最短手数で制限はありません。電球で次の一手を表示。|이동, 회전, 장치 조작은 각각 한 수예요. 뒤의 수는 최단 기록이며 제한은 없어요. 전구로 다음 수를 봐요.|Marche, rotation ou mécanisme valent un coup. Le second nombre est le minimum, sans limite. L’ampoule indique un coup.|Gehen, Drehen und Bedienen zählen je einen Zug. Die zweite Zahl ist das Minimum, kein Limit. Die Lampe zeigt einen Zug.|Mover, girar o usar un mecanismo cuesta un paso. La segunda cifra es el mínimo, sin límite. La bombilla sugiere un paso.|Andar, girar ou usar um mecanismo conta uma ação. O segundo número é o mínimo, sem limite. A lâmpada sugere uma ação.',
    replace:'换关将替换当前路线，最佳步数保留。|Switching levels replaces your route. Best scores stay.|別のステージに移ると現在の道順は消えます。ベスト記録は残ります。|레벨을 바꾸면 현재 경로가 사라져요. 최고 기록은 남아요.|Changer de niveau remplace le trajet actuel. Les records restent.|Levelwechsel verwirft den Weg. Bestwerte bleiben.|Cambiar de nivel borra la ruta actual. Se conservan los récords.|Trocar de fase apaga a rota atual. Os recordes ficam.'
  };
  for(const [id,row] of Object.entries(words)) row.split('|').forEach((word,i)=>messages[keys[i]][id]=word);
  BooplandI18n.register('pv',messages);
})();
