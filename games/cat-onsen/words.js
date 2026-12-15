(() => {
'use strict';
const langs=['zh-CN','en','ja','ko','fr','de','es','pt-BR'];
const words=Object.fromEntries(langs.map(l=>[l,{}]));
const rows=`
title|猫咪温泉旅馆|Kitty Hot Springs|ねこ温泉旅館|고양이 온천 여관|Les bains du chat|Katzen-Therme|Termas del gato|Termas do Gato
album|访客图鉴|Guest book|お客さま帳|방명록|Livre d’or|Gästebuch|Libro de visitas|Livro de visitas
help|经营手册|Inn guide|宿の手引き|운영 안내|Guide de l’auberge|Handbuch|Guía de la posada|Guia da pousada
pause|已暂停|Paused|一時停止|일시 정지|Pause|Pause|En pausa|Pausa
day|第 {n} 天|Day {n}|{n}日目|{n}일 차|Jour {n}|Tag {n}|Día {n}|Dia {n}
am|午|Noon|昼|낮|Midi|Mittag|Día|Dia
pm|晚|Night|夜|밤|Soir|Abend|Noche|Noite
goal|第 8 天晚达成|By night 8|8日目の夜までに|8일 밤 목표|Au soir du 8ᵉ jour|Ziel am 8. Abend|Meta de la noche 8|Meta da 8ª noite
detail|本轮账本|Shift ledger|今回の帳簿|이번 장부|Comptes du service|Abrechnung|Cuentas del turno|Contas do turno
report|客人退房了|Check-out|お見送り|체크아웃|Départ des clients|Abreise|Salida de huéspedes|Despedida
build|改建|Remodel|改装|개조|Travaux|Umbau|Reforma|Reforma
expand|扩建|Expand|増築|증축|Agrandir|Ausbau|Ampliar|Ampliar
income|客房收入|Receipts|売上|매출|Recettes|Einnahmen|Ingresos|Receita
food|餐礼|Extras|食事と贈物|식사와 선물|Extras|Extras|Extras|Extras
rent|开销|Rent|経費|경비|Loyer|Miete|Renta|Aluguel
total|结余|Balance|残高|잔액|Solde|Saldo|Saldo|Saldo
balance|可用|Available|手元|가용액|Disponible|Verfügbar|Disponible|Disponível
poor|现钱不足，先攒一轮。|Save up before building.|お金が足りません。|돈이 부족해요.|Économisez encore un peu.|Erst noch etwas sparen.|Ahorra antes de construir.|Junte mais moedas.
gift|送礼|Gifts|贈り物|선물|Cadeaux|Geschenke|Regalos|Presentes
removeGift|撤回礼物|No gifts|贈らない|선물 취소|Sans cadeau|Ohne Geschenk|Sin regalos|Sem presentes
chef|猫咪小灶|Chef’s treat|特別料理|특별식|Plat du chef|Extraessen|Plato especial|Prato especial
undo|重置本轮安排|Clear this plan|今回の予定を戻す|이번 배정 초기화|Effacer le plan|Plan zurücksetzen|Borrar el plan|Limpar plano
speed|播放速度|Speed|速度|속도|Vitesse|Tempo|Velocidad|Velocidade
serve|迎客|Open|開店|영업|Ouvrir|Öffnen|Abrir|Abrir
save|存档|Save|保存|저장|Sauver|Speichern|Guardar|Salvar
restart|重新经营|Restart|最初から|새 게임|Rejouer|Neustart|Reiniciar|Reiniciar
cancel|取消|Cancel|取消|취소|Annuler|Zurück|Cancelar|Cancelar
close|关闭|Close|閉じる|닫기|Fermer|Schließen|Cerrar|Fechar
resume|继续|Resume|続ける|계속|Continuer|Weiter|Seguir|Continuar
done|确定|Done|決定|완료|Valider|Fertig|Listo|Pronto
retry|重试本轮|Retry shift|今回をやり直す|다시 도전|Réessayer|Erneut|Reintentar|Tentar de novo
next|下一轮|Next shift|次の営業|다음 영업|Suite|Weiter|Siguiente|Próximo turno
free|自由续玩|Free play|自由に続ける|자유 플레이|Mode libre|Freies Spiel|Juego libre|Jogo livre
love|好评|Hearts|評判|평판|Cœurs|Herzen|Corazones|Corações
fav|最爱|Favorite|大好き|최애|Favori|Liebling|Favorito|Favorito
i0|青竹间|Bamboo|竹の間|대나무방|Bambou|Bambus|Bambú|Bambu
i1|樱花间|Blossom|桜の間|벚꽃방|Sakura|Kirschblüte|Cerezo|Cerejeira
i3|岩泉|Rock pool|岩風呂|바위탕|Roche|Steinbad|Roca|Pedra
i4|柚子汤|Yuzu bath|柚子湯|유자탕|Yuzu|Yuzubad|Yuzu|Yuzu
i6|饭团|Rice ball|おにぎり|주먹밥|Onigiri|Reisball|Onigiri|Onigiri
i7|烤鱼|Grilled fish|焼き魚|생선구이|Poisson grillé|Grillfisch|Pescado|Peixe
i8|团子|Dango|団子|당고|Dango|Dango|Dango|Dango
g0|绒绒|Fluff|ふわり|보송|Plume|Flocke|Nube|Floco
g1|栗子|Chestnut|くり|밤톨|Marron|Kuno|Castaña|Castanha
g2|小灰|Ash|すみ|잿빛|Grisou|Asche|Ceniza|Cinza
g3|布丁|Pip|ぷりん|푸딩|Flan|Pip|Flan|Pudim
g4|红豆|Bean|あずき|팥이|Rouxy|Bohne|Rojo|Feijão
g5|团团|Mochi|もち|모찌|Mochi|Mochi|Mochi|Mochi
g6|白露|Dew|しずく|이슬|Rosée|Tau|Rocío|Orvalho
g7|月牙|Luna|つき|달이|Lune|Luna|Luna|Lua
e0|开张 · 两间房享包场奖|Opening · 2 suites earn a bonus|開店・2室で貸切特典|개장 · 두 방 보너스|Bonus à deux suites|Bonus bei 2 Suiten|Bono con 2 suites|Bônus com 2 suítes
e1|渔市 · 烤鱼免费|Fish market · Free fish|魚市・焼き魚無料|어시장 · 생선 무료|Marché · Poisson offert|Markt · Gratis Fisch|Mercado · Pescado gratis|Feira · Peixe grátis
e2|柚子节 · 柚汤合意 +4 金|Yuzu match +4 coins|柚子湯好みで売上 +4|유자탕 적중 +4금|Yuzu aimé +4 pièces|Yuzu-Wunsch +4 Münzen|Acierto yuzu +4 monedas|Yuzu favorito +4 moedas
e3|工匠日 · 每处改建 2 金|Remodel for 2 per item|改装1か所につき2枚|개조 한 곳당 2금|Travaux à 2 l’unité|Umbau je 2 Münzen|Reforma a 2 por pieza|Reforma por 2 cada
e4|美食节 · 餐食合意 +1 心|Meal match +1 heart|食事の好みで評判 +1|음식 적중 +1점|Plat aimé +1 cœur|Wunschessen +1 Herz|Plato ideal +1 corazón|Prato ideal +1 coração
e5|山泉日 · 岩泉合意 +4 金|Rock pool match +4 coins|岩風呂好みで売上 +4|바위탕 적중 +4금|Bain roche aimé +4 pièces|Steinbad-Wunsch +4 Münzen|Acierto roca +4 monedas|Pedra favorita +4 moedas
e6|双厨 · 午晚各一次小灶|Chef’s treat each shift|毎回特別料理が作れる|매회 특별식|Un plat spécial par service|Extraessen je Schicht|Especial cada turno|Especial a cada turno
e7|满月 · 全中多收 4 金|Full match +4 coins|全一致で売上 +4|모두 적중 +4금|Sans faute +4 pièces|Volltreffer +4 Münzen|Acierto total +4 monedas|Tudo certo +4 moedas
first|给{g}选一列，尽量配齐房、汤和餐食。|Tap a suite for {g}. Match the pictures.|{g}に合う絵の部屋と湯を選ぼう。|{g}에게 그림이 맞는 방을 골라요.|Touchez une suite pour {g} selon les images.|Suite für {g} antippen. Bilder abgleichen.|Elige una suite para {g} según los dibujos.|Toque na suíte ideal para {g}. Veja as figuras.
swap|点一列替换客人，换{g}入住。|Tap a suite to put {g} in it.|部屋を押して{g}と交代。|방을 눌러 {g} 입실.|Touchez une suite pour y loger {g}.|Suite für {g} zum Tauschen antippen.|Toca una suite para alojar a {g}.|Toque na suíte para hospedar {g}.
ready|看看预计收支，准备迎客。|Check your balance, then open.|収支を確認して開店しよう。|잔액 확인 후 영업해요.|Vérifiez le solde et ouvrez.|Saldo prüfen und öffnen.|Revisa el saldo y abre.|Confira o saldo e abra.
edit|点锤子换房或池，改建保留到下一轮。|Tap a hammer to refit. Changes carry over.|金づちで部屋や湯を改装。次回も残るよ。|망치로 방과 탕을 바꿔요. 다음에도 유지돼요.|Marteau pour rénover. Les travaux restent.|Hammer zum Umbauen. Änderungen bleiben.|El martillo reforma. Los cambios se conservan.|Use o martelo. As reformas permanecem.
chefTip|点厨师帽，每天免费给一位住客做爱吃的菜。|Chef hat · one free favorite meal per day.|帽子で1日1名に好物を無料で作れるよ。|요리사 모자 · 하루 한 명에게 최애식 무료.|Toque · un plat préféré offert par jour.|Kochmütze · ein Gratiswunschessen pro Tag.|Gorro · un plato favorito gratis al día.|Chapéu · um prato favorito grátis por dia.
giftTip|送礼给本轮所有住客，每位花 4 金加 1 心。|Gifts for all · 4 coins per guest for +1 heart each.|全員に贈る。1名4枚で評判 +1。|전원 선물 · 인당 4금으로 +1점.|Cadeaux pour tous · 4 pièces et +1 cœur chacun.|Geschenke für alle · je 4 Münzen für +1 Herz.|Regalos para todos · 4 monedas por +1 corazón cada uno.|Presentes para todos · 4 moedas por +1 coração cada.
bookTip|点图鉴看稀客，点账本预览下轮。|Book for rare guests · Ledger for next shift.|帳面で珍客、帳簿で次回を確認。|도감에서 희귀 손님, 장부에서 다음 손님 확인.|Livre pour les rares, comptes pour la suite.|Gästebuch für seltene Gäste, Saldo für Ausblick.|Libro para visitas raras, cuentas para ver quién viene.|Livro para raros, contas para ver quem vem.
seatFirst|先安排客人入住。|Assign a suite first.|先に部屋を選んでね。|방을 먼저 배정해요.|Attribuez une suite.|Erst eine Suite zuweisen.|Asigna una suite primero.|Primeiro atribua uma suíte.
used|今天的小灶用完了。|No chef’s treats left today.|今日の特別料理は終了。|오늘의 특별식은 끝났어요.|Plus de plat spécial aujourd’hui.|Heute kein Extraessen mehr.|Hoy no quedan especiales.|Acabou o especial de hoje.
walk|去泡汤，回房歇脚。|On the way|移動中|이동 중|En chemin|Unterwegs|De camino|A caminho
eat|开饭啦|Dinner is served|お食事中|식사 중|À table|Guten Appetit|A comer|À mesa
bath|热气腾腾，正好泡汤|Time for a soak|いい湯だなあ|온천욕 중|Au bain|Badezeit|Hora del baño|Hora do banho
rest|晚安，好梦|Sweet dreams|おやすみ|좋은 꿈 꿔요|Faites de beaux rêves|Süße Träume|Dulces sueños|Bons sonhos
`;

const more=`
t0|怕吵 · 至多两客 +1 金|Shy · max 2 guests +1 coin|静か好き・2名以下 +1枚|조용히 · 2명 이하 +1금|Timide · 2 clients max +1 pièce|Scheu · bis 2 Gäste +1 Münze|Tímida · máx. 2 visitas +1 moneda|Tímido · até 2 hóspedes +1 moeda
t1|贪睡 · 晚间 +1 金|Sleepy · night +1 coin|ねぼすけ・夜 +1枚|잠꾸러기 · 밤 +1금|Dormeur · soir +1 pièce|Langschläfer · abends +1 Münze|Dormilón · noche +1 moneda|Dorminhoco · noite +1 moeda
t2|挑嘴 · 小灶 +1 金|Fussy · chef’s treat +1 coin|美食家・特別料理 +1枚|미식가 · 특별식 +1금|Gourmet · plat du chef +1 pièce|Feinschmecker · Extraessen +1 Münze|Exigente · especial +1 moneda|Exigente · especial +1 moeda
t3|爱热闹 · 三客 +1 金|Social · 3 guests +1 coin|にぎやか好き・3名 +1枚|사교적 · 3명 +1금|Sociable · 3 clients +1 pièce|Gesellig · 3 Gäste +1 Münze|Sociable · 3 visitas +1 moneda|Sociável · 3 hóspedes +1 moeda
t4|爱收藏 · 收礼 +1 金|Collector · gifts +1 coin|収集家・贈り物 +1枚|수집가 · 선물 +1금|Collectionneur · cadeau +1 pièce|Sammler · Geschenk +1 Münze|Coleccionista · regalo +1 moneda|Colecionista · presente +1 moeda
t5|贪吃 · 烤鱼 +1 金|Hungry · fish +1 coin|食いしん坊・焼き魚 +1枚|먹보 · 생선 +1금|Gourmand · poisson +1 pièce|Hungrig · Fisch +1 Münze|Glotón · pescado +1 moneda|Guloso · peixe +1 moeda
t6|早起 · 午间 +1 金|Early bird · noon +1 coin|早起き・昼 +1枚|부지런함 · 낮 +1금|Matinale · midi +1 pièce|Frühaufsteher · mittags +1 Münze|Madruga · día +1 moneda|Madruga · dia +1 moeda
t7|夜游 · 晚间 +1 金|Night owl · night +1 coin|夜型・夜 +1枚|올빼미 · 밤 +1금|Nocturne · soir +1 pièce|Nachtaktiv · abends +1 Münze|Nocturna · noche +1 moneda|Noturna · noite +1 moeda
how|每天午晚两轮。点客人再点一列房和池。点已分配的客人再点原列可撤下，换列可交换。点菜盘选全店餐食。|Two shifts a day. Tap a guest, then a suite. Repeat to remove, or choose another suite to swap. Tap a dish for the whole inn.|昼夜の2回営業。客と縦一列の部屋を順に押す。同じ操作で解除、別の列で交換。皿で全員の食事を選ぶ。|하루 두 번 영업해요. 손님과 방 한 열을 눌러요. 반복하면 취소, 다른 열이면 교환해요. 접시로 공통 메뉴를 골라요.|Deux services par jour. Touchez un client, puis une colonne. Répétez pour retirer, changez de colonne pour échanger. Un plat pour tous.|Zwei Schichten am Tag. Gast und dann Spalte antippen. Wiederholen zum Entfernen, andere Spalte zum Tauschen. Ein Gericht für alle wählen.|Dos turnos al día. Toca un huésped y una columna. Repite para quitarlo o cambia de columna para intercambiar. Elige un plato para todos.|Dois turnos por dia. Toque no hóspede e na coluna. Repita para remover ou mude de coluna para trocar. Escolha um prato para todos.
rules|每满足一项得 1 心，星标最爱算 2 心。全中在图鉴点星。|Each match gives 1 heart. The starred wish counts twice. Match all to stamp the book.|一致で評判 +1。星付きは2倍。全一致で帳面に星。|그림이 맞으면 1점, 별은 2점. 모두 맞으면 도감에 별이 생겨요.|Chaque souhait vaut 1 cœur, le favori étoilé en vaut 2. Tous exaucés donnent une étoile au livre.|Jeder Treffer gibt 1 Herz, der Sternwunsch zählt doppelt. Alle erfüllt gibt einen Stern im Buch.|Cada acierto da 1 corazón. La estrella vale doble. Acierta todo para sellar el libro.|Cada acerto dá 1 coração. A estrela vale o dobro. Acerte tudo para marcar o livro.
fees|基础 0 至 4 心分别收 2、5、8、11、16 金。稀客全中另加 3 金。客卡金额已扣餐礼。点顶部看每轮开销与预估。|Base hearts 0–4 pay 2, 5, 8, 11 or 16 coins. Perfect rare visits pay 3 extra. Cards deduct food and gifts. Tap totals for expenses.|基本の評判0～4で売上2、5、8、11、16枚。珍客の全一致はさらに3枚。カードは食事と贈物を差し引いた額。上部で経費を確認。|기본 0~4점 수입은 2, 5, 8, 11, 16금. 희귀 손님 전부 적중 시 3금 추가. 카드 금액은 식사와 선물 차감 후예요. 상단에서 경비 확인.|De 0 à 4 cœurs de base, gagnez 2, 5, 8, 11 ou 16 pièces. Rare comblé +3. Cartes nettes des repas et cadeaux. Touchez le solde pour les frais.|Für 0–4 Basis-Herzen gibt es 2, 5, 8, 11 oder 16 Münzen. Seltene Volltreffer +3. Karten ziehen Essen und Geschenke ab. Saldo zeigt Kosten.|De 0 a 4 corazones base cobras 2, 5, 8, 11 o 16 monedas. Raro perfecto +3. Las tarjetas descuentan comida y regalos. Toca el saldo para ver gastos.|De 0 a 4 corações básicos rendem 2, 5, 8, 11 ou 16 moedas. Raro perfeito +3. Cartões descontam comida e presentes. Toque no saldo para ver despesas.
quiet|只建两间房时，基础满 3 心的每位住客额外给 2 金和 1 心。|With just two suites built, each guest with 3+ base hearts adds 2 coins and 1 heart.|2室だけの宿なら基本の評判3以上で1名ごとに2枚と評判 +1。|방이 두 개뿐일 때 기본 3점 이상 손님마다 2금과 1점 추가.|Avec seulement deux suites construites, chaque client à 3 cœurs de base ou plus donne 2 pièces et 1 cœur en plus.|Bei nur zwei gebauten Suiten gibt jeder Gast ab 3 Basis-Herzen zusätzlich 2 Münzen und 1 Herz.|Con solo dos suites construidas, cada huésped con 3 o más corazones base da 2 monedas y 1 corazón extra.|Com só duas suítes construídas, cada hóspede com 3 ou mais corações básicos dá 2 moedas e 1 coração extra.
wide|第三间多接一客，每轮开销 +5。迎客后永久失去两间房的包场奖。|One more guest, rent +5. Opening with three suites ends the two-suite bonus permanently.|1名追加、経費 +5。3室で開店後は貸切特典がなくなる。|한 명 추가, 경비 +5. 세 방으로 영업하면 두 방 보너스가 영구히 사라져요.|Un client en plus, loyer +5. Ouvrir à trois suites supprime définitivement le bonus à deux.|Ein Platz mehr, Miete +5. Nach Öffnung mit drei Suiten entfällt der Bonus für zwei dauerhaft.|Un huésped más, renta +5. Abrir con tres suites elimina para siempre el bono de dos.|Mais um hóspede, aluguel +5. Abrir com três suítes encerra de vez o bônus de duas.
unlock|本局累计全中 4 次可遇白露，8 次可遇月牙。|4 perfect stays this run unlock Dew, 8 unlock Luna.|今回の全一致4回でしずく、8回でつきが登場。|이번 게임에서 모두 적중 4회면 이슬, 8회면 달이 등장.|Dans cette partie, 4 séjours parfaits attirent Rosée et 8 attirent Lune.|4 perfekte Besuche in dieser Partie locken Tau an, 8 locken Luna an.|En esta partida, 4 estancias perfectas atraen a Rocío y 8 a Luna.|Nesta partida, 4 estadias perfeitas atraem Orvalho e 8 atraem Lua.
end|同时达成好评与结余目标才获奖。结局后可自由续玩。|Meet both goals to win. Keep playing after the finale.|評判と残高の両方を達成すると受賞。その後も遊べるよ。|두 목표를 모두 달성하면 수상해요. 결말 후에도 계속할 수 있어요.|Atteignez les deux objectifs pour gagner. Continuez après la finale.|Erreiche beide Ziele für den Preis. Danach kannst du weiterspielen.|Cumple ambas metas para ganar. Puedes seguir tras el final.|Cumpra as duas metas para vencer. Continue após o final.
saved|进度已自动保存。|Progress saved automatically.|自動保存しました。|자동 저장했어요.|Sauvegarde automatique effectuée.|Automatisch gespeichert.|Progreso guardado.|Progresso salvo.
offline|无法存档，离开会丢失进度。|Cannot save. Leaving loses progress.|保存不可。閉じると進行が消えます。|저장 불가. 나가면 진행 상황이 사라져요.|Sauvegarde impossible. Quitter efface la partie.|Speichern nicht möglich. Beim Verlassen geht der Stand verloren.|No se puede guardar. Salir borra el progreso.|Não foi possível salvar. Sair perde o progresso.
repair|存档损坏，已重新开店。|Damaged save. New inn opened.|保存データ破損。新しく始めました。|저장 손상으로 새로 시작해요.|Sauvegarde abîmée. Nouvelle partie.|Spielstand defekt. Neue Partie gestartet.|Partida dañada. Se inició otra.|Jogo salvo inválido. Novo jogo iniciado.
keep|回到第 1 天？仅保留访客图鉴。|Return to day 1? Only the guest book stays.|初日に戻る？お客さま帳だけ残ります。|첫날로 돌아갈까요? 방명록만 남아요.|Revenir au jour 1 ? Seul le livre reste.|Zurück zu Tag 1? Nur das Gästebuch bleibt.|¿Volver al día 1? Solo se conserva el libro.|Voltar ao dia 1? Só o livro fica.
danger|结余将为负，旅馆会停业。|Negative balance. The inn will close.|赤字で閉店します。|잔액 부족으로 폐업해요.|Solde négatif, fermeture prévue.|Minus im Konto. Die Herberge schließt.|Saldo negativo. La posada cerrará.|Saldo negativo. A pousada fechará.
broke|周转不灵，暂时停业|Out of funds|資金不足で休業|자금 부족으로 휴업|À court de fonds|Kasse leer|Sin fondos|Sem fundos
recover|重试会退回本轮支出。试试少改建，优先满足星标。|Retry to refund this shift. Remodel less and match starred wishes.|やり直すと今回の支出が戻るよ。改装を減らして星を狙おう。|재도전하면 이번 지출이 돌아와요. 개조를 줄이고 별을 맞춰요.|Réessayez pour récupérer vos dépenses. Réduisez les travaux et visez les étoiles.|Erneut versuchen erstattet die Ausgaben. Weniger umbauen, Sternwünsche erfüllen.|Reintenta para recuperar los gastos. Reforma menos y cumple deseos con estrella.|Tente de novo para recuperar os gastos. Reforme menos e priorize as estrelas.
win|金爪旅馆|Golden Paw Inn|金の肉球賞|황금 발바닥상|La Patte d’or|Goldene Pfote|Pata de Oro|Pata de Ouro
miss|与金爪奖擦肩而过|Just shy of the Golden Paw|金の肉球まであと一歩|황금 발바닥상까지 한 걸음|La Patte d’or vous échappe|Goldene Pfote verpasst|Se escapó la Pata de Oro|Faltou pouco para a Pata de Ouro
ending1|门口挂上金爪。只有两间房，小店也成了客人心里的家。|A golden paw hangs by the door. Just two rooms, and a home to so many.|入口に金の肉球。たった2室が皆の第二の家に。|문에 황금 발바닥이 걸렸어요. 단 두 방이 모두의 집이 됐어요.|Une patte d’or à la porte. Deux chambres et tant de gens chez eux.|Eine goldene Pfote an der Tür. Zwei Zimmer und ein Zuhause für viele.|Una pata de oro en la puerta. Dos cuartos y un hogar para tantos.|Uma pata de ouro na porta. Dois quartos e um lar para tantos.
ending2|第三间房也点亮了灯。金爪招牌下，老客带着新朋友来了。|All three rooms glow. Old guests bring new friends beneath the golden paw.|3室に明かりが灯る。金の肉球の下に常連さんと新しい友だち。|세 방에 불이 켜졌어요. 황금 발바닥 아래 단골들이 친구를 데려왔어요.|Trois chambres éclairées. Sous la patte d’or, les habitués amènent leurs amis.|Drei Zimmer leuchten. Unter der goldenen Pfote begrüßen Stammgäste neue Freunde.|Tres habitaciones iluminadas. Bajo la pata de oro, los clientes traen amigos.|Três quartos iluminados. Sob a pata de ouro, clientes trazem novos amigos.
`;
for(const line of (rows+more).trim().split(/\r?\n/).filter(Boolean)){
 const [key,...values]=line.split('|');
 langs.forEach((lang,i)=>words[lang][key]=values[i]);
}
BooplandI18n.register('cat-onsen',words);
})();
