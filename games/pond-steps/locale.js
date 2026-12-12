'use strict';
(() => {
  const languages=['zh-CN','en','ja','ko','fr','de','es','pt-BR'];
  const text={
    title:'小蛙踏荷|Pond Steps|カエルの蓮渡り|개구리의 연잎 여행|De feuille en feuille|Frosch am Teich|Saltos en el estanque|Saltos na lagoa',
    sound:'音效|Sound|効果音|효과음|Son|Ton|Sonido|Som',
    help:'怎么玩|How to play|遊び方|게임 방법|Comment jouer|Spielregeln|Cómo jugar|Como jogar',
    restart:'重来|Restart|やり直す|처음부터|Rejouer|Neustart|Reiniciar|Reiniciar',
    undo:'撤销|Undo|一手戻す|무르기|Annuler|Zurück|Deshacer|Desfazer',
    hint:'提示|Hint|ヒント|힌트|Indice|Tipp|Pista|Dica',
    close:'关闭|Close|閉じる|닫기|Fermer|Schließen|Cerrar|Fechar',
    map:'荷塘图册|Pond album|池のアルバム|연못 도감|Album des étangs|Teichalbum|Álbum de estanques|Álbum de lagoas',
    level:'荷塘 {n}|Pond {n}|池 {n}|연못 {n}|Étang {n}|Teich {n}|Estanque {n}|Lagoa {n}',
    collection:'我的收藏|Collection|コレクション|수집품|Collection|Sammlung|Colección|Coleção',
    left:'还需踩 {n} 次|Pad visits left: {n}|残り {n} 回|남은 횟수 {n}|Sauts restants avant la fleur : {n}|Sprünge vor der Blüte: {n}|Saltos antes de la flor: {n}|Saltos antes da flor: {n}',
    caught:'萤火虫 {n} / 72|Fireflies {n} / 72|ホタル {n} / 72|반딧불이 {n} / 72|Lucioles {n} / 72|Glühwürmchen {n} / 72|Luciérnagas {n} / 72|Vaga-lumes {n} / 72',
    prev:'上一组|Previous set|前の組|이전 묶음|Série précédente|Vorige Gruppe|Grupo anterior|Grupo anterior',
    next:'下一组|Next set|次の組|다음 묶음|Série suivante|Nächste Gruppe|Grupo siguiente|Próximo grupo',
    replay:'再玩一次|Replay|もう一度|다시 하기|Rejouer|Nochmal|Repetir|Jogar de novo',
    go:'下一塘|Next pond|次の池|다음 연못|Étang suivant|Zum nächsten Teich|Otro estanque|Próxima lagoa',
    basic:'横着或竖着点最近的一片叶。能跨水，不能越过叶片或荷花。|Tap the first pad in a row or column. Jump over water, never over a pad or flower.|上下左右の一番近い葉をタップ。水は越せますが、葉や花は越せません。|상하좌우로 가장 가까운 잎을 눌러요. 물만 건너뛸 수 있어요.|Touchez la première feuille en ligne ou en colonne. Seule l’eau peut être franchie.|Tippe auf das nächste Blatt in der Reihe oder Spalte. Nur Wasser ist überspringbar.|Toca la primera hoja en horizontal o vertical. Solo puedes saltar por encima del agua.|Toque na primeira folha na horizontal ou vertical. Só dá para pular por cima da água.',
    goal:'跳走后叶片下沉。踩完所有叶片，最后跳上荷花。|Pads sink when you leave. Visit every pad, then jump to the flower.|離れた葉は沈みます。すべての葉を踏んでから花へ。|떠난 잎은 가라앉아요. 모든 잎을 밟고 마지막에 꽃으로 가요.|La feuille coule après le départ. Passez sur toutes les feuilles avant de rejoindre la fleur.|Beim Absprung sinkt das Blatt. Besuche alle Blätter und spring zuletzt zur Blüte.|Al salir, la hoja se hunde. Pisa todas las hojas y luego salta a la flor.|A folha afunda quando você sai. Pise em todas as folhas antes de chegar à flor.',
    double:'金叶要踩两次。|Visit golden pads twice.|金の葉は2回踏もう。|금빛 잎은 두 번 밟아요.|Passez deux fois sur chaque feuille dorée.|Besuche goldene Blätter zweimal.|Pisa dos veces las hojas doradas.|Pise duas vezes nas folhas douradas.',
    eddy:'跳入漩涡，从同标记的另一端出来。每对用一次。|Jump into a whirlpool to exit at its twin. Use each pair once.|渦に入ると同じ印の渦へ。各組1回ずつ。|소용돌이에 뛰어들면 같은 표시로 나와요. 한 쌍에 한 번씩 이용해요.|Un tourbillon mène à son jumeau. Utilisez chaque paire une fois.|Ein Strudel führt zum gleichen Symbol. Nutze jedes Paar einmal.|Cada remolino lleva a su pareja. Usa cada par una vez.|O redemoinho leva ao par com o mesmo símbolo. Use cada par uma vez.',
    arrow:'从箭头叶起跳时，只能顺箭头走。|Leave an arrow pad only in the direction shown.|矢印の葉からは矢印の方向にだけ跳べます。|화살표 잎에서는 표시된 방향으로만 뛰어요.|Quittez la feuille dans le sens de la flèche.|Verlasse Pfeilblätter nur in Pfeilrichtung.|Sal de la hoja en la dirección de la flecha.|Saia da folha na direção da seta.',
    perfect:'不用提示和撤销过关，收集萤火虫。|Finish without hints or undo to collect a firefly.|ヒントと一手戻しを使わずにクリアしてホタルを集めよう。|힌트와 무르기 없이 완료하면 반딧불이를 모을 수 있어요.|Terminez sans indice ni annulation pour gagner une luciole.|Ohne Tipps und Zurücknehmen erhältst du ein Glühwürmchen.|Termina sin pistas ni deshacer para ganar una luciérnaga.|Conclua sem dicas nem desfazer para ganhar um vaga-lume.',
    unlock:'每组过 6 关得新头饰。再点一下可摘下。|Clear 6 ponds in a set to earn its hat. Tap again to take it off.|各組で6つの池をクリアすると帽子を獲得。もう一度タップで外せます。|묶음마다 6개를 깨면 모자를 얻어요. 다시 눌러 벗어요.|Terminez 6 étangs par série pour gagner un chapeau. Retouchez-le pour le retirer.|Löse 6 Teiche einer Gruppe für einen Hut. Zum Absetzen erneut antippen.|Supera 6 estanques de un grupo para ganar su gorro. Tócalo de nuevo para quitártelo.|Complete 6 lagoas por grupo para ganhar um chapéu. Toque de novo para tirar.',
    gift:'新头饰 · 去试戴|New hat · Try it on|新しい帽子を試す|새 모자 써 보기|Essayer le nouveau chapeau|Neuen Hut anprobieren|Probar gorro nuevo|Experimentar chapéu',
    tap:'点横竖最近的荷叶，最后去荷花|Tap the next pad across or up. Flower last!|縦横の隣の葉をタップ。花は最後！|상하좌우로 가까운 잎을 눌러요. 꽃은 마지막에!|Touchez la feuille voisine en ligne ou colonne. La fleur en dernier !|Tippe waagerecht oder senkrecht aufs nächste Blatt. Die Blüte zuletzt!|Toca la hoja más cercana en fila o columna. ¡La flor al final!|Toque na folha vizinha em linha ou coluna. A flor por último!',
    cross:'可以跨过水面，不能跳过荷叶|Leap over water, never over pads.|水は越せるけど、葉は越せないよ。|물은 건너뛰어도 잎은 건너뛸 수 없어요.|Sautez par-dessus l’eau, jamais par-dessus les feuilles.|Überspringe Wasser, aber keine Blätter.|Salta sobre el agua, nunca sobre las hojas.|Pule sobre a água, nunca sobre as folhas.',
    final:'去荷花上吧！|Jump to the flower!|花へジャンプ！|꽃으로 뛰어요!|Sautez sur la fleur !|Spring zur Blüte!|¡Salta a la flor!|Pule para a flor!',
    early:'先踩完荷叶，荷花留到最后|Visit every pad first. Flower last!|すべての葉を踏んでから花へ。|잎을 모두 밟은 뒤 꽃으로 가요.|Toutes les feuilles avant la fleur !|Erst alle Blätter, dann die Blüte!|¡Primero todas las hojas y luego la flor!|Primeiro as folhas, depois a flor!',
    wrong:'横竖跳到最近的一片|Jump to the first pad in a straight line.|上下左右で一番近い葉へ。|상하좌우로 가장 가까운 잎으로 뛰어요.|Visez la première feuille en ligne ou colonne.|Nächstes Blatt in der Reihe oder Spalte wählen.|Salta a la primera hoja en horizontal o vertical.|Pule na primeira folha na horizontal ou vertical.',
    stuck:'没路啦，撤销再试试|No way out. Undo and try again.|行き止まり。一手戻そう。|막혔어요. 한 수 물러 보세요.|Impasse ! Annulez le dernier saut.|Sackgasse! Nimm einen Sprung zurück.|Sin salida. Deshaz el salto.|Sem saída. Desfaça o salto.',
    back:'往回撤 {n} 步就有路|Undo {n} to get back on track.|{n} 手戻せば進めるよ。|{n}번 무르면 길이 생겨요.|Revenez de {n} saut(s) pour retrouver un chemin.|Gehe {n} Schritte zurück für einen Lösungsweg.|Retrocede {n} para encontrar una ruta.|Volte {n} para encontrar um caminho.',
    follow:'跟着萤火虫跳|Follow the firefly.|ホタルのところへ。|반딧불이를 따라가요.|Suivez la luciole.|Folge dem Glühwürmchen.|Sigue a la luciérnaga.|Siga o vaga-lume.',
    bloom:'荷花开了！|In bloom!|花が咲いた！|꽃이 피었어요!|En fleurs !|Aufgeblüht!|¡Floreció!|Floresceu!',
    all:'满塘花开！|All 72 in bloom!|全72池が満開！|72개 연못 모두 활짝!|72 étangs en fleurs !|Alle 72 Teiche blühen!|¡72 estanques en flor!|72 lagoas em flor!',
    earned:'收获一只萤火虫！|Firefly collected!|ホタルを獲得！|반딧불이 획득!|Luciole gagnée !|Glühwürmchen gesammelt!|¡Luciérnaga conseguida!|Vaga-lume coletado!',
    clear:'已开花 {n} / 72|In bloom {n} / 72|開花 {n} / 72|개화 {n} / 72|En fleurs {n} / 72|In Blüte {n} / 72|En flor {n} / 72|Em flor {n} / 72',
    pad:'荷叶|Pad|葉|연잎|Feuille|Blatt|Hoja|Folha',
    flower:'荷花|Flower|花|꽃|Fleur|Blüte|Flor|Flor',
    frog:'小蛙|Frog|カエル|개구리|Grenouille|Frosch|Rana|Sapo',
    group0:'初荷|First leaves|若葉|첫 잎|Jeunes feuilles|Junge Blätter|Hojas tiernas|Folhas novas',
    group1:'金露|Golden dew|金の露|금빛 이슬|Rosée dorée|Goldtau|Rocío dorado|Orvalho dourado',
    group2:'回澜|Eddies|渦の池|소용돌이|Tourbillons|Strudel|Remolinos|Redemoinhos',
    group3:'月影|Moonlight|月影|달빛|Clair de lune|Mondlicht|Luz de luna|Luar',
    group4:'顺风|Tailwind|追い風|순풍|Vent arrière|Rückenwind|A favor del viento|Vento a favor',
    group5:'双溪|Twin streams|二つの流れ|두 물줄기|Ruisseaux jumeaux|Zwei Bäche|Dos arroyos|Dois riachos'
  };
  const dict={};
  languages.forEach((lang,i)=>{
    dict[lang]=Object.fromEntries(Object.entries(text).map(([key,row])=>[key,row.split('|')[i]]))
  });
  BooplandI18n.register('pond-steps',dict)
})();
