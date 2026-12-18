(()=>{
  'use strict';
  const langs=['zh-CN','en','ja','ko','fr','de','es','pt-BR'];
  const dict=Object.fromEntries(langs.map(id=>[id,{}]));
  const words={
    title:'纸翼试飞场|Paper Wing Lab|紙飛行機の実験場|종이비행기 실험실|Avions en papier|Papierflieger-Labor|Alas de papel|Asas de papel',
    hangar:'机库|Hangar|格納庫|격납고|Hangar|Hangar|Hangar|Hangar',
    help:'试飞手册|Flight guide|飛行ガイド|비행 안내|Guide de vol|Flugtipps|Guía de vuelo|Guia de voo',
    close:'关闭|Close|閉じる|닫기|Fermer|Schließen|Cerrar|Fechar',
    fold:'折纸|Fold|折る|접기|Plier|Falten|Doblar|Dobrar',
    next:'下一关|Next|次へ|다음|Suite|Weiter|Siguiente|Próxima',
    hint:'提示|Hint|ヒント|힌트|Indice|Tipp|Pista|Dica',
    swipe:'向右划出飞机，划得越长越快|Swipe right. Longer throws are faster.|右に長くなぞるほど速く飛ぶ|오른쪽으로 길게 밀수록 빨라요|Glisse à droite. Plus le geste est long, plus ça va vite.|Länger nach rechts wischen für mehr Tempo.|Desliza a la derecha. Más largo, más veloz.|Deslize à direita. Quanto mais longo, mais rápido.',
    tasks:'试飞任务|Flights|課題|비행 과제|Missions|Aufträge|Misiones|Missões',
    free:'自由试飞|Free flight|自由飛行|자유 비행|Vol libre|Freiflug|Vuelo libre|Voo livre',
    distance:'距离|Distance|飛距離|거리|Distance|Weite|Distancia|Distância',
    time:'滞空|Airtime|滞空時間|체공|Durée|Flugzeit|Tiempo|Tempo',
    rings:'穿环|Hoops|輪くぐり|고리|Cerceaux|Ringe|Aros|Aros',
    land:'着陆|Land|着陸|착륙|Atterrir|Landung|Aterrizar|Pouso',
    launch:'投掷|Launch|飛ばす|날리기|Lancer|Werfen|Lanzar|Lançar',
    again:'再飞|Retry|もう一度|다시|Relancer|Nochmal|Repetir|Repetir',
    pause:'暂停|Pause|一時停止|정지|Pause|Pause|Pausa|Pausar',
    resume:'继续|Resume|再開|계속|Reprendre|Weiter|Seguir|Retomar',
    speed:'初速|Speed|初速|초속|Vitesse|Tempo|Velocidad|Velocidade',
    angle:'仰角|Angle|角度|각도|Angle|Winkel|Ángulo|Ângulo',
    paper:'纸张|Paper|紙|종이|Papier|Papier|Papel|Papel',
    wing:'翼宽|Width|翼幅|폭|Largeur|Breite|Ancho|Largura',
    tail:'尾翼|Tail|尾翼|꼬리|Queue|Heck|Cola|Cauda',
    nose:'机头折数|Folds|先の折り|접은 수|Plis|Falze|Pliegues|Dobras',
    clip:'回形针|Clips|クリップ|클립|Trombones|Klammern|Clips|Clipes',
    thin:'薄纸|Thin|薄紙|얇은 종이|Fin|Dünn|Fino|Fino',
    ruled:'信纸|Letter|便箋|편지지|Lettre|Brief|Carta|Carta',
    kraft:'牛皮纸|Kraft|クラフト|크라프트|Kraft|Kraft|Kraft|Kraft',
    calm:'静风|Calm|無風|무풍|Calme|Windstill|Calma|Calmaria',
    tailwind:'顺风|Tailwind|追い風|뒷바람|Vent arrière|Rückenwind|A favor|A favor',
    headwind:'逆风|Headwind|向かい風|맞바람|Vent de face|Gegenwind|En contra|Contra',
    rise:'上升气流|Updraft|上昇気流|상승 기류|Ascendance|Aufwind|Ascenso|Ascendente',
    sink:'下沉气流|Downdraft|下降気流|하강 기류|Descendance|Abwind|Descenso|Descendente',
    gust:'阵风|Gusts|突風|돌풍|Rafales|Böen|Ráfagas|Rajadas',
    ghost:'航迹|Trail|航跡|궤적|Tracé|Spur|Rastro|Rastro',
    previous:'上次|Last|前回|이전|Avant|Zuletzt|Anterior|Anterior',
    reset:'初始设计|Reset|初期設定|기본값|Réinitialiser|Zurücksetzen|Restablecer|Restaurar',
    save:'保存|Save|保存|저장|Sauver|Sichern|Guardar|Salvar',
    load:'取出|Use|使う|사용|Utiliser|Nutzen|Usar|Usar',
    compare:'对照|Compare|比較|비교|Comparer|Vergleich|Comparar|Comparar',
    replace:'覆盖？|Replace?|上書き？|덮어쓸까요?|Remplacer ?|Ersetzen?|¿Cambiar?|Substituir?',
    ok:'确定|OK|決定|확인|OK|OK|Aceptar|OK',
    best:'最佳|Best|最高|최고|Record|Rekord|Récord|Recorde',
    short:'飞短了|Too short|届かない|너무 짧아요|Trop court|Zu kurz|Falta distancia|Muito curto',
    over:'飞远了|Too far|飛びすぎ|너무 멀어요|Trop loin|Zu weit|Demasiado lejos|Muito longe',
    high:'过高|Too high|高すぎ|너무 높아요|Trop haut|Zu hoch|Muy alto|Muito alto',
    low:'过低|Too low|低すぎ|너무 낮아요|Trop bas|Zu niedrig|Muy bajo|Muito baixo',
    guide:'换个折法试试。宽翼利于滑翔，尾翼上翘可抬头，机头加折或夹回形针可压低机头。|Try wider wings for a long glide. Raise the tail to pitch up. Folds or clips lower the nose.|翼を広げて滑空。尾翼を上げると上向きに、先を折るかクリップを付けると下向きになるよ。|넓은 날개로 활공하세요. 꼬리를 올리면 기수가 들리고 접거나 클립을 달면 낮아져요.|Les ailes larges favorisent le vol plané. Relève la queue pour cabrer, plie le nez ou ajoute un trombone pour piquer.|Breite Flügel helfen beim Gleiten. Ein hohes Heck hebt die Nase, Falze oder Klammern senken sie.|Las alas anchas ayudan a planear. Levanta la cola para subir el morro. Los pliegues y clips lo bajan.|Asas largas ajudam a planar. Eleve a cauda para subir o nariz. Dobras ou clipes o abaixam.',
    manual:'右划投掷，长短定初速，方向定仰角。也可调好数值再投掷。点任务栏切换任务或自由试飞。|Swipe right to throw. Length sets speed and direction sets angle. Or tune the sliders and launch. Tap the goal to change missions or fly freely.|右になぞって飛ばそう。長さが速さ、方向が角度。スライダーでも調整可能。目標を押して課題や自由飛行を選ぼう。|오른쪽으로 밀어 던져요. 길이로 속도, 방향으로 각도를 정해요. 슬라이더도 가능해요. 목표를 눌러 과제나 자유 비행을 골라요.|Glisse vers la droite pour lancer. Longueur pour la vitesse, direction pour l’angle. Ou règle les curseurs. Touche le but pour choisir une mission ou le vol libre.|Wische nach rechts. Die Länge bestimmt das Tempo, die Richtung den Winkel. Oder nutze die Regler. Tippe auf das Ziel für Aufgaben oder Freiflug.|Desliza a la derecha. La longitud fija la velocidad y la dirección el ángulo. También puedes usar los controles. Toca el objetivo para elegir misión o vuelo libre.|Deslize para a direita. O comprimento define a velocidade e a direção define o ângulo. Ou use os controles. Toque na meta para escolher missão ou voo livre.',
    drag:'上下拖翼尖调宽，点机头折叠。|Drag the wing vertically to resize. Tap the nose to fold.|翼を上下に動かして幅を調整。機首を押して折ろう。|날개를 위아래로 움직여 폭을 조절하고 기수를 눌러 접어요.|Glisse l’aile verticalement pour l’élargir. Touche le nez pour le plier.|Ziehe den Flügel für die Breite hoch oder runter. Tippe zum Falten auf die Nase.|Arrastra el ala en vertical para ajustar el ancho. Toca el morro para doblarlo.|Arraste a asa na vertical para ajustar a largura. Toque no nariz para dobrar.',
    memory:'保存折法和投掷参数。对照会用当前风况重算所选航迹，显示为棕色虚线。|Save the plane and launch settings. Compare draws a dashed brown trail in the current wind.|設計と投げ方を保存。比較を選ぶと今の風での航跡が茶色の破線で出るよ。|설계와 던지기 설정을 저장해요. 비교하면 현재 바람의 경로가 갈색 점선으로 나와요.|Sauvegarde le modèle et le lancer. Compare pour voir le tracé brun en pointillé avec le vent actuel.|Sichere Entwurf und Wurf. Der Vergleich zeigt die braun gestrichelte Flugbahn im aktuellen Wind.|Guarda el diseño y el lanzamiento. Compara la trayectoria marrón discontinua con el viento actual.|Salve o modelo e o lançamento. Compare a trajetória tracejada marrom com o vento atual.',
    example:'一种三星方案|One three-star setup|星3つの例|별 3개 예시|Un exemple à 3 étoiles|Ein Beispiel für 3 Sterne|Ejemplo de tres estrellas|Exemplo de três estrelas',
    precision:'穿过全部圆环，越靠近环心星级越高。|Clear every hoop. Aim for the centers for more stars.|すべての輪を通ろう。中心に近いほど星が増えるよ。|모든 고리를 통과해요. 중심에 가까울수록 별이 늘어요.|Traverse tous les cerceaux. Vise le centre pour gagner des étoiles.|Fliege durch alle Ringe. Je näher an der Mitte, desto mehr Sterne.|Pasa por todos los aros. Cuanto más al centro, más estrellas.|Passe por todos os aros. Quanto mais perto do centro, mais estrelas.',
    volatile:'仅本次保留|Session only|今回のみ|이번에만 저장|Session uniquement|Nur diese Sitzung|Solo esta sesión|Só nesta sessão'
  };
  for(const [key,row] of Object.entries(words)){
    const values=row.split('|');
    if(values.length!==langs.length)throw new Error(key);
    langs.forEach((id,i)=>dict[id][key]=values[i]);
  }
  BooplandI18n.register('paper-wing-lab',dict);
})();
