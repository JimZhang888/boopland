(()=>{
  'use strict';
  const locales=['zh-CN','en','ja','ko','fr','de','es','pt-BR'];
  const messages=Object.fromEntries(locales.map(l=>[l,{}]));
  function group(keys,...lines) {
    const names=keys.split(' ');
    for(const [i,l] of locales.entries()){
      const values=lines[i].split('|');
      if(values.length!==names.length) throw Error(l+' '+names[0]);
      names.forEach((key,j)=>messages[l][key]=values[j]);
    }
  }
  group('blocks master regular badge pickup order suggest',
    '积木塔|大师挑战|普通关|第 {n} 件取出|装好后须先按 {seq} 取出|挡住了先取的物品，换个位置|试试先放这件，自己选方向和位置',
    'Block tower|Expert|Classic|Unpack #{n}|Pack so {seq} can come out first.|This blocks an earlier pickup.|Try this item next. Choose its angle and spot.',
    '積み木|達人編|通常編|{n} 番目に取り出す|最初に {seq} の順に取り出そう|先に出す荷物がふさがれます|次はこの品。向きと場所を考えよう',
    '블록 탑|고급|기본|{n}번째로 꺼내기|다른 짐보다 {seq} 순서로 먼저 꺼내요.|먼저 꺼낼 물건을 가려요.|이 물건의 방향과 자리를 찾아보세요.',
    'Tour de cubes|Expert|Classique|À sortir en position {n}|Sortez {seq} avant le reste.|Un objet à sortir avant est bloqué.|Essayez cet objet. À vous de trouver sa place.',
    'Bauklötze|Profi|Klassisch|Als Nr. {n} herausnehmen|Zuerst {seq} herausnehmen.|Ein früher benötigtes Teil wäre blockiert.|Versuche dieses Teil. Finde Lage und Platz.',
    'Torre de cubos|Experto|Clásico|Sacar en posición {n}|Saca {seq} antes que el resto.|Bloqueas algo que debe salir antes.|Prueba con esto. Elige el giro y el lugar.',
    'Torre de blocos|Mestre|Clássico|Retirar na posição {n}|Retire {seq} antes dos demais.|Isso bloqueia um item que sai antes.|Tente este item. Escolha a posição e o giro.');
  group('masterHelp',
    '大师挑战中，清单上的号码表示取出顺序。合盖后要能先取 1，再取 2，依此类推，全程不挪动无编号物品。提示只推荐下一件，朝向和落点由你决定。',
    'In Expert trips, numbers mark the unpacking order. You must be able to lift out 1, then 2 and so on without moving any unnumbered item. Hints only suggest the next item.',
    '達人編の番号は取り出す順番です。番号のない物を動かさずに、1、2 の順に上から取り出せるように詰めます。ヒントは次の品だけです。',
    '고급에서는 번호가 꺼내는 순서예요. 번호 없는 짐을 옮기지 않고 1번부터 차례로 꺼낼 수 있게 담으세요. 힌트는 다음 물건만 알려 줘요.',
    'En mode expert, prévoyez de sortir le 1, puis le 2 et ainsi de suite, sans déplacer les objets sans numéro. Un indice suggère seulement le prochain objet.',
    'Im Profimodus musst du zuerst 1, dann 2 und so weiter herausheben können, ohne Teile ohne Nummer zu bewegen. Tipps nennen nur das nächste Teil.',
    'En modo experto debes poder sacar el 1, luego el 2 y así sucesivamente sin mover nada sin número. La pista solo indica el siguiente objeto.',
    'No modo mestre, arrume tudo para retirar o 1, depois o 2 e assim por diante sem mover os itens sem número. A dica indica apenas o próximo item.');
  group('l16 l17 l18 l19 l20 l21 l22 l23',
    '清晨出发|中转车站|山间驿站|木槌工坊|三层营地|高原来信|狭谷穿行|远征终章',
    'Early start|In transit|Hill lodge|Twin tools|High camp|Highlands|The pass|Expedition',
    '朝の出発|乗り継ぎ|山の宿|木づち工房|三段の野営|高原の便り|狭い峠|遠征の果て',
    '아침 출발|환승역|산장|망치 공방|세 층 캠프|고원 편지|좁은 고개|마지막 원정',
    'Départ tôt|Escale|Refuge|Outils|Camp haut|Plateau|Le col|Expédition',
    'Frühstart|Umstieg|Berghütte|Werkzeug|Hochlager|Hochland|Engpass|Expedition',
    'Madrugada|Escala|Refugio|Taller|Alturas|Meseta|El paso|Expedición',
    'Partida cedo|Conexão|Abrigo|Oficina|Altitude|Planalto|Travessia|Expedição');
  group('title levels list view home undo reset hint help sound mute cancel canvas',
    '立体装箱大师|选择行程|装箱清单|俯视|复原视角|撤销|重来|提示|怎么玩|开启音效|关闭音效|取消|旅行箱。拖动空白处环视，点格子移动物品。',
    'Pack Perfect|Choose a trip|Packing list|Top view|Reset view|Undo|Restart|Hint|How to play|Turn sound on|Mute|Cancel|Suitcase. Drag empty space to look around. Tap a square to move.',
    '立体荷造り名人|旅を選ぶ|持ち物リスト|真上|視点を戻す|戻す|やり直す|ヒント|遊び方|音をオン|音をオフ|キャンセル|スーツケース。余白をドラッグして見回し、マスをタップして移動。',
    '입체 짐 싸기 달인|여행 선택|준비물|위에서 보기|시점 초기화|실행 취소|다시 시작|힌트|게임 방법|소리 켜기|소리 끄기|취소|여행 가방. 빈 곳을 끌어 시점을 바꾸고 칸을 눌러 이동하세요.',
    'Valise parfaite|Choisir un voyage|À emporter|Dessus|Vue initiale|Annuler|Rejouer|Indice|Comment jouer|Activer le son|Couper le son|Annuler|Valise. Glissez sur le fond pour pivoter. Touchez une case pour déplacer un objet.',
    'Kofferprofi|Reise wählen|Packliste|Von oben|Ansicht zurücksetzen|Zurück|Neustart|Tipp|Spielanleitung|Ton an|Ton aus|Abbrechen|Koffer. Ziehe am Hintergrund zum Drehen. Tippe zum Verschieben auf ein Feld.',
    'Maleta perfecta|Elegir viaje|Equipaje|Desde arriba|Vista inicial|Deshacer|Reiniciar|Pista|Cómo jugar|Activar sonido|Silenciar|Cancelar|Maleta. Arrastra el fondo para girar. Toca una casilla para mover.',
    'Mala perfeita|Escolher viagem|Bagagem|Vista de cima|Vista inicial|Desfazer|Recomeçar|Dica|Como jogar|Ligar som|Silenciar|Cancelar|Mala. Arraste o fundo para girar. Toque em uma casa para mover.');
  group('camera bear cake flask roll pencils book lunch boot bag lamp pillow mallet',
    '胶片相机|小熊|草莓蛋糕|保温瓶|野餐垫|笔袋|旅行手账|便当|雨靴|背包|营灯|颈枕|木槌',
    'Camera|Teddy|Berry cake|Flask|Picnic rug|Pencil case|Travel diary|Lunch box|Rain boot|Backpack|Camp light|Neck pillow|Mallet',
    'カメラ|くま|ケーキ|水筒|敷物|筆箱|旅日記|お弁当|長靴|リュック|ランタン|首枕|木づち',
    '카메라|곰 인형|딸기 케이크|보온병|돗자리|필통|여행 일기|도시락|장화|배낭|랜턴|목베개|나무망치',
    'Appareil photo|Ourson|Gâteau|Thermos|Nappe|Trousse|Carnet|Bento|Botte|Sac à dos|Lanterne|Coussin|Maillet',
    'Kamera|Teddy|Torte|Thermoskanne|Decke|Etui|Tagebuch|Brotdose|Stiefel|Rucksack|Laterne|Nackenkissen|Holzhammer',
    'Cámara|Osito|Tarta|Termo|Manta|Estuche|Diario|Fiambrera|Bota|Mochila|Farol|Almohada|Mazo',
    'Câmera|Ursinho|Bolo|Garrafa|Toalha|Estojo|Diário|Marmita|Bota|Mochila|Lampião|Almofada|Marreta');
  group('l0 l1 l2 l3 l4 l5 l6 l7 l8 l9 l10 l11 l12 l13 l14 l15',
    '初次远行|午后野餐|夜班列车|双层行李|雨天散步|林间露营|溪边过夜|山顶甜点|湖畔留影|灯塔之旅|木工小屋|周末工坊|越野营地|雪山手记|群岛漫游|环球旅行',
    'First trip|Picnic time|Night train|Two layers|Rainy walk|Forest camp|By the creek|Hilltop treats|Lake photos|Lighthouse|Wood shop|Workshop|Base camp|Snow journal|Island tour|World tour',
    '初めての旅|ピクニック|夜行列車|二段重ね|雨の散歩|林のキャンプ|小川のほとり|山頂のおやつ|湖畔の写真|灯台の旅|木工小屋|週末の工房|野営地|雪山日記|島めぐり|世界一周',
    '첫 여행|소풍|야간 열차|두 층 쌓기|빗속 산책|숲속 캠핑|개울가|산 위의 간식|호숫가 사진|등대 여행|나무 공방|주말 공방|야영지|설산 일기|섬 여행|세계 일주',
    'Départ|Pique-nique|Train de nuit|Deux étages|Sous la pluie|En forêt|Au ruisseau|Au sommet|Photos du lac|Le phare|Menuiserie|À l’atelier|Bivouac|Sous la neige|Les îles|Tour du monde',
    'Erste Reise|Picknick|Nachtzug|Zwei Lagen|Regenweg|Waldcamp|Am Bach|Gipfelpause|Fotos am See|Leuchtturm|Holzhütte|Werkstatt|Zeltlager|Schneetour|Inselreise|Weltreise',
    'Primer viaje|Pícnic|Tren nocturno|Dos capas|Bajo la lluvia|En el bosque|El arroyo|Dulce cima|Fotos del lago|El faro|Carpintería|El taller|Campamento|En la nieve|Islas|Vuelta al mundo',
    'Partida|Piquenique|Trem noturno|Duas camadas|Sob a chuva|Na floresta|No riacho|Topo doce|Fotos no lago|O farol|Carpintaria|Oficina|Acampamento|Na neve|Ilhas|Volta ao mundo');
  group('rx ry rz pack remove close packed ready layer up soft both',
    '绕 X 轴翻转|绕 Y 轴侧翻|绕 Z 轴平转|放入|取出|合盖|已装好|全部装好|第 {z} 层|直立|易碎|直立 · 易碎',
    'Roll around X|Roll around Y|Spin around Z|Pack|Take out|Close lid|Packed|All packed|Layer {z}|Upright|Fragile|Upright · Fragile',
    'X 軸で回す|Y 軸で回す|Z 軸で回す|入れる|取り出す|ふたを閉める|収納済み|荷造り完了|{z} 段目|立てる|割れ物|立てる・割れ物',
    'X축 회전|Y축 회전|Z축 회전|넣기|꺼내기|닫기|담음|모두 담았어요|{z}층|세워서|깨짐 주의|세워서 · 깨짐 주의',
    'Tourner sur X|Tourner sur Y|Tourner sur Z|Ranger|Retirer|Fermer|Rangé|Tout est prêt|Étage {z}|Debout|Fragile|Debout · Fragile',
    'Um X kippen|Um Y kippen|Um Z drehen|Einpacken|Herausnehmen|Schließen|Verstaut|Alles drin|Lage {z}|Aufrecht|Zerbrechlich|Aufrecht · Zerbrechlich',
    'Girar en X|Girar en Y|Girar en Z|Guardar|Sacar|Cerrar|Guardado|Todo listo|Capa {z}|De pie|Frágil|De pie · Frágil',
    'Girar no eixo X|Girar no eixo Y|Girar no eixo Z|Guardar|Retirar|Fechar|Guardado|Tudo pronto|Camada {z}|Em pé|Frágil|Em pé · Frágil');
  group('lay',
    '点 X 把保温瓶放平，再点空位',
    'Tap X to lay the flask down, then tap a gap.',
    'X で水筒を寝かせ、空きマスをタップ。',
    'X로 보온병을 눕히고 빈칸을 누르세요.',
    'Touchez X pour coucher le thermos, puis une case libre.',
    'Lege die Flasche mit X hin und tippe auf ein freies Feld.',
    'Toca X para tumbar el termo y luego un hueco.',
    'Toque em X para deitar a garrafa e escolha um espaço.');
  group('start aim aim3 removeTip closeTip wide high support upright crush covered fragile tip stuck',
    '点悬空的相机放入，再装好蛋糕|点格子移动，拖空白处转箱|点落点叠放，拖空白处转箱|取出后可以换个位置|刚好装满，合上箱盖吧！|伸出箱外了，转个方向试试|超出箱高，换位置或旋转|底部要贴合，别留空隙|这件要直立，只能平转|易碎品上面不能放东西|先取出压在上面的物品|易碎品放在最上面|试试这个位置和方向|没有空位了，先取出这件',
    'Tap the floating camera, then add the cake.|Tap to move. Drag the background to orbit.|Tap to stack. Drag the background to orbit.|Take it out to move it.|Perfect fit! Close the lid.|Too wide. Try rotating it.|Too tall. Move or rotate it.|Fill the gaps underneath.|Keep this upright. Only Z can turn.|Nothing can go on a fragile item.|Take out the item above it first.|Keep fragile items on top.|Try this spot and angle.|No fit. Take this out first.',
    'カメラをタップして入れ、次にケーキを。|マスで移動、余白をドラッグで回転|タップで重ね、余白をドラッグで回転|取り出すと移動できます|ぴったり！ふたを閉めよう|はみ出します。回してみよう|高すぎます。位置や向きを変えて|下にすき間を残さないで|立てたまま Z 軸で回して|割れ物の上には置けません|上の荷物から取り出して|割れ物は一番上に|この位置と向きを試して|入りません。まずこれを取り出して',
    '카메라를 눌러 넣고 케이크도 담으세요.|칸을 눌러 이동하고 배경을 끌어 회전해요.|눌러 쌓고 배경을 끌어 회전해요.|꺼내면 옮길 수 있어요.|딱 맞아요! 뚜껑을 닫으세요.|너무 넓어요. 돌려 보세요.|높아요. 옮기거나 돌려 보세요.|밑에 틈이 없어야 해요.|세워 두고 Z축으로만 돌려요.|깨지는 물건 위에는 놓을 수 없어요.|위에 있는 물건을 먼저 꺼내세요.|깨지는 물건은 맨 위에 놓으세요.|이 위치와 방향을 써 보세요.|공간이 없어요. 이걸 먼저 꺼내세요.',
    'Touchez l’appareil pour le ranger, puis ajoutez le gâteau.|Touchez pour déplacer. Glissez sur le fond pour tourner.|Touchez pour empiler. Glissez sur le fond pour tourner.|Retirez cet objet pour le déplacer.|Tout rentre ! Fermez la valise.|Trop large. Essayez de tourner.|Trop haut. Déplacez ou tournez.|Comblez les vides en dessous.|Gardez cet objet debout. Axe Z uniquement.|Ne couvrez pas un objet fragile.|Retirez d’abord l’objet du dessus.|Placez les objets fragiles en haut.|Essayez cette position et cet angle.|Pas de place. Retirez ceci.',
    'Tippe auf die Kamera, dann auf die Torte.|Zum Versetzen tippen. Am Hintergrund drehen.|Zum Stapeln tippen. Am Hintergrund drehen.|Zum Versetzen erst herausnehmen.|Passt genau! Koffer schließen.|Zu breit. Drehe den Gegenstand.|Zu hoch. Verschiebe oder drehe ihn.|Keine Lücken darunter lassen.|Aufrecht lassen. Nur Z dreht sich.|Auf Zerbrechliches darf nichts drauf.|Erst das Gepäck darüber herausnehmen.|Zerbrechliches kommt nach oben.|Versuche es so an dieser Stelle.|Kein Platz. Nimm das zuerst heraus.',
    'Toca la cámara para guardarla y luego la tarta.|Toca para mover. Arrastra el fondo para girar.|Toca para apilar. Arrastra el fondo para girar.|Sácalo para moverlo.|¡Encaja todo! Cierra la maleta.|No cabe a lo ancho. Prueba a girar.|Muy alto. Mueve o gira la pieza.|Rellena los huecos de debajo.|Debe ir de pie. Solo gira en Z.|No pongas peso sobre algo frágil.|Primero saca lo que tiene encima.|Pon lo frágil arriba.|Prueba esta posición y este giro.|No cabe. Saca esto primero.',
    'Toque na câmera para guardar e depois no bolo.|Toque para mover. Arraste o fundo para girar.|Toque para empilhar. Arraste o fundo para girar.|Retire para mudar de lugar.|Tudo coube! Feche a mala.|Largo demais. Tente girar.|Alto demais. Mova ou gire.|Preencha os espaços embaixo.|Mantenha em pé. Gire só em Z.|Não ponha nada sobre itens frágeis.|Retire primeiro o que está em cima.|Itens frágeis vão por cima.|Experimente esta posição e este giro.|Não cabe. Retire isto primeiro.');
  group('won gold next again retry confirm continue summary challenge limited',
    '顺利合箱！|完美合箱！|下一程|再玩一次|重新装这一箱？|当前摆放会清空，已获徽章保留。|继续|已完成 {n} / {total} · 金章 {g}|不用提示、撤销或取出，赢得金章。|本次无法保存进度',
    'Packed and ready!|Perfect packing!|Next trip|Play again|Repack this case?|Clear this layout and keep your badges.|Continue|Trips {n} / {total} · Gold {g}|Earn gold with no hints, undos or removals.|Progress cannot be saved',
    '荷造り完了！|完璧な荷造り！|次の旅|もう一度|詰め直しますか？|配置をリセットします。バッジは残ります。|続ける|クリア {n} / {total} · 金 {g}|ヒント・戻す・取り出しなしで金バッジ。|進行を保存できません',
    '짐 싸기 완료!|완벽한 짐 싸기!|다음 여행|다시 하기|다시 담을까요?|배치를 초기화해도 배지는 남아요.|계속|완료 {n} / {total} · 금메달 {g}|힌트, 실행 취소, 꺼내기 없이 금메달에 도전하세요.|진행 상황을 저장할 수 없어요',
    'Bon voyage !|Rangement parfait !|Suite|Rejouer|Refaire la valise ?|Le rangement sera effacé. Vous garderez vos badges.|Continuer|Voyages {n} / {total} · Or {g}|Pour l’or, terminez sans indice, annulation ni retrait.|Sauvegarde indisponible',
    'Gute Reise!|Perfekt gepackt!|Weiter|Nochmal|Neu packen?|Die Anordnung wird gelöscht. Deine Abzeichen bleiben.|Weiter|Reisen {n} / {total} · Gold {g}|Gold gibt es ohne Tipps, Rückzüge oder Herausnehmen.|Speichern nicht möglich',
    '¡Buen viaje!|¡Equipaje perfecto!|Siguiente|Repetir|¿Volver a empezar?|Se vaciará la maleta. Conservarás las medallas.|Seguir|Viajes {n} / {total} · Oro {g}|Consigue el oro sin pistas, sin deshacer y sin sacar objetos.|No se puede guardar',
    'Boa viagem!|Mala perfeita!|Próxima|Repetir|Refazer a mala?|A mala será esvaziada. Suas medalhas ficam.|Continuar|Viagens {n} / {total} · Ouro {g}|Ganhe ouro sem dicas, sem desfazer e sem retirar itens.|Não foi possível salvar');
  group('h1 h2 h3 h4 h5',
    '从清单选物品，点格子或拖动物品，点悬空物品或「放入」确认。全部装好再合盖。|X、Y 翻转，Z 平转。数字表示宽、深、高。物品从上方落下，底部不能悬空。|拖动空白处环视，俯视时角标显示已叠层数。点清单里打勾的物品可查看、取出。|双箭头要保持直立，玻璃杯标记的易碎品上方不能放东西。|方向键移动，X、Y、Z 旋转，回车确认，Ctrl + Z 撤销。',
    'Choose an item. Tap a square or drag the item, then tap the floating item or Pack. Close the lid when full.|Tip on X or Y, spin on Z. Sizes are width, depth and height. Each item drops from above and needs full support.|Drag the background to orbit. In top view, dots show how many layers are packed. Select a checked item to inspect or remove it.|Keep arrows upright. Leave the space above items marked with a glass clear.|Arrow keys move. X, Y and Z rotate. Enter confirms. Ctrl + Z undoes.',
    '品物を選び、マスをタップするか品物をドラッグ。浮いた品物か「入れる」をタップし、全部入れたらふたを閉めよう。|X と Y で傾け、Z で水平に回転。寸法は幅・奥行き・高さ。上から落とし、すき間なく重ねよう。|余白をドラッグして見回し、真上から見ると各マスの段数がわかります。チェック済みの品を選ぶと確認や取り出しができます。|矢印は上向きに。グラスの印の上には置けません。|矢印キーで移動、X・Y・Z で回転、Enter で決定、Ctrl + Z で戻す。',
    '목록에서 고르고 칸을 누르거나 물건을 끌어요. 떠 있는 물건이나 넣기를 눌러 담고 모두 담으면 닫으세요.|X와 Y로 기울이고 Z로 돌려요. 크기는 너비, 깊이, 높이예요. 위에서 넣을 때 바닥에 틈이 없어야 해요.|배경을 끌어 둘러보고 위에서 보면 쌓인 층수가 표시돼요. 체크된 물건을 누르면 살펴보거나 꺼낼 수 있어요.|화살표는 위로 향하게 하고 유리잔 표시가 있는 물건 위에는 놓지 마세요.|방향키로 이동, X·Y·Z로 회전, Enter로 확인, Ctrl + Z로 실행 취소.',
    'Choisissez un objet. Touchez une case ou faites-le glisser, puis touchez l’objet en suspens ou Ranger. Fermez la valise une fois pleine.|Basculez sur X ou Y, pivotez sur Z. Dimensions en largeur, profondeur et hauteur. Posez par le haut sans laisser de vide dessous.|Glissez sur le fond pour tourner. La vue de dessus indique les étages occupés. Sélectionnez un objet coché pour le voir ou le retirer.|Gardez les flèches vers le haut. Ne posez rien sur les objets marqués d’un verre.|Flèches pour déplacer, X, Y et Z pour tourner, Entrée pour valider, Ctrl + Z pour annuler.',
    'Wähle ein Teil. Tippe auf ein Feld oder ziehe das Teil. Tippe auf das schwebende Teil oder auf Einpacken. Schließe den vollen Koffer.|Kippe mit X oder Y und drehe mit Z. Maße in Breite, Tiefe und Höhe. Jedes Teil fällt von oben und muss vollständig aufliegen.|Ziehe am Hintergrund zum Drehen. Von oben siehst du die Stapelhöhe. Wähle ein abgehaktes Teil zum Ansehen oder Herausnehmen.|Pfeile müssen aufrecht bleiben. Auf Teile mit Glas darf nichts gelegt werden.|Pfeiltasten zum Bewegen, X, Y und Z zum Drehen, Eingabe zum Bestätigen, Strg + Z zum Rückgängigmachen.',
    'Elige un objeto. Toca una casilla o arrástralo. Toca el objeto flotante o Guardar para confirmar. Cierra la maleta al llenarla.|Inclina con X o Y y gira con Z. Las medidas son ancho, fondo y alto. Coloca desde arriba sin dejar huecos debajo.|Arrastra el fondo para girar. Desde arriba verás la altura de cada pila. Elige un objeto marcado para verlo o sacarlo.|Mantén las flechas hacia arriba. No pongas nada sobre los objetos con una copa.|Usa las flechas para mover, X, Y y Z para girar, Intro para confirmar y Ctrl + Z para deshacer.',
    'Escolha um item. Toque em uma casa ou arraste o item. Toque no objeto flutuante ou em Guardar para confirmar. Feche a mala cheia.|Incline com X ou Y e gire com Z. As medidas são largura, profundidade e altura. Coloque por cima sem deixar vãos embaixo.|Arraste o fundo para girar. A vista de cima mostra a altura de cada pilha. Selecione um item marcado para examinar ou retirar.|Mantenha as setas para cima. Não ponha nada sobre objetos com o símbolo da taça.|Use as setas para mover, X, Y e Z para girar, Enter para confirmar e Ctrl + Z para desfazer.');
  BooplandI18n.register('pack',messages);
})();
