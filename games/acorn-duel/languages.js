(() => {
  'use strict';
  // Keep the translations for each message together, in this language order.
  const languages = ['zh-CN','en','ja','ko','fr','de','es','pt-BR'];
  const messages = Object.fromEntries(languages.map(lang => [lang,{}]));
  const lines = `
title|横竖抢松果|Acorn Duel|どんぐり争奪戦|도토리 대결|Duel d’écureuils|Eichelduell|Duelo de bellotas|Duelo de bolotas
help|怎么玩|How to play|遊び方|게임 방법|Règles du jeu|Spielregeln|Cómo jugar|Como jogar
board|松果盘|Acorn board|どんぐり盤|도토리판|Plateau de jeu|Spielbrett|Tablero|Tabuleiro
mute|关闭音效|Mute sound|音を切る|소리 끄기|Couper le son|Ton aus|Silenciar|Desativar som
unmute|开启音效|Enable sound|音を出す|소리 켜기|Activer le son|Ton an|Activar sonido|Ativar som
reset|重玩本局|Restart board|もう一度|다시 시작|Rejouer|Neu starten|Reiniciar|Recomeçar
confirm|清空这局的走法，从原来的摆法重新开始？|Clear the moves and restart this board?|この対局を最初からやり直しますか？|지금까지 둔 수를 지우고 같은 판으로 다시 할까요?|Effacer les coups et recommencer sur ce plateau ?|Alle Züge löschen und dasselbe Brett neu spielen?|¿Borrar las jugadas y empezar de nuevo en este tablero?|Apagar os lances e recomeçar neste tabuleiro?
cancel|取消|Cancel|キャンセル|취소|Annuler|Abbrechen|Cancelar|Cancelar
ok|知道了|Got it|わかった|확인|Compris|Verstanden|Entendido|Entendi
close|关闭|Close|閉じる|닫기|Fermer|Schließen|Cerrar|Fechar
undo|悔棋|Undo|待った|무르기|Annuler|Zurück|Deshacer|Desfazer
hint|提示|Hint|ヒント|힌트|Indice|Tipp|Pista|Dica
review|复盘|Review|振り返り|복기|Revoir|Analyse|Repasar|Rever
prev|上一手|Previous move|前の手|이전 수|Coup précédent|Voriger Zug|Anterior|Lance anterior
step|下一手|Next move|次の手|다음 수|Coup suivant|Nächster Zug|Siguiente|Próximo lance
branch|从这手重下|Retry turn|ここから|여기부터|Reprendre|Ab hier|Desde aquí|Daqui
exit|结束复盘|Done|戻る|돌아가기|Fermer|Fertig|Volver|Voltar
modes|选择玩法|Choose a game|遊び方を選ぶ|게임 선택|Choisir un mode|Modus wählen|Elige un modo|Escolha o modo
book|残局手帖|Puzzles|詰め問題|퍼즐|Défis|Rätsel|Retos|Desafios
bot|人机|Solo|ひとり|혼자 하기|Solo|Solo|Individual|Solo
duo|同桌双人|2 players|ふたり|둘이서|À deux|Zu zweit|Dos jugadores|Em dupla
daily|每日残局|Daily puzzle|今日の問題|오늘의 퍼즐|Défi du jour|Tagesrätsel|Reto diario|Desafio diário
cleared|已解 {k} / {total} 题 · 击败松鼠就过关|Solved {k} / {total} · Beat the squirrel to solve|{k} / {total} 問クリア · リスに勝とう|{k} / {total} 해결 · 다람쥐를 이기세요|{k} / {total} réussis · Bats l’écureuil|{k} / {total} gelöst · Besiege das Eichhörnchen|{k} / {total} resueltos · Vence a la ardilla|{k} / {total} resolvidos · Vença o esquilo
size|棋盘大小|Board size|盤の大きさ|판 크기|Taille du plateau|Brettgröße|Tamaño del tablero|Tamanho do tabuleiro
skill|松鼠棋力|Squirrel skill|リスの強さ|다람쥐 실력|Niveau de l’écureuil|Spielstärke|Nivel de la ardilla|Nível do esquilo
easy|贪吃|Easy|食いしん坊|쉬움|Facile|Leicht|Fácil|Fácil
normal|机灵|Smart|かしこい|보통|Malin|Pfiffig|Astuta|Esperto
hard|高手|Expert|名人|고수|Expert|Profi|Experta|Mestre
easyRule|松鼠总挑眼前最大的一堆。|The squirrel always takes the biggest pile.|リスはいつも一番大きな山を選びます。|다람쥐는 가장 큰 더미를 골라요.|L’écureuil prend toujours le plus gros tas.|Das Eichhörnchen nimmt immer den größten Haufen.|La ardilla elige siempre el montón más grande.|O esquilo sempre pega a maior pilha.
normalRule|松鼠会往前看三手。|The squirrel looks three moves ahead.|リスは3手先まで読みます。|다람쥐가 세 수 앞까지 내다봐요.|L’écureuil prévoit trois coups.|Das Eichhörnchen denkt drei Züge voraus.|La ardilla calcula tres jugadas.|O esquilo prevê três lances.
hardRule|剩 16 堆以内，松鼠会算到终局。更大的盘面限步推算。|With 16 piles or fewer, the squirrel plays perfectly. Larger boards use a limited search.|残り16山以下なら最後まで読み切り、それより多いときは数手先まで読みます。|16더미 이하면 끝까지, 그보다 많으면 몇 수 앞까지 계산해요.|Jusqu’à 16 tas, l’écureuil calcule jusqu’au bout. Au-delà, il prévoit quelques coups.|Bis zu 16 Haufen rechnet es bis zum Ende, sonst nur einige Züge weit.|Con 16 montones o menos, calcula hasta el final. Con más, solo unas jugadas.|Com até 16 pilhas, calcula até o fim. Com mais, prevê apenas alguns lances.
duoRule|轮流在同一屏上拿。玩家一横着选，玩家二竖着选。|Share the screen. Player 1 picks along rows, Player 2 down columns.|同じ画面で交代。1Pは横、2Pは縦から選びます。|한 화면에서 번갈아 골라요. 1P는 가로, 2P는 세로예요.|Sur le même écran, J1 joue sur les lignes et J2 sur les colonnes.|Spielt am selben Gerät. Person 1 wählt in den Reihen, Person 2 in den Spalten.|Compartid pantalla. J1 elige en las filas y J2 en las columnas.|Na mesma tela, J1 escolhe nas linhas e J2 nas colunas.
new|新开一局|New game|新しい対局|새 게임|Nouvelle partie|Neue Partie|Nueva partida|Nova partida
resume|继续上局|Resume|続きから|이어 하기|Continuer|Fortsetzen|Continuar|Continuar
savedMatch|新开一局会替换此模式的旧对局|A new game replaces the current one in this mode.|新しい対局を始めると、このモードの前の対局は消えます。|새 게임을 시작하면 이 모드의 이전 게임이 사라져요.|Une nouvelle partie remplace la précédente dans ce mode.|Eine neue Partie ersetzt die vorige in diesem Modus.|Otra partida sustituirá a la anterior en este modo.|Uma nova partida substitui a anterior neste modo.
saved|自动保存 · 各题分别记录进度|Autosaved separately for each puzzle|問題ごとに自動保存|퍼즐마다 자동 저장돼요|Sauvegarde automatique par défi|Jedes Rätsel wird automatisch gespeichert|Cada reto se guarda automáticamente|Cada desafio é salvo automaticamente
noSave|无法保存，进度仅本次有效|Storage unavailable · This session only|保存できません。今回のみ有効です|저장 불가 · 이번에만 유지돼요|Enregistrement indisponible · Session en cours|Kein Speicher · Nur diese Sitzung|No se puede guardar · Solo esta sesión|Sem acesso ao armazenamento · Só nesta sessão
next|下一题|Next puzzle|次の問題|다음 퍼즐|Défi suivant|Weiter|Otro reto|Próximo
retry|再试一次|Retry|再挑戦|다시 도전|Réessayer|Noch mal|Reintentar|Tentar de novo
p1|玩家一|P1|1P|1P|J1|P1|J1|J1
p2|玩家二|P2|2P|2P|J2|P2|J2|J2
you|你|You|あなた|나|Toi|Du|Tú|Você
them|松鼠|Squirrel|リス|다람쥐|Écureuil|Hörnchen|Ardilla|Esquilo
empty|空位|Empty|空き|빈칸|Vide|Leer|Vacío|Vazio
take|可以拿|Available|取れます|선택 가능|Disponible|Verfügbar|Disponible|Disponível
pile|松果 {v} 颗|Acorns × {v}|どんぐり {v} 個|도토리 {v}개|Glands × {v}|Eicheln × {v}|Bellotas × {v}|Bolotas × {v}
row|点第 {n} 行，拿走一堆|Pick a pile in row {n}|{n}行目から一山取ろう|{n}번째 줄에서 한 더미 골라요|Prends un tas sur la ligne {n}|Wähle aus Reihe {n}|Elige un montón de la fila {n}|Escolha uma pilha na linha {n}
thinking|松鼠在第 {n} 列挑选…|Squirrel picks in column {n}…|リスが{n}列目で考え中…|다람쥐가 {n}열에서 고르는 중…|L’écureuil joue en colonne {n}…|Hörnchen wählt in Spalte {n}…|La ardilla elige en la columna {n}…|O esquilo escolhe na coluna {n}…
duoH|玩家一 · 从第 {n} 行拿一堆|P1 · Pick from row {n}|1P · {n}行目から取ろう|1P · {n}행에서 골라요|J1 · Choisis sur la ligne {n}|P1 · Wähle aus Reihe {n}|J1 · Elige en la fila {n}|J1 · Escolha na linha {n}
duoV|玩家二 · 从第 {n} 列拿一堆|P2 · Pick from column {n}|2P · {n}列目から取ろう|2P · {n}열에서 골라요|J2 · Choisis en colonne {n}|P2 · Wähle aus Spalte {n}|J2 · Elige en la columna {n}|J2 · Escolha na coluna {n}
intro|你横着拿，松鼠从同一列拿。松果多的赢。|The squirrel picks in the same column. Collect more acorns to win.|横から選ぶと、リスはその列から取るよ。多い方が勝ち！|가로로 고르면 다람쥐는 같은 세로줄에서 골라요. 많이 모으면 이겨요.|L’écureuil jouera dans ta colonne. Ramasse plus de glands que lui !|Das Hörnchen wählt dann in deiner Spalte. Wer mehr sammelt, gewinnt.|La ardilla elige en tu columna. Gana quien reúna más bellotas.|O esquilo joga na mesma coluna. Ganha quem juntar mais bolotas.
duoIntro|接下来玩家二从同一列拿。松果多的赢。|P2 picks in the same column. Whoever collects more wins.|次は2Pが同じ列から。多い方が勝ち！|다음은 2P가 같은 열에서 골라요. 많이 모으면 이겨요.|J2 jouera dans la même colonne. Le plus de glands l’emporte.|P2 wählt dann in derselben Spalte. Wer mehr sammelt, gewinnt.|J2 elige en la misma columna. Gana quien más reúna.|J2 joga na mesma coluna. Quem juntar mais ganha.
thenH|它拿完，轮到你从同一行拿。|You’ll pick in its row next.|次はリスと同じ行から。|다음은 같은 가로줄에서 골라요.|À toi ensuite sur sa ligne.|Dann bist du in seiner Reihe dran.|Luego eliges en su fila.|Depois, jogue na linha dele.
horizontal|横着选，给对方留下一列。|Pick across to set the next column.|横から選んで次の列を決めよう。|가로로 골라 다음 열을 정해요.|Ton choix fixe la colonne suivante.|Du bestimmst die nächste Spalte.|Tu elección fija la columna siguiente.|Você define a próxima coluna.
vertical|竖着选，给对方留下一行。|Pick down to set the next row.|縦から選んで次の行を決めよう。|세로로 골라 다음 행을 정해요.|Ton choix fixe la ligne suivante.|Du bestimmst die nächste Reihe.|Tu elección fija la fila siguiente.|Você define a próxima linha.
invalid|只能拿亮起的格子里的松果。|Choose a pile in the highlighted strip.|色のついた場所から選んでね。|색이 있는 칸에서 골라요.|Choisis un tas dans la zone colorée.|Wähle im markierten Bereich.|Elige en la franja resaltada.|Escolha na faixa destacada.
endH|第 {n} 行空了|Row {n} is empty|{n}行目が空です|{n}행이 비었어요|Ligne {n} vide|Reihe {n} ist leer|Fila {n} vacía|Linha {n} vazia
endV|第 {n} 列空了|Column {n} is empty|{n}列目が空です|{n}열이 비었어요|Colonne {n} vide|Spalte {n} ist leer|Columna {n} vacía|Coluna {n} vazia
complete|{total} 题全部解开！|All {total} solved!|全{total}問クリア！|{total}문제 모두 해결!|{total} défis réussis !|Alle {total} gelöst!|¡{total} retos resueltos!|{total} desafios resolvidos!
win|你赢了！|You win!|あなたの勝ち！|이겼어요!|Bravo, tu gagnes !|Du gewinnst!|¡Ganaste!|Você venceu!
lost|松鼠赢了|Squirrel wins|リスの勝ち|다람쥐 승리|L’écureuil gagne|Das Hörnchen gewinnt|Gana la ardilla|O esquilo venceu
won|{who} 赢了！|{who} wins!|{who}の勝ち！|{who} 승리!|{who} gagne !|{who} gewinnt!|¡Gana {who}!|{who} venceu!
tie|平分秋色|It’s a tie!|引き分け|무승부|Égalité !|Gleichstand!|¡Empate!|Empate!
try|试试圈里的 {v} 颗|Try the circled pile · {v}|丸の中の{v}個を取ろう|동그라미 속 {v}개를 골라 봐요|Essaie le tas entouré · {v}|Nimm den markierten Haufen · {v}|Prueba el círculo · {v}|Tente a pilha marcada · {v}
giveH|交出第 {n} 行|Gives row {n}|次は{n}行目|다음은 {n}행|Puis ligne {n}|Dann Reihe {n}|Sigue la fila {n}|Depois, linha {n}
giveV|交出第 {n} 列|Gives column {n}|次は{n}列目|다음은 {n}열|Puis colonne {n}|Dann Spalte {n}|Sigue la columna {n}|Depois, coluna {n}
margin|终局分差|Final margin|最終点差|최종 점수 차|Écart final|Endabstand|Margen final|Saldo final
estimate|估算分差|Est. margin|予想点差|예상 점수 차|Écart estimé|Schätzung|Margen est.|Saldo estimado
best|最优手|Best move|最善手|최선의 수|Meilleur coup|Bester Zug|Mejor jugada|Melhor lance
pick|推荐走法|Suggested|おすすめ|추천 수|Coup conseillé|Empfehlung|Sugerencia|Sugestão
played|实际走法|Move played|実際の手|실제 수|Coup joué|Gespielt|Jugada real|Lance feito
instead|改拿 {v} 颗|Take {v} instead|{v}個なら|대신 {v}개|Avec {v}|Besser {v}|Mejor con {v}|Melhor com {v}
howH|先在绿色行里点一堆，全拿走。这一堆所在的列就交给对方了。|Take one whole pile in the green row. Your square sets the column for the other player.|緑の行から一山取ります。取った場所の縦の列が相手の番です。|초록 가로줄에서 한 더미를 모두 가져가요. 그 칸의 세로줄이 상대 차례예요.|Prends un tas entier sur la ligne verte. Ta case détermine la colonne adverse.|Nimm einen ganzen Haufen aus der grünen Reihe. Das Feld bestimmt die Spalte der Gegenseite.|Toma un montón entero de la fila verde. Esa casilla marca la columna rival.|Pegue uma pilha inteira da linha verde. A casa define a coluna do oponente.
howV|对方从橙色列里拿一堆。接着，你从对方刚拿过的那一行选。|Your opponent takes a pile in the orange column. You play next in that pile’s row.|相手はオレンジの列から一山取ります。次はその山のあった行から選びます。|상대가 주황 세로줄에서 한 더미를 가져가면 그 가로줄에서 다시 골라요.|L’adversaire prend un tas dans la colonne orange. Joue ensuite sur la ligne de ce tas.|Die Gegenseite nimmt einen Haufen aus der orangen Spalte. Danach spielst du in dessen Reihe.|El rival toma un montón de la columna naranja. Ahora juegas en la fila de ese montón.|O oponente pega uma pilha da coluna laranja. Você joga na linha dessa pilha.
goal|指定行或列没有松果时立即结束，盘上剩下的不算。拿得多的赢。|An empty assigned row or column ends the game. Leftovers don’t count. Whoever collects more wins.|指定の行か列が空なら終了。盤上の残りは数えず、取った数が多い方の勝ち。|지정된 줄이 비면 끝나요. 남은 도토리는 빼고 많이 모은 쪽이 이겨요.|Dès que la ligne ou colonne imposée est vide, la partie s’arrête. Seuls les glands ramassés comptent. Le plus haut score gagne.|Ist die vorgegebene Reihe oder Spalte leer, endet die Partie. Nur eingesammelte Eicheln zählen. Wer mehr hat, gewinnt.|Si la fila o columna indicada está vacía, termina la partida. Solo cuentan las bellotas recogidas. Gana quien tenga más.|Se a linha ou coluna indicada estiver vazia, a partida acaba. Só contam as bolotas coletadas. Quem tiver mais vence.
read|复盘显示落子前的棋盘。叉号标出错失的机会，勾号是推荐。分差按当前一方计算，假设此后双方都走最优手。超过 16 堆时为估算。|Review shows the board before each move. A cross marks a missed chance, a check the suggestion. Margins assume perfect play from the mover’s perspective. Above 16 piles they’re estimates.|振り返りでは打つ前の盤を表示。×は逃した手、✓はおすすめ。点差は手番の側から見て双方が最善を尽くした場合。17山以上は推定です。|복기는 두기 전의 판을 보여 줘요. ×는 놓친 기회, ✓는 추천 수예요. 양쪽이 최선으로 둘 때 현재 쪽의 점수 차이며 17더미부터는 추정치예요.|La revue montre le plateau avant chaque coup. La croix signale une occasion manquée, la coche le conseil. L’écart suppose un jeu parfait pour les deux, vu du joueur actif. Au-delà de 16 tas, c’est une estimation.|Die Analyse zeigt den Stand vor dem Zug. Kreuz für eine verpasste Chance, Haken für den Tipp. Der Abstand gilt aus Sicht der ziehenden Seite bei perfektem Spiel. Über 16 Haufen wird er geschätzt.|El repaso muestra el tablero antes de jugar. La cruz marca la oportunidad perdida y la palomita la sugerencia. El margen supone juego perfecto y se ve desde quien juega. Con más de 16 montones es una estimación.|A revisão mostra o tabuleiro antes do lance. A cruz indica uma chance perdida e o ✓, a sugestão. O saldo considera jogo perfeito para ambos, do ponto de vista de quem joga. Acima de 16 pilhas é uma estimativa.
keys|方向键 + 回车 · 1–5 快选 · Z 悔棋 · H 提示|Arrows + Enter · 1–5 to pick · Z undo · H hint|矢印とEnterで選択 · 1〜5で取る · Z 待った · H ヒント|방향키와 Enter · 1~5 선택 · Z 무르기 · H 힌트|Flèches + Entrée · 1–5 choisir · Z annuler · H indice|Pfeile + Enter · 1–5 wählen · Z zurück · H Tipp|Flechas + Intro · 1–5 elegir · Z deshacer · H pista|Setas + Enter · 1–5 escolher · Z desfazer · H dica
`;
  for (const line of lines.trim().split('\n')) {
    const [key, ...values] = line.split('|');
    languages.forEach((lang,i) => messages[lang][key] = values[i]);
  }
  window.BooplandI18n?.register('acorn-duel',messages);
})();
