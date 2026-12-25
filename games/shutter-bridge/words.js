(() => {
  'use strict';
  const keys='title restart help levels height scene slow pause resume frame undo shoot hint close next replay film level c0 c1 c2 c3 c4 c5 intro double move triple partial guide stuck high low far walk win done score progress clean clear rule1 rule2 rule3 medal keys pad'.split(' ');
  const lines={
    'zh-CN':[
      '咔嚓搭桥','重来','玩法','选关','高差 ≤ 1 格','跃出水面的鱼和两岸，点画面拍照','慢放','暂停','继续','逐帧','撤回','拍照','提示','关闭','下一关','从头挑战','底片 {n}/{m}','第 {n} 关',
      '初次合影','两次曝光','来回穿梭','高低双跃','三段接力','交错的鱼群',
      '等鱼背接近岸高，拍照帮小兔过河。','分两次拍，把不同高度的纸影连起来。','同一条鱼，换个位置再拍一次。','分三次拍，补上桥里的空隙。','纸影留下了，接着拍缺口。','等鱼背碰到金色虚线再拍。','试试撤回，再换个位置拍。','下一步太高，撤回再拍。','下一步太低，撤回再拍。','中间隔太远，撤回再拍。','桥接上了！','小兔过河啦！','全部过河！','用了 {n} 张底片 · 撤回 {u} 次','已过河 {n}/{m}  ·  ✦ {g}','金萝卜到手！','纸影桥完成！',
      '点画面或按快门。所有鱼背都会留下一道纸影，真鱼继续游。','小兔只踩纸影。上下不能超过岸边标尺的一格，横向要够近。绿色连线表示这一步能走。','暂停也能拍。慢放为原速的 ¼，逐帧向前一步。撤回会回到上一张拍摄时刻并暂停。','不用提示或撤回就能赢得金萝卜。','空格拍照，P 暂停，S 慢放，→ 逐帧，Z 撤回，H 提示，R 重来，L 选关。','手柄 A 拍照或确认，B 撤回或返回，X 慢放，Y 逐帧，Start 暂停，LB 玩法，RB 提示，方向键选菜单，按右摇杆重来。'
    ],
    en:[
      'Snap a Bridge','Retry','How to play','Levels','Rise or drop ≤ 1','Leaping fish between two banks. Tap to shoot.','Slow','Pause','Play','Step','Undo','Snap','Hint','Close','Next level','Play again','Film {n}/{m}','Level {n}',
      'First shot','Double exposure','Side to side','High and low','Triple take','Crosscurrents',
      'Snap the fish near bank height to build a bridge.','Use two shots to link prints at different heights.','Snap the same fish again in a new spot.','Fill the gaps in three shots.','Your prints stay. Aim for the gap.','Line up the fish with the gold dashes.','Try undoing and shooting in another spot.','Too high. Undo and try again.','Too low. Undo and try again.','Too far. Undo and fill the gap.','Bridge connected!','Across the river!','All rivers crossed!','Shots {n} · Undos {u}','Cleared {n}/{m}  ·  ✦ {g}','Golden carrot!','Bridge complete!',
      'Tap the scene or shutter. Every fish leaves a paper step at its back, then swims on.','Bunny walks on prints only. Keep gaps short and height changes within one mark on the bank. Green links show possible steps.','You can shoot while paused. Slow runs at ¼ speed. Step advances one frame. Undo pauses at the last shot.','Win a gold carrot without hints or undos.','Space to shoot, P to pause, S to slow down, → to step, Z to undo, H for a hint, R to retry, L for levels.','Gamepad A to shoot or select, B to undo or return, X to slow down, Y to step, Start to pause, LB for help, RB for a hint. Use the D-pad for menus and press the right stick to retry.'
    ],
    ja:[
      'パシャッと橋づくり','やり直す','遊び方','ステージ','高低差は1目盛まで','両岸の間で跳ねる魚。タップで撮影。','スロー','一時停止','再生','コマ送り','戻す','撮影','ヒント','閉じる','次へ','最初から','残り {n}/{m}','第{n}面',
      '初めての一枚','二重露光','行ったり来たり','大小のジャンプ','三枚のリレー','交差する波',
      '魚の背が岸の高さにそろったら撮影しよう。','2枚の写真で高さの違う足場をつなごう。','同じ魚を別の場所でもう一度撮ろう。','3枚の写真で橋の隙間を埋めよう。','紙の足場は残るよ。次は隙間をねらおう。','魚の背を金色の点線に合わせよう。','一枚戻して別の場所で撮ろう。','次が高すぎるよ。戻して撮り直そう。','次が低すぎるよ。戻して撮り直そう。','遠すぎるよ。戻して隙間を埋めよう。','橋がつながった！','川を渡ったよ！','全ステージ達成！','撮影 {n}枚 · 戻した回数 {u}','クリア {n}/{m}  ·  ✦ {g}','金のニンジン！','紙の橋が完成！',
      '画面かシャッターをタップ。すべての魚の背に紙の足場が残り、魚は泳ぎ続けます。','ウサギは紙の上だけを歩きます。間隔は狭く、高低差は岸の目盛一つまで。緑の線は渡れる印です。','一時停止中も撮影できます。スローは¼倍速、コマ送りは1コマ前進。戻すと直前の撮影時点で止まります。','ヒントと「戻す」を使わずに渡ると金のニンジンを獲得。','スペースで撮影、Pで一時停止、Sでスロー、→でコマ送り、Zで戻す、Hでヒント、Rでやり直し、Lで面選択。','パッドのAで撮影・決定、Bで戻す・戻る、Xでスロー、Yでコマ送り、Startで一時停止、LBで遊び方、RBでヒント。方向キーで選び、右スティック押し込みでやり直し。'
    ],
    ko:[
      '찰칵 다리 놓기','다시 하기','게임 방법','단계 선택','높이 차 1칸 이내','강 위로 뛰는 물고기. 화면을 눌러 촬영하세요.','느리게','일시 정지','재생','한 프레임','취소','촬영','힌트','닫기','다음 단계','처음부터','필름 {n}/{m}','{n}단계',
      '첫 사진','이중 노출','이리저리','높고 낮게','세 장의 릴레이','엇갈리는 물결',
      '물고기 등이 강둑 높이에 올 때 찍으세요.','두 번 찍어서 높이가 다른 발판을 이으세요.','다른 위치에서 같은 물고기를 다시 찍으세요.','사진 세 장으로 빈 곳을 채우세요.','발판이 남았어요. 빈틈을 노리세요.','물고기 등을 금색 점선에 맞춰 찍으세요.','취소하고 다른 위치에서 찍어 보세요.','너무 높아요. 취소하고 다시 찍으세요.','너무 낮아요. 취소하고 다시 찍으세요.','너무 멀어요. 취소하고 틈을 채우세요.','다리가 이어졌어요!','강을 건넜어요!','모든 강을 건넜어요!','필름 {n}장 · 취소 {u}회','완료 {n}/{m}  ·  ✦ {g}','황금 당근 획득!','종이 다리 완성!',
      '화면이나 셔터를 누르면 모든 물고기 등 위치에 종이 발판이 생겨요. 물고기는 계속 헤엄쳐요.','토끼는 종이 위만 걸어요. 간격이 좁고 높이 차가 강둑 눈금 한 칸 이내여야 해요. 초록 선은 건널 수 있는 곳이에요.','멈춘 채로도 찍을 수 있어요. 느리게는 ¼배속이에요. 한 프레임씩 전진하거나 취소로 직전 촬영 순간에 멈출 수 있어요.','힌트나 취소 없이 건너면 황금 당근을 받아요.','스페이스 촬영, P 일시 정지, S 느리게, → 한 프레임, Z 취소, H 힌트, R 다시 하기, L 단계 선택.','게임패드 A 촬영·선택, B 취소·뒤로, X 느리게, Y 한 프레임, Start 일시 정지, LB 게임 방법, RB 힌트. 방향키로 메뉴를 고르고 오른쪽 스틱을 눌러 다시 시작해요.'
    ],
    fr:[
      'Un pont en photo','Rejouer','Règles','Niveaux','Écart vertical ≤ 1','Poissons entre les rives. Touchez pour photographier.','Ralenti','Pause','Lecture','Image +','Annuler','Photo','Indice','Fermer','Niveau suivant','Au début','Vues {n}/{m}','Niveau {n}',
      'Première photo','Double pose','Allers-retours','Petits et grands sauts','Trois prises','Courants croisés',
      'Visez les poissons à hauteur de rive.','Reliez les marches en deux photos.','Reprenez le même poisson ailleurs.','Comblez les trous en trois photos.','Le papier reste en place. Visez le trou.','Alignez les dos sur les pointillés dorés.','Annulez et visez un autre endroit.','Trop haut. Annulez et réessayez.','Trop bas. Annulez et réessayez.','Trop loin. Annulez et comblez le trou.','Le pont est prêt !','Rivière traversée !','Toutes les rivières !','Photos {n} · Annulations {u}','Niveaux finis {n}/{m}  ·  ✦ {g}','Carotte en or !','Pont terminé !',
      'Touchez la scène ou le déclencheur. Chaque poisson laisse une marche en papier à hauteur de dos et continue de nager.','Le lapin ne marche que sur le papier. Gardez les marches proches, avec un écart vertical maximal d’une graduation. Le vert indique un passage.','Vous pouvez photographier en pause. Le ralenti divise la vitesse par quatre. Image + avance d’une image. Annuler fige la scène à la dernière prise.','Traversez sans indice ni annulation pour gagner une carotte en or.','Espace pour photographier, P pour la pause, S pour le ralenti, → pour avancer, Z pour annuler, H pour un indice, R pour rejouer et L pour les niveaux.','Manette A pour prendre une photo ou valider, B pour annuler ou revenir, X pour ralentir, Y pour avancer, Start pour la pause, LB pour les règles et RB pour un indice. Utilisez la croix pour naviguer et cliquez sur le stick droit pour rejouer.'
    ],
    de:[
      'Klick zur Brücke','Neustart','Anleitung','Level','Höhenabstand ≤ 1','Springende Fische. Zum Fotografieren tippen.','Zeitlupe','Pause','Weiter','Schritt','Zurück','Foto','Tipp','Schließen','Weiter','Von vorn','Film {n}/{m}','Level {n}',
      'Erstes Foto','Doppelbelichtung','Hin und her','Hoch und tief','Drei Fotos','Querströmung',
      'Fotografiere die Fische auf Uferhöhe.','Verbinde die Stufen mit zwei Fotos.','Fotografiere denselben Fisch an zwei Orten.','Schließe die Lücken mit drei Fotos.','Das Papier bleibt. Ziele auf die Lücke.','Bringe die Fische an die goldenen Linien.','Nimm das Foto zurück und ziele neu.','Zu hoch. Geh zurück und versuch es erneut.','Zu tief. Geh zurück und versuch es erneut.','Zu weit. Geh zurück und fülle die Lücke.','Die Brücke steht!','Am anderen Ufer!','Alle Flüsse geschafft!','Fotos {n} · Zurück {u}×','Geschafft {n}/{m}  ·  ✦ {g}','Goldene Möhre!','Brücke fertig!',
      'Tippe aufs Bild oder den Auslöser. Auf Höhe jedes Fischrückens bleibt eine Papierstufe. Die Fische schwimmen weiter.','Der Hase läuft nur auf Papier. Die Lücken müssen klein sein. Der Höhenunterschied darf höchstens einen Teilstrich betragen. Grün zeigt mögliche Schritte.','Fotografieren geht auch in der Pause. Die Zeitlupe läuft mit ¼ Tempo. Schritt geht ein Bild weiter. Zurück hält beim letzten Foto an.','Schaffe es ohne Tipp und ohne Zurück, um eine goldene Möhre zu bekommen.','Leertaste für ein Foto, P für Pause, S für Zeitlupe, → für einen Schritt, Z für Zurück, H für einen Tipp, R für Neustart und L für Level.','Gamepad A für Foto oder Auswahl, B für Zurück, X für Zeitlupe, Y für einen Schritt, Start für Pause, LB für Hilfe, RB für einen Tipp. Mit dem Steuerkreuz wählen und für einen Neustart den rechten Stick drücken.'
    ],
    es:[
      'Puente de fotos','Reintentar','Cómo jugar','Niveles','Desnivel ≤ 1','Peces entre dos orillas. Toca para hacer una foto.','Lento','Pausa','Seguir','Avanzar','Deshacer','Foto','Pista','Cerrar','Siguiente','Desde el inicio','Fotos {n}/{m}','Nivel {n}',
      'Primera foto','Doble exposición','Vaivén','Saltos desiguales','Tres tomas','A contracorriente',
      'Haz la foto con los peces a la altura de la orilla.','Une los peldaños con dos fotos.','Fotografía al mismo pez en dos sitios.','Cierra los huecos con tres fotos.','El papel se queda. Apunta al hueco.','Alinea los lomos con las rayas doradas.','Deshaz la foto y apunta a otro sitio.','Muy alto. Deshaz la foto e inténtalo de nuevo.','Muy bajo. Deshaz la foto e inténtalo de nuevo.','Muy lejos. Deshaz la foto y llena el hueco.','¡Puente conectado!','¡Cruzaste el río!','¡Todos los ríos!','Fotos {n} · Deshechas {u}','Superados {n}/{m}  ·  ✦ {g}','¡Zanahoria de oro!','¡Puente completo!',
      'Toca la escena o el botón de disparo. Cada pez deja un peldaño de papel a la altura del lomo y sigue nadando.','El conejo solo pisa el papel. Deja huecos cortos y un desnivel máximo de una marca en la orilla. El verde indica pasos posibles.','También puedes hacer fotos en pausa. El modo lento va a ¼ de velocidad. Avanzar mueve un fotograma. Deshacer pausa la escena en la última foto.','Cruza sin pistas ni deshacer fotos para ganar una zanahoria de oro.','Espacio para la foto, P para pausa, S para cámara lenta, → para avanzar, Z para deshacer, H para una pista, R para reiniciar y L para niveles.','Mando A para foto o confirmar, B para deshacer o volver, X para cámara lenta, Y para avanzar, Start para pausa, LB para ayuda y RB para una pista. Usa la cruceta en los menús y pulsa la palanca derecha para reiniciar.'
    ],
    'pt-BR':[
      'Ponte de fotos','Reiniciar','Como jogar','Fases','Desnível ≤ 1','Peixes entre margens. Toque para fotografar.','Lento','Pausa','Voltar','Avançar','Desfazer','Foto','Dica','Fechar','Próxima fase','Do começo','Fotos {n}/{m}','Fase {n}',
      'Primeira foto','Dupla exposição','Vai e vem','Saltos desiguais','Três fotos','Correntezas',
      'Fotografe os peixes na altura da margem.','Ligue os degraus com duas fotos.','Fotografe o mesmo peixe em dois lugares.','Preencha os espaços com três fotos.','O papel fica. Mire no espaço vazio.','Alinhe os peixes com os traços dourados.','Desfaça a foto e mire em outro lugar.','Alto demais. Desfaça e tente de novo.','Baixo demais. Desfaça e tente de novo.','Longe demais. Desfaça e preencha o vão.','Ponte ligada!','Você atravessou!','Todos os rios vencidos!','Fotos {n} · Desfeitas {u}','Concluídas {n}/{m}  ·  ✦ {g}','Cenoura de ouro!','Ponte completa!',
      'Toque na cena ou no obturador. Cada peixe deixa um degrau de papel na altura do dorso e continua nadando.','O coelho só pisa no papel. Mantenha vãos curtos e desníveis de até uma marca da margem. O verde indica passos possíveis.','Dá para fotografar na pausa. O modo lento usa ¼ da velocidade. Avançar passa um quadro. Desfazer pausa a cena na última foto.','Atravesse sem dicas nem fotos desfeitas para ganhar uma cenoura de ouro.','Espaço para foto, P para pausa, S para câmera lenta, → para avançar, Z para desfazer, H para dica, R para reiniciar e L para fases.','Controle A para foto ou confirmar, B para desfazer ou voltar, X para câmera lenta, Y para avançar, Start para pausa, LB para ajuda e RB para dica. Use o direcional nos menus e pressione o analógico direito para reiniciar.'
    ]
  };
  const extra='stars classic toggle aim more link miss detour starClear starWin swap ready high low far pickInfo starRule'.split(' ');
  const starLines={
    'zh-CN':[
      '摘星','普通','切换普通与摘星模式 · C / RT','鱼背圆点进入星框时拍照，再连通两岸。','还有星框没拍到，试试慢放。','星台拍齐了，让小兔踩着星台过河。','没拍进星框。撤回，对准鱼背圆点。','走不到星台，撤回补桥。','摘到 {n} 颗星，小兔过河啦！','摘星成功！','换星位','可以过河',
      '上坡太高（{x} 格），撤回再拍。','下坡太低（{x} 格），撤回再拍。','间距是步幅的 {x} 倍，撤回补桥。',
      '每关有四种星位。再点当前关可换题。小圆点记录每种星位的成绩。',
      '摘星时，把鱼背圆点拍进每个星框。星星落在纸影上，小兔必须踩到它们才能过河。按 C 或手柄 RT 切换模式，各自保留进度。'
    ],
    en:[
      'Star hunt','Classic','Switch modes · C / RT','Snap a back dot inside each star box. Build a path through them.','A star box is empty. Try slow motion.','Now link the stars to both banks.','Missed a box. Undo and aim the dot.','Star off the path. Undo and reconnect it.','Bunny landed on all the stars ({n})!','Stars collected!','New targets','Ready to cross',
      'Up {x} steps. Undo and try lower.','Down {x} steps. Undo and try higher.','Gap is {x} times the limit. Undo and fill it.',
      'Four layouts per level. Tap the current level again to change targets. The dots track each layout.',
      'In Star hunt, photograph a fish’s back dot inside each star box. Bunny must step on every starred print. C or RT switches modes. Each keeps its own progress.'
    ],
    ja:[
      '星集め','通常','モード切替 · C / RT','魚の背の点が星の枠に入ったら撮影しよう。','まだ空の星枠があるよ。スローでねらおう。','星の足場と両岸をつなごう。','枠の外だよ。戻して背の点を合わせよう。','星まで届かないよ。戻してつなごう。','星を全部踏んだよ（{n}個）！','星集め成功！','星の配置を変える','渡れるよ',
      '上りが{x}目盛。戻してもっと低く。','下りが{x}目盛。戻してもっと高く。','間隔が限界の{x}倍。戻して埋めよう。',
      '各面に4種類の配置があります。今の面をもう一度選ぶと配置が変わります。丸は各配置の成績です。',
      '星集めでは魚の背の点が星の枠に入ったら撮影します。星の付いた足場をすべて踏みましょう。CかRTでモードを切り替え、進み具合は別々に保存されます。'
    ],
    ko:[
      '별 모으기','기본','모드 전환 · C / RT','물고기 등의 점이 별 칸에 들어오면 찍으세요.','빈 별 칸이 있어요. 느리게 찍어 보세요.','이제 별 발판을 양쪽 강둑에 이으세요.','칸을 빗나갔어요. 취소하고 점을 맞추세요.','별에 닿지 않아요. 취소하고 이으세요.','별 {n}개를 모두 밟았어요!','별 모으기 성공!','별 옮기기','건널 수 있어요',
      '{x}칸 올라가요. 취소하고 낮춰 보세요.','{x}칸 내려가요. 취소하고 높여 보세요.','간격이 한계의 {x}배예요. 취소하고 메우세요.',
      '단계마다 배치가 네 가지예요. 현재 단계를 다시 누르면 바뀌어요. 점은 배치별 기록이에요.',
      '별 모으기에서는 등 위의 점이 별 칸에 들어올 때 찍고 별이 있는 발판을 모두 밟으세요. C나 RT로 모드를 바꿔도 각각 진행 상황이 저장돼요.'
    ],
    fr:[
      'Étoiles','Classique','Changer de mode · C / RT','Visez chaque cadre étoilé avec le point du dos.','Cadre vide. Essayez le ralenti.','Reliez les étoiles aux deux rives.','Cadre manqué. Annulez et visez avec le point.','Étoile hors parcours. Annulez et reliez-la.','Toutes les étoiles ({n}) ont été touchées !','Étoiles gagnées !','Autres cibles','Passage libre',
      'Montée de {x} crans. Annulez et visez plus bas.','Descente de {x} crans. Annulez et visez plus haut.','Écart de {x} fois la limite. Annulez et comblez-le.',
      'Quatre parcours par niveau. Retouchez le niveau en cours pour changer de cibles. Les points indiquent vos résultats.',
      'En mode Étoiles, photographiez le point du dos dans chaque cadre. Le lapin doit marcher sur toutes les marches étoilées. C ou RT change de mode. Les progrès sont sauvegardés séparément.'
    ],
    de:[
      'Sternjagd','Klassik','Modus wechseln · C / RT','Triff jeden Sternrahmen mit dem Rückenpunkt.','Ein Rahmen ist leer. Nutze die Zeitlupe.','Verbinde die Sterne mit beiden Ufern.','Rahmen verfehlt. Zurück und neu zielen.','Stern abseits. Zurück und neu verbinden.','Alle Sterne betreten ({n})!','Sterne gesammelt!','Neue Ziele','Weg frei',
      '{x} Stufen hoch. Zurück und tiefer zielen.','{x} Stufen runter. Zurück und höher zielen.','Lücke beim {x}-fachen Limit. Zurück und füllen.',
      'Vier Varianten pro Level. Wähle das aktuelle Level erneut für neue Ziele. Punkte zeigen die Ergebnisse.',
      'Bei der Sternjagd muss der Punkt auf dem Fischrücken beim Foto im Rahmen sein. Der Hase muss alle Sternstufen betreten. C oder RT wechselt den Modus. Fortschritte werden getrennt gespeichert.'
    ],
    es:[
      'Estrellas','Clásico','Cambiar de modo · C / RT','Fotografía el punto del lomo dentro de cada marco.','Falta un marco. Prueba a cámara lenta.','Conecta las estrellas con las dos orillas.','Fuera del marco. Deshaz y apunta con el punto.','Estrella aislada. Deshaz y conéctala.','¡Pisaste todas las estrellas ({n})!','¡Estrellas ganadas!','Otros marcos','Puedes cruzar',
      'Subida de {x} marcas. Deshaz y apunta más bajo.','Bajada de {x} marcas. Deshaz y apunta más alto.','Distancia de {x} veces el límite. Deshaz y acércate.',
      'Cuatro variantes por nivel. Vuelve a tocar el nivel actual para cambiar los marcos. Los puntos indican el progreso.',
      'En Estrellas, fotografía el punto del lomo dentro de cada marco. El conejo debe pisar todos los peldaños con estrella. Cambia de modo con C o RT. El progreso se guarda por separado.'
    ],
    'pt-BR':[
      'Estrelas','Clássico','Trocar de modo · C / RT','Fotografe o ponto do dorso dentro de cada moldura.','Falta uma moldura. Tente o modo lento.','Ligue as estrelas às duas margens.','Fora da moldura. Desfaça e alinhe o ponto.','Estrela isolada. Desfaça e ligue o caminho.','Pisou em todas as estrelas ({n})!','Estrelas coletadas!','Novos alvos','Pode atravessar',
      'Subida de {x} marcas. Desfaça e mire mais baixo.','Descida de {x} marcas. Desfaça e mire mais alto.','Distância de {x} vezes o limite. Desfaça e aproxime.',
      'Quatro variantes por fase. Toque de novo na fase atual para trocar os alvos. Os pontos mostram seu progresso.',
      'Em Estrelas, fotografe o ponto do dorso dentro de cada moldura. O coelho precisa pisar em todos os degraus com estrela. C ou RT troca de modo. Cada modo salva seu progresso.'
    ]
  };
  const aligned={
    'zh-CN':'星框对准了，可以拍照！',
    en:'Star lined up. Take a shot!',
    ja:'星の枠に入ったよ。撮影しよう！',
    ko:'별 칸에 들어왔어요. 지금 찍으세요!',
    fr:'Étoile en vue. Prenez la photo !',
    de:'Stern im Rahmen. Jetzt fotografieren!',
    es:'¡Estrella alineada! Haz la foto.',
    'pt-BR':'Estrela alinhada. Tire a foto!'
  };
  const starMedal={
    'zh-CN':'不用提示或撤回就能赢得金星。',
    en:'Win a gold star without hints or undos.',
    ja:'ヒントと「戻す」を使わずに渡ると金の星を獲得。',
    ko:'힌트나 취소 없이 건너면 황금별을 받아요.',
    fr:'Traversez sans indice ni annulation pour gagner une étoile en or.',
    de:'Für einen Goldstern brauchst du den Weg ohne Tipp und ohne Zurück.',
    es:'Cruza sin pistas ni deshacer fotos para ganar una estrella de oro.',
    'pt-BR':'Atravesse sem dicas nem fotos desfeitas para ganhar uma estrela de ouro.'
  };
  BooplandI18n.register('shutter-bridge',Object.fromEntries(Object.entries(lines).map(([lang,values])=>
    [lang,Object.fromEntries([...keys.map((key,i)=>[key,values[i]]),...extra.map((key,i)=>[key,starLines[lang][i]]),['starMedal',starMedal[lang]],['aligned',aligned[lang]]])])));
})();
