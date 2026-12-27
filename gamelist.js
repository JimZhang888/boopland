// 小游戏清单：每新增一个游戏，在下面复制一条记录即可。
// 游戏文件放在 games/游戏目录/index.html，path 相对于 games.html。
// 必填：title、path。其余字段可省略；color 使用 #RRGGBB 格式。
// 可选：cover: "./games/游戏目录/cover.png"，作为卡片封面。
// category 保留休闲、益智、解谜、动作、策略、棋牌六个大类。
// genres 按玩法填写 games.html 分类菜单中的细分项，首项显示在卡片上，其余也可筛选和搜索。
// compositeScore：综合评分（数字）；未指定固定排位的游戏按分数降序，同分保持清单顺序。
// lobbyRank：用户指定的正整数展示位置；先按分数排普通条目，再插入固定位置。当前无固定位置，全厅按榜单分降序。
// lobbyPlacement: "last"：按用户要求放在全部普通条目之后（包括未评分游戏），不改变历史评分。
// 当前排序口径：v1 历史基础分 + 已有偏好扣分 + 30 款低文字、易上手游戏偏好加 3 分；九维 v2.2 仍待完成。
// 基础分、扣分、加分与当前榜单分见 docs/game-ratings.md；compositeScore 已含全部调整，勿重复加减。
// locales 按全局语言提供 title、description；缺少翻译时回退到基础字段。

// 推荐页（第 0 页）：按展示顺序填写 12 个游戏目录名。原游戏仍参加完整大厅的排序和分页。
window.GAME_PICKS = Object.freeze([
  'cat-merge', 'pocket-vortex', 'pocket-traffic', 'paper-lace',
  'pipe-workshop', 'desk-curling', 'cat-sokoban', 'hamster-cheeks',
  'paper-bridge', 'curve-kick', 'marble-works', 'paper-wardrobe'
]);

window.GAME_LIST = [
  {
    title: "苔光山谷",
    description: "走过84天四季，种植、养殖、钓鱼与下矿，把收获做成好物，结识邻居，修复山谷的灯塔。",
    path: "./games/mosslight-valley/index.html",
    compositeScore: 91.3,
    category: "策略",
    genres: ["模拟经营", "种植养成", "冒险探索"],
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
    description: "看天气轮作，养鸡养牛，排好工坊的活。赶四季节庆，或试试八日经营考验。",
    searchAliases: ["精品再造", "再造四十五款", "Boopland Recrafted 45"],
    path: "./games/paper-farm/index.html",
    compositeScore: 93,
    category: "休闲",
    genres: ["种植养成", "模拟经营"],
    color: "#fdeed6",
    cover: "./games/paper-farm/cover-art-v2.webp",
    locales: {
      en: { title: "Paper Farm", description: "Rotate crops, raise animals and plan batches for seasonal fairs. Try the eight-day challenge." },
      ja: { title: "紙の農場", description: "天気を見て輪作し、家畜を育てて加工を予約。四季のお祭りや8日間の挑戦を楽しもう。" },
      ko: { title: "종이 농장", description: "날씨에 맞춰 돌려짓고 가축을 키워요. 가공을 예약하고 계절 축제와 8일 도전에 참여하세요." },
      fr: { title: "Ferme de papier", description: "Alternez les cultures, élevez vos animaux et préparez les fêtes de saison. Tentez le défi de huit jours." },
      de: { title: "Papierfarm", description: "Wechsle die Saat, halte Tiere und plane für die Saisonfeste. Wage die Acht-Tage-Challenge." },
      es: { title: "Granja de papel", description: "Rota cultivos, cría animales y prepara las ferias de temporada. Prueba el reto de ocho días." },
      'pt-BR': { title: "Fazenda de papel", description: "Alterne cultivos, crie animais e prepare as festas de cada estação. Encare o desafio de oito dias." }
    }
  },
  {
    title: "小鱼化鲲",
    description: "冲刺追鱼，选两次进化，化鲲后吞潮洄游，点亮三海图鉴。",
    searchAliases: ["精品焕新", "焕新四十五款", "Boopland Renewed 45"],
    path: "./games/little-kun/index.html",
    compositeScore: 94.3,
    category: "动作",
    genres: ["冒险探索"],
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
    genres: ["侦探推理", "剧情流"],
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
    compositeScore: 90.0,
    category: "休闲",
    genres: ["体育运动", "双人同屏", "瞄准弹射"],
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
    compositeScore: 90.0,
    category: "策略",
    genres: ["建造规划", "模拟经营"],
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
    description: "四骰闯六关。选流派、走岔路，借小点数打出连招，再用同局试炼挑战自己。",
    searchAliases: ["精品再造", "再造四十五款", "Boopland Recrafted 45"],
    path: "./games/dice-jianghu/index.html",
    compositeScore: 93,
    category: "策略",
    genres: ["回合战术", "冒险探索"],
    color: "#fdeed8",
    cover: "./games/dice-jianghu/cover-art-v2.webp",
    locales: {
      en: { title: "Dice & Jianghu", description: "Four dice, six duels. Pick a school and a path, turn low rolls into combos and replay seeded trials." },
      ja: { title: "骰子の江湖", description: "四つの骰子で六つの決闘へ。流派と道を選び、小さな目で技をつないで同じ出目の試練に挑もう。" },
      ko: { title: "주사위 강호", description: "주사위 네 개로 여섯 대결에 도전하세요. 문파와 길을 고르고 작은 눈으로 연계기를 펼쳐 같은 시련에 다시 도전해요." },
      fr: { title: "Dés du Jianghu", description: "Quatre dés, six duels. Choisissez votre école et votre voie, enchaînez les petits dés et rejouez les mêmes défis." },
      de: { title: "Würfel des Jianghu", description: "Vier Würfel, sechs Duelle. Wähle Schule und Weg, kombiniere kleine Würfe und wiederhole Prüfungen mit denselben Würfen." },
      es: { title: "Dados del Jianghu", description: "Cuatro dados, seis duelos. Elige escuela y ruta, combina tiradas bajas y repite retos con la misma semilla." },
      'pt-BR': { title: "Dados do Jianghu", description: "Quatro dados, seis duelos. Escolha escola e caminho, combine valores baixos e repita desafios com a mesma semente." }
    }
  },
  {
    title: "昨天的我",
    description: "录下昨天的自己，一起搬箱、托桥、赶上延时门。翻过 24 页时间手记，找回每一片金叶。",
    searchAliases: ["精品焕新", "焕新四十五款", "Boopland Renewed 45"],
    path: "./games/yesterday-me/index.html",
    compositeScore: 93,
    category: "解谜",
    genres: ["物理机关", "跳跃闪避"],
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
    genres: ["驾驶竞速"],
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
    genres: ["冒险探索"],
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
    compositeScore: 91.3,
    category: "策略",
    genres: ["建造规划"],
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
    description: "拖动手牌凑顺子，比较弃牌再敲牌。挑战百分快局与松果杯，逐手复盘学会防下扣。",
    searchAliases: ["精品再造", "再造四十五款", "Boopland Recrafted 45"],
    path: "./games/gin-rummy/index.html",
    compositeScore: 91, // v1 基础分 93；传统牌棋偏好 -2。
    category: "棋牌",
    genres: ["经典纸牌"],
    color: "#fdeed4",
    cover: "./games/gin-rummy/cover-art-v2.webp",
    locales: {
      en: { title: "Gin Rummy", description: "Arrange runs, compare discards and knock. Race to 100, play the Acorn Cup and replay each turn." },
      ja: { title: "ジンラミー", description: "手札を並べ、捨て札を比べてノック。100点戦とどんぐり杯に挑み、一手ずつ振り返ろう。" },
      ko: { title: "진 러미", description: "패를 정리하고 버릴 카드를 비교해 노크하세요. 100점 대결과 도토리 컵에 도전하고 한 수씩 복기해요." },
      fr: { title: "Gin Rami", description: "Formez vos suites, comparez les défausses et frappez. Visez 100 points, jouez la coupe et revoyez chaque tour." },
      de: { title: "Gin Rommé", description: "Bilde Folgen, vergleiche Ablagen und klopfe. Spiele bis 100 oder im Eichelcup und sieh jeden Zug noch mal an." },
      es: { title: "Gin Rummy", description: "Forma escaleras, compara descartes y cierra. Juega a 100 o disputa la Copa Bellota y repasa cada turno." },
      'pt-BR': { title: "Gin Rummy", description: "Monte sequências, compare descartes e bata. Jogue até 100 ou dispute a Copa Bolota e reveja cada turno." }
    }
  },
  {
    title: "街角咖啡店",
    description: "接一张小票，亲手做一杯咖啡。照看排队的客人，打烊算账，让街角小店慢慢长大。",
    path: "./games/corner-coffee/index.html",
    compositeScore: 93,
    category: "休闲",
    genres: ["模拟经营", "美食制作"],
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
    genres: ["经典纸牌"],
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
    description: "和小麦、阿栗打三盘赛，换座复盘，再试试十二道明牌残局。",
    searchAliases: ["精品再造", "再造四十五款", "Boopland Recrafted 45"],
    path: "./games/doudizhu/index.html",
    compositeScore: 91.5, // v1 基础分 93.5；传统牌棋偏好 -2。
    category: "棋牌",
    genres: ["经典纸牌"],
    color: "#fdf0d9",
    cover: "./games/doudizhu/cover-art-v2.webp",
    locales: {
      en: { title: "Dou Dizhu", description: "Play a three-round cup, replay a turn from any seat and solve 12 open-hand endgames." },
      ja: { title: "闘地主", description: "三局戦で腕試し。席を替えて一手をやり直し、全員の札が見える詰め問題12問に挑戦。" },
      ko: { title: "더우디주", description: "세 판 승부를 펼치고 자리를 바꿔 복기한 뒤, 모든 패가 보이는 끝내기 12문제에 도전하세요." },
      fr: { title: "Dou Dizhu", description: "Disputez trois manches, rejouez depuis une autre place et résolvez 12 fins de partie à découvert." },
      de: { title: "Dou Dizhu", description: "Spiele drei Runden, übernimm beim Rückblick einen anderen Platz und löse 12 offene Endspiele." },
      es: { title: "Dou Dizhu", description: "Juega una copa de tres rondas, repite jugadas desde otro asiento y resuelve 12 finales a cartas vistas." },
      'pt-BR': { title: "Dou Dizhu", description: "Dispute três rodadas, refaça jogadas de outro lugar e resolva 12 finais com as mãos abertas." }
    }
  },
  {
    title: "红心大战",
    description: "和三位牌友避分、射月。练残局，挑战六副赛季牌，逐墩试算换张牌的结果。",
    searchAliases: ["精品再造", "再造四十五款", "Boopland Recrafted 45"],
    path: "./games/hearts/index.html",
    compositeScore: 91, // v1 基础分 93；传统牌棋偏好 -2。
    category: "棋牌",
    genres: ["经典纸牌"],
    color: "#fdeed6",
    cover: "./games/hearts/cover-art-v2.webp",
    locales: {
      en: { title: "Hearts", description: "Dodge points or shoot the moon. Try six season deals, solve endgames and replay tricks with a different card." },
      ja: { title: "ハーツ", description: "罰点を避けるか、月を狙うか。終盤練習とシーズンの6局に挑み、別の札で結果を比べよう。" },
      ko: { title: "하트", description: "벌점을 피하거나 슛 더 문에 도전하세요. 끝내기와 시즌 여섯 판을 즐기고 다른 카드로 트릭을 복기해요." },
      fr: { title: "Dame de pique", description: "Évitez les points ou visez le grand chelem. Jouez six donnes, travaillez les fins de manche et comparez vos cartes pli par pli." },
      de: { title: "Hearts", description: "Meide Punkte oder wage den Durchmarsch. Spiele sechs Saisonblätter, löse Endspiele und vergleiche Karten Stich für Stich." },
      es: { title: "Corazones", description: "Evita puntos o alcanza la luna. Juega seis repartos de temporada, resuelve finales y prueba otras cartas al repasar las bazas." },
      'pt-BR': { title: "Copas", description: "Evite pontos ou acerte a lua. Jogue seis rodadas da temporada, resolva finais e teste outras cartas ao rever as vazas." }
    }
  },
  {
    title: "南通长牌",
    description: "跟美侯、二候学认长牌，解残局，打双将轮庄赛。逐手复盘，看看换张牌能多听几张。",
    searchAliases: ["精品焕新", "焕新四十五款", "Boopland Renewed 45"],
    path: "./games/nantong-changpai/index.html",
    compositeScore: 91.5, // v1 基础分 93.5；传统牌棋偏好 -2。
    category: "棋牌",
    genres: ["经典纸牌"],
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
    compositeScore: 93.8,
    category: "休闲",
    genres: ["穿衣搭配"],
    searchAliases: ["换装", "穿搭"],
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
    compositeScore: 94.3,
    category: "解谜",
    genres: ["剧情流", "冒险探索"],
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
    compositeScore: 94.3,
    category: "策略",
    genres: ["塔防"],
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
    compositeScore: 95.5,
    category: "益智",
    genres: ["消除"],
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
    genres: ["收纳整理"],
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
    compositeScore: 92.0,
    category: "益智",
    genres: ["消除"],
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
    compositeScore: 90.3,
    category: "益智",
    genres: ["推箱滑块"],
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
    description: "陪小猫推箱过冰道、压铃开门。72 间小屋，还有每日仓库和自编题。",
    searchAliases: ["精品再造", "再造四十五款", "Boopland Recrafted 45"],
    path: "./games/cat-sokoban/index.html",
    compositeScore: 98,
    category: "益智",
    genres: ["推箱滑块"],
    color: "#fdf1dc",
    cover: "./games/cat-sokoban/cover-featured.webp",
    locales: {
      en: { title: "Cat & Crates", description: "Slide crates over ice and ring bells in 72 rooms. Try the daily depot or build your own puzzle." },
      ja: { title: "ねこの箱運び", description: "ねこと箱を押して鈴で扉を開こう。72の部屋と毎日のパズル、部屋づくりも。" },
      ko: { title: "고양이 상자 밀기", description: "고양이와 얼음 위로 상자를 밀고 방울로 문을 열어요. 방 72개와 오늘의 창고, 방 만들기까지!" },
      fr: { title: "Chat & cartons", description: "Faites glisser les cartons et sonner les cloches dans 72 pièces. Explorez le dépôt du jour ou créez votre énigme." },
      de: { title: "Katze & Kisten", description: "Schiebe Kisten übers Eis und läute Glocken in 72 Räumen. Löse das Tagesrätsel oder baue eigene Räume." },
      es: { title: "Gato y cajas", description: "Desliza cajas y toca campanas en 72 habitaciones. Prueba el almacén diario o crea tu propio reto." },
      'pt-BR': { title: "Gato e caixas", description: "Deslize caixas no gelo e toque sinos em 72 quartos. Visite o depósito diário ou crie seu desafio." }
    }
  },
  {
    title: "云间来信",
    searchAliases: ["云间来信 · 跳一跳", "精品再造", "再造四十五款", "Boopland Recrafted 45"],
    description: "按住蓄力，松手跳向花心。和小夏借风送信，选近云避风或去远岛盖戳，挑战三站邮路巡回赛。",
    path: "./games/cloud-leap/index.html",
    compositeScore: 95,
    category: "动作",
    genres: ["跳跃闪避"],
    color: "#feefd9",
    cover: "./games/cloud-leap/cover-art-v2.webp",
    locales: {
      en: { title: "Cloud Letters · Jump", description: "Hold, then release to leap. Carry letters on the wind, take shelter or collect far stamps on a three-stop tour." },
      ja: { title: "雲からの手紙 · ジャンプ", description: "長押しして離すと花へジャンプ。風に乗って手紙を届けよう。近くの傘か遠い島の切手を選び、三駅を巡ろう。" },
      ko: { title: "구름 편지 · 점프", description: "길게 눌렀다 놓아 꽃으로 뛰세요. 가까운 우산과 먼 섬의 우표 사이에서 길을 골라 세 역에 편지를 배달해요." },
      fr: { title: "Lettres des nuages · Sauts", description: "Maintenez puis relâchez pour sauter. Livrez le courrier en trois étapes, entre parapluies proches et timbres lointains." },
      de: { title: "Wolkenpost · Hüpfspiel", description: "Halten und loslassen zum Springen. Bring Briefe zu drei Stationen und wähle zwischen Windschutz und fernen Briefmarken." },
      es: { title: "Cartas de las nubes · Saltos", description: "Mantén y suelta para saltar. Reparte cartas en tres paradas y elige entre el refugio cercano o el sello lejano." },
      'pt-BR': { title: "Cartas das nuvens · Saltos", description: "Segure e solte para pular. Entregue cartas em três paradas e escolha entre o abrigo próximo e o selo distante." }
    }
  },
  {
    title: "上班摸鱼",
    description: "按住摸鱼，红灯松手。换工位做小任务，连躲巡查，挑战每日目标。",
    searchAliases: ["精品焕新", "焕新四十五款", "Boopland Renewed 45"],
    path: "./games/office-slacker/index.html",
    compositeScore: 92.5,
    category: "休闲",
    genres: ["反应挑战"],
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
    searchAliases: ["九宫格探险·迷雾篇", "精品再造", "再造四十五款", "Boopland Recrafted 45"],
    description: "读懂成对的雾中线索，带着灯火和遗物穿过五层秘境，寻找三种结局。",
    path: "./games/ninefold-quest/index.html",
    compositeScore: 93,
    category: "策略",
    genres: ["冒险探索"],
    color: "#fdeed6",
    cover: "./games/ninefold-quest/cover-art-v2.webp",
    locales: {
      en: { title: "Ninefold Quest", description: "Read paired clues in the mist. Carry light and relics through five floors to find three endings." },
      ja: { title: "九マスの冒険・霧の章", description: "霧の印を読み、灯火と遺物を携えて五つの階を進み、三つの結末を探そう。" },
      ko: { title: "아홉 칸 모험 · 안개 편", description: "안개 속 짝 단서를 읽고 등불과 유물을 챙겨 다섯 층에서 세 가지 결말을 찾아요." },
      fr: { title: "Neuf cases d’aventure", description: "Déchiffrez les paires dans la brume et emportez lampe et reliques sur cinq étages pour découvrir trois fins." },
      de: { title: "Neun-Felder-Abenteuer", description: "Deute die Zeichenpaare im Nebel. Nimm Licht und Relikte durch fünf Ebenen mit und finde drei Enden." },
      es: { title: "Aventura en nueve casillas", description: "Descifra las pistas por parejas y lleva luz y reliquias por cinco pisos para descubrir tres finales." },
      'pt-BR': { title: "Aventura em nove casas", description: "Decifre as pistas em pares e leve luz e relíquias por cinco andares para descobrir três finais." }
    }
  },
  {
    title: "弹珠派对",
    description: "拖动瞄准，松手连发。借风轮和传送门击碎珍珠，冲刺每日盘，回看精彩连锁。",
    searchAliases: ["精品再造", "再造四十五款", "Boopland Recrafted 45"],
    path: "./games/marble-rush/index.html",
    compositeScore: 95,
    category: "休闲",
    genres: ["瞄准弹射"],
    color: "#feefd7",
    cover: "./games/marble-rush/cover-art-v2.webp",
    locales: {
      en: { title: "Marble Party", description: "Aim and release. Bounce through spinners and gates, crack pearls, chase the daily score and replay your chains." },
      ja: { title: "ビー玉パーティー", description: "狙って離して連射！風車とワープで真珠を割ろう。日替わりの台と連鎖リプレイも。" },
      ko: { title: "구슬 파티", description: "조준하고 놓으면 구슬이 쏟아져요! 바람개비와 포털로 진주를 깨고 오늘의 판에 도전해요. 연쇄 장면도 다시 볼 수 있어요." },
      fr: { title: "Fête des billes", description: "Visez et relâchez ! Brisez les perles grâce aux moulins et portails, tentez le défi du jour et revoyez vos enchaînements." },
      de: { title: "Murmelparty", description: "Zielen und loslassen! Nutze Räder und Tore, knacke Perlen, spiele die Tagesrunde und sieh dir deine Ketten noch mal an." },
      es: { title: "Fiesta de canicas", description: "Apunta y suelta. Rompe perlas con molinos y portales, prueba la mesa del día y revive tus cadenas." },
      'pt-BR': { title: "Festa de bolinhas", description: "Mire e solte. Use moinhos e portais para quebrar pérolas, encare a mesa do dia e reveja as reações em cadeia." }
    }
  },
  {
    title: "迷你割草",
    description: "飞叶绕身，捡绿晶配本领。选个伙伴守住三分钟，或追纸鹤、转风车，挑战无尽草地。",
    searchAliases: ["精品焕新", "焕新四十五款", "Boopland Renewed 45"],
    path: "./games/mini-mow/index.html",
    compositeScore: 93,
    category: "动作",
    genres: ["跳跃闪避"],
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
    genres: ["数字逻辑"],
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
    genres: ["跳跃闪避", "反应挑战"],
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
    genres: ["跳跃闪避"],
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
    compositeScore: 91.3,
    category: "休闲",
    genres: ["跳跃闪避"],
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
    genres: ["棋类对弈"],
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
    genres: ["反应挑战"],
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
    genres: ["解压"],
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
    genres: ["驾驶竞速"],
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
    genres: ["连线铺路"],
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
    genres: ["冒险探索"],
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
    genres: ["收纳整理", "反应挑战"],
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
    genres: ["反应挑战"],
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
    genres: ["收纳整理"],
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
    compositeScore: 90.8,
    category: "益智",
    genres: ["数字逻辑"],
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
    genres: ["瞄准弹射", "物理机关"],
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
    compositeScore: 95.5,
    category: "休闲",
    genres: ["合成"],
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
    description: "看准摆向出钩，踩准绿区提速。重温经典六关，或去四层矿脉里寻齐十种藏品。",
    searchAliases: ["精品再造", "再造四十五款", "Boopland Recrafted 45"],
    path: "./games/gold-miner/index.html",
    order: 50,
    compositeScore: 94.3,
    category: "休闲",
    genres: ["解压", "反应挑战"],
    color: "#fcefda",
    cover: "./games/gold-miner/cover-art-v2.webp",
    locales: {
      en: { title: "Gold Miner", description: "Time your hook and boost in green. Revisit six classic mines or find ten collectibles across four strata." },
      ja: { title: "金鉱ほり", description: "狙って下ろし、緑で加速。懐かしい6鉱区や4つの地層で10種類の宝探し。" },
      ko: { title: "황금 광부", description: "방향을 보고 초록 구간에서 가속해요. 클래식 6단계와 네 지층에서 수집품 열 가지를 찾아요." },
      fr: { title: "Chercheur d’or", description: "Lancez le crochet et accélérez dans le vert. Explorez six mines classiques ou cherchez dix objets dans quatre strates." },
      de: { title: "Goldgräber", description: "Wirf den Haken aus und gib im grünen Bereich Schub. Spiele sechs klassische Minen oder sammle zehn Fundstücke in vier Schichten." },
      es: { title: "Minero de oro", description: "Lanza el gancho y acelera en verde. Vuelve a seis minas clásicas o busca diez objetos en cuatro estratos." },
      'pt-BR': { title: "Garimpeiro", description: "Lance o gancho e acelere no verde. Volte às seis minas clássicas ou busque dez itens em quatro camadas." }
    }
  },
  {
    title: "纸间祖玛",
    description: "转动小青蛙，串起三颗同色彩珠，让连锁消除开满纸上的小花园。",
    path: "./games/paper-zuma/index.html",
    order: 51,
    compositeScore: 90.0,
    category: "休闲",
    genres: ["消除", "瞄准弹射"],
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
    compositeScore: 90.5, // v1 基础分 90.5；传统牌棋偏好 -2。
    category: "棋牌",
    genres: ["经典纸牌"],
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
    compositeScore: 92.5,
    category: "益智",
    genres: ["物理机关"],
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
    compositeScore: 91.8,
    category: "动作",
    genres: ["跳跃闪避"],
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
    compositeScore: 91.8,
    category: "休闲",
    genres: ["体育运动", "瞄准弹射"],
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
    genres: ["跳跃闪避", "反应挑战"],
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
    description: "种下果实，让波纹唤醒花苞、铺出浮叶桥。解开十二座花岛，或和森林伙伴来场限时对决。",
    searchAliases: ["精品再造", "再造四十五款", "Boopland Recrafted 45"],
    path: "./games/forest-bomber/index.html",
    order: 57,
    compositeScore: 92,
    category: "动作",
    genres: ["冒险探索"],
    color: "#fcf0db",
    cover: "./games/forest-bomber/cover-art-v2.webp",
    locales: {
      en: { title: "Forest Bomber", description: "Plant fruit to wake buds and grow lily bridges. Solve twelve islands or face the forest friends in timed rounds." },
      ja: { title: "森のボンバーフォックス", description: "木の実の波紋で花を咲かせ、葉の橋を架けよう。12の島の謎解きと森の仲間との時間制対戦。" },
      ko: { title: "숲속 폭탄 여우", description: "열매의 파동으로 꽃을 피우고 잎사귀 다리를 만들어요. 섬 12곳의 퍼즐과 숲속 친구들과의 시간제 대결에 도전하세요." },
      fr: { title: "Bombes en forêt", description: "Faites fleurir les bourgeons et créez des ponts de nénuphars. Résolvez les énigmes de douze îles ou défiez les animaux de la forêt." },
      de: { title: "Waldbomber", description: "Lass mit Fruchtwellen Knospen blühen und Blattbrücken wachsen. Löse zwölf Inselrätsel oder tritt gegen die Waldtiere an." },
      es: { title: "Bombas del bosque", description: "Haz florecer capullos y crea puentes de hojas con las ondas de las frutas. Resuelve doce islas o reta a los animales del bosque." },
      'pt-BR': { title: "Bombas na floresta", description: "Use ondas de frutas para abrir botões de flores e criar pontes de folhas. Resolva doze ilhas ou desafie a turma da floresta." }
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
    genres: ["美食制作", "模拟经营"],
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
    genres: ["数字逻辑"],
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
    description: "画木桥，系吊索，让邮车满载过桥。挑战 54 关和每日邮路，存下最省钱的蓝图。",
    searchAliases: ["精品再造", "再造四十五款", "Boopland Recrafted 45"],
    path: "./games/paper-bridge/index.html",
    order: 60,
    compositeScore: 95,
    category: "益智",
    genres: ["物理机关", "建造规划"],
    color: "#fcf0de",
    cover: "./games/paper-bridge/cover-featured.webp",
    locales: {
      en: { title: "Paper Bridge", description: "Brace a timber bridge for the mail van. Try 54 crossings and a daily route, and save your cheapest plans." },
      ja: { title: "紙の橋づくり", description: "木とロープで橋を架け、郵便車を渡そう。全54面と日替わりの配達路で、最も安く渡れた図面を保存。" },
      ko: { title: "종이 다리 공학자", description: "나무와 밧줄로 다리를 놓아 우편차를 건네세요. 54개 스테이지와 오늘의 길에서 최저 비용 설계도를 남겨 보세요." },
      fr: { title: "Ponts de papier", description: "Bois, cordes et fourgon postal. Relevez 54 défis et celui du jour, puis gardez vos plans les plus économiques." },
      de: { title: "Papierbrücken", description: "Baue mit Holz und Seilen für den Postwagen. Meistere 54 Brücken und die Tagesroute und sichere deine günstigsten Pläne." },
      es: { title: "Puentes de papel", description: "Tiende un puente de madera y cuerdas para el correo. Supera 54 cruces y la ruta diaria y guarda tus planos más económicos." },
      'pt-BR': { title: "Pontes de papel", description: "Construa pontes de madeira e corda para o furgão postal. Encare 54 travessias e a rota diária e salve seus projetos mais baratos." }
    }
  },
  {
    title: "争上游",
    description: "滑选连牌，和两位牌友争上游。练十二道残局，打三局积分赛，换座重走关键一手。",
    searchAliases: ["精品再造", "再造四十五款", "Boopland Recrafted 45"],
    path: "./games/climb-up/index.html",
    order: 61,
    compositeScore: 91.8, // v1 基础分 93.8；传统牌棋偏好 -2。
    category: "棋牌",
    genres: ["经典纸牌"],
    color: "#fef0d7",
    cover: "./games/climb-up/cover-art-v2.webp",
    locales: {
      en: { title: "Climb Up", description: "Swipe to build runs and finish first. Try 12 endgames, a three-deal cup and replays from any seat." },
      ja: { title: "争上游", description: "なぞって連番を作り、先に上がろう。12問の終盤練習、全3局の大会、席を替えての再挑戦も。" },
      ko: { title: "정상으로", description: "밀어서 연속 패를 만들고 먼저 손을 비워요. 끝내기 12문제와 세 판 대회에 도전하고 자리를 바꿔 복기하세요." },
      fr: { title: "Vers le sommet", description: "Glissez pour former des suites et finir en tête. Essayez 12 fins de partie, une coupe en trois manches et changez de place pour rejouer." },
      de: { title: "Ganz nach oben", description: "Wische für Folgen und lege zuerst alle Karten ab. Übe 12 Endspiele, spiele drei Pokalrunden oder wechsle beim Nachspielen den Platz." },
      es: { title: "A la cima", description: "Desliza para formar escaleras y termina primero. Prueba 12 finales, una copa de tres rondas y repite desde otro asiento." },
      'pt-BR': { title: "Rumo ao topo", description: "Deslize para montar sequências e termine primeiro. Treine 12 finais, dispute uma copa de três rodadas e rejogue de outro lugar." }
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
    genres: ["反应挑战"],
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
    genres: ["物理机关"],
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
    genres: ["建造规划", "连线铺路", "模拟经营"],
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
    genres: ["连线铺路"],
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
    genres: ["体育运动", "双人同屏", "瞄准弹射"],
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
    description: "拨动铅笔挡板，接住三颗流星，穿越潮汐之门，点亮 LUNA 赚双倍分。",
    searchAliases: ["精品再造", "再造四十五款", "Boopland Recrafted 45"],
    path: "./games/paper-pinball/index.html",
    compositeScore: 95,
    category: "动作",
    genres: ["瞄准弹射", "反应挑战"],
    color: "#fdedd6",
    cover: "./games/paper-pinball/cover-art-v2.webp",
    locales: {
      "zh-CN": { title: "纸上弹珠台", description: "拨动铅笔挡板，接住三颗流星，穿越潮汐之门，点亮 LUNA 赚双倍分。" },
      "en": { title: "Paper Pinball", description: "Flip three meteors, warp through tide gates and light LUNA for double points." },
      "ja": { title: "紙のピンボール", description: "3球の流星を打ち返し、潮のゲートを抜けよう。LUNAをそろえると得点2倍。" },
      "ko": { title: "종이 핀볼", description: "유성 세 개를 받아치고 파도 관문을 통과하세요. LUNA를 밝히면 점수가 두 배예요." },
      "fr": { title: "Flipper de papier", description: "Renvoyez trois météores, franchissez les portes marines et allumez LUNA pour doubler vos points." },
      "de": { title: "Papierflipper", description: "Spiele drei Meteore, nutze Gezeitentore und erleuchte LUNA für doppelte Punkte." },
      "es": { title: "Pinball de papel", description: "Devuelve tres meteoros, cruza portales de marea y enciende LUNA para duplicar puntos." },
      "pt-BR": { title: "Pinball de papel", description: "Rebata três meteoros, atravesse portais da maré e acenda LUNA para dobrar os pontos." }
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
    genres: ["找茬寻物"],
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
    genres: ["物理机关"],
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
    genres: ["回合战术"],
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
    description: "从四宫格练到九宫格，跟着图解排除候选数。每天解一题，错填的格子还能再练。",
    searchAliases: ["精品再造", "再造四十五款", "Boopland Recrafted 45"],
    path: "./games/pencil-sudoku/index.html",
    compositeScore: 93.8,
    category: "益智",
    genres: ["数字逻辑"],
    color: "#fcf0d9",
    cover: "./games/pencil-sudoku/cover-art-v2.webp",
    locales: {
      "zh-CN": { title: "铅笔数独", description: "从四宫格练到九宫格，跟着图解排除候选数。每天解一题，错填的格子还能再练。" },
      en: { title: "Pencil Sudoku", description: "Go from 4×4 to 9×9 with illustrated deductions, daily puzzles and a chance to retry your mistakes." },
      ja: { title: "えんぴつ数独", description: "4×4から9×9へ。図解で候補の絞り方を学び、毎日一問に挑戦。間違えたマスも復習できます。" },
      ko: { title: "연필 스도쿠", description: "4×4부터 9×9까지, 그림으로 후보를 지우는 법을 배워요. 매일 한 문제를 풀고 틀린 칸에 다시 도전하세요." },
      fr: { title: "Sudoku au crayon", description: "Du 4×4 au 9×9, éliminez les candidats à l’aide de schémas. Résolvez la grille du jour et revoyez vos erreurs." },
      de: { title: "Bleistift-Sudoku", description: "Von 4×4 bis 9×9 zeigen Skizzen, welche Zahlen wegfallen. Löse das Tagesrätsel und übe knifflige Felder erneut." },
      es: { title: "Sudoku a lápiz", description: "Del 4×4 al 9×9, aprende a descartar candidatos con diagramas. Resuelve el reto diario y repasa tus errores." },
      "pt-BR": { title: "Sudoku a lápis", description: "Do 4×4 ao 9×9, aprenda a eliminar candidatos com diagramas. Resolva o desafio diário e reveja seus erros." }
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
    genres: ["手工创作"],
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
    genres: ["侦探推理"],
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
    genres: ["数字逻辑", "连线铺路"],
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
    genres: ["体育运动", "驾驶竞速", "跳跃闪避"],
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
    genres: ["体育运动", "反应挑战"],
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
    genres: ["跳跃闪避"],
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
    genres: ["反应挑战"],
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
    genres: ["反应挑战"],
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
    genres: ["找茬寻物"],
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
    genres: ["连线铺路", "物理机关"],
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
    "genres": ["模拟经营", "建造规划"],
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
    genres: ["物理机关"],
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
    genres: ["冒险探索"],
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
    "genres": ["手工创作"],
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
    genres: ["回合战术", "双人同屏"],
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
    "description": "夹子翻色，争夺四角。挑战四档电脑和巡回赛，或与好友同屏对弈，在棋课与复盘中试走妙手。",
    "category": "棋牌",
    "genres": ["棋类对弈", "双人同屏"],
    searchAliases: ["精品再造", "再造四十五款", "Boopland Recrafted 45"],
    "path": "./games/paper-reversi/index.html",
    compositeScore: 92.3, // v1 基础分 94.3；传统牌棋偏好 -2。
    "cover": "./games/paper-reversi/cover-art-v2.webp",
    "color": "#fdeed6",
    "locales": {
      "zh-CN": { "title": "纸间黑白棋", "description": "夹子翻色，争夺四角。挑战四档电脑和巡回赛，或与好友同屏对弈，在棋课与复盘中试走妙手。" },
      "en": { "title": "Paper Reversi", "description": "Trap discs and claim corners. Face four CPU levels, play a friend or tour four boards. Try new lines in lessons and replays." },
      "ja": { "title": "紙のリバーシ", "description": "石を挟んで角を取ろう。4段階の相手や二人対戦、ツアーに挑戦。練習と棋譜で別の手も試せます。" },
      "ko": { "title": "종이 리버시", "description": "돌을 뒤집고 귀를 잡으세요. 4단계 컴퓨터, 두 명 대전과 투어를 즐기고 연습과 복기로 다른 수를 시험해 보세요." },
      "fr": { "title": "Reversi sur papier", "description": "Retournez les pions et prenez les coins. Quatre niveaux, duo et circuit. Testez des variantes en cours et en révision." },
      "de": { "title": "Reversi auf Papier", "description": "Drehe Steine und sichere Ecken. Spiele auf vier Stufen, zu zweit oder auf Tour. Teste Varianten in Kurs und Analyse." },
      "es": { "title": "Reversi de papel", "description": "Voltea fichas y gana esquinas. Juega en cuatro niveles, en pareja o de gira. Prueba variantes en clases y al repasar." },
      "pt-BR": { "title": "Reversi de papel", "description": "Vire peças e dispute os cantos. Jogue em quatro níveis, em dupla ou no circuito. Teste variantes nas aulas e nas revisões." }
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
    genres: ["棋类对弈", "双人同屏"],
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
    genres: ["冒险探索"],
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
    genres: ["模拟经营", "种植养成"],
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
    genres: ["找茬寻物", "解压"],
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
    genres: ["模拟经营"],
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
    genres: ["手工创作"],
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
    genres: ["连线铺路"],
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
    "description": "红黑相间，按花色从 A 收到 K。翻一张或三张，挑战有解题库和每日牌局，复盘时换条路再试。",
    searchAliases: ["精品再造", "再造四十五款", "Boopland Recrafted 45"],
    "path": "./games/klondike/index.html",
    compositeScore: 92.3, // v1 基础分 94.3；传统牌棋偏好 -2。
    "cover": "./games/klondike/cover-art-v2.webp",
    "category": "棋牌",
    "genres": ["经典纸牌"],
    "color": "#fdf2e1",
    "locales": {
      "en": {
        "title": "Paper Klondike",
        "description": "Draw one or three and build each suit from ace to king. Try solvable deals and daily challenges, or rewind to explore another line."
      },
      "ja": {
        "title": "紙のソリティア",
        "description": "1枚・3枚めくりで同じマークをAからKへ。解ける問題集や今日の一局に挑み、分岐に戻って別の手も試そう。"
      },
      "ko": {
        "title": "종이 솔리테어",
        "description": "한 장 또는 세 장씩 뽑아 무늬별로 A부터 K까지 모으세요. 풀이가 있는 문제와 오늘의 판에 도전하고 복기로 다른 수를 시도하세요."
      },
      "fr": {
        "title": "Solitaire de papier",
        "description": "Piochez une ou trois cartes et montez chaque couleur de l’as au roi. Tentez les défis résolubles et la donne du jour, puis explorez une autre piste."
      },
      "de": {
        "title": "Papier-Solitär",
        "description": "Ziehe eine oder drei Karten und sammle jede Farbe vom Ass bis zum König. Löse Aufgaben und Tagesspiele und gehe zurück, um andere Züge zu testen."
      },
      "es": {
        "title": "Solitario de papel",
        "description": "Roba una o tres cartas y ordena cada palo del as al rey. Prueba los retos con solución y la partida diaria. Retrocede para explorar otra ruta."
      },
      "pt-BR": {
        "title": "Paciência de papel",
        "description": "Compre uma ou três cartas e monte cada naipe do ás ao rei. Experimente jogos com solução e desafios diários. Volte para testar outro caminho."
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
    "genres": ["经典纸牌"],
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
    "genres": ["消除"],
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
    compositeScore: 90.5, // v1 基础分 90.5；传统牌棋偏好 -2。
    "cover": "./games/xiangqi/cover-art-v2.webp",
    "category": "棋牌",
    "genres": ["棋类对弈"],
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
    compositeScore: 90.5, // v1 基础分 90.5；传统牌棋偏好 -2。
    "cover": "./games/chess/cover-art-v2.webp",
    "category": "棋牌",
    "genres": ["棋类对弈"],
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
    "description": "连跳升王，解每日残局。挑战三档电脑或双人换色杯赛，逐手复盘。",
    "category": "棋牌",
    "genres": ["棋类对弈", "双人同屏"],
    searchAliases: ["精品再造", "再造四十五款", "Boopland Recrafted 45"],
    "path": "./games/checkers/index.html",
    compositeScore: 91, // v1 基础分 93；传统牌棋偏好 -2。
    "cover": "./games/checkers/cover-art-v2.webp",
    "color": "#fdefd9",
    "locales": {
      "en": {
        "title": "Paper Checkers",
        "description": "Chain jumps and crown kings. Solve daily endings, play three AI levels or swap colors in a local cup. Review each move."
      },
      "ja": {
        "title": "紙のチェッカー",
        "description": "連続取りでキングへ。今日の終盤問題、3段階のAI、色を交替する二人杯と棋譜再生。"
      },
      "ko": {
        "title": "종이 체커",
        "description": "연속 잡기로 킹이 되세요. 오늘의 끝내기, 세 단계 AI와 색을 바꾸는 2인 대회, 한 수씩 복기를 즐기세요."
      },
      "fr": {
        "title": "Dames sur papier",
        "description": "Enchaînez les prises. Finale du jour, trois niveaux d’IA, coupe à deux en alternant les couleurs et revue des coups."
      },
      "de": {
        "title": "Dame auf Papier",
        "description": "Springe zur Dame. Löse Tagesrätsel, spiele gegen drei KI-Stufen oder zu zweit mit Farbwechsel und prüfe jeden Zug."
      },
      "es": {
        "title": "Damas de papel",
        "description": "Encadena saltos y corona. Final diario, tres niveles de IA, copa a dos con cambio de color y repaso jugada a jugada."
      },
      "pt-BR": {
        "title": "Damas de papel",
        "description": "Emende saltos e faça damas. Final diário, três níveis de IA, copa a dois com troca de cores e revisão lance a lance."
      }
    },
    "order": 105
  },
  {
    "title": "纸间双陆棋",
    "description": "和三档铅笔对手争夺五分，推演打吃概率，挑战 12 道残局，逐局复盘。",
    searchAliases: ["精品再造", "再造四十五款", "Boopland Recrafted 45"],
    "path": "./games/backgammon/index.html",
    compositeScore: 91.5, // v1 基础分 93.5；传统牌棋偏好 -2。
    "cover": "./games/backgammon/cover-art-v2.webp",
    "category": "棋牌",
    "genres": ["棋类对弈"],
    "color": "#fdedd4",
    "locales": {
      "en": {
        "title": "Paper Backgammon",
        "description": "Race Pencil to five on three difficulty levels. Check hit odds, solve 12 puzzles and replay each game."
      },
      "ja": {
        "title": "紙のバックギャモン",
        "description": "3段階のえんぴつと5点先取の対局。ヒット確率を調べ、12問の練習と棋譜の振り返りを楽しもう。"
      },
      "ko": {
        "title": "종이 백개먼",
        "description": "세 난이도의 연필과 5점 승부를 펼쳐요. 잡기 확률을 확인하고 12개 문제에 도전한 뒤 대국을 복기하세요."
      },
      "fr": {
        "title": "Backgammon de papier",
        "description": "Visez cinq points face à Crayon sur trois niveaux. Estimez les frappes, relevez 12 défis et revoyez vos parties."
      },
      "de": {
        "title": "Papier-Backgammon",
        "description": "Spiele bis fünf gegen Bleistift in drei Stufen. Prüfe Schlagchancen, löse 12 Aufgaben und sieh dir Partien erneut an."
      },
      "es": {
        "title": "Backgammon de papel",
        "description": "Juega a cinco puntos contra Lápiz en tres niveles. Consulta las probabilidades de captura, resuelve 12 retos y repasa tus partidas."
      },
      "pt-BR": {
        "title": "Gamão de papel",
        "description": "Dispute cinco pontos contra Lápis em três níveis. Veja as chances de captura, resolva 12 desafios e reveja as partidas."
      }
    },
    "order": 106
  },
  {
    "title": "播种棋",
    "description": "逐颗播种，连走捕获。挑战棋师和每日残局，或与朋友同屏赛六局。",
    searchAliases: ["精品再造", "再造四十五款", "Boopland Recrafted 45"],
    "path": "./games/mancala/index.html",
    compositeScore: 91.8, // v1 基础分 93.8；传统牌棋偏好 -2。
    "cover": "./games/mancala/cover-art-v2.webp",
    "category": "棋牌",
    "genres": ["棋类对弈", "双人同屏"],
    "color": "#fcf0da",
    "locales": {
      "en": {
        "title": "Kalah",
        "description": "Chain turns and captures. Take on the Master, solve a daily endgame or play six rounds with a friend."
      },
      "ja": {
        "title": "種まき棋",
        "description": "連続手と捕獲で種を集めよう。名人戦、日替わりの詰め問題、ふたりで遊ぶ全6局の対戦も。"
      },
      "ko": {
        "title": "씨앗 심기",
        "description": "추가 차례와 잡기로 씨앗을 모으세요. 명인 대결과 매일 바뀌는 끝내기, 친구와 함께하는 여섯 판도 즐겨 보세요."
      },
      "fr": {
        "title": "Kalah",
        "description": "Enchaînez les coups et les captures. Défiez le maître, résolvez la fin de partie du jour ou jouez six manches à deux."
      },
      "de": {
        "title": "Kalah",
        "description": "Kombiniere Extrazüge und Fänge. Fordere den Meister heraus, löse das Tagesrätsel oder spiele sechs Runden zu zweit."
      },
      "es": {
        "title": "Kalah",
        "description": "Encadena turnos y capturas. Desafía al maestro, resuelve el final diario o juega seis rondas en pareja."
      },
      "pt-BR": {
        "title": "Kalah",
        "description": "Combine turnos extras e capturas. Desafie o mestre, resolva o final do dia ou jogue seis rodadas com um amigo."
      }
    },
    "order": 107
  },
  {
    "title": "铅笔数和",
    "description": "用 1–9 填出横纵数和，在 90 道题和每日题里筛组合、找交点，回看每一步推理。",
    searchAliases: ["精品再造", "再造四十五款", "Boopland Recrafted 45"],
    "path": "./games/pencil-kakuro/index.html",
    compositeScore: 93,
    "cover": "./games/pencil-kakuro/cover-art-v2.webp",
    "category": "益智",
    "genres": ["数字逻辑"],
    "color": "#fdeed6",
    "locales": {
      "en": {
        "title": "Pencil Kakuro",
        "description": "Fill crossing sums with 1–9. Filter combinations and retrace the logic in 90 puzzles and a daily challenge."
      },
      "ja": {
        "title": "えんぴつカックロ",
        "description": "1〜9で縦横の合計を合わせよう。全90問と今日の問題で、組み合わせを絞り、解き方を振り返れます。"
      },
      "ko": {
        "title": "연필 카쿠로",
        "description": "1~9로 가로세로 합을 맞춰 보세요. 90문제와 오늘의 문제에서 조합을 좁히고 풀이를 복기해요."
      },
      "fr": {
        "title": "Kakuro au crayon",
        "description": "Croisez les sommes avec les chiffres de 1 à 9. Filtrez les combinaisons et revoyez le raisonnement sur 90 grilles et le défi du jour."
      },
      "de": {
        "title": "Bleistift-Kakuro",
        "description": "Bilde mit 1–9 die passenden Summen. Filtere Kombinationen und prüfe den Lösungsweg in 90 Rätseln und der Tagesaufgabe."
      },
      "es": {
        "title": "Kakuro a lápiz",
        "description": "Cruza sumas con las cifras del 1 al 9. Filtra combinaciones y repasa la lógica en 90 puzles y el reto diario."
      },
      "pt-BR": {
        "title": "Kakuro a lápis",
        "description": "Cruze somas com os números de 1 a 9. Filtre combinações e reveja o raciocínio em 90 desafios e no problema do dia."
      }
    },
    "order": 108
  },
  {
    "title": "小岛连桥",
    "description": "拖出单双桥，把群岛连成一片。84 张航图、每日一题，还能自制谜题检验唯一解。",
    searchAliases: ["精品再造", "再造四十五款", "Boopland Recrafted 45"],
    "path": "./games/pencil-bridges/index.html",
    compositeScore: 94.3,
    "cover": "./games/pencil-bridges/cover-art-v2.webp",
    "category": "益智",
    "genres": ["数字逻辑", "连线铺路"],
    "color": "#fdefd9",
    "locales": {
      "en": {
        "title": "Island Bridges",
        "description": "Draw single and double bridges across 84 charts, try a daily puzzle or test your own for a unique solution."
      },
      "ja": {
        "title": "小島の橋",
        "description": "橋を1本、2本と引いて島をつなごう。全84問と日替わり問題に加え、自作問題の唯一解も検証できます。"
      },
      "ko": {
        "title": "작은 섬 다리",
        "description": "다리를 한두 개씩 놓아 섬들을 이으세요. 지도 84개와 오늘의 문제를 풀고 직접 만든 문제의 답이 하나인지 확인해 보세요."
      },
      "fr": {
        "title": "Ponts des îles",
        "description": "Reliez les îles par des ponts simples ou doubles. Explorez 84 cartes, relevez le défi du jour et vérifiez que vos créations ont une solution unique."
      },
      "de": {
        "title": "Inselbrücken",
        "description": "Verbinde Inseln mit einfachen und doppelten Brücken. Löse 84 Karten und Tagesrätsel oder prüfe eigene Rätsel auf Eindeutigkeit."
      },
      "es": {
        "title": "Puentes de islas",
        "description": "Une islas con puentes simples y dobles. Resuelve 84 mapas y el reto diario o comprueba si tu diseño tiene una única solución."
      },
      "pt-BR": {
        "title": "Pontes das ilhas",
        "description": "Ligue ilhas com pontes simples e duplas. Resolva 84 mapas e o desafio diário ou confira se sua criação tem solução única."
      }
    },
    "order": 109
  },
  {
    "title": "灯影方格",
    "description": "沿横竖光路放纸灯，绕过隔墙照亮每一格。60 关和每日一题，可试填、逐步推理与复盘。",
    searchAliases: ["精品再造", "再造四十五款", "Boopland Recrafted 45"],
    "path": "./games/akari-lanterns/index.html",
    compositeScore: 93.8,
    "cover": "./games/akari-lanterns/cover-art-v2.webp",
    "category": "益智",
    "genres": ["数字逻辑"],
    "color": "#fcf0db",
    "locales": {
      "en": {
        "title": "Lantern Squares",
        "description": "Light every square around the walls. Try ideas, follow deductions and replay moves in 60 puzzles plus a daily challenge."
      },
      "ja": {
        "title": "灯りのマス目",
        "description": "壁を避けて縦横の光ですべてのマスを照らそう。全60問と日替り問題。仮置き、段階ヒント、手順の再生も。"
      },
      "ko": {
        "title": "등불 격자",
        "description": "벽을 피해 가로세로 빛으로 모든 칸을 밝혀요. 60문제와 오늘의 문제에 가정, 단계별 힌트와 복기를 지원해요."
      },
      "fr": {
        "title": "Cases lumineuses",
        "description": "Éclairez chaque case entre les murs. 60 grilles et un défi quotidien avec essais, indices pas à pas et relecture."
      },
      "de": {
        "title": "Laternenraster",
        "description": "Erhelle alle Felder zwischen den Mauern. 60 Rätsel und ein Tagesrätsel mit Probezügen, Tipps und Rückblick."
      },
      "es": {
        "title": "Cuadrícula de faroles",
        "description": "Ilumina cada casilla entre muros. 60 niveles y un reto diario con pruebas, pistas paso a paso y repaso de jugadas."
      },
      "pt-BR": {
        "title": "Grade de lanternas",
        "description": "Ilumine cada casa entre muros. 60 fases e um desafio diário com testes, dicas passo a passo e revisão de jogadas."
      }
    },
    "order": 110
  },
  {
    "title": "不等号谜题",
    "description": "顺着不等号逐格缩小候选。72 道唯一解谜题，另有日题、分步提示和错步复盘。",
    searchAliases: ["精品再造", "再造四十五款", "Boopland Recrafted 45"],
    "path": "./games/pencil-futoshiki/index.html",
    compositeScore: 92,
    "cover": "./games/pencil-futoshiki/cover-art-v2.webp",
    "category": "益智",
    "genres": ["数字逻辑"],
    "color": "#fdeeda",
    "locales": {
      "en": {
        "title": "Futoshiki",
        "description": "Follow the signs to narrow down each cell. Solve 72 unique-solution puzzles, play daily challenges and review mistakes with step-by-step hints."
      },
      "ja": {
        "title": "不等号パズル",
        "description": "不等号をたどって候補を絞ろう。答えが一つに決まる72問と日替わり問題。段階ヒントと振り返り付き。"
      },
      "ko": {
        "title": "부등호 퍼즐",
        "description": "부등호를 따라 후보를 좁혀 보세요. 정답이 하나인 72문제와 일일 문제, 단계별 힌트와 실수 복습을 담았어요."
      },
      "fr": {
        "title": "Futoshiki",
        "description": "Suivez les signes pour éliminer les candidats. 72 grilles à solution unique, des défis quotidiens, des indices progressifs et vos erreurs à revoir."
      },
      "de": {
        "title": "Futoshiki",
        "description": "Grenze mit den Zeichen die Zahlen ein. 72 eindeutig lösbare Rätsel, tägliche Aufgaben, schrittweise Tipps und ein Blick zurück auf Fehler."
      },
      "es": {
        "title": "Futoshiki",
        "description": "Sigue los signos para descartar candidatos. 72 retos de solución única, un desafío diario, pistas por pasos y repaso de errores."
      },
      "pt-BR": {
        "title": "Futoshiki",
        "description": "Use os sinais para eliminar candidatos. São 72 desafios de solução única, além do desafio diário, dicas por etapas e revisão dos erros."
      }
    },
    "order": 111
  },
  {
    "title": "楼影花园",
    "description": "从四面看高楼，试排楼高、推理遮挡，解开 72 座花园和每日一题。",
    "category": "益智",
    "genres": ["数字逻辑"],
    searchAliases: ["精品再造", "再造四十五款", "Boopland Recrafted 45"],
    "path": "./games/skyscraper-garden/index.html",
    compositeScore: 93,
    "cover": "./games/skyscraper-garden/cover-art-v2.webp",
    "color": "#fcf0dd",
    "locales": {
      "en": {
        "title": "Skyscraper Garden",
        "description": "Look from each edge and test tower heights in 72 skyline puzzles and a daily garden."
      },
      "ja": {
        "title": "ビル影の庭",
        "description": "四方からビルの見え方を確かめ、高さを推理。72 の庭と毎日の一問に挑戦。"
      },
      "ko": {
        "title": "빌딩 그림자 정원",
        "description": "사방에서 보이는 빌딩 수로 높이를 추리해요. 정원 72개와 오늘의 문제에 도전하세요."
      },
      "fr": {
        "title": "Jardin des tours",
        "description": "Testez les hauteurs et comptez les tours visibles dans 72 jardins et le défi du jour."
      },
      "de": {
        "title": "Turmgarten",
        "description": "Prüfe die Sicht von allen Seiten und bestimme die Turmhöhen in 72 Gärten und im Tagesrätsel."
      },
      "es": {
        "title": "Jardín de torres",
        "description": "Prueba alturas y cuenta las torres visibles en 72 jardines y el reto diario."
      },
      "pt-BR": {
        "title": "Jardim de torres",
        "description": "Teste alturas e conte as torres visíveis em 72 jardins e no desafio diário."
      }
    },
    "order": 112
  },
  {
    "title": "林间帐篷",
    "description": "一棵树，一顶帐篷。圈出候选，沿行列线索解开 60 片林地，每天还有新营地。",
    searchAliases: ["精品再造", "再造四十五款", "Boopland Recrafted 45"],
    "path": "./games/tent-camp/index.html",
    compositeScore: 92.5,
    "cover": "./games/tent-camp/cover-art-v2.webp",
    "category": "益智",
    "genres": ["数字逻辑"],
    "color": "#fdeed8",
    "locales": {
      "en": {
        "title": "Woodland Tents",
        "description": "Pair tents with trees in 60 clearings and a daily puzzle. Tap a clue to explore your options."
      },
      "ja": {
        "title": "森のテント",
        "description": "木とテントを一つずつペアに。数字で候補を絞って、60の広場と日替わりの問題に挑戦。"
      },
      "ko": {
        "title": "숲속 텐트",
        "description": "나무마다 텐트를 하나씩. 숫자로 후보를 좁히며 공터 60곳과 오늘의 퍼즐을 풀어 보세요."
      },
      "fr": {
        "title": "Tentes en forêt",
        "description": "Une tente par arbre. Explorez les cases possibles dans 60 clairières et un défi quotidien."
      },
      "de": {
        "title": "Waldzelte",
        "description": "Ein Zelt pro Baum. Prüfe mögliche Plätze auf 60 Lichtungen und im Tagesrätsel."
      },
      "es": {
        "title": "Tiendas del bosque",
        "description": "Una tienda por árbol. Sigue los números en 60 claros y en el reto diario."
      },
      "pt-BR": {
        "title": "Barracas na floresta",
        "description": "Uma barraca por árvore. Siga as pistas em 60 clareiras e no desafio diário."
      }
    },
    "order": 113
  },
  {
    "title": "口袋停车场",
    "description": "沿车身方向挪动车辆，解开 99 个停车场，给目标小车让出一条路。",
    "category": "解谜",
    "genres": ["推箱滑块"],
    "path": "./games/pocket-traffic/index.html",
    compositeScore: 98,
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
    "description": "翻过潮桥，借双环传送，集齐晶石后直立落穴。48 关与每日一题等你解。",
    searchAliases: ["精品再造", "再造四十五款", "Boopland Recrafted 45"],
    "path": "./games/rolling-block/index.html",
    compositeScore: 93.8,
    "cover": "./games/rolling-block/cover-art-v2.webp",
    "category": "解谜",
    "genres": ["推箱滑块"],
    "color": "#fcecd3",
    "locales": {
      "en": {
        "title": "Rolling Block",
        "description": "Time the tides, warp through rings and gather gems. Land upright in the hole across 48 levels and a daily puzzle."
      },
      "ja": {
        "title": "ころがる石",
        "description": "潮の橋を渡り、輪で移動して宝石を集めよう。丸穴に立って入る全48ステージと日替わり問題。"
      },
      "ko": {
        "title": "구르는 돌",
        "description": "밀물 다리를 건너고 고리로 이동해 보석을 모으세요. 구멍에 돌을 세우는 48단계와 오늘의 퍼즐에 도전하세요."
      },
      "fr": {
        "title": "Bloc en balade",
        "description": "Traversez les ponts à marée, empruntez les anneaux et récoltez les gemmes. Entrez debout dans le trou en 48 niveaux et un défi quotidien."
      },
      "de": {
        "title": "Rollender Stein",
        "description": "Nutze Gezeiten und Ringe, sammle Juwelen und lande aufrecht im Loch. 48 Level und ein Tagesrätsel warten."
      },
      "es": {
        "title": "Bloque rodante",
        "description": "Cruza puentes de marea, viaja entre aros y reúne las joyas. Entra de pie en el agujero en 48 niveles y un reto diario."
      },
      "pt-BR": {
        "title": "Bloco rolante",
        "description": "Cruze pontes de maré, viaje pelos anéis e junte joias. Caia em pé no buraco em 48 fases e um desafio diário."
      }
    },
    "order": 115
  },
  {
    "title": "管线工坊",
    "description": "旋转纸上管件，接通中心与每个终端；五种尺寸、99 张图纸等你修通。",
    "path": "./games/pipe-workshop/index.html",
    compositeScore: 96.8,
    "cover": "./games/pipe-workshop/cover-featured.webp",
    "category": "益智",
    "genres": ["连线铺路"],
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
    "description": "横竖划两格，每种骨牌恰好用一次。翻组合册解开 60 道唯一解谜题，挑战每日题，回看关键推理。",
    searchAliases: ["精品再造", "再造四十五款", "Boopland Recrafted 45"],
    "path": "./games/domino-tiling/index.html",
    compositeScore: 91.8,
    "cover": "./games/domino-tiling/cover-art-v2.webp",
    "category": "益智",
    "genres": ["数字逻辑"],
    "color": "#fdeccd",
    "locales": {
      "en": {
        "title": "Domino Notebook",
        "description": "Join neighbors and use each domino once. Solve 60 unique-solution grids, try a daily puzzle and replay the deductions."
      },
      "ja": {
        "title": "ドミノ数のノート",
        "description": "縦横の2マスをつなぎ、各組を1回ずつ。答えが一つの全60問と日替り問題に挑み、解き方を振り返ろう。"
      },
      "ko": {
        "title": "도미노 숫자 노트",
        "description": "가로세로 이웃 두 칸을 이어 각 조합을 한 번씩 쓰세요. 정답이 하나인 60문제와 매일의 퍼즐을 풀고 풀이를 돌아보세요."
      },
      "fr": {
        "title": "Carnet de dominos",
        "description": "Reliez deux cases voisines et utilisez chaque domino une fois. 60 grilles à solution unique, un défi par jour et des solutions pas à pas."
      },
      "de": {
        "title": "Domino-Zahlenfeld",
        "description": "Verbinde Nachbarfelder und nutze jedes Paar einmal. 60 eindeutig lösbare Rätsel, ein Tagesrätsel und Lösungen Schritt für Schritt."
      },
      "es": {
        "title": "Cuaderno de dominós",
        "description": "Une casillas vecinas y usa cada ficha una vez. Resuelve 60 tableros de solución única y un reto diario. Repasa cada paso."
      },
      "pt-BR": {
        "title": "Caderno de dominós",
        "description": "Una casas vizinhas e use cada peça uma vez. São 60 grades com solução única e um desafio diário. Reveja a lógica passo a passo."
      }
    },
    "order": 117
  },
  {
    "title": "铅笔打砖块",
    "description": "移动铅笔挡板接住小球，收集多球与加长道具，挑战 24 页逐渐加难的砖阵。",
    "path": "./games/brick-breaker/index.html",
    compositeScore: 90.8,
    "cover": "./games/brick-breaker/cover-art-v2.webp",
    "category": "动作",
    "genres": ["反应挑战"],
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
    "genres": ["冒险探索", "跳跃闪避"],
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
    "description": "单指驾驶纸飞船，击碎陨石、连收蓝晶，改装后挑战十二波战役、每日航程或无尽巡航。",
    searchAliases: ["精品再造", "再造四十五款", "Boopland Recrafted 45"],
    "path": "./games/asteroid-patrol/index.html",
    compositeScore: 91.3,
    "cover": "./games/asteroid-patrol/cover-art-v2.webp",
    "category": "动作",
    "genres": ["跳跃闪避", "瞄准弹射"],
    "color": "#fdf1dc",
    "locales": {
      "en": {
        "title": "Stardust Patrol",
        "description": "Fly a paper glider with one finger. Split rocks, chain crystals and refit for 12 waves, daily routes or endless patrols."
      },
      "ja": {
        "title": "星くずパトロール",
        "description": "指一本で紙の宇宙船を操ろう。岩を砕いて結晶を集め、機体を改造して全12波、毎日の航路、無限巡航へ。"
      },
      "ko": {
        "title": "별가루 순찰",
        "description": "한 손으로 종이 우주선을 조종해 바위를 깨고 결정을 모으세요. 기체를 개조해 12웨이브, 오늘의 항로와 무한 순찰에 도전하세요."
      },
      "fr": {
        "title": "Patrouille stellaire",
        "description": "Pilotez d’un doigt, brisez les roches et récoltez les cristaux. Améliorez votre planeur pour 12 vagues, un vol quotidien ou une patrouille infinie."
      },
      "de": {
        "title": "Sternenstaub-Patrouille",
        "description": "Fliege mit einem Finger, zerlege Felsen und sammle Kristalle. Rüste deinen Papierflieger für 12 Wellen, Tagesflüge oder endlose Patrouillen auf."
      },
      "es": {
        "title": "Patrulla estelar",
        "description": "Pilota con un dedo, rompe rocas y recoge cristales. Mejora tu nave de papel para 12 oleadas, la ruta diaria o la patrulla sin fin."
      },
      "pt-BR": {
        "title": "Patrulha estelar",
        "description": "Pilote com um dedo, quebre rochas e colete cristais. Melhore a nave de papel para 12 ondas, a rota diária ou a patrulha sem fim."
      }
    },
    "order": 121
  },
  {
    "title": "梯间寻宝",
    "description": "攀梯挖洞，绕过守卫。闯过四十座遗迹，绕路取蓝晶，为限时出口多争几秒。",
    searchAliases: ["精品再造", "再造四十五款", "Boopland Recrafted 45"],
    "path": "./games/ladder-rescue/index.html",
    compositeScore: 91.3,
    "cover": "./games/ladder-rescue/cover-art-v2.webp",
    "category": "动作",
    "genres": ["冒险探索", "跳跃闪避"],
    "color": "#fdeed6",
    "locales": {
      "en": {
        "title": "Ladder & Loot",
        "description": "Climb, dig and dodge guards in 40 ruins. Detour for blue crystals to keep timed exits open longer."
      },
      "ja": {
        "title": "はしごの宝さがし",
        "description": "40の遺跡ではしごを登り、穴を掘って番人をかわそう。青い結晶で出口の時間を延長！"
      },
      "ko": {
        "title": "사다리 보물찾기",
        "description": "40개 유적에서 사다리를 타고 구덩이를 파며 경비병을 피하세요. 파란 수정은 출구 시간을 늘려요."
      },
      "fr": {
        "title": "Échelles et trésors",
        "description": "Grimpez et creusez pour semer les gardes dans 40 ruines. Les cristaux bleus prolongent l’ouverture des portes."
      },
      "de": {
        "title": "Leitern & Schätze",
        "description": "Klettere und grabe in 40 Ruinen, um Wachen zu entkommen. Blaue Kristalle halten die Ausgänge länger offen."
      },
      "es": {
        "title": "Escaleras y tesoros",
        "description": "Trepa y cava para esquivar guardias en 40 ruinas. Los cristales azules mantienen la salida abierta más tiempo."
      },
      "pt-BR": {
        "title": "Escadas e tesouros",
        "description": "Suba escadas e cave para despistar guardas em 40 ruínas. Cristais azuis mantêm as saídas abertas por mais tempo."
      }
    },
    "order": 122
  },
  {
    "title": "圈地小画家",
    "description": "绕开墨团圈出花园，连圈加分或定住墨团。挑战 30 页画册和每日页，回看精彩路线。",
    searchAliases: ["精品再造", "再造四十五款", "Boopland Recrafted 45"],
    "path": "./games/ink-territory/index.html",
    compositeScore: 91.3,
    "cover": "./games/ink-territory/cover-art-v2.webp",
    "category": "动作",
    "genres": ["跳跃闪避"],
    "color": "#fdedd2",
    "locales": {
      "en": {
        "title": "Little Land Painter",
        "description": "Chain cuts for bonus points or freeze the blots. Paint 30 pages, try the daily challenge and replay your routes."
      },
      "ja": {
        "title": "小さな陣取り画家",
        "description": "インクをよけ、連続で囲むか動きを止めよう。全30ページと日替わりの挑戦、リプレイも。"
      },
      "ko": {
        "title": "꼬마 땅따먹기 화가",
        "description": "잉크를 피해 연속으로 땅을 얻거나 잉크를 멈춰요. 30쪽과 매일의 도전, 다시보기까지!"
      },
      "fr": {
        "title": "Petit peintre de territoires",
        "description": "Évitez les taches, enchaînez les tracés ou figez-les. 30 pages, défi du jour et relecture des parcours."
      },
      "de": {
        "title": "Kleiner Flächenmaler",
        "description": "Weiche Klecksen aus, sammle Serien oder friere sie ein. 30 Seiten, Tagesaufgabe und Wiederholungen."
      },
      "es": {
        "title": "Pequeño pintor de territorios",
        "description": "Esquiva manchas y encadena trazos o congélalas. Pinta 30 páginas, prueba el reto diario y repasa tus rutas."
      },
      "pt-BR": {
        "title": "Pequeno pintor de territórios",
        "description": "Desvie das manchas e faça sequências ou congele-as. Pinte 30 páginas, tente o desafio diário e reveja seus trajetos."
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
    "genres": ["消除", "瞄准弹射"],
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
    compositeScore: 90.0,
    "cover": "./games/dungeon-expedition/cover-art-v2.webp",
    "category": "策略",
    "genres": ["冒险探索", "回合战术"],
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
    compositeScore: 93.8,
    "cover": "./games/caravan-trader/cover-featured.webp",
    "category": "策略",
    "genres": ["模拟经营"],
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
    compositeScore: 93,
    "category": "策略",
    "genres": ["建造规划", "冒险探索", "回合战术"],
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
    compositeScore: 91.8,
    "cover": "./games/siege-tactics/cover-art-v2.webp",
    "category": "策略",
    "genres": ["回合战术"],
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
    "description": "让 21 块拼板只在角上相遇。挑战四张棋盘、三档铅笔 AI 和 12 道残局，逐手回看得失。",
    searchAliases: ["精品再造", "再造四十五款", "Boopland Recrafted 45"],
    "path": "./games/corner-polyomino/index.html",
    compositeScore: 91, // v1 基础分 93；传统牌棋偏好 -2。
    "cover": "./games/corner-polyomino/cover-art-v2.webp",
    "category": "策略",
    "genres": ["棋类对弈"],
    "color": "#fdedd0",
    "locales": {
      "en": {
        "title": "Corner Polyomino",
        "description": "Join 21 pieces at the corners. Try four boards, three AI levels and 12 endgames, then review each move."
      },
      "ja": {
        "title": "すみつなぎ",
        "description": "21個のピースを角でつなごう。4つの盤面と3段階の鉛筆AI、12問の詰め問題に挑戦し、一手ずつ振り返れます。"
      },
      "ko": {
        "title": "모서리 조각판",
        "description": "21개 조각을 모서리로 이어요. 보드 4종과 3단계 연필 AI, 끝내기 12문제에 도전하고 한 수씩 복기하세요."
      },
      "fr": {
        "title": "Polyominos en coin",
        "description": "Reliez 21 pièces par les coins. Explorez 4 plateaux, 3 niveaux d’IA et 12 fins de partie, puis revoyez chaque coup."
      },
      "de": {
        "title": "Eckenpuzzle",
        "description": "Verbinde 21 Teile an den Ecken. Spiele auf 4 Brettern gegen 3 KI-Stufen, löse 12 Endspiele und prüfe jeden Zug."
      },
      "es": {
        "title": "Poliminós en esquina",
        "description": "Une 21 piezas por las esquinas. Prueba 4 tableros, 3 niveles de IA y 12 finales. Repasa cada jugada."
      },
      "pt-BR": {
        "title": "Poliminós de canto",
        "description": "Una 21 peças pelos cantos. Experimente 4 tabuleiros, 3 níveis de IA e 12 finais. Reveja cada jogada."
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
    "genres": ["卡牌构筑"],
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
    "genres": ["卡牌构筑", "冒险探索", "回合战术"],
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
    "genres": ["冒险探索", "合成", "收纳整理"],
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
    "description": "保留、换位，沿横排、纵列或相邻格织出连锁。收集支线星印，复盘同种子的十二段挑战。",
    searchAliases: ["精品再造", "再造四十五款", "Boopland Recrafted 45"],
    "path": "./games/charm-reels/index.html",
    compositeScore: 93,
    "category": "策略",
    "genres": ["回合战术"],
    "color": "#fff2df",
    "cover": "./games/charm-reels/cover-art-v2.webp",
    "locales": {
      "en": {
        "title": "Charm Reels",
        "description": "Hold and swap symbols to link rows, columns or neighbors. Collect stars and replay all twelve chapters with the same seed."
      },
      "ja": {
        "title": "紙符のからくり箱",
        "description": "紙符を固定・交換し、横列・縦列・隣接で連動。星を集め、同じシードで全12章に再挑戦。"
      },
      "ko": {
        "title": "종이 부적 상자",
        "description": "부적을 고정하고 바꿔 가로·세로·이웃 칸을 연결하세요. 별을 모으고 같은 시드로 12장에 다시 도전하세요."
      },
      "fr": {
        "title": "La boîte aux charmes",
        "description": "Gardez et échangez les symboles pour relier lignes, colonnes ou voisins. Gagnez des étoiles et rejouez les douze chapitres avec la même graine."
      },
      "de": {
        "title": "Die Zeichenkiste",
        "description": "Halte und tausche Zeichen für Reihen, Spalten oder Nachbarpaare. Sammle Sterne und spiele zwölf Kapitel mit demselben Seed erneut."
      },
      "es": {
        "title": "La caja de amuletos",
        "description": "Reserva e intercambia símbolos para conectar filas, columnas o vecinos. Gana estrellas y repite los doce capítulos con la misma semilla."
      },
      "pt-BR": {
        "title": "A caixa de amuletos",
        "description": "Guarde e troque símbolos para ligar linhas, colunas ou vizinhos. Ganhe estrelas e repita os doze capítulos com a mesma semente."
      }
    },
    "order": 133
  },
  {
    "title": "钉阵旅人",
    "description": "瞄准星光钉阵，用弹珠的每次碰撞结算战斗，构筑邮袋并穿过三幕山野。",
    "path": "./games/peg-expedition/index.html",
    compositeScore: 90.0,
    "category": "策略",
    "genres": ["瞄准弹射", "冒险探索"],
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
    "description": "借铜铃反弹，穿折页门奇袭，融合魔法球守住四章小堡，再挑战每日四首领。",
    searchAliases: ["精品再造", "再造四十五款", "Boopland Recrafted 45"],
    "path": "./games/ricochet-delvers/index.html",
    compositeScore: 93,
    "category": "动作",
    "genres": ["瞄准弹射"],
    "color": "#fdf0de",
    "cover": "./games/ricochet-delvers/cover-art-v2.webp",
    "locales": {
      "en": {
        "title": "Ricochet Keep",
        "description": "Bank orbs off bells, slip through portals and fuse magic to defend four chapters. Face four daily bosses."
      },
      "ja": {
        "title": "こだまの小砦",
        "description": "鈴と折り門で魔球を操り、融合で紙の砦を守ろう。全4章と毎日のボス4連戦。"
      },
      "ko": {
        "title": "통통 작은 성",
        "description": "방울과 접이문을 활용하고 마법 구슬을 융합해 4장의 성을 지켜요. 매일 보스 넷에 도전하세요."
      },
      "fr": {
        "title": "Le Fort des ricochets",
        "description": "Faites rebondir vos orbes sur les cloches, traversez les portails et fusionnez-les. Quatre chapitres et quatre boss par jour."
      },
      "de": {
        "title": "Die Murmelburg",
        "description": "Nutze Glocken und Falttore, vereine Zauberkugeln und verteidige die Burg in vier Kapiteln. Täglich warten vier Bosse."
      },
      "es": {
        "title": "Fortín de rebotes",
        "description": "Haz rebotar esferas en campanas, cruza portales y fusiónalas para defender el fortín. Cuatro capítulos y cuatro jefes diarios."
      },
      "pt-BR": {
        "title": "Forte dos ricochetes",
        "description": "Rebata esferas nos sinos, use os portais e faça fusões para defender o forte. Quatro capítulos e quatro chefes por dia."
      }
    },
    "order": 135
  },
  {
    "title": "夜班回收队",
    "description": "推车跑完经典五夜，或接下每日委托。规划取货路线，给金标珍物套上护套，避开巡逻准时回港。",
    searchAliases: ["精品再造", "再造四十五款", "Boopland Recrafted 45"],
    "path": "./games/salvage-shift/index.html",
    compositeScore: 93,
    "category": "动作",
    "genres": ["冒险探索"],
    "color": "#fbedd8",
    "cover": "./games/salvage-shift/cover-art-v2.webp",
    "locales": {
      "en": {
        "title": "Salvage Shift",
        "description": "Work five nights or take the daily shift. Plan a cart route, wrap fragile finds and dodge patrols on the way back."
      },
      "ja": {
        "title": "夜の回収便",
        "description": "定番の五夜や今日の便に出発。手押し車の道順を決め、金札の品を包み、巡回を避けて港へ。"
      },
      "ko": {
        "title": "밤의 회수대",
        "description": "다섯 밤이나 오늘의 의뢰에 도전하세요. 수레 경로를 짜고 귀중품을 보호해 순찰을 피해 돌아오세요."
      },
      "fr": {
        "title": "La tournée de nuit",
        "description": "Cinq nuits ou la mission du jour. Tracez votre trajet, protégez les trésors et évitez les patrouilles au retour."
      },
      "de": {
        "title": "Die Nachtschicht-Sammler",
        "description": "Fünf Nächte oder eine Tagestour. Plane die Route, schütze deine Schätze und umgehe die Patrouillen auf dem Rückweg."
      },
      "es": {
        "title": "La cuadrilla nocturna",
        "description": "Juega cinco noches o el turno diario. Traza una ruta, protege las piezas frágiles y evita las patrullas de vuelta al muelle."
      },
      "pt-BR": {
        "title": "A equipe da madrugada",
        "description": "Jogue cinco noites ou o turno diário. Planeje a rota, proteja as peças frágeis e evite as patrulhas na volta à doca."
      }
    },
    "order": 136
  },
  {
    "title": "攀峰手记",
    "description": "选手脚支点，配好行囊，沿三条峰线挑战六十路段，收集拓片，回看自己的登顶路线。",
    searchAliases: ["精品再造", "再造四十五款", "Boopland Recrafted 45"],
    "path": "./games/summit-journal/index.html",
    compositeScore: 94.3,
    "category": "动作",
    "genres": ["体育运动"],
    "color": "#fcf0d9",
    "cover": "./games/summit-journal/cover-art-v2.webp",
    "locales": {
      "en": {
        "title": "Summit Journal",
        "description": "Choose holds and gear for 60 pitches on three trails. Collect sketches and replay your climbs."
      },
      "ja": {
        "title": "山頂の手帳",
        "description": "装備と手足の支点を選び、3つの道の全60区間に挑もう。スケッチを集めて自分の登りを再生。"
      },
      "ko": {
        "title": "정상 일지",
        "description": "장비와 손발 디딜 곳을 골라 세 코스의 60구간에 도전하세요. 스케치를 모으고 내 등반을 다시 볼 수 있어요."
      },
      "fr": {
        "title": "Carnet des cimes",
        "description": "Choisissez prises et matériel sur 60 longueurs et trois voies. Collectionnez les croquis et revivez vos ascensions."
      },
      "de": {
        "title": "Gipfeltagebuch",
        "description": "Wähle Griffe, Tritte und Ausrüstung für 60 Seillängen auf drei Routen. Sammle Skizzen und schau dir deine Aufstiege an."
      },
      "es": {
        "title": "Diario de cumbres",
        "description": "Elige presas, apoyos y equipo para 60 largos en tres rutas. Reúne bocetos y revive tus ascensos."
      },
      "pt-BR": {
        "title": "Diário do cume",
        "description": "Escolha agarras, apoios e equipamento para 60 trechos em três rotas. Colecione esboços e reveja suas escaladas."
      }
    },
    "order": 137
  },
  {
    "title": "移门庄园",
    "description": "从三张可旋转草图中逐间建造庄园，管理钥匙与脚步，用跨房线索修复三翼的机关。",
    "path": "./games/room-drafts/index.html",
    compositeScore: 90.0,
    "category": "解谜",
    "genres": ["建造规划", "冒险探索"],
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
    "genres": ["找茬寻物"],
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
    "description": "守十夜，翻旧页核对五十位雨客的证词。标出矛盾、分配床位，拼回渡口的地图。",
    searchAliases: ["精品再造", "再造四十五款", "Boopland Recrafted 45"],
    "path": "./games/night-guestbook/index.html",
    compositeScore: 93,
    "category": "解谜",
    "genres": ["侦探推理", "剧情流"],
    "color": "#fdeed8",
    "cover": "./games/night-guestbook/cover-art-v2.webp",
    "locales": {
      "en": {
        "title": "The Night Guestbook",
        "description": "Check fifty visitors against old entries over ten nights. Mark conflicts, assign beds and piece together a ferry map."
      },
      "ja": {
        "title": "夜の来客帳",
        "description": "十夜に訪れる五十人の証言を過去の帳面と照合。矛盾に印をつけ、寝床を分けて渡し場の地図を復元しよう。"
      },
      "ko": {
        "title": "밤손님 방명록",
        "description": "열 밤 동안 손님 쉰 명의 증언을 지난 기록과 대조하고 모순을 표시하세요. 침대를 나누고 나루 지도를 복원해 보세요."
      },
      "fr": {
        "title": "Le registre des nuits",
        "description": "En dix nuits, comparez cinquante témoignages aux archives. Marquez les écarts, répartissez les lits et reconstituez le plan du bac."
      },
      "de": {
        "title": "Das Nachtgästebuch",
        "description": "Prüfe in zehn Nächten fünfzig Gäste anhand alter Einträge. Markiere Widersprüche, verteile Betten und ergänze die Fährkarte."
      },
      "es": {
        "title": "El registro nocturno",
        "description": "Contrasta cincuenta testimonios con el registro en diez noches. Marca contradicciones, reparte camas y reconstruye el mapa del embarcadero."
      },
      "pt-BR": {
        "title": "O livro dos visitantes",
        "description": "Confira cinquenta relatos no livro em dez noites. Marque contradições, distribua camas e reconstrua o mapa do cais."
      }
    },
    "order": 140
  },
  {
    "title": "街区调度局",
    "description": "搭配志愿小队，预估返程、排班育才，完成八日接力后续办两周街区计划，另有每日挑战。",
    searchAliases: ["精品再造", "再造四十五款", "Boopland Recrafted 45"],
    "path": "./games/rescue-dispatch/index.html",
    compositeScore: 93,
    "category": "策略",
    "genres": ["模拟经营"],
    "color": "#feefd7",
    "cover": "./games/rescue-dispatch/cover-art-v2.webp",
    "locales": {
      "en": {
        "title": "Block Dispatch",
        "description": "Plan shifts, train volunteers and compare return times. Finish the eight-day relay, then run two more weeks or try a daily challenge."
      },
      "ja": {
        "title": "まちの救援局",
        "description": "班を組み、帰還を予測して隊員を育成。8日間のリレー後はさらに2週間の街づくり。日替わり挑戦も。"
      },
      "ko": {
        "title": "우리 동네 구조국",
        "description": "복귀 시간을 예측하고 근무표를 짜며 대원을 키워요. 8일간의 릴레이 뒤 2주간의 마을 계획과 일일 도전에 나서세요."
      },
      "fr": {
        "title": "Le Bureau du quartier",
        "description": "Planifiez les retours et formez vos bénévoles. Après huit jours de relais, organisez deux semaines de projets ou tentez le défi quotidien."
      },
      "de": {
        "title": "Die Nachbarschaftszentrale",
        "description": "Plane Schichten und Rückwege, bilde Helfer aus und gestalte nach acht Tagen Staffel zwei Projektwochen. Dazu gibt es jeden Tag eine neue Aufgabe."
      },
      "es": {
        "title": "La central del barrio",
        "description": "Organiza turnos, calcula regresos y forma al equipo. Tras ocho días de relevo, dirige dos semanas de proyectos o prueba el reto diario."
      },
      "pt-BR": {
        "title": "Central do bairro",
        "description": "Planeje turnos e retornos e treine a equipe. Após oito dias de revezamento, organize duas semanas de projetos ou tente o desafio diário."
      }
    },
    "order": 141
  },
  {
    "title": "卡片聚落",
    "description": "拖叠人物、资源与设施，在十二天的河谷手记里生产口粮、抵御敌袭并修复信标。",
    "path": "./games/stack-village/index.html",
    compositeScore: 90.0,
    "category": "策略",
    "genres": ["模拟经营", "建造规划"],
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
    "description": "画航线、调速度，预演交会再放行。守好六班 78 架航班，也能挑战双岛快线和每日邮航。",
    searchAliases: ["精品再造", "再造四十五款", "Boopland Recrafted 45"],
    "path": "./games/sky-traffic/index.html",
    compositeScore: 92.3,
    "category": "策略",
    "genres": ["建造规划"],
    "color": "#fcf0d7",
    "cover": "./games/sky-traffic/cover-art-v2.webp",
    "locales": {
      "en": {
        "title": "Cloud Harbour",
        "description": "Draw routes, adjust speed and preview crossings. Guide 78 flights across six shifts, or try the island express and daily challenge."
      },
      "ja": {
        "title": "雲港管制室",
        "description": "経路と速度を決め、交差を予測。全6勤務で78便を導こう。二島急行や日替わりの挑戦も楽しめます。"
      },
      "ko": {
        "title": "구름항 관제실",
        "description": "경로를 그리고 속도를 조절해 교차 지점을 미리 보세요. 여섯 번의 근무에서 78편을 안내하거나 쌍섬 특급과 일일 도전에 나서세요."
      },
      "fr": {
        "title": "La tour des nuages",
        "description": "Tracez les routes, réglez la vitesse et anticipez les croisements. Guidez 78 vols en six services ou tentez l’express des îles et le défi du jour."
      },
      "de": {
        "title": "Wolkenhafen-Tower",
        "description": "Plane Routen, regle das Tempo und sieh Kreuzungen voraus. Leite 78 Flüge in sechs Schichten oder probiere Inselexpress und Tagesflug."
      },
      "es": {
        "title": "Torre del puerto nuboso",
        "description": "Traza rutas, ajusta la velocidad y prevé cruces. Guía 78 vuelos en seis turnos o prueba el expreso isleño y el reto diario."
      },
      "pt-BR": {
        "title": "Torre do porto das nuvens",
        "description": "Trace rotas, ajuste a velocidade e antecipe cruzamentos. Guie 78 voos em seis turnos ou experimente o expresso das ilhas e o desafio diário."
      }
    },
    "order": 143
  },
  {
    "title": "街角卡牌店",
    "description": "经营街角小店14天，进货定价、办展换卡，结识六位熟客。续开到第28天，集齐48种卡。",
    searchAliases: ["精品再造", "再造四十五款", "Boopland Recrafted 45"],
    "path": "./games/card-shop-notebook/index.html",
    compositeScore: 94.3,
    "category": "策略",
    "genres": ["模拟经营"],
    "color": "#fdefd5",
    "cover": "./games/card-shop-notebook/cover-art-v2.webp",
    "locales": {
      "en": {
        "title": "Corner Card Shop",
        "description": "Run a card shop for 14 days. Set prices, host shows and trade with six regulars. Stay open to day 28 to collect all 48 cards."
      },
      "ja": {
        "title": "街角カード店",
        "description": "14日間のカード店経営。仕入れと値付け、展示や交換で常連6人と仲良くなろう。28日目まで続けて全48種を集めよう。"
      },
      "ko": {
        "title": "골목 카드 가게",
        "description": "14일 동안 카드를 들여와 가격을 정하고 전시와 교환으로 단골 6명과 친해지세요. 28일까지 이어서 48종을 모아 보세요."
      },
      "fr": {
        "title": "Cartes du coin",
        "description": "Gérez la boutique pendant 14 jours. Fixez vos prix, exposez vos cartes et échangez avec six habitués. Prolongez jusqu’au jour 28 pour réunir les 48 cartes."
      },
      "de": {
        "title": "Kartenladen ums Eck",
        "description": "Führe 14 Tage den Kartenladen. Lege Preise fest, zeige Karten und tausche mit sechs Stammgästen. Sammle bis Tag 28 alle 48 Karten."
      },
      "es": {
        "title": "Cartas de la esquina",
        "description": "Lleva la tienda 14 días. Fija precios, organiza exposiciones e intercambia cartas con seis habituales. Sigue hasta el día 28 para reunir las 48 cartas."
      },
      "pt-BR": {
        "title": "Cartas da esquina",
        "description": "Cuide da loja por 14 dias. Defina preços, monte exposições e troque cartas com seis clientes fiéis. Continue até o dia 28 para reunir as 48 cartas."
      }
    },
    "order": 144
  },
  {
    "title": "地底手记",
    "description": "挖通四层经典矿井，或带上手记挑战随机远征。沿绳回访矿脉，集齐温室遗物和勘测章。",
    searchAliases: ["精品再造", "再造四十五款", "Boopland Recrafted 45"],
    "path": "./games/deep-dig-notebook/index.html",
    compositeScore: 93,
    "category": "休闲",
    "genres": ["冒险探索", "解压"],
    "color": "#fdeed6",
    "cover": "./games/deep-dig-notebook/cover-art-v2.webp",
    "locales": {
      "en": {
        "title": "Underfoot Notebook",
        "description": "Dig through four classic layers or try a seeded expedition. Retrace your rope routes to collect greenhouse relics and survey seals."
      },
      "ja": {
        "title": "地底の手帖",
        "description": "定番の4層鉱山やシードで変わる遠征に挑戦。ロープを伝って鉱脈を再び訪れ、温室の遺物と測量印を集めよう。"
      },
      "ko": {
        "title": "땅속 수첩",
        "description": "네 층의 클래식 광산을 파거나 시드 탐사에 도전하세요. 로프를 타고 광맥으로 돌아가 온실 유물과 측량 도장을 모으세요."
      },
      "fr": {
        "title": "Carnet souterrain",
        "description": "Creusez quatre couches classiques ou partez en expédition aléatoire. Revenez par les cordes pour réunir les reliques de la serre et les sceaux de relevé."
      },
      "de": {
        "title": "Unter Tage",
        "description": "Erkunde vier klassische Schichten oder eine zufällige Mine. Kehre am Seil zu den Adern zurück und sammle Gewächshausrelikte und Messsiegel."
      },
      "es": {
        "title": "Cuaderno del subsuelo",
        "description": "Excava cuatro capas clásicas o prueba una expedición con semilla. Vuelve por las cuerdas para reunir reliquias del invernadero y sellos de sondeo."
      },
      "pt-BR": {
        "title": "Caderno do subsolo",
        "description": "Escave quatro camadas clássicas ou explore uma mina gerada por semente. Volte pelas cordas e reúna relíquias da estufa e selos de pesquisa."
      }
    },
    "order": 145
  },
  {
    "title": "纸兽家谱",
    "description": "带四只纸兽走过三代战术远征，读懂敌意、学习技能，再配对传承下一代的构筑。",
    "path": "./games/paper-beast-lineage/index.html",
    compositeScore: 90.0,
    "category": "策略",
    "genres": ["冒险探索", "种植养成", "回合战术"],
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
    "genres": ["侦探推理"],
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
    compositeScore: 91.8,
    "category": "动作",
    "genres": ["冒险探索", "跳跃闪避"],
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
    compositeScore: 92.0,
    "category": "益智",
    "genres": ["收纳整理"],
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
    "genres": ["卡牌构筑", "模拟经营", "冒险探索"],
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
    searchAliases: ["我穿越到大乾当诗圣", "精品再造", "再造四十五款", "Boopland Recrafted 45"],
    description: "携唐宋诗词赴中秋宴，和知己追查招生帖上消失的一个字。重走九种结局，来四时诗会校字、排诗、辨题。",
    path: "./games/daqian-poet/index.html",
    compositeScore: 91.3,
    order: 153,
    category: "休闲",
    genres: ["剧情流"],
    color: "#fdf0d9",
    cover: "./games/daqian-poet/cover-art-v2.webp",
    locales: {
      en: { title: "Reborn as Daqian's Poet Sage", description: "Bring Chinese verse to a moonlit feast. Trace a missing word to nine endings, then fix misprints and reorder lines in the poetry circle." },
      ja: { title: "大乾に転生して詩聖になる", description: "唐宋の詩で月の宴へ。仲間と消えた一字を追い、九つの結末をたどろう。四季詩会では誤字探しや句の並べ替えも。" },
      ko: { title: "대건으로 넘어가 시성이 되다", description: "당송 시로 보름달 연회에 나서세요. 벗과 사라진 한 글자를 찾아 아홉 결말을 만나고 시회에서 오자와 시구 순서를 바로잡아 보세요." },
      fr: { title: "Réincarné en sage poète de Daqian", description: "Du banquet de la lune au mystère d’un mot disparu, découvrez neuf fins. Au cercle de poésie chinoise, corrigez et classez les vers." },
      de: { title: "Als Dichterweiser in Daqian", description: "Chinesische Verse beim Mondfest, ein fehlendes Zeichen und neun Ausgänge. Finde im Dichterkreis Druckfehler und ordne Verse." },
      es: { title: "Renací como poeta sabio de Daqian", description: "Recita poesía china en el banquete lunar. Sigue la pista de una palabra perdida hasta nueve finales y corrige versos en el círculo poético." },
      'pt-BR': { title: "Renasci como poeta sábio de Daqian", description: "Leve versos chineses ao banquete da lua. Investigue uma palavra perdida, descubra nove finais e ponha versos em ordem no sarau." }
    }
  },
  {
    "title": "滑行邮差",
    "description": "让兔子邮差滑过纸上小巷，借同伴停靠，把每封信送到家。48关渐进谜题、每日来信与无限新路线。",
    "path": "./games/glide-post/index.html",
    "order": 155,
    "compositeScore": 94.3,
    "category": "益智",
    "genres": ["推箱滑块"],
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
    "compositeScore": 90.5,
    "category": "解谜",
    "genres": ["剧情流"],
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
    "compositeScore": 90.0,
    "category": "策略",
    "genres": ["模拟经营"],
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
    "compositeScore": 91.8,
    "category": "策略",
    "genres": ["模拟经营", "建造规划"],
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
    "description": "洗净、拼合、补色、压印，接下顾客委托，收集 27 件旧物的故事。",
    searchAliases: ["精品再造", "再造四十五款", "Boopland Recrafted 45"],
    "path": "./games/old-things-renewal/index.html",
    "compositeScore": 90.8,
    "category": "休闲",
    "genres": ["手工创作", "剧情流", "解压"],
    "color": "#fdedd2",
    "cover": "./games/old-things-renewal/cover-art-v2.webp",
    "locales": {
      "en": {
        "title": "Old Things, New Light",
        "description": "Clean, fit pieces, repaint and emboss 27 keepsakes for customers. Collect their stories."
      },
      "ja": {
        "title": "古道具の小さな再生屋",
        "description": "洗浄、組み立て、色直し、型押し。依頼を受けて27点の古道具の物語を集めよう。"
      },
      "ko": {
        "title": "오래된 물건 새빛 공방",
        "description": "손님을 위해 닦고 조립하고 색을 칠하고 도장을 찍어 27개의 이야기를 모아요."
      },
      "fr": {
        "title": "L'atelier du renouveau",
        "description": "Nettoyez, assemblez, recolorez et marquez 27 objets sur commande. Gardez leurs histoires."
      },
      "de": {
        "title": "Die kleine Auffrischerei",
        "description": "Reinige, flicke, bemale und präge 27 Schätze im Auftrag deiner Kunden. Sammle ihre Geschichten."
      },
      "es": {
        "title": "El taller de los recuerdos",
        "description": "Limpia, encaja piezas, pinta y estampa 27 objetos por encargo. Colecciona sus historias."
      },
      "pt-BR": {
        "title": "Oficina de novos brilhos",
        "description": "Limpe, encaixe, pinte e carimbe 27 objetos por encomenda. Colecione suas histórias."
      }
    },
    "order": 159
  },
  {
    "title": "纸弹对决",
    "description": "与三位纸偶进行有限信息概率对决，用窥看、换序和跳过闯过九场巡游或挑战无尽连胜。",
    "path": "./games/paper-rounds/index.html",
    "compositeScore": 92.5,
    "category": "策略",
    "genres": ["回合战术"],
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
    "compositeScore": 91,
    "category": "动作",
    "genres": ["冒险探索"],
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
    "compositeScore": 91.8,
    "category": "策略",
    "genres": ["冒险探索"],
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
    "compositeScore": 90.5,
    "category": "解谜",
    "genres": ["剧情流", "冒险探索"],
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
    "compositeScore": 93,
    "category": "策略",
    "genres": ["种植养成", "建造规划"],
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
    "compositeScore": 92.5,
    "category": "休闲",
    "genres": ["手工创作", "建造规划"],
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
    "compositeScore": 90.5,
    "category": "动作",
    "genres": ["瞄准弹射"],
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
    "compositeScore": 90.3,
    "category": "益智",
    "genres": ["物理机关", "建造规划"],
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
    "description": "在五个街区偷换招牌、套印紫爪印、用纸船给邻居送包裹，写满30件恶作剧手记。",
    searchAliases: ["精品再造", "再造四十五款", "Boopland Recrafted 45"],
    "path": "./games/raccoon-mischief/index.html",
    "compositeScore": 93,
    "category": "解谜",
    "genres": ["冒险探索"],
    "color": "#feefd9",
    "cover": "./games/raccoon-mischief/cover-art-v2.webp",
    "locales": {
      "en": {
        "title": "Raccoon Mischief",
        "description": "Swap signs, print purple paw marks and ship parcels by paper boat. Discover 30 pranks across five neighbourhoods."
      },
      "ja": {
        "title": "いたずらアライグマ",
        "description": "看板を入れ替え、紫の足跡を刷り、紙の船で荷物を届けよう。五つの街で30のいたずらを手帳に記そう。"
      },
      "ko": {
        "title": "장난꾸러기 라쿤",
        "description": "간판을 바꾸고 보라색 발자국을 찍고 종이배로 소포를 보내세요. 다섯 동네에서 장난 30가지를 수첩에 채워요."
      },
      "fr": {
        "title": "Raton fripon",
        "description": "Échangez les enseignes, imprimez des pattes violettes et livrez des colis en bateau de papier. 30 farces dans cinq quartiers."
      },
      "de": {
        "title": "Frecher Waschbär",
        "description": "Tausche Schilder, drucke lila Pfoten und verschicke Pakete per Papierboot. Entdecke 30 Streiche in fünf Vierteln."
      },
      "es": {
        "title": "Mapache travieso",
        "description": "Cambia letreros, imprime huellas moradas y reparte paquetes en barco de papel. Descubre 30 bromas en cinco barrios."
      },
      "pt-BR": {
        "title": "Guaxinim travesso",
        "description": "Troque placas, imprima pegadas roxas e envie pacotes em um barco de papel. Descubra 30 travessuras em cinco bairros."
      }
    },
    "order": 168
  },
  {
    "title": "双键小侠",
    "description": "看准间距，左右出招。和纸偶小侠走过三章街巷，破架、追身、打回纸风轮，点亮二十四段灯火。",
    "path": "./games/two-key-hero/index.html",
    "compositeScore": 90.8,
    "category": "动作",
    "genres": ["反应挑战"],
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
    "compositeScore": 90.5,
    "category": "解谜",
    "genres": ["物理机关", "冒险探索", "跳跃闪避"],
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
    "compositeScore": 90.0,
    "category": "策略",
    "genres": ["瞄准弹射", "回合战术"],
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
    compositeScore: 93.5,
    category: "策略",
    genres: ["模拟经营"],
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
    "genres": ["推箱滑块"],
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
    "genres": ["连线铺路"],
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
    "genres": ["推箱滑块"],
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
    description: "在四种篮筐里碰出月亮兔，按顺序完成合成订单，或挑战每日同序的 30 投。",
    searchAliases: ["精品再造", "再造四十五款", "Boopland Recrafted 45"],
    path: "./games/rabbit-merge/index.html",
    compositeScore: 92,
    category: "休闲",
    genres: ["合成"],
    color: "#fdf3dd",
    cover: "./games/rabbit-merge/cover-art-v2.webp",
    order: 177,
    locales: {
      en: { title: "Bunny Merge", description: "Merge bunnies in four baskets, fill orders in sequence or try the same 30 drops all day." },
      ja: { title: "うさぎ合体", description: "4種類のかごでうさぎを合体。順番に注文をこなしたり、毎日決まった30匹で記録に挑もう。" },
      ko: { title: "토끼 합치기", description: "네 가지 바구니에서 토끼를 합쳐 주문을 순서대로 완성하거나, 매일 같은 순서의 30마리로 기록에 도전해요." },
      fr: { title: "Petits lapins", description: "Fusionnez les lapins dans quatre paniers. Suivez les commandes ou tentez les 30 lancers du jour." },
      de: { title: "Hasen-Mix", description: "Vereine Häschen in vier Körben. Erfülle Aufträge der Reihe nach oder versuche dich an den 30 Würfen des Tages." },
      es: { title: "Conejitos", description: "Junta conejitos en cuatro cestas, completa pedidos en orden o prueba los 30 lanzamientos del día." },
      'pt-BR': { title: "Coelhinhos", description: "Junte coelhos em quatro cestas, complete pedidos em ordem ou tente as 30 jogadas do dia." }
    }
  },
  {
    title: "纸上马戏团",
    description: "骑狮子穿双火圈，走钢索、跳彩球，再来一场空中飞人。带小兔在十二场演出中收集星星。",
    path: "./games/paper-circus/index.html",
    category: "动作",
    genres: ["跳跃闪避", "反应挑战"],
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
    compositeScore: 91.3,
    category: "休闲",
    genres: ["穿衣搭配"],
    searchAliases: ["换装", "穿搭"],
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
    genres: ["解压"],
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
    genres: ["消除"],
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
    genres: ["物理机关"],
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
    genres: ["体育运动", "瞄准弹射"],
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
    genres: ["建造规划", "连线铺路"],
    color: "#fdf1dc",
    cover: "./games/switchyard/cover-art-v2.webp",
    compositeScore: 91.3,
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
    genres: ["手工创作", "解压"],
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
    genres: ["消除"],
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
    genres: ["找茬寻物"],
    color: "#fdf2df",
    cover: "./games/twin-sketch/cover-art-v2.webp",
    compositeScore: 91.3,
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
    genres: ["跳跃闪避", "反应挑战"],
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
    genres: ["收纳整理"],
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
    genres: ["收纳整理", "消除"],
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
    genres: ["收纳整理"],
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
    genres: ["数字逻辑"],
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
    genres: ["跳跃闪避"],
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
    genres: ["体育运动", "瞄准弹射"],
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
    genres: ["体育运动", "反应挑战"],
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
    genres: ["跳跃闪避"],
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
    genres: ["物理机关", "瞄准弹射"],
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
    genres: ["手工创作", "解压"],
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
    genres: ["美食制作"],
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
    genres: ["物理机关"],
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
    genres: ["消除"],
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
    genres: ["手工创作", "解压"],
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
    genres: ["跳跃闪避", "反应挑战"],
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
    genres: ["找茬寻物"],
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
    genres: ["解压"],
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
    genres: ["物理机关"],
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
    genres: ["消除"],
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
    genres: ["解压"],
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
    genres: ["物理机关"],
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
    genres: ["模拟经营", "种植养成", "建造规划"],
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
    genres: ["找茬寻物"],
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
    genres: ["物理机关"],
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
    genres: ["体育运动"],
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
    genres: ["驾驶竞速", "瞄准弹射"],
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
    genres: ["反应挑战"],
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
    genres: ["反应挑战"],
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
    genres: ["物理机关", "连线铺路"],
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
    genres: ["物理机关"],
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
    genres: ["解压", "种植养成"],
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
    genres: ["物理机关"],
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
    genres: ["连线铺路"],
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
    genres: ["体育运动"],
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
    genres: ["美食制作"],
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
    genres: ["模拟经营"],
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
    genres: ["解压"],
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
    genres: ["推箱滑块"],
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
    genres: ["模拟经营", "建造规划"],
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
    genres: ["物理机关"],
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
    genres: ["反应挑战"],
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
    genres: ["物理机关"],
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
    genres: ["物理机关", "合成"],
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
    genres: ["解压"],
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
    genres: ["美食制作"],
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
    genres: ["连线铺路"],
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
    genres: ["推箱滑块", "收纳整理"],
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
    genres: ["瞄准弹射", "解压"],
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
    genres: ["种植养成", "模拟经营"],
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
    genres: ["双人同屏", "反应挑战"],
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
    genres: ["物理机关"],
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
    genres: ["解压"],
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
    genres: ["驾驶竞速", "解压"],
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
    genres: ["跳跃闪避"],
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
    genres: ["建造规划"],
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
    genres: ["美食制作"],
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
  // 新游第五辑 · 2026-12-19
  {
    title: "回旋镖果园",
    description: "划出弧线采果，再拖动小狐狸，让回旋镖回程再摘一排！",
    searchAliases: ["新游第五辑", "第五辑新作", "Boopland Vol. 5"],
    path: "./games/boomerang-orchard/index.html",
    category: "动作",
    genres: ["瞄准弹射"],
    color: "#fcf2df",
    cover: "./games/boomerang-orchard/cover-play.webp",
    compositeScore: 94.3,
    order: 247,
    locales: {
      en: { title: "Boomerang Orchard", description: "Curve a throw through the fruit, then move the fox to pick another row on the way back!" },
      ja: { title: "ブーメラン果樹園", description: "弧を描いて実を集め、キツネを動かして帰りにもう一列！" },
      ko: { title: "부메랑 과수원", description: "곡선을 그려 열매를 따고 여우를 옮겨 돌아올 때 한 줄 더 모아요!" },
      fr: { title: "Verger boomerang", description: "Lancez en courbe, puis déplacez le renard pour cueillir une autre rangée au retour !" },
      de: { title: "Bumerang-Garten", description: "Wirf im Bogen und verschiebe den Fuchs, um auf dem Rückweg eine zweite Reihe zu ernten!" },
      es: { title: "Huerto bumerán", description: "Lanza en curva y mueve al zorro para recoger otra fila de fruta a la vuelta." },
      "pt-BR": { title: "Pomar de bumerangues", description: "Lance em curva e mova a raposa para colher mais uma fileira na volta!" }
    }
  },
  {
    title: "一勺糖画",
    description: "沿着虚线浇糖，插根竹签，试试能不能把整只蝴蝶揭起来。也能自己画，开个小糖摊。",
    searchAliases: ["新游第五辑", "第五辑新作", "Boopland Vol. 5"],
    path: "./games/sugar-painting/index.html",
    category: "休闲",
    genres: ["手工创作", "美食制作"],
    color: "#fcf2df",
    cover: "./games/sugar-painting/cover-play.webp",
    compositeScore: 93.8,
    order: 248,
    locales: {
      en: { title: "Sugar Sketches", description: "Trace a butterfly in warm syrup and lift it on a stick. Draw your own sweets and run a sugar stall." },
      ja: { title: "ひとさじの飴細工", description: "とろりとした飴で蝶を描き、串で持ち上げよう。自由に描いて自分のお店も開けるよ。" },
      ko: { title: "한 스푼 설탕 그림", description: "녹인 설탕으로 나비를 그리고 꼬치로 들어 올려요. 나만의 설탕 그림 가게도 열어 보세요." },
      fr: { title: "Dessins en sucre", description: "Dessine un papillon au sirop, soulève-le avec une pique et vends tes créations au stand." },
      de: { title: "Zuckerbilder", description: "Male einen Schmetterling mit Sirup und hebe ihn am Stiel an. Entwirf eigene Motive und leite deinen Stand." },
      es: { title: "Dibujos de azúcar", description: "Dibuja una mariposa con caramelo y levántala con un palito. Crea tus propios dulces y abre tu puesto." },
      "pt-BR": { title: "Arte em açúcar", description: "Desenhe uma borboleta com calda e levante-a com um palito. Crie seus próprios doces e abra uma barraquinha." }
    }
  },
  {
    title: "镜湖双兔",
    description: "划一下，带镜湖两岸的小兔一起回家。借石头错开脚步，滑过冰面，挑战百关和自制谜题。",
    searchAliases: ["新游第五辑", "第五辑新作", "Boopland Vol. 5"],
    path: "./games/mirror-bunnies/index.html",
    category: "益智",
    genres: ["推箱滑块"],
    color: "#fcf1de",
    cover: "./games/mirror-bunnies/cover.webp",
    compositeScore: 95,
    order: 249,
    locales: {
      en: { title: "Mirror Lake Bunnies", description: "Swipe to guide two bunnies home. Use rocks to break their symmetry, slide on ice and try 100 puzzles or make your own." },
      ja: { title: "鏡の湖のうさぎ", description: "スワイプで湖の両岸のうさぎを家に帰そう。岩と氷を使う100問に挑戦したり、自分で問題を作ったり。" },
      ko: { title: "거울 호수의 토끼", description: "손가락으로 밀어 호수 양쪽 토끼를 집으로 보내세요. 바위와 얼음을 이용해 100문제를 풀고 직접 만들어 보세요." },
      fr: { title: "Les lapins du lac", description: "Glissez pour ramener deux lapins chez eux. Jouez avec les rochers et la glace dans 100 défis ou créez les vôtres." },
      de: { title: "Hasen am Spiegelsee", description: "Wische und bring beide Häschen heim. Nutze Felsen und Eis in 100 Rätseln oder baue eigene." },
      es: { title: "Conejos del lago", description: "Desliza para llevar a los dos conejos a casa. Usa rocas y hielo en 100 retos o crea los tuyos." },
      "pt-BR": { title: "Coelhos do lago", description: "Deslize para guiar os coelhos até suas casas. Use pedras e gelo em 100 desafios ou crie os seus." }
    }
  },
  {
    title: "蜜蜂花园",
    description: "画出采蜜路线，酿出 75 罐蜜并集齐三季花印，或培育 13 种花，赢得花园金奖。",
    searchAliases: ["新游第五辑", "第五辑新作", "Boopland Vol. 5"],
    path: "./games/honeybee-garden/index.html",
    category: "策略",
    genres: ["种植养成", "连线铺路", "模拟经营"],
    color: "#f9efdc",
    cover: "./games/honeybee-garden/cover-play.webp",
    compositeScore: 94.3,
    order: 250,
    locales: {
      en: { title: "Honeybee Garden", description: "Draw bee routes. Earn gold with 75 jars and stamps from 3 seasons, or grow all 13 flowers." },
      ja: { title: "ミツバチの庭", description: "蜂の道を描こう。蜜75瓶と3季の花印を集めるか、全13種の花を育てて金賞を目指そう。" },
      ko: { title: "꿀벌 정원", description: "벌의 길을 그려요. 꿀 75병과 세 계절 도장을 모으거나 꽃 13종을 키워 금상을 받으세요." },
      fr: { title: "Jardin des abeilles", description: "Tracez des trajets. Gagnez l’or avec 75 pots et les tampons de 3 saisons, ou cultivez les 13 fleurs." },
      de: { title: "Bienengarten", description: "Plane Flugrouten. Hol Gold mit 75 Gläsern und Stempeln aus 3 Jahreszeiten oder züchte alle 13 Blumen." },
      es: { title: "Jardín de abejas", description: "Traza rutas. Gana el oro con 75 tarros y sellos de 3 estaciones o cultiva las 13 flores." },
      "pt-BR": { title: "Jardim das abelhas", description: "Trace rotas. Ganhe ouro com 75 potes e selos de 3 estações ou cultive as 13 flores." }
    }
  },
  {
    title: "最后一传",
    description: "拖动小猫引开防守，送出直塞，再划一道弧线破门。挑战 24 个残局，带队捧起绿茵杯。",
    searchAliases: ["新游第五辑", "第五辑新作", "Boopland Vol. 5"],
    path: "./games/last-pass/index.html",
    category: "动作",
    genres: ["体育运动"],
    color: "#fcf2df",
    cover: "./games/last-pass/cover-play.webp",
    compositeScore: 93,
    order: 251,
    locales: {
      en: { title: "The Last Pass", description: "Draw a run, slip a pass past the foxes and curl a shot into the net. Master 24 set pieces and win the Meadow Cup." },
      ja: { title: "最後のパス", description: "猫を走らせてキツネをかわし、スルーパスからカーブシュート！24の課題に挑んで草原杯を手にしよう。" },
      ko: { title: "마지막 패스", description: "고양이를 움직여 여우를 따돌리고 패스를 받아 감아 차세요. 24개 과제에 도전하고 초원 컵을 들어 올리세요." },
      fr: { title: "Passe décisive", description: "Attire les renards, lance un chat en profondeur et enroule ta frappe. Relève 24 défis et gagne la Coupe des prés." },
      de: { title: "Letzter Pass", description: "Locke die Füchse weg, spiele steil und schieße mit Effet. Löse 24 Aufgaben und hol den Wiesenpokal." },
      es: { title: "Último pase", description: "Atrae a los zorros, pasa al hueco y tira con efecto. Supera 24 desafíos y gana la Copa del Prado." },
      "pt-BR": { title: "Último passe", description: "Atraia as raposas, lance o gato e chute com efeito. Encare 24 desafios e levante a Copa do Prado." }
    }
  },
  {
    title: "花火接力",
    description: "选准时机，轻点一处，让花火接力绽放。挑战36关，再亲手编排一场烟花秀。",
    searchAliases: ["新游第五辑", "第五辑新作", "Boopland Vol. 5"],
    path: "./games/firework-relay/index.html",
    category: "益智",
    genres: ["物理机关", "反应挑战"],
    color: "#fcf2df",
    cover: "./games/firework-relay/cover-play.webp",
    compositeScore: 94.3,
    order: 252,
    locales: {
      en: { title: "Firework Relay", description: "Time one tap to start a chain of fireworks. Light up 36 skies, then design your own show." },
      ja: { title: "花火リレー", description: "タイミングを見て一度だけタップ。花火をつないで36の夜空を彩り、自分だけの花火大会を開こう。" },
      ko: { title: "불꽃 릴레이", description: "때를 맞춰 한 번 톡 눌러 불꽃을 이어 보세요. 36개 스테이지에 도전하고 나만의 불꽃놀이를 꾸며 봐요." },
      fr: { title: "Feux en chaîne", description: "Touche le ciel au bon moment pour déclencher une cascade de feux. Relève 36 défis et compose ton spectacle." },
      de: { title: "Funkenstaffel", description: "Tippe im richtigen Moment und löse eine Kettenreaktion aus. Meistere 36 Level und gestalte dein eigenes Feuerwerk." },
      es: { title: "Relevo de luces", description: "Toca el cielo en el momento justo para encadenar fuegos artificiales. Supera 36 niveles y crea tu propio espectáculo." },
      "pt-BR": { title: "Fogos em cadeia", description: "Toque na hora certa para acender os fogos em sequência. Vença 36 fases e crie seu próprio espetáculo." }
    }
  },
  {
    title: "借风帆船赛",
    description: "驾驶纸帆船，借风带换舷过标。在十二场巡回赛中追上自己的最佳航迹。",
    searchAliases: ["新游第五辑", "第五辑新作", "Boopland Vol. 5"],
    path: "./games/windward-regatta/index.html",
    category: "动作",
    genres: ["体育运动", "驾驶竞速"],
    color: "#fcf2df",
    cover: "./games/windward-regatta/cover.svg",
    compositeScore: 93,
    order: 253,
    locales: {
      en: { title: "Windward Regatta", description: "Steer a paper boat through the gates. Tack into the wind and race your best run on twelve courses." },
      ja: { title: "風まかせヨットレース", description: "紙のヨットで風をつかみ、ブイの間を通ろう。全12コースで自己ベストに挑戦。" },
      ko: { title: "바람 돛단배 경주", description: "종이배로 바람을 타고 부표 사이를 통과하세요. 12개 코스에서 최고 기록에 도전해 보세요." },
      fr: { title: "Régate au vent", description: "Vire entre les bouées à bord de ton bateau en papier et bats ton record sur douze parcours." },
      de: { title: "Regatta im Wind", description: "Steuere dein Papierboot durch die Tore und schlage auf zwölf Strecken deine Bestzeit." },
      es: { title: "Regata al viento", description: "Guía tu barco de papel entre las boyas y supera tu mejor marca en doce recorridos." },
      "pt-BR": { title: "Regata ao vento", description: "Veleje entre as boias com seu barco de papel e supere sua melhor marca em doze percursos." }
    }
  },
  {
    title: "纸翼试飞场",
    description: "折一架纸飞机，夹上回形针。试试同一阵风里，哪对翅膀飞得更远？",
    searchAliases: ["新游第五辑", "第五辑新作", "Boopland Vol. 5"],
    path: "./games/paper-wing-lab/index.html",
    category: "休闲",
    genres: ["手工创作"],
    color: "#fcf2df",
    cover: "./games/paper-wing-lab/cover.svg",
    compositeScore: 94.3,
    order: 254,
    locales: {
      en: { title: "Paper Wing Lab", description: "Fold a glider, add a paper clip and send it through the hoops. Compare two flights in the same wind." },
      ja: { title: "紙飛行機の実験場", description: "翼を折り、クリップを付けて輪をくぐろう。同じ風で飛び方を比べてみてね。" },
      ko: { title: "종이비행기 실험실", description: "날개를 접고 클립을 달아 고리를 통과해 보세요. 같은 바람에서 두 비행을 비교해요." },
      fr: { title: "Avions en papier", description: "Plie les ailes, ajoute un trombone et vise les cerceaux. Compare les vols dans le même vent." },
      de: { title: "Papierflieger-Labor", description: "Falte die Flügel, steck eine Büroklammer an und flieg durch die Ringe. Vergleiche Flüge bei gleichem Wind." },
      es: { title: "Alas de papel", description: "Dobla las alas, añade un clip y apunta a los aros. Compara tus vuelos con el mismo viento." },
      "pt-BR": { title: "Asas de papel", description: "Dobre as asas, prenda um clipe e mire nos aros. Compare os voos com o mesmo vento." }
    }
  },
  {
    title: "山林消防队",
    description: "顺着风向预判火势，派消防车和飞机洒水，守住村舍和小鹿。",
    searchAliases: ["新游第五辑", "第五辑新作", "Boopland Vol. 5"],
    path: "./games/forest-fire-crew/index.html",
    category: "策略",
    genres: ["回合战术"],
    color: "#fcf2df",
    cover: "./games/forest-fire-crew/cover.svg",
    compositeScore: 93,
    order: 255,
    locales: {
      en: { title: "Forest Fire Crew", description: "Read the wind, send a fire engine or call in a water drop to protect homes and deer." },
      ja: { title: "森の消防隊", description: "風を読んで消防車と飛行機で散水し、民家や子鹿を守ろう。" },
      ko: { title: "숲속 소방대", description: "바람을 읽고 소방차와 비행기로 물을 뿌려 집과 사슴을 구하세요." },
      fr: { title: "Pompiers des bois", description: "Lis le vent et envoie camion ou avion protéger les maisons et les faons." },
      de: { title: "Waldfeuerwehr", description: "Beobachte den Wind und schütze Häuser und Rehe mit Löschzug und Flugzeug." },
      es: { title: "Brigada forestal", description: "Lee el viento y envía un camión o un avión para proteger las casas y los ciervos." },
      "pt-BR": { title: "Brigada da mata", description: "Observe o vento e envie o caminhão ou o avião para proteger as casas e os cervos." }
    }
  },
  {
    title: "发条夺旗赛",
    description: "把五圈发条分给三只玩具，预判对手路线，抢下中央的旗，护送它回到蓝线。",
    searchAliases: ["新游第五辑", "第五辑新作", "Boopland Vol. 5"],
    path: "./games/windup-flags/index.html",
    category: "策略",
    genres: ["回合战术"],
    color: "#fcf2df",
    cover: "./games/windup-flags/cover.svg",
    compositeScore: 94.3,
    order: 256,
    locales: {
      en: { title: "Windup Flags", description: "Give three toys five winds. Read your rivals’ routes, snatch the flag and race back to the blue line." },
      ja: { title: "ぜんまい旗取り", description: "3体にぜんまいを5巻き分けよう。相手の道を読んで旗を奪い、青い陣地へ。" },
      ko: { title: "태엽 깃발전", description: "세 장난감에 태엽 다섯 번을 나눠 주세요. 상대 경로를 읽고 깃발을 빼앗아 파란 선으로 돌아오세요." },
      fr: { title: "Jouets en piste", description: "Répartis cinq tours de clé entre trois jouets. Anticipe tes adversaires et ramène le drapeau au camp bleu." },
      de: { title: "Aufzieh-Rallye", description: "Verteile fünf Drehungen auf drei Figuren. Lies die gegnerischen Züge und hole die Flagge zur blauen Linie." },
      es: { title: "Banderas a cuerda", description: "Reparte cinco vueltas entre tres juguetes. Anticipa al rival y lleva la bandera a la línea azul." },
      "pt-BR": { title: "Brinquedos a corda", description: "Divida cinco voltas entre três brinquedos. Preveja as rotas rivais e traga a bandeira até a linha azul." }
    }
  },
  // 新游第六辑 · 2026-12-19
  {
    title: "小熊借木过河",
    description: "走过木板，再收起来搭到前方。巧用浮桩和转桥，挑战百关最少搬运。",
    searchAliases: ["新游第六辑", "第六辑新作", "Boopland Vol. 6"],
    path: "./games/bear-planks/index.html",
    category: "益智",
    genres: ["连线铺路"],
    color: "#fbf0db",
    cover: "./games/bear-planks/cover.webp",
    compositeScore: 94.3,
    order: 257,
    locales: {
      en: { title: "Bear Builds a Bridge", description: "Pick up the plank behind you and span the next gap. Ride floating posts and swing bridges in 100 puzzles." },
      ja: { title: "こぐまの板渡り", description: "渡った板を拾って次の橋に。浮き杭や回転橋を使い、100問で最少の架け替えに挑戦。" },
      ko: { title: "아기 곰의 다리 놓기", description: "건너온 널빤지를 들어 앞에 놓아요. 떠다니는 말뚝과 회전 다리를 이용해 100개의 퍼즐을 풀어 보세요." },
      fr: { title: "Ourson passe la rivière", description: "Récupérez la planche derrière vous pour franchir le prochain écart. Pieux flottants et ponts pivotants vous attendent dans 100 énigmes." },
      de: { title: "Bärchen baut Brücken", description: "Nimm das Brett hinter dir mit und überbrücke die nächste Lücke. Entdecke schwimmende Pfähle und Drehbrücken in 100 Rätseln." },
      es: { title: "Osito cruza el río", description: "Recoge la tabla que acabas de cruzar y colócala delante. Aprovecha postes flotantes y puentes giratorios en 100 retos." },
      "pt-BR": { title: "O ursinho e o rio", description: "Pegue a tábua que acabou de cruzar e coloque-a à frente. Use postes flutuantes e pontes giratórias em 100 desafios." }
    }
  },
  {
    title: "发条小画家",
    description: "给发条机器人排指令，巧用齿轮和传送门闯过 120 关。试试用一套指令同时画出三幅画。",
    searchAliases: ["新游第六辑", "第六辑新作", "Boopland Vol. 6", "机关画册", "一笔三画", "Clockwork Painter"],
    path: "./games/clockwork-painter/index.html",
    category: "益智",
    genres: ["连线铺路"],
    color: "#fcf2df",
    cover: "./games/clockwork-painter/cover.svg",
    compositeScore: 95,
    order: 258,
    locales: {
      en: { title: "Clockwork Painter", description: "Guide a wind-up robot through gears and portals in 120 puzzles. Can one program draw three pictures at once?" },
      ja: { title: "ぜんまい画家", description: "歯車やワープを使う全120問。ぜんまいロボに同じ命令を出して、3枚の絵を同時に描こう。" },
      ko: { title: "태엽 화가", description: "태엽 로봇과 함께 톱니바퀴와 포털을 활용해 120개 퍼즐을 풀어 보세요. 명령 한 줄로 그림 세 장을 동시에 그릴 수 있을까요?" },
      fr: { title: "Peintre à ressort", description: "Guide le robot entre engrenages et portails dans 120 défis. Peux-tu tracer trois dessins avec un seul programme ?" },
      de: { title: "Aufziehmaler", description: "Lenke den Roboter in 120 Rätseln durch Zahnräder und Portale. Schaffst du drei Bilder mit einem Programm?" },
      es: { title: "Pintor de cuerda", description: "Guía al robot entre engranajes y portales en 120 retos. ¿Puedes hacer tres dibujos con un solo programa?" },
      "pt-BR": { title: "Pintor de corda", description: "Guie o robô por engrenagens e portais em 120 desafios. Consegue fazer três desenhos com um só programa?" }
    }
  },
  {
    title: "候鸟南飞",
    description: "轮换领飞，借气流穿过风雨。沿途选好栖地，护送小雁一起飞到越冬地。",
    searchAliases: ["新游第六辑", "第六辑新作", "Boopland Vol. 6"],
    path: "./games/southbound-flock/index.html",
    category: "策略",
    genres: ["冒险探索"],
    color: "#fcf2df",
    cover: "./games/southbound-flock/cover.svg",
    compositeScore: 93.8,
    order: 259,
    locales: {
      en: { title: "Southbound Flock", description: "Trade the lead, ride the wind and pick a place to rest. Bring the gosling and the whole flock safely south." },
      ja: { title: "渡り鳥の旅", description: "先頭を交代して気流に乗り、休憩地を選ぼう。ひなを守りながら、全員で冬の湖へ。" },
      ko: { title: "남쪽으로 가는 기러기", description: "선두를 바꿔 기류를 타고 쉴 곳을 골라요. 아기 기러기와 함께 모두 무사히 겨울을 보낼 곳으로 날아가세요." },
      fr: { title: "Cap au sud", description: "Relayez-vous en tête, planez et choisissez vos escales. Guidez les oies et leur petit jusqu’au lac pour l’hiver." },
      de: { title: "Zug nach Süden", description: "Wechsle die Spitze, nutze Aufwinde und wähle Rastplätze. Bring das Küken und den ganzen Schwarm sicher zum Wintersee." },
      es: { title: "Rumbo al sur", description: "Alterna el liderazgo, aprovecha el viento y elige dónde descansar. Guía al pequeño y a toda la bandada hacia el sur." },
      "pt-BR": { title: "Rumo ao sul", description: "Alterne a liderança, aproveite o vento e escolha onde descansar. Leve o filhote e todo o bando em segurança até o sul." }
    }
  },
  {
    title: "小小编组站",
    description: "倒车挂上彩色车厢，借空轨调换顺序。把列车送到旗子下，挑战 72 关和每日调车单。",
    searchAliases: ["新游第六辑", "第六辑新作", "Boopland Vol. 6"],
    path: "./games/little-rail-yard/index.html",
    category: "益智",
    genres: ["推箱滑块", "收纳整理"],
    color: "#f9f0de",
    cover: "./games/little-rail-yard/cover.svg",
    compositeScore: 93,
    order: 260,
    locales: {
      en: { title: "Little Rail Yard", description: "Back up to collect wagons, use spare tracks to sort them and deliver each order to its flag. Try 72 puzzles and a daily run." },
      ja: { title: "小さな操車場", description: "貨車をつなぎ、空き線で並べ替えて旗の場所に届けよう。全72問と毎日の入れ替えに挑戦。" },
      ko: { title: "작은 조차장", description: "후진해서 화차를 연결하고 빈 선로에서 순서를 바꿔 깃발까지 옮기세요. 72개 문제와 일일 도전이 있어요." },
      fr: { title: "Le petit triage", description: "Attelez les wagons et garez-les dans le bon ordre au drapeau. 72 défis et une mission par jour." },
      de: { title: "Kleiner Rangierhof", description: "Rangiere die Wagen über freie Gleise in der richtigen Reihenfolge zur Fahne. 72 Rätsel und eine Tagesaufgabe." },
      es: { title: "Patio de trenes", description: "Engancha vagones, cambia el orden en las vías libres y llévalos hasta la bandera. 72 retos y un desafío diario." },
      "pt-BR": { title: "Pátio de trens", description: "Engate vagões, use as linhas livres para mudar a ordem e leve-os até a bandeira. 72 fases e um desafio diário." }
    }
  },
  {
    title: "六面勇者",
    description: "看穿怪物的下一招，留下好骰，重掷其余。战后亲手换上新骰面，挑战九站远征。",
    searchAliases: ["新游第六辑", "第六辑新作", "Boopland Vol. 6"],
    path: "./games/six-face-hero/index.html",
    category: "策略",
    genres: ["回合战术", "冒险探索"],
    color: "#fcf2df",
    cover: "./games/six-face-hero/cover.svg",
    compositeScore: 94.3,
    order: 261,
    locales: {
      en: { title: "Six-Faced Hero", description: "Read your foe, hold dice and reroll the rest. Fit new faces between battles on a nine-stop expedition." },
      ja: { title: "六面の勇者", description: "敵の次の手を読み、出目を残して振り直そう。戦いの後はサイコロの面を付け替えて、全9戦を勝ち抜こう。" },
      ko: { title: "여섯 면의 용사", description: "적의 다음 수를 읽고 원하는 주사위만 남겨 다시 굴리세요. 전투 후 주사위 면을 바꿔 9번의 전투에서 승리하세요." },
      fr: { title: "Héros à six faces", description: "Anticipez le coup adverse, gardez vos dés et relancez les autres. Changez leurs faces pour gagner neuf combats." },
      de: { title: "Würfelheld", description: "Lies den nächsten Zug des Gegners und würfle gezielt nach. Tausche Würfelseiten aus und meistere neun Kämpfe." },
      es: { title: "Héroe de seis caras", description: "Anticipa al rival, guarda dados y vuelve a tirar el resto. Cambia sus caras para superar nueve combates." },
      "pt-BR": { title: "Herói de seis faces", description: "Preveja o golpe inimigo, guarde dados e role os demais. Troque as faces para vencer nove batalhas." }
    }
  },
  {
    title: "雪地寻踪",
    description: "雪地里谁先出发？翻看交叠的脚印和目击记录，排出小动物的出发顺序。挑战 72 案与每日足迹。",
    searchAliases: ["新游第六辑", "第六辑新作", "Boopland Vol. 6"],
    path: "./games/snow-tracks/index.html",
    category: "解谜",
    genres: ["侦探推理"],
    color: "#f9f0dd",
    cover: "./games/snow-tracks/cover.svg",
    compositeScore: 93,
    order: 262,
    locales: {
      en: { title: "Snow Tracks", description: "Study overlapping tracks and witness clues to deduce who left first. Solve 72 cases and a daily trail." },
      ja: { title: "雪の足あと", description: "雪に重なる足あとを読んで、動物たちの出発順を推理。72の事件と毎日の謎に挑もう。" },
      ko: { title: "눈밭의 발자국", description: "겹친 발자국과 목격담으로 동물들이 출발한 순서를 맞혀요. 72개 사건과 오늘의 발자국에 도전하세요." },
      fr: { title: "Pistes de neige", description: "Comparez les traces et les témoignages pour retrouver l’ordre de départ. 72 enquêtes et une piste quotidienne." },
      de: { title: "Schneespuren", description: "Lies die Spuren im Schnee und bestimme die Startfolge der Tiere. 72 Fälle und eine tägliche Spur." },
      es: { title: "Huellas de nieve", description: "Combina huellas y testimonios para deducir el orden de salida. Resuelve 72 casos y un reto diario." },
      "pt-BR": { title: "Rastros na neve", description: "Descubra a ordem de partida pelas pegadas e pelos relatos. Resolva 72 casos e um desafio diário." }
    }
  },
  {
    title: "巷口棒球社",
    description: "圈合拢时挥棒，放过坏球。挑战六位投手，冲全垒打，或靠安打和抢垒得分。",
    searchAliases: ["新游第六辑", "第六辑新作", "Boopland Vol. 6"],
    path: "./games/alley-baseball/index.html",
    category: "动作",
    genres: ["体育运动", "反应挑战"],
    color: "#f9efdc",
    cover: "./games/alley-baseball/cover.svg",
    compositeScore: 93,
    order: 263,
    locales: {
      en: { title: "Alley Baseball", description: "Swing as the rings meet. Face six pitchers, clear the fence or risk an extra base to score." },
      ja: { title: "路地裏野球部", description: "輪が重なったらスイング！6人の投手に挑み、本塁打や積極的な走塁で得点しよう。" },
      ko: { title: "골목 야구단", description: "원이 겹칠 때 스윙하세요. 여섯 투수를 상대로 홈런을 노리거나 과감한 주루로 득점하세요." },
      fr: { title: "Baseball de quartier", description: "Frappez quand les cercles se rejoignent. Affrontez six lanceurs et visez le circuit ou une base de plus." },
      de: { title: "Hofbaseball", description: "Schlag zu, wenn die Ringe sich decken. Spiele gegen sechs Werfer und versuche einen Homerun oder eine weitere Base." },
      es: { title: "Béisbol de barrio", description: "Batea al coincidir los aros. Enfréntate a seis lanzadores y busca el jonrón o arriesga una base más." },
      "pt-BR": { title: "Beisebol de rua", description: "Rebata quando os anéis se juntarem. Enfrente seis arremessadores e tente um home run ou arrisque uma base extra." }
    }
  },
  {
    title: "陀螺大赛",
    description: "划动发射陀螺，借斜坡回旋，在碰撞前冲刺迎击。挑战八位对手，夺下奖杯。",
    searchAliases: ["新游第六辑", "第六辑新作", "Boopland Vol. 6"],
    path: "./games/spinning-tops/index.html",
    category: "动作",
    genres: ["瞄准弹射"],
    color: "#fbf2df",
    cover: "./games/spinning-tops/cover.webp",
    compositeScore: 94.3,
    order: 264,
    locales: {
      en: { title: "Spinning Tops", description: "Swipe to launch, ride the slopes and dash just before impact. Outspin eight rivals to win the cup." },
      ja: { title: "こま大会", description: "スワイプでこまを発射。坂を使って回り込み、ぶつかる直前に突進。8人を倒して優勝しよう。" },
      ko: { title: "팽이 대회", description: "밀어서 팽이를 발사하고 경사를 타세요. 충돌 직전에 돌진해서 상대 8명을 꺾고 우승하세요." },
      fr: { title: "Duel de toupies", description: "Lancez votre toupie, jouez avec les pentes et foncez juste avant le choc. Battez huit rivaux pour la coupe." },
      de: { title: "Kreiselduell", description: "Starte mit einem Wisch, nutze das Gefälle und sprinte kurz vor dem Treffer. Besiege acht Gegner für den Pokal." },
      es: { title: "Duelo de peonzas", description: "Desliza para lanzar, aprovecha las pendientes y embiste justo antes del choque. Vence a ocho rivales y gana la copa." },
      "pt-BR": { title: "Duelo de piões", description: "Deslize para lançar, use as rampas e avance antes da colisão. Derrote oito rivais e conquiste a copa." }
    }
  },
  {
    title: "扎染小院",
    description: "折好布，扎上绳，滴几滴染料。解开看花纹，临摹 36 张样稿，或自由创作自己的方巾。",
    searchAliases: ["新游第六辑", "第六辑新作", "Boopland Vol. 6"],
    path: "./games/tie-dye-yard/index.html",
    category: "休闲",
    genres: ["手工创作", "解压"],
    color: "#f8efdd",
    cover: "./games/tie-dye-yard/cover.svg",
    compositeScore: 95,
    order: 265,
    locales: {
      en: { title: "Tie-Dye Yard", description: "Fold, tie and dye a square of cloth. Unwrap 36 patterns or make a scarf of your own." },
      ja: { title: "絞り染めの庭", description: "布を折り、糸を結んで染めよう。36枚の見本に挑戦したり、自由にハンカチを作ったり。" },
      ko: { title: "홀치기 염색 공방", description: "천을 접고 묶어 물들여요. 36가지 견본을 따라 하거나 나만의 손수건을 만들어 보세요." },
      fr: { title: "Atelier tie-dye", description: "Pliez, nouez et teignez le tissu. Reproduisez 36 modèles ou créez votre propre foulard." },
      de: { title: "Batikwerkstatt", description: "Falte, binde und färbe den Stoff. Probiere 36 Muster aus oder gestalte dein eigenes Tuch." },
      es: { title: "Taller de teñido", description: "Dobla, ata y tiñe la tela. Reproduce 36 modelos o diseña tu propio pañuelo." },
      "pt-BR": { title: "Ateliê de tingir", description: "Dobre, amarre e tinja o tecido. Reproduza 36 modelos ou crie seu próprio lenço." }
    }
  },
  {
    title: "一树四季",
    description: "剪一枝，牵一弯，让新芽追着光长。养出自己的四季盆景，回放它从幼苗长成的每一步。",
    searchAliases: ["新游第六辑", "第六辑新作", "Boopland Vol. 6"],
    path: "./games/four-season-bonsai/index.html",
    category: "休闲",
    genres: ["种植养成", "手工创作", "解压"],
    color: "#f8eedd",
    cover: "./games/four-season-bonsai/cover.webp",
    compositeScore: 94.3,
    order: 266,
    locales: {
      en: { title: "Bonsai Seasons", description: "Prune, wire and guide new shoots toward the light. Grow a bonsai through the seasons and replay every turn." },
      ja: { title: "一樹の四季", description: "枝を剪定し、針金で曲げ、光で新芽を導こう。四季を巡る盆栽の成長を苗から振り返れます。" },
      ko: { title: "나무의 사계", description: "가지를 다듬고 철사로 굽혀 새순을 빛으로 이끌어요. 사계절을 담은 분재의 성장 과정을 다시 보세요." },
      fr: { title: "Bonsaï au fil des saisons", description: "Taillez, ligaturez et guidez les pousses vers la lumière. Revivez la croissance de votre bonsaï au fil des saisons." },
      de: { title: "Vier Jahreszeiten", description: "Beschneide und forme deinen Bonsai. Lenke die Triebe zum Licht und erlebe sein Wachstum im Zeitraffer." },
      es: { title: "Bonsái en cuatro estaciones", description: "Poda y dobla las ramas, guía los brotes hacia la luz y revive el crecimiento de tu bonsái estación tras estación." },
      "pt-BR": { title: "Bonsai das estações", description: "Pode, curve os galhos e guie os brotos em direção à luz. Reveja seu bonsai crescer ao longo das estações." }
    }
  },
{
    title: "仓鼠推币机",
    description: "投下爪印币，推倒一排金币和玩偶。瓜子掉下来，还有两枚惊喜！",
    searchAliases: ["快乐五款", "新游第七辑", "Joy Five", "推金币"],
    path: "./games/hamster-pusher/index.html",
    category: "休闲",
    genres: ["解压"],
    color: "#fcf2df",
    cover: "./games/hamster-pusher/cover.webp",
    order: 267,
    compositeScore: 93.8,
    locales: {
      en: { title: "Hamster Arcade", description: "Drop paw coins and nudge toys over the edge. Seeds unleash bonus coins." },
      ja: { title: "ハムスターのコイン落とし", description: "肉球コインでぬいぐるみを押し出そう。種が落ちるとコインのおまけも。" },
      ko: { title: "햄스터 동전 밀기", description: "발바닥 동전을 떨어뜨려 인형을 밀어내요. 씨앗을 얻으면 동전이 더 나와요." },
      fr: { title: "Jetons du hamster", description: "Faites tomber les jouets avec vos jetons. Les graines offrent des pièces bonus." },
      de: { title: "Hamsterkirmes", description: "Schiebe Münzen und Stofftiere über die Kante. Kerne bringen zusätzliche Münzen." },
      es: { title: "Fichas del hámster", description: "Empuja los juguetes con tus fichas. Las semillas sueltan monedas extra." },
      "pt-BR": { title: "Fichas do hamster", description: "Empurre brinquedos com suas fichas. As sementes liberam moedas extras." }
    }
  },
  {
    title: "水豚泡澡堂",
    description: "噗通，水豚入浴！用层层水波把橘子送上小脑袋。",
    searchAliases: ["快乐五款", "新游第七辑", "Joy Five", "卡皮巴拉"],
    path: "./games/capybara-bath/index.html",
    category: "休闲",
    genres: ["解压"],
    color: "#fcf2df",
    cover: "./games/capybara-bath/cover.webp",
    order: 268,
    compositeScore: 93.0,
    locales: {
      en: { title: "Capybara Baths", description: "Splash into the bath and let ripples carry fruit onto happy capybaras." },
      ja: { title: "カピバラ湯", description: "ぽちゃんと入って波を作り、カピバラの頭にみかんを乗せよう。" },
      ko: { title: "카피바라 온천", description: "첨벙! 물결에 귤을 띄워 카피바라 머리 위로 보내세요." },
      fr: { title: "Bain de capybaras", description: "Plouf ! Portez les oranges sur la tête des capybaras au gré des vagues." },
      de: { title: "Capybara-Bad", description: "Lass Orangen mit kleinen Wellen auf den Köpfen der Capybaras landen." },
      es: { title: "Baño de capibaras", description: "Crea olas y lleva las naranjas hasta las cabezas de los capibaras." },
      "pt-BR": { title: "Banho de capivaras", description: "Faça ondas para levar laranjas até as cabeças das capivaras." }
    }
  },
  {
    title: "寿司胖胖猫",
    description: "让小花猫在寿司转盘间弹跳，越吃越圆。落进餐盘得双倍分！",
    searchAliases: ["快乐五款", "新游第七辑", "Joy Five", "寿司猫"],
    path: "./games/sushi-tumble/index.html",
    category: "休闲",
    genres: ["解压", "跳跃闪避"],
    color: "#fcf2df",
    cover: "./games/sushi-tumble/cover.webp",
    order: 269,
    compositeScore: 93.0,
    locales: {
      en: { title: "Sushi Pounce", description: "Bounce through spinning sushi trays and land on the moving plate for double points." },
      ja: { title: "おすしと丸ねこ", description: "回転ずしの間を跳ねて満腹に。動くお皿に着地すれば得点が2倍。" },
      ko: { title: "초밥 통통 고양이", description: "빙글빙글 초밥 사이를 튀어 다니다 접시에 착지하면 두 배 점수!" },
      fr: { title: "Chat à sushis", description: "Rebondissez entre les sushis et tombez sur l’assiette pour doubler vos points." },
      de: { title: "Sushi-Kätzchen", description: "Hüpfe durch die Sushi-Kreisel und lande für doppelte Punkte auf dem Teller." },
      es: { title: "Gatito de sushi", description: "Rebota entre bandejas de sushi y cae en el plato móvil para puntuar doble." },
      "pt-BR": { title: "Gatinho do sushi", description: "Pule entre bandejas de sushi e caia no prato móvel para ganhar pontos em dobro." }
    }
  },
  {
    title: "猫毛滚滚",
    description: "从一颗纽扣滚起，粘上毛线和靠垫。卷走沙发，滚进玩具街！",
    searchAliases: ["快乐五款", "新游第七辑", "Joy Five", "滚毛球"],
    path: "./games/furball-roll/index.html",
    category: "休闲",
    genres: ["解压"],
    color: "#fcf2df",
    cover: "./games/furball-roll/cover.webp",
    order: 270,
    compositeScore: 92.0,
    locales: {
      en: { title: "Fuzzball Roll", description: "Roll up buttons, yarn and a whole sofa. Then take on Toy Town!" },
      ja: { title: "ころころ毛玉", description: "ボタンも毛糸もソファも巻き込んで、おもちゃの街へ転がろう！" },
      ko: { title: "데굴데굴 털뭉치", description: "단추와 털실, 소파까지 붙이고 장난감 마을로 굴러가요!" },
      fr: { title: "Boule de poils", description: "Emportez boutons, pelotes et canapé, puis foncez en ville miniature !" },
      de: { title: "Fusselrolle", description: "Rolle Knöpfe, Wolle und das Sofa auf. Dann geht’s in die Spielstadt!" },
      es: { title: "Bola de pelo", description: "Recoge botones, ovillos y hasta el sofá. ¡Rueda hacia la ciudad de juguete!" },
      "pt-BR": { title: "Bola de pelo", description: "Junte botões, novelos e até o sofá. Depois, role pela cidade de brinquedo!" }
    }
  },
  {
    title: "爆米花开锅",
    description: "找准玉米最密的地方，噼里啪啦连爆一锅。瞄准黄油还有惊喜！",
    searchAliases: ["快乐五款", "新游第七辑", "Joy Five", "爆玉米"],
    path: "./games/popcorn-pot/index.html",
    category: "休闲",
    genres: ["解压"],
    color: "#fcf2df",
    cover: "./games/popcorn-pot/cover.webp",
    order: 271,
    compositeScore: 91.3,
    locales: {
      en: { title: "Popcorn Party", description: "Heat a cluster and watch it pop. Hit butter to set off a bigger chain." },
      ja: { title: "ポップコーン鍋", description: "粒が集まったところを狙ってポン！バターに当てて一気に弾けさせよう。" },
      ko: { title: "팝콘 파티", description: "옥수수가 모인 곳을 조준해요. 버터에 닿으면 더 많이 터져요!" },
      fr: { title: "Pluie de pop-corn", description: "Visez un groupe de grains et touchez le beurre pour prolonger la réaction." },
      de: { title: "Popcorn-Topf", description: "Erhitze viele Körner auf einmal. Triff die Butter für eine längere Kette." },
      es: { title: "Fiesta de palomitas", description: "Calienta un grupo de granos y apunta a la mantequilla para alargar la cadena." },
      "pt-BR": { title: "Festa da pipoca", description: "Aqueça vários grãos e acerte a manteiga para estourar ainda mais pipoca." }
    }
  },
  {
    title: "胖猫挤沙发",
    description: "松手放猫，三只同款挤成一只胖猫。谁能独占整张沙发？",
    searchAliases: ["摸鱼五款", "新游第八辑", "Soft Five"],
    path: "./games/sofa-cats/index.html",
    category: "休闲",
    genres: ["合成"],
    color: "#faf2df",
    cover: "./games/sofa-cats/cover.webp",
    order: 272,
    compositeScore: 92.5,
    locales: {
      en: { title: "Sofa Cats", description: "Drop cats onto the cushions. Three alike snuggle into one giant fluffball!" },
      ja: { title: "ソファのぽっちゃり猫", description: "指を離して猫を落とそう。同じ猫が3匹くっつくと、大きな猫に！" },
      ko: { title: "소파 위 통통냥", description: "손을 떼서 고양이를 내려요. 같은 고양이 셋이 모이면 뚱냥이가 돼요!" },
      fr: { title: "Chats du canapé", description: "Lâchez vos chats. Trois chats identiques se blottissent pour en former un plus gros !" },
      de: { title: "Sofakatzen", description: "Lass Katzen fallen. Drei gleiche kuscheln sich zu einer dickeren zusammen!" },
      es: { title: "Gatos de sofá", description: "Suelta los gatos. ¡Tres iguales se acurrucan en un gato más gordito!" },
      "pt-BR": { title: "Gatos no sofá", description: "Solte os gatos. Três iguais se juntam e viram um gatão!" }
    }
  },
  {
    title: "一滴就满",
    description: "点满水珠，水花向四方跳开。让一整池荷花接连绽放！",
    searchAliases: ["摸鱼五款", "新游第八辑", "Soft Five"],
    path: "./games/lotus-splash/index.html",
    category: "益智",
    genres: ["消除"],
    color: "#faf2df",
    cover: "./games/lotus-splash/cover.webp",
    order: 273,
    compositeScore: 91.8,
    locales: {
      en: { title: "One More Drop", description: "Top up the dew. Splashes race in four directions to bloom a pond of lilies." },
      ja: { title: "あと一滴", description: "水滴を満たして四方へ飛ばし、池いっぱいに花を咲かせよう。" },
      ko: { title: "한 방울 더", description: "물방울을 채워 사방으로 튀기고 연못에 꽃을 피워요." },
      fr: { title: "Une goutte de plus", description: "Faites déborder les gouttes dans quatre directions pour fleurir tout l’étang." },
      de: { title: "Noch ein Tropfen", description: "Fülle Tropfen auf. Spritzer in vier Richtungen bringen den Teich zum Blühen." },
      es: { title: "Una gota más", description: "Llena las gotas y salpica en cuatro direcciones para llenar el estanque de flores." },
      "pt-BR": { title: "Mais uma gota", description: "Encha as gotas e espalhe respingos em quatro direções para florir a lagoa." }
    }
  },
  {
    title: "挖到地心去",
    description: "顺着裂纹挖矿，炸开遗迹，别吵醒泥土里打盹的小家伙。",
    searchAliases: ["摸鱼五款", "新游第八辑", "Soft Five"],
    path: "./games/core-digger/index.html",
    category: "休闲",
    genres: ["冒险探索", "解压"],
    color: "#faf2df",
    cover: "./games/core-digger/cover.webp",
    order: 274,
    compositeScore: 90.8,
    locales: {
      en: { title: "Dig to the Core", description: "Follow cracks to veins, buried ruins and tiny creatures sleeping in the soil." },
      ja: { title: "地球の芯まで", description: "ひびをたどって鉱脈や遺跡、眠る小動物を見つけよう。" },
      ko: { title: "지구 중심까지", description: "균열을 따라 광맥과 유적, 잠든 동물을 찾아요." },
      fr: { title: "Jusqu’au centre", description: "Suivez les fissures vers des filons, des ruines et des animaux endormis." },
      de: { title: "Zum Erdkern", description: "Folge Rissen zu Erzadern, Ruinen und kleinen schlafenden Tieren." },
      es: { title: "Hasta el núcleo", description: "Sigue las grietas hasta vetas, ruinas y animales dormidos." },
      "pt-BR": { title: "Até o núcleo", description: "Siga as rachaduras até veios, ruínas e bichinhos dormindo." }
    }
  },
  {
    title: "蘑菇疯长",
    description: "点一下种蘑菇，看孢子飞舞。让异色蘑菇相遇，收集奇妙新品种。",
    searchAliases: ["摸鱼五款", "新游第八辑", "Soft Five"],
    path: "./games/spore-grove/index.html",
    category: "休闲",
    genres: ["种植养成", "合成", "解压"],
    color: "#faf2df",
    cover: "./games/spore-grove/cover.webp",
    order: 275,
    compositeScore: 90.8,
    locales: {
      en: { title: "Spore Grove", description: "Plant a mushroom and watch spores fly. Cross colors to discover rare species." },
      ja: { title: "きのこの森", description: "きのこを植えて胞子を飛ばそう。違う色を掛け合わせて新種を発見！" },
      ko: { title: "버섯 숲", description: "버섯을 심고 다른 색 포자를 만나게 해 신종을 찾아요." },
      fr: { title: "Folie fongique", description: "Plantez un champignon et croisez les couleurs pour découvrir des espèces rares." },
      de: { title: "Pilzwald", description: "Pflanze Pilze und kreuze Farben, um seltene Arten zu entdecken." },
      es: { title: "Bosque de setas", description: "Planta setas y cruza esporas de colores para descubrir especies raras." },
      "pt-BR": { title: "Bosque de cogumelos", description: "Plante cogumelos e cruze as cores para descobrir espécies raras." }
    }
  },
  {
    title: "面包出炉啦",
    description: "烤盘里留点空位，等面团挤成大面包。趁金黄一起出炉！",
    searchAliases: ["摸鱼五款", "新游第八辑", "Soft Five"],
    path: "./games/bun-bake/index.html",
    category: "休闲",
    genres: ["合成", "美食制作"],
    color: "#faf2df",
    cover: "./games/bun-bake/cover.webp",
    order: 276,
    compositeScore: 92.5,
    locales: {
      en: { title: "Bun Bake", description: "Leave room for dough to rise and merge. Take out a golden batch together!" },
      ja: { title: "パンが焼けたよ", description: "生地がふくらむ場所を残して、きつね色になったらまとめて取り出そう。" },
      ko: { title: "빵이 나왔어요", description: "반죽이 부풀고 합쳐질 자리를 남겨요. 노릇해지면 한꺼번에 꺼내요!" },
      fr: { title: "Pain tout chaud", description: "Laissez les pâtons gonfler et fusionner. Sortez la fournée bien dorée !" },
      de: { title: "Frisch gebacken", description: "Lass Platz für den Teig zum Aufgehen und Verschmelzen. Hol alles goldbraun heraus!" },
      es: { title: "¡Pan al horno!", description: "Deja espacio para que las masas crezcan y se unan. ¡Saca una tanda dorada!" },
      "pt-BR": { title: "Pão quentinho", description: "Deixe espaço para as massas crescerem e se juntarem. Tire uma fornada dourada!" }
    }
  },
  {
    title: "给猫盖被子",
    description: "拉起被角，盖住肚皮和小爪子。试试哄睡一床八只猫，收集它们的睡颜。",
    category: "休闲",
    genres: ["解压"],
    path: "./games/cozy-cat-quilt/index.html",
    cover: "./games/cozy-cat-quilt/cover.webp",
    color: "#fdf1dc",
    searchAliases: ["噗通创意十作"],
    compositeScore: 91.3,
    locales: {
      en: { title: "Tuck In the Cats", description: "Pull the quilt over tiny tummies and paws. Can you tuck in eight kittens and collect their bedtime photos?" },
      ja: { title: "猫におふとん", description: "ふとんの端を引いて、おなかと足先をぽかぽかに。8匹そろって寝かしつけ、寝顔の写真を集めよう。" },
      ko: { title: "냥이 이불 덮기", description: "이불을 당겨 배와 발을 포근하게 덮어 주세요. 한 침대에 모인 고양이 여덟 마리를 재우고 사진을 모아 보세요." },
      fr: { title: "Bonne nuit, minous", description: "Tire la couette sur les ventres et les pattes. Endors huit chatons dans le même lit et collectionne leurs photos." },
      de: { title: "Katzen zudecken", description: "Zieh die Decke über Bäuche und Pfoten. Bring acht Kätzchen in einem Bett zum Schlafen und sammle ihre Fotos." },
      es: { title: "Arropa a los gatos", description: "Tira de la manta para tapar barrigas y patitas. Duerme a ocho gatitos en una cama y colecciona sus fotos." },
      "pt-BR": { title: "Cubra os gatinhos", description: "Puxe a coberta para aquecer barrigas e patinhas. Faça oito gatinhos dormirem na mesma cama e colecione as fotos." }
    }
  },
  {
    title: "抽桌布大师",
    description: "一把抽走桌布，稳住杯盘和三层蛋糕。别吵醒猫，试试只带走果酱罐！",
    category: "动作",
    genres: ["反应挑战"],
    path: "./games/tablecloth-trick/index.html",
    cover: "./games/tablecloth-trick/cover-featured.webp",
    color: "#fcf0dd",
    searchAliases: ["噗通创意十作","桌布魔术","Tablecloth Trick"],
    compositeScore: 93.8,
    locales: {
      en: { title: "Tablecloth Trick", description: "Whisk away the cloth. Keep the cups and cake upright, let the cat sleep and swipe just the jam jar!" },
      ja: { title: "テーブルクロスの達人", description: "布をサッと引いて、カップと３段ケーキを守ろう。猫を起こさずジャムだけ落とせるかな？" },
      ko: { title: "식탁보 마술사", description: "식탁보를 휙 당겨 잔과 3단 케이크를 지켜요. 고양이를 깨우지 않고 잼 병만 떨어뜨릴 수 있을까요?" },
      fr: { title: "Le tour de nappe", description: "Tire la nappe sans renverser les tasses ni le gâteau. Peux-tu faire tomber juste le pot de confiture sans réveiller le chat ?" },
      de: { title: "Tischtuchtrick", description: "Zieh das Tuch weg und rette Tassen und Torte. Fällt nur das Marmeladenglas, während die Katze weiterschläft?" },
      es: { title: "El truco del mantel", description: "Retira el mantel sin volcar las tazas ni el pastel. ¿Puedes tirar solo la mermelada sin despertar al gato?" },
      "pt-BR": { title: "Truque da toalha", description: "Puxe a toalha sem derrubar as xícaras nem o bolo. Consegue derrubar só a geleia sem acordar o gato?" }
    }
  },
  {
    title: "画腿快跑",
    description: "给小怪兽画双腿！画圈滚、画钩爬，随时换腿跨沟，和自己的最佳影子赛跑。",
    category: "动作",
    genres: ["驾驶竞速", "跳跃闪避"],
    path: "./games/scribble-legs/index.html",
    cover: "./games/scribble-legs/cover-play.webp",
    color: "#fcf2df",
    searchAliases: ["噗通创意十作"],
    compositeScore: 94.3,
    locales: {
      en: { title: "Scribble Legs", description: "Draw legs for a little monster. Roll on loops, climb with hooks and race the ghost of your best run." },
      ja: { title: "描いてダッシュ", description: "小さなモンスターに脚を描こう。丸で転がり、かぎで登って、自己ベストの影と競走！" },
      ko: { title: "그려서 달려!", description: "꼬마 몬스터의 다리를 그려 주세요. 원으로 구르고 갈고리로 올라 내 최고 기록의 그림자와 달려요." },
      fr: { title: "Pattes en piste", description: "Dessine des pattes au petit monstre. Roule avec un cercle, grimpe avec un crochet et défie ton meilleur temps." },
      de: { title: "Kritzelbeine", description: "Zeichne dem Monster Beine. Rolle auf Kreisen, klettere mit Haken und schlag deinen eigenen Geist." },
      es: { title: "Patas a la carrera", description: "Dibuja patas para el monstruito. Rueda con círculos, trepa con ganchos y compite contra tu mejor carrera." },
      "pt-BR": { title: "Pernas de rabisco", description: "Desenhe pernas para o monstrinho. Role com círculos, suba com ganchos e corra contra o fantasma do seu recorde." }
    }
  },
  {
    title: "错位摄影师",
    description: "移动镜头、调整焦距，让猫咪一口吞下太阳。在六个场景里拍齐十二张创意照。",
    category: "益智",
    genres: ["手工创作"],
    path: "./games/perspective-snap/index.html",
    cover: "./games/perspective-snap/cover.webp",
    color: "#fef4e2",
    searchAliases: ["噗通创意十作","错位摄影","拍照","强制透视","Trick Shots"],
    compositeScore: 92.5,
    locales: {
      en: { title: "Trick Shots", description: "Move the camera and zoom until a kitten bites the sun. Find all 12 shots across six scenes." },
      ja: { title: "トリック写真館", description: "カメラを動かし、ズームを調整して、猫がお日さまをぱくり。6つの景色で12枚の写真を集めよう。" },
      ko: { title: "착시 사진관", description: "카메라를 움직이고 줌을 조절해 고양이가 해를 한입에 먹는 순간을 담아 보세요. 여섯 장면에 사진 열두 장이 숨어 있어요." },
      fr: { title: "Jeux de perspective", description: "Déplace la caméra et zoome pour que le chat croque le soleil. Trouve les 12 photos des six scènes." },
      de: { title: "Trickfotografie", description: "Bewege die Kamera und zoome, bis die Katze in die Sonne beißt. Entdecke zwölf Motive in sechs Szenen." },
      es: { title: "Fotos con truco", description: "Mueve la cámara y ajusta el zoom para que el gato muerda el sol. Descubre 12 fotos en seis escenas." },
      "pt-BR": { title: "Fotos com truque", description: "Mova a câmera e ajuste o zoom para o gatinho morder o sol. Descubra 12 fotos em seis cenas." }
    }
  },
  {
    title: "拆毛衣",
    description: "点线头拆掉旧毛衣，凑齐同色毛线，给小橘织个窝。",
    category: "休闲",
    genres: ["收纳整理", "解压"],
    path: "./games/sweater-unravel/index.html",
    cover: "./games/sweater-unravel/cover.webp",
    color: "#fdedd0",
    searchAliases: ["噗通创意十作","毛线","编织","猫窝","Sweater Unravel"],
    compositeScore: 92.0,
    locales: {
      en: { title: "Sweater Unravel", description: "Pull loose threads and match yarn colors to knit a cozy bed for a tabby kitten." },
      ja: { title: "セーターほどき", description: "糸の輪を引いてセーターをほどこう。同じ色の毛糸を集めて、子猫のベッドを編もう。" },
      ko: { title: "스웨터 풀기", description: "실 끝을 당겨 스웨터를 풀고 같은 색 털실을 모아 아기 고양이 침대를 떠 보세요." },
      fr: { title: "Maille à maille", description: "Défais le pull et associe les pelotes de même couleur pour tricoter un panier au chaton." },
      de: { title: "Masche für Masche", description: "Zieh am Faden und sammle gleichfarbige Knäuel. Strick dem Kätzchen ein Körbchen." },
      es: { title: "Deshaz el jersey", description: "Tira de los hilos y junta ovillos del mismo color para tejer una cama para el gatito." },
      "pt-BR": { title: "Desfaça o suéter", description: "Puxe os fios e junte novelos da mesma cor para tricotar uma caminha para o gatinho." }
    }
  },
  {
    title: "小熊淘金记",
    description: "画圈松沙，轻轻倾斜淘金盘，看看最后一层沙下藏着什么。",
    category: "休闲",
    genres: ["解压"],
    path: "./games/bear-gold-pan/index.html",
    cover: "./games/bear-gold-pan/cover-featured.webp",
    color: "#fcefdb",
    searchAliases: ["噗通创意十作"],
    compositeScore: 92.0,
    locales: {
      en: { title: "Bear’s Gold Pan", description: "Swirl the sand, tip the pan and see what lies beneath the last layer." },
      ja: { title: "こぐまの砂金探し", description: "くるくる回して砂をほぐし、お皿をそっと傾けよう。最後の砂の下には何があるかな？" },
      ko: { title: "아기 곰의 사금 찾기", description: "빙글빙글 돌려 모래를 풀고 접시를 살짝 기울여요. 마지막 모래 밑에는 무엇이 숨어 있을까요?" },
      fr: { title: "Ourson cherche de l’or", description: "Fais tourner le sable et incline doucement la batée. Que cache la dernière couche ?" },
      de: { title: "Bärchens Goldsuche", description: "Kreise mit der Pfanne und kippe sie vorsichtig. Was liegt unter dem letzten Rest Sand?" },
      es: { title: "Osito busca oro", description: "Gira la batea e inclínala con cuidado. ¿Qué habrá bajo la última capa de arena?" },
      "pt-BR": { title: "Ursinho garimpeiro", description: "Gire a bateia e incline devagar. O que será que a última camada de areia esconde?" }
    }
  },
  {
    title: "口袋小宇宙",
    description: "轻轻一拖，送行星绕着太阳转。看海洋和小镇长出来，用星轨画一朵花。",
    category: "休闲",
    genres: ["解压"],
    path: "./games/pocket-cosmos/index.html",
    cover: "./games/pocket-cosmos/cover.webp",
    color: "#fdefd4",
    searchAliases: ["噗通创意十作"],
    compositeScore: 95.0,
    locales: {
      en: { title: "Pocket Cosmos", description: "Drag to launch planets around a tiny sun. Watch seas and towns appear, then draw flowers with their orbits." },
      ja: { title: "ポケット宇宙", description: "ドラッグで小さな太陽の周りに星を飛ばそう。海や街が生まれ、星の軌跡が花を描くよ。" },
      ko: { title: "주머니 속 우주", description: "드래그해서 작은 태양 주위로 행성을 쏘세요. 바다와 마을이 생겨나고 별의 궤적이 꽃을 그려요." },
      fr: { title: "Cosmos de poche", description: "Glisse pour lancer des planètes autour du soleil. Regarde naître mers et villes, puis dessine des fleurs avec les orbites." },
      de: { title: "Taschenkosmos", description: "Schicke Planeten um eine kleine Sonne. Lass Meere und Städte entstehen und zeichne Blumen mit den Umlaufbahnen." },
      es: { title: "Cosmos de bolsillo", description: "Arrastra para lanzar planetas alrededor del sol. Mira cómo nacen mares y ciudades y dibuja flores con las órbitas." },
      "pt-BR": { title: "Cosmos de bolso", description: "Arraste para lançar planetas em torno do sol. Veja mares e cidades surgirem e desenhe flores com as órbitas." }
    }
  },
  {
    title: "万能剪贴簿",
    description: "剪下香蕉给仓鼠当船，挪开云朵让花晒太阳。12 页谜题，试试一题多解。",
    category: "解谜",
    path: "./games/magic-scrapbook/index.html",
    cover: "./games/magic-scrapbook/cover-play.webp",
    color: "#fdf1dc",
    searchAliases: ["噗通创意十作"],
    compositeScore: 93.0,
    locales: {
      en: { title: "Magic Scrapbook", description: "Turn a banana into a boat or move a cloud to let sunshine in. Find new ways to solve 12 cutout puzzles." },
      ja: { title: "魔法の切り貼り帳", description: "バナナを切り抜いて小舟にしたり、雲を動かして花に光を届けたり。全12問、いろんな解き方を試そう。" },
      ko: { title: "마법의 스크랩북", description: "바나나를 오려 배를 만들고 구름을 옮겨 꽃에 햇살을 비춰요. 12개 퍼즐을 여러 방법으로 풀어 보세요." },
      fr: { title: "Découpages magiques", description: "Découpe une banane pour en faire un bateau ou déplace un nuage pour laisser passer le soleil. Trouve plusieurs solutions à 12 énigmes." },
      de: { title: "Zauber-Klebebuch", description: "Mach aus einer Banane ein Boot oder schieb eine Wolke zur Seite. Entdecke mehrere Lösungen für 12 Rätsel." },
      es: { title: "Álbum mágico", description: "Recorta un plátano para hacer un barco o mueve una nube para que pase el sol. Descubre varias soluciones en 12 puzles." },
      "pt-BR": { title: "Álbum mágico", description: "Recorte uma banana para fazer um barco ou mova uma nuvem para deixar o sol passar. Descubra várias soluções em 12 desafios." }
    }
  },
  {
    title: "猫爪抢鱼干",
    description: "按住偷鱼，松手骗拍。和朋友同屏斗爪，或连挑九只猫咪。",
    category: "动作",
    genres: ["双人同屏", "反应挑战"],
    path: "./games/paws-and-fish/index.html",
    cover: "./games/paws-and-fish/cover.webp",
    color: "#fbf0dd",
    searchAliases: ["噗通创意十作","双人同屏","Paws & Fish"],
    compositeScore: 94.3,
    locales: {
      en: { title: "Paws & Fish", description: "Hold to steal the fish, let go to dodge. Challenge a friend on one screen or face nine cats." },
      ja: { title: "ねこのお魚争奪戦", description: "長押しで魚を狙い、離してねこパンチをかわそう。ひとつの画面で友達と対戦、または9匹に挑戦！" },
      ko: { title: "고양이 생선 쟁탈전", description: "꾹 눌러 생선을 훔치고 손을 떼서 앞발을 피하세요. 한 화면에서 친구와 겨루거나 고양이 아홉 마리에게 도전하세요." },
      fr: { title: "Duel de pattes", description: "Maintiens pour voler le poisson, lâche pour esquiver. Défie un ami sur le même écran ou affronte neuf chats." },
      de: { title: "Pfoten am Fisch", description: "Halte gedrückt und lass zum Ausweichen los. Spielt zu zweit an einem Bildschirm oder tritt gegen neun Katzen an." },
      es: { title: "Zarpas y peces", description: "Mantén pulsado para robar el pez y suelta para esquivar. Reta a un amigo en la misma pantalla o a nueve gatos." },
      "pt-BR": { title: "Patas e peixes", description: "Segure para roubar o peixe e solte para desviar. Desafie um amigo na mesma tela ou enfrente nove gatos." }
    }
  },
  {
    title: "分身早餐车",
    description: "把十秒前的自己留在早餐车，和浣熊分身一起烤吐司、煎蛋、打包送餐。",
    category: "策略",
    genres: ["美食制作", "模拟经营"],
    path: "./games/breakfast-echoes/index.html",
    cover: "./games/breakfast-echoes/cover.webp",
    color: "#fdeed8",
    searchAliases: ["噗通创意十作","创意十作","Breakfast Echoes","浣熊早餐"],
    compositeScore: 94.3,
    locales: {
      en: { title: "Breakfast Echoes", description: "Replay ten seconds of cooking. Team up with your raccoon echoes to toast, fry, pack and serve breakfast." },
      ja: { title: "分身モーニング", description: "10秒前の自分が助っ人に。アライグマの分身とトーストや目玉焼きを作って、朝ごはんを届けよう。" },
      ko: { title: "분신 아침 식당", description: "10초 전의 내가 일손을 보태요. 라쿤 분신과 토스트를 굽고 달걀을 부쳐 아침을 배달하세요." },
      fr: { title: "Brigade du matin", description: "Revivez dix secondes en cuisine. Avec vos doubles ratons laveurs, préparez et servez le petit déjeuner." },
      de: { title: "Frühstück im Team", description: "Spule zehn Sekunden zurück. Bereite mit deinen Waschbär-Doppelgängern Toast und Spiegeleier zu und serviere das Frühstück." },
      es: { title: "Desayuno en bucle", description: "Retrocede diez segundos. Con tus dobles mapaches, prepara tostadas y huevos y entrega el desayuno." },
      "pt-BR": { title: "Café em equipe", description: "Volte dez segundos e trabalhe com suas cópias de guaxinim para preparar e entregar o café da manhã." }
    }
  },
  {
    title: "绑好了再走！",
    description: "把西瓜、冰箱和蛋糕绑上货车。两根带子，能扛过一路颠簸吗？",
    path: "./games/buckle-up/index.html",
    compositeScore: 91.8,
    category: "解谜",
    genres: ["物理机关"],
    color: "#fcf2df",
    cover: "./games/buckle-up/cover.webp",
    searchAliases: ["噗通300","精选二十款","Boopland 300","281"],
    locales: {
      "en": { title: "Buckle Up!", description: "Join hooks with two belts. Secure every load before driving." },
      "ja": { title: "荷物を結ぼう", description: "フックをベルト2本でつなぎ、荷物を固定して出発。" },
      "ko": { title: "짐을 묶어요", description: "고리 사이에 끈 두 개를 걸고 모든 짐을 고정하세요." },
      "fr": { title: "Bien arrimé !", description: "Reliez les crochets avec deux sangles et fixez chaque colis." },
      "de": { title: "Festgezurrt", description: "Verbinde die Haken mit zwei Gurten. Sichere die Ladung." },
      "es": { title: "¡Bien atado!", description: "Une los ganchos con dos correas y asegura la carga." },
      "pt-BR": { title: "Tudo preso!", description: "Ligue os ganchos com duas cintas e prenda a carga." }
    }
  },
  {
    title: "借招小侠",
    description: "点一下和敌人换位，借盾弹回飞箭，让蛮牛撞响金锣。",
    path: "./games/swap-swords/index.html",
    compositeScore: 93.8,
    category: "策略",
    genres: ["回合战术"],
    color: "#fcf2df",
    cover: "./games/swap-swords/cover.webp",
    searchAliases: ["噗通300","精选二十款","Boopland 300","282"],
    locales: {
      "en": { title: "Borrowed Blades", description: "Swap with a piece. Hit the gong with an arrow or charge." },
      "ja": { title: "借り技うさぎ", description: "駒と入れ替わり、矢か突進で銅鑼を鳴らそう。" },
      "ko": { title: "기술 빌리기", description: "자리를 바꿔 화살이나 돌진으로 징을 울려요." },
      "fr": { title: "Parade rusée", description: "Échangez deux places pour viser le gong." },
      "de": { title: "Listige Klingen", description: "Tausche Plätze. Triff den Gong mit Pfeil oder Ansturm." },
      "es": { title: "Golpe prestado", description: "Cambia de sitio para golpear el gong con flechas o embestidas." },
      "pt-BR": { title: "Golpe emprestado", description: "Troque de lugar para acertar o gongo com flechas ou investidas." }
    }
  },
  {
    title: "小鸭一个都不能少",
    description: "留一只小鸭撑桥，再让同伴到对岸换班。把最后一只也接回家！",
    path: "./games/duck-crew/index.html",
    compositeScore: 93.0,
    category: "解谜",
    genres: ["连线铺路"],
    color: "#fcf2df",
    cover: "./games/duck-crew/cover.webp",
    searchAliases: ["噗通300","精选二十款","Boopland 300","283"],
    locales: {
      "en": { title: "Every Duck Home", description: "Tap a flock then a neighbor. Leave a duck on the matching bridge number." },
      "ja": { title: "みんなで渡ろう", description: "アヒルの岸と隣の岸をタップ。同じ番号に一羽残そう。" },
      "ko": { title: "오리 가족", description: "오리가 있는 섬과 옆 섬을 눌러요. 같은 번호에 한 마리를 남겨요." },
      "fr": { title: "Tous les canetons", description: "Touchez un groupe puis une île voisine. Laissez un canard sur le numéro du pont." },
      "de": { title: "Alle Enten heim", description: "Tippe Enten und Nachbarinsel an. Lass eine Ente auf der Brückennummer." },
      "es": { title: "Todos los patitos", description: "Toca un grupo y la isla vecina. Deja un pato en el número del puente." },
      "pt-BR": { title: "Todos os patinhos", description: "Toque no grupo e na ilha vizinha. Deixe um pato no número da ponte." }
    }
  },
  {
    title: "夜市套大鹅",
    description: "投出竹圈，预判大鹅的脚步。试试滚过挡板，一圈套俩！",
    path: "./games/goose-rings/index.html",
    compositeScore: 92.5,
    category: "休闲",
    genres: ["瞄准弹射", "解压"],
    color: "#fcf2df",
    cover: "./games/goose-rings/cover.webp",
    searchAliases: ["噗通300","精选二十款","Boopland 300","284"],
    locales: {
      "en": { title: "Ring the Goose", description: "Drag a hoop to aim. Catch all starred prizes." },
      "ja": { title: "ガチョウの輪投げ", description: "輪を引いて星付きの景品を囲もう。" },
      "ko": { title: "거위 링 던지기", description: "고리를 끌어 별 상품을 모두 잡아요." },
      "fr": { title: "Au jeu d’anneaux", description: "Glissez un anneau vers les lots étoilés." },
      "de": { title: "Gänsewerfen", description: "Ziehe den Ring zu den Sternpreisen." },
      "es": { title: "Aros y gansos", description: "Arrastra el aro hacia los premios con estrella." },
      "pt-BR": { title: "Argolas e gansos", description: "Arraste o aro até os prêmios com estrela." }
    }
  },
  {
    title: "同舟共桨",
    description: "两只水獭共划一条船，穿浮标、接小鸭。和朋友一人一桨，或独自掌舵。",
    path: "./games/otter-oars/index.html",
    compositeScore: 93.0,
    category: "动作",
    genres: ["双人同屏", "体育运动"],
    color: "#fcf2df",
    cover: "./games/otter-oars/cover.webp",
    searchAliases: ["噗通300","精选二十款","Boopland 300","285","双人同屏"],
    locales: {
      "en": { title: "Otter Oars", description: "Tap left and right paddles to steer through gates and rescue ducks." },
      "ja": { title: "ラッコの舟", description: "左右のオールで門を抜け、アヒルを救おう。" },
      "ko": { title: "수달의 노", description: "양쪽 노를 눌러 문을 통과하고 오리를 구해요." },
      "fr": { title: "Loutres à la rame", description: "Touchez les rames pour franchir les portes et sauver les canards." },
      "de": { title: "Otter im Boot", description: "Rudere durch die Tore und sammle Enten ein." },
      "es": { title: "Nutrias al remo", description: "Toca los remos para cruzar puertas y rescatar patos." },
      "pt-BR": { title: "Lontras a remo", description: "Toque nos remos para passar nas portas e salvar patos." }
    }
  },
  {
    title: "倒带侦探",
    description: "倒回十秒钟的画面，追踪草莓和密信，拍下每次交接的瞬间。",
    path: "./games/rewind-sleuth/index.html",
    compositeScore: 90.5,
    category: "解谜",
    genres: ["侦探推理", "找茬寻物"],
    color: "#fcf2df",
    cover: "./games/rewind-sleuth/cover.webp",
    searchAliases: ["噗通300","精选二十款","Boopland 300","286"],
    locales: {
      "en": { title: "Rewind Sleuth", description: "Scrub time. Tap the pictured item during each handoff in order." },
      "ja": { title: "巻き戻し探偵", description: "時間を動かし、上の品を受け渡す瞬間に順にタップ。" },
      "ko": { title: "되감기 탐정", description: "시간을 끌어 위 물건을 넘기는 순간마다 순서대로 눌러요." },
      "fr": { title: "Détective du temps", description: "Faites défiler le temps. Touchez l’objet indiqué à chaque passe, dans l’ordre." },
      "de": { title: "Zeitdetektiv", description: "Spule zurück. Tippe den gezeigten Gegenstand bei jeder Übergabe der Reihe nach an." },
      "es": { title: "Detective del tiempo", description: "Desliza el tiempo. Toca el objeto indicado en cada pase en orden." },
      "pt-BR": { title: "Detetive do tempo", description: "Arraste o tempo. Toque no item indicado em cada passe na ordem." }
    }
  },
  {
    title: "本领交换所",
    description: "把气球的轻和铁砧的重换一换，让每件东西都碰到自己的星星。",
    path: "./games/trait-swap/index.html",
    compositeScore: 92.5,
    category: "解谜",
    genres: ["物理机关"],
    color: "#fcf2df",
    cover: "./games/trait-swap/cover.webp",
    searchAliases: ["噗通300","精选二十款","Boopland 300","287"],
    locales: {
      "en": { title: "Trade a Talent", description: "Swap two linked objects’ powers. Make each one reach its star." },
      "ja": { title: "特技交換所", description: "点線でつながる物の特技を交換して各星へ。" },
      "ko": { title: "능력 교환소", description: "점선으로 연결된 물건의 능력을 바꿔 별에 닿아요." },
      "fr": { title: "Échange de talents", description: "Échangez les pouvoirs de deux objets reliés pour toucher chaque étoile." },
      "de": { title: "Talente tauschen", description: "Tausche Kräfte verbundener Dinge. Erreiche jeden Stern." },
      "es": { title: "Cambio de poderes", description: "Intercambia poderes entre objetos unidos para tocar cada estrella." },
      "pt-BR": { title: "Troca de talentos", description: "Troque poderes entre objetos ligados para pegar cada estrela." }
    }
  },
  {
    title: "盒里还有盒",
    description: "翻看木盒三面，循着刻痕转动铜环，拉开相互牵动的锁舌。",
    path: "./games/nested-locks/index.html",
    compositeScore: 90.0,
    category: "解谜",
    genres: ["物理机关"],
    color: "#fcf2df",
    cover: "./games/nested-locks/cover.webp",
    searchAliases: ["噗通300","精选二十款","Boopland 300","288"],
    locales: {
      "en": { title: "Box Within", description: "Turn the box, align the brass rings and slide three bolts open." },
      "ja": { title: "からくり小箱", description: "箱を回し、真鍮の輪を合わせて三つのかんぬきを開こう。" },
      "ko": { title: "비밀 나무 상자", description: "상자를 돌리고 고리를 맞춰 빗장 세 개를 푸세요." },
      "fr": { title: "Boîte secrète", description: "Tournez le coffret, alignez les disques et ouvrez les trois verrous." },
      "de": { title: "Geheimkästchen", description: "Drehe die Schatulle, stelle Ringe ein und öffne drei Riegel." },
      "es": { title: "Caja secreta", description: "Gira la caja, alinea los aros y abre tres pestillos." },
      "pt-BR": { title: "Caixa secreta", description: "Gire a caixa, alinhe os aros e abra os três trincos." }
    }
  },
  {
    title: "一针两面",
    description: "正面一针，背面一针，用一根线绣出两幅图。",
    path: "./games/double-stitch/index.html",
    compositeScore: 93.0,
    category: "益智",
    genres: ["手工创作", "连线铺路"],
    color: "#fcf2df",
    cover: "./games/double-stitch/cover.webp",
    searchAliases: ["噗通300","精选二十款","Boopland 300","289"],
    locales: {
      "en": { title: "Two-sided Stitch", description: "Tap adjacent holes. Alternate sides to sew all dashed lines." },
      "ja": { title: "表と裏の刺繍", description: "隣の穴を押し、表と裏を交互に縫おう。" },
      "ko": { title: "양면 자수", description: "옆 구멍을 눌러 앞뒤를 번갈아 모든 점선을 이어요." },
      "fr": { title: "Broderie double", description: "Touchez les trous voisins en alternant les deux faces pointillées." },
      "de": { title: "Wendestich", description: "Tippe benachbarte Löcher an und nähe abwechselnd beide Seiten." },
      "es": { title: "Puntada doble", description: "Toca agujeros vecinos y alterna las caras hasta coser todas las líneas." },
      "pt-BR": { title: "Ponto duplo", description: "Toque em furos vizinhos e alterne os lados até costurar todos os traços." }
    }
  },
  {
    title: "谁藏了栗子？",
    description: "只用两次天平，找出九只仓鼠里藏着栗子的那一只。再来试试轻重未知的难题。",
    path: "./games/nut-mystery/index.html",
    compositeScore: 91.3,
    category: "益智",
    genres: ["侦探推理", "数字逻辑"],
    color: "#fcf2df",
    cover: "./games/nut-mystery/cover.webp",
    searchAliases: ["噗通300","精选二十款","Boopland 300","290"],
    locales: {
      "en": { title: "Hidden Chestnut", description: "Tap hamsters to cycle left, right or off. Find the secret snack." },
      "ja": { title: "栗はどこ？", description: "ハムスターをタップして左・右・休みに切り替えよう。" },
      "ko": { title: "숨긴 밤", description: "햄스터를 눌러 왼쪽, 오른쪽, 대기로 바꿔요." },
      "fr": { title: "Marron caché", description: "Touchez les hamsters pour choisir gauche, droite ou repos." },
      "de": { title: "Versteckte Nuss", description: "Tippe für links, rechts oder Pause. Wer versteckt die Nuss?" },
      "es": { title: "Castaña oculta", description: "Toca cada hámster para elegir izquierda, derecha o descanso." },
      "pt-BR": { title: "Castanha secreta", description: "Toque para escolher esquerda, direita ou descanso." }
    }
  },
  {
    title: "颠勺大师",
    description: "手腕轻轻一抖，煎饺翻个面。看准落点，把金黄的一面朝上送进盘子。",
    path: "./games/wok-flip/index.html",
    compositeScore: 91.3,
    category: "动作",
    genres: ["美食制作", "反应挑战"],
    color: "#fcf2df",
    cover: "./games/wok-flip/cover.webp",
    searchAliases: ["噗通300","精选二十款","Boopland 300","291"],
    locales: {
      "en": { title: "Wok Flip", description: "Swipe up to brown the top, then toss onto the glowing plate." },
      "ja": { title: "鍋ふり名人", description: "上に払って黄金色に返し、光る皿に投げよう。" },
      "ko": { title: "웍 뒤집기", description: "위로 쓸어 노릇한 면을 만들고 빛나는 접시에 던져요." },
      "fr": { title: "Coup de wok", description: "Balayez vers le haut pour dorer, puis visez l’assiette éclairée." },
      "de": { title: "Wok-Wurf", description: "Wische nach oben und wirf die goldene Seite auf den leuchtenden Teller." },
      "es": { title: "Salto de sartén", description: "Desliza hacia arriba y sirve el lado dorado en el plato iluminado." },
      "pt-BR": { title: "Salto na panela", description: "Deslize para cima e sirva o lado dourado no prato iluminado." }
    }
  },
  {
    title: "泡泡占海湾",
    description: "按住吹泡泡，松手变珍珠。避开刺鱼，给下一颗大泡泡留出地盘。",
    path: "./games/pearl-bay/index.html",
    compositeScore: 92.5,
    category: "休闲",
    genres: ["解压"],
    color: "#fcf2df",
    cover: "./games/pearl-bay/cover.webp",
    searchAliases: ["噗通300","精选二十款","Boopland 300","292"],
    locales: {
      "en": { title: "Pearl Bay", description: "Hold to blow bubbles. Release before a spiny fish pops them." },
      "ja": { title: "真珠の入り江", description: "長押しで泡を作り、魚が当たる前に離そう。" },
      "ko": { title: "진주 만", description: "길게 눌러 거품을 불고 가시 물고기가 닿기 전에 놓아요." },
      "fr": { title: "Baie des perles", description: "Maintenez pour gonfler. Relâchez avant le poisson." },
      "de": { title: "Perlenbucht", description: "Halte zum Aufblasen. Lass vor dem Stachelfisch los." },
      "es": { title: "Bahía de perlas", description: "Mantén para inflar y suelta antes de que llegue el pez." },
      "pt-BR": { title: "Baía das pérolas", description: "Segure para inflar e solte antes de o peixe chegar." }
    }
  },
  {
    title: "指尖滑板",
    description: "在课桌上起跳、翻板、接板。越过橡皮，沿直尺滑到底。",
    path: "./games/desk-skate/index.html",
    compositeScore: 91.0,
    category: "动作",
    genres: ["体育运动", "跳跃闪避"],
    color: "#fcf2df",
    cover: "./games/desk-skate/cover.webp",
    searchAliases: ["噗通300","精选二十款","Boopland 300","293"],
    locales: {
      "en": { title: "Desk Skate", description: "Swipe up to jump. Tap to flip, then tap wheels down to catch." },
      "ja": { title: "机上スケート", description: "上へ払ってジャンプ。タップで回し、車輪が下で再タップ。" },
      "ko": { title: "책상 스케이트", description: "위로 쓸어 점프, 탭해서 돌리고 바퀴가 아래일 때 다시 탭해요." },
      "fr": { title: "Skate de bureau", description: "Glissez vers le haut. Touchez pour tourner puis roues en bas pour saisir." },
      "de": { title: "Tischskater", description: "Wische hoch. Tippe zum Drehen und fange mit Rädern nach unten." },
      "es": { title: "Skate de mesa", description: "Desliza arriba. Toca para girar y vuelve a tocar con las ruedas abajo." },
      "pt-BR": { title: "Skate de mesa", description: "Deslize para cima. Toque para girar e toque com as rodas para baixo." }
    }
  },
  {
    title: "饼干穿门战",
    description: "拉开橡皮筋，把饼干弹过小门。和朋友同屏对弹，看谁先清空半场。",
    path: "./games/cookie-gate/index.html",
    compositeScore: 94.3,
    category: "动作",
    genres: ["双人同屏", "瞄准弹射"],
    color: "#fcf2df",
    cover: "./games/cookie-gate/cover.webp",
    searchAliases: ["噗通300","精选二十款","Boopland 300","294","双人同屏"],
    locales: {
      "en": { title: "Cookie Gate", description: "Pull a cookie back and release through the gate. Empty your side first." },
      "ja": { title: "クッキー対決", description: "自分のクッキーを引いて門の先へ。先に空にしよう。" },
      "ko": { title: "쿠키 대결", description: "쿠키를 뒤로 당겨 문 너머로 쏘세요. 먼저 비우면 이겨요." },
      "fr": { title: "Duel de biscuits", description: "Tirez puis lâchez les biscuits par la porte. Videz votre camp." },
      "de": { title: "Keksduell", description: "Ziehe Kekse zurück und schieße sie durchs Tor. Leere deine Hälfte." },
      "es": { title: "Duelo de galletas", description: "Tira y suelta las galletas por la puerta. Vacía tu mitad." },
      "pt-BR": { title: "Duelo de biscoitos", description: "Puxe e solte os biscoitos pelo portão. Esvazie seu lado." }
    }
  },
  {
    title: "小狗学歪了",
    description: "门铃一响，小狗怎么又钻进了篮子？选对动作发饼干，教它一套新本领。",
    path: "./games/pup-school/index.html",
    compositeScore: 90.8,
    category: "休闲",
    genres: ["种植养成"],
    color: "#fcf2df",
    cover: "./games/pup-school/cover.webp",
    searchAliases: ["噗通300","精选二十款","Boopland 300","295"],
    locales: {
      "en": { title: "Silly Puppy", description: "Reward action photos to match the wish above. Test your pup." },
      "ja": { title: "おとぼけ子犬", description: "上のお手本に合わせ、下の写真をタップしてご褒美。テストしよう。" },
      "ko": { title: "엉뚱한 강아지", description: "위 소원대로 아래 사진을 눌러 간식을 주고 시험해요." },
      "fr": { title: "Toutou farceur", description: "Touchez les photos pour récompenser les gestes demandés. Testez-le." },
      "de": { title: "Frecher Welpe", description: "Belohne passende Fotos für den Wunsch oben. Prüfe deinen Hund." },
      "es": { title: "Cachorro travieso", description: "Premia las fotos que cumplen el deseo. Pon al perro a prueba." },
      "pt-BR": { title: "Filhote travesso", description: "Premie as fotos do pedido acima e teste seu cão." }
    }
  },
  {
    title: "潮汐造岛师",
    description: "从山上挖一块土填成浅滩。退潮让小兔过河，涨潮给小船让路。",
    path: "./games/tide-sculpt/index.html",
    compositeScore: 93.8,
    category: "解谜",
    genres: ["建造规划"],
    color: "#fcf2df",
    cover: "./games/tide-sculpt/cover.webp",
    searchAliases: ["噗通300","精选二十款","Boopland 300","296"],
    locales: {
      "en": { title: "Tide Sculptor", description: "Move soil from high ground to deep water. Get both travelers to their flags." },
      "ja": { title: "潮の島づくり", description: "高台の土を深い水へ運び、二人を旗へ。" },
      "ko": { title: "밀물 섬 만들기", description: "높은 땅의 흙을 깊은 물로 옮겨 둘 다 깃발로 보내요." },
      "fr": { title: "Sculpteur de marées", description: "Déplacez la terre des collines vers l’eau. Reliez les deux drapeaux." },
      "de": { title: "Gezeiteninsel", description: "Bringe Erde vom Hügel ins tiefe Wasser. Erreiche beide Fahnen." },
      "es": { title: "Isla de mareas", description: "Pasa tierra de las colinas al agua profunda. Llega a ambas banderas." },
      "pt-BR": { title: "Ilha das marés", description: "Leve terra dos morros à água funda. Alcance as duas bandeiras." }
    }
  },
  {
    title: "磁力夺星",
    description: "轮流摆放磁铁，合力改变七颗铁星的去向。挑战电脑或与朋友争夺第四颗星。",
    path: "./games/star-magnets/index.html",
    compositeScore: 93.0,
    category: "策略",
    genres: ["双人同屏", "回合战术"],
    color: "#fcf2df",
    cover: "./games/star-magnets/cover.webp",
    searchAliases: ["噗通300","精选二十款","Boopland 300","297","双人同屏"],
    locales: {
      "en": { title: "Magnet Stars", description: "Tap a socket to preview, again to place. Collect four stars." },
      "ja": { title: "磁石と七つ星", description: "空きを押して予測、もう一度で磁石を置き、四つ集めよう。" },
      "ko": { title: "자석 별 따기", description: "빈 곳을 눌러 미리 보고 다시 눌러 놓아요. 별 네 개를 모아요." },
      "fr": { title: "Étoiles aimantées", description: "Touchez un trou pour prévoir, puis poser. Attirez quatre étoiles." },
      "de": { title: "Magnetsterne", description: "Tippe einmal zur Vorschau, zweimal zum Legen. Sammle vier Sterne." },
      "es": { title: "Imán de estrellas", description: "Toca una ranura para prever y otra vez para colocar. Gana cuatro estrellas." },
      "pt-BR": { title: "Ímãs de estrelas", description: "Toque para prever e de novo para colocar. Capture quatro estrelas." }
    }
  },
  {
    title: "小怪兽替补队",
    description: "小熊换位、刺猬补位，排好队伍打连招。招募新伙伴，挑战五场连胜。",
    path: "./games/bench-beasts/index.html",
    compositeScore: 94.3,
    category: "策略",
    genres: ["回合战术"],
    color: "#fcf2df",
    cover: "./games/bench-beasts/cover.webp",
    searchAliases: ["噗通300","精选二十款","Boopland 300","298"],
    locales: {
      "en": { title: "Bench Beasts", description: "Tap two beasts to reorder your lower team. Then fight." },
      "ja": { title: "交代モンスター", description: "下の仲間を二匹選んで入れ替え、出戦しよう。" },
      "ko": { title: "교대 몬스터", description: "아래 두 동물을 눌러 교체하고 싸워요." },
      "fr": { title: "La relève", description: "Touchez deux bêtes pour permuter votre équipe en bas. Combattez." },
      "de": { title: "Ersatzmonster", description: "Tippe zwei Tiere zum Tauschen in deinem unteren Team an. Kämpfe." },
      "es": { title: "Bestias de reserva", description: "Toca dos bestias de abajo para intercambiar antes de luchar." },
      "pt-BR": { title: "Feras reservas", description: "Toque em duas feras abaixo para trocar antes da luta." }
    }
  },
  {
    title: "翻页动画社",
    description: "摆一摆水獭的爪子，调一调每格时长。让它们击掌，或创作自己的循环短片。",
    path: "./games/flipbook-club/index.html",
    compositeScore: 93.5,
    category: "休闲",
    genres: ["手工创作"],
    color: "#fcf2df",
    cover: "./games/flipbook-club/cover.webp",
    searchAliases: ["噗通300","精选二十款","Boopland 300","299"],
    locales: {
      "en": { title: "Flipbook Club", description: "Pose the otters’ paws on each page. Play and high-five at the stars." },
      "ja": { title: "パラパラ工房", description: "各ページでラッコの手を動かし、再生して星でタッチ。" },
      "ko": { title: "플립북 교실", description: "각 장의 수달 발을 끌고 재생해 별에서 하이파이브해요." },
      "fr": { title: "Club du folioscope", description: "Posez les pattes à chaque page. Lancez et tapez ensemble sur les étoiles." },
      "de": { title: "Daumenkino", description: "Ziehe die Pfoten je Bild. Spiele ab und klatsche bei den Sternen ab." },
      "es": { title: "Cine de bolsillo", description: "Mueve las patas en cada página y reproduce para chocar en las estrellas." },
      "pt-BR": { title: "Clube de animação", description: "Mova as patas por quadro e toque para bater nas estrelas." }
    }
  },
  {
    title: "噗通大串门",
    description: "转管道、合小猫、拦住滑行邮差。再用双球推倒骨牌放下纸桥，集齐十二枚纪念邮票。",
    path: "./games/boop-parade/index.html",
    compositeScore: 93.8,
    category: "解谜",
    color: "#fcf2df",
    cover: "./games/boop-parade/cover.webp",
    searchAliases: ["噗通300","精选二十款","Boopland 300","300"],
    locales: {
      "en": { title: "Boopland Parade", description: "Tap arrows then go. Send both cats to the box above the mailbox." },
      "ja": { title: "ボープの大冒険", description: "矢印を回して出発。二匹をポストの上の同じ箱へ。" },
      "ko": { title: "부프 대모험", description: "화살표를 돌려 출발해요. 두 고양이를 우체통 위 한 상자로 보내요." },
      "fr": { title: "Parade de Boopland", description: "Tournez les flèches. Envoyez les chats au-dessus de la boîte aux lettres." },
      "de": { title: "Boopland-Parade", description: "Drehe Pfeile. Führe beide Katzen zur Kiste über dem Briefkasten." },
      "es": { title: "Desfile de Boopland", description: "Gira las flechas. Lleva los gatos a la caja encima del buzón." },
      "pt-BR": { title: "Desfile Boopland", description: "Gire as setas. Leve os gatos à caixa acima do correio." }
    }
  },
  // 噗通310 · 十款精选
  {
    title: "仓鼠鼓鼓腮",
    description: "把果子分进左右腮，嘴边相同就成对入仓。试试一口连消四对！",
    path: "./games/hamster-cheeks/index.html",
    compositeScore: 95.0,
    category: "益智",
    genres: ["消除", "收纳整理"],
    color: "#fcf1de",
    cover: "./games/hamster-cheeks/cover.webp",
    searchAliases: ["噗通310","新游第九辑","Boopland 310","301"],
    locales: {
      "en": { title: "Hamster Cheeks", description: "Tuck fruit into either cheek. Match pairs by the mouth and clear four in a single chain!" },
      "ja": { title: "ハムのほっぺ", description: "果物を左右のほっぺに振り分けよう。口元でペアを作って、一気に4連鎖！" },
      "ko": { title: "햄스터 볼주머니", description: "과일을 양쪽 볼에 나눠 넣어요. 입가에 같은 과일을 맞춰 한 번에 네 쌍을 없애 보세요!" },
      "fr": { title: "Joues de hamster", description: "Répartis les fruits entre les joues. Forme des paires près de la bouche et enchaîne quatre paires d’un coup !" },
      "de": { title: "Hamsterbacken", description: "Verteile das Obst auf beide Backen. Gleiche Früchte am Mund bilden Paare. Schaffst du vier auf einmal?" },
      "es": { title: "Mejillas de hámster", description: "Reparte las frutas entre las mejillas. Forma parejas junto a la boca y encadena cuatro de una vez." },
      "pt-BR": { title: "Bochechas de hamster", description: "Divida as frutas entre as bochechas. Forme pares na boca e faça um combo de quatro pares!" }
    }
  },
  {
    title: "章鱼倒着走",
    description: "一喷打破泡泡，小章鱼却往后滑两格。朝空处喷一发，正好退到墨果上！",
    path: "./games/ink-recoil/index.html",
    compositeScore: 95.0,
    category: "解谜",
    genres: ["推箱滑块"],
    color: "#fcf2df",
    cover: "./games/ink-recoil/cover.webp",
    searchAliases: ["噗通310","新游第九辑","Boopland 310","302"],
    locales: {
      "en": { title: "Octo Recoil", description: "Pop a bubble and slide back two squares. A shot into empty space might land you on an ink fruit!" },
      "ja": { title: "タコの逆走", description: "墨で泡を割ると、タコは反動で2マス後退。空撃ちを使って墨の実に着地しよう！" },
      "ko": { title: "뒤로 가는 문어", description: "먹물로 거품을 터뜨리면 문어가 두 칸 뒤로 밀려요. 빈 곳에 쏴서 먹물 열매 위에 멈춰 보세요!" },
      "fr": { title: "Poulpe à reculons", description: "Éclate une bulle et recule de deux cases. Un tir dans le vide peut te faire atterrir sur un fruit à encre !" },
      "de": { title: "Krake rückwärts", description: "Lass eine Blase platzen und rutsche zwei Felder zurück. Ein Schuss ins Leere bringt dich zur Tintenfrucht!" },
      "es": { title: "Pulpo en reversa", description: "Rompe una burbuja y retrocede dos casillas. ¡Un disparo al vacío puede llevarte a una fruta de tinta!" },
      "pt-BR": { title: "Polvo de ré", description: "Estoure uma bolha e recue duas casas. Um tiro no vazio pode levar você até uma fruta de tinta!" }
    }
  },
  {
    title: "月牙饼干铺",
    description: "用一只圆模叠着切，借旧洞烤出月牙和小星星。",
    path: "./games/crescent-biscuits/index.html",
    compositeScore: 95.0,
    category: "解谜",
    genres: ["美食制作"],
    color: "#fcf1de",
    cover: "./games/crescent-biscuits/cover.webp",
    searchAliases: ["噗通310","新游第九辑","Boopland 310","303"],
    locales: {
      "en": { title: "Crescent Biscuits", description: "Overlap cuts with one round cutter to bake little moons and stars." },
      "ja": { title: "三日月クッキー店", description: "丸い型を穴に重ねて、三日月や小さな星のクッキーを焼こう。" },
      "ko": { title: "초승달 과자점", description: "둥근 틀 하나로 구멍에 겹쳐 찍어서 초승달과 작은 별을 구워요." },
      "fr": { title: "Biscuits de lune", description: "Avec un seul moule rond, découpez des lunes et des étoiles en chevauchant les trous." },
      "de": { title: "Mondbäckerei", description: "Stich mit einer runden Form überlappende Kreise aus und backe Monde und Sterne." },
      "es": { title: "Galletas de luna", description: "Superpón los cortes de un solo molde redondo para hornear lunas y estrellas." },
      "pt-BR": { title: "Biscoitos da Lua", description: "Sobreponha os cortes de uma única forma redonda para assar luas e estrelas." }
    }
  },
  {
    title: "雪球还给你",
    description: "雪球进圈时点小熊或狐狸回击。破墙后，瞄准围巾抢两分，或打断双球保平安。",
    path: "./games/snowball-return/index.html",
    compositeScore: 95.0,
    category: "动作",
    genres: ["反应挑战"],
    color: "#fdf2df",
    cover: "./games/snowball-return/cover.webp",
    searchAliases: ["噗通310","新游第九辑","Boopland 310","304"],
    locales: {
      "en": { title: "Snowball Return", description: "Tap Bear or Fox as the ball enters the ring. Break a wall, then aim for a scarf for two points or stop a double." },
      "ja": { title: "雪玉がえし", description: "雪玉が輪に入ったらクマかキツネをタップ。壁を壊してマフラーで2点を狙う？ それとも連投を止める？" },
      "ko": { title: "눈덩이 반격", description: "눈덩이가 원에 들어오면 곰이나 여우를 눌러 반격하세요. 눈벽을 깨고 목도리를 맞혀 2점을 얻거나 연속 투구를 막아요." },
      "fr": { title: "Retour de neige", description: "Touche Ours ou Renard quand la boule entre dans le cercle. Brise un mur, puis vise une écharpe pour 2 points ou bloque le double." },
      "de": { title: "Schneeball zurück!", description: "Ball im Ring? Tippe auf Bär oder Fuchs. Durchbrich die Mauer, triff den Schal für zwei Punkte oder stoppe den Doppelwurf." },
      "es": { title: "¡Ahí va la bola!", description: "Toca al oso o al zorro cuando la bola entre en el aro. Rompe el muro y apunta a la bufanda por dos puntos o frena el tiro doble." },
      "pt-BR": { title: "Neve de volta", description: "Toque no urso ou na raposa quando a bola entrar no aro. Quebre o muro, acerte o cachecol para marcar dois pontos ou bloqueie a dupla." }
    }
  },
  {
    title: "小蜡烛走夜路",
    description: "绕几步变矮过门，再捡蜡长高，点亮所有夜灯。",
    path: "./games/candle-night/index.html",
    compositeScore: 95.0,
    category: "解谜",
    genres: ["连线铺路"],
    color: "#fcf2de",
    cover: "./games/candle-night/cover.webp",
    searchAliases: ["噗通310","新游第九辑","Boopland 310","305"],
    locales: {
      "en": { title: "Candlelit Walk", description: "Shrink with each step. Fit under gates, collect wax and light every lamp." },
      "ja": { title: "小さなろうそくの夜道", description: "一歩で縮むろうそく。低い門をくぐり、ろうを拾って全部ともそう。" },
      "ko": { title: "꼬마 양초의 밤길", description: "걸을수록 작아져요. 낮은 문을 지나 밀랍을 줍고 모든 등을 켜세요." },
      "fr": { title: "Bougie de nuit", description: "Chaque pas vous fait fondre. Passez les portes, ramassez la cire et allumez les lampes." },
      "de": { title: "Kleine Nachtkerze", description: "Jeder Schritt macht dich kleiner. Passiere Tore, sammle Wachs und zünde alle Lampen an." },
      "es": { title: "Velita nocturna", description: "Cada paso te encoge. Pasa bajo los arcos, recoge cera y enciende los faroles." },
      "pt-BR": { title: "Velinha da noite", description: "Encolha a cada passo. Passe pelos arcos, pegue cera e acenda os lampiões." }
    }
  },
  {
    title: "翻面三明治",
    description: "把整叠食材翻到邻格上，切开看看，每一层都和订单一样吗？",
    path: "./games/sandwich-flip/index.html",
    compositeScore: 95.0,
    category: "解谜",
    genres: ["美食制作"],
    color: "#fdf2df",
    cover: "./games/sandwich-flip/cover.webp",
    searchAliases: ["噗通310","新游第九辑","Boopland 310","306"],
    locales: {
      "en": { title: "Sandwich Flip", description: "Flip whole stacks onto neighboring ingredients. Slice the sandwich to see if every layer matches the order." },
      "ja": { title: "くるりんサンド", description: "食材をひと山ごと隣へひっくり返そう。切ってみると、注文どおりに重なっているかな？" },
      "ko": { title: "샌드위치 뒤집기", description: "재료를 통째로 뒤집어 이웃 칸에 쌓으세요. 잘라 보면 주문한 순서와 같을까요?" },
      "fr": { title: "Sandwich à la volée", description: "Retourne chaque pile sur une voisine. Coupe le sandwich pour vérifier chaque couche de la commande." },
      "de": { title: "Sandwich-Wende", description: "Kippe ganze Stapel auf benachbarte Zutaten. Schneide das Sandwich auf und prüfe, ob die Reihenfolge stimmt." },
      "es": { title: "Gira el sándwich", description: "Vuelca cada pila sobre la de al lado. Corta el sándwich y comprueba si cada capa coincide con el pedido." },
      "pt-BR": { title: "Vira o sanduíche", description: "Vire uma pilha inteira sobre a vizinha. Corte o sanduíche para conferir se cada camada combina com o pedido." }
    }
  },
  {
    title: "屋顶留一瓦",
    description: "每步横竖走一到三格，身后的瓦片随即掉落。给自己留条路，先把对方的小猫困住。",
    path: "./games/rooftop-paws/index.html",
    compositeScore: 95.0,
    category: "策略",
    genres: ["回合战术", "双人同屏", "棋类对弈"],
    color: "#fcf1de",
    cover: "./games/rooftop-paws/cover.webp",
    searchAliases: ["噗通310","新游第九辑","Boopland 310","307"],
    locales: {
      "en": { title: "Rooftop Paws", description: "Move one to three tiles in a straight line. The tiles behind you fall away. Trap the other cat before you run out of roof." },
      "ja": { title: "屋根の上の一手", description: "縦か横に1～3マス進むと、通った瓦が落ちます。自分の道を残して相手の猫を囲もう。" },
      "ko": { title: "지붕 위 한 수", description: "가로나 세로로 1~3칸 움직이면 지나온 기와가 떨어져요. 내 길을 남기고 상대 고양이를 가둬 보세요." },
      "fr": { title: "Chats sur le toit", description: "Avancez de 1 à 3 cases en ligne droite. Les tuiles tombent derrière vous. Gardez une issue et bloquez l’autre chat." },
      "de": { title: "Dachpfoten", description: "Zieh 1 bis 3 Felder geradeaus. Hinter dir fallen die Ziegel. Sperr die andere Katze ein und halte dir einen Weg frei." },
      "es": { title: "Gatos en el tejado", description: "Avanza de 1 a 3 casillas en línea recta. Las tejas caen a tu paso. Deja una salida para ti y acorrala al otro gato." },
      "pt-BR": { title: "Gatos no telhado", description: "Ande de 1 a 3 casas em linha reta. As telhas caem atrás de você. Garanta uma saída e encurrale o outro gato." }
    }
  },
  {
    title: "咔嚓搭桥",
    description: "拍下跃起的鱼背，留下纸影当台阶，帮小兔一步步过河。",
    path: "./games/shutter-bridge/index.html",
    compositeScore: 95.0,
    category: "解谜",
    genres: ["跳跃闪避"],
    color: "#fcf1de",
    cover: "./games/shutter-bridge/cover.webp",
    searchAliases: ["噗通310","新游第九辑","Boopland 310","308"],
    locales: {
      "en": { title: "Snap a Bridge", description: "Photograph leaping fish to leave paper steps for Bunny to cross the river." },
      "ja": { title: "パシャッと橋づくり", description: "跳ねる魚を撮影して、背中の高さに残る紙の足場でウサギを向こう岸へ。" },
      "ko": { title: "찰칵 다리 놓기", description: "뛰어오른 물고기를 찍어 등 높이에 종이 발판을 놓고 토끼가 강을 건너도록 도와주세요." },
      "fr": { title: "Un pont en photo", description: "Photographiez les poissons en plein saut pour créer un pont de papier et aider le lapin à traverser." },
      "de": { title: "Klick zur Brücke", description: "Fotografiere springende Fische. Auf den Papierstufen hüpft der Hase ans andere Ufer." },
      "es": { title: "Puente de fotos", description: "Fotografía a los peces que saltan para crear peldaños de papel y ayudar al conejo a cruzar el río." },
      "pt-BR": { title: "Ponte de fotos", description: "Fotografe os peixes no ar e crie degraus de papel para o coelho atravessar o rio." }
    }
  },
  {
    title: "河豚过圈",
    description: "按住让河豚鼓起上浮，提前松手，借着冲劲钻过窄环。",
    path: "./games/puffer-hoops/index.html",
    compositeScore: 95.0,
    category: "动作",
    genres: ["跳跃闪避", "反应挑战"],
    color: "#fdf2df",
    cover: "./games/puffer-hoops/cover.webp",
    searchAliases: ["噗通310","新游第九辑","Boopland 310","309"],
    locales: {
      "en": { title: "Puffer Hoops", description: "Hold to puff up and rise. Let go early to glide through tight hoops." },
      "ja": { title: "ふぐの輪くぐり", description: "長押しでふくらんで上昇。狭い輪の前で早めに離し、勢いでくぐろう。" },
      "ko": { title: "복어 링 통과", description: "길게 눌러 부풀어 오르고, 좁은 링 앞에서 미리 놓아 미끄러지듯 통과하세요." },
      "fr": { title: "Poisson-globe", description: "Maintenez pour gonfler et monter. Relâchez tôt pour glisser dans les anneaux étroits." },
      "de": { title: "Kugelfisch", description: "Halte gedrückt, um aufzusteigen. Lass früh los, um durch enge Ringe zu gleiten." },
      "es": { title: "Pez globo", description: "Mantén pulsado para inflarte y subir. Suelta antes para pasar por los aros estrechos." },
      "pt-BR": { title: "Baiacu", description: "Segure para inflar e subir. Solte antes para deslizar pelos aros estreitos." }
    }
  },
  {
    title: "开罐啦！",
    description: "点开罐头，让横竖恰好一只醒猫看见。吃饱的猫趴下了，谁的视线又被挡住了？",
    path: "./games/cats-dinner/index.html",
    compositeScore: 95.0,
    category: "解谜",
    color: "#fdf3e2",
    cover: "./games/cats-dinner/cover.webp",
    searchAliases: ["噗通310","新游第九辑","Boopland 310","310"],
    locales: {
      "en": { title: "Dinner Time!", description: "Open a tin that just one awake cat can see in its row or column. A full cat curls up and blocks the view." },
      "ja": { title: "缶を開けよう！", description: "縦横に起きている猫が1匹だけ見える缶を開けよう。満腹の猫はそこで眠り、ほかの猫の視線を遮るよ。" },
      "ko": { title: "캔을 따자!", description: "가로세로로 깨어 있는 고양이 한 마리만 볼 수 있는 캔을 열어요. 배부른 고양이는 그 자리에서 잠들어 시야를 가려요." },
      "fr": { title: "À table !", description: "Ouvre une boîte qu’un seul chat éveillé voit dans sa ligne ou sa colonne. Une fois repu, il s’endort et bloque la vue." },
      "de": { title: "Futterzeit!", description: "Öffne eine Dose, die nur eine wache Katze in ihrer Zeile oder Spalte sieht. Satt schläft sie dort ein und versperrt die Sicht." },
      "es": { title: "¡A comer!", description: "Abre una lata que solo vea un gato despierto en su fila o columna. Cuando termina, se duerme allí y tapa la vista." },
      "pt-BR": { title: "Hora do rango!", description: "Abra uma lata que só um gato acordado veja na linha ou na coluna. De barriga cheia, ele dorme ali e bloqueia a visão." }
    }
  },
  // 噗通320 · 十款精选
  {
    title: "猫咪伸懒腰",
    description: "点点小猫，顺着箭头伸懒腰。谁先伸、谁后伸，才能刚好铺满整张床？",
    path: "./games/cat-stretch/index.html",
    compositeScore: 92.0,
    category: "益智",
    genres: ["推箱滑块"],
    color: "#fbf2df",
    cover: "./games/cat-stretch/cover.webp",
    searchAliases: ["噗通320","新游第十辑","Boopland 320","311"],
    locales: {
      "en": { title: "Kitty Stretch", description: "Tap each cat to stretch along its arrow. Who goes first so everyone fits snugly on the bed?" },
      "ja": { title: "ねこのびのび", description: "猫をタップすると矢印の方へのび〜っ。どの順番ならベッドがぴったり埋まるかな？" },
      "ko": { title: "고양이 기지개", description: "고양이를 톡 누르면 화살표를 따라 쭉 늘어나요. 어떤 순서로 눌러야 침대가 빈틈없이 찰까요?" },
      "fr": { title: "Chats qui s’étirent", description: "Touchez les chats pour les étirer dans le sens des flèches. Dans quel ordre rempliront-ils tout le lit ?" },
      "de": { title: "Katzenstrecken", description: "Tippe die Katzen an, damit sie sich in Pfeilrichtung strecken. In welcher Reihenfolge füllen sie das ganze Bett?" },
      "es": { title: "Gatos de siesta", description: "Toca cada gato para que se estire siguiendo su flecha. ¿En qué orden ocuparán toda la cama?" },
      "pt-BR": { title: "Gatos se espreguiçam", description: "Toque nos gatos para que se estiquem na direção das setas. Em que ordem eles vão ocupar a cama toda?" }
    }
  },
  {
    title: "地鼠借锤子",
    description: "顶起核桃引来木锤，红圈一锁就钻进邻洞，张嘴接住弹出的果仁。",
    path: "./games/mole-mallet/index.html",
    compositeScore: 88.8,
    category: "动作",
    genres: ["跳跃闪避", "反应挑战"],
    color: "#fdf2df",
    cover: "./games/mole-mallet/cover.webp",
    searchAliases: ["噗通320","新游第十辑","Boopland 320","312"],
    locales: {
      "en": { title: "Mole & Mallet", description: "Lift a walnut to lure the mallet. When the ring turns red, hop to the next hole and catch the kernel." },
      "ja": { title: "モグラと木づち", description: "クルミを持ち上げて木づちを誘おう。輪が赤くなったら隣の穴へ移り、飛んでくる実をパクリ！" },
      "ko": { title: "두더지와 망치", description: "호두를 머리에 이고 망치를 유인하세요. 빨간 원이 뜨면 옆 굴로 옮겨 날아오는 알맹이를 받아먹어요." },
      "fr": { title: "Taupe et maillet", description: "Soulève une noix pour attirer le maillet. Au cercle rouge, file dans le trou voisin et attrape le cerneau au vol." },
      "de": { title: "Maulwurf & Hammer", description: "Locke den Hammer mit einer Walnuss an. Wird der Ring rot, husche ins Nachbarloch und schnapp dir den Kern." },
      "es": { title: "Topo y mazo", description: "Alza una nuez para atraer al mazo. Cuando el aro se ponga rojo, salta al hoyo vecino y atrapa la nuez al vuelo." },
      "pt-BR": { title: "Toupeira e martelo", description: "Erga uma noz para atrair o martelo. Quando o aro ficar vermelho, pule para a toca ao lado e pegue a noz no ar." }
    }
  },
  {
    title: "糖豆挤挤消",
    description: "从左塞糖，右边挤出的就是下一颗。算准落点，让糖豆连着消！",
    path: "./games/candy-shove/index.html",
    compositeScore: 93.8,
    category: "益智",
    genres: ["消除"],
    color: "#fdf2df",
    cover: "./games/candy-shove/cover.webp",
    searchAliases: ["噗通320","新游第十辑","Boopland 320","313"],
    locales: {
      "en": { title: "Candy Shove", description: "Push a candy in from the left and catch the one on the right. Line up three and watch the next match fall into place." },
      "ja": { title: "ぎゅっとゼリー", description: "左から１個、右から出たら次の一手。３つそろえて落下連鎖をねらおう！" },
      "ko": { title: "젤리 밀기", description: "왼쪽에서 밀고 오른쪽으로 나온 젤리를 다음에 써요. 셋을 맞춰 연쇄를 노려요!" },
      "fr": { title: "Bonbons en ligne", description: "Pousse un bonbon à gauche, puis joue celui qui sort à droite. Aligne trois bonbons et déclenche une cascade !" },
      "de": { title: "Bonbonschub", description: "Schieb links ein Bonbon hinein und spiel danach das rechte. Bilde Dreierreihen und löse Ketten aus!" },
      "es": { title: "Empuja dulces", description: "Mete un dulce por la izquierda y juega el que salga por la derecha. ¡Alinea tres y encadena jugadas!" },
      "pt-BR": { title: "Empurra-doces", description: "Empurre um doce pela esquerda e jogue o que sair à direita. Alinhe três e faça combos!" }
    }
  },
  {
    title: "水豚弹上天",
    description: "选个搭档跳上跷跷板，把水豚弹过彩杆。下一棒，轮到刚跳下来的它飞了！",
    path: "./games/capy-launch/index.html",
    compositeScore: 89.5,
    category: "休闲",
    genres: ["瞄准弹射", "反应挑战"],
    color: "#fcf2dd",
    cover: "./games/capy-launch/cover.webp",
    searchAliases: ["噗通320","新游第十辑","Boopland 320","314"],
    locales: {
      "en": { title: "Capy Launch", description: "Pick a jumper to launch Capy over the bar. Whoever lands on the seesaw flies next!" },
      "ja": { title: "カピバラジャンプ", description: "仲間を選んでシーソーでカピバラを飛ばし、バーを越えよう。次に飛ぶのは着地した子だよ！" },
      "ko": { title: "카피바라 점프", description: "시소에 뛰어내릴 친구를 골라 카피바라를 봉 너머로 날려요. 이번에 뛰어내린 친구가 다음에 날아가요!" },
      "fr": { title: "Capy en vol", description: "Choisis qui saute sur la bascule pour propulser Capy au-dessus de la barre. Au tour suivant, celui qui a sauté s’envole !" },
      "de": { title: "Capy hebt ab", description: "Wer springt auf die Wippe und katapultiert Capy über die Latte? Wer gerade gelandet ist, fliegt als Nächstes!" },
      "es": { title: "Capibara al vuelo", description: "Elige quién salta en el balancín para lanzar al capibara por encima de la barra. ¡Quien aterriza en la tabla vuela después!" },
      "pt-BR": { title: "Voa, capivara!", description: "Escolha quem pula na gangorra para lançar a capivara por cima da barra. Quem acabou de pular é o próximo a voar!" }
    }
  },
  {
    title: "抽木搭桥",
    description: "抽出塔里的木条铺向小旗，别让兔子脚下的塔歪了。",
    path: "./games/timber-crossing/index.html",
    compositeScore: 93.0,
    category: "解谜",
    genres: ["物理机关"],
    color: "#fcf1de",
    cover: "./games/timber-crossing/cover.webp",
    searchAliases: ["噗通320","新游第十辑","Boopland 320","315"],
    locales: {
      "en": { title: "Timber Crossing", description: "Pull timbers from the tower to build a bridge. Keep the rabbit steady on top!" },
      "ja": { title: "木抜き橋づくり", description: "塔から木を抜いて旗まで橋を架けよう。ウサギの足元を崩さないように！" },
      "ko": { title: "나무 뽑아 다리 놓기", description: "탑에서 나무를 뽑아 깃발까지 다리를 놓아요. 토끼가 서 있는 탑의 균형을 지켜 주세요." },
      "fr": { title: "Le pont du lapin", description: "Retire des poutres pour bâtir un pont vers le drapeau sans faire tomber la tour du lapin." },
      "de": { title: "Hasenbrücke", description: "Zieh Balken aus dem Turm und bau eine Brücke zur Fahne. Halte den Turm unter dem Häschen im Gleichgewicht." },
      "es": { title: "Puente de madera", description: "Saca vigas para construir un puente hasta la bandera sin derribar la torre del conejo." },
      "pt-BR": { title: "Ponte do coelho", description: "Tire vigas da torre para montar uma ponte até a bandeira sem deixar o coelho cair." }
    }
  },
  {
    title: "老鹰抓小鸡",
    description: "拖着白母鸡回身拦住三扑，或换当老鹰，沿着脚印预判队尾。",
    path: "./games/eagle-chicks/index.html",
    compositeScore: 90.0,
    category: "动作",
    genres: ["反应挑战"],
    color: "#fdf2df",
    cover: "./games/eagle-chicks/cover.webp",
    searchAliases: ["噗通320","新游第十辑","Boopland 320","316"],
    locales: {
      "en": { title: "Eagle & Chicks", description: "Turn the hen back to block three dives, or be the eagle and predict where the last chick will go." },
      "ja": { title: "ワシとひよこ", description: "親鳥を動かして3回守ろう。ワシになったら足跡を見て最後尾の動きを先読み！" },
      "ko": { title: "독수리와 병아리", description: "암탉을 끌어 세 번 막아 보세요. 독수리가 되면 발자국을 보고 마지막 병아리의 길을 예측해요." },
      "fr": { title: "Aigle et poussins", description: "Ramenez la poule pour bloquer trois piqués, ou jouez l’aigle et anticipez la course du dernier poussin." },
      "de": { title: "Adler und Küken", description: "Dreh mit der Henne um und wehre drei Angriffe ab. Als Adler musst du den Weg des letzten Kükens vorausahnen." },
      "es": { title: "Águila y pollitos", description: "Haz que la gallina vuelva para bloquear tres picados o juega como águila y anticipa el rumbo del último pollito." },
      "pt-BR": { title: "Águia e pintinhos", description: "Faça a galinha voltar para bloquear três ataques ou jogue como águia e preveja o caminho do último pintinho." }
    }
  },
  {
    title: "绕线开花",
    description: "在木板上绕过 47 枚钉子，调针距、叠彩线。照着花样绕一圈，或收藏自己的小挂画。",
    path: "./games/thread-bloom/index.html",
    compositeScore: 92.5,
    category: "休闲",
    genres: ["手工创作"],
    color: "#fdf2df",
    cover: "./games/thread-bloom/cover.webp",
    searchAliases: ["噗通320","新游第十辑","Boopland 320","317"],
    locales: {
      "en": { title: "Thread Bloom", description: "Wind thread around 47 pins. Change the spacing, layer colors and follow a pattern or save a flower of your own." },
      "ja": { title: "糸の花", description: "47本の釘に糸をかけて花を咲かせよう。間隔を変えて色を重ね、お手本や自分だけの図案を楽しもう。" },
      "ko": { title: "실꽃 공방", description: "핀 47개에 실을 감아 꽃을 피워요. 간격을 바꾸고 색을 겹쳐 무늬를 따라 만들거나 나만의 작품을 간직해요." },
      "fr": { title: "Fleurs de fil", description: "Tendez un fil entre 47 clous. Variez le pas et les couleurs pour reproduire un motif ou créer votre propre fleur." },
      "de": { title: "Fadenblüte", description: "Wickle bunte Fäden um 47 Nägel. Verändere den Abstand, folge einer Vorlage oder gestalte deine eigene Blüte." },
      "es": { title: "Flores de hilo", description: "Rodea 47 clavos con hilo. Cambia el salto y combina colores para seguir un patrón o crear tu propia flor." },
      "pt-BR": { title: "Flores de linha", description: "Passe o fio por 47 pinos. Ajuste o salto e sobreponha cores para seguir um modelo ou criar sua própria flor." }
    }
  },
  {
    title: "弹珠变身赛",
    description: "按住变铁球撞开木门，松手变木球漂过水面。瞄准水底的金箭头，抄近路超车！",
    path: "./games/marble-shift/index.html",
    compositeScore: 93.8,
    category: "动作",
    genres: ["驾驶竞速", "跳跃闪避"],
    color: "#fcf2df",
    cover: "./games/marble-shift/cover.webp",
    searchAliases: ["噗通320","新游第十辑","Boopland 320","318"],
    locales: {
      "en": { title: "Marble Shift", description: "Hold to smash gates as iron, release to float as wood. Dive for gold arrows to overtake your rival!" },
      "ja": { title: "変身ビー玉レース", description: "長押しで鉄になって扉を壊し、離すと木になって浮かぶ。水底の金色の矢印で追い抜こう！" },
      "ko": { title: "변신 구슬 레이스", description: "꾹 누르면 쇠구슬로 문을 깨고, 떼면 나무 구슬로 물에 떠요. 물속 금빛 화살표를 타고 앞질러요!" },
      "fr": { title: "Billes en course", description: "Maintiens pour briser les portes avec une bille de fer. Relâche pour flotter en bois. Plonge vers les flèches dorées pour doubler ton rival !" },
      "de": { title: "Kugelrennen", description: "Halte gedrückt, um als Eisenkugel Tore zu durchbrechen. Lass los, um auf dem Wasser zu rollen. Tauche zu den goldenen Pfeilen und überhole Grün!" },
      "es": { title: "Carrera de canicas", description: "Mantén pulsado para romper puertas con la canica de hierro y suelta para flotar con la de madera. ¡Busca las flechas doradas bajo el agua!" },
      "pt-BR": { title: "Corrida de bolinhas", description: "Segure para quebrar portões com a bolinha de ferro e solte para flutuar com a de madeira. Mergulhe atrás das setas douradas e ultrapasse o rival!" }
    }
  },
  {
    title: "纸片相扑",
    description: "敲桌让纸人向前跳。等双脚站稳，趁对手摇晃把它顶出圈！",
    path: "./games/paper-sumo/index.html",
    compositeScore: 87.8,
    category: "动作",
    genres: ["双人同屏", "体育运动", "反应挑战"],
    color: "#fcf2dc",
    cover: "./games/paper-sumo/cover.webp",
    searchAliases: ["噗通320","新游第十辑","Boopland 320","319"],
    locales: {
      "en": { title: "Paper Sumo", description: "Tap the table to hop. Find your footing, then push your rival out while they wobble!" },
      "ja": { title: "紙ずもう", description: "台をたたくと紙の力士が跳ねる。両足で踏ん張り、相手がぐらついた隙に押し出そう！" },
      "ko": { title: "종이 스모", description: "탁자를 두드려 종이 씨름꾼을 뛰게 하세요. 두 발로 버티다 상대가 흔들리면 원 밖으로 밀어내세요!" },
      "fr": { title: "Sumo de papier", description: "Tape sur la table pour sauter. Reprends ton équilibre et pousse ton rival hors du cercle quand il vacille !" },
      "de": { title: "Papier-Sumo", description: "Tippe auf den Tisch, um zu hüpfen. Steh fest und schieb deinen Gegner aus dem Ring, wenn er wankt!" },
      "es": { title: "Sumo de papel", description: "Toca la mesa para saltar. Recupera el equilibrio y saca del círculo a tu rival cuando se tambalee." },
      "pt-BR": { title: "Sumô de papel", description: "Bata na mesa para saltar. Firme os pés e empurre o rival para fora do círculo quando ele balançar!" }
    }
  },
  {
    title: "肥皂溜冰场",
    description: "泥点能让肥皂刹车，却只能用一次。洗净瓷砖，滑回绿皂盒。",
    path: "./games/soap-slide/index.html",
    compositeScore: 92.5,
    category: "解谜",
    genres: ["推箱滑块"],
    color: "#faf2df",
    cover: "./games/soap-slide/cover.webp",
    searchAliases: ["噗通320","新游第十辑","Boopland 320","320"],
    locales: {
      "en": { title: "Soap Slide", description: "Each muddy spot stops the soap just once. Wipe the tiles clean and glide back to the green dish." },
      "ja": { title: "せっけんスケート", description: "泥の上で止まれるのは一度だけ。タイルをきれいにして、緑のケースに戻ろう。" },
      "ko": { title: "비누 스케이트장", description: "얼룩은 딱 한 번만 비누를 멈춰 줘요. 타일을 깨끗이 닦고 초록색 비누 받침으로 돌아가세요." },
      "fr": { title: "Savon en piste", description: "Chaque tache ne freine le savon qu’une fois. Nettoie le carrelage et rejoins le porte-savon vert." },
      "de": { title: "Seifenflitzer", description: "Jeder Fleck bremst die Seife nur einmal. Wisch alle Fliesen sauber und rutsch zurück in die grüne Schale." },
      "es": { title: "Jabón sobre hielo", description: "Cada mancha frena el jabón una sola vez. Limpia los azulejos y vuelve a la jabonera verde." },
      "pt-BR": { title: "Sabonete no gelo", description: "Cada mancha só para o sabonete uma vez. Limpe o piso e volte à saboneteira verde." }
    }
  },
  // 噗通330 · 十款精选
  {
    title: "小猫借把伞",
    description: "挪一挪伞，护住小猫，把雨滴沿着伞尖送进花盆，一滴不多，一滴不少。",
    path: "./games/kitten-umbrella/index.html",
    compositeScore: 90.8,
    category: "解谜",
    genres: ["物理机关"],
    color: "#fdf2df",
    cover: "./games/kitten-umbrella/cover.webp",
    searchAliases: ["噗通330","新游第十一辑","Boopland 330","321"],
    locales: {
      "en": { title: "Kitten Umbrellas", description: "Tilt the umbrellas to keep the kittens dry and give every flower just enough rain." },
      "ja": { title: "子猫に傘を", description: "傘を動かして子猫を守り、花にぴったりの数の雨粒を届けよう。" },
      "ko": { title: "고양이와 우산", description: "우산을 기울여 고양이를 지키고 꽃마다 필요한 만큼 빗물을 보내 주세요." },
      "fr": { title: "Chatons sous la pluie", description: "Incline les parapluies pour abriter les chatons et donner à chaque fleur juste assez de pluie." },
      "de": { title: "Kätzchen im Regen", description: "Kippe die Schirme, halte die Kätzchen trocken und gib jeder Blume genau genug Regen." },
      "es": { title: "Gatitos bajo la lluvia", description: "Inclina los paraguas para proteger a los gatitos y dar a cada flor las gotas que necesita." },
      "pt-BR": { title: "Gatinhos na chuva", description: "Incline os guarda-chuvas para proteger os gatinhos e dar a cada flor a quantidade certa de chuva." }
    }
  },
  {
    title: "抓石子儿",
    description: "抛起白石，趁它在空中抓够彩石。等它落进绿带，稳稳接住！",
    path: "./games/five-pebbles/index.html",
    compositeScore: 90.0,
    category: "动作",
    genres: ["反应挑战", "双人同屏"],
    color: "#fdf2df",
    cover: "./games/five-pebbles/cover.webp",
    searchAliases: ["噗通330","新游第十一辑","Boopland 330","322"],
    locales: {
      "en": { title: "Pebble Toss", description: "Toss the white pebble, scoop up the right number of stones, then catch it on the way down." },
      "ja": { title: "石拾い", description: "白い石を投げて、空中にある間に色石を拾おう。緑の帯に落ちてきたらキャッチ！" },
      "ko": { title: "공기놀이", description: "흰 돌을 던지고 정해진 수만큼 색돌을 주워요. 흰 돌이 초록 띠로 떨어지면 받으세요!" },
      "fr": { title: "Les osselets", description: "Lance le galet blanc, ramasse le bon nombre de galets colorés et rattrape le blanc au vol." },
      "de": { title: "Steinchenspiel", description: "Wirf den weißen Stein hoch, sammle die richtige Zahl bunter Steine und fang den weißen wieder auf." },
      "es": { title: "Piedritas", description: "Lanza la piedra blanca, recoge la cantidad indicada de piedras de color y atrapa la blanca al caer." },
      "pt-BR": { title: "Cinco Marias", description: "Jogue a pedra branca para o alto, pegue a quantidade certa de pedras coloridas e apanhe a branca na descida." }
    }
  },
  {
    title: "狐狸换洞啦",
    description: "每次查空，狐狸就跳到相邻的洞。算好查洞顺序，堵住所有逃跑路线！",
    path: "./games/fox-burrows/index.html",
    compositeScore: 93.0,
    category: "解谜",
    genres: ["侦探推理"],
    color: "#fdeed8",
    cover: "./games/fox-burrows/cover.webp",
    searchAliases: ["噗通330","新游第十一辑","Boopland 330","323"],
    locales: {
      "en": { title: "Fox on the Move", description: "Each miss sends the fox to a neighboring burrow. Can you block every escape?" },
      "ja": { title: "キツネの穴めぐり", description: "外すたびにキツネは隣の穴へ。調べる順番を考えて、逃げ道を全部ふさごう！" },
      "ko": { title: "여우가 굴을 옮겨요", description: "놓칠 때마다 여우는 이웃 굴로 옮겨 가요. 굴을 살필 순서를 정해 모든 도주로를 막아 보세요!" },
      "fr": { title: "Renard en cavale", description: "À chaque échec, le renard gagne un terrier voisin. Dans quel ordre les fouiller pour le coincer ?" },
      "de": { title: "Fuchs auf der Flucht", description: "Bei jedem Fehlgriff huscht der Fuchs zum Nachbarbau. In welcher Reihenfolge sperrst du alle Fluchtwege?" },
      "es": { title: "Zorro a la fuga", description: "Cada vez que fallas, el zorro salta a una madriguera vecina. Encuentra el orden que le cierre todas las salidas." },
      "pt-BR": { title: "Raposa em fuga", description: "A cada erro, a raposa pula para uma toca vizinha. Descubra a ordem certa para fechar todas as saídas." }
    }
  },
  {
    title: "蚕宝啃树叶",
    description: "咬断绿叶，让黄叶掉下来喂蚕宝，给瓢虫留条路。",
    path: "./games/silkworm-leaf/index.html",
    compositeScore: 90.8,
    category: "益智",
    genres: ["物理机关"],
    color: "#fbf0dd",
    cover: "./games/silkworm-leaf/cover.webp",
    searchAliases: ["噗通330","新游第十一辑","Boopland 330","324"],
    locales: {
      "en": { title: "Silkworm Snacks", description: "Nibble the green patches to drop the yellow ones. Keep the ladybugs on the leaf!" },
      "ja": { title: "かいこのごはん", description: "緑をかじって黄色い葉を落とそう。てんとう虫は落とさないでね。" },
      "ko": { title: "누에의 잎사귀", description: "초록 잎을 갉아 노란 잎을 떨어뜨려요. 무당벌레는 지켜 주세요!" },
      "fr": { title: "Le ver à soie", description: "Croque le vert pour faire tomber le jaune sans faire tomber les coccinelles." },
      "de": { title: "Seidenraupe", description: "Knabbere am Grün, bis Gelb fällt. Lass die Käfer auf dem Blatt!" },
      "es": { title: "Gusanito de seda", description: "Muerde lo verde para que caiga lo amarillo sin que se caigan las mariquitas." },
      "pt-BR": { title: "Bichinho-da-seda", description: "Morda o verde para derrubar o amarelo sem deixar as joaninhas caírem." }
    }
  },
  {
    title: "粉笔跳房子",
    description: "投出沙包，单脚双脚跳过粉笔格，折返捡包，和同桌比比谁更快。",
    path: "./games/chalk-hopscotch/index.html",
    compositeScore: 87.0,
    category: "动作",
    genres: ["双人同屏", "体育运动", "反应挑战"],
    color: "#fdf0de",
    cover: "./games/chalk-hopscotch/cover.webp",
    searchAliases: ["噗通330","新游第十一辑","Boopland 330","325"],
    locales: {
      "en": { title: "Chalk Hopscotch", description: "Toss a beanbag, hop up the chalk squares and pick it up on the way back. Race a friend!" },
      "ja": { title: "チョークけんけんぱ", description: "お手玉を投げ、けんけんぱで折り返そう。帰りに拾って友達とタイム勝負！" },
      "ko": { title: "분필 사방치기", description: "모래주머니를 던지고 분필 칸을 뛰어가세요. 돌아오는 길에 주워서 친구와 기록을 겨뤄요!" },
      "fr": { title: "Marelle à la craie", description: "Lance ton sac, saute de case en case et ramasse-le au retour. Défie un ami au chrono !" },
      "de": { title: "Hüpfkästchen", description: "Wirf das Säckchen, hüpf die Kästchen ab und sammle es auf dem Rückweg ein. Wer ist schneller?" },
      "es": { title: "Rayuela de tiza", description: "Lanza el saquito, salta por las casillas y recógelo al volver. ¡Compite con un amigo!" },
      "pt-BR": { title: "Amarelinha de giz", description: "Jogue o saquinho, pule pelas casas e pegue o saquinho na volta. Quem chega primeiro?" }
    }
  },
  {
    title: "冰淇淋别倒！",
    description: "拖动甜筒，让摇晃的塔顶接住冰淇淋。稳住一秒，添上樱桃！",
    path: "./games/wobble-cone/index.html",
    compositeScore: 90.0,
    category: "动作",
    genres: ["反应挑战"],
    color: "#fdf2df",
    cover: "./games/wobble-cone/cover.webp",
    searchAliases: ["噗通330","新游第十一辑","Boopland 330","326"],
    locales: {
      "en": { title: "Wobble Cone!", description: "Slide the cone to catch scoops on the wobbling stack. Hold it steady for a cherry!" },
      "ja": { title: "ぐらぐらアイス！", description: "コーンを動かして、揺れるアイスの上にもう一つ。1秒止めたらチェリーをのせよう！" },
      "ko": { title: "아이스크림 지키기", description: "콘을 움직여 흔들리는 아이스크림 위로 한 스쿱씩 받아요. 1초간 균형을 잡으면 체리가 올라가요!" },
      "fr": { title: "Cornet en équilibre", description: "Glisse le cornet sous les boules et garde l’équilibre une seconde pour la cerise !" },
      "de": { title: "Wackeleis!", description: "Fang die Kugeln auf dem wackelnden Eisturm. Halte ihn für die Kirsche eine Sekunde still!" },
      "es": { title: "¡Que no se caiga!", description: "Mueve el cono para atrapar las bolas de helado. ¡Mantén el equilibrio un segundo para poner la guinda!" },
      "pt-BR": { title: "Segura o sorvete!", description: "Mova a casquinha para pegar as bolas de sorvete. Equilibre tudo por um segundo para ganhar a cereja!" }
    }
  },
  {
    title: "横竖抢松果",
    description: "你横着拿一堆，松鼠就得从同一列拿。谁能把更多松果带回家？",
    path: "./games/acorn-duel/index.html",
    compositeScore: 94.3,
    category: "策略",
    genres: ["双人同屏", "回合战术"],
    color: "#fdf1de",
    cover: "./games/acorn-duel/cover.webp",
    searchAliases: ["噗通330","新游第十一辑","Boopland 330","327"],
    locales: {
      "en": { title: "Acorn Duel", description: "Pick a pile in your row to set the squirrel’s column. Can you collect more acorns?" },
      "ja": { title: "どんぐり争奪戦", description: "横から一山取ると、リスはその列から取るよ。どんぐりを多く集めた方が勝ち！" },
      "ko": { title: "도토리 대결", description: "한 줄에서 한 더미를 고르면 다람쥐는 같은 세로줄에서 골라요. 도토리를 더 많이 모아 보세요." },
      "fr": { title: "Duel d’écureuils", description: "Choisis un tas sur ta ligne pour imposer une colonne à l’écureuil. Qui ramassera le plus de glands ?" },
      "de": { title: "Eichelduell", description: "Du wählst einen Haufen in deiner Reihe, das Hörnchen in derselben Spalte. Wer sammelt mehr Eicheln?" },
      "es": { title: "Duelo de bellotas", description: "Elige un montón de tu fila. La ardilla tendrá que jugar en esa columna. ¿Quién reunirá más bellotas?" },
      "pt-BR": { title: "Duelo de bolotas", description: "Escolha uma pilha na sua linha. O esquilo joga na mesma coluna. Quem vai juntar mais bolotas?" }
    }
  },
  {
    title: "猫鼠翻翻棋",
    description: "猫直走扑鼠，鼠斜跳拿奶酪，每走一步就翻面。",
    path: "./games/cat-mouse-flip/index.html",
    compositeScore: 94.3,
    category: "棋牌",
    genres: ["棋类对弈", "双人同屏", "回合战术"],
    color: "#fef5e6",
    cover: "./games/cat-mouse-flip/cover.webp",
    searchAliases: ["噗通330","新游第十一辑","Boopland 330","328"],
    locales: {
      "en": { title: "Cat & Mouse Flip", description: "Cats catch mice. Mice hop diagonally for cheese. Each move flips your piece." },
      "ja": { title: "ねことねずみ将棋", description: "猫でねずみを取り、ねずみで斜めにチーズを狙おう。動くたびに駒が裏返るよ。" },
      "ko": { title: "고양이와 쥐 뒤집기", description: "고양이는 쥐를 잡고 쥐는 대각선으로 치즈를 노려요. 움직일 때마다 말이 뒤집혀요." },
      "fr": { title: "Chat et souris", description: "Le chat chasse les souris, la souris vise le fromage. À chaque coup, le pion se retourne." },
      "de": { title: "Katz und Maus", description: "Katzen fangen Mäuse, Mäuse holen den Käse. Nach jedem Zug dreht sich der Stein um." },
      "es": { title: "Gato y ratón", description: "El gato atrapa ratones y el ratón busca el queso. La ficha se da la vuelta con cada jugada." },
      "pt-BR": { title: "Gato e rato", description: "O gato pega ratos e o rato busca o queijo. A peça vira a cada jogada." }
    }
  },
  {
    title: "果冻黏黏碰",
    description: "滑一下，全体挪一格。借石头挡一挡，让同色果冻黏成一团。",
    path: "./games/jelly-cling/index.html",
    compositeScore: 92.0,
    category: "益智",
    genres: ["推箱滑块", "消除"],
    color: "#fcf1de",
    cover: "./games/jelly-cling/cover.webp",
    searchAliases: ["噗通330","新游第十一辑","Boopland 330","329"],
    locales: {
      "en": { title: "Jelly Pals", description: "Swipe to move all the jellies one square. Use rocks to bring each color together." },
      "ja": { title: "ぺたぺたゼリー", description: "スワイプでみんな一マス移動。石を使って同じ色のゼリーをくっつけよう。" },
      "ko": { title: "찰싹 젤리", description: "한 번 밀면 모두 한 칸씩 움직여요. 돌을 이용해 같은 색 젤리를 모아 보세요." },
      "fr": { title: "Gelées complices", description: "Fais glisser toutes les gelées d’une case. Aide-toi des rochers pour réunir chaque couleur." },
      "de": { title: "Geleefreunde", description: "Wische, um alle Gelees ein Feld zu bewegen. Nutze die Steine und verbinde gleiche Farben." },
      "es": { title: "Gelatinas amigas", description: "Desliza todas las gelatinas una casilla. Usa las rocas para juntar las del mismo color." },
      "pt-BR": { title: "Gelatinas amigas", description: "Deslize todas as gelatinas uma casa. Use as pedras para juntar as da mesma cor." }
    }
  },
  {
    title: "水上拓画铺",
    description: "在水上滴墨，梳开层层色环，把喜欢的花纹印成书签。",
    path: "./games/water-marbling/index.html",
    compositeScore: 92.5,
    category: "休闲",
    genres: ["手工创作", "解压"],
    color: "#fdefdb",
    cover: "./games/water-marbling/cover.webp",
    searchAliases: ["噗通330","新游第十一辑","Boopland 330","330"],
    locales: {
      "en": { title: "Marbling Studio", description: "Drop ink on water, comb the colours and print a marbled bookmark." },
      "ja": { title: "水染め工房", description: "水に絵の具を落として模様を広げ、自分だけのしおりを作ろう。" },
      "ko": { title: "마블링 공방", description: "물 위에 잉크를 떨어뜨리고 색을 빗어 나만의 책갈피를 만들어요." },
      "fr": { title: "Atelier marbré", description: "Déposez l’encre sur l’eau, étirez les couleurs et créez un marque-page marbré." },
      "de": { title: "Marmorieratelier", description: "Tropfe Tusche aufs Wasser, kämme die Farben und gestalte ein marmoriertes Lesezeichen." },
      "es": { title: "Taller de jaspeado", description: "Deja caer tinta en el agua y peina los colores para crear un marcapáginas jaspeado." },
      "pt-BR": { title: "Ateliê marmorizado", description: "Pingue tinta na água e penteie as cores para criar um marcador marmorizado." }
    }
  },
  // 噗通340 · 塔防十选
  {
    title: "蜂蜜保卫战",
    description: "披甲进，背蜜逃！沿岔路布下弩塔和蜜蜡，等蚂蚁转身，帮小熊夺回蜜罐。",
    path: "./games/honey-heist/index.html",
    compositeScore: 92.0,
    category: "策略",
    genres: ["塔防"],
    color: "#fdf2df",
    cover: "./games/honey-heist/cover.webp",
    searchAliases: ["噗通340","新游第十二辑","塔防十选","塔防","Tower Defense","タワーディフェンス","타워 디펜스","Défense de tours","Tower-Defense","Defensa de torres","Defesa de torres","Boopland 340","331"],
    locales: {
      "en": { title: "Honey Heist", description: "Armored on the way in, vulnerable on the way out. Set crossbows and wax traps to win back the bear’s honey." },
      "ja": { title: "ハチミツ防衛戦", description: "鎧のアリもハチミツを担ぐと無防備に。分かれ道に弩と蜜ろうを仕掛けて、子グマの壺を取り戻そう。" },
      "ko": { title: "꿀단지 수비대", description: "꿀을 메고 돌아설 때 갑옷이 벗겨져요. 갈림길에 석궁과 밀랍을 배치해 아기 곰의 꿀을 되찾으세요." },
      "fr": { title: "Alerte au miel", description: "Les fourmis lâchent leur armure en emportant les pots. Place des arbalètes et de la cire pour récupérer le miel de l’ourson." },
      "de": { title: "Honig in Gefahr", description: "Mit Honig im Gepäck verlieren die Ameisen ihren Rüstungsschutz. Hol dem Bären mit Armbrüsten und Wachs die Töpfe zurück." },
      "es": { title: "¡A por la miel!", description: "Las hormigas dejan la armadura al cargar la miel. Coloca ballestas y cera para recuperar los tarros del osito." },
      "pt-BR": { title: "Em defesa do mel", description: "Ao carregar o mel, as formigas largam a armadura. Use balestras e cera nas bifurcações para recuperar os potes do ursinho." }
    }
  },
  {
    title: "守夜小火车",
    description: "一列炮车守三座山口。看好来袭时刻，换上合适的车厢，赶在小煤球前头到站。",
    path: "./games/night-rail-guard/index.html",
    compositeScore: 93.8,
    category: "策略",
    genres: ["塔防"],
    color: "#fbf3e1",
    cover: "./games/night-rail-guard/cover.webp",
    searchAliases: ["噗通340","新游第十二辑","塔防十选","塔防","Tower Defense","タワーディフェンス","타워 디펜스","Défense de tours","Tower-Defense","Defensa de torres","Defesa de torres","Boopland 340","332"],
    locales: {
      "en": { title: "Night Watch Express", description: "One train, three mountain passes. Pick your cars and read the timetable to beat the soot sprites to each stop." },
      "ja": { title: "夜回り列車", description: "一列の砲車で三つの峠を守ろう。車両を組み替え、時刻表を見てスス玉より先に駅へ！" },
      "ko": { title: "밤을 지키는 꼬마 기차", description: "열차 한 대로 고갯길 세 곳을 지켜요. 객차를 골라 붙이고 시간표에 맞춰 검댕이보다 먼저 역에 도착하세요." },
      "fr": { title: "Le petit train de nuit", description: "Un train pour trois cols. Choisis tes wagons et surveille les horaires pour arriver en gare avant les boules de suie." },
      "de": { title: "Nachtwache auf Schienen", description: "Ein Zug für drei Pässe. Wähle deine Waggons und lies den Fahrplan, um vor den Rußgeistern am Bahnhof zu sein." },
      "es": { title: "El tren de guardia", description: "Un tren para tres pasos de montaña. Elige tus vagones y consulta el horario para llegar antes que las bolitas de hollín." },
      "pt-BR": { title: "O trem da vigília", description: "Um trem para três passos de montanha. Escolha os vagões e confira os horários para chegar antes das bolinhas de fuligem." }
    }
  },
  {
    title: "蛛丝守林夜",
    description: "牵丝绕过弯弯林道，和两只小蜘蛛一起拦住夜蛾，守住亮灯的树洞。",
    path: "./games/silkwood-watch/index.html",
    compositeScore: 93.8,
    category: "策略",
    genres: ["塔防"],
    color: "#fdf2df",
    cover: "./games/silkwood-watch/cover.webp",
    searchAliases: ["噗通340","新游第十二辑","塔防十选","塔防","Tower Defense","タワーディフェンス","타워 디펜스","Défense de tours","Tower-Defense","Defensa de torres","Defesa de torres","Boopland 340","333"],
    locales: {
      "en": { title: "Silkwood Watch", description: "Stretch silk across winding trails and help two little spiders keep moths out of the lamplit hollow." },
      "ja": { title: "クモの糸の夜番", description: "曲がりくねった森の小道に糸を張り、二匹のクモと一緒に蛾から明かりのともる木のうろを守ろう。" },
      "ko": { title: "거미줄 숲의 밤", description: "꼬불꼬불한 숲길에 거미줄을 쳐서 꼬마 거미 둘과 함께 불이 켜진 나무 구멍을 나방에게서 지켜 주세요." },
      "fr": { title: "Les tisseuses de nuit", description: "Tends des fils au détour des sentiers avec deux araignées pour protéger le creux de l’arbre des papillons de nuit." },
      "de": { title: "Nachtwache im Spinnwald", description: "Spanne mit zwei kleinen Spinnen Fäden über kurvige Waldwege und halte die Motten von der leuchtenden Baumhöhle fern." },
      "es": { title: "Guardia de seda", description: "Tiende hilos por los senderos del bosque y ayuda a dos arañitas a proteger el refugio iluminado de las polillas." },
      "pt-BR": { title: "Vigília de seda", description: "Estique fios nas curvas das trilhas e ajude duas aranhinhas a proteger o oco iluminado da árvore contra as mariposas." }
    }
  },
  {
    title: "山海镇妖关",
    description: "盾兵把石甲妖拦在弓楼下，调剑客驰援另一路。雾起时，留心妖王换道！",
    path: "./games/mountain-spirit-pass/index.html",
    compositeScore: 94.3,
    category: "策略",
    genres: ["塔防"],
    color: "#fbf2de",
    cover: "./games/mountain-spirit-pass/cover.webp",
    searchAliases: ["噗通340","新游第十二辑","塔防十选","塔防","Tower Defense","タワーディフェンス","타워 디펜스","Défense de tours","Tower-Defense","Defensa de torres","Defesa de torres","Boopland 340","334"],
    locales: {
      "en": { title: "Spirit Pass", description: "Pin stone beasts under arrow fire and send your hero to the other trail. Watch for the king in the mist!" },
      "ja": { title: "山海の妖怪峠", description: "盾兵で岩の妖を矢倉の下に足止めし、剣士を別の道へ。霧の中で道を変える妖王にご用心！" },
      "ko": { title: "산해 요괴 고개", description: "방패병으로 돌 요괴를 망루 앞에 붙잡고 검객을 다른 길로 보내세요. 안개 속에서 길을 바꾸는 요괴 왕을 조심하세요!" },
      "fr": { title: "Le col des esprits", description: "Bloquez les géants de pierre sous les flèches et envoyez du renfort ailleurs. Dans la brume, le roi change de piste !" },
      "de": { title: "Pass der Geister", description: "Halt Steinriesen im Pfeilhagel fest und schick Hilfe zum anderen Pfad. Im Nebel wechselt der König den Weg!" },
      "es": { title: "Paso de los espíritus", description: "Detén a las bestias de piedra bajo las flechas y refuerza la otra senda. ¡El rey cambia de ruta en la niebla!" },
      "pt-BR": { title: "Passagem dos espíritos", description: "Segure as feras de pedra sob as flechas e reforce a outra trilha. O rei muda de rota na névoa!" }
    }
  },
  {
    title: "潮汐哨塔",
    description: "看潮汐，守灯塔。让木筏炮随浪换岸，趁蟹群挤在一处时开闸！",
    path: "./games/tidal-outposts/index.html",
    compositeScore: 93.0,
    category: "策略",
    genres: ["塔防"],
    color: "#faf2e0",
    cover: "./games/tidal-outposts/cover.webp",
    searchAliases: ["噗通340","新游第十二辑","塔防十选","塔防","Tower Defense","タワーディフェンス","타워 디펜스","Défense de tours","Tower-Defense","Defensa de torres","Defesa de torres","Boopland 340","335"],
    locales: {
      "en": { title: "Tidal Outposts", description: "Read the tides and guard the lighthouse. Float cannons across the bay and open the sluice when the crabs bunch up!" },
      "ja": { title: "潮騒の見張り塔", description: "潮の満ち引きを読んで灯台を守ろう。いかだの大砲を対岸へ運び、カニが集まったら水門を開けよう！" },
      "ko": { title: "밀물과 썰물의 망루", description: "물때에 맞춰 뗏목 대포를 건너편으로 옮기세요. 게 떼가 모이면 수문을 열어 등대를 지켜요!" },
      "fr": { title: "Les tours des marées", description: "Déplacez les canons sur leurs radeaux au gré des marées. Ouvrez la vanne quand les crabes se regroupent pour sauver le phare !" },
      "de": { title: "Gezeitenwacht", description: "Lass deine Kanonen mit der Flut ans andere Ufer treiben. Öffne die Schleuse, wenn sich die Krabben vor dem Leuchtturm sammeln!" },
      "es": { title: "Torres de marea", description: "Lleva los cañones en balsa con la marea. ¡Abre la compuerta cuando se junten los cangrejos y protege el faro!" },
      "pt-BR": { title: "Torres da maré", description: "Mova os canhões de jangada com a maré. Quando os caranguejos se juntarem, abra a comporta para proteger o farol!" }
    }
  },
  {
    title: "松果兵工厂",
    description: "拨动传送带岔口，把松果送上炮台。留两颗压成穿甲弹，等甲虫王露面！",
    path: "./games/acorn-arsenal/index.html",
    compositeScore: 93.0,
    category: "策略",
    genres: ["塔防"],
    color: "#f8efdb",
    cover: "./games/acorn-arsenal/cover.webp",
    searchAliases: ["噗通340","新游第十二辑","塔防十选","塔防","Tower Defense","タワーディフェンス","타워 디펜스","Défense de tours","Tower-Defense","Defensa de torres","Defesa de torres","Boopland 340","336"],
    locales: {
      "en": { title: "Pinecone Arsenal", description: "Route pinecones to your cannons. Save two for an armor-piercing shot when the Beetle King arrives!" },
      "ja": { title: "松ぼっくり兵工廠", description: "ベルトコンベアを切り替えて砲台に松ぼっくりを送ろう。カブト王には2個を固めた徹甲弾だ！" },
      "ko": { title: "솔방울 무기 공장", description: "컨베이어를 돌려 포대에 솔방울을 보내세요. 딱정벌레 왕이 오면 두 개를 눌러 철갑탄을 만드세요!" },
      "fr": { title: "L’arsenal des écureuils", description: "Aiguille les pommes de pin vers les canons. Gardes-en deux pour un obus perforant contre le roi des scarabées !" },
      "de": { title: "Zapfenarsenal", description: "Lenke die Zapfen zu den Kanonen. Presse zwei zu einem Panzerbrecher für den Käferkönig!" },
      "es": { title: "Arsenal de piñas", description: "Dirige las piñas hacia los cañones. ¡Reserva dos para fabricar un proyectil perforante contra el rey escarabajo!" },
      "pt-BR": { title: "Arsenal de pinhas", description: "Envie pinhas aos canhões pelas esteiras. Guarde duas para fazer um projétil perfurante contra o rei dos besouros!" }
    }
  },
  {
    title: "冰雷符阵",
    description: "沿路布下符塔，水浸、冰封、落雷碎冰。换个阵形，借风把漏网的精怪吹回水潭。",
    path: "./games/frost-thunder-wards/index.html",
    compositeScore: 92.0,
    category: "策略",
    genres: ["塔防"],
    color: "#fdf2df",
    cover: "./games/frost-thunder-wards/cover.webp",
    searchAliases: ["噗通340","新游第十二辑","塔防十选","塔防","Tower Defense","タワーディフェンス","타워 디펜스","Défense de tours","Tower-Defense","Defensa de torres","Defesa de torres","Boopland 340","337"],
    locales: {
      "en": { title: "Frost & Thunder", description: "Set wards along the trail. Soak, freeze and shatter spirits, or blow them back into the pool." },
      "ja": { title: "氷雷の符陣", description: "道に符塔を並べ、水で濡らし、氷で封じ、雷で砕こう。抜けた妖怪は風で池に吹き戻せる。" },
      "ko": { title: "얼음과 번개의 부적진", description: "길목에 부적탑을 세워 물에 젖은 요괴를 얼리고 번개로 깨뜨리세요. 놓친 요괴는 바람으로 연못에 돌려보내세요." },
      "fr": { title: "Givre et tonnerre", description: "Placez vos talismans pour tremper, geler et briser les esprits. Le vent les repousse dans l’eau." },
      "de": { title: "Frost und Donner", description: "Stelle Türme auf, durchnässe und gefriere die Geister. Blitze zerschmettern das Eis, Wind treibt sie zurück." },
      "es": { title: "Hielo y trueno", description: "Coloca talismanes para empapar y congelar a los espíritus. Rompe el hielo con rayos o empújalos al agua." },
      "pt-BR": { title: "Gelo e trovão", description: "Use talismãs para molhar e congelar os espíritos. Quebre o gelo com raios ou sopre os fugitivos de volta à água." }
    }
  },
  {
    title: "发条星城",
    description: "转动齿环，让成对的星炮迎击四方星兽。看准空隙换向，别让首领咬住齿轮！",
    path: "./games/clockwork-starhold/index.html",
    compositeScore: 92.0,
    category: "策略",
    genres: ["塔防"],
    color: "#fdf2df",
    cover: "./games/clockwork-starhold/cover.webp",
    searchAliases: ["噗通340","新游第十二辑","塔防十选","塔防","Tower Defense","タワーディフェンス","타워 디펜스","Défense de tours","Tower-Defense","Defensa de torres","Defesa de torres","Boopland 340","338"],
    locales: {
      "en": { title: "Clockwork Starhold", description: "Turn the rings to aim twin cannons at incoming star beasts. Time your turns before the boss jams the gears!" },
      "ja": { title: "ぜんまい星城", description: "歯車を回し、対の星砲で四方の星獣を迎え撃とう。ボスが歯車にかみつく前に向きを変えて！" },
      "ko": { title: "태엽 별의 성", description: "톱니바퀴를 돌려 한 쌍의 별 대포로 사방의 별짐승을 막아요. 우두머리가 톱니를 물기 전에 방향을 바꿔요!" },
      "fr": { title: "Fort des étoiles", description: "Tourne les anneaux pour viser les bêtes des quatre points cardinaux. Gare au boss qui bloque les rouages !" },
      "de": { title: "Uhrwerk der Sterne", description: "Dreh die Ringe und wehre mit den Zwillingskanonen Sternentiere ab. Der Boss kann die Zahnräder blockieren!" },
      "es": { title: "Fortaleza estelar", description: "Gira los anillos y apunta los cañones gemelos a las bestias estelares. ¡El jefe puede atascar los engranajes!" },
      "pt-BR": { title: "Fortaleza das Estrelas", description: "Gire os anéis e mire os canhões gêmeos nas feras estelares. Cuidado com o chefe que trava as engrenagens!" }
    }
  },
  {
    title: "折纸军团",
    description: "纸鹤守弯道，刺猬破重甲。一路收集折纸，决定哪张驻守，哪张化作法术。",
    path: "./games/origami-bastion/index.html",
    compositeScore: 94.3,
    category: "策略",
    genres: ["塔防", "卡牌构筑"],
    color: "#fcf1de",
    cover: "./games/origami-bastion/cover.webp",
    searchAliases: ["噗通340","新游第十二辑","塔防十选","塔防","Tower Defense","タワーディフェンス","타워 디펜스","Défense de tours","Tower-Defense","Defensa de torres","Defesa de torres","Boopland 340","339"],
    locales: {
      "en": { title: "Origami Legion", description: "Post a crane at the bend or cast a hedgehog to crack armor. Collect paper allies that double as towers and spells." },
      "ja": { title: "折り紙軍団", description: "曲がり角は鶴に任せ、ハリネズミで鎧を砕こう。旅で集めた折り紙を塔にするか、術に使うかはあなた次第。" },
      "ko": { title: "종이접기 군단", description: "길목은 종이학으로 지키고 단단한 갑옷은 고슴도치로 깨세요. 모은 종이 동물을 탑으로 세우거나 주문으로 펼쳐 보세요." },
      "fr": { title: "Légion d’origami", description: "La grue garde le virage, le hérisson brise les carapaces. À toi de faire de chaque origami une tour ou un sort." },
      "de": { title: "Origami-Legion", description: "Der Kranich bewacht die Kurve, der Igel knackt Panzer. Falte deine Karten zu Türmen oder wirke Zauber." },
      "es": { title: "Legión de origami", description: "La grulla vigila la curva y el erizo rompe armaduras. Elige qué figuras de papel serán torres y cuáles serán hechizos." },
      "pt-BR": { title: "Legião de origami", description: "A garça guarda a curva, o ouriço quebra armaduras. Colecione dobraduras e escolha quais viram torres ou feitiços." }
    }
  },
  {
    title: "昨日防线",
    description: "昨天召唤的小鸟炮塔，今天会准时回来。和过去的自己分守三路，护住钟楼。",
    path: "./games/yesterday-watch/index.html",
    compositeScore: 95.0,
    category: "策略",
    genres: ["塔防"],
    color: "#fdf2df",
    cover: "./games/yesterday-watch/cover.webp",
    searchAliases: ["噗通340","新游第十二辑","塔防十选","塔防","Tower Defense","タワーディフェンス","타워 디펜스","Défense de tours","Tower-Defense","Defensa de torres","Defesa de torres","Boopland 340","340"],
    locales: {
      "en": { title: "Yesterday’s Watch", description: "Yesterday’s bird towers return right on time. Team up with your past self to defend the clock tower on three fronts." },
      "ja": { title: "昨日の防衛線", description: "昨日呼んだ小鳥の砲台が同じ時刻に戻ってくる。昨日の自分と力を合わせ、三つの道から時計塔を守ろう。" },
      "ko": { title: "어제의 방어선", description: "어제 부른 새 포탑이 같은 시각에 돌아와요. 어제의 나와 함께 세 갈래 길에서 시계탑을 지켜요." },
      "fr": { title: "La garde d’hier", description: "Les oiseaux canonniers d’hier reviennent à la même heure. Avec leur aide, défends les trois chemins du beffroi." },
      "de": { title: "Die Wache von gestern", description: "Die Vogeltürme von gestern kehren zur selben Zeit zurück. Verteidige mit deinem früheren Ich die drei Wege zum Uhrturm." },
      "es": { title: "La guardia de ayer", description: "Las aves artilleras de ayer vuelven a la misma hora. Colabora con tu yo del pasado para defender los tres caminos al reloj." },
      "pt-BR": { title: "A guarda de ontem", description: "As aves artilheiras de ontem voltam na mesma hora. Junte-se ao seu eu de ontem e proteja os três caminhos até a torre do relógio." }
    }
  },
  // 塔防十选结束
  // 噗通3D · 立体十作
  {
    title: "弹珠机关工坊",
    description: "拼木轨，架弹簧，让弹珠敲响铜铃，赶在闸门落下前滚进小碗。",
    path: "./games/marble-works/index.html",
    compositeScore: 95.0,
    category: "解谜",
    genres: ["3D休闲", "物理机关", "瞄准弹射"],
    color: "#fcf1df",
    cover: "./games/marble-works/cover.webp",
    searchAliases: ["噗通3D","立体十作","3D游戏","3D 游戏","Boopland 3D","掌上立体","噗通350","新游第十三辑","Boopland 350","341"],
    locales: {
      "en": { title: "Marble Workshop", description: "Fit wooden tracks and springs. Ring the bell and roll into the bowl before the gate shuts." },
      "ja": { title: "ビー玉からくり工房", description: "木のレールとバネを組み、ビー玉でベルを鳴らそう。門が閉まる前にお椀へ！" },
      "ko": { title: "구슬 장치 공방", description: "나무 레일과 용수철을 놓아 종을 울리고 문이 닫히기 전에 구슬을 그릇에 넣으세요." },
      "fr": { title: "Atelier de billes", description: "Assemble rails et ressorts. Fais sonner la cloche et rejoins le bol avant que la porte se referme." },
      "de": { title: "Murmelwerkstatt", description: "Baue Holzbahnen mit Federn. Lass die Glocke läuten und erreiche die Schale, bevor das Tor zufällt." },
      "es": { title: "Taller de canicas", description: "Monta vías de madera y resortes. Toca la campana y llega al cuenco antes de que se cierre la puerta." },
      "pt-BR": { title: "Oficina de bolinhas", description: "Monte trilhos de madeira e molas. Toque o sino e chegue à tigela antes que o portão feche." }
    }
  },
  {
    title: "一杆小星球",
    description: "转动小星球，拉回白球，沿着弯弯的球道推向红旗。",
    path: "./games/orbit-putt/index.html",
    compositeScore: 93.0,
    category: "休闲",
    genres: ["3D休闲", "体育运动", "瞄准弹射"],
    color: "#faf2e0",
    cover: "./games/orbit-putt/cover.webp",
    searchAliases: ["噗通3D","立体十作","3D游戏","3D 游戏","Boopland 3D","掌上立体","噗通350","新游第十三辑","Boopland 350","342"],
    locales: {
      "en": { title: "Orbit Putt", description: "Spin a tiny planet, pull back the ball and putt around the curve to the red flag." },
      "ja": { title: "ちいさな星のパット", description: "星を回して白いボールを引き、丸いコースの先の赤い旗を狙おう。" },
      "ko": { title: "작은 별 퍼팅", description: "작은 별을 돌리고 흰 공을 뒤로 당겨 둥근 코스 끝의 빨간 깃발을 노려 보세요." },
      "fr": { title: "Golf en orbite", description: "Faites tourner la planète et tirez la balle en arrière pour viser le drapeau rouge." },
      "de": { title: "Planetengolf", description: "Dreh den kleinen Planeten und zieh den Ball zurück, um die rote Fahne anzupeilen." },
      "es": { title: "Golf en órbita", description: "Gira el planeta y tira de la bola hacia atrás para apuntar a la bandera roja." },
      "pt-BR": { title: "Golfe em órbita", description: "Gire o planetinha e puxe a bola para trás para mirar na bandeira vermelha." }
    }
  },
  {
    title: "掌心造物岛",
    description: "三选一拼起浮岛，叠出瀑布，让麦田里的风车转起来。",
    path: "./games/pocket-islet/index.html",
    compositeScore: 94.3,
    category: "策略",
    genres: ["3D休闲", "建造规划"],
    color: "#fdf2df",
    cover: "./games/pocket-islet/cover.webp",
    searchAliases: ["噗通3D","立体十作","3D游戏","3D 游戏","Boopland 3D","掌上立体","噗通350","新游第十三辑","Boopland 350","343"],
    locales: {
      "en": { title: "Pocket Islet", description: "Pick one of three tiles to grow your floating island. Stack streams into falls and turn windmills in golden fields." },
      "ja": { title: "てのひら浮島", description: "3枚から1枚を選んで浮島を広げよう。川を重ねて滝を作り、麦畑に風車を回そう。" },
      "ko": { title: "손바닥 섬", description: "세 조각 중 하나를 골라 하늘섬을 키우세요. 물길을 쌓아 폭포를 만들고 밀밭에 풍차를 돌려 보세요." },
      "fr": { title: "Île de poche", description: "Choisissez une tuile sur trois pour agrandir votre île volante. Créez des cascades et faites tourner les moulins dans les blés." },
      "de": { title: "Tascheninsel", description: "Wähle eins von drei Plättchen für deine schwebende Insel. Baue Wasserfälle und lass Windmühlen im Kornfeld drehen." },
      "es": { title: "Isla de bolsillo", description: "Elige una de tres piezas para ampliar tu isla flotante. Crea cascadas y haz girar molinos entre los trigales." },
      "pt-BR": { title: "Ilha de bolso", description: "Escolha uma de três peças para ampliar sua ilha flutuante. Crie cachoeiras e faça girar os moinhos nos campos de trigo." }
    }
  },
  {
    title: "玩具吊车公司",
    description: "转动吊臂，稳住摇摆的货箱，瞄准小车和高高的货堆。",
    path: "./games/crane-co/index.html",
    compositeScore: 94.3,
    category: "动作",
    genres: ["3D休闲", "物理机关"],
    color: "#fcf1de",
    cover: "./games/crane-co/cover.webp",
    searchAliases: ["噗通3D","立体十作","3D游戏","3D 游戏","Boopland 3D","掌上立体","噗通350","新游第十三辑","Boopland 350","344"],
    locales: {
      "en": { title: "Toy Crane Co.", description: "Swing the boom, steady the load and land it on moving carts and tall stacks." },
      "ja": { title: "おもちゃクレーン社", description: "アームを回し、荷物の揺れを抑えて、動く台車や積み荷の上に降ろそう。" },
      "ko": { title: "장난감 크레인 회사", description: "붐을 돌리고 흔들리는 짐을 잡아 움직이는 수레나 높이 쌓인 상자 위에 내려놓으세요." },
      "fr": { title: "Grues Jouets & Cie", description: "Faites pivoter la flèche et stabilisez la charge pour la poser sur un chariot en marche ou une pile de caisses." },
      "de": { title: "Spielzeugkran & Co.", description: "Schwenke den Ausleger, beruhige die Last und setze sie auf fahrende Wagen oder hohe Stapel." },
      "es": { title: "Grúas de juguete", description: "Gira el brazo, estabiliza la carga y déjala en un carro en marcha o sobre una pila de cajas." },
      "pt-BR": { title: "Guindastes de brinquedo", description: "Gire a lança, controle o balanço e pouse a carga em um carrinho em movimento ou em uma pilha de caixas." }
    }
  },
  {
    title: "立体装箱大师",
    description: "转一转，叠一叠，把旅行小物装进箱子，给易碎品留好位置。",
    path: "./games/pack-perfect/index.html",
    compositeScore: 93.0,
    category: "益智",
    genres: ["3D休闲", "收纳整理"],
    color: "#fdf2df",
    cover: "./games/pack-perfect/cover.webp",
    searchAliases: ["噗通3D","立体十作","3D游戏","3D 游戏","Boopland 3D","掌上立体","噗通350","新游第十三辑","Boopland 350","345"],
    locales: {
      "en": { title: "Pack Perfect", description: "Turn and stack travel treasures to fit the case. Keep the fragile ones safe!" },
      "ja": { title: "立体荷造り名人", description: "旅の小物を回して重ねて、ぴったり荷造り。割れ物はそっと上に。" },
      "ko": { title: "입체 짐 싸기 달인", description: "여행 소품을 돌리고 쌓아 가방을 채워요. 깨지기 쉬운 물건은 맨 위에!" },
      "fr": { title: "Valise parfaite", description: "Tournez et empilez vos affaires pour fermer la valise. Attention aux objets fragiles !" },
      "de": { title: "Kofferprofi", description: "Drehe und staple dein Gepäck, bis der Koffer zugeht. Zerbrechliches kommt nach oben!" },
      "es": { title: "Maleta perfecta", description: "Gira y apila tus cosas hasta que cierre la maleta. ¡Cuida lo frágil!" },
      "pt-BR": { title: "Mala perfeita", description: "Gire e empilhe os objetos até a mala fechar. Deixe os itens frágeis por cima!" }
    }
  },
  {
    title: "滚滚印章",
    description: "翻滚六面印章，蘸上印泥，沿途盖出指定的花纹。",
    path: "./games/roll-print/index.html",
    compositeScore: 93.8,
    category: "解谜",
    genres: ["3D休闲", "推箱滑块"],
    color: "#fcf1de",
    cover: "./games/roll-print/cover.webp",
    searchAliases: ["噗通3D","立体十作","3D游戏","3D 游戏","Boopland 3D","掌上立体","噗通350","新游第十三辑","Boopland 350","346"],
    locales: {
      "en": { title: "Roll & Stamp", description: "Roll a six-sided stamp, pick up ink and match the patterns along the way." },
      "ja": { title: "ころころスタンプ", description: "六面のスタンプを転がし、インクをつけてお手本と同じ模様を押そう。" },
      "ko": { title: "데굴데굴 도장", description: "육면체 도장을 굴려 잉크를 묻히고 길 위의 무늬와 똑같이 찍어 보세요." },
      "fr": { title: "Tampon en balade", description: "Faites rouler le cube, changez d’encre et imprimez les motifs demandés." },
      "de": { title: "Stempelwürfel", description: "Rolle den Würfel über die Stempelkissen und drucke die passenden Motive." },
      "es": { title: "Sello rodante", description: "Haz rodar el sello de seis caras, recoge tinta y estampa los motivos indicados." },
      "pt-BR": { title: "Carimbo rolante", description: "Role o carimbo de seis faces, pegue tinta e imprima os desenhos indicados." }
    }
  },
  {
    title: "小小拆迁师",
    description: "转动积木楼，抽走木柱，让钟楼倒向草垫，别碰碎花瓶。",
    path: "./games/tiny-wreck/index.html",
    compositeScore: 93.8,
    category: "益智",
    genres: ["3D休闲", "物理机关", "解压"],
    color: "#fcf2de",
    cover: "./games/tiny-wreck/cover.webp",
    searchAliases: ["噗通3D","立体十作","3D游戏","3D 游戏","Boopland 3D","掌上立体","噗通350","新游第十三辑","Boopland 350","347"],
    locales: {
      "en": { title: "Tiny Wrecker", description: "Rotate the tower and pull out beams. Land the clock on the mat and spare the vase." },
      "ja": { title: "ちびっこ解体屋", description: "積み木の塔を回して柱を抜こう。花瓶を割らずに時計をマットに落とせるかな？" },
      "ko": { title: "꼬마 철거왕", description: "탑을 돌려 보며 기둥을 빼세요. 꽃병을 깨지 않고 시계를 매트에 떨어뜨려요." },
      "fr": { title: "Mini démolisseur", description: "Tournez la tour et retirez les poutres. Faites tomber l’horloge sur le tapis sans casser le vase." },
      "de": { title: "Mini-Abrissprofi", description: "Dreh den Turm und zieh die Balken heraus. Lass die Uhr auf der Matte landen und schone die Vase." },
      "es": { title: "Minidemolición", description: "Gira la torre y retira las vigas. Haz caer el reloj en la alfombra sin romper el jarrón." },
      "pt-BR": { title: "Minidemolição", description: "Gire a torre e tire as vigas. Faça o relógio cair no tapete sem quebrar o vaso." }
    }
  },
  {
    title: "光影博物馆",
    description: "转动掌心里的小雕塑，让墙上的影子落进虚线，收集十二件光影藏品。",
    path: "./games/shadow-gallery/index.html",
    compositeScore: 92.0,
    category: "解谜",
    genres: ["3D休闲"],
    color: "#fbf1de",
    cover: "./games/shadow-gallery/cover.webp",
    searchAliases: ["噗通3D","立体十作","3D游戏","3D 游戏","Boopland 3D","掌上立体","噗通350","新游第十三辑","Boopland 350","348"],
    locales: {
      "en": { title: "Shadow Gallery", description: "Turn tiny sculptures to match the dotted outlines. Collect all twelve works of light and shadow." },
      "ja": { title: "光と影の博物館", description: "小さな彫刻を回し、壁の影を点線に合わせよう。光と影の作品を全12点集めよう。" },
      "ko": { title: "빛과 그림자 박물관", description: "작은 조각을 돌려 벽의 그림자를 점선에 맞추고 작품 12점을 모아 보세요." },
      "fr": { title: "Galerie des ombres", description: "Tournez les sculptures pour aligner leurs ombres sur les pointillés. Réunissez les douze œuvres." },
      "de": { title: "Schattengalerie", description: "Drehe die kleinen Skulpturen, bis ihre Schatten in die Umrisse passen. Sammle alle zwölf Werke." },
      "es": { title: "Galería de sombras", description: "Gira las esculturas hasta encajar sus sombras en las líneas de puntos. Reúne las doce obras." },
      "pt-BR": { title: "Galeria de sombras", description: "Gire as esculturas até encaixar as sombras nos contornos pontilhados. Colecione as doze obras." }
    }
  },
  {
    title: "机械修复所",
    description: "转动掌中小机械，拆开外壳，配好齿轮，让发条玩具和怀表重新动起来。",
    path: "./games/little-fix/index.html",
    compositeScore: 90.8,
    category: "解谜",
    genres: ["3D休闲", "物理机关"],
    color: "#fcf1de",
    cover: "./games/little-fix/cover.webp",
    searchAliases: ["噗通3D","立体十作","3D游戏","3D 游戏","Boopland 3D","掌上立体","噗通350","新游第十三辑","Boopland 350","349"],
    locales: {
      "en": { title: "Tiny Repair Shop", description: "Turn tiny machines in your hands, lift the covers and fit gears to bring toys and pocket watches back to life." },
      "ja": { title: "小さな機械修理店", description: "手のひらサイズの機械を回してふたを開け、歯車を合わせてぜんまい玩具や懐中時計を動かそう。" },
      "ko": { title: "작은 기계 수리점", description: "작은 기계를 돌려 보며 덮개를 열고 톱니바퀴를 맞춰 태엽 장난감과 회중시계를 다시 움직여 보세요." },
      "fr": { title: "Le petit atelier", description: "Faites pivoter les mécanismes, ouvrez les boîtiers et ajustez les engrenages pour redonner vie aux jouets et aux montres." },
      "de": { title: "Kleine Werkstatt", description: "Drehe die kleinen Maschinen, öffne die Gehäuse und setze Zahnräder ein, bis Spielzeug und Taschenuhren wieder laufen." },
      "es": { title: "Taller en miniatura", description: "Gira las máquinas, abre las tapas y ajusta los engranajes para que los juguetes y relojes vuelvan a funcionar." },
      "pt-BR": { title: "Oficina em miniatura", description: "Gire as máquinas, abra as tampas e ajuste as engrenagens para dar vida nova a brinquedos e relógios de bolso." }
    }
  },
  {
    title: "桌面潜行者",
    description: "躲在杯子后，踩着尺桥收集星星，避开巡逻灯溜回绿垫。",
    path: "./games/desk-sneak/index.html",
    compositeScore: 93.8,
    category: "解谜",
    genres: ["3D休闲", "冒险探索"],
    color: "#fdf2df",
    cover: "./games/desk-sneak/cover.webp",
    searchAliases: ["噗通3D","立体十作","3D游戏","3D 游戏","Boopland 3D","掌上立体","噗通350","新游第十三辑","Boopland 350","350"],
    locales: {
      "en": { title: "Desk Sneak", description: "Hide behind mugs, cross ruler bridges and sneak past patrol lights with the stars." },
      "ja": { title: "机の上のかくれんぼ", description: "マグカップに隠れ、定規の橋を渡ろう。見回りのライトをかわし、星を集めて緑のマットへ。" },
      "ko": { title: "책상 위 잠입 작전", description: "컵 뒤에 숨고 자로 만든 다리를 건너세요. 순찰등을 피해 별을 모아 초록 매트로 돌아가요." },
      "fr": { title: "Discrétion sur le bureau", description: "Cachez-vous derrière les tasses et traversez les règles pour rapporter les étoiles sans vous faire repérer." },
      "de": { title: "Schleichgang am Schreibtisch", description: "Husch hinter Tassen, überquere Linealbrücken und bring die Sterne unbemerkt zur grünen Matte." },
      "es": { title: "Sigilo de escritorio", description: "Escóndete tras las tazas y cruza puentes de reglas. Lleva las estrellas a la base sin que te vean." },
      "pt-BR": { title: "Fuga na escrivaninha", description: "Esconda-se atrás das canecas e atravesse pontes de réguas. Leve as estrelas até a base sem ser visto." }
    }
  },
  // 立体十作结束
  // 噗通360 · 慢慢做十作
  {
    title: "珍珠摇摇茶",
    description: "选茶底，撒珍珠，倒入牛奶摇一摇。贴上喜欢的小动物，一口气喝光！",
    path: "./games/bubble-tea/index.html",
    compositeScore: 93.8,
    category: "休闲",
    genres: ["美食制作","解压"],
    color: "#fbf0dd",
    cover: "./games/bubble-tea/cover.webp",
    searchAliases: ["噗通360","新游第十四辑","慢慢做","解压手作","做饭流","Boopland 360","Slow Studio","Relaxing games","351"],
    locales: {
      "en": { title: "Boba Shake", description: "Pick a tea, drop in pearls and shake it up with milk. Add an animal sticker and sip every last pearl." },
      "ja": { title: "ふりふりタピオカ", description: "お茶を選んで、タピオカとミルクを入れてシェイク。動物のシールを貼ったら、最後の一粒まで飲んじゃおう。" },
      "ko": { title: "흔들흔들 버블티", description: "차를 고르고 펄과 우유를 넣어 흔들어요. 동물 스티커를 붙이고 마지막 한 알까지 쏙!" },
      "fr": { title: "Bubble tea maison", description: "Choisis ton thé, ajoute des perles et du lait, puis secoue. Colle un petit animal et aspire la dernière perle." },
      "de": { title: "Bubble-Tea-Bar", description: "Wähle Tee, gib Perlen und Milch dazu und schüttle den Becher. Kleb dein Lieblingstier auf und schlürf die letzte Perle." },
      "es": { title: "Té de burbujas", description: "Elige el té, añade perlas y leche y agita el vaso. Ponle una pegatina de animal y disfruta hasta la última perla." },
      "pt-BR": { title: "Chá de bolinhas", description: "Escolha o chá, coloque as bolinhas, acrescente o leite e agite. Cole um bichinho no copo e saboreie até a última bolinha." }
    }
  },
  {
    title: "小狗泡泡澡",
    description: "给小狗搓出一身泡泡，冲洗吹干，再戴上喜欢的领巾合个影。",
    path: "./games/pup-spa/index.html",
    compositeScore: 93.8,
    category: "休闲",
    genres: ["解压","穿衣搭配"],
    color: "#fdf2df",
    cover: "./games/pup-spa/cover.webp",
    searchAliases: ["噗通360","新游第十四辑","慢慢做","解压手作","做饭流","Boopland 360","Slow Studio","Relaxing games","352"],
    locales: {
      "en": { title: "Puppy Bubble Bath", description: "Lather up a muddy pup, rinse and fluff its fur, then pick a scarf and take a photo." },
      "ja": { title: "こいぬの泡ぶろ", description: "子犬を泡で洗ってふわふわに乾かそう。スカーフを選んで記念撮影。" },
      "ko": { title: "강아지 거품 목욕", description: "강아지를 씻고 털을 보송하게 말려 주세요. 스카프를 고르고 사진도 찍어 봐요." },
      "fr": { title: "Bain de chiots", description: "Fais mousser, rince et sèche ton chiot. Choisis un foulard et prends une photo." },
      "de": { title: "Welpenbad", description: "Schäume den Welpen ein, spül ihn ab und föhne ihn flauschig. Wähle ein Halstuch fürs Foto." },
      "es": { title: "Baño de perritos", description: "Enjabona, enjuaga y seca a tu perrito. Ponle un pañuelo y hazle una foto." },
      "pt-BR": { title: "Banho de filhotes", description: "Ensaboe, enxágue e seque o filhote. Escolha um lenço e tire uma foto." }
    }
  },
  {
    title: "地毯洗香香",
    description: "喷上泡沫，刷掉泥印，一刮就露出藏在绒毛里的小伙伴。",
    path: "./games/rug-rescue/index.html",
    compositeScore: 92.5,
    category: "休闲",
    genres: ["解压"],
    color: "#fdf2df",
    cover: "./games/rug-rescue/cover.webp",
    searchAliases: ["噗通360","新游第十四辑","慢慢做","解压手作","做饭流","Boopland 360","Slow Studio","Relaxing games","353"],
    locales: {
      "en": { title: "Rug Rescue", description: "Lather up, brush off the mud and sweep away the suds to find a little friend." },
      "ja": { title: "ラグをふわふわに", description: "泡をかけて泥をブラシで落とそう。水を切ると、小さな仲間が顔を出すよ。" },
      "ko": { title: "보송보송 러그", description: "거품을 뿌리고 흙을 문질러요. 물기를 쓱 밀면 작은 친구가 나타나요." },
      "fr": { title: "Tapis tout doux", description: "Fais mousser, brosse la boue et passe la raclette pour trouver un petit compagnon." },
      "de": { title: "Kuschelteppiche", description: "Einschäumen, den Schlamm abbürsten und das Wasser abziehen. Wer versteckt sich im Flor?" },
      "es": { title: "Alfombras suaves", description: "Haz espuma, cepilla el barro y retira el agua para descubrir un pequeño amigo." },
      "pt-BR": { title: "Tapetes fofinhos", description: "Faça espuma, escove a lama e passe o rodo para descobrir um amiguinho escondido." }
    }
  },
  {
    title: "切片糖工坊",
    description: "裹上花糖衣，来回搓成长条。咔哒切下第一片，猜猜里面藏着谁？",
    path: "./games/sugar-slices/index.html",
    compositeScore: 93.8,
    category: "休闲",
    genres: ["美食制作","解压"],
    color: "#fcf1de",
    cover: "./games/sugar-slices/cover.webp",
    searchAliases: ["噗通360","新游第十四辑","慢慢做","解压手作","做饭流","Boopland 360","Slow Studio","Relaxing games","354"],
    locales: {
      "en": { title: "Candy Slice Studio", description: "Wrap and roll a striped candy log. What little picture will the first slice reveal?" },
      "ja": { title: "絵柄あめ工房", description: "しましまのあめを巻いて、ころころのばそう。ひと切れ目にどんな絵が出るかな？" },
      "ko": { title: "그림 사탕 공방", description: "알록달록한 사탕을 감싸고 길게 굴려요. 첫 조각 속에 어떤 그림이 숨어 있을까요?" },
      "fr": { title: "Atelier de bonbons", description: "Enrobe et roule un bonbon rayé. Quel dessin apparaîtra à la première coupe ?" },
      "de": { title: "Bonbonwerkstatt", description: "Wickle die gestreifte Hülle um den Kern und rolle ihn aus. Welches Bild zeigt der erste Schnitt?" },
      "es": { title: "Taller de caramelos", description: "Envuelve el caramelo de rayas y hazlo rodar. ¿Qué dibujo aparecerá al cortar la primera rodaja?" },
      "pt-BR": { title: "Oficina de balas", description: "Envolva o recheio com listras coloridas e faça um rolinho. Que desenho vai aparecer no primeiro corte?" }
    }
  },
  {
    title: "开蚌串手链",
    description: "推开贝壳，擦掉细沙。按喜欢的顺序串起珍珠，配个小吊坠。",
    path: "./games/pearl-bracelet/index.html",
    compositeScore: 94.3,
    category: "休闲",
    genres: ["手工创作","解压"],
    color: "#fdf2df",
    cover: "./games/pearl-bracelet/cover.webp",
    searchAliases: ["噗通360","新游第十四辑","慢慢做","解压手作","做饭流","Boopland 360","Slow Studio","Relaxing games","355"],
    locales: {
      "en": { title: "Pearl Bracelets", description: "Open a shell and brush away the sand. String the pearls in any order and choose a charm." },
      "ja": { title: "真珠のブレスレット", description: "貝を開いて砂を払い、好きな順に真珠を通そう。仕上げに飾りをひとつ。" },
      "ko": { title: "진주 팔찌 만들기", description: "조개를 열고 모래를 털어요. 원하는 순서대로 진주를 꿰고 장식을 달아 보세요." },
      "fr": { title: "Bracelets de perles", description: "Ouvre une coquille et enlève le sable. Enfile les perles dans l’ordre de ton choix et ajoute une breloque." },
      "de": { title: "Perlenarmbänder", description: "Öffne eine Muschel und wische den Sand weg. Fädle die Perlen nach Lust und Laune auf und wähle einen Anhänger." },
      "es": { title: "Pulseras de perlas", description: "Abre una concha y quita la arena. Ensarta las perlas en el orden que quieras y añade un dije." },
      "pt-BR": { title: "Pulseiras de pérolas", description: "Abra uma concha e tire a areia. Enfie as pérolas na ordem que quiser e escolha um pingente." }
    }
  },
  {
    title: "云朵棉花糖",
    description: "绕出彩色糖丝，捏一对耳朵，给小动物撒上糖星星。咬一口试试！",
    path: "./games/cotton-cloud/index.html",
    compositeScore: 95,
    category: "休闲",
    genres: ["美食制作","解压"],
    color: "#fcf1de",
    cover: "./games/cotton-cloud/cover.webp",
    searchAliases: ["噗通360","新游第十四辑","慢慢做","解压手作","做饭流","Boopland 360","Slow Studio","Relaxing games","356"],
    locales: {
      "en": { title: "Cotton Candy Clouds", description: "Spin colorful sugar, shape a pair of ears and sprinkle your little friend with stars. Take a bite!" },
      "ja": { title: "雲のわたあめ", description: "カラフルなわたあめを巻いて、耳をつまんで、星を飾ろう。どこから食べる？" },
      "ko": { title: "구름 솜사탕", description: "색색의 설탕 실을 감고 귀를 빚어 보세요. 별사탕을 얹은 동물 솜사탕을 한입 쏙!" },
      "fr": { title: "Nuages en sucre", description: "Enroule le sucre filé, façonne deux oreilles et décore ton animal de petites étoiles. À croquer !" },
      "de": { title: "Zuckerwölkchen", description: "Wickle bunte Zuckerwatte auf, forme zwei Ohren und streue Sterne auf dein Tierchen. Beiß rein!" },
      "es": { title: "Nubes de azúcar", description: "Enrolla hilos de azúcar, moldea dos orejitas y adorna tu animalito con estrellas. ¡Dale un mordisco!" },
      "pt-BR": { title: "Nuvens de açúcar", description: "Enrole fios de açúcar, modele duas orelhinhas e decore o bichinho com estrelas. Dê uma mordida!" }
    }
  },
  {
    title: "火漆印章铺",
    description: "把彩蜡融成一片，压出月兔或山茶，再给凸起的纹路扫上金粉。",
    path: "./games/wax-letter/index.html",
    compositeScore: 95,
    category: "休闲",
    genres: ["手工创作","解压"],
    color: "#fcf1de",
    cover: "./games/wax-letter/cover.webp",
    searchAliases: ["噗通360","新游第十四辑","慢慢做","解压手作","做饭流","Boopland 360","Slow Studio","Relaxing games","357"],
    locales: {
      "en": { title: "Wax Seal Studio", description: "Melt colorful wax, stamp a moon rabbit or a camellia, then brush gold over the raised lines." },
      "ja": { title: "封ろう工房", description: "色とりどりのろうを溶かして月うさぎや椿の印を押し、浮き出た模様に金粉を塗ろう。" },
      "ko": { title: "밀랍 인장 공방", description: "색색의 밀랍을 녹여 달토끼나 동백 무늬를 찍고 도드라진 선에 금가루를 칠해 보세요." },
      "fr": { title: "Atelier de cire", description: "Fais fondre la cire colorée, imprime un lapin ou un camélia et dore les reliefs au pinceau." },
      "de": { title: "Siegelwerkstatt", description: "Schmilz buntes Wachs, präge einen Mondhasen oder eine Kamelie hinein und vergolde das Relief." },
      "es": { title: "Taller de lacre", description: "Funde lacre de colores, estampa un conejo lunar o una camelia y pincela el relieve con oro." },
      "pt-BR": { title: "Ateliê de lacres", description: "Derreta a cera colorida, carimbe um coelho ou uma camélia e passe pó de ouro no relevo." }
    }
  },
  {
    title: "史莱姆揉揉乐",
    description: "撒上星星和小花，把彩色软泥揉匀拉长，再一口气戳破鼓起的泡泡。",
    path: "./games/slime-lab/index.html",
    compositeScore: 93.8,
    category: "休闲",
    genres: ["解压","手工创作"],
    color: "#fdf2df",
    cover: "./games/slime-lab/cover.webp",
    searchAliases: ["噗通360","新游第十四辑","慢慢做","解压手作","做饭流","Boopland 360","Slow Studio","Relaxing games","358"],
    locales: {
      "en": { title: "Slime Squish", description: "Mix stars and flowers into colorful slime, stretch it out and pop the bubbles in one swipe." },
      "ja": { title: "ぷにぷにスライム", description: "星やお花をまぜてスライムをこねよう。ぐーんと伸ばして、ふくらんだ泡を指でつぶそう。" },
      "ko": { title: "말랑말랑 슬라임", description: "알록달록한 슬라임에 별과 꽃을 넣고 주물러요. 쭉 늘였다가 거품을 한 번에 톡톡 터뜨려요." },
      "fr": { title: "Slime tout doux", description: "Pétris du slime coloré avec des étoiles et des fleurs. Étire-le et fais éclater les bulles d’un seul geste." },
      "de": { title: "Knetschleim", description: "Knete Sterne und Blumen in bunten Schleim. Zieh ihn lang und lass die Blasen mit einem Wisch platzen." },
      "es": { title: "Slime blandito", description: "Amasa el slime de colores con estrellas y flores. Estíralo y revienta las burbujas de una pasada." },
      "pt-BR": { title: "Slime fofinho", description: "Misture estrelas e flores no slime colorido, estique e estoure as bolhas de uma vez." }
    }
  },
  {
    title: "化石开盲盒",
    description: "敲开石壳，刷去浮土，把新发现的化石装进展框，开一家小小博物馆。",
    path: "./games/fossil-find/index.html",
    compositeScore: 92.5,
    category: "休闲",
    genres: ["解压","找茬寻物"],
    color: "#fdf2df",
    cover: "./games/fossil-find/cover.webp",
    searchAliases: ["噗通360","新游第十四辑","慢慢做","解压手作","做饭流","Boopland 360","Slow Studio","Relaxing games","359"],
    locales: {
      "en": { title: "Fossil Surprise", description: "Crack a rock, brush away the dust and frame each fossil for your own little museum." },
      "ja": { title: "化石のお楽しみ箱", description: "石を割って土をはらい、見つけた化石を額に入れて小さな博物館に飾ろう。" },
      "ko": { title: "화석 깜짝 상자", description: "돌을 깨고 흙을 털어 보세요. 발견한 화석을 액자에 넣고 나만의 작은 박물관을 꾸며요." },
      "fr": { title: "Fossile surprise", description: "Fends la roche, balaie la poussière et encadre tes fossiles pour ton petit musée." },
      "de": { title: "Fossilfund", description: "Klopfe den Stein auf, bürste den Staub weg und rahme deine Fossilien für dein kleines Museum ein." },
      "es": { title: "Fósil sorpresa", description: "Abre la roca, barre el polvo y enmarca cada fósil para tu pequeño museo." },
      "pt-BR": { title: "Fóssil surpresa", description: "Quebre a pedra, varra a poeira e emoldure cada fóssil para o seu pequeno museu." }
    }
  },
  {
    title: "玻璃风铃铺",
    description: "吹出一只玻璃风铃，印上金鱼或樱花。系好纸签，轻轻拨一下，听听自己做的风铃。",
    path: "./games/glass-chime/index.html",
    compositeScore: 94.3,
    category: "休闲",
    genres: ["手工创作","解压"],
    color: "#fdf2df",
    cover: "./games/glass-chime/cover.webp",
    searchAliases: ["噗通360","新游第十四辑","慢慢做","解压手作","做饭流","Boopland 360","Slow Studio","Relaxing games","360"],
    locales: {
      "en": { title: "Glass Chimes", description: "Blow a glass bell, stamp it with goldfish or blossoms, then tie on a paper tag and give it a little flick." },
      "ja": { title: "ガラスの風鈴屋", description: "ガラスを吹いて金魚や桜を描こう。短冊を結んだら、そっと揺らして音を楽しんでね。" },
      "ko": { title: "유리 풍경 공방", description: "유리를 불어 금붕어나 벚꽃을 그려 보세요. 종이를 묶고 살짝 건드려 맑은 소리를 들어 보세요." },
      "fr": { title: "Carillons de verre", description: "Souffle une cloche en verre, décore-la de poissons ou de fleurs et fais-la tinter en effleurant son ruban." },
      "de": { title: "Glaswindspiel", description: "Blase eine Glasglocke, verziere sie mit Fischen oder Blüten und stupse das Papierband an. Wie klingt sie?" },
      "es": { title: "Campanas de cristal", description: "Sopla el vidrio, estampa flores o peces y ata una tira de papel. Un toquecito y sonará tu campana." },
      "pt-BR": { title: "Sinos de vidro", description: "Sopre o vidro e decore o sino com peixinhos ou flores. Amarre uma tira de papel e dê um toque para ouvir o som." }
    }
  },
  // 慢慢做十作结束
  // 噗通370 · 五星十作
  {
    title: "推着小屋走",
    description: "帮小鼠绕过衣柜，顶着墙挪动整座小屋。门一对准红旗，就能走出去啦。",
    path: "./games/walking-cottage/index.html",
    compositeScore: 95,
    category: "解谜",
    genres: ["推箱滑块"],
    color: "#fdf2df",
    cover: "./games/walking-cottage/cover.webp",
    searchAliases: ["噗通370","新游第十五辑","五星十作","Boopland 370","361"],
    locales: {
      "en": { title: "Push the Cottage", description: "Help the mouse push the walls to move the cottage. Line up the door with the flag and walk out." },
      "ja": { title: "おうちを押そう", description: "ネズミと一緒に壁を押して、家ごとお引っ越し。ドアを赤い旗に合わせて外へ出よう。" },
      "ko": { title: "오두막 밀기", description: "생쥐와 함께 벽을 밀어 오두막을 옮겨요. 빨간 깃발에 문을 맞추고 밖으로 나가세요." },
      "fr": { title: "Pousse la maison", description: "Aide la souris à déplacer la maison en poussant les murs. Aligne la porte sur le drapeau et sors." },
      "de": { title: "Schieb das Häuschen", description: "Hilf der Maus, das Haus von innen zu verschieben. Zeigt die Tür zur roten Fahne, geht’s hinaus." },
      "es": { title: "Empuja la casita", description: "Ayuda al ratón a mover la casa empujando las paredes. Alinea la puerta con la bandera roja y sal." },
      "pt-BR": { title: "Empurre a casinha", description: "Ajude o ratinho a mover a casa empurrando as paredes. Alinhe a porta com a bandeira vermelha e saia." }
    }
  },
  {
    title: "拼招小侠",
    description: "格挡时发飞针，命中后补盾。看清木偶的拳路，把招式一半一半拼起来。",
    path: "./games/stitch-hero/index.html",
    compositeScore: 94.3,
    category: "策略",
    genres: ["卡牌构筑"],
    color: "#fcf2de",
    cover: "./games/stitch-hero/cover.webp",
    searchAliases: ["噗通370","新游第十五辑","五星十作","Boopland 370","362"],
    locales: {
      "en": { title: "Stitch & Strike", description: "Read each puppet’s punches. Stitch triggers to moves so a block fires a needle and a hit mends your shield." },
      "ja": { title: "つぎはぎ拳法", description: "防いだら飛び針、当たれば盾を修復。人形の拳を読んで、条件と技を縫い合わせよう。" },
      "ko": { title: "한 땀 무사", description: "막으면 비침을 던지고, 적중하면 방패를 고쳐요. 목각 인형의 공격을 읽고 조건과 기술을 이어 보세요." },
      "fr": { title: "Poing cousu", description: "Lis les coups du pantin et assemble tes ripostes. Une parade lance l’aiguille, une touche répare ton bouclier." },
      "de": { title: "Stich für Stich", description: "Lies die Schläge der Holzpuppen und vernähe deine Konter. Beim Block fliegt die Nadel, beim Treffer flickst du den Schild." },
      "es": { title: "Puño a punto", description: "Anticipa los golpes del muñeco y cose tus respuestas. Lanza una aguja al bloquear y repara el escudo al acertar." },
      "pt-BR": { title: "Golpe a Ponto", description: "Leia os golpes do boneco e costure seus contra-ataques. Lance uma agulha ao bloquear e conserte o escudo ao acertar." }
    }
  },
  {
    title: "追风单车赛",
    description: "跟进前车的绿色尾流，攒足体力，抢在最后一刻出列冲线。",
    path: "./games/slipstream-sprint/index.html",
    compositeScore: 93.8,
    category: "动作",
    genres: ["驾驶竞速"],
    color: "#fef0d7",
    cover: "./games/slipstream-sprint/cover.webp",
    searchAliases: ["噗通370","新游第十五辑","五星十作","Boopland 370","363"],
    locales: {
      "en": { title: "Slipstream Sprint", description: "Save energy in a rival’s slipstream, then pull out and sprint for the line." },
      "ja": { title: "風切りサイクル", description: "前の選手の後ろで風をよけ、力をためてゴール前で一気に追い抜こう。" },
      "ko": { title: "바람을 가르는 자전거", description: "앞선 선수 뒤에서 바람을 피해 힘을 모으고 결승선 앞에서 단숨에 추월해요." },
      "fr": { title: "Sprint dans le vent", description: "Restez dans la roue de vos rivaux pour garder des forces et les dépasser au sprint." },
      "de": { title: "Windschatten-Sprint", description: "Spare Kraft im Windschatten und zieh im richtigen Moment zum Zielsprint vorbei." },
      "es": { title: "Esprint al viento", description: "Ponte a rueda para ahorrar fuerzas y elige el momento de lanzar el esprint final." },
      "pt-BR": { title: "Sprint ao Vento", description: "Pegue o vácuo dos rivais para poupar energia e arranque na hora certa para vencer." }
    }
  },
  {
    title: "怪兽试吃会",
    description: "挑一块点心喂怪兽。看它舔嘴还是摇头，试出它的口味。",
    path: "./games/monster-tasters/index.html",
    compositeScore: 95,
    category: "解谜",
    genres: ["侦探推理"],
    color: "#fdf3dd",
    cover: "./games/monster-tasters/cover.webp",
    searchAliases: ["噗通370","新游第十五辑","五星十作","Boopland 370","364"],
    locales: {
      "en": { title: "Monster Tasters", description: "Offer a treat and watch for a lip lick or a head shake. Can you work out each monster’s taste?" },
      "ja": { title: "モンスターの試食会", description: "おやつをひと口。舌なめずりするか、首を振るかを見て、モンスターの好みを当てよう。" },
      "ko": { title: "몬스터 시식회", description: "간식을 하나씩 건네세요. 입맛을 다시는지 고개를 젓는지 보고 몬스터의 취향을 알아맞혀요." },
      "fr": { title: "Monstres gourmands", description: "Propose un gâteau. Le monstre se lèche les babines ou secoue la tête ? À toi de deviner ses goûts." },
      "de": { title: "Naschmonster", description: "Gib dem Monster ein Stück Kuchen. Schleckt es sich die Lippen oder schüttelt es den Kopf? Finde heraus, was es mag." },
      "es": { title: "Monstruos golosos", description: "Ofrece un pastel. ¿Se relame el monstruo o niega con la cabeza? Descubre qué le gusta." },
      "pt-BR": { title: "Monstrinhos gulosos", description: "Ofereça um doce. O monstrinho lambe os lábios ou balança a cabeça? Descubra do que ele gosta." }
    }
  },
  {
    title: "借个伞影",
    description: "趁伞影相接时跳过去，帮小鼠搭上快伞，抄近路拿奶酪。",
    path: "./games/umbrella-hitch/index.html",
    compositeScore: 93.8,
    category: "动作",
    genres: ["冒险探索"],
    color: "#fcf2df",
    cover: "./games/umbrella-hitch/cover.webp",
    searchAliases: ["噗通370","新游第十五辑","五星十作","Boopland 370","365"],
    locales: {
      "en": { title: "Umbrella Hop", description: "Hop between touching shadows and catch a fast umbrella to whisk the little mouse to the cheese." },
      "ja": { title: "かさの影を借りて", description: "傘の影がつながったら、ぴょんと乗り換え。急ぎ足の傘に乗って、子ネズミをチーズのもとへ。" },
      "ko": { title: "우산 그림자 타기", description: "그림자가 맞닿는 순간 옆 우산으로 폴짝! 빠른 우산을 타고 아기 쥐와 함께 치즈를 찾으러 가요." },
      "fr": { title: "D’ombre en ombre", description: "Quand les ombres se touchent, sautez de l’une à l’autre. Un parapluie express mènera la souris au fromage." },
      "de": { title: "Schirmsprung", description: "Springe von Schatten zu Schatten, sobald sie sich berühren. Mit dem schnellen Schirm kommt die Maus direkt zum Käse." },
      "es": { title: "De sombra en sombra", description: "Salta cuando se junten las sombras y sube al paraguas más rápido para llevar al ratoncito hasta el queso." },
      "pt-BR": { title: "De sombra em sombra", description: "Pule quando as sombras se unirem e pegue carona no guarda-chuva mais rápido para levar o ratinho até o queijo." }
    }
  },
  {
    title: "两头都馋",
    description: "红头吃苹果，蓝头吃蓝莓。嘴边这颗先别吃，给另一头让条路。",
    path: "./games/twin-snack/index.html",
    compositeScore: 95,
    category: "解谜",
    genres: ["推箱滑块"],
    color: "#fbf0dc",
    cover: "./games/twin-snack/cover.webp",
    searchAliases: ["噗通370","新游第十五辑","五星十作","Boopland 370","366"],
    locales: {
      "en": { title: "Two Hungry Heads", description: "Red eats apples, Blue eats blueberries. Sometimes the best first bite can wait." },
      "ja": { title: "ふたくちヘビ", description: "赤はりんご、青はブルーベリー。目の前のひとくちを我慢して道を空けよう。" },
      "ko": { title: "두 머리의 간식", description: "빨강은 사과, 파랑은 블루베리. 눈앞의 한 입을 참고 길을 열어 보세요." },
      "fr": { title: "Double faim", description: "Rouge croque les pommes, Bleue les myrtilles. Et si la première bouchée pouvait attendre ?" },
      "de": { title: "Doppelhunger", description: "Rot mag Äpfel, Blau liebt Heidelbeeren. Manchmal muss der erste Bissen warten." },
      "es": { title: "Hambre doble", description: "Roja come manzanas y Azul, arándanos. A veces conviene esperar antes de dar el primer bocado." },
      "pt-BR": { title: "Fome em dobro", description: "Vermelha come maçãs e Azul, mirtilos. Às vezes vale a pena adiar a primeira mordida." }
    }
  },
  {
    title: "萤火弹弹队",
    description: "小熊擦过萤火虫，借墙弹向刺猬。一杆能点亮几盏灯？",
    path: "./games/glow-ricochet/index.html",
    compositeScore: 95,
    category: "动作",
    genres: ["瞄准弹射"],
    color: "#fdf2df",
    cover: "./games/glow-ricochet/cover.webp",
    searchAliases: ["噗通370","新游第十五辑","五星十作","Boopland 370","367"],
    locales: {
      "en": { title: "Firefly Bounce", description: "Catch a firefly’s glow and bounce into the hedgehog. Can you light every lantern in one shot?" },
      "ja": { title: "ホタルはね隊", description: "ホタルの光を借りて、壁で跳ねたらハリネズミへ。一発で全部の提灯を灯せるかな？" },
      "ko": { title: "반딧불 튕기기", description: "반딧불이에게 빛을 빌려 벽에 튕긴 뒤 고슴도치에게 전해요. 한 번에 모든 등불을 켤 수 있을까요?" },
      "fr": { title: "Ricochet luciole", description: "Emprunte la lumière de la luciole et rebondis vers le hérisson. Allumeras-tu toutes les lanternes en un tir ?" },
      "de": { title: "Leuchtflug", description: "Hol dir das Licht des Glühwürmchens und pralle von der Wand zum Igel. Schaffst du alle Laternen mit einem Schuss?" },
      "es": { title: "Rebote de luz", description: "Toma la luz de la luciérnaga y rebota hacia el erizo. ¿Puedes encender todos los faroles de un tiro?" },
      "pt-BR": { title: "Salto de Luz", description: "Pegue a luz do vaga-lume e quique na parede até o ouriço. Dá para acender todas as lanternas de uma vez?" }
    }
  },
  {
    title: "拐弯乒乓球",
    description: "横划加点侧旋，让球落台后拐进空当。接住对手的快球，再来一记变线。",
    path: "./games/spin-pong/index.html",
    compositeScore: 94.3,
    category: "动作",
    genres: ["体育运动"],
    color: "#fcf1de",
    cover: "./games/spin-pong/cover.webp",
    searchAliases: ["噗通370","新游第十五辑","五星十作","Boopland 370","368"],
    locales: {
      "en": { title: "Spin Pong", description: "Swipe sideways to bend the ball after the bounce. Pull your rival wide, then switch sides." },
      "ja": { title: "カーブ卓球", description: "横に払って、バウンド後に曲がる球を打とう。相手が動いたら逆を狙って一本！" },
      "ko": { title: "커브 탁구", description: "옆으로 밀어 공이 튄 뒤 휘게 해 보세요. 상대가 움직이면 반대쪽 빈틈을 노려요." },
      "fr": { title: "Ping à effet", description: "Balayez de côté pour faire dévier la balle au rebond. Déplacez votre adversaire et jouez à contrepied." },
      "de": { title: "Drall-Pong", description: "Wische zur Seite, damit der Ball nach dem Aufprall abdreht. Lock deinen Gegner aus der Mitte und nutze die Lücke." },
      "es": { title: "Ping con efecto", description: "Desliza de lado para que la bola gire tras el bote. Mueve a tu rival y busca el hueco." },
      "pt-BR": { title: "Pingue-pongue", description: "Deslize para o lado para a bola fazer uma curva depois do quique. Tire o adversário do centro e mire no espaço livre." }
    }
  },
  {
    title: "一路绿灯",
    description: "点灯错开放行时间，让往返的小车和穿街的巴士一路不停。",
    path: "./games/green-wave/index.html",
    compositeScore: 93.8,
    category: "策略",
    genres: ["建造规划"],
    color: "#fdf0db",
    cover: "./games/green-wave/cover.webp",
    searchAliases: ["噗通370","新游第十五辑","五星十作","Boopland 370","369"],
    locales: {
      "en": { title: "Green Wave", description: "Time the lights so cars in both directions and buses crossing the street never have to stop." },
      "ja": { title: "ずっと青信号", description: "信号のタイミングをずらして、行き帰りの車も横切るバスも止まらず通そう。" },
      "ko": { title: "초록불 행진", description: "신호를 조절해 양방향 자동차와 길을 가로지르는 버스가 멈추지 않고 지나가게 해 보세요." },
      "fr": { title: "Onde verte", description: "Règle les feux pour que les voitures dans les deux sens et les bus qui traversent passent sans s’arrêter." },
      "de": { title: "Grüne Welle", description: "Schalte die Ampeln so, dass Autos in beiden Richtungen und querende Busse ohne Halt durchkommen." },
      "es": { title: "Onda verde", description: "Ajusta los semáforos para que los coches de ida y vuelta y los buses que cruzan pasen sin parar." },
      "pt-BR": { title: "Onda verde", description: "Acerte os semáforos para os carros nos dois sentidos e os ônibus que cruzam a rua passarem sem parar." }
    }
  },
  {
    title: "拉我一把！",
    description: "两只小熊轮流抓环，荡到旗子下。和朋友一人管一只，收紧绳子摘铃铛。",
    path: "./games/tether-bears/index.html",
    compositeScore: 94.3,
    category: "动作",
    genres: ["双人同屏"],
    color: "#fdf4e2",
    cover: "./games/tether-bears/cover.webp",
    searchAliases: ["噗通370","新游第十五辑","五星十作","Boopland 370","370"],
    locales: {
      "en": { title: "Give Me a Paw!", description: "Swing two bears to the flag, one ring at a time. Share the screen with a friend and pull in the rope to collect bells." },
      "ja": { title: "ひっぱって！", description: "くまが交代で輪をつかんで旗まで進むよ。友だちと一匹ずつ動かして、ロープを引いて鈴も取ろう。" },
      "ko": { title: "당겨 줘!", description: "두 곰이 번갈아 고리를 잡고 깃발까지 가요. 친구와 한 마리씩 맡아 줄을 당겨 방울도 따 보세요." },
      "fr": { title: "La patte, vite !", description: "Deux oursons s’élancent à tour de rôle vers le drapeau. Jouez à deux sur le même écran et tirez la corde pour attraper les cloches." },
      "de": { title: "Gib mir die Tatze!", description: "Zwei Bären schwingen abwechselnd von Ring zu Ring. Spielt zu zweit an einem Bildschirm und zieht das Seil für die Glocken ein." },
      "es": { title: "¡Dame la pata!", description: "Dos ositos se turnan para llegar a la bandera. Comparte la pantalla con un amigo y tira de la cuerda para recoger campanas." },
      "pt-BR": { title: "Me dá a pata!", description: "Dois ursinhos se revezam nos aros até a bandeira. Jogue em dupla na mesma tela e puxe a corda para pegar os sinos." }
    }
  },
  // 五星十作结束
  // 新增示例（删除每行开头的 //，修改内容即可）：
  // {
  //   title: "游戏名字",
  //   description: "用一句话介绍这个小世界。",
  //   path: "./games/my-game/index.html",
  //   category: "休闲",
  //   genres: ["穿衣搭配"],
  //   color: "#eaded0"
  // },
];

// 摩登时代独立入口
window.GAME_LIST.push({
  title: "摩登时代",
  description: "用木梁、钢梁、拉索和混凝土搭高塔。逐步加重，看哪根杆件先断，测出最大稳载。",
  path: "./games/paper-tower/index.html",
  compositeScore: 93.5,
  category: "益智",
  genres: ["建造规划", "物理机关"],
  color: "#fdf2df",
  cover: "./games/paper-tower/cover.webp",
  searchAliases: ["纸塔工程师", "Paper Tower", "混凝土", "建塔", "造塔", "高塔", "承重", "塔楼", "Tower Builder"],
  locales: {
    en: { title: "Modern Times", description: "Build a tower with wood, steel, cables and concrete. Increase the load to find the first weak point and the maximum stable load." },
    ja: { title: "モダン・タイムス", description: "木材、鋼材、ケーブル、コンクリートで塔を建てよう。重りを増やし、最初に壊れる部材と耐荷重を確かめよう。" },
    ko: { title: "모던 타임스", description: "목재, 강철, 케이블과 콘크리트로 탑을 세워요. 무게를 늘리며 첫 파손 지점과 최대 하중을 확인하세요." },
    fr: { title: "Les Temps modernes", description: "Érigez une tour en bois, acier, câbles et béton. Augmentez la charge pour repérer la première rupture et mesurer sa résistance." },
    de: { title: "Moderne Zeiten", description: "Baue einen Turm mit Holz, Stahl, Seilen und Beton. Erhöhe die Last und finde die erste Schwachstelle und die maximale Traglast." },
    es: { title: "Tiempos modernos", description: "Levanta una torre con madera, acero, cables y hormigón. Aumenta el peso para descubrir el primer fallo y la carga máxima estable." },
    "pt-BR": { title: "Tempos Modernos", description: "Erga uma torre com madeira, aço, cabos e concreto. Aumente o peso para descobrir a primeira falha e a carga máxima estável." }
  }
});

// 噗通380 · 新游十作
window.GAME_LIST.push(
{
  title: "铅笔拉力赛",
  description: "点绿点穿过木栏，提前减速冲向格旗。",
  path: "./games/pencil-rally/index.html",
  compositeScore: 91.5,
  category: "益智",
  genres: ["驾驶竞速"],
  cover: "./games/pencil-rally/cover.webp",
  searchAliases: ["噗通380","新游第十六辑","Boopland 380","371"],
  locales: {
    "en": {"title":"Pencil Rally","description":"Tap green dots. Brake early to slip through the gates."},
    "ja": {"title":"えんぴつラリー","description":"緑の点を選び、早めに減速して柵を抜けよう。"},
    "ko": {"title":"연필 랠리","description":"초록 점을 눌러 미리 감속하고 울타리를 통과해요."},
    "fr": {"title":"Rallye crayon","description":"Vise les points verts et freine avant les portes."},
    "de": {"title":"Bleistift-Rallye","description":"Wähle grüne Punkte und bremse vor den Toren."},
    "es": {"title":"Rally a lápiz","description":"Toca los puntos verdes y frena antes de las vallas."},
    "pt-BR": {"title":"Rali a lápis","description":"Toque nos pontos verdes e freie antes das cercas."}
  },
  color: "#fdf2df"
},
{
  title: "吃谁变谁",
  description: "点绿框吃掉动物，接着用它的走法清盘。",
  path: "./games/mimic-feast/index.html",
  compositeScore: 91.8,
  category: "解谜",
  genres: ["棋类对弈"],
  cover: "./games/mimic-feast/cover.webp",
  searchAliases: ["噗通380","新游第十六辑","Boopland 380","372"],
  locales: {
    "en": {"title":"You Are What You Eat","description":"Eat a green target and inherit its move. Clear the board."},
    "ja": {"title":"食べて変身","description":"緑枠の動物を食べて変身し、全部食べよう。"},
    "ko": {"title":"먹고 변신","description":"초록 칸을 먹고 그 동물처럼 움직여 모두 먹어요."},
    "fr": {"title":"Croque et change","description":"Mange une cible verte et adopte son mouvement. Vide le plateau."},
    "de": {"title":"Fressen und wandeln","description":"Friss ein grünes Ziel und übernimm seinen Zug. Räume alles ab."},
    "es": {"title":"Come y cambia","description":"Come un objetivo verde, copia su paso y vacía el tablero."},
    "pt-BR": {"title":"Coma e vire","description":"Coma um alvo verde, copie seu movimento e limpe o tabuleiro."}
  },
  color: "#fdf2df"
},
{
  title: "和魔王分牌",
  description: "你先挑，魔王按箭头取牌。留一张到下轮。",
  path: "./games/demon-deal/index.html",
  compositeScore: 92.0,
  category: "策略",
  genres: ["回合战术"],
  cover: "./games/demon-deal/cover.webp",
  searchAliases: ["噗通380","新游第十六辑","Boopland 380","373"],
  locales: {
    "en": {"title":"Deal with the King","description":"Pick first. The king takes the indicated side. One card stays."},
    "ja": {"title":"魔王と山分け","description":"先に選ぼう。魔王は矢印側を取り、１枚が残る。"},
    "ko": {"title":"마왕과 카드 나누기","description":"먼저 고르면 마왕은 화살표 쪽을 가져가고 한 장이 남아요."},
    "fr": {"title":"Partage royal","description":"Choisis en premier. Le roi suit la flèche. Une carte reste."},
    "de": {"title":"Karten für den König","description":"Wähle zuerst. Der König folgt dem Pfeil. Eine Karte bleibt."},
    "es": {"title":"Trato con el rey","description":"Elige antes. El rey sigue la flecha. Queda una carta."},
    "pt-BR": {"title":"Pacto com o rei","description":"Escolha antes. O rei segue a seta. Uma carta fica."}
  },
  color: "#fdf2df"
},
{
  title: "满街都是我",
  description: "拖圆点定半程位置，发车时旧车会同时重跑。",
  path: "./games/echo-avenue/index.html",
  compositeScore: 93.0,
  category: "益智",
  genres: ["连线铺路"],
  cover: "./games/echo-avenue/cover.webp",
  searchAliases: ["噗通380","新游第十六辑","Boopland 380","374"],
  locales: {
    "en": {"title":"Rush Hour Echoes","description":"Drag the midpoint. All earlier cars replay when you launch."},
    "ja": {"title":"街じゅう自分","description":"中間点を動かそう。前の車も同時に走ります。"},
    "ko": {"title":"거리의 분신들","description":"중간점을 끌어요. 출발하면 이전 차들도 함께 달려요."},
    "fr": {"title":"Mes voitures en boucle","description":"Déplace le point médian. Les autres voitures repartent aussi."},
    "de": {"title":"Stadt der Echos","description":"Zieh den Halbzeitpunkt. Alle alten Autos fahren wieder mit."},
    "es": {"title":"Tráfico de ecos","description":"Arrastra el punto medio. Los coches anteriores vuelven a salir."},
    "pt-BR": {"title":"Trânsito de ecos","description":"Arraste o ponto do meio. Os carros anteriores saem juntos."}
  },
  color: "#fdf2df"
},
{
  title: "潮滩探宝队",
  description: "点沙格测最近贝壳的横竖步数，金圈才能挖。",
  path: "./games/shell-survey/index.html",
  compositeScore: 93.5,
  category: "解谜",
  genres: ["数字逻辑"],
  cover: "./games/shell-survey/cover.webp",
  searchAliases: ["噗通380","新游第十六辑","Boopland 380","375"],
  locales: {
    "en": {"title":"Shell Survey","description":"Probe for the nearest shell in grid steps. Dig gold rings."},
    "ja": {"title":"干潟の宝探し","description":"砂を調べて貝までの縦横の歩数を知り、金の輪を掘ろう。"},
    "ko": {"title":"갯벌 탐험대","description":"모래를 눌러 가장 가까운 조개까지 가로세로 거리를 재고 금색 고리를 파요."},
    "fr": {"title":"Trésors de marée","description":"Sonde la distance à la coquille la plus proche. Creuse les cercles dorés."},
    "de": {"title":"Muschelsuche","description":"Miss die Schritte zur nächsten Muschel. Grabe bei Goldringen."},
    "es": {"title":"Tesoros de marea","description":"Mide los pasos a la concha más cercana. Excava los aros dorados."},
    "pt-BR": {"title":"Tesouros da maré","description":"Meça os passos até a concha mais próxima. Cave nos anéis dourados."}
  },
  color: "#fdf2df"
},
{
  title: "生意一条街",
  description: "点两店交换，串起客人需求，赚到目标营业额。",
  path: "./games/chain-street/index.html",
  compositeScore: 91.3,
  category: "策略",
  genres: ["模拟经营"],
  cover: "./games/chain-street/cover.webp",
  searchAliases: ["噗通380","新游第十六辑","Boopland 380","376"],
  locales: {
    "en": {"title":"Chain Street","description":"Swap shops to chain customer needs and hit the target."},
    "ja": {"title":"お店の連鎖","description":"店を入れ替え、需要をつないで売上目標へ。"},
    "ko": {"title":"상점 거리","description":"가게 순서를 바꿔 손님의 수요를 잇고 목표를 달성해요."},
    "fr": {"title":"Rue des boutiques","description":"Échange les boutiques pour enchaîner les achats et atteindre le but."},
    "de": {"title":"Ladenstraße","description":"Tausche Läden, verbinde Wünsche und erreiche das Ziel."},
    "es": {"title":"Calle comercial","description":"Cambia tiendas para encadenar compras y alcanzar la meta."},
    "pt-BR": {"title":"Rua das lojas","description":"Troque lojas para encadear compras e atingir a meta."}
  },
  color: "#fdf2df"
},
{
  title: "冰上分家",
  description: "开始后划线送走海豹，把企鹅留在同一块冰上。",
  path: "./games/floe-slice/index.html",
  compositeScore: 90.5,
  category: "动作",
  genres: ["物理机关"],
  cover: "./games/floe-slice/cover.webp",
  searchAliases: ["噗通380","新游第十六辑","Boopland 380","377"],
  locales: {
    "en": {"title":"Floe Split","description":"Start and slice off seals. Keep all penguins together."},
    "ja": {"title":"流氷カット","description":"開始して氷を切り、アザラシを離そう。ペンギンは一緒に。"},
    "ko": {"title":"얼음 나누기","description":"시작 후 선을 그어 물범을 보내고 펭귄은 함께 남겨요."},
    "fr": {"title":"Banquise à couper","description":"Découpe la glace pour éloigner les phoques. Garde les manchots ensemble."},
    "de": {"title":"Eisscholle teilen","description":"Schneide Robben ab und halte alle Pinguine zusammen."},
    "es": {"title":"Hielo partido","description":"Corta el hielo para alejar focas y reunir a los pingüinos."},
    "pt-BR": {"title":"Divisa no gelo","description":"Corte o gelo e afaste as focas sem separar os pinguins."}
  },
  color: "#fdf2df"
},
{
  title: "斗牛小兔",
  description: "点地面放兔子，把牛和铜铃串成线，再招手。",
  path: "./games/bunny-rodeo/index.html",
  compositeScore: 89.0,
  category: "动作",
  genres: ["反应挑战"],
  cover: "./games/bunny-rodeo/cover.webp",
  searchAliases: ["噗通380","新游第十六辑","Boopland 380","378"],
  locales: {
    "en": {"title":"Bunny Rodeo","description":"Place the bunny to line up the bull and bells. Then wave."},
    "ja": {"title":"うさぎと闘牛","description":"ウサギを置いて牛と鈴を一直線にし、手を振ろう。"},
    "ko": {"title":"토끼와 황소","description":"토끼를 놓아 소와 방울을 잇고 손을 흔들어요."},
    "fr": {"title":"Rodéo lapin","description":"Place le lapin dans l’axe du taureau et des cloches, puis fais signe."},
    "de": {"title":"Hasenrodeo","description":"Richte den Hasen auf Stier und Glocken aus. Dann winke."},
    "es": {"title":"Rodeo conejil","description":"Alinea al conejo con el toro y las campanas. Haz una seña."},
    "pt-BR": {"title":"Coelho no rodeio","description":"Alinhe o coelho, o touro e os sinos. Acene."}
  },
  color: "#fdf2df"
},
{
  title: "猫爪竞拍会",
  description: "暗出爪牌争鱼，大点获胜，同点滚到下轮。",
  path: "./games/paw-auction/index.html",
  compositeScore: 90.0,
  category: "棋牌",
  genres: ["双人同屏"],
  cover: "./games/paw-auction/cover.webp",
  searchAliases: ["噗通380","新游第十六辑","Boopland 380","379"],
  locales: {
    "en": {"title":"Paw Auction","description":"Bid a paw in secret. High wins the fish. Ties roll over."},
    "ja": {"title":"ねこオークション","description":"肉球札を伏せて勝負。大きい方が魚を取り、同点は持ち越し。"},
    "ko": {"title":"냥이 경매","description":"발 카드를 몰래 내요. 높은 쪽이 이기고 비기면 이월돼요."},
    "fr": {"title":"Enchères félines","description":"Mise en secret. La plus forte patte gagne. Égalité, poissons reportés."},
    "de": {"title":"Pfotenauktion","description":"Biete verdeckt. Höher gewinnt. Gleichstand lässt den Topf wachsen."},
    "es": {"title":"Subasta gatuna","description":"Puja en secreto. La mayor gana. Los empates acumulan peces."},
    "pt-BR": {"title":"Leilão felino","description":"Aposte em segredo. A maior leva os peixes. Empates acumulam."}
  },
  color: "#fdf2df"
},
{
  title: "积木两面画",
  description: "点格子搭积木，让每列和每行的最高点贴合虚线。",
  path: "./games/twin-blocks/index.html",
  compositeScore: 90.5,
  category: "益智",
  genres: ["建造规划"],
  cover: "./games/twin-blocks/cover.webp",
  searchAliases: ["噗通380","新游第十六辑","Boopland 380","380"],
  locales: {
    "en": {"title":"Twin Silhouettes","description":"Tap to build. Match the dashed heights in every column and row."},
    "ja": {"title":"積み木の両面絵","description":"マスに積み、縦横の最高点を点線に合わせよう。"},
    "ko": {"title":"두 얼굴 블록","description":"칸을 눌러 열과 행의 최고점을 점선에 맞춰요."},
    "fr": {"title":"Deux silhouettes","description":"Empile pour aligner les hauteurs des lignes et colonnes sur les pointillés."},
    "de": {"title":"Zwei Ansichten","description":"Stapele, bis die Höhen aller Reihen und Spalten die Striche treffen."},
    "es": {"title":"Dos siluetas","description":"Apila para ajustar la altura de filas y columnas al trazo."},
    "pt-BR": {"title":"Duas silhuetas","description":"Empilhe até a altura das linhas e colunas seguir o tracejado."}
  },
  color: "#fdf2df"
}
);

// 噗通396 · 第十七辑
window.GAME_LIST.push(
{
  title: "车尾变车头",
  description: "接一只小鸡，多一节车厢，车尾变车头。算好最短路，接齐回黄站。",
  path: "./games/switchback-train/index.html",
  compositeScore: 93.8,
  category: "解谜",
  genres: ["推箱滑块"],
  cover: "./games/switchback-train/cover.webp",
  searchAliases: ["噗通396","新游第十七辑","Boopland 396","382"],
  locales: {
    "en": {"title":"Switchback Train","description":"Each chick adds a car and puts the tail in front. Find the shortest way back to the yellow station."},
    "ja": {"title":"しっぽが先頭","description":"ひよこを乗せると一両増えて最後尾が先頭に。全員で黄色い駅へ最短ルートを走ろう。"},
    "ko": {"title":"꼬리가 기관차","description":"병아리를 태우면 열차가 길어지고 꼬리가 앞이 돼요. 모두 태워 최단 거리로 노란 역까지 가요."},
    "fr": {"title":"Train réversible","description":"À chaque poussin, le train s’allonge et la queue passe en tête. Ramène tout le monde à la gare jaune au plus court."},
    "de": {"title":"Kehrtwende","description":"Mit jedem Küken wächst der Zug und das Ende wird zur Spitze. Bring alle auf kürzestem Weg zum gelben Bahnhof."},
    "es": {"title":"Tren reversible","description":"Con cada pollito, el tren crece y la cola pasa delante. Lleva a todos a la estación amarilla por la ruta más corta."},
    "pt-BR": {"title":"Trem reversível","description":"A cada pintinho, o trem cresce e a cauda vira a frente. Leve todos à estação amarela pelo caminho mais curto."}
  },
  color: "#fcf2df"
},
{
  title: "谁快谁再挑",
  description: "和狐狸分水果，累计用时少的先挑。抢高分，还是留一手凑对？",
  path: "./games/fruit-tempo/index.html",
  compositeScore: 94.3,
  category: "策略",
  genres: ["回合战术","双人同屏"],
  cover: "./games/fruit-tempo/cover.webp",
  searchAliases: ["噗通396","新游第十七辑","Boopland 396","383"],
  locales: {
    "en": {"title":"Quick Picks","description":"Share fruit with Fox. Less time spent gets the next pick. Grab points or save a pair?"},
    "ja": {"title":"早いほうがもう一口","description":"キツネと果物選び。合計時間が短い方から選べるよ。高得点か、ペア狙いか？"},
    "ko": {"title":"빠르면 한 입 더","description":"여우와 과일을 나눠요. 누적 시간이 짧으면 먼저 골라요. 점수를 챙길까요, 짝을 노릴까요?"},
    "fr": {"title":"À toi de croquer","description":"Partage les fruits avec Renard. Le temps total le plus court joue. Des points ou une paire ?"},
    "de": {"title":"Schnell geschnappt","description":"Teile Obst mit Fuchs. Wer weniger Zeit braucht, ist dran. Punkte sichern oder ein Paar bilden?"},
    "es": {"title":"El más rápido repite","description":"Comparte fruta con Zorro. El menor tiempo total elige. ¿Puntos o una pareja?"},
    "pt-BR": {"title":"Quem é rápido repete","description":"Divida frutas com a Raposa. O menor tempo total joga. Pontos ou um par?"}
  },
  color: "#fdf1dc"
},
{
  title: "一网打尽",
  description: "拖动网绳圈住鱼群，绕开红蟹，松手一网收齐。",
  path: "./games/shoal-loop/index.html",
  compositeScore: 93.0,
  category: "动作",
  genres: ["反应挑战"],
  cover: "./games/shoal-loop/cover.webp",
  searchAliases: ["噗通396","新游第十七辑","Boopland 396","384"],
  locales: {
    "en": {"title":"Shoal Loop","description":"Loop the rope around a shoal, dodge the crabs and release to haul it in."},
    "ja": {"title":"ひと網びより","description":"魚の群れを囲んで赤いカニをよけ、指を離して一気に捕まえよう。"},
    "ko": {"title":"한 그물 가득","description":"물고기 떼를 둘러싸고 빨간 게를 피해 손을 떼면 한 그물 가득!"},
    "fr": {"title":"Coup de filet","description":"Entoure les poissons, évite les crabes rouges et lâche pour fermer le filet."},
    "de": {"title":"Ein Netz voll","description":"Umschließe den Schwarm, meide rote Krebse und lass los, um das Netz zuzuziehen."},
    "es": {"title":"De un lance","description":"Rodea los peces, esquiva los cangrejos rojos y suelta para cerrar la red."},
    "pt-BR": {"title":"Uma só rede","description":"Cerque os peixes, desvie dos caranguejos vermelhos e solte para fechar a rede."}
  },
  color: "#fdf1da"
},
{
  title: "叠罗汉赛跑",
  description: "轮流给三只动物分步数，让橘猫搭上顺风车，在最前一摞的顶上夺冠。",
  path: "./games/piggyback-rally/index.html",
  compositeScore: 92.0,
  category: "策略",
  genres: ["回合战术"],
  cover: "./games/piggyback-rally/cover.webp",
  searchAliases: ["噗通396","新游第十七辑","Boopland 396","385"],
  locales: {
    "en": {"title":"Piggyback Rally","description":"Assign each move to a runner. Give Cat a lift to the top of the leading stack."},
    "ja": {"title":"おんぶレース","description":"３匹に歩数を振り分けて、茶トラを仲間の背中に乗せよう。先頭の一番上なら優勝！"},
    "ko": {"title":"업고 달리기","description":"세 동물에게 걸음 수를 나눠 줘요. 냥이가 친구 등에 올라타 선두 맨 위에서 우승하도록 도와주세요."},
    "fr": {"title":"Course à dos d’ami","description":"Distribue les pas aux trois amis. Fais grimper Minou au sommet de la pile de tête."},
    "de": {"title":"Huckepackrennen","description":"Verteile die Schritte auf drei Tiere. Lass Katze ganz vorn auf dem höchsten Platz mitreiten."},
    "es": {"title":"Carrera a cuestas","description":"Reparte los pasos entre tres amigos. Lleva a Gato a lo alto de la pila que va primera."},
    "pt-BR": {"title":"Corrida nas costas","description":"Divida os passos entre três amigos. Leve Gato de carona até o topo da pilha da frente."}
  },
  color: "#faf2df"
},
{
  title: "这招送你了",
  description: "白兔和狐狸抢渡对岸，每走一步，刚用过的招式就送给对手。",
  path: "./games/gift-a-move/index.html",
  compositeScore: 94.3,
  category: "棋牌",
  genres: ["棋类对弈","双人同屏"],
  cover: "./games/gift-a-move/cover.webp",
  searchAliases: ["噗通396","新游第十七辑","Boopland 396","386"],
  locales: {
    "en": {"title":"This Move Is Yours","description":"Race to the far bank. Every move you play goes straight to your rival."},
    "ja": {"title":"この技あげる","description":"白うさぎときつねが対岸を目指すよ。使った技の札はすぐ相手の手に。"},
    "ko": {"title":"이 수는 네 거야","description":"토끼와 여우의 강 건너기 대결! 쓴 카드는 곧바로 상대에게 넘어가요."},
    "fr": {"title":"À toi ce coup","description":"Lapin et Renard foncent vers l’autre rive. Chaque carte jouée passe à l’adversaire."},
    "de": {"title":"Dein Zug, mein Zug","description":"Hase und Fuchs wollen ans andere Ufer. Jede gespielte Karte wechselt die Seite."},
    "es": {"title":"Te regalo la jugada","description":"Conejo y Zorro corren a la otra orilla. Cada carta jugada pasa al rival."},
    "pt-BR": {"title":"Essa jogada é sua","description":"Coelho e Raposa correm até a outra margem. Cada carta usada passa para o rival."}
  },
  color: "#fdf2df"
},
{
  title: "踢走小炸弹",
  description: "把炸弹踢到小怪身边，趁十字火花炸开前躲到安全格。",
  path: "./games/fuse-kick/index.html",
  compositeScore: 93.8,
  category: "解谜",
  genres: ["推箱滑块","物理机关"],
  cover: "./games/fuse-kick/cover.webp",
  searchAliases: ["噗通396","新游第十七辑","Boopland 396","387"],
  locales: {
    "en": {"title":"Kick the Bomb","description":"Kick bombs next to the monsters and dodge the cross-shaped blasts."},
    "ja": {"title":"爆弾キック","description":"爆弾をモンスターのそばへ蹴って、十字の爆風をかわそう。"},
    "ko": {"title":"폭탄 킥","description":"몬스터 옆으로 폭탄을 차고 십자 폭발을 피해요."},
    "fr": {"title":"Bombe en jeu","description":"Envoie les bombes près des monstres et évite les explosions en croix."},
    "de": {"title":"Bombenkick","description":"Kick Bomben zu den Monstern und weiche den kreuzförmigen Explosionen aus."},
    "es": {"title":"Patea la bomba","description":"Chuta las bombas hacia los monstruos y esquiva las explosiones en cruz."},
    "pt-BR": {"title":"Chute a bomba","description":"Chute as bombas para perto dos monstros e escape das explosões em cruz."}
  },
  color: "#fdf2df"
},
{
  title: "星星追着我",
  description: "拖动白兔收亮星，星星沿前进方向飞出。快躲开反弹回来的红星！",
  path: "./games/comet-tail/index.html",
  compositeScore: 93.0,
  category: "动作",
  genres: ["跳跃闪避"],
  cover: "./games/comet-tail/cover.webp",
  searchAliases: ["噗通396","新游第十七辑","Boopland 396","388"],
  locales: {
    "en": {"title":"Stars on My Tail","description":"Guide the rabbit to each bright star. It flies off in your direction and bounces back. Dodge it!"},
    "ja": {"title":"追いかけ星","description":"白うさぎをドラッグして光る星を集めよう。進んだ向きに飛び出し、跳ね返る赤い星に気をつけて！"},
    "ko": {"title":"별이 따라와요","description":"흰 토끼를 끌어 빛나는 별을 모아요. 달리던 방향으로 날아가 벽에 튕긴 빨간 별을 피하세요!"},
    "fr": {"title":"À mes trousses","description":"Guide le lapin vers chaque étoile. Elle file dans ton élan et rebondit. Esquive-la !"},
    "de": {"title":"Sternenjagd","description":"Zieh den Hasen zum hellen Stern. Er fliegt in Laufrichtung davon und prallt zurück. Weiche aus!"},
    "es": {"title":"Me siguen las estrellas","description":"Guía al conejo hacia cada estrella. Saldrá en tu dirección y rebotará. ¡Esquívala!"},
    "pt-BR": {"title":"Estrelas atrás de mim","description":"Leve o coelho até cada estrela. Ela segue sua direção e volta ao bater na parede. Desvie!"}
  },
  color: "#fcf2df"
},
{
  title: "路牌搬家",
  description: "路牌只能搬，不能转。挪一块牌，让交叉路口的小动物各自找到食物。",
  path: "./games/signpost-shuffle/index.html",
  compositeScore: 94.3,
  category: "解谜",
  genres: ["连线铺路"],
  cover: "./games/signpost-shuffle/cover.webp",
  searchAliases: ["噗通396","新游第十七辑","Boopland 396","389"],
  locales: {
    "en": {"title":"Signpost Shuffle","description":"Move signs without turning them. Guide each traveler through the crossing to their own food."},
    "ja": {"title":"道しるべのお引っ越し","description":"向きを変えずに看板を動かそう。交差点で動物たちをそれぞれの好物へ案内してね。"},
    "ko": {"title":"이정표 옮기기","description":"이정표를 돌리지 않고 옮겨서 갈림길의 동물들이 각자 먹이를 찾도록 도와주세요."},
    "fr": {"title":"Panneaux en balade","description":"Déplace les panneaux sans les tourner. Au croisement, guide chaque animal vers son repas."},
    "de": {"title":"Wegweiserwechsel","description":"Versetze Schilder, ohne sie zu drehen. Führe jedes Tier an der Kreuzung zu seinem Futter."},
    "es": {"title":"Señales viajeras","description":"Mueve las señales sin girarlas. Guía a cada animal por el cruce hasta su comida."},
    "pt-BR": {"title":"Placas em viagem","description":"Mova as placas sem girá-las. Guie cada animal pelo cruzamento até sua comida."}
  },
  color: "#fdf2df"
},
{
  title: "飞盘等我",
  description: "拖出穿星弧线，松手投盘。看准时机，让小狗跃起接住！",
  path: "./games/fetch-flight/index.html",
  compositeScore: 92.0,
  category: "动作",
  genres: ["瞄准弹射","体育运动","反应挑战"],
  cover: "./games/fetch-flight/cover.webp",
  searchAliases: ["噗通396","新游第十七辑","Boopland 396","390"],
  locales: {
    "en": {"title":"Wait Up, Disc!","description":"Drag an arc through the stars. Release the disc and time your pup’s leap!"},
    "ja": {"title":"フリスビー、待って！","description":"星を通る弧を描いて投げよう。タイミングよく子犬をジャンプさせてキャッチ！"},
    "ko": {"title":"원반아, 기다려!","description":"별을 잇는 궤적을 그려 원반을 던지고, 강아지를 제때 점프시켜 받아요!"},
    "fr": {"title":"Attends-moi !","description":"Trace une courbe à travers les étoiles, lance le disque et fais sauter le chiot au bon moment !"},
    "de": {"title":"Warte, Scheibe!","description":"Wirf die Scheibe durch die Sterne und lass den Welpen im richtigen Moment springen!"},
    "es": {"title":"¡Espera, disco!","description":"Traza un arco entre las estrellas, lanza el disco y haz saltar al cachorro a tiempo."},
    "pt-BR": {"title":"Espera, disco!","description":"Trace uma curva pelas estrelas, lance o disco e faça o cãozinho pular na hora certa!"}
  },
  color: "#fdf2df"
},
{
  title: "末班车追踪令",
  description: "按票根追踪狐狸，不能立即折返。哪一站是它唯一的终点？",
  path: "./games/last-stop-clues/index.html",
  compositeScore: 91.8,
  category: "解谜",
  genres: ["侦探推理"],
  cover: "./games/last-stop-clues/cover.webp",
  searchAliases: ["噗通396","新游第十七辑","Boopland 396","391"],
  locales: {
    "en": {"title":"Last Stop Sleuth","description":"Follow the fox’s tickets without turning straight back. Which stop is the only possible destination?"},
    "ja": {"title":"終電の追跡令","description":"切符の順にキツネを追おう。すぐに引き返さず着ける、たった一つの終点は？"},
    "ko": {"title":"막차 추적 작전","description":"표 순서대로 여우를 쫓아요. 바로 되돌아가지 않고 갈 수 있는 유일한 도착역은 어디일까요?"},
    "fr": {"title":"La piste du dernier train","description":"Suis les billets du renard sans faire demi-tour. Quelle est sa seule destination possible ?"},
    "de": {"title":"Spur zum letzten Zug","description":"Folge den Tickets des Fuchses, ohne direkt umzukehren. Welche Endstation kommt infrage?"},
    "es": {"title":"Tras el último tren","description":"Sigue los billetes del zorro sin dar media vuelta. ¿Cuál es la única parada final posible?"},
    "pt-BR": {"title":"Na pista do último trem","description":"Siga os bilhetes da raposa sem dar meia-volta. Qual é a única estação final possível?"}
  },
  color: "#fbf0df"
},
{
  title: "饼干岛争夺战",
  description: "白兔一跳，身后饼干就碎了。抢在狐狸前断桥，把巧克力留在自己的岛上。",
  path: "./games/biscuit-isles/index.html",
  compositeScore: 94.3,
  category: "策略",
  genres: ["回合战术","双人同屏"],
  cover: "./games/biscuit-isles/cover.webp",
  searchAliases: ["噗通396","新游第十七辑","Boopland 396","392"],
  locales: {
    "en": {"title":"Biscuit Isles","description":"Every hop breaks a biscuit. Cut off the fox and keep the chocolate on your island."},
    "ja": {"title":"ビスケット島争奪戦","description":"白うさぎが跳ぶと後ろのビスケットが割れるよ。キツネより先に橋を落としてチョコを守ろう。"},
    "ko": {"title":"비스킷 섬 쟁탈전","description":"토끼가 뛰면 뒤에 남은 비스킷이 깨져요. 여우보다 먼저 다리를 끊고 초콜릿을 지켜요."},
    "fr": {"title":"Îles biscuits","description":"Chaque bond brise un biscuit. Coupe la route au renard pour garder le chocolat sur ton île."},
    "de": {"title":"Keksinseln","description":"Bei jedem Hüpfer bricht ein Keks. Schneide dem Fuchs den Weg ab und behalte die Schokolade auf deiner Insel."},
    "es": {"title":"Islas de galleta","description":"Cada salto rompe una galleta. Corta el paso al zorro y deja el chocolate en tu isla."},
    "pt-BR": {"title":"Ilhas de biscoito","description":"Cada salto quebra um biscoito. Corte o caminho da raposa e fique com o chocolate na sua ilha."}
  },
  color: "#faf2df"
},
{
  title: "篮筐接力",
  description: "左右拖筐，用落点改变下一跳。依次碰亮金星，最后稳稳接住球。",
  path: "./games/rebound-hoop/index.html",
  compositeScore: 91.3,
  category: "动作",
  genres: ["反应挑战","双人同屏"],
  cover: "./games/rebound-hoop/cover.webp",
  searchAliases: ["噗通396","新游第十七辑","Boopland 396","393"],
  locales: {
    "en": {"title":"Hoop Relay","description":"Drag the hoop to steer each bounce. Hit the stars in order, then make one last catch."},
    "ja": {"title":"バスケリレー","description":"左右に動かし、受ける位置で跳ねる方向を変えよう。順番に星を集めて最後にもう一度キャッチ！"},
    "ko": {"title":"바구니 릴레이","description":"바구니를 끌어 공이 튀는 방향을 바꿔요. 별을 순서대로 모으고 마지막 공까지 받아요."},
    "fr": {"title":"Relais au panier","description":"Fais glisser le panier pour guider chaque rebond. Touche les étoiles dans l’ordre, puis rattrape le ballon."},
    "de": {"title":"Korb-Staffel","description":"Verschiebe den Korb und lenke jeden Sprung. Triff die Sterne der Reihe nach und fange den Ball zum Schluss."},
    "es": {"title":"Relevo de aros","description":"Mueve el aro para dirigir cada rebote. Toca las estrellas en orden y atrapa el balón al final."},
    "pt-BR": {"title":"Revezamento de cestas","description":"Arraste a cesta para guiar cada rebote. Toque as estrelas em ordem e pegue a bola no fim."}
  },
  color: "#fcf2df"
},
{
  title: "蚂蚁搬饼干",
  description: "固定一只蚂蚁，让另一端转个直角。绕开石头，摘齐草莓，把饼干抬回家。",
  path: "./games/cookie-carriers/index.html",
  compositeScore: 92.5,
  category: "解谜",
  genres: ["推箱滑块","物理机关"],
  cover: "./games/cookie-carriers/cover.webp",
  searchAliases: ["噗通396","新游第十七辑","Boopland 396","394"],
  locales: {
    "en": {"title":"Cookie Carriers","description":"Keep one ant still and swing the other a quarter turn. Dodge rocks, gather the berries and carry the cookie home."},
    "ja": {"title":"アリのクッキー運び","description":"片方のアリを軸にして90度回転。石をよけていちごを集め、クッキーを巣へ運ぼう。"},
    "ko": {"title":"개미의 쿠키 배달","description":"한 개미를 축으로 다른 개미를 90도 돌려요. 돌을 피해 딸기를 모으고 쿠키를 집으로 옮겨요."},
    "fr": {"title":"Fourmis gourmandes","description":"Une fourmi reste fixe, l’autre pivote d’un quart de tour. Évite les pierres, cueille les fraises et rapporte le biscuit."},
    "de": {"title":"Keksameisen","description":"Eine Ameise steht, die andere dreht sich um 90 Grad. Weiche Steinen aus, sammle Erdbeeren und bring den Keks heim."},
    "es": {"title":"Hormigas y galletas","description":"Fija una hormiga y gira la otra 90 grados. Evita las piedras, recoge las fresas y lleva la galleta a casa."},
    "pt-BR": {"title":"Formigas e biscoitos","description":"Fixe uma formiga e gire a outra 90 graus. Desvie das pedras, colha os morangos e leve o biscoito para casa."}
  },
  color: "#fdf2df"
},
{
  title: "流星锤小兔",
  description: "拖着小兔跑，急转弯甩亮链锤，一口气扫掉追兵。",
  path: "./games/meteor-hare/index.html",
  compositeScore: 93.5,
  category: "动作",
  genres: ["反应挑战"],
  cover: "./games/meteor-hare/cover.webp",
  searchAliases: ["噗通396","新游第十七辑","Boopland 396","395"],
  locales: {
    "en": {"title":"Meteor Hare","description":"Drag to run. Turn sharply to light up the flail and sweep your pursuers away."},
    "ja": {"title":"流星ハンマーうさぎ","description":"うさぎを走らせ、急カーブで鉄球を光らせて追っ手を一掃しよう。"},
    "ko": {"title":"유성추 토끼","description":"토끼를 드래그해 달리다 급회전해서 빛나는 추로 추격자를 쓸어버려요."},
    "fr": {"title":"Lapin météore","description":"Fais courir le lapin et vire sec pour allumer son fléau et balayer ses poursuivants."},
    "de": {"title":"Meteorhase","description":"Zieh den Hasen um enge Kurven. Mit der glühenden Kugel fegst du die Verfolger weg."},
    "es": {"title":"Conejo meteoro","description":"Arrastra al conejo y gira de golpe para encender la bola y barrer a tus perseguidores."},
    "pt-BR": {"title":"Coelho meteoro","description":"Arraste o coelho e faça uma curva brusca para acender a bola e varrer os perseguidores."}
  },
  color: "#fcf2df"
},
{
  title: "宝剑用到零",
  description: "点相邻小怪，一路不回头。剑力正好归零，才能拔出下一把。",
  path: "./games/blade-to-zero/index.html",
  compositeScore: 93.0,
  category: "解谜",
  genres: ["数字逻辑","连线铺路"],
  cover: "./games/blade-to-zero/cover.webp",
  searchAliases: ["噗通396","新游第十七辑","Boopland 396","396"],
  locales: {
    "en": {"title":"Blade to Zero","description":"Strike adjacent monsters without backtracking. Hit zero to draw the next blade."},
    "ja": {"title":"剣をゼロまで","description":"後戻りせず、隣の魔物を倒そう。剣力がぴったりゼロで次の剣へ。"},
    "ko": {"title":"검을 0까지","description":"되돌아가지 않고 이웃한 몬스터를 쓰러뜨리세요. 검력이 0이 되면 다음 검을 꺼내요."},
    "fr": {"title":"Lame à zéro","description":"Bats les monstres voisins sans revenir sur tes pas. À zéro, change de lame."},
    "de": {"title":"Klinge auf null","description":"Besiege benachbarte Monster, ohne umzukehren. Bei null ziehst du die nächste Klinge."},
    "es": {"title":"Espada a cero","description":"Ataca a los monstruos vecinos sin volver atrás. Al llegar a cero sacas la siguiente espada."},
    "pt-BR": {"title":"Espada a zero","description":"Ataque os monstros vizinhos sem voltar atrás. Ao zerar a força, saque a próxima espada."}
  },
  color: "#fdf2df"
}
);
// 第十七辑结束

// 噗通406 · 立体十作第二辑
window.GAME_LIST.push(
{
  title: "翻屋找鱼干",
  description: "翻转纸盒，抓住软垫让木柜先落下。再松开猫爪，踩着柜子吃鱼干。",
  path: "./games/flip-room/index.html",
  compositeScore: 92.5,
  category: "解谜",
  genres: ["3D休闲","物理机关"],
  cover: "./games/flip-room/cover.webp",
  searchAliases: ["噗通406","立体二辑","3D第二辑","新游第十八辑","Boopland 406","397"],
  locales: {
    "en": {"title":"Flip for Fish","description":"Roll the room and grip the mat. Let the dresser fall first, then land on it for a fish treat."},
    "ja": {"title":"くるりんおさかな探し","description":"マットをつかんで部屋をくるり。先に落ちたたんすに着地して、おさかなをゲット！"},
    "ko": {"title":"방을 돌려 생선 찾기","description":"매트를 잡고 방을 돌려 서랍장부터 떨어뜨려요. 발을 놓고 서랍장에 착지해 생선을 먹어요."},
    "fr": {"title":"Le chat renversant","description":"Accrochez-vous au tapis et faites basculer la pièce. Lâchez prise pour atterrir sur la commode et attraper le poisson."},
    "de": {"title":"Fisch im Drehzimmer","description":"Krall dich an der Matte fest und dreh das Zimmer. Lass den Schrank zuerst fallen und lande darauf, um den Fisch zu erwischen."},
    "es": {"title":"Gira y pesca","description":"Agárrate a la alfombra y gira la habitación. Deja caer la cómoda y suéltate para atrapar el pescado."},
    "pt-BR": {"title":"Gire e pesque","description":"Segure o tapete e gire o quarto. Deixe a cômoda cair primeiro e solte as patas para pegar o peixe."}
  },
  color: "#faf2df"
},
{
  title: "企鹅造雪道",
  description: "堆起外弯、挖出雪槽，让小企鹅跃过水洼，吃齐小鱼穿过红旗。",
  path: "./games/penguin-slope/index.html",
  compositeScore: 94.3,
  category: "益智",
  genres: ["3D休闲","物理机关","手工创作"],
  cover: "./games/penguin-slope/cover.webp",
  searchAliases: ["噗通406","立体二辑","3D第二辑","新游第十八辑","Boopland 406","398"],
  locales: {
    "en": {"title":"Penguin Slopes","description":"Sculpt turns, dig grooves and build ramps. Catch every fish on the way to the red flags."},
    "ja": {"title":"ペンギンの雪道づくり","description":"雪を盛り、溝を掘ってジャンプ台を作ろう。魚を全部集めて赤い旗の間を滑り抜けよう。"},
    "ko": {"title":"펭귄 눈길 만들기","description":"눈을 쌓고 홈과 점프대를 만들어 보세요. 물고기를 모두 모아 빨간 깃발 사이로 미끄러져요."},
    "fr": {"title":"Piste de manchot","description":"Façonne des virages et des tremplins pour attraper tous les poissons avant les drapeaux rouges."},
    "de": {"title":"Pinguinpiste","description":"Forme Kurven, Mulden und Rampen aus Schnee. Sammle alle Fische und flitze zwischen den roten Fahnen hindurch."},
    "es": {"title":"Pista de pingüinos","description":"Moldea curvas y rampas en la nieve. Atrapa todos los peces y cruza entre las banderas rojas."},
    "pt-BR": {"title":"Pista do Pinguim","description":"Molde curvas e rampas na neve. Pegue todos os peixes e passe entre as bandeiras vermelhas."}
  },
  color: "#fdeed6"
},
{
  title: "摇摇动物船",
  description: "给小动物排好座。下一站大象下船，小船还稳得住吗？",
  path: "./games/animal-ferry/index.html",
  compositeScore: 91.3,
  category: "益智",
  genres: ["3D休闲","物理机关"],
  cover: "./games/animal-ferry/cover.webp",
  searchAliases: ["噗通406","立体二辑","3D第二辑","新游第十八辑","Boopland 406","399"],
  locales: {
    "en": {"title":"Rocking Ferry","description":"Seat the animals and keep the boat steady. What happens when Elephant gets off?"},
    "ja": {"title":"ゆらゆら動物船","description":"動物たちの席を決めよう。次の港でゾウが降りても、船は傾かないかな？"},
    "ko": {"title":"흔들흔들 동물 배","description":"동물들의 자리를 정해 주세요. 다음 부두에서 코끼리가 내려도 배가 균형을 잡을까요?"},
    "fr": {"title":"Drôle de traversée","description":"Place les animaux à bord. Le bateau gardera-t-il son équilibre quand l’éléphant descendra ?"},
    "de": {"title":"Tiere an Bord","description":"Verteile die Tiere auf die Plätze. Bleibt das Boot im Gleichgewicht, wenn der Elefant aussteigt?"},
    "es": {"title":"Barquito animal","description":"Sienta a los animales. ¿Seguirá estable el barco cuando baje el elefante?"},
    "pt-BR": {"title":"Barquinho animal","description":"Escolha os lugares dos bichos. O barco vai se equilibrar quando o elefante descer?"}
  },
  color: "#fcf1dd"
},
{
  title: "弧线任意球",
  description: "一划踢出弧线，绕开人墙攻破狐狸门将的十指关。也能两人轮流摆墙、射门。",
  path: "./games/curve-kick/index.html",
  compositeScore: 95.0,
  category: "动作",
  genres: ["3D休闲","体育运动","双人同屏"],
  cover: "./games/curve-kick/cover.webp",
  searchAliases: ["噗通406","立体二辑","3D第二辑","新游第十八辑","Boopland 406","400"],
  locales: {
    "en": {"title":"Curling Free Kick","description":"Curl a shot around the wall and past the fox keeper. Take turns setting the wall and shooting with a friend."},
    "ja": {"title":"カーブフリーキック","description":"ひと筆で壁をかわし、キツネのキーパーからゴールを奪おう。ふたりで交代しながら対戦も。"},
    "ko": {"title":"커브 프리킥","description":"손끝으로 수비벽을 감아 차고 여우 골키퍼를 뚫으세요. 둘이 번갈아 벽을 세우고 슛을 날려도 좋아요."},
    "fr": {"title":"Coup franc brossé","description":"Contournez le mur et trompez le renard dans les buts. À deux, placez le mur et tirez à tour de rôle."},
    "de": {"title":"Bananenfreistoß","description":"Dreh den Ball um die Mauer und am Fuchs vorbei ins Tor. Zu zweit stellt ihr abwechselnd die Mauer und schießt."},
    "es": {"title":"Tiro libre con efecto","description":"Rodea la barrera y bate al zorro portero. En pareja, tú y tu rival os turnáis para colocar la barrera y tirar."},
    "pt-BR": {"title":"Falta com efeito","description":"Faça a curva contornar a barreira e vencer a raposa no gol. Em dupla, alternem entre montar a barreira e chutar."}
  },
  color: "#fcf0d9"
},
{
  title: "树屋小火车",
  description: "转动木轨接上坡道，等车尾离开，再把包裹送到树屋各站。",
  path: "./games/tree-train/index.html",
  compositeScore: 93.0,
  category: "解谜",
  genres: ["3D休闲","连线铺路"],
  cover: "./games/tree-train/cover.webp",
  searchAliases: ["噗通406","立体二辑","3D第二辑","新游第十八辑","Boopland 406","401"],
  locales: {
    "en": {"title":"Treehouse Express","description":"Turn the tracks, wait for the last car to clear and deliver parcels around the tree."},
    "ja": {"title":"ツリーハウス鉄道","description":"木の線路を回して坂をつなぎ、最後尾が抜けたら次の駅へ荷物を届けよう。"},
    "ko": {"title":"나무집 꼬마 기차","description":"나무 선로를 돌려 경사로를 잇고 꼬리칸이 빠지면 다음 역으로 배달해요."},
    "fr": {"title":"Le train des cimes","description":"Reliez les rampes et livrez les colis en surveillant le dernier wagon."},
    "de": {"title":"Baumhaus-Express","description":"Dreh die Gleise und bring Pakete zu den Baumhäusern. Behalte den letzten Wagen im Blick."},
    "es": {"title":"Tren del árbol","description":"Gira las vías y reparte paquetes sin perder de vista el último vagón."},
    "pt-BR": {"title":"Trem da árvore","description":"Gire os trilhos e entregue encomendas sem perder de vista o último vagão."}
  },
  color: "#fdf0de"
},
{
  title: "榫卯动物园",
  description: "横栓挪半格，兔耳立起来。转动木雕，解开咬合的榫齿，再试着装回去。",
  path: "./games/woodlock-zoo/index.html",
  compositeScore: 93.8,
  category: "解谜",
  genres: ["3D休闲","推箱滑块","物理机关"],
  cover: "./games/woodlock-zoo/cover.webp",
  searchAliases: ["噗通406","立体二辑","3D第二辑","新游第十八辑","Boopland 406","402"],
  locales: {
    "en": {"title":"Woodlock Zoo","description":"Slide the latch one notch to raise the rabbit’s ears. Turn each wooden toy, free the joints and fit them back together."},
    "ja": {"title":"木組み動物園","description":"横棒を半マスずらすと、ウサギの耳がぴん。木彫りを回して組み木を解き、もう一度組み直そう。"},
    "ko": {"title":"나무 동물원","description":"빗장을 반 칸 밀어 토끼 귀를 세워 보세요. 나무 동물을 돌려 맞물린 장부를 풀고 다시 조립하세요."},
    "fr": {"title":"Zoo en bois","description":"Un cran de plus et les oreilles du lapin se dressent. Tourne les animaux en bois, libère les tenons et remonte le tout."},
    "de": {"title":"Holztierpark","description":"Ein Ruck am Riegel und die Hasenohren stehen auf. Drehe die Holztiere, löse die Zapfen und füge sie wieder ein."},
    "es": {"title":"Zoo de madera","description":"Desliza el pestillo un punto para alzar las orejas del conejo. Gira los animales de madera, libera los encajes y vuelve a armarlos."},
    "pt-BR": {"title":"Zoo de madeira","description":"Mova a trava uma marca para erguer as orelhas do coelho. Gire os bichos de madeira, solte os encaixes e monte tudo de novo."}
  },
  color: "#fbf1de"
},
{
  title: "宝石切磨师",
  description: "转动透明原石，切去裂纹、留下星芯，再把亲手琢出的宝石镶成首饰。",
  path: "./games/gem-cut/index.html",
  compositeScore: 94.3,
  category: "益智",
  genres: ["3D休闲","手工创作"],
  cover: "./games/gem-cut/cover.webp",
  searchAliases: ["噗通406","立体二辑","3D第二辑","新游第十八辑","Boopland 406","403"],
  locales: {
    "en": {"title":"Gem Cutter","description":"Turn the crystal, cut away cracks and protect its stars. Set your finished gem in a piece of jewelry."},
    "ja": {"title":"宝石研磨師","description":"原石を回して星を残し、ヒビを切り取ろう。自分で磨いた宝石をアクセサリーに。"},
    "ko": {"title":"보석 세공사","description":"원석을 돌려 별을 지키고 균열을 잘라 내세요. 직접 다듬은 보석을 장신구로 만들어 보세요."},
    "fr": {"title":"Joaillier","description":"Faites tourner la pierre, ôtez les fissures et préservez les étoiles. Montez votre gemme en bijou."},
    "de": {"title":"Edelsteinschliff","description":"Drehe den Kristall und entferne die Risse. Bewahre die Sterne und fasse deinen Stein zu einem Schmuckstück."},
    "es": {"title":"Tallagemas","description":"Gira el cristal y corta las grietas sin tocar las estrellas. Engasta tu gema para crear una joya."},
    "pt-BR": {"title":"Lapidador","description":"Gire o cristal e remova as fendas sem cortar as estrelas. Transforme a gema lapidada em uma joia."}
  },
  color: "#fdf0dd"
},
{
  title: "隧道滑板猫",
  description: "踩着滑板绕上管壁，瞄准爪印一跃，抢在自己的影子前冲过终点。",
  path: "./games/tube-kitty/index.html",
  compositeScore: 94.3,
  category: "动作",
  genres: ["3D休闲","驾驶竞速","跳跃闪避"],
  cover: "./games/tube-kitty/cover.webp",
  searchAliases: ["噗通406","立体二辑","3D第二辑","新游第十八辑","Boopland 406","404"],
  locales: {
    "en": {"title":"Tunnel Skater Cat","description":"Carve around the tunnel, leap to the paw print and race your own ghost."},
    "ja": {"title":"トンネルスケート猫","description":"壁を滑り、足あとを狙って反対側へジャンプ。自分のゴーストと競争しよう。"},
    "ko": {"title":"터널 보드냥","description":"터널 벽을 달리다 발자국을 향해 점프하고 내 그림자보다 먼저 결승선을 통과하세요."},
    "fr": {"title":"Chat sur roulettes","description":"Filez sur les parois, sautez vers la patte et devancez votre fantôme."},
    "de": {"title":"Tunnelkater","description":"Folge der Tunnelwand, spring zur Pfotenspur und schlag deine Bestzeit."},
    "es": {"title":"Gato sobre ruedas","description":"Patina por las paredes del túnel, salta hasta la huella y adelanta a tu sombra."},
    "pt-BR": {"title":"Gato no túnel","description":"Deslize pelas paredes do túnel, pule até a pegada e passe à frente da sua sombra."}
  },
  color: "#fdf0de"
},
{
  title: "立体书工坊",
  description: "装上风车和钟楼，调转折痕，让整座纸城藏进书里。",
  path: "./games/popup-atelier/index.html",
  compositeScore: 94.3,
  category: "益智",
  genres: ["3D休闲","物理机关","手工创作"],
  cover: "./games/popup-atelier/cover.webp",
  searchAliases: ["噗通406","立体二辑","3D第二辑","新游第十八辑","Boopland 406","405"],
  locales: {
    "en": {"title":"Pop-up Atelier","description":"Place the windmill and clock tower, then fold a whole paper town into a book."},
    "ja": {"title":"とびだす絵本工房","description":"風車と時計塔を組み立てて、紙の町をまるごと絵本にしまおう。"},
    "ko": {"title":"팝업북 공방","description":"풍차와 시계탑을 세우고 접는 방향을 바꿔 종이 마을을 책에 담아요."},
    "fr": {"title":"Atelier pop-up","description":"Installez le moulin et le beffroi, puis repliez toute la ville dans un livre."},
    "de": {"title":"Pop-up-Werkstatt","description":"Stelle Mühle und Uhrturm auf und falte die Papierstadt ins Buch."},
    "es": {"title":"Taller pop-up","description":"Coloca el molino y la torre y pliega todo el pueblo de papel dentro del libro."},
    "pt-BR": {"title":"Ateliê pop-up","description":"Monte o moinho e a torre e dobre a vila de papel para caber no livro."}
  },
  color: "#fcf1de"
},
{
  title: "鼯鼠送信",
  description: "收翼俯冲穿过树洞，借暖流滑向树屋，把信送进红圈。",
  path: "./games/glider-mail/index.html",
  compositeScore: 94.3,
  category: "动作",
  genres: ["3D休闲","反应挑战"],
  cover: "./games/glider-mail/cover.webp",
  searchAliases: ["噗通406","立体二辑","3D第二辑","新游第十八辑","Boopland 406","406"],
  locales: {
    "en": {"title":"Flying Squirrel Post","description":"Dive through hollow trees, ride golden updrafts and deliver the mail through the red ring."},
    "ja": {"title":"モモンガ郵便","description":"木のうろをくぐり、上昇気流に乗って、赤い輪のポストへ手紙を届けよう。"},
    "ko": {"title":"날다람쥐 우편배달","description":"나무 구멍을 지나 상승 기류를 타고 빨간 고리 안으로 편지를 배달하세요."},
    "fr": {"title":"Le courrier du polatouche","description":"Traverse les arbres creux et profite des courants chauds pour livrer le courrier dans le cercle rouge."},
    "de": {"title":"Flughörnchenpost","description":"Flieg durch hohle Bäume und nutze den Aufwind, um die Post durch den roten Ring zu bringen."},
    "es": {"title":"Correo de la ardilla voladora","description":"Cruza troncos huecos y aprovecha las corrientes cálidas para llevar el correo al aro rojo."},
    "pt-BR": {"title":"Correio do esquilo-voador","description":"Atravesse troncos ocos e aproveite as correntes de ar quente para levar a carta ao aro vermelho."}
  },
  color: "#fef4e0"
}
);
// 第十八辑结束

// 噗通436 · 第十九辑
window.GAME_LIST.push(
{
  title: "急刹！面包到了",
  description: "一脚刹车，把车顶的面包抛进篮子。下坡车速快，记得提前刹。",
  path: "./games/bread-brake/index.html",
  compositeScore: 93.8,
  category: "休闲",
  genres: ["反应挑战","物理机关"],
  cover: "./games/bread-brake/cover.webp",
  searchAliases: ["噗通436","噗通 436","Boopland 436","新游第十九辑","436","407"],
  locales: {
    "en": {"title":"Bakery Brakes","description":"Brake to fling bread from the roof into a basket. Brake earlier downhill."},
    "ja": {"title":"急ブレーキでパン配達","description":"ブレーキで屋根のパンをかごに飛ばそう。下り坂は早めに！"},
    "ko": {"title":"급정거 빵 배달","description":"브레이크를 밟아 지붕 위 빵을 바구니에 넣어요. 내리막에서는 조금 일찍!"},
    "fr": {"title":"Pain à toute vitesse","description":"Freine pour lancer le pain dans le panier. Anticipe dans les descentes."},
    "de": {"title":"Brot auf Tour","description":"Bremse, um Brot in den Korb zu werfen. Bergab früher bremsen!"},
    "es": {"title":"Pan a toda prisa","description":"Frena para lanzar el pan a la cesta. Frena antes en las bajadas."},
    "pt-BR": {"title":"Pão a toda velocidade","description":"Freie para lançar o pão na cesta. Nas descidas, freie cedo."}
  },
  color: "#fdf2df"
},
{
  title: "卷走一条路",
  description: "从两端把路板卷起来，最后卷的最先铺。算准弹簧的落点，让小鼠正好停在旗子下。",
  path: "./games/road-scroll/index.html",
  compositeScore: 93.0,
  category: "解谜",
  genres: ["连线铺路"],
  cover: "./games/road-scroll/cover.webp",
  searchAliases: ["噗通436","噗通 436","Boopland 436","新游第十九辑","436","408"],
  locales: {
    "en": {"title":"Road on a Roll","description":"Roll up tiles from either end. Fill gaps to land at the flag."},
    "ja": {"title":"くるくる一本道","description":"両端から板を巻き取り、穴に敷いて旗にぴったり着地！"},
    "ko": {"title":"돌돌 말아 길 만들기","description":"양끝에서 판을 말아 빈칸에 깔고 깃발에 딱 맞게 착지해요."},
    "fr": {"title":"La route en rouleau","description":"Enroule les dalles des deux bouts. Comble les trous pour atteindre le drapeau."},
    "de": {"title":"Weg von der Rolle","description":"Rolle Platten von beiden Enden auf. Fülle Lücken und lande genau an der Fahne."},
    "es": {"title":"Un camino enrollado","description":"Enrolla losas de ambos extremos y cubre los huecos para llegar justo a la bandera."},
    "pt-BR": {"title":"Caminho em rolo","description":"Enrole peças das pontas e cubra os buracos para cair bem na bandeira."}
  },
  color: "#fcf1e0"
},
{
  title: "给魔王挑装备",
  description: "给魔王挑一件宝物，先打赢它，再带着战利品闯下一扇门。",
  path: "./games/monster-outfit/index.html",
  compositeScore: 93.8,
  category: "策略",
  genres: ["冒险探索","回合战术"],
  cover: "./games/monster-outfit/cover.webp",
  searchAliases: ["噗通436","噗通 436","Boopland 436","新游第十九辑","436","409"],
  locales: {
    "en": {"title":"Dress the Boss","description":"Equip each boss and win its treasure for the next duel."},
    "ja": {"title":"魔王の装備選び","description":"魔王に宝物を渡し、倒して奪い、次の扉へ。"},
    "ko": {"title":"마왕의 장비","description":"마왕에게 장비를 주고 이겨서 다음 전투에 쓰세요."},
    "fr": {"title":"Équipe le boss","description":"Équipe le boss, bats-le et récupère son trésor."},
    "de": {"title":"Rüste den Boss aus","description":"Gib dem Boss einen Schatz und gewinne ihn für den nächsten Kampf."},
    "es": {"title":"Equipa al jefe","description":"Equipa al jefe y gana su tesoro para el próximo duelo."},
    "pt-BR": {"title":"Equipe o chefão","description":"Equipe o chefe e ganhe o tesouro para o próximo duelo."}
  },
  color: "#fbeeda"
},
{
  title: "醒狮上桩",
  description: "按住蓄力，松手跳上高桩。半空中再点一下收身，让后脚也站稳。",
  path: "./games/lion-poles/index.html",
  compositeScore: 93.0,
  category: "动作",
  genres: ["跳跃闪避","反应挑战"],
  cover: "./games/lion-poles/cover.webp",
  searchAliases: ["噗通436","噗通 436","Boopland 436","新游第十九辑","436","410"],
  locales: {
    "en": {"title":"Lion Leap","description":"Hold to charge and release to leap. Tap in midair to bring the back paws onto the lower pole."},
    "ja": {"title":"獅子の杭渡り","description":"長押しして、離して高い杭へ。空中でもう一度タップして後ろ足を低い杭に乗せよう。"},
    "ko": {"title":"사자의 말뚝 뛰기","description":"길게 눌렀다 놓아 높은 말뚝으로 뛰어요. 공중에서 다시 눌러 뒷발도 올려요."},
    "fr": {"title":"Le bond du lion","description":"Maintiens puis relâche pour bondir. Touche en l’air pour poser les pattes arrière sur le poteau bas."},
    "de": {"title":"Löwensprung","description":"Halten und loslassen zum Springen. Im Flug tippen, um die Hinterpfoten auf den niedrigen Pfahl zu setzen."},
    "es": {"title":"Salto del león","description":"Mantén y suelta para saltar. Toca en el aire para posar las patas traseras en el poste bajo."},
    "pt-BR": {"title":"Salto do leão","description":"Segure e solte para saltar. Toque no ar para pousar as patas de trás no poste baixo."}
  },
  color: "#fdf2df"
},
{
  title: "隐形猫又来了",
  description: "猫咪隐身了。看坐垫和珠帘的动静，把毯子铺在它下一步要踩的地方。",
  path: "./games/invisible-kitty/index.html",
  compositeScore: 93.8,
  category: "休闲",
  genres: ["找茬寻物","反应挑战"],
  cover: "./games/invisible-kitty/cover.webp",
  searchAliases: ["噗通436","噗通 436","Boopland 436","新游第十九辑","436","411"],
  locales: {
    "en": {"title":"Invisible Kitty","description":"Watch the cushions and beads. Lay a blanket where the invisible cat will step next."},
    "ja": {"title":"また来た透明ねこ","description":"座布団とすだれの動きから透明ねこの次の一歩を読んで、毛布を敷こう。"},
    "ko": {"title":"또 온 투명 고양이","description":"방석과 커튼의 움직임을 보고 투명 고양이가 다음에 밟을 곳에 담요를 깔아요."},
    "fr": {"title":"Le chat invisible","description":"Observe les coussins et les perles. Pose la couverture au prochain pas du chat invisible."},
    "de": {"title":"Unsichtbare Katze","description":"Beobachte Kissen und Perlen. Lege die Decke dahin, wo die unsichtbare Katze als Nächstes hintritt."},
    "es": {"title":"El gato invisible","description":"Mira los cojines y las cortinas. Pon la manta donde pisará el gato invisible."},
    "pt-BR": {"title":"O gato invisível","description":"Observe as almofadas e as cortinas. Coloque a manta onde o gato invisível vai pisar."}
  },
  color: "#fdf2df"
},
{
  title: "一剪两张脸",
  description: "从顶端一路剪到底，穿过圆点。展开看两张小脸，再给它们挪挪眼睛。",
  path: "./games/twin-cut/index.html",
  compositeScore: 93.3,
  category: "休闲",
  genres: ["手工创作","解压"],
  cover: "./games/twin-cut/cover.webp",
  searchAliases: ["噗通436","噗通 436","Boopland 436","新游第十九辑","436","412"],
  locales: {
    "en": {"title":"Two Faces, One Cut","description":"Cut down through the dots to make two faces. Move their eyes after opening the paper."},
    "ja": {"title":"ひと切りのふたつの顔","description":"上から丸を通って下まで切ろう。紙を開いたら両方の目を動かせるよ。"},
    "ko": {"title":"한 번에 두 얼굴","description":"위에서 점을 지나 아래까지 오리세요. 두 얼굴이 드러나면 눈을 옮겨 보세요."},
    "fr": {"title":"Un trait, deux visages","description":"Découpez de haut en bas en passant par les points. Déplacez ensuite les yeux des deux visages."},
    "de": {"title":"Ein Schnitt, zwei Gesichter","description":"Schneide von oben durch die Punkte nach unten. Verschiebe dann die Augen beider Gesichter."},
    "es": {"title":"Un corte, dos caras","description":"Corta de arriba abajo pasando por los puntos. Luego mueve los ojos de las dos caras."},
    "pt-BR": {"title":"Um corte, dois rostos","description":"Corte de cima para baixo passando pelos pontos. Depois mova os olhos dos dois rostos."}
  },
  color: "#fdf2df"
},
{
  title: "十字刀客",
  description: "划一刀与旧墨痕交叉，在交点绽开剑花。把下一刀留在狐狸的必经之路上。",
  path: "./games/cross-slash/index.html",
  compositeScore: 94.3,
  category: "动作",
  genres: ["反应挑战"],
  cover: "./games/cross-slash/cover.webp",
  searchAliases: ["噗通436","噗通 436","Boopland 436","新游第十九辑","436","413"],
  locales: {
    "en": {"title":"Crosscut","description":"Cross the ink line with a swipe. Strike at the crossing and leave your new line in the foxes’ path."},
    "ja": {"title":"十字の剣士","description":"前の墨の線と交差するように斬ろう。交点で攻撃し、次の線をキツネの通り道に残そう。"},
    "ko": {"title":"십자 검객","description":"이전 먹선과 교차하게 그어 교점에서 공격해요. 새 선은 여우가 지나갈 곳에 남겨요."},
    "fr": {"title":"Lames croisées","description":"Croise le trait d’encre. Frappe à l’intersection et laisse ta nouvelle ligne sur le chemin des renards."},
    "de": {"title":"Kreuzhieb","description":"Kreuze den Tintenstrich. Triff am Schnittpunkt und platziere die neue Linie im Weg der Füchse."},
    "es": {"title":"Filos cruzados","description":"Cruza la línea de tinta. Golpea en la intersección y deja tu nuevo trazo en la ruta de los zorros."},
    "pt-BR": {"title":"Lâminas cruzadas","description":"Cruze a linha de tinta. Acerte na interseção e deixe o novo traço no caminho das raposas."}
  },
  color: "#fdf2df"
},
{
  title: "小猫没来过",
  description: "偷吃小鱼后再踩一遍地毯，抹掉爪印回窝。吃胖了可钻不进原来的小洞。",
  path: "./games/spotless-cat/index.html",
  compositeScore: 95.0,
  category: "解谜",
  genres: [],
  cover: "./games/spotless-cat/cover.webp",
  searchAliases: ["噗通436","噗通 436","Boopland 436","新游第十九辑","436","414"],
  locales: {
    "en": {"title":"No Cat Was Here","description":"Tap nearby tiles to eat the fish. Step on prints again and sneak home."},
    "ja": {"title":"猫なんて来てないよ","description":"隣をタップして魚を食べ、足跡をもう一度踏んで消して帰ろう。"},
    "ko": {"title":"고양이는 안 왔어요","description":"옆 칸을 눌러 생선을 먹고 발자국을 다시 밟아 지운 뒤 집에 가요."},
    "fr": {"title":"Pas vu de chat","description":"Touche une case voisine. Mange le poisson, repasse sur tes traces et rentre."},
    "de": {"title":"Keine Katze hier","description":"Tippe aufs Nachbarfeld. Hol den Fisch, verwische alle Spuren und geh heim."},
    "es": {"title":"Aquí no hubo ningún gato","description":"Toca casillas vecinas, come el pescado, pisa cada huella de nuevo y vuelve a casa."},
    "pt-BR": {"title":"Nenhum gato passou aqui","description":"Toque nas casas vizinhas, coma o peixe, pise de novo nas pegadas e volte à cama."}
  },
  color: "#fcf1e0"
},
{
  title: "拔河别太用力",
  description: "按住往后拉。对手脚跟抬起时突然松手，趁它坐倒再拉红结过线。",
  path: "./games/tug-trick/index.html",
  compositeScore: 95.0,
  category: "动作",
  genres: ["双人同屏","体育运动"],
  cover: "./games/tug-trick/cover.webp",
  searchAliases: ["噗通436","噗通 436","Boopland 436","新游第十九辑","436","415"],
  locales: {
    "en": {"title":"Tug and Trick","description":"Hold to pull. Release when your rival lifts their heels, then pull the red knot past your flag as they fall."},
    "ja": {"title":"かけひき綱引き","description":"長押しで引こう。相手のかかとが上がったら離して、転んだ隙に赤い結び目を旗まで引こう。"},
    "ko": {"title":"밀당 줄다리기","description":"길게 눌러 당겨요. 상대 발뒤꿈치가 들리면 놓고 넘어질 때 빨간 매듭을 깃발 너머로 당겨요."},
    "fr": {"title":"Tire et feinte","description":"Maintiens pour tirer. Quand ton rival lève les talons, lâche puis tire le nœud rouge au-delà du drapeau."},
    "de": {"title":"Seiltricks","description":"Halte zum Ziehen. Hebt dein Gegner die Fersen, lass los und zieh den roten Knoten beim Sturz über die Linie."},
    "es": {"title":"Tira y engaña","description":"Mantén para tirar. Suelta cuando tu rival levante los talones y arrastra el nudo rojo hasta tu bandera."},
    "pt-BR": {"title":"Cabo de guerra","description":"Segure para puxar. Solte quando o rival levantar os calcanhares e puxe o nó até sua bandeira."}
  },
  color: "#fdf2df"
},
{
  title: "尾浪飞板",
  description: "左右拖动滑板穿环。先摆到浪外，再快速切回内侧，借浪飞过高环。",
  path: "./games/wake-board/index.html",
  compositeScore: 94.3,
  category: "动作",
  genres: ["体育运动","驾驶竞速"],
  cover: "./games/wake-board/cover.webp",
  searchAliases: ["噗通436","噗通 436","Boopland 436","新游第十九辑","436","416"],
  locales: {
    "en": {"title":"Wake Rider","description":"Drag left and right through hoops. Swing wide and cut back across the wake to jump through high hoops."},
    "ja": {"title":"ウェイクジャンプ","description":"左右にドラッグして輪をくぐろう。波の外から素早く内側へ切り返して高い輪へジャンプ。"},
    "ko": {"title":"웨이크 점프","description":"좌우로 드래그해 링을 통과하세요. 물결 바깥에서 안으로 빠르게 꺾어 높은 링을 뛰어넘어요."},
    "fr": {"title":"Sur la vague","description":"Glisse entre les anneaux. Écarte-toi puis recoupe vite la vague pour sauter dans les anneaux hauts."},
    "de": {"title":"Wellenritt","description":"Ziehe nach links und rechts durch Ringe. Hol außen Schwung und schneide die Welle für hohe Ringe."},
    "es": {"title":"Salto de estela","description":"Arrastra para cruzar aros. Sal de la estela y vuelve con rapidez para saltar por los altos."},
    "pt-BR": {"title":"Salto na marola","description":"Arraste para passar pelos aros. Vá para fora da onda e volte rápido para saltar pelos aros altos."}
  },
  color: "#fdf2df"
},
{
  title: "鼹鼠开近道",
  description: "选弯道绕行，或钻开近道。钻车要停三秒散热，身后的对手却能直接穿洞。",
  path: "./games/mole-shortcut/index.html",
  compositeScore: 93.0,
  category: "动作",
  genres: ["驾驶竞速","反应挑战"],
  cover: "./games/mole-shortcut/cover.webp",
  searchAliases: ["噗通436","噗通 436","Boopland 436","新游第十九辑","436","417"],
  locales: {
    "en": {"title":"Mole’s Shortcut","description":"Take the bend or dig a shortcut. Your drill needs three seconds to cool, but a rival behind can go straight through."},
    "ja": {"title":"モグラの近道","description":"迂回するか近道を掘るか。ドリルの冷却に3秒必要だけど、後ろの相手はそのまま通れるよ。"},
    "ko": {"title":"두더지 지름길","description":"돌아가거나 지름길을 파세요. 드릴은 3초간 식혀야 하지만 뒤차는 바로 통과해요."},
    "fr": {"title":"Le raccourci de Taupe","description":"Fais le détour ou creuse un raccourci. La foreuse refroidit trois secondes, mais ton rival peut passer aussitôt."},
    "de": {"title":"Maulwurfs Abkürzung","description":"Umfahren oder graben? Der Bohrer kühlt drei Sekunden ab, doch wer hinter dir fährt, kann sofort durch."},
    "es": {"title":"Atajo del topo","description":"Rodea o abre un atajo. Tu taladro tarda tres segundos en enfriarse, pero tu rival puede pasar al instante."},
    "pt-BR": {"title":"Atalho da toupeira","description":"Contorne ou abra um atalho. A broca esfria por três segundos, mas seu rival pode passar direto."}
  },
  color: "#fdf2df"
},
{
  title: "一笔挡回去",
  description: "在自己半场划线把球弹进对面缺口。每人只留两条挡板，第三笔会擦掉最早一笔。",
  path: "./games/chalk-rally/index.html",
  compositeScore: 95.0,
  category: "动作",
  genres: ["双人同屏","体育运动"],
  cover: "./games/chalk-rally/cover.webp",
  searchAliases: ["噗通436","噗通 436","Boopland 436","新游第十九辑","436","418"],
  locales: {
    "en": {"title":"Chalk Rally","description":"Draw in your half to bounce the ball through the opposite goal. Keep two lines each. The third erases your oldest."},
    "ja": {"title":"ひと筆ラリー","description":"自陣に線を引き、相手ゴールへ跳ね返そう。残る線はひとり2本。3本目で一番古い線が消えるよ。"},
    "ko": {"title":"한 줄 랠리","description":"내 구역에 선을 그어 상대 골문으로 공을 튕겨요. 각자 두 줄까지 남고 세 번째 줄은 가장 오래된 줄을 지워요."},
    "fr": {"title":"Rebond à la craie","description":"Trace dans ton camp pour renvoyer la balle dans le but adverse. Deux traits chacun. Le troisième efface le plus ancien."},
    "de": {"title":"Kreideduell","description":"Zeichne in deiner Hälfte und lenke den Ball ins gegnerische Tor. Jeder behält zwei Linien. Die dritte ersetzt die älteste."},
    "es": {"title":"Rebote de tiza","description":"Dibuja en tu mitad para rebotar la pelota a la portería rival. Cada uno conserva dos líneas. La tercera borra la más antigua."},
    "pt-BR": {"title":"Duelo de giz","description":"Desenhe no seu lado para rebater a bola no gol rival. Cada um mantém duas linhas. A terceira apaga a mais antiga."}
  },
  color: "#fdf2df"
},
{
  title: "门开了，路没了",
  description: "门扇一转，奶酪跟着拐弯。把奶酪扫进方框，还得给小鼠留一条回窝的路。",
  path: "./games/swing-door/index.html",
  compositeScore: 94.3,
  category: "解谜",
  genres: ["推箱滑块","物理机关"],
  cover: "./games/swing-door/cover.webp",
  searchAliases: ["噗通436","噗通 436","Boopland 436","新游第十九辑","436","419"],
  locales: {
    "en": {"title":"Open Door, Lost Path","description":"Swing the cheese onto the square. Tap nearby tiles to bring the mouse home."},
    "ja": {"title":"扉を開けば道が消える","description":"扉でチーズを枠へ押し、隣をタップしてネズミを巣へ。"},
    "ko": {"title":"문 열면 막히는 길","description":"문을 돌려 치즈를 네모에 넣고 옆 칸을 눌러 쥐를 집에 보내요."},
    "fr": {"title":"Porte ouverte, voie barrée","description":"Pousse le fromage dans le carré avec la porte. Guide la souris au nid."},
    "de": {"title":"Tür auf, Weg zu","description":"Schwenke den Käse ins Quadrat. Tippe die Maus von Feld zu Feld ins Nest."},
    "es": {"title":"Puerta abierta, paso cerrado","description":"Gira la puerta para llevar el queso al cuadro. Guía al ratón al nido."},
    "pt-BR": {"title":"Porta aberta, caminho fechado","description":"Gire a porta para levar o queijo ao quadrado. Guie o rato ao ninho."}
  },
  color: "#fcf1e0"
},
{
  title: "抽一颗，全串消",
  description: "点走一颗，新碰头的同色珠成对弹开。试试更少手数清空整串。",
  path: "./games/pearl-loop/index.html",
  compositeScore: 95.0,
  category: "益智",
  genres: ["消除","数字逻辑"],
  cover: "./games/pearl-loop/cover.webp",
  searchAliases: ["噗通436","噗通 436","Boopland 436","新游第十九辑","436","420"],
  locales: {
    "en": {"title":"Pearl Pop","description":"Pluck one bead and pop matching new neighbors. Clear the loop in fewer moves."},
    "ja": {"title":"ひと粒の連鎖","description":"ひと粒外し、新しく出会う同色ペアを連鎖で消そう。"},
    "ko": {"title":"구슬 한 알","description":"한 알을 빼고 새로 만난 같은 색 구슬을 연쇄로 없애요."},
    "fr": {"title":"Perles en chaîne","description":"Retire une perle et enchaîne les paires de même couleur."},
    "de": {"title":"Perlenkette","description":"Zieh eine Perle heraus. Neue gleiche Nachbarn platzen paarweise."},
    "es": {"title":"Cadena de perlas","description":"Quita una perla y encadena parejas nuevas del mismo color."},
    "pt-BR": {"title":"Corrente de pérolas","description":"Retire uma pérola e combine novos pares da mesma cor."}
  },
  color: "#fbeeda"
},
{
  title: "套娃出远门",
  description: "留一层外壳压住踏板，钻过小洞卡住闸门。回家时，三层娃娃得一个不少。",
  path: "./games/nesting-trip/index.html",
  compositeScore: 94.3,
  category: "解谜",
  genres: ["物理机关"],
  cover: "./games/nesting-trip/cover.webp",
  searchAliases: ["噗通436","噗通 436","Boopland 436","新游第十九辑","436","421"],
  locales: {
    "en": {"title":"Nesting Dolls Abroad","description":"Tap tiles to reach the orange plate. Leave a shell on it."},
    "ja": {"title":"マトリョーシカの旅","description":"隣をタップしてオレンジの床へ。外の人形を置こう。"},
    "ko": {"title":"마트료시카의 여행","description":"옆 칸을 눌러 주황 발판에 가서 껍질을 놓아요."},
    "fr": {"title":"Poupées en voyage","description":"Rejoins la dalle orange et pose ta coque dessus."},
    "de": {"title":"Reise der Holzpuppen","description":"Tippe dich zur orangen Platte und lege dort eine Hülle ab."},
    "es": {"title":"Muñecas de viaje","description":"Llega a la placa naranja y deja una capa encima."},
    "pt-BR": {"title":"Bonecas viajantes","description":"Vá até a placa laranja e deixe uma camada sobre ela."}
  },
  color: "#fcf1e0"
},
{
  title: "向漫画借梯子",
  description: "拖动漫画分格线，把铅笔变成刚好跨河的桥。放在页边的东西会保留借出时的大小。",
  path: "./games/comic-ladder/index.html",
  compositeScore: 93.0,
  category: "解谜",
  genres: ["数字逻辑"],
  cover: "./games/comic-ladder/cover.webp",
  searchAliases: ["噗通436","噗通 436","Boopland 436","新游第十九辑","436","422"],
  locales: {
    "en": {"title":"Borrow a Ladder","description":"Drag the divider to resize. Tap an object to save it in the margin."},
    "ja": {"title":"漫画からはしごを借りよう","description":"境界をドラッグして大きさを変え、上の道具をタップして余白へ。"},
    "ko": {"title":"만화에서 빌린 사다리","description":"칸 경계를 끌어 크기를 바꾸고 위 물건을 눌러 여백에 둬요."},
    "fr": {"title":"Une échelle en BD","description":"Déplace la séparation puis touche un objet pour le garder en marge."},
    "de": {"title":"Leiter aus dem Comic","description":"Ziehe die Trennlinie. Tippe oben ein Objekt an, um es am Rand abzulegen."},
    "es": {"title":"Una escalera de cómic","description":"Mueve el divisor para cambiar el tamaño. Toca un objeto y guárdalo al margen."},
    "pt-BR": {"title":"Escada de quadrinhos","description":"Mova a divisória para mudar o tamanho. Toque num objeto para guardá-lo na margem."}
  },
  color: "#fcf1e0"
},
{
  title: "墙外是近路",
  description: "两只小鼠钻过右墙，从左边不同楼层出来。算准各自出洞的时刻，吃掉全部奶酪。",
  path: "./games/edge-tunnels/index.html",
  compositeScore: 95.0,
  category: "解谜",
  genres: ["连线铺路"],
  cover: "./games/edge-tunnels/cover.webp",
  searchAliases: ["噗通436","噗通 436","Boopland 436","新游第十九辑","436","423"],
  locales: {
    "en": {"title":"Shortcut Through the Wall","description":"Both mice enter the right wall. Exit on the left one row up or down for cheese."},
    "ja": {"title":"壁の向こうは近道","description":"2匹は右の穴から左の上下いずれかの段へ。チーズを集めよう。"},
    "ko": {"title":"벽 너머 지름길","description":"두 쥐가 오른쪽으로 들어가 왼쪽 한 층 위나 아래로 나와 치즈를 먹어요."},
    "fr": {"title":"Raccourci dans le mur","description":"Les souris entrent à droite. Ressors à gauche un étage plus haut ou plus bas pour le fromage."},
    "de": {"title":"Abkürzung durch die Wand","description":"Beide Mäuse laufen rechts hinein. Finde links eine Etage höher oder tiefer den Käse."},
    "es": {"title":"Atajo por la pared","description":"Los ratones entran por la derecha. Sal por la izquierda un piso arriba o abajo para recoger queso."},
    "pt-BR": {"title":"Atalho pela parede","description":"Os ratos entram pela direita. Saia pela esquerda um andar acima ou abaixo e pegue queijo."}
  },
  color: "#fcf1e0"
},
{
  title: "雪人的头先走",
  description: "先送头上跳板，再推身体滑过矮门。接住落下的雪球，把围巾和帽子还给原主。",
  path: "./games/snowman-detour/index.html",
  compositeScore: 94.3,
  category: "解谜",
  genres: ["推箱滑块","物理机关"],
  cover: "./games/snowman-detour/cover.webp",
  searchAliases: ["噗通436","噗通 436","Boopland 436","新游第十九辑","436","424"],
  locales: {
    "en": {"title":"Head First, Snowman!","description":"Green slides the base. Orange tosses the top. Match the snowman below."},
    "ja": {"title":"雪だるまは頭から","description":"緑で下の段を押し、橙で一番上を飛ばそう。下の雪だるまを作ろう。"},
    "ko": {"title":"눈사람 머리 먼저","description":"초록은 아래를 밀고 주황은 꼭대기를 던져요. 아래 눈사람을 만들어요."},
    "fr": {"title":"La tête d’abord","description":"Vert pousse la base, orange lance le haut. Reproduis le bonhomme en bas."},
    "de": {"title":"Schneemann kopfüber","description":"Grün schiebt unten, Orange wirft oben. Baue den Schneemann wie im Bild."},
    "es": {"title":"Muñeco de nieve al vuelo","description":"Verde desliza la base y naranja lanza la cima. Copia el muñeco de abajo."},
    "pt-BR": {"title":"Cabeça de neve","description":"Verde empurra a base e laranja lança o topo. Copie o boneco abaixo."}
  },
  color: "#fcf1e0"
},
{
  title: "流水小食堂",
  description: "顺竹渠放水果，让上游先吃好，也别漏了最后一桌。",
  path: "./games/bamboo-bites/index.html",
  compositeScore: 93.8,
  category: "策略",
  genres: ["美食制作","模拟经营"],
  cover: "./games/bamboo-bites/cover.webp",
  searchAliases: ["噗通436","噗通 436","Boopland 436","新游第十九辑","436","425"],
  locales: {
    "en": {"title":"Bamboo Buffet","description":"Float fruit along bamboo and feed every guest, even the last one."},
    "ja": {"title":"流し食堂","description":"竹の水路に果物を流し、下流のお客さんにも届けよう。"},
    "ko": {"title":"대나무 식당","description":"물길에 과일을 띄워 마지막 손님까지 챙겨요."},
    "fr": {"title":"Le buffet flottant","description":"Fais flotter les fruits et sers tout le monde."},
    "de": {"title":"Bambus-Bistro","description":"Lass Obst treiben und bewirte alle Gäste."},
    "es": {"title":"El menú flotante","description":"Suelta fruta en el canal y sirve a todos."},
    "pt-BR": {"title":"Bufê flutuante","description":"Solte frutas no canal e alimente todos."}
  },
  color: "#fbeeda"
},
{
  title: "蜗牛背上的城",
  description: "在壳上添一间果园，还是卸下水箱赶过吊桥？带着小城去旅行。",
  path: "./games/snail-hamlet/index.html",
  compositeScore: 94.3,
  category: "策略",
  genres: ["模拟经营","冒险探索"],
  cover: "./games/snail-hamlet/cover.webp",
  searchAliases: ["噗通436","噗通 436","Boopland 436","新游第十九辑","436","426"],
  locales: {
    "en": {"title":"Snailtown","description":"Pack a garden or shed the tank to reach the bridge in time."},
    "ja": {"title":"カタツムリの町","description":"果樹園を積む？タンクを降ろして急ぐ？町ごと出発しよう。"},
    "ko": {"title":"달팽이 마을","description":"과수원을 싣거나 물탱크를 내려 다리까지 달려요."},
    "fr": {"title":"La ville escargot","description":"Emporte un verger ou allège ta ville pour passer le pont."},
    "de": {"title":"Schneckenstadt","description":"Lade Obst auf oder lass den Tank zurück, um die Brücke zu erreichen."},
    "es": {"title":"Ciudad caracol","description":"Carga el huerto o quita el tanque para llegar al puente."},
    "pt-BR": {"title":"Vila caracol","description":"Leve a horta ou tire o tanque para alcançar a ponte."}
  },
  color: "#fbeeda"
},
{
  title: "这阵风归谁",
  description: "一阵风同时吹动两艘船。借礁石挡风，和电脑或同桌抢先抵达自己的旗。",
  path: "./games/wind-duel/index.html",
  compositeScore: 95.0,
  category: "策略",
  genres: ["回合战术","双人同屏"],
  cover: "./games/wind-duel/cover.webp",
  searchAliases: ["噗通436","噗通 436","Boopland 436","新游第十九辑","436","427"],
  locales: {
    "en": {"title":"Shared Wind","description":"Move both boats with one gust. Beat a friend or the computer to your flag."},
    "ja": {"title":"ふたりの風","description":"同じ風で2隻が動く。友達やCPUより先に自分の旗へ。"},
    "ko": {"title":"함께 부는 바람","description":"바람 한 번에 두 배가 움직여요. 친구나 컴퓨터보다 먼저 내 깃발로 가요."},
    "fr": {"title":"Vent commun","description":"Un vent pour deux bateaux. Bats un ami ou le jeu jusqu’au drapeau."},
    "de": {"title":"Geteilter Wind","description":"Ein Wind für beide Boote. Erreiche deine Fahne vor Freunden oder CPU."},
    "es": {"title":"Viento para dos","description":"Un viento para ambos. Llega a tu bandera antes que un amigo o la CPU."},
    "pt-BR": {"title":"Vento a dois","description":"Um vento para dois barcos. Chegue à bandeira antes do amigo ou da CPU."}
  },
  color: "#fbeeda"
},
{
  title: "小镇广播站",
  description: "等第一位走过路口，再广播叫余下几位去喝茶，别让小店挤满。",
  path: "./games/town-radio/index.html",
  compositeScore: 94.3,
  category: "策略",
  genres: ["模拟经营","反应挑战"],
  cover: "./games/town-radio/cover.webp",
  searchAliases: ["噗通436","噗通 436","Boopland 436","新游第十九辑","436","428"],
  locales: {
    "en": {"title":"Town Radio","description":"Let one guest pass, then redirect the crowd before the shops fill."},
    "ja": {"title":"町の放送局","description":"一人通してから放送。行列を満席になる前に誘導しよう。"},
    "ko": {"title":"마을 방송국","description":"한 명이 지난 뒤 방송으로 손님들을 빈 가게에 보내요."},
    "fr": {"title":"Radio du bourg","description":"Laisse passer un client puis annonce où aller pour éviter la foule."},
    "de": {"title":"Stadtradio","description":"Lass einen Gast vorbei und lenke dann die Menge um."},
    "es": {"title":"Radio del pueblo","description":"Deja pasar a uno y anuncia el destino antes de llenar las tiendas."},
    "pt-BR": {"title":"Rádio da vila","description":"Deixe um passar e anuncie o destino antes que as lojas lotem."}
  },
  color: "#fbeeda"
},
{
  title: "谁先出拳",
  description: "只换出手顺序，让弓手误伤锤兵，最后只剩小兔。",
  path: "./games/first-strike/index.html",
  compositeScore: 95.0,
  category: "策略",
  genres: ["回合战术","数字逻辑"],
  cover: "./games/first-strike/cover.webp",
  searchAliases: ["噗通436","噗通 436","Boopland 436","新游第十九辑","436","429"],
  locales: {
    "en": {"title":"Who Strikes First?","description":"Swap attack order so the bunny is the sole survivor."},
    "ja": {"title":"先に打つのは？","description":"攻撃順を入れ替えて、ウサギだけを残そう。"},
    "ko": {"title":"누가 먼저 칠까","description":"공격 순서를 바꿔 토끼만 살아남게 해요."},
    "fr": {"title":"Qui frappe en premier ?","description":"Échange les tours pour que seul le lapin reste."},
    "de": {"title":"Wer schlägt zuerst?","description":"Tausche die Zugfolge, damit nur der Hase bleibt."},
    "es": {"title":"¿Quién golpea primero?","description":"Cambia el orden de ataque para salvar solo al conejo."},
    "pt-BR": {"title":"Quem ataca primeiro?","description":"Troque a ordem para que só o coelho sobreviva."}
  },
  color: "#fbeeda"
},
{
  title: "行李箱里的小龙",
  description: "转动龙头或挪动一件行李。喂完小龙，别让它吞下皇冠。",
  path: "./games/pocket-wyrm/index.html",
  compositeScore: 95.0,
  category: "益智",
  genres: ["收纳整理","冒险探索"],
  cover: "./games/pocket-wyrm/cover.webp",
  searchAliases: ["噗通436","噗通 436","Boopland 436","新游第十九辑","436","430"],
  locales: {
    "en": {"title":"Dragon in a Suitcase","description":"Turn the dragon or move a bag. Feed it all the fruit without losing the crown."},
    "ja": {"title":"トランクの子竜","description":"竜の向きか荷物を変え、王冠を守って果物を全部食べさせよう。"},
    "ko": {"title":"가방 속 아기 용","description":"용의 방향이나 짐을 바꿔 왕관을 지키며 과일을 모두 먹여요."},
    "fr": {"title":"Dragon en valise","description":"Tourne le dragon ou déplace un colis. Donne les fruits sans perdre la couronne."},
    "de": {"title":"Kofferdrache","description":"Drehe den Drachen oder versetze Gepäck. Füttere ihn und rette die Krone."},
    "es": {"title":"Dragón en la maleta","description":"Gira al dragón o mueve equipaje. Dale toda la fruta sin perder la corona."},
    "pt-BR": {"title":"Dragão na mala","description":"Vire o dragão ou mova a bagagem. Dê as frutas e proteja a coroa."}
  },
  color: "#fbeeda"
},
{
  title: "奶泡画小猫",
  description: "停住铺一团奶泡，快划拉出尖耳朵。对照小样做十二杯拉花，或画自己的招牌。",
  path: "./games/foam-kitten/index.html",
  compositeScore: 95.0,
  category: "休闲",
  genres: ["美食制作","手工创作"],
  cover: "./games/foam-kitten/cover.webp",
  searchAliases: ["噗通436","噗通 436","Boopland 436","新游第十九辑","436","431"],
  locales: {
    "en": {"title":"Latte Kittens","description":"Hold for foam, flick for pointed ears. Recreate twelve designs or pour your own."},
    "ja": {"title":"ラテの子ねこ","description":"止めて丸く、さっと引いて耳に。12杯のお手本に挑戦したり、自分のラテを描こう。"},
    "ko": {"title":"고양이 라테","description":"꾹 눌러 거품을 만들고 빠르게 그어 귀를 만들어요. 12가지 도안 또는 자유 제작."},
    "fr": {"title":"Chatons en mousse","description":"Maintenez pour la mousse, glissez vite pour les oreilles. Douze modèles ou création libre."},
    "de": {"title":"Milchkätzchen","description":"Halte für Schaum, wische für spitze Ohren. Zwölf Vorlagen oder eigene Motive."},
    "es": {"title":"Gatitos de espuma","description":"Mantén para hacer espuma y desliza rápido para las orejas. Doce modelos o diseño libre."},
    "pt-BR": {"title":"Gatinhos de espuma","description":"Segure para criar espuma e deslize rápido para as orelhas. Faça 12 modelos ou crie o seu."}
  },
  color: "#fdf2df"
},
{
  title: "我画的小鱼会游",
  description: "在鱼身两侧各画一片鳍。左鳍越大越往右拐，靠尾巴转得更急。试游穿环，收藏自己的小鱼。",
  path: "./games/sketch-fish/index.html",
  compositeScore: 95.0,
  category: "益智",
  genres: ["手工创作","物理机关"],
  cover: "./games/sketch-fish/cover.webp",
  searchAliases: ["噗通436","噗通 436","Boopland 436","新游第十九辑","436","432"],
  locales: {
    "en": {"title":"Draw a Swimming Fish","description":"Draw a fin on each side. A larger left fin turns right. Fins near the tail turn faster. Swim through hoops and collect your fish."},
    "ja": {"title":"描いた魚が泳ぐ","description":"両側にヒレを描こう。左が大きいと右へ、尾に近いと急旋回。輪を通して水槽に集めよう。"},
    "ko": {"title":"내가 그린 물고기","description":"양쪽에 지느러미를 그려요. 왼쪽이 크면 오른쪽으로, 꼬리 쪽이면 더 급하게 돌아요. 고리를 통과해 모으세요."},
    "fr": {"title":"Dessine un poisson","description":"Dessinez deux nageoires. La gauche plus grande fait tourner à droite, plus vite près de la queue. Visez les anneaux et collectionnez vos poissons."},
    "de": {"title":"Mein Fisch schwimmt","description":"Zeichne zwei Flossen. Links größer lenkt nach rechts, näher am Schwanz wird die Kurve enger. Schwimme durch Reifen und sammle deine Fische."},
    "es": {"title":"Mi pez sabe nadar","description":"Dibuja aletas. Una izquierda mayor gira a la derecha. Cerca de la cola giran más. Atraviesa los aros y colecciona peces."},
    "pt-BR": {"title":"Meu peixe sabe nadar","description":"Desenhe nadadeiras. Uma esquerda maior vira à direita. Perto da cauda, vira mais. Passe pelos aros e colecione peixes."}
  },
  color: "#fdf2df"
},
{
  title: "碎瓷开花",
  description: "转动或交换瓷片，让金线从碗底通向花苞，沿着旧裂纹开出一树花。",
  path: "./games/gilded-flowers/index.html",
  compositeScore: 95.0,
  category: "解谜",
  genres: ["手工创作","连线铺路"],
  cover: "./games/gilded-flowers/cover.webp",
  searchAliases: ["噗通436","噗通 436","Boopland 436","新游第十九辑","436","433"],
  locales: {
    "en": {"title":"Blossoms in Gold","description":"Turn or swap porcelain pieces to carry gold from the base of a bowl to its waiting buds."},
    "ja": {"title":"金継ぎの花","description":"陶片を回したり交換したりして、器の底からつぼみまで金の道をつなごう。"},
    "ko": {"title":"금빛 도자기 꽃","description":"도자기 조각을 돌리거나 바꿔 그릇 밑에서 꽃봉오리까지 금빛 길을 이어요."},
    "fr": {"title":"Les fleurs d’or","description":"Tournez et échangez les tessons pour relier le fond du bol aux boutons de fleurs."},
    "de": {"title":"Goldblüten","description":"Drehe und tausche Scherben, um Gold vom Schalenboden bis zu den Knospen zu leiten."},
    "es": {"title":"Flores de oro","description":"Gira o intercambia piezas para que el oro fluya del fondo del cuenco a los capullos."},
    "pt-BR": {"title":"Flores de ouro","description":"Gire ou troque cacos para levar o ouro do fundo da tigela até os botões de flores."}
  },
  color: "#fdf2df"
},
{
  title: "卷毛理发店",
  description: "给小羊驼修刘海。拉一拉看卷度，横划剪毛，等卷毛弹回去再比对客人的照片。",
  path: "./games/curl-salon/index.html",
  compositeScore: 93.8,
  category: "休闲",
  genres: ["手工创作","解压"],
  cover: "./games/curl-salon/cover.webp",
  searchAliases: ["噗通436","噗通 436","Boopland 436","新游第十九辑","436","434"],
  locales: {
    "en": {"title":"The Curl Salon","description":"Style an alpaca’s fringe. Stretch a curl, swipe across to snip, then match the photo after it springs back."},
    "ja": {"title":"くるくる理髪店","description":"アルパカの前髪を引いて横に切り、くるんと戻ったら写真と見比べよう。"},
    "ko": {"title":"곱슬머리 미용실","description":"알파카 앞머리를 당겨 가로로 자르고 되돌아온 모양을 사진과 비교해요."},
    "fr": {"title":"Le salon des boucles","description":"Étirez une boucle, coupez en travers et comparez la frange de l’alpaga à sa photo."},
    "de": {"title":"Lockensalon","description":"Ziehe eine Locke lang, schneide quer und vergleiche den Pony des Alpakas mit dem Foto."},
    "es": {"title":"Peluquería de rizos","description":"Estira un rizo, corta de lado y compara el flequillo de tu alpaca con la foto."},
    "pt-BR": {"title":"Salão dos cachos","description":"Estique um cacho, corte de lado e compare a franja da alpaca com a foto."}
  },
  color: "#fdf2df"
},
{
  title: "同一扇窗，三十年",
  description: "交换四张旧照片，拼回三十年的窗边故事。一棵树、一枚铃铛和一朵发花把八本无字相册串了起来。",
  path: "./games/thirty-winters/index.html",
  compositeScore: 93.8,
  category: "解谜",
  genres: ["剧情流","侦探推理"],
  cover: "./games/thirty-winters/cover.webp",
  searchAliases: ["噗通436","噗通 436","Boopland 436","新游第十九辑","436","435"],
  locales: {
    "en": {"title":"Thirty Years by the Window","description":"Swap four old photos to restore a family story. A tree, a bell and a flower link eight wordless albums."},
    "ja": {"title":"窓辺の三十年","description":"古い写真を4枚並べ替えて、窓辺の30年をたどろう。木と鈴と髪飾りがつなぐ8つの物語。"},
    "ko": {"title":"창가의 삼십 년","description":"사진 네 장을 바꿔 창가의 30년을 맞춰요. 나무와 종과 꽃이 여덟 이야기를 이어요."},
    "fr": {"title":"Trente ans à la fenêtre","description":"Échangez quatre photos. Un arbre, une sonnette et une fleur relient huit histoires sans paroles."},
    "de": {"title":"Dreißig Jahre am Fenster","description":"Tausche vier Fotos. Ein Baum, eine Klingel und eine Blüte verbinden acht Geschichten ohne Worte."},
    "es": {"title":"Treinta años en la ventana","description":"Ordena cuatro fotos. Un árbol, un timbre y una flor unen ocho historias sin palabras."},
    "pt-BR": {"title":"Trinta anos à janela","description":"Ordene quatro fotos. Uma árvore, uma campainha e uma flor ligam oito histórias sem palavras."}
  },
  color: "#fdf2df"
},
{
  title: "鸟窝要试睡",
  description: "拖枝搭窝，点交叉处系紧，再铺绒草。请小鸟试睡，找到会翘起的那根树枝。",
  path: "./games/nest-test/index.html",
  compositeScore: 94.3,
  category: "益智",
  genres: ["建造规划","手工创作"],
  cover: "./games/nest-test/cover.webp",
  searchAliases: ["噗通436","噗通 436","Boopland 436","新游第十九辑","436"],
  locales: {
    "en": {"title":"Nest Sleep Test","description":"Weave twigs, tie crossings and tuck in grass. Let the birds settle, then find which twig tips up."},
    "ja": {"title":"鳥の巣おためし便","description":"枝を渡し、交点を結んで草を敷こう。鳥が試しに寝ると浮いた枝が見えてきます。"},
    "ko": {"title":"새 둥지 시험대","description":"나뭇가지를 걸고 교차점을 묶어 풀을 깔아요. 새를 앉혀 들뜨는 가지를 찾아요."},
    "fr": {"title":"Un nid à l’essai","description":"Croisez des branches, nouez les croisements, ajoutez de l’herbe et testez le nid avec les oiseaux."},
    "de": {"title":"Probeliegen im Nest","description":"Kreuze Zweige, binde Knoten und polstere mit Gras. Lass die Vögel testen, welcher Zweig kippt."},
    "es": {"title":"Nido a prueba","description":"Cruza ramitas, ata las uniones y añade hierba. Deja que las aves prueben el nido."},
    "pt-BR": {"title":"Teste do ninho","description":"Cruze galhos, amarre as junções e forre com capim. As aves vão testar o ninho."}
  },
  color: "#fdf2df"
}
);
// 第十九辑结束

// 噗通466 · 第二十辑
window.GAME_LIST.push(
{
  title: "影子钉在这儿",
  description: "钉住影子再转动太阳，让小兔绕着木钉摘星，越过沟壑落到旗子旁。",
  path: "./games/shadow-pin/index.html",
  compositeScore: 93.8,
  category: "解谜",
  genres: ["物理机关"],
  cover: "./games/shadow-pin/cover.webp",
  searchAliases: ["噗通466","噗通 466","Boopland 466","新游第二十辑","466","437"],
  locales: {
    "en": {"title":"Pin My Shadow","description":"Pin the shadow and turn the sun. Swing the bunny over gaps, gather stars and reach the flag."},
    "ja": {"title":"影をここにとめて","description":"影をピンでとめて太陽を回そう。ウサギが谷を越え、星を集めて旗へ。"},
    "ko": {"title":"그림자를 콕","description":"그림자를 고정하고 해를 돌려요. 토끼가 골짜기를 넘어 별을 모아 깃발로 가요."},
    "fr": {"title":"Épingle mon ombre","description":"Épingle l’ombre et tourne le soleil. Fais sauter le lapin par-dessus les fossés pour cueillir les étoiles et rejoindre le drapeau."},
    "de": {"title":"Schatten fest!","description":"Stecke den Schatten fest und drehe die Sonne. Schwinge den Hasen über Gräben, sammle Sterne und erreiche die Fahne."},
    "es": {"title":"Clava mi sombra","description":"Sujeta la sombra y gira el sol para que el conejo cruce los barrancos y lleve las estrellas a la bandera."},
    "pt-BR": {"title":"Prenda minha sombra","description":"Prenda a sombra e gire o sol. Leve o coelho pelos abismos, pegue estrelas e chegue à bandeira."}
  },
  color: "#fcf1e0"
},
{
  title: "小狗绕大树",
  description: "牵小狗绕过树，带它回到小旗旁。到达时，绳子要同时碰响所有铃。",
  path: "./games/puppy-leash/index.html",
  compositeScore: 93.0,
  category: "动作",
  genres: ["物理机关","连线铺路"],
  cover: "./games/puppy-leash/cover.webp",
  searchAliases: ["噗通466","噗通 466","Boopland 466","新游第二十辑","466","438"],
  locales: {
    "en": {"title":"Leash & Bells","description":"Guide the pup around trees to the flag. Touch all the bells at once with the leash."},
    "ja": {"title":"子犬と鈴の木","description":"子犬を木の周りに連れていこう。旗でリードが全部の鈴に触れれば成功。"},
    "ko": {"title":"강아지와 방울 나무","description":"강아지와 나무를 돌아 깃발까지 가요. 줄이 모든 방울에 동시에 닿아야 해요."},
    "fr": {"title":"La laisse aux grelots","description":"Guide le chiot autour des arbres. Au drapeau, la laisse doit toucher tous les grelots."},
    "de": {"title":"Hund und Glöckchen","description":"Führe den Welpen um die Bäume. Am Ziel muss die Leine alle Glocken berühren."},
    "es": {"title":"Correa y cascabeles","description":"Guía al perro entre los árboles. En la bandera, la correa debe tocar todos los cascabeles."},
    "pt-BR": {"title":"Coleira e sinos","description":"Guie o cão entre as árvores. Na bandeira, a coleira deve tocar todos os sinos."}
  },
  color: "#fdf2df"
},
{
  title: "小鼠也能夺冠",
  description: "点两张不同组的签预演交换，让皇冠旁的选手夺冠。",
  path: "./games/bracket-mouse/index.html",
  compositeScore: 95.0,
  category: "策略",
  genres: ["回合战术"],
  cover: "./games/bracket-mouse/cover.webp",
  searchAliases: ["噗通466","噗通 466","Boopland 466","新游第二十辑","466","439"],
  locales: {
    "en": {"title":"Mouse for the Cup","description":"Tap two cards in different pairs to preview a swap. Crown the target."},
    "ja": {"title":"ねずみも優勝","description":"別の組の札を2枚選んで、王冠の選手を優勝させよう。"},
    "ko": {"title":"생쥐도 우승해","description":"다른 조에서 두 패를 골라 왕관 옆 선수를 우승시켜요."},
    "fr": {"title":"La souris championne","description":"Échange deux cartes de duels différents pour couronner la cible."},
    "de": {"title":"Maus im Finale","description":"Tausche zwei Karten aus verschiedenen Paaren. Kröne das Ziel."},
    "es": {"title":"El ratón campeón","description":"Cambia dos cartas de duelos distintos para coronar al favorito."},
    "pt-BR": {"title":"Ratinho campeão","description":"Troque duas cartas de duelos diferentes e coroe o favorito."}
  },
  color: "#fbeeda"
},
{
  title: "刺猬接果子",
  description: "转动刺猬接住水果。把挂果的刺转到下方，等篮子经过再卸下来。",
  path: "./games/quill-fruit/index.html",
  compositeScore: 95.0,
  category: "动作",
  genres: ["反应挑战"],
  cover: "./games/quill-fruit/cover.webp",
  searchAliases: ["噗通466","噗通 466","Boopland 466","新游第二十辑","466","440"],
  locales: {
    "en": {"title":"Hedgehog Harvest","description":"Spin to catch fruit on your quills. Turn a full quill down and drop the fruit into a passing basket."},
    "ja": {"title":"ハリネズミの果物採り","description":"回って針で果物をキャッチ。下を向けて通り過ぎるかごに落とそう。"},
    "ko": {"title":"고슴도치 과일 농장","description":"돌아서 가시로 과일을 받아요. 과일을 아래로 돌려 지나가는 바구니에 놓아요."},
    "fr": {"title":"Hérisson fruitier","description":"Tourne pour attraper les fruits sur tes piquants. Place-les en bas pour les lâcher dans un panier."},
    "de": {"title":"Igelernte","description":"Dreh dich, um Obst aufzufangen. Dreh volle Stacheln nach unten und lass die Früchte in den Korb fallen."},
    "es": {"title":"Erizo frutero","description":"Gira para atrapar fruta en las púas. Oriéntalas hacia abajo y suelta la fruta en una cesta."},
    "pt-BR": {"title":"Colheita do ouriço","description":"Gire para pegar frutas nos espinhos. Aponte para baixo e solte a fruta na cesta que passa."}
  },
  color: "#fdf2df"
},
{
  title: "楼下接好啦",
  description: "楼上的洞挪一格，楼下的小车就前进一步。等它对准包裹再让包裹落下。",
  path: "./games/floor-catch/index.html",
  compositeScore: 93.8,
  category: "解谜",
  genres: ["物理机关"],
  cover: "./games/floor-catch/cover.webp",
  searchAliases: ["噗通466","噗通 466","Boopland 466","新游第二十辑","466","441"],
  locales: {
    "en": {"title":"Catch It Downstairs","description":"Each move of the hole advances the cart below. Line it up to catch every parcel."},
    "ja": {"title":"下で受け止めて！","description":"上の穴を動かすたびに下の台車が進む。荷物の真下に合わせよう。"},
    "ko": {"title":"아래층에서 받아!","description":"위층 구멍이 움직일 때마다 아래 수레가 전진해요. 소포를 떨어뜨릴 때 꼭 맞춰요."},
    "fr": {"title":"Réception en bas","description":"Chaque déplacement du trou fait avancer le chariot en bas. Aligne-le pour rattraper chaque colis."},
    "de": {"title":"Unten auffangen","description":"Mit jeder Bewegung des Lochs fährt der Wagen unten weiter. Lasse alle Pakete genau hineinfallen."},
    "es": {"title":"¡Recógelo abajo!","description":"Cada movimiento del agujero hace avanzar el carro de abajo. Alinea la entrega de cada paquete."},
    "pt-BR": {"title":"Pegue lá embaixo","description":"Cada movimento do buraco avança o carrinho de baixo. Alinhe-o para receber cada pacote."}
  },
  color: "#fcf1e0"
},
{
  title: "谁在镜头后",
  description: "放大全家福里的反光和影子，用两条线索认出拍照的人。",
  path: "./games/frame-witness/index.html",
  compositeScore: 93.8,
  category: "解谜",
  genres: ["侦探推理","剧情流"],
  cover: "./games/frame-witness/cover.webp",
  searchAliases: ["噗通466","噗通 466","Boopland 466","新游第二十辑","466","442"],
  locales: {
    "en": {"title":"Behind the Lens","description":"Magnify reflections and shadows in family photos. Find two clues that identify the photographer."},
    "ja": {"title":"レンズの向こうは誰？","description":"家族写真の反射や影を拡大して、二つの手掛かりから撮影者を見つけよう。"},
    "ko": {"title":"렌즈 뒤의 사람","description":"가족사진의 반사와 그림자를 확대해 단서 두 개로 찍은 사람을 찾으세요."},
    "fr": {"title":"Derrière l’objectif","description":"Agrandissez les reflets et les ombres. Deux indices révèlent qui a pris la photo de famille."},
    "de": {"title":"Hinter der Kamera","description":"Vergrößere Spiegelungen und Schatten. Finde zwei Spuren zur Person hinter der Kamera."},
    "es": {"title":"Tras el objetivo","description":"Amplía reflejos y sombras en las fotos familiares y descubre con dos pistas quién las tomó."},
    "pt-BR": {"title":"Atrás da lente","description":"Amplie reflexos e sombras nas fotos da família e descubra por duas pistas quem as tirou."}
  },
  color: "#fdf2df"
},
{
  title: "一竿过九弯",
  description: "按住浅滩落竿，让竹筏借水流转弯。松手后，竹筏沿着转弯时的方向滑出去。",
  path: "./games/pole-raft/index.html",
  compositeScore: 94.3,
  category: "动作",
  genres: ["驾驶竞速","物理机关"],
  cover: "./games/pole-raft/cover.webp",
  searchAliases: ["噗通466","噗通 466","Boopland 466","新游第二十辑","466","443"],
  locales: {
    "en": {"title":"Nine River Bends","description":"Hold a shallow spot to plant your pole. Swing the raft around it, then release to glide away."},
    "ja": {"title":"ひと竿で九曲がり","description":"浅瀬を長押しして竿を立てよう。流れでいかだを回し、離して飛び出そう。"},
    "ko": {"title":"아홉 굽이 뗏목","description":"얕은 곳을 길게 눌러 장대를 짚어요. 물살로 뗏목을 돌리고 놓아서 앞으로 나아가요."},
    "fr": {"title":"Neuf méandres","description":"Plante ta perche dans les hauts-fonds. Fais pivoter le radeau et relâche pour filer."},
    "de": {"title":"Neun Flusskurven","description":"Halte eine flache Stelle gedrückt. Schwing das Floß um die Stange und lass los."},
    "es": {"title":"Nueve meandros","description":"Mantén pulsado un bajío para clavar la pértiga. Gira la balsa y suelta para deslizarte."},
    "pt-BR": {"title":"Nove curvas","description":"Segure na parte rasa para fincar a vara. Faça a jangada girar e solte para deslizar."}
  },
  color: "#fdf2df"
},
{
  title: "明天借我半天",
  description: "刷漆过夜、缝好戏服，晴天排练，下午演出。加班可借明早。",
  path: "./games/borrowed-morning/index.html",
  compositeScore: 94.3,
  category: "策略",
  genres: ["模拟经营"],
  cover: "./games/borrowed-morning/cover.webp",
  searchAliases: ["噗通466","噗通 466","Boopland 466","新游第二十辑","466","444"],
  locales: {
    "en": {"title":"Borrow Tomorrow","description":"Dry paint overnight, sew, rehearse in sun and perform in the afternoon. Borrow tomorrow’s morning once."},
    "ja": {"title":"明日を半日貸して","description":"塗って一晩乾かし、服を縫い、晴れに稽古、午後に公演。明朝を一度借りよう。"},
    "ko": {"title":"내일을 빌려줘","description":"칠하고 밤새 말려요. 의상을 짓고 맑을 때 연습 후 오후에 공연해요. 내일 아침도 빌릴 수 있어요."},
    "fr": {"title":"Emprunter demain","description":"Peins, laisse sécher la nuit, couds, répète au soleil et joue après midi. Emprunte un matin."},
    "de": {"title":"Morgen ausleihen","description":"Farbe über Nacht trocknen, nähen, bei Sonne proben, nachmittags spielen. Leihe einen Morgen."},
    "es": {"title":"Préstame mañana","description":"Pinta y seca de noche, cose, ensaya al sol y actúa por la tarde. Pide una mañana."},
    "pt-BR": {"title":"Empreste amanhã","description":"Pinte e seque à noite, costure, ensaie ao sol e atue à tarde. Tome uma manhã emprestada."}
  },
  color: "#fbeeda"
},
{
  title: "河狸开闸",
  description: "打开横阀，让一只船下降的水托起另一只。尽量少补水，把船送回各自的码头。",
  path: "./games/beaver-locks/index.html",
  compositeScore: 95.0,
  category: "解谜",
  genres: ["物理机关","数字逻辑"],
  cover: "./games/beaver-locks/cover.webp",
  searchAliases: ["噗通466","噗通 466","Boopland 466","新游第二十辑","466","445"],
  locales: {
    "en": {"title":"Beaver Locks","description":"Open a valve to lower one boat and lift its neighbor. Reach both docks with as few refills as possible."},
    "ja": {"title":"ビーバーの水門","description":"水門を開けて一方の船を下げ、隣の船を浮かべよう。少ない補給で両船を港へ。"},
    "ko": {"title":"비버의 수문","description":"수문을 열어 한 배를 내리고 옆 배를 띄워요. 물을 아껴 두 배를 부두로 보내요."},
    "fr": {"title":"Écluses du castor","description":"Ouvre une vanne pour abaisser une barque et soulever sa voisine. Rejoins les quais avec un minimum de remplissages."},
    "de": {"title":"Biberschleusen","description":"Öffne ein Ventil, um ein Boot zu senken und das andere zu heben. Bringe beide mit wenig Zusatzwasser an die Stege."},
    "es": {"title":"Esclusas del castor","description":"Abre una válvula para bajar una barca y elevar otra. Llega a ambos muelles con pocas recargas."},
    "pt-BR": {"title":"Eclusas do castor","description":"Abra uma válvula para baixar um barco e levantar o outro. Chegue aos dois cais com poucas recargas."}
  },
  color: "#fcf1e0"
},
{
  title: "挑一只送给你",
  description: "先放左下角的动物，再送对手一只。三只排成线，耳形或围巾相同就赢。",
  path: "./games/gift-line/index.html",
  compositeScore: 95.0,
  category: "棋牌",
  genres: ["双人同屏","棋类对弈"],
  cover: "./games/gift-line/cover.webp",
  searchAliases: ["噗通466","噗通 466","Boopland 466","新游第二十辑","466","446"],
  locales: {
    "en": {"title":"A Gift for You","description":"Place the lower left pet, then gift one. Line up three matching ears or scarves."},
    "ja": {"title":"一匹あげる","description":"左下の子を置き、相手に一匹贈ろう。耳かマフラーが3つ並べば勝ち。"},
    "ko": {"title":"한 마리 줄게","description":"왼쪽 아래 동물을 놓고 하나를 선물해요. 같은 귀나 목도리 셋을 이어요."},
    "fr": {"title":"Un cadeau pour toi","description":"Pose l’animal en bas à gauche puis offres-en un. Aligne trois oreilles ou écharpes identiques."},
    "de": {"title":"Ein Tier für dich","description":"Setze das Tier unten links und verschenke eins. Drei gleiche Ohren oder Schals in Reihe gewinnen."},
    "es": {"title":"Un regalo para ti","description":"Pon el de abajo a la izquierda y regala uno. Alinea tres orejas o bufandas iguales."},
    "pt-BR": {"title":"Um presente para você","description":"Ponha o do canto esquerdo e ofereça um. Alinhe três orelhas ou cachecóis iguais."}
  },
  color: "#fbeeda"
},
{
  title: "想要的别打坏",
  description: "敲发条芯停龙。拆掉亮起的部件可免伤，但过桥要翼，破墙要锤。",
  path: "./games/spare-the-wing/index.html",
  compositeScore: 96.8,
  category: "策略",
  genres: ["回合战术"],
  cover: "./games/spare-the-wing/cover.webp",
  searchAliases: ["噗通466","噗通 466","Boopland 466","新游第二十辑","466","447"],
  locales: {
    "en": {"title":"Spare the Wing","description":"Hit the core to stop the dragon. Break the lit part to block, but save wings for bridges and hammers for walls."},
    "ja": {"title":"壊さずにほしい","description":"芯を叩いて竜を止めよう。光る部品を壊せば安全。橋には翼、壁には槌が必要。"},
    "ko": {"title":"부수지 말아요","description":"심장을 쳐 용을 멈춰요. 빛나는 부품을 깨면 안전하지만 다리에는 날개, 벽에는 망치가 필요해요."},
    "fr": {"title":"Garde ses ailes","description":"Frappe le cœur. Brise la pièce allumée pour te protéger, mais garde l’aile pour le pont ou le marteau pour le mur."},
    "de": {"title":"Lass den Flügel heil","description":"Triff den Kern. Zerstöre das leuchtende Teil zur Abwehr. Flügel für Brücken, Hammer für Mauern aufheben."},
    "es": {"title":"Cuida esas alas","description":"Golpea el núcleo. Rompe la pieza encendida para defenderte, pero guarda alas para puentes y martillo para muros."},
    "pt-BR": {"title":"Poupe as asas","description":"Bata no núcleo. Quebre a peça acesa para se proteger. Guarde a asa para pontes e o martelo para muros."}
  },
  color: "#fbeeda"
},
{
  title: "一盏走马灯",
  description: "把剪影贴上两层纸筒，拨动灯座，让小兔在窗前追上月亮。",
  path: "./games/shadow-carousel/index.html",
  compositeScore: 94.3,
  category: "益智",
  genres: ["手工创作","物理机关"],
  cover: "./games/shadow-carousel/cover.webp",
  searchAliases: ["噗通466","噗通 466","Boopland 466","新游第二十辑","466","448"],
  locales: {
    "en": {"title":"Paper Moon Lantern","description":"Place silhouettes on two paper drums and turn the lantern until the rabbit catches the moon."},
    "ja": {"title":"回り灯籠","description":"二重の筒に切り絵を貼って灯籠を回し、窓辺でうさぎと月を会わせよう。"},
    "ko": {"title":"달빛 회전등","description":"두 겹의 원통에 그림자를 붙이고 등을 돌려 토끼가 달을 잡게 하세요."},
    "fr": {"title":"La lanterne qui tourne","description":"Placez les silhouettes sur deux cylindres. Faites tourner la lanterne pour que le lapin rattrape la lune."},
    "de": {"title":"Schattenlaterne","description":"Klebe Figuren auf zwei Papierrollen. Drehe die Laterne, bis der Hase den Mond einholt."},
    "es": {"title":"Farol de sombras","description":"Pon siluetas en dos cilindros de papel y gira el farol hasta que el conejo alcance la luna."},
    "pt-BR": {"title":"Lanterna de sombras","description":"Ponha silhuetas em dois cilindros de papel e gire a lanterna até o coelho alcançar a lua."}
  },
  color: "#fdf2df"
},
{
  title: "小鸡躲沙包",
  description: "拖着小鸡躲开沙包，松手张开翅膀。正面接稳一个，就能救回一个队友。",
  path: "./games/chick-dodge/index.html",
  compositeScore: 93.8,
  category: "动作",
  genres: ["跳跃闪避","反应挑战"],
  cover: "./games/chick-dodge/cover.webp",
  searchAliases: ["噗通466","噗通 466","Boopland 466","新游第二十辑","466","449"],
  locales: {
    "en": {"title":"Chick Dodgeball","description":"Drag the chick to dodge. Release to spread its wings. Catch a bag head-on to bring back a teammate."},
    "ja": {"title":"ひよこドッジ","description":"ヒヨコをドラッグで動かし、離して羽を広げよう。正面で受けると仲間が戻るよ。"},
    "ko": {"title":"병아리 피구","description":"병아리를 끌어 피하고 놓으면 날개를 펴요. 정면에서 받으면 동료가 돌아와요."},
    "fr": {"title":"Poussin esquive","description":"Fais glisser le poussin pour esquiver. Relâche pour ouvrir ses ailes. Une prise de face ramène un ami."},
    "de": {"title":"Kükenball","description":"Zieh das Küken aus dem Weg. Lass los, um die Flügel zu öffnen. Fang von vorn, um Freunde zurückzuholen."},
    "es": {"title":"Pollito esquiva","description":"Arrastra al pollito para esquivar y suelta para abrir las alas. Si atrapas de frente, recuperas un compañero."},
    "pt-BR": {"title":"Pintinho na queimada","description":"Arraste o pintinho para desviar e solte para abrir as asas. Pegue de frente para trazer um amigo de volta."}
  },
  color: "#fdf2df"
},
{
  title: "果酱夹心消",
  description: "点同排两片一样的吐司，夹走中间的水果。上面的食材会掉下来，别把辣椒夹进订单。",
  path: "./games/jam-sandwich/index.html",
  compositeScore: 93.0,
  category: "益智",
  genres: ["消除","美食制作"],
  cover: "./games/jam-sandwich/cover.webp",
  searchAliases: ["噗通466","噗通 466","Boopland 466","新游第二十辑","466","450"],
  locales: {
    "en": {"title":"Jam Sandwiches","description":"Tap matching toast in one row to sandwich the fruit. Ingredients tumble down. Keep chilies out of each order!"},
    "ja": {"title":"ジャムサンド屋さん","description":"同じ列のパンで果物を挟もう。上から具が落ちてくるよ。唐辛子に注意！"},
    "ko": {"title":"잼 샌드위치","description":"같은 줄의 같은 토스트로 과일을 끼워요. 위 재료가 떨어져요. 고추는 조심하세요."},
    "fr": {"title":"Tartines à la confiture","description":"Choisis deux toasts identiques sur une ligne pour prendre les fruits. Les ingrédients dégringolent. Évite les piments !"},
    "de": {"title":"Marmeladenbrot","description":"Wähle zwei gleiche Toasts einer Reihe und nimm die Früchte dazwischen. Zutaten rutschen nach. Vorsicht vor Chili!"},
    "es": {"title":"Sándwich de mermelada","description":"Toca dos tostadas iguales en una fila para recoger la fruta. Los ingredientes caen. ¡Cuidado con el chile!"},
    "pt-BR": {"title":"Sanduíche de geleia","description":"Toque em duas torradas iguais na fileira para pegar as frutas. Os ingredientes caem. Cuidado com a pimenta!"}
  },
  color: "#fcf1e0"
},
{
  title: "宝箱是诱饵",
  description: "点滑梯加金币，把勇者引离宝库。点勇者查路线，慢放看谁先拿走钱。",
  path: "./games/golden-detour/index.html",
  compositeScore: 93.5,
  category: "策略",
  genres: ["塔防"],
  cover: "./games/golden-detour/cover.webp",
  searchAliases: ["噗通466","噗通 466","Boopland 466","新游第二十辑","466","451"],
  locales: {
    "en": {"title":"A Glittering Trap","description":"Bait slides with coins. Tap a hero to see the route. Preview who takes the gold first."},
    "ja": {"title":"宝箱はおとり","description":"滑り台に金貨を置く。勇者で道を確認し、先に取る人を再生。"},
    "ko": {"title":"미끼 보물상자","description":"미끄럼틀에 동전을 놓아요. 용사를 눌러 경로를 보고 누가 먼저 가져가는지 확인해요."},
    "fr": {"title":"L’appât doré","description":"Appâte les héros sur les toboggans. Touche un héros et regarde qui prend l’or."},
    "de": {"title":"Gold als Köder","description":"Locke Helden auf Rutschen. Tippe auf Helden und prüfe, wer zuerst kassiert."},
    "es": {"title":"El cofre trampa","description":"Pon oro en los toboganes. Toca un héroe y mira quién lo recoge antes."},
    "pt-BR": {"title":"Isca dourada","description":"Atraia para os escorregadores. Toque no herói e veja quem pega o ouro antes."}
  },
  color: "#fbeeda"
},
{
  title: "布偶小诊所",
  description: "挪棉花、改针脚，帮垂耳兔坐稳，再试试能不能抱紧小熊。",
  path: "./games/plush-infirmary/index.html",
  compositeScore: 95.0,
  category: "益智",
  genres: ["手工创作","物理机关"],
  cover: "./games/plush-infirmary/cover.webp",
  searchAliases: ["噗通466","噗通 466","Boopland 466","新游第二十辑","466","452"],
  locales: {
    "en": {"title":"Plush Toy Clinic","description":"Move stuffing and adjust stitches so a floppy rabbit can sit up and hug a bear."},
    "ja": {"title":"ぬいぐるみ診療所","description":"綿を動かし縫い目を調整して、たれ耳うさぎを座らせてくまを抱っこさせよう。"},
    "ko": {"title":"인형 진료소","description":"솜을 옮기고 바느질을 고쳐 토끼가 앉아서 곰을 안도록 도와주세요."},
    "fr": {"title":"Clinique des peluches","description":"Déplacez la ouate et ajustez les coutures pour que le lapin tienne assis et serre l’ourson."},
    "de": {"title":"Kuscheltierklinik","description":"Verteile Füllwatte und ändere Nähte, damit der Hase sitzen und den Bären umarmen kann."},
    "es": {"title":"Clínica de peluches","description":"Reparte el relleno y ajusta las puntadas para que el conejo se siente y abrace al oso."},
    "pt-BR": {"title":"Clínica de pelúcias","description":"Distribua o enchimento e ajuste os pontos para o coelho se sentar e abraçar o urso."}
  },
  color: "#fdf2df"
},
{
  title: "邮票别撕散",
  description: "点剪刀预演。小块归你，大块留给对手继续撕。平分时对方选。",
  path: "./games/stamp-rivals/index.html",
  compositeScore: 94.3,
  category: "棋牌",
  genres: ["双人同屏","棋类对弈"],
  cover: "./games/stamp-rivals/cover.webp",
  searchAliases: ["噗通466","噗通 466","Boopland 466","新游第二十辑","466","453"],
  locales: {
    "en": {"title":"Keep the Pair","description":"Tap scissors to preview. Take the smaller piece. Your rival keeps cutting the larger one and chooses on ties."},
    "ja": {"title":"切手を離さないで","description":"はさみで予告。小さい方をもらう。同じなら相手が選び、残りを切る。"},
    "ko": {"title":"붙어 있는 우표","description":"가위로 미리 봐요. 작은 쪽은 내 것, 큰 쪽은 상대가 계속 잘라요. 같으면 상대가 골라요."},
    "fr": {"title":"Timbres en duo","description":"Touche les ciseaux. Prends le petit bloc. L’autre joue sur le grand et choisit en cas d’égalité."},
    "de": {"title":"Marken im Paar","description":"Schere antippen. Du nimmst das kleinere Stück. Dein Gegenüber spielt am größeren weiter und wählt bei Gleichstand."},
    "es": {"title":"Sellos en pareja","description":"Toca tijeras. Toma el trozo menor. El rival sigue con el mayor y elige si empatan."},
    "pt-BR": {"title":"Selos em dupla","description":"Toque na tesoura. Pegue a parte menor. O rival segue na maior e escolhe se empatar."}
  },
  color: "#fbeeda"
},
{
  title: "蚂蚁闻香路",
  description: "点路加香，再点擦除。工蚁跟浓香，搬到果子会给回程补香。",
  path: "./games/scent-trail/index.html",
  compositeScore: 94.3,
  category: "策略",
  genres: ["回合战术","种植养成"],
  cover: "./games/scent-trail/cover.webp",
  searchAliases: ["噗通466","噗通 466","Boopland 466","新游第二十辑","466","454"],
  locales: {
    "en": {"title":"Follow the Scent","description":"Tap a path to scent it, again to erase. Ants follow stronger scents and reinforce successful routes."},
    "ja": {"title":"香りの道しるべ","description":"道を押して香りを足し、もう一度で消す。アリは強い香りを追い、収穫で補う。"},
    "ko": {"title":"개미 향기 길","description":"길을 눌러 향을 더하고 다시 눌러 지워요. 개미는 진한 향을 따라가고 수확하면 보충해요."},
    "fr": {"title":"Sur la piste","description":"Touche pour parfumer, encore pour effacer. Les fourmis suivent et renforcent les pistes fructueuses."},
    "de": {"title":"Duftspur","description":"Tippe für Duft, erneut zum Löschen. Ameisen folgen stärkeren Spuren und verstärken sie bei Erfolg."},
    "es": {"title":"Rastro de hormigas","description":"Toca para perfumar y otra vez para borrar. Siguen el olor más fuerte y lo refuerzan al recoger fruta."},
    "pt-BR": {"title":"Trilha de formigas","description":"Toque para perfumar e de novo para apagar. Seguem o cheiro forte e reforçam caminhos com fruta."}
  },
  color: "#fbeeda"
},
{
  title: "奶油转一圈",
  description: "横拖裱花嘴，在旋转的蛋糕上挤出花瓣。换色重放手势，再添一层。",
  path: "./games/icing-orbit/index.html",
  compositeScore: 94.3,
  category: "休闲",
  genres: ["美食制作","手工创作"],
  cover: "./games/icing-orbit/cover.webp",
  searchAliases: ["噗通466","噗通 466","Boopland 466","新游第二十辑","466","455"],
  locales: {
    "en": {"title":"Icing in Bloom","description":"Slide the piping tip across a spinning cake to draw petals. Replay your gesture in another color."},
    "ja": {"title":"くるくるクリーム","description":"回るケーキに横の動きで花びらを絞り、色を変えて重ねよう。"},
    "ko": {"title":"빙글빙글 생크림","description":"돌아가는 케이크에 꽃잎을 짜고 다른 색으로 동작을 재생해 겹쳐요."},
    "fr": {"title":"Fleurs de crème","description":"Déplacez la douille sur un gâteau tournant pour tracer des pétales. Rejouez le geste dans une autre couleur."},
    "de": {"title":"Sahneblüten","description":"Ziehe die Tülle über den drehenden Kuchen. Wiederhole deine Blüten in einer zweiten Farbe."},
    "es": {"title":"Flores de crema","description":"Mueve la manga sobre la tarta giratoria y dibuja pétalos. Repite el gesto en otro color."},
    "pt-BR": {"title":"Flores de glacê","description":"Mova o bico sobre o bolo giratório para desenhar pétalas. Repita o gesto em outra cor."}
  },
  color: "#fdf2df"
},
{
  title: "小心劈叉！",
  description: "两脚踩在不同的车顶，车却越开越远。一次拖动一只鞋，换车去终点。",
  path: "./games/split-rides/index.html",
  compositeScore: 94.3,
  category: "动作",
  genres: ["跳跃闪避","驾驶竞速"],
  cover: "./games/split-rides/cover.webp",
  searchAliases: ["噗通466","噗通 466","Boopland 466","新游第二十辑","466","456"],
  locales: {
    "en": {"title":"Mind the Split!","description":"Your feet are on two cars drifting apart. Drag one shoe at a time to reach the finish."},
    "ja": {"title":"開脚に注意！","description":"両足の下の車が離れていく。片足ずつドラッグして車を乗り継ぎゴールへ。"},
    "ko": {"title":"다리 찢기 조심!","description":"두 발 아래 차가 서로 멀어져요. 신발을 하나씩 끌어 옮기며 결승선에 도착해요."},
    "fr": {"title":"Gare au grand écart !","description":"Les voitures sous tes pieds se séparent. Déplace une chaussure à la fois pour arriver au bout."},
    "de": {"title":"Spagat in Sicht!","description":"Die Autos unter deinen Füßen fahren auseinander. Zieh einen Schuh nach dem anderen zum Ziel."},
    "es": {"title":"¡Cuidado con el paso!","description":"Los coches bajo tus pies se separan. Arrastra un zapato cada vez hasta la meta."},
    "pt-BR": {"title":"Cuidado com o passo!","description":"Os carros sob seus pés se afastam. Arraste um sapato de cada vez até a chegada."}
  },
  color: "#fdf2df"
},
{
  title: "布丁分头走",
  description: "切开四格布丁，分头钻窄缝、压踏板。选好两块的分量，让它们在拼盘上重新合体。",
  path: "./games/pudding-split/index.html",
  compositeScore: 94.3,
  category: "解谜",
  genres: ["推箱滑块","物理机关"],
  cover: "./games/pudding-split/cover.webp",
  searchAliases: ["噗通466","噗通 466","Boopland 466","新游第二十辑","466","457"],
  locales: {
    "en": {"title":"Pudding Partners","description":"Slice four portions into two pieces. Slip through gaps, weigh down switches and reunite on the platter."},
    "ja": {"title":"プリンを切り分けて","description":"4切れ分のプリンを2つに。すき間やスイッチに合う大きさに分け、皿で元に戻そう。"},
    "ko": {"title":"푸딩 나눠 가기","description":"네 칸 푸딩을 둘로 나눠요. 틈을 지나 발판을 누르고 접시에서 합쳐요."},
    "fr": {"title":"Flans séparés","description":"Découpe le flan en deux parts. Glisse dans les passages étroits, active les dalles et réunis les parts sur le plat."},
    "de": {"title":"Pudding zu zweit","description":"Schneide den Pudding in zwei Teile. Passe durch Engstellen, beschwere Schalter und füge die Teile auf der Platte zusammen."},
    "es": {"title":"Flan en dos","description":"Divide el flan en dos partes. Cruza pasos estrechos, pulsa interruptores y reúne las partes en el plato."},
    "pt-BR": {"title":"Pudim em partes","description":"Corte o pudim em duas partes. Passe pelas frestas, pressione botões e junte as partes no prato."}
  },
  color: "#fcf1e0"
},
{
  title: "暂停键只有一颗",
  description: "点一下，把飞过的箱子停成踏板。再点风车，脚下的箱子又会继续飞。",
  path: "./games/freeze-step/index.html",
  compositeScore: 93.8,
  category: "动作",
  genres: ["物理机关","反应挑战"],
  cover: "./games/freeze-step/cover.webp",
  searchAliases: ["噗通466","噗通 466","Boopland 466","新游第二十辑","466","458"],
  locales: {
    "en": {"title":"One Freeze Button","description":"Tap a flying crate to freeze it into a step. Freeze a windmill and the crate starts moving again."},
    "ja": {"title":"止められるのは一つ","description":"箱をタップで止めて足場にしよう。風車を止めると箱はまた動き出す。"},
    "ko": {"title":"정지 버튼 하나","description":"날아오는 상자를 눌러 발판으로 만들어요. 풍차를 멈추면 상자가 다시 움직여요."},
    "fr": {"title":"Un seul arrêt","description":"Touche une caisse en vol pour en faire une marche. Fige un moulin et la caisse repart."},
    "de": {"title":"Nur eine Pause","description":"Halte eine fliegende Kiste als Stufe an. Stoppst du die Mühle, fliegt die Kiste weiter."},
    "es": {"title":"Una sola pausa","description":"Toca la caja para usarla como escalón. Detén el molino y la caja volverá a moverse."},
    "pt-BR": {"title":"Uma única pausa","description":"Toque na caixa para usá-la como degrau. Pare o moinho e a caixa voltará a se mover."}
  },
  color: "#fdf2df"
},
{
  title: "踩着箭上去",
  description: "拖动瞄准，把箭钉进木墙。点箭尾跳上去。射出第四箭，最早的踏板就会缩回。",
  path: "./games/arrow-ascent/index.html",
  compositeScore: 94.3,
  category: "动作",
  genres: ["瞄准弹射","跳跃闪避"],
  cover: "./games/arrow-ascent/cover.webp",
  searchAliases: ["噗通466","噗通 466","Boopland 466","新游第二十辑","466","459"],
  locales: {
    "en": {"title":"Arrow Ascent","description":"Drag to shoot into wood. Tap the tail of an arrow to jump onto it. A fourth shot retracts the oldest step."},
    "ja": {"title":"矢の階段","description":"ドラッグで木に矢を射て、矢尻の反対側をタップして跳ぼう。4本目で最初の矢は消える。"},
    "ko": {"title":"화살 계단","description":"끌어서 나무에 화살을 쏘고 화살 끝을 눌러 올라요. 네 번째 화살을 쏘면 첫 발판이 사라져요."},
    "fr": {"title":"Escalier de flèches","description":"Vise le bois et touche le bout de la flèche pour sauter dessus. Le quatrième tir retire la première marche."},
    "de": {"title":"Pfeiltreppe","description":"Schieße ins Holz und tippe zum Springen auf das Pfeilende. Beim vierten Schuss verschwindet die erste Stufe."},
    "es": {"title":"Escalera de flechas","description":"Arrastra para disparar a la madera y toca la cola para saltar. La cuarta flecha retira el primer peldaño."},
    "pt-BR": {"title":"Escada de flechas","description":"Arraste para atirar na madeira e toque na cauda para saltar. A quarta flecha recolhe o primeiro degrau."}
  },
  color: "#fdf2df"
},
{
  title: "摇一场小雪",
  description: "摆树枝、转屋檐，拨动玻璃球，看雪花落在哪儿，给小动物留条路。",
  path: "./games/snowglobe-studio/index.html",
  compositeScore: 94.3,
  category: "休闲",
  genres: ["手工创作","物理机关"],
  cover: "./games/snowglobe-studio/cover.webp",
  searchAliases: ["噗通466","噗通 466","Boopland 466","新游第二十辑","466","460"],
  locales: {
    "en": {"title":"A Little Snowfall","description":"Set the branches and turn the roof. Shake the globe and leave a path through the snow."},
    "ja": {"title":"スノードームの小雪","description":"枝や屋根を動かしてスノードームを振り、小さな動物の通り道を残そう。"},
    "ko": {"title":"작은 눈보라","description":"가지와 지붕을 놓고 유리구를 흔들어 눈 속에 동물의 길을 남겨요."},
    "fr": {"title":"Un peu de neige","description":"Disposez les branches et inclinez le toit. Secouez la boule et gardez un chemin dans la neige."},
    "de": {"title":"Ein Hauch Schnee","description":"Setze Äste und neige das Dach. Schüttle die Kugel und lass einen Weg im Schnee frei."},
    "es": {"title":"Un poco de nieve","description":"Coloca ramas, gira el tejado y agita la bola para dejar un camino entre la nieve."},
    "pt-BR": {"title":"Uma pequena nevasca","description":"Coloque galhos, gire o telhado e sacuda o globo para deixar um caminho na neve."}
  },
  color: "#fdf2df"
},
{
  title: "宝箱还得背下山",
  description: "每走过一张地形牌，脚下的路就翻面。上山拿宝箱时，记得给负重的自己留条下山路。",
  path: "./games/summit-chest/index.html",
  compositeScore: 95.0,
  category: "策略",
  genres: ["冒险探索","回合战术"],
  cover: "./games/summit-chest/cover.webp",
  searchAliases: ["噗通466","噗通 466","Boopland 466","新游第二十辑","466","461"],
  locales: {
    "en": {"title":"The Treasure Trek","description":"Each terrain card flips as you leave it. Keep a way back to camp when you fetch the heavy treasure."},
    "ja": {"title":"宝箱を背負って下山","description":"通った地形カードが裏返る。山頂の宝箱を背負って帰れる道を残そう。"},
    "ko": {"title":"보물 상자를 메고 하산","description":"지나간 지형 카드가 뒤집혀요. 산꼭대기 보물 상자를 메고 돌아올 길을 남겨요."},
    "fr": {"title":"Le retour du trésor","description":"Chaque carte de terrain se retourne après ton passage. Préserve un chemin pour rapporter le lourd coffre au camp."},
    "de": {"title":"Mit Schatz ins Tal","description":"Jede Geländekarte dreht sich nach dem Verlassen um. Halte einen Rückweg mit der schweren Schatztruhe frei."},
    "es": {"title":"El tesoro de vuelta","description":"Cada carta de terreno se voltea al salir. Deja un camino de vuelta al campamento con el cofre a cuestas."},
    "pt-BR": {"title":"O tesouro na volta","description":"Cada carta de terreno vira ao sair. Deixe um caminho de volta ao acampamento com o baú pesado."}
  },
  color: "#fcf1e0"
},
{
  title: "球门长腿了",
  description: "拖动球门把球顶走，松手才会开门。让反弹的球从正面滚进自己的门里。",
  path: "./games/running-goals/index.html",
  compositeScore: 95.0,
  category: "动作",
  genres: ["双人同屏","体育运动"],
  cover: "./games/running-goals/cover.webp",
  searchAliases: ["噗通466","噗通 466","Boopland 466","新游第二十辑","466","462"],
  locales: {
    "en": {"title":"Goals on the Run","description":"Drag your goal to hit the ball. Release to open up and catch a rebound from the front."},
    "ja": {"title":"走るゴール","description":"ゴールをドラッグして球を弾こう。離すと開くので、跳ね返った球を正面からキャッチ。"},
    "ko": {"title":"달리는 골대","description":"골대를 끌어 공을 튕겨요. 손을 놓아 문을 열고 반사된 공을 정면에서 받아요."},
    "fr": {"title":"Buts en cavale","description":"Déplace ton but pour frapper la balle. Relâche pour ouvrir et attraper le rebond de face."},
    "de": {"title":"Laufende Tore","description":"Zieh dein Tor zum Schlagen. Lass los, um es zu öffnen und den Abpraller von vorn zu fangen."},
    "es": {"title":"Porterías a la carrera","description":"Arrastra tu portería para golpear. Suelta para abrirla y atrapa el rebote de frente."},
    "pt-BR": {"title":"Gols em fuga","description":"Arraste o gol para rebater. Solte para abrir e pegue o rebote de frente."}
  },
  color: "#fdf2df"
},
{
  title: "小熊打铁铺",
  description: "一锤把铁挤向隔壁，对准锁销，试着用一把双面钥匙开两把锁。",
  path: "./games/cub-keysmith/index.html",
  compositeScore: 95.0,
  category: "益智",
  genres: ["数字逻辑","手工创作"],
  cover: "./games/cub-keysmith/cover.webp",
  searchAliases: ["噗通466","噗通 466","Boopland 466","新游第二十辑","466","463"],
  locales: {
    "en": {"title":"Cub’s Key Forge","description":"Hammer iron into neighboring teeth, align the pins and open two locks with one double-sided key."},
    "ja": {"title":"こぐまの鍵工房","description":"鉄を隣の歯に移してピンを揃え、両面鍵で二つの錠を開けよう。"},
    "ko": {"title":"아기 곰의 대장간","description":"쇠를 옆 칸으로 두드려 핀을 맞추고 양면 열쇠로 자물쇠 두 개를 열어요."},
    "fr": {"title":"La forge de l’ourson","description":"Martelez le fer vers la dent voisine et ouvrez deux serrures avec une clé à deux faces."},
    "de": {"title":"Bärchens Schmiede","description":"Schlage Eisen zum nächsten Zahn und öffne zwei Schlösser mit einem doppelseitigen Schlüssel."},
    "es": {"title":"La forja del osito","description":"Golpea el hierro hacia el diente vecino y abre dos cerraduras con una llave de dos caras."},
    "pt-BR": {"title":"A forja do ursinho","description":"Martele o ferro para o dente vizinho e abra duas fechaduras com uma chave dupla."}
  },
  color: "#fdf2df"
},
{
  title: "我把路吃掉了",
  description: "沿横竖方向按数字跳，只数剩下的饼干。吃完整盘，最后一跳落进牛奶杯。",
  path: "./games/cookie-path/index.html",
  compositeScore: 95.0,
  category: "解谜",
  genres: ["数字逻辑","连线铺路"],
  cover: "./games/cookie-path/cover.webp",
  searchAliases: ["噗通466","噗通 466","Boopland 466","新游第二十辑","466","464"],
  locales: {
    "en": {"title":"I Ate the Path","description":"Jump the number shown, counting only the cookies left in a row or column. Clear the plate and land in the milk."},
    "ja": {"title":"道を食べちゃった","description":"縦横に数字の分だけ跳ぼう。残ったクッキーだけを数え、最後はミルクへ。"},
    "ko": {"title":"길을 먹어 버렸어","description":"가로나 세로로 숫자만큼 뛰어요. 남은 쿠키만 세고 끝에 우유로 뛰어들어요."},
    "fr": {"title":"J’ai mangé le chemin","description":"Saute du nombre indiqué en ligne ou en colonne. Compte les biscuits restants et finis dans le lait."},
    "de": {"title":"Weggeknabbert","description":"Springe waagerecht oder senkrecht nach Zahl. Zähle nur übrige Kekse und lande am Ende in der Milch."},
    "es": {"title":"Me comí el camino","description":"Salta en línea según el número. Cuenta solo las galletas restantes y termina en la leche."},
    "pt-BR": {"title":"Comi o caminho","description":"Pule na horizontal ou vertical pelo número indicado. Conte apenas biscoitos restantes e termine no leite."}
  },
  color: "#fcf1e0"
},
{
  title: "小鱼快关灯",
  description: "亮灯带小鱼游回珊瑚洞。大鱼追来时松手关灯，让小鱼顺势滑进去。",
  path: "./games/lantern-shoal/index.html",
  compositeScore: 94.3,
  category: "动作",
  genres: ["跳跃闪避","冒险探索"],
  cover: "./games/lantern-shoal/cover.webp",
  searchAliases: ["噗通466","噗通 466","Boopland 466","新游第二十辑","466","465"],
  locales: {
    "en": {"title":"Lights Out, Fish!","description":"Lead little fish home with your light. Release as the predator closes in and let them glide into the coral."},
    "ja": {"title":"お魚、明かりを消して！","description":"光で小魚をサンゴに導こう。大魚が迫ったら離して消灯。小魚はそのまま滑り込む。"},
    "ko": {"title":"물고기야 불 꺼!","description":"불빛으로 작은 물고기를 이끌어요. 큰 물고기가 오면 손을 놓고 작은 물고기를 산호로 미끄러뜨려요."},
    "fr": {"title":"Éteins ta lampe !","description":"Guide les petits vers le corail. Quand le gros poisson approche, relâche pour les laisser glisser dans la grotte."},
    "de": {"title":"Licht aus, Fisch!","description":"Locke kleine Fische mit Licht. Lass los, wenn der große Fisch kommt, und lass die Kleinen ins Riff gleiten."},
    "es": {"title":"¡Apaga la luz, pez!","description":"Guía a los peces con luz. Cuando llegue el grande, suelta y deja que los pequeños se deslicen al coral."},
    "pt-BR": {"title":"Apague a luz, peixinho!","description":"Guie os peixinhos com a luz. Quando o peixe grande vier, solte e deixe os pequenos deslizarem até o coral."}
  },
  color: "#fdf2df"
},
{
  title: "寄给昨天的伞",
  description: "把礼物寄回昨天。愿望实现后，今天还能找到同样的礼物寄出去吗？",
  path: "./games/yesterday-parcel/index.html",
  compositeScore: 93.8,
  category: "解谜",
  genres: ["剧情流","侦探推理"],
  cover: "./games/yesterday-parcel/cover.webp",
  searchAliases: ["噗通466","噗通 466","Boopland 466","新游第二十辑","466"],
  locales: {
    "en": {"title":"An Umbrella for Yesterday","description":"Send a gift back to yesterday. Once the wish comes true, can you still find the same gift today?"},
    "ja": {"title":"昨日へ送る傘","description":"昨日に贈り物を届けよう。願いがかなった今日、同じ品をまた送れるかな？"},
    "ko": {"title":"어제로 보낸 우산","description":"어제로 선물을 보내세요. 소원이 이뤄진 오늘 같은 선물을 다시 찾을 수 있을까요?"},
    "fr": {"title":"Un parapluie pour hier","description":"Envoyez un cadeau à hier. Une fois le vœu réalisé, retrouverez-vous ce cadeau aujourd’hui ?"},
    "de": {"title":"Ein Schirm für gestern","description":"Schicke ein Geschenk ins Gestern. Findest du es heute noch, nachdem der Wunsch erfüllt wurde?"},
    "es": {"title":"Un paraguas para ayer","description":"Envía un regalo al ayer. Una vez cumplido el deseo, ¿puedes encontrar ese regalo hoy?"},
    "pt-BR": {"title":"Um guarda-chuva para ontem","description":"Envie um presente para ontem. Depois de realizar o desejo, ainda encontrará o mesmo presente hoje?"}
  },
  color: "#fdf2df"
}
);
// 第二十辑结束

// 噗通476 · 第二十一辑
window.GAME_LIST.push(
{
  title: "借一笔打魔王",
  description: "从魔王的攻击、你的盾和剑之间挪一根火柴。先扛住它的招式，再一剑反击。",
  path: "./games/matchstick-quest/index.html",
  compositeScore: 95.0,
  category: "策略",
  genres: ["回合战术"],
  cover: "./games/matchstick-quest/cover.webp",
  searchAliases: ["噗通476","噗通 476","Boopland 476","新游第二十一辑","476","467"],
  locales: {
    "en": {"title":"Borrow a Match","description":"Move one match between the dragon’s attack, your shield and your sword. Survive the blow to strike back."},
    "ja": {"title":"ひと筆借りて魔王戦","description":"魔王の攻撃、盾、剣の数字の間でマッチを一本移そう。攻撃をしのいだら反撃だ。"},
    "ko": {"title":"성냥 한 개로 마왕 잡기","description":"마왕의 공격력과 내 방패, 검 사이에서 성냥 한 개를 옮겨요. 공격을 버티면 반격할 수 있어요."},
    "fr": {"title":"Une allumette contre le dragon","description":"Déplacez une allumette entre la force du dragon, le bouclier et l’épée. Résistez pour riposter."},
    "de": {"title":"Ein Streichholz gegen den Drachen","description":"Versetze ein Streichholz zwischen Drachenangriff, Schild und Schwert. Halte durch und schlage zurück."},
    "es": {"title":"Una cerilla contra el dragón","description":"Mueve una cerilla entre el ataque del dragón, tu escudo y tu espada. Resiste y contraataca."},
    "pt-BR": {"title":"Um fósforo contra o dragão","description":"Mova um fósforo entre o ataque do dragão, o escudo e a espada. Resista ao golpe e revide."}
  },
  color: "#fdf2df"
},
{
  title: "炮台骑错了",
  description: "把炮架在敌方甲虫背上，它只朝后开火。趁两只虫在弯道并肩时换乘，别让旧坐骑撞破城门。",
  path: "./games/beetle-rider/index.html",
  compositeScore: 95.0,
  category: "策略",
  genres: ["塔防"],
  cover: "./games/beetle-rider/cover.webp",
  searchAliases: ["噗通476","噗通 476","Boopland 476","新游第二十一辑","476","468"],
  locales: {
    "en": {"title":"Beetle Rider","description":"Mount a rear-facing cannon on an enemy beetle. Switch rides on bends and stop your old mount at the gate."},
    "ja": {"title":"カブトムシ砲台","description":"敵の甲虫に乗せた大砲は後ろにしか撃てない。カーブで並んだら乗り換え、前の相棒が門に突っ込むのを防ごう。"},
    "ko": {"title":"딱정벌레 대포","description":"적 딱정벌레 등에 올라탄 대포는 뒤로만 쏴요. 굽잇길에서 나란히 달릴 때 갈아타고, 먼저 탄 벌레도 막아 주세요."},
    "fr": {"title":"Canon à dos de scarabée","description":"Installe ton canon sur un scarabée ennemi. Il tire vers l’arrière. Change de monture dans les virages et protège la porte de l’ancienne."},
    "de": {"title":"Käferkanone","description":"Deine Kanone auf dem Rücken eines feindlichen Käfers schießt nur nach hinten. Wechsle in Kurven den Käfer und halte den alten vor dem Tor auf."},
    "es": {"title":"Cañón a lomos de escarabajo","description":"El cañón a lomos de un escarabajo enemigo solo dispara hacia atrás. Cambia de montura en las curvas y evita que la anterior derribe la puerta."},
    "pt-BR": {"title":"Canhão de besouro","description":"O canhão nas costas de um besouro inimigo só dispara para trás. Troque de montaria nas curvas e impeça a antiga de derrubar o portão."}
  },
  color: "#fdf2df"
},
{
  title: "球拍长歪了",
  description: "接住掉下的斜砖，让球换个角度弹向金砖。也可以瞄准后把砖甩出去，换回灵活的短拍。",
  path: "./games/crooked-paddle/index.html",
  compositeScore: 96.3,
  category: "动作",
  genres: ["瞄准弹射","反应挑战"],
  cover: "./games/crooked-paddle/cover.webp",
  searchAliases: ["噗通476","噗通 476","Boopland 476","新游第二十一辑","476","469"],
  locales: {
    "en": {"title":"Crooked Paddle","description":"Catch wedges to bounce the ball toward gold bricks. Aim and fling a wedge to get your nimble short paddle back."},
    "ja": {"title":"へんてこラケット","description":"落ちてくる斜めのブロックを受け止めて金色のブロックを狙おう。ブロックを投げればラケットが短くなって小回りが利くよ。"},
    "ko": {"title":"삐뚤빼뚤 라켓","description":"떨어지는 빗면 벽돌을 받아 공을 황금 벽돌로 튕겨요. 벽돌을 조준해 던지면 짧고 날쌘 라켓으로 돌아와요."},
    "fr": {"title":"Raquette de travers","description":"Rattrape des briques en pente pour renvoyer la balle vers l’or. Vise et lance une brique pour alléger ta raquette."},
    "de": {"title":"Schiefer Schläger","description":"Fange Keile, um den Ball zu Goldsteinen zu lenken. Ziele und wirf einen Keil ab, dann ist dein Schläger wieder wendig."},
    "es": {"title":"Raqueta torcida","description":"Atrapa las cuñas para desviar la pelota hacia los ladrillos dorados. Apunta y lanza una cuña para recuperar la agilidad de tu raqueta."},
    "pt-BR": {"title":"Raquete torta","description":"Pegue as rampas para rebater a bola em direção aos tijolos de ouro. Mire e arremesse uma rampa para recuperar a agilidade da raquete."}
  },
  color: "#fdf2df"
},
{
  title: "哪把椅子在撒谎",
  description: "只换一次座，让每种猜想都得到不同的回答，找出栗子和说反话的椅子。",
  path: "./games/lying-chair/index.html",
  compositeScore: 96.8,
  category: "解谜",
  genres: ["侦探推理","数字逻辑"],
  cover: "./games/lying-chair/cover.webp",
  searchAliases: ["噗通476","噗通 476","Boopland 476","新游第二十一辑","476","470"],
  locales: {
    "en": {"title":"The Lying Chair","description":"Swap two animals so each theory gives a different answer. Find the chestnut and the lying chair."},
    "ja": {"title":"うそつきの椅子はどれ？","description":"席替えは一度だけ。どの仮説でも答えが違うように動物を入れ替え、栗とうそつきの椅子を見つけよう。"},
    "ko": {"title":"거짓말하는 의자","description":"누구를 바꾸면 모든 가설의 대답이 달라질까요? 한 번의 자리 바꾸기로 밤과 거짓말하는 의자를 찾아요."},
    "fr": {"title":"La chaise qui ment","description":"Échange deux animaux pour obtenir une réponse différente par hypothèse. Retrouve la châtaigne et la chaise qui ment."},
    "de": {"title":"Welcher Stuhl lügt?","description":"Tausche zwei Tiere, damit jede Vermutung andere Antworten ergibt. Finde die Kastanie und den Lügenstuhl."},
    "es": {"title":"¿Qué silla miente?","description":"Intercambia dos animales para que cada hipótesis dé respuestas distintas. Encuentra la castaña y la silla que miente."},
    "pt-BR": {"title":"Qual cadeira mente?","description":"Troque dois bichos de lugar para que as respostas distingam cada hipótese. Ache a castanha e a cadeira mentirosa."}
  },
  color: "#fcf1e0"
},
{
  title: "打出去的牌成精了",
  description: "牌面出招，牌背变成下一波怪物。把爆栗排在铁甲前，一颗石子就能清场。",
  path: "./games/rogue-backs/index.html",
  compositeScore: 96.8,
  category: "策略",
  genres: ["回合战术","卡牌构筑"],
  cover: "./games/rogue-backs/cover.webp",
  searchAliases: ["噗通476","噗通 476","Boopland 476","新游第二十一辑","476","471"],
  locales: {
    "en": {"title":"The Cards Bite Back","description":"Play the front, fight the back next wave. Line up a bursting nut before an armored foe to clear both with one pebble."},
    "ja": {"title":"出した札が敵になる","description":"表の技を使うと裏の敵が次の波に登場。爆発栗を鎧の前に並べて、小石で一掃しよう。"},
    "ko": {"title":"카드가 적이 됐다","description":"앞면은 기술, 뒷면은 다음 적이에요. 갑옷 앞에 폭발 밤을 세우고 돌멩이로 둘 다 쓰러뜨려요."},
    "fr": {"title":"Les cartes ripostent","description":"Jouez le recto et affrontez le verso à la manche suivante. Une châtaigne explosive devant une armure et un caillou suffit !"},
    "de": {"title":"Karten schlagen zurück","description":"Spiele die Vorderseite und bekämpfe danach die Rückseite. Vor einem Panzer reicht eine explosive Kastanie für einen Doppeltreffer."},
    "es": {"title":"Las cartas contraatacan","description":"Juega el anverso y enfréntate al reverso en la siguiente ronda. Una castaña explosiva delante de una armadura y basta una piedra."},
    "pt-BR": {"title":"As cartas revidam","description":"Jogue a frente e enfrente o verso na próxima onda. Ponha uma castanha explosiva antes da armadura e vença com uma pedrinha."}
  },
  color: "#fdf2df"
},
{
  title: "跟青蛙借一跳",
  description: "揭下青蛙的跳跃轨迹，贴给木筏载小兔过河，也能让石子跃起敲铃。",
  path: "./games/borrow-a-hop/index.html",
  compositeScore: 95.0,
  category: "解谜",
  genres: ["物理机关","冒险探索"],
  cover: "./games/borrow-a-hop/cover.webp",
  searchAliases: ["噗通476","噗通 476","Boopland 476","新游第二十一辑","476","472"],
  locales: {
    "en": {"title":"Borrow a Hop","description":"Peel off a frog’s leap and give it to a raft to carry Bunny across, or send a pebble up to ring a bell."},
    "ja": {"title":"カエルにジャンプを借りよう","description":"カエルのジャンプをはがし、いかだに貼ってウサギを運ぼう。石に貼れば鐘が鳴るよ。"},
    "ko": {"title":"개구리에게 점프를 빌려요","description":"개구리의 점프를 떼어 뗏목에 붙여 토끼를 건네거나 돌을 튀겨 종을 울리세요."},
    "fr": {"title":"Emprunte un bond","description":"Collez le saut de la grenouille sur un radeau pour transporter Lapin ou sur un caillou pour sonner la cloche."},
    "de": {"title":"Ein Sprung auf Leihbasis","description":"Leihe dir den Sprung des Froschs. Lass ein Floß den Hasen übersetzen oder einen Stein die Glocke läuten."},
    "es": {"title":"Un salto prestado","description":"Presta el salto de la rana a una balsa para cruzar con Conejo o a una piedra para tocar la campana."},
    "pt-BR": {"title":"Um salto emprestado","description":"Empreste o salto do sapo à jangada para levar o coelho ao outro lado ou a uma pedra para tocar o sino."}
  },
  color: "#fdf2df"
},
{
  title: "这块地往右掉",
  description: "翻转重力贴，让水果横着落，离开贴纸就往下掉。把每颗果子都送进自己的篮子。",
  path: "./games/sideways-orchard/index.html",
  compositeScore: 95.0,
  category: "解谜",
  genres: ["物理机关","连线铺路"],
  cover: "./games/sideways-orchard/cover.webp",
  searchAliases: ["噗通476","噗通 476","Boopland 476","新游第二十一辑","476","473"],
  locales: {
    "en": {"title":"Sideways Orchard","description":"Flip gravity strips to send fruit sideways. It drops again at the edge. Land every fruit in its basket."},
    "ja": {"title":"横に落ちる果樹園","description":"重力シールで果物を横に落とそう。端を越えたらまた下へ。全部の果物をおそろいのかごに届けよう。"},
    "ko": {"title":"옆으로 떨어지는 과수원","description":"중력 스티커로 과일을 옆으로 보내요. 끝에서 다시 아래로 떨어지는 과일을 알맞은 바구니에 담아요."},
    "fr": {"title":"Le verger de travers","description":"Oriente les bandes de gravité pour dévier les fruits. Au bord, ils retombent. À chacun son panier !"},
    "de": {"title":"Obst fällt seitwärts","description":"Wende die Streifen, damit Obst seitwärts fällt. Am Rand geht es wieder abwärts. Triff jeden Korb!"},
    "es": {"title":"El huerto de lado","description":"Gira las tiras de gravedad. La fruta cae de lado y vuelve a bajar al salir. Lleva cada fruta a su cesta."},
    "pt-BR": {"title":"Pomar de lado","description":"Vire as faixas de gravidade. As frutas caem de lado e voltam a descer ao sair. Acerte cada cesta."}
  },
  color: "#fcf1e0"
},
{
  title: "夹走它的下一招",
  description: "夹走相邻两招，剩下的全归怪物。双方从左到右同时出招，算准盾牌该挡哪一拍。",
  path: "./games/claw-duel/index.html",
  compositeScore: 95.0,
  category: "策略",
  genres: ["回合战术","数字逻辑"],
  cover: "./games/claw-duel/cover.webp",
  searchAliases: ["噗通476","噗通 476","Boopland 476","新游第二十一辑","476","474"],
  locales: {
    "en": {"title":"Claw Duel","description":"Grab two adjacent moves and leave the rest to the monster. Both sides act left to right, one beat at a time."},
    "ja": {"title":"はさんで次の一手","description":"隣り合う技を二つはさみ、残りは魔物に。左から同時に技を出すので、盾のタイミングが勝負。"},
    "ko": {"title":"다음 수를 집어라","description":"이웃한 기술 두 개를 집고 나머지는 괴물에게 줘요. 왼쪽부터 동시에 쓰니 방패 타이밍을 잘 맞춰요."},
    "fr": {"title":"La pince du duel","description":"Saisis deux coups voisins et laisse le reste au monstre. Les deux camps jouent en même temps, de gauche à droite."},
    "de": {"title":"Greifduell","description":"Greife zwei benachbarte Züge. Die übrigen bekommt das Monster. Beide spielen gleichzeitig von links nach rechts."},
    "es": {"title":"Duelo de pinzas","description":"Toma dos movimientos contiguos y deja el resto al monstruo. Ambos juegan a la vez de izquierda a derecha."},
    "pt-BR": {"title":"Duelo de garras","description":"Pegue dois golpes vizinhos e deixe o resto para o monstro. Os dois agem ao mesmo tempo, da esquerda para a direita."}
  },
  color: "#fcf1e0"
},
{
  title: "拆我家，砸你家",
  description: "从自己的城堡抽砖投向对面。打落王冠前，先看脚下还剩几根支柱。",
  path: "./games/castle-sling/index.html",
  compositeScore: 96.8,
  category: "动作",
  genres: ["瞄准弹射","双人同屏","回合战术"],
  cover: "./games/castle-sling/cover.webp",
  searchAliases: ["噗通476","噗通 476","Boopland 476","新游第二十一辑","476","475"],
  locales: {
    "en": {"title":"Castle Sling","description":"Pull a brick from your own castle and hurl it at the other crown. Check your supports before you throw."},
    "ja": {"title":"自分の城から一投！","description":"自分の城からレンガを抜いて相手の王冠を落とそう。投げる前に足元の柱を確認！"},
    "ko": {"title":"내 성을 빼서 네 성에 쏙","description":"내 성의 벽돌을 빼서 상대 왕관을 떨어뜨리세요. 던지기 전에 내 기둥을 살펴봐요."},
    "fr": {"title":"Châteaux à la fronde","description":"Retirez une brique de votre château et lancez-la sur la couronne adverse. Vérifiez d’abord vos appuis !"},
    "de": {"title":"Burgschleuder","description":"Zieh einen Stein aus deiner Burg und wirf ihn gegen die andere Krone. Prüfe vorher die eigenen Stützen."},
    "es": {"title":"Castillos a pedradas","description":"Saca un ladrillo de tu castillo para derribar la corona rival. Comprueba antes tus propios pilares."},
    "pt-BR": {"title":"Duelo de castelos","description":"Tire um bloco do seu castelo e derrube a coroa rival. Confira seus pilares antes de lançar."}
  },
  color: "#fdf2df"
},
{
  title: "拼一场太阳雨",
  description: "让一滴雨浇花、汇入池塘，借阳光和风回到原来的云里，留住会动的彩虹画。",
  path: "./games/sunshower-loop/index.html",
  compositeScore: 95.0,
  category: "益智",
  genres: ["物理机关","连线铺路","手工创作"],
  cover: "./games/sunshower-loop/cover.webp",
  searchAliases: ["噗通476","噗通 476","Boopland 476","新游第二十一辑","476"],
  locales: {
    "en": {"title":"Sunshower Loop","description":"Guide a raindrop through flowers and a pond. Let sun and wind carry it back to its cloud for a living rainbow picture."},
    "ja": {"title":"天気雨のパズル","description":"一滴の雨で花を潤し、池から太陽と風の力で元の雲へ。動く虹の絵を集めよう。"},
    "ko": {"title":"여우비 퍼즐","description":"빗방울 하나로 꽃을 적시고 연못에 모아요. 햇살과 바람으로 원래 구름에 돌려보내 무지개 그림을 간직해요."},
    "fr": {"title":"Une averse au soleil","description":"Guidez une goutte vers les fleurs et l’étang. Soleil et vent la ramènent à son nuage pour un tableau animé."},
    "de": {"title":"Ein Kreislauf im Sonnenregen","description":"Leite einen Tropfen über Blumen zum Teich. Sonne und Wind tragen ihn zur Wolke zurück. Sammle bewegte Regenbogenbilder."},
    "es": {"title":"Un ciclo de sol y lluvia","description":"Lleva una gota a las flores y al estanque. El sol y el viento la devolverán a su nube. Guarda un arcoíris animado."},
    "pt-BR": {"title":"Um ciclo de sol e chuva","description":"Guie uma gota até as flores e a lagoa. Sol e vento levam a gota de volta à nuvem. Guarde um arco-íris animado."}
  },
  color: "#fdf2df"
}
);
// 第二十一辑结束

window.GAME_LIST.push({
  title: "山谷狙击",
  description: "上下滑动，估算距离，在移动靶穿过准线前松手。",
  path: "./games/valley-shot/index.html",
  category: "动作",
  genres: ["瞄准弹射", "反应挑战"],
  cover: "./games/valley-shot/cover.webp",
  color: "#feefd9",
  searchAliases: ["打靶", "射击", "提前量", "valley shot"],
  locales: {
    en: { title: "Valley Shot", description: "Aim up or down and judge the distance. Release before the running target crosses the line." },
    ja: { title: "谷の狙撃手", description: "上下に狙いを調整して距離を読もう。走る的が縦線に届く前に離して発射。" },
    ko: { title: "계곡의 명사수", description: "거리를 가늠해 위아래로 조준하세요. 과녁이 세로선에 닿기 전에 손을 떼세요." },
    fr: { title: "Tir en vallée", description: "Estimez la distance et ajustez la hauteur. Tirez avant que la cible atteigne la ligne." },
    de: { title: "Talvisier", description: "Schätze die Entfernung und richte das Visier aus. Schieße, bevor das Ziel die Linie erreicht." },
    es: { title: "Tiro en el valle", description: "Calcula la distancia y ajusta la altura. Dispara antes de que la diana cruce la línea." },
    "pt-BR": { title: "Tiro no vale", description: "Calcule a distância e ajuste a altura. Atire antes que o alvo cruze a linha." }
  }
});
