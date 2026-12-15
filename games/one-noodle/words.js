'use strict';
(() => {
 const rows = {
 title:'一根面条|One Noodle|一本の麺|면 한 가닥|Une nouille|Eine Nudel|Un fideo|Um fio de massa',
 bowl:'第 {n} 碗|Bowl {n}|{n} 杯目|{n}그릇째|Bol {n}|Schale {n}|Bol {n}|Tigela {n}',
 help:'怎么玩|How to play|遊び方|게임 방법|Comment jouer|Spielanleitung|Cómo jugar|Como jogar',
 pause:'暂停|Pause|一時停止|일시 정지|Pause|Pause|Pausa|Pausa',
 reset:'重来|Restart|やり直す|다시 시작|Recommencer|Neustart|Reiniciar|Reiniciar',
 retry:'再试一次|Retry|もう一度|재도전|Réessayer|Nochmal|Reintentar|Tentar de novo',
 resume:'继续|Resume|続ける|계속|Continuer|Weiter|Continuar|Continuar',
 cancel:'取消|Cancel|戻る|취소|Annuler|Abbrechen|Cancelar|Cancelar',
 switch:'重新开始这碗面？|Start this bowl over?|この一杯をやり直す？|이 그릇을 처음부터 다시 할까요?|Recommencer ce bol ?|Schale neu starten?|¿Reiniciar este bol?|Recomeçar esta tigela?',
 choose:'选碗|Choose a bowl|器を選ぶ|그릇 선택|Choisir un bol|Schale wählen|Elegir bol|Escolher tigela',
 challenge:'挑战|Challenge|挑戦|도전|Défi|Aufgabe|Desafío|Desafio',
 practice:'练习|Practice|練習|연습|Essai|Üben|Práctica|Treino',
 force:'拉力|Tension|張り|장력|Tension|Zug|Tensión|Tensão',
 progress:'已抽出|Lifted|引き上げた長さ|꺼낸 비율|Part sortie|Herausgezogen|Extraído|Retirado',
 control:'按住上滑，或用方向键提面|Drag up or use the arrow keys to lift|上へドラッグ、または矢印キーで引く|위로 끌거나 방향키로 면 들어 올리기|Glissez vers le haut ou utilisez les flèches|Nach oben ziehen oder Pfeiltasten nutzen|Desliza arriba o usa las flechas|Arraste para cima ou use as setas',
 start:'按住碗里慢慢上滑，抽出整根面|Drag up slowly in the bowl to lift the whole noodle|丼の中でゆっくり上に引き、一本丸ごと取ろう|그릇 안에서 천천히 위로 끌어 한 가닥을 다 꺼내요|Glissez lentement vers le haut pour sortir toute la nouille|Langsam nach oben ziehen, bis die ganze Nudel draußen ist|Desliza despacio hacia arriba para sacar el fideo entero|Arraste devagar para cima até tirar o fio inteiro',
 steer:'左右挪筷子，绕过配菜|Move sideways around the toppings|左右に動かして具をよけよう|좌우로 움직여 고명을 피해요|Contournez la garniture sur le côté|Seitlich um die Zutaten herumziehen|Rodea los ingredientes por los lados|Desvie dos ingredientes para os lados',
 cross:'往空处绕，避开横面|Slip past the end of the crossing noodle|横の麺の端を回り込もう|가로로 놓인 면 끝을 돌아가요|Contournez le bout de la nouille en travers|Am Ende der Quernudel vorbeiziehen|Rodea el extremo del fideo que cruza|Contorne a ponta do fio atravessado',
 slow:'慢一点，快断啦！|Slow down or it’ll snap!|切れそう！ ゆっくり！|끊어져요! 천천히!|Doucement, ça va casser !|Langsam, sie reißt gleich!|¡Despacio, se rompe!|Devagar, vai arrebentar!',
 snag:'缠住了！松手让面散开|Tangled! Let go to unwind|絡まった！ 離してほどこう|엉켰어요! 손을 떼어 풀어요|Un nœud ! Relâchez pour le défaire|Verheddert! Zum Lösen loslassen|¡Un nudo! Suelta para aflojarlo|Embolou! Solte para desfazer o nó',
 loop:'有活结，放慢到绿区|Loop ahead. Ease into green|輪っかだ。緑まで緩めよう|고리가 나와요. 초록색까지 힘을 빼요|Boucle en vue. Revenez au vert|Schlaufe! Im grünen Bereich bleiben|Hay un lazo. Baja al verde|Tem um laço. Volte para o verde',
 up:'稳住，继续往上提|Steady now. Keep lifting|その調子で引き上げよう|그대로 천천히 더 올려요|Continuez à tirer doucement|Gleichmäßig weiterziehen|Sigue tirando con cuidado|Continue puxando com calma',
 again:'再按住上滑，接着提|Drag up again to keep lifting|もう一度上に引こう|다시 위로 끌어 올려요|Glissez de nouveau vers le haut|Noch einmal nach oben ziehen|Vuelve a deslizar hacia arriba|Arraste de novo para cima',
 free:'练习时面不会断，试试上滑|No breaks in practice. Drag up|練習は切れないよ。上に引こう|연습에선 안 끊어져요. 위로 끌어요|En essai, rien ne casse. Glissez vers le haut|Beim Üben reißt nichts. Nach oben ziehen|En práctica no se rompe. Desliza arriba|No treino não arrebenta. Arraste para cima',
 safe:'拉力太大，松手试试|Too tight. Try letting go|張りすぎ。離してみよう|너무 팽팽해요. 손을 떼 보세요|Trop tendu. Essayez de lâcher|Zu straff! Versuche loszulassen|Demasiada tensión. Prueba a soltar|Muita tensão. Tente soltar',
 tip1:'按住碗中任意处，慢慢上滑提面。松手休息，换个位置接着提。|Drag up slowly anywhere in the bowl. Lift your finger to rest, then drag again.|丼のどこからでもゆっくり上へ。離して持ち直せるよ。|그릇 안 아무 곳에서나 천천히 위로 끌어요. 손을 뗐다가 다시 이어 가도 돼요.|Glissez doucement vers le haut dans le bol. Relâchez et reprenez où vous voulez.|In der Schale langsam nach oben ziehen. Loslassen und an beliebiger Stelle neu ansetzen.|Desliza despacio hacia arriba en el bol. Suelta y sigue desde donde quieras.|Arraste devagar para cima na tigela. Solte e recomece de onde quiser.',
 tip2:'左右绕开配菜和横面。拉力进入斜纹区就松手，硬拉会断。|Steer around toppings and other noodles. Let go in the striped zone to avoid breaking yours.|具や横の麺を左右によけよう。縞模様に入ったら切れる前に離して。|고명과 다른 면은 옆으로 피해요. 줄무늬 구간에선 손을 떼야 끊어지지 않아요.|Évitez les garnitures et les autres nouilles. Dans les rayures, relâchez pour ne pas casser la vôtre.|Zutaten und andere Nudeln umfahren. Im gestreiften Bereich loslassen, sonst reißt die Nudel.|Esquiva los ingredientes y otros fideos. Suelta en la zona rayada para que no se rompa.|Desvie dos ingredientes e dos outros fios. Solte na faixa listrada para não arrebentar.',
 tip3:'遇到活结轻提，缠住就松手等它散开。练习不会断，不计纪录。|Ease past loops. Let go until tangles unwind. Practice has no breaks or records.|輪はそっと引く。絡んだら離して待とう。練習では切れず、記録も残らないよ。|고리는 살살 당겨요. 엉키면 손을 떼고 기다려요. 연습은 끊어지지 않고 기록도 없어요.|Tirez doucement aux boucles. Pour défaire un nœud, lâchez et attendez. En essai, ni casse ni record.|Schlaufen sanft ziehen. Bei Knoten loslassen und warten. Beim Üben gibt es weder Risse noch Rekorde.|Tira suave en los lazos. Si se enreda, suelta y espera. En práctica no se rompe ni hay récords.|Puxe de leve nos laços. Se embolar, solte e espere. No treino não há quebras nem recordes.',
 tip4:'整根抽出得一星。限时内、不缠不进斜纹区，各加一星。|One star for finishing. One for beating the target, one for avoiding tangles and stripes.|一本で星一つ。目標以内で一つ、絡まず縞にも入らなければもう一つ。|완주하면 별 하나. 목표 시간 안에 하나, 엉킴과 줄무늬를 피하면 또 하나예요.|Une étoile à la fin, une pour le temps cible, une sans nœud ni passage dans les rayures.|Je ein Stern fürs Ziel, fürs Zeitlimit und für einen Zug ohne Knoten und Streifenbereich.|Una estrella al terminar, otra por el tiempo y otra si evitas nudos y rayas.|Uma estrela ao terminar, outra pelo tempo e outra se evitar nós e listras.',
 time:'用时|Time|時間|시간|Temps|Zeit|Tiempo|Tempo',
 target:'目标|Target|目標|목표|Objectif|Ziel|Meta|Meta',
 best:'最快|Best|最速|최고 기록|Record|Bestzeit|Récord|Recorde',
 clean:'轻巧无缠|Clean pull|絡みなし|깔끔한 손길|Sans accroc|Sanft gezogen|Sin tirones|Sem trancos',
 won:'整根出碗！|All in one piece!|一本取れた！|한 가닥 성공!|D’un seul morceau !|Am Stück!|¡Salió entero!|Saiu inteiro!',
 lost:'面断了|It snapped!|切れちゃった|끊어졌어요|Cassée !|Gerissen!|¡Se rompió!|Arrebentou!',
 snapped:'提得太急了，分几次慢慢提。|Too fast. Try a few slow strokes.|急ぎすぎたね。何回かに分けてゆっくり。|너무 빨랐어요. 천천히 나눠서 올려요.|Trop vite. Essayez en plusieurs gestes lents.|Zu schnell! Ziehe langsam in Etappen.|Demasiado rápido. Prueba en varios pasos.|Foi rápido demais. Puxe aos poucos.',
 stuck:'缠住时先松手，再从旁边绕开。|Let go when tangled, then steer around.|絡んだら離して横から回ろう。|엉키면 손을 떼고 옆으로 돌아가요.|Lâchez pour défaire le nœud, puis contournez.|Bei Knoten loslassen, dann seitlich ausweichen.|Suelta para deshacer el nudo y luego rodea.|Solte para desembaraçar e depois desvie.',
 next:'下一碗|Next bowl|次の一杯|다음 그릇|Bol suivant|Nächste|Siguiente|Próxima',
 unsaved:'无法存储，纪录仅本页有效|Storage unavailable. Records last this visit only.|保存できません。記録はこのページのみ。|저장할 수 없어 이 페이지에서만 기록이 유지돼요.|Stockage indisponible. Records temporaires.|Speicher gesperrt. Rekorde nur für diesen Besuch.|Sin almacenamiento. Récords temporales.|Sem armazenamento. Recordes temporários.',
 stars:'{n} 星|{n} stars|星 {n} 個|별 {n}개|{n} étoiles|{n} Sterne|{n} estrellas|{n} estrelas'
 };
 const dict={};
 BooplandI18n.languages.forEach(({code},i)=>dict[code]=Object.fromEntries(Object.entries(rows).map(([k,v])=>[k,v.split('|')[i]])));
 BooplandI18n.register('noodle',dict);
})();
