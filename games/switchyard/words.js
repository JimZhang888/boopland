'use strict';
{
  const keys='title shifts help pause close speed go resume retry next again perfect win lose done arrive taps queue point start route twins target error budget play preview scoring choose grade R B Y G'.split(' ');
  const text={
    'zh-CN':[
      '小镇道岔','班次表','怎么玩','暂停','关闭','切换车速','发车','继续','重试','下一班','再试一次',
      '完美调度！','顺利收班','再来一趟吧','全线通车！',
      '送达 {n}/{total}','拨岔 {n}/{par}','来车顺序','道岔 {n}，通往{station}',
      '点黄箭头，送到同图案车站','车头到达黄箭头前拨岔','同图案的车站任选其一','送对 {n} 辆就过关','进错站了，注意车头方向','全送对，拨岔不超过 {n} 次',
      '点黄箭头改变路线。车头经过道岔时锁定方向。','按下方顺序来车。金色轨迹显示当前路线，可随时调慢车速。','送对 {n} 辆得一星。全对得两星，全对且拨岔最多 {par} 次得三星。',
      '选班次','{n} 星','花朵','水滴','星星','叶子'
    ],
    en:[
      'Town Switchyard','Timetable','How to play','Pause','Close','Change speed','Depart','Resume','Retry','Next train','Try again',
      'Perfect routing!','Shift complete','One more run?','All lines open!',
      'Delivered {n}/{total}','Switches {n}/{par}','Train order','Switch {n} to {station}',
      'Tap the arrow to match symbols','Switch before the engine arrives','Either matching stop works','Deliver {n} to pass','Wrong stop. Watch the engine','Match all in {n} switches or fewer',
      'Tap a yellow arrow to switch tracks before the engine reaches it.','Trains come in the order shown below. Gold marks the route. Slow down anytime.','Deliver {n} for one star. Match all for two, or match all in at most {par} switches for three.',
      'Pick a shift','{n} stars','flower','drop','star','leaf'
    ],
    ja:[
      '町の分岐線','時刻表','遊び方','一時停止','閉じる','速度変更','発車','再開','やり直す','次の便','もう一度',
      '完璧な運行！','運行完了','もう一度挑戦','全線開通！',
      '到着 {n}/{total}','切替 {n}/{par}','列車の順番','分岐 {n}、{station}行き',
      '黄色い矢印で同じ絵の駅へ','先頭が来る前に切り替えよう','同じ絵の駅ならどちらでもOK','{n} 台届ければクリア','別の駅です。先頭に注目','全台正解、切替は {n} 回以内',
      '黄色い矢印をタップして進路を切り替えます。先頭が通ると進路が決まります。','下の順番で列車が来ます。金色の線が進路です。いつでも減速できます。','{n} 台正解で星1つ。全台正解で星2つ。さらに切替が {par} 回以内なら星3つ。',
      '便を選ぶ','星 {n} 個','花','しずく','星','葉'
    ],
    ko:[
      '마을 기찻길','시간표','게임 방법','일시 정지','닫기','속도 변경','출발','계속','다시 시작','다음 운행','재도전',
      '완벽한 운행!','운행 완료','다시 도전해요','전 구간 개통!',
      '도착 {n}/{total}','전환 {n}/{par}','열차 순서','분기점 {n}, {station} 방면',
      '노란 화살표로 같은 그림의 역에 보내세요','기관차가 오기 전에 바꾸세요','같은 그림이면 어느 역이든 좋아요','{n}대 도착 시 통과','다른 역이에요. 기관차를 보세요','{n}회 이내로 모두 보내세요',
      '노란 화살표를 눌러 선로를 바꾸세요. 기관차가 지나가면 방향이 정해져요.','아래 순서로 열차가 와요. 금색 선이 경로를 보여 줘요. 언제든 속도를 줄일 수 있어요.','{n}대 성공하면 별 하나, 모두 성공하면 별 둘, {par}회 이내로 모두 성공하면 별 셋!',
      '운행 선택','별 {n}개','꽃','물방울','별','잎'
    ],
    fr:[
      'Aiguillages du village','Horaires','Comment jouer','Pause','Fermer','Changer de vitesse','Départ','Reprendre','Rejouer','Suite','Réessayer',
      'Trajet parfait !','Service terminé','On réessaie ?','Tout le réseau est ouvert !',
      'Arrivées {n}/{total}','Aiguillages {n}/{par}','Ordre des trains','Aiguillage {n} vers {station}',
      'Touchez la flèche pour associer les motifs','Aiguillez avant le passage de la loco','Même motif ? Les deux gares conviennent','{n} arrivées pour réussir','Mauvaise gare. Observez la loco','Sans faute en {n} gestes maximum',
      'Touchez la flèche jaune pour changer de voie avant le passage de la locomotive.','Les trains suivent l’ordre indiqué en bas. Le tracé doré montre la voie. Ralentissez à volonté.','{n} bonnes arrivées pour une étoile. Un sans-faute en vaut deux, et trois en {par} gestes maximum.',
      'Choisir un service','{n} étoiles','fleur','goutte','étoile','feuille'
    ],
    de:[
      'Kleine Weichenstadt','Fahrplan','Spielhilfe','Pause','Schließen','Tempo ändern','Abfahrt','Weiter','Neustart','Weiter','Noch mal',
      'Perfekt gestellt!','Schicht geschafft','Noch eine Fahrt?','Alle Strecken frei!',
      'Ankünfte {n}/{total}','Wechsel {n}/{par}','Zugfolge','Weiche {n} zu {station}',
      'Pfeil antippen und Symbole zuordnen','Vor der Lok die Weiche stellen','Beide passenden Bahnhöfe zählen','{n} richtige Ankünfte zum Bestehen','Falscher Bahnhof. Achte auf die Lok','Alle richtig mit höchstens {n} Wechseln',
      'Tippe auf einen gelben Pfeil, um die Weiche vor der Lok zu stellen.','Unten steht die Zugfolge. Gold zeigt den Fahrweg. Du kannst jederzeit langsamer fahren.','{n} richtige Ankünfte geben einen Stern. Alle richtig geben zwei, mit höchstens {par} Wechseln drei.',
      'Schicht wählen','{n} Sterne','Blume','Tropfen','Stern','Blatt'
    ],
    es:[
      'Vías del pueblo','Horarios','Cómo jugar','Pausa','Cerrar','Cambiar velocidad','Salida','Seguir','Reintentar','Siguiente','Otra vez',
      '¡Ruta perfecta!','Turno completado','¿Otra vuelta?','¡Todas las líneas abiertas!',
      'Llegadas {n}/{total}','Cambios {n}/{par}','Orden de trenes','Cambio {n} hacia {station}',
      'Toca la flecha para unir símbolos','Cambia antes de que llegue la locomotora','Valen ambas estaciones con el mismo símbolo','Acierta {n} para pasar','Estación incorrecta. Mira la locomotora','Todo correcto en {n} cambios o menos',
      'Toca la flecha amarilla para cambiar de vía antes de que pase la locomotora.','Los trenes llegan en el orden de abajo. La ruta se marca en dorado. Puedes ir más despacio.','Con {n} aciertos ganas una estrella. Si aciertas todos, dos. Con un máximo de {par} cambios y sin fallos, tres.',
      'Elegir turno','{n} estrellas','flor','gota','estrella','hoja'
    ],
    'pt-BR':[
      'Trilhos da vila','Horários','Como jogar','Pausa','Fechar','Mudar velocidade','Partir','Continuar','Reiniciar','Próximo','Tentar de novo',
      'Rota perfeita!','Turno concluído','Mais uma vez?','Todas as linhas abertas!',
      'Chegadas {n}/{total}','Trocas {n}/{par}','Ordem dos trens','Troca {n} para {station}',
      'Toque na seta para combinar símbolos','Troque antes que a locomotiva passe','As duas estações com o mesmo símbolo valem','Acerte {n} para passar','Estação errada. Veja a locomotiva','Acerte tudo em até {n} trocas',
      'Toque na seta amarela para mudar de via antes que a locomotiva passe.','Os trens vêm na ordem abaixo. O dourado mostra a rota. Diminua a velocidade quando quiser.','Com {n} acertos você ganha uma estrela. Sem erros, ganha duas. Sem erros e com até {par} trocas, ganha três.',
      'Escolher turno','{n} estrelas','flor','gota','estrela','folha'
    ]
  };
  for(const lang in text)text[lang]=Object.fromEntries(keys.map((k,i)=>[k,text[lang][i]]));
  const mix={'zh-CN':'本班换序',en:'Remix shift',ja:'順番を変える',ko:'순서 섞기',fr:'Mélanger',de:'Neu mischen',es:'Mezclar', 'pt-BR':'Misturar'};
  for(const lang in text)text[lang].mix=mix[lang];
  BooplandI18n.register('switchyard',text);
}
