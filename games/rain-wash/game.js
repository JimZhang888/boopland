/* Boopland · 最后一笔交给雨 */
(() => {
  'use strict';
  const slug = 'rain-wash',
    count = 20;
  const text = {
    wick: [
      "按住墨滴沿湿路拖出渐淡的色尾。遇干处停，仍只用一滴。",
      "Drag a drop along a wet line to leave a fading tail. Dry paper stops it. It uses one drop.",
      "湿った線に沿ってしずくを引くと、1滴で薄れる尾ができる。乾いた所で止まる。",
      "젖은 길을 따라 한 방울을 끌면 옅어지는 꼬리가 생겨요. 마른 곳에서 멈춰요.",
      "Étirez une goutte sur une ligne humide pour créer un dégradé. Le papier sec l’arrête.",
      "Ziehe einen Tropfen auf der nassen Spur zu einem Verlauf. Trockenes Papier stoppt ihn.",
      "Arrastra una gota por una línea húmeda para dejar un degradado. El papel seco la detiene.",
      "Arraste uma gota na linha molhada para criar um degradê. O papel seco a detém.",
      "Kéo một giọt theo đường ướt để tạo vệt nhạt dần. Giấy khô sẽ chặn lại.",
      "Bir damlayı ıslak çizgi boyunca sürükleyip solan bir iz bırak. Kuru kâğıt izi durdurur.",
      "Seret setetes tinta di garis basah untuk membuat jejak memudar. Kertas kering menghentikannya.",
      "按住墨滴沿濕路拖出漸淡的色尾。遇乾處停，仍只用一滴。",
      "Растяните каплю вдоль влажной линии. След бледнеет и останавливается на сухой бумаге.",
      "Trascina una goccia lungo la linea bagnata per lasciare una scia sfumata. Si ferma sulla carta asciutta.",
    ],
    recovered: [
      "已从最近一次有效操作恢复。",
      "Restored the last valid step.",
      "直前の有効な操作まで復元しました。",
      "마지막으로 저장된 정상 단계로 복원했어요.",
      "Dernière étape valide restaurée.",
      "Letzter gültiger Schritt wiederhergestellt.",
      "Se recuperó el último paso válido.",
      "Última etapa válida restaurada.",
      "Đã khôi phục bước hợp lệ gần nhất.",
      "Son geçerli adım geri yüklendi.",
      "Langkah terakhir yang valid dipulihkan.",
      "已從最近一次有效操作復原。",
      "Восстановлен последний верный шаг.",
      "Ripristinato l’ultimo passaggio valido.",
    ],
    damaged: [
      "本页存档损坏，已重新开始。",
      "This page could not be restored. It has restarted.",
      "このページを復元できないため、最初から始めます。",
      "이 페이지를 복원할 수 없어 처음부터 다시 시작했어요.",
      "Sauvegarde illisible. Cette page redémarre.",
      "Seite neu gestartet. Spielstand nicht lesbar.",
      "No se pudo recuperar la partida. Se reinició esta página.",
      "Não foi possível restaurar esta página. Ela foi reiniciada.",
      "Không thể khôi phục trang này. Đã bắt đầu lại.",
      "Kayıt okunamadı. Bu sayfa yeniden başlatıldı.",
      "Data halaman ini rusak. Halaman dimulai ulang.",
      "本頁存檔損壞，已重新開始。",
      "Сохранение повреждено. Эта страница начата заново.",
      "Salvataggio danneggiato. Pagina riavviata.",
    ],
    keys: [
      "方向键移动，按住 Shift 微调。按空格落墨，按住可画线。按 X 定起点，再按 X 连直线，Esc 收笔。1–6 选工具，P 暂停或压印，F 换轴，T 调倾斜。 回车确认，Z 撤销，Y 重做，Esc 取消。",
      "Move with the arrows, holding Shift for fine steps. Tap Space for a dot or hold to paint. Press X to start a line, X again to join points and Esc to stop. Use 1–6 for tools, P to pause or print, F to change axis and T to tilt. Enter confirms. Z undoes, Y redoes and Esc cancels.",
      "矢印キーで移動し、Shiftを押しながら微調整。スペースで点を打ち、長押しで描きます。Xで始点を置き、再びXで直線をつなぎ、Escで終了。1～6で道具、Pで一時停止か転写、Fで軸の変更、Tで傾きの調整。 Enterで決定、Zで戻す、Yでやり直す、Escで中止。",
      "방향키로 이동하고 Shift로 미세 조정해요. 스페이스를 짧게 눌러 점을 찍고 길게 눌러 그려요. X로 시작점을 잡고 다시 눌러 직선으로 이은 뒤 Esc로 마쳐요. 1–6은 도구, P는 일시 정지 또는 찍기, F는 축 변경, T는 기울기예요. Enter로 확인, Z로 실행 취소, Y로 다시 실행, Esc로 취소해요.",
      "Déplacez-vous avec les flèches, avec Maj pour plus de précision. Espace pose un point, maintenez pour peindre. X fixe le départ, puis relie les points. Échap termine le trait. Choisissez un outil avec 1 à 6, faites une pause ou imprimez avec P, changez d’axe avec F et inclinez avec T. Entrée valide, Z annule, Y rétablit et Échap interrompt le geste.",
      "Mit den Pfeiltasten bewegen, mit Umschalt fein justieren. Leertaste antippen für einen Punkt oder zum Malen halten. X setzt den Startpunkt und verbindet weitere Punkte. Esc beendet die Linie. Mit 1–6 Werkzeug wählen, mit P pausieren oder abdrucken, mit F die Achse wechseln und mit T neigen. Enter bestätigt, Z macht rückgängig, Y stellt wieder her, Esc bricht ab.",
      "Muévete con las flechas y ajusta con Mayús. Pulsa Espacio para un punto o mantenlo para pintar. X marca el inicio, las siguientes pulsaciones unen los puntos. Esc termina el trazo. Usa 1–6 para las herramientas, P para pausar o estampar, F para cambiar de eje y T para inclinar. Intro confirma, Z deshace, Y rehace y Esc cancela.",
      "Mova com as setas e segure Shift para ajustar. Toque em Espaço para marcar um ponto ou segure para pintar. X inicia a linha e liga os próximos pontos. Esc encerra o traço. Use 1–6 para as ferramentas, P para pausar ou estampar, F para trocar o eixo e T para inclinar. Enter confirma, Z desfaz, Y refaz e Esc cancela.",
      "Dùng phím mũi tên để di chuyển, giữ Shift để chỉnh từng chút. Nhấn phím cách để chấm mực, giữ để vẽ. X đặt điểm đầu, nhấn tiếp để nối các điểm bằng đoạn thẳng. Esc dừng nét. 1–6 chọn dụng cụ, P tạm dừng hoặc in, F đổi trục, T chỉnh độ nghiêng. Enter xác nhận, Z hoàn tác, Y làm lại, Esc hủy thao tác.",
      "Oklarla ilerle, ince ayar için Shift tuşunu basılı tut. Boşluk ile nokta koy, çizmek için basılı tut. X ile ilk noktayı koyup tekrar basarak düz çizgilerle birleştir. Esc ile bitir. 1–6 araç seçer, P duraklatır veya baskı yapar, F ekseni değiştirir, T eğimi ayarlar. Enter onaylar, Z geri alır, Y yineler, Esc iptal eder.",
      "Gerakkan dengan tombol panah dan tahan Shift untuk langkah kecil. Ketuk Spasi untuk membuat titik atau tahan untuk melukis. Tekan X untuk mulai, lalu tekan lagi untuk menghubungkan titik dengan garis lurus. Esc mengakhiri garis. Pilih alat dengan 1–6, jeda atau cetak dengan P, ganti sumbu dengan F dan atur kemiringan dengan T. Enter untuk konfirmasi, Z untuk urung, Y untuk ulangi, Esc untuk batal.",
      "方向鍵移動，按住 Shift 微調。按空白鍵落墨，按住可畫線。按 X 定起點，再按 X 連直線，Esc 收筆。1–6 選工具，P 暫停或壓印，F 換軸，T 調整傾斜。 Enter 確認，Z 復原，Y 重做，Esc 取消。",
      "Используйте стрелки для перемещения, а с Shift для точной настройки. Пробел ставит точку, удерживайте его для рисования. X задаёт начало и соединяет следующие точки прямыми. Esc завершает линию. Клавиши 1–6 выбирают инструмент, P ставит на паузу или делает оттиск, F меняет ось, T задаёт наклон. Enter подтверждает, Z отменяет, Y возвращает, Esc прерывает действие.",
      "Muoviti con le frecce e tieni premuto Maiusc per piccoli spostamenti. Tocca Spazio per un punto o tienilo premuto per dipingere. X fissa il primo punto e unisce i successivi con segmenti. Esc termina il tratto. Scegli lo strumento con 1–6, usa P per mettere in pausa o stampare, F per cambiare asse e T per inclinare. Invio conferma, Z annulla, Y ripristina ed Esc interrompe.",
    ],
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
      "Sapuan Terakhir Hujan",
      "最後一筆交給雨",
      "Последний штрих дождя",
      "L’ultimo tocco di pioggia",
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
      "Vẽ đường bằng nước sạch, chấm màu khi giấy còn ướt rồi thấm khô một đoạn để vầng trăng non vẫn trắng.",
      "Temiz suyla yol çiz, kâğıt ıslakken boya damlat. Hilal beyaz kalsın diye yolun bir kısmını kurut.",
      "Lukis jalur dengan air jernih. Teteskan warna selagi kertas basah, lalu serap sebagian air agar bulan sabit tetap putih.",
      "用清水畫路，趁紙還溼點下顏料，吸乾一段，給月牙留一片白。",
      "Наметьте путь чистой водой и капните краску, пока бумага влажная. Промокните часть линии, чтобы месяц остался белым.",
      "Traccia un percorso con acqua pulita. Aggiungi colore finché la carta è umida e tampona un tratto per lasciare bianca la falce di luna.",
    ],
    album: ['作品册', 'Gallery', '作品集', '작품집', 'Galerie', 'Galerie', 'Galería', 'Galeria', "Bộ sưu tập", "Albüm", "Galeri", "作品冊", "Альбом", "Album"],
    help: ['玩法', 'How to play', '遊び方', '게임 방법', 'Règles', 'Anleitung', 'Cómo jugar', 'Como jogar', "Cách chơi", "Nasıl oynanır", "Cara bermain", "玩法", "Как играть", "Come si gioca"],
    undo: ['撤销', 'Undo', '戻す', '되돌리기', 'Annuler', 'Zurück', 'Deshacer', 'Desfazer', "Hoàn tác", "Geri al", "Urung", "復原", "Отмена", "Annulla"],
    redo: ['重做', 'Redo', 'やり直す', '다시 실행', 'Rétablir', 'Wiederholen', 'Rehacer', 'Refazer', 'Làm lại', 'Yinele', 'Ulangi', '重做', 'Повторить', 'Ripeti'],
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
      "Sáng tạo tự do",
      "Serbest tasarım",
      "Kreasi bebas",
      "自由創作",
      "Свободное творчество",
      "Crea liberamente",
    ],
    next: ['下一关', 'Next', '次へ', '다음', 'Suite', 'Weiter', 'Siguiente', 'Avançar', "Tiếp", "İleri", "Lanjut", "下一關", "Далее", "Avanti"],
    done: ['完成', 'Finish', '完成', '완성', 'Finir', 'Fertig', 'Terminar', 'Concluir', "Hoàn tất", "Bitir", "Selesai", "完成", "Завершить", "Fine"],
    close: ['关闭', 'Close', '閉じる', '닫기', 'Fermer', 'Schließen', 'Cerrar', 'Fechar', "Đóng", "Kapat", "Tutup", "關閉", "Закрыть", "Chiudi"],
    back: ['继续调整', 'Edit', '手直し', '수정', 'Retoucher', 'Bearbeiten', 'Editar', 'Editar', "Chỉnh tiếp", "Düzenle", "Edit lagi", "繼續調整", "Доработать", "Modifica"],
    save: ['收藏', 'Keep', '保存', '저장', 'Garder', 'Sichern', 'Guardar', 'Salvar', "Lưu", "Kaydet", "Simpan", "收藏", "Сохранить", "Salva"],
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
      "Khi làm xong, chạm vào «Lưu» để thêm tác phẩm vào đây.",
      "Çalışmanı bitirince buraya eklemek için “Kaydet”e dokun.",
      "Setelah selesai, ketuk “Simpan” untuk menambahkan karyamu ke sini.",
      "完成作品後，點收藏就能留在這裡。",
      "Закончив работу, нажмите «Сохранить», чтобы добавить её в альбом.",
      "Quando hai finito, tocca «Salva» per aggiungere la tua creazione all’album.",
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
      "Xong rồi!",
      "Tamamlandı!",
      "Selesai!",
      "完成啦！",
      "Готово!",
      "Fatto!",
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
      "Tác phẩm chỉ được lưu trong lần chơi này. Hãy tải xuống để giữ lại.",
      "Çalışman yalnızca bu oturumda albümde kalır. Saklamak için indir.",
      "Karyamu hanya ada di galeri selama sesi ini. Unduh untuk menyimpan salinannya.",
      "已留在本次作品冊，下載可永久保留。",
      "Работа останется в альбоме до конца сеанса. Скачайте её, чтобы сохранить.",
      "La creazione resterà nell’album fino alla fine della sessione. Scaricala per conservarla.",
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
      "12 tác phẩm gần nhất",
      "Son 12 çalışma",
      "12 karya terakhir",
      "保留最近 12 件作品",
      "Последние 12 работ",
      "Le ultime 12 creazioni",
    ],
    style: ['换色', 'Colors', '色替え', '색상', 'Couleurs', 'Farben', 'Colores', 'Cores', "Đổi màu", "Renk değiştir", "Ganti warna", "換色", "Сменить цвет", "Cambia colore"],
    hint: ['提示', 'Hint', 'ヒント', '힌트', 'Indice', 'Tipp', 'Pista', 'Dica', "Gợi ý", "İpucu", "Tips", "提示", "Совет", "Aiuto"],
    view: ['欣赏', 'View', '見る', '보기', 'Voir', 'Ansehen', 'Ver', 'Ver', "Xem", "Görüntüle", "Lihat", "欣賞", "Посмотреть", "Guarda"],
    retry: ['重玩', 'Replay', 'もう一回', '다시 하기', 'Rejouer', 'Erneut', 'Repetir', 'Repetir', "Chơi lại", "Tekrar oyna", "Main lagi", "重玩", "Ещё раз", "Rigioca"],
    resume: ['继续', 'Resume', '続ける', '계속', 'Reprendre', 'Weiter', 'Continuar', 'Continuar', "Tiếp tục", "Devam et", "Lanjutkan", "繼續", "Продолжить", "Riprendi"],
    draft: ['未完草稿', 'Draft', '下書き', '초안', 'Brouillon', 'Entwurf', 'Borrador', 'Rascunho', "Bản nháp", "Taslak", "Draf", "未完草稿", "Черновик", "Bozza"],
    guided: [
      '使用提示的路线会标上「?」，最高两星。重来可独立挑战，已存的独立最佳会保留。',
      'A ? marks hints. These runs earn at most two stars. Restart to try unaided. Your best solo route is kept.',
      'ヒント使用は「?」印で星二つまで。やり直して自力で挑戦。自力のベストは残ります。',
      '힌트 사용 시 ? 표시와 별 두 개가 최대예요. 다시 시작해 혼자 도전하세요. 최고 기록은 유지돼요.',
      'Un ? signale les indices, avec deux étoiles au plus. Rejouez sans aide. Votre meilleur parcours reste enregistré.',
      'Mit Tipp erscheint ein ? und es gibt höchstens zwei Sterne. Starte für einen eigenen Versuch neu. Dein bester Weg bleibt.',
      'Con pistas aparece ? y ganas dos estrellas como máximo. Reinicia para jugar sin ayuda. Tu mejor ruta se conserva.',
      'Com dicas aparece ? e o máximo é duas estrelas. Reinicie para jogar sem ajuda. Sua melhor rota fica salva.',
      "Dấu «?» đánh dấu lượt có gợi ý, tối đa 2 sao. Chơi lại để tự giải. Kỷ lục không dùng gợi ý vẫn được giữ.",
      "“?” ipucu kullandığın yolları gösterir. En fazla 2 yıldız alabilirsin. Yardımsız denemek için baştan başla. İpucusuz rekorun korunur.",
      "Tanda “?” berarti ada petunjuk, jadi maksimal 2 bintang. Mulai lagi untuk mencoba sendiri. Rekor tanpa petunjuk tetap tersimpan.",
      "使用提示的路線會標上「?」，最高兩星。重來可獨立挑戰，已存的獨立最佳會保留。",
      "Знак «?» означает, что вы брали подсказку. Тогда можно получить до 2 звёзд. Начните заново, чтобы решить задачу без помощи. Лучший результат без подсказок сохранится.",
      "Il «?» indica un percorso con aiuti, che vale al massimo 2 stelle. Ricomincia per provare senza aiuti. Il tuo miglior percorso senza aiuti rimane salvato.",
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
      "Kỷ lục không gợi ý",
      "İpucusuz rekor",
      "Rekor tanpa petunjuk",
      "本關獨立最佳",
      "Лучшее без подсказок",
      "Record senza aiuti",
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
      "Tiến độ chỉ được giữ khi trang này còn mở.",
      "İlerlemen yalnızca bu sayfa açıkken saklanır.",
      "Progres hanya tersimpan selama halaman ini terbuka.",
      "本次進度只在當前頁面保留。",
      "Прогресс сохранится, пока открыта эта страница.",
      "I progressi durano finché questa pagina resta aperta.",
    ],
    play: ['放映', 'Play', '再生', '재생', 'Lire', 'Abspielen', 'Reproducir', 'Reproduzir', "Phát", "Oynat", "Putar", "放映", "Смотреть", "Riproduci"],
    stop: ['停止', 'Stop', '停止', '정지', 'Arrêter', 'Stopp', 'Parar', 'Parar', "Dừng", "Durdur", "Hentikan", "停止", "Стоп", "Ferma"],
    pause: ['暂停', 'Pause', '一時停止', '일시 정지', 'Pause', 'Pause', 'Pausa', 'Pausa', "Tạm dừng", "Duraklat", "Jeda", "暫停", "Пауза", "Pausa"],
    slow: ['慢放', 'Slow', 'スロー', '느리게', 'Ralenti', 'Zeitlupe', 'Lento', 'Devagar', "Chậm", "Yavaş", "Lambat", "慢放", "Медленно", "Rallenta"],
    test: ['试一试', 'Test', '試す', '시험', 'Essai', 'Test', 'Probar', 'Testar', "Thử", "Dene", "Uji", "試一試", "Проверить", "Prova"],
    speed: ['常速', 'Normal', '通常', '보통', 'Normal', 'Normal', 'Normal', 'Normal', "Bình thường", "Normal", "Normal", "常速", "Обычно", "Normale"],
    trail: ['轨迹', 'Trail', '軌跡', '자취', 'Trace', 'Spur', 'Rastro', 'Trilha', "Đường đi", "İz", "Jejak", "軌跡", "След", "Traccia"],
    replay: ['回放', 'Replay', '再生', '다시 보기', 'Revoir', 'Ansehen', 'Repetición', 'Rever', "Xem lại", "Tekrar izle", "Putar ulang", "回放", "Повтор", "Rivedi"],
    clear: ['清空', 'Clear', '消す', '지우기', 'Effacer', 'Leeren', 'Borrar', 'Limpar', "Xóa hết", "Temizle", "Bersihkan", "清空", "Очистить", "Cancella"],
    mode: ['模式', 'Mode', 'モード', '모드', 'Mode', 'Modus', 'Modo', 'Modo', "Chế độ", "Mod", "Mode", "模式", "Режим", "Modalità"],
    step: ['单步', 'Step', '一歩', '한 단계', 'Un pas', 'Schritt', 'Un paso', 'Um passo', "Từng bước", "Tek adım", "Satu langkah", "單步", "По шагам", "Un passo"],
    revise: [
      '再调整一下',
      'Adjust it',
      '調整しよう',
      '다시 조정',
      'À ajuster',
      'Anpassen',
      'Ajustar',
      'Ajustar',
      "Chỉnh thêm",
      "Biraz daha ayarla",
      "Sesuaikan lagi",
      "再調整一下",
      "Ещё поправить",
      "Ritocca ancora",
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
      "Giấy trắng",
      "Boş kâğıt",
      "Kertas kosong",
      "空白紙",
      "Чистый лист",
      "Foglio bianco",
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
      "Không có mục tiêu. Cứ để màu loang tự do, xem lại rồi lưu tranh.",
      "Hedef yok. Renkleri serbestçe akıt, yeniden izle ve kaydet.",
      "Tanpa sasaran. Biarkan warna mengalir bebas, putar ulang, dan simpan gambarmu.",
      "不設目標，任由水色流淌。可回放、儲存。",
      "Заданий нет. Пусть краски текут свободно. Рисование можно посмотреть ещё раз и сохранить.",
      "Nessun obiettivo. Lascia scorrere i colori, rivedi i passaggi e salva il disegno.",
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
      "Chọn giọt nước, vẽ đường ướt rồi chọn màu và chấm một lần. Dẫn màu tới các chấm tròn.",
      "Su damlasını seçip ıslak bir yol çiz. Bir renk seçip dokunarak boyayı küçük halkalara taşı.",
      "Pilih tetes air untuk menggambar jalur basah. Pilih warna dan ketuk sekali. Arahkan warna ke titik-titik kecil.",
      "用水滴畫溼路，再選顏色點一下。把水色引到小圓點。",
      "Выберите каплю воды, проложите влажный путь, затем выберите краску и коснитесь бумаги. Подведите цвет ко всем кружкам.",
      "Traccia un percorso umido con la goccia d’acqua. Scegli un colore e tocca una volta. Porta il colore fino ai cerchietti.",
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
      "Khăn giấy hút nước nhưng không xóa được màu đã thấm. Giữ trăng non trắng. Đường nước sẽ khô dần.",
      "Peçete ıslak yolu kurutur ama kâğıda işleyen boyayı silmez. Hilali beyaz bırak. Islak çizgiler zamanla kurur.",
      "Tisu menyerap air tetapi tidak menghapus warna yang sudah meresap. Biarkan bulan sabit tetap putih. Jalur air perlahan mengering.",
      "紙巾能提前吸乾水路，不能擦掉已染上的顏色。護住月牙白，溼路會慢慢變幹。",
      "Салфетка впитает воду, но не сотрёт уже впитавшуюся краску. Берегите белый месяц. Влажная дорожка постепенно высыхает.",
      "Il fazzoletto assorbe l’acqua, ma non cancella il colore già assorbito. Lascia bianca la luna. Le tracce bagnate si asciugano col tempo.",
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
      "Có thể tạm dừng màu loang, vẽ xong rồi tiếp tục. Chạm lại giọt nước để đổi nét. Khi hoàn tất, giấy sẽ khô. Tô đủ vòng, giữ trăng trắng và dùng đủ ít giọt để được ba sao.",
      "Yayılmayı duraklat, çizimi bitirince devam et. Kalınlık için su damlasına tekrar dokun. Bitirince kâğıt kurur. Üç yıldız için tüm halkaları boya, hilali beyaz bırak ve damla sınırını aşma.",
      "Jeda penyebaran warna, gambar jalurnya, lalu lanjutkan. Ketuk lagi tetes air untuk mengubah lebar kuas. Saat selesai, kertas akan kering. Warnai semua titik, jaga bulan tetap putih, dan patuhi batas tetes untuk tiga bintang.",
      "點暫停，先畫好再繼續。再次點水滴切換筆寬。完成時等水乾，圓點全染且月牙留白得三星。",
      "Приостановите растекание, нарисуйте путь и продолжите. Ещё раз нажмите на воду, чтобы сменить ширину кисти. При завершении бумага высохнет. Для трёх звёзд закрасьте кружки, оставьте месяц белым и уложитесь в лимит капель.",
      "Metti in pausa il colore, disegna e riprendi. Tocca di nuovo l’acqua per cambiare spessore. Alla fine la carta si asciuga. Per tre stelle colora tutti i cerchi, lascia bianca la luna e rispetta il limite di gocce.",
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
      "Trăng dính màu rồi. Hoàn tác và thấm khô một đoạn để ngắt đường nước.",
      "Hilal boyandı. Geri alıp ıslak yolu peçeteyle kes.",
      "Bulan terkena warna. Batalkan dan putus jalur basah dengan tisu.",
      "月牙沾色了。復原後用紙巾斷開水路。",
      "Краска попала на месяц. Отмените ход и прервите дорожку салфеткой.",
      "La luna si è macchiata. Annulla e interrompi il percorso con il fazzoletto.",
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
      "Còn chấm chưa lên màu. Thử thêm nước để nối đường.",
      "Bazı halkalar boş. Yolları su ekleyerek birleştir.",
      "Masih ada titik yang belum berwarna. Tambah air untuk menyambung jalur.",
      "還有圓點沒染到，試試補水接通。",
      "Остались пустые кружки. Попробуйте соединить дорожки водой.",
      "Restano cerchi senza colore. Aggiungi acqua per collegare i percorsi.",
    ],
    wet: ['清水', 'Water', '水', '물', 'Eau', 'Wasser', 'Agua', 'Água', "Nước", "Su", "Air", "清水", "Вода", "Acqua"],
    dry: ['吸干', 'Blot', '吸水', '흡수', 'Éponger', 'Tupfen', 'Secar', 'Secar', "Thấm khô", "Kurut", "Serap", "吸乾", "Промокнуть", "Tampona"],
    full: [
      '此页已满，可保存后另起一页。',
      'Page full. Keep it and start a new page.',
      '満杯です。保存して新しい紙へ。',
      '페이지가 찼어요. 저장하고 새 종이를 써요.',
      'Feuille pleine. Gardez et recommencez.',
      'Blatt voll. Sichern und neu starten.',
      'Página llena. Guarda y reinicia.',
      'Folha cheia. Salve e reinicie.',
      "Trang đã đầy. Lưu tranh rồi mở trang mới.",
      "Sayfa doldu. Kaydedip yeni sayfaya geç.",
      "Halaman penuh. Simpan lalu buka halaman baru.",
      "此頁已滿，可儲存後另起一頁。",
      "Лист заполнен. Сохраните рисунок и начните новый.",
      "Il foglio è pieno. Salva e aprine uno nuovo.",
    ],
    ink: ['墨', 'Ink', '色', '색', 'Encre', 'Tinte', 'Tinta', 'Tinta', "Mực", "Boya", "Tinta", "墨", "Краска", "Colore"],
    budget: [
      '少用几滴才能拿三星。先把湿路连起来，颜色会顺水走。',
      'For three stars stay within the ink limit. Connect wet paths to spread color.',
      '星三つには滴の上限あり。水の道をつなごう。',
      '별 셋은 잉크 한도 내에서. 물길을 연결해요.',
      'Trois étoiles dans la limite d’encre. Reliez les chemins mouillés.',
      'Für drei Sterne Tintenlimit einhalten. Verbinde nasse Wege.',
      'Para tres estrellas respeta el límite de gotas. Une caminos húmedos.',
      'Para três estrelas respeite o limite de tinta. Ligue caminhos úmidos.',
      "Dùng ít giọt hơn để được ba sao. Nối đường nước trước, màu sẽ tự loang theo.",
      "Üç yıldız için daha az damla kullan. Önce ıslak yolları bağla. Boya suyu izler.",
      "Gunakan lebih sedikit tetes untuk tiga bintang. Sambung jalur basah dahulu agar warna mengalir sendiri.",
      "少用幾滴才能拿三星。先把溼路連起來，顏色會順水走。",
      "Для трёх звёзд нужно меньше капель. Сначала соедините влажные дорожки, и краска потечёт по ним.",
      "Per tre stelle usa meno gocce. Collega prima le linee bagnate e il colore seguirà l’acqua.",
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
      "Màu đang ngừng loang. Chạm “Tiếp tục” để màu chảy tiếp.",
      "Yayılma durdu. Boyayı akıtmak için “Devam et”e dokun.",
      "Penyebaran warna dijeda. Ketuk “Lanjutkan” agar warna mengalir lagi.",
      "已暫停擴散。點繼續讓水色流動。",
      "Растекание на паузе. Нажмите «Продолжить», чтобы краска снова потекла.",
      "Il colore è fermo. Tocca “Riprendi” per farlo scorrere.",
    ],
    mode2: ['双雨', 'Duo', '双雨', '두 비', 'Duo', 'Duo', 'Dúo', 'Dupla', "Hai cơn mưa", "İki yağmur", "Dua hujan", "雙雨", "Два дождя", "Due piogge"],
    rain: ['落一阵雨', 'Release rain', '雨を降らす', '비 내리기', 'Pluie', 'Regen', 'Lluvia', 'Chuva', "Cho mưa rơi", "Yağmur yağdır", "Turunkan hujan", "落一陣雨", "Пустить дождь", "Fai piovere"],
    two: [
      '把两滴雨引向各自同色的圈。先画湿路，再落第一滴，补水或吸干后落第二滴。',
      'Guide each drop to its own rings. Wet the paper, release drop one, adjust water and release the second.',
      '同じ色の輪へ二滴を導く。水を塗り一滴目、吸水や加水をして二滴目。',
      '방울을 같은 색 고리로 보내요. 물길을 그려 첫 비를 내리고 물을 더하거나 닦고 두 번째 비를 내려요.',
      'Menez les gouttes aux cercles assortis. Mouillez, lancez la première, ajustez l’eau puis lancez la seconde.',
      'Tropfen zu passenden Ringen führen. Anfeuchten, ersten Tropfen lösen, Wasser anpassen und zweiten lösen.',
      'Lleva cada gota a sus aros. Humedece, suelta la primera, ajusta el agua y suelta la segunda.',
      'Leve cada gota aos aros da mesma cor. Molhe, solte a primeira, ajuste a água e solte a segunda.',
      "Dẫn mỗi giọt mưa đến vòng cùng màu. Vẽ đường ướt, thả giọt đầu rồi thêm hoặc thấm nước trước khi thả giọt sau.",
      "İki damlayı kendi renklerindeki halkalara götür. Islak yolu çizip ilk damlayı bırak. İkinciyi bırakmadan önce su ekle veya kurut.",
      "Arahkan tiap tetes hujan ke lingkaran sewarna. Buat jalur basah, turunkan tetes pertama, lalu tambah atau serap air sebelum tetes kedua.",
      "把兩滴雨引向各自同色的圈。先畫溼路，再落第一滴，補水或吸乾後落第二滴。",
      "Направьте обе капли к кругам своего цвета. Наметьте влажный путь и пустите первую каплю. Перед второй добавьте воды или промокните бумагу.",
      "Guida le due gocce ai cerchi del loro colore. Traccia il percorso e fai cadere la prima. Aggiungi acqua o tampona prima della seconda.",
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
      "Đường ướt đi qua trăng non. Thấm khô hai bên trăng để màu không lẫn khi mưa lần hai.",
      "Islak köprü hilalden geçiyor. İkinci yağmurda renkler karışmasın diye hilalin iki yanını kurut.",
      "Jalur basah melintasi bulan sabit. Serap air di kedua sisinya agar warna tidak bercampur saat hujan kedua.",
      "溼橋穿過月牙。用紙巾吸乾月牙兩側，避免第二場雨串色。",
      "Влажная перемычка идёт через месяц. Промокните бумагу с двух сторон от него, чтобы второй дождь не смешал цвета.",
      "Il ponte bagnato passa sulla luna. Tampona i due lati della luna per non mescolare i colori alla seconda pioggia.",
    ],
    deep: ['折印', 'Fold print', '折り染め', '접기', 'Pliage', 'Faltdruck', 'Pliegue', 'Dobra', "In gấp", "Kat izi", "Cetak lipat", "折印", "Оттиск", "Stampa a piega"],
    deepGuide: [
      '只在左半边画。连湿路，每组滴一滴同色墨，调折线使虚影对准右侧同色圆，再按压。',
      'Paint left only. Connect wet paths, add one matching drop per group and line up dotted reflections before pressing.',
      '左だけに描く。水路をつないで各組一滴。折り目を動かし右の輪へ点線を合わせて押す。',
      '왼쪽만 그려요. 물길마다 같은 색 한 방울. 접는 선으로 점선을 오른쪽 고리에 맞춰 눌러요.',
      'Peignez à gauche, une goutte assortie par groupe. Alignez le reflet pointillé sur les cercles à droite puis pressez.',
      'Nur links malen, je Gruppe ein passender Tropfen. Die gestrichelte Spiegelung rechts ausrichten und drücken.',
      'Pinta a la izquierda, una gota del mismo color por grupo. Alinea el reflejo punteado y presiona.',
      'Pinte à esquerda, uma gota da cor por grupo. Alinhe o reflexo pontilhado e pressione.',
      "Chỉ vẽ bên trái. Nối đường nước, thêm một giọt màu cho mỗi nhóm. Chỉnh nếp gấp để bóng trùng với vòng cùng màu bên phải rồi ép.",
      "Yalnız solda çiz. Islak yolları birleştirip her gruba aynı renkte bir damla koy. Kat çizgisini, gölge sağdaki halkayla örtüşene dek ayarla ve bastır.",
      "Gambar hanya di kiri. Hubungkan jalur basah lalu beri tiap kelompok satu tetes sewarna. Atur lipatan hingga bayangannya pas pada lingkaran sewarna di kanan, lalu tekan.",
      "只在左半邊畫。連溼路，每組滴一滴同色墨，調折線使虛影對準右側同色圓，再按壓。",
      "Рисуйте только слева. Соедините влажные линии и добавьте по капле нужного цвета в каждую группу. Совместите тень с кругами того же цвета справа и прижмите лист.",
      "Disegna solo a sinistra. Unisci le linee bagnate e aggiungi una goccia del colore giusto per gruppo. Regola la piega finché l’ombra coincide con i cerchi dello stesso colore a destra, poi premi.",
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
      "Khi ép, mực loang ra, in sang phải rồi khô. Nếu hai nhóm có nếp gấp khác nhau, hãy chấm mực và ép riêng từng nhóm.",
      "Bastırınca boya yayılır, sağa basılır ve kurur. Grupların kat çizgileri farklıysa her birini ayrı boya ve bas.",
      "Menekan kertas menyebarkan tinta dan mencetaknya ke kanan. Tinta lalu mengering. Jika lipatannya berbeda, beri tinta dan cetak tiap kelompok secara terpisah.",
      "按壓讓墨擴散並印到右邊。已印的墨會幹。兩組折線不同時分開上墨、分次印。",
      "При нажатии краска растекается, отпечатывается справа и сохнет. Если группам нужны разные сгибы, наносите краску и делайте оттиск по отдельности.",
      "Premendo, il colore si espande, si stampa a destra e si asciuga. Se le due pieghe sono diverse, colora e stampa un gruppo alla volta.",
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
      "Bên phải chỉ nhận mực ướt. Thêm nước bên trái, kiểm tra màu hoặc đổi nếp gấp.",
      "Sağa yalnız ıslak boya geçer. Sola su ekle, rengi kontrol et veya katı değiştir.",
      "Sisi kanan hanya menerima tinta basah. Basahi bagian kiri, periksa warna, atau ubah lipatan.",
      "右邊只接收溼墨。左側補水、檢查顏色或更換折線。",
      "Справа отпечатывается только влажная краска. Смочите бумагу слева, проверьте цвет или измените сгиб.",
      "A destra si trasferisce solo colore umido. Bagna la parte sinistra, controlla il colore o cambia piega.",
    ],
    press: ['按印', 'Press', '写す', '찍기', 'Presser', 'Druck', 'Imprimir', 'Imprimir', "Ép in", "Bastır", "Cetak", "按印", "Прижать", "Premi"],
    foldL: ['左折', 'Left', '左折り', '왼쪽', 'Gauche', 'Links', 'Izq.', 'Esq.', "Gấp trái", "Sol", "Kiri", "左折", "Слева", "Sinistra"],
    foldC: ['中折', 'Center', '中央', '중앙', 'Centre', 'Mitte', 'Centro', 'Centro', "Gấp giữa", "Orta", "Tengah", "中折", "Центр", "Centro"],
    foldR: ['右折', 'Right', '右折り', '오른쪽', 'Droite', 'Rechts', 'Der.', 'Dir.', "Gấp phải", "Sağ", "Kanan", "右折", "Справа", "Destra"],
    angle: [
      '点纸上方的折线标记切换斜角，再用下方按钮平移。虚影对齐同色圈再印。',
      'Tap the crease handle to tilt, then move it below. Match dotted reflections to the rings.',
      '上の印で傾け、下で位置調整。点線を同じ色の輪へ。',
      '위 손잡이로 기울이고 아래로 옮겨요. 점선을 같은 색 고리에 맞춰요.',
      'Inclinez en haut, déplacez en bas. Alignez les pointillés sur les anneaux.',
      'Oben schräg stellen, unten verschieben. Punkte auf Ringe ausrichten.',
      'Inclina arriba y desplaza abajo. Alinea el reflejo con los aros.',
      'Incline no topo e mova embaixo. Alinhe o reflexo com os aros.',
      "Chạm dấu nếp gấp trên giấy để đổi góc. Dùng nút dưới để dịch ngang. Khi bóng trùng vòng cùng màu thì ép.",
      "Açıyı değiştirmek için kâğıdın üstündeki kat işaretine dokun. Alttaki düğmeyle yana kaydır. Gölge doğru renkli halkaya oturunca bastır.",
      "Ketuk tanda lipatan di atas kertas untuk mengubah sudut. Geser dengan tombol bawah. Tekan jika bayangannya pas pada lingkaran sewarna.",
      "點紙上方的折線標記切換斜角，再用下方按鈕平移。虛影對齊同色圈再印。",
      "Нажмите на метку сгиба сверху, чтобы сменить угол. Кнопкой внизу сдвиньте сгиб. Совместите тень с кругами того же цвета и прижмите.",
      "Tocca il segno in alto per cambiare angolo. Sposta la piega con il tasto in basso. Quando l’ombra coincide con i cerchi del colore giusto, premi.",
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
  const validLevel = (s, i, m) => index(i, count) && index(m, app.modes) && s.i === i && s.m === m;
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
  function keep(s = S, score = 0) {
    // A draft is not the level record. Only a judged run owns its stars.
    const item = { s: clone(s), image: still(), score };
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
    workshop.sync();
    panel(t('album'), gallery);
    const best = bestRoute();
    if (best) sheet.append(button('★ ' + t('best'), () => openEntry(best), 'prime'));
    if (app.galleryExtra) app.galleryExtra();
    const entries = (book.art || []).filter(({ s }) => {
      try {
        return s && app.valid(s, s.i, s.m);
      } catch {
        return false;
      }
    });
    if (!entries.length) {
      if (!app.galleryExtra) sheet.append(element('p', t('empty')));
      return;
    }
    const group = element('div', '', 'gallery');
    sheet.append(element('p', t('recent')), group);
    for (const v of entries) {
      const s = v.s;
      const b = button(
        (s.m === deep ? t('deep') : s.m === 2 ? t('mode2') : s.m ? t('branch') : t('menu')) +
          ' ' +
          (s.i + 1) +
          (index(v.score, 4) && v.score ? ' · ' + stars(v.score) : ''),
        () => openEntry(s),
      );
      if (/^data:image\/(webp|png);base64,/.test(v.image)) {
        const img = element('img');
        img.alt = '';
        img.src = v.image;
        b.prepend(img);
      }
      group.append(b);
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
    workshop.sync();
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
            button(t('save'), () => keep(S, options.free ? 0 : tier(score)), 'prime'),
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
  const workshop = window.BooplandWorkshop({
    key, storage: () => F?.storage ?? window.BooplandStorage ?? localStorage,
    // The wash keeps spreading while undo is available. Only a stroke,
    // a new shower or a change of fold starts a different composition.
    editKey: s => [s.i, s.m, s.stage, s.axis, s.tilt].join(':'),
  });
  const { book, edits } = workshop;
  let blocked = false;
  const index = (i, size) => Number.isInteger(i) && i >= 0 && i < size;
  let level = F?.pick(count) ?? (index(book.level, count) ? book.level : 0),
    mode = 0,
    S,
    U = {},
    stamp = 0,
    view = null,
    paintOnly = false;
  let tools = [],
    lastFlash = '',
    until = 0,
    pending = 0,
    drawScale = 1,
    currentFrame = 0;
  const pageKey = (i = level, m = mode) => m + '-' + i;
  function persist(passive = false) {
    if (S && !stroke.active) blocked = !workshop.save(level, mode, S, passive);
  }
  function remember() {
    edits.remember(S);
  }
  function restore() {
    keys.reset();
    app.leave?.();
    U = {};
    app.restore?.();
  }
  function undo() {
    stepHistory(false);
  }
  function stepHistory(forward) {
    if (stroke.active || app.noUndo?.()) return;
    const next = edits.step(S, forward);
    if (!next) return;
    S = next;
    lastFlash = '';
    restore();
    commit();
  }
  function restart() {
    if (stroke.active) return;
    remember();
    lastFlash = '';
    S = app.initial(level, mode);
    if (app.noHistory?.()) edits.load();
    restore();
    commit();
  }
  function visit(i, m = 0, restart = false) {
    stroke.abort();
    if (S) persist();
    level = i;
    mode = m;
    edits.load();
    lastFlash = '';
    paletteIndex = (i + m) % palette.length;
    const saved = book.pages[pageKey()];
    const valid = x => {
      try {
        return x && app.valid(x, i, m);
      } catch {
        return false;
      }
    };
    const resume = !restart;
    const old = resume && workshop.restorePage(saved, valid);
    if (old) {
      S = clone(old.s);
      if (!app.noHistory?.()) edits.load(old, valid);
    } else S = app.initial(i, m);
    restore();
    commit();
    if (resume && saved && saved !== old) flash(old ? 'recovered' : 'damaged', 3500);
  }
  function writeLabel(id, value) {
    const node = $(id);
    if (node.textContent !== String(value)) node.textContent = value;
  }
  function refresh() {
    if (canvas.getAttribute('aria-description') !== t('keys')) canvas.setAttribute('aria-description', t('keys'));
    if (!S) return;
    if (document.title !== t('title')) document.title = t('title');
    writeLabel('pick',
      (mode === deep
        ? t('deep') + ' ' + (level + 1) + ' / ' + count
        : app.label?.() || (mode ? t('branch') : t('menu')) + ' ' + (level + 1) + ' / ' + count) + ' ▾');
    writeLabel('branch', t(app.branchKey?.() || (mode ? 'menu' : 'branch')) + (!mode && text.deep ? ' ＋' : ''));
    writeLabel('points', mode === 1 ? '' : stars(book.stars[pageKey()] || 0));
    writeLabel('session', F?.saveNote || (blocked ? t('temporary') : ''));
    writeLabel('tip', lastFlash && now() < until ? t(lastFlash) : app.tip());
    writeLabel('progress', (S.guided ? '? ' : '') + (app.status?.() || ''));
    $('undo').toggleAttribute('disabled', !edits.canUndo || !!app.noUndo?.());
    $('redo').toggleAttribute('disabled', !edits.canRedo || !!app.noUndo?.());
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
    if (!paintOnly && document.activeElement === canvas && canvas.matches(':focus-visible')) {
      C.save();
      keys.draw(keyRing);
      C.restore();
    }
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
      if (!stroke.active) fn();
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
    dialog.classList.toggle('help', redraw === help);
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
    const old = dialog.open && sheet.querySelector('.instructions');
    const progress = old ? old.scrollTop / max(1, old.scrollHeight - old.clientHeight) : 0;
    const reading = old === document.activeElement;
    panel(t('help'), help);
    for (let id of ['desc', 'guide', 'extra', 'rules', 'guided'])
      if (text[id] && (id !== 'guided' || app.hint)) sheet.append(element('p', t(id)));
    if (text.deep && mode === deep) sheet.append(element('p', t('deepGuide')), element('p', t('deepRules')));
    app.help?.();
    const body = element('div', '', 'instructions');
    body.tabIndex = 0;
    body.setAttribute('role', 'region');
    body.setAttribute('aria-label', t('help'));
    body.append(...[...sheet.children].slice(1), element('p', t('keys'), 'keys'));
    sheet.append(body, button(t('resume'), close, 'prime'));
    if (reading) body.focus({ preventScroll: true });
    body.scrollTop = progress * (body.scrollHeight - body.clientHeight);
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
      const page = book.pages[k];
      if (i === level && m === mode) b.setAttribute('aria-current', 'true');
      if ((page?.h?.length || page?.r?.length) && !book.stars[k]) {
        b.classList.add('draft');
        b.title = t('draft');
      }
      if (m !== 1) b.append(element('small', stars(book.stars[k] || 0)));
      grid.append(b);
    }
    return grid;
  }
  function menu() {
    workshop.sync();
    if (mode === deep) return extraLevels();
    if (mode === 2) return app.specialLevels();
    panel(t(mode ? 'branch' : 'menu'), menu);
    if (text.deep) sheet.append(extraButton());
    sheet.append(grid(mode));
    app.menu?.();
  }
  function assisted() {
    S.guided = true;
    edits.assisted();
  }
  function tier(score, s = S) {
    return s.guided ? min(2, score) : score;
  }
  function bestRoute() {
    return workshop.best(pageKey());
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
    // Split one drop along a still-wet fibre. Each line in the drop stops at its
    // own dry edge; unused pigment stays at the source. Do not moisten the tail.
    function wick(a, k, [[x, y], [tx, ty]]) {
      const span = max(abs(tx - x), abs(ty - y));
      const shifts = [];
      if (a.water[y * w + x] >= 8) for (let i = 1; i <= min(30, span); i++) {
        const dx = round((tx - x) * i / span), dy = round((ty - y) * i / span);
        if (a.water[(y + dy) * w + x + dx] < 8) break;
        shifts.push([dx, dy]);
      }
      const put = (j, v) => {
        a.tone[k - 2][j] += v;
        a.paint[j] += v;
      };
      dab(a, x, y, 3, (j, t) => {
        const wet = [];
        if (a.water[j] >= 8) for (const [dx, dy] of shifts) {
          const p = j + dy * w + dx;
          if (j % w + dx < 0 || j % w + dx >= w || !(a.water[p] >= 8)) break;
          wet.push(p);
        }
        const amount = 2 + 3 * t;
        put(j, wet.length ? amount * 0.4 : amount);
        wet.forEach((p, i) => put(p, 1.2 * amount * (wet.length - i) / (wet.length * (wet.length + 1))));
      });
      dab(a, x, y, 3, j => {
        a.texture[j] = max(a.texture[j], 194);
        a.water[j] = max(a.water[j], 168);
      });
      a.wet = true;
      const [dx, dy] = shifts.at(-1) || [0, 0];
      return [x + dx, y + dy];
    }
    function stroke(a, [k, width, points, pull]) {
      if (pull === 1) return wick(a, k, points);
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
      // Carry pigment to the far end of a fine stroke before pressing the damp paper.
      advance(a, 126);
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
        if (U.trace) {
          const [[x0, y0]] = S.ops.at(-1)[2];
          dotDash([[22 + x0 * 4, 18 + y0 * 4], [22 + x * 4, 18 + y * 4]], green, 2);
        }
        circle(22 + x * 4, 18 + y * 4, S.tool >= 2 ? 12 : S.width * 4, null, ink, 1.5);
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
        if (n >= 2) flash('wick');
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
      if (S.tool >= 2) {
        U.trace = {
          water: A.water.slice(), texture: A.texture.slice(),
          paint: A.paint.slice(), tone: A.tone[S.tool - 2].slice(),
        };
      }
      M.stroke(A, op);
      S.ops.push(op);
      U.brush = p;
    }
    function move(x, y) {
      if (!U.brush) return;
      if (mode === 3 && atPaper(x, y)[0] >= 64) return;
      let p = atPaper(x, y),
        old = U.brush,
        op = S.ops.at(-1);
      if (U.trace) {
        const origin = op[2][0];
        A.water.set(U.trace.water);
        A.texture.set(U.trace.texture);
        A.paint.set(U.trace.paint);
        A.tone[S.tool - 2].set(U.trace.tone);
        if (abs(origin[0] - p[0]) + abs(origin[1] - p[1]) < 3) {
          op[2] = [origin];
          op.length = 3;
          M.stroke(A, op);
          U.brush = origin;
        } else {
          op[2] = [origin, p];
          op[3] = 1;
          U.brush = M.stroke(A, op);
        }
        return;
      }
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
      if (!A.wet || S.paused || stroke.active) return false;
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
      cursor: () => ({
        point: [22, 18], step: 24, fine: 4,
        bounds: [22, 18, 22 + 4 * (mode === 3 ? 63 : M.w - 1), 18 + 4 * (M.h - 1)],
      }),
      key(k) {
        if (k === 'escape') {
          if (U.replay) $('main').click();
          else if (U.anchor) U.anchor = null;
          else return false;
        } else if (app.busy()) return false;
        else if (k === 'x') {
          const pt = keys.point();
          if (U.anchor && (pt[0] !== U.anchor[0] || pt[1] !== U.anchor[1])) keys.playAt(...U.anchor, ...pt);
          U.anchor = pt;
        } else {
          if (k === ' ' || k === 'home') {
            U.anchor = null;
            return false;
          }
          if (/^[1-6]$/.test(k)) {
            U.anchor = null;
            keys.playAt(68 + 97 * (Number(k) - 1), 488);
          } else if (k === 'f' && mode === 3) useTool(0);
          else if (k === 't' && mode === 3) keys.playAt(22 + 4 * S.axis - 22 * S.tilt, 48);
          else if (k === 'p' && mode !== 2) useTool(mode === 3 ? 1 : 0);
          else return false;
        }
        return true;
      },
      keyArt() {
        if (U.anchor) {
          dotDash([U.anchor, keys.point()], green, 3);
          keyRing(...U.anchor, true, 8);
        }
        for (let i = 0; i < (mode === 2 ? 2 : 6); i++) keyMark(38 + 97 * i, 459, i + 1, S.tool === i);
      },
      modes: 3,
      specialLevels: dual,
      label: () => (mode === 2 ? t('mode2') + ' ' + (level + 1) + '/20' : null),
      menu() {
        sheet.append(button(t('mode2'), dual));
      },
      help() {
        sheet.append(element('p', t('wick')), element('p', t('two')), element('p', t('cut')), element('p', t('angle')));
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
        (s.axis === undefined || [68, 72, 76].includes(s.axis)) &&
        (s.tilt === undefined || [-1, 0, 1].includes(s.tilt)) &&
        (s.paused === undefined || typeof s.paused === 'boolean') &&
        [3, 5, 7].includes(s.width) &&
        Array.isArray(s.ops) &&
        s.ops.length <= 166 &&
        s.ops.every(([k, w, p, pull]) =>
          pull !== undefined && (pull !== 1 || k < 2 || m === 2 || p?.length !== 2) ? false :
          k === -2
            ? [68, 72, 76].includes(w) && (p === undefined || [-1, 0, 1].includes(p))
            : k === -1
              ? index(w, 501)
              : index(k, 6) &&
                [3, 5, 7].includes(w) &&
                Array.isArray(p) && p.length > 0 &&
                p.length <= 240 &&
                p.every(point => Array.isArray(point) && point.length === 2 && index(point[0], M.w) && index(point[1], M.h)),
        ),
      restore() {
        S.axis ??= 72;
        S.tilt ??= 0;
        S.paused ??= mode === 3;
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
        U.brush = U.trace = null;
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
  const stroke = workshop.gestures({
    app, canvas, dialog, width: W, height: H, commit, refresh, request,
    readState() {
      lastFlash = '';
      return S;
    },
    rollback(state) {
      S = state;
      lastFlash = '';
      restore();
    },
  });
  const safe = fn => () => {
    if (!stroke.active) fn();
  };
  $('pick').onclick = safe(menu);
  $('help').onclick = safe(help);
  $('gallery').onclick = safe(gallery);
  $('branch').onclick = safe(branch);
  $('undo').onclick = undo;
  $('redo').onclick = () => stepHistory(true);
  $('reset').onclick = restart;
  $('main').onclick = safe(() => {
    lastFlash = '';
    app.go();
    refresh();
    request();
  });
  const useTool = index => $('extras').children[index]?.click();
  function keyRing(x, y, pressed = false, radius = 17) {
    circle(x, y, radius, null, '#fff9e6', 7);
    circle(x, y, radius, null, pressed ? red : ink, 3);
  }
  function keyMark(x, y, key, selected = false) {
    circle(x, y, 13, selected ? ink : '#fff9e6', selected ? '#fff9e6' : ink, 1.7);
    label(x, y, String(key), 18, selected ? '#fff9e6' : ink);
  }
  const keys = window.BooplandDrawingKeys({
    app, canvas, dialog, sheet, request, width: W, height: H,
    main: $('main'), view: () => view?.(), shortcut: workshop.shortcut,
    active: () => stroke.pointer, abort: stroke.abort,
    begin: stroke.begin, finish: stroke.finish, move: stroke.move,
    dismiss: () => app.key('escape'),
  });
  window.addEventListener('boopland:languagechange', () => {
    refresh();
    keys.redrawDialog();
    request();
  });
  window.addEventListener('pagehide', () => {
    stroke.abort();
    persist(true);
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      stroke.abort();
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
  workshop.validate({
    count, modes: app.modes || 2, limit: app.limit, valid: app.valid,
    rate: s => {
      if (s.m === 1 || !s.ops.length) return 0;
      const paper = M.paper();
      for (const op of s.ops) M.apply(paper, op);
      if (s.m === 3) return M.printGrade(paper, M.fold(s.i), s.ops).score;
      if (s.m === 2) return s.stage === 2 && !s.remain ? M.dualGrade(paper, M.tides(s.i)).score : 0;
      return M.grade(paper, M.plan(s.i), s.ops.filter(op => op[0] >= 2).length).score;
    },
  });
  const resumeMode = !F && index(book.mode, app.modes || 2) ? book.mode : 0;
  visit(index(level, app.limit?.(resumeMode) || count) ? level : 0, resumeMode);
  fit();
})();
