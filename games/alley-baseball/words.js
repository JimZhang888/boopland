(() => {
const rows=`title|巷口棒球社|Alley Baseball|路地裏野球部|골목 야구단|Baseball de quartier|Hofbaseball|Béisbol de barrio|Beisebol de rua
help|怎么玩|How to play|遊び方|게임 방법|Règles|Anleitung|Reglas|Como jogar
pause|暂停|Pause|一時停止|일시 정지|Pause|Pause|Pausa|Pausa
resume|继续打球|Resume|再開|계속|Reprendre|Weiter|Continuar|Continuar
close|关闭|Close|閉じる|닫기|Fermer|Schließen|Cerrar|Fechar
start|开始投球|First pitch|投球開始|투구 시작|Lancer|Erster Wurf|Lanzar|Arremessar
next|下一球|Next pitch|次の球|다음 공|Balle suivante|Nächster Ball|Otra bola|Próxima bola
clubs|六站挑战|Six clubs|6つの球場|6팀 도전|Six clubs|6 Teams|Seis clubes|Seis times
practice|十球练习|10 pitches|10球練習|10구 연습|10 balles|10 Würfe|10 lanzamientos|10 bolas
records|记录与复盘|Records|記録・再生|기록과 복기|Bilan|Bilanz|Registro|Histórico
round|第 {n} 站 · 得分|{n} · Runs|第{n}戦・得点|{n}전 · 득점|{n} · Points|{n} · Runs|{n} · Carreras|{n} · Pontos
balls|坏球|Balls|ボール|볼|Balles|Balls|Bolas|Bolas
strikes|好球|Strikes|ストライク|스트라이크|Prises|Strikes|Strikes|Strikes
outs|出局|Outs|アウト|아웃|Retraits|Aus|Outs|Eliminados
runs|得分|Runs|得点|득점|Points|Runs|Carreras|Pontos
hits|安打|Hits|安打|안타|Coups sûrs|Treffer|Hits|Rebatidas
bases|占垒|Occupied bases|走者|주자|Bases occupées|Besetzte Bases|Bases ocupadas|Bases ocupadas
streak|连击|Streak|連打|연속 안타|Série|Serie|Racha|Série
best|生涯|Career|通算|통산|Carrière|Karriere|Carrera|Carreira
type0|直球|Fastball|直球|직구|Rapide|Fastball|Recta|Rápida
type1|滑球|Slider|スライダー|슬라이더|Glissante|Slider|Deslizante|Slider
type2|指叉球|Splitter|フォーク|포크볼|Plongeante|Splitter|Bola partida|Splitter
type3|曲球|Curveball|カーブ|커브|Courbe|Kurve|Curva|Curva
club0|慢投巷|Easy Lane|ゆる球通り|느린 골목|Allée douce|Softgasse|Calle lenta|Rua lenta
club1|侧风口|Crosswind|横風坂|옆바람|Vent de côté|Seitenwind|Viento cruzado|Vento lateral
club2|下坠坡|Drop Hill|落ち球坂|낙차 언덕|La descente|Steilhang|La cuesta|Ladeira
club3|弯道街|Curve Street|曲がり角|커브 거리|Le virage|Kurvenweg|La curva|Curva
club4|急行线|Express|特急線|급행선|Express|Schnellzug|Expreso|Expresso
club5|王牌场|Ace Field|エース球場|에이스 구장|Les As|Assfeld|Los ases|Os ases
wait|等圈合拢|Wait for the ring|輪を待とう|원이 겹칠 때까지|Attendez|Warten|Espera|Espere
now|挥棒！|Tap the ball!|球をタップ！|공을 탭！|Touchez la balle !|Ball antippen!|¡Toca la bola!|Toque na bola!
pass|放过|Take|見送る|보내기|Laisser|Abwarten|Dejar pasar|Deixar passar
hold|守垒|Stay|止まる|멈추기|Rester|Bleiben|Quedarse|Ficar
go|抢垒|Run|進む|달리기|Courir|Laufen|Correr|Correr
safe|抢垒成功|Safe|セーフ|세이프|Sauf|Safe|A salvo|A salvo
tagged|触杀出局|Tagged out|タッチアウト|태그 아웃|Touché, retiré|Ausgetaggt|Tocado, out|Eliminado
lead|{n} 垒跑者|Runner on {n}|{n}塁走者|{n}루 주자|Coureur en {n}|Läufer auf {n}|Corredor en {n}|Corredor na {n}ª
slow|慢放|Replay|スロー|다시 보기|Ralenti|Zeitlupe|Repetición|Replay
summary|本场小结|Results|試合結果|경기 결과|Résultats|Ergebnis|Resultados|Resultados
won|达标啦！|You did it!|目標達成！|목표 달성！|Défi réussi !|Ziel erreicht!|¡Lo lograste!|Conseguiu!
lost|进攻结束|Side retired|攻撃終了|공격 종료|Fin de manche|Inning vorbei|Fin del turno|Fim do turno
finished|十球练习结束|Practice complete|10球終了|연습 완료|Exercice terminé|Training beendet|Práctica terminada|Treino completo
retry|原局重试|Retry|再挑戦|다시 도전|Réessayer|Nochmal|Reintentar|Tentar de novo
mix|换组球|New pitches|別の配球|새 투구|Autres lancers|Neue Würfe|Otros lanzamientos|Novas bolas
advance|下一站|Next club|次の球場|다음 팀|Club suivant|Nächstes Team|Otro club|Próximo time
confirm|重新开局？|New game?|やり直す？|새로 시작할까요？|Nouvelle partie ?|Neues Spiel?|¿Nueva partida?|Novo jogo?
replace|当前这局会结束，生涯记录保留。|This ends your game. Career records stay.|今の試合は終了します。通算記録は残ります。|현재 경기는 끝나고 통산 기록은 남아요.|La partie en cours prendra fin. Vos records restent.|Diese Partie endet. Deine Rekorde bleiben.|Termina esta partida. Conservas tus récords.|A partida atual termina. Seus recordes ficam.
choose|任选投手，练习沿用当前站投手。|Pick any pitcher. Practice uses your current one.|球場を選択。練習も選んだ投手が投げます。|팀을 고르세요. 연습도 같은 투수와 합니다.|Choisissez un lanceur. Il lancera aussi à l’entraînement.|Wähle einen Werfer, auch fürs Training.|Elige lanzador. También lanzará en la práctica.|Escolha um arremessador. Ele também joga no treino.
called|未挥棒 · 好球|Called strike|見逃し|루킹 스트라이크|Prise regardée|Strike|Strike cantado|Strike sem rebater
ball|坏球|Ball|ボール|볼|Balle|Ball|Bola|Bola
walk|四坏保送|Walk|四球|볼넷|But sur balles|Walk|Base por bolas|Base por bolas
foul|界外球|Foul|ファウル|파울|Fausse balle|Foul|Foul|Foul
strikeout|三振出局|Strikeout|三振|삼진|Trois prises|Strikeout|Ponche|Strikeout
miss|挥空|Swing and miss|空振り|헛스윙|Raté|Verfehlt|Fallo|Errou
homer|全垒打|Home run|本塁打|홈런|Circuit|Homerun|Jonrón|Home run
out|击球出局|Batter out|打者アウト|타자 아웃|Retiré|Schlagmann aus|Bateador fuera|Eliminado
hit1|一垒安打|Single|単打|단타|Simple|Single|Sencillo|Simples
hit2|二垒安打|Double|二塁打|2루타|Double|Double|Doble|Dupla
hit3|三垒安打|Triple|三塁打|3루타|Triple|Triple|Triple|Tripla
perfect|正好|On time|ぴったり|정확해요|Pile à temps|Perfekt|A tiempo|No tempo
early|偏早|Early|早い|빠름|Tôt|Früh|Pronto|Cedo
late|偏晚|Late|遅い|늦음|Tard|Spät|Tarde|Tarde
goodEye|选球漂亮|Good eye|ナイス選球|좋은 선구안|Bien vu|Gut erkannt|Buen ojo|Bom olho
watch|框内记好球|In the zone|枠内はストライク|존 안은 스트라이크|Dans la zone|In der Zone|En la zona|Na zona
off|瞄准球心|Aim at the center|球の中心を狙おう|공 가운데를 노리세요|Visez le centre|Mitte anvisieren|Apunta al centro|Mire no centro
aim|圈合拢时点球挥棒。框外可放过，跑回本垒得分。|Tap the ball as the rings meet. Skip pitches outside the box. Reach home to score.|輪が重なったら球をタップ。枠外は見送ろう。本塁に戻れば得点。|원이 겹칠 때 공을 탭하세요. 존 밖은 보내고 홈에 오면 득점！|Touchez la balle quand les cercles se rejoignent. Laissez passer hors cadre. Rentrez au marbre pour marquer.|Tippe beim Überlappen der Ringe auf den Ball. Lass Bälle außerhalb durch. Zurück auf Home gibt es einen Punkt.|Toca la bola al coincidir los aros. Deja pasar las de fuera. Vuelve a casa para anotar.|Toque na bola quando os anéis se juntarem. Deixe passar fora da zona. Volte à base inicial para pontuar.
timing|菱形重合时点球。框外 × 别挥棒。|Tap the ball as the diamonds meet. Leave × outside.|ひし形が重なったら球をタップ。枠外の×は見送る。|마름모가 겹칠 때 공을 탭！ 밖의 ×는 보내세요.|Touchez la balle quand les losanges coïncident. Évitez les ×.|Bei deckungsgleichen Rauten Ball antippen. × auslassen.|Toca la bola al coincidir los rombos. Evita la ×.|Toque na bola quando os losangos coincidirem. Evite ×.
take|框外的球可放过。|Let outside pitches pass.|枠外は見送ろう。|존 밖은 보내세요.|Laissez passer hors zone.|Außerhalb durchlassen.|Deja pasar las de fuera.|Deixe passar fora da zona.
gap|避开外野手。早挥偏左，晚挥偏右。|Avoid fielders. Early goes left, late goes right.|野手を避けよう。早めは左、遅めは右。|야수를 피하세요. 빠르면 왼쪽, 늦으면 오른쪽！|Évitez les joueurs. Tôt à gauche, tard à droite.|Meide die Feldspieler. Früh nach links, spät nach rechts.|Evita a los defensores. Antes va a la izquierda, después a la derecha.|Evite os defensores. Cedo vai à esquerda, tarde à direita.
foulRule|界外算好球，已有两好球时不再增加。|A foul adds a strike unless you already have two.|ファウルは2ストライクまで。|파울은 두 스트라이크까지만 쌓여요.|Une fausse balle ne compte plus après deux prises.|Fouls zählen nur bis zum zweiten Strike.|El foul solo suma hasta dos strikes.|O foul conta até o segundo strike.
lift|点球心稍下方，让球飞过围栏。|Tap just below center to clear the fence.|球の中心より少し下を叩いて柵越えを狙おう。|중앙보다 살짝 아래를 노려 담장을 넘겨 보세요.|Visez juste sous le centre pour franchir la clôture.|Knapp unter die Mitte zielen, um den Zaun zu überfliegen.|Apunta justo bajo el centro para superar la valla.|Mire logo abaixo do centro para passar a cerca.
power|越过围栏，所有跑者一起回本垒！|Over the fence! All runners score.|柵越えで全員生還！|담장을 넘겨 주자 전원 득점！|Au-delà de la clôture, tous marquent !|Über den Zaun! Alle Läufer punkten.|¡Superaste la valla! Todos anotan.|Passou a cerca! Todos pontuam.
rules|三好球出局，四坏球保送。界外最多计到两好球。三出局或 36 球前达到目标。十球练习只比安打。|Three strikes mean out. Four balls earn a walk. Fouls count up to two strikes. Reach the goal before three outs or 36 pitches. In practice, count hits in 10 pitches.|三振でアウト、四球で一塁。ファウルは2ストライクまで。3アウトか36球までに目標得点へ。練習は10球の安打数を競う。|3스트라이크는 아웃, 4볼은 출루. 파울은 2스트라이크까지예요. 3아웃이나 36구 안에 목표 점수를 내세요. 연습은 10구 안타 수로 기록해요.|Trois prises éliminent, quatre balles donnent une base. Les fausses balles comptent jusqu’à deux prises. Visez le score avant trois retraits ou 36 lancers. À l’entraînement, comptez les coups sûrs sur dix lancers.|Drei Strikes ergeben ein Aus, vier Balls einen Walk. Fouls zählen bis zum zweiten Strike. Erreiche das Ziel vor drei Aus oder 36 Würfen. Im Training zählen Treffer bei zehn Würfen.|Tres strikes eliminan y cuatro bolas dan una base. Los fouls cuentan hasta dos strikes. Llega a la meta antes de tres outs o 36 lanzamientos. En práctica cuentan los hits en diez bolas.|Três strikes eliminam, quatro bolas dão uma base. Fouls contam até dois strikes. Alcance a meta antes de três eliminações ou 36 bolas. No treino, conte as rebatidas em dez bolas.
how|略打球心下方冲全垒打。早挥偏左，晚挥偏右，避开外野手。安打后可让最前面的跑者抢下一垒，按钮显示成功率，失败记一次出局。|Hit just under center for power. Swing early for left, late for right to avoid fielders. After a hit, send the lead runner one base farther at the odds shown. Failing costs an out.|球の少し下を打って本塁打。早めなら左、遅めなら右に飛ぶ。安打後は先頭走者をもう一つ進めてもよい。表示は成功率。失敗はアウト。|중심 살짝 아래를 치면 홈런을 노려요. 빠르면 왼쪽, 늦으면 오른쪽으로 가요. 안타 후 선두 주자가 한 베이스 더 갈 수 있어요. 성공률이 표시되고 실패하면 아웃이에요.|Visez sous le centre pour un circuit. Frappez tôt à gauche, tard à droite. Après un coup sûr, le premier coureur peut avancer d’une base de plus. Le bouton indique ses chances. Un échec coûte un retrait.|Knapp unter die Mitte für einen Homerun. Früh geht nach links, spät nach rechts. Nach einem Treffer kann der vorderste Läufer eine Base weiter. Die Chance steht auf der Taste. Bei Misserfolg ist er aus.|Golpea bajo el centro para un jonrón. Antes va a la izquierda, después a la derecha. Tras un hit, el primer corredor puede avanzar otra base. El botón indica la probabilidad. Si falla, queda fuera.|Rebata abaixo do centro para um home run. Cedo vai à esquerda, tarde à direita. Após rebater, o primeiro corredor pode avançar outra base. O botão mostra a chance. Se falhar, é eliminado.
keys|点球场或按空格开球。方向键瞄准，空格挥棒，P 暂停。|Tap the field or press Space to pitch. Arrows aim, Space swings, P pauses.|タップかスペースで投球。矢印で狙い、スペースで打つ。Pで一時停止。|구장 탭 또는 스페이스로 시작. 방향키로 조준, 스페이스로 스윙, P로 일시 정지.|Touchez le terrain ou appuyez sur Espace. Flèches pour viser, Espace pour frapper, P pour la pause.|Feld antippen oder Leertaste zum Starten. Pfeile zielen, Leertaste schlägt, P pausiert.|Toca el campo o usa Espacio. Flechas para apuntar, Espacio para batear, P para pausar.|Toque no campo ou use Espaço. Setas para mirar, Espaço para rebater, P para pausar.
local|无法存档，本次记录仅保留至关闭页面。|Saving is unavailable. Records last until you leave.|保存できません。閉じると記録は消えます。|저장할 수 없어요. 페이지를 닫으면 기록이 사라져요.|Stockage indisponible. Vos records seront perdus à la fermeture.|Speichern nicht möglich. Rekorde gelten bis zum Schließen.|No se puede guardar. Los récords se perderán al salir.|Não é possível salvar. Os recordes duram até sair.`;
const dict={};
rows.split('\n').forEach(line=>{
 const [key,...values]=line.split('|');
 BooplandI18n.languages.forEach(({code},i)=>(dict[code]??={})[key]=values[i]);
});
BooplandI18n.register('alley',dict);
})();
