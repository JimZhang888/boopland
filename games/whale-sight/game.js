/* Boopland · 雾海描鲸师 */
(() => {
  'use strict';
  const slug = 'whale-sight',
    count = 30;
  const text = {
    moor: "锁定交点|Pin fix|記録|고정|Fixer|Fixieren|Fijar|Fixar|Ghim|Sabitle|Kunci|鎖定交點|Закрепить|Fissa".split("|"),
    unmoor: "解除锁定|Unpin|解除|해제|Libérer|Lösen|Soltar|Soltar|Bỏ ghim|Bırak|Lepas|解除鎖定|Снять|Sblocca".split("|"),
    relay: "只找到一个交点？锁定后换船位找另一个。|Only one fix? Pin it and move boats to find the other.|交点が一つなら記録し、船を移動して次を探そう。|교점이 하나면 고정하고 배를 옮겨 나머지를 찾아요.|Un seul point ? Fixez-le puis déplacez les bateaux.|Nur ein Punkt? Fixiere ihn und versetze die Boote.|¿Un solo cruce? Fíjalo y mueve los barcos para hallar el otro.|Só um ponto? Fixe e mova os barcos para achar o outro.|Một giao điểm? Ghim rồi dời tàu tìm điểm kia.|Tek kesişim mi? Sabitle ve diğerini bulmak için tekneleri taşı.|Satu titik? Kunci lalu pindah kapal untuk mencari titik lain.|只找到一個交點？鎖定後換船位找另一個。|Одна точка? Закрепи и смести лодки, чтобы найти вторую.|Un punto solo? Fissalo e sposta le barche per trovare l’altro.".split("|"),
    relocate: "锁定点已留在图上。移动船只找另一处。|Fix saved. Move the boats for the other fix.|交点を記録。船を動かしてもう一つを探そう。|교점 고정. 배를 옮겨 다른 교점을 찾아요.|Point fixé. Déplacez les bateaux pour trouver l’autre.|Punkt fixiert. Versetze die Boote für den zweiten.|Cruce fijado. Mueve los barcos para hallar el otro.|Ponto fixo. Mova os barcos para achar o outro.|Đã ghim. Di chuyển tàu tìm điểm kia.|Sabitlendi. Diğeri için tekneleri taşı.|Terkunci. Geser kapal untuk mencari titik lain.|鎖定點已留在圖上。移動船隻找另一處。|Точка сохранена. Перемести лодки для второй.|Punto fissato. Sposta le barche per trovare l’altro.".split("|"),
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
      "方向键移动，空格选浮标、船或相机位置。1、2 切换鲸鱼或连拍相机，Home 回到左上浮标，H 提示。 回车确认，Z 撤销，Y 重做，Esc 取消。",
      "Move with the arrows. Space chooses a buoy, boat or camera spot. 1 and 2 switch whales or cameras, Home returns to the top left buoy, H gives a hint. Enter confirms. Z undoes, Y redoes and Esc cancels.",
      "矢印で移動、スペースでブイ、船、カメラ位置を選択。1・2でクジラやカメラを切り替え、Homeで左上のブイ、Hでヒント。 Enterで決定、Zで戻す、Yでやり直す、Escで中止。",
      "방향키로 움직이고 스페이스로 부표, 배, 카메라 자리를 골라요. 1과 2로 고래나 카메라를 바꿔요. Home은 왼쪽 위 부표, H는 힌트예요. Enter로 확인, Z로 실행 취소, Y로 다시 실행, Esc로 취소해요.",
      "Déplacez-vous avec les flèches. Espace choisit une bouée, un bateau ou la position de l’appareil. 1 et 2 changent de baleine ou d’appareil. Début revient à la bouée en haut à gauche. H donne un indice. Entrée valide, Z annule, Y rétablit et Échap interrompt le geste.",
      "Pfeile bewegen den Zeiger, Leertaste wählt Boje, Boot oder Kameraposition. 1 und 2 wechseln Wal oder Kamera. Pos1 springt zur Boje oben links. H gibt einen Tipp. Enter bestätigt, Z macht rückgängig, Y stellt wieder her, Esc bricht ab.",
      "Mueve el cursor con las flechas. Espacio elige boya, barco o posición de la cámara. 1 y 2 cambian de ballena o cámara. Inicio vuelve a la boya superior izquierda. H da una pista. Intro confirma, Z deshace, Y rehace y Esc cancela.",
      "Use as setas para mover. Espaço escolhe boia, barco ou posição da câmera. 1 e 2 trocam a baleia ou câmera. Home volta à boia superior esquerda. H dá uma dica. Enter confirma, Z desfaz, Y refaz e Esc cancela.",
      "Dùng mũi tên để di chuyển, phím cách để chọn phao, thuyền hoặc vị trí máy ảnh. 1 và 2 đổi cá voi hay máy ảnh. Home về phao trên cùng bên trái. H gợi ý. Enter xác nhận, Z hoàn tác, Y làm lại, Esc hủy thao tác.",
      "Oklarla ilerle, Boşlukla şamandıra, tekne veya kamera yeri seç. 1 ve 2 balinayı veya kamerayı değiştirir. Home sol üstteki şamandıraya döner, H ipucu verir. Enter onaylar, Z geri alır, Y yineler, Esc iptal eder.",
      "Gunakan panah untuk bergerak. Spasi memilih pelampung, perahu, atau posisi kamera. 1 dan 2 mengganti paus atau kamera. Home kembali ke pelampung kiri atas. H memberi petunjuk. Enter untuk konfirmasi, Z untuk urung, Y untuk ulangi, Esc untuk batal.",
      "方向鍵移動，空白鍵選浮標、船或相機位置。1、2 切換鯨魚或連拍相機，Home 回到左上浮標，H 提示。 Enter 確認，Z 復原，Y 重做，Esc 取消。",
      "Двигайтесь стрелками. Пробел выбирает буй, лодку или место для камеры. 1 и 2 переключают китов или камеры. Home возвращает к верхнему левому буйку. H даёт подсказку. Enter подтверждает, Z отменяет, Y возвращает, Esc прерывает действие.",
      "Muoviti con le frecce. Spazio sceglie una boa, una barca o la posizione della fotocamera. 1 e 2 cambiano balena o fotocamera. Home torna alla boa in alto a sinistra. H dà un indizio. Invio conferma, Z annulla, Y ripristina ed Esc interrompe.",
    ],
    title: [
      '雾海描鲸师',
      'Whales in the Mist',
      '霧の海のクジラ観測',
      '안갯속 고래 관찰',
      'Baleines dans la brume',
      'Wale im Nebel',
      'Ballenas en la niebla',
      'Baleias na neblina',
      "Tìm cá voi trong sương",
      "Siste balina izi",
      "Jejak Paus di Kabut",
      "霧海描鯨師",
      "Киты в тумане",
      "Balene nella nebbia",
    ],
    desc: [
      '用两艘船交叉定位水柱，算上海流，在鲸下次跃起前架好相机。',
      'Cross two boats’ sight lines, factor in the current and aim your camera before the whale surfaces again.',
      '二隻の視線から潮吹きの位置を割り出し、海流を読んで次のジャンプにカメラを向けよう。',
      '두 배의 관측선을 교차해 물기둥을 찾고 해류를 읽어 고래가 다시 뛰어오를 곳에 카메라를 둬요.',
      'Croisez les visées de deux bateaux et tenez compte du courant pour photographier le prochain saut.',
      'Kreuze die Peillinien zweier Boote und beachte die Strömung, um den nächsten Sprung zu fotografieren.',
      'Cruza las líneas de dos barcos y calcula la corriente para fotografiar el próximo salto.',
      'Cruze as linhas de dois barcos e calcule a corrente para fotografar o próximo salto.',
      "Dùng hai chiếc thuyền để xác định chỗ cá voi phun nước. Tính cả dòng chảy và đặt máy ảnh trước lần cá voi nhảy lên tiếp theo.",
      "İki tekneden bakıp su sütunlarının yerini bul. Akıntıyı da hesaba katıp balina yeniden sıçramadan kamerayı kur.",
      "Gunakan dua perahu untuk menemukan semburan paus. Perhitungkan arus, lalu pasang kamera sebelum paus melompat lagi.",
      "用兩艘船交叉定位水柱，算上海流，在鯨下次躍起前架好相機。",
      "По пеленгам с двух лодок найдите фонтаны кита. Учтите течение и поставьте камеру там, где кит выпрыгнет в следующий раз.",
      "Trova gli spruzzi della balena incrociando le linee di vista di due barche. Tieni conto della corrente e prepara la foto prima del prossimo salto.",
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
    branch: ['双鲸', 'Whale pair', '二頭', '두 마리', 'Duo', 'Walduo', 'Dos ballenas', 'Duas baleias', "Cặp cá voi", "İki balina", "Dua paus", "雙鯨", "Два кита", "Due balene"],
    variant: [
      '两头鲸共享海流。切换鲸尾标记，各自测量，再一起拍。',
      'Two whales share the drift. Switch tails, measure each and shoot together.',
      '潮流は共通。尾を切り替えて二頭を測り、同時に撮影。',
      '같은 해류예요. 꼬리를 바꿔 각각 관측한 뒤 함께 찍어요.',
      'Même courant. Changez de queue, mesurez les deux puis prenez la photo.',
      'Gleiche Strömung. Flosse wechseln, beide messen und zusammen fotografieren.',
      'Misma corriente. Cambia de cola, mide ambas y toma la foto.',
      'Mesma corrente. Troque de cauda, meça as duas e fotografe.',
      "Hai chú cá voi cùng chịu một dòng chảy. Chạm biểu tượng đuôi để đo từng con rồi chụp cả hai cùng lúc.",
      "İki balina aynı akıntıda. Kuyruk simgeleriyle aralarında geçiş yap, konumlarını ayrı ayrı bul ve ikisini birlikte çek.",
      "Kedua paus terbawa arus yang sama. Pilih ikon ekor untuk mengukur posisi tiap paus, lalu foto keduanya sekaligus.",
      "兩頭鯨共享海流。切換鯨尾標記，各自測量，再一起拍。",
      "У обоих китов одно течение. Переключайтесь между значками хвостов, измерьте путь каждого и снимите обоих сразу.",
      "Le due balene seguono la stessa corrente. Cambia balena con le icone delle code, misura i due percorsi e fotografale insieme.",
    ],
    guide: [
      '点外圈两枚浮标派船，找出①②两次交点。',
      'Tap two buoys on the rim to locate crossings ① and ②.',
      '外側のブイ二つに船を派遣して交点①②を探そう。',
      '바깥 부표 두 곳에 배를 보내 교점 ①②를 찾아요.',
      'Touchez deux bouées du bord pour trouver les croisements ①②.',
      'Tippe zwei Randbojen an. Finde die Kreuzungen ①②.',
      'Toca dos boyas del borde para hallar los cruces ①②.',
      'Toque em duas boias da borda e encontre os cruzamentos ①②.',
      "Chạm hai phao ngoài rìa để đưa thuyền đến đó. Tìm hai giao điểm ① và ②.",
      "Tekneleri göndermek için kenardaki iki şamandıraya dokun. ① ve ② kesişimlerini bul.",
      "Ketuk dua pelampung di tepi untuk menempatkan perahu. Cari titik potong ① dan ②.",
      "點外圈兩枚浮標派船，找出①②兩次交點。",
      "Выберите два буйка по краям карты и отправьте к ним лодки. Найдите пересечения ① и ②.",
      "Tocca due boe sul bordo per posizionare le barche. Trova le intersezioni ① e ②.",
    ],
    extra: [
      '从②再走一次①到②，最后加上海流箭头各一格。点海面架相机。',
      'From ② repeat the move ①→②. Add one cell per current arrow. Tap to aim.',
      '②から①→②を繰り返し、潮の矢印ごとに一マス追加。海をタップ。',
      '②에서 ①→②를 반복하고 해류 화살표마다 한 칸 더. 바다를 눌러요.',
      'Depuis ② répétez ①→②, puis une case par flèche du courant. Visez en touchant.',
      'Ab ② wiederhole ①→②. Pro Strömungspfeil ein Feld dazu. Zum Zielen tippen.',
      'Desde ② repite ①→② y suma una casilla por flecha. Toca el mar.',
      'De ② repita ①→② e some uma casa por seta. Toque no mar.',
      "Từ ② đi tiếp một đoạn như từ ① đến ②. Cộng thêm một ô cho mỗi mũi tên dòng chảy, rồi chạm mặt biển để đặt máy ảnh.",
      "②’den başlayıp ① ile ② arasındaki hareketi tekrarla. Her akıntı oku için bir kare ekle. Kamerayı kurmak için denize dokun.",
      "Dari ② ulangi perpindahan ① ke ②. Tambah satu petak untuk tiap panah arus. Ketuk laut untuk menaruh kamera.",
      "從②再走一次①到②，最後加上海流箭頭各一格。點海面架相機。",
      "Из ② повторите смещение от ① к ②. Прибавьте по клетке за каждую стрелку течения. Коснитесь моря, чтобы поставить камеру.",
      "Da ② ripeti lo spostamento da ① a ②. Aggiungi una casella per ogni freccia della corrente. Tocca il mare per piazzare la fotocamera.",
    ],
    rules: [
      '岬角挡视线，两束线太平也看不清。点船再点浮标换位置。误差一格仍能入镜。',
      'Capes block sight. Shallow crossings are unclear. Tap a boat then a buoy to move. A one-cell miss still fits.',
      '岬や浅い交差角に注意。船とブイを押して移動。一マス差まで写ります。',
      '곶과 작은 교차각에 주의. 배와 부표를 눌러 이동. 한 칸 차이까지 찍혀요.',
      'Évitez caps et angles trop faibles. Touchez un bateau puis une bouée. Marge d’une case.',
      'Kaps und flache Winkel stören. Boot und dann Boje antippen. Ein Feld Abstand zählt auch.',
      'Evita cabos y ángulos pequeños. Toca un barco y otra boya. Margen de una casilla.',
      'Evite cabos e ângulos baixos. Toque no barco e na boia. Margem de uma casa.',
      "Mũi đất có thể che tầm nhìn. Hai tia quá gần song song cũng khó đo. Chạm thuyền rồi chạm phao khác để chuyển chỗ. Lệch một ô vẫn chụp được.",
      "Burunlar görüşü kapatabilir. Çizgiler neredeyse paralelse ölçüm yapılamaz. Yer değiştirmek için önce tekneye, sonra başka şamandıraya dokun. Bir kare farkla da fotoğraf çekebilirsin.",
      "Tanjung bisa menghalangi pandangan. Dua garis yang hampir sejajar juga sulit diukur. Ketuk perahu lalu pelampung lain untuk pindah. Meleset satu petak masih bisa masuk foto.",
      "岬角擋視線，兩束線太平也看不清。點船再點浮標換位置。誤差一格仍能入鏡。",
      "Мыс может закрыть обзор, а почти параллельные лучи не дадут точного пересечения. Нажмите на лодку и выберите другой буй. При ошибке в одну клетку кит ещё попадёт в кадр.",
      "I promontori possono bloccare la visuale e le linee quasi parallele rendono difficile la misura. Tocca una barca e poi un’altra boa per spostarla. Hai un margine di una casella.",
    ],
    bad: [
      '视线受阻或夹角太小，换个浮标。',
      'Blocked or too parallel. Move a boat.',
      '岬か角度が原因です。ブイを変えよう。',
      '막히거나 각이 작아요. 부표를 바꿔요.',
      'Obstacle ou angle trop faible. Changez de bouée.',
      'Sicht blockiert oder zu flach. Boje wechseln.',
      'Bloqueo o ángulo pequeño. Cambia de boya.',
      'Bloqueio ou ângulo pequeno. Troque de boia.',
      "Tầm nhìn bị che hoặc góc quá hẹp. Thử phao khác.",
      "Görüş kapalı veya açı çok dar. Başka bir şamandıra seç.",
      "Pandangan terhalang atau sudut terlalu kecil. Coba pelampung lain.",
      "視線受阻或夾角太小，換個浮標。",
      "Обзор закрыт или угол слишком мал. Выберите другой буй.",
      "Visuale bloccata o angolo troppo stretto. Prova un’altra boa.",
    ],
    miss: [
      '只拍到了水花。再算一次速度和海流。',
      'Only spray. Check speed and current.',
      '水しぶきだけ。速さと潮を確認しよう。',
      '물보라만 찍혔어요. 속도와 해류를 확인해요.',
      'De l’écume ! Vérifiez vitesse et courant.',
      'Nur Gischt. Prüfe Tempo und Strömung.',
      'Solo espuma. Revisa velocidad y corriente.',
      'Só espuma. Confira a velocidade e a corrente.',
      "Chỉ thấy nước bắn. Tính lại quãng bơi và dòng chảy nhé.",
      "Fotoğrafta sadece su var. Hızı ve akıntıyı yeniden hesapla.",
      "Hanya cipratan yang terpotret. Hitung ulang gerak paus dan arusnya.",
      "只拍到了水花。再算一次速度和海流。",
      "В кадре только брызги. Проверьте скорость кита и течение.",
      "Hai preso solo gli spruzzi. Ricontrolla il movimento della balena e la corrente.",
    ],
    shoot: ['拍照', 'Shoot', '撮影', '촬영', 'Photo', 'Foto', 'Foto', 'Foto', "Chụp ảnh", "Fotoğraf çek", "Potret", "拍照", "Снять", "Scatta"],
    current: ['海流', 'Drift', '潮流', '해류', 'Courant', 'Strom', 'Corriente', 'Corrente', "Dòng chảy", "Akıntı", "Arus", "海流", "Течение", "Corrente"],
    camera: ['架相机', 'Aim', '狙う', '조준', 'Viser', 'Zielen', 'Apuntar', 'Mirar', "Đặt máy", "Kamera kur", "Pasang kamera", "架相機", "Камера", "Fotocamera"],
    near: [
      '差一点就能拍到正中！',
      'Nearly centered!',
      'あと少しで中央！',
      '거의 중앙이에요!',
      'Presque au centre !',
      'Fast mittig!',
      '¡Casi en el centro!',
      'Quase no centro!',
      "Suýt vào chính giữa rồi!",
      "Neredeyse tam ortada!",
      "Hampir tepat di tengah!",
      "差一點就能拍到正中！",
      "Почти в центре кадра!",
      "Quasi al centro!",
    ],
    photo: [
      '已拍下鲸尾与航迹，点相片重回海图。',
      'Tail and track captured. Tap the print to return to sea.',
      '尾と航跡を撮影。写真をタップして海へ。',
      '꼬리와 항적을 담았어요. 사진을 눌러 지도로 돌아가요.',
      'Queue et trajet capturés. Touchez la photo pour revenir.',
      'Flosse und Kurs fotografiert. Bild antippen für Karte.',
      'Cola y ruta capturadas. Toca la foto para volver.',
      'Cauda e rota registradas. Toque para voltar ao mar.',
      "Đã chụp được đuôi cá và đường bơi. Chạm ảnh để về hải đồ.",
      "Kuyruk ve yüzme izi fotoğrafta. Haritaya dönmek için fotoğrafa dokun.",
      "Ekor dan jejak paus tertangkap kamera. Ketuk foto untuk kembali ke peta.",
      "已拍下鯨尾與航跡，點相片重回海圖。",
      "Хвост и след кита на снимке. Коснитесь фото, чтобы вернуться на карту.",
      "Hai fotografato la coda e la scia. Tocca la foto per tornare alla mappa.",
    ],
    deep: ['双潮连拍', 'Two tides', '二潮', '두 조류', 'Marées', 'Gezeiten', 'Mareas', 'Marés', "Chụp liên tiếp", "Seri çekim", "Foto beruntun", "雙潮連拍", "Серия кадров", "Raffica"],
    deepGuide: [
      '同一头鲸连拍两次。点上方 ③ 和 ④ 切换相机，再点海面分别架机。',
      'Photograph one whale twice. Select ③ or ④ above, then place each camera at sea.',
      '一頭を二回撮影。上の③④で切り替え、海にカメラを置く。',
      '한 마리를 두 번 찍어요. 위 ③④로 카메라를 바꿔 배치해요.',
      'Une baleine, deux prises. Choisissez ③ ou ④ et placez les objectifs en mer.',
      'Einen Wal zweimal fotografieren. Oben ③ oder ④ wählen und Kamera aufstellen.',
      'Una ballena, dos fotos. Elige ③ o ④ y coloca las cámaras.',
      'Uma baleia, duas fotos. Escolha ③ ou ④ e posicione as câmeras.',
      "Chụp cùng một chú cá voi hai lần. Chọn ③ hoặc ④ ở trên rồi chạm mặt biển để đặt từng máy.",
      "Aynı balinayı iki kez çek. Üstten ③ ve ④ kameralarını sırayla seçip denize dokunarak yerleştir.",
      "Potret paus yang sama dua kali. Pilih kamera ③ atau ④ di atas lalu ketuk laut untuk menempatkannya.",
      "同一頭鯨連拍兩次。點上方 ③ 和 ④ 切換相機，再點海面分別架機。",
      "Снимите одного кита дважды. Выберите сверху ③ или ④ и коснитесь моря, чтобы поставить каждую камеру.",
      "Fotografa la stessa balena due volte. Seleziona ③ o ④ in alto e tocca il mare per posizionare ciascuna fotocamera.",
    ],
    deepRules: [
      '两段都重复 ① 到 ② 的游速。先加 ③ 的海流，从那里再游一次，只加 ④ 的海流。',
      'Repeat ①→② twice. Add current ③ first. From there, swim at the original speed and add only current ④.',
      'どちらも①→②の速さ。③の潮を加え、そこから元の速さで進み④の潮だけ加える。',
      '①→② 속도로 두 번. ③ 해류를 더하고 그곳에서 원래 속도에 ④ 해류만 더해요.',
      'Répétez ①→② deux fois. Ajoutez ③, puis depuis ce point, même vitesse et seulement ④.',
      'Zweimal ①→②. Dazu zuerst ③, dann von dort mit ursprünglichem Tempo und nur ④.',
      'Repite ①→② dos veces. Suma ③, luego desde ahí la velocidad original y solo ④.',
      'Repita ①→② duas vezes. Some ③, depois a velocidade original e só ④.',
      "Mỗi lần đều bơi như từ ① đến ②. Lần đầu cộng dòng chảy ③. Từ điểm vừa tìm được, bơi tiếp một đoạn rồi chỉ cộng dòng chảy ④.",
      "Her iki adımda da ①’den ②’ye giden hareketi tekrarla. Önce ③ akıntısını ekle. Bulduğun yerden bir adım daha yüzüp yalnız ④ akıntısını ekle.",
      "Untuk tiap lompatan, ulangi gerak ① ke ②. Tambahkan arus ③ dahulu. Dari sana ulangi gerak paus dan tambahkan hanya arus ④.",
      "兩段都重複 ① 到 ② 的遊速。先加 ③ 的海流，從那裡再遊一次，只加 ④ 的海流。",
      "На каждом участке кит повторяет движение от ① к ②. Сначала прибавьте течение ③. Оттуда повторите движение и прибавьте только течение ④.",
      "Ripeti due volte il movimento da ① a ②. Prima aggiungi la corrente ③, poi riparti da lì e al secondo spostamento aggiungi solo la corrente ④.",
    ],
    missThird: [
      '③ 没跟上鲸。核对第一股海流。',
      '③ missed. Check the first current.',
      '③の潮を確認。',
      '③ 해류를 확인해요.',
      '③ manque. Vérifiez le courant.',
      '③ verfehlt. Erste Strömung prüfen.',
      'Falló ③. Revisa la primera corriente.',
      'Errou ③. Reveja a corrente.',
      "Máy ③ hụt cá voi. Kiểm tra dòng chảy đầu tiên.",
      "③ balinayı kaçırdı. İlk akıntıyı kontrol et.",
      "Kamera ③ luput. Periksa arus pertama.",
      "③ 沒跟上鯨。核對第一股海流。",
      "Камера ③ не поймала кита. Проверьте первое течение.",
      "La ③ ha mancato la balena. Controlla la prima corrente.",
    ],
    missFourth: [
      '③ 拍到了，④ 要换海流。',
      '③ captured. Switch drift for ④.',
      '③成功。④は別の潮で。',
      '③ 성공. ④ 해류를 바꿔요.',
      '③ réussie. Autre courant pour ④.',
      '③ im Bild. Bei ④ Strömung wechseln.',
      '③ captada. Cambia la corriente para ④.',
      '③ capturada. Mude a corrente para ④.',
      "Máy ③ đã chụp được. Nhớ đổi dòng chảy cho máy ④.",
      "③ tamam. ④ için diğer akıntıyı kullan.",
      "Kamera ③ berhasil. Pakai arus yang berbeda untuk ④.",
      "③ 拍到了，④ 要換海流。",
      "Кадр ③ получился. Для ④ учтите другое течение.",
      "La ③ è riuscita. Per la ④ cambia corrente.",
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
    const plus = ([x, y], [u, v]) => [x + u, y + v];
    const diff = ([x, y], [u, v]) => [x - u, y - v];
    const equal = (p, q) => p && q && p[0] === q[0] && p[1] === q[1];
    const inside = ([x, y]) => index(x, 8) && index(y, 6);
    const ports = [
      ...range(8, x => [x, -1]),
      ...range(6, y => [8, y]),
      ...range(8, x => [7 - x, 6]),
      ...range(6, y => [-1, 5 - y]),
    ];
    const norm = ([x, y]) => Math.hypot(x, y);
    function beam(p, q, reefs) {
      const [x, y] = diff(q, p);
      const dot = r => (r[0] - p[0]) * x + (r[1] - p[1]) * y;
      const covered = reefs
        .filter(r => dot(r) > 0 && abs((r[0] - p[0]) * y - (r[1] - p[1]) * x) / norm([x, y]) < 0.38)
        .sort((a, b) => dot(a) - dot(b))[0];
      return { x, y, covered, ok: !covered || dot(covered) > dot(q) };
    }
    function read(d, spots, w) {
      return d.paths[w].slice(0, 2).map(q => {
        const rays = spots.map(i => (i < 0 ? null : beam(ports[i], q, d.reefs))),
          [a, b] = rays;
        const angle = a && b ? abs(a.x * b.y - a.y * b.x) / (norm([a.x, a.y]) * norm([b.x, b.y])) : 0;
        return { rays, angle, ok: !!(a?.ok && b?.ok && angle >= 0.31) };
      });
    }
    function seek(d, w) {
      let best = -1,
        v;
      for (let i = 0; i < ports.length; i++)
        for (let j = i + 1; j < ports.length; j++) {
          const a = read(d, [i, j], w);
          const z = min(...a.map(f => (f.ok ? f.angle : 0)));
          if (z > best) {
            v = [i, j];
            best = z;
          }
        }
      return best > 0 ? v : null;
    }
    function tide(i) {
      const rng = random(538511 + i * 615913),
        n = k => Math.floor(rng() * k);
      const dirs = [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
        [1, 1],
        [-1, 1],
        [-1, -1],
        [1, -1],
      ];
      for (let tries = 0; tries < 1800; tries++) {
        const a = [n(8), n(6)],
          v = [n(5) - 2, n(5) - 2],
          b = plus(a, v);
        if (!norm(v) || !inside(b)) continue;
        const cur = dirs[n(i < 6 ? 4 : 8)],
          turn = dirs[n(8)];
        if (equal(cur, turn)) continue;
        const c = plus(plus(b, v), cur),
          e = plus(plus(c, v), turn);
        if (!inside(c) || !inside(e) || new Set([a, b, c, e].map(v => v.join())).size !== 4) continue;
        const d = { paths: [[a, b, c, e]], cur, turn, reefs: [] };
        for (let trial = 0; trial < 18 && d.reefs.length < 2 + Math.floor(i / 5); trial++) {
          const k = [n(8), n(6)];
          if ([...d.paths[0], ...d.reefs].some(p => equal(p, k))) continue;
          d.reefs.push(k);
          if (!seek(d, 0)) d.reefs.pop();
        }
        return d;
      }
      throw Error('No tide');
    }
    function plan(i, m) {
      if (m === 2) return tide(i);
      let r = random(975 + (i + 1) * 45137 + m * 8637),
        num = n => Math.floor(r() * n);
      const drift = [
        [[0, 1]],
        [
          [0, 1],
          [1, 0],
          [-1, 0],
          [0, -1],
        ],
        [
          [1, 1],
          [-1, 1],
          [-1, -1],
          [1, -1],
        ],
      ][i < 1 ? 0 : i < 16 ? 1 : 2];
      const cur = drift[num(drift.length)],
        paths = [];
      if (!i)
        paths.push([
          [1, 2],
          [3, 2],
          [5, 3],
        ]);
      while (paths.length < 1 + m) {
        const a = [num(8), num(6)],
          v = [num(5) - 2, num(5) - 2],
          b = plus(a, v),
          c = plus(plus(b, v), cur);
        if (
          !norm(v) ||
          !inside(b) ||
          !inside(c) ||
          equal(c, b) ||
          equal(a, c) ||
          paths.flat().some(p => [a, b, c].some(q => equal(p, q)))
        )
          continue;
        paths.push([a, b, c]);
      }
      const d = { paths, cur, reefs: [] };
      let tries = 12;
      while (d.reefs.length < Math.floor((i + 1) / 6) + m && tries--) {
        const p = [num(8), num(6)];
        if ([...paths.flat(), ...d.reefs].some(q => equal(q, p))) continue;
        d.reefs.push(p);
        if (paths.some((_, j) => !seek(d, j))) d.reefs.pop();
      }
      return d;
    }
    // Store boat stations, never an inferred whale position.
    function survey(d, boats, w, pinned) {
      const live = read(d,boats,w);
      if (pinned && index(pinned.at,2)) {
        const k = pinned.at;
        const archived = read(d,pinned.boats,w)[k];
        if (archived.ok) live[k] = {...archived, pinned:pinned.boats};
      }
      return live;
    }
    return { plan, read, survey, seek, ports, inside, equal, norm, diff };
  })();
  const app = (() => {
    const marine = ['#5d818f', '#c17059'],
      X = x => 114 + x * 56,
      Y = y => 128 + y * 56;
    function tail(x, y, w, z, a = -0.12) {
      at(
        x,
        y,
        () => {
          path(
            'M-17 33C-25 1 -48 17 -64 -30Q-32 -40 0 -13Q28 -44 63 -37C54 8 27 -7 21 33Z',
            mix(-10, -27, 22, 38, w ? '#e6a589' : '#9bc1cc', marine[w]),
            ink,
            2.8,
          );
          path('M-44 -19Q-17 -17 -9 3Q-30 2 -44 -19M14 3Q24 -24 49 -25Q41 -7 14 3', '#fff1d5', null);
          if (w) flower(-27, -14, 0.48);
          else for (let j = 0; j < 3; j++) dot(-8 + j * 6, -4 + j * 4, 1.9, white);
          line('M-5 9l-3 14M9 4l5 18', '#f6dbad', 1.6);
        },
        a,
        z,
      );
    }
    function wave(x, y, z = 1) {
      at(
        x,
        y,
        () => {
          path('M-60 0Q-38 -17 -25 1Q-6 -21 12 2Q29 -22 41 -4Q57 -16 70 0Q-1 20 -60 0', '#bbdbd5', null);
          line('M-60 0Q-38 -17 -25 1Q-6 -21 12 2Q29 -22 41 -4Q57 -16 70 0', '#588794', 2.3);
          line('M-31 7q20 4 35 0', white, 3);
        },
        0,
        z,
      );
    }
    function boat(x, y, j, z = 1) {
      at(
        x,
        y,
        () => {
          path('M-27 1L29 -2Q23 18 0 16Q-16 18 -27 1', '#d29c69', ink, 2.8);
          line('M-18 5h36', '#f6d79d', 2);
          line('M-3 0V-33', ink, 2.6);
          path('M0 -30Q6 -14 23 -7L1 -5Z', j ? '#efac72' : '#84b9bb', ink, 2);
          path('M-7 -26Q-9 -17 -22 -6H-7Z', white, ink, 2);
          line('M5 -18L11 -12', white, 2);
          wave(0, 15, 0.44);
        },
        0,
        z,
      );
    }
    function lens(x, y, z = 1, w = 0) {
      at(
        x,
        y,
        () => {
          box(-13, -22, 26, 12, 4, marine[w], ink);
          box(-26, -14, 52, 33, 7, '#d6ac74', ink, 2.6);
          circle(0, 2, 13, white, ink);
          circle(0, 2, 9, marine[w], ink);
          dot(-3, -1, 3, white);
          dot(18, -7, 2.5, red);
        },
        0,
        z,
      );
    }
    function cap(x, y, z = 1) {
      at(
        x,
        y,
        () => {
          ellipse(0, 9, 25, 10, '#e2bc88', ink, 2);
          path('M-19 7L-8 -20L2 -18L7 -5L12 -10L20 6Z', '#b4ada1', ink);
          line('M0 -12L-2 2M12 -4L10 5', '#746251', 2);
          leaf(3, 1, 0.39);
        },
        0,
        z,
      );
    }
    let D;
    function nowData() {
      return M.survey(D, S.boats[S.w], S.w, S.pins?.[S.w]);
    }
    function ready(w) {
      return M.survey(D, S.boats[w], w, S.pins?.[w]).every(a => a.ok);
    }
    function lock() {
      if (U.busy || U.album) return;
      const w = S.w;
      const data = nowData();
      if (!S.pins?.[w] && data.filter(s => s.ok).length !== 1) return;
      mutate(() => {
        S.pins ??= S.boats.map(() => null);
        S.pins[w] = S.pins[w] ? null : { at: data.findIndex(s => s.ok), boats: S.boats[w].slice() };
        U.photo = false;
      });
    }
    function albumPage() {
      const species = D.paths.length;
      box(36, 40, 548, 442, 24, '#fff9e9', '#c3aa80', 3);
      for (let w = 0; w < species; w++) {
        const route = D.paths[w];
        const [a, b, c] = route;
        const x = w ? 443 : species === 1 ? 310 : 177;
        const facing = Math.sign(c[0] - a[0]) || 1;
        const zoom = species === 1 ? 2.04 : 1.42;
        at(x, 239, () => {
          shadow(0, 65, 112, 14);
          tail(0, 4, w, 1.27 * zoom, -0.24 * facing);
          wave(2, 4 + 24 * zoom, zoom);
          for (let j = 0; j < 8; j++) {
            const f = (j * pi) / 4;
            const u = cos(f) * zoom * 52,
              v = sin(f) * zoom * 39;
            if (v < 0) shine(u, v - 17, 1, w ? red : blue);
          }
          C.save();
          C.translate(0, 158);
          const q = route.map(([x, y]) => [(x - 3.5) * 24, (y - 2.5) * 21]);
          dotDash(q, marine[w], 2.2);
          q.forEach(([x, y], j) =>
            j === route.length - 1 ? lens(x, y, 0.45, w) : badge(x, y, j + 1, marine[w]),
          );
          C.restore();
        });
      }
      fitText(310, 84, t('title') + ' · ' + (level + 1), 23, 453, ink);
    }
    function draw() {
      if (U.album) {
        albumPage();
        return;
      }
      const w = S.w,
        spots = S.boats[w];
      box(29, 50, 562, 438, 35, '#e0eee6', '#7e9d9b', 2);
      for (let k = 0; k < 6; k++)
        for (let j = 0; j < 8; j++) {
          const x = X(j),
            y = Y(k);
          box(x - 27.5, y - 27.5, 55, 55, 4, (j + k) % 2 ? '#cfe7e2' : '#d6eae3', '#aac5bd', 1);
          if ((j * 9 + k + level) % 7 === 0) line(`M${x - 19} ${y + 7}q8 -7 15 -1q11 -8 18 -1`, white, 2);
          else dot(x, y, 1.6, '#9fb9b4');
        }
      const data = nowData();
      C.save();
      C.beginPath();
      C.rect(31, 52, 558, 434);
      C.clip();
      data.forEach(({ rays, pinned }, k) => {
        rays.forEach((r, j) => {
          if (!r) return;
          const [x, y] = M.ports[(pinned || spots)[j]],
            p = r.covered || [x + r.x * 12, y + r.y * 12],
            s = chain([
              [X(x), Y(y)],
              [X(p[0]), Y(p[1])],
            ]);
          line(s, white, pinned ? 3.5 : 5.5);
          line(s, k ? '#a76035' : '#457a8d', pinned ? 2 : 3, pinned ? [2,5] : k ? [8,6] : []);
        });
      });
      C.restore();
      for (let [x, y] of D.reefs) cap(X(x), Y(y), 0.9);
      for (let i = 0; i < M.ports.length; i++) {
        const [a, b] = M.ports[i],
          j = spots.indexOf(i),
          x = X(a),
          y = Y(b);
        if (j < 0) {
          circle(x, y, 10, white, '#a8835c', 2);
          dot(x, y, 5, '#db9460');
        } else {
          if (j === U.next) circle(x, y, 25, '#fff6c5', gold, 2);
          boat(x, y + 5, j, 0.81);
        }
      }
      for (let j = 0; j < 2; j++)
        if (data[j].ok) {
          const [x, y] = D.paths[w][j];
          if (data[j].pinned) {
            circle(X(x),Y(y),23,'#ffdfa990',ink,2);
            for (const port of data[j].pinned) {
              const [a,b] = M.ports[port];
              circle(X(a),Y(b),17,null,'#ad712d',2.5);
            }
          }
          badge(X(x), Y(y), j + 1, j ? '#a76035' : '#457a8d');
        }
      if (ready(w)) {
        const [[a, b], [u, v]] = D.paths[w],
          dx = X(u) - X(a),
          dy = Y(v) - Y(b);
        arrow((X(u) + X(a)) * 0.5, (Y(v) + Y(b)) * 0.5, Math.atan2(dy, dx), 0.78, marine[w]);
      }
      if (mode === 2) {
        const [third, fourth] = S.aim;
        if (third && fourth)
          dotDash(
            [third, fourth].map(([x, y]) => [X(x), Y(y)]),
            green,
            2.4,
          );
        S.aim.forEach((v, j) => {
          if (v) {
            const [x, y] = v;
            lens(X(x), Y(y), 0.72, j);
            badge(X(x) + 14, Y(y) - 14, j + 3, j ? red : green);
          }
        });
      } else if (S.aim[w]) {
        const [x, y] = S.aim[w];
        if (!U.photo) lens(X(x), Y(y), 0.84, w);
        else {
          circle(X(x), Y(y), 39, null, ink, 2);
          for (let j = 0; j < 4; j++) at(X(x), Y(y), () => line('M32 0H44', ink, 2.5), (j * pi) / 2);
        }
      }
      if (U.photo && U.focused) {
        const offset = mode === 2 && U.time > 850 ? 1 : 0;
        const [a, b, c] = D.paths[w].slice(offset),
          p = ease((U.time - offset * 850) / 850),
          x = linear(X(b[0]), X(c[0]), p),
          y = linear(Y(b[1]), Y(c[1]), p);
        dotDash(
          [
            [X(b[0]), Y(b[1])],
            [x, y],
          ],
          marine[w],
        );
        if (p > 0.89) {
          tail(x, y - 9, w, 0.48);
          wave(x, y + 5, 0.5);
          confetti(x, y, (U.time - offset * 850 - 840) / 540);
        } else wave(x, y, 0.43);
      }
      if (mode === 2) {
        fitText(70, 24, t('current'), 18, 107);
        [D.cur, D.turn].forEach((v, k) => {
          choice(
            207 + k * 163,
            24,
            S.focus === k,
            () => {
              badge(-46, 0, k + 3, k ? red : green);
              v.forEach((d, j) => {
                if (d) arrow(-7 + 32 * j, 0, (j * pi) / 2 + (d < 0 ? pi : 0), 0.87, ink);
              });
              if (S.aim[k]) mark(54, 0);
            },
            152,
            41,
          );
        });
        tail(529, 23, 0, 0.53);
      } else {
        fitText(99, 24, t('current'), 20, 142);
        D.cur.forEach((d, j) => {
          if (d) arrow(190 + 49 * j, 24, (j * pi) / 2 + (d < 0 ? pi : 0), 1, red);
        });
        range(1 + mode, j => {
          choice(
            402 + j * 124,
            24,
            w === j,
            () => {
              tail(-15, 2, j, 0.46);
              if (S.aim[j]) mark(29, 0, ready(j));
            },
            106,
            41,
          );
        });
      }
      const degrees = data.map(r => round((Math.asin(min(1, r.angle)) * 180) / pi) + '°');
      fitText(
        309,
        516,
        spots.includes(-1)
          ? t('guide')
          : !ready(w)
            ? t('bad')
            : degrees.join(' / ') + ' · ' + (mode === 2 ? '③ → ④' : t('camera')),
        21,
        550,
        spots.includes(-1) || ready(w) ? green : red,
      );
    }
    function select(x, y) {
      if (U.album) {
        U.album = false;
        return;
      }
      if (mode === 2 && y < 47) {
        S.focus = x > 287 ? 1 : 0;
        U.photo = false;
        return;
      }
      if (y < 47 && x >= 341) {
        S.w = mode && x >= 465 ? 1 : 0;
        U.next = 0;
        U.photo = false;
        return;
      }
      if (U.photo) U.photo = false;
      const p = [round((x - 114) / 56), round((y - 128) / 56)];
      const j = M.ports.findIndex(v => M.equal(v, p)),
        w = S.w;
      if (j !== -1) {
        const cur = S.boats[w].indexOf(j);
        if (cur !== -1) {
          U.next = cur;
          return;
        }
        mutate(() => {
          S.boats[w][U.next] = j;
          U.next = 1 - U.next;
        });
      } else if (M.inside(p) && !D.reefs.some(q => M.equal(p, q)))
        mutate(() => {
          if (mode === 2) {
            S.aim[S.focus] = p;
            if (!S.aim[1 - S.focus]) S.focus = 1 - S.focus;
          } else S.aim[w] = p;
        });
    }
    function step(dt) {
      if (!U.busy) return;
      U.time += dt;
      if (U.time < (mode === 2 ? 2340 : 1490)) return true;
      U.busy = false;
      const grades =
          mode === 2
            ? S.aim.map((p, j) => M.norm(M.diff(p, D.paths[0][j + 2])))
            : D.paths.map((p, j) => M.norm(M.diff(p[2], S.aim[j]))),
        d = max(...grades);
      const stars = d === 0 ? 3 : d <= 1 ? 2 : 0;
      if (!stars) U.photo = false;
      else U.album = true;
      if (mode === 2 && !stars) S.focus = grades[0] > 1 ? 0 : 1;
      summary(
        stars,
        d === 0 ? '' : stars ? 'near' : mode === 2 ? (S.focus ? 'missFourth' : 'missThird') : 'miss',
      );
      refresh();
    }
    function go() {
      if (mode === 2 && S.aim.some(p => !p)) {
        flash('deepGuide');
        return;
      }
      const k = D.paths.findIndex((_, j) => !ready(j) || !S.aim[j]);
      if (k >= 0) {
        S.w = k;
        flash(!ready(k) ? 'bad' : 'extra');
        return;
      }
      U.album = false;
      U.focused =
        mode === 2
          ? S.aim.every((p, j) => M.norm(M.diff(p, D.paths[0][j + 2])) <= 1)
          : D.paths.every((p, j) => M.norm(M.diff(p[2], S.aim[j])) <= 1);
      U.photo = true;
      U.busy = true;
      U.time = 0;
    }
    function hint() {
      clue(() => {
        if (S.pins) S.pins[S.w] = null;
        S.boats[S.w] = M.seek(D, S.w);
        U.photo = false;
        U.album = false;
      });
    }
    let cx = 0, cy = -1;
    return {
      resetCursor() { cx = 0; cy = -1; },
      key(k) {
        if (U.album && (k === ' ' || k === 'escape')) useTool(0);
        else if (U.album || U.busy) return false;
        else if (k === 'home') { cx = 0; cy = -1; }
        else if (k === 'arrowleft') cx = max(-1, cx - 1);
        else if (k === 'arrowright') cx = min(8, cx + 1);
        else if (k === 'arrowup') cy = max(-1, cy - 1);
        else if (k === 'arrowdown') cy = min(6, cy + 1);
        else if (k === ' ') keys.playAt(114 + 56 * cx, 128 + 56 * cy);
        else if (mode && (k === '1' || k === '2')) {
          const i = Number(k) - 1;
          keys.playAt(mode === 2 ? 207 + i * 163 : 402 + i * 124, 24);
        } else if (k === 'p') lock();
        else if (k === 'h') useTool(0);
        else return false;
        return true;
      },
      keyArt() {
        if (!U.album && !U.photo) keyRing(114 + 56 * cx, 128 + 56 * cy, false, 24);
      },
      initial: (i, m) => ({
        ...base(i, m),
        w: 0,
        focus: 0,
        boats: range(m === 2 ? 1 : m + 1, () => [-1, -1]),
        aim: range(m ? 2 : 1, () => null),
      }),
      valid(s, i, m) {
        const whales = m === 2 ? 1 : m + 1;
        return validLevel(s, i, m) && index(s.w, whales) &&
          (s.focus === undefined || index(s.focus, 2)) &&
          (s.pins === undefined || (Array.isArray(s.pins) && s.pins.length === whales &&
            s.pins.every(pin => pin === null || (pin && index(pin.at,2) &&
              Array.isArray(pin.boats) && pin.boats.length === 2 && pin.boats[0] !== pin.boats[1] &&
              pin.boats.every(x => index(x,M.ports.length)))))) &&
          Array.isArray(s.boats) && s.boats.length === whales &&
          s.boats.every(p => Array.isArray(p) && p.length === 2 &&
            p.every(x => x === -1 || index(x, M.ports.length)) && (p[0] === -1 || p[0] !== p[1])) &&
          Array.isArray(s.aim) && s.aim.length === (m ? 2 : 1) &&
          s.aim.every(v => v === null || (Array.isArray(v) && v.length === 2 && M.inside(v)));
      },
      restore() {
        S.focus ??= 0;
        D = M.plan(level, mode);
        U.next = 0;
      },
      open() {
        U.album = true;
      },
      down: select,
      draw,
      step,
      go,
      hint,
      tools: () =>
        U.album
          ? [
              [
                'back',
                () => {
                  U.album = false;
                  commit();
                },
              ],
            ]
          : [gainTool(), [
            S.pins?.[S.w] ? 'unmoor' : 'moor',
            lock,
            !!S.pins?.[S.w],
            U.busy || (!S.pins?.[S.w] && nowData().filter(s=>s.ok).length !== 1)
          ]],
      busy: () => !!U.busy,
      button: () => 'shoot',
      disabled: () => U.busy,
      status: () => S.aim.filter(Boolean).length + ' / ' + S.aim.length,
      tip: () =>
        t(
          U.album
            ? 'photo'
            : S.boats[S.w].includes(-1)
              ? 'guide'
              : !ready(S.w) && S.pins?.[S.w] ? 'relocate'
              : !ready(S.w) && nowData().some(s=>s.ok) ? 'relay'
              : !ready(S.w)
                ? 'bad'
                : mode === 2
                  ? 'deepRules'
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
      const d = M.plan(s.i, s.m);
      if (s.aim.some(p => !p) || !d.paths.every((_, j) => M.survey(d, s.boats[j], j, s.pins?.[j]).every(x => x.ok))) return 0;
      const error = max(...s.aim.map((p, j) => M.norm(M.diff(p, s.m === 2 ? d.paths[0][j + 2] : d.paths[j][2]))));
      return !error ? 3 : error <= 1 ? 2 : 0;
    },
  });
  const resumeMode = !F && index(book.mode, app.modes || 2) ? book.mode : 0;
  visit(index(level, app.limit?.(resumeMode) || count) ? level : 0, resumeMode);
  fit();
})();
