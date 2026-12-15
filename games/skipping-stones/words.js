(() => {
  const languages=['zh-CN','en','ja','ko','fr','de','es','pt-BR'];
  const data={
    title:'打水漂|Skipping Stones|水切り|물수제비|Ricochets|Steine hüpfen|Saltos de piedra|Pedrinhas',
    help:'投石诀窍|How to throw|投げ方|던지는 법|Comment lancer|Wurftipps|Cómo lanzar|Como jogar',
    pause:'暂停|Pause|一時停止|일시 정지|Pause|Pause|Pausa|Pausa',
    resume:'继续|Resume|続ける|계속|Reprendre|Weiter|Continuar|Continuar',
    close:'关闭|Close|閉じる|닫기|Fermer|Schließen|Cerrar|Fechar',
    levels:'选关|Levels|ステージ|단계 선택|Niveaux|Levelwahl|Niveles|Fases',
    retry:'再投一次|Retry|もう一度|다시 던지기|Rejouer|Nochmal|Repetir|Repetir',
    free:'自由投掷|Free play|フリー|자유 모드|Jeu libre|Freies Spiel|Libre|Livre',
    next:'下一关|Next|次へ|다음|Suite|Weiter|Siguiente|Avançar',
    lake0:'荷花池|Lotus Pond|ハスの池|연꽃 연못|Étang aux lotus|Lotusteich|Estanque de lotos|Lago de lótus',
    lake1:'秋日溪流|Autumn Brook|秋の小川|가을 개울|Ruisseau d’automne|Herbstbach|Arroyo de otoño|Riacho de outono',
    lake2:'落日晚湖|Sunset Lake|夕暮れの湖|노을 호수|Lac au couchant|Abendsee|Lago del ocaso|Lago ao pôr do sol',
    tide:'青纹石|Blue vein|青すじ石|푸른 돌|Veine bleue|Blaustein|Veta azul|Veio azul',
    jade:'碧玉石|Jade|ひすい|옥돌|Jade|Jade|Jade|Jade',
    sun:'金沙石|Sunstone|砂金石|햇살돌|Solaire|Sonnenstein|Solar|Solar',
    type0:'平稳好瞄准|Steady aim|狙いやすい|안정적인 조준|Visée stable|Zielsicher|Puntería estable|Mira estável',
    type1:'弹跳多，转弯灵|More skips, tighter turns|よく跳ねて曲がる|많이 튀고 잘 휘어요|Rebonds et effet|Mehr Sprünge und Drall|Más saltos y giro|Mais saltos e giro',
    type2:'飞得远，弧线高|Long, high arcs|遠く高く飛ぶ|멀리 높이 날아요|Haut et loin|Hoch und weit|Alto y lejos|Alto e longe',
    lock:'过第 {n} 关解锁|Clear {n} to unlock|{n} 面クリアで解放|{n}단계 완료 시 해제|Termine le niveau {n}|Schaffe Level {n}|Supera el nivel {n}|Passe da fase {n}',
    got:'已解锁 {s}|Unlocked {s}|{s} を入手|{s} 획득|{s} débloqué|{s} freigeschaltet|{s} disponible|{s} disponível',
    once:'1 跳|1 skip|1 回|1회|1 rebond|1 Sprung|1 salto|1 salto',
    offset:'距圆心|Off center|中心から|중심 거리|Écart|Abstand|Desvío|Desvio',
    skips:'{n} 跳|{n} skips|{n} 回|{n}회|{n} rebonds|{n} Sprünge|{n} saltos|{n} saltos',
    ring:'触圈|Hit rings|輪に当てる|고리 맞히기|Toucher|Treffer|Aciertos|Acertos',
    sink:'沉入圈内|Sink in ring|輪で沈む|고리 안에 퐁당|Couler ici|Im Ring sinken|Hundir en aro|Afundar no aro',
    up:'向上划，松手投石|Swipe up and release|上にスワイプして放す|위로 밀고 놓으세요|Glisse vers le haut et lâche|Nach oben wischen und loslassen|Desliza arriba y suelta|Deslize para cima e solte',
    right:'向右划，松手投石|Swipe right and release|右にスワイプして放す|오른쪽으로 밀고 놓으세요|Glisse à droite et lâche|Nach rechts wischen und loslassen|Desliza a la derecha y suelta|Deslize à direita e solte',
    farther:'划得越长，投得越远|Longer swipes travel farther|長く引くほど遠くへ|길게 밀면 멀리 가요|Glisse plus loin pour gagner en portée|Länger wischen für mehr Weite|Desliza más para llegar más lejos|Deslize mais para ir mais longe',
    bow:'划弧加旋，多跳几次|Curve for spin and more skips|弧を描いて回転を加える|곡선으로 밀어 더 튕기세요|Trace une courbe pour plus de rebonds|Im Bogen wischen für mehr Sprünge|Traza una curva para más saltos|Faça uma curva para mais saltos',
    aim:'调方向，让白点落在圈内|Aim a white dot inside each ring|白い点を輪に合わせよう|흰 점을 고리 안에 맞춰요|Vise les cercles avec les points blancs|Weiße Punkte in die Ringe lenken|Pon un punto blanco en cada aro|Mire um ponto branco em cada aro',
    last:'让末尾的 × 停进双圈|Land the final × in the double ring|最後の × を二重の輪へ|마지막 × 를 겹고리 안에 놓아요|Place le × final dans le double cercle|Letztes × in den Doppelring lenken|Pon la × final en el aro doble|Ponha o × final no aro duplo',
    flow:'水流会推开石头|Current pushes the stone|流れで石がずれる|물살에 돌이 밀려요|Le courant dévie la pierre|Strömung lenkt den Stein ab|La corriente desvía la piedra|A corrente desvia a pedra',
    reverse:'13 m 后水流反向|Flow reverses past 13 m|13 m から逆流|13 m부터 반대 물살|Courant inversé après 13 m|Gegenstrom ab 13 m|Corriente inversa tras 13 m|Corrente inversa após 13 m',
    power:'力度|Power|強さ|힘|Force|Kraft|Fuerza|Força',
    angle:'角度|Angle|角度|각도|Angle|Winkel|Ángulo|Ângulo',
    spin:'旋转|Spin|回転|회전|Effet|Drall|Giro|Giro',
    cancel:'回到起点取消|Return to cancel|戻して取消|원점으로 오면 취소|Reviens pour annuler|Zurück zum Abbrechen|Vuelve para cancelar|Volte para cancelar',
    won:'过关啦|Cleared|クリア|성공|Réussi|Geschafft|Superado|Concluído',
    perfect:'金星到手|Gold star|金の星|금별 획득|Étoile d’or|Goldstern|Estrella de oro|Estrela de ouro',
    complete:'全 24 关完成|All 24 cleared|全24面クリア|24단계 완료|24 niveaux réussis|Alle 24 geschafft|24 niveles superados|24 fases concluídas',
    miss:'差一点|Try again|もう少し|다시 도전|Réessaie|Neuer Versuch|Otro intento|Tente de novo',
    best:'最佳|Best|最高|최고|Record|Rekord|Récord|Recorde',
    record:'新纪录|New best|新記録|신기록|Nouveau record|Neuer Rekord|Nuevo récord|Novo recorde',
    over:'划短一点，让石头早点下沉|Shorten the swipe to sink sooner|短く引いて早めに沈めよう|짧게 밀어 일찍 가라앉혀요|Glisse moins loin pour couler plus tôt|Kürzer wischen, um früher zu sinken|Acorta el trazo para hundir antes|Encurte o traço para afundar antes',
    how1:'从水面任意处起划。划得越长，力度越大，斜划可以瞄准。慢慢划也行，松手才投出，退回起点可取消。|Start anywhere on the water. Length sets power. Slant to aim. Take your time, release to throw or slide back to cancel.|水面のどこからでも、長く引くほど強く、斜めに引くと方向が変わるよ。ゆっくり狙って、放すと投げる。戻せば取り消し。|물 위 어디서나 길게 밀수록 세게 던져요. 비스듬히 조준하고 천천히 손을 떼세요. 시작점으로 돌아오면 취소돼요.|Pars où tu veux sur l’eau. La longueur donne la force, l’inclinaison la direction. Prends ton temps, lâche pour lancer ou reviens pour annuler.|Starte überall auf dem Wasser. Die Länge bestimmt die Kraft, die Richtung dein Ziel. Lass dir Zeit. Loslassen zum Werfen, zurück zum Abbrechen.|Empieza donde quieras sobre el agua. La longitud da fuerza y la inclinación apunta. Sin prisa, suelta para lanzar o vuelve para cancelar.|Comece em qualquer ponto da água. A distância dá força e a inclinação define a mira. Solte para lançar ou volte para cancelar, sem pressa.',
    how2:'手指绕个弯再回到瞄准线，石头会向鼓起的一侧旋，减速更慢。水流每跳推一次，速度不够就沉。|Bow out and back to your aim line. Spin bends the stone toward the bulge and saves speed. Current nudges each skip. Slow stones sink.|指で弧を描き、狙う線に戻ろう。膨らんだ側に曲がり、減速も抑えるよ。跳ねるたびに流され、遅くなると沈む。|곡선을 그렸다가 조준선으로 돌아오세요. 볼록한 쪽으로 휘며 속도가 유지돼요. 튈 때마다 물살이 밀고 느려지면 가라앉아요.|Reviens sur ta ligne après un arc. La pierre tourne du côté bombé et garde son élan. Le courant la pousse à chaque rebond. Trop lente, elle coule.|Zieh einen Bogen zurück zur Ziellinie. Der Stein dreht zur gewölbten Seite und bleibt länger schnell. Die Strömung schiebt bei jedem Sprung. Langsame Steine sinken.|Traza un arco y vuelve a la línea. La piedra gira hacia el lado abombado y pierde menos velocidad. La corriente la empuja en cada salto. Si va lenta, se hunde.|Faça uma curva e volte à linha. A pedra vira para o lado da curva e perde menos velocidade. A corrente a empurra a cada salto. Devagar, ela afunda.',
    how3:'白点是触水处，× 是下沉点。一次投中所有圈，双圈只收 ×。金星要点中每圈内半径，没圈时多跳 2 次或比距离目标多飞 4 m，有两项目标就都要达成。|White dots touch water, × sinks. Hit all rings in one throw. Double rings take only ×. For gold, hit the inner half of each ring or beat every listed goal by 2 skips or 4 m.|白点は着水、× は沈む場所。一投で全ての輪に当てよう。二重の輪は × のみ。金の星には各輪の内半径、輪がなければ各目標より2回、4 m多く。|흰 점은 물에 닿는 곳, × 는 가라앉는 곳이에요. 한 번에 모든 고리를 맞히세요. 겹고리는 × 만 돼요. 금별은 모든 고리의 안쪽 절반 또는 각 목표보다 2회, 4 m 더 달성하세요.|Points blancs au contact, × à la fin. Vise tous les cercles en un lancer. Cercle double uniquement avec ×. Pour l’or, vise la moitié centrale de chaque cercle ou dépasse chaque objectif de 2 rebonds ou 4 m.|Weiße Punkte zeigen Kontakte, × das Sinken. Triff alle Ringe mit einem Wurf. Doppelringe nur mit ×. Für Gold die innere Hälfte jedes Rings treffen oder jedes Ziel um 2 Sprünge bzw. 4 m überbieten.|Puntos blancos al tocar el agua, × al hundirse. Acierta todos los aros de un tiro. El doble solo admite ×. Para el oro, toca la mitad interior de cada aro o supera cada meta por 2 saltos o 4 m.|Pontos brancos tocam a água, × afunda. Acerte todos os aros de uma vez. O duplo só aceita ×. Para ouro, acerte a metade interna de cada aro ou supere cada meta por 2 saltos ou 4 m.'
  };
  const dict=Object.fromEntries(languages.map(lang=>[lang,{}]));
  for(const [key,row] of Object.entries(data)){
    const cells=row.split('|');
    languages.forEach((lang,i)=>dict[lang][key]=cells[i]);
  }
  window.BooplandI18n.register('skipping',dict);
})();