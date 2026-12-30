/* Boopland · 恐龙的脚步是西瓜 */
(() => {
  'use strict';
  const slug = 'melon-foley',
    count = 24;
  const text = {
    markClip: "拖过帧编号选段，可循环试听或补录。|Drag over frame numbers to loop or punch in.|番号をなぞり、ループ試聴や部分録音。|번호를 드래그해 구간 반복이나 부분 녹음을 해요.|Glissez sur les numéros pour écouter ou doubler un extrait.|Über Bildnummern ziehen, um eine Passage zu üben.|Arrastra por los números para repetir o grabar un tramo.|Arraste pelos números para repetir ou gravar um trecho.|Kéo qua số khung hình để lặp hoặc thu một đoạn.|Tekrar veya kayıt için kare numaralarını sürükle.|Seret nomor bingkai untuk ulang atau rekam bagian.|拖過影格編號選段，可循環試聽或補錄。|Проведи по номерам для повтора или дозаписи.|Scorri sui numeri per ripetere o incidere una parte.".split("|"),
    trimClip: "循环试听，跟录补声。点帧编号取消选段。|Loop or record here. Tap a frame number to clear.|ループ試聴や部分録音。番号をタップで解除。|구간 반복 또는 녹음. 번호를 탭해 해제.|Écoute ou doublage en boucle. Un numéro annule la sélection.|Abschnitt abhören oder aufnehmen. Bildnummer hebt Auswahl auf.|Repite o graba aquí. Toca un número para quitar la selección.|Repita ou grave aqui. Toque num número para cancelar.|Lặp hay thu đoạn này. Chạm số khung để bỏ chọn.|Tekrarla veya kaydet. Seçimi silmek için numaraya dokun.|Ulang atau rekam di sini. Ketuk nomor untuk batal.|循環試聽，跟錄補聲。點影格編號取消選段。|Повтори или запиши. Нажми на номер для отмены.|Ripeti o registra qui. Tocca un numero per annullare.".split("|"),
    loop: "循环|Loop|ループ|반복|Boucle|Loop|Bucle|Repetir|Lặp|Döngü|Ulang|循環|Цикл|Ripeti".split("|"),
    punch: "补录|Dub|追録|덧녹음|Doubler|Dub|Doblar|Dublar|Thu bù|Dublaj|Sulih|補錄|Дубль|Doppia".split("|"),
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
      "1–6 选道具，左右键移画格，上下键选轨，空格放上或擦除。R 跟录，Q 放大，S 半速，T 切换轻重。 回车确认，Z 撤销，Y 重做，Esc 取消。",
      "Choose a prop with 1–6. Left and right change frames, up and down change tracks. Space adds or removes a sound. R records, Q zooms, S toggles half speed and T changes the attack. Enter confirms. Z undoes, Y redoes and Esc cancels.",
      "1〜6で道具、左右でコマ、上下でトラックを選び、スペースで音を置く・消す。Rで録音、Qで拡大、Sで半速、Tで強弱を変更。 Enterで決定、Zで戻す、Yでやり直す、Escで中止。",
      "1–6으로 도구를 골라요. 좌우로 프레임, 위아래로 트랙을 바꾸고 스페이스로 소리를 놓거나 지워요. R은 녹음, Q는 확대, S는 절반 속도, T는 강약이에요. Enter로 확인, Z로 실행 취소, Y로 다시 실행, Esc로 취소해요.",
      "1–6 choisissent un objet. Gauche et droite changent d’image, haut et bas de piste. Espace pose ou retire un son. R enregistre, Q agrandit, S passe à mi-vitesse et T règle la force. Entrée valide, Z annule, Y rétablit et Échap interrompt le geste.",
      "1–6 wählen Gegenstände, links und rechts das Bild, oben und unten die Spur. Leertaste setzt oder löscht einen Klang. R nimmt auf, Q vergrößert, S halbiert das Tempo und T ändert die Stärke. Enter bestätigt, Z macht rückgängig, Y stellt wieder her, Esc bricht ab.",
      "1–6 eligen el objeto, izquierda y derecha el fotograma, arriba y abajo la pista. Espacio pone o quita el sonido. R graba, Q amplía, S cambia a media velocidad y T ajusta la fuerza. Intro confirma, Z deshace, Y rehace y Esc cancela.",
      "1–6 escolhem o objeto, esquerda e direita o quadro, cima e baixo a faixa. Espaço adiciona ou remove o som. R grava, Q amplia, S troca a velocidade e T ajusta a força. Enter confirma, Z desfaz, Y refaz e Esc cancela.",
      "1–6 chọn đạo cụ, trái phải đổi ô, lên xuống đổi hàng. Phím cách thêm hoặc xóa âm. R thu âm, Q phóng to, S giảm nửa tốc độ, T đổi lực gõ. Enter xác nhận, Z hoàn tác, Y làm lại, Esc hủy thao tác.",
      "1–6 ile eşya, sağ ve sol ile kare, yukarı ve aşağı ile sıra seç. Boşluk sesi ekler veya siler. R kaydeder, Q büyütür, S yarı hıza geçer, T vuruş gücünü değiştirir. Enter onaylar, Z geri alır, Y yineler, Esc iptal eder.",
      "1–6 memilih benda, kiri dan kanan memilih bingkai, atas dan bawah memilih baris. Spasi memasang atau menghapus bunyi. R merekam, Q memperbesar, S mengubah kecepatan, T mengatur kekuatan. Enter untuk konfirmasi, Z untuk urung, Y untuk ulangi, Esc untuk batal.",
      "1–6 選道具，左右鍵移畫格，上下鍵選軌，空白鍵放上或擦除。R 跟錄，Q 放大，S 半速，T 切換輕重。 Enter 確認，Z 復原，Y 重做，Esc 取消。",
      "1–6 выбирают предмет, влево и вправо — кадр, вверх и вниз — дорожку. Пробел добавляет или убирает звук. R записывает, Q увеличивает, S меняет скорость, T меняет силу удара. Enter подтверждает, Z отменяет, Y возвращает, Esc прерывает действие.",
      "1–6 scelgono l’oggetto, destra e sinistra il fotogramma, su e giù la traccia. Spazio mette o toglie il suono. R registra, Q ingrandisce, S dimezza la velocità e T regola la forza. Invio conferma, Z annulla, Y ripristina ed Esc interrompe.",
    ],
    title: [
      '恐龙的脚步是西瓜',
      'Watermelon Footsteps',
      '恐竜の足音はスイカ',
      '공룡의 발소리는 수박',
      'Les pas du dinosaure',
      'Dino mit Melonenschritten',
      'Pisadas de sandía',
      'Passos de melancia',
      "Bước chân dưa hấu",
      "Karpuz adımları",
      "Langkah Semangka",
      "恐龍的腳步是西瓜",
      "Арбузные шаги",
      "Passi d’anguria",
    ],
    desc: [
      '拍西瓜、抖湿布，把脚步和水花拖到无声电影里，放映你的拟音版。',
      'Thump a melon and shake a wet cloth. Drag footsteps and splashes into a silent film and play your own cut.',
      'スイカを叩いて濡れ布を振ろう。足音と水しぶきを無声映画に重ねて上映！',
      '수박을 치고 젖은 천을 흔들어 무성 영화에 발걸음과 물소리를 넣어요.',
      'Tapez sur une pastèque et secouez un chiffon mouillé pour bruiter les pas et les éclaboussures du film muet.',
      'Klopfe auf eine Melone und schüttle ein nasses Tuch. Vertone den Stummfilm mit Schritten und Spritzern.',
      'Golpea una sandía y agita un paño húmedo. Pon pasos y salpicaduras en la película muda.',
      'Bata na melancia e sacuda o pano molhado. Dê passos e respingos ao filme mudo.',
      "Vỗ dưa hấu, giũ khăn ướt. Kéo tiếng bước chân và nước bắn vào phim câm rồi chiếu thử bản lồng tiếng của bạn.",
      "Karpuza vur, ıslak bezi silkele. Adım ve su seslerini sessiz filme sürükle, sonra kendi seslendirdiğin filmi izle.",
      "Tepuk semangka dan kibaskan kain basah. Seret bunyi langkah dan cipratan air ke film bisu, lalu putar hasilnya.",
      "拍西瓜、抖溼布，把腳步和水花拖到無聲電影裡，放映你的擬音版。",
      "Хлопните по арбузу и встряхните мокрую тряпку. Перенесите звуки шагов и брызг в немой фильм и посмотрите, что вышло.",
      "Batti sull’anguria e scuoti un panno bagnato. Trascina passi e spruzzi nel film muto, poi guardalo con i tuoi effetti sonori.",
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
    save: ['收藏', 'Keep', '保存', '저장', 'Garder', 'Sichern', 'Guardar', 'Salvar', "Lưu", "Sakla", "Simpan", "收藏", "В альбом", "Salva"],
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
      "Khi hoàn tất, chọn “Lưu” để thêm vào bộ sưu tập.",
      "Çalışman bitince buraya eklemek için “Sakla”ya dokun.",
      "Setelah selesai, pilih “Simpan” untuk menaruh karyamu di sini.",
      "完成作品後，點收藏就能留在這裡。",
      "Завершив работу, нажмите «В альбом», чтобы она появилась здесь.",
      "Quando hai finito, tocca “Salva” per aggiungere qui la tua creazione.",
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
      '幼崽版',
      'Tiny feet',
      '子ども版',
      '아기 편',
      'Petits pas',
      'Kleine Füße',
      'Pasitos',
      'Passinhos',
      "Khủng long con",
      "Yavru",
      "Anak dino",
      "幼崽版",
      "Детёныш",
      "Cucciolo",
    ],
    variant: [
      '为同一幕重新拟音，给幼崽配轻盈的脚步。',
      'Cut a lighter set of footsteps for the same scenes.',
      '同じ場面を軽い足音に。',
      '같은 장면에 가벼운 발소리를 입혀요.',
      'Redoublez la scène avec des pas légers.',
      'Vertone dieselbe Szene mit leichten Schritten.',
      'Vuelve a doblar la escena con pasos suaves.',
      'Refaça a cena com passos mais leves.',
      "Làm lại âm thanh cho cảnh cũ. Lần này, cho khủng long con những bước chân nhẹ hơn.",
      "Aynı sahneyi bu kez yavru dinozorun hafif adımlarıyla seslendir.",
      "Isi ulang suara adegan yang sama dengan langkah ringan si anak dinosaurus.",
      "為同一幕重新擬音，給幼崽配輕盈的腳步。",
      "Озвучьте ту же сцену заново. Подберите лёгкие шаги для малыша.",
      "Rifai i suoni della stessa scena con passi leggeri per il cucciolo.",
    ],
    guide: [
      '点道具试听，再点画格。西瓜配脚印，晚两格抖湿布。',
      'Tap a prop, then a frame. Melon for a stomp, wet rag two frames later.',
      '道具を聞いてコマに置く。足にスイカ、2コマ後に布。',
      '도구를 듣고 칸에 놓아요. 수박 발소리 두 칸 뒤 젖은 천!',
      'Touchez un objet puis une case. Pastèque pour le pas, linge deux cases après.',
      'Erst Requisite, dann Bild antippen. Melone zum Stampfen, Lappen zwei Bilder später.',
      'Toca un objeto y un cuadro. Sandía al pisar, trapo dos cuadros después.',
      'Toque no objeto e no quadro. Melancia ao pisar, pano dois quadros depois.',
      "Chạm vào đạo cụ để nghe thử rồi chạm vào ô hình. Vỗ dưa hấu ở dấu chân và giũ khăn ướt sau đó hai ô.",
      "Önce sesini duymak için bir eşyaya, sonra bir kareye dokun. Ayak izine karpuzu, iki kare sonrasına ıslak bezi koy.",
      "Ketuk benda untuk mendengar bunyinya, lalu ketuk bingkai. Pasang semangka di jejak kaki dan kain basah dua bingkai setelahnya.",
      "點道具試聽，再點畫格。西瓜配腳印，晚兩格抖溼布。",
      "Нажмите на предмет, чтобы послушать звук, а затем на кадр. Поставьте арбуз на след лапы, а через два кадра — мокрую тряпку.",
      "Tocca un oggetto per sentirne il suono e poi un fotogramma. Metti l’anguria sull’orma e il panno bagnato due fotogrammi dopo.",
    ],
    extra: [
      '足印、浪花、断枝、叶片、气流是动作点。拖动画格移位，点同一道具的画格可擦除。两行可以叠声。',
      'Foot, spray, twig, leaf and breeze mark cues. Drag to move, tap the same prop to erase. Layer two tracks.',
      '足跡・水・枝・葉・風が合図。ドラッグで移動、同じ道具で消す。2段で音を重ねよう。',
      '발·물·가지·잎·바람에 맞춰요. 끌어 옮기고 같은 도구로 지워요. 두 줄로 겹쳐요.',
      'Pied, eau, branche, feuille et vent donnent les repères. Glissez pour déplacer, même objet pour effacer. Deux pistes.',
      'Fuß, Wasser, Zweig, Blatt und Wind markieren Einsätze. Ziehen versetzt, dasselbe Objekt löscht. Zwei Spuren.',
      'Pie, agua, rama, hoja y viento son pistas. Arrastra para mover, toca con el mismo objeto para borrar. Dos pistas.',
      'Pé, água, galho, folha e vento marcam ações. Arraste para mover e repita o objeto para apagar. Duas faixas.',
      "Dấu chân, nước bắn, cành gãy, lá và gió đánh dấu lúc phát tiếng. Kéo âm thanh sang ô khác. Chạm vào ô có cùng đạo cụ để xóa. Hai hàng có thể phát cùng lúc.",
      "Ayak izi, su, kırık dal, yaprak ve rüzgâr seslerin yerini gösterir. Sesleri başka kareye sürükle. Aynı eşyanın olduğu kareye dokunarak sil. İki sırayı üst üste çalabilirsin.",
      "Jejak kaki, cipratan, ranting patah, daun, dan angin menandai saat bunyi muncul. Seret untuk memindahkannya atau ketuk bingkai berisi benda yang sama untuk menghapusnya. Kedua baris bisa berbunyi bersamaan.",
      "足印、浪花、斷枝、葉片、氣流是動作點。拖曳畫格移位，點同一道具的畫格可擦除。兩行可以疊聲。",
      "След, брызги, сломанная ветка, лист и ветер показывают, где нужен звук. Перетащите его на другой кадр. Нажмите на кадр с тем же предметом, чтобы убрать звук. Две дорожки можно наложить друг на друга.",
      "Orme, spruzzi, rami spezzati, foglie e vento indicano dove mettere i suoni. Trascinali per spostarli. Tocca il fotogramma con lo stesso oggetto per cancellarlo. Le due tracce si possono sovrapporre.",
    ],
    rules: [
      '放映按质感和时机评星。跟录时看红线点道具，盲放时点画面揭晓。',
      'Play rates timing and texture. Several mixes work. Blind play hides props until you tap.',
      '再生で質感とタイミングを採点。複数の組み合わせが有効。目隠し再生はタップで公開。',
      '재생 시 타이밍과 질감을 봐요. 여러 조합이 가능해요. 가리기는 화면을 눌러 공개해요.',
      'Le timing et la texture comptent. Plusieurs mix possibles. Touchez pour révéler les objets cachés.',
      'Zeitpunkt und Klang zählen. Mehrere Lösungen. Beim Blindspiel tippen zum Aufdecken.',
      'Se valora el tiempo y la textura. Varias mezclas sirven. Toca para revelar los objetos ocultos.',
      'Valem tempo e textura. Há várias soluções. Toque para revelar os objetos escondidos.',
      "Khi chiếu phim, sao tùy vào âm sắc và thời điểm. Khi thu trực tiếp, chạm đạo cụ theo vạch đỏ. Khi ẩn đạo cụ, chạm vào phim để xem lại.",
      "Yıldızlar sesin türüne ve zamanlamaya bağlı. Kayıtta kırmızı çizgiyi izleyip eşyalara dokun. Gizli gösterimde eşyaları görmek için filme dokun.",
      "Bintang dinilai dari jenis bunyi dan ketepatan waktunya. Saat merekam, ketuk benda mengikuti garis merah. Ketuk film untuk menampilkan benda yang tersembunyi.",
      "放映按質感和時機評星。跟錄時看紅線點道具，盲放時點畫面揭曉。",
      "Звёзды зависят от тембра и точности попадания в кадр. При записи нажимайте на предметы по красной линии. Если предметы скрыты, коснитесь фильма, чтобы их увидеть.",
      "Le stelle dipendono dal timbro e dal momento in cui suona ogni oggetto. Quando registri, segui la linea rossa. Se gli oggetti sono nascosti, tocca il film per rivelarli.",
    ],
    blind: ['盲放', 'Blind', '目隠し', '가리기', 'Caché', 'Blind', 'Oculto', 'Oculto', "Ẩn đồ", "Gizle", "Sembunyi", "盲放", "Скрыть", "Nascondi"],
    sound: ['有声', 'Sound', '音あり', '소리', 'Son', 'Ton', 'Sonido', 'Som', "Có tiếng", "Ses açık", "Suara", "有聲", "Со звуком", "Audio"],
    mute: ['静音', 'Muted', '消音', '음소거', 'Muet', 'Stumm', 'Silencio', 'Mudo', "Tắt tiếng", "Sessiz", "Senyap", "靜音", "Без звука", "Muto"],
    show: [
      '点画面揭晓道具',
      'Tap to reveal the props',
      'タップして道具を見る',
      '눌러서 도구 공개',
      'Touchez pour révéler',
      'Zum Aufdecken tippen',
      'Toca para revelar',
      'Toque para revelar',
      "Chạm vào phim để hiện đạo cụ.",
      "Eşyaları görmek için filme dokun.",
      "Ketuk film untuk melihat bendanya.",
      "點畫面揭曉道具",
      "Коснитесь фильма, чтобы увидеть предметы.",
      "Tocca il film per vedere gli oggetti.",
    ],
    swap: [
      '检查红色的动作点，试试换个道具或移动一格。',
      'Check the red cues. Swap a prop or move it by one frame.',
      '赤い合図の道具やタイミングを変えてみよう。',
      '빨간 표시의 도구나 타이밍을 바꿔 보세요.',
      'Vérifiez les repères rouges. Changez d’objet ou décalez-le.',
      'Prüfe rote Stellen. Wechsle das Objekt oder verschiebe es.',
      'Cambia el objeto o mueve un cuadro en los puntos rojos.',
      'Troque o objeto ou mova um quadro nos pontos vermelhos.',
      "Xem dấu đỏ. Thử đổi đạo cụ hoặc dịch âm thanh một ô.",
      "Kırmızı işaretlere bak. Eşyayı değiştir veya sesi bir kare kaydır.",
      "Periksa tanda merah. Ganti benda atau geser bunyi satu bingkai.",
      "檢查紅色的動作點，試試換個道具或移動一格。",
      "Проверьте красные метки. Смените предмет или сдвиньте звук на кадр.",
      "Guarda i segni rossi. Cambia oggetto o sposta il suono di un fotogramma.",
    ],
    heavy: ['重脚步', 'Stomp', '重い足', '쿵쿵', 'Pas lourd', 'Stampfen', 'Pisotón', 'Pisada', "Bước nặng", "Ağır adım", "Langkah berat", "重腳步", "Тяжёлый шаг", "Passi pesanti"],
    light: ['轻脚步', 'Tiptoe', '軽い足', '살금살금', 'Pas léger', 'Trippeln', 'Puntillas', 'Passo leve', "Bước nhẹ", "Hafif adım", "Langkah ringan", "輕腳步", "Лёгкий шаг", "Passi leggeri"],
    depth: [
      '第一行近声，第二行远声。点动作小图可逐格试听，拖到另一行改变远近。',
      'Near on top, distant below. Tap a cue to listen. Drag between tracks to change depth.',
      '上は近く、下は遠く。合図で試聴、段を移して距離変更。',
      '위는 가까이, 아래는 멀리. 표시를 눌러 듣고 줄을 옮겨 거리를 조절해요.',
      'Proche en haut, loin en bas. Touchez pour écouter et changez de piste pour la distance.',
      'Oben nah, unten fern. Einsatz antippen zum Hören, für Abstand Spur wechseln.',
      'Cerca arriba, lejos abajo. Toca para oír y arrastra entre pistas.',
      'Perto em cima, longe embaixo. Toque para ouvir e arraste entre faixas.',
      "Hàng trên là âm gần, hàng dưới là âm xa. Chạm vào biểu tượng để nghe một ô, kéo sang hàng kia để đổi khoảng cách.",
      "Üst sıradaki ses yakın, alttaki uzak gelir. Tek kareyi dinlemek için simgeye dokun. Sesi öbür sıraya sürükleyerek uzaklığı değiştir.",
      "Baris atas untuk suara dekat, bawah untuk suara jauh. Ketuk ikon untuk mendengar satu bingkai. Seret ke baris lain untuk mengubah jaraknya.",
      "第一行近聲，第二行遠聲。點動作小圖可逐格試聽，拖到另一行改變遠近。",
      "Сверху звук ближе, снизу дальше. Коснитесь значка, чтобы послушать кадр. Перетащите звук в другой ряд, чтобы изменить расстояние.",
      "In alto i suoni sono vicini, in basso lontani. Tocca un simbolo per ascoltare un fotogramma. Trascina il suono sull’altra riga per cambiare distanza.",
    ],
    record: ['跟录', 'Live', '実演', '실시간', 'Direct', 'Live', 'En vivo', 'Ao vivo', "Thu âm", "Kaydet", "Rekam", "跟錄", "Запись", "Registra"],
    live: [
      '倒数结束后，跟着红线点道具。已有声音会保留，第二次叠在远轨。',
      'After the count, tap props at the red line. Existing clips stay. Overdub on the far track.',
      '合図の後、赤線に合わせ道具を押そう。音がある所は下段へ。',
      '카운트 후 빨간 선에 맞춰 눌러요. 기존 소리 위에 먼 트랙으로 겹쳐요.',
      'Après le décompte, touchez les objets au trait rouge. Superposez sur la piste lointaine.',
      'Nach Countdown passend zur roten Linie tippen. Vorhandene Töne bleiben, neue kommen auf die Fernspur.',
      'Tras la cuenta, toca objetos al paso de la línea roja. Superpón en la pista lejana.',
      'Após a contagem, toque nos objetos na linha vermelha. Sobreponha na faixa distante.',
      "Hết đếm ngược, chạm đạo cụ theo vạch đỏ. Âm cũ vẫn còn. Lần thu sau sẽ thêm vào hàng âm xa.",
      "Geri sayım bitince kırmızı çizgiyi izleyip eşyalara dokun. İlk sesler kalır. İkinci kayıt uzak ses sırasına eklenir.",
      "Usai hitung mundur, ketuk benda mengikuti garis merah. Suara yang ada tetap tersimpan. Rekaman kedua masuk ke baris suara jauh.",
      "倒數結束後，跟著紅線點道具。已有聲音會保留，第二次疊在遠軌。",
      "После отсчёта нажимайте на предметы, следя за красной линией. Уже записанные звуки останутся. Второй слой попадёт на дальнюю дорожку.",
      "Dopo il conto alla rovescia, tocca gli oggetti seguendo la linea rossa. I suoni già presenti restano. Il secondo strato va sulla traccia lontana.",
    ],
    take: [
      '拟音已落到画格上。可拖动微调，或再跟录一层。',
      'Take placed. Drag to adjust or record another layer.',
      '録音完了。微調整か重ね録りを。',
      '녹음 완료. 끌어 조정하거나 덧녹음해요.',
      'Prise posée. Ajustez ou superposez une piste.',
      'Aufnahme fertig. Verschieben oder zweite Spur aufnehmen.',
      'Toma lista. Ajusta o graba otra capa.',
      'Gravação feita. Ajuste ou sobreponha outra camada.',
      "Âm thanh đã vào đúng ô thu. Kéo để chỉnh hoặc thu thêm một lớp.",
      "Sesler karelere yerleşti. Sürükleyerek ayarla veya bir kat daha kaydet.",
      "Bunyi sudah masuk ke tiap bingkai. Seret untuk menyesuaikan atau rekam satu lapisan lagi.",
      "擬音已落到畫格上。可拖曳微調，或再跟錄一層。",
      "Звуки записаны по кадрам. Передвиньте их или запишите ещё один слой.",
      "I suoni sono nei fotogrammi. Trascinali per regolarli o registra un altro strato.",
    ],
    deep: ['双主角', 'Duet', '二人組', '두 주인공', 'Duo', 'Duo', 'Dúo', 'Dupla', "Hai vai chính", "İki başrol", "Dua tokoh", "雙主角", "Дуэт", "Due attori"],
    deepGuide: [
      '两只恐龙相向而行。大龙配上轨 Ⅰ，幼崽配下轨 Ⅱ。照格内动作配音，两轨都要合拍。',
      'Match the big feet on track I and little feet on II. Follow the cues in each cell. Both tracks count.',
      '大きい恐竜は上段Ⅰ、子どもは下段Ⅱ。各コマの印を見て両方を合わせよう。',
      '큰 공룡은 위 Ⅰ, 아기는 아래 Ⅱ. 칸의 표시에 맞춰 두 줄 모두 소리를 넣어요.',
      'Grand dinosaure en haut I, petit en bas II. Suivez les indices des cases sur les deux pistes.',
      'Großer Dino auf Spur I, kleiner auf II. Folge den Zeichen in den Feldern beider Spuren.',
      'El grande en la pista I y el pequeño en la II. Sigue las marcas de ambas pistas.',
      'Grande na faixa I, pequeno na II. Siga as marcas nas duas faixas.',
      "Hai chú khủng long đi về phía nhau. Hàng Ⅰ cho con lớn, hàng Ⅱ cho con nhỏ. Nhìn dấu trong ô để đặt âm thanh cho cả hai.",
      "İki dinozor birbirine doğru yürüyor. Üst sıra Ⅰ büyüğün, alt sıra Ⅱ yavrunun. Her iki sırada da karelerin içindeki hareketleri seslendir.",
      "Dua dinosaurus berjalan saling mendekat. Baris Ⅰ untuk yang besar, baris Ⅱ untuk anaknya. Cocokkan bunyi dengan tanda di kedua baris.",
      "兩隻恐龍相向而行。大龍配上軌 Ⅰ，幼崽配下軌 Ⅱ。照格內動作配音，兩軌都要合拍。",
      "Динозавры идут навстречу друг другу. Верхняя дорожка Ⅰ для большого, нижняя Ⅱ для малыша. Подберите звуки к меткам на обеих дорожках.",
      "I dinosauri si vengono incontro. La traccia Ⅰ in alto è per il grande, la Ⅱ in basso per il cucciolo. Segui i simboli dei fotogrammi su entrambe.",
    ],
    deepRules: [
      '跟录时点恐龙选声轨，绿虚线标出正在录的角色。可分两遍录，放映后红线停在首个错位。',
      'Tap a dinosaur to choose the live track. Green dashes show the actor. Try two passes. Playback stops on the first miss.',
      '恐竜をタップして録る段を選択。緑の破線が目印。二度に分けて録音でき、最初のずれで停止。',
      '공룡을 눌러 녹음할 줄을 정해요. 초록 점선이 선택을 보여요. 두 번 나눠 녹음해요.',
      'Touchez un dinosaure pour enregistrer sa piste soulignée en vert. Deux prises possibles. Retour au premier écart.',
      'Dino antippen, um die grün markierte Spur aufzunehmen. Zwei Durchgänge möglich. Halt beim ersten Fehler.',
      'Toca un dinosaurio para grabar su pista verde. Haz dos pasadas. Se marca el primer fallo.',
      'Toque no dinossauro para gravar a faixa verde. Faça duas tomadas. A linha marca o primeiro erro.',
      "Khi thu, chạm vào khủng long để chọn hàng. Nét đứt xanh chỉ nhân vật đang thu. Có thể thu hai lượt. Chiếu xong, vạch đỏ dừng ở chỗ lệch đầu tiên.",
      "Kayıtta sırayı seçmek için dinozora dokun. Yeşil kesikli çizgi seçili karakteri gösterir. İki kez kayıt yapabilirsin. Gösterim bitince kırmızı çizgi ilk hatada durur.",
      "Saat merekam, ketuk dinosaurus untuk memilih baris. Garis putus-putus hijau menunjukkan tokoh yang direkam. Kamu bisa merekam dua kali. Usai pemutaran, garis merah berhenti di kesalahan pertama.",
      "跟錄時點恐龍選聲軌，綠虛線標出正在錄的角色。可分兩遍錄，放映後紅線停在首個錯位。",
      "При записи нажмите на динозавра, чтобы выбрать дорожку. Зелёный пунктир отмечает его. Можно записать в два приёма. После показа красная линия укажет первую ошибку.",
      "Durante la registrazione tocca il dinosauro per scegliere la traccia. Il tratteggio verde indica il personaggio attivo. Puoi registrare in due passate. Alla fine la linea rossa indica il primo errore.",
    ],
    zoom: [
      '放大后点上方整条时间尺，快速移到要改的七格。',
      'Zoom in, then tap the full ruler to move the seven-frame window.',
      '拡大後は目盛りで七コマの位置を変更。',
      '확대 후 눈금을 눌러 일곱 칸을 옮겨요.',
      'Touchez la règle pour déplacer les sept cases agrandies.',
      'Skala antippen, um sieben vergrößerte Bilder zu verschieben.',
      'Toca la regla para mover los siete cuadros ampliados.',
      'Toque na régua para mover os sete quadros ampliados.',
      "Sau khi phóng to, chạm thước thời gian phía trên để chuyển đến nhóm bảy ô cần chỉnh.",
      "Büyüttükten sonra düzenlemek istediğin yedi kareye geçmek için üstteki zaman çizgisine dokun.",
      "Setelah memperbesar, ketuk garis waktu di atas untuk membuka tujuh bingkai yang ingin diedit.",
      "放大後點上方整條時間尺，快速移到要改的七格。",
      "При увеличении нажмите на верхнюю шкалу времени, чтобы перейти к нужным семи кадрам.",
      "Dopo lo zoom tocca la linea del tempo in alto per mostrare i sette fotogrammi da modificare.",
    ],
    pace: [
      '½ 可切换半速跟录和放映，声音本身保持原速。',
      '½ toggles slow recording and playback. Prop sounds stay intact.',
      '½で録音と再生を半速に。道具音はそのまま。',
      '½로 녹음·재생을 반속으로 바꿔요. 효과음은 그대로예요.',
      '½ ralentit la prise et le film, sans changer les sons.',
      '½ halbiert das Tempo, nicht den Klang.',
      '½ ralentiza película y toma sin alterar los sonidos.',
      '½ reduz a velocidade sem mudar os sons.',
      "Chọn ½ để thu hoặc chiếu chậm một nửa. Tốc độ từng âm không đổi.",
      "½ ile kayıt ve gösterimi yarı hıza al. Seslerin kendi hızı değişmez.",
      "Pilih ½ untuk merekam dan memutar film dengan kecepatan separuh. Bunyi tetap diputar pada kecepatan aslinya.",
      "½ 可切換半速跟錄和放映，聲音本身保持原速。",
      "Кнопка ½ вдвое замедляет запись и показ. Сами звуки не замедляются.",
      "Usa ½ per registrare o guardare il film a metà velocità. I singoli suoni mantengono la velocità originale.",
    ],
    tone: [
      '放好道具后点画面中的符号。＝原声，−轻敲，＋重拍。',
      'After placing a prop tap its badge. = natural, − light, + heavy.',
      '配置後に印を押す。＝通常、−軽く、＋強く。',
      '배치 후 기호를 눌러요. = 기본, − 약하게, + 강하게.',
      'Touchez le signe après la pose. = normal, − léger, + fort.',
      'Nach Platzierung Zeichen antippen. = normal, − sanft, + kräftig.',
      'Toca el signo al colocar. = normal, − suave, + fuerte.',
      'Toque no sinal. = normal, − leve, + forte.',
      "Đặt đạo cụ rồi chạm vào ký hiệu trên phim. ＝ âm gốc, − gõ nhẹ, ＋ vỗ mạnh.",
      "Eşyayı yerleştirince filmdeki simgeye dokun. ＝ özgün ses, − hafif vuruş, ＋ sert vuruş.",
      "Setelah memasang benda, ketuk simbol di film. ＝ bunyi asli, − ketukan pelan, ＋ pukulan keras.",
      "放好道具後點畫面中的符號。＝原聲，−輕敲，＋重拍。",
      "Добавьте предмет и нажмите на значок в кадре. ＝ исходный звук, − слабый удар, ＋ сильный удар.",
      "Dopo aver inserito un oggetto tocca il simbolo sul film. ＝ suono originale, − colpo lieve, ＋ colpo forte.",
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
    const shortcuts = t('keys') + ' [ … ] ' + t('markClip');
    if (canvas.getAttribute('aria-description') !== shortcuts) canvas.setAttribute('aria-description', shortcuts);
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
    const plan = (i, m) => {
      if (m === 2) {
        const near = plan(i, 0).map(([f, k]) => [f, k, 0]);
        const far = plan((7 * i + 1) % 24, 0).map(([f, k]) => [13 - f, k, 1]);
        if (!far.some(([f]) => near.some(([v]) => v === f))) far.push([near[0][0], 0, 1]);
        return [...near, ...far].sort((a, b) => a[0] - b[0]);
      }
      const cards = [
        [0, 1],
        [0, 0, 1],
        [0, 2, 3],
        [4, 0, 1, 4],
        [0, 3, 0, 1],
        [2, 0, 2, 0],
        [4, 2, 3, 1],
        [2, 3, 0, 1, 4],
      ];
      let list = cards[i % 8].slice();
      if (i >= 8 && i < 16) list.unshift(i % 2 ? 2 : 4);
      if (i >= 16) {
        list.unshift(i % 2 ? 3 : 4);
        list.push(i % 2 ? 2 : 0);
      }
      const start = [3, 1, 0][Math.floor(i / 8)];
      let f = start;
      return list.map((k, j) => {
        if (j) f += k === 1 || list.length >= 6 ? 2 : list.length < 4 ? 4 : 2 + ((i + j) % 2);
        return [f, k];
      });
    };
    const rank = (k, p, m) => {
      const a = [m ? [2, 4, 5] : [0, 2, 5], [1, 3], [5, 2, 0], [3, 4, 1], [4, 3]][k];
      return a.includes(p) ? (a[0] === p || (k === 2 && p === 2) || (k === 3 && p === 4) ? 1 : 0.78) : 0.2;
    };
    function judge(s) {
      const cues = plan(s.i, s.m),
        taken = new Set();
      const grades = cues.map(([f, k, lane]) => {
        let best = 0,
          id = -1;
        s.lanes.forEach((l, j) =>
          l.forEach((p, x) => {
            const slot = j * 14 + x;
            if (p < 0 || taken.has(slot) || (lane != null && lane !== j)) return;
            const v = rank(k, p, lane ?? s.m) * (x === f ? 1 : abs(x - f) === 1 ? 0.64 : 0);
            if (v > best) {
              best = v;
              id = slot;
            }
          }),
        );
        taken.add(id);
        return best;
      });
      const scores = [0, 1]
        .map(j => grades.filter((_, k) => cues[k][2] === j))
        .map(a => (a.length ? a.reduce((u, v) => u + v) / a.length : 1));
      const ratio =
        grades.reduce((a, b) => a + b) / grades.length -
        max(0, s.lanes.flat().filter(p => p !== -1).length - cues.length - 2) * 0.046;
      const score = ratio >= 0.86 ? 3 : ratio >= 0.64 ? 2 : ratio >= 0.42 ? 1 : 0;
      return {
        grades,
        ratio,
        scores,
        stars: min(score, min(...scores) < 0.39 ? 0 : min(...scores) < 0.72 ? 2 : 3),
      };
    }
    function windowStart(f) {
      return clamp(round(f) - 3, 0, 7);
    }
    function frameAt(x, head = 0, zoom = false) {
      return head + clamp(round((x - (zoom ? 58 : 37)) / (zoom ? 84 : 42)), 0, zoom ? 6 : 13);
    }
    function timbre(n) {
      return n === 1 ? [0.54, 1.16] : n === 2 ? [1.21, 0.84] : [1, 1];
    }
    function clip(a,b) {
      return [min(a,b),max(a,b)];
    }
    function punchFrame(f,[first,last]) {
      return f < first - .45 || f >= last + 1 ? -1 : clamp(round(f), first, last);
    }
    return { plan, judge, rank, windowStart, frameAt, timbre, clip, punchFrame };
  })();
  const app = (() => {
    const colors = ['#b2cc8a', '#8dc2bf', '#daa06c', '#d5b9cc', '#f4c876', '#b89070'];
    let audio,
      nodes = [];
    function quiet() {
      nodes.splice(0).forEach(n => {
        try {
          n.stop();
        } catch {}
      });
    }
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) quiet();
    });
    // Physical impact plus brief filtered noise. Each prop has its own material and attack.
    function hit(p, lane = 0, style = 0) {
      U.hit = p;
      U.pop = 1;
      U.lane = lane;
      request();
      if (book.silent) return;
      try {
        audio ??= new AudioContext();
        audio.resume().catch(() => {});
        const rate = audio.sampleRate,
          r = random(5654 + p),
          b = audio.createBuffer(1, Math.floor(rate * [0.34, 0.48, 0.2, 0.38, 0.43, 0.18][p]), rate);
        const d = b.getChannelData(0);
        let lo = 0,
          hi = 0,
          res = 0,
          last = 0;
        for (let i = 0; i < d.length; i++) {
          let s = i / rate,
            v = r() * 2 - 1;
          lo += (v - lo) * [0.044, 0.17, 0.11, 0.72, 0.076, 0.79][p];
          hi += (v - hi) * 0.048;
          if (r() < 0.0018) res = r();
          res *= 0.994;
          const tap = (start, h, k) =>
            s < start
              ? 0
              : Math.exp(-(s - start) * k) *
                sin((s - start) * (h + 48 * Math.exp(-(s - start) * 54)) * pi * 2);
          d[i] = clamp(
            [
              tap(0, 88, 14) * 0.72 + lo * Math.exp(-s * 26),
              (lo - hi) * (0.32 + res * 2.1) * Math.exp(-s * 6),
              tap(0, 480, 57) * 0.53 + tap(0.038, 355, 42) * 0.43 + lo * Math.exp(-s * 30),
              (lo - last) * (0.02 + res * 0.5) * sin((i * pi) / d.length),
              lo * sin((i * pi) / d.length) * 1.7,
              (lo - hi) * (0.8 * Math.exp(-s * 79) + (s > 0.046 ? 0.72 * Math.exp(-85 * (s - 0.046)) : 0)),
            ][p],
            -0.88,
            0.88,
          );
          last = lo;
        }
        const src = audio.createBufferSource();
        src.buffer = b;
        const [strength, pace] = M.timbre(style);
        src.playbackRate.value = pace;
        const gain = audio.createGain();
        gain.gain.value = strength * [0.72, 1.96, 0.85, 1.67, 0.74, 1.08][p] * (lane ? 0.42 : 1);
        src.connect(gain);
        gain.connect(audio.destination);
        nodes.push(src);
        src.onended = () => {
          nodes = nodes.filter(x => x !== src);
        };
        src.start();
      } catch {
        book.silent = true;
      }
    }
    function prop(x, y, p, z = 1, a = 0) {
      at(
        x,
        y,
        () => {
          if (!p) {
            ellipse(0, 2, 27, 24, mix(-10, -12, 12, 25, '#c1d888', '#83ae78'), ink, 2.4);
            for (let i = -1; i <= 1; i++)
              line(`M${i * 11} -19q${i * 18 + 3} 10 ${i * 4 - 4} 39`, '#52784e', 4.3);
            line('M-1 -19Q-5 -34 6 -32t2 5', ink, 2.9);
            line('M-18 -9l5 -5', white, 3.3);
          } else if (p === 1) {
            path('M-24 -26L12 -18Q6 2 27 13L2 24Q-8 13 -27 15Q-16 -5 -24 -26Z', '#97c8ce', ink, 2.2);
            line('M-16 -12q1 14 -5 22M4 -11q1 14 12 22M-22 10Q-6 8 6 18', '#548a93', 2);
            drop(27, -9, 0.85);
            drop(19, -21, 0.55);
          } else if (p === 2) {
            path('M-29 -6Q-14 -35 9 -14Q20 -24 28 -8L14 8Q-2 28 -26 16Z', '#bc7950', ink);
            ellipse(-8, -6, 20, 12, '#ffebc3', ink);
            ellipse(-8, -6, 12, 7, '#a87654', ink);
            line('M-19 11l6 3M2 9l5 -2', sand, 2);
          } else if (p === 3) {
            path('M-28 -22L6 -16L21 -25L27 18L14 25L-23 19Z', '#c7c5cd', ink);
            line('M-28 -22L-9 0L6 -16L12 19L21 -25M-23 19L-9 0L14 25', '#fffbe9', 3);
            shine(-18, -19, 0.8);
          } else if (p === 4) {
            path('M-30 19L-6 -5L7 7L-19 27Z', '#d2885d', ink);
            path('M-10 -7Q-2 -24 9 -27L25 -9L18 -11L25 0L8 11Z', '#edd1a1', ink);
            line('M-10 -5L6 12M-3 -10L7 -19M4 -4L12 -11M11 2L16 -3', ink, 2.3);
          } else {
            line('M-22 22L-4 1L-16 -14M-4 1L22 -22', '#75462a', 8);
            line('M-22 22L-4 1L-16 -14M-4 1L22 -22', '#d39257', 3.8);
            leaf(12, -13, 0.67, 1.3);
          }
        },
        a,
        z,
      );
    }
    function drop(x, y, z = 1) {
      at(x, y, () => path('M0 -12Q14 5 2 9Q-11 10 0 -12', '#91c2c8', ink, 1.6), 0.25, z);
    }
    function cue(x, y, k, z = 1) {
      at(
        x,
        y,
        () => {
          if (!k) {
            ellipse(-1, 4, 10, 8, ink, null);
            for (let j = -1; j <= 1; j++) dot(j * 8, -7 + abs(j) * 3, 3.2, ink);
          }
          if (k === 1) {
            drop(-5, 1, 0.86);
            drop(6, -4, 0.59);
          }
          if (k === 2) prop(0, 0, 5, 0.5);
          if (k === 3) leaf(-7, 10, 0.72, 0.51);
          if (k === 4) line('M-13 -4H6Q15 -6 8 -10M-8 2H10M-14 7H0', blue, 3);
        },
        0,
        z,
      );
    }
    function dino(x, y, z, f = 0, b = 0) {
      at(
        x,
        y,
        () => {
          const k = ['#9fbd80', '#8bc3b6', '#ecc172'][level % 3],
            darkK = ['#689062', '#579c8d', '#d48955'][level % 3];
          for (let j = 0; j < 5; j++)
            at(
              -99 + 21 * j,
              -36 - j * j * 4.35,
              () => path('M-13 0Q-3 -36 11 -1Z', darkK, ink, 2),
              -0.55,
              0.95,
            );
          at(17, -22, () => box(-16, -21, 36, 42, 13, darkK, ink, 2.8), 0, 1, 1 - f);
          path(
            'M-131 -55Q-84 -19 -64 -75C-51 -106 -40 -136 -10 -150C27 -172 65 -149 68 -117C105 -123 113 -79 94 -69Q76 -55 43 -58C54 -23 18 -8 -21 -14C-65 -13 -99 -22 -131 -55Z',
            mix(0, -130, 0, -10, k, darkK),
            ink,
            3.4,
          );
          path('M-6 -82Q15 -68 35 -61Q52 -29 2 -20Q-35 -21 -6 -82', '#f8dcab', null);
          line('M0 -54q11 5 25 4M-3 -40q8 4 25 4', '#b48a60', 2.1);
          at(
            -36,
            -23,
            () => {
              box(-17, -19, 39, 43, 14, k, ink, 3);
              line('M3 22l2 -5M13 20l1 -4', ink, 2);
            },
            0,
            1,
            1 + f,
          );
          path('M15 -67Q36 -45 48 -61Q57 -49 41 -45Q28 -40 12 -52', k, ink, 2.3);
          for (let j = 0; j < 3; j++) dot(-52 + j * 12, -55 - (j % 2) * 11, 4 + j, '#d1db9f');
          eye(19, -114, 8.2, b > 0.77);
          ellipse(5, -98, 12, 5, pink, null);
          dot(84, -102, 2.5, ink);
          line('M52 -89Q56 -77 70 -85', ink, 2.7);
          path('M39 -153L65 -141L70 -134L61 -128L11 -144Z', '#eb9e68', ink, 2.6);
          path('M-19 -152Q19 -194 47 -147L56 -140Q14 -157 -19 -152', '#d89252', ink, 2.7);
          line('M-1 -157l8 -4', white, 3);
        },
        0,
        z,
        z * (1 - 0.1 * b),
      );
    }
    const startCell = () => (!book.zoom ? 0 : U.busy ? M.windowStart(max(0, U.f)) : (U.head ?? 0));
    const frameX = i => (book.zoom ? 58 + 84 * (i - startCell()) : 37 + 42 * i);
    function film(f, blind) {
      const x = 111 + f * 31,
        events = M.plan(level, mode),
        ground = mode ? 194 : 191;
      box(9, 8, 602, 229, 22, '#f9f1dd', '#a58360', 3);
      for (let j = 0; j < 27; j++) for (let y of [16, 223]) box(21 + j * 21.5, y, 15, 7, 2, '#bd9b70', null);
      line('M25 195Q293 190 591 198', '#a98865', 2.6);
      let b = 0;
      for (let [time, k, lane] of events) {
        if (lane === 1) continue;
        let xx = time * 31 + 115,
          p = f - time;
        if (k === 0) b = max(b, 1 - abs(p) * 1.6);
        if (k === 1) {
          ellipse(xx - 29, 196, 58, 11, '#add2cf', ink, 1.7);
          if (abs(p) < 2)
            for (let j = 0; j < 5; j++) drop(xx - 75 + j * 20, 163 - 11 * sin(j) + 14 * p * p, 0.8);
        } else if (k === 2 || k === 3)
          prop(xx + 15, 180 - 21 * max(0, 1 - abs(p)), k === 2 ? 5 : 3, 0.54, p * 0.3);
        else if (k === 4) cue(xx - 8, 101, k, 1.7);
      }
      shadow(x, 197, 77, 11);
      if (mode === 2) {
        const kid = 528 - f * 32,
          pulse = events.find(([t, k, l]) => l === 1 && abs(t - f) < 0.56);
        line('M26 116Q313 112 587 116', '#ceaf7c', 1.8);
        shadow(kid, 116, 43, 5);
        at(kid, 112, () => dino(0, 0, 0.46, sin((f * pi) / 2) * 0.44, pulse ? 0.9 : 0), 0, -1, 1);
        if (pulse) cue(kid + 48, 96, pulse[1], 1.09);
        dino(x, 205, 0.54, sin((f * pi) / 2) * 0.53, b);
        if (!blind) {
          badge(43, 63, 'Ⅱ', S.track === 1 ? green : ink);
          badge(570, 172, 'Ⅰ', S.track === 0 ? green : ink);
          if (!U.busy || U.record) line(S.track ? 'M31 118H580' : 'M31 210H580', green, 2.5, [6, 6]);
        }
      } else dino(x, ground, mode ? 0.67 : 0.85, sin((f * pi) / 2) * 0.52, b);
      if (blind) {
        fitText(310, 373, t('show'), 29, 546);
        return;
      }
      if (U.record) {
        const wait = Math.ceil((U.clip?.[0] ?? 0) - U.f);
        badge(47, 47, wait > 0 ? wait : '●', red);
        if (wait > 0) {
          circle(310, 120, 40, white, red, 3);
          label(310, 123, wait, 43, red);
        }
      }
      if (U.pop > 0 && U.hit !== undefined) {
        const xx = x > 310 ? x - 136 : x + 122,
          yy = U.busy ? 84 - (1 - U.pop) * 18 : 132 - (1 - U.pop) * 12;
        at(
          xx,
          yy,
          () => {
            ellipse(0, 0, 39, 33, white, '#b99d72', 1.66);
            prop(0, 0, U.hit, 0.87, -0.1);
            for (let j = 0; j < 3; j++) at(0, 0, () => line('M0 -40v-11', ink, 2.6), j * 0.42 - 0.4);
          },
          0,
          U.lane ? 0.7 : 1,
          U.lane ? 0.7 : 1,
          min(1, U.pop * 2.1),
        );
      }
      if (!U.busy) {
        choice(224, 48, book.zoom, () => label(0, 0, book.zoom ? '1×' : '2×', 21), 76, 43);
        choice(314, 48, book.half, () => label(0, 0, '½', 25), 76, 43);
        const col = clamp(round(f), 0, 13),
          l = U.lane ?? 0;
        if (S.lanes[l][col] !== -1)
          choice(
            405,
            48,
            true,
            () => {
              prop(-20, 0, S.lanes[l][col], 0.38);
              label(13, 0, ['=', '−', '+'][S.style[l][col]], 24);
            },
            80,
            43,
          );
      }
      if (mode !== 2) fitText(f > 7 ? 95 : 529, 53, t(mode ? 'light' : 'heavy'), 21, 135);
      if (book.zoom) box(16 + 42 * startCell(), 243, 294, 40, 9, '#dfebcf', green, 2);
      if (U.clip) {
        const [a,b] = U.clip;
        box(16 + a*42,242,(b-a+1)*42,42,9,'#f8dca7',red,2.5);
        for (const end of [16+a*42,58+b*42]) dot(end,265,5,red);
      }
      for (let i = 0; i < 14; i++) {
        const X = 37 + i * 42,
          j = events.findIndex(e => e[0] === i);
        if (j >= 0 && mode !== 2) {
          circle(X, 264, 19, U.review ? (U.review[j] >= 0.75 ? '#c8e5b0' : '#f6b49f') : '#fae3a5', null);
          cue(X, 264, events[j][1], 1.08);
        } else label(X, 264, i + 1, 17, '#957b60');
      }
      for (let i = startCell(); i < startCell() + (book.zoom ? 7 : 14); i++) {
        const X = frameX(i),
          size = book.zoom ? 39 : 20;
        for (let l = 0; l < 2; l++) {
          let y = 313 + l * 57,
            p = S.lanes[l][i];
          box(
            X - size,
            y - 26,
            size * 2,
            53,
            8,
            p !== -1 ? colors[p] + '66' : l ? '#f5ebd7' : '#fff9ec',
            '#bca88e',
            1.7,
          );
          if (mode === 2) {
            const q = events.findIndex(e => e[0] === i && e[2] === l);
            if (q >= 0) {
              box(
                X - size + 1,
                y - 25,
                size * 2 - 2,
                50,
                9,
                U.review ? (U.review[q] >= 0.75 ? '#c8e5b0' : '#f6b49f') : '#f9e7b8',
                l ? blue : green,
                2,
              );
              if (p < 0) cue(X, y, events[q][1], 1.13);
              else cue(X + 10, y - 16, events[q][1], 0.57);
            }
          }
          if (p >= 0) {
            prop(X, y - 6, p, book.zoom ? 0.72 : l ? 0.46 : 0.56);
            if (S.style[l][i])
              badge(X + (book.zoom ? 28 : 12), y + 12, S.style[l][i] === 1 ? '−' : '+', blue);
            const r = random(348 + p);
            for (let j = 0; j < 15; j++) {
              let h = 2 + r() * [9, 6, 9, 7, 8, 9][p] * (p === 4 ? sin((j * pi) / 15) : 1 - j / 17);
              line(`M${X - 15 + j * 2} ${y + 17 - h / 2}v${h}`, ink, 1.55);
            }
          }
        }
      }
      const X = 37 + f * 42,
        needle = frameX(f);
      line('M' + X + ' 244V280', red, 2.4);
      if (needle >= 8 && needle < 612) line('M' + needle + ' 286V399', red, 2.4);
      dot(X, 241, 4, red);
      for (let j = 0; j < 6; j++)
        choice(
          67 + j * 97,
          469,
          j === S.p,
          () => {
            prop(0, 0, j, 1.17, U.hit === j ? -0.24 * (U.pop || 0) : 0);
          },
          87,
          102,
        );
      if (U.drag && U.drag.moved) {
        const d = U.drag,
          [lane, frame] = slot(d.x, d.y);
        if (d.y >= 280 && d.y <= 409) {
          const px = frameX(frame),
            py = 313 + 57 * lane;
          box(px - 20, py - 27, 40, 54, 8, null, green, 3);
          const action = events.find(v => v[0] === frame && (v[2] === undefined || v[2] === lane));
          choice(
            clamp(px, 97, 523),
            169,
            true,
            () => {
              prop(-47, 0, d.p, 0.88, -0.12);
              label(6, 1, (lane ? 'Ⅱ' : 'Ⅰ') + ' · ' + (frame + 1), 20);
              if (action) cue(57, 1, action[1], 1.5);
            },
            170,
            65,
          );
        } else prop(d.x, d.y - 36, d.p, 0.96, -0.18);
      }
    }
    function slot(x, y) {
      return [
        clamp(round((y - 313) / 57), 0, 1),
        M.frameAt(x, y < 284 ? 0 : startCell(), !!book.zoom && y >= 284),
      ];
    }
    function down(x, y) {
      if (!U.busy && !U.blind && y <= 82 && x >= 178 && x <= 449) {
        U.knob = true;
        const f = round(U.f ?? M.plan(level, mode)[0][0]),
          l = U.lane ?? 0;
        if (x < 269) {
          book.zoom = !book.zoom;
          U.head = M.windowStart(f);
          if (book.zoom) flash('zoom');
        } else if (x < 360) {
          book.half = !book.half;
          flash('pace');
        } else if (S.lanes[l][f] >= 0)
          mutate(() => {
            S.style[l][f] = (S.style[l][f] + 1) % 3;
            hit(S.lanes[l][f], l, S.style[l][f]);
            flash('tone');
          });
        return;
      }
      if (mode === 2 && y < 229 && !U.blind && (!U.busy || U.record)) {
        S.track = y < 118 ? 1 : 0;
        return;
      }
      if (U.record) {
        const f = M.punchFrame(U.f,U.clip ?? [0,13]);
        if (y < 409 || f < 0) return;
        const p = clamp(round((x - 67) / 97), 0, 5),
          l = mode === 2 ? S.track : S.lanes[0][f] === -1 ? 0 : 1;
        if (!U.marked) {
          remember();
          U.marked = true;
        }
        S.lanes[l][f] = p;
        S.style[l][f] = 0;
        S.p = p;
        hit(p, l);
        return;
      }
      if (U.blind) {
        quiet();
        U = {};
        return;
      }
      if (U.busy) return;
      let [l, f] = slot(x, y);
      if (y < 284) {
        if (y >= 235) U.mark = f;
        U.f = f;
        U.head = M.windowStart(f);
        if (S.lanes.some(l => l[f] >= 0))
          S.lanes.forEach((l, j) => {
            if (l[f] >= 0) hit(l[f], j, S.style[j][f]);
          });
        return;
      }
      const palette = y >= 409,
        p = palette ? clamp(round((x - 67) / 97), 0, 5) : S.lanes[l][f];
      if (p >= 0) {
        hit(p, palette ? S.track || 0 : l);
        if (palette) S.p = p;
      }
      U.drag = { x, y, X: x, Y: y, l, f, p: palette || p >= 0 ? p : S.p, palette };
    }
    function move(x, y) {
      if (U.knob) return;
      if (U.mark !== undefined) {
        U.f = M.frameAt(x);
        U.clip = M.clip(U.mark,U.f);
        U.head = M.windowStart(U.f);
        return;
      }
      const d = U.drag;
      if (!d) {
        if (!U.busy && y < 284) {
          U.f = slot(x, y)[1];
          U.head = M.windowStart(U.f);
        }
        return;
      }
      d.x = x;
      d.y = y;
      if (dist(x, y, d.X, d.Y) > 12) d.moved = true;
    }
    function up(x, y) {
      delete U.knob;
      if (U.mark !== undefined) {
        const end = M.frameAt(x);
        U.clip = end === U.mark ? null : M.clip(U.mark,end);
        delete U.mark;
        return;
      }
      let d = U.drag;
      if (!d) return;
      delete U.drag;
      const [l, f] = slot(x, y);
      if (y < 280 || y > 409) return;
      mutate(() => {
        const style = d.moved && !d.palette ? S.style[d.l][d.f] : 0;
        if (d.moved && !d.palette) S.lanes[d.l][d.f] = -1;
        const p = d.moved ? d.p : S.p;
        const erase = !d.moved && S.lanes[l][f] === p;
        S.lanes[l][f] = erase ? -1 : p;
        S.style[l][f] = style;
        U.f = f;
        U.review = null;
        if (!erase) hit(p, l, style);
      });
    }
    function record() {
      if (U.record) {
        quiet();
        U = { clip: U.clip };
        commit();
        return;
      }
      if (U.busy) return;
      try {
        if (!book.silent) {
          audio ??= new AudioContext();
          audio.resume().catch(() => {});
        }
      } catch {
        book.silent = true;
      }
      quiet();
      U = { clip: U.clip, busy: true, record: true, f: (U.clip?.[0] ?? 0) - 3, prev: -1, base: clone(S.lanes) };
      commit();
    }
    function start(blind = false) {
      quiet();
      if (U.busy || U.blind) {
        const record = U.record;
        U = { clip: U.clip };
        if (record) commit();
        request();
        refresh();
        return;
      }
      if (!book.silent)
        try {
          audio ??= new AudioContext();
          audio.resume().catch(() => {});
        } catch {
          book.silent = true;
        }
      const clip = blind && U.clip;
      U = { busy: true, blind: blind && !clip, clip, loop: !!clip, f: clip ? clip[0] : 0, prev: -1 };
      refresh();
      request();
    }
    function step(dt) {
      if (U.pop > 0) U.pop = max(0, U.pop - dt / 330);
      if (!U.busy) return U.pop > 0;
      U.f += dt / (U.record ? 440 : 231) / (book.half ? 2 : 1);
      const [begin,end] = U.clip || [0,13];
      if (U.record && U.f < begin) return true;
      if (U.loop && U.f >= end + 1) {
        U.f -= end + 1 - begin;
        U.prev = -1;
      }
      if (U.f >= end + 1) {
        if (U.record) {
          U = { clip: U.clip, f: end, head: M.windowStart(end) };
          commit();
          flash('take');
          return;
        }
        U.busy = false;
        U.f = 13;
        refresh();
        if (!U.blind) {
          let v = M.judge(S);
          U.review = v.grades;
          const j = v.grades.findIndex(g => g < 0.75);
          if (j >= 0) U.f = M.plan(level, mode)[j][0];
          U.head = M.windowStart(U.f);
          summary(v.stars, v.stars < 3 ? 'swap' : '', {
            more: () => {
              if (mode === 2)
                sheet.append(
                  element(
                    'p',
                    'Ⅰ  ' + round(v.scores[0] * 100) + '%    ·    Ⅱ  ' + round(v.scores[1] * 100) + '%',
                  ),
                );
              if (!v.stars) sheet.append(button(t('save'), () => keep()));
            },
          });
        }
        return;
      }
      if (U.prev !== Math.floor(U.f)) {
        U.prev = Math.floor(U.f);
        const tape = U.record ? U.base : S.lanes;
        tape.forEach((l, j) => {
          if (l[U.prev] >= 0) hit(l[U.prev], j, S.style[j][U.prev]);
        });
      }
      return true;
    }
    const keyFrame = () => clamp(round(U.f ?? M.plan(level, mode)[0][0]), 0, 13);
    const keyLane = () => U.editLane ?? U.lane ?? S.track ?? 0;
    return {
      key(k) {
        const i = Number(k) - 1;
        if (k === 'escape') {
          if (!U.busy && !U.blind) {
            if (!U.clip) return false;
            U.clip = null;
            refresh();
          } else start(false);
        } else if (k === 'r' && !U.blind && (!U.busy || U.record)) record();
        else if (U.blind && k === ' ') start(false);
        else if (U.blind || (U.busy && !U.record)) return false;
        else if (i >= 0 && i < 6) {
          const lane = keyLane();
          keys.playAt(67 + i * 97, 468);
          U.editLane = lane;
        } else if (k === 'arrowup' || k === 'arrowdown') {
          const lane = Number(k === 'arrowdown');
          U.editLane = U.lane = lane;
          if (mode === 2) keys.playAt(52, lane ? 96 : 158);
        } else if (U.record) return false;
        else if (k === 'arrowleft' || k === 'arrowright' || k === 'home' || k === 'end') {
          const f = k === 'home' ? 0 : k === 'end' ? 13 : clamp(keyFrame() + (k === 'arrowright' ? 1 : -1), 0, 13);
          U.f = f;
          U.head = M.windowStart(f);
        } else if (k === ' ') {
          const lane = keyLane();
          keys.playAt(frameX(keyFrame()), 313 + 57 * lane);
          U.editLane = U.lane = lane;
        } else if (k === '[' || k === ']') {
          const f = keyFrame();
          U.clip = k === '[' ? [f,f] : M.clip(U.clip?.[0] ?? f,f);
          refresh();
        } else if (k === 't' || k === 'q' || k === 's') {
          U.lane = keyLane();
          keys.playAt(k === 't' ? 405 : k === 'q' ? 224 : 314, 48);
        } else return false;
        return true;
      },
      keyArt() {
        if (U.blind || (U.busy && !U.record)) return;
        if (!U.record) keyRing(frameX(keyFrame()), 313 + 57 * keyLane(), false, book.zoom ? 24 : 18);
        for (let i = 0; i < 6; i++) keyMark(37 + i * 97, 431, i + 1, S.p === i);
      },
      initial: (i, m) => ({
        ...base(i, m),
        track: 0,
        p: m === 1 ? 2 : 0,
        style: range(2, () => Array(14).fill(0)),
        lanes: range(2, () => range(14, () => -1)),
      }),
      valid: (s, i, m) =>
        validLevel(s, i, m) && index(s.p, 6) &&
        (s.track === undefined || index(s.track, 2)) &&
        (s.style === undefined || (Array.isArray(s.style) && s.style.length === 2 &&
          s.style.every(row => Array.isArray(row) && row.length === 14 && row.every(x => index(x, 3))))) &&
        Array.isArray(s.lanes) && s.lanes.length === 2 &&
        s.lanes.every(row => Array.isArray(row) && row.length === 14 && row.every(x => x === -1 || index(x, 6))),
      restore() {
        S.track ??= 0;
        S.style ??= range(2, () => Array(14).fill(0));
      },
      help() {
        for (let k of ['zoom', 'pace', 'tone', 'markClip', 'trimClip']) sheet.append(element('p', t(k)));
      },
      draw: () => film(max(0, U.f ?? M.plan(level, mode)[0][0]), U.blind),
      step,
      down,
      move,
      up,
      leave: quiet,
      status: () =>
        U.blind ? '?' : S.lanes.flat().filter(p => p >= 0).length + ' / ' + M.plan(level, mode).length,
      tip: () =>
        t(
          U.clip && !U.record ? 'trimClip' :
          !U.busy && !U.blind && !U.review && mode === 0 && S.lanes.flat().filter(p=>p>=0).length === 1 ? 'markClip' :
          mode === 2 && !U.blind
            ? U.record
              ? 'deepRules'
              : U.review?.some(g => g < 0.75)
                ? 'swap'
                : 'deepGuide'
            : U.record
              ? 'live'
              : U.blind
                ? 'show'
                : U.review?.some(g => g < 0.75)
                  ? 'swap'
                  : mode
                    ? 'variant'
                    : level || S.lanes.flat().some(p => p >= 0)
                      ? 'depth'
                      : 'guide',
        ),
      tools: () => [
        [
          book.silent ? 'mute' : 'sound',
          () => {
            quiet();
            book.silent = !book.silent;
            if (!book.silent) hit(S.p);
            commit();
          },
        ],
        [U.clip ? 'loop' : 'blind', () => start(true), U.blind || U.loop, U.busy && !U.loop],
        [U.clip ? 'punch' : 'record', record, U.record, (U.busy && !U.record) || U.blind],
        ['save', () => keep(), false, U.blind || U.busy],
      ],
      button: () => (U.busy ? 'stop' : U.blind ? 'show' : 'play'),
      go: () => start(false),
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
    rate: s => M.judge(s).stars,
  });
  const resumeMode = !F && index(book.mode, app.modes || 2) ? book.mode : 0;
  visit(index(level, app.limit?.(resumeMode) || count) ? level : 0, resumeMode);
  fit();
})();
