(() => {
const languages=['zh-CN','en','ja','ko','fr','de','es','pt-BR'];
const messages=Object.fromEntries(languages.map(key=>[key,{}]));
const rows=`title|指尖羽毛球|Fingertip Badminton|指先バドミントン|손끝 배드민턴|Badminton du bout des doigts|Fingerspitzen-Badminton|Bádminton al toque|Badminton na ponta dos dedos
alt|左边的小猫是你，自动跑位|Your cat runs automatically on the left|左の猫が自動で動きます|왼쪽 고양이가 자동으로 움직여요|Votre chat se déplace seul à gauche|Deine Katze läuft links von selbst|Tu gato se mueve solo a la izquierda|Seu gato se move sozinho à esquerda
you|你|You|あなた|나|Vous|Du|Tú|Você
help|打法|How to play|遊び方|게임 방법|Règles|Spielhilfe|Cómo jugar|Como jogar
pause|暂停|Pause|一時停止|일시 정지|Pause|Pause|Pausa|Pausa
resume|继续|Resume|続ける|계속|Reprendre|Weiter|Continuar|Continuar
close|关闭|Close|閉じる|닫기|Fermer|Schließen|Cerrar|Fechar
restart|重打本场|Restart match|この試合をやり直す|이번 경기 다시 시작|Rejouer ce match|Spiel neu starten|Reiniciar partido|Reiniciar partida
retry|再来一场|Play again|もう一度|다시 하기|Rejouer|Nochmal|Jugar de nuevo|Jogar de novo
again|再挑战|Retry|再挑戦|재도전|Réessayer|Neu versuchen|Reintentar|Tentar de novo
next|下一轮|Next round|次の試合|다음 라운드|Tour suivant|Nächste Runde|Siguiente ronda|Próxima rodada
choose|选择比赛|Choose a game|試合を選ぶ|경기 선택|Choisir un match|Spiel wählen|Elegir partida|Escolher partida
m0|落点练习|Target drill|狙い打ち|표적 연습|Cibles|Zieltraining|Puntería|Treino de mira
m1|友谊赛|Friendly|フリー対戦|친선전|Match amical|Freies Spiel|Amistoso|Amistoso
m2|锦标赛|Cup|大会|토너먼트|Tournoi|Turnier|Torneo|Torneio
p0|栗熊|Bruno|マロン|밤곰|Bruno|Bruno|Bruno|Bruno
p1|绒兔|Mimi|ミミ|미미|Mimi|Mimi|Mimi|Mimi
p2|赤狐|Fenn|フェン|페니|Fenn|Fenn|Fenn|Fenn
p3|墨团|Bao|バオ|바오|Bao|Bao|Bao|Bao
p4|豆豆|Pip|ピップ|두두|Pip|Pip|Pip|Pip
style0|入门 · 守后场|Easy · Deep clears|初級・奥を守る|초급 · 후방 수비|Facile · Fond|Leicht · Weit|Fácil · Fondo|Fácil · Fundo
style1|灵巧 · 网前吊球|Agile · Net play|技巧・ネット前|민첩 · 네트|Agile · Filet|Flink · Netz|Ágil · Red|Ágil · Rede
style2|强攻 · 抢高点|Attack · Smashes|強打・スマッシュ|공격 · 스매시|Attaque · Smash|Angriff · Smash|Ataque · Remate|Ataque · Smash
style3|高手 · 抓空当|Expert · Counters|上級・逆を突く|고수 · 역습|Expert · Contre|Profi · Konter|Experto · Contra|Mestre · Contra
clear|高远球|Clear|クリア|클리어|Dégagé|Clear|Despeje|Clear
drop|吊球|Drop|ドロップ|드롭|Amorti|Drop|Dejada|Drop
smash|扣杀|Smash|スマッシュ|스매시|Smash|Smash|Remate|Smash
serve|你发球 · 点高远球或吊球|Serve · Tap Clear or Drop|サーブはクリアかドロップ|클리어나 드롭으로 서브|Service · Dégagé ou amorti|Aufschlag · Clear oder Drop|Saca con despeje o dejada|Saque com clear ou drop
receive|对方发球 · 轻点接发|Their serve · Tap to start|相手のサーブ・タップで開始|상대 서브 · 눌러서 시작|Service adverse · Touchez|Gegner serviert · Tippen|Saca el rival · Toca para empezar|Saque rival · Toque para iniciar
feed|点任一键喂球|Tap any shot to start|どのボタンでも開始|아무 샷이나 눌러 시작|Touchez un coup pour lancer|Zum Start Schlag antippen|Toca un golpe para empezar|Toque em um golpe para iniciar
wait|看球 · 等绿圈|Wait for the green ring|緑の輪を待とう|초록 링을 기다려요|Attendez le cercle vert|Auf grünen Ring warten|Espera el aro verde|Espere o aro verde
now|现在击球！|Hit now!|今だ！|지금 쳐요!|Frappez !|Jetzt schlagen!|¡Golpea ya!|Bata agora!
release|松手击球！|Release now!|指を離す！|지금 떼세요!|Relâchez !|Loslassen!|¡Suelta!|Solte!
aim|按住球技左右拖，松手击球|Drag a shot left or right · Release to hit|左右にドラッグして離すと打つ|좌우로 끌고 놓아 치세요|Glissez à gauche ou à droite et lâchez|Seitlich ziehen und loslassen|Arrastra a los lados y suelta|Arraste para os lados e solte
auto|自动跑位 · 绿圈出现时击球|Auto-run · Hit inside the green ring|自動移動・緑の輪で打つ|자동 이동 · 초록 링에 맞춰요|Course auto · Frappez dans le cercle|Auto-Lauf · Im grünen Ring schlagen|Carrera automática · Golpea en el aro|Corrida automática · Bata no aro
target|{shot} · 瞄准金圈|{shot} · Aim for gold|{shot}で金の輪へ|{shot} · 금색 링 조준|{shot} · Visez le cercle doré|{shot} · Zum goldenen Ring|{shot} · Al aro dorado|{shot} · Mire no aro dourado
leave|要出界 · 让球|Going out · Leave it|アウト・見送ろう|아웃 · 보내세요|Dehors · Laissez filer|Aus · Durchlassen|Va fuera · Déjala|Vai sair · Deixe passar
sweet|好球！|Perfect!|ナイス！|완벽해요!|Parfait !|Perfekt!|¡Perfecto!|Perfeito!
early|太早了|Too early|早すぎる|너무 빨라요|Trop tôt|Zu früh|Muy pronto|Muito cedo
late|慢了一步|Too late|遅すぎる|늦었어요|Trop tard|Zu spät|Muy tarde|Muito tarde
low|球太低 · 挑起|Low · Lifted|低いのでロブ|낮아서 띄웠어요|Trop bas · Lob|Zu tief · Lob|Baja · Globo|Baixa · Lob
net|下网|Net|ネット|네트|Filet|Netz|Red|Rede
short|发球过短|Short serve|サーブが短い|짧은 서브|Service trop court|Aufschlag zu kurz|Saque corto|Saque curto
in|界内|In|イン|인|Dedans|Im Feld|Dentro|Dentro
out|出界|Out|アウト|아웃|Dehors|Aus|Fuera|Fora
miss|未接到|Missed|空振り|놓쳤어요|Manqué|Verpasst|Sin devolver|Errou
wrong|球技不符|Wrong shot|打ち方が違う|다른 샷이에요|Mauvais coup|Falscher Schlag|Golpe incorrecto|Golpe errado
bull|命中！|On target!|命中！|명중!|Dans le mille !|Treffer!|¡Acierto!|Acertou!
wide|偏离目标|Off target|的の外|표적 밖|Hors cible|Daneben|Fuera del aro|Fora do alvo
point|{name}得分|{name} +1|{name}の得点|{name} 득점|{name} +1|{name} +1|{name} +1|{name} +1
goal|抢 5 分|First to 5|5点先取|5점 선취|En 5 pts|Bis 5|A 5 puntos|Até 5
deuce|平分|Deuce|デュース|듀스|Égalité|Einstand|Iguales|Empate
match|赛点|Match point|マッチ点|매치 포인트|Balle de match|Matchball|Punto final|Match point
win|你赢了！|You win!|勝利！|승리!|Victoire !|Gewonnen!|¡Ganaste!|Vitória!
lose|惜败|You lost|敗北|패배|Défaite|Verloren|Perdiste|Derrota
champ|锦标赛冠军！|Cup champion!|優勝！|우승!|Tournoi gagné !|Turniersieg!|¡Campeón!|Campeão!
rally|本回合 {n} 拍|Rally of {n}|ラリー {n} 打|랠리 {n}타|Échange de {n} coups|Ballwechsel mit {n} Schlägen|Intercambio de {n} golpes|Troca de {n} golpes
stats|最长 {n} 拍 · 完美 {p} 次|Longest rally {n} · Perfect {p}|最長 {n} 打・ナイス {p} 回|최장 {n}타 · 완벽 {p}회|Record {n} frappes · Parfaits {p}|Längster Ballwechsel {n} · Perfekt {p}|Racha de {n} golpes · Perfectos {p}|Maior troca {n} · Perfeitos {p}
record|练习最佳 {n}/9 · 冠军 {c} 次|Drill best {n}/9 · Cups {c}|練習ベスト {n}/9・優勝 {c} 回|연습 최고 {n}/9 · 우승 {c}회|Cibles {n}/9 · Coupes {c}|Training {n}/9 · Pokale {c}|Mejor marca {n}/9 · Copas {c}|Melhor treino {n}/9 · Taças {c}
replace|新比赛将替换当前进度|Starting over replaces this match|今の試合を終了して開始|새 경기로 교체됩니다|Le match actuel sera remplacé|Ersetzt das aktuelle Spiel|Se sustituirá la partida|Substitui a partida atual
storage|无法保存，只保留本页进度|Progress lasts until you leave|保存できません。ページ内のみ有効|페이지를 닫으면 저장되지 않아요|Sauvegarde limitée à cette page|Speicherung nur bis zum Verlassen|Solo se guarda en esta página|Salvo apenas nesta página
rules1|对战每次来球只能挥一次。等绿圈亮起再点，或提前按住，左右拖动瞄准后松手。|One swing per return in matches. Tap in the green ring or hold, aim sideways and release.|対戦は一球に一振り。緑の輪でタップ、または長押しで左右に狙って離そう。|대전은 공마다 한 번만 쳐요. 초록 링에서 누르거나 길게 눌러 좌우로 조준한 뒤 떼세요.|Un coup par retour en match. Touchez au cercle vert ou maintenez, visez de côté et lâchez.|Im Match ein Schlag pro Rückspiel. Im grünen Ring tippen oder halten, seitlich zielen und loslassen.|Un golpe por devolución en partido. Toca en el aro verde o mantén, apunta a los lados y suelta.|Na partida, uma tentativa por devolução. Toque no aro verde ou segure, mire para os lados e solte.
pushBack|对手已上网，试试高远球|They’re at the net. Clear deep!|前に来たらクリアで奥へ|상대가 앞에 있어요. 멀리 쳐요|Au filet ? Dégagez au fond !|Gegner am Netz? Spiel weit!|Rival en la red. ¡Al fondo!|Rival na rede. Jogue no fundo!
rules2|高远球压底线，吊球落网前。高点扣杀，球低时改挑球。跑动和扣杀耗体力，每分重置。虚圈预示落点。|Clear deep, drop short, smash high balls. Low smashes turn into lifts. Running and smashing drain stamina until the next point. Dashes mark the landing.|クリアは奥、ドロップは手前。低いスマッシュはロブに。走行と強打で体力が減り、毎点回復。点線は落下点。|클리어는 뒤로, 드롭은 앞으로. 낮은 스매시는 띄워요. 달리기와 강타로 줄어든 체력은 매 점 회복돼요. 점선은 낙하지점이에요.|Dégagé au fond, amorti au filet, smash en hauteur ou lob si trop bas. Course et smash fatiguent pour ce point. Les pointillés indiquent la chute.|Clear weit, Drop kurz, Smash hoch ansetzen. Tiefe Bälle werden gelobt. Laufen und Smash kosten Kraft bis zum nächsten Punkt. Gestrichelt ist das Ziel.|Despeje al fondo, dejada a la red y remate en alto. Abajo sale un globo. Correr y rematar cansan hasta el próximo punto. El trazo marca la caída.|Clear no fundo, drop curto, smash no alto ou lob se baixo. Corridas e ataques cansam até o próximo ponto. O tracejado marca a queda.
rules3|线内含压线。发球须落在对面短线与底线之间。得分方发球，先到 5 分且领先 2 分获胜，7 分封顶。|Lines count. Serve between the short line and baseline. Point winner serves. Reach 5 with a two-point lead or get 7 first.|線上はイン。サーブは相手の前線から奥の線まで。得点側がサーブ。5点以上で2点差か7点先取。|선은 인이에요. 서브는 상대 앞 선과 끝 선 사이로. 득점자가 서브해요. 5점 이상 2점 차 또는 7점 선취 시 승리.|Lignes incluses. Servez entre ligne de service et fond. Le gagnant du point sert. 5 points avec 2 d’écart ou 7 en premier.|Linien zählen. Zwischen Aufschlaglinie und Grundlinie servieren. Wer punktet, serviert. Ab 5 mit 2 Vorsprung oder zuerst 7.|Las líneas cuentan. Saca entre la línea corta y el fondo. Saca quien puntúa. Gana con 5 y 2 de ventaja o al llegar a 7.|Linhas valem. Saque entre a linha curta e o fundo. Quem pontua saca. Faça 5 com 2 de vantagem ou chegue a 7.
rules4|练习用指定球技打进金圈，共 9 球。锦标赛连闯四轮，失利可重打本轮。|Drill: hit the gold zone with the named shot, 9 feeds. Win 4 cup rounds. Retry any defeat.|練習は指定の打ち方で金の輪へ全9球。大会は全4戦、負けたら再挑戦。|연습은 지정 샷으로 금색 링에 9번 도전해요. 대회는 4경기이며 재도전 가능해요.|Entraînement : 9 coups imposés dans la cible dorée. Tournoi en 4 tours, nouvel essai possible.|Training mit 9 vorgegebenen Schlägen in den Goldring. 4 Turnierrunden mit Wiederholung bei Niederlage.|Entrena con 9 golpes al aro dorado. Torneo de 4 rondas con reintentos.|Treino com 9 golpes indicados no aro dourado. Torneio de 4 rodadas com novas tentativas.`;
for(const row of rows.split('\n')){
  const [key,...values]=row.split('|');
  languages.forEach((lang,i)=>messages[lang][key]=values[i]);
}
BooplandI18n.register('shuttle-rally',messages);
})();
