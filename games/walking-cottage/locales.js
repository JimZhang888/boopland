(() => {
  const keys=["title","inside","outside","restart","help","levels","undo","hint","hide","recover","result","up","right","down","left","close","walls","keys","wheels","latch","ice","journey","base","picnic","play","retry","next","moves","par","best","cleared","items","won","perfect","all","control","rule","exit","starHelp","goal","first","again","pushed","turn","two","aligned","cross","keyTip","cartTip","matTip","iceTip","picnicTip","needKey","needCheese","gotKey","gotCheese","opened","closet","stuck","door","edge","flag","gate","rock","dead","reset","walk","push","roll","out"];
  const messages={};
  function add(code,lines){
    const values=lines.join('|').split('|');
    messages[code]=Object.fromEntries(keys.map((k,i)=>[k,values[i]]));
  }
  add('zh-CN',[
    "推着小屋走|屋内|屋外|重来|怎么玩|选关|撤回|提示|收起|退回|结果|上|右|下|左|关闭",
    "会走的家|金钥匙|滑轮柜|星星地垫|溜冰场|搬家远行|出发|奶酪挑战|继续玩|再来一次|下一关",
    "{n} 步|最短 {n}|最佳 {n} 步|已通过 {n} / {m} 关|已收集 {n} / {m}|走到红旗下啦！|一步也没多走！|这一路都走完啦！",
    "点小鼠身旁的格子或滑动，走一步。|走到墙边再顶一下，整座小屋就会动。门口推不动。|把屋子推到虚线框里，让小鼠从朝向红旗的门走出去。|用最短步数过关，摘一颗星。|顶墙推屋到虚线框，再朝红旗出门。|让小鼠走到右墙边，试试 →|再按一次 → 看看屋外！|小屋动了！再顶一下右墙 →|先顶上墙，再到右上角推右墙。|两扇门，任选一边对准红旗。|对准了！走到绿箭头处，再按 {d}|往门外走一步 {d}",
    "推着小屋收齐钥匙，再去红旗。|绿柜有轮子，推开它就能让路。|把绿柜推上星星地垫，屋外的栅栏就会打开。|小屋会在冰上滑到草地或障碍前，只算一步。|还要用小屋捡到奶酪才能出门。|门还锁着，让小屋收齐钥匙。|别忘了用小屋捡奶酪。|拿到钥匙啦！|带上奶酪啦！|栅栏打开了！",
    "衣柜挡住了，从旁边绕过去。|绿柜后面没空位，换一面推。|门口推不动，试试旁边的墙角。|已经到地图边上了。|小屋停在旗子旁，让小鼠从门里走。|把绿柜推上星星地垫，打开栅栏。|石头挡路，换个方向顶墙。|这条路走不通了。点「退回」回到有解的那一步。|已重来，点「撤回」可恢复。",
    "小鼠走 {d}　还需 {n} 步|顶墙推屋 {d}　还需 {n} 步|推绿柜 {d}　还需 {n} 步|出门 {d}　最后一步"
  ]);
  add('en',[
    "Push the Cottage|Inside|Outside|Restart|How to play|Levels|Undo|Hint|Hide|Go back|Result|Up|Right|Down|Left|Close",
    "On the move|Golden keys|On wheels|Star rug|On ice|Long trip|Classic|Cheese run|Play on|Retry|Next level",
    "Moves {n}|Goal {n}|Best {n}|{n} / {m} cleared|{n} of {m} collected|At the flag!|Shortest route!|All levels cleared!",
    "Tap next to the mouse or swipe to move one step.|Walk into a wall to move the whole cottage. Doors won’t budge.|Park in a dashed square, then walk out through the door facing the flag.|Finish in the fewest moves to earn a star.|Push a wall to reach the dashed square. Exit toward the flag.|Walk up to the right wall. Try →|Press → again and watch outside!|The house moved! Push right again →|Push up first, then right from the top corner.|Two doors! Line either one up with the flag.|All lined up! Walk to the green arrow and press {d}|Step through the door {d}",
    "Move the house over every key before you leave.|Push the green chest on wheels to make room.|Push the green chest onto the star rug to open the gate.|One push glides across ice until grass or an obstacle.|Collect the cheese with the house before leaving, too.|Locked. Move the house over every key.|Pick up the cheese with the house first.|Got a key!|Cheese packed!|Gate open!",
    "Walk around the wardrobe.|No room behind the chest. Push from another side.|Doors don’t move. Try a corner instead.|That’s the edge of the map.|Park beside the flag. Walk out through the door.|Open the gate with the green chest on the star rug.|A rock blocks the way. Push a different wall.|Dead end. Tap Go back to return to the last solvable step.|Restarted. Undo restores your route.",
    "Walk {d} · {n} to go|Push the wall {d} · {n} to go|Push the chest {d} · {n} to go|Last step! Exit {d}"
  ]);
  add('ja',[
    "おうちを押そう|家の中|家の外|やり直す|遊び方|ステージ|戻す|ヒント|隠す|戻る|結果|上|右|下|左|閉じる",
    "動く家|金の鍵|車輪付きの棚|星のマット|氷の道|長い旅|ふつう|チーズ集め|続ける|もう一度|次へ",
    "{n} 歩|最短 {n}|ベスト {n} 歩|{n} / {m} クリア|{m} 個中 {n} 個獲得|旗に着いたよ！|最短ルート！|全ステージクリア！",
    "ネズミの隣をタップするかスワイプで一歩進もう。|壁に向かってもう一歩進むと家ごと動くよ。ドアは押せないよ。|点線のマスに家を置き、旗を向いたドアから外へ出よう。|最短の歩数でクリアすると星がもらえるよ。|壁を押して家を点線のマスへ。旗に向かって出よう。|右の壁まで歩こう →|もう一度 → 家の外を見て！|家が動いた！もうひと押し →|上の壁を押し、右上の角で右へ押そう。|ドアは二つ。どちらかを旗に合わせよう。|ぴったり！緑の矢印まで歩いて {d}|ドアから外へ {d}",
    "家で鍵を全部拾ってから旗へ行こう。|緑の棚は押して動かせるよ。|緑の棚を星のマットに乗せると柵が開くよ。|氷の上は草地か障害物の手前まで一歩で滑るよ。|家でチーズも拾ってから出よう。|まだ開かないよ。家で鍵を全部拾おう。|先に家でチーズを拾おう。|鍵を手に入れた！|チーズを手に入れた！|柵が開いた！",
    "たんすは動かないよ。回り込もう。|棚の先に空きがないよ。別の側から押そう。|ドアは押せないよ。角で壁を押そう。|地図の端だよ。|家は旗の隣に置いてドアから出よう。|緑の棚を星のマットに乗せて柵を開けよう。|岩があるよ。別の壁を押そう。|行き止まり。「戻る」で解けるところまで戻ろう。|「戻す」でやり直す前に戻れるよ。",
    "歩こう {d}　あと {n} 歩|壁を押そう {d}　あと {n} 歩|棚を押そう {d}　あと {n} 歩|最後の一歩！外へ {d}"
  ]);
  add('ko',[
    "오두막 밀기|집 안|집 밖|다시 시작|게임 방법|단계 선택|무르기|힌트|숨기기|되돌리기|결과|위|오른쪽|아래|왼쪽|닫기",
    "움직이는 집|황금 열쇠|바퀴 서랍장|별 매트|얼음길|긴 여행|기본|치즈 도전|계속하기|다시 하기|다음 단계",
    "{n}걸음|최단 {n}|최고 {n}걸음|{n} / {m} 완료|{m}개 중 {n}개 획득|깃발에 도착했어요!|최단 경로예요!|모든 단계를 깼어요!",
    "생쥐 옆 칸을 누르거나 밀어 한 칸 움직여요.|벽에 닿아 한 번 더 밀면 집이 움직여요. 문은 밀 수 없어요.|점선 칸에 집을 놓고 깃발을 향한 문으로 나가세요.|가장 적은 걸음으로 도착하면 별을 받아요.|벽을 밀어 점선 칸으로 가서 깃발 쪽으로 나가세요.|오른쪽 벽으로 걸어가요 →|한 번 더 → 집 밖을 보세요!|집이 움직였어요! 오른쪽으로 한 번 더 →|위쪽 벽을 밀고 오른쪽 위 모서리에서 오른쪽으로 밀어요.|문은 두 개예요. 하나를 깃발에 맞추세요.|맞았어요! 초록 화살표까지 가서 {d}|문 밖으로 한 걸음 {d}",
    "집으로 열쇠를 모두 모아 깃발로 가세요.|초록 서랍장은 밀어서 옮길 수 있어요.|초록 서랍장을 별 매트에 올리면 울타리가 열려요.|얼음 위에서는 풀밭이나 장애물 앞까지 한 번에 미끄러져요.|나가기 전에 집으로 치즈도 챙기세요.|잠겼어요. 집으로 열쇠를 모두 모으세요.|먼저 집으로 치즈를 챙기세요.|열쇠를 얻었어요!|치즈를 챙겼어요!|울타리가 열렸어요!",
    "옷장을 돌아가세요.|서랍장 뒤에 공간이 없어요. 다른 쪽에서 미세요.|문은 밀 수 없어요. 모서리로 가세요.|지도의 끝이에요.|집을 깃발 옆에 두고 문으로 나가세요.|초록 서랍장을 별 매트에 올려 울타리를 여세요.|바위가 막고 있어요. 다른 벽을 미세요.|막다른 길이에요. ‘되돌리기’로 풀 수 있는 곳까지 돌아가세요.|‘무르기’를 누르면 다시 시작하기 전으로 돌아가요.",
    "걷기 {d} · {n}걸음 남음|벽 밀기 {d} · {n}걸음 남음|서랍장 밀기 {d} · {n}걸음 남음|마지막 한 걸음! 밖으로 {d}"
  ]);
  add('fr',[
    "Pousse la maison|Dedans|Dehors|Recommencer|Comment jouer|Niveaux|Annuler|Indice|Masquer|Revenir|Bilan|Haut|Droite|Bas|Gauche|Fermer",
    "En route|Clés d’or|Sur roues|Tapis étoilé|Sur la glace|Grand voyage|Classique|Défi fromage|Continuer|Réessayer|Suite",
    "Pas {n}|But {n}|Record {n}|{n} / {m} réussis|{n} sur {m} ramassés|Au drapeau !|Trajet optimal !|Tous les niveaux réussis !",
    "Touche la case voisine de la souris ou glisse pour avancer.|Pousse un mur pour déplacer la maison. Les portes ne bougent pas.|Place la maison dans une case en pointillé, puis sors par la porte face au drapeau.|Termine en un minimum de pas pour gagner une étoile.|Pousse la maison dans la case en pointillé et sors vers le drapeau.|Va jusqu’au mur de droite →|Encore → Regarde dehors !|La maison bouge ! Pousse encore →|Pousse vers le haut, puis à droite depuis le coin supérieur droit.|Deux portes ! Aligne l’une des deux sur le drapeau.|En face ! Va à la flèche verte, puis appuie sur {d}|Franchis la porte {d}",
    "Passe sur toutes les clés avec la maison.|Pousse la commode verte pour te faire une place.|Pousse la commode verte sur le tapis étoilé pour ouvrir la barrière.|Sur la glace, la maison glisse jusqu’à l’herbe ou au premier obstacle en un pas.|Ramasse aussi le fromage avec la maison avant de sortir.|Porte fermée. Passe sur toutes les clés avec la maison.|Prends le fromage avec la maison.|Une clé de plus !|Fromage en poche !|Barrière ouverte !",
    "Contourne l’armoire.|Pas de place derrière la commode. Pousse d’un autre côté.|La porte ne bouge pas. Essaie dans un coin.|C’est le bord de la carte.|Gare la maison à côté du drapeau et sors par la porte.|Pousse la commode sur le tapis étoilé pour ouvrir la barrière.|Un rocher bloque la maison. Change de mur.|Impasse. Appuie sur Revenir pour retrouver un chemin possible.|Annuler rétablit le trajet précédent.",
    "Avance {d} · reste {n}|Pousse le mur {d} · reste {n}|Pousse la commode {d} · reste {n}|Dernier pas ! Sors {d}"
  ]);
  add('de',[
    "Schieb das Häuschen|Drinnen|Draußen|Neustart|Spielhilfe|Level|Zurück|Tipp|Aus|Retten|Ergebnis|Hoch|Rechts|Runter|Links|Schließen",
    "Aufbruch|Goldschlüssel|Auf Rollen|Sternmatte|Eisbahn|Große Reise|Klassisch|Käsejagd|Weiter|Nochmal|Weiter",
    "Züge {n}|Ziel {n}|Rekord {n}|{n} / {m} geschafft|{n} von {m} gesammelt|An der Fahne!|Kürzester Weg!|Alle Level geschafft!",
    "Tippe neben die Maus oder wische für einen Schritt.|Schieb gegen eine Wand, dann bewegt sich das Haus. Türen lassen sich nicht schieben.|Schieb das Haus ins gestrichelte Feld. Geh durch die Tür zur Fahne.|Für den kürzesten Weg gibt es einen Stern.|Schieb das Haus ins gestrichelte Feld und geh zur Fahne hinaus.|Geh zur rechten Wand →|Noch mal → Schau nach draußen!|Das Haus bewegt sich! Weiter →|Schieb erst nach oben, dann oben in der Ecke nach rechts.|Richte eine der beiden Türen auf die Fahne aus.|Passt! Geh zum grünen Pfeil und drücke {d}|Durch die Tür {d}",
    "Sammle mit dem Haus alle Schlüssel ein.|Schieb die grüne Kommode zur Seite.|Schieb die grüne Kommode auf die Sternmatte, damit sich das Tor öffnet.|Auf Eis rutscht das Haus in einem Zug bis zur Wiese oder zum Hindernis.|Sammle mit dem Haus auch den Käse ein.|Verschlossen. Sammle mit dem Haus alle Schlüssel ein.|Hol erst den Käse mit dem Haus.|Schlüssel gefunden!|Käse eingepackt!|Tor offen!",
    "Geh um den Schrank herum.|Dahinter ist kein Platz. Schieb von einer anderen Seite.|Die Tür bewegt sich nicht. Versuch es an der Ecke.|Hier endet die Karte.|Halte neben der Fahne und geh zur Tür hinaus.|Schieb die Kommode aufs Sternfeld, um das Tor zu öffnen.|Ein Fels blockiert den Weg. Schieb eine andere Wand.|Sackgasse. Mit „Retten“ kommst du zum letzten lösbaren Zug zurück.|Mit „Zurück“ holst du deinen letzten Weg zurück.",
    "Gehen {d} · noch {n}|Wand schieben {d} · noch {n}|Kommode schieben {d} · noch {n}|Letzter Schritt! Hinaus {d}"
  ]);
  add('es',[
    "Empuja la casita|Dentro|Fuera|Reiniciar|Cómo jugar|Niveles|Deshacer|Pista|Ocultar|Volver|Resultado|Arriba|Derecha|Abajo|Izquierda|Cerrar",
    "En marcha|Llaves de oro|Sobre ruedas|Alfombra estelar|Sobre hielo|Gran viaje|Clásico|A por el queso|Continuar|Reintentar|Siguiente",
    "Pasos {n}|Meta {n}|Récord {n}|{n} / {m} superados|{n} de {m} recogidos|¡Llegaste a la bandera!|¡La ruta más corta!|¡Todos los niveles superados!",
    "Toca junto al ratón o desliza para dar un paso.|Empuja una pared y se moverá la casa entera. Las puertas no se mueven.|Lleva la casa a una casilla punteada y sal por la puerta que da a la bandera.|Completa el nivel en el mínimo de pasos para ganar una estrella.|Lleva la casa a la casilla punteada y sal hacia la bandera.|Camina hasta la pared derecha →|Pulsa → otra vez y mira fuera.|¡Se movió la casa! Empuja de nuevo →|Empuja arriba y luego a la derecha desde la esquina superior.|Hay dos puertas. Alinea una con la bandera.|¡En su sitio! Ve a la flecha verde y pulsa {d}|Cruza la puerta {d}",
    "Recoge todas las llaves con la casa.|Empuja la cómoda verde para abrirte paso.|Empuja la cómoda verde hasta la alfombra de la estrella para abrir la verja.|En el hielo, la casa se desliza hasta la hierba o un obstáculo en un solo paso.|Recoge también el queso con la casa antes de salir.|Está cerrada. Recoge las llaves con la casa.|Recoge el queso con la casa primero.|¡Tienes una llave!|¡Ya tienes el queso!|¡Verja abierta!",
    "Rodea el armario.|No hay espacio detrás de la cómoda. Empuja desde otro lado.|La puerta no se mueve. Prueba en la esquina.|Es el borde del mapa.|Deja la casa junto a la bandera y sal por la puerta.|Pon la cómoda sobre la estrella para abrir la verja.|Una roca bloquea el camino. Empuja otra pared.|Sin salida. Pulsa Volver para regresar al último paso con solución.|Deshacer recupera tu ruta anterior.",
    "Camina {d} · faltan {n}|Empuja la pared {d} · faltan {n}|Empuja la cómoda {d} · faltan {n}|¡Último paso! Sal {d}"
  ]);
  add('pt-BR',[
    "Empurre a casinha|Dentro|Fora|Reiniciar|Como jogar|Fases|Desfazer|Dica|Ocultar|Voltar|Resultado|Cima|Direita|Baixo|Esquerda|Fechar",
    "De mudança|Chaves de ouro|Sobre rodas|Tapete de estrela|No gelo|Longa viagem|Clássico|Caça ao queijo|Continuar|De novo|Próxima",
    "Passos {n}|Meta {n}|Recorde {n}|{n} / {m} concluídas|{n} de {m} itens|Chegou à bandeira!|Caminho mais curto!|Todas as fases concluídas!",
    "Toque ao lado do ratinho ou deslize para dar um passo.|Empurre uma parede para mover a casa toda. A porta não se move.|Leve a casa ao quadrado tracejado e saia pela porta que aponta para a bandeira.|Conclua a fase com o mínimo de passos para ganhar uma estrela.|Leve a casa ao quadrado tracejado e saia em direção à bandeira.|Vá até a parede da direita →|Aperte → de novo e olhe lá fora!|A casa se mexeu! Empurre de novo →|Empurre para cima e depois para a direita no canto superior.|São duas portas. Alinhe uma delas com a bandeira.|Alinhou! Vá até a seta verde e aperte {d}|Saia pela porta {d}",
    "Pegue todas as chaves com a casa.|Empurre a cômoda verde para abrir caminho.|Empurre a cômoda verde até o tapete de estrela para abrir o portão.|No gelo, a casa desliza até a grama ou um obstáculo em um só passo.|Pegue também o queijo com a casa antes de sair.|Está trancada. Pegue todas as chaves com a casa.|Pegue o queijo com a casa primeiro.|Pegou uma chave!|Pegou o queijo!|Portão aberto!",
    "Dê a volta no armário.|Não há espaço atrás da cômoda. Empurre de outro lado.|A porta não se move. Tente pelo canto.|É a borda do mapa.|Pare ao lado da bandeira e saia pela porta.|Leve a cômoda até a estrela para abrir o portão.|Uma pedra bloqueia o caminho. Empurre outra parede.|Sem saída. Toque em Voltar para retornar ao último passo com solução.|Toque em Desfazer para recuperar o trajeto anterior.",
    "Ande {d} · faltam {n}|Empurre a parede {d} · faltam {n}|Empurre a cômoda {d} · faltam {n}|Último passo! Saia {d}"
  ]);
  add("vi", [
    "Đẩy nhà đi nào|Trong|Bên ngoài|Chơi lại|Cách chơi|Chọn màn|Hoàn tác|Gợi ý|Ẩn|Quay lại đi|Kết quả|Lên|Phải|Xuống|Trái|Đóng", "Đi thôi|Chìa khóa vàng|Có bánh xe|Sao|Trên băng|Chuyến đi dài|Cổ điển|Chạy đi|Bắt đầu|Thử lại|Màn tiếp",
    "Di chuyển {n}|Mục tiêu {n}|Kỷ lục {n}|{n} / {m} đã xóa|{n} trong {m} đã thu thập|Đến cờ!|Đường ngắn nhất!|Tất cả các cấp độ đã được hoàn tất!",
    "Nhấn bên cạnh chuột hoặc kéo để di chuyển một bước.|Đi vào tường để di chuyển toàn bộ nhà. Cửa không mở được.|Đậu xe ở một góc đường, rồi đi ra khỏi cửa quay về phía lá cờ.|Kết thúc trong ít nhất các bước để kiếm được một ngôi sao.|Đẩy một bức tường để đến hình vuông chấm. Ra khỏi đây.|Đi lên tường bên phải. Thử|Bấm → Lại nữa và nhìn ra ngoài!|Nhà đã chuyển đi! Nhấn phải lại|Đẩy lên trước, sau đó từ góc trên phải.|Hai cánh cửa! Đặt chúng lên cờ.|Tất cả xếp hàng! Đi tới mũi tên xanh và nhấn {d}|Bước qua cửa {d}",
    "Đưa nhà tới nơi trước khi anh đi.|Đẩy cái hộp màu xanh trên bánh xe để làm chỗ.|Đẩy cái hộp xanh lên tấm thảm sao để mở cổng.|Một đẩy trượt qua băng cho đến khi cỏ hoặc một trở ngại.|Cùng nhà lấy pho mát trước khi đi.|Khóa rồi. Đi qua mọi chìa khóa.|Đi lấy pho mát với nhà trước đi.|Có chìa khóa rồi!|Pho mát đã được đóng gói!|Mở cửa ra!",
    "Đi quanh tủ quần áo.|Không có chỗ sau ngực. Đẩy từ phía khác.|Cửa không di chuyển. Thử một góc đi.|Đó là rìa của bản đồ.|Đậu bên cạnh lá cờ. Đi ra khỏi cửa.|Mở cổng với cái hộp xanh trên tấm thảm sao.|Một tảng đá chặn đường. Đẩy một bức tường khác.|Ngõ cụt. Nhấn vào Go back để quay lại bước giải quyết cuối cùng.|Đã khởi động lại. Undo khôi phục lại đường đi của bạn.",
    "Đi bộ {d} · {n} còn lại|Đẩy tường {d} · {n} còn lại|Đẩy ngực {d} · {n} còn lại|Bước cuối cùng! Lối ra {d}"
  ]);
  add("tr", [
    "Yürüyen ev|İçeri|Dışarı|Baştan|Nasıl oynanır|Bölümler|Geri al|İpucu|Gizle|Geri dön|Sonuç|Yukarı|Sağ|Aşağı|Sol|Kapat", "Hareket halinde|Altın anahtarları|Tekerlekli|Yıldız halı|Buz üzerinde|Uzun yolculuk|Klasik|Peynir koşu|Oyuna devam et|Tekrar dene|Sonraki bölüm",
    "Harekatlar {n}|Hedef {n}|Rekor {n}|{n} / {m} temizlendi|{m}'ten {n}'si toplandı|Bayrağa!|En kısa yol!|Tüm seviyeler temiz!", "Bir adım ilerlemek için farenin yanındaki düğmeye basın veya kaydır.|Duvara çarpmak bütün kulübeyi harekete geçirir. Kapı hareket etmez.|Çizgili bir kareye park edin, sonra bayrağa bakan kapıdan dışarı çıkın.|Yıldız kazanmak için en az hareketle bitirin.|Duvarları iterek çizgili kareye ulaş. Bayrağa doğru çıkın.|Sağ duvara doğru yürü. Dene|Basın → Tekrar dışarıya bak!|Ev taşındı! Sağa tekrar bas|Önce yukarı, sonra sağ üst köşeden.|İki kapı! Bayrakla sıralayın.|Hepsi sıraya girsin! Yeşil okya doğru yürü ve {d}'ye bas|Kapıya gir {d}",
    "Gitmeden evdeki tüm anahtarları taşı.|Yeşil tekerlekli sandıktan boşluk aç.|Kapıyı açmak için yeşil sandıktan yıldız halıya doğru it.|Bir itme çim veya engellere kadar buz üzerinde kayıyor.|Evden ayrılmadan önce peyniri de topla.|Kilitli. Evdeki her anahtarın üzerine taşın.|Önce peyniri evde topla.|Anahtar aldım!|Peynir paketlenmiş!|Kapıyı açın!",
    "Dolapta dolaş.|Göğüs arkasında yer yok. Başka bir taraftan it.|Kapı hareket etmez. Bir köşeyi dene.|Bu haritanın kenarı.|Bayrağın yanına park et. Kapıdan çık.|Yıldız halı üzerindeki yeşil sandıkla kapıyı aç.|Bir kaya yolunu keser. Başka bir duvara bas.|Çıkmaz yol. Son çözülebilen adıma dönmek için Geri git'i tıklayın.|Yeniden başladı. Geri al, rotanı geri getirir.",
    "Yürü {d} · {n}'ye kadar|Duvarı it {d} · {n}'ye kadar|Göğsünü it {d} · {n}'ye kadar|Son adım! {d}. çıkış"
  ]);
  add("id", [
    "Rumah Berjalan|Di dalam|Diluar|Ulang|Cara bermain|Level|Urung|Tips|Sembunyikan|Kembali|Hasil|Atas|Kanan|Bawah|Kiri|Tutup", "Di jalan|Kunci emas|Beroda|Karpet bintang|Di atas es|Perjalanan panjang|Klasik|Keju lari|Mainkan|Coba lagi|Level berikut",
    "Gerakan {n}|Setidaknya {n}|Terbaik {n}|{n} / {m} dihilangkan|{n} dari {m} dikumpulkan|Di bendera!|Rute terpendek!|Semua tingkatan dibebaskan!",
    "Tap di samping tetikus atau swipe untuk bergerak satu langkah.|Jalankan ke dinding untuk memindahkan seluruh pondok. Pintu tidak akan bergerak.|Parkir di tempat yang ditandai, lalu keluar melalui pintu yang menghadap bendera.|Selesai dalam gerakan yang paling sedikit untuk mendapatkan bintang.|Tolak dinding untuk mencapai kotak yang terpotong. Keluar menuju bendera.|Jalankan ke dinding kanan. Cobalah →|Tekan → lagi dan lihat di luar!|Rumahnya pindah! Tekan kanan lagi →|Dorong ke atas dulu, lalu ke kanan dari sudut atas.|Dua pintu! Jajarkan salah satunya dengan bendera.|Semua berbaris! Jalan ke panah hijau dan tekan {d}|Langkah melalui pintu {d}",
    "Pergi ke rumah dan ambil semua kunci sebelum kau pergi.|Tolak peti hijau di roda untuk membuat ruang.|Tolak peti hijau ke karpet bintang untuk membuka gerbang.|Satu dorongan melewati es sampai rumput atau hambatan.|Kumpulkan keju dengan rumah sebelum pergi, juga.|Terkunci. Pergi ke rumah di setiap kunci.|Ambil keju dengan rumah pertama.|Aku punya kunci!|Keju diisi!|Gerbang terbuka!",
    "Jalan-jalan di lemari.|Tak ada ruang di belakang dada. Tolak dari sisi lain.|Pintu tidak bergerak. Cobalah sudut.|Itu adalah tepi peta.|Parkir di samping bendera. Jalan keluar dari pintu.|Buka gerbang dengan peti hijau di karpet bintang.|Batu menghalangi jalan. Tolak dinding yang berbeda.|Jalan buntu. Tap Go back untuk kembali ke langkah terakhir yang dapat diselesaikan.|Dimulai kembali. Undo memulihkan rute Anda.",
    "Jalankan {d} · {n} untuk pergi|Tolak dinding {d} · {n} untuk pergi|Tolak dada {d} · {n} untuk pergi|Langkah terakhir! Keluar {d}"
  ]);
  add("zh-TW", [
    "推著小屋走|屋內|屋外|重來|怎麼玩|選關|撤回|提示|收起|退回|結果|上|右|下|左|關閉", "會走的家|金鑰匙|滑輪櫃|星星地墊|溜冰場|搬家遠行|出發|乳酪挑戰|繼續玩|再來一次|下一關", "{n} 步|最短 {n}|最佳 {n} 步|已透過 {n} / {m} 關|已收集 {n} / {m}|走到紅旗下啦！|一步也沒多走！|這一路都走完啦！",
    "點小鼠身旁的格子或滑動，走一步。|走到牆邊再頂一下，整座小屋就會動。門口推不動。|把屋子推到虛線框裡，讓小鼠從朝向紅旗的門走出去。|用最短步數過關，摘一顆星。|頂牆推屋到虛線框，再朝紅旗出門。|讓小鼠走到右牆邊，試試 →|再按一次 → 看看屋外！|小屋動了！再頂一下右牆 →|先頂上牆，再到右上角推右牆。|兩扇門，任選一邊對準紅旗。|對準了！走到綠箭頭處，再按 {d}|往門外走一步 {d}",
    "推著小屋收齊鑰匙，再去紅旗。|綠櫃有輪子，推開它就能讓路。|把綠櫃推上星星地墊，屋外的柵欄就會開啟。|小屋會在冰上滑到草地或障礙前，只算一步。|還要用小屋撿到乳酪才能出門。|門還鎖著，讓小屋收齊鑰匙。|別忘了用小屋撿乳酪。|拿到鑰匙啦！|帶上乳酪啦！|柵欄開啟了！", "衣櫃擋住了，從旁邊繞過去。|綠櫃後面沒空位，換一面推。|門口推不動，試試旁邊的牆角。|已經到地圖邊上了。|小屋停在旗子旁，讓小鼠從門裡走。|把綠櫃推上星星地墊，開啟柵欄。|石頭擋路，換個方向頂牆。|這條路走不通了。點「退回」回到有解的那一步。|已重來，點「撤回」可恢復。",
    "小鼠走 {d}　還需 {n} 步|頂牆推屋 {d}　還需 {n} 步|推綠櫃 {d}　還需 {n} 步|出門 {d}　最後一步"
  ]);
  add("ru", [
    "Движущийся домик|Внутри|Вне|Заново|Как играть|Уровни|Отмена|Совет|Скрыть|Вернуться назад|Итог|Вверх|Вправо|Вниз|Влево|Закрыть", "В движении|Золотой ключ|На колёсах|Звёздный ковёр|На льду|Длинная поездка|Классика|Сырная гонка|Играть на|Ещё раз|Дальше",
    "Ходы {n}|Цель {n}|Рекорд {n}|{n}/{m} разминированы|{n} из {m} собранных|К флагу!|Самый короткий путь!|Все уровни очищены!", "Нажмите рядом с мышью или перетащить, чтобы переместиться на один шаг.|Прогулка в стену, чтобы переместить весь коттедж. Двери не двигаются.|Парк в пунктирной квадрате, затем выйти через дверь, обращенной к флагу.|Закончить в наименьшее количество ходов, чтобы заработать звезду.|Нажмите на стену, чтобы достичь пунктирной квадрат. Выход к флагу.|Подойдите к правой стене. Попробуйте →|Пресса → снова и смотрите снаружи!|Дом переехал! Нажмите право снова →|Поднимайтесь сначала, а потом прямо из верхнего угла.|Две двери! Выравнивайте их с флагом.|Все в ряд! Перейдите к зеленой стрелке и нажмите {d}|Шаг через дверь {d}",
    "Перед отъездом переместите дом на каждый ключ.|Нажмите зеленый сундук на колесах, чтобы сделать место.|Нажмите зеленый сундук на звездный коврик, чтобы открыть ворота.|Один толчок скользит по льду до травы или препятствия.|Соберите сыр с дома перед уходом, тоже.|Заперто. Переместите дом через каждый ключ.|Возьмите сыр с домом первым.|У меня есть ключ!|Сыр упакован!|Откройте ворота!",
    "Пройдитесь по шкафу.|Нет места за грудью. Нажмите с другой стороны.|Двери не двигаются. Попробуй угловой.|Это край карты.|Парк рядом с флагом. Выйдите через дверь.|Откройте ворота с зеленым сундук на звездном ковре.|Камень блокирует путь. Натолкнитесь на другую стену.|Тупик. Нажмите кнопку Назад, чтобы вернуться к последнему решаемому шагу.|Перезагрузился. Отмена восстанавливает маршрут.",
    "Ходьба {d} · {n} еще не отправлены|Толкать стену {d} · {n} еще не отправлены|Грудь {d} · {n} еще не отправлены|Последний шаг! Выход {d}"
  ]);
  add("it", [
    "Casetta in viaggio|Dentro|Fuori|Riavvia|Come si gioca|Livelli|Annulla|Aiuto|Nascondi|Vai indietro|Risultato|Su|Destra|Giù|Sinistra|Chiudi", "In movimento|Le chiavi d'oro|Su ruote|Tappeto a stelle|Sul ghiaccio|Lungo viaggio|Classico|La sfida del formaggio|Gioca su|Riprova|Livello dopo",
    "Si muove {n}|Obiettivo {n}|Record {n}|{n} / {m} cancellati|{n} di {m} raccolti|Alla bandiera!|Il percorso più breve!|Tutti i livelli cancellati!",
    "Toccare accanto al mouse o scorrere per spostarsi di un passo.|Camminare in un muro per spostare l'intero cottage. Le porte non si muoveranno.|Parcheggia in un quadrato tratteggiato, poi esci dalla porta di fronte alla bandiera.|Finire nel minor numero di mosse per guadagnare una stella.|Spingere un muro per raggiungere il quadrato tratteggiato. Uscire verso la bandiera.|Cammina fino al muro di destra. Prova →|Stampa → Di nuovo e guardare fuori!|La casa si è spostata! Spingere di nuovo a destra →|Spingi prima verso l'alto, poi a destra dall'angolo superiore.|Due porte! Allineare entrambi con la bandiera.|Tutti allineati! Cammina fino alla freccia verde e premi {d}|Passo attraverso la porta {d}",
    "Spostare la casa su ogni chiave prima di partire.|Spingere il forziere verde su ruote per fare spazio.|Spingete il forziere verde sul tappeto a stelle per aprire il cancello.|Una spinta scivola sul ghiaccio fino all'erba o un ostacolo.|Raccogliere il formaggio con la casa prima di partire, anche.|Chiuso. Spostare la casa su ogni chiave.|Raccogliere il formaggio con la casa prima.|Ho una chiave!|Formaggio confezionato!|Cancello aperto!",
    "Cammina intorno all'armadio.|Nessun spazio dietro il petto. Spingi da un altro lato.|Le porte non si muovono. Prova invece un angolo.|Questo è il bordo della mappa.|Parcheggiare accanto alla bandiera. Uscite dalla porta.|Aprite il cancello con il forziere verde sul tappeto a stelle.|Una roccia blocca la strada. Spingere un muro diverso.|Vicolo cieco. Toccare Indietro per tornare all'ultimo passaggio risolvibile.|Riavviato. Annulla ripristina il percorso.",
    "Passeggiata {d} · {n} da andare|Spingere il muro {d} · {n} da andare|Spingere il petto {d} · {n} da andare|Ultimo passo! Uscita {d}"
  ]);
  BooplandI18n.register('walking-cottage',messages);
})();