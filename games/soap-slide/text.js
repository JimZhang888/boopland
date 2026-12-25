(() => {
  const messages = {};
  // Keep the same order in every column, including accessible control names.
  const keys = [
    'title levels help close undo restart hint mute unmute up right down left',
    'level moves target mud read start gone puzzle basic clear early wall puddle mat splashed',
    'dead hintMove win perfect finish summary next resume saved earlier later total',
    'playRule stainRule dishRule poolRule matRule starRule',
    'first rims water flowers pair master'
  ].join(' ').split(' ');
  function add(code, rows) {
    const strings = rows.join('|').split('|');
    if (keys.length!==strings.length) throw Error(code);
    messages[code] = Object.fromEntries(keys.map((k,i)=>[k,strings[i]]));
  }
  add('zh-CN', [
    '肥皂溜冰场|选关|怎么玩|关闭|撤回|重来|提示|关闭音效|开启音效|上|右|下|左',
    '第 {n} 关|{n} 步|三星目标 {n} 步|剩余污渍 {n} 处|第 {n} 关，肥皂在第 {y} 行第 {x} 列，剩余 {m} 处污渍|向右滑，碰到泥点就停。|擦过的格子，再滑回来就停不住了。|四块污渍，能五步回盒吗？|擦掉泥点，再滑进绿色皂盒。|洗净啦，滑回绿色皂盒！|皂盒也能刹车，先去洗完吧。|蓝砖是池壁，贴着它停下。|滑过蓝水坑，折返擦掉新泥点。|黄色防滑垫，每次都能停。|水坑溅出了泥点，回来时能刹车了。',
    '少了刹车点，撤一步试试。|往{dir}滑，最快还要 {n} 步。|洗得真干净！|最短路线！|全都洗净啦！|用了 {n} 步 · 最短 {par} 步|下一关|继续|进度仅本次有效|上一组|下一组|已完成 {n}/{total}',
    '滑动、点落点或按方向键，让肥皂直线滑行。|碰到泥点会停下并擦掉它，回程就不能在这里刹车。|池壁和皂盒也能刹车。洗净所有泥点后，滑进绿盒。|滑过水坑会留下泥点，记得回来擦。|黄色防滑垫每次都能刹车。|最短路线得三星，多一两步得两星。可随时撤回。',
    '初次打滑|瓷砖转角|水坑飞溅|防滑小花|借力回转|溜冰高手'
  ]);
  add('en', [
    'Soap Slide|Levels|How to play|Close|Undo|Restart|Hint|Mute|Sound on|Up|Right|Down|Left',
    'Level {n}|Moves {n}|3 stars in {n} moves|Spots left: {n}|Level {n}, soap at row {y}, column {x}, {m} spots left|Swipe right. The mud will stop you.|Clean tiles don’t stop you on the way back.|Four spots. Can you finish in five moves?|Clean every spot, then slide into the green dish.|All clean! Slide into the green dish.|The dish stops you too. Finish cleaning first.|Blue tiles are walls. Stop just before them.|Cross a puddle, then return to clean the mud.|Yellow mats stop you every time.|A new spot! Use it to stop on the way back.',
    'No way to finish. Undo a move.|Slide {dir} · Moves left: {n}|Squeaky clean!|A perfect glide!|All levels clean!|Moves: {n} · Minimum: {par}|Next level|Continue|This session only|Previous set|Next set|Cleared {n}/{total}',
    'Swipe, tap a landing tile or use the arrow keys to slide in a straight line.|Mud stops the soap once. After that you’ll slide right through.|Walls and the dish stop you too. Clean every spot and return to the green dish.|Cross each puddle to leave a spot, then come back to wipe it off.|Yellow mats stop you every time.|Take the shortest route for three stars. One or two extra moves earn two. Undo anytime.',
    'First slide|Tile corners|Splashes|Flower mats|Round trips|Master skater'
  ]);
  add('ja', [
    'せっけんスケート|ステージ|遊び方|閉じる|戻す|やり直す|ヒント|効果音をオフ|効果音をオン|上|右|下|左',
    '第{n}面|{n}手|{n}手で星3つ|残りの汚れ {n}か所|第{n}面、せっけんは{y}行{x}列、汚れは残り{m}か所|右にスワイプ。汚れで止まるよ。|一度ふいた場所ではもう止まれないよ。|汚れは4つ。5手で戻れるかな？|汚れを全部ふいて、緑のケースへ。|ピカピカ！緑のケースに戻ろう。|ケースでも止まるよ。残りの汚れをふこう。|青いタイルは壁。手前で止まるよ。|水たまりを通って、戻って泥をふこう。|黄色いマットでは何度でも止まれるよ。|泥がついたよ。戻るときに止まれるね。',
    '行き止まり。1手戻そう。|{dir}へ滑ろう。あと最短{n}手|ピカピカ！|最短ルート！|全ステージクリア！|{n}手でクリア · 最短{par}手|次の面へ|続ける|今回は保存されません|前の組|次の組|クリア {n}/{total}',
    'スワイプ、止まるマスをタップ、または矢印キーでまっすぐ滑るよ。|汚れで止まってふき取るよ。きれいなマスではもう止まれないよ。|壁やケースもブレーキになるよ。全部ふいて緑のケースへ。|水たまりを通ると泥が残るよ。戻ってふこう。|黄色いマットなら何度でも止まれるよ。|最短で星3つ、1～2手多いと星2つ。いつでも1手戻せるよ。',
    '初めての滑り|タイルの角|水しぶき|花マット|行ったり来たり|滑りの達人'
  ]);
  add('ko', [
    '비누 스케이트장|단계 선택|게임 방법|닫기|무르기|다시 시작|힌트|효과음 끄기|효과음 켜기|위|오른쪽|아래|왼쪽',
    '{n}단계|{n}회|{n}회에 별 3개|남은 얼룩 {n}개|{n}단계, 비누 위치 {y}행 {x}열, 남은 얼룩 {m}개|오른쪽으로 밀면 얼룩에서 멈춰요.|닦은 칸에서는 다시 멈출 수 없어요.|얼룩 4개를 닦고 다섯 번 만에 돌아갈까요?|얼룩을 다 닦고 초록색 비누 받침으로 가요.|깨끗해요! 초록색 비누 받침으로 돌아가요.|받침에서도 멈춰요. 남은 얼룩부터 닦아요.|파란 타일은 벽이에요. 바로 앞에서 멈춰요.|물웅덩이를 지나 다시 돌아와 진흙을 닦아요.|노란 매트에서는 매번 멈춰요.|새 얼룩이 생겼어요. 돌아올 때 멈출 수 있어요.',
    '이 길로는 못 끝내요. 한 수 물러 보세요.|{dir} 방향 · 최소 {n}회 남음|반짝반짝!|최단 경로 성공!|모든 단계 완료!|이동 {n}회 · 최소 {par}회|다음 단계|계속|이번 플레이만 저장|이전 묶음|다음 묶음|완료 {n}/{total}',
    '밀거나 멈출 칸을 눌러 보세요. 방향키로도 이동할 수 있어요.|얼룩에 닿으면 멈추고 닦아요. 닦은 칸은 다음에 그냥 지나가요.|벽과 받침에서도 멈춰요. 얼룩을 다 닦고 초록색 받침으로 돌아가요.|물웅덩이를 지나면 진흙이 남아요. 다시 와서 닦아 주세요.|노란 매트에서는 몇 번이든 멈출 수 있어요.|최단 경로는 별 3개, 1~2회 더 움직이면 별 2개예요. 언제든 무를 수 있어요.',
    '첫 미끄럼|타일 모퉁이|물보라|꽃 매트|돌고 돌아|스케이트 달인'
  ]);
  add('fr', [
    'Savon en piste|Niveaux|Comment jouer|Fermer|Annuler|Rejouer|Indice|Couper le son|Activer le son|Haut|Droite|Bas|Gauche',
    'Niv. {n}|Coups {n}|3 étoiles en {n} coups|Taches restantes : {n}|Niveau {n}, savon ligne {y}, colonne {x}, reste {m} taches|Glisse à droite. La tache va te freiner.|Une case propre ne te retient plus au retour.|Quatre taches. Sauras-tu rentrer en cinq coups ?|Efface les taches, puis rejoins le porte-savon vert.|Tout est propre ! Rejoins le porte-savon vert.|Le porte-savon te freine aussi. Finis le nettoyage.|Les blocs bleus te bloquent juste devant eux.|Traverse la flaque puis reviens effacer la boue.|Le tapis jaune t’arrête à chaque passage.|Une nouvelle tache ! Elle te freinera au retour.',
    'Sans issue. Annule le dernier coup.|Direction : {dir} · Coups restants : {n}|Tout propre !|Trajet parfait !|Tous les niveaux sont propres !|Coups : {n} · Minimum : {par}|Suivant|Continuer|Pour cette session|Série précédente|Série suivante|Terminés : {n}/{total}',
    'Glisse le doigt, touche la case d’arrivée ou utilise les flèches pour filer tout droit.|La tache te freine et disparaît. Au retour, tu glisses sans t’arrêter.|Les murs et le porte-savon te freinent aussi. Efface les taches puis rejoins le porte-savon vert.|Traverse chaque flaque et reviens nettoyer la boue laissée au passage.|Le tapis jaune t’arrête à chaque passage.|Le trajet le plus court vaut trois étoiles. Un ou deux coups de plus en valent deux. Tu peux annuler à tout moment.',
    'Première glisse|Coins carrelés|Éclaboussures|Tapis fleuris|Allers-retours|As de la glisse'
  ]);
  add('de', [
    'Seifenflitzer|Levelauswahl|Spielregeln|Schließen|Zurück|Neustart|Tipp|Ton aus|Ton an|Oben|Rechts|Unten|Links',
    'Level {n}|Züge {n}|3 Sterne in {n} Zügen|Flecken übrig: {n}|Level {n}, Seife in Zeile {y}, Spalte {x}, noch {m} Flecken|Wische nach rechts. Der Fleck bremst dich.|Saubere Fliesen bremsen dich nicht mehr.|Vier Flecken. Schaffst du es in fünf Zügen?|Wisch alles weg und rutsch in die grüne Schale.|Alles sauber! Ab in die grüne Schale.|Die Schale bremst auch. Wisch erst alles weg.|Blaue Steine sind Wände. Du hältst direkt davor.|Durch die Pfütze und zurück zum Schlammfleck.|Gelbe Matten bremsen dich jedes Mal.|Ein neuer Fleck! Er bremst dich auf dem Rückweg.',
    'Sackgasse! Nimm einen Zug zurück.|Nach {dir} · Züge bis zum Ziel: {n}|Blitzblank!|Kürzester Weg!|Alle Level geschafft!|Züge: {n} · Minimum: {par}|Weiter|Fortsetzen|Nur diese Sitzung|Vorige Gruppe|Nächste Gruppe|Gelöst: {n}/{total}',
    'Wische, tippe auf das Zielfeld oder nutze die Pfeiltasten. Die Seife rutscht geradeaus.|Ein Fleck bremst dich und verschwindet. Auf dem Rückweg rutschst du darüber hinweg.|Wände und Schale bremsen auch. Entferne alle Flecken und rutsch in die grüne Schale.|Rutsch durch jede Pfütze und wisch den neuen Schlammfleck auf dem Rückweg weg.|Auf gelben Matten hältst du jedes Mal an.|Der kürzeste Weg bringt drei Sterne, ein bis zwei Züge mehr bringen zwei. Du kannst Züge zurücknehmen.',
    'Erste Fahrt|Fliesenecken|Wasserspritzer|Blumenmatten|Hin und zurück|Eisprofis'
  ]);
  add('es', [
    'Jabón sobre hielo|Niveles|Cómo jugar|Cerrar|Deshacer|Reiniciar|Pista|Silenciar|Activar sonido|Arriba|Derecha|Abajo|Izquierda',
    'Nivel {n}|Mov. {n}|3 estrellas en {n} movimientos|Manchas restantes: {n}|Nivel {n}, jabón en fila {y}, columna {x}, quedan {m} manchas|Desliza a la derecha. La mancha te frenará.|La casilla limpia ya no te frena al volver.|Cuatro manchas. ¿Lo logras en cinco movimientos?|Limpia las manchas y vuelve a la jabonera verde.|¡Todo limpio! Vuelve a la jabonera verde.|La jabonera también frena. Termina de limpiar.|Los bloques azules te paran justo antes de tocarlos.|Cruza el charco y vuelve para limpiar el barro.|La alfombrilla amarilla siempre te frena.|¡Otra mancha! Te frenará al volver.',
    'Sin salida. Deshaz el último movimiento.|Dirección: {dir} · Movimientos restantes: {n}|¡Impecable!|¡Ruta perfecta!|¡Todo reluciente!|Movimientos: {n} · Mínimo: {par}|Siguiente|Continuar|Solo esta sesión|Grupo anterior|Grupo siguiente|Superados: {n}/{total}',
    'Desliza, toca la casilla de destino o usa las flechas para ir en línea recta.|Una mancha te frena y desaparece. Al volver pasarás de largo.|Las paredes y la jabonera también frenan. Limpia todo y vuelve a la jabonera verde.|Cruza cada charco y vuelve para limpiar el barro que dejes.|Las alfombrillas amarillas siempre te frenan.|La ruta más corta vale tres estrellas. Uno o dos movimientos extra te dan dos. Puedes deshacer cuando quieras.',
    'Primer impulso|Esquinas|Salpicaduras|Alfombrillas|Ida y vuelta|Patinaje experto'
  ]);
  add('pt-BR', [
    'Sabonete no gelo|Fases|Como jogar|Fechar|Desfazer|Reiniciar|Dica|Silenciar|Ativar som|Cima|Direita|Baixo|Esquerda',
    'Fase {n}|Mov. {n}|3 estrelas em {n} movimentos|Manchas restantes: {n}|Fase {n}, sabonete na linha {y}, coluna {x}, restam {m} manchas|Deslize para a direita. A mancha vai te parar.|O piso limpo não te segura na volta.|Quatro manchas. Consegue voltar em cinco jogadas?|Limpe as manchas e volte à saboneteira verde.|Tudo limpo! Volte à saboneteira verde.|A saboneteira também te para. Termine a limpeza.|Os blocos azuis te fazem parar logo antes deles.|Atravesse a poça e volte para limpar a lama.|O tapete amarelo sempre te faz parar.|Uma nova mancha! Ela vai te parar na volta.',
    'Sem saída. Desfaça a última jogada.|Direção: {dir} · Movimentos restantes: {n}|Um brinco!|Rota perfeita!|Todas as fases concluídas!|Movimentos: {n} · Mínimo: {par}|Próxima|Continuar|Só nesta sessão|Grupo anterior|Próximo grupo|Concluídas: {n}/{total}',
    'Deslize o dedo, toque na casa de destino ou use as setas para deslizar em linha reta.|Ao tocar na mancha, você para e limpa o piso. Na volta, passa direto.|As paredes e a saboneteira também te param. Limpe tudo e volte à saboneteira verde.|Passe por cada poça e volte para limpar a lama que ficou.|Os tapetes amarelos sempre te fazem parar.|O caminho mais curto vale três estrelas. Uma ou duas jogadas extras rendem duas. Você pode desfazer quando quiser.',
    'Primeiro deslize|Cantos|Respingos|Tapetes floridos|Ida e volta|Craque do gelo'
  ]);
  BooplandI18n.register('soap', messages);
})();