'use strict';
(()=>{
 const keys='title help pause close fields timed practice retry resume next won lost over best saved storage lead keep fear split crossing black speed free change'.split(' ');
 const translations={
 'zh-CN':[
 '牧羊犬出动|怎么玩|暂停|关闭|选择牧场|计时|练习|重试|继续|下一关|全员入栏！|时间到|最后一关完成！|最快|已入栏|本页可玩，进度无法保存',
 '拖动牧羊犬，绕到羊后方，慢慢赶进箭头指向的羊圈。|贴太近会惊散羊群，退一步再围拢。|羊受惊了，退开一点|看圈口的羊，黑白分开赶。|对准木桥再靠近，过河后绕到侧面。|黑羊更胆小，留点距离。|限时内全入栏得一星，越快星越多。|练习不限时，不计星和纪录。|换模式会重新开始本关。',
 '初次放牧|斜坡|两小群|铃铛声|浅水桥|往南走|分羊圈|河湾|交错小径|双桥|南北两家|最后一渡'],
 en:[
 'Sheepdog Dash|How to play|Paused|Close|Pastures|Timed|Practice|Retry|Resume|Next|All penned!|Time’s up|Last pasture clear!|Best|In pen|Progress won’t be saved.',
 'Drag the dog behind the flock. Guide them gently to the arrow.|Too close and they scatter. Back up to regroup.|Startled! Give them room.|Match each lamb to the sign on its pen.|Line up with the bridge before pushing across.|Black lambs scare easily. Keep back.|Finish in time for a star. Go faster for more.|Practice has no limit, stars or records.|Changing modes restarts this field.',
 'First steps|Hillside|Two flocks|Little bell|Shallows|Southbound|Twin pens|The bend|Crossroads|Two bridges|North & south|Last ferry'],
 ja:[
 '牧羊犬の出番|遊び方|一時停止|閉じる|牧場を選ぶ|タイム|練習|再挑戦|続ける|次へ|みんな入った！|時間切れ|最後の牧場もクリア！|最速|柵の中|進行状況を保存できません。',
 '犬をドラッグして羊の後ろへ。矢印の囲いにそっと誘導しよう。|近すぎると羊が散ります。少し離れて集めよう。|びっくり！少し離れよう|看板の羊に合わせて白と黒を別々の囲いへ。|橋の正面に集めてから渡ろう。|黒い羊は臆病。少し距離を取ろう。|時間内で星ひとつ。速いほど星が増えます。|練習は時間制限なし。星や記録は付きません。|モードを変えると最初からやり直します。',
 '初めの一歩|丘の上|二つの群れ|小さな鈴|浅瀬の橋|南へ|二つの囲い|川の曲がり角|交差点|二本の橋|北と南|最後の川渡り'],
 ko:[
 '양치기 개 출동|게임 방법|일시 정지|닫기|목장 선택|시간 도전|연습|재도전|계속|다음|모두 들어왔어요!|시간 종료|마지막 목장 완료!|최고 기록|우리 안|진행 상황을 저장할 수 없어요.',
 '개를 양 뒤로 드래그해 화살표가 가리키는 우리로 천천히 몰아 보세요.|너무 가까우면 흩어져요. 조금 물러나 모으세요.|놀랐어요! 한 발 물러나요.|표지판의 양에 맞춰 따로 몰아 주세요.|다리 앞에 모은 다음 건너세요.|검은 양은 겁이 많아요. 거리를 두세요.|시간 내에 끝내면 별 하나, 빠를수록 더 많이 받아요.|연습에는 시간 제한과 별, 기록이 없어요.|모드를 바꾸면 이 목장을 다시 시작해요.',
 '첫걸음|언덕길|두 무리|작은 방울|여울목|남쪽으로|우리 두 개|굽잇길|교차로|쌍둥이 다리|남과 북|마지막 나루'],
 fr:[
 'Chien de berger|Comment jouer|Pause|Fermer|Pâturages|Chrono|Exercice|Rejouer|Reprendre|Suite|Tous à l’abri !|Temps écoulé|Dernier pré terminé !|Record|À l’abri|Sauvegarde indisponible.',
 'Faites glisser le chien derrière le troupeau pour le guider vers la flèche.|Trop près, il se disperse. Reculez pour le regrouper.|Ils ont peur ! Reculez un peu.|Triez les agneaux selon les panneaux.|Alignez le troupeau avec le pont avant de traverser.|Les agneaux noirs sont craintifs. Gardez vos distances.|Une étoile avant la fin du temps, plus si vous allez vite.|Exercice libre, sans limite de temps, étoiles ni records.|Changer de mode relance ce pré.',
 'Premier pas|La colline|Deux groupes|Grelot|Le gué|Vers le sud|Deux enclos|Le méandre|Carrefour|Deux ponts|Nord et sud|La traversée'],
 de:[
 'Hütehund im Einsatz|Spielhilfe|Pause|Schließen|Weiden|Zeitspiel|Üben|Nochmal|Weiter|Nächste|Alle im Pferch!|Zeit vorbei|Letzte Weide geschafft!|Bestzeit|Im Pferch|Speichern nicht möglich.',
 'Zieh den Hund hinter die Herde. Treib sie sanft zum Pfeil.|Kommst du zu nah, laufen sie auseinander. Geh zurück.|Erschreckt! Halte Abstand.|Treib die Lämmer zum passenden Schild.|Sammle die Herde direkt vor der Brücke.|Schwarze Lämmer sind scheu. Halte Abstand.|Rechtzeitig gibt es einen Stern, für mehr musst du schneller sein.|Üben ohne Zeitlimit, Sterne oder Rekorde.|Ein Moduswechsel startet die Weide neu.',
 'Erste Schritte|Am Hang|Zwei Herden|Glöckchen|Die Furt|Südwärts|Zwei Pferche|Flussbiegung|Kreuzung|Brücken|Nord und Süd|Letzte Furt'],
 es:[
 'Perro pastor|Cómo jugar|Pausa|Cerrar|Praderas|Reloj|Práctica|Reintentar|Seguir|Siguiente|¡Todos dentro!|Se acabó el tiempo|¡Último prado listo!|Récord|Dentro|No se guardará el progreso.',
 'Arrastra al perro detrás del rebaño. Guíalo despacio hacia la flecha.|Si te acercas mucho, se dispersan. Retrocede para reunirlos.|¡Qué susto! Deja espacio.|Guía a cada uno al corral de su color.|Alinéalos con el puente antes de cruzar.|Los negros se asustan antes. Deja espacio.|Termina a tiempo para una estrella. Más rápido, más estrellas.|Práctica sin límite, estrellas ni récords.|Cambiar de modo reinicia el prado.',
 'Primeros pasos|La loma|Dos grupos|Cencerro|El vado|Hacia el sur|Corrales|El recodo|Cruce|Dos puentes|Norte y sur|Paso final'],
 'pt-BR':[
 'Cão pastor|Como jogar|Pausa|Fechar|Pastos|Contra o tempo|Treino|Repetir|Continuar|Próximo|Todos no cercado!|Tempo esgotado|Último pasto concluído!|Recorde|No cercado|Não será possível salvar.',
 'Arraste o cão para trás do rebanho. Guie as ovelhas devagar até a seta.|Se chegar perto demais, elas se espalham. Recue para juntá-las.|Que susto! Dê espaço.|Separe as ovelhas conforme as placas.|Alinhe o rebanho com a ponte antes de atravessar.|Ovelhas pretas se assustam fácil. Dê espaço.|Termine a tempo para ganhar uma estrela. Corra para ganhar mais.|Treino sem limite, estrelas ou recordes.|Trocar de modo reinicia o pasto.',
 'Primeiros passos|A colina|Dois grupos|Sininho|O riacho|Rumo ao sul|Dois cercados|A curva|Cruzamento|Duas pontes|Norte e sul|Travessia final'],
 "vi": [
     "Chó chăn cừu|Cách chơi|Tạm dừng|Đóng|Chọn đồng cỏ|Tính giờ|Luyện tập|Thử lại|Tiếp tục|Tiếp|Cả đàn vào chuồng rồi!|Thời gian đã hết|Xong đồng cỏ cuối cùng!|Kỷ lục|Đã vào chuồng|Vẫn chơi được nhưng không lưu tiến trình.",
     "Kéo chó vòng ra sau đàn cừu. Từ từ lùa chúng vào chuồng có mũi tên.|Đến quá gần làm cừu tản ra. Lùi lại rồi gom đàn.|Cừu sợ rồi, lùi một chút!|Nhìn hình ở cửa chuồng, lùa riêng cừu đen và trắng.|Hướng đàn tới cầu gỗ rồi tiến lại. Qua sông thì vòng sang bên.|Cừu đen dễ sợ, hãy giữ khoảng cách.|Lùa hết vào chuồng kịp giờ được một sao. Càng nhanh càng nhiều sao.|Luyện tập không tính giờ, sao hay kỷ lục.|Đổi chế độ sẽ chơi lại màn này.",
     "Bước đầu tiên|Đường dốc|Hai bầy|Chuông nhỏ|Cầu nước cạn|Đi về phía Nam|Hai chuồng|Khúc sông|Đường giao nhau|Hai cây cầu|Bắc và Nam|Phà cuối cùng"
   ],
 "tr": [
     "Çoban köpeği|Nasıl oynanır|Duraklatıldı|Kapat|Otlak seç|Süreli|Alıştırma|Tekrar dene|Devam et|İleri|Hepsi ağılda!|Zaman doldu|Son bölüm tamam!|Rekor|Ağılda|Oynayabilirsin ama ilerlemen kaydedilmez.",
     "Köpeği sürünün arkasına sürükle. Koyunları yavaşça okun gösterdiği ağıla götür.|Çok yaklaşırsan koyunlar dağılır. Geri çekilip tekrar topla.|Koyun ürktü. Biraz uzaklaş!|Girişteki koyuna bakıp siyahlarla beyazları ayrı ağıllara götür.|Yaklaşmadan önce sürüyü köprüye yönelt. Nehri geçince yana dolaş.|Siyah koyunlar çabuk ürker. Mesafeni koru.|Süre dolmadan hepsini ağıla sokup bir yıldız al. Hızlandıkça daha çok yıldız kazanırsın.|Alıştırma süresizdir. Yıldız ve rekor sayılmaz.|Mod değişince bölüm yeniden başlar.",
     "İlk adımlar|Yamaç|İki sürü|Küçük çan|Sığ su köprüsü|Güney yönünde|İki ağıl|Nehir kıvrımı|Yol ayrımı|İki köprü|Kuzey ve güney|Son feribot"
   ],
 "id": [
     "Anjing Gembala|Cara bermain|Dijeda|Tutup|Pilih padang|Berwaktu|Latihan|Coba lagi|Lanjutkan|Lanjut|Semua masuk kandang!|Waktu habis|Level terakhir selesai!|Terbaik|Di kandang|Kamu bisa bermain, tetapi progres tidak tersimpan.",
     "Seret anjing ke belakang kawanan. Giring domba perlahan ke kandang yang ditunjuk panah.|Terlalu dekat membuat domba berpencar. Mundur lalu kumpulkan lagi.|Domba ketakutan, mundur sedikit!|Lihat tanda di gerbang. Pisahkan domba hitam dan putih.|Arahkan kawanan ke jembatan kayu sebelum mendekat. Setelah menyeberang, pindah ke samping.|Domba hitam mudah takut. Jaga jarak.|Masukkan semua domba tepat waktu untuk satu bintang. Makin cepat, makin banyak bintang.|Latihan tanpa batas waktu. Bintang dan rekor tidak dihitung.|Ganti mode akan memulai ulang level ini.",
     "Langkah pertama|Lereng|Dua kelompok|Lonceng kecil|Jembatan air dangkal|Selatan|Dua kandang|Kelokan sungai|Persimpangan|Dua jembatan|Utara & Selatan|Feri terakhir"
   ],
 "zh-TW": ["牧羊犬出動|怎麼玩|暫停|關閉|選擇牧場|計時|練習|重試|繼續|下一關|全員入欄！|時間到|最後一關完成！|最快|已入欄|本頁可玩，進度無法儲存","拖曳牧羊犬，繞到羊後方，慢慢趕進箭頭指向的羊圈。|貼太近會驚散羊群，退一步再圍攏。|羊受驚了，退開一點|看圈口的羊，黑白分開趕。|對準木橋再靠近，過河後繞到側面。|黑羊更膽小，留點距離。|限時內全入欄得一星，越快星越多。|練習不限時，不計星和紀錄。|換模式會重新開始本關。","初次放牧|斜坡|兩小群|鈴鐺聲|淺水橋|往南走|分羊圈|河灣|交錯小徑|雙橋|南北兩家|最後一渡"],
 "ru": [
     "Овчарка за работой|Как играть|Пауза|Закрыть|Пастбища|На время|Тренировка|Ещё раз|Продолжить|Далее|Все в загоне!|Время истекло|Последний уровень пройден!|Рекорд|В загоне|Прогресс не будет сохранен.",
     "Заведи собаку за овец и медленно гони стадо в загон, на который указывает стрелка.|Если подойти слишком близко, овцы разбегутся. Отступи и собери стадо.|Овцы испугались. Отступи!|Смотри на значки у ворот. Чёрных и белых овец веди в разные загоны.|Сначала направь овец к мостику, потом подойди ближе. За рекой зайди сбоку.|Чёрные овцы пугливее. Держись подальше.|Загони всех вовремя и получи звезду. Чем быстрее, тем больше звёзд.|Тренировка без таймера, звёзд и рекордов.|При смене режима уровень начнётся заново.",
     "Первые шаги|Склон|Два стада|Колокольчик|Мост на мелководье|Южный путь|Два загона|Излучина|Перекресток|Два моста|Север и юг|Последний паром"
   ],
 "it": [
     "Cane pastore|Come si gioca|In pausa|Chiudi|Pascoli|A tempo|Prova|Riprova|Riprendi|Avanti|Tutte nel recinto!|Il tempo è scaduto|Ultimo livello superato!|Record|Nel recinto|I progressi non verranno salvati.",
     "Trascina il cane dietro al gregge e guida piano le pecore nel recinto indicato dalla freccia.|Se ti avvicini troppo le pecore scappano. Fai un passo indietro e radunale.|Pecore spaventate! Fai un passo indietro.|Guarda il segno all’ingresso e separa le pecore bianche dalle nere.|Prima allinea il gregge al ponte, poi avvicinati. Dopo il fiume passa di lato.|Le pecore nere si spaventano facilmente. Tieni le distanze.|Porta tutte le pecore nel recinto in tempo per una stella. Più sei veloce, più stelle ottieni.|Allenamento senza timer, stelle o record.|Cambiare modalità riavvia il livello.",
     "I primi passi|Pendenza|Due greggi|Campanella piccola|Ponte sul guado|Sud|Due recinti|Ansa del fiume|Crocevia|Due ponti|Nord & sud|L'ultimo traghetto"
   ]
 };
 const all={};
 for(const [lang,[ui,hints,names]] of Object.entries(translations)){
   const values=[...ui.split('|'),...hints.split('|')];
   all[lang]=Object.fromEntries(keys.map((k,i)=>[k,values[i]]));
   names.split('|').forEach((name,i)=>all[lang]['place'+i]=name);
 }
 const toolText = {
  "zh-CN": {
    "creep": "伏低",
    "stalkTip": "伏低后慢走，影响圈缩小，便于绕过羊群。再点站起。"
  },
  "en": {
    "creep": "Stalk",
    "stalkTip": "Stalk slowly in a smaller circle. Tap again to stand."
  },
  "ja": {
    "creep": "伏せ",
    "stalkTip": "伏せるとゆっくり歩き、影響が小さくなる。再度押すと立つ。"
  },
  "ko": {
    "creep": "낮추기",
    "stalkTip": "낮추면 천천히 걷고 영향 범위가 작아져요. 다시 누르면 일어나요."
  },
  "fr": {
    "creep": "Ramper",
    "stalkTip": "Rampez lentement pour réduire votre portée. Retouchez pour vous relever."
  },
  "de": {
    "creep": "Ducken",
    "stalkTip": "Geduckt gehst du langsamer und störst nur nahe Schafe. Nochmals drücken zum Aufstehen."
  },
  "es": {
    "creep": "Agachar",
    "stalkTip": "Agáchate para ir lento y reducir el alcance. Toca de nuevo para levantarte."
  },
  "pt-BR": {
    "creep": "Abaixar",
    "stalkTip": "Abaixe-se para ir devagar e reduzir o alcance. Toque de novo para levantar."
  },
  "vi": {
    "creep": "Cúi thấp",
    "stalkTip": "Cúi thấp để đi chậm và thu hẹp tầm ảnh hưởng. Chạm lại để đứng."
  },
  "tr": {
    "creep": "Eğil",
    "stalkTip": "Eğilerek yavaşla ve etki alanını küçült. Kalkmak için tekrar dokun."
  },
  "id": {
    "creep": "Rendah",
    "stalkTip": "Merunduk untuk memperlambat dan memperkecil jangkauan. Ketuk lagi untuk berdiri."
  },
  "zh-TW": {
    "creep": "伏低",
    "stalkTip": "伏低後慢走，影響圈縮小，便於繞過羊群。再點站起。"
  },
  "ru": {
    "creep": "Красться",
    "stalkTip": "Крадитесь медленнее и ближе к овцам. Нажмите ещё раз, чтобы встать."
  },
  "it": {
    "creep": "Abbassa",
    "stalkTip": "Abbassati per rallentare e ridurre il raggio. Tocca di nuovo per alzarti."
  }
};
 for (const code of Object.keys(all)) Object.assign(all[code],toolText[code]);
 BooplandI18n.register('meadow-herder',all);
})();
