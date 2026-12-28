(() => {
  const codes=['zh-CN','en','ja','ko','fr','de','es','pt-BR', "vi", "tr", "id", "zh-TW", "ru", "it"]
  const rows={
    title:'谁不一样|Odd Buddies|どの子が違う？|누가 다를까?|Qui est différent ?|Wer ist anders?|¿Quién es diferente?|Quem é diferente?|Ai khác biệt?|Farklı olan kim?|Siapa yang Beda?|誰不一樣|Кто лишний?|Chi è diverso?',
    help:'怎么玩|How to play|遊び方|게임 방법|Règles|Spielregeln|Cómo jugar|Como jogar|Cách chơi|Nasıl oynanır|Cara bermain|怎麼玩|Как играть|Come si gioca',
    close:'关闭|Close|閉じる|닫기|Fermer|Schließen|Cerrar|Fechar|Đóng|Kapat|Tutup|關閉|Закрыть|Chiudi',
    album:'动物图册|Sticker book|シール帳|스티커북|Album|Sammelalbum|Álbum|Álbum|Sách dán|Etiket kitabı|Buku stiker|動物圖冊|Стикер-книжка|Atlante degli animali',
    hint:'提示|Hint|ヒント|힌트|Indice|Tipp|Pista|Dica|Gợi ý|İpucu|Tips|提示|Совет|Aiuto',
    calm:'慢慢找|Relax|のんびり|천천히|Détente|In Ruhe|Sin prisa|Sem pressa|Bình tĩnh|Sakin ol|Tenang|慢慢找|Расслабься|Rilassati',
    rush:'限时连胜|Time rush|タイム戦|시간 도전|Contre-la-montre|Zeitspiel|Contrarreloj|Contra o tempo|Thời gian vội vã|Zaman sıkışıklığı|Waktu rush|限時連勝|Временная гонка|Tempo di corsa',
    ask:'点出不一样的那只|Tap the odd one out|違う子をタップ|다른 한 마리를 톡!|Touche l’intrus|Tippe das andere Tier an|Toca el animal diferente|Toque no bichinho diferente|Đánh một cái lẻ tẻ ra|Tek bir tanesini çıkar|Ketuk yang ganjil keluar|點出不一樣的那隻|Нажмите неоднозначный один из|Toccare il singolo fuori',
    pick:'第 {n} 只|Animal {n}|{n} 番の子|동물 {n}|Animal {n}|Tier {n}|Animal {n}|Bichinho {n}|Ngày {n}|Hayvan {n}|Hewan {n}|第 {n} 只|Животные {n}|Animale {n}',
    progress:'第 {n} 页 · 第 {i}/6 题|Page {n} · {i}/6|{n} ページ · {i}/6|{n}쪽 · {i}/6|Page {n} · {i}/6|Seite {n} · {i}/6|Página {n} · {i}/6|Página {n} · {i}/6|Trang {n} · {i}/6|Sayfa {n} · {i}/6|Halaman {n} · {i}/6|第 {n} 頁 · 第 {i}/6 題|Стр. {n} · {i}/6|Pagina {n} · {i}/6',
    miss:'这只一样，再看看|Same as the others. Try again!|この子は同じ。もう一度！|이 친구는 같아요. 다시!|Comme les autres. Réessaie !|Das Tier ist gleich. Noch mal!|Es igual. ¡Prueba otra vez!|Esse é igual. Tente de novo!|Như những người khác. Thử lại!|Diğerleri gibi. Tekrar dene!|Sama seperti yang lain. Coba lagi!|這隻一樣，再看看|Как и другие. Ещё раз!|Come gli altri. Riprova!',
    look:'看这里|Look here|ここだよ|여기예요|Regarde ici|Schau hier|Mira aquí|Olhe aqui|Nhìn kìa|Şuraya bak|Lihat di sini|看這裡|Смотри сюда|Guarda qui',
    ear:'耳朵|Ears|耳|귀|Oreilles|Ohren|Orejas|Orelhas|Tai|Kulaklar|Telinga|耳朵|Уши|Orecchie',
    tail:'尾巴|Tail|しっぽ|꼬리|Queue|Schwanz|Cola|Cauda|Đuôi|Kuyruk|Ekor|尾巴|Хвост|Coda',
    eyes:'眼睛|Eyes|目|눈|Yeux|Augen|Ojos|Olhos|Mắt|Gözler|Mata|眼睛|Глаза|Occhi',
    mouth:'嘴巴|Mouth|口|입|Bouche|Mund|Boca|Boca|Miệng|Ağzını|Mulut|嘴巴|Рот|Bocca',
    hat:'头顶|Headwear|頭の上|머리 위|Sur la tête|Kopfschmuck|Sobre la cabeza|Na cabeça|Đầu|Şapka|Topi|頭頂|Головные уборы|Copricapo',
    mark:'发饰|Hair clip|髪飾り|머리핀|Barrette|Haarspange|Adorno|Enfeite|Cắt tóc|Saç bandı|Pintu rambut|髮飾|Заколка для волос|Clip per capelli',
    paw:'小爪子|Paws|手|앞발|Pattes|Pfoten|Patitas|Patinhas|Chân|Pençeler|Claw|小爪子|Лапы|Zampe',
    bib:'肚皮图案|Belly pattern|おなかの柄|배 무늬|Motif sur le ventre|Bauchmuster|Dibujo en la barriga|Desenho na barriga|Mẫu bụng|Karnındaki desen|Pola perut|肚皮圖案|Брюшная оболочка|Modello di pancia',
    neck:'脖子上|Neckwear|首もと|목 장식|Autour du cou|Am Hals|En el cuello|No pescoço|Cổ áo|Boğazlık|Di leherku|脖子上|Шейные повязки|Collane',
    pause:'暂停|Pause|一時停止|일시 정지|Pause|Pause|Pausa|Pausa|Tạm dừng|Duraklat|Jeda|暫停|Пауза|Pausa',
    go:'开始|Start|スタート|시작|Jouer|Start|Empezar|Começar|Bắt đầu|Başla|Mulai|開始|Начать|Inizia',
    resume:'继续|Resume|続ける|계속|Reprendre|Weiter|Continuar|Continuar|Tiếp tục|Devam et|Lanjutkan|繼續|Продолжить|Riprendi',
    again:'再玩一次|Play again|もう一度|다시 하기|Rejouer|Noch mal|Otra vez|Jogar de novo|Chơi lại|Tekrar oyna|Main lagi|再玩一次|Ещё раз|Rigioca',
    next:'下一页|Next page|次のページ|다음 쪽|Page suivante|Nächste Seite|Página siguiente|Próxima página|Trang kế tiếp|Sonraki sayfa|Halaman berikutnya|下一頁|Следующая страница|Pagina successiva',
    calmRule:'每页找出 6 只，收集一张贴纸。点灯泡看线索，再点就圈出答案。|Find 6 to earn a sticker. Tap the bulb for a clue, then again to reveal the answer.|6 匹見つけるとシールがもらえるよ。電球を押すとヒント、もう一度押すと答えが出るよ。|6마리를 찾으면 스티커를 받아요. 전구를 한 번 누르면 힌트, 두 번 누르면 정답이 보여요.|Trouve 6 intrus pour gagner un autocollant. Touche l’ampoule pour un indice, puis pour la réponse.|Finde 6 Tiere für einen Sticker. Tippe für einen Tipp auf die Lampe, für die Lösung noch einmal.|Encuentra 6 para ganar una pegatina. Toca la bombilla para ver una pista y otra vez para ver la respuesta.|Ache 6 para ganhar um adesivo. Toque na lâmpada para ver uma dica e de novo para ver a resposta.|Tìm 6 để có được một miếng dán. Nhấn vào bóng đèn để có một manh mối, sau đó một lần nữa để tiết lộ câu trả lời.|6\'yı bul, etiket kazanırsın. Bir ipucu için ampulü dokun, sonra cevabı ortaya çıkarmak için tekrar dokun.|Cari 6 untuk mendapatkan stiker. Tekan bohlam untuk petunjuk, kemudian lagi untuk mengungkapkan jawabannya.|每頁找出 6 只，收集一張貼紙。點燈泡看線索，再點就圈出答案。|Найти 6 заработать наклейку. Нажмите на лампу для подсказки, а затем снова, чтобы раскрыть ответ.|Trova 6 per guadagnare un adesivo. Toccare la lampadina per un indizio, poi di nuovo per rivelare la risposta.',
    perfect:'不用提示、全对得星。点图册可重玩。|No hints or misses earns a star. Replay pages in the book.|ヒントなしで全問正解すると星がつくよ。シール帳から再挑戦できるよ。|힌트와 실수 없이 별을 받아요. 스티커북에서 다시 할 수 있어요.|Sans faute ni indice, gagne une étoile. Rejoue depuis l’album.|Ohne Tipps und Fehler gibt es einen Stern. Spiele Seiten im Album erneut.|Sin pistas ni fallos ganas una estrella. Repite desde el álbum.|Sem dicas nem erros, você ganha uma estrela. Jogue de novo pelo álbum.|Không có gợi ý hay lỡ lỡ nào được một ngôi sao. Đọc lại các trang trong cuốn sách.|İpucu ya da hata yoksa yıldız kazanırsın. Kitaptaki sayfaları tekrarla.|Tidak ada petunjuk atau kegagalan mendapatkan bintang. Ulangi halaman dalam buku.|不用提示、全對得星。點圖冊可重玩。|Никаких подсказок или промахов заработать звезду. Повторение страниц в книге.|Nessun suggerimento o manca guadagna una stella. Riprodurre le pagine del libro.',
    rushRule:'30 秒内尽量多找。每连对 5 只加 3 秒，点错扣 3 秒、连胜归零。|Find as many as you can in 30 s. Every 5 in a row adds 3 s. A miss costs 3 s and breaks the streak.|30 秒で何匹見つかる？ 5 連続正解ごとに 3 秒追加。ミスで 3 秒減り、連続記録もリセット。|30초 동안 최대한 많이 찾아요. 5연속 정답마다 3초 추가. 틀리면 3초가 줄고 연속 기록이 끊겨요.|Trouve un maximum d’intrus en 30 s. Chaque série de 5 ajoute 3 s. Une erreur coûte 3 s et brise la série.|Finde möglichst viele in 30 s. Je 5 Treffer in Folge bringen 3 s. Ein Fehler kostet 3 s und beendet die Serie.|Encuentra tantos como puedas en 30 s. Cada 5 aciertos seguidos sumas 3 s. Un fallo resta 3 s y rompe la racha.|Ache o máximo em 30 s. A cada 5 acertos seguidos, ganhe 3 s. Um erro tira 3 s e quebra a sequência.|Tìm càng nhiều càng tốt trong 30 giây. Mỗi 5 trong một hàng sẽ thêm 3 s. Một lỗi mất 3 s và phá vỡ chuỗi.|30 saniye içinde bulabileceğiniz kadarını bul. Arka arkaya her 5\'te 3 saniye ekleniyor. Bir hata 3 saniyeye mal oluyor ve seriyi bozar.|Cari sebanyak mungkin dalam 30 detik. Setiap 5 berturut-turut menambahkan 3 s. A miss biaya 3 s dan mematahkan streak.|30 秒內儘量多找。每連對 5 只加 3 秒，點錯扣 3 秒、連勝歸零。|Найти столько, сколько вы можете в 30 с. Каждая 5-я подряд добавляет 3 с. Промах стоит 3 с и прерывает серию.|Trova il maggior numero possibile in 30 s. Ogni 5 di fila aggiunge 3 s. Un miss costa 3 s e interrompe la striscia.',
    sticker:'新贴纸！|New sticker!|新しいシール！|새 스티커!|Nouvel autocollant !|Neuer Sticker!|¡Nueva pegatina!|Novo adesivo!|Băng ghi mới!|Yeni etiket!|Stiker baru!|新貼紙！|Новый наклейки!|Nuovo adesivo!',
    full:'集齐 12 张贴纸！|All 12 stickers!|シール 12 枚そろった！|스티커 12장 완성!|12 autocollants !|Alle 12 Sticker!|¡Las 12 pegatinas!|12 adesivos completos!|Tất cả 12 miếng dán!|Tüm 12 etiket!|Semua 12 stiker!|集齊 12 張貼紙！|Все 12 наклеек!|Tutti i 12 adesivi!',
    clear:'找齐啦！|All found!|全部見つけた！|다 찾았어요!|Tous trouvés !|Alle gefunden!|¡Todos encontrados!|Achou todos!|Tất cả đã tìm thấy!|Hepsi buldum!|Semua ditemukan!|找齊啦！|Все найдено!|Trovatelo!',
    over:'时间到！|Time’s up!|時間切れ！|시간 끝!|Temps écoulé !|Zeit vorbei!|¡Tiempo!|Tempo esgotado!|Thời gian đã hết!|Zaman doldu!|Waktu habis!|時間到！|Время истекло!|Il tempo è scaduto!',
    record:'新纪录！|New record!|新記録！|신기록!|Nouveau record !|Neuer Rekord!|¡Nuevo récord!|Novo recorde!|Kỷ lục mới!|Yeni rekor!|Rekor baru!|新紀錄！|Новый рекорд!|Nuovo record!',
    unique:'找出只出现一次的细节|Find the detail that appears only once|一つだけの特徴を探そう|한 번만 나오는 특징을 찾아요|Trouve le détail unique|Finde das einmalige Detail|Busca el detalle que no se repite|Ache o detalhe que só aparece uma vez|Tìm chi tiết chỉ xuất hiện một lần|Sadece bir kez görünen detayı bul|Cari detail yang hanya muncul sekali|找出只出現一次的細節|Найти детали, которые появляются только один раз|Trova il dettaglio che appare solo una volta',
    streak:'{n} 连胜|{n} in a row|{n} 連続|{n}연속|Série de {n}|{n} in Folge|Racha de {n}|{n} em sequência|{n} liên tiếp|Arka arkaya {n}|{n} berturut-turut|{n} 連勝|{n} подряд|{n} in fila',
    top:'最高连胜 {n}|Best streak {n}|最高 {n} 連続|최고 {n}연속|Meilleure série {n}|Beste Serie {n}|Mejor racha {n}|Melhor sequência {n}|Điểm cao nhất {n}|En iyi seri {n}|Kemenangan beruntun tertinggi {n}|最高連勝 {n}|Лучшая серия {n}|Migliore striscia {n}',
    best:'最佳 {n}|Best {n}|ベスト {n}|최고 {n}|Record {n}|Rekord {n}|Récord {n}|Recorde {n}|Kỷ lục {n}|Rekor {n}|Terbaik {n}|最佳 {n}|Рекорд {n}|Record {n}',
    score:'找到 {n} 只|Found {n}|{n} 匹発見|{n}마리 발견|Intrus trouvés {n}|Gefunden {n}|Encontrados {n}|Encontrados {n}|Tìm thấy {n}|{n}\'yi buldum|Ditemukan {n}|找到 {n} 只|Найдено {n}|Trovato {n} volte',
    lost:'点错了 −3 秒|Miss −3 s|ミス −3 秒|실수 −3초|Erreur −3 s|Fehler −3 s|Fallo −3 s|Erro −3 s|Miss -3s|Miss -3 saniye|Miss -3 detik|點錯了 −3 秒|Пропуск −3 с|Voce principale: 3S',
    plus:'+3 秒|+3 s|+3 秒|+3초|+3 s|+3 s|+3 s|+3 s|+3 giây|+3 saniye|+3 detik|+3 秒|+3 сек|+3 sec',
    storage:'仅本次有效，无法保存|Session only. Cannot save.|保存できません|저장할 수 없어요|Sauvegarde impossible|Speichern nicht möglich|No se puede guardar|Não foi possível salvar|Chỉ có phiên họp. Không thể cứu được.|Sadece oturum. Kurtaramam.|Hanya sesi. Tak bisa menyimpan.|僅本次有效，無法儲存|Только сессия. Нельзя сохранить.|Solo sessione. Non è possibile salvare.'
  }
  const dict={}
  codes.forEach((code,i)=>{
    dict[code]={}
    for(const [key,row] of Object.entries(rows))dict[code][key]=row.split('|')[i]
  })
  BooplandI18n.register('odd-buddies',dict)
})()
