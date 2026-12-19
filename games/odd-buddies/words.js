(() => {
  const codes=['zh-CN','en','ja','ko','fr','de','es','pt-BR']
  const rows={
    title:'谁不一样|Odd Buddies|どの子が違う？|누가 다를까?|Qui est différent ?|Wer ist anders?|¿Quién es diferente?|Quem é diferente?',
    help:'怎么玩|How to play|遊び方|게임 방법|Règles|Spielregeln|Cómo jugar|Como jogar',
    close:'关闭|Close|閉じる|닫기|Fermer|Schließen|Cerrar|Fechar',
    album:'动物图册|Sticker book|シール帳|스티커북|Album|Sammelalbum|Álbum|Álbum',
    hint:'提示|Hint|ヒント|힌트|Indice|Tipp|Pista|Dica',
    calm:'慢慢找|Relax|のんびり|천천히|Détente|In Ruhe|Sin prisa|Sem pressa',
    rush:'限时连胜|Time rush|タイム戦|시간 도전|Contre-la-montre|Zeitspiel|Contrarreloj|Contra o tempo',
    ask:'点出不一样的那只|Tap the odd one out|違う子をタップ|다른 한 마리를 톡!|Touche l’intrus|Tippe das andere Tier an|Toca el animal diferente|Toque no bichinho diferente',
    pick:'第 {n} 只|Animal {n}|{n} 番の子|동물 {n}|Animal {n}|Tier {n}|Animal {n}|Bichinho {n}',
    progress:'第 {n} 页 · 第 {i}/6 题|Page {n} · {i}/6|{n} ページ · {i}/6|{n}쪽 · {i}/6|Page {n} · {i}/6|Seite {n} · {i}/6|Página {n} · {i}/6|Página {n} · {i}/6',
    miss:'这只一样，再看看|Same as the others. Try again!|この子は同じ。もう一度！|이 친구는 같아요. 다시!|Comme les autres. Réessaie !|Das Tier ist gleich. Noch mal!|Es igual. ¡Prueba otra vez!|Esse é igual. Tente de novo!',
    look:'看这里|Look here|ここだよ|여기예요|Regarde ici|Schau hier|Mira aquí|Olhe aqui',
    ear:'耳朵|Ears|耳|귀|Oreilles|Ohren|Orejas|Orelhas',
    tail:'尾巴|Tail|しっぽ|꼬리|Queue|Schwanz|Cola|Cauda',
    eyes:'眼睛|Eyes|目|눈|Yeux|Augen|Ojos|Olhos',
    mouth:'嘴巴|Mouth|口|입|Bouche|Mund|Boca|Boca',
    hat:'头顶|Headwear|頭の上|머리 위|Sur la tête|Kopfschmuck|Sobre la cabeza|Na cabeça',
    mark:'发饰|Hair clip|髪飾り|머리핀|Barrette|Haarspange|Adorno|Enfeite',
    paw:'小爪子|Paws|手|앞발|Pattes|Pfoten|Patitas|Patinhas',
    bib:'肚皮图案|Belly pattern|おなかの柄|배 무늬|Motif sur le ventre|Bauchmuster|Dibujo en la barriga|Desenho na barriga',
    neck:'脖子上|Neckwear|首もと|목 장식|Autour du cou|Am Hals|En el cuello|No pescoço',
    pause:'暂停|Pause|一時停止|일시 정지|Pause|Pause|Pausa|Pausa',
    go:'开始|Start|スタート|시작|Jouer|Start|Empezar|Começar',
    resume:'继续|Resume|続ける|계속|Reprendre|Weiter|Continuar|Continuar',
    again:'再玩一次|Play again|もう一度|다시 하기|Rejouer|Noch mal|Otra vez|Jogar de novo',
    next:'下一页|Next page|次のページ|다음 쪽|Page suivante|Nächste Seite|Página siguiente|Próxima página',
    calmRule:'每页找出 6 只，收集一张贴纸。点灯泡看线索，再点就圈出答案。|Find 6 to earn a sticker. Tap the bulb for a clue, then again to reveal the answer.|6 匹見つけるとシールがもらえるよ。電球を押すとヒント、もう一度押すと答えが出るよ。|6마리를 찾으면 스티커를 받아요. 전구를 한 번 누르면 힌트, 두 번 누르면 정답이 보여요.|Trouve 6 intrus pour gagner un autocollant. Touche l’ampoule pour un indice, puis pour la réponse.|Finde 6 Tiere für einen Sticker. Tippe für einen Tipp auf die Lampe, für die Lösung noch einmal.|Encuentra 6 para ganar una pegatina. Toca la bombilla para ver una pista y otra vez para ver la respuesta.|Ache 6 para ganhar um adesivo. Toque na lâmpada para ver uma dica e de novo para ver a resposta.',
    perfect:'不用提示、全对得星。点图册可重玩。|No hints or misses earns a star. Replay pages in the book.|ヒントなしで全問正解すると星がつくよ。シール帳から再挑戦できるよ。|힌트와 실수 없이 별을 받아요. 스티커북에서 다시 할 수 있어요.|Sans faute ni indice, gagne une étoile. Rejoue depuis l’album.|Ohne Tipps und Fehler gibt es einen Stern. Spiele Seiten im Album erneut.|Sin pistas ni fallos ganas una estrella. Repite desde el álbum.|Sem dicas nem erros, você ganha uma estrela. Jogue de novo pelo álbum.',
    rushRule:'30 秒内尽量多找。每连对 5 只加 3 秒，点错扣 3 秒、连胜归零。|Find as many as you can in 30 s. Every 5 in a row adds 3 s. A miss costs 3 s and breaks the streak.|30 秒で何匹見つかる？ 5 連続正解ごとに 3 秒追加。ミスで 3 秒減り、連続記録もリセット。|30초 동안 최대한 많이 찾아요. 5연속 정답마다 3초 추가. 틀리면 3초가 줄고 연속 기록이 끊겨요.|Trouve un maximum d’intrus en 30 s. Chaque série de 5 ajoute 3 s. Une erreur coûte 3 s et brise la série.|Finde möglichst viele in 30 s. Je 5 Treffer in Folge bringen 3 s. Ein Fehler kostet 3 s und beendet die Serie.|Encuentra tantos como puedas en 30 s. Cada 5 aciertos seguidos sumas 3 s. Un fallo resta 3 s y rompe la racha.|Ache o máximo em 30 s. A cada 5 acertos seguidos, ganhe 3 s. Um erro tira 3 s e quebra a sequência.',
    sticker:'新贴纸！|New sticker!|新しいシール！|새 스티커!|Nouvel autocollant !|Neuer Sticker!|¡Nueva pegatina!|Novo adesivo!',
    full:'集齐 12 张贴纸！|All 12 stickers!|シール 12 枚そろった！|스티커 12장 완성!|12 autocollants !|Alle 12 Sticker!|¡Las 12 pegatinas!|12 adesivos completos!',
    clear:'找齐啦！|All found!|全部見つけた！|다 찾았어요!|Tous trouvés !|Alle gefunden!|¡Todos encontrados!|Achou todos!',
    over:'时间到！|Time’s up!|時間切れ！|시간 끝!|Temps écoulé !|Zeit vorbei!|¡Tiempo!|Tempo esgotado!',
    record:'新纪录！|New record!|新記録！|신기록!|Nouveau record !|Neuer Rekord!|¡Nuevo récord!|Novo recorde!',
    unique:'找出只出现一次的细节|Find the detail that appears only once|一つだけの特徴を探そう|한 번만 나오는 특징을 찾아요|Trouve le détail unique|Finde das einmalige Detail|Busca el detalle que no se repite|Ache o detalhe que só aparece uma vez',
    streak:'{n} 连胜|{n} in a row|{n} 連続|{n}연속|Série de {n}|{n} in Folge|Racha de {n}|{n} em sequência',
    top:'最高连胜 {n}|Best streak {n}|最高 {n} 連続|최고 {n}연속|Meilleure série {n}|Beste Serie {n}|Mejor racha {n}|Melhor sequência {n}',
    best:'最佳 {n}|Best {n}|ベスト {n}|최고 {n}|Record {n}|Rekord {n}|Récord {n}|Recorde {n}',
    score:'找到 {n} 只|Found {n}|{n} 匹発見|{n}마리 발견|Intrus trouvés {n}|Gefunden {n}|Encontrados {n}|Encontrados {n}',
    lost:'点错了 −3 秒|Miss −3 s|ミス −3 秒|실수 −3초|Erreur −3 s|Fehler −3 s|Fallo −3 s|Erro −3 s',
    plus:'+3 秒|+3 s|+3 秒|+3초|+3 s|+3 s|+3 s|+3 s',
    storage:'仅本次有效，无法保存|Session only. Cannot save.|保存できません|저장할 수 없어요|Sauvegarde impossible|Speichern nicht möglich|No se puede guardar|Não foi possível salvar'
  }
  const dict={}
  codes.forEach((code,i)=>{
    dict[code]={}
    for(const [key,row] of Object.entries(rows))dict[code][key]=row.split('|')[i]
  })
  BooplandI18n.register('odd-buddies',dict)
})()
