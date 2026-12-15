(() => {
  if (!window.BooplandI18n) return;
  const messages = {
    'zh-CN': {
      title: '熄灯之后', intro: '轻点一盏灯，让它和上下左右的邻灯一起翻转。试着熄灭整块招牌。',
      goal: '让所有星灯变成弯月', difficulty: '难度', easy: '入门', medium: '进阶', hard: '挑战', lit: '亮灯数', moves: '步数',
      on: '亮灯', off: '灭灯', hint: '提示一步', undo: '撤一步', reset: '重开原题', new: '换一题',
      help: '玩法', close: '关闭', boardName: '灯牌', cell: '第 {row} 行，第 {col} 列，{state}',
      hintAt: '下一步，点第 {row} 行、第 {col} 列带虚线框的灯。', marked: '提示位置',
      helpHint: '星芒表示亮灯，弯月表示灭灯。提示会用虚线圈出下一盏要点的灯。重开可以从原题再试一次。',
      keys: '键盘操作时，用 Tab 进入灯牌，方向键选灯，回车或空格翻灯。',
      win: '招牌熄灭了', winDetail: '用了 {moves} 步，街角归于宁静。', next: '下一块招牌',
      started: '新灯牌，{size} × {size}。', restarted: '已还原原题。', undone: '已撤回上一步。',
      progress: '亮灯 {lit} 盏，已走 {moves} 步。'
    },
    en: {
      title: 'After Lights Out', intro: 'Tap a lamp to flip it and its neighbours above, below, left and right. Turn off every light on the sign.',
      goal: 'Turn all stars into moons', difficulty: 'Difficulty', easy: 'Starter', medium: 'Advanced', hard: 'Challenge', lit: 'Lamps lit', moves: 'Moves',
      on: 'On', off: 'Off', hint: 'Get a hint', undo: 'Undo', reset: 'Restart', new: 'New puzzle',
      help: 'How to play', close: 'Close', boardName: 'Light-up sign', cell: 'Row {row}, column {col}, {state}',
      hintAt: 'Next, tap the outlined lamp in row {row}, column {col}.', marked: 'Hint',
      helpHint: 'Stars are on and crescents are off. A hint marks one lamp with a dashed outline. Restart to try the same puzzle again.',
      keys: 'Tab to the sign, choose a lamp with the arrow keys, then press Enter or Space to switch it.',
      win: 'Lights out', winDetail: 'The street is quiet after {moves} moves.', next: 'Next sign',
      started: 'New {size} × {size} sign.', restarted: 'Original puzzle restored.', undone: 'Last move undone.',
      progress: '{lit} lamps lit. Moves so far: {moves}.'
    },
    ja: {
      title: '灯りが消えたあと', intro: 'ランプを押すと、そのランプと上下左右のランプが切り替わります。看板の灯りをすべて消しましょう。',
      goal: '星をすべて三日月に', difficulty: '難易度', easy: '入門', medium: '応用', hard: '挑戦', lit: '点灯数', moves: '手数',
      on: '点灯', off: '消灯', hint: '次の一手', undo: '一手戻す', reset: '最初から', new: '別の問題',
      help: '遊び方', close: '閉じる', boardName: '電飾看板', cell: '{row} 行 {col} 列、{state}',
      hintAt: '次は {row} 行 {col} 列の点線で囲まれたランプを押しましょう。', marked: 'ヒント',
      helpHint: '星は点灯、三日月は消灯を表します。ヒントを使うと次に押すランプが点線で囲まれます。「最初から」で同じ問題に再挑戦できます。',
      keys: 'Tab で看板に移動し、矢印キーでランプを選び、Enter またはスペースで切り替えます。',
      win: 'すべて消えました', winDetail: '{moves} 手で街角が静かになりました。', next: '次の看板へ',
      started: '{size} × {size} の新しい看板です。', restarted: '元の問題に戻しました。', undone: '一手戻しました。',
      progress: '点灯中は {lit} 個、現在 {moves} 手です。'
    },
    ko: {
      title: '불이 꺼진 뒤', intro: '등 하나를 누르면 그 등과 상하좌우의 등이 함께 바뀝니다. 간판의 불을 모두 꺼 보세요.',
      goal: '모든 별을 초승달로', difficulty: '난이도', easy: '입문', medium: '심화', hard: '도전', lit: '켜진 등', moves: '누른 횟수',
      on: '켜짐', off: '꺼짐', hint: '다음 수 힌트', undo: '한 수 취소', reset: '다시 시작', new: '새 문제',
      help: '게임 방법', close: '닫기', boardName: '전등 간판', cell: '{row}행 {col}열, {state}',
      hintAt: '다음은 {row}행 {col}열에서 점선으로 표시한 등을 누르세요.', marked: '힌트',
      helpHint: '별은 켜진 등, 초승달은 꺼진 등입니다. 힌트를 누르면 다음에 누를 등 하나에 점선이 생깁니다. 다시 시작하면 같은 문제를 풀 수 있습니다.',
      keys: 'Tab으로 간판에 들어가 방향키로 등을 고르고 Enter나 스페이스바로 전환하세요.',
      win: '모두 꺼졌어요', winDetail: '{moves}번 만에 거리가 고요해졌어요.', next: '다음 간판',
      started: '새 {size} × {size} 간판입니다.', restarted: '처음 문제로 돌아갔습니다.', undone: '마지막 수를 취소했습니다.',
      progress: '켜진 등 {lit}개, 누른 횟수 {moves}회.'
    },
    fr: {
      title: 'Tous feux éteints', intro: 'Touchez une lampe pour inverser son état et celui de ses voisines en croix. Éteignez toute l’enseigne.',
      goal: 'Des lunes à la place des étoiles', difficulty: 'Difficulté', easy: 'Initiation', medium: 'Avancé', hard: 'Défi', lit: 'Allumées', moves: 'Coups',
      on: 'Allumée', off: 'Éteinte', hint: 'Un indice', undo: 'Annuler', reset: 'Rejouer', new: 'Autre grille',
      help: 'Règles du jeu', close: 'Fermer', boardName: 'Enseigne lumineuse', cell: 'Ligne {row}, colonne {col}, {state}',
      hintAt: 'Touchez la lampe en pointillé, ligne {row}, colonne {col}.', marked: 'Indice',
      helpHint: 'Une étoile brille, un croissant est éteint. L’indice entoure en pointillé la prochaine lampe à toucher. « Rejouer » rétablit la grille de départ.',
      keys: 'Accédez à l’enseigne avec Tab, choisissez une lampe avec les flèches et actionnez-la avec Entrée ou Espace.',
      win: 'Tout est éteint', winDetail: 'La rue retrouve son calme en {moves} coups.', next: 'Enseigne suivante',
      started: 'Nouvelle enseigne de {size} × {size}.', restarted: 'Grille de départ rétablie.', undone: 'Dernier coup annulé.',
      progress: 'Lampes allumées : {lit}. Coups joués : {moves}.'
    },
    de: {
      title: 'Lichter aus', intro: 'Tippe auf eine Lampe. Sie und ihre direkten Nachbarn oben, unten, links und rechts schalten um. Lösche alle Lichter.',
      goal: 'Nur Monde statt Sterne', difficulty: 'Stufe', easy: 'Einstieg', medium: 'Aufbau', hard: 'Profi', lit: 'Lichter an', moves: 'Züge',
      on: 'An', off: 'Aus', hint: 'Ein Tipp', undo: 'Zurück', reset: 'Neustart', new: 'Neues Rätsel',
      help: 'Spielregeln', close: 'Schließen', boardName: 'Leuchtschild', cell: 'Zeile {row}, Spalte {col}, {state}',
      hintAt: 'Tippe auf die gestrichelt umrandete Lampe in Zeile {row}, Spalte {col}.', marked: 'Tipp',
      helpHint: 'Ein Stern leuchtet, eine Mondsichel ist aus. Ein Tipp markiert die nächste Lampe mit einer gestrichelten Linie. Mit „Neustart“ setzt du dasselbe Rätsel zurück.',
      keys: 'Mit Tab zum Schild wechseln, mit den Pfeiltasten eine Lampe wählen und mit Eingabe oder Leertaste schalten.',
      win: 'Alle Lichter aus', winDetail: 'Nach {moves} Zügen kehrt Ruhe ein.', next: 'Nächstes Schild',
      started: 'Neues Schild mit {size} × {size} Lampen.', restarted: 'Ausgangsrätsel wiederhergestellt.', undone: 'Letzter Zug zurückgenommen.',
      progress: '{lit} Lampen leuchten. Bisherige Züge: {moves}.'
    },
    es: {
      title: 'Luces apagadas', intro: 'Toca una luz para cambiar su estado y el de sus vecinas en cruz. Apaga todas las luces del letrero.',
      goal: 'Cambia estrellas por lunas', difficulty: 'Dificultad', easy: 'Inicial', medium: 'Avanzado', hard: 'Reto', lit: 'Encendidas', moves: 'Jugadas',
      on: 'Encendida', off: 'Apagada', hint: 'Una pista', undo: 'Deshacer', reset: 'Reiniciar', new: 'Otro puzle',
      help: 'Cómo jugar', close: 'Cerrar', boardName: 'Letrero luminoso', cell: 'Fila {row}, columna {col}, {state}',
      hintAt: 'Toca la luz marcada en la fila {row}, columna {col}.', marked: 'Pista',
      helpHint: 'Las estrellas están encendidas y las lunas apagadas. La pista marca con una línea discontinua la siguiente luz. «Reiniciar» recupera el puzle original.',
      keys: 'Usa Tab para ir al letrero, las flechas para elegir una luz e Intro o Espacio para cambiarla.',
      win: 'Todo apagado', winDetail: 'La calle queda en calma en {moves} jugadas.', next: 'Siguiente letrero',
      started: 'Nuevo letrero de {size} × {size}.', restarted: 'Se ha restaurado el puzle original.', undone: 'Última jugada deshecha.',
      progress: 'Luces encendidas: {lit}. Jugadas: {moves}.'
    },
    'pt-BR': {
      title: 'Luzes apagadas', intro: 'Toque em uma luz para inverter seu estado e o das vizinhas acima, abaixo e dos lados. Apague todo o letreiro.',
      goal: 'Troque estrelas por luas', difficulty: 'Nível', easy: 'Inicial', medium: 'Avançado', hard: 'Desafio', lit: 'Luzes acesas', moves: 'Jogadas',
      on: 'Acesa', off: 'Apagada', hint: 'Uma dica', undo: 'Desfazer', reset: 'Reiniciar', new: 'Novo jogo',
      help: 'Como jogar', close: 'Fechar', boardName: 'Letreiro luminoso', cell: 'Linha {row}, coluna {col}, {state}',
      hintAt: 'Toque na luz com contorno tracejado na linha {row}, coluna {col}.', marked: 'Dica',
      helpHint: 'As estrelas estão acesas e as luas estão apagadas. A dica marca a próxima luz com um contorno tracejado. Use “Reiniciar” para voltar ao início do mesmo jogo.',
      keys: 'Use Tab para chegar ao letreiro, as setas para escolher a luz e Enter ou Espaço para alternar.',
      win: 'Tudo apagado', winDetail: 'A rua ficou tranquila em {moves} jogadas.', next: 'Próximo letreiro',
      started: 'Novo letreiro de {size} × {size}.', restarted: 'O jogo original foi restaurado.', undone: 'A última jogada foi desfeita.',
      progress: 'Luzes acesas: {lit}. Jogadas: {moves}.'
    }
  };
  const extra = {
    story: ["章节","Chapters","章を選ぶ","챕터","Chapitres","Kapitel","Capítulos","Capítulos"],
    daily: ["每日","Daily","今日の問題","오늘의 문제","Du jour","Täglich","Diario","Diário"],
    classic: ["经典","Classic","定番","클래식","Classique","Klassisch","Clásico","Clássico"],
    choose: ["选关","Levels","問題選択","선택","Niveaux","Auswahl","Niveles","Fases"],
    week: ["近七日","Last 7 days","過去7日間","지난 7일","7 jours","7 Tage","7 días","7 dias"],
    localDay: ["按本地日期每天换题。","A new sign at local midnight.","現地時間の午前0時に更新。","현지 자정에 바뀝니다.","Nouvelle grille à minuit, heure locale.","Neues Rätsel um Mitternacht (Ortszeit).","Cambia a medianoche, hora local.","Troca à meia-noite no horário local."],
    cross: ["十字","Cross","十字","십자","Croix","Kreuz","Cruz","Cruz"],
    diagonal: ["斜角","Diagonals","斜め","대각선","Diagonales","Diagonal","Diagonal","Diagonal"],
    beam: ["光束","Beams","光線","광선","Rayons","Strahlen","Rayos","Raios"],
    wrap: ["穿边","Wrap","ループ","이어진 끝","Boucle","Umlauf","Bucle","Volta"],
    mixed: ["双印","Two marks","二つの印","두 기호","Duo","Zwei Zeichen","Dúo","Dupla"],
    crossRule: ["点一盏灯，它和上下左右的邻灯一起翻转。","Tap to flip a lamp and its neighbours in a +.","押したランプと上下左右の隣が反転します。","누른 등과 바로 위아래, 좌우의 등이 바뀌어요.","Touchez une lampe pour l’inverser avec ses voisines en +.","Tippe eine Lampe an. Sie und direkte Nachbarn im + wechseln.","Toca una luz para cambiarla junto con sus vecinas en +.","Toque numa luz para inverter ela e as vizinhas em +."],
    diagonalRule: ["点一盏灯，它和四个斜角的邻灯一起翻转。","Tap a lamp to flip it and its diagonal neighbours.","押したランプと斜めに隣り合うランプが反転します。","누른 등과 대각선으로 이웃한 등이 바뀌어요.","La lampe touchée et ses voisines en diagonale s’inversent.","Tippe, um die Lampe und ihre diagonalen Nachbarn umzuschalten.","Cambia la luz que toques y sus vecinas en diagonal.","A luz tocada e suas vizinhas na diagonal se invertem."],
    beamRule: ["点一盏灯，沿横竖两线全部翻转，遇空位就停。","Tap to flip the whole row and column. Gaps stop the beams.","押した所から縦横に反転。空白で止まります。","가로세로 줄이 모두 바뀌며 빈칸에서 멈춰요.","Toute la ligne et la colonne s’inversent jusqu’aux trous.","Die ganze Zeile und Spalte wechseln bis zur nächsten Lücke.","Cambia toda la fila y columna. Los huecos cortan el rayo.","Inverta a linha e a coluna. Os espaços interrompem o raio."],
    wrapRule: ["点灯翻转十字邻域，越过边缘连到对侧，空位不翻。","Flip a +. Neighbours beyond an edge wrap around. Skip gaps.","十字に反転。端は反対側につながり、空白は無視します。","십자로 바뀌고 가장자리는 반대편에 연결돼요. 빈칸은 제외해요.","Inversez un +. Les bords opposés se touchent. Ignorez les trous.","Schalte ein +. Am Rand zählt die Gegenseite. Lücken bleiben leer.","Cambia en +. Los bordes opuestos se unen. Ignora los huecos.","Inverta em +. As bordas opostas se unem. Ignore os espaços."],
    mixedRule: ["看所点灯的角标。+ 翻自身和直邻，× 翻自身和斜邻。","Flip the tapped lamp and its neighbours in the marked + or ×.","押したランプと、印の方向（＋または×）の隣が反転します。","누른 등과 표시된 + 또는 × 방향의 이웃 등이 바뀌어요.","La lampe et ses voisines changent selon son signe + ou ×.","Die Lampe und ihre Nachbarn wechseln gemäß ihrem + oder ×.","Cambia la luz y sus vecinas según la marca + o × que pulses.","Inverta a luz e suas vizinhas conforme o sinal + ou × tocado."],
    crossTip: ["图中虚线是按下的位置，金色是联动范围。试着点第一行下方的灯，逐行消去上面的星。","The dashed lamp flips the gold area. Press just below each star in the top row, then work down.","点線を押すと金色の範囲が反転。上段の星の真下を押し、順に下へ。","점선 등을 누르면 금빛 칸이 바뀌어요. 윗줄 별 바로 아래를 눌러 한 줄씩 내려가세요.","Le pointillé inverse la zone dorée. Appuyez sous les étoiles du haut puis descendez ligne par ligne.","Die gestrichelte Lampe schaltet den goldenen Bereich. Drücke jeweils unter die Sterne der obersten Reihe und arbeite dich nach unten.","La luz punteada cambia la zona dorada. Pulsa bajo las estrellas de la fila superior y ve bajando.","A luz tracejada inverte a área dourada. Toque abaixo de cada estrela da primeira linha e siga para baixo."],
    diagonalTip: ["虚线处只翻金色格。想象黑白棋盘，斜邻总是同色，可以分两组解。","The dashed lamp flips gold tiles. Diagonals keep the same checkerboard colour. Solve each colour separately.","点線を押すと金の部分が反転。市松模様の同じ色ごとに解けます。","점선은 금빛 칸만 바꿔요. 체스판처럼 두 색으로 나누어 따로 풀어 보세요.","Le pointillé inverse les cases dorées. Comme sur un damier, traitez chaque couleur séparément.","Gestrichelt schaltet Gold. Auf einem Schachbrett bleiben Diagonalen gleichfarbig. Löse jede Farbe für sich.","La luz punteada cambia las doradas. Imagina un tablero de ajedrez y resuelve cada color por separado.","O contorno tracejado inverte as casas douradas. Imagine um tabuleiro de xadrez e resolva cada cor em separado."],
    beamTip: ["虚线处翻整段金色灯。两束光交叉处翻两次会复原，有时需要先点亮更多星。","The dashed lamp flips the gold lines. Two beams cancel at a crossing. Sometimes you need more stars first.","点線で金の線が反転。二つの光線が重なると元に戻るので、一度星を増やす手もあります。","점선을 누르면 금빛 줄이 바뀌어요. 두 광선의 교차점은 그대로라서 별을 먼저 늘려야 할 수도 있어요.","Le pointillé inverse les lignes dorées. Deux rayons se neutralisent au croisement. Il faut parfois allumer plus d’étoiles.","Gestrichelt schaltet die goldenen Linien. Zwei Strahlen heben sich am Schnittpunkt auf. Manchmal brauchst du erst mehr Sterne.","La luz punteada cambia las líneas doradas. Dos rayos se anulan en su cruce. A veces conviene encender más estrellas primero.","O tracejado inverte as linhas douradas. Dois raios se anulam no cruzamento. Às vezes é melhor acender mais estrelas primeiro."],
    wrapTip: ["虚线处翻金色格。检查四个角，角上的一次点击能同时跨过两条边。","The dashed lamp flips the gold tiles. A corner can reach across two edges at once.","点線で金色の所が反転。角からは二つの端を同時に越えられます。","점선은 금빛 칸을 바꿔요. 모서리는 두 가장자리를 동시에 넘을 수 있어요.","Le pointillé inverse les cases dorées. Un coin peut franchir deux bords à la fois.","Gestrichelt schaltet Gold. Von einer Ecke aus kannst du zwei Ränder zugleich überqueren.","La luz punteada cambia las doradas. Una esquina puede cruzar dos bordes a la vez.","O tracejado inverte as casas douradas. Um canto pode cruzar duas bordas de uma só vez."],
    mixedTip: ["虚线处翻金色格。先找只能由自己翻转的 + 灯，再处理 × 灯。","The dashed lamp flips gold tiles. Each + can only flip itself among the + lamps. Set those first, then solve ×.","点線が金色の範囲を反転。＋のランプを変えられるのは自分だけ。まず＋、次に×を解きましょう。","점선은 금빛 칸을 바꿔요. + 등은 자기 자신만 바꿀 수 있으니 먼저 맞춘 뒤 ×를 푸세요.","Le pointillé inverse les cases dorées. Chaque + ne peut être changé que par lui-même. Réglez les + avant les ×.","Gestrichelt schaltet Gold. Jedes + lässt sich nur selbst schalten. Löse die + vor den ×.","La luz punteada cambia las doradas. Solo cada + puede cambiarse a sí misma. Resuelve las + antes que las ×.","O tracejado inverte as casas douradas. Cada + só muda quando tocado. Resolva os + antes dos ×."],
    par: ["最少步","Minimum","最短","최소","Minimum","Minimum","Mínimo","Mínimo"],
    best: ["最佳","Best","ベスト","최고","Record","Rekord","Mejor","Recorde"],
    plan: ["试走","Plan","試し打ち","미리 보기","Essai","Planen","Probar","Testar"],
    draftHelp: ["点灯预演，再点取消标记。确认时按编号走，熄完即停。","Tap to preview. Tap again to unmark. Apply in order until dark.","押して予測、再度押すと解除。確定で番号順に消灯まで進みます。","눌러서 미리 보고 다시 눌러 해제하세요. 적용하면 순서대로 불이 꺼질 때까지 진행해요.","Touchez pour simuler, retouchez pour retirer. Appliquez dans l’ordre jusqu’à extinction.","Antippen zum Testen, erneut zum Abwählen. Ausführen folgt den Zahlen bis alles aus ist.","Toca para probar, repite para quitar. Aplica en orden hasta apagar todo.","Toque para testar e de novo para retirar. Aplique em ordem até apagar tudo."],
    apply: ["确认试走","Apply","確定","적용","Appliquer","Ausführen","Aplicar","Aplicar"],
    cancel: ["取消","Cancel","取消","취소","Annuler","Abbrechen","Cancelar","Cancelar"],
    redo: ["重做","Redo","やり直す","다시 실행","Rétablir","Wiederholen","Rehacer","Refazer"],
    required: ["最短必选","Required","必須","필수","Indispensable","Nötig","Necesaria","Necessária"],
    possible: ["最短可选","One option","候補","후보","Une option","Eine Option","Opción","Opção"],
    effect: ["点虚线处（{row} 行 {col} 列），熄 {off} 盏，亮 {on} 盏。","Tap the ring ({row}, {col}). {off} go off, {on} light up.","点線の{row}行{col}列で{off}個消え、{on}個点灯。","점선({row}행 {col}열)을 누르면 {off}개가 꺼지고 {on}개가 켜져요.","Pointillé ({row}, {col}) · {off} s’éteignent, {on} s’allument.","Ring ({row}, {col}) antippen. {off} gehen aus, {on} gehen an.","Toca el círculo ({row}, {col}). Se apagan {off} y se encienden {on}.","Toque no círculo ({row}, {col}). Apagam-se {off} e acendem-se {on}."],
    perfect: ["恰好最少步","Fewest moves!","最短クリア","최소 횟수 성공","Minimum atteint","Optimal gelöst","¡Mínimo logrado!","Mínimo atingido!"],
    solo: ["独立","Unaided","自力","스스로","Sans aide","Ohne Tipp","Sin pista","Sem dica"],
    used: ["用过提示","Hint used","ヒント使用","힌트 사용","Avec indice","Mit Tipp","Con pista","Com dica"],
    review: ["复盘","Review","振り返る","복기","Revoir","Rückblick","Repasar","Rever"],
    myRoute: ["我的路线","My moves","自分の手","내 경로","Mes coups","Meine Züge","Mis pasos","Meus passos"],
    variant: ["最短方案","Shortest set","最短の組","최단 조합","Solution minimale","Kürzeste Lösung","Solución mínima","Solução mínima"],
    medals: ["✓ 已解开。★ 不用提示并达到最少步。重开可重新挑战。","✓ Solved. ★ Finish in the fewest moves without hints. Restart for a fresh attempt.","✓ クリア。★ ヒントなしで最短クリア。初めから再挑戦できます。","✓ 완료. ★ 힌트 없이 최소 횟수로 성공. 다시 시작해 도전하세요.","✓ Résolu. ★ Minimum de coups sans indice. Rejouez pour réessayer.","✓ Gelöst. ★ Minimum ohne Tipp. Ein Neustart gibt dir einen neuen Versuch.","✓ Resuelto. ★ Mínimo de jugadas sin pistas. Reinicia para volver a intentarlo.","✓ Resolvido. ★ Mínimo de jogadas sem dicas. Reinicie para tentar de novo."],
    parity: ["顺序不影响最终灯光，同一盏点两次会抵消。提示按当前局面计算，必选表示每种最短方案都要点它。","Order does not affect the result. Two taps cancel. Hints use the current board. Required lamps appear in every shortest set.","順序は自由で同じ所を2回押すと元通り。ヒントの「必須」は今の全最短解に含まれます。","순서와 상관없이 두 번 누르면 원래대로예요. 필수 힌트는 현재 모든 최단 해법에 포함돼요.","L’ordre est libre. Deux appuis s’annulent. Une lampe indispensable figure dans toutes les solutions minimales de la position actuelle.","Die Reihenfolge ist egal. Zweimal tippen hebt sich auf. Nötige Lampen gehören jetzt zu jeder kürzesten Lösung.","El orden no importa. Dos toques se anulan. Una luz necesaria aparece en todas las soluciones mínimas actuales.","A ordem não importa. Dois toques se anulam. Uma luz necessária faz parte de todas as soluções mínimas atuais."],
    pause: ["暂停","Pause","一時停止","일시 정지","Pause","Pause","Pausa","Pausa"],
    resume: ["继续","Resume","続ける","계속","Reprendre","Weiter","Continuar","Continuar"],
    prev: ["上一章","Previous chapter","前の章","이전 장","Chapitre précédent","Vorheriges Kapitel","Capítulo anterior","Capítulo anterior"],
    forward: ["下一章","Next chapter","次の章","다음 장","Chapitre suivant","Nächstes Kapitel","Capítulo siguiente","Próximo capítulo"],
    volatile: ["仅本次有效","Not saved","保存不可","저장 불가","Non enregistré","Ungespeichert","Sin guardar","Sem salvar"],
    confirm: ["换经典题？","New classic sign?","定番を入れ替えますか？","클래식 문제 교체","Nouvelle grille ?","Neues Rätsel?","¿Otro clásico?","Novo clássico?"],
    replace: ["会替换同尺寸经典题的进度，章节和每日保留。","This replaces the classic puzzle of this size. Chapters and daily signs are kept.","同サイズの定番の進行を置き換えます。章と毎日の問題は残ります。","같은 크기의 클래식 문제만 교체합니다. 챕터와 일일 문제는 남아요.","Remplace la grille classique de cette taille. Les chapitres et défis du jour sont conservés.","Ersetzt das klassische Rätsel dieser Größe. Kapitel und Tagesrätsel bleiben erhalten.","Reemplaza el clásico de este tamaño. Se conservan los capítulos y los retos diarios.","Substitui o clássico deste tamanho. Capítulos e desafios diários são mantidos."]
  };
  Object.values(messages).forEach((dict,i)=>{
    for (const [key,translations] of Object.entries(extra)) dict[key]=translations[i];
  });
  for (const entry of Object.values(messages)) entry.pageTitle = entry.title + ' · BOOPLAND';
  BooplandI18n.register('lightsOut', messages);
})();
