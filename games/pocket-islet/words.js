(() => {
  'use strict';
  const langs=['zh-CN','en','ja','ko','fr','de','es','pt-BR'];
  const messages=Object.fromEntries(langs.map(k=>[k,{}]));
  const add=(keys,rows)=>rows.forEach((row,i)=>row.split('|').forEach((word,j)=>messages[langs[i]][keys[j]]=word));
  add('title home water wheat mill wood bloom'.split(' '),[
    '掌心造物岛|小屋|溪流|麦田|风车|松林|花树',
    'Pocket Islet|House|Stream|Wheat|Mill|Pines|Blossom',
    'てのひら浮島|家|小川|麦畑|風車|松林|桜',
    '손바닥 섬|집|시냇물|밀밭|풍차|솔숲|벚나무',
    'Île de poche|Maison|Eau|Blé|Moulin|Pins|Fleurs',
    'Tascheninsel|Haus|Bach|Weizen|Mühle|Kiefern|Blüten',
    'Isla de bolsillo|Casa|Arroyo|Trigo|Molino|Pinos|Flores',
    'Ilha de bolso|Casa|Riacho|Trigo|Moinho|Pinhos|Flores'
  ]);
  add('village farm falls wheel river canal forest orchard garden trail harvest meadow'.split(' '),[
    '村落|农场|瀑布|水车|河道|灌溉|密林|林苑|花园|林间路|粮仓|花海',
    'Village|Farm|Falls|Wheel|River|Canal|Forest|Orchard|Garden|Trail|Granary|Meadow',
    '村|農場|滝|水車|川|水路|森|庭園|花の庭|山道|穀倉|花畑',
    '마을|농장|폭포|물레방아|강|물길|숲|과수원|정원|오솔길|곡창|꽃밭',
    'Village|Ferme|Chute|Roue|Rivière|Canal|Forêt|Verger|Jardin|Sentier|Grenier|Prairie',
    'Dorf|Hof|Wasserfall|Wasserrad|Fluss|Kanal|Wald|Obsthain|Garten|Pfad|Speicher|Wiese',
    'Aldea|Granja|Cascada|Noria|Río|Canal|Bosque|Huerto|Jardín|Senda|Granero|Prado',
    'Vila|Fazenda|Cachoeira|Roda|Rio|Canal|Bosque|Pomar|Jardim|Trilha|Celeiro|Prado'
  ]);
  add(Array.from({length:12},(_,i)=>'l'+i),[
    '溪边人家|麦浪之丘|泉眼初开|水车湾|花木相依|丰收水道|庭院深深|层叠飞泉|双岸作坊|樱林小径|山涧回声|云顶乡居',
    'Brookside|Wheat Hill|First Spring|Wheel Bay|In Bloom|Rich Banks|Courtyards|Cascades|Two Banks|Petal Path|Echo Falls|Cloud Vale',
    '小川の里|麦の丘|湧き水|水車の湾|花と緑|実りの水路|中庭|段々滝|両岸の工房|桜の道|滝のこだま|雲の里',
    '냇가 마을|밀 언덕|첫 샘물|물레방아 만|꽃과 숲|풍년 수로|안뜰|계단 폭포|강변 공방|꽃길|산울림|구름 마을',
    'Au ruisseau|Colline dorée|La source|Les roues|En fleurs|Rive fertile|Les cours|Cascades|Deux rives|Allée rose|Échos|Au sommet',
    'Am Bach|Weizenberg|Die Quelle|Mühlbucht|Blütezeit|Erntezeit|Innenhöfe|Kaskaden|Zwei Ufer|Blütenweg|Bergbach|Wolkental',
    'La ribera|Colina dorada|Manantial|Las norias|En flor|Río fértil|Los patios|Cascadas|Dos orillas|Senda rosa|Ecos|En la cima',
    'Ribeirinha|Colina dourada|Nascente|As rodas|Em flor|Rio fértil|Quintais|Cascatas|Duas margens|Via florida|Ecos|Nas nuvens'
  ]);
  const rows={
    spade:'铲除|Lift|取り除く|제거|Retirer|Abtragen|Quitar|Remover',
    dig:'点地块移除顶层。整座岛要保持相连。|Tap a tile to lift its top layer. Keep the island connected.|地形をタップして最上段を取り除きます。島はつながったままに。|칸을 눌러 맨 위층을 제거하세요. 섬이 이어져야 합니다.|Touchez une tuile pour retirer le dessus. Gardez l’île en un seul morceau.|Tippe zum Abtragen auf ein Feld. Die Insel muss zusammenhängend bleiben.|Toca una pieza para quitar la capa superior. Mantén la isla unida.|Toque em uma peça para retirar a camada superior. Mantenha a ilha unida.',
    solid:'请保留至少一格，让岛屿连在一起|Keep at least one tile and a connected island.|1マス以上を残し、島が分かれないようにしよう。|한 칸 이상 남기고 섬을 이어 주세요.|Gardez au moins une tuile et une île d’un seul tenant.|Lass mindestens ein Feld und teile die Insel nicht.|Deja al menos una pieza y mantén la isla unida.|Deixe ao menos uma peça e mantenha a ilha unida.',
    album:'藏岛册|Album|島アルバム|섬 앨범|Album|Album|Álbum|Álbum',
    guide:'组合图鉴|Guide|図鑑|도감|Guide|Handbuch|Guía|Guia',
    levels:'选择岛屿|Choose an island|島を選ぶ|섬 선택|Choisir une île|Insel wählen|Elegir isla|Escolher ilha',
    board:'旋转浮岛，点格预览|Rotate the island and tap a tile to preview|島を回転し、マスをタップして確認|섬을 돌리고 칸을 눌러 미리 보기|Tournez l’île et touchez une case pour voir le résultat|Insel drehen und Feld für Vorschau antippen|Gira la isla y toca una casilla para previsualizar|Gire a ilha e toque em um espaço para pré-visualizar',
    left:'向左转|Rotate left|左に回す|왼쪽 회전|Tourner à gauche|Nach links drehen|Girar a la izquierda|Girar à esquerda',
    right:'向右转|Rotate right|右に回す|오른쪽 회전|Tourner à droite|Nach rechts drehen|Girar a la derecha|Girar à direita',
    flat:'俯视|Top view|真上|위에서|Du haut|Draufsicht|Desde arriba|De cima',
    photo:'欣赏全岛|View island|島を見る|섬 감상|Voir l’île|Insel ansehen|Ver isla|Ver ilha',
    retry:'重新开始|Restart|やり直す|다시 시작|Recommencer|Neustart|Reiniciar|Reiniciar',
    undo:'撤销|Undo|戻す|취소|Annuler|Zurück|Deshacer|Desfazer',
    build:'建造|Build|作る|짓기|Bâtir|Bauen|Construir|Construir',
    stack:'叠高|Stack|重ねる|쌓기|Empiler|Stapeln|Apilar|Empilhar',
    return:'继续建造|Resume|続ける|계속하기|Reprendre|Weiter|Volver|Voltar',
    download:'导出图片|Save picture|画像を保存|그림 저장|Enregistrer l’image|Bild speichern|Guardar imagen|Salvar imagem',
    close:'关闭|Close|閉じる|닫기|Fermer|Schließen|Cerrar|Fechar',
    mute:'关闭音效|Mute|消音|음소거|Couper le son|Ton aus|Silenciar|Silenciar',
    unmute:'开启音效|Enable sound|音を出す|소리 켜기|Activer le son|Ton an|Activar sonido|Ativar som',
    free:'自由营造|Free build|自由建築|자유 건설|Mode libre|Freies Bauen|Modo libre|Modo livre',
    choose:'三选一 · 点格预览|Pick one · Tap to preview|1枚選んでマスをタップ|하나를 고르고 칸을 누르세요|Choisissez puis touchez une case|Wählen und Feld antippen|Elige y toca una casilla|Escolha e toque em um espaço',
    pick:'选地块 · 点格预览|Choose a tile · Tap for preview|地形を選んでマスをタップ|조각을 고르고 칸을 누르세요|Choisissez puis touchez une case|Wählen und Feld antippen|Elige y toca una casilla|Escolha e toque em um espaço',
    steps:'剩余|Left|残り|남음|Reste|Übrig|Quedan|Restam',
    score:'岛屿得分|Island score|島の得点|섬 점수|Score|Punkte|Puntos|Pontos',
    first:'把小屋放在小屋旁。点绿色的 ＋ 预览村落。|Tap a green + beside the house to preview a village.|家の隣の緑の＋をタップして、村を作ろう。|집 옆의 초록색 +를 눌러 마을을 미리 보세요.|Touchez un + vert près de la maison pour former un village.|Tippe auf ein grünes + neben dem Haus, um ein Dorf zu planen.|Toca un + verde junto a la casa para formar una aldea.|Toque no + verde ao lado da casa para formar uma vila.',
    place:'点 ＋ 扩建，点已有地块叠高。|Tap + to expand or a tile to stack.|＋で拡張、地形をタップして重ねる。|+로 넓히거나 기존 칸에 쌓으세요.|Touchez + pour agrandir ou une tuile pour empiler.|Mit + erweitern oder auf einem Feld stapeln.|Toca + para ampliar o una pieza para apilar.|Toque em + para ampliar ou numa peça para empilhar.',
    spin:'拖动旋转 · 俯视可选后排|Drag to rotate · Top view reveals hidden tiles|ドラッグで回転・真上から全マスを確認|드래그로 회전 · 위에서 뒷칸 확인|Glissez pour tourner. Vue du haut pour tout voir.|Zum Drehen ziehen. Draufsicht zeigt alle Felder.|Arrastra para girar. Desde arriba verás todas las piezas.|Arraste para girar. Veja todas as peças de cima.',
    twice:'再点一次确认|Tap again to build|もう一度タップで決定|한 번 더 누르면 확정|Retouchez pour bâtir|Erneut tippen zum Bauen|Vuelve a tocar para construir|Toque de novo para construir',
    limit:'已到 {n} 层，换一格吧|Limit of {n} layers. Try another spot.|上限は{n}段です。別のマスを選ぼう。|최대 {n}층이에요. 다른 칸을 고르세요.|Maximum de {n} niveaux. Essayez ailleurs.|Maximal {n} Ebenen. Wähle ein anderes Feld.|Máximo de {n} capas. Prueba otra casilla.|Máximo de {n} camadas. Tente outro espaço.',
    height:'第 {n} 层|Layer {n}|{n}段目|{n}층|Niveau {n}|Ebene {n}|Capa {n}|Camada {n}',
    diff:'不同高度|Different heights|高低差あり|높이 차이|Hauteurs différentes|Höhenunterschied|Alturas distintas|Alturas diferentes',
    seed:'种子|Seed|シード|시드|Graine|Seed|Semilla|Semente',
    shuffle:'换种重开|New seed|別のシード|새 시드|Autre graine|Neuer Seed|Otra semilla|Nova semente',
    confirm:'会替换本岛的当前进度，已收藏的岛和最佳成绩会保留。|Replace this island’s current run? Your album and best scores stay safe.|今の島をやり直しますか？ アルバムと最高点は残ります。|이 섬을 새로 시작할까요? 앨범과 최고 기록은 유지됩니다.|Recommencer cette île ? L’album et les records seront conservés.|Diese Insel neu beginnen? Album und Bestwerte bleiben erhalten.|¿Reiniciar esta isla? Se conservan tu álbum y tus récords.|Recomeçar esta ilha? Seu álbum e seus recordes serão mantidos.',
    yes:'确定|Confirm|決定|확인|Confirmer|Bestätigen|Confirmar|Confirmar',
    cancel:'取消|Cancel|キャンセル|취소|Annuler|Abbrechen|Cancelar|Cancelar',
    win:'岛屿落成|Island complete|島が完成！|섬 완성|Île terminée|Insel fertig|Isla completa|Ilha concluída',
    fail:'还差一点|Try another layout|もうひと工夫|한 번 더 도전|Encore un effort|Neuer Versuch|Otro intento|Tente de novo',
    next:'下一岛|Next island|次の島|다음 섬|Île suivante|Nächste Insel|Siguiente isla|Próxima ilha',
    finish:'查看结果|Results|結果を見る|결과|Résultats|Ergebnis|Resultado|Resultado',
    best:'最高分|Best|最高点|최고점|Record|Rekord|Récord|Recorde',
    ready:'目标达成，继续建造冲星！|Goals met. Keep building for stars!|目標達成！ さらに星を集めよう。|목표 달성! 별을 더 모아 보세요.|Objectifs atteints. Visez les étoiles !|Ziele erreicht. Sammle mehr Sterne!|¡Metas logradas! Ve por más estrellas.|Metas cumpridas! Busque mais estrelas.',
    fix:'可撤销最后一步，调整到同时满足全部目标。|Undo and adjust until all goals are met at once.|戻して調整し、すべての目標を同時に達成しよう。|되돌리고 모든 목표를 동시에 달성하세요.|Annulez et ajustez pour atteindre tous les objectifs à la fois.|Mach Züge rückgängig und erfülle alle Ziele gleichzeitig.|Deshaz jugadas y cumple todas las metas a la vez.|Desfaça jogadas até atingir todas as metas ao mesmo tempo.',
    save:'收藏这座岛|Keep island|島を保存|섬 보관|Garder l’île|Insel merken|Guardar isla|Guardar ilha',
    saved:'已收藏|Saved|保存済み|저장됨|Enregistrée|Gespeichert|Guardada|Salva',
    remove:'删除收藏|Remove from album|アルバムから削除|앨범에서 삭제|Retirer de l’album|Aus Album löschen|Quitar del álbum|Remover do álbum',
    full:'藏岛册满了，请先删除一张|Album full. Remove a picture first.|アルバムがいっぱいです。1枚削除してください。|앨범이 가득 찼어요. 하나를 삭제하세요.|Album plein. Retirez une photo.|Album voll. Entferne erst ein Bild.|Álbum lleno. Quita una imagen.|Álbum cheio. Remova uma imagem.',
    inspect:'点开藏岛，拖动旋转|Tap an island and drag to rotate|島を開きドラッグで回転|섬을 열고 드래그로 회전|Ouvrez une île et glissez pour tourner|Insel öffnen und zum Drehen ziehen|Abre una isla y arrastra para girar|Abra uma ilha e arraste para girar',
    temp:'无法本地保存，进度仅本次有效|Storage unavailable. This session only.|端末に保存できません。今回のみ有効です。|저장 불가. 이번에만 유지됩니다.|Stockage indisponible. Session actuelle uniquement.|Speicher gesperrt. Nur diese Sitzung.|Sin almacenamiento. Solo esta sesión.|Sem armazenamento. Só nesta sessão.',
    help1:'每回合选一块地，点格预览，再点或按建造。拖动旋转，俯视可选到被挡住的格子。|Choose a tile each turn. Tap a spot to preview, then tap again or press Build. Drag to rotate. Use top view for hidden tiles.|地形を1枚選び、マスをタップして確認。もう一度タップか「作る」で決定。ドラッグで回転し、真上から隠れたマスも選べます。|매번 조각을 골라 칸을 누르면 미리 볼 수 있어요. 한 번 더 누르거나 짓기를 누르세요. 드래그로 돌리고 위에서 가려진 칸도 고를 수 있어요.|Choisissez une tuile par tour. Touchez une case pour voir le résultat, puis retouchez ou appuyez sur Bâtir. Glissez pour tourner. La vue du haut révèle les cases cachées.|Wähle pro Zug ein Plättchen. Tippe zur Vorschau auf ein Feld, dann erneut oder auf Bauen. Ziehe zum Drehen. Die Draufsicht zeigt verdeckte Felder.|Elige una pieza por turno. Toca una casilla para ver el resultado y otra vez para construir. Arrastra para girar. Desde arriba verás todas las casillas.|Escolha uma peça por rodada. Toque em um espaço para ver o resultado e outra vez para construir. Arraste para girar. Veja todos os espaços de cima.',
    help2:'点 ＋ 扩建，点地块叠高，最多 {n} 层。每层 1 分。只算顶层相邻的每条共边，覆盖会失去原组合。除瀑布外，两块要等高。|Tap + to expand or stack up to {n} layers. Each layer scores 1. Every shared edge on top counts. Covering a tile breaks old links. Match heights except for falls.|＋で拡張、地形の上に最大{n}段まで積めます。1段1点。最上段の隣接する辺ごとに加点。重ねると元の組み合わせは消えます。滝以外は同じ高さでつなぎます。|+로 넓히거나 최대 {n}층까지 쌓으세요. 한 층은 1점입니다. 맨 위의 맞닿은 변마다 점수를 받고 덮으면 기존 조합이 사라집니다. 폭포 외에는 높이가 같아야 합니다.|Agrandissez avec + ou empilez jusqu’à {n} niveaux de 1 point. Chaque bord commun en surface compte. Recouvrir efface les anciens liens. Même hauteur sauf pour les chutes.|Mit + erweitern oder bis zu {n} Ebenen stapeln. Jede Ebene gibt 1 Punkt. Jede gemeinsame Kante oben zählt. Überbauen löst alte Verbindungen. Gleiche Höhe außer bei Wasserfällen.|Amplía con + o apila hasta {n} capas de 1 punto. Cada borde compartido en la superficie cuenta. Cubrir una pieza rompe sus enlaces. Iguala las alturas salvo en cascadas.|Amplie com + ou empilhe até {n} camadas de 1 ponto. Cada borda comum no topo conta. Cobrir uma peça desfaz suas ligações. Use a mesma altura, exceto nas cachoeiras.',
    help3:'最后一回合结束时同时满足分数和所有组合目标。点旗帜切换任务或自由营造。|Meet the score and all link targets at the end of the last turn. Tap the flag for missions or free build.|最終手の後、得点と組み合わせの全目標を達成しよう。旗から島選択と自由建築へ。|마지막 턴이 끝날 때 점수와 모든 조합 목표를 달성하세요. 깃발로 미션과 자유 건설을 선택하세요.|À la fin du dernier tour, atteignez le score et tous les objectifs. Touchez le drapeau pour les missions ou le mode libre.|Erreiche am Ende des letzten Zugs die Punktzahl und alle Ziele. Die Flagge führt zu Aufgaben und freiem Bauen.|Al final del último turno, alcanza la puntuación y todas las combinaciones. La bandera abre misiones y modo libre.|Ao fim da última rodada, alcance os pontos e todas as combinações. A bandeira abre as missões e o modo livre.'
  };
  for (const [k,row] of Object.entries(rows)) row.split('|').forEach((v,i)=>messages[langs[i]][k]=v);
  BooplandI18n.register('pocket-islet',messages);
})();
