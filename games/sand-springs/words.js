'use strict';
{
  const keys='title|levels|help|dig|hint|undo|reset|refill|close|start|pause|resume|next|rule|bonus|rerun|assist|cascade|portal|release|split|feed|stuck|pool|dry|bloom|all|ready|paused|cleared|locked'.split('|');
  const catalogue={
    'zh-CN':[
      '沙丘引泉','选关','玩法','划开沙土，把水引到花盆','显示或隐藏路线','撤销一笔','重新挖','收回泉水','关闭','放水','暂停','继续','下一关',
      '划出水道，再放水。每盆都接满水，花就开了。','顺路浇开金色花苞，过关多得一颗星。','收回泉水，保留水道。也可以边放水边挖。','点灯泡看一条可行的路线。','盆满后，水从盆底流出。','水从上方带箭头的贝壳进入，从同色贝壳下方流出。',
      '点放水，看看花开了吗','沿石尖两边挖，让水分流','浇满所有花盆','泉口堵住了，再挖深一点','水积住了，向下挖或收回泉水','水不够了，收回泉水再试','花开啦！','沙丘花园盛开了！','划出水道，浇开所有花','已暂停，还可以挖沙','已过关','未解锁'
    ],
    en:[
      'Dune Springs','Levels','How to play','Drag through sand to water the pots','Toggle a route hint','Undo last stroke','Start over','Rewind','Close','Flow','Pause','Resume','Next',
      'Dig a channel, then let the water flow. Fill every pot to make the flowers bloom.','Water the golden bud too for a star when you finish.','Rewind the water to keep your channels. You can also dig as the water flows.','Tap the bulb to see one possible route.','Full pots drain through the bottom.','Water enters the shell under the arrow and leaves the matching shell.',
      'Tap Flow to water the pots','Dig along both sides of the ridge','Fill every pot','Spring blocked. Dig deeper.','Water trapped. Dig down or rewind.','Too little water. Rewind to try again.','In bloom!','All dunes in bloom!','Drag to dig a channel to each pot','Paused · You can still dig','Cleared','Locked'
    ],
    ja:[
      '砂丘の泉','ステージ','遊び方','砂をなぞって鉢に水を引こう','水路のヒントを表示・非表示','一筆戻す','最初から','水を戻す','閉じる','水を流す','一時停止','再開','次へ',
      '砂を掘ってから水を流そう。すべての鉢が満ちるとクリア！','金のつぼみにも水をやるとクリア時に星がもらえます。','水だけ戻して水路を残せます。水が流れている間も掘れます。','電球を押すと水路の例が見られます。','鉢が満ちると底から水が出ます。','上に矢印がある貝に水が入ると、同じ色の貝の下から出ます。',
      '水を流してみよう','岩の両側を掘って水を分けよう','すべての鉢に水を満たそう','泉が詰まったよ。下を掘ろう','水が溜まったよ。下を掘るか水を戻そう','水が足りないよ。水を戻してみよう','咲いたよ！','砂丘が花でいっぱい！','砂をなぞって鉢まで掘ろう','一時停止中も掘れるよ','クリア','未解放'
    ],
    ko:[
      '모래 언덕의 샘','단계','게임 방법','모래를 드래그해 화분에 물을 주세요','물길 힌트 켜기 또는 끄기','한 획 취소','다시 파기','물 되돌리기','닫기','물 흘리기','일시 정지','계속','다음',
      '물길을 파고 물을 흘려보세요. 모든 화분에 물이 차면 꽃이 피어요.','황금 꽃봉오리에도 물을 주면 성공할 때 별을 받아요.','물을 되돌려도 물길은 남아요. 물이 흐를 때도 팔 수 있어요.','전구를 누르면 물길의 예를 볼 수 있어요.','화분이 가득 차면 바닥으로 물이 나와요.','위에 화살표가 있는 조개에 물이 들어가면 같은 색 조개 아래로 나와요.',
      '물을 흘려 꽃을 피워 보세요','바위 양쪽을 파서 물길을 나누세요','모든 화분을 채우세요','샘이 막혔어요. 아래를 파세요','물이 고였어요. 아래를 파거나 물을 되돌리세요','물이 부족해요. 물을 되돌려 보세요','꽃이 피었어요!','모래 언덕에 꽃이 가득해요!','드래그해 화분까지 물길을 파세요','멈춘 동안에도 팔 수 있어요','완료','잠김'
    ],
    fr:[
      'Sources des dunes','Niveaux','Règles','Glissez pour creuser vers les pots','Afficher ou masquer une piste','Annuler le dernier trait','Recommencer','Récupérer','Fermer','Arroser','Pause','Reprendre','Suite',
      'Creusez puis libérez l’eau. Remplissez chaque pot pour voir éclore les fleurs.','Arrosez aussi le bouton doré pour gagner une étoile en fin de niveau.','Récupérez l’eau sans effacer vos canaux. Vous pouvez aussi creuser pendant que l’eau coule.','Touchez l’ampoule pour voir un trajet possible.','L’eau ressort par le bas des pots pleins.','L’eau entre dans le coquillage sous la flèche et ressort sous celui de même couleur.',
      'Touchez Arroser pour libérer l’eau','Creusez des deux côtés du rocher','Remplissez chaque pot','Source bouchée. Creusez dessous.','Eau bloquée. Creusez ou récupérez l’eau.','Pas assez d’eau. Récupérez-la.','En fleurs !','Toutes les dunes sont fleuries !','Glissez pour creuser vers les pots','En pause · Vous pouvez creuser','Terminé','Verrouillé'
    ],
    de:[
      'Dünenquellen','Level','Spielanleitung','Ziehe eine Rinne zu den Töpfen','Lösung ein- oder ausblenden','Letzten Strich zurücknehmen','Neu beginnen','Zurück','Schließen','Gießen','Pause','Weiter','Weiter',
      'Grabe Rinnen und lass das Wasser fließen. Fülle alle Töpfe, damit die Blumen blühen.','Gieße auch die goldene Knospe für einen Stern am Ende des Levels.','Hole das Wasser zurück und behalte die Rinnen. Du kannst auch graben, während das Wasser fließt.','Die Glühbirne zeigt einen möglichen Weg.','Aus vollen Töpfen fließt das Wasser unten heraus.','Von der Muschel unter dem Pfeil zur gleichfarbigen Muschel.',
      'Tippe auf Gießen','Grabe an beiden Seiten des Felsens','Fülle alle Töpfe','Quelle verstopft. Grabe tiefer.','Stau! Grabe tiefer oder hole das Wasser zurück.','Zu wenig Wasser. Hol es zurück.','Es blüht!','Alle Dünen blühen!','Ziehe eine Rinne zu jedem Topf','Pause · Graben ist möglich','Geschafft','Gesperrt'
    ],
    es:[
      'Manantial de las dunas','Niveles','Cómo jugar','Desliza para cavar hacia las macetas','Mostrar u ocultar una ruta','Deshacer el último trazo','Reiniciar','Recuperar','Cerrar','Regar','Pausa','Seguir','Siguiente',
      'Cava canales y suelta el agua. Llena cada maceta para que broten las flores.','Riega también el capullo dorado para ganar una estrella al terminar.','Recupera el agua sin borrar los canales. Puedes cavar mientras corre el agua.','Toca la bombilla para ver una posible ruta.','El agua sale por debajo de las macetas llenas.','El agua entra por la concha bajo la flecha y sale por debajo de la del mismo color.',
      'Pulsa Regar para soltar el agua','Cava a ambos lados de la roca','Llena todas las macetas','Manantial obstruido. Cava debajo.','Agua estancada. Cava o recupera el agua.','Falta agua. Recupérala para reintentar.','¡Han florecido!','¡Todas las dunas en flor!','Desliza para cavar hacia cada maceta','En pausa · Puedes cavar','Superado','Bloqueado'
    ],
    'pt-BR':[
      'Nascentes nas dunas','Fases','Como jogar','Arraste para cavar até os vasos','Mostrar ou ocultar uma rota','Desfazer o último traço','Recomeçar','Recuperar','Fechar','Regar','Pausar','Continuar','Próxima',
      'Cave canais e solte a água. Encha cada vaso para as flores desabrocharem.','Regue também o botão dourado para ganhar uma estrela ao concluir a fase.','Recupere a água sem apagar os canais. Você pode cavar enquanto a água corre.','Toque na lâmpada para ver um caminho possível.','A água sai pelo fundo dos vasos cheios.','A água entra na concha sob a seta e sai por baixo da concha da mesma cor.',
      'Toque em Regar para soltar a água','Cave dos dois lados da pedra','Encha todos os vasos','Nascente bloqueada. Cave mais fundo.','Água parada. Cave ou recupere a água.','Faltou água. Recupere e tente de novo.','Floresceram!','Todas as dunas floriram!','Arraste para cavar até cada vaso','Pausa · Você ainda pode cavar','Concluída','Bloqueada'
    ]
  };
  BooplandI18n.register('sand-springs',Object.fromEntries(Object.entries(catalogue).map(([lang,row])=>
    [lang,Object.fromEntries(keys.map((key,i)=>[key,row[i]]))])));
}
