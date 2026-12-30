/* Boopland · 拼一场太阳雨 */
(() => {
  'use strict';
  const slug = 'sunshower-loop',
    count = 36;
  const text = {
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
      "方向键选格，空格操作。1 旋转，2 交换，依次选两格。画室里按 3 绘制，再按一次选笔。关卡里按 H 提示。 回车确认，Z 撤销，Y 重做，Esc 取消。",
      "Move with the arrows and use Space on a tile. 1 rotates, 2 swaps two tiles in order. In the studio, 3 paints and a second press chooses a brush. H gives a hint in puzzles. Enter confirms. Z undoes, Y redoes and Esc cancels.",
      "矢印でマスを選び、スペースで操作。1は回転、2は順に2マスを選んで交換。アトリエでは3で描き、もう一度押して筆を選択。問題はHでヒント。 Enterで決定、Zで戻す、Yでやり直す、Escで中止。",
      "방향키로 칸을 골라 스페이스를 눌러요. 1은 회전, 2는 두 칸을 차례로 골라 교환해요. 작업실에서는 3으로 그리고 한 번 더 눌러 붓을 골라요. 퍼즐에서는 H가 힌트예요. Enter로 확인, Z로 실행 취소, Y로 다시 실행, Esc로 취소해요.",
      "Flèches pour choisir une case, Espace pour agir. 1 pour tourner, 2 pour échanger deux cases choisies à la suite. À l’atelier, 3 pour peindre, puis encore 3 pour le pinceau. H donne un indice dans les niveaux. Entrée valide, Z annule, Y rétablit et Échap interrompt le geste.",
      "Mit Pfeilen wählen, mit Leertaste bedienen. 1 dreht, 2 tauscht zwei nacheinander gewählte Felder. Im Atelier malt 3, ein zweiter Druck wählt den Pinsel. H gibt in Rätseln einen Tipp. Enter bestätigt, Z macht rückgängig, Y stellt wieder her, Esc bricht ab.",
      "Elige una casilla con las flechas y usa Espacio. 1 gira y 2 intercambia dos casillas seguidas. En el taller, 3 pinta y otra pulsación elige el pincel. H da pistas en los niveles. Intro confirma, Z deshace, Y rehace y Esc cancela.",
      "Escolha a casa com as setas e use Espaço. 1 gira, 2 troca duas casas escolhidas em sequência. No ateliê, 3 pinta e outra pressão escolhe o pincel. H dá dica nos níveis. Enter confirma, Z desfaz, Y refaz e Esc cancela.",
      "Chọn ô bằng mũi tên, nhấn phím cách để thao tác. 1 xoay, 2 đổi chỗ hai ô chọn lần lượt. Trong xưởng, 3 để vẽ, nhấn lại để chọn cọ. H gợi ý khi giải đố. Enter xác nhận, Z hoàn tác, Y làm lại, Esc hủy thao tác.",
      "Oklarla kareyi seç, Boşlukla uygula. 1 döndürür, 2 sırayla seçilen iki kareyi değiştirir. Atölyede 3 ile boya, fırça için tekrar bas. Bulmacada H ipucu verir. Enter onaylar, Z geri alır, Y yineler, Esc iptal eder.",
      "Pilih petak dengan panah dan gunakan Spasi. 1 memutar, 2 menukar dua petak yang dipilih berurutan. Di studio tekan 3 untuk melukis, sekali lagi untuk memilih kuas. H memberi petunjuk di level. Enter untuk konfirmasi, Z untuk urung, Y untuk ulangi, Esc untuk batal.",
      "方向鍵選格，空白鍵操作。1 旋轉，2 交換，依序選兩格。畫室裡按 3 繪製，再按一次選筆。關卡裡按 H 提示。 Enter 確認，Z 復原，Y 重做，Esc 取消。",
      "Выберите клетку стрелками и нажмите пробел. 1 вращает, 2 меняет местами две выбранные по очереди клетки. В мастерской 3 рисует, повторное нажатие выбирает кисть. В задачах H даёт подсказку. Enter подтверждает, Z отменяет, Y возвращает, Esc прерывает действие.",
      "Scegli la casella con le frecce e usa spazio. 1 ruota, 2 scambia due caselle scelte in sequenza. In laboratorio 3 dipinge, premilo ancora per il pennello. H dà un indizio nei livelli. Invio conferma, Z annulla, Y ripristina ed Esc interrompe.",
    ],
    title: [
      '拼一场太阳雨',
      'Sunshower Loop',
      '天気雨のパズル',
      '여우비 퍼즐',
      'Une averse au soleil',
      'Ein Kreislauf im Sonnenregen',
      'Un ciclo de sol y lluvia',
      'Um ciclo de sol e chuva',
      "Ghép cơn mưa nắng",
      "Güneşli yağmur",
      "Puzzle Hujan Panas",
      "拼一場太陽雨",
      "Грибной дождь",
      "Pioggia col sole",
    ],
    desc: [
      '让一滴雨浇花、汇入池塘，借阳光和风回到原来的云里，留住会动的彩虹画。',
      'Guide a raindrop through flowers and a pond. Let sun and wind carry it back to its cloud for a living rainbow picture.',
      '一滴の雨で花を潤し、池から太陽と風の力で元の雲へ。動く虹の絵を集めよう。',
      '빗방울 하나로 꽃을 적시고 연못에 모아요. 햇살과 바람으로 원래 구름에 돌려보내 무지개 그림을 간직해요.',
      'Guidez une goutte vers les fleurs et l’étang. Soleil et vent la ramènent à son nuage pour un tableau animé.',
      'Leite einen Tropfen über Blumen zum Teich. Sonne und Wind tragen ihn zur Wolke zurück. Sammle bewegte Regenbogenbilder.',
      'Lleva una gota a las flores y al estanque. El sol y el viento la devolverán a su nube. Guarda un arcoíris animado.',
      'Guie uma gota até as flores e a lagoa. Sol e vento levam a gota de volta à nuvem. Guarde um arco-íris animado.',
      "Dẫn một giọt mưa tưới hoa, về ao rồi theo nắng và gió trở lại đám mây. Lưu bức tranh cầu vồng chuyển động.",
      "Bir damla yağmurla çiçekleri sula, gölete ulaş ve güneşle rüzgârın yardımıyla aynı buluta dön. Hareketli gökkuşağını sakla.",
      "Antar setetes hujan menyiram bunga dan masuk ke kolam. Biarkan matahari dan angin membawanya kembali ke awan asal, lalu simpan lukisan pelangimu yang bergerak.",
      "讓一滴雨澆花、匯入池塘，借陽光和風回到原來的雲裡，留住會動的彩虹畫。",
      "Проведите каплю дождя через клумбы к пруду. Солнце и ветер вернут её в родное облако. Сохраните живую картину с радугой.",
      "Guida una goccia di pioggia tra i fiori fino allo stagno. Riportala alla sua nuvola con il sole e il vento e conserva il quadro animato con l’arcobaleno.",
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
    guide: [
      '点一下转动箭头，拖到别格交换拼片，也可选「换位」后依次点两格。图钉固定不动。让雨云往下落水，流过全部花圃和水渠，再到池塘。',
      'Tap to turn arrows. Drag tiles or pick Swap and tap two cells. Pins stay fixed. Send rain down through the flowers and channels to the pond.',
      'タップで回転。ドラッグか「交換」で二枚を選択。ピンは固定。雨を下へ落とし、花壇と水路を通って池へ。',
      '탭해 회전하고 끌거나 교환을 눌러 두 칸을 바꿔요. 핀은 고정돼요. 빗방울이 화단과 수로를 지나 연못에 가도록 해요.',
      'Touchez pour tourner, glissez pour échanger ou choisissez Échanger puis deux cases. Les épingles restent fixes. Amenez la pluie au bassin via les fleurs et canaux.',
      'Tippen dreht. Ziehen oder mit Tauschen zwei Felder antippen. Nadeln sind fest. Führe Regen durch Blumen und Rinnen zum Teich.',
      'Toca para girar. Arrastra o usa Cambiar y toca dos casillas. Las chinchetas son fijas. Lleva la lluvia por flores y canales al estanque.',
      'Toque para girar, arraste ou use Trocar e toque em duas peças. Alfinetes são fixos. Conduza a chuva pelas flores e canais até o lago.',
      "Chạm để xoay mũi tên. Kéo sang ô khác để đổi chỗ, hoặc chọn Đổi rồi chạm hai ô. Ô có ghim không di chuyển. Dẫn mưa từ mây xuống, qua hết luống hoa và kênh rồi tới ao.",
      "Oka dokunup döndür. Taşları sürükleyerek veya Değiştir’i seçip iki taşa dokunarak yerlerini değiştir. Raptiyeli taşlar sabittir. Yağmuru buluttan aşağı indir, çiçeklerin ve kanalların tamamından geçirip gölete ulaştır.",
      "Ketuk untuk memutar panah. Seret ke petak lain atau pilih Tukar lalu ketuk dua petak. Petak berpaku tidak bergerak. Arahkan hujan turun dari awan melewati semua bunga dan saluran sampai ke kolam.",
      "點一下轉動箭頭，拖到別格交換拼片，也可選「換位」後依次點兩格。圖釘固定不動。讓雨雲往下落水，流過全部花圃和水渠，再到池塘。",
      "Нажимайте на стрелки, чтобы их повернуть. Перетащите плитку или выберите «Обмен» и нажмите на две плитки. Плитки с кнопкой закреплены. Направьте дождь вниз из облака и через все клумбы и каналы к пруду.",
      "Tocca le frecce per ruotarle. Trascina una tessera o scegli Scambia e toccane due. Le puntine bloccano le tessere. Fai scendere la pioggia dalla nuvola e attraversa tutte le aiuole e i canali prima di arrivare allo stagno.",
    ],
    extra: [
      '池塘向上蒸发。水汽沿着风和玻璃水滴前进，按编号经过所有风车，回到原来的云。水滴玻璃紧贴池塘正上方，日光就能穿过雾。',
      'Mist rises from the pond. Send it through wind, glass and numbered mills in order back to the cloud. Place the glass drop directly above the pond for a rainbow.',
      '池で蒸発。風、水晶、番号順の風車で雲へ。池の真上に水晶のしずくを置くと虹が出る。',
      '연못 위로 올라간 수증기를 바람, 유리, 번호 순 풍차를 거쳐 구름으로 돌려요. 유리방울을 연못 바로 위에 두면 무지개가 떠요.',
      'La vapeur monte. Ramenez-la au nuage par les vents, le verre et les moulins dans l’ordre. Posez la goutte de verre juste au-dessus du bassin pour un arc-en-ciel.',
      'Dampf steigt auf. Wind, Glas und nummerierte Mühlen führen zurück zur Wolke. Der Glastropfen direkt über dem Teich erzeugt den Regenbogen.',
      'El vapor sube. Usa el viento, el cristal y los molinos por orden para volver a la nube. Pon la gota de cristal justo encima del estanque para crear un arcoíris.',
      'O vapor sobe. Passe pelo vento, vidro e moinhos em ordem até a nuvem. A gota de vidro logo acima do lago forma um arco-íris.',
      "Hơi nước bốc lên từ ao. Theo gió và giọt thủy tinh, đi qua các cối xay gió đúng số thứ tự rồi về mây. Đặt giọt thủy tinh ngay trên ao để nắng xuyên sương.",
      "Buhar göletten yukarı çıkar. Rüzgârı ve cam damlayı izleyip yel değirmenlerinden numara sırasıyla geçerek buluta dön. Güneşin sisi delmesi için cam damlayı göletin hemen üstüne koy.",
      "Uap naik dari kolam. Ikuti angin dan tetes kaca, lewati semua kincir sesuai urutan nomor, lalu kembali ke awan. Letakkan tetes kaca tepat di atas kolam agar sinar menembus kabut.",
      "池塘向上蒸發。水汽沿著風和玻璃水滴前進，按編號經過所有風車，回到原來的雲。水滴玻璃緊貼池塘正上方，日光就能穿過霧。",
      "Пар поднимается из пруда. Ветер и стеклянная капля направляют его через все мельницы по порядку обратно к облаку. Поставьте стеклянную каплю прямо над прудом, чтобы свет пробился сквозь туман.",
      "Il vapore sale dallo stagno. Guidalo con il vento e la goccia di vetro, passa per i mulini in ordine e torna alla nuvola. Metti la goccia di vetro subito sopra lo stagno per far passare la luce nella nebbia.",
    ],
    rules: [
      '回到云、出现彩虹、用到所有有图的拼片，各得一星。提示会标出一种可行摆法的下一步。',
      'Earn one star each for a loop, a rainbow and using every illustrated tile. Hints show one possible next step.',
      '一周、虹、絵のある全ピース使用で星一つずつ。ヒントで一手を表示。',
      '순환, 무지개, 모든 그림 조각 사용에 별 하나씩. 힌트는 가능한 한 수를 보여 줘요.',
      'Une étoile pour la boucle, une pour l’arc-en-ciel, une pour toutes les images utilisées. L’indice montre un pas possible.',
      'Je ein Stern für Kreislauf, Regenbogen und alle Bildfelder. Der Tipp zeigt einen möglichen Zug.',
      'Una estrella por el ciclo, otra por el arcoíris y otra por usar todas las ilustraciones. La pista muestra un paso posible.',
      'Uma estrela pelo ciclo, outra pelo arco-íris e outra por usar todas as figuras. A dica mostra um passo possível.',
      "Mỗi mục được một sao. Về mây, tạo cầu vồng và dùng hết các ô có hình. Gợi ý chỉ bước tiếp theo của một lời giải.",
      "Buluta dönmek, gökkuşağı oluşturmak ve resimli taşların tümünü kullanmak birer yıldız verir. İpucu olası bir çözümün sonraki adımını gösterir.",
      "Dapatkan masing-masing satu bintang dengan kembali ke awan, memunculkan pelangi, dan memakai semua petak bergambar. Petunjuk menunjukkan langkah berikutnya dari satu solusi.",
      "回到雲、出現彩虹、用到所有有圖的拼片，各得一星。提示會標出一種可行擺法的下一步。",
      "По звезде за возвращение в облако, радугу и использование всех плиток с рисунками. Подсказка показывает следующий ход одного из решений.",
      "Ottieni una stella per il ritorno alla nuvola, una per l’arcobaleno e una per aver usato tutte le tessere illustrate. L’aiuto mostra il prossimo passo di una possibile soluzione.",
    ],
    branch: ['画室', 'Studio', 'アトリエ', '공방', 'Atelier', 'Atelier', 'Taller', 'Ateliê', "Xưởng vẽ", "Atölye", "Studio", "畫室", "Студия", "Atelier"],
    pour: [
      '下一场雨',
      'Make it rain',
      '雨を降らす',
      '비 내리기',
      'Pluie',
      'Regen starten',
      'Lluvia',
      'Fazer chover',
      "Gọi mưa",
      "Yağmur",
      "Turunkan hujan",
      "下一場雨",
      "Пустить дождь",
      "Fai piovere",
    ],
    drawStream: [
      "描线",
      "Draw",
      "なぞる",
      "그리기",
      "Tracer",
      "Pfad",
      "Trazar",
      "Traçar",
      "Vẽ",
      "Çiz",
      "Garis",
      "描線",
      "Путь",
      "Traccia",
    ],
    streamRule: [
      "拖过相邻格，让箭头顺着线转向。回拖可收回。键盘按 4，空格起笔和收笔。",
      "Drag through neighbors to align arrows. Retrace to erase. Press 4 and use Space to start or finish.",
      "隣のマスへなぞって矢印を回す。戻ると消せる。4で選びスペースで開始・終了。",
      "이웃 칸을 이어 화살표를 돌려요. 되짚으면 지워져요. 4를 누르고 스페이스로 시작·종료해요.",
      "Relie les cases pour orienter les flèches. Reviens pour effacer. 4 puis Espace pour commencer ou finir.",
      "Ziehe über Nachbarfelder, um Pfeile zu drehen. Zurück löscht. 4 wählen, mit Leertaste starten und beenden.",
      "Traza por casillas vecinas para girar flechas. Retrocede para borrar. Pulsa 4 y usa Espacio para empezar o acabar.",
      "Ligue casas vizinhas para girar setas. Volte para apagar. Aperte 4 e use Espaço para iniciar ou terminar.",
      "Kéo qua ô kề để xoay mũi tên. Kéo ngược để xóa. Nhấn 4 rồi phím cách để bắt đầu hoặc kết thúc.",
      "Okları çevirmek için komşu kareleri birleştir. Geri dönerek sil. 4, sonra başlamak ve bitirmek için Boşluk.",
      "Seret melalui petak tetangga untuk memutar panah. Mundur untuk menghapus. Tekan 4 lalu Spasi untuk mulai atau selesai.",
      "拖過相鄰格，讓箭頭順著線轉向。回拖可收回。鍵盤按 4，空格起筆和收筆。",
      "Ведите по соседним клеткам, поворачивая стрелки. Назад — стереть. Нажмите 4, пробелом начните и закончите.",
      "Unisci caselle vicine per ruotare le frecce. Torna indietro per cancellare. Premi 4 e usa Spazio per iniziare o finire.",
    ],
    rotate: ['旋转', 'Turn', '回転', '회전', 'Tourner', 'Drehen', 'Girar', 'Girar', "Xoay", "Döndür", "Putar", "旋轉", "Поворот", "Ruota"],
    swap: ['换位', 'Swap', '交換', '교환', 'Échanger', 'Tauschen', 'Cambiar', 'Trocar', "Đổi", "Değiştir", "Tukar", "換位", "Обмен", "Scambia"],
    pick: [
      '选好第一块，再点另一块交换。',
      'Tap a second tile to swap the pair.',
      '次に交換するピースをタップ。',
      '바꿀 다른 조각을 탭하세요.',
      'Touchez l’autre pièce pour échanger.',
      'Tippe zum Tausch auf das zweite Feld.',
      'Toca otra pieza para intercambiar.',
      'Toque na outra peça para trocar.',
      "Đã chọn ô đầu. Chạm ô còn lại để đổi chỗ.",
      "İlk taş seçildi. Değiştirmek için ikinciye dokun.",
      "Petak pertama dipilih. Ketuk petak kedua untuk bertukar.",
      "選好第一塊，再點另一塊交換。",
      "Первая плитка выбрана. Нажмите на вторую для обмена.",
      "Prima tessera scelta. Toccane un’altra per lo scambio.",
    ],
    intro: [
      '点左下花圃，让箭头朝右流进池塘。再点「下一场雨」。',
      'Tap the bottom-left flowers to point right at the pond. Then make it rain.',
      '左下の花壇を押して池の方へ。雨を降らそう。',
      '왼쪽 아래 화단을 탭해 오른쪽을 향하게 하고 비를 내려요.',
      'Touchez les fleurs en bas à gauche pour viser le bassin. Lancez la pluie.',
      'Blumen unten links zum Teich drehen. Dann regnen lassen.',
      'Toca las flores de abajo a la izquierda para apuntar al estanque. Haz llover.',
      'Toque nas flores embaixo à esquerda para apontar ao lago. Faça chover.',
      "Xoay luống hoa dưới trái sang phải để nước vào ao. Chạm Gọi mưa.",
      "Sol alttaki çiçeği sağa, gölete çevir. Sonra Yağmur’a dokun.",
      "Putar panah bunga kiri bawah ke kanan menuju kolam. Ketuk Turunkan hujan.",
      "點左下花圃，讓箭頭朝右流進池塘。再點「下一場雨」。",
      "Поверните стрелку нижней левой клумбы вправо, к пруду. Нажмите «Пустить дождь».",
      "Gira a destra la freccia dei fiori in basso a sinistra, verso lo stagno. Tocca «Fai piovere».",
    ],
    tutorial: [
      '点箭头转向，拖动换位。雨先浇花，池水变雾，再借风回到云。',
      'Tap to turn or drag to swap. Water the flowers, reach the pond, then ride the wind home.',
      'タップで回転、ドラッグで交換。花に水をあげ、池の霧を風で雲へ。',
      '탭하면 회전, 끌면 교환. 꽃에 물을 주고 연못의 안개를 구름에 보내요.',
      'Touchez pour tourner, glissez pour échanger. Arrosez les fleurs, puis ramenez la vapeur au nuage.',
      'Tippen dreht, Ziehen tauscht. Gieße Blumen und leite den Dampf vom Teich zur Wolke.',
      'Toca para girar, arrastra para cambiar. Riega las flores y devuelve el vapor a la nube.',
      'Toque para girar, arraste para trocar. Regue as flores e leve o vapor até a nuvem.',
      "Chạm để xoay, kéo để đổi chỗ. Mưa tưới hoa, nước ao hóa sương rồi theo gió về mây.",
      "Dokunarak döndür, sürükleyerek değiştir. Yağmur çiçekleri sular, göletten yükselen sisi rüzgâr buluta taşır.",
      "Ketuk untuk memutar, seret untuk menukar. Hujan menyiram bunga, lalu angin membawa uap kolam ke awan.",
      "點箭頭轉向，拖曳換位。雨先澆花，池水變霧，再借風回到雲。",
      "Нажатие поворачивает стрелку, перетаскивание меняет плитки местами. Дождь поливает цветы, а ветер несёт пар из пруда в облако.",
      "Tocca per ruotare, trascina per scambiare. La pioggia annaffia i fiori, poi il vento riporta il vapore alla nuvola.",
    ],
    fixed: [
      '有图钉的拼片固定不动。',
      'Pinned tiles stay in place.',
      'ピン付きは動かせない。',
      '핀이 있으면 움직일 수 없어요.',
      'Les épingles fixent les pièces.',
      'Angeheftete Felder sind fest.',
      'Las piezas con chincheta son fijas.',
      'Peças com alfinete são fixas.',
      "Ô có ghim không di chuyển.",
      "Raptiyeli taşlar sabittir.",
      "Petak berpaku tidak bisa dipindah.",
      "有圖釘的拼片固定不動。",
      "Плитка закреплена кнопкой.",
      "La puntina blocca la tessera.",
    ],
    only: [
      '云只落雨，池水只向上蒸发。可以拖动换位。',
      'Rain falls down. Mist goes up. Drag to swap.',
      '雨は下へ、霧は上へ。ドラッグで交換。',
      '비는 아래로, 안개는 위로. 끌어서 바꿔요.',
      'Pluie vers le bas, vapeur vers le haut. Glissez pour échanger.',
      'Regen fällt, Dampf steigt. Ziehen tauscht.',
      'La lluvia baja y el vapor sube. Arrastra para cambiar.',
      'Chuva desce, vapor sobe. Arraste para trocar.',
      "Mưa rơi xuống, hơi nước bốc lên. Chỉ có thể đổi chỗ mây và ao.",
      "Yağmur aşağı, buhar yukarı gider. Bulut ve göleti sürükleyerek taşıyabilirsin.",
      "Hujan turun, uap naik. Awan dan kolam hanya bisa dipindah.",
      "雲只落雨，池水只向上蒸發。可以拖曳換位。",
      "Дождь идёт вниз, пар поднимается вверх. Облако и пруд можно передвигать.",
      "La pioggia scende e il vapore sale. Nuvole e stagni si possono spostare.",
    ],
    leak: [
      '水滴跑空了，把出口对准相邻拼片。',
      'A gap! Aim the outlet at the next tile.',
      '隙間がある。出口を隣へ向けよう。',
      '빈칸이에요. 출구를 옆 조각으로 향해요.',
      'La goutte se perd. Visez la pièce voisine.',
      'Eine Lücke! Ausgang aufs Nachbarfeld richten.',
      'La gota se perdió. Apunta a una pieza vecina.',
      'A gota se perdeu. Aponte para a peça vizinha.',
      "Giọt mưa đi ra ngoài. Xoay mũi tên sang ô bên cạnh.",
      "Damla yolunu kaybetti. Çıkışı komşu taşa çevir.",
      "Tetesan keluar jalur. Arahkan ke petak di sebelahnya.",
      "水滴跑空了，把出口對準相鄰拼片。",
      "Капля сбилась с пути. Поверните выход к соседней плитке.",
      "La goccia è uscita dal percorso. Punta l’uscita verso una tessera vicina.",
    ],
    cycle: [
      '水滴困在小圈里了。换个出口回到云。',
      'Trapped in a smaller loop. Change the exit toward the cloud.',
      '小さな輪にはまった。雲への出口を変えよう。',
      '작은 고리에 갇혔어요. 구름 쪽으로 바꿔요.',
      'Petite boucle fermée. Redirigez vers le nuage.',
      'In einer Schleife gefangen. Zur Wolke umleiten.',
      'Hay un bucle pequeño. Busca otra salida a la nube.',
      'A gota ficou presa. Mude a saída até a nuvem.',
      "Giọt mưa chạy vòng. Đổi lối để về mây.",
      "Damla küçük bir döngüde. Buluta dönmek için çıkışı değiştir.",
      "Tetesan terjebak dalam lingkaran. Ubah jalurnya agar kembali ke awan.",
      "水滴困在小圈裡了。換個出口回到雲。",
      "Капля ходит по кругу. Измените выход, чтобы вернуться в облако.",
      "La goccia gira in tondo. Cambia l’uscita per tornare alla nuvola.",
    ],
    dry: [
      '花和水渠要喝雨水。水汽得跟风走。',
      'Flowers and channels need liquid. Mist follows the wind.',
      '花と水路には雨水が必要。霧は風へ。',
      '꽃과 수로에는 물이 필요해요. 수증기는 바람을 따라가요.',
      'Fleurs et canaux ont besoin d’eau. La vapeur suit le vent.',
      'Blumen und Rinnen brauchen Wasser. Dampf folgt dem Wind.',
      'Las flores y canales necesitan agua. El vapor sigue al viento.',
      'Flores e canais precisam de água. O vapor segue o vento.',
      "Hoa và kênh cần mưa. Hơi nước phải theo gió.",
      "Çiçekler ve kanallar yağmur ister. Buhar rüzgârı izler.",
      "Bunga dan saluran butuh hujan. Uap mengikuti angin.",
      "花和水渠要喝雨水。水汽得跟風走。",
      "Клумбам и каналам нужен дождь. Пар следует за ветром.",
      "Aiuole e canali hanno bisogno di pioggia. Il vapore segue il vento.",
    ],
    noMist: [
      '先把水送到池塘变成雾，才能借风回云里。',
      'Reach the pond first. Only mist can ride the wind home.',
      'まず池で蒸発させてから風で雲へ。',
      '먼저 연못에서 수증기가 되어야 바람을 타요.',
      'Passez d’abord par le bassin. Le vent transporte la vapeur.',
      'Erst im Teich verdunsten, dann mit dem Wind zurück.',
      'Primero evapora el agua en el estanque. El viento lleva el vapor.',
      'Evapore a água no lago antes de pegar o vento.',
      "Đưa nước đến ao thành sương rồi theo gió về mây.",
      "Önce gölette buhar oluştur, sonra rüzgârla buluta dön.",
      "Bawa air ke kolam dulu. Setelah menguap, ikuti angin menuju awan.",
      "先把水送到池塘變成霧，才能借風回雲裡。",
      "Сначала доведите воду до пруда. Ветер вернёт пар в облако.",
      "Porta prima l’acqua allo stagno. Il vento riporterà il vapore alla nuvola.",
    ],
    sequence: [
      '风车要先转 1 号，再转 2 号。',
      'Spin mill 1 before mill 2.',
      '風車は1から2へ。',
      '1번 풍차를 먼저 돌려요.',
      'Moulin 1 avant le 2.',
      'Erst Mühle 1, dann 2.',
      'Primero el molino 1 y luego el 2.',
      'Primeiro o moinho 1, depois o 2.',
      "Cho cối xay số 1 quay trước rồi đến số 2.",
      "Önce 1, sonra 2 numaralı değirmeni döndür.",
      "Putar kincir 1 sebelum kincir 2.",
      "風車要先轉 1 號，再轉 2 號。",
      "Сначала запустите мельницу 1, затем 2.",
      "Fai girare prima il mulino 1 e poi il 2.",
    ],
    needFlowers: [
      '水回来了，可还有花没喝到水。',
      'The drop returned, but a flower bed is dry.',
      '戻ったけど、まだ乾いた花壇がある。',
      '돌아왔지만 마른 화단이 있어요.',
      'La goutte est revenue, mais des fleurs ont soif.',
      'Zurück, aber ein Beet ist noch trocken.',
      'La gota volvió y aún hay flores secas.',
      'A gota voltou, mas ainda há flores secas.',
      "Đã về mây nhưng vẫn còn hoa chưa được tưới.",
      "Buluta döndün ama bazı çiçekler susuz kaldı.",
      "Sudah kembali, tetapi masih ada bunga yang belum disiram.",
      "水回來了，可還有花沒喝到水。",
      "Капля вернулась, но не все цветы политы.",
      "La goccia è tornata, ma alcuni fiori sono ancora asciutti.",
    ],
    needWind: [
      '再试试让水汽推过所有风车。',
      'Guide the mist through every mill.',
      '霧をすべての風車へ。',
      '수증기로 모든 풍차를 돌려요.',
      'Passez par tous les moulins.',
      'Dampf durch alle Mühlen führen.',
      'Haz pasar el vapor por todos los molinos.',
      'Passe o vapor por todos os moinhos.',
      "Đưa hơi nước qua tất cả cối xay gió.",
      "Buharı tüm yel değirmenlerinden geçir.",
      "Lewatkan uap melalui semua kincir.",
      "再試試讓水汽推過所有風車。",
      "Проведите пар через все мельницы.",
      "Fai passare il vapore per tutti i mulini.",
    ],
    closed: [
      '同一滴水又回来了，点完成可以收藏。',
      'The same drop is back. Tap Finish to keep it.',
      '同じ一滴が戻った！完成で保存可能。',
      '같은 물방울이 돌아왔어요. 완성을 눌러 저장해요.',
      'La même goutte revient ! Terminez pour garder l’œuvre.',
      'Derselbe Tropfen ist zurück! Mit Fertig speichern.',
      '¡La misma gota volvió! Pulsa Terminar para guardarla.',
      'A mesma gota voltou! Toque em Concluir para guardar.',
      "Giọt mưa đã về! Chạm Hoàn tất để lưu tác phẩm.",
      "Damla geri döndü! Kaydetmek için Bitir’e dokun.",
      "Tetesan sudah kembali! Ketuk Selesai untuk menyimpan.",
      "同一滴水又回來了，點完成可以收藏。",
      "Капля вернулась! Нажмите «Завершить», чтобы сохранить работу.",
      "La goccia è tornata! Tocca Fine per salvare l’opera.",
    ],
    rainbow: [
      '阳光穿透雾，彩虹出现了！',
      'Sunlight through mist makes a rainbow!',
      '霧を日光が通って虹が出た！',
      '햇빛이 안개를 뚫고 무지개가 떴어요!',
      'Le soleil traverse la brume, un arc-en-ciel !',
      'Sonne im Nebel, ein Regenbogen!',
      '¡La luz cruza la niebla y aparece el arcoíris!',
      'A luz atravessa a névoa e surge um arco-íris!',
      "Nắng xuyên sương, cầu vồng hiện ra!",
      "Güneş sisi deldi, gökkuşağı çıktı!",
      "Cahaya menembus kabut. Pelangi muncul!",
      "陽光穿透霧，彩虹出現了！",
      "Свет пробился сквозь туман. Появилась радуга!",
      "Il sole attraversa la nebbia ed ecco l’arcobaleno!",
    ],
    stepTurn: [
      '点标出的拼片，顺时针旋转一次。',
      'Tap the marked tile once to turn it clockwise.',
      '印のピースを一度右に回そう。',
      '표시된 조각을 시계 방향으로 한 번 돌려요.',
      'Touchez la pièce marquée une fois.',
      'Markiertes Feld einmal nach rechts drehen.',
      'Toca la pieza marcada para girarla una vez.',
      'Toque uma vez na peça marcada para girar.',
      "Chạm ô đã đánh dấu để xoay một lần theo chiều kim đồng hồ.",
      "İşaretli taşı saat yönünde bir kez döndür.",
      "Ketuk petak bertanda sekali untuk memutarnya searah jarum jam.",
      "點標出的拼片，順時針旋轉一次。",
      "Поверните отмеченную плитку на один шаг по часовой стрелке.",
      "Ruota la tessera indicata di uno scatto in senso orario.",
    ],
    stepSwap: [
      '把两块带圈的拼片交换位置。',
      'Swap the two circled tiles.',
      '丸印の二枚を交換。',
      '동그라미 표시 두 조각을 바꿔요.',
      'Échangez les deux pièces entourées.',
      'Tausche die markierten Felder.',
      'Intercambia las dos piezas marcadas.',
      'Troque as duas peças marcadas.',
      "Đổi chỗ hai ô khoanh tròn.",
      "Daire içindeki iki taşı değiştir.",
      "Tukar kedua petak yang dilingkari.",
      "把兩塊帶圈的拼片交換位置。",
      "Поменяйте местами две плитки в кружках.",
      "Scambia le due tessere cerchiate.",
    ],
    stop: ['停雨', 'Stop', '止める', '멈추기', 'Arrêter', 'Stopp', 'Parar', 'Parar', "Dừng mưa", "Yağmuru durdur", "Hentikan hujan", "停雨", "Остановить", "Ferma pioggia"],
    editTile: ['改画', 'Repaint', '描き替え', '다시 그리기', 'Repeindre', 'Malen', 'Pintar', 'Pintar', "Đổi hình", "Boya", "Lukis", "改畫", "Рисовать", "Dipingi"],
    editTip: [
      '点拼片可换图案，云和池塘保留。完成后可分享题码。',
      'Tap tiles to repaint. Cloud and pond stay. Finish to share a code.',
      'タップで絵を変更。雲と池は残る。完成後にコードを共有。',
      '조각을 탭해 바꿔요. 구름과 연못은 유지돼요. 완성 후 코드를 나눠요.',
      'Touchez pour repeindre. Nuage et bassin restent. Terminez pour partager un code.',
      'Tippen ändert Bilder. Wolke und Teich bleiben. Danach Code teilen.',
      'Toca para pintar. La nube y el estanque se quedan. Termina para compartir un código.',
      'Toque para pintar. Nuvem e lago ficam. Conclua e compartilhe o código.',
      "Chạm ô để đổi hình. Giữ lại mây và ao. Khép kín vòng nước rồi chia sẻ mã.",
      "Resmi değiştirmek için taşa dokun. Bulut ve gölet kalır. Döngüyü tamamlayınca kodu paylaşabilirsin.",
      "Ketuk petak untuk mengubah gambar. Awan dan kolam tetap ada. Tutup siklus air untuk membagikan kode.",
      "點拼片可換圖案，雲和池塘保留。完成後可分享題碼。",
      "Нажмите на плитку для смены рисунка. Облако и пруд останутся. Замкните круг и поделитесь кодом.",
      "Tocca una tessera per cambiarne il disegno. Nuvola e stagno restano. Chiudi il ciclo per condividere il codice.",
    ],
    code: [
      '题码',
      'Puzzle code',
      '問題コード',
      '문제 코드',
      'Code du défi',
      'Rätselcode',
      'Código',
      'Código',
      "Mã đề",
      "Bulmaca kodu",
      "Kode soal",
      "題碼",
      "Код задачи",
      "Codice",
    ],
    load: [
      '挑战题码',
      'Play code',
      'コードで遊ぶ',
      '코드 도전',
      'Jouer ce code',
      'Code spielen',
      'Jugar código',
      'Jogar código',
      "Chơi bằng mã",
      "Kodla oyna",
      "Main dengan kode",
      "挑戰題碼",
      "Играть по коду",
      "Gioca con il codice",
    ],
    bad: [
      '请填入画室里已闭环作品的 16 位题码。',
      'Enter a 16-letter code from a finished studio loop.',
      '完成した作品の16文字のコードを入力。',
      '완성한 작품의 16자리 코드를 넣어요.',
      'Entrez les 16 lettres d’une boucle de l’atelier.',
      'Gib die 16 Buchstaben eines fertigen Bilds ein.',
      'Usa las 16 letras de un ciclo terminado.',
      'Use as 16 letras de um ciclo concluído.',
      "Nhập đúng 16 chữ cái của một vòng nước đã khép kín. Phân biệt chữ hoa và chữ thường.",
      "Tamamlanmış bir döngünün 16 harfli kodunu gir. Büyük ve küçük harflere dikkat et.",
      "Masukkan kode 16 huruf dari siklus yang selesai. Huruf besar dan kecil dibedakan.",
      "請填入畫室裡已閉環作品的 16 位題碼。",
      "Введите код замкнутого круга из 16 букв. Учитывайте регистр.",
      "Inserisci il codice di 16 lettere di un ciclo completo. Rispetta maiuscole e minuscole.",
    ],
    exit: ['退出欣赏', 'Exit view', '鑑賞を終了', '감상 종료', 'Quitter', 'Schließen', 'Salir', 'Sair', "Xem xong", "İzlemeyi bitir", "Tutup tampilan", "退出欣賞", "Закрыть просмотр", "Esci dalla vista"],
    againPath: [
      '试着让光穿过玻璃水滴，找出彩虹。',
      'Find a rainbow by sending sunlight through the glass drop.',
      'ガラスのしずくで虹を探そう。',
      '유리방울에 빛을 통과시켜 무지개를 찾아요.',
      'Faites passer la lumière à travers le verre pour trouver l’arc-en-ciel.',
      'Sende Licht durch Glas für einen Regenbogen.',
      'Haz pasar luz por la gota de cristal para crear un arcoíris.',
      'Passe luz pela gota de vidro para criar um arco-íris.',
      "Cho nắng xuyên giọt thủy tinh để tạo cầu vồng.",
      "Gökkuşağı için ışığı cam damladan geçir.",
      "Arahkan cahaya melalui tetes kaca untuk memunculkan pelangi.",
      "試著讓光穿過玻璃水滴，找出彩虹。",
      "Пропустите свет через стеклянную каплю, чтобы получить радугу.",
      "Fai passare la luce nella goccia di vetro per creare l’arcobaleno.",
    ],
    double: [
      '昼夜分水',
      'Day & night',
      '昼夜の水路',
      '낮과 밤',
      'Jour et nuit',
      'Tag und Nacht',
      'Día y noche',
      'Dia e noite',
      "Ngày và đêm",
      "Gece gündüz",
      "Siang dan malam",
      "晝夜分水",
      "День и ночь",
      "Giorno e notte",
    ],
    doubleEdit: [
      '双池画室',
      'Twin ponds',
      '二つの池',
      '두 연못',
      'Deux bassins',
      'Zwei Teiche',
      'Dos estanques',
      'Dois lagos',
      "Xưởng hai ao",
      "İki gölet",
      "Studio dua kolam",
      "雙池畫室",
      "Два пруда",
      "Due stagni",
    ],
    doubleRules: [
      '同一滴雨走两圈。第一圈分水闸走太阳箭头，回云后第二圈走相反的月亮箭头。两圈要分别经过不同池塘，一起浇完所有花，风车仍按 1、2 顺序转动。',
      'One drop makes two laps. Follow the sun arrow at the gate, then its opposite moon arrow after returning to the cloud. Visit a different pond each lap. Water all flowers and spin mills 1 then 2 across both laps.',
      '同じ一滴で二周。水門ではまず太陽の矢印、雲へ戻ったら反対の月の矢印。別々の池を通り、二周で全部の花に水をあげ、風車を1、2の順で回そう。',
      '한 방울로 두 바퀴를 돌아요. 수문에서 해 화살표를 따라 구름으로 돌아간 뒤 반대쪽 달 화살표를 따라가요. 각각 다른 연못을 지나 모든 꽃과 1, 2번 풍차를 거쳐요.',
      'Une goutte fait deux tours. À la vanne, suivez le soleil, puis la lune en sens inverse après le retour au nuage. Visitez un bassin différent à chaque tour, arrosez toutes les fleurs et activez les moulins 1 puis 2.',
      'Ein Tropfen, zwei Runden. Folge am Wehr zuerst der Sonne, nach der Rückkehr zur Wolke dem gegenüberliegenden Mond. Besuche zwei verschiedene Teiche, gieße alle Blumen und drehe die Mühlen 1 und 2 der Reihe nach.',
      'Una gota da dos vueltas. En la compuerta sigue el sol y, al volver a la nube, la luna en sentido opuesto. Pasa por un estanque distinto en cada vuelta, riega todas las flores y mueve los molinos 1 y 2 en orden.',
      'Uma gota dá duas voltas. Na comporta siga o sol e, após voltar à nuvem, a lua no sentido oposto. Visite um lago diferente em cada volta, regue todas as flores e gire os moinhos 1 e 2 em ordem.',
      "Một giọt mưa đi hai vòng. Lượt đầu theo mũi tên mặt trời ở cửa chia nước. Về mây rồi đi ngược theo mũi tên mặt trăng. Mỗi vòng qua một ao khác nhau. Tưới hết hoa sau cả hai vòng và quay cối xay theo thứ tự 1, 2.",
      "Aynı damla iki tur atar. İlkinde kapıdaki güneş okunu izle. Buluta döndüğünde ters yöndeki ay okunu izle. Her turda farklı bir gölete uğra. İki turda tüm çiçekleri sula ve değirmenleri 1, 2 sırasıyla döndür.",
      "Satu tetes menempuh dua putaran. Pertama ikuti panah matahari di pintu air. Setelah kembali ke awan, ikuti panah bulan ke arah berlawanan. Lewati kolam berbeda tiap putaran. Siram semua bunga dan putar kincir 1 lalu 2.",
      "同一滴雨走兩圈。第一圈分水閘走太陽箭頭，回雲後第二圈走相反的月亮箭頭。兩圈要分別經過不同池塘，一起澆完所有花，風車仍按 1、2 順序轉動。",
      "Одна капля проходит два круга. На развилке сначала идите по стрелке солнца. После возвращения в облако следуйте в обратную сторону по стрелке луны. Посетите разные пруды. За два круга полейте все цветы и запустите мельницы по порядку, сначала 1, затем 2.",
      "La stessa goccia fa due giri. Al bivio segui prima la freccia del sole. Dopo il ritorno alla nuvola segui quella della luna in senso opposto. Visita uno stagno diverso per giro. Nei due giri annaffia tutti i fiori e aziona i mulini nell’ordine 1, 2.",
    ],
    dualTip: [
      '分水闸先向太阳，再向月亮。两圈合起来浇花、转风车。',
      'The gate follows sun, then moon. Water flowers and spin mills over both laps.',
      '水門は太陽、次に月。二周で花と風車を回ろう。',
      '수문은 해 다음 달이에요. 두 바퀴로 꽃과 풍차를 거쳐요.',
      'Vanne vers le soleil, puis la lune. Fleurs et moulins en deux tours.',
      'Am Wehr erst Sonne, dann Mond. Zwei Runden für Blumen und Mühlen.',
      'Primero sol y luego luna. Dos vueltas para flores y molinos.',
      'Primeiro o sol e depois a lua. Duas voltas para flores e moinhos.',
      "Ở cửa chia nước, đi theo mặt trời rồi mặt trăng. Tưới hoa và quay cối xay trong hai vòng.",
      "Kapıda önce güneşi, sonra ayı izle. İki turda çiçekleri sula ve değirmenleri döndür.",
      "Ikuti matahari lalu bulan di pintu air. Siram bunga dan putar kincir dalam dua putaran.",
      "分水閘先向太陽，再向月亮。兩圈合起來澆花、轉風車。",
      "На развилке сначала солнце, потом луна. За два круга полейте цветы и запустите мельницы.",
      "Al bivio segui prima il sole e poi la luna. In due giri annaffia i fiori e aziona i mulini.",
    ],
    needFork: [
      '两圈都要过分水闸，各去一座不同的池塘。',
      'Cross the gate twice and use a different pond on each lap.',
      '毎周水門を通り、それぞれ別の池へ。',
      '두 번 모두 수문을 지나 다른 연못으로 가요.',
      'Passez deux fois la vanne, vers deux bassins différents.',
      'Zweimal durchs Wehr zu zwei verschiedenen Teichen.',
      'Pasa dos veces por la compuerta hacia dos estanques distintos.',
      'Passe duas vezes pela comporta até lagos diferentes.',
      "Cả hai vòng phải qua cửa chia nước, mỗi vòng đến một ao riêng.",
      "İki turda da kapıdan geç ve her seferinde farklı bir gölete git.",
      "Lewati pintu air di kedua putaran dan kunjungi kolam yang berbeda.",
      "兩圈都要過分水閘，各去一座不同的池塘。",
      "В каждом круге проходите развилку и выбирайте разные пруды.",
      "Passa dal bivio in entrambi i giri e raggiungi due stagni diversi.",
    ],
    palette: ['画笔', 'Brush', '絵筆', '붓', 'Pinceau', 'Pinsel', 'Pincel', 'Pincel', "Bút vẽ", "Fırça", "Kuas", "畫筆", "Кисть", "Pennello"],
    brushTip: [
      '点「画笔」选择图案。画笔连续使用，重复的稀有拼片会与原位置交换。云、池塘和分水闸只可移动。',
      'Tap Brush to choose a tile. Paint repeatedly. Unique pieces swap with their previous location. Cloud, ponds and gate can only move.',
      '絵筆を押して模様を選ぼう。一点ものは入れ替え。雲、池、水門は移動のみ。',
      '붓을 눌러 그림을 골라요. 고유 조각은 서로 바뀌며 구름, 연못, 수문은 이동만 해요.',
      'Touchez Pinceau pour choisir une pièce. Les pièces uniques changent de place. Nuage, bassins et vanne se déplacent seulement.',
      'Tippe zur Auswahl auf Pinsel. Einzelstücke tauschen den Platz. Wolke, Teiche und Wehr lassen sich nur verschieben.',
      'Pulsa Pincel para elegir la pieza. Las piezas únicas cambian de lugar. La nube, estanques y compuerta solo se mueven.',
      'Toque em Pincel para escolher uma peça. Peças únicas mudam de lugar. Nuvem, lagos e comporta só se movem.',
      "Chọn hình bằng Bút vẽ rồi tô liên tiếp. Hình độc nhất sẽ đổi chỗ với ô cũ. Mây, ao và cửa chia nước chỉ di chuyển được.",
      "Fırça ile resim seçip art arda boya. Tek olan parçalar eskisiyle yer değiştirir. Bulut, gölet ve kapı yalnızca taşınabilir.",
      "Pilih gambar dengan Kuas untuk melukis berulang kali. Gambar unik bertukar tempat dengan petak asal. Awan, kolam, dan pintu air hanya bisa dipindah.",
      "點「畫筆」選擇圖案。畫筆連續使用，重複的稀有拼片會與原位置交換。雲、池塘和分水閘只可移動。",
      "Выберите рисунок кистью и ставьте его несколько раз. Уникальная плитка поменяется местами с исходной. Облако, пруд и развилку можно только передвигать.",
      "Scegli un disegno con il pennello e applicalo più volte. Le tessere uniche si scambiano con quella originale. Nuvola, stagno e bivio si possono solo spostare.",
    ],
    cyclePaint: [
      '轮换图案',
      'Cycle tiles',
      '順に変更',
      '순환 변경',
      'Défiler',
      'Durchwechseln',
      'Alternar',
      'Alternar',
      "Đổi lần lượt",
      "Sırayla değiştir",
      "Ganti bergilir",
      "輪換圖案",
      "По очереди",
      "Cambia a turno",
    ],
    fixedPaint: [
      '这种拼片只能移动或转向。',
      'Move or turn this piece instead.',
      'このピースは移動か回転のみ。',
      '이 조각은 이동이나 회전만 해요.',
      'Déplacez ou tournez cette pièce.',
      'Nur verschieben oder drehen.',
      'Mueve o gira esta pieza.',
      'Mova ou gire esta peça.',
      "Ô này chỉ có thể di chuyển hoặc xoay.",
      "Bu taş yalnızca taşınır veya döndürülür.",
      "Petak ini hanya bisa dipindah atau diputar.",
      "這種拼片只能移動或轉向。",
      "Эту плитку можно только передвинуть или повернуть.",
      "Puoi solo spostare o ruotare questa tessera.",
    ],
    bed: ['花圃', 'Flowers', '花壇', '화단', 'Fleurs', 'Blumen', 'Flores', 'Flores', "Luống hoa", "Çiçeklik", "Bunga", "花圃", "Клумба", "Aiuola"],
    canal: ['水渠', 'Channel', '水路', '수로', 'Canal', 'Rinne', 'Canal', 'Canal', "Kênh", "Kanal", "Saluran", "水渠", "Канал", "Canale"],
    breeze: ['风', 'Wind', '風', '바람', 'Vent', 'Wind', 'Viento', 'Vento', "Gió", "Rüzgâr", "Angin", "風", "Ветер", "Vento"],
    prism: ['玻璃水滴', 'Prism', 'ガラスのしずく', '물방울 유리', 'Prisme', 'Prisma', 'Prisma', 'Prisma', "Giọt thủy tinh", "Cam damla", "Tetes kaca", "玻璃水滴", "Капля стекла", "Goccia di vetro"],
    wheel: ['风车', 'Mill', '風車', '풍차', 'Moulin', 'Mühle', 'Molino', 'Moinho', "Cối xay", "Değirmen", "Kincir", "風車", "Мельница", "Mulino"],
    blank: ['空格', 'Clear', '空白', '빈칸', 'Effacer', 'Leeren', 'Borrar', 'Limpar', "Ô trống", "Boş", "Kosong", "空格", "Пусто", "Vuoto"],
    day: ['白天', 'Day', '昼', '낮', 'Jour', 'Tag', 'Día', 'Dia', "Ban ngày", "Gündüz", "Siang", "白天", "День", "Giorno"],
    night: ['夜晚', 'Night', '夜', '밤', 'Nuit', 'Nacht', 'Noche', 'Noite', "Ban đêm", "Gece", "Malam", "夜晚", "Ночь", "Notte"],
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
  function arrow(x, y, a, z = 1, k = ink) {
    at(x, y, () => line('M-13 0H13L4 -8M13 0L4 8', k, 3.4), a, z);
  }
  const now = () => performance.now();
  const key = 'boopland:' + slug + ':v1';
  const workshop = window.BooplandWorkshop({
    key, storage: () => F?.storage ?? window.BooplandStorage ?? localStorage,
    albumId: ({ s }) => s.cols + ':' + M.encode(s.cells),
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
  function visit(i, m = 0, code = null) {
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
    const resume = !code || code === saved?.s?.code;
    const old = resume && workshop.restorePage(saved, valid);
    if (old) {
      S = clone(old.s);
      if (!app.noHistory?.()) edits.load(old, valid);
    } else S = code ? M.initial(i, m, code) : app.initial(i, m);
    restore();
    commit();
    if (resume && saved && saved !== old) flash(old ? 'recovered' : 'damaged', 3500);
  }
  function refresh() {
    if (canvas.getAttribute('aria-description') !== t('keys')) canvas.setAttribute('aria-description', t('keys'));
    if (!S) return;
    document.title = t('title');
    $('pick').textContent = (app.label?.() || t('menu') + ' ' + (level + 1) + ' / ' + count) + ' ▾';
    $('branch').textContent = t(app.branchKey?.() || 'branch');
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
      if (text[id]) sheet.append(element('p', t(id)));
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
    if (mode === 3) return app.twins();
    standardLevels();
  }
  function standardLevels() {
    panel(t('menu'), standardLevels);
    sheet.append(grid());
    app.menu();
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
    // A cell carries a single substance, never two independent streams.
    // Tiles can be moved to any unpinned cell. Direction 0 points north.
    const directions = [
      [0, -1],
      [1, 0],
      [0, 1],
      [-1, 0],
    ];
    const kinds = 'CPFWRDMNET';
    const symbols = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmn';
    const movable = t => !t.pin;
    const turns = t => !t.pin && !['C', 'P', 'E'].includes(t.k);
    const encode = cells => cells.map(t => symbols[kinds.indexOf(t.k) * 4 + t.d]).join('');
    const tile = (k, d, id, pin = false) => ({ k, d, id, pin });
    function decode(code) {
      if (typeof code !== 'string' || code.length !== 16) return null;
      const cells = [];
      for (const char of code) {
        const a = symbols.indexOf(char),
          k = kinds[Math.floor(a / 4)],
          d = a % 4;
        if (a === -1 || (k === 'C' && d !== 2) || (['P', 'E'].includes(k) && d !== 0)) return null;
        cells.push(tile(k, d, cells.length));
      }
      const count = k => cells.filter(t => t.k === k).length;
      if (
        count('C') !== 1 ||
        count('T') > 1 ||
        count('P') !== 1 + count('T') ||
        count('M') > 1 ||
        count('N') > 1 ||
        count('D') > 1
      )
        return null;
      return cells;
    }
    function trace(cells, cols) {
      const home = cells.findIndex(t => t.k === 'C');
      let p = home,
        steam = false,
        blooms = 0,
        mills = 0,
        rainbow = false,
        fromPond = false;
      const need = cells.filter(t => t.k === 'F').length;
      const blades = cells.filter(t => t.k === 'M' || t.k === 'N').length;
      const seen = new Set(),
        steps = [],
        covered = new Set(),
        ponds = new Set();
      const gate = cells.findIndex(t => t.k === 'T'),
        dual = gate >= 0;
      let night = false,
        branched = false;
      function done(reason) {
        return {
          steps,
          reason,
          ok: reason === 'closed',
          rainbow,
          blooms,
          need,
          blades,
          mills,
          dual,
          night,
          full: covered.size === cells.filter(t => t.k !== 'E').length,
        };
      }
      while (true) {
        if (p === home && steps.length && dual && !night && steam && branched) {
          night = true;
          steam = false;
          branched = false;
          fromPond = false;
        } else if (p === home && steps.length) {
          steps.push({ p, steam, blooms, mills, rainbow, night });
          if (dual && (!night || !branched || ponds.size !== 2)) return done('needFork');
          return done(
            !steam
              ? 'noMist'
              : !need || blooms !== need
                ? 'needFlowers'
                : mills !== blades
                  ? 'needWind'
                  : 'closed',
          );
        }
        const t = cells[p];
        if (!t) return done('leak');
        steps.push({ p, steam, blooms, mills, rainbow, night });
        const key = p + (steam ? 'v' : 'r') + (night ? 'n' : 'd');
        if (seen.has(key)) return done('cycle');
        if (t.k === 'E') return done('leak');
        if (['R', 'F', 'P', 'T'].includes(t.k) && steam) return done('dry');
        if (['M', 'N', 'D', 'W'].includes(t.k) && !steam) return done('noMist');
        if (t.k === 'T') branched = true;
        if (!covered.has(p) && (t.k === 'M' || t.k === 'N')) {
          if (t.k !== (mills === 0 ? 'M' : 'N')) return done('sequence');
          mills++;
        }
        if (t.k === 'F' && !covered.has(p)) blooms++;
        if (t.k === 'P') {
          steam = true;
          ponds.add(p);
        }
        if (t.k === 'D' && fromPond) rainbow = true;
        fromPond = t.k === 'P';
        seen.add(key);
        covered.add(p);
        const [dx, dy] = directions[night && t.k === 'T' ? (t.d + 2) % 4 : t.d];
        const x = (p % cols) + dx,
          y = Math.floor(p / cols) + dy;
        const step = steps.at(-1);
        Object.assign(step, { out: steam, rainbow, blooms, mills, x, y });
        if (x < 0 || x >= cols || y < 0 || y >= cells.length / cols) return done('leak');
        p = y * cols + x;
      }
    }
    // Each outline describes an ordered cycle around a garden. A pond emits
    // vapour upwards. The glass drop directly over that pond makes the rainbow.
    const plans = [
      [2, 2, '0231', 2],
      [3, 2, '034521', 3],
      [3, 2, '254301', 3],
      [2, 3, '024531', 3],
      [3, 3, '03678521', 4],
      [3, 3, '25876301', 4],
      [3, 3, '03674521', 5],
      [4, 3, '0489AB7321', 5],
      [4, 3, '37BA984012', 5],
      [4, 3, '048956AB7321', 7],
      [4, 4, '048CDEF B7321', 6],
      [4, 4, '048CD9AEFB7321', 8],
      [4, 4, '37BFEA9DC84012', 8],
      [4, 4, '048CDEFBA67321', 6],
      [4, 4, '048CD9AEFB7621', 8],
      [4, 4, '048CDEFBA9567321', 6],
      [5, 4, '05AFGH IJE94321', 7],
      [5, 4, '05AFGBCHIJE94321', 9],
      [5, 4, '49EJIHGF A50123', 7],
      [5, 4, '05AFGHIJEDCB67894321', 7],
      [5, 4, '05AFGBC HIJE D894321', 9],
    ];
    const sequence = [
      0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 11, 13, 14, 15, 16, 17, 18, 19, 20, 9, 11, 14, 15, 16, 18, 19, 12,
      13, 17, 14, 20, 11, 19, 15,
    ];
    function solution(i) {
      const [cols, rows, s, pond] = plans[sequence[i]];
      const cycle = [...s.replaceAll(' ', '')].map(v => parseInt(v, 36));
      const cells = range(cols * rows, id => tile('E', 0, id));
      const rand = random(41317 * i + 4);
      const blossom = new Set([1 + (i % (pond - 1))]);
      if (i >= 4) blossom.add(pond - 1);
      if (i >= 11) blossom.add(1);
      if (i >= 25) blossom.add(2);
      const wind = cycle.length - pond - 2,
        mills = i < 5 ? 0 : i < 10 ? 1 : 2;
      const first = Math.floor(rand() * max(1, wind - mills + 1));
      const second = first + 1 + Math.floor(rand() * max(1, wind - first - 1));
      cycle.forEach((id, j) => {
        const dest = cycle[(j + 1) % cycle.length];
        const d = directions.findIndex(
          ([dx, dy]) =>
            (dest % cols) - (id % cols) === dx && Math.floor(dest / cols) - Math.floor(id / cols) === dy,
        );
        if (d < 0 || (!j && d !== 2) || (j === pond && d !== 0))
          throw Error('Invalid garden route ' + i + ' / ' + id);
        const v = j - pond - 2;
        const k = !j
          ? 'C'
          : j === pond
            ? 'P'
            : j < pond
              ? blossom.has(j)
                ? 'F'
                : 'R'
              : j === pond + 1
                ? 'D'
                : mills && v === first
                  ? 'M'
                  : mills === 2 && v === second
                    ? 'N'
                    : 'W';
        const pin =
          (i < 2 && (k === 'P' || !j)) ||
          (i >= 6 && i < 22 && (k === 'C' || (i % 2 && k === 'P'))) ||
          (i >= 22 && (k === 'R' || k === 'W') && rand() < 0.26);
        cells[id] = tile(k, d, id, !!pin);
      });
      return { cells, cols, rows };
    }
    function scramble(original, cols, seed, difficulty) {
      const cells = clone(original),
        rand = random(91 + seed * 35443);
      const indices = cells.map((t, i) => (t.pin ? -1 : i)).filter(i => i >= 0);
      const rotors = cells.filter(turns);
      function draw(list) {
        return list.splice(Math.floor(rand() * list.length), 1)[0];
      }
      for (let j = 0; j < min(1 + Math.floor(difficulty / 3), 9) && rotors.length; j++) {
        const t = difficulty === 0 ? cells.find(v => v.k === 'F') : draw(rotors);
        t.d = (t.d + (difficulty === 0 ? 3 : 1 + Math.floor(3 * rand()))) % 4;
      }
      const swapCount = difficulty < 2 ? 0 : 1 + Math.floor((difficulty - 2) / 6);
      for (let j = 0; j < swapCount && indices.length > 1; j++) {
        const a = draw(indices),
          b = draw(indices);
        [cells[a], cells[b]] = [cells[b], cells[a]];
      }
      if (trace(cells, cols).ok) {
        const c = cells.findIndex(t => t.k === 'C');
        const n = cells[c + cols];
        if (n && turns(n)) n.d = (n.d + 2) % 4;
        else {
          const f = cells.find(t => t.k === 'F');
          f.d = (f.d + 2) % 4;
        }
      }
      return cells;
    }
    // One shared downspout, two branches. The gate sends water along
    // its sun arrow on the first return and its opposite on the next.
    const forks = [
      [[5, 9], [8, 4, 0, 1], [10, 11, 7, 6], 1, 1],
      [[1, 5, 9, 13], [14, 10, 6, 2], [12, 8, 4, 0], 1, 1],
      [[2, 6, 10, 14], [13, 12, 8, 4, 0, 1], [15, 11, 7, 3], 2, 1],
      [[5, 9], [10, 14, 15, 11, 7, 6], [8, 4, 0, 1], 2, 1],
      [[1, 5, 9, 13], [12, 8, 4, 0], [14, 10, 6, 7, 3, 2], 1, 3],
      [[2, 6, 10, 14], [15, 11, 7, 3], [13, 9, 8, 4, 0, 1], 1, 2],
      [[5, 9], [8, 4, 0, 1], [10, 11, 7, 3, 2, 6], 1, 2],
      [[5, 9, 13], [14, 10, 11, 7, 6], [12, 8, 4, 0, 1], 2, 2],
      [[1, 5, 9, 13], [14, 15, 11, 10, 6, 2], [12, 8, 4, 0], 3, 2],
      [[2, 6, 10, 14], [13, 12, 8, 9, 5, 1], [15, 11, 7, 3], 3, 2],
      [[5, 9], [10, 14, 15, 11, 7, 3, 2, 6], [8, 4, 0, 1], 4, 1],
      [[1, 5, 9, 13], [14, 15, 11, 10, 6, 7, 3, 2], [12, 8, 4, 0], 5, 1],
    ];
    function twilight(i) {
      const [stem, day, night, a, b] = forks[i];
      const cells = range(16, id => tile('E', 0, id));
      function lay(id, next, k) {
        const d = directions.findIndex(([dx, dy]) => id + dx + 4 * dy === next);
        const pin = (i < 4 && ['C', 'P'].includes(k)) || (i < 2 && k === 'R');
        cells[id] = tile(k, d, id, pin);
      }
      stem.forEach((id, j) => lay(id, stem[j + 1] ?? day[0], !j ? 'C' : j === stem.length - 1 ? 'T' : 'R'));
      function branch(path, p, moon) {
        path.forEach((id, j) => {
          const k =
            j < p
              ? !j || (i > 4 && j === p - 1)
                ? 'F'
                : 'R'
              : j === p
                ? 'P'
                : !moon && j === p + 1
                  ? 'D'
                  : j === path.length - 1
                    ? moon
                      ? 'N'
                      : 'M'
                    : 'W';
          lay(id, path[j + 1] ?? stem[0], k);
        });
      }
      branch(day, a, false);
      branch(night, b, true);
      return { cols: 4, rows: 4, cells };
    }

    const baseCode = () => encode(solution(15).cells);
    function initial(i, m = 0, code = null) {
      const target =
        m === 3
          ? twilight(i)
          : m === 4
            ? { cells: decode(encode(twilight(0).cells)), cols: 4, rows: 4 }
            : m
              ? { cells: decode(code || baseCode()), cols: 4, rows: 4 }
              : solution(i);
      const { cols, rows } = target;
      const cells =
        m === 1 || m === 4
          ? target.cells
          : scramble(target.cells, cols, i + (m ? 103 : 0), m === 3 ? 3 + i * 2 : m ? 15 : i);
      return { i, m, cols, rows, cells, code: m === 2 ? code || baseCode() : null, moves: 0, closed: false };
    }
    function run(s, a, b) {
      const t = s.cells[a],
        u = s.cells[b];
      if (!t || !u || t.pin || u.pin) return false;
      if (a === b) {
        if (!turns(t)) return false;
        t.d = (t.d + 1) % 4;
      } else [s.cells[a], s.cells[b]] = [u, t];
      s.closed = false;
      s.moves++;
      return true;
    }
    // Do not move tiles. Every bend is a sequence of ordinary quarter-turns.
    function extendStream(s, path, dest) {
      const from = path.at(-1);
      if (from === undefined || !s.cells[dest] || dest === from || s.cells[dest].k === 'E') return;
      const dx = dest % s.cols - from % s.cols;
      const dy = Math.floor(dest / s.cols) - Math.floor(from / s.cols);
      if (dx && dy) return;
      const step = dx ? Math.sign(dx) : Math.sign(dy) * s.cols;
      for (let p = from; p !== dest; p += step) {
        const next = p + step;
        if (next === path.at(-2)) {
          path.pop();
          continue;
        }
        const tile = s.cells[p];
        if (s.cells[next].k === 'E' || (path.length > 1 && path[0] === p)) return;
        if (path.includes(next) && next !== path[0]) return;
        const dir = directions[tile.d];
        if (!turns(tile) && dir[0] + dir[1] * s.cols !== step) return;
        path.push(next);
      }
    }
    function bendStream(s, path) {
      const draft = clone(s);
      for (let j = 1; j < path.length; j++) {
        const p = path[j - 1], step = path[j] - p;
        const target = directions.findIndex(([x, y]) => x + y * s.cols === step);
        if (target < 0) return null;
        const count = (target - draft.cells[p].d + 4) % 4;
        for (let i = 0; i < count; i++) if (!run(draft, p, p)) return null;
      }
      return draft;
    }
    function hint(s) {
      if (s.m === 1 || s.m === 4) return null;
      const target = s.m === 3 ? twilight(s.i).cells : s.m === 2 ? decode(s.code) : solution(s.i).cells;
      const state = trace(s.cells, s.cols);
      if (state.ok && state.full && state.rainbow) return [];
      const c = s.cells.findIndex(t => t.id !== s.cells.indexOf(t));
      if (c !== -1) return [c, s.cells.findIndex(t => t.id === c)];
      const t = s.cells.find(t => t.d !== target[t.id].d);
      return t ? [t.id, t.id] : [];
    }
    return {
      twilight,
      extendStream,
      bendStream,
      kinds,
      tile,
      trace,
      initial,
      run,
      hint,
      solution,
      directions,
      turns,
      movable,
      encode,
      decode,
    };
  })();
  const app = (() => {
    const editor = m => m === 1 || m === 4;
    function moon(x, y, z = 1) {
      at(
        x,
        y,
        () => {
          path('M-5 -16C-14 -12 -20 3 -10 13C-2 22 14 18 17 5Q-3 13 -5 -16Z', '#a3b1cc', '#635878', 1.8);
          shine(8, -8, 0.54, '#b87b32');
        },
        0,
        z,
      );
    }
    function sluice(x, y, d, night) {
      at(
        x,
        y,
        () => {
          box(-34, -21, 68, 42, 9, '#d2b986', ink, 2);
          box(-29, -13, 58, 26, 7, '#96c7cb', ink, 1.8);
          line('M-24 -5h40M-19 4h44', white, 2);
          for (let a of [-1, 1]) box(a * 11 - 3, -22, 6, 44, 3, '#cc9566', ink, 1.7);
          circle(0, 0, 14, '#f3deb2', ink, 1.9);
          arrow(0, 0, night ? pi : 0, 0.64, ink);
        },
        (d * pi) / 2 - pi / 2,
      );
      if (d % 2) sun(0, -35, 0.47, 0);
      if (d % 2) moon(0, 36, 0.9);
      else {
        sun(-36, 0, 0.47, 0);
        moon(36, 0, 0.9);
      }
    }
    function twins() {
      panel(t('double'), twins);
      sheet.append(
        element('p', t('doubleRules')),
        grid(3, 12),
        button(t('doubleEdit'), () => {
          close();
          visit(0, 4);
        }),
      );
    }
    const pens = ['F', 'R', 'W', 'D', 'M', 'N', 'E'];
    function paintName(k) {
      return ['bed', 'canal', 'breeze', 'prism', 'wheel', 'wheel', 'blank'][pens.indexOf(k)];
    }
    function brushes() {
      panel(t('palette'), brushes);
      const box = element('div', '', 'grid brushes');
      for (let k of pens) {
        const iconCanvas = document.createElement('canvas'),
          g = iconCanvas.getContext('2d');
        iconCanvas.width = 144;
        iconCanvas.height = 128;
        const prev = C;
        C = g;
        try {
          g.translate(72, 68);
          g.lineJoin = 'round';
          g.lineCap = 'round';
          icon(k, 0, true);
        } finally {
          C = prev;
        }
        const b = button(
          t(paintName(k)) + ('MN'.includes(k) ? (k === 'M' ? ' 1' : ' 2') : ''),
          () => {
            U.pen = k;
            close();
            refresh();
          },
          U.pen === k ? 'on' : '',
        );
        b.prepend(iconCanvas);
        box.append(b);
      }
      sheet.append(
        box,
        button(t('cyclePaint'), () => {
          U.pen = null;
          close();
          refresh();
        }),
        element('p', t('brushTip')),
      );
    }

    const playing = () => !!U.anim;
    const viewing = () => !!U.preview;
    function valid(s, i, m) {
      if (
        (m === 3 && i >= 12) ||
        s.i !== i ||
        s.m !== m ||
        !Number.isInteger(s.moves) ||
        s.moves < 0 ||
        !Array.isArray(s.cells)
      )
        return false;
      const v = M.initial(i, m, s.code),
        src = !m ? s.cells : M.decode(M.encode(s.cells));
      if (!src || v.cols !== s.cols || v.rows !== s.rows || s.cells.length !== v.cells.length) return false;
      if (m && (m === 3 || m === 4) !== s.cells.some(t => t.k === 'T') && m !== 2) return false;
      const target =
        m === 3 ? M.twilight(i).cells : m === 2 ? M.decode(s.code) : m === 0 ? M.solution(i).cells : null;
      return (
        new Set(s.cells.map(v => v.id)).size === s.cells.length &&
        s.cells.every((t, j) => {
          const old = target?.[t.id];
          return (
            index(t.id, s.cells.length) &&
            index(t.d, 4) &&
            M.kinds.includes(t.k) &&
            typeof t.pin === 'boolean' &&
            (t.k !== 'C' || t.d === 2) &&
            (!['P', 'E'].includes(t.k) || t.d === 0) &&
            (editor(m)
              ? !t.pin
              : old && t.k === old.k && t.pin === old.pin && (!old.pin || (t.id === j && t.d === old.d)))
          );
        }) &&
        (!s.closed || M.trace(s.cells, s.cols).ok)
      );
    }
    function cloud(x, y, z, live = false) {
      at(
        x,
        y,
        () => {
          path(
            'M-48 -3C-51 -16 -39 -28 -27 -26C-23 -44 8 -45 17 -29C26 -32 38 -26 39 -17C60 -15 57 10 35 12Q3 15 -32 12Q-48 11 -48 -3Z',
            mix(-4, -32, 2, 10, '#f8fcf3', '#bacfda'),
            ink,
            2.3,
          );
          line('M-42 -7Q-41 -19 -29 -19M-20 -27Q-15 -36 0 -34', '#fffdf3', 3.7);
          for (let d of [-1, 1]) {
            eye(14 * d, -8, 3.8, live);
            ellipse(21 * d, 0, 5, 2.6, pink, null);
          }
          line('M-5 -2Q0 3 5 -2', ink, 1.7);
          if (!live) drop(0, 28, 0.53);
        },
        0,
        z,
      );
    }
    function drop(x, y, z, mist = false) {
      at(
        x,
        y,
        () => {
          path(
            'M0 -24C-6 -12 -18 0 -16 9C-13 27 12 27 16 9Q20 0 0 -24Z',
            mist ? '#fffceb' : mix(-9, -12, 9, 13, '#b7e1e7', '#65a4b8'),
            mist ? '#649294' : '#416e83',
            2.7,
          );
          line('M-4 -6q-7 11 -2 16', white, 4);
        },
        0,
        z,
      );
    }
    function sun(x, y, z, ts) {
      at(
        x,
        y,
        () => {
          for (let i = 0; i < 9; i++)
            at(0, 0, () => line('M0 -29V-36', '#b16b37', 3), (i * pi * 2) / 9 + ts * 0.00025);
          circle(0, 0, 23, mix(-5, -17, 4, 18, '#ffda7b', '#efaa45'), ink, 2);
          line('M-17 -8Q-13 -17 -4 -17', '#fff1ce', 3);
          for (let d of [-1, 1]) {
            eye(d * 9, 0, 2.9, true);
            ellipse(13 * d, 6, 4, 2.4, '#ea9167', null);
          }
          line('M-4 6q4 4 8 0', ink, 1.6);
        },
        0,
        z,
      );
    }
    function pond(x, y, z, ts, moving) {
      at(
        x,
        y,
        () => {
          sun(-13, -17, 0.75, ts);
          path(
            'M-50 22Q-46 12 -25 14Q-17 9 -3 16Q24 7 32 15Q54 18 48 26Q40 35 22 33Q7 41 -10 36Q-53 36 -50 22Z',
            mix(0, 14, -4, 42, '#b3d6d3', '#77adba'),
            '#5c7975',
            2,
          );
          line('M-32 26q17 4 35 0M11 20q11 3 19 0M18 29h14', white, 2.4);
          for (let j = 0; j < 2; j++)
            at(
              18 + j * 12,
              6 + sin(ts * 0.004 + j) * 4,
              () => line('M0 0C-9 -11 6 -12 -3 -26', '#719d95', 3),
              0,
              1,
              1,
              moving ? 1 : 0.55,
            );
          path('M-49 17Q-39 2 -25 14L-31 20L-21 18Q-24 27 -40 24Q-52 22 -49 17Z', '#9abb81', ink, 1.6);
        },
        0,
        z,
      );
    }
    function bed(x, y, z, ts, bloomed) {
      at(
        x,
        y,
        () => {
          path('M-43 11L42 11L36 36Q10 40 -35 36Z', '#cf8b5d', ink, 2);
          line('M-27 22l10 4 12 -5 11 5 11 -5 11 4', '#ffd79a', 2.6);
          for (let i = 0; i < 3; i++) {
            at(
              (i - 1) * 25,
              10,
              () => {
                const h = i === 1 ? -40 : -25;
                line('M0 0V' + h, green, 3);
                for (let d of [-1, 1])
                  at(0, -3, () => path('M0 0Q-7 -17 -17 -15Q-17 -1 0 0', '#88b17d', ink, 1.3), 0, d, 1);
                if (bloomed) flower(0, h, 0.82, i === 1 ? '#ffc85d' : '#e68d78', i * 1.5);
                else {
                  path(
                    'M-2 ' + (h + 6) + 'q-17 -14 -7 -18q3 -3 7 1q9 -8 11 3q2 10 -11 14',
                    i === 1 ? '#ffc473' : '#e8a089',
                    ink,
                    1.7,
                  );
                  line('M-8 ' + h + 'l8 5 6 -6', green, 2.8);
                }
              },
              (i - 1) * 0.14 + (bloomed ? sin(ts * 0.003 + i) * 0.08 : 0),
            );
          }
          box(-45, 6, 90, 10, 4, '#efba87', ink, 2.2);
        },
        0,
        z,
      );
    }
    function stream(x, y, z) {
      at(
        x,
        y,
        () => {
          path('M-51 -22L34 -22L50 -1L36 26H-34L-50 4Z', '#dba268', ink, 2.2);
          path('M-43 -15L30 -15L40 -3L29 11L-25 11Z', '#8ebcbe', ink, 2);
          line('M-29 -9q18 4 31 2m9 0h15M-11 5h32', white, 2.2);
          line('M-25 18H18', '#a66e43', 2.2);
          ellipse(-31, -15, 10, 8, '#b5b4a4', ink, 1.7);
          ellipse(-17, -17, 7, 6, '#d3c7a8', ink, 1.7);
        },
        0,
        z,
      );
    }
    function wind(x, y, z, ts) {
      at(
        x,
        y,
        () => {
          const trail =
            'M-43 -7Q-17 -14 12 -8C41 -6 30 -34 20 -27Q15 -24 19 -19M-45 3Q-18 -1 21 3Q53 6 43 -17M-29 13Q-7 8 6 16C24 25 8 40 3 30';
          line(trail, '#54857f', 5);
          line(trail, '#d6e9d4', 1);
          at(
            -18 + sin(ts * 0.003) * 6,
            -20,
            () => {
              path('M-18 -3Q1 -18 16 -3Q2 16 -18 -3', '#b5cd81', ink, 1.8);
              line('M-12 -3Q3 -1 17 -4', ink, 1.5);
            },
            0.36,
          );
          line('M23 11q14 0 14 7', '#7ca593', 2.8);
        },
        0,
        z,
      );
    }
    function mill(x, y, z, id, angle) {
      at(
        x,
        y,
        () => {
          path('M-14 -14L12 -14L22 35L-23 35Z', '#f3cf93', ink, 2);
          path('M-23 -6L-2 -29L23 -6Z', '#d67753', ink, 2);
          for (let j = 0; j < 4; j++)
            at(
              0,
              -9,
              () => {
                line('M0 0V-38', ink, 3);
                path('M1 -14L14 -17L14 -43L1 -39Z', j % 2 ? '#ecb65f' : '#f2dbb5', ink, 1.9);
                line('M3 -33l9 -2M3 -25l9 -2', ink, 1.2);
              },
              (j * pi) / 2 + angle + 0.44,
            );
          circle(0, -9, 7, gold, ink, 2);
          badge(0, 24, id, id === 1 ? green : red);
        },
        0,
        z,
      );
    }
    function arcBow(x, y, z) {
      at(
        x,
        y,
        () => {
          for (let i = 0; i < 5; i++) {
            const r = 41 - 5 * i;
            line(
              'M-' + r + ' 0A' + r + ' ' + r + ' 0 0 1 ' + r + ' 0',
              ['#d86d5a', '#eda14a', '#f9d577', '#84aa79', '#719db4'][i],
              5.1,
            );
          }
          for (let d of [-1, 1]) {
            circle(d * 34, 1, 8, white, ink, 1.5);
            circle(d * 25, 5, 6, white, ink, 1);
          }
        },
        0,
        z,
      );
    }
    function glass(x, y, z, on) {
      at(
        x,
        y,
        () => {
          if (on) {
            arcBow(1, 19, 1.01);
            shine(-30, -23, 0.72);
            shine(37, -30, 0.77);
          } else {
            path('M0 -42C-5 -33 -38 -3 -31 15C-26 44 24 45 31 13Q36 -1 0 -42Z', '#c8e1da', ink, 2.2);
            path('M0 -42L-13 7L2 35L14 4Z', '#fff9da', ink, 1.6);
            line('M-31 9L-13 7L-20 -14M14 4L30 13M14 4L20 -12M-31 9L1 34L30 13', ink, 1.6);
            shine(18, -22, 1.25, gold);
            shine(-23, 16, 0.83, white);
          }
        },
        0,
        z,
      );
    }
    function icon(k, ts = 0, on = false) {
      switch (k) {
        case 'C':
          cloud(0, 0, 1, on);
          break;
        case 'P':
          pond(0, 0, 1, ts, on);
          break;
        case 'F':
          bed(0, 0, 1, ts, on);
          break;
        case 'R':
          stream(0, 0, 1);
          break;
        case 'W':
          wind(0, 0, 1, ts);
          break;
        case 'D':
          glass(0, 0, 1, on);
          break;
        case 'M':
        case 'N':
          mill(0, 0, 1, k === 'M' ? 1 : 2, on ? ts * 0.0036 : 0);
          break;
        default:
          line('M-10 0H10M0 -10V10', '#b9ac96', 2.5);
      }
    }
    function checks(board) {
      const { cols, rows } = board;
      const size = min(588 / cols, 457 / rows),
        startX = (620 - cols * size) / 2,
        startY = 9 + (457 - size * rows) / 2;
      const center = (a, b) =>
        b === undefined
          ? [startX + ((a % cols) + 0.5) * size, startY + (Math.floor(a / cols) + 0.5) * size]
          : [startX + (a + 0.5) * size, startY + (b + 0.5) * size];
      const cell = (x, y) => {
        const c = Math.floor((x - startX) / size),
          r = Math.floor((y - startY) / size);
        return index(c, cols) && index(r, rows) ? c + r * cols : -1;
      };
      return { size, center, cell };
    }
    function paintTile(tile, i, x, y, z, aFrame, hi, highlight, error, ts, spin = 0, night = false) {
      const { k, d, pin } = tile;
      const base =
        night && k === 'T'
          ? '#e3dbeb'
          : night && k === 'C'
            ? '#dae0ed'
            : night && k === 'W'
              ? '#e5e6ee'
              : k === 'F'
                ? '#edf1d7'
                : k === 'P'
                  ? '#f9ebcb'
                  : k === 'R'
                    ? '#faf0da'
                    : k === 'E'
                      ? '#f4ede0'
                      : k === 'D'
                        ? '#f4edd9'
                        : k === 'W'
                          ? '#e9f1e7'
                          : k === 'C'
                            ? '#e8f0ef'
                            : '#f8e6d8';
      at(
        x,
        y,
        () => {
          box(-67, -65, 134, 134, 14, '#d6c7a4', null);
          box(
            -67,
            -67,
            134,
            132,
            14,
            base,
            hi ? green : error ? red : highlight ? '#bb852a' : '#b19674',
            hi || highlight || error ? 4 : 1.75,
          );
          line('M-53 -62H49', '#fffbe7', 2.5);
          if (k === 'T') sluice(0, 0, d, night);
          else at(0, 1, () => icon(k, ts, aFrame), 0, 1.02);
          if (pin) {
            circle(-49, -48, 8, '#ad7653', ink, 1.8);
            dot(-51, -50, 3, '#ffdaa1');
          }
          if (k !== 'E') {
            if (k === 'T')
              at(
                0,
                0,
                () => {
                  circle(-53, 0, 15, '#645c91', white, 2);
                  arrow(-53, 0, pi, 0.71, white);
                },
                (d * pi) / 2 - pi / 2 + spin,
              );
            const c = k === 'T' ? '#ad6021' : ['C', 'F', 'R'].includes(k) ? '#48778c' : '#49785e';
            at(
              0,
              0,
              () => {
                circle(53, 0, 15, c, white, 2);
                arrow(53, 0, 0, 0.71, white);
              },
              (d * pi) / 2 - pi / 2 + spin,
            );
          }
          if (hi) mark(-50, 43, true, 13);
          if (highlight) {
            circle(0, 0, 48, null, '#c58324', 3.5);
            if (U.hint[0] === U.hint[1]) arrow(0, -47, 0, 0.67, '#be7e25');
          }
          if (error) mark(42, 41, false, 16);
        },
        0,
        z,
      );
    }
    function boardView(s, ts) {
      const { size, center } = checks(s),
        a = U.anim,
        v = a?.trace || U.fail || M.trace(s.cells, s.cols);
      const k = a ? min(v.steps.length - 1, Math.floor(a.ms / a.delay)) : -1;
      const active = new Set(v.steps.slice(0, k + 1).map(t => t.p)),
        loop = a && a.laps;
      const error = U.fail?.steps.at(-1).p,
        step = v.steps[k];

      const night = step?.night ?? U.fail?.night ?? false;
      const lit = !!loop || s.closed || step?.rainbow;
      let piece = null;
      for (let i = 0; i < s.cells.length; i++) {
        const t = s.cells[i],
          on =
            (!!loop || s.closed ? v.steps.some(w => w.p === i) : active.has(i)) &&
            (t.k !== 'D' || (lit && v.rainbow));
        if (U.drag && U.start === i) {
          piece = t;
          continue;
        }
        const [x, y] = center(i),
          rad = U.spin?.i === i ? -pi * 0.5 * (1 - ease(U.spin.ms / 190)) : 0;
        paintTile(
          t,
          i,
          x,
          y,
          size / 140,
          on,
          i === U.chosen || i === U.drag?.over,
          U.hint?.includes(i),
          i === error,
          ts,
          rad,
          night,
        );
      }
      function showLine(f, amount = 1, col) {
        const [x, y] = center(f.p),
          [tx, ty] = center(f.x, f.y);
        const dx = tx - x,
          dy = ty - y;
        const x1 = x + dx * 0.2,
          y1 = y + dy * 0.2,
          x2 = x + dx * (0.2 + 0.63 * amount),
          y2 = y + dy * (0.2 + 0.63 * amount);
        const d = 'M' + x1 + ' ' + y1 + 'L' + x2 + ' ' + y2;
        line(d, white, 6);
        line(d, col || (f.night ? '#76639e' : f.out ? green : '#4486ab'), 3.4, [4, 6]);
      }
      if (U.stream) {
        for (let j = 1; j < U.stream.length; j++) {
          const dest = U.stream[j];
          showLine({ p: U.stream[j - 1], x: dest % s.cols, y: Math.floor(dest / s.cols) });
        }
        circle(...center(U.stream.at(-1)), size * 0.42, null, '#4486ab', 4);
      } else if (U.fail) {
        for (let f of v.steps) if (f.x !== undefined) showLine(f, 0.97, f === v.steps.at(-1) ? red : null);
      } else if (a) {
        let f = v.steps[k],
          p = clamp(a.ms / a.delay - k, 0, 1);
        for (let j = 0; j < k; j++)
          if (v.steps[j].x !== undefined && v.steps[j].night === step.night) showLine(v.steps[j]);
        let [x, y] = center(f.p);
        if (f.x !== undefined) {
          showLine(f, p);
          const [u, w] = center(f.x, f.y);
          x += (u - x) * p;
          y += (w - y) * p;
        }
        const mist = f.out ?? f.steam;
        circle(x, y, 21, '#fff6dcde', '#987843', 1.5);
        drop(x, y, 0.79, mist);
      }
      if (v.dual) {
        if (night) moon(42, 500, 1.12);
        else sun(42, 500, 0.66, ts);
        if (night) {
          const p = s.cells.findIndex(t => t.k === 'T');
          const [x, y] = center(p);
          box(x - size * 0.46, y - size * 0.46, size * 0.92, size * 0.92, 11, null, '#746498', 3);
        }
      }
      if (piece) paintTile(piece, U.start, U.drag.x, U.drag.y, size / 130, false, true, false, false, ts);
      const counts = [
        ['F', loop || s.closed ? v.blooms : step?.blooms || 0, v.need],
        ['M', loop || s.closed ? v.mills : step?.mills || 0, v.blades],
      ].filter(k => k[2]);
      counts.forEach(([k, j, total], i) => {
        at(
          111 + i * 157,
          505,
          () => {
            icon(k, ts, j > 0);
          },
          0,
          0.52,
        );
        label(168 + i * 157, 506, j + ' / ' + total, 24, j === total ? green : ink);
      });
      if (s.cells.some(t => t.k === 'D'))
        at(498, 503, () => {
          glass(0, 0, 0.72, lit && v.rainbow);
        });
    }
    function begin(s, instant = false) {
      const trace = M.trace(s.cells, s.cols);
      delete U.stream;
      U.anim = {
        trace,
        ms: 0,
        delay: reduce.matches ? 85 : trace.steps.length > 14 ? 235 : 390,
        laps: instant ? 1 : 0,
      };
      U.fail = U.chosen = U.drag = U.hint = undefined;
      request();
    }
    function stop() {
      U.anim = null;
      U.fail = null;
      U.chosen = null;
      U.hint = null;
    }
    function step(dt) {
      if (U.spin) {
        U.spin.ms += dt;
        if (U.spin.ms >= 190) U.spin = null;
      }
      if (U.anim) {
        const a = U.anim,
          last = (a.trace.steps.length - 1) * a.delay;
        a.ms += dt;
        const current = a.trace.steps[min(a.trace.steps.length - 1, Math.floor(a.ms / a.delay))];
        if (a.trace.dual && a.night !== current.night) {
          a.night = current.night;
          refresh();
        }
        if (a.ms >= last + (a.trace.ok ? 220 : a.delay)) {
          if (a.trace.ok) {
            a.laps++;
            a.ms = 0;
            if (!viewing() && !S.closed) {
              S.closed = true;
              if (!mode || mode === 3) award(score(a.trace));
              commit();
            }
            if (reduce.matches) {
              U.anim = null;
              refresh();
              return false;
            }
          } else {
            U.fail = a.trace;
            U.anim = null;
            refresh();
            return false;
          }
        }
        return true;
      }
      return !!U.spin;
    }
    function applyMove(x, y) {
      if (!S.cells[x] || !S.cells[y]) return;
      if (S.cells[x].pin || S.cells[y].pin) return flash('fixed');
      if (x === y && !M.turns(S.cells[x])) return flash('only');
      mutate(() => {
        stop();
        M.run(S, x, y);
        if (x === y && !reduce.matches) U.spin = { i: x, ms: 0 };
      });
    }
    function repaint(x) {
      const old = S.cells[x];
      if (['P', 'C', 'T'].includes(old.k)) return flash('fixedPaint');
      if (U.pen && 'DMN'.includes(U.pen)) {
        const z = S.cells.findIndex(t => t.k === U.pen);
        if (z >= 0 && z !== x) return applyMove(z, x);
      }
      const group = 'FRWDMNE';
      let k = old.k;
      do k = group[(group.indexOf(k) + 1) % group.length];
      while ('DMN'.includes(k) && S.cells.some(v => v.k === k));
      if (U.pen) k = U.pen;
      if (k === old.k) return;
      mutate(() => {
        stop();
        old.k = k;
        if (k === 'E') old.d = 0;
        S.moves++;
        S.closed = false;
      });
    }
    function startStream(c) {
      if (S.cells[c]?.k === 'E') return;
      stop();
      U.stream = [c];
      U.spin = null;
      request();
    }
    function finishStream() {
      const next = M.bendStream(S, U.stream);
      delete U.stream;
      if (next && next.moves !== S.moves) mutate(() => { S = next; });
      else request();
    }
    function select(x, y) {
      const c = checks(S).cell(x, y);
      if (c < 0 || viewing()) return;
      if (U.tool === 3) return startStream(c);
      if (S.cells[c].pin) return flash('fixed');
      U.start = c;
      U.pointer = [x, y];
    }
    function move(x, y) {
      if (U.stream) return M.extendStream(S, U.stream, checks(S).cell(x, y));
      if (U.start == null || !U.pointer || (!U.drag && dist(x, y, ...U.pointer) < 13)) return;
      U.drag = { x, y, over: checks(S).cell(x, y) };
    }
    function up(x, y) {
      if (U.stream) {
        move(x, y);
        if (checks(S).cell(x, y) < 0) delete U.stream;
        else finishStream();
        return;
      }
      const c = checks(S).cell(x, y),
        from = U.start,
        drag = !!U.drag;
      U.start = null;
      U.pointer = null;
      U.drag = null;
      if (from == null || !S.cells[c] || viewing()) return;
      if (drag || c !== from) {
        U.chosen = null;
        if (c !== from) applyMove(from, c);
      } else if (U.tool === 2) repaint(c);
      else if (U.tool === 1) {
        if (U.chosen != null) {
          const prev = U.chosen;
          U.chosen = null;
          if (prev !== c) applyMove(prev, c);
        } else U.chosen = c;
      } else applyMove(c, c);
    }
    function hint() {
      delete U.stream;
      const pair = M.hint(S);
      if (!pair) return;
      if (!pair.length) return begin(S);
      assisted();
      commit();
      U.hint = pair;
      U.chosen = null;
      U.tool = pair[0] === pair[1] ? 0 : 1;
      U.fail = null;
      flash(U.tool ? 'stepSwap' : 'stepTurn', 3600);
    }
    function gallery() {
      workshop.sync();
      panel(t('album'), gallery);
      const best = bestRoute();
      if (best)
        sheet.append(
          button(
            '★ ' + t('best'),
            () => {
              close();
              U = { preview: best };
              begin(best, true);
              refresh();
            },
            'prime',
          ),
        );
      if (!Array.isArray(book.album) || !book.album.length) {
        sheet.append(element('p', t('empty')));
        return;
      }
      sheet.append(element('p', t('recent')));
      const wrap = element('div', '', 'gallery');
      for (const item of book.album) {
        let s = item?.s;
        try {
          if (!s || !index(s.i, count) || !index(s.m, 5) || !s.closed || !valid(s, s.i, s.m)) continue;
        } catch {
          continue;
        }
        const v = M.trace(s.cells, s.cols);
        const b = button(
          (s.guided ? '? ' : '') +
            (s.m === 3
              ? t('double') + ' ' + (s.i + 1)
              : s.m === 4
                ? t('doubleEdit')
                : s.m
                  ? t(s.m === 2 ? 'code' : 'free')
                  : t('menu') + ' ' + (s.i + 1)) +
            ' · ' +
            stars(tier(score(v), s)),
          () => {
            close();
            U = { preview: s };
            begin(s, true);
            refresh();
          },
        );
        const png = document.createElement('canvas'),
          g = png.getContext('2d');
        png.width = 322;
        png.height = 248;
        const snapshot = document.createElement('canvas');
        snapshot.width = canvas.width;
        snapshot.height = canvas.height;
        snapshot.getContext('2d').drawImage(canvas, 0, 0);
        C.save();
        C.setTransform(drawScale, 0, 0, drawScale, 0, 0);
        C.clearRect(0, 0, W, H);
        const previous = U;
        U = {};
        boardView(s, 0);
        U = previous;
        C.restore();
        g.drawImage(canvas, 0, 0, canvas.width, 468 * drawScale, 0, 0, 322, 248);
        C.save();
        C.resetTransform();
        C.clearRect(0, 0, canvas.width, canvas.height);
        C.drawImage(snapshot, 0, 0);
        C.restore();
        const img = element('img');
        img.src = png.toDataURL('image/png');
        img.alt = '';
        b.prepend(img);
        wrap.append(b);
      }
      sheet.append(wrap);
    }
    let pendingCode = null;
    function branch() {
      workshop.sync();
      panel(t('branch'), branch);
      sheet.append(
        row(
          button(t('menu'), standardLevels),
          button(
            t('free'),
            () => {
              close();
              visit(0, 1);
            },
            'prime',
          ),
        ),
      );
      sheet.append(
        row(
          button(t('double'), twins),
          button(t('doubleEdit'), () => {
            close();
            visit(0, 4);
          }),
        ),
      );
      const input = element('input'), desc = element('p', '', 'code-note');
      input.placeholder = t('code');
      input.setAttribute('aria-label', t('code'));
      input.setAttribute('autocapitalize', 'off');
      input.setAttribute('aria-describedby', 'codeNote');
      input.autocomplete = 'off';
      input.spellcheck = false;
      desc.id = 'codeNote';
      desc.setAttribute('role', 'status');
      const saved = book.pages['2-0']?.s?.code;
      input.value = pendingCode?.value ?? (typeof saved === 'string' ? saved : '');
      function mark(invalid) {
        input.setAttribute('aria-invalid', String(invalid));
        desc.textContent = invalid ? t('bad') : '';
        pendingCode = { value: input.value, invalid };
      }
      if (pendingCode?.invalid) mark(true);
      input.addEventListener('input', () => mark(false));
      function playCode() {
        const code = input.value.trim(), cells = M.decode(code);
        if (!cells || !M.trace(cells, 4).ok) {
          mark(true);
          input.focus();
          return;
        }
        pendingCode = null;
        close();
        visit(0, 2, code);
      }
      input.addEventListener('keydown', e => {
        if (e.key !== 'Enter' || e.isComposing || e.keyCode === 229 || e.repeat ||
            e.altKey || e.ctrlKey || e.metaKey) return;
        e.preventDefault();
        playCode();
      });
      sheet.append(input, desc, button(t('load'), playCode), element('p', t('editTip')));
    }
    function score(v) {
      return 1 + Number(v.rainbow) + Number(v.full);
    }
    function addAlbum() {
      if (!Array.isArray(book.album)) book.album = [];
      const code = M.encode(S.cells);
      const current = book.album.filter(a => {
        try {
          return a?.s?.closed && valid(a.s, a.s.i, a.s.m);
        } catch {
          return false;
        }
      });
      const matches = a => a.s.cols === S.cols && M.encode(a.s.cells) === code;
      const kept = S.guided && current.find(a => matches(a) && !a.s.guided);
      book.album = [kept || { s: clone(S) }, ...current.filter(a => !matches(a))].slice(0, 12);
      commit();
      gallery();
    }
    function summary() {
      const v = M.trace(S.cells, S.cols);
      result(score(v), v.rainbow ? 'rainbow' : S.cells.some(t => t.k === 'D') ? 'againPath' : 'closed', {
        more() {
          sheet.append(row(button(t('save'), addAlbum), button(t('back'), close)));
          if (mode) {
            const code = element('input');
            code.readOnly = true;
            code.setAttribute('aria-label', t('code'));
            code.value = M.encode(S.cells);
            code.onclick = () => code.select();
            const notice = element('p', '', 'code-note');
            notice.setAttribute('role', 'status');
            let request = 0;
            const copy = button(BooplandCodes.label('copy'), async () => {
              const id = ++request;
              const result = await BooplandCodes.copy(code.value, code,
                () => dialog.open && code.isConnected && id === request);
              if (result) notice.textContent = BooplandCodes.label(result);
            }, 'copy');
            sheet.append(element('p', t('code')), code, copy, notice);
          }
        },
        ...(mode && mode !== 3 ? { action: 'branch', next: branch } : {}),
      });
    }
    function setTool(j) {
      if (j === 2 && U.tool === 2) return brushes();
      delete U.stream;
      if (j === 3 && S.closed) stop();
      U.tool = j;
      U.chosen = null;
      U.hint = null;
      U.fail = null;
      refresh();
      request();
    }
    let cursor = 0;
    return {
      resetCursor() { cursor = 0; },
      key(k) {
        if (viewing() || (playing() && !S.closed)) {
          if (k !== 'escape') return false;
          $('main').click();
          return true;
        }
        if (k === 'escape' && (U.chosen != null || U.hint || U.tool)) setTool(0);
        else if (k === 'home') cursor = 0;
        else if (k === 'end') cursor = S.cells.length - 1;
        else if (k === 'arrowleft') cursor -= Number(cursor % S.cols > 0);
        else if (k === 'arrowright') cursor += Number(cursor % S.cols < S.cols - 1);
        else if (k === 'arrowup') cursor -= cursor >= S.cols ? S.cols : 0;
        else if (k === 'arrowdown') cursor += cursor + S.cols < S.cells.length ? S.cols : 0;
        else if (k === '4') useTool(3);
        else if (k === ' ' && U.tool === 3) U.stream ? finishStream() : startStream(cursor);
        else if (k === ' ') keys.playAt(...checks(S).center(cursor));
        else if (k === '1' || k === '2' || (k === '3' && editor(mode))) useTool(Number(k) - 1);
        else if (k === 'h' && !editor(mode)) useTool(2);
        else return false;
        if (U.stream && k.startsWith('arrow')) M.extendStream(S, U.stream, cursor);
        return true;
      },
      keyArt() {
        const { center, size } = checks(S);
        keyRing(...center(cursor), U.chosen != null, size * 0.4);
      },
      initial: (i, m) => M.initial(i, m, m === 2 && S?.m === 2 ? S.code : null),
      valid,
      step,
      down: select,
      move,
      up,
      gallery,
      branch,
      modes: 5,
      limit: m => (m === 3 ? 12 : m ? 1 : count),
      menu() {
        sheet.children[0].after(button(t('double'), twins));
      },
      help() {
        sheet.append(element('p', t('streamRule')), element('p', t('doubleRules')), element('p', t('brushTip')));
      },
      busy: () => viewing() || (playing() && !S.closed),
      draw(ts) {
        boardView(U.preview || (U.stream && M.bendStream(S, U.stream)) || S, reduce.matches ? 0 : ts);
      },
      restore() {
        if (S.closed && !reduce.matches) begin(S, true);
      },
      go() {
        if (U.stream) finishStream();
        if (viewing()) {
          restore();
          return;
        }
        if (S.closed) return summary();
        if (playing()) stop();
        else begin(S);
      },
      tools: () =>
        viewing()
          ? []
          : [
              ['rotate', () => setTool(0), !U.tool, playing() && !S.closed],
              ['swap', () => setTool(1), U.tool === 1, playing() && !S.closed],
              editor(mode)
                ? [
                    U.tool === 2 ? 'palette' : 'editTile',
                    () => setTool(2),
                    U.tool === 2,
                    playing() && !S.closed,
                  ]
                : ['hint', hint, !!U.hint, playing() && !S.closed],
              ['drawStream', () => setTool(3), U.tool === 3, playing() && !S.closed],
            ],
      button: () => (viewing() ? 'exit' : S.closed ? 'done' : playing() ? 'stop' : 'pour'),
      label: () =>
        mode === 3
          ? t('double') + ' ' + (level + 1) + '/12'
          : mode === 4
            ? t('doubleEdit')
            : mode
              ? t(mode === 1 ? 'free' : 'code')
              : null,
      status: () =>
        viewing()
          ? '▷'
          : (U.anim?.trace.dual ? t(U.anim.night ? 'night' : 'day') + ' ' : '') + S.moves + ' ↻',
      noUndo: viewing,
      twins,
      secondary: () => mode && mode !== 3 ? '' : null,
      tip() {
        if (viewing()) return t('album');
        if (U.tool === 3 && !playing() && !U.fail && !S.closed) return t('streamRule');
        if (U.chosen != null) return t('pick');
        if (U.tool === 2 && !playing())
          return U.pen ? t(paintName(U.pen)) + ' · ' + t('editTip') : t('brushTip');
        if (U.fail) return t(U.fail.reason);
        if (S.closed) return t('closed');
        if (U.hint) return t(U.tool ? 'stepSwap' : 'stepTurn');
        if (S.cells.some(t => t.k === 'T')) return t('dualTip');
        if (!mode && !level && !S.moves) return t('intro');
        return t(S.cells.some(t => t.k === 'N') && !playing() ? 'sequence' : 'tutorial');
      },
    };
  })();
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
  $('gallery').onclick = safe(() => app.gallery());
  $('branch').onclick = safe(() => app.branch());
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
    count, modes: app.modes || 4, limit: app.limit, valid: app.valid,
    rate: s => {
      if (!s.closed || (s.m !== 0 && s.m !== 3)) return 0;
      const trace = M.trace(s.cells, s.cols);
      return trace.ok ? 1 + Number(trace.rainbow) + Number(trace.full) : 0;
    },
    finished: s => s.closed === true,
  });
  const resumeMode = !F && index(book.mode, app.modes || 4) ? book.mode : 0;
  visit(index(level, app.limit?.(resumeMode) || count) ? level : 0, resumeMode);
  fit();
})();
