/* Boopland · 最后一笔交给雨 */
(() => {
  'use strict';
  const slug = 'rain-wash',
    count = 20;
  const text = {
    title: [
      '最后一笔交给雨',
      'Rain’s Last Brushstroke',
      '最後のひと筆は雨に',
      '마지막 붓질은 비에게',
      'Le dernier trait de pluie',
      'Der letzte Pinselstrich',
      'La pincelada de lluvia',
      'A pincelada da chuva',
      "Nét cuối để mưa vẽ",
      "Son çizgi yağmurun",
      "Goresan Terakhir Hujan",
      "最後一筆交給雨",
      "Последний штрих дождя",
      "L’ultimo tratto alla pioggia",
    ],
    desc: [
      '用清水画路，趁纸还湿点下颜料，吸干一段，给月牙留一片白。',
      'Draw paths in water, add pigment while the paper is wet and blot a gap to keep the crescent white.',
      '水で道を描き、紙が乾く前に絵の具を一滴。少し吸い取って三日月を白く残そう。',
      '물로 길을 그리고 젖은 종이에 물감을 떨어뜨려요. 물을 닦아 초승달을 하얗게 남겨요.',
      'Tracez des chemins d’eau, posez le pigment sur le papier humide et épongez pour préserver le croissant blanc.',
      'Male Wasserwege, tropfe Farbe aufs feuchte Papier und tupfe eine Lücke für die weiße Mondsichel.',
      'Traza caminos de agua, añade pigmento al papel húmedo y seca un tramo para conservar la luna blanca.',
      'Trace caminhos de água, pingue tinta no papel molhado e seque um trecho para deixar a lua branca.',
      "Vẽ đường đi trong nước, thêm sắc tố trong khi giấy còn ướt và lau một khoảng trống để giữ cho hình lưỡi liềm trắng.",
      "Suda yol çiz, kağıt ıslakken pigment ekle ve hilal beyaz kalsın diye bir boşluk bırak.",
      "Menggambar jalur di air, tambahkan pigmen saat kertas basah dan bersihkan celah untuk menjaga bulan sabit putih.",
      "用清水畫路，趁紙還溼點下顏料，吸乾一段，給月牙留一片白。",
      "Нарисуйте дорожки в воде, добавьте пигмент, пока бумага мокрая, и заполните пробел, чтобы полумесяц оставался белым.",
      "Disegnare percorsi in acqua, aggiungere pigmento mentre la carta è bagnata e coprire uno spazio per mantenere la mezzaluna bianca.",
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
      '空白纸',
      'Blank paper',
      '白紙',
      '빈 종이',
      'Page blanche',
      'Freies Blatt',
      'Papel libre',
      'Papel livre',
      "Giấy trống",
      "Boş kağıt",
      "Kertas kosong",
      "空白紙",
      "Чистая бумага",
      "Carta bianca",
    ],
    variant: [
      '不设目标，任由水色流淌。可回放、保存。',
      'Let the color travel freely. Replay and save.',
      '自由に描き、再生して保存。',
      '자유롭게 그린 뒤 재생하고 저장해요.',
      'Peignez librement, revoyez et gardez.',
      'Frei malen, abspielen und sichern.',
      'Pinta libremente, reproduce y guarda.',
      'Pinte livremente, reveja e salve.',
      "Để màu sắc đi tự do. Đánh lại và lưu.",
      "Renklerin serbestçe dolaşmasına izin ver. Tekrar oyna ve kaydet.",
      "Biarkan warna bergerak bebas. Ulangi dan simpan.",
      "不設目標，任由水色流淌。可回放、儲存。",
      "Пусть цвет свободно путешествует. Повторите и сохраните.",
      "Lascia che il colore viaggi liberamente. Riproduci e salva.",
    ],
    guide: [
      '用水滴画湿路，再选颜色点一下。把水色引到小圆点。',
      'Draw wet paths with the drop. Tap a color, then the paper. Reach the dots.',
      '水滴で道を描き、色を選んで紙に置きます。丸まで運ぼう。',
      '물방울로 길을 그리고 색을 찍어요. 작은 점에 닿게 해요.',
      'Tracez à l’eau, puis posez une couleur. Atteignez les points.',
      'Mit Tropfen nasse Wege malen. Farbe wählen und aufs Papier tippen. Triff die Punkte.',
      'Traza caminos de agua y aplica un color. Llega a los puntos.',
      'Trace caminhos de água e pingue tinta. Alcance os pontos.',
      "Vẽ đường ướt với giọt nước. Nhấn vào màu, rồi giấy. Đến với chấm.",
      "Damla ile ıslak yolları çiz. Bir rengi, sonra kağıdı vur. Noktalara ulaş.",
      "Gambar jalur basah dengan drop. Tekan warna, kemudian kertas. Mencapai titik-titik.",
      "用水滴畫溼路，再選顏色點一下。把水色引到小圓點。",
      "Нарисуйте мокрые пути с каплей. Нажмите цвет, а затем бумагу. Дойти до точек.",
      "Disegnare percorsi bagnati con la goccia. Tocca un colore, quindi la carta. Raggiungere i punti.",
    ],
    extra: [
      '纸巾能提前吸干水路，不能擦掉已染上的颜色。护住月牙白，湿路会慢慢变干。',
      'Blot a wet path before ink reaches it. Dry color stays. Keep the moon white as the paper dries.',
      '紙で先に水を吸って道を切ろう。色は消えません。乾くまで月を白く保とう。',
      '휴지로 잉크가 닿기 전에 물길을 막아요. 색은 지워지지 않아요. 달은 하얗게 지켜요.',
      'Épongez avant le passage de la couleur. La couleur reste. Gardez la lune blanche.',
      'Tupfe Wasser ab, bevor Farbe kommt. Farbe bleibt. Halte den Mond weiß.',
      'Seca el agua antes de que llegue la tinta. El color queda. Conserva la luna blanca.',
      'Seque o caminho antes de chegar a tinta. A cor fica. Preserve a lua branca.',
      "Đánh bay một con đường ướt trước khi mực đến. Màu khô vẫn còn. Giữ mặt trăng trắng trong khi giấy khô.",
      "Mürekkep ulaşmadan önce ıslak bir yolu sil. Renk kuruyor. Kağıt kurudukça ay beyaz kalsın.",
      "Buang jalur basah sebelum tinta mencapainya. Warna kering tetap. Jaga bulan putih sebagai kertas kering.",
      "紙巾能提前吸乾水路，不能擦掉已染上的顏色。護住月牙白，溼路會慢慢變幹。",
      "Зачистить мокрый путь, прежде чем чернила достигнут его. Сухой цвет остается. Держите луну белой, пока бумага высыхает.",
      "Svuota un percorso bagnato prima che l'inchiostro lo raggiunga. Colore asciutto rimane. Mantieni la luna bianca mentre la carta si asciuga.",
    ],
    rules: [
      '点暂停，先画好再继续。再次点水滴切换笔宽。完成时等水干，圆点全染且月牙留白得三星。',
      'Pause to prepare paths. Retap the drop to change width. Finish dries the page. Color all dots and spare the moon for three stars.',
      '一時停止で下準備。水滴を再タップで太さ変更。完成で乾燥。丸を全て染め、月を白く保つと星三つ。',
      '멈추고 준비해요. 물방울을 다시 눌러 굵기 변경. 완성하면 말라요. 모든 점에 색을 입히고 달은 비워 별 셋!',
      'Pause pour préparer. Retouchez la goutte pour la largeur. La fin sèche tout. Tous les points et lune intacte donnent trois étoiles.',
      'Pause zum Vorbereiten. Tropfen erneut für Breite. Fertig trocknet. Alle Punkte bunt, Mond weiß für drei Sterne.',
      'Pausa para preparar. Repite la gota para cambiar ancho. Finalizar seca. Todos los puntos y luna blanca dan tres estrellas.',
      'Pause para preparar. Toque de novo na gota para espessura. Concluir seca tudo. Todos os pontos e lua branca dão três estrelas.',
      "Dừng lại để chuẩn bị đường đi. Nhấn lại để thay đổi độ rộng. Kết thúc khô trang. Màu tất cả các chấm và để mặt trăng cho ba ngôi sao.",
      "Yolları hazırlamak için dur. Genişliği değiştirmek için drop'u tekrar tıklayın. Sonuç sayfayı kurutur. Tüm noktaları boya ve ay'ı üç yıldız için bırak.",
      "Berhenti untuk mempersiapkan jalur. Tekan kembali drop untuk mengubah lebar. Akhir kering halaman. Warna semua titik dan menyimpan bulan untuk tiga bintang.",
      "點暫停，先畫好再繼續。再次點水滴切換筆寬。完成時等水乾，圓點全染且月牙留白得三星。",
      "Приостановка для подготовки путей. Повторно нажмите каплю, чтобы изменить ширину. Финиш сушит страницу. Цвет все точки и сохранить луну для трех звезд.",
      "Pausa per preparare i percorsi. Toccare nuovamente la goccia per modificare la larghezza. Finitura asciuga la pagina. Colora tutti i puntini e risparmia la luna per tre stelle.",
    ],
    moon: [
      '月牙沾色了。撤销后用纸巾断开水路。',
      'Tinted moon. Undo and blot a gap.',
      '月が染まりました。戻して道を切ろう。',
      '달에 물들었어요. 되돌리고 길을 끊어요.',
      'Lune teintée. Annulez puis épongez.',
      'Mond gefärbt. Zurück und abtupfen.',
      'Luna manchada. Deshaz y seca.',
      'Lua tingida. Desfaça e seque.',
      "Mặt trăng màu. Hủy và xóa khoảng trống.",
      "Renkli ay. Geri al ve boşluğu doldur.",
      "Bulan berwarna. Undo dan blot celah.",
      "月牙沾色了。復原後用紙巾斷開水路。",
      "Затененная луна. Отменить и заполнить пробел.",
      "Luna colorata. Annulla e cancella un vuoto.",
    ],
    miss: [
      '还有圆点没染到，试试补水接通。',
      'Some dots are dry. Link them with water.',
      '丸に届かない所に水を足そう。',
      '물길을 더해 점을 이어요.',
      'Reliez les points secs avec de l’eau.',
      'Trockene Punkte mit Wasser verbinden.',
      'Conecta con agua los puntos sin color.',
      'Una os pontos sem cor com água.',
      "Một số chấm khô. Kết nối chúng với nước.",
      "Bazı noktalar kuru. Suyla birleştir.",
      "Beberapa titik kering. Hidupkan mereka dengan air.",
      "還有圓點沒染到，試試補水接通。",
      "Некоторые точки сухие. Связать их с водой.",
      "Alcuni punti sono asciutti. Collegarli con acqua.",
    ],
    wet: ['清水', 'Water', '水', '물', 'Eau', 'Wasser', 'Agua', 'Água', "Nước", "Su", "Air", "清水", "Вода", "Acqua"],
    dry: ['吸干', 'Blot', '吸水', '흡수', 'Éponger', 'Tupfen', 'Secar', 'Secar', "Chấm", "Emme", "Bersihkan", "吸乾", "Блот", "Aspirapolvere"],
    full: [
      '此页已满，可保存后另起一页。',
      'Page full. Keep it and start a new page.',
      '満杯です。保存して新しい紙へ。',
      '페이지가 찼어요. 저장하고 새 종이를 써요.',
      'Feuille pleine. Gardez et recommencez.',
      'Blatt voll. Sichern und neu starten.',
      'Página llena. Guarda y reinicia.',
      'Folha cheia. Salve e reinicie.',
      "Tất cả trang. Giữ nó và bắt đầu một trang mới.",
      "Sayfa doldu. Onu tut ve yeni bir sayfa aç.",
      "Halaman penuh. Simpan dan mulai halaman baru.",
      "此頁已滿，可儲存後另起一頁。",
      "Полная страница. Сохраните его и начните новую страницу.",
      "Pagina piena. Mantenetelo e iniziate una nuova pagina.",
    ],
    ink: ['墨', 'Ink', '色', '색', 'Encre', 'Tinte', 'Tinta', 'Tinta', "Mực", "Mürekkep", "Tinta", "墨", "Чернила", "Inchiostro"],
    budget: [
      '少用几滴才能拿三星。先把湿路连起来，颜色会顺水走。',
      'For three stars stay within the ink limit. Connect wet paths to spread color.',
      '星三つには滴の上限あり。水の道をつなごう。',
      '별 셋은 잉크 한도 내에서. 물길을 연결해요.',
      'Trois étoiles dans la limite d’encre. Reliez les chemins mouillés.',
      'Für drei Sterne Tintenlimit einhalten. Verbinde nasse Wege.',
      'Para tres estrellas respeta el límite de gotas. Une caminos húmedos.',
      'Para três estrelas respeite o limite de tinta. Ligue caminhos úmidos.',
      "Vì ba ngôi sao ở trong giới hạn mực. Kết nối đường ướt để lan màu.",
      "Üç yıldız için mürekkep sınırı içinde kal. Renk yaymak için ıslak yolları birleştir.",
      "Untuk tiga bintang tetap dalam batas tinta. Hubungan jalur basah untuk menyebarkan warna.",
      "少用幾滴才能拿三星。先把溼路連起來，顏色會順水走。",
      "Для трех звезд остаются в пределах чернил ограничения. Подключите влажные пути, чтобы распространить цвет.",
      "Per tre stelle rimanere entro il limite di inchiostro. Collegare percorsi bagnati per diffondere il colore.",
    ],
    flow: [
      '已暂停扩散。点继续让水色流动。',
      'Diffusion paused. Tap Resume to let ink spread.',
      '停止中。続けるで色を流す。',
      '멈춤. 계속을 눌러 색을 흘려요.',
      'En pause. Reprenez pour laisser diffuser.',
      'Pausiert. Weiter lässt Farbe fließen.',
      'En pausa. Reanuda para dejar fluir la tinta.',
      'Em pausa. Continue para soltar a tinta.',
      "Truyền hình tạm dừng. Nhấn Tự tiếp tục để mực lan rộng.",
      "Yayın durduruldu. Mürekkebin yayılmasını sağlamak için \"Davamı\"'na dokun.",
      "Difusi dihentikan. Tap Resume untuk membiarkan tinta menyebar.",
      "已暫停擴散。點繼續讓水色流動。",
      "Трансляция приостановлена. Нажмите кнопку Возобновить, чтобы позволить распространение чернил.",
      "Diffusione in pausa. Tocca Riprendi per lasciare che l'inchiostro si diffonda.",
    ],
    mode2: ['双雨', 'Duo', '双雨', '두 비', 'Duo', 'Duo', 'Dúo', 'Dupla', "Hai", "İkili", "Dua", "雙雨", "Дуэт", "Doppia pioggia"],
    rain: ['落一阵雨', 'Release rain', '雨を降らす', '비 내리기', 'Pluie', 'Regen', 'Lluvia', 'Chuva', "Đưa mưa xuống", "Yağmur yağdır", "Lepaskan hujan", "落一陣雨", "Выпуск дождя", "Rilasciare la pioggia"],
    two: [
      '把两滴雨引向各自同色的圈。先画湿路，再落第一滴，补水或吸干后落第二滴。',
      'Guide each drop to its own rings. Wet the paper, release drop one, adjust water and release the second.',
      '同じ色の輪へ二滴を導く。水を塗り一滴目、吸水や加水をして二滴目。',
      '방울을 같은 색 고리로 보내요. 물길을 그려 첫 비를 내리고 물을 더하거나 닦고 두 번째 비를 내려요.',
      'Menez les gouttes aux cercles assortis. Mouillez, lancez la première, ajustez l’eau puis lancez la seconde.',
      'Tropfen zu passenden Ringen führen. Anfeuchten, ersten Tropfen lösen, Wasser anpassen und zweiten lösen.',
      'Lleva cada gota a sus aros. Humedece, suelta la primera, ajusta el agua y suelta la segunda.',
      'Leve cada gota aos aros da mesma cor. Molhe, solte a primeira, ajuste a água e solte a segunda.',
      "Đưa từng giọt nước đến vòng tròn của nó. Đắp giấy lên, thả giọt đầu tiên, điều chỉnh nước và thả giọt thứ hai.",
      "Her damlayı kendi halkalarına yönlendir. Kağıdı ıslat, bir damla bırak, suyu düzelt ve ikinci damlayı bırak.",
      "Panduan setiap tetes ke cincin sendiri. Basuh kertas, lepaskan satu tetes, atur air dan lepaskan yang kedua.",
      "把兩滴雨引向各自同色的圈。先畫溼路，再落第一滴，補水或吸乾後落第二滴。",
      "Руководство каждой капли к своим кольцам. Влажная бумага, освободить каплю один, регулировать воду и освободить второй.",
      "Guida ogni goccia ai propri anelli. Bagnare la carta, rilasciare una goccia, regolare l'acqua e rilasciare la seconda.",
    ],
    cut: [
      '湿桥穿过月牙。用纸巾吸干月牙两侧，避免第二场雨串色。',
      'A wet bridge crosses the moon. Blot both sides before the second shower.',
      '月の水路に注意。二滴目の前に月の両側の水を吸おう。',
      '달 위에 물길이 있어요. 두 번째 비 전에 양쪽을 닦아요.',
      'Un pont humide traverse la lune. Épongez des deux côtés avant la seconde pluie.',
      'Nasse Brücke über den Mond. Vor dem zweiten Regen beidseits abtupfen.',
      'Un puente húmedo cruza la luna. Seca ambos lados antes de la segunda lluvia.',
      'Uma ponte molhada atravessa a lua. Seque os dois lados antes da segunda chuva.',
      "Một cây cầu ướt băng qua mặt trăng. Đắp lên cả hai bên trước khi tắm lần thứ hai.",
      "Ay'ı geçen bir köprü. İkinci duştan önce her iki tarafı da temizle.",
      "Jembatan basah menyeberangi bulan. Sedot kedua sisi sebelum mandi kedua.",
      "溼橋穿過月牙。用紙巾吸乾月牙兩側，避免第二場雨串色。",
      "Мокрый мост пересекает луну. Перед вторым душем вытереть обе стороны.",
      "Un ponte bagnato attraversa la luna. Tampona entrambi i lati prima della seconda doccia.",
    ],
    deep: ['折印', 'Fold print', '折り染め', '접기', 'Pliage', 'Faltdruck', 'Pliegue', 'Dobra', "In gấp", "Katla ve bas", "Lipat cetak", "折印", "Складная печать", "Piegare la stampa"],
    deepGuide: [
      '只在左半边画。连湿路，每组滴一滴同色墨，调折线使虚影对准右侧同色圆，再按压。',
      'Paint left only. Connect wet paths, add one matching drop per group and line up dotted reflections before pressing.',
      '左だけに描く。水路をつないで各組一滴。折り目を動かし右の輪へ点線を合わせて押す。',
      '왼쪽만 그려요. 물길마다 같은 색 한 방울. 접는 선으로 점선을 오른쪽 고리에 맞춰 눌러요.',
      'Peignez à gauche, une goutte assortie par groupe. Alignez le reflet pointillé sur les cercles à droite puis pressez.',
      'Nur links malen, je Gruppe ein passender Tropfen. Die gestrichelte Spiegelung rechts ausrichten und drücken.',
      'Pinta a la izquierda, una gota del mismo color por grupo. Alinea el reflejo punteado y presiona.',
      'Pinte à esquerda, uma gota da cor por grupo. Alinhe o reflexo pontilhado e pressione.',
      "Chỉ sơn bên trái. Kết nối đường ướt, thêm một giọt tương ứng mỗi nhóm và sắp xếp các phản xạ chấm trước khi nhấn.",
      "Boya sadece sol. Sıcak yolları bağlayın, grup başına bir eşleşen damla ekleyin ve basmadan önce noktalı yansımaları sıralayın.",
      "Hanya cat yang tersisa. Hubungan jalur basah, tambahkan satu tetes yang cocok per kelompok dan garis refleksi titik sebelum menekan.",
      "只在左半邊畫。連溼路，每組滴一滴同色墨，調折線使虛影對準右側同色圓，再按壓。",
      "Краска осталась только. Соедините мокрые пути, добавьте одну соответствующую каплю в группу и выстроить пунктирные отражения перед нажатием.",
      "Vernice lasciata solo. Collega i percorsi bagnati, aggiungi una goccia corrispondente per gruppo e allinea i riflessi tratteggiati prima di premere.",
    ],
    deepRules: [
      '按压让墨扩散并印到右边。已印的墨会干。两组折线不同时分开上墨、分次印。',
      'Press to spread and print. Printed ink dries. For different folds, ink and print the groups separately.',
      '押すと広がり右に写ります。写した所は乾くので、違う折り目は別々に染めて押します。',
      '누르면 퍼져 찍히고 말라요. 접는 선이 다르면 따로 물들여 찍어요.',
      'Presser diffuse, imprime et sèche. Séparez les couleurs si les plis diffèrent.',
      'Druck verteilt, spiegelt und trocknet. Verschiedene Falten getrennt färben und drucken.',
      'Presiona para extender, copiar y secar. Para pliegues distintos, entinta e imprime por separado.',
      'Pressione para espalhar, copiar e secar. Em dobras diferentes, pinte e imprima separado.',
      "Nhấn để mở và in. Mực in khô rồi. Đối với các gấp khác nhau, mực và in các nhóm riêng biệt.",
      "Yaymak ve basmak için bas. Basım mürekkebi kurur. Farklı katlamalar için, mürekkep ve grupları ayrı ayrı bas.",
      "Tekan untuk menyebar dan mencetak. Tinta cetak kering. Untuk lipatan yang berbeda, tinta dan cetak kelompok secara terpisah.",
      "按壓讓墨擴散並印到右邊。已印的墨會幹。兩組折線不同時分開上墨、分次印。",
      "Нажмите, чтобы распространить и печатать. Печатные чернила высыхают. Для различных складок, чернила и печать групп отдельно.",
      "Premere per diffondere e stampare. L'inchiostro stampato si asciuga. Per diverse pieghe, inchiostra e stampa i gruppi separatamente.",
    ],
    paperLock: [
      '右边只接收湿墨。左侧补水、检查颜色或更换折线。',
      'Only wet ink prints. Rewet the left, check color or move the fold.',
      '濡れた色だけ写る。左を濡らし、色や折り目を確認。',
      '젖은 색만 찍혀요. 왼쪽 물과 색, 접는 선을 확인해요.',
      'Encre humide seulement. Mouillez à gauche, vérifiez la couleur ou le pli.',
      'Nur nasse Farbe druckt. Links befeuchten, Farbe und Falte prüfen.',
      'Solo tinta húmeda. Moja a la izquierda, revisa color y pliegue.',
      'Só tinta úmida. Molhe à esquerda, confira cor e dobra.',
      "Chỉ có dấu mực ướt. Đổ nước vào bên trái, kiểm tra màu sắc hoặc di chuyển gấp.",
      "Sadece ıslak mürekkep izi. Sol tarafı tekrar ıslat, renk kontrol et ya da katlamayı hareket ettir.",
      "Hanya tinta basah. Rewet kiri, periksa warna atau pindahkan lipatan.",
      "右邊只接收溼墨。左側補水、檢查顏色或更換折線。",
      "Только печать мокрыми чернилами. Rewet левый, проверить цвет или переместить складку.",
      "Solo stampe a inchiostro bagnato. Ribagnare la sinistra, controllare il colore o spostare la piega.",
    ],
    press: ['按印', 'Press', '写す', '찍기', 'Presser', 'Druck', 'Imprimir', 'Imprimir', "Bấm", "Basın", "Tekan", "按印", "Пресса", "Stampa"],
    foldL: ['左折', 'Left', '左折り', '왼쪽', 'Gauche', 'Links', 'Izq.', 'Esq.', "Trái", "Sol", "Kiri", "左折", "Влево", "Sinistra"],
    foldC: ['中折', 'Center', '中央', '중앙', 'Centre', 'Mitte', 'Centro', 'Centro', "Trung tâm", "Merkezi", "Pusat", "中折", "Центр", "Centro"],
    foldR: ['右折', 'Right', '右折り', '오른쪽', 'Droite', 'Rechts', 'Der.', 'Dir.', "Phải", "Sağ", "Kanan", "右折", "Вправо", "Destra"],
    angle: [
      '点纸上方的折线标记切换斜角，再用下方按钮平移。虚影对齐同色圈再印。',
      'Tap the crease handle to tilt, then move it below. Match dotted reflections to the rings.',
      '上の印で傾け、下で位置調整。点線を同じ色の輪へ。',
      '위 손잡이로 기울이고 아래로 옮겨요. 점선을 같은 색 고리에 맞춰요.',
      'Inclinez en haut, déplacez en bas. Alignez les pointillés sur les anneaux.',
      'Oben schräg stellen, unten verschieben. Punkte auf Ringe ausrichten.',
      'Inclina arriba y desplaza abajo. Alinea el reflejo con los aros.',
      'Incline no topo e mova embaixo. Alinhe o reflexo com os aros.',
      "Nhấn vào nút điều khiển gấp để nghiêng, sau đó di chuyển nó xuống. Đặt điểm phản xạ chấm vào vòng tròn.",
      "Eğmek için katlama tuşuna dokun, sonra aşağıya kaydır. Noktalı yansımaları halkalara uydur.",
      "Tap handle lipatan untuk miring, lalu pindahkan ke bawah. Match refleksi dotted ke cincin.",
      "點紙上方的折線標記切換斜角，再用下方按鈕平移。虛影對齊同色圈再印。",
      "Нажмите на ручку складки, чтобы наклонить, а затем переместите ее ниже. Матч пунктирные отражения на кольца.",
      "Toccare la maniglia della piega per inclinare, quindi spostarla verso il basso. Abbina i riflessi punteggiati agli anelli.",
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
            (s.m === deep ? t('deep') : s.m === 2 ? t('mode2') : s.m ? t('branch') : t('menu')) +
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
  function writeLabel(id, value) {
    const node = $(id);
    if (node.textContent !== String(value)) node.textContent = value;
  }
  function refresh() {
    if (!S) return;
    if (document.title !== t('title')) document.title = t('title');
    writeLabel('pick',
      (mode === deep
        ? t('deep') + ' ' + (level + 1) + ' / ' + count
        : app.label?.() || (mode ? t('branch') : t('menu')) + ' ' + (level + 1) + ' / ' + count) + ' ▾');
    writeLabel('branch', t(app.branchKey?.() || (mode ? 'menu' : 'branch')) + (!mode && text.deep ? ' ＋' : ''));
    writeLabel('points', app.secondary?.() ?? stars(book.stars[pageKey()] || 0));
    writeLabel('session', F?.saveNote || (blocked ? t('temporary') : ''));
    writeLabel('tip', lastFlash && now() < until ? t(lastFlash) : app.tip());
    writeLabel('progress', (S.guided ? '? ' : '') + (app.status?.() || ''));
    $('undo').toggleAttribute('disabled', !history.length || !!app.noUndo?.());
    writeLabel('main', t(app.button?.() || 'done'));
    $('main').toggleAttribute('disabled', !!app.disabled?.());
    tools = app.tools?.() || [];
    const wrap = $('extras');
    if (wrap.children.length !== tools.length)
      wrap.replaceChildren(...tools.map((_, i) => button('', () => tools[i]?.[1]())));
    tools.forEach(([key, _, on, disabled], i) => {
      let b = wrap.children[i];
      const label = t(key);
      if (b.textContent !== label) b.textContent = label;
      b.classList.toggle('on', !!on);
      b.toggleAttribute('disabled', !!disabled);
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
    const w = 144,
      h = 103,
      size = w * h;
    function plan(i) {
      const motifs = [
        [
          [
            [46, 88],
            [62, 68],
            [83, 33],
            [99, 15],
          ],
          [
            [62, 68],
            [38, 57],
            [27, 37],
          ],
          [
            [68, 57],
            [51, 38],
            [48, 19],
          ],
          [
            [67, 61],
            [94, 67],
            [114, 57],
          ],
          [
            [81, 37],
            [103, 38],
            [115, 27],
          ],
        ],
        [
          [
            [26, 51],
            [53, 27],
            [81, 33],
            [108, 51],
            [134, 25],
            [124, 51],
            [134, 76],
            [108, 51],
            [77, 66],
            [52, 69],
            [26, 51],
          ],
          [
            [57, 28],
            [71, 14],
            [92, 20],
            [84, 34],
          ],
          [
            [51, 44],
            [58, 51],
            [51, 60],
          ],
        ],
        [
          [
            [38, 50],
            [36, 28],
            [56, 13],
            [85, 11],
            [108, 28],
            [109, 51],
            [88, 46],
            [71, 53],
            [55, 46],
            [38, 50],
          ],
          [
            [47, 48],
            [44, 71],
            [33, 85],
          ],
          [
            [61, 48],
            [71, 72],
            [56, 94],
          ],
          [
            [90, 48],
            [77, 73],
            [88, 89],
          ],
          [
            [103, 51],
            [114, 68],
            [108, 85],
          ],
        ],
        [
          [
            [29, 14],
            [55, 30],
            [72, 78],
            [91, 29],
            [119, 15],
          ],
          [
            [72, 78],
            [99, 69],
            [120, 50],
            [102, 37],
          ],
          [
            [72, 78],
            [41, 69],
            [29, 49],
            [41, 34],
          ],
          [
            [72, 77],
            [72, 96],
          ],
        ],
        [
          [
            [26, 84],
            [53, 67],
            [106, 27],
          ],
          [
            [52, 68],
            [32, 47],
            [53, 43],
            [64, 58],
          ],
          [
            [68, 55],
            [49, 34],
            [68, 28],
            [81, 47],
          ],
          [
            [58, 66],
            [75, 85],
            [91, 74],
            [80, 52],
          ],
          [
            [82, 48],
            [101, 66],
            [120, 53],
            [101, 30],
          ],
        ],
      ][i % 5];
      const group = Math.floor(i / 5);
      if (i % 5 === 0) {
        motifs.splice(
          0,
          motifs.length,
          [
            [31, 91],
            [48, 77],
            [67, 60],
            [90, 39],
            [111, 17],
          ],
          [
            [48, 77],
            [42, 61],
            [43, 38],
          ],
          [
            [59, 67],
            [57, 44],
            [72, 23],
          ],
          [
            [72, 56],
            [77, 31],
            [96, 18],
          ],
          [
            [53, 72],
            [78, 69],
            [99, 60],
          ],
          [
            [66, 61],
            [91, 56],
            [114, 39],
          ],
          [
            [81, 47],
            [105, 36],
            [112, 20],
          ],
        );
      }
      if (i % 5 === 2) {
        motifs[1][0] = [55, 46];
        motifs[2][0] = [55, 46];
        motifs[3][0] = [88, 46];
        motifs[4][0] = [109, 51];
      }
      if (i % 5 === 3) {
        motifs[1][3] = [91, 29];
        motifs[2][3] = [55, 30];
      }
      const lines = motifs.map(row =>
        row.map(([x, y]) => [group % 2 ? w - x : x, group >= 2 ? round(y * 0.86 + 7) : y]),
      );
      const points = lines.flatMap((v, j) => [
        v.at(-1),
        ...(!j || group > 1 ? [v[Math.floor(v.length / 2)]] : []),
      ]);
      const moon = [
        [33, 16],
        [74, 49],
        [73, 31],
        [72, 37],
        [32, 21],
      ][i % 5];
      if (group % 2) moon[0] = w - moon[0];
      if (group >= 2) moon[1] = round(moon[1] * 0.86 + 7);
      const drops = [3, 3, 2, 2][group];
      return { lines, points, moon, drops };
    }
    function paper() {
      return {
        water: new Uint8Array(size),
        tone: range(4, () => new Float32Array(size)),
        texture: new Uint8Array(size),
        paint: new Float32Array(size),
        wet: false,
        phase: 0,
      };
    }
    function dab(a, x, y, r, f) {
      for (let j = max(0, y - r); j <= min(h - 1, y + r); j++)
        for (let i = max(0, x - r); i <= min(w - 1, x + r); i++) {
          const d = (x - i) ** 2 + (y - j) ** 2;
          if (d <= r * r) f(j * w + i, 1 - sqrt(d) / r);
        }
    }
    function stroke(a, [k, width, points]) {
      const f = (x, y) =>
        dab(a, x, y, k === 0 || k === 1 ? width : 3, (j, t) => {
          if (k === 0) {
            a.water[j] = max(a.water[j], 154 + 71 * t);
            a.texture[j] = max(a.texture[j], 40 + 195 * t);
          } else if (k === 1) a.water[j] = 0;
          else {
            a.texture[j] = max(a.texture[j], 194);
            a.water[j] = max(a.water[j], 168);
            a.tone[k - 2][j] += 2 + 3 * t;
            a.paint[j] += 2 + 3 * t;
          }
        });
      let prev = points[0];
      for (let item of points) {
        const [x, y] = item,
          [X, Y] = prev,
          n = max(1, abs(X - x), abs(Y - y));
        for (let j = 1; j <= n; j++) f(round(X + ((x - X) * j) / n), round(Y + ((y - Y) * j) / n));
        prev = item;
      }
      a.wet = true;
    }
    function advance(a, n) {
      let { water, tone, paint } = a;
      for (let step = 0; step < n && a.wet; step++) {
        let damp = false;
        // Alternate update direction and let wet capillaries carry pigment from the strongest neighbour.
        for (let i = 0; i < size; i++) {
          const j = a.phase % 2 ? size - 1 - i : i;
          if (!water[j]) continue;
          water[j]--;
          damp = true;
          if (water[j] < 8) continue;
          let k = j,
            v = paint[j];
          if (j % w && water[j - 1] >= 8 && paint[j - 1] > v) {
            k = j - 1;
            v = paint[k];
          }
          if (j % w < w - 1 && water[j + 1] >= 8 && paint[j + 1] > v) {
            k = j + 1;
            v = paint[k];
          }
          if (water[j - w] >= 8 && paint[j - w] > v) {
            k = j - w;
            v = paint[k];
          }
          if (water[j + w] >= 8 && paint[j + w] > v) {
            k = j + w;
            v = paint[k];
          }
          if (k !== j && v > 0.025) {
            const fraction = 0.23 + (0.31 * water[j]) / 226;
            for (let z = 0; z < 4; z++) tone[z][j] += fraction * (tone[z][k] * 0.985 - tone[z][j]);
            paint[j] += fraction * (v * 0.985 - paint[j]);
          }
        }
        a.phase++;
        a.wet = damp;
      }
    }
    function apply(a, op) {
      if (op[0] === -2) transfer(a, op[1], op[2] || 0);
      else if (op[0] === -1) advance(a, op[1]);
      else stroke(a, op);
    }
    function grade(a, p, drops = 0) {
      const ok = p.points.map(([x, y]) => {
        let b = 0;
        dab(a, x, y, 5, k => {
          if (a.paint[k] > 0.12) b++;
        });
        return b >= 12;
      });
      let moon = 0;
      dab(a, ...p.moon, 8, k => {
        if (a.paint[k] > 0.08) moon++;
      });
      const hits = ok.filter(Boolean).length,
        ratio = hits / ok.length;
      return {
        ok,
        moon,
        hits,
        score:
          ratio === 1 && moon < 4 && drops <= p.drops
            ? 3
            : ratio >= 0.8 && moon < 38 && drops <= p.drops + 1
              ? 2
              : ratio >= 0.63
                ? 1
                : 0,
      };
    }
    // Two timed showers. The second pulse can cross wet paths left by the first.
    function tides(i) {
      const shapes = [
        [
          [59, 63],
          [36, 76],
          [16, 51],
          [39, 50],
          [22, 19],
          [56, 33],
          [59, 63],
          [43, 88],
        ],
        [
          [64, 84],
          [49, 62],
          [20, 56],
          [16, 24],
          [47, 32],
          [55, 49],
          [49, 62],
          [35, 36],
        ],
        [
          [62, 74],
          [52, 44],
          [41, 18],
          [33, 31],
          [52, 44],
          [33, 61],
          [18, 46],
          [8, 66],
        ],
        [
          [54, 65],
          [42, 65],
          [15, 78],
          [29, 49],
          [43, 38],
          [48, 15],
          [29, 20],
        ],
        [
          [62, 22],
          [34, 19],
          [18, 42],
          [36, 63],
          [56, 36],
          [34, 19],
          [30, 69],
          [48, 89],
        ],
      ];
      const pair = shapes[i % 5];
      const lines = [0, 1].map(j =>
        pair.map(([x, y], k) => {
          const dx = round(x * 0.91 + 2 * sin(i * 0.44 + k)),
            dy = round(y + (i >= 10 ? 6 : 2) * cos(k * 2 + i));
          return [j ? 144 - dx : dx, i % 2 ? 102 - dy : dy];
        }),
      );
      if (Math.floor(i / 5) % 2) lines.reverse();
      const points = lines.flatMap(v => [v[2], v[4], v.at(-1)]),
        sources = lines.map(v => v[0]);
      const bridge = i < 5 ? null : [0, 3, [lines[0][4], [72, 51], lines[1][4]]];
      return {
        lines,
        points,
        sources,
        colors: i % 4 < 2 ? [0, 1] : [2, 3],
        moon: [72, 51],
        drops: 2,
        bridge,
      };
    }
    function dualGrade(a, d) {
      const moon = grade(a, d).moon;
      const ok = d.points.map(([x, y], j) => {
        let yes = 0;
        dab(a, x, y, 5, k => {
          if (a.paint[k] > 0.08 && a.tone[d.colors[Math.floor(j / 3)]][k] > a.paint[k] * 0.65) yes++;
        });
        return yes >= 12;
      });
      const hits = ok.filter(Boolean).length;
      return {
        ok,
        moon,
        hits,
        score: hits === 6 && moon < 4 ? 3 : hits >= 5 && moon < 24 ? 2 : hits >= 4 ? 1 : 0,
      };
    }
    // Printing takes a little time: ink wicks, then the damp fibres leave a
    // translucent impression on the other half. Blotted areas stay unprinted.
    function reflection(x, y, axis, tilt) {
      const m = tilt * 0.11,
        gap = axis + (y - 51) * m - x,
        step = (2 * gap) / (1 + m * m);
      return [round(x + step), round(y - m * step)];
    }
    function transfer(a, axis, tilt = 0) {
      advance(a, 83);
      for (let y = 0; y < h; y++)
        for (let x = 0; x < min(axis, 64); x++) {
          const [target, level] = reflection(x, y, axis, tilt),
            k = y * w + x,
            j = level * w + target;
          if (level < 0 || level >= h || target >= w || target <= x || a.paint[k] <= 0.01 || a.water[k] < 9)
            continue;
          const f = min(0.72, 0.32 + a.water[k] / 190);
          a.paint[j] += a.paint[k] * f;
          for (let n = 0; n < 4; n++) a.tone[n][j] += a.tone[n][k] * f;
          a.texture[j] = max(a.texture[j], a.texture[k]);
          a.water[j] = 0;
          a.water[k] = 0;
        }
    }
    function fold(i) {
      const r = random(17297 + i * 631193),
        n = k => Math.floor(r() * k);
      const forms = [
        [
          [53, 38],
          [41, 22],
          [18, 16],
          [23, 34],
          [42, 41],
        ],
        [
          [22, 39],
          [32, 26],
          [49, 32],
          [44, 15],
          [29, 19],
        ],
        [
          [47, 40],
          [48, 16],
          [31, 13],
          [27, 32],
          [16, 24],
        ],
        [
          [46, 40],
          [35, 33],
          [17, 35],
          [26, 17],
          [47, 18],
        ],
        [
          [19, 34],
          [33, 19],
          [48, 36],
          [53, 20],
          [44, 13],
        ],
      ];
      const lines = range(2, j =>
        forms[(i + 3 * j) % 5].map(([x, y]) => [x + n(5) - 2, (j ? 102 - y : y) + n(5) - 2]),
      );
      const colors = [i % 4, (i + 1 + n(3)) % 4],
        axis = i < 4 ? 72 : [68, 72, 76][n(3)];
      const axes = [axis, i < 7 ? axis : [68, 72, 76][([68, 72, 76].indexOf(axis) + 1 + n(2)) % 3]];
      const tilts = [0, 0];
      if (i >= 7 && i < 19) {
        for (let j = 0; j < 2; j++) {
          const candidate = (j + i) % 2 ? 1 : -1;
          const ok = slope =>
            lines[j].every(([x, y]) => {
              const [u, v] = reflection(x, y, axes[j], slope);
              return u > 79 && u < 139 && v > 5 && v < 98;
            });
          tilts[j] = ok(candidate) ? candidate : ok(-candidate) ? -candidate : 0;
        }
      }
      const points = lines.flatMap((line, j) => [
        line[2],
        line[4],
        ...[line[2], line[4]].map(([x, y]) => reflection(x, y, axes[j], tilts[j])),
      ]);
      return {
        lines,
        points,
        colors,
        axes,
        tilts,
        drops: 2,
        moon: [72, 51],
        prints: axes[0] === axes[1] && tilts[0] === tilts[1] ? 1 : 2,
      };
    }
    function printGrade(a, d, ops) {
      const cap = ops.filter(v => v[0] === -2).length,
        drips = ops.filter(v => v[0] >= 2).length;
      const ok = d.points.map(([x, y], j) => {
        let hit = 0;
        dab(a, x, y, 4, k => {
          if (a.paint[k] > 0.12 && a.tone[d.colors[Math.floor(j / 4)]][k] > 0.64 * a.paint[k]) hit++;
        });
        return hit >= 10;
      });
      const hits = ok.filter(Boolean).length;
      const moon = grade(a, d).moon;
      const score =
        hits === 8 && moon < 4 && cap <= d.prints && drips <= 2
          ? 3
          : hits >= 7 && moon < 12
            ? 2
            : hits >= 6
              ? 1
              : 0;
      return { hits, ok, score, moon, cap };
    }
    return {
      plan,
      w,
      h,
      size,
      paper,
      grade,
      apply,
      stroke,
      advance,
      tides,
      dualGrade,
      fold,
      printGrade,
      transfer,
      reflection,
    };
  })();
  const app = (() => {
    let D, A;
    const colors = [
      [46, 114, 152],
      [203, 86, 61],
      [89, 131, 70],
      [182, 131, 48],
    ];
    const art = document.createElement('canvas'),
      g = art.getContext('2d');
    art.width = M.w * 2;
    art.height = M.h * 2;
    const pix = g.createImageData(art.width, art.height);
    const atPaper = (x, y) => [
      clamp(round((x - 22) / 4), 0, M.w - 1),
      clamp(round((y - 18) / 4), 0, M.h - 1),
    ];
    function render(q, graphics = g, img = pix) {
      const data = img.data,
        r = random(575);
      const tone = q.tone,
        alpha = new Float32Array(M.size);
      for (let j = 0; j < M.size; j++) {
        const v = q.paint[j];
        if (v > 0.001)
          alpha[j] = clamp(22 + (155 - q.texture[j] * 0.31) * (1 - Math.exp(-v * 0.74)) + r() * 23, 0, 215);
      }
      for (let y = 0; y < M.h * 2; y++)
        for (let x = 0; x < M.w * 2; x++) {
          const k = (y * M.w * 2 + x) * 4,
            j = Math.floor(y / 2) * M.w + Math.floor(x / 2),
            v = q.paint[j];
          if (v > 0.001) {
            const jitter = 41 * (r() - 0.5);
            for (let n = 0; n < 3; n++)
              data[k + n] = colors.reduce((a, c, z) => a + c[n] * q.tone[z][j], 0) / v + jitter;
            data[k + 3] = alpha[j] + 22 * (r() - 0.5);
          } else {
            data[k] = 79;
            data[k + 1] = 154;
            data[k + 2] = 192;
            data[k + 3] = q.water[j] * 0.36;
          }
        }
      // Feather the pigment edge without changing the water simulation.
      const stride = M.w * 2 * 4;
      for (let j = stride + 4; j < data.length - stride - 4; j += 4) {
        let amount = data[j + 3];
        if (amount > 0)
          data[j + 3] =
            (amount * 2 + data[j + stride + 3] + data[j - stride + 3] + data[j - 1] + data[j + 7]) / 6;
      }
      graphics.putImageData(img, 0, 0);
    }
    function inkDrop(x, y, z, k) {
      at(
        x,
        y,
        () => {
          path('M0 -26C-4 -5 -32 3 -14 20Q0 31 14 20C31 3 7 -6 0 -26Z', k, ink, 2.5);
          line('M-8 2q-9 9 0 15', white, 3.1);
        },
        0,
        z,
      );
    }
    function moon(x, y, z = 1) {
      at(
        x,
        y,
        () => {
          path('M8 -25Q-4 -9 1 2Q8 15 24 11A26 26 0 1 1 8 -25Z', '#fff9e8', '#d8ad69', 2);
          shine(13, -7, 0.79, gold);
        },
        0.09,
        z,
      );
    }
    const drops = () => S.ops.filter(op => op[0] >= 2).length;
    function draw() {
      box(12, 8, 596, 431, 13, '#fffcf0', '#baa98b', 1.8);
      if (mode !== 1 && !U.replay && !U.finished) {
        for (let line of D.lines)
          dotDash(
            line.map(([x, y]) => [22 + x * 4, 18 + y * 4]),
            '#d7b98b',
            1.8,
          );
        moon(22 + D.moon[0] * 4, 18 + D.moon[1] * 4);
      }
      render(A);
      C.save();
      C.imageSmoothingQuality = 'high';
      C.drawImage(art, 22, 18, 576, 412);
      C.restore();
      if (mode !== 1 && !U.replay && U.finished) moon(22 + D.moon[0] * 4, 18 + D.moon[1] * 4);
      if (mode === 3 && !U.replay && !U.finished) {
        line('M277 29V417', '#977c6655', 1.8, [2, 7]);
        const center = 22 + 4 * S.axis;
        line(
          chain([
            [center - S.tilt * 22, 18],
            [center + S.tilt * 22, 428],
          ]),
          green,
          2.4,
          [6, 6],
        );
        choice(
          center - S.tilt * 22,
          48,
          !!S.tilt,
          () => label(0, 0, ['／', '│', '＼'][S.tilt + 1], 25, green),
          58,
          46,
        );
        for (let [j, v] of D.lines.entries()) {
          const px = v.map(([x, y]) => {
            const [u, b] = M.reflection(x, y, S.axis, S.tilt);
            return [22 + 4 * u, 18 + 4 * b];
          });
          line(chain(px), tint(j) + '', 2, [4, 7]);
          badge(39, j ? 394 : 54, j + 1, tint(j));
        }
        arrow(center, 400, 0, 0.81, green);
      }
      if (U.fold) {
        const p = U.fold / 720,
          a = 22 + 4 * (S.axis || 72),
          z = sin(pi * p);
        path(
          'M' +
            a +
            ' 19H' +
            (a + (p < 0.5 ? -1 : 1) * z * 239) +
            'L' +
            (a + (p < 0.5 ? -1 : 1) * z * 239) +
            ' 428H' +
            a +
            'Z',
          '#fff5dbdd',
          '#ae996d',
          1.8,
        );
      }
      const score = mode === 3 ? M.printGrade(A, D, S.ops) : mode === 2 ? M.dualGrade(A, D) : M.grade(A, D);
      if (mode !== 1 && !U.replay && !U.finished)
        D.points.forEach(([x, y], j) => {
          if (score.ok[j]) mark(22 + x * 4, 18 + y * 4, true, 8);
          else
            circle(
              22 + x * 4,
              18 + y * 4,
              10,
              '#fff9e0',
              mode === 3 ? tint(Math.floor(j / 4)) : mode === 2 ? tint(Math.floor(j / 3)) : '#c57649',
              3.2,
            );
        });
      if (U.brush) {
        const [x, y] = U.brush;
        circle(22 + x * 4, 18 + y * 4, S.width * 4, null, ink, 1.5);
      }
      if (mode === 2) {
        D.sources.forEach(([x, y], j) => {
          if (!U.finished) {
            inkDrop(22 + x * 4, 18 + y * 4, 0.83, tint(j));
            badge(40 + x * 4, 8 + y * 4, j + 1, tint(j));
          }
          choice(
            345 + j * 159,
            489,
            S.stage === j,
            () => {
              inkDrop(-29, 0, 1, tint(j));
              label(21, 1, j + 1, 25);
              if (S.stage > j) mark(51, -18);
            },
            142,
            84,
          );
        });
      }
      for (let i = 0; i < (mode === 2 ? 2 : 6); i++)
        choice(
          68 + i * 97,
          488,
          i === S.tool,
          () => {
            if (!i) {
              inkDrop(0, -7, 0.82, '#a9ced6');
              dot(0, 26, S.width * 1.24, blue);
            } else if (i === 1) {
              path('M-30 -17l44 -9L31 17L-10 26Z', '#fcf8ed', ink);
              line('M-25 -11L2 8L23 -6', '#baa27d', 2);
              fitText(0, 28, t('dry'), 15, 80);
            } else inkDrop(0, 0, 1.12, 'rgb(' + colors[i - 2] + ')');
          },
          87,
          84,
        );
    }
    function rebuild() {
      A = M.paper();
      for (let op of S.ops) M.apply(A, op);
    }
    function down(x, y) {
      if (mode === 3 && y < 87 && abs(x - (22 + 4 * S.axis - S.tilt * 22)) < 43) {
        mutate(() => {
          S.tilt = S.tilt === 1 ? -1 : S.tilt + 1;
          U.finished = false;
        });
        flash('angle');
        return;
      }
      if (mode === 2 && S.stage === 2) return;
      if (mode === 2 && y > 443 && x > 225) {
        flash('two');
        return;
      }
      if (y > 443) {
        const n = clamp(round((x - 68) / 97), 0, 5);
        if (n === 0 && S.tool === 0) S.width = S.width === 7 ? 3 : S.width + 2;
        S.tool = n;
        return;
      }
      if (mode === 3 && atPaper(x, y)[0] >= 64) {
        flash('paperLock');
        return;
      }
      if (S.ops.length >= 160) {
        flash('full');
        return;
      }
      U.finished = false;
      remember();
      let p = atPaper(x, y),
        op = [S.tool, S.width, [p]];
      M.stroke(A, op);
      S.ops.push(op);
      U.brush = p;
    }
    function move(x, y) {
      if (!U.brush || S.tool >= 2) return;
      if (mode === 3 && atPaper(x, y)[0] >= 64) return;
      let p = atPaper(x, y),
        old = U.brush,
        op = S.ops.at(-1);
      if ((old[0] === p[0] && old[1] === p[1]) || op[2].length >= 240) return;
      M.stroke(A, [S.tool, S.width, [old, p]]);
      op[2].push(p);
      U.brush = p;
    }
    function advance(n) {
      if (!A.wet) return;
      M.advance(A, n);
      let op = S.ops.at(-1);
      if (op?.[0] === -1) op[1] += n;
      else S.ops.push([-1, n]);
    }
    function step(dt) {
      if (U.fold) {
        U.fold += dt;
        if (U.fold < 720) return true;
        U.fold = 0;
        refresh();
        return false;
      }
      if (U.replay) {
        U.tick = (U.tick || 0) + dt;
        if (U.tick > 87) {
          U.tick = 0;
          const op = S.ops[U.cursor];
          if (op) {
            if (op[0] === -1) {
              const n = min(9, op[1] - (U.sub || 0));
              M.advance(A, n);
              U.sub = (U.sub || 0) + n;
              if (U.sub >= op[1]) {
                U.cursor++;
                U.sub = 0;
              }
            } else {
              M.apply(A, op);
              U.cursor++;
            }
          } else {
            U.replay = false;
            rebuild();
            refresh();
          }
        }
        return true;
      }
      if (mode === 2) {
        if (!S.remain) return false;
        U.tick = (U.tick || 0) + dt;
        if (U.tick > 39) {
          U.tick = 0;
          const n = min(S.remain, S.stage === 1 ? 1 : 8);
          advance(n);
          S.remain -= n;
          if (!S.remain) {
            commit();
            if (S.stage === 2) checkDual();
            return false;
          }
          refresh();
        }
        return true;
      }
      if (!A.wet || S.paused || active !== null) return false;
      U.tick = (U.tick || 0) + dt;
      if (U.tick > 58) {
        U.tick = 0;
        advance(2);
        if (!A.wet) commit();
        else refresh();
      }
      return true;
    }
    function tint(j) {
      return 'rgb(' + colors[D.colors[j]] + ')';
    }
    function dual() {
      panel(t('mode2'), dual);
      sheet.append(element('p', t('two')), element('p', t('cut')), grid(2));
    }
    function checkDual() {
      const q = M.dualGrade(A, D);
      U.finished = q.score === 3;
      summary(
        q.score,
        q.score === 3 ? '' : q.moon > 3 ? 'cut' : 'two',
        q.score
          ? {}
          : {
              action: 'undo',
              next: () => {
                close();
                undo();
              },
            },
      );
      commit();
    }
    function press() {
      if (S.ops.length >= 160) {
        flash('full');
        return;
      }
      if (!A.wet) {
        flash('paperLock');
        return;
      }
      mutate(() => {
        const op = [-2, S.axis || 72, S.tilt || 0];
        S.ops.push(op);
        M.apply(A, op);
        U.fold = 1;
        U.finished = false;
      });
    }
    function go() {
      if (U.replay) {
        U.replay = false;
        rebuild();
        return;
      }
      if (mode === 2) {
        if (S.stage === 2) {
          checkDual();
          return;
        }
        remember();
        const op = [2 + D.colors[S.stage], 3, [D.sources[S.stage]]];
        S.ops.push(op);
        M.apply(A, op);
        S.remain = S.stage ? 230 : 8;
        S.stage++;
        commit();
        return;
      }
      if (mode === 3) {
        const p = M.printGrade(A, D, S.ops);
        U.finished = p.score === 3;
        summary(p.score, p.score === 3 ? '' : p.moon > 3 ? 'moon' : p.hits < 8 ? 'paperLock' : 'deepRules');
        return;
      }
      remember();
      advance(230);
      const q = M.grade(A, D, drops());
      U.finished = mode || q.score === 3;
      commit();
      summary(
        mode ? 1 : q.score,
        mode ? '' : q.moon > 3 ? 'moon' : q.score === 3 ? '' : drops() > D.drops ? 'budget' : 'miss',
        {
          free: mode,
          more: () => {
            if (!q.score && !mode) sheet.append(button(t('save'), () => keep()));
          },
        },
      );
    }
    function replay() {
      A = M.paper();
      U.replay = true;
      U.cursor = 0;
      U.sub = 0;
      refresh();
      request();
    }
    return {
      modes: 3,
      label: () => (mode === 2 ? t('mode2') + ' ' + (level + 1) + '/20' : null),
      menu() {
        sheet.append(button(t('mode2'), dual));
      },
      help() {
        sheet.append(element('p', t('two')), element('p', t('cut')), element('p', t('angle')));
      },
      initial: (i, m) => {
        const bridge = m === 2 ? M.tides(i).bridge : null;
        return {
          ...base(i, m),
          stage: 0,
          remain: 0,
          axis: 72,
          tilt: 0,
          ops: bridge ? [bridge] : [],
          tool: 0,
          width: 5,
          paused: m === 3,
        };
      },
      valid: (s, i, m) =>
        validLevel(s, i, m) &&
        (m !== 2 || (index(s.stage, 3) && index(s.remain, 231))) &&
        index(s.tool, 6) &&
        [3, 5, 7].includes(s.width) &&
        Array.isArray(s.ops) &&
        s.ops.length <= 166 &&
        s.ops.every(([k, w, p]) =>
          k === -2
            ? [68, 72, 76].includes(w) && (p === undefined || index(p + 1, 3))
            : k === -1
              ? index(w, 501)
              : index(k, 6) &&
                [3, 5, 7].includes(w) &&
                p.length > 0 &&
                p.length <= 240 &&
                p.every(([x, y]) => index(x, M.w) && index(y, M.h)),
        ),
      restore() {
        S.axis ??= 72;
        S.tilt ??= 0;
        D = mode === 3 ? M.fold(level) : mode === 2 ? M.tides(level) : M.plan(level);
        rebuild();
        U.finished =
          mode === 3
            ? M.printGrade(A, D, S.ops).score === 3
            : mode === 2
              ? S.stage === 2 && !S.remain && M.dualGrade(A, D).score === 3
              : mode || (!A.wet && M.grade(A, D, drops()).score === 3);
      },
      draw,
      step,
      down,
      move,
      up() {
        U.brush = null;
      },
      busy: () => !!U.replay || !!S.remain || !!U.fold,
      disabled: () => !!S.remain || !!U.fold,
      go,
      button: () => (U.replay ? 'stop' : mode === 2 && S.stage < 2 ? 'rain' : 'done'),
      tools: () =>
        mode === 3
          ? [
              [
                S.axis === 68 ? 'foldL' : S.axis === 72 ? 'foldC' : 'foldR',
                () => {
                  U.finished = false;
                  S.axis = S.axis === 76 ? 68 : S.axis + 4;
                  commit();
                },
                false,
                app.busy(),
              ],
              ['press', press, false, app.busy()],
              ['replay', replay, false, app.busy() || !S.ops.length],
              ['save', () => keep(), false, app.busy() || !S.ops.length],
            ]
          : mode === 2
            ? [
                ['mode2', dual, false, !!S.remain],
                ['replay', replay, false, !!S.remain || U.replay || !S.ops.length],
                ['save', () => keep(), false, !!S.remain || U.replay || !S.ops.length],
              ]
            : [
                [
                  S.paused ? 'resume' : 'pause',
                  () => {
                    S.paused = !S.paused;
                    commit();
                  },
                  !S.paused,
                  U.replay,
                ],
                ['replay', replay, false, U.replay || !S.ops.length],
                ['save', () => keep(), false, U.replay || !S.ops.length],
                mode === 1 ? ['press', press, false, app.busy()] : ['mode2', dual],
              ],
      status: () =>
        mode === 3
          ? M.printGrade(A, D, S.ops).hits +
            '/8 · ' +
            S.ops.filter(op => op[0] === -2).length +
            '/' +
            D.prints
          : mode === 2
            ? M.dualGrade(A, D).hits + ' / 6'
            : mode
              ? String(S.ops.length)
              : M.grade(A, D).hits + '/' + D.points.length + ' · ' + t('ink') + ' ' + drops() + '/' + D.drops,
      tip: () =>
        t(
          mode === 3
            ? U.finished
              ? 'complete'
              : D.tilts.some(Boolean)
                ? 'angle'
                : !S.ops.length
                  ? 'deepGuide'
                  : 'deepRules'
            : mode === 2
              ? S.stage === 2 && !S.remain
                ? M.dualGrade(A, D).score === 3
                  ? 'complete'
                  : M.dualGrade(A, D).moon >= 4
                    ? 'cut'
                    : 'two'
                : D.bridge && S.stage
                  ? 'cut'
                  : 'two'
              : !S.ops.length
                ? 'guide'
                : !mode && drops() >= D.drops
                  ? 'budget'
                  : S.paused
                    ? 'flow'
                    : 'extra',
        ),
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
