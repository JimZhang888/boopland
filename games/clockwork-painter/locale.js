(() => {
  const rows=`title|发条小画家|Clockwork Painter|ぜんまい画家|태엽 화가|Peintre à ressort|Aufziehmaler|Pintor de cuerda|Pintor de corda
levels|画册|Sketchbook|スケッチ帳|스케치북|Carnet|Skizzenbuch|Cuaderno|Caderno
help|玩法|How to draw|遊び方|그리는 법|Mode d’emploi|Anleitung|Cómo dibujar|Como desenhar
tip|提示|Hint|ヒント|힌트|Indice|Tipp|Pista|Dica
undo|后退一步，撤销上次编辑|Undo last edit|直前の編集を取り消す|마지막 편집 취소|Annuler la dernière modification|Letzte Änderung rückgängig machen|Deshacer el último cambio|Desfazer a última edição
undoBtn|后退|Undo|元に戻す|실행 취소|Annuler|Rückgängig|Deshacer|Desfazer
eraseBtn|删除|Delete|削除|삭제|Effacer|Löschen|Borrar|Apagar
clearBtn|清空|Clear all|全消去|전체 삭제|Tout vider|Leeren|Vaciar|Limpar
resetBtn|回起点|Rewind|最初へ|처음|Début|Startpunkt|Inicio|Início
clear|清空指令|Clear program|すべて消す|모두 지우기|Tout effacer|Alles leeren|Borrar todo|Limpar tudo
erase|删除指令|Delete command|命令を削除|명령 삭제|Effacer une instruction|Befehl löschen|Borrar orden|Apagar comando
reset|回到起点|Rewind|最初に戻る|처음으로|Revenir au début|Zum Start|Volver al inicio|Voltar ao início
step|单步|Step|一歩|한 단계|Un pas|Schritt|Paso|Passo
play|运行|Run|実行|실행|Lancer|Start|Iniciar|Iniciar
pause|暂停|Pause|一時停止|일시정지|Pause|Pause|Pausa|Pausa
speed|速度|Speed|速さ|속도|Vitesse|Tempo|Velocidad|Velocidade
speedBtn|{n} 倍速|{n}×|{n} 倍速|{n}배속|{n}×|{n}×|{n}×|{n}×
R|右转|Right|右向き|우회전|Droite|Rechts|Derecha|Direita
L|左转|Left|左向き|좌회전|Gauche|Links|Izquierda|Esquerda
F|前进|Forward|進む|전진|Avancer|Vor|Avanza|Avançar
append|在末尾添加|Append|末尾に追加|끝에 추가|Ajouter à la fin|Am Ende anfügen|Añadir al final|Adicionar ao fim
close|返回|Back|戻る|돌아가기|Retour|Zurück|Volver|Voltar
canvas|在点阵纸上描虚线|Trace the dotted lines|点線をなぞろう|점선을 따라 그리세요|Suis les pointillés|Zeichne die Punktlinien nach|Repasa las líneas de puntos|Cubra as linhas pontilhadas
count|{n} 条指令|{n} cmds|命令 {n}|명령 {n}개|{n} instr.|Befehle {n}|{n} órd.|{n} cmd.
won|画好啦！|Picture complete!|完成！|그림 완성!|Dessin réussi !|Bild fertig!|¡Dibujo listo!|Desenho pronto!
next|下一关|Next|次へ|다음|Suite|Weiter|Siguiente|Próxima
sample|一种画法|One solution|描き方の一例|한 가지 예시|Une solution|Ein Lösungsweg|Una solución|Uma solução
volatile|无法本地保存，离开后进度可能丢失。|Storage unavailable. Progress may be lost.|保存できません。終了すると記録が消える場合があります。|저장할 수 없어 기록이 사라질 수 있어요.|Stockage indisponible. Progression non garantie.|Speichern nicht möglich. Fortschritt kann verloren gehen.|No se puede guardar. Puedes perder el progreso.|Não foi possível salvar. Você pode perder o progresso.
full|纸带已满。先点要改的格子，再点新指令。|Strip full. Pick a slot, then a new command.|空きがないよ。枠を選び、新しい命令を押そう。|빈칸이 없어요. 바꿀 칸과 새 명령을 차례로 눌러요.|Ruban plein. Choisis une case puis un nouvel ordre.|Band voll. Wähle ein Feld und dann einen neuen Befehl.|Cinta llena. Elige una casilla y luego otra orden.|Fita cheia. Escolha um espaço e depois outro comando.
book|机关画册|Clockwork book|からくり画集|태엽 화첩|Carnet mécanique|Uhrwerkbuch|Cuaderno mecánico|Álbum mecânico
zoom|放大或缩小画纸|Zoom sheet in or out|用紙の拡大・縮小|그림 확대 또는 축소|Agrandir ou réduire|Blatt vergrößern oder verkleinern|Ampliar o reducir|Ampliar ou reduzir
oneFix|换掉第 {n} 格就能画完，试试别的指令。|Just change slot {n}. Try another command.|{n} 番目だけ変えれば完成。別の命令を試そう。|{n}번 칸만 바꾸면 돼요. 다른 명령을 시도해요.|Il suffit de changer la case {n}. Essaie un autre ordre.|Ändere nur Feld {n}. Probiere einen anderen Befehl.|Solo cambia la casilla {n}. Prueba otra orden.|Basta trocar o espaço {n}. Tente outro comando.
roundFix|走法对了，调一调循环次数。|The strip works. Adjust the repeat count.|命令は合っているよ。回数を調整しよう。|명령은 맞아요. 반복 횟수를 조절해요.|Le ruban est bon. Ajuste le nombre de tours.|Das Band stimmt. Ändere die Rundenzahl.|La cinta está bien. Ajusta las vueltas.|A fita está certa. Ajuste as voltas.
strip|指令纸带|Command strip|命令テープ|명령 테이프|Ruban|Befehlsband|Cinta de órdenes|Fita de comandos
slot|第 {n} 格|Slot {n}|{n} 番目|{n}번 칸|Case {n}|Feld {n}|Casilla {n}|Espaço {n}
loop|整条循环 {n} 次|Repeat {n}×|くり返し {n} 回|전체 반복 {n}회|Répéter {n}×|Wiederholen {n}×|Repetir {n}×|Repetir {n}×
loopLive|第 {i} / {n} 轮|Round {i} / {n}|{i} / {n} 回目|{i} / {n}회|Tour {i} / {n}|Runde {i} / {n}|Vuelta {i} / {n}|Volta {i} / {n}
less|少一轮|One less round|1 回減らす|한 번 줄이기|Un tour de moins|Eine Runde weniger|Una vuelta menos|Uma volta a menos
more|多一轮|One more round|1 回増やす|한 번 늘리기|Un tour de plus|Eine Runde mehr|Una vuelta más|Uma volta a mais
par|{n} 格内得金星|Gold in {n} slots|{n} 枠以内で金星|{n}칸 이내 금별|Or en {n} cases|Gold mit {n} Feldern|Oro en {n} casillas|Ouro em {n} espaços
basic|沿虚线画，每次前进一格。左转、右转只改变朝向。|Trace the dashes. Move one dot at a time. Turns only change direction.|点線をなぞろう。前進は1マス、左右の回転はその場で。|한 칸씩 점선을 그려요. 회전은 제자리에서 해요.|Suis les pointillés, un pas à la fois. Tourne sur place.|Zeichne die gestrichelten Linien nach. Gehe je einen Punkt weiter. Drehe auf der Stelle.|Sigue los trazos de punto en punto. Gira sin avanzar.|Siga o pontilhado de ponto em ponto. Vire sem avançar.
edit|点空格添加，点已有指令再选新指令替换。整条重复运行，空格跳过。|Tap a blank to add, or pick a command to replace it. The whole strip repeats. Blanks are skipped.|空き枠に追加。命令を選んで差し替え。空欄を飛ばして全体を反復。|빈칸에 추가하거나 명령을 골라 바꿔요. 빈칸을 건너뛰며 전체를 반복해요.|Touche une case vide pour ajouter ou un ordre pour le remplacer. Le ruban se répète sans les cases vides.|Tippe zum Einfügen auf ein freies Feld oder ersetze einen Befehl. Das Band überspringt leere Felder.|Toca un hueco para añadir o una orden para cambiarla. Se repite la cinta sin los huecos.|Toque para adicionar ou substituir. A fita se repete pulando os espaços vazios.
rules|同一条纸带要画完所有图。允许沿同色线折返，走错的图会停在第一处错笔。|One strip must finish every sheet. Retracing the same color is allowed. Each sheet stops at its first wrong stroke.|同じテープで全て描こう。同じ色なら重ね描きできる。失敗した絵はそこで停止。|테이프 하나로 모든 그림을 완성해요. 같은 색은 덧그려도 돼요. 틀린 그림만 멈춰요.|Un seul ruban pour tous les dessins. On peut repasser sur la même couleur. Chaque feuille s’arrête à sa première erreur.|Ein Band für alle Bilder. Dieselbe Farbe darfst du nachziehen. Jedes Blatt stoppt beim ersten Fehler.|Una cinta para todos los dibujos. Puedes repasar el mismo color. Cada hoja se detiene al primer error.|Uma fita para todos os desenhos. Pode refazer a mesma cor. Cada folha para no primeiro erro.
sound|音效|Sound|効果音|효과음|Son|Ton|Sonido|Som
C|换色|Swap ink|色替え|색 전환|Changer|Farbwechsel|Cambiar|Trocar cor
l|星上左转|Star left|星で左|별에서 왼쪽|Étoile gauche|Stern links|Estrella izq.|Estrela esq.
r|星上右转|Star right|星で右|별에서 오른쪽|Étoile droite|Stern rechts|Estrella der.|Estrela dir.
stray|这一步走偏了，检查之前的转弯。|Off the line. Check earlier turns.|線を外れたよ。前の回転を確認しよう。|선을 벗어났어요. 앞의 회전을 확인해요.|Hors du tracé. Vérifie les virages précédents.|Neben der Linie. Prüfe frühere Drehungen.|Te desviaste. Revisa los giros anteriores.|Fora da linha. Confira as curvas anteriores.
tint|笔色不对，检查换色时机。|Wrong ink. Check when you swap colors.|色が違うよ。色替えのタイミングを確認。|색이 달라요. 전환 시점을 확인해요.|Mauvaise couleur. Vérifie quand tu changes.|Falsche Farbe. Wann wechselst du sie?|Color incorrecto. Revisa cuándo cambias.|Cor errada. Confira quando trocar.
short|还有虚线，检查指令和循环次数。|Some dashes remain. Check the strip and repeats.|点線が残っているよ。命令と回数を確認。|점선이 남았어요. 명령과 반복 횟수를 확인해요.|Il reste des pointillés. Vérifie le ruban et les tours.|Noch Lücken. Prüfe Band und Rundenzahl.|Quedan trazos. Revisa la cinta y las vueltas.|Ainda há traços. Confira a fita e as voltas.
replace|选一个新指令替换第 {n} 格。|Pick a new command for slot {n}.|{n} 番目の命令を選び直そう。|{n}번 칸에 넣을 명령을 골라요.|Choisis un ordre pour la case {n}.|Neuer Befehl für Feld {n}.|Elige una orden para la casilla {n}.|Escolha um comando para o espaço {n}.
again|再画一次|Replay|もう一度|다시 그리기|Rejouer|Nochmal|Repetir|Repetir
finish|整本画册完成啦！|Sketchbook complete!|全ページ完成！|화첩 완성!|Carnet terminé !|Buch fertig!|¡Cuaderno completo!|Álbum completo!
reveal|再看一格|Reveal one slot|次の1枠|한 칸 보기|Une case de plus|Ein Feld zeigen|Ver una más|Ver mais um
n0|第一张邮票|First stamp|最初の切手|첫 우표|Premier timbre|Erste Marke|Primer sello|Primeiro selo
n1|云朵阶梯|Cloud steps|雲の階段|구름 계단|Escalier céleste|Wolkentreppe|Escalera al cielo|Escada de nuvens
n2|反向齿轮|Counterturn|逆回転|반대 회전|Sens inverse|Gegenlauf|Giro inverso|Giro inverso
n3|穿过纸门|Paper portals|紙の扉|종이 문|Portes de papier|Papiertore|Portales de papel|Portais de papel
n4|双色画框|Two-tone frame|二色の額|두 색 액자|Cadre bicolore|Zweifarbiger Rahmen|Marco bicolor|Moldura bicolor
n5|一笔三画|Three in sync|一度に三枚|한 번에 세 장|Trois en un|Drei auf einmal|Tres a la vez|Três de uma vez
n6|星星岔路|Star forks|星の分かれ道|별 갈림길|Chemins étoilés|Sternenwege|Rutas estelares|Rotas estelares
n7|齿轮花|Gear flower|歯車の花|톱니 꽃|Fleur mécanique|Zahnradblüte|Flor de engranajes|Flor mecânica
n8|跳色魔术|Color leap|色のジャンプ|색의 도약|Saut de couleur|Farbsprung|Salto de color|Salto de cor
n9|风车转起来|Pinwheel|風車|바람개비|Moulin à vent|Windrad|Molinillo|Catavento
n10|双色星轨|Star trails|二色の星跡|두 색 별길|Pistes bicolores|Sternenspuren|Estelas bicolor|Trilhas bicolores
n11|发条大合奏|Grand finale|大合奏|태엽 합주|Grand final|Großes Finale|Gran final|Grande final
glide|滑行 {n} 格|Glide {n} steps|{n}マス滑る|{n}칸 활주|Glisse de {n} cases|{n} Felder gleiten|Desliza {n} pasos|Deslize {n} casas
skip|跳过|Skipped|スキップ|건너뜀|Passé|Übersprungen|Se omite|Pulou
S|换笔|Swap pens|ペン交代|펜 교대|Relais|Stiftwahl|Relevo|Revezar
pool|踩到双色墨滴会自动换色，下一笔用新颜色。|A drop swaps ink for the next stroke.|しずくに着くと、次の線から色が変わるよ。|물방울에 닿으면 다음 선부터 색이 바뀌어요.|La goutte change la couleur du trait suivant.|Am Tropfen wechselt die Farbe für den nächsten Strich.|La gota cambia el color del siguiente trazo.|A gota muda a cor do próximo traço.
flip|遇到回头箭头就掉头 180°，可以沿原线返回。|A U-turn gear turns you 180°. Retrace the line.|U字の歯車で180°回って、線を戻れるよ。|U자 톱니에서 180° 돌아온 길을 되짚어요.|La flèche en U te retourne à 180°. Repasse sur la ligne.|Der U-Pfeil dreht dich um 180°. Fahre die Linie zurück.|La flecha en U gira 180°. Puedes volver por la línea.|A seta em U gira 180°. Pode voltar pela linha.
ice|踩到冰晶会一直滑到下一个没有冰的点。|Glide over ice to the first dot without ice.|氷の上は滑って、氷のない点で止まるよ。|얼음이 없는 점까지 미끄러져요.|Glisse jusqu’au premier point sans glace.|Gleite bis zum ersten Punkt ohne Eis.|Deslízate hasta el primer punto sin hielo.|Deslize até o primeiro ponto sem gelo.
mirror|画右半边，左边自动映出。影子不触发机关。|Draw on the right. The reflection ignores mechanisms.|右に描くと左にも映るよ。仕掛けは本物のペンだけに効くよ。|오른쪽을 그리면 왼쪽에 비쳐요. 진짜 펜만 장치를 켜요.|Dessine à droite. Le reflet ignore les mécanismes.|Zeichne rechts. Das Spiegelbild löst nichts aus.|Dibuja a la derecha. El reflejo no activa mecanismos.|Desenhe à direita. O reflexo não ativa mecanismos.
relay|实心标记是当前画笔。点「换笔」交给另一支。|The solid badge marks the active pen. Swap to the other.|塗りつぶした印が今のペン。「ペン交代」で切り替えよう。|채운 표시가 현재 펜이에요. 펜을 교대해 보세요.|Le rond plein indique le crayon actif. Passe le relais.|Der volle Kreis zeigt den aktiven Stift. Wechsle ihn.|El círculo lleno indica el lápiz activo. Dale el relevo.|O círculo cheio indica o lápis ativo. Alterne os lápis.
w0|纸上启程|First sketches|紙の旅立ち|종이 위 첫걸음|Premiers traits|Erste Striche|Primeros trazos|Primeiros traços
w1|彩墨工坊|Ink workshop|インク工房|잉크 공방|Atelier des encres|Tintenwerkstatt|Taller de tinta|Ateliê de tintas
w2|齿轮小镇|Gear town|歯車の町|톱니 마을|Ville des rouages|Zahnradstadt|Villa Engranaje|Vila das engrenagens
w3|冰晶湖|Crystal lake|氷晶の湖|얼음 호수|Lac de cristal|Kristallsee|Lago de cristal|Lago de cristal
w4|镜子森林|Mirror woods|鏡の森|거울 숲|Bois des miroirs|Spiegelwald|Bosque de espejos|Bosque de espelhos
w5|星星剧场|Star theater|星の劇場|별빛 극장|Théâtre des étoiles|Sternentheater|Teatro estelar|Teatro das estrelas
w6|双笔画室|Duet studio|ふたりのアトリエ|두 펜의 화실|Atelier en duo|Duo-Atelier|Estudio a dúo|Ateliê em dupla
w7|发条奇迹|Clockwork wonders|ぜんまいの奇跡|태엽의 기적|Merveilles à ressort|Uhrwerkwunder|Magia de cuerda|Magia de corda
n12|双轮小径|Twin gears|ふたつの歯車|쌍둥이 톱니|Deux roues|Doppelrad|Dos ruedas|Duas rodas
n13|星门远足|Star portal|星の門|별의 문|Porte stellaire|Sternentor|Portal estelar|Portal estelar
n14|亮灯小屋|Little cottage|灯りの家|불 켜진 집|Maisonnette|Häuschen|Casita|Casinha
n15|第一滴墨|First drop|最初のしずく|첫 방울|Une goutte|Erster Tropfen|Primera gota|Primeira gota
n16|两滴墨水|Two drops|ふたしずく|두 방울|Deux gouttes|Zwei Tropfen|Dos gotas|Duas gotas
n17|染色齿轮|Ink wheel|色の歯車|잉크 톱니|Roue encrée|Farbrad|Rueda de tinta|Roda de tinta
n18|换色弯道|Color turn|色のカーブ|색깔 굽이|Virage coloré|Farbkurve|Giro de color|Curva colorida
n19|松绿缎带|Jade ribbon|翡翠のリボン|비취 리본|Ruban de jade|Jadeband|Cinta de jade|Fita de jade
n20|门外一滴|Portal drop|門のしずく|문 앞의 잉크|Goutte au seuil|Tintentor|Gota y portal|Gota e portal
n21|调色盘|Palette|パレット|팔레트|Palette|Palette|Paleta|Paleta
n22|墨水星|Ink star|インクの星|잉크 별|Étoile d’encre|Tintenstern|Estrella de tinta|Estrela de tinta
n23|星轮印记|Star wheel|星の車輪|별 바퀴|Roue étoilée|Sternenrad|Rueda estelar|Roda estelar
n24|跳色长廊|Color hall|色の回廊|색의 회랑|Galerie colorée|Farbengang|Pasillo de color|Galeria de cores
n25|双页调色|Two palettes|ふたつのパレット|두 팔레트|Deux palettes|Zwei Paletten|Dos paletas|Duas paletas
n26|星墨对照|Twin ink stars|星とインク|잉크와 별|Étoiles jumelles|Zwillingssterne|Estrellas dobles|Estrelas duplas
n27|彩色回旋|Color swirl|色の渦|색의 소용돌이|Tourbillon|Farbwirbel|Remolino|Redemoinho
n28|穿门染色|Ink portal|インクの門|잉크 문|Porte d’encre|Farbportal|Portal de tinta|Portal de tinta
n29|彩虹热气球|Balloon|気球|열기구|Montgolfière|Ballon|Globo|Balão
n30|原路返回|Turn back|折り返し|되돌아가기|Demi-tour|Kehrtwende|Media vuelta|Meia-volta
n31|弯道掉头|Hairpin|ヘアピン|급회전|Épingle|Haarnadel|Horquilla|Curva em U
n32|铜轮巷|Brass alley|真鍮の路地|황동 골목|Rue de cuivre|Messinggasse|Calle de latón|Rua de latão
n33|回头找星|Star return|星へ戻ろう|별로 돌아가요|Retour à l’étoile|Sternenkehr|Vuelta al astro|Volta à estrela
n34|折返纸门|Return gate|帰りの門|귀환의 문|Porte retour|Rückkehrtor|Portal de vuelta|Portal de volta
n35|双色发条|Two-tone spring|双色ばね|두 색 태엽|Ressort bicolore|Bunte Feder|Muelle bicolor|Mola bicolor
n36|绕星小径|Star trail|星の小道|별 오솔길|Sentier étoilé|Sternenweg|Senda estelar|Trilha estelar
n37|染坊来信|Ink letter|染め屋の手紙|잉크 편지|Lettre à l’encre|Tintenbrief|Carta de tinta|Carta de tinta
n38|星门折返|Star crossing|星の渡り|별 건널목|Passage étoilé|Sternpass|Cruce estelar|Travessia
n39|双重掉头|Two U-turns|二度の折り返し|두 번의 반환|Deux demi-tours|Doppelwende|Doble vuelta|Volta dupla
n40|邮差捷径|Shortcut|近道|지름길|Raccourci|Abkürzung|Atajo|Atalho
n41|绕城一圈|Town circuit|町めぐり|마을 한 바퀴|Tour de ville|Stadtrunde|Por la villa|Pela vila
n42|双轮摆钟|Pendulums|ふりこ|진자|Pendules|Pendel|Péndulos|Pêndulos
n43|对拍|Tick-tock|チクタク|똑딱|Tic-tac|Ticktack|Tictac|Tique-taque
n44|小镇钟楼|Clock tower|時計塔|시계탑|Tour de l’horloge|Uhrturm|Torre del reloj|Torre do relógio
n45|初次滑行|First glide|初すべり|첫 활주|Première glisse|Eisgleiten|Al hielo|No gelo
n46|两段冰路|Ice tracks|氷の道|얼음 길|Pistes de glace|Eisspuren|Pistas de hielo|Pistas de gelo
n47|冰上陀螺|Ice spinner|氷のこま|얼음 팽이|Toupie de glace|Eiskreisel|Peonza de hielo|Pião de gelo
n48|绿墨冰河|Jade river|翡翠の川|비취 강|Rivière de jade|Jadefluss|Río de jade|Rio de jade
n49|旋转冰桥|Ice bridge|氷の橋|얼음 다리|Pont de glace|Eisbrücke|Puente helado|Ponte de gelo
n50|冰洞星光|Ice cave|氷の洞窟|얼음 동굴|Grotte de glace|Eishöhle|Cueva de hielo|Gruta de gelo
n51|冰上掉头|Ice return|氷の折り返し|빙판 반환|Retour sur glace|Eiswende|Giro en hielo|Volta no gelo
n52|珊瑚冰川|Coral glacier|珊瑚の氷河|산호 빙하|Glacier corail|Koralleneis|Glaciar coral|Geleira coral
n53|追星滑道|Star slide|星のすべり台|별 미끄럼틀|Glissade étoilée|Sternenrutsche|Pista estelar|Rampa estelar
n54|折返冰道|Frozen bend|凍ったカーブ|얼어붙은 굽이|Virage gelé|Eiskurve|Curva helada|Curva gelada
n55|雪地隧道|Snow tunnel|雪のトンネル|눈 터널|Tunnel de neige|Schneetunnel|Túnel de nieve|Túnel de neve
n56|双人滑|Skating pair|ペアスケート|짝 스케이트|Patinage en duo|Paarlauf|En pareja|Em dupla
n57|竞速冰场|Ice race|氷上レース|빙상 경주|Course sur glace|Eisrennen|Carrera en hielo|Corrida no gelo
n58|极光之舞|Aurora|オーロラ|오로라|Aurore|Polarlicht|Aurora|Aurora
n59|冰晶雪花|Snow crystal|雪の結晶|눈 결정|Flocon|Schneekristall|Copo de nieve|Floco de neve
n60|镜中画框|Twin frames|鏡の額縁|거울 액자|Cadres jumeaux|Doppelrahmen|Marcos dobles|Molduras duplas
n61|镜里转角|Mirror turn|鏡の角|거울 모퉁이|Virage miroir|Spiegelkurve|Giro espejo|Curva refletida
n62|双色倒影|Twin tones|二色の影|두 색 그림자|Deux reflets|Zwei Farben|Dos reflejos|Dois reflexos
n63|墨池倒影|Ink pond|インクの池|잉크 연못|Mare d’encre|Tintenteich|Estanque|Lagoa de tinta
n64|冰镜|Ice mirror|氷の鏡|얼음 거울|Miroir de glace|Eisspiegel|Espejo helado|Espelho de gelo
n65|穿镜而过|Through glass|鏡の向こう|거울 너머|De l’autre côté|Hinterm Glas|Tras el espejo|Além do espelho
n66|林间星轮|Forest stars|森の星|숲의 별|Astres des bois|Waldsterne|Astros del bosque|Estrelas da mata
n67|冰面回声|Ice echo|氷のこだま|얼음 메아리|Écho de glace|Eisecho|Eco helado|Eco gelado
n68|镜湖星影|Star lake|星の湖|별 호수|Lac étoilé|Sternensee|Lago estelar|Lago estelar
n69|玻璃彩绘|Stained glass|色ガラス|색유리|Vitrail|Buntglas|Vidriera|Vitral
n70|镜中迷宫|Mirror maze|鏡の迷路|거울 미로|Labyrinthe|Spiegellabyrinth|Laberinto|Labirinto
n71|彩墨霜花|Frost flower|霜の花|서리꽃|Fleur de givre|Eisblume|Flor de hielo|Flor de gelo
n72|双镜星光|Twin mirrors|双子の鏡|쌍둥이 거울|Deux miroirs|Doppelspiegel|Dos espejos|Dois espelhos
n73|冰轮倒影|Ice wheels|氷の車輪|얼음 바퀴|Roues de glace|Eisräder|Ruedas de hielo|Rodas de gelo
n74|蝴蝶振翅|Butterfly|羽ばたく蝶|나비|Papillon|Falter|Mariposa|Borboleta
n75|两张舞台|Two stages|ふたつの舞台|두 무대|Deux scènes|Zwei Bühnen|Dos escenarios|Dois palcos
n76|错拍|Offbeat|裏拍|엇박자|Contretemps|Gegentakt|Contratiempo|Contratempo
n77|换景|Scene change|場面転換|장면 전환|Changement|Szenenwechsel|Cambio de escena|Troca de cena
n78|三重奏|Trio|三重奏|삼중주|Trio|Trio|Trío|Trio
n79|舞台灯光|Footlights|舞台灯|각광|Rampe|Rampenlicht|Candilejas|Ribalta
n80|冰上圆舞曲|Ice waltz|氷のワルツ|얼음 왈츠|Valse sur glace|Eiswalzer|Vals en hielo|Valsa no gelo
n81|镜中双舞|Mirror duet|鏡の二重奏|거울 이중주|Duo miroir|Spiegelduett|Dúo reflejado|Dueto refletido
n82|转台|Turntable|回り舞台|회전 무대|Scène tournante|Drehbühne|Plataforma|Palco giratório
n83|三幕戏|Three acts|三幕劇|삼 막극|Trois actes|Drei Akte|Tres actos|Três atos
n84|节拍器|Metronome|メトロノーム|메트로놈|Métronome|Metronom|Metrónomo|Metrônomo
n85|光影戏|Shadow play|影絵|그림자극|Théâtre d’ombres|Schattenspiel|Sombras|Sombras
n86|星光巡演|Star tour|星の巡業|별빛 순회|Tournée|Sternentour|Gira estelar|Turnê estelar
n87|幕后通道|Backstage|舞台裏|무대 뒤|Coulisses|Hinterbühne|Bastidores|Bastidores
n88|谢幕合奏|Curtain call|カーテンコール|커튼콜|Rappel|Schlussapplaus|Ovación|Aplausos
n89|星光城堡|Star castle|星の城|별빛 성|Château étoilé|Sternenburg|Castillo estelar|Castelo estelar
n90|第一次接力|First relay|初めての交代|첫 교대|Premier relais|Erste Staffel|Primer relevo|Primeiro revezamento
n91|齿轮搭档|Gear partners|歯車の相棒|톱니 짝꿍|Roues en duo|Zahnradduo|Ruedas amigas|Rodas amigas
n92|交错转弯|Taking turns|交代で回ろう|교대 회전|À tour de rôle|Abwechselnd|Por turnos|Em turnos
n93|蘸墨接力|Ink relay|インクのリレー|잉크 릴레이|Relais d’encre|Tintenstaffel|Relevo de tinta|Revezar a tinta
n94|门的两边|Both sides|門の両側|문 양쪽|Deux côtés|Beide Seiten|Ambos lados|Dois lados
n95|冰上接力|Ice relay|氷のリレー|얼음 릴레이|Relais sur glace|Eisstaffel|Relevo en hielo|Dupla no gelo
n96|星光交接|Star relay|星のリレー|별 릴레이|Relais étoilé|Sternenstaffel|Relevo estelar|Dupla estelar
n97|滑轮搭档|Skate mates|氷の仲間|스케이트 친구|Duo sur glace|Eispartner|Patinadores|Patinadores
n98|墨色交错|Ink weave|インク織り|잉크 짜기|Tissage|Tintengewebe|Tejido|Trama
n99|掉头交棒|Relay turn|折り返しリレー|반환 릴레이|Relais retour|Staffelwende|Relevo en U|Revezamento
n100|隔门传星|Star pass|星の受け渡し|별 건네기|Passe d’étoile|Sternenpass|Pasa la estrella|Passe a estrela
n101|滑向星星|Star glide|星へすべろう|별로 활주|Glisse astrale|Sternengleiten|Hacia el astro|Rumo à estrela
n102|交换颜料|Ink trade|絵の具交換|물감 교환|Troc de couleurs|Farbentausch|Intercambio|Troca de tintas
n103|双笔回旋|Duet spin|ふたりの回転|두 펜의 회전|Pirouette à deux|Doppeldrehung|Giro a dúo|Giro em dupla
n104|拼色风筝|Patchwork kite|色とりどりの凧|조각 연|Cerf-volant|Bunter Drache|Cometa|Pipa
n105|回转镜廊|Mirror hall|鏡の回廊|거울 회랑|Galerie miroir|Spiegelsaal|Galería espejo|Galeria espelhada
n106|冰湖染彩|Lake colors|湖の彩り|호수의 빛깔|Lac coloré|Bunter See|Lago de colores|Lago colorido
n107|星门急转|Sharp turn|急カーブ|급커브|Virage serré|Enge Kurve|Giro cerrado|Curva fechada
n108|四笔同绘|Four pencils|四本のペン|네 자루의 펜|Quatre crayons|Vier Stifte|Cuatro lápices|Quatro lápis
n109|彩镜迷阵|Kaleidoscope|万華鏡|만화경|Kaléidoscope|Kaleidoskop|Caleidoscopio|Caleidoscópio
n110|冰舞四重奏|Ice quartet|氷の四重奏|얼음 사중주|Quatuor sur glace|Eisquartett|Cuarteto de hielo|Quarteto de gelo
n111|换笔穿门|Portal relay|ワープリレー|문 릴레이|Relais portail|Torstaffel|Relevo y portal|Dupla no portal
n112|三面镜子|Three mirrors|三枚の鏡|세 거울|Trois miroirs|Drei Spiegel|Tres espejos|Três espelhos
n113|三路冰河|Three glaciers|三つの氷河|세 빙하|Trois glaciers|Drei Gletscher|Tres glaciares|Três geleiras
n114|双线折返|Return duet|帰り道の二重奏|귀환 이중주|Duo retour|Doppelrückweg|Dúo de vuelta|Dupla de volta
n115|纸门追星|Star chase|星を追って|별 쫓기|Chasse aux astres|Sternenjagd|Tras la estrella|Atrás da estrela
n116|三棱镜|Prism|プリズム|프리즘|Prisme|Prisma|Prisma|Prisma
n117|星夜接力|Night relay|夜のリレー|밤의 릴레이|Relais de nuit|Nachtstaffel|Relevo nocturno|Dupla noturna
n118|终场合奏|Final chorus|最後の合唱|마지막 합창|Chœur final|Schlusschor|Coro final|Coro final
n119|发条摩天轮|Ferris wheel|観覧車|관람차|Grande roue|Riesenrad|Noria|Roda-gigante
guide0|前两格已填好。点「右转」补上第 3 格。|Two steps are set. Tap Right for slot 3.|前進は2つ入っているよ。3枠目に「右向き」を押そう。|두 칸은 채워졌어요. 우회전을 눌러 3번 칸을 채워요.|Deux pas sont prêts. Touche Droite pour la case 3.|Zwei Schritte sind gesetzt. Tippe für Feld 3 auf Rechts.|Ya hay dos pasos. Pulsa Derecha para la casilla 3.|Dois passos prontos. Toque em Direita para o espaço 3.
firstSlot|第 {n} 格已选中，点「{key}」。|Slot {n} is selected. Tap {key}.|{n} 枠目を選択中。「{key}」を押そう。|{n}번 칸이 선택됐어요. {key} 버튼을 눌러요.|Case {n} sélectionnée. Touche {key}.|Feld {n} ist gewählt. Tippe auf {key}.|Casilla {n} elegida. Pulsa {key}.|Espaço {n} selecionado. Toque em {key}.
firstRounds|正方形有四条边。点「＋」把循环调到 {n} 次。|Four sides. Tap + to repeat {n}×.|四辺を描こう。＋で {n} 回にしよう。|네 변을 그리려면 ＋로 {n}회까지 올려요.|Quatre côtés. Touche + pour régler sur {n}×.|Vier Seiten. Stelle mit + auf {n}×.|Cuatro lados. Pulsa + hasta llegar a {n}×.|Quatro lados. Toque em + até {n}×.
firstRun|每轮画一条边。点「运行」画完整张邮票。|One side per round. Tap Run to draw the stamp.|1周で1辺。「実行」で切手を仕上げよう。|한 번에 한 변씩 그려요. 실행을 눌러 우표를 완성해요.|Un côté par tour. Touche Lancer pour finir le timbre.|Eine Seite pro Runde. Tippe auf Start für die Briefmarke.|Un lado por vuelta. Pulsa Ejecutar para dibujar el sello.|Um lado por volta. Toque em Iniciar para desenhar o selo.
firstTip|前进两格，右转一次。把这三条指令循环 4 次，正好画完四条边。|Move forward twice and turn right. Repeat these three commands 4 times for all four sides.|2歩前進して右へ。この3つの命令を4回繰り返して四辺を描こう。|두 칸 전진하고 오른쪽으로 돌아요. 이 세 명령을 4번 반복하면 정사각형이 돼요.|Avance deux fois et tourne à droite. Répète ces trois ordres 4 fois pour les quatre côtés.|Gehe zwei Schritte und drehe dich nach rechts. Wiederhole die drei Befehle 4-mal für die vier Seiten.|Avanza dos veces y gira a la derecha. Repite las tres órdenes 4 veces para dibujar los cuatro lados.|Avance duas vezes e vire à direita. Repita os três comandos 4 vezes para desenhar os quatro lados.
firstRestart|恢复开局|Reset strip|最初に戻す|초기화|Réinitialiser|Zurücksetzen|Restablecer|Restaurar
guide1|找出一级台阶的走法，再调循环次数。|Build one stair, then set the repeats.|1段分を作り、繰り返す回数を決めよう。|한 계단을 만들고 반복 횟수를 정해요.|Trace une marche, puis règle les tours.|Baue eine Stufe und wähle die Rundenzahl.|Dibuja un escalón y ajusta las vueltas.|Faça um degrau e ajuste as voltas.
gear|踩到齿轮，立刻沿箭头转 90°。|Gears turn you 90° on arrival.|歯車に着くと矢印の向きに90°回る。|톱니에 닿으면 화살표대로 90° 돌아요.|Un engrenage te fait tourner de 90° à l’arrivée.|Zahnräder drehen dich sofort um 90°.|El engranaje te gira 90° al llegar.|A engrenagem gira você 90° ao chegar.
gate|进蓝门，从另一扇出来，朝向不变。|Blue doors teleport you without turning.|青い扉を通ると同じ向きで別の扉に出るよ。|파란 문에 들어가면 같은 방향으로 다른 문에서 나와요.|Les portes bleues téléportent sans tourner.|Blaue Tore versetzen dich ohne Drehung.|Las puertas azules te trasladan sin girar.|As portas azuis teleportam sem girar.
ink|换色在珊瑚红 ● 和松绿 ▲ 之间切换。|Swap between coral ● and jade ▲.|赤 ● と緑 ▲ を切り替えよう。|빨강 ● 과 초록 ▲ 을 번갈아 써요.|Alterne corail ● et vert ▲.|Wechsle zwischen Koralle ● und Grün ▲.|Alterna entre coral ● y verde ▲.|Alterne entre coral ● e verde ▲.
star|带星的指令只在星上转弯，其他地方跳过。|Star turns only work on stars. Elsewhere they skip.|星付きの回転は星の上だけで有効。|별 명령은 별 위에서만 돌아요.|Les virages étoilés ne marchent que sur une étoile.|Sternbefehle drehen nur auf Sternen.|Los giros con estrella solo se activan sobre una estrella.|Giros com estrela só funcionam sobre estrelas.
sync|一条纸带要画完所有图。|Use one strip for every sheet.|1本で全部描こう。|한 줄로 모두 그려요.|Un seul ruban pour tout.|Ein Band für alle Bilder.|Una cinta para todas las hojas.|Uma fita para todas as folhas.
fix|三幅图一起画。点第 2 格，换成星星指令。|Three at once. Replace slot 2 with a star turn.|3枚同時。2枠目を星の命令に変えよう。|세 장을 한 번에. 두 번째 칸을 별 명령으로 바꿔요.|Trois à la fois. Remplace la case 2 par un virage étoilé.|Drei auf einmal. Setze einen Sternbefehl in Feld 2.|Tres a la vez. Pon un giro de estrella en la casilla 2.|Três de uma vez. Use um giro de estrela no espaço 2.
mill|让四片扇叶转起来。沿同色线可以折返。|Spin all four blades. You can retrace the same color.|4枚の羽を回そう。同じ色なら重ねて描けるよ。|네 날개를 돌려요. 같은 색은 덧그려도 돼요.|Fais tourner les quatre pales. Tu peux repasser sur la même couleur.|Drehe die vier Flügel. Gleiche Farben darfst du nachziehen.|Gira las cuatro aspas. Puedes repasar el mismo color.|Gire as quatro pás. Pode refazer a mesma cor.
repeatTip|试着找出每一轮结束时，笔尖应该朝哪边。|Which way should the pencil face after one round?|1周したときのペン先の向きを考えよう。|한 바퀴 뒤 연필의 방향을 생각해요.|Dans quel sens finit chaque tour ?|Wohin zeigt der Stift nach einer Runde?|¿Hacia dónde apunta el lápiz tras una vuelta?|Para onde aponta o lápis ao fim de uma volta?
starTip|比较各张纸的第一处分岔。哪种转弯需要星星？|Compare the first fork on each sheet. Which turn needs a star?|最初の分かれ道を比べよう。どの回転に星が必要？|첫 갈림길을 비교해요. 어떤 회전에 별이 필요할까요?|Compare les premières bifurcations. Quel virage exige une étoile ?|Vergleiche die erste Gabelung. Welche Drehung braucht einen Stern?|Compara la primera bifurcación. ¿Qué giro necesita estrella?|Compare a primeira bifurcação. Qual giro precisa de uma estrela?`;
  const langs=['zh-CN','en','ja','ko','fr','de','es','pt-BR'];
  const tables=Object.fromEntries(langs.map(l=>[l,{}]));
  for(const row of rows.split('\n')){
    const [key,...values]=row.split('|');
    if(values.length!==langs.length) throw Error('Missing locale '+key);
    langs.forEach((l,i)=>tables[l][key]=values[i]);
  }
  window.BooplandI18n?.register('clockwork-painter',tables);
})();
