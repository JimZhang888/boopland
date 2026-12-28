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
      "Rút gỗ xây cầu", "Màn {n}", "Chọn một cấp độ", "Cách chơi · Tạm dừng", "Tắt âm", "Bật âm", "Hoàn tác", "Chơi lại", "Gợi ý", "Xem lại", "Tiếp", "Đóng", "Tiếp tục",
      "Bắt đầu lại", "Nhấn vào một mảnh gỗ để xây dựng. Giữ chiếc Red Bob ở đường xanh.", "Giữ mọi người đỏ trong đường xanh.", "Gỗ dài hơn nặng hơn. Lấp đầy khoảng trống chính xác.",
      "Nhấn vào hộp xanh để chuyển đổi cân bằng.", "Tạo ra mỗi bến cảng. Vòng tròn cho thấy khoảng trống còn lại.", "Mỗi cột cơ sở có {n} gỗ. Đèn tháp trước.",
      "Đến một bến tàu và cái hộp lăn qua.", "Thử bước đi được đánh dấu bằng ánh sáng.", "Không thể qua được từ đây. Hủy {n} bước.", "Quá lâu rồi. Khoảng trống này cần {n}.",
      "Tập {r} nghiêng sang trái. Bóng đã trượt qua bên trái.", "Tập {r} nghiêng về bên phải. Bóng đã trượt qua bên phải.", "Tập {r} không còn chỗ nào để đỡ nữa. Ít nhất giữ một cái đi.",
      "{a} cây gỗ trên, nhưng chỉ có chỗ cho {b} cây.", "Một khoảng trống {n} vẫn còn tồn tại. Tất cả gỗ đều quá dài.", "Quay lại trong {a} bước! Đánh {b} để có cà rốt.",
      "Đường đi hoàn hảo! Cà rốt được nhận trong {n} nước.", "Tất cả cầu được xây xong! Cây cà rốt thu hoạch {a}/{b}.", "Đánh một tảng gỗ để đặt nó về phía lá cờ. Xây xong cây cầu với tháp đứng và thỏ sẽ vượt qua.",
      "Đường màu xanh liên kết các phần hỗ trợ bên ngoài. Đuôi đỏ đánh dấu trung tâm khối lượng trên mỗi hàng. Giữ nó trên đường dây.", "Số gỗ cho biết chiều dài và trọng lượng của nó. Vòng tròn cho thấy khoảng trống còn lại trong khoảng này.",
      "Nhấn vào cái hộp xanh để lăn nó qua. Trọng lượng của nó làm thay đổi mọi thứ.", "Đổ đầy từ trái sang phải. Một mảnh gỗ không thể vượt qua một bến cảng.",
      "Mỗi cột cơ sở kim loại có {n} tấm gỗ trên. Máy tính cho thấy số lượng và giới hạn của họ.", "Mỗi cổng chuông sẽ gửi cái hộp đến phía bên kia. Giữ thăng bằng trước và sau khi nó lăn.",
      "Dùng ít động tác nhất để kiếm được cà rốt. Đi lại cái hộp thì phải đi lại. Undo cho phép quay lại.", "Mũi tên chọn, Space hoạt động. Z để hủy, R để bắt đầu lại, H cho gợi ý, P để tạm dừng.",
      "Tập {r} từ trên xuống, gỗ {p} từ trái sang phải, chiều dài {n}", "Đi qua cái hộp xanh", "Di chuyển {a}, mục tiêu cà rốt {b}", "Crossings {a}/{n} · Cà rốt {b}/{n}",
      "Đường thẳng", "Cà rốt được", "Thử lại"
    ],
    "tr": [
      "Tahta köprü", "Bölüm {n}", "Bir seviye seç", "Nasıl oynanır · Duraklatıldı", "Sesi kapat", "Sesi aç", "Geri al", "Baştan", "İpucu", "İzle", "İleri", "Kapat",
      "Devam", "Başka bir tane çal", "İnşa etmek için bir ahşap vurun. Kırmızı bob yeşil çizgide kalsın.", "Her kırmızı çizgiyi yeşil çizginin içinde tut.",
      "Uzun keresteler daha ağırdır. Boşluğu tam olarak doldur.", "Dengeyi değiştirmek için mavi sandığa dokun.", "Her bir köprüye kadar inşa et. Daireler boşlukları gösteriyor.",
      "Her bir temel posta {n} ahşap tutar. Önce kuleyi aydınlat.", "Çanlı bir limana ulaşın ve sandığın önüne dönün.", "Parlaklıkla işaretlenen hareketi dene.",
      "Buradan geçemezsin. {n} hamleyi geri al.", "Çok uzun. Bu boşluk için {n}'ye ihtiyacın var.", "{r}. satır sola kaymış. Bob sol taraftan geçti.",
      "{r}. satır sağ tarafa kaymıştır. Bob sağ taraftan geçti.", "{r}. safta artık destek yok. En azından bir tanesini tut.", "Üst katta {a} ağaç var ama sadece {b}'e yer var.",
      "{n}'lik bir fark var. Tüm keresteler çok uzun.", "{a} hamlede! Havuç kazanmak için {b}'yi hedefle.", "Mükemmel bir geçiş! Havuç {n} hamlede kazanıldı.",
      "Köprüler inşa edildi! Havuç toplama {a}/{b}.", "Bayrağa doğru koymak için bir ağaca dokun. Köprüyü kuleyle bitir ve tavşan da köprüden geçecek.",
      "Yeşil çizgi dış destekleri birbirine bağlar. Kırmızı bob her satır üzerindeki kütle merkezini işaret ediyor. Hattı tut.", "Bir ağacın sayısı onun uzunluğunu ve ağırlığını verir. Çember bu aralığın geri kalan boşluğunu gösterir.",
      "Mavi sandığa dokun, onu yukarı doğru döndür. Ağırlığı her hareketi değiştiriyor.", "Soldan sağa uzanan alanları doldur. Bir ağaç bir köprüden öteye çıkamaz.",
      "Her metal bantlı temel posta, üzerinde {n} ahşap tutar. Sayıcı onların sayısını ve limitini gösteriyor.", "Her çan köprüsü, sandığı karşı tarafa gönderir. Dönüşmeden önce ve döndükten sonra dengesini koru.",
      "Havuç kazanmak için en az hareketi kullan. Sandıkta hareket etmek bir harekete mal oluyor. Geri al hareketleri geri verir.", "Oklarla seç, boşlukla hareket et. Z geri al, R yeniden başlat, H ipucu, P durdur.",
      "Tepeden {r}. sıra, soldan {p}. kereste, uzunluk {n}", "Mavi kutuyu hareket ettir", "Hareket {a}, havuç gol {b}", "{a}/{n} geçiş noktaları · Havuç {b}/{n}",
      "Geçti", "Havuç kazanıldı", "Tekrar dene"
    ],
    "id": [
      "Tarik Balok Jembatan", "Level {n}", "Pilih tingkat", "Cara bermain · Dijeda", "Matikan suara", "Aktifkan suara", "Urung", "Ulang", "Tips", "Putar", "Lanjut",
      "Tutup", "Lanjut", "Mainkan yang lain", "Ketuk kayu untuk membangun. Jaga Bob merah di garis hijau.", "Jaga setiap garis merah di dalam garis hijaunya.",
      "Kayu yang lebih panjang beratnya lebih. Isi celah itu dengan tepat.", "Tekan kotak biru untuk memindahkan keseimbangan.", "Bangun sampai setiap dermaga. Lingkaran menunjukkan celah yang tersisa.",
      "Setiap pos basis memegang {n} kayu. Mencerahkan menara pertama.", "Mencapai dermaga lonceng dan kotak berputar di atas.", "Cobalah gerakan yang ditandai dengan percikan.",
      "Tidak ada jalan di seberang dari sini. Batalkan {n} gerakan.", "Terlalu lama. Kesenjangan ini membutuhkan {n}.", "Baris {r} terbalik ke kiri. Bob melewati ujung kiri.",
      "Baris {r} terbalik ke kanan. Bob melesat melewati ujung kanan.", "Baris {r} tidak ada dukungan yang tersisa. Simpan setidaknya satu.", "{a} kayu di atas, tapi hanya ada tempat untuk {b}.",
      "Sebuah celah {n} masih tersisa. Semua kayu terlalu panjang.", "Sepanjang {a} gerakan! Arahkan untuk {b} untuk mendapatkan wortel.", "Perlintasan sempurna! Carrot didapat dalam {n} gerakan.",
      "Semua jembatan dibangun! Lobak dikumpulkan {a}/{b}.", "Ketuk kayu untuk meletakkannya ke arah bendera. Selesai jembatan dengan menara berdiri dan kelinci akan menyeberangi.",
      "Garis hijau menghubungkan dukungan luar. Bob merah menandai pusat massa di atas setiap baris. Tetap di garis.", "Nomor kayu memberi panjang dan beratnya. Lingkaran menunjukkan celah yang tersisa di span ini.",
      "Tekan kotak biru untuk menggulungnya. Beratnya memindahkan setiap bob.", "Isi dari kiri ke kanan. Sebuah kayu tidak dapat melebihi sebuah tiang.",
      "Setiap pos basis logam-banded memegang {n} kayu di atas. Penghitung menunjukkan jumlah mereka dan batasnya.", "Setiap dermaga lonceng mengirimkan kotak ke sisi yang berlawanan. Tetap seimbang sebelum dan sesudahnya.",
      "Gunakan gerakan yang paling sedikit untuk mendapatkan wortel. Memindahkan kotak membutuhkan gerakan. Undo memberikan gerakan kembali.", "Panah memilih, Space bertindak. Z untuk membatalkan, R untuk memulai kembali, H untuk petunjuk, P untuk menghentikan.",
      "Baris {r} dari atas, kayu {p} dari kiri, panjang {n}", "Pindahkan kotak biru", "Gerakan {a}, target wortel {b}", "Perlintasan {a}/{n} · Lobak {b}/{n}",
      "Dilintasi", "Lobak yang didapatkan", "Coba lagi"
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
      "Мост из брусков", "Уровень {n}", "Выберите уровень", "Как играть · Пауза", "Выключить звук", "Включить звук", "Отмена", "Заново", "Совет", "Повтор", "Далее",
      "Закрыть", "Продолжить", "Играть другой", "Нажмите на лес, чтобы построить. Держите красный боб на зеленой линии.", "Держите каждый красный боб в пределах его зеленой линии.",
      "Более длинные бревна весят больше. Заполните пробел точно.", "Нажмите на синий ящик, чтобы сдвинуть баланс.", "Строить до каждого пирса. Круги показывают оставшиеся пробелы.",
      "На каждом базовом посту находится {n} бревен. Сначала осветите башню.", "Достигните колокольни и ящик перекатится через неё.", "Попробуйте ход, отмеченный искрой.",
      "Нет, не пересечь. Отменено {n} хода.", "Слишком долго. Для этого разрыва требуется {n}.", "{r}-й ряд наклонен влево. Боб прошел мимо левого конца.",
      "Стр. {r} наклонена вправо. Боб прошел мимо правого конца.", "В строке {r} не осталось опоры. Держите хотя бы один.", "База разбита! {a} леса выше, но место только для {b}.",
      "Разрыв составляет {n} человека. Все бревенчатые здания слишком длинные.", "Через {a} хода! Стремитесь к {b}, чтобы заработать морковку.", "Идеальный переход! Морковь заработанная в {n} ходах.",
      "Все мосты построены! Морковь собрана {a}/{b}.", "Нажмите на дерево, чтобы положить его к флагу. Закончить мост с башней стоя и кролик будет пересекать.",
      "Зеленая линия соединяет внешние опоры. Красный боб обозначает центр массы над каждым рядом. Держи на линии.", "Номер бруса указывает его длину и вес. Круг показывает разрыв, оставшийся в этом промежутке.",
      "Нажмите на синий ящик, чтобы повернуть его через. Его вес смещает каждый боб.", "Заполнение проходит слева направо. Лес не может выходить за пределы пирса.",
      "Каждый металлический базовый столб держится на {n} бревенках. Счетчик показывает их количество и предел.", "Каждый колокол отправляет ящик на противоположную сторону. Оставайтесь сбалансированным до и после того, как он катится.",
      "Используйте наименьшее количество ходов, чтобы заработать морковь. Перемещение ящика стоит ход. Отмена дает ходы назад.", "Стрелки выбирают, пространство действия. Z, чтобы отменить, R, чтобы перезапустить, H для подсказки, P, чтобы приостановить.",
      "Ряд {r} сверху, леса {p} слева, длина {n}", "Перемещение синий ящик", "Ходы {a}, морковный гол {b}", "Пересечения {a}/{n} · Морковь {b}/{n}", "Пересекаемые",
      "Морковь заработанная", "Ещё раз"
    ],
    "it": [
      "Ponte di legno", "Livello {n}", "Scegli un livello", "Come si gioca · In pausa", "Disattiva audio", "Attiva audio", "Annulla", "Riavvia", "Aiuto", "Rivedi",
      "Avanti", "Chiudi", "Continua", "Gioca un altro", "Toccare un legname per costruire. Mantenere il bob rosso sulla linea verde.", "Mantenere ogni bob rosso entro la sua linea verde.",
      "I legni più lunghi pesano di più. Riempire esattamente il vuoto.", "Toccare la cassa blu per spostare l'equilibrio.", "Costruire fino a ogni molo. I cerchi mostrano le lacune lasciate.",
      "Ogni base contiene {n} legni. Alleggerisci prima la torre.", "Raggiungete un molo e la cassa rotola.", "Prova la mossa contrassegnata con una scintilla.",
      "Non c'è modo di attraversare da qui. Annulla {n} mosse.", "Troppo a lungo. Questo gap ha bisogno di {n}.", "Fila {r} inclinata a sinistra. Il bob scivolò oltre l'estremità sinistra.",
      "Fila {r} inclinata a destra. Il bob scivolò oltre l'estremità destra.", "La fila {r} non ha più supporti. Tenere almeno uno.", "{a} legni sopra, ma c'è spazio solo per {b}.",
      "Rimane un divario di {n}. Tutti i legni sono troppo lunghi.", "Attraverso in {a} mosse! Mirare a {b} per guadagnare una carota.", "Perfetto attraversamento! Carota guadagnata in {n} mosse.",
      "Tutti i ponti costruiti! Carote raccolte {a}/{b}.", "Toccare un legno per porlo verso la bandiera. Finire il ponte con la torre in piedi e il coniglio attraverserà.",
      "La linea verde collega i supporti esterni. Il bob rosso segna il centro di massa sopra ogni riga. Mantienilo sulla linea.", "Il numero di un tronco indica la sua lunghezza e il suo peso. Il cerchio mostra lo spazio lasciato in questa fascia.",
      "Toccare la cassa blu per rotolare attraverso. Il suo peso sposta ogni bob.", "Il riempimento si estende da sinistra a destra. Un tronco non può estendersi oltre un pilastro.",
      "Ogni base metallica con bande metalliche contiene {n} legni sopra. Il contatore mostra il loro numero e il limite.", "Ogni campana invia la cassa al lato opposto. Rimanere in equilibrio prima e dopo che rotola.",
      "Usa il minor numero di mosse per guadagnare una carota. Spostare la cassa costa una mossa. Undo dà mosse indietro.", "Frecce selezionare, Spazio agisce. Z per annullare, R per riavviare, H per un suggerimento, P per mettere in pausa.",
      "Fila {r} dall'alto, legname {p} da sinistra, lunghezza {n}", "Spostare la cassa blu", "Move {a}, carrot goal {b}", "Attraversamenti {a}/{n} · Carote {b}/{n}",
      "Incrociato", "Carota guadagnata", "Riprova"
    ]
  };
  const singular={
    en:['No way across from here. Undo one move.','Perfect crossing! Carrot earned in one move.'],
    fr:['Impossible de traverser. Annule un coup.','Bravo ! Carotte gagnée en un coup.'],
    de:['Hier geht es nicht weiter. Geh einen Zug zurück.','Perfekt! Karotte in einem Zug verdient.'],
    es:['Desde aquí no se puede cruzar. Retrocede un paso.','¡Perfecto! Zanahoria conseguida en un paso.'],
    'pt-BR':['Não dá para cruzar daqui. Volte uma jogada.','Perfeito! Cenoura conquistada em uma jogada.'],
    "vi": ["Không thể qua được từ đây. Lùi một bước.","Đường đi hoàn hảo! Cà rốt được thu được trong một bước."],
    "tr": ["Buradan geçemezsin. Bir hamle geri al.","Mükemmel bir geçiş! Havuç tek bir hamle ile kazanıldı."],
    "id": ["Tidak ada jalan di seberang dari sini. Mundur satu langkah.","Perlintasan sempurna! Lobak diperoleh dalam satu gerakan."],
    "zh-TW": ["這條路走不通，先復原一步。","穩穩過橋！一步拿到蘿蔔。"],
    "ru": ["Нет, не пересечь. Отмените ход.","Идеальный переход! Морковь заработанная в одном движении."],
    "it": ["Non c'è modo di attraversare da qui. Annulla una mossa.","Perfetto attraversamento! Carota guadagnata in una mossa."]
  };
  BooplandI18n.register('timber',Object.fromEntries(Object.entries(table).map(([lang,row])=>{
    const words=Object.fromEntries(names.map((key,i)=>[key,row[i]]));
    [words.backtrackOne,words.perfectOne]=singular[lang]??[words.backtrack,words.perfect];
    return [lang,words];
  })));
})();
