(() => {
  'use strict';
  const langs=['zh-CN','en','ja','ko','fr','de','es','pt-BR'];
  const dict=Object.fromEntries(langs.map(l=>[l,{}]));
  function row(key,str) {
    const words=str.split('|');
    if(words.length!==langs.length)throw Error(key);
    langs.forEach((l,i)=>dict[l][key]=words[i]);
  }
  row('title','小小拆迁师|Tiny Wrecker|ちびっこ解体屋|꼬마 철거왕|Mini démolisseur|Mini-Abrissprofi|Minidemolición|Minidemolição');
  row('access','立体积木楼，拖动旋转，点橙色木柱抽出|Block tower. Drag to rotate, tap an orange beam to pull it out.|積み木の塔。ドラッグで回転、オレンジの柱をタップして抜く|블록 탑. 드래그로 회전하고 주황색 기둥을 눌러 빼세요.|Tour en blocs. Glissez pour tourner, touchez une poutre orange pour la retirer.|Turm aus Klötzen. Zum Drehen ziehen, zum Entfernen einen orangefarbenen Balken antippen.|Torre de bloques. Arrastra para girar y toca una viga naranja para retirarla.|Torre de blocos. Arraste para girar e toque numa viga laranja para retirá-la.');
  row('help','怎么玩|How to play|遊び方|게임 방법|Règles|Spielanleitung|Cómo jugar|Como jogar');
  row('levels','选择关卡|Choose a level|ステージ選択|스테이지 선택|Choisir un niveau|Level wählen|Elegir nivel|Escolher fase');
  row('close','关闭|Close|閉じる|닫기|Fermer|Schließen|Cerrar|Fechar');
  row('soundOn','开启音效|Enable sound|効果音をオン|소리 켜기|Activer le son|Ton an|Activar sonido|Ativar som');
  row('soundOff','关闭音效|Mute|効果音をオフ|소리 끄기|Couper le son|Ton aus|Silenciar|Silenciar');
  row('pulls','可抽|Pulls left|残り|남은 횟수|Retraits|Züge|Intentos|Jogadas');
  row('ground','红钟落地|Land the clocks|時計を地面へ|시계를 땅에|Horloges au sol|Uhren zu Boden|Relojes al suelo|Relógios no chão');
  row('groundOne','红钟落地|Land the clock|時計を地面へ|시계를 땅에|Horloge au sol|Uhr zu Boden|Reloj al suelo|Relógio no chão');
  row('mat','红钟落到草垫上|Land on the mat|時計をマットへ|시계를 매트에|Sur le tapis|Auf die Matte|Sobre la alfombra|No tapete');
  row('protectMany','保护花瓶|Spare both vases|花瓶を二つ守ろう|꽃병 둘 다 보호|Sauvez les deux vases|Beide Vasen schützen|Cuida ambos jarrones|Proteja os dois vasos');
  row('outside','红钟落在垫外，可以撤销再试|Off the mat. Undo to try again.|マットの外です。戻して再挑戦しよう|매트 밖이에요. 무르고 다시 해 보세요|Hors du tapis. Annulez pour réessayer.|Neben der Matte. Mach den Zug rückgängig.|Fuera de la alfombra. Deshaz la jugada.|Fora do tapete. Desfaça a jogada.');
  row('protect','保护花瓶|Spare the vase|花瓶を守ろう|꽃병 보호|Sauvez le vase|Vase schützen|Cuida el jarrón|Proteja o vaso');
  row('ccw','向左转|Turn left|左回転|왼쪽으로 회전|Tourner à gauche|Nach links drehen|Girar a la izquierda|Girar à esquerda');
  row('cw','向右转|Turn right|右回転|오른쪽으로 회전|Tourner à droite|Nach rechts drehen|Girar a la derecha|Girar à direita');
  row('retry','重来|Retry|やり直す|다시 하기|Rejouer|Neustart|Reintentar|Reiniciar');
  row('undo','撤销|Undo|戻す|무르기|Annuler|Zurück|Deshacer|Desfazer');
  row('speed','切换慢动作|Toggle slow motion|スロー再生切替|슬로 모션 전환|Ralenti|Zeitlupe|Cámara lenta|Câmera lenta');
  row('hint','提示|Hint|ヒント|힌트|Indice|Tipp|Pista|Dica');
  row('replay','回放|Replay|リプレイ|다시 보기|Revoir|Wiedergabe|Repetición|Rever');
  row('stop','退出回放|End replay|再生を終了|재생 종료|Terminer|Beenden|Terminar|Terminar');
  row('next','下一关|Next|次へ|다음|Suite|Weiter|Siguiente|Próxima');
  row('list','选关|Levels|一覧|목록|Niveaux|Level|Niveles|Fases');
  row('tap','点橙色木柱抽出|Tap an orange beam to pull it out|オレンジの柱をタップして抜く|주황색 기둥을 눌러 빼세요|Touchez une poutre orange pour la retirer|Orangefarbenen Balken antippen|Toca una viga naranja para quitarla|Toque numa viga laranja para retirá-la');
  row('drag','拖动画面换视角|Drag to rotate|ドラッグで回転|드래그로 회전|Glissez pour tourner|Ziehen zum Drehen|Arrastra para girar|Arraste para girar');
  row('wrong','只能抽带白色箭头的橙色木柱|Only orange beams with white arrows can be pulled.|白い矢印のあるオレンジの柱だけ抜けます|흰 화살표가 있는 주황색 기둥만 뺄 수 있어요|Seules les poutres orange avec des flèches blanches se retirent.|Nur orangefarbene Balken mit weißen Pfeilen lassen sich entfernen.|Solo puedes sacar las vigas naranjas con flechas blancas.|Só é possível tirar as vigas laranja com setas brancas.');
  row('hinted','试试标出的木柱|Try the marked beam|印の柱を抜いてみよう|표시된 기둥을 빼 보세요|Essayez la poutre marquée|Versuch den markierten Balken|Prueba la viga marcada|Tente a viga marcada');
  row('backHint','撤销后再试提示|Undo to get back on the suggested path.|戻してからヒントを見よう|무른 뒤 힌트를 보세요|Annulez pour retrouver la piste.|Mach einen Zug rückgängig und frag erneut.|Deshaz un paso para volver a la pista.|Desfaça uma jogada para retomar a dica.');
  row('settle','等积木停稳…|Let the blocks settle…|積み木が止まるまで待とう…|블록이 멈출 때까지 기다리세요…|Les blocs se stabilisent…|Bis zum Stillstand warten…|Espera a que paren los bloques…|Espere os blocos pararem…');
  row('keep','还有支撑，再抽一根|Still standing. Pull another beam.|まだ立っています。もう一本抜こう|아직 서 있어요. 하나 더 빼세요|Ça tient encore. Retirez une autre poutre.|Steht noch. Zieh noch einen Balken heraus.|Sigue en pie. Retira otra viga.|Ainda de pé. Tire outra viga.');
  row('won','拆得漂亮！|Beautiful drop!|お見事！|멋진 철거예요!|Belle chute !|Gut gelandet!|¡Buena caída!|Que bela queda!');
  row('gold','金牌拆迁师！|Gold medal!|金メダル！|금메달!|Médaille d’or !|Goldmedaille!|¡Medalla de oro!|Medalha de ouro!');
  row('used','抽了 {n} 根|Beams pulled · {n}|抜いた柱 {n} 本|뺀 기둥 {n}개|Poutres retirées · {n}|Balken entfernt · {n}|Vigas retiradas · {n}|Vigas retiradas · {n}');
  row('broken','花瓶碎了，试着往另一边倒|The vase broke. Try tipping the other way.|花瓶が割れた！逆に倒そう|꽃병이 깨졌어요. 반대로 쓰러뜨려 보세요|Vase cassé ! Essayez de l’autre côté.|Vase zerbrochen. Versuch die andere Seite.|Se rompió el jarrón. Prueba por el otro lado.|O vaso quebrou. Tente o outro lado.');
  row('miss','红钟没落到草垫上|The clock missed the mat.|時計がマットを外れました|시계가 매트를 빗나갔어요|L’horloge a raté le tapis.|Die Uhr hat die Matte verfehlt.|El reloj no cayó en la alfombra.|O relógio não caiu no tapete.');
  row('high','次数用完了，还有红钟没落地|No pulls left. A clock is still up.|回数切れ。まだ時計が浮いています|기회가 다 됐어요. 아직 시계가 남았어요|Plus de coups. Une horloge reste en haut.|Keine Züge mehr. Eine Uhr ist noch oben.|Sin intentos. Aún queda un reloj arriba.|Sem jogadas. Ainda há um relógio no alto.');
  row('record','通过 {n} / 18　·　金牌 {m}|Cleared {n} / 18 · Gold {m}|クリア {n} / 18　金 {m}|완료 {n} / 18 · 금메달 {m}|Réussis {n} / 18 · Or {m}|Geschafft {n} / 18 · Gold {m}|Superados {n} / 18 · Oro {m}|Concluídas {n} / 18 · Ouro {m}');
  row('par','金牌目标 ≤ {n} 根|Gold · ≤ {n}|{n} 本以内で金メダル|{n}개 이내로 금메달|Or · ≤ {n}|Gold · ≤ {n}|Oro · ≤ {n}|Ouro · ≤ {n}');
  row('guide1','拖动楼房转动视角。点带白箭头的橙色木柱抽出，楼会向失去支撑的一侧倾倒。|Drag to rotate. Tap orange beams with white arrows to pull them out. The tower tips toward the missing support.|ドラッグで視点を変え、白い矢印があるオレンジの柱をタップ。支えのない方へ塔が傾きます。|드래그로 시점을 바꾸고 흰 화살표가 그려진 주황색 기둥을 누르세요. 지지가 사라진 쪽으로 탑이 기울어요.|Glissez pour tourner. Touchez les poutres orange à flèches blanches. La tour penche du côté privé d’appui.|Zieh zum Drehen und tippe auf orangefarbene Balken mit weißen Pfeilen. Der Turm kippt zur Seite ohne Stütze.|Arrastra para girar. Toca las vigas naranjas con flechas blancas. La torre se inclina hacia el lado sin apoyo.|Arraste para girar. Toque nas vigas laranja com setas brancas. A torre se inclina para o lado sem apoio.');
  row('guide2','在限定次数内让每个红钟触地。有草垫时，触地时钟块的中心要在垫子正上方。|Get every clock to touch the ground within the pull limit. If there’s a mat, the clock’s center must be over it at contact.|決められた回数で全ての時計を地面に落とそう。マットがある時は、接地時に時計の中心がマットの真上なら成功。|정해진 횟수 안에 모든 시계를 땅에 닿게 하세요. 매트가 있다면 닿는 순간 시계의 중심이 매트 위에 있어야 해요.|Faites toucher le sol à chaque horloge en respectant la limite. S’il y a un tapis, le centre de l’horloge doit être au-dessus au contact.|Alle Uhren müssen im Zuglimit den Boden berühren. Gibt es eine Matte, muss beim Kontakt die Mitte der Uhr darüber liegen.|Haz que todos los relojes toquen el suelo antes de agotar los intentos. Si hay alfombra, el centro del reloj debe quedar sobre ella al tocar tierra.|Faça todos os relógios tocarem o chão dentro do limite. Se houver tapete, o centro do relógio deve estar sobre ele no contato.');
  row('guide3','别让倒下的积木碰到蓝花瓶。等所有积木停稳再看结果。|Keep falling blocks away from blue vases until everything stops.|積み木が止まるまで、青い花瓶にぶつけないよう注意。|블록이 모두 멈출 때까지 파란 꽃병에 부딪히지 않게 하세요.|Protégez les vases bleus des blocs jusqu’à l’arrêt complet.|Schütze die blauen Vasen, bis alle Klötze stillstehen.|Evita que los bloques golpeen los jarrones azules hasta que todo se detenga.|Proteja os vasos azuis dos blocos até tudo parar.');
  row('guide4','用最少的木柱拿金牌。点速度键看慢动作，结算后可以换个角度回放。|Earn gold with the fewest pulls. Tap speed for slow motion. Replay from another angle after a round.|少ない本数で金メダル。速度ボタンでスローに。終了後は別の角度からリプレイできます。|적은 횟수로 금메달에 도전하세요. 속도 버튼으로 느리게 보거나 끝난 뒤 다른 각도로 다시 볼 수 있어요.|Visez l’or en un minimum de coups. Ralentissez avec le bouton de vitesse ou revoyez la chute sous un autre angle.|Hol Gold mit möglichst wenigen Zügen. Die Tempo-Taste schaltet auf Zeitlupe. Schau die Wiederholung aus einem anderen Winkel an.|Gana el oro con menos vigas. Toca la velocidad para ir a cámara lenta y repite la caída desde otro ángulo.|Ganhe ouro com menos vigas. Toque na velocidade para ver em câmera lenta e reveja de outro ângulo.');
  row('keys','方向键旋转 · 空格选柱 · 回车抽出 · R 重来|Arrows rotate · Space selects · Enter pulls · R retries|矢印で回転 · スペースで選択 · Enter で抜く · R で再挑戦|방향키로 회전 · 스페이스로 선택 · Enter로 빼기 · R로 재시도|Flèches pour tourner · Espace pour choisir · Entrée pour retirer · R pour rejouer|Pfeile drehen · Leertaste wählt · Eingabe zieht · R startet neu|Flechas para girar · Espacio para elegir · Intro para sacar · R para reiniciar|Setas giram · Espaço seleciona · Enter retira · R reinicia');
  [
    '第一根木柱|First pull|最初の一本|첫 기둥|Premier retrait|Erster Zug|Primera viga|Primeira viga',
    '软着陆|Soft landing|着地練習|사뿐히|Tout en douceur|Sanft landen|Aterrizaje suave|Pouso suave',
    '青花瓷|Blue porcelain|青い花瓶|청화백자|Porcelaine|Porzellan|Porcelana|Porcelana',
    '四角亭|Pavilion|四角い東屋|정자|Pavillon|Pavillon|Pabellón|Pavilhão',
    '双子楼|Twin towers|双子の塔|쌍둥이 탑|Tours jumelles|Zwillingstürme|Torres gemelas|Torres gêmeas',
    '偏心塔|Off balance|片寄る塔|기울어진 탑|En déséquilibre|Schieflage|Desequilibrio|Desequilíbrio',
    '高架廊|Skywalk|空中回廊|공중 회랑|Passerelle|Hochgang|Pasarela|Passarela',
    '瓷器街|Vase alley|陶器通り|도자기 거리|Rue des vases|Vasengasse|Calle de jarrones|Rua dos vasos',
    '共享支点|Shared support|共通の柱|공통 기둥|Pilier commun|Gemeinsame Stütze|Apoyo común|Apoio comum',
    '近在咫尺|Close call|目と鼻の先|아슬아슬|De justesse|Ganz knapp|Por poco|Por um triz',
    '连锁反应|Chain reaction|連鎖反応|연쇄 반응|En cascade|Kettenreaktion|Reacción en cadena|Reação em cadeia',
    '转角钟楼|Corner clocks|角の時計|모퉁이 시계|Au coin|Um die Ecke|En la esquina|Na esquina',
    '远投|Long shot|遠投|멀리 던지기|Au loin|Weitwurf|Lanzamiento largo|Longa distância',
    '错层|Split level|段違い|엇갈린 층|En décalé|Versetzt|Desnivel|Desnível',
    '会合点|Meeting point|合流地点|만남의 장소|Rendez-vous|Treffpunkt|Encuentro|Encontro',
    '接力赛|Relay|リレー|이어달리기|Relais|Staffel|Relevo|Revezamento',
    '双钟门|Clock gate|時計の門|시계 문|Porte double|Uhrentor|Dos relojes|Dois relógios',
    '三重奏|Grand trio|三重奏|삼중주|Grand trio|Finales Trio|Gran trío|Grande trio'
  ].forEach((s,i)=>row('stage'+i,s));
  BooplandI18n.register('tiny-wreck',dict);
})();
