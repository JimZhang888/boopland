(()=>{
  const rows={
    title:'拼布小铺|Quilt Shop|キルト工房|퀼트 공방|Atelier quilt|Quiltstube|Taller de retales|Ateliê de quilt',
    restart:'重开|Restart|やり直す|다시 시작|Rejouer|Neustart|Reiniciar|Reiniciar',
    help:'怎么玩|How to play|遊び方|게임 방법|Règles|Spielregeln|Cómo jugar|Como jogar',
    close:'关闭|Close|閉じる|닫기|Fermer|Schließen|Cerrar|Fechar',
    endless:'无尽|Endless|エンドレス|무한|Infini|Endlos|Sin fin|Infinito',
    orders:'委托|Orders|注文|주문|Commandes|Aufträge|Pedidos|Pedidos',
    undo:'撤销|Undo|戻す|취소|Annuler|Zurück|Deshacer|Desfazer',
    hint:'提示|Hint|ヒント|힌트|Indice|Tipp|Pista|Dica',
    swap:'换片|Swap|交換|교환|Changer|Tausch|Cambiar|Trocar',
    score:'得分|Score|得点|점수|Score|Punkte|Puntos|Pontos',
    best:'最高分|Best|最高点|최고점|Record|Rekord|Récord|Recorde',
    chain:'连击|Streak|連続|연속|Série|Serie|Racha|Combo',
    cross:'十字！|Cross!|クロス！|십자!|Croix !|Kreuz!|¡Cruce!|Cruz!',
    moves:'剩余步数|Moves left|残り手数|남은 횟수|Coups restants|Züge übrig|Jugadas|Jogadas',
    buttons:'纽扣|Buttons|ボタン|단추|Boutons|Knöpfe|Botones|Botões',
    lines:'消除|Lines|ライン|줄|Lignes|Linien|Líneas|Linhas',
    intro:'拖入布片，铺满一行或一列|Drag a patch to fill a row or column|布を置いて縦か横をそろえよう|조각을 끌어 가로나 세로 한 줄을 채워요|Glissez une pièce pour remplir une ligne ou colonne|Fülle eine Reihe oder Spalte mit Stoff|Arrastra y completa filas o columnas|Arraste e complete linhas ou colunas',
    next:'三块用完，再来一组|Use all three for a fresh set|3枚使うと次のセットへ|세 조각을 다 쓰면 새 조각이 나와요|Placez les trois pièces pour en recevoir trois autres|Lege alle drei für ein neues Set|Usa las tres para recibir otras tres|Use as três para ganhar outras três',
    build:'连续消行，连击加分|Clear on consecutive turns for a bonus|連続で消すとボーナス|연속으로 줄을 지우면 추가 점수|Enchaînez les lignes pour un bonus|Lösche in Folge für Extrapunkte|Encadena jugadas con líneas para sumar más|Complete linhas em sequência para ganhar mais',
    seek:'消掉纽扣所在的行或列|Clear lines through the buttons|ボタンのある列を縦か横に消そう|단추가 있는 줄을 지워요|Effacez les lignes qui passent par les boutons|Lösche Linien mit Knöpfen|Elimina líneas con botones|Elimine linhas com botões',
    twice:'红扣消两次，十字一次解开|Red buttons need two lines or one cross|赤は2回かクロス1回で取れるよ|빨간 단추는 두 번 또는 십자로 지워요|Bouton rouge · deux passages ou une croix|Rot braucht zwei Linien oder ein Kreuz|Rojo · dos líneas o un cruce|Vermelho · duas linhas ou uma cruz',
    direction:'箭头纽扣要顺着箭头消除|Match the line to the arrow|矢印の向きに消そう|화살표 방향으로 줄을 지워요|Suivez le sens des flèches|Lösche in Pfeilrichtung|Sigue la dirección de las flechas|Siga a direção das setas',
    tap:'点绣布放下，或直接拖动|Tap the cloth to place, or drag|タップかドラッグで置こう|천을 누르거나 끌어서 놓으세요|Touchez la grille ou faites glisser la pièce|Tippe aufs Tuch oder ziehe den Stoff|Toca la tela o arrastra la pieza|Toque no tecido ou arraste a peça',
    choose:'先选一块布片|Choose a patch first|まず布を選ぼう|먼저 조각을 골라요|Choisissez une pièce|Wähle einen Stoff|Elige un retal|Escolha um retalho',
    invalid:'这里放不下，试试空格|No room here. Try an empty space|空いている場所に置こう|빈 곳에 놓아 보세요|Cherchez un espace libre|Suche eine freie Stelle|Busca un hueco libre|Procure um espaço livre',
    stuck:'没有空位了，换片或撤销|No fit. Swap or undo|置けないので交換か戻すを選ぼう|놓을 곳이 없어요. 교환하거나 취소하세요|Plus de place. Changez ou annulez|Kein Platz. Tausche oder gehe zurück|Sin sitio. Cambia o deshaz|Sem espaço. Troque ou desfaça',
    lost:'没有空位了|Out of space|置ける場所がないよ|공간이 없어요|Plus de place|Kein Platz mehr|No queda espacio|Sem espaço',
    won:'委托完成|Order complete|注文完成|주문 완성|Commande prête|Auftrag fertig|Pedido listo|Pedido pronto',
    limit:'步数用完了|Out of moves|手数切れ|횟수를 다 썼어요|Plus de coups|Keine Züge übrig|Sin jugadas|Sem jogadas',
    record:'新纪录！|New best!|新記録！|신기록!|Nouveau record !|Neuer Rekord!|¡Nuevo récord!|Novo recorde!',
    again:'再来一局|Play again|もう一度|한 판 더|Rejouer|Noch mal|Otra partida|Jogar de novo',
    forward:'下一单|Next order|次の注文|다음 주문|Commande suivante|Nächster Auftrag|Siguiente pedido|Próximo pedido',
    result:'用了 {n} 步 · 最少 {b} 步|Moves {n} · Best {b}|手数 {n} · ベスト {b}|횟수 {n} · 최단 {b}|Coups {n} · Record {b}|Züge {n} · Rekord {b}|Jugadas {n} · Récord {b}|Jogadas {n} · Recorde {b}',
    confirm:'放弃本局，从头开始？|Discard this run and start over?|このプレイを破棄してやり直す？|이번 판을 포기하고 다시 시작할까요?|Abandonner et recommencer ?|Diese Runde aufgeben und neu starten?|¿Descartar esta partida y reiniciar?|Descartar a partida e recomeçar?',
    resume:'继续|Continue|続ける|계속|Continuer|Weiter|Continuar|Continuar',
    slot:'布片 {n}|Patch {n}|布 {n}|조각 {n}|Pièce {n}|Stoff {n}|Retal {n}|Retalho {n}',
    board:'绣布，数字 1–3 选片，方向键移动，回车放下|Cloth. Pick with 1–3, move with arrows, press Enter to place|布。1〜3で選択、矢印で移動、Enterで置く|천. 1~3 선택, 방향키 이동, Enter로 놓기|Tissu. Choix avec 1–3, flèches pour déplacer, Entrée pour poser|Tuch. 1–3 wählen, Pfeile bewegen, Eingabe legt ab|Tela. Elige con 1–3, mueve con las flechas, coloca con Intro|Tecido. Escolha com 1–3, mova com as setas, coloque com Enter',
    placeRule:'拖动布片，或先点布片再点空格。填满整行或整列就会消除。|Drag a patch or tap it and then the cloth. Full rows and columns clear.|布をドラッグするか、布と空きマスを順にタップ。縦か横がそろうと消えます。|조각을 끌거나 조각과 빈칸을 차례로 누르세요. 가로나 세로가 꽉 차면 사라져요.|Glissez une pièce ou touchez la pièce puis la grille. Les lignes et colonnes pleines disparaissent.|Ziehe einen Stoff oder tippe erst ihn und dann ein Feld an. Volle Reihen und Spalten verschwinden.|Arrastra un retal o toca el retal y luego la tela. Se borran las filas y columnas completas.|Arraste um retalho ou toque nele e depois no tecido. Linhas e colunas completas somem.',
    comboRule:'连续消除有加分。横竖同消就是十字。换片后，每 2 个十字补一次换片，最多存 2 次。|Clear on consecutive turns for bonus points. Clear both ways for a cross. After a swap, every 2 crosses refill one swap, up to 2.|連続消しで加点。縦横同時でクロス。交換後、クロス2回で交換が1回回復。上限は2回。|연속으로 지우면 보너스! 가로와 세로를 함께 지우면 십자예요. 교환 후 십자 2회마다 교환 1회가 충전돼요. 최대 2회까지예요.|Enchaînez les lignes pour un bonus. Effacez dans les deux sens pour une croix. Après un échange, 2 croix rendent un échange, jusqu’à 2.|Serien bringen Extrapunkte. Beide Richtungen zugleich ergeben ein Kreuz. Nach dem Tauschen geben 2 Kreuze einen Tausch zurück, maximal 2.|Encadena líneas para sumar más. Ambas direcciones a la vez forman un cruce. Tras cambiar, cada 2 cruces recuperas un cambio, hasta 2.|Faça sequências para ganhar bônus. Eliminar nos dois sentidos forma uma cruz. Após trocar, cada 2 cruzes recuperam uma troca, até 2.',
    taskRule:'委托里，在步数内消掉所有纽扣。红扣需两次，箭头扣按方向消。|In orders, clear all buttons within the move limit. Hit red twice and follow arrows.|注文は手数内に全ボタンを消します。赤は2回、矢印はその方向に消します。|주문은 정해진 횟수 안에 모든 단추를 지워요. 빨간색은 두 번, 화살표는 해당 방향으로 지워요.|Pour les commandes, retirez tous les boutons en un nombre limité de coups. Passez deux fois sur les rouges et suivez les flèches.|Entferne bei Aufträgen alle Knöpfe in den vorgegebenen Zügen. Triff rote zweimal und folge den Pfeilen.|En los pedidos, quita todos los botones antes de agotar las jugadas. Pasa dos veces por los rojos y sigue las flechas.|Nos pedidos, retire os botões antes de acabar as jogadas. Passe duas vezes pelos vermelhos e siga as setas.',
    complete:'全部委托完成！|All orders complete!|全注文完成！|모든 주문 완성!|Toutes les commandes sont prêtes !|Alle Aufträge fertig!|¡Todos los pedidos listos!|Todos os pedidos prontos!',
    review:'查看绣布|View cloth|布を見る|천 보기|Voir le tissu|Tuch ansehen|Ver tela|Ver tecido'
  };
  const messages={};
  BooplandI18n.languages.forEach(({code},i)=>{
    messages[code]=Object.fromEntries(Object.entries(rows).map(([k,v])=>[k,v.split('|')[i]]));
  });
  BooplandI18n.register('quilt',messages);
})();
