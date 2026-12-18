(() => {
'use strict';
const languages = ['zh-CN','en','ja','ko','fr','de','es','pt-BR'];
const lines = `title|候鸟南飞|Southbound Flock|渡り鳥の旅|남쪽으로 가는 기러기|Cap au sud|Zug nach Süden|Rumbo al sur|Rumo ao sul
guide|飞行手册|Flight guide|飛行の手引き|비행 안내|Guide de vol|Flughandbuch|Guía de vuelo|Guia de voo
log|航程与新旅途|Log & new trip|記録と新しい旅|기록과 새 여정|Carnet et départ|Logbuch & Neustart|Diario y nueva ruta|Diário e nova rota
close|关闭|Close|閉じる|닫기|Fermer|Schließen|Cerrar|Fechar
clear|晴空|Clear|晴れ|맑음|Soleil|Sonnig|Sol|Sol
tail|顺风|Tailwind|追い風|순풍|Vent arrière|Rückenwind|A favor|A favor
head|逆风|Headwind|向かい風|역풍|Vent de face|Gegenwind|En contra|Contra
storm|雷暴|Storm|雷雨|폭풍|Orage|Gewitter|Tormenta|Tempestade
rain|暴雨|Heavy rain|大雨|폭우|Pluie forte|Starkregen|Aguacero|Chuva forte
pass|山谷|Pass|谷間|계곡|Col|Bergpass|Valle|Vale
left|左翼迎风|Left gust|左に強風|왼쪽 돌풍|Rafale à gauche|Böe links|Ráfaga izq.|Rajada à esq.
right|右翼迎风|Right gust|右に強風|오른쪽 돌풍|Rafale à droite|Böe rechts|Ráfaga der.|Rajada à dir.
road0|稻田|Rice fields|水田|논|Rizières|Reisfelder|Arrozales|Arrozais
road1|芦苇湖|Reed lake|葦の湖|갈대호|Lac aux roseaux|Schilfsee|Lago de juncos|Lago de juncos
road2|松岭|Pine ridge|松の峠|솔고개|Crête des pins|Kiefernkamm|Cresta de pinos|Serra dos pinhos
road3|北湾|North Bay|北の湾|북쪽 만|Baie du Nord|Nordbucht|Bahía Norte|Baía Norte
bird0|栗子|Rust|クリ|밤이|Roux|Rost|Cobre|Cobre
bird1|小蓝|Blue|アオ|파랑|Bleu|Blau|Azul|Azul
bird2|松针|Pine|マツ|솔이|Pin|Kiefer|Pino|Pinho
bird3|紫苏|Lilac|シソ|자두|Lilas|Lila|Lila|Lilás
bird4|啾啾|Pip|ピピ|삐삐|Pip|Pip|Pío|Piu
kind0|白额雁|White-fronted goose|マガン|쇠기러기|Oie rieuse|Blässgans|Ánsar careto|Ganso-de-testa-branca
kind1|斑头雁|Bar-headed goose|インドガン|줄기러기|Oie à tête barrée|Streifengans|Ánsar indio|Ganso-de-cabeça-listada
kind2|灰雁|Greylag goose|ハイイロガン|회색기러기|Oie cendrée|Graugans|Ánsar común|Ganso-bravo
kind3|白颊黑雁|Barnacle goose|カオジロガン|흰뺨기러기|Bernache nonnette|Weißwangengans|Barnacla cariblanca|Ganso-de-faces-brancas
kind4|雁宝宝|Gosling|ひな|아기 기러기|Oison|Küken|Ansarino|Filhote
perk0|逆风领飞少耗 3 点|Leads into headwinds for 3 less|向かい風で先頭なら消費−3|역풍 선두일 때 소모 −3|En tête face au vent, coût −3|Vorn bei Gegenwind −3 Kosten|Al frente contra el viento gasta 3 menos|Na frente contra o vento gasta 3 a menos
perk1|雨或雷暴领飞，中排各省 1 点|Leads in rain or storms, middle pair saves 1 each|大雨と雷雨で先頭なら中列の消費−1|폭우·폭풍 선두 시 가운데 둘 소모 −1|En tête sous la pluie ou l’orage, milieu +1|Vorn bei Regen oder Gewitter spart die Mitte je 1|Lidera con lluvia o tormenta, centro +1|Lidera na chuva ou tempestade, centro +1
perk2|山谷或雷暴领飞，后排各回 1 点|Leads in passes or storms, rear pair gains 1 each|谷間と雷雨で先頭なら後列に+1|계곡·폭풍 선두 시 뒤쪽 둘 +1|En tête au col ou par orage, arrière +1|Vorn am Pass oder bei Gewitter, hinten je +1|Lidera en valle o tormenta, atrás +1|Lidera no vale ou tempestade, atrás +1
perk3|领飞时啾啾多回 2 点|Pip gains 2 when Lilac leads|先頭ならピピに+2|선두일 때 삐삐 +2|En tête, Pip gagne 2|Vorn gibt Lila Pip +2|Al frente le da 2 a Pío|Na frente dá 2 a Piu
perk4|幼鸟在中排多耗 1，领飞多耗 2|Gosling costs 1 extra in the middle, 2 in front|中列の消費+1、先頭は+2|가운데 소모 +1, 선두 +2|Oison, coût +1 au milieu, +2 en tête|Küken braucht mittig 1, vorn 2 mehr|Gasta 1 más en el centro y 2 al frente|Gasta 1 a mais no centro e 2 na frente
first|带五只雁飞完 12 程，体力要大于 0|Fly 12 legs with all five above 0|5羽の体力を0より上に保ち全12区間へ|다섯 마리 모두 체력 1 이상으로 12구간 완주|12 étapes, 5 oies au-dessus de 0|12 Etappen, alle fünf über 0 halten|12 tramos con los cinco por encima de 0|12 trechos com os cinco acima de 0
tap|点两只换位。体力显示为现在 → 飞后|Tap two to swap. Energy now → after flight|2羽をタップで交代。体力は今 → 飛行後|두 마리를 눌러 교대. 체력 현재 → 비행 후|Touchez deux oies pour les échanger. Énergie avant → après|Zwei antippen zum Tausch. Energie jetzt → danach|Toca dos para intercambiar. Energía antes → después|Toque em dois para trocar. Energia antes → depois
choose|再点一只换位，或喂食|Tap another to swap or use food|もう1羽で交代、または餌やり|교대할 새를 누르거나 먹이기|Touchez une autre oie ou nourrissez-la|Andere Gans antippen oder füttern|Toca otra para cambiar o dale comida|Toque em outra para trocar ou alimente
teach|轮换领飞攒气流，后排歇脚|Change leaders for lift. Rest at the rear|先頭交代で気流をため、後列で休もう|선두 교대로 기류 충전, 뒤에서 휴식|Changez de tête pour planer. Repos à l’arrière|Wechsel vorn lädt Aufwind. Hinten ausruhen|Cambia de líder para ganar impulso. Descansa atrás|Troque o líder para ganhar impulso. Descanse atrás
useLift|借气流让领飞省 2，中排各省 1|Glide saves 2 in front and 1 each in the middle|滑空で先頭は2、中列は各1節約|활공하면 선두 2, 가운데 둘 1씩 절약|En planant, gain de 2 en tête et 1 au milieu|Gleiten spart vorn 2, mittig je 1|Planear ahorra 2 al frente y 1 en el centro|Planar poupa 2 na frente e 1 no centro
feed|喂食|Feed|餌やり|먹이기|Nourrir|Füttern|Alimentar|Alimentar
glide|借气流|Glide|滑空|활공|Planer|Gleiten|Planear|Planar
rescue|应急停落|Shelter|緊急着陸|긴급 착륙|Abri|Notrast|Refugio|Abrigo
fly|南飞|Fly|飛ぶ|비행|Voler|Fliegen|Volar|Voar
meal|点一只雁，起飞前回 6 点|Pick one for +6 before flight|飛ぶ前に1羽選んで+6|출발 전 한 마리 선택 +6|Choisissez une oie, +6 avant le vol|Eine Gans vor Abflug stärken (+6)|Elige un ave, +6 antes de volar|Escolha uma ave, +6 antes de voar
cancel|取消|Cancel|取消|취소|Annuler|Abbrechen|Cancelar|Cancelar
full|体力已满，请另选|Full energy. Pick another|体力は満タン。他の鳥を選ぼう|체력이 가득 찼어요. 다른 새를 선택하세요|Déjà en forme. Choisissez une autre oie|Schon voll. Andere Gans wählen|Energía llena. Elige otra ave|Energia cheia. Escolha outra ave
rest|全队立即回 4 点。整趟仅一次。|Restore 4 to everyone now. Once per trip.|全員の体力を今すぐ4回復。旅で1度だけ。|모두 즉시 체력 +4. 여정 중 한 번만 사용해요.|+4 pour toutes, tout de suite. Une fois par voyage.|Alle bekommen sofort 4 Energie. Einmal pro Reise.|Todos recuperan 4 ahora. Una vez por viaje.|Todos recuperam 4 agora. Uma vez por viagem.
danger|{names} 会掉队|{names} at risk|{names} が遅れそう|{names} 낙오 위험|En danger · {names}|In Gefahr · {names}|En riesgo · {names}|Em risco · {names}
save|调到后排、喂食或应急停落|Move to the rear, feed or shelter|後列に移すか、餌や緊急着陸を使おう|뒤로 보내거나 먹이기, 긴급 착륙|Placez à l’arrière, nourrissez ou mettez à l’abri|Nach hinten, füttern oder rasten|Mueve atrás, alimenta o busca refugio|Mova para trás, alimente ou busque abrigo
risk|体力会耗尽。坚持起飞将结束这趟旅程。|Energy will run out. Flying now ends the trip.|体力が尽きます。このまま飛ぶと旅は終了です。|체력이 바닥납니다. 지금 비행하면 여정이 끝나요.|Énergie épuisée en vol. Décoller mettra fin au voyage.|Die Kraft reicht nicht. Ein Start beendet die Reise.|Sin energía en vuelo. Si vuelas ahora, el viaje termina.|A energia vai acabar. Voar agora encerra a viagem.
edit|调整队形|Rearrange|並び直す|대형 조정|Réorganiser|Umstellen|Reorganizar|Reorganizar
giveup|仍然起飞|Fly anyway|それでも飛ぶ|그래도 비행|Voler quand même|Trotzdem fliegen|Volar igualmente|Voar mesmo assim
fork|选择栖地|Pick a stop|休憩地を選ぶ|쉼터 선택|Choisir une escale|Rastplatz wählen|Elige una parada|Escolha uma parada
stop|停靠并选定接下来三程|Rest and lock in the next three legs|ここで休み、次の3区間を確定|휴식 후 다음 세 구간 확정|Repos et choix des trois étapes|Rast und drei Etappen bestätigen|Descansa y fija los próximos tres tramos|Descanse e confirme os três trechos
all|全队|All|全員|전체|Groupe|Alle|Todos|Todos
won|全队到达越冬地！|All five arrived!|5羽で冬の湖に到着！|다섯 마리 모두 도착!|Toutes à bon port !|Alle am Wintersee!|¡Llegaron los cinco!|Os cinco chegaram!
lost|全队提前落地|Forced landing|不時着|불시착|Atterrissage forcé|Notlandung|Aterrizaje forzoso|Pouso forçado
cause|{names} 体力耗尽，全队提前落地。|{names} ran out of energy. The flock landed early.|{names} の体力が尽き、全員で着陸。|{names} 체력이 소진되어 모두 착륙했어요.|Énergie épuisée pour {names}. Le groupe a dû se poser.|{names} fehlt die Kraft. Alle mussten landen.|Sin energía · {names}. El grupo tuvo que aterrizar.|Sem energia · {names}. O grupo precisou pousar.
retry|重飞同一片天空|Retry this seed|同じ空で再挑戦|같은 하늘 재도전|Rejouer ce ciel|Erneut mit diesem Wetter|Repetir con este clima|Repetir com este clima
daily|每日航线|Daily flight|今日の空|오늘의 비행|Vol du jour|Tagesflug|Vuelo diario|Voo diário
random|随机新旅途|New random trip|新しい空の旅|새 무작위 여정|Voyage aléatoire|Neue Zufallsreise|Nuevo viaje al azar|Nova viagem aleatória
reset|将替换当前旅程，保留飞行纪录。|Replace this trip? Records are kept.|今の旅を上書きします。記録は残ります。|현재 여정을 바꿔요. 기록은 유지됩니다.|Remplacer ce voyage ? Le carnet sera conservé.|Diese Reise ersetzen? Rekorde bleiben erhalten.|¿Reemplazar este viaje? Se guardan los récords.|Substituir a viagem? Os recordes serão mantidos.
record|最远抵达|Longest arrival|最長到着距離|최장 완주|Record à l’arrivée|Längste Ankunft|Mayor distancia al llegar|Maior distância concluída
miles|累计里程|Total flown|総飛行距離|누적 거리|Distance totale|Gesamtstrecke|Distancia total|Distância total
wins|全员抵达|Safe arrivals|全員での到着|전원 도착|Arrivées réussies|Sichere Ankünfte|Llegadas a salvo|Chegadas seguras
b0|飞满 1470 km|Fly 1470 km|1470 km 飛行|1470 km 비행|Vol de 1470 km|1470 km fliegen|Volar 1470 km|Voar 1470 km
b1|不用应急停落|No shelter|緊急着陸なし|긴급 착륙 없음|Sans abri|Ohne Notrast|Sin refugio|Sem abrigo
b2|啾啾剩 5 点以上|Pip ≥ 5|ピピの体力 ≥ 5|삐삐 체력 ≥ 5|Pip ≥ 5|Pip ≥ 5|Pío ≥ 5|Piu ≥ 5
b3|四只成雁都领飞|All adults lead|成鳥全員が先頭に|모든 성조가 선두|Chaque adulte mène|Alle Großen führen|Todos lideran salvo Pío|Todos lideram menos Piu
book|雁群图鉴|Meet the flock|群れの図鑑|기러기 도감|Les oies|Vogelbuch|Las aves|As aves
rules|领飞最累，后排能恢复。箭头指向迎风侧，这一侧两只各多耗 1 点，另一侧尾雁多回 1 点。|Leading is hardest. Rest at the rear. The arrow marks the exposed side. Both spend 1 extra there. The opposite rear bird gains 1.|先頭は最も疲れ、後列で休めます。矢印側の2羽は消費+1、反対の後列は回復+1。|선두가 가장 힘들고 뒤에서 쉬어요. 화살표 쪽 두 마리는 소모 +1, 반대쪽 뒤는 회복 +1.|Mener fatigue, l’arrière permet de récupérer. La flèche indique le côté exposé. Les deux oies y dépensent 1 de plus, l’autre à l’arrière gagne 1.|Vorn ist es anstrengend, hinten gibt es Erholung. Auf der Pfeilseite brauchen beide 1 mehr. Gegenüber gewinnt die hintere Gans 1.|Liderar cansa. Atrás se descansa. La flecha señala el lado expuesto. Ambos gastan 1 más y el último del otro lado gana 1.|Liderar cansa. Atrás é possível descansar. As duas aves do lado da seta gastam 1 a mais e a última do outro lado ganha 1.
how|领飞与上程不同就攒 1 气流，最多存 3。借气流花 2，当程不再积攒。每程可喂一只，飞前回 6 点。再次点按钮取消预选。|Change leader from last leg for 1 lift (max 3). Gliding spends 2 and earns none. Feed one bird +6 before each leg. Tap again to undo.|前区間と先頭を変え気流+1（上限3）。滑空は2消費し獲得なし。餌は1区間に1羽、飛ぶ前に+6。再タップで解除。|선두 교대 시 기류 +1(최대 3). 활공 시 2 소비, 충전 없음. 매 구간 한 마리에게 출발 전 +6. 다시 눌러 취소.|Changez de tête pour 1 courant (max. 3). Planer en coûte 2 sans gain. Une ration par vol, +6 avant le départ. Retouchez pour annuler.|Wechsel vorn gibt 1 Aufwind (max. 3). Gleiten kostet 2, kein Zuwachs. Pro Flug einmal +6 vor dem Start füttern. Erneut tippen zum Abwählen.|Cambiar de líder da 1 de impulso (máx. 3). Planear consume 2 y no genera impulso. Una comida por tramo, +6 antes de salir. Toca de nuevo para anular.|Mudar o líder dá 1 de impulso (máx. 3). Planar gasta 2 e não gera impulso. Uma refeição por trecho, +6 antes de sair. Toque de novo para cancelar.
base|基础消耗 · 领飞 / 中排 / 后排|Base cost · front / middle / rear|基本消費 · 先頭 / 中列 / 後列|기본 소모 · 선두 / 중간 / 뒤|Coût · tête / milieu / arrière|Kosten · vorn / Mitte / hinten|Coste · frente / centro / atrás|Custo · frente / centro / atrás
nosave|存档不可用，仅本次有效|Storage off. This session only.|保存不可。今回のみ有効。|저장 불가. 이번에만 유효.|Stockage indisponible. Session seule.|Nur für diese Sitzung gespeichert.|Sin guardado. Solo esta sesión.|Sem salvamento. Só nesta sessão.`;
const messages=Object.fromEntries(languages.map(l=>[l,{}]));
for(const line of lines.split('\n')){
  const [key,...row]=line.split('|');
  if(row.length!==8)throw Error(key);
  languages.forEach((l,i)=>messages[l][key]=row[i]);
}
BooplandI18n.register('southbound',messages);
})();