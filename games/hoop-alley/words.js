(() => {
const rows={
  'zh-CN':[
    '巷口投篮|闯关|30 秒|练习|玩法|暂停|继续|开启声音|关闭声音|选关',
    '投进|空心|擦板|连中|连续空心|进球！|连中 ×{n}|连续空心 ×{n}|需要擦板|要空心进网|短了|过了|碰圈弹出|还剩 {n} 球',
    '分数|最佳|新纪录|过关啦！|全线通关！|时间到|再来一局|下一关|重新开始',
    '近|中|远|切换距离|切换球场|移动篮筐|梧桐巷|落日桥|灯塔湾',
    '向篮筐轻划，松手投球|首球出手开始计时|划平一点，让球先碰板|瞄在篮筐前方，留点提前量',
    '朝篮筐划一下。按住看弧线，划得越长弧线越高，越平投得越远。拖回起点取消。',
    '避开篮板和篮圈就是空心。擦板球要先碰到篮板再进。闯关时看剩余球数，过关时多留两球就有三星。',
    '投进得 2 分，空心或擦板加 1 分。连中最多再加 3 分，连续空心另加 1 分。',
    '键盘可用左右键调远近，上下键调弧度，空格投球，Esc 取消或暂停。'
  ],
  en:[
    'Alley Hoops|Stages|30 sec|Practice|How to play|Paused|Resume|Turn sound on|Mute sound|Stages',
    'Baskets|Swishes|Banks|Streak|Swish streak|Bucket!|Streak ×{n}|Swishes ×{n}|Bank it in|Try a clean shot|Too short|Too far|Rim out|{n} shots left',
    'Score|Best|New best|Stage clear!|All clear!|Time’s up|Play again|Next stage|Restart',
    'Near|Mid|Far|Change distance|Change court|Moving hoop|Plane Tree Lane|Sunset Bridge|Beacon Bay',
    'Swipe toward the hoop and release|First shot starts the clock|Aim flatter to bank it off the board|Lead the moving hoop',
    'Swipe toward the hoop. Hold to preview. A longer swipe gives more height, a flatter one more range. Slide back to cancel.',
    'Swish without touching board or rim. Bank it in off the board. Clear a stage with two shots left for three stars.',
    'Earn 2 per basket, plus 1 for a swish or bank. Streaks add up to 3 more, consecutive swishes another 1.',
    'Use ← → for range, ↑ ↓ for height, Space to shoot and Esc to cancel or pause.'
  ],
  ja:[
    '路地裏バスケ|ステージ|30 秒|練習|遊び方|一時停止|続ける|音をオン|音をオフ|ステージ選択',
    'ゴール|スウィッシュ|バンク|連続成功|連続スウィッシュ|ナイス！|連続成功 ×{n}|連続スウィッシュ ×{n}|板に当てよう|リングに触れずに|届かない|強すぎた|リングで跳ねた|残り {n} 球',
    '得点|ベスト|新記録|クリア！|全ステージ制覇！|時間切れ|もう一度|次へ|やり直す',
    '近距離|中距離|遠距離|距離を変更|コート変更|動くゴール|並木の小道|夕焼け橋|灯台の入り江',
    'ゴールへスワイプして離そう|最初の一投で計測開始|角度を下げて板に当てよう|動く方向の少し先を狙おう',
    'ゴールに向けてスワイプ。押したままで軌道を確認。長いほど高く、水平に近いほど遠くへ。元に戻すとキャンセル。',
    '板にもリングにも触れずに入るとスウィッシュ。板に当てて入れるとバンク。残り 2 球以上でクリアすると星 3 つ。',
    '1 ゴール 2 点。スウィッシュかバンクで 1 点追加。連続成功で最大 3 点、連続スウィッシュでさらに 1 点。',
    '← → で距離、↑ ↓ で高さを調整。スペースで投げ、Esc でキャンセルまたは一時停止。'
  ],
  ko:[
    '골목 농구|도전|30초|연습|게임 방법|일시 정지|계속|소리 켜기|소리 끄기|단계 선택',
    '골|클린 슛|뱅크 슛|연속 골|연속 클린 슛|골인!|연속 골 ×{n}|연속 클린 슛 ×{n}|보드를 맞혀요|깔끔하게 넣어요|짧아요|너무 멀어요|림에 튕겼어요|{n}개 남음',
    '점수|최고|신기록|성공!|모두 완료!|시간 종료|한 번 더|다음 단계|다시 시작',
    '가까이|중간|멀리|거리 변경|코트 변경|움직이는 골대|나무 골목|노을 다리|등대 해변',
    '골대를 향해 밀고 손을 떼세요|첫 슛과 함께 시간 시작|각도를 낮춰 보드를 맞혀요|골대가 움직이는 쪽을 노리세요',
    '골대를 향해 밀고 누른 채로 궤적을 확인하세요. 길게 밀면 높이, 수평에 가깝게 밀면 멀리 날아가요. 시작점으로 돌아가면 취소돼요.',
    '보드와 림에 닿지 않으면 클린 슛, 보드를 맞혀 넣으면 뱅크 슛이에요. 공을 2개 이상 남기고 성공하면 별 3개!',
    '한 골에 2점, 클린 슛과 뱅크 슛은 1점 추가. 연속 골은 최대 3점, 연속 클린 슛은 1점 더 받아요.',
    '← → 거리, ↑ ↓ 높이, 스페이스바로 슛, Esc로 취소 또는 일시 정지.'
  ],
  fr:[
    'Paniers de rue|Défis|30 s|Entraînement|Comment jouer|Pause|Reprendre|Activer le son|Couper le son|Défis',
    'Paniers|Ficelles|Planche|Série|Ficelles de suite|Panier !|Série ×{n}|Ficelles ×{n}|Vise la planche|Sans toucher le cercle|Trop court|Trop loin|Sur le cercle|{n} tirs restants',
    'Score|Record|Nouveau record|Défi réussi !|Tous les défis réussis !|Temps écoulé|Rejouer|Défi suivant|Recommencer',
    'Près|Milieu|Loin|Changer la distance|Changer de terrain|Panier mobile|Allée des arbres|Pont du soir|Baie du phare',
    'Glisse vers le panier et relâche|Le premier tir lance le chrono|Vise plus à plat pour toucher la planche|Anticipe le mouvement du panier',
    'Glisse vers le panier et maintiens pour voir la trajectoire. Plus le geste est long, plus le tir monte. Vise à plat pour tirer loin. Reviens au départ pour annuler.',
    'Une ficelle ne touche ni cercle ni planche. Pour un tir avec la planche, fais rebondir le ballon dessus. Garde au moins 2 tirs pour obtenir 3 étoiles.',
    'Un panier vaut 2 points, plus 1 pour une ficelle ou un tir avec la planche. Une série ajoute jusqu’à 3 points et les ficelles de suite encore 1.',
    '← → distance, ↑ ↓ hauteur, espace pour tirer, Échap pour annuler ou faire une pause.'
  ],
  de:[
    'Gassenbasketball|Etappen|30 Sek.|Training|Spielanleitung|Pause|Weiter|Ton an|Ton aus|Etappen',
    'Körbe|Swishes|Mit Brett|Serie|Swish-Serie|Treffer!|Serie ×{n}|Swishes ×{n}|Spiel übers Brett|Ohne Ring und Brett|Zu kurz|Zu weit|Am Ring abgeprallt|Noch {n} Würfe',
    'Punkte|Rekord|Neuer Rekord|Geschafft!|Alle geschafft!|Zeit vorbei|Noch mal|Weiter|Neustart',
    'Nah|Mitte|Weit|Distanz ändern|Platz wechseln|Bewegter Korb|Baumgasse|Abendbrücke|Leuchtturmbucht',
    'Zum Korb wischen und loslassen|Der erste Wurf startet die Uhr|Für einen Brettwurf flacher zielen|Ziele vor den bewegten Korb',
    'Wische zum Korb und halte für die Vorschau. Je länger, desto höher. Je flacher, desto weiter. Zurück zum Startpunkt zum Abbrechen.',
    'Ein Swish berührt weder Ring noch Brett. Beim Brettwurf prallt der Ball vom Brett in den Korb. Für drei Sterne müssen zwei Würfe übrig bleiben.',
    'Pro Korb 2 Punkte, für Swish oder Brettwurf 1 extra. Serien geben bis zu 3 Punkte mehr, mehrere Swishes in Folge noch 1.',
    '← → Distanz, ↑ ↓ Höhe, Leertaste zum Werfen, Esc für Abbruch oder Pause.'
  ],
  es:[
    'Canastas de calle|Retos|30 s|Práctica|Cómo jugar|Pausa|Continuar|Activar sonido|Silenciar|Retos',
    'Canastas|Limpias|Con tablero|Racha|Racha limpia|¡Canasta!|Racha ×{n}|Limpias ×{n}|Usa el tablero|Sin tocar el aro|Muy corto|Muy lejos|Rebotó en el aro|Quedan {n} tiros',
    'Puntos|Récord|Nuevo récord|¡Reto superado!|¡Todo superado!|Se acabó el tiempo|Otra partida|Siguiente|Reiniciar',
    'Cerca|Medio|Lejos|Cambiar distancia|Cambiar cancha|Aro móvil|Calle arbolada|Puente del ocaso|Bahía del faro',
    'Desliza hacia el aro y suelta|El primer tiro inicia el reloj|Apunta más bajo para usar el tablero|Apunta por delante del aro',
    'Desliza hacia el aro y mantén para ver la trayectoria. Un gesto largo da altura y uno más horizontal da alcance. Vuelve al inicio para cancelar.',
    'Una canasta limpia no toca el aro ni el tablero. Para usar el tablero, haz que el balón rebote en él. Guarda dos tiros para lograr tres estrellas.',
    'Cada canasta vale 2 puntos, más 1 si es limpia o con tablero. La racha suma hasta 3 más y las limpias seguidas otro punto.',
    '← → distancia, ↑ ↓ altura, espacio para tirar, Esc para cancelar o pausar.'
  ],
  'pt-BR':[
    'Basquete de rua|Fases|30 s|Treino|Como jogar|Pausa|Continuar|Ativar som|Desativar som|Fases',
    'Cestas|Limpas|Na tabela|Sequência|Limpas seguidas|Cesta!|Sequência ×{n}|Limpas ×{n}|Use a tabela|Sem tocar no aro|Muito curto|Muito longe|Bateu no aro|Faltam {n} arremessos',
    'Pontos|Recorde|Novo recorde|Fase concluída!|Tudo concluído!|Tempo esgotado|Jogar de novo|Próxima|Reiniciar',
    'Perto|Meio|Longe|Mudar distância|Mudar quadra|Cesta móvel|Rua das árvores|Ponte do poente|Baía do farol',
    'Deslize até a cesta e solte|O primeiro arremesso inicia o tempo|Mire mais baixo para usar a tabela|Mire à frente da cesta em movimento',
    'Deslize em direção à cesta e segure para ver a trajetória. Deslize mais para ganhar altura ou mais na horizontal para ir longe. Volte ao início para cancelar.',
    'A cesta limpa não toca no aro nem na tabela. Para usar a tabela, faça a bola bater nela antes de entrar. Termine com dois arremessos sobrando para ganhar três estrelas.',
    'Cada cesta vale 2 pontos, mais 1 se for limpa ou na tabela. Uma sequência rende até 3 a mais e cestas limpas seguidas dão mais 1.',
    '← → distância, ↑ ↓ altura, espaço para arremessar, Esc para cancelar ou pausar.'
  ]
};
const keys='title play rush free help pause resume mute sound levels hit swish bank run pure in combo hot needBank needPure short long rim left score best record win finished over again next retry near mid far dist scene move s0 s1 s2 hint start bankTip lead guide skills points keys'.split(' ');
const dict={};
for(const [lang,lines] of Object.entries(rows)){
  const values=lines.join('|').split('|');
  dict[lang]=Object.fromEntries(keys.map((key,i)=>[key,values[i]]))
}
Object.entries({'zh-CN':'球用完了',en:'Out of shots',ja:'残り 0 球',ko:'공을 다 썼어요',fr:'Plus de tirs',de:'Keine Würfe mehr',es:'Sin tiros', 'pt-BR':'Acabaram os arremessos'})
  .forEach(([lang,text])=>dict[lang].lost=text);
BooplandI18n.register('hoop',dict);
})();
