(function () {
  'use strict';
  const keys = 'name|description|help|restart|workbench|benchNote|currentOrder|delivered|recipe|noRush|orders|toolbox|rotate|paintColor|undo|speed|hint|footer|shortcuts|workshop|close|boardLabel|belt|cutter|painter|rotator|erase|play|pause|running|paused|build|ready|misfit|saved|saveFailed|machines|order|done|continue|allDone|finished|again|cancel|resetText|helpText|firstHint|blueprint|locked|plain|red|blue|yellow|green|circle|square|full|half|quarter|piece|colorStep|cutStep|turnStep|source|hub|empty|cell|orderName1|orderName2|orderName3|orderName4|orderName5|orderName6|orderName7|orderName8|goal|selectText|eraseText|rotated|rejects'.split('|');
  const rows = {
    'zh-CN': [
      '小小流水线','铺设传送带，切割与染色，让纸上小工厂自动完成订单。','玩法说明','重新开始','工作台','把一点点想法，连成一条流水线。','今日的小订单','已交付','配方小抄','没有倒计时。\n让小机器慢慢忙起来。','订单手册','建造工具','转向','染色颜色','撤销铺设','切换生产速度','路线提示','一张工作台，一点创造力。','拖动铺设 · R 转向 · 1–5 选工具 · 空格暂停','纸上小工坊','关闭','工作台。方向键移动光标，回车放置，R 转向，数字 1 至 5 选工具。',
      '传送带','切割机','染色机','旋转机','橡皮擦','开工','暂停','生产中','已暂停','等待开工','连接原料口和交付口，再点「开工」。','不合配方的物品已回收，请检查形状和颜色。','已自动保存','本次进度无法保存','{n} 台设备','订单 {n} / 8','订单完成！','下一张订单','小工坊，毕业啦！','8 张订单全部完成，共交付 {n} 件。你的流水线，运转得真漂亮。','重新挑战','取消','重新开始会清空工作台和全部订单进度。','① 选择工具，点击或拖动放置。传送带会顺着拖动方向转弯；单点使用箭头方向。\n② 原料口自动产出圆形和方形。把路线连到带勾的交付口。机器可从侧面或后方接货，按箭头出货。\n③ 染色机换颜色；切割机把整块切成右半块，再切成右上四分之一；旋转机把物品顺时针转 90°。出货方向不会改变物品朝向。\n④ 订单只接收形状、颜色和朝向完全相同的物品。错误物品会回收，没有惩罚。\n⑤ R 转向，1–5 选工具，空格暂停，Ctrl/⌘+Z 撤销；方向键移动光标，回车放置，Delete 擦除。手机可使用下方所有按钮。\n没有费用，也没有倒计时。试着让你的流水线自己忙起来！','沿着淡淡的虚线，把圆形原料连到交付口。','虚线仅供参考；图标标出需要放置的机器。','第 {n} 张订单解锁','原色','珊瑚红','雾蓝','麦穗黄','鼠尾草绿','圆形','方形','整块','半块','四分之一','{color} · {part}{shape}','染成{color}','切割 × {n}','顺时针旋转 × {n}','原料口','交付口','空格','第 {x} 列，第 {y} 行：{name}','初次开工','一点红色','一分为二','蓝色方糖','半块阳光','一叶新绿','转个小弯','最后一枚印章','交付 {n} 件与样品完全一致的物品。','{tool}：点按放置，拖动连续铺设。','点击或拖动擦除设备，原料口与交付口保留。','出货方向：{arrow}','回收 {n}'
    ],
    en: [
      'Tiny Factory','Build belts, cut and paint shapes, and let your little paper factory fulfill orders.','How to play','Start over','Workbench','Little ideas, one continuous line.','A LITTLE ORDER','Delivered','Recipe notes','No timer.\nLet the little machines get busy.','Order book','Building tools','Rotate','Paint color','Undo building','Change production speed','Route hint','One workbench. A little imagination.','Drag to build · R rotate · 1–5 tools · Space pause','PAPER WORKSHOP','Close','Workbench. Arrow keys move the cursor, Enter builds, R rotates, and 1 to 5 select tools.',
      'Belt','Cutter','Painter','Rotator','Eraser','Run','Pause','Running','Paused','Ready to build','Connect a source to delivery, then press Run.','A mismatched item was recycled. Check its shape and color.','Saved','Saving unavailable','{n} machines','Order {n} / 8','Order complete!','Next order','A little factory graduate!','All 8 orders finished, with {n} items delivered. Your production line is working beautifully.','Start again','Cancel','Starting over clears the workbench and all order progress.','① Choose a tool and click or drag to build. Belts follow your drag, including corners; a single click uses the selected arrow.\n② Sources produce circles and squares automatically. Connect them to the delivery tile with a check mark. Machines accept items from the sides or back and output along their arrow.\n③ Painters change color. Cutters turn a whole shape into its right half, then its top-right quarter. Rotators turn the shape 90° clockwise. Output direction does not rotate the shape.\n④ Match the sample’s shape, color and orientation. Other items are recycled without penalty.\n⑤ R rotates, 1–5 select tools, Space pauses, Ctrl/⌘+Z undoes. Arrow keys move the cursor, Enter builds, Delete erases. All controls are also available on screen.\nNo costs, no timer. Enjoy building a line that runs itself!','Follow the faint route from the circle source to delivery.','The dashed route is a suggestion. Icons show which machines to place.','Unlocks at order {n}','Natural','Coral','Mist blue','Wheat','Sage','circle','square','whole ','half ','quarter ','{color} · {part}{shape}','Paint {color}','Cut × {n}','Turn clockwise × {n}','Source','Delivery','Empty','Column {x}, row {y}: {name}','First little line','A touch of coral','Half the story','Blue sugar cubes','Half a sunbeam','A little green leaf','A little turn','The final stamp','Deliver {n} items that exactly match the sample.','{tool}: click to place, drag to build a line.','Click or drag to erase machines. Sources and delivery stay.','Output direction: {arrow}','Recycled {n}'
    ],
    ja: [
      'ちいさな生産ライン','ベルトを敷き、形を切って色を塗り、紙の工場で注文を完成させよう。','遊び方','最初から','作業台','小さなアイデアを、ひとつのラインに。','きょうの小さな注文','納品済み','レシピメモ','時間制限はありません。\n機械にゆっくり働いてもらおう。','注文ノート','建設道具','方向','塗装色','配置を戻す','生産速度を変更','ルートのヒント','ひとつの作業台と、小さな想像力。','ドラッグで配置 · R 方向 · 1–5 道具 · 空白 一時停止','紙の工房','閉じる','作業台。矢印キーで移動、Enterで配置、Rで方向変更、1〜5で道具を選択。',
      'ベルト','切断機','塗装機','回転機','消しゴム','稼働','一時停止','稼働中','停止中','準備中','材料口から納品口へつなぎ、稼働を押そう。','違う製品は回収しました。形と色を確認しよう。','保存済み','保存できません','設備 {n} 台','注文 {n} / 8','注文を達成！','次の注文','小さな工房、卒業！','8つの注文を完成し、{n}個を納品しました。素敵な生産ラインです。','もう一度','キャンセル','作業台とすべての注文進捗を消して最初から始めます。','① 道具を選び、クリックまたはドラッグで配置。ベルトはドラッグの方向に曲がります。1回のクリックでは選択中の矢印の向きになります。\n② 材料口から丸と四角が自動で出ます。チェック印の納品口につなごう。機械は横と後ろから受け取り、矢印の方向へ出します。\n③ 塗装機で色を変え、切断機で右半分、さらに右上の4分の1にします。回転機は形を時計回りに90度回します。出荷の向きは形の向きに影響しません。\n④ 形・色・向きを見本と一致させよう。違う製品は罰則なしで回収します。\n⑤ Rで方向変更、1–5で道具、空白で停止、Ctrl/⌘+Zで戻す。矢印キーで移動、Enterで配置、Deleteで消去。画面のボタンでも操作できます。\n費用も時間制限もありません！','薄い点線に沿って丸の材料口から納品口へつなごう。','点線は一例です。アイコンは配置する機械を示します。','注文 {n} で解放','無色','サンゴ色','霧の青','麦色','セージ色','丸','四角','全体の','半分の','4分の1の','{color} · {part}{shape}','{color}に塗装','切断 × {n}','時計回り × {n}','材料口','納品口','空き','{x}列、{y}行：{name}','はじめのライン','サンゴ色をひと塗り','半分こ','青い角砂糖','半分の日差し','緑の葉っぱ','ひと曲がり','最後のスタンプ','見本と同じ製品を{n}個納品しよう。','{tool}：クリックで配置、ドラッグで連続配置。','クリックかドラッグで設備を消去。材料口と納品口は残ります。','出荷方向：{arrow}','回収 {n}'
    ],
    ko: [
      '작은 생산 라인','벨트를 놓고 모양을 자르고 색칠해 종이 공장의 주문을 완성하세요.','게임 방법','처음부터','작업대','작은 생각을 하나의 생산 라인으로.','오늘의 작은 주문','납품 완료','제작 메모','시간 제한이 없어요.\n작은 기계들이 천천히 일하게 해요.','주문 수첩','건설 도구','방향','페인트 색','배치 취소','생산 속도 변경','경로 힌트','작업대 하나, 작은 상상력.','드래그 배치 · R 방향 · 1–5 도구 · 스페이스 일시정지','종이 공방','닫기','작업대. 방향키 이동, Enter 배치, R 방향 전환, 1~5 도구 선택.',
      '벨트','절단기','도색기','회전기','지우개','가동','정지','가동 중','일시정지','설계 중','원료 출구와 납품구를 연결하고 가동을 누르세요.','다른 제품은 재활용했어요. 모양과 색을 확인하세요.','저장됨','저장 불가','기계 {n}대','주문 {n} / 8','주문 완료!','다음 주문','작은 공방 졸업!','주문 8개 완료, 총 {n}개 납품! 생산 라인이 멋지게 돌아가요.','다시 도전','취소','작업대와 모든 주문 진행 상황을 지우고 다시 시작해요.','① 도구를 선택하고 클릭하거나 드래그해 배치하세요. 벨트는 드래그 방향으로 꺾이며, 한 번 클릭하면 선택한 화살표 방향으로 놓여요.\n② 원료 출구에서 원과 사각형이 자동 생산돼요. 체크 표시 납품구로 연결하세요. 기계는 옆과 뒤에서 받아 화살표 방향으로 내보내요.\n③ 도색기는 색을 바꿔요. 절단기는 전체를 오른쪽 절반으로, 다시 오른쪽 위 4분의 1로 잘라요. 회전기는 시계 방향 90도로 돌려요. 출구 방향은 모양을 돌리지 않아요.\n④ 모양, 색, 방향을 견본과 맞추세요. 다른 물품은 불이익 없이 재활용해요.\n⑤ R 방향, 1–5 도구, 스페이스 정지, Ctrl/⌘+Z 취소. 방향키 이동, Enter 배치, Delete 삭제. 화면 버튼으로도 조작할 수 있어요.\n비용도 시간 제한도 없어요!','희미한 점선을 따라 원 원료 출구와 납품구를 연결하세요.','점선은 참고 경로예요. 아이콘은 배치할 기계를 나타내요.','주문 {n}에서 해제','원색','산호색','안개 파랑','밀 노랑','세이지','원','사각형','전체 ','절반 ','4분의 1 ','{color} · {part}{shape}','{color} 도색','절단 × {n}','시계 방향 × {n}','원료 출구','납품구','빈칸','{x}열 {y}행: {name}','첫 가동','산호색 한 방울','절반 이야기','파란 각설탕','반쪽 햇살','작은 초록 잎','살짝 돌리기','마지막 도장','견본과 같은 물품 {n}개를 납품하세요.','{tool}: 클릭해 배치, 드래그해 연속 배치.','클릭이나 드래그로 기계를 지워요. 원료 출구와 납품구는 유지돼요.','출구 방향: {arrow}','재활용 {n}'
    ],
    fr: [
      'Petite usine','Posez des tapis, découpez et colorez les formes pour réaliser vos commandes.','Comment jouer','Recommencer','Établi','De petites idées sur une même ligne.','UNE PETITE COMMANDE','Livrés','La recette','Pas de chrono.\nLaissez les machines s’affairer.','Carnet de commandes','Outils de construction','Orienter','Couleur','Annuler la pose','Changer la vitesse','Voir le trajet','Un établi, un peu d’imagination.','Glisser : bâtir · R : orienter · 1–5 : outils · Espace : pause','ATELIER DE PAPIER','Fermer','Établi. Flèches pour déplacer le curseur, Entrée pour poser, R pour orienter, 1 à 5 pour les outils.',
      'Tapis','Découpe','Peinture','Rotation','Gomme','Démarrer','Pause','En marche','En pause','En préparation','Reliez une source à la livraison, puis démarrez.','Un objet différent a été recyclé. Vérifiez sa forme et sa couleur.','Enregistré','Sauvegarde indisponible','{n} machines','Commande {n} / 8','Commande terminée !','Commande suivante','Votre petit atelier a réussi !','Les 8 commandes sont terminées : {n} objets livrés. Votre chaîne tourne à merveille.','Rejouer','Annuler','Recommencer efface l’établi et toute la progression des commandes.','① Choisissez un outil, puis cliquez ou glissez pour le poser. Les tapis suivent le glissement dans les virages ; un clic utilise la flèche choisie.\n② Les sources produisent des cercles et des carrés. Reliez-les à la case de livraison cochée. Les machines reçoivent sur les côtés ou derrière et sortent dans le sens de leur flèche.\n③ La peinture change la couleur. La découpe garde la moitié droite, puis le quart supérieur droit. La rotation tourne la forme de 90° dans le sens horaire. Le sens de sortie ne tourne pas la forme.\n④ Respectez la forme, la couleur et l’orientation du modèle. Les autres objets sont recyclés sans pénalité.\n⑤ R : orienter ; 1–5 : outils ; Espace : pause ; Ctrl/⌘+Z : annuler. Flèches : curseur ; Entrée : poser ; Suppr : effacer. Les boutons à l’écran offrent aussi ces commandes.\nSans frais ni chrono !','Suivez le tracé pâle entre la source ronde et la livraison.','Le tracé est une suggestion. Les icônes indiquent les machines à poser.','Disponible à la commande {n}','Naturel','Corail','Bleu brume','Blé','Sauge','cercle','carré','entier : ','demi-','quart de ','{color} · {part}{shape}','Peindre : {color}','Découper × {n}','Tourner à droite × {n}','Source','Livraison','Vide','Colonne {x}, ligne {y} : {name}','Premier tapis','Une touche de corail','Moitié-moitié','Sucres bleus','Un demi-rayon','Petite feuille verte','Un petit tournant','Le dernier tampon','Livrez {n} objets identiques au modèle.','{tool} : cliquez pour poser, glissez pour tracer.','Cliquez ou glissez pour gommer les machines. Les sources et la livraison restent.','Sens de sortie : {arrow}','Recyclés : {n}'
    ],
    de: [
      'Kleine Fabrik','Baue Förderbänder, schneide und färbe Formen und erfülle kleine Aufträge.','Spielanleitung','Neu anfangen','Werkbank','Kleine Ideen werden zur Fertigungslinie.','EIN KLEINER AUFTRAG','Geliefert','Rezeptnotizen','Kein Zeitlimit.\nLass die Maschinen werkeln.','Auftragsbuch','Bauwerkzeuge','Drehen','Farbe','Bau rückgängig','Tempo ändern','Weghinweis','Eine Werkbank. Ein bisschen Fantasie.','Ziehen: bauen · R: drehen · 1–5: Werkzeuge · Leertaste: Pause','PAPIERWERKSTATT','Schließen','Werkbank. Pfeiltasten bewegen, Enter baut, R dreht, 1 bis 5 wählen Werkzeuge.',
      'Band','Schneider','Färber','Dreher','Radierer','Start','Pause','In Betrieb','Pausiert','Bauphase','Verbinde Quelle und Lieferung und drücke Start.','Ein falsches Teil wurde recycelt. Prüfe Form und Farbe.','Gespeichert','Speichern nicht möglich','{n} Maschinen','Auftrag {n} / 8','Auftrag geschafft!','Nächster Auftrag','Deine Werkstatt hat es geschafft!','Alle 8 Aufträge erledigt und {n} Teile geliefert. Deine Fertigung läuft wunderbar.','Noch einmal','Abbrechen','Ein Neustart löscht die Werkbank und alle Auftragsfortschritte.','① Werkzeug wählen und klicken oder ziehen. Bänder folgen der Zugrichtung um Ecken; ein Klick nutzt die gewählte Pfeilrichtung.\n② Quellen erzeugen Kreise und Quadrate. Verbinde sie mit dem Lieferfeld mit Häkchen. Maschinen nehmen Teile von der Seite oder hinten an und geben sie in Pfeilrichtung aus.\n③ Färber ändern die Farbe. Schneider behalten die rechte Hälfte, dann das rechte obere Viertel. Dreher drehen die Form 90° im Uhrzeigersinn. Die Ausgaberichtung dreht die Form nicht.\n④ Form, Farbe und Ausrichtung müssen dem Muster entsprechen. Andere Teile werden ohne Strafe recycelt.\n⑤ R dreht, 1–5 wählen Werkzeuge, Leertaste pausiert, Strg/⌘+Z macht rückgängig. Pfeiltasten bewegen, Enter baut, Entf löscht. Alle Funktionen haben Bildschirmtasten.\nOhne Kosten und ohne Zeitlimit!','Folge dem blassen Weg von der Kreisquelle zur Lieferung.','Die gestrichelte Route ist ein Vorschlag. Symbole zeigen die benötigten Maschinen.','Ab Auftrag {n}','Natur','Koralle','Nebelblau','Weizengelb','Salbei','Kreis','Quadrat','ganzes Teil: ','Hälfte: ','Viertel: ','{color} · {part}{shape}','Färben: {color}','Schneiden × {n}','Im Uhrzeigersinn × {n}','Quelle','Lieferung','Leer','Spalte {x}, Zeile {y}: {name}','Das erste Band','Ein Hauch Koralle','Halbe Sache','Blaue Zuckerwürfel','Halber Sonnenstrahl','Ein grünes Blatt','Eine kleine Drehung','Der letzte Stempel','Liefere {n} Teile genau wie das Muster.','{tool}: klicken zum Setzen, ziehen für eine Reihe.','Klicken oder ziehen löscht Maschinen. Quellen und Lieferung bleiben.','Ausgaberichtung: {arrow}','Recycelt: {n}'
    ],
    es: [
      'Pequeña fábrica','Coloca cintas, corta y colorea figuras para completar los pedidos de tu fábrica de papel.','Cómo jugar','Reiniciar','Mesa de trabajo','Pequeñas ideas en una misma línea.','UN PEQUEÑO PEDIDO','Entregados','La receta','Sin cronómetro.\nDeja trabajar a las máquinas.','Libro de pedidos','Herramientas','Girar','Color de pintura','Deshacer construcción','Cambiar velocidad','Ver ruta','Una mesa y un poco de imaginación.','Arrastra: construir · R: girar · 1–5: herramientas · Espacio: pausa','TALLER DE PAPEL','Cerrar','Mesa de trabajo. Flechas para mover, Intro para construir, R para girar y 1 a 5 para herramientas.',
      'Cinta','Cortadora','Pintora','Rotadora','Borrador','Iniciar','Pausa','En marcha','En pausa','En preparación','Conecta una fuente con la entrega y pulsa Iniciar.','Se recicló una pieza distinta. Revisa su forma y color.','Guardado','No se puede guardar','{n} máquinas','Pedido {n} / 8','¡Pedido completo!','Siguiente pedido','¡Tu pequeño taller se gradúa!','Has completado los 8 pedidos y entregado {n} piezas. Tu fábrica funciona de maravilla.','Otra partida','Cancelar','Reiniciar borra la mesa y el progreso de todos los pedidos.','① Elige una herramienta y haz clic o arrastra para construir. Las cintas siguen el arrastre en las curvas; un clic usa la flecha elegida.\n② Las fuentes producen círculos y cuadrados. Conéctalas a la casilla de entrega marcada. Las máquinas reciben por los lados o por detrás y envían en la dirección de su flecha.\n③ La pintora cambia el color. La cortadora conserva la mitad derecha y luego el cuarto superior derecho. La rotadora gira la figura 90° en sentido horario. La dirección de salida no gira la figura.\n④ Iguala la forma, el color y la orientación de la muestra. Las demás piezas se reciclan sin penalización.\n⑤ R gira, 1–5 eligen herramientas, Espacio pausa, Ctrl/⌘+Z deshace. Flechas mueven, Intro construye, Supr borra. También hay botones en pantalla.\n¡Sin costes ni tiempo límite!','Sigue la línea tenue desde la fuente circular hasta la entrega.','La ruta es una sugerencia. Los iconos indican qué máquinas colocar.','Se desbloquea en el pedido {n}','Natural','Coral','Azul niebla','Trigo','Salvia','círculo','cuadrado','entero: ','medio ','cuarto de ','{color} · {part}{shape}','Pintar: {color}','Cortar × {n}','Girar a la derecha × {n}','Fuente','Entrega','Vacío','Columna {x}, fila {y}: {name}','Primera cinta','Un toque coral','Mitad y mitad','Terrones azules','Medio rayo de sol','Una hojita verde','Un pequeño giro','El último sello','Entrega {n} piezas idénticas a la muestra.','{tool}: clic para colocar, arrastra para una línea.','Haz clic o arrastra para borrar máquinas. Las fuentes y la entrega permanecen.','Dirección de salida: {arrow}','Reciclados: {n}'
    ],
    'pt-BR': [
      'Pequena fábrica','Monte esteiras, corte e pinte formas para completar os pedidos da sua fábrica de papel.','Como jogar','Recomeçar','Bancada','Pequenas ideias numa só linha.','UM PEQUENO PEDIDO','Entregues','A receita','Sem cronômetro.\nDeixe as máquinas trabalharem.','Caderno de pedidos','Ferramentas','Girar','Cor da tinta','Desfazer construção','Mudar velocidade','Ver trajeto','Uma bancada e um pouco de imaginação.','Arraste: construir · R: girar · 1–5: ferramentas · Espaço: pausa','OFICINA DE PAPEL','Fechar','Bancada. Setas movem o cursor, Enter constrói, R gira, 1 a 5 selecionam ferramentas.',
      'Esteira','Cortador','Pintor','Girador','Borracha','Ligar','Pausar','Funcionando','Pausado','Preparando','Ligue uma fonte à entrega e pressione Ligar.','Uma peça diferente foi reciclada. Confira a forma e a cor.','Salvo','Não foi possível salvar','{n} máquinas','Pedido {n} / 8','Pedido concluído!','Próximo pedido','Sua pequena oficina se formou!','Todos os 8 pedidos concluídos e {n} peças entregues. Sua linha funciona muito bem.','Jogar de novo','Cancelar','Recomeçar apaga a bancada e o progresso de todos os pedidos.','① Escolha uma ferramenta e clique ou arraste para construir. As esteiras acompanham as curvas do arrasto; um clique usa a seta escolhida.\n② As fontes produzem círculos e quadrados. Conecte-as à entrega com o sinal de visto. Máquinas recebem pelas laterais ou por trás e enviam na direção da seta.\n③ O pintor muda a cor. O cortador mantém a metade direita e depois o quarto superior direito. O girador gira a forma 90° no sentido horário. A direção de saída não gira a forma.\n④ Combine forma, cor e orientação com a amostra. Outras peças são recicladas sem penalidade.\n⑤ R gira, 1–5 escolhem ferramentas, Espaço pausa, Ctrl/⌘+Z desfaz. Setas movem, Enter constrói, Delete apaga. Todos os controles também têm botões na tela.\nSem custos e sem limite de tempo!','Siga a linha clara da fonte circular até a entrega.','O trajeto é uma sugestão. Os ícones mostram as máquinas necessárias.','Disponível no pedido {n}','Natural','Coral','Azul névoa','Trigo','Sálvia','círculo','quadrado','inteiro: ','meio ','quarto de ','{color} · {part}{shape}','Pintar: {color}','Cortar × {n}','Girar à direita × {n}','Fonte','Entrega','Vazio','Coluna {x}, linha {y}: {name}','Primeira esteira','Um toque de coral','Metade da história','Cubinhos azuis','Meio raio de sol','Uma folha verde','Uma pequena volta','O último carimbo','Entregue {n} peças idênticas à amostra.','{tool}: clique para colocar, arraste para uma linha.','Clique ou arraste para apagar máquinas. As fontes e a entrega ficam.','Direção de saída: {arrow}','Reciclados: {n}'
    ],
    "vi": [
      "Nhà máy tí hon", "Chế tạo dây chuyền, cắt và sơn hình dạng, và để nhà máy giấy nhỏ của anh thực hiện các đơn hàng.", "Cách chơi", "Chơi lại", "Bàn làm việc",
      "Ý tưởng nhỏ, một dòng liên tục.", "Đơn hôm nay", "Đã gửi", "Công thức", "Không có đồng hồ.\nĐể cho những cỗ máy nhỏ bận rộn.", "Sổ đơn hàng",
      "Công cụ xây dựng", "Xoay", "Màu sơn", "Hủy xây dựng", "Thay đổi tốc độ sản xuất", "Gợi ý đường", "Một cái bàn làm việc, một chút trí tưởng tượng.",
      "Kéo để xây dựng · R xoay · Công cụ 1- 5 · Space", "Xưởng giấy", "Đóng", "Bàn làm việc. Phím mũi tên di chuyển con trỏ, Enter xây dựng, R quay, và 1 đến 5 chọn công cụ.",
      "Băng chuyền", "Máy cắt", "Máy nhuộm", "Máy xoay", "Tẩy", "Chạy", "Tạm dừng", "Đang chạy", "Đã dừng", "Sẵn sàng", "Nối đầu cấp liệu với cổng giao hàng rồi nhấn Chạy.",
      "Một vật không phù hợp đã được tái chế. Kiểm tra hình dạng và màu sắc.", "Đã lưu", "Không thể lưu", "Máy {n}", "Đơn {n} / 8", "Đã giao xong!",
      "Đơn tiếp theo", "Hoàn thành mọi đơn!", "Đã xong 8 đơn, giao {n} sản phẩm. Dây chuyền chạy rất nhịp nhàng!",
      "Bắt đầu lại", "Hủy", "Bắt đầu lại sẽ xóa bàn làm việc và tất cả tiến trình đặt hàng.", "① Chọn công cụ rồi chạm hoặc kéo để đặt. Băng chuyền rẽ theo đường kéo. Chạm một lần để dùng hướng mũi tên.\n② Đầu cấp liệu tự tạo hình tròn và vuông. Nối tới cổng giao có dấu tích. Máy nhận từ bên hông hoặc phía sau và xuất theo mũi tên.\n③ Máy nhuộm đổi màu. Máy cắt lấy nửa bên phải rồi một phần tư phía trên bên phải. Máy xoay xoay 90° theo chiều kim đồng hồ. Hướng xuất không làm xoay vật.\n④ Hình, màu và hướng phải khớp mẫu. Hàng sai được tái chế, không phạt.\n⑤ R đổi hướng, 1–5 chọn công cụ, phím cách tạm dừng, Ctrl/⌘+Z hoàn tác. Dùng mũi tên di chuyển, Enter đặt, Delete xóa. Trên điện thoại dùng nút dưới màn hình.\nKhông mất phí hay giới hạn thời gian.",
      "Theo đường đi mờ từ nguồn đến nơi gửi.", "Đường đi bị chấm dứt là một gợi ý. Biểu tượng cho thấy máy nào để đặt.", "Mở khóa theo lệnh {n}", "Màu gốc",
      "Đỏ san hô", "Xanh sương", "Vàng lúa", "Xanh xô thơm", "hình tròn", "hình vuông", "nguyên ", "nửa ", "một phần tư", "{color} · {part} {shape}", "Nhuộm · {color}",
      "Cắt x {n}", "Quay theo chiều kim đồng hồ x {n}", "Đầu cấp liệu", "Cổng giao", "Trống", "Cột {x}, hàng {y}: {name}", "Lần chạy đầu", "Một chút san hô", "Chia đôi",
      "Đá đường xanh", "Nửa tia nắng", "Một lá xanh nhỏ", "Đi vòng một chút", "Con dấu cuối", "Đưa {n} vật thể tương ứng với mẫu.", "{tool} · Chạm để đặt, kéo để đặt liên tiếp.",
      "Nhấn hoặc kéo để xóa máy. Nguồn cung cấp và giao hàng ở lại.", "Đường xuất: {arrow}", "Tái chế {n}"
    ],
    "tr": [
      "Minik fabrika", "Kemerler yap, şekilleri kesin ve boyayın ve küçük kâğıt fabrikanıza siparişleri yerine getirmesini bırakın.", "Nasıl oynanır",
      "Baştan", "İş masası", "Küçük fikirler, tek bir sürekli çizgi.", "Günün siparişi", "Teslim edildi", "Tarif", "Saat yok.\nKüçük makineleri meşgul et.",
      "Sipariş defteri", "İnşaat araçları", "Döndür", "Boyama rengi", "Yapıyı geri al", "Üretim hızını değiştir", "Yol ipucu", "Bir çalışma masası, biraz hayal gücü.",
      "Sürükle ve yerleştir · R yön · 1–5 araç · Boşluk duraklat", "Kâğıt atölyesi", "Kapat", "İş masası. Ok tuşları işareti hareket ettirir, Enter inşa eder, R döndürür ve 1 ile 5 arasında araç seçer.",
      "Bant", "Kesici", "Boyayıcı", "Döndürücü", "Silgi", "Başlat", "Duraklat", "Çalışıyor", "Duraklatıldı", "Hazır", "Kaynağı teslim noktasına bağla ve Başlat’a bas.",
      "Bir eşleşmeyen parça geri dönüştürüldü. Şekli ve rengini kontrol et.", "Kaydedildi", "Kaydetme kullanılamıyor", "{n} makine", "Sipariş {n} / 8",
      "Sipariş tamamlandı!", "Sonraki sipariş", "Tüm siparişler tamam!", "8 sipariş tamamlandı. Toplam {n} parça teslim ettin. Üretim hattın çok iyi çalışıyor!",
      "Baştan başla", "İptal", "Baştan başlamak, çalışma masasını ve tüm sipariş ilerlemesini temizler.", "① Araç seçip dokun veya sürükle. Bant sürüklediğin yönde döner. Tek dokunuş ok yönünü kullanır.\n② Kaynaklar otomatik daire ve kare üretir. Onay işaretli teslim noktasına bağla. Makineler yandan ve arkadan alır, ok yönünde çıkarır.\n③ Boyayıcı rengi değiştirir. Kesici önce sağ yarıyı, sonra sağ üst çeyreği bırakır. Döndürücü parçayı saat yönünde 90° çevirir. Çıkış yönü parçayı döndürmez.\n④ Şekil, renk ve yön örnekle aynı olmalı. Hatalı ürünler cezasız geri dönüştürülür.\n⑤ R yön, 1–5 araç, Boşluk duraklat, Ctrl/⌘+Z geri al. Oklarla ilerle, Enter ile yerleştir, Delete ile sil. Telefonda alt düğmeleri kullan.\nÜcret veya süre sınırı yok.",
      "Çevre kaynaktan göndermeye kadar olan soluk yolları izleyin.", "Bu noktalı yol bir öneri. İkonlar hangi makinelerin yerleştirileceğini gösterir.",
      "{n} numaralı emre göre açılır", "Doğal", "Mercan", "Mavi", "Buğday sarısı", "Adaçayı yeşili", "daire", "kare", "tam ", "yarım ", "çeyrek", "{color} · {part} {shape}",
      "Boya · {color}", "Kesin x {n}", "Saat yönüne döndür × {n}", "Kaynak", "Teslim", "Boş", "{x}. sütun, {y}. satır: {name}", "İlk üretim", "Mermerin bir dokunuşu",
      "İkiye böl", "Mavi şeker küpleri", "Yarım güneş ışığı", "Küçük yeşil bir yaprak", "Biraz dön", "Son damga", "Örnekle tam olarak uyumlu olan {n} parçayı teslim et.",
      "{tool} · Dokunarak yerleştir veya sürükleyerek art arda kur.", "Makineleri silmek için tıklayın veya çekin. Kaynaklar ve teslimat dursun.", "Çıkış yönü: {arrow}",
      "Geri dönüştürülmüş {n}"
    ],
    "id": [
      "Pabrik Mini", "Buat sabuk, potong dan cat bentuk, dan biarkan pabrik kertas kecilmu memenuhi pesanan.", "Cara bermain", "Ulang", "Desktop", "Ide kecil, satu baris terus menerus.",
      "Pesanan hari ini", "Diantarkan", "Resep", "Tidak ada waktu.\nBiarkan mesin kecil menjadi sibuk.", "Buku pesanan", "Alat Bangunan", "Putar",
      "Warna cat", "Batalkan pembangunan", "Ubah kecepatan produksi", "Petunjuk rute", "Satu meja kerja, sedikit imajinasi.", "Seret untuk membangun · R putar · 1-5 tools · Space pause",
      "Bengkel kertas", "Tutup", "Workbench. Tombol panah memindahkan kursor, Enter membangun, R memutar, dan 1 sampai 5 memilih alat.", "Konveyor", "Pemotong",
      "Pewarna", "Pemutar", "Penghapus", "Mulai", "Jeda", "Berproduksi", "Dijeda", "Siap", "Hubungkan sumber ke titik pengiriman lalu tekan Mulai.",
      "Sebuah item yang tidak cocok telah didaur ulang. Periksa bentuk dan warnanya.", "Tersimpan", "Simpan tidak tersedia", "{n} mesin", "Pesanan {n} / 8",
      "Pesanan selesai!", "Pesanan berikutnya", "Semua pesanan selesai!", "Semua 8 pesanan selesai. Kamu mengirim {n} produk. Lini produksimu berjalan lancar!",
      "Mulai lagi", "Batal", "Memulai dari awal akan membersihkan workbench dan semua progres pesanan.", "① Pilih alat dan ketuk atau seret untuk memasang. Konveyor berbelok mengikuti gerakan. Satu ketukan memakai arah panah.\n② Sumber otomatis membuat lingkaran dan persegi. Hubungkan ke titik pengiriman bertanda centang. Mesin menerima dari samping atau belakang dan mengeluarkan searah panah.\n③ Pewarna mengubah warna. Pemotong menyisakan separuh kanan, lalu seperempat kanan atas. Pemutar memutar benda 90° searah jarum jam. Arah keluar tidak memutar benda.\n④ Bentuk, warna dan arah harus sama dengan contoh. Produk yang salah didaur ulang tanpa penalti.\n⑤ R arah, 1–5 alat, Spasi jeda, Ctrl/⌘+Z urungkan. Panah memindahkan kursor, Enter memasang, Delete menghapus. Di ponsel gunakan tombol di bawah.\nTanpa biaya atau batas waktu.",
      "Ikuti rute yang samar dari sumber lingkaran ke pengiriman.", "Rute yang terputus adalah saran. Ikon menunjukkan mesin mana yang harus ditempatkan.",
      "Buka pada perintah {n}", "Asli", "Merah koral", "Biru kabut", "Kuning gandum", "Hijau sage", "lingkaran", "persegi", "utuh ", "setengah ", "seperempat", "{color} · {part} {shape}",
      "Warnai · {color}", "Potong x {n}", "Putar Sejalan Jam x {n}", "Sumber", "Pengiriman", "Kosong", "Kolom {x}, baris {y}: {name}", "Mulai bekerja",
      "Sentuh terumbu karang", "Belah dua", "Kue gula biru", "Setengah sinar matahari", "Sebuah daun hijau kecil", "Sedikit berputar", "Cap terakhir",
      "Berikan {n} item yang tepat sesuai dengan sampel.", "{tool} · Ketuk untuk memasang, seret untuk memasang beruntun.", "Klik atau seret untuk menghapus mesin. Sumber dan pengiriman tetap.",
      "Arah keluaran: {arrow}", "Didaur ulang {n}"
    ],
    "zh-TW": [
      "小小流水線", "鋪設傳送帶，切割與染色，讓紙上小工廠自動完成訂單。", "玩法說明", "重新開始", "工作臺", "把一點點想法，連成一條流水線。", "今日的小訂單", "已交付", "配方小抄", "沒有倒計時。\n讓小機器慢慢忙起來。", "訂單手冊", "建造工具", "轉向", "染色顏色",
      "復原鋪設", "切換生產速度", "路線提示", "一張工作臺，一點創造力。", "拖曳鋪設 · R 轉向 · 1–5 選工具 · 空格暫停", "紙上小工坊", "關閉", "工作臺。方向鍵移動游標，回車放置，R 轉向，數字 1 至 5 選工具。", "傳送帶", "切割機", "染色機", "旋轉機",
      "橡皮擦", "開工", "暫停", "生產中", "已暫停", "等待開工", "連線原料口和交付口，再點「開工」。", "不合配方的物品已回收，請檢查形狀和顏色。", "已自動儲存", "本次進度無法儲存", "{n} 臺裝置", "訂單 {n} / 8", "訂單完成！", "下一張訂單", "小工坊，畢業啦！",
      "8 張訂單全部完成，共交付 {n} 件。你的流水線，運轉得真漂亮。", "重新挑戰", "取消", "重新開始會清空工作臺和全部訂單進度。", "① 選擇工具，點選或拖曳放置。傳送帶會順著拖曳方向轉彎；單點使用箭頭方向。\n② 原料口自動產出圓形和方形。把路線連到帶勾的交付口。機器可從側面或後方接貨，按箭頭出貨。\n③ 染色機換顏色；切割機把整塊切成右半塊，再切成右上四分之一；旋轉機把物品順時針轉 90°。出貨方向不會改變物品朝向。\n④ 訂單隻接收形狀、顏色和朝向完全相同的物品。錯誤物品會回收，沒有懲罰。\n⑤ R 轉向，1–5 選工具，空格暫停，Ctrl/⌘+Z 復原；方向鍵移動游標，回車放置，Delete 擦除。手機可使用下方所有按鈕。\n沒有費用，也沒有倒計時。試著讓你的流水線自己忙起來！",
      "沿著淡淡的虛線，把圓形原料連到交付口。", "虛線僅供參考；圖示標出需要放置的機器。", "第 {n} 張訂單解鎖", "原色", "珊瑚紅", "霧藍", "麥穗黃", "鼠尾草綠", "圓形", "方形", "整塊", "半塊", "四分之一", "{color} · {part}{shape}", "染成{color}",
      "切割 × {n}", "順時針旋轉 × {n}", "原料口", "交付口", "空格", "第 {x} 列，第 {y} 行：{name}", "初次開工", "一點紅色", "一分為二", "藍色方糖", "半塊陽光", "一葉新綠", "轉個小彎", "最後一枚印章", "交付 {n} 件與樣品完全一致的物品。",
      "{tool}：點按放置，拖曳連續鋪設。", "點選或拖曳擦除裝置，原料口與交付口保留。", "出貨方向：{arrow}", "回收 {n}"
    ],
    "ru": [
      "Мини-фабрика", "Построить ремни, вырезать и красить формы, и пусть ваш маленький бумажный завод выполнить заказы.", "Как играть", "Заново", "Верстак",
      "Маленькие идеи, одна непрерывная линия.", "Заказ дня", "Поставлено", "Рецепт", "Нет таймера.\nПусть маленькие машины занимаются.",
      "Книга заказов", "Строительные инструменты", "Повернуть", "Цвет краски", "Отменить строительство", "Изменение скорости производства", "Подсказка маршрута",
      "Один верстак. Немного воображения.", "Тяни для постройки · R поворот · 1–5 инструмент · Пробел пауза", "Бумажная мастерская", "Закрыть",
      "Верстак. Стрелки перемещают курсор, Enter строит, R вращает, и 1-5 выбирает инструменты.", "Лента", "Резак", "Краска", "Поворот", "Ластик", "Пуск", "Пауза",
      "В работе", "Пауза", "Готово", "Соедините источник с пунктом сдачи и нажмите «Пуск».", "Несоответствующий предмет был рециркулирован. Проверьте его форму и цвет.",
      "Сохранено", "Сохранение недоступно", "{n} машины", "Заказ {n} / 8", "Заказ выполнен!", "Следующий заказ", "Все заказы выполнены!", "Готовы все 8 заказов. Всего доставлено изделий — {n}. Конвейер работает отлично!",
      "Начать заново", "Отмена", "Начало сначала очищает рабочий стол и все продвижение заказа.", "① Выберите инструмент. Нажмите для установки по стрелке или проведите линию. Лента поворачивает вслед за движением.\n② Источники выпускают круги и квадраты. Соедините их с приёмкой, отмеченной галочкой. Станки принимают детали сбоку или сзади и выпускают по стрелке.\n③ Краска меняет цвет. Резак оставляет сначала правую половину, затем верхнюю правую четверть. Поворот вращает деталь на 90° по часовой стрелке. Направление выхода её не меняет.\n④ Форма, цвет и ориентация должны совпадать с образцом. Брак уходит в переработку без штрафа.\n⑤ R — направление, 1–5 — инструменты, пробел — пауза, Ctrl/⌘+Z — отмена. Стрелки двигают курсор, Enter ставит, Delete стирает. На телефоне используйте кнопки внизу.\nНет затрат и ограничения по времени.",
      "Следуйте слабому маршруту от источника круга до доставки.", "Пунктированный маршрут является предложением. Значки показывают, какие машины размещать.",
      "Разблокировка по приказу {n}", "Без краски", "Коралловый", "Голубой", "Жёлтый", "Зелёный", "круг", "квадрат", "целый ", "половина · ", "четверть ·",
      "{color} · {part} {shape}", "Цвет · {color}", "Разрезать {n} раза", "Поворот по часовой стрелке × {n}", "Источник", "Приёмка", "Пусто", "Колонка {x}, строка {y}: {name}",
      "Первый пуск", "Прикосновение кораллов", "Пополам", "Синий сахар кубики", "Поллуча солнечного света", "Небольшой зеленый лист", "Небольшой поворот",
      "Последняя печать", "Доставьте {n} предмета, которые точно соответствуют выборке.", "{tool} · Нажмите для установки или проведите, чтобы поставить несколько.",
      "Нажмите или перетащите, чтобы удалить машины. Источники и доставка останутся.", "Направление выхода: {arrow}", "Рециркулированные {n}"
    ],
    "it": [
      "Piccola fabbrica", "Costruisci cinture, taglia e dipingi forme e lascia che la tua piccola fabbrica di carta esegua gli ordini.", "Come si gioca",
      "Ricomincia", "Banco da lavoro", "Piccole idee, una linea continua.", "Ordine di oggi", "Consegnato", "Ricetta", "Nessun timer.\nLasciate che le macchine si occupino.",
      "Libro ordini", "Strumenti di costruzione", "Ruota", "Colore della vernice", "Annullare la costruzione", "Cambiare velocità di produzione", "Suggerimento di itinerario",
      "Un banco da lavoro. Un po' di fantasia.", "Trascinare per costruire · R ruota · 1–5 strumenti · Pausa nello spazio", "Officina di carta",
      "Chiudi", "Banco da lavoro. I tasti freccia spostano il cursore, Invio costruisce, R ruota e da 1 a 5 seleziona gli strumenti.", "Nastro", "Taglierina",
      "Coloratore", "Rotatore", "Gomma", "Avvia", "Pausa", "In produzione", "In pausa", "Pronto", "Collega la sorgente all’uscita e premi Avvia.",
      "Un articolo non corrispondente è stato riciclato. Controlla la forma e il colore.", "Salvato", "Salvataggio non disponibile", "{n} macchine", "Ordine {n} / 8",
      "Ordine completato!", "Prossimo ordine", "Tutti gli ordini completati!", "Completati tutti gli 8 ordini e consegnati {n} pezzi. La linea di produzione funziona a meraviglia!",
      "Inizia di nuovo", "Annulla", "Ricominciare cancella il banco di lavoro e tutti gli ordini in corso.", "① Scegli uno strumento e tocca o trascina per posarlo. Il nastro segue le curve del gesto. Un tocco usa la direzione della freccia.\n② Le sorgenti producono cerchi e quadrati. Collegale alla consegna con la spunta. Le macchine ricevono dai lati o da dietro e inviano lungo la freccia.\n③ Il coloratore cambia il colore. La taglierina lascia prima la metà destra e poi il quarto in alto a destra. Il rotatore gira il pezzo di 90° in senso orario. La direzione di uscita non lo ruota.\n④ Forma, colore e orientamento devono coincidere con il modello. I pezzi errati vengono riciclati senza penalità.\n⑤ R direzione, 1–5 strumenti, Spazio pausa, Ctrl/⌘+Z annulla. Frecce per muoversi, Invio per posare, Canc per rimuovere. Sul telefono usa i pulsanti in basso.\nNessun costo, nessun limite di tempo.",
      "Seguire il percorso debole dalla sorgente del cerchio alla consegna.", "Il percorso tratteggiato è un suggerimento. Le icone mostrano quali macchine posizionare.",
      "Sblocca all'ordine {n}", "Naturale", "Rosso corallo", "Azzurro", "Giallo grano", "Verde salvia", "cerchio", "quadrato", "intero · ", "metà · ", "quarto ·", "{color} · {part} {shape}",
      "Colora · {color}", "Tagliare × {n}", "Ruotare in senso orario × {n}", "Sorgente", "Consegna", "Vuoto", "Colonna {x}, riga {y}: {name}", "Primo avvio",
      "Un tocco di corallo", "A metà", "Cubetti di zucchero blu", "Mezzo raggio di sole", "Una piccola foglia verde", "Un po' di giro", "L’ultimo timbro",
      "Consegna {n} articoli che corrispondono esattamente al campione.", "{tool} · Tocca per posare o trascina per costruire in serie.", "Fare clic o trascinare per cancellare le macchine. Sorgenti e consegna soggiorno.",
      "Direzione di uscita: {arrow}", "Riciclato {n}"
    ]
  };
  const messages = {};
  for (const [lang, values] of Object.entries(rows)) {
    if (values.length !== keys.length) throw new Error('Translation length: ' + lang + ' ' + values.length + '/' + keys.length);
    messages[lang] = Object.fromEntries(keys.map((key, i) => [key, values[i]]));
    messages[lang].pageTitle = values[0] + ' · Boopland';
  }
  const paired={
 "zh-CN": {
  "duo": "双线合单",
  "single": "单线订单",
  "pairGoal": "交付 {n} 对圆形与方形。",
  "pairHint": "从两侧送货，点样品看配方。",
  "pairRules": "双线合单有 8 张独立订单。让圆形和方形从交付口的两侧进入，先到的合格件会在带尾等另一件。点两个样品可分别查看配方。进度单独保存，可在订单手册切换。"
 },
 "en": {
  "duo": "Twin orders",
  "single": "Single orders",
  "pairGoal": "Deliver {n} circle and square pairs.",
  "pairHint": "Use two entrances. Tap a sample for its recipe.",
  "pairRules": "Twin orders add 8 jobs with separate saves. Feed circles and squares into different sides of the hub. The first correct piece waits on its belt. Tap either sample for its recipe. Switch back in Orders."
 },
 "ja": {
  "duo": "ペア注文",
  "single": "通常注文",
  "pairGoal": "丸と四角を{n}組納品。",
  "pairHint": "別々の入口へ。見本を押すとレシピ。",
  "pairRules": "ペア注文は別保存の全8件。丸と四角を別の方向から納品口へ。先に着いた正しい部品はベルトの端で待ちます。見本でレシピを確認し、注文帳から切り替えます。"
 },
 "ko": {
  "duo": "짝 주문",
  "single": "일반 주문",
  "pairGoal": "원과 사각형 {n}쌍을 납품하세요.",
  "pairHint": "다른 입구로 보내세요. 견본을 눌러 제조법을 보세요.",
  "pairRules": "짝 주문 8개는 별도 저장됩니다. 원과 사각형을 납품구의 서로 다른 쪽으로 보내세요. 먼저 도착한 완성품은 벨트 끝에서 기다립니다. 견본으로 제조법을 보고 주문서에서 전환하세요."
 },
 "fr": {
  "duo": "Commandes duo",
  "single": "Commandes solo",
  "pairGoal": "Livrez {n} paires cercle et carré.",
  "pairHint": "Deux entrées. Touchez un modèle pour sa recette.",
  "pairRules": "8 commandes duo, sauvegardées à part. Envoyez le cercle et le carré par deux côtés du dépôt. La première pièce conforme attend sur son tapis. Touchez un modèle pour sa recette. Changez de mode dans le carnet."
 },
 "de": {
  "duo": "Doppelauftrag",
  "single": "Einzelauftrag",
  "pairGoal": "Liefere {n} Kreis-Quadrat-Paare.",
  "pairHint": "Zwei Eingänge. Muster antippen für das Rezept.",
  "pairRules": "8 Doppelaufträge mit eigenem Speicherstand. Kreis und Quadrat an verschiedene Seiten der Abgabe liefern. Das erste passende Stück wartet auf dem Band. Muster zeigen Rezepte. Im Auftragsbuch wechseln."
 },
 "es": {
  "duo": "Pedidos dobles",
  "single": "Pedidos simples",
  "pairGoal": "Entrega {n} pares de círculo y cuadrado.",
  "pairHint": "Usa dos entradas. Toca una muestra para ver la receta.",
  "pairRules": "8 pedidos dobles con guardado propio. Lleva el círculo y el cuadrado a lados distintos del centro. La primera pieza correcta espera en su cinta. Toca una muestra para ver la receta. Cambia en Pedidos."
 },
 "pt-BR": {
  "duo": "Pedidos duplos",
  "single": "Pedidos simples",
  "pairGoal": "Entregue {n} pares de círculo e quadrado.",
  "pairHint": "Use duas entradas. Toque na amostra para ver a receita.",
  "pairRules": "8 pedidos duplos com progresso separado. Envie o círculo e o quadrado a lados diferentes da entrega. A peça correta espera na esteira. Toque na amostra para ver a receita. Alterne no livro de pedidos."
 },
 "vi": {
  "duo": "Đơn đôi",
  "single": "Đơn đơn",
  "pairGoal": "Giao {n} cặp tròn và vuông.",
  "pairHint": "Dùng hai cửa. Chạm mẫu xem công thức.",
  "pairRules": "8 đơn đôi được lưu riêng. Đưa hình tròn và hình vuông vào hai phía khác nhau của kho. Món đúng đến trước sẽ đợi trên băng chuyền. Chạm mẫu để xem công thức. Đổi chế độ trong sổ đơn."
 },
 "tr": {
  "duo": "Çift sipariş",
  "single": "Tek sipariş",
  "pairGoal": "{n} daire ve kare çifti teslim et.",
  "pairHint": "İki giriş kullan. Tarif için örneğe dokun.",
  "pairRules": "8 çift sipariş ayrı kaydedilir. Daire ve kareyi teslim noktasının farklı yanlarına gönder. İlk doğru parça bantta bekler. Tarif için örneğe dokun. Sipariş defterinden geçiş yap."
 },
 "id": {
  "duo": "Pesanan ganda",
  "single": "Pesanan biasa",
  "pairGoal": "Kirim {n} pasang lingkaran dan persegi.",
  "pairHint": "Pakai dua pintu. Ketuk contoh untuk resep.",
  "pairRules": "8 pesanan ganda disimpan terpisah. Kirim lingkaran dan persegi ke sisi berbeda pusat pengiriman. Komponen benar yang tiba lebih dulu menunggu di sabuk. Ketuk contoh untuk resep. Ganti mode di buku pesanan."
 },
 "zh-TW": {
  "duo": "雙線合單",
  "single": "單線訂單",
  "pairGoal": "交付 {n} 對圓形與方形。",
  "pairHint": "從兩側送貨，點樣品看配方。",
  "pairRules": "雙線合單有 8 張獨立訂單。讓圓形和方形從交付口的兩側進入，先到的合格件會在帶尾等另一件。點兩個樣品可分別查看配方。進度單獨儲存，可在訂單手冊切換。"
 },
 "ru": {
  "duo": "Парный заказ",
  "single": "Одинарный заказ",
  "pairGoal": "Сдайте {n} пар из круга и квадрата.",
  "pairHint": "Два входа. Нажмите на образец, чтобы узнать рецепт.",
  "pairRules": "8 парных заказов сохраняются отдельно. Подведите круг и квадрат с разных сторон приёмника. Первая подходящая деталь ждёт на ленте. Нажмите на образец для рецепта. Режим меняется в книге заказов."
 },
 "it": {
  "duo": "Ordini doppi",
  "single": "Ordini singoli",
  "pairGoal": "Consegna {n} coppie di cerchi e quadrati.",
  "pairHint": "Usa due ingressi. Tocca un campione per la ricetta.",
  "pairRules": "8 ordini doppi con salvataggi separati. Porta cerchi e quadrati su lati diversi del centro. Il primo pezzo corretto attende sul nastro. Tocca il campione per la ricetta. Cambia modalità nel registro."
 }
};
  for(const [lang,words] of Object.entries(paired))Object.assign(messages[lang],words);
  BooplandI18n.register('factory', messages);
})();
