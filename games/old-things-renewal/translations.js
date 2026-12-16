(function(root){'use strict';
const keys='title|help|pause|paused|resume|water|brush|cloth|dust|mud|film|shelf|restart|reveal|caption|canvas|close|free|commission|saved|noStorage|recovered|collection|itemNo|waterHint|brushHint|clothHint|dragHint|almost|complete|success|failed|timeLeft|elapsed|welcome|intro|how1|how2|how3|how4|begin|choose|freeInfo|commissionInfo|startFree|startCommission|continue|cancel|restartTitle|restartInfo|again|next|storyLocked|storyTitle|keepsake|stamp|unfinished|continueFree|failureInfo|completeInfo|commissionWin|allDone|target|description'.split('|');
const rows={
'zh-CN':`旧物焕新所|清洗手记|暂停|歇一会儿|继续清洗|水枪|软刷|擦布|浮灰|泥垢|水痕|物件收藏|重新清洗|查找污渍|让旧日的小物，再亮一点。|清洗画布。拖动清洗；方向键移动，空格清洗，数字1至3换工具。|关闭|自由清洗|限时委托|进度已保存在本机|无法存档，本次仍可游玩|旧存档无法读取，已安全重置|收藏 {n}/9 · 印章 {s}/9|物件 {n} / 09|宽水流冲浮灰；泥垢请换软刷。|软刷专攻泥垢；先冲浮灰更快。|擦布擦去水痕；先去除灰和泥。|按住拖动，慢慢显露原来的颜色|最后一点边角，会替你收拾好|焕然一新|委托完成|委托时间到了|剩余 {time}|用时 {time}|欢迎来到焕新所|九件旧物，九段小故事。从一小块干净的颜色开始。|按住鼠标或手指移动工具。小范围慢慢清理比快速划过更有效。|水枪冲浮灰，软刷刷泥垢，擦布去水痕。先清表层，底层会更好清理。|点“查找污渍”标出残留。完成98.2%后自动收尾，不用追逐边角像素。|方向键移动工具，按住空格清洗；1/2/3换工具，P暂停。离开页面自动暂停并存档。|开始清洗|挑一件旧物|没有倒计时，随时暂停、换物件或回来续清。|开始清洗后计时。完成即可获得这件物品的委托印章。|自由清洗|接受委托|继续上次|返回|重新清洗这件物品？|只重置当前物品、当前模式的清洗进度。已收藏的故事与印章会保留。|再清洗一次|下一件物品|完成清洗后，这段故事就会显露。|物件的小故事|已收藏|委托印章|待焕新|转为自由清洗|时间用完了。可以重新挑战，也可以保留当前清洁进度，转为自由清洗。|颜色和纹样又回来了。故事已收入你的收藏。|在约定时间内送回了这件小物，收下一枚叶子印章。|九件旧物都焕新了。随时回来重温故事，或集齐九枚委托印章。|委托时限：{time}|用水枪、软刷和擦布焕新九件纸绘旧物，收集纹样与小故事。`,
en:`Old Things, New Light|Cleaning notes|Pause|A little pause|Resume cleaning|Spray|Brush|Cloth|Dust|Mud|Haze|Collection|Start over|Find dirt|A little care, a little new light.|Cleaning canvas. Drag to clean; arrows move, Space cleans, keys 1 to 3 select tools.|Close|Free cleaning|Timed commission|Saved on this device|Storage unavailable; you can still play|Unreadable save safely reset|Collection {n}/9 · Stamps {s}/9|OBJECT {n} / 09|A wide spray lifts dust. Use the brush for mud.|The brush loosens mud. Rinse off dust first.|The cloth clears haze. Remove dust and mud first.|Hold and move slowly to uncover the colours|We will finish the last tiny corners for you|Fresh again|Commission complete|Time is up|Remaining {time}|Time {time}|Welcome to the renewal shop|Nine old objects, nine little stories. Start with one small patch of colour.|Hold the mouse or your finger and move a tool. Slow, close strokes clean better than quick swipes.|Spray dust, brush mud, then wipe haze. Removing the top layer makes the next one easier.|Find dirt highlights what remains. At 98.2% we finish the edges, so no pixel hunting is needed.|Arrow keys move, hold Space to clean; 1/2/3 change tools and P pauses. Leaving the page pauses and saves.|Let's clean|Choose an old treasure|No countdown. Pause, switch objects or return to finish whenever you like.|The clock starts with your first cleaning stroke. Finish in time to earn this object's stamp.|Clean freely|Take commission|Continue|Back|Start this object over?|Only this object's progress in the current mode resets. Collected stories and stamps stay yours.|Clean again|Next object|Clean this object to uncover its story.|A little story|Collected|Commission stamp|Awaiting care|Continue without timer|Time has run out. Try again, or keep your cleaning progress and continue in free mode.|The colours and patterns are back. This story is now in your collection.|Delivered on time! A little leaf stamp is yours.|All nine treasures are renewed. Revisit their stories or collect all nine commission stamps.|Time limit: {time}|Spray, brush and polish nine illustrated old treasures to uncover patterns and little stories.`,
ja:`古道具の小さな再生屋|お手入れノート|一時停止|ひと休み|お手入れを続ける|水スプレー|やわらかブラシ|拭き布|ほこり|泥汚れ|水あと|コレクション|やり直す|汚れを探す|古いものに、もう一度ひかりを。|お手入れ画面。ドラッグで清掃。矢印キーで移動、スペースで清掃、1〜3で道具を選択。|閉じる|自由なお手入れ|時間制の依頼|この端末に保存済み|保存できませんが、遊べます|読めない保存データを安全にリセットしました|収集 {n}/9 · スタンプ {s}/9|品物 {n} / 09|広い水流でほこりを落とします。泥にはブラシを。|泥汚れにはブラシ。先にほこりを流すと効果的。|布で水あとを拭きます。ほこりと泥を先に落としましょう。|押したままゆっくり動かすと、色が現れます|最後の細かな隅は自動で仕上げます|きれいになりました|依頼達成|時間になりました|残り {time}|所要時間 {time}|再生屋へようこそ|九つの古道具と九つの物語。小さな色のかけらから始めましょう。|マウスや指を押したまま道具を動かします。ゆっくり重ねて磨くとよく落ちます。|水でほこり、ブラシで泥、布で水あとを落とします。上の層から順にお手入れしましょう。|「汚れを探す」で残りを表示。98.2%で自動仕上げするので、細かな隅を追う必要はありません。|矢印キーで移動、スペース長押しで清掃。1/2/3で道具変更、Pで停止。画面を離れると停止して保存します。|お手入れを始める|古道具を選ぶ|時間制限はありません。休憩や品物の変更、後からの再開も自由です。|最初のひと拭きから計時。時間内に仕上げると、この品物のスタンプがもらえます。|自由にお手入れ|依頼を受ける|続きから|戻る|この品物をやり直しますか？|現在の品物とモードの進み具合だけをリセットします。物語とスタンプは残ります。|もう一度お手入れ|次の品物|きれいにすると、この物語が読めます。|品物の小さな物語|収集済み|依頼スタンプ|お手入れ待ち|時間制限なしで続ける|時間切れです。再挑戦するか、進み具合を保って自由なお手入れを続けられます。|色と模様が戻りました。物語をコレクションに収めました。|約束の時間に仕上がりました。小さな葉のスタンプをどうぞ。|九つすべてがよみがえりました。物語を読み返したり、九つのスタンプを集めたりしましょう。|制限時間：{time}|水、ブラシ、布で九つの手描き古道具を磨き、模様と小さな物語を見つけましょう。`,
ko:`오래된 물건 새빛 공방|손질 안내|일시 정지|잠깐 쉬어요|계속 손질하기|물 분사|부드러운 솔|천|먼지|진흙|물자국|수집함|처음부터|얼룩 찾기|오래된 물건에 다시 작은 빛을.|청소 화면. 드래그하여 청소. 방향키로 이동, 스페이스로 청소, 1~3으로 도구 선택.|닫기|자유 손질|시간제 의뢰|이 기기에 저장됨|저장할 수 없지만 계속 즐길 수 있어요|읽을 수 없는 저장을 안전하게 초기화했어요|수집 {n}/9 · 도장 {s}/9|물건 {n} / 09|넓은 물줄기로 먼지를 씻어요. 진흙에는 솔을 쓰세요.|솔은 진흙에 좋아요. 먼지를 먼저 씻으면 빨라요.|천으로 물자국을 닦아요. 먼지와 진흙을 먼저 없애세요.|누른 채 천천히 움직여 색을 찾아보세요|마지막 작은 모서리는 자동으로 마무리해요|다시 반짝여요|의뢰 완료|시간이 끝났어요|남은 시간 {time}|걸린 시간 {time}|새빛 공방에 오신 걸 환영해요|오래된 물건 아홉 개, 작은 이야기 아홉 편. 깨끗한 색 한 조각부터 시작해요.|마우스나 손가락을 누른 채 도구를 움직이세요. 빠르게 훑기보다 천천히 문지르면 잘 닦여요.|물로 먼지, 솔로 진흙, 천으로 물자국을 없애요. 위쪽 얼룩을 먼저 없애면 아래도 잘 닦여요.|얼룩 찾기로 남은 곳을 확인하세요. 98.2%에서 자동 마무리되어 작은 모서리를 쫓지 않아도 돼요.|방향키로 이동, 스페이스를 눌러 청소. 1/2/3으로 도구 변경, P로 정지. 화면을 떠나면 정지하고 저장해요.|손질 시작|오래된 보물 고르기|시간 제한이 없어요. 쉬거나 물건을 바꾸고 나중에 이어서 할 수 있어요.|처음 닦을 때부터 시간이 흘러요. 시간 안에 끝내면 이 물건의 도장을 받아요.|자유롭게 손질|의뢰 받기|이어 하기|돌아가기|이 물건을 처음부터 손질할까요?|현재 물건과 모드의 진행만 초기화돼요. 모은 이야기와 도장은 남아요.|다시 손질|다음 물건|물건을 닦으면 이야기가 나타나요.|물건의 작은 이야기|수집 완료|의뢰 도장|손길을 기다려요|시간 제한 없이 계속|시간이 끝났어요. 다시 도전하거나 지금까지 닦은 상태로 자유 모드를 이어갈 수 있어요.|색과 무늬가 돌아왔어요. 이야기가 수집함에 담겼어요.|약속한 시간에 마쳤어요! 작은 나뭇잎 도장을 받으세요.|아홉 보물이 모두 새로워졌어요. 이야기를 다시 보거나 의뢰 도장 아홉 개를 모아보세요.|제한 시간: {time}|물과 솔, 천으로 손그림 옛 물건 아홉 개를 손질하며 무늬와 작은 이야기를 찾아보세요.`,
fr:`L'atelier du renouveau|Carnet de nettoyage|Pause|Une petite pause|Reprendre|Jet d'eau|Brosse|Chiffon|Poussière|Boue|Traces|Collection|Recommencer|Voir les taches|Un peu de soin, une nouvelle lumière.|Zone de nettoyage. Glissez pour nettoyer ; flèches pour déplacer, Espace pour nettoyer, 1 à 3 pour les outils.|Fermer|Nettoyage libre|Commande chronométrée|Enregistré sur cet appareil|Sauvegarde indisponible ; vous pouvez jouer|Sauvegarde illisible réinitialisée sans risque|Collection {n}/9 · Tampons {s}/9|OBJET {n} / 09|Le jet large enlève la poussière. Brossez la boue.|La brosse décolle la boue. Rincez d'abord la poussière.|Le chiffon efface les traces. Enlevez poussière et boue avant.|Maintenez et glissez lentement pour révéler les couleurs|Les derniers petits coins seront finis pour vous|Comme neuf|Commande terminée|Temps écoulé|Reste {time}|Durée {time}|Bienvenue à l'atelier|Neuf vieux objets, neuf petites histoires. Commencez par une petite touche de couleur.|Maintenez la souris ou le doigt et déplacez l'outil. Les gestes lents et rapprochés nettoient mieux.|Rincez la poussière, brossez la boue, essuyez les traces. Chaque couche retirée facilite la suivante.|Voir les taches révèle les restes. À 98,2 %, les bords se terminent automatiquement.|Les flèches déplacent l'outil, Espace nettoie, 1/2/3 changent d'outil et P met en pause. Quitter la page suspend et sauvegarde.|Au travail|Choisir un petit trésor|Sans compte à rebours. Faites une pause, changez d'objet ou revenez plus tard.|Le chrono démarre au premier nettoyage. Finissez à temps pour gagner le tampon de cet objet.|Nettoyer librement|Accepter la commande|Continuer|Retour|Recommencer cet objet ?|Seule la progression de cet objet dans ce mode sera effacée. Histoires et tampons restent acquis.|Nettoyer encore|Objet suivant|Nettoyez cet objet pour révéler son histoire.|Une petite histoire|Collectionné|Tampon de commande|À restaurer|Continuer sans chrono|Le temps est écoulé. Réessayez ou conservez votre progression en mode libre.|Couleurs et motifs sont revenus. L'histoire rejoint votre collection.|Livré à temps ! Un petit tampon en forme de feuille est à vous.|Les neuf trésors sont restaurés. Relisez leurs histoires ou gagnez les neuf tampons.|Temps limite : {time}|Rincez, brossez et essuyez neuf trésors illustrés pour retrouver leurs motifs et petites histoires.`,
de:`Die kleine Auffrischerei|Pflegenotizen|Pause|Eine kleine Pause|Weiterputzen|Wasserstrahl|Bürste|Tuch|Staub|Schlamm|Schleier|Sammlung|Neu beginnen|Schmutz finden|Ein wenig Pflege, ein neuer Glanz.|Putzfläche. Zum Putzen ziehen; Pfeiltasten bewegen, Leertaste putzt, 1 bis 3 wählen Werkzeuge.|Schließen|Freies Putzen|Auftrag mit Zeitlimit|Auf diesem Gerät gespeichert|Speichern nicht möglich; Spielen geht weiter|Unlesbarer Spielstand sicher zurückgesetzt|Sammlung {n}/9 · Stempel {s}/9|OBJEKT {n} / 09|Der breite Strahl entfernt Staub. Schlamm braucht die Bürste.|Die Bürste löst Schlamm. Zuerst den Staub abspülen.|Das Tuch entfernt Schleier. Erst Staub und Schlamm lösen.|Gedrückt halten und langsam die Farben freilegen|Die letzten kleinen Ecken erledigen wir für dich|Wieder wie neu|Auftrag erfüllt|Die Zeit ist um|Noch {time}|Dauer {time}|Willkommen in der Auffrischerei|Neun alte Dinge, neun kleine Geschichten. Beginne mit einem kleinen Fleck Farbe.|Halte Maus oder Finger gedrückt und bewege das Werkzeug. Langsame, dichte Striche reinigen gründlicher.|Staub abspülen, Schlamm abbürsten, Schleier abwischen. Jede entfernte Schicht erleichtert die nächste.|Schmutz finden zeigt Reste an. Bei 98,2 % werden die Ränder automatisch fertiggestellt.|Pfeiltasten bewegen, Leertaste putzt, 1/2/3 wechseln Werkzeuge, P pausiert. Beim Verlassen wird pausiert und gespeichert.|Losputzen|Einen alten Schatz wählen|Ohne Zeitdruck. Pausiere, wechsle das Objekt oder putze später weiter.|Die Uhr startet beim ersten Putzen. Schaffe den Auftrag rechtzeitig und erhalte den Objektstempel.|Frei putzen|Auftrag annehmen|Fortsetzen|Zurück|Dieses Objekt neu beginnen?|Nur der Fortschritt dieses Objekts im aktuellen Modus wird gelöscht. Geschichten und Stempel bleiben.|Erneut putzen|Nächstes Objekt|Putze dieses Objekt, um seine Geschichte zu entdecken.|Eine kleine Geschichte|Gesammelt|Auftragsstempel|Wartet auf Pflege|Ohne Zeitlimit fortsetzen|Die Zeit ist abgelaufen. Versuche es erneut oder putze mit deinem Fortschritt im freien Modus weiter.|Farben und Muster sind zurück. Die Geschichte gehört jetzt zu deiner Sammlung.|Pünktlich fertig! Ein kleiner Blattstempel gehört dir.|Alle neun Schätze sind erneuert. Lies ihre Geschichten oder sammle alle neun Auftragsstempel.|Zeitlimit: {time}|Spüle, bürste und poliere neun gezeichnete alte Schätze und entdecke Muster und kleine Geschichten.`,
es:`El taller de los recuerdos|Notas de limpieza|Pausa|Un pequeño descanso|Seguir limpiando|Agua|Cepillo|Paño|Polvo|Barro|Marcas|Colección|Reiniciar|Ver suciedad|Un poco de cuidado, una nueva luz.|Zona de limpieza. Arrastra para limpiar; flechas para mover, Espacio para limpiar, 1 a 3 para elegir herramientas.|Cerrar|Limpieza libre|Encargo con tiempo|Guardado en este dispositivo|No se puede guardar; puedes seguir jugando|Partida ilegible restablecida con seguridad|Colección {n}/9 · Sellos {s}/9|OBJETO {n} / 09|El chorro ancho quita el polvo. Usa el cepillo para el barro.|El cepillo suelta el barro. Aclara primero el polvo.|El paño borra las marcas. Quita primero polvo y barro.|Mantén pulsado y mueve despacio para descubrir los colores|Terminaremos los últimos rincones por ti|Como nuevo|Encargo terminado|Se acabó el tiempo|Queda {time}|Tiempo {time}|Te damos la bienvenida al taller|Nueve objetos viejos, nueve historias. Empieza por una pequeña mancha de color.|Mantén pulsado el ratón o el dedo y mueve la herramienta. Los trazos lentos y cercanos limpian mejor.|Agua para polvo, cepillo para barro y paño para marcas. Quitar la capa superior facilita la siguiente.|Ver suciedad señala lo que queda. Al llegar al 98,2 %, los bordes se terminan solos.|Las flechas mueven, Espacio limpia, 1/2/3 cambian de herramienta y P pausa. Salir de la página pausa y guarda.|A limpiar|Elige un pequeño tesoro|Sin cuenta atrás. Descansa, cambia de objeto o vuelve después para seguir.|El reloj empieza con la primera limpieza. Termina a tiempo y gana el sello del objeto.|Limpiar libremente|Aceptar encargo|Continuar|Volver|¿Reiniciar este objeto?|Solo se borra el progreso de este objeto en el modo actual. Conservas historias y sellos.|Limpiar otra vez|Siguiente objeto|Limpia este objeto para descubrir su historia.|Una pequeña historia|Coleccionado|Sello del encargo|Esperando cuidados|Seguir sin cronómetro|Se acabó el tiempo. Inténtalo de nuevo o conserva el progreso y sigue en modo libre.|Los colores y dibujos han vuelto. Esta historia ya está en tu colección.|¡Entregado a tiempo! Un pequeño sello de hoja es tuyo.|Los nueve tesoros están renovados. Revive sus historias o consigue los nueve sellos.|Límite: {time}|Lava, cepilla y pule nueve tesoros dibujados para descubrir sus motivos y pequeñas historias.`,
'pt-BR':`Oficina de novos brilhos|Caderno de limpeza|Pausar|Uma pequena pausa|Continuar limpando|Jato d'água|Escova|Pano|Poeira|Barro|Marcas|Coleção|Recomeçar|Ver sujeira|Um pouco de cuidado, um novo brilho.|Área de limpeza. Arraste para limpar; setas movem, Espaço limpa, teclas 1 a 3 escolhem ferramentas.|Fechar|Limpeza livre|Encomenda com prazo|Salvo neste dispositivo|Não é possível salvar; você ainda pode jogar|Jogo salvo ilegível redefinido com segurança|Coleção {n}/9 · Selos {s}/9|OBJETO {n} / 09|O jato largo tira poeira. Use a escova para barro.|A escova solta o barro. Enxágue a poeira primeiro.|O pano remove marcas. Tire a poeira e o barro antes.|Segure e mova devagar para revelar as cores|Vamos terminar os últimos cantinhos para você|Novo de novo|Encomenda concluída|O tempo acabou|Restam {time}|Tempo {time}|Boas-vindas à oficina|Nove objetos antigos, nove histórias. Comece com um pequeno pedaço de cor.|Segure o mouse ou o dedo e mova a ferramenta. Movimentos lentos e próximos limpam melhor.|Água para poeira, escova para barro e pano para marcas. Tirar a camada de cima facilita a próxima.|Ver sujeira destaca o que resta. Ao chegar a 98,2%, as bordas são finalizadas automaticamente.|Setas movem, Espaço limpa, 1/2/3 trocam ferramentas e P pausa. Sair da página pausa e salva.|Vamos limpar|Escolha um tesouro antigo|Sem contagem regressiva. Pause, troque de objeto ou volte mais tarde.|O relógio começa na primeira limpeza. Termine a tempo para ganhar o selo deste objeto.|Limpar livremente|Aceitar encomenda|Continuar|Voltar|Recomeçar este objeto?|Só o progresso deste objeto no modo atual será apagado. Histórias e selos continuam com você.|Limpar de novo|Próximo objeto|Limpe este objeto para descobrir sua história.|Uma pequena história|Colecionado|Selo da encomenda|Esperando cuidado|Continuar sem cronômetro|O tempo acabou. Tente outra vez ou mantenha o progresso e continue no modo livre.|As cores e os desenhos voltaram. A história agora está na sua coleção.|Entregue a tempo! Um pequeno selo de folha é seu.|Os nove tesouros foram renovados. Releia as histórias ou conquiste os nove selos.|Prazo: {time}|Lave, escove e dê brilho a nove tesouros ilustrados para revelar desenhos e pequenas histórias.`};
const names={
'zh-CN':['会散步的小鲸鱼','茶铺的茶壶招牌','守花园的陶狐狸','慢悠悠的小电车','天鹅浇水壶','月亮纸灯笼','蘑菇音乐盒','条纹帆的小木船','春日小鸟屋'],
en:['The walking whale','The teapot sign','The garden fox','The unhurried tram','The swan watering can','The moon lantern','The mushroom music box','The striped sailboat','The spring birdhouse'],
ja:['おさんぽクジラ','茶屋のポット看板','庭を守る陶のキツネ','のんびり路面電車','白鳥のじょうろ','月のちょうちん','キノコのオルゴール','しましま帆の木船','春の小鳥の家'],
ko:['산책하는 고래','찻집의 주전자 간판','정원을 지키는 도자기 여우','느긋한 전차','백조 물뿌리개','달빛 종이등','버섯 오르골','줄무늬 돛단배','봄날의 새집'],
fr:['La baleine à roulettes','L’enseigne théière','Le renard du jardin','Le tram tranquille','L’arrosoir au cygne','La lanterne lunaire','La boîte à musique champignon','Le voilier rayé','La maisonnette des oiseaux'],
de:['Der laufende Wal','Das Teekannenschild','Der Gartenfuchs','Die gemütliche Straßenbahn','Die Schwanengießkanne','Die Mondlaterne','Die Pilzspieluhr','Das gestreifte Segelboot','Das Frühlingsvogelhaus'],
es:['La ballena paseante','El cartel de la tetera','El zorro del jardín','El tranvía tranquilo','La regadera del cisne','El farol de luna','La caja musical de seta','El velero a rayas','La casita de primavera'],
'pt-BR':['A baleia passeadora','A placa de bule','A raposa do jardim','O bondinho tranquilo','O regador de cisne','A lanterna da lua','A caixinha musical de cogumelo','O veleiro listrado','A casinha de primavera']};
const stories={
'zh-CN':[
'爷爷把鲸鱼装上小木轮，说海很远，客厅也能航行。尾巴下面的蓝色小点，是孩子画的第一滴海水。',
'小茶铺搬走前，把招牌送给了隔壁书店。洗净后才看见，两片茶叶之间还藏着一只小杯子。',
'这只陶狐狸守了三年金盏花。胸前的绿叶不是裂痕，而是主人亲手补上的春天。',
'木头电车没有终点站。每逢雨天，它就载着纽扣乘客，从窗台慢慢驶向枕头山。',
'奶奶把天鹅画在旧水壶上，每天给阳台的薄荷下雨。壶嘴歪一点，水声反而像唱歌。',
'灯笼曾挂在夏夜的读书角。月牙旁最小的一颗星，是有人舍不得睡时悄悄补画的。',
'音乐盒的发条只够一小段旋律。小主人说，唱到一半停下，是在等蘑菇下面的小客人跳完舞。',
'这艘船的帆用旧围裙做成。它最远去过院子里的水盆，却带回了整整一个下午的风。',
'小鸟屋一直挂在矮树上。新春第一位客人没住进去，只在门前放下一根柔软的羽毛。'],
en:[
'Grandpa fitted the whale with wooden wheels: the sea was far away, but the sitting room was ready for sailing. A blue dot under its tail was a child’s very first drop of ocean.',
'Before moving away, the tea shop gave its sign to the bookshop next door. Between the two painted leaves, a tiny cup was waiting to be found.',
'This clay fox watched over marigolds for three years. The green leaf on its chest is no crack: its owner painted a little spring there.',
'The wooden tram has no last stop. On rainy days it carries button passengers from the windowsill to Pillow Mountain.',
'Grandma painted a swan on her old can and made rain for the balcony mint every morning. Its crooked spout made the water sound like a song.',
'The lantern once lit a summer reading corner. Someone who did not want bedtime added the smallest star beside the crescent.',
'One turn of the key plays only a short tune. Its young owner says the music stops halfway to let the little guests under the mushroom finish dancing.',
'Its sails were cut from an old apron. The boat never sailed beyond a garden basin, but it brought home a whole afternoon of wind.',
'The birdhouse hung in a low tree. The first visitor of spring did not move in, but left a soft feather on the doorstep.'],
ja:[
'おじいさんはクジラに木の車輪を付けました。海は遠くても、居間なら航海できます。尾の下の青い点は、子どもが初めて描いた海の一滴です。',
'引っ越す茶屋が、隣の本屋へ看板を贈りました。二枚の茶葉の間には、小さなカップが隠れていました。',
'陶のキツネは三年間、マリーゴールドを見守りました。胸の緑の葉はひびではなく、持ち主が描き足した春です。',
'木の電車に終点はありません。雨の日はボタンの乗客を乗せ、窓辺から枕の山まで走ります。',
'おばあさんは古いじょうろに白鳥を描き、毎朝ベランダのミントに雨を降らせました。少し曲がった注ぎ口から、歌のような水音がします。',
'夏の読書コーナーを照らしたちょうちん。三日月の横の一番小さな星は、眠りたくない誰かが描き足しました。',
'ぜんまい一回で短い曲だけが流れます。小さな持ち主は、キノコの下のお客さんが踊り終わるのを待つために止まるのだと言いました。',
'帆は古いエプロンから作られました。庭のたらいより遠くへは行かなくても、午後いっぱいの風を持ち帰った船です。',
'低い木に掛けられた鳥の家。春最初のお客さんは住まなかったけれど、玄関に柔らかな羽を一本置いていきました。'],
ko:[
'할아버지는 고래에 나무 바퀴를 달았어요. 바다는 멀지만 거실에서도 항해할 수 있대요. 꼬리 아래 파란 점은 아이가 처음 그린 바닷물 한 방울이에요.',
'찻집이 이사 가기 전 옆 서점에 간판을 선물했어요. 찻잎 두 장 사이에는 작은 찻잔이 숨어 있었어요.',
'도자기 여우는 삼 년 동안 금잔화를 지켰어요. 가슴의 초록 잎은 금이 아니라 주인이 그려 넣은 작은 봄이에요.',
'나무 전차에는 종점이 없어요. 비 오는 날마다 단추 승객을 태우고 창가에서 베개 산까지 달려요.',
'할머니는 낡은 물뿌리개에 백조를 그리고 매일 베란다 민트에 비를 내려 주었어요. 조금 휜 주둥이에서 노래 같은 물소리가 났어요.',
'이 등은 여름밤 독서 공간을 밝혔어요. 초승달 옆 가장 작은 별은 잠들기 아쉬운 누군가가 몰래 더 그렸어요.',
'태엽을 한 번 감으면 짧은 곡만 나와요. 어린 주인은 버섯 아래 작은 손님들이 춤을 끝내도록 음악이 기다려 주는 거라고 했어요.',
'돛은 오래된 앞치마로 만들었어요. 배가 간 가장 먼 곳은 정원의 대야지만, 오후 내내 불던 바람을 싣고 돌아왔어요.',
'새집은 낮은 나무에 걸려 있었어요. 봄의 첫 손님은 이사 오지 않고 문 앞에 부드러운 깃털 하나를 남겼어요.'],
fr:[
'Grand-père a monté la baleine sur des roues en bois. La mer était loin, mais le salon invitait au voyage. Un point bleu sous sa queue était la toute première goutte d’océan dessinée par un enfant.',
'Avant de déménager, le salon de thé a offert son enseigne à la librairie voisine. Entre deux feuilles peintes, une minuscule tasse attendait d’être retrouvée.',
'Ce renard en terre cuite a veillé sur les soucis pendant trois ans. La feuille verte sur sa poitrine n’est pas une fissure : son propriétaire y a peint un peu de printemps.',
'Le tram en bois n’a pas de terminus. Les jours de pluie, il transporte des passagers-boutons du rebord de la fenêtre jusqu’au mont Oreiller.',
'Mamie a peint un cygne sur son vieil arrosoir pour faire pleuvoir sur la menthe du balcon. Son bec tordu donnait à l’eau un air de chanson.',
'La lanterne éclairait autrefois un coin lecture en été. Quelqu’un qui refusait d’aller dormir a ajouté la plus petite étoile près du croissant.',
'Un tour de clé ne joue qu’un petit air. Son jeune propriétaire dit que la musique s’arrête pour laisser finir leur danse aux invités sous le champignon.',
'Les voiles viennent d’un vieux tablier. Le bateau n’a jamais quitté la bassine du jardin, mais il a rapporté tout un après-midi de vent.',
'La maisonnette pendait à une branche basse. Le premier visiteur du printemps n’y a pas emménagé, mais a laissé une plume douce sur le seuil.'],
de:[
'Opa gab dem Wal Holzräder. Das Meer war weit weg, doch das Wohnzimmer war bereit für eine Seereise. Ein blauer Punkt unter dem Schwanz war der erste gemalte Meerestropfen eines Kindes.',
'Vor dem Umzug schenkte der Teeladen sein Schild der Buchhandlung nebenan. Zwischen zwei gemalten Blättern wartete eine winzige Tasse darauf, entdeckt zu werden.',
'Drei Jahre lang bewachte dieser Tonfuchs die Ringelblumen. Das grüne Blatt auf seiner Brust ist kein Riss: Sein Besitzer malte dort ein wenig Frühling hin.',
'Die hölzerne Straßenbahn hat keine Endstation. An Regentagen fährt sie Knopfpassagiere vom Fensterbrett zum Kissenberg.',
'Oma malte einen Schwan auf ihre alte Kanne und ließ jeden Morgen Regen auf die Balkonminze fallen. Die schiefe Tülle ließ das Wasser wie ein Lied klingen.',
'Die Laterne erhellte einst eine sommerliche Leseecke. Den kleinsten Stern neben der Mondsichel malte jemand dazu, der noch nicht schlafen wollte.',
'Einmal Aufziehen reicht nur für eine kurze Melodie. Laut ihrem jungen Besitzer hält die Musik an, damit die kleinen Gäste unter dem Pilz zu Ende tanzen können.',
'Die Segel stammen aus einer alten Schürze. Das Boot kam nie über die Gartenschüssel hinaus, brachte aber einen ganzen Nachmittag voller Wind mit heim.',
'Das Vogelhaus hing in einem niedrigen Baum. Der erste Frühlingsgast zog nicht ein, sondern ließ eine weiche Feder vor der Tür zurück.'],
es:[
'El abuelo puso ruedas de madera a la ballena. El mar estaba lejos, pero se podía navegar por el salón. Un punto azul bajo la cola era la primera gota de océano que pintó un niño.',
'Antes de mudarse, la tienda de té regaló su cartel a la librería vecina. Entre dos hojas pintadas esperaba una tacita diminuta.',
'Este zorro de barro cuidó las caléndulas durante tres años. La hoja verde del pecho no es una grieta: su dueño pintó allí un poco de primavera.',
'El tranvía de madera no tiene última parada. Cuando llueve, lleva pasajeros de botón del alféizar a la montaña Almohada.',
'La abuela pintó un cisne en su vieja regadera y hacía llover sobre la menta del balcón. El pico torcido daba al agua un sonido de canción.',
'El farol iluminó un rincón de lectura en verano. Alguien que no quería acostarse añadió la estrella más pequeña junto a la luna.',
'Una vuelta de llave solo toca una melodía breve. Su pequeño dueño dice que se detiene para que los invitados bajo la seta acaben de bailar.',
'Las velas salieron de un viejo delantal. El barco nunca pasó del barreño del jardín, pero regresó con toda una tarde de viento.',
'La casita colgaba de un árbol bajo. El primer visitante de primavera no se quedó, pero dejó una pluma suave en la entrada.'],
'pt-BR':[
'O vovô colocou rodas de madeira na baleia. O mar ficava longe, mas a sala estava pronta para navegar. Um pontinho azul sob a cauda era a primeira gota de oceano que uma criança pintou.',
'Antes de se mudar, a casa de chá deu sua placa à livraria vizinha. Entre duas folhas pintadas, uma xícara minúscula esperava ser descoberta.',
'Esta raposa de barro cuidou das calêndulas por três anos. A folha verde no peito não é uma rachadura: seu dono pintou ali um pouco de primavera.',
'O bondinho de madeira não tem ponto final. Em dias de chuva, leva passageiros de botão da janela até a montanha de Travesseiros.',
'A vovó pintou um cisne no regador antigo e fazia chover na hortelã da varanda toda manhã. O bico torto dava à água um som de canção.',
'A lanterna iluminava um cantinho de leitura no verão. Alguém que não queria dormir acrescentou a menor estrela ao lado da lua crescente.',
'Uma volta na chave toca só uma música curta. Seu pequeno dono diz que ela para para os convidados sob o cogumelo terminarem a dança.',
'As velas vieram de um avental velho. O barco nunca passou da bacia do jardim, mas voltou com uma tarde inteira de vento.',
'A casinha ficava numa árvore baixa. O primeiro visitante da primavera não se mudou para lá, mas deixou uma pena macia na entrada.']};
const dictionaries={};for(const [lang,row]of Object.entries(rows)){const values=row.split('|');if(values.length!==keys.length)throw Error('Translation columns: '+lang+' '+values.length+'/'+keys.length);const d=Object.fromEntries(keys.map((k,i)=>[k,values[i]]));names[lang].forEach((name,i)=>{d['item'+i]=name;d['story'+i]=stories[lang][i];});dictionaries[lang]=d;}
const extra={
 'zh-CN':`旅行相机|胶卷最后一格，留给每次都在镜头背后的爸爸。那天大家一起按下了快门。
猫耳挂钟|每天四点半，猫耳朵下就多一只小板凳。有人正等着烤箱里的饼干。
巷口邮筒|寄给明年的信回来了。信封上的小手印，已经比收信人的手小了一圈。
贴纸行李箱|搬家那天，妹妹说只带最重要的东西。打开箱子，里面是一床给小狗的毯子。
陶瓷夜枭|书店打烊后，只有它还睁着眼睛。小读者把没读完的书摊在它面前。
晨光烤面包机|第一片总会烤得深一些。哥哥拿来做成熊耳朵，摆在妹妹的早餐盘里。
蝴蝶风筝|线轴上还绕着一根红毛线。那是外婆接上的，让蝴蝶再飞高一点。
雪屋玻璃球|南方的小朋友第一次看雪，是在这个球里。她把雪摇到了屋顶，给小屋盖被子。
白兔针线盒|盒底还藏着一颗歪歪的纽扣。那是我第一次给布兔子缝上的眼睛。
饼干小屋|每到冬天，妈妈就在陶屋里藏一张纸条。循着上面的脚印能找到姜饼。
放学巴士|后排的红座位永远空着。弟弟说，玩具熊放学晚，要给它留个位置。
苹果计时器|一颗苹果的时间，够爷爷削一条长长的果皮。孙女拿它在盘子里摆了一朵花。
格布野餐篮|那天突然下雨，草地没去成。打开篮子，他们在餐桌底下野餐，雨一直敲着窗。
企鹅保温壶|滑冰场边，三双小手轮流捧着它。最后一杯可可，留给了教大家站稳的姐姐。
薄荷打字机|空格键上有两道指印。兄妹一人写一句，合写了全家第一份报纸。
山谷缆车|爷爷在两张椅子间拉了线。红色车厢每天运送一颗糖，来回都是满载。
锦鲤搪瓷盆|小时候我总担心倒水会把鱼倒掉。现在轮到女儿伸出两只小手，捧住盆里的鱼。
小熊书包|最后一只口袋里找到一张地图。从家到学校只有三条街，沿路却画了七只猫。`,
 en:`Travel camera|We saved the last frame for Dad, always behind the lens. That day we pressed the shutter together.
Cat clock|At half past four a stool appears below those ears. Someone is waiting for the biscuits to bake.
Corner mailbox|A letter to next year came back. The handprint on the envelope was smaller than the hand that opened it.
Sticker suitcase|On moving day my sister packed only the essentials. Inside was one blanket for the dog.
Night owl|After closing time only the owl kept its eyes open. A reader left an unfinished book open for it.
Morning toaster|The first slice always came out dark. My brother cut it into bear ears for my breakfast.
Butterfly kite|A strand of red wool still winds round the reel. Grandma tied it on so the butterfly could fly higher.
Snow globe|Her first snow fell inside this globe. She shook a blanket of it onto the little roof.
Rabbit sewing tin|A crooked button hides at the bottom. It was the very first eye I sewed on my stuffed rabbit.
Biscuit cottage|Each winter Mum hid a note in the clay house. Follow the tiny footprints to find the gingerbread.
After-school bus|My brother saved the last red seat. Teddy always got out of school late.
Apple timer|One turn gave Grandpa time to peel a long apple curl. His granddaughter made it into a flower.
Picnic basket|The rain ruled out the meadow. They unpacked lunch under the table while drops tapped the window.
Penguin flask|Three pairs of hands took turns warming up by the rink. The last cocoa went to our skating teacher.
Mint typewriter|Two fingerprints on the space bar. We wrote one sentence each for our first family newspaper.
Valley cable car|Grandpa strung a line between two chairs. A sweet travelled each way in the little red cabin.
Koi basin|I used to worry the fish would pour out. Now my daughter cups her hands around it.
Bear backpack|A map in the last pocket showed the way to school. Three streets and seven cats.`,
 ja:`旅のカメラ|最後の一枚はいつも撮る側の父に。あの日は一緒にシャッターを押した。
猫の時計|四時半になると猫の下に踏み台が出る。クッキーが焼けるのを待っているのだ。
角のポスト|来年の自分への手紙が届いた。封筒の手形は今の手より一回り小さい。
旅かばん|引っ越しの日、妹が大事なものだけ詰めた。中には犬の毛布が一枚。
夜のフクロウ|閉店後も目を開けている。本屋の子は読みかけの本を開いて置いた。
朝のトースター|一枚目はいつも焦げた。兄が切って朝ごはんにクマの耳を添えてくれた。
蝶のたこ|糸巻きには赤い毛糸。もっと高く飛べるよう祖母が結んでくれた。
雪の小屋|初めての雪はこの球の中。少女は振って屋根に白い布団をかけた。
ウサギの裁縫箱|底にゆがんだボタン。初めてぬいぐるみに縫った目だった。
お菓子の家|冬になると母が陶器の家に手紙を隠した。足跡を追うとお菓子がある。
帰りのバス|弟は後ろの赤い席を空けていた。クマの下校はいつも遅い。
リンゴタイマー|一周する間に祖父がむいた長い皮。孫が皿の上で花にした。
ピクニックかご|雨で草原には行けず、窓を打つ雨音を聞きながら机の下で食べた。
ペンギンの水筒|リンクの横で三人が順に手を温めた。最後のココアは先生に。
ミント色のタイプライター|スペースキーに二人の指の跡。一文ずつ家族新聞を書いた。
谷のロープウェイ|祖父が椅子の間に糸を張った。赤い車両は往復ともあめ玉を一つ運ぶ。
コイの洗面器|水と一緒に魚が流れそうで心配だった。今は娘が両手で守っている。
クマのリュック|最後のポケットから通学路の地図。道は三本、猫は七匹。`,
 ko:`여행 카메라|마지막 한 장은 늘 사진을 찍어 주는 아빠 몫. 그날은 다 함께 셔터를 눌렀어요.
고양이 시계|네 시 반이면 고양이 아래 발판이 생겨요. 누군가 쿠키가 익기를 기다려요.
골목 우체통|내년의 나에게 쓴 편지가 왔어요. 봉투 위 손도장은 지금보다 작았죠.
여행 가방|이삿날 동생은 소중한 것만 챙겼대요. 강아지 담요 한 장이 들어 있었어요.
밤 올빼미|서점 문을 닫아도 눈을 뜨고 있어요. 아이는 읽던 책을 펼쳐 두었어요.
아침 토스터|늘 첫 장은 진하게 구워져요. 오빠가 잘라서 아침 접시에 곰 귀를 만들었어요.
나비 연|얼레에 빨간 털실이 남았어요. 더 높이 날라고 할머니가 이어 주셨대요.
눈 내리는 집|첫눈을 유리구슬 속에서 봤어요. 흔들어 지붕에 눈 이불을 덮어 줬어요.
토끼 반짇고리|바닥에 삐뚤어진 단추가 있어요. 제가 처음 토끼 인형에 달아 준 눈이에요.
과자 집|겨울이면 엄마가 쪽지를 숨겼어요. 발자국을 따라가면 생강 과자가 나왔죠.
하굣길 버스|아우가 빨간 뒷자리를 비워 놨어요. 곰 인형은 항상 늦게 끝나니까요.
사과 타이머|한 바퀴 도는 동안 할아버지가 깎은 긴 사과 껍질로 손녀가 꽃을 만들었어요.
소풍 바구니|비가 와서 풀밭 대신 식탁 아래서 소풍을 했어요. 빗방울이 창을 두드렸죠.
펭귄 보온병|빙판 옆에서 셋이 번갈아 손을 녹였어요. 마지막 코코아는 선생님께 드렸죠.
민트 타자기|스페이스바에 두 사람의 지문. 한 문장씩 첫 가족 신문을 썼어요.
골짜기 케이블카|할아버지가 의자 사이에 줄을 맸어요. 빨간 차가 양쪽으로 사탕 한 알씩 날랐죠.
잉어 대야|물을 버리면 물고기도 떠내려갈까 걱정했어요. 이젠 딸이 두 손으로 감싸요.
곰돌이 가방|마지막 주머니에서 학교 지도를 찾았어요. 길은 세 개, 고양이는 일곱 마리.`,
 fr:`Appareil photo|La dernière pose était pour Papa, toujours derrière l’objectif. Ensemble, on a appuyé sur le bouton.
Pendule chat|À quatre heures et demie, un tabouret apparaît sous le chat. Quelqu’un attend les biscuits.
Boîte aux lettres|Ma lettre pour l’année suivante est revenue. Ma main a grandi depuis son empreinte sur l’enveloppe.
Valise de voyage|Ma sœur n’a emporté que l’essentiel pour le déménagement. Une couverture pour le chien.
Hibou de nuit|Seul le hibou veille dans la librairie fermée. Un enfant lui laisse son livre ouvert.
Grille-pain du matin|Mon frère découpait la première tartine, toujours trop grillée, en oreilles d’ours pour mon petit déjeuner.
Cerf-volant papillon|Du fil rouge sur la bobine. Mamie l’a noué pour que le papillon vole plus haut.
Boule à neige|Sa première neige est tombée dans cette boule. En la secouant, elle en a couvert le toit.
Boîte à couture|Un bouton tordu se cache au fond. Le premier œil que j’ai cousu à mon lapin.
Maison en biscuit|Chaque hiver, maman cachait un mot dans la maison. Suivre les pas pour trouver le pain d’épice.
Bus de l’école|Mon frère réservait le siège rouge du fond. Nounours finissait toujours tard.
Minuteur pomme|En un tour, Papi épluchait une pomme en spirale. Sa petite-fille en faisait une fleur.
Panier de pique-nique|Il pleuvait sur la prairie. On a déballé le repas sous la table au son de la pluie.
Thermos pingouin|Trois paires de mains se réchauffaient près de la glace. Le dernier chocolat était pour la prof.
Machine à écrire|Deux empreintes sur la barre d’espace. Une phrase chacun pour notre premier journal familial.
Téléphérique|Papi a tendu un fil entre deux chaises. La cabine rouge transporte un bonbon à chaque trajet.
Cuvette à carpe|J’avais peur que le poisson parte avec l’eau. Ma fille le protège à son tour entre ses mains.
Cartable ourson|Au fond de la poche, un plan du chemin de l’école. Trois rues et sept chats.`,
 de:`Reisekamera|Das letzte Bild war für Papa, der sonst hinter der Kamera stand. Wir drückten gemeinsam ab.
Katzenuhr|Um halb fünf steht ein Hocker unter der Katze. Jemand wartet auf die Kekse im Ofen.
Briefkasten|Mein Brief ans nächste Jahr kam an. Der Handabdruck darauf war kleiner als meine Hand.
Reisekoffer|Für den Umzug packte meine Schwester nur das Wichtigste ein. Eine Decke für den Hund.
Nachteule|Nach Ladenschluss wacht nur die Eule. Ein Kind ließ ihr sein Buch aufgeschlagen liegen.
Frühstückstoaster|Die erste Scheibe wurde immer dunkel. Mein Bruder schnitt mir Bärenohren daraus.
Falterdrachen|Rote Wolle auf der Spule. Oma knüpfte sie an, damit der Falter höher fliegen konnte.
Schneekugel|Ihren ersten Schnee sah sie in dieser Kugel. Sie schüttelte eine weiße Decke aufs Dach.
Nähdose mit Hase|Unten lag ein schiefer Knopf. Das erste Auge, das ich meinem Stoffhasen annähte.
Kekshäuschen|Im Winter versteckte Mama einen Zettel im Haus. Kleine Spuren führten zum Lebkuchen.
Schulbus|Mein Bruder hielt den roten Platz hinten frei. Teddy hatte immer länger Schule.
Apfelwecker|Eine Runde reichte Opa für eine lange Apfelschale. Seine Enkelin legte eine Blume daraus.
Picknickkorb|Es regnete auf der Wiese. Wir picknickten unter dem Tisch und lauschten den Tropfen.
Pinguinkanne|Drei Paar Hände wärmten sich am Eisrand. Der letzte Kakao war für die Lehrerin.
Schreibmaschine|Zwei Fingerabdrücke auf der Leertaste. Jeder schrieb einen Satz für unsere erste Familienzeitung.
Talseilbahn|Opa spannte einen Faden zwischen zwei Stühlen. Die rote Gondel fuhr in beide Richtungen mit einem Bonbon.
Karpfenschüssel|Ich fürchtete, der Fisch würde mit dem Wasser verschwinden. Jetzt hält meine Tochter die Hände um ihn.
Bärenrucksack|Im letzten Fach steckte ein Plan des Schulwegs. Drei Straßen und sieben Katzen.`,
 es:`Cámara de viaje|Guardamos la última foto para papá, siempre detrás de la cámara. Pulsamos juntos el botón.
Reloj de gato|A las cuatro y media aparece un taburete bajo el gato. Alguien espera las galletas.
Buzón de la esquina|Llegó mi carta para el año siguiente. Mi mano ya era mayor que la huella del sobre.
Maleta viajera|Para la mudanza mi hermana guardó solo lo esencial. Una manta para el perro.
Búho nocturno|Solo el búho vela cuando cierra la librería. Un niño le dejó su libro abierto.
Tostadora|La primera tostada siempre salía oscura. Mi hermano hacía orejas de oso con ella.
Cometa mariposa|Queda lana roja en el carrete. La abuela la ató para que la mariposa volara más alto.
Bola de nieve|Vio la nieve por primera vez dentro de la bola. La agitó para abrigar el tejado.
Costurero de conejo|En el fondo hay un botón torcido. El primer ojo que cosí a mi conejo de peluche.
Casa de galleta|Cada invierno mamá escondía una nota en la casita. Las huellas llevaban al pan de jengibre.
Autobús escolar|Mi hermano reservaba el asiento rojo de atrás. El osito siempre salía tarde.
Temporizador|En una vuelta el abuelo sacaba una larga piel de manzana. Su nieta formaba una flor con ella.
Cesta de pícnic|Llovía sobre el prado. Comimos bajo la mesa al son de las gotas en la ventana.
Termo pingüino|Tres pares de manos se calentaron junto a la pista. El último chocolate fue para la profe.
Máquina de escribir|Dos huellas en la barra espaciadora. Una frase cada uno para nuestro primer periódico familiar.
Teleférico|El abuelo tendió un hilo entre dos sillas. La cabina roja llevaba un caramelo en cada viaje.
Palangana de carpa|Temía que se fuera el pez con el agua. Ahora mi hija lo protege entre sus manos.
Mochila de oso|En el último bolsillo había un mapa del camino a clase. Tres calles y siete gatos.`,
 'pt-BR':`Câmera de viagem|Guardamos a última foto para o papai, sempre atrás da câmera. Apertamos juntos o botão.
Relógio de gato|Às quatro e meia aparece um banquinho sob o gato. Alguém espera os biscoitos assarem.
Caixa de correio|Chegou minha carta para o ano seguinte. Minha mão já era maior que a marca no envelope.
Mala de viagem|Minha irmã só levou o essencial na mudança. Um cobertor para o cachorro.
Coruja da noite|Só a coruja fica acordada quando a livraria fecha. Uma criança deixou seu livro aberto para ela.
Torradeira|A primeira fatia sempre saía escura. Meu irmão fazia orelhas de urso com ela.
Pipa borboleta|Ainda tem lã vermelha no carretel. Vovó amarrou para a borboleta voar mais alto.
Globo de neve|Ela viu neve pela primeira vez dentro do globo. Sacudiu até cobrir o telhado.
Caixa de costura|Um botão torto no fundo. O primeiro olho que costurei no meu coelho de pelúcia.
Casa de biscoito|Todo inverno mamãe escondia um bilhete na casinha. As pegadas levavam ao pão de mel.
Ônibus escolar|Meu irmão guardava o banco vermelho do fundo. O ursinho sempre saía tarde da escola.
Temporizador|Em uma volta vovô tirava uma longa casca de maçã. A neta fazia uma flor com ela.
Cesta de piquenique|Choveu no gramado. Abrimos a cesta embaixo da mesa ao som da chuva na janela.
Garrafa de pinguim|Três pares de mãos se aqueceram junto à pista. O último chocolate foi para a professora.
Máquina de escrever|Duas digitais na barra de espaço. Uma frase de cada um no primeiro jornal da família.
Teleférico|Vovô esticou um fio entre duas cadeiras. A cabine vermelha levava uma bala em cada viagem.
Bacia de carpa|Eu temia que o peixe fosse embora com a água. Agora minha filha o protege com as mãos.
Mochila de urso|No último bolso havia um mapa do caminho da escola. Três ruas e sete gatos.`};
const labels='intro|allDone|description|wash|J|P|S|JHint|PHint|SHint|day|days|album|before|after|mismatch|early|late|fit|ready|guide|order|dayHelp|delivery|dayDone|best|restartDay|dayPrompt|request|guest0|guest1|guest2|mark0|mark1|mark2|select|again|resume|finish|cleaned|nextHint|guideOn'.split('|');
const copy={
'zh-CN':`先洗净旧物，再按图修补。每件小物都藏着一段回忆。|27 件旧物都回家了。翻翻故事册，或挑战全印章！|洗净、拼合、补色、压印，接下顾客委托，收集 27 件旧物的故事。|清洗|拼合|补色|压印|把右侧碎片拖到相同缺口，也可先选碎片再点缺口。|按符号选色，来回涂满对应的褪色处。|选顾客要的印章，按住圆靶，指针进框时松手。|工作日 {n}|工作日|故事册|修复前|修复后|不相配，再看一眼图样|太轻了，多按一会儿|太重了，早点松手|正好！|松手！|提示|第 {n} 单 / 3|每天三件，不限时。按客人要求压印，每件修补零失误得一颗星。|已交付|今日收工|最佳|重玩这天|这一天的三件要重新修复，保留最佳星数。|请印上{mark}|团团|米粒|小栗|星星|爱心|叶子|选择|再来一次|继续|查看结果|洗净 {n}%|接下来|按图样对齐，亮圈是目标`,
en:`Wash, then follow the marks to mend each treasure and uncover its story.|All 27 are home. Read the album or collect every stamp!|Clean, fit pieces, repaint and emboss 27 keepsakes for customers. Collect their stories.|Wash|Fit|Paint|Emboss|Drag a piece from the right to its gap, or select one and tap the gap.|Match the symbols. Rub paint over the faded patches.|Choose the requested stamp. Hold the target and release inside the band.|Day {n}|Workdays|Storybook|Before|After|Check the pattern again|Too light. Hold longer|Too hard. Release sooner|Perfect fit!|Release!|Hint|Order {n} / 3|Three jobs, no timer. Emboss the requested mark. Earn a star for each error-free repair.|Delivered|Day complete|Best|Replay day|Redo all three repairs. Your best stars are kept.|Please stamp a {mark}|Pip|Mimi|Hazel|star|heart|leaf|Select|Try again|Resume|Results|Washed {n}%|Next|Follow the marks to the bright ring`,
ja:`洗って、印に合わせて修理。ひとつずつ思い出を見つけよう。|27点すべて完成。物語を読んだりスタンプを集めよう！|洗浄、組み立て、色直し、型押し。依頼を受けて27点の古道具の物語を集めよう。|洗浄|組み立て|色直し|型押し|右の破片を同じ形の穴へ。選んで穴をタップしてもOK。|記号に合わせて色を選び、薄い部分をこすろう。|指定の印を選び、的を長押し。枠に入ったら離そう。|{n}日目|営業日|物語帳|修理前|修理後|模様を確認しよう|もう少し長く押そう|早めに離そう|ぴったり！|離そう！|ヒント|依頼 {n} / 3|1日3件、時間制限なし。指定の印を押そう。ミスなしの修理ごとに星ひとつ。|お渡し済み|本日終了|最高|再挑戦|3件やり直します。最高記録は残ります。|{mark}の印をお願い|ポポ|ミミ|クリ|星|ハート|葉|選ぶ|もう一度|続ける|結果|洗浄 {n}%|次|光る輪に合わせよう`,
ko:`깨끗이 닦고 표시를 따라 고쳐요. 물건마다 추억이 숨어 있어요.|27개 모두 완성! 이야기를 읽거나 도장을 모아 보세요.|손님을 위해 닦고 조립하고 색을 칠하고 도장을 찍어 27개의 이야기를 모아요.|청소|조립|색칠|도장|오른쪽 조각을 맞는 구멍으로 끌거나 선택한 후 구멍을 눌러요.|기호에 맞는 색을 골라 바랜 곳을 문질러요.|부탁한 도장을 골라 원을 길게 눌러요. 칸에 들어오면 떼요.|{n}일 차|영업일|이야기책|수리 전|수리 후|무늬를 다시 봐요|더 길게 눌러요|더 빨리 떼요|딱 맞아요!|떼세요!|힌트|의뢰 {n} / 3|하루 세 건, 시간제한 없이 원하는 도장을 찍어요. 실수 없이 고칠 때마다 별 하나.|전달 완료|영업 종료|최고|다시 도전|세 건을 다시 수리해요. 최고 기록은 유지돼요.|{mark} 도장 부탁해요|콩이|미미|밤이|별|하트|나뭇잎|선택|다시 하기|계속|결과|청소 {n}%|다음|밝은 원에 맞춰요`,
fr:`Nettoyez, puis suivez les marques pour réparer et découvrir chaque souvenir.|Les 27 objets sont prêts. Relisez les histoires ou gagnez tous les tampons !|Nettoyez, assemblez, recolorez et marquez 27 objets sur commande. Gardez leurs histoires.|Laver|Assembler|Peindre|Marquer|Glissez un morceau de droite dans son creux ou touchez les deux à la suite.|Associez les signes et frottez les zones pâles avec la bonne couleur.|Choisissez le motif demandé. Maintenez la cible et relâchez dans la bande.|Jour {n}|Journées|Album|Avant|Après|Vérifiez le motif|Appuyez plus longtemps|Relâchez plus tôt|Parfait !|Relâchez !|Indice|Commande {n} / 3|Trois objets sans chrono. Respectez le motif demandé. Une étoile par réparation sans erreur.|Livré|Journée finie|Record|Rejouer|Refaire les trois réparations en gardant le record.|Motif souhaité · {mark}|Pip|Mimi|Noisette|étoile|cœur|feuille|Choisir|Rejouer|Reprendre|Résultat|Lavé à {n} %|Puis|Visez le cercle lumineux`,
de:`Reinige und repariere die Schätze nach den Markierungen. Entdecke ihre Geschichten.|Alle 27 sind fertig. Lies die Geschichten oder sammle alle Stempel!|Reinige, flicke, bemale und präge 27 Schätze im Auftrag deiner Kunden. Sammle ihre Geschichten.|Putzen|Einsetzen|Malen|Prägen|Ziehe das Teil von rechts in die Lücke oder tippe beide nacheinander an.|Wähle nach Symbol und reibe die Farbe auf die blassen Stellen.|Wähle das Wunschmotiv. Halte das Ziel gedrückt und lass im Feld los.|Tag {n}|Arbeitstage|Lesebuch|Vorher|Nachher|Prüfe das Muster|Länger drücken|Früher loslassen|Passt!|Loslassen!|Tipp|Auftrag {n} / 3|Drei Aufträge ohne Zeitdruck. Präge das Wunschmotiv. Ein Stern pro fehlerfreier Reparatur.|Übergeben|Feierabend|Rekord|Tag neu|Alle drei Aufträge wiederholen. Der Rekord bleibt.|Wunschmotiv · {mark}|Pip|Mimi|Hasel|Stern|Herz|Blatt|Wählen|Noch mal|Weiter|Ergebnis|Sauber {n} %|Dann|Der helle Ring zeigt das Ziel`,
es:`Limpia y repara cada tesoro siguiendo las marcas para descubrir su historia.|¡Los 27 están listos! Lee las historias o reúne los sellos.|Limpia, encaja piezas, pinta y estampa 27 objetos por encargo. Colecciona sus historias.|Lavar|Encajar|Pintar|Sellar|Arrastra la pieza de la derecha a su hueco o toca ambos en orden.|Elige por símbolo y frota la pintura sobre las zonas claras.|Elige el sello pedido. Mantén pulsado el blanco y suelta en la franja.|Día {n}|Jornadas|Álbum|Antes|Después|Revisa el dibujo|Mantén más tiempo|Suelta antes|¡Perfecto!|¡Suelta!|Pista|Pedido {n} / 3|Tres pedidos sin reloj. Estampa el motivo pedido. Una estrella por reparación sin errores.|Entregado|Fin del día|Récord|Repetir día|Repite los tres pedidos. Se guarda tu récord.|Quiero este sello · {mark}|Pipo|Mimi|Nuez|estrella|corazón|hoja|Elegir|Otra vez|Seguir|Resultado|Limpio {n}%|Después|Apunta al círculo brillante`,
'pt-BR':`Limpe e siga as marcas para consertar cada tesouro e descobrir sua história.|Os 27 estão prontos! Leia as histórias ou reúna os selos.|Limpe, encaixe, pinte e carimbe 27 objetos por encomenda. Colecione suas histórias.|Lavar|Encaixar|Pintar|Carimbar|Arraste a peça da direita até o espaço ou toque nos dois em ordem.|Escolha pelo símbolo e esfregue a tinta nas áreas claras.|Escolha o carimbo pedido. Segure o alvo e solte dentro da faixa.|Dia {n}|Expediente|Álbum|Antes|Depois|Confira o desenho|Segure mais tempo|Solte mais cedo|Perfeito!|Solte!|Dica|Pedido {n} / 3|Três pedidos sem relógio. Use a estampa pedida. Uma estrela por conserto sem erros.|Entregue|Fim do dia|Recorde|Repetir dia|Refaça os três pedidos. Seu recorde fica salvo.|Quero esta estampa · {mark}|Pipo|Mimi|Avelã|estrela|coração|folha|Escolher|De novo|Continuar|Resultado|Limpo {n}%|Depois|Mire o círculo iluminado`};
for(const [lang,d] of Object.entries(dictionaries)){
 const values=copy[lang].split('|');
 if(values.length!==labels.length)throw Error(lang+' '+values.length);
 labels.forEach((key,i)=>d[key]=values[i]);
 extra[lang].split('\n').forEach((row,i)=>{[d['item'+(i+9)],d['story'+(i+9)]]=row.split('|');});
 d.collection=d.collection.replaceAll('/9','/27');d.itemNo=d.itemNo.replace('09','27');
}
if(typeof module!=='undefined')module.exports=dictionaries;else{root.RenewalTexts=dictionaries;root.BooplandI18n.register('renewal',dictionaries);}
})(typeof window==='undefined'?globalThis:window);
