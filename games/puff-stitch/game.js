/* Boopland · 缝一只会跳的气球 */
(() => {
  'use strict';
  const slug = 'puff-stitch',
    count = 24;
  const text = {
    title: [
      '缝一只会跳的气球',
      'Stitch & Bounce',
      '縫って跳ねる風船',
      '뛰는 풍선 바느질',
      'Cousu pour sauter',
      'Hüpfballon nähen',
      'Cose un globo saltarín',
      'Costure um balão saltitante',
      "Khâu bóng biết nhảy",
      "Zıplayan balon dik",
      "Jahit Balon Melompat",
      "縫一隻會跳的氣球",
      "Сшей прыгучий шарик",
      "Cuci un palloncino",
    ],
    desc: [
      '在布偶腿上缝出气室，接好粗细气管，捏动气囊试试能跳多远。',
      'Sew air pockets into a toy’s legs, attach tubes of different widths and squeeze the bulb to see how far it jumps.',
      'ぬいぐるみの脚に空気袋を縫い、太さの違う管をつないでポンプを握ろう。',
      '인형 다리에 공기 주머니를 꿰매고 굵기가 다른 관을 연결해 펌프를 눌러요.',
      'Cousez des poches dans les pattes, raccordez des tuyaux de différentes tailles et pressez la poire.',
      'Nähe Luftkammern in die Beine, schließe Schläuche an und drücke den Blasebalg für einen weiten Sprung.',
      'Cose bolsas de aire en las patas, conecta tubos de distinto grosor y aprieta la pera para saltar.',
      'Costure bolsas de ar nas patas, ligue tubos de espessuras diferentes e aperte a bomba para pular.',
      "Xăm túi khí vào chân của đồ chơi, gắn ống có độ rộng khác nhau và ép bóng đèn để xem nó nhảy xa bao nhiêu.",
      "Oyuncak bacakları içine hava cepleri dik, farklı genişlikte tüpler tak ve ne kadar uzakta zıpladığını görmek için ampulü sık.",
      "Jahit kantong udara di kaki mainan, pasang tabung dengan lebar yang berbeda dan tekan bola lampu untuk melihat seberapa jauh ia melompat.",
      "在布偶腿上縫出氣室，接好粗細氣管，捏動氣囊試試能跳多遠。",
      "Сшить воздушные карманы в ножки игрушки, прикрепить трубки разной ширины и сжать лампу, чтобы посмотреть, как далеко она прыгает.",
      "Cuci delle sacche d’aria nelle gambe di un giocattolo, attacca tubi di larghezze diverse e schiaccia la lampadina per vedere quanto salterà.",
    ],
    album: ['作品册', 'Gallery', '作品集', '작품집', 'Galerie', 'Galerie', 'Galería', 'Galeria', "Phòng trưng bày", "Galeri", "Galeri", "作品冊", "Галерея", "Galleria"],
    help: ['玩法', 'How to play', '遊び方', '게임 방법', 'Règles', 'Anleitung', 'Cómo jugar', 'Como jogar', "Cách chơi", "Nasıl oynanır", "Cara bermain", "玩法", "Как играть", "Come si gioca"],
    undo: ['撤销', 'Undo', '戻す', '되돌리기', 'Annuler', 'Zurück', 'Deshacer', 'Desfazer', "Hoàn tác", "Geri al", "Urung", "復原", "Отмена", "Annulla"],
    reset: ['重来', 'Restart', 'やり直す', '다시 시작', 'Rejouer', 'Neustart', 'Reiniciar', 'Reiniciar', "Chơi lại", "Baştan", "Ulang", "重來", "Заново", "Riavvia"],
    menu: ['选关', 'Levels', 'ステージ', '단계', 'Niveaux', 'Stufen', 'Niveles', 'Fases', "Chọn màn", "Bölümler", "Level", "選關", "Уровни", "Livelli"],
    free: [
      '自由创作',
      'Free play',
      '自由制作',
      '자유 창작',
      'Création libre',
      'Freies Spiel',
      'Modo libre',
      'Modo livre',
      "Chơi tự do",
      "Serbest oyun",
      "Main bebas",
      "自由創作",
      "Свободная игра",
      "Gioco libero",
    ],
    next: ['下一关', 'Next', '次へ', '다음', 'Suite', 'Weiter', 'Siguiente', 'Avançar', "Tiếp", "İleri", "Lanjut", "下一關", "Далее", "Avanti"],
    done: ['完成', 'Finish', '完成', '완성', 'Finir', 'Fertig', 'Terminar', 'Concluir', "Hoàn tất", "Bitir", "Selesai", "完成", "Завершить", "Fine"],
    close: ['关闭', 'Close', '閉じる', '닫기', 'Fermer', 'Schließen', 'Cerrar', 'Fechar', "Đóng", "Kapat", "Tutup", "關閉", "Закрыть", "Chiudi"],
    back: ['继续调整', 'Edit', '手直し', '수정', 'Retoucher', 'Bearbeiten', 'Editar', 'Editar', "Sửa", "Düzenle", "Sunting", "繼續調整", "Изменить", "Modifica"],
    save: ['收藏', 'Keep', '保存', '저장', 'Garder', 'Sichern', 'Guardar', 'Salvar', "Giữ", "Sakla", "Simpan", "收藏", "Оставить", "Tieni"],
    download: [
      '下载图片',
      'Save PNG',
      '画像保存',
      '이미지 저장',
      'Image PNG',
      'Bild laden',
      'Imagen PNG',
      'Baixar PNG',
      "Lưu PNG",
      "PNG kaydet",
      "Simpan PNG",
      "下載圖片",
      "Сохранить PNG",
      "Salva PNG",
    ],
    saved: ['已收藏', 'Saved', '保存済み', '저장됨', 'Enregistré', 'Gesichert', 'Guardada', 'Salvo', "Đã lưu", "Kaydedildi", "Tersimpan", "已收藏", "Сохранено", "Salvato"],
    empty: [
      '完成作品后，点收藏就能留在这里。',
      'Finish a piece and tap Keep to display it here.',
      '作品が完成したら保存して、ここに飾りましょう。',
      '작품을 완성하고 저장하면 여기에 표시돼요.',
      'Terminez une œuvre et touchez Garder pour l’exposer ici.',
      'Mit Sichern kommt dein fertiges Werk hierher.',
      'Termina una obra y toca Guardar para verla aquí.',
      'Termine uma obra e toque em Salvar para exibi-la aqui.',
      "Kết thúc một mảnh và nhấn giữ để hiển thị nó ở đây.",
      "Bir parçayı bitir ve burada göstermek için Saklama'ya dokun.",
      "Selesaikan bagian dan tekan Pertahankan untuk menampilkannya di sini.",
      "完成作品後，點收藏就能留在這裡。",
      "Закончить кусок и нажмите держать, чтобы показать его здесь.",
      "Termina un pezzo e tocca Mantieni per visualizzarlo qui.",
    ],
    complete: [
      '完成啦！',
      'All done!',
      'できた！',
      '완성했어요!',
      'Bravo !',
      'Geschafft!',
      '¡Listo!',
      'Pronto!',
      "Đã xong rồi!",
      "Hepsi bitti!",
      "Semua selesai!",
      "完成啦！",
      "Все сделано!",
      "Tutto fatto!",
    ],
    all: [
      '全部过关！',
      'All clear!',
      '全ステージ達成！',
      '모두 완료!',
      'Tout est réussi !',
      'Alles geschafft!',
      '¡Todo superado!',
      'Tudo concluído!',
      "Xong hết!",
      "Hepsi tamam!",
      "Semua selesai!",
      "全部過關！",
      "Всё пройдено!",
      "Tutto fatto!",
    ],
    again: [
      '再试一试',
      'Try again',
      'もう一度',
      '다시 도전',
      'Encore un essai',
      'Neuer Versuch',
      'Prueba otra vez',
      'Tente de novo',
      "Thử lại",
      "Tekrar dene",
      "Coba lagi",
      "再試一試",
      "Ещё раз",
      "Riprova",
    ],
    local: [
      '已留在本次作品册，下载可永久保留。',
      'Kept for this visit. Download a copy to keep it.',
      '今回は一時保存です。画像も保存してください。',
      '이번에만 보관돼요. 이미지를 다운로드하세요.',
      'Gardé pour cette visite. Téléchargez une copie.',
      'Nur für diese Sitzung. Lade eine Kopie herunter.',
      'Solo para esta sesión. Descarga una copia.',
      'Só nesta sessão. Baixe uma cópia.',
      "Chỉ để cho chuyến thăm này. Tải xuống một bản sao để giữ nó.",
      "Bu ziyaret için sakladım. Saklamak için bir kopya indirin.",
      "Dijaga untuk kunjungan ini. Muat turun salinan untuk menyimpannya.",
      "已留在本次作品冊，下載可永久保留。",
      "Сохранил для этого визита. Загрузите копию, чтобы сохранить ее.",
      "Conservato per questa visita. Scarica una copia per conservarla.",
    ],
    recent: [
      '保留最近 12 件作品',
      'Last 12 creations',
      '最近の12作品',
      '최근 작품 12개',
      'Les 12 dernières œuvres',
      'Die letzten 12 Werke',
      'Últimas 12 obras',
      'Últimas 12 obras',
      "12 lần tạo cuối cùng",
      "Son 12 yaratılış",
      "12 penciptaan terakhir",
      "保留最近 12 件作品",
      "Последние 12 создания",
      "Ultime 12 creazioni",
    ],
    style: ['换色', 'Colors', '色替え', '색상', 'Couleurs', 'Farben', 'Colores', 'Cores', "Màu", "Renkler", "Warna", "換色", "Цвета", "Colori"],
    hint: ['提示', 'Hint', 'ヒント', '힌트', 'Indice', 'Tipp', 'Pista', 'Dica', "Gợi ý", "İpucu", "Tips", "提示", "Совет", "Aiuto"],
    view: ['欣赏', 'View', '見る', '보기', 'Voir', 'Ansehen', 'Ver', 'Ver', "Xem", "Gör", "Lihat", "欣賞", "Смотреть", "Vedi"],
    retry: ['重玩', 'Replay', 'もう一回', '다시 하기', 'Rejouer', 'Erneut', 'Repetir', 'Repetir', "Chơi lại", "Tekrar oyna", "Main lagi", "重玩", "Ещё раз", "Rigioca"],
    resume: ['继续', 'Resume', '続ける', '계속', 'Reprendre', 'Weiter', 'Continuar', 'Continuar', "Tiếp tục", "Devam et", "Lanjutkan", "繼續", "Продолжить", "Riprendi"],
    draft: ['未完草稿', 'Draft', '下書き', '초안', 'Brouillon', 'Entwurf', 'Borrador', 'Rascunho', "Dự thảo", "Taslak", "Draf", "未完草稿", "Проект", "Bozza"],
    guided: [
      '使用提示的路线会标上「?」，最高两星。重来可独立挑战，已存的独立最佳会保留。',
      'A ? marks hints. These runs earn at most two stars. Restart to try unaided. Your best solo route is kept.',
      'ヒント使用は「?」印で星二つまで。やり直して自力で挑戦。自力のベストは残ります。',
      '힌트 사용 시 ? 표시와 별 두 개가 최대예요. 다시 시작해 혼자 도전하세요. 최고 기록은 유지돼요.',
      'Un ? signale les indices, avec deux étoiles au plus. Rejouez sans aide. Votre meilleur parcours reste enregistré.',
      'Mit Tipp erscheint ein ? und es gibt höchstens zwei Sterne. Starte für einen eigenen Versuch neu. Dein bester Weg bleibt.',
      'Con pistas aparece ? y ganas dos estrellas como máximo. Reinicia para jugar sin ayuda. Tu mejor ruta se conserva.',
      'Com dicas aparece ? e o máximo é duas estrelas. Reinicie para jogar sem ajuda. Sua melhor rota fica salva.',
      "A? marks hints. Những đường đua này có thể đạt được tối đa hai ngôi sao. Để thử lại mà không cần trợ giúp. Đường đi tốt nhất của anh vẫn được giữ.",
      "A? işaretler ipucu. Bu yürüyüşler en fazla iki yıldız kazanır. Yardımsız denemek için yeniden başlat. En iyi solo rotanız korunmuş.",
      "A? tanda petunjuk. Jalanan ini memperoleh paling banyak dua bintang. Mulai kembali untuk mencoba tanpa bantuan. Rute solo terbaikmu tetap terjaga.",
      "使用提示的路線會標上「?」，最高兩星。重來可獨立挑戰，已存的獨立最佳會保留。",
      "A? обозначает подсказки. Эти прохождения получают максимум две звезды. Перезапустить, чтобы попробовать самостоятельно. Ваш лучший маршрут сохраняется.",
      "A ? segna suggerimenti. Queste piste guadagnano al massimo due stelle. Riavvia per provare senza aiuto. Il tuo miglior percorso da solista viene mantenuto.",
    ],
    best: [
      '本关独立最佳',
      'Best solo route',
      '自力ベスト',
      '혼자서 최고 기록',
      'Meilleur sans aide',
      'Bester eigener Weg',
      'Mejor sin ayuda',
      'Melhor sem ajuda',
      "Đường đi đơn giản nhất",
      "En iyi solo rota",
      "Rute solo terbaik",
      "本關獨立最佳",
      "Лучший одиночный маршрут",
      "Miglior percorso solo",
    ],
    temporary: [
      '本次进度只在当前页面保留。',
      'Progress lasts until you leave this page.',
      '進行状況はこのページを閉じるまでです。',
      '페이지를 닫으면 진행 기록이 사라져요.',
      'Progression conservée sur cette page seulement.',
      'Fortschritt bleibt nur auf dieser Seite.',
      'El progreso dura mientras esta página siga abierta.',
      'O progresso dura até você deixar esta página.',
      "Tiến trình sẽ kéo dài cho đến khi bạn rời trang này.",
      "İlerleme bu sayfadan ayrılana kadar devam eder.",
      "Progres berlangsung sampai Anda meninggalkan halaman ini.",
      "本次進度只在當前頁面保留。",
      "Прогресс продолжается до тех пор, пока вы не покинете эту страницу.",
      "Il progresso dura fino a quando non si lascia questa pagina.",
    ],
    play: ['放映', 'Play', '再生', '재생', 'Lire', 'Abspielen', 'Reproducir', 'Reproduzir', "Phát", "Oynat", "Putar", "放映", "Смотреть", "Riproduci"],
    stop: ['停止', 'Stop', '停止', '정지', 'Arrêter', 'Stopp', 'Parar', 'Parar', "Dừng", "Dur", "Setop", "停止", "Стоп", "Ferma"],
    pause: ['暂停', 'Pause', '一時停止', '일시 정지', 'Pause', 'Pause', 'Pausa', 'Pausa', "Tạm dừng", "Duraklat", "Jeda", "暫停", "Пауза", "Pausa"],
    slow: ['慢放', 'Slow', 'スロー', '느리게', 'Ralenti', 'Zeitlupe', 'Lento', 'Devagar', "Chậm", "Yavaş", "Lambat", "慢放", "Медленно", "Lento"],
    test: ['试一试', 'Test', '試す', '시험', 'Essai', 'Test', 'Probar', 'Testar', "Thử", "Dene", "Uji", "試一試", "Проверить", "Prova"],
    speed: ['常速', 'Normal', '通常', '보통', 'Normal', 'Normal', 'Normal', 'Normal', "Thường", "Normal", "Normal", "常速", "Обычно", "Normale"],
    trail: ['轨迹', 'Trail', '軌跡', '자취', 'Trace', 'Spur', 'Rastro', 'Trilha', "Đường đi", "İz", "Jejak", "軌跡", "Трейл", "Sentiero"],
    replay: ['回放', 'Replay', '再生', '다시 보기', 'Revoir', 'Ansehen', 'Repetición', 'Rever', "Xem lại", "İzle", "Putar", "回放", "Повтор", "Rivedi"],
    clear: ['清空', 'Clear', '消す', '지우기', 'Effacer', 'Leeren', 'Borrar', 'Limpar', "Xóa", "Temizle", "Bersihkan", "清空", "Очистить", "Cancella"],
    mode: ['模式', 'Mode', 'モード', '모드', 'Mode', 'Modus', 'Modo', 'Modo', "Chế độ", "Mod", "Gameplay", "模式", "Мод", "Modalità"],
    step: ['单步', 'Step', '一歩', '한 단계', 'Un pas', 'Schritt', 'Un paso', 'Um passo', "Bước", "Adım", "Langkah", "單步", "Шаг", "Passo"],
    revise: [
      '再调整一下',
      'Adjust it',
      '調整しよう',
      '다시 조정',
      'À ajuster',
      'Anpassen',
      'Ajustar',
      'Ajustar',
      "Điều chỉnh nó",
      "Ayarla",
      "Setellah",
      "再調整一下",
      "Настроить",
      "Regolalo",
    ],
    branch: ['裁缝铺', 'Workshop', '仕立て屋', '공방', 'Atelier', 'Werkstatt', 'Taller', 'Ateliê', "Xưởng", "Atölye", "Workshop kecil", "裁縫鋪", "Семинар", "Laboratorio"],
    variant: [
      '自由调节针脚，试跳后保存会动的玩偶。',
      'Tune the seams and keep a moving toy after testing.',
      '自由に縫って動く人形を保存。',
      '마음대로 꿰매고 움직이는 인형을 저장해요.',
      'Cousez librement et gardez le jouet animé.',
      'Nähe frei und sichere dein bewegliches Tier.',
      'Cose a tu gusto y guarda el juguete móvil.',
      'Costure à vontade e salve o boneco animado.',
      "Điều chỉnh các khớp nối và giữ một đồ chơi di chuyển sau khi thử nghiệm.",
      "Dikişlere dikkat et ve testten sonra hareketli bir oyuncak tut.",
      "Tuning seam dan menjaga mainan bergerak setelah pengujian.",
      "自由調節針腳，試跳後儲存會動的玩偶。",
      "Настроить швы и держать движущуюся игрушку после тестирования.",
      "Sintonizzare le cuciture e mantenere un giocattolo in movimento dopo il test.",
    ],
    guide: [
      '拖布缝调气室，点弯管变粗细，拉气囊刻度试跳。',
      'Drag seams, tap tubes to vary width, then set pump power.',
      '縫い目をドラッグ、管を押して太さを変え、空気量を選ぼう。',
      '솔기를 끌고 관을 눌러 굵기와 펌프 세기를 정해요.',
      'Glissez les coutures, touchez les tubes et réglez la pompe.',
      'Naht ziehen, Rohre antippen und Pumpe einstellen.',
      'Arrastra costuras, toca tubos y ajusta la bomba.',
      'Arraste as costuras, toque nos tubos e ajuste a bomba.',
      "Kéo các đường nối, bấm các ống để thay đổi độ rộng, sau đó đặt công suất bơm.",
      "Dikişleri çek, tüpleri genişlik değiştirmek için bas, sonra pompa gücünü ayarla.",
      "Seret jahitannya, tekan tabung untuk mengubah lebarnya, lalu atur daya pompanya.",
      "拖布縫調氣室，點彎管變粗細，拉氣囊刻度試跳。",
      "Перетащите швы, нажмите трубы, чтобы изменить ширину, а затем установить мощность насоса.",
      "Trascinare le cuciture, toccare i tubi per variare la larghezza, quindi impostare la potenza della pompa.",
    ],
    extra: [
      '气室越高蓄力越大。细管充得慢，后腿先蹬就向前。移动配重防前倾。',
      'Taller pockets push harder. Narrow tubes delay inflation. Let the rear kick first for distance. Shift ballast to stay upright.',
      '大きい袋は強く、細い管は遅い。後ろを先に伸ばして前進。重りで安定。',
      '큰 주머니는 강하고 얇은 관은 늦어요. 뒷발부터 뻗으면 전진. 추로 균형을 잡아요.',
      'Grande poche, forte poussée. Tube fin, retard. Faites partir l’arrière en premier et équilibrez avec le poids.',
      'Große Tasche gibt Kraft, dünnes Rohr verzögert. Für Weite hinten zuerst. Gewicht hält aufrecht.',
      'Bolsa grande da impulso, tubo fino retrasa. Primero atrás para avanzar. Equilibra con el peso.',
      'Bolsa grande impulsiona, tubo fino atrasa. Atrás primeiro para avançar. Equilibre com o peso.',
      "Túi cao hơn đẩy mạnh hơn. Các ống hẹp làm chậm quá trình thổi phồng. Để người sau đá trước để có khoảng cách. Đổi đạn để giữ thẳng.",
      "Daha uzun cepler daha fazla baskı yapıyor. Dar tüpler ısınmayı geciktirir. Arkadaki oyuncu mesafe için önce vuruş yapsın. Balastları doğrultmak için hareket et.",
      "Saku yang lebih tinggi mendorong lebih keras. Tabung sempit menunda inflasi. Biarkan belakang menendang pertama untuk jarak. Ganti balast untuk tetap tegak.",
      "氣室越高蓄力越大。細管充得慢，後腿先蹬就向前。移動配重防前傾。",
      "Высокие карманы толкают сильнее. Узкие трубки задерживают инфляцию. Пусть задний удар первым для расстояния. Сдвиг балласт, чтобы оставаться вертикальным.",
      "Le tasche più alte spingono più forte. Tubi stretti ritardano l'inflazione. Lascia che il calcio posteriore sia il primo per la distanza. Shift zavorra per rimanere in posizione verticale.",
    ],
    rules: [
      '摸铃、越水、钻门、跨栏，最后落在绿垫中央。虚线预估心口轨迹。',
      'Touch the bell, clear water, pass under the arch or over a rail. Land on the green mat. Dots follow the heart.',
      '鈴・水・門・柵を越え、緑のマットに着地。点線は胸の軌跡。',
      '종·물·문·울타리를 통과해 초록 매트에 착지. 점선은 가슴 경로예요.',
      'Cloche, eau, porte ou haie. Visez le tapis vert. Les points indiquent le cœur.',
      'Glocke, Wasser, Bogen oder Hürde. Lande auf der grünen Matte. Punkte zeigen die Brustbahn.',
      'Campana, agua, arco o valla. Aterriza en el tapete verde. Los puntos siguen el pecho.',
      'Sino, água, arco ou cerca. Pouse no tapete verde. Pontos indicam o peito.',
      "Đụng vào chuông, nước sạch, đi qua dưới vòm hay qua một đường ray. Đổ bộ lên thảm xanh. Chấm theo trái tim.",
      "Çan'a dokun, suyu temizle, kemerin altından geç ya da bir raydan geç. Yeşil halıya in. Noktalar kalbi takip eder.",
      "Sentuh lonceng, air bersih, lewat di bawah lengkungan atau di atas rel. Mendarat di karpet hijau. Titik mengikuti hati.",
      "摸鈴、越水、鑽門、跨欄，最後落在綠墊中央。虛線預估心口軌跡。",
      "Прикоснитесь к колоколу, прочистите воду, пройдите под аркой или через рельс. Приземление на зеленом ковре. Точки следуют за сердцем.",
      "Toccare la campana, acqua pulita, passare sotto l'arco o sopra una rotaia. Atterra sul tappeto verde. I punti seguono il cuore.",
    ],
    tipOver: [
      '重心太偏，往另一侧移动配重。',
      'Too much tilt. Shift the weight back.',
      '傾いた！重りを逆へ。',
      '기울어요. 추를 반대로 옮겨요.',
      'Trop incliné. Déplacez le poids.',
      'Zu schief. Gewicht verschieben.',
      'Inclinado. Mueve el peso.',
      'Inclinou. Mova o peso.',
      "Quá nghiêng. Đưa trọng lượng về phía sau.",
      "Çok eğik. Ağırlığı geri al.",
      "Terlalu banyak miring. Pindah berat kembali.",
      "重心太偏，往另一側移動配重。",
      "Слишком много наклона. Перенесите вес назад.",
      "Troppo inclinato. Sposta il peso indietro.",
    ],
    higher: [
      '再跳高些，试试加大气量。',
      'Jump higher. Add air.',
      '空気を増やして高く。',
      '공기를 늘려요.',
      'Plus haut, ajoutez de l’air.',
      'Höher mit mehr Luft.',
      'Añade aire para saltar más.',
      'Ponha mais ar para subir.',
      "Nhảy cao hơn. Thêm không khí.",
      "Daha yüksek atla. Hava ekle.",
      "Lompat lebih tinggi. Tambahkan udara.",
      "再跳高些，試試加大氣量。",
      "Прыгай выше. Добавить воздух.",
      "Salta più in alto. Aggiungi aria.",
    ],
    lower: [
      '碰到门了，少充点气。',
      'Hit the arch. Use less air.',
      '門に当たった。空気を減らそう。',
      '문에 닿았어요. 공기를 줄여요.',
      'Arche touchée. Moins d’air.',
      'Bogen berührt. Weniger Luft.',
      'Tocaste el arco. Usa menos aire.',
      'Bateu no arco. Use menos ar.',
      "Đánh vào cái vòm. Dùng ít không khí hơn.",
      "Kemere vur. Daha az hava kullan.",
      "Tembak busurnya. Gunakan udara yang lebih sedikit.",
      "碰到門了，少充點氣。",
      "Удар по арке. Используйте меньше воздуха.",
      "Colpisci l'arco. Usa meno aria.",
    ],
    land: [
      '落点偏了，改变前后腿的充气时差。',
      'Missed the mat. Vary the tube delay.',
      '足の時間差で着地点を調整。',
      '관 굵기로 착지를 조절해요.',
      'Changez le retard des tubes.',
      'Verzögerung der Rohre ändern.',
      'Cambia el desfase de los tubos.',
      'Mude o atraso dos tubos.',
      "Lỡ cái thảm. Thay đổi thời gian đợi của ống.",
      "Matı kaçırdım. Tüp gecikmesini değiştir.",
      "Terlepas dari mat. Bervariasi penundaan tabung.",
      "落點偏了，改變前後腿的充氣時差。",
      "Пропустил мат. Изменить задержку трубки.",
      "Ho perso il tappetino. Variare il ritardo del tubo.",
    ],
    jump: ['捏气囊', 'Squeeze', '押す', '누르기', 'Presser', 'Drücken', 'Apretar', 'Apertar', "Đóng", "Sıkıştır", "Airbag", "捏氣囊", "Стиснуть", "Apri l'airbag"],
    rear: ['后腿', 'Rear', '後ろ', '뒤', 'Arrière', 'Hinten', 'Atrás', 'Trás', "Phía sau", "Arka", "Belakang", "後腿", "Задняя", "Posteriore"],
    front: ['前腿', 'Front', '前', '앞', 'Avant', 'Vorn', 'Frente', 'Frente', "Phía trước", "Ön", "Depan", "前腿", "Фронт", "Fronte"],
    mass: ['配重', 'Ballast', '重り', '추', 'Poids', 'Last', 'Peso', 'Peso', "Động cơ", "Balast", "Balast", "配重", "Баллас", "Zavorra"],
    air: ['气量', 'Air', '空気', '공기', 'Air', 'Luft', 'Aire', 'Ar', "Nước", "Su", "Volume", "氣量", "Воздух", "Aria"],
    gate: [
      '从门下钻过，脚落绿垫。减气量可以压低弧线。',
      'Clear the arch and land on green. Less air lowers the arc.',
      '門をくぐって緑へ。空気を減らすと低く飛びます。',
      '문 아래 지나 초록에 착지. 공기를 줄이면 낮게 날아요.',
      'Passez sous l’arche et visez le vert. Moins d’air abaisse la courbe.',
      'Unter dem Tor hindurch ins Grüne. Weniger Luft senkt die Kurve.',
      'Pasa bajo el arco y cae en verde. Menos aire baja la curva.',
      'Passe por baixo do arco e pouse no verde. Menos ar baixa a curva.',
      "Dọn dẹp cung và hạ cánh trên đường xanh. Không khí ít sẽ làm giảm cung.",
      "Arkası temizlensin ve yeşil alana insin. Daha az hava, yayı düşürür.",
      "Bersihkan busur dan mendarat di hijau. Kurang udara menurunkan busur.",
      "從門下鑽過，腳落綠墊。減氣量可以壓低弧線。",
      "Очистить арку и посадку на зеленый. Меньше воздуха понижает дугу.",
      "Cancellare l'arco e atterrare sul verde. Meno aria abbassa l'arco.",
    ],
    advance: [
      '落在绿垫上。点前腿下方的管子，让后腿先发力。',
      'Land on green. Tap the front tube to let the rear kick first.',
      '緑に着地。前の管を押して後ろを先に蹴ろう。',
      '초록에 착지. 앞 관을 눌러 뒷발부터 뛰어요.',
      'Visez le vert. Touchez le tube avant pour partir de l’arrière.',
      'Auf Grün landen. Vorderes Rohr antippen, damit hinten zuerst schiebt.',
      'Cae en verde. Toca el tubo delantero para impulsar primero atrás.',
      'Pouse no verde. Toque no tubo da frente para impulsionar atrás primeiro.',
      "Đổ bộ vào vùng xanh. Đánh vào ống trước để cho bóng đát sau đá trước.",
      "Yeşil alana in. Ön tüpünü vur, arkadaki tekme ilk atılmasına izin ver.",
      "Mendarat di hijau. Tekan tabung depan untuk membiarkan tendangan belakang pertama.",
      "落在綠墊上。點前腿下方的管子，讓後腿先發力。",
      "Земля на зеленом. Нажмите на переднюю трубку, чтобы позволить задний удар первым.",
      "Atterrare sul verde. Toccare il tubo anteriore per lasciare il calcio posteriore prima.",
    ],
    double: [
      '两跳共用针脚、管子和配重。切换 Ⅰ Ⅱ 分别调气量，一次试跳要连过两关。',
      'Both jumps share seams, tubes and ballast. Switch I / II to set separate air levels. Clear both in one test.',
      '縫い目・管・重りは共通。ⅠとⅡの空気を別々に調整し、連続で成功させよう。',
      '두 점프의 솔기·관·추는 같아요. Ⅰ과 Ⅱ의 공기만 따로 정하고 연이어 성공하세요.',
      'Mêmes coutures, tubes et poids. Réglez l’air de I et II séparément et réussissez les deux sauts.',
      'Beide Sprünge teilen Naht, Rohr und Gewicht. Stelle die Luft für I und II getrennt ein und schaffe beide.',
      'Mismas costuras, tubos y peso. Ajusta el aire de I y II por separado y supera ambos saltos.',
      'Mesmas costuras, tubos e peso. Ajuste o ar de I e II em separado e vença os dois saltos.',
      "Cả hai nhảy đều có cùng các đường nối, ống và đỡ. Điều khiển I/II để thiết lập các cấp độ không khí riêng biệt. Tất cả đều được trong một lần thử nghiệm.",
      "Her iki atlama da dikişler, tüpler ve balast paylaşıyor. I/II anahtarı ayrı hava seviyelerini ayarlamak için. İkisini de tek bir testle temizle.",
      "Kedua lompatan berbagi jahitannya, tabung dan balast. Switch I / II untuk menetapkan tingkat udara terpisah. Menghapus keduanya dalam satu tes.",
      "兩跳共用針腳、管子和配重。切換 Ⅰ Ⅱ 分別調氣量，一次試跳要連過兩關。",
      "Оба прыжка имеют общие швы, трубы и балласт. Переключатель I / II для установки отдельных уровней воздуха. Проверьте оба в одном тесте.",
      "Entrambi i salti condividono cuciture, tubi e zavorra. Interruttore I / II per impostare livelli di aria separati. Cancella entrambi in un solo test.",
    ],
    swapLeg: [
      '切换 Ⅰ Ⅱ',
      'Swap I / II',
      'Ⅰ Ⅱ 切替',
      'Ⅰ Ⅱ 전환',
      'Changer I / II',
      'I / II wechseln',
      'Cambiar I / II',
      'Trocar I / II',
      "Trao đổi I / II",
      "I/II değişimi",
      "Beralih",
      "切換 Ⅰ Ⅱ",
      "Своп I/II",
      "Scambio I / II",
    ],
    deep: ['二次喷气', 'Air jet', '噴射', '분사', 'Jet', 'Luftstoß', 'Impulso', 'Impulso', "Không khí", "Hava jetleri", "Jet kedua", "二次噴氣", "Воздушная струя", "Getto d'aria"],
    deepGuide: [
      '胸口蓝袋喷气，再加一次速。用中间滑杆定时，穿过金环后落绿垫。',
      'Time a second push with the middle slider. Guide the blue chest pouch through the hoop and land on green.',
      '中央のつまみで胸の袋の噴射時刻を決め、輪を通って緑へ。',
      '가운데 조절기로 가슴 주머니의 분사 시점을 정해 고리를 지나 초록에 착지해요.',
      'Réglez le jet du sac bleu au milieu. Passez l’anneau et visez le vert.',
      'Mittlerer Regler bestimmt den Schub. Blauen Brustbeutel durch den Ring führen, auf Grün landen.',
      'Ajusta el segundo impulso en el centro. Pasa la bolsa azul por el aro y cae en verde.',
      'Ajuste o impulso central. Passe a bolsa azul pelo aro e pouse no verde.',
      "Thời gian đẩy lần thứ hai với thanh trượt giữa. Đưa túi ngực màu xanh qua vòng và hạ cánh trên mặt đất xanh.",
      "Ortadaki slider ile ikinci bir baskı yap. Mavi göğüs torbasını halkadan geçir ve yeşil yere indir.",
      "Waktu untuk mendorong kedua dengan slider tengah. Panduan tas dada biru melalui hoop dan mendarat di hijau.",
      "胸口藍袋噴氣，再加一次速。用中間滑桿定時，穿過金環後落綠墊。",
      "Время второго нажатия с помощью среднего ползунок. Руководство синий сумка груди через обруч и земли на зеленый.",
      "Tempo una seconda spinta con il cursore centrale. Guida il sacchetto blu attraverso il cerchio e atterrare sul verde.",
    ],
    deepRules: [
      '越早喷越远，越晚喷越前倾。蓝点标出喷气时刻，淡线是上次轨迹。',
      'Earlier jets go farther. Late jets change tilt. Blue shows release, the pale trail your last jump.',
      '早い噴射で遠くへ。遅いほど傾く。青は噴射点、薄線は前の軌跡。',
      '빠르면 멀리, 늦으면 기울어요. 파랑은 분사, 연한 선은 직전 궤적.',
      'Tôt pour la distance, tard pour l’angle. Bleu pour le jet, pâle pour le dernier saut.',
      'Früher trägt weiter, später kippt. Blau zeigt den Stoß, blass den letzten Sprung.',
      'Antes llega más lejos, tarde cambia la inclinación. Azul marca el impulso, tenue el salto previo.',
      'Cedo vai mais longe, tarde inclina. Azul marca o jato, linha clara o último salto.',
      "Máy bay trước đi xa hơn. Late jets change tilt. Màu xanh cho thấy đã được thả, dấu chân nhạt của cậu nhảy cuối cùng.",
      "Daha önceki jetler daha uzaklara gidiyor. Geç jetler eğim değiştirir. Mavi, serbest bırakma, soluk renkli iz son atlayışı gösteriyor.",
      "Jet yang lebih awal pergi lebih jauh. Jet terlambat berubah kecepatan. Biru menunjukkan peluncuran, jejak pucat lompatan terakhir Anda.",
      "越早噴越遠，越晚噴越前傾。藍點標出噴氣時刻，淡線是上次軌跡。",
      "Ранние реактивные самолеты летали дальше. Поздние реактивные изменяют наклон. Синий показывает освобождение, бледный след вашего последнего прыжка.",
      "I primi jet andavano più lontano. I getti tardi cambiano inclinazione. Il blu mostra il rilascio, la pallida traccia del tuo ultimo salto.",
    ],
    valve: ['喷气', 'Jet', '噴射', '분사', 'Jet', 'Stoß', 'Chorro', 'Jato', "Máy bay", "Jet", "Jet", "噴氣", "Джет", "Jet"],
    rise: [
      '蓝袋从环下经过，试试加气。',
      'Below the hoop. Add air.',
      '輪の下。空気を増やす。',
      '고리 아래. 공기를 더해요.',
      'Trop bas. Ajoutez de l’air.',
      'Zu tief. Mehr Luft.',
      'Muy bajo. Añade aire.',
      'Baixo. Ponha ar.',
      "Dưới vòng tròn. Thêm không khí.",
      "Aşağıda. Hava ekle.",
      "Di bawah lingkaran. Tambahkan udara.",
      "藍袋從環下經過，試試加氣。",
      "Под обручем. Добавить воздух.",
      "Sotto il cerchio. Aggiungi aria.",
    ],
    sink: [
      '蓝袋高过环了，试试减气。',
      'Above the hoop. Reduce air.',
      '輪の上。空気を減らす。',
      '고리 위. 공기를 줄여요.',
      'Trop haut. Moins d’air.',
      'Zu hoch. Weniger Luft.',
      'Muy alto. Reduce aire.',
      'Alto. Reduza o ar.',
      "Trên vòng tròn. Giảm không khí.",
      "Çekici. Havayı azalt.",
      "Di atas lingkaran. Kurangi udara.",
      "藍袋高過環了，試試減氣。",
      "Над обручем. Уменьшить воздух.",
      "Sopra il cerchio. Ridurre l'aria.",
    ],
    short: [
      '差一点够到绿垫。把喷气时间提前。',
      'Short landing. Fire earlier.',
      '届かない。早く噴射。',
      '짧아요. 더 일찍 분사해요.',
      'Trop court. Jet plus tôt.',
      'Zu kurz. Früher zünden.',
      'Corto. Impulso antes.',
      'Curto. Antecipe.',
      "Hạ cánh ngắn. Bắn sớm hơn.",
      "Kısa iniş. Ateş et.",
      "Pendaratan pendek. Tembak duluan.",
      "差一點夠到綠墊。把噴氣時間提前。",
      "Короткая посадка. Огонь раньше.",
      "Atterraggio corto. Spara prima.",
    ],
    long: [
      '越过绿垫了。试着晚一点喷气。',
      'Past the mat. Fire later.',
      '越えた。遅く噴射。',
      '넘었어요. 늦게 분사해요.',
      'Trop loin. Jet plus tard.',
      'Zu weit. Später zünden.',
      'Muy lejos. Impulso después.',
      'Longe. Atrase o jato.',
      "Qua cái thảm. Bắn sau.",
      "Halıdan geçtim. Ateş et sonra.",
      "Melewati karpet. Tembak nanti.",
      "越過綠墊了。試著晚一點噴氣。",
      "Прошло. Огонь позже.",
      "Oltre il tappetino. Spara più tardi.",
    ],
  };
  const I = window.BooplandI18n,
    F = window.BooplandFeed,
    L = I.languages.map(o => o.code);
  I.register(
    slug,
    Object.fromEntries(
      L.map((l, i) => [l, Object.fromEntries(Object.entries(text).map(([k, v]) => [k, v[i]]))]),
    ),
  );
  const t = (k, p) => I.t(slug + '.' + k, p),
    $ = id => document.getElementById(id);
  const canvas = $('canvas'),
    sheet = $('sheet'),
    dialog = $('dialog');
  let C = canvas.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)'),
    W = 620,
    H = 540;
  const ink = '#634a37',
    dark = '#493628',
    white = '#fff8e7',
    green = '#50795d',
    gold = '#e9ad49',
    red = '#ad4c33',
    blue = '#749ba0',
    pink = '#e8a78e',
    sand = '#e5caa0';
  const pi = Math.PI,
    abs = Math.abs,
    min = Math.min,
    max = Math.max,
    cos = Math.cos,
    sin = Math.sin,
    sqrt = Math.sqrt,
    round = Math.round,
    clamp = (x, a, b) => min(b, max(a, x)),
    dist = (x, y, X, Y) => Math.hypot(X - x, Y - y);
  const clone = o => JSON.parse(JSON.stringify(o)),
    range = (n, f) => Array.from({ length: n }, (_, i) => f(i)),
    random = s => () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
  const palette = [
    ['#df925f', '#8eb1a6', '#efc15d'],
    ['#94abbc', '#eba492', '#f1cc8b'],
    ['#bcc490', '#d7986f', '#8da8bf'],
    ['#e5ae92', '#ad9ab8', '#a2be9c'],
    ['#d69d55', '#86b8be', '#bc8070'],
  ];
  let paletteIndex = 0;
  const hues = () => palette[paletteIndex % palette.length];
  function at(x, y, fn, angle = 0, sx = 1, sy = sx, alpha = 1) {
    C.save();
    C.translate(x, y);
    C.rotate(angle);
    C.scale(sx, sy);
    C.globalAlpha *= alpha;
    fn();
    C.restore();
  }
  function mix(x1, y1, x2, y2, a, b) {
    const g = C.createLinearGradient(x1, y1, x2, y2);
    g.addColorStop(0, a);
    g.addColorStop(1, b);
    return g;
  }
  function paint(path, fill, stroke = ink, width = 2) {
    if (fill) {
      C.fillStyle = fill;
      C.fill(path);
    }
    if (stroke && width > 0) {
      C.strokeStyle = stroke;
      C.lineWidth = width;
      C.stroke(path);
    }
    return path;
  }
  const path = (p, ...style) => paint(new Path2D(p), ...style);
  function line(p, k = ink, w = 2, dash = []) {
    C.setLineDash(dash);
    path(p, null, k, w);
    C.setLineDash([]);
  }
  function ellipse(x, y, rx, ry, ...style) {
    const p = new Path2D();
    p.ellipse(x, y, rx, ry, 0, 0, 2 * pi);
    return paint(p, ...style);
  }
  const circle = (x, y, r, ...style) => ellipse(x, y, r, r, ...style);
  const dot = (x, y, r, k = ink) => circle(x, y, r, k, null);
  function box(x, y, w, h, r, ...style) {
    const p = new Path2D();
    p.roundRect(x, y, w, h, r);
    return paint(p, ...style);
  }
  function label(x, y, string, size = 22, k = ink, anchor = 'center') {
    C.font = '600 ' + size + 'px Georgia, "Microsoft YaHei", sans-serif';
    C.fillStyle = k;
    C.textAlign = anchor;
    C.textBaseline = 'middle';
    C.fillText(String(string), x, y);
  }
  function chain(arr) {
    return arr.map(([x, y], i) => (i ? 'L' : 'M') + x + ' ' + y).join(' ');
  }
  function soften(arr) {
    if (arr.length < 3) return chain(arr);
    let d = chain([arr[0]]);
    for (let i = 1; i < arr.length - 1; i++) {
      let [x, y] = arr[i],
        [X, Y] = arr[i + 1];
      d += ' Q' + x + ' ' + y + ' ' + (x + X) / 2 + ' ' + (y + Y) / 2;
    }
    return d + ' L' + arr.at(-1).join(' ');
  }
  function shadow(x, y, r, h) {
    ellipse(x, y, r, h, '#97613b13', null);
    ellipse(x + 4, y, r * 0.78, h * 0.7, '#7e532919', null);
  }
  function flower(x, y, z = 1, k = '#edb0a0', rot = 0) {
    at(
      x,
      y,
      () => {
        for (let i = 0; i < 5; i++)
          at(
            0,
            0,
            () => {
              path('M0 1C-17 -11 -10 -26 -2 -19Q3 -23 8 -17Q14 -11 0 1', k, '#986552', 1.4);
              line('M0 -3L-2 -12', '#ffebd7', 1.5);
            },
            (i * 2 * pi) / 5,
          );
        circle(0, 0, 5, gold, '#936737', 1.2);
        for (let i = 0; i < 5; i++) dot(5 * cos(i * 1.256), 5 * sin(i * 1.256), 1.7, white);
      },
      rot,
      z,
    );
  }
  function shine(x, y, s = 1, k = '#e7a347') {
    at(x, y, () => path('M0 -13Q1 -1 10 0Q1 1 0 13Q-1 1 -10 0Q-1 -1 0 -13', k, null), 0, s);
  }
  function eye(x, y, r = 7, closed = false, dx = 0) {
    at(
      x,
      y,
      () => {
        if (closed) {
          line('M-7 -1Q0 8 7 -1', dark, 2.8);
          return;
        }
        ellipse(0, 0, 7, 9, dark, null);
        dot(-1 + dx, -4, 2.45, white);
        dot(2, 4, 1.1, '#ddaf73');
      },
      0,
      r / 7,
    );
  }
  function mark(x, y, ok = true, r = 12) {
    at(
      x,
      y,
      () => {
        circle(0, 0, 12, ok ? green : red, white, 1.5);
        line(ok ? 'M-6 0L-1 5 6 -5' : 'M-4 -4L4 4M4 -4L-4 4', white, 2.5);
      },
      0,
      r / 12,
    );
  }
  const ease = x => {
    x = clamp(x, 0, 1);
    return x * x * (3 - 2 * x);
  };
  function badge(x, y, k, color = green) {
    at(x, y, () => {
      circle(0, 0, 15, color, white, 2);
      label(0, 1, k, 18, white);
    });
  }
  function fitText(x, y, s, size = 21, width = 180, k = ink) {
    C.save();
    C.font = '600 ' + size + 'px "Segoe UI","Microsoft YaHei",sans-serif';
    C.fillStyle = k;
    C.textAlign = 'center';
    C.textBaseline = 'middle';
    C.fillText(s, x, y, width);
    C.restore();
  }
  function choice(x, y, checked, fn, w = 66, h = w) {
    at(x, y, () => {
      box(
        -w / 2,
        -h / 2,
        w,
        h,
        15,
        checked ? '#e7efdb' : white,
        checked ? green : '#b8a486',
        checked ? 3 : 1.7,
      );
      fn();
    });
  }
  function pulse(x, y, z = 1) {
    at(
      x,
      y,
      () => {
        circle(0, 0, 12, white, '#97623e', 2);
        dot(0, 0, 5, red);
      },
      0,
      z,
    );
  }
  const validLevel = (s, i, m) => s.i === i && s.m === m;
  const base = (i, m) => ({ i, m });
  function linear(a, b, s) {
    return a + (b - a) * s;
  }
  const tipWhen = (test, key) => (test ? t(key) : '');
  function dotDash(arr, k = green, w = 3) {
    if (arr.length < 2) return;
    line(chain(arr), white, w + 3);
    line(chain(arr), k, w, [5, 7]);
  }
  function wood(x, y, w, h, k = '#dbad78') {
    box(x, y, w, h, Math.min(9, h * 0.38), mix(x, y, x + w / 2, y + h, '#f6da9c', k), ink, 2.1);
    line('M' + (x + w * 0.12) + ' ' + (y + h * 0.36) + 'h' + w * 0.62, '#fff3cb', 2.4);
    line(
      'M' + (x + w * 0.2) + ' ' + (y + h * 0.7) + 'q' + w * 0.14 + ' -3 ' + w * 0.33 + ' 0',
      '#a87650',
      1.4,
    );
  }
  function flag(x, y, z = 1, k = red) {
    at(
      x,
      y,
      () => {
        line('M0 3V-55', ink, 4);
        path('M1 -54Q10 -63 34 -51L27 -42L35 -32Q17 -43 1 -34Z', k, ink, 2);
        line('M5 -50l14 3', '#ffe9bc', 2.8);
        circle(0, -56, 3, gold, ink, 1.7);
      },
      0,
      z,
    );
  }
  function medal(x, y, r = 14, k = gold) {
    at(
      x,
      y,
      () => {
        const p = range(10, j => {
          const a = (pi * j) / 5 - pi / 2,
            r = j % 2 ? 8 : 16;
          return [r * cos(a), r * sin(a)];
        });
        path(chain(p) + 'Z', k, ink, 1.7);
        shine(-2, -3, 0.37, white);
      },
      0,
      r / 16,
    );
  }
  function leaf(x, y, z = 1, a = 0, k = '#96b574') {
    at(
      x,
      y,
      () => {
        path('M0 0Q-7 -25 8 -30Q18 -10 0 0Z', k, ink, 1.4);
        line('M0 0L6 -21', '#627b50', 1.4);
      },
      a,
      z,
    );
  }
  function track(x, y, w, p, k = green) {
    line('M' + x + ' ' + y + 'h' + w, '#c7b99d', 9);
    if (p > 0) line('M' + x + ' ' + y + 'h' + min(w, w * p), k, 8);
    circle(x + w * clamp(p, 0, 1), y, 13, white, k, 3);
  }
  function confetti(x, y, p) {
    if (p < 0 || p >= 1) return;
    for (let j = 0; j < 16; j++) {
      const a = (j * pi) / 8,
        d = (p + 0.16) * (j % 2 ? 116 : 83);
      shine(x + cos(a) * d, y + sin(a) * d + p * p * 28, (1 - p) * 1.25, j % 2 ? gold : hues()[j % 3]);
    }
  }
  function still() {
    draw();
    const out = document.createElement('canvas');
    out.width = 260;
    out.height = 226;
    const g = out.getContext('2d');
    g.fillStyle = '#faf6e9';
    g.fillRect(0, 0, 260, 226);
    g.drawImage(canvas, 0, 0, 260, 226);
    return out.toDataURL('image/webp', 0.76);
  }
  function keep(s = S) {
    const item = { s: clone(s), image: still(), score: book.stars[pageKey()] || 0 };
    const signature = JSON.stringify(item.s);
    const previous = Array.isArray(book.art) ? book.art : [];
    book.art = [item, ...previous.filter(v => v && JSON.stringify(v.s) !== signature)].slice(0, 12);
    commit();
    gallery();
  }
  function openEntry(s) {
    if (!index(s?.m, app.modes || 2) || !index(s.i, app.limit?.(s.m) || count)) return;
    close();
    visit(s.i, s.m);
    if (JSON.stringify(S) !== JSON.stringify(s)) {
      remember();
      S = clone(s);
      restore();
    }
    app.open?.();
    commit();
  }
  function gallery() {
    panel(t('album'), gallery);
    const best = bestRoute();
    if (best) sheet.append(button('★ ' + t('best'), () => openEntry(best), 'prime'));
    if (app.galleryExtra) app.galleryExtra();
    if (!book.art?.length) {
      if (!app.galleryExtra) sheet.append(element('p', t('empty')));
      return;
    }
    const group = element('div', '', 'gallery');
    sheet.append(element('p', t('recent')), group);
    if (Array.isArray(book.art))
      for (let v of book.art) {
        try {
          const s = v.s;
          if (!app.valid(s, s.i, s.m)) continue;
          const b = button(
            (s.m === deep ? t('deep') : s.m ? t('branch') : t('menu')) +
              ' ' +
              (s.i + 1) +
              (v.score ? ' · ' + stars(v.score) : ''),
            () => openEntry(s),
          );
          if (/^data:image\/(webp|png);base64,/.test(v.image)) {
            const img = element('img');
            img.alt = '';
            img.src = v.image;
            b.prepend(img);
          }
          group.append(b);
        } catch {}
      }
  }
  function extraButton() {
    const solved = range(count, i => book.stars[pageKey(i, deep)] || 0);
    return button(
      t('deep') + '   ' + solved.filter(Boolean).length + ' / ' + count + '   ›',
      extraLevels,
      'prime',
    );
  }
  function extraLevels() {
    panel(t('deep'), extraLevels);
    sheet.append(element('p', t('deepGuide')), element('p', t('deepRules')), grid(deep, count));
  }
  function branch() {
    if (app.branch) return app.branch();
    const m = mode ? 0 : 1;
    const show = () => {
      panel(t(m ? 'branch' : 'menu'), show);
      if (text.deep) sheet.append(extraButton());
      if (m && text.variant) sheet.append(element('p', t('variant')));
      sheet.append(grid(m, app.limit?.(m) || count));
    };
    show();
  }
  function summary(score, reason, options = {}) {
    if (score && !options.free) award(score);
    const more = () => {
      options.more?.();
      if (score)
        sheet.append(
          row(
            button(t('back'), close),
            button(t('save'), () => keep(), 'prime'),
          ),
        );
    };
    const failed = !score ? { action: 'back', next: close } : {};
    result(score, reason, {
      ...failed,
      ...options,
      ...(options.free ? { rated: false, action: 'menu', next: menu } : {}),
      more,
    });
  }
  function clue(fn) {
    remember();
    assisted();
    fn();
    commit();
  }
  function gainTool() {
    return ['hint', app.hint, false, !!app.busy?.()];
  }
  function ears(k) {
    const hue = ['#fff3d7', '#c78f5e', '#e59b6a'][k];
    for (let j of [-1, 1]) {
      if (!k)
        at(
          j * 23,
          -35,
          () => {
            ellipse(0, -15, 13, 36, hue, ink, 2.3);
            ellipse(0, -19, 6, 22, '#eeb4a5', null);
          },
          j * 0.18,
        );
      else if (k === 1) {
        circle(j * 31, -38, 16, hue, ink, 2.5);
        circle(j * 31, -38, 8, '#704a32', ink);
      } else at(j * 24, -34, () => path('M-21 6Q-12 -26 2 -31Q19 -19 21 12Z', hue, ink, 2), j * 0.09);
    }
  }
  const coats = ['#85b8b0', '#e19064', '#9ba866'];
  function head(k, blink = false) {
    ears(k);
    const hue = ['#fff3d7', '#c78f5e', '#e59b6a'][k];
    path(
      'M-44 -7C-43 -59 38 -59 43 -9C62 41 -57 45 -44 -7Z',
      mix(-28, -33, 30, 26, hue, k === 0 ? '#f0d4ae' : k === 1 ? '#af704b' : '#df7d4c'),
      ink,
      2.8,
    );
    if (k === 2) line('M0 -40v13M-12 -40l2 9M11 -39l-2 9', ink, 3.7);
    ellipse(1, 8, 14, 10, '#fff2d6', null);
    for (let j of [-1, 1]) {
      eye(18 * j, -5, 4.7, blink);
      ellipse(29 * j, 6, 7, 4, '#eea08b', null);
    }
    path('M-4 2Q0 -2 5 2L1 6Z', ink, ink, 1.3);
    line('M1 5Q3 13 9 7M1 5Q-2 13 -7 8', ink, 1.8);
    line('M-38 -11Q-29 -39 -5 -39', '#ae8862', 1.35, [3, 4]);
  }
  function hand(x, y, a, z = 1, k = 0) {
    at(
      x,
      y,
      () => {
        box(-10, -8, 20, 46, 10, ['#ffebca', '#c58c5c', '#efae78'][k], ink, 2.1);
        line('M-4 36v-5M2 36v-5', ink, 1.25);
      },
      a,
      z,
    );
  }
  function doll(x, y, z, k, arms = [0.2, -0.2], a = 0, blink = false) {
    at(
      x,
      y,
      () => {
        for (let j = 0; j < 2; j++) hand(j ? 24 : -24, 33, arms[j], 1, k);
        path('M-28 57Q-27 -2 -2 7Q26 3 31 57Q2 73 -28 57Z', coats[k], ink, 2.3);
        line('M-23 53Q0 63 25 53', white, 1.7, [3, 3]);
        circle(0, 40, 5, '#ffd887', ink, 1.6);
        line('M-2 40h4', ink, 1.2);
        head(k, blink);
      },
      a,
      z,
    );
  }
  function arrow(x, y, a, z = 1, k = ink) {
    at(x, y, () => line('M-13 0H13L4 -8M13 0L4 8', k, 3.4), a, z);
  }
  const now = () => performance.now();
  const key = 'boopland:' + slug + ':v1';
  let book = { pages: {}, stars: {}, level: 0, mode: 0 },
    blocked = false,
    previous = '';
  try {
    let raw = (F?.storage ?? localStorage).getItem(key),
      data = JSON.parse(raw);
    if (
      data &&
      data.pages &&
      data.stars &&
      !Array.isArray(data.pages) &&
      typeof data.pages === 'object' &&
      typeof data.stars === 'object'
    ) {
      book = data;
      previous = raw;
    }
  } catch {}
  const index = (i, size) => Number.isInteger(i) && i >= 0 && i < size;
  let level = F?.pick(count) ?? (index(book.level, count) ? book.level : 0),
    mode = 0,
    S,
    U = {},
    history = [],
    active = null,
    stamp = 0,
    view = null,
    paintOnly = false;
  let tools = [],
    lastFlash = '',
    until = 0,
    pending = 0,
    drawScale = 1,
    currentFrame = 0,
    prior = null;
  const pageKey = (i = level, m = mode) => m + '-' + i;
  book.stars = Object.fromEntries(
    Object.entries(book.stars).filter(([k, v]) => /^[01234]-[0-9]+$/.test(k) && index(v, 4)),
  );
  if (!book.best || Array.isArray(book.best) || typeof book.best !== 'object') book.best = {};
  function persist(passive = false) {
    if (!S || active !== null) return;
    book.level = level;
    book.mode = mode;
    book.pages[pageKey()] = { s: clone(S), h: history.slice(-18) };
    try {
      const storage = F?.storage ?? localStorage;
      const latest = storage.getItem(key);
      if (previous && latest !== previous) {
        if (passive) return;
        try {
          const remote = JSON.parse(latest);
          if (remote?.stars && remote?.pages) {
            for (let [k, v] of Object.entries(remote.stars))
              if (index(v, 4)) book.stars[k] = max(book.stars[k] || 0, v);
            for (let [k, v] of Object.entries(remote.pages)) if (k !== pageKey()) book.pages[k] = v;
            if (remote.best && typeof remote.best === 'object') {
              if (!book.best || typeof book.best !== 'object') book.best = {};
              for (const [k, v] of Object.entries(remote.best))
                if (v?.score > (book.best[k]?.score || 0)) book.best[k] = v;
            }
            app.merge?.(remote);
          }
        } catch {}
      }
      let value = JSON.stringify(book);
      try {
        storage.setItem(key, value);
      } catch {
        value = JSON.stringify(book, (k, v) => (k === 'h' && Array.isArray(v) ? undefined : v));
        storage.setItem(key, value);
      }
      previous = value;
      blocked = false;
    } catch {
      blocked = true;
    }
  }
  function remember() {
    history.push(clone(S));
    if (history.length > 48) history.shift();
  }
  function restore() {
    app.leave?.();
    U = {};
    app.restore?.();
  }
  function undo() {
    if (active !== null || !history.length || app.noUndo?.()) return;
    S = history.pop();
    lastFlash = '';
    restore();
    commit();
  }
  function restart() {
    if (active !== null) return;
    remember();
    lastFlash = '';
    S = app.initial(level, mode);
    if (app.noHistory?.()) history = [];
    restore();
    commit();
  }
  function visit(i, m = 0, restart = false) {
    if (S) persist();
    active = null;
    level = i;
    mode = m;
    history = [];
    lastFlash = '';
    paletteIndex = (i + m) % palette.length;
    let old = book.pages[pageKey()];
    const valid = x => {
      try {
        return x && app.valid(x, i, m);
      } catch {
        return false;
      }
    };
    if (!restart && valid(old?.s)) {
      S = clone(old.s);
      if (Array.isArray(old.h)) history = old.h.filter(valid).slice(-18);
    } else S = app.initial(i, m);
    restore();
    commit();
  }
  function refresh() {
    if (!S) return;
    document.title = t('title');
    $('pick').textContent =
      (mode === deep
        ? t('deep') + ' ' + (level + 1) + ' / ' + count
        : app.label?.() || (mode ? t('branch') : t('menu')) + ' ' + (level + 1) + ' / ' + count) + ' ▾';
    $('branch').textContent =
      t(app.branchKey?.() || (mode ? 'menu' : 'branch')) + (!mode && text.deep ? ' ＋' : '');
    $('points').textContent = app.secondary?.() ?? stars(book.stars[pageKey()] || 0);
    $('session').textContent = F?.saveNote || (blocked ? t('temporary') : '');
    $('tip').textContent = lastFlash && now() < until ? t(lastFlash) : app.tip();
    $('progress').textContent = (S.guided ? '? ' : '') + (app.status?.() || '');
    $('undo').disabled = !history.length || !!app.noUndo?.();
    $('main').textContent = t(app.button?.() || 'done');
    $('main').disabled = !!app.disabled?.();
    tools = app.tools?.() || [];
    const wrap = $('extras');
    if (wrap.children.length !== tools.length)
      wrap.replaceChildren(...tools.map((_, i) => button('', () => tools[i]?.[1]())));
    tools.forEach(([key, _, on, disabled], i) => {
      let b = wrap.children[i];
      b.textContent = t(key);
      b.className = on ? 'on' : '';
      b.disabled = !!disabled;
    });
  }
  function flash(k, ms = 2400) {
    lastFlash = k;
    until = now() + ms;
    refresh();
    request();
    setTimeout(() => {
      if (now() >= until) refresh();
    }, ms + 30);
  }
  function commit() {
    persist();
    refresh();
    request();
  }
  function mutate(fn) {
    remember();
    lastFlash = '';
    fn();
    commit();
  }
  function fit() {
    const stage = $('stage'),
      z = min(stage.clientWidth / W, stage.clientHeight / H);
    if (z <= 0) return;
    canvas.style.width = W * z + 'px';
    canvas.style.height = H * z + 'px';
    const pixels = clamp(Math.ceil(z * (devicePixelRatio || 1) * W), 720, 1800);
    if (pixels !== canvas.width) {
      canvas.width = pixels;
      canvas.height = round((pixels * H) / W);
    }
    drawScale = pixels / W;
    request();
  }
  // A small repeat of irregular pencil fibres stays still while the artwork moves.
  const fibre = (() => {
    const tile = document.createElement('canvas'),
      size = 236,
      g = tile.getContext('2d');
    tile.width = tile.height = size;
    const img = g.createImageData(size, size),
      r = random(73581);
    for (let j = 0; j < img.data.length; j += 4) {
      const shade = r() < 0.48 ? [101, 65, 32] : [255, 251, 234];
      img.data.set([...shade, round(25 * r())], j);
    }
    g.putImageData(img, 0, 0);
    g.lineWidth = 0.5;
    for (let i = 0; i < 1720; i++) {
      const x = r() * size,
        y = r() * size,
        d = r() * 8;
      g.strokeStyle = i % 2 ? '#fff9ce29' : '#744e3215';
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + d, y - d * (0.72 + r() * 0.42));
      g.stroke();
    }
    return C.createPattern(tile, 'repeat');
  })();
  function draw() {
    C.setTransform(drawScale, 0, 0, drawScale, 0, 0);
    C.lineJoin = 'round';
    C.lineCap = 'round';
    C.clearRect(0, 0, W, H);
    C.save();
    app.draw(currentFrame);
    C.restore();
    C.save();
    C.globalCompositeOperation = 'source-atop';
    C.scale(0.74, 0.74);
    C.fillStyle = fibre;
    C.fillRect(0, 0, W / 0.74, H / 0.74);
    C.restore();
  }
  function request() {
    if (!pending && !document.hidden) pending = requestAnimationFrame(frame);
  }
  function frame(ts) {
    pending = 0;
    if (dialog.open || document.hidden) return;
    const dt = clamp(ts - stamp, 0, 42);
    stamp = ts;
    currentFrame = ts;
    if (app.step && app.step(dt, ts)) request();
    draw();
  }
  function eventPoint(e) {
    const b = canvas.getBoundingClientRect();
    return {
      x: clamp(((e.clientX - b.left) * W) / b.width, 0, W),
      y: clamp(((e.clientY - b.top) * H) / b.height, 0, H),
    };
  }
  function abort() {
    if (active === null) return;
    const id = active;
    active = null;
    if (canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id);
    if (prior) {
      S = prior[0];
      history = prior[1];
      prior = null;
      restore();
    } else app.cancel?.();
    refresh();
    request();
  }
  function handle(e) {
    const down = e.type === 'pointerdown';
    if ((down && (active !== null || e.button !== 0 || dialog.open)) || (!down && active !== e.pointerId))
      return;
    const { x, y } = eventPoint(e);
    if (down) {
      if (app.busy?.()) return;
      canvas.setPointerCapture(e.pointerId);
      active = e.pointerId;
      lastFlash = '';
      prior = [clone(S), history.slice()];
      app.down?.(x, y);
    } else if (e.type === 'pointermove') app.move?.(x, y);
    else if (e.type === 'pointerup') {
      active = null;
      prior = null;
      app.up?.(x, y);
      persist();
    } else return abort();
    if (e.type !== 'pointermove') refresh();
    request();
  }
  for (const name of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel', 'lostpointercapture'])
    canvas.addEventListener(name, handle);
  const stars = n => '★'.repeat(n) + '☆'.repeat(3 - n);
  function element(tag, txt = '', cls = '') {
    let o = document.createElement(tag);
    o.textContent = txt;
    o.className = cls;
    return o;
  }
  function button(label, fn, cls = '') {
    let b = element('button', label, cls);
    b.onclick = () => {
      if (active === null) fn();
    };
    return b;
  }
  function row(...nodes) {
    let r = element('div', '', 'row');
    r.append(...nodes);
    return r;
  }
  function close() {
    dialog.close();
    view = null;
    stamp = 0;
    request();
  }
  function panel(title, redraw) {
    view = redraw;
    sheet.replaceChildren();
    let x = button('×', close, 'x');
    x.setAttribute('aria-label', t('close'));
    sheet.append(row(element('h2', title), x));
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
  }
  dialog.addEventListener('cancel', e => {
    e.preventDefault();
    close();
  });
  dialog.addEventListener('click', e => {
    if (e.target === dialog) {
      const r = dialog.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) close();
    }
  });
  function help() {
    panel(t('help'), help);
    for (let id of ['desc', 'guide', 'extra', 'rules', 'guided'])
      if (text[id] && (id !== 'guided' || app.hint)) sheet.append(element('p', t(id)));
    if (text.deep && mode === deep) sheet.append(element('p', t('deepGuide')), element('p', t('deepRules')));
    app.help?.();
    sheet.append(button(t('resume'), close, 'prime'));
  }
  function grid(m = 0, n = count) {
    const grid = element('div', '', 'grid');
    for (let i = 0; i < n; i++) {
      const b = button(
        String(i + 1),
        () => {
          close();
          visit(i, m);
        },
        i === level && m === mode ? 'on' : '',
      );
      const k = pageKey(i, m);
      if (book.pages[k]?.h?.length && !book.stars[k]) b.classList.add('draft');
      b.append(element('small', stars(book.stars[k] || 0)));
      grid.append(b);
    }
    return grid;
  }
  function menu() {
    if (mode === deep) return extraLevels();
    panel(t('menu'), menu);
    if (text.deep) sheet.append(extraButton());
    sheet.append(grid());
    app.menu?.();
  }
  function assisted() {
    S.guided = true;
    for (const h of history) if (!h.closed && !h.end && !(h.winner >= 0)) h.guided = true;
  }
  function tier(score, s = S) {
    return s.guided ? min(2, score) : score;
  }
  function bestRoute() {
    const v = book.best?.[pageKey()];
    try {
      return v?.s && app.valid(v.s, level, mode) ? v.s : null;
    } catch {
      return null;
    }
  }
  function award(score, k = pageKey()) {
    score = tier(score);
    if (!S.guided && score > 0) {
      if (!book.best || typeof book.best !== 'object') book.best = {};
      if (!book.best[k] || book.best[k].score <= score) book.best[k] = { score, s: clone(S) };
    }
    if (score > 0) book.stars[k] = max(book.stars[k] || 0, score);
    persist();
    refresh();
  }
  function result(score, reason, opts = {}) {
    const show = () => {
      panel(t(opts.title || (!score ? 'again' : 'complete')), show);
      if (opts.rated !== false) sheet.append(element('div', stars(tier(score)), 'stars'));
      if (S.guided) sheet.append(element('p', t('guided')));
      if (reason) sheet.append(element('p', t(reason)));
      opts.more?.();
      const limit = app.limit?.(mode) || count;
      const next =
        opts.next ??
        (score > 0 && level < limit - 1
          ? () => {
              close();
              visit(level + 1, mode);
            }
          : score > 0
            ? menu
            : () => {
                close();
                undo();
              });
      sheet.append(
        row(
          button(t('retry'), () => {
            close();
            restart();
          }),
          button(t(opts.action || (!score ? 'undo' : level < limit - 1 ? 'next' : 'menu')), next, 'prime'),
        ),
      );
    };
    show();
  }
  const M = (() => {
    // Three quilt steps and three tube widths set air volume and response time independently.
    function pressure(seam, pipe, t) {
      return (1 - Math.exp(-t / (0.1 + 0.17 * pipe + 0.045 * seam))) * (1 + seam * 0.16);
    }
    function motion(s) {
      const air = t => s.seams.map((n, j) => pressure(n, s.pipes[j], t));
      let shear = 0,
        bend = 0;
      for (let i = 1; i <= 28; i++) {
        const [rear, front] = air(i / 40);
        shear += ((rear - front) * (0.9 - i / 40)) / 28;
        bend += (rear - front) / 28;
      }
      const [rear, front] = air(0.7),
        power = 0.68 + s.power * 0.155;
      const h = round(49 * power * power * (rear + front));
      const dx = round(35 + power * max(-17, shear * 1010 + 64 * (s.seams[0] - s.seams[1])));
      const roll = bend * 0.85 + 0.235 * (s.seams[0] - s.seams[1]) + 0.2 * (s.balance - 1);
      if (s.m === 2) {
        const ignition = 0.18 + 0.19 * (s.valve ?? 0),
          kick = 105 * power;
        return {
          dx: dx + kick * (1 - ignition),
          h,
          roll: roll + 0.52 * (ignition - 0.48),
          air,
          ignition,
          kick,
        };
      }
      return { dx, h, roll, air };
    }
    function shape(a, u) {
      const { dx, h, roll } = a;
      if (a.ignition) {
        const d = a.ignition,
          j = max(0, u - d),
          bend = u < d ? u * (1 - d) : d * (1 - u);
        return {
          x: 96 + dx * u - a.kick * bend,
          y: 301 - 4 * h * u * (1 - u) - 122 * bend,
          angle: roll * (1.2 * sin(u * pi) + u) - 0.37 * sin((pi * j) / (1 - d)),
        };
      }
      return { x: 96 + dx * u, y: 301 - 4 * h * u * (1 - u), angle: roll * (1.54 * sin(u * pi) + u) };
    }
    const plans = [];
    const airCourse = [];
    function burst(i) {
      if (airCourse[i]) return airCourse[i];
      const r = random(88026 + i * 7265),
        n = k => Math.floor(r() * k);
      for (let j = 0; j < 5000; j++) {
        const witness = {
          pipes: [n(3), n(3)],
          seams: [n(3), n(3)],
          power: n(4),
          balance: n(3),
          valve: i % 4,
        };
        const m = motion({ ...witness, m: 2 });
        if (m.dx < 195 || m.dx > 431 || m.h < 55 || m.h > 133 || abs(m.roll) > 0.37) continue;
        const pole = shape(m, [0.28, 0.38, 0.6, 0.7, 0.48][(i + 1) % 5]);
        return (airCourse[i] = {
          witness,
          dx: round(m.dx),
          h: round(301 - pole.y),
          kind: 4,
          width: i < 8 ? 38 : 27,
          tilt: 0.48,
          ring: [round(pole.x), round(pole.y) - 40],
        });
      }
      throw Error('No arc');
    }
    function clearance(a, d) {
      let closest = Infinity,
        offset = [0, 0];
      for (let j = 0; j <= 100; j++) {
        const p = shape(a, j / 100),
          v = dist(p.x, p.y - 40, ...d.ring);
        if (v < closest) {
          closest = v;
          offset = [round(p.x - d.ring[0]), round(p.y - 40 - d.ring[1])];
        }
      }
      return { closest, offset };
    }
    function plan(i, m = 0) {
      if (m === 2) return burst(i);
      if (plans[i]) return plans[i];
      const kind = i % 4,
        all = [];
      for (let j = 0; j < 3; j++)
        for (let k = 0; k < 3; k++)
          for (let t = 0; t < 3; t++)
            for (let l = 0; l < 3; l++)
              for (let p = 0; p < 4; p++)
                for (let b = 0; b < 3; b++) {
                  const s = { seams: [j, k], pipes: [t, l], power: p, balance: b },
                    a = motion(s);
                  if (a.h > 176 || a.dx > 385 || abs(a.roll) > 0.46) continue;
                  if (
                    (kind === 0 && (a.dx > 64 || a.h < 115)) ||
                    (kind === 1 && a.dx < 175) ||
                    (kind === 2 && (a.h > 102 || a.dx < 170)) ||
                    (kind === 3 && (a.h < 83 || a.dx < 265))
                  )
                    continue;
                  all.push(s);
                }
      let target = all[(Math.floor(i / 4) * 157 + kind * 13) % all.length];
      if (!i) target = { seams: [1, 1], pipes: [0, 0], power: 3, balance: 1 };
      let a = motion(target);
      const z = {
        kind,
        witness: target,
        dx: a.dx,
        h: a.h,
        width: max(24, 56 - Math.floor(i / 4) * 5),
        tilt: 0.54 - 0.012 * Math.floor(i / 4),
      };
      if (i >= 12) {
        // Both landings share one set of seams, tubes and ballast. Only the second squeeze may differ.
        const choices = [0, 1, 2, 3]
          .filter(p => {
            const b = motion({ ...target, power: p });
            return p !== target.power && b.dx <= 451 && b.h <= 169;
          })
          .sort((a, b) => abs(b - target.power) - abs(a - target.power));
        target.reserve = choices[0];
        const b = motion({ ...target, power: target.reserve });
        z.second = {
          kind: target.reserve < target.power ? 2 : 3,
          dx: b.dx,
          h: b.h,
          width: max(21, z.width - 7),
          tilt: z.tilt,
        };
      }
      return (plans[i] = z);
    }
    function rate(s, leg = 0) {
      if (s.m === 2) {
        const d = burst(s.i),
          a = motion(s),
          e = abs(a.dx - d.dx),
          { closest, offset } = clearance(a, d);
        const fail =
          abs(a.roll) > d.tilt
            ? 'tipOver'
            : closest > 25
              ? offset[1] > 0
                ? 'rise'
                : 'sink'
              : e > d.width
                ? a.dx > d.dx
                  ? 'long'
                  : 'short'
                : '';
        return { score: fail ? 0 : closest <= 13 && e <= d.width / 2 ? 3 : 2, fail, closest, offset };
      }
      let d = leg ? plan(s.i).second : plan(s.i),
        a = motion(leg ? { ...s, power: s.reserve } : s),
        e = abs(a.dx - d.dx);
      let fail =
        abs(a.roll) > d.tilt
          ? 'tipOver'
          : d.kind === 0 && a.h < d.h - 8
            ? 'higher'
            : d.kind === 2 && a.h > d.h + 8
              ? 'lower'
              : d.kind === 3 && a.h < d.h - 10
                ? 'higher'
                : e > d.width
                  ? 'land'
                  : '';
      return { score: fail ? 0 : e < d.width * 0.45 ? 3 : 2, fail };
    }
    return { plan, motion, shape, rate, clearance };
  })();
  const app = (() => {
    let Course;
    const linked = () => !!Course.second && !mode;
    const leg = () => (linked() ? U.leg || 0 : 0);
    function switchLeg() {
      if (U.busy || !linked()) return;
      U = { leg: 1 - leg() };
      refresh();
      request();
    }
    function toy(x, y, z, a, legs, k) {
      at(
        x,
        y,
        () => {
          for (let j = 0; j < 2; j++)
            at(
              j * 43 - 22,
              37,
              () => {
                const h = 37 + 15 * legs[j];
                box(-15, 0, 30, h, 14, coats[k], ink, 2.5);
                line(`M-9 7v${h - 15}`, '#fff3cf', 1.7, [4, 3]);
                box(-18, h - 12, 43, 22, 11, '#efd2aa', ink, 2.3);
              },
              (j ? -0.1 : 0.1) + 0.14 * (1 - legs[j]),
            );
          doll(
            0,
            -6,
            1,
            k,
            [0.66 + 0.45 * legs[0], -1.25 - 1.1 * legs[1]],
            -0.05 + 0.17 * (legs[0] - legs[1]),
          );
        },
        a,
        z,
      );
    }
    function bulb(x, y, z, p = 0) {
      at(
        x,
        y,
        () => {
          line('M-41 -2Q-68 -14 -76 -2T-136 -5', ink, 10);
          line('M-41 -2Q-68 -14 -76 -2T-136 -5', '#d49e7c', 6);
          box(-51, -10, 28, 21, 4, '#bd9966', ink, 2);
          path(
            'M-39 -10C25 -72 84 8 31 25Q-5 43 -39 11Z',
            mix(-8, -30, 11, 22, '#ffcb9b', '#d77859'),
            ink,
            2.6,
          );
          line('M-24 -12q23 -15 44 -5', '#ffecd0', 4);
        },
        0,
        z,
        z * (1 - p * 0.38),
      );
    }
    function bell(x, y, z) {
      at(
        x,
        y,
        () => {
          circle(0, -23, 7, null, ink, 3);
          circle(0, 10, 7, '#ae7150', ink);
          path('M-23 7Q-13 1 -13 -12Q1 -29 14 -11Q14 1 23 7Q0 14 -23 7Z', '#f5bf57', ink, 2.5);
          line('M-6 -10l-4 10', white, 3);
        },
        0,
        z,
      );
    }
    function pumpStudy(a, k, tm) {
      const p = clamp(tm / 700, 0, 1);
      box(373, 21, 221, 254, 24, '#fff7e6', '#bda485', 2);
      line('M392 165V42M392 165H577', ink, 2.1);
      for (let j = 0; j < 2; j++) {
        const color = j ? red : green;
        const points = range(39, l => [392 + l * 4.7, 161 - 79 * a.air((0.7 * l) / 38)[j]]);
        line(soften(points), color, j ? 2.8 : 4.3, j ? [5, 5] : []);
        const u = points[round(38 * p)];
        circle(u[0], u[1], 6, white, color, 2);
        fitText(430 + j * 103, 189, t(j ? 'front' : 'rear'), 18, 94, color);
      }
      const shift = clamp(a.roll, -0.9, 0.9);
      at(
        487,
        235,
        () => {
          line('M-68 0H65', ink, 3.4);
          for (let j of [-1, 1]) {
            circle(j * 58, 0, 10, j > 0 ? '#e9a480' : '#84b59a', ink, 1.5);
          }
          circle((S.balance - 1) * 22, -9, 8, gold, ink, 2);
        },
        shift,
      );
      path('M487 234l-11 21h22Z', '#d9b581', ink, 1.7);
    }
    function draw() {
      const D = leg() ? Course.second : Course,
        power = leg() ? S.reserve : S.power,
        a = M.motion({ ...S, power }),
        tm = U.time ?? 0,
        flight = clamp((tm - 700) / 1050, 0, 1),
        b = M.shape(a, flight),
        k = Math.floor(level / 4) % 3;
      const air = a.air(tm < 700 ? tm / 1000 : 0.7),
        x = D.dx / 2 + 96,
        y = 301 - D.h;
      let press = tm < 700 ? tm / 700 : 1 - flight;
      line('M28 304Q285 300 587 304', '#b99974', 3);
      const compact = max(a.dx, D.dx) < 204;
      if (compact) pumpStudy(a, k, tm);
      const shift = compact
        ? max(0, (355 - (196 + max(D.dx, a.dx))) * 0.5)
        : max(0, (620 - (196 + max(D.dx, a.dx))) * 0.5);
      const zoom = min(1, 562 / (96 + max(D.dx, a.dx)), 289 / (a.h + 104 + (a.ignition ? 30 : 0)));
      C.save();
      C.translate(shift, 301 * (1 - zoom));
      C.scale(zoom, zoom);
      if (mode === 1) {
        line('M35 77V301H464', '#c7a680', 2);
        for (let j = 0; j <= 4; j++) {
          line('M' + (96 + 100 * j) + ' 291v13', ink, 2);
          label(96 + j * 100, 317, j, 15);
        }
      }
      if (mode !== 1) {
        if (mode === 2) {
          const [u, v] = D.ring;
          ellipse(u, v, 29, 34, '#ebd69e55', '#9e7852', 6);
          ellipse(u, v, 29, 34, null, gold, 3);
          shine(u, v, 0.8);
          const h = M.shape(a, a.ignition);
          if (U.ghost)
            line(
              chain(
                range(35, j => {
                  const p = M.shape(U.ghost, j / 34);
                  return [p.x, p.y - 40];
                }),
              ),
              '#b1847066',
              2,
              [3, 6],
            );
          badge(h.x, h.y - 40, S.valve + 1, blue);
          if (flight >= a.ignition) confetti(h.x, h.y - 40, (flight - a.ignition) * 5);
        }
        if (!D.kind) {
          line(`M${x} 15V${y - 107}`, ink, 2);
          bell(x, y - 91, 1);
        }
        if (D.kind === 1) {
          ellipse(x, 306, (D.dx - 98) / 2, 11, '#91c3c1', ink, 1.8);
          line(`M${x - 20} 304q9 5 18 0t20 0`, white, 2);
        }
        if (D.kind === 2) {
          wood(x - 25, 12, 50, y - 105);
          line(`M${x - 20} ${y - 90}h40`, red, 5);
        }
        if (D.kind === 3) {
          wood(x - 11, y + 15, 22, D.h - 12);
          wood(x - 30, y + 10, 60, 14);
        }
        box(96 + D.dx - D.width, 295, D.width * 2, 13, 6, '#9cbe7d', green, 2);
        medal(96 + D.dx, 302, 11);
      }
      const route = range(21, j => M.shape(a, j / 20));
      dotDash(
        route.map(p => [p.x, p.y - 40]),
        abs(a.roll) > D.tilt ? red : blue,
        2,
      );
      pulse(96 + a.dx, 302, 0.68);
      if (tm >= 1750 && U.grade) confetti(b.x, b.y - 46, (tm - 1750) / 570);
      shadow(b.x, 300, 44, 8);
      toy(b.x, b.y - 48 - 7 * press, 0.56, b.angle, air, k);
      if (mode === 2) {
        const pop = flight < a.ignition ? 1 : max(0.18, 1 - 10 * (flight - a.ignition));
        ellipse(b.x + 2, b.y - 34, 7 + 6 * pop, 4 + 4 * pop, '#9cc8c8', ink, 1.8);
        line('M' + (b.x - 3) + ' ' + (b.y - 34) + 'h8', white, 1.4);
        if (abs(flight - a.ignition) < 0.1)
          line('M' + (b.x - 18) + ' ' + (b.y - 39) + 'l-34 -11m0 10l-7 3', blue, 2.7);
      }
      C.restore();
      for (let j = 0; j < 2; j++) {
        const x = 67 + j * 140,
          p = S.pipes[j],
          n = S.seams[j],
          h = 45 + n * 26;
        fitText(x, 338, t(j ? 'front' : 'rear'), 20, 115);
        box(x - 42, 356, 84, 115, 17, '#fff2d4', ink, 1.9);
        box(x - 39, 468 - h, 78, h, 10, j ? '#e3ad8c' : '#97c9bf', null);
        if (tm > 0) box(x - 36, 468 - (h * air[j]) / 1.4, 72, (h * air[j]) / 1.4, 9, '#faf4bc', null);
        line(`M${x - 39} ${468 - h}h80`, ink, 3, [6, 5]);
        circle(x, 468 - h, 7, white, ink, 1.5);
        choice(
          x,
          505,
          true,
          () => {
            line('M-37 6Q-28 -13 0 -3T37 -6', ink, 19 - p * 7);
            line('M-37 6Q-28 -13 0 -3T37 -6', j ? '#e3ad8c' : '#97c9bf', 15 - p * 7);
          },
          108,
          50,
        );
      }
      fitText(334, 356, t('mass'), 20, 92);
      track(398, 356, 175, S.balance / 2);
      for (let i = 0; i < 3; i++) dot(398 + i * 87.5, 356, 4, ink);
      if (mode === 2) {
        fitText(329, 431, t('valve'), 20, 92);
        track(398, 431, 175, S.valve / 3, blue);
        for (let i = 0; i < 4; i++) dot(398 + (i * 175) / 3, 431, 4, ink);
      } else bulb(516, 435, 1, press);
      fitText(326, 503, t('air'), 21, 92);
      track(398, 503, 175, power / 3, red);
      for (let i = 0; i < 4; i++) dot(398 + i * (175 / 3), 503, 4, ink);
      if (linked()) {
        for (let j = 0; j < 2; j++)
          choice(
            57 + j * 97,
            28,
            leg() === j,
            () => {
              label(-24, 0, j ? 'Ⅱ' : 'Ⅰ', 19, leg() === j ? green : ink);
              for (let n = 0; n < 4; n++)
                dot(-4 + 10 * n, 0, 3.8, n <= (j ? S.reserve : S.power) ? red : '#d5cbb7');
            },
            87,
            40,
          );
      }
    }
    function move(x, y) {
      if (U.drag === undefined) return;
      if (U.drag === 4) {
        S.valve = clamp(round(((x - 398) * 3) / 175), 0, 3);
        return;
      }
      if (U.drag < 2) S.seams[U.drag] = clamp(round((423 - y) / 26), 0, 2);
      else {
        const mass = U.drag === 2,
          n = mass ? 2 : 3;
        S[mass ? 'balance' : leg() ? 'reserve' : 'power'] = clamp(round(((x - 398) * n) / 175), 0, n);
      }
    }
    function down(x, y) {
      if (linked() && y < 60 && x < 209) {
        if (Number(x >= 105) !== leg()) switchLeg();
        return;
      }
      if (y < 319) return;
      if (mode === 2 && x >= 270 && y > 391 && y < 468) {
        remember();
        U.drag = 4;
        U.time = 0;
        move(x, y);
        return;
      }
      if (x > 335 && y > 394 && y < 475) {
        go();
        return;
      }
      U.time = 0;
      remember();
      if (x < 269 && y >= 477) {
        let j = Number(x >= 138);
        S.pipes[j] = (S.pipes[j] + 1) % 3;
        return;
      }
      U.drag = x < 269 ? Number(x >= 138) : y < 415 ? 2 : 3;
      move(x, y);
    }
    function step(dt) {
      if (!U.busy) return;
      U.time += dt * (book.slow ? 0.45 : 1);
      if (U.time < 2240) return true;
      const a = M.rate(S, leg());
      if (a.score && linked() && !leg()) {
        U.leg = 1;
        U.time = 0;
        U.grade = M.rate(S, 1).score;
        refresh();
        return true;
      }
      U.busy = false;
      const score = leg() ? min(M.rate(S).score, a.score) : a.score;
      if (mode === 2) U.ghost = M.motion(S);
      summary(mode === 1 ? 1 : score, mode === 1 ? '' : a.fail, {
        free: mode === 1,
        more: () => {
          if (linked()) sheet.append(element('p', t('double') + ' · ' + (leg() + 1) + ' / 2'));
        },
      });
      refresh();
    }
    function go() {
      if (U.busy) return;
      U.leg = 0;
      U.time = 0;
      U.busy = true;
      U.grade = mode === 1 || M.rate(S).score;
      refresh();
      request();
    }
    function hint() {
      clue(() => {
        U.time = 0;
        Object.assign(S, clone(Course.witness));
      });
    }
    return {
      initial: (i, m) => ({
        ...base(i, m),
        seams: [1, 1],
        pipes: [0, 0],
        balance: 1,
        power: 1,
        reserve: 1,
        valve: 0,
      }),
      valid: (s, i, m) =>
        validLevel(s, i, m) &&
        [s.pipes, s.seams].every(v => v.length === 2 && v.every(k => index(k, 3))) &&
        index(s.power, 4) &&
        (s.reserve === undefined || index(s.reserve, 4)) &&
        index(s.balance, 3),
      restore() {
        Course = M.plan(level, mode);
        S.reserve ??= 1;
        S.valve ??= 0;
      },
      draw,
      down,
      move,
      up() {
        delete U.drag;
      },
      step,
      go,
      hint,
      button: () => 'jump',
      busy: () => !!U.busy,
      disabled: () => U.busy,
      tools: () => [
        ...(linked() ? [['swapLeg', switchLeg, !!leg(), U.busy]] : []),
        [
          'slow',
          () => {
            book.slow = !book.slow;
            commit();
          },
          book.slow,
        ],
        ...(mode === 1 ? [] : [gainTool()]),
      ],
      tip: () =>
        t(
          mode === 2
            ? U.ghost
              ? 'deepRules'
              : 'deepGuide'
            : mode
              ? 'guide'
              : linked()
                ? 'double'
                : !level
                  ? 'guide'
                  : Course.kind === 2
                    ? 'gate'
                    : Course.kind === 0
                      ? 'higher'
                      : 'advance',
        ),
      status: () =>
        linked()
          ? t('air') + ' ' + (S.power + 1) + ' → ' + (S.reserve + 1)
          : t('air') + ' ' + (S.power + 1) + ' / 4',
    };
  })();
  const deep = text.deep ? app.modes || 2 : -1;
  if (deep > 0) app.modes = deep + 1;
  const safe = fn => () => {
    if (active === null) fn();
  };
  $('pick').onclick = safe(menu);
  $('help').onclick = safe(help);
  $('gallery').onclick = safe(gallery);
  $('branch').onclick = safe(branch);
  $('undo').onclick = undo;
  $('reset').onclick = restart;
  $('main').onclick = safe(() => {
    lastFlash = '';
    app.go();
    refresh();
    request();
  });
  document.addEventListener('keydown', e => {
    if (
      dialog.open ||
      active !== null ||
      e.repeat ||
      e.target instanceof HTMLButtonElement ||
      e.target instanceof HTMLInputElement ||
      e.target instanceof HTMLAnchorElement
    )
      return;
    if ((e.key === 'Enter' || e.key === ' ') && !$('main').disabled) {
      e.preventDefault();
      $('main').click();
    } else if (e.key.toLowerCase() === 'z' && !$('undo').disabled) {
      e.preventDefault();
      undo();
    } else if (app.key?.(e.key)) {
      e.preventDefault();
      commit();
    }
  });
  window.addEventListener('boopland:languagechange', () => {
    refresh();
    view?.();
    request();
  });
  window.addEventListener('pagehide', () => {
    abort();
    persist(true);
  });
  window.addEventListener('blur', abort);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      abort();
      persist(true);
    } else {
      stamp = 0;
      request();
    }
  });
  window.addEventListener('pageshow', () => {
    stamp = 0;
    request();
  });
  new ResizeObserver(fit).observe($('stage'));
  const resumeMode = !F && index(book.mode, app.modes || 2) ? book.mode : 0;
  visit(index(level, app.limit?.(resumeMode) || count) ? level : 0, resumeMode);
  fit();
})();
