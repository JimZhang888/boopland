(() => {
const messages = {
  'zh-CN': {
    title: '再翻一张', rules: '玩法', round: '第 {n} / 5 轮', scores: '宝分', pot: '本轮宝分', saved: '已存总分', left: '牌堆余量', risk: '下张翻车',
    coin: '金币', vase: '陶罐', gem: '晶石', snake: '蛇', rock: '落石', sand: '流沙',
    flip: '翻一张', bank: '收手存分', next: '下一轮', replay: '再玩一局', close: '回到牌桌',
    ready: '翻牌寻宝，同类陷阱出现两次就翻车。', found: '{name}入手，本轮 +{n} 分。', caution: '遇到{name}！本轮再遇一次就会失分。',
    banked: '收手成功，{n} 分已入袋。', busted: '再遇{name}，本轮损失 {n} 分。', emptied: '牌堆翻空，自动存入 {n} 分。', finalScore: '五轮总分',
    safeMark: '已入袋', lostMark: '翻车', seen: '本轮已出现', log: '第 {n} 轮，存入 {v} 分',
    dealRule: '每轮洗同一副 15 张牌，随机封存 5 张。桌边列出其余 10 张中各类还剩多少。',
    scoreRule: '金币值 2 分，陶罐 4 分，晶石 7 分。随时可以收手，将本轮宝分存入总分。',
    trapRule: '不同陷阱可以共存。第二次翻出同类陷阱，就会失去本轮未存的宝分。感叹号标记本轮遇过的陷阱。',
    endRule: '安全翻完最后一张会自动存分。完成五轮后，把各轮存下的宝分相加。'
  },
  en: {
    title: 'One More Card', rules: 'How to play', round: 'Round {n} / 5', scores: 'Treasure points', pot: 'At stake', saved: 'Banked', left: 'Cards left', risk: 'Bust on next draw',
    coin: 'Coin', vase: 'Vase', gem: 'Crystal', snake: 'Snake', rock: 'Rockfall', sand: 'Quicksand',
    flip: 'Draw a card', bank: 'Bank points', next: 'Next round', replay: 'Play again', close: 'Back to the table',
    ready: 'Draw for treasure. A second matching trap ends the round.', found: '{name} found! +{n} this round.', caution: '{name}! A second one this round costs you the pot.',
    banked: 'You banked {n} points.', busted: '{name} again! You lost {n} points this round.', emptied: 'Deck cleared! All {n} points banked.', finalScore: 'Five-round total',
    safeMark: 'Banked', lostMark: 'Bust', seen: 'Seen this round', log: 'Round {n}, {v} points banked',
    dealRule: 'Shuffle the same 15 cards each round and set 5 aside at random. The tally shows what remains of the 10 cards in play.',
    scoreRule: 'Coins are worth 2 points, vases 4 and crystals 7. Stop at any time to bank the points at stake.',
    trapRule: 'Different traps can share the table. A second trap of the same kind loses this round’s unbanked points. An exclamation mark flags traps you have seen.',
    endRule: 'If the last card is safe, your points are banked automatically. Your score is the sum banked over five rounds.'
  },
  ja: {
    title: 'もう一枚', rules: '遊び方', round: '第 {n} / 5 ラウンド', scores: '宝の得点', pot: '今回の宝', saved: '確保した得点', left: '山札の残り', risk: '次に失敗する確率',
    coin: '金貨', vase: '壺', gem: '水晶', snake: 'ヘビ', rock: '落石', sand: '流砂',
    flip: '一枚めくる', bank: '得点を確保', next: '次のラウンド', replay: 'もう一度', close: 'ゲームに戻る',
    ready: 'カードをめくって宝探し。同じ罠が二度出たら失敗！', found: '{name}を発見！ 今回の宝に +{n} 点。', caution: '{name}だ！ もう一度出ると今回の宝を失う。',
    banked: '{n} 点を確保した。', busted: 'また{name}だ！ 今回の {n} 点を失った。', emptied: '山札を踏破！ {n} 点を自動で確保した。', finalScore: '全5ラウンドの合計',
    safeMark: '確保', lostMark: '失敗', seen: '今回すでに出た罠', log: '第 {n} ラウンド、{v} 点確保',
    dealRule: '毎回同じ15枚を切り、無作為に5枚を取り分けます。残り10枚が山札です。表には山札の内訳が出ます。',
    scoreRule: '金貨は2点、壺は4点、水晶は7点。好きな時に切り上げて、今回の宝を得点にできます。',
    trapRule: '違う罠なら続行できます。同じ罠が二度出ると、今回まだ確保していない宝を失います。「!」は今回出た罠の印です。',
    endRule: '山札を最後まで無事にめくると自動で得点を確保します。5ラウンドで確保した点数の合計を競います。'
  },
  ko: {
    title: '한 장만 더', rules: '게임 방법', round: '{n} / 5 라운드', scores: '보물 점수', pot: '이번 보물', saved: '확보한 점수', left: '남은 카드', risk: '다음 실패 확률',
    coin: '금화', vase: '항아리', gem: '수정', snake: '뱀', rock: '낙석', sand: '유사',
    flip: '한 장 뒤집기', bank: '점수 확보', next: '다음 라운드', replay: '다시 하기', close: '게임으로',
    ready: '뒤집어서 보물을 찾으세요. 같은 함정이 두 번 나오면 실패!', found: '{name} 발견! 이번 라운드 +{n}점.', caution: '{name} 함정! 또 나오면 이번 보물을 잃어요.',
    banked: '{n}점을 확보했어요.', busted: '{name} 함정이 또 나왔어요! 이번 라운드에서 {n}점을 잃었어요.', emptied: '마지막 카드까지 성공! {n}점을 자동으로 확보했어요.', finalScore: '다섯 라운드 총점',
    safeMark: '확보', lostMark: '실패', seen: '이번에 나온 함정', log: '{n}라운드에서 {v}점 확보',
    dealRule: '매 라운드 같은 카드 15장을 섞고 무작위로 5장을 빼 둡니다. 표에는 플레이할 10장 중 남은 카드의 종류별 수가 나옵니다.',
    scoreRule: '금화는 2점, 항아리는 4점, 수정은 7점이에요. 언제든 멈춰서 이번 라운드의 점수를 확보하세요.',
    trapRule: '다른 종류의 함정은 함께 나와도 괜찮아요. 같은 함정이 두 번 나오면 이번에 아직 확보하지 않은 점수를 잃어요. 느낌표는 이미 나온 함정이에요.',
    endRule: '마지막 카드까지 무사하면 자동으로 점수를 확보해요. 다섯 라운드에서 확보한 점수를 모두 더합니다.'
  },
  fr: {
    title: 'Encore une carte', rules: 'Règles', round: 'Manche {n} / 5', scores: 'Points de trésor', pot: 'En jeu', saved: 'En réserve', left: 'Pioche', risk: 'Risque au prochain tirage',
    coin: 'Pièce', vase: 'Vase', gem: 'Cristal', snake: 'Serpent', rock: 'Éboulis', sand: 'Sables mouvants',
    flip: 'Piocher', bank: 'Encaisser', next: 'Manche suivante', replay: 'Rejouer', close: 'Revenir au jeu',
    ready: 'Cherchez le trésor. Deux pièges identiques et la manche est perdue.', found: '{name} ! Vous gagnez {n} points pour cette manche.', caution: '{name} ! Un deuxième piège identique vous fera perdre la mise.',
    banked: 'Vous encaissez {n} points.', busted: 'Encore ce piège ({name}) ! Vous perdez {n} points.', emptied: 'Pioche épuisée ! Vous encaissez les {n} points.', finalScore: 'Total des cinq manches',
    safeMark: 'Encaissé', lostMark: 'Perdu', seen: 'Déjà sorti', log: 'Manche {n}, {v} points encaissés',
    dealRule: 'À chaque manche, on mélange les mêmes 15 cartes et on en écarte 5 au hasard. Le tableau détaille ce qui reste des 10 cartes en jeu.',
    scoreRule: 'Une pièce vaut 2 points, un vase 4 et un cristal 7. Arrêtez-vous quand vous voulez pour encaisser vos points.',
    trapRule: 'Des pièges différents peuvent coexister. Deux pièges identiques font perdre les points en jeu de cette manche. Le signe « ! » indique les pièges déjà sortis.',
    endRule: 'Si la dernière carte est sans danger, vos points sont encaissés automatiquement. Additionnez vos gains sur cinq manches.'
  },
  de: {
    title: 'Noch eine Karte', rules: 'Spielregeln', round: 'Runde {n} / 5', scores: 'Schatzpunkte', pot: 'Im Spiel', saved: 'Gesichert', left: 'Reststapel', risk: 'Risiko beim nächsten Zug',
    coin: 'Münze', vase: 'Vase', gem: 'Kristall', snake: 'Schlange', rock: 'Steinschlag', sand: 'Treibsand',
    flip: 'Karte ziehen', bank: 'Punkte sichern', next: 'Nächste Runde', replay: 'Noch einmal', close: 'Zurück zum Spiel',
    ready: 'Ziehe eine Karte. Zwei gleiche Fallen kosten dich den Rundengewinn.', found: '{name} gefunden! +{n} Punkte in dieser Runde.', caution: '{name}! Beim zweiten Mal verlierst du den Rundengewinn.',
    banked: '{n} Punkte gesichert.', busted: 'Wieder dieselbe Falle ({name})! {n} Punkte verloren.', emptied: 'Stapel leer! Alle {n} Punkte sind gesichert.', finalScore: 'Summe aus fünf Runden',
    safeMark: 'Gesichert', lostMark: 'Verloren', seen: 'Bereits gezogen', log: 'Runde {n}, {v} Punkte gesichert',
    dealRule: 'Jede Runde werden dieselben 15 Karten gemischt. 5 werden zufällig beiseitegelegt. Die Liste zählt die übrigen Karten im Spielstapel von 10 Karten.',
    scoreRule: 'Münzen bringen 2 Punkte, Vasen 4 und Kristalle 7. Du kannst jederzeit aufhören und deine Punkte sichern.',
    trapRule: 'Verschiedene Fallen sind ungefährlich. Die zweite Falle derselben Art kostet dich alle ungesicherten Punkte dieser Runde. Ein Ausrufezeichen markiert bereits gezogene Fallen.',
    endRule: 'Ist die letzte Karte sicher, werden die Punkte automatisch gesichert. Nach fünf Runden werden alle gesicherten Punkte addiert.'
  },
  es: {
    title: 'Una carta más', rules: 'Cómo jugar', round: 'Ronda {n} / 5', scores: 'Puntos de tesoro', pot: 'En juego', saved: 'A salvo', left: 'Cartas restantes', risk: 'Riesgo al robar',
    coin: 'Moneda', vase: 'Vasija', gem: 'Cristal', snake: 'Serpiente', rock: 'Derrumbe', sand: 'Arenas movedizas',
    flip: 'Robar carta', bank: 'Guardar puntos', next: 'Siguiente ronda', replay: 'Volver a jugar', close: 'Volver a la mesa',
    ready: 'Roba para encontrar tesoros. Dos trampas iguales acaban la ronda.', found: '¡{name}! Sumas {n} puntos en esta ronda.', caution: '¡{name}! Si se repite, pierdes lo que está en juego.',
    banked: 'Has guardado {n} puntos.', busted: '¡Trampa repetida ({name})! Pierdes {n} puntos.', emptied: '¡Mazo agotado! Se guardan los {n} puntos.', finalScore: 'Total de cinco rondas',
    safeMark: 'Guardado', lostMark: 'Perdido', seen: 'Ya ha salido', log: 'Ronda {n}, {v} puntos guardados',
    dealRule: 'En cada ronda se barajan las mismas 15 cartas y se apartan 5 al azar. La tabla muestra cuántas quedan de cada tipo de las 10 que entran en juego.',
    scoreRule: 'Las monedas valen 2 puntos, las vasijas 4 y los cristales 7. Puedes plantarte en cualquier momento para guardar tus puntos.',
    trapRule: 'Las trampas distintas pueden coexistir. La segunda trampa del mismo tipo te hace perder los puntos sin guardar de esta ronda. El signo «!» marca las trampas que ya han salido.',
    endRule: 'Si la última carta es segura, los puntos se guardan automáticamente. La puntuación final suma lo guardado en cinco rondas.'
  },
  'pt-BR': {
    title: 'Só mais uma carta', rules: 'Como jogar', round: 'Rodada {n} / 5', scores: 'Pontos de tesouro', pot: 'Em jogo', saved: 'Guardados', left: 'Cartas restantes', risk: 'Risco na próxima carta',
    coin: 'Moeda', vase: 'Vaso', gem: 'Cristal', snake: 'Cobra', rock: 'Desabamento', sand: 'Areia movediça',
    flip: 'Virar carta', bank: 'Guardar pontos', next: 'Próxima rodada', replay: 'Jogar de novo', close: 'Voltar à mesa',
    ready: 'Vire cartas em busca de tesouros. Duas armadilhas iguais encerram a rodada.', found: '{name}! Você ganha {n} pontos nesta rodada.', caution: '{name}! Se essa armadilha se repetir, você perde os pontos em jogo.',
    banked: 'Você guardou {n} pontos.', busted: 'Armadilha repetida ({name})! Você perdeu {n} pontos.', emptied: 'Baralho esgotado! Os {n} pontos foram guardados.', finalScore: 'Total das cinco rodadas',
    safeMark: 'Guardado', lostMark: 'Perdeu', seen: 'Já apareceu', log: 'Rodada {n}, {v} pontos guardados',
    dealRule: 'A cada rodada, as mesmas 15 cartas são embaralhadas e 5 ficam de fora ao acaso. A lista mostra o que resta das 10 cartas em jogo.',
    scoreRule: 'Moedas valem 2 pontos, vasos 4 e cristais 7. Você pode parar a qualquer momento para guardar os pontos em jogo.',
    trapRule: 'Armadilhas diferentes podem aparecer juntas. A segunda armadilha do mesmo tipo leva os pontos desta rodada que você ainda não guardou. A exclamação marca armadilhas já vistas.',
    endRule: 'Se a última carta for segura, seus pontos serão guardados automaticamente. O resultado é a soma dos pontos guardados em cinco rodadas.'
  }
}
// Rows follow the same language order as the base catalogue.
const languages = ['zh-CN','en','ja','ko','fr','de','es','pt-BR'];
const additions = `
ifDraw|若再翻一张|One more draw would give|もう1枚なら|한 장 더 뽑았다면|Une carte de plus|Noch ein Zug ergäbe|Una carta más daría|Mais uma carta daria
nextTrail|下一程|Next trail|次の試練|다음 도전|Défi suivant|Weiterer Pfad|Otro reto|Próximo desafio
readyMark|现在收手可获标记|Bank now for a mark|今やめると達成|지금 멈추면 달성|Arrêtez-vous pour une marque|Jetzt sichern für eine Marke|Plántate para conseguir una marca|Pare para ganhar uma marca
pause|暂停|Pause|一時停止|일시 정지|Pause|Pause|Pausa|Pausa
mode|选择玩法|Choose a game|モード選択|모드 선택|Choisir un mode|Modus wählen|Elegir modo|Escolher modo
duel|小狐对决|Fox duel|キツネ対決|여우 대결|Duel du renard|Fuchsduell|Duelo del zorro|Duelo da raposa
classic|经典|Classic|クラシック|클래식|Classique|Klassisch|Clásico|Clássico
fox|小狐|Fox|キツネ|여우|Renard|Fuchs|Zorro|Raposa
you|你|You|あなた|나|Vous|Du|Tú|Você
careful|稳扎稳打|Cautious|慎重派|신중파|Prudent|Vorsichtig|Prudente|Cautela
hunter|追逐连锁|Combo seeker|連鎖狙い|연쇄파|Enchaînements|Kombos|Combos|Combos
daring|大胆深入|Daring|冒険派|모험파|Audacieux|Wagemutig|Audaz|Ousadia
reader|精算余牌|Card counter|計算派|계산파|Calculateur|Rechner|Calculador|Cálculo
final|看分差出手|Plays the gap|点差重視|점수 차 전략|Selon l’écart|Nach Abstand|Según ventaja|Pela diferença
duelGoal|五轮总分超过小狐|Outscore Fox in five rounds|5回の合計でキツネに勝とう|5라운드 총점으로 여우 이기기|Battez le renard en cinq manches|Nach 5 Runden vor dem Fuchs liegen|Supera al zorro en cinco rondas|Supere a raposa em cinco rodadas
classicGoal|五轮寻宝，争取最高分|Bank as much as you can in five rounds|5回で最高得点を目指そう|5라운드 최고 점수 도전|Visez le record en cinq manches|In 5 Runden zum Rekord|Busca el récord en cinco rondas|Busque o recorde em cinco rodadas
foxRule|双方牌序和补给相同，分别决策。小狐根据余牌、风险和分差行动，结算后公开路线。|Same decks and supplies, separate decisions. Fox weighs risk, remaining cards and the score gap. See both paths after banking.|山札と道具は同じで判断は別。キツネは残り札・危険度・点差で決断。決着後に見比べよう。|같은 덱과 보급품으로 따로 진행해요. 여우는 남은 카드와 위험, 점수 차를 보고 결정해요. 정산 후 비교하세요.|Même pioche et mêmes outils. Le renard tient compte du risque, des cartes et de l’écart. Comparez vos choix après la manche.|Gleicher Stapel und Vorrat. Der Fuchs beachtet Risiko, Restkarten und Punktabstand. Vergleicht eure Wege nach der Runde.|Mismo mazo y recursos. El zorro decide según el riesgo, las cartas y la diferencia. Compara las rutas al acabar la ronda.|Mesmo baralho e recursos. A raposa considera risco, cartas e diferença de pontos. Compare os caminhos após cada rodada.
routes|六程挑战|Six trails|六つの試練|여섯 도전|Six défis|Sechs Pfade|Seis retos|Seis desafios
quest|指定轮数达标且总分达标。翻车轮不计标记。|Meet both targets. Only safe rounds earn marks.|回数と総得点を両方達成。失敗した回は数えません。|횟수와 총점을 모두 달성하세요. 실패한 라운드는 제외돼요.|Atteignez les deux objectifs. Seules les manches sans échec comptent.|Beide Ziele erreichen. Nur sichere Runden zählen für die Marken.|Cumple ambos objetivos. Solo cuentan las rondas sin fallar.|Cumpra as duas metas. Só rodadas sem falha rendem marcas.
clear|清空牌堆|Clear deck|山札を完走|덱 비우기|Épuiser la pioche|Stapel leeren|Vacía el mazo|Zere o baralho
trio|集齐三种宝物|All 3 treasures|宝を3種類|보물 3종|3 trésors différents|3 Schatzarten|3 tesoros distintos|3 tesouros distintos
steady|单轮至少10分|Bank ≥10|10点以上確保|10점 이상 확보|Garder ≥10|≥10 sichern|Guarda ≥10|Guarde ≥10
flare|宝物至少三倍|Treasure ×3 or more|宝を3倍以上に|보물 3배 이상|Trésor ×3 ou plus|Schatz ab ×3|Tesoro ×3 o más|Tesouro ×3 ou mais
rescue|护羽挡险|Use feather|羽で回避|깃털로 방어|Piège paré|Feder rettet|Usa la pluma|Use a pena
crown|单轮胜小狐|Beat Fox this round|その回で勝つ|라운드 승리|Gagner la manche|Runde gewinnen|Gana la ronda|Vença a rodada
seed|牌序编号|Deck code|山札番号|덱 번호|Code de pioche|Stapelnummer|Código del mazo|Código do baralho
daily|今日|Today|今日|오늘|Aujourd’hui|Heute|Hoy|Hoje
random|随机|Random|ランダム|무작위|Aléatoire|Zufall|Al azar|Aleatório
start|开始新局|New game|新しく始める|새 게임|Nouvelle partie|Neues Spiel|Nueva partida|Novo jogo
replace|将替换当前对局|Replaces the current run|今のゲームを終了します|진행 중인 게임을 대체해요|Remplace la partie en cours|Ersetzt das laufende Spiel|Reemplaza la partida actual|Substitui a partida atual
retry|同局重试|Retry deck|同じ山札で再挑戦|같은 덱 재도전|Même pioche|Gleicher Stapel|Mismo mazo|Mesmo baralho
best|最佳|Best|最高|최고|Record|Bestwert|Récord|Recorde
journal|探险手记|Field notes|探検記録|탐험 기록|Carnet|Tagebuch|Diario|Diário
win|挑战成功|Victory|成功|성공|Victoire|Geschafft|Victoria|Vitória
lose|未达目标|Goal missed|未達成|목표 미달|But manqué|Ziel verfehlt|Sin lograr|Meta perdida
tie|平分秋色|Draw|引き分け|무승부|Égalité|Gleichstand|Empate|Empate
lamp|提灯|Lantern|ランタン|등불|Lanterne|Laterne|Farol|Lanterna
feather|护羽|Feather|守り羽|깃털|Plume|Feder|Pluma|Pena
lampRule|下一件宝物 ×2。之前每安全越过一道陷阱再加一倍，最高 ×4。|Next treasure ×2. Each trap survived before it adds one more, up to ×4.|次の宝は2倍。その前に罠を切り抜けるたびに倍率が1増え、最大4倍。|다음 보물 2배. 그 전에 함정을 넘길 때마다 1배씩 추가돼요. 최대 4배예요.|Prochain trésor ×2. Chaque piège surmonté avant lui ajoute un cran, jusqu’à ×4.|Nächster Schatz ×2. Jede zuvor überstandene Falle erhöht den Faktor um 1 bis ×4.|Próximo tesoro ×2. Cada trampa superada antes lo aumenta en uno, hasta ×4.|Próximo tesouro ×2. Cada armadilha superada antes soma um ao multiplicador, até ×4.
featherRule|自动抵消一次重复陷阱，也能让灯火升倍。|Cancels one matching trap automatically. It also feeds the lantern.|重複する罠を一度自動で防ぎ、ランタンの倍率も上げます。|반복 함정을 한 번 자동으로 막고 등불 배수도 올려요.|Annule automatiquement un piège répété, qui renforce aussi la lanterne.|Wehrt eine doppelte Falle automatisch ab. Auch sie verstärkt die Laterne.|Anula automáticamente una trampa repetida, que también aviva el farol.|Anula uma armadilha repetida automaticamente. Ela também fortalece a lanterna.
specialRule|每轮从15张中抽10张，再混入提灯、护羽各一张。|Each round, shuffle a lantern and a feather into 10 of the 15 cards.|15枚から10枚選び、毎回ランタンと守り羽を1枚ずつ加えて切ります。|15장 중 10장을 뽑고 등불과 깃털 한 장씩을 섞어요.|Chaque manche ajoute une lanterne et une plume à 10 des 15 cartes.|Pro Runde kommen Laterne und Feder zu 10 der 15 Karten dazu.|Añade un farol y una pluma a 10 de las 15 cartas en cada ronda.|Em cada rodada misture uma lanterna e uma pena a 10 das 15 cartas.
kit|补给|Tools|道具|도구|Outils|Vorrat|Equipo|Itens
supply|五轮共 3 次。每种每轮限一次。|3 uses over five rounds. Each tool once per round.|5回で計3回。各道具は1ラウンドに1回。|5라운드에 총 3회. 도구별 매 라운드 1회.|3 utilisations en cinq manches. Chaque outil une fois par manche.|3 Einsätze in 5 Runden. Jedes Werkzeug einmal pro Runde.|3 usos en cinco rondas. Una vez por herramienta y ronda.|3 usos em cinco rodadas. Cada item uma vez por rodada.
scout|探牌|Scout|偵察|정찰|Repérer|Spähen|Explorar|Espiar
scoutRule|看顶上两张，可将第一张移到牌底。至少余两张。|See the top two. You may move the first to the bottom. Needs two cards.|上の2枚を見て一番上を底に移せます。残り2枚以上。|위 2장을 보고 첫 장을 맨 아래로 보낼 수 있어요. 2장 이상 필요해요.|Voyez les deux premières cartes et déplacez la première dessous si vous voulez. Deux cartes requises.|Sieh die ersten zwei Karten an. Du darfst die erste nach unten legen. Mindestens zwei nötig.|Mira las dos primeras. Puedes enviar la primera al fondo. Se necesitan dos.|Veja as duas primeiras. Você pode pôr a primeira no fundo. Exige duas cartas.
bury|首张沉底|Move first to bottom|先頭を底へ|첫 장 맨 아래로|Mettre la première dessous|Erste nach unten|Primera al fondo|Primeira para o fundo
keep|保持顺序|Keep order|そのまま|순서 유지|Garder l’ordre|So lassen|Mantener orden|Manter ordem
top|顶|Top|上|위|Haut|Oben|Arriba|Topo
bottom|底|Base|底|아래|Bas|Unten|Fondo|Fundo
seal|封存|Seal|保管|보관|Sceller|Sichern|Sellar|Selar
sealRule|本轮需至少 3 分。扣 2 分，锁住当前余分，翻车也保留。|With at least 3 points, spend 2 and protect the current balance even on a bust.|今の得点が3点以上なら2点を使い、残りを失敗時にも確保。|3점 이상일 때 2점을 써서 지금 남은 점수를 실패해도 지켜요.|Dès 3 points, dépensez-en 2 pour protéger le solde actuel même en cas d’échec.|Ab 3 Punkten zahlst du 2. Den jetzigen Rest behältst du auch bei einer Falle.|Con al menos 3 puntos, gasta 2 para proteger el saldo actual aunque falles.|Com pelo menos 3 pontos, gaste 2 para proteger o saldo atual mesmo se falhar.
floor|保底|Safe|保証|보장|Sauf|Fest|Seguro|Salvo
forecast|下张风险按未知余牌计算，已探明的顶牌按实显示，底牌留到最后。|Risk uses only unknown cards. A known next card is exact. A buried card waits until last.|危険度は未知の札から計算。先頭が既知なら確定、底の札は最後。|위험은 모르는 카드로 계산해요. 다음 카드가 보이면 확정되고 맨 아래는 마지막에 나와요.|Le risque dépend des cartes inconnues. Il est exact si la prochaine est connue. Celle du bas vient en dernier.|Risiko aus unbekannten Karten. Ist die nächste bekannt, gilt ihr Wert. Die unterste kommt zuletzt.|Riesgo según las cartas ocultas. Si se conoce la siguiente es exacto. La del fondo va al final.|O risco considera cartas ocultas. Se a próxima é conhecida, ele é exato. A do fundo vem por último.
delta|再翻一张就收手，平均增减|Mean change if you draw once then bank|あと1枚でやめる場合の平均増減|한 장 더 뽑고 멈출 때 평균 변화|Gain moyen en tirant encore une carte avant l’arrêt|Mittlere Änderung bei genau einem weiteren Zug|Cambio medio al robar una más y parar|Variação média ao virar mais uma e parar
repeatTrap|同类陷阱再现会翻车，护羽可挡一次。|A repeat trap busts you. A feather blocks one.|同じ罠で失敗。守り羽で一度防げます。|같은 함정이면 실패해요. 깃털로 한 번 막아요.|Un piège répété vous fait perdre. Une plume en pare un.|Doppelte Falle beendet die Runde. Eine Feder hilft einmal.|Repetir trampa te hace fallar. La pluma te salva una vez.|Armadilha repetida causa falha. A pena salva uma vez.
rescued|护羽挡住了{name}！|Feather blocked {name}!|守り羽で{name}を回避！|깃털로 {name} 방어!|Plume utilisée contre {name} !|Feder wehrt {name} ab!|¡La pluma bloqueó {name}!|A pena bloqueou {name}!
lit|下一件宝物 ×{n}|Next treasure ×{n}|次の宝 ×{n}|다음 보물 ×{n}|Prochain trésor ×{n}|Nächster Schatz ×{n}|Próximo tesoro ×{n}|Próximo tesouro ×{n}
armed|护羽就绪，可挡一次翻车|Feather ready to block one bust|守り羽で一度防げる|깃털로 한 번 방어 가능|Plume prête à parer un piège|Feder schützt einmal|La pluma te salva una vez|A pena protege uma vez
temporary|存储不可用，本局仅在此页保留。|Storage unavailable. Progress lasts until you leave.|保存できません。このページのみ有効です。|저장 불가. 이 페이지에서만 유지돼요.|Stockage indisponible. Progression limitée à cette page.|Speicher gesperrt. Fortschritt nur auf dieser Seite.|Sin almacenamiento. Solo se conserva en esta página.|Sem armazenamento. Progresso apenas nesta página.
`;
for (const row of additions.trim().split('\n')) {
  const [key,...values] = row.split('|');
  languages.forEach((lang,i) => { messages[lang][key] = values[i]; });
}
BooplandI18n.register('one-more-card',messages);
})();
