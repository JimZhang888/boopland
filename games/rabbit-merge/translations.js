(() => {
const catalog = {
  'zh-CN': {
    name: '合成小兔', pageTitle: '合成小兔 · Boopland',
    description: '把小兔放进菜园，让两只一样的小兔碰一碰，合成更大一只。',
    scoreboard: '分数记录', score: '分数', best: '最高分', next: '下一只', growth: '成长图鉴',
    level: '{level} 级', unseen: '尚未达到 {level} 级', field: '菜园投放区', limit: '满篮线',
    firstMove: '两只一样的小兔，碰一碰就长大', drop: '投放小兔',
    mouse: '鼠标或方向键瞄准，点击或按空格投放', touch: '拖动瞄准，松手投放',
    sound: '音效', pause: '暂停', paused: '游戏暂停', resume: '继续游戏', help: '玩法说明', close: '关闭',
    helpDrop: '在菜园内点按，或拖动小兔到想放的位置再松手。键盘可用方向键和空格。',
    helpMerge: '同级小兔头碰头就会长大，耳朵可以互相穿过。连续合成最高得 5 倍分数。两只十级月亮兔相碰会离开篮子。',
    helpLimit: '兔头持续超过满篮线 2 秒，本局结束。刚投下的小兔有短暂宽限。',
    warning: '快满了，剩余 {seconds} 秒', blocked: '这里被挡住了，换个落点吧', moon: '两只月亮兔腾出了一片空地',
    over: '篮子装满啦', result: '本局 {score} 分，最高 {level} 级，最长 {chain} 连锁。', restart: '重新开始', again: '再玩一局'
  },
  en: {
    name: 'Bunny Merge', pageTitle: 'Bunny Merge · Boopland',
    description: 'Drop bunnies into the garden and let matching pairs bump into each other to grow.',
    scoreboard: 'Scores', score: 'Score', best: 'Best', next: 'Up next', growth: 'Growth chart',
    level: 'Level {level}', unseen: 'Level {level} not reached', field: 'Garden drop zone', limit: 'Fill line',
    firstMove: 'A matching pair grows into a bigger bunny', drop: 'Drop bunny',
    mouse: 'Aim with the mouse or arrows. Click or press Space to drop.', touch: 'Drag to aim, then release to drop.',
    sound: 'Sound effects', pause: 'Pause', paused: 'Game paused', resume: 'Resume', help: 'How to play', close: 'Close',
    helpDrop: 'Tap the garden, or drag to your spot and release. You can also aim with the arrow keys and drop with Space.',
    helpMerge: 'Matching bunnies grow when their heads touch. Ears pass through each other. Chains score up to 5× points. Two level-10 Moon Bunnies hop away.',
    helpLimit: 'If a bunny’s head stays above the fill line for 2 seconds, the round ends. New drops get a short grace period.',
    warning: 'Almost full · {seconds}s left', blocked: 'That spot is blocked. Try another.', moon: 'The Moon Bunnies made some room!',
    over: 'Basket full!', result: '{score} points · highest level {level} · longest chain {chain}', restart: 'Restart', again: 'Play again'
  },
  ja: {
    name: 'うさぎ合体', pageTitle: 'うさぎ合体 · Boopland',
    description: '菜園にうさぎを落として、同じうさぎをくっつけて大きく育てよう。',
    scoreboard: 'スコア記録', score: 'スコア', best: '最高点', next: '次のうさぎ', growth: '成長図鑑',
    level: 'レベル {level}', unseen: 'レベル {level} 未到達', field: '菜園の投下エリア', limit: '満杯ライン',
    firstMove: '同じうさぎがくっつくと大きくなるよ', drop: 'うさぎを落とす',
    mouse: 'マウスか矢印キーで狙い、クリックかスペースで落とす', touch: 'ドラッグで狙い、指を離して落とす',
    sound: '効果音', pause: '一時停止', paused: '一時停止中', resume: '再開', help: '遊び方', close: '閉じる',
    helpDrop: '菜園をタップするか、狙う場所までドラッグして離します。矢印キーで狙ってスペースキーで落とすこともできます。',
    helpMerge: '同じレベルのうさぎは頭がふれると合体します。耳はすり抜けます。連鎖の得点は最大5倍です。レベル10の月うさぎが出会うと2匹とも跳ねて去ります。',
    helpLimit: '頭が満杯ラインを2秒間越えると終了です。落としたばかりのうさぎには少し猶予があります。',
    warning: 'もうすぐ満杯 · あと{seconds}秒', blocked: 'ここには置けないよ。別の場所を狙おう。', moon: '月うさぎが跳ねて、かごに空きができたよ！',
    over: 'かごが満杯！', result: '{score}点 · 最高レベル {level} · 最大 {chain} 連鎖', restart: '最初から', again: 'もう一度'
  },
  ko: {
    name: '토끼 합치기', pageTitle: '토끼 합치기 · Boopland',
    description: '텃밭에 토끼를 떨어뜨려 똑같은 토끼끼리 만나게 하고 더 크게 키워요.',
    scoreboard: '점수 기록', score: '점수', best: '최고 점수', next: '다음 토끼', growth: '성장 도감',
    level: '{level}단계', unseen: '{level}단계 미도달', field: '텃밭 놓기 구역', limit: '한계선',
    firstMove: '같은 토끼끼리 만나면 더 커져요', drop: '토끼 놓기',
    mouse: '마우스나 방향키로 조준하고 클릭 또는 스페이스바로 놓아요.', touch: '끌어서 조준한 뒤 손을 떼세요.',
    sound: '효과음', pause: '일시 정지', paused: '일시 정지됨', resume: '계속하기', help: '게임 방법', close: '닫기',
    helpDrop: '텃밭을 누르거나 원하는 곳까지 끌어다 놓으세요. 방향키로 조준하고 스페이스바로 놓을 수도 있어요.',
    helpMerge: '같은 단계끼리 머리가 닿으면 커져요. 귀는 서로 통과해요. 연쇄 점수는 최대 5배예요. 10단계 달토끼 두 마리가 만나면 함께 뛰어나가요.',
    helpLimit: '토끼 머리가 한계선 위에 2초 동안 있으면 끝나요. 막 놓은 토끼에는 잠깐의 여유가 있어요.',
    warning: '곧 가득 차요 · {seconds}초 남음', blocked: '이곳은 막혔어요. 다른 곳을 골라 보세요.', moon: '달토끼가 뛰어나가 자리가 생겼어요!',
    over: '바구니가 가득 찼어요!', result: '{score}점 · 최고 {level}단계 · 최장 {chain}연쇄', restart: '다시 시작', again: '한 판 더'
  },
  fr: {
    name: 'Petits lapins', pageTitle: 'Petits lapins · Boopland',
    description: 'Lâchez les lapins dans le potager et faites se toucher deux lapins identiques pour les faire grandir.',
    scoreboard: 'Scores', score: 'Score', best: 'Record', next: 'Suivant', growth: 'Carnet de croissance',
    level: 'Niveau {level}', unseen: 'Niveau {level} pas encore atteint', field: 'Zone de jeu du potager', limit: 'Limite',
    firstMove: 'Deux lapins identiques forment un lapin plus grand', drop: 'Lâcher le lapin',
    mouse: 'Visez à la souris ou avec les flèches. Cliquez ou appuyez sur Espace.', touch: 'Glissez pour viser, puis relâchez.',
    sound: 'Effets sonores', pause: 'Pause', paused: 'Partie en pause', resume: 'Reprendre', help: 'Comment jouer', close: 'Fermer',
    helpDrop: 'Touchez le potager ou faites glisser le lapin jusqu’au point voulu. Au clavier, visez avec les flèches et lâchez avec Espace.',
    helpMerge: 'Deux lapins identiques fusionnent quand leurs têtes se touchent. Leurs oreilles se traversent. Les enchaînements rapportent jusqu’à 5 fois plus de points. Deux lapins lunaires de niveau 10 repartent ensemble.',
    helpLimit: 'La partie s’arrête si une tête dépasse la limite pendant 2 secondes. Les nouveaux lapins ont un court délai.',
    warning: 'Presque plein · encore {seconds} s', blocked: 'Cet endroit est bloqué. Essayez ailleurs.', moon: 'Les lapins lunaires ont libéré de la place !',
    over: 'Le panier est plein !', result: '{score} points · niveau max. {level} · meilleur enchaînement {chain}', restart: 'Recommencer', again: 'Rejouer'
  },
  de: {
    name: 'Hasen-Mix', pageTitle: 'Hasen-Mix · Boopland',
    description: 'Lass Häschen in den Gemüsegarten fallen. Treffen zwei gleiche aufeinander, wachsen sie zusammen.',
    scoreboard: 'Punktestand', score: 'Punkte', best: 'Rekord', next: 'Danach', growth: 'Wachstumsübersicht',
    level: 'Stufe {level}', unseen: 'Stufe {level} noch nicht erreicht', field: 'Spielfeld im Garten', limit: 'Fülllinie',
    firstMove: 'Zwei gleiche Häschen werden zu einem größeren', drop: 'Häschen fallen lassen',
    mouse: 'Mit Maus oder Pfeiltasten zielen. Klick oder Leertaste zum Loslassen.', touch: 'Zum Zielen ziehen und dann loslassen.',
    sound: 'Toneffekte', pause: 'Pause', paused: 'Spiel pausiert', resume: 'Weiterspielen', help: 'Spielanleitung', close: 'Schließen',
    helpDrop: 'Tippe in den Garten oder ziehe zum Ziel und lass los. Mit den Pfeiltasten kannst du zielen und mit der Leertaste loslassen.',
    helpMerge: 'Gleiche Häschen verschmelzen, wenn sich ihre Köpfe berühren. Die Ohren gleiten durcheinander. Ketten bringen bis zu fünffache Punkte. Zwei Mondhasen auf Stufe 10 hüpfen davon.',
    helpLimit: 'Bleibt ein Hasenkopf 2 Sekunden über der Fülllinie, endet die Runde. Für neue Häschen gilt eine kurze Schonfrist.',
    warning: 'Fast voll · noch {seconds} s', blocked: 'Dieser Platz ist belegt. Versuch es woanders.', moon: 'Die Mondhasen haben Platz gemacht!',
    over: 'Der Korb ist voll!', result: '{score} Punkte · höchste Stufe {level} · längste Kette {chain}', restart: 'Neu starten', again: 'Noch einmal'
  },
  es: {
    name: 'Conejitos', pageTitle: 'Conejitos · Boopland',
    description: 'Suelta conejitos en el huerto y junta dos iguales para que crezcan.',
    scoreboard: 'Puntuaciones', score: 'Puntos', best: 'Récord', next: 'Siguiente', growth: 'Guía de crecimiento',
    level: 'Nivel {level}', unseen: 'Nivel {level} sin alcanzar', field: 'Zona de juego del huerto', limit: 'Límite',
    firstMove: 'Dos conejitos iguales se vuelven uno más grande', drop: 'Soltar conejito',
    mouse: 'Apunta con el ratón o las flechas. Haz clic o pulsa Espacio.', touch: 'Arrastra para apuntar y suelta para dejarlo caer.',
    sound: 'Efectos de sonido', pause: 'Pausa', paused: 'Partida en pausa', resume: 'Continuar', help: 'Cómo jugar', close: 'Cerrar',
    helpDrop: 'Toca el huerto o arrastra el conejito y suéltalo donde quieras. También puedes apuntar con las flechas y soltar con Espacio.',
    helpMerge: 'Los conejitos iguales se unen al tocarse las cabezas. Las orejas se atraviesan. Las cadenas dan hasta 5 veces más puntos. Dos conejos lunares de nivel 10 se van juntos.',
    helpLimit: 'Si una cabeza queda 2 segundos por encima del límite, termina la ronda. Los recién soltados tienen un breve margen.',
    warning: 'Casi lleno · quedan {seconds} s', blocked: 'Ese sitio está ocupado. Prueba en otro lugar.', moon: '¡Los conejos lunares han hecho sitio!',
    over: '¡La cesta está llena!', result: '{score} puntos · nivel máximo {level} · cadena más larga {chain}', restart: 'Reiniciar', again: 'Jugar de nuevo'
  },
  'pt-BR': {
    name: 'Coelhinhos', pageTitle: 'Coelhinhos · Boopland',
    description: 'Solte coelhinhos na horta e junte dois iguais para que cresçam.',
    scoreboard: 'Pontuações', score: 'Pontos', best: 'Recorde', next: 'Próximo', growth: 'Guia de crescimento',
    level: 'Nível {level}', unseen: 'Nível {level} ainda não alcançado', field: 'Área de jogo da horta', limit: 'Limite',
    firstMove: 'Dois coelhinhos iguais viram um maior', drop: 'Soltar coelho',
    mouse: 'Mire com o mouse ou as setas. Clique ou aperte Espaço para soltar.', touch: 'Arraste para mirar e solte para deixar cair.',
    sound: 'Efeitos sonoros', pause: 'Pausar', paused: 'Jogo pausado', resume: 'Continuar', help: 'Como jogar', close: 'Fechar',
    helpDrop: 'Toque na horta ou arraste o coelhinho até o lugar desejado. No teclado, mire com as setas e solte com Espaço.',
    helpMerge: 'Coelhinhos iguais se juntam quando as cabeças se encostam. As orelhas passam umas pelas outras. Sequências dão até 5 vezes mais pontos. Dois coelhos lunares de nível 10 pulam para fora.',
    helpLimit: 'A partida acaba se uma cabeça ficar acima do limite por 2 segundos. Os recém-soltos têm um breve prazo.',
    warning: 'Quase cheio · faltam {seconds} s', blocked: 'Este espaço está ocupado. Tente outro.', moon: 'Os coelhos lunares abriram espaço!',
    over: 'A cesta está cheia!', result: '{score} pontos · nível máximo {level} · maior sequência {chain}', restart: 'Recomeçar', again: 'Jogar de novo'
  }
};
const keys = 'left right modes free quests daily b0 b1 b2 b3 choose start replace advance review won spent finished remaining step chain streak make L R dailyHelp rules detail aimHelp memory names counts reviewHelp newGoal wait prize'.split(' ');
const rows = {
  'zh-CN': [
    '向左微调|向右微调|换篮与挑战|自由投放|合成订单|每日同序|经典藤篮|双窝篮|抱抱篮|台阶篮',
    '试试订单与每日局|开始|开始将替换当前这局。|下一关|逐投复盘|订单完成！|投放次数用完了|今日成绩|剩 {n} 投|第 {n} 投',
    '同兔连升 {n} 级|连续 {n} 投有合成|合出 {n} 级|左侧合出 {n} 级|右侧合出 {n} 级',
    '每天同一篮、同一串 30 只。比比谁的连锁得分高。|依次完成订单，左右看相碰的中点。布垫会把兔子引向两侧或中间。|连升指同一只兔每次在 1.65 秒内再次合成。连续投放要求每投后、下一投前都有合成。最后一投等 4 秒结算。|圆圈预示首次接触，＋表示同级。移出篮框松手取消，两侧按钮微调。1.65 秒内再次合成可叠加倍率。',
    '无法存档，本次进度仅在当前页面保留。|糯米 蜜糖 肉桂 灰蓝 三叶草 花斑 薰衣草 雏菊 可可 月亮|遇见 {n} 次|最近 40 投内的投前画面和下一投前的合成结果。|订单完成|等待落稳|最少 {n} 投'
  ],
  en: [
    'Nudge left|Nudge right|Baskets & challenges|Free play|Orders|Daily|Classic|Twin nests|Cradle|Steps',
    'Try orders or the daily|Start|Starting replaces this round.|Next order|Review|Delivery complete!|Out of drops|Daily result|{n} left|Drop {n}',
    'Grow one bunny {n} times|Merge on {n} drops in a row|Make level {n}|Make level {n} on the left|Make level {n} on the right',
    'Same basket and 30 bunnies in the same order all day. Chain merges for a high score.|Fill orders in sequence. The midpoint of each pair determines the side. Cushions redirect bunnies.|For growth, merge the same bunny again within 1.65 s each time. For a streak, merge between each drop and the next. The final drop gets 4 s.|The circle predicts first contact. + marks a match. Release outside to cancel. Use the arrows to adjust. Merge again within 1.65 s to multiply points.',
    'Storage unavailable. Progress lasts only on this page.|Rice Honey Cinnamon Mist Clover Freckles Lavender Daisy Cocoa Moon|Seen {n} times|Up to 40 shots, with the view before each drop and merges until the next.|Order filled|Settling…|Best in {n} drops'
  ],
  ja: [
    '少し左へ|少し右へ|かごと挑戦|フリー|注文|今日の挑戦|定番のかご|双子の巣|ゆりかご|階段',
    '注文や今日の挑戦へ|開始|始めると今のプレイは終了します。|次の注文|振り返り|注文達成！|残り回数ゼロ|今日の結果|あと{n}回|{n}投目',
    '同じ子を{n}回成長|{n}投連続で合体|レベル{n}を作る|左でレベル{n}を作る|右でレベル{n}を作る',
    '同じ日はかごも30匹の順番も同じ。連鎖で高得点を目指そう。|注文は順番に。左右は2匹の中点で決まります。クッションで進む方向が変わります。|連続成長は同じ子が毎回1.65秒以内に再合体。連続投下では次を落とす前に毎回合体が必要です。最後の判定は4秒後。|丸は最初に当たる位置、＋は同レベル。枠外で離すとキャンセル。矢印で微調整。1.65秒以内の再合体で倍率アップ。',
    '保存できません。このページを離れると記録は消えます。|もち はちみつ シナモン かすみ クローバー ぶち ラベンダー デイジー ココア 月|出会い {n}回|直近40投まで。落とす直前の様子と次の投下までの合体を表示。|達成！|判定中…|最少{n}投'
  ],
  ko: [
    '왼쪽으로 조금|오른쪽으로 조금|바구니와 도전|자유 모드|주문|오늘의 도전|기본 바구니|쌍둥이 둥지|요람|계단',
    '주문과 오늘의 도전|시작|시작하면 현재 판이 종료돼요.|다음 주문|다시 보기|주문 완료!|기회를 다 썼어요|오늘의 결과|{n}회 남음|{n}번째',
    '한 마리 {n}번 성장|{n}회 연속 합치기|{n}단계 만들기|왼쪽에서 {n}단계 만들기|오른쪽에서 {n}단계 만들기',
    '하루 동안 같은 바구니에 30마리가 같은 순서로 나와요. 연쇄로 높은 점수를 노리세요.|순서대로 주문을 완성하세요. 두 마리의 중간 지점으로 좌우를 정해요. 쿠션에 닿으면 방향이 바뀌어요.|연속 성장은 같은 토끼가 매번 1.65초 안에 다시 합쳐져야 해요. 연속 투하는 매번 다음 토끼를 놓기 전에 합쳐야 해요. 마지막에는 4초 기다려요.|원은 처음 닿는 위치, ＋는 같은 단계예요. 밖에서 놓으면 취소해요. 화살표로 조정하고 1.65초 안에 다시 합쳐 배율을 높여요.',
    '저장할 수 없어요. 페이지를 나가면 기록이 사라져요.|찰떡 꿀 시나몬 안개 클로버 얼룩 라벤더 데이지 코코아 달|{n}번 만남|최근 40회까지 놓기 전 모습과 다음에 놓기 전까지의 합치기를 보여 줘요.|주문 성공|기다려요…|최소 {n}회'
  ],
  fr: [
    'Un peu à gauche|Un peu à droite|Paniers et défis|Libre|Commandes|Défi du jour|Classique|Deux nids|Berceau|Marches',
    'Commandes et défi du jour|Jouer|Jouer remplacera la partie en cours.|Suite|Revoir|Livraison réussie !|Plus de lapins|Résultat du jour|Reste : {n}|Lancer {n}',
    'Faire grandir un lapin {n} fois|Fusion sur {n} lancers de suite|Former le niveau {n}|Niveau {n} à gauche|Niveau {n} à droite',
    'Même panier et même ordre des 30 lapins toute la journée. Visez le record !|Suivez les commandes dans l’ordre. Le milieu de la paire détermine le côté. Les coussins dévient les lapins.|Croissance : le même lapin doit fusionner à nouveau sous 1,65 s à chaque fois. Série : une fusion entre chaque lancer et le suivant. Dernier lancer : 4 s.|Le cercle indique le premier contact, le + une paire possible. Relâchez hors du cadre pour annuler. Ajustez avec les flèches. Fusionnez sous 1,65 s pour multiplier les points.',
    'Sauvegarde indisponible. La progression dure le temps de cette page.|Riz Miel Cannelle Brume Trèfle Tacheté Lavande Pâquerette Cacao Lune|Rencontres : {n}|Les 40 derniers lancers au plus, avec la vue avant chaque lancer et les fusions avant le suivant.|Commande livrée|En attente…|Record : {n} lancers'
  ],
  de: [
    'Etwas nach links|Etwas nach rechts|Körbe und Aufgaben|Freies Spiel|Aufträge|Tagesrunde|Klassisch|Doppelnest|Wiege|Stufen',
    'Aufträge und Tagesrunde|Start|Der Start ersetzt die laufende Runde.|Weiter|Rückblick|Auftrag erfüllt!|Keine Würfe übrig|Tagesergebnis|Noch {n}|Wurf {n}',
    'Ein Häschen {n} Mal steigern|{n} Würfe in Folge mit Fusion|Stufe {n} bilden|Links Stufe {n} bilden|Rechts Stufe {n} bilden',
    'Heute sind Korb und Reihenfolge der 30 Häschen immer gleich. Schaffst du den Rekord?|Erfülle die Aufträge der Reihe nach. Die Mitte des Paars bestimmt die Seite. Kissen lenken die Häschen um.|Wachstum erfordert jeweils die nächste Fusion desselben Häschens in 1,65 s. Für Serien muss vor jedem weiteren Wurf eine Fusion gelingen. Nach dem letzten Wurf bleiben 4 s.|Der Kreis zeigt den ersten Kontakt, + ein passendes Paar. Zum Abbrechen außerhalb loslassen. Pfeile zur Feinsteuerung. Fusionen binnen 1,65 s erhöhen den Multiplikator.',
    'Speichern nicht möglich. Der Fortschritt bleibt nur auf dieser Seite.|Reis Honig Zimt Nebel Klee Flecki Lavendel Margerite Kakao Mond|Begegnungen: {n}|Bis zu 40 Würfe mit Ansicht vor dem Wurf und Fusionen bis zum nächsten.|Auftrag erfüllt|Warten…|Rekord: {n} Würfe'
  ],
  es: [
    'Ajustar a la izquierda|Ajustar a la derecha|Cestas y retos|Libre|Pedidos|Reto diario|Clásica|Dos nidos|Cuna|Escalones',
    'Pedidos y reto diario|Jugar|Al empezar se pierde la partida actual.|Siguiente|Repasar|¡Pedido listo!|Sin lanzamientos|Resultado diario|Quedan {n}|Tiro {n}',
    'Haz crecer al mismo {n} veces|Fusiona en {n} tiros seguidos|Crea el nivel {n}|Nivel {n} a la izquierda|Nivel {n} a la derecha',
    'La misma cesta y el mismo orden de 30 conejitos todo el día. ¡Busca el récord!|Sigue los pedidos en orden. El punto medio de la pareja determina el lado. Los cojines desvían a los conejitos.|Para crecer, el mismo conejo debe volver a unirse en 1,65 s cada vez. Para una racha, une entre cada tiro y el siguiente. El último tiene 4 s.|El círculo marca el primer contacto y + una pareja. Suelta fuera para cancelar. Ajusta con las flechas. Une de nuevo en 1,65 s para multiplicar los puntos.',
    'No se puede guardar. El progreso solo dura en esta página.|Arroz Miel Canela Niebla Trébol Pecas Lavanda Margarita Cacao Luna|Encuentros: {n}|Hasta 40 tiros, con la vista previa a cada tiro y las fusiones hasta el siguiente.|Pedido listo|Esperando…|Récord: {n} tiros'
  ],
  'pt-BR': [
    'Ajustar para a esquerda|Ajustar para a direita|Cestas e desafios|Livre|Pedidos|Desafio diário|Clássica|Dois ninhos|Berço|Degraus',
    'Pedidos e desafio diário|Jogar|Começar substitui a partida atual.|Próximo|Rever|Pedido completo!|Acabaram os coelhos|Resultado diário|Restam {n}|Jogada {n}',
    'Faça o mesmo crescer {n} vezes|Junte em {n} jogadas seguidas|Crie o nível {n}|Nível {n} à esquerda|Nível {n} à direita',
    'A mesma cesta e 30 coelhos na mesma ordem o dia inteiro. Tente bater o recorde!|Siga a ordem dos pedidos. O ponto médio do par define o lado. As almofadas desviam os coelhos.|Para crescer, o mesmo coelho precisa se juntar de novo em até 1,65 s a cada vez. Na sequência, junte entre cada jogada e a próxima. A última tem 4 s.|O círculo mostra o primeiro contato e + indica um par. Solte fora para cancelar. Ajuste com as setas. Junte de novo em até 1,65 s para multiplicar os pontos.',
    'Não foi possível salvar. O progresso só dura nesta página.|Arroz Mel Canela Névoa Trevo Pintas Lavanda Margarida Cacau Lua|Encontros: {n}|Até 40 jogadas, com a vista antes de cada uma e as fusões até a próxima.|Pedido pronto|Aguarde…|Recorde: {n} jogadas'
  ]
};
for (const [locale, parts] of Object.entries(rows)) {
  const values = parts.join('|').split('|');
  if (keys.length !== values.length) throw new Error(locale);
  keys.forEach((key,i) => catalog[locale][key] = values[i]);
}
BooplandI18n.register('rabbitMerge',catalog);
})();
