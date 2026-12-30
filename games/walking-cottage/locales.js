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
    "Đẩy căn nhà|Trong nhà|Ngoài nhà|Chơi lại|Cách chơi|Chọn màn|Hoàn tác|Gợi ý|Ẩn|Lùi lại|Kết quả|Lên|Phải|Xuống|Trái|Đóng", "Nhà biết đi|Chìa khóa vàng|Tủ có bánh xe|Thảm ngôi sao|Sân băng|Chuyến đi xa|Thường|Săn phô mai|Chơi tiếp|Thử lại|Màn tiếp",
    "{n} bước|Tối ưu {n}|Kỷ lục {n}|Đã qua {n}/{m} màn|Đã nhặt {n}/{m}|Đến cờ đỏ rồi!|Không thừa một bước!|Đã qua mọi màn!",
    "Chạm vào ô cạnh chuột hoặc vuốt để đi một bước.|Đến sát tường rồi đẩy tiếp để di chuyển cả nhà. Không thể đẩy cửa.|Đẩy nhà vào ô nét đứt rồi cho chuột ra bằng cửa hướng về cờ đỏ.|Qua màn với ít bước nhất để nhận sao.|Đẩy nhà vào ô nét đứt rồi ra cửa hướng về cờ.|Đưa chuột đến tường bên phải. Thử →|Nhấn → lần nữa và nhìn ra ngoài!|Nhà nhúc nhích rồi! Đẩy tường phải nữa →|Đẩy tường trên, rồi đến góc trên phải và đẩy sang phải.|Có hai cửa. Căn một cửa bất kỳ với cờ đỏ.|Khớp rồi! Đến mũi tên xanh rồi nhấn {d}|Bước ra cửa {d}",
    "Đẩy nhà qua hết chìa khóa rồi đến cờ đỏ.|Đẩy tủ xanh có bánh xe để mở lối.|Đẩy tủ xanh lên thảm sao để mở rào bên ngoài.|Trên băng, nhà trượt đến cỏ hoặc vật cản, chỉ tính một bước.|Trước khi ra, nhớ đẩy nhà lấy cả phô mai.|Cửa khóa. Đẩy nhà qua hết chìa khóa.|Nhớ đẩy nhà lấy phô mai.|Lấy được chìa khóa!|Có phô mai rồi!|Rào mở rồi!",
    "Tủ áo chắn lối. Đi vòng qua nhé.|Sau tủ hết chỗ. Đẩy từ phía khác.|Không đẩy được cửa. Thử góc tường bên cạnh.|Đến mép bản đồ rồi.|Dừng nhà cạnh cờ rồi cho chuột ra cửa.|Đẩy tủ xanh lên thảm sao để mở rào.|Đá chắn lối. Đẩy tường theo hướng khác.|Ngõ cụt. Chọn «Lùi lại» để về bước còn lối đi.|Đã chơi lại. Chọn «Hoàn tác» để khôi phục.",
    "Đi {d} · Còn {n} bước|Đẩy nhà {d} · Còn {n} bước|Đẩy tủ xanh {d} · Còn {n} bước|Ra cửa {d} · Bước cuối"
  ]);
  add("tr", [
    "Yürüyen ev|İçeri|Dışarı|Baştan|Nasıl oynanır|Bölümler|Geri al|İpucu|Gizle|Geri dön|Sonuç|Yukarı|Sağ|Aşağı|Sol|Kapat", "Yürüyen ev|Altın anahtarlar|Tekerlekli dolap|Yıldızlı halı|Buz pisti|Uzun yolculuk|Klasik|Peynir avı|Devam et|Tekrar dene|Sonraki bölüm",
    "{n} hamle|En az {n}|Rekor {n}|Geçilen bölüm {n}/{m}|Toplanan {n}/{m}|Bayrağa ulaştın!|Tek bir fazla hamle yok!|Tüm bölümleri geçtin!", "Bir adım için farenin yanındaki kareye dokun veya kaydır.|Duvara dayanıp bir kez daha it, bütün ev hareket etsin. Kapıdan itemezsin.|Evi kesik çizgili kareye it. Fareyi kırmızı bayrağa bakan kapıdan çıkar.|En az hamleyle bitirip yıldız kazan.|Evi kesik çizgili kareye it ve bayrağa doğru çık.|Fareyi sağ duvara götür. Dene →|Tekrar → tuşuna bas ve dışarı bak!|Ev ilerledi! Sağ duvarı bir daha it →|Önce üst duvarı it, sonra sağ üst köşeden sağa it.|İki kapıdan birini bayrakla hizala.|Tam hizalı! Yeşil oka git ve {d} tuşuna bas|Kapıdan çık {d}",
    "Evi tüm anahtarların üzerinden geçir, sonra bayrağa git.|Yol açmak için tekerlekli yeşil dolabı it.|Dış kapıyı açmak için yeşil dolabı yıldızlı halıya it.|Ev buzda çime veya engele kadar kayar. Tek hamle sayılır.|Çıkmadan önce evle peyniri de al.|Kilitli. Evle tüm anahtarları topla.|Evle peyniri almayı unutma.|Anahtarı aldın!|Peyniri aldın!|Geçit açıldı!",
    "Dolap yolu kapatıyor. Çevresinden dolaş.|Dolabın arkası dolu. Başka yönden it.|Kapıdan itemezsin. Yanındaki köşeyi dene.|Haritanın kenarındasın.|Evi bayrağın yanına getir, fareyi kapıdan çıkar.|Yeşil dolabı yıldızlı halıya it, geçit açılsın.|Kaya yolu kapatıyor. Başka yöne it.|Çıkmaz. Çözümü olan adıma dönmek için «Geri dön»e dokun.|Baştan başladın. Eski yol için «Geri al»a dokun.",
    "Yürü {d} · Kalan {n} hamle|Evi it {d} · Kalan {n} hamle|Dolabı it {d} · Kalan {n} hamle|Çık {d} · Son hamle"
  ]);
  add("id", [
    "Rumah Berjalan|Di dalam|Di luar|Ulang|Cara bermain|Level|Urungkan|Petunjuk|Tutup|Mundur|Hasil|Atas|Kanan|Bawah|Kiri|Tutup", "Rumah berjalan|Kunci emas|Lemari beroda|Karpet bintang|Arena es|Perjalanan panjang|Biasa|Berburu keju|Lanjutkan|Coba lagi|Level berikut",
    "{n} langkah|Min. {n}|Terbaik {n}|Level tuntas {n}/{m}|Terkumpul {n}/{m}|Sampai di bendera!|Tak ada langkah sia-sia!|Semua level tuntas!",
    "Ketuk petak di sebelah tikus atau usap untuk maju satu langkah.|Dekati dinding lalu dorong lagi untuk memindahkan seluruh rumah. Pintu tak bisa didorong.|Dorong rumah ke kotak bergaris putus-putus, lalu keluarkan tikus lewat pintu yang menghadap bendera merah.|Selesaikan dengan langkah paling sedikit untuk mendapat bintang.|Dorong rumah ke kotak putus-putus lalu keluar ke arah bendera.|Bawa tikus ke dinding kanan. Coba →|Tekan → lagi dan lihat ke luar!|Rumah bergeser! Dorong lagi ke kanan →|Dorong dinding atas, lalu dorong ke kanan dari pojok kanan atas.|Sejajarkan salah satu pintu dengan bendera.|Sudah sejajar! Ke panah hijau lalu tekan {d}|Keluar lewat pintu {d}",
    "Geser rumah melewati semua kunci sebelum ke bendera.|Dorong lemari hijau beroda agar jalan terbuka.|Dorong lemari hijau ke karpet bintang agar pagar terbuka.|Rumah meluncur di es hingga rumput atau rintangan. Tetap satu langkah.|Ambil juga keju dengan rumah sebelum keluar.|Terkunci. Ambil semua kunci dengan rumah.|Jangan lupa ambil keju dengan rumah.|Kunci didapat!|Keju didapat!|Pagar terbuka!",
    "Lemari menghalangi jalan. Coba memutar.|Tak ada ruang di belakang lemari. Dorong dari sisi lain.|Pintu tak bisa didorong. Coba sudut dinding.|Sudah di tepi peta.|Berhenti di samping bendera. Arahkan tikus keluar pintu.|Dorong lemari hijau ke karpet bintang untuk membuka pagar.|Ada batu. Dorong dinding ke arah lain.|Buntu. Ketuk «Mundur» untuk kembali ke langkah yang masih bisa diselesaikan.|Dimulai ulang. Ketuk «Urungkan» untuk memulihkan rute.",
    "Jalan {d} · Sisa {n} langkah|Dorong rumah {d} · Sisa {n} langkah|Dorong lemari {d} · Sisa {n} langkah|Keluar {d} · Langkah terakhir"
  ]);
  add("zh-TW", [
    "推著小屋走|屋內|屋外|重來|怎麼玩|選關|撤回|提示|收起|退回|結果|上|右|下|左|關閉", "會走的家|金鑰匙|滑輪櫃|星星地墊|溜冰場|搬家遠行|出發|乳酪挑戰|繼續玩|再來一次|下一關", "{n} 步|最短 {n}|最佳 {n} 步|已透過 {n} / {m} 關|已收集 {n} / {m}|走到紅旗下啦！|一步也沒多走！|這一路都走完啦！",
    "點小鼠身旁的格子或滑動，走一步。|走到牆邊再頂一下，整座小屋就會動。門口推不動。|把屋子推到虛線框裡，讓小鼠從朝向紅旗的門走出去。|用最短步數過關，摘一顆星。|頂牆推屋到虛線框，再朝紅旗出門。|讓小鼠走到右牆邊，試試 →|再按一次 → 看看屋外！|小屋動了！再頂一下右牆 →|先頂上牆，再到右上角推右牆。|兩扇門，任選一邊對準紅旗。|對準了！走到綠箭頭處，再按 {d}|往門外走一步 {d}",
    "推著小屋收齊鑰匙，再去紅旗。|綠櫃有輪子，推開它就能讓路。|把綠櫃推上星星地墊，屋外的柵欄就會開啟。|小屋會在冰上滑到草地或障礙前，只算一步。|還要用小屋撿到乳酪才能出門。|門還鎖著，讓小屋收齊鑰匙。|別忘了用小屋撿乳酪。|拿到鑰匙啦！|帶上乳酪啦！|柵欄開啟了！", "衣櫃擋住了，從旁邊繞過去。|綠櫃後面沒空位，換一面推。|門口推不動，試試旁邊的牆角。|已經到地圖邊上了。|小屋停在旗子旁，讓小鼠從門裡走。|把綠櫃推上星星地墊，開啟柵欄。|石頭擋路，換個方向頂牆。|這條路走不通了。點「退回」回到有解的那一步。|已重來，點「撤回」可恢復。",
    "小鼠走 {d}　還需 {n} 步|頂牆推屋 {d}　還需 {n} 步|推綠櫃 {d}　還需 {n} 步|出門 {d}　最後一步"
  ]);
  add("ru", [
    "Домик на ходу|Внутри|Снаружи|Заново|Как играть|Уровни|Отмена|Подсказка|Скрыть|Отступить|Итог|Вверх|Вправо|Вниз|Влево|Закрыть", "Домик на ходу|Золотые ключи|Шкаф на колёсах|Коврик со звездой|Каток|Дальний путь|Классика|За сыром|Продолжить|Ещё раз|Дальше",
    "Ходов {n}|Мин. {n}|Рекорд {n}|Пройдено {n}/{m}|Собрано {n}/{m}|У флага!|Ни хода лишнего!|Все уровни пройдены!", "Нажми на клетку рядом с мышонком или проведи пальцем, чтобы сделать шаг.|Подойди вплотную к стене и толкни её, чтобы сдвинуть весь дом. Дверь не толкается.|Передвинь дом в пунктирный квадрат и выведи мышонка через дверь напротив красного флага.|Пройди уровень за минимум ходов и получи звезду.|Сдвинь дом в пунктирный квадрат и выйди к флагу.|Подведи мышонка к правой стене. Нажми →|Снова нажми → и посмотри наружу!|Дом поехал! Ещё раз толкни вправо →|Толкни верхнюю стену, затем правую из верхнего правого угла.|Совмести любую из двух дверей с флагом.|На месте! Иди к зелёной стрелке и нажми {d}|Выйди через дверь {d}",
    "Собери домиком все ключи и двигайся к флагу.|Освободи путь, сдвинув зелёный шкаф на колёсах.|Задвинь зелёный шкаф на коврик со звездой, чтобы открыть ворота.|Дом скользит по льду до травы или преграды за один ход.|Перед выходом собери домиком ещё и сыр.|Заперто. Собери домиком все ключи.|Не забудь подобрать сыр домиком.|Ключ найден!|Сыр собран!|Ворота открыты!",
    "Обойди платяной шкаф.|За шкафом нет места. Толкни с другой стороны.|Дверь не толкается. Попробуй угол рядом.|Это край карты.|Останови дом у флага и выведи мышонка через дверь.|Поставь зелёный шкаф на коврик со звездой, чтобы открыть ворота.|Мешает камень. Толкни другую стену.|Тупик. Нажми «Отступить», чтобы вернуться к ходу, где ещё есть решение.|Сначала. «Отмена» вернёт твой маршрут.",
    "Шаг {d} · Осталось ходов {n}|Толкни стену {d} · Осталось ходов {n}|Толкни шкаф {d} · Осталось ходов {n}|Выход {d} · Последний шаг"
  ]);
  add("it", [
    "Casetta in viaggio|Dentro|Fuori|Riavvia|Come si gioca|Livelli|Annulla|Indizio|Nascondi|Indietro|Risultato|Su|Destra|Giù|Sinistra|Chiudi", "Casa in movimento|Chiavi d’oro|Armadio a rotelle|Tappeto stellato|Pista di ghiaccio|Lungo viaggio|Classica|Caccia al formaggio|Continua|Riprova|Avanti",
    "Mosse {n}|Min. {n}|Record {n}|Livelli superati {n}/{m}|Raccolti {n}/{m}|Bandiera raggiunta!|Neanche una mossa in più!|Tutti i livelli superati!",
    "Tocca una casella accanto al topolino o scorri per fare un passo.|Avvicinati alla parete e spingi ancora per muovere tutta la casa. Non puoi spingere le porte.|Sposta la casa nel riquadro tratteggiato e fai uscire il topolino dalla porta rivolta verso la bandiera rossa.|Completa il livello nel minor numero di mosse per ottenere una stella.|Sposta la casa nel riquadro tratteggiato ed esci verso la bandiera.|Vai alla parete destra con il topolino. Prova →|Premi ancora → e guarda fuori!|Si è mossa! Spingi ancora a destra →|Spingi in alto, poi dall’angolo in alto a destra spingi a destra.|Allinea una delle due porte alla bandiera.|Ci siamo! Vai alla freccia verde e premi {d}|Esci dalla porta {d}",
    "Passa con la casa su tutte le chiavi, poi vai alla bandiera.|Sposta l’armadio verde a rotelle per liberare il passaggio.|Spingi l’armadio verde sul tappeto stellato per aprire il cancello.|Sul ghiaccio la casa scivola fino all’erba o a un ostacolo in una mossa.|Prima di uscire, raccogli con la casa anche il formaggio.|Porta chiusa. Raccogli tutte le chiavi con la casa.|Ricorda di prendere il formaggio con la casa.|Chiave raccolta!|Formaggio preso!|Cancello aperto!",
    "Gira intorno all’armadio.|Non c’è spazio dietro l’armadio. Spingi da un altro lato.|La porta non si sposta. Prova dall’angolo accanto.|Sei al bordo della mappa.|Ferma la casa accanto alla bandiera e fai uscire il topolino.|Apri il cancello spingendo l’armadio verde sul tappeto stellato.|Una roccia ti blocca. Spingi in un’altra direzione.|Vicolo cieco. Tocca «Indietro» per tornare all’ultima mossa risolvibile.|Ricomincia da qui. «Annulla» ripristina il percorso.",
    "Vai {d} · Mosse rimaste {n}|Spingi il muro {d} · Mosse rimaste {n}|Spingi l’armadio {d} · Mosse rimaste {n}|Esci {d} · Ultima mossa"
  ]);
  const iceFloor={
    skid: ["冰屋","Ice floor","氷の床","얼음 바닥","Sol gelé","Eisboden","Hielo","Gelo","Sàn băng","Buz","Lantai es","冰屋","Лёд","Ghiaccio"],
    skidTip: ["每次推房子，小鼠都会反向滑到墙或柜子前。","Push the house and the mouse slides back to a wall or cupboard.","家を押すと、ネズミは壁か棚まで後ろに滑るよ。","집을 밀면 쥐가 벽이나 장에 닿을 때까지 뒤로 미끄러져요.","En poussant la maison, la souris recule en glissant jusqu’au mur ou au meuble.","Beim Schieben rutscht die Maus bis zur Wand oder zum Schrank zurück.","Al empujar la casa, el ratón se desliza hacia atrás hasta la pared o el armario.","Ao empurrar a casa, o rato desliza para trás até a parede ou o armário.","Đẩy nhà, chuột trượt lùi đến tường hoặc tủ.","Evi itince fare duvara ya da dolaba kadar geri kayar.","Saat mendorong rumah, tikus meluncur mundur hingga tembok atau lemari.","每次推房子，小鼠都會反向滑到牆或櫃子前。","Толкнув дом, мышка скользит назад до стены или шкафа.","Se spingi la casa, il topo scivola indietro fino al muro o all’armadio."],
  };
  ["zh-CN","en","ja","ko","fr","de","es","pt-BR","vi","tr","id","zh-TW","ru","it"].forEach((code,i)=>{
    for(const [key,line] of Object.entries(iceFloor))messages[code][key]=line[i];
  });
  BooplandI18n.register('walking-cottage',messages);
})();