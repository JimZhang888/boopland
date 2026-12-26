(() => {
  'use strict';
  // One line per concept in catalogue order, kept side by side for review.
  const languages=['zh-CN','en','ja','ko','fr','de','es','pt-BR'];
  const messages=Object.fromEntries(languages.map(code=>[code,{}]));
  const lines=`
title|发条星城|Clockwork Starhold|ぜんまい星城|태엽 별의 성|Fort des étoiles|Uhrwerk der Sterne|Fortaleza estelar|Fortaleza das Estrelas
map|星图选关|Star map|星図|별 지도|Carte du ciel|Sternkarte|Mapa estelar|Mapa estelar
pause|暂停|Pause|一時停止|일시 정지|Pause|Pause|Pausa|Pausar
resume|继续|Resume|再開|계속|Reprendre|Fortsetzen|Continuar|Continuar
guide|守城手册|Field guide|守城の手引き|수비 안내|Guide de défense|Handbuch|Guía de defensa|Guia de defesa
on|开启音效|Enable sound|効果音オン|효과음 켜기|Activer le son|Ton an|Activar sonido|Ativar som
off|关闭音效|Mute sound|効果音オフ|효과음 끄기|Couper le son|Ton aus|Silenciar|Desativar som
speed|倍速|Speed|速度|속도|Vitesse|Tempo|Velocidad|Velocidade
close|关闭|Close|閉じる|닫기|Fermer|Schließen|Cerrar|Fechar
board|星盘。点外圈转外环，点城心转内环。|Dial. Tap the rim for the outer ring, the city for the inner ring.|星盤。外側で外輪、城で内輪を回す。|바깥을 누르면 외륜, 성을 누르면 내륜이 돌아요.|Cadran. Touche le bord pour tourner le grand anneau, la ville pour le petit.|Zifferblatt. Außen tippen dreht den Außenring, die Stadt den Innenring.|Toca el borde para girar el aro exterior o la ciudad para el interior.|Toque na borda para girar o aro externo ou na cidade para o interno.
life|城心 {n}/5|City {n}/5|城の耐久 {n}/5|성 내구도 {n}/5|Cité {n}/5|Stadt {n}/5|Ciudad {n}/5|Cidade {n}/5
cogs|齿币 {n}|Cogs {n}|歯車 {n}|톱니 {n}|Rouages {n}|Zahnräder {n}|Engranajes {n}|Engrenagens {n}
wave|第 {n}/{m} 波|Wave {n}/{m}|第 {n}/{m} 波|공세 {n}/{m}|Vague {n}/{m}|Welle {n}/{m}|Oleada {n}/{m}|Onda {n}/{m}
forecast|来袭顺序|Incoming|出現順|등장 순서|En approche|Anflug|En camino|A caminho
bonus|守住了！齿币 +4|Held! +4 cogs|防衛成功！歯車 +4|방어 성공! 톱니 +4|Défendu ! +4 rouages|Geschafft! +4 Räder|¡Bien! +4 engranajes|Defesa! +4 engrenagens
live|击退 {n}|Downed {n}|撃退 {n}|격퇴 {n}|Repoussés {n}|Besiegt {n}|Derrotados {n}|Derrotados {n}
start|开始守城|Start wave|防衛開始|수비 시작|Lancer la vague|Welle starten|Iniciar oleada|Iniciar onda
outer|外环|Outer|外輪|외륜|Grand|Außen|Exterior|Externo
inner|内环|Inner|内輪|내륜|Petit|Innen|Interior|Interno
turn0|转外环|Turn outer|外輪を回す|외륜 회전|Tourner ext.|Außen drehen|Girar ext.|Girar ext.
turn1|转内环|Turn inner|内輪を回す|내륜 회전|Tourner int.|Innen drehen|Girar int.|Girar int.
turning|换向中|Turning|回転中|회전 중|En rotation|Dreht sich|Girando|Girando
jam|卡齿 {s}s|Jam {s}s|停止 {s}s|걸림 {s}s|Bloqué {s}s|Klemmt {s}s|Traba {s}s|Travado {s}s
hold|停转时钟|Stop time|時を止める|시간 정지|Figer le temps|Zeitstopp|Parar el tiempo|Parar o tempo
used|本波已使用|Used this wave|使用済み|이번 공세에 사용함|Déjà utilisé|Schon genutzt|Ya usado|Já usado
retry|重试本关|Retry stage|やり直す|다시 도전|Rejouer|Neustart|Reintentar|Tentar de novo
next|下一关|Next stage|次の星へ|다음 단계|Suite|Weiter|Siguiente|Avançar
won|星城亮灯|The city shines|星城に灯がともった|별의 성이 빛나요|La cité brille|Die Stadt leuchtet|La ciudad brilla|A cidade brilha
complete|十二星齐明|All twelve stars lit|十二の星が輝く|열두 별이 빛나요|Douze étoiles allumées|Zwölf Sterne leuchten|Doce estrellas brillan|Doze estrelas acesas
lost|城心熄灭|The lights went out|星城の灯が消えた|성의 불이 꺼졌어요|La cité s’éteint|Die Stadt ist dunkel|La ciudad se apagó|A cidade se apagou
stats|击退 {n}　换向 {m} 次|{n} downed · {m} turns|撃退 {n}　回転 {m} 回|격퇴 {n} · 회전 {m}회|{n} vaincus · {m} rotations|{n} besiegt · {m} Drehungen|{n} derrotados · {m} giros|{n} derrotados · {m} giros
shop|星炮工坊|Cannon workshop|星砲工房|별 대포 공방|Atelier des canons|Kanonenwerkstatt|Taller de cañones|Oficina de canhões
fit|改装|Fit|改造|개조|Équiper|Umbau|Equipar|Equipar
repair|修城 +1|Repair +1|修理 +1|수리 +1|Réparer +1|Reparatur +1|Reparar +1|Reparar +1
up|升级|Upgrade|強化|강화|Améliorer|Ausbauen|Mejorar|Melhorar
max|满级|Max rank|最高級|최고 등급|Niv. max|Max. Stufe|Nivel máx.|Nível máx.
gun0|晨星炮|Dawn|明星砲|새벽포|Aurore|Morgenrot|Alba|Aurora
gun1|日晕炮|Halo|日輪砲|햇무리포|Halo|Sonnenring|Halo|Halo
gun2|霜月炮|Frost|霜月砲|서리포|Givre|Frost|Escarcha|Geada
g0|单体连发|Rapid single shots|単体に連射|단일 속사|Tir rapide|Schnellfeuer|Disparo rápido|Tiro rápido
g1|范围爆破|Splash damage|範囲爆発|범위 폭발|Dégâts de zone|Flächenschaden|Daño en área|Dano em área
g2|群体减速|Chills a group|群れを減速|무리 감속|Ralentit le groupe|Bremst Gruppen|Frena grupos|Desacelera grupos
detail|伤害 {d} · 每 {s}s|{d} damage every {s}s|威力 {d} · {s}秒ごと|피해 {d} · {s}초마다|{d} dégâts par {s}s|{d} Schaden alle {s}s|{d} de daño cada {s}s|{d} de dano a cada {s}s
free|波间免费换炮，等级保留。满级转得更快。|Swap freely between waves. Ranks carry over. Max rank turns faster.|波の合間は無料で交換。強化は引き継ぎ、最高級で回転が速くなる。|공세 사이에 무료 교체. 등급은 유지되고 최고 등급은 더 빨리 돌아요.|Change de canon gratuitement entre les vagues sans perdre de niveau. Au maximum, il tourne plus vite.|Zwischen Wellen kostenlos wechseln. Die Stufe bleibt. Maximalstufe dreht schneller.|Cambia gratis entre oleadas sin perder nivel. Al máximo, giras más rápido.|Troque de graça entre ondas sem perder o nível. No máximo, o aro gira mais rápido.
vert|南北|North and south|南北|남북|Nord et sud|Nord und Süd|Norte y sur|Norte e sul
horiz|东西|East and west|東西|동서|Est et ouest|Ost und West|Este y oeste|Leste e oeste
first|星炮自动开火。先守南北，清完第一对再点「转外环」守东西。|Guns fire on their own. Clear the first pair, then turn to face left and right.|星砲は自動発射。上下の敵を倒してから外輪を回し、左右を守ろう。|자동으로 발사해요. 위아래 적을 잡고 외륜을 돌려 좌우를 막아요.|Tir automatique. Bats le premier duo, puis tourne pour couvrir les côtés.|Automatisches Feuer. Besiege das erste Paar, dann drehe zur Seite.|Disparo automático. Tras la primera pareja, gira para cubrir los lados.|Disparo automático. Após a primeira dupla, gire para cobrir os lados.
aim0|点「转外环」，守住上方和下方。|Turn the outer ring to cover top and bottom.|外輪を回して上下を守ろう。|외륜을 돌려 위아래를 막아요.|Tourne le grand anneau vers le haut et le bas.|Dreh den Außenring nach oben und unten.|Gira el aro exterior para cubrir arriba y abajo.|Gire o aro externo para cobrir cima e baixo.
aim1|点「转外环」，守住左边和右边。|Turn the outer ring to cover left and right.|外輪を回して左右を守ろう。|외륜을 돌려 좌우를 막아요.|Tourne le grand anneau vers les côtés.|Dreh den Außenring zu den Seiten.|Gira el aro exterior para cubrir los lados.|Gire o aro externo para proteger os lados.
watch|方向已对准，等这对星兽被击退。|On target. Hold until the pair is down.|狙いはぴったり。このまま待とう。|잘 맞췄어요. 두 적을 잡을 때까지 기다려요.|Bien visé. Attends la fin du duo.|Gut gezielt. Warte, bis das Paar fällt.|En posición. Espera a vencer a la pareja.|Na mira. Espere a dupla cair.
rest|换向时短暂停火，照着箭头预先转动。|Turning pauses fire. Watch the arrows and turn early.|回転中は撃てない。矢印を見て早めに回そう。|회전 중엔 쏘지 못해요. 화살표를 보고 미리 돌려요.|Le tir cesse en tournant. Anticipe grâce aux flèches.|Beim Drehen ruht das Feuer. Achte auf die Pfeile.|No disparas al girar. Anticípate con las flechas.|O giro pausa os tiros. Siga as setas para se antecipar.
build|点炮塔换炮或升级。每守住一波获得 4 枚齿币。|Tap a gun to swap or upgrade. Earn 4 cogs per wave.|星砲をタップして交換や強化。波ごとに歯車を4個獲得。|대포를 눌러 교체하거나 강화해요. 공세마다 톱니 4개를 얻어요.|Touche un canon pour le changer ou l’améliorer. +4 rouages par vague.|Kanone antippen zum Wechseln oder Ausbauen. +4 Räder pro Welle.|Toca el cañón para cambiarlo o mejorarlo. Ganas 4 engranajes por oleada.|Toque no canhão para trocar ou melhorar. Ganhe 4 engrenagens por onda.
fast|红翼飞得快，优先换向拦截。|Red wings fly fast. Intercept them first.|赤い翼は速い。優先して狙おう。|빨간 날개가 빨라요. 먼저 막아요.|Les ailes rouges sont rapides. Vise-les en premier.|Rote Flügel sind schnell. Fange sie zuerst ab.|Las alas rojas son rápidas. Intercéptalas primero.|As asas vermelhas são rápidas. Ataque primeiro.
swarm|小星兽成群来袭。换日晕炮，每波还能停时一次。|Use Halo against swarms. Stop time once per wave.|群れには日輪砲。各波に一度、時を止められる。|무리엔 햇무리포가 좋아요. 공세마다 한 번 시간을 멈춰요.|Le Halo frappe les groupes. Fige le temps une fois par vague.|Sonnenring gegen Schwärme. Ein Zeitstopp pro Welle.|Usa Halo contra grupos. Para el tiempo una vez por oleada.|Use Halo contra bandos. Pare o tempo uma vez por onda.
armor|铁甲每次少受 1 点伤害，重炮更有效。|Armor blocks 1 damage per hit. Use heavy shells.|鎧は毎回ダメージを1軽減。強い一撃が有効。|갑옷이 피해를 1씩 줄여요. 강한 한 방이 좋아요.|L’armure absorbe 1 dégât par tir. Frappe fort.|Panzer wehren pro Treffer 1 Schaden ab. Nutze schwere Geschütze.|La armadura resta 1 de daño por golpe. Usa cañones pesados.|A armadura reduz o dano em 1 por golpe. Use tiros fortes.
dual|外环劲大，内环转得快。两环同向可集火。|Outer hits harder. Inner turns faster. Align both for heavy fire.|外輪は強く、内輪は速い。重ねて集中攻撃もできる。|외륜은 강하고 내륜은 빨라요. 같은 방향으로 집중 공격해요.|Le grand frappe fort, le petit tourne vite. Aligne les deux pour concentrer le tir.|Außen mehr Kraft, innen schneller. Richte beide für Doppelfeuer aus.|Más fuerza fuera, más rapidez dentro. Alinea ambos para concentrar el fuego.|Mais força fora, mais giro dentro. Alinhe os dois para concentrar o fogo.
shield|双色盾要两环各命中一次。缺哪种颜色，就转哪一环。|Hit a two-tone shield with both rings. Aim the color still showing.|二色の盾は両輪で一発ずつ。残った色の輪を向けよう。|두 색 방패는 두 고리로 한 번씩 쳐요. 남은 색을 조준해요.|Les deux anneaux doivent toucher le bouclier. Vise avec la couleur restante.|Beide Ringe müssen den Schild treffen. Ziele mit der übrigen Farbe.|Golpea el escudo con ambos aros. Apunta con el color que quede.|Acerte o escudo com os dois aros. Mire com a cor que sobrar.
boss|首领会轮流卡住双环。停时可解卡，别让它碰到城门！|The boss jams each ring in turn. Stop time to free it. Keep the boss out!|ボスが交互に輪を止める。時を止めて解除し、城門までに倒そう！|우두머리가 번갈아 고리를 막아요. 시간을 멈춰 풀고 성문을 지켜요!|Le boss bloque un anneau puis l’autre. Fige le temps pour le libérer !|Der Boss blockiert die Ringe abwechselnd. Zeitstopp löst die Sperre!|El jefe traba cada aro por turnos. ¡Para el tiempo para liberarlos!|O chefe trava um aro por vez. Pare o tempo para soltar!
warn|即将卡齿 · {r}|Jam soon · {r}|まもなく停止 · {r}|곧 걸림 · {r}|Blocage imminent · {r}|Blockade naht · {r}|Se atascará · {r}|Vai travar · {r}
danger|城门告急！赶快集火或停时。|At the gates! Focus fire or stop time.|城門が危ない！集中攻撃か時止めを。|성문이 위험해요! 집중 공격하거나 시간을 멈춰요.|Aux portes ! Concentre le tir ou fige le temps.|Am Tor! Feuer bündeln oder Zeit stoppen.|¡En la puerta! Concentra el fuego o para el tiempo.|No portão! Concentre o fogo ou pare o tempo.
`;
  const notes=`
route|每次转 90°，两门炮同时换向，途中停火。点转环按钮或划动星盘。外圈转外环，城心转内环。|Turn 90° to redirect both guns. They stop firing while turning. Use buttons or swipe the dial near its edge or center.|一度に90°回る対の砲は回転中に発射できない。ボタンか星盤の外側、中央のスワイプで操作。|두 포가 함께 90° 돌며 그동안은 발사를 멈춰요. 버튼을 누르거나 바깥 또는 중앙을 밀어요.|Les deux canons tournent de 90° et cessent de tirer pendant la rotation. Utilise les boutons ou balaie le bord ou le centre du cadran.|Beide Kanonen drehen um 90° und feuern dabei nicht. Nutze die Tasten oder wische am Rand oder in der Mitte.|Ambos cañones giran 90° y dejan de disparar al girar. Pulsa los botones o desliza por el borde o el centro.|Os dois canhões giram 90° e não disparam no giro. Use os botões ou deslize na borda ou no centro.
goal|守住全部波次，保住至少一颗心。全程无伤得三星，累计损伤 1 至 2 点得两星。|Finish every wave with at least one heart. No damage earns 3 stars. Losing 1–2 hearts earns 2, even after repairs.|全波を耐え、ハートを1つ以上残そう。無傷で星3つ、累計損失1〜2で星2つ。|마지막까지 하트를 하나 이상 지켜요. 무피해는 별 3개, 누적 피해 1~2는 별 2개예요.|Garde au moins un cœur après toutes les vagues. Aucun dégât vaut 3 étoiles, 1 ou 2 dégâts en valent 2, même après réparation.|Überstehe alle Wellen mit mindestens einem Herz. Ohne Schaden gibt es 3 Sterne, bei 1–2 verlorenen Herzen 2, auch nach Reparaturen.|Conserva un corazón al final. Sin daño ganas 3 estrellas. Perder 1 o 2 corazones da 2, aunque repares.|Termine com pelo menos um coração. Sem dano vale 3 estrelas. Perder 1 ou 2 corações vale 2, mesmo com reparos.
time|第 3 关起，每波可停时 2.3 秒，星兽不动，星炮照常开火。第 5 关起可用内环。|From stage 3, freeze enemies for 2.3s once per wave while guns fire. The inner ring joins at stage 5.|第3面から各波1回、敵だけを2.3秒停止。第5面から内輪が使える。|3단계부터 공세마다 한 번 적만 2.3초 멈춰요. 5단계부터 내륜도 써요.|Dès le niveau 3, fige les ennemis 2,3 s par vague sans couper les tirs. Le petit anneau arrive au niveau 5.|Ab Stufe 3 einmal pro Welle Gegner für 2,3 s einfrieren. Geschütze feuern weiter. Ab Stufe 5 mit Innenring.|Desde el nivel 3 congela a los enemigos 2,3 s por oleada sin dejar de disparar. El aro interior llega en el nivel 5.|A partir da fase 3, congele os inimigos por 2,3 s por onda sem parar de atirar. O aro interno chega na fase 5.
keys|A 外环 · D 内环 · S 停时 · 空格 开战 / 暂停|A outer · D inner · S stop time · Space start / pause|A 外輪 · D 内輪 · S 時止め · 空白 開始 / 停止|A 외륜 · D 내륜 · S 시간 정지 · 스페이스 시작 / 정지|A grand · D petit · S figer · Espace jouer / pause|A außen · D innen · S Zeitstopp · Leertaste Start / Pause|A exterior · D interior · S parar tiempo · Espacio inicio / pausa|A externo · D interno · S parar tempo · Espaço iniciar / pausar
m|星兽成对从对面飞来。|Star beasts arrive in opposing pairs.|星獣は向かい合う二方向から現れる。|별짐승은 마주 보는 두 쪽에서 와요.|Les bêtes viennent par paires de côtés opposés.|Sternentiere kommen von gegenüberliegenden Seiten.|Las bestias llegan en pareja por lados opuestos.|As feras vêm aos pares de lados opostos.
lv0|初鸣|First Bell|初鐘|첫 종|Éveil|Auftakt|Alba|Alvorada
lv1|飞羽|Wings|飛び羽|깃털|Plumes|Flügel|Alas|Asas
lv2|星群|Swarm|星の群れ|별 무리|Nuée|Schwarm|Enjambre|Enxame
lv3|铁衣|Ironclad|鉄の鎧|철갑|Cuirasse|Panzer|Coraza|Armadura
lv4|双轨|Two Orbits|双軌|쌍궤도|Orbites|Doppelring|Órbitas|Órbitas
lv5|双色盾|Twin Seal|二色の盾|쌍방패|Sceau|Siegel|Escudo|Escudo
lv6|回声|Echo|こだま|메아리|Écho|Echo|Eco|Eco
lv7|噬轮|Gearfang|歯車喰い|톱니 송곳니|Croc|Zahnrad|Colmillo|Presa
lv8|逆行|Reversal|逆行|역행|Reflux|Umkehr|Revés|Reverso
lv9|月蚀|Eclipse|月食|월식|Éclipse|Finsternis|Eclipse|Eclipse
lv10|破晓|Daybreak|夜明け|새벽|Aube|Morgengrau|Aurora|Amanhecer
lv11|十二时|High Noon|正午|정오|Midi|Mittag|Mediodía|Meio-dia
`;
  for(const line of (lines+notes).trim().split('\n')){
    if(!line)continue;
    const [key,...row]=line.split('|');
    languages.forEach((code,i)=>messages[code][key]=row[i]);
  }
  BooplandI18n.register('starhold',messages);
})();
