(() => {
  const languages=['zh-CN','en','ja','ko','fr','de','es','pt-BR'];
  const rows={
    title:['猫咪伸懒腰','Kitty Stretch','ねこのびのび','고양이 기지개','Chats qui s’étirent','Katzenstrecken','Gatos de siesta','Gatos se espreguiçam'],
    guide:['怎么玩','How to play','遊び方','게임 방법','Comment jouer','Spielregeln','Cómo jugar','Como jogar'],
    undo:['撤回','Undo','戻す','무르기','Annuler','Zurück','Deshacer','Desfazer'],
    restart:['重来','Restart','やり直す','다시','Rejouer','Neustart','Reiniciar','Reiniciar'],
    hint:['提示','Hint','ヒント','힌트','Indice','Tipp','Pista','Dica'],
    next:['下一关','Next','次へ','다음','Suite','Weiter','Siguiente','Avançar'],
    close:['关闭','Close','閉じる','닫기','Fermer','Schließen','Cerrar','Fechar'],
    levels:['选关','Levels','ステージ','단계 선택','Niveaux','Level','Niveles','Fases'],
    level:['第 {n} 关','Level {n}','第{n}問','{n}단계','Niveau {n}','Level {n}','Nivel {n}','Fase {n}'],
    daily:['每日一题','Daily puzzle','今日の問題','오늘의 퍼즐','Défi du jour','Tagesrätsel','Reto diario','Desafio diário'],
    today:['今日','Today','今日','오늘','Du jour','Heute','Hoy','Hoje'],
    prev:['上一章','Previous chapter','前の章','이전 장','Chapitre précédent','Voriges Kapitel','Capítulo anterior','Capítulo anterior'],
    more:['下一章','Next chapter','次の章','다음 장','Chapitre suivant','Nächstes Kapitel','Capítulo siguiente','Próximo capítulo'],
    ch0:['排排睡','Nap time','お昼寝','낮잠 시간','La sieste','Mittagsschlaf','La siesta','A soneca'],
    ch1:['往哪伸','Two ways','どっちかな','두 방향','Deux choix','Zwei Wege','Dos caminos','Dois caminhos'],
    ch2:['拐个弯','Around the bend','曲がり角','모퉁이','Au tournant','Um die Ecke','En la curva','Na curva'],
    ch3:['连床铺','Twin beds','ふたつのベッド','이어진 침대','Lits voisins','Zwei Betten','Dos camas','Duas camas'],
    done:['已过关','Cleared','クリア済み','완료','Réussi','Geschafft','Resuelto','Resolvido'],
    cat:['第 {n} 只猫，{dirs}','Cat {n}, {dirs}','猫{n}、{dirs}','고양이 {n}, {dirs}','Chat {n}, {dirs}','Katze {n}, {dirs}','Gato {n}, {dirs}','Gato {n}, {dirs}'],
    dir0:['右','right','右','오른쪽','droite','rechts','derecha','direita'],
    dir1:['下','down','下','아래','bas','unten','abajo','baixo'],
    dir2:['左','left','左','왼쪽','gauche','links','izquierda','esquerda'],
    dir3:['上','up','上','위','haut','oben','arriba','cima'],
    naps:['打盹的猫 {n}','Napping cats {n}','眠った猫 {n}','잠든 고양이 {n}','Chats endormis {n}','Schlafende Katzen {n}','Gatos dormidos {n}','Gatos dormindo {n}'],
    empty:['空格 {n}','Empty squares {n}','空きマス {n}','빈칸 {n}','Cases vides {n}','Freie Felder {n}','Casillas vacías {n}','Casas vazias {n}'],
    start:['点猫顺箭头伸懒腰，每只一次，铺满空格','Tap each cat once to fill every square.','猫を一匹ずつタップして全マスを埋めよう','한 마리씩 눌러 빈칸을 모두 채우세요','Touchez chaque chat une fois pour tout remplir.','Tippe jede Katze einmal an und fülle alle Felder.','Toca cada gato una vez y llena la cama.','Toque uma vez em cada gato e preencha a cama.'],
    rule:['点一只猫，它会顺箭头伸到底，碰到枕头、床沿或同伴就停。每只猫都要伸一次，至少一格，铺满所有空格。','Tap a cat to stretch it along its arrow up to a pillow, the edge or another cat. Each cat must stretch once, at least one square. Fill every space.','猫をタップすると、矢印の向きに枕や端、他の猫まで伸びます。全員を一度ずつ、必ず一マス以上伸ばして、すき間を埋めましょう。','고양이를 누르면 화살표를 따라 베개, 침대 끝 또는 다른 고양이 앞까지 늘어나요. 모두 한 번씩 한 칸 이상 늘려 빈칸을 채우세요.','Touchez un chat pour l’étirer dans le sens de la flèche jusqu’au bord, à un coussin ou à un autre chat. Chacun doit s’étirer une fois, d’au moins une case. Remplissez tout le lit.','Tippe eine Katze an. Sie streckt sich in Pfeilrichtung bis zum Kissen, Rand oder zur nächsten Katze. Jede muss sich einmal um mindestens ein Feld strecken. Fülle alle Felder.','Toca un gato para que se estire en la dirección de la flecha hasta un cojín, el borde u otro gato. Cada uno debe estirarse una vez, al menos una casilla. Llena la cama.','Toque em um gato para ele se esticar na direção da seta até um travesseiro, a borda ou outro gato. Cada um precisa se esticar uma vez, pelo menos uma casa. Ocupe a cama toda.'],
    dual:['两支绿箭头，点一支选方向','Two green arrows? Tap one to choose.','緑の矢印が二つなら、片方をタップ','초록색 화살표가 두 개면 하나를 누르세요','Deux flèches vertes ? Touchez-en une.','Zwei grüne Pfeile? Tippe einen davon an.','Si hay dos flechas verdes, toca una.','Duas setas verdes? Toque em uma delas.'],
    turn:['伸到黄箭头，就顺着它拐弯','Follow yellow arrows around corners.','黄色の矢印で向きを変えるよ','노란색 화살표에서 방향이 바뀌어요','Au virage, suivez la flèche jaune.','Am gelben Pfeil biegt die Katze ab.','El gato gira al llegar a una flecha amarilla.','O gato vira ao chegar à seta amarela.'],
    bridge:['只有蓝边小垫能连通两张床','Only blue-edged mats link the beds.','青いふちのマットだけで隣のベッドへ','파란 테두리의 매트에서만 건널 수 있어요','Seuls les tapis à bord bleu relient les lits.','Nur Matten mit blauem Rand verbinden die Betten.','Solo las alfombras de borde azul unen las camas.','Só os tapetes de borda azul ligam as camas.'],
    keys:['Tab 选猫，回车伸展，方向键选箭头，Z 撤回','Tab selects a cat. Enter stretches it. Arrows choose a direction. Z undoes a move.','Tab で選択、Enter で伸びる、矢印で方向選択、Z で戻す','Tab 선택 · Enter 기지개 · 방향키로 방향 선택 · Z 무르기','Tab pour choisir, Entrée pour étirer, flèches pour la direction, Z pour annuler.','Tab wählt, Enter streckt, Pfeiltasten wählen die Richtung, Z nimmt zurück.','Tab para elegir, Intro para estirar, flechas para la dirección y Z para deshacer.','Tab seleciona, Enter estica, as setas indicam a direção e Z desfaz.'],
    stop:['伸到枕头、床沿或同伴就停','Pillows, edges and other cats stop a stretch.','枕や端、他の猫の手前で止まるよ','베개, 침대 끝, 다른 고양이 앞에서 멈춰요','Coussins, bords et chats arrêtent l’élan.','Kissen, Rand und Katzen halten sie auf.','Se detienen ante un cojín, el borde u otro gato.','Param na borda, no travesseiro ou em outro gato.'],
    order:['先伸开的猫，可以给下一只当靠垫','A sleeping cat can stop the next one.','先に伸びた猫が次の猫の枕になるよ','먼저 잠든 고양이가 다음 고양이를 막아 줘요','Un chat endormi peut arrêter le suivant.','Schlafende Katzen halten die nächste auf.','Un gato dormido puede frenar al siguiente.','Um gato dormindo pode parar o próximo.'],
    stuck:['有只猫伸不开了，试试撤回','A cat is boxed in. Undo a move.','伸びられない猫がいるよ。一手戻そう','막힌 고양이가 있어요. 한 수 물러 보세요','Un chat est coincé. Annulez un coup.','Eine Katze sitzt fest. Nimm einen Zug zurück.','Un gato está atrapado. Deshaz una jugada.','Um gato ficou preso. Desfaça a jogada.'],
    gap:['有空格够不到了，试试撤回','Some squares are out of reach. Try Undo.','届かないマスがあるよ。一手戻そう','닿지 않는 칸이 있어요. 한 수 물러 보세요','Des cases sont hors de portée. Annulez un coup.','Ein Feld ist unerreichbar. Geh einen Zug zurück.','Quedan huecos sin cubrir. Deshaz una jugada.','Há casas fora de alcance. Desfaça a jogada.'],
    dead:['这个顺序铺不满，试试撤回','This order leaves gaps. Try Undo.','この順番では埋まらないよ。一手戻そう','이 순서로는 다 채울 수 없어요. 한 수 물러 보세요','Cet ordre laisse des trous. Annulez un coup.','So bleiben Lücken. Geh einen Zug zurück.','Así quedarán huecos. Deshaz una jugada.','Vão sobrar espaços. Desfaça a jogada.'],
    backtrack:['换个顺序吧，撤回 {n} 步','Try another order. Undo × {n}','順番を変えよう。{n} 手戻してね','순서를 바꿔 보세요. {n}수 무르기','Changez l’ordre. Annuler × {n}','Andere Reihenfolge probieren. Zurück × {n}','Cambia el orden. Deshacer × {n}','Troque a ordem. Desfazer × {n}'],
    clue:['试试金色箭头指的这一步','Try the golden arrow.','金色の矢印を試してみて','금색 화살표를 따라가 보세요','Essayez la flèche dorée.','Probiere den goldenen Pfeil.','Prueba la flecha dorada.','Tente a seta dourada.'],
    solved:['铺满啦，睡个好觉！','All tucked in. Sweet dreams!','ぴったり！ おやすみなさい','빈틈없이 쏙! 잘 자요','Tous au lit. Faites de beaux rêves !','Alle im Bett. Schlaft gut!','¡Todos a dormir!','Todos na cama. Bons sonhos!'],
    complete:['全部 {n} 关都铺满啦！','All {n} beds filled!','全{n}問クリア！','{n}단계 모두 완료!','Les {n} lits sont remplis !','Alle {n} Betten sind voll!','¡Las {n} camas están llenas!','As {n} camas estão cheias!'],
    shortSave:['仅本次有效','This session only','今回のみ保存','이번 플레이만 저장','Session en cours','Nur diese Sitzung','Solo esta sesión','Só nesta sessão']
  };
  const messages={};
  languages.forEach((lang,j)=>{messages[lang]=Object.fromEntries(Object.keys(rows).map(k=>[k,rows[k][j]]))});
  window.BooplandI18n?.register('stretch',messages);
})();
