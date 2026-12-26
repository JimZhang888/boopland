(() => {
'use strict';
const langs=['zh-CN','en','ja','ko','fr','de','es','pt-BR'];
const dict=Object.fromEntries(langs.map(code=>[code,{}]));
function row(key,line){
  const values=line.split('|');
  if(values.length!==8)throw Error(key);
  langs.forEach((lang,i)=>dict[lang][key]=values[i]);
}
row('title','山海镇妖关|Spirit Pass|山海の妖怪峠|산해 요괴 고개|Le col des esprits|Pass der Geister|Paso de los espíritus|Passagem dos espíritos');
row('guide','守关兵书|Field guide|守備の手引き|수비 지침서|Guide de défense|Feldhandbuch|Guía de defensa|Guia de defesa');
row('board','关防图，方向键选塔位，回车确认|Map. Arrows select sites, Enter confirms.|矢印キーで建設地を選び、Enterで決定|방향키로 터를 고르고 Enter로 확인|Carte. Flèches pour choisir, Entrée pour valider.|Karte. Pfeiltasten zur Auswahl, Eingabe bestätigt.|Mapa. Usa las flechas y pulsa Intro.|Mapa. Use as setas e pressione Enter.');
row('health','山门耐久|Gate health|門の耐久力|성문 내구도|Résistance|Torstärke|Resistencia|Resistência');
row('money','铜钱|Coins|銭|동전|Pièces|Münzen|Monedas|Moedas');
row('close','关闭|Close|閉じる|닫기|Fermer|Schließen|Cerrar|Fechar');
row('sound','开启音效|Sound on|効果音オン|효과음 켜기|Activer le son|Ton an|Activar sonido|Ativar som');
row('mute','关闭音效|Mute|消音|음소거|Couper le son|Ton aus|Silenciar|Silenciar');
row('retry','重守本关|Retry|やり直す|재도전|Réessayer|Neustart|Reintentar|Tentar de novo');
row('resetAsk','从第一波重守本关？|Restart from wave 1?|第1波からやり直す？|첫 공세부터 다시 도전할까요?|Repartir de la première vague ?|Wieder bei Welle 1 starten?|¿Reiniciar desde la primera oleada?|Recomeçar da primeira onda?');
row('switchAsk','离开当前战斗？|Leave this battle?|今の戦いを離れる？|현재 전투에서 나갈까요?|Quitter ce combat ?|Diese Schlacht verlassen?|¿Salir de esta batalla?|Sair desta batalha?');
row('speed','切换倍速|Change speed|速度変更|속도 변경|Vitesse|Tempo wechseln|Velocidad|Velocidade');
row('go','迎战|Start wave|迎撃|전투 시작|Combattre|Welle starten|Combatir|Lutar');
row('pause','暂停|Pause|一時停止|일시 정지|Pause|Pause|Pausa|Pausar');
row('paused','已暂停 · 可布防|Paused · Build freely|停止中・配置可|정지 중 · 배치 가능|Pause · Déploiement libre|Pause · Bauen möglich|Pausa · Puedes construir|Pausa · Pode construir');
row('resume','继续|Resume|再開|계속|Reprendre|Weiter|Continuar|Continuar');
row('move','驰援|Rally|援軍|지원|Renfort|Hilfe|Refuerzo|Reforço');
row('cast','天雷|Thunder|雷撃|낙뢰|Foudre|Blitz|Rayo|Raio');
row('wave','第 {n} 波|Wave {n}|第{n}波|제{n}파|Vague {n}|Welle {n}|Ola {n}|Onda {n}');
row('scout','敌情|Scouting report|敵情|정찰 보고|Éclaireurs|Erkundung|Exploración|Inimigos');
row('campaign','山海战役|Campaign|戦役|전역|Campagne|Feldzug|Campaña|Campanha');
row('elite','鏖战|Veteran|激戦|격전|Vétéran|Veteran|Veterano|Veterano');
row('normal','征途|Normal|通常|일반|Normal|Normal|Normal|Normal');
row('won','雄关无恙|Pass secured|守り抜いた|방어 성공|Col défendu|Pass gesichert|Paso a salvo|Passagem segura');
row('complete','山海太平|The realm is safe|山海に平和が戻った|산해의 평화|La paix est revenue|Frieden im Reich|El reino está a salvo|O reino está salvo');
row('lost','山门失守|Gate breached|門が破られた|성문 함락|Porte brisée|Tor gefallen|Puerta caída|Portão destruído');
row('next','下一关|Next pass|次の峠|다음 관문|Col suivant|Nächster Pass|Siguiente|Próxima');
row('kills','镇妖|Defeated|討伐|처치|Vaincus|Besiegt|Derrotados|Derrotados');
row('save','自动续存|Autosave|自動保存|자동 저장|Sauvegarde auto|Autospeichern|Guardado auto.|Salvo automático');
row('noSave','本次游玩有效|Session only|今回のみ|이번에만 저장|Session en cours|Nur diese Sitzung|Solo esta sesión|Só nesta sessão');
row('locked','先守住前一关|Clear the previous pass first|前の峠を守ろう|이전 관문을 지키세요|Défendez le col précédent|Halte den vorigen Pass|Supera el paso anterior|Vença o passo anterior');
row('stars','山门剩 10 / 7 / 1 点，分别得 3 / 2 / 1 星。过关可挑战鏖战。|Keep 10 / 7 / 1 health for 3 / 2 / 1 stars. Win to unlock Veteran.|残り耐久10 / 7 / 1で星3 / 2 / 1。勝利で激戦が開放。|내구도 10 / 7 / 1에 별 3 / 2 / 1개. 승리하면 격전이 열립니다.|Gardez 10 / 7 / 1 points pour 3 / 2 / 1 étoiles. Gagnez pour le mode Vétéran.|10 / 7 / 1 Torpunkte geben 3 / 2 / 1 Sterne. Siege schalten Veteran frei.|Conserva 10 / 7 / 1 puntos para ganar 3 / 2 / 1 estrellas. Gana para desbloquear Veterano.|Mantenha 10 / 7 / 1 pontos para ganhar 3 / 2 / 1 estrelas. Vença para liberar Veterano.');
row('hardHint','鏖战中妖怪更快，生命提高 22%。|Veteran spirits move faster and have 22% more health.|激戦では妖が速く、体力が22%増える。|격전에서는 적이 빠르고 체력이 22% 높습니다.|En mode Vétéran, les esprits sont plus rapides et ont 22 % de vie en plus.|Im Veteranenmodus sind Geister schneller und haben 22 % mehr Leben.|En Veterano los espíritus corren más y tienen un 22 % más de vida.|No Veterano, os espíritos são mais rápidos e têm 22% mais vida.');
[
'松风口|Pine Pass|松風峠|솔바람길|Col des pins|Kiefernpass|Los Pinos|Pinheiral',
'折柳渡|Willow Ford|柳の渡し|버들나루|Les Saules|Weidenfurt|Los Sauces|Salgueiros',
'鹤影谷|Crane Vale|鶴影谷|학의 계곡|Val des grues|Kranichtal|Las Grullas|Vale das Aves',
'灵芝坳|Spore Hollow|霊芝の窪|영지 골짜기|Les Spores|Sporengrund|Las Esporas|Esporos',
'三岔岭|Three Forks|三叉嶺|세 갈래 고개|Trois Sentiers|Dreiwege|Tres Sendas|Três Trilhas',
'锁雾崖|Mist Crag|霧の崖|안개 절벽|Falaise grise|Nebelfels|La Bruma|Névoa',
'伏龙道|Dragon Road|伏龍道|용의 길|Voie du dragon|Drachenweg|El Dragón|O Dragão',
'回澜峡|Tide Gorge|潮の峡谷|물결 협곡|Les Marées|Gezeitenkluft|Las Mareas|Marés',
'断月关|Moon Gate|月の関|달의 관문|Porte lunaire|Mondtor|La Luna|Lua',
'镇海门|Sea Gate|鎮海門|해문|Porte marine|Seetor|El Mar|Mar'
].forEach((s,i)=>row('map'+i,s));
row('intro','点上路 ＋ 派盾兵，下路 ＋ 派剑客，让弓楼照应两路。|Tap + above for a Guard and + below for a Blade. The bow covers both.|上の＋に盾兵、下の＋に剣士。矢倉で両方を援護。|위쪽 ＋에 방패병, 아래 ＋에 검객을 두세요. 망루가 둘 다 돕습니다.|Placez la Garde sur le + du haut et la Lame en bas. L’arc couvre les deux.|Oben auf + eine Wache setzen, unten eine Klinge. Der Bogen deckt beide.|Pon Guardia en el + de arriba y Espada abajo. El arco cubre ambas rutas.|Ponha Guarda no + de cima e Espada embaixo. O arco cobre os dois.');
row('build','点 ＋ 选址布防，点已建单位升级。|Tap + to build or a unit to upgrade.|＋で配置、部隊を押して強化。|＋로 배치하고 부대를 눌러 강화하세요.|Touchez + pour bâtir ou une unité pour l’améliorer.|Tippe auf + zum Bauen oder auf Einheiten zum Verbessern.|Toca + para construir o una unidad para mejorarla.|Toque em + para construir ou na unidade para melhorar.');
row('place','选择下方兵种，立即布防。|Pick a unit below to deploy it here.|下から部隊を選んで配置。|아래에서 부대를 골라 배치하세요.|Choisissez une unité à placer ici.|Wähle unten eine Einheit für diesen Platz.|Elige una unidad para colocarla aquí.|Escolha uma unidade para este local.');
row('ready','布阵就绪，点「迎战」开战。|Ready. Start the wave!|準備完了。「迎撃」を押そう。|배치 완료. 전투를 시작하세요.|Tout est prêt. Lancez la vague !|Bereit. Starte die Welle!|Todo listo. ¡A combatir!|Tudo pronto. Comece a onda!');
row('active','点「驰援」再点道路，让阿岚迎击漏网妖怪。|Tap Rally, then a trail. Lan can catch stragglers.|援軍を押し、道を選ぶとランが迎撃。|지원 후 길을 누르면 란이 막아 줍니다.|Touchez Renfort puis un chemin pour y envoyer Lan.|Mit Hilfe und einem Tipp auf den Weg schickst du Lan los.|Toca Refuerzo y un camino para enviar a Lan.|Toque em Reforço e no caminho para enviar Lan.');
row('clear','守住了！补给 +48，点单位选升级分支。|Wave clear! +48 coins. Tap a unit to specialize.|防衛成功！銭＋48。部隊を押して強化を選択。|방어 성공! 동전 +48. 부대를 눌러 강화하세요.|Vague repoussée ! +48 pièces. Touchez une unité pour la spécialiser.|Welle geschafft! +48 Münzen. Tippe für einen Ausbau auf eine Einheit.|¡Ola superada! +48 monedas. Toca una unidad para mejorarla.|Onda vencida! +48 moedas. Toque na unidade para melhorar.');
row('poor','铜钱不足|Not enough coins|銭が足りない|동전 부족|Pièces insuffisantes|Zu wenig Münzen|Faltan monedas|Faltam moedas');
row('road','点道路派阿岚驰援。战中落地可震晕群妖。|Tap a trail. Lan lands with a stunning strike in combat.|道を押してランを派遣。戦闘中は着地で気絶。|길을 누르세요. 전투 중 착지하면 적이 기절합니다.|Touchez un chemin. En combat, Lan étourdit les ennemis en arrivant.|Weg antippen. Im Kampf betäubt Lan bei der Landung Gegner.|Toca un camino. En combate, Lan aturde a los enemigos al caer.|Toque numa rota. Em combate, Lan atordoa os inimigos ao pousar.');
row('thunder','点妖群落雷，范围重创并驱散全图迷雾。|Tap a group to strike and clear all fog.|群れを押すと雷で攻撃し、全ての霧が晴れる。|적을 눌러 낙뢰로 공격하고 안개를 모두 걷으세요.|Touchez un groupe pour le frapper et dissiper la brume.|Triff eine Gruppe per Fingertipp und vertreibe den Nebel.|Toca un grupo para golpearlo y disipar la niebla.|Toque em um grupo para atingir a área e dissipar a névoa.');
row('repost','移防|Post|移動|이동|Déplacer|Posten|Mover|Mover');
row('rally','点圈内道路，调整盾兵拦截点。|Tap a trail inside the ring to move the guard.|円内の道を押して盾兵を移動。|원 안의 길을 눌러 방패병을 옮기세요.|Touchez une route dans le cercle pour déplacer la garde.|Tippe auf den Weg im Kreis, um die Wache zu versetzen.|Toca un camino dentro del círculo para mover la guardia.|Toque na rota dentro do círculo para mover a guarda.');
row('mist','雾起！弓楼射程缩短，天雷可驱雾。|Fog cuts bow range. Thunder clears it.|霧で矢倉の射程低下。雷撃で解除。|안개로 사거리가 줄어요. 낙뢰로 걷어 내세요.|La brume réduit la portée des arcs. La foudre la dissipe.|Nebel verkürzt die Bogenreichweite. Blitz hilft.|La niebla reduce el alcance del arco. Usa Rayo.|A névoa encurta o alcance. Use Raio.');
row('change','妖王将换道，红圈是落点！|The king will jump to the red ring!|妖王が赤い円へ移る！|요괴 왕이 빨간 원으로 이동합니다!|Le roi va sauter dans le cercle rouge !|Der König springt zum roten Kreis!|¡El rey saltará al círculo rojo!|O rei vai saltar para o círculo vermelho!');
row('sell','撤回|Sell|撤去|철수|Vendre|Verkauf|Vender|Vender');
row('max','已满级|Max level|最高段階|최고 등급|Niveau max.|Maximalstufe|Nivel máximo|Nível máximo');
row('goal','守完所有波次，山门仍有耐久即胜。点敌情栏查看各路妖怪。|Keep the gate standing through all waves. Tap the wave bar to scout each trail.|全ての波から門を守れば勝利。波の欄で各道の敵を確認。|모든 공세에서 성문을 지키세요. 공세 표시를 누르면 길마다 적을 확인합니다.|Tenez jusqu’à la dernière vague. Touchez la barre des vagues pour inspecter chaque piste.|Halte das Tor bis zur letzten Welle. Tippe auf die Wellenanzeige, um die Wege zu erkunden.|Defiende la puerta hasta la última ola. Toca la barra de olas para ver cada ruta.|Proteja o portão até a última onda. Toque na barra de ondas para ver cada rota.');
row('rules','盾兵力竭后短暂休整。被拦的妖怪受箭伤 +75% 且无视护甲。战中可暂停布阵，撤回返还 75%。|Guards rest when exhausted. Arrows ignore armor and deal +75% to blocked targets. Pause to build. Selling refunds 75%.|盾兵は疲れると一時休む。足止め中の敵に矢は防御無視で威力＋75%。停止中も配置可。撤去で75%返金。|방패병은 지치면 쉽니다. 막힌 적에게 화살은 방어를 무시하고 피해 +75%. 정지 중 배치 가능. 철수 시 75% 환급.|Les gardes épuisés se reposent. Sur une cible bloquée, les flèches ignorent l’armure et font +75 %. Construisez en pause. Revente à 75 %.|Erschöpfte Wachen ruhen sich aus. Pfeile ignorieren bei blockierten Gegnern Rüstung und treffen 75 % härter. Bauen geht in der Pause. Verkauf bringt 75 %.|Los guardias agotados descansan. Las flechas ignoran la armadura de enemigos bloqueados y causan un 75 % más de daño. Construye en pausa. Recuperas el 75 % al vender.|Guardas cansados descansam. Flechas ignoram a armadura dos bloqueados e causam +75% de dano. Construa na pausa. Venda por 75%.');
row('keys','空格迎战或暂停，1–4 选兵，Q / E 驰援和天雷，Esc 取消。|Space starts or pauses. 1–4 select units. Q / E for Rally and Thunder. Esc cancels.|スペースで開始・停止、1–4で選択、Q / Eで援軍・雷撃、Escで取消。|스페이스 시작 및 정지, 1–4 선택, Q / E 지원 및 낙뢰, Esc 취소.|Espace pour lancer ou suspendre. 1–4 pour les unités, Q / E pour les pouvoirs, Échap pour annuler.|Leertaste startet oder pausiert. 1–4 wählen Einheiten, Q / E die Kräfte. Esc bricht ab.|Espacio inicia o pausa. 1–4 eligen unidades, Q / E poderes. Esc cancela.|Espaço inicia ou pausa. 1–4 escolhem unidades, Q / E poderes. Esc cancela.');
[
['弓楼|Bow|矢倉|망루|Arc|Bogen|Arco|Arco','远射对空，优先射石甲妖。|Ranged anti-air. Targets stone beasts first.|遠射と対空。岩の妖を優先。|원거리 대공. 돌 요괴 우선.|Tir antiaérien. Vise les géants de pierre en premier.|Fernkampf und Flugabwehr. Zielt zuerst auf Steinriesen.|Ataca al aire. Prioriza bestias de piedra.|Ataca pelo ar. Prioriza feras de pedra.',
'连珠|Volley|連射|연사|Salve|Salve|Ráfaga|Rajada','快速连射|Rapid fire|連射速度上昇|빠른 연사|Tir rapide|Schnellfeuer|Disparo veloz|Tiro rápido',
'穿云|Skypiercer|貫雲|관통|Percée|Durchschlag|Perforar|Perfuração','穿甲穿雾|Ignores armor & fog|霧と防御を無視|장갑과 안개 무시|Ignore brume et armure|Ignoriert Nebel & Panzer|Ignora niebla y coraza|Ignora névoa e defesa'],
['盾兵营|Guard|盾兵|방패병|Garde|Wache|Guardia|Guarda','驻路拦 3 只，点营地可移防。|Stops 3. Tap the camp to change posts.|3体を止める。陣地で移動可。|3마리 저지. 진지를 눌러 이동.|Bloque 3 ennemis. Touchez le camp pour déplacer la garde.|Stoppt 3 Gegner. Lager antippen, um den Posten zu ändern.|Frena a 3. Toca el puesto para mover la guardia.|Detém 3. Toque no posto para mover a guarda.',
'铁壁|Bastion|鉄壁|철벽|Rempart|Bollwerk|Baluarte|Muralha','多拦快恢复|Block more, rest less|足止め増・休み短縮|저지 증가, 빠른 회복|Bloque plus, repos bref|Mehr Block, kurze Rast|Frena más, reposa menos|Detém mais, descansa menos',
'反戈|Riposte|反撃|반격|Riposte|Konter|Réplica|Revide','强化反击|Stronger counters|反撃強化|반격 강화|Riposte accrue|Starker Konter|Contraataque fuerte|Revide forte'],
['剑客|Blade|剣士|검객|Lame|Klinge|Espada|Espada','近战横斩，清剿地面妖群。|Sweeps groups at close range on land.|近くの地上の敵を一掃。|근접 범위 공격. 지상 전용.|Frappe en groupe au sol à courte portée.|Trifft nahe Gruppen am Boden.|Barre grupos cercanos en tierra.|Atinge grupos próximos no chão.',
'回风|Whirl|旋風|선풍|Tornade|Wirbel|Tornado|Tornado','大范围横斩|Wider sweep|広範囲斬撃|광역 베기|Large zone|Weite Hiebe|Barrido amplio|Corte amplo',
'断岳|Duel|断岳|결투|Duel|Duell|Duelo|Duelo','单体破甲斩杀|Single, pierce & finish|単体貫通・とどめ|단일 관통 처형|Perce et achève une cible|Ein Ziel, durchbohrt|Perfora y remata a uno|Perfura e finaliza um'],
['方士坛|Sage|方士|도사|Sage|Weiser|Sabio|Sábio','范围法术，破甲减速兼对空。|Area magic slows, ignores armor and hits air.|範囲術で防御無視・減速・対空。|범위 둔화, 장갑 무시, 대공.|Zone, lenteur et antiaérien. Ignore l’armure.|Flächenzauber verlangsamt, ignoriert Rüstung und trifft Flieger.|Magia en área. Ralentiza, ignora armadura y alcanza aves.|Magia em área. Desacelera, ignora defesa e atinge aves.',
'流火|Blaze|流火|불길|Brasier|Glut|Llama|Chama','烈火强攻|Heavy fire damage|炎の大ダメージ|화염 피해 증가|Feu puissant|Feuerschaden|Fuego intenso|Fogo forte',
'凝霜|Ice|霜結|서리|Givre|Frost|Hielo|Gelo','强力减速|Deep slow|大幅減速|강한 둔화|Fort ralenti|Stark verlangsamt|Freno intenso|Lentidão forte']
].forEach((rows,i)=>rows.forEach((s,j)=>row(['unit','info','a','aa','b','bb'][j]+i,s)));
const entries={
 f:['赤角狸|Ember fox|赤角狐|불뿔여우|Renard ardent|Glutfuchs|Zorro ígneo|Raposa de fogo','成群奔袭，怕剑客横斩。|Swarm. Use sweeping blades.|群れに剣士の斬撃が有効。|무리는 검객으로 상대하세요.|En groupe. Utilisez la lame.|Kommt in Gruppen. Nutze Klingen.|En grupo. Usa espadas.|Em grupo. Use espadas.'],
 s:['石甲妖|Stone beast|岩鎧|돌 요괴|Géant de pierre|Steinriese|Bestia de piedra|Fera de pedra','吸引箭火，物防 55%。用盾兵拦下。|Draws arrows. 55% armor. Block it.|矢を引きつける。防御55%。盾で止めよう。|화살 유인, 방어 55%. 막으세요.|Attire les flèches. 55 % d’armure. Bloquez-le.|Zieht Pfeile an. 55 % Rüstung. Blockieren!|Atrae flechas. 55 % de armadura. ¡Bloquea!|Atrai flechas. 55% de defesa. Bloqueie.'],
 r:['逐风兔|Gale hare|風兎|바람토끼|Lièvre du vent|Windhase|Liebre veloz|Lebre veloz','极速奔袭，注意漏网。|Fast runner. Guard the exit.|俊足。出口を守ろう。|매우 빠릅니다. 출구를 지키세요.|Très rapide. Gardez la sortie.|Sehr schnell. Sichere den Ausgang.|Veloz. Protege la salida.|Veloz. Proteja a saída.'],
 w:['云翎鹤|Cloud crane|雲鶴|구름학|Grue céleste|Wolkenkranich|Grulla celeste|Grou do céu','飞行绕过近战，用弓楼或方士坛。|Flies over melee. Use bows or sages.|近接無効。矢倉や方士を使おう。|근접 무시. 망루나 도사를 쓰세요.|Survole la mêlée. Utilisez arcs ou sages.|Fliegt über Nahkämpfer. Nutze Bögen oder Weise.|Vuela sobre la defensa. Usa arcos o sabios.|Voa sobre a defesa. Use arcos ou sábios.'],
 m:['翠芝灵|Jade cap|翠茸|비취버섯|Jadelet|Jadepilz|Hongo jade|Fungo jade','定期治疗附近同伴。|Heals nearby allies.|仲間を回復。|주변 아군을 치료합니다.|Soigne ses alliés proches.|Heilt nahe Verbündete.|Cura aliados cercanos.|Cura aliados próximos.'],
 b:['烈鬃豕|Flame boar|炎猪|불멧돼지|Sanglier ardent|Feuerkeiler|Jabalí de fuego|Javali de fogo','周期冲锋，迅速消耗盾兵体力。|Charges and exhausts guards.|突進で盾兵を疲れさせる。|돌진하며 방패병을 지치게 합니다.|Charge et épuise la garde.|Stürmt und erschöpft Wachen.|Embiste y agota guardias.|Avança e cansa a guarda.'],
 h:['雾铃|Mist bell|霧鈴|안개방울|Cloche de brume|Nebelglocke|Campana de niebla|Sino da névoa','召雾缩短弓楼射程，天雷驱散。|Fog shortens bow range. Clear it with Thunder.|霧で矢倉の射程低下。雷撃で解除。|안개로 사거리 감소. 낙뢰로 해제.|La brume gêne les arcs. Utilisez la foudre.|Nebel stört Bögen. Setze Blitz ein.|La niebla limita al arco. Usa Rayo.|A névoa limita o arco. Use Raio.'],
 k:['蜃龙王|Mist king|蜃龍王|신룡왕|Roi des brumes|Nebelkönig|Rey de la niebla|Rei da névoa','召雾并换道两次。红圈示警，闯关即败。|Casts fog and jumps twice. Watch red rings. A breach ends the run.|霧を呼び、赤い円に2回移る。突破されたら敗北。|안개와 두 번의 이동. 빨간 원을 보세요. 통과하면 패배.|Invoque la brume et saute deux fois. Surveillez les cercles rouges. Toute percée est fatale.|Ruft Nebel und springt zweimal. Rote Kreise beachten. Ein Durchbruch ist tödlich.|Invoca niebla y salta dos veces. Vigila los círculos rojos. Si pasa, pierdes.|Traz névoa e salta duas vezes. Veja os círculos vermelhos. Se passar, você perde.']
};
for(const [k,[name,note]] of Object.entries(entries)){row('mob'+k,name);row('note'+k,note);}
row('power','单次伤害|Damage per hit|一撃の威力|1회 피해|Dégâts par coup|Trefferschaden|Daño por golpe|Dano por golpe');
row('reach','射程|Reach|射程|사거리|Portée|Reichweite|Alcance|Alcance');
row('interval','间隔|Interval|間隔|간격|Intervalle|Intervall|Intervalo|Intervalo');
row('stamina','体力|Stamina|体力|체력|Endurance|Ausdauer|Energía|Energia');
row('block','拦截|Block|足止め|저지|Blocage|Blockade|Bloqueo|Bloqueio');
row('order','从左到右依次出发，圆点表示空拍。|Read left to right. Dots are gaps.|左から順に出現。点は間隔。|왼쪽부터 출발합니다. 점은 빈 박자입니다.|De gauche à droite. Les points marquent les pauses.|Von links nach rechts. Punkte sind Pausen.|Salen de izquierda a derecha. Los puntos indican pausas.|Saem da esquerda para a direita. Pontos indicam pausas.');
BooplandI18n.register('mountain-spirit-pass',dict);
})();
