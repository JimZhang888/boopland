(function(){
  'use strict';
  const languages=['zh-CN','en','ja','ko','fr','de','es','pt-BR'];
  const dictionaries=Object.fromEntries(languages.map(l=>[l,{}]));
  const rows=`
title|潮汐小馆|Tide & Table|潮風食堂|밀물 식당|La Table des marées|Gezeitenküche|Mesa de mareas|Mesa da Maré
statusLabel|经营状态|Café status|経営状況|경영 상태|État du café|Café-Status|Estado del café|Estado do café
shortTitle|潮汐小馆|Tide & Table|潮風食堂|밀물 식당|Les marées|Gezeiten|Las mareas|A Maré
subtitle|把日子，煮成喜欢的样子|A little place by the sea|海辺で、日々をおいしく|바닷가에서 차리는 하루|Un petit bonheur au bord de l’eau|Ein kleiner Ort am Meer|Un pequeño rincón junto al mar|Um cantinho à beira-mar
lobby|大厅|Lobby|ロビー|로비|Jeux|Spiele|Juegos|Jogos
summer|海边的夏天|A SUMMER BY THE SEA|海辺の夏|바닷가의 여름|UN ÉTÉ EN BORD DE MER|EIN SOMMER AM MEER|UN VERANO JUNTO AL MAR|UM VERÃO À BEIRA-MAR
day|第 {n} / 14 天|Day {n} / 14|{n} / 14 日目|{n} / 14일|Jour {n} / 14|Tag {n} / 14|Día {n} / 14|Dia {n} / 14
endlessDay|第 {n} 天 · 慢生活|Day {n} · Endless|{n} 日目 · 自由営業|{n}일 · 자유 영업|Jour {n} · Libre|Tag {n} · Endlos|Día {n} · Libre|Dia {n} · Livre
cash|贝币|Shells|貝コイン|조개 동전|Coquillages|Muscheln|Conchas|Conchas
fishStock|鲜鱼|Fish|鮮魚|생선|Poisson|Fisch|Pescado|Peixe
vegStock|时蔬|Greens|野菜|채소|Légumes|Gemüse|Verduras|Verduras
reputation|口碑|Reputation|評判|평판|Réputation|Ruf|Reputación|Reputação
saved|进度已自动保存|Progress saved|自動保存済み|자동 저장됨|Progression enregistrée|Fortschritt gespeichert|Progreso guardado|Progresso salvo
unsaved|本次进度无法保存|Saving is unavailable|保存できません|저장할 수 없어요|Sauvegarde indisponible|Speichern nicht möglich|No se puede guardar|Não foi possível salvar
badSave|存档无法读取，已开启新小馆。|The save could not be read. A fresh café is ready.|保存を読み込めず、新しい食堂を用意しました。|저장을 읽지 못해 새 식당을 열었어요.|Sauvegarde illisible. Un nouveau café vous attend.|Spielstand unlesbar. Ein neues Café ist bereit.|No se pudo leer la partida. Hay un café nuevo.|Não foi possível ler o jogo. Um novo café está pronto.
soundOff|开启音效|Enable sound|効果音をオン|효과음 켜기|Activer le son|Ton einschalten|Activar sonido|Ativar som
soundOn|关闭音效|Mute sound|効果音をオフ|효과음 끄기|Couper le son|Ton ausschalten|Silenciar|Silenciar
journal|经营手账|Café journal|経営手帳|경영 수첩|Carnet du café|Café-Tagebuch|Diario del café|Diário do café
help|玩法说明|How to play|遊び方|게임 방법|Comment jouer|Spielanleitung|Cómo jugar|Como jogar
close|关闭|Close|閉じる|닫기|Fermer|Schließen|Cerrar|Fechar
sceneLabel|可建造的海边小馆，20 块地|Seaside café, 20 building plots|海辺の食堂、建築区画20マス|건설 구역 20칸의 바닷가 식당|Café en bord de mer, 20 cases|Café am Meer, 20 Bauplätze|Café junto al mar, 20 parcelas|Café à beira-mar, 20 terrenos
sun|晴日|Sunshine|晴れ|맑음|Soleil|Sonnig|Soleado|Sol
breeze|海风|Sea breeze|海風|바닷바람|Brise marine|Meeresbrise|Brisa marina|Brisa do mar
rain|细雨|Gentle rain|小雨|보슬비|Pluie fine|Nieselregen|Llovizna|Chuva leve
golden|落日|Golden evening|夕焼け|노을|Soir doré|Goldener Abend|Atardecer|Entardecer
festival|港湾市集|Harbor festival|港のお祭り|항구 축제|Fête du port|Hafenfest|Fiesta del puerto|Festa do porto
sunDesc|时蔬饭更受欢迎 · 菜圃多产 1 份|Rice is popular · gardens +1|野菜ご飯が人気 · 菜園 +1|채소밥 인기 · 텃밭 +1|Riz apprécié · potagers +1|Reis beliebt · Gärten +1|Arroz popular · huertos +1|Arroz popular · hortas +1
breezeDesc|香煎鱼更受欢迎 · 渔棚多产 1 份|Fish is popular · docks +1|焼き魚が人気 · 漁小屋 +1|생선구이 인기 · 어장 +1|Poisson apprécié · pêche +1|Fisch beliebt · Fang +1|Pescado popular · pesca +1|Peixe popular · pesca +1
rainDesc|浓汤更受欢迎 · 鱼菜各多产 1 份|Soup is popular · harvests +1|スープが人気 · 各収穫 +1|수프 인기 · 각 수확 +1|Soupe appréciée · récoltes +1|Suppe beliebt · Ernten +1|Sopa popular · cosechas +1|Sopa popular · colheitas +1
goldenDesc|游客多了 · 今晚想吃香煎鱼|More visitors · fish is popular|観光客が増加 · 焼き魚が人気|관광객 증가 · 생선구이 인기|Plus de visiteurs · poisson apprécié|Mehr Besucher · Fisch beliebt|Más visitantes · pescado popular|Mais visitantes · peixe popular
festivalDesc|热闹的市集日 · 招牌浓汤最应景|A busy market · soup is popular|賑やかな市 · スープが人気|붐비는 장터 · 수프 인기|Marché animé · soupe appréciée|Voller Markt · Suppe beliebt|Mercado animado · sopa popular|Feira animada · sopa popular
cell|地块 {n}|Plot {n}|区画 {n}|구역 {n}|Case {n}|Platz {n}|Parcela {n}|Terreno {n}
empty|空地|Empty plot|空き地|빈 땅|Case libre|Freier Platz|Parcela libre|Terreno livre
level|{n} 级|Level {n}|レベル {n}|레벨 {n}|Niveau {n}|Stufe {n}|Nivel {n}|Nível {n}
table|餐桌|Table|テーブル|식탁|Table|Tisch|Mesa|Mesa
kitchen|厨房|Kitchen|厨房|주방|Cuisine|Küche|Cocina|Cozinha
garden|菜圃|Garden|菜園|텃밭|Potager|Garten|Huerto|Horta
dock|渔棚|Fishery|漁小屋|어장|Pêcherie|Fischerei|Pesquería|Pesqueiro
lantern|灯笼|Lanterns|提灯|등불|Lanternes|Laternen|Faroles|Lanternas
tea|茶摊|Tea stall|茶屋|찻집|Salon de thé|Teestand|Puesto de té|Banca de chá
tableDesc|每天接待 {n} 人；紧邻厨房，出餐更暖心。|Serves {n} daily. Next to a kitchen, service feels warmer.|1日 {n} 人。厨房の隣で接客が向上。|하루 {n}명. 주방 옆이면 서비스가 좋아져요.|{n} clients par jour. Près d’une cuisine, le service s’améliore.|{n} Gäste täglich. Neben einer Küche steigt die Zufriedenheit.|{n} clientes al día. Junto a una cocina mejora el servicio.|{n} clientes por dia. Ao lado da cozinha, o serviço melhora.
kitchenDesc|每天出餐 {n} 份；紧邻菜圃，菜品更好吃。|Cooks {n} meals daily. A neighboring garden improves quality.|1日 {n} 食。菜園の隣で味が向上。|하루 {n}인분. 텃밭 옆이면 맛이 좋아져요.|{n} repas par jour. Un potager voisin améliore les plats.|{n} Gerichte täglich. Ein Garten daneben erhöht die Qualität.|{n} platos al día. Un huerto vecino mejora la calidad.|{n} pratos por dia. Uma horta vizinha melhora a qualidade.
gardenDesc|每天收获 {n} 份时蔬，从次日开始。|Harvests {n} greens daily, starting tomorrow.|翌日から毎日、野菜 {n} 個を収穫。|내일부터 매일 채소 {n}개 수확.|{n} légumes par jour dès demain.|Ab morgen täglich {n} Gemüse.|{n} verduras al día desde mañana.|{n} verduras por dia a partir de amanhã.
dockDesc|每天捕获 {n} 份鲜鱼；只能建在最下方临海一排。|Catches {n} fish daily. Build only on the bottom seafront row.|毎日、魚 {n} 匹。最下段の海沿いのみ建築可能。|매일 생선 {n}개. 맨 아래 바닷가 줄에만 건설해요.|{n} poissons par jour. Uniquement sur la rangée du bas.|{n} Fische täglich. Nur auf der untersten Küstenreihe.|{n} pescados al día. Solo en la última fila costera.|{n} peixes por dia. Apenas na última fileira à beira-mar.
lanternDesc|提升四邻餐桌的氛围；覆盖更多餐桌比扎堆更有效。|Adds atmosphere to adjacent tables. Spread the light.|隣接テーブルの雰囲気を改善。広く照らそう。|인접 식탁의 분위기 향상. 골고루 밝혀 주세요.|Améliore les tables voisines. Répartissez la lumière.|Verbessert Nachbartische. Verteile das Licht.|Mejora mesas vecinas. Reparte la luz.|Melhora mesas vizinhas. Espalhe a luz.
teaDesc|每天向最多 {n} 位已接待客人售茶，每位额外收入 3 贝币。|Sells tea to up to {n} diners daily, earning 3 shells each.|1日最大 {n} 人にお茶を販売、各3コイン。|하루 손님 최대 {n}명에게 차 판매, 한 잔당 동전 3개.|Thé pour {n} clients maximum, 3 coquillages chacun.|Tee für bis zu {n} Gäste, je 3 Muscheln.|Té para hasta {n} clientes, 3 conchas cada uno.|Chá para até {n} clientes, 3 conchas cada.
todayMenu|今日手写菜单|TODAY’S CHALKBOARD|本日の手書き献立|오늘의 손글씨 메뉴|L’ARDOISE DU JOUR|HEUTIGE SPEISEKARTE|MENÚ DEL DÍA|CARDÁPIO DO DIA
rice|菜圃时蔬饭|Garden rice|菜園ご飯|텃밭 채소밥|Riz du potager|Gartenreis|Arroz de huerto|Arroz da horta
fishmeal|海盐香煎鱼|Sea-salt fish|海塩焼き魚|소금 생선구이|Poisson au sel marin|Fisch mit Meersalz|Pescado a la sal|Peixe ao sal marinho
soup|小馆招牌浓汤|Harbor chowder|港の濃厚スープ|항구 특제 수프|Soupe du port|Hafensuppe|Sopa del puerto|Sopa do porto
needVeg|时蔬 ×1|Greens ×1|野菜 ×1|채소 ×1|Légume ×1|Gemüse ×1|Verdura ×1|Verdura ×1
needFish|鲜鱼 ×1|Fish ×1|魚 ×1|생선 ×1|Poisson ×1|Fisch ×1|Pescado ×1|Peixe ×1
needBoth|鱼 1 · 菜 1 · 出餐耗时 ×2|Fish 1 · greens 1 · time ×2|魚1・野菜1・調理時間×2|생선1·채소1·조리시간×2|Poisson 1 · légume 1 · temps ×2|Fisch 1 · Gemüse 1 · Zeit ×2|Pescado 1 · verdura 1 · tiempo ×2|Peixe 1 · verdura 1 · tempo ×2
unlock|第 {n} 天解锁|Day {n}|{n} 日目に解放|{n}일 해금|Au jour {n}|Ab Tag {n}|Día {n}|Dia {n}
price|定价|Price|価格|가격|Prix|Preis|Precio|Preço
low|亲民|Friendly|お手頃|저렴|Doux|Günstig|Económico|Popular
fair|适中|Balanced|標準|보통|Équilibré|Normal|Equilibrado|Normal
high|精品|Premium|上質|고급|Premium|Gehoben|Selecto|Premium
market|码头集市|Quayside market|波止場市場|부두 시장|Marché du quai|Kaimarkt|Mercado del muelle|Mercado do cais
pack|每篮 6 份|6 per basket|1かご6個|한 바구니 6개|6 par panier|6 pro Korb|6 por cesta|6 por cesta
forecast|开门前算一算|Before we open|開店前の見通し|개점 전 예상|Avant d’ouvrir|Vor der Öffnung|Antes de abrir|Antes de abrir
guests|可接待|Guests|接客数|손님|Clients|Gäste|Clientes|Clientes
profit|预计净赚|Net profit|予想利益|예상 순익|Bénéfice net|Nettogewinn|Beneficio|Lucro líquido
satisfaction|满意度|Happiness|満足度|만족도|Satisfaction|Zufriedenheit|Satisfacción|Satisfação
open|挂上招牌 · 开门营业|Open the café|看板を出して開店|간판 걸고 영업 시작|Ouvrir le café|Café öffnen|Abrir el café|Abrir o café
finish|收摊|Finish day|営業終了|영업 마감|Finir la journée|Tag abschließen|Cerrar el día|Encerrar o dia
pause|暂停|Pause|一時停止|일시 정지|Pause|Pause|Pausar|Pausar
resume|继续|Resume|再開|계속|Reprendre|Weiter|Continuar|Continuar
serving|正在招待第 {n} / {total} 位客人|Serving guest {n} / {total}|接客中 {n} / {total} 人|접대 중 {n} / {total}명|Client {n} / {total}|Gast {n} / {total}|Cliente {n} / {total}|Cliente {n} / {total}
buildTitle|小馆改造|Make it yours|食堂づくり|식당 꾸미기|Votre petit café|Dein kleines Café|Hazlo tuyo|Do seu jeito
buildHint|选一样，再点空地|Choose, then tap a plot|選んで空き地をタップ|선택 후 빈 땅 누르기|Choisissez une case|Wählen, dann bauen|Elige y toca un terreno|Escolha e toque no terreno
undo|撤销|Undo|戻す|되돌리기|Annuler|Zurück|Deshacer|Desfazer
cancel|取消|Cancel|キャンセル|취소|Annuler|Abbrechen|Cancelar|Cancelar
goal|港湾之星|Harbor stars|港の星|항구의 별|Étoiles du port|Hafensterne|Estrellas del puerto|Estrelas do porto
goalDetail|第十四天，在港湾市集留下你的招牌。|Make your mark at the day-14 harbor festival.|14日目のお祭りで、食堂を輝かせよう。|14일 항구 축제에 식당 이름을 남겨요.|Brillez à la fête du port au jour 14.|Glänze beim Hafenfest am 14. Tag.|Deja huella en la fiesta del día 14.|Deixe sua marca na festa do dia 14.
goalGuests|累计招待 220 位客人|Serve 220 guests in total|累計220人を接客|누적 손님 220명|Servir 220 clients|Insgesamt 220 Gäste|Atender a 220 clientes|Atender 220 clientes
goalRep|最终口碑达到 90|Finish with reputation 90|最終評判90に到達|최종 평판 90|Finir avec une réputation de 90|Am Ende Ruf 90|Terminar con reputación 90|Terminar com reputação 90
goalCash|最后留下 1200 贝币|Finish with 1200 shells|最後に1200コインを残す|마지막 동전 1200개|Terminer avec 1200 coquillages|Am Ende 1200 Muscheln|Terminar con 1200 conchas|Terminar com 1200 conchas
welcome|海风吹来，今天开张|A little café, a fresh start|海風とともに、開店|바닷바람과 함께 개점|Un café, un nouveau départ|Ein Café, ein neuer Anfang|Un café, un nuevo comienzo|Um café, um novo começo
welcomeText|一座旧码头，十四天的夏天。厨房、餐桌和第一篮鲜鱼都备好了，就等你挂上招牌。|An old pier, fourteen summer days. Your kitchen, tables and first basket of fish are ready.|古い波止場、14日間の夏。厨房、テーブル、最初の魚は用意できています。|오래된 부두, 열나흘의 여름. 주방과 식탁, 첫 생선 바구니가 준비됐어요.|Un vieux quai, quatorze jours d’été. Cuisine, tables et premier panier de poissons vous attendent.|Ein alter Pier, vierzehn Sommertage. Küche, Tische und der erste Fischkorb stehen bereit.|Un viejo muelle, catorce días de verano. La cocina, las mesas y el pescado están listos.|Um velho cais, catorze dias de verão. Cozinha, mesas e o primeiro cesto de peixe estão prontos.
stepBuild|布置|Arrange|配置|배치|Aménager|Bauen|Diseñar|Organizar
stepMenu|备餐|Prepare|仕込み|준비|Préparer|Vorbereiten|Preparar|Preparar
stepOpen|迎客|Welcome|接客|맞이|Accueillir|Bewirten|Recibir|Receber
stepBuildText|添置设施，利用相邻加成|Build for neighbor bonuses|隣接効果を活用|인접 효과 활용|Profitez du voisinage|Nachbarboni nutzen|Aprovecha la cercanía|Use bônus de vizinhança
stepMenuText|看天气选菜单，按需补货|Match the weather, buy supplies|天気に合わせて仕入れ|날씨에 맞춰 재료 준비|Adaptez menu et stocks|Menü und Vorräte planen|Adapta menú y compras|Adapte menu e compras
stepOpenText|看客人入座，收下今日收入|Watch guests arrive and earn|お客様を迎えて稼ごう|손님을 맞고 수익 얻기|Servez et gagnez|Gäste bedienen und verdienen|Atiende y gana|Sirva e ganhe
begin|我的小馆，开张了|Let’s make it a good summer|素敵な夏を始めよう|멋진 여름을 시작해요|Un bel été commence|Auf einen schönen Sommer|Que empiece el verano|Vamos começar o verão
help1|点击底部设施，再点空地建造。点击已有设施可以升级、免费搬动或按投入的 60% 回收；开门前可以撤销操作。|Choose a building, then an empty plot. Tap buildings to upgrade, move freely or sell for 60%. Undo is available before opening.|施設を選び空き地に建築。既存施設は強化・無料移動・60%で売却できます。開店前は操作を戻せます。|시설을 고르고 빈 땅에 건설해요. 시설을 눌러 강화, 무료 이동, 투자액의 60%에 매각. 개점 전 되돌리기 가능.|Choisissez un bâtiment puis une case libre. Améliorez, déplacez gratuitement ou vendez à 60 %. Annulation avant ouverture.|Gebäude wählen, freien Platz antippen. Aufwerten, gratis versetzen oder für 60 % verkaufen. Vor dem Öffnen rückgängig machen.|Elige edificio y parcela. Mejora, mueve gratis o vende al 60 %. Puedes deshacer antes de abrir.|Escolha construção e terreno. Melhore, mova grátis ou venda por 60%. É possível desfazer antes de abrir.
help2|每日只做一道主菜。低价增加客流与满意度；精品定价提高单价，但客流和满意度会下降。天气偏爱的菜多 8 点满意度。|Serve one main dish per day. Low prices attract more, happier guests; premium prices trade demand and happiness for margin. Weather favorites add 8 happiness.|主菜は1日1種類。低価格は客数と満足度を増加。高価格は利益率を高めますが客数と満足度が低下。天気の人気料理は満足度+8。|하루 주메뉴 하나. 저렴하면 손님과 만족도 증가, 고급이면 단가 증가 대신 손님과 만족도 감소. 날씨 인기 메뉴는 만족도 +8.|Un plat par jour. Prix doux : plus de clients satisfaits. Premium : meilleure marge, moins de demande. Plat favori : satisfaction +8.|Ein Gericht täglich. Günstig: mehr und zufriedenere Gäste. Gehoben: mehr Marge, weniger Nachfrage. Wetterfavorit: +8 Zufriedenheit.|Un plato al día. Precio bajo atrae más y alegra; el alto mejora el margen pero reduce demanda y felicidad. Favorito: +8 felicidad.|Um prato por dia. Preço baixo atrai e agrada; premium aumenta a margem e reduz demanda e satisfação. Favorito: +8 satisfação.
help3|餐桌紧邻厨房、厨房紧邻菜圃、餐桌紧邻灯笼，都有加成。只有上下左右相邻有效；搬动设施不花钱。|Tables beside kitchens, kitchens beside gardens and tables beside lanterns gain bonuses. Only four-way neighbors count. Moving is free.|テーブルと厨房、厨房と菜園、テーブルと提灯で効果。上下左右のみ。移動は無料です。|식탁과 주방, 주방과 텃밭, 식탁과 등불이 인접하면 효과. 상하좌우만 인정. 이동 무료.|Tables près des cuisines, cuisines près des potagers et tables près des lanternes : bonus. Quatre directions seulement. Déplacement gratuit.|Tisch neben Küche, Küche neben Garten, Tisch neben Laterne gibt Boni. Nur direkte Nachbarn. Versetzen ist gratis.|Mesa junto a cocina, cocina junto a huerto y mesa junto a farol dan bonos. Solo cuatro direcciones. Mover es gratis.|Mesa junto à cozinha, cozinha junto à horta e mesa junto à lanterna dão bônus. Só quatro direções. Mover é grátis.
help4|菜圃与渔棚从次日起自动产出，库存各上限 60。接待量由客流、座位、厨房和食材中最少的一项决定。 浓汤烹饪较慢，每份占用两份基础出餐量。|Gardens and fisheries produce from tomorrow; each stock holds 60. Service is limited by demand, seats, kitchens and supplies. Chowder cooks slowly and uses two cooking slots per meal.|菜園と漁小屋は翌日から生産、在庫上限は各60。客数・席・厨房・食材の最小値が接客上限です。 スープは調理が遅く、1食で2食分の調理力が必要です。|텃밭과 어장은 내일부터 생산, 재고 한도 각각 60. 수요, 좌석, 주방, 재료 중 최솟값이 접대 수예요. 수프는 천천히 익혀 1인분에 조리량 2개를 사용해요.|Production dès demain, stock limité à 60 par ressource. Le service dépend de la demande, des places, cuisines et ingrédients. La soupe demande deux unités de cuisine par portion.|Produktion ab morgen, je 60 Lagerplätze. Nachfrage, Plätze, Küche und Zutaten begrenzen die Gästezahl. Suppe braucht pro Portion zwei Kochplätze.|Producción desde mañana, límite de 60 por recurso. Demanda, asientos, cocina e ingredientes limitan el servicio. La sopa utiliza dos unidades de cocina por plato.|Produção a partir de amanhã, limite de 60 por recurso. Demanda, assentos, cozinha e ingredientes limitam o serviço. A sopa usa duas unidades de cozinha por porção.
help5|每日支付设施维护费。接待人数达到 min(10+天数, 22) 且满意度至少 85，可获 25 贝币好评奖励。|Pay daily upkeep. Serve at least min(10 + day, 22) guests with happiness 85+ to earn a 25-shell bonus.|維持費は毎日発生。min(10+日数,22)人以上、満足度85以上で25コイン。|매일 유지비 지급. 손님 min(10+날짜,22)명 이상, 만족도 85 이상이면 동전 25개 보너스.|Entretien quotidien. Au moins min(10 + jour, 22) clients et satisfaction 85+ : bonus de 25.|Tägliche Kosten. Mindestens min(10 + Tag, 22) Gäste und Zufriedenheit 85+: Bonus 25.|Mantenimiento diario. Al menos min(10 + día, 22) clientes y felicidad 85+: bono de 25.|Manutenção diária. Pelo menos min(10 + dia, 22) clientes e satisfação 85+: bônus de 25.
help6|十四天后评定三枚港湾之星，也可以继续自由经营。自动存档；空格营业或暂停，Esc 取消，方向键选地块，Enter 确认。|Earn three harbor stars after 14 days, then keep playing. Autosave. Space opens or pauses; Esc cancels; arrows select plots; Enter confirms.|14日後に港の星を判定、その後も継続可能。自動保存。Spaceで開店・停止、Escで取消、矢印で区画選択、Enterで決定。|14일 후 별 평가, 이후 자유 영업. 자동 저장. Space 개점·정지, Esc 취소, 방향키 구역 선택, Enter 확인.|Trois étoiles après 14 jours, puis jeu libre. Sauvegarde auto. Espace : ouvrir/pause ; Échap : annuler ; flèches : case ; Entrée : valider.|Nach 14 Tagen Sterne, danach endlos. Autospeicherung. Leertaste: öffnen/pausieren; Esc: abbrechen; Pfeile: Platz; Enter: bestätigen.|Estrellas tras 14 días y luego juego libre. Autoguardado. Espacio abre/pausa; Esc cancela; flechas seleccionan; Enter confirma.|Estrelas após 14 dias, depois jogo livre. Salvamento automático. Espaço abre/pausa; Esc cancela; setas selecionam; Enter confirma.
busy|请等今日营业结束。|Finish today’s service first.|本日の営業を終えてください。|오늘 영업을 먼저 마쳐 주세요.|Terminez le service.|Erst den Tag beenden.|Termina el servicio.|Termine o serviço.
invalid|请选择有效地块。|Choose a valid plot.|有効な区画を選んでください。|올바른 구역을 골라 주세요.|Choisissez une case valide.|Gültigen Platz wählen.|Elige una parcela válida.|Escolha um terreno válido.
occupied|这里已有设施，请选空地。|This plot is occupied.|ここは使用中です。|이미 시설이 있어요.|Cette case est occupée.|Dieser Platz ist belegt.|Parcela ocupada.|Terreno ocupado.
locked|再经营几天，就能解锁。|This unlocks later in your summer.|数日後に解放されます。|조금 더 운영하면 해금돼요.|Disponible plus tard.|Wird später freigeschaltet.|Se desbloquea más adelante.|Será liberado mais adiante.
shore|渔棚要建在最下方临海一排。|Fisheries belong on the bottom seafront row.|漁小屋は最下段の海沿いへ。|어장은 맨 아래 바닷가 줄에 지어요.|Pêcheries sur la rangée du bas.|Fischerei auf die unterste Reihe.|Pesquería en la última fila costera.|Pesqueiro na última fileira costeira.
funds|贝币不够，先开门赚一笔吧。|Not enough shells. A day’s service can help.|コイン不足です。営業して稼ぎましょう。|동전이 부족해요. 영업해서 벌어 봐요.|Pas assez de coquillages. Ouvrez le café.|Zu wenig Muscheln. Öffne dein Café.|Faltan conchas. Abre el café.|Faltam conchas. Abra o café.
maxLevel|已经升到最高等级。|Already at the highest level.|最高レベルです。|이미 최고 레벨이에요.|Niveau maximal atteint.|Höchste Stufe erreicht.|Nivel máximo.|Nível máximo.
full|库存最多 60，装不下这一篮了。|Stock holds 60; this basket will not fit.|在庫上限60。このかごは入りません。|재고 한도 60, 이 바구니는 못 담아요.|Stock limité à 60, panier trop grand.|Lagerlimit 60, Korb passt nicht.|Límite 60; no cabe la cesta.|Limite 60; a cesta não cabe.
noService|需要餐桌、厨房和所选菜品的食材。|You need a table, kitchen and ingredients.|テーブル、厨房、選んだ料理の食材が必要です。|식탁, 주방, 선택한 메뉴 재료가 필요해요.|Il faut table, cuisine et ingrédients.|Tisch, Küche und Zutaten nötig.|Necesitas mesa, cocina e ingredientes.|Precisa de mesa, cozinha e ingredientes.
unavailable|现在不需要援助。|No assistance is available right now.|今は支援を利用できません。|지금은 지원을 받을 수 없어요.|Aide indisponible.|Gerade keine Hilfe verfügbar.|Ayuda no disponible.|Ajuda indisponível.
firstTip|小馆已准备好。直接开门，试试第一天！|Everything is ready. Open for your first day!|準備完了。まずは開店してみよう！|준비 완료. 첫 영업을 시작해 봐요!|Tout est prêt. Ouvrez pour le premier jour !|Alles bereit. Öffne für deinen ersten Tag!|¡Todo listo para el primer día!|Tudo pronto para o primeiro dia!
normalTip|点设施查看加成；让厨房、餐桌和菜圃成为好邻居。|Tap buildings to inspect. Kitchens, tables and gardens make good neighbors.|施設をタップして確認。厨房、テーブル、菜園を良い隣人に。|시설을 눌러 확인. 주방, 식탁, 텃밭을 좋은 이웃으로.|Touchez pour inspecter. Associez cuisine, tables et potagers.|Gebäude antippen. Küche, Tische und Gärten mögen Nachbarn.|Toca para inspeccionar. Cocina, mesas y huertos son buenos vecinos.|Toque para inspecionar. Cozinha, mesas e hortas são bons vizinhos.
placing|正在布置：{name} · 点一块空地|Placing {name} · choose an empty plot|配置中：{name} · 空き地を選択|배치 중: {name} · 빈 땅 선택|Placer {name} · case libre|{name} platzieren · freien Platz wählen|Colocar {name} · elige terreno libre|Colocar {name} · escolha terreno livre
moving|免费搬动：{name} · 点目标空地|Move {name} for free · choose a plot|無料移動：{name} · 移動先を選択|무료 이동: {name} · 빈 땅 선택|Déplacer {name} gratuitement|{name} gratis versetzen|Mover {name} gratis|Mover {name} grátis
upgrade|升级 · {n} ◎|Upgrade · {n} ◎|強化 · {n} ◎|강화 · {n} ◎|Améliorer · {n} ◎|Aufwerten · {n} ◎|Mejorar · {n} ◎|Melhorar · {n} ◎
move|免费搬动|Move freely|無料で移動|무료 이동|Déplacer gratuitement|Gratis versetzen|Mover gratis|Mover grátis
sell|回收 · +{n} ◎|Sell · +{n} ◎|売却 · +{n} ◎|매각 · +{n} ◎|Vendre · +{n} ◎|Verkaufen · +{n} ◎|Vender · +{n} ◎|Vender · +{n} ◎
limitDemand|客流已满足，升级氛围与品质更值得。|All demand met. Improve atmosphere or quality next.|需要を満たしました。雰囲気や品質を改善しましょう。|수요 충족. 분위기나 품질을 높여 봐요.|Demande satisfaite. Améliorez l’ambiance ou la qualité.|Nachfrage gedeckt. Verbessere Atmosphäre oder Qualität.|Demanda cubierta. Mejora ambiente o calidad.|Demanda atendida. Melhore ambiente ou qualidade.
limitStock|食材限制接待量，可补货或换一道菜。|Ingredients limit service. Restock or change the dish.|食材が不足。仕入れか献立変更を。|재료가 부족해요. 구매하거나 메뉴를 바꿔요.|Ingrédients limités. Achetez ou changez de plat.|Zutaten begrenzen. Nachkaufen oder Gericht wechseln.|Faltan ingredientes. Compra o cambia el plato.|Faltam ingredientes. Reponha ou troque o prato.
limitSeats|座位不够了，添置或升级餐桌吧。|Seats are limiting. Add or upgrade tables.|席が不足。テーブルを増やすか強化を。|좌석 부족. 식탁을 추가하거나 강화해요.|Places limitées. Ajoutez ou améliorez des tables.|Zu wenig Plätze. Mehr oder bessere Tische.|Faltan asientos. Añade o mejora mesas.|Faltam lugares. Adicione ou melhore mesas.
limitKitchen|出餐跟不上，添置或升级厨房吧。|Cooking is limiting. Add or upgrade kitchens.|調理が追いつきません。厨房を増やすか強化を。|조리가 부족해요. 주방을 추가하거나 강화해요.|Cuisine limitée. Ajoutez ou améliorez des cuisines.|Küche zu langsam. Mehr oder bessere Küchen.|Cocina limitada. Añade o mejora cocinas.|Cozinha limitada. Adicione ou melhore cozinhas.
report|今天的小馆，打烊了|Another lovely day by the sea|今日の食堂、閉店です|오늘도 식당 마감|Une belle journée s’achève|Ein schöner Tag am Meer|Otro día junto al mar|Mais um dia à beira-mar
reportGood|客人离开时，还在回味这一餐。|Guests are still talking about that lovely meal.|帰るお客様も、料理の余韻に浸っています。|손님들이 떠나면서도 맛있었다고 해요.|Les clients parlent encore de ce délicieux repas.|Die Gäste schwärmen noch vom Essen.|Los clientes aún hablan de esa comida.|Os clientes ainda comentam a refeição.
reportOkay|海风送走最后一位客人，明天再做好一点。|The last guest leaves with the sea breeze. A fresh start tomorrow.|海風と最後のお客様を見送り、また明日。|바람과 함께 마지막 손님을 보내고 내일을 준비해요.|Le dernier client s’en va. Demain sera un nouveau départ.|Der letzte Gast geht. Morgen wird ein neuer Anfang.|Se va el último cliente. Mañana será otro comienzo.|O último cliente vai embora. Amanhã, um novo começo.
served|接待客人|Guests served|接客人数|접대한 손님|Clients servis|Bediente Gäste|Clientes atendidos|Clientes atendidos
foodIncome|菜品收入|Meal sales|料理の売上|음식 매출|Ventes de plats|Gerichte|Ventas de platos|Vendas de pratos
tips|客人小费|Guest tips|チップ|팁|Pourboires|Trinkgeld|Propinas|Gorjetas
teaIncome|茶摊收入|Tea sales|お茶の売上|차 매출|Ventes de thé|Teeverkauf|Ventas de té|Vendas de chá
upkeep|设施维护|Daily upkeep|施設維持費|시설 유지비|Entretien|Betriebskosten|Mantenimiento|Manutenção
bonus|好评奖励|Happy-guest bonus|好評ボーナス|호평 보너스|Bonus satisfaction|Zufriedenheitsbonus|Bono por satisfacción|Bônus de satisfação
net|今日净收入|Today’s net income|本日の純収入|오늘 순수익|Bénéfice du jour|Heutiger Nettogewinn|Beneficio del día|Lucro de hoje
next|收好账本 · 迎接明天|A fresh start tomorrow|明日を迎える|장부 덮고 내일 맞이|À demain|Auf einen neuen Tag|Hasta mañana|Até amanhã
finalDay|领取港湾之星|Collect harbor stars|港の星を受け取る|항구의 별 받기|Recevoir les étoiles|Hafensterne erhalten|Recibir estrellas|Receber estrelas
ending|这个夏天，有你真好|A summer worth remembering|忘れられない夏|기억에 남을 여름|Un été inoubliable|Ein unvergesslicher Sommer|Un verano inolvidable|Um verão inesquecível
endingText|十四天的海风与烟火，变成了 {n} 位客人的夏日记忆。小馆的故事，还可以继续。|Fourteen days became summer memories for {n} guests. Your café’s story can carry on.|14日間は {n} 人の夏の思い出に。食堂の物語はまだ続きます。|열나흘이 손님 {n}명의 여름 추억이 됐어요. 식당 이야기는 계속될 수 있어요.|Quatorze jours, des souvenirs pour {n} clients. L’histoire de votre café peut continuer.|Vierzehn Tage wurden Erinnerungen für {n} Gäste. Dein Café kann weitermachen.|Catorce días se volvieron recuerdos para {n} clientes. Tu historia puede continuar.|Catorze dias viraram lembranças para {n} clientes. A história do café pode continuar.
continue|继续慢慢经营|Keep the café open|自由営業を続ける|계속 운영하기|Continuer librement|Weiter bewirten|Seguir gestionando|Continuar gerenciando
restart|重新开一家|Start a fresh café|新しく始める|새 식당 시작|Nouveau café|Neues Café|Nuevo café|Novo café
restartTitle|告别这间小馆？|Start over?|最初から始めますか？|처음부터 시작할까요?|Recommencer ?|Neu anfangen?|¿Volver a empezar?|Recomeçar?
restartText|这会替换当前存档，已建的设施和收入不会保留。|This replaces your current save, buildings and earnings.|現在の保存、施設、収入を置き換えます。|현재 저장, 시설, 수입이 초기화돼요.|Cela remplace la sauvegarde, les bâtiments et les gains.|Ersetzt Spielstand, Gebäude und Einnahmen.|Reemplaza partida, edificios y ganancias.|Substitui o jogo salvo, construções e ganhos.
confirm|确定重新开始|Start again|最初から|다시 시작|Recommencer|Neu starten|Reiniciar|Reiniciar
keep|保留我的小馆|Keep my café|この食堂を残す|내 식당 유지|Garder mon café|Café behalten|Conservar mi café|Manter meu café
totalRevenue|累计营业额|Total sales|累計売上|누적 매출|Ventes totales|Gesamtumsatz|Ventas totales|Vendas totais
history|最近的营业收入|Recent daily sales|最近の売上|최근 매출|Ventes récentes|Letzte Tagesumsätze|Ventas recientes|Vendas recentes
noHistory|第一天的故事，还没有写下。|Your first day is still unwritten.|最初の1日は、これからです。|첫날 이야기는 아직 쓰이지 않았어요.|La première journée reste à écrire.|Dein erster Tag steht noch bevor.|Tu primer día está por escribir.|Seu primeiro dia ainda será escrito.
rescue|邻居支援 · 60 贝币与食材|Neighbor help · 60 shells and supplies|近所の支援 · 60コインと食材|이웃 지원 · 동전 60개와 재료|Aide des voisins · 60 et ingrédients|Nachbarhilfe · 60 und Vorräte|Ayuda vecinal · 60 e ingredientes|Ajuda dos vizinhos · 60 e ingredientes
rescueHint|资金不足 24 时可求助，全程最多两次。|Available below 24 shells, at most twice per café.|資金24未満で利用可能、最大2回。|동전 24개 미만일 때 가능, 최대 두 번.|Sous 24 coquillages, deux fois maximum.|Unter 24 Muscheln, höchstens zweimal.|Con menos de 24 conchas, máximo dos veces.|Com menos de 24 conchas, no máximo duas vezes.
unlockSoup|新菜谱到了：招牌浓汤，用鲜鱼和时蔬做一锅好味道。|New recipe: harbor chowder. Fresh fish and greens, together.|新レシピ：港の濃厚スープ。魚と野菜でおいしく。|새 레시피: 항구 수프. 생선과 채소의 조화.|Nouvelle recette : soupe du port, poisson et légumes.|Neues Rezept: Hafensuppe mit Fisch und Gemüse.|Nueva receta: sopa del puerto, pescado y verduras.|Nova receita: sopa do porto, peixe e verduras.
unlockTea|茶摊解锁了：为吃饱的客人再添一杯茶。|Tea stalls unlocked. A warm cup after a good meal.|茶屋が解放。食後に温かい一杯を。|찻집 해금. 맛있는 식사 후 따뜻한 한 잔.|Salon de thé débloqué. Une tasse après le repas.|Teestand freigeschaltet. Eine Tasse nach dem Essen.|Té desbloqueado. Una taza después de comer.|Chá liberado. Uma xícara após a refeição.
harvest|今晨收获：鲜鱼 +{fish}，时蔬 +{veg}|Morning harvest: fish +{fish}, greens +{veg}|今朝の収穫：魚 +{fish}、野菜 +{veg}|아침 수확: 생선 +{fish}, 채소 +{veg}|Récolte : poisson +{fish}, légumes +{veg}|Ernte: Fisch +{fish}, Gemüse +{veg}|Cosecha: pescado +{fish}, verduras +{veg}|Colheita: peixe +{fish}, verduras +{veg}
`;
  for(const line of rows.trim().split('\n')){const [key,...values]=line.split('|');if(values.length!==8)throw Error('Translation columns: '+key);languages.forEach((l,i)=>dictionaries[l][key]=values[i]);}
  window.TidalStrings=dictionaries;BooplandI18n.register('tidal',dictionaries);
})();
