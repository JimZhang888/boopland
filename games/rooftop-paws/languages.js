(() => {
  'use strict';
  // Each row is a complete message in the site's eight languages.
  const codes=['zh-CN','en','ja','ko','fr','de','es','pt-BR'];
  const dict=Object.fromEntries(codes.map(code=>[code,{}]));
  const rows = `
plan|试走|Plan|試す|미리보기|Essai|Testen|Probar|Testar
practice|换步练习|Practice|別の手を練習|다른 수 연습|S’entraîner|Üben|Practicar|Praticar
risk|漏看封路|Trap risk|封鎖の危険|봉쇄 위험|Piège|Falle|Riesgo|Risco
cancel|取消试走|Cancel preview|試し手をやめる|미리보기 취소|Annuler l’essai|Vorschau beenden|Cancelar prueba|Cancelar teste
commit|落脚|Move|決定|이동|Jouer|Ziehen|Jugar|Jogar
original|原走法|Original|元の手|원래 수|Initial|Zuvor|Original|Original
length|{n} 格|Tiles · {n}|{n} マス|{n}칸|Cases · {n}|Felder · {n}|Casillas · {n}|Casas · {n}
choose|点爪印试走|Pick a paw|足あとを選択|발자국 선택|Choisissez une patte|Pfote wählen|Elige una huella|Escolha uma pata
adjust|用数字调距离，点「落脚」才走棋|Set distance, then press Move.|数字で距離を選び、決定で移動。|거리를 고르고 이동을 누르세요.|Réglez la distance puis jouez.|Distanz wählen, dann ziehen.|Elige distancia y pulsa Jugar.|Escolha a distância e toque em Jogar.
inspect|按住看退路，松开走棋|Hold to preview, release to move.|長押しで確認、離して移動。|길게 눌러 보고 떼면 이동해요.|Maintenez pour voir, relâchez pour jouer.|Halten prüft, Loslassen zieht.|Mantén para ver, suelta para jugar.|Segure para prever, solte para jogar.
legend|● 橘猫　◆ 蓝猫　× 失去的落点|● Ginger · ◆ Blue · × Lost|● 茶トラ　◆ アオ　× 消える手|● 치즈　◆ 블루　× 막힌 곳|● Roux · ◆ Bleu · × Perdu|● Rot · ◆ Blau · × Entfällt|● Ámbar · ◆ Azul · × Perdida|● Mel · ◆ Azul · × Perdida
counts|{name}落点从 {a} 个变为 {b} 个|{name} has {b} options, previously {a}.|{name}の移動先は{a}から{b}へ。|{name}의 선택지가 {a}개에서 {b}개로 바뀌어요.|{name} passe de {a} à {b} choix.|{name} hat jetzt {b} statt {a} Ziele.|{name} pasa de {a} a {b} opciones.|{name} passa de {a} para {b} opções.
shut|{name}最后的 {n} 个落点被封住了|{name} lost all remaining moves ({n}).|{name}の残り{n}マスがふさがりました。|{name}의 마지막 선택지 {n}개가 막혔어요.|{name} a perdu ses dernières cases ({n}).|{name} hat alle letzten Ziele verloren ({n}).|{name} perdió sus últimas opciones ({n}).|{name} perdeu as últimas opções ({n}).
selfTrap|{name}上一步没给自己留退路|{name} left no escape on the previous move.|{name}は前の手で退路を失いました。|{name}의 이전 수가 퇴로를 막았어요.|{name} s’est bloqué au coup précédent.|{name} hat sich zuvor selbst eingesperrt.|{name} se encerró en el turno anterior.|{name} ficou sem saída na jogada anterior.
stranded|{name}走进死角，对手还可走 {n} 处|{name} got stuck. Rival options · {n}|{name}は行き止まり。相手は残り{n}マス。|{name}의 길은 막히고 상대는 {n}곳 가능해요.|{name} est bloqué. Autre chat · {n} choix|{name} sitzt fest. Gegner · {n} Ziele|{name} sin salida. Rival · {n} opciones|{name} sem saída. Rival · {n} opções
punished|{move}，封死剩下的 {n} 个落点|{move} blocked all {n} remaining options.|{move}で残り{n}マスがふさがります。|{move}로 남은 {n}곳이 막혀요.|{move} bloque les choix restants ({n}).|{move} sperrt die letzten {n} Ziele.|{move} bloquea las últimas {n} opciones.|{move} fecha as {n} opções restantes.
oneWay|{move} 后，{name}只能往 {dir} 走|After {move}, {name} can only go {dir}.|{move}の後、{name}は{dir}のみ。|{move} 후 {name}는 {dir}만 가능해요.|Après {move}, {name} ne peut aller que {dir}.|Nach {move} bleibt {name} nur {dir}.|Tras {move}, {name} solo puede ir {dir}.|Após {move}, {name} só pode ir {dir}.
forcedTrap|{name}最多再走 {n} 次就能封路|{name} can trap you in {n} turns.|{name}はあと{n}回以内で封鎖できます。|{name}는 {n}번 안에 길을 막을 수 있어요.|{name} peut bloquer en {n} tours.|{name} kann in {n} Zügen sperren.|{name} puede bloquear en {n} turnos.|{name} pode bloquear em {n} turnos.
reply|{move} 后，{name}还有 {n} 个落点|After {move}, {name} has {n} options.|{move}の後、{name}は残り{n}マス。|{move} 후 {name}는 {n}곳 가능해요.|Après {move}, {name} a {n} choix.|Nach {move} bleiben {name} noch {n} Ziele.|Tras {move}, {name} tiene {n} opciones.|Após {move}, {name} tem {n} opções.
planning|点「试走」或按 C、手柄 LT，选爪印后用 1–3 调整距离，再确认。复盘里也能试走，确认后才改写后续棋步。|Choose Plan, C or LT. Pick a paw, adjust with 1–3 and confirm. In replay, only confirmation replaces later moves.|「試す」か C・LT で足あとを選び、1〜3で距離を調整します。棋譜でも決定するまでは元の手が残ります。|미리보기나 C, LT를 누르고 발자국을 고르세요. 1~3으로 거리를 바꿔요. 복기 중에도 확정해야 이후 수가 바뀌어요.|Essai, C ou LT pour choisir une patte. Réglez avec 1–3. En replay, seul un coup confirmé remplace la suite.|Testen, C oder LT drücken und Pfote wählen. Mit 1–3 anpassen. Erst das Bestätigen ersetzt die folgenden Züge im Verlauf.|Usa Probar, C o LT y elige una huella. Ajusta con 1–3. En el repaso solo se sustituye la continuación al confirmar.|Use Testar, C ou LT e escolha uma pata. Ajuste com 1–3. Ao rever, só a confirmação substitui os lances seguintes.
marks|● 橘猫、◆ 蓝猫。标记表示落脚后、对手回应前双方能走到的瓦。打叉的落点会失去，头像旁是落点数的变化。|● Ginger, ◆ Blue. Marks show destinations just after landing, before a reply. Crosses show lost options. Counts beside the cats show the change.|● 茶トラ、◆ アオ。印は着地直後、相手が動く前の移動先です。×は失うマス、顔の横は移動先の数の変化です。|● 치즈, ◆ 블루. 상대가 응수하기 전의 이동 가능 칸이에요. ×는 사라질 곳, 얼굴 옆은 선택지 수의 변화예요.|● Roux, ◆ Bleu. Les marques indiquent les cases accessibles avant la réponse. Les croix montrent les pertes. Les nombres près des chats comparent les choix.|● Rot, ◆ Blau. Zeichen zeigen Ziele nach dem Zug, vor der Antwort. Kreuze markieren verlorene Ziele. Die Zahlen zeigen die Änderung.|● Ámbar, ◆ Azul. Las marcas muestran destinos tras mover y antes de la respuesta. Las cruces indican pérdidas. Los números comparan las opciones.|● Mel, ◆ Azul. As marcas mostram destinos após o lance e antes da resposta. Cruzes indicam perdas. Os números comparam as opções.
title|屋顶留一瓦|Rooftop Paws|屋根の上の一手|지붕 위 한 수|Chats sur le toit|Dachpfoten|Gatos en el tejado|Gatos no telhado
help|玩法|How to play|遊び方|게임 방법|Règles|Spielregeln|Cómo jugar|Como jogar
pause|暂停|Pause|一時停止|일시 정지|Pause|Pause|Pausa|Pausa
ai|人机对弈|Vs CPU|ひとり|컴퓨터전|Solo|Solo|Individual|Individual
duo|同屏双人|2 players|ふたり|2인 대전|À deux|Zu zweit|2 jugadores|Em dupla
puzzle|残局集|Puzzles|詰め手|끝내기|Défis|Rätsel|Retos|Desafios
board|屋顶棋盘，方向键选落点，回车确认|Roof. Use arrows to aim and Enter to move.|屋根。矢印で選び、Enterで決定。|지붕. 방향키로 고르고 Enter로 이동하세요.|Toit. Visez avec les flèches et validez avec Entrée.|Dach. Mit Pfeilen wählen, mit Enter ziehen.|Tejado. Elige con las flechas y pulsa Intro.|Telhado. Escolha com as setas e aperte Enter.
undo|悔棋|Undo|戻す|무르기|Annuler|Zurück|Deshacer|Desfazer
hint|提示|Hint|ヒント|힌트|Indice|Tipp|Pista|Dica
reset|重开|Restart|やり直す|다시 시작|Rejouer|Neustart|Reiniciar|Reiniciar
review|复盘|Replay|棋譜|복기|Revoir|Verlauf|Repasar|Rever
prev|上一步|Previous move|前の手|이전 수|Coup précédent|Voriger Zug|Jugada anterior|Lance anterior
next|下一步|Next move|次の手|다음 수|Coup suivant|Nächster Zug|Jugada siguiente|Próximo lance
branch|从这里走|Play here|ここから|여기서 두기|Reprendre|Ab hier|Desde aquí|Daqui
leave|退出复盘|Exit|閉じる|나가기|Quitter|Ende|Salir|Sair
easy|轻松|Easy|初級|쉬움|Facile|Leicht|Fácil|Fácil
normal|进阶|Clever|中級|보통|Futé|Mittel|Medio|Médio
hard|高手|Expert|上級|고수|Expert|Profi|Experto|Perito
ginger|橘猫|Ginger|茶トラ|치즈|Roux|Rot|Ámbar|Mel
blue|蓝猫|Blue|アオ|블루|Bleu|Blau|Azul|Azul
one|玩家一|P1|1P|1P|J1|P1|J1|J1
two|玩家二|P2|2P|2P|J2|P2|J2|J2
you|你|You|あなた|나|Vous|Du|Tú|Você
bot|电脑|CPU|相手|컴퓨터|Ordi|CPU|CPU|CPU
up|向上|Up|上|위|Haut|Hoch|Arriba|Acima
down|向下|Down|下|아래|Bas|Runter|Abajo|Abaixo
left|向左|Left|左|왼쪽|Gauche|Links|Izquierda|Esquerda
right|向右|Right|右|오른쪽|Droite|Rechts|Derecha|Direita
direction|{way} {n} 格|{way} · {n}|{way}に {n} マス|{way} {n}칸|{way} · {n}|{way} · {n}|{way} · {n}|{way} · {n}
last|已是当前局面|Current position|現在の局面です|현재 국면이에요|Position actuelle|Aktuelle Stellung|Posición actual|Posição atual
winner|{name}获胜！|{name} wins!|{name}の勝ち！|{name} 승리!|{name} gagne !|{name} gewinnt!|¡Gana {name}!|{name} venceu!
trapped|{name}已无路可走|{name} has no way out.|{name}はもう動けません。|{name}에게 남은 길이 없어요.|{name} ne peut plus bouger.|{name} kann nicht mehr ziehen.|{name} ya no puede moverse.|{name} ficou sem saída.
invalid|这里走不了|No path there|そこには行けません|갈 수 없는 곳이에요|Passage bloqué|Kein Weg dorthin|Paso bloqueado|Caminho bloqueado
block|不能斜走，也不能跨过空格或对手。|No diagonals. Never cross gaps or the other cat.|斜め移動はできず、穴や相手は飛び越せません。|대각선 이동은 안 돼요. 구멍이나 상대를 넘지 못해요.|Pas de diagonale. Ne sautez ni trou ni chat.|Nie diagonal oder über Lücken und Katzen ziehen.|Sin diagonales. No saltes huecos ni al rival.|Não ande na diagonal nem pule buracos ou o rival.
thinking|{name}正在找路…|{name} is thinking…|{name}が考え中…|{name} 생각 중…|{name} réfléchit…|{name} überlegt…|{name} está pensando…|{name} está pensando…
goal|给自己留好退路，堵住对方的出口|Leave yourself a path and box the other cat in.|自分の道を残して相手の出口をふさごう。|내 길을 남기고 상대의 길을 막아요.|Gardez une issue et bloquez l’autre chat.|Lass dir einen Weg und sperr den Gegner ein.|Guárdate una salida y encierra al rival.|Deixe uma saída para você e cerque o rival.
cut|这一步能封住对方的最后一个出口|This cuts off the last escape.|この一手で最後の出口をふさげます。|상대의 마지막 길을 막을 수 있어요.|Ce coup bloque la dernière issue.|Dieser Zug versperrt den letzten Ausweg.|Esta jugada cierra la última salida.|Este lance fecha a última saída.
danger|小心，落脚后自己就无路可走了|Careful! You’ll have no way out.|注意！自分の道がなくなります。|조심하세요. 내 길도 막혀요.|Attention, vous serez bloqué !|Vorsicht, dann sitzt du fest!|¡Cuidado! Te quedarás sin salida.|Cuidado! Você vai ficar sem saída.
fall|{n} 片瓦会掉落，落脚的瓦会留下|Tiles lost · {n}. Your landing tile stays.|{n} 枚落ちて、着地した瓦は残ります。|기와 {n}장이 떨어지고 도착한 곳은 남아요.|Tuiles perdues · {n}. La dernière reste.|Fallende Ziegel · {n}. Das Ziel bleibt.|Caerán {n}. La teja de destino queda.|Telhas que caem · {n}. O destino fica.
tap|点爪印，横竖走 1–3 格|Tap a paw · Move 1–3 tiles|足あとをタップ · 縦横に1〜3マス|발자국을 눌러 1~3칸 이동|Touchez une patte · 1 à 3 cases|Pfote antippen · 1–3 Felder|Toca una huella · 1–3 casillas|Toque na pata · 1 a 3 casas
ground|身后的瓦会掉，先被困住就输|Tiles fall behind you. Get trapped and you lose.|通った瓦は落ちます。動けない方が負け。|지나온 기와는 떨어져요. 먼저 갇히면 져요.|Les tuiles tombent derrière vous. Bloqué, c’est perdu.|Ziegel fallen hinter dir. Wer festsitzt, verliert.|Las tejas caen detrás. Sin salida, pierdes.|As telhas caem atrás de você. Quem ficar preso perde.
riddle|一步到底，还是只走一格？|All the way down or just one tile?|端まで行く？ それとも一歩だけ？|끝까지 갈까요, 한 칸만 갈까요?|Tout en bas ou juste une case ?|Ganz nach unten oder nur ein Feld?|¿Hasta abajo o solo una casilla?|Até o fim ou só uma casa?
step|第 {n} 手|Move {n}|{n} 手目|{n}수|Coup {n}|Zug {n}|Turno {n}|Lance {n}
number|第 {n} 题|Puzzle {n}|第 {n} 問|문제 {n}|Défi {n}|Rätsel {n}|Reto {n}|Desafio {n}
settings|对局设置|Match settings|対局設定|대국 설정|Paramètres|Einstellungen|Opciones|Opções
result|结算|Result|結果|결과|Résultat|Ergebnis|Resultado|Placar
close|关闭|Close|閉じる|닫기|Fermer|Schließen|Cerrar|Fechar
continue|继续|Continue|続ける|계속|Continuer|Weiter|Continuar|Continuar
rule|两猫轮流走，每次横走或竖走 1 到 3 格。|Take turns moving 1 to 3 tiles horizontally or vertically.|交互に縦か横へ1〜3マス移動します。|번갈아 가며 가로나 세로로 1~3칸 이동하세요.|À tour de rôle, avancez de 1 à 3 cases en ligne ou en colonne.|Zieht abwechselnd 1 bis 3 Felder waagerecht oder senkrecht.|Por turnos, avanzad de 1 a 3 casillas en horizontal o vertical.|Em turnos, andem de 1 a 3 casas na horizontal ou vertical.
drop|离开和经过的瓦都会掉落，落脚处保留。|The tile you leave and each tile you pass over fall. Your landing tile stays.|出発した瓦と通った瓦は落ち、着地した瓦だけが残ります。|출발한 기와와 거쳐 간 기와는 떨어지고 도착한 기와는 남아요.|La tuile de départ et celles traversées tombent. La tuile d’arrivée reste.|Der Startziegel und alle überquerten Ziegel fallen. Der Zielziegel bleibt.|Caen la teja de salida y las que recorres. La de llegada se queda.|A telha de partida e as do caminho caem. A de chegada fica.
press|按住爪印预览裂纹，松手走棋。移到空白处松开可取消。|Hold a paw to see cracks, release to move. Slide off the path to cancel.|足あとを長押ししてひびを確認。離すと移動、範囲外で離すと取消。|발자국을 누르면 금이 보여요. 떼면 이동하고 경로 밖에서 떼면 취소돼요.|Maintenez une patte pour voir les fissures. Relâchez pour jouer, hors du trajet pour annuler.|Halte eine Pfote, um Risse zu sehen. Loslassen zieht, abseits loslassen bricht ab.|Mantén pulsada una huella para ver las grietas. Suelta para mover o aparta el dedo para cancelar.|Segure a pata para ver as rachaduras. Solte para andar ou solte fora da rota para cancelar.
objective|轮到你时无路可走就输。复盘时可回到自己回合，换个落点。|No move on your turn means you lose. In replay, pick one of your turns and try a different move.|自分の番に動けなければ負け。棋譜で自分の番に戻り、別の手を試せます。|내 차례에 움직이지 못하면 져요. 복기에서 내 차례로 돌아가 다른 수를 두세요.|Si votre chat ne peut plus jouer, vous perdez. En replay, revenez à votre tour pour essayer un autre coup.|Wer am Zug ist und festsitzt, verliert. Im Verlauf kannst du ab deinem Zug neu spielen.|Si no puedes moverte en tu turno, pierdes. En el repaso, vuelve a tu turno para probar otra jugada.|Se não puder se mover na sua vez, você perde. Ao rever, volte à sua vez e teste outro lance.
keys|方向键选距离，回车走棋。Z 悔棋，H 提示，R 重开，V 复盘，P 暂停。|Arrows aim, Enter moves. Z undo, H hint, R restart, V replay, P pause.|矢印で選び、Enterで移動。Z 戻す、H ヒント、R 再開局、V 棋譜、P 一時停止。|방향키로 선택, Enter로 이동. Z 무르기, H 힌트, R 다시 시작, V 복기, P 일시 정지.|Flèches pour choisir, Entrée pour jouer. Z annuler, H indice, R rejouer, V revoir, P pause.|Pfeile wählen, Enter zieht. Z zurück, H Tipp, R Neustart, V Verlauf, P Pause.|Flechas para elegir, Intro para jugar. Z deshacer, H pista, R reiniciar, V repasar, P pausa.|Setas para escolher, Enter para jogar. Z desfazer, H dica, R reiniciar, V rever, P pausa.
pad|手柄方向键选择，A 确认，B 返回，X 悔棋，Y 提示，LB 复盘，RB 重开，Start 菜单。|Gamepad · D-pad to select, A confirm, B back, X undo, Y hint, LB replay, RB restart, Start menu.|パッド · 十字キーで選択、A 決定、B 戻る、X 待った、Y ヒント、LB 棋譜、RB 再開局、Start メニュー。|패드 · 방향키 선택, A 확인, B 뒤로, X 무르기, Y 힌트, LB 복기, RB 다시 시작, Start 메뉴.|Manette · Croix pour choisir, A valider, B retour, X annuler, Y indice, LB revoir, RB rejouer, Start menu.|Controller · Steuerkreuz wählen, A bestätigen, B zurück, X zurückziehen, Y Tipp, LB Verlauf, RB Neustart, Start Menü.|Mando · Cruceta para elegir, A aceptar, B volver, X deshacer, Y pista, LB repasar, RB reiniciar, Start menú.|Controle · Direcional para escolher, A confirmar, B voltar, X desfazer, Y dica, LB rever, RB reiniciar, Start menu.
difficulty|电脑难度|CPU skill|相手の強さ|컴퓨터 난이도|Niveau de l’ordi|Spielstärke|Nivel de la CPU|Nível da CPU
first|我先走 · 橘猫|First · Ginger|先手 · 茶トラ|선공 · 치즈|Premier · Roux|Zuerst · Rot|Primero · Ámbar|Primeiro · Mel
second|我后走 · 蓝猫|Second · Blue|後手 · アオ|후공 · 블루|Second · Bleu|Zweiter · Blau|Segundo · Azul|Depois · Azul
roof|屋顶大小|Roof size|屋根の広さ|지붕 크기|Taille du toit|Dachgröße|Tamaño del tejado|Tamanho do telhado
replace|新的一局会替换当前棋局。|A new game replaces this match.|今の対局を終了して始めます。|현재 대국을 새 대국으로 교체해요.|La nouvelle partie remplacera celle-ci.|Die neue Partie ersetzt die aktuelle.|La nueva partida sustituirá la actual.|A nova partida substituirá a atual.
new|开始新局|New game|対局開始|새 대국|Nouvelle partie|Neue Partie|Nueva partida|Nova partida
solved|已解 {n} / {m}|Solved {n} / {m}|正解 {n} / {m}|해결 {n} / {m}|Résolus {n} / {m}|Gelöst {n} / {m}|Resueltos {n} / {m}|Resolvidos {n} / {m}
complete|破局成功！|Puzzle solved!|正解！|해결 성공!|Défi réussi !|Rätsel gelöst!|¡Reto superado!|Desafio concluído!
puzzleRule|橘猫先走。每题只有一个能确保获胜的开局。|Ginger starts. Only one opening move guarantees a win.|茶トラが先手。必ず勝てる初手は一つです。|치즈가 먼저 둬요. 승리를 보장하는 첫 수는 하나뿐이에요.|Roux commence. Un seul premier coup garantit la victoire.|Rot beginnt. Nur ein erster Zug sichert den Sieg.|Empieza Ámbar. Solo una apertura garantiza la victoria.|Mel começa. Só um primeiro lance garante a vitória.
saved|棋局已自动保存|Game saved automatically|自動保存しました|자동 저장됨|Partie sauvegardée|Automatisch gespeichert|Partida guardada|Partida salva
noSave|存储不可用，仅本次有效|Storage unavailable. This session only.|保存できません。今回のみ有効です。|저장할 수 없어요. 이번에만 유효해요.|Sauvegarde indisponible. Session actuelle uniquement.|Speichern nicht möglich. Nur diese Sitzung.|Sin almacenamiento. Solo esta sesión.|Sem armazenamento. Só nesta sessão.
won|你赢了！|You won!|あなたの勝ち！|승리했어요!|Victoire !|Gewonnen!|¡Ganaste!|Você venceu!
lost|被堵住了|Boxed in!|囲まれました|갇혔어요|Pris au piège !|Eingesperrt!|¡Sin salida!|Sem saída!
summary|共 {n} 手 · 掉落 {m} 片瓦|Moves · {n}　Tiles lost · {m}|{n} 手 · 落ちた瓦 {m} 枚|총 {n}수 · 떨어진 기와 {m}장|Coups · {n}　Tuiles tombées · {m}|Züge · {n}　Gefallene Ziegel · {m}|Jugadas · {n}　Tejas caídas · {m}|Lances · {n}　Telhas caídas · {m}
explain|下走一格，再右走两格，封住蓝猫的出口。|One down, then two right. You took Blue’s only exit.|下へ1マス、右へ2マス。アオの唯一の出口をふさぎました。|아래 한 칸, 오른쪽 두 칸으로 블루의 유일한 출구를 막았어요.|Une case en bas puis deux à droite. Vous bloquez la seule issue de Bleu.|Eins nach unten, zwei nach rechts. Damit ist Blaus einziger Weg versperrt.|Una abajo y dos a la derecha. Cerraste la única salida de Azul.|Uma para baixo e duas à direita. Você fechou a única saída de Azul.
clue|你和蓝猫的退路，可能是同一片瓦。|You and Blue may need the very same tile.|アオも同じ瓦を通りたいかも。|블루도 같은 기와를 노릴 수 있어요.|Bleu a peut-être besoin de la même tuile que vous.|Vielleicht braucht Blau genau denselben Ziegel.|Puede que Azul necesite la misma teja que tú.|Talvez Azul precise da mesma telha que você.
advance|下一题|Next puzzle|次の問題|다음 문제|Défi suivant|Nächstes Rätsel|Siguiente reto|Próximo desafio
again|再来一局|Play again|もう一局|한 판 더|Rejouer|Noch mal|Otra partida|Jogar de novo
retry|再试一次|Try again|もう一度|다시 도전|Réessayer|Erneut versuchen|Reintentar|Tentar de novo
rewatch|复盘改走|Replay & try|棋譜から再挑戦|복기 후 다시 두기|Revoir et jouer|Zug ändern|Revisar jugadas|Mudar lance
critical|回看失误|Find mistake|失敗した手|실수한 수|Voir l’erreur|Fehler finden|Ver el fallo|Ver o erro
missed|错失胜机|Missed win|勝ちを逃した手|놓친 승기|Gain manqué|Sieg verpasst|Victoria perdida|Vitória perdida
forced|这一步能确保获胜|This move guarantees a win.|この一手で勝ちが確定します。|이 수로 승리를 확정할 수 있어요.|Ce coup garantit la victoire.|Dieser Zug sichert den Sieg.|Esta jugada asegura la victoria.|Este lance garante a vitória.
behind|已经没有必胜走法，试试悔棋|No forced win left. Try undoing a move.|必勝手がありません。一手戻ってみましょう。|이길 수가 없어요. 한 수 물러 보세요.|Plus de gain forcé. Annulez un coup.|Kein sicherer Sieg mehr. Nimm einen Zug zurück.|No hay victoria segura. Prueba a deshacer.|Sem vitória garantida. Tente desfazer.
`;
  for (const row of rows.trim().split('\n')) {
    const [key,...values]=row.split('|');
    codes.forEach((c,i)=>dict[c][key]=values[i]);
  }
  BooplandI18n.register('rooftop',dict);
})();

