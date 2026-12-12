(() => {
  const keys = ('title|help|routes|queue|undo|hint|reset|close|next|again|win|all|gold|chain|on|off|first|follow|hidden|wait|stuck|rewind|blocked|choose|board|lane|rule1|rule2|rule3|rule4|rabbit|bear|cat|frog|panda|remain|done|perfect|resetAsk|cancel|continue').split('|');
  const rows = {
    'zh-CN': [
      '郊游小巴|怎么玩|选择班次|候车顺序|撤销|提示|重来|关闭|下一班|再玩一次|全员出发！|48 班全部出发！|金星班次|最多连发 {n} 辆|开启声音|关闭声音',
      '点前排的兔子车，接兔子上车|队首先上，满座发车|先调走挡在前面的车|给队首留个车位|车位已满，撤销换辆车吧|需要退回 {n} 步，点撤销|只能调每列最前面的车|试试亮起的这辆车|已上车 {n}/{total}|第 {i} 列，{name}，{n} 座',
      '点每列最前面的小巴，驶入空车位。|按队伍顺序上车。找头像相同的小巴，先到的车先坐满。点队伍看全员。|满座就发车。车位堵住时，可以撤销或看提示。|一次调车让 {n} 辆车连发，全程不用提示和撤销，赢得金星。',
      '兔子|小熊|小猫|青蛙|熊猫|等车中 · {n}|完成 {n} 班|金星 {n}|重新开始这班车？|取消|继续'
    ],
    en: [
      'Picnic Bus|How to play|Choose a trip|Boarding order|Undo|Hint|Restart|Close|Next trip|Replay|All aboard!|All 48 trips complete!|Gold star|Best chain ×{n}|Turn sound on|Turn sound off',
      'Tap the bunny bus in front|First in line boards first. Full buses leave.|Move the bus in front to clear the way|Save a bay for the first in line|No free bays. Undo and try another bus.|Go back {n} moves with Undo|Only the front bus in each lane can move|Try the highlighted bus|On board {n}/{total}|Lane {i}, {name}, seats {n}',
      'Tap the front bus in a lane to send it to a free bay.|Match the face at the front of the line. Earlier buses fill first. Tap the line to see everyone.|Full buses leave. If the bays fill up, undo or ask for a hint.|Send off {n} buses in one move without using Undo or Hint on this trip to earn a gold star.',
      'Bunny|Bear|Cat|Frog|Panda|Waiting · {n}|Trips done · {n}|Gold stars · {n}|Restart this trip?|Cancel|Continue'
    ],
    ja: [
      '遠足バス|遊び方|便を選ぶ|乗る順番|戻す|ヒント|やり直す|閉じる|次の便|もう一度|全員出発！|全48便が出発！|金の星|最高 {n} 台連続|音をつける|音を消す',
      '手前のうさぎバスをタップ|列の先頭から乗車。満席で出発！|手前のバスを先に動かそう|先頭の子のために場所を空けよう|満車です。戻して別のバスを選ぼう|「戻す」で {n} 手戻ろう|動かせるのは各列の先頭だけ|光っているバスを選ぼう|乗車済み {n}/{total}|{i} 列目、{name}、{n} 席',
      '各列の先頭のバスをタップして、空いている乗り場へ。|先頭の子から同じ顔のバスに乗ります。先着のバスが優先。列をタップすると全員を確認できます。|満席で出発！詰まったら、戻すかヒントを使いましょう。|戻す・ヒントを使わず、ひと手で {n} 台を連続出発させると金の星！',
      'うさぎ|くま|ねこ|かえる|パンダ|待っている子 · {n}|クリア {n} 便|金の星 {n}|この便をやり直す？|キャンセル|続ける'
    ],
    ko: [
      '소풍 버스|게임 방법|회차 선택|탑승 순서|무르기|힌트|다시 시작|닫기|다음 차|다시 하기|모두 출발!|48회 모두 출발!|금별 획득|최대 연속 {n}대|소리 켜기|소리 끄기',
      '맨 앞 토끼 버스를 눌러요|줄 맨 앞부터 타고 만석이면 출발해요|앞을 막은 버스부터 옮겨요|첫 손님을 위해 자리를 남겨요|빈자리가 없어요. 무르고 다른 버스를 골라요|무르기로 {n}수 돌아가요|각 줄 맨 앞 버스만 움직여요|빛나는 버스를 골라요|탑승 {n}/{total}|{i}열, {name}, {n}석',
      '각 줄 맨 앞의 버스를 눌러 빈 승차장으로 보내세요.|줄 앞부터 같은 얼굴의 버스에 타요. 먼저 온 버스가 우선이에요. 줄을 누르면 모두 볼 수 있어요.|만석이면 출발해요. 막히면 무르기나 힌트를 써 보세요.|무르기와 힌트 없이 한 수에 {n}대를 출발시키면 금별을 받아요.',
      '토끼|곰|고양이|개구리|판다|대기 중 · {n}|완료 · {n}|금별 · {n}|처음부터 다시 할까요?|취소|계속'
    ],
    fr: [
      'Bus pique-nique|Comment jouer|Choisir un trajet|Ordre de montée|Annuler|Indice|Rejouer|Fermer|Trajet suivant|Rejouer|En route !|48 trajets terminés !|Étoile d’or|Meilleure série ×{n}|Activer le son|Couper le son',
      'Touche le bus lapin au premier rang|Chacun son tour. Les bus pleins partent.|Dégage le bus qui bloque le passage|Garde une place pour le premier de la file|Tout est occupé. Annule le dernier coup.|Annule {n} coups pour revenir en arrière|Seul le premier bus de chaque file peut partir|Essaie le bus en surbrillance|À bord {n}/{total}|File {i}, {name}, {n} places',
      'Touche le premier bus d’une file pour l’envoyer à un quai libre.|Chacun monte à son tour selon le dessin du bus. Le premier bus arrivé se remplit en priorité. Touche la file pour la voir en entier.|Un bus plein part. En cas de blocage, annule ou demande un indice.|Fais partir {n} bus en un coup, sans annuler ni demander d’indice de tout le trajet, pour gagner une étoile d’or.',
      'Lapin|Ours|Chat|Grenouille|Panda|En attente · {n}|Trajets réussis · {n}|Étoiles d’or · {n}|Recommencer ce trajet ?|Retour|Continuer'
    ],
    de: [
      'Picknickbus|Spielanleitung|Fahrt wählen|Reihenfolge|Zurück|Tipp|Neustart|Schließen|Weiter|Nochmal|Alle an Bord!|Alle 48 Fahrten geschafft!|Goldstern|Beste Serie ×{n}|Ton an|Ton aus',
      'Tippe vorn auf den Hasenbus|Der Reihe nach einsteigen. Volle Busse fahren ab.|Fahre zuerst den Bus davor weg|Halte einen Platz für das erste Tier frei|Alles belegt. Nimm einen Zug zurück.|Gehe mit „Zurück“ {n} Züge zurück|Nur der erste Bus jeder Reihe kann losfahren|Versuche den markierten Bus|An Bord {n}/{total}|Reihe {i}, {name}, {n} Sitze',
      'Tippe auf den ersten Bus einer Reihe, um ihn zu einem freien Platz zu schicken.|Die Tiere steigen der Reihe nach beim passenden Bild ein. Früher angekommene Busse haben Vorrang. Tippe für die Übersicht auf die Tiere.|Volle Busse fahren ab. Bei einem Stau hilft „Zurück“ oder ein Tipp.|Für einen Goldstern müssen {n} Busse in einem Zug abfahren. Spiele die ganze Fahrt ohne Tipp und ohne Zurücknehmen.',
      'Hase|Bär|Katze|Frosch|Panda|Wartend · {n}|Geschafft · {n}|Goldsterne · {n}|Fahrt neu beginnen?|Abbrechen|Weiter'
    ],
    es: [
      'Bus de excursión|Cómo jugar|Elige un viaje|Orden de subida|Deshacer|Pista|Reiniciar|Cerrar|Siguiente|Repetir|¡Todos a bordo!|¡48 viajes completos!|Estrella de oro|Mejor racha ×{n}|Activar sonido|Silenciar',
      'Toca el bus del conejo de la primera fila|Suben por orden. Al llenarse, el bus sale.|Mueve el bus que bloquea el paso|Guarda sitio para el primero de la fila|Sin sitio. Deshaz la última jugada.|Retrocede {n} jugadas con Deshacer|Solo se mueve el primer bus de cada fila|Prueba el bus iluminado|A bordo {n}/{total}|Fila {i}, {name}, {n} asientos',
      'Toca el primer bus de una fila para enviarlo a una parada libre.|Suben por orden según el dibujo. Se llena primero el bus que llegó antes. Toca la fila para verla entera.|Los buses llenos salen. Si te bloqueas, deshaz una jugada o pide una pista.|Haz salir {n} buses en una jugada y completa el viaje sin pistas ni deshacer para ganar una estrella de oro.',
      'Conejo|Oso|Gato|Rana|Panda|En espera · {n}|Viajes completos · {n}|Estrellas de oro · {n}|¿Reiniciar el viaje?|Cancelar|Continuar'
    ],
    'pt-BR': [
      'Ônibus de passeio|Como jogar|Escolha a viagem|Ordem de embarque|Desfazer|Dica|Reiniciar|Fechar|Próxima|Jogar de novo|Todos a bordo!|48 viagens concluídas!|Estrela de ouro|Melhor série ×{n}|Ativar som|Silenciar',
      'Toque no ônibus do coelho na frente|Embarque por ordem. O ônibus cheio parte.|Mova o ônibus que está na frente|Guarde uma vaga para o primeiro da fila|Sem vagas. Desfaça a última jogada.|Volte {n} jogadas com Desfazer|Só o primeiro ônibus de cada fila pode sair|Tente o ônibus destacado|A bordo {n}/{total}|Fila {i}, {name}, {n} lugares',
      'Toque no primeiro ônibus de uma fila para levá-lo a uma vaga livre.|Os bichos embarcam por ordem conforme a figura. O ônibus que chegou antes tem prioridade. Toque na fila para ver todos.|O ônibus cheio parte. Se travar, desfaça a jogada ou peça uma dica.|Faça {n} ônibus partirem em uma jogada e conclua a viagem sem dicas nem desfazer para ganhar uma estrela de ouro.',
      'Coelho|Urso|Gato|Sapo|Panda|Na fila · {n}|Viagens feitas · {n}|Estrelas de ouro · {n}|Reiniciar a viagem?|Cancelar|Continuar'
    ]
  };
  const catalog={};
  for(const [lang,parts] of Object.entries(rows)){
    const values=parts.join('|').split('|');
    catalog[lang]=Object.fromEntries(keys.map((key,i)=>[key,values[i]]));
  }
  BooplandI18n.register('picnic-bus',catalog);
})();
