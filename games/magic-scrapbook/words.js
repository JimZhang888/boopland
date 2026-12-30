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
  page("vi", "\nSổ dán diệu kỳ|Trang|Cách chơi|Khung cắt dán|Hoàn tác|Đặt lại|Quay theo chiều kim đồng hồ|Thu nhỏ|Phóng to|Gợi ý|Thêm mảnh giấy|Lưu tác phẩm|Chơi lại|Trang kế tiếp|Đóng|Cắt dán tự do|Bộ sưu tập|Xem tác phẩm|Xoá\nKhoanh hoặc kéo mảnh giấy, thả tay để dán|Kéo giấy để di chuyển, kéo nút tròn để xoay và đổi cỡ|Kéo để chỉnh hoặc thử mảnh khác|Chạm + để chọn giấy|Vẽ một vòng lớn hơn quanh mảnh.|Giải pháp mới đã được lưu!|Bạn làm được rồi! Thử cách khác đi?|Đã lưu vào bộ sưu tập|Không lưu được. Tiến độ chỉ còn khi đang mở trang.|Tối đa 24 mảnh giấy. Hãy hoàn tác hoặc đặt lại.|Đã lưu 30 tranh ghép. Xóa một tranh trước khi lưu thêm.|Lời giải mới và tranh cắt dán tự do sẽ được lưu ở đây.\nKhoanh mảnh giấy theo nét đứt hoặc kéo ra để lộ lớp dưới. Thả tay để dán. Bạn cũng có thể chạm mảnh giấy rồi chạm chỗ muốn dán.\nKéo nút tròn để vừa xoay vừa đổi cỡ. Dùng các nút dưới để chỉnh, hoàn tác để lùi một bước. Thử bắc cầu vững, che hết mưa hoặc mở đường cho ánh sáng.\nChạm sách để chọn trang hoặc cắt dán tự do. Qua màn bằng các mảnh khác sẽ tự lưu lời giải mới. Ở chế độ tự do, chạm trái tim để lưu tranh.\nChuối|Lá sen|Bút chì|Mây|Ống khói|Ván gỗ|Mặt Trăng|Sao|Cửa|Chuột lùn\nCho hamster một chiếc thuyền|Che mưa cho hamster|Nối lại cầu gãy|Cho nụ hoa đón nắng|Leo lên bờ cao|Soi sáng sách của chuột|Tìm và soi sáng rương|Chặn mưa tạt ngang|Qua đảo nhỏ giữa sông|Soi sách ở cả hai bên tường|Che mưa cho hamster, để hoa đón nắng|Bắc cầu dài lên dốc\nĐặt phần cong của chuối vào vùng nước có nét đứt|Làm mái che giữa đám mây và đôi tai|Đặt hai đầu trên hai bờ. Theo dấu chân xanh.|Kéo mây sang bên để mọi tia nắng chiếu lên hoa|Xoay mảnh dài thành dốc chạm hai bờ|Treo mặt trăng hoặc sao ngay trên sách|Dời cửa để ánh sáng từ trên rọi xuống rương báu|Lần ngược theo hạt mưa, thử phóng to mái che|Bắc dốc từ mỗi bờ tới đảo. Đừng để mối nối quá cao.|Bức tường tạo ra một bóng tối. Thử một cái đèn ở mỗi bên.|Chừa nắng bên phải, che mưa bên trái|Nối hai dốc liền nhau, đừng để bậc cao");
  page("tr", "\nSihirli albüm|Sayfalar|Nasıl oynanır|Kollaj tuvali|Geri al|Sıfırla|Saat yönüne döndür|Küçült|Büyüt|İpucu|Kâğıt ekle|Çalışmayı kaydet|Tekrar oyna|Sonraki sayfa|Kapat|Serbest kolaj|Koleksiyon|Çalışmayı gör|Sil\nKâğıdı çember içine al veya sürükle. Yapıştırmak için bırak|Taşımak için kâğıdı, döndürüp boyutlandırmak için daireyi çek|Sürükleyip ayarla veya başka bir parça dene|Kâğıt seçmek için + düğmesine dokun|Parçanın etrafına daha büyük bir halka çizin.|Yeni çözüm kaydedildi!|Başardın! Başka bir yol deneyin.|Koleksiyonuna eklendi|Kayıt yapılamıyor. İlerleme sadece bu sayfada kalır.|En fazla 24 parça. Geri al veya sıfırla.|30 kolaj kayıtlı. Yeni bir tane için önce birini kaldır.|Çözümleriniz ve kaydettiğiniz kolajlar burada görünecek.\nKâğıdı kesik çizgiden çevrele veya sürükle. Alttaki katman görünür. Yapıştırmak için bırak. Parçaya, sonra hedefine dokunmak da yeterli.\nDaireyi sürükleyerek hem döndür hem boyutlandır. Alttaki düğmelerle ince ayar yap. Geri al ile bir adım dön. Sağlam köprü kur, yağmuru engelle veya ışığa yol aç.\nKitaptan sayfa veya serbest kolaj seç. Farklı parçalarla çözersen yeni çözüm kendiliğinden kaydedilir. Serbest kolajda kaydetmek için kalbe dokun.\nMuz|Lotus yaprağı|Kalem|Bulut|Baca|Tahta|Ay|Yıldız|Kapı|Hamster\nHamstera bir tekne ver|Hamster'ı kuru tut|Köprüyü onar|Güneş tomurcuğa ulaşsın|Yüksek kıyıya tırman|Hamsterın kitabını aydınlat|Sandığı bul ve aydınlat|Yandan yağan yağmuru engelle|Ortadaki adadan geç|Duvarın iki yanındaki kitapları aydınlat|Hamster kuru kalsın, çiçek güneş görsün|Yokuş yukarı uzun bir köprü kur\nMuzun kıvrımını suda kesik çizgilerle işaretli yere koy|Bulutla kulaklar arasına çatı kur|Uçları iki kıyıya dayayıp yeşil izleri takip et|Bulutu yana çek. Tüm ışınlar çiçeğe ulaşsın|Uzun bir parçayı iki kıyıya da dokunan bir rampaya çevir.|Ay ya da yıldızı kitabın hemen üstünde as.|Kapıyı yana çek. Sandığa yukarıdan ışık gelsin|Yağmurun izini yukarı doğru sür. Çatıyı büyütmeyi dene|İki kıyıdan adaya birer rampa kur. Bağlantı yerleri yüksek kalmasın.|Duvar gölge bırakıyor. Her tarafta bir ışık dene.|Sağdaki güneşi açık bırak, sola şemsiye koy|İki rampayı uç uca bağla, arada yüksek basamak kalmasın");
  page("id", "\nAlbum Tempel Ajaib|Halaman|Cara bermain|Kanvas kolase|Urung|Atur ulang|Putar searah jarum jam|Kurangi|Besarkan|Tips|Tambah potongan|Simpan karya|Main lagi|Halaman berikutnya|Tutup|Kolase bebas|Koleksi|Lihat karya|Buang\nLingkari atau seret potongan, lepas untuk menempel|Geser kertas untuk pindah. Tarik bulatan untuk memutar dan mengubah ukuran|Seret untuk mengatur atau coba potongan lain|Ketuk + untuk memilih kertas|Gambar lingkaran yang lebih besar di sekitar bagian itu.|Solusi baru disimpan!|Berhasil! Coba cara lain?|Disimpan ke koleksi|Tidak dapat menyimpan. Progres hanya bertahan di halaman ini.|Maksimal 24 potongan. Urungkan atau atur ulang.|Sudah ada 30 kolase. Hapus satu sebelum menyimpan yang baru.|Solusi baru dan kolase bebas tersimpan di sini.\nLingkari potongan mengikuti garis putus-putus atau seret langsung untuk membuka lapisan bawah. Lepas untuk menempel, atau ketuk potongan lalu ketuk tujuannya.\nSeret bulatan untuk memutar sekaligus mengubah ukuran. Gunakan tombol bawah untuk menyetel atau mengurungkan langkah. Buat jembatan kokoh, tahan semua tetes hujan atau beri jalan bagi cahaya.\nKetuk buku untuk memilih halaman atau kolase bebas. Jika memakai potongan berbeda, solusi baru otomatis tersimpan. Di mode bebas ketuk hati untuk menyimpan karya.\nPisang|Daun teratai|Pensil|Awan|Cerobong|Papan kayu|Bulan|Bintang|Pintu|Hamster\nBeri hamster perahu|Jaga hamster kering|Perbaiki jembatan|Biarkan kuncup terkena sinar|Naik ke tebing sungai|Terangi buku hamster|Cari dan terangi peti|Tahan hujan miring|Lewati pulau kecil di tengah sungai|Terangi kedua buku di sisi dinding|Lindungi hamster dari hujan, beri bunga sinar matahari|Bangun jembatan panjang naik bukit\nTempatkan lengkung pisang di area air bergaris putus-putus|Pasang atap antara awan dan telinga|Letakkan kedua ujung di tepi sungai. Ikuti jejak hijau.|Geser awan agar semua sinar mencapai bunga|Putar potongan panjang jadi lereng yang menyentuh kedua tepi|Gantung bulan atau bintang tepat di atas buku|Geser pintu agar cahaya dari atas mencapai peti harta|Susuri arah hujan ke atas. Coba perbesar atap|Buat lereng dari tiap tepi ke pulau. Jangan buat sambungan terlalu tinggi.|Dinding itu menciptakan bayangan. Coba satu lampu di setiap sisi.|Sisakan sinar di kanan dan beri payung di kiri|Sambungkan ujung dua lereng tanpa undakan tinggi");
  page("zh-TW", "\n萬能剪貼簿|選頁|玩法|剪貼畫布|復原|重來|順時針旋轉|縮小|放大|提示|新增紙片|收藏作品|再玩一次|下一頁|關閉|自由拼貼|收藏冊|檢視作品|移除\n圈住或直接拖走紙片，鬆手貼上|拖紙片移動，拉圓鈕旋轉和縮放|拖曳調整，試試另一張紙片|點 ＋ 挑一張紙片|再圈大一點，包住紙片|新解法，收進收藏冊啦！|過關啦！再試試別的擺法？|已收進收藏冊|儲存不可用，本次進度僅在當前頁面保留|最多 24 張紙片，可以復原或重來|已經收藏了 30 幅拼貼，移除一幅再收藏吧|新解法和自由拼貼會收在這裡。\n沿虛線圈住紙片，或直接拖走。剪口會露出下面的一層。鬆手貼上，也能先點紙片，再點落點。\n拉圓鈕能同時旋轉和縮放。用下方按鈕微調，復原可以退回上一步。試著搭穩橋面、擋住每滴雨，或為光線留路。\n點書本選頁或進入自由拼貼。用不同紙片過關會自動收藏新解法。自由拼貼時點愛心收藏作品。\n香蕉|荷葉|鉛筆|雲朵|煙囪|木板|月亮|星星|門|倉鼠\n給倉鼠一條小船|別讓倉鼠淋雨|把斷橋接起來|讓花苞曬到太陽|爬上高高的岸|點亮倉鼠的書|找到寶箱，照亮它|擋住吹斜的雨|踏過河心的小島|照亮牆兩邊的書|倉鼠要躲雨，花要曬太陽|搭一條上坡的長橋\n把香蕉肚子放進虛線裡的水面|在雲和耳朵之間撐開一片屋頂|兩端都要搭上河岸，綠色腳印會指路|把雲移到旁邊，讓每道光都落到花上|把長紙片轉成斜坡，兩端貼近岸邊|把月亮或星星掛到書的上方，靠近些|移開門，別擋住寶箱上方的光|順著雨絲往上找，試試把屋頂放大|分別從兩岸向小島搭坡，接縫別太高|牆會擋光，試試每邊掛一盞燈|讓開右邊的陽光，給左邊撐把傘|把兩段斜坡首尾相接，別留大臺階");
  page("ru", "\nВолшебный альбом|Страницы|Как играть|Холст для коллажа|Отмена|Сброс|Вращение по часовой стрелке|Уменьшить|Увеличить|Совет|Добавить вырезку|Сохранить работу|Ещё раз|Следующая страница|Закрыть|Свой коллаж|Коллекция|Посмотреть работу|Удалить\nОбведи или перетащи вырезку. Отпусти, чтобы наклеить|Двигай бумагу, тяни за кружок для поворота и масштаба|Подвинь вырезку или попробуй другую|Нажми + и выбери бумагу|Обведи вырезку кругом побольше|Новое решение сохранено!|Получилось! Попробовать другой путь?|Добавлено в коллекцию|Сохранение недоступно. Прогресс останется до закрытия страницы.|Не больше 24 вырезок. Отмени ход или начни заново.|Сохранено 30 коллажей. Для новой работы удали одну из них.|Ваши решения и сохраненные коллажи появятся здесь.\nОбведи вырезку по пунктиру или перетащи, чтобы открыть нижний слой. Отпусти для наклеивания. Можно также нажать на вырезку, а затем на место для неё.\nТяни за кружок, чтобы повернуть и изменить размер. Кнопки внизу помогут с точной настройкой и отменой хода. Собери прочный мост, укрой от всех капель или дай пройти свету.\nНажми на книгу, чтобы выбрать страницу или свой коллаж. Решение с другими вырезками сохранится автоматически. Для сохранения своего коллажа нажми на сердце.\nБанан|Лист лотоса|Карандаш|Облако|Труба|Доска|Луна|Звезда|Дверь|Хомяк\nНайди лодку для хомяка|Укрой хомяка от дождя|Почини мост|Направь свет на бутон|Заберись на высокий берег|Освети книгу хомяка|Найди сундук и освети его|Укрой от косого дождя|Пройди через островок|Освети книги по обе стороны стены|Хомяку нужна крыша, цветку — солнце|Построй длинный мост в гору\nОпусти изгиб банана в воду внутри пунктира|Поставь крышу между облаком и ушами|Обопрись концами на оба берега. Следуй зелёным следам.|Сдвинь облако, чтобы все лучи попали на цветок|Поверни длинную вырезку под наклоном, соедини оба берега|Повесь луну или звезду прямо над книгой|Сдвинь дверь, чтобы свет сверху падал на сундук|Проследи за дождём вверх и увеличь крышу|Проложи к островку по склону с каждого берега. Избегай высоких выступов на стыках.|Стена бросает тень. Попробуйте один свет с каждой стороны.|Оставь солнце справа и поставь зонтик слева|Состыкуй два склона без высокой ступеньки");
  page("it", "\nAlbum magico|Pagine|Come si gioca|Tela del collage|Annulla|Azzera|Girare in senso orario|Riduci|Ingrandisci|Aiuto|Aggiungi ritaglio|Salva opera|Rigioca|Pagina successiva|Chiudi|Collage libero|Collezione|Vedi opera|Rimuovi\nCerchia o trascina un ritaglio, poi rilascialo per incollarlo|Trascina la carta per muoverla, il cerchio per ruotarla e ridimensionarla|Trascina per regolare o prova un altro ritaglio|Tocca + per scegliere un ritaglio|Disegna un anello più grande intorno al pezzo.|Nuova soluzione salvata!|Ce l’hai fatta! Provare un altro modo?|Salvato nella tua collezione.|Salvataggio non disponibile. I progressi durano solo su questa pagina.|Fino a 24 ritagli. Annulla o reimposta per aggiungerne altri.|Hai già salvato 30 collage. Rimuovine uno per salvarne un altro.|Le tue soluzioni e i collage salvati appariranno qui.\nCerchia un ritaglio lungo il tratteggio o trascinalo per scoprire lo strato sotto. Rilascia per incollarlo, oppure tocca il ritaglio e poi la destinazione.\nTrascina il cerchietto per ruotare e ridimensionare insieme. Usa i pulsanti in basso per regolare o annullare l’ultima mossa. Crea un ponte stabile, ferma ogni goccia o lascia passare la luce.\nApri il libro e scegli una pagina o il collage libero. Le soluzioni con ritagli diversi si salvano da sole. Nel collage libero tocca il cuore per salvare il lavoro.\nBanana|Foglia di loto|Matita|Nuvola|Camino|Asse|Luna|Stella|Porta|Criceto\nTrova una barca per il criceto|Ripara il criceto dalla pioggia|Ripara il ponte|Porta il sole sul bocciolo|Sali sulla riva alta|Illumina il libro del criceto|Trova e illumina il forziere|Blocca la pioggia obliqua|Passa dall’isola nel fiume|Illumina i libri ai due lati del muro|Ripara il criceto e lascia il fiore al sole|Costruisci un lungo ponte in salita\nPosa la curva della banana nell’acqua dentro il tratteggio|Metti un tetto tra la nuvola e le orecchie|Appoggia le estremità sulle due rive. Segui le orme verdi.|Sposta la nuvola di lato per far arrivare tutti i raggi al fiore|Ruota un pezzo lungo per creare una rampa tra le due rive|Appendi la luna o la stella appena sopra il libro.|Sposta la porta e lascia che la luce raggiunga il forziere dall’alto|Traccia la pioggia verso l'alto. Prova un tetto più largo.|Crea una rampa da ogni riva all’isola. Evita dislivelli alti alle giunture.|Il muro proietta un'ombra. Prova una luce su ogni lato.|Lascia passare il sole a destra, metti un ombrello a sinistra|Unisci le due rampe senza lasciare gradini alti");
  const toolText = {
  "zh-CN": {
    "trim": "裁边",
    "howTrim": "划直线裁掉外侧，保留中心。键盘按 C 再按方向键。"
  },
  "en": {
    "trim": "Trim",
    "howTrim": "Draw a line to trim the edge. Keep the center. C then arrows."
  },
  "ja": {
    "trim": "切り取り",
    "howTrim": "直線を引いて縁を切る。中央は残る。Cの後に矢印。"
  },
  "ko": {
    "trim": "자르기",
    "howTrim": "직선으로 가장자리를 잘라요. 중심은 남아요. C 후 방향키."
  },
  "fr": {
    "trim": "Découper",
    "howTrim": "Un trait coupe le bord et garde le centre. C puis flèches."
  },
  "de": {
    "trim": "Zuschnitt",
    "howTrim": "Linie schneidet Rand ab. Mitte bleibt. C, dann Pfeile."
  },
  "es": {
    "trim": "Recortar",
    "howTrim": "Traza para recortar el borde sin el centro. C y luego flechas."
  },
  "pt-BR": {
    "trim": "Recortar",
    "howTrim": "Corte a borda com uma linha, mantendo o centro. C e setas."
  },
  "vi": {
    "trim": "Cắt viền",
    "howTrim": "Kẻ đường thẳng cắt mép, giữ tâm. C rồi mũi tên."
  },
  "tr": {
    "trim": "Kes",
    "howTrim": "Çizgiyle kenarı kes, ortayı tut. C ve yön tuşları."
  },
  "id": {
    "trim": "Potong",
    "howTrim": "Garis memotong tepi. Tengah tetap. C lalu panah."
  },
  "zh-TW": {
    "trim": "裁邊",
    "howTrim": "劃直線裁掉外側，保留中心。鍵盤按 C 再按方向鍵。"
  },
  "ru": {
    "trim": "Обрезать",
    "howTrim": "Черта отрежет край. Центр останется. C, затем стрелки."
  },
  "it": {
    "trim": "Ritaglia",
    "howTrim": "Traccia una linea, conserva il centro. C poi frecce."
  }
};
  for (const code of Object.keys(words)) Object.assign(words[code],toolText[code]);
  BooplandI18n.register('magic-scrapbook',words);
})();
