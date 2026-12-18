(() => {
  const locales=['zh-CN','en','ja','ko','fr','de','es','pt-BR'];
  const rows=`title|发条小画家|Clockwork Painter|ぜんまい画家|태엽 화가|Peintre à ressort|Aufziehmaler|Pintor de cuerda|Pintor de corda
levels|画册|Sketchbook|スケッチ帳|스케치북|Carnet|Skizzenbuch|Cuaderno|Caderno
gallery|收藏|Gallery|コレクション|보관함|Galerie|Galerie|Galería|Galeria
help|玩法|How to draw|遊び方|그리는 법|Mode d’emploi|Anleitung|Cómo dibujar|Como desenhar
tip|提示|Hint|ヒント|힌트|Indice|Tipp|Pista|Dica
save|收藏|Save|保存|저장|Garder|Sichern|Guardar|Salvar
saved|已收藏|Saved|保存済み|저장됨|Enregistré|Gesichert|Guardado|Salvo
undo|撤销|Undo|元に戻す|실행 취소|Annuler|Rückgängig|Deshacer|Desfazer
clear|清空指令|Clear program|すべて消す|모두 지우기|Tout effacer|Alles leeren|Borrar todo|Limpar tudo
erase|删除指令|Delete command|命令を削除|명령 삭제|Effacer une instruction|Befehl löschen|Borrar orden|Apagar comando
reset|回到起点|Rewind|最初に戻る|처음으로|Revenir au début|Zum Start|Volver al inicio|Voltar ao início
step|单步|Step|一歩|한 단계|Un pas|Schritt|Paso|Passo
play|运行|Run|実行|실행|Lancer|Start|Iniciar|Iniciar
pause|暂停|Pause|一時停止|일시정지|Pause|Pause|Pausa|Pausa
speed|速度|Speed|速さ|속도|Vitesse|Tempo|Velocidad|Velocidade
R|右转|Right|右向き|우회전|Droite|Rechts|Derecha|Direita
L|左转|Left|左向き|좌회전|Gauche|Links|Izquierda|Esquerda
F|前进|Forward|進む|전진|Avancer|Vor|Avanza|Avançar
U|抬笔|Pen up|上げる|펜 들기|Lever|Stift hoch|Subir|Erguer
D|落笔|Pen down|下ろす|펜 내리기|Poser|Stift ab|Bajar|Baixar
a|珊瑚红|Coral|赤|산호색|Corail|Koralle|Coral|Coral
b|松绿|Jade|緑|초록|Jade|Jade|Jade|Jade
c|靛蓝|Indigo|青|남색|Indigo|Indigo|Índigo|Índigo
repeat|循环|Repeat|反復|반복|Répéter|Schleife|Repite|Repetir
?|若有星|If star|星なら|별이면|Si étoile|Bei Stern|Si hay ★|Se há ★
M|镜像|Mirror|鏡映|대칭|Miroir|Spiegel|Reflejo|Espelho
S|换机|Switch|交代|교대|Relais|Wechsel|Relevo|Trocar
end|结束组|End block|グループの終わり|묶음 끝|Fin du bloc|Blockende|Fin del bloque|Fim do bloco
append|在末尾添加|Append|末尾に追加|끝에 추가|Ajouter à la fin|Am Ende anfügen|Añadir al final|Adicionar ao fim
close|返回|Back|戻る|돌아가기|Retour|Zurück|Volver|Voltar
free|自由画|Free draw|自由に描く|자유 그림|Dessin libre|Freies Malen|Dibujo libre|Desenho livre
daily|每日一画|Daily|今日の絵|오늘의 그림|Défi du jour|Tagesbild|Reto diario|Desafio diário
canvas|在点阵纸上描虚线|Trace the dotted lines|点線をなぞろう|점선을 따라 그리세요|Suis les pointillés|Zeichne die Punktlinien nach|Repasa las líneas de puntos|Cubra as linhas pontilhadas
count|{n} 条指令|{n} cmds|命令 {n}|명령 {n}개|{n} instr.|Befehle {n}|{n} órd.|{n} cmd.
ref|参考 {n}|Guide {n}|目安 {n}|기준 {n}|Cible {n}|Ziel {n}|Meta {n}|Meta {n}
best|最短记录 {n}|Best {n}|自己最短 {n}|최단 기록 {n}|Record {n}|Rekord {n}|Récord {n}|Recorde {n}
start|起点|Start|出発|시작|Départ|Start|Inicio|Início
won|画好啦！|Picture complete!|完成！|그림 완성!|Dessin réussi !|Bild fertig!|¡Dibujo listo!|Desenho pronto!
all|80 幅都画好啦！|All 80 complete!|80 枚完成！|80점 완성!|80 dessins réussis !|Alle 80 geschafft!|¡80 dibujos listos!|80 desenhos prontos!
editMore|再改改|Edit|編集|수정|Modifier|Ändern|Editar|Editar
next|下一关|Next|次へ|다음|Suite|Weiter|Siguiente|Próxima
more|再看三条|Show 3 more|あと3つ見る|3개 더 보기|Voir 3 de plus|3 weitere|Ver 3 más|Ver mais 3
sample|一种画法|One solution|描き方の一例|한 가지 예시|Une solution|Ein Lösungsweg|Una solución|Uma solução
delete|删除|Delete|削除|삭제|Supprimer|Löschen|Borrar|Excluir
confirm|删除这幅画？|Delete this picture?|この絵を削除？|그림을 삭제할까요?|Supprimer ce dessin ?|Bild löschen?|¿Borrar dibujo?|Excluir desenho?
deleteCheck|只删除收藏，保留关卡记录。|Only the saved picture will be removed.|作品だけを消します。記録は残ります。|작품만 삭제하며 기록은 유지해요.|Seul le dessin sauvegardé sera effacé.|Nur das gespeicherte Bild wird gelöscht.|Solo se borrará el dibujo guardado.|Só o desenho salvo será excluído.
restore|重新编辑|Reopen|開く|다시 열기|Ouvrir|Öffnen|Abrir|Abrir
restoreNote|重新编辑将替换对应草稿。|Reopening replaces that draft.|開くとその下書きを置き換えます。|열면 해당 초안을 덮어써요.|Ouvrir remplace le brouillon associé.|Öffnen ersetzt den zugehörigen Entwurf.|Al abrirlo sustituyes su borrador.|Abrir substitui o rascunho correspondente.
noArt|画好后点爱心，作品会留在这里。|Save finished pictures here with the heart.|ハートで完成した絵を保存できます。|하트로 완성된 그림을 여기에 저장해요.|Le cœur garde tes dessins ici.|Mit dem Herz speicherst du fertige Bilder hier.|Guarda tus dibujos aquí con el corazón.|Salve seus desenhos aqui com o coração.
volatile|无法本地保存，离开后进度可能丢失。|Storage unavailable. Progress may be lost.|保存できません。終了すると記録が消える場合があります。|저장할 수 없어 기록이 사라질 수 있어요.|Stockage indisponible. Progression non garantie.|Speichern nicht möglich. Fortschritt kann verloren gehen.|No se puede guardar. Puedes perder el progreso.|Não foi possível salvar. Você pode perder o progresso.
ch0|第一个转角|First turns|初めての角|첫 모퉁이|Premiers virages|Erste Kurven|Primeros giros|Primeiras curvas
ch1|发条循环|Loops|くり返し|반복|Boucles|Schleifen|Bucles|Repetições
ch2|留白|Gaps|余白|빈칸|Espaces|Lücken|Espacios|Espaços
ch3|彩铅盒|Pencils|色鉛筆|색연필|Crayons|Buntstifte|Lápices|Lápis
ch4|星星路标|Star signs|星の道標|별 표지판|Étoiles|Sterne|Estrellas|Estrelas
ch5|纸上伙伴|Paper pals|紙の仲間|종이 친구|Amis de papier|Papierfreunde|Amigos de papel|Amigos de papel
ch6|双人画室|Teamwork|二人の工房|두 화가|Duo|Teamarbeit|En equipo|Em dupla
ch7|联合作品|Grand duets|合奏|합작품|Grands duos|Meisterduos|Grandes dúos|Grandes duplas
heart|心形|Heart|ハート|하트|Cœur|Herz|Corazón|Coração
owl|猫头鹰|Owl|フクロウ|부엉이|Hibou|Eule|Búho|Coruja
cat|小猫|Kitten|子猫|고양이|Chaton|Kätzchen|Gatito|Gatinho
bunny|长耳兔|Bunny|ウサギ|토끼|Lapin|Hase|Conejo|Coelho
chick|小鸡|Chick|ひよこ|병아리|Poussin|Küken|Pollito|Pintinho
crab|螃蟹|Crab|カニ|게|Crabe|Krabbe|Cangrejo|Caranguejo
butterfly|蝴蝶|Butterfly|蝶|나비|Papillon|Falter|Mariposa|Borboleta
turtle|小龟|Turtle|亀|거북이|Tortue|Schildkröte|Tortuga|Tartaruga
flower|四叶花|Four petals|四枚の花びら|네 꽃잎|Quatre pétales|Vier Blütenblätter|Cuatro pétalos|Quatro pétalas
bloom|盛开|In bloom|満開|활짝 핀 꽃|Floraison|Blüte|Floración|Floração
first|点「前进」补上最后一笔，再点「运行」。|Tap Forward for the last side, then Run.|「進む」で最後の辺を描き「実行」。|전진으로 마지막 변을 그리고 실행하세요.|Ajoute le dernier côté avec Avancer, puis Lancer.|Mit „Vor“ die letzte Seite zeichnen, dann „Start“.|Pulsa Avanza para cerrar el cuadrado y luego Iniciar.|Toque em Avançar para fechar o quadrado e em Iniciar.
ready|笔迹吻合！运行后完成作品。|Looks right! Run to finish.|合ってるよ！実行して完成。|정확해요! 실행해서 완성하세요.|Parfait ! Lance le dessin pour finir.|Passt! Zum Abschließen auf Start tippen.|¡Encaja! Pulsa Iniciar para terminar.|Tudo certo! Toque em Iniciar para concluir.
insert|在选中项前插入，点 ＋ 回到末尾。|Insert before selection. Tap + for the end.|選択前に挿入。＋で末尾へ。|선택 앞에 추가해요. ＋로 끝으로 이동해요.|Insère avant la sélection. + pour revenir à la fin.|Vor Auswahl einfügen. Mit + ans Ende.|Inserta antes de la selección. + para ir al final.|Insira antes da seleção. + para ir ao fim.
group|在括号内添加指令，点 ＋ 跳到末尾。|Add commands inside. Tap + to go to the end.|中に命令を追加。＋で末尾へ。|안에 명령을 넣고 ＋로 끝으로 가세요.|Ajoute des ordres dans le bloc. + pour aller à la fin.|Befehle im Block ergänzen. Mit + ans Ende.|Añade órdenes dentro. Pulsa + para ir al final.|Insira comandos no bloco. Toque em + para ir ao fim.
loopFirst|在 ×5 和结束符之间加一次前进。|Add Forward inside ×5.|×5 の中に「進む」を追加。|×5 안에 전진을 넣으세요.|Ajoute Avancer dans ×5.|Setze „Vor“ in den ×5-Block.|Añade Avanza dentro de ×5.|Adicione Avançar dentro de ×5.
ifFirst|在星星组内加松绿，遇星就换色。|Add Jade inside the star block.|星のグループに緑を入れよう。|별 묶음 안에 초록을 넣으세요.|Ajoute Jade dans le bloc étoile.|Setze Jade in den Sternblock.|Añade Jade en el bloque de estrella.|Adicione Jade no bloco de estrela.
draw|随心画，点爱心收藏。|Draw freely. Tap the heart to save.|自由に描き、ハートで保存。|자유롭게 그리고 하트로 저장하세요.|Dessine librement. Le cœur enregistre.|Male frei. Das Herz speichert.|Dibuja y guarda con el corazón.|Desenhe e salve com o coração.
tip0|沿虚线画。前进一格，左、右原地转弯。|Trace the dots. Move one space or turn in place.|点線をなぞろう。1マス進むか、その場で回転。|점선을 따라 한 칸 가거나 제자리에서 돌아요.|Suis les pointillés. Avance d’un cran ou tourne sur place.|Folge den Punkten. Ein Feld vor oder am Platz drehen.|Sigue los puntos. Avanza un paso o gira sin moverte.|Siga o pontilhado. Avance uma casa ou gire no lugar.
tip1|找重复的片段，点循环选择次数。|Find a pattern. Tap Repeat to set the count.|くり返す部分を探し、反復で回数を選ぼう。|패턴을 찾아 반복 횟수를 골라요.|Repère le motif et choisis le nombre de répétitions.|Finde das Muster und wähle die Wiederholungszahl.|Busca un patrón y elige cuántas veces repetirlo.|Encontre o padrão e escolha quantas vezes repetir.
tip2|抬笔后前进不留线，再落笔接着画。|Lift to cross gaps. Lower to draw again.|上げて空白を進み、下ろして描こう。|펜을 들어 빈칸을 건너고 내려서 그리세요.|Lève le crayon pour les vides, pose-le pour tracer.|Stift für Lücken anheben, zum Malen wieder senken.|Sube para saltar huecos y baja para dibujar.|Erga para cruzar lacunas e baixe para desenhar.
tip3|按形状选色。重描会覆盖原来的颜色。|Match shapes to ink. Redraw to recolor.|記号で色を選び、重ねて塗り直せるよ。|모양으로 색을 골라요. 다시 그리면 색이 바뀌어요.|Choisis la couleur par sa forme. Repasse pour changer.|Form zeigt Farbe. Übermalen ändert die Farbe.|Elige el color por la forma. Repasa para cambiarlo.|Escolha a cor pela forma. Cubra para recolorir.
tip4|站在星星上才会执行星星组内指令。|The star block runs only on a star.|星にいる時だけ星の命令を実行。|별 위에서만 별 묶음이 실행돼요.|Le bloc étoile ne s’exécute que sur une étoile.|Der Sternblock läuft nur auf einem Stern.|El bloque de estrella solo se ejecuta sobre una estrella.|O bloco de estrela só funciona sobre uma estrela.
tip5|试试镜像。只画一半，另一半反转左右。|Try Mirror. Draw half and it swaps turns for the rest.|鏡映で半分を描き、左右を逆にして反復。|대칭으로 절반만 그리면 좌우를 바꿔 반복해요.|Avec Miroir, trace la moitié. Les virages s’inversent.|Spiegel wiederholt eine Hälfte mit vertauschten Kurven.|Reflejo repite una mitad invirtiendo los giros.|Espelho repete uma metade invertendo as curvas.
tip6|换机让 A、B 接力，朝向和画笔各自保留。|Switch A/B. Each keeps its heading and pencil.|A/Bを交代。向きと鉛筆は別々に保持。|A/B 교대 시 방향과 펜은 각자 유지해요.|Alterne A/B. Chacun garde son sens et son crayon.|Wechsle A/B. Beide behalten Richtung und Stift.|Alterna A/B. Cada uno conserva su rumbo y lápiz.|Alterne A/B. Cada um mantém direção e lápis.
tip7|把换机放进循环，观察两支笔的轨迹。|Try switching inside a loop. Watch both paths.|反復内で交代し、二つの線を見よう。|반복 안에서 교대하고 두 선을 살펴보세요.|Alterne dans une boucle et observe les deux tracés.|Wechsle im Block und beobachte beide Spuren.|Alterna en el bucle y observa los dos trazos.|Alterne dentro do laço e observe os dois traços.
edge|第 {n} 条越界了，提前转弯。|#{n} leaves the paper. Turn earlier.|{n} 番で紙の外。早めに曲がろう。|{n}번이 종이를 벗어나요. 미리 돌아요.|Nº {n} sort de la page. Tourne avant.|Nr. {n} verlässt das Blatt. Früher abbiegen.|La orden {n} sale del papel. Gira antes.|O comando {n} sai do papel. Vire antes.
extra|第 {n} 条多画了，试试转弯或抬笔。|Extra stroke at #{n}. Turn or lift the pen.|{n} 番の線が余分。回るか鉛筆を上げよう。|{n}번 선이 남아요. 돌거나 펜을 들어요.|Trait en trop au nº {n}. Tourne ou lève le crayon.|Strich bei Nr. {n} zu viel. Drehen oder Stift heben.|Sobra un trazo en {n}. Gira o sube el lápiz.|Traço extra em {n}. Vire ou erga o lápis.
color|第 {n} 条颜色不对，按标记换色。|Wrong ink at #{n}. Match the marker.|{n} 番の色を記号に合わせよう。|{n}번 색을 표시와 맞추세요.|Mauvaise couleur au nº {n}. Suis le symbole.|Bei Nr. {n} die Farbe ans Symbol anpassen.|Color incorrecto en {n}. Mira la forma.|Cor errada em {n}. Veja a forma.
missing|还有虚线没画完，继续加指令。|Some dotted lines remain. Add commands.|点線が残ってる。命令を追加しよう。|점선이 남았어요. 명령을 더 넣어요.|Il reste des pointillés. Ajoute des ordres.|Es fehlen noch Linien. Ergänze Befehle.|Quedan puntos. Añade más órdenes.|Faltam linhas. Adicione comandos.
empty|先用前进画一笔。|Use Forward to draw a stroke.|まず「進む」で描こう。|먼저 전진으로 그리세요.|Avance pour tracer un trait.|Mit „Vor“ einen Strich zeichnen.|Usa Avanza para dibujar.|Use Avançar para desenhar.
budget|超出执行上限，请减少循环。|Step limit reached. Shorten loops.|実行上限です。反復を減らそう。|실행 한도예요. 반복을 줄이세요.|Limite atteinte. Réduis les boucles.|Schrittgrenze erreicht. Schleifen kürzen.|Límite alcanzado. Reduce los bucles.|Limite atingido. Reduza os laços.
full|指令栏已满，请先缩短程序。|Program full. Shorten it first.|命令がいっぱい。短くしよう。|명령이 가득 찼어요. 줄여 보세요.|Programme plein. Raccourcis-le.|Programm voll. Bitte kürzen.|Programa lleno. Acórtalo.|Programa cheio. Encurte-o.
syntax|检查指令组。|Check the blocks.|グループを確認。|묶음을 확인하세요.|Vérifie les blocs.|Blöcke prüfen.|Comprueba los bloques.|Confira os blocos.
move|三角指向前方。每次前进一格，转弯为原地旋转 90°。描完虚线，别多画，再点运行。|The triangle points ahead. Move one dot or turn 90° in place. Trace every line with no extras, then Run.|三角が進む向き。1マス進むか90°回転。点線だけを全部なぞり実行。|삼각형은 앞을 가리켜요. 한 칸 전진하거나 90° 회전해요. 점선만 모두 그린 뒤 실행하세요.|Le triangle indique le sens. Avance d’un point ou tourne de 90°. Trace tous les traits sans en ajouter, puis lance.|Das Dreieck zeigt nach vorn. Gehe ein Feld oder drehe um 90°. Zeichne genau die Punktlinien nach und drücke Start.|El triángulo indica el rumbo. Avanza un punto o gira 90°. Traza todas las líneas sin añadir otras y pulsa Iniciar.|O triângulo indica a direção. Avance um ponto ou gire 90°. Cubra todas as linhas sem extras e toque em Iniciar.
pen|起步已落笔。空心圆表示抬笔移动。|Start with the pen down. An empty ring means pen up.|最初は下ろした状態。白丸は鉛筆が上。|처음에는 펜이 내려가요. 빈 원은 펜을 든 표시예요.|Le crayon est posé au départ. Un anneau vide indique qu’il est levé.|Der Stift ist anfangs unten. Ein leerer Kreis bedeutet Stift oben.|Empiezas con el lápiz abajo. Un aro indica que está levantado.|O lápis inicia abaixado. O círculo vazio indica lápis erguido.
paint|圆、三角、方块标出颜色。重描时以最后一笔为准。|Circle, triangle and square mark the inks. The last stroke wins.|丸・三角・四角で色を表示。最後の色が残るよ。|원, 삼각형, 사각형이 색을 나타내요. 마지막 색이 남아요.|Les couleurs ont chacune une forme. Seul le dernier trait compte.|Kreis, Dreieck und Quadrat zeigen die Farben. Der letzte Strich zählt.|Círculo, triángulo y cuadrado marcan los colores. Cuenta el último trazo.|Círculo, triângulo e quadrado marcam as cores. Vale o último traço.
loops|次数与结束符之间的指令会重复执行。点结束符在组内追加，点 ＋ 在末尾追加。|Commands before the matching end repeat. Tap the end bracket to add inside, or + to append outside.|終了記号まで反復。終了記号で中に、＋で末尾に追加。|닫는 기호까지 반복해요. 닫는 기호로 안에, ＋로 맨 끝에 추가해요.|Le bloc se répète jusqu’au crochet. Touche le crochet pour ajouter dedans, + pour la fin.|Bis zur Endklammer wiederholen. Auf die Klammer tippen, um innen einzufügen, + fürs Ende.|Se repite hasta el cierre. Pulsa el cierre para añadir dentro o + para ir al final.|Repete até o fechamento. Toque nele para inserir dentro ou em + para ir ao fim.
star|执行到星星指令时，脚下有星才进入组内。|At this command, enter the block only if standing on a star.|この命令の時、星の上なら中を実行。|이 명령에서 별 위에 있을 때만 실행해요.|Exécute le bloc seulement si le robot est sur une étoile.|Nur wenn der Roboter auf einem Stern steht, wird der Block ausgeführt.|Solo entra en el bloque si el robot está en una estrella.|Só entra no bloco se o robô estiver sobre uma estrela.
mirror|画完组内第一遍，机器人恢复进入时的状态，保留笔迹，互换左右再画一次。|After one pass, reset both robots to their entry states, keep the drawing and repeat with left and right swapped.|一度描いたら線を残し、ロボットを開始時の状態に戻して左右を逆に反復。|한 번 그린 뒤 그림을 남기고 로봇을 시작 상태로 되돌려 좌우를 바꿔 반복해요.|Après un passage, garde les traits, rétablis les robots à l’entrée du bloc et répète en inversant droite et gauche.|Nach einem Durchlauf bleiben die Linien. Beide Roboter kehren zum Blockanfang zurück und tauschen beim Wiederholen links und rechts.|Tras una pasada, conserva el dibujo y vuelve al estado inicial del bloque. Repite con izquierda y derecha invertidas.|Após uma passada, mantenha o desenho, restaure os robôs ao início do bloco e repita invertendo esquerda e direita.
swap|换机后由另一个机器人接力，位置、方向、笔色和抬落状态独立。|Switch control. Each robot remembers position, heading, ink and pen height.|操作するロボットを交代。位置・向き・色・ペン上下はそれぞれで記憶。|조종을 바꿔요. 위치, 방향, 색, 펜 높이는 각자 기억해요.|Change de robot. Chaque robot garde sa position, son sens, sa couleur et son crayon levé ou posé.|Roboter wechseln. Jeder behält Position, Richtung, Farbe und Stifthöhe.|Cambia de robot. Cada uno recuerda su posición, rumbo, color y altura del lápiz.|Troque de robô. Cada um lembra posição, direção, cor e altura do lápis.
edit|点一条指令，在它前面插入。退格删除选中指令，在 ＋ 处删除上一条。删除组头保留内容。|Tap a command to insert before it. Delete removes it, or the last command at +. Removing a block header keeps its contents.|選んだ命令の前に挿入。削除は選択中か＋の直前。グループの先頭を消しても中身は残るよ。|선택한 명령 앞에 추가해요. 삭제는 선택 항목 또는 ＋ 앞을 지워요. 묶음 머리를 지워도 내용은 남아요.|Insère avant l’ordre touché. Efface la sélection ou, sur +, le dernier ordre. Enlever le début d’un bloc garde son contenu.|Vor dem angetippten Befehl einfügen. Löschen entfernt ihn, bei + den letzten. Entfernst du den Blockkopf, bleibt der Inhalt.|Inserta antes de la orden seleccionada. Borra la selección o la última en +. Si quitas la cabecera del bloque, conservas el contenido.|Insira antes do comando selecionado. Apague a seleção ou o último em +. Remover o cabeçalho mantém o conteúdo.
medal|✓ 画对即可过关。★ 指令数不超过参考值。结束符不计，参考解未必最短。|✓ Any exact drawing passes. ★ Match or beat the reference length. End brackets are free. Shorter solutions may exist.|✓ 絵が合えば成功。★ 目安以下の命令数。終了記号は無料。目安は最短とは限りません。|✓ 그림이 맞으면 통과. ★ 기준 이하로 달성. 닫는 기호 제외. 더 짧은 답도 있어요.|✓ Tout dessin exact est accepté. ★ Atteins la cible ou fais mieux. Les crochets de fin sont gratuits. Il peut exister plus court.|✓ Jedes genaue Bild zählt. ★ Ziel erreichen oder unterbieten. Endklammern zählen nicht. Kürzere Lösungen sind möglich.|✓ Vale todo dibujo exacto. ★ Iguala o mejora la meta. Los cierres no cuentan. Puede haber soluciones más cortas.|✓ Qualquer desenho exato vale. ★ Iguale ou supere a meta. Fechamentos não contam. Pode haver soluções mais curtas.
limit|最多 120 个符号，展开后最多执行 512 步。|Up to 120 symbols and 512 execution steps.|記号120個、実行512ステップまで。|기호 120개, 실행 512단계까지 가능해요.|120 symboles et 512 étapes au maximum.|Höchstens 120 Zeichen und 512 Ausführungsschritte.|Máximo de 120 símbolos y 512 pasos.|Máximo de 120 símbolos e 512 passos.`.split('\n').map(row=>row.split('|'));
  const dictionaries={};
  locales.forEach((locale,i)=>{
    dictionaries[locale]=Object.fromEntries(rows.map(row=>[row[0],row[i+1]]));
  });
  BooplandI18n.register('clockwork-painter',dictionaries);
})();
