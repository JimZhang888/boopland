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
  row('record','通过 {n} / {total}　·　金牌 {m}|Cleared {n} / {total} · Gold {m}|クリア {n} / {total}　金 {m}|완료 {n} / {total} · 금메달 {m}|Réussis {n} / {total} · Or {m}|Geschafft {n} / {total} · Gold {m}|Superados {n} / {total} · Oro {m}|Concluídas {n} / {total} · Ouro {m}');
  row('par','金牌目标 ≤ {n} 根|Gold · ≤ {n}|{n} 本以内で金メダル|{n}개 이내로 금메달|Or · ≤ {n}|Gold · ≤ {n}|Oro · ≤ {n}|Ouro · ≤ {n}');
  row('guide1','拖动楼房转动视角。点带白箭头的橙色木柱抽出，楼会向失去支撑的一侧倾倒。|Drag to rotate. Tap orange beams with white arrows to pull them out. The tower tips toward the missing support.|ドラッグで視点を変え、白い矢印があるオレンジの柱をタップ。支えのない方へ塔が傾きます。|드래그로 시점을 바꾸고 흰 화살표가 그려진 주황색 기둥을 누르세요. 지지가 사라진 쪽으로 탑이 기울어요.|Glissez pour tourner. Touchez les poutres orange à flèches blanches. La tour penche du côté privé d’appui.|Zieh zum Drehen und tippe auf orangefarbene Balken mit weißen Pfeilen. Der Turm kippt zur Seite ohne Stütze.|Arrastra para girar. Toca las vigas naranjas con flechas blancas. La torre se inclina hacia el lado sin apoyo.|Arraste para girar. Toque nas vigas laranja com setas brancas. A torre se inclina para o lado sem apoio.');
  row('guide2','在限定次数内让每个红钟触地。有草垫时，触地时钟块的中心要在垫子正上方。|Get every clock to touch the ground within the pull limit. If there’s a mat, the clock’s center must be over it at contact.|決められた回数で全ての時計を地面に落とそう。マットがある時は、接地時に時計の中心がマットの真上なら成功。|정해진 횟수 안에 모든 시계를 땅에 닿게 하세요. 매트가 있다면 닿는 순간 시계의 중심이 매트 위에 있어야 해요.|Faites toucher le sol à chaque horloge en respectant la limite. S’il y a un tapis, le centre de l’horloge doit être au-dessus au contact.|Alle Uhren müssen im Zuglimit den Boden berühren. Gibt es eine Matte, muss beim Kontakt die Mitte der Uhr darüber liegen.|Haz que todos los relojes toquen el suelo antes de agotar los intentos. Si hay alfombra, el centro del reloj debe quedar sobre ella al tocar tierra.|Faça todos os relógios tocarem o chão dentro do limite. Se houver tapete, o centro do relógio deve estar sobre ele no contato.');
  row('guide3','别让倒下的积木碰到蓝花瓶。等所有积木停稳再看结果。|Keep falling blocks away from blue vases until everything stops.|積み木が止まるまで、青い花瓶にぶつけないよう注意。|블록이 모두 멈출 때까지 파란 꽃병에 부딪히지 않게 하세요.|Protégez les vases bleus des blocs jusqu’à l’arrêt complet.|Schütze die blauen Vasen, bis alle Klötze stillstehen.|Evita que los bloques golpeen los jarrones azules hasta que todo se detenga.|Proteja os vasos azuis dos blocos até tudo parar.');
  row('guide4','点速度键看慢动作，结算后可以换个角度回放。|Tap speed for slow motion. Replay from another angle after a round.|速度ボタンでスローに。終了後は別の角度からリプレイできます。|속도 버튼으로 느리게 보거나 끝난 뒤 다른 각도로 다시 볼 수 있어요.|Ralentissez avec le bouton de vitesse ou revoyez la chute sous un autre angle.|Die Tempo-Taste schaltet auf Zeitlupe. Schau die Wiederholung aus einem anderen Winkel an.|Toca la velocidad para ir a cámara lenta y repite la caída desde otro ángulo.|Toque na velocidade para ver em câmera lenta e reveja de outro ângulo.');
  row('keys','方向键旋转 · 空格选柱 · 回车抽出 · R 重来|Arrows rotate · Space selects · Enter pulls · R retries|矢印で回転 · スペースで選択 · Enter で抜く · R で再挑戦|방향키로 회전 · 스페이스로 선택 · Enter로 빼기 · R로 재시도|Flèches pour tourner · Espace pour choisir · Entrée pour retirer · R pour rejouer|Pfeile drehen · Leertaste wählt · Eingabe zieht · R startet neu|Flechas para girar · Espacio para elegir · Intro para sacar · R para reiniciar|Setas giram · Espaço seleciona · Enter retira · R reinicia');
  row('chapter0','入门|Basics|入門|입문|Début|Start|Inicio|Início');
  row('chapter1','精准|Aim|精密|정밀|Cible|Ziel|Puntería|Mira');
  row('chapter2','顺序|Order|順番|순서|Ordre|Reihe|Orden|Ordem');
  row('chapter3','同步|Sync|同時|동시|Synchro|Simultan|A la vez|Juntos');
  row('planView','俯视图|Plan view|平面図|평면도|Plan|Draufsicht|Planta|Planta');
  row('jump','挑战进阶|Harder levels|上級へ|고난도|Défis|Für Profis|Desafíos|Desafios');
  row('marked','已选|Marked|選択|선택|Choix|Markiert|Selección|Marcadas');
  row('fire','同步抽出|Pull together|一斉に抜く|동시에 빼기|Tout retirer|Alle ziehen|Sacar juntas|Tirar juntas');
  row('sequence','依次落地|In order|番号順に着地|순서대로|Dans l’ordre|Der Reihe nach|En orden|Em ordem');
  row('sequenceMat','依次对号落垫|Match in order|順番に同じ番号へ|번호순으로 맞추기|Par ordre et n°|Nach Nummer|En orden y por n.º|Na ordem e no nº');
  row('match','对号落垫|Match mats|同じ番号へ|번호 맞추기|Même numéro|Gleiche Zahl|Une números|Mesmo nº');
  row('bullseye','首次落垫|First landing|一度で着地|첫 착지|Premier contact|Erster Kontakt|Primer toque|Primeiro toque');
  row('rule0','拆掉支撑，让红钟落地。|Pull the supports to land the clocks.|柱を抜いて時計を落とそう。|기둥을 빼서 시계를 떨어뜨리세요.|Retirez les poutres pour faire tomber les horloges.|Zieh die Stützen und lass die Uhren fallen.|Retira los apoyos para que caigan los relojes.|Tire os apoios para derrubar os relógios.');
  row('rule1','首次触地就要落在同号草垫上。|Land each clock on its own mat on first contact.|最初の着地で同じ番号のマットへ。|처음 닿는 곳이 같은 번호의 매트여야 해요.|Dès le premier contact, visez le tapis du même numéro.|Beim ersten Kontakt muss die Nummer passen.|El primer toque debe ser en la alfombra del mismo número.|No primeiro toque, acerte o tapete do mesmo número.');
  row('rule2','从 1 开始依次落地，有垫时还要对号。|Land in order from 1. Match mats if present.|1 から順に着地。マットがあれば同じ番号へ。|1번부터 착지하고 매트가 있으면 번호도 맞추세요.|Atterrissez dans l’ordre à partir de 1, sur les tapis correspondants s’il y en a.|Ab 1 der Reihe nach landen, ggf. auf der passenden Matte.|Empieza por el 1 y respeta el orden. Si hay alfombras, iguala los números.|Comece pelo 1 e siga a ordem. Se houver tapetes, combine os números.');
  row('rule3','先选齐木柱，再一次抽出，让红钟对号落垫。|Mark all your beams, then pull together to match the mats.|柱を必要数選んで一斉に抜き、同じ番号のマットへ。|기둥을 모두 고른 후 동시에 빼서 매트 번호를 맞추세요.|Marquez les poutres, puis retirez-les ensemble pour viser les bons tapis.|Wähle alle Balken und zieh sie zugleich. Triff die passenden Matten.|Elige las vigas y sácalas a la vez para acertar las alfombras.|Marque as vigas e tire todas de uma vez para acertar os tapetes.');
  row('select','还需选 {n} 根 · 再点可取消|Mark {n} more · Tap again to unmark|あと {n} 本 · 再タップで解除|{n}개 더 선택 · 다시 눌러 취소|Encore {n} · Retouchez pour annuler|Noch {n} wählen · Erneut tippen zum Abwählen|Elige {n} más · Toca de nuevo para quitar|Marque mais {n} · Toque de novo para desmarcar');
  row('armed','按 ▶ 同步抽出 · 再点木柱可取消|Press ▶ to pull together · Tap beams to unmark|▶ で一斉に抜く · 再タップで解除|▶로 동시에 빼기 · 다시 눌러 취소|▶ pour tout retirer · Retouchez pour annuler|▶ zieht alle · Antippen wählt ab|Pulsa ▶ para sacarlas · Toca para desmarcar|▶ tira todas · Toque para desmarcar');
  row('nextClock','下一座落地的钟要是 {n} 号|Clock {n} must land next|次に落とすのは {n} 番の時計|다음 착지는 {n}번 시계|Au tour de l’horloge {n}|Als Nächstes muss Uhr {n} landen|Ahora debe caer el reloj {n}|Agora deve cair o relógio {n}');
  row('nextMat','下一座 · {n} 号钟首次触地要在 {n} 号垫上|Next · Clock {n} must land on mat {n}|次は {n} 番の時計を {n} 番のマットへ|다음은 {n}번 시계를 {n}번 매트에|Ensuite · Horloge {n} sur le tapis {n}|Als Nächstes · Uhr {n} auf Matte {n}|Siguiente · Reloj {n} en alfombra {n}|A seguir · Relógio {n} no tapete {n}');
  row('firstPad','每座钟首次触地时要落在同号草垫上|First landing counts · Match each number|最初の着地で同じ番号のマットへ|첫 착지에 매트 번호를 맞추세요|Au premier contact, faites correspondre les numéros|Beim ersten Kontakt zählt die passende Zahl|El primer toque cuenta · Une cada número|O primeiro toque conta · Combine cada número');
  row('firstLand','红钟第一次触地时，中心要在草垫上方|Land the clock’s center over the mat on first contact|最初の着地で時計の中心をマットの上へ|첫 착지 때 시계 중심을 매트 위에 맞추세요|Au premier contact, le centre doit être sur le tapis|Beim ersten Kontakt muss die Mitte über der Matte sein|Al primer toque, el centro debe estar sobre la alfombra|Ao tocar o chão, o centro deve estar sobre o tapete');
  row('orderFail','{n} 号钟先落地了，应先落 {next} 号|Clock {n} landed before {next}|{next} 番より先に {n} 番が着地|{next}번보다 {n}번이 먼저 닿았어요|L’horloge {n} est tombée avant la {next}|Uhr {n} kam vor Uhr {next} an|El reloj {n} cayó antes que el {next}|O relógio {n} caiu antes do {next}');
  row('padFail','{n} 号钟首次触地偏离了草垫|Clock {n} missed its mat on first contact|{n} 番の時計が最初の着地で外れました|{n}번 시계가 처음에 매트를 빗나갔어요|La {n} a raté son tapis au premier contact|Uhr {n} hat ihre Matte verfehlt|El reloj {n} no cayó en su alfombra|O relógio {n} errou o tapete no primeiro toque');
  row('point','回车确认选中的木柱|Press Enter to confirm|Enter で確定|Enter로 확인|Entrée pour confirmer|Mit Eingabe bestätigen|Intro para confirmar|Enter para confirmar');
  row('clean','金牌要求最少抽柱，全程不用提示和撤销。|Gold · Fewest pulls, no hints or undo.|最少本数でヒントも戻しも使わずに金メダル。|최소 횟수에 힌트와 무르기 없이 금메달.|Or · Minimum de coups, sans indice ni annulation.|Gold · Wenigste Züge, ohne Tipp und Zurück.|Oro · Mínimo de vigas sin pistas ni deshacer.|Ouro · Mínimo de vigas, sem dicas nem desfazer.');
  row('practiceWin','过关！独立完成可拿金牌|Cleared! Try unaided for gold|クリア！次は自力で金を狙おう|성공! 다음엔 도움 없이 금메달에 도전하세요|Réussi ! Visez l’or sans aide|Geschafft! Ohne Hilfe gibt’s Gold|¡Superado! Inténtalo sin ayuda por el oro|Concluída! Tente sem ajuda pelo ouro');
  row('firstHint','只提示第一根柱子 · 使用后本局无金牌|First beam only · No gold with hints|最初の柱のみ · ヒント使用時は金なし|첫 기둥만 안내 · 힌트 사용 시 금메달 제외|Première poutre seulement · Pas d’or avec un indice|Nur der erste Balken · Kein Gold mit Tipp|Solo la primera viga · Sin oro con pistas|Só a primeira viga · Sem ouro com dicas');
  row('guide5','19 关起，遇到编号草垫，钟要在首次触地时对号落垫。37–54 关还要从 1 开始依次落地。|From 19, match numbered mats on the first touch. In 37–54, land in order from 1.|19 から同じ番号のマットに一度で着地。37〜54 は 1 番から順に落とそう。|19부터 첫 착지에 매트 번호를 맞추고 37~54는 1번부터 순서대로 떨어뜨리세요.|Dès le 19, visez le tapis du même numéro au premier contact. Du 37 au 54, suivez l’ordre en partant du 1.|Ab 19 zählt die passende Matte beim ersten Kontakt. Von 37 bis 54 landen die Uhren der Reihe nach ab 1.|Desde el 19, acierta la alfombra del mismo número al primer toque. Del 37 al 54, sigue el orden desde el 1.|A partir da 19, acerte o tapete do mesmo número no primeiro toque. Da 37 à 54, siga a ordem a partir do 1.');
  row('guide7','俯视图里木柱重叠时，切回 3D，向上拖动来降低视角。|If beams overlap in plan view, switch to 3D and drag up for a lower angle.|平面図で柱が重なったら、3D に戻し上にドラッグして視点を下げよう。|평면도에서 기둥이 겹치면 3D로 돌아가 위로 드래그해 시점을 낮추세요.|Si des poutres se chevauchent en plan, repassez en 3D et glissez vers le haut pour abaisser la vue.|Überlappen sich Balken in der Draufsicht, wechsle zu 3D und zieh nach oben, um den Blick zu senken.|Si se superponen las vigas en planta, vuelve a 3D y desliza hacia arriba para bajar la vista.|Se as vigas se sobrepuserem na planta, volte ao 3D e arraste para cima para baixar o ângulo.');
  row('guide6','55–72 关先选齐木柱，再按 ▶ 同时抽出。再点已选的柱子可取消。|In 55–72, mark all beams first. Tap again to unmark. Press ▶ to pull together.|55〜72 は柱を選んで ▶ で一斉に抜く。もう一度タップすると選択解除。|55~72는 기둥을 모두 고르고 ▶로 동시에 빼세요. 다시 누르면 선택이 취소돼요.|Du 55 au 72, choisissez les poutres puis pressez ▶ pour tout retirer. Retouchez pour désélectionner.|Von 55 bis 72 wählst du erst die Balken. Erneut tippen wählt ab. ▶ zieht alle zugleich.|Del 55 al 72, elige las vigas y pulsa ▶ para sacarlas a la vez. Toca de nuevo para desmarcar.|Da 55 à 72, marque as vigas e pressione ▶ para tirar todas de uma vez. Toque de novo para desmarcar.');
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
    '三重奏|Grand trio|三重奏|삼중주|Grand trio|Finales Trio|Gran trío|Grande trio',
    '石楼落点|Stone landing|石の塔|돌탑 착지|Tour de pierre|Steinturm|Torre de piedra|Torre de pedra',
    '六脚台|Six legs|六本脚|여섯 기둥|Six piliers|Sechs Stützen|Seis pilares|Seis pilares',
    '中轴线|Center line|中心線|중심선|Axe central|Mittellinie|Eje central|Eixo central',
    '长边倒塌|Broadside|長辺から|긴 면|Grand côté|Längsseite|Lado largo|Lado longo',
    '十字楼|Crossing|十字の塔|십자 탑|Croisée|Kreuzung|Cruce|Cruzamento',
    '配重|Counterweight|つり合い|균형추|Contrepoids|Gegengewicht|Contrapeso|Contrapeso',
    '背道而行|Apart|両側へ|양쪽으로|À l’opposé|Auseinander|Separación|Separação',
    '交错落点|Staggered|互い違い|엇갈림|Décalage|Versatz|Desfase|Desvio',
    '狭缝|The gap|すき間|틈새|La fente|Die Lücke|La brecha|A fresta',
    '落叶桥|Leaf bridge|落ち葉橋|낙엽 다리|Pont de feuilles|Laubbrücke|Puente de hojas|Ponte de folhas',
    '南北两端|Two ends|南と北|남과 북|Deux bouts|Zwei Enden|Dos extremos|Duas pontas',
    '错台|Split steps|段差|단차|Décroché|Absatz|Desnivel|Degraus',
    '直角转弯|Right angle|直角|직각|Angle droit|Rechter Winkel|Ángulo recto|Ângulo reto',
    '顶层捷径|High road|上の近道|지름길|Raccourci|Abkürzung|Atajo|Atalho',
    '并肩|Side by side|横並び|나란히|Côte à côte|Nebeneinander|Lado a lado|Lado a lado',
    '接力投递|Relay drop|リレー便|이어 던지기|Relais|Staffelwurf|Relevos|Revezamento',
    '同侧双垫|Same side|同じ側|같은 쪽|Même côté|Gleiche Seite|Mismo lado|Mesmo lado',
    '瓷瓶夹道|Vase lane|花瓶の小道|꽃병 길|Allée de vases|Vasenweg|Calle de jarrones|Rua dos vasos',
    '报时顺序|Chimes|鐘の順番|종소리|Carillon|Glockenspiel|Campanadas|Badaladas',
    '前后排|Two rows|前後の列|두 줄|Deux rangs|Zwei Reihen|Dos filas|Duas fileiras',
    '转角次序|Corner turn|曲がり角|모퉁이|Virage|Um die Ecke|Esquina|Esquina',
    '半座桥|Half a bridge|半分の橋|반쪽 다리|Demi-pont|Halbe Brücke|Medio puente|Meia ponte',
    '瓶口|Narrow neck|瓶の口|병목|Goulot|Engpass|Cuello|Gargalo',
    '三跨桥|Three spans|三連橋|세 경간|Trois arches|Drei Bögen|Tres arcos|Três arcos',
    '高低差|High and low|高低差|높낮이|Deux hauteurs|Höhenwechsel|Dos alturas|Duas alturas',
    '先外后内|Outside in|外から内へ|밖에서 안으로|Dehors d’abord|Außen zuerst|Desde fuera|De fora',
    '三角地带|Triangle|三角地帯|삼각지대|Triangle|Dreieck|Triángulo|Triângulo',
    '相邻两角|Two corners|二つの角|두 모서리|Deux coins|Zwei Ecken|Dos esquinas|Duas esquinas',
    '推倒独柱|One pillar|一本柱|외기둥|Pilier isolé|Einzelpfeiler|Un pilar|Um pilar',
    '逆向报时|Reverse chimes|逆順の鐘|역순 종소리|À rebours|Rückwärts|Al revés|Ao contrário',
    '转角小巷|Side street|路地裏|골목길|Ruelle|Gasse|Callejón|Viela',
    '缝隙着陆|Slot landing|隙間へ着地|틈새 착지|Entre les tours|In die Lücke|Entre torres|Entre torres',
    '拆桥次序|Bridge order|橋の順番|다리 순서|Ordre du pont|Brückenfolge|Orden del puente|Ordem da ponte',
    '三点一线|In a line|一直線|일직선|Alignement|In einer Linie|En línea|Em linha',
    '四声钟响|Four chimes|四つの鐘|네 번의 종소리|Quatre coups|Vier Schläge|Cuatro campanadas|Quatro badaladas',
    '四角接力|Corner relay|四隅リレー|네 모퉁이|Quatre coins|Vier Ecken|Cuatro esquinas|Quatro cantos',
    '一起抽出|All at once|一斉に|한꺼번에|Ensemble|Auf einmal|De golpe|De uma vez',
    '吊臂|Crane arm|クレーン|기중기|La grue|Kranarm|Grúa|Guindaste',
    '平行落点|Parallel|平行線|평행선|Parallèles|Parallel|Paralelas|Paralelas',
    '长短臂|Two arms|長短の腕|두 팔|Deux bras|Zwei Arme|Dos brazos|Dois braços',
    '双层转向|Two storeys|二階建て|두 층|Deux étages|Zwei Etagen|Dos pisos|Dois andares',
    '一横一竖|Across|縦と横|가로세로|En croix|Über Kreuz|En cruz|Em cruz',
    '错开落地|Offset|ずれた着地|엇갈린 착지|Décalé|Versetzt|Escalonado|Deslocado',
    '空中接力|Air relay|空中リレー|공중 릴레이|Relais aérien|Luftstaffel|Relevo aéreo|Passe aéreo',
    '远近三垫|Near and far|遠近|멀고 가까이|Près et loin|Nah und fern|Cerca y lejos|Perto e longe',
    '城门|City gate|城門|성문|Porte de ville|Stadttor|Puerta|Portão',
    '桥头汇合|Bridgehead|橋のたもと|다리 입구|Tête de pont|Brückenkopf|Cabecera|Cabeceira',
    '散向三方|Three ways|三方向|세 방향|Trois voies|Drei Wege|Tres vías|Três caminhos',
    '侧翼|Flank|側面|측면|Flanc|Flanke|Flanco|Flanco',
    '六柱齐抽|Six together|六本同時|동시에 여섯|Six à la fois|Sechs zugleich|Seis a la vez|Seis de uma vez',
    '双排对开|Split rows|二列に分岐|두 줄 분리|Deux rangées|Zwei Reihen|Dos filas|Duas filas',
    '桥与吊臂|Bridge and crane|橋とクレーン|다리와 기중기|Pont et grue|Brücke und Kran|Puente y grúa|Ponte e guindaste',
    '双桥四钟|Twin bridges|二つの橋|쌍둥이 다리|Ponts jumeaux|Doppelbrücke|Puentes gemelos|Pontes gêmeas',
    '七柱终局|Final seven|最後の七本|마지막 일곱|Les sept piliers|Letzte sieben|Siete finales|Sete finais'
  ].forEach((s,i)=>row('stage'+i,s));
  BooplandI18n.register('tiny-wreck',dict);
})();
