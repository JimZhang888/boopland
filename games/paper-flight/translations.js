(() => {
const messages = {
  'zh-CN': {
    pageTitle: '纸飞机 · Boopland', name: '纸飞机', margin: '把白日梦，\n折成飞机。', sideNote: '飞远一点，\n再远一点。', footnote: '小小的飞机，也有大大的天空。',
    score: '得分', best: '最佳', wave: '第 {value} 波', lives: '剩余 {value} 次机会', pause: '暂停 (P / Esc)', resume: '继续飞行', soundOn: '开启音效', soundOff: '关闭音效', canvas: '纸飞机射击游戏。使用鼠标、触摸拖动或方向键移动，自动射击，空格使用橡皮擦，P 暂停。',
    kicker: '一场写在草稿纸上的冒险', intro: '折一架纸飞机，飞过铅笔画的天空。', start: '起飞吧 ↗', restart: '重新起飞', move: '鼠标移动 / 手指拖动 / 方向键或 WASD', fire: '自动射击 · 躲开敌机与弹幕', eraseHelp: '橡皮擦清屏 · 空格或按钮 · 每局 2 次', pickups: '拾取 ↑ 火力、◇ 护盾、＋ 修复', tip: '自由飞行 · 自动射击', eraser: '橡皮擦', eraseLabel: '橡皮擦清屏，剩余 {value} 次 (空格)',
    paused: '歇一小会儿', pausedDesc: '天空会等你，准备好再出发。', over: '这一页，飞得不错', overDesc: '再折一架，让白日梦飞得更远。', result: '{score} 分 · 击落 {kills} 架\n飞行 {seconds} 秒 · 第 {wave} 波', newBest: '新的飞行纪录！', power: '三向火力 · {value} 秒', shield: '护盾 · {value} 秒', gotPower: '三向火力，出发！', gotShield: '护盾就位', gotHeart: '修复纸翼 · 满血时 +30 分', erased: '擦掉烦恼，继续飞！', unavailable: '浏览器暂不支持画布，请换一个现代浏览器再试。'
  },
  en: {
    pageTitle: 'Paper Flight · Boopland', name: 'Paper Flight', margin: 'Fold a daydream\ninto a paper plane.', sideNote: 'A little farther.\nA little higher.', footnote: 'A little plane. A whole sky to explore.',
    score: 'Score', best: 'Best', wave: 'Wave {value}', lives: '{value} lives left', pause: 'Pause (P / Esc)', resume: 'Keep flying', soundOn: 'Enable sound', soundOff: 'Mute sound', canvas: 'Paper plane shooter. Move with the mouse, touch, arrow keys or WASD. Automatic fire. Space uses an eraser. P pauses.',
    kicker: 'AN ADVENTURE IN THE MARGINS', intro: 'Fold a little plane. Fly through a pencil-drawn sky.', start: 'Take flight ↗', restart: 'Start again', move: 'Move mouse / drag / arrow keys or WASD', fire: 'Auto-fire · dodge planes and pencil shots', eraseHelp: 'Eraser clears the sky · Space or button · 2 per flight', pickups: 'Collect ↑ firepower, ◇ shield, ＋ repair', tip: 'Free flight · auto-fire', eraser: 'Eraser', eraseLabel: 'Clear the sky, {value} erasers left (Space)',
    paused: 'A little breather', pausedDesc: 'The sky can wait. Fly again when you are ready.', over: 'A lovely little flight', overDesc: 'Fold another plane. Let your daydream fly farther.', result: '{score} points · {kills} planes\n{seconds} seconds · Wave {wave}', newBest: 'A new flight record!', power: 'Triple shot · {value}s', shield: 'Shield · {value}s', gotPower: 'Triple shot, away we go!', gotShield: 'Shield ready', gotHeart: 'Wings repaired · +30 points at full health', erased: 'A clean slate. Keep flying!', unavailable: 'Canvas is unavailable. Please try a modern browser.'
  },
  ja: {
    pageTitle: '紙飛行機 · Boopland', name: '紙飛行機', margin: '空想を折って、\n紙飛行機に。', sideNote: 'もう少し遠く、\nもう少し高く。', footnote: '小さな飛行機に、大きな空を。',
    score: 'スコア', best: 'ベスト', wave: '第 {value} 波', lives: '残り {value} ライフ', pause: '一時停止 (P / Esc)', resume: '飛行を続ける', soundOn: '効果音をオン', soundOff: '効果音をオフ', canvas: '紙飛行機シューティング。マウス、ドラッグ、矢印キーか WASD で移動。自動射撃。スペースで消しゴム、P で一時停止。',
    kicker: 'ノートの余白で、小さな冒険', intro: '紙飛行機を折って、鉛筆の空を飛ぼう。', start: '飛び立とう ↗', restart: 'もう一度飛ぶ', move: 'マウス / ドラッグ / 矢印キー・WASD', fire: '自動射撃 · 敵機と弾をよけよう', eraseHelp: '消しゴムで一掃 · スペースかボタン · 2 回', pickups: '↑ 火力、◇ シールド、＋ 修理を集めよう', tip: '自由飛行 · 自動射撃', eraser: '消しゴム', eraseLabel: '消しゴムで一掃、残り {value} 回 (スペース)',
    paused: 'ちょっとひとやすみ', pausedDesc: '空は待っています。準備ができたら、また。', over: 'すてきな空の旅', overDesc: 'もう一機折って、もっと遠くまで。', result: '{score} 点 · {kills} 機撃墜\n{seconds} 秒 · 第 {wave} 波', newBest: '新しい飛行記録！', power: '3 方向ショット · {value} 秒', shield: 'シールド · {value} 秒', gotPower: '3 方向ショット！', gotShield: 'シールド装備', gotHeart: '翼を修理 · ライフ満タンなら +30 点', erased: '空をきれいに、飛び続けよう！', unavailable: 'Canvas が使えません。新しいブラウザーでお試しください。'
  },
  ko: {
    pageTitle: '종이비행기 · Boopland', name: '종이비행기', margin: '작은 꿈을 접어\n종이비행기로.', sideNote: '조금 더 멀리,\n조금 더 높이.', footnote: '작은 비행기와 커다란 하늘.',
    score: '점수', best: '최고', wave: '{value} 웨이브', lives: '남은 기회 {value}회', pause: '일시정지 (P / Esc)', resume: '계속 날기', soundOn: '소리 켜기', soundOff: '소리 끄기', canvas: '종이비행기 슈팅 게임. 마우스, 터치, 방향키 또는 WASD로 이동. 자동 발사. 스페이스로 지우개, P로 일시정지.',
    kicker: '노트 여백에 그리는 작은 모험', intro: '종이비행기를 접어 연필로 그린 하늘을 날아요.', start: '날아보자 ↗', restart: '다시 날기', move: '마우스 / 드래그 / 방향키 또는 WASD', fire: '자동 발사 · 적기와 탄환 피하기', eraseHelp: '지우개로 하늘 청소 · 스페이스 또는 버튼 · 2회', pickups: '↑ 화력, ◇ 보호막, ＋ 수리 획득', tip: '자유 비행 · 자동 발사', eraser: '지우개', eraseLabel: '하늘 청소, 지우개 {value}개 남음 (스페이스)',
    paused: '잠깐 쉬어 가요', pausedDesc: '하늘은 기다려 줘요. 준비되면 다시 날아요.', over: '멋진 비행이었어요', overDesc: '한 대 더 접어서 꿈을 더 멀리 날려 봐요.', result: '{score}점 · {kills}대 격추\n{seconds}초 · {wave} 웨이브', newBest: '새로운 비행 기록!', power: '3방향 발사 · {value}초', shield: '보호막 · {value}초', gotPower: '3방향 발사 준비!', gotShield: '보호막 준비 완료', gotHeart: '날개 수리 · 생명이 가득하면 +30점', erased: '깨끗한 하늘로 계속 날아요!', unavailable: 'Canvas를 사용할 수 없어요. 최신 브라우저를 사용해 주세요.'
  },
  fr: {
    pageTitle: 'Vol de papier · Boopland', name: 'Vol de papier', margin: 'Pliez un rêve\nen avion de papier.', sideNote: 'Un peu plus loin.\nUn peu plus haut.', footnote: 'Un petit avion, tout un ciel à explorer.',
    score: 'Score', best: 'Record', wave: 'Vague {value}', lives: '{value} vies restantes', pause: 'Pause (P / Échap)', resume: 'Reprendre le vol', soundOn: 'Activer le son', soundOff: 'Couper le son', canvas: 'Jeu de tir en avion de papier. Souris, toucher, flèches ou WASD pour bouger. Tir automatique. Espace : gomme. P : pause.',
    kicker: 'UNE AVENTURE DANS LES MARGES', intro: 'Pliez un avion. Traversez un ciel dessiné au crayon.', start: 'Décoller ↗', restart: 'Recommencer', move: 'Souris / glisser / flèches ou WASD', fire: 'Tir automatique · évitez avions et projectiles', eraseHelp: 'Gomme : tout effacer · Espace ou bouton · 2 par vol', pickups: 'Attrapez ↑ tir, ◇ bouclier, ＋ réparation', tip: 'Vol libre · tir auto', eraser: 'Gomme', eraseLabel: 'Effacer le ciel, {value} gommes restantes (Espace)',
    paused: 'Une petite pause', pausedDesc: 'Le ciel vous attend. Repartez à votre rythme.', over: 'Un joli petit vol', overDesc: 'Pliez un autre avion. Rêvez un peu plus loin.', result: '{score} points · {kills} avions\n{seconds} secondes · Vague {wave}', newBest: 'Nouveau record de vol !', power: 'Tir triple · {value} s', shield: 'Bouclier · {value} s', gotPower: 'Tir triple, en route !', gotShield: 'Bouclier prêt', gotHeart: 'Ailes réparées · +30 points si vie pleine', erased: 'Le ciel est libre. Continuez !', unavailable: 'Canvas indisponible. Essayez un navigateur récent.'
  },
  de: {
    pageTitle: 'Papierflug · Boopland', name: 'Papierflug', margin: 'Falte einen Traum\nzu einem Flieger.', sideNote: 'Ein Stück weiter.\nEin Stück höher.', footnote: 'Ein kleiner Flieger. Ein Himmel voller Möglichkeiten.',
    score: 'Punkte', best: 'Rekord', wave: 'Welle {value}', lives: '{value} Leben übrig', pause: 'Pause (P / Esc)', resume: 'Weiterfliegen', soundOn: 'Ton einschalten', soundOff: 'Ton ausschalten', canvas: 'Papierflieger-Spiel. Mit Maus, Touch, Pfeiltasten oder WASD bewegen. Automatisches Feuer. Leertaste: Radierer. P: Pause.',
    kicker: 'EIN ABENTEUER AM SEITENRAND', intro: 'Falte einen Flieger. Entdecke den Bleistifthimmel.', start: 'Abheben ↗', restart: 'Neu starten', move: 'Maus / ziehen / Pfeiltasten oder WASD', fire: 'Automatisches Feuer · Fliegern und Schüssen ausweichen', eraseHelp: 'Radierer räumt auf · Leertaste oder Taste · 2 pro Flug', pickups: 'Sammle ↑ Feuerkraft, ◇ Schild, ＋ Reparatur', tip: 'Freier Flug · Autofeuer', eraser: 'Radierer', eraseLabel: 'Himmel leeren, {value} Radierer übrig (Leertaste)',
    paused: 'Eine kleine Pause', pausedDesc: 'Der Himmel wartet. Flieg weiter, wenn du bereit bist.', over: 'Ein schöner kleiner Flug', overDesc: 'Falte noch einen Flieger. Träume ein Stück weiter.', result: '{score} Punkte · {kills} Flieger\n{seconds} Sekunden · Welle {wave}', newBest: 'Ein neuer Flugrekord!', power: 'Dreifachschuss · {value} s', shield: 'Schild · {value} s', gotPower: 'Dreifachschuss, los geht’s!', gotShield: 'Schild bereit', gotHeart: 'Flügel repariert · +30 Punkte bei voller Gesundheit', erased: 'Freie Bahn. Flieg weiter!', unavailable: 'Canvas ist nicht verfügbar. Bitte nutze einen aktuellen Browser.'
  },
  es: {
    pageTitle: 'Vuelo de papel · Boopland', name: 'Vuelo de papel', margin: 'Dobla un sueño\ny hazlo volar.', sideNote: 'Un poco más lejos.\nUn poco más alto.', footnote: 'Un pequeño avión. Todo un cielo por explorar.',
    score: 'Puntos', best: 'Récord', wave: 'Oleada {value}', lives: '{value} vidas restantes', pause: 'Pausa (P / Esc)', resume: 'Seguir volando', soundOn: 'Activar sonido', soundOff: 'Silenciar', canvas: 'Juego de aviones de papel. Muévete con ratón, toque, flechas o WASD. Disparo automático. Espacio: goma. P: pausa.',
    kicker: 'UNA AVENTURA EN LOS MÁRGENES', intro: 'Dobla un avión. Vuela por un cielo dibujado a lápiz.', start: 'Despegar ↗', restart: 'Volver a empezar', move: 'Ratón / arrastrar / flechas o WASD', fire: 'Disparo automático · esquiva aviones y proyectiles', eraseHelp: 'Goma para despejar · Espacio o botón · 2 por vuelo', pickups: 'Recoge ↑ potencia, ◇ escudo, ＋ reparación', tip: 'Vuelo libre · disparo auto', eraser: 'Goma', eraseLabel: 'Despejar el cielo, quedan {value} gomas (Espacio)',
    paused: 'Un pequeño respiro', pausedDesc: 'El cielo te espera. Vuelve cuando quieras.', over: 'Un bonito vuelo', overDesc: 'Dobla otro avión. Lleva tus sueños más lejos.', result: '{score} puntos · {kills} aviones\n{seconds} segundos · Oleada {wave}', newBest: '¡Nuevo récord de vuelo!', power: 'Disparo triple · {value} s', shield: 'Escudo · {value} s', gotPower: '¡Disparo triple, vamos!', gotShield: 'Escudo listo', gotHeart: 'Alas reparadas · +30 puntos con vida completa', erased: 'Cielo despejado. ¡Sigue volando!', unavailable: 'Canvas no está disponible. Prueba un navegador moderno.'
  },
  'pt-BR': {
    pageTitle: 'Voo de papel · Boopland', name: 'Voo de papel', margin: 'Dobre um sonho\nem avião de papel.', sideNote: 'Um pouco mais longe.\nUm pouco mais alto.', footnote: 'Um pequeno avião. Um céu inteiro para explorar.',
    score: 'Pontos', best: 'Recorde', wave: 'Onda {value}', lives: '{value} vidas restantes', pause: 'Pausar (P / Esc)', resume: 'Continuar voando', soundOn: 'Ativar som', soundOff: 'Desativar som', canvas: 'Jogo de aviões de papel. Mova com mouse, toque, setas ou WASD. Tiro automático. Espaço: borracha. P: pausa.',
    kicker: 'UMA AVENTURA NAS MARGENS', intro: 'Dobre um avião. Voe por um céu desenhado a lápis.', start: 'Decolar ↗', restart: 'Voar de novo', move: 'Mouse / arrastar / setas ou WASD', fire: 'Tiro automático · desvie de aviões e projéteis', eraseHelp: 'Borracha limpa o céu · Espaço ou botão · 2 por voo', pickups: 'Pegue ↑ poder, ◇ escudo, ＋ reparo', tip: 'Voo livre · tiro auto', eraser: 'Borracha', eraseLabel: 'Limpar o céu, {value} borrachas restantes (Espaço)',
    paused: 'Uma pequena pausa', pausedDesc: 'O céu espera. Volte quando estiver pronto.', over: 'Um belo pequeno voo', overDesc: 'Dobre outro avião. Leve seus sonhos mais longe.', result: '{score} pontos · {kills} aviões\n{seconds} segundos · Onda {wave}', newBest: 'Novo recorde de voo!', power: 'Tiro triplo · {value} s', shield: 'Escudo · {value} s', gotPower: 'Tiro triplo, vamos lá!', gotShield: 'Escudo pronto', gotHeart: 'Asas reparadas · +30 pontos com vida cheia', erased: 'Céu limpo. Continue voando!', unavailable: 'Canvas indisponível. Tente um navegador moderno.'
  }
};
const extra = `help|飞行手册|Flight guide|飛び方|비행 안내|Guide de vol|Flughandbuch|Guía de vuelo|Guia de voo
close|关闭|Close|閉じる|닫기|Fermer|Schließen|Cerrar|Fechar
routes|航线图|Routes|航路図|항로|Parcours|Routen|Rutas|Rotas
endless|无尽飞行|Endless|エンドレス|무한 비행|Vol infini|Endlosflug|Vuelo sin fin|Voo infinito
hangar|折纸机库|Hangar|格納庫|격납고|Hangar|Hangar|Hangar|Hangar
next|下一站 ↗|Next flight ↗|次の空へ ↗|다음 비행 ↗|Vol suivant ↗|Weiter ↗|Siguiente ↗|Próximo voo ↗
won|顺利抵达|Touchdown!|到着！|도착 성공|Bien arrivé !|Gelandet!|¡Aterrizaje!|Pouso perfeito!
finish|飞完一整本！|Notebook complete!|全航路クリア！|모든 항로 완주！|Carnet terminé !|Heft geschafft!|¡Cuaderno completo!|Caderno completo!
miss|任务未完成|Goal missed|目標未達|목표 미달|Objectif manqué|Ziel verfehlt|Faltó el objetivo|Meta não atingida
ribbon|撞到纸带了，瞄准缺口中央。|Hit a strip. Aim for the gap.|紙帯に衝突。すき間の中央を狙おう。|종이띠에 부딪혔어요. 틈 중앙을 노리세요.|Bande heurtée. Visez le milieu du passage.|Papierstreifen getroffen. Ziele in die Lücke.|Chocaste con la tira. Busca el hueco.|Bateu na faixa. Mire no meio da abertura.
ink|碰到了墨点，留意闪光。|Hit by ink. Watch for a flash.|インクに命中。光に注意。|잉크에 맞았어요. 섬광을 살피세요.|Touché par l’encre. Guettez les éclats.|Tintentreffer. Achte aufs Aufblitzen.|Te dio la tinta. Vigila los destellos.|A tinta acertou você. Observe os brilhos.
crash|撞机了，留意交叉飞行。|Collision. Watch crossing paths.|接触！交差する機体に注意。|충돌했어요. 교차 비행에 주의하세요.|Collision. Attention aux croisements.|Kollision. Achte auf Kreuzungen.|Choque. Cuidado con los cruces.|Colisão. Cuidado com os cruzamentos.
gates|穿门|Gates|ゲート|통과|Portes|Tore|Puertas|Portais
kills|击落|Planes|撃墜|격추|Avions|Flieger|Aviones|Aviões
chain|连击|Chain|連続|연속|Série|Serie|Racha|Série
drafts|借风|Boosts|風力|바람|Élans|Schübe|Impulsos|Impulsos
clean|无伤|No hits|無傷|무피해|Intact|Schadlos|Sin daño|Sem dano
spare|不用橡皮|No eraser|消しゴムなし|지우개 없이|Sans gomme|Ohne Radierer|Sin goma|Sem borracha
ch0|初航|First folds|初飛行|첫 비행|Premier pli|Erster Flug|Primer vuelo|Primeiro voo
ch1|逆风|Headwind|向かい風|맞바람|Vent debout|Gegenwind|Contraviento|Contra o vento
ch2|岔路|Two paths|分かれ道|갈림길|Bifurcation|Weggabelung|Dos caminos|Dois caminhos
ch3|回旋|Whirlwind|つむじ風|회오리|Tourbillon|Wirbelwind|Remolino|Redemoinho
model0|青芽|Sprout|若葉|새싹|Pousse|Keimling|Brote|Broto
model1|雨燕|Swift|アマツバメ|칼새|Martinet|Segler|Vencejo|Andorinha
model2|丹顶|Crane|タンチョウ|두루미|Grue|Kranich|Grulla|Grou
spec0|均衡灵巧，连发快|Balanced · rapid fire|標準・速射|균형과 빠른 발사|Équilibré · tir rapide|Ausgewogen · Schnellfeuer|Ágil · tiro rápido|Equilíbrio e tiro rápido
spec1|小巧高速，能穿透，易偏航|Fast and small · pierces · drifts|小型高速・貫通・風に弱い|작고 빠름 · 관통 · 바람에 약함|Vif et petit · traverse · dérive|Klein, schnell · Durchschuss · driftet|Veloz y pequeño · perfora · deriva|Pequeno e rápido · perfura · deriva
spec2|抗风慢行，散射，吸附远|Slow · steady · spread · magnet|低速・耐風・拡散・広域吸引|느림 · 내풍 · 확산 · 먼 거리 흡수|Lent · stable · tir large · aimant|Langsam · stabil · Fächer · Magnet|Lenta · estable · abanico · imán|Lento · estável · leque · ímã
unlock|通过第 {n} 关解锁|Clear {n} to unlock|{n} 面クリアで解放|{n}단계 완료 시 해제|Terminez le niveau {n}|Ab Level {n} geschafft|Supera el nivel {n}|Conclua a fase {n}
fly|拖动穿过星门，避开纸带|Drag through the star. Dodge strips.|ドラッグで星を通り、帯をよけよう|드래그로 별을 통과하고 띠를 피하세요|Glissez vers l’étoile entre les bandes|Flieg durch die Lücke mit Stern|Arrastra hacia la estrella entre tiras|Arraste até a estrela entre as faixas
ride|在风带里飞满 3 秒，激活三向火力|Fly in wind for 3s for triple fire|風の中を計3秒飛んで3方向発射|바람 속 3초마다 3방향 발사|3 s dans le vent pour le tir triple|3 s im Wind für Dreifachschuss|3 s de viento dan tiro triple|3 s no vento para tiro triplo
fork|金门攒橡皮，蓝门换护盾|Gold charges erasers. Blue shields.|金で消しゴム補充、青で防御|금색은 지우개 충전, 파랑은 보호막|Or pour la gomme, bleu pour le bouclier|Gold lädt Radierer, Blau schützt|Oro carga la goma, azul protege|Ouro carrega a borracha, azul protege
comboTip|2.6 秒内接力击落，受伤中断|Chain within 2.6s. Damage resets it.|2.6秒以内に連続撃墜。被弾で解除|2.6초 내 연속 격추, 피해 시 중단|Enchaînez en 2,6 s sans dégâts|Serie in 2,6 s ohne Schaden|Encadena en 2,6 s sin daño|Emende em 2,6 s sem dano
refill|橡皮擦 +1|Eraser +1|消しゴム +1|지우개 +1|Gomme +1|Radierer +1|Goma +1|Borracha +1
temporary|仅本次有效|Session only|今回のみ|이번만 저장|Session seule|Nur diese Sitzung|Solo esta sesión|Só nesta sessão
eraseHelp|空格或橡皮擦清屏，初始两次。纸带和门也会消失。|Space or eraser clears the screen, including the gate. Start with two.|スペースか消しゴムでゲートごと一掃。初期2回。|스페이스나 지우개로 문까지 지워요. 처음 2회.|Espace ou gomme efface tout, porte comprise. Deux au départ.|Leertaste oder Radierer löscht auch das Tor. Anfangs zwei.|Espacio o goma borra todo, hasta la puerta. Empiezas con dos.|Espaço ou borracha apaga até o portal. Comece com duas.
gateGuide|机心穿过缺口。金门 +50，每过三道补一块橡皮，满时另加 100 分。蓝门给护盾。|Guide the center through gaps. Gold gives 50. Every third gold adds an eraser or 100 if full. Blue gives a shield.|機体の中心をすき間へ。金は50点、3回で消しゴム1個か満杯なら100点追加。青はシールド。|기체 중심을 틈으로. 금색은 50점, 세 번마다 지우개 하나 또는 가득 차면 100점 추가. 파랑은 보호막.|Centrez l’avion dans le passage. Or +50. Tous les trois, une gomme ou 100 si plein. Bleu pour le bouclier.|Mitte durch die Lücke führen. Gold gibt 50, jedes dritte einen Radierer oder 100 bei vollem Vorrat. Blau schützt.|Pasa el centro por el hueco. Oro +50. Cada tres, una goma o 100 si está lleno. Azul da escudo.|Passe o centro pela abertura. Ouro +50. A cada três, uma borracha ou 100 se já tiver duas. Azul dá escudo.
windGuide|青色风带吹偏飞机和笔迹。每累计飞满 3 秒借风一次，获得至少 3 秒三向火力。|Wind bends your path and shots. Every 3s in green currents earns a boost with at least 3s of triple fire.|緑の風で機体と弾が流れる。計3秒ごとに風力獲得、3方向発射が最低3秒続く。|초록 바람에 기체와 탄이 밀려요. 누적 3초마다 바람을 얻어 3방향으로 최소 3초 발사해요.|Le vent dévie avion et tirs. Toutes les 3 s dans le courant vert, un élan et au moins 3 s de tir triple.|Wind lenkt Flug und Schüsse ab. Je 3 s im grünen Wind gibt es einen Schub mit mindestens 3 s Dreifachschuss.|El viento desvía avión y tiros. Cada 3 s en la franja verde ganas un impulso con tiro triple de al menos 3 s.|O vento desvia o avião e os tiros. A cada 3 s na faixa verde, ganhe um impulso com pelo menos 3 s de tiro triplo.
starsGuide|坚持到倒计时结束并完成目标得一星。无伤、不用橡皮各加一星。|Survive to the end and meet the goal for one star. One extra each for no damage and no eraser.|時間内に目標を達成して最後まで飛ぶと星1つ。無傷と消しゴム未使用で各1つ追加。|끝까지 살아남고 목표를 이루면 별 하나. 무피해와 지우개 미사용 시 각각 하나 더.|Tenez jusqu’au bout avec l’objectif atteint pour une étoile. Une de plus sans dégâts et une sans gomme.|Überlebe bis zum Ende und erreiche das Ziel für einen Stern. Je ein weiterer ohne Schaden und ohne Radierer.|Sobrevive y logra la meta para una estrella. Una más sin daño y otra sin goma.|Sobreviva e cumpra a meta para ganhar uma estrela. Mais uma sem dano e outra sem borracha.`;
for (const row of extra.split('\n')) {
  const [key,...values] = row.split('|');
  Object.keys(messages).forEach((lang,index)=>{messages[lang][key]=values[index];});
}
window.BooplandI18n.register('paperFlight', messages);
})();
