(() => {
  'use strict';
  const locales=['zh-CN','en','ja','ko','fr','de','es','pt-BR'];
  const rows={
    title:'画腿快跑|Scribble Legs|描いてダッシュ|그려서 달려!|Pattes en piste|Kritzelbeine|Patas a la carrera|Pernas de rabisco',
    mode:'玩法|Mode|モード|모드|Mode|Modus|Modo|Modo',
    free:'自由试跑|Free run|自由に走る|자유 달리기|Essai libre|Freier Lauf|Libre|Livre',
    timed:'距离挑战|45 s dash|45秒走|45초 도전|Défi 45 s|45 s Sprint|Reto 45 s|Desafio 45 s',
    race:'影子竞速|Ghost race|影と競走|그림자 경주|Fantôme|Geisterlauf|Fantasma|Fantasma',
    pause:'暂停|Pause|一時停止|일시 정지|Pause|Pause|Pausa|Pausa',
    restart:'重新开始|Restart|やり直す|다시 시작|Recommencer|Neustart|Reiniciar|Reiniciar',
    again:'再跑一次|Run again|もう一度|다시 달리기|Rejouer|Noch mal|Otra vez|De novo',
    resume:'继续跑|Resume|続ける|계속 달리기|Reprendre|Weiter|Seguir|Continuar',
    undo:'换回上一双腿|Swap to previous legs|前の脚に戻す|이전 다리로 교체|Pattes précédentes|Vorige Beine|Patas anteriores|Pernas anteriores',
    help:'怎么玩|How to play|遊び方|게임 방법|Comment jouer|Spielanleitung|Cómo jugar|Como jogar',
    scene:'小怪兽的跑道|Monster track|モンスターのコース|몬스터의 코스|Piste du monstre|Monsterbahn|Pista del monstruo|Pista do monstrinho',
    pad:'画腿区，松手换腿|Draw legs here. Release to switch.|脚を描いて離すと交換|다리를 그리고 떼면 교체|Dessine ici et relâche pour changer|Beine zeichnen und loslassen|Dibuja y suelta para cambiar|Desenhe e solte para trocar',
    draw:'画一笔，松手就跑|Draw a line to run|ひと筆描いてスタート|한 줄 그려 출발!|Un trait pour partir|Zum Start zeichnen|Dibuja para correr|Desenhe para correr',
    redraw:'再画一笔，随时换腿|Redraw to switch legs|描き直して脚を交換|다시 그려서 교체|Redessine tes pattes|Neue Beine zeichnen|Dibuja otras patas|Redesenhe as pernas',
    round:'圆轮|Wheel|まる|바퀴|Roue|Rad|Rueda|Roda',
    triangle:'三角|Triangle|三角|세모|Triangle|Dreieck|Triángulo|Triângulo',
    long:'长腿|Stride|長脚|긴 다리|Échasse|Stelze|Zanco|Perna',
    hook:'弯钩|Hook|かぎ|갈고리|Crochet|Haken|Gancho|Gancho',
    ready:'给我画双腿吧！|Draw me legs!|脚を描いて！|다리를 그려 줘!|Des pattes, vite !|Zeichne mir Beine!|¡Dibuja mis patas!|Desenhe minhas pernas!',
    try:'也可以直接选腿形|Or tap a shape|見本を押してもOK|모양을 눌러도 돼요|Ou touche une forme|Oder wähle eine Form|O toca una forma|Ou toque em uma forma',
    startTimed:'45 秒跑多远？|How far in 45 s?|45秒で何m？|45초에 몇 m?|En 45 secondes|Wie weit in 45 s?|¿Cuánto en 45 s?|Até onde em 45 s?',
    startRace:'80 米影子赛|80 m ghost race|影と80m走|그림자와 80 m|Course de 80 m|80 m Geisterlauf|Carrera de 80 m|Corrida de 80 m',
    seed:'先来追上示范影子|Chase the guide|お手本を追おう|시범 주자를 따라가요|Rattrape le guide|Hol den Geist ein|Alcanza al guía|Alcance o guia',
    best:'最佳 {value}|Best {value}|最高 {value}|최고 {value}|Record {value}|Rekord {value}|Récord {value}|Recorde {value}',
    ghost:'影子 {value}|Ghost {value}|影 {value}|그림자 {value}|Fantôme {value}|Geist {value}|Fantasma {value}|Fantasma {value}',
    grass:'草地|Grass|草原|잔디|Herbe|Wiese|Hierba|Grama',
    step:'台阶|Steps|階段|계단|Marches|Stufen|Escalones|Degraus',
    mud:'泥潭|Mud|ぬかるみ|진흙|Boue|Schlamm|Barro|Lama',
    ice:'冰面|Ice|氷|얼음|Glace|Eis|Hielo|Gelo',
    gap:'沟壑|Gap|谷間|골짜기|Fossé|Graben|Zanja|Vala',
    tunnel:'窄隧道|Low tunnel|トンネル|좁은 터널|Tunnel bas|Tunnel|Túnel bajo|Túnel baixo',
    grassTip:'集齐 3 星就加速|3 stars → boost|星3つで加速|별 3개로 가속|3 étoiles → turbo|3 Sterne → Schub|3 estrellas → turbo|3 estrelas → turbo',
    stepTip:'画个钩，勾住高处|Hook the edge|かぎで登ろう|갈고리로 올라요|Accroche le bord|Haken fürs Klettern|Usa un gancho|Use o gancho',
    mudTip:'试试宽脚掌|Try a wide foot|幅広の脚で進もう|발을 넓게 그려요|Élargis tes pieds|Breite Füße helfen|Prueba pies anchos|Use pés largos',
    iceTip:'留住冲刺的惯性|Glide with speed|勢いで滑ろう|속도를 유지해요|Garde ton élan|Schwung nutzen|Toma impulso|Pegue impulso',
    gapTip:'长腿大步跨过去|Try longer legs|長い脚でまたごう|긴 다리로 건너요|Allonge les pattes|Lange Beine helfen|Alarga las patas|Alongue as pernas',
    tunnelTip:'画个小圈，滚进去|Roll on a small loop|小さな輪で通ろう|작은 원을 그려요|Fais un petit rond|Kleines Rad malen|Haz un aro pequeño|Faça um aro pequeno',
    boost:'三星加速！|Star boost!|星で加速！|별 가속!|Turbo étoilé !|Sternenschub!|¡Turbo estelar!|Turbo estelar!',
    fall:'再试试长腿！|Try a longer leg!|長い脚で再挑戦！|긴 다리로 다시!|Essaie de longues pattes !|Nimm längere Beine!|¡Prueba patas largas!|Use pernas compridas!',
    record:'新纪录！|New best!|新記録！|신기록!|Nouveau record !|Neuer Rekord!|¡Nuevo récord!|Novo recorde!',
    timeUp:'时间到！|Time’s up!|タイムアップ！|시간 종료!|Terminé !|Zeit um!|¡Tiempo!|Tempo esgotado!',
    win:'超过影子了！|You beat the ghost!|影に勝った！|그림자를 이겼어요!|Fantôme battu !|Geist besiegt!|¡Ganaste al fantasma!|Venceu o fantasma!',
    finish:'跑到终点啦！|Finish!|ゴール！|도착!|Arrivée !|Im Ziel!|¡Meta!|Chegada!',
    saved:'接着上次跑？|Continue your run?|前回の続きから？|이어서 달릴까요?|Reprendre la course ?|Lauf fortsetzen?|¿Seguir la carrera?|Continuar a corrida?',
    change:'开始新一局？|Start a new run?|新しく走る？|새로 시작할까요?|Nouvelle course ?|Neuen Lauf starten?|¿Nueva carrera?|Nova corrida?',
    start:'开始新一局|New run|最初から|새 게임|Nouvelle course|Neuer Lauf|Nueva carrera|Nova corrida',
    ok:'知道了|Got it|わかった|확인|Compris|Verstanden|Entendido|Entendi',
    guide1:'在点阵纸上画一笔，松手出发。开口的线从起笔处长出两条腿，闭合的圈会像轮子一样滚。|Draw on the dotted paper and release. An open line makes two legs pivot at your first point. A loop rolls like a wheel.|点のある紙に描いて離そう。線なら始点を軸に脚が2本、輪なら車輪になるよ。|점선 종이에 그리고 떼세요. 열린 선은 시작점에서 두 다리로 돌아가고 닫힌 선은 바퀴가 돼요.|Trace un trait sur le papier puis relâche. Deux pattes tournent autour du point de départ. Une boucle forme une roue.|Zeichne und lass los. Zwei Beine drehen sich um den Anfang der Linie. Eine geschlossene Form rollt wie ein Rad.|Dibuja en el papel y suelta. Dos patas giran desde el primer punto. Si cierras la línea, rueda.|Desenhe no papel e solte. Duas pernas giram a partir do primeiro ponto. Um traço fechado vira roda.',
    guide2:'跑动中重画，或轻点示例换腿。三角能翻台阶，长腿跨沟，小圈钻隧道。每捡 3 颗星就能冲刺。|Redraw or tap a shape as you run. Try triangles on steps, long legs for gaps and little wheels in tunnels. Every 3 stars give a boost.|走りながら描き直すか、見本を押して交換。階段は三角、谷は長脚、トンネルは小さな輪。星3つで加速！|달리면서 다시 그리거나 모양을 누르세요. 계단은 세모, 골짜기는 긴 다리, 터널은 작은 원! 별 3개마다 가속해요.|Redessine ou touche une forme. Essaie un triangle dans les marches, de longues pattes au fossé et une petite roue dans le tunnel. 3 étoiles donnent un turbo.|Zeichne neu oder tippe auf eine Form. Dreiecke für Stufen, lange Beine für Gräben und kleine Räder für Tunnel. Je 3 Sterne geben Schub.|Redibuja o toca una forma. Usa triángulos en escalones, zancos en zanjas y ruedas pequeñas en túneles. Cada 3 estrellas ganas un turbo.|Redesenhe ou toque em uma forma. Use triângulos nos degraus, pernas longas nas valas e rodas pequenas nos túneis. A cada 3 estrelas, ganhe turbo.',
    guide3:'自由试跑不限时。挑战 45 秒内跑得最远，或在 80 米赛道追赶自己的最佳影子。首次对手是示范影子。|Run freely, go for distance in 45 seconds or race your best time over 80 m. A guide sets the pace on your first race.|自由に試すほか、45秒で距離に挑戦したり、80mで自己ベストの影と勝負。初回はお手本が走るよ。|자유롭게 달리거나 45초 거리 기록에 도전하세요. 80 m 경주의 첫 상대는 시범 주자, 그다음은 최고 기록의 그림자예요.|Cours librement, va le plus loin en 45 s ou défie ton record sur 80 m. Un guide court avec toi la première fois.|Lauf frei, schaff in 45 s möglichst viele Meter oder schlag deinen Rekord auf 80 m. Beim ersten Rennen läuft ein Vorbild mit.|Corre libremente, llega lejos en 45 s o supera tu récord en 80 m. En la primera carrera tendrás un guía.|Corra livremente, vá longe em 45 s ou bata seu recorde nos 80 m. Um guia corre com você na primeira vez.'
  };
  const dict={};
  locales.forEach((locale,i) => {
    dict[locale]={};
    for(const [key,row] of Object.entries(rows)) dict[locale][key]=row.split('|')[i];
  });
  window.BooplandI18n?.register('scribble',dict);
})();