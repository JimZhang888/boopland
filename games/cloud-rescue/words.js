(()=>{
  const keys='title levels pause resume again next all clear miss guide tilt aim move gust pair bank retry tapped lost rescue clean collect best on off total extra'.split(' ')
  const strings={
    'zh-CN':[
      '云朵救援队','选关','暂停','继续','再来一次','下一关','全部到家啦！','安全到家！','再接一次吧',
      '沿虚线斜着画云，弹回小屋','在脚下画云，向哪边低就往哪边弹','按住慢瞄，松手成云','瞄准虚线圈，浮岛会移动','风会吹弯弹道','两只一起落，提前画两朵云','借两侧反弹，绕路摘星',
      '再画一朵云，接住它！','划一小段，画出弹力云','落空了 · 还剩 {n} 次机会',
      '全部到家','每只只弹一次，不能落空','摘齐星星','最少弹跳 {n}','开启声音','关闭声音','星星 {n} / 72','一次最多留三朵云，落空三次就重试。'
    ],
    en:[
      'Cloud Rescue','Levels','Pause','Resume','Retry','Next','Everyone’s home!','Safe at home!','Give it another go',
      'Trace the tilted cloud to bounce home','Draw below the paws. Bounce to the lower side','Hold to aim, release to draw','Aim for the dotted ring as the island moves','Wind bends the flight path','Two at once! Draw two clouds ahead','Bounce off the sides to reach stars',
      'Catch them with another cloud!','Swipe to draw a springy cloud','Missed! {n} tries left',
      'Bring everyone home','One bounce each, no misses','Collect every star','Fewest bounces · {n}','Sound on','Mute','Stars {n} / 72','Up to three clouds at once. Three misses end the round.'
    ],
    ja:[
      '雲の救助隊','ステージ','一時停止','続ける','もう一度','次へ','みんなおかえり！','無事に到着！','もう一度挑戦',
      '点線に沿って雲を描いて、おうちへ','足元に雲を描こう。低い方に跳ねるよ','長押しで狙い、離すと雲ができるよ','島が動くよ。点線の輪を狙おう','風で軌道が曲がるよ','一緒に落ちるよ。先に雲を２つ描こう','壁で跳ね返って星を取ろう',
      'もう一度雲で受け止めよう！','指を滑らせて雲を描こう','落ちちゃった！ あと{n}回',
      '全員おうちへ','落とさず１匹１回で','星を全部集める','最少バウンド数 {n}','音をオン','音をオフ','星 {n} / 72','雲は同時に３つまで。３回落とすとやり直し。'
    ],
    ko:[
      '구름 구조대','단계 선택','일시 정지','계속','다시 하기','다음','모두 집에 왔어요!','무사히 도착!','한 번 더 도전해요',
      '점선을 따라 구름을 그려 집으로 보내요','발밑에 구름을 그리면 낮은 쪽으로 튀어요','꾹 눌러 조준하고 놓으면 구름이 생겨요','섬이 움직여요. 점선 원을 노려요','바람이 경로를 바꿔요','둘이 함께 와요. 구름 두 개를 미리 그려요','벽에 튕겨 별을 모아요',
      '구름을 다시 그려 받아 주세요!','쓱 그리면 구름이 생겨요','놓쳤어요! 기회 {n}번 남음',
      '모두 집으로','놓치지 않고 한 마리당 한 번씩','별 모두 모으기','최소 튕긴 횟수 {n}','소리 켜기','소리 끄기','별 {n} / 72','구름은 최대 세 개까지 그려요. 세 번 놓치면 다시 시작해요.'
    ],
    fr:[
      'Secours des nuages','Niveaux','Pause','Reprendre','Rejouer','Suite','Tous à la maison !','Bien arrivés !','Encore un essai ?',
      'Suis le pointillé pour rebondir vers la maison','Trace sous les pattes. Le côté bas donne la direction','Maintiens pour viser, relâche pour tracer','L’île bouge. Vise le cercle en pointillé','Le vent dévie la trajectoire','Deux à la fois ! Prépare deux nuages','Rebondis sur les bords pour les étoiles',
      'Dessine vite un autre nuage !','Glisse pour tracer un nuage','Raté ! Essais restants · {n}',
      'Ramener tout le monde','Un rebond chacun, aucun raté','Toutes les étoiles','Record de rebonds · {n}','Activer le son','Couper le son','Étoiles {n} / 72','Trois nuages à la fois. Après trois chutes, il faut recommencer.'
    ],
    de:[
      'Wolkenrettung','Level','Pause','Weiter','Nochmal','Nächstes','Alle sind zu Hause!','Gut gelandet!','Noch ein Versuch',
      'Zeichne die schräge Wolke nach und spring heim','Male unter den Pfoten. Die tiefere Seite gibt die Richtung an','Halte zum Zielen, lass für die Wolke los','Die Insel bewegt sich. Ziele auf den gestrichelten Ring','Der Wind krümmt die Flugbahn','Zwei auf einmal! Zeichne zwei Wolken vor','Pralle für die Sterne am Rand ab',
      'Fang sie mit einer neuen Wolke!','Wische für eine Sprungwolke','Verpasst! Versuche übrig · {n}',
      'Alle nach Hause bringen','Je ein Sprung, kein Absturz','Alle Sterne sammeln','Wenigste Sprünge · {n}','Ton an','Ton aus','Sterne {n} / 72','Bis zu drei Wolken gleichzeitig. Nach drei Abstürzen geht es von vorn los.'
    ],
    es:[
      'Rescate en las nubes','Niveles','Pausa','Seguir','Reintentar','Siguiente','¡Todos en casa!','¡A salvo!','Inténtalo otra vez',
      'Sigue la línea para saltar a casa','Dibuja bajo las patas. Saltan hacia el lado bajo','Mantén para apuntar y suelta para dibujar','La isla se mueve. Apunta al círculo punteado','El viento desvía el salto','¡Caen dos! Prepara dos nubes','Rebota en los bordes para llegar a las estrellas',
      '¡Dibuja otra nube para atraparlos!','Desliza para dibujar una nube','¡Se cayó! Intentos restantes · {n}',
      'Todos en casa','Un salto por animal, sin caídas','Todas las estrellas','Mínimo de saltos · {n}','Activar sonido','Silenciar','Estrellas {n} / 72','Hasta tres nubes a la vez. Tras tres caídas, vuelve a empezar.'
    ],
    'pt-BR':[
      'Resgate nas nuvens','Fases','Pausa','Continuar','Tentar de novo','Avançar','Todos em casa!','A salvo!','Tente outra vez',
      'Siga o tracejado para pular até a casa','Desenhe sob as patas. O pulo vai para o lado mais baixo','Segure para mirar e solte para desenhar','A ilha se move. Mire no círculo pontilhado','O vento desvia o salto','Dois de uma vez! Prepare duas nuvens','Rebata nas bordas para pegar as estrelas',
      'Desenhe outra nuvem para pegar o bichinho!','Deslize para desenhar uma nuvem','Caiu! Tentativas restantes · {n}',
      'Todos em casa','Um salto por bichinho, sem quedas','Todas as estrelas','Menos saltos · {n}','Ativar som','Silenciar','Estrelas {n} / 72','Até três nuvens por vez. Depois de três quedas, tente de novo.'
    ],
    "vi": [
      "Đội cứu hộ mây", "Chọn màn", "Tạm dừng", "Tiếp tục", "Thử lại", "Tiếp", "Mọi người về nhà rồi!", "Về nhà an toàn rồi!", "Đón lại nhé!", "Vẽ mây nghiêng theo nét đứt để bạn nhỏ nảy về nhà",
      "Vẽ mây dưới chân. Bạn nhỏ sẽ nảy về phía thấp hơn", "Giữ để ngắm chậm, thả để tạo mây", "Đảo di chuyển, hãy nhắm vòng tròn nét đứt", "Gió làm cong đường bay", "Hai bạn cùng rơi, vẽ sẵn hai đám mây",
      "Mượn lực bật từ hai bên để hái sao", "Vẽ thêm mây để đón bạn nào!", "Vẽ một nét ngắn để tạo mây nảy", "Lỡ! Còn {n} lần thử", "Đưa cả nhóm về nhà", "Mỗi bạn nảy một lần, không để rơi",
      "Hái đủ sao", "Ít lần nảy nhất · {n}", "Bật âm thanh", "Tắt âm thanh", "Sao {n} / 72", "Tối đa ba đám mây cùng lúc. Để rơi ba lần thì phải thử lại."
    ],
    "tr": [
      "Bulut kurtarma", "Bölümler", "Duraklat", "Devam et", "Tekrar dene", "İleri", "Herkes eve döndü!", "Eve sağ salim vardılar!", "Bir daha yakala!", "Eve zıplatmak için kesik çizgi boyunca eğik bir bulut çiz",
      "Ayaklarının altına bulut çiz. Alçak uca doğru sıçrarlar", "Yavaşça nişan almak için basılı tut, bırakınca bulut oluşur", "Ada hareket ediyor. Kesik çizgili halkayı hedefle", "Rüzgâr uçuş yönünü değiştirir",
      "İkisi birden düşüyor, önceden iki bulut çiz", "Yıldızları toplamak için yanlardan sektir", "Bir bulut daha çizip yakala!", "Kısa bir çizgiyle zıplatan bulut yap",
      "Kaçırdın! {n} deneme kaldı", "Herkesi eve ulaştır", "Her birini bir kez zıplat, hiç kaçırma", "Her yıldızı topla", "En az sıçrama · {n}", "Sesi aç",
      "Sesi kapat", "Yıldızlar {n} / 72", "Aynı anda en fazla üç bulut olabilir. Üç kez kaçırırsan baştan denersin."
    ],
    "id": [
      "Tim Penyelamat Awan", "Level", "Jeda", "Lanjutkan", "Coba lagi", "Lanjut", "Semuanya pulang!", "Selamat sampai di rumah!", "Coba tangkap lagi!", "Ikuti garis putus-putus agar temanmu memantul pulang",
      "Gambar awan di bawah kaki. Pantulan mengarah ke sisi yang lebih rendah", "Tahan untuk membidik perlahan, lepas untuk membuat awan", "Pulau bergerak. Bidik lingkaran putus-putus",
      "Angin membelokkan lintasan", "Dua teman jatuh bersama. Siapkan dua awan", "Pantulkan ke dinding untuk meraih bintang", "Gambar awan lagi untuk menangkapnya!",
      "Tarik garis pendek untuk membuat awan pemantul", "Luput! Sisa kesempatan · {n}", "Antar semua pulang", "Satu pantulan per teman, tanpa luput",
      "Kumpulkan semua bintang", "Pantulan tersedikit · {n}", "Nyalakan suara", "Matikan suara", "Bintang {n} / 72", "Maksimal tiga awan sekaligus. Kalau tiga kali luput, coba lagi."
    ],
    "zh-TW": [
      "雲朵救援隊", "選關", "暫停", "繼續", "再來一次", "下一關", "全部到家啦！", "安全到家！", "再接一次吧", "沿虛線斜著畫雲，彈回小屋", "在腳下畫雲，向哪邊低就往哪邊彈", "按住慢瞄，鬆手成雲", "瞄準虛線圈，浮島會移動", "風會吹彎彈道", "兩隻一起落，提前畫兩朵雲",
      "借兩側反彈，繞路摘星", "再畫一朵雲，接住它！", "劃一小段，畫出彈力雲", "落空了 · 還剩 {n} 次機會", "全部到家", "每隻只彈一次，不能落空", "摘齊星星", "最少彈跳 {n}", "開啟聲音", "關閉聲音", "星星 {n} / 72", "一次最多留三朵雲，落空三次就重試。"
    ],
    "ru": [
      "Спасатели облаков", "Уровни", "Пауза", "Продолжить", "Ещё раз", "Далее", "Все дома!", "Все целы и дома!", "Попробуй поймать ещё раз!", "Проведи по пунктиру, чтобы зверёк отскочил к дому",
      "Нарисуй облако под лапками. Зверёк отскочит в сторону нижнего края", "Удерживай, чтобы замедлить время и прицелиться. Отпусти, чтобы создать облако", "Остров движется. Целься в пунктирный круг",
      "Ветер меняет траекторию", "Двое падают вместе. Заранее нарисуй два облака", "Оттолкнись от стенок, чтобы собрать звёзды", "Нарисуй ещё облако и поймай зверька!",
      "Проведи короткую черту, чтобы создать облако-пружинку", "Мимо! Осталось попыток · {n}", "Спасти всех", "По одному отскоку, без промахов",
      "Собрать все звёзды", "Минимум отскоков · {n}", "Включить звук", "Выключить звук", "Звёзды {n} / 72", "На поле может быть до трёх облаков. После трёх промахов начни заново."
    ],
    "it": [
      "Soccorso tra le nuvole", "Livelli", "Pausa", "Riprendi", "Riprova", "Avanti", "Tutti a casa!", "A casa sani e salvi!", "Prova a prenderli di nuovo!", "Segui il tratteggio per far rimbalzare l’amico verso casa",
      "Disegna una nuvola sotto le zampe. Il rimbalzo va verso il lato più basso", "Tieni premuto per rallentare e mirare, rilascia per creare la nuvola", "L’isola si muove. Mira al cerchio tratteggiato",
      "Il vento piega la traiettoria del volo", "Cadono in due. Prepara due nuvole", "Sfrutta i rimbalzi sulle pareti per prendere le stelle", "Disegna un’altra nuvola per prenderlo!",
      "Traccia una linea breve per creare una nuvola elastica", "Mancato! Tentativi rimasti · {n}", "Porta tutti a casa", "Un rimbalzo a testa, senza errori", "Raccogli tutte le stelle",
      "Minimo di rimbalzi · {n}", "Attiva audio", "Disattiva audio", "Stelle {n} / 72", "Puoi lasciare fino a tre nuvole alla volta. Dopo tre errori si ricomincia."
    ]
  }
  const dict={}
  for(const [language,rows] of Object.entries(strings)){
    dict[language]=Object.fromEntries(keys.map((key,i)=>[key,rows[i]]))
  }
  const extrarin = {
    ringTitle: "风环救援|Wind rings|風の輪|바람 고리|Anneaux de vent|Windringe|Aros de viento|Aros de vento|Vòng gió|Rüzgâr halkası|Cincin angin|風環救援|Кольца ветра|Anelli di vento",
    ringGuide: "向上穿环，借箭头的风回家|Fly up through the ring and ride the gust home|輪を上に抜け、風に乗って帰ろう|위로 고리를 통과해 바람을 타고 귀가하세요|Monte dans l’anneau et suis la rafale|Durch den Ring aufwärts, mit dem Wind heim|Cruza el aro al subir y vuelve con el viento|Suba pelo aro e volte com o vento|Bay lên qua vòng rồi theo gió về nhà|Halkadan yüksel, rüzgârla eve dön|Naik lewat cincin, pulang bersama angin|向上穿環，借箭頭的風回家|Взлети сквозь кольцо и лети по ветру|Sali nell’anello e sfrutta il vento",
    ringBank: "向上穿环，借侧壁反弹摘星|Rise through the ring and bank off a wall for the star|輪を上に抜け壁で跳ねて星を取る|위로 고리를 지나 벽에 튕겨 별을 얻어요|Monte par l’anneau et rebondis sur le mur|Durch den Ring aufwärts, per Bande zum Stern|Sube por el aro y rebota en la pared|Suba pelo aro e rebata na parede|Bay lên qua vòng rồi bật tường lấy sao|Halkadan geç ve duvardan sekerek yıldızı al|Naik lewat cincin dan pantulkan ke dinding|向上穿環，借側壁反彈摘星|Вверх через кольцо, от стены к звезде|Sali nell’anello e rimbalza sul muro",
  };
  for(const [key,line] of Object.entries(extrarin)){
    const values=line.split('|');
    ["zh-CN","en","ja","ko","fr","de","es","pt-BR","vi","tr","id","zh-TW","ru","it"].forEach((lang,i)=>{dict[lang][key]=values[i]});
  }
  BooplandI18n.register('cloud-rescue',dict)
})()
