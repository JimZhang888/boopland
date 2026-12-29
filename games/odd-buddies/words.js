(() => {
  const codes=['zh-CN','en','ja','ko','fr','de','es','pt-BR', "vi", "tr", "id", "zh-TW", "ru", "it"]
  const rows={
    title:'谁不一样|Odd Buddies|どの子が違う？|누가 다를까?|Qui est différent ?|Wer ist anders?|¿Quién es diferente?|Quem é diferente?|Ai khác biệt?|Farklı olan kim?|Siapa yang Beda?|誰不一樣|Кто лишний?|Chi è diverso?',
    help:'怎么玩|How to play|遊び方|게임 방법|Règles|Spielregeln|Cómo jugar|Como jogar|Cách chơi|Nasıl oynanır|Cara bermain|怎麼玩|Как играть|Come si gioca',
    close:'关闭|Close|閉じる|닫기|Fermer|Schließen|Cerrar|Fechar|Đóng|Kapat|Tutup|關閉|Закрыть|Chiudi',
    album:'动物图册|Sticker book|シール帳|스티커북|Album|Sammelalbum|Álbum|Álbum|Album thú|Hayvan albümü|Album hewan|動物圖冊|Альбом зверят|Album degli animali',
    hint:'提示|Hint|ヒント|힌트|Indice|Tipp|Pista|Dica|Gợi ý|İpucu|Petunjuk|提示|Подсказка|Aiuto',
    calm:'慢慢找|Relax|のんびり|천천히|Détente|In Ruhe|Sin prisa|Sem pressa|Thư thả|Rahat oyun|Santai|慢慢找|Без спешки|Con calma',
    rush:'限时连胜|Time rush|タイム戦|시간 도전|Contre-la-montre|Zeitspiel|Contrarreloj|Contra o tempo|Đua giờ|Süreli seri|Kejar waktu|限時連勝|На время|A tempo',
    ask:'点出不一样的那只|Tap the odd one out|違う子をタップ|다른 한 마리를 톡!|Touche l’intrus|Tippe das andere Tier an|Toca el animal diferente|Toque no bichinho diferente|Chạm con vật khác biệt|Farklı olana dokun|Ketuk hewan yang berbeda|點出不一樣的那隻|Нажми на непохожего зверька|Tocca l’animale diverso',
    pick:'第 {n} 只|Animal {n}|{n} 番の子|동물 {n}|Animal {n}|Tier {n}|Animal {n}|Bichinho {n}|Con vật thứ {n}|Hayvan {n}|Hewan {n}|第 {n} 只|Зверёк {n}|Animale {n}',
    progress:'第 {n} 页 · 第 {i}/6 题|Page {n} · {i}/6|{n} ページ · {i}/6|{n}쪽 · {i}/6|Page {n} · {i}/6|Seite {n} · {i}/6|Página {n} · {i}/6|Página {n} · {i}/6|Trang {n} · {i}/6|Sayfa {n} · {i}/6|Halaman {n} · {i}/6|第 {n} 頁 · 第 {i}/6 題|Стр. {n} · {i}/6|Pagina {n} · {i}/6',
    miss:'这只一样，再看看|Same as the others. Try again!|この子は同じ。もう一度！|이 친구는 같아요. 다시!|Comme les autres. Réessaie !|Das Tier ist gleich. Noch mal!|Es igual. ¡Prueba otra vez!|Esse é igual. Tente de novo!|Giống các bạn rồi, xem lại nhé!|Diğerleri gibi. Tekrar dene!|Sama seperti yang lain. Coba lagi!|這隻一樣，再看看|Этот как все. Поищи ещё!|Come gli altri. Riprova!',
    look:'看这里|Look here|ここだよ|여기예요|Regarde ici|Schau hier|Mira aquí|Olhe aqui|Nhìn kìa|Şuraya bak|Lihat di sini|看這裡|Смотри сюда|Guarda qui',
    ear:'耳朵|Ears|耳|귀|Oreilles|Ohren|Orejas|Orelhas|Tai|Kulaklar|Telinga|耳朵|Уши|Orecchie',
    tail:'尾巴|Tail|しっぽ|꼬리|Queue|Schwanz|Cola|Cauda|Đuôi|Kuyruk|Ekor|尾巴|Хвост|Coda',
    eyes:'眼睛|Eyes|目|눈|Yeux|Augen|Ojos|Olhos|Mắt|Gözler|Mata|眼睛|Глаза|Occhi',
    mouth:'嘴巴|Mouth|口|입|Bouche|Mund|Boca|Boca|Miệng|Ağız|Mulut|嘴巴|Рот|Bocca',
    hat:'头顶|Headwear|頭の上|머리 위|Sur la tête|Kopfschmuck|Sobre la cabeza|Na cabeça|Trên đầu|Başın üstü|Atas kepala|頭頂|Макушка|Sulla testa',
    mark:'发饰|Hair clip|髪飾り|머리핀|Barrette|Haarspange|Adorno|Enfeite|Kẹp tóc|Toka|Jepit rambut|髮飾|Заколка|Fermaglio',
    paw:'小爪子|Paws|手|앞발|Pattes|Pfoten|Patitas|Patinhas|Bàn chân|Pençeler|Kaki|小爪子|Лапки|Zampe',
    bib:'肚皮图案|Belly pattern|おなかの柄|배 무늬|Motif sur le ventre|Bauchmuster|Dibujo en la barriga|Desenho na barriga|Họa tiết trên bụng|Karnındaki desen|Pola perut|肚皮圖案|Узор на животе|Disegno sulla pancia',
    neck:'脖子上|Neckwear|首もと|목 장식|Autour du cou|Am Hals|En el cuello|No pescoço|Quanh cổ|Boyun|Leher|脖子上|На шее|Sul collo',
    pause:'暂停|Pause|一時停止|일시 정지|Pause|Pause|Pausa|Pausa|Tạm dừng|Duraklat|Jeda|暫停|Пауза|Pausa',
    go:'开始|Start|スタート|시작|Jouer|Start|Empezar|Começar|Bắt đầu|Başla|Mulai|開始|Начать|Inizia',
    resume:'继续|Resume|続ける|계속|Reprendre|Weiter|Continuar|Continuar|Tiếp tục|Devam et|Lanjutkan|繼續|Продолжить|Riprendi',
    again:'再玩一次|Play again|もう一度|다시 하기|Rejouer|Noch mal|Otra vez|Jogar de novo|Chơi lại|Tekrar oyna|Main lagi|再玩一次|Ещё раз|Rigioca',
    next:'下一页|Next page|次のページ|다음 쪽|Page suivante|Nächste Seite|Página siguiente|Próxima página|Trang kế tiếp|Sonraki sayfa|Halaman berikutnya|下一頁|Следующая страница|Pagina successiva',
    calmRule:'每页找出 6 只，收集一张贴纸。点灯泡看线索，再点就圈出答案。|Find 6 to earn a sticker. Tap the bulb for a clue, then again to reveal the answer.|6 匹見つけるとシールがもらえるよ。電球を押すとヒント、もう一度押すと答えが出るよ。|6마리를 찾으면 스티커를 받아요. 전구를 한 번 누르면 힌트, 두 번 누르면 정답이 보여요.|Trouve 6 intrus pour gagner un autocollant. Touche l’ampoule pour un indice, puis pour la réponse.|Finde 6 Tiere für einen Sticker. Tippe für einen Tipp auf die Lampe, für die Lösung noch einmal.|Encuentra 6 para ganar una pegatina. Toca la bombilla para ver una pista y otra vez para ver la respuesta.|Ache 6 para ganhar um adesivo. Toque na lâmpada para ver uma dica e de novo para ver a resposta.|Tìm đúng 6 con trên mỗi trang để nhận một nhãn dán. Chạm bóng đèn để xem gợi ý, chạm lần nữa để khoanh đáp án.|Her sayfada 6 hayvan bulup bir çıkartma kazan. İpucu için ampule, yanıtı daire içine almak için tekrar ampule dokun.|Temukan 6 hewan di tiap halaman untuk mendapat stiker. Ketuk lampu untuk petunjuk, lalu ketuk lagi untuk melingkari jawabannya.|每頁找出 6 只，收集一張貼紙。點燈泡看線索，再點就圈出答案。|Найди 6 зверят на странице, чтобы получить наклейку. Нажми на лампочку для подсказки, ещё раз — чтобы обвести ответ.|Trova 6 animali per pagina per ottenere un adesivo. Tocca la lampadina per un indizio e di nuovo per cerchiare la risposta.',
    perfect:'不用提示、全对得星。点图册可重玩。|No hints or misses earns a star. Replay pages in the book.|ヒントなしで全問正解すると星がつくよ。シール帳から再挑戦できるよ。|힌트와 실수 없이 별을 받아요. 스티커북에서 다시 할 수 있어요.|Sans faute ni indice, gagne une étoile. Rejoue depuis l’album.|Ohne Tipps und Fehler gibt es einen Stern. Spiele Seiten im Album erneut.|Sin pistas ni fallos ganas una estrella. Repite desde el álbum.|Sem dicas nem erros, você ganha uma estrela. Jogue de novo pelo álbum.|Đúng hết mà không dùng gợi ý thì được sao. Chạm vào album để chơi lại.|Hatasız ve ipucusuz bitirirsen yıldız kazanırsın. Tekrar oynamak için albüme dokun.|Jawab semua dengan benar tanpa petunjuk untuk mendapat bintang. Ketuk album untuk bermain lagi.|不用提示、全對得星。點圖冊可重玩。|За страницу без ошибок и подсказок получишь звезду. Открой альбом, чтобы сыграть снова.|Completa la pagina senza errori né aiuti per ottenere una stella. Tocca l’album per rigiocare.',
    rushRule:'30 秒内尽量多找。每连对 5 只加 3 秒，点错扣 3 秒、连胜归零。|Find as many as you can in 30 s. Every 5 in a row adds 3 s. A miss costs 3 s and breaks the streak.|30 秒で何匹見つかる？ 5 連続正解ごとに 3 秒追加。ミスで 3 秒減り、連続記録もリセット。|30초 동안 최대한 많이 찾아요. 5연속 정답마다 3초 추가. 틀리면 3초가 줄고 연속 기록이 끊겨요.|Trouve un maximum d’intrus en 30 s. Chaque série de 5 ajoute 3 s. Une erreur coûte 3 s et brise la série.|Finde möglichst viele in 30 s. Je 5 Treffer in Folge bringen 3 s. Ein Fehler kostet 3 s und beendet die Serie.|Encuentra tantos como puedas en 30 s. Cada 5 aciertos seguidos sumas 3 s. Un fallo resta 3 s y rompe la racha.|Ache o máximo em 30 s. A cada 5 acertos seguidos, ganhe 3 s. Um erro tira 3 s e quebra a sequência.|Tìm càng nhiều càng tốt trong 30 giây. Cứ 5 lần đúng liên tiếp được cộng 3 giây. Chạm sai trừ 3 giây và mất chuỗi.|30 saniyede olabildiğince çok hayvan bul. Art arda her 5 doğruda 3 saniye kazanırsın. Hata yaparsan 3 saniye kaybeder ve seriyi sıfırlarsın.|Temukan sebanyak mungkin dalam 30 detik. Setiap 5 jawaban benar beruntun menambah 3 detik. Salah ketuk mengurangi 3 detik dan mengakhiri rentetanmu.|30 秒內儘量多找。每連對 5 只加 3 秒，點錯扣 3 秒、連勝歸零。|Найди как можно больше зверят за 30 секунд. Каждые 5 верных ответов подряд дают 3 секунды. Ошибка отнимает 3 секунды и обнуляет серию.|Trovane più che puoi in 30 secondi. Ogni 5 risposte corrette di fila guadagni 3 secondi. Un errore ti costa 3 secondi e azzera la serie.',
    sticker:'新贴纸！|New sticker!|新しいシール！|새 스티커!|Nouvel autocollant !|Neuer Sticker!|¡Nueva pegatina!|Novo adesivo!|Nhãn dán mới!|Yeni çıkartma!|Stiker baru!|新貼紙！|Новая наклейка!|Nuovo adesivo!',
    full:'集齐 12 张贴纸！|All 12 stickers!|シール 12 枚そろった！|스티커 12장 완성!|12 autocollants !|Alle 12 Sticker!|¡Las 12 pegatinas!|12 adesivos completos!|Đủ 12 nhãn dán rồi!|12 çıkartma da senin!|Lengkap 12 stiker!|集齊 12 張貼紙！|Собраны все 12 наклеек!|Hai tutti e 12 gli adesivi!',
    clear:'找齐啦！|All found!|全部見つけた！|다 찾았어요!|Tous trouvés !|Alle gefunden!|¡Todos encontrados!|Achou todos!|Tìm đủ rồi!|Hepsini buldun!|Semua ditemukan!|找齊啦！|Все найдены!|Trovati tutti!',
    over:'时间到！|Time’s up!|時間切れ！|시간 끝!|Temps écoulé !|Zeit vorbei!|¡Tiempo!|Tempo esgotado!|Thời gian đã hết!|Zaman doldu!|Waktu habis!|時間到！|Время истекло!|Il tempo è scaduto!',
    record:'新纪录！|New record!|新記録！|신기록!|Nouveau record !|Neuer Rekord!|¡Nuevo récord!|Novo recorde!|Kỷ lục mới!|Yeni rekor!|Rekor baru!|新紀錄！|Новый рекорд!|Nuovo record!',
    unique:'找出只出现一次的细节|Find the detail that appears only once|一つだけの特徴を探そう|한 번만 나오는 특징을 찾아요|Trouve le détail unique|Finde das einmalige Detail|Busca el detalle que no se repite|Ache o detalhe que só aparece uma vez|Tìm chi tiết chỉ xuất hiện một lần|Sadece bir kez görünen detayı bul|Cari detail yang hanya muncul sekali|找出只出現一次的細節|Найди деталь, которая встречается один раз|Trova il dettaglio che appare solo una volta',
    streak:'{n} 连胜|{n} in a row|{n} 連続|{n}연속|Série de {n}|{n} in Folge|Racha de {n}|{n} em sequência|Đúng liền {n} lần|Seri {n}|{n} berturut-turut|{n} 連勝|{n} подряд|{n} in fila',
    top:'最高连胜 {n}|Best streak {n}|最高 {n} 連続|최고 {n}연속|Meilleure série {n}|Beste Serie {n}|Mejor racha {n}|Melhor sequência {n}|Chuỗi tốt nhất {n}|En iyi seri {n}|Rekor beruntun {n}|最高連勝 {n}|Лучшая серия {n}|Serie record {n}',
    best:'最佳 {n}|Best {n}|ベスト {n}|최고 {n}|Record {n}|Rekord {n}|Récord {n}|Recorde {n}|Kỷ lục {n}|Rekor {n}|Terbaik {n}|最佳 {n}|Рекорд {n}|Record {n}',
    score:'找到 {n} 只|Found {n}|{n} 匹発見|{n}마리 발견|Intrus trouvés {n}|Gefunden {n}|Encontrados {n}|Encontrados {n}|Đã tìm thấy {n}|Bulunan · {n}|Ditemukan · {n}|找到 {n} 只|Найдено {n}|Animali trovati · {n}',
    lost:'点错了 −3 秒|Miss −3 s|ミス −3 秒|실수 −3초|Erreur −3 s|Fehler −3 s|Fallo −3 s|Erro −3 s|Nhầm rồi −3 giây|Yanlış −3 sn|Salah −3 detik|點錯了 −3 秒|Ошибка −3 с|Errore −3 s',
    plus:'+3 秒|+3 s|+3 秒|+3초|+3 s|+3 s|+3 s|+3 s|+3 giây|+3 saniye|+3 detik|+3 秒|+3 сек|+3 sec',
    storage:'仅本次有效，无法保存|Session only. Cannot save.|保存できません|저장할 수 없어요|Sauvegarde impossible|Speichern nicht möglich|No se puede guardar|Não foi possível salvar|Không thể lưu, chỉ dùng được trong lần chơi này.|Kayıt yapılamıyor. İlerleme yalnızca bu oturumda kalır.|Tak bisa menyimpan. Progres hanya berlaku untuk sesi ini.|僅本次有效，無法儲存|Не удалось сохранить. Прогресс доступен только в этом сеансе.|Impossibile salvare. I progressi valgono solo per questa sessione.'
  }
  const dict={}
  codes.forEach((code,i)=>{
    dict[code]={}
    for(const [key,row] of Object.entries(rows))dict[code][key]=row.split('|')[i]
  })
  BooplandI18n.register('odd-buddies',dict)
})()
