/* Boopland · 种子去搭车 */
(() => {
  'use strict';
  const slug = 'hitch-seed',
    count = 30;
  const text = {
    bud: "备用种|Spare|控え|예비|Réserve|Ersatz|Reserva|Reserva|Dự phòng|Yedek|Cadangan|備用種|Запас|Riserva".split("|"),
    switchTip: "蓝圈是上代的另一种特征，点备用种或按 B 换入。全程一次。|Blue marks the other prior trait. Use Spare or B once per trip to swap.|青丸は前の世代のもう一つの特徴。控えか B で旅に一度交代。|파란 원은 지난 세대의 다른 특성이에요. 예비 또는 B로 한 번 교체해요.|Le bleu marque l’autre trait hérité. Réserve ou B pour échanger une fois.|Blau zeigt das andere Merkmal der Eltern. Einmal mit Ersatz oder B tauschen.|Azul indica el otro rasgo anterior. Usa Reserva o B una vez para cambiar.|Azul marca a outra característica anterior. Use Reserva ou B uma vez para trocar.|Vòng xanh là đặc tính kia của đời trước. Đổi một lần bằng Dự phòng hoặc B.|Mavi, önceki neslin diğer özelliği. Yedek veya B ile bir kez değiştir.|Biru artinya sifat lain generasi lalu. Tukar sekali dengan Cadangan atau B.|藍圈是上代的另一種特徵，點備用種或按 B 換入。全程一次。|Синий круг у второго признака прошлого поколения. «Запас» или B меняет его раз за путь.|Il blu indica l’altro tratto precedente. Riserva o B lo scambia una sola volta.".split("|"),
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
      "方向键选栖息地，空格选定。1–3 选特征，再按一次加金环。F 看季节预报，H 提示。 回车确认，Z 撤销，Y 重做，Esc 取消。",
      "Move between habitats with the arrows and select with Space. Press 1–3 to pick a trait, then again to add a gold ring. F shows the seasonal forecast, H a hint. Enter confirms. Z undoes, Y redoes and Esc cancels.",
      "矢印キーで生息地を選び、スペースで決定。1～3で特徴を選び、もう一度押すと金の輪を付けます。Fで季節予報、Hでヒント。 Enterで決定、Zで戻す、Yでやり直す、Escで中止。",
      "방향키로 서식지를 고르고 스페이스로 선택하세요. 1–3으로 특성을 고르고 한 번 더 누르면 금색 고리가 생겨요. F는 계절 예보, H는 힌트예요. Enter로 확인, Z로 실행 취소, Y로 다시 실행, Esc로 취소해요.",
      "Choisissez un habitat avec les flèches et validez avec Espace. Les touches 1 à 3 sélectionnent un trait. Appuyez de nouveau pour ajouter un anneau doré. F affiche les prévisions de saison, H un indice. Entrée valide, Z annule, Y rétablit et Échap interrompt le geste.",
      "Mit den Pfeiltasten einen Lebensraum suchen und mit der Leertaste wählen. Mit 1–3 ein Merkmal wählen, erneut drücken für einen goldenen Ring. F zeigt die Saisonvorschau, H einen Tipp. Enter bestätigt, Z macht rückgängig, Y stellt wieder her, Esc bricht ab.",
      "Elige un hábitat con las flechas y pulsa Espacio para seleccionarlo. Pulsa 1–3 para elegir un rasgo y repite para añadir un aro dorado. F muestra la previsión estacional y H una pista. Intro confirma, Z deshace, Y rehace y Esc cancela.",
      "Use as setas para buscar um habitat e Espaço para selecioná-lo. Use 1–3 para escolher um traço e pressione de novo para adicionar um aro dourado. F mostra a previsão da estação e H uma dica. Enter confirma, Z desfaz, Y refaz e Esc cancela.",
      "Dùng phím mũi tên để tìm môi trường sống rồi nhấn phím cách để chọn. Nhấn 1–3 để chọn đặc điểm, nhấn lại để thêm vòng vàng. F xem dự báo theo mùa, H xem gợi ý. Enter xác nhận, Z hoàn tác, Y làm lại, Esc hủy thao tác.",
      "Ok tuşlarıyla yaşam alanına gidip Boşluk ile seç. 1–3 ile özellik seç, altın halka eklemek için aynı tuşa tekrar bas. F mevsim tahminini, H ipucunu gösterir. Enter onaylar, Z geri alır, Y yineler, Esc iptal eder.",
      "Arahkan ke habitat dengan tombol panah lalu pilih dengan Spasi. Tekan 1–3 untuk memilih sifat, lalu tekan lagi untuk menambah cincin emas. F menampilkan prakiraan musim, H memberi petunjuk. Enter untuk konfirmasi, Z untuk urung, Y untuk ulangi, Esc untuk batal.",
      "方向鍵選棲地，空白鍵選定。1–3 選特徵，再按一次加金環。F 看季節預報，H 提示。 Enter 確認，Z 復原，Y 重做，Esc 取消。",
      "Стрелками укажите среду обитания и выберите её пробелом. Клавишами 1–3 выберите признак, повторным нажатием добавьте золотое кольцо. F покажет сезонный прогноз, H даст подсказку. Enter подтверждает, Z отменяет, Y возвращает, Esc прерывает действие.",
      "Spostati tra gli habitat con le frecce e scegli con Spazio. Con 1–3 scegli un tratto, poi premi di nuovo per aggiungere un anello dorato. F mostra le previsioni stagionali, H un indizio. Invio conferma, Z annulla, Y ripristina ed Esc interrompe.",
    ],
    title: [
      '种子去搭车',
      'Hitch a Seed',
      '種のヒッチハイク',
      '씨앗의 여행',
      'Graine en stop',
      'Samen auf Reisen',
      'Semilla viajera',
      'Semente de carona',
      "Hạt giống đi nhờ",
      "Otostopçu tohum",
      "Benih Menumpang",
      "種子去搭車",
      "Семечко автостопом",
      "Seme in autostop",
    ],
    desc: [
      '让种子借鹿毛、风和溪流迁徙，挑一件特征传给下一代。',
      'Travel by deer, breeze or stream. Choose one trait for the next generation of seeds.',
      'シカの毛や風、小川に乗って旅をしよう。次の種に一つだけ特徴を残せるよ。',
      '사슴 털과 바람, 시냇물을 타고 씨앗을 보내고 다음 세대에 한 가지 특성을 물려줘요.',
      'Voyagez à dos de cerf, au vent ou sur l’eau. Transmettez un seul trait à la graine suivante.',
      'Reise mit Hirsch, Wind oder Bach und vererbe dem nächsten Samen eine Eigenschaft.',
      'Viaja en ciervo, brisa o arroyo. Elige un rasgo para la siguiente generación de semillas.',
      'Viaje de carona em um cervo, no vento ou no riacho. Deixe uma característica para a próxima geração.',
      "Cho hạt giống đi nhờ bộ lông hươu, gió và dòng suối. Chọn một đặc điểm truyền cho thế hệ sau.",
      "Tohumu geyiklerin tüyleriyle, rüzgârla ve akarsuyla taşı. Sonraki nesle aktaracağı bir özellik seç.",
      "Bawa benih menumpang bulu rusa, angin, dan aliran sungai. Pilih satu sifat untuk diwariskan ke generasi berikutnya.",
      "讓種子借鹿毛、風和溪流遷徙，挑一件特徵傳給下一代。",
      "Отправьте семечко в путь на оленьей шерсти, по ветру или по ручью. Выберите один признак, который унаследует следующее поколение.",
      "Fai viaggiare il seme sul pelo dei cervi, con il vento o lungo il ruscello. Scegli un tratto da lasciare alla prossima generazione.",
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
      '远行',
      'Long haul',
      '遠出',
      '먼 여정',
      'Grand tour',
      'Fernreise',
      'Viaje largo',
      'Viagem longa',
      "Đi xa",
      "Uzun yol",
      "Jalur jauh",
      "遠行",
      "Вдаль",
      "Viaggio",
    ],
    variant: [
      '途经两处有星星的栖地，最后去右上角插旗。',
      'Stop at both stars before the flag at top right.',
      '星を二つ通って右上の旗へ。',
      '별 두 개를 거쳐 오른쪽 위 깃발로 가요.',
      'Passez les deux étoiles avant le drapeau en haut à droite.',
      'Über beide Sterne zur Flagge oben rechts.',
      'Pasa por las dos estrellas antes de la bandera superior derecha.',
      'Passe nas duas estrelas antes da bandeira no alto à direita.',
      "Ghé hai nơi có sao rồi đến cờ ở góc trên bên phải.",
      "Önce yıldızlı iki durağa, sonra sağ üstteki bayrağa git.",
      "Singgahi dua habitat berbintang lalu menuju bendera di kanan atas.",
      "途經兩處有星星的棲地，最後去右上角插旗。",
      "Посетите два места со звёздами, затем идите к флагу справа вверху.",
      "Visita i due habitat con la stella e raggiungi la bandiera in alto a destra.",
    ],
    guide: [
      '点相邻栖地，再选两件特征，配齐路上与落点的图案。',
      'Tap a neighbor. Pick two traits matching the route and landing icons.',
      '隣を選び、道と着地点の印に合わせて二つ装備。',
      '옆 땅을 누르고 길과 도착지 그림에 맞는 두 특성을 골라요.',
      'Touchez un voisin et associez deux traits au trajet et à l’arrivée.',
      'Nachbarn wählen. Zwei Merkmale für Weg und Ziel wählen.',
      'Toca un vecino. Elige dos rasgos para la ruta y la llegada.',
      'Toque no vizinho e combine duas características para caminho e destino.',
      "Chạm vào nơi liền kề rồi chọn hai đặc điểm khớp với hình trên đường và ở đích.",
      "Komşu bir yere dokun. Yoldaki ve varıştaki simgeleri karşılayan iki özellik seç.",
      "Ketuk habitat di sebelahmu. Pilih dua sifat yang cocok dengan ikon di jalur dan tujuan.",
      "點相鄰棲地，再選兩件特徵，配齊路上與落點的圖案。",
      "Выберите соседнее место, затем подберите два признака по значкам на пути и в точке прибытия.",
      "Tocca un habitat vicino e scegli due tratti che corrispondano ai simboli del percorso e dell’arrivo.",
    ],
    extra: [
      '鹿带钩刺，风带绒伞，溪流带浮囊。与落点相同时，空位留给下一步。',
      'Hooks ride deer, tufts ride wind, floats ride streams. Matching ends leave a spare for the next trip.',
      '鹿は鉤、風は綿毛、川は浮袋。同じ印なら余りを次の旅に。',
      '사슴은 갈고리, 바람은 솜털, 강은 부낭. 표시가 같으면 남는 칸으로 다음 길을 준비해요.',
      'Crochet pour le cerf, plume pour le vent, flotteur pour l’eau. Même symbole ? Préparez la suite.',
      'Haken für Hirsche, Schirm für Wind, Blase für Wasser. Gleiches Symbol lässt Platz für die nächste Fahrt.',
      'Gancho para ciervo, penacho para viento, flotador para agua. Si coinciden, prepara el siguiente viaje.',
      'Gancho para cervo, pluma para vento, boia para rio. Se iguais, prepare o próximo trecho.',
      "Gai móc bám lông hươu, dù tơ theo gió, túi nổi theo suối. Nếu đường và đích trùng nhau, dùng chỗ còn lại cho chặng tới.",
      "Kanca geyiğe tutunur, tüy rüzgârla uçar, hava kesesi suda yüzer. Yol ve hedef aynıysa boş yeri sonraki adıma ayır.",
      "Kait menempel pada rusa, bulu terbawa angin, dan pelampung mengikuti sungai. Jika ikon jalur dan tujuan sama, gunakan tempat tersisa untuk langkah berikutnya.",
      "鹿帶鉤刺，風帶絨傘，溪流帶浮囊。與落點相同時，空位留給下一步。",
      "Крючок цепляется за оленя, пушинка летит по ветру, поплавок плывёт по ручью. Если символы пути и цели совпали, выберите второй признак для следующего шага.",
      "L’uncino si aggrappa al cervo, il ciuffo vola nel vento, la sacca galleggia nel ruscello. Se i simboli del percorso e dell’arrivo coincidono, usa il posto libero per il passo successivo.",
    ],
    rules: [
      '出发前再点已选特征，金圈标出要传给后代的一件，下一代必须带着它。收集星星后去右上角，最少代数三星。',
      'Retap a chosen trait to pass it on. The gold ring is compulsory next time. Gather stars, finish top right. Fewest trips earn three stars.',
      '選択中の印を再タップし、金の輪を次代に継承。星を集めて右上へ。最少世代で星三つ。',
      '선택한 특성을 다시 눌러 금테를 씌워 물려줘요. 다음 세대 필수예요. 별을 모아 오른쪽 위로, 최단 거리면 별 셋.',
      'Retouchez un trait choisi. Le cercle doré est transmis et obligatoire au tour suivant. Étoiles puis drapeau en haut à droite. Minimum de trajets pour trois étoiles.',
      'Gewähltes Merkmal erneut antippen. Der Goldring wird vererbt und ist dann Pflicht. Sterne sammeln, oben rechts enden. Kürzester Weg bringt drei Sterne.',
      'Repite un rasgo elegido para heredarlo. El aro dorado es obligatorio después. Reúne estrellas y acaba arriba a la derecha. Mínimo de viajes da tres estrellas.',
      'Toque de novo no traço escolhido. O anel dourado passa à próxima geração e é obrigatório. Pegue estrelas e termine no alto à direita. Menor caminho vale três estrelas.',
      "Trước khi đi, chạm lại một đặc điểm đã chọn. Vòng vàng đánh dấu đặc điểm thế hệ sau bắt buộc phải mang. Nhặt đủ sao rồi đến góc trên bên phải. Ít thế hệ nhất được ba sao.",
      "Yola çıkmadan seçtiğin bir özelliğe tekrar dokun. Altın halka sonraki nesle zorunlu olarak geçen özelliği gösterir. Yıldızları toplayıp sağ üste ulaş. En az nesille bitirirsen üç yıldız alırsın.",
      "Sebelum berangkat, ketuk lagi salah satu sifat pilihan. Lingkaran emas menandai sifat yang wajib dibawa generasi berikutnya. Kumpulkan bintang lalu menuju kanan atas. Gunakan generasi sesedikit mungkin untuk tiga bintang.",
      "出發前再點已選特徵，金圈標出要傳給後代的一件，下一代必須帶著它。收集星星後去右上角，最少代數三星。",
      "Перед стартом ещё раз нажмите на выбранный признак. Золотое кольцо отмечает признак, обязательный для потомка. Соберите звёзды и доберитесь до правого верхнего угла за минимум поколений, чтобы получить три звезды.",
      "Prima di partire tocca di nuovo uno dei tratti scelti. Il cerchio dorato indica quello che la prossima generazione dovrà conservare. Raccogli le stelle e vai in alto a destra. Ottieni tre stelle col minimo di generazioni.",
    ],
    keepOne: [
      '金圈传给下一代。再点选中的特征换金圈。',
      'Gold is inherited. Tap an active trait to move the ring.',
      '金の輪を継承。選択した印で変更。',
      '금테가 유전돼요. 선택한 특성을 눌러 바꿔요.',
      'L’or est transmis. Touchez un trait actif pour changer.',
      'Gold wird vererbt. Aktives Merkmal antippen zum Wechseln.',
      'Se hereda el aro dorado. Toca un rasgo activo para cambiarlo.',
      'O ouro é herdado. Toque em um traço ativo para mudar.',
      "Vòng vàng đánh dấu đặc điểm truyền lại. Chạm đặc điểm đã chọn để chuyển vòng.",
      "Altın halkadaki özellik aktarılır. Halkayı taşımak için seçili bir özelliğe dokun.",
      "Sifat bercincin emas diwariskan. Ketuk sifat pilihan untuk memindahkan cincin.",
      "金圈傳給下一代。再點選中的特徵換金圈。",
      "Признак в золотом кольце перейдёт потомку. Нажмите на выбранный признак, чтобы передвинуть кольцо.",
      "Il tratto con il cerchio dorato verrà ereditato. Tocca un tratto scelto per spostare il cerchio.",
    ],
    locked: [
      '这件是上一代留下的，必须带着。',
      'The inherited trait must stay.',
      '継承した印は外せません。',
      '물려받은 특성이 필요해요.',
      'Le trait hérité est obligatoire.',
      'Geerbtes Merkmal ist Pflicht.',
      'Se requiere el rasgo heredado.',
      'O traço herdado é obrigatório.',
      "Đây là đặc điểm được thừa hưởng, phải giữ lại.",
      "Bu özellik önceki nesilden geldi, korunmalı.",
      "Sifat warisan ini harus tetap dibawa.",
      "這件是上一代留下的，必須帶著。",
      "Этот признак унаследован. Оставьте его.",
      "Questo tratto è ereditato e va mantenuto.",
    ],
    seed: ['出发', 'Travel', '出発', '출발', 'Partir', 'Abfahrt', 'Viajar', 'Partir', "Du lịch", "Seyahat", "Ayo pergi", "出發", "Путевые расходы", "Viaggi"],
    gen: ['代', 'Trips', '世代', '세대', 'Trajets', 'Reisen', 'Viajes', 'Viagens', "Đời", "Nesil", "Generasi", "代", "Пок.", "Gen."],
    dead: [
      '绕路换特征，或撤销上一步。',
      'Take a detour or undo the last trip.',
      '迂回するか前に戻ろう。',
      '돌아가거나 실행 취소해요.',
      'Faites un détour ou annulez.',
      'Umweg nehmen oder zurück.',
      'Da un rodeo o deshaz.',
      'Faça um desvio ou desfaça.',
      "Thử đi vòng để đổi đặc điểm hoặc hoàn tác bước vừa rồi.",
      "Özellik değiştirmek için dolaş veya son adımı geri al.",
      "Ambil jalan memutar untuk mengganti sifat atau batalkan langkah terakhir.",
      "繞路換特徵，或復原上一步。",
      "Выберите обходной путь, чтобы сменить признаки, или отмените последний шаг.",
      "Fai una deviazione per cambiare tratti oppure annulla l’ultimo passo.",
    ],
    hook: ['钩刺', 'Hook', '鉤', '갈고리', 'Crochet', 'Haken', 'Gancho', 'Gancho', "Gai móc", "Kanca", "Kait", "鉤刺", "Крючок", "Uncino"],
    puff: ['绒伞', 'Tuft', '綿毛', '솜털', 'Plume', 'Schirm', 'Copete', 'Pluma', "Dù tơ", "Tüy", "Bulu", "絨傘", "Пушинка", "Ciuffo"],
    float: ['浮囊', 'Float', '浮袋', '부낭', 'Bouée', 'Blase', 'Flotador', 'Boia', "Túi nổi", "Hava kesesi", "Pelampung", "浮囊", "Поплавок", "Sacca"],
    match: [
      '小星标出仍缺的特征。绿色勾是固定遗传位。',
      'Stars mark missing traits. The green tick is inherited.',
      '小さな星は不足の印。緑の印は継承済み。',
      '별은 부족한 특성, 초록 체크는 유전 특성이에요.',
      'Étoile pour les traits manquants, coche verte pour l’héritage.',
      'Sterne zeigen fehlende Merkmale, grüner Haken das Erbe.',
      'Las estrellas indican rasgos que faltan y la marca verde la herencia.',
      'Estrelas indicam traços ausentes, visto verde indica a herança.',
      "Sao nhỏ chỉ đặc điểm còn thiếu. Dấu kiểm xanh chỉ đặc điểm bắt buộc giữ.",
      "Küçük yıldız eksik özelliği, yeşil tik miras alınan özelliği gösterir.",
      "Bintang kecil menunjukkan sifat yang kurang. Centang hijau menandai sifat warisan yang wajib dibawa.",
      "小星標出仍缺的特徵。綠色勾是固定遺傳位。",
      "Звёздочка показывает, какого признака не хватает. Зелёной галочкой отмечен обязательный признак.",
      "La stellina indica il tratto mancante. Il segno verde indica il tratto ereditato da conservare.",
    ],
    mode2: ['轮季', 'Seasons', '季節', '계절', 'Saisons', 'Saison', 'Estaciones', 'Estações', "Bốn mùa", "Mevsimler", "Musim", "輪季", "Сезоны", "Stagioni"],
    seasonRule: [
      '经过三颗星后去旗帜。每换一季，路上图案按钩刺、绒伞、浮囊轮换。遗传落点的特征只过一季，遗传另一件就过两季。出发前可预看。',
      'Collect three stars. Roads cycle hook, tuft, float. Passing on the landing trait advances one season, the other skips two. Preview before travel.',
      '星三つから旗へ。鉤・綿毛・浮袋の順で道が変化。着地点の印を遺せば一季、別の印なら二季先へ。予見できます。',
      '별 셋을 모아요. 갈고리·솜털·부낭 순으로 길이 바뀌어요. 도착지 특성을 물려주면 한 계절, 다른 것은 두 계절. 미리 봐요.',
      'Trois étoiles. Les chemins alternent crochet, plume, bouée. Transmettre le trait du lieu avance d’une saison, l’autre de deux. Prévisualisez.',
      'Drei Sterne. Haken, Schirm und Blase wechseln. Zielmerkmal vererben für eine Saison, das andere für zwei. Vorschau verfügbar.',
      'Tres estrellas. Los caminos rotan gancho, copete y flotador. Hereda el destino para pasar una estación, el otro para dos. Previsualiza.',
      'Três estrelas. Caminhos alternam gancho, pluma e boia. Herde o destino para passar uma estação, o outro para duas. Veja antes.',
      "Ghé ba ngôi sao rồi đến cờ. Mỗi mùa, hình trên đường đổi lần lượt từ gai móc sang dù tơ rồi túi nổi. Truyền đặc điểm của đích thì qua một mùa, truyền đặc điểm kia thì qua hai mùa. Có thể xem trước khi đi.",
      "Üç yıldızı da alıp bayrağa git. Her mevsim yol simgeleri kanca, tüy ve hava kesesi sırasıyla değişir. Varıştaki özelliği aktarırsan bir, diğerini aktarırsan iki mevsim geçer. Önceden bakabilirsin.",
      "Kunjungi tiga bintang lalu capai bendera. Setiap musim, ikon jalur berganti dari kait ke bulu lalu pelampung. Wariskan sifat tujuan untuk maju satu musim atau sifat lainnya untuk dua musim. Lihat dulu sebelum berangkat.",
      "經過三顆星後去旗幟。每換一季，路上圖案按鉤刺、絨傘、浮囊輪換。遺傳落點的特徵只過一季，遺傳另一件就過兩季。出發前可預看。",
      "Соберите три звезды и доберитесь до флага. Каждый сезон значки на дорогах меняются по кругу от крючка к пушинке и поплавку. Если передать признак места прибытия, пройдёт один сезон, иначе два. Можно заглянуть вперёд.",
      "Passa per tre stelle e raggiungi la bandiera. Ogni stagione i simboli dei sentieri cambiano a turno fra uncino, ciuffo e sacca. Se trasmetti il tratto dell’arrivo passa una stagione, altrimenti due. Puoi vedere l’anteprima.",
    ],
    forecast: ['预看', 'Preview', '予見', '예측', 'Aperçu', 'Vorschau', 'Prever', 'Prever', "Xem trước", "Önizleme", "Pratinjau", "預看", "Прогноз", "Anteprima"],
    phase: [
      '金圈选落点特征过一季，另一件过两季。预看后再出发。',
      'Gold on landing trait advances one season, otherwise two. Preview first.',
      '着地の印に金の輪で一季、他は二季。先を見よう。',
      '도착지에 금테면 한 계절, 다른 것은 두 계절. 미리 봐요.',
      'Or sur l’arrivée pour une saison, sinon deux. Vérifiez.',
      'Gold am Ziel für eine Saison, sonst zwei. Vorschau nutzen.',
      'Oro en el destino cambia una estación, si no dos. Prevé.',
      'Ouro no destino para uma estação, senão duas. Confira.',
      "Khoanh vàng đặc điểm của đích để qua một mùa, đặc điểm kia để qua hai mùa. Xem trước rồi đi.",
      "Varıştaki özelliği işaretlersen bir, diğerini seçersen iki mevsim geçer. Gitmeden önce kontrol et.",
      "Lingkari sifat tujuan untuk maju satu musim atau sifat lainnya untuk dua musim. Periksa pratinjau dulu.",
      "金圈選落點特徵過一季，另一件過兩季。預看後再出發。",
      "Кольцо на признаке цели сдвинет время на сезон, на другом — на два. Проверьте прогноз.",
      "Cerchia il tratto dell’arrivo per far passare una stagione, l’altro per due. Controlla l’anteprima.",
    ],
    look: [
      '这是下一代看到的路。点地图返回，可更换金圈。',
      'Next generation’s roads. Tap map to return and change inheritance.',
      '次代の道。地図を押して戻り金の輪を変更。',
      '다음 세대의 길. 지도를 눌러 돌아가 바꿔요.',
      'Routes suivantes. Touchez la carte pour retourner.',
      'Nächste Wege. Karte antippen zum Zurückkehren.',
      'Siguientes rutas. Toca el mapa para volver.',
      'Próximas rotas. Toque no mapa para voltar.',
      "Đây là đường thế hệ sau sẽ thấy. Chạm bản đồ để quay lại và đổi vòng vàng.",
      "Sonraki neslin yolları böyle olacak. Dönüp altın halkayı değiştirmek için haritaya dokun.",
      "Ini jalur yang akan dilihat generasi berikutnya. Ketuk peta untuk kembali dan memindahkan cincin emas.",
      "這是下一代看到的路。點地圖返回，可更換金圈。",
      "Так увидит дорогу следующее поколение. Нажмите на карту, чтобы вернуться и сменить признак.",
      "Questi sono i sentieri della prossima generazione. Tocca la mappa per tornare e spostare il cerchio.",
    ],
    deep: ['传粉', 'Pollen', '受粉', '꽃가루', 'Pollen', 'Pollen', 'Polen', 'Pólen', "Thụ phấn", "Tozlaşma", "Penyerbukan", "傳粉", "Опыление", "Impollinazione"],
    deepGuide: [
      '先到花朵取粉，再送到同号码的方框。两个方框都开花后去旗帜。',
      'Visit a flower, then take its pollen to the matching square. Fill both before reaching the flag.',
      '花で花粉を受け同じ番号の四角へ。二つ咲かせて旗へ。',
      '꽃에서 가루를 받아 같은 번호 네모로 가요. 둘 다 채우고 깃발로 가요.',
      'Prenez le pollen sur une fleur et livrez au carré correspondant. Deux carrés avant le drapeau.',
      'Blüte besuchen, Pollen zum gleich nummerierten Quadrat bringen. Beide füllen, dann zur Fahne.',
      'Lleva polen de cada flor al cuadro del mismo número. Completa ambos y ve a la bandera.',
      'Leve o pólen da flor ao quadrado de mesmo número. Complete ambos e vá à bandeira.',
      "Lấy phấn ở hoa rồi chuyển đến ô cùng số. Khi cả hai ô đã nở hoa, hãy đến cờ.",
      "Çiçekten polen alıp aynı numaralı kareye götür. İki karede de çiçek açınca bayrağa git.",
      "Ambil serbuk sari di bunga lalu bawa ke kotak bernomor sama. Setelah kedua kotak berbunga, capai bendera.",
      "先到花朵取粉，再送到同號碼的方框。兩個方框都開花後去旗幟。",
      "Возьмите пыльцу у цветка и отнесите в квадрат с тем же номером. Когда оба квадрата зацветут, идите к флагу.",
      "Raccogli il polline dal fiore e portalo al riquadro con lo stesso numero. Quando entrambi sono in fiore, raggiungi la bandiera.",
    ],
    deepRules: [
      '头上的号码是携带的花粉。每次只能带一份，再碰另一朵花会替换。',
      'The number above you is your pollen. You can carry only one. Another flower replaces it.',
      '頭上が運ぶ花粉の番号。持てるのは一つ。別の花で交換。',
      '머리 위 번호가 꽃가루예요. 하나만 들고 다른 꽃에서 교체돼요.',
      'Numéro en haut pour le pollen. Une seule charge, remplacée à chaque fleur.',
      'Die Zahl oben zeigt die Pollen. Nur eine Sorte, andere Blüten ersetzen sie.',
      'El número encima indica el polen. Solo llevas uno y otra flor lo sustituye.',
      'O número indica o pólen. Só cabe um e outra flor o substitui.',
      "Số trên đầu chỉ phấn hoa đang mang. Chỉ mang được một loại. Chạm hoa khác sẽ đổi phấn.",
      "Başındaki sayı taşıdığın poleni gösterir. Tek çeşit taşıyabilirsin. Başka çiçeğe uğrarsan polen değişir.",
      "Angka di atas kepala menunjukkan serbuk sari yang dibawa. Hanya satu jenis yang muat. Bunga lain akan menggantinya.",
      "頭上的號碼是攜帶的花粉。每次只能帶一份，再碰另一朵花會替換。",
      "Номер над головой показывает, чью пыльцу вы несёте. Можно нести только одну порцию. Другой цветок заменит её.",
      "Il numero sopra la testa indica il polline trasportato. Puoi portarne un solo tipo. Se tocchi un altro fiore, lo sostituisci.",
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
  function refresh() {
    if (canvas.getAttribute('aria-description') !== t('keys')) canvas.setAttribute('aria-description', t('keys'));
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
    $('undo').disabled = !edits.canUndo || !!app.noUndo?.();
    $('redo').disabled = !edits.canRedo || !!app.noUndo?.();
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
      b.append(element('small', stars(book.stars[k] || 0)));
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
    const places = [
      [72, 364],
      [299, 377],
      [533, 363],
      [70, 204],
      [307, 213],
      [540, 203],
      [74, 49],
      [306, 53],
      [541, 54],
    ];
    const next = [
      [0, 1],
      [1, 2],
      [3, 4],
      [4, 5],
      [6, 7],
      [7, 8],
      [0, 3],
      [1, 4],
      [2, 5],
      [3, 6],
      [4, 7],
      [5, 8],
    ];
    const combos = [
      [0, 1],
      [0, 2],
      [1, 2],
    ];
    function edge(d, a, b) {
      return d.links.find(([i, j]) => (i === a && j === b) || (i === b && j === a));
    }
    function season(d, s, to, inherit) {
      return d.cycle ? ((s.season || 0) + (inherit === d.need[to] ? 1 : 2)) % 3 : 0;
    }
    function carrier(d, a, b, phase = 0) {
      return (edge(d, a, b)[2] + phase) % 3;
    }
    function allowed(d, s, p, pair) {
      const e = edge(d, s.at, p);
      return (
        !!e &&
        pair.includes(carrier(d, s.at, p, s.season)) &&
        pair.includes(d.need[p]) &&
        (s.inherit < 0 || pair.includes(s.inherit))
      );
    }
    function spare(s) {
      if (s.swapped || !s.path.length || !index(s.reserve,3) || s.reserve === s.inherit) return;
      const inherit = s.reserve;
      return {...s, inherit, heir: inherit, pair:[inherit], reserve:null, swapped:true};
    }
    function visitLand(d, s, k) {
      let pollen = s.pollen ?? -1,
        mask = s.mask;
      if (!d.bloom) return { mask: mask | ((1 << k) & d.mask), pollen };
      const j = d.bloom.indexOf(k);
      if (j >= 0) pollen = j;
      if (pollen >= 0 && d.beds[pollen] === k) {
        mask |= 1 << k;
        pollen = -1;
      }
      return { mask, pollen };
    }
    function route(d, s) {
      const work = [{ ...s, path: [] }],
        used = new Set();
      while (work.length) {
        const v = work.shift(),
          key = [v.at, v.inherit, v.mask, v.season || 0, v.pollen ?? -1].join(':');
        if (used.has(key)) continue;
        used.add(key);
        if (v.at === 8 && v.mask === d.mask) return v.path;
        for (let k = 0; k < 9; k++)
          for (let pair of combos)
            if (allowed(d, v, k, pair))
              for (let inherit of pair) {
                let { mask, pollen } = visitLand(d, v, k);
                const phase = season(d, v, k, inherit);
                work.push({
                  at: k,
                  mask,
                  pollen,
                  inherit,
                  season: phase,
                  path: v.path.concat([{ to: k, pair, inherit, season: phase, pollen }]),
                });
              }
      }
      return null;
    }
    // Loading a draft also validates its undo and redo stacks against this same map.
    let recent;
    function plan(i, m) {
      if (recent?.i !== i || recent.m !== m) recent = { i, m, map: generate(i, m) };
      return recent.map;
    }
    function generate(i, m) {
      const r = random(77 + 615133 * i + m * 991),
        n = k => Math.floor(r() * k);
      for (let trial = 0; trial < 64; trial++) {
        let flags =
          i === 0 && !m
            ? [8]
            : m
              ? [
                  [6, 2, 8],
                  [1, 6, 8],
                  [2, 3, 8],
                  [2, 7, 8],
                ][i % 4]
              : [
                  [4, 8],
                  [5, 8],
                  [6, 8],
                  [2, 8],
                ][i % 4];
        if (m === 2)
          flags = [
            [6, 2, 5, 8],
            [1, 6, 3, 8],
            [2, 3, 7, 8],
            [1, 6, 2, 8],
            [5, 3, 7, 8],
          ][i % 5];
        const d = {
          cycle: m === 2,
          mask: flags.reduce((a, b) => a | (1 << b), 0),
          links: next.map(([a, b]) => [a, b, n(3)]),
          need: range(9, () => n(3)),
        };
        if (m === 3) {
          const pool = range(7, j => j + 1),
            take = () => pool.splice(n(pool.length), 1)[0];
          d.bloom = [take(), take()];
          d.beds = [take(), take()];
          d.mask = (1 << d.beds[0]) | (1 << d.beds[1]);
          for (let j = 0; j < 2 + (i % 2); j++) d.links.splice(n(d.links.length), 1);
          const reached = new Set([0]);
          for (let z = 0; z < 8; z++)
            for (let [a, b] of d.links)
              if (reached.has(a) || reached.has(b)) {
                reached.add(a);
                reached.add(b);
              }
          if (reached.size !== 9) continue;
        }
        if (i === 0 && !m) {
          d.links[0][2] = 0;
          d.need[1] = 1;
          d.links[6][2] = 1;
          d.need[3] = 2;
        }
        const path = route(d, { at: 0, inherit: -1, mask: 0 });
        if (path && (m !== 3 || (path.length >= 6 && path.length <= 13))) return { ...d, par: path.length };
      }
      throw Error('no migration');
    }
    const adjacent = (a, b) => !!edge({ links: next }, a, b);
    return { places, plan, route, allowed, edge, adjacent, carrier, season, visitLand, spare };
  })();
  const app = (() => {
    let D;
    const types = ['hook', 'puff', 'float'],
      cols = ['#be7548', '#799f70', '#598e9e'];
    function glyph(x, y, k, z = 1) {
      at(
        x,
        y,
        () => {
          if (!k) {
            line('M-14 17L-5 -8C0 -26 25 -15 15 1L8 5', ink, 8);
            line('M-14 17L-5 -8C0 -26 25 -15 15 1L8 5', '#e5a069', 4);
          }
          if (k === 1) {
            for (let j = -2; j <= 2; j++)
              at(
                0,
                4,
                () => {
                  line('M0 0V-20', '#5e744e', 2.6);
                  ellipse(0, -21, 3.6, 7, white, ink, 1.4);
                },
                j * 0.55,
              );
            line('M0 4l2 14', ink, 3);
            leaf(0, 12, 0.4, 0.84);
          }
          if (k === 2) {
            ellipse(0, -5, 17, 13, '#9ecdd1', ink, 2);
            line('M-22 8q7 4 14 0t15 0t15 0M-16 16q7 4 14 0t15 0', cols[2], 3);
            line('M-10 -8l6 -4', white, 3);
          }
        },
        0,
        z,
      );
    }
    function deer(x, y, z = 1) {
      at(
        x,
        y,
        () => {
          for (let j of [-1, 1]) {
            at(
              j * 13,
              -18,
              () => {
                line('M0 0V-21L-7 -30M-1 -13L9 -23', ink, 4);
              },
              j * 0.33,
            );
            at(j * 19, -13, () => ellipse(2, -5, 7, 15, '#eab27a', ink, 2), j * 0.94);
          }
          path('M-22 -2Q-23 -26 -1 -25Q20 -26 22 -2Q20 25 -4 22Q-23 20 -22 -2', '#e1a76a', ink, 2);
          ellipse(1, 11, 15, 10, '#fff0cc', null);
          eye(-9, 1, 3.5);
          eye(10, 1, 3.5);
          ellipse(1, 8, 5, 3, ink, null);
          for (let j = -1; j <= 1; j++) dot(j * 6, -13 + abs(j) * 3, 1.9, white);
        },
        0,
        z,
      );
    }
    function seed(x, y, z, a = 0) {
      at(
        x,
        y,
        () => {
          path(
            'M-19 4Q-18 -11 5 -24C6 -10 25 -10 20 7Q17 26 -2 22Q-20 19 -19 4',
            mix(-1, -17, 6, 22, '#f5d390', '#ce8754'),
            ink,
            2.4,
          );
          leaf(5, -20, 0.76, 0.74);
          leaf(4, -20, 0.63, -1.1);
          eye(-7, 3, 3.1);
          eye(8, 3, 3.1);
          line('M-3 10q5 5 8 0', ink, 1.5);
        },
        a,
        z,
      );
    }
    function draw() {
      const phase = U.demo ? S.phases?.[U.index] || 0 : U.future ? future() : S.season || 0;
      const origin = U.future ? S.to : S.at;
      for (let [a, b, k] of D.links) {
        k = (k + phase) % 3;
        const [x, y] = M.places[a],
          [X, Y] = M.places[b],
          picked = !U.future && S.to !== null && [a, b].includes(S.at) && [a, b].includes(S.to),
          ready = a === origin || b === origin;
        const r = (x + X) / 2,
          s = (y + Y) / 2;
        line(
          chain([
            [x, y],
            [X, Y],
          ]),
          picked ? ink : ready ? cols[k] : '#d6c8ad',
          k === 2 ? 12 : 5,
          k === 1 ? [9, 7] : [],
        );
        if (k === 2)
          line(
            chain([
              [x, y],
              [X, Y],
            ]),
            '#a8d2d1',
            6,
          );
        circle(r, s, 22, picked ? '#ffdc90' : white, ready ? ink : '#baa184', 1.9);
        glyph(r, s, k, 0.82);
        if (!k) deer(r + 34, s + 5, 0.52);
        else if (k === 1)
          line(
            chain([
              [r - 49, s - 8],
              [r - 28, s - 8],
              [r - 38, s - 11],
            ]),
            green,
            1.9,
          );
        if (picked)
          arrow(
            linear(M.places[S.at][0], M.places[S.to][0], 0.71),
            linear(M.places[S.at][1], M.places[S.to][1], 0.71),
            Math.atan2(M.places[S.to][1] - M.places[S.at][1], M.places[S.to][0] - M.places[S.at][0]),
            0.71,
          );
      }
      if ((book.trail || U.demo || U.done) && S.path.length > 0)
        dotDash(
          [0, ...S.path.slice(0, U.demo ? U.index : S.path.length)].map(k => M.places[k]),
          green,
          3,
        );
      M.places.forEach(([x, y], j) => {
        const k = D.need[j],
          focus = S.to === j;
        if (focus) ellipse(x, y, 57, 45, '#f9e29f', ink, 2);
        ellipse(x, y + 3, 48, 32, '#ead5a1', ink, 1.8);
        ellipse(x, y - 3, 48, 30, ['#f0d09a', '#cbdb9b', '#b5dcda'][k], ink, 2.2);
        leaf(x - 31, y + 6, 0.56, -0.7);
        leaf(x - 32, y + 8, 0.51, 0.5);
        glyph(x + 8, y - 2, k, 1);
        if (mode === 3) {
          const source = D.bloom.indexOf(j),
            bed = D.beds.indexOf(j),
            idx = max(source, bed),
            tint = idx ? blue : red;
          if (source !== -1) {
            flower(x - 34, y - 21, 1.22, idx ? '#96c4d1' : '#eeab94');
            badge(x - 34, y - 21, idx + 1, tint);
          }
          if (bed !== -1) {
            box(x + 22, y + 2, 39, 37, 10, white, tint, 3);
            if ((S.mask & (1 << j)) !== 0) mark(x + 41, y + 21, true, 15);
            else label(x + 41, y + 21, idx + 1, 23, tint);
          }
          if (j === S.at && S.pollen >= 0 && !U.busy)
            badge(x - 12, y - 44, S.pollen + 1, S.pollen ? blue : red);
        } else if (S.mask & (1 << j)) mark(x + 43, y + 19, true, 14);
        else if (D.mask & (1 << j)) medal(x + 42, y + 20, 16);
        if (j === 8) flag(x + 27, y - 10, 0.58);
        if (j === origin && !U.busy) seed(x - 12, y - 5, 1.16);
      });
      if (U.busy) {
        const a = U.demo ? (S.path[U.index - 1] ?? 0) : S.at,
          b = U.demo ? S.path[U.index] : S.to;
        let [x, y] = M.places[a],
          [X, Y] = M.places[b],
          p = ease(U.time / 780),
          k = M.carrier(D, a, b, phase);
        const xx = linear(x, X, p),
          yy = linear(y, Y, p) - sin(pi * p) * (k === 1 ? 45 : 21);
        if (!k) deer(xx, yy + 11, 0.92);
        else glyph(xx, yy + (k === 1 ? -41 : 6), k, 0.86);
        seed(xx, yy - 12, 0.89, p * 2 * pi);
      }
      for (let k = 0; k < 3; k++)
        choice(
          110 + 200 * k,
          475,
          S.pair.includes(k),
          () => {
            if (!U.busy && !U.done && S.reserve === k)
              circle(-41,1,38,null,'#387c9d',4);
            if (S.heir === k) circle(-41, 1, 34, null, gold, 6);
            glyph(-41, 2, k, 1.26);
            fitText(30, 1, t(types[k]), 20, 79);
            if (S.inherit === k) mark(64, -28, true, 13);
            if (
              !U.future &&
              S.to !== null &&
              [M.carrier(D, S.at, S.to, phase), D.need[S.to]].includes(k) &&
              !S.pair.includes(k)
            )
              medal(-68, -24, 13);
          },
          174,
          90,
        );
    }
    const future = () => M.season(D, S, S.to, S.heir);
    function forecast() {
      if (S.to === null || S.pair.length !== 2 || !M.allowed(D, S, S.to, S.pair)) {
        flash('match');
        return;
      }
      U.future = !U.future;
      refresh();
      request();
    }
    function down(x, y) {
      if (U.future) {
        U.future = false;
        return;
      }
      if (U.done) return;
      if (y >= 425) {
        const k = clamp(round((x - 110) / 200), 0, 2);
        mutate(() => {
          if (S.pair.includes(k)) S.heir = k;
          else {
            if (S.pair.length === 2)
              S.pair.splice(S.pair.indexOf(S.inherit >= 0 ? S.pair.find(v => v !== S.inherit) : S.heir), 1);
            S.pair.push(k);
            S.heir = k;
          }
        });
        return;
      }
      let j = M.places.findIndex(([X, Y]) => dist(x, y, X, Y) < 68);
      if (j < 0) {
        const e = D.links.find(
          ([a, b]) =>
            [a, b].includes(S.at) &&
            dist(x, y, (M.places[a][0] + M.places[b][0]) / 2, (M.places[a][1] + M.places[b][1]) / 2) < 42,
        );
        if (e) j = e.find(n => n !== S.at);
      }
      if (j >= 0 && M.edge(D, S.at, j))
        mutate(() => {
          S.to = j;
        });
      else flash('guide');
    }
    function swap() {
      const next = M.spare(S);
      if (U.busy || U.future || done() || !next) return;
      mutate(() => { S = next; });
    }
    function hint() {
      const alt = M.spare(S);
      let h = M.route(D, S)?.[0];
      if (!h && alt && M.route(D,alt)?.length) {
        flash('switchTip');
        return;
      }
      if (h)
        clue(() => {
          U.future = false;
          S.to = h.to;
          S.pair = h.pair;
          S.heir = h.inherit;
        });
      else flash('dead');
    }
    const done = () => S.at === 8 && S.mask === D.mask;
    function finish() {
      summary(S.path.length <= D.par ? 3 : S.path.length <= D.par + 2 ? 2 : 1, '');
    }
    function go() {
      if (done()) {
        finish();
        return;
      }
      if (S.to === null || S.pair.length !== 2 || !M.allowed(D, S, S.to, S.pair)) {
        flash(
          S.inherit >= 0 && S.to !== null && S.pair.length === 2 && !M.allowed(D, S, S.to, S.pair)
            ? 'dead'
            : 'guide',
        );
        return;
      }
      U.future = false;
      U.time = 0;
      U.busy = true;
    }
    function replay() {
      U = { busy: true, demo: true, index: 0, time: 0 };
      refresh();
      request();
    }
    function step(dt) {
      if (!U.busy) return;
      U.time += dt;
      if (U.time < 800) return true;
      if (U.demo) {
        U.index++;
        U.time = 0;
        if (U.index >= S.path.length) {
          U = { done: done() };
          refresh();
          return;
        }
        return true;
      }
      U.busy = false;
      mutate(() => {
        S.phases ??= [];
        S.phases.push(S.season || 0);
        const result = M.visitLand(D, S, S.to);
        S.mask = result.mask;
        S.pollen = result.pollen;
        S.season = future();
        if (!S.swapped) S.reserve = S.pair.find(k => k !== S.heir);
        S.inherit = S.heir;
        S.at = S.to;
        S.to = null;
        S.path.push(S.at);
        S.pair = [S.inherit];
      });
      if (done()) {
        U.done = true;
        finish();
      } else if (!M.route(D, S)) {
        const alt = M.spare(S);
        flash(alt && M.route(D,alt) ? 'switchTip' : 'dead');
      }
    }
    function seasonal() {
      panel(t('mode2'), seasonal);
      sheet.append(element('p', t('seasonRule')), grid(2));
    }
    let target;
    const keyPlace = () => target ?? S.to ?? S.at;
    return {
      resetCursor() { target = undefined; },
      key(k) {
        if (U.busy) {
          if (k !== 'escape' || !U.demo) return false;
          U = { done: done() };
          refresh();
          return true;
        }
        if (done()) {
          if (k !== ' ') return false;
          useTool(0);
        } else if (U.future) {
          if (k !== 'escape' && k !== ' ' && k !== 'f') return false;
          forecast();
        } else if (k === 'f' && mode === 2) forecast();
        else if (k === 'b') swap();
        else if (k === 'home') target = S.at;
        else if (k === 'h') {
          useTool(2);
          target = S.to;
        } else if (k === ' ') keys.playAt(...M.places[keyPlace()]);
        else if (/^[1-3]$/.test(k)) keys.playAt(110 + 200 * (Number(k) - 1), 474);
        else {
          const j = keyPlace(), x = j % 3, y = Math.floor(j / 3);
          if (k === 'arrowleft') target = j - Number(x > 0);
          else if (k === 'arrowright') target = j + Number(x < 2);
          else if (k === 'arrowup') target = j + 3 * Number(y < 2);
          else if (k === 'arrowdown') target = j - 3 * Number(y > 0);
          else return false;
        }
        return true;
      },
      keyArt() {
        if (U.future || done()) return;
        keyRing(...M.places[keyPlace()], false, 43);
        for (let i = 0; i < 3; i++) keyMark(41 + 200 * i, 444, i + 1, S.pair.includes(i));
      },
      modes: 3,
      specialLevels: seasonal,
      label: () => (mode === 2 ? t('mode2') + ' ' + (level + 1) + '/30' : null),
      menu() {
        sheet.append(button(t('mode2'), seasonal));
      },
      help() {
        sheet.append(element('p', t('seasonRule')), element('p', t('switchTip')));
      },
      initial: (i, m) => ({
        ...base(i, m),
        season: 0,
        pollen: -1,
        phases: [],
        at: 0,
        path: [],
        mask: 0,
        inherit: -1,
        heir: -1,
        pair: [],
        to: null,
      }),
      valid(s, i, m) {
        if (!validLevel(s, i, m) || !index(s.at, 9) || !index(s.mask, 512) ||
            !Array.isArray(s.path) || (s.path.at(-1) ?? 0) !== s.at ||
            !Array.isArray(s.pair) || s.pair.length > 2 || !s.pair.every(k => index(k, 3)) ||
            new Set(s.pair).size !== s.pair.length ||
            !(s.inherit === -1 || index(s.inherit, 3)) ||
            !(s.heir === -1 || index(s.heir, 3)) ||
            (s.pair.length ? !s.pair.includes(s.heir) : s.heir !== -1) ||
            (s.swapped !== undefined && typeof s.swapped !== 'boolean') ||
            (s.reserve != null && (!index(s.reserve,3) || s.reserve === s.inherit || !s.path.length || s.swapped)) ||
            (s.season !== undefined && !index(s.season, 3)) ||
            (s.pollen !== undefined && ![-1, 0, 1].includes(s.pollen)) ||
            (s.phases !== undefined && !(Array.isArray(s.phases) &&
              s.phases.length <= s.path.length && s.phases.every(v => index(v, 3))))) return false;
        // A pollination map can omit paths that exist in the other modes.
        const d = M.plan(i, m);
        if (s.to !== null && (!index(s.to, 9) || !M.edge(d, s.at, s.to))) return false;
        let land = { mask: 0, pollen: -1 }, at = 0;
        for (const next of s.path) {
          if (!index(next, 9) || !M.edge(d, at, next)) return false;
          land = M.visitLand(d, land, next);
          at = next;
        }
        return s.mask === land.mask && (s.pollen === undefined || s.pollen === land.pollen);
      },
      restore() {
        D = M.plan(level, mode);
        S.season ??= 0;
        S.phases ??= [];
        if (S.pollen === undefined) {
          S.pollen = S.path.reduce((v, k) => M.visitLand(D, v, k), { mask: 0, pollen: -1 }).pollen;
        }
        U.done = done();
      },
      draw,
      down,
      step,
      go,
      hint,
      status: () =>
        (mode === 2 ? ['Ⅰ', 'Ⅱ', 'Ⅲ'][U.future ? future() : S.season] + ' · ' : '') +
        t('gen') +
        ' ' +
        S.path.length +
        ' / ' +
        D.par,
      tip: () =>
        t(
          done()
            ? 'complete'
            : !U.future && S.reserve != null && S.path.length === 1 && S.to === null ? 'switchTip'
            : mode === 3
              ? S.to !== null && S.pair.length === 2
                ? 'keepOne'
                : S.pollen >= 0
                  ? 'deepRules'
                  : 'deepGuide'
              : U.future
                ? 'look'
                : mode === 2 && S.pair.length === 2
                  ? 'phase'
                  : S.to !== null && S.pair.length === 2 && M.allowed(D, S, S.to, S.pair)
                    ? 'keepOne'
                    : S.to === null
                      ? 'guide'
                      : 'match',
        ),
      tools: () =>
        done()
          ? [['replay', replay, false, U.busy || !S.path.length]]
          : [
              [
                'trail',
                () => {
                  book.trail = !book.trail;
                  commit();
                },
                book.trail,
              ],
              mode === 2 ? ['forecast', forecast, U.future, U.busy] : ['mode2', seasonal, false, U.busy],
              gainTool(),
              ['bud',swap,S.reserve != null,U.busy || U.future || !M.spare(S)],
            ],
      busy: () => U.busy,
      disabled: () => U.busy,
      button: () => (done() ? 'done' : 'seed'),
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
      if (s.at !== 8) return 0;
      const d = M.plan(s.i, s.m);
      if (s.mask !== d.mask) return 0;
      return s.path.length <= d.par ? 3 : s.path.length <= d.par + 2 ? 2 : 1;
    },
  });
  const resumeMode = !F && index(book.mode, app.modes || 2) ? book.mode : 0;
  visit(index(level, app.limit?.(resumeMode) || count) ? level : 0, resumeMode);
  fit();
})();
