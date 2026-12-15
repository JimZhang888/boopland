(() => {
  'use strict';
  const keys=[
    'title arena rules modes close hero you rival pine rain swallow fox',
    'advance retreat thrust guard techniques addHint sequence preview stopPreview undo confirm next rematch',
    'round hp boardLabel slotEmpty slotQueued rehearsing rehearsalHint beat beatLog outcomeColumns',
    'miss parried hit block ready clash step edge pending skipped riposte interrupted initiative dash spark',
    'win loss draw ko limit review reviewHint wait pause resume fast',
    'choose chooseHint pineBio rainBio swallowBio foxBio classic cup practice nextStage champion retry solved nextTask',
    'study replay actual guess edit reset hint replace opener target perfect streak best wins cups lossCount draws',
    'how start combat combo format ai keys warning storage saved hintText wrong goal winTip bonus',
    'reach leap empty swap charge variants low high'
  ].map(row=>row.split(' '));
  const data={
    'zh-CN':[
      '三招定胜负|五步桥|玩法|赛场|关闭|青衫客|你|对手|赤松客|听雨客|归燕客|金狐客',
      '进|退|点|挡|选择招式|依次选三招，可重复|我的三招|试演|结束试演|撤回|确认三招|下一轮|再战一局',
      '第 {n} / {max} 轮|{name}，余星 {hp} / 3|{name}在 {p} 格，{foe}在 {e} 格，共 {n} 格。|第 {n} 拍，空位|第 {n} 拍，{move}|原地试演|第 {n} 拍 · 对手不动|第 {n} 拍|逐拍记录|左边是你，右边是对手',
      '落空|被挡|得分|挡住|守候|受阻|移步|桥端|待出|未出|抢先得分|慢一拍|先手|跨步|隔格得分',
      '你赢了|惜败|平局|星星用尽|六轮比余星|本轮结束|点复盘，可改招比较|逐拍过招|暂停|继续|快进',
      '赛场与对手|选一场，从头开始|抢占中格，喜欢贴近得分。|等你靠近，挡住后抢先。|常退一步，等你追上来。|擅长用星格，留意你上轮的习惯。|经典对局|巡回赛|练习题|下一场|巡回冠军|再试一次|解题成功|下一题',
      '推演|复盘|原谱|猜后两招，点格换招。只作推演。|改动你的招式，对手仍照原谱。|还原|提示|点已选格可换招|起手|无损得 {n} 分|全胜杯|连胜|最佳|胜|奖杯|负|和',
      '看起手，排三招。点相邻纸偶得分。|先看对手起手，依次选三招。点已选格可替换，撤回去掉末招。试演只看自己走位，推演可猜对手后两招。|同时进退一格。相撞或交错都不动。移动后相邻，点可摘走对方一星。挡住点后，下一拍对点时你先得分，可跨轮。退远或挡仍能避开。|七格场上，移入金星格后下一拍点可及两格。退成功后紧接的进走两格，撞上仍不动。两种效果都只留一拍。金狐场每轮换星格。|先摘完三星就胜。六轮比余星，同星或同时归零为和。巡回赛连过四场夺杯，平负可重试本场。平负或中途弃局会断连胜。练习不计战绩。|双方规则相同。对手在你选招前按风格、盘面、上轮招式和赛次锁好三招。首招必定兑现。|数字 1–4 选招，退格键撤回，P 试演，回车确认或继续，空格暂停。|离开会中断本场和连胜。仍要开始新场吗？|无法保存，仅本页有效|已自动保存|试试第 {n} 拍选「{move}」|当前排法无解，先撤回一招。|对手三招全公开，达成目标即可。|看落点，下一拍可先手。|含一次跨步',
      '点距 2|进 2|先选至少一招|换第 {n} 拍|踩星后点距 2 · 退后进 2|16 种后招 · 看余星差|最小|最大'
    ],
    en:[
      'Three-Move Duel|Five-Step Bridge|Rules|Play|Close|Blue Robe|You|Rival|Red Pine|Rain|Swallow|Fox',
      'Advance|Retreat|Tap|Guard|Choose a move|Pick three, repeats allowed|Your plan|Rehearse|Stop|Undo|Lock in moves|Next round|Duel again',
      'Round {n} / {max}|{name}, {hp} / 3 stars|{name} on {p}, {foe} on {e} of {n} spaces.|Beat {n}, empty|Beat {n}, {move}|Solo rehearsal|Beat {n} · Rival stays still|Beat {n}|Beat log|You on left, rival on right',
      'miss|denied|point|blocked|ready|stopped|step|edge|waiting|unused|first point|too late|Priority|leap|long tap',
      'You win|You lose|Draw|Out of stars|Stars after six rounds|Round over|Replay to try other moves|Playing|Pause|Resume|Skip',
      'Events & rivals|Choose to start over|Closes in and plays for points.|Guards and counters as you approach.|Steps back to draw you in.|Uses stars and reads your last turn.|Classic|Cup|Puzzles|Next rival|Cup winner|Retry|Solved|Next puzzle',
      'Predict|Replay|Original|Pick two guesses after the opener. Only a simulation.|Change your moves against the same script.|Reset|Hint|Tap a slot to replace it|Opener|Score {n} unhurt|Perfect cups|Streak|Best|Wins|Cups|Losses|Draws',
      'Pick three moves. Tap when adjacent.|Read the opener and pick three moves. Tap a filled slot to replace it or undo the last move. Rehearse solo or predict the next two rival moves.|Move one space together. Overlaps and crossings cancel movement. Tap an adjacent rival after movement to take a star. After blocking, your next tap wins ties even across rounds. Guards and moving out of reach still work.|On seven spaces, land on a star to tap up to two spaces away next beat. After retreating, advance two on the next beat. Collisions still cancel. Fox shifts stars each round.|Empty the other side’s three stars or lead after six rounds. Equal stars at the end draw. Win four cup matches, retry draws or losses. A draw, loss or forfeit ends a streak. Puzzles are unranked.|Same rules for both. Style, board, last turn and event number determine all three moves before you pick. The opener is certain.|1–4 choose, Backspace undoes, P rehearses, Enter confirms or continues, Space pauses.|Leave this match and end your streak?|Storage unavailable. This page only.|Autosaved|Try {move} on beat {n}.|No solution from here. Undo a move.|All rival moves are shown. Meet the goal.|Priority on the next beat.|Include a leap',
      'Tap 2|Step 2|Choose a move first|Replace beat {n}|Star → tap 2 · Retreat → advance 2|16 replies · star margin|Low|High'
    ],
    ja:[
      '三手で決着|五歩橋|遊び方|会場|閉じる|青衣|自分|相手|赤松|雨聴き|帰燕|金狐',
      '前進|後退|タッチ|守る|技を選ぶ|順に三手。重複可|自分の三手|予行|終了|戻す|三手を確定|次の回へ|再戦する',
      '第 {n} / {max} 回|{name}、星 {hp} / 3|全 {n} マス。{name}は {p}、{foe}は {e}。|{n} 手目、空き|{n} 手目、{move}|予行|{n} 手目・相手は静止|{n} 手目|記録|左が自分、右が相手',
      '空振り|防がれた|得点|防いだ|構え|足止め|移動|端|待機|未使用|先取|後手|先手|跳躍|遠くから得点',
      '勝利|敗北|引き分け|星がゼロ|六回後の残り星|終了|再生で別の手を試そう|進行中|一時停止|再開|早送り',
      '会場と相手|選ぶと初めから|近づいて得点を狙う。|接近を待ち、防いで先手を取る。|後退して誘う。|星と前回の癖を利用する。|通常戦|大会|練習|次の相手|優勝|再挑戦|正解|次の問題',
      '予測|再生|元の手|後の二手を選んで予測。|相手の手は固定。自分の手を変えてみよう。|元に戻す|ヒント|枠を押すと変更|初手|無傷で {n} 点|全勝杯|連勝|最高|勝ち|優勝|負け|引分',
      '三手を選び、隣でタッチ。|初手を見て三手選ぶ。枠を押して変更、戻すと末尾を削除。予行は一人、予測では相手の残り二手を仮定。|同時に一マス移動。重なったり交差すると動かない。移動後、隣でタッチすると星を一つ奪う。防いだ直後のタッチは回をまたいでも先手。防御や後退で回避できる。|七マスでは星に移った次の一手は二マス先まで届く。後退直後の前進は二マス。衝突なら動かない。金狐は毎回星が移る。|三星を奪うか六回後に星が多ければ勝ち。同数は引分。大会は四勝で優勝。敗北と引分は再戦可。敗北、引分、棄権で連勝終了。練習は対象外。|同じ規則で、相手は性格、盤面、前回の三手と大会番号から先に決める。初手は確定。|1–4 で選択、Backspace で戻す、P で予行、Enter で決定、Space で停止。|試合を離れて連勝を終えますか？|保存不可。この画面のみ|自動保存済み|{n} 手目は「{move}」|解なし。一手戻そう。|相手の三手は公開。目標を達成しよう。|次の手は先手。|跳躍を含む',
      '距離 2|前進 2|先に一手選ぼう|{n} 手目を変更|星 → 距離 2 ・ 後退 → 前進 2|16 通りの残り星差|最小|最大'
    ],
    ko:[
      '세 수의 결투|다섯 칸 다리|규칙|경기장|닫기|청의객|나|상대|적송객|청우객|귀연객|금여우',
      '전진|후퇴|터치|막기|기술 선택|세 수를 고르세요. 반복 가능|나의 세 수|예행|종료|무르기|세 수 확정|다음 라운드|다시 겨루기',
      '{n} / {max} 라운드|{name}, 별 {hp} / 3|{n}칸 중 {name} 위치 {p}, {foe} 위치 {e}.|{n}번째 수, 비어 있음|{n}번째 수, {move}|혼자 예행|{n}번째 수 · 상대는 정지|{n}번째 수|기록|왼쪽은 나, 오른쪽은 상대',
      '빗나감|막힘|득점|막음|준비|멈춤|이동|끝|대기|미사용|선득점|늦음|선수|도약|원거리 득점',
      '승리|패배|무승부|별 소진|6라운드 뒤 별 비교|라운드 종료|복기에서 수를 바꿔 보세요|진행 중|일시 정지|계속|건너뛰기',
      '경기장과 상대|고르면 새로 시작합니다|다가와 득점을 노려요.|접근을 기다려 막고 먼저 터치해요.|물러나서 유인해요.|별과 지난 수를 활용해요.|기본전|대회|연습|다음 상대|우승|재도전|성공|다음 문제',
      '예측|복기|원래 수|두 번째와 세 번째 수를 예측해 보세요.|상대는 그대로 두고 내 수를 바꿔 보세요.|초기화|힌트|칸을 눌러 바꾸세요|첫 수|무손실 {n}점|전승 컵|연승|최고|승|우승|패|무',
      '세 수를 선택해 이웃 칸에서 터치하세요.|상대 첫 수를 보고 세 수를 선택해요. 칸을 눌러 바꾸거나 끝 수를 무르세요. 예행은 혼자, 예측은 상대의 남은 수를 정해요.|동시에 한 칸 이동해요. 겹치거나 교차하면 제자리예요. 이동 후 이웃 칸에서 터치하면 별을 하나 가져와요. 막은 직후는 라운드가 바뀌어도 터치가 빨라요. 막기나 후퇴로 피할 수 있어요.|일곱 칸에서는 별로 이동한 다음 수에 두 칸까지 터치해요. 후퇴 직후의 전진은 두 칸이에요. 겹치면 제자리예요. 금여우는 매 라운드 별이 바뀌어요.|별 셋을 다 가져오거나 6라운드 뒤 별이 많으면 이겨요. 같으면 무승부예요. 대회는 4승하면 우승해요. 패배나 무승부는 재도전 가능하고 기권과 함께 연승을 끝내요. 연습은 제외해요.|같은 규칙으로 성향, 위치, 지난 수와 대회 번호에 따라 미리 세 수를 정해요. 공개된 첫 수는 확실해요.|1–4 선택, Backspace 무르기, P 예행, Enter 확정, Space 일시 정지.|경기를 나가 연승을 끝낼까요?|저장 불가. 이 화면에서만 유지돼요.|자동 저장됨|{n}번째는 {move}|해답이 없어요. 한 수 무르세요.|상대 세 수를 보고 목표를 달성하세요.|다음 수는 선수예요.|도약 포함',
      '거리 2|전진 2|먼저 한 수 고르세요|{n}번째 변경|별 → 거리 2 · 후퇴 → 전진 2|16가지 수의 별 차이|최소|최대'
    ],
    fr:[
      'Duel en trois coups|Pont des cinq pas|Règles|Jeux|Fermer|Cape bleue|Vous|Rival|Pin rouge|Pluie|Hirondelle|Renard',
      'Avancer|Reculer|Toucher|Parer|Coups|Trois choix, répétitions possibles|Votre plan|Essai|Arrêt|Annuler|Valider|Suite|Rejouer',
      'Manche {n} / {max}|{name}, {hp} / 3 étoiles|{name} sur {p}, {foe} sur {e}, sur {n} cases.|Temps {n}, vide|Temps {n}, {move}|Essai solo|Temps {n} · Rival immobile|Temps {n}|Carnet|Vous à gauche, rival à droite',
      'manqué|paré|point|parade|prêt|bloqué|pas|bord|attente|inutilisé|priorité|en retard|Priorité|bond|à distance',
      'Victoire|Défaite|Égalité|Plus d’étoiles|Étoiles après six manches|Fin de manche|Testez un autre coup en revue|En cours|Pause|Suite|Passer',
      'Jeux et rivaux|Choisissez pour recommencer|Se rapproche pour marquer.|Pare à votre approche.|Recule pour vous attirer.|Profite des étoiles et de vos habitudes.|Classique|Coupe|Défis|Rival suivant|Coupe gagnée|Réessayer|Réussi|Défi suivant',
      'Prévoir|Revoir|Original|Imaginez les deux coups suivants du rival.|Modifiez vos coups face au même plan.|Rétablir|Indice|Touchez une case pour changer|Début|{n} pts sans perte|Sans faute|Série|Record|Victoires|Coupes|Défaites|Nuls',
      'Trois coups. Touchez sur la case voisine.|Lisez le début. Choisissez trois coups. Touchez un choix pour le modifier, annulez le dernier ou essayez en solo. Prévoyez les deux prochains coups adverses.|Un pas simultané. Collision ou croisement annule les pas. Après le mouvement, touchez la case voisine pour prendre une étoile. Après une parade, votre touche suivante est prioritaire, même à la manche suivante. On peut parer ou s’éloigner.|Sur sept cases, arriver sur une étoile permet de toucher à deux cases au temps suivant. Juste après un recul, on avance de deux cases. La collision annule le pas. Le Renard déplace les étoiles à chaque manche.|Prenez trois étoiles ou gardez-en plus après six manches. Autant donne un nul. Gagnez quatre duels en coupe. Rejouez en cas de nul ou de défaite. Nul, défaite et abandon rompent la série. Défis hors classement.|Mêmes règles. Le rival prépare ses coups selon son style, le plateau, la dernière manche et le numéro de coupe. Le début est assuré.|1–4 choisir, Retour arrière annuler, P essai, Entrée valider, Espace pause.|Quitter et rompre la série ?|Stockage indisponible. Session seule.|Sauvegarde auto|Temps {n}, essayez « {move} ».|Sans solution. Annulez un coup.|Les coups du rival sont visibles. Atteignez le but.|Priorité au prochain temps.|Avec un bond',
      'Portée 2|Pas 2|Choisissez un coup|Changer le temps {n}|Étoile → portée 2 · Recul → pas 2|16 suites · écart d’étoiles|Mini|Maxi'
    ],
    de:[
      'Duell in drei Zügen|Fünf Felder|Regeln|Spielen|Schließen|Blaurock|Du|Gegner|Kiefer|Regen|Schwalbe|Fuchs',
      'Vor|Zurück|Tippen|Schutz|Züge|Drei wählen, Wiederholung erlaubt|Dein Plan|Probe|Stopp|Zurück|Bestätigen|Nächste Runde|Erneut spielen',
      'Runde {n} / {max}|{name}, {hp} / 3 Sterne|{name} auf {p}, {foe} auf {e} von {n} Feldern.|Takt {n}, leer|Takt {n}, {move}|Soloprobe|Takt {n} · Gegner bleibt stehen|Takt {n}|Protokoll|Du links, Gegner rechts',
      'verfehlt|pariert|Punkt|geblockt|bereit|gestoppt|Schritt|Rand|wartet|entfällt|Vorrang|zu spät|Vorrang|Sprung|Ferntipp',
      'Gewonnen|Verloren|Remis|Keine Sterne mehr|Sterne nach sechs Runden|Rundenende|Teste andere Züge im Rückblick|Läuft|Pause|Weiter|Überspringen',
      'Spiele und Gegner|Auswahl startet ein neues Spiel|Sucht die Nähe und punktet.|Blockt beim Näherkommen.|Lockt dich mit Rückzügen an.|Nutzt Sterne und merkt sich deine Züge.|Klassik|Pokal|Aufgaben|Nächster Gegner|Pokalsieg|Noch mal|Gelöst|Weiter',
      'Vorschau|Rückblick|Original|Rate die nächsten beiden Züge.|Ändere deine Züge gegen denselben Plan.|Zurücksetzen|Tipp|Feld zum Ändern antippen|Start|{n} Pkt. ohne Verlust|Makellose Siege|Serie|Rekord|Siege|Pokale|Niederlagen|Remis',
      'Drei Züge. Tippe auf dem Nachbarfeld.|Lies den Startzug und wähle drei Züge. Tippe zum Ändern auf ein Feld oder nimm den letzten Zug zurück. Probe allein oder schätze zwei gegnerische Züge.|Beide gehen einen Schritt. Bei Kollision oder Kreuzung bleiben beide stehen. Danach nimmt ein Tipp neben dem Gegner einen Stern. Nach einem Block hat der nächste Tipp Vorrang, auch über das Rundenende. Schutz und Ausweichen helfen.|Auf sieben Feldern reicht ein Tipp direkt nach Landung auf einem Stern zwei Felder. Direkt nach einem Rückzug geht es zwei vor. Kollisionen stoppen den Schritt. Beim Fuchs wechseln die Sterne jede Runde.|Nimm drei Sterne oder führe nach sechs Runden. Gleichstand gibt Remis. Vier Siege holen den Pokal. Bei Remis oder Niederlage erneut versuchen. Beides sowie Aufgabe beendet die Serie. Aufgaben zählen nicht.|Gleiche Regeln. Stil, Stellung, letzte Züge und Pokalnummer legen alle drei Züge vorab fest. Der Startzug ist sicher.|1–4 wählen, Rücktaste zurück, P Probe, Eingabe bestätigen, Leertaste Pause.|Partie verlassen und Serie beenden?|Kein Speicher. Nur diese Sitzung.|Gespeichert|Takt {n}, versuche „{move}“.|Keine Lösung. Einen Zug zurück.|Alle gegnerischen Züge sind sichtbar. Erreiche das Ziel.|Vorrang im nächsten Takt.|Mit Sprung',
      'Weite 2|Vor 2|Wähle zuerst einen Zug|Takt {n} ändern|Stern → Weite 2 · Zurück → vor 2|16 Folgen · Sterndifferenz|Min.|Max.'
    ],
    es:[
      'Duelo en tres pasos|Cinco casillas|Reglas|Jugar|Cerrar|Capa Azul|Tú|Rival|Pino Rojo|Lluvia|Golondrina|Zorro',
      'Avanzar|Retirar|Tocar|Cubrir|Elige|Tres pasos, puedes repetir|Tu plan|Ensayar|Parar|Deshacer|Confirmar|Otra ronda|Nuevo duelo',
      'Ronda {n} / {max}|{name}, {hp} / 3 estrellas|{name} en {p}, {foe} en {e} de {n} casillas.|Paso {n}, vacío|Paso {n}, {move}|Ensayo|Paso {n} · Rival inmóvil|Paso {n}|Registro|Tú a la izquierda, rival a la derecha',
      'fallo|parado|punto|parada|listo|freno|paso|borde|espera|sin usar|primero|tarde|Prioridad|salto|toque largo',
      'Victoria|Derrota|Empate|Sin estrellas|Estrellas tras seis rondas|Fin de ronda|Revisa y prueba otros pasos|En curso|Pausa|Seguir|Saltar',
      'Modos y rivales|Elige para empezar de nuevo|Se acerca para puntuar.|Se cubre al verte llegar.|Retrocede para atraerte.|Aprovecha las estrellas y tus hábitos.|Clásico|Copa|Retos|Otro rival|Copa ganada|Reintentar|Resuelto|Otro reto',
      'Prever|Revisar|Original|Prueba dos posibles pasos tras el primero.|Cambia tus pasos ante el mismo plan.|Restaurar|Pista|Toca una casilla para cambiar|Inicio|{n} pts sin perder|Copas perfectas|Racha|Récord|Victorias|Copas|Derrotas|Empates',
      'Elige tres pasos. Toca al estar al lado.|Lee el inicio. Elige tres pasos. Toca para cambiar o deshaz el último. Ensaya a solas o prevé los dos pasos restantes del rival.|Ambos se mueven una casilla. Chocar o cruzarse anula el movimiento. Después, tocar al rival vecino le quita una estrella. Tras una parada, el próximo toque tiene prioridad incluso entre rondas. Cubrirse o alejarse aún sirve.|En siete casillas, llegar a una estrella permite tocar a dos casillas en el paso siguiente. Justo tras retroceder se avanza dos. Los choques anulan el paso. Con el Zorro las estrellas cambian cada ronda.|Quita tres estrellas o conserva más tras seis rondas. Igualdad es empate. Gana cuatro duelos por la copa. Repite derrotas y empates. Ambos y el abandono cortan la racha. Los retos no cuentan.|Reglas iguales. Estilo, tablero, ronda anterior y número de copa fijan el plan antes de elegir. El primer paso es seguro.|1–4 elegir, Retroceso deshacer, P ensayo, Intro confirmar, Espacio pausa.|¿Abandonar y cortar la racha?|Sin almacenamiento. Solo esta sesión.|Guardado|Prueba {move} en el paso {n}.|Sin solución. Deshaz un paso.|Ves los pasos del rival. Cumple la meta.|Prioridad en el paso siguiente.|Con salto',
      'Toque 2|Avance 2|Elige un paso|Cambiar paso {n}|Estrella → toque 2 · Retirada → avance 2|16 respuestas · diferencia de estrellas|Mín.|Máx.'
    ],
    'pt-BR':[
      'Duelo em três golpes|Cinco casas|Regras|Jogar|Fechar|Manto Azul|Você|Rival|Pinho|Chuva|Andorinha|Raposa',
      'Avançar|Recuar|Tocar|Aparar|Escolha|Três passos, pode repetir|Seu plano|Ensaiar|Parar|Desfazer|Confirmar|Outra rodada|Novo duelo',
      'Rodada {n} / {max}|{name}, {hp} / 3 estrelas|{name} em {p}, {foe} em {e} de {n} casas.|Passo {n}, vazio|Passo {n}, {move}|Ensaio|Passo {n} · Rival parado|Passo {n}|Registro|Você à esquerda, rival à direita',
      'errou|aparado|ponto|aparou|pronto|parou|passo|borda|espera|sem uso|primeiro|atraso|Prioridade|salto|toque longo',
      'Vitória|Derrota|Empate|Sem estrelas|Estrelas após seis rodadas|Fim da rodada|Reveja e teste outros passos|Em curso|Pausa|Seguir|Pular',
      'Modos e rivais|Escolha para recomeçar|Chega perto para pontuar.|Apara quando você se aproxima.|Recua para atrair você.|Usa estrelas e seus hábitos.|Clássico|Copa|Desafios|Outro rival|Copa vencida|Tentar de novo|Resolvido|Outro desafio',
      'Prever|Rever|Original|Tente prever os dois passos seguintes.|Mude seus passos contra o mesmo plano.|Restaurar|Dica|Toque na casa para mudar|Início|{n} pts sem perda|Copas perfeitas|Sequência|Recorde|Vitórias|Copas|Derrotas|Empates',
      'Três passos. Toque na casa vizinha.|Leia o início e escolha três passos. Toque para trocar ou desfaça o último. Ensaie só ou preveja os outros dois passos do rival.|Ambos andam uma casa. Colisão ou cruzamento cancela o passo. Depois, um toque no rival vizinho tira uma estrela. Após aparar, o próximo toque tem prioridade mesmo entre rodadas. Aparar ou recuar ainda funciona.|Nas sete casas, chegar a uma estrela permite tocar a duas casas no passo seguinte. Logo após recuar, o avanço é de duas casas. Colisões cancelam o passo. Com a Raposa as estrelas mudam a cada rodada.|Tire três estrelas ou tenha mais após seis rodadas. Igualdade dá empate. Vença quatro duelos pela copa. Repita derrotas e empates. Ambos e a desistência encerram a sequência. Desafios não contam.|Regras iguais. Estilo, tabuleiro, última rodada e número da copa definem o plano antes da escolha. O primeiro passo é certo.|1–4 escolher, Backspace desfazer, P ensaiar, Enter confirmar, Espaço pausar.|Sair e encerrar a sequência?|Sem armazenamento. Só nesta sessão.|Salvo|Tente {move} no passo {n}.|Sem solução. Desfaça um passo.|Os passos do rival estão visíveis. Cumpra a meta.|Prioridade no próximo passo.|Com salto',
      'Toque 2|Avanço 2|Escolha um passo|Trocar passo {n}|Estrela → toque 2 · Recuo → avanço 2|16 respostas · diferença de estrelas|Mín.|Máx.'
    ]
  };
  const catalog={};
  for(const [lang,rows] of Object.entries(data)) {
    const messages={};
    keys.forEach((group,i)=>{
      const text=rows[i].split('|');
      if(group.length!==text.length) throw Error(lang+' '+group[0]);
      group.forEach((key,j)=>messages[key]=text[j]);
    });
    catalog[lang]=messages;
  }
  window.BooplandI18n.register('bridgeDuel',catalog);
})();
