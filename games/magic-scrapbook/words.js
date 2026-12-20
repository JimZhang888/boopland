(() => {
  'use strict';
  if(!window.BooplandI18n)return;
  const keys=`title album help board undo reset rotate less more idea add keep again next close studio collection view remove
  cut handle adjust blank miss new win saved volatile full max empty how how2 how3
  banana leaf pencil cloud chimney fence moon star door hamster`.trim().split(/\s+/);
  for(let i=0;i<12;i++)keys.push('goal'+i);
  for(let i=0;i<12;i++)keys.push('tip'+i);
  const words={};
  function page(code,rows) {
    const values=rows.trim().split(/\s*\|\s*|\n/).map(s=>s.trim());
    if(values.length!==keys.length)throw new Error('Translation count '+code+' '+values.length+' / '+keys.length);
    words[code]=Object.fromEntries(keys.map((k,i)=>[k,values[i]]));
  }
  page('zh-CN',`
万能剪贴簿|选页|玩法|剪贴画布|撤销|重来|顺时针旋转|缩小|放大|提示|添加纸片|收藏作品|再玩一次|下一页|关闭|自由拼贴|收藏册|查看作品|移除
圈住或直接拖走纸片，松手贴上|拖纸片移动，拉圆钮旋转和缩放|拖动调整，试试另一张纸片|点 ＋ 挑一张纸片|再圈大一点，包住纸片|新解法，收进收藏册啦！|过关啦！再试试别的摆法？|已收进收藏册|存储不可用，本次进度仅在当前页面保留|最多 24 张纸片，可以撤销或重来|已经收藏了 30 幅拼贴，移除一幅再收藏吧|新解法和自由拼贴会收在这里。
沿虚线圈住纸片，或直接拖走。剪口会露出下面的一层。松手贴上，也能先点纸片，再点落点。
拉圆钮能同时旋转和缩放。用下方按钮微调，撤销可以退回上一步。试着搭稳桥面、挡住每滴雨，或为光线留路。
点书本选页或进入自由拼贴。用不同纸片过关会自动收藏新解法。自由拼贴时点爱心收藏作品。
香蕉|荷叶|铅笔|云朵|烟囱|木板|月亮|星星|门|仓鼠
给仓鼠一条小船|别让仓鼠淋雨|把断桥接起来|让花苞晒到太阳|爬上高高的岸|点亮仓鼠的书|找到宝箱，照亮它|挡住吹斜的雨|踏过河心的小岛|照亮墙两边的书|仓鼠要躲雨，花要晒太阳|搭一条上坡的长桥
把香蕉肚子放进虚线里的水面|在云和耳朵之间撑开一片屋顶|两端都要搭上河岸，绿色脚印会指路|把云移到旁边，让每道光都落到花上|把长纸片转成斜坡，两端贴近岸边|把月亮或星星挂到书的上方，靠近些|移开门，别挡住宝箱上方的光|顺着雨丝往上找，试试把屋顶放大|分别从两岸向小岛搭坡，接缝别太高|墙会挡光，试试每边挂一盏灯|让开右边的阳光，给左边撑把伞|把两段斜坡首尾相接，别留大台阶`);
  page('en',`
Magic Scrapbook|Pages|How to play|Collage canvas|Undo|Reset|Turn clockwise|Shrink|Enlarge|Hint|Add a cutout|Save artwork|Play again|Next page|Close|Free collage|Collection|View artwork|Remove
Circle or drag a cutout. Release to stick.|Drag to move. Pull the handle to turn and resize.|Adjust the cutout or try another one.|Tap + to choose a cutout.|Draw a bigger loop around the piece.|New solution saved!|You did it! Try another way?|Saved to your collection.|Storage unavailable. Progress lasts only on this page.|Up to 24 cutouts. Undo or reset to add more.|30 collages saved. Remove one to save another.|Your solutions and saved collages will appear here.
Trace the dotted line or drag a piece away to reveal the layer underneath. Release to stick, or tap a piece and then its destination.
Drag the round handle to turn and resize. Use the buttons for small changes or undo. Keep bridges steady, catch every drop and leave room for light.
Open the book for puzzles and free collage. Solve a page with different pieces to collect a new solution. Tap the heart to save a collage.
Banana|Lily pad|Pencil|Cloud|Chimney|Plank|Moon|Star|Door|Hamster
Find the hamster a boat|Keep the hamster dry|Mend the bridge|Give the bud sunshine|Reach the high bank|Light up the book|Find and light the chest|Block the slanting rain|Cross via the island|Light both books|Dry fur, sunny flower|Build a long uphill bridge
Dip the belly of the banana into the dotted patch of water.|Cover the space between the cloud and the ears.|Rest both ends on the banks. Follow the green marks.|Move the cloud aside so every ray reaches the flower.|Turn a long piece into a ramp touching both banks.|Hang the moon or star just above the book.|Move the door aside and let light reach the chest from above.|Trace the rain upwards. Try a wider roof.|Build a ramp from each bank to the island. Keep steps small.|The wall casts a shadow. Try one light on each side.|Clear the sunlight on the right. Put a roof on the left.|Join two ramps end to end without a big step.`);
  page('ja',`
魔法の切り貼り帳|ページを選ぶ|遊び方|切り貼りの台紙|元に戻す|やり直す|右に回す|縮小|拡大|ヒント|紙を追加|作品を保存|もう一度|次へ|閉じる|自由に作る|作品集|作品を見る|削除
紙を囲むかドラッグ。離して貼ろう|ドラッグで移動。丸い取っ手で回転・拡大縮小|紙を動かすか、別の紙で試そう|＋で紙を選ぼう|もう少し大きく囲もう|新しい解き方を保存したよ！|成功！別の紙でも試してみる？|作品集に保存したよ|保存できません。ページを離れると進み具合が消えます|紙は24枚まで。元に戻すか、やり直そう|作品は30点までです。1点削除してね|解き方や保存した作品がここに並びます。
点線をなぞって囲むか、ドラッグすると下の紙が見えるよ。離すと貼れるよ。紙と貼る場所を順にタップしてもOK。
丸い取っ手で回転と拡大縮小。ボタンで微調整や取り消しもできるよ。橋をつないだり、雨を防いだり、光を通したりしよう。
本からページを選んだり、自由に切り貼りしたりできるよ。別の紙で解くと新しい解き方を自動保存。自由に作った作品はハートで保存。
バナナ|ハスの葉|鉛筆|雲|煙突|板|月|星|ドア|ハムスター
ハムスターに小舟を|雨から守ろう|橋をつなごう|つぼみに日差しを|高い岸に登ろう|本を照らそう|宝箱を見つけて照らそう|斜めの雨を防ごう|小島を通って渡ろう|両方の本を照らそう|雨宿りと日光浴|長い上り橋を作ろう
点線の水面にバナナの底を浮かべよう|雲と耳の間に屋根を作ろう|両端を岸にのせて緑の足跡を見よう|雲を横にずらして光を全部通そう|長い紙を斜めにして両岸につなごう|本のすぐ上に月か星を置こう|ドアをどけて上から宝箱に光を当てよう|雨を上にたどって屋根を広げよう|両岸から小島へ段差の小さい坂を作ろう|壁が光を遮るよ。両側に明かりを置こう|右に日光を通して左に屋根を作ろう|段差ができないように坂を2つつなごう`);
  page('ko',`
마법의 스크랩북|쪽 고르기|놀이 방법|오려 붙일 종이|실행 취소|처음부터|오른쪽으로 회전|축소|확대|힌트|조각 추가|작품 저장|한 번 더|다음 쪽|닫기|자유 꾸미기|작품집|작품 보기|삭제
조각을 둘러 그리거나 끌고 나서 놓아 붙여요|끌어서 옮기고 동그란 손잡이로 돌리거나 크기를 바꿔요|위치를 바꾸거나 다른 조각을 써 봐요|＋를 눌러 조각을 골라요|조각을 더 크게 둘러 그려요|새로운 풀이를 저장했어요!|성공! 다른 조각도 써 볼까요?|작품집에 저장했어요|저장할 수 없어요. 이 페이지를 떠나면 진행 상황이 사라져요|조각은 24개까지예요. 취소하거나 다시 시작해요|작품이 30개예요. 하나를 지우고 저장해요|풀이와 저장한 작품이 여기에 모여요.
점선을 따라 둘러 그리거나 바로 끌면 아래 종이가 보여요. 손을 떼거나 조각과 붙일 곳을 차례로 눌러 붙여요.
둥근 손잡이로 돌리고 크기를 바꿔요. 작은 조정과 취소는 버튼을 써요. 튼튼하게 잇고 비를 막고 빛을 통과시켜요.
책을 눌러 쪽을 고르거나 자유롭게 꾸며요. 다른 조각을 써서 풀면 새 풀이가 저장돼요. 자유 작품은 하트로 저장해요.
바나나|연잎|연필|구름|굴뚝|널빤지|달|별|문|햄스터
햄스터에게 배를 주세요|비를 막아 주세요|끊어진 다리를 이어요|꽃봉오리에 햇살을|높은 둑으로 올라가요|책을 밝혀요|보물 상자를 찾아 밝혀요|비스듬한 비를 막아요|섬을 거쳐 건너요|양쪽 책을 밝혀요|햄스터에겐 지붕, 꽃에겐 햇살|긴 오르막 다리를 만들어요
점선 안의 물에 바나나 밑을 담가요|구름과 귀 사이에 지붕을 펼쳐요|양끝을 둑에 대고 초록 발자국을 살펴요|구름을 옆으로 옮겨 모든 빛을 통과시켜요|긴 조각을 기울여 양쪽 둑에 이어요|책 바로 위에 달이나 별을 놓아요|문을 옮기고 위에서 상자를 비춰요|빗줄기를 거슬러 지붕을 넓혀요|양쪽 둑에서 섬으로 완만한 경사를 만들어요|벽이 빛을 막아요. 양쪽에 불을 켜요|오른쪽은 햇살을 통과시키고 왼쪽엔 지붕을 놓아요|두 경사로 끝을 높이 차이 없이 연결해요`);
  page('fr',`
Découpages magiques|Pages|Comment jouer|Collage|Annuler|Recommencer|Tourner à droite|Réduire|Agrandir|Indice|Ajouter une forme|Garder le collage|Rejouer|Suite|Fermer|Collage libre|Collection|Voir la création|Retirer
Entoure ou déplace une forme. Relâche pour coller.|Déplace la forme. Tire le bouton rond pour la tourner ou changer sa taille.|Ajuste la forme ou essaie une autre pièce.|Touche + pour choisir une forme.|Trace une boucle plus grande.|Nouvelle solution enregistrée !|Bravo ! Et avec une autre forme ?|Ajouté à la collection.|Stockage indisponible. Ta progression sera perdue en quittant la page.|Limite de 24 formes. Annule ou recommence.|30 collages enregistrés. Retire un collage pour en garder un autre.|Tes solutions et tes collages apparaîtront ici.
Suis les pointillés ou fais glisser une forme pour révéler le dessous. Relâche pour coller, ou touche la forme puis sa destination.
Tire le bouton rond pour tourner et redimensionner. Les boutons servent à ajuster ou à annuler. Relie les rives, arrête la pluie et laisse passer la lumière.
Ouvre le livre pour choisir une page ou créer un collage. Change de pièces pour collectionner les solutions. Touche le cœur pour garder ton collage.
Banane|Nénuphar|Crayon|Nuage|Cheminée|Planche|Lune|Étoile|Porte|Hamster
Un bateau pour le hamster|Garde le hamster au sec|Répare le pont|Du soleil pour la fleur|Grimpe sur la rive|Éclaire le livre|Trouve et éclaire le coffre|Arrête la pluie oblique|Passe par l’îlot|Éclaire les deux livres|Hamster au sec, fleur au soleil|Un long pont en pente
Pose le creux de la banane dans l’eau entre les pointillés.|Fais un toit entre le nuage et les oreilles.|Pose les bouts sur les deux rives. Suis les points verts.|Écarte le nuage pour laisser passer tous les rayons.|Incline une pièce longue pour relier les rives.|Suspends la lune ou l’étoile juste au-dessus du livre.|Écarte la porte pour éclairer le coffre par le haut.|Remonte les gouttes et agrandis le toit.|Relie chaque rive à l’île avec une pente douce.|Le mur bloque la lumière. Éclaire chaque côté.|Libère le soleil à droite et crée un toit à gauche.|Raccorde deux pentes sans grande marche.`);
  page('de',`
Zauber-Klebebuch|Seiten|Spielhilfe|Bastelblatt|Zurücknehmen|Neustart|Nach rechts drehen|Kleiner|Größer|Tipp|Teil hinzufügen|Bild speichern|Nochmal|Weiter|Schließen|Frei gestalten|Sammlung|Bild ansehen|Entfernen
Umkreise oder ziehe ein Teil. Loslassen klebt es auf.|Ziehe am Teil zum Verschieben, am Kreis zum Drehen und Zoomen.|Verschiebe das Teil oder versuche ein anderes.|Wähle mit + ein Teil aus.|Ziehe einen größeren Kreis.|Neue Lösung gespeichert!|Geschafft! Geht es auch mit anderen Teilen?|In der Sammlung gespeichert.|Speicher nicht verfügbar. Beim Verlassen geht der Fortschritt verloren.|Bis zu 24 Teile. Gehe zurück oder starte neu.|30 Bilder gespeichert. Entferne eines, um Platz zu schaffen.|Hier erscheinen deine Lösungen und Bilder.
Fahre um die gestrichelte Linie oder ziehe ein Teil weg. Darunter kommt die nächste Schicht zum Vorschein. Zum Aufkleben loslassen oder erst das Teil und dann das Ziel antippen.
Am Kreis kannst du drehen und die Größe ändern. Die Tasten helfen beim Anpassen und Rückgängigmachen. Baue Brücken, halte Regen ab und lass Licht durch.
Im Buch findest du alle Rätsel und freie Collagen. Lösungen mit anderen Teilen landen in der Sammlung. Eigene Bilder speicherst du mit dem Herz.
Banane|Seerosenblatt|Stift|Wolke|Schornstein|Brett|Mond|Stern|Tür|Hamster
Ein Boot für den Hamster|Halte den Hamster trocken|Flicke die Brücke|Sonne für die Knospe|Erklimme das hohe Ufer|Licht für das Buch|Finde und beleuchte die Truhe|Schutz vor schrägem Regen|Über die Insel ans Ufer|Licht für beide Bücher|Trockenes Fell, sonnige Blume|Eine lange Brücke bergauf
Tauche die Banane unten in die markierte Wasserfläche.|Baue ein Dach zwischen Wolke und Ohren.|Lege die Enden auf beide Ufer. Folge den grünen Punkten.|Schiebe die Wolke zur Seite. Lass alle Strahlen durch.|Drehe ein langes Teil als Rampe zwischen die Ufer.|Hänge Mond oder Stern dicht über das Buch.|Rücke die Tür zur Seite. Lass Licht von oben an die Truhe.|Folge den Tropfen nach oben. Vergrößere das Dach.|Baue von jeder Seite eine sanfte Rampe zur Insel.|Die Mauer wirft Schatten. Beleuchte jede Seite einzeln.|Mach rechts Platz für Sonne und baue links ein Dach.|Verbinde zwei Rampen ohne hohe Stufe.`);
  page('es',`
Álbum mágico|Páginas|Cómo jugar|Lienzo|Deshacer|Reiniciar|Girar a la derecha|Reducir|Ampliar|Pista|Añadir recorte|Guardar obra|Repetir|Siguiente|Cerrar|Collage libre|Colección|Ver obra|Quitar
Rodea o arrastra un recorte. Suelta para pegar.|Arrastra la pieza. Tira del círculo para girar y cambiar su tamaño.|Ajusta la pieza o prueba con otra.|Toca + para elegir una pieza.|Traza un círculo más grande.|¡Nueva solución guardada!|¡Muy bien! ¿Y con otra pieza?|Obra guardada en la colección.|No se puede guardar. El progreso se perderá al salir.|Hasta 24 piezas. Deshaz un paso o reinicia.|Ya hay 30 collages. Quita uno para guardar otro.|Aquí verás tus soluciones y collages guardados.
Sigue los puntos o arrastra un recorte para ver la capa de abajo. Suelta para pegar o toca la pieza y luego su destino.
Tira del círculo para girar y cambiar de tamaño. Usa los botones para ajustar o deshacer. Une las orillas, detén la lluvia y deja pasar la luz.
Abre el libro para elegir página o hacer un collage. Resuelve con otras piezas para coleccionar soluciones. Toca el corazón para guardar un collage.
Plátano|Nenúfar|Lápiz|Nube|Chimenea|Tabla|Luna|Estrella|Puerta|Hámster
Un barco para el hámster|Que no se moje el hámster|Repara el puente|Sol para la flor|Sube a la orilla alta|Ilumina el libro|Encuentra e ilumina el cofre|Frena la lluvia diagonal|Cruza por la isla|Ilumina los dos libros|Hámster seco, flor al sol|Un largo puente en subida
Mete la base del plátano en la zona marcada del agua.|Pon un techo entre la nube y las orejas.|Apoya los extremos en las orillas. Sigue los puntos verdes.|Aparta la nube para dejar pasar todos los rayos.|Inclina una pieza larga para conectar las orillas.|Cuelga la luna o la estrella justo encima del libro.|Aparta la puerta para iluminar el cofre desde arriba.|Sigue las gotas hacia arriba y amplía el techo.|Une cada orilla con la isla sin grandes escalones.|El muro da sombra. Pon una luz a cada lado.|Deja pasar el sol a la derecha y pon un techo a la izquierda.|Une dos rampas sin dejar un gran escalón.`);
  page('pt-BR',`
Álbum mágico|Páginas|Como jogar|Tela de colagem|Desfazer|Recomeçar|Girar à direita|Diminuir|Ampliar|Dica|Adicionar recorte|Salvar obra|Jogar de novo|Avançar|Fechar|Colagem livre|Coleção|Ver obra|Remover
Contorne ou arraste um recorte. Solte para colar.|Arraste a peça. Puxe o círculo para girar e mudar o tamanho.|Ajuste a peça ou tente outra.|Toque em + para escolher um recorte.|Faça um círculo maior.|Nova solução salva!|Conseguiu! Que tal usar outra peça?|Salvo na coleção.|Armazenamento indisponível. O progresso será perdido ao sair.|Até 24 recortes. Desfaça ou recomece.|Já há 30 colagens. Remova uma para salvar outra.|Suas soluções e colagens vão aparecer aqui.
Siga o pontilhado ou arraste uma peça para revelar a camada de baixo. Solte para colar ou toque na peça e depois no destino.
Puxe o círculo para girar e mudar o tamanho. Use os botões para ajustar ou desfazer. Una as margens, proteja da chuva e deixe a luz passar.
Abra o livro para escolher uma página ou criar uma colagem. Resolva com outras peças para colecionar soluções. Toque no coração para salvar a colagem.
Banana|Folha de lótus|Lápis|Nuvem|Chaminé|Tábua|Lua|Estrela|Porta|Hamster
Um barco para o hamster|Proteja o hamster da chuva|Conserte a ponte|Sol para a flor|Suba na margem alta|Ilumine o livro|Ache e ilumine o baú|Bloqueie a chuva inclinada|Atravesse pela ilha|Ilumine os dois livros|Hamster seco, flor ao sol|Uma longa ponte em subida
Mergulhe a base da banana na água entre os traços.|Faça um teto entre a nuvem e as orelhas.|Apoie as pontas nas margens. Siga os pontos verdes.|Afaste a nuvem para deixar passar todos os raios.|Incline uma peça comprida para ligar as margens.|Pendure a lua ou a estrela logo acima do livro.|Afaste a porta e deixe a luz chegar ao baú por cima.|Siga as gotas para cima e aumente o teto.|Ligue cada margem à ilha com rampas suaves.|O muro faz sombra. Pendure uma luz de cada lado.|Deixe o sol passar à direita e faça um teto à esquerda.|Junte duas rampas sem criar um degrau alto.`);
  BooplandI18n.register('magic-scrapbook',words);
})();
