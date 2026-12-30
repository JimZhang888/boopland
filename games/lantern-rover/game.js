/* Boopland · 小车只认脚下 */
(() => {
  'use strict';
  const slug = 'lantern-rover',
    count = 24;
  const text = {
    steer: [
      "从走过的路牌向想去的方向拖（WASD），三张图共用这条规则。",
      "Drag from a visited sign to steer (WASD). All three maps share the rule.",
      "通った標識から進みたい方向へドラッグ（WASD）。3面共通の規則です。",
      "지나온 표지에서 원하는 방향으로 끌어요(WASD). 세 지도에 함께 적용돼요.",
      "Glissez depuis un panneau visité pour tourner (WASD). Règle commune aux trois cartes.",
      "Ziehe von einem besuchten Schild in die gewünschte Richtung (WASD). Gilt für alle drei Karten.",
      "Arrastra desde una señal visitada para girar (WASD). La regla vale en los tres mapas.",
      "Arraste de uma placa visitada para virar (WASD). A regra vale nos três mapas.",
      "Kéo từ biển đã qua theo hướng muốn đi (WASD). Cả ba bản đồ dùng chung quy tắc.",
      "Geçtiğin tabeladan istediğin yöne sürükle (WASD). Kural üç haritada da geçerli.",
      "Seret dari rambu yang dilewati untuk berbelok (WASD). Aturan berlaku di ketiga peta.",
      "從走過的路牌向想去的方向拖（WASD），三張圖共用這條規則。",
      "Тяните от пройденного знака в нужную сторону (WASD). Правило общее для трёх карт.",
      "Trascina da un cartello già superato per girare (WASD). La regola vale su tutte e tre le mappe.",
    ],
    earlier: [
      "前面也用过这条规则，小车回到第一次变化的位置。",
      "The route changed earlier too. The car is at the first changed turn.",
      "前の分岐も変わったので、最初に変わる所まで戻りました。",
      "앞에서도 같은 규칙을 썼어요. 처음 바뀐 곳으로 돌아왔어요.",
      "Le trajet a changé plus tôt. Retour au premier virage modifié.",
      "Die Route ändert sich schon früher. Zurück zur ersten geänderten Kurve.",
      "La ruta cambió antes. Vuelve al primer giro que ha cambiado.",
      "O trajeto mudou antes. O carro voltou à primeira curva alterada.",
      "Đường đi đổi từ trước. Xe về chỗ rẽ đầu tiên bị đổi.",
      "Yol daha önce değişti. Araç ilk değişen dönüşe döndü.",
      "Rute berubah lebih awal. Mobil kembali ke belokan pertama yang berubah.",
      "前面也用過這條規則，小車回到第一次變化的位置。",
      "Маршрут изменился раньше. Машина вернулась к первому изменённому повороту.",
      "Il percorso è cambiato prima. L’auto è tornata alla prima svolta modificata.",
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
      "1–6 调转向规则，7–9 切换信号灯，P 翻包裹，M 换地图。空格或右方向键走一步，左方向键回退，H 提示。 回车确认，Z 撤销，Y 重做，Esc 取消。",
      "Use 1–6 to change turn rules, 7–9 for lights, P to flip the parcel and M for the next map. Press Space or Right to step forward, Left to step back and H for a hint. Enter confirms. Z undoes, Y redoes and Esc cancels.",
      "1～6で曲がり方、7～9で信号を変更。Pで荷物を裏返し、Mで地図を切り替えます。スペースか右矢印で一歩進み、左矢印で戻り、Hでヒント。 Enterで決定、Zで戻す、Yでやり直す、Escで中止。",
      "1–6으로 회전 규칙을, 7–9로 신호등을 바꿔요. P로 소포를 뒤집고 M으로 지도를 바꿔요. 스페이스 또는 오른쪽 화살표로 한 걸음 전진하고 왼쪽 화살표로 돌아가요. H는 힌트예요. Enter로 확인, Z로 실행 취소, Y로 다시 실행, Esc로 취소해요.",
      "Modifiez les virages avec 1 à 6 et les feux avec 7 à 9. P retourne le colis et M change de carte. Espace ou → avance d’un pas, ← recule et H donne un indice. Entrée valide, Z annule, Y rétablit et Échap interrompt le geste.",
      "Mit 1–6 die Abbiegeregeln ändern, mit 7–9 die Ampeln schalten. P dreht das Paket um und M wechselt die Karte. Leertaste oder → geht einen Schritt vor, ← geht zurück und H gibt einen Tipp. Enter bestätigt, Z macht rückgängig, Y stellt wieder her, Esc bricht ab.",
      "Cambia los giros con 1–6 y los semáforos con 7–9. P da la vuelta al paquete y M cambia el mapa. Usa Espacio o → para avanzar un paso, ← para volver y H para una pista. Intro confirma, Z deshace, Y rehace y Esc cancela.",
      "Mude as regras de curva com 1–6 e os semáforos com 7–9. P vira o pacote e M troca o mapa. Use Espaço ou → para avançar um passo, ← para voltar e H para uma dica. Enter confirma, Z desfaz, Y refaz e Esc cancela.",
      "Dùng 1–6 để đổi quy tắc rẽ, 7–9 để đổi đèn, P để lật gói hàng và M để đổi bản đồ. Nhấn phím cách hoặc → để tiến một bước, ← để lùi, H để xem gợi ý. Enter xác nhận, Z hoàn tác, Y làm lại, Esc hủy thao tác.",
      "1–6 ile dönüş kurallarını, 7–9 ile ışıkları değiştir. P paketi çevirir, M haritayı değiştirir. Boşluk veya → ile bir adım ilerle, ← ile geri dön, H ile ipucu al. Enter onaylar, Z geri alır, Y yineler, Esc iptal eder.",
      "Ubah aturan belok dengan 1–6 dan lampu dengan 7–9. P membalik paket dan M mengganti peta. Tekan Spasi atau → untuk maju selangkah, ← untuk mundur dan H untuk petunjuk. Enter untuk konfirmasi, Z untuk urung, Y untuk ulangi, Esc untuk batal.",
      "1–6 調整轉向規則，7–9 切換號誌，P 翻轉包裹，M 換地圖。空白鍵或右方向鍵前進一步，左方向鍵回退，H 提示。 Enter 確認，Z 復原，Y 重做，Esc 取消。",
      "Клавиши 1–6 меняют правила поворота, 7–9 переключают светофоры. P переворачивает посылку, M меняет карту. Пробел или → делает шаг вперёд, ← возвращает на шаг, H даёт подсказку. Enter подтверждает, Z отменяет, Y возвращает, Esc прерывает действие.",
      "Cambia le regole di svolta con 1–6 e i semafori con 7–9. P capovolge il pacco e M cambia mappa. Usa Spazio o → per avanzare di un passo, ← per tornare indietro e H per un indizio. Invio conferma, Z annulla, Y ripristina ed Esc interrompe.",
    ],
    title: [
      '小车只认脚下',
      'One-Light Rover',
      '足元だけを見る車',
      '발밑만 보는 자동차',
      'Le petit robot à un phare',
      'Ein Licht fürs Auto',
      'El coche de una luz',
      'Carrinho de uma luz',
      "Xe con đọc biển báo",
      "İşaretleri izleyen araba",
      "Mobil Baca Rambu",
      "小車只認腳下",
      "Машинка и знаки",
      "L’auto legge i segnali",
    ],
    desc: [
      '小车只记得灯亮没亮。画一套看路标转弯的规则，跑通三张地图。',
      'The rover remembers just one light. Set its turns for each road sign and test one rulebook on three maps.',
      '覚えられるのはライトの点灯だけ。標識ごとの曲がり方を決めて三つの地図を走ろう。',
      '불이 켜졌는지만 기억하는 자동차에 표지판별 규칙을 정해 지도 세 장을 달려요.',
      'La voiture ne retient que l’état de son phare. Choisissez ses virages et testez les mêmes règles sur trois cartes.',
      'Das Auto merkt sich nur den Lichtzustand. Lege die Regeln für jedes Schild fest und teste sie auf drei Karten.',
      'El coche solo recuerda si la luz está encendida. Define los giros por señal y prueba las reglas en tres mapas.',
      'O carro só lembra se a luz está acesa. Defina as curvas de cada placa e teste as regras em três mapas.',
      "Xe con chỉ nhớ đèn đang bật hay tắt. Đặt quy tắc rẽ theo biển báo để vượt cả ba bản đồ.",
      "Araba yalnızca farının açık mı kapalı mı olduğunu hatırlar. İşaretlere göre dönüş kuralları çiz ve üç haritayı da geç.",
      "Mobil hanya ingat apakah lampunya menyala. Buat aturan berbelok sesuai rambu untuk menuntaskan tiga peta.",
      "小車只記得燈亮沒亮。畫一套看路標轉彎的規則，跑通三張地圖。",
      "Машинка помнит лишь то, включена ли фара. Задайте правила поворотов по знакам и пройдите три карты.",
      "L’auto ricorda solo se ha il faro acceso o spento. Imposta le svolte in base ai segnali e supera tutte e tre le mappe.",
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
      '换灯街',
      'Switch town',
      '切替街',
      '전등 길',
      'Interrupteurs',
      'Schalter',
      'Interruptores',
      'Interruptores',
      "Đổi đèn",
      "Değişen ışık",
      "Ganti lampu",
      "換燈街",
      "Смена огней",
      "Luci variabili",
    ],
    variant: [
      '带金圈的路牌会先翻转车灯，再按新状态执行规则。',
      'Gold-ring signs switch the lamp before reading the rule.',
      '金の輪では先にランプが反転し、その後で規則を読む。',
      '금테 표지는 먼저 불을 바꾼 후 규칙을 읽어요.',
      'Les anneaux dorés inversent le phare avant la règle.',
      'Goldring wechselt das Licht vor dem Lesen der Regel.',
      'El aro dorado cambia la luz antes de leer la regla.',
      'O aro dourado troca a luz antes de ler a regra.',
      "Biển có vòng vàng sẽ đảo trạng thái đèn trước. Sau đó xe làm theo quy tắc của trạng thái mới.",
      "Altın halkalı işaretler önce farın durumunu değiştirir. Araç ardından yeni duruma ait kuralı uygular.",
      "Rambu bercincin emas membalik keadaan lampu lebih dulu. Mobil lalu mengikuti aturan untuk keadaan yang baru.",
      "帶金圈的路牌會先翻轉車燈，再按新狀態執行規則。",
      "Знак в золотом кольце сначала переключает фару. Затем машинка применяет правило для нового состояния.",
      "I segnali con il cerchio dorato cambiano prima lo stato del faro. L’auto segue poi la regola per il nuovo stato.",
    ],
    guide: [
      '点箭头切换左转、直走、右转。小车朝右出发，送到包裹再回车库。',
      'Tap arrows to set left, straight or right. Start east, deliver and return.',
      '矢印を押して左・直進・右。右へ発進し、配達して戻ろう。',
      '화살표를 눌러 좌·직진·우를 정해요. 오른쪽으로 출발해 배달하고 돌아와요.',
      'Touchez les flèches pour régler gauche, tout droit ou droite. Partez à droite, livrez puis revenez.',
      'Pfeile antippen für links, geradeaus oder rechts. Nach rechts starten, liefern und zurück.',
      'Toca flechas para girar o seguir. Sal a la derecha, entrega y vuelve.',
      'Toque nas setas para virar ou seguir. Saia à direita, entregue e volte.',
      "Chạm mũi tên để chọn trái, thẳng hoặc phải. Xe xuất phát hướng sang phải. Đi tới gói hàng rồi về ga ra.",
      "Oklarla sola, düz veya sağa gitmeyi seç. Araba sağa doğru başlar. Pakete ulaşıp garaja dön.",
      "Ketuk panah untuk memilih kiri, lurus, atau kanan. Mobil mulai menghadap kanan. Capai paket lalu kembali ke garasi.",
      "點箭頭切換左轉、直走、右轉。小車朝右出發，送到包裹再回車庫。",
      "Нажимайте на стрелки, выбирая налево, прямо или направо. На старте машинка смотрит вправо. Доедьте до посылки и вернитесь в гараж.",
      "Tocca le frecce per scegliere sinistra, dritto o destra. L’auto parte verso destra. Raggiungi il pacco e torna in garage.",
    ],
    extra: [
      '上排灯灭，下排灯亮。点右下包裹切换送达后是否换灯。取决于小车朝向，不是地图方向。',
      'Top row lamp off, bottom on. Tap the parcel to toggle a lamp change on delivery. Turns follow the car’s heading.',
      '上は消灯、下は点灯。右下の荷物で配達時の切替を選ぶ。車から見た向きで曲がる。',
      '위는 꺼짐, 아래는 켜짐. 오른쪽 아래 소포로 배달 때 불을 바꿀지 정해요. 차 기준으로 회전해요.',
      'En haut éteint, en bas allumé. Touchez le colis pour changer le phare à la livraison. Tournez selon la voiture.',
      'Oben aus, unten an. Paket unten rechts schaltet Lichtwechsel bei Lieferung. Abbiegen aus Fahrersicht.',
      'Arriba apagada, abajo encendida. Toca el paquete para cambiar la luz al entregar. Giros desde el coche.',
      'Em cima apagada, embaixo acesa. Toque no pacote para trocar a luz na entrega. Vire na direção do carro.',
      "Hàng trên dùng khi đèn tắt, hàng dưới khi đèn bật. Chạm gói hàng dưới bên phải để chọn có đổi đèn sau khi giao hay không. Trái phải tính theo hướng xe.",
      "Üst sıra far kapalıyken, alt sıra açıkken geçerli. Teslimatta farın değişip değişmeyeceğini sağ alttaki paketten seç. Sağ ve sol arabanın yönüne göredir.",
      "Baris atas untuk lampu mati, bawah untuk lampu menyala. Ketuk paket di kanan bawah untuk mengatur pergantian lampu setelah pengantaran. Kiri dan kanan mengikuti arah mobil.",
      "上排燈滅，下排燈亮。點右下包裹切換送達後是否換燈。取決於小車朝向，不是地圖方向。",
      "Верхний ряд для выключенной фары, нижний — для включённой. Посылка справа внизу задаёт, переключать ли фару при доставке. Повороты считаются по ходу машинки.",
      "La riga in alto vale a faro spento, quella sotto a faro acceso. Tocca il pacco in basso a destra per scegliere se cambiare la luce alla consegna. Le svolte seguono la direzione dell’auto.",
    ],
    rules: [
      '同一套规则跑完三张图。点右侧数字预览或单步检查，红框指出出错前执行的规则。最短往返三星。',
      'One rule set for all three maps. Tap numbers to preview or step through. Red marks the last rule before failure. Shortest round trips get three stars.',
      '同じ規則で三面。数字で選択、一歩ずつ確認。赤は失敗直前の規則。最短で星三つ。',
      '한 규칙으로 세 지도. 숫자로 미리 보고 한 걸음씩 확인해요. 빨강은 실패 직전 규칙. 최단 왕복이면 별 셋.',
      'Mêmes règles sur trois cartes. Touchez les chiffres ou avancez pas à pas. Rouge pour la dernière règle. Trajets les plus courts pour trois étoiles.',
      'Gleiche Regeln für drei Karten. Zahlen wählen oder schrittweise prüfen. Rot zeigt die letzte Regel. Kürzeste Wege für drei Sterne.',
      'Mismas reglas en tres mapas. Toca números o ve paso a paso. Rojo indica la última regla. Ida y vuelta más corta da tres estrellas.',
      'Mesmas regras nos três mapas. Toque nos números ou dê passos. Vermelho marca a última regra. Menor trajeto vale três estrelas.',
      "Một bộ quy tắc phải đi được cả ba bản đồ. Chọn số bên phải để xem trước hoặc chạy từng bước. Khung đỏ chỉ quy tắc ngay trước lỗi. Đi và về ngắn nhất được ba sao.",
      "Üç haritayı aynı kurallarla tamamla. Sağdaki sayılarla önizle veya adım adım ilerle. Kırmızı çerçeve hatadan önceki kuralı gösterir. En kısa gidiş dönüş üç yıldız getirir.",
      "Pakai satu set aturan untuk tiga peta. Pilih nomor di kanan untuk melihat peta atau maju selangkah demi selangkah. Bingkai merah menandai aturan sebelum kesalahan. Rute pulang pergi terpendek mendapat tiga bintang.",
      "同一套規則跑完三張圖。點右側數字預覽或單步檢查，紅框指出出錯前執行的規則。最短往返三星。",
      "Пройдите три карты с одними правилами. Нажимайте цифры справа для просмотра или проверяйте путь по шагам. Красная рамка указывает на правило перед ошибкой. Кратчайший путь туда и обратно даёт три звезды.",
      "Usa le stesse regole per tre mappe. Tocca i numeri a destra per vederle o procedi passo per passo. Il bordo rosso indica la regola prima dell’errore. Il viaggio di andata e ritorno più breve vale tre stelle.",
    ],
    wall: [
      '前方没路了，修改刚才亮起的规则。',
      'No road ahead. Edit the highlighted rule.',
      '行き止まり。光った規則を変更。',
      '길이 없어요. 표시된 규칙을 바꿔요.',
      'Impasse. Modifiez la règle indiquée.',
      'Sackgasse. Markierte Regel ändern.',
      'Sin camino. Ajusta la regla marcada.',
      'Sem saída. Ajuste a regra marcada.',
      "Hết đường rồi. Sửa quy tắc vừa sáng lên.",
      "Yol bitti. Az önce aydınlanan kuralı değiştir.",
      "Jalan buntu. Ubah aturan yang baru menyala.",
      "前方沒路了，修改剛才亮起的規則。",
      "Путь прервался. Исправьте подсвеченное правило.",
      "La strada finisce qui. Cambia la regola appena evidenziata.",
    ],
    loop: [
      '小车绕圈了，检查车灯和方向。',
      'Loop detected. Check lamp and turns.',
      '同じ道を回っています。灯りと向きを確認。',
      '빙빙 돌아요. 불과 방향을 확인해요.',
      'Boucle ! Vérifiez phare et virages.',
      'Schleife! Licht und Richtung prüfen.',
      'Bucle. Revisa luz y giro.',
      'Volta repetida. Reveja luz e direção.',
      "Xe đang chạy vòng. Kiểm tra đèn và hướng xe.",
      "Araba dönüp duruyor. Farı ve yönünü kontrol et.",
      "Mobil berputar-putar. Periksa lampu dan arah mobil.",
      "小車繞圈了，檢查車燈和方向。",
      "Машинка ходит по кругу. Проверьте фару и направление.",
      "L’auto gira in tondo. Controlla il faro e la direzione.",
    ],
    run: [
      '跑三张图',
      'Run all 3',
      '三面走る',
      '세 곳 운행',
      'Tester les 3',
      'Alle 3',
      'Probar 3',
      'Testar 3',
      "Chạy ba bản đồ",
      "Üç haritayı dene",
      "Jalankan 3 peta",
      "跑三張圖",
      "Все три карты",
      "Prova le tre mappe",
    ],
    thru: [
      '第 13 组起是环线。送到包裹后直行，红箭头标出出口方向。',
      'Maps 13+ are loops. Drive straight through delivery. Red marks the exit.',
      '13組から環状。配達後は直進。赤矢印が出口。',
      '13번부터 순환로예요. 배달 뒤 직진. 빨간 화살표는 출구예요.',
      'Dès 13, circuits. Continuez tout droit après livraison. Rouge pour la sortie.',
      'Ab 13 Rundwege. Nach Lieferung geradeaus. Rot zeigt die Ausfahrt.',
      'Desde 13, circuitos. Sigue recto al entregar. Rojo indica salida.',
      'A partir da 13, circuitos. Siga reto ao entregar. Vermelho indica saída.',
      "Từ bộ 13, đường đi thành vòng. Giao xong đi thẳng. Mũi tên đỏ chỉ lối ra.",
      "13. gruptan itibaren yollar halka şeklinde. Teslimattan sonra düz git. Kırmızı ok çıkışı gösterir.",
      "Mulai set 13, rute membentuk lingkaran. Setelah pengantaran, terus lurus. Panah merah menunjukkan arah keluar.",
      "第 13 組起是環線。送到包裹後直行，紅箭頭標出出口方向。",
      "С 13-го набора дороги кольцевые. После доставки езжайте прямо. Красная стрелка показывает выезд.",
      "Dal gruppo 13 i percorsi sono ad anello. Dopo la consegna prosegui dritto. La freccia rossa indica l’uscita.",
    ],
    deep: ['自定灯语', 'Lamp logic', '灯り規則', '전등 규칙', 'Phares', 'Lichtplan', 'Faros', 'Faróis', "Tự đặt tín hiệu", "Kendi işaretin", "Atur sinyal", "自定燈語", "Свои сигналы", "Segnali tuoi"],
    deepGuide: [
      '点路标旁的小灯，决定经过它是否换灯。先按进站灯态转弯，再换灯。包裹处直行。',
      'Tap lamps beside the signs to switch after turning. Read the arriving lamp first. Go straight at delivery.',
      '標識横の灯で切替を設定。着いた時の灯で曲がり、その後に切替。荷物は直進。',
      '표지 옆 전구로 전환을 정해요. 도착 때 불로 회전하고 전환해요. 배달은 직진.',
      'Touchez les lampes des panneaux. Tournez selon le phare à l’arrivée, puis inversez. Livraison tout droit.',
      'Licht am Schild wählen. Erst mit altem Licht abbiegen, dann umschalten. Geradeaus liefern.',
      'Toca luces junto a señales. Gira según la luz de llegada y cámbiala después. Entrega recto.',
      'Toque nas luzes dos sinais. Vire com a luz de chegada e troque depois. Entrega em frente.',
      "Chạm đèn nhỏ cạnh biển để chọn có đảo đèn xe khi đi qua hay không. Xe rẽ theo đèn lúc tới, sau đó mới đổi đèn. Qua gói hàng thì đi thẳng.",
      "İşaretin yanındaki küçük lambayla far değişimini seç. Araba önce geldiği andaki far durumuna göre döner, sonra far değişir. Pakette düz gider.",
      "Ketuk lampu kecil di dekat rambu untuk memilih apakah lampu mobil berganti saat melintas. Mobil berbelok sesuai keadaan lampu saat tiba, baru kemudian menggantinya. Di paket, mobil terus lurus.",
      "點路標旁的小燈，決定經過它是否換燈。先按進站燈態轉彎，再換燈。包裹處直行。",
      "Нажмите на лампочку у знака, чтобы выбрать, менять ли свет. Сначала машинка поворачивает по состоянию фары при въезде и только потом переключает свет. У посылки она едет прямо.",
      "Tocca la lucina di ogni segnale per scegliere se cambiare il faro. L’auto prima svolta in base alla luce con cui arriva e poi la cambia. Al pacco prosegue dritto.",
    ],
    deepRules: [
      '暂停后点走过的路格，查看当时用的规则，单步复盘。三张图共用一套规则。',
      'Stop and tap a visited tile to inspect its rule. Step through the shared program for all three maps.',
      '停止後に通ったマスを押して規則を確認。三面共通の設定で一歩ずつ。',
      '멈추고 지난 칸을 눌러 규칙을 봐요. 세 지도를 한 규칙으로 한 걸음씩 확인해요.',
      'À l’arrêt, touchez une case parcourue pour voir sa règle. Avancez pas à pas sur les trois cartes.',
      'Anhalten und besuchtes Feld antippen. Gemeinsam genutzte Regeln schrittweise prüfen.',
      'Detente y toca una casilla visitada para ver la regla. Revisa paso a paso los tres mapas.',
      'Pare e toque em uma casa visitada para ver a regra. Confira os três mapas passo a passo.',
      "Tạm dừng rồi chạm ô đã đi qua để xem quy tắc lúc đó. Xem lại từng bước. Cả ba bản đồ dùng chung quy tắc.",
      "Duraklatıp geçtiğin kareye dokunarak hangi kuralı kullandığını gör. Adım adım incele. Üç harita da aynı kuralları kullanır.",
      "Jeda lalu ketuk petak yang telah dilalui untuk melihat aturan yang dipakai saat itu. Tinjau tiap langkah. Ketiga peta memakai aturan yang sama.",
      "暫停後點走過的路格，檢視當時用的規則，單步覆盤。三張圖共用一套規則。",
      "Поставьте на паузу и нажмите на пройденную клетку, чтобы увидеть сработавшее правило. Проверьте путь по шагам. Правила общие для всех трёх карт.",
      "Metti in pausa e tocca una casella già percorsa per vedere la regola usata lì. Rivedi il tragitto passo per passo. Le tre mappe condividono le stesse regole.",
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
    const directions = [
        [1, 0],
        [0, 1],
        [-1, 0],
        [0, -1],
      ],
      glyphs = [0, 1, 2];
    const at = (x, y) => y * 7 + x;
    const xy = n => [n % 7, Math.floor(n / 7)];
    function advance(n, d) {
      let [x, y] = xy(n),
        [u, v] = directions[d];
      return index(x + u, 7) && index(y + v, 5) ? at(x + u, y + v) : -1;
    }
    function plan(i, m, attempt = 0) {
      const r = random(73819 * (1 + i) + 522 * m + 761387 * attempt),
        num = n => Math.floor(n * r());
      const code = [...glyphs];
      for (let j = 2; j > 0; j--) {
        let k = num(j + 1);
        [code[k], code[j]] = [code[j], code[k]];
      }
      if (!i && !m) code.splice(0, 3, 1, 0, 2);
      const rules = [code, code.map(v => 2 - v)];
      // Later deliveries use a drive-through. The return never assumes that a sign's lit action is the inverse of its unlit action.
      const drive = i >= 12 || m === 2;
      const switches = range(3, j => !!((1 + ((3 * i + attempt) % 6)) & (1 << j)));
      if (drive) {
        const shift = m === 2 ? 1 + (i % 2) : (i + 1) % 3;
        rules[1] = range(3, j => code[(j + shift) % 3]);
      }
      const boards = range(3, k => {
        const len = min(19, 6 + Math.floor(i / 3) + k + 3 * m);
        let route = [],
          order = [];
        for (let tries = 0; tries < 220; tries++) {
          route = [at(0, num(5))];
          order = [];
          let d = 0;
          while (route.length <= len) {
            const opts = [d, (d + 1) % 4, (d + 3) % 4].filter(t => {
              const n = advance(route.at(-1), t);
              return n !== -1 && !route.includes(n) && (!order.length ? t === 0 : true);
            });
            if (!opts.length) break;
            d = opts[num(opts.length)];
            order.push(d);
            route.push(advance(route.at(-1), d));
          }
          if (route.length > len && new Set(order).size >= 3) break;
        }
        let target = route.at(-1),
          turnIndex = route.length - 1;
        if (drive) {
          const top = num(2),
            right = 4 + num(3),
            bot = 3 + num(2),
            reverse = num(2),
            cell = (x, y) => at(x, reverse ? 4 - y : y);
          route = [];
          for (let x = 0; x <= right; x++) route.push(cell(x, top));
          for (let y = top + 1; y <= bot; y++) route.push(cell(right, y));
          for (let x = right - 1; x >= 0; x--) route.push(cell(x, bot));
          for (let y = bot - 1; y >= top; y--) route.push(cell(0, y));
          for (let trial = 0; trial < 4 + k + (i % 4); trial++) {
            const e = 1 + num(route.length - 3),
              u = route[e],
              v = route[e + 1];
            const dirs = abs(u - v) === 1 ? [1, 3] : [0, 2];
            const d = dirs[num(2)],
              a = advance(u, d),
              b = advance(v, d);
            if (a >= 0 && b >= 0 && !route.includes(a) && !route.includes(b)) route.splice(e + 1, 0, a, b);
          }
          order = route.slice(1).map((v, j) => [0, 1, 2, 3].find(d => advance(route[j], d) === v));
          const mid = order
            .map((d, j) => (d === order[j - 1] && j >= 2 && j < route.length - 2 ? j : 0))
            .filter(Boolean);
          turnIndex = mid.reduce((a, b) => (abs(a - route.length / 2) < abs(b - route.length / 2) ? a : b));
          target = route[turnIndex];
        }
        const cells = range(35, () => null),
          lamps = [];
        let light = 0;
        route.forEach((n, j) => {
          if (j === 0 || j === route.length - 1) return;
          if (drive && j === turnIndex) {
            light = 1 - light;
            return;
          }
          if (m === 2) {
            const id = rules[light].indexOf((order[j] - order[j - 1] + 5) % 4);
            cells[n] = { id };
            if (switches[id]) light = 1 - light;
          } else if (m && (drive || order[j] === order[j - 1]) && (!lamps.length || j % 4 === 2)) {
            lamps.push(n);
            light = 1 - light;
            cells[n] = { id: rules[light].indexOf((order[j] - order[j - 1] + 5) % 4), lever: true };
          } else cells[n] = { id: rules[light].indexOf((order[j] - order[j - 1] + 5) % 4) };
        });
        for (let x = 0; x < 4 + Math.floor(i / 3); x++) {
          const n = num(35);
          if (!route.includes(n)) cells[n] = { id: num(3) };
        }
        return {
          cells,
          start: route[0],
          target,
          route,
          lamps,
          drive,
          exit: order[turnIndex],
          par: drive ? route.length : 2 * route.length - 1,
        };
      });
      if (m === 2) {
        const probe = { boards, rules, switches };
        // Discard maps that can be bypassed with a constant lamp policy.
        if (noSwitchRoute(probe) && attempt < 30) return plan(i, m, attempt + 1);
        return probe;
      }
      return { boards, rules };
    }
    function noSwitchRoute(data) {
      for (let j = 0; j < 729; j++) {
        const rule = range(2, l => range(3, k => Math.floor(j / 3 ** (k + 3 * l)) % 3));
        for (let flip of [false, true]) if (data.boards.every(b => run(b, rule, flip).at(-1).ok)) return true;
      }
      return false;
    }
    function run(b, rules, flip, switches) {
      const frames = [],
        seen = new Set();
      let n = b.start,
        d = 0,
        l = 0,
        full = false;
      for (let j = 0; j < 160; j++) {
        const v = { n, d, l, full, id: -1, turn: 1 };
        if (n === b.start && full) {
          frames.push({ ...v, ok: true });
          return frames;
        }
        if (n === b.target) {
          full = true;
          if (flip) l = 1 - l;
          if (!b.drive) d = (d + 2) % 4;
        } else if (j) {
          const tile = b.cells[n];
          if (!tile) {
            frames.push({ ...v, error: 'wall' });
            return frames;
          }
          if (tile.lever) l = 1 - l;
          v.id = tile.id;
          v.before = l;
          v.turn = rules[l][v.id];
          if (switches?.[v.id]) l = 1 - l;
          d = (d + v.turn + 3) % 4;
        }
        const key = [n, d, l, full].join();
        const x = { ...v, d, l, full };
        frames.push(x);
        if (seen.has(key)) {
          x.error = 'loop';
          return frames;
        }
        seen.add(key);
        const step = advance(n, d);
        if (step === -1) {
          x.error = 'wall';
          return frames;
        }
        n = step;
      }
      frames.at(-1).error = 'loop';
      return frames;
    }
    function retarget(board, rules, flip, switches, path, i, d) {
      const f = path?.[i];
      if (!f || f.id < 0 || !i || !index(d, 4)) return null;
      const turn = (d - path[i - 1].d + 5) % 4;
      if (turn === 3 || turn === f.turn) return null;
      const next = rules.map(row => row.slice());
      next[f.before][f.id] = turn;
      // A matching sign may already have been read earlier on this trip.
      const first = path.findIndex(v => v.id === f.id && v.before === f.before);
      return { rules: next, path: run(board, next, flip, switches), first };
    }
    return { plan, run, xy, noSwitchRoute, retarget };
  })();
  const app = (() => {
    let D;
    function lamp(x, y, on, z = 1) {
      at(
        x,
        y,
        () => {
          if (on) for (let i = 0; i < 7; i++) at(0, 0, () => line('M0 -22V-29', gold, 3), i * 0.89);
          path('M-10 14Q-11 9 -16 1C-28 -28 28 -28 16 1L10 14Z', on ? '#ffe380' : '#d2d1c9', ink, 2.3);
          box(-9, 10, 18, 11, 4, '#9d8d78', ink);
          line('M-5 -3l5 6l5 -6M0 3v7', ink, 1.5);
          line('M-8 -8l4 -3', white, 3.6);
        },
        0,
        z,
      );
    }
    function parcel(x, y, z = 1) {
      at(
        x,
        y,
        () => {
          box(-23, -16, 46, 37, 4, '#dca56e', ink, 2.6);
          box(-6, -16, 12, 37, 1, '#f9d590', ink, 1.7);
          line('M-23 -6H23', ink, 2);
          box(4, 1, 13, 11, 2, white, ink, 1.4);
        },
        0,
        z,
      );
    }
    function car(x, y, a, z, l, delivered) {
      at(
        x,
        y,
        () => {
          if (l) path('M19 -5L74 -24L74 15L19 3', '#ffda4f6b', null);
          box(-18, -24, 31, 31, 12, '#d18e5c', ink, 2.7);
          box(-13, -19, 22, 16, 6, '#d2e8dd', ink, 1.6);
          box(-29, -7, 57, 24, 8, '#de805d', ink, 2.4);
          if (!delivered) parcel(-21, -12, 0.53);
          for (let j of [-15, 15]) {
            circle(j, 16, 9, ink, ink);
            circle(j, 16, 4, '#ffe9bd', null);
          }
          circle(26, 1, 5, l ? '#ffd740' : white, ink, 1.7);
          eye(1, -11, 3);
          line('M-4 4h10', '#ffd8ab', 2.3);
        },
        a,
        z,
      );
    }
    function sign(x, y, k, z = 1) {
      at(
        x,
        y,
        () => {
          if (k === 0) flower(0, 0, 0.91, '#e99474');
          if (k === 1) {
            leaf(-8, 13, 1.14, 0.35, '#93bd7d');
            line('M-3 3l-3 -9', ink, 1.6);
          }
          if (k === 2) path('M-16 7C-25 0 -19 -9 -10 -8Q-4 -25 8 -9Q23 -7 16 8Z', '#a8cfd4', ink, 2);
        },
        0,
        z,
      );
    }
    const coords = n => {
      const [x, y] = M.xy(n);
      return [52 + x * 66, 42 + y * 65];
    };
    function draw() {
      const b = D.boards[S.map],
        f = U.path?.[U.index] || { n: b.start, l: 0, d: 0 };
      const last = U.path?.slice(0, U.index + 1).findLast(u => u.id >= 0);
      for (let n = 0; n < 35; n++) {
        const [x, y] = coords(n),
          c = b.cells[n];
        box(
          x - 31,
          y - 31,
          62,
          62,
          11,
          c || [b.start, b.target].includes(n) ? '#fff3d9' : '#e0e5c9',
          c?.lever ? gold : '#c5b399',
          c?.lever ? 5 : 1.45,
        );
        if (n === b.target) {
          parcel(x, y, 0.82);
          if (b.drive) arrow(x, y - 20, (b.exit * pi) / 2, 0.68, red);
        } else if (n === b.start) {
          line(`M${x - 25} ${y - 7}l25 -18 25 18`, red, 4.5);
          arrow(x, y + 9, 0);
        } else if (c) sign(x, y, c.id, 1.12);
        else {
          leaf(x, y + 6, 0.42, -1.19);
          leaf(x, y + 5, 0.55, 0.37);
        }
      }
      if (U.path)
        dotDash(
          U.path.slice(0, U.index + 1).map(v => coords(v.n)),
          f.full ? gold : green,
          3.5,
        );
      const [x, y] = coords(f.n);
      if (f.id >= 0 && !U.busy) {
        const d = U.drag?.d ?? f.d;
        for (const u of U.path.slice(0, U.index))
          if (u.id === f.id && u.before === f.before) circle(...coords(u.n), 27, null, blue, 2.7);
        const angle = d * pi / 2;
        const dx = Math.cos(angle), dy = Math.sin(angle);
        arrow(x + 29 * dx, y + 29 * dy, angle, 0.72, U.drag?.d != null ? green : blue);
        if (U.drag?.d != null) {
          const good = d !== (U.path[U.index - 1].d + 2) % 4;
          circle(x + dx * 64, y + dy * 64, 22, '#fff4d582', good ? green : red, 3);
          if (good) arrow(x + dx * 64, y + dy * 64, angle, 1, green);
          else mark(x + dx * 64, y + dy * 64, false);
        }
      }
      const prev = U.path?.[U.index - 1] || f,
        [a, before] = coords(prev.n),
        p = U.busy ? ease(U.tick / (book.slow ? 320 : 114)) : 1;
      const X = linear(a, x, p),
        Y = linear(before, y, p);
      if (f.d === 2) at(X, Y, () => car(0, 0, 0, 0.87, f.l, f.full), 0, -1, 1);
      else car(X, Y, (f.d * pi) / 2, 0.87, f.l, f.full);
      if (f.error) mark(x + 18, y - 18, false);
      for (let j = 0; j < 3; j++)
        choice(
          545,
          66 + j * 103,
          j === S.map,
          () => {
            label(0, 0, j + 1, 29);
            if (U.pass > j) mark(31, -18);
          },
          112,
          85,
        );
      for (let j = 0; j < 3; j++) {
        if (mode === 2)
          choice(
            148 + j * 127,
            360,
            S.switches[j],
            () => {
              sign(-22, 1, j, 0.82);
              lamp(21, -1, S.switches[j], 0.68);
            },
            104,
            44,
          );
        else sign(148 + j * 127, 361, j, 1);
      }
      if (U.path && !U.busy && U.index < U.path.length - 1) badge(48, 359, U.index + 1, blue);
      for (let l = 0; l < 2; l++) {
        lamp(49, 414 + 80 * l, l, 1);
        for (let j = 0; j < 3; j++) {
          const highlight = last?.id === j && (last.before ?? last.l) === l;
          choice(
            148 + j * 127,
            414 + 80 * l,
            highlight,
            () => {
              const d = S.rules[l][j] - 1;
              if (d) {
                line(`M0 18V-1Q0 -10 ${d * 10} -10H${d * 21}`, ink, 4);
                arrow(d * 14, -10, d === 1 ? 0 : pi, 0.78);
              } else arrow(0, 0, -pi / 2, 1.35);
              if (highlight && f.error) mark(35, -15, false);
            },
            104,
            68,
          );
        }
      }
      choice(
        548,
        447,
        S.flip,
        () => {
          parcel(0, -43);
          arrow(0, 0, pi / 2, 0.76);
          lamp(0, 42, S.flip, 0.95);
        },
        111,
        173,
      );
    }
    function down(x, y) {
      if (y < 332 && x < 487) {
        if (U.path) {
          const n = clamp(round((x - 52) / 66), 0, 6) + 7 * clamp(round((y - 42) / 65), 0, 4);
          U.shown = max(U.shown || 0, U.index);
          const k = U.path.findLastIndex((v, j) => v.n === n && j <= U.shown);
          if (k >= 0) {
            U.index = U.path[U.index].n === n ? U.index : k;
            lastFlash = '';
            if (U.path[U.index].id >= 0) U.drag = { x, y };
          }
        }
        return;
      }
      U = {};
      mutate(() => {
        if (y < 332) S.map = clamp(round((y - 66) / 103), 0, 2);
        else if (x > 480) S.flip = !S.flip;
        else if (mode === 2 && y < 383) {
          const k = clamp(round((x - 148) / 127), 0, 2);
          S.switches[k] = !S.switches[k];
        } else {
          let l = Number(y > 453),
            j = clamp(round((x - 148) / 127), 0, 2);
          S.rules[l][j] = (S.rules[l][j] + 1) % 3;
        }
      });
    }
    function direct(d) {
      const change = M.retarget(D.boards[S.map], S.rules, S.flip, S.switches, U.path, U.index, d);
      if (!change) return;
      const earlier = change.first < U.index;
      mutate(() => {
        S.rules = change.rules;
        U = { path: change.path, index: change.first, tick: 0 };
      });
      if (earlier) flash('earlier');
    }
    function begin() {
      U.shown = 0;
      U.path = M.run(D.boards[S.map], S.rules, S.flip, S.switches);
      U.index = 0;
      U.tick = 0;
    }
    function single() {
      if (!U.path || U.index === U.path.length - 1) begin();
      else U.index++;
      if (U.path[U.index].error) flash(U.path[U.index].error);
      commit();
    }
    function step(dt) {
      if (!U.busy) return;
      U.tick += dt;
      if (U.tick < (book.slow ? 380 : 132)) return true;
      U.tick = 0;
      if (U.index < U.path.length - 1) {
        U.index++;
        return true;
      }
      const f = U.path.at(-1);
      if (!f.ok) {
        U.busy = false;
        flash(f.error, 4400);
        commit();
        return;
      }
      U.pass++;
      U.steps += U.path.length;
      if (U.pass === 3) {
        U.busy = false;
        summary(U.steps <= D.boards.reduce((n, b) => n + b.par, 0) ? 3 : 2, '');
        commit();
        return;
      }
      S.map = U.pass;
      begin();
      refresh();
      return true;
    }
    function hint() {
      const last = U.path
        ?.slice(0, U.index + 1)
        .findLast(v => v.id >= 0 && v.turn !== D.rules[v.before ?? v.l][v.id]);
      clue(() => {
        U = {};
        if (last) {
          const l = last.before ?? last.l;
          S.rules[l][last.id] = D.rules[l][last.id];
          return;
        }
        if (mode === 2)
          for (let j = 0; j < 3; j++)
            if (S.switches[j] !== D.switches[j]) {
              S.switches[j] = D.switches[j];
              return;
            }
        for (let l = 0; l < 2; l++)
          for (let j = 0; j < 3; j++)
            if (S.rules[l][j] !== D.rules[l][j]) {
              S.rules[l][j] = D.rules[l][j];
              return;
            }
        S.flip = true;
      });
    }
    return {
      key(k) {
        if (U.busy) {
          if (k !== 'escape') return false;
          $('main').click();
        } else if (k === 'h') useTool(2);
        else if (/^[daws]$/.test(k) && U.path?.[U.index]?.id >= 0) direct('dsaw'.indexOf(k));
        else if (k === ' ' || k === 'arrowright') single();
        else if (k === 'arrowleft' && U.path) {
          U.shown = max(U.shown || 0, U.index);
          U.index = max(0, U.index - 1);
          lastFlash = '';
          refresh();
        } else if (k === 'm') keys.playAt(548, 66 + 103 * ((S.map + 1) % 3));
        else if (k === 'p') keys.playAt(548, 447);
        else if (/^[1-6]$/.test(k)) {
          const i = Number(k) - 1;
          keys.playAt(148 + 127 * (i % 3), i < 3 ? 414 : 494);
        } else if (mode === 2 && /^[7-9]$/.test(k)) keys.playAt(148 + 127 * (Number(k) - 7), 360);
        else return false;
        return true;
      },
      keyArt() {
        for (let j = 0; j < 3; j++) {
          const x = 111 + 127 * j;
          keyMark(x, 398, j + 1);
          keyMark(x, 479, j + 4);
          if (mode === 2) keyMark(x - 16, 356, j + 7, S.switches[j]);
        }
        keyMark(504, 382, 'P', S.flip);
      },
      initial: (i, m) => ({
        ...base(i, m),
        rules: range(2, () => [1, 1, 1]),
        flip: false,
        map: 0,
        switches: [false, false, false],
      }),
      valid: (s, i, m) =>
        validLevel(s, i, m) &&
        index(s.map, 3) &&
        Array.isArray(s.rules) && s.rules.length === 2 &&
        s.rules.every(v => Array.isArray(v) && v.length === 3 && v.every(k => index(k, 3))) &&
        (s.switches === undefined || (Array.isArray(s.switches) && s.switches.length === 3 &&
          s.switches.every(v => typeof v === 'boolean'))) &&
        typeof s.flip === 'boolean',
      restore() {
        S.switches ??= [false, false, false];
        D = M.plan(level, mode);
      },
      draw,
      down,
      move(x, y) {
        if (!U.drag) return;
        const dx = x - U.drag.x, dy = y - U.drag.y;
        U.drag.d = max(abs(dx), abs(dy)) < 32 ? null :
          abs(dx) > abs(dy) ? (dx < 0 ? 2 : 0) : (dy < 0 ? 3 : 1);
      },
      up() {
        const d = U.drag?.d;
        U.drag = null;
        if (d != null) direct(d);
      },
      help() {
        sheet.append(element('p', t('steer')), element('p', t('earlier')));
      },
      hint,
      go() {
        if (U.busy) {
          U.busy = false;
          return;
        }
        U = { busy: true, pass: 0, steps: 0 };
        S.map = 0;
        begin();
      },
      step,
      tools: () => [
        ['step', single, false, U.busy],
        [
          'slow',
          () => {
            book.slow = !book.slow;
            commit();
          },
          book.slow,
        ],
        gainTool(),
      ],
      tip: () =>
        t(
          U.path?.[U.index]?.error ||
            (!U.busy && U.path?.[U.index]?.id >= 0 && 'steer') ||
            (mode === 2
              ? U.path
                ? 'deepRules'
                : 'deepGuide'
              : level >= 12
                ? 'thru'
                : mode
                  ? 'variant'
                  : S.rules[0].every(n => n === 1)
                    ? 'guide'
                    : 'extra'),
        ),
      status: () => (U.pass || 0) + ' / 3',
      button: () => (U.busy ? 'stop' : 'run'),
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
    rate: s => {
      const { boards } = M.plan(s.i, s.m);
      const paths = boards.map(b => M.run(b, s.rules, s.flip, s.switches || [false, false, false]));
      if (paths.some(p => !p.at(-1).ok)) return 0;
      return paths.reduce((n, p) => n + p.length, 0) <= boards.reduce((n, b) => n + b.par, 0) ? 3 : 2;
    },
  });
  const resumeMode = !F && index(book.mode, app.modes || 2) ? book.mode : 0;
  visit(index(level, app.limit?.(resumeMode) || count) ? level : 0, resumeMode);
  fit();
})();
