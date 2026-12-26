(() => {
  'use strict';
  const rows = `
title|蛛丝守林夜|Silkwood Watch|クモの糸の夜番|거미줄 숲의 밤|Les tisseuses de nuit|Nachtwache im Spinnwald|Guardia de seda|Vigília de seda
nights|选关|Choose a night|夜を選ぶ|밤 선택|Choisir une nuit|Nacht wählen|Elige una noche|Escolha uma noite
guide|守林手册|Field guide|森の手引き|숲 지킴이 안내서|Guide de garde|Waldhandbuch|Guía del bosque|Guia da floresta
retry|本关重来|Restart night|夜をやり直す|이 밤 다시 시작|Rejouer la nuit|Nacht neu starten|Reiniciar noche|Reiniciar noite
again|重试本波|Retry wave|この波をやり直す|이번 웨이브 재도전|Rejouer la vague|Welle erneut spielen|Repetir oleada|Repetir onda
ask|要放弃当前布防和本关进度吗？|Discard this layout and start the night over?|配置を消して今夜を最初からやり直す？|배치와 진행 상황을 지우고 이 밤을 다시 시작할까요?|Effacer les fils et reprendre la nuit au début ?|Aufstellung verwerfen und die Nacht neu beginnen?|¿Borrar la defensa y empezar la noche de nuevo?|Descartar a defesa e recomeçar a noite?
close|关闭|Close|閉じる|닫기|Fermer|Schließen|Cerrar|Fechar
mute|关闭音效|Mute sounds|効果音オフ|소리 끄기|Couper le son|Ton aus|Silenciar|Silenciar
unmute|开启音效|Enable sounds|効果音オン|소리 켜기|Activer le son|Ton an|Activar sonido|Ativar som
speed|切换倍速|Change speed|速度変更|속도 변경|Vitesse|Tempo wechseln|Cambiar velocidad|Mudar velocidade
board|蛛网。左右方向键选蜘蛛，数字 1 到 5 移桩。|Web. Use left or right to select a spider and 1–5 to move its peg.|クモの巣。左右キーでクモを選び、1～5で杭を移動。|거미줄. 좌우 키로 거미를 고르고 1~5로 말뚝을 옮겨요.|Toile. Flèches gauche et droite pour choisir, 1 à 5 pour déplacer le piquet.|Netz. Links oder rechts wählt die Spinne, 1–5 versetzt den Pflock.|Red. Flechas para elegir araña y 1–5 para mover la estaca.|Teia. Setas para escolher a aranha e 1–5 para mover a estaca.
wave|第 {w}/{n} 波|Wave {w}/{n}|第 {w}/{n} 波|웨이브 {w}/{n}|Vague {w}/{n}|Welle {w}/{n}|Oleada {w}/{n}|Onda {w}/{n}
intel|来袭虫群|Incoming swarm|飛来する虫|다가오는 곤충|Insectes en approche|Anflug|Insectos en camino|Insetos a caminho
life|树洞生命|Hollow health|木のうろの体力|나무 체력|Vie de l’arbre|Baumleben|Vida del árbol|Vida da árvore
pulse|振网|Pulse|振動|진동|Vibrer|Impuls|Pulso|Pulso
go|迎战|Defend|迎撃|방어|Défendre|Abwehr|Defender|Defender
pause|暂停|Pause|一時停止|일시 정지|Pause|Pause|Pausa|Pausa
resume|继续|Resume|再開|계속|Reprendre|Weiter|Seguir|Voltar
won|树洞守住了！|Safe till dawn!|木のうろを守った！|나무를 지켰어요!|L’arbre est sauf !|Baum gerettet!|¡Árbol a salvo!|Árvore a salvo!
lost|灯火熄灭了|Lights out|灯りが消えた|불이 꺼졌어요|La lampe s’éteint|Licht erloschen|Se apagó la luz|A luz se apagou
next|下一夜|Next night|次の夜|다음 밤|Nuit suivante|Nächste Nacht|Noche siguiente|Próxima noite
finish|十二夜，天亮啦！|All twelve nights held!|十二夜の夜明け！|열두 밤을 지켰어요!|Douze nuits réussies !|Zwölf Nächte geschafft!|¡Doce noches a salvo!|Doze noites a salvo!
star1|守住树洞|Defend the hollow|木のうろを守る|나무 지키기|Protéger l’arbre|Baum beschützen|Protege el árbol|Proteja a árvore
star2|全程无损|Lose no hearts|無傷でクリア|피해 없이 완료|Ne perdre aucun cœur|Kein Herz verlieren|Sin perder vidas|Sem perder vidas
star3|每波都共用一桩|Share one peg in every wave|全ての波で杭を共有|모든 웨이브에서 말뚝 공유|Partager un piquet à chaque vague|Jede Welle mit nur einem Pflock|Una sola estaca en cada oleada|Uma só estaca em cada onda
stars|挑战星|Stars|星|별|Étoiles|Sterne|Estrellas|Estrelas
locked|先守住上一夜|Clear the previous night first|前の夜をクリアしよう|이전 밤을 먼저 지키세요|Termine la nuit précédente|Schaffe zuerst die vorige Nacht|Supera la noche anterior|Conclua a noite anterior
swap|切换丝种|Switch silk|糸を替える|실 바꾸기|Changer de soie|Faden wechseln|Cambiar hilo|Trocar fio
upgrade|加固，每次穿丝伤害 +1|Upgrade for +1 damage per crossing|強化で通過ごとにダメージ＋1|강화 시 교차 피해 +1|Renforcer pour +1 dégât par passage|Verstärken für +1 Schaden je Kreuzung|Mejora para +1 de daño por cruce|Melhore para +1 de dano por cruzamento
left|青豆|Mint|ミント|민트|Menthe|Minze|Menta|Menta
right|红栗|Russet|マロン|밤톨|Rousse|Rostrot|Castaña|Caju
s0|韧丝|Flex|強糸|질긴 실|Fibre|Fest|Firme|Firme
s1|露丝|Dew|露糸|이슬실|Rosée|Tau|Rocío|Orvalho
s2|刺丝|Thorn|棘糸|가시실|Épine|Dorn|Espina|Espinho
m|灯蛾|Moth|灯蛾|나방|Pyrale|Falter|Polilla|Mariposa
d|赤蜓|Dart|赤トンボ|잠자리|Libellule|Libelle|Libélula|Libélula
h|铁角虫|Rhino|カブトムシ|장수풍뎅이|Scarabée|Panzerkäfer|Escarabajo|Besouro
c|剪丝甲虫|Cutter|ハサミ虫|가위벌레|Coupe-fil|Schneider|Cortahílos|Cortador
q|月蛾女王|Moon queen|月蛾の女王|달나방 여왕|Reine de lune|Mondkönigin|Reina lunar|Rainha lunar
cut|断丝|Cut|切断|절단|Coupé|Gekappt|Corte|Corte
gust|振翅|Gust|羽風|돌풍|Rafale|Böe|Ráfaga|Rajada
leak|漏防|Breach|侵入|침입|Brèche|Durch|¡Pasó!|Passou!
far|丝不够长，选近一点的桩位。|Too far. Try a nearer peg.|糸が届きません。近い杭を選ぼう。|실이 짧아요. 더 가까운 곳을 골라요.|Fil trop court. Rapproche le piquet.|Zu weit. Wähle einen näheren Platz.|Hilo corto. Acerca la estaca.|Fio curto. Aproxime a estaca.
hits|穿丝|Hits|交点|교차|Contacts|Treffer|Cruces|Cruzes
safe|预计无损|No loss expected|無傷の見込み|피해 예상 없음|Aucune perte prévue|Kein Verlust erwartet|Sin bajas previstas|Sem perda prevista
risk|预计 −{n} ♥|Risk −{n} ♥|予測 −{n} ♥|예상 −{n} ♥|Risque −{n} ♥|Risiko −{n} ♥|Riesgo −{n} ♥|Risco −{n} ♥
caught|拦下 {n} 只|Caught {n}|{n}匹捕獲|{n}마리 포획|{n} captures|{n} gefangen|{n} atrapados|{n} capturados
one|共桩|Shared|杭共有|공유|En duo|Geteilt|Juntas|Juntas
two|双桩|Two pegs|杭2本|말뚝 둘|2 piquets|2 Pflöcke|2 estacas|2 estacas
first|拖蜘蛛到下方桩位，或点蜘蛛再点桩。金点越多越好！|Drag a spider to a peg, or tap both in turn. Aim for more gold dots!|クモを杭へドラッグか順にタップ。金の点を増やそう！|거미를 말뚝으로 끌거나 차례로 눌러 금색 점을 늘리세요!|Glisse une araignée vers un piquet ou touche les deux. Vise les points dorés !|Zieh eine Spinne zum Pflock oder tippe beide an. Sammle goldene Punkte!|Arrastra la araña a la estaca o toca ambas. ¡Busca más puntos dorados!|Arraste a aranha à estaca ou toque nas duas. Busque mais pontos dourados!
ready|每个金点都会伤虫。守住所有波次，别让虫群扑灭树灯。|Each gold dot hurts a bug. Keep the hollow lit through every wave.|金の点で虫を攻撃。最後の波まで灯りを守ろう。|금색 점이 곤충을 공격해요. 마지막까지 불을 지켜요.|Chaque point doré blesse les insectes. Garde la lampe allumée !|Jeder Goldpunkt schadet den Insekten. Schütze das Licht bis zum Ende.|Cada punto dorado daña a los insectos. Mantén la luz encendida.|Cada ponto dourado fere os insetos. Mantenha a luz acesa.
earn|本波守住了！点 ↑ 加固一根丝，每次穿丝多伤 1 点。|Wave cleared! Tap ↑ for +1 damage at each crossing on one strand.|撃退成功！↑ で糸を強化すると交点の威力が1上がる。|방어 성공! ↑로 실을 강화해 교차 피해를 1 늘려요.|Vague passée ! Touche ↑ pour ajouter 1 dégât par contact sur un fil.|Geschafft! Mit ↑ macht ein Faden pro Treffer 1 Schaden mehr.|¡A salvo! Pulsa ↑ para añadir 1 de daño por cruce a un hilo.|Onda vencida! Toque em ↑ para dar +1 de dano por cruzamento a um fio.
live|虫多时点振网，全场伤 3 并修复断丝。|Pulse when bugs gather. Hit all for 3 and mend both strands.|虫が集まったら振動！全体に3ダメージ＋糸の修復。|곤충이 몰리면 진동으로 모두에게 피해 3을 주고 실을 고쳐요.|Vibre quand ils se regroupent. 3 dégâts à tous et fils réparés.|Nutze den Impuls bei Gruppen. 3 Schaden für alle und Fäden repariert.|Pulsa cuando se agrupen. Daño de 3 a todos y repara los hilos.|Use o pulso em grupos. Causa 3 de dano a todos e repara os fios.
silks|点丝名换丝，点 ↑ 可重新分配加固。|Tap the silk to switch. Tap ↑ to reassign upgrades.|糸の名前で変更。↑ で強化を振り直せる。|실 이름을 눌러 바꾸고 ↑로 강화를 옮겨요.|Touche le fil pour le changer et ↑ pour redistribuer les bonus.|Tippe zum Wechseln auf den Faden. ↑ verteilt die Stärke neu.|Toca el hilo para cambiarlo y ↑ para reasignar mejoras.|Toque no fio para trocar e em ↑ para redistribuir melhorias.
paused|已暂停。点继续返回战斗。|Paused. Tap Resume to return.|一時停止中。再開で戻ろう。|일시 정지 중. 계속을 누르세요.|En pause. Touche Reprendre.|Pausiert. Tippe auf Weiter.|En pausa. Pulsa Seguir.|Em pausa. Toque em Voltar.
intro1|露丝让虫减速，下次穿丝额外伤 3。点丝名切换。|Dew slows bugs. The next hit gets +3. Tap the silk name to switch.|露糸で減速し、次の糸で＋3。糸名で切替。|이슬실로 느려지면 다음 교차 피해 +3. 실 이름으로 변경해요.|La rosée ralentit et ajoute 3 au coup suivant. Touche le nom pour changer.|Tau bremst und gibt dem nächsten Treffer +3. Tippe zum Wechseln auf den Namen.|Rocío frena y suma 3 al siguiente golpe. Toca el hilo para cambiarlo.|Orvalho reduz a velocidade e dá +3 no próximo golpe. Toque no fio para trocar.
intro2|刺丝伤 4，命中后歇 1.32 秒，适合对付落单的厚甲虫。|Thorn hits for 4, then rests 1.32 s. Best for isolated beetles.|棘糸は威力4、休み1.32秒。単独のカブトムシ向き。|가시실은 피해 4 후 1.32초 쉬어요. 홀로 오는 장수풍뎅이에 좋아요.|L’épine inflige 4 dégâts puis se repose 1,32 s. Vise les scarabées isolés.|Dorn macht 4 Schaden, dann 1,32 s Pause. Gut gegen einzelne Käfer.|Espina causa 4 de daño y descansa 1,32 s. Ideal contra escarabajos solos.|Espinho causa 4 de dano e descansa 1,32 s. Ótimo contra besouros isolados.
fork|两条虫路通向树洞，点波次查看来袭路线。|Two trails lead home. Tap the wave to scout each route.|道は二つ。波をタップして進路を確認。|길이 두 개예요. 웨이브를 눌러 경로를 확인해요.|Deux chemins. Touche la vague pour voir les trajets.|Zwei Wege. Tippe auf die Welle, um die Routen zu prüfen.|Hay dos caminos. Toca la oleada para ver sus rutas.|Dois caminhos. Toque na onda para ver as rotas.
cutter|甲虫剪断第一根露丝或刺丝。韧丝剪不断！|Cutters snip the first Dew or Thorn they touch. Flex resists!|ハサミ虫は最初の露糸か棘糸を切る。強糸で防ごう！|가위벌레는 첫 이슬실이나 가시실을 잘라요. 질긴 실은 안전해요!|Le coupe-fil tranche la première rosée ou épine. La fibre résiste !|Schneider kappen den ersten Tau- oder Dornfaden. Feste Fäden halten!|El cortahílos corta el primer Rocío o Espina. ¡Firme resiste!|O cortador corta o primeiro Orvalho ou Espinho. Firme resiste!
queen|女王半血时封网 1.7 秒，留好振网！漏过她会直接落败。|At half health the queen jams both strands for 1.7 s. Save a pulse! She costs 5 ♥.|女王は体力半分で両糸を1.7秒封じる。振動を残そう！侵入で−5 ♥。|여왕은 체력 절반에 양쪽 실을 1.7초 막아요. 진동을 아껴요! 통과 시 −5 ♥.|À mi-vie la reine bloque les fils 1,7 s. Garde une vibration ! Elle coûte 5 ♥.|Bei halbem Leben sperrt die Königin beide Fäden für 1,7 s. Impuls sparen! −5 ♥.|A media vida la reina bloquea los hilos 1,7 s. ¡Guarda un pulso! Cuesta 5 ♥.|Com meia vida a rainha bloqueia os fios por 1,7 s. Guarde um pulso! Custa 5 ♥.
manual|点蜘蛛再点下方桩位，或直接拖动蜘蛛、木桩。数字显示用丝量与上限。战时移桩需 0.48 秒，移动本身不伤虫。|Tap a spider then a peg, or drag either. Numbers show silk used and limit. Moving in battle takes 0.48 s and deals no damage.|クモと杭を順にタップ、またはドラッグ。数字は糸の使用量と上限。戦闘中の移動は0.48秒、移動自体は無傷。|거미와 말뚝을 차례로 누르거나 끌어요. 숫자는 실 사용량과 한도예요. 전투 중 이동은 0.48초가 걸리고 피해는 없어요.|Touche une araignée puis un piquet ou déplace-les en glissant. Les nombres indiquent la longueur et la limite. Déplacer en combat prend 0,48 s sans dégâts.|Tippe Spinne und Pflock an oder ziehe sie. Zahlen zeigen Länge und Limit. Versetzen im Kampf dauert 0,48 s und macht keinen Schaden.|Toca la araña y la estaca o arrástralas. Los números son longitud y límite. Mover en combate tarda 0,48 s y no daña.|Toque na aranha e na estaca ou arraste. Os números mostram comprimento e limite. Mover na batalha leva 0,48 s e não causa dano.
rules|每次穿丝都触发攻击。预计损失按不振网、不移桩计算。每波后获得一次加固，每根最多两次。全程共桩可得一星，波间可换桩。|Each crossing attacks. The forecast assumes no pulses or moves. Earn one upgrade per wave, up to two per strand. Share a peg for a star. You can switch pegs between waves.|交点ごとに攻撃。予測は振動・移動なし。波ごとに1回、各糸2回まで強化。全波で杭を共有すれば星。波の間は変更可。|교차할 때마다 공격해요. 예측은 진동과 이동을 제외해요. 매 웨이브 후 실당 최대 2회까지 한 번 강화해요. 매번 말뚝을 공유하면 별을 받아요. 준비 중엔 이동 가능해요.|Attaque à chaque croisement. Prévision sans vibration ni déplacement. Un bonus par vague, deux par fil au maximum. Partage un piquet pour une étoile. Change entre les vagues.|Jede Kreuzung trifft. Vorhersage ohne Impuls oder Versetzen. Eine Verstärkung je Welle, zwei pro Faden. Teilt einen Pflock für einen Stern. Wechsel zwischen Wellen erlaubt.|Cada cruce ataca. Previsión sin pulsos ni movimientos. Una mejora por oleada, dos por hilo como máximo. Comparte estaca para ganar una estrella. Puedes cambiar entre oleadas.|Cada cruzamento ataca. Previsão sem pulso nem movimento. Uma melhoria por onda, até duas por fio. Use uma estaca em comum para ganhar uma estrela. Pode trocar entre ondas.
tech|韧丝伤 2，防剪。露丝伤 1，减速 52% 持续 2.6 秒，期间下次穿丝 +3。刺丝伤 4，冷却 1.32 秒。振网每 4.5 秒可用。|Flex deals 2 and resists cuts. Dew deals 1 and slows by 52% for 2.6 s. The next crossing during that time deals +3. Thorn deals 4 every 1.32 s. Pulse recharges in 4.5 s.|強糸は威力2で切断無効。露糸は威力1、2.6秒間52%減速し次の交点＋3。棘糸は威力4で1.32秒休む。振動は4.5秒ごと。|질긴 실은 피해 2와 절단 면역. 이슬실은 피해 1, 2.6초간 52% 감속 중 다음 교차 피해 +3. 가시실은 1.32초마다 피해 4. 진동은 4.5초마다 사용 가능해요.|Fibre inflige 2 et résiste aux coupes. Rosée inflige 1 et ralentit de 52 % pendant 2,6 s, avec +3 au prochain contact dans ce délai. Épine inflige 4 toutes les 1,32 s. Vibration toutes les 4,5 s.|Fest macht 2 und hält Schnitten stand. Tau macht 1 und bremst 2,6 s um 52 %. Nächster Treffer in dieser Zeit +3. Dorn macht 4 alle 1,32 s. Impuls alle 4,5 s.|Firme causa 2 y resiste cortes. Rocío causa 1 y frena un 52 % por 2,6 s. Siguiente cruce en ese tiempo +3. Espina causa 4 cada 1,32 s. Pulso cada 4,5 s.|Firme causa 2 e resiste a cortes. Orvalho causa 1 e reduz a velocidade em 52% por 2,6 s. Próximo cruzamento nesse tempo +3. Espinho causa 4 a cada 1,32 s. Pulso a cada 4,5 s.
bugs|赤蜓最快。铁角虫漏过扣 2 ♥，普通虫扣 1 ♥。断丝 3.2 秒后自愈。|Darts are fastest. Rhinos cost 2 ♥ and small bugs 1 ♥. Cut strands mend in 3.2 s.|赤トンボは最速。カブトムシは−2 ♥、小虫は−1 ♥。切れた糸は3.2秒で戻る。|잠자리가 가장 빨라요. 장수풍뎅이는 −2 ♥, 작은 벌레는 −1 ♥. 끊긴 실은 3.2초 뒤 회복돼요.|Les libellules sont rapides. Scarabée −2 ♥, petits insectes −1 ♥. Les fils se réparent en 3,2 s.|Libellen sind am schnellsten. Panzerkäfer kosten 2 ♥, kleine Insekten 1 ♥. Reparatur in 3,2 s.|Las libélulas son las más rápidas. Escarabajos −2 ♥, pequeños −1 ♥. Reparación en 3,2 s.|Libélulas são as mais rápidas. Besouros custam 2 ♥ e pequenos insetos 1 ♥. Reparo em 3,2 s.
keys|空格迎战或暂停，F 振网。|Space to start or pause, F to pulse.|スペースで迎撃・一時停止、F で振動。|스페이스로 시작 또는 정지, F로 진동.|Espace pour jouer ou mettre en pause, F pour vibrer.|Leertaste startet oder pausiert, F für Impuls.|Espacio inicia o pausa, F activa el pulso.|Espaço inicia ou pausa, F ativa o pulso.
n0|初月弯|Moonbend|三日月の道|초승달길|Croissant|Mondbogen|Curva lunar|Curva lunar
n1|露珠谷|Dewdrop Vale|露の谷|이슬 골짜기|Val de rosée|Tautal|Valle de rocío|Vale do orvalho
n2|刺藤坡|Briar Hill|いばらの丘|가시 언덕|Les ronces|Dornenhang|Zarzas|Espinhal
n3|双溪口|Twin Brooks|二つの沢|두 개울|Deux rus|Zweibach|Dos arroyos|Dois riachos
n4|剪叶径|Snip Lane|葉切りの道|가윗길|La coupe|Schnittweg|Sendero corto|Trilha cortada
n5|月蛾岭|Moth Ridge|蛾の尾根|나방 고개|Crête de lune|Falterkamm|Cima lunar|Serra lunar
n6|隐岔道|Hidden Fork|隠れ道|숨은 갈림길|La fourche|Weggabel|Bifurcación|Bifurcação
n7|回音涧|Echo Glen|こだまの谷|메아리 골|Échos|Echogrund|Eco del valle|Vale do eco
n8|短丝峡|Narrow Gap|狭い峡谷|좁은 협곡|Le défilé|Engpass|Desfiladero|Desfiladeiro
n9|结环林|Loopwood|輪の森|고리 숲|Les boucles|Ringwald|El lazo|O laço
n10|风铃渡|Chime Ford|風鈴の渡し|바람 나루|Carillons|Windspiel|Campanas|Sinos
n11|黎明前|Before Dawn|夜明け前|동트기 전|Avant l’aube|Vor Tag|Antes del alba|Madrugada
`.trim().split('\n');
  const books={};
  for(const [index,code] of ['zh-CN','en','ja','ko','fr','de','es','pt-BR'].entries()){
    books[code]={};
    for(const row of rows){
      const [key,...copy]=row.trim().split('|');
      books[code][key]=copy[index];
    }
  }
  BooplandI18n.register('silkwood',books);
})();
