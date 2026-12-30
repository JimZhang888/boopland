/* Boopland · 一拉就开演 */
(() => {
  'use strict';
  const slug = 'pull-the-show',
    count = 24;
  const text = {
    mirror: "倒拉线|Reverse|逆引き|역방향|Inverser|Rückzug|Inverso|Inverter|Kéo ngược|Ters ip|Terbalik|倒拉線|Реверс|Inverso".split("|"),
    mirrorTip: "小熊从尾到头反着读兔槽。兔低则熊高，自己槽里的偏移钉优先。|Bear reads Rabbit’s rail backwards and upside down. Bear’s own raised or lowered pins override it.|熊はウサギの溝を後ろから上下逆に読む。自分の溝の上下ピンが優先。|곰이 토끼 홈을 끝부터 반대로 읽어요. 곰의 위아래 핀이 우선해요.|L’ours suit le lapin à rebours, hauteurs inversées. Ses propres écarts priment.|Der Bär liest die Hasenspur rückwärts und kopfüber. Eigene versetzte Stifte gehen vor.|El oso lee al revés la pista del conejo e invierte alturas. Sus pines desplazados mandan.|O urso lê o coelho de trás para frente e inverte a altura. Os próprios pinos deslocados têm prioridade.|Gấu đọc rãnh thỏ từ cuối và đảo cao thấp. Chốt lệch của gấu được ưu tiên.|Ayı tavşanın oluğunu sondan ve baş aşağı okur. Kendi kaydırılmış pimleri önceliklidir.|Beruang membaca alur kelinci dari ujung, tinggi jadi rendah. Pin sendiri yang bergeser diutamakan.|小熊從尾到頭反著讀兔槽。兔低則熊高，自己槽裡的偏移釘優先。|Медведь читает паз кролика с конца и меняет верх с низом. Свои смещённые штифты важнее.|L’orso legge la guida del coniglio a ritroso e capovolta. I suoi perni spostati hanno la precedenza.".split("|"),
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
      "1–3 选纸偶，左右键选钉子，上下键升降，空格回中。4 配合左右键拉纸条。C 切换联动。 回车确认，Z 撤销，Y 重做，Esc 取消。",
      "1–3 choose a puppet. Left and right select a pin, up and down adjust it. Space centers it. Press 4 and use left and right to pull the strip. C changes the link. Enter confirms. Z undoes, Y redoes and Esc cancels.",
      "1〜3で人形、左右でピンを選択。上下で高さを変え、スペースで中央へ。4を押して左右で紙を引き、Cで連動を切り替えます。 Enterで決定、Zで戻す、Yでやり直す、Escで中止。",
      "1–3으로 인형을 고르고 좌우로 핀을 골라요. 위아래로 조절하고 스페이스로 중앙에 놓아요. 4를 누르고 좌우로 종이를 당겨요. C로 연동을 바꿔요. Enter로 확인, Z로 실행 취소, Y로 다시 실행, Esc로 취소해요.",
      "1–3 choisissent une marionnette. Gauche et droite choisissent une cheville, haut et bas la déplacent. Espace la recentre. Appuyez sur 4 puis tirez la bande avec gauche et droite. C change la liaison. Entrée valide, Z annule, Y rétablit et Échap interrompt le geste.",
      "1–3 wählen die Figur. Links und rechts wählen einen Stift, oben und unten verschieben ihn. Leertaste zentriert ihn. Mit 4 und links oder rechts am Streifen ziehen. C ändert die Kopplung. Enter bestätigt, Z macht rückgängig, Y stellt wieder her, Esc bricht ab.",
      "1–3 eligen la marioneta. Izquierda y derecha eligen un pasador, arriba y abajo lo mueven. Espacio lo centra. Pulsa 4 y usa izquierda y derecha para tirar de la tira. C cambia el vínculo. Intro confirma, Z deshace, Y rehace y Esc cancela.",
      "1–3 escolhem o boneco. Esquerda e direita escolhem o pino, cima e baixo o movem. Espaço centraliza. Pressione 4 e use esquerda e direita para puxar a tira. C muda a ligação. Enter confirma, Z desfaz, Y refaz e Esc cancela.",
      "1–3 chọn rối. Trái phải chọn chốt, lên xuống chỉnh độ cao, phím cách đưa về giữa. Nhấn 4 rồi dùng trái phải kéo dải giấy. C đổi liên kết. Enter xác nhận, Z hoàn tác, Y làm lại, Esc hủy thao tác.",
      "1–3 ile kukla seç. Sağ ve sol pimi seçer, yukarı ve aşağı hareket ettirir. Boşluk ortalar. 4’e basıp sağ ve sol ile şeridi çek. C bağlantıyı değiştirir. Enter onaylar, Z geri alır, Y yineler, Esc iptal eder.",
      "1–3 memilih boneka. Kiri dan kanan memilih pasak, atas dan bawah mengatur ketinggian. Spasi mengembalikan ke tengah. Tekan 4 lalu kiri dan kanan untuk menarik setrip. C mengubah hubungan. Enter untuk konfirmasi, Z untuk urung, Y untuk ulangi, Esc untuk batal.",
      "1–3 選紙偶，左右鍵選釘子，上下鍵升降，空白鍵回中。4 配合左右鍵拉紙條。C 切換連動。 Enter 確認，Z 復原，Y 重做，Esc 取消。",
      "1–3 выбирают куклу. Влево и вправо выбирают штырёк, вверх и вниз двигают его. Пробел возвращает его в центр. Нажмите 4 и тяните полоску влево и вправо. C меняет связь. Enter подтверждает, Z отменяет, Y возвращает, Esc прерывает действие.",
      "1–3 scelgono il personaggio. Destra e sinistra scelgono il perno, su e giù lo muovono. Spazio lo centra. Premi 4 e usa destra e sinistra per tirare la striscia. C cambia il collegamento. Invio conferma, Z annulla, Y ripristina ed Esc interrompe.",
    ],
    title: [
      '一拉就开演',
      'Pull the Show',
      '引っぱる紙芝居',
      '당기면 시작하는 극장',
      'Un théâtre à tirette',
      'Bühne am Papierstreifen',
      'Teatro de papel',
      'Teatro de puxar',
      "Kéo dải giấy, mở màn",
      "Çek, oyun başlasın",
      "Tarik dan Pentas",
      "一拉就開演",
      "Потяни за полоску",
      "Tira e va in scena",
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
      "Vẽ rãnh cho rối giấy rồi kéo dải giấy. Liệu thỏ có cúi đầu kịp để chiếc mũ bay qua?",
      "Kâğıt kuklalara oluklar çizip şeridi çek. Tavşan, şapka geçerken başını zamanında eğebilecek mi?",
      "Buat alur untuk boneka kertas lalu tarik setrip kertasnya. Bisakah kelinci merunduk saat topi melintas?",
      "給紙偶畫好滑槽，拉動一根紙條，看看兔子能不能低頭讓帽子飛過。",
      "Проложите пазы для бумажных кукол и потяните за полоску. Успеет ли зайчик пригнуться, чтобы пропустить шляпу?",
      "Disegna le guide per le marionette di carta e tira la striscia. Il coniglio abbasserà la testa in tempo per far passare il cappello?",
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
      '自由戏台',
      'Free stage',
      '自由舞台',
      '자유 무대',
      'Scène libre',
      'Freie Bühne',
      'Escena libre',
      'Palco livre',
      "Tự do",
      "Serbest",
      "Pentas bebas",
      "自由戲臺",
      "Своя сцена",
      "Scena libera",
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
      "Tự vẽ ba rãnh và kéo dải giấy để diễn vở của bạn. Lưu rồi vẫn kéo được.",
      "Üç oluğu istediğin gibi çiz ve şeridi çekerek oyununu sahnele. Kaydettikten sonra da oynatabilirsin.",
      "Buat tiga alur sesukamu lalu tarik setrip untuk mementaskan ceritamu. Setelah disimpan pun masih bisa dimainkan.",
      "畫三條任意滑槽，拉出自己的小戲。儲存後仍可操作。",
      "Проложите три паза и потяните за полоску, чтобы поставить свой спектакль. Куклами можно управлять и после сохранения.",
      "Disegna tre guide a piacere e tira la striscia per dare vita al tuo spettacolo. Puoi ancora muoverla dopo aver salvato.",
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
      "Kéo các chấm tròn để rãnh đi qua sao. Thử diễn bằng cách kéo dải giấy dưới cùng.",
      "Noktaları sürükleyerek olukları yıldızlardan geçir. Prova için en alttaki şeridi çek.",
      "Geser titik hingga alur melewati bintang. Tarik setrip paling bawah untuk latihan.",
      "拖曳圓點讓槽線穿過星星，再拉最下方紙條試演。",
      "Передвиньте точки, чтобы пазы прошли через звёзды. Для репетиции потяните за нижнюю полоску.",
      "Trascina i punti per far passare le guide per le stelle. Prova lo spettacolo tirando la striscia in basso.",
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
      "Mỗi chấm có ba nấc. Lên, giữa hoặc xuống. Thỏ tránh mũ, mèo nhảy vòng, gấu giơ chân. Kéo tới hay lui đều theo cùng một rãnh.",
      "Her nokta üstte, ortada veya altta durur. Tavşan şapkadan kaçar, kedi çemberden geçer, ayı patisini kaldırır. Şeridi iki yönde de çeksen aynı oluğu izlerler.",
      "Tiap titik punya tiga posisi, atas, tengah, atau bawah. Kelinci menghindari topi, kucing melompati lingkaran, dan beruang mengangkat kaki. Tarik maju atau mundur untuk mengikuti alur yang sama.",
      "上抬、居中、下壓各一檔。兔子讓帽子，貓咪跳圈，小熊舉爪。來回拉都按同一條槽走。",
      "Точка может быть вверху, посередине или внизу. Заяц пропускает шляпу, кот прыгает в кольцо, мишка поднимает лапу. При движении назад куклы идут по тем же пазам.",
      "Ogni punto può stare in alto, al centro o in basso. Il coniglio schiva il cappello, il gatto salta nel cerchio e l’orso alza la zampa. Tirando avanti o indietro si seguono le stesse guide.",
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
      "Khi diễn, từng động tác đều được kiểm tra. Chỗ dừng màu đỏ là chỗ lệch. Dùng ít chấm lệch khỏi giữa nhất để được ba sao.",
      "Gösteride her hareket sınanır. Kırmızı nokta kaçan yeri gösterir. Üç yıldız için en az sayıda noktayı ortadan kaydır.",
      "Saat diputar, tiap gerakan diperiksa. Titik merah menunjukkan letak kesalahan. Untuk tiga bintang, geser sesedikit mungkin titik dari tengah.",
      "放映檢查每個動作。停下的紅點就是沒對準的地方。用最少的偏移點完成演出得三星。",
      "При показе проверяется каждое движение. Красная точка отмечает промах. Для трёх звёзд сместите с середины как можно меньше точек.",
      "Lo spettacolo verifica ogni movimento. Il punto rosso indica dove hai mancato il bersaglio. Per tre stelle sposta meno punti possibile dal centro.",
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
      "Chưa kịp động tác này. Căn vào sao đỏ rồi thử lại.",
      "Bu hareket gecikti. Kırmızı yıldıza hizalayıp tekrar dene.",
      "Gerakan ini terlambat. Sejajarkan dengan bintang merah dan coba lagi.",
      "這個動作趕不上。對準紅星再試一次。",
      "Не успели. Совместите паз с красной звездой и попробуйте снова.",
      "Movimento fuori tempo. Allinea la guida alla stella rossa e riprova.",
    ],
    pull: ['拉动', 'Pull', '引く', '당기기', 'Tirer', 'Ziehen', 'Tirar', 'Puxar', "Kéo", "Çek", "Tarik", "拉動", "Тяни", "Tira"],
    points: ['偏移点', 'Moved', '移動点', '이동 점', 'Déplacés', 'Versetzt', 'Movidos', 'Movidos', "Điểm lệch", "Kaydırma", "Titik geser", "偏移點", "Сдвиги", "Spostamenti"],
    link: [
      '点熊头像切换联动。熊槽居中的点会跟猫同向或反向，省下偏移点。',
      'Tap the bear to link. Centered bear dots follow or oppose the cat, saving moved dots.',
      '熊の顔で連結。熊の中央の点は猫と同じか逆に動き、点を節約。',
      '곰 얼굴로 연결해요. 가운데 점은 고양이와 같은 방향 또는 반대로 움직여요.',
      'Touchez l’ours. Ses points centrés suivent le chat ou s’inversent pour économiser des points.',
      'Bär antippen. Mittige Punkte folgen der Katze gleich oder gegenläufig. Das spart Punkte.',
      'Toca al oso. Sus puntos centrales siguen o invierten al gato, ahorrando puntos.',
      'Toque no urso. Seus pontos centrais seguem ou invertem o gato, poupando pontos.',
      "Chạm mặt gấu để đổi liên kết. Chấm giữa trên rãnh gấu có thể đi cùng hoặc ngược hướng với mèo, nhờ vậy bớt chấm phải dịch.",
      "Bağlantıyı değiştirmek için ayıya dokun. Ayının ortadaki noktaları kediyi aynı veya ters yönde izleyebilir. Böylece daha az nokta kaydırırsın.",
      "Ketuk wajah beruang untuk mengubah hubungan. Titik tengah pada alur beruang bisa mengikuti kucing searah atau berlawanan, jadi lebih sedikit titik perlu digeser.",
      "點熊頭像切換聯動。熊槽居中的點會跟貓同向或反向，省下偏移點。",
      "Нажимайте на голову мишки, чтобы сменить связь. Точки в среднем положении могут повторять движения кота или двигаться наоборот. Так понадобится меньше сдвигов.",
      "Tocca il muso dell’orso per cambiare il collegamento. I punti centrali della sua guida possono seguire il gatto nello stesso verso o in quello opposto, risparmiando spostamenti.",
    ],
    couple: ['联动关', 'Link off', '連結なし', '연결 끔', 'Sans lien', 'Getrennt', 'Sin enlace', 'Sem elo', "Liên kết", "Bağla", "Hubungkan", "聯動關", "Связать", "Collega"],
    parallel: ['同向 ↑', 'Same ↑', '同じ ↑', '같음 ↑', 'Même ↑', 'Gleich ↑', 'Igual ↑', 'Igual ↑', "Cùng chiều ↑", "Aynı yön ↑", "Searah ↑", "同向 ↑", "Вместе ↑", "Insieme ↑"],
    inverse: ['反向 ↓', 'Oppose ↓', '逆向き ↓', '반대 ↓', 'Inverse ↓', 'Umkehr ↓', 'Inverso ↓', 'Inverso ↓', "Ngược chiều ↓", "Ters yön ↓", "Berlawanan ↓", "反向 ↓", "Наоборот ↓", "Inverso ↓"],
    deep: ['半拍戏', 'Half steps', '半拍', '반박자', 'Demi-pas', 'Halbtakt', 'Medio paso', 'Meio passo', "Nửa nhịp", "Yarım vuruş", "Setengah ketuk", "半拍戲", "Полтакта", "Mezzo tempo"],
    deepGuide: [
      '星星在两钉之间。拖左右的钉子，让槽线在中途穿星，蓝点表示实际位置。',
      'Stars fall between pins. Adjust both neighbors so the blue midpoint crosses the star.',
      '星はピンの間。両側を動かし、青い中点を合わせよう。',
      '별은 핀 사이에 있어요. 양옆을 움직여 파란 중점을 맞춰요.',
      'Étoiles entre deux points. Réglez les deux voisins pour viser avec le point bleu.',
      'Sterne zwischen zwei Stiften. Beide Nachbarn verstellen, bis der blaue Punkt trifft.',
      'Estrellas entre puntos. Ajusta ambos vecinos para que el centro azul coincida.',
      'Estrelas entre pinos. Ajuste os vizinhos para alinhar o ponto azul.',
      "Sao nằm giữa hai chốt. Kéo hai chốt hai bên cho rãnh đi qua sao ở giữa. Chấm xanh là vị trí thật.",
      "Yıldızlar iki pim arasında. Oluğu ortadaki yıldızdan geçirmek için iki yandaki pimleri sürükle. Mavi nokta gerçek konumu gösterir.",
      "Bintang ada di antara dua pasak. Geser pasak di kedua sisi agar alur melewati bintang di tengah. Titik biru menunjukkan posisi sebenarnya.",
      "星星在兩釘之間。拖左右的釘子，讓槽線在中途穿星，藍點表示實際位置。",
      "Звёзды находятся между штырьками. Двигайте штырьки по обе стороны, чтобы середина паза прошла через звезду. Синяя точка показывает реальное положение.",
      "Le stelle sono fra due perni. Sposta i perni ai lati per far passare la guida per la stella a metà strada. Il punto blu mostra la posizione reale.",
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
      "Hai sao kề nhau dùng chung một chốt. Liên kết chân gấu giúp bớt động tác nhưng cũng có thể làm lệch đoạn giữa.",
      "Komşu iki yıldız bir pimi paylaşır. Ayının patisini bağlamak hareket kazandırabilir ama iki pim arasındaki yolu da değiştirebilir.",
      "Dua bintang bersebelahan berbagi satu pasak. Menghubungkan kaki beruang menghemat gerakan, tetapi juga bisa menggeser alur di tengah.",
      "相鄰兩顆星會共用一枚釘子。熊爪聯動可省動作，也可能把中途的軌跡帶偏。",
      "У соседних звёзд общий штырёк. Связь лапы медвежонка с котом экономит движения, но может сместить середину пути.",
      "Due stelle vicine condividono un perno. Collegare la zampa dell’orso può ridurre i movimenti ma anche deviare la guida fra i perni.",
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
      "Lệch ở giữa hai chốt. Chỉnh hai bên sao đỏ, rồi kéo ngược để xem lại sao trước.",
      "Sapma iki pim arasında. Kırmızı yıldızın iki yanını ayarla ve önceki yıldızı kontrol etmek için geri çek.",
      "Alur meleset di antara pasak. Atur kedua sisi bintang merah lalu tarik mundur untuk memeriksa bintang sebelumnya.",
      "偏差在兩釘之間。試調紅星兩旁的釘子，再反拉核對上一顆。",
      "Промах между штырьками. Поправьте оба края у красной звезды и потяните назад, чтобы проверить предыдущую.",
      "L’errore è fra due perni. Regola quelli ai lati della stella rossa e tira indietro per ricontrollare la stella precedente.",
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
        (s.m === deep ? t('deep') : s.m ? t('branch') : t('menu')) +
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
    $('points').textContent = mode === 1 ? '' : stars(book.stars[pageKey()] || 0);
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
      if (m !== 1) b.append(element('small', stars(book.stars[k] || 0)));
      grid.append(b);
    }
    return grid;
  }
  function menu() {
    workshop.sync();
    if (mode === deep) return extraLevels();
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
      if (j !== d.bear) return v;
      if (s.mirror) {
        const rabbit = d.order.indexOf(0);
        return v - (1 - abs(v)) * value(s.rows[rabbit],8-p);
      }
      if (d.chapter < 2 || !s.coupling) return v;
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
        choice(44, Y, j === D.bear && !!(S.coupling || S.mirror), () => at(0, 6, () => head(D.order[j]), 0, 0.52), 64, 66);
        box(83, Y - 39, 511, 78, 15, '#f9ebd0', '#bb9568', 1.7);
        line(`M95 ${Y}H583`, '#cdac7e', 1, [5, 6]);
        const curve = chain(range(65, k => [col(k / 8), Y - 26 * M.value(v, k / 8)]));
        line(curve, '#bd9b6f', 13);
        line(curve, white, 9);
        line(curve, color, 2);
        v.forEach((q, i) => {
          circle(col(i), Y - q * 26, 8, q ? color : white, color, 2);
        });
        if (S.mirror && D.order[j] === 0) {
          const t = 8 - p;
          circle(col(t),Y-26*M.value(v,t),13,null,green,3);
          arrow(col(t),Y-26*M.value(v,t),pi,.51,green);
        }
        if (j === D.bear && (D.chapter >= 2 || S.mirror)) {
          badge(62, Y + 22, S.mirror ? '↶' : S.coupling === 1 ? '↑' : S.coupling === -1 ? '↓' : '○', S.coupling || S.mirror ? green : red);
          if (S.coupling || S.mirror)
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
      if ((S.mirror || D.chapter < 2) && x < 84 && abs(y - row(D.bear)) < 41) {
        mirror();
        return;
      }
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
    function mirror() {
      if (U.busy) return;
      mutate(() => {
        U = {};
        S.mirror = !S.mirror;
        S.coupling = 0;
      });
    }
    function couple() {
      if (!U.busy)
        mutate(() => {
          U = {};
          S.mirror = false;
          S.coupling = !S.coupling ? 1 : S.coupling === 1 ? -1 : 0;
        });
    }
    function hint() {
      const g = M.grade(S).miss[0];
      if (g)
        clue(() => {
          U = {};
          S.mirror = false;
          S.coupling = D.coupling;
          for (let j = 0; j < 3; j++)
            for (let f of [Math.floor(g[0]), Math.ceil(g[0])]) S.rows[j][f] = D.rows[j][f];
          S.p = g[0];
        });
    }
    let track = 0, peg = 0;
    return {
      resetCursor() { peg = 0; track = 0; },
      key(k) {
        if (U.busy) {
          if (k !== 'escape') return false;
          app.go();
          return true;
        }
        if (/^[1-4]$/.test(k)) track = Number(k) - 1;
        else if (k === 'm') mirror();
        else if (k === 'c' && D.chapter >= 2) couple();
        else if (k === 'h' && mode !== 1) useTool(tools.length - 1);
        else if (k === 'home' || k === 'end' || k === 'arrowleft' || k === 'arrowright') {
          peg = k === 'home' ? 0 : k === 'end' ? 8 : clamp(peg + (k === 'arrowleft' ? -1 : 1), 0, 8);
          if (track === 3) keys.playAt(103 + 60.5 * peg, 506);
        } else if (track < 3 && (k === 'arrowup' || k === 'arrowdown' || k === ' ')) {
          const old = S.rows[track][peg];
          const v = k === ' ' ? 0 : clamp(old + (k === 'arrowup' ? 1 : -1), -1, 1);
          if (v !== old) keys.playAt(103 + 60.5 * peg, row(track) - 26 * v);
        } else return false;
        return true;
      },
      keyArt() {
        const y = track === 3 ? 506 : row(track) - 26 * S.rows[track][peg];
        keyRing(103 + 60.5 * peg, y);
        for (let i = 0; i < 4; i++) keyMark(22, i === 3 ? 483 : row(i) - 26, i + 1, track === i);
      },
      initial: (i, m) => ({ ...base(i, m), coupling: 0, rows: range(3, () => range(9, () => 0)), p: 0 }),
      valid: (s, i, m) =>
        validLevel(s, i, m) &&
        (s.mirror === undefined || (typeof s.mirror === 'boolean' && !(s.mirror && s.coupling))) &&
        (s.coupling === undefined || [-1, 0, 1].includes(s.coupling)) &&
        Number.isFinite(s.p) && s.p >= 0 && s.p <= 8 &&
        Array.isArray(s.rows) && s.rows.length === 3 &&
        s.rows.every(v => Array.isArray(v) && v.length === 9 && v.every(q => [-1, 0, 1].includes(q))),
      restore() {
        S.coupling ??= 0;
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
      help: () => sheet.append(element('p', t('mirror') + ' (M) · ' + t('mirrorTip'))),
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
        ['mirror', mirror, !!S.mirror, U.busy],
        ...(mode === 1 ? [] : [gainTool()]),
      ],
      tip: () =>
        t(
          S.mirror && !U.bad ? 'mirrorTip' :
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
    rate: s => s.m === 1 ? 0 : M.grade(s).score,
  });
  const resumeMode = !F && index(book.mode, app.modes || 2) ? book.mode : 0;
  visit(index(level, app.limit?.(resumeMode) || count) ? level : 0, resumeMode);
  fit();
})();
