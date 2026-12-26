(() => {
  'use strict';
  const langs=['zh-CN','en','ja','ko','fr','de','es','pt-BR'];
  const dict=Object.fromEntries(langs.map(key=>[key,{}]));
  // Each row is one complete message in the site's language order.
  const rows=`
title|机械修复所|Tiny Repair Shop|小さな機械修理店|작은 기계 수리점|Le petit atelier|Kleine Werkstatt|Taller en miniatura|Oficina em miniatura
duck|发条小鸭|Wind-up Duck|ぜんまいアヒル|태엽 오리|Canard à ressort|Aufziehente|Pato de cuerda|Pato de corda
watch|星辰怀表|Starlight Watch|星の懐中時計|별빛 회중시계|Montre étoilée|Sternenuhr|Reloj estelar|Relógio estelar
train|松林小火车|Pine Express|森の汽車|솔숲 열차|Train des pins|Waldexpress|Tren del bosque|Trem da floresta
whale|喷水鲸|Spouting Whale|潮吹きクジラ|물 뿜는 고래|Baleine à jet|Spritzwal|Ballena de juguete|Baleia de corda
plane|红翼号|Redwing|赤い飛行機|빨간 비행기|Aile rouge|Roter Flieger|Ala Roja|Asa Vermelha
camera|旅行相机|Travel Camera|旅のカメラ|여행용 카메라|Appareil photo|Reisekamera|Cámara de viaje|Câmera de viagem
alarm|晨光闹钟|Sunrise Alarm|朝の目覚まし|아침 알람 시계|Réveil du matin|Morgenwecker|Despertador|Despertador
sub|泡泡潜艇|Bubble Sub|あわ潜水艇|방울 잠수함|Sous-marin|Mini-U-Boot|Submarino|Minissubmarino
car|薄荷小汽车|Mint Motorcar|ミントの車|민트 자동차|Auto menthe|Minzflitzer|Auto menta|Carro de menta
bot|招手机器人|Waving Robot|手ふりロボット|인사 로봇|Petit robot|Winkeroboter|Robot saludador|Robô simpático
duckF|拧了发条，轮子却不动。|Wound up, but the wheels won’t roll.|ねじを巻いても車輪が回らない。|태엽을 감아도 바퀴가 안 굴러가요.|Le ressort est remonté, mais les roues sont bloquées.|Trotz gespannter Feder stehen die Räder still.|Tiene cuerda, pero no gira ninguna rueda.|Mesmo dando corda, as rodas não giram.
watchF|指针停在了十一点。|The hands stopped at eleven.|針が11時で止まった。|바늘이 11시에 멈췄어요.|Les aiguilles se sont arrêtées à onze heures.|Die Zeiger stehen auf elf.|Las agujas se pararon a las once.|Os ponteiros pararam às onze.
trainF|连杆卡在半路了。|The connecting rod is stuck.|連結棒が動かない。|연결봉이 걸렸어요.|La bielle est coincée.|Die Kuppelstange klemmt.|La biela está atascada.|A biela travou.
whaleF|尾巴不摆，也不喷水了。|No tail flicks or water jets.|尾も動かず、潮も吹かない。|꼬리도 안 움직이고 물도 안 나와요.|La queue et le jet sont à l’arrêt.|Flosse und Fontäne stehen still.|Ni mueve la cola ni lanza agua.|Não mexe a cauda nem esguicha água.
planeF|螺旋桨转不起来。|The propeller won’t spin.|プロペラが回らない。|프로펠러가 돌지 않아요.|L’hélice ne tourne plus.|Der Propeller dreht sich nicht.|La hélice no gira.|A hélice não gira.
cameraF|按下快门，光圈没反应。|The aperture won’t open.|絞りが開かない。|조리개가 열리지 않아요.|Le diaphragme reste fermé.|Die Blende öffnet sich nicht.|El diafragma no se abre.|O diafragma não abre.
alarmF|铃锤卡住，闹钟不响。|The bell hammer is jammed.|ベルのハンマーが動かない。|종을 치는 추가 끼었어요.|Le marteau du réveil est bloqué.|Der Glockenhammer klemmt.|El martillo está atascado.|O martelo do alarme travou.
subF|尾桨停了，舵也不转。|The propeller and rudder are stuck.|スクリューも舵も動かない。|추진기와 키가 멈췄어요.|L’hélice et le gouvernail sont bloqués.|Schraube und Ruder klemmen.|La hélice y el timón se atascaron.|Hélice e leme travados.
carF|车轴打滑，车轮空转。|The drive axle slips.|車軸が空回りする。|구동축이 헛돌아요.|L’essieu patine.|Die Antriebsachse rutscht durch.|El eje motriz patina.|O eixo de tração está patinando.
botF|双臂垂着，没法打招呼。|Both arms are stuck at its sides.|両腕が下がったまま。|팔을 들어 인사할 수 없어요.|Les deux bras restent baissés.|Beide Arme hängen fest.|Los brazos no se levantan.|Os braços não se levantam.
book|修复图鉴|Repair journal|修理記録|수리 기록|Carnet de réparations|Reparaturbuch|Diario de reparaciones|Diário de reparos
help|修理手册|Repair guide|修理の手引き|수리 안내서|Guide de réparation|Anleitung|Guía de reparación|Guia de reparos
close|关闭|Close|閉じる|닫기|Fermer|Schließen|Cerrar|Fechar
mute|关闭音效|Mute|消音|소리 끄기|Couper le son|Ton aus|Silenciar|Silenciar
listen|开启音效|Enable sound|効果音をオン|소리 켜기|Activer le son|Ton an|Activar sonido|Ativar som
reset|重新维修|Start over|やり直す|다시 수리|Recommencer|Neu anfangen|Reiniciar|Recomeçar
confirm|重做这一件？图鉴里的最佳记录会保留。|Restart this repair? Your best record will stay in the journal.|この修理をやり直しますか？最高記録は残ります。|이 수리를 다시 할까요? 최고 기록은 남아요.|Recommencer cette réparation ? Le meilleur résultat sera conservé.|Diese Reparatur neu beginnen? Dein bester Eintrag bleibt erhalten.|¿Reiniciar esta reparación? Conservarás tu mejor marca.|Recomeçar este reparo? Seu melhor resultado será mantido.
cancel|取消|Cancel|キャンセル|취소|Annuler|Abbrechen|Cancelar|Cancelar
drag|拖动转动模型|Drag to rotate|ドラッグで回転|드래그로 회전|Glisser pour tourner|Zum Drehen ziehen|Arrastra para girar|Arraste para girar
center|视角复位|Reset view|視点を戻す|시점 초기화|Vue initiale|Ansicht zurücksetzen|Restablecer vista|Redefinir vista
zoom|查看机芯|Zoom in|内部を拡大|확대|Agrandir|Vergrößern|Ampliar|Ampliar
far|查看全貌|Zoom out|全体を見る|축소|Vue entière|Verkleinern|Alejar|Reduzir
hint|提示|Hint|ヒント|힌트|Indice|Tipp|Pista|Dica
loosen|拆螺丝|Remove screws|ねじを外す|나사 풀기|Dévisser|Schrauben lösen|Quitar tornillos|Soltar parafusos
loosenT|点外壳上圈出的螺丝，逐颗拧下。|Tap each circled screw on the cover.|ふたの丸で囲んだねじをタップ。|표시된 나사를 하나씩 누르세요.|Touchez chaque vis entourée sur le couvercle.|Tippe auf jede markierte Schraube.|Toca cada tornillo marcado en la tapa.|Toque em cada parafuso marcado na tampa.
lift|打开外壳|Lift cover|ふたを開く|덮개 열기|Ouvrir|Deckel ab|Abrir tapa|Abrir tampa
liftT|螺丝已收好，点玻璃窗提起外壳。|Screws stored. Tap the window to lift the cover.|ねじを保管したよ。ガラスをタップ。|나사를 보관했어요. 유리창을 누르세요.|Vis rangées. Touchez la vitre pour soulever le couvercle.|Schrauben verstaut. Tippe zum Öffnen aufs Glas.|Tornillos guardados. Toca el cristal para abrir.|Parafusos guardados. Toque no vidro para abrir.
clean|清理积尘|Brush off dust|ほこりを払う|먼지 털기|Dépoussiérer|Staub entfernen|Quitar el polvo|Tirar o pó
cleanT|点灰色尘团，或沿着尘团轻扫。|Tap or swipe over the grey dust clumps.|灰色のほこりをタップかスワイプ。|먼지 덩어리를 누르거나 쓸어 주세요.|Touchez ou balayez les amas de poussière.|Tippe oder wische über die Staubflocken.|Toca o desliza sobre las motas grises.|Toque ou deslize sobre os tufos de poeira.
remove|取下坏齿轮|Remove gears|歯車を外す|기어 빼기|Retirer les roues|Räder ausbauen|Quitar ruedas|Retirar rodas
removeT|点有裂纹的齿轮，保留完好的齿轮。|Tap the cracked gears. Leave the rest in place.|ひびの入った歯車だけタップ。|금이 간 톱니바퀴만 누르세요.|Touchez uniquement les roues dentées fissurées.|Tippe nur auf die gerissenen Zahnräder.|Toca solo las ruedas dentadas agrietadas.|Toque só nas engrenagens rachadas.
fit|配齿轮|Fit gears|歯車を選ぶ|기어 맞추기|Engrenages|Räder wählen|Engranajes|Engrenagens
fitT|上方数字是相邻两轮齿数之和。点下方备件装入圈中。|Each top number is the sum of two neighbors. Pick a gear below.|上の数が隣同士の歯数の和。下から選ぼう。|위 숫자는 양옆 톱니 수의 합이에요. 아래에서 고르세요.|En haut, la somme des dents voisines. Choisissez une roue en bas.|Oben steht die Summe zweier Nachbarn. Wähle unten ein Rad.|Arriba va la suma de dos vecinos. Elige una rueda abajo.|Acima, a soma de dois vizinhos. Escolha uma roda abaixo.
fitH|这根轴需要 {n} 齿。|Fit {n} teeth here.|ここは {n} 枚の歯。|여기에 이가 {n}개인 기어를 끼우세요.|Ici, il faut {n} dents.|Hier passen {n} Zähne.|Aquí van {n} dientes.|Aqui vão {n} dentes.
test|试转|Test|試運転|시험|Tester|Testen|Probar|Testar
gap|{a} + {b} ＜ {n}，有空隙。换大一号。|{a} + {b} < {n}. Gap! Try a larger gear.|{a} + {b} ＜ {n}。隙間あり。もっと大きく。|{a} + {b} ＜ {n}. 틈이 있어요. 더 큰 기어를 써 보세요.|{a} + {b} < {n}. Trop d’espace. Essayez plus grand.|{a} + {b} < {n}. Lücke! Nimm ein größeres Rad.|{a} + {b} < {n}. Hay un hueco. Prueba una mayor.|{a} + {b} < {n}. Há uma folga. Use uma maior.
jam|{a} + {b} ＞ {n}，齿轮相撞。换小一号。|{a} + {b} > {n}. Jam! Try a smaller gear.|{a} + {b} ＞ {n}。干渉あり。もっと小さく。|{a} + {b} ＞ {n}. 걸렸어요. 더 작은 기어를 써 보세요.|{a} + {b} > {n}. Ça coince. Essayez plus petit.|{a} + {b} > {n}. Blockiert! Nimm ein kleineres Rad.|{a} + {b} > {n}. Hay un atasco. Prueba una menor.|{a} + {b} > {n}. Travou! Use uma menor.
sync|校准指针|Align dials|針を合わせる|바늘 맞추기|Aligner|Ausrichten|Alinear|Alinhar
syncT|点一盘，它和左右邻盘顺时针转 90°。让箭头都朝上。|Tap a dial to turn it and its neighbors 90° clockwise. Aim all arrows up.|タップした針と両隣が右に90°回転。全部上向きに。|누른 바늘과 양옆이 시계 방향으로 90° 돌아요. 모두 위로 맞추세요.|Un cadran et ses voisins tournent de 90° à droite. Visez le haut.|Tippe, um die Scheibe und ihre Nachbarn 90° nach rechts zu drehen. Alle Pfeile nach oben!|Gira un dial y sus vecinos 90° a la derecha. Apunta hacia arriba.|Gire um disco e os vizinhos 90° à direita. Aponte todos para cima.
syncH|点圈出的校准盘 {n} 次。|Tap the marked dial × {n}.|印のついた針を {n} 回タップ。|표시된 바늘을 {n}회 누르세요.|Touchez le cadran marqué × {n}.|Markierte Scheibe {n}× antippen.|Toca el dial marcado × {n}.|Toque no disco marcado × {n}.
undo|撤销|Undo|戻す|실행 취소|Annuler|Zurück|Deshacer|Desfazer
restore|复位|Reset|リセット|초기화|Réinitialiser|Nullstellung|Restablecer|Restaurar
seal|装回外壳|Refit cover|ふたを戻す|덮개 닫기|Refermer|Deckel aufsetzen|Poner tapa|Fechar tampa
sealT|传动顺畅了！把透明外壳装回原位。|Smooth motion! Put the cover back on.|滑らかに回った！ふたを戻そう。|잘 돌아가요! 덮개를 다시 씌우세요.|Tout tourne ! Replacez le couvercle.|Alles läuft! Setze den Deckel auf.|¡Todo gira! Vuelve a colocar la tapa.|Tudo girando! Coloque a tampa de volta.
tighten|拧紧螺丝|Fasten screws|ねじを締める|나사 조이기|Revisser|Festschrauben|Atornillar|Apertar parafusos
tightenT|点每个空螺孔，把螺丝装回去。|Tap each empty hole to replace its screw.|空いた穴をタップしてねじを戻そう。|빈 구멍을 눌러 나사를 끼우세요.|Touchez chaque trou pour remettre sa vis.|Tippe auf jedes leere Schraubloch.|Toca cada hueco para poner el tornillo.|Toque em cada furo para recolocar o parafuso.
start|启动测试|Start motor|始動テスト|작동 시험|Démarrer|Starten|Arrancar|Ligar
startT|已装好。启动后检查整个传动系统。|All set. Start it up to check the whole mechanism.|組み立て完了。動きを確かめよう。|조립 완료! 작동을 확인해 보세요.|Tout est prêt. Vérifiez le mécanisme en marche.|Fertig montiert. Prüfe den gesamten Antrieb.|Todo listo. Comprueba cómo funciona.|Tudo pronto. Confira o mecanismo em ação.
done|修复完成|Repaired|修理完了|수리 완료|Réparé|Repariert|Reparado|Concluído
doneT|试转故障 {e} 次 · 提示 {h} 次|Failed tests {e} · Hints {h}|試運転失敗 {e} · ヒント {h}|시험 실패 {e} · 힌트 {h}|Essais ratés {e} · Indices {h}|Fehlversuche {e} · Tipps {h}|Fallos {e} · Pistas {h}|Falhas {e} · Dicas {h}
next|下一件|Next repair|次の修理|다음 수리|Suivant|Weiter|Siguiente|Próximo
all|十件全部修复！|All ten repaired!|全10件の修理完了！|10개 모두 수리 완료!|Les dix sont réparés !|Alle zehn repariert!|¡Los diez reparados!|Todos os dez reparados!
pause|暂停|Pause|一時停止|일시 정지|Pause|Pause|Pausa|Pausar
play|运转|Run|動かす|작동|Marche|Start|Activar|Iniciar
guide|点零件操作，拖动空处旋转。放大镜切换近景。点图鉴可换工单，进度各自保留。|Tap parts to work. Drag to rotate and use the magnifier for a close look. Switch jobs in the journal to resume any repair.|部品をタップ、余白をドラッグして回転。虫眼鏡で拡大。記録から他の修理に切り替えられます。|부품을 누르고 빈 곳을 끌어 회전하세요. 돋보기로 확대하고 기록에서 다른 수리를 이어 갈 수 있어요.|Touchez les pièces. Glissez pour pivoter et zoomez avec la loupe. Retrouvez chaque réparation dans le carnet.|Tippe Teile an und ziehe zum Drehen. Die Lupe zeigt Details. Im Buch kannst du jede Reparatur fortsetzen.|Toca las piezas, arrastra para girar y usa la lupa para acercar. Retoma cualquier trabajo desde el diario.|Toque nas peças e arraste para girar. Use a lupa para ampliar. Retome os reparos pelo diário.
example|例如，左边 12 齿，合计 28，右边就装 16 齿。点图中浅色位置可改装。|If the left gear has 12 teeth and the total is 28, fit 16 on the right. Tap pale slots to change gears.|左が12で合計28なら右は16。図の淡色の枠をタップして交換。|왼쪽이 12이고 합이 28이면 오른쪽은 16이에요. 밝은 칸을 눌러 교체하세요.|Pour 12 à gauche et 28 au total, mettez 16 à droite. Touchez les cases claires pour changer de roue.|Links 12, Summe 28, also rechts 16. Tippe auf helle Felder, um Räder zu wechseln.|Si hay 12 a la izquierda y la suma es 28, pon 16 a la derecha. Toca las casillas claras para cambiar las ruedas.|Se há 12 à esquerda e a soma é 28, coloque 16 à direita. Toque nas casas claras para trocar.
score|修好得一星。试转无误、不用提示，各加一星。|One star for a repair, one for a clean test and one for using no hints.|修理完了で星1つ。試運転成功とヒントなしでさらに1つずつ。|수리하면 별 하나, 시험 실패가 없거나 힌트를 안 쓰면 각각 하나씩 더 받아요.|Une étoile pour la réparation, une sans échec et une sans indice.|Ein Stern für die Reparatur, je einer ohne Fehlversuch und ohne Tipp.|Una estrella por reparar, otra por no fallar y otra por no usar pistas.|Uma estrela pelo reparo, outra por não errar e outra por não usar dicas.
session|仅本次有效|This session only|今回のみ保存|이번에만 저장|Session en cours|Nur diese Sitzung|Solo esta sesión|Só nesta sessão
`;
  for(const row of rows.trim().split('\n')){
    const [key,...v]=row.trim().split('|');
    langs.forEach((lang,i)=>dict[lang][key]=v[i]);
  }
  BooplandI18n.register('little-fix',dict);
})();
