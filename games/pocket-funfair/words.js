'use strict';
(()=>{
const rows=`
title|小小游乐园|Pocket Funfair|ちいさな遊園地|꼬마 놀이공원|Mini fête foraine|Kleiner Jahrmarkt|Mini feria|Mini Parque
album|乐园图鉴|Park album|遊園地図鑑|공원 도감|Album du parc|Parkalbum|Álbum del parque|Álbum do parque
help|怎么玩|How to play|遊び方|게임 방법|Règles|Spielhilfe|Cómo jugar|Como jogar
new|重新经营|New park|やり直す|새 공원|Nouveau parc|Neuer Park|Nuevo parque|Novo parque
reset|放弃本局进度，从第一天开始？|Discard this park and start from day one?|今の記録を消して初日からやり直す？|이 기록을 지우고 첫날부터 다시 시작할까요?|Effacer ce parc et repartir du premier jour ?|Diesen Park löschen und von vorn beginnen?|¿Borrar este parque y volver al primer día?|Apagar este parque e voltar ao primeiro dia?
close|关闭|Close|閉じる|닫기|Fermer|Schließen|Cerrar|Fechar
ok|确定|OK|決定|확인|Valider|OK|Aceptar|Confirmar
map|园区。点地块或用方向键移动，回车选择|Park. Tap a tile or use arrows and Enter|園内。マスをタップ、または矢印と決定キーで選択|공원. 칸을 누르거나 방향키와 Enter로 선택|Parc. Touchez une case ou utilisez les flèches et Entrée|Park. Feld antippen oder Pfeiltasten und Eingabe nutzen|Parque. Toca una casilla o usa las flechas y Entrar|Parque. Toque em um espaço ou use as setas e Enter
road|道路|Path|道|길|Allée|Weg|Camino|Caminho
pony|旋转木马|Carousel|メリーゴーランド|회전목마|Manège|Karussell|Carrusel|Carrossel
ice|冰淇淋摊|Ice cream|アイス屋|아이스크림|Glaces|Eiswagen|Heladería|Sorveteria
tree|树荫长椅|Shady bench|木陰のベンチ|그늘 벤치|Banc ombragé|Schattenbank|Banco a la sombra|Banco à sombra
wheel|摩天轮|Ferris wheel|観覧車|관람차|Grande roue|Riesenrad|Noria|Roda-gigante
cup|旋转茶杯|Teacups|コーヒーカップ|회전 찻잔|Tasses|Teetassen|Tazas|Xícaras
gift|气球摊|Balloons|風船屋|풍선 가게|Ballons|Luftballons|Globos|Balões
train|过山车|Coaster|ジェットコースター|롤러코스터|Montagnes russes|Achterbahn|Montaña rusa|Montanha-russa
gate|入口|Entrance|入口|입구|Entrée|Eingang|Entrada|Entrada
day|第{n}天|Day {n}|{n}日目|{n}일 차|Jour {n}|Tag {n}|Día {n}|Dia {n}
money|现金|Cash|所持金|보유금|Caisse|Kasse|Caja|Caixa
stats|经营手账|Park ledger|経営日誌|운영 일지|Journal du parc|Parkbuch|Cuenta del parque|Diário do parque
happy|笑脸|Happy guests|笑顔|웃음|Sourires|Frohe Gäste|Sonrisas|Sorrisos
stars|奖章|Medals|メダル|메달|Médailles|Medaillen|Medallas|Medalhas
income|营业额|Sales|売上|매출|Recettes|Umsatz|Ventas|Vendas
fees|日支出|Daily costs|一日の経費|하루 비용|Frais du jour|Tageskosten|Coste diario|Custo diário
bonus|奖励|Bonus|ボーナス|보너스|Prime|Bonus|Premio|Bônus
build|建设与邀约|Builds and passes|建設と招待|건설과 초대|Travaux et groupes|Bau und Gruppen|Obras y grupos|Obras e grupos
guests|客流|Visitors|来園者|방문객|Visiteurs|Besucher|Visitantes|Visitantes
queue|排队|Queue|待ち人数|대기 인원|File|Wartende|En cola|Fila
miss|嫌贵离园|Priced out|値段で退園|가격 탓에 퇴장|Départs pour prix|Zu teuer|Se van por precio|Saídas por preço
quit|等不及|Gave up waiting|待ち疲れ|대기 포기|Attentes abandonnées|Warten abgebrochen|Abandonos de cola|Desistências
seats|每轮人数|Per round|定員|회당 인원|Par tour|Pro Runde|Por ronda|Por rodada
price|单价|Price|料金|가격|Tarif|Preis|Precio|Preço
base|常价|Regular|通常|기본|Normal|Normal|Normal|Normal
time|剩余时间|Time left|残り時間|남은 시간|Temps restant|Restzeit|Tiempo restante|Tempo restante
sell|拆除|Remove|撤去|철거|Retirer|Abbauen|Retirar|Remover
confirm|确定拆除，收回 {n}？|Remove it for {n}?|撤去して{n}を受け取る？|철거하고 {n}을 받을까요?|Retirer pour {n} ?|Für {n} abbauen?|¿Retirar por {n}?|Remover por {n}?
up|扩容|Add seats|増席|증설|Agrandir|Ausbauen|Ampliar|Ampliar
wide|拓宽|Widen|拡幅|확장|Élargir|Verbreitern|Ensanchar|Alargar
expand|扩建园区|Buy land|敷地拡張|부지 확장|Acheter du terrain|Land kaufen|Comprar terreno|Comprar terreno
land|开放这一整排地块，每天多 4 位游客，支出加 10。|Open this strip for 4 more guests and 10 more in costs per day.|この一列を開放。毎日来園者が4人、経費が10増える。|이 줄을 열면 매일 방문객 4명과 비용 10이 늘어요.|Cette bande ajoute 4 visiteurs et 10 de frais par jour.|Dieser Streifen bringt täglich 4 Gäste und kostet 10 extra.|Esta franja suma 4 visitantes y 10 de gastos al día.|Esta faixa soma 4 visitantes e 10 de despesas por dia.
poor|现金不足|Not enough cash|資金不足|잔액 부족|Fonds insuffisants|Zu wenig Geld|Falta dinero|Falta dinheiro
invalid|这里不能建造|Can't build here|ここには建てられません|여기엔 지을 수 없어요|Construction impossible ici|Hier ist kein Platz|Aquí no se puede construir|Não dá para construir aqui
locked|第{n}天解锁|Opens on day {n}|{n}日目に解放|{n}일 차에 열려요|Disponible le jour {n}|Ab Tag {n}|Disponible el día {n}|Disponível no dia {n}
off|× 断路，铺路连到入口|× No path to entrance|× 道を入口までつなごう|× 입구와 길을 연결하세요|× Reliez à l’entrée|× Weg zum Eingang fehlt|× Conecta con la entrada|× Ligue à entrada
shade|相邻四格道路上的游客更耐心。|Guests on the four adjacent paths wait longer.|上下左右の道では待ち時間に強くなる。|상하좌우 길의 손님이 더 오래 기다려요.|Les visiteurs sur les quatre allées voisines patientent davantage.|Gäste warten auf den vier Nachbarwegen länger.|Más paciencia en los cuatro caminos contiguos.|Mais paciência nos quatro caminhos vizinhos.
traffic|道路超员会变慢，拓宽或修旁路。|Crowds slow traffic. Widen or add a detour.|混雑すると遅くなる。道を広げるか別の道を。|혼잡하면 느려져요. 길을 넓히거나 우회로를 만드세요.|La foule ralentit. Élargissez ou créez un détour.|Staus bremsen. Weg verbreitern oder Umweg bauen.|Si hay atasco, ensancha o crea un desvío.|Com trânsito lento, alargue ou crie um desvio.
bell|招客铃|Call guests|呼び鈴|호객 종|Cloche|Lockruf|Campana|Sino
bellinfo|每天两次。吸引游客，15 秒内新开轮次耗时减半。|Twice daily. Draw guests and halve cycle times for 15 s.|毎日2回。客を呼び、15秒間所要時間が半分に。|하루 두 번 손님을 모으고 15초간 운행 시간이 반으로 줄어요.|Deux fois par jour, attirez du monde et réduisez de moitié la durée des tours pendant 15 s.|Zweimal täglich Gäste anlocken und für 15 s die Fahrtdauer halbieren.|Dos veces al día, atrae visitantes y reduce a la mitad los tiempos por 15 s.|Duas vezes por dia, atraia visitantes e reduza os tempos pela metade por 15 s.
open|开园|Open|開園|개장|Ouvrir|Öffnen|Abrir|Abrir
pause|暂停|Pause|一時停止|일시정지|Pause|Pause|Pausa|Pausar
resume|继续|Resume|再開|계속|Reprendre|Weiter|Seguir|Continuar
speed|调速|Speed|速度|속도|Vitesse|Tempo|Velocidad|Velocidade
next|次日|Next day|翌日|다음 날|Lendemain|Weiter|Día siguiente|Dia seguinte
report|闭园小结|Day closed|閉園報告|폐장 보고|Bilan du jour|Tagesbilanz|Cierre del día|Fim do dia
won|星光乐园|Star park|星の遊園地|별빛 공원|Parc étoilé|Sternenpark|Parque estelar|Parque das estrelas
gold|十全十美|Perfect fair|満点の遊園地|완벽한 공원|Fête parfaite|Perfektes Fest|Feria perfecta|Feira perfeita
lost|未达成十日目标|Ten-day goal missed|10日目の目標に届かず|10일 목표 미달|Objectif manqué|Ziel verfehlt|Objetivo no logrado|Meta não atingida
broke|现金耗尽，乐园停业|Out of cash|資金切れで閉園|자금 부족으로 폐장|Caisse à découvert|Kasse im Minus|Sin fondos|Sem fundos
free|自由续玩|Keep playing|自由に続ける|자유 플레이|Continuer|Weiterspielen|Seguir jugando|Continuar
retry|再试一次|Retry|もう一度|다시 도전|Réessayer|Neuer Versuch|Reintentar|Tentar de novo
sun|晴天，适合开园|Sunny opening|晴れ、開園日和|맑은 개장일|Beau temps|Sonniger Tag|Día soleado|Dia de sol
rain|雨天，摩天轮与过山车变慢|Rain slows the wheel and coaster|雨で観覧車とコースターが低速に|비로 관람차와 롤러코스터 감속|Pluie, roue et montagnes russes ralenties|Regen bremst Riesenrad und Achterbahn|Lluvia, noria y montaña rusa más lentas|Chuva reduz o ritmo da roda e da montanha-russa
hot|酷暑，冰淇淋热卖，耐心下降|Heat! Ice cream sells, patience drops|猛暑でアイスが人気。待つのは苦手に|폭염에 아이스크림 인기, 인내심 감소|Canicule, glaces prisées et patience en baisse|Hitze! Mehr Eishunger, weniger Geduld|Calor, más helados y menos paciencia|Calor, mais sorvetes e menos paciência
cat|猫咪日，偏爱过山车与气球|Cats love coasters and balloons|猫の日。コースターと風船が人気|고양이의 날, 롤러코스터와 풍선 인기|Jour des chats, fans de montagnes russes et de ballons|Katzentag! Achterbahn und Ballons sind beliebt|Día felino, triunfan la montaña rusa y los globos|Dia dos gatos, sucesso de montanhas-russas e balões
rush|旅行团分三波来，留意堵点|Three tour groups. Watch for jams|団体客が3回来園。混雑注意|단체 손님 3팀, 혼잡 주의|Trois groupes, attention aux bouchons|Drei Gruppen. Achtung, Stau!|Tres grupos, cuidado con los atascos|Três grupos, evite filas
fest|庆典，客流增加，愿多付 1|Festival crowds will pay 1 more|お祭り。来園者が増え、料金も＋1まで歓迎|축제 인파, 1 더 지불 가능|Festival, foule prête à payer 1 de plus|Festgäste zahlen 1 mehr|Fiesta, más gente dispuesta a pagar 1 más|Festa, mais gente disposta a pagar 1 a mais
invite|团体邀约|Group pass|団体招待|단체 초대|Invitation|Gruppe einladen|Invitar grupo|Convidar grupo
guests6|36 金币邀 6 位同类游客，开园前再点可退。|Pay 36 for 6 extra guests of one kind. Tap again before opening to refund.|36で同じ動物6人を招待。開園前にもう一度タップで返金。|36으로 같은 동물 6명을 초대해요. 개장 전 다시 누르면 환불돼요.|36 pour 6 visiteurs identiques en plus. Retouchez avant ouverture pour annuler.|Für 36 kommen 6 Gäste einer Art dazu. Vor Öffnung erneut tippen für Erstattung.|Paga 36 por 6 visitantes de un tipo. Toca de nuevo antes de abrir para cancelar.|Pague 36 por mais 6 visitantes do mesmo tipo. Toque novamente antes de abrir para cancelar.
invitehint|点入口可邀团|Tap gate for groups|入口で団体招待|입구에서 단체 초대|Groupes à l’entrée|Gruppen am Tor|Grupos en la entrada|Grupos na entrada
bear|小熊|Bear|クマ|곰|Ourson|Bär|Oso|Urso
bunny|白兔|Rabbit|ウサギ|토끼|Lapin|Hase|Conejo|Coelho
kitty|橘猫|Cat|ネコ|고양이|Chat|Katze|Gato|Gato
orders|完成订单|Orders filled|注文達成|주문 달성|Commandes remplies|Erfüllte Aufträge|Pedidos cumplidos|Pedidos feitos
best|单日最多笑脸|Best day for smiles|最多笑顔数|하루 최고 웃음 수|Record de sourires|Tagesrekord Lächeln|Récord de sonrisas|Recorde de sorrisos
first|先选冰淇淋摊，再点路旁空地|Choose ice cream, then a plot by a path|アイス屋を選び、道の隣をタップ|아이스크림을 고르고 길 옆 빈칸을 누르세요|Choisissez les glaces puis une case au bord du chemin|Eiswagen wählen, dann ein Feld am Weg antippen|Elige heladería y toca un terreno junto al camino|Escolha a sorveteria e toque ao lado do caminho
place|{x} · 点空地建造，再点图标取消|{x} · Tap a plot or tap the tool again to cancel|{x} · 空き地で建設、再選択で取消|{x} · 빈칸에 건설, 다시 선택해 취소|{x} · Touchez une case ou retouchez pour annuler|{x} · Feld antippen oder erneut wählen zum Abbrechen|{x} · Toca un lugar o vuelve a elegir para cancelar|{x} · Toque no espaço ou selecione de novo para cancelar
drag|点或拖动铺路，连到入口|Tap or drag a path to the gate|タップかドラッグで入口に道をつなごう|누르거나 드래그해 입구에 길을 연결하세요|Touchez ou glissez pour relier à l’entrée|Tippen oder ziehen für Wege zum Tor|Toca o arrastra un camino a la entrada|Toque ou arraste o caminho até a entrada
start|点开园迎客，点设施调价、扩容|Open the park. Tap rides for prices and upgrades|開園しよう。施設をタップして料金や定員を変更|개장하세요. 시설을 눌러 가격과 정원 조정|Ouvrez ! Touchez un stand pour ajuster prix et places|Öffnen! Preise und Ausbau per Tipp auf die Anlage|Abre y toca atracciones para ajustar precios y plazas|Abra e toque nas atrações para ajustar preços e vagas
play|点设施按铃加速，数字是排队人数|Tap a ride to ring the bell. Numbers show queues|施設をタップして呼び鈴。数字は待ち人数|시설을 눌러 종을 울리세요. 숫자는 대기 인원|Touchez une attraction pour sonner. Chiffres = files|Anlage antippen zum Läuten. Zahlen zeigen Wartende|Toca para llamar. Las cifras indican la cola|Toque para chamar. Números indicam filas
pick|先选一种设施|Select a building tool|建てるものを選ぼう|지을 시설을 고르세요|Choisissez un outil|Bauwerk wählen|Elige qué construir|Escolha o que construir
hintjam|！堵住了，点道路拓宽|! Jam. Tap the path to widen it|！渋滞。道をタップして拡幅|！정체. 길을 눌러 넓히세요|! Bouchon. Touchez l’allée pour l’élargir|! Stau. Weg zum Ausbau antippen|¡Atasco! Toca el camino para ampliarlo|Trânsito! Toque no caminho para alargar
save|无法存档，请保持本页打开|Cannot save. Keep this page open|保存できません。ページを閉じないでください|저장 불가. 페이지를 열어 두세요|Sauvegarde impossible. Gardez la page ouverte|Speichern unmöglich. Seite offen lassen|No se puede guardar. No cierres la página|Não foi possível salvar. Mantenha a página aberta
bad|旧存档损坏，已开新园|Damaged save. New park started|データ破損のため初日から開始|저장 손상으로 처음부터 시작|Sauvegarde illisible, nouveau parc|Spielstand defekt. Neuer Park gestartet|Partida dañada. Parque nuevo|Jogo salvo inválido. Novo parque
or|或|or|または|또는|ou|oder|o|ou
tomorrow|明日|Tomorrow|明日|내일|Demain|Morgen|Mañana|Amanhã
goal|十天内集 8 枚章和 245 个笑脸，闭园现金不能为负。|Earn 8 medals and 245 smiles in 10 days. Finish each day with cash ≥ 0.|10日間でメダル8枚と笑顔245個。閉園時の赤字は失敗。|10일 안에 메달 8개와 웃음 245개. 폐장 시 잔액은 0 이상이어야 해요.|En 10 jours, gagnez 8 médailles et 245 sourires. Gardez un solde positif ou nul chaque soir.|In 10 Tagen 8 Medaillen und 245 Lächeln sammeln. Abends darf die Kasse nicht im Minus sein.|Consigue 8 medallas y 245 sonrisas en 10 días. No cierres con saldo negativo.|Consiga 8 medalhas e 245 sorrisos em 10 dias. Não feche no vermelho.
rules|当天笑脸或营业额达标拿 1 枚章和 45 金币。指定设施接待达标另得 60。|Meet either daily goal for 1 medal and 45 coins. Serve the featured quota for 60 extra.|笑顔か売上の目標達成でメダル1枚と45。指定施設の目標でさらに60。|웃음이나 매출 목표 달성 시 메달 1개와 45. 지정 시설 목표 달성 시 추가 60.|Objectif quotidien de sourires ou de ventes atteint, 1 médaille et 45 pièces. Quota du stand vedette, 60 de plus.|Tagesziel für Umsatz oder Lächeln bringt 1 Medaille und 45 Münzen. Heutige Gästequote der Anlage bringt 60 extra.|Logra la meta diaria de sonrisas o ventas para ganar 1 medalla y 45 monedas. La cuota destacada da 60 más.|Alcance a meta de sorrisos ou vendas e ganhe 1 medalha e 45 moedas. A cota em destaque vale mais 60.
guide|选设施再点空格。用道路从入口接到设施任一侧，不能斜连。开园前可拆，新建全退。|Choose a tool and tap a plot. Connect any side to the gate by paths, never diagonally. Remove before opening for a full refund on new builds.|施設を選んで空き地をタップ。入口から施設の上下左右に道をつなぐ。開園前の新築撤去は全額返金。|시설 선택 후 빈칸을 누르세요. 입구에서 시설까지 상하좌우로 길을 이어요. 개장 전 신축 철거는 전액 환불.|Choisissez un outil puis une case. Reliez un côté à l’entrée sans diagonale. Retirez avant ouverture pour rembourser les nouveautés.|Werkzeug und Feld wählen. Eine Seite per Weg mit dem Tor verbinden, ohne Diagonalen. Neubauten vor Öffnung voll erstattbar.|Elige una herramienta y una casilla. Une un lado a la entrada sin diagonales. Reembolso total por retirar obras nuevas antes de abrir.|Escolha uma ferramenta e toque no espaço. Ligue um lado à entrada sem diagonais. Remova obras novas antes de abrir para reembolso total.
smiles|每客最多 1 个笑脸。消费两次，或按常价及以下玩到最爱。票贵会劝退，已出发的游客按原价付。|One smile per guest for two purchases or a favorite at regular price or less. High prices deter guests. Walking guests keep their quote.|1人1笑顔まで。2回利用か通常料金以下で好みの施設を利用。高値は敬遠され、移動中の料金は固定。|두 번 이용하거나 기본가 이하로 좋아하는 시설을 이용하면 1인당 웃음 1개. 비싸면 떠나요. 이동 중 가격은 고정돼요.|Un sourire par visiteur après deux achats ou un favori au tarif normal ou moins. Les prix élevés rebutent. Tarif fixé au départ.|Ein Lächeln pro Gast für zwei Käufe oder einen Favoriten zum Normalpreis oder günstiger. Hohe Preise schrecken ab. Preis gilt ab Wegbeginn.|Una sonrisa por dos compras o una favorita al precio normal o menor. Los precios altos alejan. Se respeta el precio al salir hacia cada puesto.|Um sorriso por duas compras ou um favorito pelo preço normal ou menor. Preços altos afastam. O preço é fixado ao iniciar o trajeto.
tips|点日期看账本。点木牌扩地。点设施调价或加座。游客上座时付款，闭园清场。|Tap the date for accounts, signs for land, rides for fares or seats. Guests pay on boarding. The park empties at closing.|日付で収支、看板で土地、施設で料金と増席。利用開始時に支払い、閉園で全員退園。|날짜로 장부, 표지판으로 부지, 시설로 가격과 좌석을 조정해요. 탑승 시 지불하고 폐장 시 모두 떠나요.|Date pour les comptes, panneau pour le terrain, manège pour tarifs et places. Paiement au départ du tour. Tous partent à la fermeture.|Datum für Bilanz, Schild für Land, Anlage für Preise und Plätze. Zahlung beim Einstieg. Bei Schluss gehen alle.|Toca fecha para cuentas, cartel para terreno y atracción para tarifas y plazas. Pagan al subir y se van al cerrar.|Toque na data para contas, placa para terreno e atração para preços e vagas. Pagam ao entrar e saem ao fechar.
`.trim().split('\n').map(row=>row.split('|'));
BooplandI18n.register('fair',Object.fromEntries(BooplandI18n.languages.map(({code},i)=>[code,
  Object.fromEntries(rows.map(r=>[r[0],r[i+1]]))])));
})();


