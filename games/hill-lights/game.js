/* Boopland · 下坡点亮夜市 */
(() => {
  'use strict';
  const slug = 'hill-lights',
    count = 30;
  const text = {
    cable: [
      "从车身拖到另一轨的蓝圈站，两车反向走同样远。",
      "Drag a cart to a blue stop on another rail. Both move equally far in opposite directions.",
      "車両を別の線の青い駅へドラッグ。2台が同じ距離を逆向きに進む。",
      "다른 선로의 파란 역으로 차를 끌면 두 차가 반대로 같은 거리만큼 가요.",
      "Glissez un wagon vers un arrêt bleu d’une autre voie. Les deux font le même trajet en sens inverse.",
      "Zieh einen Wagen zum blauen Halt eines anderen Gleises. Beide fahren gleich weit in Gegenrichtung.",
      "Arrastra un carro a una parada azul de otra vía. Ambos recorren lo mismo en sentidos opuestos.",
      "Arraste um carro à parada azul de outra via. Os dois andam a mesma distância em sentidos opostos.",
      "Kéo xe đến trạm xanh trên ray khác. Hai xe đi cùng khoảng cách theo hai hướng ngược nhau.",
      "Arabayı başka hattaki mavi durağa sürükle. İkisi zıt yönde eşit yol alır.",
      "Seret kereta ke halte biru di jalur lain. Keduanya melaju sama jauh ke arah berlawanan.",
      "從車身拖到另一軌的藍圈站，兩車反向走同樣遠。",
      "Тяните вагон к синей станции другого пути. Оба проедут поровну в разные стороны.",
      "Trascina un vagone alla fermata blu di un altro binario. Entrambi si muovono della stessa distanza in versi opposti.",
    ],
    pairKeys: [
      "按 C 选配重车，再换轨选站。每辆车仍按载客情况独立发电或耗电。",
      "C picks the counterweight cart. Switch rail and pick a stop. Each cart’s power depends on its own load.",
      "Cで重り側の車両を選び、別の線で駅を指定。発電・消費は各車の乗客次第。",
      "C로 균형추 차량을 고르고 다른 선로의 역을 고르세요. 전력은 각 차량의 승객 수에 따라 달라요.",
      "C choisit le contrepoids. Changez de voie et choisissez un arrêt. L’énergie dépend de la charge de chaque wagon.",
      "C wählt das Gegengewicht. Wähle dann Gleis und Halt. Die Energie hängt von der Last jedes Wagens ab.",
      "C elige el contrapeso. Cambia de vía y elige parada. La energía depende de la carga de cada carro.",
      "C escolhe o contrapeso. Mude de via e escolha a parada. A energia depende da carga de cada carro.",
      "Nhấn C chọn xe đối trọng, đổi ray và chọn trạm. Điện tùy vào tải của mỗi xe.",
      "C ile denge arabasını seç. Hat değiştirip durak seç. Enerji her arabanın kendi yüküne bağlı.",
      "C memilih kereta penyeimbang. Ganti jalur dan pilih halte. Energi tergantung muatan masing-masing.",
      "按 C 選配重車，再換軌選站。每輛車仍按載客情況獨立發電或耗電。",
      "Нажмите C для выбора противовеса, затем смените путь и выберите станцию. Энергия зависит от груза каждого вагона.",
      "C sceglie il contrappeso. Cambia binario e scegli la fermata. L’energia dipende dal carico di ciascun vagone.",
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
      "1–3 或左右键选轨道，上下键换站。H 提示，完成后按空格回放。 回车确认，Z 撤销，Y 重做，Esc 取消。",
      "Choose a rail with 1–3 or Left and Right. Use Up and Down to change stations. H gives a hint. Press Space to replay after finishing. Enter confirms. Z undoes, Y redoes and Esc cancels.",
      "1～3か左右矢印で線路を選び、上下矢印で駅を変更。Hでヒント。完成後はスペースで再生。 Enterで決定、Zで戻す、Yでやり直す、Escで中止。",
      "1–3이나 좌우 방향키로 선로를 고르고 위아래로 역을 바꿔요. H로 힌트를 보고 완료 후 스페이스로 다시 재생해요. Enter로 확인, Z로 실행 취소, Y로 다시 실행, Esc로 취소해요.",
      "Choisissez la voie avec 1 à 3 ou ← et →. Changez de gare avec ↑ et ↓. H donne un indice. Une fois le trajet terminé, appuyez sur Espace pour le revoir. Entrée valide, Z annule, Y rétablit et Échap interrompt le geste.",
      "Mit 1–3 oder ← und → ein Gleis wählen, mit ↑ und ↓ die Station wechseln. H gibt einen Tipp. Nach dem Ziel spielt die Leertaste die Fahrt erneut ab. Enter bestätigt, Z macht rückgängig, Y stellt wieder her, Esc bricht ab.",
      "Elige una vía con 1–3 o con ← y →. Cambia de estación con ↑ y ↓. H da una pista. Al terminar, pulsa Espacio para ver la repetición. Intro confirma, Z deshace, Y rehace y Esc cancela.",
      "Escolha o trilho com 1–3 ou com ← e →. Troque de estação com ↑ e ↓. H dá uma dica. Ao terminar, pressione Espaço para rever o percurso. Enter confirma, Z desfaz, Y refaz e Esc cancela.",
      "Chọn đường ray bằng 1–3 hoặc ← và →. Dùng ↑ và ↓ để đổi ga. H cho gợi ý. Khi hoàn thành, nhấn phím cách để xem lại. Enter xác nhận, Z hoàn tác, Y làm lại, Esc hủy thao tác.",
      "1–3 veya ← ve → ile rayı seç, ↑ ve ↓ ile istasyonu değiştir. H ipucu verir. Bitince Boşluk ile tekrar izle. Enter onaylar, Z geri alır, Y yineler, Esc iptal eder.",
      "Pilih rel dengan 1–3 atau ← dan →. Ganti stasiun dengan ↑ dan ↓. H memberi petunjuk. Setelah selesai, tekan Spasi untuk memutar ulang. Enter untuk konfirmasi, Z untuk urung, Y untuk ulangi, Esc untuk batal.",
      "1–3 或左右鍵選軌道，上下鍵換站。H 提示，完成後按空白鍵重播。 Enter 確認，Z 復原，Y 重做，Esc 取消。",
      "Клавишами 1–3 или стрелками ← и → выберите путь. Стрелками ↑ и ↓ смените станцию. H даёт подсказку. После финиша нажмите пробел для повтора. Enter подтверждает, Z отменяет, Y возвращает, Esc прерывает действие.",
      "Scegli il binario con 1–3 o con ← e →. Cambia stazione con ↑ e ↓. H dà un indizio. Al termine premi Spazio per rivedere il viaggio. Invio conferma, Z annulla, Y ripristina ed Esc interrompe.",
    ],
    title: [
      '下坡点亮夜市',
      'Downhill Lights',
      '坂道で灯す夜市',
      '내리막 야시장',
      'Le marché des lumières',
      'Licht für den Nachtmarkt',
      'Luces cuesta abajo',
      'Luzes na descida',
      "Xe dốc thắp chợ đêm",
      "Gece pazarını aydınlat",
      "Nyalakan Pasar Malam",
      "下坡點亮夜市",
      "Огни ночного рынка",
      "Luci al mercato notturno",
    ],
    desc: [
      '白天借阳光拉车上坡，夜里放车发电，让烤箱和夜市灯火准时亮起。',
      'Use sunlight to haul carts uphill. Release them at night to power the oven and market lights on time.',
      '昼の太陽で車を坂の上へ。夜は下りながら発電し、オーブンと夜市を灯そう。',
      '낮에는 햇빛으로 수레를 끌어 올리고 밤에는 내려보내 오븐과 야시장에 전기를 공급해요.',
      'Montez les wagons au soleil. La nuit, leur descente alimente le four et les lampes du marché.',
      'Ziehe Wagen mit Sonnenkraft bergauf. Nachts versorgt ihre Talfahrt den Ofen und die Marktlichter mit Strom.',
      'Usa el sol para subir los carros. De noche suéltalos para encender el horno y las luces del mercado.',
      'Use o sol para puxar vagões ladeira acima. À noite, solte-os para acender o forno e o mercado.',
      "Ban ngày dùng nắng kéo xe lên dốc. Ban đêm thả xe xuống phát điện để lò nướng và đèn chợ đêm sáng đúng giờ.",
      "Gündüz güneşle vagonları yukarı çek. Gece inerken elektrik üretip fırınları ve gece pazarının ışıklarını zamanında çalıştır.",
      "Siang hari, tarik kereta ke atas dengan tenaga surya. Malamnya, turunkan kereta untuk menyalakan oven dan lampu pasar tepat waktu.",
      "白天借陽光拉車上坡，夜裡放車發電，讓烤箱和夜市燈火準時亮起。",
      "Днём поднимайте вагончики за счёт солнца. Ночью вырабатывайте ток на спуске, чтобы вовремя включить печи и зажечь огни рынка.",
      "Di giorno usa il sole per tirare su i vagoni. Di notte falli scendere per produrre energia e accendere in tempo i forni e le luci del mercato.",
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
      '长夜',
      'Long night',
      '長い夜',
      '긴 밤',
      'Nuit longue',
      'Lange Nacht',
      'Noche larga',
      'Noite longa',
      "Đêm dài",
      "Uzun gece",
      "Malam panjang",
      "長夜",
      "Долгая ночь",
      "Notte lunga",
    ],
    variant: [
      '额外的售票高峰从天亮持续到七个时段后，算准中间那束阳光。',
      'Plan seven shifts with an extra burst of sunlight in the middle.',
      '七つの時間帯。途中の日差しを活用しよう。',
      '일곱 시간대. 중간의 추가 햇빛을 활용해요.',
      'Sept périodes et une éclaircie au milieu.',
      'Sieben Schichten mit Sonne zwischendurch.',
      'Siete turnos con sol extra a mitad.',
      'Sete turnos com sol extra no meio.',
      "Chở khách qua bảy lượt từ lúc trời sáng. Tận dụng đợt nắng giữa chặng để đón thêm khách giờ cao điểm.",
      "Gün doğumuyla başlayan yedi tur boyunca yolcu taşı. Ek yoğunluk için ortadaki güneşli turu iyi değerlendir.",
      "Antar penumpang selama tujuh giliran sejak fajar. Manfaatkan matahari di tengah perjalanan untuk menghadapi jam sibuk tambahan.",
      "額外的售票高峰從天亮持續到七個時段後，算準中間那束陽光。",
      "Впереди семь ходов с рассвета и ещё один час пик. Используйте всплеск солнечной энергии в середине пути.",
      "Trasporta i passeggeri per sette turni dall’alba. Sfrutta il sole a metà percorso per affrontare l’ora di punta in più.",
    ],
    guide: [
      '点每条轨道的停靠站。先让一辆满车下到半山，另一辆留在山顶。',
      'Tap a stop on each track. Move one full cart halfway down. Leave the other at the top.',
      '各線の駅を選択。満員の一台を中腹へ、もう一台は頂上に残そう。',
      '각 선로의 역을 눌러요. 만원차 한 대는 중간으로, 한 대는 꼭대기에 둬요.',
      'Choisissez une gare par piste. Un wagon plein à mi-pente, l’autre en haut.',
      'Pro Strecke eine Station antippen. Einen vollen Wagen zur Mitte, den anderen oben lassen.',
      'Toca una parada por vía. Baja un carro lleno a mitad y deja el otro arriba.',
      'Toque em uma estação por trilho. Desça um carro cheio até a metade e deixe outro no alto.',
      "Chọn trạm dừng trên từng đường ray. Cho một xe đầy khách xuống giữa dốc và giữ xe kia ở đỉnh.",
      "Her ray için bir durak seç. Önce dolu bir vagonu orta durağa indir, diğerini tepede tut.",
      "Ketuk stasiun tujuan tiap rel. Turunkan satu kereta penuh ke tengah bukit dan biarkan yang lain di puncak.",
      "點每條軌道的停靠站。先讓一輛滿車下到半山，另一輛留在山頂。",
      "Выберите остановку на каждом пути. Сначала спустите один полный вагон на среднюю станцию, другой оставьте наверху.",
      "Scegli una fermata per ogni binario. Fai scendere un vagone pieno a metà collina e lascia l’altro in cima.",
    ],
    extra: [
      '下坡每段满车发 3、空车发 1。上坡满车花 5、空车花 4。停在半山接客，到山脚下客。',
      'Down per step gives 3 full or 1 empty. Up costs 5 full or 4 empty. Stop midway to board. Unload at the foot.',
      '下り一駅は満員3、空1。上りは満員5、空4消費。中腹停車で乗車、麓で降車。',
      '내리막 한 칸은 만원 3, 빈차 1 생산. 오르막은 만원 5, 빈차 4 소비. 중간 정차 때 승차, 아래서 하차.',
      'Par section, descendre donne 3 plein ou 1 vide. Monter coûte 5 plein ou 4 vide. Arrêt au milieu pour charger, en bas pour vider.',
      'Abwärts je Abschnitt voll 3, leer 1. Aufwärts kostet voll 5, leer 4. Mitte zum Einsteigen, unten aussteigen.',
      'Por tramo, bajar da 3 lleno o 1 vacío. Subir cuesta 5 lleno o 4 vacío. Recoge en medio y descarga abajo.',
      'Por trecho, descer dá 3 cheio ou 1 vazio. Subir custa 5 cheio ou 4 vazio. Embarque no meio e desembarque embaixo.',
      "Mỗi đoạn xuống, xe đầy phát 3 điện, xe trống phát 1. Mỗi đoạn lên tốn 5 nếu đầy và 4 nếu trống. Dừng giữa dốc để đón khách, xuống chân dốc để trả khách.",
      "Her iniş bölümünde dolu vagon 3, boş vagon 1 birim enerji üretir. Çıkarken dolu 5, boş 4 birim harcar. Orta durakta yolcu al, aşağıda indir.",
      "Per ruas turun, kereta penuh menghasilkan 3 energi dan kereta kosong 1. Saat naik, kereta penuh memakai 5 dan kereta kosong 4. Berhenti di tengah untuk menaikkan penumpang dan di kaki bukit untuk menurunkannya.",
      "下坡每段滿車發 3、空車發 1。上坡滿車花 5、空車花 4。停在半山接客，到山腳下客。",
      "На каждом участке спуска полный вагон даёт 3 единицы энергии, пустой — 1. Подъём стоит 5 для полного и 4 для пустого. На средней станции берите пассажиров, у подножия высаживайте.",
      "Per ogni tratto in discesa un vagone pieno produce 3 unità, uno vuoto 1. In salita quello pieno ne consuma 5 e quello vuoto 4. Fermati a metà per far salire i passeggeri e a valle per farli scendere.",
    ],
    rules: [
      '上方预报每轮太阳能和用电量，多余的电不能留到下一轮。每轮供电后，送客最多且浪费最少得三星。',
      'Top forecast shows solar and demand. Surplus is lost each shift. Power all shifts, deliver most passengers and waste least for three stars.',
      '上は太陽光と需要。余りは消えます。全時間帯に給電し、乗客最多で余り最少なら星三つ。',
      '위에 햇빛과 수요가 보여요. 남는 전력은 사라져요. 모든 시간에 공급하고 승객 최대, 낭비 최소면 별 셋.',
      'En haut, soleil et demande. Surplus perdu à chaque tour. Tout alimenter, maximum de passagers et minimum de pertes pour trois étoiles.',
      'Oben Sonne und Bedarf. Überschuss verfällt. Für drei Sterne alle versorgen, die meisten Fahrgäste und kleinste Verluste.',
      'Arriba sol y demanda. El excedente se pierde. Abastece todo, lleva más pasajeros y desperdicia menos para tres estrellas.',
      'No alto, sol e consumo. Excesso se perde. Abasteça tudo, leve mais passageiros e desperdice menos para três estrelas.',
      "Dự báo trên cùng ghi điện mặt trời và nhu cầu mỗi lượt. Điện dư không chuyển sang lượt sau. Cấp đủ điện mọi lượt, chở nhiều khách nhất và để thừa ít điện nhất để được ba sao.",
      "Üstte her tur için güneş enerjisi ve tüketim tahmini var. Artan enerji sonraki tura kalmaz. Her tur ihtiyacı karşıla, en çok yolcuyu taşı ve en az enerjiyi boşa harca. Böylece üç yıldız alırsın.",
      "Prakiraan di atas menunjukkan tenaga surya dan kebutuhan tiap giliran. Sisa energi tidak dibawa ke giliran berikutnya. Untuk tiga bintang, penuhi semua kebutuhan, antar penumpang terbanyak, dan sisakan energi paling sedikit.",
      "上方預報每輪太陽能和用電量，多餘的電不能留到下一輪。每輪供電後，送客最多且浪費最少得三星。",
      "Сверху показаны солнечная энергия и расход по ходам. Излишки не переносятся. Для трёх звёзд обеспечьте все ходы энергией, перевезите максимум пассажиров и сведите излишки к минимуму.",
      "In alto trovi l’energia solare e il fabbisogno di ogni turno. L’energia avanzata non si conserva. Per tre stelle copri ogni turno, trasporta il massimo dei passeggeri e riduci al minimo gli sprechi.",
    ],
    dispatch: ['发车', 'Dispatch', '発車', '출발', 'Départ', 'Abfahrt', 'Salida', 'Partida', "Cho xe chạy", "Vagonları gönder", "Berangkat", "發車", "Отправить", "Fai partire"],
    short: [
      '还缺电。再放一辆车，或撤销上轮。',
      'Not enough power. Lower another cart or undo a shift.',
      '電力不足。もう一台下げるか一手戻そう。',
      '전력이 부족해요. 더 내리거나 한 수 물러나요.',
      'Insuffisant. Descendez un wagon ou annulez un tour.',
      'Strom fehlt. Noch einen senken oder zurück.',
      'Falta energía. Baja otro carro o deshaz.',
      'Falta energia. Desça outro carro ou desfaça.',
      "Vẫn thiếu điện. Thả thêm một xe xuống hoặc hoàn tác lượt trước.",
      "Enerji yetmiyor. Bir vagon daha indir veya önceki turu geri al.",
      "Energi masih kurang. Turunkan satu kereta lagi atau batalkan giliran lalu.",
      "還缺電。再放一輛車，或復原上輪。",
      "Не хватает энергии. Спустите ещё один вагон или отмените прошлый ход.",
      "Manca energia. Fai scendere un altro vagone o annulla il turno precedente.",
    ],
    dead: [
      '剩余车位无法应付高峰。撤销发车，留更多车在山上。',
      'Insufficient height for the peak. Undo and keep more carts uphill.',
      '次の山に備えて戻し、車を上に残そう。',
      '고비를 넘기기 어려워요. 되돌려 차를 위에 남겨요.',
      'Pic impossible. Annulez et gardez plus de wagons en haut.',
      'Spitze nicht erreichbar. Zurück und mehr Wagen oben lassen.',
      'Pico imposible. Deshaz y deja carros arriba.',
      'Pico impossível. Desfaça e deixe mais carros no alto.',
      "Vị trí xe hiện tại không đủ qua giờ cao điểm. Hoàn tác và giữ thêm xe trên cao.",
      "Vagonlar bu konumdayken yoğunluğu karşılayamazsın. Geri alıp yukarıda daha fazla vagon bırak.",
      "Posisi kereta ini tak cukup untuk jam sibuk. Batalkan langkah dan sisakan lebih banyak kereta di atas.",
      "剩餘車位無法應付高峰。復原發車，留更多車在山上。",
      "С таким расположением вагонов пик не пройти. Отмените ход и оставьте больше вагонов наверху.",
      "Da queste posizioni non supererai il picco. Annulla il turno e lascia più vagoni in alto.",
    ],
    loss: ['余电', 'Surplus', '余り', '남음', 'Surplus', 'Übrig', 'Sobra', 'Sobra', "Điện dư", "Fazla", "Sisa", "餘電", "Лишнее", "Spreco"],
    people: ['送客', 'Riders', '乗客', '승객', 'Clients', 'Gäste', 'Viajeros', 'Pessoas', "Đã chở", "Yolcu", "Diantar", "送客", "Доставлено", "Arrivi"],
    ready: [
      '点站台，上坡储能，下坡发电。',
      'Tap stops. Go up to store, down to generate.',
      '駅を選択。上って蓄え、下って発電。',
      '역을 눌러 올라가 저장하고 내려가 발전해요.',
      'Touchez les arrêts. Montez pour stocker, descendez pour produire.',
      'Halte antippen. Aufwärts speichern, abwärts erzeugen.',
      'Toca paradas. Sube para almacenar, baja para generar.',
      'Toque nas paradas. Suba para guardar, desça para gerar.',
      "Chạm trạm để chọn. Lên dốc tích năng lượng, xuống dốc phát điện.",
      "Durak seç. Çıkışta enerji depola, inişte elektrik üret.",
      "Ketuk stasiun. Naik untuk menyimpan energi, turun untuk menghasilkan listrik.",
      "點站臺，上坡儲能，下坡發電。",
      "Выберите станции. Подъём запасает энергию, спуск даёт ток.",
      "Tocca le stazioni. Accumula energia salendo e produci corrente scendendo.",
    ],
    deep: [
      '赶末班',
      'Last ride',
      '終便',
      '막차',
      'Dernier trajet',
      'Letzte Fahrt',
      'Último viaje',
      'Última viagem',
      "Chuyến cuối",
      "Son sefer",
      "Trem terakhir",
      "趕末班",
      "Последний рейс",
      "Ultima corsa",
    ],
    deepGuide: [
      '绿号是本轮唯一能在半山接客的轨道。红号的满车必须在这轮下到山脚。',
      'Only the green track can board midway this turn. The red track must bring a full cart to the foot.',
      'この回は緑の線だけ中腹で乗車可。赤の線は満員で麓へ。',
      '이번에는 초록 선만 중간에서 태워요. 빨간 선은 만원차가 아래로 와야 해요.',
      'Seule la voie verte embarque au milieu. La rouge doit amener un wagon plein en bas.',
      'Nur Grün nimmt mittig Gäste auf. Rot muss voll nach unten fahren.',
      'Solo la vía verde recoge a mitad. La roja debe bajar llena hasta el pie.',
      'Só o trilho verde embarca no meio. O vermelho precisa chegar cheio embaixo.',
      "Lượt này chỉ đường ray số xanh được đón khách ở giữa dốc. Xe số đỏ phải chở khách xuống chân dốc ngay lượt này.",
      "Bu tur yalnız yeşil numaralı rayın orta durağında yolcu alınabilir. Kırmızı numaralı dolu vagon bu tur aşağı inmeli.",
      "Hanya rel bernomor hijau yang boleh menaikkan penumpang di tengah pada giliran ini. Kereta bernomor merah harus tiba di bawah dengan penumpang sekarang.",
      "綠號是本輪唯一能在半山接客的軌道。紅號的滿車必須在這輪下到山腳。",
      "В этом ходу посадка на средней станции разрешена только на пути с зелёным номером. Вагон с красным номером должен привезти пассажиров вниз в этот же ход.",
      "Solo il binario col numero verde può far salire passeggeri a metà nel turno attuale. Il vagone col numero rosso deve arrivare a valle con passeggeri in questo turno.",
    ],
    deepRules: [
      '先看后面几轮的红号，提前接人。空车经过关闭的半山站不会上客。每轮仍要供足电。',
      'Plan for later red arrivals. Empty carts do not board at closed stops. Keep all lamps powered.',
      '先の赤を見て準備。閉じた中腹駅では乗れません。毎回の電力も確保。',
      '다음 빨간 번호에 맞춰 미리 태워요. 닫힌 역에서는 못 태워요. 전력도 맞춰요.',
      'Anticipez les arrivées rouges. Pas de montée aux arrêts fermés. Alimentez chaque tour.',
      'Spätere rote Termine vorbereiten. Geschlossene Halte nehmen niemanden auf. Strombedarf erfüllen.',
      'Anticipa las llegadas rojas. En paradas cerradas no suben pasajeros. Cubre la demanda.',
      'Prepare chegadas vermelhas. Ninguém embarca em estações fechadas. Atenda ao consumo.',
      "Xem trước số đỏ ở các lượt sau để đón khách kịp. Xe trống không đón được khách khi trạm giữa đóng. Vẫn phải cấp đủ điện từng lượt.",
      "İlerideki kırmızı numaralara bakıp yolcuları önceden al. Orta durak kapalıyken boş vagona yolcu binmez. Her tur yeterli enerji üretmelisin.",
      "Periksa nomor merah pada giliran berikutnya agar sempat menaikkan penumpang. Kereta kosong tak bisa mengambil penumpang saat stasiun tengah tutup. Kebutuhan energi tiap giliran tetap harus terpenuhi.",
      "先看後面幾輪的紅號，提前接人。空車經過關閉的半山站不會上客。每輪仍要供足電。",
      "Посмотрите на красные номера следующих ходов и заранее заберите пассажиров. На закрытой средней станции пустой вагон не пополнится. Энергии должно хватать на каждый ход.",
      "Guarda i numeri rossi dei turni successivi e fai salire i passeggeri in anticipo. A stazione intermedia chiusa i vagoni restano vuoti. Serve sempre energia sufficiente a ogni turno.",
    ],
    missBus: [
      '红号需要满车到站。若是空车，撤回到同号码绿灯时接人。',
      'Red needs a full arrival. If empty, undo to its green turn and board.',
      '赤は満員で到着。空なら同じ番号の緑の回へ戻り乗車。',
      '빨간 번호는 만원차 도착. 비었다면 같은 번호의 초록 차례로 돌아가 태워요.',
      'Arrivée pleine en rouge. À vide, revenez au vert du même numéro.',
      'Rot braucht volle Ankunft. Bei leerem Wagen zurück zur grünen Runde.',
      'El rojo debe llegar lleno. Si está vacío, vuelve al verde de ese número.',
      'Vermelho deve chegar cheio. Se vazio, volte ao verde do mesmo número.',
      "Xe số đỏ phải đến chân dốc với khách. Nếu xe trống, hãy quay lại lúc số đó có đèn xanh để đón khách.",
      "Kırmızı vagon yolcuyla aşağı varmalı. Boşsa aynı numaranın yeşil olduğu tura dönüp yolcu al.",
      "Kereta bernomor merah harus tiba di bawah dengan penumpang. Jika kosong, kembali ke giliran saat nomor itu hijau untuk menaikkan penumpang.",
      "紅號需要滿車到站。若是空車，撤回到同號碼綠燈時接人。",
      "Вагон с красным номером должен привезти пассажиров вниз. Если он пуст, вернитесь к ходу, когда этот номер был зелёным, и заберите пассажиров.",
      "Il vagone col numero rosso deve arrivare a valle con passeggeri. Se è vuoto, torna al turno in cui quel numero era verde e falli salire.",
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
    const positions = range(27, j => [j % 3, Math.floor(j / 3) % 3, Math.floor(j / 9)]);
    const height = n => n % 3,
      full = n => n > 2;
    function ride(car, end, open = true) {
      const delta = height(car) - end;
      const give = delta > 0 ? delta * (full(car) ? 3 : 1) : 0;
      const cost = delta < 0 ? -delta * (full(car) ? 5 : 4) : 0;
      const get = open && end === 1 && delta !== 0 && !full(car);
      return {
        give,
        cost,
        boarded: get,
        next: delta === 0 ? car : end === 0 ? 0 : end + 3 * Number(full(car) || get),
        passengers: end === 0 && delta > 0 && full(car) ? 1 : 0,
      };
    }
    function dispatch(cars, to, sun, load, platform = -1, drop = -1) {
      const trips = cars.map((n, j) => ride(n, to[j], platform === -1 || platform === j));
      const sum = k => trips.reduce((a, b) => a + b[k], 0);
      const supply = sun + sum('give'),
        cost = sum('cost');
      return {
        trips,
        served: drop === -1 || trips[drop].passengers > 0,
        cars: trips.map(t => t.next),
        supply,
        cost,
        spare: supply - load - cost,
        passengers: sum('passengers'),
      };
    }
    function solve(d, cars = d.start, t = 0) {
      const cache = new Map();
      function step(cars, t) {
        if (t >= d.rounds.length) return { spare: 0, passengers: 0, path: [] };
        const key = cars.join('') + '-' + t;
        if (cache.has(key)) return cache.get(key);
        let best = null;
        const [sun, load] = d.rounds[t];
        for (let moves of positions) {
          let p = dispatch(cars, moves, ...d.rounds[t]);
          if (p.spare < 0 || !p.served) continue;
          const sub = step(p.cars, t + 1);
          if (!sub) continue;
          let r = {
            spare: sub.spare + p.spare,
            passengers: sub.passengers + p.passengers,
            path: [moves, ...sub.path],
          };
          if (
            !best ||
            r.passengers > best.passengers ||
            (r.passengers === best.passengers && r.spare < best.spare)
          )
            best = r;
        }
        cache.set(key, best);
        return best;
      }
      return step(cars, t);
    }
    const special = [];
    function commuter(i) {
      if (special[i]) return special[i];
      const r = random(i * 537493 + 778),
        pick = n => Math.floor(r() * n);
      for (let z = 0; z < 120; z++) {
        const start = [5, pick(2) ? 4 : 2, pick(2) ? 0 : 2];
        const rounds = [
          [6 + pick(4), 0],
          [6 + pick(4), 1],
          [0, 1 + pick(3)],
          [6 + pick(4), 1],
          [0, 2 + pick(3)],
          [0, 1 + pick(3)],
        ].map(v => v.concat([pick(3), -1]));
        const d = { start, rounds };
        const ref = solve(d);
        if (!ref || ref.passengers < 3) continue;
        let cars = start,
          deadline = 0,
          hops = 0;
        ref.path.forEach((moves, t) => {
          const v = dispatch(cars, moves, ...rounds[t]);
          cars = v.cars;
          hops += v.trips.filter(f => f.boarded).length;
          const delivered = v.trips.map((f, j) => (f.passengers ? j : -1)).filter(j => j >= 0);
          if (t >= 2 && delivered.length) {
            rounds[t][3] = delivered[pick(delivered.length)];
            deadline++;
          }
        });
        if (deadline < 2 || hops < 2) continue;
        const exact = solve(d);
        if (exact) return (special[i] = { ...d, par: exact.passengers, spare: exact.spare });
      }
      throw Error('No commuter schedule');
    }
    // Loading a draft also validates its undo and redo stacks against this same map.
    let recent;
    function plan(i, m) {
      if (recent?.i !== i || recent.m !== m) recent = { i, m, map: generate(i, m) };
      return recent.map;
    }
    function generate(i, m) {
      if (m === 2) return commuter(i);
      let r = random(7876 + 71513 * i + 583111 * m),
        rand = n => Math.floor(r() * n);
      for (let tries = 0; tries < 90; tries++) {
        const start = !i && !m ? [5, 5, 0] : [rand(2) ? 5 : 4, rand(2) ? 4 : 0, rand(2) ? 2 : 0];
        const rounds =
          !i && !m
            ? [
                [0, 3],
                [0, 9],
              ]
            : [
                [6 + rand(4), rand(2)],
                [7 + rand(4), 1],
                [0, 2 + rand(3)],
                [0, 3 + rand(4)],
                [0, 1 + rand(3)],
              ];
        if (m) {
          rounds.splice(3, 0, [6 + rand(5), 1]);
          rounds.push([0, 2 + rand(2)]);
        }
        const d = { start, rounds };
        const s = solve(d);
        if (s) return { ...d, par: s.passengers, spare: s.spare };
      }
      throw Error('No night route');
    }
    // A cable coordinates the endpoints only. Each car still supplies or draws
    // energy according to its own passengers, and the timetable is checked as usual.
    function pair(cars, to, source, target, station) {
      if (![source, target, station].every(n => index(n, 3)) || source === target) return null;
      const travel = station - height(cars[target]);
      const opposite = height(cars[source]) - travel;
      if (!travel || !index(opposite, 3)) return null;
      const next = to.slice();
      next[source] = opposite;
      next[target] = station;
      return next;
    }
    return { height, full, ride, plan, dispatch, solve, pair };
  })();
  const app = (() => {
    let D;
    function sun(x, y, z) {
      at(
        x,
        y,
        () => {
          for (let j = 0; j < 8; j++) at(0, 0, () => line('M0 -13V-18', '#d58c45', 2.6), (j * pi) / 4);
          circle(0, 0, 10, '#f7d268', ink, 1.7);
        },
        0,
        z,
      );
    }
    function light(x, y, z, on) {
      at(
        x,
        y,
        () => {
          if (on) {
            circle(0, 0, 25, '#ffdf7860', null);
            circle(0, 0, 19, '#ffd97884', null);
          }
          ellipse(0, 0, 12, 16, on ? '#f9c65c' : '#d3c9af', ink, 2);
          ellipse(0, 0, 6, 16, null, on ? '#bd6938' : '#b49b79', 1.4);
          for (let j of [-1, 1]) box(-8, j * 15 - 3, 16, 6, 2, '#ac7051', ink, 1.7);
          line('M0 17v9', ink, 2);
          line('M-3 25h6', red, 3);
        },
        0,
        z,
      );
    }
    function cart(x, y, z, f, k = 0) {
      at(
        x,
        y,
        () => {
          if (f)
            for (let i of [-1, 1]) {
              at(
                i * 15,
                -20,
                () => {
                  for (let j of [-1, 1]) circle(j * 10, -8, 6, '#bd8e63', ink, 1.7);
                  circle(0, 0, 14, i < 0 ? '#e1aa76' : '#fff4db', ink, 1.9);
                  for (let j of [-1, 1]) eye(j * 5, 0, 2);
                  ellipse(0, 6, 3, 2, ink, null);
                },
                i * 0.11,
              );
            }
          for (let j of [-1, 1]) {
            circle(j * 18, 16, 8, ink, ink);
            circle(j * 18, 16, 4, white, null);
          }
          path('M-36 -14H34L28 13L-26 13Z', ['#db8c61', '#80b0a4', '#ecc267'][k], ink, 2.5);
          line('M-25 -8H21', white, 2.1);
          for (let j of [-1, 1]) dot(j * 19, 5, 2.5, ink);
          medal(0, 1, 8);
        },
        0,
        z,
      );
    }
    const xPos = (j, h) => 61 + j * 196 + 49 * h,
      yPos = h => 387 - h * 102;
    const finished = () => S.round === D.rounds.length;
    function preview() {
      return M.dispatch(S.cars, S.to, ...D.rounds[min(S.round, D.rounds.length - 1)]);
    }
    function draw() {
      const v = U.demo || (U.preview ? { ...S, to: U.preview } : S),
        done = v.round === D.rounds.length,
        p = M.dispatch(v.cars, v.to, ...D.rounds[min(v.round, D.rounds.length - 1)]),
        length = D.rounds.length,
        wide = min(112, 591 / length);
      const arrival = D.rounds[min(v.round, length - 1)];
      D.rounds.forEach(([solar, target, platform, drop], j) => {
        const x = 310 + (j - (length - 1) / 2) * wide;
        choice(
          x,
          48,
          j === v.round,
          () => {
            sun(-15, -16, 0.72);
            label(12, -14, solar, 21);
            light(-15, 15, 0.57, j < v.round);
            label(12, 17, target, 21);
            if (j < v.round) mark(25, -28, true, 11);
          },
          wide - 6,
          77,
        );
        if (mode === 2) {
          badge(x - 22, 103, platform + 1, green);
          if (drop !== -1) badge(x + 18, 103, drop + 1, red);
          else line('M' + (x + 11) + ' 103h12', ink, 2.2);
        }
      });
      for (let j = 0; j < 3; j++) {
        let k = M.height(v.cars[j]),
          h = v.to[j],
          f = M.full(v.cars[j]),
          x = xPos(j, 0),
          y = yPos(0);
        const t = p.trips[j],
          net = t.give - t.cost;
        if (mode === 2) {
          badge(x + 8, 154, j + 1, ink);
          if (arrival[2] === j && !done) badge(x + 8, 278, j + 1, green);
        }
        fitText(x + 45, mode === 2 ? 153 : 116, net > 0 ? '+' + net : net, 25, 152, net < 0 ? red : green);
        path(
          `M${x - 15} ${y + 20}L${x + 95} ${y - 190}V${y + 20}Z`,
          ['#ecd5a2', '#c2d6ac', '#c2d7d2'][j],
          null,
        );
        for (let n = 0; n <= 12; n++)
          at(x + 8 * n, y + 12 - 17 * n, () => line('M-12 -4L12 4', '#ab7e53', 4.6));
        for (let n of [-1, 1])
          line(
            chain([
              [x + n * 8, y + 13],
              [x + 98 + n * 8, y - 190],
            ]),
            '#77563e',
            3.1,
          );
        for (let u = 0; u < 3; u++) {
          const X = xPos(j, u),
            Y = yPos(u);
          if (h === u) circle(X, Y, 34, '#ffd7757d', gold, 3.4);
          wood(X - 34, Y + 16, 68, 10);
          if (k !== u || U.busy) {
            const d = M.ride(v.cars[j], u),
              val = d.give - d.cost;
            circle(X, Y, 19, white, h === u ? green : '#b58c70', 2);
            if (h === u) mark(X, Y, true, 16);
            else if (k !== u) fitText(X, Y, (val > 0 ? '+' : '') + val, 17, 34, val > 0 ? green : red);
          }
        }
        if (h !== k)
          arrow(
            xPos(j, (k + h) * 0.5),
            yPos((k + h) * 0.5),
            -1.12 + (h < k ? pi : 0),
            1,
            net < 0 ? red : green,
          );
        const z = U.busy ? linear(k, h, ease(U.time / 610)) : k;
        cart(xPos(j, z), yPos(z), 0.99, f, j);
        if (mode === 2 && arrival[3] === j && !done) {
          badge(x + 63, 385, j + 1, red);
          if (p.served) mark(x + 81, 375, true, 11);
        }
      }
      if (!U.busy && U.anchor != null) {
        const a = U.anchor, height = M.height(v.cars[a]);
        const x = xPos(a, height), y = yPos(height);
        circle(x, y, 39, null, blue, 3.2);
        for (let b = 0; b < 3; b++) for (let h = 0; h <= 2; h++) {
          if (M.pair(v.cars, S.to, a, b, h)) circle(xPos(b, h), yPos(h), 26, null, blue, 2.6);
        }
        if (U.preview && U.target != null) {
          const b = U.target;
          dotDash([[xPos(a, v.to[a]), yPos(v.to[a])], [xPos(b, v.to[b]), yPos(v.to[b])]], blue, 3.2);
        }
      }
      const demand = D.rounds[min(v.round, length - 1)][1];
      const lit = done ? demand : clamp(p.supply - p.cost, 0, demand);
      const span = min(56, 437 / demand);
      line('M93 427Q312 466 527 427', ink, 2.6);
      for (let j = 0; j < demand; j++) {
        const xx = 310 + (j - (demand - 1) / 2) * span;
        light(xx, 460 - 18 * ((xx - 310) / 215) ** 2, 0.91, j < lit);
      }
      fitText(90, 513, t('people') + ' ' + v.people + '/' + D.par, 21, 165);
      label(310, 512, done ? '✓' : p.supply - p.cost + ' / ' + demand, 28, p.spare < 0 ? red : green);
      fitText(519, 513, t('loss') + ' ' + (done ? v.loss : max(0, p.spare)), 21, 165);
    }
    function stationAt(x, y) {
      const h = clamp(round((387 - y) / 102), 0, 2);
      const j = clamp(round((x - 61 - 49 * h) / 196), 0, 2);
      return [j, h];
    }
    function down(x, y) {
      if (U.busy || finished() || y < 130 || y > 425) return;
      const [j, h] = stationAt(x, y);
      U.pressed = true;
      if (U.anchor == null && M.height(S.cars[j]) === h) U.anchor = j;
      move(x, y);
    }
    function move(x, y) {
      if (!U.pressed) return;
      const [j, h] = stationAt(x, y);
      U.target = j;
      if (y < 130 || y > 425) U.preview = null;
      else if (U.anchor != null && j !== U.anchor) U.preview = M.pair(S.cars, S.to, U.anchor, j, h);
      else {
        U.preview = S.to.slice();
        U.preview[j] = h;
      }
    }
    function up() {
      if (!U.pressed) return;
      const next = U.preview;
      U = {};
      if (!next) flash('cable');
      else if (next.some((h, j) => h !== S.to[j])) {
        remember();
        S.to = next;
      }
    }
    function resultScreen() {
      const stars = S.people === D.par ? (S.loss <= D.spare ? 3 : 2) : 1;
      summary(stars, '', {
        more: () =>
          sheet.append(
            element(
              'p',
              t('people') +
                ' ' +
                S.people +
                ' / ' +
                D.par +
                ' · ' +
                t('loss') +
                ' ' +
                S.loss +
                ' / ' +
                D.spare,
            ),
          ),
      });
    }
    function go() {
      U.anchor = null;
      if (finished()) {
        resultScreen();
        return;
      }
      if (!preview().served) {
        flash('missBus');
        return;
      }
      if (preview().spare < 0) {
        flash('short');
        return;
      }
      U.busy = true;
      U.time = 0;
    }
    function replay() {
      if (!S.schedule?.length || U.busy) return;
      U = { time: 0, busy: true, demo: { cars: D.start, to: S.schedule[0], round: 0, people: 0, loss: 0 } };
      refresh();
      request();
    }
    function step(dt) {
      if (!U.busy) return;
      U.time += dt;
      if (U.time < 730) return true;
      if (U.demo) {
        const d = U.demo,
          p = M.dispatch(d.cars, d.to, ...D.rounds[d.round]);
        d.cars = p.cars;
        d.people += p.passengers;
        d.loss += p.spare;
        d.round++;
        if (d.round >= S.schedule.length) {
          U = {};
          refresh();
          return;
        }
        d.to = S.schedule[d.round];
        U.time = 0;
        return true;
      }
      U.busy = false;
      let v = preview();
      mutate(() => {
        S.schedule?.push(S.to);
        S.cars = v.cars;
        S.to = S.cars.map(M.height);
        S.round++;
        S.people += v.passengers;
        S.loss += v.spare;
      });
      if (finished()) resultScreen();
      else if (!M.solve(D, S.cars, S.round)) flash('dead', 5200);
    }
    function hint() {
      const v = M.solve(D, S.cars, S.round);
      if (v) clue(() => (S.to = clone(v.path[0])));
      else flash('dead');
    }
    let track = 0;
    return {
      resetCursor() { track = 0; },
      key(k) {
        if (U.busy) {
          if (k !== 'escape' || !U.demo) return false;
          U = {};
          refresh();
          return true;
        }
        if (finished()) {
          if (k !== ' ') return false;
          useTool(0);
        } else if (k === 'c' || (k === 'escape' && U.anchor != null)) {
          U.anchor = k === 'escape' || U.anchor === track ? null : track;
          refresh();
        } else if (k === 'h') useTool(0);
        else if (/^[1-3]$/.test(k)) track = Number(k) - 1;
        else if (k === 'arrowleft' || k === 'arrowright') track = (track + (k === 'arrowleft' ? 2 : 1)) % 3;
        else {
          const h = S.to[track];
          const v = k === 'home' ? 0 : k === 'end' ? 2 : k === ' ' ? (h + 1) % 3
            : k === 'arrowup' || k === 'arrowdown' ? clamp(h + (k === 'arrowup' ? 1 : -1), 0, 2) : -1;
          if (v < 0) return false;
          if (v !== h) keys.playAt(xPos(track, v), yPos(v));
        }
        return true;
      },
      keyArt() {
        if (finished()) return;
        keyRing(xPos(track, S.to[track]), yPos(S.to[track]), false, 41);
        if (mode !== 2) for (let j = 0; j < 3; j++) keyMark(xPos(j, 0) - 2, 115, j + 1, j === track);
      },
      initial: (i, m) => {
        const d = M.plan(i, m);
        return {
          ...base(i, m),
          cars: d.start,
          to: d.start.map(M.height),
          round: 0,
          people: 0,
          loss: 0,
          schedule: [],
        };
      },
      valid(s, i, m) {
        if (!validLevel(s, i, m) || !index(s.people, 26) || !index(s.loss, 155) ||
            !Array.isArray(s.cars) || s.cars.length !== 3 || !s.cars.every(v => index(v, 6)) ||
            !Array.isArray(s.to) || s.to.length !== 3 || !s.to.every(v => index(v, 3))) return false;
        const d = M.plan(i, m);
        if (!index(s.round, d.rounds.length + 1)) return false;
        // Legacy trips have no itinerary. Keep them playable without offering a partial replay.
        if (s.schedule === undefined && s.round > 0) return true;
        const route = s.schedule === undefined ? [] : s.schedule;
        if (!Array.isArray(route) || route.length !== s.round) return false;
        let cars = d.start, people = 0, loss = 0;
        for (const [j, row] of route.entries()) {
          if (!Array.isArray(row) || row.length !== 3 || !row.every(x => index(x, 3))) return false;
          const ride = M.dispatch(cars, row, ...d.rounds[j]);
          if (ride.spare < 0 || !ride.served) return false;
          cars = ride.cars;
          people += ride.passengers;
          loss += ride.spare;
        }
        return s.people === people && s.loss === loss && cars.every((x, j) => s.cars[j] === x);
      },
      restore() {
        D = M.plan(level, mode);
        if (S.round === 0) S.schedule ??= [];
      },
      draw,
      down,
      move,
      up,
      help() { sheet.append(element('p', t('cable')), element('p', t('pairKeys'))); },
      go,
      step,
      hint,
      disabled: () => U.busy,
      busy: () => U.busy,
      button: () => (finished() ? 'done' : 'dispatch'),
      status: () => S.round + ' / ' + D.rounds.length,
      tools: () => (finished() ? [['replay', replay, false, U.busy || !S.schedule?.length]] : [gainTool()]),
      tip: () =>
        t(
          finished()
            ? 'complete'
            : U.anchor != null ? 'cable'
            : mode === 2
              ? preview().served
                ? 'deepGuide'
                : 'missBus'
              : !level && !mode && !S.round
                ? 'guide'
                : S.round
                  ? 'extra'
                  : 'cable',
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
      if (s.round !== d.rounds.length) return 0;
      return s.people === d.par ? (s.loss <= d.spare ? 3 : 2) : 1;
    },
  });
  const resumeMode = !F && index(book.mode, app.modes || 2) ? book.mode : 0;
  visit(index(level, app.limit?.(resumeMode) || count) ? level : 0, resumeMode);
  fit();
})();
