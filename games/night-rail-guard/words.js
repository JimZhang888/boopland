(() => {
  'use strict';
  // Languages follow the site order. Numerals in station labels are shared with the timetable.
  const rows = `
title|守夜小火车|Night Watch Express|夜回り列車|밤을 지키는 꼬마 기차|Le petit train de nuit|Nachtwache auf Schienen|El tren de guardia|O trem da vigília
lane0|上站|Top|上駅|위역|Haut|Oben|Alta|Alta
lane1|中站|Mid|中駅|중간역|Milieu|Mitte|Media|Meio
lane2|下站|Low|下駅|아래역|Bas|Unten|Baja|Baixa
stop0|初次值夜|First Watch|初当直|첫 근무|Première garde|Erste Wache|Primera ronda|Primeira ronda
stop1|飞耳坡|Wing Hill|飛び耳坂|날귀 고개|Col des ailes|Flügelhang|Las Alas|Colina das Asas
stop2|铁桶隧道|Tin Tunnel|ブリキ隧道|양철 터널|Tunnel de fer|Blechröhre|Túnel de lata|Túnel de lata
stop3|火星谷|Spark Vale|火花の谷|불꽃 계곡|Val des étincelles|Funkental|Valle Chispa|Vale da Faísca
stop4|两头赶|End to End|折り返し|양끝 왕복|Va-et-vient|Pendelzug|De punta a punta|Vai e vem
stop5|王冠山|Crown Peak|王冠山|왕관산|Mont Couronne|Kronenberg|La Corona|Monte Coroa
stop6|近路口|Short Cut|近道峠|지름길|Raccourci|Abkürzung|El atajo|O atalho
stop7|钢盔岭|Steel Ridge|鉄かぶと峠|강철 능선|Crête d’acier|Stahlkamm|Cresta de acero|Serra de aço
stop8|追风口|Wind Gap|風追い峠|바람길|Col du vent|Windpass|El vendaval|Passo do Vento
stop9|三岔峡|Three Forks|三つ又峡|세 갈래길|Trois branches|Dreieck|Tres vías|Três vias
stop10|急弯连坡|Switchbacks|連続カーブ|굽잇길|Lacets|Kehren|Las curvas|As curvas
stop11|双王关|Twin Kings|二王の関|두 왕의 관문|Les deux rois|Zwei Könige|Dos reyes|Dois reis
night|第 {n} 夜|Night {n}|第{n}夜|{n}일 밤|Nuit {n}|Nacht {n}|Noche {n}|Noite {n}
wave|第 {w} 波|Wave {w}|第{w}波|{w}차|Vague {w}|Welle {w}|Oleada {w}|Onda {w}
map|值夜簿|Night roster|当直表|야간 근무표|Carnet de garde|Nachtplan|Turnos de noche|Plantões
speed|切换倍速|Change speed|速度変更|배속 변경|Changer la vitesse|Tempo ändern|Cambiar velocidad|Alterar velocidade
retry|重试本波|Retry wave|この波を再挑戦|이번 차수 재도전|Rejouer la vague|Welle wiederholen|Reintentar oleada|Repetir onda
restart|从第一波开始|From wave one|第1波から|1차부터 시작|Repartir de la vague 1|Ab Welle 1|Desde la primera|Desde a primeira
audioOn|开启音效|Sound on|効果音オン|효과음 켜기|Activer le son|Ton an|Activar sonido|Ativar som
audioOff|关闭音效|Mute|効果音オフ|효과음 끄기|Couper le son|Ton aus|Silenciar|Silenciar
close|关闭|Close|閉じる|닫기|Fermer|Schließen|Cerrar|Fechar
ok|确定|OK|決定|확인|Valider|OK|Aceptar|Confirmar
go|开战|Start|開始|시작|Départ|Start|Empezar|Iniciar
pause|暂停|Pause|一時停止|일시 정지|Pause|Pause|Pausa|Pausar
paused|已暂停|Paused|停止中|정지 중|En pause|Pausiert|En pausa|Em pausa
resume|继续|Resume|再開|계속|Reprendre|Weiter|Seguir|Retomar
guide|调度手册|Dispatch guide|運行の手引き|운행 안내|Guide de conduite|Fahranleitung|Guía de viaje|Manual de viagem
plan|来袭时刻表|Arrival times|出現時刻表|출현 시간표|Heures d’arrivée|Ankunftszeiten|Horario de llegadas|Horários de chegada
pack|第 {n} 站|Stop {n}|{n} 番駅|{n}번 역|Gare {n}|Gleis {n}|Vía {n}|Via {n}
defeat|车站失守|Station overrun|駅が陥落|역 함락|Gare envahie|Bahnhof verloren|Estación perdida|Estação perdida
win|平安到站|Safe till dawn|夜明けの到着|무사히 도착|Sains et saufs|Sicher am Ziel|A salvo al amanecer|A salvo ao amanhecer
done|十二夜全线平安|All twelve nights safe|全十二夜を守った|열두 밤을 지켰어요|Douze nuits de garde réussies|Alle zwölf Nächte geschafft|Doce noches a salvo|Doze noites a salvo
next|下一夜|Next night|次の夜|다음 밤|Nuit suivante|Nächste Nacht|Noche siguiente|Próxima noite
clear|第 {w} 波守住了|Wave {w} cleared|第{w}波を撃退|{w}차 방어 성공|Vague {w} repoussée|Welle {w} geschafft|Oleada {w} superada|Onda {w} vencida
recap|击退 {k} 只 · 漏过 {l} 只|Stopped {k} · Missed {l}|撃退 {k} · 突破 {l}|격퇴 {k} · 돌파 {l}|Repoussés {k} · Passés {l}|Gestoppt {k} · Entwischt {l}|Frenados {k} · Escapados {l}|Detidos {k} · Escaparam {l}
loseTip|可换编组再试，耐久恢复到本波开头。|Try a new loadout. Hearts reset to the start of this wave.|編成を変えて再挑戦。耐久はこの波の開始時に戻ります。|편성을 바꿔 보세요. 내구도는 이번 차수 시작 시점으로 돌아가요.|Change de train. Les cœurs reviennent au début de la vague.|Stell neu zusammen. Herzen wie zu Beginn der Welle.|Cambia el tren. Recuperas los corazones del inicio de la oleada.|Troque a composição. A vida volta ao valor do início da onda.
rank|零漏怪得三星，余下至少 3 心得两星。|No misses earns 3 stars. Keep 3 hearts for 2.|突破ゼロで星3つ。残り3以上で星2つ。|돌파가 없으면 별 3개, 하트 3개 이상이면 별 2개예요.|3 étoiles sans passage, 2 avec au moins 3 cœurs.|3 Sterne ohne Durchbruch, 2 ab 3 Herzen.|3 estrellas si no pasa nadie, 2 con al menos 3 corazones.|3 estrelas se ninguém passar, 2 com pelo menos 3 vidas.
switch|换夜会从第一波开始。|A new night starts at wave one.|夜を変えると第1波からです。|밤을 바꾸면 1차부터 시작해요.|Changer de nuit relance la première vague.|Nachtwechsel startet bei Welle 1.|Cambiar de noche reinicia las oleadas.|Ao trocar a noite, você volta à primeira onda.
ask|离开当前进度，重开这一夜？|Leave this run and start the selected night?|現在の進行を破棄して選んだ夜を開始しますか？|현재 진행을 버리고 선택한 밤을 시작할까요?|Quitter la partie et commencer la nuit choisie ?|Aktuellen Lauf verlassen und gewählte Nacht starten?|¿Dejar la partida y empezar la noche elegida?|Sair da partida e iniciar a noite escolhida?
repair|检修 +1|Fix +1|整備 +1|정비 +1|Réparer +1|Reparatur +1|Reparar +1|Reparo +1
armed|绕行中|Detour|迂回|우회|Détour|Umweg|Desvío|Desvio
used|已检修|Repaired|整備済み|정비 완료|Réparé|Repariert|Reparado|Reparado
fixTip|点另一站，经检修岔道回 1 心，耗时多 1.4 秒。|Pick another stop. The repair siding adds 1 heart and 1.4 s.|別の駅へ。整備線で耐久+1、所要時間+1.4秒。|다른 역으로 이동하면 정비로 하트 +1, 시간 +1.4초.|Change de gare. L’atelier ajoute 1 cœur et 1,4 s.|Wechsle das Gleis. Werkstatt bringt 1 Herz für 1,4 s.|Cambia de vía. El taller suma 1 corazón y 1,4 s.|Troque de via. A oficina dá 1 vida e leva mais 1,4 s.
fixReady|缺了耐久，可在换站前点检修，每波一次。|Lost a heart? Tap Fix before switching, once per wave.|耐久が減ったら転線前に整備。各波1回。|하트가 줄면 이동 전에 정비하세요. 차수당 한 번이에요.|Cœur perdu ? Répare avant de changer de gare, une fois par vague.|Herz verloren? Vor dem Wechsel reparieren, einmal pro Welle.|¿Perdiste vida? Repara antes de moverte, una vez por oleada.|Perdeu vida? Repare antes de mudar de via, uma vez por onda.
kit|编组|Train|編成|편성|Train|Zug|Tren|Trem
engines|选一台车头|Pick an engine|機関車を1両選択|기관차 1대 선택|Choisis une locomotive|Eine Lok wählen|Elige una locomotora|Escolha uma locomotiva
cars|点选两节车厢，先装先换|Pick two cars. Oldest replaced first.|客車を2両選択。古い順に交換。|객차 2칸 선택. 먼저 고른 순으로 교체.|Deux wagons. Le premier choisi sort d’abord.|Zwei Wagen. Der älteste wird zuerst ersetzt.|Dos vagones. Se cambia primero el más antiguo.|Dois vagões. Troque o mais antigo primeiro.
locked|每波开始前可改装|Refit before each wave|各波の開始前に変更可能|매 차수 시작 전 교체 가능|Modifiable avant chaque vague|Vor jeder Welle änderbar|Edita antes de cada oleada|Troque antes de cada onda
e0|快车|Express|急行|급행|Express|Express|Expreso|Expresso
e1|重炮|Howitzer|重砲|중포|Canon lourd|Haubitze|Cañón|Canhão
e2|牵引车|Hauler|けん引車|견인차|Tracteur|Zuglok|Tractor|Trator
d0|快速换站，单发 2 伤|Fast transfers, 2 per shot|高速転線、単発2|빠른 이동, 한 발에 2|Rapide, 2 par tir|Schneller Wechsel, 2 pro Schuss|Rápido, 2 por tiro|Rápido, 2 por tiro
d1|换站慢，单发 6 伤，爆破波及附近|Slow, 6 per shot plus splash|低速、単発6と爆風|느린 이동, 한 발에 6과 폭발 피해|Lent, 6 par tir et dégâts de zone|Langsam, 6 plus Flächenschaden|Lento, 6 por tiro y daño de área|Lento, 6 por tiro e dano em área
d2|单发 3 伤，离站后减速该路 3 秒|3 per shot. Slows the lane for 3 s on departure.|単発3、出発後3秒間その道を減速|한 발에 3, 떠난 길을 3초간 감속|3 par tir, ralentit la voie quittée 3 s|3 pro Schuss, bremst alte Spur 3 s|3 por tiro. Frena la vía que dejas 3 s.|3 por tiro. Freia a via anterior por 3 s.
w0|望远镜|Scope|望遠鏡|망원경|Lunette|Fernrohr|Mira|Luneta
w1|穿甲弹|Piercer|徹甲弾|철갑탄|Perforant|Durchschlag|Perforante|Perfurante
w2|雪花罐|Frost|雪の缶|냉각통|Givre|Frost|Escarcha|Geada
w3|留声雷|Mine|置き地雷|지뢰|Mine|Mine|Mina|Mina
w4|发条|Spring|ぜんまい|태엽|Ressort|Feder|Resorte|Mola
c0|射程延长 72 格|+72 range|射程+72|사거리 +72|Portée +72|Reichweite +72|Alcance +72|Alcance +72
c1|无视护甲，对铁桶与首领再加 1 伤|Ignore armor, +1 vs helmets and kings|装甲無視、兜と王に追加1|방어 무시, 투구와 왕에게 추가 피해 1|Ignore l’armure, +1 contre casques et rois|Ignoriert Panzer, +1 gegen Helme und Könige|Ignora armadura, +1 contra cascos y reyes|Ignora armadura, +1 contra elmos e reis
c2|命中减速附近敌人 42%|Hits slow nearby foes by 42%|命中時に周囲を42%減速|명중 시 주변 적 42% 감속|Ralentit les ennemis proches de 42 % à l’impact|Treffer bremsen Gegner in der Nähe um 42 %|Frena un 42 % a los cercanos al impactar|Reduz a velocidade dos próximos em 42% ao acertar
c3|离站留一枚地雷，范围伤害 4|Leave a mine on departure, 4 area damage|出発時に地雷設置、範囲ダメージ4|출발할 때 지뢰 설치, 광역 피해 4|Laisse une mine, 4 dégâts de zone|Legt bei Abfahrt eine Mine, 4 Flächenschaden|Deja una mina al salir, 4 de daño en área|Deixa uma mina ao sair, dano em área 4
c4|到站后头 3 次装填用时减半|First 3 reloads at each stop take half the time|到着後3回は装填時間半減|도착 후 장전 3회 시간 절반|Les 3 premières recharges à chaque arrêt sont deux fois plus rapides|Erste 3 Ladezeiten pro Halt halbiert|Mitad de tiempo en las 3 primeras recargas por parada|Metade do tempo nas 3 primeiras recargas por parada
stats|单发 {p} · 间隔 {c}s · 射程 {r}|Hit {p} · Every {c}s · Range {r}|威力 {p} · 間隔 {c}s · 射程 {r}|피해 {p} · 간격 {c}s · 사거리 {r}|Impact {p} · Délai {c}s · Portée {r}|Schaden {p} · Takt {c}s · Weite {r}|Daño {p} · Cada {c}s · Alcance {r}|Dano {p} · A cada {c}s · Alcance {r}
upgrade|选一项改良，持续到天亮|Choose one upgrade for the rest of the night|今夜の強化を1つ選択|오늘 밤 적용할 강화 한 가지 선택|Une amélioration pour le reste de la nuit|Ein Ausbau für den Rest der Nacht|Una mejora para el resto de la noche|Uma melhoria para o resto da noite
up0|增压 · 每发伤害 +1|Boost · +1 damage per shot|加圧 · 威力+1|가압 · 발당 피해 +1|Pression · +1 par tir|Druck · Schaden +1|Presión · Daño +1|Pressão · Dano +1
up1|装填 · 基础射速 +26%|Reload · +26% base fire rate|装填 · 基本連射速度+26%|장전 · 기본 연사 속도 +26%|Recharge · Cadence de base +26 %|Laden · Basisfeuerrate +26 %|Recarga · Cadencia base +26 %|Recarga · Cadência base +26%
up2|润滑 · 换站时间 −23%|Oil · −23% travel time|潤滑 · 転線時間−23%|윤활 · 이동 시간 −23%|Huile · Trajet −23 %|Öl · Fahrzeit −23 %|Aceite · Viaje −23 %|Óleo · Viagem −23%
first|先守上站。清空后点下站，最后点中站。|Hold 1. Once clear, tap 3, then 2.|上駅を守り、倒し切ったら下駅、次に中駅をタップ。|위역을 지킨 뒤 아래역, 중간역 순으로 눌러요.|Défends 1, puis touche 3 et enfin 2.|Erst 1 räumen. Dann 3 antippen, dann 2.|Defiende 1. Al despejar, toca 3 y luego 2.|Defenda 1. Depois toque em 3 e em 2.
ready|点路线选起点，停稳自动开炮。轻点时刻表查看全波。|Tap a lane to start there. Tap the schedule for all arrivals.|道をタップして初期位置を選択。時刻表で出現を確認。|길을 눌러 시작점을 고르세요. 시간표에서 순서를 확인해요.|Touche une voie pour t’y placer. Consulte les horaires.|Startgleis antippen. Fahrplan zeigt alle Ankünfte.|Elige vía de inicio. Toca el horario para ver las llegadas.|Escolha a via inicial. Toque nos horários para ver as chegadas.
auto|金色是射程，停稳自动开炮。点另一路换站。|Gold marks range. Fires when stopped. Tap a lane to move.|金色は射程。停車で自動射撃。道をタップして移動。|금색은 사거리예요. 멈추면 자동 사격해요. 길을 눌러 이동하세요.|Tir auto à l’arrêt, portée en or. Touche une voie pour bouger.|Gold zeigt Reichweite. Schießt im Stand. Gleis antippen.|Dorado indica alcance. Dispara al parar. Toca otra vía.|Dourado é o alcance. Atira ao parar. Toque em outra via.
send|这路清空了，点 {lane} 换站。|Clear! Tap {lane} to move.|撃退！{lane}をタップ。|격퇴! {lane}을 누르세요.|Voie libre ! Touche {lane}.|Frei! Tippe auf {lane}.|¡Despejado! Toca {lane}.|Livre! Toque em {lane}.
moving|正在前往 {lane} · {s} 秒后开火|To {lane} · Ready in {s}s|{lane}へ · あと{s}秒|{lane} 이동 중 · {s}초 후 사격|Vers {lane} · Tir dans {s}s|Nach {lane} · Bereit in {s}s|Hacia {lane} · Listo en {s}s|Para {lane} · Pronto em {s}s
s|小煤球 · 越线扣 1 心|Soot · Costs 1 heart|スス玉 · 突破で−1|검댕이 · 돌파 시 −1|Suie · Coûte 1 cœur|Rußball · Kostet 1 Herz|Hollín · Cuesta 1 vida|Fuligem · Custa 1 vida
f|飞耳 · 速度快，先拦它|Flier · Fast, stop it first|飛び耳 · 高速、優先して倒そう|날귀 · 빠르니 먼저 막으세요|Ailé · Rapide, à arrêter en priorité|Flitzer · Schnell, zuerst stoppen|Alado · Veloz, frénalo primero|Alado · Rápido, detenha primeiro
a|铁桶 · 每发减伤 1，越线扣 2 心|Helmet · Blocks 1 per shot, costs 2 hearts|兜 · 各弾を1軽減、突破で−2|투구 · 발당 피해 1 감소, 돌파 시 −2|Casque · Bloque 1 par tir, coûte 2 cœurs|Helm · Blockt 1 pro Schuss, kostet 2 Herzen|Casco · Bloquea 1 por tiro, cuesta 2 vidas|Elmo · Bloqueia 1 por tiro, custa 2 vidas
m|煤屑 · 成群来，怕爆破|Cinder · Swarms, weak to blasts|火の粉 · 群れには爆風が有効|불티 · 무리라 폭발에 약해요|Braise · En groupe, craint les explosions|Funke · Schwärme, anfällig für Explosionen|Brasa · En grupo, usa explosiones|Brasa · Em bando, use explosões
k|煤球王 · 半血加速，越线立即失守|Soot King · Speeds up at half health. Stop at all costs!|スス王 · 体力半分で加速、突破で即敗北|검댕왕 · 체력 절반에 가속, 돌파 시 패배|Roi · Accélère à mi-vie, passage fatal|Rußkönig · Ab halber Kraft schneller, Durchbruch bedeutet Niederlage|Rey · Acelera a media vida. Si pasa, pierdes.|Rei · Acelera com meia vida. Se passar, você perde.
goal|守住三站直到最后一波。小煤球从右向左跑，越过红白线会扣心。至少留一心即可过关。|Hold three stops through the last wave. Foes run left from the tunnels. Keep at least one heart by stopping them before the striped posts.|最後の波まで3駅を防衛。右の洞窟から来る敵が赤白の線を越えると耐久が減ります。1以上残してクリア。|마지막 차수까지 세 역을 지켜요. 오른쪽에서 온 적이 빨간 줄을 넘으면 하트가 줄어요. 하나 이상 남으면 성공!|Protège les trois gares jusqu’à la fin. Les ennemis viennent de droite. Arrête-les avant les poteaux rayés pour garder au moins un cœur.|Halte alle drei Gleise bis zur letzten Welle. Feinde kommen von rechts. Stoppe sie vor den rot-weißen Pfosten und behalte ein Herz.|Defiende las tres vías hasta la última oleada. Los enemigos llegan por la derecha. Detenlos antes de los postes a rayas para conservar al menos una vida.|Proteja as três vias até o fim. Os inimigos vêm da direita. Detenha-os antes dos postes listrados para manter pelo menos uma vida.
rules|点任意路线调车。行驶中不能开炮或改道。时刻表显示站号、敌群与倒计时。暂停也能下令。|Tap any lane to dispatch. No firing or turning in transit. The schedule shows stop, group and countdown. Orders work on pause.|道をタップして移動。走行中は射撃も変更も不可。時刻表は駅番号と敵、出現までの秒数。停止中も指示可能。|길을 눌러 이동해요. 이동 중엔 사격과 변경이 불가해요. 시간표에는 역 번호, 적과 남은 시간이 나와요. 일시 정지 중에도 지시할 수 있어요.|Touche la voie voulue. Ni tir ni changement en route. Les horaires indiquent gare, groupe et délai. Tu peux donner des ordres en pause.|Tippe aufs Gleis. Unterwegs kein Schießen oder Wenden. Fahrplan zeigt Gleis, Gruppe und Restzeit. Befehle auch in der Pause möglich.|Toca la vía. En marcha no se dispara ni se cambia el destino. El horario indica vía, grupo y tiempo restante. Puedes dar órdenes en pausa.|Toque na via. Em movimento não dá para atirar ou mudar de destino. O horário mostra via, grupo e tempo restante. Dê ordens na pausa também.
eta|箭头旁是换站耗时，洞口显示出洞倒计时。路越短，敌人越快撞线。|Arrows show travel time. Tunnel timers count down to arrival. Shorter paths give you less time.|矢印は移動時間、洞窟は出現までの秒数。短い道ほど早く突破されます。|화살표는 이동 시간, 동굴은 출현까지 남은 시간이에요. 짧은 길에 주의하세요.|Les flèches indiquent le trajet, les tunnels le délai avant la sortie. Attention aux voies courtes.|Pfeile zeigen Fahrzeiten, Tunnel die Zeit bis zum Erscheinen. Achte auf kurze Wege.|Las flechas indican el tiempo de viaje y los túneles la cuenta atrás. Cuidado con los caminos cortos.|As setas indicam o tempo de viagem e os túneis a contagem regressiva. Cuidado com os caminhos curtos.
clearCount|已拦 {n}/{m}|Stopped {n}/{m}|撃退 {n}/{m}|격퇴 {n}/{m}|Repoussés {n}/{m}|Gestoppt {n}/{m}|Frenados {n}/{m}|Detidos {n}/{m}
keys|键盘 1 / 2 / 3 调车，空格开战或暂停，F 倍速，R 检修。|1 / 2 / 3 dispatch · Space start/pause · F speed · R repair|1 / 2 / 3 転線 · 空白 開始と停止 · F 速度 · R 整備|1 / 2 / 3 이동 · 스페이스 시작과 정지 · F 배속 · R 정비|1 / 2 / 3 voies · Espace départ/pause · F vitesse · R réparation|1 / 2 / 3 Gleis · Leertaste Start/Pause · F Tempo · R Reparatur|1 / 2 / 3 vía · Espacio inicio/pausa · F velocidad · R reparación|1 / 2 / 3 via · Espaço início/pausa · F velocidade · R reparo
save|本机未能保存，进度仅本次有效|Storage unavailable. This session only.|保存できません。今回のみ有効。|저장 불가. 이번 플레이만 유지돼요.|Sauvegarde indisponible, session en cours uniquement.|Speichern nicht möglich. Nur diese Sitzung.|No se puede guardar. Solo esta sesión.|Sem acesso ao armazenamento. Só nesta sessão.
`;
  const locales={};
  const languages=['zh-CN','en','ja','ko','fr','de','es','pt-BR'];
  for(const row of rows.trim().split('\n')){
    const [key,...cells]=row.trim().split('|');
    languages.forEach((lang,i)=>{(locales[lang]??={})[key]=cells[i];});
  }
  BooplandI18n.register('night-rail-guard', locales);
})();
