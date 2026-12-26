(() => {
  'use strict';
  const languages=['zh-CN','en','ja','ko','fr','de','es','pt-BR'];
  const catalogue=Object.fromEntries(languages.map(key=>[key,{}]));
  const rows=`
title|蜂蜜保卫战|Honey Heist|ハチミツ防衛戦|꿀단지 수비대|Alerte au miel|Honig in Gefahr|¡A por la miel!|Em defesa do mel
map0|蜜罐小径|Honey Trail|蜜の小道|꿀 오솔길|Chemin du miel|Honigweg|Senda de miel|Trilha do mel
map1|双岔口|Twin Forks|二つの分岐|두 갈래 길|Bifurcation|Zwei Pfade|Bifurcación|Bifurcação
map2|卷心坡|Spiral Hill|うずまき坂|소용돌이 언덕|La spirale|Spiralhang|La espiral|Espiral
map3|接力湾|Relay Bay|リレー湾|릴레이 만|Baie du relais|Staffelbucht|Los relevos|Revezamento
map4|王后阶梯|Royal Steps|女王の階段|여왕의 계단|Voie royale|Königsweg|Vía real|Via real
map5|蝴蝶结|Bow Tie|ちょう結び|나비매듭|Le nœud|Schleife|El lazo|Laço duplo
map6|三重奏|Three Trails|三重奏|세 갈래 길|Trois pistes|Drei Wege|Tres sendas|Três trilhas
map7|最后的蜜库|Last Pantry|最後の蜜蔵|마지막 창고|Dernier pot|Letzter Topf|Último tarro|Último pote
menu|菜单|Menu|メニュー|메뉴|Menu|Menü|Menú|Menu
help|守蜜手册|Field guide|防衛手帳|수비 안내|Guide|Handbuch|Guía|Guia
levels|关卡|Stages|ステージ|스테이지|Niveaux|Level|Niveles|Fases
nuts|橡果|Acorns|どんぐり|도토리|Glands|Eicheln|Bellotas|Bolotas
honey|剩余蜂蜜|Honey left|残りの蜜|남은 꿀|Miel restant|Honigvorrat|Miel restante|Mel restante
field|防守地图，点树桩或用方向键选位|Tap a stump or use arrow keys|切り株をタップ、または矢印で選択|그루터기를 누르거나 화살표로 선택|Touche une souche ou utilise les flèches|Stumpf antippen oder Pfeiltasten benutzen|Toca un tocón o usa las flechas|Toque num toco ou use as setas
close|关闭|Close|閉じる|닫기|Fermer|Schließen|Cerrar|Fechar
sound|音效|Sound|効果音|효과음|Sons|Ton|Sonido|Som
wave|第 {n}/{m} 波|Wave {n}/{m}|第 {n}/{m} 波|{n}/{m} 파도|Vague {n}/{m}|Welle {n}/{m}|Oleada {n}/{m}|Onda {n}/{m}
speed|切换倍速|Change speed|速度変更|속도 변경|Vitesse|Tempo|Velocidad|Velocidade
armor|披甲进|Armor|行き・鎧|갑옷|Armure|Panzer|Armadura|Armadura
carry|背蜜逃|Haul|帰り・蜜|꿀 운반|Butin|Beute|Botín|Saque
bow|弩塔|Bow|弩|석궁|Arbalète|Armbrust|Ballesta|Balestra
wax|蜜蜡|Wax|蜜ろう|밀랍|Cire|Wachs|Cera|Cera
lure|诱饵罐|Bait|おとり|미끼|Appât|Köder|Cebo|Isca
cone|松果炮|Mortar|松ぼっくり砲|솔방울포|Mortier|Mörser|Mortero|Morteiro
paw|熊掌拍|Paw|熊の手|곰 발|Patte|Pranke|Zarpa|Patada
start|迎战|Start|迎撃|시작|Départ|Start|Empezar|Iniciar
pause|暂停|Pause|一時停止|일시 정지|Pause|Pause|Pausa|Pausar
resume|继续|Resume|続ける|계속|Reprendre|Weiter|Continuar|Continuar
retry|重试本波|Retry wave|この波を再挑戦|이번 파도 재도전|Rejouer la vague|Welle neu|Repetir oleada|Repetir onda
restart|本关重来|Restart stage|最初から|처음부터|Rejouer le niveau|Level neu|Reiniciar nivel|Reiniciar fase
next|下一关|Next stage|次へ|다음|Suivant|Weiter|Siguiente|Próxima
ok|知道了|Got it|わかった|확인|Compris|Okay|Entendido|Entendi
win|蜜库守住了！|Pantry safe!|守りきった！|꿀을 지켰어요!|Miel sauvé !|Honig gerettet!|¡Miel a salvo!|Mel a salvo!
all|八座蜜库都守住了！|All eight pantries safe!|全8面クリア！|창고 8곳 수비 성공!|Les 8 réserves sont sauves !|Alle 8 Vorräte gerettet!|¡Ocho despensas a salvo!|Oito despensas a salvo!
lose|蜜罐被搬空了|Out of honey|蜜がなくなった|꿀이 다 떨어졌어요|Plus de miel|Kein Honig mehr|Se acabó la miel|Acabou o mel
score|守住 {h}/5 罐 · 夺回 {r} 罐 · 拦下 {n} 只|Kept {h}/5 · Recovered {r} · Stopped {n}|残り {h}/5 · 奪還 {r} · 撃退 {n}|남은 꿀 {h}/5 · 회수 {r} · 저지 {n}|Garde {h}/5 · Repris {r} · Arrêtées {n}|Vorrat {h}/5 · Zurück {r} · Gestoppt {n}|Quedan {h}/5 · Recuperados {r} · Frenadas {n}|Restam {h}/5 · Recuperados {r} · Detidas {n}
locked|尚未解锁|Locked|未解放|잠김|Verrouillé|Gesperrt|Bloqueado|Bloqueada
sell|拆除|Sell|撤去|철거|Vendre|Verkauf|Vender|Vender
upgrade|升级|Upgrade|強化|강화|Améliorer|Ausbau|Mejorar|Melhorar
max|已满级|Max level|最大|최고|Maximum|Maximum|Máximo|Máximo
hold|等回程|Wait|帰りのみ|귀로만|Retour|Rückweg|Regreso|Volta
any|见敌就射|Fire at will|常時|양방향|Tir libre|Beide|Ambas|Livre
switch|切换|Switch|切替|전환|Changer|Wechsel|Cambiar|Trocar
poor|橡果不够。拦下蚂蚁或守完一波可获得橡果。|Need acorns. Stop ants or finish a wave to earn more.|どんぐり不足。アリを倒すか、波をしのごう。|도토리가 부족해요. 개미나 파도를 막아 모으세요.|Il manque des glands. Arrête des fourmis ou finis une vague.|Zu wenig Eicheln. Stoppe Ameisen oder schließe eine Welle ab.|Faltan bellotas. Frena hormigas o termina una oleada.|Faltam bolotas. Pare formigas ou conclua uma onda.
first|点树桩上的＋，在金色回程旁建两座弩塔。|Tap + to build two bows beside the gold return path.|金色の帰り道のそばの＋を押して弩を2台建てよう。|금빛 귀로 옆의 ＋를 눌러 석궁 두 개를 지으세요.|Touche + pour placer deux arbalètes le long du retour doré.|Baue mit + zwei Armbrüste am goldenen Rückweg.|Toca + y pon dos ballestas junto al regreso dorado.|Toque em + e ponha duas balestras na volta dourada.
choose|选一张卡在这里建造。弩塔会等蚂蚁背上蜜再射击。|Pick a card to build here. Bows wait for honey carriers.|ここに建てる物を選ぼう。弩は蜜を担ぐまで待つよ。|카드를 고르세요. 석궁은 꿀을 든 개미를 노려요.|Choisis une carte. L’arbalète attend le retour du miel.|Wähle eine Karte. Armbrüste warten auf Honigträger.|Elige una carta. La ballesta espera a que lleven miel.|Escolha uma carta. A balestra espera até levarem mel.
ready|点「迎战」。背蜜钻回蚁穴才扣蜜，途中拦下就能夺回！|Start the wave. Stop carriers before they reach the nest!|迎撃しよう。巣に逃げ込む前に蜜を取り返そう！|시작을 누르고 개미집에 닿기 전에 꿀을 되찾으세요!|Lance la vague. Récupère le miel avant le nid !|Starte die Welle. Hol den Honig vor dem Nest zurück!|¡Empieza y recupera la miel antes de que lleguen al nido!|Inicie e pegue o mel de volta antes que chegue ao ninho!
again|守完一波，奖励 48 橡果。点已建的塔可升级或切换开火时机。|Wave held! +48 acorns. Tap a tower to upgrade or change fire mode.|防衛成功！どんぐり +48。塔を押して強化や射撃変更。|수비 성공! 도토리 +48. 탑을 눌러 강화하거나 발사 방식을 바꿔요.|+48 glands ! Touche une tour pour l’améliorer ou régler le tir.|+48 Eicheln! Turm antippen, um ihn auszubauen oder den Modus zu ändern.|¡+48 bellotas! Toca la torre para mejorarla o cambiar el tiro.|+48 bolotas! Toque na torre para melhorar ou mudar o disparo.
march|等它们背起蜜罐再拍熊掌。每波只能拍一次。|Use the paw once per wave. Wait for the ants to pick up honey.|蜜を担いだら熊の手！各波で1回だけ使えるよ。|꿀을 들면 곰 발을 쓰세요. 한 파도에 한 번이에요.|Attends que les fourmis portent du miel. Un coup de patte par vague.|Warte, bis sie Honig tragen. Ein Prankenhieb pro Welle.|Espera a que lleven miel. Un zarpazo por oleada.|Espere que levem mel. Uma patada por onda.
risk|蚂蚁正背着 {n} 罐蜜逃跑，钻回蚁穴才扣蜜！|Jars on the run ×{n}. Only jars that reach the nest are lost!|運搬中 ×{n}。巣に着くまで取り返せる！|운반 중인 꿀 ×{n}. 개미집에 가기 전에 막아요!|Pots en fuite ×{n}. Seuls ceux arrivés au nid sont perdus !|Unterwegs ×{n}. Erst im Nest ist der Honig verloren!|En fuga ×{n}. ¡Solo pierdes la miel si llega al nido!|Em fuga ×{n}. Só se perde o mel que chega ao ninho!
fork|金色是本波回程。多条路同时亮起时，优先守交汇处。|Gold marks this wave’s exits. Cover the junctions when paths split.|金色が今回の帰り道。分岐したら合流点を守ろう。|금빛 길이 이번 귀로예요. 갈라지면 합류점부터 지켜요.|Retour en or. Si les chemins se divisent, garde les jonctions.|Gold zeigt den Rückweg. Sichere die Kreuzungen.|El regreso brilla en dorado. Protege los cruces.|A volta é dourada. Proteja as junções.
slot|点＋建造|Tap +|＋で設置|＋로 건설|Touche +|Tippe +|Toca +|Toque em +
bowInfo|每箭 {v}，蓄力后首箭更强。|{v} per bolt. A charged bolt hits harder.|威力 {v}。溜めると初撃強化。|화살당 {v}. 충전 시 더 강해요.|{v} par trait. Tir chargé plus fort.|{v} je Bolzen. Aufgeladen stärker.|Daño {v}. Más al cargar.|Dano {v}. Mais se carregar.
waxInfo|范围内减速 {v}%，不叠加。|Slows by {v}%. No stacking.|範囲内で {v}% 減速。重複なし。|범위 내 {v}% 감속. 중첩 불가.|Ralentit de {v} %. Non cumulable.|Bremst um {v} %. Kein Stapeln.|Frena un {v} %. No se acumula.|Reduz a velocidade em {v}%. Não acumula.
lureInfo|每次诱使 {v} 只卸甲，搭配「见敌就射」。|Strips armor from {v} at a time. Pair with free fire.|一度に {v} 匹の鎧を外す。「常時」と併用。|한 번에 {v}마리 갑옷 제거. 양방향과 조합하세요.|Désarme {v} à la fois. Combine avec le tir libre.|Entfernt bis zu {v} Panzer. Kombiniere mit „Beide“.|Quita hasta {v} armaduras. Combina con «Ambas».|Remove até {v} armaduras. Combine com tiro livre.
coneInfo|炮弹伤害 {v}，溅射周围蚁群。|{v} damage with splash to nearby ants.|威力 {v}。周囲にもダメージ。|피해 {v}. 주변 개미도 맞아요.|Dégâts {v} et éclats autour.|{v} Schaden und Splitter im Umkreis.|Daño {v} y salpicadura en área.|Dano {v} e impacto em área.
ant|工蚁|Worker|働きアリ|일개미|Ouvrière|Arbeiterin|Obrera|Operária
swift|飞毛腿|Sprinter|俊足アリ|질주 개미|Sprinteuse|Flitzerin|Velocista|Velocista
guard|护卫蚁|Guard|護衛アリ|호위 개미|Garde|Wache|Guardia|Guarda
relay|接力蚁|Relay|リレーアリ|릴레이 개미|Relais|Staffel|Relevo|Revezamento
queen|蚁后|Queen|女王アリ|여왕개미|Reine|Königin|Reina|Rainha
guardTip|护卫蚁能替同伴挡两发。用诱饵卸甲或拍掌破盾。|Guards block two shots for their group. Bait strips armor. The paw breaks shields.|護衛は近くの仲間を2回かばう。おとりか熊の手で対抗。|호위는 주변 대신 두 발을 막아요. 미끼나 곰 발을 쓰세요.|La garde bloque deux tirs pour le groupe. Appât ou patte contre le bouclier.|Wachen blocken zwei Treffer für die Gruppe. Köder oder Pranke helfen.|La guardia bloquea dos tiros por el grupo. Usa cebo o zarpa.|A guarda bloqueia dois tiros pelo grupo. Use isca ou patada.
relayTip|接力蚁在绿旗处换手，速度近乎翻倍。用蜜蜡拦它！|Relays nearly double their speed at green flags. Slow them with wax!|緑の旗で交代して速度が約2倍に。蜜ろうで減速！|초록 깃발에서 교대하면 거의 두 배로 빨라져요. 밀랍을 쓰세요!|Le relais double presque sa vitesse au drapeau vert. Utilise la cire !|An der grünen Fahne wird die Staffel fast doppelt so schnell. Nutze Wachs!|El relevo casi duplica su velocidad en la bandera verde. ¡Usa cera!|Na bandeira verde, o revezamento quase dobra a velocidade. Use cera!
queenTip|蚁后一次扛走 3 罐蜜！升级弩塔，配合蜜蜡围攻。|The queen takes 3 jars! Upgrade bows and pair them with wax.|女王は壺を3個も運ぶ！弩の強化と蜜ろうで止めよう。|여왕은 한 번에 꿀 3개! 석궁을 강화하고 밀랍을 놓으세요.|La reine prend 3 pots ! Améliore les arbalètes et pose de la cire.|Die Königin trägt 3 Töpfe! Rüste Armbrüste auf und setze Wachs ein.|¡La reina carga 3 tarros! Mejora las ballestas y usa cera.|A rainha leva 3 potes! Melhore balestras e use cera.
rule|留下至少 1 罐蜜，守完所有波次。空手只受 ¼ 伤害。背蜜后卸甲，回到蚁穴才会扣蜜。|Keep at least 1 jar through every wave. Incoming ants take ¼ damage. They shed armor to carry honey. Only jars that reach the nest are lost.|全ての波をしのぎ、壺を1個以上残そう。行きは被害が¼。蜜を担ぐと鎧が外れ、巣に着くと蜜を失う。|모든 파도를 막고 한 통 이상 남기세요. 올 때는 피해가 ¼이에요. 꿀을 들면 갑옷을 벗고, 개미집까지 가야 꿀을 잃어요.|Garde au moins un pot jusqu’au bout. À l’aller, les fourmis ne subissent que ¼ des dégâts. Elles ôtent leur armure pour le retour. Seul le miel arrivé au nid est perdu.|Behalte mindestens einen Topf bis zum Schluss. Auf dem Hinweg erleiden Ameisen ¼ Schaden. Mit Honig verlieren sie den Panzer. Erst am Nest geht der Honig verloren.|Conserva un tarro hasta el final. Al entrar reciben ¼ de daño. Dejan la armadura al cargar miel. Solo pierdes lo que llega al nido.|Guarde ao menos um pote até o fim. Na ida as formigas sofrem ¼ do dano. Ao pegar mel, tiram a armadura. Só se perde o que chega ao ninho.
build|点＋再选塔。点塔升级、拆除或切换射击。默认只打回程。红头巾跑得快。|Tap + and pick a tower. Tap it to upgrade, sell or switch aim. Towers wait for the return by default. Red scarves run fast.|＋で建設。塔を押して強化・撤去・射撃切替。初期は帰りだけを狙う。赤いスカーフは俊足。|＋를 누르고 탑을 고르세요. 탑을 눌러 강화, 철거, 발사 변경. 기본은 귀로만 공격해요. 빨간 스카프는 빨라요.|Touche + puis choisis une tour. Touche-la pour améliorer, vendre ou changer le tir. Par défaut, tir au retour. Les foulards rouges courent vite.|Mit + bauen. Turm antippen für Ausbau, Verkauf oder Feuermodus. Anfangs wird nur auf dem Rückweg geschossen. Rote Schals sind schnell.|Toca + y elige una torre. Tócala para mejorar, vender o cambiar el tiro. Empieza en modo regreso. Las de pañuelo rojo corren más.|Toque em + e escolha uma torre. Toque nela para melhorar, vender ou mudar o tiro. Começa atirando só na volta. Lenços vermelhos correm mais.
power|每波一次。全场震晕、破盾并造成 22 点伤害。|Once per wave. Stuns all ants, breaks shields and deals 22 damage.|各波1回。全員を気絶させ、盾を壊して22ダメージ。|파도당 한 번. 전체 기절, 방패 파괴, 피해 22.|Une fois par vague. Étourdit tout le monde, brise les boucliers et inflige 22 dégâts.|Einmal pro Welle. Betäubt alle, bricht Schilde und verursacht 22 Schaden.|Una vez por oleada. Aturde a todas, rompe escudos y hace 22 de daño.|Uma vez por onda. Atordoa todas, quebra escudos e causa 22 de dano.
keys|方向键选位 · 数字 1–4 建造 · U 升级 · F 开火模式 · 空格迎战或暂停 · P 熊掌拍|Arrows select · 1–4 build · U upgrade · F aim · Space start/pause · P paw|矢印 選択 · 1～4 建設 · U 強化 · F 射撃切替 · スペース 迎撃／停止 · P 熊の手|화살표 선택 · 1–4 건설 · U 강화 · F 발사 · 스페이스 시작/정지 · P 곰 발|Flèches choisir · 1–4 bâtir · U améliorer · F tir · Espace départ/pause · P patte|Pfeile wählen · 1–4 bauen · U Ausbau · F Modus · Leertaste Start/Pause · P Pranke|Flechas elegir · 1–4 construir · U mejorar · F tiro · Espacio inicio/pausa · P zarpa|Setas selecionar · 1–4 construir · U melhorar · F tiro · Espaço início/pausa · P patada
stars|剩余 5 / 3 / 1 罐分别得 3 / 2 / 1 星。|Keep 5 / 3 / 1 jars for 3 / 2 / 1 stars.|残り 5 / 3 / 1 個で星 3 / 2 / 1 個。|5 / 3 / 1통을 지키면 별 3 / 2 / 1개.|Garde 5 / 3 / 1 pots pour 3 / 2 / 1 étoiles.|5 / 3 / 1 Töpfe für 3 / 2 / 1 Sterne.|Conserva 5 / 3 / 1 tarros para 3 / 2 / 1 estrellas.|Guarde 5 / 3 / 1 potes para 3 / 2 / 1 estrelas.
`;
  for(const row of rows.trim().split('\n')){
    const [key,...values]=row.split('|');
    languages.forEach((l,i)=>catalogue[l][key]=values[i]);
  }
  BooplandI18n.register('honey-heist',catalogue);
})();
