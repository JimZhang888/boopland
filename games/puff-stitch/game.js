/* Boopland · 缝一只会跳的气球 */
(() => {
  'use strict';
  const slug = 'puff-stitch',
    count = 24;
  const text = {
    bothFlow: "同步充气|In sync|同時|동시|Synchro|Synchron|A la vez|Juntas|Cùng lúc|Eşzamanlı|Serentak|同步充氣|Вместе|Insieme".split("|"),
    rearFlow: "后腿先|Rear first|後ろから|뒤 먼저|Arrière 1|Hinten 1|Atrás 1|Trás 1|Sau trước|Arka 1|Belakang 1|後腿先|Задняя 1|Dietro 1".split("|"),
    frontFlow: "前腿先|Front first|前から|앞 먼저|Avant 1|Vorne 1|Delante 1|Frente 1|Trước 1|Ön 1|Depan 1|前腿先|Передняя 1|Davanti 1".split("|"),
    flowTip: "点充气顺序或按 F。后腿先鼓能冲远，前腿先鼓可抑制前倾。|Tap the fill order or press F. Rear first adds range. Front first reduces forward tilt.|順序をタップか F。後ろから膨らませて遠くへ、前からで前傾を抑える。|순서를 탭하거나 F를 눌러요. 뒤부터 넣으면 더 멀리, 앞부터 넣으면 덜 기울어요.|Touchez l’ordre ou F. Arrière d’abord pour la distance, avant pour limiter la bascule.|Reihenfolge antippen oder F. Hinten zuerst für Weite, vorn zuerst gegen Vorneigen.|Toca el orden o pulsa F. Atrás primero para ir lejos, delante para frenar la inclinación.|Toque na ordem ou pressione F. Trás primeiro dá alcance, frente reduz a inclinação.|Chạm thứ tự hoặc nhấn F. Chân sau trước để nhảy xa, chân trước để bớt chúi.|Sıraya dokun veya F’ye bas. Önce arka bacak menzili artırır, ön bacak eğimi azaltır.|Ketuk urutan atau tekan F. Belakang dulu untuk jarak, depan untuk kurangi kemiringan.|點充氣順序或按 F。後腿先鼓能衝遠，前腿先鼓可抑制前傾。|Нажми на порядок или F. Задняя первой для дальности, передняя против наклона вперёд.|Tocca l’ordine o premi F. Prima dietro per la distanza, prima davanti per ridurre l’inclinazione.".split("|"),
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
      "1、2 选后腿或前腿的缝线，3、4 换气管。5 选配重，6 选气量，7 选喷气时机。方向键调整，B 切换两跳。 回车确认，Z 撤销，Y 重做，Esc 取消。",
      "1 and 2 select the rear and front seams. 3 and 4 change the pipes. Select the weight with 5, air with 6 and boost timing with 7. Adjust with the arrows. B switches jumps. Enter confirms. Z undoes, Y redoes and Esc cancels.",
      "1・2で後ろ足、前足の縫い目を選び、3・4で管を変更。5はおもり、6は空気量、7は噴射時刻。矢印で調整、Bで二つのジャンプを切り替え。 Enterで決定、Zで戻す、Yでやり直す、Escで中止。",
      "1과 2로 뒷발과 앞발의 솔기를 고르고 3과 4로 관을 바꿔요. 5는 무게추, 6은 공기량, 7은 분사 시점이에요. 방향키로 조절하고 B로 두 점프를 바꿔요. Enter로 확인, Z로 실행 취소, Y로 다시 실행, Esc로 취소해요.",
      "1 et 2 choisissent les coutures arrière et avant. 3 et 4 changent les tuyaux. 5 pour le poids, 6 pour l’air et 7 pour le moment de la poussée. Réglez avec les flèches. B change de saut. Entrée valide, Z annule, Y rétablit et Échap interrompt le geste.",
      "1 und 2 wählen die hintere und vordere Naht. 3 und 4 wechseln die Schläuche. 5 wählt das Gewicht, 6 die Luftmenge und 7 den Zeitpunkt des Schubs. Pfeile zum Einstellen. B wechselt den Sprung. Enter bestätigt, Z macht rückgängig, Y stellt wieder her, Esc bricht ab.",
      "1 y 2 eligen las costuras trasera y delantera. 3 y 4 cambian los tubos. 5 elige el peso, 6 el aire y 7 el momento del impulso. Ajusta con las flechas. B cambia de salto. Intro confirma, Z deshace, Y rehace y Esc cancela.",
      "1 e 2 escolhem as costuras traseira e dianteira. 3 e 4 trocam os tubos. 5 escolhe o peso, 6 o ar e 7 o momento do impulso. Ajuste com as setas. B alterna entre os saltos. Enter confirma, Z desfaz, Y refaz e Esc cancela.",
      "1 và 2 chọn đường may chân sau và trước. 3 và 4 đổi ống. 5 chọn quả cân, 6 chọn lượng khí, 7 chọn lúc phun. Dùng mũi tên để chỉnh. B đổi lần nhảy. Enter xác nhận, Z hoàn tác, Y làm lại, Esc hủy thao tác.",
      "1 ve 2 arka ve ön dikişi seçer. 3 ve 4 hortumları değiştirir. 5 ile ağırlığı, 6 ile havayı, 7 ile itiş anını seç. Oklarla ayarla. B ile sıçramayı değiştir. Enter onaylar, Z geri alır, Y yineler, Esc iptal eder.",
      "1 dan 2 memilih jahitan kaki belakang dan depan. 3 dan 4 mengganti selang. 5 memilih beban, 6 udara, 7 waktu dorongan. Atur dengan panah. B mengganti lompatan. Enter untuk konfirmasi, Z untuk urung, Y untuk ulangi, Esc untuk batal.",
      "1、2 選後腿或前腿的縫線，3、4 換氣管。5 選配重，6 選氣量，7 選噴氣時機。方向鍵調整，B 切換兩跳。 Enter 確認，Z 復原，Y 重做，Esc 取消。",
      "1 и 2 выбирают швы задней и передней лапок, 3 и 4 меняют трубки. 5 выбирает груз, 6 — воздух, 7 — момент толчка. Регулируйте стрелками. B меняет прыжок. Enter подтверждает, Z отменяет, Y возвращает, Esc прерывает действие.",
      "1 e 2 scelgono le cuciture posteriori e anteriori. 3 e 4 cambiano i tubi. 5 seleziona il peso, 6 l’aria, 7 il momento della spinta. Regola con le frecce. B cambia salto. Invio conferma, Z annulla, Y ripristina ed Esc interrompe.",
    ],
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
      "Balon yang Melompat",
      "縫一隻會跳的氣球",
      "Сшей прыгучий шарик",
      "Il palloncino che salta",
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
      "Khâu túi khí vào chân thú bông, nối các ống to nhỏ rồi bóp bóng bơm xem bạn ấy nhảy được bao xa.",
      "Oyuncağın bacaklarına hava odacıkları dik, ince ve kalın hortumları bağla. Pompayı sıkıp ne kadar uzağa zıpladığına bak.",
      "Jahit ruang udara di kaki boneka, pasang selang kecil dan besar, lalu remas pompa untuk menguji seberapa jauh ia melompat.",
      "在布偶腿上縫出氣室，接好粗細氣管，捏動氣囊試試能跳多遠。",
      "Прошейте воздушные камеры в лапках игрушки. Подберите трубки разной толщины и сожмите грушу. Далеко ли прыгнет зверёк?",
      "Cuci camere d’aria nelle zampe del pupazzo, collega tubicini di vario spessore e premi la pompetta. Quanto lontano salterà?",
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
    branch: ['裁缝铺', 'Workshop', '仕立て屋', '공방', 'Atelier', 'Werkstatt', 'Taller', 'Ateliê', "Tiệm may", "Terzi", "Penjahit", "裁縫鋪", "Ателье", "Sartoria"],
    variant: [
      '自由调节针脚，试跳后保存会动的玩偶。',
      'Tune the seams and keep a moving toy after testing.',
      '自由に縫って動く人形を保存。',
      '마음대로 꿰매고 움직이는 인형을 저장해요.',
      'Cousez librement et gardez le jouet animé.',
      'Nähe frei und sichere dein bewegliches Tier.',
      'Cose a tu gusto y guarda el juguete móvil.',
      'Costure à vontade e salve o boneco animado.',
      "Tự chỉnh đường may rồi cho thú bông nhảy thử. Lưu lại để xem bạn ấy nhảy bất cứ lúc nào.",
      "Dikişleri dilediğin gibi ayarla. Oyuncağı zıplatıp hareketli hâliyle kaydet.",
      "Atur jahitan sesukamu. Uji lompatan lalu simpan boneka yang bisa bergerak.",
      "自由調節針腳，試跳後儲存會動的玩偶。",
      "Подберите швы по своему вкусу. Испытайте прыжок и сохраните игрушку в движении.",
      "Regola le cuciture come vuoi, prova il salto e salva il pupazzo in movimento.",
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
      "Kéo đường may để chỉnh túi khí. Chạm ống cong để đổi độ rộng. Kéo vạch bơm rồi thử nhảy.",
      "Odayı ayarlamak için dikişi sürükle. Kalınlığı değiştirmek için kıvrık hortuma dokun. Hava miktarını ayarlayıp zıplat.",
      "Geser jahitan untuk mengatur ruang udara. Ketuk selang melengkung untuk mengubah diameternya. Geser pengatur udara lalu coba melompat.",
      "拖布縫調氣室，點彎管變粗細，拉氣囊刻度試跳。",
      "Перетащите шов, чтобы изменить камеру. Нажмите на изогнутую трубку, чтобы сменить толщину. Выберите объём воздуха и испытайте прыжок.",
      "Trascina la cucitura per regolare la camera e tocca il tubo curvo per cambiarne lo spessore. Regola l’aria e prova il salto.",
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
      "Túi khí càng cao càng mạnh. Ống nhỏ bơm chậm hơn. Chân sau đạp trước sẽ đẩy bạn ấy tới trước. Dời quả cân để tránh chúi đầu.",
      "Yüksek oda daha güçlü iter. İnce hortum yavaş dolar. Arka bacak önce iterse oyuncak ileri gider. Öne devrilmesin diye ağırlığı kaydır.",
      "Makin tinggi ruang udara, makin kuat dorongannya. Selang kecil lebih lambat terisi. Agar maju, kaki belakang harus menolak dulu. Geser pemberat supaya tidak menukik.",
      "氣室越高蓄力越大。細管充得慢，後腿先蹬就向前。移動配重防前傾。",
      "Чем выше камера, тем сильнее толчок. Через узкую трубку воздух идёт медленнее. Для прыжка вперёд сначала должна оттолкнуться задняя лапа. Сдвиньте грузик, чтобы игрушка не клюнула носом.",
      "Una camera più alta dà più spinta. I tubi stretti si riempiono lentamente. Se spinge prima la zampa posteriore, il pupazzo avanza. Sposta il peso per non farlo inclinare in avanti.",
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
      "Chạm chuông, vượt nước, chui cổng hay nhảy rào rồi đáp giữa đệm xanh. Nét đứt dự báo đường đi của ngực.",
      "Zile dokun, suyu geç, kapının altından veya engelin üstünden geçip yeşil minderin ortasına in. Kesik çizgi göğsün izleyeceği yolu gösterir.",
      "Sentuh lonceng, lewati air, masuk ke bawah gerbang atau lompati rintangan, lalu mendarat di tengah matras hijau. Garis putus-putus menunjukkan perkiraan lintasan dada.",
      "摸鈴、越水、鑽門、跨欄，最後落在綠墊中央。虛線預估心口軌跡。",
      "Коснитесь колокольчика, перепрыгните воду или барьер либо проскочите под воротами. Приземлитесь в центре зелёного мата. Пунктир показывает путь груди игрушки.",
      "Tocca il campanello, supera l’acqua, passa sotto la porta o salta l’ostacolo. Atterra al centro del tappetino verde. La linea tratteggiata anticipa il percorso del petto.",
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
      "Mất thăng bằng rồi. Dời quả cân sang bên kia.",
      "Denge bozuldu. Ağırlığı öbür tarafa kaydır.",
      "Hampir terbalik. Geser pemberat ke sisi lain.",
      "重心太偏，往另一側移動配重。",
      "Игрушка заваливается. Сдвиньте грузик в другую сторону.",
      "Il pupazzo si sbilancia. Sposta il peso dall’altra parte.",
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
      "Cần nhảy cao hơn. Thử bơm thêm khí.",
      "Biraz daha yükseğe çıkmak için havayı artır.",
      "Perlu lebih tinggi. Coba tambah udara.",
      "再跳高些，試試加大氣量。",
      "Нужно выше. Добавьте воздуха.",
      "Serve un salto più alto. Aggiungi aria.",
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
      "Chạm cổng rồi. Bớt khí một chút.",
      "Kapıya çarptı. Biraz hava azalt.",
      "Terbentur gerbang. Kurangi sedikit udara.",
      "碰到門了，少充點氣。",
      "Задели ворота. Убавьте воздух.",
      "Hai urtato la porta. Riduci un po’ l’aria.",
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
      "Lệch đệm rồi. Chỉnh độ trễ giữa hai chân.",
      "İniş noktası kaydı. İki bacağın dolma süreleri arasındaki farkı değiştir.",
      "Pendaratan meleset. Ubah selisih waktu pengisian kedua kaki.",
      "落點偏了，改變前後腿的充氣時差。",
      "Промах. Измените разницу во времени наполнения лапок.",
      "Atterraggio fuori centro. Cambia il ritardo tra le zampe.",
    ],
    jump: ['捏气囊', 'Squeeze', '押す', '누르기', 'Presser', 'Drücken', 'Apretar', 'Apertar', "Bóp bóng bơm", "Pompayı sık", "Remas pompa", "捏氣囊", "Сжать грушу", "Premi la pompetta"],
    rear: ['后腿', 'Rear', '後ろ', '뒤', 'Arrière', 'Hinten', 'Atrás', 'Trás', "Chân sau", "Arka", "Belakang", "後腿", "Задняя", "Dietro"],
    front: ['前腿', 'Front', '前', '앞', 'Avant', 'Vorn', 'Frente', 'Frente', "Chân trước", "Ön", "Depan", "前腿", "Передняя", "Davanti"],
    mass: ['配重', 'Ballast', '重り', '추', 'Poids', 'Last', 'Peso', 'Peso', "Quả cân", "Ağırlık", "Beban", "配重", "Груз", "Peso"],
    air: ['气量', 'Air', '空気', '공기', 'Air', 'Luft', 'Aire', 'Ar', "Khí", "Hava", "Udara", "氣量", "Воздух", "Aria"],
    gate: [
      '从门下钻过，脚落绿垫。减气量可以压低弧线。',
      'Clear the arch and land on green. Less air lowers the arc.',
      '門をくぐって緑へ。空気を減らすと低く飛びます。',
      '문 아래 지나 초록에 착지. 공기를 줄이면 낮게 날아요.',
      'Passez sous l’arche et visez le vert. Moins d’air abaisse la courbe.',
      'Unter dem Tor hindurch ins Grüne. Weniger Luft senkt die Kurve.',
      'Pasa bajo el arco y cae en verde. Menos aire baja la curva.',
      'Passe por baixo do arco e pouse no verde. Menos ar baixa a curva.',
      "Chui qua cổng rồi đáp lên đệm xanh. Bớt khí để bay thấp hơn.",
      "Kapının altından geçip yeşil mindere in. Yayı alçaltmak için havayı azalt.",
      "Lewati bawah gerbang dan mendarat di matras hijau. Kurangi udara agar lompatan lebih rendah.",
      "從門下鑽過，腳落綠墊。減氣量可以壓低弧線。",
      "Пройдите под воротами и приземлитесь на зелёный мат. Убавьте воздух, чтобы прыгнуть ниже.",
      "Passa sotto la porta e atterra sul tappetino verde. Con meno aria la traiettoria si abbassa.",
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
      "Đáp lên đệm xanh. Chạm ống dưới chân trước để chân sau đạp trước.",
      "Yeşil mindere in. Arka bacağın önce itmesi için ön bacağın altındaki hortuma dokun.",
      "Mendaratlah di matras hijau. Ketuk selang di bawah kaki depan agar kaki belakang menolak dulu.",
      "落在綠墊上。點前腿下方的管子，讓後腿先發力。",
      "Цель — зелёный мат. Нажмите на трубку под передней лапкой, чтобы задняя оттолкнулась первой.",
      "Atterra sul tappetino verde. Tocca il tubo sotto la zampa anteriore per far spingere prima quella posteriore.",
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
      "Hai cú nhảy dùng chung đường may, ống và quả cân. Đổi Ⅰ và Ⅱ để chỉnh khí riêng. Một lượt thử phải vượt cả hai.",
      "İki sıçramada da dikişler, hortumlar ve ağırlık aynı. Ⅰ ve Ⅱ ile havayı ayrı ayrı ayarla. Tek denemede iki engeli de geç.",
      "Kedua lompatan memakai jahitan, selang, dan pemberat yang sama. Pilih Ⅰ dan Ⅱ untuk mengatur udara masing-masing. Lewati keduanya dalam satu percobaan.",
      "兩跳共用針腳、管子和配重。切換 Ⅰ Ⅱ 分別調氣量，一次試跳要連過兩關。",
      "В двух прыжках швы, трубки и грузик одинаковы. Переключайте Ⅰ и Ⅱ, чтобы задать воздух отдельно. Пройдите оба испытания за одну попытку.",
      "I due salti condividono cuciture, tubi e peso. Passa da Ⅰ a Ⅱ per regolare l’aria di ciascuno. Superali entrambi in un solo tentativo.",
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
      "Đổi I / II",
      "I / II seç",
      "Ganti I / II",
      "切換 Ⅰ Ⅱ",
      "Смена I / II",
      "Cambia I / II",
    ],
    deep: ['二次喷气', 'Air jet', '噴射', '분사', 'Jet', 'Luftstoß', 'Impulso', 'Impulso', "Phun lần hai", "İkinci itiş", "Dorong lagi", "二次噴氣", "Два импульса", "Secondo getto"],
    deepGuide: [
      '胸口蓝袋喷气，再加一次速。用中间滑杆定时，穿过金环后落绿垫。',
      'Time a second push with the middle slider. Guide the blue chest pouch through the hoop and land on green.',
      '中央のつまみで胸の袋の噴射時刻を決め、輪を通って緑へ。',
      '가운데 조절기로 가슴 주머니의 분사 시점을 정해 고리를 지나 초록에 착지해요.',
      'Réglez le jet du sac bleu au milieu. Passez l’anneau et visez le vert.',
      'Mittlerer Regler bestimmt den Schub. Blauen Brustbeutel durch den Ring führen, auf Grün landen.',
      'Ajusta el segundo impulso en el centro. Pasa la bolsa azul por el aro y cae en verde.',
      'Ajuste o impulso central. Passe a bolsa azul pelo aro e pouse no verde.',
      "Túi xanh trước ngực phun khí để tăng tốc. Kéo thanh giữa để chọn lúc phun, bay qua vòng vàng rồi đáp lên đệm xanh.",
      "Göğüsteki mavi torba ikinci kez itiş sağlar. Zamanını ortadaki sürgüyle ayarla, altın halkadan geçip yeşil mindere in.",
      "Kantung biru di dada memberi dorongan kedua. Atur waktunya dengan penggeser tengah, lewati cincin emas, lalu mendarat di matras hijau.",
      "胸口藍袋噴氣，再加一次速。用中間滑桿定時，穿過金環後落綠墊。",
      "Синий мешочек на груди даёт второй толчок. Средним ползунком выберите момент, пролетите сквозь золотое кольцо и сядьте на зелёный мат.",
      "La sacca blu sul petto dà una seconda spinta. Scegli quando con il cursore centrale. Passa nell’anello dorato e atterra sul tappetino verde.",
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
      "Phun sớm thì bay xa hơn. Phun muộn dễ chúi đầu. Chấm xanh là lúc phun, nét mờ là đường bay trước.",
      "Erken itiş daha uzağa taşır, geç itiş öne eğebilir. Mavi nokta itiş anını, soluk çizgi önceki yolu gösterir.",
      "Dorongan awal membuat lompatan lebih jauh. Terlambat mendorong membuat boneka menukik. Titik biru menandai waktu dorongan, garis samar adalah lintasan sebelumnya.",
      "越早噴越遠，越晚噴越前傾。藍點標出噴氣時刻，淡線是上次軌跡。",
      "Чем раньше толчок, тем дальше полёт. При позднем толчке игрушка наклоняется вперёд. Синяя точка отмечает момент толчка, бледная линия — прошлый прыжок.",
      "Una spinta anticipata porta più lontano. Una tardiva inclina in avanti. Il punto blu indica l’istante della spinta, la linea chiara il salto precedente.",
    ],
    valve: ['喷气', 'Jet', '噴射', '분사', 'Jet', 'Stoß', 'Chorro', 'Jato', "Phun khí", "İtiş", "Semburan", "噴氣", "Толчок", "Getto"],
    rise: [
      '蓝袋从环下经过，试试加气。',
      'Below the hoop. Add air.',
      '輪の下。空気を増やす。',
      '고리 아래. 공기를 더해요.',
      'Trop bas. Ajoutez de l’air.',
      'Zu tief. Mehr Luft.',
      'Muy bajo. Añade aire.',
      'Baixo. Ponha ar.',
      "Túi xanh đi dưới vòng. Thử bơm thêm khí.",
      "Mavi torba halkanın altında kaldı. Hava ekle.",
      "Kantung biru lewat di bawah cincin. Tambah udara.",
      "藍袋從環下經過，試試加氣。",
      "Мешочек прошёл ниже кольца. Добавьте воздуха.",
      "La sacca è passata sotto l’anello. Aggiungi aria.",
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
      "Túi xanh cao hơn vòng. Thử bớt khí.",
      "Mavi torba halkanın üstünde. Havayı azalt.",
      "Kantung biru lewat di atas cincin. Kurangi udara.",
      "藍袋高過環了，試試減氣。",
      "Мешочек выше кольца. Убавьте воздух.",
      "La sacca è passata sopra l’anello. Riduci l’aria.",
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
      "Sắp tới đệm rồi. Phun khí sớm hơn một chút.",
      "Mindere az kaldı. İtişi erkene al.",
      "Hampir sampai matras. Majukan waktu dorongan.",
      "差一點夠到綠墊。把噴氣時間提前。",
      "Чуть не долетели до мата. Сделайте второй толчок раньше.",
      "Manca poco al tappetino. Anticipa il getto.",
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
      "Bay quá đệm rồi. Thử phun khí muộn hơn.",
      "Minderi geçti. İtişi geciktir.",
      "Melewati matras. Mundurkan waktu dorongan.",
      "越過綠墊了。試著晚一點噴氣。",
      "Перелетели через мат. Сделайте толчок позже.",
      "Hai superato il tappetino. Ritarda il getto.",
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
    // Three quilt steps and three tube widths set air volume and response time independently.
    function pressure(seam, pipe, t) {
      return (1 - Math.exp(-t / (0.1 + 0.17 * pipe + 0.045 * seam))) * (1 + seam * 0.16);
    }
    function motion(s) {
      // The second valve opens later, but the pump stops at the same time.
      const air = t => s.seams.map((n, j) => {
        const pause = s.flow && s.flow !== j + 1 ? .105 : 0;
        return pressure(n,s.pipes[j],max(0,t-pause));
      });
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
        if (S.flow) {
          const first = S.flow === j + 1;
          badge(x+23,451,first ? 'Ⅰ' : 'Ⅱ', first ? green : ink);
        }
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
        S.flow = 0;
        Object.assign(S, clone(Course.witness));
      });
    }
    function sequence() {
      if (U.busy) return;
      mutate(() => {
        S.flow = ((S.flow || 0) + 1) % 3;
        U.time = 0;
        flash('flowTip');
      });
    }
    let control = 5;
    function controls() {
      return [S.seams[0], S.seams[1], S.pipes[0], S.pipes[1], S.balance, leg() ? S.reserve : S.power, S.valve];
    }
    function handlePoint(i, v) {
      if (i < 2) return [67 + i * 140, 423 - 26 * v];
      if (i < 4) return [67 + (i - 2) * 140, 505];
      return [398 + 175 * v / (i === 4 ? 2 : 3), i === 4 ? 356 : i === 5 ? 503 : 431];
    }
    return {
      resetCursor() { control = 5; },
      key(k) {
        if (U.busy) return false;
        if (k === 'f') sequence();
        else if (k === 'b' && linked()) switchLeg();
        else if (k === 'h' && mode !== 1) useTool(tools.length - 1);
        else if (/^[1-7]$/.test(k)) {
          if (k === '7' && mode !== 2) return false;
          control = Number(k) - 1;
          if (control === 2 || control === 3) keys.playAt(...handlePoint(control, 0));
        } else {
          if (control === 6 && mode !== 2) control = 5;
          const v = controls()[control], limit = control <= 4 ? 2 : 3;
          const step = k === 'arrowleft' || k === 'arrowdown' ? -1 : k === 'arrowright' || k === 'arrowup' ? 1 : 0;
          if (!step && k !== ' ') return false;
          if (control === 2 || control === 3) {
            for (let j = 0; j < (step < 0 ? 2 : 1); j++) keys.playAt(...handlePoint(control, 0));
          } else {
            const next = step ? clamp(v + step, 0, limit) : (v + 1) % (limit + 1);
            if (v !== next) keys.playAt(...handlePoint(control, next));
          }
        }
        return true;
      },
      keyArt() {
        const i = control === 6 && mode !== 2 ? 5 : control;
        keyRing(...handlePoint(i, controls()[i]), false, 18);
        const tags = [[128, 357], [267, 357], [128, 481], [267, 481], [598, 355], [598, 503]];
        if (mode === 2) tags.push([598, 431]);
        tags.forEach(([x, y], j) => keyMark(x, y, j + 1, i === j));
      },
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
        [s.pipes, s.seams].every(v => Array.isArray(v) && v.length === 2 && v.every(k => index(k, 3))) &&
        index(s.power, 4) &&
        (s.reserve === undefined || index(s.reserve, 4)) &&
        (s.valve === undefined || index(s.valve, 4)) &&
        (s.flow === undefined || index(s.flow,3)) &&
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
      help: () => sheet.append(element('p', t('flowTip'))),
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
        [['bothFlow','rearFlow','frontFlow'][S.flow || 0], sequence, !!S.flow, U.busy],
        ...(mode === 1 ? [] : [gainTool()]),
      ],
      tip: () =>
        t(
          S.flow && !mode && !linked() ? 'flowTip' :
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
      if (s.m === 1) return 0;
      const first = M.rate(s).score;
      return !s.m && M.plan(s.i, s.m).second ? min(first, M.rate(s, 1).score) : first;
    },
  });
  const resumeMode = !F && index(book.mode, app.modes || 2) ? book.mode : 0;
  visit(index(level, app.limit?.(resumeMode) || count) ? level : 0, resumeMode);
  fit();
})();
