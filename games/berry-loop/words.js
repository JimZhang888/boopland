(() => {
  const langs=["zh-CN","en","ja","ko","fr","de","es","pt-BR"];
  const messages={
    title:["莓果圈圈","Berry Loop","ベリーのわっか","베리 고리","Boucle de baies","Beerenkreis","Aro de bayas","Laço de frutas"],
    levels:["选关","Levels","ステージ選択","단계 선택","Niveaux","Levelauswahl","Niveles","Fases"],
    level:["第 {n} 关","Level {n}","ステージ {n}","{n}단계","Niveau {n}","Level {n}","Nivel {n}","Fase {n}"],
    moves:["剩余步数","Moves","残り手数","남은 횟수","Coups","Züge","Jugadas","Jogadas"],
    order:["还需采收","Left to pick","あといくつ？","남은 수확량","À cueillir","Noch zu ernten","Por recoger","Falta colher"],
    board:["莓果盘，方向键移动，空格起笔或采收，Esc 取消","Berry tray. Arrows move, Space starts or picks, Esc cancels.","矢印で移動、スペースで開始・収穫、Escで中止","화살표로 이동, 스페이스로 시작 또는 수확, Esc로 취소","Flèches pour bouger, espace pour tracer ou cueillir, Échap pour annuler.","Pfeile zum Bewegen, Leertaste zum Starten oder Ernten, Esc zum Abbrechen.","Flechas para moverte, espacio para empezar o recoger, Esc para cancelar.","Setas para mover, espaço para começar ou colher, Esc para cancelar."],
    help:["玩法","How to play","遊び方","게임 방법","Règles","Spielregeln","Cómo jugar","Como jogar"],
    close:["关闭","Close","閉じる","닫기","Fermer","Schließen","Cerrar","Fechar"],
    restart:["重新开始","Restart","やり直す","다시 시작","Recommencer","Neustart","Reiniciar","Reiniciar"],
    confirm:["本局会从头开始","Start this round over?","最初からやり直す？","이번 판을 다시 시작할까요?","Reprendre cette partie à zéro ?","Diese Runde neu starten?","¿Volver a empezar esta partida?","Recomeçar esta partida?"],
    resume:["继续","Resume","つづける","계속","Continuer","Weiter","Continuar","Continuar"],
    free:["自由挑战","Free play","フリー","자유 도전","Défi libre","Freies Spiel","Modo libre","Modo livre"],
    score:["得分","Score","スコア","점수","Score","Punkte","Puntos","Pontos"],
    best:["最高分","Best","ベスト","최고 점수","Record","Rekord","Récord","Recorde"],
    record:["新纪录！","New record!","新記録！","신기록!","Nouveau record !","Neuer Rekord!","¡Nuevo récord!","Novo recorde!"],
    finish:["采收结束","Harvest complete","収穫終了","수확 종료","Fin de la récolte","Ernte beendet","Fin de la cosecha","Fim da colheita"],
    win:["装满啦！","Basket full!","かごいっぱい！","한 바구니 가득!","Panier rempli !","Korb voll!","¡Cesta llena!","Cesta cheia!"],
    all:["36 关全收齐！","All 36 baskets full!","36ステージ制覇！","36단계 모두 완료!","36 paniers remplis !","Alle 36 Körbe voll!","¡36 cestas llenas!","36 cestas cheias!"],
    lose:["步数用完了","Out of moves","手数切れ","남은 횟수가 없어요","Plus de coups","Keine Züge mehr","Sin jugadas","Sem jogadas"],
    again:["再来一局","Play again","もう一度","한 판 더","Rejouer","Nochmal","Otra partida","De novo"],
    next:["下一关","Next level","次へ","다음 단계","Niveau suivant","Nächstes Level","Siguiente","Próxima fase"],
    prevPage:["前一页","Previous page","前のページ","이전 페이지","Page précédente","Vorige Seite","Página anterior","Página anterior"],
    nextPage:["后一页","Next page","次のページ","다음 페이지","Page suivante","Nächste Seite","Página siguiente","Próxima página"],
    guide:["沿虚线划一圈，回到第一颗","Trace the loop back to the first berry.","点線をなぞって最初の実に戻ろう","점선을 따라 첫 열매로 돌아오세요","Suis les pointillés jusqu’au premier fruit.","Folge der Linie zurück zur ersten Beere.","Sigue la línea hasta volver al inicio.","Siga a linha até voltar à primeira fruta."],
    task:["步数用完前，收齐订单上的目标","Fill the order before you run out of moves.","手数がなくなる前に目標をすべて集めよう","횟수가 다 되기 전에 목표를 모두 모으세요","Récolte tout ce qui est indiqué avant d’épuiser tes coups.","Sammle alle gezeigten Ziele, bevor dir die Züge ausgehen.","Completa el pedido antes de quedarte sin jugadas.","Complete o pedido antes que acabem as jogadas."],
    points:["每颗 10 分，连消按轮次翻倍、三倍…","10 points each. Cascades multiply points by 2, then 3 and so on.","1個10点。連鎖すると2倍、3倍と増えるよ","하나에 10점. 연쇄마다 2배, 3배로 늘어요","10 points par fruit. Les cascades multiplient les points par 2, puis 3…","10 Punkte pro Beere. Kaskaden zählen doppelt, dreifach usw.","10 puntos por fruta. Las cascadas multiplican por 2, luego por 3…","10 pontos por fruta. Cascatas multiplicam por 2, depois por 3…"],
    drag:["横竖相连，至少两颗同种果子","Link 2+ alike, across or down.","同じ実を縦か横に2個以上つなごう","같은 열매 2개 이상을 가로나 세로로 이어요","Relie au moins 2 fruits identiques en ligne ou en colonne.","Verbinde gleiche Beeren waagerecht oder senkrecht (ab 2).","Une 2 o más iguales en horizontal o vertical.","Ligue 2 ou mais iguais na horizontal ou vertical."],
    loop:["连回起点，收走全盘同种果子","Close a loop to pick every berry of that kind.","輪を作ると同じ実を全部収穫！","고리를 만들면 같은 열매를 모두 수확해요","Ferme la boucle pour cueillir tous les fruits identiques.","Ein Kreis erntet alle Beeren dieser Sorte.","Cierra un aro y recoge todas las del mismo tipo.","Feche um laço para colher todas do mesmo tipo."],
    release:["成圈啦！松手全收 ×{n}","Loop! Release to pick all {n}.","輪が完成！離して{n}個収穫","고리 완성! 놓으면 {n}개 수확","Boucle ! Relâche pour cueillir les {n}.","Kreis! Loslassen und alle {n} ernten.","¡Aro! Suelta y recoge las {n}.","Laço! Solte e colha as {n}."],
    combo:["连消 ×{n}","Cascade ×{n}","{n}連鎖","{n}연쇄","Cascade ×{n}","Kaskade ×{n}","Cascada ×{n}","Cascata ×{n}"],
    fall:["补位时横竖四连，自动采收","A new line of 4 after a drop picks itself.","落ちて新たに4個並ぶと自動で収穫","떨어질 때 새로 4개가 나란히 서면 자동 수확해요","Après une chute, un nouvel alignement de 4 se cueille tout seul.","Neue Viererreihen nach dem Fallen erntest du automatisch.","Si al caer se alinean 4 iguales, se recogen solas.","Se 4 iguais se alinharem ao cair, a colheita é automática."],
    flower:["采下花格上的果子，就能收花","Pick berries on flowers to collect both.","花の上の実を取ると花も集まるよ","꽃 위의 열매를 따면 꽃도 모여요","Cueille les fruits sur les fleurs pour ramasser les deux.","Ernte die Beere auf einer Blüte, um beide zu sammeln.","Recoge la fruta sobre la flor para llevarte ambas.","Colha a fruta sobre a flor para pegar as duas."],
    water:["浇水","Water","水やり","물 주기","Arroser","Gießen","Regar","Regar"],
    power:["浇水能长出一个圈，每局免费一次","Water once per round to grow a loop for free.","水やりで輪ができるよ。1回だけ、手数はそのまま","한 판에 한 번, 횟수 소모 없이 물을 줘서 고리를 만들어요","Arrose pour créer une boucle sans jouer de coup, une fois par partie.","Einmal pro Runde wächst durch Gießen ein Kreis, ohne Zug.","Riega para crear un aro gratis una vez por partida.","Regue uma vez por partida para criar um laço sem gastar jogadas."],
    sprout:["新果子长成圈啦！","A new loop has grown!","新しい輪ができた！","새 고리가 생겼어요!","Une boucle a poussé !","Ein neuer Kreis ist da!","¡Ha crecido un aro!","Brotou um laço!"],
    stars:["剩 2 步得三星，剩 1 步得两星","Save 2 moves for 3 stars, 1 for 2 stars.","2手残せば星3つ、1手なら星2つ","2회 남기면 별 3개, 1회 남기면 별 2개","Garde 2 coups pour 3 étoiles ou 1 pour 2.","2 Züge übrig bringen 3 Sterne, 1 Zug bringt 2.","Guarda 2 jugadas para 3 estrellas o 1 para 2.","Guarde 2 jogadas para 3 estrelas ou 1 para 2."],
    challenge:["20 步冲高分，成圈得双倍","20 moves. Loops score double.","20手で挑戦。輪で得点2倍","20회 도전! 고리는 점수 2배","20 coups. Une boucle double les points.","20 Züge. Kreise punkten doppelt.","20 jugadas. Los aros puntúan doble.","20 jogadas. Laços valem o dobro."],
    fruit:["草莓,蓝莓,金莓,桑葚,醋栗,花,圈","Strawberry,Blueberry,Golden berry,Mulberry,Gooseberry,Flower,Loop","イチゴ,ブルーベリー,ゴールデンベリー,クワの実,スグリ,花,輪","딸기,블루베리,골든베리,오디,구스베리,꽃,고리","Fraise,Myrtille,Physalis,Mûre,Groseille,Fleur,Boucle","Erdbeere,Heidelbeere,Goldbeere,Maulbeere,Stachelbeere,Blüte,Kreis","Fresa,Arándano,Aguaymanto,Mora,Grosella,Flor,Aro","Morango,Mirtilo,Physalis,Amora,Groselha,Flor,Laço"]
  };
  BooplandI18n.register("berry-loop",Object.fromEntries(langs.map((lang,i)=>[lang,
    Object.fromEntries(Object.entries(messages).map(([key,row])=>[key,row[i]]))
  ])));
})();


