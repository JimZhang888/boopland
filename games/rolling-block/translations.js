(function (root) {
  'use strict';
  const messages = {
    'zh-CN': {
      title:'翻滚石块', help:'玩法手记', progress:'关卡进度', chooseLevel:'选择关卡', moves:'步数', par:'最优', best:'最佳', completed:'已完成', board:'石块桥面，可点相邻格、滑动或按方向键翻滚', directionControls:'滚动方向', up:'向上翻滚', down:'向下翻滚', left:'向左翻滚', right:'向右翻滚', undo:'撤销', restart:'重开', hint:'提示', next:'下一页', close:'关闭', begin:'开始翻滚',
      intro:'一本石桥手记，48 道小小的空间谜题。慢慢想，随时撤销。',
      ruleGoal:'石块尺寸为 1×1×2。只有直立落入深色圆孔才算过关；躺着可以跨过圆孔。石块的两端都必须有支撑。',
      ruleThin:'带交叉线的赭色薄板只能承受躺倒的石块，直立会压破。',
      ruleSoft:'圆形开关：任意姿态新压到时，切换同字母桥梁的开与关。',
      ruleHard:'方形开关：只有直立时才触发。AB 开关同时切换 A、B 两组桥。',
      ruleBridge:'桥梁实线表示已打开，虚线表示空缺。开关一直被压住时不会重复触发，离开再压会再次切换。',
      ruleOrder:'先检查整块石头的支撑与薄板，再同时触发新压下的开关，最后重新检查桥梁；空中开关救不了悬空的一端。',
      ruleControls:'点相邻格、滑动桥面或点方向按钮，每次翻滚一步。方向键或 WASD 也能翻滚。Z 或 Backspace 撤销，R 重开，H 提示，Esc 关闭弹层。进度自动保存。',
      ruleStars:'完成获得 ★，不使用提示且在最优步数 +4 步内获得 ★★，达到最优步数获得 ★★★。提示只显示下一步；不会自动移动。',
      chapter0:'01 · 学会转身', chapter1:'02 · 轻轻落下', chapter2:'03 · 桥的另一端', chapter3:'04 · 站稳再按', chapter4:'05 · 两座桥', chapter5:'06 · 连锁回响',
      tip0:'让石块直立落入圆孔。两端都要有路。', tip1:'赭色薄板上要躺着；先想好下一次起身。', tip2:'圆形 A 开关切换 A 桥。离开再压会关闭。', tip3:'方形 A 开关只接受直立的石块。', tip4:'圆形 A、方形 B：先铺好路，再换姿态。', tip5:'AB 同时切换两座桥；留意脚下的支撑。',
      level:'第 {n} / {total} 关', page:'手记 · {n}', levelButton:'第 {n} 关，{stars} 星', levelSummary:'已完成 {done} / {total} 关 · 可自由重玩每一页',
      ready:'让石块直立落入圆孔。', standing:'直立', horizontal:'横躺', vertical:'竖躺', state:'{pose} · A {a} · B {b}', simpleState:'{pose} · 走好下一步', on:'开', off:'关',
      edge:'掉出桥面了。撤销一步，换条路。', fragile:'薄板被压破了。请躺着通过。', bridge:'桥在脚下收起了。试试另一种开关顺序。',
      won:'稳稳落穴！', winDetail:'{moves} 步 · 最优 {par} 步\n{stars}', allWon:'整本手记完成！', allDetail:'48 座石桥都走通了。还能重玩，收集更多星星。', review:'翻阅手记',
      hintMove:'下一步：{direction} · 提示通关 ★', hintDead:'此处无路可达目标。撤销或重开，再试另一条路。', hintDone:'已落入目标，可以继续下一页。', saved:'自动续玩', noSave:'此浏览器未保存', recovered:'旧存档无法读取，已从第一页开始。', resumed:'已接着上次的脚步。', footer:'点相邻格 / 滑动 / 方向键 · Z 撤销',
      description:'石块{pose}，第 {row} 行、第 {col} 列；目标在第 {goalRow} 行、第 {goalCol} 列。{bridgeState}。{status}', noBridges:'本关没有开关桥', bridgeDescription:'A 桥{a}，B 桥{b}', playing:'进行中', failed:'失败，可撤销或重开', complete:'已完成',
      restartMessage:'回到本关起点。', undoMessage:'退回一步。'
    },
    en: {
      title:'Rolling Block', help:'Field notes', progress:'Level progress', chooseLevel:'Choose a level', moves:'Moves', par:'Perfect', best:'Best', completed:'Finished', board:'Stone bridge. Click an adjacent tile, swipe or use the arrow keys to roll.', directionControls:'Roll directions', up:'Roll up', down:'Roll down', left:'Roll left', right:'Roll right', undo:'Undo', restart:'Restart', hint:'Hint', next:'Next page', close:'Close', begin:"Let's roll",
      intro:'A notebook of stone bridges: 48 little spatial puzzles. Take your time; every move can be undone.',
      ruleGoal:'The block measures 1×1×2. Stand upright in the dark round hole to finish. You may lie across the hole. Both ends always need support.',
      ruleThin:'Ochre tiles with crossed lines are fragile. Cross them lying down; standing upright breaks them.',
      ruleSoft:'Round switches toggle bridges with the same letter when newly pressed in any orientation.',
      ruleHard:'Square switches work only while standing upright. An AB switch toggles both A and B bridges together.',
      ruleBridge:'Solid bridges are open; dashed outlines are gaps. Holding a switch does not trigger it again. Leave and return to toggle again.',
      ruleOrder:'The whole landing is checked for support and fragile tiles first. New switches then fire together, and bridge support is checked again. A switch cannot rescue an unsupported end.',
      ruleControls:'Click or tap an adjacent tile, swipe the board or use the direction buttons to roll once. Arrow keys and WASD also work. Z or Backspace to undo, R to restart, H for a hint, Esc to close. Progress saves automatically.',
      ruleStars:'Finish for ★. Without hints, finish within perfect +4 moves for ★★ or in the perfect number for ★★★. A hint reveals one next move; it never moves the block.',
      chapter0:'01 · Finding your feet', chapter1:'02 · A gentle landing', chapter2:'03 · Across the gap', chapter3:'04 · Stand and press', chapter4:'05 · Two bridges', chapter5:'06 · Chain reactions',
      tip0:'Stand upright in the hole. Both ends need a path.', tip1:'Lie down on ochre tiles; plan where to stand again.', tip2:'The round A switch toggles bridge A. Returning turns it off.', tip3:'The square A switch needs an upright block.', tip4:'Round A, square B: build a path, then turn.', tip5:'AB toggles both bridges. Watch the support below you.',
      level:'Level {n} / {total}', page:'FIELD NOTES · {n}', levelButton:'Level {n}, {stars} stars', levelSummary:'{done} / {total} finished · Revisit any page',
      ready:'Stand upright in the round hole.', standing:'Upright', horizontal:'Lying across', vertical:'Lying lengthwise', state:'{pose} · A {a} · B {b}', simpleState:'{pose} · Plan your next roll', on:'on', off:'off',
      edge:'Off the edge. Undo a move and find another route.', fragile:'The thin tile broke. Cross it lying down.', bridge:'A bridge closed beneath you. Try a different switch order.',
      won:'A perfect landing!', winDetail:'{moves} moves · Perfect {par}\n{stars}', allWon:'Notebook complete!', allDetail:'All 48 bridges crossed. Revisit the pages to collect more stars.', review:'Browse pages',
      hintMove:'Next: {direction} · Assisted ★', hintDead:'No path to the hole from here. Undo or restart to try another route.', hintDone:'You reached the hole. Turn to the next page.', saved:'Progress saved', noSave:'Saving unavailable', recovered:'The old save could not be read. Starting from page one.', resumed:'Picking up where you left off.', footer:'Tap a tile / swipe / arrows · Z to undo',
      description:'Block {pose}, row {row}, column {col}; goal at row {goalRow}, column {goalCol}. {bridgeState}. {status}', noBridges:'No switch bridges in this level', bridgeDescription:'Bridge A {a}, bridge B {b}', playing:'Playing', failed:'Failed; undo or restart', complete:'Complete', restartMessage:'Back to the starting tile.', undoMessage:'One move back.'
    },
    ja: {
      title:'ころがる石', help:'遊び方の手帳', progress:'ステージの進み具合', chooseLevel:'ステージを選ぶ', moves:'手数', par:'最短', best:'記録', completed:'クリア', board:'石の橋。隣のマスを押すか、スワイプか矢印キーで転がします', directionControls:'転がす方向', up:'上に転がす', down:'下に転がす', left:'左に転がす', right:'右に転がす', undo:'戻す', restart:'やり直す', hint:'ヒント', next:'次のページ', close:'閉じる', begin:'転がしてみよう',
      intro:'石橋の手帳に、48 の小さな空間パズル。ゆっくり考えて、いつでも一手戻せます。',
      ruleGoal:'石は 1×1×2 の直方体です。濃い丸穴に立った状態で入るとクリア。寝たまま穴をまたぐこともできます。両端に必ず足場が必要です。',
      ruleThin:'交差線のある黄土色の床は薄い床です。寝かせて通りましょう。立つと割れます。',
      ruleSoft:'丸いスイッチは、どの姿勢でも新しく踏むと、同じ文字の橋を開閉します。',
      ruleHard:'四角いスイッチは、立ったときだけ反応します。AB は A と B の橋を同時に切り替えます。',
      ruleBridge:'実線の橋は通行可能、破線は空白です。踏み続けても再作動しません。離れてから踏むと再び切り替わります。',
      ruleOrder:'着地する全体の足場と薄い床を確認し、新しく踏んだスイッチを同時に作動させ、再び橋の足場を確認します。空中の端はスイッチで救えません。',
      ruleControls:'隣のマスをクリックまたはタップすると一度転がります。スワイプ、方向ボタン、矢印キー、WASD でも操作できます。Z または Backspace で一手戻す、R でやり直し、H でヒント、Esc で閉じます。進行は自動保存されます。',
      ruleStars:'クリアで ★。ヒントなしで最短 +4 手以内なら ★★、最短なら ★★★。ヒントは次の一手だけを表示し、自動では動きません。',
      chapter0:'01 · 向きを変えて', chapter1:'02 · そっと着地', chapter2:'03 · 橋の向こうへ', chapter3:'04 · 立って押す', chapter4:'05 · 二つの橋', chapter5:'06 · 連鎖の響き',
      tip0:'丸穴に立って入りましょう。両端に足場が必要です。', tip1:'黄土色の床は寝て通過。次に立つ場所を考えましょう。', tip2:'丸い A で A 橋を切り替えます。踏み直すと閉じます。', tip3:'四角い A は立った石だけに反応します。', tip4:'丸い A、四角い B。足場を整えて向きを変えましょう。', tip5:'AB は両方の橋を切り替えます。足元に注意。',
      level:'ステージ {n} / {total}', page:'手帳 · {n}', levelButton:'ステージ {n}、星 {stars} 個', levelSummary:'{done} / {total} クリア · どのページも遊べます',
      ready:'丸穴に立った状態で入りましょう。', standing:'直立', horizontal:'横向きに寝る', vertical:'縦向きに寝る', state:'{pose} · A {a} · B {b}', simpleState:'{pose} · 次の一手を考えよう', on:'開', off:'閉',
      edge:'橋から落ちました。一手戻して別の道を。', fragile:'薄い床が割れました。寝かせて通りましょう。', bridge:'足元の橋が閉じました。押す順番を変えてみましょう。',
      won:'ぴったり着地！', winDetail:'{moves} 手 · 最短 {par} 手\n{stars}', allWon:'手帳を完成！', allDetail:'48 の橋をすべて渡りました。もう一度遊んで星を集めましょう。', review:'手帳を見る',
      hintMove:'次の一手：{direction} · ヒント使用 ★', hintDead:'ここから穴に届く道がありません。戻すか、やり直しましょう。', hintDone:'穴に到着しました。次のページへ進めます。', saved:'自動保存', noSave:'保存できません', recovered:'前の記録を読み込めませんでした。最初のページから始めます。', resumed:'前回の続きから再開しました。', footer:'隣のマス / スワイプ / 矢印 · Z で戻す',
      description:'石は{pose}、{row} 行 {col} 列。目標は {goalRow} 行 {goalCol} 列。{bridgeState}。{status}', noBridges:'このステージに開閉橋はありません', bridgeDescription:'A 橋は{a}、B 橋は{b}', playing:'プレイ中', failed:'失敗。戻すか、やり直せます', complete:'クリア', restartMessage:'出発点に戻りました。', undoMessage:'一手戻しました。'
    },
    ko: {
      title:'구르는 돌', help:'놀이 수첩', progress:'단계 진행', chooseLevel:'단계 선택', moves:'이동', par:'최단', best:'기록', completed:'완료', board:'돌다리. 옆 칸을 누르거나 스와이프 또는 방향키로 돌을 굴리세요.', directionControls:'굴리는 방향', up:'위로 굴리기', down:'아래로 굴리기', left:'왼쪽으로 굴리기', right:'오른쪽으로 굴리기', undo:'되돌리기', restart:'다시', hint:'힌트', next:'다음 쪽', close:'닫기', begin:'굴려 보기',
      intro:'돌다리 수첩 속 48개의 작은 공간 퍼즐. 천천히 생각하고 언제든 한 수 되돌리세요.',
      ruleGoal:'돌은 1×1×2 직육면체입니다. 짙은 원형 구멍에 똑바로 서서 들어가면 성공합니다. 누운 채 구멍을 걸쳐도 됩니다. 양 끝에 발판이 있어야 합니다.',
      ruleThin:'교차선이 있는 황토색 칸은 얇은 바닥입니다. 누워서 지나가세요. 서면 부서집니다.',
      ruleSoft:'둥근 스위치는 어떤 자세든 새로 밟으면 같은 글자의 다리를 열거나 닫습니다.',
      ruleHard:'네모 스위치는 똑바로 섰을 때만 작동합니다. AB 스위치는 A와 B 다리를 동시에 전환합니다.',
      ruleBridge:'실선 다리는 열려 있고 점선은 빈틈입니다. 계속 누르고 있으면 다시 작동하지 않습니다. 떠났다가 다시 밟으면 전환됩니다.',
      ruleOrder:'먼저 돌 전체의 지지와 얇은 바닥을 확인하고, 새로 누른 스위치를 동시에 작동한 뒤 다리 지지를 다시 확인합니다. 공중에 뜬 한쪽은 스위치로 구할 수 없습니다.',
      ruleControls:'옆 칸을 클릭하거나 탭하면 돌이 한 번 굴러갑니다. 스와이프, 방향 버튼, 방향키 또는 WASD로도 움직일 수 있습니다. Z 또는 Backspace로 되돌리기, R로 재시작, H로 힌트, Esc로 창을 닫습니다. 진행은 자동 저장됩니다.',
      ruleStars:'완료하면 ★. 힌트 없이 최단 +4수 이내면 ★★, 최단이면 ★★★. 힌트는 다음 한 수만 알려주며 돌을 자동으로 움직이지 않습니다.',
      chapter0:'01 · 방향 익히기', chapter1:'02 · 살며시 내려놓기', chapter2:'03 · 다리 건너편', chapter3:'04 · 서서 누르기', chapter4:'05 · 두 개의 다리', chapter5:'06 · 이어지는 변화',
      tip0:'구멍에 똑바로 서세요. 양 끝에 길이 있어야 합니다.', tip1:'황토색 칸에서는 누우세요. 다시 설 곳을 생각하세요.', tip2:'둥근 A 스위치가 A 다리를 전환합니다. 다시 밟으면 닫힙니다.', tip3:'네모 A 스위치는 똑바로 선 돌에만 반응합니다.', tip4:'둥근 A, 네모 B. 길을 열고 자세를 바꾸세요.', tip5:'AB는 두 다리를 함께 바꿉니다. 발밑을 확인하세요.',
      level:'단계 {n} / {total}', page:'수첩 · {n}', levelButton:'단계 {n}, 별 {stars}개', levelSummary:'{done} / {total} 완료 · 어느 쪽이든 다시 도전',
      ready:'둥근 구멍에 똑바로 서서 들어가세요.', standing:'서 있음', horizontal:'가로로 누움', vertical:'세로로 누움', state:'{pose} · A {a} · B {b}', simpleState:'{pose} · 다음 움직임을 생각하세요', on:'열림', off:'닫힘',
      edge:'다리 밖으로 떨어졌어요. 한 수 되돌려 다른 길을 찾으세요.', fragile:'얇은 바닥이 부서졌어요. 누워서 지나가세요.', bridge:'발밑의 다리가 닫혔어요. 스위치 순서를 바꿔 보세요.',
      won:'안정적인 착지!', winDetail:'{moves}수 · 최단 {par}수\n{stars}', allWon:'수첩 완성!', allDetail:'48개의 돌다리를 모두 건넜습니다. 다시 도전해 별을 더 모으세요.', review:'수첩 보기',
      hintMove:'다음 수: {direction} · 힌트 사용 ★', hintDead:'여기서는 목표로 갈 수 없어요. 되돌리거나 다시 시작하세요.', hintDone:'구멍에 도착했어요. 다음 쪽으로 가세요.', saved:'자동 저장', noSave:'저장할 수 없음', recovered:'이전 저장을 읽지 못했어요. 첫 쪽부터 시작합니다.', resumed:'지난번에 멈춘 곳에서 이어갑니다.', footer:'옆 칸 누르기 / 스와이프 / 방향키 · Z 되돌리기',
      description:'돌 {pose}, {row}행 {col}열. 목표 {goalRow}행 {goalCol}열. {bridgeState}. {status}', noBridges:'이 단계에는 스위치 다리가 없습니다', bridgeDescription:'A 다리 {a}, B 다리 {b}', playing:'진행 중', failed:'실패. 되돌리거나 다시 시작하세요', complete:'완료', restartMessage:'시작점으로 돌아왔습니다.', undoMessage:'한 수 되돌렸습니다.'
    },
    fr: {
      title:'Bloc en balade', help:'Carnet de jeu', progress:'Progression', chooseLevel:'Choisir un niveau', moves:'Coups', par:'Optimal', best:'Record', completed:'Terminés', board:'Pont de pierre. Touchez une case voisine, balayez ou utilisez les flèches.', directionControls:'Directions', up:'Rouler vers le haut', down:'Rouler vers le bas', left:'Rouler à gauche', right:'Rouler à droite', undo:'Annuler', restart:'Rejouer', hint:'Indice', next:'Page suivante', close:'Fermer', begin:'En route',
      intro:'Un carnet de ponts de pierre : 48 petits casse-têtes. Prenez votre temps, chaque coup peut être annulé.',
      ruleGoal:'Le bloc mesure 1×1×2. Entrez debout dans le trou rond sombre pour finir. Il peut passer couché au-dessus du trou. Ses deux extrémités doivent être soutenues.',
      ruleThin:'Les cases ocre hachurées sont fragiles. Traversez-les couché : debout, le bloc les brise.',
      ruleSoft:'Un interrupteur rond bascule les ponts portant la même lettre quand on le presse à nouveau, quelle que soit la position du bloc.',
      ruleHard:'Les interrupteurs carrés exigent un bloc debout. AB bascule les ponts A et B en même temps.',
      ruleBridge:'Un pont plein est ouvert ; des pointillés signalent un vide. Maintenir un interrupteur ne le réactive pas. Quittez-le puis revenez pour le basculer.',
      ruleOrder:'On vérifie d’abord tout le support et les cases fragiles, puis les nouveaux interrupteurs agissent ensemble, et le support est vérifié à nouveau. Un interrupteur ne peut sauver une extrémité dans le vide.',
      ruleControls:'Cliquez ou appuyez sur une case voisine pour rouler une fois. Vous pouvez aussi balayer le plateau ou utiliser les boutons, les flèches ou WASD. Z ou Retour arrière pour annuler, R pour rejouer, H pour un indice, Échap pour fermer. Sauvegarde automatique.',
      ruleStars:'Terminez pour ★. Sans indice, obtenez ★★ avec au plus 4 coups de plus que l’optimal, ou ★★★ avec le score optimal. L’indice indique un seul coup et ne déplace pas le bloc.',
      chapter0:'01 · Trouver son équilibre', chapter1:'02 · Tout en douceur', chapter2:'03 · De l’autre côté', chapter3:'04 · Debout sur le bouton', chapter4:'05 · Deux ponts', chapter5:'06 · Réactions en chaîne',
      tip0:'Entrez debout dans le trou. Soutenez les deux extrémités.', tip1:'Restez couché sur l’ocre. Prévoyez où vous redresser.', tip2:'Le bouton rond A bascule le pont A. Y revenir le ferme.', tip3:'Le bouton carré A exige un bloc debout.', tip4:'A rond, B carré : ouvrez le chemin, puis tournez.', tip5:'AB bascule les deux ponts. Vérifiez votre appui.',
      level:'Niveau {n} / {total}', page:'CARNET · {n}', levelButton:'Niveau {n}, {stars} étoiles', levelSummary:'{done} / {total} terminés · Revisitez chaque page',
      ready:'Entrez debout dans le trou rond.', standing:'Debout', horizontal:'Couché en largeur', vertical:'Couché en longueur', state:'{pose} · A {a} · B {b}', simpleState:'{pose} · Préparez le prochain coup', on:'ouvert', off:'fermé',
      edge:'Hors du pont. Annulez et cherchez un autre chemin.', fragile:'La case fragile a cédé. Traversez-la couché.', bridge:'Le pont s’est fermé sous vous. Changez l’ordre des interrupteurs.',
      won:'Bien arrivé !', winDetail:'{moves} coups · Optimal {par}\n{stars}', allWon:'Carnet terminé !', allDetail:'Les 48 ponts sont traversés. Rejouez pour obtenir plus d’étoiles.', review:'Feuilleter',
      hintMove:'Prochain coup : {direction} · Avec aide ★', hintDead:'Aucun chemin vers le trou depuis ici. Annulez ou recommencez.', hintDone:'Vous avez atteint le trou. Passez à la page suivante.', saved:'Sauvegarde auto', noSave:'Sauvegarde indisponible', recovered:'Ancienne sauvegarde illisible. Retour à la première page.', resumed:'Reprise de votre partie.', footer:'Case voisine / balayage / flèches · Z pour annuler',
      description:'Bloc {pose}, ligne {row}, colonne {col} ; but ligne {goalRow}, colonne {goalCol}. {bridgeState}. {status}', noBridges:'Pas de pont mobile dans ce niveau', bridgeDescription:'Pont A {a}, pont B {b}', playing:'En cours', failed:'Échec ; annulez ou rejouez', complete:'Terminé', restartMessage:'Retour à la case de départ.', undoMessage:'Un coup annulé.'
    },
    de: {
      title:'Rollender Stein', help:'Spielnotizen', progress:'Fortschritt', chooseLevel:'Level wählen', moves:'Züge', par:'Optimal', best:'Rekord', completed:'Gelöst', board:'Steinbrücke. Nachbarfeld antippen, wischen oder Pfeiltasten drücken.', directionControls:'Rollrichtungen', up:'Nach oben rollen', down:'Nach unten rollen', left:'Nach links rollen', right:'Nach rechts rollen', undo:'Zurück', restart:'Neustart', hint:'Tipp', next:'Nächste Seite', close:'Schließen', begin:'Losrollen',
      intro:'Ein Notizbuch voller Steinbrücken: 48 kleine Raumrätsel. Lass dir Zeit, jeder Zug lässt sich zurücknehmen.',
      ruleGoal:'Der Block ist 1×1×2 groß. Er muss aufrecht in das dunkle runde Loch fallen. Liegend kann er darüber rollen. Beide Enden brauchen immer eine Auflage.',
      ruleThin:'Die ockerfarbenen Felder mit Kreuzlinien sind dünn. Rolle liegend darüber; aufrecht brechen sie.',
      ruleSoft:'Runde Schalter schalten Brücken mit demselben Buchstaben um, sobald sie neu gedrückt werden, unabhängig von der Lage.',
      ruleHard:'Eckige Schalter reagieren nur auf einen aufrechten Block. AB schaltet die Brücken A und B gleichzeitig um.',
      ruleBridge:'Durchgezogene Brücken sind offen, gestrichelte sind Lücken. Gedrückt halten löst nichts erneut aus. Verlassen und erneut betreten schaltet wieder um.',
      ruleOrder:'Zuerst werden die ganze Auflage und dünne Felder geprüft. Dann wirken neue Schalter gleichzeitig, danach wird die Auflage erneut geprüft. Ein Schalter rettet kein Ende über dem Abgrund.',
      ruleControls:'Klicke oder tippe auf ein Nachbarfeld, um einmal zu rollen. Du kannst auch wischen oder die Richtungsknöpfe, Pfeiltasten oder WASD nutzen. Z oder Rücktaste zum Zurücknehmen, R für Neustart, H für einen Tipp, Esc zum Schließen. Fortschritt wird automatisch gespeichert.',
      ruleStars:'Lösen gibt ★. Ohne Tipps gibt es bis optimal +4 Züge ★★, bei optimaler Zugzahl ★★★. Ein Tipp zeigt einen nächsten Zug und bewegt den Block nicht.',
      chapter0:'01 · Die Richtung finden', chapter1:'02 · Sanft landen', chapter2:'03 · Über die Lücke', chapter3:'04 · Aufrecht drücken', chapter4:'05 · Zwei Brücken', chapter5:'06 · Kettenreaktionen',
      tip0:'Aufrecht ins Loch. Beide Enden brauchen einen Weg.', tip1:'Auf Ocker liegen bleiben. Plane, wo du dich aufrichtest.', tip2:'Der runde Schalter A schaltet Brücke A. Erneutes Betreten schließt sie.', tip3:'Der eckige Schalter A braucht einen aufrechten Block.', tip4:'A rund, B eckig: erst den Weg öffnen, dann drehen.', tip5:'AB schaltet beide Brücken. Achte auf deine Auflage.',
      level:'Level {n} / {total}', page:'NOTIZEN · {n}', levelButton:'Level {n}, {stars} Sterne', levelSummary:'{done} / {total} gelöst · Jede Seite ist wieder spielbar',
      ready:'Rolle aufrecht in das runde Loch.', standing:'Aufrecht', horizontal:'Quer liegend', vertical:'Längs liegend', state:'{pose} · A {a} · B {b}', simpleState:'{pose} · Plane deinen nächsten Zug', on:'offen', off:'zu',
      edge:'Über den Rand gerollt. Nimm den Zug zurück.', fragile:'Das dünne Feld ist gebrochen. Überquere es liegend.', bridge:'Die Brücke schloss sich unter dir. Ändere die Schalterreihenfolge.',
      won:'Sicher gelandet!', winDetail:'{moves} Züge · Optimal {par}\n{stars}', allWon:'Notizbuch vollständig!', allDetail:'Alle 48 Brücken geschafft. Spiele erneut und sammle weitere Sterne.', review:'Seiten ansehen',
      hintMove:'Nächster Zug: {direction} · Mit Hilfe ★', hintDead:'Von hier führt kein Weg zum Loch. Nimm Züge zurück oder starte neu.', hintDone:'Du bist im Ziel. Blättere zur nächsten Seite.', saved:'Automatisch gespeichert', noSave:'Speichern nicht verfügbar', recovered:'Alter Spielstand unlesbar. Beginn auf Seite eins.', resumed:'Deine Partie wird fortgesetzt.', footer:'Feld antippen / wischen / Pfeile · Z zurück',
      description:'Block {pose}, Zeile {row}, Spalte {col}; Ziel Zeile {goalRow}, Spalte {goalCol}. {bridgeState}. {status}', noBridges:'Keine Schaltbrücken in diesem Level', bridgeDescription:'Brücke A {a}, Brücke B {b}', playing:'Läuft', failed:'Gescheitert; zurücknehmen oder neu starten', complete:'Gelöst', restartMessage:'Zurück auf dem Startfeld.', undoMessage:'Ein Zug zurückgenommen.'
    },
    es: {
      title:'Bloque rodante', help:'Cuaderno de juego', progress:'Progreso', chooseLevel:'Elegir nivel', moves:'Pasos', par:'Óptimo', best:'Récord', completed:'Resueltos', board:'Puente de piedra. Toca una casilla contigua, desliza o usa las flechas.', directionControls:'Direcciones', up:'Rodar arriba', down:'Rodar abajo', left:'Rodar a la izquierda', right:'Rodar a la derecha', undo:'Deshacer', restart:'Reiniciar', hint:'Pista', next:'Página siguiente', close:'Cerrar', begin:'A rodar',
      intro:'Un cuaderno de puentes de piedra: 48 pequeños rompecabezas. Piensa con calma; puedes deshacer cualquier paso.',
      ruleGoal:'El bloque mide 1×1×2. Entra de pie en el agujero redondo oscuro para terminar. Tumbado puede cruzar sobre él. Los dos extremos necesitan apoyo.',
      ruleThin:'Las casillas ocres con líneas cruzadas son frágiles. Crúzalas tumbado; de pie las romperás.',
      ruleSoft:'Los interruptores redondos alternan los puentes de su letra al pisarlos de nuevo, en cualquier postura.',
      ruleHard:'Los interruptores cuadrados solo funcionan de pie. AB alterna los puentes A y B a la vez.',
      ruleBridge:'Los puentes sólidos están abiertos; los contornos discontinuos son huecos. Mantener pulsado no repite la acción. Sal y vuelve para alternar otra vez.',
      ruleOrder:'Primero se comprueba todo el apoyo y las casillas frágiles. Después se activan juntos los interruptores nuevos y se revisa el apoyo. Un interruptor no salva un extremo en el vacío.',
      ruleControls:'Haz clic o toca una casilla contigua para rodar una vez. También puedes deslizar sobre el tablero o usar los botones de dirección, las flechas o WASD. Z o Retroceso para deshacer, R para reiniciar, H para una pista y Esc para cerrar. Guardado automático.',
      ruleStars:'Terminar da ★. Sin pistas, logra ★★ con hasta 4 pasos más que el óptimo, o ★★★ con el óptimo. La pista revela un solo paso, sin mover el bloque.',
      chapter0:'01 · Encontrar el rumbo', chapter1:'02 · Caer con suavidad', chapter2:'03 · Al otro lado', chapter3:'04 · Pulsar de pie', chapter4:'05 · Dos puentes', chapter5:'06 · Efectos en cadena',
      tip0:'Entra de pie en el agujero. Apoya ambos extremos.', tip1:'Túmbate en las casillas ocres. Planea dónde levantarte.', tip2:'El botón redondo A alterna el puente A. Volver lo cierra.', tip3:'El botón cuadrado A necesita el bloque de pie.', tip4:'A redondo, B cuadrado: abre el camino y gira.', tip5:'AB alterna ambos puentes. Vigila tu apoyo.',
      level:'Nivel {n} / {total}', page:'CUADERNO · {n}', levelButton:'Nivel {n}, {stars} estrellas', levelSummary:'{done} / {total} resueltos · Repite cualquier página',
      ready:'Entra de pie en el agujero redondo.', standing:'De pie', horizontal:'Tumbado horizontal', vertical:'Tumbado vertical', state:'{pose} · A {a} · B {b}', simpleState:'{pose} · Planea el siguiente paso', on:'abierto', off:'cerrado',
      edge:'Fuera del puente. Deshaz un paso y busca otro camino.', fragile:'La casilla frágil se rompió. Crúzala tumbado.', bridge:'El puente se cerró bajo ti. Cambia el orden de los interruptores.',
      won:'¡Buen aterrizaje!', winDetail:'{moves} pasos · Óptimo {par}\n{stars}', allWon:'¡Cuaderno completo!', allDetail:'Has cruzado los 48 puentes. Vuelve a jugar para reunir más estrellas.', review:'Ver páginas',
      hintMove:'Siguiente: {direction} · Con ayuda ★', hintDead:'Desde aquí no hay camino al agujero. Deshaz o reinicia.', hintDone:'Ya has llegado al agujero. Pasa de página.', saved:'Guardado automático', noSave:'No se puede guardar', recovered:'No se pudo leer la partida. Volvemos a la primera página.', resumed:'Seguimos donde lo dejaste.', footer:'Tocar / deslizar / flechas · Z deshacer',
      description:'Bloque {pose}, fila {row}, columna {col}; meta en fila {goalRow}, columna {goalCol}. {bridgeState}. {status}', noBridges:'Este nivel no tiene puentes con interruptor', bridgeDescription:'Puente A {a}, puente B {b}', playing:'En juego', failed:'Fallo; deshaz o reinicia', complete:'Completado', restartMessage:'De vuelta al inicio.', undoMessage:'Un paso deshecho.'
    },
    'pt-BR': {
      title:'Bloco rolante', help:'Caderno de jogo', progress:'Progresso', chooseLevel:'Escolher fase', moves:'Passos', par:'Ideal', best:'Recorde', completed:'Concluídas', board:'Ponte de pedra. Toque em uma casa vizinha, deslize ou use as setas.', directionControls:'Direções', up:'Rolar para cima', down:'Rolar para baixo', left:'Rolar para a esquerda', right:'Rolar para a direita', undo:'Desfazer', restart:'Reiniciar', hint:'Dica', next:'Próxima página', close:'Fechar', begin:'Vamos rolar',
      intro:'Um caderno de pontes de pedra: 48 pequenos desafios espaciais. Pense com calma; cada passo pode ser desfeito.',
      ruleGoal:'O bloco mede 1×1×2. Entre em pé no buraco redondo escuro para concluir. Deitado, ele pode passar por cima. As duas pontas precisam de apoio.',
      ruleThin:'Os pisos ocres com linhas cruzadas são frágeis. Passe deitado; em pé, eles se quebram.',
      ruleSoft:'Interruptores redondos alternam as pontes da mesma letra ao serem pressionados de novo, em qualquer posição.',
      ruleHard:'Interruptores quadrados só funcionam com o bloco em pé. AB alterna as pontes A e B ao mesmo tempo.',
      ruleBridge:'Pontes sólidas estão abertas; contornos tracejados são vãos. Manter pressionado não repete a ação. Saia e volte para alternar novamente.',
      ruleOrder:'Primeiro são verificados todo o apoio e os pisos frágeis. Depois, novos interruptores agem juntos, e o apoio é verificado outra vez. Um interruptor não salva uma ponta no vazio.',
      ruleControls:'Clique ou toque em uma casa vizinha para rolar uma vez. Também é possível deslizar no tabuleiro ou usar os botões de direção, as setas ou WASD. Z ou Backspace para desfazer, R para reiniciar, H para dica e Esc para fechar. O progresso é salvo automaticamente.',
      ruleStars:'Concluir rende ★. Sem dicas, até 4 passos além do ideal rende ★★; a contagem ideal rende ★★★. A dica mostra um único passo e não move o bloco.',
      chapter0:'01 · Encontrando o rumo', chapter1:'02 · Pouso suave', chapter2:'03 · Do outro lado', chapter3:'04 · Pressione em pé', chapter4:'05 · Duas pontes', chapter5:'06 · Reações em cadeia',
      tip0:'Entre em pé no buraco. Apoie as duas pontas.', tip1:'Deite nos pisos ocres. Planeje onde vai se levantar.', tip2:'O botão redondo A alterna a ponte A. Voltar a fecha.', tip3:'O botão quadrado A precisa do bloco em pé.', tip4:'A redondo, B quadrado: abra o caminho e vire.', tip5:'AB alterna as duas pontes. Observe o apoio.',
      level:'Fase {n} / {total}', page:'CADERNO · {n}', levelButton:'Fase {n}, {stars} estrelas', levelSummary:'{done} / {total} concluídas · Revise qualquer página',
      ready:'Entre em pé no buraco redondo.', standing:'Em pé', horizontal:'Deitado na horizontal', vertical:'Deitado na vertical', state:'{pose} · A {a} · B {b}', simpleState:'{pose} · Planeje o próximo passo', on:'aberta', off:'fechada',
      edge:'Fora da ponte. Desfaça um passo e busque outro caminho.', fragile:'O piso frágil quebrou. Passe por ele deitado.', bridge:'A ponte fechou sob você. Tente outra ordem dos interruptores.',
      won:'Pouso perfeito!', winDetail:'{moves} passos · Ideal {par}\n{stars}', allWon:'Caderno completo!', allDetail:'Você cruzou as 48 pontes. Jogue de novo para ganhar mais estrelas.', review:'Ver páginas',
      hintMove:'Próximo: {direction} · Com ajuda ★', hintDead:'Daqui não há caminho até o buraco. Desfaça ou reinicie.', hintDone:'Você chegou ao buraco. Vá para a próxima página.', saved:'Salvo automaticamente', noSave:'Não foi possível salvar', recovered:'O progresso antigo não pôde ser lido. Voltamos à primeira página.', resumed:'Continuando de onde você parou.', footer:'Tocar / deslizar / setas · Z desfazer',
      description:'Bloco {pose}, linha {row}, coluna {col}; alvo na linha {goalRow}, coluna {goalCol}. {bridgeState}. {status}', noBridges:'Esta fase não tem pontes com interruptor', bridgeDescription:'Ponte A {a}, ponte B {b}', playing:'Em jogo', failed:'Falhou; desfaça ou reinicie', complete:'Concluído', restartMessage:'De volta ao início.', undoMessage:'Um passo desfeito.'
    }
  };
  const additions = {
    'zh-CN': [
      '日题|主线|暂停|继续|重做|回放|退出|播放|下一步|尚缺 {n} 颗晶石|潮桥沉下了。看下一步的数字。|下一步 {n}|已传送|还需 {n} 步|先撤销 {n} 步|按住方向预览，松手翻滚。Y 重做，P 暂停。回放可拖动，起点可看已保存的最佳路线。日题每天轮换，独立保存。|滑动或点箭头，直立落穴。两端都要有路。|提示后本局至多一星',
      '双环渡口|潮汐栈道|拾光小径|跨岛寻晶|闸门与潮汐|最后的渡口',
      '直立踩上双环，传送到另一环。躺着可跨过。|潮桥每步交替。第奇数步踩 1，偶数步踩 2。|任一端碰到晶石即可拾取。集齐后直立落穴。|两岸都有晶石。直立踩环往返。|按下 A 开桥，再按步数奇偶过潮桥。|拾晶、开桥、直立传送，留意潮桥数字。'
    ],
    en: [
      'Daily|Book|Pause|Resume|Redo|Replay|Exit|Play|Next|{n} gems left|The tide turned. Check the next number.|Next {n}|Teleported|{n} moves left|Undo {n} moves first|Hold a direction to preview, release to roll. Y redoes, P pauses. Scrub a replay or watch your saved best from the start. Daily puzzles rotate and save separately.|Swipe or tap arrows. Stand in the hole with both ends supported.|Hints limit this run to one star',
      'Ring crossing|Tidal paths|Gem trail|Island hunt|Gates and tides|Last crossing',
      'Stand on a ring to travel to its twin. Roll over it flat to stay.|Tides alternate each roll. Land on 1 on odd moves and 2 on even moves.|Touch gems with either end. Collect them all to unlock the hole.|Collect gems on both islands. Stand on rings to travel.|Open A, then match the tide to your move count.|Collect gems, open A and stand on rings. Watch the tide.'
    ],
    ja: [
      '日替り|本編|一時停止|再開|進む|再生|終了|再生|次の手|宝石はあと{n}個|橋が沈みました。次の数字を見てください。|次は {n}|転送しました|あと{n}手|まず{n}手戻す|方向を長押しして着地点を確認し、離して転がします。Y でやり直し、P で一時停止。再生位置を動かせます。出発点では保存した最短記録を再生できます。日替り問題は別に保存されます。|スワイプか矢印で転がし、丸穴に立って入ろう。|ヒントを使うと星は1つまで',
      '双子の輪|潮の橋|宝石の道|島の宝探し|水門と潮|最後の渡し',
      '輪の上に立つともう一つの輪へ移動。寝たままなら通過します。|橋は毎手交代。奇数手は 1、偶数手は 2 に着地。|どちらの端でも宝石を拾えます。全部集めて穴を開こう。|両島の宝石を集めよう。輪に立つと移動します。|A を開き、手数に合う橋を渡ろう。|宝石と A と転送の輪。潮の数字にも注意。'
    ],
    ko: [
      '오늘|본편|일시 정지|계속|다시 실행|재생|닫기|재생|다음|보석 {n}개 남음|다리가 가라앉았어요. 다음 숫자를 보세요.|다음 {n}|이동 완료|{n}수 남음|먼저 {n}수 되돌리세요|방향을 누르면 미리 보고 떼면 굴러요. Y는 다시 실행, P는 일시 정지입니다. 재생 위치를 옮기거나 출발점에서 저장된 최고 기록을 보세요. 오늘의 문제는 별도로 저장돼요.|밀거나 화살표를 눌러 구멍에 세우세요.|힌트를 쓰면 별은 한 개까지',
      '쌍둥이 고리|밀물 다리|보석 길|섬 보물찾기|수문과 밀물|마지막 나루',
      '고리에 서면 다른 고리로 이동해요. 누운 채로는 지나가요.|다리는 매번 바뀌어요. 홀수 번째는 1, 짝수 번째는 2에 착지하세요.|어느 쪽 끝으로든 보석을 모으세요. 모두 모으면 구멍이 열려요.|두 섬의 보석을 모으세요. 고리에 서면 이동해요.|A를 열고 이동 횟수에 맞는 다리를 건너세요.|보석을 모으고 A를 열어 고리에 서세요. 다리 숫자를 살펴요.'
    ],
    fr: [
      'Du jour|Carnet|Pause|Reprendre|Rétablir|Revoir|Quitter|Lecture|Suite|Encore {n} gemme(s)|La marée a tourné. Vérifiez le prochain chiffre.|Suite {n}|Téléportation|Encore {n} coup(s)|Annulez {n} coup(s)|Maintenez une flèche pour voir la pose, relâchez pour rouler. Y rétablit, P met en pause. Faites défiler la partie ou revoyez votre record depuis le départ. Le défi du jour a sa propre sauvegarde.|Balayez ou utilisez les flèches. Entrez debout dans le trou.|Avec un indice, une seule étoile',
      'Anneaux jumeaux|Ponts de marée|Sentier de gemmes|Îles au trésor|Écluses et marée|Dernier passage',
      'Debout sur un anneau, rejoignez son jumeau. Couché, passez dessus.|La marée alterne. Visez 1 aux coups impairs, 2 aux coups pairs.|Touchez les gemmes avec un bout du bloc. Ramassez tout pour ouvrir le trou.|Ramassez les gemmes des deux îles. Tenez-vous debout sur les anneaux.|Ouvrez A puis suivez le rythme de la marée.|Gemmes, pont A et anneaux. Surveillez la marée.'
    ],
    de: [
      'Heute|Buch|Pause|Weiter|Vor|Wiedergabe|Ende|Start|Weiter|Noch {n} Juwel(en)|Die Brücke sank. Achte auf die nächste Zahl.|Danach {n}|Teleportiert|Noch {n} Zug/Züge|Zuerst {n} Zug/Züge zurück|Pfeil halten für die Vorschau, loslassen zum Rollen. Y geht vor, P pausiert. Ziehe den Regler oder sieh am Start deinen gespeicherten Rekord an. Das Tagesrätsel wird separat gespeichert.|Wischen oder Pfeile drücken. Aufrecht ins Loch rollen.|Mit Tipp höchstens ein Stern',
      'Zwillingsringe|Gezeitenstege|Juwelenpfad|Inselschatz|Schleuse und Flut|Letzte Überfahrt',
      'Auf einem Ring stehend reist du zum anderen. Liegend rollst du darüber.|Die Stege wechseln. Bei ungeraden Zügen auf 1 landen, bei geraden auf 2.|Beide Enden sammeln Juwelen. Erst dann öffnet sich das Loch.|Sammle auf beiden Inseln. Stell dich auf die Ringe, um zu reisen.|Öffne A und passe den Zug an die Gezeiten an.|Juwelen, A und Ringe. Behalte die Gezeiten im Blick.'
    ],
    es: [
      'Diario|Libro|Pausa|Seguir|Rehacer|Ver ruta|Salir|Iniciar|Sigue|Faltan {n} joyas|Bajó el puente. Mira el número siguiente.|Sigue {n}|Teletransporte|Quedan {n} pasos|Deshaz {n} pasos|Mantén una flecha para ver la postura y suéltala para rodar. Y rehace, P pausa. Desliza la barra o mira tu mejor ruta guardada desde la salida. El reto diario se guarda aparte.|Desliza o toca las flechas. Entra de pie en el agujero.|Con pistas, una estrella como máximo',
      'Aros gemelos|Puentes de marea|Senda de joyas|Islas del tesoro|Esclusa y marea|Último cruce',
      'Ponte de pie sobre un aro para ir al otro. Tumbado puedes cruzarlo.|La marea alterna. Pisa 1 en pasos impares y 2 en pasos pares.|Recoge las joyas con cualquier extremo. Júntalas todas para abrir el agujero.|Recoge joyas en ambas islas. Viaja de pie sobre los aros.|Abre A y sigue el ritmo de la marea.|Joyas, puente A y aros. Vigila la marea.'
    ],
    'pt-BR': [
      'Diário|Livro|Pausa|Voltar|Refazer|Rever|Sair|Iniciar|A seguir|Faltam {n} joias|A ponte afundou. Confira o próximo número.|A seguir {n}|Teletransporte|Restam {n} passos|Desfaça {n} passos|Segure uma seta para prever a posição e solte para rolar. Y refaz, P pausa. Arraste a barra ou veja seu recorde salvo na saída. O desafio diário é salvo à parte.|Deslize ou toque nas setas. Entre em pé no buraco.|Com dica, no máximo uma estrela',
      'Anéis gêmeos|Pontes de maré|Trilha de joias|Ilhas do tesouro|Comporta e maré|Última travessia',
      'Fique em pé no anel para ir ao outro. Deitado, você passa por cima.|A maré alterna. Pise no 1 nos passos ímpares e no 2 nos pares.|Pegue joias com qualquer ponta. Colete todas para abrir o buraco.|Pegue joias nas duas ilhas. Fique em pé nos anéis para viajar.|Abra A e siga o ritmo da maré.|Joias, ponte A e anéis. Observe a maré.'
    ]
  };
  const keys = 'daily book pause resume redo replay stop play following locked tideFall phase teleported remaining backSteps extras tip0 hintCost'.split(' ');
  for(const [lang,[labels,names,tips]] of Object.entries(additions)){
    const dict = messages[lang];
    labels.split('|').forEach((word,i)=>dict[keys[i]]=word);
    names.split('|').forEach((name,i)=>dict['chapter'+(6+i)]=String(7+i).padStart(2,'0')+' · '+name);
    tips.split('|').forEach((tip,i)=>dict['tip'+(6+i)]=tip);
  }
  if (typeof module === 'object' && module.exports) module.exports = messages;
  else { root.RollingBlockMessages = messages; root.BooplandI18n.register('rolling-block', messages); }
})(typeof globalThis !== 'undefined' ? globalThis : this);
