(function(){
 const langs=['zh-CN','en','ja','ko','fr','de','es','pt-BR'];
 const words=Object.fromEntries(langs.map(k=>[k,{}]));
 const table=`title|雪地寻踪|Snow Tracks|雪の足あと|눈밭의 발자국|Pistes de neige|Schneespuren|Huellas de nieve|Rastros na neve
cases|足迹簿|Casebook|記録帳|사건 수첩|Carnet|Spurenbuch|Cuaderno|Caderno
help|玩法|How to play|遊び方|게임 방법|Règles|Spielregeln|Cómo jugar|Como jogar
check|核对|Check|判定|확인|Vérifier|Prüfen|Verificar|Conferir
hint|提示|Hint|ヒント|힌트|Indice|Tipp|Pista|Dica
undo|撤销|Undo|一手戻す|되돌리기|Annuler|Zurück|Deshacer|Desfazer
reset|重来|Retry|やり直す|다시|Rejouer|Neustart|Reintentar|Repetir
next|下一案|Next case|次の事件|다음 사건|Suite|Weiter|Siguiente|Próximo
daily|今日脚印|Daily tracks|今日の足あと|오늘의 발자국|Piste du jour|Tagesspur|Rastro diario|Rastro diário
prev|上一条线索|Previous clue|前の手がかり|이전 단서|Indice précédent|Letzter Hinweis|Pista anterior|Dica anterior
follow|下一条线索|Next clue|次の手がかり|다음 단서|Indice suivant|Nächster Hinweis|Pista siguiente|Próxima dica
close|关闭|Close|閉じる|닫기|Fermer|Schließen|Cerrar|Fechar
book|全部线索|All clues|手がかり一覧|모든 단서|Tous les indices|Alle Hinweise|Todas las pistas|Todas as dicas
print|脚印|Tracks|足あと|발자국|Traces|Spur|Huellas|Pegadas
witness|目击|Witness|目撃|목격|Témoin|Zeuge|Testigo|Testemunha
animals|狐狸,白兔,小熊,灰猫,小鹿,田鼠|Fox,Rabbit,Bear,Cat,Fawn,Mouse|キツネ,ウサギ,クマ,ネコ,子ジカ,ネズミ|여우,토끼,곰,고양이,사슴,쥐|Renard,Lapin,Ours,Chat,Faon,Souris|Fuchs,Hase,Bär,Katze,Reh,Maus|Zorro,Conejo,Oso,Gato,Ciervo,Ratón|Raposa,Coelho,Urso,Gato,Cervo,Rato
before|{a} 比 {b} 先出发|{a} left before {b}|{a}が{b}より先に出発|{a} → {b} 출발 순서|{a} part avant {b}|{a} vor {b} gestartet|{a} salió antes que {b}|{a} saiu antes de {b}
cross|{a} 先经过，{b} 压在上面|{a} passed here before {b}|{a}の足あとに{b}が重なった|{a} 발자국 위에 {b} 발자국|{a} passe ici avant {b}|Hier war {a} vor {b}|{a} pasó antes que {b}|{a} passou antes de {b}
gap|{a} 与 {b} 出发相差 {n} 位|{a} and {b} start {n} slots apart|{a}と{b}の出発順の差は{n}|{a} · {b} 출발 순번 차이 {n}|{a} et {b} · écart de {n} rangs|{a} und {b} · Abstand {n} Plätze|{a} y {b} · diferencia de {n} puestos|{a} e {b} · diferença de {n} posições
after|{a} 出发后紧跟着 {b}|{b} left right after {a}|{a}のすぐ次は{b}|{a} 바로 다음에 {b} 출발|{b} part juste après {a}|{b} direkt nach {a}|{b} salió justo después de {a}|{b} saiu logo após {a}
clock|{a} 第 {n} 分钟走到此处|{a} got here at minute {n}|{a}がここに着いたのは{n}分|{a} 도착 시각 {n}분|{a} arrive ici à la minute {n}|{a} ist in Minute {n} hier|{a} llegó en el minuto {n}|{a} chegou no minuto {n}
slot|第 {n} 个出发的是 {a}|{a} starts in slot {n}|{n}番目は{a}|{n}번째 출발은 {a}|{a} part au rang {n}|{a} startet an Stelle {n}|{a} sale en el puesto {n}|{a} sai na posição {n}
intro|谁最先出发？按出发顺序点头像。|Who left first? Tap faces in departure order.|最初は誰？ 出発順に顔をタップ。|먼저 떠난 순서로 얼굴을 누르세요.|Touchez les animaux dans l’ordre de départ.|Tippe die Tiere in Startfolge an.|Toca los animales en orden de salida.|Toque nos animais na ordem de saída.
timing|从第 0 分钟起每分钟出发一只，每分钟走一格。|One starts each minute from 0. One step per minute.|0分から1分ごとに出発。1分に1マス。|0분부터 매분 한 마리 출발. 분당 한 칸.|Dès 0, un départ et un pas par minute.|Ab Minute 0 pro Minute ein Start und ein Schritt.|Desde 0, una salida y un paso por minuto.|Desde 0, uma partida e um passo por minuto.
more|点编号看交叉的脚印，点线索看全部。|Tap a number for a crossing or the clue for all.|番号で交点、手がかりで一覧を表示。|번호로 교차점, 단서로 목록을 봐요.|N° pour un croisement, indice pour la liste.|Nummer für Kreuzung, Hinweis für Liste.|Número para un cruce, pista para la lista.|Número para cruzamento, dica para a lista.
swap|拖动已排好的头像交换位置，轻点取回。|Drag to swap two faces. Tap to remove.|顔をドラッグして交換、タップで外す。|드래그로 순서 교환, 탭으로 제거.|Glissez pour échanger, touchez pour retirer.|Ziehen zum Tauschen, Tippen zum Entfernen.|Arrastra para intercambiar, toca para quitar.|Arraste para trocar, toque para remover.
bad|这一条和排列有矛盾，点头像取回。|This clue disagrees. Tap a face to remove it.|ここが矛盾。顔をタップして外そう。|이 단서와 달라요. 얼굴을 눌러 빼세요.|Contradiction. Touchez une tête pour la retirer.|Widerspruch. Tippe zum Entfernen aufs Tier.|Contradicción. Toca una cara para quitarla.|Conflito. Toque no animal para remover.
good|脚印都对上了！|Tracks solved!|解決！|사건 해결！|Pistes élucidées !|Spuren geklärt!|¡Caso resuelto!|Caso resolvido!
see|参考线索|See clues|手がかり|참고 단서|Voir indices|Hinweise|Ver pistas|Ver dicas
rule|沿箭头看，脚印被盖住的先经过。前 18 案每次只有一只在走。|Follow the arrows. Lower prints came first. In cases 1–18 only one animal walks at a time.|矢印に沿って見よう。下の跡が先。最初の18問は1匹ずつ歩く。|화살표를 따라가세요. 아래 발자국이 먼저예요. 18번까지 한 번에 한 마리씩 걸어요.|Suivez la flèche. La trace du dessous est plus ancienne. Jusqu’au cas 18, un animal marche à la fois.|Folge dem Pfeil. Die untere Spur war zuerst da. Bis Fall 18 geht jedes Tier einzeln.|Sigue las flechas. Las huellas de abajo son anteriores. Hasta el caso 18 caminan por turnos.|Siga as setas. A pegada de baixo veio antes. Até o caso 18, só um animal anda de cada vez.
late|第 19 案起，过路时间＝出发分钟＋步数。相同时间不能相遇。|From case 19, arrival = start minute + steps. No ties at a crossing.|19問目から到着は出発時刻＋歩数。同時に交差しない。|19번부터 도착은 출발 시각에 걸음 수를 더해요. 동시에 만나지 않아요.|Dès le cas 19, arrivée = minute de départ + pas. Pas d’égalité au croisement.|Ab Fall 19 gilt Ankunft = Startminute + Schritte. Keine gleichzeitige Ankunft.|Desde el caso 19, llegada = minuto de salida + pasos. Sin empates.|A partir do caso 19, chegada = minuto de partida + passos. Sem empates.
stars|无提示且首次核对正确得三星。每次提示或错判少一星，最低一星。|Solve on the first check for three stars. Each hint or error costs one, minimum one.|ヒントと誤答ごとに星3つから1つ減る。最低1つ。|첫 정답은 별 3개. 힌트나 오답마다 1개씩 줄며 최소 1개예요.|Trois étoiles au départ. Une de moins par aide ou erreur, minimum une.|Drei Sterne. Jeder Tipp oder Fehler kostet einen, mindestens einer bleibt.|Tres estrellas. Cada ayuda o error resta una, con mínimo de una.|Três estrelas. Cada dica ou erro tira uma, com mínimo de uma.
replay|足迹回放|Trace replay|足あと再生|발자국 다시 보기|Revoir les traces|Spur abspielen|Repetición|Rever rastros
step|步|steps|歩|걸음|pas|Schritte|pasos|passos`;
 for(const row of table.split('\n')){
   const [key,...values]=row.split('|');
   langs.forEach((lang,i)=>words[lang][key]=values[i]);
 }
 window.BooplandI18n.register('tracks',words);
})();
