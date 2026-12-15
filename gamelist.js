// 小游戏清单：每新增一个游戏，在下面复制一条记录即可。
// 游戏文件放在 games/游戏目录/index.html，path 相对于 games.html。
// 必填：title、path。其余字段可省略；color 使用 #RRGGBB 格式。
// 可选：cover: "./games/游戏目录/cover.png"，作为卡片封面。
// category 只选：休闲、益智、解谜、动作、策略、棋牌；分类译名由大厅统一提供。
// compositeScore：综合评分（数字）；未指定固定排位的游戏按分数降序，同分保持清单顺序。
// lobbyRank：用户指定的正整数展示位置；先按分数排普通条目，再插入固定位置。当前固定 1–13、26 和 27，分数及编号不变。
// lobbyPlacement: "last"：按用户要求放在全部普通条目之后（包括未评分游戏），不改变历史评分。
// 当前排序口径：v1 历史基础分 + 已有偏好扣分 + 30 款低文字、易上手游戏偏好加 3 分；九维 v2.2 仍待完成。
// 基础分、扣分、加分与当前榜单分见 docs/game-ratings.md；compositeScore 已含全部调整，勿重复加减。
// locales 按全局语言提供 title、description；缺少翻译时回退到基础字段。
window.GAME_LIST = [
  {
    title: "苔光山谷",
    description: "走过84天四季，种植、养殖、钓鱼与下矿，把收获做成好物，结识邻居，修复山谷的灯塔。",
    path: "./games/mosslight-valley/index.html",
    lobbyRank: 27,
    compositeScore: 91.3,
    category: "策略",
    color: "#fdf1dc",
    cover: "./games/mosslight-valley/cover-art-v2.webp",
    locales: {
      en: { title: "Mosslight Valley", description: "Grow through 84 days and four seasons. Farm, raise animals, fish, mine and craft. Befriend the village and restore its beacon." },
      ja: { title: "苔光の谷", description: "84日と四季を巡る農園生活。栽培、牧畜、釣り、採掘と制作。村人と親しくなり、谷の灯台を修復しよう。" },
      ko: { title: "이끼빛 계곡", description: "84일의 사계절 농장 생활. 농사, 목축, 낚시, 채광과 제작으로 이웃과 친해지고 계곡의 등대를 복원해요." },
      fr: { title: "Vallée de mousse", description: "84 jours et quatre saisons pour cultiver, élever, pêcher, miner et fabriquer. Rencontrez vos voisins et restaurez le phare." },
      de: { title: "Mooslichttal", description: "84 Tage und vier Jahreszeiten: Ackerbau, Tierhaltung, Angeln, Bergbau und Handwerk. Finde Freunde und repariere den Leuchtturm." },
      es: { title: "Valle de musgo", description: "84 días y cuatro estaciones para cultivar, criar animales, pescar, minar y fabricar. Haz amigos y restaura el faro del valle." },
      'pt-BR': { title: "Vale do Musgo", description: "84 dias e quatro estações para plantar, criar animais, pescar, minerar e produzir. Faça amizades e restaure o farol do vale." }
    }
  },
  {
    title: "纸上农场",
    description: "开垦播种、养鸡养牛，把收获做成面包与果酱，慢慢经营自己的治愈农场。",
    path: "./games/paper-farm/index.html",
    compositeScore: 87,
    category: "休闲",
    color: "#fdeed6",
    cover: "./games/paper-farm/cover-art-v2.webp",
    locales: {
      en: { title: "Paper Farm", description: "Sow crops, raise animals and make bread and jam. Grow your own peaceful little farm." },
      ja: { title: "紙の農場", description: "畑を耕し、鶏や牛を育て、パンとジャムを作ろう。のんびり育つ癒やしの農場。" },
      ko: { title: "종이 농장", description: "밭을 일구고 동물을 키우며 빵과 잼을 만들어요. 나만의 편안한 농장을 가꿔요." },
      fr: { title: "Ferme de papier", description: "Cultivez, élevez des animaux et préparez pain et confiture. Votre petite ferme paisible grandit." },
      de: { title: "Papierfarm", description: "Baue Pflanzen an, halte Tiere und mache Brot und Marmelade. Deine kleine Farm wächst in Ruhe." },
      es: { title: "Granja de papel", description: "Cultiva, cría animales y prepara pan y mermelada. Haz crecer tu pequeña y tranquila granja." },
      'pt-BR': { title: "Fazenda de papel", description: "Plante, crie animais e prepare pão e geleia. Cultive sua pequena fazenda com tranquilidade." }
    }
  },
  {
    title: "小鱼化鲲",
    description: "冲刺追鱼，选两次进化，化鲲后吞潮洄游，点亮三海图鉴。",
    searchAliases: ["精品焕新", "焕新四十五款", "Boopland Renewed 45"],
    path: "./games/little-kun/index.html",
    compositeScore: 94.3,
    category: "动作",
    color: "#fbedd6",
    cover: "./games/little-kun/cover-art-v2.webp",
    locales: {
      en: { title: "Little Fish, Great Kun", description: "Dash after prey, choose two traits and roam three seas as Kun to fill your field guide." },
      ja: { title: "小魚から鯤へ", description: "ダッシュで小魚を追い、二度の進化を選ぼう。鯤になって三つの海を巡り、図鑑を集めよう。" },
      ko: { title: "작은 물고기, 전설의 곤", description: "돌진으로 먹이를 잡고 두 번의 진화를 선택하세요. 곤이 되어 세 바다를 돌며 도감을 채워 보세요." },
      fr: { title: "Petit poisson, grand Kun", description: "Chassez, choisissez deux talents et parcourez trois mers en Kun pour compléter votre carnet." },
      de: { title: "Kleiner Fisch, großer Kun", description: "Jage im Sprint, wähle zwei Fähigkeiten und erkunde als Kun drei Meere für deinen Atlas." },
      es: { title: "Pequeño pez, gran Kun", description: "Atrapa peces, elige dos rasgos y recorre tres mares como Kun para completar tu guía." },
      'pt-BR': { title: "Pequeno peixe, grande Kun", description: "Cace com impulso, escolha duas habilidades e percorra três mares como Kun para completar o guia." }
    }
  },
  {
    title: "一页侦探",
    description: "查六件物证，找两处矛盾。沿着推理链解开十二宗小案，再抽一份随机案卷。",
    searchAliases: ["精品焕新", "焕新四十五款", "Boopland Renewed 45"],
    path: "./games/one-page-detective/index.html",
    compositeScore: 93,
    category: "解谜",
    color: "#fbeedc",
    cover: "./games/one-page-detective/cover-art-v2.webp",
    locales: {
      en: { title: "One-Page Detective", description: "Six clues, two contradictions. Follow the evidence through twelve mysteries, then draw a random case." },
      ja: { title: "一枚の探偵", description: "六つの証拠から二つの矛盾を探そう。十二の謎を解いたらランダム事件にも挑戦。" },
      ko: { title: "한 장의 탐정", description: "증거 여섯 개에서 모순 둘을 찾아 열두 사건을 풀고 무작위 사건에도 도전해요." },
      fr: { title: "Détective sur une page", description: "Six indices, deux contradictions. Résolvez douze mystères, puis tirez une affaire au hasard." },
      de: { title: "Ein-Seiten-Detektiv", description: "Sechs Beweise, zwei Widersprüche. Löse zwölf Rätsel und ziehe danach einen Zufallsfall." },
      es: { title: "Detective de una página", description: "Seis pistas, dos contradicciones. Resuelve doce misterios y prueba un caso al azar." },
      'pt-BR': { title: "Detetive de uma página", description: "Seis pistas, duas contradições. Resolva doze mistérios e sorteie outro caso." }
    }
  },
  {
    title: "纸上台球",
    description: "一方绿绒，一段闲暇。瞄准、蓄力、落袋，独自清台或与朋友来一局八球。",
    path: "./games/paper-billiards/index.html",
    lobbyRank: 13,
    compositeScore: 88,
    category: "休闲",
    color: "#feefd9",
    cover: "./games/paper-billiards/cover-art-v2.webp",
    locales: {
      en: { title: "Paper Billiards", description: "A quiet moment on green felt. Aim, set your power and sink each shot. Practice solo or play local 8-ball with a friend." },
      ja: { title: "紙のビリヤード", description: "緑のラシャでひと休み。狙って、引いて、ポケットへ。ひとりで練習、ふたりでエイトボール。" },
      ko: { title: "종이 당구", description: "초록 천 위에서 잠깐의 여유. 조준하고 힘을 조절해 넣어요. 혼자 연습하거나 친구와 8볼 한 판." },
      fr: { title: "Billard sur papier", description: "Un moment calme sur le tapis vert. Visez et dosez vos coups, en solo ou à deux au jeu de la 8." },
      de: { title: "Papierbillard", description: "Eine ruhige Runde auf grünem Tuch. Zielen, dosieren und versenken. Allein üben oder 8-Ball zu zweit spielen." },
      es: { title: "Billar de papel", description: "Un rato de calma sobre el tapete verde. Apunta y ajusta la potencia. Practica a solas o juega bola 8 con un amigo." },
      'pt-BR': { title: "Bilhar de papel", description: "Um momento de calma no pano verde. Mire e ajuste a força. Treine sozinho ou jogue bola 8 com um amigo." }
    }
  },
  {
    title: "小小流水线",
    description: "铺设传送带，切割、染色与旋转，让纸上小工厂自动完成一张张订单。",
    path: "./games/tiny-factory/index.html",
    compositeScore: 88,
    category: "策略",
    color: "#fdf2df",
    cover: "./games/tiny-factory/cover-art-v2.webp",
    locales: {
      en: { title: "Tiny Factory", description: "Build conveyor belts, cut, paint and rotate shapes. Let your little paper factory fulfill each order." },
      ja: { title: "ちいさな生産ライン", description: "ベルトを敷き、形を切って色を塗り、回転させよう。紙の工場が小さな注文を自動で完成。" },
      ko: { title: "작은 생산 라인", description: "벨트를 놓고 모양을 자르고 색칠하고 회전시켜요. 종이 공장이 주문을 자동으로 완성해요." },
      fr: { title: "Petite usine", description: "Posez des tapis, découpez, colorez et tournez les formes. Votre usine de papier réalise les commandes." },
      de: { title: "Kleine Fabrik", description: "Baue Förderbänder, schneide, färbe und drehe Formen. Deine Papierfabrik erfüllt kleine Aufträge von selbst." },
      es: { title: "Pequeña fábrica", description: "Construye cintas, corta, pinta y gira figuras. Tu pequeña fábrica de papel completará los pedidos." },
      'pt-BR': { title: "Pequena fábrica", description: "Monte esteiras, corte, pinte e gire formas. Sua pequena fábrica de papel completa cada pedido sozinha." }
    }
  },
  {
    title: "骰隐江湖",
    description: "四枚骰子，六场比武。分配出招、格挡与调息，让小点数化作出奇制胜的武侠连招。",
    path: "./games/dice-jianghu/index.html",
    compositeScore: 87,
    category: "策略",
    color: "#fdeed8",
    cover: "./games/dice-jianghu/cover-art-v2.webp",
    locales: {
      en: { title: "Dice & Jianghu", description: "Four dice, six martial duels. Strike, guard and recover; turn small rolls into powerful skill combinations." },
      ja: { title: "骰子の江湖", description: "四つの骰子で六つの決闘へ。攻撃・防御・調息に振り分け、小さな目を強力な連携技に変えよう。" },
      ko: { title: "주사위 강호", description: "네 주사위와 여섯 대결. 공격, 방어, 회복에 배치하고 작은 눈을 강력한 무공 조합으로 바꿔 보세요." },
      fr: { title: "Dés du Jianghu", description: "Quatre dés, six duels. Frappez, parez et soignez-vous : les petits résultats révèlent de grandes techniques." },
      de: { title: "Würfel des Jianghu", description: "Vier Würfel, sechs Duelle. Angreifen, blocken und heilen: Kleine Würfe entfesseln starke Techniken." },
      es: { title: "Dados del Jianghu", description: "Cuatro dados, seis duelos. Ataca, bloquea y cura; convierte las tiradas pequeñas en poderosas técnicas." },
      'pt-BR': { title: "Dados do Jianghu", description: "Quatro dados, seis duelos. Ataque, defenda e cure; transforme números pequenos em técnicas poderosas." }
    }
  },
  {
    title: "昨天的我",
    description: "录下昨天的自己，一起搬箱、托桥、赶上延时门。翻过 24 页时间手记，找回每一片金叶。",
    searchAliases: ["精品焕新", "焕新四十五款", "Boopland Renewed 45"],
    path: "./games/yesterday-me/index.html",
    compositeScore: 93,
    category: "解谜",
    color: "#fff2dd",
    cover: "./games/yesterday-me/cover-art-v2.webp",
    locales: {
      en: { title: "Yesterday, Me", description: "Record your past self. Carry boxes, hold up bridges and race timed gates together. Find a golden leaf on each of 24 pages." },
      ja: { title: "昨日のぼく", description: "過去の自分を記録し、一緒に箱を運び、橋を支え、時間差の扉を抜けよう。全24ページで金の葉を探そう。" },
      ko: { title: "어제의 나", description: "과거의 나를 기록해 함께 상자를 옮기고 다리를 받치며 시간에 맞춰 문을 통과하세요. 24쪽마다 금빛 잎이 숨어 있어요." },
      fr: { title: "Moi, hier", description: "Enregistrez vos échos pour porter des caisses, soutenir des ponts et franchir des portes minutées. Trouvez les 24 feuilles d’or." },
      de: { title: "Mein gestriges Ich", description: "Nimm dein früheres Ich auf. Tragt Kisten, stützt Brücken und passiert Zeittore. Auf jeder der 24 Seiten wartet ein goldenes Blatt." },
      es: { title: "Mi yo de ayer", description: "Graba a tu yo de ayer. Carguen cajas, sostengan puentes y crucen puertas a tiempo. Busquen una hoja dorada en cada una de las 24 páginas." },
      'pt-BR': { title: "Meu eu de ontem", description: "Grave seu eu de ontem. Levem caixas, sustentem pontes e cruzem portões a tempo. Ache uma folha dourada em cada uma das 24 páginas." }
    }
  },
  {
    title: "桌面漂移",
    description: "开着小车跑遍六条课桌赛道，换调校追幽灵，在橙色弯道连漂，捧走六站杯赛的奖杯。",
    searchAliases: ["精品焕新", "焕新四十五款", "Boopland Renewed 45"],
    path: "./games/desk-drift/index.html",
    compositeScore: 94.3,
    category: "动作",
    color: "#fdf1dc",
    cover: "./games/desk-drift/cover-art-v2.webp",
    locales: {
      en: { title: "Desk Drift", description: "Tune your car for six desk circuits. Chase your ghost, chain drifts on orange bends and race for the cup." },
      ja: { title: "机上ドリフト", description: "机の上の6コース。車を調整してゴーストを追い、オレンジのカーブでドリフトをつないでカップを狙おう。" },
      ko: { title: "책상 드리프트", description: "책상 위 여섯 코스를 달려요. 차를 조정해 고스트를 쫓고 주황색 커브에서 드리프트를 이어 컵에 도전하세요." },
      fr: { title: "Drift de bureau", description: "Réglez votre bolide sur six circuits de bureau. Suivez votre fantôme et enchaînez les dérapages pour remporter la coupe." },
      de: { title: "Schreibtisch-Drift", description: "Stimme dein Auto für sechs Tischkurse ab. Jage deinen Geist und drifte durch orange Kurven zum Pokal." },
      es: { title: "Derrape de escritorio", description: "Ajusta tu coche en seis circuitos de escritorio. Persigue a tu fantasma y encadena derrapes para ganar la copa." },
      'pt-BR': { title: "Drift na mesa", description: "Ajuste o carrinho para seis pistas de mesa. Persiga seu fantasma e emende derrapagens para conquistar a copa." }
    }
  },
  {
    title: "猫咪潜行",
    description: "钻纸箱、扔纸团，穿过 24 间鱼铺，把鱼干和毛线球带回家。也能挑战经典实时潜行。",
    searchAliases: ["精品焕新", "焕新四十五款", "Boopland Renewed 45"],
    path: "./games/cat-stealth/index.html",
    compositeScore: 93,
    category: "策略",
    color: "#fdf2df",
    cover: "./games/cat-stealth/cover-art-v2.webp",
    locales: {
      en: { title: "Sneaky Little Cat", description: "Hide in boxes and toss paper to bring fish and yarn home through 24 puzzles. Or sneak in real time." },
      ja: { title: "こっそりねこ", description: "箱に隠れて紙玉を投げ、24の部屋から魚と毛糸玉を持ち帰ろう。リアルタイム潜入も遊べます。" },
      ko: { title: "살금살금 고양이", description: "상자에 숨고 종이공을 던져 24개 방에서 생선과 털실을 챙겨요. 실시간 잠입에도 도전해요." },
      fr: { title: "Chat en douce", description: "Cachez-vous dans les cartons et lancez du papier pour rapporter poissons et pelotes. 24 puzzles et un mode en temps réel." },
      de: { title: "Leise Katzenpfoten", description: "Versteck dich im Karton und wirf Papierbälle. Hol Fisch und Wolle in 24 Rätseln. Oder spiele den Echtzeitklassiker." },
      es: { title: "Gato sigiloso", description: "Escóndete en cajas y lanza papel para llevar peces y ovillos a casa. Hay 24 puzles y un modo en tiempo real." },
      'pt-BR': { title: "Gatinho furtivo", description: "Esconda-se em caixas e jogue papel para levar peixes e novelos para casa. São 24 enigmas e um modo em tempo real." }
    }
  },
  {
    title: "六角小田园",
    description: "拼接森林、河流与村庄，完成相邻组合的小心愿，让一块块地长成喜欢的风景。",
    path: "./games/hex-meadow/index.html",
    lobbyRank: 14,
    compositeScore: 91.3,
    category: "策略",
    color: "#fef0d7",
    cover: "./games/hex-meadow/cover-art-v2.webp",
    locales: {
      en: { title: "Hex Meadow", description: "Join forests, rivers and villages. Fulfill little wishes as each tile grows into a peaceful landscape." },
      ja: { title: "六角の小さな田園", description: "森、川、村をつなぎ、小さな願いを叶えながら、好きな風景を少しずつ育てよう。" },
      ko: { title: "육각 작은 전원", description: "숲, 강, 마을을 이어 작은 소원을 이루고 한 조각씩 나만의 풍경을 키워요." },
      fr: { title: "Petit pré hexagonal", description: "Reliez forêts, rivières et villages. Réalisez de petits souhaits et faites grandir un paysage paisible." },
      de: { title: "Kleine Sechseckwiese", description: "Verbinde Wälder, Flüsse und Dörfer. Erfülle kleine Wünsche und lass eine friedliche Landschaft wachsen." },
      es: { title: "Pequeño prado hexagonal", description: "Une bosques, ríos y pueblos. Cumple pequeños deseos y crea un paisaje tranquilo, pieza a pieza." },
      'pt-BR': { title: "Pequeno campo hexagonal", description: "Una florestas, rios e vilas. Realize pequenos desejos e cultive uma paisagem tranquila, peça por peça." }
    }
  },
  {
    title: "金拉米",
    description: "十张纸牌，一位牌友。收集顺子与同点数组，巧妙敲牌，向 100 分慢慢靠近。",
    path: "./games/gin-rummy/index.html",
    compositeScore: 85.5, // v1 基础分 87.5；传统牌棋偏好 -2。
    category: "棋牌",
    color: "#fdeed4",
    cover: "./games/gin-rummy/cover-art-v2.webp",
    locales: {
      en: { title: "Gin Rummy", description: "Ten cards and a computer friend. Collect runs and sets, choose when to knock, and race to 100 points." },
      ja: { title: "ジンラミー", description: "10枚の札とコンピューターの友だち。連番と同じ数字を集め、ノックの時機を選んで100点を目指そう。" },
      ko: { title: "진 러미", description: "열 장의 카드와 컴퓨터 친구. 연속 카드와 같은 숫자를 모아 노크하고 먼저 100점에 도전해요." },
      fr: { title: "Gin Rami", description: "Dix cartes et un ami virtuel. Formez suites et brelans, frappez au bon moment et atteignez 100 points." },
      de: { title: "Gin Rommé", description: "Zehn Karten und ein Computerfreund. Sammle Folgen und Sätze, klopfe im richtigen Moment und erreiche 100 Punkte." },
      es: { title: "Gin Rummy", description: "Diez cartas y un amigo virtual. Forma grupos y escaleras, elige cuándo cerrar y llega a 100 puntos." },
      'pt-BR': { title: "Gin Rummy", description: "Dez cartas e um amigo virtual. Forme trincas e sequências, escolha quando bater e chegue a 100 pontos." }
    }
  },
  {
    title: "街角咖啡店",
    description: "接一张小票，亲手做一杯咖啡。照看排队的客人，打烊算账，让街角小店慢慢长大。",
    path: "./games/corner-coffee/index.html",
    compositeScore: 93,
    category: "休闲",
    color: "#feefdb",
    cover: "./games/corner-coffee/cover-art-v2.webp",
    locales: {
      en: { title: "Corner Coffee", description: "Take orders and craft each cup. Serve your waiting guests, settle the day and grow a little corner café." },
      ja: { title: "街角の喫茶店", description: "注文を受け、一杯ずつ手作り。待つお客さんをもてなし、閉店後に帳簿をつけて小さなお店を育てよう。" },
      ko: { title: "모퉁이 커피숍", description: "주문을 받고 한 잔씩 직접 만들어요. 기다리는 손님을 대접하고 마감 후 정산하며 작은 가게를 키워요." },
      fr: { title: "Café du coin", description: "Prenez les commandes et préparez chaque tasse. Servez vos clients, faites les comptes et développez votre petit café." },
      de: { title: "Eckcafé", description: "Nimm Bestellungen an und bereite jede Tasse selbst zu. Bediene deine Gäste, rechne ab und lass dein kleines Café wachsen." },
      es: { title: "Café de la esquina", description: "Toma pedidos y prepara cada taza. Atiende a tus clientes, cierra las cuentas y haz crecer tu pequeño café." },
      'pt-BR': { title: "Café da esquina", description: "Aceite pedidos e prepare cada xícara. Atenda os clientes, feche as contas e faça seu pequeno café crescer." }
    }
  },
  {
    title: "纸间升级",
    searchAliases: ["纸间升级 · 拖拉机", "精品焕新", "焕新四十五款", "Boopland Renewed 45"],
    description: "和青禾搭档，从 2 打过 A。练习甩牌与抠底，复盘时换一手试试。",
    path: "./games/tractor/index.html",
    compositeScore: 91.5, // v1 基础分 93.5；传统牌棋偏好 -2。
    category: "棋牌",
    color: "#fdf1de",
    cover: "./games/tractor/cover-art-v2.webp",
    locales: {
      en: { title: "Paper Tractor · Shengji", description: "Play from 2 through ace with Clover. Practice throws and kitty bonuses, then replay any trick." },
      ja: { title: "紙のトラクター · 升級", description: "クローバーと2からA突破へ。複合出しや底取りを練習し、好きな手から再挑戦。" },
      ko: { title: "종이 트랙터 · 승급", description: "클로버와 2부터 A 너머까지. 묶어 내기와 바닥 점수를 익히고 원하는 트릭부터 다시 해 봐요." },
      fr: { title: "Tractor de papier · Shengji", description: "Avec Trèfle, du 2 au-delà de l’as. Exercez-vous aux jets et aux bonus, puis rejouez un pli." },
      de: { title: "Papier-Tractor · Shengji", description: "Mit Klee von 2 bis über Ass. Übe Kombiwürfe und Stockboni und spiele Stiche erneut." },
      es: { title: "Tractor de papel · Shengji", description: "Con Trébol, del 2 hasta superar el as. Practica lanzamientos y bonos, y repite cualquier baza." },
      'pt-BR': { title: "Tractor de papel · Shengji", description: "Com Trevo, vá do 2 além do ás. Treine lances mistos e bônus e refaça qualquer vaza." }
    }
  },
  {
    title: "斗地主",
    description: "一副纸牌，两位牌友。叫分、出牌、巧配飞机，慢慢打完这一手。",
    path: "./games/doudizhu/index.html",
    compositeScore: 87.3, // v1 基础分 89.3；传统牌棋偏好 -2。
    category: "棋牌",
    color: "#fdf0d9",
    cover: "./games/doudizhu/cover-art-v2.webp",
    locales: {
      en: { title: "Dou Dizhu", description: "A deck of cards and two computer friends. Bid, play clever combinations, and enjoy a quiet round." },
      ja: { title: "闘地主", description: "一組のカードと二人の友だち。宣言して、札を組み合わせて、ゆっくり一局。" },
      ko: { title: "더우디주", description: "카드 한 벌과 컴퓨터 친구 둘. 입찰하고 조합을 골라 천천히 한 판 즐겨요." },
      fr: { title: "Dou Dizhu", description: "Un jeu de cartes et deux amis virtuels. Enchérissez, combinez les cartes et prenez votre temps." },
      de: { title: "Dou Dizhu", description: "Ein Kartenspiel und zwei Computerfreunde. Biete, kombiniere geschickt und genieße eine ruhige Runde." },
      es: { title: "Dou Dizhu", description: "Una baraja y dos amigos virtuales. Puja, combina tus cartas y disfruta una partida con calma." },
      'pt-BR': { title: "Dou Dizhu", description: "Um baralho e dois amigos virtuais. Dê lances, combine as cartas e aproveite sem pressa." }
    }
  },
  {
    title: "红心大战",
    description: "一桌纸牌，三个牌友。避开红心与黑桃 Q，让分数轻一点。",
    path: "./games/hearts/index.html",
    compositeScore: 85.5, // v1 基础分 87.5；传统牌棋偏好 -2。
    category: "棋牌",
    color: "#fdeed6",
    cover: "./games/hearts/cover-art-v2.webp",
    locales: {
      en: { title: "Hearts", description: "One paper table, three friends. Dodge hearts and the queen of spades, and keep your score light." },
      ja: { title: "ハーツ", description: "紙のテーブルで三人の仲間と。ハートとスペードのQを避けて、点数を軽く。" },
      ko: { title: "하트", description: "종이 테이블에서 세 친구와 함께. 하트와 스페이드 Q를 피하고 점수를 가볍게 해요." },
      fr: { title: "Dame de pique", description: "Une table de papier et trois amis. Évitez les cœurs et la dame de pique pour garder un score léger." },
      de: { title: "Hearts", description: "Ein Papiertisch, drei Freunde. Meide Herzen und die Pik-Dame und halte deinen Punktestand niedrig." },
      es: { title: "Corazones", description: "Una mesa de papel y tres amigos. Evita los corazones y la reina de picas para mantener pocos puntos." },
      'pt-BR': { title: "Copas", description: "Uma mesa de papel e três amigos. Desvie das copas e da dama de espadas e mantenha poucos pontos." }
    }
  },
  {
    title: "南通长牌",
    description: "跟美侯、二候学认长牌，解残局，打双将轮庄赛。逐手复盘，看看换张牌能多听几张。",
    searchAliases: ["精品焕新", "焕新四十五款", "Boopland Renewed 45"],
    path: "./games/nantong-changpai/index.html",
    compositeScore: 91.5, // v1 基础分 93.5；传统牌棋偏好 -2。
    category: "棋牌",
    color: "#fdf2e1",
    cover: "./games/nantong-changpai/cover-art-v2.webp",
    locales: {
      en: { title: "Nantong Long Cards", description: "Learn the cards, solve endgames and play a rotating-dealer match. Review each discard to find more winning draws." },
      ja: { title: "南通長牌", description: "牌の見分け方を学び、終盤問題や双将の連戦に挑戦。打牌を振り返り、待ちの広さを比べよう。" },
      ko: { title: "난퉁 장패", description: "장패를 익히고 끝내기 문제와 쌍장 연전에 도전하세요. 복기하며 버림패에 따른 대기 패 수를 비교해 보세요." },
      fr: { title: "Cartes de Nantong", description: "Apprenez à lire les cartes et résolvez des fins de manche. Après le tournoi, comparez les défausses du dernier jeu." },
      de: { title: "Nantong-Langkarten", description: "Lerne die Langkarten kennen, löse Endspiele und spiele ein Turnier. Vergleiche danach deine Ablagen und Gewinnchancen." },
      es: { title: "Cartas de Nantong", description: "Aprende a leer las cartas, resuelve finales y disputa un torneo. Revisa tus descartes para encontrar más opciones de victoria." },
      'pt-BR': { title: "Cartas de Nantong", description: "Aprenda a ler as cartas, resolva finais de rodada e dispute um torneio. Reveja os descartes e compare as saídas." }
    }
  },
  {
    title: "纸间衣橱",
    description: "给手绘纸娃娃搭一身日常：自由穿搭、场景挑战与小店委托，把喜欢的造型存成明信片。",
    path: "./games/paper-wardrobe/index.html",
    lobbyRank: 12,
    compositeScore: 90,
    category: "休闲",
    color: "#fdefdb",
    cover: "./games/paper-wardrobe/cover-featured.webp",
    locales: {
      en: { title: "Paper Wardrobe", description: "Style a hand-drawn paper doll, explore themed scenes and little commissions, and save your favorite looks as postcards." },
      ja: { title: "紙のクローゼット", description: "手描きの紙人形を自由に着せ替え。シーンへの挑戦や小さな依頼を楽しみ、お気に入りをポストカードに。" },
      ko: { title: "종이 옷장", description: "손으로 그린 종이 인형을 꾸며요. 자유 코디, 테마 도전과 작은 의뢰를 즐기고 마음에 드는 모습을 엽서로 간직해요." },
      fr: { title: "Garde-robe de papier", description: "Habillez une poupée dessinée à la main, explorez des scènes et des commandes, puis gardez vos tenues en cartes postales." },
      de: { title: "Papierkleiderschrank", description: "Style eine gezeichnete Papierpuppe, erfülle Szenen und kleine Aufträge und bewahre Lieblingsoutfits als Postkarten." },
      es: { title: "Armario de papel", description: "Viste una muñeca dibujada a mano, explora escenas y pequeños encargos y guarda tus conjuntos favoritos como postales." },
      'pt-BR': { title: "Guarda-roupa de papel", description: "Vista uma boneca desenhada à mão, explore cenas e pequenos pedidos e guarde seus looks favoritos como cartões-postais." }
    }
  },
  {
    title: "发条小镇",
    description: "20章手绘冒险，十八份机关委托与持续变化的新图纸。观察场景、组合道具，用更少步数修好小镇。",
    path: "./games/clockwork-town/index.html",
    lobbyRank: 6,
    compositeScore: 91.3,
    category: "解谜",
    color: "#fdf0dc",
    cover: "./games/clockwork-town/cover-featured.webp",
    locales: {
      en: { title: "Clockwork Town", description: "20 illustrated chapters, 18 commissions and changing blueprints. Explore scenes, combine items and repair the town in fewer moves." },
      ja: { title: "ぜんまいの街", description: "手描きの街を巡る20章の冒険、18件の依頼と変化する設計図。場面を調べ、道具を組み合わせ、少ない手数で街を直そう。" },
      ko: { title: "태엽 마을", description: "손그림 마을 모험 20장, 의뢰 18개와 새로운 도면. 장면을 살피고 도구를 조합해 적은 수로 마을을 고쳐요." },
      fr: { title: "La ville mécanique", description: "20 chapitres illustrés, 18 missions et des plans variés. Explorez, assemblez les objets et réparez la ville en moins de coups." },
      de: { title: "Uhrwerkstädtchen", description: "20 illustrierte Kapitel, 18 Aufträge und wechselnde Baupläne. Erkunde Szenen, kombiniere Werkzeuge und repariere mit weniger Zügen." },
      es: { title: "Pueblo de cuerda", description: "20 capítulos ilustrados, 18 encargos y planos variables. Explora, combina objetos y repara el pueblo en menos pasos." },
      'pt-BR': { title: "Vila de corda", description: "20 capítulos ilustrados, 18 pedidos e projetos variados. Explore, combine itens e conserte a vila em menos passos." }
    }
  },
  {
    title: "纸上防线",
    searchAliases: ["纸上防线 · MaxTD", "Paperline TD · MaxTD", "紙の防衛線 · MaxTD", "종이 방어선 · MaxTD"],
    description: "部署小队、搭起迷宫，在手绘沙盘上守住一波又一波。",
    path: "./games/maxtd/index.html",
    lobbyRank: 7,
    compositeScore: 92.5,
    category: "策略",
    color: "#fdf1dc",
    cover: "./games/maxtd/cover-featured.webp",
    locales: {
      en: { title: "Paperline TD", description: "Deploy a squad, shape a maze, and hold the line through endless waves." },
      ja: { title: "紙の防衛線", description: "部隊を配置して迷路を作り、手描きの戦場で迫る敵を迎え撃とう。" },
      ko: { title: "종이 방어선", description: "부대를 배치하고 미로를 만들어 끝없이 밀려오는 적을 막아 보세요." },
      fr: { title: "Paperline TD", description: "Déployez votre équipe, tracez un labyrinthe et résistez à des vagues sans fin." },
      de: { title: "Paperline TD", description: "Platziere dein Team, baue ein Labyrinth und halte endlose Gegnerwellen auf." },
      es: { title: "Paperline TD", description: "Despliega tu equipo, crea un laberinto y resiste oleadas sin fin." },
      'pt-BR': { title: "Paperline TD", description: "Posicione sua equipe, construa um labirinto e resista a ondas sem fim." }
    }
  },
  {
    title: "一个消消乐",
    description: "交换手绘小动物，把同色的小快乐，三个三个连起来。",
    path: "./games/animal-match/index.html",
    lobbyRank: 8,
    compositeScore: 90.0,
    category: "益智",
    color: "#fcefdd",
    cover: "./games/animal-match/cover-featured.webp",
    locales: {
      en: { title: "A Little Match", description: "Swap hand-drawn animal friends and line up three little joys." },
      ja: { title: "ちいさなマッチ", description: "手描きの動物たちを入れ替えて、同じ色の幸せを3つ並べよう。" },
      ko: { title: "작은 매치", description: "손으로 그린 동물 친구를 바꿔 같은 색의 작은 행복 셋을 맞춰요." },
      fr: { title: "Petits accords", description: "Échangez des animaux dessinés à la main et alignez trois petits bonheurs." },
      de: { title: "Kleines Tierglück", description: "Tausche handgezeichnete Tierfreunde und verbinde drei kleine Freuden." },
      es: { title: "Pequeñas coincidencias", description: "Intercambia animales dibujados a mano y une tres pequeñas alegrías." },
      'pt-BR': { title: "Pequenos encontros", description: "Troque bichinhos desenhados à mão e combine três pequenas alegrias." }
    }
  },
  {
    title: "行李箱收纳师",
    description: "转一转，装好六站旅途的 30 箱行李。常用的放上面，易碎的挨着软垫，每天再试一张新清单。",
    searchAliases: ["精品焕新", "焕新四十五款", "Boopland Renewed 45"],
    path: "./games/suitcase-story/index.html",
    compositeScore: 93.8,
    category: "解谜",
    color: "#fdf2df",
    cover: "./games/suitcase-story/cover-art-v2.webp",
    locales: {
      en: { title: "Suitcase Stories", description: "Pack 30 cases across six stops. Keep essentials on top and fragile items padded, then try the daily list." },
      ja: { title: "スーツケースの物語", description: "6つの旅先で30個のケースに荷造り。よく使う物は上に、割れ物は布の隣に。毎日の荷物にも挑戦。" },
      ko: { title: "여행 가방 정리사", description: "여섯 여행지의 가방 30개를 꾸려요. 자주 쓰는 짐은 위에, 깨지기 쉬운 짐은 천 옆에. 오늘의 짐에도 도전하세요." },
      fr: { title: "Petite valise", description: "30 valises pour six étapes. Gardez les essentiels en haut, protégez les objets fragiles et essayez la liste du jour." },
      de: { title: "Kleine Kofferreise", description: "Packe 30 Koffer für sechs Reiseziele. Wichtiges nach oben, Zerbrechliches ans Polster. Jeden Tag eine neue Liste." },
      es: { title: "Pequeña maleta", description: "Prepara 30 maletas para seis destinos. Pon lo esencial arriba, protege lo frágil y prueba la lista diaria." },
      'pt-BR': { title: "Pequena mala", description: "Arrume 30 malas para seis destinos. Deixe o essencial em cima, proteja os itens frágeis e experimente a lista diária." }
    }
  },
  {
    title: "动物连连看",
    description: "绕个小弯，让相同的小伙伴相遇。动物与水果，两套手绘图案慢慢连。",
    path: "./games/animal-link/index.html",
    compositeScore: 88.3,
    category: "益智",
    color: "#fdf2e1",
    cover: "./games/animal-link/cover-art-v2.webp",
    locales: {
      en: { title: "Animal Links", description: "A little detour brings matching friends together. Connect hand-drawn animals and fruit at your own pace." },
      ja: { title: "どうぶつ四川省", description: "すこし遠回りして、同じ仲間と出会おう。手描きのどうぶつとくだものを、ゆっくりつなぐパズル。" },
      ko: { title: "동물 연결하기", description: "작은 길을 따라 같은 친구를 만나요. 손그림 동물과 과일을 천천히 연결해 보세요." },
      fr: { title: "Liens animaux", description: "Un petit détour réunit les amis. Reliez animaux et fruits dessinés à la main, à votre rythme." },
      de: { title: "Tierpaare", description: "Ein kleiner Umweg bringt Freunde zusammen. Verbinde handgezeichnete Tiere und Früchte in deinem Tempo." },
      es: { title: "Conecta animales", description: "Un pequeño rodeo reúne a los amigos. Conecta animales y frutas dibujados a mano, sin prisas." },
      'pt-BR': { title: "Conecta bichinhos", description: "Uma pequena volta reúne os amigos. Conecte animais e frutas desenhados à mão no seu ritmo." }
    }
  },
  {
    title: "纸间拼图",
    searchAliases: ["纸间拼图 · 图片华容道"],
    description: "滑动纸片，把风景慢慢拼回来。三种难度，也能用自己的照片挑战数字滑块。",
    path: "./games/picture-slide/index.html",
    compositeScore: 88.3,
    category: "益智",
    color: "#fdf2e1",
    cover: "./games/picture-slide/cover-art-v2.webp",
    locales: {
      en: { title: "Paper Pieces · Sliding Puzzle", description: "Slide little paper tiles to restore a landscape. Three sizes, number hints, and your own photographs." },
      ja: { title: "紙のパズル · スライドパズル", description: "紙のピースを動かして風景を元どおりに。3つの難しさと番号ヒント、自分の写真でも遊べます。" },
      ko: { title: "종이 조각 · 슬라이드 퍼즐", description: "종이 조각을 움직여 풍경을 완성해요. 세 가지 크기, 숫자 힌트와 내 사진으로도 즐겨요." },
      fr: { title: "Puzzle de papier · Taquin", description: "Glissez les pièces pour retrouver un paysage. Trois formats, des numéros et vos propres photos." },
      de: { title: "Papierpuzzle · Schiebespiel", description: "Schiebe kleine Papierteile zu einem Bild. Drei Größen, Zahlenhilfe und deine eigenen Fotos." },
      es: { title: "Piezas de papel · Puzzle", description: "Desliza las piezas para recomponer un paisaje. Tres tamaños, pistas numéricas y tus propias fotos." },
      'pt-BR': { title: "Pedaços de papel · Quebra-cabeça", description: "Deslize as peças para montar uma paisagem. Três tamanhos, dicas numéricas e suas próprias fotos." }
    }
  },
  {
    title: "猫咪推箱子",
    description: "24 间手绘小屋，钻猫洞、压铜铃、开栅门，陪小猫慢慢把新家收拾好。",
    path: "./games/cat-sokoban/index.html",
    lobbyRank: 10,
    compositeScore: 87.5,
    category: "益智",
    color: "#fdf1dc",
    cover: "./games/cat-sokoban/cover-featured.webp",
    locales: {
      en: { title: "Cat & Crates", description: "24 hand-drawn rooms. Slip through cat flaps, ring bells with crates, and make a cozy home." },
      ja: { title: "ねこの箱運び", description: "24の手描きの小部屋。ねこ専用の抜け道と箱で鳴らす鈴を使って、おうちを片づけよう。" },
      ko: { title: "고양이 상자 밀기", description: "손으로 그린 24개 방. 고양이 문을 지나고 상자로 방울을 울려 포근한 집을 만들어요." },
      fr: { title: "Chat & cartons", description: "24 pièces dessinées à la main. Empruntez les chatières, faites sonner les cloches et rangez votre petit chez-vous." },
      de: { title: "Katze & Kisten", description: "24 gezeichnete Räume. Nutze Katzenklappen, läute mit Kisten die Glocken und richte ein gemütliches Zuhause ein." },
      es: { title: "Gato y cajas", description: "24 habitaciones dibujadas a mano. Usa gateras, toca campanas con cajas y crea un hogar acogedor." },
      'pt-BR': { title: "Gato e caixas", description: "24 quartos desenhados à mão. Use portinhas, toque sinos com caixas e crie um lar aconchegante." }
    }
  },
  {
    title: "云间来信",
    searchAliases: ["云间来信 · 跳一跳"],
    description: "和小夏一起，按住蓄力、松开起跳，在花朵与薄雾间走向下一座浮岛。",
    path: "./games/cloud-leap/index.html",
    compositeScore: 85.8,
    category: "动作",
    color: "#feefd9",
    cover: "./games/cloud-leap/cover-art-v2.webp",
    locales: {
      en: { title: "Cloud Letters · Jump", description: "Hold to charge, release to leap, and join a little girl among flowers and floating islands." },
      ja: { title: "雲からの手紙 · ジャンプ", description: "長押しで力をため、離してジャンプ。少女と花や霧に包まれた浮島を旅しよう。" },
      ko: { title: "구름 편지 · 점프", description: "눌러 힘을 모으고 놓아서 점프해요. 소녀와 함께 꽃과 안개 사이의 떠 있는 섬을 여행해요." },
      fr: { title: "Lettres des nuages · Sauts", description: "Maintenez puis relâchez pour sauter avec une petite fille entre fleurs et îles flottantes." },
      de: { title: "Wolkenpost · Hüpfspiel", description: "Halten, loslassen und mit einem kleinen Mädchen über blühende Inseln in den Wolken springen." },
      es: { title: "Cartas de las nubes · Saltos", description: "Mantén y suelta para saltar con una niña entre flores, niebla e islas flotantes." },
      'pt-BR': { title: "Cartas das nuvens · Saltos", description: "Segure e solte para pular com uma menina entre flores, névoa e ilhas flutuantes." }
    }
  },
  {
    title: "上班摸鱼",
    description: "按住摸鱼，红灯松手。换工位做小任务，连躲巡查，挑战每日目标。",
    searchAliases: ["精品焕新", "焕新四十五款", "Boopland Renewed 45"],
    path: "./games/office-slacker/index.html",
    compositeScore: 92.5,
    category: "休闲",
    color: "#fef2df",
    cover: "./games/office-slacker/cover-art-v2.webp",
    locales: {
      en: { title: "Office Slacker", description: "Hold to slack, release on red. Try desk tasks, dodge checks in a row and beat the daily." },
      ja: { title: "こっそりサボり", description: "押してサボり、赤で離す。席ごとのお題と連続回避で日替わりに挑戦！" },
      ko: { title: "월급 루팡", description: "꾹 눌러 딴짓하고 빨강에 떼세요. 자리별 과제와 연속 회피로 오늘의 목표에 도전！" },
      fr: { title: "Pause au bureau", description: "Maintenez pour flâner, relâchez au rouge. Enchaînez les esquives et les défis du jour." },
      de: { title: "Büro-Auszeit", description: "Halten zum Faulenzen, bei Rot loslassen. Meistere kleine Aufgaben und das Tagesziel." },
      es: { title: "Escapada de oficina", description: "Mantén para descansar y suelta en rojo. Cumple tareas y encadena esquivas en el reto diario." },
      'pt-BR': { title: "Folga no escritório", description: "Segure para enrolar e solte no vermelho. Cumpra tarefas e encadeie esquivas no desafio diário." }
    }
  },
  {
    title: "九宫格探险",
    searchAliases: ["九宫格探险·迷雾篇"],
    description: "翻开迷雾中的九宫格，在战斗、补给和奇遇之间取舍，闯过五层手绘秘境。",
    path: "./games/ninefold-quest/index.html",
    compositeScore: 87,
    category: "策略",
    color: "#fdeed6",
    cover: "./games/ninefold-quest/cover-art-v2.webp",
    locales: {
      en: { title: "Ninefold Quest", description: "Reveal misty tiles, weigh battles against supplies, and explore five hand-drawn realms." },
      ja: { title: "九マスの冒険・霧の章", description: "霧のマスをめくり、戦闘と補給を選びながら、手描きの五つの秘境を進もう。" },
      ko: { title: "아홉 칸 모험 · 안개 편", description: "안개 속 칸을 열고 전투와 보급을 선택하며 손으로 그린 다섯 세계를 탐험해요." },
      fr: { title: "Neuf cases d’aventure", description: "Dissipez la brume, choisissez vos combats et explorez cinq royaumes dessinés au crayon." },
      de: { title: "Neun-Felder-Abenteuer", description: "Lüfte den Nebel, wäge Kämpfe und Vorräte ab und erkunde fünf gezeichnete Welten." },
      es: { title: "Aventura en nueve casillas", description: "Despeja la niebla, elige combates y provisiones y explora cinco reinos dibujados a mano." },
      'pt-BR': { title: "Aventura em nove casas", description: "Revele a névoa, escolha entre combates e suprimentos e explore cinco reinos desenhados à mão." }
    }
  },
  {
    title: "弹珠派对",
    description: "瞄准，松手！几十颗弹珠连发，炸弹连锁爆破，攒满能量一路击穿。",
    path: "./games/marble-rush/index.html",
    compositeScore: 87.0,
    category: "休闲",
    color: "#feefd7",
    cover: "./games/marble-rush/cover-art-v2.webp",
    locales: {
      en: { title: "Marble Party", description: "Aim and release a shower of marbles. Chain explosions and charge a piercing burst!" },
      ja: { title: "ビー玉パーティー", description: "狙って離してビー玉連射！爆弾を連鎖させ、エネルギーをためて貫こう。" },
      ko: { title: "구슬 파티", description: "조준하고 놓으면 구슬이 쏟아져요! 연쇄 폭발과 관통 난사를 즐겨 보세요." },
      fr: { title: "Fête des billes", description: "Visez et lancez une pluie de billes. Explosions en chaîne et tirs perçants !" },
      de: { title: "Murmelparty", description: "Zielen und eine Murmelsalve loslassen. Kettenreaktionen und geladene Durchschüsse!" },
      es: { title: "Fiesta de canicas", description: "Apunta y suelta una lluvia de canicas. ¡Explosiones en cadena y ráfagas perforantes!" },
      'pt-BR': { title: "Festa de bolinhas", description: "Mire e solte uma chuva de bolinhas. Explosões em cadeia e rajadas perfurantes!" }
    }
  },
  {
    title: "迷你割草",
    description: "飞叶绕身，捡绿晶配本领。选个伙伴守住三分钟，或追纸鹤、转风车，挑战无尽草地。",
    searchAliases: ["精品焕新", "焕新四十五款", "Boopland Renewed 45"],
    path: "./games/mini-mow/index.html",
    compositeScore: 93,
    category: "动作",
    color: "#fdf2e1",
    cover: "./games/mini-mow/cover-art-v2.webp",
    locales: {
      en: { title: "Mini Meadow", description: "Dodge and pair upgrades. Survive three minutes, chase paper cranes on tour or try Endless." },
      ja: { title: "ちいさな草原", description: "葉をまとい、緑の石で技を組み合わせよう。3分間の草原、折り鶴を追う旅、エンドレスに挑戦。" },
      ko: { title: "작은 풀밭", description: "잎을 두르고 초록 보석으로 능력을 조합해요. 3분 생존, 종이학을 쫓는 여행과 무한 모드에 도전하세요." },
      fr: { title: "Petite prairie", description: "Esquivez et combinez vos talents. Tenez trois minutes, suivez les grues en papier ou jouez sans fin." },
      de: { title: "Kleine Wiese", description: "Weiche aus und kombiniere Talente. Halte drei Minuten durch, jage Papierkraniche oder spiele endlos." },
      es: { title: "Mini pradera", description: "Esquiva y combina mejoras. Aguanta tres minutos, sigue a las grullas de papel o juega sin fin." },
      'pt-BR': { title: "Mini campina", description: "Desvie e combine melhorias. Resista três minutos, siga as garças de papel ou jogue sem fim." }
    }
  },
  {
    title: "24 点",
    description: "四张牌凑出 24。分层练习、每日五题，回看错题找新解。",
    searchAliases: ["精品焕新", "焕新四十五款", "Boopland Renewed 45"],
    path: "./games/twenty-four/index.html",
    order: 33,
    compositeScore: 91.8, // v1 基础分 93.8；传统牌棋偏好 -2。
    category: "益智",
    color: "#fdf2df",
    cover: "./games/twenty-four/cover-art-v2.webp",
    locales: {
      en: { title: "Make 24", description: "Make 24 with four cards. Train by topic, race through five daily hands and revisit mistakes." },
      ja: { title: "24 パズル", description: "4枚で24を作ろう。テーマ別練習、毎日5問の挑戦、間違えた問題の復習も。" },
      ko: { title: "24 만들기", description: "카드 네 장으로 24를 만드세요. 주제별 연습, 매일 다섯 문제와 오답 복습까지." },
      fr: { title: "Faire 24", description: "Faites 24 avec quatre cartes. Entraînez-vous, relevez cinq défis par jour et revoyez vos erreurs." },
      de: { title: "Mach 24", description: "Bilde mit vier Karten 24. Übe nach Thema, löse täglich fünf Aufgaben und lerne aus Fehlern." },
      es: { title: "Haz 24", description: "Forma 24 con cuatro cartas. Practica por temas, supera cinco retos diarios y repasa tus errores." },
      'pt-BR': { title: "Faça 24", description: "Faça 24 com quatro cartas. Treine por tema, resolva cinco desafios diários e reveja seus erros." }
    }
  },
  {
    title: "纸飞机",
    description: "驾纸飞机借风穿星门，躲开弹幕，留好橡皮擦。",
    searchAliases: ["精品焕新", "焕新四十五款", "Boopland Renewed 45"],
    path: "./games/paper-flight/index.html",
    order: 34,
    compositeScore: 95,
    category: "动作",
    color: "#fdf2df",
    cover: "./games/paper-flight/cover-art-v2.webp",
    locales: {
      en: { title: "Paper Flight", description: "Ride the wind through star gates, dodge ink and save your erasers." },
      ja: { title: "紙飛行機", description: "風に乗って星のゲートを抜けよう。インクをよけて消しゴムを温存！" },
      ko: { title: "종이비행기", description: "바람을 타고 별 문을 통과하세요. 잉크를 피하고 지우개는 아껴 두세요." },
      fr: { title: "Vol de papier", description: "Filez dans le vent entre les étoiles. Évitez l’encre et gardez vos gommes." },
      de: { title: "Papierflug", description: "Flieg mit dem Wind durchs Sternentor. Weiche Tinte aus und spare Radierer." },
      es: { title: "Vuelo de papel", description: "Cruza portales de estrellas con el viento. Esquiva la tinta y reserva tus gomas." },
      'pt-BR': { title: "Voo de papel", description: "Pegue o vento e passe pelos portais de estrelas. Desvie da tinta e poupe as borrachas." }
    }
  },
  {
    title: "垂直极限",
    description: "踩准落点，收矿样或冲进竖井，挑战地心 999 层、限时赛与无尽下潜。",
    searchAliases: ["精品焕新", "焕新四十五款", "Boopland Renewed 45"],
    path: "./games/core-descent/index.html",
    order: 35,
    compositeScore: 91.3,
    category: "动作",
    color: "#fcf0db",
    cover: "./games/core-descent/cover-art-v2.webp",
    locales: {
      en: { title: "Vertical Limit", description: "Collect specimens or dash down shafts. Tackle 999 floors, a sprint or an endless descent." },
      ja: { title: "垂直の限界", description: "着地点を狙って標本を集めるか、縦穴で近道。999階の地心探検、タイムアタック、無限降下に挑戦。" },
      ko: { title: "수직의 한계", description: "발판에 착지해 표본을 모으거나 수직 갱도로 돌진하세요. 999층 탐험과 타임런, 무한 하강에 도전해요." },
      fr: { title: "Limite verticale", description: "Récoltez des spécimens ou foncez dans les puits. Explorez 999 étages, en sprint ou sans fin." },
      de: { title: "Vertikales Limit", description: "Sammle Proben oder kürze durch Schächte ab. Erkunde 999 Ebenen, sprinte oder tauche endlos ab." },
      es: { title: "Límite vertical", description: "Recoge muestras o toma atajos por los pozos. Baja 999 pisos, corre contra el reloj o desciende sin fin." },
      'pt-BR': { title: "Limite vertical", description: "Colete amostras ou corte caminho pelos poços. Desça 999 andares, corra contra o tempo ou siga sem fim." }
    }
  },
  {
    title: "纸上贪吃蛇",
    description: "在方格纸上吃掉小苹果，和铅笔画的小蛇一起慢慢长大。",
    path: "./games/paper-snake/index.html",
    order: 36,
    compositeScore: 88.3,
    category: "休闲",
    color: "#fcf0d7",
    cover: "./games/paper-snake/cover-art-v2.webp",
    locales: {
      en: { title: "Paper Snake", description: "Eat little apples and grow a pencil-drawn snake on graph paper." },
      ja: { title: "紙のヘビ", description: "方眼紙の上でリンゴを食べて、鉛筆のヘビを少しずつ育てよう。" },
      ko: { title: "종이 뱀", description: "모눈종이 위에서 사과를 먹고 연필로 그린 작은 뱀을 키워요." },
      fr: { title: "Serpent de papier", description: "Mangez des pommes et faites grandir un serpent au crayon sur du papier quadrillé." },
      de: { title: "Papierschlange", description: "Iss kleine Äpfel und lass eine Bleistiftschlange auf kariertem Papier wachsen." },
      es: { title: "Serpiente de papel", description: "Come manzanas y haz crecer una serpiente a lápiz en papel cuadriculado." },
      'pt-BR': { title: "Cobrinha de papel", description: "Coma maçãs e faça uma cobrinha a lápis crescer no papel quadriculado." }
    }
  },
  {
    title: "五子棋",
    description: "在纸上落一颗棋子，和三档 AI 慢慢过招。",
    path: "./games/gomoku/index.html",
    order: 38,
    compositeScore: 92.3, // v1 基础分 91.3；传统牌棋偏好 -2。
    category: "棋牌",
    color: "#fcf0db",
    cover: "./games/gomoku/cover-art-v2.webp",
    locales: {
      en: { title: "Gomoku", description: "Place a stone on paper and challenge three levels of AI." },
      ja: { title: "五目並べ", description: "紙の盤に石を打ち、3段階の AI とゆっくり対局。" },
      ko: { title: "오목", description: "종이 위에 돌을 놓고 세 가지 난이도의 AI와 겨뤄요." },
      fr: { title: "Gomoku", description: "Posez vos pierres sur le papier et défiez trois niveaux d’IA." },
      de: { title: "Gomoku", description: "Setze Steine aufs Papier und spiele gegen drei KI-Stufen." },
      es: { title: "Gomoku", description: "Coloca piedras sobre papel y reta a tres niveles de IA." },
      'pt-BR': { title: "Gomoku", description: "Coloque pedras no papel e desafie três níveis de IA." }
    }
  },
  {
    title: "叠叠高",
    description: "点准绿线叠高楼，切边换金票，巧用胶带完成九张蓝图。",
    searchAliases: ["精品焕新", "焕新四十五款", "Boopland Renewed 45"],
    path: "./games/paper-stack/index.html",
    order: 39,
    compositeScore: 95,
    category: "休闲",
    color: "#fcf1de",
    cover: "./games/paper-stack/cover-art-v2.webp",
    locales: {
      en: { title: "Paper Stack", description: "Stack on green or trade a slice for a ticket. Build nine towers or play endlessly." },
      ja: { title: "つみつみタワー", description: "緑の線でぴったり積もう。端を切って券を集め、9枚の設計図を完成させよう。" },
      ko: { title: "차곡차곡 탑", description: "초록 선에 맞춰 쌓거나 가장자리를 잘라 티켓을 모으세요. 도면 9장을 완성해 보세요." },
      fr: { title: "Tour de papier", description: "Empilez sur le trait vert ou échangez une tranche contre un ticket. Réalisez neuf plans." },
      de: { title: "Papierturm", description: "Triff die grüne Linie oder tausche ein Stück gegen ein Ticket. Baue nach neun Plänen." },
      es: { title: "Torre de papel", description: "Apila en la línea verde o cambia un trozo por un billete. Completa nueve planos." },
      'pt-BR': { title: "Torre de papel", description: "Empilhe na linha verde ou troque uma fatia por um bilhete. Complete nove plantas." }
    }
  },
  {
    title: "一键钓鱼",
    description: "和草帽猫选点抛竿，收放鱼线借力追鱼，集齐图鉴，挑战四水巡回赛。",
    searchAliases: ["精品焕新", "焕新四十五款", "Boopland Renewed 45"],
    path: "./games/one-cast/index.html",
    order: 40,
    compositeScore: 94.3,
    category: "休闲",
    color: "#fff0da",
    cover: "./games/one-cast/cover-art-v2.webp",
    locales: {
      en: { title: "One Cast", description: "Pick a spot with the cat, play the line and fill your journal on a four-water fishing tour." },
      ja: { title: "ひと押し釣り", description: "麦わら猫と釣り場を選び、糸を巻いたり緩めたり。図鑑を埋めて四つの水辺の大会へ。" },
      ko: { title: "원터치 낚시", description: "밀짚모자 고양이와 포인트를 고르고 줄을 감고 풀어 보세요. 도감을 채우고 네 물길 대회에 도전해요." },
      fr: { title: "Un lancer", description: "Avec le chat, choisissez où lancer, dosez la tension et complétez votre carnet sur quatre plans d’eau." },
      de: { title: "Ein Wurf", description: "Wähle mit der Katze eine Stelle, halte die Schnur auf Spannung und fülle dein Fischbuch an vier Gewässern." },
      es: { title: "Un lance", description: "Elige dónde lanzar con el gato, regula la tensión y llena tu diario en un torneo por cuatro aguas." },
      'pt-BR': { title: "Uma fisgada", description: "Escolha onde lançar com o gato, controle a linha e complete seu diário em quatro locais de pesca." }
    }
  },
  {
    title: "我是老司机",
    description: "握好方向盘，练转弯、倒车和侧方停车，再选条配送路线，回看车辙挑战个人最佳。",
    searchAliases: ["精品焕新", "焕新四十五款", "Boopland Renewed 45"],
    path: "./games/old-driver/index.html",
    order: 41,
    compositeScore: 91.3,
    category: "休闲",
    color: "#fdefd9",
    cover: "./games/old-driver/cover-art-v2.webp",
    locales: {
      en: { title: "Parking Pro", description: "Practice turns, reversing and parallel parking. Choose a delivery route and replay your drive to beat your best." },
      ja: { title: "駐車の達人", description: "カーブやバック、縦列駐車を練習。配達ルートを選んで走りを振り返り、自己ベストを目指そう。" },
      ko: { title: "주차의 달인", description: "회전, 후진, 평행 주차를 익히고 배송 경로를 골라 보세요. 주행 기록을 돌아보고 최고 기록에 도전하세요." },
      fr: { title: "As du créneau", description: "Travaillez virages, marche arrière et créneaux. Choisissez un trajet de livraison et revoyez votre parcours pour battre votre record." },
      de: { title: "Parkprofi", description: "Übe Kurven, Rückwärtsfahren und Einparken. Wähle eine Lieferroute und sieh dir deine Fahrt an, um deinen Rekord zu knacken." },
      es: { title: "As del aparcamiento", description: "Practica giros, marcha atrás y aparcamiento en paralelo. Elige una ruta de reparto y repasa tu recorrido para batir tu récord." },
      'pt-BR': { title: "Ás do volante", description: "Pratique curvas, ré e baliza. Escolha uma rota de entrega e reveja o percurso para superar seu recorde." }
    }
  },
  {
    title: "一笔修路",
    description: "一笔串起家家户户，取钥匙、过木桥。挑战 36 座村庄、加送路线和每日题。",
    searchAliases: ["精品焕新", "焕新四十五款", "Boopland Renewed 45"],
    path: "./games/one-road/index.html",
    order: 42,
    compositeScore: 93,
    category: "益智",
    color: "#fdf2e1",
    cover: "./games/one-road/cover-art-v2.webp",
    locales: {
      en: { title: "One Road", description: "Connect every home in one stroke. Find keys, cross bridges and tackle 36 villages, parcel routes and a daily puzzle." },
      ja: { title: "ひと筆の道", description: "ひと筆で家をつなぎ、鍵を拾って橋を渡ろう。36の村とお届けルート、日替わり問題に挑戦。" },
      ko: { title: "한 줄 길 잇기", description: "한 줄로 집을 잇고 열쇠를 찾아 다리를 건너요. 마을 36곳과 추가 배달, 매일 바뀌는 퍼즐이 기다려요." },
      fr: { title: "Un seul chemin", description: "Reliez les maisons d’un trait. Clés, ponts, livraisons et défi du jour vous attendent dans 36 villages." },
      de: { title: "Ein Weg", description: "Verbinde alle Häuser in einem Zug. Entdecke Schlüssel, Brücken, Paketwege und das Tagesrätsel in 36 Dörfern." },
      es: { title: "Un solo camino", description: "Une las casas de un trazo. Busca llaves y cruza puentes en 36 aldeas, con entregas y un reto diario." },
      'pt-BR': { title: "Um só caminho", description: "Ligue as casas com um só traço. Ache chaves e cruze pontes em 36 vilas, com entregas e um desafio diário." }
    }
  },
  {
    title: "九宫格探险",
    description: "选旅伴走五层九宫格，采露解救生灵，建营地、走岔路，探寻三种结局。",
    searchAliases: ["精品焕新", "焕新四十五款", "Boopland Renewed 45"],
    path: "./games/nine-grid/index.html",
    order: 43,
    compositeScore: 93,
    category: "策略",
    color: "#faf1e4",
    cover: "./games/nine-grid/cover-art-v2.webp",
    locales: {
      en: { title: "Nine Little Steps", description: "Choose a traveler, rescue creatures with dew and build camp across five branching grids with three endings." },
      ja: { title: "九マスの旅", description: "旅人を選んで五つの九マスの森へ。露で仲間を救い、野営地を育て、三つの結末を探そう。" },
      ko: { title: "아홉 칸의 모험", description: "여행자를 골라 아홉 칸 숲 다섯 곳을 누비세요. 이슬로 친구를 구하고 야영지를 가꿔 세 결말을 찾아요." },
      fr: { title: "Neuf petits pas", description: "Choisissez votre guide, sauvez les créatures avec la rosée et bâtissez votre camp. Cinq grilles, trois fins." },
      de: { title: "Neun kleine Schritte", description: "Wähle deine Figur, rette Wesen mit Tau und baue dein Lager aus. Fünf Waldkarten führen zu drei Enden." },
      es: { title: "Nueve pequeños pasos", description: "Elige viajero, rescata criaturas con rocío y mejora el campamento. Cinco tableros y tres finales." },
      'pt-BR': { title: "Nove pequenos passos", description: "Escolha seu viajante, salve criaturas com orvalho e amplie o acampamento. Cinco tabuleiros e três finais." }
    }
  },
  {
    title: "快递分拣局",
    description: "认面单、盖中转章，按顺序连投包裹。挑战每日班，集满星章晋升金牌局长。",
    searchAliases: ["精品升级", "焕新十七款", "Boopland Upgrades"],
    path: "./games/parcel-sorter/index.html",
    order: 44,
    compositeScore: 91.3,
    category: "休闲",
    color: "#fdeed8",
    cover: "./games/parcel-sorter/cover-art-v2.webp",
    locales: {
      en: { title: "Parcel Club", description: "Sort parcels, stamp transfers and bank streak bonuses. Try the daily route or earn stars in career shifts." },
      ja: { title: "小包仕分け局", description: "小包を仕分け、中継便に押印。日替わり便に挑戦したり、星を集めて郵便局長を目指そう。" },
      ko: { title: "택배 분류소", description: "택배를 분류하고 경유 도장을 찍어요. 오늘의 노선에 도전하거나 별을 모아 우체국장이 되세요." },
      fr: { title: "Le tri des colis", description: "Triez les colis, tamponnez les relais et enchaînez les livraisons sur la tournée du jour." },
      de: { title: "Paketpost", description: "Sortiere Pakete, stemple Weiterleitungen ab und liefere auf der täglichen Tour in der richtigen Reihenfolge." },
      es: { title: "Club de paquetes", description: "Clasifica paquetes y sella las escalas. Prueba la ruta diaria o gana estrellas para ascender." },
      'pt-BR': { title: "Clube das encomendas", description: "Separe os pacotes e carimbe as escalas. Encare a rota diária ou ganhe estrelas para subir de cargo." }
    }
  },
  {
    title: "反着来",
    description: "箭头和颜色，照着选还是反着选？记住藏起的牌，挑两组冲双倍。",
    searchAliases: ["精品升级", "焕新十七款", "Boopland Upgrades"],
    path: "./games/reverse-command/index.html",
    order: 45,
    compositeScore: 92,
    category: "益智",
    color: "#fdedd2",
    cover: "./games/reverse-command/cover-art-v2.webp",
    locales: {
      en: { title: "Do the Opposite", description: "Match or flip arrows and colors. Remember the hidden cards and pick two sets to double." },
      ja: { title: "あべこべ", description: "矢印と色は同じ？ 反対？ 伏せたカードを覚えて、2組で倍の得点を狙おう。" },
      ko: { title: "반대로 해요", description: "화살표와 색을 그대로, 때로는 반대로! 가려진 카드를 기억하고 두 세트에서 두 배에 도전해요." },
      fr: { title: "À contre-sens", description: "Flèches et couleurs, à suivre ou à inverser. Mémorisez les cartes et doublez deux séries." },
      de: { title: "Genau andersherum", description: "Pfeile und Farben nachmachen oder umkehren. Merke dir die Karten und verdopple zwei Runden." },
      es: { title: "Al revés", description: "Copia o invierte flechas y colores. Recuerda las cartas y elige dos series para duplicar puntos." },
      'pt-BR': { title: "Ao contrário", description: "Siga ou inverta setas e cores. Lembre as cartas e escolha duas séries para dobrar os pontos." }
    }
  },
  {
    title: "水彩分类",
    description: "在玻璃瓶之间轻轻倒水，把同色归到一起，整理一小页温柔的颜色。",
    path: "./games/water-sort/index.html",
    order: 46,
    compositeScore: 92.0,
    category: "益智",
    color: "#fff0de",
    cover: "./games/water-sort/cover-art-v2.webp",
    locales: {
      en: { title: "Watercolor Sort", description: "Pour between little glass bottles and bring matching colors together through 24 gentle puzzles." },
      ja: { title: "水彩ソート", description: "小さな瓶の水を注いで、同じ色をひとつに。24ページの色のパズル。" },
      ko: { title: "수채화 정렬", description: "유리병 사이로 물을 옮겨 같은 색을 모아요. 24개의 차분한 퍼즐을 즐겨요." },
      fr: { title: "Tri aquarelle", description: "Versez entre les flacons et réunissez les mêmes couleurs dans 24 petits puzzles." },
      de: { title: "Wasserfarben", description: "Gieße zwischen kleinen Fläschchen und sammle gleiche Farben in 24 entspannten Rätseln." },
      es: { title: "Ordena colores", description: "Vierte entre frascos y reúne los mismos colores en 24 tranquilos rompecabezas." },
      'pt-BR': { title: "Separe as cores", description: "Despeje entre frascos e reúna as mesmas cores em 24 quebra-cabeças tranquilos." }
    }
  },
  {
    title: "铅笔扫雷",
    description: "在方格纸上读懂数字、画下小旗，慢慢解开一页扫雷。",
    path: "./games/pencil-mines/index.html",
    order: 47,
    compositeScore: 88.3,
    category: "益智",
    color: "#feefd9",
    cover: "./games/pencil-mines/cover-art-v2.webp",
    locales: {
      en: { title: "Pencil Mines", description: "Follow the numbers, sketch little flags, and clear a minefield on squared paper." },
      ja: { title: "えんぴつマイン", description: "方眼紙の数字を読み、小さな旗を描いて地雷を探そう。" },
      ko: { title: "연필 지뢰찾기", description: "모눈종이의 숫자를 읽고 작은 깃발을 그리며 지뢰를 피해요." },
      fr: { title: "Démineur au crayon", description: "Suivez les chiffres et dessinez des drapeaux sur une page de démineur." },
      de: { title: "Bleistift-Minen", description: "Lies die Zahlen und zeichne kleine Flaggen auf dein Minenfeld aus Papier." },
      es: { title: "Minas a lápiz", description: "Sigue los números y dibuja banderitas para despejar un campo de minas de papel." },
      'pt-BR': { title: "Minas a lápis", description: "Siga os números e desenhe bandeirinhas para desvendar um campo minado de papel." }
    }
  },
  {
    title: "弹弓快递",
    description: "借风反弹、连开闸门，赶上会移动的邮箱，沿途收集 24 枚羽印。",
    searchAliases: ["精品焕新", "焕新四十五款", "Boopland Renewed 45"],
    path: "./games/slingshot-post/index.html",
    order: 48,
    compositeScore: 93,
    category: "益智",
    color: "#fdf2df",
    cover: "./games/slingshot-post/cover-art-v2.webp",
    locales: {
      en: { title: "Slingshot Post", description: "Ride air currents, chain switches and catch moving mailboxes across 24 stops." },
      ja: { title: "ぱちんこ郵便", description: "風とジャンプで仕掛けをつなぎ、動くポストに届ける全24駅。" },
      ko: { title: "새총 우체국", description: "기류와 발판을 타고 스위치를 이어 24곳의 우체통에 배달하세요." },
      fr: { title: "Poste au lance-pierre", description: "Jouez avec le vent et les rebonds pour livrer 24 étapes aux boîtes mobiles." },
      de: { title: "Schleuderpost", description: "Mit Wind, Sprüngen und Schaltern an 24 Stationen zustellen." },
      es: { title: "Correo con tirachinas", description: "Usa el viento, los rebotes y los botones para entregar en 24 paradas." },
      'pt-BR': { title: "Correio de estilingue", description: "Use o vento, os saltos e os botões para fazer entregas em 24 paradas." }
    }
  },
  {
    title: "合成小猫",
    description: "投下小猫，碰一碰长大；挤挤碰碰连锁合成，装满一纸箱的快乐。",
    path: "./games/cat-merge/index.html",
    order: 49,
    lobbyRank: 4,
    compositeScore: 91.3,
    category: "休闲",
    color: "#fdf2de",
    cover: "./games/cat-merge/cover-featured.webp",
    locales: {
      en: { title: "Kitty Merge", description: "Drop little cats, merge matching pairs and build scoring chains in a cozy cardboard box." },
      ja: { title: "ねこ合体", description: "小さなねこを落として、同じ子同士を合体。連鎖で箱いっぱいの幸せを育てよう。" },
      ko: { title: "고양이 합치기", description: "고양이를 떨어뜨리고 같은 냥이를 합쳐요. 연쇄 합성으로 상자 가득 행복과 점수를 쌓아요." },
      fr: { title: "Chats à fusionner", description: "Lâchez des chats, fusionnez les paires et enchaînez les points dans un carton douillet." },
      de: { title: "Katzen vereinen", description: "Lass kleine Katzen fallen, vereine gleiche Paare und sammle Kettenpunkte in einem gemütlichen Karton." },
      es: { title: "Fusiona gatitos", description: "Deja caer gatitos, une parejas iguales y encadena puntos en una acogedora caja de cartón." },
      'pt-BR': { title: "Junte os gatinhos", description: "Solte gatinhos, junte pares iguais e faça sequências de pontos em uma caixa aconchegante." }
    }
  },
  {
    title: "黄金矿工",
    description: "看准方向放下钩子，抓住黄金和钻石，用一点好运走过六片手绘矿区。",
    path: "./games/gold-miner/index.html",
    order: 50,
    compositeScore: 87.0,
    category: "休闲",
    color: "#fcefda",
    cover: "./games/gold-miner/cover-art-v2.webp",
    locales: {
      en: { title: "Gold Miner", description: "Time your hook, haul in gold and diamonds, and explore six hand-drawn mines with a little luck." },
      ja: { title: "金鉱ほり", description: "向きを見てフックを下ろし、金やダイヤを集めよう。手描きの6つの鉱区で小さな幸運探し。" },
      ko: { title: "황금 광부", description: "방향을 보고 갈고리를 내려 금과 다이아몬드를 모으고, 손그림 광구 여섯 곳을 탐험해요." },
      fr: { title: "Chercheur d’or", description: "Lancez le crochet au bon moment, remontez or et diamants et explorez six mines dessinées à la main." },
      de: { title: "Goldgräber", description: "Wirf den Haken im richtigen Moment aus, sammle Gold und Diamanten und erkunde sechs handgezeichnete Minen." },
      es: { title: "Minero de oro", description: "Lanza el gancho a tiempo, recoge oro y diamantes y explora seis minas dibujadas a mano." },
      'pt-BR': { title: "Garimpeiro", description: "Solte o gancho na hora certa, recolha ouro e diamantes e explore seis minas desenhadas à mão." }
    }
  },
  {
    title: "纸间祖玛",
    description: "转动小青蛙，串起三颗同色彩珠，让连锁消除开满纸上的小花园。",
    path: "./games/paper-zuma/index.html",
    order: 51,
    compositeScore: 89.3,
    category: "休闲",
    color: "#fdf3dd",
    cover: "./games/paper-zuma/cover-art-v2.webp",
    locales: {
      en: { title: "Paper Zuma", description: "Aim a little frog, match three colorful marbles and set off joyful chains across six paper gardens." },
      ja: { title: "紙のズーマ", description: "小さなカエルで同じ色を三つつなごう。六つの紙の庭で、連鎖の花を咲かせて。" },
      ko: { title: "종이 주마", description: "작은 개구리로 같은 색 구슬 셋을 모아요. 여섯 종이 정원에서 즐거운 연쇄를 만들어요." },
      fr: { title: "Zuma de papier", description: "Visez avec une grenouille, alignez trois billes de même couleur et créez des chaînes dans six jardins de papier." },
      de: { title: "Papier-Zuma", description: "Ziele mit dem kleinen Frosch, verbinde drei gleichfarbige Kugeln und starte Kettenreaktionen in sechs Papiergärten." },
      es: { title: "Zuma de papel", description: "Apunta con una ranita, junta tres canicas del mismo color y crea cadenas en seis jardines de papel." },
      'pt-BR': { title: "Zuma de papel", description: "Mire com um sapinho, junte três bolinhas da mesma cor e crie sequências em seis jardins de papel." }
    }
  },
  {
    title: "蜘蛛纸牌",
    description: "一张张理顺纸牌，把八组同花色从 K 排到 A，享受一局安静的经典纸牌。",
    path: "./games/spider-solitaire/index.html",
    order: 52,
    compositeScore: 88.5, // v1 基础分 90.5；传统牌棋偏好 -2。
    category: "棋牌",
    color: "#fdf2df",
    cover: "./games/spider-solitaire/cover-art-v2.webp",
    locales: {
      en: { title: "Spider Solitaire", description: "Collect eight suited runs from King to Ace in a quiet, hand-drawn card game." },
      ja: { title: "スパイダー", description: "同じマークをKからAまで並べて8組を完成。紙の風合いで楽しむ定番カードゲーム。" },
      ko: { title: "스파이더 카드", description: "같은 무늬를 K부터 A까지 정리해 8세트를 모으는 차분한 종이 카드 게임." },
      fr: { title: "Solitaire Spider", description: "Rassemblez huit suites du Roi à l’As dans un jeu de cartes aux doux traits de crayon." },
      de: { title: "Spider-Solitär", description: "Sammle acht Folgen vom König bis zum Ass in einem ruhigen Kartenspiel mit Papiercharme." },
      es: { title: "Solitario Spider", description: "Reúne ocho secuencias del rey al as en un tranquilo juego de cartas dibujado a mano." },
      'pt-BR': { title: "Paciência Spider", description: "Reúna oito sequências do rei ao ás em um tranquilo jogo de cartas com traços de lápis." }
    }
  },
  {
    title: "割绳子",
    description: "划断绳子，收集星星，让糖果荡进小兔子的嘴里。翻开 12 页甜甜的小冒险。",
    path: "./games/cut-the-rope/index.html",
    order: 53,
    compositeScore: 88.8,
    category: "益智",
    color: "#fcf0e2",
    cover: "./games/cut-the-rope/cover-art-v2.webp",
    locales: {
      en: { title: "Snip & Sweet", description: "Snip ropes, gather stars and swing a candy to a little bunny through 12 sweet puzzles." },
      ja: { title: "ロープとキャンディ", description: "ロープを切って星を集め、うさぎにキャンディを届けよう。12ページの甘い冒険。" },
      ko: { title: "밧줄과 사탕", description: "밧줄을 잘라 별을 모으고 토끼에게 사탕을 주세요. 12개의 달콤한 퍼즐이 기다려요." },
      fr: { title: "Coupe et bonbon", description: "Coupez les cordes, cueillez les étoiles et offrez un bonbon au lapin dans 12 petits puzzles." },
      de: { title: "Seil & Süßes", description: "Schneide Seile, sammle Sterne und schwinge ein Bonbon zum Häschen in 12 süßen Rätseln." },
      es: { title: "Corta y endulza", description: "Corta cuerdas, recoge estrellas y lleva un caramelo al conejito en 12 dulces puzles." },
      'pt-BR': { title: "Corte e doce", description: "Corte cordas, recolha estrelas e leve uma bala ao coelhinho em 12 doces desafios." }
    }
  },
  {
    title: "纸间飞钩",
    description: "按住挂钩，松手飞跃。带着一条小围巾，在十二页纸间冒险里收集星光。",
    path: "./games/paper-hook/index.html",
    order: 54,
    compositeScore: 88.0,
    category: "动作",
    color: "#fdf2e1",
    cover: "./games/paper-hook/cover-art-v2.webp",
    locales: {
      en: { title: "Paper Hook", description: "Hold to hook, release to fly. Swing a little stick figure through 12 paper adventures and collect starlight." },
      ja: { title: "紙のフック", description: "長押しでフック、離して空へ。小さな棒人間と12ページの冒険で星のひかりを集めよう。" },
      ko: { title: "종이 갈고리", description: "꾹 눌러 연결하고 놓아서 날아요. 작은 스틱맨과 12개의 종이 모험에서 별빛을 모으세요." },
      fr: { title: "Crochet de papier", description: "Accrochez, balancez-vous et envolez-vous dans 12 aventures de papier à la recherche des étoiles." },
      de: { title: "Papierhaken", description: "Halten, einhaken, losfliegen. Schwinge durch 12 kleine Papierabenteuer und sammle Sternenlicht." },
      es: { title: "Gancho de papel", description: "Mantén para enganchar y suelta para volar. Recorre 12 aventuras de papel y recoge estrellas." },
      'pt-BR': { title: "Gancho de papel", description: "Segure para prender e solte para voar. Atravesse 12 aventuras de papel e colete estrelas." }
    }
  },
  {
    title: "纸上高尔夫",
    searchAliases: ["纸上迷你高尔夫"],
    description: "轻轻拖动，松手挥杆。越过斜坡、沙坑和纸上机关，用最少的杆数走完九洞小旅程。",
    path: "./games/paper-golf/index.html",
    order: 55,
    compositeScore: 88.8,
    category: "休闲",
    color: "#fdf0de",
    cover: "./games/paper-golf/cover-art-v2.webp",
    locales: {
      en: { title: "Paper Mini Golf", description: "Pull back, release and swing across nine paper holes. Master slopes, sand and little mechanisms in as few strokes as possible." },
      ja: { title: "紙のミニゴルフ", description: "引いて、離して、小さな一打。坂や砂地、紙の仕掛けを越え、少ない打数で9ホールをめぐろう。" },
      ko: { title: "종이 미니 골프", description: "살짝 당겼다 놓아 보세요. 경사와 모래, 종이 장치를 넘어 적은 타수로 아홉 홀을 완주해요." },
      fr: { title: "Mini-golf de papier", description: "Tirez, relâchez et parcourez neuf trous de papier. Franchissez pentes, sable et mécanismes en un minimum de coups." },
      de: { title: "Papier-Minigolf", description: "Ziehen, loslassen und neun Papierbahnen meistern. Überwinde Hänge, Sand und kleine Mechanismen mit wenigen Schlägen." },
      es: { title: "Minigolf de papel", description: "Tira, suelta y recorre nueve hoyos de papel. Supera pendientes, arena y mecanismos con el mínimo de golpes." },
      'pt-BR': { title: "Minigolfe de papel", description: "Puxe, solte e percorra nove buracos de papel. Supere ladeiras, areia e mecanismos com o mínimo de tacadas." }
    }
  },
  {
    title: "小鸡过马路",
    description: "找准空隙穿过车流，等火车走远，踩着漂木再往前一步。一次小小的手绘出走。",
    path: "./games/chicken-crossing/index.html",
    order: 56,
    compositeScore: 91.3,
    category: "动作",
    color: "#fdedd2",
    cover: "./games/chicken-crossing/cover-art-v2.webp",
    locales: {
      en: { title: "Little Chicken Crossing", description: "Find a gap in traffic, wait for the train, and ride drifting logs. Just one more hop in a hand-drawn world." },
      ja: { title: "ひよこの道わたり", description: "車のすき間を見つけ、電車を待ち、丸太に乗ってもう一歩。手描きの世界で小さな冒険。" },
      ko: { title: "병아리 길 건너기", description: "차 사이를 지나고 기차를 기다리고 통나무를 타고 한 걸음 더. 손그림 세상 속 작은 나들이." },
      fr: { title: "La traversée du poussin", description: "Évitez les voitures, attendez le train et montez sur des rondins. Encore un petit saut dans un monde dessiné au crayon." },
      de: { title: "Küken auf Wanderschaft", description: "Lücken im Verkehr finden, auf Züge warten und auf Baumstämmen treiben. Noch ein Hüpfer durch eine gezeichnete Welt." },
      es: { title: "El paseo del pollito", description: "Busca huecos entre coches, espera al tren y viaja en troncos. Un saltito más por un mundo dibujado a mano." },
      'pt-BR': { title: "A travessia do pintinho", description: "Ache brechas no trânsito, espere o trem e pegue carona em troncos. Mais um pulinho num mundo desenhado à mão." }
    }
  },
  {
    title: "森林炸弹人",
    description: "放下炸弹，炸开木箱，捡起道具。用连锁爆炸围住对手，也给自己留一条林间退路。",
    path: "./games/forest-bomber/index.html",
    order: 57,
    compositeScore: 86.3,
    category: "动作",
    color: "#fcf0db",
    cover: "./games/forest-bomber/cover-art-v2.webp",
    locales: {
      en: { title: "Forest Bomber", description: "Plant bombs, break crates and gather power-ups. Chain explosions to corner rivals, and always keep an escape route." },
      ja: { title: "森のボンバーフォックス", description: "爆弾で木箱を壊し、アイテムを集めよう。連鎖爆発で相手を囲み、自分の逃げ道も忘れずに。" },
      ko: { title: "숲속 폭탄 여우", description: "폭탄으로 상자를 부수고 아이템을 모아요. 연쇄 폭발로 상대를 몰아넣고 탈출로도 남겨 두세요." },
      fr: { title: "Bombes en forêt", description: "Posez des bombes, brisez les caisses et ramassez des bonus. Piégez vos rivaux par des réactions en chaîne, en gardant une issue." },
      de: { title: "Waldbomber", description: "Lege Bomben, sprenge Kisten und sammle Extras. Kreise Gegner mit Kettenreaktionen ein und lass dir einen Fluchtweg." },
      es: { title: "Bombas del bosque", description: "Coloca bombas, rompe cajas y recoge mejoras. Acorrala rivales con explosiones en cadena y deja siempre una salida." },
      'pt-BR': { title: "Bombas na floresta", description: "Coloque bombas, quebre caixas e recolha melhorias. Cerque os rivais com explosões em cadeia e deixe sempre uma saída." }
    }
  },
  {
    title: "深夜煎饼摊",
    description: "双锅摊饼，赶急单、配双份。备好五夜的食材，攒下升级小摊的钱。",
    searchAliases: ["精品焕新", "焕新四十五款", "Boopland Renewed 45"],
    path: "./games/midnight-pancake/index.html",
    order: 58,
    compositeScore: 93,
    category: "休闲",
    color: "#fdf2df",
    cover: "./games/midnight-pancake/cover-art-v2.webp",
    locales: {
      en: { title: "Midnight Pancakes", description: "Juggle two griddles, rush orders and meals for two. Plan supplies and upgrade your stall over five nights." },
      ja: { title: "深夜のクレープ屋", description: "二つの鉄板で急ぎの注文も二人前も。五夜の仕込みをやりくりして屋台を育てよう。" },
      ko: { title: "심야 전병 가게", description: "두 철판으로 급한 주문과 2인분을 챙기세요. 닷새 동안 재료를 준비하고 가게를 키워요." },
      fr: { title: "Crêpes de minuit", description: "Deux plaques pour les commandes express et les duos. Gérez vos stocks et améliorez le stand en cinq soirs." },
      de: { title: "Mitternachts-Crêpes", description: "Zwei Platten für Eil- und Doppelbestellungen. Plane Vorräte und baue deinen Stand in fünf Nächten aus." },
      es: { title: "Crepes de medianoche", description: "Atiende pedidos urgentes y dobles en dos planchas. Gestiona las provisiones y mejora tu puesto en cinco noches." },
      'pt-BR': { title: "Crepes da meia-noite", description: "Atenda pedidos urgentes e duplos em duas chapas. Planeje o estoque e melhore a barraca em cinco noites." }
    }
  },
  {
    title: "铅笔数织",
    description: "循着行列数字解开 48 幅小画，给图鉴上色。每天挑战一枚窗花，也能自绘出题。",
    searchAliases: ["精品焕新", "焕新四十五款", "Boopland Renewed 45"],
    path: "./games/pencil-nonogram/index.html",
    order: 59,
    compositeScore: 94.3,
    category: "益智",
    color: "#fdf2e1",
    cover: "./games/pencil-nonogram/cover-art-v2.webp",
    locales: {
      en: { title: "Pencil Nonogram", description: "Solve 48 pixel pictures and color your album. Try a daily rosette or draw your own puzzle." },
      ja: { title: "えんぴつノノグラム", description: "数字を頼りに48枚の絵を解き、図鑑に色を塗ろう。毎日の切り紙模様や自作問題も楽しめます。" },
      ko: { title: "연필 네모로직", description: "숫자로 그림 48장을 풀고 도감에 색을 입혀요. 매일 새 무늬를 풀거나 직접 문제를 그려 보세요." },
      fr: { title: "Nonogramme au crayon", description: "Révélez 48 dessins et coloriez votre album. Résolvez la rosace du jour ou créez vos grilles." },
      de: { title: "Bleistift-Nonogramm", description: "Löse 48 Bilderrätsel und male dein Album aus. Entdecke die tägliche Rosette oder gestalte eigene Rätsel." },
      es: { title: "Nonograma a lápiz", description: "Descubre 48 dibujos y colorea tu álbum. Resuelve la roseta diaria o crea tu propio puzle." },
      'pt-BR': { title: "Nonograma a lápis", description: "Revele 48 desenhos e pinte seu álbum. Resolva a roseta diária ou crie seu próprio desafio." }
    }
  },
  {
    title: "纸桥工程师",
    description: "用有限的木条、绳索和预算连接两岸。画出你的桥，放小车过桥，在三十页工程笔记里收集星星。",
    path: "./games/paper-bridge/index.html",
    order: 60,
    lobbyRank: 11,
    compositeScore: 86.8,
    category: "益智",
    color: "#fcf0de",
    cover: "./games/paper-bridge/cover-featured.webp",
    locales: {
      en: { title: "Paper Bridge", description: "Build with limited timber, rope and a little budget. Test your bridge with a car across thirty hand-drawn crossings." },
      ja: { title: "紙の橋づくり", description: "限られた木材、ロープ、予算で両岸をつなごう。車で試運転して、30の橋づくりノートに星を集めよう。" },
      ko: { title: "종이 다리 공학자", description: "한정된 목재와 밧줄, 예산으로 다리를 지어요. 서른 장의 공책에서 차를 건너게 하고 별을 모으세요." },
      fr: { title: "Ponts de papier", description: "Construisez avec du bois, des cordes et un petit budget. Testez vos ponts avec une voiture dans trente passages dessinés." },
      de: { title: "Papierbrücken", description: "Baue mit begrenztem Holz, Seil und Budget. Lass ein Auto über dreißig gezeichnete Brücken fahren und sammle Sterne." },
      es: { title: "Puentes de papel", description: "Construye con madera, cuerdas y presupuesto limitados. Prueba tus puentes con un coche en treinta cruces dibujados." },
      'pt-BR': { title: "Pontes de papel", description: "Construa com madeira, cordas e orçamento limitados. Teste suas pontes com um carro em trinta travessias desenhadas." }
    }
  },
  {
    title: "争上游",
    description: "和两位纸上牌友轻松过招，组合手牌，抢先出完。",
    path: "./games/climb-up/index.html",
    order: 61,
    compositeScore: 85.5, // v1 基础分 87.5；传统牌棋偏好 -2。
    category: "棋牌",
    color: "#fef0d7",
    cover: "./games/climb-up/cover-art-v2.webp",
    locales: {
      en: { title: "Climb Up", description: "A friendly card game for three. Make combinations and empty your hand first." },
      ja: { title: "争上游", description: "紙の友だち2人とカード遊び。手札を組み合わせ、先に出し切ろう。" },
      ko: { title: "정상으로", description: "종이 친구 둘과 카드 한 판. 조합을 만들어 손패를 먼저 비워요." },
      fr: { title: "Vers le sommet", description: "Une partie amicale à trois. Formez des combinaisons et videz votre main en premier." },
      de: { title: "Ganz nach oben", description: "Eine freundliche Kartenrunde zu dritt. Bilde Kombinationen und lege zuerst alle Karten ab." },
      es: { title: "A la cima", description: "Una partida amistosa para tres. Forma combinaciones y vacía tu mano primero." },
      'pt-BR': { title: "Rumo ao topo", description: "Uma partida entre três amigos. Faça combinações e esvazie sua mão primeiro." }
    }
  },
  {
    title: "纸间节拍",
    description: "双轨接音符，按住长音。也能无声练眼力，认豆豆、躲石头，双指合按后逐题复盘。",
    searchAliases: ["精品焕新", "焕新四十五款", "Boopland Renewed 45"],
    path: "./games/paper-beat/index.html",
    order: 62,
    compositeScore: 90.8,
    category: "休闲",
    color: "#fdeeda",
    cover: "./games/paper-beat/cover-art-v2.webp",
    locales: {
      en: { title: "Paper Beat", description: "Catch notes and hold long ones on two lanes. In silent drills, spot beans, dodge stones and review each try." },
      ja: { title: "紙のビート", description: "2本のレーンで音符をキャッチ。長い音は押したまま。無音練習では石を避けてまめを見分け、1問ずつ振り返ろう。" },
      ko: { title: "종이 비트", description: "두 줄의 음표를 잡고 긴 음은 길게 눌러요. 무음 연습에서는 돌을 피하고 콩을 찾아 한 문제씩 복기해요." },
      fr: { title: "Rythme de papier", description: "Attrapez les notes sur deux pistes et tenez les longues. En silence, repérez les haricots, évitez les pierres et revoyez vos essais." },
      de: { title: "Papiertakt", description: "Triff Noten auf zwei Spuren und halte lange Töne. Übe lautlos mit Bohnen und Steinen und sieh dir jeden Versuch an." },
      es: { title: "Ritmo de papel", description: "Atrapa las notas en dos carriles y mantén las largas. En silencio, distingue los brotes de las piedras y revisa cada intento." },
      'pt-BR': { title: "Batida de papel", description: "Pegue as notas em duas pistas e segure as longas. No treino sem som, ache os feijões, evite as pedras e reveja cada tentativa." }
    }
  },
  {
    title: "毛线解结",
    description: "拖动毛线，沿滑轨绕过珠针，带着成对的线团一起解结。挑战 48 关和每日线团。",
    searchAliases: ["精品焕新", "焕新四十五款", "Boopland Renewed 45"],
    path: "./games/yarn-untangle/index.html",
    order: 63,
    compositeScore: 95,
    category: "解谜",
    color: "#fcf1de",
    cover: "./games/yarn-untangle/cover-art-v2.webp",
    locales: {
      en: { title: "Yarn Untangle", description: "Slide along rails, work around pins and move paired yarn balls through 48 puzzles and a daily tangle." },
      ja: { title: "毛糸ほどき", description: "まち針をよけ、レールや連動する糸玉を使って毛糸をほどこう。全48面と今日の毛糸に挑戦。" },
      ko: { title: "실타래 풀기", description: "핀을 피해 레일을 따라 움직이고 짝을 이룬 실을 함께 옮겨요. 48개 퍼즐과 오늘의 실타래를 풀어 보세요." },
      fr: { title: "Fils emmêlés", description: "Contournez les épingles, suivez les rails et déplacez les pelotes par deux dans 48 puzzles et un défi quotidien." },
      de: { title: "Wolle entwirren", description: "Entwirre 48 Knäuel und ein Tagesrätsel mit festen Nadeln, Gleitschienen und gekoppelten Wollpaaren." },
      es: { title: "Desenredar lana", description: "Rodea alfileres, desliza ovillos por carriles y mueve parejas en 48 rompecabezas y un enredo diario." },
      'pt-BR': { title: "Desenrolar lã", description: "Contorne alfinetes, deslize pelos trilhos e mova novelos em dupla em 48 quebra-cabeças e um desafio diário." }
    }
  },
  {
    title: "纸上地铁",
    description: "画线连接车站，调配小列车。随城市与客流一起成长，把快堵住的网络重新理顺。",
    path: "./games/paper-metro/index.html",
    order: 64,
    compositeScore: 90.5,
    category: "策略",
    color: "#fdf1dc",
    cover: "./games/paper-metro/cover-art-v2.webp",
    locales: {
      en: { title: "Paper Metro", description: "Draw lines, connect stations and dispatch little trains. Keep a growing city's passengers moving." },
      ja: { title: "紙の地下鉄", description: "駅を線でつなぎ、小さな列車を配車。育つ街の路線を整えて、増える乗客を目的地へ。" },
      ko: { title: "종이 지하철", description: "역을 잇고 작은 열차를 배치해요. 자라는 도시의 노선을 다듬어 늘어나는 승객을 목적지로 보내요." },
      fr: { title: "Métro de papier", description: "Tracez des lignes, reliez les stations et répartissez les trains pour accompagner une ville qui grandit." },
      de: { title: "Papiermetro", description: "Zeichne Linien, verbinde Stationen und verteile kleine Züge. Halte die Fahrgäste einer wachsenden Stadt in Bewegung." },
      es: { title: "Metro de papel", description: "Dibuja líneas, une estaciones y asigna pequeños trenes. Mantén en marcha una ciudad que no deja de crecer." },
      'pt-BR': { title: "Metrô de papel", description: "Desenhe linhas, conecte estações e distribua pequenos trens. Mantenha os passageiros de uma cidade crescente em movimento." }
    }
  },
  {
    title: "折页寻猫",
    description: "折起河道接通屋檐，放下吊桥找钥匙。24 张谜页，每页都藏着一只猫。",
    searchAliases: ["精品升级", "焕新十七款", "Boopland Upgrades"],
    path: "./games/fold-cat/index.html",
    order: 65,
    compositeScore: 93.8,
    category: "解谜",
    color: "#fdefd7",
    cover: "./games/fold-cat/cover-art-v2.webp",
    locales: {
      en: { title: "Fold & Find the Cat", description: "Fold rivers to join roofs, lower bridges and find keys. A kitten hides on each of 24 pages." },
      ja: { title: "折り紙の猫さがし", description: "川を折って屋根をつなぎ、橋を下ろして鍵を探そう。全24ページに子猫が1匹ずつ隠れているよ。" },
      ko: { title: "종이를 접어 고양이 찾기", description: "강을 접어 지붕을 잇고 다리를 내려 열쇠를 찾아요. 24쪽마다 아기 고양이가 한 마리씩 숨어 있어요." },
      fr: { title: "Plis et petit chat", description: "Pliez les rivières, reliez les toits et abaissez les ponts. Un chaton se cache sur chacune des 24 pages." },
      de: { title: "Faltpfade für die Katze", description: "Falte Flüsse, verbinde Dächer und senke Brücken. Auf jeder der 24 Seiten wartet ein Kätzchen." },
      es: { title: "Pliega y encuentra al gato", description: "Pliega ríos, une tejados y baja puentes. Hay un gatito escondido en cada una de las 24 páginas." },
      'pt-BR': { title: "Dobre e encontre o gato", description: "Dobre rios, una telhados e baixe pontes. Há um gatinho escondido em cada uma das 24 páginas." }
    }
  },
  {
    title: "课桌冰壶",
    description: "轮流弹出三枚瓶盖，抢占靶心。双人同桌，或挑战三位电脑对手，练技巧、解残局、争夺课桌杯。",
    searchAliases: ["精品焕新", "焕新四十五款", "Boopland Renewed 45"],
    path: "./games/desk-curling/index.html",
    order: 66,
    compositeScore: 96,
    category: "休闲",
    color: "#fdf2df",
    cover: "./games/desk-curling/cover-art-v2.webp",
    locales: {
      en: { title: "Desk Curling", description: "Flick three caps each and finish closest to the center. Share a desk or face three computer rivals, try drills, solve puzzles and win the Desk Cup." },
      ja: { title: "机の上のカーリング", description: "三つのふたを交互にはじいて中心を狙おう。ふたりで遊ぶほか、3タイプのコンピューター対戦や練習、詰め問題、机上杯も。" },
      ko: { title: "책상 컬링", description: "병뚜껑 세 개씩 번갈아 튕겨 중앙을 차지하세요. 둘이 겨루거나 컴퓨터 상대 셋과 대결하고, 기술 훈련과 마지막 한 수, 책상 컵에 도전해요." },
      fr: { title: "Curling de bureau", description: "Trois capsules chacun pour finir au plus près du centre. Jouez à deux ou affrontez trois adversaires virtuels. Entraînez-vous, relevez les défis et gagnez la coupe." },
      de: { title: "Tischcurling", description: "Schnippt je drei Deckel zur Mitte. Spielt zu zweit oder gegen drei Computergegner. Übe deine Technik, löse Rätsel und hol dir den Pokal." },
      es: { title: "Curling de escritorio", description: "Lanza tres chapas y acaba más cerca del centro. Juega a dúo o contra tres rivales virtuales, practica, resuelve retos y gana la copa." },
      'pt-BR': { title: "Curling de mesa", description: "Lance três tampinhas e fique mais perto do centro. Jogue em dupla ou contra três rivais virtuais, treine, resolva desafios e conquiste a copa." }
    }
  },
  {
    order: 65,
    title: "纸上弹珠台",
    description: "拨动铅笔挡板，让弹珠敲响三枚星铃，点亮 LUNA，追逐十五秒双倍分。",
    path: "./games/paper-pinball/index.html",
    compositeScore: 85.5,
    category: "动作",
    color: "#fdedd6",
    cover: "./games/paper-pinball/cover-art-v2.webp",
    locales: {
      "zh-CN": { title: "纸上弹珠台", description: "拨动铅笔挡板，让弹珠敲响三枚星铃，点亮 LUNA，追逐十五秒双倍分。" },
      "en": { title: "Paper Pinball", description: "Flip a marble into three star bells and light up LUNA for fifteen seconds of double scoring." },
      "ja": { title: "紙のピンボール", description: "鉛筆描きのフリッパーで3つの星のベルを鳴らそう。LUNAをそろえると15秒間スコアが2倍に。" },
      "ko": { title: "종이 핀볼", description: "연필로 그린 플리퍼로 별 종 세 개를 울려 보세요. LUNA를 모두 밝히면 15초 동안 점수가 두 배가 됩니다." },
      "fr": { title: "Flipper de papier", description: "Faites sonner les trois cloches étoilées et allumez LUNA pour doubler vos points pendant quinze secondes." },
      "de": { title: "Papierflipper", description: "Triff die drei Sternenglocken und lass LUNA aufleuchten. Dann zählen deine Punkte 15 Sekunden lang doppelt." },
      "es": { title: "Pinball de papel", description: "Haz sonar las tres campanas estelares y enciende LUNA para duplicar tus puntos durante quince segundos." },
      "pt-BR": { title: "Pinball de papel", description: "Acerte os três sinos estelares e acenda LUNA para marcar o dobro de pontos por quinze segundos." }
    }
  },
  {
    order: 66,
    title: "再翻一张",
    description: "再翻一张，还是收手？看余牌、点亮提灯、用护羽化险，和小狐比拼五轮寻宝，挑战六条路线。",
    searchAliases: ["精品焕新", "焕新四十五款", "Boopland Renewed 45"],
    path: "./games/one-more-card/index.html",
    compositeScore: 91.8,
    category: "策略",
    color: "#fdf0de",
    cover: "./games/one-more-card/cover-art-v2.webp",
    locales: {
      "zh-CN": { title: "再翻一张", description: "再翻一张，还是收手？看余牌、点亮提灯、用护羽化险，和小狐比拼五轮寻宝，挑战六条路线。" },
      "en": { title: "One More Card", description: "Draw or bank? Read the deck, light a lantern and use a feather to dodge traps. Face Fox over five rounds or take on six trails." },
      "ja": { title: "もう一枚", description: "もう一枚、それとも持ち帰る？ 残り札を読み、ランタンと守り羽を使ってキツネと5回勝負。六つの試練にも挑もう。" },
      "ko": { title: "한 장만 더", description: "한 장 더 뽑을까, 멈출까? 남은 카드를 읽고 등불과 깃털을 활용해 여우와 다섯 라운드를 겨루고 여섯 도전에 나서세요." },
      "fr": { title: "Encore une carte", description: "Piocher ou s’arrêter ? Surveillez la pioche, utilisez la lanterne et la plume, puis affrontez le renard en cinq manches ou relevez six défis." },
      "de": { title: "Noch eine Karte", description: "Noch eine Karte oder aufhören? Behalte den Stapel im Blick, nutze Laterne und Feder und fordere den Fuchs in fünf Runden heraus. Sechs Pfade warten." },
      "es": { title: "Una carta más", description: "¿Otra carta o te plantas? Estudia el mazo y usa el farol y la pluma. Compite con el zorro en cinco rondas o acepta seis retos." },
      "pt-BR": { title: "Só mais uma carta", description: "Vira outra ou para por aqui? Observe o baralho, use a lanterna e a pena e dispute cinco rodadas com a raposa ou encare seis desafios." }
    }
  },
  {
    order: 67,
    title: "姑苏寻物记",
    description: "摇铃唤船，追蝶换昼夜。逛三幅姑苏画卷，解开二十四封委托，或挑战随机寻物。",
    searchAliases: ["精品升级", "焕新十七款", "Boopland Upgrades"],
    path: "./games/gusu-hidden-objects/index.html",
    compositeScore: 93,
    category: "解谜",
    color: "#fcecd4",
    cover: "./games/gusu-hidden-objects/cover-art-v2.webp",
    locales: {
      "zh-CN": { title: "姑苏寻物记", description: "摇铃唤船，追蝶换昼夜。逛三幅姑苏画卷，解开二十四封委托，或挑战随机寻物。" },
      "en": { title: "Hidden in Gusu", description: "Call a boat and follow butterflies from day to night. Explore three Suzhou scrolls in 24 requests or a random hunt." },
      "ja": { title: "姑蘇の探しもの", description: "鈴で舟を呼び、蝶を追って昼から夜へ。蘇州の絵巻三巻で24の依頼とランダム探索を楽しもう。" },
      "ko": { title: "고소의 숨은 물건", description: "종을 울려 배를 부르고 나비를 따라 낮과 밤을 오가요. 쑤저우 그림 세 폭에서 의뢰 24개와 무작위 탐색에 도전하세요." },
      "fr": { title: "Les secrets de Gusu", description: "Appelez la barque et suivez les papillons du jour à la nuit. Explorez trois vues de Suzhou en 24 missions ou en défi aléatoire." },
      "de": { title: "Verborgen in Gusu", description: "Rufe das Boot und folge Faltern durch Tag und Nacht. Erkunde drei Bilder von Suzhou in 24 Aufträgen oder auf Zufallssuche." },
      "es": { title: "Los secretos de Gusu", description: "Llama a la barca y sigue mariposas de día y de noche. Explora tres escenas de Suzhou con 24 encargos o una búsqueda al azar." },
      "pt-BR": { title: "Os segredos de Gusu", description: "Chame o barco e siga borboletas de dia e à noite. Explore três cenas de Suzhou em 24 pedidos ou em uma busca aleatória." }
    }
  },
  {
    order: 68,
    title: "皮影戏班",
    description: "拖影偶、调灯距，双杆合演狐兔闹灯、梁祝化蝶等二十四幕纸影戏。",
    searchAliases: ["精品升级", "焕新十七款", "Boopland Upgrades"],
    path: "./games/shadow-theatre/index.html",
    compositeScore: 92.3,
    category: "解谜",
    color: "#fdedd2",
    cover: "./games/shadow-theatre/cover-art-v2.webp",
    locales: {
      "zh-CN": { title: "皮影戏班", description: "拖影偶、调灯距，双杆合演狐兔闹灯、梁祝化蝶等二十四幕纸影戏。" },
      "en": { title: "Shadow Theatre", description: "Move puppets, adjust the light and pair the rods in 24 shadow scenes." },
      "ja": { title: "影絵一座", description: "人形と灯りを操り、二本の棒で全24幕の影絵を演じよう。" },
      "ko": { title: "그림자 극단", description: "인형과 등불 거리를 조절하고 두 막대로 24막의 그림자극을 펼쳐 보세요." },
      "fr": { title: "Théâtre d’ombres", description: "Maniez les figurines, la lumière et les deux tiges dans 24 scènes d’ombres." },
      "de": { title: "Schattentheater", description: "Führe Figuren mit zwei Stäben und spiele mit Licht in 24 Schattenszenen." },
      "es": { title: "Teatro de sombras", description: "Mueve las figuras, ajusta la luz y usa dos varillas en 24 escenas de sombras." },
      "pt-BR": { title: "Teatro de sombras", description: "Mova os bonecos, ajuste a luz e use duas hastes em 24 cenas de sombras." }
    }
  },
  {
    order: 69,
    title: "三招定胜负",
    description: "看准起手排三招，踩星隔格得分。挑战四位纸偶，改招复盘。",
    searchAliases: ["精品焕新", "焕新四十五款", "Boopland Renewed 45"],
    path: "./games/three-move-duel/index.html",
    compositeScore: 92,
    category: "策略",
    color: "#fdf2df",
    cover: "./games/three-move-duel/cover-art-v2.webp",
    locales: {
      "zh-CN": { title: "三招定胜负", description: "看准起手排三招，踩星隔格得分。挑战四位纸偶，改招复盘。" },
      "en": { title: "Three-Move Duel", description: "Read the opener, plan three moves and use star tiles to score from afar. Face four paper rivals and replay your choices." },
      "ja": { title: "三手で決着", description: "初手を読んで三手を組み、星のマスから遠くをタッチ。四人の紙人形に挑み、手を変えて振り返ろう。" },
      "ko": { title: "세 수의 결투", description: "첫 수를 읽고 세 수를 짜세요. 별 칸을 활용해 종이 인형 넷에 도전하고 다른 수도 복기해 보세요." },
      "fr": { title: "Duel en trois coups", description: "Lisez le premier geste, préparez trois coups et profitez des étoiles. Défiez quatre rivaux de papier et revoyez vos choix." },
      "de": { title: "Duell in drei Zügen", description: "Lies den ersten Zug und plane drei Schritte. Nutze Sternfelder, fordere vier Papierfiguren heraus und teste Varianten." },
      "es": { title: "Duelo en tres pasos", description: "Lee el inicio y planea tres pasos. Usa las casillas de estrella, reta a cuatro figuras de papel y revisa tus jugadas." },
      "pt-BR": { title: "Duelo em três golpes", description: "Leia o primeiro passo e planeje três jogadas. Use as casas com estrela, desafie quatro figuras de papel e reveja suas escolhas." }
    }
  },
  {
    order: 70,
    title: "铅笔数独",
    description: "从两分钟的四宫格起笔，记下可能的数字，再挑战三档难度的九宫格。",
    path: "./games/pencil-sudoku/index.html",
    compositeScore: 87,
    category: "益智",
    color: "#fcf0d9",
    cover: "./games/pencil-sudoku/cover-art-v2.webp",
    locales: {
      "zh-CN": { title: "铅笔数独", description: "从两分钟的四宫格起笔，记下可能的数字，再挑战三档难度的九宫格。" },
      en: { title: "Pencil Sudoku", description: "Start with a two-minute 4×4, pencil in candidates, then solve 9×9 grids across three difficulty levels." },
      ja: { title: "えんぴつ数独", description: "2分で遊べる4×4からスタート。数字をメモしながら、3段階の9×9に挑戦。" },
      ko: { title: "연필 스도쿠", description: "2분짜리 4×4로 시작해 후보를 메모하고 세 단계 난이도의 9×9에 도전하세요." },
      fr: { title: "Sudoku au crayon", description: "Commencez par une grille 4×4 de deux minutes, notez les candidats et passez aux 9×9 de trois niveaux." },
      de: { title: "Bleistift-Sudoku", description: "Starte mit einem 4×4 für zwei Minuten, notiere Kandidaten und löse 9×9-Rätsel in drei Stufen." },
      es: { title: "Sudoku a lápiz", description: "Empieza con un 4×4 de dos minutos, anota candidatos y resuelve sudokus de 9×9 en tres niveles." },
      "pt-BR": { title: "Sudoku a lápis", description: "Comece com um 4×4 de dois minutos, anote candidatos e resolva grades 9×9 em três níveis." }
    }
  },
  {
    order: 71,
    title: "七巧山河",
    description: "七块拼出二十四景，也能自创剪影，收藏再解。",
    searchAliases: ["精品升级", "焕新十七款", "Boopland Upgrades"],
    path: "./games/tangram-landscapes/index.html",
    compositeScore: 94.3,
    category: "益智",
    color: "#fdecd5",
    cover: "./games/tangram-landscapes/cover-art-v2.webp",
    locales: {
      "zh-CN": { title: "七巧山河", description: "七块拼出二十四景，也能自创剪影，收藏再解。" },
      "en": { title: "Tangram Landscapes", description: "Piece together 24 scenes or save your own silhouettes to solve again." },
      "ja": { title: "七巧山水", description: "七枚で24の景色を完成。自作の影絵も保存して遊べます。" },
      "ko": { title: "칠교 산수", description: "일곱 조각으로 풍경 24개를 맞추고 직접 만든 그림도 저장해 보세요." },
      "fr": { title: "Paysages en tangram", description: "Reconstituez 24 paysages ou créez vos propres silhouettes à résoudre." },
      "de": { title: "Tangram-Landschaften", description: "Lege 24 Motive oder speichere eigene Umrisse als Rätsel." },
      "es": { title: "Paisajes de tangram", description: "Monta 24 escenas o guarda tus propias siluetas para resolverlas." },
      "pt-BR": { title: "Paisagens em tangram", description: "Monte 24 cenas ou salve suas próprias silhuetas como desafios." }
    }
  },
  {
    order: 72,
    title: "猜色密码",
    description: "用六枚彩章破译三至五位密码，划掉不可能的颜色，挑战每日密信和二十道推理题。",
    searchAliases: ["精品焕新", "焕新四十五款", "Boopland Renewed 45"],
    path: "./games/color-code/index.html",
    compositeScore: 94.3,
    category: "益智",
    color: "#fcefdd",
    cover: "./games/color-code/cover-art-v2.webp",
    locales: {
      "zh-CN": { title: "猜色密码", description: "用六枚彩章破译三至五位密码，划掉不可能的颜色，挑战每日密信和二十道推理题。" },
      "en": { title: "Color Code", description: "Crack three to five stamps in order. Cross out colors and try the daily code or 20 logic puzzles." },
      "ja": { title: "色の暗号", description: "6色の印で3〜5桁の暗号を解こう。日替わりの手紙と20問の推理に挑戦。" },
      "ko": { title: "색 암호", description: "여섯 색 도장으로 3~5자리 암호를 푸세요. 매일 새 편지와 추리 문제 20개가 기다려요." },
      "fr": { title: "Code couleur", description: "Déchiffrez trois à cinq tampons. Éliminez les couleurs et relevez le défi du jour ou 20 énigmes." },
      "de": { title: "Farbcode", description: "Knacke Codes aus drei bis fünf Stempeln. Streiche Farben und löse den Tagescode oder 20 Rätsel." },
      "es": { title: "Código de colores", description: "Descifra de tres a cinco sellos. Descarta colores y resuelve el código diario o 20 enigmas." },
      "pt-BR": { title: "Código de cores", description: "Decifre de três a cinco carimbos. Elimine cores e resolva o código diário ou 20 enigmas." }
    }
  },
  {
    order: 73,
    title: "相册翻翻",
    description: "翻找水乡速写，挑战剪影、换位和三张配组。集齐十二页旅途手记，每天再试一局。",
    searchAliases: ["精品焕新", "焕新四十五款", "Boopland Renewed 45"],
    path: "./games/memory-album/index.html",
    compositeScore: 94.3,
    category: "益智",
    color: "#fdf2e1",
    cover: "./games/memory-album/cover-art-v2.webp",
    locales: {
      "zh-CN": { title: "相册翻翻", description: "翻找水乡速写，挑战剪影、换位和三张配组。集齐十二页旅途手记，每天再试一局。" },
      "en": { title: "Memory Album", description: "Match river-town sketches, silhouettes and trios. Fill twelve journal pages and try a daily puzzle." },
      "ja": { title: "旅の絵合わせ", description: "水郷の絵を影や3枚組で合わせよう。旅日記は全12ページ。日替わりの問題も。" },
      "ko": { title: "여행 짝맞추기", description: "물의 고장 스케치를 그림자나 세 장씩 맞춰 보세요. 여행 일지 12장과 매일 새 도전이 기다려요." },
      "fr": { title: "Album de voyage", description: "Associez croquis, ombres et trios au fil de l’eau. Complétez douze pages et relevez le défi du jour." },
      "de": { title: "Reisealbum", description: "Finde passende Skizzen, Schatten und Trios. Fülle zwölf Reiseseiten und löse das Tagesrätsel." },
      "es": { title: "Álbum de viaje", description: "Empareja dibujos y siluetas o forma tríos. Llena doce páginas de viaje y prueba el reto diario." },
      "pt-BR": { title: "Álbum de viagem", description: "Combine desenhos e silhuetas ou forme trios. Complete doze páginas de viagem e tente o desafio diário." }
    }
  },
  {
    order: 74,
    title: "熄灯之后",
    description: "把星灯翻成弯月。试走五种联动灯阵，用最少步解开四十块招牌和每日新题。",
    searchAliases: ["精品焕新", "焕新四十五款", "Boopland Renewed 45"],
    path: "./games/lights-out/index.html",
    compositeScore: 93.8,
    category: "益智",
    color: "#fdf2df",
    cover: "./games/lights-out/cover-art-v2.webp",
    locales: {
      'zh-CN': { title: "熄灯之后", description: "把星灯翻成弯月。试走五种联动灯阵，用最少步解开四十块招牌和每日新题。" },
      en: { title: "After Lights Out", description: "Turn stars into crescents. Plan the fewest moves across 40 signs, five switching rules and a daily puzzle." },
      ja: { title: "灯りが消えたあと", description: "星を三日月に。5種類の連動を試しながら、40枚の看板と毎日の問題を最短手で解こう。" },
      ko: { title: "불이 꺼진 뒤", description: "별을 초승달로 바꾸세요. 다섯 가지 연동 규칙으로 간판 40개와 매일 새 문제를 최소 횟수로 풀어 보세요." },
      fr: { title: "Tous feux éteints", description: "Changez les étoiles en croissants de lune en un minimum de coups. 40 enseignes, cinq règles et un défi par jour." },
      de: { title: "Lichter aus", description: "Verwandle Sterne mit möglichst wenigen Zügen in Mondsicheln. 40 Schilder, fünf Schaltregeln und ein tägliches Rätsel." },
      es: { title: "Luces apagadas", description: "Convierte estrellas en lunas con el mínimo de jugadas. Prueba cinco reglas en 40 letreros y un reto diario." },
      'pt-BR': { title: "Luzes apagadas", description: "Transforme estrelas em luas com o mínimo de jogadas. Experimente cinco regras em 40 letreiros e um desafio diário." }
    }
  },
  {
    order: 75,
    title: "一笔围栏",
    description: "按数字把田埂连成一圈围栏，挑战 36 张谜田和每日一题。",
    searchAliases: ["精品升级", "焕新十七款", "Boopland Upgrades"],
    path: "./games/pencil-fences/index.html",
    compositeScore: 94.3,
    category: "益智",
    color: "#fdeed8",
    cover: "./games/pencil-fences/cover-art-v2.webp",
    locales: {
      'zh-CN': { title: "一笔围栏", description: "按数字把田埂连成一圈围栏，挑战 36 张谜田和每日一题。" },
      en: { title: "Pencil Fences", description: "Follow the numbers to make one loop in 36 fields and a daily puzzle." },
      ja: { title: "ひと筆の柵", description: "数字を手がかりに柵を一つの輪につなごう。全36問と毎日の一問。" },
      ko: { title: "한 줄 울타리", description: "숫자에 맞게 울타리를 한 고리로 이으세요. 36개 밭과 매일 한 문제가 기다려요." },
      fr: { title: "Clôtures au crayon", description: "Reliez les clôtures en une boucle en suivant les chiffres. 36 champs et un défi par jour." },
      de: { title: "Bleistiftzäune", description: "Ziehe nach den Zahlen einen einzigen Zaunring. 36 Felder und ein tägliches Rätsel." },
      es: { title: "Cercas a lápiz", description: "Guíate por los números y cierra una sola cerca en 36 campos y un reto diario." },
      'pt-BR': { title: "Cercas a lápis", description: "Siga os números e forme uma única cerca fechada em 36 campos e no desafio diário." }
    }
  },
  {
    order: 76,
    title: "山道速降",
    description: "在十二条雪道间压刃过门，抢穿金旗加速，和自己的影子竞逐巡回杯与每日赛。",
    searchAliases: ["精品焕新", "焕新四十五款", "Boopland Renewed 45"],
    path: "./games/slalom-sketch/index.html",
    compositeScore: 94.3,
    category: "动作",
    color: "#fef3e2",
    cover: "./games/slalom-sketch/cover-art-v2.webp",
    locales: {
      "zh-CN": { title: "山道速降", description: "在十二条雪道间压刃过门，抢穿金旗加速，和自己的影子竞逐巡回杯与每日赛。" },
      "en": { title: "Slalom Sketch", description: "Carve through 12 pistes, take gold gates for speed and chase your ghost in cups and daily races." },
      "ja": { title: "山道スラローム", description: "12の雪道で旗門を抜け、金旗で加速。カップ戦や日替わりコースで自分のゴーストに挑もう。" },
      "ko": { title: "산길 슬라럼", description: "12개 코스에서 금색 기문으로 가속하고 컵 대회와 일일 경기에서 자신의 고스트를 앞질러 보세요." },
      "fr": { title: "Slalom alpin", description: "Slalomez sur 12 pistes, accélérez aux portes dorées et défiez votre fantôme en coupe ou sur le tracé du jour." },
      "de": { title: "Bergslalom", description: "Fahre auf 12 Pisten durch goldene Tore für mehr Tempo und jage deinen Geist im Pokal und im Tagesrennen." },
      "es": { title: "Eslalon de montaña", description: "Recorre 12 pistas, acelera en las puertas doradas y supera a tu fantasma en copas y carreras diarias." },
      "pt-BR": { title: "Slalom na serra", description: "Desça 12 pistas, acelere nos portões dourados e desafie seu fantasma nas copas e na corrida diária." }
    }
  },
  {
    order: 77,
    title: "放学守门员",
    description: "十球定胜负。识破假动作，预判弧线，扑向校园杯冠军。",
    searchAliases: ["精品升级", "焕新十七款", "Boopland Upgrades"],
    path: "./games/school-goalkeeper/index.html",
    compositeScore: 93,
    category: "动作",
    color: "#fcf0db",
    cover: "./games/school-goalkeeper/cover-art-v2.webp",
    locales: {
      "zh-CN": { title: "放学守门员", description: "十球定胜负。识破假动作，预判弧线，扑向校园杯冠军。" },
      "en": { title: "After-School Keeper", description: "Read feints, judge the curl and save six of ten to advance in the school cup." },
      "ja": { title: "放課後のキーパー", description: "10本のPK勝負。フェイントとカーブを見抜き、学校杯優勝を目指そう。" },
      "ko": { title: "방과 후 골키퍼", description: "페인트와 감아 차기를 읽어 열 번의 슛을 막고 학교 컵 우승에 도전하세요." },
      "fr": { title: "Gardien après la classe", description: "Dix tirs pour déjouer les feintes et les effets et remporter la coupe de l’école." },
      "de": { title: "Torwart nach Schulschluss", description: "Lies Finten und Drall, halte sechs von zehn und kämpfe um den Schulpokal." },
      "es": { title: "Portero después de clase", description: "Lee los amagos y el efecto en diez penaltis y lucha por la copa escolar." },
      "pt-BR": { title: "Goleiro depois da aula", description: "Leia as fintas e as curvas em dez pênaltis e dispute a copa da escola." }
    }
  },
  {
    order: 78,
    title: "追风纸鸢",
    description: "收放线借风闯过 18 条航线，集齐四款纸鸢，串起俯冲与翻转。",
    searchAliases: ["精品升级", "焕新十七款", "Boopland Upgrades"],
    path: "./games/kite-on-the-wind/index.html",
    compositeScore: 93,
    category: "动作",
    color: "#fcf0d9",
    cover: "./games/kite-on-the-wind/cover-art-v2.webp",
    locales: {
      "zh-CN": { title: "追风纸鸢", description: "收放线借风闯过 18 条航线，集齐四款纸鸢，串起俯冲与翻转。" },
      "en": { title: "Kite on the Wind", description: "Work the line through 18 routes, collect four kites and chain dives and rolls between the flags." },
      "ja": { title: "風追い凧", description: "糸を操って18コースに挑戦。4種類の凧を集め、急降下や回転をつなごう。" },
      "ko": { title: "바람을 타는 연", description: "실을 감고 풀며 18개 코스를 날아보세요. 연 4종을 모으고 급강하와 회전을 이어 보세요." },
      "fr": { title: "Au fil du vent", description: "Jouez du fil sur 18 parcours, collectionnez quatre cerfs-volants et enchaînez piqués et vrilles." },
      "de": { title: "Drachen im Wind", description: "Sammle vier Drachen und verbinde auf 18 Routen Sturzflüge und Rollen." },
      "es": { title: "Cometa al viento", description: "Ajusta el hilo en 18 rutas, reúne cuatro cometas y encadena picados y giros entre banderas." },
      "pt-BR": { title: "Pipa ao vento", description: "Controle a linha em 18 rotas, colecione quatro pipas e combine mergulhos e giros entre as bandeiras." }
    }
  },
  {
    order: 79,
    title: "纸偶杂耍",
    description: "双手抛接花球、飞环和丝巾，练出高低连抛，挑战八幕演出。",
    searchAliases: ["精品升级", "焕新十七款", "Boopland Upgrades"],
    path: "./games/paper-juggler/index.html",
    compositeScore: 90.5,
    category: "动作",
    color: "#fdeed8",
    cover: "./games/paper-juggler/cover-art-v2.webp",
    locales: {
      "zh-CN": { title: "纸偶杂耍", description: "双手抛接花球、飞环和丝巾，练出高低连抛，挑战八幕演出。" },
      "en": { title: "Paper Juggler", description: "Juggle balls, rings and scarves. Mix high and low tosses through eight acts." },
      "ja": { title: "紙人形の玉芸", description: "玉、輪、布を両手で操り、高低の投げ分けで全8幕に挑戦。" },
      "ko": { title: "종이 인형의 저글링", description: "양손으로 공과 링, 스카프를 높고 낮게 던져 여덟 막에 도전하세요." },
      "fr": { title: "Jongleur de papier", description: "Jonglez avec balles, anneaux et foulards. Variez les hauteurs au fil de huit actes." },
      "de": { title: "Papierjongleur", description: "Jongliere mit Bällen, Ringen und Tüchern. Wechsle in acht Akten die Wurfhöhe." },
      "es": { title: "Malabarista de papel", description: "Alterna lanzamientos altos y bajos con pelotas, aros y pañuelos en ocho actos." },
      "pt-BR": { title: "Malabarista de papel", description: "Alterne lances altos e baixos com bolas, aros e lenços em oito atos." }
    }
  },
  {
    order: 80,
    title: "一根钢丝",
    description: "撑纸伞，读风旗，走过三十段钢丝。迎风蹲稳，风歇时来个燕式！",
    searchAliases: ["精品升级", "焕新十七款", "Boopland Upgrades"],
    path: "./games/tightrope-walk/index.html",
    compositeScore: 91.8,
    category: "动作",
    color: "#fdf1dc",
    cover: "./games/tightrope-walk/cover-art-v2.webp",
    locales: {
      "zh-CN": { title: "一根钢丝", description: "撑纸伞，读风旗，走过三十段钢丝。迎风蹲稳，风歇时来个燕式！" },
      "en": { title: "A Single Wire", description: "Read the flags across 30 wires. Duck into gusts and glide on one foot when the wind drops." },
      "ja": { title: "一本の綱", description: "旗で風を読み、番傘で30本の綱を渡ろう。突風をしゃがんでしのぎ、凪に燕のポーズ！" },
      "ko": { title: "한 가닥 줄 위에서", description: "깃발로 바람을 읽고 종이 양산을 들고 줄 30개를 건너세요. 돌풍에는 웅크리고 바람이 멎으면 제비 자세를 취하세요!" },
      "fr": { title: "Sur un fil", description: "Lisez les fanions sur 30 fils. Baissez-vous dans les rafales et planez sur un pied dès que le vent tombe." },
      "de": { title: "Auf einem Seil", description: "Lies die Fahnen auf 30 Seilen. Duck dich in Böen und gleite bei Windstille auf einem Fuß." },
      "es": { title: "Sobre un alambre", description: "Lee los banderines en 30 alambres. Agáchate ante las ráfagas y planea a un pie cuando amaine." },
      "pt-BR": { title: "Por um fio", description: "Leia as bandeiras em 30 fios. Agache nas rajadas e plane num pé só quando o vento parar." }
    }
  },
  {
    order: 81,
    title: "林间快门",
    description: "探访三处栖地，给十八种鸟拍招牌动作，用六张底片完成今日委托。",
    searchAliases: ["精品升级", "焕新十七款", "Boopland Upgrades"],
    path: "./games/woodland-shutter/index.html",
    compositeScore: 93,
    category: "休闲",
    color: "#fdf0d9",
    cover: "./games/woodland-shutter/cover-art-v2.webp",
    locales: {
      "zh-CN": { title: "林间快门", description: "探访三处栖地，给十八种鸟拍招牌动作，用六张底片完成今日委托。" },
      "en": { title: "Woodland Shutter", description: "Visit three habitats and catch 18 birds in action. Six frames for each day’s assignment." },
      "ja": { title: "森のシャッター", description: "3つの生息地で18種の鳥のしぐさを撮影。6枚で今日の依頼に挑もう。" },
      "ko": { title: "숲속 셔터", description: "세 서식지에서 새 18종의 몸짓을 찍고 필름 여섯 장으로 오늘의 의뢰를 완성하세요." },
      "fr": { title: "À l’affût", description: "Trois habitats et 18 oiseaux à saisir en plein geste. Six vues pour le défi du jour." },
      "de": { title: "Wald im Sucher", description: "18 Vogelarten in drei Lebensräumen. Erfülle den Tagesauftrag mit sechs Fotos." },
      "es": { title: "Aves en el visor", description: "Capta los gestos de 18 aves en tres hábitats. Tienes seis fotos para el encargo diario." },
      "pt-BR": { title: "Aves em foco", description: "Registre 18 aves em ação em três habitats. Cumpra o pedido do dia em seis fotos." }
    }
  },
  {
    order: 82,
    title: "镜面灯塔",
    description: "在 42 张海图和每日挑战中转镜分光，穿过潮门、打开水闸，点亮整片灯塔群。",
    searchAliases: ["精品焕新", "焕新四十五款", "Boopland Renewed 45"],
    path: "./games/mirror-lighthouse/index.html",
    compositeScore: 93.8,
    category: "解谜",
    color: "#fdeed8",
    cover: "./games/mirror-lighthouse/cover-art-v2.webp",
    locales: {
      "zh-CN": { title: "镜面灯塔", description: "在 42 张海图和每日挑战中转镜分光，穿过潮门、打开水闸，点亮整片灯塔群。" },
      "en": { title: "Mirror Lighthouse", description: "Split beams, cross tideways and open gates to light the beacons on 42 charts and a daily challenge." },
      "ja": { title: "鏡の灯台", description: "42枚の海図と毎日の挑戦。鏡で光を分け、潮の門と水門を抜けて灯台をともそう。" },
      "ko": { title: "거울 등대", description: "해도 42장과 오늘의 도전에서 거울로 빛을 나누고 수문을 열어 등대를 모두 밝히세요." },
      "fr": { title: "Le phare aux miroirs", description: "Sur 42 cartes et un défi quotidien, divisez les rayons et ouvrez les portes pour éclairer les phares." },
      "de": { title: "Der Spiegelleuchtturm", description: "Teile Licht, öffne Tore und entzünde die Leuchtfeuer auf 42 Karten und im Tagesrätsel." },
      "es": { title: "El faro de los espejos", description: "Divide la luz y abre compuertas para encender todos los faros en 42 cartas y un reto diario." },
      "pt-BR": { title: "O farol dos espelhos", description: "Divida a luz e abra comportas para acender os faróis em 42 cartas e um desafio diário." }
    }
  },
  {
    "order": 83,
    "title": "电梯值班员",
    "description": "在五层老楼排好停靠顺序，分区接客，为行李和急客留座。挑战五天班表和每日客流。",
    "category": "策略",
    searchAliases: ["精品焕新", "焕新四十五款", "Boopland Renewed 45"],
    "path": "./games/elevator-dispatch/index.html",
    compositeScore: 91.8,
    "cover": "./games/elevator-dispatch/cover-art-v3.webp",
    "color": "#fcefdd",
    "locales": {
      "zh-CN": {
        "title": "电梯值班员",
        "description": "在五层老楼排好停靠顺序，分区接客，为行李和急客留座。挑战五天班表和每日客流。"
      },
      "en": {
        "title": "Elevator Operator",
        "description": "Plan stops across five floors. Choose boarding zones and save room for luggage and hurried riders over five days and a daily challenge."
      },
      "ja": {
        "title": "エレベーター係",
        "description": "5階建てのビルで停車順と乗車区間を決め、大荷物や急ぎの客に席を確保。5日分の勤務と日替わりの挑戦が待っている。"
      },
      "ko": {
        "title": "엘리베이터 안내원",
        "description": "5층 건물에서 정차 순서와 탑승 구간을 정하고 큰 짐과 급한 손님을 위해 자리를 남겨 두세요. 5일 근무와 일일 도전에 나서 보세요."
      },
      "fr": {
        "title": "Le liftier",
        "description": "Sur cinq étages, choisissez les arrêts et les zones pour garder de la place aux bagages et aux voyageurs pressés. Cinq jours de service et un défi quotidien."
      },
      "de": {
        "title": "Der Aufzugwärter",
        "description": "Plane Halte und Einstiegszonen auf fünf Etagen. Halte Platz für Gepäck und Eilige frei. Fünf Diensttage und eine Tagesaufgabe warten."
      },
      "es": {
        "title": "El ascensorista",
        "description": "Planifica paradas y zonas en cinco plantas. Deja sitio para maletas y viajeros con prisa en cinco días de turnos y un reto diario."
      },
      "pt-BR": {
        "title": "O ascensorista",
        "description": "Planeje paradas e zonas em cinco andares. Reserve espaço para malas e passageiros com pressa em cinco dias de turnos e um desafio diário."
      }
    }
  },
  {
    "order": 84,
    "title": "最后一班渡船",
    "description": "看潮汐，选掌舵人，给回程留点灯油。三十处渡口和每日一渡，等你找出最短航线。",
    "category": "解谜",
    searchAliases: ["精品升级", "焕新十七款", "Boopland Upgrades"],
    "path": "./games/last-ferry/index.html",
    compositeScore: 93,
    "cover": "./games/last-ferry/cover-art-v2.webp",
    "color": "#fdeed6",
    "locales": {
      "zh-CN": {
        "title": "最后一班渡船",
        "description": "看潮汐，选掌舵人，给回程留点灯油。三十处渡口和每日一渡，等你找出最短航线。"
      },
      "en": {
        "title": "The Last Ferry",
        "description": "Read the tide, pick a rower and save oil for the return. Find the shortest route at 30 crossings and in a daily puzzle."
      },
      "ja": {
        "title": "最後の渡し舟",
        "description": "潮を読み、漕ぎ手を選び、帰りの灯油を残そう。30の渡し場と毎日の一問で最短航路を探して。"
      },
      "ko": {
        "title": "마지막 나룻배",
        "description": "물때를 보고 노 젓는 사람을 골라 돌아올 등유를 아껴요. 나루 30곳과 매일 새 문제에서 최단 항로를 찾아보세요."
      },
      "fr": {
        "title": "Le dernier bac",
        "description": "Suivez la marée, choisissez qui rame et gardez de l’huile pour le retour. Trouvez le trajet idéal à 30 escales et dans le défi du jour."
      },
      "de": {
        "title": "Die letzte Fähre",
        "description": "Achte auf die Gezeiten, wähle die Ruderer und spare Öl für die Rückfahrt. Finde den kürzesten Weg an 30 Fährstellen und im Tagesrätsel."
      },
      "es": {
        "title": "La última barca",
        "description": "Calcula la marea, elige quién rema y guarda aceite para la vuelta. Busca la ruta más corta en 30 pasos y un reto diario."
      },
      "pt-BR": {
        "title": "A última balsa",
        "description": "Observe a maré, escolha quem rema e guarde óleo para a volta. Ache a rota mais curta em 30 travessias e no desafio diário."
      }
    }
  },
  {
    order: 85,
    title: "机械钟表铺",
    description: "挑齿轮、换层传动，校准双针的转向和圈数。完成 30 张维修单，再试每日单。",
    searchAliases: ["精品焕新", "焕新四十五款", "Boopland Renewed 45"],
    path: "./games/clockmakers-bench/index.html",
    compositeScore: 94.3,
    category: "解谜",
    color: "#feefd9",
    cover: "./games/clockmakers-bench/cover-art-v2.webp",
    locales: {
      "zh-CN": { title: "机械钟表铺", description: "挑齿轮、换层传动，校准双针的转向和圈数。完成 30 张维修单，再试每日单。" },
      "en": { title: "Clockmaker’s Bench", description: "Fit gears across two layers and match both hands’ directions and turns in 30 repairs and a daily order." },
      "ja": { title: "からくり時計店", description: "二段の歯車で、二本の針の向きと回転数を合わせよう。修理は全30件。毎日の依頼も届くよ。" },
      "ko": { title: "태엽 시계 공방", description: "두 층에 기어를 끼워 두 바늘의 방향과 회전 수를 맞추세요. 수리 주문 30건과 오늘의 주문이 기다려요." },
      "fr": { title: "L’atelier d’horlogerie", description: "Reliez deux étages de roues et réglez le sens et les tours des aiguilles dans 30 réparations et un défi quotidien." },
      "de": { title: "Die Uhrmacherwerkstatt", description: "Verbinde zwei Zahnradebenen und stimme Richtung und Umdrehungen beider Zeiger ab. 30 Reparaturen und ein Tagesauftrag warten." },
      "es": { title: "El taller de relojería", description: "Conecta dos niveles de engranajes y ajusta el sentido y las vueltas de las dos agujas en 30 encargos y un reto diario." },
      "pt-BR": { title: "Oficina de relojoaria", description: "Encaixe engrenagens em dois níveis e ajuste o sentido e as voltas dos ponteiros em 30 reparos e um desafio diário." }
    }
  },
  {
    order: 86,
    title: "回声迷宫",
    description: "用三次回声带小蝙蝠飞出 60 座迷宫。再闯 18 关与每日洞穴，追萤火、穿涡洞、点亮晶石。",
    searchAliases: ["精品焕新", "焕新四十五款", "Boopland Renewed 45"],
    path: "./games/echo-maze/index.html",
    compositeScore: 94.3,
    category: "解谜",
    color: "#fdf2df",
    cover: "./games/echo-maze/cover-art-v2.webp",
    locales: {
      "zh-CN": { title: "回声迷宫", description: "用三次回声带小蝙蝠飞出 60 座迷宫。再闯 18 关与每日洞穴，追萤火、穿涡洞、点亮晶石。" },
      "en": { title: "Echo Maze", description: "Guide a bat through 60 mazes with three echoes each. Gather fireflies, warp through spirals and light crystals in 18 extra caves and a daily maze." },
      "ja": { title: "こだまの迷路", description: "3回のこだまでコウモリを60の迷路から救おう。追加の18面と毎日の洞窟では、蛍を集め、渦を抜け、水晶を灯そう。" },
      "ko": { title: "메아리 미로", description: "메아리 세 번으로 박쥐를 이끌어 미로 60곳을 탈출하세요. 추가 18개 동굴과 매일 바뀌는 미로에서 반딧불을 모으고 소용돌이를 지나 수정을 밝혀 보세요." },
      "fr": { title: "Le labyrinthe des échos", description: "Trois échos par labyrinthe pour guider une chauve-souris à travers 60 grottes. Dans les 18 défis et le dédale du jour, découvrez lucioles, spirales et cristaux." },
      "de": { title: "Echolabyrinth", description: "Führe eine Fledermaus mit je drei Echos durch 60 Labyrinthe. In 18 weiteren Höhlen und im Tagesrätsel warten Glühwürmchen, Wirbel und Kristalle." },
      "es": { title: "El laberinto de los ecos", description: "Guía al murciélago por 60 laberintos con tres ecos en cada uno. Descubre luciérnagas, espirales y cristales en 18 cuevas extra y el reto diario." },
      "pt-BR": { title: "Labirinto dos Ecos", description: "Guie o morcego por 60 labirintos com três ecos em cada um. Descubra vaga-lumes, espirais e cristais em 18 cavernas extras e no desafio diário." }
    }
  },
  {
    "order": 87,
    "title": "木版套色",
    "description": "调出渐变墨色，对准十字印出 24 幅版画。也能自由刻版、叠印，收藏自己的作品。",
    "category": "益智",
    searchAliases: ["精品升级", "焕新十七款", "Boopland Upgrades"],
    "path": "./games/woodblock-print/index.html",
    compositeScore: 93.5,
    "cover": "./games/woodblock-print/cover-art-v2.webp",
    "color": "#fef0d7",
    "locales": {
      "zh-CN": {
        "title": "木版套色",
        "description": "调出渐变墨色，对准十字印出 24 幅版画。也能自由刻版、叠印，收藏自己的作品。"
      },
      "en": {
        "title": "Woodblock Studio",
        "description": "Blend inks and line up the crosses for 24 woodcuts, or carve, layer and collect your own prints."
      },
      "ja": {
        "title": "木版の重ね刷り",
        "description": "色をぼかし、十字を合わせて24枚の版画を刷ろう。自由に彫って重ね刷りした作品も保存できるよ。"
      },
      "ko": {
        "title": "목판 색맞춤",
        "description": "잉크를 섞고 십자를 맞춰 판화 24점을 찍어 보세요. 직접 새기고 겹쳐 찍은 작품도 보관할 수 있어요."
      },
      "fr": {
        "title": "L’atelier d’estampes",
        "description": "Créez des dégradés et alignez les repères de 24 estampes, ou gravez et collectionnez vos propres tirages."
      },
      "de": {
        "title": "Die Holzschnittwerkstatt",
        "description": "Mische Farben und richte für 24 Holzschnitte die Kreuze aus. Schnitze und sammle auch eigene Drucke."
      },
      "es": {
        "title": "Taller de xilografía",
        "description": "Mezcla tintas y alinea las cruces de 24 xilografías, o talla, superpón y guarda tus propias estampas."
      },
      "pt-BR": {
        "title": "Ateliê de xilogravura",
        "description": "Misture tintas e alinhe as cruzes de 24 xilogravuras ou grave, sobreponha e guarde suas próprias estampas."
      }
    }
  },
  {
    order: 88,
    title: "方格舰队",
    description: "在礁石间藏好异形小船，轮流翻格找齐船队。可与好友同屏对局，或解开 12 道残局。",
    searchAliases: ["精品焕新", "焕新四十五款", "Boopland Renewed 45"],
    path: "./games/grid-fleet/index.html",
    compositeScore: 91.3,
    category: "策略",
    color: "#fdf2df",
    cover: "./games/grid-fleet/cover-art-v2.webp",
    locales: {
      "zh-CN": { title: "方格舰队", description: "在礁石间藏好异形小船，轮流翻格找齐船队。可与好友同屏对局，或解开 12 道残局。" },
      "en": { title: "Grid Fleet", description: "Hide shaped boats among reefs. Play the computer, pass the device to a friend or solve 12 puzzles." },
      "ja": { title: "方眼艦隊", description: "岩をよけて船を隠し、交互にマスを開こう。ひとりでもふたりでも遊べる対戦と12の詰め問題。" },
      "ko": { title: "격자 함대", description: "암초 사이에 다양한 모양의 배를 숨겨요. 컴퓨터나 친구와 번갈아 찾고 퍼즐 12개도 풀어 보세요." },
      "fr": { title: "Bataille sur quadrillage", description: "Cachez vos bateaux entre les récifs. Jouez en solo, à deux sur le même écran ou relevez 12 défis." },
      "de": { title: "Flotte im Raster", description: "Verstecke Schiffe zwischen Riffen. Spiele gegen den Computer, zu zweit am selben Gerät oder löse 12 Rätsel." },
      "es": { title: "Flota en cuadrícula", description: "Esconde barcos de distintas formas entre arrecifes. Juega a solas, por turnos en pareja o resuelve 12 retos." },
      "pt-BR": { title: "Frota na grade", description: "Esconda barcos entre recifes. Jogue contra o computador, reveze com um amigo ou resolva 12 desafios." }
    }
  },
  {
    "order": 89,
    "title": "纸间黑白棋",
    "description": "在铅笔点上落下黑子，翻转两枚黑子之间的白子。选好难度，和电脑争一争棋盘四角。",
    "category": "棋牌",
    "path": "./games/paper-reversi/index.html",
    compositeScore: 86.3, // v1 基础分 88.3；传统牌棋偏好 -2。
    "cover": "./games/paper-reversi/cover-art-v2.webp",
    "color": "#fdeed6",
    "locales": {
      "zh-CN": { "title": "纸间黑白棋", "description": "在铅笔点上落下黑子，翻转两枚黑子之间的白子。选好难度，和电脑争一争棋盘四角。" },
      "en": { "title": "Paper Reversi", "description": "Play black on a pencilled grid. Outflank white discs and fight for the corners against two levels of computer play." },
      "ja": { "title": "紙のリバーシ", "description": "鉛筆の点に石を置き、白石をはさんで返そう。2段階の強さのコンピューターと四つの角を取り合うリバーシ。" },
      "ko": { "title": "종이 리버시", "description": "연필로 찍은 점에 흑돌을 놓아 백돌을 뒤집으세요. 두 단계의 컴퓨터 상대와 네 귀퉁이를 다퉈 보세요." },
      "fr": { "title": "Reversi sur papier", "description": "Posez un pion noir sur un point de crayon pour retourner les blancs. Disputez les coins à un adversaire de deux niveaux." },
      "de": { "title": "Reversi auf Papier", "description": "Setze Schwarz auf die Bleistiftpunkte und drehe weiße Steine um. Kämpfe in zwei Spielstärken gegen den Computer um die Ecken." },
      "es": { "title": "Reversi de papel", "description": "Coloca fichas negras en los puntos a lápiz y voltea las blancas. Disputa las esquinas al ordenador en dos niveles de dificultad." },
      "pt-BR": { "title": "Reversi de papel", "description": "Jogue com as pretas nos pontos a lápis e vire as peças brancas. Dispute os cantos com o computador em dois níveis de dificuldade." }
    }
  },
  {
    order: 90,
    title: "五骰记分簿",
    description: "留骰、重掷，八栏各记一次。和赤狐、夜枭比一局，或看准骰序破解残局。",
    category: "棋牌",
    searchAliases: ["精品焕新", "焕新四十五款", "Boopland Renewed 45"],
    path: "./games/five-dice-scorebook/index.html",
    compositeScore: 94.3,
    cover: "./games/five-dice-scorebook/cover-art-v2.webp",
    color: "#fdf1de",
    locales: {
      "zh-CN": { title: "五骰记分簿", description: "留骰、重掷，八栏各记一次。和赤狐、夜枭比一局，或看准骰序破解残局。" },
      "en": { title: "Five Dice Scorebook", description: "Hold dice, reroll and fill eight lines once each. Face Fox or Owl, or plan ahead in open-roll puzzles." },
      "ja": { title: "五つのサイコロ手帳", description: "残す目を決めて振り直し、8欄を一度ずつ埋めよう。キツネやフクロウと対戦したり、出目が見える詰め問題にも挑戦。" },
      "ko": { title: "다섯 주사위 점수첩", description: "주사위를 골라 남기고 다시 굴려 여덟 칸을 채워요. 여우나 부엉이와 겨루거나 다음 눈이 보이는 끝내기 문제를 풀어 보세요." },
      "fr": { title: "Le carnet des cinq dés", description: "Gardez des dés, relancez et remplissez huit lignes. Affrontez Renard ou Hibou, ou résolvez des finales à jets visibles." },
      "de": { title: "Fünf Würfel im Heft", description: "Behalte Würfel, würfle erneut und fülle acht Zeilen. Spiele gegen Fuchs oder Eule oder löse Endspiele mit offenen Würfen." },
      "es": { title: "El cuaderno de cinco dados", description: "Guarda dados, vuelve a tirar y llena ocho casillas. Juega contra Zorro o Búho o resuelve finales con tiradas a la vista." },
      "pt-BR": { title: "Caderno dos cinco dados", description: "Guarde dados, role de novo e preencha oito linhas. Enfrente Raposa ou Coruja ou resolva finais com jogadas à vista." }
    }
  },
  {
    order: 91,
    title: "点格成方",
    description: "点线封格再走一笔。跟电脑或好友较量，在残局课和每日挑战里学会留两格、抢长链。",
    category: "棋牌",
    searchAliases: ["精品焕新", "焕新四十五款", "Boopland Renewed 45"],
    path: "./games/dots-and-boxes/index.html",
    compositeScore: 93.8,
    cover: "./games/dots-and-boxes/cover-art-v2.webp",
    color: "#fcf1de",
    locales: {
      "zh-CN": { title: "点格成方", description: "点线封格再走一笔。跟电脑或好友较量，在残局课和每日挑战里学会留两格、抢长链。" },
      en: { title: "Dots and Boxes", description: "Close a box to draw again. Face a friend or the computer, then master chains in lessons and daily puzzles." },
      ja: { title: "点と四角", description: "マスを閉じてもう一手。友達やコンピューターと対戦し、終盤教室と毎日の問題で鎖の攻防を学ぼう。" },
      ko: { title: "점과 상자", description: "칸을 닫으면 한 번 더! 친구나 컴퓨터와 겨루고 끝내기 수업과 오늘의 문제로 긴 줄을 공략하세요." },
      fr: { title: "La Pipopipette", description: "Fermez une case pour rejouer. Affrontez un ami ou l’ordinateur et maîtrisez les chaînes avec les leçons et le défi du jour." },
      de: { title: "Käsekästchen", description: "Schließe ein Kästchen und zieh erneut. Spiele zu zweit oder gegen den Computer und übe Ketten in Lektionen und Tagesrätseln." },
      es: { title: "Timbiriche", description: "Cierra una casilla para repetir turno. Juega contra un amigo o la computadora y domina las cadenas con lecciones y retos diarios." },
      "pt-BR": { title: "Pontos e quadrados", description: "Feche um quadrado e jogue de novo. Enfrente um amigo ou o computador e domine as cadeias nas lições e nos desafios diários." }
    }
  },
  {
    "order": 92,
    "title": "孤子跳棋",
    "description": "跳过相邻的青豆，只留最后一颗。九种棋盘、120 局和每日一题，试试一手连跳，落进星孔。",
    "category": "益智",
    searchAliases: ["精品升级", "焕新十七款", "Boopland Upgrades"],
    "path": "./games/peg-solitaire/index.html",
    compositeScore: 92.3, // v1 基础分 80.3；传统牌棋偏好 -2。
    "cover": "./games/peg-solitaire/cover-art-v2.webp",
    "color": "#fdeed2",
    "locales": {
      "zh-CN": { "title": "孤子跳棋", "description": "跳过相邻的青豆，只留最后一颗。九种棋盘、120 局和每日一题，试试一手连跳，落进星孔。" },
      "en": { "title": "Peg Solitaire", "description": "Hop over peas and leave just one. Link jumps and land on stars in 120 puzzles across nine boards, plus a daily challenge." },
      "ja": { "title": "ペグ・ソリティア", "description": "豆を飛び越え、最後の一粒を残そう。9種類の盤で連続ジャンプや星の穴を狙う全120問と、毎日の一問。" },
      "ko": { "title": "페그 솔리테어", "description": "완두콩을 뛰어넘어 한 알만 남겨 보세요. 아홉 가지 판에서 연속 점프와 별 착지에 도전하는 120문제와 오늘의 퍼즐이 기다려요." },
      "fr": { "title": "Solitaire à billes", "description": "Sautez par-dessus les pois pour n’en garder qu’un. Enchaînez les sauts et visez les étoiles dans 120 défis sur neuf plateaux, plus un défi quotidien." },
      "de": { "title": "Stecksolitär", "description": "Springe über Erbsen, bis nur eine bleibt. Verkette Sprünge und triff die Sterne in 120 Rätseln auf neun Brettern. Dazu gibt es ein Tagesrätsel." },
      "es": { "title": "Solitario de clavijas", "description": "Salta sobre los guisantes y deja solo uno. Encadena saltos y apunta a las estrellas en 120 retos en nueve tableros y un desafío diario." },
      "pt-BR": { "title": "Resta Um", "description": "Pule sobre as ervilhas até sobrar uma. Emende saltos e mire nas estrelas em 120 desafios em nove tabuleiros, além do desafio diário." }
    }
  },
  {
    order: 93,
    title: "荒岛七日",
    description: "每天分配三枚骰子，预判风雨，搭营备粮。七天内造筏出海，或点燃三次信火等船来。",
    category: "策略",
    searchAliases: ["精品焕新", "焕新四十五款", "Boopland Renewed 45"],
    path: "./games/seven-day-island/index.html",
    compositeScore: 94.3,
    cover: "./games/seven-day-island/cover-art-v2.webp",
    color: "#fdf2df",
    locales: {
      "zh-CN": { title: "荒岛七日", description: "每天分配三枚骰子，预判风雨，搭营备粮。七天内造筏出海，或点燃三次信火等船来。" },
      "en": { title: "Seven Days Ashore", description: "Assign three dice a day, read the weather and stock your camp. Build a raft or light three signal fires in seven days." },
      "ja": { title: "孤島の七日間", description: "天気を読み、毎日3つのサイコロで野営と採集。7日以内にいかだを作るか、のろしを3回上げよう。" },
      "ko": { title: "무인도에서의 7일", description: "날씨를 살피며 매일 주사위 세 개로 야영지를 짓고 식량을 모으세요. 7일 안에 뗏목을 만들거나 봉화를 세 번 올리세요." },
      "fr": { title: "Sept jours sur l’île", description: "Trois dés par jour pour préparer le camp selon la météo. En sept jours, construisez un radeau ou allumez trois feux de détresse." },
      "de": { title: "Sieben Tage auf der Insel", description: "Plane mit drei Würfeln pro Tag und behalte das Wetter im Blick. Baue in sieben Tagen ein Floß oder entzünde drei Signalfeuer." },
      "es": { title: "Siete días en la isla", description: "Reparte tres dados al día según el clima y abastece el campamento. Tienes siete días para construir una balsa o encender tres hogueras de señal." },
      "pt-BR": { title: "Sete dias na ilha", description: "Distribua três dados por dia conforme o clima e abasteça o acampamento. Em sete dias, faça uma jangada ou acenda três fogueiras de sinalização." }
    }
  },
  {
    order: 94,
    title: "晴雨花铺",
    description: "看晴雨备花，按客人喜好扎束。赶在花谢前接好订单，扩建你的四季花铺。",
    category: "策略",
    searchAliases: ["精品焕新", "焕新四十五款", "Boopland Renewed 45"],
    path: "./games/weather-florist/index.html",
    compositeScore: 93,
    cover: "./games/weather-florist/cover-art-v2.webp",
    color: "#fdf0de",
    locales: {
      "zh-CN": { title: "晴雨花铺", description: "看晴雨备花，按客人喜好扎束。赶在花谢前接好订单，扩建你的四季花铺。" },
      "en": { title: "Rain or Shine Florist", description: "Stock up for the weather and tailor bouquets to each order. Grow your shop through four seasons." },
      "ja": { title: "晴雨の花屋", description: "空模様を読んで花を仕入れ、好みに合わせて花束を。四季を通して花屋を育てよう。" },
      "ko": { title: "맑음비 꽃집", description: "날씨에 맞춰 꽃을 들이고 손님 취향에 따라 꽃다발을 묶어 사계절 꽃집을 키워 보세요." },
      "fr": { title: "Fleurs de saison", description: "Adaptez vos achats à la météo et vos bouquets aux goûts des clients. Faites grandir votre boutique au fil des saisons." },
      "de": { title: "Blumen bei jedem Wetter", description: "Kaufe nach Wetterlage ein und binde Wunschsträuße. Baue deinen Laden über vier Jahreszeiten aus." },
      "es": { title: "Flores entre sol y lluvia", description: "Compra según el tiempo y prepara ramos al gusto de tus clientes. Haz crecer tu floristería en cuatro estaciones." },
      "pt-BR": { title: "Floricultura Sol e Chuva", description: "Compre de acordo com o tempo e monte buquês ao gosto dos clientes. Expanda sua floricultura ao longo das quatro estações." }
    }
  },
  {
    order: 95,
    title: "赶海日记",
    description: "循着沙孔和水纹赶海，趁潮水合适完成四季委托，把 50 种海边生物画进图鉴。",
    category: "休闲",
    searchAliases: ["精品升级", "焕新十七款", "Boopland Upgrades"],
    path: "./games/tidepool-journal/index.html",
    compositeScore: 93,
    cover: "./games/tidepool-journal/cover-art-v2.webp",
    color: "#fdeed5",
    locales: {
      "zh-CN": { title: "赶海日记", description: "循着沙孔和水纹赶海，趁潮水合适完成四季委托，把 50 种海边生物画进图鉴。" },
      "en": { title: "Tidepool Journal", description: "Follow tracks and ripples through four seasons. Time your trips to record 50 species and fill shore requests." },
      "ja": { title: "潮干狩り日記", description: "砂穴や波紋を追い、潮に合わせて四季の依頼に挑戦。50種の生き物を図鑑に記そう。" },
      "ko": { title: "갯벌 일기", description: "모래 구멍과 물결을 따라 사계절 의뢰를 해결하고 바닷가 생물 50종을 도감에 담으세요." },
      "fr": { title: "Carnet de l’estran", description: "Suivez les traces au fil des marées. Remplissez les missions des quatre saisons et notez 50 espèces." },
      "de": { title: "Watt-Tagebuch", description: "Lies die Spuren im Watt, erfülle Aufträge in vier Jahreszeiten und erfasse 50 Arten." },
      "es": { title: "Diario de la bajamar", description: "Sigue rastros y mareas, cumple encargos en las cuatro estaciones y anota 50 especies." },
      "pt-BR": { title: "Diário da maré", description: "Siga rastros e marés, cumpra pedidos nas quatro estações e registre 50 espécies." }
    }
  },
  {
    order: 96,
    title: "旧物拍卖会",
    description: "核对落款与来源印记，揣摩两位藏家的出价上限。在五天的拍卖中，用有限筹码凑齐委托藏品。",
    category: "策略",
    searchAliases: ["精品焕新", "焕新四十五款", "Boopland Renewed 45"],
    path: "./games/attic-auction/index.html",
    compositeScore: 93,
    cover: "./games/attic-auction/cover-art-v2.webp",
    color: "#fcf1e0",
    locales: {
      "zh-CN": { title: "旧物拍卖会", description: "核对落款与来源印记，揣摩两位藏家的出价上限。在五天的拍卖中，用有限筹码凑齐委托藏品。" },
      "en": { title: "Attic Auction", description: "Check seals and read your rivals across five days of auctions. Stretch your chips to fill a collector’s order." },
      "ja": { title: "屋根裏の競売会", description: "銘と来歴印を照らし合わせ、二人の上限を読む。5日間の競売で依頼の品をそろえよう。" },
      "ko": { title: "다락방 경매", description: "각인과 출처 인장을 대조하고 두 라이벌의 한도를 읽으세요. 닷새간의 경매에서 의뢰받은 물품을 모아 보세요." },
      "fr": { title: "Les enchères du grenier", description: "Vérifiez les sceaux et devinez les limites de vos rivaux. Cinq jours pour réunir les objets commandés." },
      "de": { title: "Die Dachbodenauktion", description: "Prüfe die Siegel und schätze die Gebote deiner Rivalen. Erfülle in fünf Auktionstagen deine Sammelaufträge." },
      "es": { title: "Subasta en el desván", description: "Comprueba sellos y calcula hasta dónde pujarán tus rivales. Completa encargos en cinco días de subastas." },
      "pt-BR": { title: "Leilão no sótão", description: "Confira os selos e descubra até onde seus rivais vão. Complete encomendas em cinco dias de leilões." }
    }
  },
  {
    order: 97,
    title: "山间小旅馆",
    description: "为六间客房排房，改造天窗与暖炉，留住熟客，迎接周末账单。",
    category: "策略",
    searchAliases: ["精品焕新", "焕新四十五款", "Boopland Renewed 45"],
    path: "./games/hillside-inn/index.html",
    compositeScore: 93,
    cover: "./games/hillside-inn/cover-art-v2.webp",
    color: "#fdf0da",
    locales: {
      "zh-CN": { title: "山间小旅馆", description: "为六间客房排房，改造天窗与暖炉，留住熟客，迎接周末账单。" },
      "en": { title: "Hillside Inn", description: "Fill six rooms, fit skylights and stoves, and win over regulars before the rent comes due." },
      "ja": { title: "山あいの小宿", description: "六室の宿で部屋を割り振り、天窓やストーブを設置。常連を増やして週末の家賃を払おう。" },
      "ko": { title: "산속 작은 여관", description: "여섯 객실을 배정하고 천창과 난로를 달아 보세요. 단골을 늘려 주말 임대료를 마련하세요." },
      "fr": { title: "L’Auberge des cimes", description: "Attribuez six chambres, installez lucarnes et poêles, puis fidélisez vos clients pour payer le loyer." },
      "de": { title: "Bergherberge", description: "Vergib sechs Zimmer, baue Dachfenster und Öfen ein und gewinne Stammgäste für die Wochenmiete." },
      "es": { title: "Posada de montaña", description: "Asigna seis cuartos, instala tragaluces y estufas y gana clientes fieles para pagar el alquiler." },
      "pt-BR": { title: "Pousada da Serra", description: "Distribua seis quartos, instale claraboias e aquecedores e conquiste hóspedes fiéis para pagar o aluguel." }
    }
  },
  {
    order: 98,
    title: "手摇八音盒",
    description: "对照参考谱打孔，摇动八音盒。也能静静修复十六张纸带，把收藏的图案变成谜题。",
    category: "益智",
    searchAliases: ["精品焕新", "焕新四十五款", "Boopland Renewed 45"],
    path: "./games/music-box-roll/index.html",
    compositeScore: 91.3,
    cover: "./games/music-box-roll/cover-art-v2.webp",
    color: "#fdf2df",
    locales: {
      "zh-CN": { title: "手摇八音盒", description: "对照参考谱打孔，摇动八音盒。也能静静修复十六张纸带，把收藏的图案变成谜题。" },
      "en": { title: "Hand-Crank Music Box", description: "Punch a roll and turn the crank, or restore 16 paper designs in silence and turn your own into puzzles." },
      "ja": { title: "手回しオルゴール", description: "見本に合わせて穴を開け、ハンドルを回そう。音のない紙工房では16枚の図案を直して、自作の絵をパズルに。" },
      "ko": { title: "손잡이 오르골", description: "악보를 보고 구멍을 뚫어 손잡이를 돌려 보세요. 조용한 종이 공방에서 도안 16개를 고치고 직접 만든 그림을 퍼즐로 바꿔 보세요." },
      "fr": { title: "Boîte à musique à manivelle", description: "Perforez la bande et tournez la manivelle. En silence, réparez 16 motifs et transformez vos dessins en énigmes." },
      "de": { title: "Die Kurbelspieluhr", description: "Stanze Löcher und drehe die Kurbel. Repariere in aller Ruhe 16 Papiermuster und verwandle eigene Bilder in Rätsel." },
      "es": { title: "Caja de música de manivela", description: "Perfora la tira y gira la manivela. Restaura 16 diseños en silencio y convierte los tuyos en rompecabezas." },
      "pt-BR": { title: "Caixinha de música de manivela", description: "Perfure a tira e gire a manivela. Restaure 16 desenhos em silêncio e transforme os seus em quebra-cabeças." }
    }
  },
  {
    order: 99,
    title: "九十九号邮局",
    description: "读信排邮路，穿过四个街区集齐 24 枚邮戳。每天还有三封新委托。",
    category: "解谜",
    searchAliases: ["精品升级", "焕新十七款", "Boopland Upgrades"],
    path: "./games/post-office-99/index.html",
    compositeScore: 92,
    cover: "./games/post-office-99/cover-art-v2.webp",
    color: "#fdf0d9",
    locales: {
      "zh-CN": { title: "九十九号邮局", description: "读信排邮路，穿过四个街区集齐 24 枚邮戳。每天还有三封新委托。" },
      "en": { title: "Post Office No. 99", description: "Follow clues through four districts, collect 24 stamps and tackle three fresh deliveries each day." },
      "ja": { title: "九十九番郵便局", description: "手紙を頼りに4つの街区を巡り、24枚の切手を集めよう。日替わりの配達も毎日3通。" },
      "ko": { title: "99번 우체국", description: "편지 속 단서로 네 동네를 돌며 우표 24장을 모으세요. 매일 새 편지 세 통도 기다려요." },
      "fr": { title: "Bureau de poste n° 99", description: "Suivez les indices dans quatre quartiers, collectionnez 24 timbres et livrez trois nouvelles lettres par jour." },
      "de": { title: "Postamt Nr. 99", description: "Folge den Hinweisen durch vier Viertel, sammle 24 Marken und stelle täglich drei neue Briefe zu." },
      "es": { title: "Oficina de Correos n.º 99", description: "Sigue las pistas por cuatro barrios, reúne 24 sellos y reparte tres cartas nuevas cada día." },
      "pt-BR": { title: "Agência Postal Nº 99", description: "Siga as pistas por quatro bairros, colecione 24 selos e entregue três novas cartas por dia." }
    }
  },
  {
    "title": "纸间接龙",
    "description": "将红黑纸牌归入同花基础堆，翻一张或三张，写完三页接龙手记。",
    "path": "./games/klondike/index.html",
    compositeScore: 87.5, // v1 基础分 89.5；传统牌棋偏好 -2。
    "cover": "./games/klondike/cover-art-v2.webp",
    "category": "棋牌",
    "color": "#fdf2e1",
    "locales": {
      "en": {
        "title": "Paper Klondike",
        "description": "Alternate red and black, build each suit from ace to king, and fill a three-page solitaire notebook."
      },
      "ja": {
        "title": "紙のソリティア",
        "description": "赤と黒を交互に並べ、同じマークをAからKへ。3ページのソリティアノートを完成させよう。"
      },
      "ko": {
        "title": "종이 솔리테어",
        "description": "빨강과 검정을 번갈아 놓고 같은 무늬를 A부터 K까지 모아 세 쪽 수첩을 완성하세요."
      },
      "fr": {
        "title": "Solitaire de papier",
        "description": "Alternez rouge et noir, rangez chaque couleur de l’as au roi et complétez trois pages de solitaire."
      },
      "de": {
        "title": "Papier-Solitär",
        "description": "Wechsle Rot und Schwarz ab, sammle jede Kartenfarbe vom Ass bis zum König und fülle drei Notizbuchseiten."
      },
      "es": {
        "title": "Solitario de papel",
        "description": "Alterna rojo y negro, reúne cada palo del as al rey y completa tres páginas de solitario."
      },
      "pt-BR": {
        "title": "Paciência de papel",
        "description": "Alterne vermelho e preto, reúna cada naipe do ás ao rei e complete três páginas de paciência."
      }
    },
    "order": 100
  },
  {
    "title": "空当接龙",
    "description": "借四个空当理顺明牌，在三局纸上挑战中完成接龙。支持种子、提示、撤销与续玩。",
    "path": "./games/freecell/index.html",
    compositeScore: 90.5, // v1 基础分 92.5；传统牌棋偏好 -2。
    "cover": "./games/freecell/cover-art-v2.webp",
    "category": "棋牌",
    "color": "#fef0d5",
    "locales": {
      "en": {
        "title": "FreeCell",
        "description": "Untangle face-up cards with four free cells. Three deals, seeded challenges, hints, undo and saved progress."
      },
      "ja": {
        "title": "フリーセル",
        "description": "4つの空きセルを使って札を整理。3局のノート、配札番号、ヒント、操作の取り消しと続きからのプレイに対応。"
      },
      "ko": {
        "title": "프리셀",
        "description": "네 개의 빈 셀로 카드를 정리하세요. 3판 도전, 시드, 힌트, 되돌리기와 이어하기를 제공합니다."
      },
      "fr": {
        "title": "FreeCell",
        "description": "Rangez les cartes avec quatre cellules libres. Trois parties, numéros de distribution, indices, annulation et sauvegarde."
      },
      "de": {
        "title": "FreeCell",
        "description": "Ordne offene Karten mit vier freien Zellen. Drei Partien, Spielnummern, Tipps, Zurücknehmen und gespeicherter Fortschritt."
      },
      "es": {
        "title": "Carta blanca",
        "description": "Ordena las cartas con cuatro celdas libres. Tres partidas, semillas, pistas, deshacer y progreso guardado."
      },
      "pt-BR": {
        "title": "FreeCell",
        "description": "Organize as cartas com quatro células livres. Três partidas, sementes, dicas, desfazer e progresso salvo."
      }
    },
    "order": 101
  },
  {
    "title": "叠牌寻对",
    "description": "在 24 种叠牌布局里找出自由对子，每天解一局，复盘看看哪一步打开了新牌。",
    searchAliases: ["精品焕新", "焕新四十五款", "Boopland Renewed 45"],
    "path": "./games/mahjong-solitaire/index.html",
    compositeScore: 91.5, // v1 基础分 93.5；传统牌棋偏好 -2。
    "cover": "./games/mahjong-solitaire/cover-art-v2.webp",
    "category": "棋牌",
    "color": "#fcf1de",
    "locales": {
      "en": {
        "title": "Paper Tile Pairs",
        "description": "Match free tiles in 24 layouts, try the daily deal and replay moves to see what opened up."
      },
      "ja": {
        "title": "重ね牌あわせ",
        "description": "24種の配置で取れるペアを探そう。毎日の一局や手順の振り返りも楽しめます。"
      },
      "ko": {
        "title": "겹겹이 짝 찾기",
        "description": "24가지 배치에서 열린 짝을 찾고 매일 새 판에 도전하세요. 복기로 어떤 패가 열렸는지 살펴보세요."
      },
      "fr": {
        "title": "Paires de papier",
        "description": "Associez les tuiles libres de 24 plateaux, relevez le défi du jour et revoyez vos coups."
      },
      "de": {
        "title": "Papierpaare",
        "description": "Finde freie Paare in 24 Mustern, löse das Tagesrätsel und sieh dir deine Züge noch einmal an."
      },
      "es": {
        "title": "Parejas de papel",
        "description": "Busca parejas libres en 24 diseños, resuelve el reto diario y repasa tus jugadas."
      },
      "pt-BR": {
        "title": "Pares de papel",
        "description": "Encontre pares livres em 24 formatos, jogue o desafio diário e reveja suas jogadas."
      }
    },
    "order": 102
  },
  {
    "title": "纸上象棋",
    "description": "在纸纹棋盘上与电脑过招，练习残局，完成三局挑战。",
    "path": "./games/xiangqi/index.html",
    compositeScore: 88.5, // v1 基础分 90.5；传统牌棋偏好 -2。
    "cover": "./games/xiangqi/cover-art-v2.webp",
    "category": "棋牌",
    "color": "#feefdb",
    "locales": {
      "en": {
        "title": "Paper Xiangqi",
        "description": "Challenge the computer on a paper board, solve endgames and play a three-game match."
      },
      "ja": {
        "title": "紙のシャンチー",
        "description": "紙の盤でコンピューターと対局。残局を練習し、3局チャレンジに挑もう。"
      },
      "ko": {
        "title": "종이 샹치",
        "description": "종이판에서 컴퓨터와 대국하고, 끝내기를 연습하며 3판 도전에 나서세요."
      },
      "fr": {
        "title": "Xiangqi sur papier",
        "description": "Affrontez l’ordinateur sur un plateau de papier, pratiquez les finales et relevez le défi en trois parties."
      },
      "de": {
        "title": "Papier-Xiangqi",
        "description": "Spiele auf Papier gegen den Computer, übe Endspiele und meistere drei Partien."
      },
      "es": {
        "title": "Xiangqi de papel",
        "description": "Juega contra la computadora en un tablero de papel, practica finales y supera tres partidas."
      },
      "pt-BR": {
        "title": "Xiangqi de papel",
        "description": "Enfrente o computador num tabuleiro de papel, pratique finais e complete três partidas."
      }
    },
    "order": 103
  },
  {
    "title": "纸上国际象棋",
    "description": "在手绘棋盘上与电脑对弈，轮换黑白完成三局棋会；两档难度，可悔棋与续玩。",
    "path": "./games/chess/index.html",
    compositeScore: 88.5, // v1 基础分 90.5；传统牌棋偏好 -2。
    "cover": "./games/chess/cover-art-v2.webp",
    "category": "棋牌",
    "color": "#fef4de",
    "locales": {
      "en": {
        "title": "Paper Chess",
        "description": "Play a three-game match against the computer on a hand-drawn board, with two levels, undo and autosave."
      },
      "ja": {
        "title": "紙のチェス",
        "description": "手描きの盤でコンピューターと3局対戦。白黒交代、2段階の強さ、待ったと自動保存に対応。"
      },
      "ko": {
        "title": "종이 체스",
        "description": "손그림 보드에서 컴퓨터와 색을 바꾸며 세 판을 즐기세요. 두 가지 난도, 무르기와 자동 저장을 지원합니다."
      },
      "fr": {
        "title": "Échecs sur papier",
        "description": "Trois parties contre l’ordinateur sur un échiquier dessiné, avec deux niveaux, annulation et sauvegarde automatique."
      },
      "de": {
        "title": "Papierschach",
        "description": "Drei Partien gegen den Computer auf einem gezeichneten Brett, mit zwei Stärken, Rücknahme und automatischem Speichern."
      },
      "es": {
        "title": "Ajedrez de papel",
        "description": "Juega tres partidas contra el ordenador en un tablero dibujado, con dos niveles, deshacer y guardado automático."
      },
      "pt-BR": {
        "title": "Xadrez de papel",
        "description": "Jogue três partidas contra o computador em um tabuleiro desenhado, com dois níveis, desfazer e salvamento automático."
      }
    },
    "order": 104
  },
  {
    "title": "纸上西洋跳棋",
    "description": "在铅笔棋盘上挑战三档 AI：强制跳吃、底线升王，用三局手记记下每一次进步。",
    "category": "棋牌",
    "path": "./games/checkers/index.html",
    compositeScore: 86.3, // v1 基础分 88.3；传统牌棋偏好 -2。
    "cover": "./games/checkers/cover-art-v2.webp",
    "color": "#fdefd9",
    "locales": {
      "en": {
        "title": "Paper Checkers",
        "description": "Challenge three AI levels on a penciled board. Compulsory jumps, crowning and a three-game notebook to chart your progress."
      },
      "ja": {
        "title": "紙のチェッカー",
        "description": "鉛筆描きの盤で 3 段階の AI に挑戦。必須の連続取りとキング昇格を楽しみ、3 局の手帳で成長を記録。"
      },
      "ko": {
        "title": "종이 체커",
        "description": "연필 체커판에서 세 단계 AI에 도전하세요. 의무 잡기와 킹 승격을 익히고 세 판 수첩에 성장을 기록해요."
      },
      "fr": {
        "title": "Dames sur papier",
        "description": "Défiez trois niveaux d’IA aux dames anglaises sur un damier crayonné : prises obligatoires, promotion et carnet de trois parties."
      },
      "de": {
        "title": "Dame auf Papier",
        "description": "Englische Dame gegen drei KI-Stufen auf einem gezeichneten Brett: Schlagpflicht, Umwandlung und drei Partien im Heft."
      },
      "es": {
        "title": "Damas de papel",
        "description": "Desafía tres niveles de IA a las damas inglesas: capturas obligatorias, coronación y tres partidas en un cuaderno dibujado a lápiz."
      },
      "pt-BR": {
        "title": "Damas de papel",
        "description": "Enfrente três níveis de IA nas damas inglesas: capturas obrigatórias, coroação e três partidas num caderno desenhado a lápis."
      }
    },
    "order": 105
  },
  {
    "title": "纸间双陆棋",
    "description": "掷骰、打吃、回家与收子，在纸上和铅笔对手展开五分赛。",
    "path": "./games/backgammon/index.html",
    compositeScore: 85.5, // v1 基础分 87.5；传统牌棋偏好 -2。
    "cover": "./games/backgammon/cover-art-v2.webp",
    "category": "棋牌",
    "color": "#fdedd4",
    "locales": {
      "en": {
        "title": "Paper Backgammon",
        "description": "Roll, hit, race home and bear off against Pencil in a match to five."
      },
      "ja": {
        "title": "紙のバックギャモン",
        "description": "サイコロを振り、ヒットし、駒をホームへ。えんぴつと5点先取の対局。"
      },
      "ko": {
        "title": "종이 백개먼",
        "description": "주사위를 굴려 잡고, 홈으로 돌아와 말을 반출하세요. 연필과 5점 매치를 즐겨요."
      },
      "fr": {
        "title": "Backgammon de papier",
        "description": "Lancez les dés, frappez et sortez vos pions face à Crayon, dans un match en cinq points."
      },
      "de": {
        "title": "Papier-Backgammon",
        "description": "Würfeln, schlagen, heimziehen und auswürfeln: Spiele gegen Bleistift bis fünf Punkte."
      },
      "es": {
        "title": "Backgammon de papel",
        "description": "Tira, captura, vuelve a casa y saca tus fichas contra Lápiz en un encuentro a cinco puntos."
      },
      "pt-BR": {
        "title": "Gamão de papel",
        "description": "Lance, capture, volte para casa e retire as peças contra Lápis em uma disputa até cinco."
      }
    },
    "order": 106
  },
  {
    "title": "播种棋",
    "description": "沿纸上小坑播下种子，巧用连走与捕获，挑战三档电脑和三局收获赛。",
    "path": "./games/mancala/index.html",
    compositeScore: 86.3, // v1 基础分 88.3；传统牌棋偏好 -2。
    "cover": "./games/mancala/cover-art-v2.webp",
    "category": "棋牌",
    "color": "#fcf0da",
    "locales": {
      "en": {
        "title": "Kalah",
        "description": "Sow seeds around a paper board, plan captures and extra turns, and challenge three computer levels in a three-round match."
      },
      "ja": {
        "title": "種まき棋",
        "description": "紙の盤に種をまき、捕獲と連続手を工夫。3段階の相手と3局マッチに挑戦。"
      },
      "ko": {
        "title": "씨앗 심기",
        "description": "종이 보드에 씨앗을 뿌리고 잡기와 추가 차례를 계획해 보세요. 세 가지 난이도와 3판 대결에 도전해요."
      },
      "fr": {
        "title": "Kalah",
        "description": "Semez sur un plateau de papier, combinez captures et tours supplémentaires, et affrontez trois niveaux en trois manches."
      },
      "de": {
        "title": "Kalah",
        "description": "Säe auf einem Papierbrett, plane Fang- und Zusatzzüge und spiele drei Runden gegen drei Computerstärken."
      },
      "es": {
        "title": "Kalah",
        "description": "Siembra en un tablero de papel, combina capturas y turnos extra y desafía tres niveles del ordenador en tres rondas."
      },
      "pt-BR": {
        "title": "Kalah",
        "description": "Semeie num tabuleiro de papel, combine capturas e turnos extras e desafie três níveis do computador em três rodadas."
      }
    },
    "order": 107
  },
  {
    "title": "铅笔数和",
    "description": "用 1–9 接通横纵数和，翻开 24 页铅笔题册，慢慢解出交叉的线索。",
    "path": "./games/pencil-kakuro/index.html",
    compositeScore: 87,
    "cover": "./games/pencil-kakuro/cover-art-v2.webp",
    "category": "益智",
    "color": "#fdeed6",
    "locales": {
      "en": {
        "title": "Pencil Kakuro",
        "description": "Connect crossing sums with 1–9 and work through 24 quiet pages of pencil puzzles."
      },
      "ja": {
        "title": "えんぴつカックロ",
        "description": "1–9で縦横の合計をつなぐ、24ページのえんぴつ問題帳。交差する手がかりをゆっくり解こう。"
      },
      "ko": {
        "title": "연필 카쿠로",
        "description": "1–9로 가로세로 합을 맞추고, 24쪽 연필 문제집에서 교차하는 단서를 풀어 보세요."
      },
      "fr": {
        "title": "Kakuro au crayon",
        "description": "Reliez les sommes croisées avec les chiffres de 1 à 9 dans un carnet de 24 grilles au crayon."
      },
      "de": {
        "title": "Bleistift-Kakuro",
        "description": "Verbinde kreuzende Summen mit den Zahlen 1–9 und löse 24 ruhige Seiten voller Bleistifträtsel."
      },
      "es": {
        "title": "Kakuro a lápiz",
        "description": "Une sumas cruzadas con números del 1 al 9 en un tranquilo cuaderno de 24 puzles a lápiz."
      },
      "pt-BR": {
        "title": "Kakuro a lápis",
        "description": "Ligue somas cruzadas com números de 1 a 9 num tranquilo caderno com 24 desafios a lápis."
      }
    },
    "order": 108
  },
  {
    "title": "小岛连桥",
    "description": "数清岛上的数字，画出不交叉的单桥与双桥，让二十四片群岛相连。",
    "path": "./games/pencil-bridges/index.html",
    compositeScore: 87,
    "cover": "./games/pencil-bridges/cover-art-v2.webp",
    "category": "益智",
    "color": "#fdefd9",
    "locales": {
      "en": {
        "title": "Island Bridges",
        "description": "Follow the island numbers, draw single and double bridges without crossings, and connect 24 archipelagos."
      },
      "ja": {
        "title": "小島の橋",
        "description": "島の数字に合わせて1本・2本の橋をかけ、交差させずに24の群島をつなごう。"
      },
      "ko": {
        "title": "작은 섬 다리",
        "description": "섬의 숫자에 맞춰 다리를 하나 또는 두 개 놓고, 교차 없이 24개의 군도를 연결하세요."
      },
      "fr": {
        "title": "Ponts des îles",
        "description": "Suivez les chiffres, tracez des ponts simples ou doubles sans croisement et reliez 24 archipels."
      },
      "de": {
        "title": "Inselbrücken",
        "description": "Folge den Inselzahlen, zeichne einfache und doppelte Brücken ohne Kreuzungen und verbinde 24 Inselgruppen."
      },
      "es": {
        "title": "Puentes de islas",
        "description": "Sigue los números, dibuja puentes simples y dobles sin cruces y conecta 24 archipiélagos."
      },
      "pt-BR": {
        "title": "Pontes das ilhas",
        "description": "Siga os números, desenhe pontes simples e duplas sem cruzamentos e conecte 24 arquipélagos."
      }
    },
    "order": 109
  },
  {
    "title": "灯影方格",
    "description": "把纸灯放进方格，照亮每一片夜色。24 道原创灯光谜题，慢慢推敲，随时续玩。",
    "path": "./games/akari-lanterns/index.html",
    compositeScore: 87.8,
    "cover": "./games/akari-lanterns/cover-art-v2.webp",
    "category": "益智",
    "color": "#fcf0db",
    "locales": {
      "en": {
        "title": "Lantern Squares",
        "description": "Place paper lanterns and light every square. Explore 24 original light puzzles, with notes, hints and saved progress."
      },
      "ja": {
        "title": "灯りのマス目",
        "description": "紙の灯りを置いて、すべての白マスを照らそう。全24問のオリジナルパズル。メモとヒントを使って、いつでも続きから。"
      },
      "ko": {
        "title": "등불 격자",
        "description": "종이 등불을 놓아 모든 흰 칸을 밝혀요. 24개의 창작 퍼즐을 메모와 힌트로 풀고, 언제든 이어 하세요."
      },
      "fr": {
        "title": "Cases lumineuses",
        "description": "Posez des lanternes de papier pour éclairer chaque case. 24 grilles originales, avec notes, indices et sauvegarde."
      },
      "de": {
        "title": "Laternenraster",
        "description": "Setze Papierlaternen und erhelle jedes Feld. 24 eigene Lichträtsel mit Notizen, Tipps und gespeichertem Fortschritt."
      },
      "es": {
        "title": "Cuadrícula de faroles",
        "description": "Coloca faroles de papel e ilumina cada casilla. 24 puzles originales con notas, pistas y progreso guardado."
      },
      "pt-BR": {
        "title": "Grade de lanternas",
        "description": "Coloque lanternas de papel e ilumine cada casa. 24 desafios originais com notas, dicas e progresso salvo."
      }
    },
    "order": 110
  },
  {
    "title": "不等号谜题",
    "description": "填好每行每列，顺着不等号找出唯一答案。四册纸上手记，24 道渐进谜题。",
    "path": "./games/pencil-futoshiki/index.html",
    compositeScore: 87,
    "cover": "./games/pencil-futoshiki/cover-art-v2.webp",
    "category": "益智",
    "color": "#fdeeda",
    "locales": {
      "en": {
        "title": "Futoshiki",
        "description": "Fill every row and column while following the inequalities. Four paper notebooks, 24 progressive puzzles."
      },
      "ja": {
        "title": "不等号パズル",
        "description": "行と列に数字を入れ、不等号から唯一の答えを見つけよう。4冊のノートに24問のパズル。"
      },
      "ko": {
        "title": "부등호 퍼즐",
        "description": "행과 열을 채우고 부등호를 따라 유일한 답을 찾으세요. 네 권의 종이 노트에 담긴 24개 퍼즐."
      },
      "fr": {
        "title": "Futoshiki",
        "description": "Remplissez chaque ligne et colonne en respectant les inégalités. Quatre carnets de papier, 24 défis progressifs."
      },
      "de": {
        "title": "Futoshiki",
        "description": "Fülle jede Zeile und Spalte und beachte die Ungleichungen. Vier Papierhefte mit 24 zunehmend kniffligen Rätseln."
      },
      "es": {
        "title": "Futoshiki",
        "description": "Completa filas y columnas siguiendo las desigualdades. Cuatro cuadernos de papel y 24 retos progresivos."
      },
      "pt-BR": {
        "title": "Futoshiki",
        "description": "Preencha linhas e colunas respeitando as desigualdades. Quatro cadernos de papel com 24 desafios progressivos."
      }
    },
    "order": 111
  },
  {
    "title": "楼影花园",
    "description": "沿四面线索种下高楼，在 24 座光影花园里解开摩天楼数谜。",
    "category": "益智",
    "path": "./games/skyscraper-garden/index.html",
    compositeScore: 87,
    "cover": "./games/skyscraper-garden/cover-art-v2.webp",
    "color": "#fcf0dd",
    "locales": {
      "en": {
        "title": "Skyscraper Garden",
        "description": "Follow the skyline clues and grow towers through 24 Skyscrapers puzzles."
      },
      "ja": {
        "title": "ビル影の庭",
        "description": "四方の手がかりからビルを並べ、24 の光と影の庭を完成させよう。"
      },
      "ko": {
        "title": "빌딩 그림자 정원",
        "description": "사방의 단서에 맞춰 빌딩을 심고 24개의 스카이스크레이퍼 퍼즐을 완성하세요."
      },
      "fr": {
        "title": "Jardin des tours",
        "description": "Suivez les indices des quatre côtés et cultivez 24 jardins de gratte-ciel."
      },
      "de": {
        "title": "Turmgarten",
        "description": "Folge den Randhinweisen und gestalte 24 Gärten voller Wolkenkratzer-Rätsel."
      },
      "es": {
        "title": "Jardín de torres",
        "description": "Sigue las pistas de los bordes y cultiva 24 jardines de puzles de rascacielos."
      },
      "pt-BR": {
        "title": "Jardim de torres",
        "description": "Siga as pistas das bordas e cultive 24 jardins de quebra-cabeças de arranha-céus."
      }
    },
    "order": 112
  },
  {
    "title": "林间帐篷",
    "description": "一棵树，一顶帐篷。用行列线索走过 24 片林地，享受安静的逻辑露营。",
    "path": "./games/tent-camp/index.html",
    compositeScore: 87,
    "cover": "./games/tent-camp/cover-art-v2.webp",
    "category": "益智",
    "color": "#fdeed8",
    "locales": {
      "en": {
        "title": "Woodland Tents",
        "description": "One tree, one tent. Follow row and column clues through 24 clearings of quiet logic."
      },
      "ja": {
        "title": "森のテント",
        "description": "木にひとつ、テントをひとつ。行と列のヒントを頼りに、24 の広場で静かな論理パズルを。"
      },
      "ko": {
        "title": "숲속 텐트",
        "description": "나무 하나에 텐트 하나. 행과 열의 단서로 24개 공터를 완성하는 고요한 논리 퍼즐."
      },
      "fr": {
        "title": "Tentes en forêt",
        "description": "Un arbre, une tente. Suivez les indices des lignes et colonnes dans 24 clairières paisibles."
      },
      "de": {
        "title": "Waldzelte",
        "description": "Ein Baum, ein Zelt. Löse mit Reihen- und Spaltenhinweisen 24 ruhige Waldlichtungen."
      },
      "es": {
        "title": "Tiendas del bosque",
        "description": "Un árbol, una tienda. Sigue las pistas de filas y columnas por 24 claros de lógica tranquila."
      },
      "pt-BR": {
        "title": "Barracas na floresta",
        "description": "Uma árvore, uma barraca. Siga as pistas de linhas e colunas por 24 clareiras de lógica tranquila."
      }
    },
    "order": 113
  },
  {
    "title": "口袋停车场",
    "description": "沿车身方向挪动车辆，解开 99 个停车场，给目标小车让出一条路。",
    "category": "解谜",
    "path": "./games/pocket-traffic/index.html",
    lobbyRank: 1,
    compositeScore: 96.3,
    "cover": "./games/pocket-traffic/cover-featured.webp",
    "color": "#fdf1dc",
    "locales": {
      "en": {
        "title": "Pocket Traffic",
        "description": "Slide cars along their lanes and clear a path to the exit in 99 parking puzzles."
      },
      "ja": {
        "title": "ポケット駐車場",
        "description": "車を前後に動かして出口までの道を開こう。99の駐車場パズルに挑戦。"
      },
      "ko": {
        "title": "포켓 주차장",
        "description": "차량을 길이 방향으로 움직여 출구를 열어 보세요. 99개의 주차 퍼즐이 기다려요."
      },
      "fr": {
        "title": "Parking de poche",
        "description": "Faites glisser les voitures pour dégager la sortie dans 99 petits parkings à résoudre."
      },
      "de": {
        "title": "Taschenparkplatz",
        "description": "Verschiebe die Autos in ihrer Fahrtrichtung und mache in 99 Parkrätseln den Weg frei."
      },
      "es": {
        "title": "Aparcamiento de bolsillo",
        "description": "Desliza los coches en su dirección y despeja la salida en 99 rompecabezas de aparcamiento."
      },
      "pt-BR": {
        "title": "Estacionamento de bolso",
        "description": "Deslize os carros no sentido do comprimento e libere a saída em 99 quebra-cabeças."
      }
    },
    "order": 114
  },
  {
    "title": "翻滚石块",
    "description": "翻过纸上石桥，躺着过薄板，按下开关，在24道空间谜题中直立落穴。",
    "path": "./games/rolling-block/index.html",
    compositeScore: 86.3,
    "cover": "./games/rolling-block/cover-art-v2.webp",
    "category": "解谜",
    "color": "#fcecd3",
    "locales": {
      "en": {
        "title": "Rolling Block",
        "description": "Roll across paper bridges, lie flat on fragile tiles, and stand in the goal through 24 spatial puzzles."
      },
      "ja": {
        "title": "ころがる石",
        "description": "紙の上の石橋を転がり、薄い床やスイッチを越えて丸穴へ。24の空間パズル。"
      },
      "ko": {
        "title": "구르는 돌",
        "description": "종이 위 돌다리와 얇은 바닥, 스위치를 지나 구멍에 똑바로 서는 24개의 공간 퍼즐."
      },
      "fr": {
        "title": "Bloc en balade",
        "description": "Roulez sur des ponts de papier, franchissez les cases fragiles et entrez debout dans le trou : 24 casse-têtes."
      },
      "de": {
        "title": "Rollender Stein",
        "description": "Rolle über Papierbrücken und dünne Felder, schalte Wege frei und lande aufrecht im Ziel. 24 Raumrätsel."
      },
      "es": {
        "title": "Bloque rodante",
        "description": "Cruza puentes de papel y casillas frágiles, activa interruptores y entra de pie en el agujero: 24 puzles."
      },
      "pt-BR": {
        "title": "Bloco rolante",
        "description": "Role por pontes de papel e pisos frágeis, acione interruptores e entre em pé no buraco em 24 desafios."
      }
    },
    "order": 115
  },
  {
    "title": "管线工坊",
    "description": "旋转纸上管件，接通中心与每个终端；五种尺寸、99 张图纸等你修通。",
    "path": "./games/pipe-workshop/index.html",
    lobbyRank: 2,
    compositeScore: 95.0,
    "cover": "./games/pipe-workshop/cover-featured.webp",
    "category": "益智",
    "color": "#fdf1dc",
    "locales": {
      "en": {
        "title": "Pipe Workshop",
        "description": "Turn paper pipes to connect every terminal to the source. Solve 99 blueprints across five board sizes."
      },
      "ja": {
        "title": "パイプ工房",
        "description": "紙の上のパイプを回して、水源とすべての端末をつなごう。5サイズ、99枚の図面に挑戦。"
      },
      "ko": {
        "title": "파이프 공방",
        "description": "종이 위 파이프를 돌려 수원과 모든 말단을 연결하세요. 다섯 크기의 도면 99개에 도전하세요."
      },
      "fr": {
        "title": "Atelier de tuyaux",
        "description": "Tournez les tuyaux dessinés pour relier chaque extrémité à la source. 99 plans, cinq tailles de grille."
      },
      "de": {
        "title": "Rohrwerkstatt",
        "description": "Drehe gezeichnete Rohre und verbinde alle Endpunkte mit der Quelle. 99 Baupläne in fünf Größen."
      },
      "es": {
        "title": "Taller de tuberías",
        "description": "Gira las tuberías de papel para unir cada terminal a la fuente. 99 planos en cinco tamaños."
      },
      "pt-BR": {
        "title": "Oficina de Canos",
        "description": "Gire os canos de papel para ligar cada terminal à fonte. 99 plantas em cinco tamanhos de tabuleiro."
      }
    },
    "order": 116
  },
  {
    "title": "多米诺数阵",
    "description": "把数字矩阵圈成骨牌，每种点数组合恰好一次。24 个唯一解关卡，写满一册铅笔推理。",
    "path": "./games/domino-tiling/index.html",
    compositeScore: 86.3,
    "cover": "./games/domino-tiling/cover-art-v2.webp",
    "category": "益智",
    "color": "#fdeccd",
    "locales": {
      "en": {
        "title": "Domino Notebook",
        "description": "Divide a number grid into dominoes, using every combination exactly once. Explore 24 uniquely solvable pencil puzzles."
      },
      "ja": {
        "title": "ドミノ数のノート",
        "description": "数字のマスをドミノに分け、すべての組み合わせを一度ずつ使おう。答えが一つに決まる24問の鉛筆パズル。"
      },
      "ko": {
        "title": "도미노 숫자 노트",
        "description": "숫자 격자를 도미노로 나누고 각 조합을 한 번씩 사용하세요. 정답이 하나인 24개의 연필 퍼즐을 즐겨 보세요."
      },
      "fr": {
        "title": "Carnet de dominos",
        "description": "Partagez la grille en dominos et utilisez chaque combinaison une seule fois. Découvrez 24 énigmes au crayon à solution unique."
      },
      "de": {
        "title": "Domino-Zahlenfeld",
        "description": "Teile das Zahlenfeld in Dominos und nutze jede Kombination genau einmal. Entdecke 24 Bleistifträtsel mit eindeutiger Lösung."
      },
      "es": {
        "title": "Cuaderno de dominós",
        "description": "Divide la cuadrícula en dominós y usa cada combinación una sola vez. Explora 24 puzles a lápiz con solución única."
      },
      "pt-BR": {
        "title": "Caderno de dominós",
        "description": "Divida a grade em dominós e use cada combinação uma única vez. Explore 24 desafios a lápis com solução única."
      }
    },
    "order": 117
  },
  {
    "title": "铅笔打砖块",
    "description": "移动铅笔挡板接住小球，收集多球与加长道具，挑战 24 页逐渐加难的砖阵。",
    "path": "./games/brick-breaker/index.html",
    compositeScore: 90.0,
    "cover": "./games/brick-breaker/cover-art-v2.webp",
    "category": "动作",
    "color": "#fef4e0",
    "locales": {
      "en": {
        "title": "Pencil Breaker",
        "description": "Catch the ball with a pencil paddle, collect multiball and wide-paddle bonuses, and clear 24 increasingly tricky pages."
      },
      "ja": {
        "title": "えんぴつブロック崩し",
        "description": "えんぴつのパドルでボールを受け止め、拡大やマルチボールを集めて、全24ページのブロックを崩そう。"
      },
      "ko": {
        "title": "연필 벽돌깨기",
        "description": "연필 패들로 공을 받고 멀티볼과 긴 패들 아이템을 모아, 점점 어려워지는 24페이지에 도전하세요."
      },
      "fr": {
        "title": "Casse-briques au crayon",
        "description": "Rattrapez la balle avec un crayon, attrapez les bonus de raquette et de balles, et terminez 24 pages de plus en plus difficiles."
      },
      "de": {
        "title": "Bleistift-Breaker",
        "description": "Fange den Ball mit dem Bleistift, sammle breite Schläger und zusätzliche Bälle und schaffe 24 immer kniffligere Seiten."
      },
      "es": {
        "title": "Rompebloques a lápiz",
        "description": "Atrapa la pelota con un lápiz, recoge bonos de pala y varias pelotas y supera 24 páginas cada vez más difíciles."
      },
      "pt-BR": {
        "title": "Quebra-blocos a lápis",
        "description": "Rebata com um lápis, pegue bônus de raquete e várias bolas e vença 24 páginas cada vez mais difíceis."
      }
    },
    "order": 119
  },
  {
    "title": "豆豆迷宫",
    "description": "穿过铅笔迷宫，收集豆子、反追涂鸦，走完十二页冒险。",
    "path": "./games/maze-muncher/index.html",
    compositeScore: 90.5,
    "cover": "./games/maze-muncher/cover-art-v2.webp",
    "category": "动作",
    "color": "#fff2dd",
    "locales": {
      "en": {
        "title": "Bean Maze",
        "description": "Gather beans, turn the chase on doodle rivals, and explore twelve pages of pencil mazes."
      },
      "ja": {
        "title": "おまめ迷路",
        "description": "えんぴつの迷路で豆を集め、落書きに反撃。全12ページの冒険へ。"
      },
      "ko": {
        "title": "콩콩 미로",
        "description": "연필 미로에서 콩을 모으고 낙서 친구에게 반격하며 열두 페이지의 모험을 떠나요."
      },
      "fr": {
        "title": "Le labyrinthe des haricots",
        "description": "Récoltez les haricots, poursuivez les gribouillis et explorez douze pages de labyrinthes au crayon."
      },
      "de": {
        "title": "Bohnenlabyrinth",
        "description": "Sammle Bohnen, drehe die Jagd auf Kritzelfiguren um und erkunde zwölf Seiten voller Bleistiftlabyrinthe."
      },
      "es": {
        "title": "Laberinto de frijoles",
        "description": "Recoge frijoles, persigue a los garabatos y explora doce páginas de laberintos a lápiz."
      },
      "pt-BR": {
        "title": "Labirinto de Feijões",
        "description": "Recolha feijões, vire o jogo contra os rabiscos e explore doze páginas de labirintos a lápis."
      }
    },
    "order": 120
  },
  {
    "title": "星屑巡航",
    "description": "驾驶惯性飞船穿越纸上星海，击碎分裂陨石、躲避飞碟，完成十二波战役或挑战无尽巡航。",
    "path": "./games/asteroid-patrol/index.html",
    compositeScore: 86.8,
    "cover": "./games/asteroid-patrol/cover-art-v2.webp",
    "category": "动作",
    "color": "#fdf1dc",
    "locales": {
      "en": {
        "title": "Stardust Patrol",
        "description": "Pilot an inertial ship through a paper galaxy. Split asteroids, evade saucers, and clear a twelve-wave campaign or patrol endlessly."
      },
      "ja": {
        "title": "星くずパトロール",
        "description": "慣性で動く宇宙船で紙の銀河へ。分裂する小惑星を砕き、円盤を避け、全12ウェーブの旅やエンドレス巡航に挑戦。"
      },
      "ko": {
        "title": "별가루 순찰",
        "description": "관성 우주선으로 종이 은하를 항해하세요. 갈라지는 소행성과 비행접시를 상대하며 12웨이브 캠페인이나 무한 순찰에 도전하세요."
      },
      "fr": {
        "title": "Patrouille stellaire",
        "description": "Pilotez un vaisseau à inertie dans une galaxie de papier. Brisez les astéroïdes, évitez les soucoupes et parcourez douze vagues ou un mode sans fin."
      },
      "de": {
        "title": "Sternenstaub-Patrouille",
        "description": "Steuere dein träges Schiff durch eine Papiergalaxie. Zerteile Asteroiden, weiche Ufos aus und meistere zwölf Wellen oder fliege endlos weiter."
      },
      "es": {
        "title": "Patrulla estelar",
        "description": "Pilota una nave con inercia por una galaxia de papel. Divide asteroides, esquiva platillos y supera doce oleadas o patrulla sin fin."
      },
      "pt-BR": {
        "title": "Patrulha estelar",
        "description": "Pilote uma nave com inércia por uma galáxia de papel. Quebre asteroides, desvie dos discos voadores e vença doze ondas ou patrulhe sem fim."
      }
    },
    "order": 121
  },
  {
    "title": "梯间寻宝",
    "description": "攀梯渡杆，挖洞绕开守卫，在二十座纸上遗迹中收齐宝物、登上出口。",
    "path": "./games/ladder-rescue/index.html",
    compositeScore: 86.3,
    "cover": "./games/ladder-rescue/cover-art-v2.webp",
    "category": "动作",
    "color": "#fdeed6",
    "locales": {
      "en": {
        "title": "Ladder & Loot",
        "description": "Climb, cross bars and dig past guards. Gather every treasure and reach the exit in twenty paper ruins."
      },
      "ja": {
        "title": "はしごの宝さがし",
        "description": "はしごと横棒を渡り、穴で番人をかわそう。二十の紙の遺跡で宝を集めて出口へ。"
      },
      "ko": {
        "title": "사다리 보물찾기",
        "description": "사다리와 가로봉을 건너고 함정으로 경비병을 피하세요. 스무 곳의 종이 유적에서 보물을 모아 출구로 향해요."
      },
      "fr": {
        "title": "Échelles et trésors",
        "description": "Grimpez, traversez les barres et piégez les gardes. Rassemblez les trésors de vingt ruines de papier pour atteindre la sortie."
      },
      "de": {
        "title": "Leitern & Schätze",
        "description": "Klettere, überquere Stangen und grabe Fallen für Wächter. Sammle alle Schätze in zwanzig Papierruinen und erreiche den Ausgang."
      },
      "es": {
        "title": "Escaleras y tesoros",
        "description": "Sube, cruza barras y cava trampas para esquivar guardias. Recoge todos los tesoros de veinte ruinas de papel y llega a la salida."
      },
      "pt-BR": {
        "title": "Escadas e tesouros",
        "description": "Suba, atravesse barras e cave armadilhas para evitar guardas. Reúna os tesouros de vinte ruínas de papel e alcance a saída."
      }
    },
    "order": 122
  },
  {
    "title": "圈地小画家",
    "description": "绕开游走墨团，画线圈出纸上花园。挑战十二页渐进画册，随时暂停续画。",
    "path": "./games/ink-territory/index.html",
    compositeScore: 86.3,
    "cover": "./games/ink-territory/cover-art-v2.webp",
    "category": "动作",
    "color": "#fdedd2",
    "locales": {
      "en": {
        "title": "Little Land Painter",
        "description": "Draw around roaming ink blots to claim a paper garden. Twelve progressive pages, with pause and resume."
      },
      "ja": {
        "title": "小さな陣取り画家",
        "description": "動くインクをよけて線を閉じ、紙の庭に色を塗ろう。全12ページ、いつでも中断と再開。"
      },
      "ko": {
        "title": "꼬마 땅따먹기 화가",
        "description": "움직이는 잉크를 피해 선을 닫고 종이 정원을 색칠하세요. 12페이지에 도전하고 언제든 이어 할 수 있어요."
      },
      "fr": {
        "title": "Petit peintre de territoires",
        "description": "Contournez les taches d’encre pour colorier un jardin de papier. Douze pages progressives, avec pause et reprise."
      },
      "de": {
        "title": "Kleiner Flächenmaler",
        "description": "Ziehe Linien um wandernde Tintenkleckse und male einen Papiergarten aus. Zwölf Seiten, jederzeit pausierbar."
      },
      "es": {
        "title": "Pequeño pintor de territorios",
        "description": "Rodea las manchas de tinta y conquista un jardín de papel. Doce páginas progresivas para pausar y continuar."
      },
      "pt-BR": {
        "title": "Pequeno pintor de territórios",
        "description": "Contorne manchas de tinta e pinte um jardim de papel. Doze páginas progressivas para pausar e continuar."
      }
    },
    "order": 123
  },
  {
    "title": "泡泡果园",
    "description": "瞄准、反弹、三连采收，让悬空果泡成串落下。漫游四季 24 关，或挑战无尽果园。",
    "path": "./games/bubble-orchard/index.html",
    compositeScore: 91.3,
    "cover": "./games/bubble-orchard/cover-art-v2.webp",
    "category": "休闲",
    "color": "#fdefd9",
    "locales": {
      "en": {
        "title": "Bubble Orchard",
        "description": "Aim, bounce and match three to harvest falling fruit. Explore 24 seasonal levels or an endless orchard."
      },
      "ja": {
        "title": "バブル果樹園",
        "description": "狙って反射、同色を三つつなげて房ごと収穫。四季の全24面とエンドレス果樹園を楽しもう。"
      },
      "ko": {
        "title": "방울 과수원",
        "description": "조준하고 반사해 같은 색 셋을 연결하고 과일을 떨어뜨리세요. 사계절 24단계와 끝없는 과수원이 기다립니다."
      },
      "fr": {
        "title": "Le verger à bulles",
        "description": "Visez, faites rebondir et reliez trois fruits pour récolter les grappes. Découvrez 24 niveaux saisonniers ou le verger infini."
      },
      "de": {
        "title": "Blasenobstgarten",
        "description": "Ziele, nutze Abpraller und verbinde drei Früchte für die Ernte. Spiele 24 Jahreszeiten-Level oder den Endlosgarten."
      },
      "es": {
        "title": "Huerto de burbujas",
        "description": "Apunta, rebota y une tres frutas para cosechar racimos. Recorre 24 niveles de las estaciones o el huerto infinito."
      },
      "pt-BR": {
        "title": "Pomar de bolhas",
        "description": "Mire, use ricochetes e junte três frutas para colher cachos. Explore 24 níveis das estações ou o pomar infinito."
      }
    },
    "order": 124
  },
  {
    "title": "纸城地牢",
    "description": "提灯深入十五层纸城，在预告攻击间闪避，用装备、药剂与营火战胜折纸之王。",
    "path": "./games/dungeon-expedition/index.html",
    compositeScore: 89.3,
    "cover": "./games/dungeon-expedition/cover-art-v2.webp",
    "category": "策略",
    "color": "#fdf1dc",
    "locales": {
      "en": {
        "title": "Paper City Dungeon",
        "description": "Explore fifteen paper floors, read enemy attacks, and use gear, potions and campfires to defeat the Origami King."
      },
      "ja": {
        "title": "紙の街の迷宮",
        "description": "十五階の紙の街を探索。攻撃の予告を読み、装備と薬と焚き火で折り紙の王に挑もう。"
      },
      "ko": {
        "title": "종이 도시 던전",
        "description": "15층 종이 도시를 탐험하고 공격 예고를 읽어 장비, 물약, 모닥불로 종이접기 왕을 물리치세요."
      },
      "fr": {
        "title": "Le Donjon de papier",
        "description": "Explorez quinze étages, anticipez les attaques et utilisez armes, potions et feux de camp pour vaincre le Roi Origami."
      },
      "de": {
        "title": "Papierstadt-Verlies",
        "description": "Erkunde fünfzehn Papierebenen, erkenne Angriffe und besiege den Origami-König mit Ausrüstung, Tränken und Lagerfeuern."
      },
      "es": {
        "title": "Mazmorra de papel",
        "description": "Explora quince pisos, anticipa ataques y usa equipo, pociones y hogueras para vencer al Rey Origami."
      },
      "pt-BR": {
        "title": "Masmorra de papel",
        "description": "Explore quinze andares, antecipe ataques e use equipamentos, poções e fogueiras para derrotar o Rei Origami."
      }
    },
    "order": 125
  },
  {
    "title": "商队远行",
    "description": "穿行六城低买高卖，规划商路、交付订单，把一辆小车经营成远行商队。",
    "path": "./games/caravan-trader/index.html",
    lobbyRank: 9,
    compositeScore: 90,
    "cover": "./games/caravan-trader/cover-featured.webp",
    "category": "策略",
    "color": "#fdf1dc",
    "locales": {
      "en": {
        "title": "Caravan Trader",
        "description": "Trade between six cities, plan routes and fulfill orders as your small wagon grows into a thriving caravan."
      },
      "ja": {
        "title": "隊商の旅路",
        "description": "六つの都市で売買し、街道を選び、依頼を届けて、小さな荷車を立派な隊商に育てよう。"
      },
      "ko": {
        "title": "대상단의 여정",
        "description": "여섯 도시를 오가며 교역로를 계획하고 주문을 납품해 작은 수레를 번영하는 상단으로 키우세요."
      },
      "fr": {
        "title": "La route des caravanes",
        "description": "Commercez entre six cités, planifiez vos routes et livrez des commandes pour faire prospérer votre caravane."
      },
      "de": {
        "title": "Karawanenhandel",
        "description": "Handle zwischen sechs Städten, plane Routen und erfülle Aufträge, bis aus einem kleinen Wagen eine erfolgreiche Karawane wird."
      },
      "es": {
        "title": "La ruta de las caravanas",
        "description": "Comercia entre seis ciudades, planea rutas y entrega encargos para convertir tu pequeño carro en una próspera caravana."
      },
      "pt-BR": {
        "title": "A rota das caravanas",
        "description": "Negocie entre seis cidades, planeje rotas e entregue encomendas para transformar sua carroça em uma caravana próspera."
      }
    },
    "order": 126
  },
  {
    "title": "袖珍文明",
    "description": "在纸上岛屿探索、建城与研发，80 回合竞逐星图或五城联盟。",
    "path": "./games/pocket-civilization/index.html",
    lobbyRank: 5,
    compositeScore: 91.5,
    "category": "策略",
    "color": "#fcf0d9",
    "cover": "./games/pocket-civilization/cover-featured.webp",
    "locales": {
      "en": {
        "title": "Pocket Civilization",
        "description": "Explore, settle and research on a paper island. Complete a Star Atlas or a five-city union in 80 turns."
      },
      "ja": {
        "title": "ポケット文明",
        "description": "紙の島を探索し、都市と技術を育てよう。80ターン以内に星図計画か五都市連盟を完成。"
      },
      "ko": {
        "title": "주머니 문명",
        "description": "종이 섬에서 탐험하고 도시와 기술을 키우세요. 80턴 안에 별 지도나 5개 도시 연합을 완성하세요."
      },
      "fr": {
        "title": "Civilisation de poche",
        "description": "Explorez une île de papier, fondez des villes et visez l’Atlas stellaire ou une union de cinq villes en 80 tours."
      },
      "de": {
        "title": "Taschenzivilisation",
        "description": "Erkunde eine Papierinsel, gründe Städte und vollende in 80 Zügen einen Sternenatlas oder einen Fünfstädtebund."
      },
      "es": {
        "title": "Civilización de bolsillo",
        "description": "Explora una isla de papel, funda ciudades y logra un Atlas estelar o una unión de cinco ciudades en 80 turnos."
      },
      "pt-BR": {
        "title": "Civilização de bolso",
        "description": "Explore uma ilha de papel, funde cidades e conclua um Atlas estelar ou uma união de cinco cidades em 80 turnos."
      }
    },
    "order": 127
  },
  {
    "title": "方格战记",
    "description": "在纸上指挥步兵、装甲与炮兵，巧用地形、补给和占点，征服十二场回合制战役。",
    "path": "./games/siege-tactics/index.html",
    compositeScore: 88,
    "cover": "./games/siege-tactics/cover-art-v2.webp",
    "category": "策略",
    "color": "#fef3e2",
    "locales": {
      "en": {
        "title": "Gridfield Tactics",
        "description": "Command infantry, armor and artillery across twelve paper battlefields. Master terrain, supplies and outposts in turn-based combat."
      },
      "ja": {
        "title": "方眼の戦記",
        "description": "歩兵・装甲・砲兵を指揮し、地形と補給、拠点占領を活用して十二の紙上戦役に挑もう。"
      },
      "ko": {
        "title": "격자 전기",
        "description": "보병, 기갑, 포병을 지휘하세요. 지형과 보급, 거점 점령을 활용하는 열두 번의 종이 위 턴제 전투입니다."
      },
      "fr": {
        "title": "Tactiques quadrillées",
        "description": "Commandez infanterie, blindés et artillerie dans douze batailles sur papier. Maîtrisez terrain, ravitaillement et avant-postes au tour par tour."
      },
      "de": {
        "title": "Karofeld-Taktik",
        "description": "Führe Infanterie, Panzer und Artillerie durch zwölf Papier-Schlachtfelder. Nutze Gelände, Versorgung und Außenposten im Rundenkampf."
      },
      "es": {
        "title": "Tácticas de cuadrícula",
        "description": "Dirige infantería, blindados y artillería en doce batallas de papel. Domina el terreno, los suministros y los puestos por turnos."
      },
      "pt-BR": {
        "title": "Táticas no Quadriculado",
        "description": "Comande infantaria, blindados e artilharia em doze batalhas de papel. Domine terreno, suprimentos e postos no combate por turnos."
      }
    },
    "order": 128
  },
  {
    "title": "角隅拼棋",
    "description": "让拼板在角隅相遇：用 21 块棋子与三档铅笔 AI 争夺方格，写完三局策略手记。",
    "path": "./games/corner-polyomino/index.html",
    compositeScore: 85.5, // v1 基础分 87.5；传统牌棋偏好 -2。
    "cover": "./games/corner-polyomino/cover-art-v2.webp",
    "category": "策略",
    "color": "#fdedd0",
    "locales": {
      "en": {
        "title": "Corner Polyomino",
        "description": "Connect 21 pieces at their corners, challenge three AI levels, and fill a three-round strategy notebook."
      },
      "ja": {
        "title": "すみつなぎ",
        "description": "21 個のピースを角でつなぎ、3 段階の鉛筆 AI と対戦。3 局の戦略手帳を埋めよう。"
      },
      "ko": {
        "title": "모서리 조각판",
        "description": "21개 조각의 모서리를 이어 세 단계 연필 AI와 겨루고, 세 판의 전략 기록을 완성하세요."
      },
      "fr": {
        "title": "Polyominos en coin",
        "description": "Reliez 21 pièces par les coins, défiez trois niveaux d’IA et remplissez un carnet de trois manches."
      },
      "de": {
        "title": "Eckenpuzzle",
        "description": "Verbinde 21 Teile an ihren Ecken, fordere drei KI-Stufen heraus und fülle ein Strategieheft mit drei Runden."
      },
      "es": {
        "title": "Poliminós en esquina",
        "description": "Une 21 piezas por sus esquinas, desafía tres niveles de IA y completa un cuaderno de tres rondas."
      },
      "pt-BR": {
        "title": "Poliminós de canto",
        "description": "Conecte 21 peças pelos cantos, enfrente três níveis de IA e complete um caderno de três rodadas."
      }
    },
    "order": 129
  },
  {
    "title": "墨牌工坊",
    "description": "挑选牌型、叠加印章、改造牌组，完成八个阶段的二十四份印制委托。",
    "path": "./games/ink-poker/index.html",
    compositeScore: 94.3,
    "category": "策略",
    "color": "#fdefd8",
    "cover": "./games/ink-poker/cover-art-v2.webp",
    "locales": {
      "en": {
        "title": "Ink & Cards",
        "description": "Craft poker hands, combine stamps and reshape your deck through 24 printing commissions across eight stages."
      },
      "ja": {
        "title": "インクとカードの工房",
        "description": "役を組み、印章を重ね、デッキを加工。8章にわたる24の印刷依頼を完成させよう。"
      },
      "ko": {
        "title": "잉크 카드 공방",
        "description": "포커 패와 인장을 조합하고 덱을 개조하며 8단계의 인쇄 의뢰 24개를 완성하세요."
      },
      "fr": {
        "title": "Cartes & Encre",
        "description": "Composez des mains, combinez des tampons et façonnez votre jeu dans 24 commandes réparties sur huit étapes."
      },
      "de": {
        "title": "Karten & Tinte",
        "description": "Bilde Kartenkombinationen, kombiniere Stempel und verändere dein Deck für 24 Druckaufträge in acht Etappen."
      },
      "es": {
        "title": "Taller de tinta",
        "description": "Forma manos de póquer, combina sellos y transforma tu mazo en 24 encargos de impresión a lo largo de ocho etapas."
      },
      "pt-BR": {
        "title": "Ateliê de tinta",
        "description": "Monte mãos de pôquer, combine selos e transforme seu baralho em 24 encomendas de impressão por oito etapas."
      }
    },
    "order": 130
  },
  {
    "title": "纸塔牌途",
    "description": "踏上三幕云上书塔，在分岔路线中构筑牌组、预读敌意，用能量与纸艺点亮天穹。",
    "path": "./games/paper-spire/index.html",
    compositeScore: 94.3,
    "category": "策略",
    "color": "#feefd9",
    "cover": "./games/paper-spire/cover-art-v2.webp",
    "locales": {
      "en": {
        "title": "Paper Spire",
        "description": "Build a deck across three cloudborne book towers. Read enemy intentions, choose branching paths, and spend your energy wisely."
      },
      "ja": {
        "title": "紙塔のカード旅",
        "description": "雲の上の三つの書塔へ。分かれ道でデッキを育て、敵の予告を読み、エネルギーを使いこなそう。"
      },
      "ko": {
        "title": "종이탑 카드 여행",
        "description": "구름 위 세 개의 책 탑을 여행하세요. 갈림길에서 덱을 만들고 적의 의도를 읽으며 에너지를 현명하게 사용하세요."
      },
      "fr": {
        "title": "La Tour de papier",
        "description": "Composez votre paquet dans trois tours de livres au-dessus des nuages. Lisez les intentions ennemies et choisissez vos chemins et vos dépenses d’énergie."
      },
      "de": {
        "title": "Papierpfad zum Himmel",
        "description": "Baue deinen Kartensatz in drei Büchertürmen über den Wolken. Lies gegnerische Absichten, wähle verzweigte Pfade und teile deine Energie ein."
      },
      "es": {
        "title": "La Torre de papel",
        "description": "Construye tu mazo en tres torres de libros sobre las nubes. Lee las intenciones enemigas, elige rutas y administra tu energía."
      },
      "pt-BR": {
        "title": "A Torre de Papel",
        "description": "Monte seu baralho em três torres de livros acima das nuvens. Leia as intenções dos inimigos, escolha caminhos e use bem sua energia."
      }
    },
    "order": 131
  },
  {
    "title": "背包远征",
    "description": "旋转装备、连接星格、合成山野奇物，走完十六站单机背包远征。",
    "path": "./games/backpack-frontier/index.html",
    compositeScore: 91,
    "category": "策略",
    "color": "#fff2dd",
    "cover": "./games/backpack-frontier/cover-art-v2.webp",
    "locales": {
      "en": {
        "title": "Backpack Frontier",
        "description": "Rotate gear, connect star bonuses and craft trail treasures across sixteen offline battles."
      },
      "ja": {
        "title": "リュックの遠征",
        "description": "道具を回し、星をつなぎ、山の装備を合成。16駅のオフライン遠征へ。"
      },
      "ko": {
        "title": "배낭 원정",
        "description": "장비를 회전하고 별 효과를 연결하며 합성하세요. 열여섯 정거장을 떠나는 오프라인 원정."
      },
      "fr": {
        "title": "Sac en expédition",
        "description": "Tournez vos objets, reliez les étoiles et fabriquez votre équipement pour seize combats hors ligne."
      },
      "de": {
        "title": "Rucksack-Expedition",
        "description": "Drehe Ausrüstung, verbinde Sternboni und stelle Wegschätze für sechzehn Offlinekämpfe her."
      },
      "es": {
        "title": "Expedición de mochila",
        "description": "Gira equipo, conecta estrellas y crea tesoros del sendero en dieciséis combates sin conexión."
      },
      "pt-BR": {
        "title": "Expedição de mochila",
        "description": "Gire equipamentos, conecte estrelas e crie tesouros da trilha em dezesseis batalhas offline."
      }
    },
    "order": 132
  },
  {
    "title": "符号奇匣",
    "description": "保留纸符、改变抽取概率，用二十种符号与十八件饰物织出连锁，完成十二段墨点配额。",
    "path": "./games/charm-reels/index.html",
    compositeScore: 87.5,
    "category": "策略",
    "color": "#fff2df",
    "cover": "./games/charm-reels/cover-art-v2.webp",
    "locales": {
      "en": {
        "title": "Charm Reels",
        "description": "Hold paper symbols and reshape the odds. Combine twenty symbols and eighteen charms to complete twelve ink quotas."
      },
      "ja": {
        "title": "紙符のからくり箱",
        "description": "紙符を固定し、抽選確率を変えよう。20種の紙符と18種の飾りを組み合わせ、12章の墨点目標を達成。"
      },
      "ko": {
        "title": "종이 부적 상자",
        "description": "종이 부적을 고정하고 추첨 확률을 바꾸세요. 부적 20종과 장식 18종을 연결해 열두 먹물 목표를 달성하세요."
      },
      "fr": {
        "title": "La boîte aux charmes",
        "description": "Gardez vos symboles et façonnez les probabilités. Combinez vingt symboles et dix-huit charmes pour atteindre douze quotas d’encre."
      },
      "de": {
        "title": "Die Zeichenkiste",
        "description": "Halte Papiersymbole und verändere die Chancen. Verbinde zwanzig Symbole und achtzehn Talismane für zwölf Tintenziele."
      },
      "es": {
        "title": "La caja de amuletos",
        "description": "Conserva símbolos de papel y cambia las probabilidades. Combina veinte símbolos y dieciocho amuletos para cumplir doce cuotas de tinta."
      },
      "pt-BR": {
        "title": "A caixa de amuletos",
        "description": "Segure símbolos de papel e mude as chances. Combine vinte símbolos e dezoito amuletos para cumprir doze metas de tinta."
      }
    },
    "order": 133
  },
  {
    "title": "钉阵旅人",
    "description": "瞄准星光钉阵，用弹珠的每次碰撞结算战斗，构筑邮袋并穿过三幕山野。",
    "path": "./games/peg-expedition/index.html",
    compositeScore: 89.3,
    "category": "策略",
    "color": "#fdf1db",
    "cover": "./games/peg-expedition/cover-art-v2.webp",
    "locales": {
      "en": {
        "title": "Peg Expedition",
        "description": "Aim into a starlit peg board, turn each marble hit into battle damage, and build your bag across three wild regions."
      },
      "ja": {
        "title": "ペグの旅人",
        "description": "星のピン盤を狙い、ビー玉の命中を戦闘の力に。玉袋を育てて三つの野山を旅しよう。"
      },
      "ko": {
        "title": "페그 여행자",
        "description": "별빛 핀 보드를 조준하고 구슬의 명중을 전투 피해로 바꾸세요. 구슬 주머니를 꾸려 세 지역을 여행하세요."
      },
      "fr": {
        "title": "Voyage à billes",
        "description": "Visez les chevilles étoilées, transformez chaque touche en dégâts et composez votre sac à travers trois contrées."
      },
      "de": {
        "title": "Reise der Murmeln",
        "description": "Ziele auf leuchtende Stifte, verwandle Murmeltreffer in Kampfschaden und stelle deinen Beutel für drei Landschaften zusammen."
      },
      "es": {
        "title": "Viaje de canicas",
        "description": "Apunta a clavijas estelares, convierte cada impacto en daño y construye tu bolsa a través de tres regiones."
      },
      "pt-BR": {
        "title": "Jornada de bolinhas",
        "description": "Mire nos pinos estelares, transforme cada acerto em dano e monte sua bolsa por três regiões."
      }
    },
    "order": 134
  },
  {
    "title": "弹球小堡",
    "description": "沿城墙走位弹射，融合八种魔法球，守住四章敌阵并建造自己的纸上小堡。",
    "path": "./games/ricochet-delvers/index.html",
    compositeScore: 87.5,
    "category": "动作",
    "color": "#fdf0de",
    "cover": "./games/ricochet-delvers/cover-art-v2.webp",
    "locales": {
      "en": {
        "title": "Ricochet Keep",
        "description": "Strafe the rampart, fuse eight magic orb types, repel four chapters of foes and grow your paper keep."
      },
      "ja": {
        "title": "こだまの小砦",
        "description": "城壁を動きながら魔球を反射。8種の球を融合し、4章の敵陣から紙の小砦を守り育てよう。"
      },
      "ko": {
        "title": "통통 작은 성",
        "description": "성벽을 따라 이동하고 8종 마법 구슬을 융합해 4장의 적을 막으며 종이 성을 키우세요."
      },
      "fr": {
        "title": "Le Fort des ricochets",
        "description": "Longez le rempart, fusionnez huit types d’orbes et repoussez quatre chapitres d’ennemis pour bâtir votre fort de papier."
      },
      "de": {
        "title": "Die Murmelburg",
        "description": "Bewege dich an der Mauer, fusioniere acht Kugelarten und verteidige deine wachsende Papierburg durch vier Kapitel."
      },
      "es": {
        "title": "Fortín de rebotes",
        "description": "Muévete por la muralla, fusiona ocho tipos de esferas y supera cuatro capítulos de enemigos para ampliar tu fortín de papel."
      },
      "pt-BR": {
        "title": "Forte dos ricochetes",
        "description": "Mova-se pela muralha, funda oito tipos de esferas e vença quatro capítulos de inimigos para ampliar seu forte de papel."
      }
    },
    "order": 135
  },
  {
    "title": "夜班回收队",
    "description": "轻推满载珍物的小车，穿过五座夜间旧仓；保住易碎价值，完成配额，升级工具平安归来。",
    "path": "./games/salvage-shift/index.html",
    compositeScore: 86.3,
    "category": "动作",
    "color": "#fbedd8",
    "cover": "./games/salvage-shift/cover-art-v2.webp",
    "locales": {
      "en": {
        "title": "Salvage Shift",
        "description": "Guide a loaded handcart through five night locations. Protect fragile treasures, meet delivery quotas and improve your tools."
      },
      "ja": {
        "title": "夜の回収便",
        "description": "五つの夜の建物で手押し車を押そう。こわれものを守り、回収ノルマを満たして道具を強化。"
      },
      "ko": {
        "title": "밤의 회수대",
        "description": "다섯 야간 장소에서 손수레를 끌고, 깨지기 쉬운 보물을 지키며 회수 할당량과 도구 강화를 완성하세요."
      },
      "fr": {
        "title": "La tournée de nuit",
        "description": "Guidez un chariot dans cinq lieux nocturnes. Préservez les trésors fragiles, livrez votre quota et améliorez vos outils."
      },
      "de": {
        "title": "Die Nachtschicht-Sammler",
        "description": "Führe deinen Handwagen durch fünf nächtliche Orte. Schütze zerbrechliche Schätze, erreiche Lieferziele und verbessere deine Werkzeuge."
      },
      "es": {
        "title": "La cuadrilla nocturna",
        "description": "Guía un carrito por cinco lugares nocturnos. Protege tesoros frágiles, cumple cuotas de entrega y mejora tus herramientas."
      },
      "pt-BR": {
        "title": "A equipe da madrugada",
        "description": "Guie um carrinho por cinco locais noturnos. Proteja tesouros frágeis, cumpra metas de entrega e melhore suas ferramentas."
      }
    },
    "order": 136
  },
  {
    "title": "攀峰手记",
    "description": "选好手脚支点，安排体力、补给和绳索保护，翻过四片山景，把云海写进手记。",
    "path": "./games/summit-journal/index.html",
    compositeScore: 86.3,
    "category": "动作",
    "color": "#fcf0d9",
    "cover": "./games/summit-journal/cover-art-v2.webp",
    "locales": {
      "en": {
        "title": "Summit Journal",
        "description": "Choose handholds and footholds, manage stamina, supplies and rope protection, and climb through four mountain regions."
      },
      "ja": {
        "title": "山頂の手帳",
        "description": "手がかりと足場を選び、体力・補給・ロープを管理。4つの山域を越え、雲海を手帳に記そう。"
      },
      "ko": {
        "title": "정상 일지",
        "description": "손잡이와 발판을 고르고 체력, 보급품, 로프를 관리하며 네 산악 지대를 넘어 구름바다를 기록하세요."
      },
      "fr": {
        "title": "Carnet des cimes",
        "description": "Choisissez prises et appuis, gérez énergie, réserves et assurage, puis traversez quatre massifs jusqu’aux nuages."
      },
      "de": {
        "title": "Gipfeltagebuch",
        "description": "Wähle Handgriffe und Tritte, plane Ausdauer, Vorräte und Seilsicherung und durchquere vier Berggebiete."
      },
      "es": {
        "title": "Diario de cumbres",
        "description": "Elige presas y apoyos, administra energía, suministros y cuerda, y atraviesa cuatro regiones de montaña."
      },
      "pt-BR": {
        "title": "Diário do cume",
        "description": "Escolha agarras e apoios, cuide da energia, dos suprimentos e da corda e atravesse quatro regiões de montanha."
      }
    },
    "order": 137
  },
  {
    "title": "移门庄园",
    "description": "从三张可旋转草图中逐间建造庄园，管理钥匙与脚步，用跨房线索修复三翼的机关。",
    "path": "./games/room-drafts/index.html",
    compositeScore: 88,
    "category": "解谜",
    "color": "#fdf0de",
    "cover": "./games/room-drafts/cover-art-v2.webp",
    "locales": {
      "en": {
        "title": "Moving-door Manor",
        "description": "Build a manor one room at a time from three rotating plans. Manage keys and steps, and restore three wings with clues found across rooms."
      },
      "ja": {
        "title": "移ろう扉の屋敷",
        "description": "回転できる3枚の設計図から部屋を選び、屋敷を建てよう。鍵と歩数を管理し、部屋をまたぐ手掛かりで3つの棟を修復。"
      },
      "ko": {
        "title": "움직이는 문 저택",
        "description": "회전 가능한 설계도 세 장에서 방을 골라 저택을 만드세요. 열쇠와 걸음을 관리하고 여러 방의 단서로 세 구역을 복원하세요."
      },
      "fr": {
        "title": "Le Manoir mobile",
        "description": "Bâtissez un manoir pièce par pièce parmi trois plans orientables. Gérez clés et pas, puis restaurez trois ailes grâce aux indices dispersés."
      },
      "de": {
        "title": "Wandelndes Herrenhaus",
        "description": "Baue Raum für Raum mit drei drehbaren Entwürfen. Verwalte Schlüssel und Schritte und restauriere drei Flügel mit verteilten Hinweisen."
      },
      "es": {
        "title": "La mansión móvil",
        "description": "Construye una mansión sala por sala eligiendo entre tres planos giratorios. Administra llaves y pasos y restaura tres alas con pistas dispersas."
      },
      "pt-BR": {
        "title": "Mansão das portas",
        "description": "Construa uma mansão sala por sala entre três plantas giratórias. Gerencie chaves e passos e restaure três alas com pistas espalhadas pelos quartos."
      }
    },
    "order": 138
  },
  {
    "title": "异样回廊",
    "description": "巡过六座手绘回廊，辨认晨昏里的一处或两处变化，也别错过平静无事的一轮。",
    searchAliases: ["精品焕新", "焕新四十五款", "Boopland Renewed 45"],
    "path": "./games/corridor-anomalies/index.html",
    compositeScore: 91.3,
    "category": "解谜",
    "color": "#fdf1dc",
    "cover": "./games/corridor-anomalies/cover-art-v2.webp",
    "locales": {
      "en": {
        "title": "The Odd Passage",
        "description": "Patrol six illustrated corridors. Spot one or two changes, or walk on when all is quiet."
      },
      "ja": {
        "title": "異変の回廊",
        "description": "手描きの六つの回廊を巡り、1か所か2か所の変化を探そう。何もなければそのまま進もう。"
      },
      "ko": {
        "title": "이상한 회랑",
        "description": "손으로 그린 회랑 여섯 곳에서 한두 곳의 변화를 찾고, 그대로라면 전진하세요."
      },
      "fr": {
        "title": "Le Passage insolite",
        "description": "Parcourez six galeries dessinées à la main. Repérez un ou deux écarts, ou avancez si rien n’a changé."
      },
      "de": {
        "title": "Der seltsame Gang",
        "description": "Erkunde sechs gezeichnete Gänge. Finde eine oder zwei Änderungen oder geh weiter, wenn alles gleich ist."
      },
      "es": {
        "title": "El pasaje extraño",
        "description": "Recorre seis pasillos ilustrados. Detecta uno o dos cambios, o avanza si todo sigue igual."
      },
      "pt-BR": {
        "title": "O corredor estranho",
        "description": "Patrulhe seis corredores ilustrados. Ache uma ou duas mudanças ou avance se tudo estiver igual."
      }
    },
    "order": 139
  },
  {
    "title": "夜访登记簿",
    "description": "守候十夜，核对五十位雨客的路章、口令与票号，在有限炉火和床位之间作出取舍。",
    "path": "./games/night-guestbook/index.html",
    compositeScore: 87,
    "category": "解谜",
    "color": "#fdeed8",
    "cover": "./games/night-guestbook/cover-art-v2.webp",
    "locales": {
      "en": {
        "title": "The Night Guestbook",
        "description": "Keep watch for ten nights. Check fifty visitors’ seals, passwords and tickets while balancing beds and hearth warmth."
      },
      "ja": {
        "title": "夜の来客帳",
        "description": "十夜の宿守になり、五十人の印・合言葉・券番号を照合。限られた炉火と寝床を配ろう。"
      },
      "ko": {
        "title": "밤손님 방명록",
        "description": "열 밤 동안 손님 쉰 명의 도장, 암호, 표를 대조하며 한정된 온기와 침대를 나누세요."
      },
      "fr": {
        "title": "Le registre des nuits",
        "description": "Veillez dix nuits et vérifiez les sceaux, mots de passe et billets de cinquante visiteurs en ménageant lits et chaleur."
      },
      "de": {
        "title": "Das Nachtgästebuch",
        "description": "Hüte die Herberge zehn Nächte. Prüfe Siegel, Kennwörter und Scheine von fünfzig Gästen und teile Betten und Wärme ein."
      },
      "es": {
        "title": "El registro nocturno",
        "description": "Vigila diez noches, comprueba sellos, contraseñas y billetes de cincuenta visitantes y administra camas y calor."
      },
      "pt-BR": {
        "title": "O livro dos visitantes",
        "description": "Cuide da pousada por dez noites, confira selos, senhas e bilhetes de cinquenta visitantes e distribua camas e calor."
      }
    },
    "order": 140
  },
  {
    "title": "街区调度局",
    "description": "在手绘街区中组建志愿小队，搭配技能、安排出勤与休息，经营八天并完成最终协同救援。",
    "path": "./games/rescue-dispatch/index.html",
    compositeScore: 86.3,
    "category": "策略",
    "color": "#feefd7",
    "cover": "./games/rescue-dispatch/cover-art-v2.webp",
    "locales": {
      "en": {
        "title": "Block Dispatch",
        "description": "Build a volunteer team in a hand-drawn neighborhood, balance skills and rest, and lead an eight-day rescue campaign."
      },
      "ja": {
        "title": "まちの救援局",
        "description": "手描きの街でボランティア隊を結成。技能、出動、休息を組み合わせ、8日間の最終連携救援を目指そう。"
      },
      "ko": {
        "title": "우리 동네 구조국",
        "description": "손으로 그린 마을에서 자원봉사팀을 꾸리고 능력과 휴식을 조율해 8일간의 협동 구조를 완수하세요."
      },
      "fr": {
        "title": "Le Bureau du quartier",
        "description": "Formez une équipe de volontaires, combinez talents et repos et menez huit jours de secours dans un quartier dessiné à la main."
      },
      "de": {
        "title": "Die Nachbarschaftszentrale",
        "description": "Stelle ein Helferteam zusammen, kombiniere Talente und Ruhepausen und leite acht Tage lang Einsätze im handgezeichneten Viertel."
      },
      "es": {
        "title": "La central del barrio",
        "description": "Forma un equipo de voluntarios, combina habilidades y descanso y dirige ocho días de rescates en un barrio dibujado a mano."
      },
      "pt-BR": {
        "title": "Central do bairro",
        "description": "Forme uma equipe de voluntários, combine habilidades e descanso e comande oito dias de resgates em um bairro desenhado à mão."
      }
    },
    "order": 141
  },
  {
    "title": "卡片聚落",
    "description": "拖叠人物、资源与设施，在十二天的河谷手记里生产口粮、抵御敌袭并修复信标。",
    "path": "./games/stack-village/index.html",
    compositeScore: 89.3,
    "category": "策略",
    "color": "#fff2dd",
    "cover": "./games/stack-village/cover-art-v2.webp",
    "locales": {
      "en": {
        "title": "Card Valley",
        "description": "Stack people, resources and facilities to feed a village, repel raids and restore its beacon over twelve days."
      },
      "ja": {
        "title": "カードの集落",
        "description": "人物・資源・施設を重ねて食料を作り、敵を退け、十二日間で谷の灯台を修復しよう。"
      },
      "ko": {
        "title": "카드 마을",
        "description": "인물, 자원, 시설을 겹쳐 식량을 만들고 습격을 막으며 열두 날 동안 계곡의 봉화탑을 복구하세요."
      },
      "fr": {
        "title": "La vallée des cartes",
        "description": "Empilez habitants, ressources et installations pour nourrir le village, repousser les raids et restaurer son phare en douze jours."
      },
      "de": {
        "title": "Kartensiedlung",
        "description": "Staple Menschen, Ressourcen und Anlagen, versorge das Dorf und erneuere in zwölf Tagen sein Leuchtfeuer."
      },
      "es": {
        "title": "Aldea de cartas",
        "description": "Apila personas, recursos e instalaciones para alimentar la aldea, repeler ataques y restaurar su faro en doce días."
      },
      "pt-BR": {
        "title": "Aldeia de cartas",
        "description": "Empilhe pessoas, recursos e instalações para alimentar a aldeia, repelir ataques e restaurar o farol em doze dias."
      }
    },
    "order": 142
  },
  {
    "title": "云港指挥台",
    "description": "在海岛上空画航线、调速度、安排起降，让 78 架航班安全穿过六个风向与禁飞区交织的班次。",
    "path": "./games/sky-traffic/index.html",
    compositeScore: 85.5,
    "category": "策略",
    "color": "#fcf0d7",
    "cover": "./games/sky-traffic/cover-art-v2.webp",
    "locales": {
      "en": {
        "title": "Cloud Harbour",
        "description": "Draw routes, adjust speeds and share two island runways as 78 flights cross six shifts of changing winds and restricted skies."
      },
      "ja": {
        "title": "雲港管制室",
        "description": "海島の上空に経路を描き、速度と離着陸を調整。風と飛行禁止区域が変わる6つの勤務で78便を安全に誘導しよう。"
      },
      "ko": {
        "title": "구름항 관제실",
        "description": "섬 위에 경로를 그리고 속도와 이착륙을 조절하세요. 바람과 금지 구역이 달라지는 6개 근무에서 78편을 안전하게 유도하세요."
      },
      "fr": {
        "title": "La tour des nuages",
        "description": "Tracez des routes, réglez les vitesses et partagez deux pistes insulaires pour guider 78 vols au fil de six services entre vents et zones interdites."
      },
      "de": {
        "title": "Wolkenhafen-Tower",
        "description": "Zeichne Routen, regle das Tempo und teile zwei Inselbahnen: Leite 78 Flüge durch sechs Schichten mit wechselnden Winden und Sperrgebieten."
      },
      "es": {
        "title": "Torre del puerto nuboso",
        "description": "Dibuja rutas, ajusta velocidades y comparte dos pistas isleñas para guiar 78 vuelos en seis turnos de vientos cambiantes y zonas prohibidas."
      },
      "pt-BR": {
        "title": "Torre do porto das nuvens",
        "description": "Desenhe rotas, ajuste velocidades e compartilhe duas pistas em ilhas para guiar 78 voos em seis turnos de ventos variáveis e zonas proibidas."
      }
    },
    "order": 143
  },
  {
    "title": "街角卡牌店",
    "description": "经营十四天的街角小店：跟随趋势进货定价，在库存周转与48张原创卡牌收藏之间找到平衡。",
    "path": "./games/card-shop-notebook/index.html",
    compositeScore: 87,
    "category": "策略",
    "color": "#fdefd5",
    "cover": "./games/card-shop-notebook/cover-art-v2.webp",
    "locales": {
      "en": {
        "title": "Corner Card Shop",
        "description": "Run a card shop for fourteen days: follow trends, price your stock, and balance trading with collecting 48 original cards."
      },
      "ja": {
        "title": "街角カード店",
        "description": "14日間の小さなカード店。流行に合わせて仕入れと価格を決め、経営と48種のオリジナルカード収集を両立しよう。"
      },
      "ko": {
        "title": "골목 카드 가게",
        "description": "14일간 카드 가게를 운영하세요. 유행에 맞춰 매입하고 가격을 정하며 재고 회전과 창작 카드 48종 수집의 균형을 잡아 보세요."
      },
      "fr": {
        "title": "Cartes du coin",
        "description": "Gérez une boutique pendant quatorze jours : suivez les tendances, fixez vos prix et équilibrez ventes et collection de 48 cartes originales."
      },
      "de": {
        "title": "Kartenladen ums Eck",
        "description": "Führe vierzehn Tage lang einen Kartenladen. Folge Trends, bestimme Preise und verbinde gute Geschäfte mit 48 eigenen Sammelkarten."
      },
      "es": {
        "title": "Cartas de la esquina",
        "description": "Lleva una tienda durante catorce días: sigue tendencias, fija precios y equilibra las ventas con una colección de 48 cartas originales."
      },
      "pt-BR": {
        "title": "Cartas da esquina",
        "description": "Cuide de uma loja por catorze dias: siga tendências, defina preços e equilibre as vendas com uma coleção de 48 cartas originais."
      }
    },
    "order": 144
  },
  {
    "title": "地底手记",
    "description": "亲手凿通四层矿井，规划电量与返程，出售矿物升级装备，带回温室遗落的四件珍物。",
    "path": "./games/deep-dig-notebook/index.html",
    compositeScore: 85.8,
    "category": "休闲",
    "color": "#fdeed6",
    "cover": "./games/deep-dig-notebook/cover-art-v2.webp",
    "locales": {
      "en": {
        "title": "Underfoot Notebook",
        "description": "Carve connected tunnels through four layers, manage power and cargo, upgrade your gear and bring four forgotten greenhouse relics home."
      },
      "ja": {
        "title": "地底の手帖",
        "description": "4つの地層に道を掘り、電力と荷物を管理。鉱物を売って装備を強化し、忘れられた温室の4つの遺物を持ち帰ろう。"
      },
      "ko": {
        "title": "땅속 수첩",
        "description": "네 지층에 터널을 내고 전력과 짐을 관리하세요. 광물을 팔아 장비를 강화하고 잊힌 온실의 유물 네 개를 가져오세요."
      },
      "fr": {
        "title": "Carnet souterrain",
        "description": "Creusez des galeries dans quatre couches, gérez énergie et minerais, améliorez votre équipement et rapportez quatre reliques d’une serre oubliée."
      },
      "de": {
        "title": "Unter Tage",
        "description": "Grabe verbundene Tunnel durch vier Schichten, plane Energie und Gepäck, verbessere deine Ausrüstung und berge vier Relikte eines vergessenen Gewächshauses."
      },
      "es": {
        "title": "Cuaderno del subsuelo",
        "description": "Abre túneles por cuatro capas, administra energía y carga, mejora tu equipo y recupera cuatro reliquias de un invernadero olvidado."
      },
      "pt-BR": {
        "title": "Caderno do subsolo",
        "description": "Abra túneis por quatro camadas, planeje energia e carga, melhore o equipamento e traga quatro relíquias de uma estufa esquecida."
      }
    },
    "order": 145
  },
  {
    "title": "纸兽家谱",
    "description": "带四只纸兽走过三代战术远征，读懂敌意、学习技能，再配对传承下一代的构筑。",
    "path": "./games/paper-beast-lineage/index.html",
    compositeScore: 89.3,
    "category": "策略",
    "color": "#fdf2df",
    "cover": "./games/paper-beast-lineage/cover-art-v2.webp",
    "locales": {
      "en": {
        "title": "Paper Beast Lineage",
        "description": "Lead four paper beasts through three generations of tactical expeditions, then pair them to pass skills and traits to their children."
      },
      "ja": {
        "title": "紙獣の系譜",
        "description": "4匹の紙獣で三世代の戦術遠征へ。敵の予告を読み、技を学び、組み合わせて子孫へ受け継ごう。"
      },
      "ko": {
        "title": "종이짐승 가계도",
        "description": "종이짐승 넷과 세 세대의 전술 원정을 떠나세요. 적의 의도를 읽고 기술을 배워 자손에게 물려주세요."
      },
      "fr": {
        "title": "Lignées de papier",
        "description": "Guidez quatre créatures à travers trois générations tactiques, puis formez des couples pour transmettre talents et traits."
      },
      "de": {
        "title": "Papierwesen-Stammbaum",
        "description": "Führe vier Papierwesen durch drei Generationen taktischer Expeditionen und vererbe Fähigkeiten und Merkmale an ihre Kinder."
      },
      "es": {
        "title": "Linaje de papel",
        "description": "Guía a cuatro criaturas en tres generaciones de expediciones tácticas y forma parejas para heredar habilidades y rasgos."
      },
      "pt-BR": {
        "title": "Linhagem de papel",
        "description": "Guie quatro criaturas em três gerações de expedições táticas e forme pares para transmitir habilidades e traços aos filhos."
      }
    },
    "order": 146
  },
  {
    "title": "奇物鉴定室",
    "description": "用四件工具解开雾湾的二十四份委托。夜班的封签每批都变，靠有限几次检查找出藏着奇物的布袋。",
    searchAliases: ["精品焕新", "焕新四十五款", "Boopland Renewed 45"],
    "path": "./games/relic-cabinet/index.html",
    compositeScore: 93,
    "category": "解谜",
    "color": "#fdf2df",
    "cover": "./games/relic-cabinet/cover-art-v2.webp",
    "locales": {
      "en": {
        "title": "The Relic Cabinet",
        "description": "Solve 24 requests with four tools, then work the night shift and track down sealed relics with limited tests."
      },
      "ja": {
        "title": "奇物鑑定室",
        "description": "四つの道具で24件の依頼を解こう。夜は毎回変わる荷札を照合し、限られた検査で奇物の袋を特定。"
      },
      "ko": {
        "title": "기묘한 물건 감정실",
        "description": "네 가지 도구로 의뢰 24건을 풀고, 밤에는 매번 바뀌는 꼬리표와 제한된 검사로 물건이 든 주머니를 찾으세요."
      },
      "fr": {
        "title": "Le Cabinet des curiosités",
        "description": "Résolvez 24 demandes avec quatre outils. La nuit, recoupez les étiquettes pour retrouver le bon sac en quelques tests."
      },
      "de": {
        "title": "Das Kuriositätenkabinett",
        "description": "Löse 24 Aufträge mit vier Werkzeugen. Finde nachts mit wenigen Tests den richtigen Beutel anhand wechselnder Etiketten."
      },
      "es": {
        "title": "El Gabinete de reliquias",
        "description": "Resuelve 24 encargos con cuatro herramientas. De noche, compara etiquetas y encuentra la bolsa con pocas pruebas."
      },
      "pt-BR": {
        "title": "O Gabinete de relíquias",
        "description": "Resolva 24 pedidos com quatro ferramentas. À noite, compare as etiquetas e encontre o saco certo com poucos testes."
      }
    },
    "order": 147
  },
  {
    "title": "爆米花小径",
    "description": "用三种爆风跳过纸页、撕开折痕，走遍 24 间相连纸景，把春天送到灯塔。",
    "path": "./games/paper-blast-path/index.html",
    compositeScore: 88,
    "category": "动作",
    "color": "#fdf0de",
    "cover": "./games/paper-blast-path/cover-art-v2.webp",
    "locales": {
      "en": {
        "title": "Popcorn Path",
        "description": "Ride three kinds of blast, tear paper folds and explore 24 connected rooms to carry spring to a lighthouse."
      },
      "ja": {
        "title": "ポップコーンの小径",
        "description": "3種類の爆風で紙を跳び、折り目を開き、24の部屋を巡って灯台へ春を届けよう。"
      },
      "ko": {
        "title": "팝콘 오솔길",
        "description": "세 가지 폭풍으로 종이를 뛰어넘고 접힌 길을 열며 이어진 방 24곳을 지나 등대에 봄을 전하세요."
      },
      "fr": {
        "title": "Le sentier pop-corn",
        "description": "Voyagez grâce à trois souffles, ouvrez les plis et explorez 24 salles reliées pour apporter le printemps au phare."
      },
      "de": {
        "title": "Der Popcornpfad",
        "description": "Reite auf drei Druckwellen, öffne Papierfalten und erkunde 24 verbundene Räume, um den Frühling zum Leuchtturm zu bringen."
      },
      "es": {
        "title": "El sendero de palomitas",
        "description": "Viaja con tres tipos de onda, abre pliegues de papel y explora 24 salas conectadas para llevar la primavera al faro."
      },
      "pt-BR": {
        "title": "Trilha de Pipoca",
        "description": "Viaje com três tipos de onda, abra dobras de papel e explore 24 salas conectadas para levar a primavera ao farol."
      }
    },
    "order": 148
  },
  {
    "title": "邻座小心愿",
    "description": "在四段小旅行中安排邻座、窗边与同桌关系，解开 32 张各有心愿的座位图。",
    "path": "./games/seat-harmony/index.html",
    compositeScore: 89,
    "category": "益智",
    "color": "#fdf2df",
    "cover": "./games/seat-harmony/cover-art-v2.webp",
    "locales": {
      "en": {
        "title": "Little Seat Wishes",
        "description": "Arrange neighbours, window seats and tablemates across four little journeys and 32 thoughtful seating puzzles."
      },
      "ja": {
        "title": "となりの小さな願い",
        "description": "隣席、窓側、同じ卓。4つの小さな旅で、32の座席図にみんなの願いを叶えよう。"
      },
      "ko": {
        "title": "옆자리 작은 소원",
        "description": "네 번의 작은 여행에서 옆자리와 창가, 같은 탁자를 정하며 32개의 좌석 퍼즐을 풀어 보세요."
      },
      "fr": {
        "title": "Petits souhaits de voisins",
        "description": "Voisins, fenêtres et tables partagées : réalisez les souhaits de chacun dans 32 énigmes et quatre petits voyages."
      },
      "de": {
        "title": "Kleine Sitzplatzwünsche",
        "description": "Plane Nachbarn, Fensterplätze und Tischgruppen auf vier kleinen Reisen mit 32 durchdachten Sitzrätseln."
      },
      "es": {
        "title": "Pequeños deseos de asiento",
        "description": "Organiza vecinos, ventanas y mesas compartidas en cuatro pequeños viajes con 32 retos de asientos."
      },
      "pt-BR": {
        "title": "Pequenos desejos de lugar",
        "description": "Organize vizinhos, janelas e mesas compartilhadas em quatro pequenas jornadas com 32 desafios de lugares."
      }
    },
    "order": 149
  },
  {
    "title": "浮岛商旅",
    "searchAliases": ["纸上远征：浮岛商旅"],
    "description": "在浮岛之间规划航线、交易货物、拼装货舱，用模块组成卡牌，挑战三幕天空与风暴舰队。",
    "path": "./games/skybound-caravan/index.html",
    "category": "策略",
    "color": "#fdf2e1",
    "cover": "./games/skybound-caravan/cover-art-v2.webp",
    "order": 151,
    "locales": {
      "en": {
        "title": "Skybound Caravan",
        "description": "Chart three skies, trade cargo and fit your airship. Every module shapes your deck for tactical fleet encounters."
      },
      "ja": {
        "title": "紙の遠征：浮島商旅",
        "description": "浮島の航路を選び、交易と船倉の配置でカードを組もう。三つの空と嵐の艦隊を越える旅。"
      },
      "ko": {
        "title": "종이 원정: 하늘 상단",
        "description": "떠다니는 섬의 항로를 정하고 거래하며 선창을 꾸미세요. 모듈로 덱을 구성해 세 하늘과 폭풍 함대에 도전하세요."
      },
      "fr": {
        "title": "La Caravane des îles",
        "description": "Tracez votre route, échangez et agencez votre aéronef. Chaque module façonne vos cartes pour traverser trois ciels."
      },
      "de": {
        "title": "Karawane der Himmelsinseln",
        "description": "Plane Routen, handle mit Fracht und baue dein Luftschiff um. Module formen dein Kartendeck auf der Reise durch drei Himmel."
      },
      "es": {
        "title": "Caravana entre islas",
        "description": "Traza rutas, comercia y equipa tu aeronave. Cada módulo forma tu mazo para superar tres cielos y flotas de tormenta."
      },
      "pt-BR": {
        "title": "Caravana das ilhas",
        "description": "Trace rotas, negocie e equipe sua aeronave. Cada módulo forma seu baralho para atravessar três céus e frotas da tempestade."
      }
    },
    "compositeScore": 94.3
  },
  {
    title: "大乾诗圣",
    searchAliases: ["我穿越到大乾当诗圣"],
    description: "带着唐宋诗词闯入大乾，以一首名篇惊艳诗宴。结识两位知己，迎接女帝与帝师的微服考校。",
    path: "./games/daqian-poet/index.html",
    order: 153,
    category: "休闲",
    color: "#fdf0d9",
    cover: "./games/daqian-poet/cover-art-v2.webp",
    locales: {
      en: { title: "Reborn as Daqian's Poet Sage", description: "Bring ancient Chinese verse to another dynasty. Astonish a poetry banquet, meet two companions and face the empress's incognito test." },
      ja: { title: "大乾に転生して詩聖になる", description: "唐宋の詩とともに大乾へ。詩宴を驚かせ、二人の知己と出会い、女帝と帝師の忍びの考査に挑もう。" },
      ko: { title: "대건으로 넘어가 시성이 되다", description: "당송 시를 품고 대건으로. 시회를 놀라게 하고 두 인연을 만나 여제와 스승의 미복 시험에 도전하세요." },
      fr: { title: "Réincarné en sage poète de Daqian", description: "Emportez les vers anciens dans une autre dynastie. Éblouissez le banquet, rencontrez deux alliées et affrontez l’impératrice incognito." },
      de: { title: "Als Dichterweiser in Daqian", description: "Bringe alte chinesische Verse in eine andere Dynastie. Verblüffe das Fest, finde zwei Gefährtinnen und bestehe die geheime Prüfung der Kaiserin." },
      es: { title: "Renací como poeta sabio de Daqian", description: "Lleva versos antiguos a otra dinastía. Asombra al banquete, conoce a dos compañeras y afronta la prueba de la emperatriz de incógnito." },
      'pt-BR': { title: "Renasci como poeta sábio de Daqian", description: "Leve versos antigos a outra dinastia. Surpreenda o banquete, conheça duas companheiras e enfrente a prova da imperatriz incógnita." }
    }
  },
  {
    "title": "滑行邮差",
    "description": "让兔子邮差滑过纸上小巷，借同伴停靠，把每封信送到家。48关渐进谜题、每日来信与无限新路线。",
    "path": "./games/glide-post/index.html",
    "order": 155,
    lobbyRank: 3,
    "compositeScore": 91.3,
    "category": "益智",
    "color": "#fdf1dc",
    "cover": "./games/glide-post/cover-featured.webp",
    "locales": {
      "en": {
        "title": "Glide Post",
        "description": "Slide bunny couriers through paper lanes and use friends as stops. Deliver every letter across 48 puzzles, a daily letter and endless fresh routes."
      },
      "ja": {
        "title": "すべる郵便屋",
        "description": "うさぎの郵便屋を滑らせ、仲間に止めてもらって配達。48の段階的な謎、今日の手紙、新しい道が待っています。"
      },
      "ko": {
        "title": "미끄럼 우편부",
        "description": "토끼 우편부를 미끄러뜨리고 친구를 발판 삼아 편지를 배달해요. 48개 퍼즐, 오늘의 편지와 끝없는 새 경로를 즐겨요."
      },
      "fr": {
        "title": "La Poste glissée",
        "description": "Faites glisser les lapins facteurs et arrêtez-les grâce à leurs amis. 48 énigmes, une lettre quotidienne et de nouveaux trajets à volonté."
      },
      "de": {
        "title": "Gleitpost",
        "description": "Lass Hasenboten durch Papiergassen gleiten und mit Hilfe ihrer Freunde anhalten. 48 Rätsel, ein Tagesbrief und immer neue Routen."
      },
      "es": {
        "title": "Correo deslizante",
        "description": "Desliza carteros conejos y usa a sus amigos para frenar. Entrega cartas en 48 puzles, una ruta diaria y nuevas rutas sin fin."
      },
      "pt-BR": {
        "title": "Correio deslizante",
        "description": "Deslize coelhos carteiros e use os amigos para parar. Entregue cartas em 48 desafios, uma rota diária e novas rotas sem fim."
      }
    }
  },
  {
    "title": "纸页故事家",
    "description": "编排人物与场景，让友情、记忆和物品逐格传递，写完三章十八则有因有果的小镇故事。",
    "path": "./games/paper-storyteller/index.html",
    "category": "解谜",
    "color": "#fbeeda",
    "cover": "./games/paper-storyteller/cover-art-v2.webp",
    "locales": {
      "en": {
        "title": "Paper Storyteller",
        "description": "Arrange people and settings as friendships, memories and objects carry through eighteen causal comic puzzles in three chapters."
      },
      "ja": {
        "title": "紙の物語作家",
        "description": "人物と場面を並べ、友情・記憶・持ち物を次のコマへ。3章18話の小さな町の物語を完成させよう。"
      },
      "ko": {
        "title": "종이 이야기꾼",
        "description": "인물과 장면을 배치해 우정, 기억, 물건을 이어 가며 세 장으로 구성된 열여덟 편의 마을 이야기를 완성하세요."
      },
      "fr": {
        "title": "Histoires de papier",
        "description": "Placez personnages et décors, transmettez amitiés, souvenirs et objets, et composez dix-huit énigmes en trois chapitres."
      },
      "de": {
        "title": "Papiergeschichten",
        "description": "Ordne Figuren und Schauplätze an. Freundschaften, Erinnerungen und Gegenstände verbinden achtzehn Comicrätsel in drei Kapiteln."
      },
      "es": {
        "title": "Cuentos de papel",
        "description": "Ordena personajes y escenarios para transmitir amistades, recuerdos y objetos en dieciocho enigmas de cómic y tres capítulos."
      },
      "pt-BR": {
        "title": "Histórias de papel",
        "description": "Organize pessoas e cenários, levando amizades, lembranças e objetos por dezoito enigmas em quadrinhos e três capítulos."
      }
    },
    "order": 156
  },
  {
    "title": "草药炼金铺",
    "description": "循草药的曲线探索炼金地图，调配十二种原创药剂，记录配方并经营风露小店。",
    "path": "./games/herbal-alchemy/index.html",
    "category": "策略",
    "color": "#fdefd9",
    "cover": "./games/herbal-alchemy/cover-art-v2.webp",
    "locales": {
      "en": {
        "title": "Herbal Alchemy",
        "description": "Follow curved herb trails to discover twelve original potions, record recipes and run a little wind-and-dew shop."
      },
      "ja": {
        "title": "草花の錬金店",
        "description": "草が描く曲線で錬金地図を探索。12種の薬を発見し、処方を記録して風と露のお店を営もう。"
      },
      "ko": {
        "title": "풀잎 연금술 가게",
        "description": "약초의 곡선을 따라 지도를 탐험하고 12종의 물약을 발견하며 제조법을 기록해 작은 가게를 운영하세요."
      },
      "fr": {
        "title": "L’herboristerie alchimique",
        "description": "Suivez les courbes des herbes, découvrez douze potions originales, notez vos recettes et tenez une boutique de vent et de rosée."
      },
      "de": {
        "title": "Die Kräuteralchemie",
        "description": "Folge Kräuterkurven, entdecke zwölf eigene Tränke, notiere Rezepte und führe einen kleinen Laden für Wind und Tau."
      },
      "es": {
        "title": "La herboristería alquímica",
        "description": "Sigue las curvas de las hierbas, descubre doce pociones originales, anota recetas y lleva una tienda de viento y rocío."
      },
      "pt-BR": {
        "title": "A botica alquímica",
        "description": "Siga as curvas das ervas, descubra doze poções originais, registre receitas e cuide de uma lojinha de vento e orvalho."
      }
    },
    "order": 157
  },
  {
    "title": "小镇监工",
    "description": "移动视线框调度农田、工坊与防线，在三段守镇日记和随机挑战中守住小镇。",
    "path": "./games/town-overseer/index.html",
    "category": "策略",
    "color": "#fef0d7",
    "cover": "./games/town-overseer/cover-art-v2.webp",
    "locales": {
      "en": {
        "title": "Town Overseer",
        "description": "Move your gaze between farms, workshops and defences. Protect a little town through three journals and a random challenge."
      },
      "ja": {
        "title": "小さな町の見守り役",
        "description": "視線を畑、工房、防衛へ配り、3つの見守り日記とランダムな試練で町を守ろう。"
      },
      "ko": {
        "title": "작은 마을 감독관",
        "description": "농장과 공방, 방어 시설에 시선을 나누며 세 가지 일지와 무작위 도전에서 마을을 지켜 보세요."
      },
      "fr": {
        "title": "Le veilleur du village",
        "description": "Partagez votre regard entre fermes, ateliers et défenses. Protégez le village dans trois carnets et un défi aléatoire."
      },
      "de": {
        "title": "Die kleine Stadtwache",
        "description": "Verteile deinen Blick auf Felder, Werkstätten und Verteidigung. Schütze die Stadt in drei Tagebüchern und einer Zufallsherausforderung."
      },
      "es": {
        "title": "Vigía del pueblo",
        "description": "Reparte tu mirada entre granjas, talleres y defensas. Protege el pueblo en tres diarios y un desafío aleatorio."
      },
      "pt-BR": {
        "title": "Vigia da vila",
        "description": "Divida o olhar entre fazendas, oficinas e defesas. Proteja a vila em três diários e um desafio aleatório."
      }
    },
    "order": 158
  },
  {
    "title": "旧物焕新所",
    "description": "用水枪、软刷和擦布焕新九件纸绘旧物，收集纹样与小故事。",
    "path": "./games/old-things-renewal/index.html",
    "category": "休闲",
    "color": "#fdedd2",
    "cover": "./games/old-things-renewal/cover-art-v2.webp",
    "locales": {
      "en": {
        "title": "Old Things, New Light",
        "description": "Spray, brush and polish nine illustrated old treasures to uncover patterns and little stories."
      },
      "ja": {
        "title": "古道具の小さな再生屋",
        "description": "水、ブラシ、布で九つの手描き古道具を磨き、模様と小さな物語を見つけましょう。"
      },
      "ko": {
        "title": "오래된 물건 새빛 공방",
        "description": "물과 솔, 천으로 손그림 옛 물건 아홉 개를 손질하며 무늬와 작은 이야기를 찾아보세요."
      },
      "fr": {
        "title": "L'atelier du renouveau",
        "description": "Rincez, brossez et essuyez neuf trésors illustrés pour retrouver leurs motifs et petites histoires."
      },
      "de": {
        "title": "Die kleine Auffrischerei",
        "description": "Spüle, bürste und poliere neun gezeichnete alte Schätze und entdecke Muster und kleine Geschichten."
      },
      "es": {
        "title": "El taller de los recuerdos",
        "description": "Lava, cepilla y pule nueve tesoros dibujados para descubrir sus motivos y pequeñas historias."
      },
      "pt-BR": {
        "title": "Oficina de novos brilhos",
        "description": "Lave, escove e dê brilho a nove tesouros ilustrados para revelar desenhos e pequenas histórias."
      }
    },
    "order": 159
  },
  {
    "title": "纸弹对决",
    "description": "与三位纸偶进行有限信息概率对决，用窥看、换序和跳过闯过九场巡游或挑战无尽连胜。",
    "path": "./games/paper-rounds/index.html",
    "category": "策略",
    "color": "#fdeed6",
    "cover": "./games/paper-rounds/cover-art-v2.webp",
    "locales": {
      "en": {
        "title": "Paper Rounds",
        "description": "A little burst of paper, one fewer badge. Count what remains and find your moment in a hidden order."
      },
      "ja": {
        "title": "紙ふぶき対決",
        "description": "紙ふぶきが弾けると、バッジがひとつ。残りを数えて、見えない順番から好機を探そう。"
      },
      "ko": {
        "title": "종이꽃 대결",
        "description": "종이꽃이 피면 배지가 하나 줄어요. 남은 수를 세고 숨겨진 순서 속에서 기회를 찾으세요."
      },
      "fr": {
        "title": "Duel de confettis",
        "description": "Un petit nuage de papier, un badge en moins. Comptez ce qui reste et trouvez le bon moment dans un ordre caché."
      },
      "de": {
        "title": "Papierduell",
        "description": "Ein kleiner Papierwirbel, ein Abzeichen weniger. Zähle den Rest und finde deinen Moment in der verborgenen Reihenfolge."
      },
      "es": {
        "title": "Duelo de papel",
        "description": "Un pequeño estallido de papel, una insignia menos. Cuenta lo que queda y encuentra tu momento en un orden oculto."
      },
      "pt-BR": {
        "title": "Duelo de papel",
        "description": "Um pequeno estouro de papel, um broche a menos. Conte o que resta e encontre sua hora em uma ordem escondida."
      }
    },
    "order": 160
  },
  {
    "title": "地底守灯人",
    "description": "深入三片随机矿区，背矿归来升级灯塔，亲手击退夜袭并找回遗物。",
    "path": "./games/deep-lamp-keeper/index.html",
    "category": "动作",
    "color": "#feefd9",
    "cover": "./games/deep-lamp-keeper/cover-art-v2.webp",
    "locales": {
      "en": {
        "title": "Deep Lamp Keeper",
        "description": "Explore three shifting mines, haul ore home to upgrade your lamp, repel night raids and recover lost relics."
      },
      "ja": {
        "title": "地底の灯守",
        "description": "毎回変わる3つの鉱区を掘り、鉱石を持ち帰って灯台を強化。自ら夜襲を撃退し、遺物を取り戻そう。"
      },
      "ko": {
        "title": "땅속 등불지기",
        "description": "매번 달라지는 세 광산을 탐험하고 광석으로 등대를 강화하세요. 직접 야습을 막고 잃어버린 유물을 되찾으세요."
      },
      "fr": {
        "title": "La sentinelle des profondeurs",
        "description": "Explorez trois mines changeantes, rapportez du minerai pour améliorer le phare, repoussez les raids et retrouvez les reliques."
      },
      "de": {
        "title": "Hüter des Tiefenlichts",
        "description": "Erkunde drei zufällige Minen, trage Erz heim, verbessere deinen Leuchtturm und berge Relikte zwischen nächtlichen Angriffen."
      },
      "es": {
        "title": "Guardián de la luz profunda",
        "description": "Explora tres minas cambiantes, lleva mineral al faro para mejorarlo, repele ataques nocturnos y recupera reliquias."
      },
      "pt-BR": {
        "title": "Guardião da luz profunda",
        "description": "Explore três minas variáveis, leve minério ao farol para melhorá-lo, resista aos ataques noturnos e recupere relíquias."
      }
    },
    "order": 161
  },
  {
    "title": "雾海渔记",
    "description": "驾驶小船探索四片纸绘海域，收纳十六种鱼，在雾起前决定返港时机。",
    "path": "./games/mist-sea-journal/index.html",
    "category": "策略",
    "color": "#fdf0d7",
    "cover": "./games/mist-sea-journal/cover-art-v2.webp",
    "locales": {
      "en": {
        "title": "Mist Sea Journal",
        "description": "Explore four paper seas, pack sixteen fish species and choose when to return before the fog."
      },
      "ja": {
        "title": "霧海の漁日記",
        "description": "紙絵の四つの海を巡り、16種の魚を船倉に収め、霧が来る前に帰港を決めよう。"
      },
      "ko": {
        "title": "안개 바다 일지",
        "description": "종이 그림의 네 바다를 탐험하고 16종의 물고기를 정리하며 안개 속 귀항 시점을 결정하세요."
      },
      "fr": {
        "title": "Carnet des brumes",
        "description": "Explorez quatre mers de papier, rangez seize espèces et décidez quand rentrer avant la brume."
      },
      "de": {
        "title": "Nebelmeer-Tagebuch",
        "description": "Erkunde vier Papiermeere, verstaue sechzehn Fischarten und entscheide rechtzeitig über die Heimkehr."
      },
      "es": {
        "title": "Diario del mar de niebla",
        "description": "Explora cuatro mares de papel, organiza dieciséis especies y decide cuándo regresar antes de la niebla."
      },
      "pt-BR": {
        "title": "Diário do Mar de Névoa",
        "description": "Explore quatro mares de papel, organize dezesseis espécies e decida quando voltar antes da névoa."
      }
    },
    "order": 162
  },
  {
    "title": "失落文字簿",
    "description": "读懂壁画与无声对话，破译24个原创符号，穿过三章花园并解开跨章终局。",
    "path": "./games/lost-glyphs/index.html",
    "category": "解谜",
    "color": "#fdf0d9",
    "cover": "./games/lost-glyphs/cover-art-v2.webp",
    "locales": {
      "en": {
        "title": "Lost Glyph Notebook",
        "description": "Read murals and silent conversations, decipher 24 original symbols across three garden chapters, and solve a connected finale."
      },
      "ja": {
        "title": "失われた文字帳",
        "description": "壁画と静かな会話から24のオリジナル記号を解読。庭を巡る3章を進み、すべてを結ぶ最後の仕掛けを解こう。"
      },
      "ko": {
        "title": "잃어버린 문자 수첩",
        "description": "벽화와 말 없는 대화에서 창작 기호 24개를 해독하고, 정원의 세 장을 거쳐 모든 단서를 잇는 마지막 장치를 풀어 보세요."
      },
      "fr": {
        "title": "Le carnet des signes perdus",
        "description": "Déchiffrez 24 signes originaux grâce aux fresques et aux échanges silencieux de trois jardins, puis reliez leurs énigmes dans un final commun."
      },
      "de": {
        "title": "Das Buch der verlorenen Zeichen",
        "description": "Entschlüssle 24 eigene Zeichen anhand von Wandbildern und stummen Gesprächen in drei Gartenkapiteln und verbinde alles im Finale."
      },
      "es": {
        "title": "El cuaderno de los signos perdidos",
        "description": "Descifra 24 símbolos originales mediante murales y conversaciones silenciosas en tres capítulos de jardín y resuelve su final conectado."
      },
      "pt-BR": {
        "title": "O caderno dos sinais perdidos",
        "description": "Decifre 24 símbolos originais em murais e conversas silenciosas, percorra três capítulos de jardim e reúna as pistas no desafio final."
      }
    },
    "order": 163
  },
  {
    "title": "荒原复绿",
    "description": "在八片荒原规划净化、供水与群落，迎回动物，最后回收设施，让生态独立生长。",
    "path": "./games/wasteland-rewild/index.html",
    "category": "策略",
    "color": "#feefd9",
    "cover": "./games/wasteland-rewild/cover-art-v2.webp",
    "locales": {
      "en": {
        "title": "Wasteland Rewild",
        "description": "Restore eight barren regions with clean soil, water and habitats. Welcome wildlife, recycle every machine and leave a self-sustaining ecosystem."
      },
      "ja": {
        "title": "荒野に芽吹く",
        "description": "8つの荒野で浄化と水、植物のつながりを計画。動物を迎え、設備を回収して自立した生態系を残そう。"
      },
      "ko": {
        "title": "황무지에 새싹",
        "description": "여덟 황무지에서 정화와 급수, 식물 군락을 계획하세요. 동물을 맞이하고 시설을 회수해 자립하는 생태계를 남기세요."
      },
      "fr": {
        "title": "Le retour du vivant",
        "description": "Restaurez huit terres arides grâce au sol sain, à l’eau et aux habitats. Accueillez la faune, recyclez les machines et laissez un écosystème autonome."
      },
      "de": {
        "title": "Wildnis kehrt zurück",
        "description": "Belebe acht Ödlande mit sauberem Boden, Wasser und Lebensräumen. Begrüße Tiere, recycle jede Maschine und hinterlasse eine selbständige Natur."
      },
      "es": {
        "title": "Vuelve la vida",
        "description": "Restaura ocho tierras áridas con suelo limpio, agua y hábitats. Atrae fauna, recicla las máquinas y deja un ecosistema autónomo."
      },
      "pt-BR": {
        "title": "O retorno do verde",
        "description": "Restaure oito regiões áridas com solo limpo, água e habitats. Acolha a fauna, recicle as máquinas e deixe um ecossistema autossuficiente."
      }
    },
    "order": 164
  },
  {
    "title": "纸境造景师",
    "description": "拉出小屋与围墙，铺路种树，让门窗自然生长；收藏四片纸境，导出自己的风景明信片。",
    "path": "./games/paper-diorama/index.html",
    "category": "休闲",
    "color": "#feefd8",
    "cover": "./games/paper-diorama/cover-art-v2.webp",
    "locales": {
      "en": {
        "title": "Paper Diorama",
        "description": "Draw cottages, walls and paths in a paper meadow. Shape roofs, grow gardens, save four landscapes and export your own postcards."
      },
      "ja": {
        "title": "紙の小さな風景",
        "description": "紙の草原に家や塀、小道を描こう。屋根と庭を自由に作り、4つの風景を保存して絵はがきに。"
      },
      "ko": {
        "title": "종이 풍경 공방",
        "description": "종이 초원에 집과 담장, 길을 그려 보세요. 지붕과 정원을 꾸미고 네 가지 풍경을 저장해 엽서로 간직하세요."
      },
      "fr": {
        "title": "Paysages de papier",
        "description": "Dessinez maisons, murs et chemins dans une prairie de papier. Façonnez les toits et jardins, gardez quatre paysages et créez vos cartes postales."
      },
      "de": {
        "title": "Papierlandschaften",
        "description": "Zeichne Häuser, Mauern und Wege auf einer Papierwiese. Gestalte Dächer und Gärten, speichere vier Landschaften und exportiere eigene Postkarten."
      },
      "es": {
        "title": "Paisajes de papel",
        "description": "Dibuja casas, muros y caminos en un prado de papel. Modela tejados y jardines, guarda cuatro paisajes y crea tus propias postales."
      },
      "pt-BR": {
        "title": "Paisagens de papel",
        "description": "Desenhe casas, muros e caminhos num campo de papel. Modele telhados e jardins, salve quatro paisagens e crie seus próprios cartões-postais."
      }
    },
    "order": 165
  },
  {
    "title": "时停纸战",
    "description": "停步观察墨迹，移动推进时间。在三章纸页战场中走位、投掷与反弹，再回放自己的精彩战斗。",
    "path": "./games/paper-timefight/index.html",
    "category": "动作",
    "color": "#fdeed8",
    "cover": "./games/paper-timefight/cover-art-v2.webp",
    "locales": {
      "en": {
        "title": "Paper Timefight",
        "description": "Stop to read the ink, move to advance time. Dodge, throw and deflect through three paper chapters, then replay your own fight."
      },
      "ja": {
        "title": "紙の時止めバトル",
        "description": "止まって軌道を読み、動いて時を進める。三章の紙の戦場で避け、投げ、はね返し、自分の戦いを再生しよう。"
      },
      "ko": {
        "title": "종이 시간 전투",
        "description": "멈춰 잉크를 읽고 움직여 시간을 흐르게 하세요. 세 챕터에서 피하고 던지고 반사한 뒤 나만의 전투를 다시 보세요."
      },
      "fr": {
        "title": "Bataille de papier",
        "description": "Arrêtez-vous pour lire l’encre, bougez pour avancer le temps. Esquivez, lancez et déviez dans trois chapitres, puis revivez votre combat."
      },
      "de": {
        "title": "Papierzeit-Gefecht",
        "description": "Halte an, um Tinte zu lesen; bewege dich, um Zeit voranzutreiben. Weiche aus, wirf und wehre ab – in drei Papierkapiteln mit echter Wiedergabe."
      },
      "es": {
        "title": "Combate de papel",
        "description": "Detente para leer la tinta y muévete para avanzar el tiempo. Esquiva, lanza y desvía en tres capítulos de papel, y revive tu combate."
      },
      "pt-BR": {
        "title": "Combate de Papel",
        "description": "Pare para ler a tinta e mova para avançar o tempo. Desvie, arremesse e rebata em três capítulos de papel; depois reveja seu combate."
      }
    },
    "order": 166
  },
  {
    "title": "纸械试验场",
    "description": "把木杆、轮轴、弹簧和绳索装成会动的纸木机器，亲自驾驶，送件、越沟、爬坡，再改一个地方。",
    "path": "./games/paper-machines/index.html",
    "category": "益智",
    "color": "#fdf1dc",
    "cover": "./games/paper-machines/cover-art-v2.webp",
    "locales": {
      "en": {
        "title": "Paper Machines",
        "description": "Build a paperwood machine with rods, wheels, springs and ropes. Drive, deliver, cross gaps, then change one thing and try again."
      },
      "ja": {
        "title": "紙の機械工房",
        "description": "棒、車輪、ばね、ロープで紙木の機械を組み立てよう。運転して配達し、溝や坂を越え、改良してもう一度。"
      },
      "ko": {
        "title": "종이 기계 실험실",
        "description": "막대, 바퀴, 용수철과 줄로 종이목재 기계를 만드세요. 직접 운전해 배달하고 도랑과 언덕을 넘으며 수정해 보세요."
      },
      "fr": {
        "title": "Machines de papier",
        "description": "Assemblez tiges, roues, ressorts et cordes. Conduisez votre machine, livrez des colis, franchissez les fossés, puis améliorez-la."
      },
      "de": {
        "title": "Papiermaschinen",
        "description": "Baue aus Stäben, Rädern, Federn und Seilen eine Maschine. Fahre, liefere, überwinde Gräben und verbessere deinen Entwurf."
      },
      "es": {
        "title": "Máquinas de papel",
        "description": "Construye con barras, ruedas, resortes y cuerdas. Conduce, entrega paquetes, cruza fosos y mejora tu máquina tras cada prueba."
      },
      "pt-BR": {
        "title": "Máquinas de papel",
        "description": "Construa com barras, rodas, molas e cordas. Dirija, entregue pacotes, atravesse valas e melhore sua máquina a cada teste."
      }
    },
    "order": 167
  },
  {
    "title": "捣蛋浣熊",
    "description": "在早市、花园和洗衣巷搬动小物件，逗逗会寻找、追赶和归位的邻居，写满18件恶作剧手记。",
    "path": "./games/raccoon-mischief/index.html",
    "category": "解谜",
    "color": "#feefd9",
    "cover": "./games/raccoon-mischief/cover-art-v2.webp",
    "locales": {
      "en": {
        "title": "Raccoon Mischief",
        "description": "Move little objects around a market, garden and laundry lane. Tease neighbours who search, chase and tidy up, and fill a notebook with 18 pranks."
      },
      "ja": {
        "title": "いたずらアライグマ",
        "description": "朝市、庭、洗濯小路で物を動かそう。探したり追いかけたり片づけたりする住民と、18のいたずらを楽しもう。"
      },
      "ko": {
        "title": "장난꾸러기 라쿤",
        "description": "시장, 정원, 빨래 골목에서 물건을 옮겨 보세요. 찾고 쫓고 정리하는 이웃들과 18가지 장난 수첩을 채워요."
      },
      "fr": {
        "title": "Raton fripon",
        "description": "Déplacez des objets au marché, au jardin et dans la ruelle du linge. Taquinez des voisins qui cherchent, poursuivent et rangent, avec 18 farces à découvrir."
      },
      "de": {
        "title": "Frecher Waschbär",
        "description": "Verrücke Dinge auf dem Markt, im Garten und in der Wäschegasse. Necke suchende, verfolgende und aufräumende Nachbarn mit 18 kleinen Streichen."
      },
      "es": {
        "title": "Mapache travieso",
        "description": "Mueve objetos por el mercado, el jardín y la calle de la colada. Bromea con vecinos que buscan, persiguen y ordenan en 18 travesuras."
      },
      "pt-BR": {
        "title": "Guaxinim travesso",
        "description": "Mova objetos pela feira, pelo jardim e pelo beco da lavanderia. Apronte com vizinhos que procuram, perseguem e arrumam em 18 travessuras."
      }
    },
    "order": 168
  },
  {
    "title": "双键小侠",
    "description": "看准间距，左右出招。和纸偶小侠走过三章街巷，破架、追身、打回纸风轮，点亮二十四段灯火。",
    "path": "./games/two-key-hero/index.html",
    "category": "动作",
    "color": "#fdefd9",
    "cover": "./games/two-key-hero/cover-art-v2.webp",
    "locales": {
      "en": {
        "title": "Two Key Hero",
        "description": "Two moves, a paper hero and a lantern-lit lane. Read the range, break guards and return paper wheels across three chapters and 24 stages."
      },
      "ja": {
        "title": "ふたつボタンの小侠",
        "description": "間合いを読んで左右に一撃。紙の小侠と三章二十四の路地へ。防御を崩し、飛び越えを追い、紙風車を打ち返そう。"
      },
      "ko": {
        "title": "두 버튼 꼬마 협객",
        "description": "거리를 읽고 좌우로 공격해요. 종이 협객과 세 장, 스물네 골목에서 방어를 깨고 방향을 바꾸며 종이 바람개비를 쳐내세요."
      },
      "fr": {
        "title": "Le héros à deux touches",
        "description": "Deux gestes pour éclairer la ruelle. Brisez les gardes, suivez les voltiges et renvoyez les roues de papier en trois chapitres et 24 étapes."
      },
      "de": {
        "title": "Der Zwei-Tasten-Held",
        "description": "Zwei Bewegungen und ein Papierheld. Lies die Reichweite, durchbrich Deckungen und schlage Papierräder zurück: drei Kapitel, 24 Etappen."
      },
      "es": {
        "title": "Héroe de dos teclas",
        "description": "Dos movimientos para iluminar la calle. Lee la distancia, rompe guardias y devuelve ruedas de papel en tres capítulos y 24 tramos."
      },
      "pt-BR": {
        "title": "Herói de duas teclas",
        "description": "Dois movimentos para iluminar a rua. Leia a distância, quebre guardas e devolva rodas de papel em três capítulos e 24 etapas."
      }
    },
    "order": 169
  },
  {
    "title": "双门奇旅",
    "description": "在手绘纸页研究所展开两扇相通的门，借下落的速度飞越纸缝，带着木箱寄出十八页手记。",
    "path": "./games/twin-portal-journey/index.html",
    "category": "解谜",
    "color": "#fdeed6",
    "cover": "./games/twin-portal-journey/cover-art-v2.webp",
    "locales": {
      "en": {
        "title": "Twin Portal Journey",
        "description": "Connect two doors in a hand-drawn paper institute. Turn a fall into flight, carry crates, and deliver eighteen notebook pages."
      },
      "ja": {
        "title": "ふたつの扉の旅",
        "description": "手描きの紙の研究所でふたつの扉をつなごう。落下の速さで飛び、箱を運び、18ページの手記を届けよう。"
      },
      "ko": {
        "title": "두 문 사이의 여행",
        "description": "손으로 그린 종이 연구소에서 두 문을 연결하세요. 낙하를 비행으로 바꾸고 상자를 옮기며 열여덟 페이지를 배달하세요."
      },
      "fr": {
        "title": "Le voyage des deux portes",
        "description": "Reliez deux portes dans un institut de papier dessiné à la main. Changez la chute en vol, transportez des caisses et livrez dix-huit pages."
      },
      "de": {
        "title": "Reise durch zwei Türen",
        "description": "Verbinde zwei Türen im gezeichneten Papierinstitut. Verwandle Fallen in Fliegen, trage Kisten und stelle achtzehn Notizbuchseiten zu."
      },
      "es": {
        "title": "El viaje de las dos puertas",
        "description": "Conecta dos puertas en un instituto de papel dibujado a mano. Convierte caídas en vuelos, lleva cajas y entrega dieciocho páginas."
      },
      "pt-BR": {
        "title": "Jornada entre duas portas",
        "description": "Conecte duas portas num instituto de papel desenhado à mão. Transforme quedas em voos, carregue caixas e entregue dezoito páginas."
      }
    },
    "order": 170
  },
  {
    "title": "纸丘炮战",
    "description": "带领纸偶小队读风瞄准、挖开山丘，用五种各有取舍的装备完成十二场回合炮战。",
    "path": "./games/paper-hill-artillery/index.html",
    "category": "策略",
    "color": "#fdeed6",
    "cover": "./games/paper-hill-artillery/cover-art-v2.webp",
    "locales": {
      "en": {
        "title": "Paper Hill Artillery",
        "description": "Lead paper scouts through twelve turn-based battles. Read the wind, reshape the hills and choose between five distinct tools."
      },
      "ja": {
        "title": "紙の丘の砲撃戦",
        "description": "紙の小隊と12のターン制対戦へ。風を読み、丘を掘り、5種類の装備を使い分けよう。"
      },
      "ko": {
        "title": "종이 언덕 포격전",
        "description": "종이 대원들과 열두 번의 턴제 전투에 나서세요. 바람을 읽고 언덕을 바꾸며 다섯 장비를 활용하세요."
      },
      "fr": {
        "title": "Bataille des collines de papier",
        "description": "Menez vos éclaireurs dans douze batailles au tour par tour. Lisez le vent, creusez les collines et choisissez parmi cinq outils."
      },
      "de": {
        "title": "Papiertal-Artillerie",
        "description": "Führe Papierspäher durch zwölf Rundenkämpfe. Lies den Wind, verändere die Hügel und nutze fünf unterschiedliche Werkzeuge."
      },
      "es": {
        "title": "Artillería de papel",
        "description": "Guía a tus exploradores por doce batallas por turnos. Lee el viento, transforma las colinas y elige entre cinco herramientas."
      },
      "pt-BR": {
        "title": "Artilharia de papel",
        "description": "Lidere batedores em doze batalhas por turnos. Leia o vento, transforme as colinas e escolha entre cinco ferramentas."
      }
    },
    "order": 171
  },
  {
    title: "潮汐小馆",
    description: "把旧码头经营成海边小馆。布置厨房与餐桌，看天气备菜、迎客、扩建，在十四天的夏天里摘下港湾之星。",
    path: "./games/tidal-table/index.html",
    category: "策略",
    color: "#fcefd8",
    cover: "./games/tidal-table/cover-art-v2.webp",
    order: 172,
    locales: {
      en: { title: "Tide & Table", description: "Turn an old pier into a seaside café. Arrange your kitchen, plan seasonal menus and welcome guests through fourteen summer days." },
      ja: { title: "潮風食堂", description: "古い波止場を海辺の食堂に。厨房とテーブルを配置し、天気に合わせて仕込み、14日間の夏で港の星を目指そう。" },
      ko: { title: "밀물 식당", description: "오래된 부두를 바닷가 식당으로. 주방과 식탁을 배치하고 날씨에 맞는 메뉴로 손님을 맞으며 열나흘의 여름을 보내세요." },
      fr: { title: "La Table des marées", description: "Transformez un vieux quai en café. Aménagez, adaptez le menu au temps et accueillez les clients pendant quatorze jours d’été." },
      de: { title: "Gezeitenküche", description: "Verwandle einen alten Pier in ein Café. Plane Küche und Speisekarte, bewirte Gäste und genieße vierzehn Sommertage." },
      es: { title: "Mesa de mareas", description: "Convierte un viejo muelle en un café. Diseña la cocina, adapta el menú al tiempo y recibe clientes durante catorce días de verano." },
      'pt-BR': { title: "Mesa da Maré", description: "Transforme um velho cais em café. Organize a cozinha, adapte o cardápio ao clima e receba clientes por catorze dias de verão." }
    }
  },
  {
    "title": "花庭华容",
    "description": "挪开花箱，送小熊猫穿过拱门。六册七十二庭，慢慢找到最短的小路。",
    "path": "./games/garden-klotski/index.html",
    "category": "解谜",
    "color": "#fbedd5",
    "cover": "./games/garden-klotski/cover-art-v2.webp",
    "locales": {
      "en": {
        "title": "Garden Klotski",
        "description": "Slide the planters and guide a red panda through the arch. Discover the shortest paths through 72 hand-drawn gardens."
      },
      "ja": {
        "title": "花庭の箱庭",
        "description": "花箱を動かしてレッサーパンダをアーチへ。6冊72の庭で、いちばん短い小道を見つけよう。"
      },
      "ko": {
        "title": "꽃뜰 클로츠키",
        "description": "화분을 옮겨 레서판다를 아치로 보내세요. 여섯 권, 72개의 손그림 정원에서 가장 짧은 길을 찾아보세요."
      },
      "fr": {
        "title": "Klotski du jardin",
        "description": "Déplacez les bacs et guidez un panda roux sous l’arche. Découvrez les chemins les plus courts dans 72 jardins dessinés à la main."
      },
      "de": {
        "title": "Garten-Klotski",
        "description": "Verschiebe die Pflanzkästen und führe einen Roten Panda durch den Torbogen. Finde die kürzesten Wege durch 72 gezeichnete Gärten."
      },
      "es": {
        "title": "Klotski del jardín",
        "description": "Mueve las jardineras y guía a un panda rojo por el arco. Encuentra los caminos más cortos en 72 jardines dibujados a mano."
      },
      "pt-BR": {
        "title": "Klotski do jardim",
        "description": "Mova as jardineiras e guie um panda-vermelho pelo arco. Descubra os caminhos mais curtos em 72 jardins desenhados à mão."
      }
    },
    "compositeScore": 92,
    "order": 173
  },
  {
    "title": "花溪连线",
    "description": "牵起同形花朵，让小溪铺满每一格。在六册植物图鉴中解开72张花园图纸。",
    "category": "解谜",
    "path": "./games/blossom-flow/index.html",
    "cover": "./games/blossom-flow/cover-art-v2.webp",
    "color": "#fdeed8",
    "locales": {
      "en": {
        "title": "Blossom Flow",
        "description": "Join matching flowers and fill every square with streams. Explore 72 garden plans in six botanical notebooks."
      },
      "ja": {
        "title": "花の小川",
        "description": "同じ花をつなぎ、小川ですべてのマスを満たそう。6冊の植物図案帳に72の庭が待っています。"
      },
      "ko": {
        "title": "꽃내음 연결",
        "description": "같은 꽃을 잇고 시냇물로 모든 칸을 채워요. 여섯 권의 식물 도감에서 72개의 정원 도안을 풀어 보세요."
      },
      "fr": {
        "title": "Ruisseaux en fleurs",
        "description": "Reliez les fleurs identiques et remplissez chaque case de ruisseaux. Découvrez 72 jardins dans six carnets botaniques."
      },
      "de": {
        "title": "Blütenbäche",
        "description": "Verbinde gleiche Blüten und fülle jedes Feld mit Bächen. Entdecke 72 Gartenpläne in sechs botanischen Heften."
      },
      "es": {
        "title": "Arroyos en flor",
        "description": "Une flores iguales y llena cada casilla de arroyos. Explora 72 jardines en seis cuadernos botánicos."
      },
      "pt-BR": {
        "title": "Riachos em Flor",
        "description": "Ligue flores iguais e preencha cada casa com riachos. Explore 72 jardins em seis cadernos botânicos."
      }
    },
    "compositeScore": 92,
    "order": 174
  },
  {
    "title": "雪庭寻光",
    "description": "带小企鹅滑过雪庭，收齐光籽再归巢。六册七十二庭，把每一次转弯走成温暖的回家路。",
    "path": "./games/snowlight-slide/index.html",
    "category": "解谜",
    "color": "#fbedda",
    "cover": "./games/snowlight-slide/cover-art-v2.webp",
    "locales": {
      "en": {
        "title": "Snowlight Slide",
        "description": "Guide a little penguin across 72 snowy gardens. Gather every light seed, plan your stops, and find the way home."
      },
      "ja": {
        "title": "雪庭のひかり",
        "description": "小さなペンギンと七十二の雪庭へ。光の種を集め、止まる場所を考えて、灯りの待つ家へ帰ろう。"
      },
      "ko": {
        "title": "눈뜰의 빛",
        "description": "작은 펭귄과 72개의 눈뜰을 미끄러져요. 빛 씨앗을 모으고 멈출 곳을 계획해 따뜻한 집으로 돌아가세요."
      },
      "fr": {
        "title": "Lueurs sur la neige",
        "description": "Guidez un petit manchot dans 72 jardins enneigés. Récoltez les graines lumineuses et préparez votre retour au chalet."
      },
      "de": {
        "title": "Licht im Schneegarten",
        "description": "Begleite einen kleinen Pinguin durch 72 Schneegärten. Sammle Lichtsamen, plane deine Halte und finde den Weg nach Hause."
      },
      "es": {
        "title": "Luces en la nieve",
        "description": "Guía a un pequeño pingüino por 72 jardines nevados. Recoge semillas de luz, planea tus paradas y vuelve a casa."
      },
      "pt-BR": {
        "title": "Luzes no jardim de neve",
        "description": "Guie um pequeno pinguim por 72 jardins de neve. Colha sementes de luz, planeje as paradas e encontre o caminho de casa."
      }
    },
    "compositeScore": 92,
    "order": 175
  },
  {
    title: "合成小兔",
    description: "投下小兔，让两只一样的小兔碰一碰、长大一级。连锁得分，挑战十级月亮兔。",
    path: "./games/rabbit-merge/index.html",
    lobbyRank: 26,
    category: "休闲",
    color: "#fdf3dd",
    cover: "./games/rabbit-merge/cover-art-v2.webp",
    order: 177,
    locales: {
      en: { title: "Bunny Merge", description: "Drop matching bunnies to make them grow. Chain merges and aim for the level-10 Moon Bunny." },
      ja: { title: "うさぎ合体", description: "同じうさぎを落として、くっつけて大きくしよう。連鎖で得点を重ねてレベル10の月うさぎを目指そう。" },
      ko: { title: "토끼 합치기", description: "같은 토끼를 떨어뜨려 합치고 더 크게 키워요. 연속으로 합쳐 점수를 내고 10단계 달토끼에 도전하세요." },
      fr: { title: "Petits lapins", description: "Lâchez des lapins et faites grandir les paires identiques. Enchaînez les fusions et visez le lapin lunaire de niveau 10." },
      de: { title: "Hasen-Mix", description: "Lass Häschen fallen und vereine gleiche Paare. Baue Ketten auf und erreiche den Mondhasen auf Stufe 10." },
      es: { title: "Conejitos", description: "Suelta conejitos y une parejas iguales para que crezcan. Encadena fusiones hasta el conejo lunar de nivel 10." },
      'pt-BR': { title: "Coelhinhos", description: "Solte e junte coelhinhos iguais para que cresçam. Faça sequências até chegar ao coelho lunar de nível 10." }
    }
  },
  {
    title: "纸上马戏团",
    description: "骑狮子穿双火圈，走钢索、跳彩球，再来一场空中飞人。带小兔在十二场演出中收集星星。",
    path: "./games/paper-circus/index.html",
    category: "动作",
    color: "#fdf1dc",
    cover: "./games/paper-circus/cover-art-v2.webp",
    compositeScore: 92.0,
    order: 178,
    locales: {
      en: { title: "Paper Circus", description: "Ride through fire hoops, walk the high wire, hop across balls and flip on the trapeze. Win stars in twelve shows." },
      ja: { title: "紙のサーカス", description: "火の輪くぐり、綱渡り、玉跳び、空中ブランコ。ウサギと十二の公演で星を集めよう。" },
      ko: { title: "종이 서커스", description: "불의 고리, 줄타기, 공 뛰기, 공중그네까지! 토끼와 함께 열두 공연에서 별을 모아요." },
      fr: { title: "Cirque de papier", description: "Cercles de feu, fil tendu, ballons et trapèze. Aidez le lapin à gagner des étoiles dans douze numéros." },
      de: { title: "Papierzirkus", description: "Feuerringe, Hochseil, Ballsprünge und Trapez. Sammle mit dem Hasen Sterne in zwölf Shows." },
      es: { title: "Circo de papel", description: "Aros de fuego, cuerda floja, pelotas y trapecio. Ayuda al conejo a ganar estrellas en doce funciones." },
      'pt-BR': { title: "Circo de papel", description: "Aros de fogo, corda bamba, bolas e trapézio. Ajude o coelho a ganhar estrelas em doze apresentações." }
    }
  },
  {
    title: "女神的衣橱",
    description: "挑妆发，试衣裙，在八处水彩布景里拍下你的时装写真。",
    path: "./games/goddess-wardrobe/index.html",
    category: "休闲",
    color: "#fdeeda",
    cover: "./games/goddess-wardrobe/cover-art-v2.webp",
    order: 179,
    locales: {
      en: { title: "Goddess Wardrobe", description: "Style hair, makeup and outfits, then take portraits in eight watercolor settings." },
      ja: { title: "女神のクローゼット", description: "髪型やメイク、服を選んで、八つの水彩の背景で写真を撮ろう。" },
      ko: { title: "여신의 옷장", description: "헤어와 메이크업, 의상을 고르고 여덟 가지 수채화 배경에서 사진을 찍어요." },
      fr: { title: "Dressing de déesse", description: "Choisissez coiffure, maquillage et tenue puis posez dans huit décors à l’aquarelle." },
      de: { title: "Göttinnenschrank", description: "Wähle Frisur, Make-up und Mode und fotografiere deinen Look vor acht Aquarellkulissen." },
      es: { title: "Armario de diosa", description: "Elige peinado, maquillaje y ropa y saca fotos en ocho escenarios de acuarela." },
      'pt-BR': { title: "Closet da deusa", description: "Escolha penteado, maquiagem e roupas e tire fotos em oito cenários de aquarela." }
    }
  },
  {
    title: "小鸟让一让",
    description: "看鸟喙指向哪儿，点一下，让前方空着的小鸟先飞走。",
    searchAliases: ["单指精选", "One-Touch Picks", "小鸟飞走", "箭头"],
    path: "./games/bird-parade/index.html",
    category: "益智",
    color: "#fdf2df",
    cover: "./games/bird-parade/cover-art-v2.webp",
    compositeScore: 90.8,
    order: 180,
    locales: {
      en: { title: "Bird Parade", description: "Follow the beaks. Tap a bird with a clear path to let it fly away." },
      ja: { title: "小鳥のパレード", description: "くちばしの向きを見て、前が空いている小鳥からタップして飛ばそう。" },
      ko: { title: "새들의 행진", description: "부리가 향한 쪽이 비어 있는 새부터 톡톡 눌러 날려 보내세요." },
      fr: { title: "Volée d’oiseaux", description: "Suivez les becs du regard et touchez les oiseaux qui ont le champ libre." },
      de: { title: "Vogelparade", description: "Wohin zeigt der Schnabel? Tippe Vögel mit freier Flugbahn an." },
      es: { title: "Desfile de aves", description: "Fíjate en los picos y toca los pájaros que tengan el camino libre." },
      'pt-BR': { title: "Desfile de aves", description: "Siga a direção dos bicos e toque nos passarinhos com o caminho livre." }
    }
  },
  {
    title: "染色花田",
    description: "轻点色印，让花田一圈圈铺开。试试几步能让满园花朵同色。",
    searchAliases: ["单指精选", "One-Touch Picks", "染色", "漫水填充"],
    path: "./games/ink-bloom/index.html",
    category: "益智",
    color: "#fff2df",
    cover: "./games/ink-bloom/cover-art-v2.webp",
    compositeScore: 90.8,
    order: 181,
    locales: {
      en: { title: "Ink Bloom", description: "Tap a color to spread it to neighboring flowers. How few taps can tint the whole garden?" },
      ja: { title: "花畑染め", description: "色を選んで隣の花へ広げよう。何手で花畑を一色にできるかな？" },
      ko: { title: "꽃밭 물들이기", description: "색을 골라 이웃한 꽃까지 물들여 보세요. 몇 번 만에 한 색으로 만들 수 있을까요?" },
      fr: { title: "Fleurs d’encre", description: "Touchez une couleur pour la répandre de fleur en fleur. Unifiez le jardin en un minimum de coups." },
      de: { title: "Blütenfarben", description: "Wähle eine Farbe und färbe die Nachbarblüten mit. Wie wenige Züge brauchst du für den ganzen Garten?" },
      es: { title: "Flores de tinta", description: "Elige un color y extiéndelo de flor en flor. Tiñe el jardín en el menor número de pasos." },
      'pt-BR': { title: "Flores de tinta", description: "Escolha uma cor e espalhe-a de flor em flor. Pinte o jardim com o mínimo de toques." }
    }
  },
  {
    title: "莓果圈圈",
    description: "划过相邻的同种莓果，围成一圈，就能收走整盘同款。",
    searchAliases: ["单指精选", "One-Touch Picks", "连线消除"],
    path: "./games/berry-loop/index.html",
    category: "休闲",
    color: "#fdf0de",
    cover: "./games/berry-loop/cover-art-v2.webp",
    compositeScore: 92.0,
    order: 182,
    locales: {
      en: { title: "Berry Loop", description: "Link neighboring berries of one kind. Close a loop to pick every berry of that kind." },
      ja: { title: "ベリーのわっか", description: "同じベリーを隣どうしつなごう。輪にすれば、同じ種類をまとめて収穫！" },
      ko: { title: "베리 고리", description: "같은 열매를 이웃끼리 이으세요. 고리를 만들면 그 열매를 전부 딸 수 있어요." },
      fr: { title: "Boucle de baies", description: "Reliez les baies voisines de même sorte. Fermez la boucle pour les cueillir toutes." },
      de: { title: "Beerenkreis", description: "Verbinde gleiche Beeren nebeneinander. Schließe den Kreis und pflücke alle dieser Sorte." },
      es: { title: "Aro de bayas", description: "Une bayas iguales que estén juntas. Cierra el círculo para recoger todas las de ese tipo." },
      'pt-BR': { title: "Laço de frutas", description: "Ligue as frutinhas iguais que estão lado a lado. Feche o círculo e colha todas daquele tipo." }
    }
  },
  {
    title: "沙丘引泉",
    description: "用手指在沙里挖条水渠，把清泉引到花盆里，看小花绽放。",
    searchAliases: ["单指精选", "One-Touch Picks", "挖沙", "引水"],
    path: "./games/sand-springs/index.html",
    category: "解谜",
    color: "#fdf0de",
    cover: "./games/sand-springs/cover-art-v2.webp",
    compositeScore: 91.8,
    order: 183,
    locales: {
      en: { title: "Dune Springs", description: "Dig channels in the sand and guide spring water to the pots to make the flowers bloom." },
      ja: { title: "砂丘の泉", description: "指で砂に水路を掘り、植木鉢まで水を届けて花を咲かせよう。" },
      ko: { title: "모래 언덕의 샘", description: "모래에 물길을 파서 화분까지 샘물을 보내고 꽃을 피워 보세요." },
      fr: { title: "Sources des dunes", description: "Creusez des rigoles dans le sable pour arroser les pots et faire éclore les fleurs." },
      de: { title: "Dünenquellen", description: "Grabe Rinnen in den Sand und leite das Wasser zu den Töpfen, bis die Blumen blühen." },
      es: { title: "Manantial de las dunas", description: "Cava canales en la arena y lleva el agua a las macetas para que florezcan." },
      'pt-BR': { title: "Nascentes nas dunas", description: "Abra canais na areia e leve a água até os vasos para as flores desabrocharem." }
    }
  },
  {
    title: "巷口投篮",
    description: "朝篮筐轻轻一划，擦板也好，空心也好，看看能连进几球。",
    searchAliases: ["单指精选", "One-Touch Picks", "篮球"],
    path: "./games/hoop-alley/index.html",
    category: "动作",
    color: "#fdeed6",
    cover: "./games/hoop-alley/cover-art-v2.webp",
    compositeScore: 91.3,
    order: 184,
    locales: {
      en: { title: "Alley Hoops", description: "Swipe toward the hoop. Bank it in or hit a clean swish to keep the streak going." },
      ja: { title: "路地裏バスケ", description: "リングに向かってスワイプ。ボードを使う？ 直接決める？ 連続ゴールに挑戦しよう。" },
      ko: { title: "골목 농구", description: "골대를 향해 손끝을 밀어 보세요. 백보드를 맞히거나 깔끔하게 넣어 연속 골에 도전하세요." },
      fr: { title: "Paniers de rue", description: "Glissez vers le panier. Avec ou sans la planche, enchaînez les tirs réussis." },
      de: { title: "Gassenbasketball", description: "Wische zum Korb. Triff direkt oder über das Brett. Wie lang wird deine Serie?" },
      es: { title: "Canastas de calle", description: "Desliza hacia el aro. Con tablero o sin él, ¿cuántas seguidas puedes encestar?" },
      'pt-BR': { title: "Basquete de rua", description: "Deslize em direção à cesta. Com ou sem tabela, quantas você acerta em sequência?" }
    }
  },
  {
    title: "小镇道岔",
    description: "轻点道岔改变路线，把一列列小火车送到标记相同的车站。",
    searchAliases: ["单指精选", "One-Touch Picks", "铁路", "火车"],
    path: "./games/switchyard/index.html",
    category: "策略",
    color: "#fdf1dc",
    cover: "./games/switchyard/cover-art-v2.webp",
    compositeScore: 90.0,
    order: 185,
    locales: {
      en: { title: "Town Switchyard", description: "Tap the switches to guide each little train to the station with its matching symbol." },
      ja: { title: "町の分岐線", description: "分岐をタップして線路を切り替え、列車を同じ印の駅へ導こう。" },
      ko: { title: "마을 기찻길", description: "분기점을 눌러 선로를 바꾸고 열차를 같은 표식의 역으로 보내세요." },
      fr: { title: "Aiguillages du village", description: "Touchez les aiguillages pour guider chaque train vers la gare portant le même symbole." },
      de: { title: "Kleine Weichenstadt", description: "Tippe auf die Weichen und leite jeden Zug zum Bahnhof mit dem passenden Zeichen." },
      es: { title: "Vías del pueblo", description: "Toca los desvíos para guiar cada tren a la estación con el mismo símbolo." },
      'pt-BR': { title: "Trilhos da vila", description: "Toque nos desvios para guiar cada trem até a estação com o mesmo símbolo." }
    }
  },
  {
    title: "指尖陶坊",
    description: "指尖推一推，拉出喜欢的器形。挑好釉色，开窑收藏自己的陶器。",
    searchAliases: ["单指精选", "One-Touch Picks", "陶艺", "拉坯"],
    path: "./games/clay-studio/index.html",
    category: "休闲",
    color: "#fdf2df",
    cover: "./games/clay-studio/cover-art-v2.webp",
    compositeScore: 93.0,
    order: 186,
    locales: {
      en: { title: "Clay Studio", description: "Shape clay with your fingertip, pick a glaze and fire a new piece for your collection." },
      ja: { title: "指先の陶房", description: "指先で器の形を整え、釉薬を選んで焼き上げよう。作品は自分の棚へ。" },
      ko: { title: "손끝 도예실", description: "손끝으로 그릇을 빚고 유약을 골라 구워 보세요. 완성한 작품을 선반에 모아 보세요." },
      fr: { title: "Atelier de poterie", description: "Modelez l’argile du bout du doigt, choisissez un émail et faites cuire votre création." },
      de: { title: "Töpferstube", description: "Forme den Ton mit dem Finger, wähle eine Glasur und brenne dein eigenes Stück." },
      es: { title: "Taller de barro", description: "Moldea el barro con el dedo, elige un esmalte y hornea una pieza para tu colección." },
      'pt-BR': { title: "Ateliê de barro", description: "Molde a argila com o dedo, escolha um esmalte e leve sua peça ao forno para a coleção." }
    }
  },
  {
    title: "拼布小铺",
    description: "把布片拖进绣框，拼满整行或整列就能消去。试试一次缝出十字。",
    searchAliases: ["单指精选", "One-Touch Picks", "方块消除"],
    path: "./games/quilt-patches/index.html",
    category: "益智",
    color: "#fdf1dc",
    cover: "./games/quilt-patches/cover-art-v2.webp",
    compositeScore: 92.0,
    order: 187,
    locales: {
      en: { title: "Quilt Shop", description: "Drag patches into the frame. Fill rows or columns to clear them, or stitch a cross to clear both." },
      ja: { title: "キルト工房", description: "布を枠にはめて、縦か横の一列をそろえて消そう。十字なら一度に両方！" },
      ko: { title: "퀼트 공방", description: "천 조각을 끌어다 가로나 세로 한 줄을 채워 없애세요. 십자로 맞추면 두 줄이 한꺼번에 사라져요." },
      fr: { title: "Atelier quilt", description: "Glissez les chutes dans le cadre. Complétez une ligne ou une colonne, ou les deux en croix." },
      de: { title: "Quiltstube", description: "Ziehe Stoffstücke in den Rahmen. Fülle Reihen oder Spalten und löse mit einem Kreuz beide auf." },
      es: { title: "Taller de retales", description: "Arrastra retales al bastidor. Completa filas o columnas para borrarlas, o forma una cruz." },
      'pt-BR': { title: "Ateliê de quilt", description: "Arraste retalhos para o bastidor. Complete linhas ou colunas para removê-las, ou faça uma cruz." }
    }
  },
  {
    title: "画里找不同",
    description: "两幅小画看起来一样？点出悄悄变了样的地方。",
    searchAliases: ["单指精选", "One-Touch Picks", "找茬"],
    path: "./games/twin-sketch/index.html",
    category: "休闲",
    color: "#fdf2df",
    cover: "./games/twin-sketch/cover-art-v2.webp",
    compositeScore: 90.0,
    order: 188,
    locales: {
      en: { title: "Spot the Difference", description: "These two sketches look alike. Tap the little details that changed." },
      ja: { title: "絵のまちがい探し", description: "そっくりな二枚の絵。こっそり変わったところをタップしよう。" },
      ko: { title: "그림 속 다른 곳 찾기", description: "똑같아 보이는 두 그림에서 살짝 달라진 곳을 찾아 눌러 보세요." },
      fr: { title: "Jeu des différences", description: "Deux dessins presque identiques. Touchez les petits détails qui ont changé." },
      de: { title: "Finde die Unterschiede", description: "Zwei fast gleiche Bilder. Tippe auf die kleinen Unterschiede." },
      es: { title: "Busca las diferencias", description: "Dos dibujos casi idénticos. Toca los detalles que han cambiado." },
      'pt-BR': { title: "Jogo das diferenças", description: "Dois desenhos quase iguais. Toque nos detalhes que mudaram." }
    }
  },
  {
    title: "海豚逐浪",
    description: "按住下潜，松手跃出海面。带小海豚一口气穿过星环。",
    searchAliases: ["单指精选", "One-Touch Picks", "跳跃"],
    path: "./games/dolphin-bay/index.html",
    category: "动作",
    color: "#fcf1de",
    cover: "./games/dolphin-bay/cover-art-v2.webp",
    compositeScore: 91.3,
    order: 189,
    locales: {
      en: { title: "Dolphin Bay", description: "Hold to dive and release to leap. Guide your dolphin through a string of star rings." },
      ja: { title: "イルカの波乗り", description: "長押しで潜り、離してジャンプ。イルカと一緒に星の輪をくぐろう。" },
      ko: { title: "돌고래의 파도 타기", description: "꾹 눌러 잠수하고 손을 떼서 뛰어올라요. 돌고래와 함께 별 고리를 통과하세요." },
      fr: { title: "Dauphin sur la vague", description: "Maintenez pour plonger, relâchez pour bondir et traversez les anneaux étoilés." },
      de: { title: "Delfinritt", description: "Halte zum Tauchen gedrückt und lass zum Springen los. Gleite durch die Sternenringe." },
      es: { title: "Delfín sobre las olas", description: "Mantén pulsado para bucear y suelta para saltar. Atraviesa los aros de estrellas." },
      'pt-BR': { title: "Golfinho nas ondas", description: "Segure para mergulhar e solte para saltar. Passe pelos aros de estrelas." }
    }
  },
  {
    title: "纽扣拆拆屋",
    description: "点下螺钉，按花色装进盒子。留好空位，让木片一层层落下。",
    searchAliases: ["单指新作", "One-Touch 17", "拆螺丝", "螺钉"],
    path: "./games/button-boards/index.html",
    category: "解谜",
    color: "#fdefd8",
    cover: "./games/button-boards/cover-art-v2.webp",
    compositeScore: 93.8,
    order: 190,
    locales: {
      en: { title: "Button Workshop", description: "Tap screws to sort them into matching boxes. Save a few spaces as the boards tumble away." },
      ja: { title: "ボタン工房", description: "ネジをタップして同じ印の箱へ。空きを残しながら板を一枚ずつ外そう。" },
      ko: { title: "단추 공방", description: "나사를 눌러 같은 무늬 상자에 담으세요. 빈칸을 남기며 나무판을 하나씩 떼어 내요." },
      fr: { title: "Atelier de boutons", description: "Touchez les vis pour les ranger par motif. Gardez de la place pour libérer chaque planche." },
      de: { title: "Knopfwerkstatt", description: "Tippe Schrauben an und sortiere sie nach Muster. Lass Platz, bis alle Brettchen fallen." },
      es: { title: "Taller de botones", description: "Toca los tornillos y guárdalos por dibujo. Deja huecos libres para soltar las tablas." },
      'pt-BR': { title: "Ateliê de botões", description: "Toque nos parafusos e separe por estampa. Deixe espaços livres para soltar as tábuas." }
    }
  },
  {
    title: "零食整理铺",
    description: "挪一挪架上的零食，凑齐三件同款就打包。看看后排还藏着什么。",
    searchAliases: ["单指新作", "One-Touch 17", "整理货架", "收纳"],
    path: "./games/snack-shelves/index.html",
    category: "益智",
    color: "#fdf2df",
    cover: "./games/snack-shelves/cover-art-v2.webp",
    compositeScore: 93.0,
    order: 191,
    locales: {
      en: { title: "Snack Shelves", description: "Move snacks between shelves. Pack three of a kind together to uncover the next row." },
      ja: { title: "おやつ整理店", description: "おやつを移して、同じものを三つそろえよう。奥には何が隠れているかな？" },
      ko: { title: "간식 정리 가게", description: "간식을 옮겨 같은 종류 세 개를 모아 포장하세요. 뒤에는 뭐가 숨어 있을까요?" },
      fr: { title: "Pause goûter", description: "Déplacez les goûters pour en emballer trois identiques et révéler la rangée suivante." },
      de: { title: "Naschladen", description: "Schiebe die Snacks ins Regal. Packe drei gleiche zusammen und entdecke, was dahinter liegt." },
      es: { title: "Dulce orden", description: "Mueve los dulces. Reúne tres iguales para empaquetarlos y descubrir la fila de atrás." },
      'pt-BR': { title: "Loja de lanches", description: "Mova os doces. Junte três iguais para embalar e revelar o que ficou atrás." }
    }
  },
  {
    title: "郊游小巴",
    description: "看看谁排在队首，点一辆小巴来接。车位有限，坐满一车再走。",
    searchAliases: ["单指新作", "One-Touch 17", "巴士", "乘车"],
    path: "./games/picnic-bus/index.html",
    category: "策略",
    color: "#fdf1de",
    cover: "./games/picnic-bus/cover-art-v2.webp",
    compositeScore: 93.0,
    order: 192,
    locales: {
      en: { title: "Picnic Bus", description: "Check the front of the queue and call a matching bus. Parking is tight, and only full buses leave." },
      ja: { title: "遠足バス", description: "先頭の動物に合うバスを呼ぼう。乗り場の数に気をつけて、満員で出発！" },
      ko: { title: "소풍 버스", description: "줄 맨 앞 동물에 맞는 버스를 부르세요. 정류장은 좁고 버스는 꽉 차야 출발해요." },
      fr: { title: "Bus pique-nique", description: "Appelez le bon bus pour le premier animal de la file. Les places sont rares et le bus part une fois plein." },
      de: { title: "Picknickbus", description: "Wer steht vorne? Hol den passenden Bus. Der Platz ist knapp und nur volle Busse fahren ab." },
      es: { title: "Bus de excursión", description: "Llama al autobús que necesita el primero de la fila. Hay pocas plazas y solo salen los autobuses llenos." },
      'pt-BR': { title: "Ônibus de passeio", description: "Chame o ônibus certo para o primeiro da fila. Há poucas vagas e o ônibus só sai quando lota." }
    }
  },
  {
    title: "圈块菜园",
    description: "拖出长方形菜畦，每块只留一张数字牌。格数对上了，蔬菜就长出来。",
    searchAliases: ["单指新作", "One-Touch 17", "矩形分割", "菜地"],
    path: "./games/garden-plots/index.html",
    category: "益智",
    color: "#feefda",
    cover: "./games/garden-plots/cover-art-v2.webp",
    compositeScore: 93.8,
    order: 193,
    locales: {
      en: { title: "Garden Plots", description: "Draw rectangular beds with one sign each. Match the number of squares to the sign to grow vegetables." },
      ja: { title: "しかく畑", description: "一つの札を長方形で囲もう。マスの数を札の数字に合わせて野菜を育てよう。" },
      ko: { title: "네모 텃밭", description: "표지판이 하나씩 들어가게 직사각형 밭을 그리세요. 숫자와 칸 수가 맞으면 채소가 자라요." },
      fr: { title: "Carrés potagers", description: "Tracez des rectangles avec un seul panneau chacun. Faites correspondre le nombre de cases au chiffre indiqué." },
      de: { title: "Beet für Beet", description: "Ziehe rechteckige Beete mit je einem Schild. Stimmt die Zahl der Felder, wächst Gemüse." },
      es: { title: "Huerto a cuadros", description: "Traza rectángulos con un solo cartel. Haz que el número de casillas coincida con el del cartel." },
      'pt-BR': { title: "Horta em blocos", description: "Desenhe canteiros retangulares com uma placa em cada. O número da placa indica quantas casas usar." }
    }
  },
  {
    title: "小蛙踏荷",
    description: "点荷叶，让小蛙跳过去。跳走后叶片会沉，踏遍荷塘再去找荷花。",
    searchAliases: ["单指新作", "One-Touch 17", "青蛙", "荷叶"],
    path: "./games/pond-steps/index.html",
    category: "解谜",
    color: "#fdf1dc",
    cover: "./games/pond-steps/cover-art-v2.webp",
    compositeScore: 92.0,
    order: 194,
    locales: {
      en: { title: "Pond Steps", description: "Tap a lily pad to jump. Each pad sinks behind you. Visit them all before landing on the lotus." },
      ja: { title: "カエルの蓮渡り", description: "葉をタップしてジャンプ。離れた葉は沈むよ。全部の葉を渡ってハスの花へ行こう。" },
      ko: { title: "개구리의 연잎 여행", description: "연잎을 눌러 뛰어가세요. 떠난 잎은 가라앉아요. 모든 잎을 밟고 연꽃에 도착하세요." },
      fr: { title: "De feuille en feuille", description: "Touchez une feuille pour sauter. Elle coule après votre départ. Passez sur toutes les feuilles avant de rejoindre le lotus." },
      de: { title: "Frosch am Teich", description: "Tippe ein Blatt zum Springen an. Hinter dir sinkt es. Besuche alle Blätter und erreiche die Lotusblüte." },
      es: { title: "Saltos en el estanque", description: "Toca una hoja para saltar. Se hundirá al dejarla. Pasa por todas antes de llegar al loto." },
      'pt-BR': { title: "Saltos na lagoa", description: "Toque numa folha para pular. Ela afunda quando você sai. Passe por todas antes de chegar à flor de lótus." }
    }
  },
  {
    title: "萤火回声",
    description: "看萤火虫把灯笼一盏盏点亮，再按刚才的顺序点一遍。",
    searchAliases: ["单指新作", "One-Touch 17", "记忆", "顺序"],
    path: "./games/lantern-echo/index.html",
    category: "休闲",
    color: "#fcf1de",
    cover: "./games/lantern-echo/cover-art-v2.webp",
    compositeScore: 90.3,
    order: 195,
    locales: {
      en: { title: "Firefly Echo", description: "Watch the fireflies light the lanterns. Tap them in the same order." },
      ja: { title: "ホタルのこだま", description: "ホタルが灯すちょうちんを見て、同じ順番にタップしよう。" },
      ko: { title: "반딧불 메아리", description: "반딧불이가 등을 밝히는 순서를 보고 그대로 눌러 보세요." },
      fr: { title: "Écho de luciole", description: "Regardez les lucioles allumer les lanternes, puis touchez-les dans le même ordre." },
      de: { title: "Leuchtecho", description: "Merke dir, wie die Glühwürmchen die Laternen anzünden. Tippe sie in derselben Reihenfolge an." },
      es: { title: "Eco de luciérnaga", description: "Mira cómo las luciérnagas encienden los faroles y tócalos en el mismo orden." },
      'pt-BR': { title: "Eco do vagalume", description: "Veja os vaga-lumes acenderem as lanternas e toque nelas na mesma ordem." }
    }
  },
  {
    title: "松果保龄球",
    description: "向前一划，滚出一记弧线球。挑战林间残局，试试一球全倒。",
    searchAliases: ["单指新作", "One-Touch 17", "保龄球", "全中"],
    path: "./games/acorn-bowling/index.html",
    category: "动作",
    color: "#fdf1dc",
    cover: "./games/acorn-bowling/cover-art-v2.webp",
    compositeScore: 94.3,
    order: 196,
    locales: {
      en: { title: "Acorn Bowling", description: "Swipe to roll a curve through the forest lanes. Clear tricky pin layouts in one shot." },
      ja: { title: "どんぐりボウリング", description: "スワイプでカーブをかけよう。森のレーンに並んだピンを一投で倒せるかな？" },
      ko: { title: "도토리 볼링", description: "손끝으로 공을 휘어 굴리세요. 숲속 레인의 핀을 한 번에 모두 쓰러뜨려 보세요." },
      fr: { title: "Bowling des bois", description: "Glissez pour donner de l’effet à la boule. Faites tomber toutes les quilles de la forêt en un lancer." },
      de: { title: "Eichel-Bowling", description: "Gib der Kugel mit einem Wisch etwas Drall. Triff alle Kegel auf der Waldbahn mit einem Wurf." },
      es: { title: "Bolos de bellota", description: "Desliza para lanzar con efecto y derriba todos los bolos del bosque de una sola tirada." },
      'pt-BR': { title: "Boliche de bolotas", description: "Deslize para fazer uma curva e derrube todos os pinos da floresta de uma só vez." }
    }
  },
  {
    title: "猫爪冰球",
    description: "拖动猫爪守住球门，借边墙反弹，把冰球送进对面的球门。",
    searchAliases: ["单指新作", "One-Touch 17", "空气曲棍球", "冰球"],
    path: "./games/ice-paws/index.html",
    category: "动作",
    color: "#fdf2df",
    cover: "./games/ice-paws/cover-art-v2.webp",
    compositeScore: 94.3,
    order: 197,
    locales: {
      en: { title: "Ice Paws", description: "Drag your paw to defend the goal. Bank the puck off the sides to score." },
      ja: { title: "肉球ホッケー", description: "猫の手を動かしてゴールを守り、壁の跳ね返りを使ってシュート！" },
      ko: { title: "냥발 하키", description: "고양이 발을 끌어 골대를 지키고 벽에 퍽을 튕겨 득점하세요." },
      fr: { title: "Pattes sur glace", description: "Glissez la patte pour défendre le but et faites rebondir le palet sur les côtés pour marquer." },
      de: { title: "Pfotenhockey", description: "Ziehe die Pfote vor dein Tor und spiele den Puck über die Bande ins gegnerische Tor." },
      es: { title: "Hockey gatuno", description: "Arrastra la patita para defender y haz rebotar el disco en los laterales para marcar." },
      'pt-BR': { title: "Hóquei felino", description: "Arraste a patinha para defender e rebata o disco nas laterais para fazer gol." }
    }
  },
  {
    title: "翻转小快递",
    description: "点一下就能跑上天花板。上下翻转躲过路障，收齐沿路的小包裹。",
    searchAliases: ["单指新作", "One-Touch 17", "重力", "跑酷"],
    path: "./games/ceiling-run/index.html",
    category: "动作",
    color: "#fdf0da",
    cover: "./games/ceiling-run/cover-art-v2.webp",
    compositeScore: 92.0,
    order: 198,
    locales: {
      en: { title: "Flip Courier", description: "Tap to run on the ceiling. Flip between floor and ceiling to dodge obstacles and collect parcels." },
      ja: { title: "くるりん配達便", description: "タップで天井へ。床と天井を行き来して障害物をよけ、荷物を集めよう。" },
      ko: { title: "뒤집기 택배", description: "한 번 눌러 천장을 달려요. 위아래로 뒤집어 장애물을 피하고 소포를 모으세요." },
      fr: { title: "Livraison salto", description: "Touchez pour courir au plafond. Changez de côté pour éviter les obstacles et ramasser les colis." },
      de: { title: "Salto-Kurier", description: "Tippe, um an der Decke zu laufen. Wechsle die Seite, weiche Hindernissen aus und sammle Pakete." },
      es: { title: "Correo al revés", description: "Toca para correr por el techo. Cambia de lado, esquiva obstáculos y recoge paquetes." },
      'pt-BR': { title: "Entrega de ponta-cabeça", description: "Toque para correr no teto. Alterne entre chão e teto para desviar dos obstáculos e coletar pacotes." }
    }
  },
  {
    title: "云朵救援队",
    description: "在小动物脚下划一道软云，调好角度，把它弹回浮岛上的家。",
    searchAliases: ["单指新作", "One-Touch 17", "弹跳", "画线"],
    path: "./games/cloud-rescue/index.html",
    category: "动作",
    color: "#fdf1dc",
    cover: "./games/cloud-rescue/cover-art-v2.webp",
    compositeScore: 91.8,
    order: 199,
    locales: {
      en: { title: "Cloud Rescue", description: "Draw a bouncy cloud beneath each falling friend. Angle it just right to bounce them home." },
      ja: { title: "雲の救助隊", description: "落ちてくる動物の下に雲を描こう。角度を合わせて、空に浮かぶ家まで弾ませてね。" },
      ko: { title: "구름 구조대", description: "떨어지는 동물 아래에 구름을 그리세요. 각도를 맞춰 집까지 튕겨 보내세요." },
      fr: { title: "Secours des nuages", description: "Dessinez un nuage sous chaque animal. Inclinez-le pour le faire rebondir jusqu’à sa maison." },
      de: { title: "Wolkenrettung", description: "Zeichne unter jedem Tier eine federnde Wolke. Mit dem richtigen Winkel springt es nach Hause." },
      es: { title: "Rescate en las nubes", description: "Dibuja una nube bajo cada animalito. Ajusta el ángulo para que rebote hasta su casa." },
      'pt-BR': { title: "Resgate nas nuvens", description: "Desenhe uma nuvem sob cada bichinho. Acerte o ângulo para que ele quique até em casa." }
    }
  },
  {
    title: "小小剪纸铺",
    description: "沿折好的纸画一道剪口，展开看窗花。也可以自己设计，收进作品册。",
    searchAliases: ["单指新作", "One-Touch 17", "窗花", "对称"],
    path: "./games/paper-lace/index.html",
    category: "休闲",
    color: "#fcecd2",
    cover: "./games/paper-lace/cover-art-v2.webp",
    compositeScore: 94.3,
    order: 200,
    locales: {
      en: { title: "Little Paper Cuts", description: "Trace a cut on folded paper and unfold a symmetrical design. Save your creations in an album." },
      ja: { title: "ちいさな切り絵屋", description: "折った紙に切り込みを描いて広げよう。オリジナルの切り紙も作品帳に残せるよ。" },
      ko: { title: "작은 종이 공방", description: "접은 종이에 자를 선을 그리고 펼쳐 보세요. 직접 만든 무늬도 작품집에 담아 보세요." },
      fr: { title: "Atelier de découpe", description: "Tracez une découpe sur le papier plié et dépliez le motif. Conservez vos créations dans un album." },
      de: { title: "Kleine Papierkunst", description: "Zeichne einen Schnitt ins gefaltete Papier und klappe das Muster auf. Sammle eigene Entwürfe im Album." },
      es: { title: "Taller de papel", description: "Traza un corte en el papel doblado y despliega el dibujo. Guarda tus diseños en el álbum." },
      'pt-BR': { title: "Ateliê de papel", description: "Trace um recorte no papel dobrado e abra para ver o desenho. Guarde suas criações no álbum." }
    }
  },
  {
    title: "蛋糕分一分",
    description: "先试试一刀平分，再按指定比例切出大小两块。小心别碰到糖星！",
    searchAliases: ["单指新作", "One-Touch 17", "平分", "一刀切"],
    path: "./games/cake-halves/index.html",
    category: "休闲",
    color: "#fdf1de",
    cover: "./games/cake-halves/cover-art-v2.webp",
    compositeScore: 92.0,
    order: 201,
    locales: {
      en: { title: "Cake for Two", description: "Start with equal halves, then slice to match the target proportions. Watch out for sugar stars!" },
      ja: { title: "ケーキわけっこ", description: "まずは半分こ。次はお手本の割合に合わせてひと切り。お砂糖の星はよけてね！" },
      ko: { title: "케이크 나누기", description: "처음엔 반으로, 다음엔 주어진 비율에 맞춰 한 번에 잘라요. 별사탕을 피해 보세요!" },
      fr: { title: "Gâteau à deux", description: "D’abord deux parts égales, puis des proportions à respecter. Évitez les étoiles en sucre !" },
      de: { title: "Kuchen für zwei", description: "Halbiere den Kuchen und triff dann die vorgegebenen Anteile mit einem Schnitt. Lass die Zuckersterne ganz!" },
      es: { title: "Pastel para dos", description: "Primero parte el pastel por la mitad. Luego sigue las proporciones indicadas sin cortar las estrellas de azúcar." },
      'pt-BR': { title: "Bolo para dois", description: "Primeiro divida o bolo ao meio. Depois siga as proporções indicadas sem cortar as estrelas de açúcar." }
    }
  },
  {
    title: "滚珠木迷宫",
    description: "拖动手指倾斜木盘，让玻璃珠滚过弯道，松手刹车，稳稳进洞。",
    searchAliases: ["单指新作", "One-Touch 17", "滚珠", "倾斜"],
    path: "./games/marble-maze/index.html",
    category: "动作",
    color: "#fdf0de",
    cover: "./games/marble-maze/cover-art-v2.webp",
    compositeScore: 93.0,
    order: 202,
    locales: {
      en: { title: "Marble Maze", description: "Drag to tilt the wooden board, release to brake and guide the marble around bends to the goal." },
      ja: { title: "木の玉ころがし", description: "ドラッグで木の板を傾け、離してブレーキ。ビー玉をゴールまで転がそう。" },
      ko: { title: "구슬 미로", description: "끌어서 나무판을 기울이고 손을 떼서 멈추세요. 구슬을 굴려 골인하세요." },
      fr: { title: "Labyrinthe à bille", description: "Glissez pour incliner le plateau et relâchez pour freiner. Guidez la bille jusqu’à l’arrivée." },
      de: { title: "Kugellabyrinth", description: "Ziehe zum Neigen und lass zum Bremsen los. Rolle die Murmel durch die Kurven ins Ziel." },
      es: { title: "Laberinto de canicas", description: "Arrastra para inclinar el tablero y suelta para frenar. Lleva la canica hasta la meta." },
      'pt-BR': { title: "Labirinto de bolinhas", description: "Arraste para inclinar o tabuleiro e solte para frear. Guie a bolinha até a chegada." }
    }
  },
  {
    title: "绒球碰碰消",
    description: "点一点收走相邻的同款绒球。看准落点，凑出更大一团再消。",
    searchAliases: ["单指新作", "One-Touch 17", "消除", "绒球"],
    path: "./games/puff-pops/index.html",
    category: "益智",
    color: "#fdf1dc",
    cover: "./games/puff-pops/cover-art-v2.webp",
    compositeScore: 93.8,
    order: 203,
    locales: {
      en: { title: "Puff Pops", description: "Tap a group of matching puffs to clear it. Plan how the others will fall to build bigger groups." },
      ja: { title: "もふもふポン", description: "同じ毛玉が集まったところをタップ。落ち方を読んで大きなかたまりを作ろう。" },
      ko: { title: "솜뭉치 팡팡", description: "같은 털뭉치가 모인 곳을 눌러 없애세요. 떨어지는 위치를 생각해 더 크게 모아 보세요." },
      fr: { title: "Pompons pop", description: "Touchez un groupe de pompons identiques pour le retirer. Anticipez les chutes pour former de grands groupes." },
      de: { title: "Wollknäuel", description: "Tippe gleiche Fellknäuel in Gruppen weg. Plane, wie die anderen fallen, und bilde größere Gruppen." },
      es: { title: "Bolas de lana", description: "Toca un grupo de pompones iguales para quitarlo. Anticipa cómo caerán los demás y forma grupos más grandes." },
      'pt-BR': { title: "Pompom Pop", description: "Toque em grupos de pompons iguais para removê-los. Preveja onde os outros vão cair e forme grupos maiores." }
    }
  },
  {
    title: "调色小画室",
    description: "挤几滴颜料，调出色样里的颜色，给一幅幅小画添上最后一笔。",
    searchAliases: ["单指新作", "One-Touch 17", "颜料", "配色"],
    path: "./games/paint-recipes/index.html",
    category: "休闲",
    color: "#fcecd1",
    cover: "./games/paint-recipes/cover-art-v2.webp",
    compositeScore: 93.3,
    order: 204,
    locales: {
      en: { title: "Little Paint Studio", description: "Mix drops of paint to match the swatch and add the finishing touches to each picture." },
      ja: { title: "小さなアトリエ", description: "絵の具を一滴ずつ混ぜて見本と同じ色を作り、小さな絵を仕上げよう。" },
      ko: { title: "작은 물감 공방", description: "물감을 한 방울씩 섞어 보기와 같은 색을 만들고 그림을 완성하세요." },
      fr: { title: "Petit atelier", description: "Mélangez quelques gouttes de peinture pour retrouver la couleur du modèle et terminer chaque dessin." },
      de: { title: "Kleines Atelier", description: "Mische die Farbe Tropfen für Tropfen nach der Vorlage und gib jedem Bild den letzten Pinselstrich." },
      es: { title: "Mi taller de color", description: "Mezcla gotas de pintura hasta igualar la muestra y da el toque final a cada dibujo." },
      'pt-BR': { title: "Ateliê de cores", description: "Misture gotas de tinta até chegar à cor da amostra e dê o toque final a cada desenho." }
    }
  },
  {
    title: "星球接力",
    description: "看准飞船的朝向，点一下飞离轨道，借下一颗星球的引力继续旅行。",
    searchAliases: ["单指新作", "One-Touch 17", "太空", "轨道"],
    path: "./games/orbit-hopper/index.html",
    category: "动作",
    color: "#fdf2e1",
    cover: "./games/orbit-hopper/cover-art-v2.webp",
    compositeScore: 92.0,
    order: 205,
    locales: {
      en: { title: "Orbit Hopper", description: "Watch your ship turn. Tap to leave orbit and catch a ride around the next planet." },
      ja: { title: "星めぐりリレー", description: "宇宙船の向きを見てタップ。軌道を離れ、次の星の引力に乗ろう。" },
      ko: { title: "별빛 릴레이", description: "우주선이 향하는 쪽을 보고 눌러 궤도를 벗어나세요. 다음 행성의 중력을 타고 떠나요." },
      fr: { title: "Relais spatial", description: "Observez la direction du vaisseau. Touchez pour quitter l’orbite et rejoindre la planète suivante." },
      de: { title: "Planetenstaffel", description: "Achte auf die Flugrichtung. Tippe, um die Umlaufbahn zu verlassen und den nächsten Planeten zu erreichen." },
      es: { title: "Relevo estelar", description: "Observa el rumbo de la nave. Toca para salir de la órbita y dejar que te atraiga el siguiente planeta." },
      'pt-BR': { title: "Salto orbital", description: "Observe a direção da nave. Toque para sair da órbita e aproveitar a gravidade do próximo planeta." }
    }
  },
  {
    title: "谁不一样",
    description: "耳朵翘起来了，还是尾巴打了个卷？点出那只与众不同的小动物。",
    searchAliases: ["单指新作", "One-Touch 17", "找不同", "找异类"],
    path: "./games/odd-buddies/index.html",
    category: "休闲",
    color: "#fcf2dc",
    cover: "./games/odd-buddies/cover-art-v2.webp",
    compositeScore: 90.8,
    order: 206,
    locales: {
      en: { title: "Odd Buddies", description: "A crooked ear or a curly tail? Tap the one animal that looks different from the rest." },
      ja: { title: "どの子が違う？", description: "耳の向きかな、しっぽの形かな？ 一匹だけ違う動物をタップしよう。" },
      ko: { title: "누가 다를까?", description: "쫑긋한 귀일까요, 꼬불꼬불한 꼬리일까요? 혼자만 다른 동물을 눌러 보세요." },
      fr: { title: "Qui est différent ?", description: "Une oreille dressée ou une queue en boucle ? Touchez le seul animal différent des autres." },
      de: { title: "Wer ist anders?", description: "Ein schiefes Ohr oder ein Ringelschwanz? Tippe das eine Tier an, das anders aussieht." },
      es: { title: "¿Quién es diferente?", description: "¿Una oreja levantada o una cola rizada? Toca el único animal distinto de los demás." },
      'pt-BR': { title: "Quem é diferente?", description: "Uma orelha em pé ou um rabo enrolado? Toque no único bichinho diferente dos outros." }
    }
  },
  // 精品十款 · 2026-12-15
  {
    title: "黑洞大吞噬",
    description: "拖动黑洞，从铅笔一路吞到钟楼。追着金星挑战限时连吞，或悠闲扫空三片街区。",
    searchAliases: ["精品十款", "精品新作", "Pocket Picks 10"],
    path: "./games/pocket-vortex/index.html",
    category: "动作",
    color: "#fbeacf",
    cover: "./games/pocket-vortex/cover-featured.webp",
    compositeScore: 93,
    order: 207,
    locales: {
      en: { title: "Pocket Vortex", description: "Drag a black hole from pencils to clock towers. Chase stars against the clock or clear three districts at your own pace." },
      ja: { title: "ブラックホールの大食い", description: "ブラックホールを動かし、鉛筆から時計塔まで吸い込もう。星を追ってタイムに挑むも、3つの街をのんびり巡るも自由。" },
      ko: { title: "블랙홀 대작전", description: "블랙홀을 끌어 연필부터 시계탑까지 삼켜요. 별을 쫓아 시간에 도전하거나 세 지역을 느긋하게 비워 보세요." },
      fr: { title: "Trou noir glouton", description: "Dirige un trou noir et avale tout, du crayon à la tour. Vise les étoiles contre la montre ou vide trois quartiers à ton rythme." },
      de: { title: "Alles im Sog", description: "Zieh das schwarze Loch von Stift zu Uhrturm. Jage Sterne gegen die Zeit oder leere drei Viertel in aller Ruhe." },
      es: { title: "Agujero voraz", description: "Arrastra el agujero negro y traga desde lápices hasta torres. Persigue estrellas a contrarreloj o vacía tres barrios sin prisa." },
      "pt-BR": { title: "Buraco voraz", description: "Arraste o buraco negro e engula de lápis a torres. Persiga estrelas contra o tempo ou esvazie três bairros sem pressa." }
    }
  },
  {
    title: "画线救小狗",
    description: "一笔搭个小窝，挡住蜜蜂、滚石和水流。试试用更少的墨救下小狗。",
    searchAliases: ["精品十款", "精品新作", "Pocket Picks 10"],
    path: "./games/puppy-shelter/index.html",
    category: "解谜",
    color: "#fdf0d7",
    cover: "./games/puppy-shelter/cover-play.webp",
    compositeScore: 91.8,
    order: 208,
    locales: {
      en: { title: "Draw to Save the Pup", description: "Draw one line to shield the pup from bees, boulders and water. Can you use less ink?" },
      ja: { title: "線で子犬を守ろう", description: "一筆でハチ、岩、水から子犬を守ろう。インクの節約にも挑戦！" },
      ko: { title: "선을 그려 강아지 구하기", description: "한 줄로 벌과 바위, 물줄기를 막아 강아지를 지켜요. 잉크도 아껴 보세요." },
      fr: { title: "Un abri pour le chiot", description: "D’un trait, protégez le chiot des abeilles, des rochers et de l’eau. Économisez l’encre !" },
      de: { title: "Rette den Welpen", description: "Schütze den Welpen mit einem Strich vor Bienen, Steinen und Wasser. Wie wenig Tinte brauchst du?" },
      es: { title: "Protege al cachorro", description: "Con un trazo, protege al cachorro de las abejas, las rocas y el agua. ¿Puedes usar menos tinta?" },
      "pt-BR": { title: "Salve o filhote", description: "Com um traço, proteja o filhote das abelhas, das pedras e da água. Tente usar menos tinta!" }
    }
  },
  {
    title: "沙画消除",
    description: "让彩砂块落地散开，同色细沙连通两岸就会消除。看准落点，接出连锁！",
    searchAliases: ["精品十款", "精品新作", "Pocket Picks 10"],
    path: "./games/sand-ribbons/index.html",
    category: "益智",
    color: "#fcefdf",
    cover: "./games/sand-ribbons/cover-play.webp",
    compositeScore: 94.3,
    order: 209,
    locales: {
      en: { title: "Sand Ribbons", description: "Drop blocks that crumble into sand. Link both sides with one color to clear a ribbon and start a chain." },
      ja: { title: "砂のリボン", description: "着地すると砂に崩れるブロック。同じ色で左右をつなげて消し、連鎖を狙おう。" },
      ko: { title: "모래 리본", description: "블록을 떨어뜨리면 모래가 돼요. 같은 색으로 양쪽을 이어 모래를 없애고 연쇄에 도전하세요." },
      fr: { title: "Rubans de sable", description: "Les blocs se changent en sable. Reliez les deux bords avec une couleur pour effacer un ruban et déclencher une chaîne." },
      de: { title: "Sandbänder", description: "Die Blöcke zerfallen zu Sand. Verbinde beide Seiten mit einer Farbe, um ein Band aufzulösen und Ketten auszulösen." },
      es: { title: "Cintas de arena", description: "Los bloques se deshacen en arena. Une las dos orillas con un color para borrar una cinta y provocar una reacción en cadena." },
      "pt-BR": { title: "Fitas de areia", description: "Os blocos viram areia. Ligue as duas margens com uma cor para apagar uma fita e começar uma cascata." }
    }
  },
  {
    title: "小猫抓娃娃",
    description: "稳住猫爪，夹起布偶送到左边出口。在三台娃娃机里集齐星冠伙伴。",
    searchAliases: ["精品十款", "精品新作", "Pocket Picks 10"],
    path: "./games/kitten-crane/index.html",
    category: "休闲",
    color: "#fcefd9",
    cover: "./games/kitten-crane/cover-play.webp",
    compositeScore: 91.3,
    order: 210,
    locales: {
      en: { title: "Kitty Claw", description: "Steady the claw and carry plush friends to the left chute. Find star crowns across three machines." },
      ja: { title: "ねこのクレーン", description: "アームの揺れを抑えて、ぬいぐるみを左の出口へ。3台で星の王冠のなかまを集めよう。" },
      ko: { title: "고양이 뽑기", description: "집게를 안정시키고 인형을 왼쪽 출구로 옮기세요. 세 기계에서 별 왕관 친구들을 모아 보세요." },
      fr: { title: "Pince à chatons", description: "Stabilisez la pince et déposez les peluches à gauche. Retrouvez les couronnes étoilées dans trois machines." },
      de: { title: "Katzenkralle", description: "Bring die Kuscheltiere mit ruhiger Hand zum Schacht links. Sammle Sternenkronen an drei Automaten." },
      es: { title: "Garra gatuna", description: "Estabiliza la garra y lleva los peluches a la salida izquierda. Busca las coronas en tres máquinas." },
      "pt-BR": { title: "Garra do gatinho", description: "Firme a garra e leve as pelúcias até a saída à esquerda. Encontre as coroas em três máquinas." }
    }
  },
  {
    title: "拆楼大师",
    description: "点掉彩色积木，让小鸡滚进星星篮。30 座纸板塔，别碰倒小屋！",
    searchAliases: ["精品十款", "精品新作", "Pocket Picks 10"],
    path: "./games/tumble-town/index.html",
    category: "益智",
    color: "#fcf0d9",
    cover: "./games/tumble-town/cover.webp",
    compositeScore: 93.8,
    order: 211,
    locales: {
      en: { title: "Tumble Town", description: "Tap away blocks and tip the chicks into star baskets. Keep the little houses safe in 30 puzzles." },
      ja: { title: "つみき名人", description: "色積み木を消して、ひよこを星のかごへ。小さな家を守りながら全30ステージに挑戦。" },
      ko: { title: "블록 정리왕", description: "색 블록을 없애 병아리를 별 바구니에 담으세요. 30개의 탑에서 작은 집도 지켜 주세요." },
      fr: { title: "Tour de blocs", description: "Retirez des blocs pour guider les poussins dans les paniers étoilés. Protégez les maisons au fil des 30 niveaux." },
      de: { title: "Klotzmeister", description: "Entferne Klötze und lass die Küken in Sternkörbe purzeln. Schütze die Häuschen in 30 Rätseln." },
      es: { title: "Torres de cartón", description: "Quita bloques y lleva a los pollitos a las cestas con estrella. Protege las casitas en 30 niveles." },
      "pt-BR": { title: "Torres de papelão", description: "Retire blocos e leve os pintinhos às cestas com estrela. Proteja as casinhas em 30 fases." }
    }
  },
  {
    title: "蚂蚁王国",
    description: "挖隧道、建菌圃，调派工蚁赶在入冬前运回琥珀、备足口粮。",
    searchAliases: ["精品十款", "精品新作", "Pocket Picks 10"],
    path: "./games/ant-burrow/index.html",
    category: "策略",
    color: "#fdefd4",
    cover: "./games/ant-burrow/cover-play.webp",
    compositeScore: 93.5,
    order: 212,
    locales: {
      en: { title: "Ant Kingdom", description: "Carve tunnels, raise workers and carry amber home before winter." },
      ja: { title: "アリの王国", description: "巣穴を掘って働きアリを育て、冬までに琥珀と食料を運ぼう。" },
      ko: { title: "개미 왕국", description: "굴을 파고 일개미를 키워 겨울 전에 호박석과 식량을 모으세요." },
      fr: { title: "Royaume des fourmis", description: "Creusez des galeries et élevez des ouvrières pour rapporter vivres et ambre avant l’hiver." },
      de: { title: "Ameisenreich", description: "Grabe Gänge und ziehe Ameisen auf. Sichere Futter und Bernstein vor dem Winter." },
      es: { title: "Reino hormiga", description: "Cava túneles y cría obreras para reunir comida y ámbar antes del invierno." },
      "pt-BR": { title: "Reino Formiga", description: "Cave túneis e crie operárias para juntar comida e âmbar antes do inverno." }
    }
  },
  {
    title: "消失的橡皮擦",
    description: "擦开衣篮里的毛巾，找出偷懒的小猫。24 幅手绘谜题，看看哪一笔能让故事反转。",
    searchAliases: ["精品十款", "精品新作", "Pocket Picks 10"],
    path: "./games/hidden-eraser/index.html",
    category: "解谜",
    color: "#fff2dd",
    cover: "./games/hidden-eraser/cover-featured.webp",
    compositeScore: 90.8,
    order: 213,
    locales: {
      en: { title: "The Missing Eraser", description: "Rub away a towel to find a kitten. A few careful strokes change the story in 24 illustrated puzzles." },
      ja: { title: "消えた消しゴム", description: "洗濯かごのタオルを消したら子猫が！ ひとこすりで物語が変わる、24枚の手描きの謎。" },
      ko: { title: "사라진 지우개", description: "빨래 바구니 속 수건을 지워 아기 고양이를 찾아요. 한 획으로 이야기가 바뀌는 손그림 퍼즐 24개!" },
      fr: { title: "La gomme disparue", description: "Gommez la serviette pour débusquer le chaton. Un coup de gomme change tout dans ces 24 énigmes illustrées." },
      de: { title: "Der verschwundene Radierer", description: "Radiere das Handtuch weg und finde das Kätzchen. In 24 gezeichneten Rätseln ändert ein Strich die Geschichte." },
      es: { title: "La goma perdida", description: "Borra la toalla y encuentra al gatito. Un trazo cambia la historia en 24 acertijos ilustrados." },
      "pt-BR": { title: "A borracha perdida", description: "Apague a toalha e encontre o gatinho. Um traço muda a história em 24 enigmas ilustrados." }
    }
  },
  {
    title: "拔针救援",
    description: "拔出彩色插销，放水凝住熔岩，托起小熊猫，摘颗星星再回家。",
    searchAliases: ["精品十款", "精品新作", "Pocket Picks 10"],
    path: "./games/pin-rescue/index.html",
    category: "解谜",
    color: "#fcf0db",
    cover: "./games/pin-rescue/cover.webp",
    compositeScore: 90.8,
    order: 214,
    locales: {
      en: { title: "Pin Rescue", description: "Pull the pins, cool the lava and float the red panda home with a star." },
      ja: { title: "ピン抜き救出", description: "ピンを抜いて水で溶岩を固めよう。星を拾ってレッサーパンダを家まで送ろう。" },
      ko: { title: "핀 뽑기 구조대", description: "핀을 뽑고 물로 용암을 굳혀요. 별을 모아 레서판다를 집으로 보내세요." },
      fr: { title: "Sauvetage à goupilles", description: "Retirez les goupilles, refroidissez la lave et ramenez le panda roux chez lui avec une étoile." },
      de: { title: "Stiftrettung", description: "Zieh die Stifte, kühle die Lava ab und bring den Roten Panda mit einem Stern nach Hause." },
      es: { title: "Rescate con pasadores", description: "Quita los pasadores, enfría la lava y lleva al panda rojo a casa con una estrella." },
      "pt-BR": { title: "Resgate com pinos", description: "Puxe os pinos, esfrie a lava e leve o panda-vermelho para casa com uma estrela." }
    }
  },
  {
    title: "火柴人跳水",
    description: "按住团身翻转，松开展体，看看几圈之后还能压住水花。",
    searchAliases: ["精品十款", "精品新作", "Pocket Picks 10"],
    path: "./games/paper-diver/index.html",
    category: "动作",
    color: "#fcf1e0",
    cover: "./games/paper-diver/cover-play.webp",
    compositeScore: 92,
    order: 215,
    locales: {
      en: { title: "Stick Diver", description: "Hold to tuck and spin. Let go at just the right moment for a tiny splash." },
      ja: { title: "棒人間ダイビング", description: "長押しで抱え込んで回転。タイミングよく離して、水しぶきを抑えよう。" },
      ko: { title: "막대 인간 다이빙", description: "길게 눌러 몸을 접고 회전하세요. 알맞은 순간에 놓아 물보라를 줄여 보세요." },
      fr: { title: "Le petit plongeur", description: "Maintenez pour tourner, puis relâchez au bon moment pour plonger sans éclabousser." },
      de: { title: "Strichmännchen-Springen", description: "Zum Drehen gedrückt halten und rechtzeitig loslassen. Wie leise tauchst du ein?" },
      es: { title: "Clavados de palito", description: "Mantén para girar y suelta en el momento justo para entrar sin salpicar." },
      "pt-BR": { title: "Mergulho do Palito", description: "Segure para girar e solte na hora certa para mergulhar sem espirrar água." }
    }
  },
  {
    title: "纸上碰碰车",
    description: "拖动红车，蓄满松手冲刺，把对手撞下越缩越小的纸桌。",
    searchAliases: ["精品十款", "精品新作", "Pocket Picks 10"],
    path: "./games/bumper-ring/index.html",
    category: "动作",
    color: "#fdf1de",
    cover: "./games/bumper-ring/cover-play.webp",
    compositeScore: 93,
    order: 216,
    locales: {
      en: { title: "Paper Bumpers", description: "Steer the red car and release at full charge to bump rivals off a shrinking paper table." },
      ja: { title: "紙のバンパーカー", description: "赤い車をドラッグ。力をためて指を離し、小さくなる紙のテーブルから相手を押し出そう。" },
      ko: { title: "종이 범퍼카", description: "빨간 차를 드래그하고 충전되면 손을 놓아 줄어드는 종이 탁자에서 상대를 밀어내세요." },
      fr: { title: "Autos de papier", description: "Pilotez la voiture rouge. Relâchez à pleine charge pour éjecter vos rivaux de la table qui rétrécit." },
      de: { title: "Papierflitzer", description: "Lenke das rote Auto und lass bei voller Ladung los. Schubse die anderen vom schrumpfenden Papiertisch." },
      es: { title: "Coches de papel", description: "Conduce el coche rojo y suelta al cargar el turbo para sacar a tus rivales de la mesa menguante." },
      "pt-BR": { title: "Carrinhos de papel", description: "Dirija o carro vermelho e solte com a carga cheia para tirar os rivais da mesa que encolhe." }
    }
  },
  // 新游十选 · 2026-12-15
  {
    title: "牧羊犬出动",
    description: "绕到羊群身后，领它们过桥，赶进各自的羊圈。",
    searchAliases: ["新游十选", "新游第二辑", "Fresh Picks 10"],
    path: "./games/meadow-herder/index.html",
    category: "动作",
    color: "#fdf1dc",
    cover: "./games/meadow-herder/cover-play.webp",
    compositeScore: 93,
    order: 217,
    locales: {
      en: { title: "Sheepdog Dash", description: "Circle behind the flock and guide the lambs across the bridge to their pens." },
      ja: { title: "牧羊犬の出番", description: "群れの後ろに回り、橋を渡って羊をそれぞれの囲いへ。" },
      ko: { title: "양치기 개 출동", description: "양 떼 뒤로 돌아 다리를 건너게 하고 각자의 우리로 몰아 보세요." },
      fr: { title: "Chien de berger", description: "Contournez le troupeau et guidez les agneaux sur le pont jusqu’à leur enclos." },
      de: { title: "Hütehund im Einsatz", description: "Lauf hinter die Herde und treib die Lämmer über die Brücke in ihre Pferche." },
      es: { title: "Perro pastor", description: "Rodea el rebaño y guía a los corderos por el puente hasta sus corrales." },
      "pt-BR": { title: "Cão pastor", description: "Contorne o rebanho e guie as ovelhas pela ponte até seus cercados." }
    }
  },
  {
    title: "三秒大挑战",
    description: "接蛋、拍蚊子、躲雨，和小鸭连闯 20 种生活小挑战。",
    searchAliases: ["新游十选", "新游第二辑", "Fresh Picks 10"],
    path: "./games/three-second-club/index.html",
    category: "动作",
    color: "#fdf2de",
    cover: "./games/three-second-club/cover.webp",
    compositeScore: 93,
    order: 218,
    locales: {
      en: { title: "Three-Second Club", description: "Catch eggs, swat mosquitoes and dodge rain in 20 quick games with a duckling." },
      ja: { title: "3秒チャレンジ", description: "卵をキャッチ、蚊をパチン。アヒルと一緒に20種類のミニゲームに挑戦。" },
      ko: { title: "3초 챌린지", description: "아기 오리와 함께 알 받기, 모기 잡기 등 20가지 미니 게임에 도전하세요." },
      fr: { title: "Défi en 3 secondes", description: "Attrapez les œufs et évitez la pluie avec un caneton dans 20 mini-jeux." },
      de: { title: "3-Sekunden-Club", description: "Fang Eier und weich dem Regen aus. 20 schnelle Spiele mit einem Entenküken." },
      es: { title: "Reto de 3 segundos", description: "Atrapa huevos y esquiva la lluvia con un patito en 20 minijuegos." },
      "pt-BR": { title: "Desafio de 3 segundos", description: "Pegue ovos e fuja da chuva com um patinho em 20 minijogos." }
    }
  },
  {
    title: "一笔画滑道",
    description: "一笔画出滑道，让仓鼠小车飞过断口，摘齐三颗星，落在终点旗旁。",
    searchAliases: ["新游十选", "新游第二辑", "Fresh Picks 10"],
    path: "./games/hamster-track/index.html",
    category: "益智",
    color: "#fdf2df",
    cover: "./games/hamster-track/cover-play.webp",
    compositeScore: 93.8,
    order: 219,
    locales: {
      en: { title: "Hamster Tracks", description: "Draw a ramp in one stroke. Help the hamster jump gaps, grab three stars and land by the flag." },
      ja: { title: "ひと筆スライダー", description: "ひと筆で坂を描いて、ハムスターの車をジャンプさせよう。星を3つ集めて旗のそばに着地！" },
      ko: { title: "한 줄 미끄럼틀", description: "한 번에 길을 그려 햄스터 자동차를 날려 보세요. 별 세 개를 모아 깃발 옆에 착지하세요." },
      fr: { title: "Piste au crayon", description: "Tracez la piste d’un seul trait. Aidez le hamster à franchir les trous, à prendre trois étoiles et à atterrir au drapeau." },
      de: { title: "Hamsterbahn", description: "Zeichne die Bahn in einem Zug. Spring mit dem Hamster über Lücken, sammle drei Sterne und lande an der Fahne." },
      es: { title: "Pista a lápiz", description: "Dibuja una pista de un solo trazo. Ayuda al hámster a saltar, recoger tres estrellas y aterrizar junto a la bandera." },
      "pt-BR": { title: "Pista a lápis", description: "Desenhe a pista com um só traço. Ajude o hamster a saltar, pegar três estrelas e pousar junto à bandeira." }
    }
  },
  {
    title: "别让小猫掉下去",
    description: "看准重心，把小猫一只只放上跷跷板。别把打盹的邻座挤下去！",
    searchAliases: ["新游十选", "新游第二辑", "Fresh Picks 10"],
    path: "./games/cat-seesaw/index.html",
    category: "休闲",
    color: "#feefd6",
    cover: "./games/cat-seesaw/cover-play.webp",
    compositeScore: 92,
    order: 220,
    locales: {
      en: { title: "Kitten Seesaw", description: "Balance the kittens one by one. Leave room for sleepy paws near the edge!" },
      ja: { title: "子ねこのシーソー", description: "重心を見ながら子ねこを乗せよう。お昼寝中の子を押し出さないでね！" },
      ko: { title: "아기 고양이 시소", description: "무게 중심을 보며 고양이를 한 마리씩 올려요. 졸고 있는 친구가 떨어지지 않게 조심하세요!" },
      fr: { title: "Bascule à chatons", description: "Posez les chatons un par un sans faire glisser les voisins endormis." },
      de: { title: "Katzenwippe", description: "Setze die Kätzchen einzeln auf die Wippe, ohne die schlafenden Nachbarn herunterzuschubsen." },
      es: { title: "Balancín de gatitos", description: "Coloca los gatitos uno a uno sin empujar al que duerme en el borde." },
      "pt-BR": { title: "Gangorra de gatinhos", description: "Equilibre os gatinhos um por um. Cuidado para não empurrar quem está cochilando!" }
    }
  },
  {
    title: "夜市捞金鱼",
    description: "顺着鱼游，等绿圈蓄满再轻轻抬网。集齐十二种金鱼，布置自己的鱼缸。",
    searchAliases: ["新游十选", "新游第二辑", "Fresh Picks 10"],
    path: "./games/goldfish-scoop/index.html",
    category: "休闲",
    color: "#fdeed8",
    cover: "./games/goldfish-scoop/cover-play.webp",
    compositeScore: 93,
    order: 221,
    locales: {
      en: { title: "Night Market Goldfish", description: "Follow the fish and lift when the green ring fills. Collect twelve goldfish and decorate your tank." },
      ja: { title: "夜市の金魚すくい", description: "金魚を追い、緑の輪が満ちたらそっとすくおう。12種の金魚を集めて水槽を飾ろう。" },
      ko: { title: "야시장 금붕어 뜰채", description: "물고기를 따라가다 초록 고리가 차면 살며시 떠요. 금붕어 12종을 모아 어항을 꾸며요." },
      fr: { title: "Poissons de la foire", description: "Suivez le poisson et soulevez le filet quand le cercle vert est plein. Attrapez les douze poissons et décorez votre bocal." },
      de: { title: "Goldfischmarkt", description: "Folge dem Fisch und hebe das Netz bei vollem grünen Ring. Sammle zwölf Goldfische und schmücke dein Aquarium." },
      es: { title: "Peces de feria", description: "Sigue al pez y levanta la red al llenarse el aro verde. Colecciona doce peces y decora tu pecera." },
      "pt-BR": { title: "Peixes da feira", description: "Siga o peixe e levante a rede quando o aro verde se completar. Colecione doze peixes e decore o aquário." }
    }
  },
  {
    title: "多米诺大师",
    description: "补上骨牌，转好分岔，轻推第一块，让金铃齐响。过完 24 关，还能自由搭建。",
    searchAliases: ["新游十选", "新游第二辑", "Fresh Picks 10"],
    path: "./games/domino-cascade/index.html",
    category: "益智",
    color: "#fbeedc",
    cover: "./games/domino-cascade/cover-play.webp",
    compositeScore: 93,
    order: 222,
    locales: {
      en: { title: "Domino Master", description: "Fill the gaps, turn the splitters and tip the first domino to ring every bell. Solve 24 puzzles or build your own." },
      ja: { title: "ドミノ名人", description: "ドミノを足して分岐を調整。最初の1枚を押して全てのベルを鳴らそう。全24ステージと自由制作。" },
      ko: { title: "도미노 마스터", description: "도미노를 채우고 갈림길을 돌려 모든 종을 울려 보세요. 24단계에 도전하거나 직접 길을 만들어요." },
      fr: { title: "Maître domino", description: "Complète le parcours et oriente les fourches pour faire sonner toutes les cloches. Résous 24 défis ou crée tes parcours." },
      de: { title: "Domino-Meister", description: "Setze Steine, drehe Verteiler und bring alle Glocken zum Läuten. Löse 24 Rätsel oder baue eigene Bahnen." },
      es: { title: "Maestro dominó", description: "Coloca las fichas y gira las bifurcaciones para tocar todas las campanas. Resuelve 24 niveles o crea tus recorridos." },
      "pt-BR": { title: "Mestre do dominó", description: "Coloque as peças e gire as bifurcações para tocar todos os sinos. Resolva 24 fases ou crie seus percursos." }
    }
  },
  {
    title: "透视小镇",
    description: "转动纸艺小镇，让远近的屋顶接成小路，陪小鼠回家。",
    searchAliases: ["新游十选", "新游第二辑", "Fresh Picks 10"],
    path: "./games/parallax-village/index.html",
    category: "解谜",
    color: "#fdeeda",
    cover: "./games/parallax-village/cover.webp",
    compositeScore: 93,
    order: 223,
    locales: {
      en: { title: "Parallax Village", description: "Turn the paper village to line up distant rooftops and guide a little mouse home." },
      ja: { title: "遠近の町", description: "紙の町を回して離れた屋根をつなぎ、小さなネズミを家まで案内しよう。" },
      ko: { title: "원근 마을", description: "종이 마을을 돌려 멀리 있는 지붕을 잇고 생쥐를 집까지 안내하세요." },
      fr: { title: "Village en perspective", description: "Faites pivoter le village de papier pour relier les toits et ramener la souris chez elle." },
      de: { title: "Blickwinkel-Dorf", description: "Drehe das Papierdorf und verbinde ferne Dächer zum Heimweg für die kleine Maus." },
      es: { title: "Villa en perspectiva", description: "Gira la villa de papel para unir techos lejanos y guiar al ratoncito a casa." },
      "pt-BR": { title: "Vila em Perspectiva", description: "Gire a vila de papel para unir telhados distantes e guiar o ratinho até casa." }
    }
  },
  {
    title: "指尖羽毛球",
    description: "高远球调开对手，网前轻吊，抓住高点扣杀。",
    searchAliases: ["新游十选", "新游第二辑", "Fresh Picks 10"],
    path: "./games/shuttle-rally/index.html",
    category: "动作",
    color: "#fdefd8",
    cover: "./games/shuttle-rally/cover-play.webp",
    compositeScore: 91.8,
    order: 224,
    locales: {
      en: { title: "Fingertip Badminton", description: "Push your rival back with a clear, drop it short or jump for a smash." },
      ja: { title: "指先バドミントン", description: "クリアで奥に追い込み、ネット際に落として高い球をスマッシュ。" },
      ko: { title: "손끝 배드민턴", description: "클리어로 상대를 뒤로 밀고 드롭과 스매시로 득점하세요." },
      fr: { title: "Badminton du bout des doigts", description: "Repoussez votre rival au fond, puis tentez un amorti ou un smash." },
      de: { title: "Fingerspitzen-Badminton", description: "Dränge den Gegner mit einem Clear zurück und punkte per Drop oder Smash." },
      es: { title: "Bádminton al toque", description: "Mueve al rival con un despeje y sorpréndelo con una dejada o un remate." },
      "pt-BR": { title: "Badminton na ponta dos dedos", description: "Mande o rival para o fundo e surpreenda com um drop ou smash." }
    }
  },
  {
    title: "卷卷寿司",
    description: "铺上彩色食材，卷起竹帘，切出食谱里的花样。",
    searchAliases: ["新游十选", "新游第二辑", "Fresh Picks 10"],
    path: "./games/sushi-scroll/index.html",
    category: "益智",
    color: "#fdf2e1",
    cover: "./games/sushi-scroll/cover-play.webp",
    compositeScore: 90.8,
    order: 225,
    locales: {
      en: { title: "Sushi Scroll", description: "Layer the fillings, roll the mat and slice to match the pattern." },
      ja: { title: "くるり寿司", description: "具を並べてくるりと巻こう。切り口はお手本どおりかな？" },
      ko: { title: "돌돌 초밥", description: "색색의 재료를 놓고 돌돌 말아 목표 무늬를 완성해 보세요." },
      fr: { title: "Sushis roulés", description: "Placez les ingrédients, roulez la natte et coupez pour retrouver le motif." },
      de: { title: "Sushirolle", description: "Belege die Matte, rolle das Sushi und schneide es passend zur Vorlage auf." },
      es: { title: "Sushi en rollo", description: "Coloca el relleno, enrolla y corta para reproducir el dibujo." },
      "pt-BR": { title: "Rolo de sushi", description: "Distribua o recheio, enrole e corte para formar o desenho." }
    }
  },
  {
    title: "猫咪温泉旅馆",
    description: "配好房间、温泉和饭菜，邀稀客来泡汤。",
    searchAliases: ["新游十选", "新游第二辑", "Fresh Picks 10"],
    path: "./games/cat-onsen/index.html",
    category: "策略",
    color: "#fef0d7",
    cover: "./games/cat-onsen/cover-play.webp",
    compositeScore: 93.5,
    order: 226,
    locales: {
      en: { title: "Kitty Hot Springs", description: "Pair rooms, baths and meals to welcome rare guests." },
      ja: { title: "ねこ温泉旅館", description: "部屋とお風呂、食事を工夫して珍しいお客さまを迎えよう。" },
      ko: { title: "고양이 온천 여관", description: "방과 온천, 식사를 맞춰 특별한 손님을 맞이하세요." },
      fr: { title: "Les bains du chat", description: "Accordez chambres, bains et repas pour attirer des visiteurs rares." },
      de: { title: "Katzen-Therme", description: "Locke mit Zimmern, Bädern und Speisen seltene Gäste an." },
      es: { title: "Termas del gato", description: "Combina habitaciones, baños y platos para atraer visitas especiales." },
      "pt-BR": { title: "Termas do Gato", description: "Combine quartos, banhos e refeições para atrair hóspedes raros." }
    }
  },
  // 新游第三辑 · 2026-12-15
  {
    title: "猫咪拆家",
    description: "跃上桌面，挥爪撞出连锁，在主人回来前把东西全推下去。",
    searchAliases: ["新游第三辑", "十款新作", "Boopland Vol. 3"],
    path: "./games/kitten-chaos/index.html",
    category: "动作",
    color: "#fdedd2",
    cover: "./games/kitten-chaos/cover-play.webp",
    compositeScore: 91.8,
    order: 227,
    locales: {
      en: { title: "Kitten Chaos", description: "Leap onto the shelves and start a chain reaction. Knock it all down before they get home!" },
      ja: { title: "いたずら子猫", description: "棚に飛び乗って前足でひと押し。飼い主が帰る前に連鎖で全部落とそう。" },
      ko: { title: "말썽꾸러기 고양이", description: "선반 위로 뛰어올라 앞발로 톡! 집사가 오기 전에 줄줄이 떨어뜨리세요." },
      fr: { title: "Chaton en folie", description: "Bondis sur les étagères et déclenche des chutes en chaîne avant leur retour !" },
      de: { title: "Katzenchaos", description: "Spring aufs Regal und löse mit der Pfote eine Kettenreaktion aus. Räume alles ab, bevor jemand heimkommt!" },
      es: { title: "Gatito travieso", description: "Salta a los estantes y provoca caídas en cadena antes de que vuelvan a casa." },
      "pt-BR": { title: "Gatinho levado", description: "Pule nas prateleiras e derrube tudo em sequência antes que voltem para casa." }
    }
  },
  {
    title: "液体猫咪",
    description: "带软乎乎的猫咪挤过弯管，叼上小鱼，装满爪印杯。",
    searchAliases: ["新游第三辑", "十款新作", "Boopland Vol. 3"],
    path: "./games/liquid-kitty/index.html",
    category: "解谜",
    color: "#fdedd2",
    cover: "./games/liquid-kitty/cover-play.webp",
    compositeScore: 90.8,
    order: 228,
    locales: {
      en: { title: "Liquid Kitty", description: "Guide a squishy cat through twisting tubes, catch fish and fill the paw-print cup." },
      ja: { title: "液体ねこ", description: "くねくねした管をすり抜け、魚を集めて肉球の器をねこでいっぱいにしよう。" },
      ko: { title: "액체 고양이", description: "말랑한 고양이를 구불구불한 관으로 이끌어 물고기를 먹고 발바닥 컵을 채워요." },
      fr: { title: "Chat liquide", description: "Guidez le chat dans les tuyaux, attrapez les poissons et remplissez le bol orné d’une patte." },
      de: { title: "Flüssigkätzchen", description: "Lenke das weiche Kätzchen durch die Rohre, sammle Fische und fülle den Pfotennapf." },
      es: { title: "Gatito líquido", description: "Guía al gatito por los tubos, atrapa peces y llena el cuenco con huella." },
      "pt-BR": { title: "Gatinho líquido", description: "Guie o gatinho pelos tubos, pegue os peixes e encha a tigela com patinha." }
    }
  },
  {
    title: "小小游乐园",
    description: "铺路搭起摩天轮，调票价、疏长队，收集游客的笑脸。",
    searchAliases: ["新游第三辑", "十款新作", "Boopland Vol. 3"],
    path: "./games/pocket-funfair/index.html",
    category: "策略",
    color: "#fbf0e3",
    cover: "./games/pocket-funfair/cover-play.webp",
    compositeScore: 94.3,
    order: 229,
    locales: {
      en: { title: "Pocket Funfair", description: "Lay paths, build a Ferris wheel and balance fares and queues to keep guests smiling." },
      ja: { title: "ちいさな遊園地", description: "道を引き、観覧車を建てよう。料金や行列を工夫して、みんなを笑顔に。" },
      ko: { title: "꼬마 놀이공원", description: "길을 내고 관람차를 세워요. 요금과 대기 줄을 관리해 손님에게 웃음을 선물하세요." },
      fr: { title: "Mini fête foraine", description: "Tracez les allées, installez la grande roue et gérez tarifs et files pour faire sourire les visiteurs." },
      de: { title: "Kleiner Jahrmarkt", description: "Baue Wege und ein Riesenrad. Halte die Gäste mit fairen Preisen und kurzen Schlangen bei Laune." },
      es: { title: "Mini feria", description: "Traza caminos, instala una noria y ajusta precios y colas para que todos sonrían." },
      "pt-BR": { title: "Mini Parque", description: "Abra caminhos, monte a roda-gigante e ajuste preços e filas para ver os visitantes sorrirem." }
    }
  },
  {
    title: "时间修理师",
    description: "拨动怀表催树长高、让断桥复原，陪小熊猫踏准每一拍回家。",
    searchAliases: ["新游第三辑", "十款新作", "Boopland Vol. 3"],
    path: "./games/time-mender/index.html",
    category: "解谜",
    color: "#fdf1da",
    cover: "./games/time-mender/cover-play.webp",
    compositeScore: 93,
    order: 230,
    locales: {
      en: { title: "Time Mender", description: "Grow trees and rewind broken bridges to guide a red panda home, one tick at a time." },
      ja: { title: "時の修理屋", description: "懐中時計で木を育て、壊れた橋の時を戻そう。レッサーパンダと一歩ずつ家へ。" },
      ko: { title: "시간 수리공", description: "회중시계로 나무를 키우고 무너진 다리를 복구해 레서판다를 집까지 데려가세요." },
      fr: { title: "Répare le temps", description: "Fais pousser les arbres et remonte le temps des ponts brisés pour ramener le panda roux chez lui." },
      de: { title: "Zeitwerkstatt", description: "Lass Bäume wachsen und dreh für kaputte Brücken die Zeit zurück. So findet der Rote Panda heim." },
      es: { title: "Repara el tiempo", description: "Haz crecer árboles y rebobina los puentes rotos para llevar al panda rojo a casa." },
      "pt-BR": { title: "Conserte o tempo", description: "Faça as árvores crescerem e volte no tempo para reparar pontes e levar o panda-vermelho para casa." }
    }
  },
  {
    title: "彩笔大作战",
    description: "拖动星星猫，抢闪电加粗笔迹。盖过对手的颜色，看看谁占的纸面最大！",
    searchAliases: ["新游第三辑", "十款新作", "Boopland Vol. 3"],
    path: "./games/crayon-rush/index.html",
    category: "动作",
    color: "#fdf2df",
    cover: "./games/crayon-rush/cover-play.webp",
    compositeScore: 93.5,
    order: 231,
    locales: {
      en: { title: "Crayon Rush", description: "Steer the star cat and grab bolts for wider strokes. Paint over your rivals to claim the most paper!" },
      ja: { title: "クレヨン合戦", description: "星の猫を動かして、稲妻で線を太くしよう。相手の色を上塗りして、一番広く塗れるかな？" },
      ko: { title: "크레용 대작전", description: "별 고양이로 번개를 모아 선을 굵게 만들고 상대의 색을 덮어 가장 넓게 칠하세요!" },
      fr: { title: "Bataille de crayons", description: "Guidez le chat étoilé et attrapez les éclairs pour élargir votre trait. Recouvrez les autres couleurs pour gagner !" },
      de: { title: "Farbstift-Rallye", description: "Lenke die Sternenkatze und sammle Blitze für breitere Spuren. Wer am Ende die größte Fläche hat, gewinnt!" },
      es: { title: "Duelo de ceras", description: "Guía al gato con estrella y recoge rayos para ensanchar el trazo. ¡Pinta sobre tus rivales y cubre más papel!" },
      "pt-BR": { title: "Duelo de Giz de Cera", description: "Guie o gato da estrela e pegue raios para alargar o traço. Cubra as cores dos rivais e conquiste a maior área!" }
    }
  },
  {
    title: "小偷长长手",
    description: "伸长爪子绕开饼干，等糖球滚过，把甜点带回来。",
    searchAliases: ["新游第三辑", "十款新作", "Boopland Vol. 3"],
    path: "./games/stretch-hand/index.html",
    category: "解谜",
    color: "#fdeed4",
    cover: "./games/stretch-hand/cover-play.webp",
    compositeScore: 91.8,
    order: 232,
    locales: {
      en: { title: "The Stretchy Thief", description: "Stretch around biscuits, dodge rolling candy and bring the treat home." },
      ja: { title: "のびのび怪盗", description: "手を伸ばしてクッキーを回り込み、転がる飴をよけておやつを持ち帰ろう。" },
      ko: { title: "쭉쭉 도둑", description: "앞발을 쭉 뻗어 과자를 돌아가고 구르는 사탕을 피해 간식을 가져와요." },
      fr: { title: "Le bras élastique", description: "Contournez les biscuits, évitez les bonbons qui roulent et ramenez le dessert." },
      de: { title: "Langfinger", description: "Greif um die Kekse herum, weiche rollenden Bonbons aus und hol den Nachtisch." },
      es: { title: "El ladrón elástico", description: "Rodea las galletas, esquiva los caramelos que ruedan y trae el postre." },
      "pt-BR": { title: "O ladrão elástico", description: "Contorne os biscoitos, desvie das balas que rolam e traga o doce de volta." }
    }
  },
  {
    title: "雨滴旅行",
    description: "滑动玻璃窗，汇聚露珠，分给每盆花刚刚好的水。",
    searchAliases: ["新游第三辑", "十款新作", "Boopland Vol. 3"],
    path: "./games/raindrop-trip/index.html",
    category: "益智",
    color: "#fcf0db",
    cover: "./games/raindrop-trip/cover-play.webp",
    compositeScore: 92.5,
    order: 233,
    locales: {
      en: { title: "Raindrop Trip", description: "Tilt the glass, gather dew and split the drops to give each flower just enough water." },
      ja: { title: "雨粒の旅", description: "窓を傾けて露を集め、雨粒を分けて花にぴったりの水をあげよう。" },
      ko: { title: "빗방울 여행", description: "창을 기울여 이슬을 모으고 빗방울을 나눠 꽃마다 알맞게 물을 주세요." },
      fr: { title: "Voyage d’une goutte", description: "Inclinez la vitre, recueillez la rosée et partagez l’eau entre les fleurs sans en perdre une goutte." },
      de: { title: "Reise des Tropfens", description: "Neige die Scheibe, sammle Tau und teile die Tropfen so auf, dass jede Blume genug Wasser bekommt." },
      es: { title: "Viaje de una gota", description: "Inclina el cristal, recoge el rocío y divide las gotas para regar cada flor con el agua justa." },
      "pt-BR": { title: "Viagem da gotinha", description: "Incline o vidro, junte o orvalho e divida as gotas para regar cada flor na medida certa." }
    }
  },
  {
    title: "一根面条",
    description: "慢提筷子，绕过配菜，松开活结，把一整根面拉出碗。",
    searchAliases: ["新游第三辑", "十款新作", "Boopland Vol. 3"],
    path: "./games/one-noodle/index.html",
    category: "休闲",
    color: "#feefd7",
    cover: "./games/one-noodle/cover-play.webp",
    compositeScore: 90.5,
    order: 234,
    locales: {
      en: { title: "One Noodle", description: "Lift gently, dodge toppings and loosen knots to pull out one whole noodle." },
      ja: { title: "一本の麺", description: "具をよけ、結び目をほどきながら、箸で麺を一本丸ごと引き上げよう。" },
      ko: { title: "면 한 가닥", description: "고명을 피해 젓가락을 살살 들어 올리고 매듭을 풀어 면 한 가닥을 온전히 꺼내세요." },
      fr: { title: "Une nouille", description: "Levez doucement les baguettes, évitez la garniture et défaites les nœuds pour sortir la nouille entière." },
      de: { title: "Eine Nudel", description: "Hebe die Stäbchen langsam an, weiche den Zutaten aus und löse die Knoten, bis die ganze Nudel draußen ist." },
      es: { title: "Un fideo", description: "Levanta los palillos despacio, esquiva los ingredientes y deshaz los nudos para sacar el fideo entero." },
      "pt-BR": { title: "Um fio de massa", description: "Levante os hashis devagar, desvie dos ingredientes e desfaça os nós para tirar o fio inteiro." }
    }
  },
  {
    title: "糖葫芦小摊",
    description: "照着点单串鲜果，掐准火候转一圈，裹出晶亮的糖衣。",
    searchAliases: ["新游第三辑", "十款新作", "Boopland Vol. 3"],
    path: "./games/tanghulu-cart/index.html",
    category: "休闲",
    color: "#fcf0d9",
    cover: "./games/tanghulu-cart/cover-play.webp",
    compositeScore: 93,
    order: 235,
    locales: {
      en: { title: "Tanghulu Cart", description: "Thread fruit to order, time the syrup and turn each skewer for a glassy crunch." },
      ja: { title: "あめがけ屋台", description: "注文どおりに果物を串に刺し、火加減を見ながらくるりと回して飴をまとわせよう。" },
      ko: { title: "탕후루 가게", description: "주문대로 과일을 꽂고 시럽을 알맞게 끓여 돌돌 돌리며 반짝이는 설탕옷을 입혀요." },
      fr: { title: "Fruits caramélisés", description: "Composez la brochette, surveillez le sirop et tournez les fruits pour les enrober de sucre croquant." },
      de: { title: "Zuckerfrüchte", description: "Spieße das gewünschte Obst auf, erhitze den Sirup und drehe den Spieß für eine knackige Zuckerhülle." },
      es: { title: "Fruta de cristal", description: "Ensarta la fruta que te pidan, controla el fuego y gira la brocheta para darle un baño crujiente." },
      "pt-BR": { title: "Fruta de vidro", description: "Monte o espeto do pedido, acerte o ponto da calda e gire as frutas para criar uma casquinha crocante." }
    }
  },
  {
    title: "影子捉迷藏",
    description: "转动提灯，接起树影，带小精灵穿过月亮门。",
    searchAliases: ["新游第三辑", "十款新作", "Boopland Vol. 3"],
    path: "./games/shadow-path/index.html",
    category: "解谜",
    color: "#fcf0dd",
    cover: "./games/shadow-path/cover-play.webp",
    compositeScore: 93.8,
    order: 236,
    locales: {
      en: { title: "Shadow Hideaway", description: "Move the lantern to join the shadows and guide a little spirit to the moon door." },
      ja: { title: "影のかくれんぼ", description: "ランプを動かして木の影をつなぎ、小さな精霊を月の扉まで導こう。" },
      ko: { title: "그림자 숨바꼭질", description: "등불을 움직여 나무 그림자를 잇고 작은 정령을 달의 문까지 안내하세요." },
      fr: { title: "Cache-cache dans l’ombre", description: "Déplace la lanterne pour relier les ombres et guider le petit esprit vers la porte de lune." },
      de: { title: "Schattenspiel", description: "Verbinde mit der Laterne die Baumschatten und führe den kleinen Geist zum Mondtor." },
      es: { title: "Escondite en la sombra", description: "Mueve el farol para unir las sombras y guiar al pequeño espíritu hasta la puerta lunar." },
      "pt-BR": { title: "Esconde-esconde na sombra", description: "Mova a lanterna para unir as sombras e guiar o pequeno espírito até o portal lunar." }
    }
  },
  // 新游第四辑 · 2026-12-16
  {
    title: "企鹅搬家公司",
    description: "拖家具，转企鹅，抬着沙发挤过窄门，稳稳落在绿毯上。",
    searchAliases: ["新游第四辑", "第四辑新作", "Boopland Vol. 4"],
    path: "./games/penguin-movers/index.html",
    category: "解谜",
    color: "#fcf2df",
    cover: "./games/penguin-movers/cover-play.webp",
    compositeScore: 93,
    order: 237,
    locales: {
      en: { title: "Penguin Movers", description: "Steer two penguins carrying furniture through tight turns and onto the green rug." },
      ja: { title: "ペンギン引越し便", description: "ペンギンと一緒に家具を回し、狭いドアを抜けて緑のラグまで運ぼう。" },
      ko: { title: "펭귄 이삿짐센터", description: "펭귄 둘과 함께 가구를 돌려 좁은 문을 지나 초록 러그 위에 내려놓으세요." },
      fr: { title: "Les manchots déménagent", description: "Aide deux manchots à faire pivoter les meubles et à les poser sur le tapis vert." },
      de: { title: "Pinguin-Umzug", description: "Dirigiere zwei Pinguine mit ihren Möbeln durch enge Türen bis zum grünen Teppich." },
      es: { title: "Mudanzas Pingüino", description: "Ayuda a dos pingüinos a girar los muebles y llevarlos hasta la alfombra verde." },
      "pt-BR": { title: "Mudanças Pinguim", description: "Ajude dois pinguins a girar os móveis e passar por portas estreitas até o tapete verde." }
    }
  },
  {
    title: "打水漂",
    description: "挑一颗扁石，划个弧线，看它跳过荷花池、点中一圈圈涟漪。",
    searchAliases: ["新游第四辑", "第四辑新作", "Boopland Vol. 4"],
    path: "./games/skipping-stones/index.html",
    category: "休闲",
    color: "#fcf2df",
    cover: "./games/skipping-stones/cover-play.webp",
    compositeScore: 92.5,
    order: 238,
    locales: {
      en: { title: "Skipping Stones", description: "Pick a flat pebble and curve your swipe to skip it from ring to ring across the lotus pond." },
      ja: { title: "水切り", description: "平たい石を選び、弧を描いて投げよう。ハスの池で波紋の輪を狙ってね。" },
      ko: { title: "물수제비", description: "납작한 돌을 고르고 곡선을 그어 던져 보세요. 연못의 물결 고리를 맞혀 봐요." },
      fr: { title: "Ricochets", description: "Choisis un galet plat et trace une courbe pour le faire rebondir de cercle en cercle parmi les lotus." },
      de: { title: "Steine hüpfen", description: "Wähle einen flachen Kiesel und wische im Bogen. Triff die Ringe auf dem Lotusteich." },
      es: { title: "Saltos de piedra", description: "Elige una piedra plana y traza un arco para que rebote de aro en aro entre los lotos." },
      "pt-BR": { title: "Pedrinhas", description: "Escolha uma pedra lisa e deslize em curva para fazê-la quicar de aro em aro no lago de lótus." }
    }
  },
  {
    title: "口袋水族馆",
    description: "喂鱼造景，孵出星纹宝宝，把一口小鱼缸扩建成梦幻水族馆。",
    searchAliases: ["新游第四辑", "第四辑新作", "Boopland Vol. 4"],
    path: "./games/pocket-aquarium/index.html",
    category: "策略",
    color: "#fcf2df",
    cover: "./games/pocket-aquarium/cover-play.webp",
    compositeScore: 94.3,
    order: 239,
    locales: {
      en: { title: "Pocket Aquarium", description: "Feed fish, decorate their home and breed star patterns as you grow a tiny tank into a dream aquarium." },
      ja: { title: "ポケット水族館", description: "魚にエサをやり、水槽を飾って星柄の赤ちゃんを育てよう。小さな水槽から夢の水族館へ。" },
      ko: { title: "포켓 수족관", description: "먹이를 주고 어항을 꾸며 별무늬 새끼를 키우세요. 작은 어항을 꿈의 수족관으로 키워 보세요." },
      fr: { title: "Aquarium de poche", description: "Nourris tes poissons, décore leur bac et élève des petits étoilés pour bâtir un aquarium de rêve." },
      de: { title: "Taschenaquarium", description: "Füttere Fische, gestalte ihr Becken und züchte Sternmuster auf dem Weg zum Traumaquarium." },
      es: { title: "Acuario de bolsillo", description: "Alimenta a los peces, decora la pecera y cría peces estrellados hasta crear el acuario de tus sueños." },
      "pt-BR": { title: "Aquário de bolso", description: "Alimente os peixes, decore o aquário e crie filhotes estrelados até ter o aquário dos sonhos." }
    }
  },
  {
    title: "火锅争夺战",
    description: "看准绿勾下筷，和小动物抢肉卷、丸子和青菜，小心夹到辣椒！",
    searchAliases: ["新游第四辑", "第四辑新作", "Boopland Vol. 4"],
    path: "./games/hotpot-party/index.html",
    category: "休闲",
    color: "#fcf2df",
    cover: "./games/hotpot-party/cover-play.webp",
    compositeScore: 94.3,
    order: 240,
    locales: {
      en: { title: "Hotpot Party", description: "Watch for green ticks and race your furry friends for beef, fish balls and greens. Mind the chilies!" },
      ja: { title: "お鍋争奪戦", description: "緑のチェックがついたら食べごろ。動物たちより先に肉巻きや団子を取ろう。唐辛子に注意！" },
      ko: { title: "훠궈 쟁탈전", description: "초록색 체크가 뜨면 동물 친구들보다 먼저 고기와 어묵, 채소를 집으세요. 고추는 조심하세요!" },
      fr: { title: "À vos baguettes !", description: "Guette la coche verte et attrape les bouchées avant les animaux. Gare au piment !" },
      de: { title: "Ran an den Topf!", description: "Warte auf das grüne Häkchen und schnapp dir die besten Happen vor den Tieren. Vorsicht vor Chilis!" },
      es: { title: "¡A la olla!", description: "Espera la marca verde y atrapa los bocados antes que los animales. ¡Cuidado con el chile!" },
      "pt-BR": { title: "Disputa na panela", description: "Espere a marca verde e pegue a comida antes dos bichinhos. Cuidado com a pimenta!" }
    }
  },
  {
    title: "磁铁总动员",
    description: "轻点磁铁，红推蓝吸。借惯性穿过旋转闸，带小机器人收齐星星回站充电。",
    searchAliases: ["新游第四辑", "第四辑新作", "Boopland Vol. 4"],
    path: "./games/magnet-bots/index.html",
    category: "益智",
    color: "#fcf2df",
    cover: "./games/magnet-bots/cover-play.webp",
    compositeScore: 93,
    order: 241,
    locales: {
      en: { title: "Magnet Bots", description: "Red pushes, blue pulls. Glide past spinning gates, gather the stars and bring your bot home to charge." },
      ja: { title: "マグネット大作戦", description: "赤で押して青で引こう。回転ゲートを抜け、星を集めてロボットを充電台へ。" },
      ko: { title: "자석 대작전", description: "빨강은 밀고 파랑은 당겨요. 회전문을 지나 별을 모으고 로봇을 충전대로 보내세요." },
      fr: { title: "Robots aimantés", description: "Le rouge repousse, le bleu attire. Passe les tourniquets et ramène ton robot et ses étoiles à la borne." },
      de: { title: "Magnetroboter", description: "Rot stößt ab, Blau zieht an. Gleite durch Drehtore, sammle Sterne und bring den Roboter zur Ladestation." },
      es: { title: "Robots magnéticos", description: "El rojo repele y el azul atrae. Cruza las barreras giratorias, recoge las estrellas y vuelve a la base de carga." },
      "pt-BR": { title: "Robôs magnéticos", description: "Vermelho repele, azul atrai. Passe pelas catracas, pegue as estrelas e leve o robô à base de recarga." }
    }
  },
  {
    title: "猫咪照相馆",
    description: "晃晃羽毛，摇响小铃，趁猫咪们都看镜头拍张全家福。",
    searchAliases: ["新游第四辑", "第四辑新作", "Boopland Vol. 4"],
    path: "./games/cat-portrait/index.html",
    category: "休闲",
    color: "#fcf2df",
    cover: "./games/cat-portrait/cover-play.webp",
    compositeScore: 92.5,
    order: 242,
    locales: {
      en: { title: "Kitty Photo Studio", description: "Wave a feather or shake a bell. Catch the moment every kitten looks your way." },
      ja: { title: "ねこ写真館", description: "猫じゃらしや鈴で気を引いて、みんながこっちを向いたらパチリ！" },
      ko: { title: "고양이 사진관", description: "깃털을 흔들고 방울을 울려 보세요. 모두 카메라를 볼 때 찰칵!" },
      fr: { title: "Studio félin", description: "Agite une plume ou un grelot et prends la photo quand tous les chats te regardent." },
      de: { title: "Katzenfotostudio", description: "Wackle mit der Feder oder läute das Glöckchen. Drück ab, wenn alle Katzen in die Kamera schauen." },
      es: { title: "Estudio felino", description: "Agita una pluma o un cascabel y haz la foto cuando todos los gatos miren a cámara." },
      "pt-BR": { title: "Estúdio felino", description: "Balance a pena ou o guizo e tire a foto quando todos os gatos olharem para a câmera." }
    }
  },
  {
    title: "铲雪小队",
    description: "开着小黄车推开积雪，用滚刷清走雪堆，赶在倒计时结束前打通出口。",
    searchAliases: ["新游第四辑", "第四辑新作", "Boopland Vol. 4"],
    path: "./games/snow-plow/index.html",
    category: "动作",
    color: "#fcf2df",
    cover: "./games/snow-plow/cover-play.webp",
    compositeScore: 91.8,
    order: 243,
    locales: {
      en: { title: "Snow Patrol", description: "Plow snowy streets, sweep away drifts and reach the exit before time runs out." },
      ja: { title: "雪かき隊", description: "小さな黄色い除雪車で雪を押し、雪山を掃いて時間内に出口へ。" },
      ko: { title: "제설 대원", description: "노란 제설차로 눈을 밀고 눈더미를 쓸어 시간 안에 출구까지 가세요." },
      fr: { title: "Équipe de déneigement", description: "Pousse la neige, balaie les tas et rejoins la sortie à temps." },
      de: { title: "Schneeräumteam", description: "Schiebe Schnee, kehre Haufen weg und erreiche rechtzeitig die Ausfahrt." },
      es: { title: "Equipo quitanieves", description: "Empuja la nieve, barre los montones y llega a la salida a tiempo." },
      "pt-BR": { title: "Equipe limpa-neve", description: "Empurre a neve, varra os montes e chegue à saída a tempo." }
    }
  },
  {
    title: "气球快递员",
    description: "给柯基的包裹增减气球，借风越过屋顶，把易碎品轻放在星星垫上。",
    searchAliases: ["新游第四辑", "第四辑新作", "Boopland Vol. 4"],
    path: "./games/balloon-parcel/index.html",
    category: "动作",
    color: "#fcf2df",
    cover: "./games/balloon-parcel/cover-play.webp",
    compositeScore: 93,
    order: 244,
    locales: {
      en: { title: "Balloon Courier", description: "Add or release balloons to help a corgi sail over rooftops and land fragile parcels gently on the star." },
      ja: { title: "風船の配達屋さん", description: "風船を増やしたり減らしたりして、コーギーと屋根を越え、星のマットに荷物をそっと届けよう。" },
      ko: { title: "풍선 배달부", description: "풍선을 더하고 빼며 코기와 함께 지붕을 넘어 별 매트에 소포를 살포시 내려놓으세요." },
      fr: { title: "Livraison en ballon", description: "Ajoute ou lâche des ballons pour aider le corgi à survoler les toits et poser ses colis fragiles sur l’étoile." },
      de: { title: "Ballonpost", description: "Hilf dem Corgi mit mehr oder weniger Ballons über die Dächer und lande mit der zerbrechlichen Fracht sanft auf dem Stern." },
      es: { title: "Correo en globo", description: "Añade o suelta globos para que el corgi vuele sobre los tejados y deje los paquetes con cuidado en la estrella." },
      "pt-BR": { title: "Correio de balão", description: "Adicione ou solte balões para ajudar o corgi a passar pelos telhados e pousar os pacotes delicados na estrela." }
    }
  },
  {
    title: "沙滩城堡",
    description: "挖沟分流，给沙墙嵌上贝壳，和小螃蟹一起守住浪尖上的红旗。",
    searchAliases: ["新游第四辑", "第四辑新作", "Boopland Vol. 4"],
    path: "./games/sandcastle-bay/index.html",
    category: "策略",
    color: "#fcf2df",
    cover: "./games/sandcastle-bay/cover-play.webp",
    compositeScore: 93.5,
    order: 245,
    locales: {
      en: { title: "Sandcastle Bay", description: "Dig channels and line your walls with shells to help a little crab keep the red flag flying." },
      ja: { title: "砂のお城", description: "溝を掘って波をそらし、貝殻で壁を補強。子ガニと一緒に赤い旗を守ろう。" },
      ko: { title: "모래성", description: "도랑을 파고 조개껍데기로 벽을 보강해 아기 게와 함께 빨간 깃발을 지켜요." },
      fr: { title: "Château de sable", description: "Creuse des fossés et renforce les murs de coquillages pour aider le petit crabe à protéger le drapeau." },
      de: { title: "Sandburg", description: "Zieh Gräben und verstärke Wälle mit Muscheln. Hilf der kleinen Krabbe, die rote Fahne zu schützen." },
      es: { title: "Castillo de arena", description: "Cava canales y refuerza los muros con conchas para ayudar al cangrejo a proteger la bandera." },
      "pt-BR": { title: "Castelo de areia", description: "Cave canais e reforce os muros com conchas. Ajude o caranguejinho a proteger a bandeira." }
    }
  },
  {
    title: "狐狸面包房",
    description: "帮小狐狸揉面、包馅、切花，烤一炉森林客人最爱的动物面包。",
    searchAliases: ["新游第四辑", "第四辑新作", "Boopland Vol. 4"],
    path: "./games/fox-bakery/index.html",
    category: "休闲",
    color: "#fcf2df",
    cover: "./games/fox-bakery/cover-play.webp",
    compositeScore: 93,
    order: 246,
    locales: {
      en: { title: "Fox Bakery", description: "Knead, fill and shape little animal buns for the woodland crowd. Pull them out just as they turn golden." },
      ja: { title: "キツネのパン屋", description: "こねて、包んで、切り込みを入れて。森のお客さんに動物パンを焼こう。" },
      ko: { title: "여우 빵집", description: "반죽하고 속을 채워 숲속 손님들이 좋아하는 동물 빵을 노릇하게 구워 보세요." },
      fr: { title: "Le fournil du renard", description: "Pétris, garnis et façonne des pains en forme d’animaux pour les gourmands de la forêt." },
      de: { title: "Fuchsbäckerei", description: "Knete, fülle und forme kleine Tierbrötchen und backe sie für deine Waldgäste goldbraun." },
      es: { title: "El horno del zorro", description: "Amasa, rellena y hornea panecillos con forma de animales al gusto de tus vecinos del bosque." },
      "pt-BR": { title: "Padaria da Raposa", description: "Sove, recheie e asse pãezinhos em forma de bichos para os clientes da floresta." }
    }
  },
  // 新增示例（删除每行开头的 //，修改内容即可）：
  // {
  //   title: "游戏名字",
  //   description: "用一句话介绍这个小世界。",
  //   path: "./games/my-game/index.html",
  //   category: "休闲",
  //   color: "#eaded0"
  // },
];
