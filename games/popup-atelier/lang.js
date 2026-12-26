(function(){
  const keys=[
    'title levels album help close soundOn soundOff board view scrub free resume tray test open pause flip clip remove undo reset hint paper add palette',
    'tower mill apple house light ship whale buoy pagoda shop cat lamp balloon dome moon cloud',
    'theme0 theme1 theme2 theme3',
    Array.from({length:20},(_,i)=>'l'+i).join(' '),
    'fixed front rear need move turn attach detach ready mismatch missing',
    'edge page bump testing paused begin intro intro2 intro3 intro4 intro5 stamp place',
    'progress won saved last again next edit albumInfo empty volatile',
    'how how2 how3 how4 keys'
  ].join(' ').split(' ');
  const messages={};
  function add(code,lines){
    const vals=lines.trim().split(/\||\r?\n/);
    if(keys.length!==vals.length)throw Error(code+' '+keys.length+' / '+vals.length);
    messages[code]=Object.fromEntries(keys.map((key,i)=>[key,vals[i]]));
  }
  add('zh-CN',`
立体书工坊|选关|作品册|玩法|关闭|开启音效|关闭音效|立体书。点纸景选中，再点一次翻转折向|切换俯视|拖动书页慢放|自由搭建|返回关卡|纸景|试合书|展开修改|暂停|反转折向|快折扣|移除|撤销|重来|提示|更换纸色|添加纸景|挑一件纸景
钟楼|风车|苹果树|小屋|灯塔|帆船|鲸鱼|浮标|宝塔|小摊|招财猫|灯笼|气球|天文台|月亮|云朵
风车镇|鲸鱼湾|花灯夜市|云上星空
第一阵风|别露出书边|给树让路|隔页相遇|金色快折扣|鲸鱼出海|礁石上的光|远航日|并行航道|满载归港|灯火初上|塔下小摊|猫的巡游|长街夜宴|最后一盏灯|追云去|穿过星门|月下观测|空中来客|一书万象
铆钉已固定，选带箭头的纸景。|向前折|向后折|这里要放{a}。|把{a}移到金圈，可拖动换位。|反转{a}的折向。|把快折扣挂在{a}上。|取下{a}的快折扣。|试着合书，让全部纸景平安收起。|图样不符，拖动纸景换位。|先把所有纸景装好。
{a}伸出书边了，反转折向或换位。|{a}顶到对页了，试试快折扣或换位。|{a}撞上{b}了，改折向或换位。|正在试合，可拖动滑杆慢放。|拖动滑杆看折痕，展开后可调整。|点 ＋ 挑纸景，再点书上的圆位。|风车已选中。点右页虚线圈装上，再试合书。|风车会伸出书边。点「反转折向」再试合书。|合书看看哪里卡住了，再让小屋向外折。|两页会在书脊相遇。让苹果树和钟楼反向折。|给风车装上快折扣，让它先躺下。|已选{a}，点相同图样的圆位。|已选{a}，点 ＋ 圆位，再试合书。
已完成 {x} / 20|合得刚刚好！|作品已收入作品册。|终章完成！去作品册翻翻做过的书吧。|再做一次|下一关|继续编辑|点作品重新展开。保留每关最近的成品和最近 24 件自由作品。|成功合书后，作品会收藏在这里。|本次进度仅保存在当前页面。
把纸景放到同图圆位，＋ 可放任意纸景。全装好再试合书，不能相撞或伸出页边。|点纸景选中，再点一次反转箭头。拖到别的圆位可以交换。圆铆钉不能动。|快折扣让一件纸景先倒下。选另一件再扣就能转移。拖动滑杆慢看两页怎样合拢。|拖空白转动视角，点眼睛俯视。选关里能自由搭建。|数字键选纸景，方向键移位，F 反转，C 快折扣，Z 撤销，空格试合。
`);
  add('en',`
Pop-up Atelier|Levels|Album|How to play|Close|Sound on|Mute|Pop-up book. Tap to select, tap again to reverse the fold|Toggle overhead view|Scrub through the fold|Free build|Back to puzzles|Cutouts|Test fold|Reopen|Pause|Flip fold|Fast clip|Remove|Undo|Restart|Hint|Change paper|Add a cutout|Pick a cutout
Clock tower|Windmill|Apple tree|Cottage|Lighthouse|Sailboat|Whale|Buoy|Pagoda|Stall|Lucky cat|Lantern|Balloon|Observatory|Moon|Cloud
Windmill Hill|Whale Bay|Lantern Market|Starlit Sky
First breeze|Over the edge|Room for the tree|Across the spine|The gold clip|Setting sail|Beacon on the reef|Long voyage|Twin channels|Full harbor|First lights|Pagoda lane|Cat parade|Night feast|Last lantern|Cloud chase|Star gate|Moon watch|Flying guests|One little world
Pinned in place. Pick a piece with an arrow.|Fold forward|Fold back|This spot needs {a}.|Move {a} to the gold ring. Drag to swap.|Reverse the fold on {a}.|Put the fast clip on {a}.|Remove the clip from {a}.|Test the fold. Every piece must fit inside.|Match the patterns. Drag to swap.|Place every piece first.
{a} sticks out. Flip it or move it.|{a} hits the opposite page. Try a clip or move it.|{a} hits {b}. Flip a fold or swap places.|Folding… Drag the slider to slow down.|Slide to inspect. Reopen to edit.|Tap + to pick a piece, then tap a spot.|Windmill selected. Tap the dotted ring on the right, then test.|The mill sticks out. Tap Flip fold, then test.|Test the fold, then fold the cottage outwards.|Fold the tree and tower in opposite directions.|Clip the mill so it folds early.|{a} selected. Tap its matching ring.|{a} selected. Tap a + spot, then test.
{x} / 20 complete|A perfect fit!|Saved in your album.|Final page complete! Browse your album.|Replay|Next|Keep editing|Tap to reopen. Keeps one book per level and the latest 24 free builds.|Close a book successfully to keep it here.|Progress lasts only on this page.
Match cutouts to rings. A + accepts any piece. Place them all, then close the book without collisions or overhangs.|Tap to select, tap again to reverse the arrow. Drag to swap. Round pins stay fixed.|One fast clip makes a piece fold early. Clip another to transfer it. Drag the slider to inspect the fold.|Drag empty space to rotate. Tap the eye for a top view. Free build is in Levels.|Number keys select, arrows move, F flips, C clips, Z undoes, Space tests.
`);

  add('ja',`
とびだす絵本工房|ステージ|作品集|遊び方|閉じる|音を出す|消音|とびだす絵本。タップで選び、もう一度で折る向きを変更|真上から見る|本の開き具合|自由制作|ステージへ|紙のパーツ|閉じてみる|開いて直す|一時停止|向きを反転|早折りピン|外す|元に戻す|やり直す|ヒント|紙を変える|パーツを追加|パーツを選ぶ
時計塔|風車|りんごの木|小屋|灯台|帆船|クジラ|ブイ|五重塔|屋台|招き猫|提灯|気球|天文台|月|雲
風車の町|クジラ湾|提灯の夜市|雲の上の星空
最初の風|はみ出し注意|木に道を|背をこえて|金色のピン|出航|岩礁の灯|大航海|二つの航路|にぎやかな港|灯火|塔の下の屋台|猫の行進|夜の宴|最後の提灯|雲を追って|星の門|お月見|空の来客|一冊の世界
固定されています。矢印のあるパーツを選んでね。|手前に折る|奥に折る|ここには{a}を置こう。|{a}を金の輪へ。ドラッグで入れ替え。|{a}の折る向きを逆にしよう。|{a}に早折りピンを付けよう。|{a}のピンを外そう。|本を閉じて全部収まるか試そう。|絵が違うよ。ドラッグで入れ替えよう。|まず全部のパーツを置こう。
{a}がはみ出したよ。向きか位置を変えよう。|{a}が反対のページに当たったよ。早折りか移動を試そう。|{a}が{b}に衝突。向きか位置を変えよう。|閉じています。つまみでゆっくり確認。|つまみで動かし、開いて直そう。|＋ でパーツを選んで、本の丸をタップ。|風車を選択中。右の点線の輪をタップして本を閉じよう。|風車がはみ出すよ。「向きを反転」して閉じよう。|閉じて当たる所を確認。小屋を手前に折ろう。|木と時計塔を逆向きに折ろう。|風車に早折りピンを付けて先に倒そう。|{a}を選択中。同じ絵の輪をタップ。|{a}を選択中。＋ の丸をタップして閉じよう。
完成 {x} / 20|ぴったり！|作品集に収めました。|最終章クリア！作品集を見てみよう。|もう一度|次へ|制作を続ける|タップで再編集。各ステージの最新作と自由制作の最新24冊を保存します。|本をうまく閉じると作品がここに並びます。|このページを開いている間のみ保存。
同じ絵の丸に置こう。＋ には何でも置けるよ。全部置いたら、ぶつけずにはみ出さずに閉じよう。|タップで選び、再タップで折る向きを反転。ドラッグで交換。丸い鋲は動かせないよ。|早折りピンを付けると先に倒れるよ。別のパーツに付け替えもできるよ。つまみでゆっくり確認しよう。|余白をドラッグして回転。目のマークで真上から見るよ。ステージ一覧から自由制作へ。|数字で選び、矢印で移動。F で反転、C でピン、Z で元に戻し、スペースで閉じる。
`);
  add('ko',`
팝업북 공방|단계|작품집|게임 방법|닫기|소리 켜기|소리 끄기|팝업북. 눌러 선택하고 다시 눌러 접는 방향 바꾸기|위에서 보기|책 여닫기|자유 제작|퍼즐로|종이 모형|책 닫기|펴서 수정|일시 정지|방향 바꾸기|빠른 클립|제거|실행 취소|다시 시작|힌트|종이 바꾸기|모형 추가|모형 고르기
시계탑|풍차|사과나무|오두막|등대|돛단배|고래|부표|탑|가판대|복고양이|등불|열기구|천문대|달|구름
풍차 마을|고래 만|등불 야시장|구름 위 별빛
첫 바람|책 밖으로|나무를 비켜서|책등 너머|금빛 클립|출항|암초의 불빛|긴 항해|두 항로|가득 찬 항구|첫 불빛|탑 아래 가게|고양이 행진|밤의 잔치|마지막 등불|구름 따라|별의 문|달 관측|하늘 손님|한 권의 세상
고정되어 있어요. 화살표가 있는 모형을 골라요.|앞으로 접기|뒤로 접기|여기엔 {a} 모형이 필요해요.|{a} 모형을 금빛 원으로 끌어 자리를 바꿔요.|{a} 모형의 방향을 바꿔요.|{a} 모형에 빠른 클립을 달아요.|{a} 모형에서 클립을 빼요.|책을 닫아 모두 들어가는지 확인해요.|그림이 달라요. 끌어서 바꿔요.|모형을 모두 놓아 주세요.
{a} 모형이 튀어나와요. 방향이나 위치를 바꿔요.|{a} 모형이 맞은편에 닿아요. 클립을 달거나 옮겨요.|{a} 모형과 {b} 모형이 부딪혀요. 방향이나 위치를 바꿔요.|책을 닫는 중이에요. 슬라이더로 살펴봐요.|슬라이더로 살피고 펼쳐서 수정해요.|＋ 로 모형을 골라 원을 눌러요.|풍차를 골랐어요. 오른쪽 점선 원을 누르고 책을 닫아요.|풍차가 튀어나와요. 방향을 바꾸고 책을 닫아요.|어디서 걸리는지 살펴보고 오두막을 앞으로 접어요.|나무와 시계탑을 반대 방향으로 접어요.|풍차에 빠른 클립을 달아 먼저 접어요.|{a} 선택 중. 같은 그림의 원을 눌러요.|{a} 선택 중. ＋ 원을 누르고 책을 닫아요.
완성 {x} / 20|딱 맞아요!|작품집에 담았어요.|마지막 장 완성! 작품집을 살펴봐요.|다시 하기|다음|계속 편집|눌러서 다시 열어요. 단계별 최근 작품과 자유 제작 최근 24권이 남아요.|책을 잘 닫으면 이곳에 보관돼요.|현재 페이지에서만 저장돼요.
그림에 맞게 모형을 놓아요. ＋ 에는 무엇이든 놓을 수 있어요. 모형끼리 부딪히거나 밖으로 나오지 않게 닫아요.|눌러 선택하고 다시 눌러 방향을 바꿔요. 끌면 자리를 바꿔요. 둥근 핀은 고정이에요.|빠른 클립을 달면 먼저 접혀요. 다른 모형으로 옮길 수 있어요. 슬라이더로 천천히 살펴봐요.|빈 곳을 끌어 돌려요. 눈을 눌러 위에서 봐요. 단계 메뉴에서 자유 제작을 시작해요.|숫자로 선택, 방향키로 이동, F 반전, C 클립, Z 취소, 스페이스로 책 닫기.
`);
  add('fr',`
Atelier pop-up|Niveaux|Album|Règles|Fermer|Activer le son|Couper le son|Livre animé. Touchez une fois pour choisir, deux fois pour inverser le pli|Vue de dessus|Contrôler le pliage|Création libre|Retour aux défis|Découpages|Fermer le livre|Rouvrir|Pause|Inverser|Pince rapide|Retirer|Annuler|Recommencer|Indice|Changer le papier|Ajouter une pièce|Choisir une pièce
Beffroi|Moulin|Pommier|Maison|Phare|Voilier|Baleine|Bouée|Pagode|Étal|Chat porte-bonheur|Lanterne|Montgolfière|Observatoire|Lune|Nuage
Les moulins|Baie des baleines|Marché nocturne|Ciel étoilé
Première brise|Au bord|Sous le pommier|Face à face|Pince dorée|En mer|Feu du récif|Traversée|Deux voies|Port animé|Premiers feux|Sous la tour|Fête des chats|Festin du soir|Dernière lueur|Les nuages|Porte céleste|Clair de lune|Visite aérienne|Un petit monde
Pièce fixe. Choisissez une flèche.|Pli vers l’avant|Pli vers l’arrière|Pièce attendue ici · {a}|{a} → anneau doré. Glissez pour échanger.|Inversez le pli de la pièce « {a} ».|Mettez la pince sur « {a} ».|Retirez la pince de « {a} ».|Fermez le livre. Tout doit tenir dedans.|Faites glisser pour associer les motifs.|Placez d’abord toutes les pièces.
{a} dépasse. Inversez ou déplacez la pièce.|{a} touche la page opposée. Déplacez la pièce ou pincez-la.|Choc entre {a} et {b}. Inversez ou échangez.|Pliage en cours. Glissez pour ralentir.|Inspectez avec le curseur. Rouvrez pour modifier.|Touchez + puis une pièce et un cercle.|Moulin choisi. Touchez le cercle à droite puis fermez le livre.|Le moulin dépasse. Touchez Inverser puis fermez.|Testez puis pliez la maison vers vous.|Pliez l’arbre et le beffroi en sens opposés.|Mettez la pince sur le moulin pour le plier en premier.|{a} · Touchez le cercle du même motif.|{a} · Touchez un + puis fermez le livre.
{x} / 20 réussis|Tout tient !|Livre ajouté à l’album.|Dernière page terminée ! Feuilletez votre album.|Rejouer|Suite|Continuer|Touchez pour rouvrir. L’album garde un livre par niveau et les 24 dernières créations libres.|Vos livres fermés avec succès apparaîtront ici.|Sauvegarde limitée à cette page.
Posez chaque pièce sur son motif. Le + accepte tout. Fermez sans que rien ne dépasse ni ne se heurte.|Touchez pour choisir, puis à nouveau pour inverser. Glissez pour échanger. Les rivets ronds sont fixes.|La pince accélère un pli. Posez-la sur une autre pièce pour la transférer. Utilisez le curseur pour examiner les plis.|Glissez sur le fond pour tourner. L’œil donne une vue de dessus. Création libre dans Niveaux.|Chiffres pour choisir, flèches pour déplacer, F pour inverser, C pour la pince, Z pour annuler, espace pour tester.
`);
  add('de',`
Pop-up-Werkstatt|Level|Album|Anleitung|Schließen|Ton an|Ton aus|Pop-up-Buch. Antippen zum Wählen, erneut tippen zum Umklappen|Draufsicht wechseln|Faltung prüfen|Frei gestalten|Zu den Rätseln|Papierfiguren|Zuklappen|Aufklappen|Pause|Umkehren|Schnellclip|Entfernen|Rückgängig|Neustart|Tipp|Papier wechseln|Figur einsetzen|Figur auswählen
Uhrturm|Windmühle|Apfelbaum|Hütte|Leuchtturm|Segelboot|Wal|Boje|Pagode|Stand|Glückskatze|Laterne|Ballon|Sternwarte|Mond|Wolke
Mühlendorf|Walbucht|Laternenmarkt|Sternenhimmel
Erste Brise|Am Rand|Am Apfelbaum|Am Buchrücken|Goldener Clip|Auf See|Licht am Riff|Weite Reise|Zwei Routen|Voller Hafen|Erste Lichter|Unter dem Turm|Katzenparade|Nachtfest|Letztes Licht|Wolkenjagd|Sternentor|Mondnacht|Luftbesuch|Eine kleine Welt
Festgesteckt. Wähle eine Figur mit Pfeil.|Nach vorn|Nach hinten|Hier gehört „{a}“ hin.|Ziehe „{a}“ zum goldenen Ring, um zu tauschen.|Kehre den Falz von „{a}“ um.|Befestige den Clip an „{a}“.|Entferne den Clip von „{a}“.|Klappe das Buch zu. Alles muss hineinpassen.|Ziehe die Figuren auf passende Motive.|Setze erst alle Figuren ein.
{a} ragt heraus. Drehe oder versetze die Figur.|{a} berührt die Gegenseite. Nutze den Clip oder versetze die Figur.|{a} und {b} stoßen zusammen. Falz ändern oder tauschen.|Faltet sich. Ziehe den Regler zum Prüfen.|Prüfe mit dem Regler. Zum Ändern aufklappen.|Tippe auf +, wähle eine Figur und dann einen Kreis.|Mühle gewählt. Tippe rechts auf den gestrichelten Ring, dann klappe zu.|Die Mühle ragt heraus. Tippe auf Umkehren, dann klappe zu.|Teste den Falz. Klappe die Hütte nach vorn.|Falte Baum und Turm in Gegenrichtungen.|Gib der Mühle den Clip, damit sie zuerst fällt.|{a} gewählt. Tippe auf den passenden Ring.|{a} gewählt. Tippe auf ein + und klappe zu.
{x} / 20 geschafft|Passt genau!|Im Album gespeichert.|Letzte Seite fertig! Schau ins Album.|Nochmal|Weiter|Bearbeiten|Antippen zum Öffnen. Ein Buch je Level und die letzten 24 freien Werke bleiben erhalten.|Hier erscheinen fertig gefaltete Bücher.|Nur auf dieser Seite gespeichert.
Setze alle Figuren auf passende Motive. Auf ein + passt jede Figur. Schließe das Buch ohne Überstand und Zusammenstöße.|Antippen zum Wählen, nochmal tippen zum Umkehren. Ziehen zum Tauschen. Runde Nieten sind fest.|Mit dem Schnellclip fällt eine Figur früher. Gib ihn einer anderen Figur, um ihn zu übertragen. Ziehe den Regler zur Kontrolle.|Ziehe am Rand zum Drehen. Das Auge zeigt die Draufsicht. Freies Gestalten findest du unter Level.|Zahlen wählen, Pfeile bewegen, F kehrt um, C setzt den Clip, Z macht rückgängig, Leertaste testet.
`);
  add('es',`
Taller pop-up|Niveles|Álbum|Cómo jugar|Cerrar|Activar sonido|Silenciar|Libro desplegable. Toca para elegir y otra vez para invertir|Vista superior|Controlar el pliegue|Creación libre|Volver a los niveles|Recortes|Probar cierre|Abrir|Pausa|Invertir|Pinza rápida|Quitar|Deshacer|Reiniciar|Pista|Cambiar papel|Añadir pieza|Elige una pieza
Torre|Molino|Manzano|Casa|Faro|Velero|Ballena|Boya|Pagoda|Puesto|Gato de la suerte|Farol|Globo|Observatorio|Luna|Nube
Los molinos|Bahía de ballenas|Mercado nocturno|Cielo estrellado
Primera brisa|Al borde|El manzano|Cara a cara|Pinza dorada|A navegar|Luz en el mar|Travesía|Dos rutas|Puerto lleno|Primeras luces|Bajo la torre|Desfile felino|Banquete|Última luz|Tras las nubes|Portal estelar|Luna llena|Visitas aéreas|Un pequeño mundo
Pieza fija. Elige una con flecha.|Hacia delante|Hacia atrás|Aquí va la pieza «{a}».|Arrastra «{a}» al aro dorado para intercambiar.|Invierte el pliegue de «{a}».|Pon la pinza en «{a}».|Quita la pinza de «{a}».|Prueba el cierre. Todo debe caber dentro.|Arrastra para emparejar los dibujos.|Coloca todas las piezas primero.
«{a}» sobresale. Invierte o mueve la pieza.|«{a}» toca la otra página. Usa la pinza o mueve la pieza.|Choque entre «{a}» y «{b}». Invierte o cambia posiciones.|Cerrando. Desliza la barra para ir despacio.|Revisa con la barra. Abre para editar.|Pulsa +, elige una pieza y toca un círculo.|Molino elegido. Toca el aro de la derecha y prueba el cierre.|El molino sobresale. Pulsa Invertir y prueba.|Prueba el cierre y pliega la casa hacia ti.|Pliega el árbol y la torre en sentidos opuestos.|Pon la pinza en el molino para que baje antes.|{a} · Toca el aro con el mismo dibujo.|{a} · Toca un + y prueba el cierre.
{x} / 20 superados|¡Encaja todo!|Libro guardado en el álbum.|¡Última página lista! Explora tu álbum.|Repetir|Siguiente|Seguir editando|Toca para abrir. Se guarda un libro por nivel y las últimas 24 creaciones libres.|Aquí se guardan los libros que cierres con éxito.|El progreso solo dura en esta página.
Cada recorte va en su dibujo. El + admite cualquier pieza. Coloca todas y cierra el libro sin choques ni salientes.|Toca para elegir y otra vez para invertir la flecha. Arrastra para intercambiar. Los remaches son fijos.|La pinza adelanta el pliegue de una pieza. Ponla en otra para cambiarla. Desliza la barra para ver el cierre.|Arrastra el fondo para girar. El ojo muestra la vista superior. En Niveles tienes la creación libre.|Números para elegir, flechas para mover, F para invertir, C para la pinza, Z para deshacer y espacio para probar.
`);
  add('pt-BR',`
Ateliê pop-up|Fases|Álbum|Como jogar|Fechar|Ativar som|Silenciar|Livro pop-up. Toque para escolher e de novo para inverter|Vista de cima|Controlar a dobra|Criação livre|Voltar às fases|Recortes|Testar livro|Reabrir|Pausa|Inverter|Clipe rápido|Remover|Desfazer|Reiniciar|Dica|Trocar papel|Adicionar peça|Escolha uma peça
Torre|Moinho|Macieira|Casa|Farol|Veleiro|Baleia|Boia|Pagode|Barraca|Gato da sorte|Lanterna|Balão|Observatório|Lua|Nuvem
Vila dos moinhos|Baía das baleias|Feira noturna|Céu estrelado
Primeira brisa|Na borda|A macieira|Frente a frente|Clipe dourado|Ao mar|Luz no recife|Travessia|Duas rotas|Porto cheio|Luzes da vila|Sob a torre|Desfile felino|Banquete|Última luz|Entre nuvens|Portal estelar|Luar|Visitas do céu|Um livro, um mundo
Peça fixa. Escolha uma com seta.|Para frente|Para trás|Aqui vai a peça “{a}”.|Arraste “{a}” até o aro dourado para trocar.|Inverta a dobra de “{a}”.|Prenda o clipe em “{a}”.|Tire o clipe de “{a}”.|Teste o livro. Tudo precisa caber nele.|Arraste as peças para combinar os desenhos.|Coloque todas as peças primeiro.
“{a}” ficou de fora. Inverta ou mova a peça.|“{a}” toca na outra página. Use o clipe ou mova a peça.|Choque entre “{a}” e “{b}”. Inverta ou troque de lugar.|Fechando. Arraste a barra para ir devagar.|Use a barra para conferir. Reabra para editar.|Toque em +, escolha uma peça e toque em um círculo.|Moinho escolhido. Toque no aro à direita e teste o livro.|O moinho passa da borda. Toque em Inverter e teste.|Teste e dobre a casa na sua direção.|Dobre a árvore e a torre em sentidos opostos.|Use o clipe no moinho para ele cair primeiro.|{a} · Toque no aro com o mesmo desenho.|{a} · Toque em um + e teste o livro.
{x} / 20 concluídas|Encaixe perfeito!|Livro guardado no álbum.|Última página pronta! Veja seu álbum.|Repetir|Avançar|Continuar editando|Toque para abrir. O álbum guarda um livro por fase e as 24 últimas criações livres.|Os livros que você fechar com sucesso ficam aqui.|O progresso só vale nesta página.
Combine as figuras. O + aceita qualquer peça. Coloque todas e feche o livro sem colisões nem partes de fora.|Toque para escolher e de novo para inverter a seta. Arraste para trocar. Rebites redondos são fixos.|O clipe adianta a dobra de uma peça. Prenda em outra para trocar. Arraste a barra para conferir o fechamento.|Arraste o fundo para girar. O olho dá a vista de cima. A criação livre fica em Fases.|Números para escolher, setas para mover, F para inverter, C para o clipe, Z para desfazer e espaço para testar.
`);
  const awards=[
    ['在目标步数内合书可得金星。摆放、换位、反转和扣夹各算一步，撤销会退回步数。','本次 {x} 步 · 金星目标 {y} 步 · 最佳 {z} 步'],
    ['Earn a star by meeting the move goal. A placement, swap, flip or clip costs one move. Undo refunds it.','{x} moves · Star goal {y} · Best {z}'],
    ['目標手数以内で星を獲得。配置、交換、反転、ピンの変更で各1手。元に戻すと手数も戻ります。','今回 {x} 手 · 星の目標 {y} 手 · 最少 {z} 手'],
    ['목표 횟수 안에 닫으면 별을 받아요. 놓기, 교환, 반전, 클립은 각각 한 번으로 세며 취소하면 횟수도 돌아와요.','이번 {x}회 · 별 목표 {y}회 · 최고 {z}회'],
    ['Respectez la limite pour gagner une étoile. Poser, échanger, inverser ou pincer coûte un coup. Annuler le rend.','{x} coups · Étoile en {y} · Record {z}'],
    ['Halte das Zugziel für einen Stern ein. Setzen, Tauschen, Umkehren und Clip zählen je einen Zug. Rückgängig erstattet ihn.','{x} Züge · Sternziel {y} · Rekord {z}'],
    ['Gana una estrella dentro del límite. Colocar, cambiar, invertir o usar la pinza cuesta un turno. Deshacer lo devuelve.','{x} turnos · Meta {y} · Récord {z}'],
    ['Ganhe uma estrela dentro do limite. Colocar, trocar, inverter ou usar o clipe custa uma jogada. Desfazer devolve a jogada.','{x} jogadas · Meta {y} · Recorde {z}']
  ];
  Object.values(messages).forEach((m,i)=>[m.star,m.record]=awards[i]);
  BooplandI18n.register('popup-atelier',messages);
})();
