(() => {
  'use strict';
  // Columns follow the public language selector.
  const languages = ['zh-CN','en','ja','ko','fr','de','es','pt-BR'];
  const messages = Object.fromEntries(languages.map(id => [id, {}]));
  const table = `
title|果冻黏黏碰|Jelly Pals|ぺたぺたゼリー|찰싹 젤리|Gelées complices|Geleefreunde|Gelatinas amigas|Gelatinas amigas
levels|选择关卡|Choose a level|ステージ選択|단계 선택|Choisir un niveau|Level wählen|Elegir nivel|Escolher fase
level|第 {n} 关|Level {n}|第{n}問|{n}단계|Niv. {n}|Level {n}|Nivel {n}|Fase {n}
moves|步数|Moves|手数|이동|Coups|Züge|Pasos|Jogadas
target|最短|Optimal|最短|최소|Minimum|Minimum|Mínimo|Mínimo
best|最佳|Best|自己ベスト|기록|Record|Rekord|Récord|Recorde
goal|滑一下，全体挪一格。~把每种颜色黏成一团！|Swipe to move everyone one space.~Join each color into one group!|スワイプでみんな一マス移動。~同じ色をひとまとめにしよう！|밀면 모두 한 칸씩 움직여요.~같은 색끼리 한 덩어리로 모아요!|Glisse pour avancer d’une case.~Réunis les gelées de même couleur !|Ein Wisch bewegt alle um ein Feld.~Verbinde alle gleichfarbigen Gelees!|Desliza para mover a todas una casilla.~¡Junta las del mismo color!|Deslize para mover todas uma casa.~Junte as da mesma cor!
soundOn|打开音效|Enable sound|効果音をオン|효과음 켜기|Activer le son|Ton einschalten|Activar sonido|Ativar som
soundOff|关闭音效|Mute sound|効果音をオフ|효과음 끄기|Couper le son|Ton ausschalten|Silenciar|Silenciar
help|怎么玩|How to play|遊び方|게임 방법|Comment jouer|Spielregeln|Cómo jugar|Como jogar
up|向上|Up|上|위|Haut|Oben|Arriba|Cima
right|向右|Right|右|오른쪽|Droite|Rechts|Derecha|Direita
down|向下|Down|下|아래|Bas|Unten|Abajo|Baixo
left|向左|Left|左|왼쪽|Gauche|Links|Izquierda|Esquerda
undo|撤销|Undo|戻す|무르기|Annuler|Zurück|Deshacer|Desfazer
reset|重来|Restart|やり直す|다시|Rejouer|Neustart|Reiniciar|Reiniciar
hint|提示|Hint|ヒント|힌트|Indice|Tipp|Pista|Dica
recover|退回可解处|Go back|解ける所へ|되돌리기|Revenir|Zurückgehen|Volver|Voltar
again|再玩一次|Try again|もう一度|다시 하기|Réessayer|Nochmal|Repetir|Repetir
next|下一关|Next level|次へ|다음 단계|Niveau suivant|Weiter|Siguiente nivel|Próxima fase
replay|回放|Replay|リプレイ|다시 보기|Revoir|Ansehen|Ver jugada|Rever
prev|上一步|Previous move|前の手|이전 수|Coup précédent|Letzter Zug|Paso anterior|Jogada anterior
step|下一步|Next move|次の手|다음 수|Coup suivant|Nächster Zug|Paso siguiente|Próxima jogada
pause|暂停|Pause|一時停止|일시 정지|Pause|Pause|Pausa|Pausar
resume|播放|Play|再生|재생|Lecture|Abspielen|Reproducir|Reproduzir
exit|退出回放|Exit replay|終了|나가기|Quitter|Beenden|Salir|Sair
close|关闭|Close|閉じる|닫기|Fermer|Schließen|Cerrar|Fechar
ok|知道了|Got it|わかった|알겠어요|Compris|Alles klar|Entendido|Entendi
session|本次有效|This session only|今回のみ保存|이번에만 저장|Session en cours|Nur diese Sitzung|Solo esta sesión|Só nesta sessão
page0|初次贴贴|First hugs|はじめてのぺたり|첫 만남|Premiers câlins|Erste Umarmung|Primer abrazo|Primeiro abraço
page1|借力停一停|Lean on me|背中を借りて|기대어 멈추기|Prends appui|Lehn dich an|Punto de apoyo|Ponto de apoio
page2|第三种口味|Three flavors|三つの味|세 가지 맛|Trois parfums|Drei Sorten|Tres sabores|Três sabores
page3|窄缝长条|Tight squeezes|細いすき間|좁은 틈|Passages étroits|Engstellen|Pasos estrechos|Passagens estreitas
page4|一碰连一串|Chain reactions|連鎖の達人|연쇄 반응|En chaîne|Kettenreaktion|En cadena|Em cadeia
page5|最后一贴|One last hug|最後のひと押し|마지막 포옹|Dernier câlin|Letzte Umarmung|Último abrazo|Último abraço
legend|下方数字为最短步数，星星代表达成最短。|Small numbers show the minimum. A star means you matched it.|下の数字は最短手数。星は最短でクリアした印。|작은 숫자는 최소 이동 수, 별은 최소 기록 달성 표시예요.|Le petit nombre indique le minimum. Une étoile si tu l’as atteint.|Die kleine Zahl ist das Minimum. Ein Stern zeigt, dass du es erreicht hast.|La cifra pequeña es el mínimo. Una estrella indica que lo lograste.|O número menor indica o mínimo. A estrela mostra que você conseguiu.
progress|已过 {n} / 36|{n} / 36 cleared|{n} / 36 クリア|{n} / 36 완료|{n} / 36 réussis|{n} / 36 gelöst|{n} / 36 superados|{n} / 36 concluídas
count|{n} 团，目标 {k} 团|{n} groups · Aim for {k}|今は{n}組、目標は{k}組|{n}덩어리 · 목표 {k}덩어리|{n} groupes · Objectif {k}|{n} Gruppen · Ziel {k}|{n} grupos · Meta {k}|{n} grupos · Meta {k}
first|试试连续向右滑两次|Try swiping right twice|右に2回スワイプしてみよう|오른쪽으로 두 번 밀어 보세요|Glisse deux fois vers la droite|Wische zweimal nach rechts|Desliza dos veces a la derecha|Deslize duas vezes para a direita
stone|碰到石头或边缘，整团停下。|A rock or edge stops a whole group.|石や端に当たると組ごと止まるよ。|돌이나 가장자리에 닿으면 함께 멈춰요.|Un rocher ou un bord bloque tout le groupe.|Am Stein oder Rand hält die ganze Gruppe.|Una roca o el borde detiene al grupo entero.|Uma pedra ou a borda para o grupo todo.
preview|按住箭头预览，滑出按钮取消。|Hold an arrow to preview. Slide off to cancel.|矢印の長押しで予測。外にずらすと中止。|화살표를 길게 눌러 미리 보고 밖으로 밀어 취소해요.|Maintiens une flèche pour prévoir. Sors pour annuler.|Pfeil halten für Vorschau. Zum Abbrechen wegziehen.|Mantén una flecha para ver. Sal del botón para cancelar.|Segure a seta para prever. Arraste para fora para cancelar.
brace|停住的果冻也能挡住后面的。|A stopped jelly blocks those behind it.|止まったゼリーも壁になるよ。|멈춘 젤리도 뒤를 막아요.|Une gelée bloquée arrête les suivantes.|Ein stehendes Gelee hält andere auf.|Una gelatina quieta bloquea a las demás.|Uma gelatina parada bloqueia as de trás.
stick|黏住啦！现在要一起走了。|Stuck together! Now they move as one.|ぺたっ！これからは一緒に動くよ。|찰싹! 이제 한 덩어리로 움직여요.|Ça colle ! Elles avancent ensemble.|Verbunden! Jetzt ziehen sie gemeinsam.|¡Se pegaron! Ahora van juntas.|Grudaram! Agora andam juntas.
six|手帖挑战 · 只能走六步|Notebook challenge · Six moves only|手帳の問題・6手限定|수첩 도전 · 여섯 수 제한|Défi du carnet · Six coups seulement|Heftaufgabe · Nur sechs Züge|Reto del cuaderno · Solo seis pasos|Desafio do caderno · Só seis jogadas
limit|六步用完了，撤几步再试试。|Six moves spent. Undo to try again.|6手終了。戻してやり直そう。|여섯 수 끝! 되돌려서 다시 해 보세요.|Six coups joués. Reviens en arrière.|Sechs Züge vorbei. Nimm Züge zurück.|Seis pasos. Deshaz algún paso.|Seis jogadas. Volte e tente de novo.
blocked|这个方向被挡住了，不计步。|Blocked. No move counted.|行き止まり。手数はそのまま。|막혔어요. 이동 수는 그대로예요.|Bloqué. Aucun coup décompté.|Blockiert. Der Zug zählt nicht.|Bloqueado. No cuenta como paso.|Bloqueado. A jogada não conta.
stuck|这一步后无解，退回去试试。|No way to finish from here. Go back.|ここからは解けないよ。戻ってみよう。|여기서는 풀 수 없어요. 되돌려 보세요.|Impasse ! Reviens en arrière.|Sackgasse! Geh zurück.|Sin salida. Vuelve atrás.|Sem saída. Volte uma ou mais jogadas.
backtrack|要在六步内完成，先撤回 {n} 步。|Undo {n} to finish in six moves.|6手で解くには{n}手戻そう。|여섯 수로 풀려면 {n}수 물러요.|Recule de {n} pour réussir en six coups.|Für sechs Züge geh {n} zurück.|Retrocede {n} para acabar en seis pasos.|Volte {n} para terminar em seis.
suggest|试试 {d} · 还需 {n} 步|Try {d} · {n} to go|{d}へ・あと{n}手|{d} 방향 · {n}수 남음|Essaie {d} · Encore {n}|Versuch es so · {d} · Noch {n} Züge|Prueba {d} · Pasos restantes · {n}|Tente {d} · Jogadas restantes · {n}
clear|每种颜色都团聚了！|Everyone’s together!|みんな集まった！|모두 모였어요!|Tout le monde est réuni !|Alle sind vereint!|¡Todas reunidas!|Todas juntas!
perfect|刚好最短！|Perfect path!|最短クリア！|최단 성공!|Parcours parfait !|Perfekt gelöst!|¡Ruta perfecta!|Caminho perfeito!
all|36 关全部完成！|All 36 levels cleared!|全36問クリア！|36단계 모두 완료!|36 niveaux réussis !|Alle 36 Level gelöst!|¡36 niveles superados!|36 fases concluídas!
rule1|滑动棋盘或点箭头，所有果冻同时走一格。让每种颜色各自连成一团就过关。|Swipe the board or tap an arrow. All jellies move one square together. Make one group per color.|盤をスワイプするか矢印を押すと全員が一マス動きます。各色を一組にまとめよう。|판을 밀거나 화살표를 누르면 모두 한 칸씩 움직여요. 색마다 한 덩어리로 모으세요.|Glisse sur le plateau ou touche une flèche. Toutes les gelées avancent d’une case. Forme un groupe par couleur.|Wische oder tippe auf einen Pfeil. Alle Gelees rücken ein Feld vor. Bilde pro Farbe eine Gruppe.|Desliza sobre el tablero o pulsa una flecha. Todas avanzan una casilla. Forma un grupo por color.|Deslize no tabuleiro ou toque em uma seta. Todas andam uma casa. Forme um grupo de cada cor.
rule2|同色果冻的额头图案相同。上下左右一碰就黏牢，斜着不算。黏好后形状不变。|Matching forehead marks mean the same color. Touching sides stick forever. Corners don’t count. Groups keep their shape.|額の印が同じなら同じ色。縦か横でくっつくと形は固定。斜めはくっつきません。|이마 무늬가 같으면 같은 색이에요. 상하좌우로 닿으면 그 모양대로 붙어요. 대각선은 안 돼요.|Même motif sur le front, même couleur. Les côtés se collent pour de bon, les coins ne comptent pas. Le groupe garde sa forme.|Gleiche Stirnzeichen bedeuten gleiche Farbe. Berühren sich die Seiten, kleben sie für immer in dieser Form zusammen. Ecken zählen nicht.|La misma marca indica el mismo color. Al tocarse por un lado quedan pegadas y conservan su forma. Las esquinas no cuentan.|A mesma marca indica a mesma cor. Ao encostar pelos lados, elas grudam e mantêm a forma. Os cantos não contam.
rule3|一处撞上石块、边缘或停住的果冻，整团都会停。可以跟进别人刚腾出的空格。|A rock, an edge or a stopped jelly blocks the whole group. You can follow into a square vacated on the same move.|石や端、止まったゼリーに当たると組ごと停止。同じ手で空いたマスには進めます。|돌, 가장자리, 멈춘 젤리에 걸리면 덩어리 전체가 멈춰요. 방금 비운 칸에는 들어갈 수 있어요.|Un rocher, un bord ou une gelée immobile bloque tout le groupe. Une case libérée au même tour est accessible.|Stein, Rand oder gestopptes Gelee halten die ganze Gruppe auf. Ein gerade frei gewordenes Feld ist begehbar.|Las rocas, el borde y las gelatinas paradas frenan al grupo entero. Puedes entrar en una casilla que se acaba de liberar.|Pedras, bordas e gelatinas paradas bloqueiam o grupo todo. Uma casa que acabou de ficar livre já pode ser ocupada.
rule4|最短步数过关能得星星。仅第 6 关限六步。按住箭头可预览，移出按钮松手取消。|Match the minimum for a star. Only level 6 has a six-move limit. Hold an arrow to preview. Release outside to cancel.|最短で星を獲得。第6問のみ6手限定。矢印を長押しで予測し、外で離すと取り消せます。|최단 기록으로 별을 받아요. 6단계만 여섯 수 제한이에요. 화살표를 길게 눌러 미리 보고 밖에서 놓으면 취소돼요.|Atteins le minimum pour une étoile. Seul le niveau 6 impose six coups. Maintiens une flèche pour voir le résultat, relâche à côté pour annuler.|Für das Minimum gibt es einen Stern. Nur Level 6 ist auf sechs Züge begrenzt. Pfeil halten für Vorschau, zum Abbrechen außerhalb loslassen.|Logra el mínimo para ganar una estrella. Solo el nivel 6 tiene un límite de seis pasos. Mantén una flecha para prever y suelta fuera para cancelar.|Ganhe uma estrela ao atingir o mínimo. Só a fase 6 tem limite de seis jogadas. Segure uma seta para prever e solte fora para cancelar.
keys|方向键或 WASD 移动，Z 撤销，R 重来，H 提示。|Arrows or WASD to move, Z to undo, R to restart, H for a hint.|矢印キーか WASD で移動。Z で戻す、R でやり直す、H でヒント。|방향키 또는 WASD로 이동, Z 무르기, R 다시, H 힌트.|Flèches ou WASD pour avancer, Z pour annuler, R pour rejouer, H pour un indice.|Pfeiltasten oder WASD zum Bewegen, Z für Zurück, R für Neustart, H für Tipp.|Flechas o WASD para mover, Z para deshacer, R para reiniciar y H para una pista.|Setas ou WASD para mover, Z para desfazer, R para reiniciar e H para uma dica.
  `;
  for (const line of table.trim().split('\n')) {
    const [key,...words] = line.split('|');
    languages.forEach((lang,i) => { messages[lang][key]=words[i].replaceAll('~','\n'); });
  }
  BooplandI18n.register('jelly-cling',messages);
})();
