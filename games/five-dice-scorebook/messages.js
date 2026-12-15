(() => {
const messages = {
  'zh-CN': {
    title: '五骰记分簿', help: '玩法', helpTitle: '这本记分簿怎么玩', best: '本机最高', round: '回合', rolls: '投掷', sheet: '我的记分簿', total: '合计', roll: '掷骰子', reroll: '重掷', spent: '投掷完毕',
    startHint: '先掷五枚骰子，看看手气。', turnHint: '点骰子保留，或选一栏记分。', allHint: '已全部保留。选一栏，或点骰子放开。', chooseHint: '三掷已用完，选一栏记分。', nextHint: '已记入「{name}」{n} 分。开始下一轮吧。',
    fours: '四点', fives: '五点', sixes: '六点', short: '小顺', long: '大顺', house: '葫芦', five: '五同', chance: '机会',
    faceRule: '每枚 {face} 点计 {face} 分', shortRule: '四连号 · 30 分', longRule: '五连号 · 40 分', houseRule: '三同加一对 · 25 分', fiveRule: '五枚相同 · 50 分', chanceRule: '五枚点数之和',
    keep: '已保留', die: '骰子 {i}，{n} 点', pending: '未填写', preview: '可得 {n} 分', locked: '已锁定，{n} 分', write: '记 {n} 分', zero: '填 0 分', cancel: '取消', close: '知道了',
    help1: '每轮先掷五枚骰子，再最多重掷两次。点骰子保留，再点一次即可放开。', help2: '看记分簿的预估分，点选一栏后确认。组合不符得零分，也可以主动填零。', help3: '每轮填一栏，落笔即锁定。八栏合计就是本局得分。', finished: '八轮记完了', record: '新的本机纪录', again: '再开一局', finalScore: '本局得分'
  },
  en: {
    title: 'Five Dice Scorebook', help: 'How to play', helpTitle: 'How to fill your scorebook', best: 'Personal best', round: 'Round', rolls: 'Rolls', sheet: 'My scorebook', total: 'Total', roll: 'Roll dice', reroll: 'Reroll', spent: 'Rolls used',
    startHint: 'Roll all five dice to begin.', turnHint: 'Tap dice to hold, or pick a line to score.', allHint: 'All held. Pick a line or release a die.', chooseHint: 'All three rolls used. Pick a line to score.', nextHint: '{name} scored {n}. Roll for the next round.',
    fours: 'Fours', fives: 'Fives', sixes: 'Sixes', short: 'Small straight', long: 'Large straight', house: 'Full house', five: 'Five of a kind', chance: 'Chance',
    faceRule: '{face} points per {face}', shortRule: '4 in a row · 30 pts', longRule: '5 in a row · 40 pts', houseRule: 'Triple + pair · 25 pts', fiveRule: '5 alike · 50 pts', chanceRule: 'Sum of all five dice',
    keep: 'Held', die: 'Die {i}, value {n}', pending: 'Empty', preview: '{n} points available', locked: 'Locked at {n} points', write: 'Score {n}', zero: 'Write 0', cancel: 'Cancel', close: 'Got it',
    help1: 'Roll all five dice. You can reroll up to twice. Tap any die to hold it, and tap again to release it.', help2: 'Check the scores beside the open lines, then choose one and confirm. A missed combination scores zero. You can also write zero by choice.', help3: 'Fill one line per round. Inked scores are final. Your total after eight rounds is your score.', finished: 'Eight rounds complete', record: 'New personal best', again: 'Play again', finalScore: 'Final score'
  },
  ja: {
    title: '五つのサイコロ手帳', help: '遊び方', helpTitle: '手帳の使い方', best: '自己ベスト', round: 'ラウンド', rolls: '振った回数', sheet: 'わたしの得点表', total: '合計', roll: 'サイコロを振る', reroll: '振り直す', spent: '残り0回',
    startHint: 'まずは五つのサイコロを振ろう。', turnHint: 'タップでキープ、または記入する欄を選ぼう。', allHint: '全てキープ中。欄を選ぶか、キープを解除しよう。', chooseHint: '3回振ったよ。得点欄を選ぼう。', nextHint: '「{name}」に{n}点を記入。次のラウンドへ。',
    fours: '四の目', fives: '五の目', sixes: '六の目', short: '小ストレート', long: '大ストレート', house: 'フルハウス', five: '五つぞろい', chance: 'チャンス',
    faceRule: '{face}の目1個につき{face}点', shortRule: '4連番 · 30点', longRule: '5連番 · 40点', houseRule: '同じ目3個と2個 · 25点', fiveRule: '全て同じ目 · 50点', chanceRule: '五つの出目の合計',
    keep: 'キープ', die: 'サイコロ{i}、出目{n}', pending: '未記入', preview: '{n}点を記入可能', locked: '{n}点で確定', write: '{n}点を記入', zero: '0点を記入', cancel: '戻る', close: 'わかった',
    help1: '最初に五つ全てを振り、あと2回まで振り直せます。残したいサイコロをタップし、解除するにはもう一度タップします。', help2: '空欄の得点候補を見て、欄を選び確定します。役ができていないと0点です。役ができていても0点を選べます。', help3: '毎ラウンド一つの欄に記入します。確定後は変更できません。8ラウンドの合計で自己ベストに挑戦しましょう。', finished: '全8ラウンド終了', record: '自己ベスト更新', again: 'もう一局', finalScore: '今回の得点'
  },
  ko: {
    title: '다섯 주사위 점수첩', help: '게임 방법', helpTitle: '점수첩 쓰는 법', best: '개인 최고', round: '라운드', rolls: '굴린 횟수', sheet: '나의 점수첩', total: '합계', roll: '주사위 굴리기', reroll: '다시 굴리기', spent: '굴리기 끝',
    startHint: '주사위 다섯 개를 굴려 보세요.', turnHint: '주사위를 눌러 보관하거나 점수 칸을 고르세요.', allHint: '모두 보관 중이에요. 칸을 고르거나 보관을 해제하세요.', chooseHint: '세 번 다 굴렸어요. 점수 칸을 고르세요.', nextHint: '{name}에 {n}점 기록. 다음 라운드를 시작하세요.',
    fours: '4의 눈', fives: '5의 눈', sixes: '6의 눈', short: '작은 스트레이트', long: '큰 스트레이트', house: '풀하우스', five: '같은 눈 다섯', chance: '찬스',
    faceRule: '{face}의 눈 하나당 {face}점', shortRule: '연속된 눈 4개 · 30점', longRule: '연속된 눈 5개 · 40점', houseRule: '같은 눈 3개와 한 쌍 · 25점', fiveRule: '모두 같은 눈 · 50점', chanceRule: '모든 주사위 눈의 합',
    keep: '보관', die: '{i}번 주사위, {n}의 눈', pending: '빈칸', preview: '예상 점수 {n}점', locked: '{n}점으로 확정', write: '{n}점 기록', zero: '0점 기록', cancel: '취소', close: '확인',
    help1: '주사위 다섯 개를 굴린 뒤 두 번까지 다시 굴릴 수 있어요. 남길 주사위를 누르고, 풀려면 다시 누르세요.', help2: '빈칸에 표시된 예상 점수를 보고 한 칸을 골라 확정하세요. 조합이 맞지 않으면 0점이고, 원하면 직접 0점을 쓸 수도 있어요.', help3: '라운드마다 한 칸을 채우면 점수가 확정돼요. 여덟 칸의 합계가 최종 점수예요.', finished: '여덟 라운드 완료', record: '개인 최고 기록', again: '다시 하기', finalScore: '최종 점수'
  },
  fr: {
    title: 'Le carnet des cinq dés', help: 'Règles', helpTitle: 'Comment remplir le carnet', best: 'Record personnel', round: 'Manche', rolls: 'Lancers', sheet: 'Mon carnet', total: 'Total', roll: 'Lancer les dés', reroll: 'Relancer', spent: 'Lancers épuisés',
    startHint: 'Lancez les cinq dés pour commencer.', turnHint: 'Touchez les dés à garder ou choisissez une ligne.', allHint: 'Tous gardés. Choisissez une ligne ou libérez un dé.', chooseHint: 'Trois lancers effectués. Choisissez une ligne.', nextHint: '{name} rapporte {n}. À la manche suivante !',
    fours: 'Les quatre', fives: 'Les cinq', sixes: 'Les six', short: 'Petite suite', long: 'Grande suite', house: 'Full', five: 'Cinq identiques', chance: 'Chance',
    faceRule: '{face} pts par dé de {face}', shortRule: 'Suite de 4 · 30 pts', longRule: 'Suite de 5 · 40 pts', houseRule: 'Brelan + paire · 25 pts', fiveRule: '5 dés identiques · 50 pts', chanceRule: 'Somme des cinq dés',
    keep: 'Gardé', die: 'Dé {i}, valeur {n}', pending: 'Case libre', preview: '{n} points possibles', locked: 'Bloqué à {n} points', write: 'Marquer {n}', zero: 'Inscrire 0', cancel: 'Annuler', close: 'Compris',
    help1: 'Lancez les cinq dés, puis relancez jusqu’à deux fois. Touchez un dé pour le garder et touchez-le à nouveau pour le libérer.', help2: 'Consultez les points proposés, choisissez une ligne et confirmez. Une combinaison manquée vaut zéro. Vous pouvez aussi choisir de marquer zéro.', help3: 'Remplissez une ligne par manche. Chaque inscription est définitive. Votre score est le total des huit lignes.', finished: 'Huit manches terminées', record: 'Nouveau record', again: 'Rejouer', finalScore: 'Score final'
  },
  de: {
    title: 'Fünf Würfel im Heft', help: 'Spielregeln', helpTitle: 'So füllst du dein Heft', best: 'Bestleistung', round: 'Runde', rolls: 'Würfe', sheet: 'Mein Wertungsheft', total: 'Summe', roll: 'Würfeln', reroll: 'Neu würfeln', spent: 'Würfe verbraucht',
    startHint: 'Wirf zum Start alle fünf Würfel.', turnHint: 'Tippe Würfel zum Behalten an oder wähle eine Zeile.', allHint: 'Alle behalten. Wähle eine Zeile oder gib einen Würfel frei.', chooseHint: 'Drei Würfe verbraucht. Wähle eine Zeile.', nextHint: '{name} bringt {n} Punkte. Auf zur nächsten Runde!',
    fours: 'Vierer', fives: 'Fünfer', sixes: 'Sechser', short: 'Kleine Straße', long: 'Große Straße', house: 'Full House', five: 'Fünfling', chance: 'Chance',
    faceRule: '{face} Pkt. je {face}er', shortRule: '4 in Folge · 30 Pkt.', longRule: '5 in Folge · 40 Pkt.', houseRule: 'Drilling + Paar · 25 Pkt.', fiveRule: '5 gleiche · 50 Pkt.', chanceRule: 'Alle Augen addieren',
    keep: 'Bleibt', die: 'Würfel {i}, Augenzahl {n}', pending: 'Frei', preview: '{n} Punkte möglich', locked: '{n} Punkte eingetragen', write: '{n} eintragen', zero: '0 eintragen', cancel: 'Abbrechen', close: 'Verstanden',
    help1: 'Wirf alle fünf Würfel. Du darfst bis zu zweimal nachwürfeln. Tippe einen Würfel zum Behalten an. Ein weiterer Tipp gibt ihn wieder frei.', help2: 'Prüfe die möglichen Punkte, wähle eine Zeile und bestätige. Ohne passende Kombination gibt es null Punkte. Du darfst auch freiwillig eine Null eintragen.', help3: 'Fülle pro Runde eine Zeile. Jeder Eintrag ist endgültig. Nach acht Runden zählt die Summe aller Zeilen.', finished: 'Acht Runden gespielt', record: 'Neuer Bestwert', again: 'Noch eine Partie', finalScore: 'Endstand'
  },
  es: {
    title: 'El cuaderno de cinco dados', help: 'Cómo jugar', helpTitle: 'Cómo llenar el cuaderno', best: 'Récord personal', round: 'Ronda', rolls: 'Tiradas', sheet: 'Mi cuaderno', total: 'Total', roll: 'Tirar los dados', reroll: 'Volver a tirar', spent: 'Sin tiradas',
    startHint: 'Tira los cinco dados para empezar.', turnHint: 'Toca los dados que quieras guardar o elige una casilla.', allHint: 'Todos guardados. Elige una casilla o suelta un dado.', chooseHint: 'Has usado las tres tiradas. Elige una casilla.', nextHint: '{name} suma {n}. Tira para la siguiente ronda.',
    fours: 'Cuatros', fives: 'Cincos', sixes: 'Seises', short: 'Escalera corta', long: 'Escalera larga', house: 'Full', five: 'Cinco iguales', chance: 'Azar',
    faceRule: '{face} pts por cada {face}', shortRule: '4 seguidos · 30 pts', longRule: '5 seguidos · 40 pts', houseRule: 'Trío + pareja · 25 pts', fiveRule: '5 iguales · 50 pts', chanceRule: 'Suma de los cinco dados',
    keep: 'Guardado', die: 'Dado {i}, valor {n}', pending: 'Vacía', preview: '{n} puntos posibles', locked: '{n} puntos anotados', write: 'Anotar {n}', zero: 'Anotar 0', cancel: 'Cancelar', close: 'Entendido',
    help1: 'Tira los cinco dados. Puedes volver a tirar hasta dos veces. Toca un dado para guardarlo y tócalo otra vez para soltarlo.', help2: 'Mira los puntos posibles en las casillas libres. Elige una y confirma. Si no logras la combinación, vale cero. También puedes anotar cero por elección.', help3: 'Rellena una casilla por ronda. Una vez anotada, queda cerrada. La suma de las ocho casillas es tu puntuación final.', finished: 'Ocho rondas completas', record: 'Nuevo récord personal', again: 'Jugar de nuevo', finalScore: 'Puntuación final'
  },
  'pt-BR': {
    title: 'Caderno dos cinco dados', help: 'Como jogar', helpTitle: 'Como preencher o caderno', best: 'Recorde pessoal', round: 'Rodada', rolls: 'Jogadas', sheet: 'Meu caderno', total: 'Total', roll: 'Rolar os dados', reroll: 'Rolar de novo', spent: 'Sem jogadas',
    startHint: 'Role os cinco dados para começar.', turnHint: 'Toque nos dados para guardar ou escolha uma linha.', allHint: 'Todos guardados. Escolha uma linha ou solte um dado.', chooseHint: 'Você usou as três jogadas. Escolha uma linha.', nextHint: '{name} valeu {n}. Role para a próxima rodada.',
    fours: 'Quatros', fives: 'Cincos', sixes: 'Seis', short: 'Sequência curta', long: 'Sequência longa', house: 'Full house', five: 'Cinco iguais', chance: 'Chance',
    faceRule: '{face} pts por dado de {face}', shortRule: '4 em sequência · 30 pts', longRule: '5 em sequência · 40 pts', houseRule: 'Trinca + par · 25 pts', fiveRule: '5 iguais · 50 pts', chanceRule: 'Soma dos cinco dados',
    keep: 'Guardado', die: 'Dado {i}, valor {n}', pending: 'Livre', preview: '{n} pontos possíveis', locked: '{n} pontos registrados', write: 'Marcar {n}', zero: 'Marcar 0', cancel: 'Cancelar', close: 'Entendi',
    help1: 'Role os cinco dados. Você pode rolar de novo até duas vezes. Toque em um dado para guardá-lo e toque novamente para soltá-lo.', help2: 'Veja os pontos possíveis nas linhas em branco. Escolha uma e confirme. Se a combinação não sair, ela vale zero. Você também pode optar por marcar zero.', help3: 'Preencha uma linha por rodada. Depois de anotada, a pontuação fica travada. A soma das oito linhas é seu placar final.', finished: 'Oito rodadas completas', record: 'Novo recorde pessoal', again: 'Jogar de novo', finalScore: 'Pontuação final'
  }
};
const extra = {
  order: ['换栏复算','Reassign lines','欄を入れ替える','칸 재배치','Réaffecter','Neu zuordnen','Redistribuir','Redistribuir'],
  orderNote: ['固定每轮最终骰面，看看事后怎样分栏得分最高。原成绩不变。','Best allocation in hindsight with the same final dice each round. Your score stays unchanged.','各回の最後の出目で、事後に最良の組み合わせを計算します。実際の点数は変わりません。','각 라운드의 마지막 눈을 유지한 채 최선의 칸 배치를 계산해요. 실제 점수는 그대로예요.','Meilleure répartition après coup avec les mêmes dés finaux. Le score reste inchangé.','Beste Zuordnung im Rückblick mit denselben Endwürfen. Dein Ergebnis bleibt bestehen.','La mejor asignación a posteriori con los mismos dados finales. Tu puntuación no cambia.','Melhor distribuição em retrospecto com os mesmos dados finais. Sua pontuação não muda.'],
  ink: ['落笔后本轮结束，该栏锁定。','Writing ends the round and locks this line.','記入するとこの欄が確定し、ラウンドが終わります。','기록하면 칸이 잠기고 라운드가 끝나요.','Le choix bloque la ligne et termine la manche.','Eintragen sperrt die Zeile und beendet die Runde.','Anotar cierra la casilla y termina la ronda.','Marcar trava a linha e encerra a rodada.'],
  modes: ["玩法模式","Modes","モード","모드","Modes","Modi","Modos","Modos"],
  solo: ["自由局","Solo","ひとり","혼자","Solo","Solo","Solo","Solo"],
  fox: ["赤狐","Fox","キツネ","여우","Renard","Fuchs","Zorro","Raposa"],
  owl: ["夜枭","Owl","フクロウ","부엉이","Hibou","Eule","Búho","Coruja"],
  foxStyle: ["只争本轮最高期望分","Maximizes this round’s average","今のラウンドの期待値を優先","이번 라운드 기대점수 우선","Vise le meilleur gain moyen de la manche","Maximiert den Rundenerwartungswert","Maximiza la media de esta ronda","Maximiza a média da rodada"],
  owlStyle: ["为整局最高期望分留栏","Plans for the best expected total","最終得点の期待値を優先","최종 기대점수 우선","Vise le meilleur total moyen","Plant für die höchste erwartete Summe","Busca la mejor media final","Busca a melhor média final"],
  fair: ["对战共用每轮每列的骰序。电脑看不到后续点数，双方都落笔后揭晓。","Both sides get the same rolls by round and position. Rivals cannot see future throws. Scores appear after both write.","各回の同じ位置に同じ出目。相手は先の目を読めず、双方の記入後に公開。","같은 라운드와 위치에 같은 눈이 나와요. 상대는 다음 눈을 모르며 양쪽 기록 후 결과가 보여요.","Mêmes jets par manche et par dé. L’adversaire ignore la suite. Résultat après les deux choix.","Gleiche Würfe je Runde und Position. Der Gegner kennt keine künftigen Würfe. Auflösung nach beiden Einträgen.","Mismas tiradas por ronda y posición. El rival no conoce el futuro. Se revela al anotar ambos.","Mesmas jogadas por rodada e posição. O rival não vê o futuro. Resultado após os dois marcarem."],
  seed: ["种子挑战","Seed challenge","シード挑戦","시드 도전","Défi à code","Code-Partie","Reto con código","Desafio com código"],
  seedInfo: ["相同种子固定每轮每列点数。输入 1–16 位字母、数字或短横线。","Same code, same throws per round and position. Use 1–16 letters A–Z, digits or hyphens.","同じコードなら各回・各位置で同じ出目。半角英数字とハイフンで1～16文字。","같은 코드는 라운드와 위치별로 눈이 같아요. 영문, 숫자, 하이픈 1~16자.","Même code, mêmes jets par manche et position. 1 à 16 lettres A–Z, chiffres ou tirets.","Gleicher Code, gleiche Würfe je Runde und Position. 1–16 Zeichen aus A–Z, Ziffern oder Bindestrich.","Mismo código, mismas tiradas por ronda y posición. Usa 1–16 letras A–Z, dígitos o guiones.","Mesmo código, mesmas jogadas por rodada e posição. Use 1–16 letras A–Z, dígitos ou hífens."],
  today: ["今日种子","Today’s seed","今日のコード","오늘의 시드","Code du jour","Tagescode","Código de hoy","Código de hoje"],
  task: ["残局","Endgame","詰め問題","끝내기","Finale","Endspiel","Final","Final"],
  forecast: ["看骰序","Forecast","出目表","눈 미리 보기","Prévision","Vorschau","Previsión","Previsão"],
  taskRule: ["只填亮起的栏，每栏须得分。重掷次数全题共用。表中每列对应一枚骰子，保留会跳过该列的新点数。","Score above zero on every active line. Rerolls are shared across rounds. Each column is one die. Holding skips its next value.","有効な欄すべてで1点以上。振り直しは全回共通。表の各列が各サイコロに対応し、キープすると次の目を飛ばす。","활성 칸마다 1점 이상 얻으세요. 다시 굴리기 횟수는 전 라운드 공용이에요. 각 열은 주사위 한 개로, 보관하면 다음 눈을 건너뛰어요.","Marquez sur chaque ligne active. Relances partagées entre manches. Une colonne par dé. Garder un dé saute sa prochaine valeur.","Jede aktive Zeile muss Punkte bringen. Alle Runden teilen sich die Nachwürfe. Jede Spalte ist ein Würfel. Behalten überspringt den nächsten Wert.","Puntúa en cada casilla activa. Las rondas comparten repeticiones. Cada columna es un dado. Guardarlo salta el valor siguiente.","Pontue em cada linha ativa. As rodadas dividem as novas jogadas. Cada coluna é um dado. Guardá-lo pula o próximo valor."],
  last: ["最后填 {name}","End with {name}","最後は{name}","마지막은 {name}","Finir par {name}","Zuletzt {name}","Termina con {name}","Termine com {name}"],
  budget: ["共余 {n} 次重掷","{n} rerolls left in all","残り計{n}回","전체 재굴림 {n}회","{n} relances en tout","{n} Nachwürfe übrig","Quedan {n} repeticiones","Restam {n} repetições"],
  goal: ["目标","Goal","目標","목표","Cible","Ziel","Meta","Meta"],
  peak: ["满星","Perfect","満点","만점","Parfait","Perfekt","Perfecto","Perfeito"],
  hint: ["提示一步","One hint","ヒント","힌트","Indice","Tipp","Pista","Dica"],
  impossible: ["这条路线已无法达标。试着把重掷留给别的栏。","Target out of reach. Try saving rerolls for another line.","もう目標には届きません。別の欄に振り直しを残してみよう。","목표에 닿을 수 없어요. 다른 칸에 다시 굴릴 기회를 남겨 보세요.","Objectif hors de portée. Gardez des relances pour une autre ligne.","Ziel unerreichbar. Spare Nachwürfe für eine andere Zeile.","Meta imposible. Reserva repeticiones para otra casilla.","Meta fora de alcance. Guarde jogadas para outra linha."],
  won: ["胜出","Victory","勝利","승리","Victoire","Sieg","Victoria","Vitória"],
  lost: ["惜败","Defeat","敗北","패배","Défaite","Niederlage","Derrota","Derrota"],
  tie: ["平局","Draw","引き分け","무승부","Égalité","Remis","Empate","Empate"],
  cleared: ["达标","Cleared","クリア","성공","Réussi","Geschafft","Logrado","Concluído"],
  failed: ["未达标","Missed goal","目標未達","목표 미달","Cible manquée","Ziel verfehlt","Meta fallida","Meta perdida"],
  noZero: ["不可有零分","No zeros","0点不可","0점 금지","Aucun zéro","Keine Null","Sin ceros","Sem zeros"],
  next: ["下一题","Next puzzle","次の問題","다음 문제","Défi suivant","Weiter","Siguiente","Próximo"],
  pause: ["暂停","Pause","一時停止","일시정지","Pause","Pause","Pausa","Pausa"],
  resume: ["继续","Resume","再開","계속","Reprendre","Weiter","Seguir","Continuar"],
  saved: ["已自动保存","Saved automatically","自動保存済み","자동 저장됨","Sauvegarde automatique","Automatisch gespeichert","Guardado automático","Salvo automaticamente"],
  offline: ["仅本页保留进度","Progress lasts in this tab only","このページのみで保存","현재 페이지에서만 유지","Cette page uniquement","Nur auf dieser Seite gespeichert","Solo en esta página","Só nesta página"],
  start: ["开局","Start","開始","시작","Jouer","Start","Jugar","Jogar"],
  restart: ["重试","Retry","再挑戦","재도전","Réessayer","Erneut","Reintentar","Tentar de novo"],
  replace: ["新局将替换当前进度。","Starting will replace this game.","進行中のゲームを上書きします。","현재 진행 상황을 덮어씁니다.","La partie en cours sera remplacée.","Das laufende Spiel wird ersetzt.","Se reemplazará la partida actual.","A partida atual será substituída."],
  history: ["复盘","Review","振り返り","복기","Bilan","Rückblick","Repaso","Revisão"],
  archive: ["最近六局","Last six games","最近の6局","최근 6판","Six dernières parties","Letzte sechs Spiele","Últimas seis partidas","Últimas seis partidas"],
  empty: ["记下一栏后，可查看每掷点数和保留选择。","Score a line to review every roll and hold.","記入後に出目とキープを確認できます。","기록 후 각 눈과 보관을 확인하세요.","Marquez pour revoir les jets et dés gardés.","Nach dem Eintragen siehst du Würfe und gehaltene Würfel.","Anota para revisar tiradas y dados guardados.","Marque para rever jogadas e dados guardados."],
  compare: ["比一比","Compare","比較","비교","Comparer","Vergleich","Comparar","Comparar"],
  recommend: ["建议","Suggestion","おすすめ","추천","Conseil","Tipp","Sugerencia","Sugestão"],
  estimate: ["按公平骰计算整局预计总分，含已得分。百分比是照当前留法再掷一次，该栏能得分的概率。","Expected final score with fair dice, including points banked. Percentages show the chance of scoring on each line after one more roll with your current holds.","公平なサイコロでの最終得点の期待値（記入済みを含む）。％は今のキープであと1回振ったときに各欄で得点できる確率。","기록한 점수를 포함한 공정한 주사위의 최종 기대점수예요. %는 현재 보관대로 한 번 더 굴려 해당 칸에 득점할 확률이에요.","Total moyen avec des dés équilibrés, acquis inclus. Le % indique la chance de marquer sur la ligne après une relance avec les dés gardés.","Erwartete Endsumme mit fairen Würfeln, inklusive bisheriger Punkte. % zeigt die Chance auf Punkte je Zeile nach einem weiteren Wurf mit aktueller Auswahl.","Total final esperado con dados justos, incluido lo anotado. El % indica la probabilidad de puntuar en cada casilla tras otra tirada con la selección actual.","Total final esperado com dados justos, incluindo os pontos atuais. A % indica a chance de pontuar na linha após mais uma jogada com a seleção atual."],
  now: ["现在记","Score now","今記入","지금 기록","Inscrire","Eintragen","Anotar","Marcar"],
  expected: ["预计总分","Est. total","予想合計","예상 합계","Total prévu","Prognose","Total prev.","Total prev."],
  current: ["按当前留法","Current holds","今のキープ","현재 보관","Choix actuel","Aktuelle Wahl","Selección actual","Seleção atual"],
  use: ["按此留骰","Use holds","この通りキープ","이대로 보관","Appliquer","Übernehmen","Aplicar","Aplicar"],
  release: ["全放开","Release all","全解除","모두 해제","Tout libérer","Alle lösen","Soltar todo","Soltar todos"],
  warning: ["记入后锁定，剩余投掷作废。","Final entry. Unused rolls expire.","確定後は変更不可。残りの投げは失効。","기록 후 변경 불가. 남은 기회는 사라져요.","Choix définitif. Lancers restants perdus.","Endgültiger Eintrag. Restwürfe verfallen.","Anotación definitiva. Pierdes las tiradas restantes.","Registro definitivo. Jogadas restantes expiram."],
  zeroConfirm: ["确认放弃 {n} 分？","Give up {n} points?","{n}点を放棄しますか？","{n}점을 포기할까요?","Renoncer à {n} points ?","{n} Punkte aufgeben?","¿Renunciar a {n} puntos?","Desistir de {n} pontos?"],
  retrySame: ["重试同一种子","Retry this seed","同じシードで再挑戦","같은 시드로 재도전","Rejouer ce code","Code wiederholen","Repetir código","Repetir código"],
  keyboard: ["键盘 1–5 留骰，R 重掷，C 比较，P 暂停。","Keys 1–5 hold, R rolls, C compares, P pauses.","1～5でキープ、Rで振る、Cで比較、Pで一時停止。","1~5 보관, R 굴리기, C 비교, P 일시정지.","1–5 garder, R lancer, C comparer, P pause.","1–5 halten, R würfeln, C vergleichen, P Pause.","1–5 guardar, R tirar, C comparar, P pausa.","1–5 guardar, R rolar, C comparar, P pausa."],
  lock: ["保留到最后","Reserved for last","最後の欄","마지막 칸","En dernier","Zuletzt","Al final","No final"],
  againHint: ["重掷没保留的骰子，或选一栏记分。","Reroll free dice or score a line.","残りを振るか、欄を選ぼう。","남은 주사위를 굴리거나 기록하세요.","Relancez les dés libres ou marquez.","Neu würfeln oder eintragen.","Vuelve a tirar o anota.","Role os livres ou marque."],
  pick: ["请选一栏记分","Choose a line to score","欄を選ぼう","기록할 칸 선택","Choisissez une ligne","Zeile wählen","Elige una casilla","Escolha uma linha"]
};
["zh-CN","en","ja","ko","fr","de","es","pt-BR"].forEach((locale,i) => {
  for (const [k,v] of Object.entries(extra)) messages[locale][k] = v[i];
});
BooplandI18n.register('fiveDice', messages);
})();
