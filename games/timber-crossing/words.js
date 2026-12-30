'use strict';
(() => {
  const names=[
    'title','level','select','help','mute','sound','undo','retry','tip','watch','next','close','resume','shuffle',
    'start','balance','weight','cart','span','load','bell','mark','backtrack','long',
    'left','right','empty','heavy','stuck','saved','perfect','finish',
    'how','center','lengths','cargo','piers','supports','bells','award','keys',
    'wood','move','steps','total','cleared','pending','try'
  ];
  const table={
    'zh-CN':[
      '抽木搭桥','第 {n} 关','选关','玩法与暂停','关闭音效','开启音效','撤销','重来','提示','回放','下一关','关闭','继续','再玩一关',
      '点木条搭桥，别让红坠滑出绿线。','每层的红坠都要留在绿线内。','木条越长越重，刚好填满缺口。','点蓝箱换边，红坠也会跟着移。','按桥墩分段铺，圆圈里是还差的长度。','底柱各托 {n} 根上层木条，先给塔减重。','接上铃铛桥墩，蓝箱会自动换边。','试试星光标出的这一步。','这条路走不通，先撤销 {n} 步。','这根太长了，这一段还差 {n}。',
      '第 {r} 层向左倒了，红坠滑出了左端。','第 {r} 层向右倒了，红坠滑出了右端。','第 {r} 层抽空了，至少留一根支撑。','底柱压垮了！上面有 {a} 根，只能托 {b} 根。','还差 {n}，剩下的木条都太长了。','过桥啦！用了 {a} 步，{b} 步能拿萝卜。','稳稳过桥！{n} 步拿到萝卜。','全部过桥！收集了 {a} / {b} 根萝卜。',
      '点一下木条，把它抽出来铺向小旗。桥搭通、塔站稳，兔子就会出发。','绿线连着最外侧的支撑。红坠是这层以上的重心，要落在绿线上。','木条上的数字是长度，也是重量。圆圈显示这段还缺多少。','点蓝箱让小车换边。它很重，会挪动每层的红坠。','从左到右逐段填满，木条不能越过桥墩。','带铁箍的底柱各托 {n} 根上层木条。塔底标着上层根数和承重上限。','每接到一个铃铛桥墩，箱子就自动滑到另一端。前后都要站稳。','用最少的步数过桥就能拿到萝卜。移箱算一步，撤销会退回步数。','方向键选择，空格抽木或移箱。Z 撤销，R 重来，H 提示，P 暂停。',
      '从上数第 {r} 层，从左数第 {p} 根，长度 {n}','移动蓝箱','已走 {a} 步，萝卜目标 {b} 步','过桥 {a}/{n}　萝卜 {b}/{n}','已过桥','已拿萝卜','再试一次'
    ],
    en:[
      'Timber Crossing','Level {n}','Choose a level','How to play · Paused','Mute sounds','Turn on sounds','Undo','Restart','Hint','Replay','Next','Close','Continue','Play another',
      'Tap a timber to build. Keep the red bob on the green line.','Keep every red bob within its green line.','Longer timbers weigh more. Fill the gap exactly.','Tap the blue crate to shift the balance.','Build up to each pier. Circles show the gaps left.','Each base post holds {n} timbers. Lighten the tower first.','Reach a bell pier and the crate rolls across.','Try the move marked with a sparkle.','No way across from here. Undo {n} moves.','Too long. This gap needs {n}.',
      'Row {r} tipped left. The bob slipped past the left end.','Row {r} tipped right. The bob slipped past the right end.','Row {r} has no supports left. Keep at least one.','Base crushed! {a} timbers above, but room for only {b}.','A gap of {n} remains. All the timbers are too long.','Across in {a} moves! Aim for {b} to earn a carrot.','Perfect crossing! Carrot earned in {n} moves.','All bridges built! Carrots collected {a}/{b}.',
      'Tap a timber to lay it toward the flag. Finish the bridge with the tower standing and the rabbit will cross.','The green line links the outer supports. The red bob marks the center of mass above each row. Keep it on the line.','A timber’s number gives its length and weight. The circle shows the gap left in this span.','Tap the blue crate to roll it across. Its weight shifts every bob.','Fill spans from left to right. A timber cannot extend past a pier.','Each metal-banded base post holds {n} timbers above. The counter shows their number and the limit.','Each bell pier sends the crate to the opposite side. Stay balanced before and after it rolls.','Use the fewest moves to earn a carrot. Moving the crate costs a move. Undo gives moves back.','Arrows select, Space acts. Z to undo, R to restart, H for a hint, P to pause.',
      'Row {r} from top, timber {p} from left, length {n}','Move blue crate','Moves {a}, carrot goal {b}','Crossings {a}/{n} · Carrots {b}/{n}','Crossed','Carrot earned','Try again'
    ],
    ja:[
      '木抜き橋づくり','第{n}面','ステージ選択','遊び方・一時停止','効果音を消す','効果音を入れる','戻す','やり直す','ヒント','リプレイ','次へ','閉じる','続ける','もう一面',
      '木をタップして橋にしよう。赤い重りは緑の線の上に。','各段の赤い重りを緑の線の上に保とう。','長い木ほど重いよ。隙間をぴったり埋めよう。','青い箱をタップして重心を動かそう。','橋脚ごとに区切って置こう。丸の数字は残りの長さ。','下の柱は1本で上の木を{n}本支えるよ。まず上を軽く。','鈴の橋脚に着くと、箱が反対側へ動くよ。','星が光るところを試そう。','ここからは渡れないよ。{n}手戻そう。','長すぎるよ。ここはあと{n}。',
      '{r}段目が左に傾いたよ。重りが左端を越えたね。','{r}段目が右に傾いたよ。重りが右端を越えたね。','{r}段目が空だよ。支えを1本は残そう。','柱がつぶれた！上に{a}本、支えられるのは{b}本。','残りは{n}。どの木も長すぎるよ。','{a}手で渡れた！{b}手ならニンジンがもらえるよ。','お見事！{n}手でニンジンを獲得。','全ステージクリア！ニンジン {a}/{b}。',
      '木をタップすると抜けて旗に向かって並ぶよ。塔を倒さず橋を完成させるとウサギが渡るよ。','両端の支えを結ぶのが緑の線。各段より上の重心を表す赤い重りを線の上に保とう。','木の数字は長さと重さ。丸の数字は次の区切りまでの残りの長さ。','青い箱をタップして反対側へ動かそう。箱の重みで各段の重りが動くよ。','左から順に埋めよう。橋脚をまたいで木は置けないよ。','金具の付いた柱1本で上の木を{n}本支えるよ。下の数字は上の木の本数と限界。','鈴のある橋脚に届くたび、箱は反対側へ。動く前後のバランスを考えよう。','最少手数で渡るとニンジンがもらえるよ。箱の移動も1手。戻すと手数も戻るよ。','矢印で選び、スペースで決定。Zで戻す、Rでやり直す、Hでヒント、Pで一時停止。',
      '上から{r}段目、左から{p}本目、長さ{n}','青い箱を動かす','{a}手、目標{b}手','クリア {a}/{n} ・ ニンジン {b}/{n}','クリア済み','ニンジン獲得','もう一度'
    ],
    ko:[
      '나무 뽑아 다리 놓기','{n}단계','단계 선택','게임 방법 · 일시 정지','효과음 끄기','효과음 켜기','무르기','다시','힌트','다시 보기','다음','닫기','계속','한 판 더',
      '나무를 눌러 다리를 놓아요. 빨간 추는 초록 선 안에!','모든 빨간 추가 초록 선 위에 있어야 해요.','긴 나무가 더 무거워요. 빈 곳을 꼭 맞게 채워요.','파란 상자를 눌러 무게중심을 옮겨요.','교각 사이를 채워요. 원 안의 숫자는 남은 길이예요.','밑기둥 하나가 위의 나무 {n}개를 받쳐요. 위부터 가볍게!','종이 달린 교각에 닿으면 상자가 반대편으로 굴러요.','별이 반짝이는 곳을 눌러 보세요.','여기서는 건널 수 없어요. {n}수 물러 보세요.','너무 길어요. 여기는 {n}만큼 남았어요.',
      '위에서 {r}번째 층이 왼쪽으로 기울었어요. 추가 왼쪽 끝을 벗어났어요.','위에서 {r}번째 층이 오른쪽으로 기울었어요. 추가 오른쪽 끝을 벗어났어요.','{r}번째 층이 비었어요. 기둥을 하나 이상 남겨요.','밑기둥이 무너졌어요! 위에 {a}개, 한도는 {b}개예요.','{n}만큼 남았지만 나무가 모두 너무 길어요.','{a}수에 건넜어요! {b}수면 당근을 받아요.','완벽해요! {n}수에 당근을 받았어요.','모든 다리 완성! 모은 당근 {a}/{b}.',
      '나무를 누르면 뽑혀서 깃발 쪽으로 놓여요. 탑이 서 있고 다리가 완성되면 토끼가 건너요.','초록 선은 양 끝의 기둥을 이어요. 각 층 위의 무게중심을 나타내는 빨간 추를 선 안에 두세요.','나무의 숫자는 길이와 무게예요. 원 안의 숫자는 이 구간에 남은 길이예요.','파란 상자를 눌러 반대쪽으로 보내요. 무거워서 모든 추가 움직여요.','왼쪽부터 채워요. 나무는 교각을 넘어갈 수 없어요.','쇠띠가 달린 밑기둥 하나는 나무 {n}개를 받쳐요. 아래에는 위쪽 나무 수와 한도가 보여요.','종이 달린 교각에 닿을 때마다 상자가 반대쪽으로 굴러요. 이동 전후에 균형을 잡아야 해요.','최소 횟수로 건너면 당근을 받아요. 상자 이동도 한 수예요. 무르면 횟수도 줄어요.','방향키로 선택하고 스페이스로 실행해요. Z 무르기, R 다시, H 힌트, P 일시 정지.',
      '위에서 {r}층, 왼쪽에서 {p}번째, 길이 {n}','파란 상자 옮기기','{a}수, 당근 목표 {b}수','건넌 다리 {a}/{n} · 당근 {b}/{n}','완료','당근 획득','다시 도전'
    ],
    fr:[
      'Le pont du lapin','Niveau {n}','Choisir un niveau','Règles · Pause','Couper le son','Activer le son','Annuler','Rejouer','Indice','Revoir','Suite','Fermer','Continuer','Encore',
      'Touche une poutre. Garde le plomb rouge sur le trait vert.','Chaque plomb rouge doit rester sur son trait vert.','Les longues poutres pèsent plus lourd. Comble le vide sans dépasser.','Touche la caisse bleue pour déplacer le poids.','Relie les piles. Les cercles indiquent la longueur qui manque.','Chaque poteau porte {n} poutres. Allège d’abord le haut.','À chaque cloche, la caisse change de côté.','Essaie le coup marqué d’une étoile.','Impossible de traverser. Annule {n} coups.','Trop long. Il manque {n} ici.',
      'Rangée {r} inclinée à gauche. Le plomb a dépassé le bord gauche.','Rangée {r} inclinée à droite. Le plomb a dépassé le bord droit.','Rangée {r} vide. Laisse au moins un appui.','Base écrasée ! {a} poutres au-dessus pour une limite de {b}.','Il manque {n}. Toutes les poutres sont trop longues.','Traversée en {a} coups ! Vise {b} pour la carotte.','Bravo ! Carotte gagnée en {n} coups.','Tous les ponts sont prêts ! Carottes {a}/{b}.',
      'Touche une poutre pour la poser vers le drapeau. Termine le pont sans faire tomber la tour et le lapin traversera.','Le trait vert relie les appuis extérieurs. Le plomb rouge indique le centre de gravité au-dessus de cette rangée. Garde-le sur le trait.','Le chiffre sur le bois donne sa longueur et son poids. Le cercle affiche la longueur qui manque ici.','Touche la caisse bleue pour la faire rouler de l’autre côté. Son poids déplace tous les plombs.','Avance de gauche à droite. Une poutre ne peut pas dépasser une pile du pont.','Chaque poteau cerclé de métal porte {n} poutres. Le compteur indique le nombre de poutres au-dessus et la limite.','À chaque pile à cloche, la caisse roule vers le côté opposé. Vérifie l’équilibre avant et après.','Traverse en un minimum de coups pour gagner une carotte. Déplacer la caisse coûte un coup. Annuler le restitue.','Flèches pour choisir, Espace pour agir. Z annule, R recommence, H donne un indice, P met en pause.',
      'Rangée {r} depuis le haut, poutre {p} depuis la gauche, longueur {n}','Déplacer la caisse bleue','Coups {a}, objectif {b}','Ponts {a}/{n} · Carottes {b}/{n}','Traversée réussie','Carotte gagnée','Réessayer'
    ],
    de:[
      'Hasenbrücke','Level {n}','Level wählen','Spielregeln · Pause','Ton aus','Ton an','Zurück','Neustart','Tipp','Rückblick','Weiter','Schließen','Fortsetzen','Noch eins',
      'Tippe auf Holz. Das rote Lot muss auf der grünen Linie bleiben.','Halte jedes rote Lot auf seiner grünen Linie.','Längere Balken sind schwerer. Fülle die Lücke genau.','Tippe auf die blaue Kiste, um das Gewicht zu verlagern.','Baue bis zum Pfeiler. Die Kreise zeigen, wie viel noch fehlt.','Jede Stütze trägt {n} Balken. Entlaste zuerst den Turm.','Am Glockenpfeiler rollt die Kiste zur anderen Seite.','Probiere den Zug mit dem Stern.','Hier geht es nicht weiter. Geh {n} Züge zurück.','Zu lang. Hier fehlen noch {n}.',
      'Reihe {r} kippt nach links. Das Lot ist links über dem Rand.','Reihe {r} kippt nach rechts. Das Lot ist rechts über dem Rand.','Reihe {r} ist leer. Lass mindestens eine Stütze stehen.','Zu schwer! Oben liegen {a} Balken, erlaubt sind {b}.','Es fehlen noch {n}. Alle Balken sind zu lang.','In {a} Zügen geschafft! Ziel für die Karotte ist {b}.','Perfekt! Karotte in {n} Zügen verdient.','Alle Brücken fertig! Karotten {a}/{b}.',
      'Tippe einen Balken an, um ihn Richtung Fahne zu legen. Steht der Turm noch, wenn die Brücke fertig ist, läuft das Häschen los.','Die grüne Linie verbindet die äußeren Stützen. Das rote Lot zeigt den Schwerpunkt der Last darüber. Es muss auf der Linie bleiben.','Die Zahl am Balken ist seine Länge und sein Gewicht. Im Kreis steht die fehlende Länge.','Die blaue Kiste rollt beim Antippen zur anderen Seite. Ihr Gewicht verschiebt alle Lote.','Fülle die Abschnitte von links nach rechts. Kein Balken darf über einen Pfeiler hinausragen.','Jede Stütze mit Metallband trägt {n} Balken. Unten siehst du die Anzahl darüber und das Limit.','An jedem Glockenpfeiler wechselt die Kiste die Seite. Der Turm muss davor und danach im Gleichgewicht sein.','Hol dir die Karotte mit möglichst wenigen Zügen. Die Kiste zu bewegen zählt als Zug. Rückgängig machen erstattet den Zug.','Pfeiltasten wählen, Leertaste bestätigt. Z zurück, R Neustart, H Tipp, P Pause.',
      'Reihe {r} von oben, Balken {p} von links, Länge {n}','Blaue Kiste bewegen','Züge {a}, Karottenziel {b}','Brücken {a}/{n} · Karotten {b}/{n}','Geschafft','Karotte verdient','Erneut versuchen'
    ],
    es:[
      'Puente de madera','Nivel {n}','Elegir nivel','Cómo jugar · Pausa','Silenciar','Activar sonido','Deshacer','Reiniciar','Pista','Repetir','Siguiente','Cerrar','Continuar','Otro nivel',
      'Toca una viga. Mantén la pesa roja en la línea verde.','Cada pesa roja debe quedar en su línea verde.','Las vigas largas pesan más. Cubre el hueco exacto.','Toca la caja azul para desplazar el peso.','Une los pilares. Los círculos indican cuánto falta.','Cada soporte aguanta {n} vigas. Aligera la torre primero.','Al llegar a una campana, la caja cambia de lado.','Prueba el movimiento que brilla.','Desde aquí no se puede cruzar. Retrocede {n} pasos.','Es demasiado larga. Aquí falta {n}.',
      'La fila {r} se inclinó a la izquierda. La pesa salió por ese lado.','La fila {r} se inclinó a la derecha. La pesa salió por ese lado.','No quedan apoyos en la fila {r}. Deja al menos uno.','¡Cedió la base! Hay {a} vigas encima y solo aguanta {b}.','Falta {n} y todas las vigas son demasiado largas.','¡Cruzaste en {a} pasos! Intenta hacerlo en {b} para ganar la zanahoria.','¡Perfecto! Zanahoria conseguida en {n} pasos.','¡Todos los puentes listos! Zanahorias {a}/{b}.',
      'Toca una viga para sacarla y colocarla hacia la bandera. Si la torre sigue en pie al completar el puente, el conejo cruzará.','La línea verde une los apoyos extremos. La pesa roja marca el centro de gravedad de la carga de arriba. Mantenla en la línea.','El número de cada viga indica su longitud y peso. El círculo muestra cuánto falta en ese tramo.','Toca la caja azul para llevarla al otro lado. Su peso mueve todas las pesas rojas.','Completa cada tramo de izquierda a derecha. Una viga no puede sobrepasar un pilar.','Cada soporte con una banda de metal aguanta {n} vigas. El contador indica cuántas hay encima y el límite.','La caja cambia de lado al llegar a un pilar con campana. Mantén el equilibrio antes y después.','Cruza en el mínimo de pasos para ganar una zanahoria. Mover la caja cuenta como un paso. Deshacer lo recupera.','Usa las flechas para elegir y Espacio para actuar. Z deshace, R reinicia, H da una pista, P pausa.',
      'Fila {r} desde arriba, viga {p} desde la izquierda, longitud {n}','Mover la caja azul','Pasos {a}, objetivo {b}','Puentes {a}/{n} · Zanahorias {b}/{n}','Completado','Zanahoria conseguida','Reintentar'
    ],
    'pt-BR':[
      'Ponte do coelho','Fase {n}','Escolher fase','Como jogar · Pausa','Desligar som','Ligar som','Desfazer','Recomeçar','Dica','Rever','Avançar','Fechar','Continuar','Outra fase',
      'Toque na viga. Mantenha o peso vermelho na linha verde.','Cada peso vermelho precisa ficar na sua linha verde.','Vigas longas pesam mais. Preencha o espaço exato.','Toque na caixa azul para mudar o equilíbrio.','Ligue os pilares. Os círculos indicam quanto falta.','Cada apoio sustenta {n} vigas. Alivie a torre primeiro.','Ao chegar ao sino, a caixa muda de lado.','Tente a jogada marcada com uma estrela.','Não dá para cruzar daqui. Volte {n} jogadas.','Viga longa demais. Aqui falta {n}.',
      'A fileira {r} tombou à esquerda. O peso passou da ponta esquerda.','A fileira {r} tombou à direita. O peso passou da ponta direita.','A fileira {r} ficou vazia. Deixe pelo menos um apoio.','A base cedeu! Há {a} vigas acima e o limite é {b}.','Falta {n}. Todas as vigas são longas demais.','Travessia em {a} jogadas! Tente em {b} para ganhar uma cenoura.','Perfeito! Cenoura conquistada em {n} jogadas.','Todas as pontes prontas! Cenouras {a}/{b}.',
      'Toque em uma viga para puxá-la e colocá-la rumo à bandeira. Complete a ponte sem derrubar a torre e o coelho vai passar.','A linha verde liga os apoios das pontas. O peso vermelho marca o centro de massa acima de cada fileira. Mantenha-o na linha.','O número da viga indica o comprimento e o peso. O círculo mostra quanto falta nesse trecho.','Toque na caixa azul para levá-la ao outro lado. O peso dela desloca todos os pesos vermelhos.','Complete cada trecho da esquerda para a direita. Uma viga não pode passar de um pilar.','Cada apoio com cinta de metal sustenta {n} vigas. O contador mostra a quantidade acima e o limite.','Em cada pilar com sino, a caixa rola para o lado oposto. Mantenha o equilíbrio antes e depois.','Atravesse com o mínimo de jogadas para ganhar uma cenoura. Mover a caixa conta como uma jogada. Desfazer devolve a jogada.','Setas selecionam, Espaço confirma. Z desfaz, R recomeça, H dá uma dica, P pausa.',
      'Fileira {r} de cima, viga {p} da esquerda, comprimento {n}','Mover a caixa azul','Jogadas {a}, meta {b}','Pontes {a}/{n} · Cenouras {b}/{n}','Travessia concluída','Cenoura conquistada','Tentar de novo'
    ],
    "vi": [
      "Rút gỗ xây cầu", "Màn {n}", "Chọn màn", "Cách chơi · Tạm dừng", "Tắt âm", "Bật âm", "Hoàn tác", "Chơi lại", "Gợi ý", "Xem lại", "Tiếp", "Đóng", "Tiếp tục",
      "Chơi màn khác", "Chạm thanh gỗ để xây cầu. Giữ quả dọi đỏ trên vạch xanh.", "Giữ quả dọi đỏ của mỗi tầng trên vạch xanh.", "Thanh dài hơn cũng nặng hơn. Lấp vừa khít khoảng trống.",
      "Chạm thùng xanh để đổi bên. Quả dọi đỏ cũng sẽ dịch chuyển.", "Lát cầu từng nhịp. Số trong vòng tròn là độ dài còn thiếu.", "Mỗi trụ đỡ {n} thanh bên trên. Hãy giảm tải trước.",
      "Nối đến trụ có chuông, thùng xanh sẽ tự đổi bên.", "Thử bước có ngôi sao lấp lánh.", "Đường này không thông. Lùi {n} bước.", "Thanh quá dài. Nhịp này còn thiếu {n}.",
      "Tầng {r} đổ sang trái. Quả dọi vượt đầu trái.", "Tầng {r} đổ sang phải. Quả dọi vượt đầu phải.", "Tầng {r} hết gỗ. Phải giữ lại ít nhất một thanh đỡ.",
      "Trụ đỡ bị sập! Có {a} thanh bên trên, chỉ đỡ được {b}.", "Còn thiếu {n}. Các thanh còn lại đều quá dài.", "Qua cầu sau {a} bước! Dùng {b} bước để lấy cà rốt.",
      "Qua cầu vững vàng! Lấy cà rốt sau {n} bước.", "Đã qua hết các cầu! Cà rốt {a} / {b}.", "Chạm một thanh gỗ để rút ra và lát cầu về phía lá cờ. Cầu nối liền và tháp vẫn vững thì thỏ sẽ đi.",
      "Vạch xanh nối hai điểm đỡ ngoài cùng. Quả dọi đỏ chỉ trọng tâm của phần tháp phía trên tầng này và phải nằm trên vạch.", "Số trên thanh gỗ là cả chiều dài và trọng lượng. Vòng tròn cho biết nhịp cầu này còn thiếu bao nhiêu.",
      "Chạm thùng xanh để xe đẩy đổi bên. Thùng nặng khiến quả dọi ở mọi tầng dịch chuyển.", "Lát từng nhịp từ trái sang phải. Thanh gỗ không được vượt quá trụ cầu.",
      "Mỗi trụ có đai sắt đỡ được {n} thanh phía trên. Chân tháp ghi số thanh bên trên và sức chịu tối đa.", "Mỗi lần nối đến trụ có chuông, thùng tự trượt sang bên kia. Tháp phải đứng vững cả trước và sau đó.",
      "Qua cầu với ít bước nhất để nhận cà rốt. Di chuyển thùng tốn một bước, hoàn tác trả lại bước đó.", "Phím mũi tên chọn, phím cách rút gỗ hoặc chuyển thùng. Z hoàn tác, R chơi lại, H gợi ý, P tạm dừng.",
      "Tầng {r} từ trên, thanh thứ {p} từ trái, dài {n}", "Di chuyển thùng xanh", "Đã đi {a} bước, mục tiêu cà rốt {b} bước", "Cầu {a}/{n} · Cà rốt {b}/{n}",
      "Đã qua cầu", "Đã lấy cà rốt", "Thử lại"
    ],
    "tr": [
      "Tahta köprü", "Bölüm {n}", "Bölüm seç", "Nasıl oynanır · Duraklatıldı", "Sesi kapat", "Sesi aç", "Geri al", "Baştan", "İpucu", "Tekrar izle", "İleri", "Kapat",
      "Devam", "Başka bölüm", "Köprü için tahtaya dokun. Kırmızı ağırlık yeşil çizgide kalsın.", "Her kattaki kırmızı ağırlık yeşil çizgide kalsın.",
      "Uzun tahtalar daha ağır. Boşluğu tam doldur.", "Mavi sandığa dokunup taraf değiştir. Kırmızı ağırlıklar da kayar.", "Köprüyü ayaklar arasında parça parça kur. Daire kalan uzunluğu gösterir.",
      "Her ayak üstte {n} tahta taşır. Önce yükü azalt.", "Çanlı köprü ayağına ulaşınca mavi sandık kendiliğinden taraf değiştirir.", "Yıldızla işaretli hamleyi dene.",
      "Bu yol çıkmaz. Önce {n} hamle geri al.", "Tahta fazla uzun. Bu kısımda {n} kaldı.", "{r}. kat sola devrildi. Ağırlık sol ucu geçti.",
      "{r}. kat sağa devrildi. Ağırlık sağ ucu geçti.", "{r}. kat boş kaldı. Destek için en az bir tahta bırak.", "Ayaklar çöktü! Üstte {a} tahta var, en fazla {b} taşınabilir.",
      "{n} kaldı. Diğer tahtaların hepsi fazla uzun.", "{a} hamlede geçtin! Havuç hedefi {b} hamle.", "Sağlam geçiş! {n} hamlede havucu aldın.",
      "Tüm köprüleri geçtin! Havuç {a} / {b}.", "Tahtaya dokunarak onu kuleden çek ve bayrağa doğru döşe. Köprü tamamlanıp kule dengede kalırsa tavşan yola çıkar.",
      "Yeşil çizgi en dıştaki destekleri birleştirir. Kırmızı ağırlık bu katın üzerindeki yükün ağırlık merkezini gösterir ve çizgide kalmalıdır.", "Tahtadaki sayı hem uzunluğu hem ağırlığıdır. Daire, bu kısımda ne kadar yer kaldığını gösterir.",
      "Arabayı diğer tarafa geçirmek için mavi sandığa dokun. Ağır olduğu için her kattaki kırmızı ağırlığı kaydırır.", "Soldan sağa her aralığı doldur. Tahta, sıradaki köprü ayağını aşamaz.",
      "Demir kuşaklı her ayak üstte {n} tahta taşır. Üstteki tahta sayısı ve taşıma sınırı kulenin altında yazılı.", "Çanlı ayağa her ulaştığında sandık karşı uca kayar. Kule hem önce hem sonra dengede kalmalı.",
      "En az hamlede geçip havucu kazan. Sandığı taşımak bir hamle sayılır. Geri almak hamleyi iade eder.", "Yön tuşlarıyla seç. Boşluk ile tahta çek veya sandığı taşı. Z geri al, R baştan, H ipucu, P duraklat.",
      "Üstten {r}. kat, soldan {p}. tahta, uzunluk {n}", "Mavi sandığı taşı", "Hamle {a}, havuç hedefi {b} hamle", "Köprü {a}/{n} · Havuç {b}/{n}",
      "Köprü geçildi", "Havuç kazanıldı", "Tekrar dene"
    ],
    "id": [
      "Tarik Balok Jembatan", "Level {n}", "Pilih level", "Cara bermain · Dijeda", "Matikan suara", "Aktifkan suara", "Urung", "Ulang", "Tips", "Putar ulang", "Lanjut",
      "Tutup", "Lanjut", "Main level lain", "Ketuk papan untuk membangun jembatan. Jaga agar bandul merah tetap di garis hijau.", "Jaga bandul merah di tiap lapisan tetap pada garis hijau.",
      "Papan yang lebih panjang lebih berat. Isi celah dengan pas.", "Ketuk peti biru agar pindah sisi. Bandul merah pun bergeser.", "Isi tiap bentang sampai tiang jembatan. Lingkaran menunjukkan sisa panjang.",
      "Tiap tiang dasar menahan {n} papan di atasnya. Kurangi beban dulu.", "Saat jembatan mencapai tiang berlonceng, peti biru otomatis pindah sisi.", "Coba langkah bertanda bintang.",
      "Jalan buntu. Urungkan {n} langkah dulu.", "Papan terlalu panjang. Sisa bentang ini {n}.", "Lapisan {r} roboh ke kiri. Bandul melewati ujung kiri.",
      "Lapisan {r} roboh ke kanan. Bandul melewati ujung kanan.", "Lapisan {r} kosong. Sisakan setidaknya satu papan penyangga.", "Tiang runtuh! Ada {a} papan di atas, batasnya {b}.",
      "Sisa panjang {n}. Semua papan yang tersisa terlalu panjang.", "Menyeberang dalam {a} langkah! Target wortel {b} langkah.", "Jembatan kokoh! Wortel didapat dalam {n} langkah.",
      "Semua jembatan dilewati! Wortel {a} / {b}.", "Ketuk papan untuk menariknya dari menara dan memasangnya ke arah bendera. Kelinci berangkat jika jembatan tersambung dan menara tetap tegak.",
      "Garis hijau menghubungkan dua penyangga terluar. Bandul merah menandai titik berat beban di atas lapisan ini dan harus tetap di garis.", "Angka pada papan menunjukkan panjang sekaligus beratnya. Lingkaran menunjukkan sisa panjang bentang ini.",
      "Ketuk peti biru untuk memindahkan troli ke sisi lain. Bebannya menggeser bandul merah di setiap lapisan.", "Isi tiap bentang dari kiri ke kanan. Papan tak boleh melewati tiang jembatan.",
      "Tiap tiang dasar bergelang besi menahan {n} papan di atasnya. Dasar menara menunjukkan jumlah papan di atas dan batas beban.", "Setiap kali jembatan mencapai tiang berlonceng, peti meluncur ke sisi lain. Menara harus tetap stabil sebelum dan sesudah peti bergerak.",
      "Menyeberang dengan langkah sesedikit mungkin untuk mendapat wortel. Memindahkan peti dihitung satu langkah. Urungkan untuk mengembalikan langkah.", "Tombol panah memilih, Spasi menarik papan atau memindahkan peti. Z urungkan, R ulang, H tips, P jeda.",
      "Lapisan {r} dari atas, papan ke-{p} dari kiri, panjang {n}", "Pindahkan peti biru", "Langkah {a}, target wortel {b} langkah", "Jembatan {a}/{n} · Wortel {b}/{n}",
      "Jembatan dilewati", "Wortel didapat", "Coba lagi"
    ],
    "zh-TW": [
      "抽木搭橋", "第 {n} 關", "選關", "玩法與暫停", "關閉音效", "開啟音效", "復原", "重來", "提示", "回放", "下一關", "關閉", "繼續", "再玩一關", "點木條搭橋，別讓紅墜滑出綠線。", "每層的紅墜都要留在綠線內。", "木條越長越重，剛好填滿缺口。", "點藍箱換邊，紅墜也會跟著移。",
      "按橋墩分段鋪，圓圈裡是還差的長度。", "底柱各託 {n} 根上層木條，先給塔減重。", "接上鈴鐺橋墩，藍箱會自動換邊。", "試試星游標出的這一步。", "這條路走不通，先復原 {n} 步。", "這根太長了，這一段還差 {n}。", "第 {r} 層向左倒了，紅墜滑出了左端。", "第 {r} 層向右倒了，紅墜滑出了右端。",
      "第 {r} 層抽空了，至少留一根支撐。", "底柱壓垮了！上面有 {a} 根，只能託 {b} 根。", "還差 {n}，剩下的木條都太長了。", "過橋啦！用了 {a} 步，{b} 步能拿蘿蔔。", "穩穩過橋！{n} 步拿到蘿蔔。", "全部過橋！收集了 {a} / {b} 根蘿蔔。", "點一下木條，把它抽出來鋪向小旗。橋搭通、塔站穩，兔子就會出發。",
      "綠線連著最外側的支撐。紅墜是這層以上的重心，要落在綠線上。", "木條上的數字是長度，也是重量。圓圈顯示這段還缺多少。", "點藍箱讓小車換邊。它很重，會挪動每層的紅墜。", "從左到右逐段填滿，木條不能越過橋墩。", "帶鐵箍的底柱各託 {n} 根上層木條。塔底標著上層根數和承重上限。",
      "每接到一個鈴鐺橋墩，箱子就自動滑到另一端。前後都要站穩。", "用最少的步數過橋就能拿到蘿蔔。移箱算一步，復原會退回步數。", "方向鍵選擇，空格抽木或移箱。Z 復原，R 重來，H 提示，P 暫停。", "從上數第 {r} 層，從左數第 {p} 根，長度 {n}", "移動藍箱", "已走 {a} 步，蘿蔔目標 {b} 步",
      "過橋 {a}/{n}　蘿蔔 {b}/{n}", "已過橋", "已拿蘿蔔", "再試一次"
    ],
    "ru": [
      "Мост из брусков", "Уровень {n}", "Выбор уровня", "Как играть · Пауза", "Выключить звук", "Включить звук", "Отмена", "Заново", "Совет", "Посмотреть повтор", "Далее",
      "Закрыть", "Продолжить", "Другой уровень", "Коснись бруска, чтобы строить мост. Красный отвес должен остаться на зелёной линии.", "Удержи красный отвес каждого яруса на зелёной линии.",
      "Чем длиннее брусок, тем он тяжелее. Заполни пролёт точно.", "Коснись синего ящика, чтобы сменить сторону. Отвесы тоже сдвинутся.", "Строй мост от опоры до опоры. В кружке указано, сколько осталось до следующей.",
      "На опору приходится до {n} брусков сверху. Сначала облегчи башню.", "Когда мост дойдёт до опоры с колокольчиком, ящик сам сменит сторону.", "Попробуй ход со звёздочкой.",
      "Тупик. Ходов для отмены — {n}.", "Брусок слишком длинный. До опоры осталось {n}.", "Ярус {r} упал влево. Отвес вышел за левый край.",
      "Ярус {r} упал вправо. Отвес вышел за правый край.", "На ярусе {r} пусто. Оставь хотя бы один брусок для опоры.", "Опоры рухнули! Сверху брусков — {a}, предел — {b}.",
      "Осталось {n}. Все бруски слишком длинные.", "Мост пройден! Ходов — {a}, для морковки нужно {b}.", "Мост устоял! Морковка твоя. Ходов — {n}.",
      "Все мосты пройдены! Морковки {a} / {b}.", "Коснись бруска, чтобы вынуть его и уложить в сторону флажка. Когда мост будет готов, а башня устоит, кролик отправится в путь.",
      "Зелёная линия соединяет крайние опоры. Красный отвес показывает центр тяжести части башни над этим ярусом. Он должен остаться на линии.", "Число на бруске — его длина и вес. Число в кружке — оставшаяся длина пролёта.",
      "Коснись синего ящика, чтобы тележка сменила сторону. Из-за тяжёлого груза сдвинутся отвесы на всех ярусах.", "Заполняй пролёты слева направо. Брусок не должен выступать за следующую опору.",
      "Каждая опора с железным обручем выдерживает до {n} брусков сверху. У подножия указаны их число и предел нагрузки.", "Дойдя до опоры с колокольчиком, ящик сам скользнёт на другой край. Башня должна устоять и до этого, и после.",
      "Перейди мост за минимум ходов, чтобы получить морковку. Смена стороны ящика считается за ход. Отмена возвращает ход.", "Стрелки — выбор, пробел — вынуть брусок или переместить ящик. Z — отмена, R — заново, H — совет, P — пауза.",
      "Ярус {r} сверху, брусок {p} слева, длина {n}", "Переместить синий ящик", "Ходов — {a}, для морковки нужно {b}", "Мосты {a}/{n} · Морковки {b}/{n}", "Мост пройден",
      "Морковка получена", "Ещё раз"
    ],
    "it": [
      "Ponte di legno", "Livello {n}", "Scegli livello", "Come si gioca · In pausa", "Disattiva audio", "Attiva audio", "Annulla", "Riavvia", "Aiuto", "Rivedi",
      "Avanti", "Chiudi", "Continua", "Altro livello", "Tocca un’asse per costruire il ponte. Tieni il piombo rosso sulla linea verde.", "Tieni il piombo rosso di ogni strato sulla linea verde.",
      "Le assi più lunghe pesano di più. Colma lo spazio esatto.", "Tocca la cassa blu per cambiare lato. Anche i piombi rossi si spostano.", "Completa una campata alla volta. Il cerchio indica la lunghezza mancante.",
      "Ogni pilastro regge {n} assi sopra di sé. Prima alleggerisci la torre.", "Quando raggiungi il pilone con la campana, la cassa blu cambia lato da sola.", "Prova la mossa indicata dalla stella.",
      "Qui non si passa. Annulla {n} mosse.", "Asse troppo lunga. Alla campata manca {n}.", "Lo strato {r} è caduto a sinistra. Il piombo ha superato il bordo sinistro.",
      "Lo strato {r} è caduto a destra. Il piombo ha superato il bordo destro.", "Lo strato {r} è vuoto. Lascia almeno un’asse di sostegno.", "I pilastri hanno ceduto! Ci sono {a} assi sopra, ma ne reggono solo {b}.",
      "Manca {n}. Le assi rimaste sono tutte troppo lunghe.", "Ponte superato in {a} mosse! Obiettivo carota · {b}", "Ponte stabile! Carota ottenuta in {n} mosse.",
      "Hai superato tutti i ponti! Carote {a} / {b}.", "Tocca un’asse per sfilarla dalla torre e posarla verso la bandierina. Quando il ponte è completo e la torre resta in piedi, il coniglio parte.",
      "La linea verde collega i sostegni più esterni. Il piombo rosso indica il baricentro del carico sopra questo strato e deve restare sulla linea.", "Il numero sull’asse indica sia la lunghezza sia il peso. Il cerchio indica quanto manca in questa campata.",
      "Tocca la cassa blu per spostare il carrello sull’altro lato. È pesante e sposta i piombi di ogni strato.", "Completa le campate da sinistra a destra. Le assi non possono superare il pilone successivo.",
      "Ogni pilastro cerchiato di ferro regge {n} assi sopra di sé. Alla base vedi il numero di assi sopra e il limite di carico.", "Ogni volta che raggiungi un pilone con campana, la cassa scivola all’altro capo. La torre deve restare stabile sia prima sia dopo.",
      "Attraversa nel minor numero di mosse per ottenere la carota. Spostare la cassa costa una mossa. Annullando la recuperi.", "Scegli con le frecce. Spazio sfila un’asse o sposta la cassa. Z annulla, R ricomincia, H aiuto, P pausa.",
      "Strato {r} dall’alto, asse {p} da sinistra, lunghezza {n}", "Sposta la cassa blu", "Mosse {a}, obiettivo carota {b}", "Ponti {a}/{n} · Carote {b}/{n}",
      "Ponte superato", "Carota ottenuta", "Riprova"
    ]
  };
  const singular={
    en:['No way across from here. Undo one move.','Perfect crossing! Carrot earned in one move.'],
    fr:['Impossible de traverser. Annule un coup.','Bravo ! Carotte gagnée en un coup.'],
    de:['Hier geht es nicht weiter. Geh einen Zug zurück.','Perfekt! Karotte in einem Zug verdient.'],
    es:['Desde aquí no se puede cruzar. Retrocede un paso.','¡Perfecto! Zanahoria conseguida en un paso.'],
    'pt-BR':['Não dá para cruzar daqui. Volte uma jogada.','Perfeito! Cenoura conquistada em uma jogada.'],
    "vi": ["Đường này không thông. Lùi một bước.","Qua cầu vững vàng! Lấy cà rốt chỉ sau một bước."],
    "tr": ["Bu yol çıkmaz. Son hamleyi geri al.","Sağlam geçiş! Tek hamlede havucu aldın."],
    "id": ["Jalan buntu. Urungkan satu langkah dulu.","Jembatan kokoh! Wortel didapat dalam satu langkah."],
    "zh-TW": ["這條路走不通，先復原一步。","穩穩過橋！一步拿到蘿蔔。"],
    "ru": ["Тупик. Отмени последний ход.","Мост устоял! Морковка за один ход."],
    "it": ["Qui non si passa. Annulla una mossa.","Ponte stabile! Carota ottenuta in una sola mossa."]
  };
  const extra={
    pair: "双板桥|Twin spans|二枚橋|두 판 다리|Pont double|Doppelsteg|Puente doble|Ponte dupla|Cầu đôi|Çift tahta|Papan kembar|雙板橋|Двойной мост|Ponte doppio".split("|"),
    pairs: "每段正好两块，先留出空位。|Use two planks per span. Leave room.|各区間に板を2枚。少し空けよう。|구간마다 두 장. 자리를 남겨요.|Deux planches par travée. Garde de la place.|Zwei Bretter je Feld. Platz lassen.|Dos tablas por tramo. Deja sitio.|Duas tábuas por vão. Deixe espaço.|Hai ván mỗi nhịp. Chừa chỗ nhé.|Her araya iki tahta. Yer bırak.|Dua papan tiap ruas. Sisakan ruang.|每段正好兩塊，先留出空位。|По две доски. Оставь место.|Due assi per tratto. Lascia spazio.".split("|"),
    lastPlank: "第二块要正好长 {n}。|Second plank must be {n} long.|2枚目は長さ {n} でぴったり。|두 번째는 길이 {n}로.|Deuxième planche de longueur {n}.|Zweites Brett mit Länge {n}.|Segunda tabla de largo {n}.|Segunda tábua de tamanho {n}.|Ván thứ hai dài {n}.|İkinci tahta {n} uzunlukta.|Panjang papan kedua harus {n}.|第二塊要正好長 {n}。|Вторая доска длиной {n}.|Seconda asse di lunghezza {n}.".split("|")
  };
  BooplandI18n.register('timber',Object.fromEntries(Object.entries(table).map(([lang,row])=>{
    const idx=['zh-CN','en','ja','ko','fr','de','es','pt-BR','vi','tr','id','zh-TW','ru','it'].indexOf(lang);
    const words=Object.fromEntries(names.map((key,i)=>[key,row[i]]));
    [words.backtrackOne,words.perfectOne]=singular[lang]??[words.backtrack,words.perfect];
    for(const [name,values]of Object.entries(extra)) words[name]=values[idx];
    return [lang,words];
  })));
})();
