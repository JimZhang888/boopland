(() => {
  const locales=['zh-CN','en','ja','ko','fr','de','es','pt-BR'];
  const messages=Object.fromEntries(locales.map(l=>[l,{}]));
  const lines=`title|松果兵工厂|Pinecone Arsenal|松ぼっくり兵工廠|솔방울 무기 공장|L’arsenal des écureuils|Zapfenarsenal|Arsenal de piñas|Arsenal de pinhas
map|关卡|Stages|ステージ|스테이지|Niveaux|Level|Niveles|Fases
help|工厂手册|Field guide|工場の手引き|공장 안내서|Guide de l’usine|Handbuch|Manual de la fábrica|Manual da fábrica
audio|开启音效|Sound on|効果音オン|효과음 켜기|Activer le son|Ton an|Activar sonido|Ativar som
mute|关闭音效|Mute|消音|효과음 끄기|Couper le son|Ton aus|Silenciar|Silenciar
field|炮台与传送带|Cannons and conveyors|砲台とベルトコンベア|포대와 컨베이어|Canons et tapis roulants|Kanonen und Förderbänder|Cañones y cintas|Canhões e esteiras
stock|库存|Stock|在庫|재고|Stock|Vorrat|Reserva|Estoque
life|仓房耐久|Depot health|倉庫の耐久|창고 내구도|Solidité du dépôt|Lagerzustand|Salud del almacén|Vida do depósito
wave|第 {n} 波|Wave {n}|第 {n} 波|{n} 웨이브|Vague {n}|Welle {n}|Oleada {n}|Onda {n}
plan|备战|Prepare|準備|준비|Préparation|Vorbereitung|Preparación|Preparo
go|迎战|Start|迎撃|시작|Départ|Start|Empezar|Iniciar
pause|暂停|Pause|一時停止|일시 정지|Pause|Pause|Pausa|Pausa
resume|继续|Resume|再開|계속|Reprendre|Weiter|Seguir|Retomar
close|关闭|Close|閉じる|닫기|Fermer|Schließen|Cerrar|Fechar
speed|切换倍速|Change speed|速度変更|속도 변경|Vitesse|Tempo|Velocidad|Velocidade
restart|重试本波|Retry wave|この波を再挑戦|이번 웨이브 재시작|Rejouer la vague|Welle wiederholen|Repetir oleada|Repetir onda
reset|重开本关|Restart stage|最初の波から|스테이지 재시작|Rejouer le niveau|Level neu starten|Repetir nivel|Reiniciar fase
undo|撤回上批|Undo last batch|直前の便を戻す|직전 배송 취소|Annuler le dernier lot|Letzte Ladung zurück|Deshacer último lote|Desfazer último lote
brake|冰封 3 秒|Freeze for 3 s|3秒凍結|3초간 얼리기|Gel de 3 s|3 s einfrieren|Congelar 3 s|Congelar por 3 s
press|加工台|Press|加工台|압축기|Presse|Presse|Prensa|Prensa
normal|普通弹|Standard|通常弾|일반탄|Simple|Normal|Normal|Comum
pierce|穿甲弹|Piercing|徹甲弾|철갑탄|Perforant|Panzerbr.|Perforante|Perfurante
send|送往 {l} 路|Send to {l}|{l} に送る|{l}에 보내기|Envoyer vers {l}|Nach {l} senden|Enviar a {l}|Enviar para {l}
split|分拣岔口|Splitter|分岐器|분배기|Aiguillage|Weiche|Desvío|Desvio
auto|轮流供弹|Round robin|順番に給弾|교대로 공급|Distribution alternée|Reihum verteilen|Repartir por turnos|Alternar destinos
manual|停止轮送|Stop splitter|自動停止|자동 중지|Arrêter|Verteilung anhalten|Dejar de repartir|Parar de alternar
tower|{l} 路炮台|Cannon {l}|砲台 {l}|{l} 포대|Canon {l}|Kanone {l}|Cañón {l}|Canhão {l}
recall|回收本路余弹|Return unspent ammo|残弾を回収|남은 탄약 회수|Récupérer les munitions|Munition zurückholen|Recuperar munición|Recuperar munição
gear|改装件|Module|部品|부품|Module|Modul|Módulo|Módulo
m0|未改装|Standard|標準|기본|Standard|Standard|Estándar|Padrão
m1|速射|Rapid fire|速射|속사|Tir rapide|Schnellfeuer|Ráfaga|Tiro rápido
m2|钻头|Drill|ドリル|드릴|Foret|Bohrer|Taladro|Broca
m3|冰露|Frost|霜|서리|Givre|Frost|Escarcha|Geada
d0|卸下改装件|Remove module|部品を外す|부품 제거|Retirer le module|Modul entfernen|Quitar módulo|Remover módulo
d1|装填 1.08 → 0.48 秒|Reload 1.08 → 0.48 s|装填 1.08 → 0.48 秒|장전 1.08 → 0.48초|Recharge 1,08 → 0,48 s|Nachladen 1,08 → 0,48 s|Recarga 1,08 → 0,48 s|Recarga 1,08 → 0,48 s
d2|穿甲伤害 4 → 6|Piercing damage 4 → 6|徹甲ダメージ 4 → 6|철갑탄 피해 4 → 6|Dégâts perforants 4 → 6|Panzerschaden 4 → 6|Daño perforante 4 → 6|Dano perfurante 4 → 6
d3|本路敌人减速 40%|Slows this lane by 40%|この列を40%減速|적 속도 40% 감소|Ennemis ralentis de 40 %|Gegner 40 % langsamer|Ralentiza un 40 %|Desacelera em 40%
assign|每种仅一件，选已装备的部件可对调。|One of each. Pick an equipped part to swap.|各1個。装備中の部品を選ぶと交換。|한 종류당 하나예요. 장착한 부품을 고르면 맞바꿔요.|Un exemplaire par type. Choisir un module installé permute les deux.|Jedes Modul gibt es einmal. Wähle ein belegtes zum Tauschen.|Hay uno de cada tipo. Elige uno equipado para intercambiarlos.|Há um de cada tipo. Escolha um já equipado para trocar.
guide|来袭预报|Incoming wave|襲来予報|습격 예보|Vague prévue|Angriffsvorschau|Próxima oleada|Próxima onda
incoming|在途|In transit|輸送中|운송 중|En route|Unterwegs|En camino|A caminho
ready|已装填|Loaded|装填済み|장전 완료|Chargé|Geladen|Cargado|Carregado
gap|{l} 路缺弹，点炮台回收别路余弹。|{l} empty. Tap another cannon to reclaim ammo.|{l} が弾切れ。他の砲台から残弾を回収。|{l} 탄약 부족. 다른 포대에서 회수하세요.|{l} à sec. Récupérez des munitions sur un autre canon.|{l} leer. Hole Munition von anderen Kanonen zurück.|{l} sin balas. Recupera las de otro cañón.|{l} sem munição. Recupere a de outro canhão.
wait|{l} 路等弹，传送带还在运送。|{l} is waiting for the belt.|{l} に弾を輸送中。|{l}에 탄약이 오는 중이에요.|Livraison en cours vers {l}.|Lieferung nach {l} läuft.|Munición en camino a {l}.|Munição a caminho de {l}.
empty|库存用完了。点炮台能回收余弹。|Stock empty. Tap a cannon to reclaim ammo.|在庫切れ。砲台を押して残弾を回収。|재고 없음. 포대를 눌러 탄약을 회수하세요.|Stock vide. Touchez un canon pour récupérer ses munitions.|Vorrat leer. Tippe auf eine Kanone, um Munition zurückzuholen.|Sin reserva. Toca un cañón para recuperar munición.|Sem estoque. Toque em um canhão para recuperar munição.
single|只剩一颗，切换到普通弹。|One left. Switch to standard.|残り1個。通常弾に切り替えよう。|하나 남았어요. 일반탄으로 바꾸세요.|Il en reste une. Passez au tir simple.|Nur noch ein Zapfen. Auf Normal wechseln.|Queda una. Cambia al tiro normal.|Resta uma. Troque para o tiro comum.
loaded|备弹就绪。点迎战，炮台会自动瞄准。|Ready. Start the wave for automatic fire.|給弾完了。迎撃を押すと自動射撃。|준비 완료. 시작을 누르면 자동 발사해요.|Prêt. Lancez la vague pour le tir automatique.|Bereit. Starte die Welle für automatisches Feuer.|Todo listo. Empieza para disparar automáticamente.|Tudo pronto. Inicie para disparar automaticamente.
retryTip|保留本波开始时的耐久。|Restore health to the start of this wave.|この波の開始時の耐久に戻ります。|이번 웨이브 시작 시 내구도로 돌아가요.|La solidité revient à celle du début de la vague.|Stellt den Zustand vor der Welle wieder her.|Recupera la salud del inicio de esta oleada.|Volta à vida do início desta onda.
clear|这波守住了|Wave cleared|防衛成功|웨이브 성공|Vague repoussée|Welle abgewehrt|Oleada superada|Onda vencida
win|仓房守住了！|Depot defended!|倉庫を守った！|창고 방어 성공!|Dépôt défendu !|Lager gerettet!|¡Almacén a salvo!|Depósito a salvo!
all|全线告捷！|All stages clear!|全ステージクリア！|전 스테이지 성공!|Tous les niveaux réussis !|Alle Level geschafft!|¡Todos los niveles superados!|Todas as fases concluídas!
loss|仓房失守|Depot overrun|防衛失敗|창고 함락|Dépôt envahi|Lager überrannt|Almacén invadido|Depósito invadido
leak|{l} 路被突破了。检查弹种和射速。|Lane {l} fell. Check ammo type and fire rate.|{l} を突破された。弾種と連射速度を確認。|{l} 돌파. 탄종과 발사 속도를 확인하세요.|Voie {l} percée. Vérifiez le type de tir et la cadence.|Durchbruch bei {l}. Prüfe Munition und Feuerrate.|Abrieron paso en {l}. Revisa munición y cadencia.|Passaram em {l}. Confira o tipo de munição e a cadência.
next|下一波|Next wave|次の波|다음 웨이브|Vague suivante|Nächste Welle|Otra oleada|Próxima onda
advance|下一关|Next stage|次のステージ|다음 스테이지|Niveau suivant|Nächstes Level|Siguiente nivel|Próxima fase
defeated|击退|Defeated|撃退|격퇴|Repoussés|Besiegt|Derrotados|Derrotados
spent|消耗|Spent|消費|소모|Dépensées|Verbraucht|Gastadas|Gastas
change|切换关卡会重开目标关，保留已有星星。|Switching starts the chosen stage afresh. You keep your stars.|切り替えると選んだステージの最初から。星は残ります。|다른 스테이지는 처음부터 시작해요. 별은 유지돼요.|Changer de niveau le relance du début. Les étoiles sont conservées.|Beim Wechsel startet das gewählte Level von vorn. Sterne bleiben erhalten.|El nivel elegido se inicia desde cero. Conservas tus estrellas.|A fase escolhida começa do zero. Suas estrelas ficam salvas.
stageNames|初次配给/双果压制/快脚来客/第三条路/独角重甲/岔路奇袭/甲虫王/冰露工坊/左右夹击/急件连发/最后补给/王冠决战|First delivery/Under pressure/Sprinters/Third lane/Horned shells/Crossroads/Beetle King/Frost works/Two fronts/Express run/Last shipment/Crown siege|初配達/圧縮弾/早足の群れ/三本目/一本角/横断奇襲/カブト王/霜の工房/挟み撃ち/速達便/最後の便/王冠決戦|첫 배송/압축탄/달리기/세 번째 길/외뿔 갑옷/갈림길/딱정벌레 왕/서리 공장/양면 공격/특급 배송/마지막 보급/왕관 결전|Premier envoi/Sous pression/Sprint/Trois voies/Cornes/Carrefour/Roi scarabée/Givre/Deux fronts/Express/Dernier lot/La couronne|Erste Fracht/Die Presse/Sprinter/Dritte Spur/Hornpanzer/Kreuzung/Käferkönig/Frostwerk/Zwei Fronten/Eilfracht/Letzter Vorrat/Die Krone|Primer envío/Prensa/Velocistas/Tres rutas/Cuernos/Cruce/Rey escarabajo/Escarcha/Dos frentes/Envío urgente/Último lote/La corona|Primeiro lote/Prensa/Velocistas/Três rotas/Chifres/Cruzamento/Rei besouro/Geada/Dois lados/Entrega rápida/Último lote/A coroa
t0|点 A 三次、B 一次。每次送两发，黄虫要两发。|Tap A three times and B once. Two shots per tap, two per yellow bug.|Aを3回、Bを1回。1回で2発。黄は2発で倒せる。|A 세 번, B 한 번. 한 번에 두 발, 노란 벌레는 두 발이면 돼요.|Touchez A trois fois et B une fois. Deux tirs par lot et par insecte jaune.|3× A, 1× B. Zwei Schüsse pro Tipp und pro gelbem Käfer.|Pulsa A tres veces y B una. Dos tiros por toque y por bicho amarillo.|Toque 3 vezes em A e 1 em B. Dois tiros por toque e por inseto amarelo.
t1|点普通弹换穿甲弹。两颗压一发，打掉 4 点。|Tap Standard for piercing shots. Two cones deal 4 damage.|通常弾を押し徹甲弾へ。2個で4ダメージ。|일반탄을 눌러 철갑탄으로 바꾸세요. 두 개로 피해 4.|Passez du tir simple au perforant. Deux pommes de pin font 4 dégâts.|Tippe auf Normal. Zwei Zapfen ergeben 4 Panzerschaden.|Toca Normal para perforar. Dos piñas hacen 4 de daño.|Toque em Comum para perfurar. Duas pinhas causam 4 de dano.
t2|点快虫那路的炮台，装上速射件。|Tap the cannon facing green bugs. Fit Rapid fire.|緑の虫がいる砲台に速射を装備。|초록 벌레 쪽 포대에 속사를 장착하세요.|Équipez le canon face aux insectes verts du tir rapide.|Gib der Kanone vor den grünen Käfern Schnellfeuer.|Equipa Ráfaga ante los bichos verdes.|Equipe tiro rápido contra os insetos verdes.
t3|三路共用库存。开战后可冰封全场 3 秒。|Three lanes share stock. Freeze bugs for 3 s in battle.|3列で在庫共有。戦闘中は3秒凍結できる。|세 길이 재고를 공유해요. 전투 중 3초간 얼리세요.|Stock commun aux trois voies. Gelez les ennemis 3 s en combat.|Drei Spuren teilen Vorräte. Friere Käfer im Kampf 3 s ein.|Tres rutas, una reserva. Congela 3 s en combate.|Três rotas dividem o estoque. Congele por 3 s na batalha.
t4|独角虫有 6 点血。给这路装钻头，再送穿甲弹。|Fit the drill and send piercing shots against 6 HP horns.|角は体力6。ドリルと徹甲弾で迎えよう。|외뿔은 체력 6. 드릴과 철갑탄을 쓰세요.|Face aux cornes à 6 PV, utilisez le foret et le tir perforant.|Hörner haben 6 LP. Nutze Bohrer und Panzermunition.|Contra cuernos de 6 puntos usa taladro y tiro perforante.|Use broca e tiro perfurante contra chifres de 6 pontos.
t5|青虫半路换道，预报按最终目的地统计。|Teal bugs cross lanes. Forecasts show destinations.|青緑は途中で移動。予報は行き先別。|청록 벌레는 길을 바꿔요. 예보는 도착지 기준이에요.|Les turquoise changent de voie. La prévision indique leur destination.|Türkise Käfer wechseln die Spur. Die Vorschau zählt am Ziel.|Los turquesa cambian de ruta. El aviso muestra su destino.|Os turquesa mudam de rota. A previsão indica o destino.
t6|王虫半血冲刺，漏过直接失守。提前备穿甲弹。|The king charges at half health. Stop it or lose. Stock piercing rounds.|王は体力半分で突進。通すと敗北。徹甲弾を準備。|왕은 체력 절반에 돌진해요. 통과하면 패배. 철갑탄을 준비하세요.|Le roi charge à mi-vie. Préparez des tirs perforants ou il détruira le dépôt.|Der König stürmt bei halbem Leben. Stoppe ihn mit Panzermunition!|El rey carga a media vida. ¡Detenlo con tiros perforantes o perderás!|O rei avança com meia vida. Pare-o com tiros perfurantes ou perderá!
t7|冰露能让一路慢 40%。点炮台交换改装件。|Frost slows one lane by 40%. Tap cannons to swap parts.|霜で1列を40%減速。砲台を押すと交換。|서리는 한 길을 40% 늦춰요. 포대를 눌러 부품을 바꿔요.|Le givre ralentit de 40 %. Touchez les canons pour permuter les modules.|Frost bremst eine Spur um 40 %. Tippe zum Tauschen auf Kanonen.|Escarcha ralentiza un 40 %. Toca cañones para cambiar módulos.|Geada reduz a velocidade em 40%. Toque nos canhões para trocar peças.
count|看每只虫的红心。普通弹每发打 1 点。|The heart shows HP per bug. Standard shots deal 1.|ハートは1匹の体力。通常弾は1ダメージ。|하트는 한 마리의 체력이에요. 일반탄 피해는 1.|Le cœur indique les PV par insecte. Un tir simple enlève 1 PV.|Herzen zeigen LP je Käfer. Normaler Treffer −1 LP.|El corazón indica vida por bicho. Tiro normal −1.|O coração indica vida por inseto. Tiro comum −1.
battle|炮台自动开火。可随时暂停调配。|Cannons fire on their own. Pause to reroute.|自動射撃中。停止して配分を変更できる。|자동 사격 중. 잠시 멈춰 재분배하세요.|Tir automatique. Mettez en pause pour redistribuer.|Automatisches Feuer. Pausiere zum Umverteilen.|Fuego automático. Pausa para redistribuir.|Disparo automático. Pause para redistribuir.
mixed|一条路能混装两种弹。炮台优先用穿甲弹打厚甲。|Mix both types. Cannons prefer piercing shots against armor.|混載できる。硬い敵には徹甲弾を優先。|섞어 보내도 돼요. 장갑에는 철갑탄 우선.|Mélangez les deux tirs. Le canon privilégie le perforant contre les blindés.|Mische beide Sorten. Gegen Panzer wird Panzermunition bevorzugt.|Mezcla ambos tipos. Contra armadura se prioriza el perforante.|Misture os dois tipos. Contra armadura o perfurante tem prioridade.
splitTip|点圆形岔口可轮流送料，再点停止。|Tap the round splitter to cycle lanes. Tap again to stop.|丸い分岐器で順番に給弾。再度押すと停止。|원형 분배기를 눌러 교대로 보내세요. 다시 누르면 멈춰요.|Touchez l’aiguillage rond pour alterner, puis à nouveau pour arrêter.|Die runde Weiche verteilt reihum. Erneut tippen zum Stoppen.|Toca el desvío redondo para alternar. Repite para parar.|Toque no desvio redondo para alternar. Toque de novo para parar.
rules|守完所有波次。小虫漏过扣 1 心，钢甲和独角扣 2，王虫扣 4。剩 4 心得三星，2–3 心得两星。|Survive all waves. Small bugs cost 1 heart, steel and horned bugs 2, kings 4. Keep 4 hearts for three stars or 2–3 for two.|全波を守ろう。小型は1、鋼と一本角は2、王は4失う。残り4で星3、2〜3で星2。|모든 웨이브를 막으세요. 작은 벌레는 하트 1, 강철과 외뿔은 2, 왕은 4를 잃어요. 4개 남으면 별 3개, 2~3개면 별 2개.|Résistez à toutes les vagues. Petits −1 cœur, acier et cornes −2, roi −4. Gardez 4 cœurs pour trois étoiles, 2–3 pour deux.|Überstehe alle Wellen. Kleine Käfer kosten 1 Herz, Stahl und Hörner 2, Könige 4. Mit 4 Herzen gibt es drei Sterne, mit 2–3 zwei.|Resiste todas las oleadas. Los pequeños quitan 1 corazón, acero y cuernos 2, reyes 4. Con 4 corazones ganas tres estrellas, con 2–3 dos.|Resista a todas as ondas. Pequenos tiram 1 coração, aço e chifres 2, reis 4. Guarde 4 corações para três estrelas ou 2–3 para duas.
supply|点字母分拣一批。两颗松果做两发普通弹（各 1 点）或一发穿甲弹（4 点）。每波重新配给。|Tap a letter to route a batch. Two cones yield two standard shots (1 each) or one piercing shot (4). Stock resets each wave.|文字で配送。2個で通常弾2発（各1）か徹甲弾1発（4）。在庫は波ごとに更新。|글자를 눌러 보내세요. 솔방울 두 개로 일반탄 두 발(각 1) 또는 철갑탄 한 발(4). 매 웨이브 새로 공급돼요.|Une lettre envoie un lot. Deux pommes de pin donnent deux tirs simples (1 chacun) ou un perforant (4). Stock renouvelé à chaque vague.|Tippe auf einen Buchstaben. Zwei Zapfen ergeben zwei normale Schüsse (je 1) oder einen Panzerbrecher (4). Frischer Vorrat pro Welle.|Una letra envía un lote. Dos piñas dan dos tiros normales (1 cada uno) o uno perforante (4). La reserva se renueva cada oleada.|Uma letra envia um lote. Duas pinhas dão dois tiros comuns (1 cada) ou um perfurante (4). O estoque se renova a cada onda.
supply2|炮台数字含在途弹药，细条显示到货比例。点炮台可回收余弹，备战时可换装。点上方虫群看本波详情。|Counts include deliveries. Thin bars show the loaded share. Tap a cannon to reclaim ammo or refit before battle. Tap bugs for details.|数字は輸送中も含む。細い棒は到着率。砲台で回収、準備中は改造も可能。虫を押すと詳細表示。|숫자는 운송 중 탄약 포함, 막대는 도착 비율이에요. 포대에서 회수하고 전투 전에 개조하세요. 벌레를 누르면 자세히 보여요.|Les nombres incluent les livraisons. La barre montre la part chargée. Touchez un canon pour récupérer les tirs ou le modifier avant le combat. Touchez un insecte pour les détails.|Zahlen enthalten Lieferungen. Balken zeigen den geladenen Anteil. Tippe auf Kanonen zum Rückholen oder vor dem Kampf zum Umbau. Tippe auf Käfer für Details.|Las cifras incluyen envíos. La barra indica la parte cargada. Toca el cañón para recuperar balas o mejorarlo antes del combate. Toca bichos para más detalles.|Os números incluem entregas. A barra indica a fração carregada. Toque no canhão para recuperar munição ou equipar antes do combate. Toque nos insetos para ver detalhes.
keys|空格 开始/暂停 · 1–3 送料 · Q 切弹 · F 冰封 · Z 撤回|Space start/pause · 1–3 send · Q ammo · F freeze · Z undo|空白 開始/停止 · 1–3 配送 · Q 弾種 · F 凍結 · Z 戻す|스페이스 시작/정지 · 1–3 공급 · Q 탄종 · F 얼리기 · Z 취소|Espace début/pause · 1–3 envoi · Q tir · F gel · Z annuler|Leertaste Start/Pause · 1–3 senden · Q Munition · F Frost · Z zurück|Espacio inicio/pausa · 1–3 envío · Q carga · F hielo · Z deshacer|Espaço início/pausa · 1–3 envio · Q munição · F gelo · Z desfazer
locked|尚未解锁|Locked|未解放|잠김|Verrouillé|Gesperrt|Bloqueado|Bloqueado
restock|还有 {n} 颗，开战 3 秒后到货并暂停。先装急需的弹。|{n} more cones arrive 3 s in. Play pauses then. Load urgent lanes first.|開戦3秒後に{n}個届き一時停止。急ぐ列から装填。|3초 후 {n}개가 도착하면 일시 정지해요. 급한 곳부터 채워요.|{n} pommes de pin en plus après 3 s, puis pause. Servez les urgences d’abord.|Nach 3 s kommen {n} Zapfen, dann ist Pause. Lade dringende Spuren zuerst.|Llegan {n} piñas a los 3 s y el juego se pausa. Carga primero lo urgente.|Em 3 s chegam mais {n} pinhas e o jogo pausa. Priorize as urgências.
delivered|补给到了！分完松果再点继续。|Delivery here! Route the cones, then resume.|補給到着！配分してから再開しよう。|보급 도착! 분배 후 계속하세요.|Livraison reçue ! Répartissez avant de reprendre.|Lieferung da! Erst verteilen, dann weiterspielen.|¡Llegó la reserva! Reparte y sigue.|A entrega chegou! Distribua e retome.
halt|已暂停，可调配弹药。|Paused. You can route ammo.|停止中も配分できる。|일시 정지 중에도 분배할 수 있어요.|En pause. Vous pouvez répartir les tirs.|Pause. Du kannst Munition verteilen.|En pausa. Puedes repartir munición.|Em pausa. Você pode distribuir munição.`;
  for(const row of lines.split('\n')){
    const [key,...words]=row.split('|');
    locales.forEach((l,i)=>messages[l][key]=words[i])
  }
  BooplandI18n.register('acorn-arsenal',messages);
})();
