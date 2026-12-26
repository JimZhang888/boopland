(() => {
  'use strict';
  // Each row follows the site's zh-CN / en / ja / ko / fr / de / es / pt-BR order.
  const rows = {
    title:'鼯鼠送信|Flying Squirrel Post|モモンガ郵便|날다람쥐 우편배달|Le courrier du polatouche|Flughörnchenpost|Correo de la ardilla voladora|Correio do esquilo-voador',
    routes:'选择航线|Routes|コース選択|경로 선택|Parcours|Strecken|Rutas|Rotas',
    practice:'练习|Practice|練習|연습|Vol libre|Übung|Práctica|Treino',
    race:'竞速|Race|タイム走|기록 도전|Chrono|Zeitflug|Carrera|Corrida',
    sound:'开启音效|Sound on|効果音オン|효과음 켜기|Activer les sons|Ton an|Activar sonidos|Ativar sons',
    mute:'关闭音效|Mute|消音|효과음 끄기|Couper les sons|Ton aus|Silenciar|Silenciar',
    help:'飞行指南|Flight guide|飛び方|비행 안내|Guide de vol|Flugtipps|Guía de vuelo|Guia de voo',
    pause:'暂停|Pause|一時停止|일시 정지|Pause|Pause|Pausa|Pausa',
    start:'起飞|Fly|飛び立つ|출발|Décoller|Start|Volar|Voar',
    next:'下一站|Next stop|次の便|다음 역|Étape suivante|Weiter|Siguiente|Próxima',
    close:'关闭|Close|閉じる|닫기|Fermer|Schließen|Cerrar|Fechar',
    resume:'继续飞行|Resume|再開|계속하기|Reprendre|Weiterfliegen|Continuar|Continuar',
    again:'重新起飞|Restart|最初から|처음부터|Recommencer|Neustart|Reiniciar|Reiniciar',
    rewind:'回到检查点|Retry checkpoint|中継点に戻る|체크포인트에서 재시작|Revenir au relais|Ab Kontrollpunkt|Desde el control|Voltar ao marco',
    left:'左转|Turn left|左へ|왼쪽|À gauche|Nach links|Izquierda|Esquerda',
    right:'右转|Turn right|右へ|오른쪽|À droite|Nach rechts|Derecha|Direita',
    dive:'俯冲|Dive|急降下|급강하|Plonger|Sinken|Picar|Mergulhar',
    cargo:'重包裹|Parcel|重い荷物|무거운 소포|Colis lourd|Paket|Paquete|Encomenda',
    light:'信件|Letter|手紙|편지|Lettre|Brief|Carta|Carta',
    stamps:'邮票|Stamps|切手|우표|Timbres|Marken|Sellos|Selos',
    height:'高度与速度|Height and speed|高度と速度|높이와 속도|Altitude et vitesse|Höhe und Tempo|Altitud y velocidad|Altura e velocidade',
    best:'最快 {time} s|Best {time} s|ベスト {time} 秒|최고 {time}초|Record {time} s|Bestzeit {time} s|Récord {time} s|Recorde {time} s',
    newBest:'新纪录|New record|新記録|신기록|Nouveau record|Neuer Rekord|Nuevo récord|Novo recorde',
    objective:'左右滑动或按方向键，穿过邮筒前的红圈。|Drag sideways or use ← →. Fly through the red ring at the mailbox.|左右にドラッグか矢印キーで、ポストの赤い輪へ。|좌우로 끌거나 방향키를 눌러 우체통 앞 빨간 고리를 통과하세요.|Glisse ou utilise ← → pour traverser le cercle rouge de la boîte aux lettres.|Wische seitwärts oder nutze ← →. Flieg durch den roten Ring am Briefkasten.|Arrastra o usa ← → para cruzar el aro rojo del buzón.|Arraste ou use ← → para passar pelo aro vermelho da caixa de correio.',
    steer:'左右绕树，沿途收集三枚金邮票。|Dodge the trees and collect three gold stamps.|木をよけて金の切手を3枚集めよう。|나무를 피하며 금빛 우표 3장을 모으세요.|Évite les arbres et ramasse trois timbres dorés.|Weiche den Bäumen aus und sammle drei goldene Marken.|Esquiva los árboles y recoge tres sellos dorados.|Desvie das árvores e pegue três selos dourados.',
    tuck:'按住俯冲或空格键加速下降，松手滑翔。|Hold Dive or Space to descend faster. Release to glide.|急降下かスペースを長押しで加速。離すと滑空。|급강하나 스페이스바를 길게 눌러 하강하고 놓아서 활공하세요.|Maintiens Plonger ou Espace pour accélérer en descente. Relâche pour planer.|Halte Sinken oder die Leertaste zum Sturzflug. Loslassen zum Gleiten.|Mantén Picar o Espacio para bajar más rápido. Suelta para planear.|Segure Mergulhar ou Espaço para descer mais rápido. Solte para planar.',
    lift:'张翼穿过金色暖流中心，借风越过树梢。|Glide through the middle of the golden updraft to clear the canopy.|金色の上昇気流の中心で翼を広げ、木を越えよう。|황금빛 상승 기류 한가운데서 날개를 펴고 나무 위로 날아가세요.|Plane au cœur du courant doré pour passer au-dessus des arbres.|Gleite mittig durch den goldenen Aufwind über die Baumkronen.|Planea por el centro de la corriente dorada para superar los árboles.|Plane no centro da corrente dourada para passar sobre as árvores.',
    tunnel:'瞄准树洞中央。虚线预示松手后的航迹。|Aim for the hollow. Dots predict your path after you let go.|木の穴の中心へ。点線は手を離した後の進路。|나무 구멍 중앙을 노리세요. 점선은 손을 뗀 후의 경로예요.|Vise le creux de l’arbre. Les points indiquent ta trajectoire après le lâcher.|Ziele auf das Baumloch. Die Punkte zeigen den Gleitweg nach dem Loslassen.|Apunta al hueco. Los puntos indican tu rumbo al soltar los controles.|Mire no buraco. Os pontos mostram a rota ao soltar os controles.',
    weight:'包裹下沉更快，留意下一股暖流。|Parcels sink faster. Look for the next updraft.|荷物は沈みやすい。次の上昇気流を探そう。|소포는 더 빨리 내려가요. 다음 상승 기류를 찾으세요.|Un colis descend plus vite. Repère le prochain courant.|Pakete sinken schneller. Halte Ausschau nach Aufwind.|El paquete baja más rápido. Busca la siguiente corriente.|A encomenda desce mais rápido. Procure a próxima corrente.',
    lowWind:'先俯冲到金色虚线下，再松手乘风。|Dive below the gold rim, then release to ride the updraft.|金の点線より下で離すと上昇気流に乗れるよ。|황금 점선 아래로 급강하한 뒤 손을 떼세요.|Plonge sous le bord doré, puis relâche pour remonter.|Sinke unter die goldene Linie und lass los, um aufzusteigen.|Baja del borde dorado y suelta para subir con el aire.|Desça sob a linha dourada e solte para pegar a corrente.',
    fork:'暖流有两条，选邮票线或走捷径。|Two updrafts. Chase the stamps or take a shortcut.|上昇気流は2つ。切手を集める？近道をする？|기류가 둘이에요. 우표 길과 지름길 중에서 고르세요.|Deux courants. Suis les timbres ou prends un raccourci.|Zwei Aufwinde. Folge den Marken oder nimm die Abkürzung.|Dos corrientes. Sigue los sellos o toma un atajo.|Duas correntes. Siga os selos ou pegue um atalho.',
    cpRule:'慢速飞行，红圈容错更大。绿旗处自动记录，失误后可回退。|Slower flight and a larger delivery zone. Retry from green flags.|低速で判定も広め。緑の旗からやり直せるよ。|천천히 날고 배달 범위가 넓어요. 초록 깃발에서 다시 시작할 수 있어요.|Vol lent et cible plus large. Repars des drapeaux verts.|Langsamer Flug, größeres Ziel. An grünen Fahnen kannst du neu starten.|Vuelo lento y blanco más grande. Vuelve a las banderas verdes.|Voo lento e alvo maior. Recomece nas bandeiras verdes.',
    raceRule:'全速一程到底，挑战最快投递。前方虚影是你的最佳航迹。|Full speed, no retries midair. Race the ghost of your best flight.|全速で一発勝負。自己ベストの影と競争しよう。|최고 속도로 단번에 도전하세요. 내 최고 기록의 잔상과 겨뤄요.|Pleine vitesse, sans relais. Défie le fantôme de ton meilleur vol.|Volles Tempo ohne Rücksetzen. Flieg gegen deinen Rekordgeist.|A toda velocidad, sin controles. Compite contra tu mejor vuelo.|Velocidade máxima, sem marcos. Dispute com a sombra do seu melhor voo.',
    starsRule:'送达、集齐三枚邮票、命中内圈各得一星。|Earn a star for delivery, all three stamps and hitting the inner ring.|配達、切手3枚、内側の輪に命中で各1つ星。|배달, 우표 3장, 안쪽 고리 통과로 별을 하나씩 받아요.|Gagne une étoile pour la livraison, une pour les trois timbres et une pour le petit cercle.|Je ein Stern für Zustellung, alle drei Marken und den inneren Ring.|Una estrella por entregar, otra por los tres sellos y otra por el aro interior.|Uma estrela por entregar, outra pelos três selos e outra pelo aro interno.',
    gauge:'左侧标尺显示高度，绿色是下一目标的高度范围。|The left gauge shows height. Green marks the next target range.|左の高度計の緑色は次の目標の高さ。|왼쪽 고도계의 초록색은 다음 목표 높이예요.|À gauche, le vert marque la hauteur à viser.|Links siehst du deine Höhe. Grün zeigt den nächsten Zielbereich.|A la izquierda, el verde marca la altura objetivo.|À esquerda, o verde indica a altura do próximo alvo.',
    checkpoint:'已到检查点|Checkpoint|中継点を通過|체크포인트 통과|Relais atteint|Kontrollpunkt|Punto de control|Marco alcançado',
    glide:'松手滑翔|Release to glide|離して滑空|놓아서 활공|Relâche pour planer|Loslassen zum Gleiten|Suelta para planear|Solte para planar',
    rising:'乘风上升|Riding the updraft|上昇中|상승 중|En montée|Im Aufwind|En ascenso|Subindo',
    lower:'按住俯冲|Hold to dive|長押しで降下|길게 눌러 급강하|Maintiens pour plonger|Zum Sinken halten|Mantén para bajar|Segure para descer',
    avoid:'绕开树干|Steer clear|木をよけて|나무를 피하세요|Évite le tronc|Ausweichen|Esquiva el árbol|Desvie do tronco',
    aim:'飞进红圈|Aim for red|赤い輪へ|빨간 고리로|Vise le rouge|Zum roten Ring|Al aro rojo|Mire no aro',
    warm:'进入暖流|Find lift|上昇気流へ|기류로 진입|Vers le courant|Zum Aufwind|Busca la corriente|Busque a corrente',
    gate:'穿过树洞|Through the hollow|木の穴へ|나무 구멍으로|Passe dans le creux|Durchs Baumloch|Cruza el hueco|Passe pelo buraco',
    success:'顺利送达|Delivered|お届け完了|배달 완료|Courrier livré|Zugestellt|Entrega realizada|Entrega feita',
    centre:'命中内圈|Bullseye|中心に命中|정중앙|En plein centre|Volltreffer|En el centro|Na mosca',
    failed:'再飞一次|Try again|もう一度|다시 도전|Nouvel essai|Neuer Versuch|Otro intento|Tente de novo',
    ground:'提前落地了。少俯冲，沿途借暖流抬高。|You landed early. Dive less and look for lift.|途中で着地。降下を控えて上昇気流を使おう。|일찍 착지했어요. 덜 하강하고 기류를 타세요.|Atterrissage trop tôt. Plonge moins et cherche les courants.|Zu früh gelandet. Sinke weniger und suche Aufwind.|Tocaste tierra antes de tiempo. Baja menos y busca corrientes.|Pouso antecipado. Mergulhe menos e busque as correntes.',
    tree:'碰到树了。绕开树干，或乘风越过矮树。|You hit a tree. Steer around or soar over the low ones.|木に衝突。幹をよけるか低い木を越えよう。|나무에 부딪혔어요. 돌아가거나 낮은 나무 위로 날아가세요.|Arbre touché. Contourne les troncs ou survole les plus bas.|Ein Baum! Weiche aus oder flieg über niedrige Bäume.|Chocaste con un árbol. Rodéalo o vuela por encima si es bajo.|Você bateu numa árvore. Contorne ou passe por cima das mais baixas.',
    arch:'擦到洞边了。让虚线落在洞中央。|Clipped the rim. Line up the dots with the opening.|穴の縁に接触。点線を穴の中央に合わせよう。|가장자리에 닿았어요. 점선을 구멍 중앙에 맞추세요.|Bord touché. Aligne les points sur le creux.|Rand gestreift. Richte die Punkte auf die Mitte aus.|Rozaste el borde. Alinea los puntos con el hueco.|Você tocou a borda. Alinhe os pontos com a abertura.',
    high:'飞得太高，临近邮筒时轻按俯冲。|Too high. Tap Dive on approach.|高すぎたよ。ポストの前で少し降下しよう。|너무 높아요. 우체통 앞에서 살짝 급강하하세요.|Trop haut. Plonge brièvement à l’approche.|Zu hoch. Kurz vor dem Ziel etwas sinken.|Muy alto. Pica un poco al acercarte.|Muito alto. Mergulhe um pouco antes de chegar.',
    low:'差一点高度。接近暖流中心时松手。|Too low. Spread your wings in the updraft.|低すぎたよ。上昇気流の中心で翼を広げよう。|너무 낮아요. 기류 중앙에서 날개를 펴세요.|Trop bas. Ouvre les ailes dans le courant.|Zu tief. Breite im Aufwind die Flügel aus.|Muy bajo. Abre las alas en la corriente.|Muito baixo. Abra as asas na corrente.',
    side:'偏离了红圈。提前转向，对准邮筒。|Off to one side. Turn earlier and aim for the mailbox.|横にそれたよ。早めにポストの方へ曲がろう。|옆으로 빗나갔어요. 우체통 쪽으로 일찍 도세요.|Trop décalé. Tourne plus tôt vers la boîte.|Seitlich vorbei. Dreh früher zum Briefkasten ein.|Te desviaste. Gira antes hacia el buzón.|Passou de lado. Vire antes na direção da caixa.',
    temporary:'进度仅本次有效|This session only|今回のみ保存|이번 플레이만 저장|Session en cours|Nur diese Sitzung|Solo esta sesión|Só nesta sessão'
  };
  const names=[
    '初次投递|白桦弯道|低空信箱|金色暖流|空心橡树|榛果包裹|低谷入口|双风口|越过树冠|榛林长途|枫叶回廊|风中岔路|低飞穿林|最后一跃|枫谷急件|古木暗门|逆风双岭|松塔速递|三重气流|终点树屋',
    'First letter|Birch bend|Low mailbox|Golden lift|Hollow oak|Hazel parcel|Low valley|Twin winds|Above the canopy|Hazel express|Maple passage|Two paths|Low passage|Last leap|Maple express|Hidden gate|Twin ridges|Pine express|Three currents|Treetop post',
    '初めての配達|白樺のカーブ|低いポスト|金の上昇気流|木のうろ|ヘーゼル便|谷の入口|二つの風|梢を越えて|森の長旅|楓の回廊|風の分かれ道|低空飛行|最後の跳躍|楓の速達|古木の扉|二つの尾根|松ぼっくり便|三つの気流|樹上の家',
    '첫 배달|자작나무 굽이|낮은 우체통|황금 기류|참나무 구멍|개암 소포|계곡 입구|두 갈래 바람|나무 위로|긴 숲길|단풍 회랑|바람 갈림길|낮은 통로|마지막 도약|단풍 속달|고목의 문|두 능선|솔방울 속달|세 기류|나무 위 집',
    'Première lettre|Virage des bouleaux|Boîte basse|Courant doré|Chêne creux|Colis de noisettes|Vallée basse|Deux vents|Canopée|Noisetiers|Allée des érables|Bifurcation|Vol bas|Dernier bond|Érable express|Porte cachée|Deux crêtes|Pin express|Trois courants|Cabane postale',
    'Erster Brief|Birkenkurve|Tiefes Ziel|Goldener Wind|Hohle Eiche|Haselnusspaket|Taleingang|Zwei Winde|Baumkronen|Haselreise|Ahorngang|Gabelung|Tiefflug|Letzter Sprung|Ahornexpress|Geheimtor|Zwei Kämme|Zapfenpost|Drei Aufwinde|Baumhaus',
    'Primera carta|Curva de abedules|Buzón bajo|Aire dorado|Roble hueco|Avellanas|Entrada al valle|Dos vientos|Sobre las copas|Viaje largo|Pasaje de arces|Bifurcación|Vuelo bajo|Último salto|Arce exprés|Puerta oculta|Dos crestas|Pino exprés|Tres corrientes|Casa del árbol',
    'Primeira carta|Curva das bétulas|Caixa baixa|Ar dourado|Carvalho oco|Avelãs|Entrada do vale|Dois ventos|Acima das copas|Viagem longa|Passagem dos bordos|Bifurcação|Voo baixo|Último salto|Bordo expresso|Porta oculta|Duas cristas|Pinho expresso|Três correntes|Casa na árvore'
  ];
  const data={};
  BooplandI18n.languages.forEach(({code},i)=>{
    const group=data[code]={};
    for(const [key,row] of Object.entries(rows)) group[key]=row.split('|')[i];
    names[i].split('|').forEach((text,n)=>group['route'+n]=text);
  });
  BooplandI18n.register('glider-mail',data);
})();
