(() => {
  const langs=['zh-CN','en','ja','ko','fr','de','es','pt-BR'];
  const messages=Object.fromEntries(langs.map(l=>[l,{}]));
  const lines={
    title:'弹珠变身赛|Marble Shift|変身ビー玉レース|변신 구슬 레이스|Billes en course|Kugelrennen|Carrera de canicas|Corrida de bolinhas',
    start:'开跑|Race|スタート|출발|Départ|Start|Correr|Largar',
    help:'怎么玩|How to race|遊び方|게임 방법|Comment jouer|So geht’s|Cómo jugar|Como jogar',
    pause:'暂停|Pause|一時停止|일시 정지|Pause|Pause|Pausa|Pausar',
    paused:'中场休息|Race paused|レース中断|일시 정지|En pause|Rennpause|En pausa|Pausa',
    close:'关闭|Close|閉じる|닫기|Fermer|Schließen|Cerrar|Fechar',
    retry:'重跑|Retry|もう一度|다시 달리기|Rejouer|Neustart|Reintentar|Repetir',
    resume:'继续|Resume|続ける|계속|Reprendre|Weiter|Seguir|Continuar',
    next:'下一站|Next track|次のコース|다음 코스|Piste suivante|Nächste Bahn|Otra pista|Próxima pista',
    tracks:'选赛道|Tracks|コース選択|코스 선택|Circuits|Strecken|Pistas|Pistas',
    map:'赛道与实时位置|Course and positions|コースと現在位置|코스와 현재 위치|Circuit et positions|Strecke und Positionen|Pista y posiciones|Pista e posições',
    hold:'按住|Hold|長押し|꾹 누르기|Maintenir|Halten|Mantén|Segure',
    release:'松开|Release|離す|손 떼기|Relâcher|Loslassen|Suelta|Solte',
    iron:'铁球 · 撞门下潜|Iron · Smash & dive|鉄で突破・潜水|쇠로 돌파 · 잠수|Fer · Briser, plonger|Eisen · Stoß & Tauchgang|Hierro · Rompe y baja|Ferro · Quebre e afunde',
    wood:'木球 · 漂浮上坡|Wood · Float & climb|木で浮く・上る|나무로 뜨기 · 오르기|Bois · Flotter, monter|Holz · Schwimmen & bergauf|Madera · Flota y sube|Madeira · Flutue e suba',
    ready:'红头带是你，抢先冲线！|You wear red. Finish first!|赤があなた。先にゴール！|빨간 띠가 나예요. 먼저 도착해요!|En rouge, arrive en tête !|Du trägst Rot. Gewinne das Rennen!|¡Eres rojo, llega primero!|Você de vermelho. Chegue primeiro!',
    gate:'按住撞门|Hold to smash|長押しで扉を壊す|꾹 눌러 문 부수기|Maintiens pour briser|Halten zum Durchbrechen|Mantén para romper|Segure para quebrar',
    float:'松开漂浮|Release to float|離して浮く|떼면 물 위로|Relâche pour flotter|Loslassen zum Schwimmen|Suelta para flotar|Solte para flutuar',
    dive:'按住潜入快道|Hold to dive for speed|長押しで水底の加速路へ|눌러서 물속 지름길로|Maintiens pour plonger|Halten für die Abkürzung|Mantén para sumergirte|Segure para mergulhar',
    climb:'松开爬坡|Release to climb|離して上る|떼고 오르기|Relâche en montée|Bergauf loslassen|Suelta al subir|Solte na subida',
    roll:'按住冲下坡|Hold downhill|下りは長押し|내리막에서 누르기|Maintiens en descente|Bergab halten|Mantén al bajar|Segure na descida',
    coast:'松开滑行|Release to coast|離して転がす|떼고 구르기|Relâche pour rouler|Loslassen und rollen|Suelta para rodar|Solte para rolar',
    finish:'终点就在前面！|Finish in sight!|ゴールはすぐそこ！|결승선이 보여요!|Dernière ligne droite !|Endspurt!|¡Última recta!|Reta final!',
    bonk:'按住再撞一次|Hold to hit again|長押しで再挑戦|눌러서 다시 돌파|Maintiens pour réessayer|Halten für zweiten Anlauf|Mantén y vuelve a golpear|Segure e bata de novo',
    boost:'加速！|Speed boost!|加速！|가속!|Accélération !|Temposchub!|¡Impulso!|Impulso!',
    smash:'破门！|Smashed!|突破！|돌파!|Brisé !|Durchbruch!|¡Derribada!|Quebrou!',
    won:'率先冲线！|First across!|１着！|1등이에요!|Victoire !|Gewonnen!|¡Ganaste!|Vitória!',
    lost:'对手先到了|Second place|２着|2등이에요|Deuxième place|Zweiter Platz|Segundo puesto|Segundo lugar',
    record:'个人新纪录|New personal best|自己ベスト更新|개인 신기록|Nouveau record|Neue Bestzeit|Nuevo récord|Novo recorde',
    aim:'再快 {gap} 秒就能追上|{gap} s behind|あと {gap} 秒|{gap}초 차이|Écart de {gap} s|{gap} s Rückstand|A {gap} s del rival|Diferença de {gap} s',
    you:'你|You|あなた|나|Toi|Du|Tú|Você',
    cpu:'对手|Rival|ライバル|상대|Rival|Gegner|Rival|Rival',
    best:'最佳|Best|ベスト|최고|Record|Bestzeit|Récord|Recorde',
    gold:'三星目标|3-star target|星３の目標|별 3개 목표|Objectif 3 étoiles|Ziel für 3 Sterne|Meta de 3 estrellas|Meta de 3 estrelas',
    goal:'红头带是你。弹珠自动前进，抢在绿头带前冲线。|You wear red. Roll automatically and beat the green racer to the flag.|赤があなた。自動で転がるので、緑より先にゴールしよう。|빨간 띠가 나예요. 자동으로 굴러가니 초록 띠보다 먼저 도착해요.|Tu portes le bandeau rouge. Tu roules tout seul. Double la bille verte !|Du trägst Rot und rollst von allein. Sei schneller als Grün!|Llevas la cinta roja y ruedas sin parar. ¡Adelanta al rival verde!|Você usa a faixa vermelha e rola sem parar. Passe o rival de verde!',
    keys:'按住赛道或空格变铁球，撞门、冲下坡。松开变木球，漂浮、爬坡。|Hold the track or Space for iron. Break gates and race downhill. Release for wood to float and climb.|画面かスペースを長押し。鉄で扉を壊して坂を下り、離すと木で浮いて坂を上る。|화면이나 스페이스바를 누르면 쇠구슬로 문을 깨고 내려가요. 떼면 나무로 떠오르고 올라가요.|Maintiens la piste ou Espace pour le fer en descente et face aux portes. Relâche pour flotter et monter en bois.|Bahn oder Leertaste halten für Eisen. Durchbrich Tore und rolle bergab. Loslassen für Holz im Wasser und bergauf.|Mantén la pista o Espacio para bajar y romper puertas con hierro. Suelta para flotar y subir con madera.|Segure a pista ou a barra de espaço para descer e quebrar portas com ferro. Solte para flutuar e subir com madeira.',
    flow:'黄色箭头能加速。按住下潜，松开上浮，抢到下一段快道。|Aim for gold arrows. Hold to dive or release to rise to the next boost.|黄色い矢印で加速。長押しで沈み、離して浮こう。|노란 화살표에서 가속해요. 눌러서 잠수하고 떼서 떠오르세요.|Vise les flèches dorées. Maintiens pour plonger ou relâche pour remonter.|Goldene Pfeile geben Tempo. Zum Tauchen halten, zum Auftauchen loslassen.|Las flechas doradas aceleran. Mantén para bucear y suelta para subir.|As setas douradas aceleram. Segure para afundar e solte para subir.',
    pb:'完赛、获胜、达到目标各得一星。紫色虚影重放你的最快一局。|One star each for finishing, winning and hitting the target. The violet ghost replays your best run.|完走、勝利、目標達成で星を１つずつ獲得。紫の影は自己ベスト。|완주, 우승, 목표 달성마다 별 하나씩! 보라색 잔상은 내 최고 기록이에요.|Une étoile par objectif atteint : finir, gagner et battre le chrono visé. Le fantôme violet rejoue ton record.|Je ein Stern fürs Ziel, den Sieg und die Zielzeit. Der lila Geist zeigt deine Bestzeit.|Una estrella por terminar, ganar y alcanzar la meta de tiempo. El fantasma violeta repite tu récord.|Uma estrela por terminar, vencer e atingir a meta de tempo. O fantasma roxo repete seu recorde.',
    memory:'本次进度仅保留在当前页面|Saved on this page only|このページ内のみ保存|이 페이지에서만 저장|Sauvegarde temporaire|Nur auf dieser Seite gespeichert|Solo se guarda en esta página|Salvo apenas nesta página',
    t0:'初次飞溅|First Splash|初しぶき|첫 물보라|Plouf !|Erste Welle|Chapuzón|Mergulho',
    t1:'连环门|Twin Gates|連続ゲート|연속 관문|Portes doubles|Doppeltor|Dos puertas|Dois portões',
    t2:'水底快线|Deep Run|水底の道|바닷길|Au fond|Tiefgang|Al fondo|Lá no fundo',
    t3:'波浪坡|Roller Hills|波の坂|물결 언덕|Vallons|Wellenbahn|Colinas|Colinas',
    t4:'沉浮湾|Bobber Bay|浮き沈み湾|둥실만|La baie|Bucht|Bahía|Baía',
    t5:'跃出水面|Breakwater|水面へ|수면 위로|La jetée|Auftauchen|Rompeolas|Quebra-mar',
    t6:'回旋流|Whirlpool|うず潮|소용돌이|Tourbillon|Strudel|Remolino|Redemoinho',
    t7:'锯齿岸|Zigzag|ジグザグ|지그재그|Zigzag|Zickzack|Zigzag|Zigue-zague',
    t8:'双潮汐|Twin Tides|二つの潮|두 조류|Deux marées|Gezeiten|Dos mareas|Duas marés',
    t9:'逆浪飞驰|Upstream|逆流|역류|À contre-flot|Gegenstrom|A contraflujo|Contrafluxo',
    t10:'深潜接力|Dive Relay|潜水リレー|잠수 릴레이|Relais|Tauchstaffel|Relevos|Revezamento',
    t11:'浪尖决赛|Grand Final|決勝戦|결승전|Finale|Finale|Gran final|Grande final'
  };
  for(const [key,row] of Object.entries(lines)) {
    const parts=row.split('|');
    langs.forEach((lang,i)=>{messages[lang][key]=parts[i]});
  }
  window.BooplandI18n?.register('marble',messages);
})();
