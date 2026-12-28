/* Boopland · 一拉就开演 */
(() => {
  'use strict';
  const slug = 'pull-the-show',
    count = 24;
  const text = {
    title: [
      '一拉就开演',
      'Pull the Show',
      '引っぱる紙芝居',
      '당기면 시작하는 극장',
      'Un théâtre à tirette',
      'Bühne am Papierstreifen',
      'Teatro de papel',
      'Teatro de puxar',
      "Kéo màn khai diễn",
      "Çek ve başlat",
      "Tarik untuk Tampil",
      "一拉就開演",
      "Потяни за занавес",
      "Tira il sipario",
    ],
    desc: [
      '给纸偶画好滑槽，拉动一根纸条，看看兔子能不能低头让帽子飞过。',
      'Draw slots for paper puppets. Pull one strip to make the rabbit duck under a flying hat.',
      '紙人形の溝を描いて紙を引こう。飛んでくる帽子の下をウサギがくぐれるかな？',
      '종이 인형의 홈을 그리고 종이띠를 당겨 토끼가 날아오는 모자를 피하게 해요.',
      'Dessinez les glissières et tirez la languette pour que le lapin évite le chapeau qui vole.',
      'Zeichne Schlitze für Papierfiguren. Ziehe am Streifen, damit der Hase dem Hut ausweicht.',
      'Dibuja ranuras y tira de la lengüeta para que el conejo esquive el sombrero volador.',
      'Desenhe as ranhuras e puxe a tira para o coelho desviar do chapéu voador.',
      "Vẽ chỗ cho rối giấy. Kéo một dải để làm cho con thỏ bay dưới một cái mũ bay.",
      "Kağıt kuklalar için boşluklar çizin. Bir şeridi çek, tavşanı uçan şapkanın altına ördüğünü göster.",
      "Menggambar slot untuk boneka kertas. Tarik satu strip untuk membuat kelinci bebek di bawah topi terbang.",
      "給紙偶畫好滑槽，拉動一根紙條，看看兔子能不能低頭讓帽子飛過。",
      "Нарисуйте слоты для бумажных кукол. Вытяните одну полоску, чтобы сделать кролика утки под летающей шляпы.",
      "Disegnare slot per marionette di carta. Tirare una striscia per rendere il coniglio anatra sotto un cappello volante.",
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
    branch: [
      '自由戏台',
      'Free stage',
      '自由舞台',
      '자유 무대',
      'Scène libre',
      'Freie Bühne',
      'Escena libre',
      'Palco livre',
      "Vũ trường tự do",
      "Özgür sahne",
      "Lantai bebas",
      "自由戲臺",
      "Свободная сцена",
      "Il Teatro Libero",
    ],
    variant: [
      '画三条任意滑槽，拉出自己的小戏。保存后仍可操作。',
      'Draw any three slots. Your saved show stays playable.',
      '三本の溝で自由に演じよう。保存後も動かせます。',
      '홈 세 개로 자유롭게 공연해요. 저장 후에도 움직여요.',
      'Tracez trois fentes libres. Le jouet reste interactif.',
      'Zeichne drei Schlitze. Dein Stück bleibt spielbar.',
      'Dibuja tres ranuras y guarda una obra interactiva.',
      'Trace três fendas e salve um teatro interativo.',
      "Lấy bất kỳ ba chỗ nào. Chương trình đã lưu của anh vẫn có thể chơi.",
      "Üç tane boşluk çek. Kaydedilmiş programınız oynatılabilir olarak kalır.",
      "Tarik tiga slot. Acara yang kau simpan tetap bisa dimainkan.",
      "畫三條任意滑槽，拉出自己的小戲。儲存後仍可操作。",
      "Нарисуйте любые три слота. Ваше сохраненное шоу остается воспроизводимым.",
      "Disegna tre slot. Lo show salvato rimane riproducibile.",
    ],
    guide: [
      '拖动圆点让槽线穿过星星，再拉最下方纸条试演。',
      'Drag dots through stars. Pull the bottom strip to rehearse.',
      '点を星へ動かし、下の紙を引いて試そう。',
      '점을 별로 끌고 아래 종이띠를 당겨 봐요.',
      'Glissez les points sur les étoiles et tirez la bande en bas.',
      'Ziehe Punkte auf Sterne. Probiere den unteren Streifen aus.',
      'Arrastra puntos a estrellas y tira de la tira inferior.',
      'Arraste pontos às estrelas e puxe a tira de baixo.',
      "Kéo các chấm qua các ngôi sao. Kéo dây dưới để tập luyện.",
      "Noktaları yıldızlar arasından çek. Prova için alt şeridi çek.",
      "Seret titik-titik melalui bintang. Tarik strip bawah untuk latihan.",
      "拖曳圓點讓槽線穿過星星，再拉最下方紙條試演。",
      "Перетащите точки через звезды. Вытяните нижнюю полоску, чтобы репетировать.",
      "Trascinare i punti attraverso le stelle. Tirare la striscia inferiore per provare.",
    ],
    extra: [
      '上抬、居中、下压各一档。兔子让帽子，猫咪跳圈，小熊举爪。来回拉都按同一条槽走。',
      'Three heights. Duck the bunny, make the cat jump and raise the bear’s paw. Pull either way.',
      '高さは三段階。兎はかがみ、猫は跳び、熊は手を上げる。逆にも引けます。',
      '높이는 세 단계. 토끼는 숙이고 고양이는 뛰며 곰은 손을 들어요. 앞뒤로 당겨요.',
      'Trois hauteurs. Lapin se baisse, chat saute et ours lève la patte. Tirez dans les deux sens.',
      'Drei Höhen. Hase duckt sich, Katze springt, Bär hebt die Tatze. In beide Richtungen ziehen.',
      'Tres alturas. El conejo se agacha, el gato salta y el oso levanta la pata. Tira en ambos sentidos.',
      'Três alturas. Coelho abaixa, gato pula e urso ergue a pata. Puxe nos dois sentidos.',
      "Ba độ cao. Đưa thỏ xuống, làm mèo nhảy lên và nâng chân gấu lên. Cả hai đều có thể.",
      "Üç yükseklik. Tavşanı eğip, kediyi atlatıp, ayı pençesini kaldır. Her iki yönde de çek.",
      "Tiga tinggi. Duck kelinci, membuat kucing melompat dan mengangkat kaki beruang. Tarik kemanapun.",
      "上抬、居中、下壓各一檔。兔子讓帽子，貓咪跳圈，小熊舉爪。來回拉都按同一條槽走。",
      "Три высоты. Удай кролика, сделай кота прыгать и поднять лапу медведя. Потягивай в любом направлении.",
      "Tre altezze. Andate a prendere il coniglio, fate saltare il gatto e alzate la zampa dell’orso. Tirare in entrambi i modi.",
    ],
    rules: [
      '放映检查每个动作。停下的红点就是没对准的地方。用最少的偏移点完成演出得三星。',
      'Play checks every cue. Red marks a missed action. Use the fewest displaced dots for three stars.',
      '再生で動きを確認。赤は失敗。動かす点を最少にすれば星三つ。',
      '재생으로 확인해요. 빨간 점이 실패한 동작이에요. 최소한의 점으로 별 세 개!',
      'Le rouge indique l’action manquée. Déplacez le moins de points possible pour trois étoiles.',
      'Rot zeigt verfehlte Einsätze. Für drei Sterne möglichst wenige Punkte versetzen.',
      'El rojo marca un fallo. Mueve el mínimo de puntos para tres estrellas.',
      'Vermelho indica erro. Mova o mínimo de pontos para três estrelas.',
      "Play kiểm tra mỗi dấu hiệu. Đỏ đánh dấu hành động bị lỡ. Dùng ít chấm chuyển động nhất cho ba ngôi sao.",
      "Her işareti kontrol et. Kırmızı, kaçırılmış bir hareketi gösterir. Üç yıldız için en az yer değiştirmiş noktaları kullan.",
      "Play memeriksa setiap tanda. Merah menandakan aksi yang terlewatkan. Gunakan titik yang paling sedikit terpindah untuk tiga bintang.",
      "放映檢查每個動作。停下的紅點就是沒對準的地方。用最少的偏移點完成演出得三星。",
      "Игра проверяет каждый сигнал. Красный цвет обозначает пропущенное действие. Используйте наименьшее количество смещенных точек для трех звезд.",
      "Play controlla ogni cue. Il rosso indica un'azione mancata. Usa il minor numero di punti spostati per tre stelle.",
    ],
    miss: [
      '这个动作赶不上。对准红星再试一次。',
      'Missed a cue. Line up the red star.',
      '赤い星に合わせよう。',
      '빨간 별에 맞춰요.',
      'Visez l’étoile rouge.',
      'Triff den roten Stern.',
      'Apunta a la estrella roja.',
      'Mire na estrela vermelha.',
      "Lỡ một dấu hiệu. Đặt sao đỏ vào hàng.",
      "Bir işareti kaçırdım. Kırmızı yıldızı sırala.",
      "Ketinggalan tanda. Jajarkan bintang merah.",
      "這個動作趕不上。對準紅星再試一次。",
      "Пропустил сигнал. Выравниваем красную звезду.",
      "Ho perso un segnale. Allineare la stella rossa.",
    ],
    pull: ['拉动', 'Pull', '引く', '당기기', 'Tirer', 'Ziehen', 'Tirar', 'Puxar', "Kéo", "Çek", "Tarik", "拉動", "Пулл", "Tirare"],
    points: ['偏移点', 'Moved', '移動点', '이동 점', 'Déplacés', 'Versetzt', 'Movidos', 'Movidos', "Đã di chuyển", "Hareket etti", "Dipindahkan", "偏移點", "Перемещено", "Spostato"],
    link: [
      '点熊头像切换联动。熊槽居中的点会跟猫同向或反向，省下偏移点。',
      'Tap the bear to link. Centered bear dots follow or oppose the cat, saving moved dots.',
      '熊の顔で連結。熊の中央の点は猫と同じか逆に動き、点を節約。',
      '곰 얼굴로 연결해요. 가운데 점은 고양이와 같은 방향 또는 반대로 움직여요.',
      'Touchez l’ours. Ses points centrés suivent le chat ou s’inversent pour économiser des points.',
      'Bär antippen. Mittige Punkte folgen der Katze gleich oder gegenläufig. Das spart Punkte.',
      'Toca al oso. Sus puntos centrales siguen o invierten al gato, ahorrando puntos.',
      'Toque no urso. Seus pontos centrais seguem ou invertem o gato, poupando pontos.',
      "Nhấn vào gấu để kết nối. Chấm gấu ở trung tâm theo hoặc chống lại con mèo, giữ chấm di chuyển.",
      "Ayıya dokunarak bağlantı kur. Merkezdeki ayı noktaları kediyi takip eder veya karşı çıkar, hareket eden noktaları kurtarır.",
      "Tekan beruang untuk menghubungkan. Titik beruang berpusat mengikuti atau menentang kucing, menyelamatkan titik yang bergerak.",
      "點熊頭像切換聯動。熊槽居中的點會跟貓同向或反向，省下偏移點。",
      "Нажмите медведя, чтобы связать. Центрированные медведи следуют за кошкой или противостоят ей, спасая перемещенные точки.",
      "Toccare l'orso per collegare. I puntini orso centrati seguono o si oppongono al gatto, salvando i puntini spostati.",
    ],
    couple: ['联动关', 'Link off', '連結なし', '연결 끔', 'Sans lien', 'Getrennt', 'Sin enlace', 'Sem elo', "Tắt liên kết", "Bağlantı kesildi", "Koneksi", "聯動關", "Отключение связи", "Chiave di collegamento"],
    parallel: ['同向 ↑', 'Same ↑', '同じ ↑', '같음 ↑', 'Même ↑', 'Gleich ↑', 'Igual ↑', 'Igual ↑', "Tương tự như vậy", "Aynı yerde", "Sama saja", "同向 ↑", "То же ↑", "Stesso ↑"],
    inverse: ['反向 ↓', 'Oppose ↓', '逆向き ↓', '반대 ↓', 'Inverse ↓', 'Umkehr ↓', 'Inverso ↓', 'Inverso ↓', "Tương đối ↓", "↓ karşıt", "Berlawanan ↓", "反向 ↓", "Противоположность ↓", "Opporsi ↓"],
    deep: ['半拍戏', 'Half steps', '半拍', '반박자', 'Demi-pas', 'Halbtakt', 'Medio paso', 'Meio passo', "Nửa bước", "Yarım adım", "Setengah langkah", "半拍戲", "Полуступеньки", "Mezzi passi"],
    deepGuide: [
      '星星在两钉之间。拖左右的钉子，让槽线在中途穿星，蓝点表示实际位置。',
      'Stars fall between pins. Adjust both neighbors so the blue midpoint crosses the star.',
      '星はピンの間。両側を動かし、青い中点を合わせよう。',
      '별은 핀 사이에 있어요. 양옆을 움직여 파란 중점을 맞춰요.',
      'Étoiles entre deux points. Réglez les deux voisins pour viser avec le point bleu.',
      'Sterne zwischen zwei Stiften. Beide Nachbarn verstellen, bis der blaue Punkt trifft.',
      'Estrellas entre puntos. Ajusta ambos vecinos para que el centro azul coincida.',
      'Estrelas entre pinos. Ajuste os vizinhos para alinhar o ponto azul.',
      "Sao rơi giữa những cái gai. Điều chỉnh cả hai hàng xóm để điểm trung tâm xanh vượt qua ngôi sao.",
      "Yıldızlar, iğneler arasında düşer. Her iki komşuyu da mavi orta nokta yıldızı kessin diye ayarla.",
      "Bintang jatuh di antara pin. Setel kedua tetangganya sehingga titik tengah biru melewati bintang.",
      "星星在兩釘之間。拖左右的釘子，讓槽線在中途穿星，藍點表示實際位置。",
      "Звезды падают между шипами. Настройте оба соседних объекта так, чтобы синяя средняя точка пересекала звезду.",
      "Le stelle cadono tra i perni. Regola entrambi i vicini in modo che il punto centrale blu attraversi la stella.",
    ],
    deepRules: [
      '相邻两颗星会共用一枚钉子。熊爪联动可省动作，也可能把中途的轨迹带偏。',
      'Neighbors share a pin. Linking the paw can save pins or pull a midpoint off course.',
      '隣の星はピンを共有。熊を連結すると節約できるが途中の高さも変わる。',
      '옆 별은 핀을 공유해요. 곰 연결로 핀을 줄이거나 중점이 달라질 수 있어요.',
      'Deux étoiles partagent un point. Lier la patte peut économiser ou décaler le milieu.',
      'Zwei Sterne teilen einen Stift. Kopplung spart Stifte oder verschiebt die Mitte.',
      'Las estrellas comparten punto. El enlace ahorra puntos o desvía el centro.',
      'Duas estrelas compartilham pino. O elo pode poupar ou deslocar o centro.',
      "Các hàng xóm chia sẻ một cái đinh. Liên kết chân có thể cứu được các cây hay kéo một điểm trung tâm ra khỏi đường.",
      "Komşular bir pin paylaşırlar. Pençeyi bağlamak, pinleri kurtarabilir ya da orta noktayı kurstan çıkarabilir.",
      "Tetangga berbagi pin. Menghubungkan kaki bisa menyelamatkan pin atau menarik titik tengah dari jalur.",
      "相鄰兩顆星會共用一枚釘子。熊爪聯動可省動作，也可能把中途的軌跡帶偏。",
      "Соседи делят пин. Связывая лапу можно сохранить выводы или вытащить среднюю точку из курса.",
      "I vicini condividono un perno. Collegare la zampa può salvare i perni o tirare un punto centrale fuori rotta.",
    ],
    between: [
      '偏差在两钉之间。试调红星两旁的钉子，再反拉核对上一颗。',
      'Adjust the pins beside the red star, then pull back to check its neighbor.',
      '赤い星の両側を調整し、逆に引いて前の星も確認。',
      '빨간 별 양쪽을 조정하고 뒤로 당겨 앞 별도 확인해요.',
      'Ajustez de part et d’autre de l’étoile rouge puis tirez en arrière.',
      'Neben dem roten Stern anpassen, zurückziehen und Nachbar prüfen.',
      'Ajusta ambos lados de la estrella roja. Tira atrás para comprobar.',
      'Ajuste os lados da estrela vermelha e puxe de volta para conferir.',
      "Điều chỉnh các cây kim bên cạnh ngôi sao đỏ, sau đó kéo lại để kiểm tra hàng xóm của nó.",
      "Kırmızı yıldızın yanındaki pinleri ayarla, sonra komşusu için geri çekil.",
      "Setel pin di sebelah bintang merah, lalu tarik kembali untuk memeriksa tetangganya.",
      "偏差在兩釘之間。試調紅星兩旁的釘子，再反拉核對上一顆。",
      "Настройте штифты рядом с красной звездой, затем оттяните назад, чтобы проверить ее соседа.",
      "Regolare i perni accanto alla stella rossa, poi tirare indietro per controllare il suo vicino.",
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
    // A slot is a continuous cam profile. The same carriage coordinate drives all three followers.
    const value = (v, p) => {
      const j = min(7, Math.floor(p)),
        f = p - j;
      return v[j] + (v[j + 1] - v[j]) * (f * f * (3 - 2 * f));
    };
    const scenes = [];
    function duet(i, pass = 0) {
      if (scenes[i]) return scenes[i];
      const seed = random(i * 658361 + 542389 + pass * 3751),
        pick = n => Math.floor(seed() * n);
      const order = i % 2 ? [1, 2, 0] : [0, 2, 1],
        bear = order.indexOf(1),
        rabbit = order.indexOf(0),
        cat = 1;
      const goals = [
        [0.5, rabbit, -0.5],
        [7.5, bear, 0.5],
      ];
      for (let f = 1; f < 7; f++) {
        let j = pick(3),
          y = seed() > 0.5 ? 1 : -1;
        if (f === 1) j = cat;
        if (f === 6) {
          j = bear;
          y = 1;
        }
        goals.push([f + 0.5, j, y * (i > 9 && f === 3 ? 1 : 0.5)]);
        if (i >= 6 && f % 3 === 2) goals.push([f + 0.5, (j + 1) % 3, -y * 0.5]);
      }
      // On a half mark, each follower reads both adjacent pins. A short path search
      // chooses the fewest displaced pins and checks all three link settings.
      const opts = range(27, k => [(k % 3) - 1, (Math.floor(k / 3) % 3) - 1, Math.floor(k / 9) - 1]);
      let best;
      for (const coupling of [0, 1, -1]) {
        let active = opts.map(v => ({ cost: v.filter(Boolean).length, path: [v] }));
        for (let j = 0; j < 8; j++) {
          const row = goals.filter(g => g[0] === j + 0.5);
          let next = [];
          for (let b of opts) {
            let bestPrev;
            for (let a of active) {
              if (bestPrev && bestPrev.cost <= a.cost) continue;
              const prev = a.path.at(-1);
              if (
                row.every(([, k, target]) => {
                  const direct = (prev[k] + b[k]) / 2;
                  const v =
                    k === bear ? direct + ((1 - abs(direct)) * coupling * (prev[cat] + b[cat])) / 2 : direct;
                  return v === target;
                })
              )
                bestPrev = a;
            }
            if (bestPrev)
              next.push({ cost: bestPrev.cost + b.filter(Boolean).length, path: bestPrev.path.concat([b]) });
          }
          active = next;
        }
        for (let a of active)
          if (!best || a.cost < best.cost)
            best = { cost: a.cost, coupling, rows: range(3, j => a.path.map(v => v[j])) };
      }
      if (!best && pass < 16) return duet(i, pass + 1);
      if (!best) {
        // A reversal adjacent to two same-height pins can be physically impossible.
        // A single half-height mark on each remaining interval keeps this rig playable.
        const rows = range(3, () => range(9, () => 0));
        const signs = [-1, pick(2) ? 1 : -1, pick(2) ? 1 : -1, 1];
        const seq = [rabbit, pick(3), pick(3), bear];
        const revised = [];
        for (let j = 0; j < 4; j++) {
          rows[seq[j]][j * 2 + 1] = signs[j];
          for (let d of [-0.5, 0.5]) revised.push([j * 2 + 1 + d, seq[j], signs[j] * 0.5]);
        }
        return (scenes[i] = { order, cat, bear, goals: revised, cost: 4, coupling: 0, rows, chapter: 4 });
      }
      return (scenes[i] = { order, bear, cat, goals, chapter: 4, ...best });
    }
    function plan(i, m = 0) {
      if (m === 2) return duet(i);
      const chapter = Math.floor(i / 6),
        mirror = !!(i % 2);
      const order = mirror ? [1, 2, 0] : [0, 2, 1];
      const cues = range(3, r => [
        1 + r * 3 + (i % 3 === 1 ? 1 : 0),
        order.indexOf([0, 2, 1][r]),
        r === 0 ? -1 : r === 1 ? (chapter === 1 ? -1 : 1) : 1,
      ]);
      if (chapter === 0) cues.splice(1, 1);
      if (chapter > 1) {
        cues.push([3, order.indexOf(0), 1], [5, order.indexOf(1), -1]);
      }
      if (chapter === 3) cues.push([6, order.indexOf(0), -1], [3, order.indexOf(1), 1]);
      const rows = range(3, () => range(9, () => 0));
      for (let [f, j, y] of cues) rows[j][f] = y;
      if (i % 3 === 2)
        for (let v of rows)
          for (let f = 1; f < 8; f++)
            if (v[f] && v[f + 1] === 0 && v[f - 1] === 0) {
              v[f + 1] = v[f];
              f++;
            }
      const bear = order.indexOf(1),
        cat = order.indexOf(2);
      if (chapter >= 2) {
        const polarity = i % 3 === 1 ? 1 : -1;
        rows[cat][3] = 1;
        rows[bear][3] = polarity;
        rows[cat][5] = -1;
        rows[bear][5] = -polarity;
        if (chapter === 3) {
          rows[cat][6] = 1;
          rows[bear][6] = -polarity;
        }
      }
      const goals = [];
      rows.forEach((v, j) =>
        v.forEach((y, f) => {
          if (y !== 0) goals.push([f, j, y]);
        }),
      );
      const goalList = goals.sort((a, b) => a[0] - b[0]);
      const options = [0, 1, -1].map(coupling => {
        const path = clone(rows);
        if (coupling)
          for (let f = 0; f <= 8; f++) if (rows[cat][f] * coupling === rows[bear][f]) path[bear][f] = 0;
        return { rows: path, coupling, cost: path.flat().filter(Boolean).length };
      });
      const best = chapter < 2 ? options[0] : options.sort((a, b) => a.cost - b.cost)[0];
      return { order, ...best, goals: goalList, chapter, bear, cat };
    }
    function drive(s, d, j, p) {
      const v = value(s.rows[j], p);
      if (d.chapter < 2 || j !== d.bear || !s.coupling) return v;
      // A cut in the bear rail takes priority. Uncut rail catches the cat's link.
      const link = value(s.rows[d.cat], p) * s.coupling;
      return v + (1 - abs(v)) * link;
    }
    function grade(s) {
      const p = plan(s.i, s.m),
        miss = p.goals.filter(([f, j, y]) => drive(s, p, j, f) !== y);
      const cost = s.rows.flat().filter(Boolean).length;
      return { miss, score: miss.length ? 0 : cost <= p.cost ? 3 : cost <= p.cost + 3 ? 2 : 1 };
    }
    return { value, plan, grade, drive };
  })();
  const app = (() => {
    let D;
    const col = i => 103 + 60.5 * i,
      row = j => 271 + j * 82;
    function hat(x, y, z, a = 0) {
      at(
        x,
        y,
        () => {
          path('M-34 6Q-27 -2 -25 -26Q1 -44 25 -25Q23 -7 34 6Z', '#ea9c63', ink, 2.4);
          path('M-27 -8Q-3 -2 27 -8L30 3L-30 3Z', '#6ca394', ink, 1.7);
          ellipse(0, 6, 43, 9, '#f5c984', ink, 2.4);
          flower(20, -7, 0.53, white);
        },
        a,
        z,
      );
    }
    function curtain(x, y, z, side = 1) {
      at(
        x,
        y,
        () => {
          path('M-8 -3H76Q49 122 13 112Q26 141 40 196H-8Z', mix(0, 0, 50, 0, '#be6e53', '#e6a37c'), ink, 2);
          line('M46 0Q36 71 9 109M4 121Q17 129 24 193', '#994d37', 2);
          box(-5, 107, 28, 12, 6, '#f4cb68', ink, 1.7);
        },
        0,
        z * side,
        z,
      );
    }
    function stage(p) {
      const end = D.goals.findLast(g => D.order[g[1]] === 1 && g[2] >= 0.5)?.[0] || 7,
        start = D.goals[0][0];
      const travel = clamp((p - start) / (end - start), -0.1, 1.02),
        x = D.order[0] === 0 ? 111 + travel * 398 : 509 - travel * 398;
      const h = 97 + 24 * travel - 27 * sin(travel * pi);
      const miss = U.bad;
      box(14, 14, 592, 201, 21, '#faefd8', '#c5a47d', 2);
      line('M29 29Q135 74 217 33Q313 87 413 32Q482 77 588 29', '#bca78b', 2);
      for (let j = 0; j < 7; j++) medal(81 + j * 76, 43 + (j % 2) * 14, 10, j % 2 ? pink : gold);
      for (let j = 0; j < 3; j++) {
        const k = D.order[j],
          v = M.drive(S, D, j, p);
        const X = 111 + j * 199;
        line(`M${X} 62V199`, '#b28453', 6);
        if (D.chapter && k === 2) ellipse(X, 134, 61, 46, null, gold, 5);
        const y = 150 - v * (k === 1 ? 7 : 36);
        doll(
          X,
          y,
          0.79,
          k,
          [k === 1 ? 1 + 1.91 * v : 0.68, k === 1 ? -1 - 1.8 * v : -0.48],
          v * 0.08,
          !!miss && miss[1] === j,
        );
        if (miss?.[1] === j) mark(X + 50, y - 37, false, 16);
        else if (
          mode !== 1 &&
          D.goals.some(([f, index, goal]) => index === j && abs(f - p) < 0.34 && abs(v - goal) < 0.12)
        )
          shine(X + 42, y - 47, 1.36);
      }
      const catchRow = D.order.indexOf(1),
        caught = travel >= 0.98 && M.drive(S, D, catchRow, p) > 0.67;
      const hx = caught ? (D.order[0] === 0 ? 482 : 139) : x;
      hat(hx, h - (miss && miss[0] === p ? 12 : 0), 0.84, miss ? -0.5 : 0.14 * sin(p));
      curtain(20, 13, 1);
      curtain(600, 13, 1, -1);
      wood(7, 199, 606, 24, '#c68b63');
    }
    function draw() {
      let p = U.p ?? S.p;
      stage(p);
      for (let j = 0; j < 3; j++) {
        const v = S.rows[j],
          Y = row(j),
          color = ['#478376', '#a2693e', '#ae6546'][D.order[j]];
        choice(44, Y, j === D.bear && !!S.coupling, () => at(0, 6, () => head(D.order[j]), 0, 0.52), 64, 66);
        box(83, Y - 39, 511, 78, 15, '#f9ebd0', '#bb9568', 1.7);
        line(`M95 ${Y}H583`, '#cdac7e', 1, [5, 6]);
        const curve = chain(range(65, k => [col(k / 8), Y - 26 * M.value(v, k / 8)]));
        line(curve, '#bd9b6f', 13);
        line(curve, white, 9);
        line(curve, color, 2);
        v.forEach((q, i) => {
          circle(col(i), Y - q * 26, 8, q ? color : white, color, 2);
        });
        if (j === D.bear && D.chapter >= 2) {
          badge(62, Y + 22, S.coupling === 1 ? '↑' : S.coupling === -1 ? '↓' : '○', S.coupling ? green : red);
          if (S.coupling)
            line(chain(range(65, k => [col(k / 8), Y - 26 * M.drive(S, D, j, k / 8)])), blue, 3.1, [4, 4]);
        }
        if (mode !== 1)
          for (let [f, r, y] of D.goals)
            if (j === r) {
              const X = col(f),
                T = Y - y * 26;
              if (mode === 2) {
                const p = M.drive(S, D, j, f);
                line(
                  chain([
                    [X, Y - 26 * p],
                    [X, T],
                  ]),
                  red,
                  2,
                  [2, 4],
                );
                circle(X, Y - 26 * p, 4, blue, white, 1.5);
              }
              if (M.drive(S, D, j, f) === y) mark(X, T, true, 12);
              else medal(X, T, 14, U.bad?.[0] === f && U.bad[1] === r ? '#ee8069' : gold);
            }
        circle(col(p), Y - 26 * M.drive(S, D, j, p), 11, gold, ink, 2);
      }
      line(`M${col(p)} 224V479`, '#aa6d47aa', 2.7);
      fitText(53, 507, t('pull'), 20, 83);
      wood(100, 489, 483, 29);
      box(col(p) - 22, 478, 44, 52, 12, '#dfa16f', ink, 2);
      line(`M${col(p) - 5} 494v19M${col(p) + 5} 494v19`, white, 2.7);
      if (U.time > 2840) confetti(496, 123, (U.time - 2840) / 570);
    }
    function move(x, y) {
      if (U.j === undefined) return;
      S.p = clamp((x - 103) / 60.5, 0, 8);
      if (U.j !== 3) {
        const v = clamp(round((row(U.j) - y) / 26), -1, 1);
        S.p = round(S.p);
        if (U.last !== undefined && abs(U.last - S.p) > 1) {
          const prev = S.rows[U.j][U.last],
            d = S.p - U.last;
          for (let f = 1; f < abs(d); f++)
            S.rows[U.j][U.last + f * Math.sign(d)] = round(linear(prev, v, f / abs(d)));
        }
        U.last = S.p;
        S.rows[U.j][S.p] = v;
      }
    }
    function down(x, y) {
      if (y < 229) return;
      if (D.chapter >= 2 && x < 84 && abs(y - row(D.bear)) < 41) {
        couple();
        return;
      }
      remember();
      U = { j: y > 474 ? 3 : clamp(round((y - 271) / 82), 0, 2) };
      move(x, y);
    }
    function step(dt) {
      if (!U.busy) return;
      U.time += dt * (book.slow ? 0.54 : 1);
      let a = M.grade(S);
      const issue = mode === 1 ? null : a.miss[0];
      U.p = min(issue?.[0] ?? 8, U.time / 355);
      if (issue && U.p >= issue[0]) U.bad = issue;
      if (U.time < (issue ? issue[0] * 355 + 580 : 3440)) return true;
      U.busy = false;
      S.p = U.p;
      summary(mode === 1 ? 1 : a.score, issue ? (mode === 2 ? 'between' : 'miss') : '', {
        free: mode === 1,
        more: () => {
          sheet.append(
            element('p', t('points') + ' ' + S.rows.flat().filter(Boolean).length + ' / ' + D.cost),
          );
        },
      });
      commit();
    }
    function couple() {
      if (!U.busy)
        mutate(() => {
          U = {};
          S.coupling = !S.coupling ? 1 : S.coupling === 1 ? -1 : 0;
        });
    }
    function hint() {
      const g = M.grade(S).miss[0];
      if (g)
        clue(() => {
          U = {};
          S.coupling = D.coupling;
          for (let j = 0; j < 3; j++)
            for (let f of [Math.floor(g[0]), Math.ceil(g[0])]) S.rows[j][f] = D.rows[j][f];
          S.p = g[0];
        });
    }
    return {
      initial: (i, m) => ({ ...base(i, m), coupling: 0, rows: range(3, () => range(9, () => 0)), p: 0 }),
      valid: (s, i, m) =>
        validLevel(s, i, m) &&
        (s.coupling === undefined || index(s.coupling + 1, 3)) &&
        Number.isFinite(s.p) &&
        s.p >= 0 &&
        s.p <= 8 &&
        s.rows.length === 3 &&
        s.rows.every(v => v.length === 9 && v.every(q => index(q + 1, 3))),
      restore() {
        D = M.plan(level, mode);
      },
      draw,
      down,
      move,
      up() {
        delete U.j;
      },
      go() {
        if (U.busy) {
          U.busy = false;
          S.p = U.p;
          commit();
        } else U = { time: 0, busy: true, p: 0 };
      },
      step,
      hint,
      button: () => (U.busy ? 'stop' : 'play'),
      tools: () => [
        ...(D.chapter >= 2
          ? [
              [
                S.coupling === 1 ? 'parallel' : S.coupling === -1 ? 'inverse' : 'couple',
                couple,
                !!S.coupling,
                U.busy,
              ],
            ]
          : []),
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
            ? U.bad
              ? 'between'
              : S.coupling
                ? 'deepRules'
                : 'deepGuide'
            : U.bad
              ? 'miss'
              : D.chapter >= 2
                ? 'link'
                : mode
                  ? 'variant'
                  : 'guide',
        ),
      status: () =>
        mode === 1
          ? t('points') + ' ' + S.rows.flat().filter(Boolean).length
          : D.goals.length - M.grade(S).miss.length + ' / ' + D.goals.length,
      busy: () => U.busy,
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
