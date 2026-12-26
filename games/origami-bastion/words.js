(() => {
  const languages=['zh-CN','en','ja','ko','fr','de','es','pt-BR'];
  const text=Object.fromEntries(languages.map(l=>[l,{}]));
  function row(key,...words){
    languages.forEach((l,i)=>text[l][key]=words[i]);
  }
  const rows=`
title|折纸军团|Origami Legion|折り紙軍団|종이접기 군단|Légion d’origami|Origami-Legion|Legión de origami|Legião de origami
map|行军路线|Route|行軍図|진군 경로|Itinéraire|Route|Ruta|Rota
help|折纸指南|Field guide|折り紙の手引き|접기 안내서|Guide de jeu|Spielhilfe|Guía de juego|Guia de jogo
sound|开启音效|Sound on|効果音オン|효과음 켜기|Activer le son|Ton an|Activar sonido|Ativar som
mute|关闭音效|Sound off|効果音オフ|효과음 끄기|Couper le son|Ton aus|Silenciar|Silenciar
life|城门耐久|Gate health|城門の耐久|성문 내구도|Vie de la porte|Torstärke|Vida del portón|Vida do portão
ink|墨水|Ink|墨|먹물|Encre|Tinte|Tinta|Tinta
board|从红旗到纸城的防线|Defend the paper gate from the red flag|赤い旗から紙の城までの防衛線|붉은 깃발에서 종이 성까지 방어|Défense du drapeau rouge au château|Verteidigung von der Fahne zum Tor|Defensa desde la bandera hasta el castillo|Defesa da bandeira até o castelo
pad|塔位 {n}|Tower spot {n}|配置場所 {n}|탑 자리 {n}|Emplacement {n}|Bauplatz {n}|Posición {n}|Posição {n}
deck|牌组|Deck|山札|덱|Paquet|Deck|Mazo|Baralho
swap|换牌|Swap|交換|교체|Échanger|Tauschen|Cambiar|Trocar
speed|倍速|Speed|速度|배속|Vitesse|Tempo|Velocidad|Velocidade
wave|波次|Wave|波|웨이브|Vague|Welle|Oleada|Onda
foes|来袭|Incoming|襲来|적군|Ennemis|Gegner|Enemigos|Inimigos
build|建塔|Build|配置|배치|Tour|Bauen|Torre|Torre
spell|施法|Cast|術|주문|Sort|Zauber|Hechizo|Feitiço
launch|迎战|Start|迎撃|전투|Lancer|Start|Luchar|Iniciar
pause|暂停|Pause|一時停止|일시 정지|Pause|Pause|Pausa|Pausa
resume|继续|Resume|再開|계속|Reprendre|Weiter|Seguir|Voltar
cancel|取消|Cancel|取消|취소|Annuler|Abbrechen|Cancelar|Cancelar
retry|重试本战|Retry battle|再挑戦|다시 도전|Réessayer|Neuer Versuch|Reintentar|Tentar de novo
again|重新远征|New run|新たな遠征|새 원정|Nouvelle partie|Neue Reise|Nueva partida|Nova partida
reset|放弃当前远征，从第一战开始？|Leave this run and start from the first battle?|今の遠征をやめて初戦から始めますか？|이번 원정을 포기하고 첫 전투부터 시작할까요?|Abandonner cette partie et repartir du début ?|Diese Reise beenden und von vorne beginnen?|¿Abandonar la partida y empezar desde el principio?|Abandonar a partida e começar do início?
confirm|重置本战的塔和波次？牌组不变。|Reset the towers and waves of this battle? Your deck stays.|この戦いの塔と敵の波をリセットしますか？山札は残ります。|이번 전투의 탑과 웨이브를 초기화할까요? 덱은 유지됩니다.|Réinitialiser les tours et les vagues ? Tu gardes ton paquet.|Türme und Wellen zurücksetzen? Dein Deck bleibt erhalten.|¿Reiniciar las torres y oleadas? Conservas tu mazo.|Reiniciar torres e ondas? Seu baralho será mantido.
saved|进度自动保存|Progress saves automatically|自動保存|자동 저장|Sauvegarde automatique|Automatische Speicherung|Guardado automático|Salvamento automático
nosave|无法存档，请勿刷新|Saving unavailable. Keep this page open.|保存できません。このまま遊んでください|저장 불가. 페이지를 닫지 마세요|Sauvegarde impossible. Garde cette page ouverte.|Speichern nicht möglich. Seite offen lassen.|No se puede guardar. No cierres esta página.|Sem acesso ao armazenamento. Não feche a página.
close|关闭|Close|閉じる|닫기|Fermer|Schließen|Cerrar|Fechar
next|下一步|Continue|次へ|다음|Continuer|Weiter|Continuar|Avançar
C|纸鹤|Crane|鶴|종이학|Grue|Kranich|Grulla|Garça
H|刺猬|Hedgehog|ハリネズミ|고슴도치|Hérisson|Igel|Erizo|Ouriço
B|冰蝶|Butterfly|氷蝶|얼음나비|Papillon|Falter|Mariposa|Borboleta
R|风兔|Hare|風うさぎ|바람토끼|Lièvre|Hase|Liebre|Lebre
F|火狐|Fox|火狐|불여우|Renard|Fuchs|Zorro|Raposa
G|青蛙|Frog|蛙|개구리|Grenouille|Frosch|Rana|Sapo
tC|群攻|Splash|範囲攻撃|범위 피해|Zone|Fläche|Área|Área
tH|穿甲|Pierce|貫通|관통|Perforation|Durchschlag|Perforación|Perfuração
tB|群体减速|Area slow|範囲減速|광역 둔화|Lenteur|Verlangsamt|Ralentiza|Lentidão
tR|连射|Rapid fire|速射|속사|Tir rapide|Schnellfeuer|Tiro rápido|Tiro rápido
tF|点燃|Burn|発火|화상|Brûlure|Brand|Quemadura|Queimadura
tG|重炮|Blast|大砲|폭발|Explosion|Explosion|Explosión|Explosão
sC|鹤羽雨|Feather rain|羽の雨|깃털 비|Pluie de plumes|Federregen|Lluvia de plumas|Chuva de penas
sH|碎甲|Shatter armor|鎧砕き|방어구 파괴|Brise-armure|Panzerbruch|Rompearmadura|Quebra-armadura
sB|冻结|Freeze|凍結|빙결|Gel|Frost|Congelar|Congelar
sR|全塔加速|All towers faster|全塔加速|모든 탑 가속|Tours accélérées|Alle Türme schneller|Acelera torres|Acelera torres
sF|火海|Wildfire|火の海|불바다|Brasier|Flächenbrand|Incendio|Incêndio
sG|击退|Knockback|押し戻し|밀치기|Repousse|Rückstoß|Empuje|Recuo
first|纸鹤已选好。点虚线圈里的＋，守住弯道。|Crane selected. Tap the circled + to guard the bend.|鶴を選択中。点線の丸の＋で曲がり角を守ろう。|학을 선택했어요. 점선 안의 +를 눌러 길목을 지키세요.|Grue choisie. Touche le + entouré pour garder le virage.|Kranich gewählt. Tippe auf das umkreiste + an der Kurve.|Grulla lista. Toca el + rodeado para cubrir la curva.|Garça pronta. Toque no + circulado para cobrir a curva.
place|选牌后点＋建塔，挡住去纸城的甲虫。|Pick a card, then tap + to guard the castle.|札を選び、＋で塔を置いて城を守ろう。|카드를 고른 뒤 +에 탑을 세워 성을 지키세요.|Choisis une carte et touche + pour défendre le château.|Karte wählen, dann auf + tippen und die Burg schützen.|Elige una carta y toca + para defender el castillo.|Escolha uma carta e toque em + para defender o castelo.
go|点「迎战」放行甲虫。战斗中也能建塔。|Start the wave. You can build during battle too.|迎撃で開始。戦闘中も配置できます。|전투를 시작하세요. 전투 중에도 탑을 세울 수 있어요.|Lance la vague. Tu peux aussi bâtir en combat.|Starte die Welle. Bauen geht auch im Kampf.|Inicia la oleada. También puedes construir en combate.|Inicie a onda. Também dá para construir na batalha.
armortip|选刺猬，点「施法」，再点带盾的甲虫。|Pick Hedgehog, tap Cast, then a shielded beetle.|ハリネズミの術を選び、盾の虫をタップ。|고슴도치 주문을 고른 뒤 방패가 있는 적을 누르세요.|Choisis le hérisson et son sort, puis vise une carapace.|Igel und Zauber wählen, dann auf einen Käfer mit Schild tippen.|Elige Erizo y Hechizo. Toca un escarabajo con escudo.|Escolha Ouriço e Feitiço. Toque no besouro com escudo.
pauseTip|已停表，可建塔、点塔升级或施法。|Time stopped. Build, cast or tap a tower to upgrade.|停止中も配置、術、塔の強化ができます。|정지 중에도 배치, 주문, 탑 강화가 가능해요.|Temps arrêté. Construis, lance un sort ou améliore une tour.|Zeit steht. Baue, zaubere oder verbessere einen Turm.|En pausa puedes construir, lanzar hechizos y mejorar torres.|Na pausa dá para construir, usar feitiços e melhorar torres.
live|点＋建塔，点塔升级。选「施法」可停表瞄准。|Tap + to build, a tower to upgrade or Cast to aim.|＋で配置、塔で強化、術で止めて狙う。|+로 배치, 탑으로 강화, 주문으로 조준하세요.|Touche + pour bâtir, une tour pour l’améliorer ou Sort pour viser.|+ zum Bauen, Turm zum Aufwerten, Zauber zum Zielen.|Toca + para construir, una torre para mejorar o Hechizo para apuntar.|Toque em + para construir, na torre para melhorar ou em Feitiço para mirar.
ready|补墨 +3，法术牌已洗回。点塔可升级或收回。|+3 ink. Spells return. Tap a tower to upgrade or recall.|墨＋3、術の札が復帰。塔で強化や回収。|먹물 +3, 주문 카드 복귀. 탑을 눌러 강화하거나 회수하세요.|Encre +3, sorts rendus. Touche une tour pour l’améliorer ou la reprendre.|+3 Tinte. Zauber zurück. Turm antippen zum Ausbau oder Einholen.|+3 de tinta. Vuelven los hechizos. Toca una torre para mejorarla o retirarla.|+3 de tinta. Feitiços voltaram. Toque na torre para melhorar ou recolher.
aim|已停表 · 点敌群施法，再点施法取消。|Time stopped. Tap enemies to cast. Tap Cast again to cancel.|停止中。敵で発動、もう一度術で取消。|정지 중. 적을 누르면 시전, 주문을 다시 누르면 취소.|Temps arrêté. Touche les ennemis ou retouche Sort pour annuler.|Zeit steht. Gegner antippen oder mit Zauber abbrechen.|Tiempo parado. Toca al enemigo o repite Hechizo para cancelar.|Tempo parado. Toque no alvo ou repita Feitiço para cancelar.
aimH|点重甲敌人 · 圈内最强一只失去护甲。|Tap armor. Only the toughest target in the circle is hit.|鎧を狙おう。円内で最も強い敵だけを攻撃。|갑옷을 노리세요. 원 안에서 가장 강한 적 하나를 공격해요.|Vise une armure. Seule la cible la plus forte du cercle est touchée.|Ziele auf Panzer. Nur der stärkste Gegner im Kreis wird getroffen.|Apunta a la coraza. Solo golpea al más fuerte del círculo.|Mire na armadura. Só atinge o mais forte no círculo.
noInk|墨水不足，战斗中每 4.5 秒回 1 点。|Need ink. Gain 1 every 4.5 s in battle.|墨不足。戦闘中は4.5秒で1回復。|먹물 부족. 전투 중 4.5초마다 1 회복해요.|Encre insuffisante. +1 toutes les 4,5 s en combat.|Zu wenig Tinte. Im Kampf +1 alle 4,5 s.|Falta tinta. +1 cada 4,5 s en combate.|Falta tinta. +1 a cada 4,5 s em combate.
wait|迎战后才能施法。|Start the wave to cast spells.|術は戦闘中に使えます。|전투 중에만 주문을 써요.|Les sorts se lancent en combat.|Zauber sind im Kampf verfügbar.|Los hechizos se usan en combate.|Use feitiços durante a batalha.
miss|圈内没有目标，请点甲虫。|No target. Tap a beetle.|対象なし。虫をタップ。|대상 없음. 적을 누르세요.|Aucune cible. Touche un scarabée.|Kein Ziel. Tippe auf einen Käfer.|Sin objetivo. Toca un escarabajo.|Sem alvo. Toque num besouro.
haste|所有塔正在加速。|All towers are already boosted.|全塔が加速中です。|모든 탑이 이미 가속 중이에요.|Toutes les tours sont déjà accélérées.|Alle Türme sind schon schneller.|Todas las torres ya están aceleradas.|As torres já estão aceleradas.
out|本波手牌用完了，点塔花墨升级。|No cards left this wave. Tap a tower to upgrade.|この波の手札は終了。塔を強化しよう。|이번 웨이브의 카드를 다 썼어요. 탑을 강화하세요.|Plus de cartes pour cette vague. Améliore une tour.|Hand leer. Tippe auf einen Turm zum Ausbau.|Sin cartas esta oleada. Toca una torre para mejorar.|Sem cartas nesta onda. Toque na torre para melhorar.
`;
  rows.trim().split('\n').forEach(s=>row(...s.split('|')));
  const more=`
l0|纸坊|Paper mill|紙工房|종이 공방|Papeterie|Papierhof|Molino|Moinho
l1|风廊|Wind hall|風の廊下|바람길|Galerie|Windgang|Galería|Galeria
l2|铁砚|Iron well|鉄の硯|쇠벼루|Encrier|Eisentrog|Tintero|Tinteiro
l3|回字关|Coil fort|渦の砦|소용돌이|Fort rond|Ringburg|Bastión|Forte
l4|交纸桥|Crossing|交差橋|교차로|Carrefour|Kreuzweg|Cruce|Travessia
l5|赤甲坡|Red ridge|赤の坂|붉은 언덕|Crête|Rotkamm|Cresta|Crista
l6|蛹巢|Brood nest|蛹の巣|번데기집|Le nid|Nest|El nido|Ninho
l7|疾风道|Gale pass|疾風道|돌풍길|Rafale|Sturmpass|Vendaval|Rajada
l8|墨池|Ink pool|墨の池|먹물 연못|Encrière|Tintensee|Lago|Lago
l9|天守阁|The keep|天守閣|망루|Donjon|Bergfried|Torreón|Torreão
m|墨虫|Ink mite|墨虫|먹벌레|Puce d’encre|Tintenkäfer|Bicho de tinta|Inseto de tinta
a|铁甲虫|Iron beetle|鎧虫|철갑벌레|Scarabée de fer|Eisenkäfer|Escarabajo de hierro|Besouro de ferro
f|飞虫|Flitter|羽虫|날벌레|Voltigeur|Flitzer|Volador|Voador
s|裂壳虫|Splitter|分裂虫|분열벌레|Diviseur|Spalter|Divisor|Divisor
k|甲胄王|Shell king|鎧の王|갑옷왕|Roi cuirassé|Panzerkönig|Rey acorazado|Rei blindado
q|蛹后|Brood queen|蛹の女王|여왕벌레|Reine du nid|Brutkönigin|Reina del nido|Rainha do ninho
x|墨角大将|Ink shogun|墨将軍|먹물 장군|Général d’encre|Tintengeneral|General de tinta|General de tinta
em|成群而来，怕范围攻击。|Travels in packs. Use splash damage.|群れには範囲攻撃。|무리에는 범위 공격을 쓰세요.|Avance en groupe. Vise la zone.|Gegen Gruppen hilft Flächenschaden.|Va en grupo. Usa ataques de área.|Vem em grupo. Use ataques de área.
ea|每击减伤 8，刺猬能穿甲。|Blocks 8 per hit. Hedgehog pierces armor.|毎回8軽減。ハリネズミで貫通。|타격당 8 감소. 고슴도치는 관통해요.|Bloque 8 par coup. Le hérisson perce.|Blockt 8 pro Treffer. Igel durchdringen Panzer.|Bloquea 8 por golpe. Usa el erizo.|Bloqueia 8 por golpe. O ouriço perfura.
ef|移速快，用冰蝶拖住。|Very fast. Slow it with Butterfly.|速い。氷蝶で減速。|빨라요. 나비로 늦추세요.|Très rapide. Ralentis-le avec le papillon.|Sehr schnell. Falter bremsen ihn.|Muy veloz. La mariposa lo frena.|Veloz. A borboleta desacelera.
es|倒下时裂为两只小墨虫。|Splits into two small mites on defeat.|倒すと小さい墨虫2匹に分裂。|쓰러지면 작은 먹벌레 둘로 갈라져요.|Libère deux petites puces à sa mort.|Zerfällt in zwei kleine Käfer.|Al caer libera dos bichitos.|Ao cair, solta dois insetos.
ek|两次重铸护甲，漏过即败。|Rebuilds armor twice. Stop it or lose.|鎧を2回再生。通すと敗北。|두 번 재무장. 통과하면 패배해요.|Reforme deux fois son armure. Passage fatal.|Erneuert zweimal den Panzer. Durchbruch bedeutet Niederlage.|Recupera la armadura dos veces. Si pasa, pierdes.|Recupera a armadura duas vezes. Se passar, você perde.
eq|两次召唤虫群，漏过即败。|Calls two broods. Stop her or lose.|群れを2回召喚。通すと敗北。|두 번 무리를 소환해요. 통과하면 패배해요.|Appelle deux essaims. Passage fatal.|Ruft zwei Schwärme. Durchbruch bedeutet Niederlage.|Invoca dos enjambres. Si pasa, pierdes.|Invoca dois enxames. Se passar, você perde.
ex|两次重铸护甲并召唤虫群，漏过即败。|Twice calls a swarm and restores armor. Stop it or lose.|鎧再生と群れ召喚が2回。通すと敗北。|두 번 재무장하고 무리를 불러요. 통과하면 패배해요.|Régénère son armure et appelle un essaim deux fois. Passage fatal.|Ruft zweimal Verstärkung und erneuert den Panzer. Nicht durchlassen.|Recupera la armadura e invoca aliados dos veces. Si pasa, pierdes.|Recupera a armadura e chama aliados duas vezes. Se passar, você perde.
hp|生命|HP|体力|체력|PV|LP|Vida|Vida
armor|护甲|Armor|装甲|방어|Armure|Panzer|Armadura|Armadura
range|射程|Range|射程|사거리|Portée|Reichweite|Alcance|Alcance
hit|伤害|Damage|威力|피해|Dégâts|Schaden|Daño|Dano
second|秒|s|秒|초|s|s|s|s
upgrade|加固|Upgrade|強化|강화|Améliorer|Ausbauen|Mejorar|Melhorar
recall|收回|Recall|回収|회수|Reprendre|Einholen|Retirar|Recolher
strong|最强优先|Strongest|最強優先|강한 적|Plus fort|Stärkster|Más fuerte|Mais forte
front|前排优先|First|先頭優先|앞선 적|En tête|Erster|Primero|Primeiro
count|守住的关卡|Gates held|防衛数|방어 성공|Portes tenues|Gehaltene Tore|Victorias|Vitórias
wins|守住了！|Gate held!|防衛成功！|방어 성공!|Porte défendue !|Tor gehalten!|¡Victoria!|Vitória!
lose|纸城失守|Gate breached|落城|성 함락|Porte brisée|Tor gefallen|Portón caído|Portão destruído
aid|援墨重试 · 开局 +2 墨|Retry with 2 extra ink|墨＋2で再挑戦|먹물 +2로 재도전|Réessayer avec +2 d’encre|Mit 2 mehr Tinte starten|Reintentar con +2 de tinta|Tentar com +2 de tinta
slain|击退|Defeated|撃破|처치|Vaincus|Besiegt|Derrotados|Derrotados
finish|远征凯旋|Triumphant return|遠征勝利|원정 승리|Retour triomphal|Triumphale Rückkehr|Regreso triunfal|Retorno triunfal
hard|进阶 · 敌人生命 +25%|Expert · Enemy HP +25%|上級・敵体力＋25%|고급 · 적 체력 +25%|Expert · PV ennemis +25 %|Profi · Gegner-LP +25 %|Experto · Vida rival +25 %|Avançado · Vida inimiga +25%
draft|挑一张入队|Recruit a card|仲間を選ぶ|카드 영입|Choisis une recrue|Karte anwerben|Recluta una carta|Recrute uma carta
skip|不拿牌，换一次改折|Skip for a workshop visit|札の代わりに工房へ|카드 대신 공방 방문|Passer pour aller à l’atelier|Stattdessen zur Werkstatt|Cambiar por visita al taller|Trocar por visita à oficina
shop|改折工坊|Fold workshop|折り工房|접기 공방|Atelier de pliage|Faltwerkstatt|Taller de pliegues|Oficina de dobras
gold|金折 · 威力 +45%|Gold · +45% power|金折り・威力＋45%|금박 · 위력 +45%|Or · Puissance +45 %|Gold · Stärke +45 %|Oro · Poder +45 %|Ouro · Poder +45%
wind|轻折 · 两面费用 −1，射程 +20|Light · Both costs −1, range +20|軽折り・両面コスト−1、射程＋20|가벼운 접기 · 양면 비용 −1, 사거리 +20|Léger · Deux coûts −1, portée +20|Leicht · Beide Kosten −1, Reichweite +20|Ligero · Ambos costes −1, alcance +20|Leve · Ambos os custos −1, alcance +20
cut|删牌 · 初始墨 +1（最多 +2）|Remove · +1 starting ink (max +2)|削除・初期墨＋1（最大＋2）|제거 · 시작 먹물 +1 (최대 +2)|Retirer · Encre de départ +1 (max +2)|Entfernen · Starttinte +1 (max. +2)|Quitar · Tinta inicial +1 (máx. +2)|Remover · Tinta inicial +1 (máx. +2)
protect|至少留六张牌，含纸鹤与刺猬各一。每张只改折一次。|Keep 6+ cards including a Crane and a Hedgehog. One fold per card.|鶴とハリネズミを含む6枚以上を残す。改造は各1回。|학과 고슴도치를 포함해 6장 이상 남기세요. 카드는 한 번만 강화해요.|Garde 6 cartes dont une grue et un hérisson. Un pli par carte.|Behalte 6 Karten mit Kranich und Igel. Eine Faltung pro Karte.|Conserva 6 cartas con una grulla y un erizo. Un pliegue por carta.|Guarde 6 cartas com uma garça e um ouriço. Uma dobra por carta.
route|选择下一战|Choose the next battle|次の戦い|다음 전투 선택|Prochaine bataille|Nächster Kampf|Próxima batalla|Próxima batalha
bonus|险路 · 额外改折|Risk · Extra fold|難路・工房＋1|험로 · 접기 +1|Risque · Pli bonus|Risiko · Extrafalte|Riesgo · Pliegue extra|Risco · Dobra extra
normal|平路|Steady path|平坦な道|평탄한 길|Voie calme|Ruhiger Weg|Vía tranquila|Rota tranquila
reserve|待抽|Draw pile|山札|뽑기 더미|Pioche|Nachziehen|Por robar|Pilha de compra
used|已施法|Cast|使用済み|사용함|Sorts lancés|Gewirkt|Usadas|Usadas
hand|手牌|Hand|手札|손패|Main|Hand|Mano|Mão
rule1|先点牌，再点＋建塔。守住红旗通往纸城的路，城门耐久归零就会失守。每战重置耐久和塔。|Pick a card, then tap + to build. Stop beetles marching from the flag. At zero gate health you lose. Towers and health reset each battle.|札を選び＋で配置。旗から来る虫を止めよう。城門の耐久が0で敗北。戦いごとに耐久と塔はリセット。|카드를 고르고 +로 배치하세요. 깃발에서 오는 적을 막으세요. 내구도가 0이면 패배하며 전투마다 탑과 내구도가 초기화돼요.|Choisis une carte et touche + pour bâtir. Arrête les insectes du drapeau. À zéro, la porte cède. Tours et vie sont réinitialisées à chaque bataille.|Karte wählen, mit + bauen. Halte Käfer von der Fahne auf. Bei null fällt das Tor. Türme und Torstärke starten je Kampf neu.|Elige carta y toca + para construir. Frena a los bichos de la bandera. Si la vida llega a cero pierdes. Las torres y la vida se reinician en cada batalla.|Escolha uma carta e toque em + para construir. Detenha os insetos da bandeira. Com vida zero você perde. Torres e vida reiniciam a cada batalha.
rule2|塔会占用这张牌。施法只用一次，下波重新洗回。风兔立即为全塔加速，其他法术停表后点敌人。每波可以换牌一次。|Towers keep their cards. Spells return to the deck next wave. Hare instantly boosts all towers. Other spells stop time to aim. Swap once per wave.|塔の札は固定。術は次の波で山札に戻る。風うさぎは即時全塔加速。他の術は時間を止めて狙う。各波1回交換。|탑은 카드를 차지해요. 주문은 다음 웨이브에 덱으로 돌아와요. 토끼는 즉시 모든 탑을 가속하고 다른 주문은 시간을 멈춰 조준해요. 매 웨이브 한 번 교체해요.|Une tour garde sa carte. Les sorts reviennent dans la pioche à la vague suivante. Le lièvre accélère toutes les tours aussitôt. Les autres sorts figent le temps pour viser. Un échange par vague.|Türme binden ihre Karten. Zauber kommen nächste Welle ins Deck. Der Hase beschleunigt sofort alle Türme. Andere Zauber stoppen die Zeit zum Zielen. Ein Tausch pro Welle.|La torre retiene la carta. Los hechizos vuelven al mazo en la siguiente oleada. La liebre acelera las torres al instante. Los demás paran el tiempo para apuntar. Un cambio por oleada.|A torre retém a carta. Feitiços voltam ao baralho na próxima onda. A lebre acelera as torres na hora. Outros feitiços param o tempo para mirar. Uma troca por onda.
rule3|每 4.5 秒回 1 墨，波间补 3，最多 9。点塔可加固或改目标，波间可收回。首波前全额退墨，此后只退 1。|Gain 1 ink per 4.5 s and 3 between waves, up to 9. Tap a tower to upgrade or retarget. Recall between waves for 1 ink or a full refund before wave one.|4.5秒で墨＋1、波の間に＋3、最大9。塔で強化や狙い変更。波の間の回収で墨＋1、初戦開始前は全額返却。|4.5초마다 먹물 +1, 웨이브 사이 +3, 최대 9. 탑을 눌러 강화하거나 대상을 바꾸세요. 회수하면 첫 웨이브 전엔 전액, 이후엔 1을 돌려받아요.|+1 encre toutes les 4,5 s et +3 entre les vagues, maximum 9. Touche une tour pour l’améliorer ou changer de cible. Reprends-la pour 1 encre entre les vagues ou le prix entier avant la première.|+1 Tinte alle 4,5 s, +3 zwischen Wellen, maximal 9. Tippe Türme zum Ausbau oder Zielwechsel an. Einholen gibt vor Welle eins alles, später 1 Tinte zurück.|+1 de tinta cada 4,5 s y +3 entre oleadas, máximo 9. Toca una torre para mejorar o cambiar objetivo. Retírala entre oleadas por 1 de tinta o antes de la primera por el coste total.|+1 de tinta a cada 4,5 s e +3 entre ondas, máximo 9. Toque na torre para melhorar ou mudar o alvo. Recolha entre ondas por 1 de tinta ou antes da primeira pelo custo total.
keys|空格开始或暂停，1–4 选牌，S 施法，X 换牌。|Space starts or pauses. 1–4 select, S casts, X swaps.|空白で開始・停止、1–4で選択、Sで術、Xで交換。|스페이스 시작 및 정지, 1–4 선택, S 주문, X 교체.|Espace pour lancer ou stopper. 1–4 pour choisir, S pour le sort, X pour échanger.|Leertaste für Start oder Pause. 1–4 wählen, S zaubert, X tauscht.|Espacio inicia o pausa. 1–4 eligen, S lanza, X cambia.|Espaço inicia ou pausa. 1–4 escolhem, S lança, X troca.
`;
  more.trim().split('\n').forEach(s=>row(...s.split('|')));
  BooplandI18n.register('origami-bastion',text);
})();
