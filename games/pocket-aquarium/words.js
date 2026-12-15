(()=>{
const langs=['zh-CN','en','ja','ko','fr','de','es','pt-BR'], dict={};
for(const lang of langs)dict[lang]={};
for(const row of `title|口袋水族馆|Pocket Aquarium|ポケット水族館|포켓 수족관|Aquarium de poche|Taschenaquarium|Acuario de bolsillo|Aquário de bolso
day|第{n}天|Day {n}|{n}日目|{n}일|Jour {n}|Tag {n}|Día {n}|Dia {n}
feed|投喂|Feed|エサ|먹이|Nourrir|Füttern|Comida|Ração
clean|换水|Refill|水替え|환수|Eau|Wasser|Agua|Água
food|饱食|Food|満腹|포만|Repas|Satt|Comida|Ração
water|水质|Water|水質|수질|Eau|Rein|Agua|Água
temp|水温|Temp.|水温|수온|Temp.|Temp.|Temp.|Temp.
fish|鱼群|Fish|魚|물고기|Faune|Fische|Peces|Peixes
decor|造景|Decor|飾り|꾸미기|Décor|Deko|Adorno|Decor
build|扩建|Expand|拡張|확장|Agrandir|Ausbau|Ampliar|Ampliar
help|馆长手册|Keeper’s guide|飼育ガイド|관리 안내|Guide|Handbuch|Guía|Guia
goal|开馆计划|Exhibit plan|運営計画|운영 계획|Objectifs|Ziele|Objetivos|Metas
cash|余额|Funds|残高|잔액|Solde|Guthaben|Saldo|Saldo
visits|游客|Guests|来館者|관람객|Visites|Gäste|Visitas|Visitas
price|票价|Ticket|入場料|입장료|Billet|Ticket|Entrada|Ingresso
album|鱼类图鉴|Field guide|魚図鑑|도감|Carnet|Fischbuch|Álbum|Álbum
speed|营业速度|Visit speed|営業速度|진행 속도|Vitesse|Tempo|Velocidad|Velocidade
pause|暂停|Pause|一時停止|정지|Pause|Pause|Pausa|Pausa
resume|继续|Resume|再開|계속|Reprendre|Weiter|Seguir|Continuar
open|开馆|Open|開館|개장|Ouvrir|Öffnen|Abrir|Abrir
close|关闭|Close|閉じる|닫기|Fermer|Schließen|Cerrar|Fechar
cancel|取消|Cancel|取消|취소|Annuler|Abbruch|Cancelar|Cancelar
clown|小丑鱼|Clownfish|クマノミ|흰동가리|Poisson-clown|Clownfisch|Pez payaso|Peixe-palhaço
tang|蓝吊鱼|Blue tang|ナンヨウハギ|블루탱|Chirurgien bleu|Palettenfisch|Cirujano azul|Cirurgião-azul
sun|柠檬蝶|Lemon butterfly|レモンチョウ|레몬나비돔|Papillon citron|Zitronenfalter|Mariposa limón|Borboleta-limão
puff|薄荷鲀|Mint puffer|ミントフグ|민트복|Ballon menthe|Minzkugelfisch|Globo menta|Baiacu-menta
veil|霞尾斗鱼|Veiltail|ベタ|베타|Combattant|Schleierfisch|Betta|Betta
moon|月光水母|Moon jelly|ミズクラゲ|달해파리|Méduse lune|Mondqualle|Medusa luna|Água-viva lunar
weed|水草|Seagrass|水草|수초|Herbier|Seegras|Algas|Algas
coral|珊瑚|Coral|サンゴ|산호|Corail|Koralle|Coral|Coral
ship|沉船|Wreck|沈没船|난파선|Épave|Wrack|Pecio|Naufrágio
tank|口袋鱼缸|Pocket tank|小さな水槽|작은 어항|Petit bac|Minibecken|Pecera|Miniáquario
tunnel|海底隧道|Sea tunnel|海底トンネル|해저 터널|Tunnel marin|Meerestunnel|Túnel marino|Túnel marinho
hall|水母厅|Jelly hall|クラゲ館|해파리관|Pavillon des méduses|Quallenhalle|Sala de medusas|Salão de águas-vivas
stars|星纹|Star patterns|星柄|별무늬|Étoilés|Sternformen|Estrellas|Estrelados
types|在馆种类|Live species|展示種|전시종|Espèces|Arten|Especies|Espécies
or|或|or|または|또는|ou|oder|o|ou
ledger|账本|Ledger|帳簿|장부|Comptes|Kassenbuch|Cuentas|Contas
sales|转出收入|Resales|譲渡益|판매 수입|Reventes|Verkäufe|Ventas|Vendas
spent|今日采购|Purchases|仕入れ|구입비|Achats|Einkäufe|Compras|Compras
gross|票房|Ticket sales|入場収入|매표 수입|Billetterie|Eintritt|Taquilla|Bilheteria
cost|运营费|Upkeep|維持費|운영비|Frais|Unterhalt|Gastos|Custos
balance|当日盈亏|Daily profit|本日収支|하루 손익|Bilan du jour|Tagesbilanz|Balance diario|Saldo do dia
log|近七日|Last seven days|直近7日|최근 7일|Sept derniers jours|Letzte 7 Tage|Últimos 7 días|Últimos 7 dias
buy|引进|Adopt|迎える|입양|Adopter|Kaufen|Adoptar|Adotar
sell|转出|Sell|譲渡|판매|Vendre|Verkauf|Vender|Vender
nest|重点繁育|Breed this species|育成対象|집중 번식|Élever cette espèce|Zuchtart wählen|Criar esta especie|Criar esta espécie
resetEgg|进度清零|Resets progress|進捗リセット|진행 초기화|Remise à zéro|Zähler zurücksetzen|Reinicia el progreso|Zera o progresso
pair|需要两只同种鱼|Need a pair|同種が2匹必要|같은 종 2마리 필요|Il faut un couple|Ein Paar fehlt|Falta una pareja|Falta um par
full|鱼缸已满|Tank full|満員|어항 가득 참|Bac plein|Becken voll|Pecera llena|Aquário cheio
habitat|缺少繁育造景|Missing habitat|飾り不足|서식지 필요|Habitat requis|Deko fehlt|Falta hábitat|Falta habitat
care|水质≥70，饱食≥65|Water ≥70, food ≥65|水質≥70・満腹≥65|수질≥70, 포만≥65|Eau ≥70, repas ≥65|Rein ≥70, satt ≥65|Agua ≥70, comida ≥65|Água ≥70, ração ≥65
climate|水温不适|Wrong temp.|水温不適|수온 부적합|Temp. inadaptée|Temperatur prüfen|Revisa la temp.|Ajuste a temp.
lonely|需要同伴或水草|Needs a friend or grass|仲間か水草が必要|친구나 수초 필요|Ami ou herbier requis|Partner oder Gras fehlt|Falta compañía o algas|Falta companhia ou algas
rival|需沉船隔开|Needs a wreck|沈没船が必要|난파선 필요|Épave requise|Wrack fehlt|Falta pecio|Falta naufrágio
busy|闭馆后可调整|Edit after closing|閉館後に変更|폐장 후 변경|Après la fermeture|Nach Feierabend|Cambia al cerrar|Ajuste ao fechar
poor|余额不足|Not enough funds|残高不足|잔액 부족|Solde insuffisant|Zu teuer|Falta dinero|Saldo insuficiente
enough|已经满啦|Already full|満タン|가득 찼어요|Déjà au maximum|Schon voll|Ya está lleno|Já está cheio
locked|先满足扩建条件|Meet the expansion goals first|拡張条件を確認|확장 조건을 확인하세요|Vérifie les objectifs|Ausbauziele prüfen|Revisa los requisitos|Confira os requisitos
last|至少留一只|Keep at least one|1匹は残そう|한 마리는 남겨요|Gardes-en un|Ein Tier muss bleiben|Deja al menos uno|Deixe pelo menos um
missing|未找到|Not found|見つかりません|없음|Introuvable|Nicht gefunden|No existe|Não encontrado
noSite|造景位已满|No decor slots left|飾り枠が満杯|장식 공간 부족|Plus de place|Kein Dekoplatz|No queda espacio|Sem espaço
drop|点缸内放置，拖动可调整|Tap to place, drag to move|タップで配置、ドラッグで移動|탭하여 배치하고 끌어 이동|Touche pour placer, glisse pour déplacer|Tippen zum Setzen, ziehen zum Bewegen|Toca para colocar y arrastra para mover|Toque para pôr e arraste para mover
tipFeed|先投喂，鱼群会追着饲料游。|Feed the fish and watch them follow the crumbs.|エサをあげてみよう。|먹이를 주면 따라와요.|Nourris les poissons.|Füttere die Fische.|Alimenta a los peces.|Alimente os peixes.
tipClean|换水到 70% 以上，利于繁育。|Refill to 70% for breeding.|水質を70%以上に。|번식하려면 수질 70% 이상.|Vise 70 % d’eau propre.|Für Nachwuchs auf 70 % auffüllen.|Lleva el agua al 70 %.|Renove a água até 70%.
tipGo|点票价看客流，准备好就开馆。|Check tickets, then open.|料金を決めて開館しよう。|요금 확인 후 개장하세요.|Fixe le prix et ouvre.|Preis prüfen und öffnen.|Ajusta la entrada y abre.|Confira o preço e abra.
tipBreed|点鱼群看繁育进度，攒钱建隧道。|Check breeding in Fish. Save for the tunnel.|魚で繁殖を確認。トンネル資金を貯めよう。|물고기 번식을 확인하고 터널을 준비해요.|Suis les naissances et épargne pour le tunnel.|Zucht prüfen und für den Tunnel sparen.|Revisa la cría y ahorra para el túnel.|Veja a criação e poupe para o túnel.
tipBuild|可以扩建了 · {name}|Ready to build · {name}|拡張可能 · {name}|확장 가능 · {name}|Disponible · {name}|Ausbau bereit · {name}|Ya disponible · {name}|Disponível · {name}
bad|有 {n} 只不适，点水温查看。|{n} uneasy. Check temperature.|不調 {n}匹。水温を確認。|{n}마리 불편. 수온 확인.|{n} mal à l’aise. Vérifie la température.|{n} unruhig. Temperatur prüfen.|{n} incómodos. Revisa la temperatura.|{n} em desconforto. Veja a temperatura.
risk|危险！开馆前把饱食升至20、水质升至25。|Risk! Open with food ≥20, water ≥25.|危険！満腹20・水質25以上に。|위험! 포만 20, 수질 25 이상.|Danger ! Repas ≥20, eau ≥25.|Gefahr! Satt ≥20, rein ≥25.|¡Peligro! Comida ≥20, agua ≥25.|Perigo! Ração ≥20, água ≥25.
ev0|喂食秀 · 饱食≥75|Feeding show · food ≥75|給餌ショー · 満腹≥75|먹이 쇼 · 포만≥75|Repas public ≥75|Fütterung · satt ≥75|Comida en vivo ≥75|Alimentação ≥75
ev1|亲子日 · 票价3|Families · ticket 3|家族割 · 料金3|가족 할인 · 요금3|Familles · billet 3|Familientag · Eintritt 3|Familias · entrada 3|Famílias · ingresso 3
ev2|摄影日 · 水质≥85|Photos · water ≥85|撮影会 · 水質≥85|사진 · 수질≥85|Photos · eau ≥85|Fotos · rein ≥85|Fotos · agua ≥85|Fotos · água ≥85
ev3|研学团 · 4种|School trip · 4 species|遠足 · 4種類|견학 · 4종|École · 4 espèces|Schulklasse · 4 Arten|Escuela · 4 especies|Escola · 4 espécies
ev4|观星日 · 1种星纹|Star day · 1 pattern|星の日 · 星柄1種|별의 날 · 별무늬 1종|Étoiles · 1 motif|Sterntag · 1 Muster|Estrellas · 1 patrón|Estrelas · 1 padrão
ev5|探险团 · 沉船|Explorers · wreck|探検隊 · 沈没船|탐험 · 난파선|Exploration · épave|Expedition · Wrack|Exploración · pecio|Exploração · naufrágio
objective|限期内建好水母厅，累计接待600人。再收集两种星纹或同时展出六种生物。|Build the jelly hall and welcome 600 guests by the deadline. Collect two star patterns or exhibit all six species.|期限内にクラゲ館と累計600人を達成。星柄2種の収集か全6種の同時展示も目指そう。|기한 내 해파리관을 세우고 600명을 맞으세요. 별무늬 2종 수집 또는 6종 동시 전시도 필요해요.|Avant la date limite, ouvre le pavillon et accueille 600 visiteurs. Collectionne deux motifs étoilés ou expose les six espèces.|Baue die Quallenhalle und empfange rechtzeitig 600 Gäste. Sammle zwei Sternmuster oder zeige alle sechs Arten gleichzeitig.|Construye la sala y recibe a 600 visitantes a tiempo. Colecciona dos patrones estelares o exhibe las seis especies juntas.|Construa o salão e receba 600 visitantes no prazo. Colecione dois padrões estelares ou exiba as seis espécies juntas.
touch|点空水面撒饲料，点鱼查图鉴。筹备不限时，开馆时锁定当日客流。|Tap open water to feed or a fish for details. Take your time. Attendance locks at opening.|水面で給餌、魚で詳細。準備は時間無制限、開館時に人数が決まる。|빈 곳을 눌러 먹이를 주고 물고기를 눌러 정보를 봐요. 준비 시간은 무제한이며 개장 때 인원이 정해져요.|Touche l’eau pour nourrir ou un poisson pour le voir. Prépare à ton rythme. Les visites sont fixées à l’ouverture.|Tippe zum Füttern aufs Wasser oder für Infos auf Fische. Vorbereitung ohne Zeitlimit. Beim Öffnen steht die Gästezahl fest.|Toca el agua para alimentar o un pez para verlo. Prepara sin prisa. Las visitas se fijan al abrir.|Toque na água para alimentar ou no peixe para ver detalhes. Prepare sem pressa. As visitas são fixadas ao abrir.
careTip|每天饱食降37。鱼越多，水质下降越快。投喂加58，换水加55。|Food drops 37 daily. More fish foul water faster. Feeding adds 58, refilling adds 55.|満腹は毎日37減少。多いほど水が汚れる。エサ+58、水替え+55。|매일 포만 −37. 물고기가 많으면 수질이 빨리 나빠져요. 먹이 +58, 환수 +55.|Repas −37 par jour. Plus de poissons salissent plus vite. Nourrir +58, eau +55.|Sättigung −37 täglich. Mehr Tiere verschmutzen das Wasser schneller. Futter +58, Wasser +55.|Comida −37 al día. Más peces ensucian más. Comida +58, agua +55.|Ração −37 ao dia. Mais peixes sujam mais. Ração +58, água +55.
trade|低票价引客，高票价赚得多。每日主题达标，基础客流加8。|Cheap tickets draw crowds. High prices raise profit. Meet the daily theme for 8 extra base guests.|安くすると集客、高くすると利益が増える。日替わり目標で基本客数+8。|저가는 관객, 고가는 수익에 유리해요. 오늘의 목표로 기본 인원 +8.|Prix bas pour attirer, prix haut pour gagner. Le thème du jour ajoute 8 visites de base.|Günstig lockt Gäste, teuer bringt Gewinn. Das Tagesziel bringt 8 zusätzliche Gäste vor Preisanpassung.|Precios bajos atraen público y altos dan ganancias. El tema diario añade 8 visitas de base.|Preço baixo atrai público e alto aumenta o lucro. O tema diário soma 8 visitas de base.
netTip|预计净收入已扣运营费，采购另计。点余额查账。|Estimate includes upkeep. See funds for purchases.|維持費込み、仕入れ別。残高から帳簿へ。|운영비 포함, 구입비 별도. 잔액을 눌러 확인하세요.|Frais inclus, achats à part. Touche le solde.|Unterhalt enthalten. Einkäufe im Kassenbuch.|Incluye gastos. Consulta las compras en el saldo.|Inclui custos. Veja as compras no saldo.
tempTip|每偏离25°C一度，运营费加2。不适会减少游客并暂停该种繁育。|Each degree from 25°C costs 2. Discomfort reduces visits and blocks breeding for that species.|25°Cから1度ごとに費用+2。不調で客数減、その種の繁殖停止。|25°C에서 1도마다 비용 +2. 불편하면 관객이 줄고 해당 종의 번식이 멈춰요.|Chaque degré d’écart avec 25 °C coûte 2. Le malaise réduit les visites et bloque la reproduction de l’espèce.|Jeder Grad Abstand zu 25 °C kostet 2. Unwohlsein senkt die Gästezahl und stoppt die Zucht dieser Art.|Cada grado desde 25 °C cuesta 2. El malestar reduce visitas y frena la cría de esa especie.|Cada grau de diferença de 25 °C custa 2. O desconforto reduz visitas e impede a reprodução da espécie.
breedTip|同种两只、合适水温与造景、水质≥70、饱食≥65，留一空位。满足两天孵出星纹。|Keep two of a kind, their habitat, a suitable temperature and a spare slot. Two days at water ≥70 and food ≥65 hatch a star.|同種2匹、適温、対応する飾りと空き枠が必要。水質70・満腹65以上の条件を2日満たすと星柄誕生。|같은 종 2마리, 알맞은 수온과 장식, 빈자리 하나가 필요해요. 수질 70, 포만 65 이상으로 이틀이면 별무늬 탄생.|Deux individus, bon décor, bonne température et une place libre. Deux jours avec eau ≥70 et repas ≥65 donnent un étoilé.|Paar, passende Deko, Temperatur und freier Platz nötig. Zwei Tage mit Reinheit ≥70 und Sättigung ≥65 ergeben ein Sterntier.|Reúne una pareja con su adorno, temperatura y un hueco libre. Dos días con agua ≥70 y comida ≥65 dan una estrella.|Tenha um par, decoração e temperatura adequadas e uma vaga. Dois dias com água ≥70 e ração ≥65 geram um estrelado.
move|选造景后点缸内落位。左右定位置，上下调远近。可拖动。|Choose decor, then tap the tank. Drag sideways to move or vertically for depth.|飾りを選び水槽にタップ。左右に移動、上下で奥行き。|장식을 고르고 어항을 누르세요. 좌우로 이동하고 위아래로 깊이를 조절해요.|Choisis le décor et touche le bac. Glisse de côté pour déplacer, de haut en bas pour la profondeur.|Deko wählen, Becken antippen. Seitlich verschieben, senkrecht die Tiefe ändern.|Elige y toca la pecera. Arrastra de lado para mover o en vertical para ajustar la profundidad.|Escolha e toque no aquário. Arraste para os lados ou na vertical para ajustar a profundidade.
buildTip|隧道解锁薄荷鲀和霞尾斗鱼，水母厅赠一只月光水母。每次扩建提高客流，日运营费加12。|The tunnel unlocks puffers and veiltails. The hall includes one jelly. Each upgrade draws guests and costs 12 more daily.|トンネルでフグとベタ、クラゲ館でクラゲ1匹を獲得。拡張で客数増、日々の費用+12。|터널은 민트복과 베타, 해파리관은 해파리 한 마리를 줘요. 확장마다 관객 증가, 매일 비용 +12.|Tunnel pour les ballons et combattants, pavillon avec une méduse offerte. Chaque extension attire du public et coûte 12 par jour.|Tunnel für Kugel- und Schleierfische, Halle inklusive einer Qualle. Jeder Ausbau bringt Gäste und kostet täglich 12 mehr.|El túnel abre globos y bettas, la sala incluye una medusa. Cada ampliación atrae público y cuesta 12 más al día.|Túnel para baiacus e bettas, salão com uma água-viva. Cada expansão atrai público e custa mais 12 ao dia.
rules|连续两天开馆时水质低于25或饱食低于20会停业。|Opening with water below 25 or food below 20 two days in a row closes the aquarium.|水質25未満か満腹20未満で2日連続開館すると休館。|수질 25 미만 또는 포만 20 미만으로 이틀 연속 개장하면 휴관해요.|Deux ouvertures de suite avec eau sous 25 ou repas sous 20 imposent la fermeture.|Zwei Tage in Folge beim Öffnen unter 25 Reinheit oder 20 Sättigung führen zur Schließung.|Abrir dos días seguidos con agua inferior a 25 o comida inferior a 20 causa el cierre.|Abrir dois dias seguidos com água abaixo de 25 ou ração abaixo de 20 fecha o aquário.
aid|没钱且指标低于55时，可免费护理，今日客流减少35%。|If short of cash and below 55, get free care for 35% fewer guests today.|資金不足で55未満なら無料で世話、当日の客数−35%。|잔액 부족에 수치가 55 미만이면 무료 관리, 오늘 인원 −35%.|À court de fonds et sous 55, soins gratuits contre 35 % de visites en moins.|Bei Geldmangel und Werten unter 55 kostenlose Pflege für 35 % weniger Gäste.|Sin fondos y por debajo de 55, cuidados gratis con un 35 % menos de visitas.|Sem saldo e abaixo de 55, cuidados grátis com 35% menos visitas.
storageTip|自动保存在本机，切到后台时暂停。|Saved on this device. Pauses in the background.|端末に自動保存。裏では一時停止。|기기에 자동 저장하며 백그라운드에서 멈춰요.|Sauvegarde locale et pause en arrière-plan.|Lokale Speicherung und Pause im Hintergrund.|Guardado local y pausa en segundo plano.|Salvamento local e pausa em segundo plano.
trait0|温和，喜欢在珊瑚间筑巢。|A gentle coral nester.|温厚でサンゴに巣を作る。|온순하고 산호를 좋아해요.|Paisible, niche dans le corail.|Friedlich, nistet in Korallen.|Tranquilo, anida en coral.|Pacífico, cria no coral.
trait1|独居时需要水草陪伴。|Needs seagrass when alone.|単独なら水草が必要。|혼자면 수초가 필요해요.|Seul, il a besoin d’un herbier.|Allein braucht er Seegras.|Si está solo necesita algas.|Sozinho precisa de algas.
trait2|喜欢暖水和珊瑚。|Likes warm water and coral.|温水とサンゴが好き。|따뜻한 물과 산호를 좋아해요.|Aime l’eau chaude et le corail.|Mag Wärme und Korallen.|Prefiere calor y coral.|Adora calor e coral.
trait3|与斗鱼混养时需要沉船避让。|Needs a wreck to hide from veiltails.|ベタと一緒なら沈没船が必要。|베타와 지내려면 난파선이 필요해요.|Avec un combattant, il lui faut une épave.|Mit Schleierfischen braucht er ein Wrack.|Con bettas necesita un pecio.|Com bettas precisa de naufrágio.
trait4|与薄荷鲀混养时需要沉船分区。|Needs a wreck when sharing with puffers.|フグと一緒なら沈没船が必要。|민트복과 지내려면 난파선이 필요해요.|Avec un ballon, il lui faut une épave.|Mit Kugelfischen braucht er ein Wrack.|Con peces globo necesita un pecio.|Com baiacus precisa de naufrágio.
trait5|偏爱清凉的水，在沉船里育幼。|Enjoys cool water and nests in wrecks.|涼しい水と沈没船が好き。|시원한 물과 난파선을 좋아해요.|Aime l’eau fraîche et les épaves.|Mag kühles Wasser und Wracks.|Prefiere agua fresca y pecios.|Gosta de água fresca e naufrágios.
perk0|减缓水质下降，每天最多省4点|Saves up to 4 water daily|水質低下を最大4軽減|수질 감소 최대 4 완화|Préserve jusqu’à 4 d’eau|Spart bis zu 4 Reinheit|Conserva hasta 4 de agua|Poupa até 4 de água
perk1|吸引游客，供蝶鱼和小丑鱼繁育|Draws guests and supports breeding|集客と繁殖に|관객 유치와 번식|Attire et aide à la reproduction|Lockt Gäste und hilft bei der Zucht|Atrae público y facilita la cría|Atrai público e ajuda na criação
perk2|调和薄荷鲀与斗鱼，最受欢迎|Eases rivalries and draws the most guests|争いを防ぎ、集客力最大|다툼 방지, 관객 유치 최고|Réduit les conflits, très populaire|Löst Streit, Publikumsliebling|Evita peleas y atrae más visitas|Evita brigas e atrai mais visitas
new|重新经营|New game|最初から|새 게임|Recommencer|Neustart|Reiniciar|Reiniciar
confirm|将替换本机的经营进度和图鉴，确定重新开始吗？|Replace this aquarium and collection with a new game?|水族館と図鑑を消してやり直す？|현재 수족관과 도감을 지우고 다시 시작할까요?|Remplacer cet aquarium et sa collection ?|Aquarium und Sammlung zurücksetzen?|¿Reemplazar el acuario y la colección?|Substituir o aquário e a coleção?
report|闭馆小结|Day report|営業報告|하루 결산|Bilan|Tagesbericht|Resumen|Resumo
won|梦幻水族馆|Dream Aquarium|夢の水族館|꿈의 수족관|Aquarium de rêve|Traumaquarium|Acuario de ensueño|Aquário dos sonhos
loss|暂停营业|Doors closed|臨時休館|임시 휴관|Fermeture|Geschlossen|Cierre temporal|Fechado
ending|隧道里传来惊叹声，水母厅亮起了灯。第一口小鱼缸还在入口等你。自由经营中可以继续收集六种星纹。|The jelly hall lights up as cheers echo in the tunnel. Your first little tank still greets visitors. Collect all six star patterns in free play.|歓声が響くトンネルと光るクラゲ館。入口には最初の水槽がある。自由経営で星柄6種を集めよう。|터널에 환호가 울리고 해파리관에 불이 켜져요. 입구엔 첫 어항이 남아 있어요. 자유 모드에서 별무늬 6종을 모아 보세요.|Le pavillon brille et le tunnel résonne de joie. Ton petit bac accueille encore les visiteurs. Collectionne les six motifs en jeu libre.|Jubel im Tunnel, Licht in der Halle. Am Eingang steht dein erstes Becken. Sammle alle sechs Sternmuster im freien Spiel.|La sala se ilumina y el túnel se llena de risas. Tu primera pecera sigue en la entrada. Reúne las seis estrellas en modo libre.|O salão se ilumina e o túnel se enche de alegria. Seu primeiro aquário continua na entrada. Colecione os seis padrões no modo livre.
neglect|连续两天护理不足。鱼群需要休息。|Two days of poor care. The fish need rest.|2日間世話不足。魚を休ませよう。|이틀간 관리 부족. 휴식이 필요해요.|Deux jours de soins insuffisants. Repos nécessaire.|Zwei Tage zu wenig Pflege. Zeit für eine Pause.|Dos días de pocos cuidados. Hace falta descanso.|Dois dias sem cuidados suficientes. Hora de descansar.
timeout|期限到了，开馆计划尚未完成。|Deadline reached with goals left to meet.|期限までに目標未達。|기한 내 목표 미달성.|Délai écoulé, objectifs incomplets.|Frist vorbei, Ziele noch offen.|Plazo agotado con metas pendientes.|Prazo encerrado com metas pendentes.
born|新星纹诞生|Star hatchling|星柄誕生|별무늬 탄생|Naissance étoilée|Sternnachwuchs|Nueva estrella|Novo estrelado
rescueTip|援助金90，饱食和水质恢复到85，至少再给5天。|Get 90 coins, restore food and water to 85 and gain at least five days to finish.|支援90、満腹と水質85、残り最低5日。|지원금 90, 포만과 수질 85, 최소 5일 남음.|Aide de 90, eau et repas à 85, au moins cinq jours restants.|90 Münzen, beide Werte auf 85, mindestens fünf Tage Zeit.|Ayuda de 90, agua y comida a 85 y al menos cinco días.|Ajuda de 90, água e ração em 85 e pelo menos cinco dias.
aidShort|援助|Aid|支援|지원|Aide|Hilfe|Ayuda|Ajuda
recover|接受援助|Reopen|支援で再開|지원 받기|Rouvrir|Wieder öffnen|Reabrir|Reabrir
free|自由经营|Free play|自由経営|자유 모드|Jeu libre|Freies Spiel|Modo libre|Modo livre
next|下一天|Next day|翌日へ|다음 날|Jour suivant|Nächster Tag|Día siguiente|Dia seguinte
storage|无法保存，本次仅临时游玩|Storage unavailable. Temporary game.|保存不可。今回のみ。|저장 불가. 임시 게임.|Stockage indisponible. Jeu temporaire.|Speichern nicht möglich. Temporäres Spiel.|Sin guardado. Partida temporal.|Sem armazenamento. Jogo temporário.
backup|已从备份恢复|Backup restored|予備データから復元|백업 복구|Copie restaurée|Sicherung geladen|Copia restaurada|Cópia restaurada
corrupt|存档损坏，已开启新馆|Damaged save. New aquarium opened.|データ破損のため新規開始。|저장 손상으로 새 게임 시작.|Sauvegarde endommagée. Nouvel aquarium.|Speicherstand beschädigt. Neues Aquarium.|Datos dañados. Nuevo acuario.|Dados corrompidos. Novo aquário.`.split('\n')){
 const [k,...v]=row.split('|');langs.forEach((l,i)=>dict[l][k]=v[i])
}
BooplandI18n.register('pocket-aquarium',dict)
})();
