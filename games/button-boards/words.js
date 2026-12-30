(() => {
  const lines = {
    'zh-CN': [
      '纽扣拆拆屋|玩法|关闭|撤回|透视|提示|重来|木偶图册|第 {n} 关|开启声音|关闭声音',
      '点红心螺钉，装满红心盒|拆光木片上的螺钉，它就会落下|没有对应盒？先放进虚线格|一盒装满 3 颗，下一盒就会打开|先取带钥匙的螺钉|连线的两颗要一起取下|只有一个盒，留意下一种图案|外圈在上，再点透视返回',
      '先拆上面的木片|先露出连线的另一颗|暂存格不够，先配盒或撤回|没有空位了，撤回换个顺序|这条路走不通，撤回到这里|再取一颗就能装满|点闪光的螺钉',
      '拆好啦！|全部拆完啦！|下一关|再玩一次|继续|重新开始这一关？|取消|不用提示或撤回，赢得金星|金星到手！|图案|红心,蓝星,绿叶,金月,紫钻,粉花,青水滴|暂存 {a}/{b}|打开的盒子|下一盒|已收集 {a}/{b}|上页|下页|已锁定|完成'
    ],
    en: [
      'Button Workshop|How to play|Close|Undo|Peek|Hint|Restart|Toy album|Level {n}|Sound on|Sound off',
      'Tap the hearts to fill the heart box|Remove every screw to drop a piece|No matching box? Use the dotted slots|Fill a box with 3 to open the next one|Take the screw with the key first|Linked screws come out together|One box only. Watch what comes next|Outer ring on top. Tap Peek to return',
      'Remove the piece on top first|Uncover the other linked screw first|Not enough slots. Match or undo|No room left. Undo and try a new order|Dead end. Undo to this point|One more fills a box|Tap the glowing screw',
      'All packed!|All toys collected!|Next level|Play again|Continue|Restart this level?|Cancel|Earn a gold star without hints or undo|Gold star earned!|Pattern|Red heart,Blue star,Green leaf,Gold moon,Purple diamond,Pink flower,Teal drop|Stored {a}/{b}|Open boxes|Next box|Collected {a}/{b}|Previous page|Next page|Locked|Done'
    ],
    ja: [
      'ボタン工房|遊び方|閉じる|戻す|透かす|ヒント|やり直す|おもちゃ図鑑|ステージ {n}|音をオン|音をオフ',
      'ハートのネジをタップして箱へ|ネジを全部外すと板が落ちるよ|合う箱がないときは点線の枠へ|3個集めると次の箱が開くよ|鍵のついたネジを先に外そう|糸でつながったネジは一緒に外れるよ|箱は1つ。次の柄も見てね|外側が上の層。もう一度押すと戻るよ',
      '先に上の板を外そう|もう片方のネジを先に出そう|空きが足りないよ。箱に入れるか戻そう|空きがないよ。戻して順番を変えよう|行き止まり。ここまで戻そう|あと1個で箱がいっぱい|光るネジをタップ',
      '片付いたね！|全部そろったね！|次へ|もう一度|続ける|最初からやり直す？|キャンセル|ヒントも「戻す」も使わずに金の星を獲得|金の星を獲得！|柄|赤いハート,青い星,緑の葉,金の月,紫のひし形,ピンクの花,水色のしずく|仮置き {a}/{b}|開いた箱|次の箱|収集 {a}/{b}|前のページ|次のページ|ロック中|クリア'
    ],
    ko: [
      '단추 공방|게임 방법|닫기|무르기|투시|힌트|다시|장난감 도감|{n}단계|소리 켜기|소리 끄기',
      '하트 나사를 눌러 상자를 채우세요|나사를 다 빼면 나무판이 떨어져요|맞는 상자가 없다면 점선 칸에 보관해요|3개를 채우면 다음 상자가 열려요|열쇠가 달린 나사를 먼저 빼세요|실로 이어진 나사는 함께 빠져요|상자는 하나예요. 다음 무늬도 보세요|바깥쪽이 위층이에요. 투시를 다시 누르세요',
      '위쪽 나무판을 먼저 떼세요|연결된 다른 나사를 먼저 드러내세요|칸이 부족해요. 상자에 넣거나 무르세요|빈칸이 없어요. 무르고 순서를 바꿔 보세요|막혔어요. 여기까지 무르세요|하나 더 넣으면 상자가 차요|빛나는 나사를 누르세요',
      '정리 완료!|모두 모았어요!|다음 단계|다시 하기|계속|이 단계를 다시 시작할까요?|취소|힌트와 무르기 없이 금별을 받으세요|금별 획득!|무늬|빨간 하트,파란 별,초록 잎,금빛 달,보라 마름모,분홍 꽃,청록 물방울|보관 {a}/{b}|열린 상자|다음 상자|수집 {a}/{b}|이전 페이지|다음 페이지|잠김|완료'
    ],
    fr: [
      'Atelier de boutons|Règles|Fermer|Annuler|Voir|Indice|Rejouer|Album de jouets|Niveau {n}|Activer le son|Couper le son',
      'Touche les cœurs pour remplir leur boîte|Retire toutes les vis pour libérer la pièce|Pas de boîte assortie ? Utilise les cases en pointillés|Avec 3 vis, la boîte suivante s’ouvre|Retire d’abord la vis avec la clé|Les vis reliées sortent ensemble|Une seule boîte. Regarde la suivante|Le haut est à l’extérieur. Retouche Voir',
      'Retire la pièce du dessus|Dégage d’abord l’autre vis du fil|Place insuffisante. Assortis ou annule|Plus de place. Annule et change l’ordre|Impasse. Reviens à ce point|Encore une pour remplir la boîte|Touche la vis qui brille',
      'Tout est rangé !|Tous les jouets réunis !|Suite|Rejouer|Continuer|Recommencer le niveau ?|Annuler|Joue sans indice ni annulation pour gagner une étoile d’or|Étoile d’or gagnée !|Motif|Cœur rouge,Étoile bleue,Feuille verte,Lune dorée,Losange violet,Fleur rose,Goutte turquoise|Réserve {a}/{b}|Boîtes ouvertes|Boîte suivante|Collection {a}/{b}|Page précédente|Page suivante|Verrouillé|Terminé'
    ],
    de: [
      'Knopfwerkstatt|Spielregeln|Schließen|Zurück|Einblick|Tipp|Neustart|Spielzeugalbum|Level {n}|Ton an|Ton aus',
      'Tippe auf die Herzen für die Herzbox|Löse alle Schrauben, dann fällt das Brett|Keine passende Box? Nutze die gestrichelten Plätze|Nach 3 Schrauben öffnet sich die nächste Box|Löse zuerst die Schraube mit Schlüssel|Verbundene Schrauben lösen sich zusammen|Nur eine Box. Achte auf die nächste|Außen liegt oben. Tippe erneut auf Einblick',
      'Entferne zuerst das obere Brett|Lege erst die zweite Schraube frei|Zu wenig Platz. Sortiere ein oder gehe zurück|Kein Platz. Gehe zurück und ändere die Reihenfolge|Sackgasse. Bis hier zurückgehen|Noch eine, dann ist die Box voll|Tippe auf die leuchtende Schraube',
      'Alles verstaut!|Alle Spielzeuge gesammelt!|Weiter|Nochmal|Weiter|Level neu starten?|Abbrechen|Ohne Tipps und Zurückgehen gibt es einen Goldstern|Goldstern verdient!|Muster|Rotes Herz,Blauer Stern,Grünes Blatt,Goldmond,Lila Raute,Rosa Blume,Türkiser Tropfen|Ablage {a}/{b}|Offene Boxen|Nächste Box|Gesammelt {a}/{b}|Vorige Seite|Nächste Seite|Gesperrt|Geschafft'
    ],
    es: [
      'Taller de botones|Cómo jugar|Cerrar|Deshacer|Ver|Pista|Reiniciar|Álbum de juguetes|Nivel {n}|Activar sonido|Silenciar',
      'Toca los corazones para llenar su caja|Quita todos los tornillos para soltar la pieza|¿Sin caja a juego? Usa los huecos punteados|Al juntar 3 se abre otra caja|Saca primero el tornillo con llave|Los tornillos unidos salen juntos|Solo una caja. Fíjate en la siguiente|La capa superior está fuera. Pulsa Ver de nuevo',
      'Quita primero la pieza de arriba|Descubre primero el otro tornillo unido|Falta espacio. Empareja o deshaz|Sin espacio. Deshaz y cambia el orden|Sin salida. Vuelve hasta aquí|Falta uno para llenar la caja|Toca el tornillo que brilla',
      '¡Todo en orden!|¡Tienes todos los juguetes!|Siguiente|Repetir|Seguir|¿Reiniciar este nivel?|Cancelar|Gana una estrella dorada sin pistas ni deshacer|¡Estrella dorada!|Dibujo|Corazón rojo,Estrella azul,Hoja verde,Luna dorada,Rombo morado,Flor rosa,Gota turquesa|Reserva {a}/{b}|Cajas abiertas|Próxima caja|Colección {a}/{b}|Página anterior|Página siguiente|Bloqueado|Hecho'
    ],
    'pt-BR': [
      'Ateliê de botões|Como jogar|Fechar|Voltar|Espiar|Dica|Reiniciar|Álbum de brinquedos|Fase {n}|Ligar som|Desligar som',
      'Toque nos corações para encher a caixa|Tire todos os parafusos para soltar a peça|Sem caixa igual? Use os espaços pontilhados|Junte 3 para abrir a próxima caixa|Tire primeiro o parafuso com a chave|Parafusos ligados saem juntos|Só uma caixa. Veja a próxima|Por fora fica a camada de cima. Toque em Espiar outra vez',
      'Tire a peça de cima primeiro|Descubra o outro parafuso ligado|Falta espaço. Combine ou volte|Sem espaço. Volte e mude a ordem|Sem saída. Volte até aqui|Falta um para encher a caixa|Toque no parafuso brilhante',
      'Tudo guardado!|Coleção completa!|Próxima|Repetir|Continuar|Reiniciar esta fase?|Cancelar|Ganhe uma estrela dourada sem dicas nem voltas|Estrela dourada!|Estampa|Coração vermelho,Estrela azul,Folha verde,Lua dourada,Losango roxo,Flor rosa,Gota turquesa|Reserva {a}/{b}|Caixas abertas|Próxima caixa|Coleção {a}/{b}|Página anterior|Próxima página|Bloqueado|Concluído'
    ],
    "vi": [
      "Gỡ cúc áo|Cách chơi|Đóng|Hoàn tác|Xem lớp|Gợi ý|Chơi lại|Bộ sưu tập rối gỗ|Màn {n}|Bật âm thanh|Tắt âm thanh", "Chạm các vít hình tim đỏ để lấp đầy hộp tim đỏ|Tháo hết vít trên một miếng gỗ để nó rơi xuống|Chưa có hộp phù hợp? Vít sẽ nằm tạm trong ô nét đứt|Đủ 3 vít trong hộp thì hộp tiếp theo sẽ mở|Tháo vít mang chìa khóa trước|Hai vít nối với nhau phải được tháo cùng lúc|Chỉ mở một hộp. Xem hình trên hộp tiếp theo|Vòng ngoài là lớp trên cùng. Chạm Xem lớp lần nữa để trở lại",
      "Tháo miếng gỗ bên trên trước|Để lộ vít còn lại trong cặp trước|Thiếu ô tạm. Chọn vít khớp hộp hoặc hoàn tác|Hết chỗ. Hoàn tác rồi thử thứ tự khác|Hết cách đi. Đã lùi về bước còn giải được|Thêm một vít nữa là đầy hộp|Chạm vít đang nhấp nháy",
      "Tháo xong rồi!|Đã tháo hết mọi bộ!|Màn tiếp theo|Chơi lại|Tiếp tục|Chơi lại màn này từ đầu?|Hủy|Hoàn thành mà không dùng gợi ý hay hoàn tác để nhận sao vàng|Đã nhận sao vàng!|Họa tiết|Tim đỏ,Sao xanh dương,Lá xanh lá,Trăng vàng,Kim cương tím,Hoa hồng,Giọt nước xanh ngọc|Ô tạm {a}/{b}|Hộp đang mở|Hộp tiếp theo|Đã thu {a}/{b}|Trang trước|Trang kế tiếp|Đã khóa|Xong"
    ],
    "tr": [
      "Düğmeleri çöz|Nasıl oynanır|Kapat|Geri al|Katmanlar|İpucu|Baştan|Kukla albümü|Bölüm {n}|Sesi aç|Sesi kapat", "Kalpli kutuyu doldurmak için kırmızı kalpli vidalara dokun|Bir tahtanın tüm vidalarını sökünce tahta düşer|Uygun kutu yoksa vida kesik çizgili yuvada bekler|Bir kutuya 3 vida girince sıradaki kutu açılır|Önce anahtarlı vidayı sök|Birbirine bağlı iki vida birlikte sökülür|Tek kutu açık. Sıradaki simgeye bak|Dış halka en üstte. Dönmek için Katmanlar’a tekrar dokun",
      "Önce üstteki tahtayı sök|Önce bağlı vidanın diğer ucunu açığa çıkar|Boş yuva yok. Kutuya uyan vida seç veya geri al|Yer kalmadı. Hamleni geri al ve farklı bir sıra dene|Çıkmazdaydın. Çözümün mümkün olduğu adıma döndün|Kutunun dolmasına bir vida kaldı|Parlayan vidaya dokun",
      "Tüm vidaları söktün!|Tüm kuklaları söktün!|Sonraki bölüm|Tekrar oyna|Devam|Bu bölüme baştan başlamak ister misin?|İptal|Altın yıldız için ipucu kullanmadan ve hamle geri almadan bitir|Altın yıldızı kazandın!|Simge|Kırmızı kalp,Mavi yıldız,Yeşil yaprak,Altın ay,Mor elmas,Pembe çiçek,Turkuaz damla|Bekleyen {a}/{b}|Açık kutular|Sıradaki kutu|Toplanan {a}/{b}|Önceki sayfa|Sonraki sayfa|Kilitli|Bitti"
    ],
    "id": [
      "Lepas Kancing|Cara bermain|Tutup|Urung|Lihat lapisan|Petunjuk|Ulang|Album boneka kayu|Level {n}|Nyalakan suara|Matikan suara", "Ketuk sekrup hati merah untuk mengisi kotak hati merah|Lepas semua sekrup pada satu papan agar papan itu jatuh|Jika belum ada kotak yang cocok, sekrup menunggu di petak bergaris putus-putus|Saat kotak terisi 3 sekrup, kotak berikutnya terbuka|Lepas sekrup berkunci dahulu|Dua sekrup yang terhubung harus dilepas bersamaan|Hanya satu kotak terbuka. Perhatikan simbol berikutnya|Lingkaran luar di atas. Ketuk Lihat lapisan lagi untuk kembali",
      "Lepas papan di atasnya dahulu|Buka dulu akses ke sekrup pasangannya|Ruang tunggu kurang. Cocokkan kotak atau urungkan langkah|Tak ada ruang. Urungkan dan coba urutan lain|Jalan buntu. Langkah dikembalikan sampai bisa lanjut|Satu sekrup lagi untuk memenuhi kotak|Ketuk sekrup yang berkilau",
      "Semua sekrup terlepas!|Semua boneka terbongkar!|Level berikutnya|Main lagi|Lanjut|Mulai lagi level ini dari awal?|Batal|Selesaikan tanpa petunjuk atau mengurungkan langkah untuk meraih bintang emas|Bintang emas diraih!|Simbol|Hati merah,Bintang biru,Daun hijau,Bulan emas,Berlian ungu,Bunga merah muda,Tetes air toska|Menunggu {a}/{b}|Kotak terbuka|Kotak berikutnya|Terkumpul {a}/{b}|Halaman sebelumnya|Halaman berikutnya|Terkunci|Selesai"
    ],
    "zh-TW": [
      "紐扣拆拆屋|玩法|關閉|撤回|透視|提示|重來|木偶圖冊|第 {n} 關|開啟聲音|關閉聲音", "點紅心螺釘，裝滿紅心盒|拆光木片上的螺釘，它就會落下|沒有對應盒？先放進虛線格|一盒裝滿 3 顆，下一盒就會開啟|先取帶鑰匙的螺釘|連線的兩顆要一起取下|只有一個盒，留意下一種圖案|外圈在上，再點透視返回",
      "先拆上面的木片|先露出連線的另一顆|暫存格不夠，先配盒或撤回|沒有空位了，撤回換個順序|這條路走不通，撤回到這裡|再取一顆就能裝滿|點閃光的螺釘", "拆好啦！|全部拆完啦！|下一關|再玩一次|繼續|重新開始這一關？|取消|不用提示或撤回，贏得金星|金星到手！|圖案|紅心,藍星,綠葉,金月,紫鑽,粉花,青水滴|暫存 {a}/{b}|開啟的盒子|下一盒|已收集 {a}/{b}|上頁|下頁|已鎖定|完成"
    ],
    "ru": [
      "Расстегни пуговицы|Как играть|Закрыть|Отменить ход|Слои|Подсказка|Заново|Альбом кукол|Уровень {n}|Включить звук|Выключить звук", "Нажмите на винтики с красным сердцем и заполните коробку с сердцем|Дощечка упадёт, когда вы снимете с неё все винтики|Нет подходящей коробки? Винтик подождёт в пунктирной ячейке|Когда в коробке окажутся 3 винтика, откроется следующая|Сначала снимите винтик с ключом|Соединённые винтики снимаются вместе|Открыта одна коробка. Следите за следующим узором|Внешнее кольцо сверху. Снова нажмите «Слои», чтобы вернуться",
      "Сначала снимите верхнюю дощечку|Сначала откройте доступ ко второму винтику в паре|Мало ячеек. Подберите винтик к коробке или отмените ход|Места нет. Отмените ход и попробуйте другой порядок|Тупик. Вернулись к ходу, с которого можно продолжить|Ещё один винтик — и коробка полна|Нажмите на сверкающий винтик",
      "Все винтики сняты!|Все куклы разобраны!|Дальше|Ещё раз|Продолжить|Начать уровень заново?|Отмена|Пройдите уровень без подсказок и отмены ходов, чтобы получить золотую звезду|Золотая звезда ваша!|Узор|Красное сердце,Синяя звезда,Зелёный лист,Золотая луна,Фиолетовый ромб,Розовый цветок,Бирюзовая капля|В запасе {a}/{b}|Открытые коробки|Следующая коробка|Собрано {a}/{b}|Предыдущая страница|Следующая страница|Заблокировано|Готово"
    ],
    "it": [
      "Stacca i bottoni|Come si gioca|Chiudi|Annulla mossa|Strati|Aiuto|Riavvia|Album dei pupazzi|Livello {n}|Attiva audio|Disattiva audio", "Tocca le viti col cuore rosso per riempire la scatola col cuore|Togli tutte le viti da una tavoletta per farla cadere|Manca la scatola giusta? La vite aspetterà in uno spazio tratteggiato|Quando una scatola contiene 3 viti, si apre la successiva|Togli prima la vite con la chiave|Le due viti collegate si tolgono insieme|C’è una sola scatola. Guarda il simbolo successivo|L’anello esterno è sopra. Tocca di nuovo Strati per tornare",
      "Togli prima la tavoletta di sopra|Libera prima l’altra vite della coppia|Spazi insufficienti. Abbina una vite alla scatola o annulla|Spazi esauriti. Annulla e prova un altro ordine|Vicolo cieco. Sei tornato a una mossa da cui puoi proseguire|Manca una vite per riempire la scatola|Tocca la vite che brilla",
      "Tutte le viti rimosse!|Hai smontato tutti i pupazzi!|Prossimo livello|Rigioca|Continua|Ricominciare il livello?|Annulla|Finisci senza aiuti e senza annullare mosse per ottenere una stella d’oro|Stella d’oro conquistata!|Simbolo|Cuore rosso,Stella blu,Foglia verde,Luna dorata,Diamante viola,Fiore rosa,Goccia turchese|In attesa {a}/{b}|Scatole aperte|Scatola successiva|Raccolti {a}/{b}|Pagina precedente|Pagina successiva|Bloccato|Fatto"
    ]
  };
  const keys='title help close undo look hint again album level soundOn soundOff first drop store fill key pair single peek cover tie full stuck rewind almost tap win end next replay resume confirm cancel perfect gold pattern icons stash active coming collected prev forward locked done'.split(' ');
  const catalogue={};
  for(const [lang,rows] of Object.entries(lines)){
    const values=rows.join('|').split('|');
    catalogue[lang]=Object.fromEntries(keys.map((key,i)=>[key,values[i]]))
  }
  Object.values(catalogue).forEach((dict,i)=>dict.pull=["连拆","Pull","外す","풀기","Tirer","Lösen","Sacar","Tirar","Tháo","Çek","Tarik","連拆","Снять","Estrai"][i]);
  Object.values(catalogue).forEach((dict,i)=>dict.threadTip=["依次点选最多 3 组，再点中心 ✓ 连拆。","Pick up to 3 groups, then tap ✓ to pull.","3 組まで順に選び、中央の ✓ で外す。","최대 세 묶음을 고르고 가운데 ✓로 풀어요.","Choisis jusqu’à 3 groupes puis touche ✓.","Bis zu 3 Gruppen wählen, dann ✓ antippen.","Elige hasta 3 grupos y toca ✓ para sacar.","Escolha até 3 grupos e toque em ✓.","Chọn tối đa 3 nhóm rồi chạm ✓ để tháo.","En çok 3 grup seç, ✓ ile çek.","Pilih hingga 3 kelompok lalu ketuk ✓.","依次點選最多 3 組，再點中心 ✓ 連拆。","Выберите до 3 групп и нажмите ✓.","Scegli fino a 3 gruppi e tocca ✓."][i]);
  Object.values(catalogue).forEach((dict,i)=>dict.threadHelp=["透视时按拆取顺序点最多 3 组，可接着选刚露出的下层。点编号退回，点中心 ✓ 连拆。","In Peek, pick up to 3 groups in order, including pins your earlier picks uncover. Tap a number to rewind or ✓ to pull.","透かして順に3組まで選択。外すと現れる下のネジも選べます。番号で戻り、✓ で外します。","투시 중 세 묶음까지 순서대로 고르세요. 드러날 아래쪽 나사도 골라요. 숫자로 되돌리고 ✓로 풀어요.","En vue éclatée, choisis jusqu’à 3 groupes dans l’ordre, y compris les vis à découvrir. Touche un numéro pour revenir ou ✓ pour retirer.","Im Einblick bis zu 3 Gruppen der Reihe nach wählen, auch dadurch freigelegte Schrauben. Nummer zum Zurückgehen, ✓ zum Lösen.","En la vista de capas, elige hasta 3 grupos en orden, incluidos los que queden al descubierto. Toca un número para volver o ✓ para sacar.","Ao espiar, escolha até 3 grupos na ordem de retirada, incluindo os que ficarem livres. Toque no número para voltar ou em ✓ para tirar.","Khi xem lớp, chọn tối đa 3 nhóm theo thứ tự, kể cả vít sắp lộ ra. Chạm số để lùi hoặc ✓ để tháo.","Katmanlarda sırayla en çok 3 grup seç. Açığa çıkacak vidaları da seçebilirsin. Geri dönmek için sayıya, çekmek için ✓ işaretine dokun.","Saat melihat lapisan, pilih hingga 3 kelompok berurutan, termasuk sekrup yang akan terlihat. Ketuk nomor untuk mundur atau ✓ untuk menarik.","透視時按拆取順序點最多 3 組，可接著選剛露出的下層。點編號退回，點中心 ✓ 連拆。","В режиме просмотра выберите по порядку до 3 групп, в том числе винты, которые откроются. Нажмите номер для отмены или ✓ для снятия.","In anteprima scegli fino a 3 gruppi in ordine, anche le viti che verranno scoperte. Tocca un numero per tornare o ✓ per estrarre."][i]);
  BooplandI18n.register('button-boards',catalogue);
})();
