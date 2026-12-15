(() => {
const rows=`
title|狐狸面包房|Fox Bakery|キツネのパン屋|여우 빵집|Le fournil du renard|Fuchs­bäckerei|El horno del zorro|Padaria da Raposa
bun|兔子面包|Bunny bun|うさぎパン|토끼 빵|Pain lapin|Hasenbrot|Pan conejito|Pão coelho
toast|猫爪吐司|Paw toast|肉球トースト|냥발 토스트|Toast patte|Pfotentoast|Pan huellita|Pão patinha
crescent|牛角包|Croissant|クロワッサン|크루아상|Croissant|Croissant|Cruasán|Croissant
cookie|动物饼干|Bear cookie|くまクッキー|곰 쿠키|Biscuit ours|Bärenkeks|Galleta oso|Biscoito urso
berry|草莓|Berry|いちご|딸기|Fraise|Erdbeere|Fresa|Morango
cocoa|巧克力|Choco|チョコ|초콜릿|Choco|Schoko|Choco|Choco
honey|蜂蜜|Honey|はちみつ|꿀|Miel|Honig|Miel|Mel
rabbit|蝴蝶结兔|Bow Bunny|リボンうさぎ|리본 토끼|Lapin au nœud|Schleifenhase|Coneja con lazo|Coelha de laço
bear|水手熊|Sailor Bear|船乗りくま|선원 곰|Ours marin|Seebär|Oso marinero|Urso marinheiro
cat|铃铛猫|Bell Cat|鈴ねこ|방울 고양이|Chat à grelot|Glöckchenkatze|Gato cascabel|Gato de guizo
squirrel|绿帽松鼠|Green Cap|帽子リス|초록 모자 다람쥐|Écureuil au béret|Eichhörnchen mit Mütze|Ardilla de boina|Esquilo de boina
light|浅烤|Light|こんがり薄め|연하게|Clair|Hell|Suave|Claro
dark|深烤|Dark|しっかり焼き|진하게|Bien cuit|Dunkel|Tostado|Escuro
gold|金黄|Golden|きつね色|노릇하게|Doré|Goldgelb|Dorado|Dourado
day|第 {d} 天|Day {d}|{d}日目|{d}일차|Jour {d}|Tag {d}|Día {d}|Dia {d}
order|订单|Order|注文|주문|Commande|Auftrag|Pedido|Pedido
special|特订|Special|特注|특별|Spécial|Spezial|Especial|Especial
step0|揉面|Knead|こねる|반죽|Pétrir|Kneten|Amasar|Sovar
step1|擀面|Roll out|のばす|밀기|Étaler|Ausrollen|Estirar|Abrir
step2|包馅|Fill|包む|속 채우기|Garnir|Füllen|Rellenar|Rechear
step3|切花|Score|切り込み|칼집 내기|Inciser|Einritzen|Marcar|Marcar
step4|发酵|Let rise|発酵|발효|Faire lever|Gehen lassen|Fermentar|Fermentar
step5|烘焙|Bake|焼く|굽기|Cuire|Backen|Hornear|Assar
step6|出炉|Fresh out|焼きたて|완성|Tout chaud|Ofenfrisch|Recién hecho|Fresquinho
rub|从圆点沿箭头，左右来回揉|Drag from the dot. Knead side to side.|丸から矢印へ左右にこねよう|점에서 시작해 좌우로 문질러요|Pars du point et pétris de gauche à droite.|Vom Punkt aus hin und her ziehen.|Desde el punto, amasa de lado a lado.|Arraste do ponto de um lado ao outro.
roll|从圆点开始，上下推擀面杖|Roll up and down from the dot.|丸から上下にのばそう|점에서 위아래로 밀어요|Du point, roule de bas en haut puis reviens.|Vom Punkt aus hoch und runter rollen.|Desde el punto, estira arriba y abajo.|Do ponto, role para cima e para baixo.
pick|选一种馅，客人最爱金框里的|Pick a filling. Gold marks their favorite.|好きな具を選ぼう。金枠は好物|속을 골라요. 금색은 손님 취향이에요|Choisis la garniture. L’or indique le favori.|Füllung wählen. Gold zeigt den Wunsch.|Elige relleno. El favorito brilla en oro.|Escolha o recheio. Dourado é o favorito.
must|特订要用金框里的馅|Special order. Use the gold filling.|特注は金枠の具を使おう|특별 주문은 금색 재료를 써요|Commande spéciale. Choisis le cadre doré.|Spezialauftrag. Goldene Füllung wählen.|Pedido especial. Usa el marco dorado.|Pedido especial. Use a opção dourada.
foldUp|沿箭头向上卷起，裹住馅料|Roll up along the arrow to seal.|矢印に沿って上に包もう|화살표를 따라 위로 감싸요|Suis la flèche vers le haut pour fermer.|Am Pfeil nach oben einschlagen.|Sigue la flecha hacia arriba para cerrar.|Enrole para cima seguindo a seta.
foldRight|向右对折，包住馅料|Fold to the right over the filling.|右へ折って包もう|오른쪽으로 접어 감싸요|Replie vers la droite.|Nach rechts zuklappen.|Dobla a la derecha.|Dobre para a direita.
cut|从圆点划到箭头，每刀单独划|Trace each cut from dot to arrow.|丸から矢印へ一本ずつなぞろう|점에서 화살표까지 한 줄씩 그어요|Trace chaque trait du point à la flèche.|Jeden Schnitt vom Punkt zum Pfeil ziehen.|Traza cada corte del punto a la flecha.|Trace cada corte do ponto até a seta.
trace|按住圆点，沿虚线拖到底|Drag the dot along the dashed line.|丸から点線の先までなぞろう|점에서 점선 끝까지 끌어요|Fais glisser le point le long du tracé.|Punkt bis ans Linienende ziehen.|Arrastra el punto hasta el final.|Arraste o ponto até o fim da linha.
press|按住发酵，到斜纹区中间松开|Hold to rise. Release in the striped zone.|長押しして、しま模様の中央で離そう|길게 누르고 빗금 중앙에서 놓아요|Maintiens puis relâche au centre des rayures.|Gedrückt halten, mittig im Streifen loslassen.|Mantén y suelta en el centro rayado.|Segure e solte no centro das listras.
heatHint|点入炉，指针到斜纹区再点出炉|Start baking. Tap again in the stripes.|焼き始めて、しま模様でもう一度タップ|굽기를 누르고 빗금에서 다시 눌러요|Lance la cuisson et retouche dans les rayures.|Starten und im Streifen erneut tippen.|Empieza y vuelve a tocar en las rayas.|Comece e toque de novo nas listras.
watch|到斜纹区中央时点出炉|Tap at the center of the stripes!|しま模様の中央で取り出そう|빗금 중앙에서 꺼내요|Sors-le au centre des rayures !|In der Streifenmitte rausholen!|¡Sácalo en el centro rayado!|Tire no centro das listras!
hold|按住发酵|Hold|長押し|꾹 누르기|Maintenir|Halten|Mantén|Segure
in|入炉|Bake|入れる|굽기|Enfourner|Start|Hornear|Assar
out|出炉|Take out|出す|꺼내기|Sortir|Raus|Sacar|Tirar
change|换馅|Change filling|具を替える|속 바꾸기|Changer|Wechseln|Cambiar|Trocar
love|正是我最爱的味道！|Just how I like it!|大好きな味！|딱 내 취향이에요!|Tout ce que j’aime !|Genau mein Geschmack!|¡Justo a mi gusto!|Do jeitinho que gosto!
yum|好香呀！|Smells delicious!|いい香り！|향기로워요!|Ça sent bon !|Das duftet!|¡Qué rico huele!|Que cheiro bom!
other|下次想吃我点的馅|My filling next time, please.|次は好物をお願いね|다음엔 내 취향으로 부탁해요|Mon parfum la prochaine fois.|Nächstes Mal meine Füllung, bitte.|La próxima vez, mi relleno.|Da próxima vez, meu recheio.
tip|小费|Tips|チップ|팁|Pourboire|Trinkgeld|Propina|Gorjeta
serve|交给客人|Serve|渡す|건네기|Servir|Servieren|Servir|Servir
pause|休息一下|Paused|ひと休み|일시 정지|Pause|Pause|Pausa|Pausa
close|关闭|Close|閉じる|닫기|Fermer|Schließen|Cerrar|Fechar
saved|进度已保存在本机|Saved on this device.|この端末に保存済み|기기에 저장했어요|Partie enregistrée ici.|Auf diesem Gerät gespeichert.|Partida guardada aquí.|Salvo neste dispositivo.
memory|当前只能在本页游玩|Storage unavailable. Keep this page open.|保存できません。このページで遊べます|저장할 수 없어요. 이 페이지를 유지하세요|Sauvegarde indisponible. Garde la page ouverte.|Speichern nicht möglich. Seite offen lassen.|No se puede guardar. Mantén la página abierta.|Não é possível salvar. Mantenha a página aberta.
repair|存档有误，已恢复可用进度|Damaged save. Valid progress restored.|破損前の記録を復元しました|유효한 기록을 복구했어요|Sauvegarde abîmée. Données valides restaurées.|Spielstand beschädigt. Gültige Daten geladen.|Guardado dañado. Datos válidos recuperados.|Dados válidos recuperados do jogo corrompido.
resume|继续|Resume|続ける|계속|Continuer|Weiter|Seguir|Continuar
reset|新开店|New game|最初から|새 게임|Recommencer|Neustart|Nueva partida|Novo jogo
redo|重做|Remake|作り直す|다시 만들기|Refaire|Neu backen|Rehacer|Refazer
cancel|取消|Cancel|やめる|취소|Annuler|Abbrechen|Cancelar|Cancelar
resetWarn|清空账本、收藏和装饰，从第一天重新开店？|Erase sales, stamps and upgrades and start on day one?|帳簿、コレクション、飾りを消して初日から始めますか？|장부, 수집품, 장식을 지우고 첫날부터 시작할까요?|Effacer comptes, collection et décor pour revenir au jour 1 ?|Umsatz, Sammlung und Deko löschen und von vorne beginnen?|¿Borrar las cuentas, la colección y las mejoras para volver al primer día?|Apagar contas, coleção e melhorias e voltar ao primeiro dia?
redoWarn|这单从揉面开始重做？不扣金币。|Knead this order again for free?|無料でもう一度こね直す？|무료로 반죽부터 다시 할까요?|Reprendre gratuitement au pétrissage ?|Kostenlos wieder beim Kneten anfangen?|¿Volver a amasar este pedido gratis?|Recomeçar este pedido de graça?
fail|再试一次吧|One more try|もう一度|다시 도전|Encore un essai|Noch ein Versuch|Otro intento|Mais uma tentativa
flat|发酵不足，按久一点|Too flat. Hold longer.|発酵不足。もっと長く押そう|덜 부풀었어요. 더 오래 누르세요|Pas assez levé. Maintiens plus longtemps.|Zu flach. Länger halten.|Falta volumen. Mantén más tiempo.|Cresceu pouco. Segure por mais tempo.
burst|发酵过头，早点松手|Overproofed. Release sooner.|膨らみ過ぎ。早めに離そう|너무 부풀었어요. 일찍 놓으세요|Trop levé. Relâche plus tôt.|Zu stark aufgegangen. Früher loslassen.|Subió demasiado. Suelta antes.|Cresceu demais. Solte antes.
raw|烤得太浅，再等一会儿|Too pale. Bake longer.|焼きが浅いよ。もう少し待とう|덜 익었어요. 더 구워요|Trop pâle. Prolonge la cuisson.|Zu hell. Länger backen.|Muy pálido. Hornea más.|Muito claro. Asse mais.
burnt|烤得太深，早点出炉|Too dark. Take it out sooner.|焼き過ぎ。早めに出そう|너무 진해요. 일찍 꺼내요|Trop cuit. Sors-le plus tôt.|Zu dunkel. Früher herausholen.|Muy tostado. Sácalo antes.|Muito escuro. Tire antes.
retry|重试这一步|Retry this step|この工程をやり直す|이 단계 재시도|Réessayer cette étape|Schritt wiederholen|Reintentar paso|Repetir etapa
aim|目标|Target|目標|목표|Cible|Ziel|Meta|Meta
actual|本次|Yours|今回|결과|Résultat|Ist|Resultado|Resultado
help|烘焙手册|Baking guide|パン作りの手引き|제빵 안내|Guide de cuisson|Backhilfe|Guía de horneado|Guia de forno
how|每天接待两位邻居，六天后参加森林集市。气泡里是客人想吃的点心、馅料和火候。|Serve two neighbors a day for six days to reach the forest market. The bubble shows their pastry, filling and crust.|一日二人、六日で森の市場へ。吹き出しはパン、具、焼き色の希望。|하루 두 손님씩 6일 뒤 숲 장터에 가요. 말풍선에 빵과 속, 굽기가 보여요.|Sers deux voisins par jour pendant six jours avant le marché. La bulle montre pain, garniture et cuisson.|Sechs Tage je zwei Gäste bis zum Waldmarkt. Die Blase zeigt Gebäck, Füllung und Bräune.|Atiende a dos vecinos al día durante seis días antes del mercado. La burbuja indica pan, relleno y tueste.|Atenda dois vizinhos por dia por seis dias até a feira. O balão mostra o pão, recheio e ponto.
traceHelp|按住圆点拖到箭头。揉、擀可以连续往返，切花每刀松手。饼干无需发酵。|Drag from dot to arrow. Knead and roll back and forth. Lift for each cut. Cookies skip rising.|丸から矢印へ。こね・のばしは往復、切り込みは一本ずつ。クッキーは発酵なし。|점에서 화살표까지 끌어요. 반죽과 밀기는 왕복하고 칼집마다 손을 떼요. 쿠키는 바로 구워요.|Glisse du point à la flèche. Fais des allers-retours et lève le doigt après chaque incision. Pas de levée pour les biscuits.|Vom Punkt zum Pfeil ziehen. Beim Kneten und Rollen hin und her, nach jedem Schnitt absetzen. Kekse gehen nicht auf.|Arrastra del punto a la flecha. Amasa y estira de ida y vuelta. Suelta tras cada corte. Las galletas no fermentan.|Arraste do ponto à seta. Sove e abra indo e voltando. Solte após cada corte. Biscoitos não fermentam.
timeHelp|按住发酵，松开停止。点一下入炉，再点一下出炉。指针对准斜纹，失败可免费重试。|Hold to rise, release to stop. Tap to bake and tap again to finish. Aim for the stripes. Retries are free.|長押しで発酵し、離して止める。タップで焼き、もう一度で取り出す。しま模様を狙おう。再挑戦は無料。|길게 눌러 발효하고 손을 떼요. 눌러서 굽고 다시 눌러 꺼내요. 빗금을 노리세요. 재도전은 무료예요.|Maintiens pour la levée et relâche. Touche pour cuire et à nouveau pour sortir. Vise les rayures. Essais gratuits.|Zum Gehen halten und loslassen. Zum Backen und Herausnehmen tippen. Streifen treffen. Versuche sind gratis.|Mantén para fermentar y suelta. Toca para hornear y otra vez para sacar. Apunta a las rayas. Reintentos gratis.|Segure para crescer e solte. Toque para assar e de novo para tirar. Mire nas listras. Tentativas grátis.
payHelp|交单得一星。合口味、各次与目标相差不超过 5 各加一星和 5 金币。特订限指定馅，多付 8。|One star per sale. Matching the filling and staying within 5 of each target each add a star and 5 coins. Specials require the filling and pay 8 extra.|販売で星一つ。好みの具、全目標から±5以内でそれぞれ星一つと5枚追加。特注は具が固定で8枚増。|판매 시 별 하나. 원하는 속과 모든 목표 ±5 이내에 각각 별 하나와 5코인. 특별 주문은 속이 고정되고 8코인 추가.|Une étoile par vente. Bonne garniture et précision à ±5 donnent chacune une étoile et 5 pièces. Commande spéciale à garniture imposée +8.|Ein Stern pro Verkauf. Wunschfüllung und alle Ziele ±5 bringen je einen Stern und 5 Münzen. Spezial mit Pflichtfüllung +8.|Una estrella por venta. Relleno correcto y precisión de ±5 dan una estrella y 5 monedas cada uno. Especial con relleno fijo +8.|Uma estrela por venda. Recheio certo e precisão de ±5 dão uma estrela e 5 moedas cada. Especial com recheio fixo +8.
bookHelp|点金币升级小店，翻开图册看收藏和账本。只在交单时扣材料费。|Tap the coin to upgrade. The book holds stamps and accounts. Ingredients cost coins only at sale.|コインで店を改装。本で収集と帳簿を確認。材料費は販売時のみ。|동전으로 가게를 꾸며요. 책에서 수집과 장부를 봐요. 재료비는 판매할 때만 내요.|Touche la pièce pour décorer. Le livre garde collection et comptes. Ingrédients payés à la vente.|Münze für Deko, Buch für Sammlung und Kasse. Zutaten erst beim Verkauf bezahlen.|Toca la moneda para mejorar. El libro guarda la colección y las cuentas. Los ingredientes se pagan al vender.|Toque na moeda para decorar. O livro guarda coleção e contas. Os ingredientes são pagos ao vender.
`.trim();

const more=`
shop|店铺装饰|Upgrades|お店の飾り|가게 장식|Décor|Deko|Mejoras|Melhorias
bell|金铃|Brass bell|金のベル|황금 종|Sonnette|Glocke|Timbre|Campainha
bellTip|合口味的小费再加 2|Matching filling pays 2 extra.|好みの具でさらに2枚|취향에 맞으면 2코인 추가|Bonne garniture +2|Wunschfüllung +2|Relleno favorito +2|Recheio favorito +2
mitt|格纹手套|Check mitt|ミトン|체크 장갑|Manique|Ofenhandschuh|Manopla|Luva xadrez
mittTip|发酵区两侧各加宽 5|Rise margin +5 each side.|発酵範囲が両側に5拡大|발효 범위 양쪽 +5|Levée élargie de ±5|Gehbereich um ±5 erweitert|Fermentación ±5 más|Fermentação ampliada em ±5
timer|薄荷钟|Mint timer|ミント時計|민트 타이머|Minuteur|Küchenuhr|Reloj|Relógio
timerTip|烘焙区两侧各加宽 5|Bake margin +5 each side.|焼き範囲が両側に5拡大|굽기 범위 양쪽 +5|Cuisson élargie de ±5|Backbereich um ±5 erweitert|Horneado ±5 más|Forno ampliado em ±5
album|图册|Album|図鑑|도감|Album|Album|Álbum|Álbum
unlock|第 {d} 天解锁|Opens day {d}|{d}日目に解放|{d}일차 해금|Jour {d}|Ab Tag {d}|Día {d}|Dia {d}
ledger|账本|Ledger|帳簿|장부|Comptes|Kasse|Cuentas|Contas
sales|售出|Sold|販売数|판매|Ventes|Verkauft|Ventas|Vendas
gross|收入（含小费）|Sales incl. tips|売上（チップ込）|매출 (팁 포함)|Recettes avec pourboires|Erlös mit Trinkgeld|Ingresos con propinas|Receita com gorjetas
cost|原料|Ingredients|材料費|재료비|Ingrédients|Zutaten|Ingredientes|Ingredientes
net|余额|Balance|残高|잔액|Solde|Guthaben|Saldo|Saldo
today|本日净赚|Today’s profit|今日の利益|오늘 순익|Bénéfice du jour|Tagesgewinn|Beneficio de hoy|Lucro de hoje
night|打烊啦|Closing time|閉店|영업 종료|Fermeture|Feierabend|Cierre|Fim do dia
new|解锁|Unlocked|新レシピ|해금|Recette|Neu|Receta|Receita
ending|森林面包节|Forest bread fair|森のパン祭り|숲속 빵 축제|Fête du pain|Waldbrotfest|Fiesta del pan|Festa do pão
ribbon|金麦穗奖|Golden wheat award|金の麦穂賞|황금 밀 이삭상|Épi d’or|Goldene Ähre|Espiga de oro|Espiga de ouro
neighbors|邻里最爱|Local favorite|森の人気店|동네 인기 가게|Coup de cœur|Lieblingsladen|Favorito local|Favorita local
story1|猫咪在面粉里留下了一串小脚印。明天就照着烤！|Tiny paw prints in the flour gave Fox an idea for tomorrow.|粉についた足跡が明日のパンのヒント！|밀가루 발자국이 내일의 빵이 돼요!|Des traces de pattes dans la farine ont inspiré le renard.|Pfoten im Mehl bringen den Fuchs auf eine Idee.|Las huellitas en la harina le dieron una idea al zorro.|Patinhas na farinha deram uma ideia à raposa.
story2|松鼠想把一弯月亮装进野餐篮。|Squirrel wants a crescent moon for the picnic basket.|リスはお弁当に三日月が欲しいんだって。|다람쥐가 소풍 바구니에 초승달을 담고 싶대요.|Écureuil veut un croissant de lune pour son pique-nique.|Ein Halbmond für Eichhörnchens Picknickkorb!|Ardilla quiere una luna creciente para su pícnic.|Esquilo quer uma lua crescente para o piquenique.
story3|小熊捎来了信，想给朋友们寄一盒会笑的饼干。|Bear wants to mail a box of smiles to friends.|くまは笑顔のクッキーを友達に贈りたいそう。|곰이 웃는 쿠키를 친구들에게 보내고 싶대요.|Ours veut envoyer une boîte de sourires à ses amis.|Bär verschickt eine Schachtel voller Lächeln.|Oso quiere enviar una caja de sonrisas.|Urso quer mandar uma caixa de sorrisos.
story4|一封金色邀请函到了。再过两天，就是森林面包节！|A gold invitation! Two days until the forest fair.|金の招待状！森のパン祭りまであと二日。|황금 초대장! 이틀 뒤면 숲속 빵 축제예요.|Invitation dorée ! La fête est dans deux jours.|Eine goldene Einladung! Noch zwei Tage bis zum Fest.|¡Invitación dorada! Faltan dos días para la feria.|Convite dourado! Faltam dois dias para a festa.
story5|邻居们又来订面包了，记得留意特订的馅料。|Neighbors are back. Check the filling on special orders.|また来てくれたね。特注の具に気をつけて。|이웃이 다시 왔어요. 특별 주문의 속을 확인해요.|Les voisins reviennent. Vérifie la garniture spéciale.|Die Nachbarn sind zurück. Achte auf die Spezialfüllung.|Vuelven los vecinos. Revisa el relleno especial.|Os vizinhos voltaram. Confira o recheio especial.
storyEnd|十二份点心香飘林间。大家把集市第一张摊位牌，挂在了小狐狸的门上。|Twelve bakes later, the neighbors hang the market’s very first stall sign on Fox’s door.|十二個焼いた夜、みんなが市場の一番札をキツネの店に掛けてくれた。|열두 개를 구운 밤, 이웃들이 첫 장터 간판을 여우네 문에 걸었어요.|Après douze fournées, les voisins accrochent la première enseigne du marché chez le renard.|Nach zwölf Backwaren hängt das erste Marktschild an der Tür des Fuchses.|Tras doce pedidos, los vecinos cuelgan el primer cartel del mercado en la puerta del zorro.|Depois de doze pedidos, os vizinhos penduram a primeira placa da feira na porta da raposa.
marketStory|今天的面包卖完啦。明天再来收集新口味吧！|Sold out! Come back tomorrow to fill the album.|完売！明日も新しい味を集めよう。|매진! 내일도 새 맛을 모아요.|Tout est vendu ! Reviens demain compléter l’album.|Ausverkauft! Morgen geht es mit der Sammlung weiter.|¡Agotado! Vuelve mañana para llenar el álbum.|Tudo vendido! Volte amanhã para completar o álbum.
next|明天见|Next day|次の日へ|다음 날|Demain|Morgen|Mañana|Amanhã
market|继续摆摊|Keep baking|市場へ|계속 굽기|Continuer|Weiter|Seguir|Continuar
`.trim();
const languages=['zh-CN','en','ja','ko','fr','de','es','pt-BR'];
const messages=Object.fromEntries(languages.map(l=>[l,{}]));
for(const row of (rows+'\n'+more).split(/\r?\n/)){
 const [key,...text]=row.split('|');
 languages.forEach((l,i)=>messages[l][key]=text[i])
}
BooplandI18n.register('fox-bakery',messages);
})();
