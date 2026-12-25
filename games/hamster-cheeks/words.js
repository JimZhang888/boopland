(() => {
  if (!window.BooplandI18n)return;
  const rows = {
    newSet:['上一串收齐啦！轮到第 {n} 串。','Set complete! On to set {n}.','そろったよ！次は {n} セット目。','성공! 이제 {n}번째 세트예요.','Série terminée ! Place à la série {n}.','Geschafft! Weiter mit Reihe {n}.','¡Serie completa! Sigue la serie {n}.','Conseguiu! Hora da série {n}.'],
    title:['仓鼠鼓鼓腮','Hamster Cheeks','ハムのほっぺ','햄스터 볼주머니','Joues de hamster','Hamsterbacken','Mejillas de hámster','Bochechas de hamster'],
    level:['第 {n} 关','Level {n}','ステージ {n}','{n}단계','Niveau {n}','Level {n}','Nivel {n}','Fase {n}'],
    levels:['选关','Levels','ステージ選択','단계 선택','Niveaux','Level wählen','Niveles','Fases'],
    round:['果串 {n}/3','Set {n}/3','くだもの {n}/3','과일 {n}/3','Série {n}/3','Reihe {n}/3','Serie {n}/3','Série {n}/3'],
    help:['怎么玩','How to play','遊び方','게임 방법','Comment jouer','Spielanleitung','Cómo jugar','Como jogar'],
    pause:['暂停','Pause','一時停止','일시 정지','Pause','Pause','Pausa','Pausa'],
    close:['关闭','Close','閉じる','닫기','Fermer','Schließen','Cerrar','Fechar'],
    resume:['继续','Continue','続ける','계속','Continuer','Weiter','Continuar','Continuar'],
    left:['左腮','Left','左ほっぺ','왼쪽','Gauche','Links','Izq.','Esq.'],
    right:['右腮','Right','右ほっぺ','오른쪽','Droite','Rechts','Der.','Dir.'],
    undo:['撤销','Undo','戻す','무르기','Annuler','Zurück','Deshacer','Desfazer'],
    hint:['提示','Hint','ヒント','힌트','Indice','Tipp','Pista','Dica'],
    retry:['重试本串','Retry set','やり直す','다시 시도','Rejouer','Neustart','Repetir','Repetir'],
    restart:['重玩本关','Replay level','もう一度','단계 다시 하기','Rejouer le niveau','Level neu starten','Repetir nivel','Repetir fase'],
    next:['下一关','Next level','次のステージ','다음 단계','Niveau suivant','Nächstes Level','Nivel siguiente','Próxima fase'],
    goal:['清空两腮','Empty both cheeks','両ほっぺを空にしよう','양쪽 볼 비우기','Vide les deux joues','Beide Backen leeren','Vacía los dos lados','Esvazie as bochechas'],
    goalN:['清空两腮 · 至少 {n} 连消','Clear both · Chain {n}+','全部消して {n} 連鎖以上','모두 비우고 {n}연쇄 이상','Vide tout · Combo ×{n}+','Leeren · {n}er-Kette+','Vacía todo · Combo ×{n}+','Esvazie tudo · Combo de {n}+'],
    chain:['{n} 连消','Chain ×{n}','{n} 連鎖','{n}연쇄','Combo ×{n}','{n}er-Kette','Combo ×{n}','Combo ×{n}'],
    intro:['点左或右放果子，嘴边相同就消掉。','Tap left or right. Twins by the mouth disappear.','左右をタップ。口元で同じ果物がそろうと消えるよ。','왼쪽이나 오른쪽을 눌러요. 입가의 두 과일이 같으면 사라져요.','Touche un côté. Les fruits identiques près de la bouche disparaissent.','Wähle eine Seite. Gleiche Früchte am Mund verschwinden.','Toca un lado. Las frutas iguales junto a la boca desaparecen.','Toque em um lado. Frutas iguais junto à boca somem.'],
    first:['再放到另一边，配成一对！','Put this one on the other side to make a pair!','反対側に入れてペアを作ろう！','이번엔 반대쪽에 넣어 짝을 맞춰요!','Place ce fruit de l’autre côté pour faire une paire !','Leg diese Frucht auf die andere Seite für ein Paar!','¡Pon esta al otro lado para hacer una pareja!','Ponha esta do outro lado para formar um par!'],
    push:['新果靠嘴，原来的果子往外挪。','New fruit goes by the mouth, pushing older fruit outwards.','新しい果物が口元に入り、前の果物は奥へ。','새 과일이 입가에 오면 먼저 넣은 과일이 밀려나요.','Chaque fruit arrive près de la bouche et repousse les autres.','Neue Früchte am Mund schieben die anderen nach außen.','Cada fruta nueva empuja las anteriores hacia fuera.','A fruta nova fica junto à boca e empurra as outras para fora.'],
    trick:['先叠好两边，再让嘴边的果子相遇。','Build matching stacks before the front pair meets.','口元をそろえる前に、奥を同じ順に並べよう。','입가를 맞추기 전에 양쪽 안에 같은 순서로 쌓아요.','Prépare deux piles identiques avant de réunir la première paire.','Stapele beide Seiten gleich, bevor das erste Paar zusammenkommt.','Ordena las dos pilas antes de unir la primera pareja.','Monte pilhas iguais antes de juntar o primeiro par.'],
    paired:['一对入仓！','A pair stored!','1ペアをしまった！','한 쌍 저장!','Une paire en réserve !','Ein Paar gesammelt!','¡Una pareja guardada!','Um par guardado!'],
    full:['这边已满，试试另一边或撤销。','This side is full. Try the other or undo.','ここは満杯。反対側に入れるか、戻そう。','여기는 꽉 찼어요. 반대쪽에 넣거나 무르세요.','Joue de l’autre côté ou annule ton coup.','Diese Seite ist voll. Wechsle die Seite oder gehe zurück.','Este lado está lleno. Prueba el otro o deshaz.','Este lado está cheio. Tente o outro ou desfaça.'],
    trySide:['下一颗放到{side}。','Go {side} with the next fruit.','次は{side}に入れよう。','다음은 {side}에 넣어요.','Prochain fruit → {side}','Nächste Frucht → {side}','Siguiente fruta → {side}','Próxima fruta → {side}'],
    rewind:['退回 {n} 步可解，再点提示回到那里。','Undo {n} moves to recover. Tap Hint again to go back.','{n} 手戻すと解けるよ。もう一度ヒントで戻ろう。','{n}수 전으로 돌아가면 풀 수 있어요. 힌트를 다시 누르세요.','Reviens de {n} coups pour réussir. Retouche Indice.','Gehe {n} Züge zurück. Tippe dazu noch einmal auf Tipp.','Retrocede {n} pasos para resolverlo. Toca Pista otra vez.','Volte {n} passos para resolver. Toque em Dica de novo.'],
    restore:['退回 {n} 步','Go back {n} moves','{n} 手戻す','{n}수 되돌리기','Reculer de {n} coups','{n} Züge zurück','Volver {n} pasos','Voltar {n} passos'],
    blocked:['两腮都满了','Both cheeks full','両方とも満杯','양쪽 볼이 꽉 찼어요','Joues pleines','Beide Backen voll','¡Sin espacio!','Sem espaço!'],
    leftover:['还有果子没配对','Unmatched fruit','ペアが足りないよ','짝이 남았어요','Fruits sans paire','Früchte ohne Paar','Quedan frutas sin pareja','Sobraram frutas sem par'],
    short:['清空了，还差连消','Empty, but the chain was short','連鎖が足りないよ','연쇄가 부족해요','Combo trop court','Kette zu kurz','Falta un combo más largo','Faltou um combo maior'],
    failTip:['试试换一边，之前收好的果串会保留。','Try a different side. Earlier sets are safe.','入れる側を変えてみよう。前のセットはそのまま。','방향을 바꿔 봐요. 이전 세트는 유지돼요.','Essaie l’autre côté. Les séries réussies restent acquises.','Versuche die andere Seite. Geschaffte Reihen bleiben erhalten.','Prueba el otro lado. Conservas las series anteriores.','Tente o outro lado. As séries concluídas ficam salvas.'],
    win:['果子全入仓啦！','All tucked away!','ぜんぶしまったよ！','모두 저장했어요!','Tout est en réserve !','Alles verstaut!','¡Todo guardado!','Tudo guardado!'],
    all:['36 关全部完成！','All 36 levels cleared!','全36ステージクリア！','36단계 모두 완료!','36 niveaux terminés !','Alle 36 Level geschafft!','¡36 niveles completados!','36 fases concluídas!'],
    pairs:['已收 {n} 对','Pairs stored · {n}','集めたペア · {n}','저장한 쌍 · {n}','Paires en réserve · {n}','Gesammelte Paare · {n}','Parejas guardadas · {n}','Pares guardados · {n}'],
    best:['最高 {n} 连消','Best chain · {n}','最大 {n} 連鎖','최고 {n}연쇄','Meilleur combo · {n}','Längste Kette · {n}','Mejor combo · {n}','Melhor combo · {n}'],
    medal:['★ 一次过关','★ Flawless','★ 一発クリア','★ 한 번에 성공','★ Sans faute','★ Fehlerfrei','★ Sin fallos','★ Sem erros'],
    bonus:['不用提示、撤销或重试，一次过关得 ★','Clear a level without hints, undo or retries to earn a ★','ヒント・戻す・やり直しなしでクリアすると ★','힌트, 무르기, 재시도 없이 통과하면 ★','Gagne une ★ sans indice, retour ni nouvel essai.','Ohne Tipp, Rückzug oder Neustart gibt es einen ★.','Gana una ★ sin pistas, deshacer ni reintentos.','Ganhe uma ★ sem dicas, desfazer ou novas tentativas.'],
    rule1:['每关三串。按顺序把果子放进左腮或右腮，每侧最多四颗。','Play three sets per level. Send each fruit in order to either cheek. Each holds four.','1ステージは3セット。順番に左右どちらかへ。片方に4個まで入るよ。','한 단계는 세 세트예요. 순서대로 한쪽 볼에 넣어요. 한쪽에 네 개까지 들어가요.','Trois séries par niveau. Répartis les fruits dans l’ordre, quatre par joue au maximum.','Drei Reihen pro Level. Verteile die Früchte der Reihe nach. In jede Backe passen vier.','Cada nivel tiene tres series. Reparte las frutas en orden, hasta cuatro por lado.','São três séries por fase. Distribua as frutas na ordem, até quatro de cada lado.'],
    rule2:['新果留在嘴边的圈里。两圈同款会一起入仓，新露出的也相同就连消。','The newest fruit sits in the ring. Matching rings clear together. Another match underneath continues the chain.','新しい果物は口元の輪へ。左右の輪が同じなら消えて、次も同じなら連鎖！','새 과일은 입가의 원에 놓여요. 두 원이 같으면 사라지고 다음 쌍도 같으면 연쇄돼요.','Le dernier fruit entre dans le cercle. Deux fruits identiques dans les cercles disparaissent. Si la paire suivante correspond, le combo continue.','Die neueste Frucht liegt im Ring. Gleiche Früchte in den Ringen verschwinden. Passt auch das nächste Paar, entsteht eine Kette.','La fruta nueva queda en el círculo. Si los círculos coinciden, se vacían. Si el siguiente par coincide, haces un combo.','A fruta nova fica no círculo. Frutas iguais nos círculos somem juntas. Se o próximo par combinar, o combo continua.'],
    rule3:['用完每串并清空两腮。进阶串还要在一次放果后连消指定对数。','Finish each set with empty cheeks. A chain goal counts pairs cleared in a single move.','全部入れて両ほっぺを空にしよう。連鎖の目標は1手で消すペア数だよ。','과일을 모두 넣고 양쪽 볼을 비우세요. 연쇄 목표는 한 수로 없앨 쌍의 수예요.','Termine chaque série les joues vides. Un combo compte les paires éliminées en un seul coup.','Am Ende müssen beide Backen leer sein. Für eine Kette zählen die Paare eines einzelnen Zugs.','Acaba con ambos lados vacíos. El combo cuenta las parejas que desaparecen en una sola jugada.','Termine cada série com as bochechas vazias. O combo conta os pares que somem numa só jogada.'],
    saved:['已自动保存','Saved automatically','自動保存しました','자동 저장됨','Sauvegarde automatique','Automatisch gespeichert','Guardado automático','Salvo automaticamente'],
    memory:['仅本次有效','This session only','今回のみ保存','이번에만 저장','Session en cours','Nur diese Sitzung','Solo esta sesión','Só nesta sessão'],
    queue:['果串','Fruit order','果物の順番','과일 순서','Ordre des fruits','Reihenfolge','Orden de frutas','Ordem das frutas'],
    now:['当前','Now','今','현재','En jeu','Jetzt','Ahora','Agora'],
    empty:['空','Empty','空','비었음','Vide','Leer','Vacío','Vazio'],
    A:['苹果','Apple','りんご','사과','Pomme','Apfel','Manzana','Maçã'],
    B:['菠萝','Pineapple','パイン','파인애플','Ananas','Ananas','Piña','Abacaxi'],
    C:['蓝莓','Blueberry','ブルーベリー','블루베리','Myrtille','Blaubeere','Arándano','Mirtilo'],
    D:['梨','Pear','梨','배','Poire','Birne','Pera','Pera']
  };
  const languages = ['zh-CN','en','ja','ko','fr','de','es','pt-BR'];
  const dictionaries = {};
  languages.forEach((lang,i) => {
    dictionaries[lang] = Object.fromEntries(Object.entries(rows).map(([key,values])=>[key,values[i]]));
  });
  BooplandI18n.register('hamster-cheeks', dictionaries);
})();