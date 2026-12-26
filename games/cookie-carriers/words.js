(() => {
  const langs=['zh-CN','en','ja','ko','fr','de','es','pt-BR'];
  const words=Object.fromEntries(langs.map(l=>[l,{}]));
  // Each entry follows the site's language order above.
  const entries=`
title|蚂蚁搬饼干|Cookie Carriers|アリのクッキー運び|개미의 쿠키 배달|Fourmis gourmandes|Keksameisen|Hormigas y galletas|Formigas e biscoitos
help|怎么玩|How to play|遊び方|게임 방법|Règles|Spielregeln|Cómo jugar|Como jogar
pause|暂停|Pause|一時停止|일시 정지|Pause|Pause|Pausa|Pausa
close|关闭|Close|閉じる|닫기|Fermer|Schließen|Cerrar|Fechar
resume|继续|Resume|つづける|계속|Reprendre|Weiter|Continuar|Continuar
mute|关闭音效|Mute sounds|効果音を切る|소리 끄기|Couper le son|Ton aus|Silenciar|Silenciar
unmute|打开音效|Enable sounds|効果音を入れる|소리 켜기|Activer le son|Ton an|Activar sonido|Ativar som
undo|撤回|Undo|戻す|무르기|Annuler|Zurück|Deshacer|Desfazer
hint|提示|Hint|ヒント|힌트|Indice|Tipp|Pista|Dica
retry|重试|Retry|やり直す|다시|Réessayer|Neustart|Reintentar|Reiniciar
book|选关|Levels|ステージ選択|단계 선택|Niveaux|Levelwahl|Niveles|Fases
board|搬运棋盘，点彩色圆点转动|Carry board. Tap a colored dot to turn.|色の点をタップして回転|색 점을 누르면 회전해요|Touche un point coloré pour tourner.|Zum Drehen einen Farbpunkt antippen.|Toca un punto de color para girar.|Toque num ponto colorido para girar.
moves|已转|Turns|回転|회전|Tours|Züge|Giros|Giros
par|最少|Min.|最短|최단|Min.|Min.|Mín.|Mín.
best|最佳|Best|ベスト|최고|Record|Rekord|Récord|Recorde
won|饼干到家啦！|Cookie delivered!|届いたよ！|배달 완료！|Biscuit livré !|Keks geliefert!|¡Galleta entregada!|Biscoito entregue!
perfect|最短路线 · 小熊印章|Shortest route · Bear stamp|最短ルート・くまスタンプ|최단 경로 · 곰 도장|Trajet optimal · Tampon ours|Kürzester Weg · Bärenstempel|Ruta óptima · Sello de oso|Rota ideal · Selo de urso
improve|再省 {n} 转就能盖章|Save {n} turns for a bear stamp|あと {n} 回減らせばスタンプ|{n}회 줄이면 곰 도장 획득|Gagne encore {n} tours pour le tampon|Spare noch {n} Züge für den Stempel|Ahorra {n} giros para el sello|Poupe {n} giros para ganhar o selo
next|下一关|Next level|次の面へ|다음 단계|Suite|Weiter|Siguiente|Próxima
more|再来一盘|New tray|もう一皿|새 판|Autre plateau|Neues Brett|Otra bandeja|Outra bandeja
extra|惊喜拼盘|Mystery tray|おまかせ|깜짝 쟁반|Plateau surprise|Überraschung|Bandeja sorpresa|Bandeja surpresa
new|随机新题|New puzzle|新しい問題|새 문제|Nouveau défi|Neues Rätsel|Nuevo reto|Novo desafio
save|自动续玩|Progress saved|自動セーブ|자동 저장|Partie enregistrée|Gespeichert|Partida guardada|Jogo salvo
memory|仅本次游玩有效|Saved for this visit only|今回のプレイのみ保存|이번 플레이만 저장|Cette session seulement|Nur in dieser Sitzung|Solo esta sesión|Só nesta sessão
page|第 {n} 章|Chapter {n}|第 {n} 章|제{n}장|Chapitre {n}|Kapitel {n}|Capítulo {n}|Capítulo {n}
prevPage|上一章|Previous chapter|前の章|이전 장|Chapitre précédent|Vorheriges Kapitel|Capítulo anterior|Capítulo anterior
nextPage|下一章|Next chapter|次の章|다음 장|Chapitre suivant|Nächstes Kapitel|Capítulo siguiente|Próximo capítulo
stage|第 {n} 关|Level {n}|ステージ {n}|{n}단계|Niveau {n}|Level {n}|Nivel {n}|Fase {n}
record|已送达 {n} / 56 · 印章 {p}|Delivered {n} / 56 · Stamps {p}|配達 {n} / 56・スタンプ {p}|배달 {n} / 56 · 도장 {p}|Livrés {n} / 56 · Tampons {p}|Geliefert {n} / 56 · Stempel {p}|Entregas {n} / 56 · Sellos {p}|Entregas {n} / 56 · Selos {p}
chapter0|一起抬|Teamwork|力を合わせて|함께 들어요|En équipe|Teamarbeit|En equipo|Em equipe
chapter1|换班啦|Taking turns|交代ごっこ|교대로|À tour de rôle|Abwechselnd|Por turnos|Revezamento
chapter2|草莓野餐|Berry picnic|いちごのピクニック|딸기 소풍|Pique-nique|Erdbeerzeit|Merienda de fresas|Piquenique
chapter3|薄糖霜|Thin icing|薄い砂糖衣|얇은 설탕옷|Glaçage fin|Zuckerguss|Glaseado fino|Glacê fino
chapter4|奶油滑道|Butter slides|バターすべり|버터 미끄럼틀|Glissades|Butterbahn|Pista de mantequilla|Manteiga lisa
chapter5|威化窄门|Wafer gates|ウエハースの門|웨하스 문|Portes en gaufrette|Waffeltore|Puertas de oblea|Portas de wafer
chapter6|甜点大餐|Sweet feast|お菓子の宴|디저트 잔치|Grand festin|Süßes Fest|Gran festín|Grande festa
red|红蚁|Red ant|赤アリ|빨간 개미|Fourmi rouge|Rote Ameise|Hormiga roja|Formiga vermelha
green|绿蚁|Green ant|緑アリ|초록 개미|Fourmi verte|Grüne Ameise|Hormiga verde|Formiga verde
ccw|逆时针|Counterclockwise|左回り|반시계 방향|Sens antihoraire|Gegen den Uhrzeigersinn|Antihorario|Anti-horário
cw|顺时针|Clockwise|右回り|시계 방향|Sens horaire|Im Uhrzeigersinn|Horario|Horário
goal|两端上绿垫|Both ends on green|両端を緑のマットへ|양끝을 초록 매트에|Les deux bouts au vert|Beide Enden auf Grün|Ambas puntas al verde|As duas pontas no verde
getAll|收齐草莓再回家|All berries, then home|全部集めてから帰ろう|딸기 다 모으고 집으로|Tout cueillir, puis rentrer|Alle Beeren, dann heim|Recoge todo y vuelve|Colha tudo e volte
relay|轮流固定|Alternate|交代制|교대로|En alternance|Im Wechsel|Alterna|Alterne
ice|糖霜|Icing|砂糖衣|설탕옷|Glaçage|Guss|Glaseado|Glacê
butter|奶油|Butter|バター|버터|Beurre|Butter|Mantequilla|Manteiga
gate|窄门|Gate|門|문|Porte|Tor|Puerta|Porta
first|点亮圈转动。把两只蚂蚁都送上绿垫。|Tap the ring. Get both ants onto green mats.|丸をタップ。2匹とも緑のマットへ。|원을 눌러 두 개미를 초록 매트로 옮겨요.|Touche le cercle. Pose les deux fourmis sur les tapis verts.|Tippe auf den Ring. Bring beide Ameisen auf die grünen Matten.|Toca el círculo. Lleva las dos hormigas a los tapetes verdes.|Toque no círculo. Leve as duas formigas aos tapetes verdes.
basic|按住箭头预演，松开转动。也可以点圆点。|Hold an arrow to preview. Release to turn, or tap a dot.|矢印を長押しで確認。離すか点をタップで回転。|화살표를 꾹 눌러 보고 떼거나 점을 눌러요.|Maintiens la flèche pour voir, relâche pour tourner ou touche un point.|Pfeil halten für Vorschau. Loslassen oder Punkt antippen zum Drehen.|Mantén la flecha para ver. Suelta para girar o toca un punto.|Segure a seta para prever. Solte para girar ou toque num ponto.
lesson|留意外角。转弯时，饼干也会扫过斜对格。|Mind the corner. The cookie sweeps the diagonal square too.|斜めのマスにもぶつかるよ。外側に注意。|대각선 바깥 칸도 지나가요. 돌을 조심하세요.|Attention au coin. Le biscuit balaie aussi la case en diagonale.|Auch das Feld schräg außen muss beim Drehen frei sein.|Cuidado con la esquina. El giro también barre la diagonal.|O biscoito também passa pela casa na diagonal.
choose|点同色圆点，让另一端转过去。|Tap a matching dot to swing the other end.|同じ色の点で反対の端を回そう。|같은 색 점을 눌러 반대쪽을 돌려요.|Touche un point de cette couleur pour déplacer l’autre bout.|Tippe auf einen gleichfarbigen Punkt. Das andere Ende schwenkt hin.|Toca el punto del mismo color para girar el otro extremo.|Toque no ponto da mesma cor para girar a outra ponta.
none|这里转不开，换另一只蚂蚁。|No room here. Try the other ant.|ここは無理。もう一匹を軸にしよう。|여긴 좁아요. 다른 개미로 바꿔요.|Pas de place. Essaie l’autre fourmi.|Kein Platz. Nimm die andere Ameise.|No hay espacio. Prueba la otra hormiga.|Sem espaço. Tente a outra formiga.
switchAnt|轮到另一只蚂蚁固定了。|The other ant must stay put now.|もう一匹を軸にする番だよ。|이번엔 다른 개미를 축으로 삼아요.|À l’autre fourmi de rester fixe.|Jetzt muss die andere Ameise stehen bleiben.|Ahora fija la otra hormiga.|Agora fixe a outra formiga.
pivot|这一转固定{ant}。|Keep the {ant} still this turn.|今度は{ant}を軸にしよう。|이번에는 {ant}가 축이에요.|Pivot de ce tour · {ant}|Drehpunkt · {ant}|Pivote de este giro · {ant}|Pivô deste giro · {ant}
fruit|让一只蚂蚁落在草莓上，扫过不算。|Land an ant on a berry. Sweeping past won't pick it up.|アリがいちごの上に着地すると取れるよ。|개미가 딸기에 내려서야 딸기를 얻어요.|Pose une fourmi sur la fraise pour la cueillir.|Nur mit einer Landung auf der Beere sammelst du sie ein.|Pon la hormiga sobre la fresa para recogerla.|Pouse a formiga no morango para colher.
missing|还差草莓！先离开绿垫去摘吧。|Still missing berries. Leave the mats and collect them.|いちごが残ってるよ。マットを離れて取りに行こう。|딸기가 남았어요. 매트에서 나가 따 오세요.|Il manque des fraises. Sors les chercher.|Noch fehlen Beeren. Verlass die Matten und hol sie.|Faltan fresas. Sal de los tapetes a buscarlas.|Faltam morangos. Saia dos tapetes para colher.
icingRule|粉糖霜一离开就碎。碎格可扫过，不能落脚。|Pink icing breaks when vacated. Sweep over gaps, never land there.|ピンクの床は離れると割れる。通過はできるが着地は不可。|분홍 칸은 떠나면 깨져요. 지나가도 되지만 착지는 못 해요.|Le glaçage rose casse au départ. Survole les trous sans t’y poser.|Rosa Guss bricht beim Verlassen. Überschwenken geht, Landen nicht.|El glaseado rosa se rompe al salir. Puedes pasar por encima, sin pisar.|O glacê rosa quebra ao sair. Passe por cima sem pisar no buraco.
slideRule|转上奶油，两只蚂蚁一起顺箭头滑一格。|Turn onto butter and both ants slide one square along the arrow.|バターに着地すると2匹とも矢印へ1マス滑るよ。|버터에 닿으면 둘 다 화살표로 한 칸 밀려요.|Sur le beurre, les deux glissent d’une case dans le sens de la flèche.|Auf Butter rutschen beide ein Feld in Pfeilrichtung.|Al girar a la mantequilla, ambas avanzan una casilla con la flecha.|Ao girar sobre a manteiga, as duas deslizam uma casa na direção da seta.
gateRule|窄门里有草莓。进门后必须沿原路倒出。|Pick the berry in the gate. Reverse the same turn to get out.|門のいちごを取ったら、逆回転で戻ろう。|문 안 딸기를 따고 방금 온 길로 돌아가요.|Cueille la fraise dans la porte. Ressors par le chemin inverse.|Hol die Beere im Tor. Drehe zum Aussteigen genau zurück.|Recoge la fresa en la puerta. Sal con el giro inverso.|Colha o morango na porta. Faça o giro inverso para sair.
reverse|门太窄了。用同一支点反向转出。|Narrow gate. Turn back around the same pivot.|狭い門だよ。同じ軸で逆回転しよう。|좁은 문이에요. 같은 축으로 반대로 돌려요.|Porte étroite. Même pivot, sens inverse.|Enges Tor. Um denselben Punkt zurückdrehen.|Paso estrecho. Mismo pivote, giro inverso.|Porta estreita. Mesmo pivô, giro inverso.
edge|这边出界了，往反方向转。|Off the tray. Turn the other way.|外に出ちゃう。反対に回そう。|밖으로 나가요. 반대로 돌려요.|Hors du plateau. Tourne dans l’autre sens.|Außerhalb. Dreh andersherum.|Fuera de la bandeja. Gira al revés.|Fora da bandeja. Gire ao contrário.
corner|扫到外角了，留出斜对格再转。|Corner clipped. Clear the diagonal square too.|角にぶつかった。斜めのマスも空けよう。|모서리가 닿아요. 대각선 칸도 비워요.|Le coin accroche. Libère la diagonale.|Ecke gestreift. Auch die Diagonale muss frei sein.|Roce en la esquina. Deja libre la diagonal.|Bateu no canto. Deixe a diagonal livre.
rock|落点有石头。换个方向。|A rock blocks the landing. Try another turn.|着地先に石があるよ。別の方向へ。|착지할 곳에 돌이 있어요. 방향을 바꿔요.|Une pierre bloque l’arrivée. Change de sens.|Stein am Ziel. Dreh andersherum.|Una piedra bloquea la llegada. Cambia de giro.|Pedra no destino. Mude o giro.
hole|糖霜已经碎了，不能再站。|Broken icing won't hold an ant.|割れた床には乗れないよ。|깨진 설탕옷에는 설 수 없어요.|Impossible de se poser sur le glaçage cassé.|Brüchige Lücke. Keine Landung möglich.|No puedes pisar el glaseado roto.|Não dá para pisar no glacê quebrado.
jam|滑不动。滑完两端都要有空位。|Slide blocked. Both ends need room.|滑れない。2匹分の場所を空けよう。|미끄러질 곳에 두 칸이 필요해요.|Glissade bloquée. Il faut deux places.|Rutschbahn blockiert. Beide brauchen Platz.|Falta espacio para que ambas se deslicen.|Falta espaço para as duas deslizarem.
trapped|此路不通。撤回 {n} 步就有出路。|Dead end. Undo {n} to find a way out.|行き止まり。{n} 手戻すと道があるよ。|막힌 길이에요. {n}회 무르면 길이 있어요.|Impasse. Annule {n} fois pour en sortir.|Sackgasse. Gehe {n} Schritte zurück.|Sin salida. Retrocede {n} pasos.|Sem saída. Volte {n} passos.
resumeExtra|继续上盘|Resume tray|前の一皿|이전 판 계속|Reprendre le plateau|Brett fortsetzen|Seguir bandeja|Retomar bandeja
finish|这一转，两端正好到家。|This turn lands both ants at home.|この一手で2匹とも到着！|이 회전으로 둘 다 도착해요.|Ce tour ramène les deux au nid.|Dieser Zug bringt beide heim.|Este giro lleva a ambas a casa.|Este giro leva as duas para casa.
pick|先拿这颗草莓，回家少绕路。|Take this berry now for a short trip home.|このいちごを先に取ると近道だよ。|이 딸기를 먼저 따면 빨리 돌아가요.|Cette fraise est sur le chemin le plus court.|Diese Beere liegt auf dem kürzesten Weg.|Recoge esta fresa en la ruta más corta.|Colha este morango no caminho mais curto.
ride|借奶油滑一步，这次滑动不另计步。|Use the butter. The slide costs no extra turn.|バターで滑ろう。滑る分は回数に入らないよ。|버터로 미끄러져요. 추가 회전은 없어요.|Le beurre te fait glisser sans tour en plus.|Nutze die Butter. Rutschen kostet keinen Zug.|Usa la mantequilla. Deslizar no cuesta giros.|Use a manteiga. Deslizar não gasta giros.
break|这里可以放心离开，后面不用再踩。|Leave this icing now. You won't need it again.|この床はもう使わないから離れて大丈夫。|여긴 다시 안 오니 떠나도 돼요.|Tu peux quitter cette case sans y revenir.|Dieses Feld brauchst du nicht mehr.|Ya puedes salir. No necesitas volver a pisar aquí.|Pode sair daqui. Não vai precisar voltar.
only|另外几条路都转不开。|Only this turn has room.|ここだけ回せるよ。|이쪽으로만 돌 수 있어요.|Seul ce tour est possible.|Nur diese Drehung hat Platz.|Solo cabe este giro.|Só há espaço para este giro.
dead|别的转法都会走进死路。|Every other turn leads to a dead end.|他の手はすべて行き止まり。|다른 쪽은 전부 막혀요.|Les autres tours mènent à une impasse.|Alle anderen Züge enden in Sackgassen.|Los demás giros no tienen salida.|Os outros giros levam a becos sem saída.
shorter|别的转法至少多绕 {cost} 步。|Other turns cost at least {cost} more.|他の手だと最低 {cost} 回遠回り。|다른 길은 최소 {cost}회 더 돌아요.|Autres choix · au moins {cost} tours de plus.|Sonst mindestens {cost} Züge mehr.|Otros giros cuestan al menos {cost} más.|Outros giros custam pelo menos {cost} a mais.
equal|有几条路一样短，试试这一转。|Several routes tie. Try this turn.|最短の道は複数。まずはこの一手。|최단 경로가 여러 개예요. 이쪽으로 가 봐요.|Plusieurs trajets à égalité. Essaie ce tour.|Mehrere Wege sind gleich kurz. Versuch diesen.|Hay varias rutas iguales. Prueba este giro.|Há rotas empatadas. Tente este giro.
left|还需 {n} 转|{n} to go|あと {n} 回|{n}회 남음|Reste {n}|Noch {n}|Faltan {n}|Faltam {n}
rule|两只蚂蚁都站上绿垫就到家。选红或绿箭头，固定同色蚂蚁，让另一端转 90°。|Get both ants on the mats. The arrow color fixes that ant. The other turns 90°.|2匹とも緑のマットに乗せよう。矢印と同じ色のアリを軸に、もう一匹が90°回るよ。|둘 다 초록 매트에 올려요. 화살표 색의 개미를 축으로 다른 개미가 90° 돌아요.|Pose les deux fourmis sur les tapis. La fourmi de la couleur de la flèche reste fixe, l’autre tourne de 90°.|Beide auf die Matten bringen. Die Ameise in Pfeilfarbe bleibt stehen, die andere dreht sich um 90°.|Lleva ambas a los tapetes. La hormiga del color de la flecha queda fija. La otra gira 90°.|Leve as duas aos tapetes. A formiga da cor da seta fica parada. A outra gira 90°.
preview|按住预演，滑出按钮取消。也可直接点棋盘的圆点。|Hold to preview, slide off to cancel. Or tap a dot on the board.|長押しで確認、外にずらすとキャンセル。点を直接タップしてもOK。|꾹 눌러 미리 보고 밖으로 밀어 취소해요. 판의 점을 눌러도 돼요.|Maintiens pour voir, glisse hors du bouton pour annuler. Tu peux aussi toucher un point.|Halten für Vorschau, zum Abbrechen wegziehen. Du kannst auch einen Punkt antippen.|Mantén para ver y arrastra fuera para cancelar. También puedes tocar un punto.|Segure para prever e arraste para fora para cancelar. Ou toque num ponto.
clear|落点和金色虚线外角都要避开石头和窄门的门框。|Keep the landing clear of rocks. The dashed corner must clear rocks and gates.|石には着地できない。点線の角は石と門を避けよう。|돌에 착지할 수 없어요. 점선 모서리에서는 돌과 문을 피해요.|Évite les pierres à l’arrivée. Le coin en pointillé doit éviter pierres et portes.|Nicht auf Steinen landen. Die gestrichelte Ecke muss an Steinen und Toren vorbeikommen.|No caigas sobre piedras. La esquina punteada debe evitar piedras y puertas.|Não pouse em pedras. O canto tracejado deve evitar pedras e portas.
altRule|轮换关每转一次就换支点。|In relay levels, switch pivots after every turn.|交代の面では毎回軸を変えよう。|교대 단계에서는 매번 축을 바꿔요.|En alternance, change de pivot à chaque tour.|Im Wechsel nach jedem Zug den Drehpunkt tauschen.|En relevos, cambia de pivote tras cada giro.|No revezamento, troque de pivô a cada giro.
keys|转动 Q W · O P　撤回 Z　提示 H|Turn Q W · O P　Undo Z　Hint H|回転 Q W · O P　戻す Z　ヒント H|회전 Q W · O P　무르기 Z　힌트 H|Tourner Q W · O P · Annuler Z · Indice H|Drehen Q W · O P · Zurück Z · Tipp H|Girar Q W · O P · Deshacer Z · Pista H|Girar Q W · O P · Desfazer Z · Dica H
`;
  for(const row of entries.trim().split('\n')){
    const [key,...items]=row.split('|');
    langs.forEach((lang,i)=>words[lang][key]=items[i]);
  }
  BooplandI18n.register('cookie-carriers',words);
})();
