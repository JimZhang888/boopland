(() => {
  const codes=['zh-CN','en','ja','ko','fr','de','es','pt-BR'];
  const messages=Object.fromEntries(codes.map(code=>[code,{}]));
  // Each row follows the language order above, including all live status text.
  const rows={
    title:'小偷长长手|The Stretchy Thief|のびのび怪盗|쭉쭉 도둑|Le bras élastique|Langfinger|El ladrón elástico|O ladrão elástico',
    help:'怎么玩|How to play|遊び方|게임 방법|Règles du jeu|Spielregeln|Cómo jugar|Como jogar',
    pause:'暂停|Pause|一時停止|일시 정지|Pause|Pause|Pausa|Pausa',
    resume:'继续|Resume|つづける|계속|Reprendre|Weiter|Continuar|Continuar',
    close:'关闭|Close|閉じる|닫기|Fermer|Schließen|Cerrar|Fechar',
    levels:'选关|Levels|ステージ選択|단계 선택|Niveaux|Levelwahl|Niveles|Fases',
    level:'第 {n} 关|Level {n}|ステージ {n}|{n}단계|Niveau {n}|Level {n}|Nivel {n}|Fase {n}',
    hint:'提示|Hint|ヒント|힌트|Indice|Tipp|Pista|Dica',
    undo:'撤回|Undo|戻す|되돌리기|Annuler|Zurück|Deshacer|Desfazer',
    reset:'重画|Redraw|描き直す|다시 그리기|Refaire|Neu|Redibujar|Refazer',
    retry:'重试|Retry|再挑戦|다시 시도|Réessayer|Nochmal|Reintentar|Tentar de novo',
    replay:'再收一次|Pull again|もう一度引く|다시 당기기|Ramener|Einholen|Recoger|Recolher',
    next:'下一关|Next|次へ|다음|Suite|Weiter|Siguiente|Próxima',
    field:'甜点盘，拖动爪子或点击转角|Dessert tray. Drag the paw or tap corners.|お菓子のトレー。手をドラッグするか曲がり角をタップ|디저트 쟁반. 앞발을 끌거나 꺾을 곳을 터치하세요|Plateau de desserts. Glissez la patte ou touchez les virages.|Tablett. Ziehe die Pfote oder tippe die Kurven an.|Bandeja. Arrastra la patita o toca las esquinas.|Bandeja. Arraste a patinha ou toque nas curvas.',
    start:'拖动爪子去拿甜点，也能点按拐弯。|Drag the paw to the treat, or tap each turn.|手をおやつまでドラッグ。曲がり角をタップしてもOK。|앞발을 간식까지 끌거나 꺾을 곳을 톡톡 누르세요.|Glissez la patte vers le gâteau ou touchez chaque virage.|Ziehe die Pfote zum Nachtisch oder tippe die Kurven an.|Arrastra la patita al postre o toca cada giro.|Arraste a patinha até o doce ou toque em cada curva.',
    room:'绕开饼干，给回程的甜点留点空。|Leave room for the treat on the way back.|帰りのおやつの幅を空けてね。|돌아올 때 간식이 지나갈 틈을 남겨요.|Laissez de la place pour le retour du dessert.|Lass auf dem Rückweg Platz für den Nachtisch.|Deja espacio para que vuelva el postre.|Deixe espaço para o doce na volta.',
    switch:'碰一下小花，薄荷饼干就会融化。|Touch the flower to melt the mint biscuit.|花に触れるとミントクッキーが溶けるよ。|꽃을 누르면 민트 과자가 녹아요.|Touchez la fleur pour faire fondre le biscuit vert.|Berühre die Blume, damit der Minzkeks schmilzt.|Toca la flor para derretir la galleta verde.|Toque na flor para derreter o biscoito verde.',
    rolling:'取到后糖球会动，按住画面让甜点等一等。|Candy rolls on the way back. Hold to stop the treat.|帰りは飴が動くよ。長押しでおやつを止めよう。|돌아올 때 사탕이 굴러요. 길게 눌러 간식을 멈춰요.|Au retour, les bonbons roulent. Maintenez pour arrêter le dessert.|Auf dem Rückweg rollen Bonbons. Halten stoppt den Nachtisch.|Los caramelos ruedan al volver. Mantén pulsado para frenar.|As balas rolam na volta. Segure para frear o doce.',
    follow:'沿虚线伸手，圆点处转弯。|Follow the dashes. Turn at the dots.|点線に沿って丸で曲がろう。|점선을 따라가다 동그라미에서 꺾어요.|Suivez les tirets et tournez aux points.|Folge der Linie. An den Punkten abbiegen.|Sigue la línea y gira en los puntos.|Siga o tracejado e vire nos pontos.',
    risk:'红叉处太窄，撤回再绕远一点。|Too tight at the cross. Undo and go wider.|×は狭いよ。戻して大回りしよう。|× 표시가 좁아요. 되돌려 더 크게 돌아요.|Trop étroit à la croix. Annulez et passez plus loin.|Am Kreuz zu eng. Zurück und weiter ausholen.|La cruz marca un roce. Deshaz y abre la curva.|A cruz indica aperto. Desfaça e abra a curva.',
    ready:'拿到了！松手带回。|Got it! Release to return.|取れた！離して戻ろう。|잡았다! 손을 떼면 돌아와요.|Attrapé ! Relâchez pour revenir.|Erwischt! Zum Einholen loslassen.|¡Lo tienes! Suelta para volver.|Pegou! Solte para voltar.',
    carry:'拿到了，沿原路带回来！|Got it! Retracing your path.|取れた！同じ道を戻るよ。|잡았다! 왔던 길로 돌아가요.|Attrapé ! Retour par le même chemin.|Erwischt! Zurück auf demselben Weg.|¡Lo tienes! De vuelta por el mismo camino.|Pegou! Voltando pelo mesmo caminho.',
    brake:'按住画面停住甜点，避开糖球。|Hold anywhere to wait for the candy to pass.|画面を長押しして飴をやり過ごそう。|화면을 길게 눌러 사탕이 지나가길 기다려요.|Maintenez pour laisser passer les bonbons.|Gedrückt halten, bis die Bonbons vorbei sind.|Mantén pulsado para dejar pasar los caramelos.|Segure até as balas passarem.',
    wait:'松手继续收回。|Release to keep moving.|離すとまた動くよ。|손을 떼면 계속 움직여요.|Relâchez pour continuer.|Zum Weiterfahren loslassen.|Suelta para seguir.|Solte para continuar.',
    clear:'✓ 现在松手，整条路畅通！|✓ Release now for a clear path!|✓ 今離せば最後まで通れるよ！|✓ 지금 떼면 끝까지 갈 수 있어요!|✓ Relâchez maintenant, la voie est libre !|✓ Jetzt loslassen, der Weg ist frei!|✓ ¡Suelta ahora, vía libre!|✓ Solte agora, caminho livre!',
    wall:'爪子撞上饼干了，换条路吧。|The paw hit a biscuit. Try another path.|手がクッキーに当たったよ。道を変えよう。|앞발이 과자에 닿았어요. 다른 길로 가요.|La patte a heurté un biscuit. Changez de chemin.|Die Pfote stößt an einen Keks. Versuch einen Umweg.|La patita dio en una galleta. Prueba otra ruta.|A pata bateu no biscoito. Tente outra rota.',
    wide:'甜点卡住了！回程需要更宽的弯。|Treat stuck! Make a wider turn for the return.|おやつが引っかかった！もっと大回りしよう。|간식이 걸렸어요! 더 크게 돌아요.|Dessert coincé ! Prenez un virage plus large.|Festgeklemmt! Hole in der Kurve weiter aus.|¡Se atascó el postre! Abre más la curva.|O doce ficou preso! Abra mais a curva.',
    knot:'袖子打结了，别绕回自己身上。|Tangled! Avoid crossing your sleeve.|袖が絡んだ！交差しないようにね。|소매가 엉켰어요. 겹치지 않게 그려요.|Un nœud ! Ne croisez pas la manche.|Verknotet! Kreuze den Ärmel nicht.|¡Un nudo! No cruces la manga.|Deu um nó! Não cruze a manga.',
    long:'手臂伸到底了，试试抄近路。|Out of reach. Try a shortcut.|手が届かない！近道を探そう。|팔이 모자라요. 지름길을 찾아요.|Trop loin ! Prenez un raccourci.|Zu weit! Such eine Abkürzung.|No llegas. Prueba un atajo.|Longe demais. Tente um atalho.',
    roll:'撞上糖球了！再收一次，按住画面等它滚过。|Candy collision! Pull again and hold to wait.|飴に当たった！もう一度引いて長押しで待とう。|사탕에 닿았어요! 다시 당기고 길게 눌러 기다려요.|Un bonbon ! Réessayez en maintenant pour attendre.|Bonbon getroffen! Noch mal einholen und zum Warten halten.|¡Choque! Recoge otra vez y mantén pulsado para esperar.|Bateu na bala! Recolha de novo e segure para esperar.',
    win:'甜点到手！|Sweet success!|おやつゲット！|간식 획득!|À table !|Lecker!|¡Postre conseguido!|Hora da sobremesa!',
    all:'24 关全过啦！|All 24 cleared!|全24面クリア！|24단계 모두 성공!|24 niveaux réussis !|Alle 24 geschafft!|¡24 niveles superados!|24 fases concluídas!',
    stars:'{n} 颗星|{n} stars|星 {n} 個|별 {n}개|Étoiles : {n}|Sterne: {n}|Estrellas: {n}|Estrelas: {n}',
    length:'臂长 {n}|Length {n}|長さ {n}|길이 {n}|Longueur {n}|Länge {n}|Longitud {n}|Comprimento {n}',
    best:'最短 {n}|Best {n}|最短 {n}|최단 {n}|Record {n}|Rekord {n}|Récord {n}|Recorde {n}',
    short:'短线奖 ≤ {n}|Bonus ≤ {n}|短い道 ≤ {n}|보너스 ≤ {n}|Bonus ≤ {n}|Bonus ≤ {n}|Extra ≤ {n}|Bônus ≤ {n}',
    volatile:'无法保存，成绩仅在本页有效。|Storage unavailable. Scores last only on this page.|保存できません。このページでのみ有効です。|저장할 수 없어 이 페이지에서만 유효해요.|Sauvegarde impossible. Scores valables sur cette page seulement.|Speichern nicht möglich. Rekorde gelten nur hier.|Sin guardado. Las marcas solo duran en esta página.|Sem salvamento. Recordes só valem nesta página.',
    guide:'拖爪子或依次点转角。避开饼干，别打结。松手后甜点原路返回，比爪子更宽。|Drag or tap each turn. Avoid biscuits and knots. Release to bring the wider treat back along your path.|ドラッグかタップで曲がり、クッキーと交差を避けよう。離すと手より大きなおやつが同じ道を戻るよ。|끌거나 꺾을 곳을 눌러요. 과자와 매듭을 피하세요. 손을 떼면 더 큰 간식이 되돌아와요.|Glissez ou touchez les virages. Évitez biscuits et nœuds. Relâchez pour ramener le dessert, plus large que la patte.|Ziehen oder Kurven antippen. Meide Kekse und Knoten. Beim Loslassen kommt die breitere Nachspeise auf demselben Weg zurück.|Arrastra o toca cada giro. Evita galletas y nudos. Al soltar, el postre, más ancho, vuelve por la misma ruta.|Arraste ou toque nas curvas. Evite biscoitos e nós. Ao soltar, o doce, mais largo, volta pelo mesmo caminho.',
    reward:'取回得一星。摘星、臂长不超金线，各加一星。|One star for delivery, one for the star and one for staying within the gold mark.|持ち帰り、星を取る、金の目盛り以内で各1つ星。|가져오기, 별 줍기, 금색 선 이내에 각각 별 하나씩!|Une étoile par objectif : livrer, toucher l’étoile et respecter la limite dorée.|Je ein Stern für die Rückkehr, den Stern unterwegs und die Länge bis zur Goldmarke.|Una estrella por volver, otra por tocar la estrella y otra por no pasar la marca dorada.|Uma estrela por voltar, outra por pegar a estrela e outra por não passar da marca dourada.',
    timing:'糖球只撞甜点。回程按住画面等候，打开提示可看松手时机。|Candy only hits the treat. Hold to wait on return. Hint shows when to release.|飴はおやつに当たるよ。帰りは長押しで待機。ヒントで離す時が分かるよ。|사탕은 간식에만 닿아요. 돌아올 때 길게 눌러 기다려요. 힌트로 놓을 때를 확인해요.|Seul le dessert craint les bonbons. Maintenez pour patienter. L’indice indique quand lâcher.|Bonbons treffen nur den Nachtisch. Halten zum Warten. Der Tipp zeigt, wann du loslassen kannst.|Los caramelos solo chocan con el postre. Mantén para esperar. La pista te avisa para soltar.|As balas só atingem o doce. Segure para esperar. A dica avisa quando soltar.'
  };
  for(const [key,row] of Object.entries(rows)){
    const values=row.split('|');
    codes.forEach((lang,i)=>messages[lang][key]=values[i])
  }
  BooplandI18n.register('stretch',messages)
})();