(() => {
  'use strict';
  if(!window.BooplandI18n)return;
  const languages=BooplandI18n.languages;
  const data=Object.fromEntries(languages.map(l=>[l.code,{}]));
  const messages=`switch|改建|Rebuild|建て替え|개조|Transformer|Umbauen|Reformar|Reformar
switchInfo|改建会替换原巢室，不能超出新容量。|Replaces the room. Stay within the new limits.|今の部屋を取り替えます。新しい上限を超える場合は不可。|기존 방을 교체해요. 새 한도를 넘으면 안 돼요.|Remplace la salle sans dépasser la nouvelle capacité.|Ersetzt den Raum. Beachte die neuen Grenzen.|Reemplaza la sala sin exceder los nuevos límites.|Substitui a sala sem exceder os novos limites.
goalHint|点旗帜查看三种越冬目标|Tap the flag for three winter goals.|旗で3つの目標を確認しよう。|깃발을 눌러 겨울 목표 3개를 보세요.|Touchez le drapeau pour voir les trois objectifs.|Die Fahne zeigt drei Ziele.|Toca la bandera para ver las tres metas.|Toque na bandeira para ver as três metas.
today|今日加速已用|Daily boost spent|今日の加速は使用済み|오늘 가속 사용 완료|Bonus du jour utilisé|Tagesbonus verbraucht|Impulso diario usado|Impulso diário usado
title|蚂蚁王国|Ant Kingdom|アリの王国|개미 왕국|Royaume des fourmis|Ameisenreich|Reino hormiga|Reino Formiga
guide|蚁巢手册|Field guide|巣の手引き|개미집 안내|Guide du nid|Nestführer|Guía del nido|Guia do ninho
new|重新选地|New colony|新しい巣|새 둥지|Nouveau nid|Neues Nest|Nueva colonia|Nova colônia
retry|再试一次|Try again|もう一度|다시 도전|Réessayer|Nochmal|Reintentar|Tentar de novo
close|关闭|Close|閉じる|닫기|Fermer|Schließen|Cerrar|Fechar
pause|暂停|Pause|一時停止|일시 정지|Pause|Pause|Pausa|Pausar
resume|开始或继续|Start or resume|開始・再開|시작 또는 계속|Démarrer ou reprendre|Starten oder fortsetzen|Iniciar o continuar|Iniciar ou continuar
speed|时间倍率|Game speed|速度|속도|Vitesse|Tempo|Velocidad|Velocidade
board|蚁巢剖面|Nest cross section|巣の断面図|개미집 단면|Coupe de la fourmilière|Nest im Querschnitt|Corte del hormiguero|Corte do formigueiro
less|调一只去采集|Move one to forage|採集に1匹移す|채집에 한 마리 배치|Affecter une ouvrière à la récolte|Eine Ameise zum Sammeln schicken|Pasar una obrera a recolectar|Mover uma operária para a coleta
more|调一只去育幼|Move one to nurse|育児に1匹移す|육아에 한 마리 배치|Affecter une ouvrière aux soins|Eine Ameise zur Pflege schicken|Pasar una obrera a la cría|Mover uma operária para a cria
food|存粮|Food|食料|식량|Vivres|Vorrat|Comida|Comida
ants|工蚁|Workers|働きアリ|일개미|Ouvrières|Ameisen|Obreras|Operárias
ant|工蚁|Workers|働きアリ|일개미|Ouvrières|Ameisen|Obreras|Operárias
forage|采集|Forage|採集|채집|Récolte|Sammeln|Cosecha|Coleta
care|育幼|Nurse|育児|육아|Soins|Pflege|Cría|Cria
full|满巢 · 育幼蚁转采集|Full · nurses forage|満員・育児係も採集へ|만실 · 육아 개미도 채집|Nid plein · toutes récoltent|Voll · alle sammeln|Nido lleno · todas recolectan|Ninho cheio · todas coletam
egg|孵化 −{n} 粮|Hatch −{n} food|羽化 −{n} 食料|우화 −{n} 식량|Éclosion −{n} vivres|Schlüpfen −{n} Futter|Nacer −{n} de comida|Nascer −{n} de comida
status|现状|Status|状況|현황|État|Stand|Estado|Estado
goals|越冬计划|Winter plan|冬支度|겨울 준비|Avant l’hiver|Winterplan|Plan de invierno|Plano de inverno
goal0|建一间巢室|Build a room|部屋を作る|방 짓기|Bâtir une salle|Raum bauen|Haz una sala|Crie uma sala
goal1|壮大蚁群|Grow|仲間を増やす|무리 키우기|Croissance|Wachsen|Crecer|Crescer
goal2|冬藏|Winter|冬支度|겨울 준비|Hiver|Winter|Invierno|Inverno
source|食源|Sources|餌場|먹이터|Sources|Quellen|Fuentes|Fontes
empty|建巢室|Build room|部屋を作る|방 짓기|Bâtir une salle|Raum bauen|Construir sala|Construir sala
rock|岩石|Rock|岩|바위|Rocher|Fels|Roca|Rocha
queen|蚁后|Queen|女王アリ|여왕개미|Reine|Königin|Reina|Rainha
soil|泥土|Soil|土|흙|Terre|Erde|Tierra|Terra
build|建设巢室|Build a room|部屋を作る|방 짓기|Bâtir une salle|Raum bauen|Construir sala|Construir sala
dig|挖隧道|Dig|掘る|굴 파기|Creuser|Graben|Cavar|Cavar
silo|粮仓|Granary|食料庫|저장고|Grenier|Speicher|Granero|Celeiro
nest|育婴室|Nursery|育児室|육아실|Nurserie|Brutkammer|Criadero|Berçário
farm|菌圃|Fungus bed|キノコ畑|버섯밭|Champignons|Pilzbeet|Hongos|Fungos
amber|琥珀|Amber|琥珀|호박석|Ambre|Bernstein|Ámbar|Âmbar
water|地下水|Spring|湧き水|샘물|Source d’eau|Wasser|Manantial|Nascente
plant20|麦穗|Wheat|小麦|밀|Blé|Weizen|Trigo|Trigo
plant21|草莓|Berries|イチゴ|딸기|Fraises|Erdbeeren|Fresas|Morangos
plant22|豌豆|Peas|エンドウ|완두콩|Pois|Erbsen|Guisantes|Ervilhas
calendar|天气预报|Forecast|天気予報|일기 예보|Prévisions|Vorhersage|Pronóstico|Previsão
day|第 {n} 天|Day {n}|{n}日目|{n}일째|Jour {n}|Tag {n}|Día {n}|Dia {n}
sun|晴天|Clear|晴れ|맑음|Soleil|Sonne|Sol|Sol
rain|雨天|Rain|雨|비|Pluie|Regen|Lluvia|Chuva
hot|酷暑|Heat|猛暑|폭염|Chaleur|Hitze|Calor|Calor
frost|霜冻|Frost|霜|서리|Gel|Frost|Helada|Geada
sunInfo|地表适宜采集|Good for surface trips|地上での採集に最適|지상 채집에 좋아요|Bonne récolte en surface|Gute Ernte an der Oberfläche|Buen día para recolectar fuera|Bom dia para coletar lá fora
rainInfo|出入口变慢，菌圃快 80%|Slower exits, fungi +80%|出入口で減速、キノコの成長＋80%|입구에서 감속, 버섯 성장 +80%|Sorties lentes, champignons +80 %|Ausgänge langsamer, Pilze +80 %|Salidas lentas, hongos +80 %|Saídas lentas, fungos +80%
hotInfo|草莓枯萎，改采两侧或菌圃|No berries. Try the sides or fungi.|イチゴは枯れる。左右の餌場かキノコを。|딸기가 말라요. 양옆 먹이터나 버섯을 이용하세요.|Pas de fraises. Essayez le blé, les pois ou les champignons.|Keine Beeren. Wähle Weizen, Erbsen oder Pilze.|Sin fresas. Prueba los lados o los hongos.|Sem morangos. Tente as laterais ou os fungos.
frostInfo|地表封冻，耗粮多 40%|Surface closed. Appetite +40%.|地上は凍結。食料消費＋40%|지상 동결. 식량 소모 +40%|Surface gelée. Appétit +40 %.|Oberfläche zugefroren. Verbrauch +40 %.|Superficie cerrada. Consumo +40 %.|Superfície fechada. Consumo +40%.
economy|收支与分工|Colony ledger|巣の記録|둥지 장부|Bilan du nid|Nestbilanz|Balance del nido|Balanço do ninho
perk|选择族群特长|Choose a trait|特性を選ぶ|특성 선택|Choisir un talent|Merkmal wählen|Elige un rasgo|Escolha uma aptidão
jaw|大颚工蚁|Strong jaws|大あご|큰턱|Mandibules|Starker Kiefer|Mandíbulas fuertes|Mandíbulas fortes
garden|菌农|Gardeners|キノコ名人|버섯 농부|Culture|Pilzzucht|Cultivo|Cultivo
twins|巧手保育|Efficient care|育児上手|육아 솜씨|Soins experts|Brutpflege|Crianza eficaz|Cuidado eficiente
jawInfo|每趟地表采集多带 1 粮|+1 food per surface trip|地上から持ち帰る食料＋1|지상에서 돌아올 때마다 식량 +1|+1 vivre par trajet en surface|+1 Futter pro Tour nach oben|+1 de comida por viaje a la superficie|+1 de comida por viagem à superfície
gardenInfo|所有菌圃产速翻倍|Double fungus growth|キノコの成長速度が2倍|버섯 성장 속도 2배|Croissance des champignons doublée|Pilze wachsen doppelt so schnell|Los hongos crecen el doble de rápido|Fungos crescem duas vezes mais rápido
twinsInfo|每只幼蚁只需 4 粮|Hatch for just 4 food|羽化に必要な食料が4に|우화에 식량 4만 필요|Éclosion pour 4 vivres|Schlüpfen kostet nur 4 Futter|Nacer cuesta solo 4 de comida|Nascer custa só 4 de comida
choose|两处食源，七只工蚁。选一项特长，持续到入冬。|Two sources and seven workers. Pick one trait for the rest of this run.|餌場2か所と働きアリ7匹が揃った。冬まで続く特性を1つ選ぼう。|먹이터 2곳, 일개미 7마리! 겨울까지 유지할 특성을 하나 고르세요.|Deux sources et sept ouvrières. Choisissez un talent pour le reste de la partie.|Zwei Quellen, sieben Ameisen. Wähle ein Merkmal bis zum Winter.|Dos fuentes y siete obreras. Elige un rasgo para el resto de la partida.|Duas fontes e sete operárias. Escolha uma aptidão para o resto da partida.
track0|均衡之巢|Balanced nest|調和の巣|균형 잡힌 둥지|Nid équilibré|Im Gleichgewicht|Nido equilibrado|Ninho equilibrado
track1|大家族|Large family|大家族|대가족|Grande famille|Großfamilie|Gran familia|Família grande
track2|丰收之巢|Full pantry|豊かな巣|풍요로운 둥지|Garde-manger|Volle Vorräte|Despensa llena|Despensa cheia
map0|麦穗坡|Wheat Hill|麦の丘|밀 언덕|Colline aux blés|Weizenhügel|Colina de trigo|Colina do trigo
map1|雨石滩|Rainy Rocks|雨の岩場|비 내리는 바위터|Roches pluvieuses|Regenfelsen|Rocas lluviosas|Rochas chuvosas
map2|初霜谷|Frost Vale|初霜の谷|첫서리 골짜기|Val du gel|Frosttal|Valle helado|Vale gelado
starve|粮尽巢空|Out of food|食料切れ|식량 고갈|Famine|Verhungert|Sin comida|Sem comida
winter|寒冬已至|Winter arrived|冬が来た|겨울이 왔어요|L’hiver est là|Der Winter ist da|Llegó el invierno|Chegou o inverno
win|越冬准备就绪|Ready for winter|冬支度が完了|겨울 준비 완료|Prêtes pour l’hiver|Bereit für den Winter|Todo listo para el invierno|Tudo pronto para o inverno
best|最快|Best|最速|최단 기록|Record|Bestzeit|Récord|Recorde
total|运回 {n} 粮|{n} food hauled|運んだ食料 {n}|운반한 식량 {n}|{n} vivres rapportés|{n} Futter geliefert|{n} de comida entregada|{n} de comida entregue
replace|选地图会替换当前存档。|Choosing a map replaces this run.|地図を選ぶと今の記録を上書きします。|지도를 선택하면 지금까지의 기록을 덮어씁니다.|La carte choisie remplacera la partie en cours.|Eine neue Karte ersetzt das aktuelle Spiel.|Elegir un mapa reemplaza la partida actual.|Escolher um mapa substitui a partida atual.
starveInfo|连续断粮 10 秒。试试少留育幼蚁，在水滴处种菌。|No food for 10 seconds. Try fewer nurses and plant fungi on a drop.|食料が10秒間ゼロ。育児係を減らし、水滴の場所でキノコを育てよう。|10초간 식량이 없었어요. 육아를 줄이고 물방울 위에 버섯을 키워 보세요.|Dix secondes sans vivres. Limitez les soins et cultivez sur les gouttes.|Zehn Sekunden ohne Futter. Verringere die Pflege und züchte Pilze auf Tropfen.|Diez segundos sin comida. Reduce la cría y cultiva hongos sobre las gotas.|Dez segundos sem comida. Reduza a criação e cultive fungos nas gotas.
winterInfo|未及时达成冬藏目标。点旗帜选路线，尽早运回琥珀。|Time ran out. Tap the flag to pick a goal and fetch amber earlier.|間に合わなかった。旗をタップして目標を選び、早めに琥珀を運ぼう。|시간이 다 됐어요. 깃발을 눌러 목표를 정하고 호박석을 일찍 나르세요.|Trop tard. Touchez le drapeau pour choisir un objectif et rapportez l’ambre plus tôt.|Zeit abgelaufen. Wähle über die Fahne ein Ziel und hole den Bernstein früher.|Se acabó el tiempo. Toca la bandera para elegir una meta y trae el ámbar antes.|O tempo acabou. Toque na bandeira para escolher uma meta e traga o âmbar mais cedo.
siloInfo|存粮上限 +45，可就近交粮|+45 storage and a closer drop-off|食料上限＋45。近くで荷下ろし|저장량 +45, 가까운 곳에 납품|Stock +45 et point de dépôt local|+45 Lagerplatz und neue Abgabestelle|+45 de capacidad y un punto de entrega|+45 de espaço e um ponto de entrega
nestInfo|工蚁上限 +5，育幼快 15%|+5 capacity, nursing +15%|定員＋5、育児速度＋15%|정원 +5, 육아 속도 +15%|Capacité +5, soins +15 %|+5 Plätze, Pflege +15 %|+5 plazas, cría +15 %|+5 vagas, criação +15%
farmInfo|每 9 秒长出一份菌，值 3 粮|Grow 3 food every 9 seconds|9秒ごとに食料3のキノコが育つ|9초마다 식량 3짜리 버섯이 자라요|3 vivres toutes les 9 secondes|3 Futter alle 9 Sekunden|3 de comida cada 9 segundos|3 de comida a cada 9 segundos
waterInfo|水滴处建菌圃，产速翻倍|Fungi grow twice as fast on a drop.|水滴の場所でキノコの成長速度が2倍。|물방울 자리에서 버섯이 두 배 빨리 자라요.|Sur une goutte, les champignons poussent deux fois plus vite.|Auf Tropfen wachsen Pilze doppelt so schnell.|Los hongos crecen el doble de rápido en las gotas.|Nas gotas, os fungos crescem duas vezes mais rápido.
amberInfo|每块琥珀分 4 趟送回蚁后，全群加速 9%，获 12 粮。|Four trips to the queen per amber. Each gives 12 food and +9% speed.|琥珀は4回に分けて女王へ。1個で食料＋12、全員の速度＋9%。|호박석을 4번에 나눠 여왕에게 배달하면 식량 +12, 전체 속도 +9%.|Quatre trajets vers la reine par ambre. Chaque ambre donne 12 vivres et +9 % de vitesse.|Pro Bernstein vier Wege zur Königin. Jeder Bernstein bringt 12 Futter und +9 % Tempo.|Cada ámbar requiere 4 viajes a la reina y da 12 de comida y +9 % de velocidad.|Cada âmbar exige 4 viagens à rainha e dá 12 de comida e +9% de velocidade.
goalInfo|入冬前运回 {n} 块琥珀，达成三种路线之一。可点选追踪。|Return {n} amber before winter and meet any of the three targets. Tap a goal to track it.|冬までに琥珀を{n}個届け、3つの目標のどれかを達成しよう。タップで表示を切り替え。|겨울 전에 호박석 {n}개를 나르고 아래 목표 중 하나를 달성하세요. 눌러서 목표를 표시해요.|Rapportez {n} bloc(s) d’ambre et atteignez un objectif avant l’hiver. Touchez-le pour le suivre.|Bringe vor dem Winter {n} Bernstein zurück und erfülle eines der drei Ziele. Zum Verfolgen antippen.|Trae {n} de ámbar y cumple una de las tres metas antes del invierno. Toca una para seguirla.|Traga {n} de âmbar e cumpra uma das três metas antes do inverno. Toque numa delas para acompanhar.
mid|连通 2 处食源，养到 7 只|Connect 2 sources and raise 7 workers.|餌場を2か所つなぎ、7匹育てる。|먹이터 2곳을 연결하고 일개미 7마리를 키우세요.|Reliez deux sources et élevez sept ouvrières.|Verbinde 2 Quellen und ziehe 7 Ameisen auf.|Conecta dos fuentes y cría siete obreras.|Ligue duas fontes e crie sete operárias.
routeInfo|点 ＋ 挖一格，花 4 粮。点远处预览最省粮的路，再点确认。点铲子建巢室。|Tap + to dig for 4 food. Tap farther to preview a cheap route, again to dig. Use a shovel to build.|＋をタップして食料4で掘る。遠くをタップして経路を確認、もう一度で掘る。シャベルで建築。|＋를 눌러 식량 4로 한 칸을 파세요. 먼 곳을 누르면 경로가 보이고 다시 누르면 파요. 삽으로 방을 지어요.|Touchez + pour creuser avec 4 vivres. Touchez au loin pour voir le trajet, puis confirmez en retouchant. La pelle sert à bâtir.|Tippe + zum Graben für 4 Futter. Tippe weiter weg für eine Vorschau und erneut zum Graben. Mit der Schaufel baust du.|Toca + para cavar por 4 de comida. Toca lejos para ver la ruta y otra vez para cavar. Usa la pala para construir.|Toque em + para cavar por 4 de comida. Toque longe para ver a rota e de novo para cavar. Use a pá para construir.
foodInfo|运到蚁后或粮仓才入账。每天补充地表食物，连续断粮 10 秒会失败。|Food counts at the queen or a granary. Surface plants refill daily. Ten seconds without food ends the run.|女王か食料庫に届くと食料が増える。地上の餌は毎日補充。食料ゼロが10秒続くと終了。|여왕이나 저장고에 도착하면 식량이 늘어요. 지상은 매일 보충돼요. 식량이 10초간 없으면 끝나요.|Livrez à la reine ou au grenier. Les plantes repoussent chaque jour. Dix secondes sans vivres mettent fin à la partie.|Futter zählt bei der Königin oder im Speicher. Pflanzen wachsen täglich nach. Zehn Sekunden ohne Futter beenden das Spiel.|Entrega a la reina o al granero. Las plantas se reponen a diario. Diez segundos sin comida ponen fin a la partida.|Entregue à rainha ou ao celeiro. As plantas se renovam diariamente. Dez segundos sem comida encerram o jogo.
scentInfo|点食源优先采集，再点取消。每天首次标记全群加速 65%，持续 8 秒。|Tap a source to favor it, again to clear. The first mark each day speeds all ants by 65% for 8 seconds.|餌場をタップして優先、再タップで解除。毎日最初の指定で8秒間全員の速度＋65%。|먹이터를 눌러 우선 지정하고 다시 눌러 취소해요. 매일 첫 표시로 8초간 전체 속도 +65%.|Touchez une source pour la privilégier, puis de nouveau pour annuler. Première marque du jour : vitesse +65 % pendant 8 s.|Tippe auf eine Quelle, um sie zu bevorzugen. Erneut tippen zum Löschen. Erste Markierung pro Tag bringt +65 % Tempo für 8 s.|Toca una fuente para darle prioridad y otra vez para cancelar. Primera marca diaria, +65 % de velocidad durante 8 s.|Toque numa fonte para dar prioridade e de novo para cancelar. A primeira marca do dia dá +65% de velocidade por 8 s.
careInfo|用箭头分工。孵化花 {n} 粮，另保留 2 粮。满巢后育幼蚁自动采集。|Use the arrows to reassign workers. Hatching costs {n} food plus 2 held in reserve. Nurses forage at capacity.|矢印で分担。羽化には食料{n}と予備の2が必要。満員なら育児係も採集する。|화살표로 일을 나눠요. 우화는 식량 {n}을 쓰고 2는 남겨요. 만실이면 육아 개미도 채집해요.|Répartissez avec les flèches. Chaque naissance coûte {n} vivres et exige 2 de réserve. À capacité maximale, toutes récoltent.|Verteile mit den Pfeilen. Jede neue Ameise kostet {n} Futter und braucht 2 als Reserve. Bei vollem Nest sammeln alle.|Reparte tareas con las flechas. Cada cría cuesta {n} de comida y exige 2 de reserva. Con el nido lleno, todas recolectan.|Divida tarefas com as setas. Cada cria custa {n} de comida e exige 2 de reserva. Com o ninho cheio, todas coletam.
steps|回程 {n} 段|{n} steps back|帰り道は{n}区間|복귀 {n}구간|Retour en {n} étapes|Rückweg in {n} Schritten|Regreso en {n} tramos|Volta em {n} trechos
autoSave|自动存档|Autosaved|自動保存|자동 저장|Sauvegarde auto|Automatisch gespeichert|Guardado automático|Salvamento automático
noSave|无法存档，本局仍可玩|Saving unavailable. Play continues.|保存不可。プレイは可能です。|저장할 수 없지만 계속할 수 있어요.|Sauvegarde indisponible. Jeu possible.|Speichern nicht möglich. Spielen geht weiter.|No se puede guardar. Puedes seguir jugando.|Não foi possível salvar. Você pode continuar.
recovered|存档异常，已恢复可用进度|Damaged save. Loaded safe progress.|保存データに異常。利用できる状態に戻しました。|저장 오류로 사용 가능한 진행 상태를 불러왔어요.|Sauvegarde endommagée. Progression disponible chargée.|Spielstand beschädigt. Verfügbare Daten geladen.|Datos dañados. Se cargó el progreso disponible.|Dados danificados. Progresso disponível recuperado.
hunger|断粮！还剩 {n} 秒，快去采集|Hungry! {n}s left. Forage now!|食料切れ！残り{n}秒、急いで採集！|식량 고갈! {n}초 남았어요. 채집하세요!|Famine ! Encore {n} s. Récoltez !|Hunger! Noch {n} s. Jetzt sammeln!|¡Hambre! Quedan {n} s. ¡Recolecta!|Fome! Restam {n} s. Colete agora!
confirm|再点同一处挖通，花 {n} 粮|Tap again to dig for {n} food|もう一度タップで食料{n}を使って掘る|다시 눌러 식량 {n}으로 굴 파기|Retouchez pour creuser avec {n} vivres|Nochmals tippen und für {n} Futter graben|Toca de nuevo para cavar por {n} de comida|Toque de novo para cavar por {n} de comida
paused|已暂停 · 点 ▶ 继续，可先规划|Paused · plan or tap ▶ to resume|一時停止中・▶で再開|일시 정지 · ▶로 계속|Pause · ▶ pour continuer|Pause · Weiter mit ▶|Pausa · ▶ para continuar|Pausa · ▶ para continuar
begin|点箭头下的铲子，建第一间巢室|Tap the shovel under the arrow to build.|矢印の下のシャベルをタップして部屋を作ろう。|화살표 아래 삽을 눌러 첫 방을 지으세요.|Touchez la pelle sous la flèche pour bâtir.|Tippe zum Bauen auf die Schaufel unter dem Pfeil.|Toca la pala bajo la flecha para construir.|Toque na pá sob a seta para construir.
low|存粮不足，调工蚁去采集|Low food. Send more foragers.|食料不足。採集係を増やそう。|식량 부족! 채집을 늘리세요.|Réserves basses. Renforcez la récolte.|Kaum Vorräte. Schicke mehr zum Sammeln.|Poca comida. Envía más recolectoras.|Pouca comida. Envie mais coletoras.
second|点麦穗挖通食源，或建菌圃|Tap wheat to dig to it, or grow fungi.|小麦をタップして道を掘るかキノコ畑を作ろう。|밀을 눌러 길을 파거나 버섯밭을 지으세요.|Touchez le blé pour creuser ou cultivez des champignons.|Tippe zum Graben auf Weizen oder baue ein Pilzbeet.|Toca el trigo para cavar o cultiva hongos.|Toque no trigo para cavar ou cultive fungos.
add|点 → 调一只工蚁去育幼|Tap → to assign a nurse.|→で1匹を育児係に。|→로 육아 개미를 늘리세요.|Touchez → pour affecter une nourrice.|Tippe → für mehr Pflege.|Toca → para asignar una nodriza.|Toque em → para cuidar de mais crias.
grow|育幼越多孵化越快，每只花 {n} 粮|More nurses hatch faster. Cost {n} each.|育児係が多いほど早く羽化。食料は1匹{n}。|육아가 많으면 우화가 빨라져요. 한 마리당 식량 {n}.|Plus de soins accélèrent les naissances. Coût : {n}.|Mehr Pflege beschleunigt die Brut. Kosten je {n}.|Más nodrizas aceleran la cría. Coste por cría, {n}.|Mais cuidadoras aceleram a criação. Custo por cria, {n}.
find|点深处的金色琥珀，挖路运回|Tap deep amber to dig a route.|深い所の琥珀をタップして道を掘ろう。|깊은 곳의 호박석을 눌러 길을 파세요.|Touchez l’ambre en profondeur pour creuser.|Tippe auf Bernstein in der Tiefe für den Weg.|Toca el ámbar del fondo para cavar.|Toque no âmbar lá no fundo para cavar.
needNest|点铲子建育婴室，扩大蚁群|Build a nursery to raise the limit.|育児室を作って定員を増やそう。|육아실을 지어 정원을 늘리세요.|Bâtissez une nurserie pour agrandir le nid.|Baue eine Brutkammer für mehr Platz.|Haz un criadero para tener más obreras.|Faça um berçário para ter mais operárias.
needSilo|点铲子建粮仓，提高存粮上限|Build a granary for more storage.|食料庫を作って上限を増やそう。|저장고를 지어 식량 한도를 늘리세요.|Bâtissez un grenier pour stocker plus.|Baue einen Speicher für mehr Vorräte.|Haz un granero para guardar más comida.|Faça um celeiro para guardar mais comida.
transport|工蚁正分趟把琥珀运给蚁后|Workers ferry amber to the queen.|働きアリが女王に琥珀を運んでいる。|일개미가 여왕에게 호박석을 나르고 있어요.|Les ouvrières rapportent l’ambre à la reine.|Ameisen tragen Bernstein zur Königin.|Las obreras llevan ámbar a la reina.|As operárias levam âmbar à rainha.
dry|食源空了，试试水滴旁的菌圃|Sources dry. Grow fungi on a drop.|餌場が空。水滴の場所にキノコ畑を。|먹이터가 비었어요. 물방울에 버섯을 심으세요.|Plus de vivres. Cultivez sur une goutte.|Quellen leer. Züchte Pilze auf Tropfen.|Fuentes vacías. Cultiva hongos sobre una gota.|Fontes vazias. Cultive fungos em uma gota.
reduce|点 ← 调回采集，节省幼蚁口粮|Tap ← to forage and save food.|←で採集に回して食料を節約しよう。|←로 채집을 늘려 식량을 아끼세요.|Touchez ← pour récolter et économiser.|Tippe ← zum Sammeln und Sparen.|Toca ← para recolectar y ahorrar.|Toque em ← para coletar e economizar.
forecast|每天 24 秒，留意明天天气|Each day lasts 24s. Watch the forecast.|1日は24秒。明日の天気に注意。|하루는 24초예요. 내일 날씨를 살피세요.|Un jour dure 24 s. Consultez les prévisions.|Ein Tag dauert 24 s. Beachte die Vorhersage.|Cada día dura 24 s. Consulta el pronóstico.|O dia dura 24 s. Veja a previsão.
scent|点食源优先采集，每天首次可加速|Tap a source to favor it. First daily tap boosts speed.|餌場をタップして優先。毎日初回は加速。|먹이터를 누르면 우선 채집해요. 매일 첫 표시는 가속!|Touchez une source à privilégier. Premier choix du jour : accélération.|Tippe auf eine Quelle. Die erste Wahl am Tag erhöht das Tempo.|Toca una fuente para priorizarla. La primera marca del día acelera.|Toque numa fonte para priorizar. A primeira marca do dia acelera.
built|首间巢室建成，奖励 6 粮|First room! +6 food|最初の部屋！食料＋6|첫 방 완성! 식량 +6|Première salle ! +6 vivres|Erster Raum! +6 Futter|¡Primera sala! +6 de comida|Primeira sala! +6 de comida
buildHere|点新挖出的铲子建巢室|Tap a new shovel to build.|新しいシャベルをタップして部屋を作ろう。|새 삽을 눌러 방을 지으세요.|Touchez une nouvelle pelle pour bâtir.|Tippe zum Bauen auf die neue Schaufel.|Toca la pala nueva para construir.|Toque na pá nova para construir.
closed|天气不宜，改采其他食源|Closed today. Try another source.|今日は採集不可。別の餌場へ。|오늘은 닫혔어요. 다른 먹이터를 고르세요.|Source fermée. Choisissez-en une autre.|Heute geschlossen. Wähle eine andere Quelle.|Hoy no está disponible. Prueba otra fuente.|Hoje está fechada. Tente outra fonte.
poor|粮食不够，先让工蚁运粮|Not enough food. Let workers deliver.|食料不足。運んでくるのを待とう。|식량이 부족해요. 배달을 기다리세요.|Pas assez de vivres. Attendez la livraison.|Zu wenig Futter. Warte auf die Lieferung.|Falta comida. Espera una entrega.|Falta comida. Aguarde uma entrega.
auto|已恢复自动选路|Automatic routing|自動選択に戻った|자동 경로 선택|Trajets automatiques|Automatische Wege|Rutas automáticas|Rotas automáticas
priority|优先采集圈内食源|Marked source favored|印のある餌場を優先|표시한 먹이터 우선|Priorité à la source marquée|Markierte Quelle bevorzugt|Prioridad a la fuente marcada|Prioridade à fonte marcada
boost|留下气味，全群加速 8 秒|Scent trail! Speed up for 8s.|香りの道！8秒間加速|향기 길! 8초간 가속|Piste odorante ! Accélération de 8 s.|Duftspur! Höheres Tempo für 8 s.|¡Rastro de olor! Aceleración de 8 s.|Trilha de cheiro! Aceleração por 8 s.
noGather|没有采集蚁，注意存粮|No foragers. Watch your reserves.|採集係なし。食料に注意！|채집 개미가 없어요. 식량을 확인하세요.|Aucune récolte. Surveillez les réserves !|Niemand sammelt. Achte auf den Vorrat.|Nadie recolecta. Vigila las reservas.|Ninguém coleta. Cuide das reservas.`;
  for(const row of messages.split('\n')){
    const [key,...values]=row.split('|');
    values.forEach((text,i)=>{data[languages[i].code][key]=text});
  }
  BooplandI18n.register('ant-burrow',data);
})();
