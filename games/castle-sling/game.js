/* Boopland · 拆我家，砸你家 */
(() => {
  'use strict';
  const slug = 'castle-sling',
    count = 24;
  const text = {
    split: ["分弹","Split","分割","분할","Scinder","Teilen","Partir","Dividir","Tách","Böl","Belah","分彈","Раскол","Dividi"],
    splitTip: ["回收石砖可分弹，低射 2 点，高射 1 点。","Split a captured stone into low (2) and high (1) shots.","回収した石を低い弾（2）と高い弾（1）に分割。","회수한 돌을 낮은 탄(2)과 높은 탄(1)으로 나눠요.","Séparez la pierre récupérée en tirs bas (2) et haut (1).","Spalte den erbeuteten Stein in einen flachen (2) und einen hohen Schuss (1).","Divide la piedra recogida en dos tiros, bajo (2) y alto (1).","Divida a pedra recuperada em tiros baixo (2) e alto (1).","Tách đá thu hồi thành đạn thấp (2) và cao (1).","Geri alınan taşı alçak (2) ve yüksek (1) atışlara böl.","Belah batu rampasan menjadi tembakan rendah (2) dan tinggi (1).","回收石磚可分彈，低射 2 點，高射 1 點。","Разделите трофейный камень на низкий (2) и высокий (1) выстрелы.","Dividi la pietra raccolta in un tiro basso (2) e uno alto (1)."],
    splitHelp: ["对战中选回收槽里的石砖，点「分弹」或按 B。同一瞄点的上下两条路线一起结算，碎弹无法再回收。打开「受力」可预看哪些支柱会倒。","In a duel, pick a captured stone and tap Split or press B. Both shots land together around your aim. Neither shard can be reused. Show loads to preview falling supports.","対戦で回収した石を選び、分割かB。照準の上下に同時着弾。破片は再利用できません。荷重表示で崩れる柱を確認。","대전에서 회수한 돌을 선택하고 분할 또는 B를 누르세요. 조준점 위아래에 동시에 맞고 조각은 회수할 수 없어요. 하중 표시로 무너질 기둥을 보세요.","En duel, choisissez une pierre récupérée puis Scinder ou B. Les éclats frappent ensemble autour de la cible et ne sont pas récupérables. Affichez les charges pour prévoir les chutes.","Im Duell einen erbeuteten Stein wählen und Teilen oder B drücken. Beide Splitter treffen zugleich und sind verbraucht. Die Lastanzeige zeigt einstürzende Stützen.","En duelo elige una piedra recogida y pulsa Partir o B. Los fragmentos impactan juntos y no se recuperan. Muestra las cargas para prever derrumbes.","No duelo, selecione a pedra recuperada e toque em Dividir ou B. As partes atingem juntas e não podem ser recolhidas. Veja as cargas para prever quedas.","Trong đấu tay đôi, chọn đá thu hồi, bấm Tách hoặc B. Hai mảnh chạm cùng lúc quanh tâm ngắm và không thể thu lại. Bật tải trọng để xem cột nào sẽ đổ.","Düelloda ele geçen taşı seçip Böl veya B tuşuna bas. Parçalar aynı anda çarpar, geri alınamaz. Yıkılacak destekleri görmek için yükleri aç.","Saat duel, pilih batu rampasan lalu tekan Belah atau B. Pecahan menghantam bersamaan dan tak bisa dipakai lagi. Tampilkan beban untuk melihat penyangga yang runtuh.","對戰中選回收槽裡的石磚，點「分彈」或按 B。同一瞄點的上下兩條路線一起結算，碎彈無法再回收。開承重圖可預看哪些支柱會倒。","В дуэли выберите трофейный камень и нажмите «Раскол» или B. Осколки ударят одновременно и исчезнут. Включите нагрузку для прогноза обрушения.","In duello seleziona la pietra raccolta e premi Dividi o B. I frammenti colpiscono insieme e non si recuperano. Attiva i carichi per vedere i crolli."],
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
      "Q、E 选上一块或下一块砖，1–3 取回收砖，R 轮选修补位。方向键瞄准，Shift 微调。A 换弧线，L 查看承重，V 放大。 回车确认，Z 撤销，Y 重做，Esc 取消。",
      "Q and E cycle through bricks. Use 1–3 for salvaged bricks and R to cycle through repair sites. Aim with the arrows, hold Shift for precision. A changes the arc, L shows loads and V zooms in. Enter confirms. Z undoes, Y redoes and Esc cancels.",
      "Q・Eでれんがを選択。1〜3で回収したれんが、Rで補修場所を選びます。矢印で狙い、Shiftで微調整。Aで弧を変更、Lで荷重を表示、Vで拡大。 Enterで決定、Zで戻す、Yでやり直す、Escで中止。",
      "Q와 E로 벽돌을 골라요. 1–3은 회수한 벽돌, R은 수리 위치예요. 방향키로 조준하고 Shift로 미세 조정해요. A로 궤적을 바꾸고 L로 하중을 보고 V로 확대해요. Enter로 확인, Z로 실행 취소, Y로 다시 실행, Esc로 취소해요.",
      "Q et E choisissent la brique, 1–3 les briques récupérées et R les emplacements à réparer. Visez avec les flèches et affinez avec Maj. A change la courbe, L affiche les charges et V agrandit. Entrée valide, Z annule, Y rétablit et Échap interrompt le geste.",
      "Q und E wechseln den Stein, 1–3 wählen geborgene Steine, R wechselt die Reparaturstelle. Mit Pfeilen zielen, Umschalt für Feinarbeit. A wechselt die Flugbahn, L zeigt die Last und V vergrößert. Enter bestätigt, Z macht rückgängig, Y stellt wieder her, Esc bricht ab.",
      "Q y E cambian de ladrillo. Usa 1–3 para los recuperados y R para elegir dónde reparar. Apunta con las flechas y afina con Mayús. A cambia el arco, L muestra las cargas y V amplía. Intro confirma, Z deshace, Y rehace y Esc cancela.",
      "Q e E mudam de tijolo. Use 1–3 para os recuperados e R para escolher onde reparar. Mire com as setas, Shift dá precisão. A muda o arco, L mostra as cargas e V amplia. Enter confirma, Z desfaz, Y refaz e Esc cancela.",
      "Q và E đổi gạch, 1–3 chọn gạch thu hồi, R đổi chỗ vá. Dùng mũi tên để ngắm, Shift để chỉnh nhỏ. A đổi đường bắn, L xem tải, V phóng to. Enter xác nhận, Z hoàn tác, Y làm lại, Esc hủy thao tác.",
      "Q ve E ile tuğla seç. 1–3 ile toplanan tuğlaları, R ile onarım yerini seç. Oklarla nişan al, Shift ile ince ayar yap. A yayı değiştirir, L yükleri gösterir, V büyütür. Enter onaylar, Z geri alır, Y yineler, Esc iptal eder.",
      "Q dan E untuk memilih bata, 1–3 untuk bata bekas, R untuk lokasi perbaikan. Bidik dengan panah, tahan Shift untuk membidik tepat. A mengubah lengkung, L menampilkan beban, V memperbesar. Enter untuk konfirmasi, Z untuk urung, Y untuk ulangi, Esc untuk batal.",
      "Q、E 選上一塊或下一塊磚，1–3 取回收磚，R 輪選修補位。方向鍵瞄準，Shift 微調。A 換弧線，L 查看承重，V 放大。 Enter 確認，Z 復原，Y 重做，Esc 取消。",
      "Q и E перебирают кирпичи. 1–3 выбирают собранные блоки, R меняет место ремонта. Цельтесь стрелками, с Shift — точнее. A меняет дугу, L показывает нагрузку, V приближает. Enter подтверждает, Z отменяет, Y возвращает, Esc прерывает действие.",
      "Q ed E cambiano mattone. Usa 1–3 per quelli recuperati e R per scegliere la riparazione. Mira con le frecce, con Maiusc per la precisione. A cambia arco, L mostra i carichi, V ingrandisce. Invio conferma, Z annulla, Y ripristina ed Esc interrompe.",
    ],
    title: [
      '拆我家，砸你家',
      'Castle Sling',
      '自分の城から一投！',
      '내 성을 빼서 네 성에 쏙',
      'Châteaux à la fronde',
      'Burgschleuder',
      'Castillos a pedradas',
      'Duelo de castelos',
      "Phá nhà tôi, ném nhà bạn",
      "Sök ve fırlat",
      "Bongkar dan Lempar",
      "拆我家，砸你家",
      "Разбери и брось",
      "Smonta e lancia",
    ],
    desc: [
      '从自己的城堡抽砖投向对面。打落王冠前，先看脚下还剩几根支柱。',
      'Pull a brick from your own castle and hurl it at the other crown. Check your supports before you throw.',
      '自分の城からレンガを抜いて相手の王冠を落とそう。投げる前に足元の柱を確認！',
      '내 성의 벽돌을 빼서 상대 왕관을 떨어뜨리세요. 던지기 전에 내 기둥을 살펴봐요.',
      'Retirez une brique de votre château et lancez-la sur la couronne adverse. Vérifiez d’abord vos appuis !',
      'Zieh einen Stein aus deiner Burg und wirf ihn gegen die andere Krone. Prüfe vorher die eigenen Stützen.',
      'Saca un ladrillo de tu castillo para derribar la corona rival. Comprueba antes tus propios pilares.',
      'Tire um bloco do seu castelo e derrube a coroa rival. Confira seus pilares antes de lançar.',
      "Rút gạch từ thành của mình rồi bắn sang đối diện. Trước khi hạ vương miện đối thủ, xem thành mình còn bao nhiêu trụ đỡ.",
      "Kendi kalenden bir tuğla çekip karşıya fırlat. Rakibin tacını düşürmeden önce kalenin kaç desteği kaldığına bak.",
      "Cabut batu bata dari kastelmu dan lontarkan ke seberang. Sebelum menjatuhkan mahkota lawan, periksa berapa tiang penopangmu yang tersisa.",
      "從自己的城堡抽磚投向對面。打落王冠前，先看腳下還剩幾根支柱。",
      "Вынимайте блоки из своего замка и стреляйте ими по чужому. Прежде чем сбить чужую корону, проверьте, на чём держится ваша.",
      "Togli un blocco dal tuo castello e lancialo contro quello avversario. Prima di far cadere la sua corona, conta i sostegni rimasti sotto la tua.",
    ],
    album: [
      '对局回放',
      'Replays',
      '対局再生',
      '다시 보기',
      'Revoir',
      'Wiederholung',
      'Repeticiones',
      'Reprises',
      "Xem lại trận",
      "Maç tekrarları",
      "Tayangan ulang",
      "對局回放",
      "Записи игр",
      "Replay",
    ],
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
      '对局结束后可以在这里回看最近六场。',
      'Finish a match to replay the last six here.',
      '終了した直近6戦を再生できます。',
      '끝난 최근 여섯 판을 볼 수 있어요.',
      'Les six dernières parties terminées apparaîtront ici.',
      'Hier erscheinen die letzten sechs Partien.',
      'Aquí puedes repetir las seis últimas partidas.',
      'Veja aqui as últimas seis partidas concluídas.',
      "Xem lại tối đa 6 trận gần nhất đã chơi xong.",
      "Biten son 6 maçı burada izleyebilirsin.",
      "Tonton kembali 6 pertandingan terakhir yang selesai.",
      "對局結束後可以在這裡回看最近六場。",
      "Здесь можно пересмотреть последние шесть завершённых партий.",
      "Qui puoi rivedere le ultime sei partite concluse.",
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
    branch: ['换玩法', 'Modes', 'モード', '모드', 'Modes', 'Modus', 'Modos', 'Modos', "Đổi chế độ", "Mod seç", "Mode", "換玩法", "Режимы", "Modalità"],
    guide: [
      '点自己的砖，再点对方的支柱瞄准。也可以直接拖过去。虚线停在首次撞击，按发射才会拆砖。点高抛可以绕过前排。',
      'Pick your brick, then tap an enemy pillar to aim, or drag between them. The line ends at first impact. Only Fire pulls the brick. Try a high arc over the front row.',
      '自分のブロックを押して相手の柱を狙おう。ドラッグでも操作できます。点線は最初の衝突まで。発射すると抜けます。高く投げて前列を越えよう。',
      '내 벽돌과 상대 기둥을 차례로 누르거나 끌어 조준하세요. 점선은 첫 충돌까지예요. 발사해야 벽돌이 빠져요. 앞줄은 높이 넘겨요.',
      'Touchez votre brique puis un pilier adverse, ou glissez entre les deux. Le tracé finit au premier choc. Seul le tir extrait la brique. Tentez un tir en cloche.',
      'Tippe auf deinen Stein und dann auf eine gegnerische Säule oder ziehe direkt. Die Linie endet am ersten Treffer. Erst beim Schuss löst sich der Stein. Ein hoher Bogen überwindet die Front.',
      'Toca tu bloque y luego una columna rival o arrastra entre ambos. La línea termina al chocar. Solo al disparar se saca el bloque. Usa el tiro alto para superar la primera fila.',
      'Toque no seu bloco e depois num pilar rival ou arraste entre eles. A linha termina no primeiro impacto. Só ao lançar o bloco sai. Tente um arco alto sobre a frente.',
      "Chạm viên gạch của mình rồi chạm trụ đối thủ để ngắm, hoặc kéo gạch sang đó. Nét đứt dừng ở va chạm đầu tiên. Chỉ rút gạch khi nhấn Bắn. Chọn Bắn cao để vượt hàng trước.",
      "Kendi tuğlana, ardından karşıdaki desteğe dokun veya tuğlayı oraya sürükle. Kesik çizgi ilk çarpmada biter. Tuğla ancak ateş edince çıkar. Ön sırayı aşmak için yüksek atış seç.",
      "Ketuk bata sendiri lalu tiang lawan untuk membidik, atau seret ke sana. Garis putus-putus berhenti di benturan pertama. Bata baru dicabut saat ditembakkan. Gunakan tembakan tinggi untuk melewati baris depan.",
      "點自己的磚，再點對方的支柱瞄準。也可以直接拖過去。虛線停在首次撞擊，按發射才會拆磚。點高拋可以繞過前排。",
      "Нажмите на свой блок, затем на чужую опору или перетащите блок к цели. Пунктир ведёт до первого удара. Блок вынимается только при выстреле. Навесной бросок перелетает через передний ряд.",
      "Tocca un tuo blocco, poi un sostegno avversario, oppure trascina il blocco sul bersaglio. Il tratteggio si ferma al primo urto. Il blocco si stacca solo al lancio. Usa il tiro alto per superare la prima fila.",
    ],
    extra: [
      '木砖、陶砖、石砖分别打 1、2、3 点。砖上数字是耐久。拆除后先结算自己的重心，再看能否发射。黄色表示松动，红色表示王冠会掉。',
      'Wood, clay and stone deal 1, 2 and 3 damage. Numbers show durability. Your castle must stand after removal to fire. Amber warns of shifting weight. Red means your crown falls.',
      '木・陶器・石の威力は1・2・3。数字は耐久値。抜いた後も城が立てば発射可能。黄は不安定、赤は王冠落下。',
      '나무, 도기, 돌의 위력은 1, 2, 3이에요. 숫자는 내구도예요. 블록을 뺀 뒤 성이 버텨야 쏠 수 있어요. 노랑은 흔들림, 빨강은 왕관 추락이에요.',
      'Bois, argile et pierre infligent 1, 2 et 3 dégâts. Les chiffres donnent la résistance. Il faut tenir après le retrait pour tirer. Jaune pour un déséquilibre, rouge pour la chute.',
      'Holz, Ton und Stein machen 1, 2 und 3 Schaden. Zahlen zeigen Haltbarkeit. Die Burg muss nach dem Ziehen stehen. Gelb warnt vor Wackeln, Rot vor Kronensturz.',
      'Madera, arcilla y piedra hacen 1, 2 y 3 de daño. Los números indican resistencia. Tu castillo debe aguantar tras sacar el bloque. Amarillo avisa de inestabilidad y rojo de caída.',
      'Madeira, argila e pedra causam 1, 2 e 3 de dano. Os números indicam resistência. Seu castelo precisa aguentar a retirada. Amarelo indica oscilação, vermelho indica queda.',
      "Gỗ, gốm và đá gây 1, 2 và 3 điểm sát thương. Số trên gạch là độ bền. Sau khi rút gạch, thành mình phải đứng vững mới bắn được. Vàng báo lung lay, đỏ báo rơi vương miện.",
      "Ahşap, seramik ve taş sırasıyla 1, 2 ve 3 hasar verir. Sayılar dayanıklılığı gösterir. Tuğla çıktığında önce kalenin dengesi kontrol edilir. Sarı sallantı, kırmızı tacın düşeceği anlamına gelir.",
      "Kayu, keramik, dan batu memberi 1, 2, dan 3 kerusakan. Angka menunjukkan daya tahan. Setelah bata dicabut, keseimbangan kastelmu diperiksa sebelum tembakan. Kuning berarti goyah, merah berarti mahkotamu akan jatuh.",
      "木磚、陶磚、石磚分別打 1、2、3 點。磚上數字是耐久。拆除後先結算自己的重心，再看能否發射。黃色表示鬆動，紅色表示王冠會掉。",
      "Дерево, керамика и камень наносят 1, 2 и 3 единицы урона. Число на блоке показывает прочность. После снятия блока сначала проверяется равновесие своего замка. Жёлтый цвет означает шаткость, красный — падение короны.",
      "Legno, ceramica e pietra causano 1, 2 e 3 danni. Il numero sul blocco indica la resistenza. Dopo averlo tolto, prima del tiro si verifica l’equilibrio del tuo castello. Giallo significa instabilità, rosso indica che cadrà la corona.",
    ],
    rules: [
      '残局在限弹内取胜。对战时先掉王冠的一方输，24 投平局。飞过中线留下的整砖可在城下捡起，最多存 3 块。陶砖必碎，木砖碰石头会碎。',
      'Win sieges in limited shots. In duels the first fallen crown loses, with a draw after 24 throws. Up to three intact shots across the center can be picked up below the castle. Clay shatters, wood breaks on stone.',
      '詰め城は回数制限あり。対戦は先に王冠が落ちたら負け。24投で引き分け。中央を越えた無傷の弾は城の下に3個まで残ります。陶器は必ず割れ、木は石に当たると割れます。',
      '공성은 횟수가 제한돼요. 대전은 먼저 왕관이 떨어지면 패배, 24번 후 무승부예요. 넘어온 온전한 벽돌은 성 아래 3개까지 모여요. 도기는 늘 깨지고 나무는 돌에 닿으면 깨져요.',
      'Sièges à tirs limités. En duel, la première couronne tombée perd. Nul après 24 tirs. Ramassez jusqu’à trois projectiles entiers sous votre château. L’argile casse toujours et le bois contre la pierre.',
      'Belagerungen haben ein Schusslimit. Im Duell verliert die erste gefallene Krone. Nach 24 Würfen gibt es ein Remis. Bis zu drei ganze Geschosse bleiben unter der Burg. Ton zerspringt immer, Holz an Stein.',
      'Los asedios tienen tiros limitados. En duelo pierde la primera corona que caiga. Empate tras 24 tiros. Recoge hasta tres bloques intactos bajo tu castillo. La arcilla se rompe siempre, la madera contra piedra.',
      'Cercos têm tiros limitados. No duelo perde quem deixar cair a coroa primeiro. Empate após 24 tiros. Pegue até três blocos inteiros sob o castelo. Argila sempre quebra, madeira quebra contra pedra.',
      "Thắng câu đố trong số lần bắn cho phép. Khi đấu, ai rơi vương miện trước thì thua. Sau 24 lượt bắn là hòa. Nhặt tối đa 3 viên còn nguyên đã bay qua vạch giữa. Gốm luôn vỡ, gỗ vỡ khi chạm đá.",
      "Bulmacayı atış sınırı içinde çöz. Düelloda tacı önce düşen kaybeder. 24 atışta beraberlik olur. Orta çizgiyi geçen sağlam tuğlalardan kalenin altında en fazla 3 tane birikir. Seramik her zaman, ahşap ise taşa çarptığında kırılır.",
      "Menangi teka-teki dalam batas tembakan. Dalam duel, mahkota yang jatuh duluan kalah. Seri setelah 24 tembakan. Simpan hingga 3 bata utuh yang melewati garis tengah di bawah kastel. Keramik selalu pecah, kayu pecah jika mengenai batu.",
      "殘局在限彈內取勝。對戰時先掉王冠的一方輸，24 投平局。飛過中線留下的整磚可在城下撿起，最多存 3 塊。陶磚必碎，木磚碰石頭會碎。",
      "Решите задачу за отведённое число бросков. В поединке проигрывает тот, чья корона упадёт первой. После 24 бросков — ничья. Под замком остаётся до трёх целых блоков, перелетевших середину поля. Керамика всегда бьётся, дерево — при ударе о камень.",
      "Risolvi la sfida entro il limite di tiri. Nei duelli perde chi fa cadere per primo la propria corona. Dopo 24 tiri è pareggio. Sotto il castello restano fino a 3 blocchi intatti che hanno superato la metà campo. La ceramica si rompe sempre, il legno se colpisce la pietra.",
    ],
    practice: ['限弹残局', 'Siege', '詰め城', '공성', 'Siège', 'Belagerung', 'Asedio', 'Cerco', "Ít đạn", "Sınırlı atış", "Tembakan terbatas", "限彈殘局", "Лимит бросков", "Tiri limitati"],
    ai: [
      '人机对战',
      'Vs CPU',
      '対コンピューター',
      '컴퓨터 대전',
      'Contre l’IA',
      'Gegen CPU',
      'Vs. máquina',
      'Vs. máquina',
      "Đấu máy",
      "Bilgisayar",
      "Lawan bot",
      "人機對戰",
      "Против ИИ",
      "Contro il PC",
    ],
    hotseat: [
      '同屏双人',
      'Two players',
      'ふたり対戦',
      '두 명 대전',
      'Duo local',
      'Zu zweit',
      'Dos jugadores',
      'Dois jogadores',
      "Hai người",
      "İki kişi",
      "Dua pemain",
      "同屏雙人",
      "Вдвоём",
      "In due",
    ],
    pass: [
      '轮到另一方。交给下一位再继续。',
      'Pass the screen to the next player.',
      '次の人に画面を渡してね。',
      '다음 사람에게 화면을 넘겨요.',
      'Passez l’écran au joueur suivant.',
      'Gib den Bildschirm weiter.',
      'Pasa la pantalla al rival.',
      'Passe a tela ao rival.',
      "Đến lượt đối thủ. Chuyển máy cho người tiếp theo rồi chơi tiếp.",
      "Sıra rakibinde. Devam etmeden cihazı diğer oyuncuya ver.",
      "Giliran lawan. Berikan perangkat kepada pemain berikutnya sebelum lanjut.",
      "輪到另一方。交給下一位再繼續。",
      "Ход соперника. Передайте ему устройство, затем продолжите.",
      "Tocca all’altra persona. Passale il dispositivo prima di continuare.",
    ],
    low: ['平射', 'Low shot', '低く', '낮게', 'Tir bas', 'Flach', 'Tiro bajo', 'Tiro baixo', "Bắn thẳng", "Düz atış", "Tembak datar", "平射", "Прямой", "Tiro diretto"],
    high: ['高抛', 'High arc', '高く', '높게', 'Cloche', 'Hoch', 'Tiro alto', 'Tiro alto', "Bắn cao", "Yüksek atış", "Tembak tinggi", "高拋", "Навесом", "Tiro alto"],
    power: ['受力', 'Loads', '荷重', '하중', 'Appuis', 'Last', 'Apoyos', 'Apoios', "Điểm tựa", "Destek", "Tumpuan", "受力", "Опоры", "Sostegni"],
    fire: ['发射', 'Fire', '発射', '발사', 'Tirer', 'Feuer', 'Disparar', 'Lançar', "Bắn", "Ateş", "Tembak", "發射", "Огонь", "Lancia"],
    unsafe: [
      '仍要拆',
      'Pull anyway',
      '抜く',
      '그래도 빼기',
      'Retirer',
      'Trotzdem',
      'Sacar igual',
      'Tirar assim',
      "Vẫn rút",
      "Yine de çek",
      "Tetap cabut",
      "仍要拆",
      "Всё же снять",
      "Togli lo stesso",
    ],
    pickBrick: [
      '点自己的砖，再瞄准对面的支柱。',
      'Pick your brick, then aim at a rival pillar.',
      '自分のブロックを選んで相手の柱を狙おう。',
      '내 벽돌을 고른 뒤 상대 기둥을 겨냥해요.',
      'Choisissez une brique et visez un pilier adverse.',
      'Wähle einen Stein und ziele auf eine Säule.',
      'Elige tu bloque y apunta al pilar rival.',
      'Escolha seu bloco e mire no pilar rival.',
      "Chọn gạch của bạn rồi ngắm trụ đối thủ.",
      "Kendi tuğlanı seç, sonra karşıdaki desteği hedefle.",
      "Pilih batamu, lalu bidik tiang lawan.",
      "點自己的磚，再瞄準對面的支柱。",
      "Выберите свой блок и прицельтесь в чужую опору.",
      "Scegli un tuo blocco e mira a un sostegno avversario.",
    ],
    aim: [
      '点对面瞄准。看虚线最先碰到哪块砖。',
      'Tap across to aim. Check the first impact.',
      '相手側を押して初めに当たる場所を確認。',
      '건너편을 눌러 첫 충돌 지점을 보세요.',
      'Visez en face et vérifiez le premier choc.',
      'Ziele gegenüber. Prüfe den ersten Treffer.',
      'Apunta al otro lado. Mira el primer choque.',
      'Mire do outro lado. Veja o primeiro impacto.',
      "Chạm bên kia để ngắm. Xem nét đứt chạm viên nào trước.",
      "Karşıya dokunup nişan al. Kesik çizginin ilk değdiği tuğlaya bak.",
      "Ketuk seberang untuk membidik. Lihat bata pertama yang disentuh garis.",
      "點對面瞄準。看虛線最先碰到哪塊磚。",
      "Нажмите на другую сторону. Какая опора первой окажется на пути пунктира?",
      "Tocca il lato opposto per mirare. Guarda quale blocco incontra prima il tratteggio.",
    ],
    risk: [
      '先拆会掉冠！换一块，或再按确认。',
      'Your crown will fall! Choose again or confirm.',
      '抜くと王冠が落ちます！選び直すか確定。',
      '빼면 왕관이 떨어져요! 다시 고르거나 확인해요.',
      'Votre couronne tombera ! Changez ou confirmez.',
      'Deine Krone fällt! Neu wählen oder bestätigen.',
      '¡Caerá tu corona! Cambia o confirma.',
      'Sua coroa vai cair! Troque ou confirme.',
      "Rút viên này sẽ rơi vương miện! Đổi viên khác hoặc nhấn lần nữa.",
      "Bu tuğla çıkarsa tacın düşer! Başkasını seç veya tekrar bas.",
      "Mahkotamu akan jatuh! Pilih bata lain atau tekan lagi untuk melanjutkan.",
      "先拆會掉冠！換一塊，或再按確認。",
      "Корона упадёт ещё до броска! Смените блок или нажмите снова.",
      "La tua corona cadrà prima del tiro! Cambia blocco o premi di nuovo.",
    ],
    shaky: [
      '城会晃，王冠仍有支撑。',
      'Shaky, but your crown stays up.',
      '揺れても王冠は落ちません。',
      '흔들리지만 왕관은 버텨요.',
      'Instable mais la couronne tient.',
      'Wacklig, die Krone bleibt oben.',
      'Se tambalea, pero la corona aguanta.',
      'Balança, mas a coroa se mantém.',
      "Thành sẽ rung, nhưng vương miện vẫn có điểm tựa.",
      "Kale sallanır ama tacın altında destek kalır.",
      "Kastel akan goyah, tetapi mahkotanya masih tertopang.",
      "城會晃，王冠仍有支撐。",
      "Замок пошатнётся, но под короной останется опора.",
      "Il castello tremerà, ma la corona avrà ancora un sostegno.",
    ],
    safe: [
      '支撑稳当，可以发射。',
      'Supports look steady. Fire when ready.',
      '支えは安定。発射できます。',
      '지지대가 안정적이에요. 발사하세요.',
      'Appuis stables. Feu à volonté.',
      'Stützen stehen. Feuer frei.',
      'Apoyos estables. Puedes disparar.',
      'Apoios firmes. Pode lançar.',
      "Điểm tựa vững. Có thể bắn.",
      "Destek sağlam. Ateş edebilirsin.",
      "Tumpuan kokoh. Siap menembak.",
      "支撐穩當，可以發射。",
      "Опоры надёжны. Можно стрелять.",
      "Sostegni stabili. Puoi tirare.",
    ],
    loadHint: [
      '绿点能拆，黄点会晃，红叉会掉冠。',
      'Green is safe, amber wobbles, red drops the crown.',
      '緑は安全、黄は揺れ、赤は落下。',
      '초록은 안전, 노랑은 흔들림, 빨강은 추락이에요.',
      'Vert stable, jaune instable, rouge chute.',
      'Grün sicher, Gelb wacklig, Rot stürzt.',
      'Verde seguro, amarillo tiembla, rojo cae.',
      'Verde seguro, amarelo balança, vermelho cai.',
      "Xanh có thể rút, vàng làm rung thành, dấu × đỏ làm rơi vương miện.",
      "Yeşili çekebilirsin. Sarı sallar, kırmızı çarpı tacı düşürür.",
      "Hijau aman dicabut, kuning membuat goyah, silang merah menjatuhkan mahkota.",
      "綠點能拆，黃點會晃，紅叉會掉冠。",
      "Зелёная точка — можно снимать, жёлтая — замок зашатается. Красный крест — корона упадёт.",
      "Verde indica un blocco sicuro, giallo un cedimento. Con la croce rossa cade la corona.",
    ],
    own: [
      '自家王冠先落地，没能开炮。',
      'Your crown fell before you could shoot.',
      '自分の王冠が落ちて撃てませんでした。',
      '쏘기 전에 내 왕관이 떨어졌어요.',
      'Votre couronne est tombée avant le tir.',
      'Die eigene Krone fiel vor dem Schuss.',
      'Tu corona cayó antes de disparar.',
      'Sua coroa caiu antes do disparo.',
      "Vương miện của bạn rơi trước khi kịp bắn.",
      "Atıştan önce kendi tacın düştü.",
      "Mahkotamu jatuh sebelum sempat menembak.",
      "自家王冠先落地，沒能開炮。",
      "Ваша корона упала до выстрела.",
      "La tua corona è caduta prima del tiro.",
    ],
    dropped: [
      '王冠着地！支点倒下了。',
      'Crown down! The supports gave way.',
      '支えが崩れ王冠が落ちました！',
      '기둥이 무너져 왕관이 떨어졌어요!',
      'Appuis brisés, la couronne touche terre !',
      'Stützen weg, Krone am Boden!',
      '¡Cedió el apoyo y cayó la corona!',
      'O apoio cedeu e a coroa caiu!',
      "Trụ đổ, vương miện rơi rồi!",
      "Destek çöktü, taç düştü!",
      "Tiang runtuh, mahkota jatuh!",
      "王冠著地！支點倒下了。",
      "Опора рухнула, корона упала!",
      "Il sostegno ha ceduto e la corona è caduta!",
    ],
    out: [
      '这次用完了砖。撤销后换个支点试试。',
      'Out of shots. Undo and try another support.',
      '回数切れ。戻して別の柱を狙おう。',
      '기회를 다 썼어요. 되돌리고 다른 기둥을 노려요.',
      'Plus de tirs. Annulez et changez de pilier.',
      'Keine Schüsse. Zurück und andere Stütze wählen.',
      'Sin tiros. Deshaz y prueba otro apoyo.',
      'Sem tiros. Desfaça e tente outro apoio.',
      "Hết lượt bắn. Hoàn tác rồi thử ngắm trụ khác.",
      "Atışın kalmadı. Geri alıp başka bir desteği dene.",
      "Tembakan habis. Urungkan dan coba tiang lain.",
      "這次用完了磚。復原後換個支點試試。",
      "Броски закончились. Отмените ход и выберите другую опору.",
      "Tiri esauriti. Annulla e prova a colpire un altro sostegno.",
    ],
    miss: [
      '没打中。改瞄准点或抛射高度。',
      'Missed. Change aim or arc.',
      '外れ。狙いや高さを変えよう。',
      '빗나갔어요. 조준이나 높이를 바꿔요.',
      'Manqué. Changez la visée ou la hauteur.',
      'Daneben. Ziel oder Bogen ändern.',
      'Fallaste. Cambia la mira o el arco.',
      'Errou. Mude a mira ou o arco.',
      "Bắn trượt. Đổi điểm ngắm hoặc độ cao.",
      "Iskaladın. Nişanı veya atış yüksekliğini değiştir.",
      "Meleset. Ubah sasaran atau tinggi tembakan.",
      "沒打中。改瞄準點或拋射高度。",
      "Мимо. Измените прицел или высоту броска.",
      "Mancato. Cambia mira o altezza del tiro.",
    ],
    crash: [
      '砖碎了，再找一个支点。',
      'Brick broken. Find another support.',
      '壊れた！次の支点へ。',
      '깨졌어요. 다음 기둥을 찾아요.',
      'Brique cassée. Visez un autre appui.',
      'Stein gebrochen. Nächste Stütze suchen.',
      'Bloque roto. Busca otro apoyo.',
      'Bloco quebrado. Busque outro apoio.',
      "Gạch đã vỡ. Tìm trụ tiếp theo.",
      "Tuğla kırıldı. Başka bir destek bul.",
      "Bata pecah. Cari tiang berikutnya.",
      "磚碎了，再找一個支點。",
      "Блок разбит. Выберите следующую опору.",
      "Blocco rotto. Cerca un altro sostegno.",
    ],
    dent: [
      '裂开了。再打同一块能继续削弱它。',
      'Cracked. Hit it again to weaken it.',
      'ひびが入りました。もう一度当てよう。',
      '금이 갔어요. 한 번 더 맞혀요.',
      'Fissure ! Tirez encore dessus.',
      'Ein Riss! Noch einmal treffen.',
      'Se agrietó. Dale otra vez.',
      'Rachou. Acerte de novo.',
      "Gạch đã nứt. Bắn tiếp vào đó để làm yếu thêm.",
      "Tuğla çatladı. Zayıflatmak için yine oraya at.",
      "Bata retak. Tembak lagi di situ untuk melemahkannya.",
      "裂開了。再打同一塊能繼續削弱它。",
      "Появилась трещина. Ещё один удар ослабит этот блок.",
      "Una crepa! Colpisci di nuovo lo stesso blocco per indebolirlo.",
    ],
    thinking: [
      '对手正在挑砖…',
      'Opponent aiming…',
      '相手が狙っています…',
      '상대가 조준 중…',
      'Adversaire en joue…',
      'Gegner zielt…',
      'Rival apuntando…',
      'Rival mirando…',
      "Đối thủ đang chọn gạch…",
      "Rakip tuğla seçiyor…",
      "Lawan sedang memilih bata…",
      "對手正在挑磚…",
      "Соперник выбирает блок…",
      "L’avversario sceglie il blocco…",
    ],
    drawn: ['平局', 'Draw', '引き分け', '무승부', 'Égalité', 'Remis', 'Empate', 'Empate', "Hòa", "Berabere", "Seri", "平局", "Ничья", "Pareggio"],
    redWon: [
      '红方胜',
      'Red wins',
      '赤の勝ち',
      '빨강 승리',
      'Victoire rouge',
      'Rot gewinnt',
      'Gana rojo',
      'Vermelho vence',
      "Đỏ thắng",
      "Kırmızı kazandı",
      "Merah menang",
      "紅方勝",
      "Победа красных",
      "Vince il rosso",
    ],
    blueWon: [
      '蓝方胜',
      'Blue wins',
      '青の勝ち',
      '파랑 승리',
      'Victoire bleue',
      'Blau gewinnt',
      'Gana azul',
      'Azul vence',
      "Xanh thắng",
      "Mavi kazandı",
      "Biru menang",
      "藍方勝",
      "Победа синих",
      "Vince il blu",
    ],
    reclaim: [
      '城下有整砖，点它就能还击。',
      'Pick up an intact brick below your castle.',
      '城の下の無傷の弾を拾えます。',
      '성 아래 온전한 벽돌을 집어 반격해요.',
      'Prenez une brique entière sous le château.',
      'Ganzen Stein unter der Burg aufnehmen.',
      'Recoge un bloque entero bajo tu castillo.',
      'Pegue um bloco inteiro sob o castelo.',
      "Có gạch nguyên dưới thành. Chạm để bắn trả.",
      "Kalenin altında sağlam tuğla var. Dokunup karşılık ver.",
      "Ada bata utuh di bawah kastel. Ketuk untuk membalas.",
      "城下有整磚，點它就能還擊。",
      "Под замком есть целый блок. Нажмите на него для ответного броска.",
      "Hai un blocco intatto sotto il castello. Toccalo per rispondere al fuoco.",
    ],
    redTurn: [
      '红方回合',
      'Red turn',
      '赤の番',
      '빨강 차례',
      'Tour rouge',
      'Rot am Zug',
      'Turno rojo',
      'Vez vermelha',
      "Lượt đỏ",
      "Sıra kırmızıda",
      "Giliran merah",
      "紅方回合",
      "Ход красных",
      "Tocca al rosso",
    ],
    blueTurn: [
      '蓝方回合',
      'Blue turn',
      '青の番',
      '파랑 차례',
      'Tour bleu',
      'Blau am Zug',
      'Turno azul',
      'Vez azul',
      "Lượt xanh",
      "Sıra mavide",
      "Giliran biru",
      "藍方回合",
      "Ход синих",
      "Tocca al blu",
    ],
    tutorial: [
      '点箭头下的木砖，照虚线发射，打掉蓝方支柱。',
      'Pick the wood under the arrow. Fire along the dotted arc at the blue pillar.',
      '矢印下の木を選び、点線に沿って青の柱を撃とう。',
      '화살표 아래 나무를 고르고 점선을 따라 파란 기둥에 쏴요.',
      'Choisissez le bois sous la flèche et tirez sur le pilier bleu.',
      'Holz unter dem Pfeil wählen und auf die blaue Stütze feuern.',
      'Elige la madera bajo la flecha y dispara al pilar azul.',
      'Escolha a madeira sob a seta e atire no pilar azul.',
      "Chọn gạch gỗ dưới mũi tên. Bắn theo nét đứt để hạ trụ xanh.",
      "Okun altındaki ahşap tuğlayı seç. Kesik çizgi boyunca atıp mavi desteği düşür.",
      "Ketuk bata kayu di bawah panah. Ikuti garis untuk merobohkan tiang biru.",
      "點箭頭下的木磚，照虛線發射，打掉藍方支柱。",
      "Выберите деревянный блок под стрелкой. Бросьте его по пунктиру, чтобы выбить синюю опору.",
      "Scegli il blocco di legno sotto la freccia e segui il tratteggio per abbattere il sostegno blu.",
    ],
    scope: ['放大', 'Zoom', '拡大', '확대', 'Loupe', 'Lupe', 'Lupa', 'Lupa', "Phóng to", "Büyüt", "Perbesar", "放大", "Лупа", "Zoom"],
    ownTower: [
      '自家城',
      'My castle',
      '自分の城',
      '내 성',
      'Mon château',
      'Meine Burg',
      'Mi castillo',
      'Meu castelo',
      "Thành mình",
      "Kendi kalen",
      "Kastelmu",
      "自家城",
      "Свой замок",
      "Il tuo castello",
    ],
    targetTower: ['对方城', 'Rival castle', '相手の城', '상대 성', 'Adversaire', 'Gegner', 'Rival', 'Rival', "Thành đối thủ", "Rakip kale", "Kastel lawan", "對方城", "Замок соперника", "Castello avversario"],
    readyAim: [
      '红色十字是瞄准点，绿框是首撞砖。',
      'Red cross marks aim. Green outlines first impact.',
      '赤は照準、緑は最初に当たるブロック。',
      '빨간 십자는 조준점, 녹색은 첫 충돌이에요.',
      'La croix rouge vise. Le cadre vert marque le premier choc.',
      'Rot zeigt das Ziel, Grün den ersten Treffer.',
      'Rojo apunta. Verde marca el primer impacto.',
      'Vermelho mira. Verde indica o primeiro impacto.',
      "Dấu chữ thập đỏ là điểm ngắm. Khung xanh đánh dấu viên bị trúng trước.",
      "Kırmızı artı nişan noktasıdır. Yeşil çerçeve ilk çarpacağın tuğlayı gösterir.",
      "Bidik dengan tanda silang merah. Bingkai hijau menandai bata pertama yang terkena.",
      "紅色十字是瞄準點，綠框是首撞磚。",
      "Красный крест — точка прицела. В зелёной рамке блок, в который вы попадёте первым.",
      "Il mirino rosso è il punto di mira. La cornice verde segna il primo blocco colpito.",
    ],
    forgeAI: [
      '修城对机',
      'Repair vs CPU',
      '補修対AI',
      '수리 대 AI',
      'Réparer · IA',
      'Reparatur · KI',
      'Reparar · IA',
      'Reparo · IA',
      "Sửa thành đấu máy",
      "Onarım ve bot",
      "Perbaikan vs bot",
      "修城對機",
      "Ремонт с ИИ",
      "Ripara contro il PC",
    ],
    forgePair: [
      '双人修城',
      'Repair duel',
      '補修対戦',
      '수리 대전',
      'Duel de réparation',
      'Reparaturduell',
      'Duelo de reparación',
      'Duelo de reparo',
      "Hai người sửa thành",
      "İki kişilik onarım",
      "Perbaikan berdua",
      "雙人修城",
      "Ремонт вдвоём",
      "Ripara in due",
    ],
    forgeRules: [
      '修城对战中，先点城下捡来的砖，再点自家带加号的受损位置，按修补可消耗本回合补墙。也可以瞄准敌城反击。12 座城的风向与支撑各异。',
      'In a repair duel, select a recovered block. Tap a plus on your castle and press Repair to spend the turn rebuilding, or aim across to return fire. Try twelve keeps with changing winds.',
      '補修対戦では拾った弾を選び、自城の＋と補修を押すと一手で直せます。敵に撃ち返すこともできます。風と構造が異なる12の城。',
      '수리 대전에서는 주운 블록을 고르고 내 성의 +를 누른 뒤 수리하면 한 턴을 써서 복구해요. 적에게 되쏠 수도 있어요. 바람과 구조가 다른 12개 성에 도전해요.',
      'Choisissez une brique récupérée. Dans un duel de réparation, touchez un + puis Réparer pour restaurer un mur en un tour, ou ripostez. Douze tours et vents variables.',
      'Wähle im Reparaturduell einen aufgefangenen Stein. Tippe auf ein Plus und auf Reparieren, um den Zug zum Ausbessern zu nutzen, oder schieß zurück. Zwölf Burgen mit wechselndem Wind.',
      'En un duelo de reparación, elige un bloque recogido. Toca un + propio y Reparar para gastar el turno en arreglarlo o apunta al rival. Doce castillos con vientos variables.',
      'No duelo de reparo, escolha um bloco recolhido. Toque em um + e em Reparar para usar o turno reconstruindo ou atire de volta. Doze castelos com ventos variados.',
      "Trong trận sửa thành, chạm viên nhặt dưới thành rồi chạm dấu cộng trên tường hỏng. Nhấn Sửa để dành lượt này vá thành, hoặc ngắm đối thủ để phản công. Mỗi thành trong 12 thành có gió và trụ đỡ riêng.",
      "Onarım maçında kalenin altındaki tuğlayı seç, sonra kendi duvarındaki artıya dokun. Bu turu onarıma ayırmak için Onar’a bas veya karşı kaleye nişan al. 12 kalenin de rüzgârı ve destekleri farklı.",
      "Dalam duel perbaikan, ketuk bata di bawah kastel lalu tanda tambah di dinding yang rusak. Tekan Perbaiki untuk memakai giliran ini, atau bidik lawan dan serang balik. Setiap dari 12 kastel punya angin dan tumpuan berbeda.",
      "修城對戰中，先點城下撿來的磚，再點自家帶加號的受損位置，按修補可消耗本回合補牆。也可以瞄準敵城反擊。12 座城的風向與支撐各異。",
      "В режиме ремонта выберите блок под замком и нажмите на плюс на своей стене. Кнопка «Чинить» потратит ход на ремонт. Можно и выстрелить по сопернику. На каждой из 12 арен свои ветер и опоры.",
      "Nei duelli con riparazioni tocca un blocco recuperato e poi un segno più sul muro danneggiato. Premi Ripara per usare il turno o mira all’altro castello per contrattaccare. Vento e sostegni cambiano in ciascuna delle 12 arene.",
    ],
    mend: ['修补', 'Repair', '補修', '수리', 'Réparer', 'Reparieren', 'Reparar', 'Reparar', "Sửa", "Onar", "Perbaiki", "修補", "Чинить", "Ripara"],
    mended: [
      '这块砖补进了墙里。',
      'Block fitted back into the wall.',
      '壁を補修できた。',
      '벽을 수리했어요.',
      'Le mur est réparé.',
      'Mauer ausgebessert.',
      'Muro reparado.',
      'Muro reparado.',
      "Đã vá tường bằng viên gạch này.",
      "Tuğla duvara yerleştirildi.",
      "Bata terpasang di dinding.",
      "這塊磚補進了牆裡。",
      "Блок вставлен в стену.",
      "Blocco reinserito nel muro.",
    ],
    mendTip: [
      '点自家加号补墙，或瞄准对面反击。',
      'Tap a plus to repair or aim across to fire back.',
      '＋で補修か、相手を狙って反撃。',
      '+를 눌러 수리하거나 적을 겨냥해요.',
      'Touchez un + pour réparer ou visez en face.',
      'Mit + reparieren oder zurückschießen.',
      'Pulsa + para reparar o apunta al rival.',
      'Toque em + para reparar ou mire no rival.',
      "Chạm dấu cộng để vá thành hoặc ngắm đối thủ để bắn trả.",
      "Duvarındaki artıya dokunup onar veya karşı kaleyi hedefle.",
      "Ketuk tanda tambah untuk memperbaiki atau bidik lawan untuk membalas.",
      "點自家加號補牆，或瞄準對面反擊。",
      "Нажмите на плюс для ремонта или прицельтесь в чужой замок.",
      "Tocca un segno più per riparare o mira al nemico per contrattaccare.",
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
      if ((page?.h?.length || page?.r?.length) && !book.stars[k] && !(page.s.winner >= 0)) {
        b.classList.add('draft');
        b.title = t('draft');
      }
      if (m !== 2 && m !== 4) b.append(element('small', stars(book.stars[k] || 0)));
      grid.append(b);
    }
    return grid;
  }
  function menu() {
    workshop.sync();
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
    const floorY = 424,
      rise = 46,
      cx = [114, 506],
      dir = [1, -1];
    const material = {
      w: { hp: 1, mass: 1, power: 1, speed: 412 },
      s: { hp: 3, mass: 2.2, power: 3, speed: 332 },
      g: { hp: 1, mass: 0.8, power: 2, speed: 482 },
      r: { hp: 8, mass: 1.7, power: 3, speed: 340 },
    };
    // Lintels span open bays. The repair arena has a symmetric blueprint
    // for both players so rebuilding any slot retains its contact geometry.
    const keeps = [
      ['sss', 'wgw', 'S'],
      ['s s', 'S', 'gwg'],
      ['www', 'S', 's s', 'W'],
      ['sgs', 'G', 'sws', 'gwg'],
      ['sws', 'sss', 'W', 'ggs'],
      ['gsg', 'W', 's s', 'S', 'www'],
      ['sss', 's s', 'W', 'wgw'],
      ['w w', 'G', 'sgs', 'S'],
      ['gwg', 'sgs', 'S', 'w w'],
      ['s s', 'S', 'gsg', 'W', 's s'],
      ['sss', 'W', 'ggg', 'sss', 'G'],
      ['wgw', 'S', 'sws', 'S', 'gwg'],
    ];
    function blueprint(s, p = s.turn) {
      return towers(s.i, p, true);
    }
    function repairSites(s, id) {
      if (s.mode < 3 || s.winner !== -1 || id >= 0 || !source(s, id)) return [];
      const p = s.turn,
        own = s.castles[p],
        power = material[source(s, id).m].power;
      const sites = [];
      for (let slot of blueprint(s)) {
        const old = own.find(b => b.id === slot.id);
        if (old?.hp === slot.hp) continue;
        const hp = min(slot.hp, (old?.hp || 0) + power);
        const piece = { ...slot, hp };
        const result = balance([...own.filter(b => b.id !== slot.id), piece]);
        if (!result.fallen.length && !result.lost)
          sites.push({ piece, gain: hp - (old?.hp || 0), result, added: !old });
      }
      return sites;
    }
    function patchAt(s, id, aim) {
      if (!aim || s.mode < 3 || !(id < 0) || (aim[0] - 310) * dir[s.turn] > 0) return null;
      return repairSites(s, id).find(
        ({ piece: b }) => abs(aim[0] - b.x) <= b.w / 2 + 2 && abs(aim[1] - b.y) < b.h / 2 + 1,
      );
    }
    function replyValue(s) {
      if (s.winner !== -1) return 0;
      const list = enumerate(s);
      if (!list.length) return -100;
      return list[0].value;
    }
    function counterplay(s, list) {
      const choices = list.slice(0, 7);
      const mood = s.i % 3;
      for (let j = 0; j < s.bins[s.turn].length; j++) {
        const id = -1 - j;
        for (let r of repairSites(s, id)) {
          const b = r.piece,
            v = attempt(s, id, [b.x, b.y]);
          const weight = b.cap ? 4.3 : b.z === 0 ? 3.5 : 1.5;
          choices.push({ v, value: weight * r.gain + (r.added ? 3 : 0) + (mood === 1 ? 4 : 0) });
        }
      }
      let best = null,
        top = -Infinity;
      for (let { v, value } of choices) {
        if (v.next.winner === s.turn) return v;
        const risk = replyValue(v.next);
        const reserve = v.next.bins[s.turn].length * 1.3;
        const gain = value + reserve - risk * [0.7, 1, 0.85][mood] - (v.intact && mood === 2 ? 5 : 0);
        if (gain > top) {
          best = v;
          top = gain;
        }
      }
      return best;
    }

    function towers(level, side, forge = false) {
      // Columns are listed from the rear to the exposed face. A capital letter
      // denotes a lintel carrying the course above, independent of the roof.
      const fronts = [
        ['s w'],
        ['w w'],
        ['s s', 'w w'],
        ['wgs'],
        ['gwg', 'wsw'],
        ['sss', 'www'],
        ['wsw', 'gsw'],
        ['s w', 's w', 'w w'],
        ['wsw', 'S', 'w w'],
        ['w s', 'W', 'swg'],
        ['gss', 'ssg', 'www'],
        ['sss', 'S', 'sss'],
        ['s s', 'S', 'wgs'],
        ['w s', 'W', 'sss', 'gsg'],
        ['ssg', 'www', 'sss', 'ggw'],
        ['s s', 'S', 's s', 's s'],
        ['sws', 'S', 'sss', 'wwg'],
        ['sss', 'sss', 'wgg', 'sss'],
        ['sss', 'S', 'sss', 'sss'],
        ['s s', 'S', 'ssw', 'G'],
        ['wsg', 'wsw', 'sss', 'sws'],
        ['s s', 's s', 'S', 'sss'],
        ['sss', 'ssw', 'sss', 'sss'],
        ['sss', 'sss', 'S', 'sss', 'sss'],
      ];
      const homes = [
        ['wss', 'wsw'],
        ['sws', 'ssw'],
        ['ssw', 'sss', 'wgw'],
        ['sws', 'S', 'wgs'],
        ['sss', 'gww', 'swg'],
        ['sss', 'S', 'sws', 'ggw'],
      ];
      const rows = forge
        ? keeps[level]
        : side
          ? fronts[level]
          : homes[level === 18 ? 5 : level % homes.length];
      const bricks = [];
      function add(k, m, x, z, w, cap = false) {
        bricks.push({
          id: k,
          m,
          x: cx[side] + dir[side] * x,
          z,
          y: floorY - (z + 0.5) * rise,
          w,
          h: rise,
          hp:
            material[m].hp +
            (w > 100 && !cap ? (level >= 18 ? 6 : 3) : 0) +
            (side && level >= 12 && m === 's' && w < 100 ? 1 : 0),
          cap,
        });
      }
      for (let z = 0; z < rows.length; z++) {
        const row = rows[z];
        if (row.length === 1) add(z * 3, row.toLowerCase(), 0, z, 166);
        else for (let k = 0; k < 3; k++) if (row[k] !== ' ') add(z * 3 + k, row[k], (k - 1) * 56, z, 54);
      }
      add(40, 'r', 0, rows.length, 166, true);
      add(41, 'w', -56, rows.length + 1, 51);
      if (level % 3 === 2) add(42, 'g', 56, rows.length + 1, 51);
      if (forge)
        for (let piece of bricks) {
          if (piece.cap) piece.hp = 10;
          else if (piece.z === 0) piece.hp += piece.m === 's' ? 2 : 3;
          else if (piece.w > 100) piece.hp += 1;
          if (!piece.cap && piece.hp <= 3 && balance(bricks.filter(b => b !== piece)).lost) piece.hp = 4;
        }
      return bricks;
    }
    // Vertical load transfer by contact intervals. A rigid row can straddle a gap
    // when its centre of mass remains between two supports. Recompute reactions
    // after every falling course, so removing a counterweight may tip its neighbour.
    function balance(pile) {
      let pieces = pile.slice(),
        fallen = [],
        shaky = false,
        loads = {};
      for (let pass = 0; pass <= pile.length; pass++) {
        let loose = new Set(),
          weights = {},
          warn = false;
        for (let b of pieces) {
          const wt = (material[b.m].mass * b.w) / 54 + (b.cap ? 1.8 : 0);
          weights[b.id] = { m: wt, q: wt * b.x };
        }
        for (let b of pieces.slice().sort((a, b) => b.z - a.z)) {
          if (b.z === 0) continue;
          const w = weights[b.id],
            x = w.q / w.m;
          let contacts = pieces
            .filter(k => k.z === b.z - 1)
            .map(k => ({ k, l: max(b.x - b.w / 2, k.x - k.w / 2), r: min(b.x + b.w / 2, k.x + k.w / 2) }))
            .filter(k => k.r - k.l >= 5)
            .sort((a, b) => a.l - b.l);
          if (!contacts.length || x < contacts[0].l - 1e-6 || x > contacts.at(-1).r + 1e-6) {
            loose.add(b.id);
            continue;
          }
          if (
            b.w > 100 &&
            ((contacts.length === 1 && contacts[0].k.w < 100) ||
              min(x - contacts[0].l, contacts.at(-1).r - x) < 14)
          )
            warn = true;
          const left = contacts[0],
            right = contacts.at(-1),
            a = min(x, (left.l + left.r) / 2),
            d = max(x, (right.l + right.r) / 2);
          function send(k, amount, place) {
            weights[k.id].m += amount;
            weights[k.id].q += amount * place;
          }
          if (contacts.length === 1 || d - a < 0.001) send(left.k, w.m, x);
          else {
            const part = (w.m * (d - x)) / (d - a);
            send(left.k, part, a);
            send(right.k, w.m - part, d);
          }
        }
        if (!loose.size) {
          shaky = warn;
          loads = weights;
          break;
        }
        fallen.push(...pieces.filter(b => loose.has(b.id)));
        pieces = pieces.filter(b => !loose.has(b.id));
      }
      const lost = !pieces.some(b => b.cap);
      return { pieces, fallen, lost, shaky: !lost && shaky, loads };
    }
    const allowance = i => (i < 3 ? 1 : i < 8 ? 2 : 3);
    function initial(i = 0, mode = 0) {
      let castles = [towers(i, 0), towers(i, 1)];
      if (mode >= 3) castles = [towers(i, 0, true), towers(i, 1, true)];
      else if (mode) castles[1] = castles[0].map(b => ({ ...b, x: 620 - b.x }));
      return {
        i,
        mode,
        castles,
        bins: [[], []],
        turn: 0,
        shots: [],
        pick: null,
        aim: null,
        high: false,
        winner: -1,
      };
    }
    function wind(s) {
      if (s.mode >= 3) return [-52, 58, 0, 74, -72, 28][(s.i + Math.floor(s.shots.length / 2)) % 6];
      if (s.i < 4) return 0;
      const k = [-44, 0, 48, -68, 36, -32, 74, -54];
      return k[(s.i + Math.floor(s.shots.length / (s.mode ? 2 : 1))) % k.length];
    }
    function source(s, id) {
      const p = s.turn;
      return id < 0 ? s.bins[p][-1 - id] : s.castles[p].find(b => b.id === id);
    }
    function extract(s, id) {
      const b = source(s, id);
      if (!b) return null;
      const after = balance(s.castles[s.turn].filter(k => id < 0 || k !== b));
      return { ...after, b, danger: after.lost ? 2 : after.fallen.length || after.shaky ? 1 : 0 };
    }
    function launcher(p, high = false) {
      return [221 + p * 178, high ? 249 : 402];
    }
    function target(s, x, y) {
      return [clamp(x, s.turn ? 13 : 331, s.turn ? 289 : 607), clamp(y, 104, floorY - 5)];
    }
    function canSplit(s, id) {
      return s.mode > 0 && id < 0 && source(s, id)?.m === 's';
    }
    function flight(s, brick, aim, high) {
      if (high === 'split') {
        // The two fragments hit the same undisturbed wall before either support can fall.
        const low = flight(s, brick, [aim[0], aim[1] + rise / 2], false);
        const upper = flight(s, brick, [aim[0], aim[1] - rise / 2], true);
        return { ...low, upper, goal: target(s, ...aim), end: max(low.end, upper.end) };
      }
      const p = s.turn,
        [x, y] = launcher(p, high),
        [u, v] = target(s, ...aim);
      const g = 712,
        a = wind(s),
        duration = clamp((abs(u - x) / material[brick.m].speed) * (high ? 1.39 : 0.81), 0.39, 1.68);
      let vx = (u - x) / duration - (a * duration) / 2,
        vy = (v - y) / duration - (g * duration) / 2;
      // The sling has finite tension. Very high shots fall short when overloaded.
      const factor = min(1, 620 / Math.hypot(vx, vy));
      vx *= factor;
      vy = max(-558, vy * factor);
      const at = t => [x + vx * t + (a * t * t) / 2, y + vy * t + (g * t * t) / 2];
      let hit = null,
        end = 0,
        points = [];
      for (let k = 0; k <= 222; k++) {
        end = k / 120;
        const [X, Y] = at(end);
        points.push([X, Y]);
        hit =
          s.castles[1 - p].find(b => {
            const dx = max(0, abs(X - b.x) - b.w / 2 + 2),
              dy = max(0, abs(Y - b.y) - b.h / 2 + 2);
            return dx * dx + dy * dy <= 10 * 10;
          }) || null;
        if (hit || Y >= floorY - 9 || X < 0 || X > 620) break;
      }
      return { vx, vy, a, end, hit, points, goal: [u, v] };
    }
    function attempt(s, id, aim, high = false) {
      const p = s.turn,
        o = 1 - p,
        pull = extract(s, id);
      if (!pull || s.winner >= 0) return null;
      if (high === 'split' && (!canSplit(s, id) || (aim[0] - 310) * dir[p] <= 0)) return null;
      const next = {
        ...s,
        castles: s.castles.slice(),
        bins: s.bins.map(v => v.slice()),
        shots: [...s.shots, [id, ...aim, high]],
        pick: null,
        high: false,
        aim: null,
      };
      next.castles[p] = pull.pieces;
      if (id < 0) next.bins[p].splice(-1 - id, 1);
      if (pull.lost) {
        next.winner = o;
        return { next, pull, reason: 'own' };
      }
      if (s.mode >= 3 && id < 0 && (aim[0] - 310) * dir[p] <= 0) {
        const repair = patchAt(s, id, aim);
        if (!repair) return null;
        next.castles[p] = repair.result.pieces;
        next.turn = o;
        if (next.shots.length >= 24) next.winner = 2;
        return { next, pull, repair, reason: 'mended' };
      }
      const arc = flight(s, pull.b, aim, high),
        b = arc.hit,
        power = material[pull.b.m].power;
      const impacts = [];
      if (b) impacts.push({ block: b, damage: arc.upper ? power - 1 : power });
      if (arc.upper?.hit) impacts.push({ block: arc.upper.hit, damage: 1 });
      let left = s.castles[o];
      for (const { block, damage } of impacts) {
        left = left.map(piece => piece.id === block.id ? { ...piece, hp: piece.hp - damage } : piece);
      }
      const broken = left.filter(piece => piece.hp <= 0).map(piece => piece.id);
      left = left.filter(piece => piece.hp > 0);
      const shake = balance(left);
      next.castles[o] = shake.pieces;
      const X = arc.points.at(-1)[0];
      const intact =
        !arc.upper &&
        pull.b.m !== 'g' &&
        (pull.b.m !== 'w' || !b || b.m === 'w' || b.m === 'g') &&
        X >= 0 &&
        X <= 620 &&
        (X - 310) * dir[p] > 0;
      if (intact && s.mode) {
        next.bins[o].push({ m: pull.b.m, hp: pull.b.hp });
        if (next.bins[o].length > 3) next.bins[o].shift();
      }
      const gone = broken.length > 0;
      let reason = !impacts.length ? 'miss' : gone ? 'crash' : 'dent';
      if (shake.lost) {
        next.winner = p;
        reason = 'dropped';
      } else if (!s.mode && next.shots.length >= allowance(s.i)) {
        next.winner = 1;
        reason = 'out';
      } else if (s.mode) {
        next.turn = o;
        if (next.shots.length >= 24) {
          next.winner = 2;
          reason = 'drawn';
        }
      }
      return { next, pull, arc, shake, impacts, broken, intact, gone, reason };
    }
    function options(s) {
      const list = [...s.bins[s.turn].map((b, i) => -i - 1), ...s.castles[s.turn].map(b => b.id)];
      const best = new Map();
      for (let id of list) {
        const r = extract(s, id);
        if (!r || r.lost) continue;
        const cost = id < 0 ? -3 : r.fallen.length + r.danger;
        if (!best.has(r.b.m) || best.get(r.b.m).cost > cost) best.set(r.b.m, { id, cost });
      }
      return [...best.values()];
    }
    function enumerate(s) {
      const enemy = s.castles[1 - s.turn],
        moves = [];
      for (const { id, cost } of options(s)) {
        const seen = new Set();
        for (const b of enemy)
          for (const high of canSplit(s, id) ? [false, true, 'split'] : [false, true])
            for (let edge of [0, 1]) {
              const v = attempt(s, id, [round(b.x - dir[s.turn] * b.w * 0.33 * edge), b.y + 8 * edge], high);
              if (!v?.impacts?.length) continue;
              const key = v.impacts.map(a => a.block.id + ':' + a.damage).join('/');
              if (seen.has(key)) continue;
              seen.add(key);
              const h = v.impacts[0].block;
              const damage = v.impacts[1]?.block === h ? min(h.hp, 3) :
                v.impacts.reduce((n, a) => n + min(a.block.hp, a.damage), 0);
              const value = v.shake.lost
                ? 200
                : damage * 3 +
                  (v.gone ? 4 : 0) +
                  v.shake.fallen.length * 8 +
                  (v.shake.shaky ? 4 : 0) +
                  (h.cap ? 6 : 0) -
                  cost * 2 -
                  (v.intact && s.mode ? 3 : 0);
              moves.push({ v, value });
            }
      }
      return moves.sort((a, b) => b.value - a.value);
    }
    function ai(s) {
      const list = enumerate(s);
      if (s.mode >= 3) {
        const move = counterplay(s, list);
        if (move) return move;
      }
      if (!list.length) {
        const id = s.castles[s.turn][0].id;
        return attempt(s, id, [cx[1 - s.turn], floorY - 24]);
      }
      const difficulty = Math.floor(s.i / 8);
      const pick =
        difficulty === 2
          ? 0
          : difficulty === 1
            ? s.shots.length % 4 === 3
              ? 1
              : 0
            : (s.shots.length + s.i) % 4;
      return list[min(list.length - 1, pick)].v;
    }
    function replay(i, m, shots) {
      if (!Array.isArray(shots) || shots.length > 24) return null;
      let state = initial(i, m);
      for (let a of shots) {
        if (
          !Array.isArray(a) ||
          a.length !== 4 ||
          !Number.isInteger(a[0]) ||
          !Number.isFinite(a[1]) ||
          !Number.isFinite(a[2]) ||
          (typeof a[3] !== 'boolean' && a[3] !== 'split')
        )
          return null;
        const action = attempt(state, a[0], [a[1], a[2]], a[3]);
        if (!action) return null;
        state = action.next;
      }
      return state;
    }
    return {
      repairSites,
      patchAt,
      keeps,
      cx,
      dir,
      floorY,
      material,
      initial,
      allowance,
      wind,
      source,
      extract,
      balance,
      launcher,
      target,
      canSplit,
      flight,
      attempt,
      options,
      enumerate,
      ai,
      replay,
    };
  })();
  const shotGoal = [1, 1, 1, 2, 2, 2, 2, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 3, 2, 2, 2, 3, 3];
  const app = (() => {
    const teams = ['#b6563d', '#487786'];
    const versusBot = m => m === 1 || m === 3;
    const localPair = m => m === 2 || m === 4;
    function arenas(m) {
      const show = () => {
        panel(t(modes[m]), show);
        sheet.append(element('p', t('forgeRules')), grid(m, 12));
      };
      show();
    }
    function mending(s) {
      return M.patchAt(s, s.pick, s.aim);
    }
    function paintMend(s, an) {
      if (an?.act.repair) {
        const b = an.act.repair.piece,
          r = ease(an.t / 510);
        const x = ammoX(s.turn, -an.id - 1);
        at(
          x + (b.x - x) * r,
          493 + (b.y - 493) * r - sin(r * pi) * 62,
          () => brick({ ...b, w: 42 + (b.w - 42) * r, h: 37 + (b.h - 37) * r }, false, true),
          0.8 * (1 - r),
        );
        if (r > 0.85)
          for (let j = 0; j < 4; j++) shine(b.x + 34 * cos((j * pi) / 2), b.y + 30 * sin((j * pi) / 2), 0.85);
      } else if (!an && s.pick < 0) {
        const selected = mending(s);
        for (let { piece: b, gain } of M.repairSites(s, s.pick)) {
          const on = selected?.piece.id === b.id;
          box(
            b.x - b.w / 2 + 2,
            b.y - b.h / 2 + 2,
            b.w - 4,
            b.h - 4,
            6,
            on ? '#7fb888e0' : '#bad5ac8c',
            green,
            on ? 4 : 2,
          );
          badge(b.x, b.y, '+' + gain, on ? green : '#736039');
        }
      }
    }
    // The magnifier draws the same tower and evaluates the same first impact.
    // Its crosshair can be steered by touch or shifted in two-unit increments.
    function magnify(side = S.pick === null ? S.turn : 1 - S.turn) {
      if (busy() || S.winner !== -1) return;
      panel(t('scope'), () => magnify(side));
      const own = side === S.turn;
      const art = element('canvas'),
        g = art.getContext('2d');
      art.className = 'zoom';
      art.width = 702;
      art.height = 1080;
      art.setAttribute('aria-label', t(own ? 'ownTower' : 'targetTower'));
      const left = M.cx[side] - 117,
        top = 82;
      const caption = element('p', '', 'caption');
      function render() {
        const prev = C;
        C = g;
        try {
          g.setTransform(3, 0, 0, 3, -3 * left, -3 * top);
          g.lineJoin = 'round';
          g.lineCap = 'round';
          g.clearRect(left, top, 234, 360);
          const tower = S.castles[side],
            topBrick = tower.find(b => b.cap);
          for (let b of tower) {
            at(b.x, b.y, () => brick(b, own && S.pick === b.id));
            if (own) {
              const v = M.extract(S, b.id);
              if (v.danger === 1) badge(b.x - b.w / 2 + 8, b.y - 13, '!', '#9d6d30');
              else mark(b.x - b.w / 2 + 7, b.y - 13, !v.lost, 10);
            }
          }
          if (topBrick) crown(M.cx[side], topBrick.y - 34, side);
          let msg = own ? 'pickBrick' : 'aim';
          if (S.pick !== null) {
            let p = M.extract(S, S.pick);
            if (p.lost) msg = 'risk';
            else if (own) msg = p.danger ? 'shaky' : 'safe';
            else if (S.aim && !mending(S)) {
              const arc = M.flight(S, p.b, S.aim, S.high);
              const [x, y] = arc.goal;
              const h = arc.hit;
              if (h) box(h.x - h.w / 2 + 2, h.y - h.h / 2 + 2, h.w - 4, h.h - 4, 5, '#94c57a62', green, 3);
              line(chain(arc.points), '#ffffeb', 6);
              line(chain(arc.points), h ? green : red, 3, [5, 5]);
              mark(...arc.points.at(-1), !!h, 10);
              if (arc.upper) {
                line(chain(arc.upper.points), '#ffffeb', 6);
                line(chain(arc.upper.points), arc.upper.hit ? blue : red, 3, [6, 4]);
                mark(...arc.upper.points.at(-1), !!arc.upper.hit, 10);
              }
              circle(x, y, 14, null, red, 2);
              line('M' + (x - 20) + ' ' + y + 'h40m-20 -20v40', red, 1.8);
              msg = arc.upper ? 'splitTip' : h ? 'readyAim' : 'miss';
            }
          }
          caption.textContent = t(msg);
        } finally {
          C = prev;
        }
      }
      function spot(e) {
        const rect = art.getBoundingClientRect();
        const x = left + ((e.clientX - rect.left) * 234) / rect.width,
          y = top + ((e.clientY - rect.top) * 360) / rect.height;
        U.confirm = false;
        if (own) {
          const id = select(x, y);
          if (id !== null) {
            S.pick = id;
            if (S.high === 'split' && !M.canSplit(S, id)) S.high = false;
            S.aim = null;
          }
        } else aim(x, y);
        render();
        commit();
      }
      let pointer = null;
      art.onpointerdown = e => {
        if (e.button || pointer !== null) return;
        pointer = e.pointerId;
        art.setPointerCapture(pointer);
        spot(e);
      };
      art.onpointermove = e => {
        if (pointer === e.pointerId) spot(e);
      };
      art.onlostpointercapture = art.onpointercancel = () => {
        pointer = null;
      };
      art.onpointerup = e => {
        if (pointer === e.pointerId) {
          spot(e);
          pointer = null;
        }
      };
      const targets = row(
        button(t('ownTower'), () => magnify(S.turn), own ? 'on' : ''),
        button(
          t('targetTower'),
          () => {
            if (S.pick !== null) magnify(1 - S.turn);
            else caption.textContent = t('pickBrick');
          },
          !own ? 'on' : '',
        ),
      );
      sheet.append(targets, art, caption);
      if (!own) {
        const arrows = ['←', '↑', '↓', '→'].map((v, i) =>
          button(v, () => {
            const [x, y] = S.aim && !mending(S) ? S.aim : [M.cx[side], 332];
            aim(x + [-2, 0, 0, 2][i], y + [0, -2, 2, 0][i]);
            render();
            commit();
          }),
        );
        sheet.append(row(...arrows));
      }
      sheet.append(
        row(
          button(t(S.high ? 'low' : 'high'), () => {
            S.high = !S.high;
            commit();
            magnify(side);
          }),
          button(t('done'), close, 'prime'),
        ),
      );
      render();
    }

    const modes = ['practice', 'ai', 'hotseat', 'forgeAI', 'forgePair'];
    const film = () => U.film != null;
    const state = () => (film() ? U.scene : S);
    const busy = () => !!(U.flight || U.bot || film());
    function valid(s, i, m) {
      if ((m >= 3 && i >= 12) || s.i !== i || s.mode !== m) return false;
      if (typeof s.high !== 'boolean' && !(s.high === 'split' && s.pick < 0)) return false;
      const expected = M.replay(i, m, s.shots);
      return (
        expected &&
        (s.high !== 'split' || M.canSplit(expected, s.pick)) &&
        s.turn === expected.turn &&
        s.winner === expected.winner &&
        JSON.stringify(s.castles) === JSON.stringify(expected.castles) &&
        JSON.stringify(s.bins) === JSON.stringify(expected.bins) &&
        (s.pick === null || !!M.source(s, s.pick)) &&
        (!s.aim || (s.pick !== null && Array.isArray(s.aim) && s.aim.length === 2 && s.aim.every(Number.isFinite)))
      );
    }
    function crown(x, y, p, a = 0, z = 1) {
      at(
        x,
        y,
        () => {
          path(
            'M-40 -25L-18 -9L0 -37L19 -10L39 -27L31 6H-29Z',
            mix(-2, -34, 12, 5, '#ffdf7c', '#e6a039'),
            ink,
            2.6,
          );
          path('M-27 -10L-16 -3L0 -23L14 -4L28 -11L23 1H-23Z', '#f7c663', null);
          box(-34, 1, 68, 10, 5, '#f8ba45', ink, 2.4);
          for (let [x, y] of [
            [-40, -25],
            [0, -37],
            [39, -27],
          ])
            circle(x, y, 4.6, '#ffe497', ink, 2.2);
          path('M0 -19L8 -9L0 -1L-8 -9Z', teams[p], ink, 1.5);
          line('M-26 5H-5', white, 2);
          shine(1, -11, 0.43, white);
        },
        a,
        z,
      );
    }
    function brick(b, selected = false, ui = true) {
      const { m, w, h, hp } = b,
        l = -w / 2 + 2,
        y = -h / 2 + 2;
      let colors = {
        s: ['#a7c6c3', '#769899'],
        w: ['#f9d38b', '#cd8e54'],
        g: ['#efa882', '#d1684e'],
        r: ['#d6c7b7', '#a4937a'],
      }[m];
      box(l, y + 2, w - 4, h - 5, 6, colors[1], selected ? green : ink, selected ? 4 : 2.2);
      const shape = box(
        l + 1,
        y,
        w - 6,
        h - 9,
        6,
        mix(l, y, -l, -y, ...colors),
        selected ? green : ink,
        selected ? 4 : 1.8,
      );
      C.save();
      C.clip(shape);
      line('M' + (l + 6) + ' ' + (y + 5) + 'H' + (-l - 6), '#fff1cebc', 2.8);
      if (m === 'w') {
        for (let j = 0; j < 3; j++) line('M' + l + ' ' + (j * 8 - 10) + 'q12 -5 27 0t32 0', '#ad7447a6', 1.2);
        ellipse(l + 16, -4, 8, 3, null, '#af7448', 1.4);
      } else if (m === 'g') {
        for (let x = l; x < -l; x += 21) line('M' + x + ' 1l10 -6 11 6', '#ffdfae', 2.4);
      } else {
        for (let i = 0; i < 8; i++)
          dot(l + 5 + ((i * 53) % (w - 15)), y + 8 + ((i * 17) % 22), 1 + (i % 2), '#465f582a');
        line('M' + (l + 3) + ' 0l7 -5 6 3', '#fff9daa1', 1.7);
        if (b.cap)
          for (let x of [-55, 55]) {
            circle(x, -1, 7, '#e3c48f', ink, 1.5);
            line('M' + (x - 3) + ' -4l6 6', ink, 1.3);
          }
      }
      const initial = M.material[m].hp;
      if (hp < initial) line('M-8 -22L-13 -8L-7 -4L-16 2L-15 18M-7 -4L-1 3', ink, 2);
      C.restore();
      if (ui) {
        const x = w > 90 ? 0 : 6;
        circle(x, -1, 12, '#fff8e4dc', null);
        label(x, 0, hp, 19, dark);
      }
    }
    function launcher(p, high, loaded) {
      const [x, y] = M.launcher(p, high);
      at(
        x,
        y,
        () => {
          if (high) {
            line('M-6 28L-15 171M6 28L16 171', ink, 12);
            line('M-6 28L-15 171M6 28L16 171', '#cb9056', 8);
            line('M-10 56L11 102L-13 152', ink, 6);
          }
          path('M-9 23L-24 -3L-15 -5L0 10L14 -6L23 -3L7 23Z', '#c89154', ink, 2.4);
          line('M-20 -3Q0 21 20 -3', '#97644e', 4);
          if (loaded) at(0, -5, () => brick({ ...loaded, w: 35, h: 31 }, false, false), 0.14);
        },
        0,
        M.dir[p],
        1,
      );
    }
    function ammoX(p, j) {
      return M.cx[p] + (j - 1) * 61;
    }
    function preview(s, plucked, target, arc, ghost) {
      if (!plucked || s.winner !== -1) return;
      const p = s.turn,
        o = 1 - p,
        b = plucked.b;
      const color = plucked.lost ? red : plucked.danger ? '#b57a2c' : green;
      at(
        310,
        83,
        () => {
          const strike = arc?.hit || arc?.upper?.hit,
            damage = !arc?.upper ? M.material[b.m].power :
              (strike && arc.hit === strike ? 2 : 0) + (strike && arc.upper.hit === strike ? 1 : 0);
          const act =
            target && !plucked.lost ? M.attempt(s, b.id !== undefined ? b.id : s.pick, target, s.high) : null;
          const lost = act?.shake?.lost;
          const width = plucked.lost || !strike ? 172 : 278;
          box(-width / 2, -26, width, 51, 17, '#fff9eb', color, 1.9);
          if (plucked.lost) {
            crown(-44, 5, p, 0.34, 0.63);
            arrow(-6, 0, pi / 2, 0.82, red);
            mark(40, 1, false, 15);
            return;
          }
          let x = -width / 2 + 28;
          at(x, 0, () => brick({ ...b, w: 42, h: 37 }, false, false));
          for (let i = 0; i < damage; i++) shine(x + 32 + i * 16, 0, 0.74, '#bf7628');
          if (!strike) {
            arrow(42, 0, 0, 0.7, color);
            return;
          }
          arrow(x + 91, 0, 0, 0.74, color);
          at(x + 133, 0, () => brick({ ...strike, w: 50, h: 40 }, false, false));
          label(x + 133, 0, max(0, strike.hp - damage), 20, dark);
          if (strike.hp <= damage) line('M' + (x + 115) + ' 17l34 -34', red, 3);
          crown(93, 5, o, lost ? 0.62 : 0, 0.61);
          if (lost) arrow(122, 1, pi / 2, 0.77, red);
        },
        0,
        0.91,
        0.91,
        ghost ? 0.76 : 1,
      );
    }
    function stage(s, ts) {
      const an = U.flight,
        side = s.turn,
        other = 1 - side;
      const demo = !paintOnly && !an && !s.i && !s.mode && !s.shots.length && s.pick === null;
      const pick = an ? an.id : demo ? 41 : s.pick;
      const plucked = an?.act.pull || M.extract(s, pick);
      const forecast = !an && !paintOnly && (U.loads || s.high === 'split') &&
        plucked && !plucked.lost && s.aim && !mending(s) ? M.attempt(s, pick, s.aim, s.high) : null;
      const localTime = an ? an.t : 0,
        hitTime = an ? an.arrive : 0;
      const hit = an && localTime >= hitTime && !!an.act.arc;
      for (let p = 0; p < 2; p++) {
        const x = M.cx[p],
          k = teams[p];
        shadow(x, 438, 107, 12);
        box(x - 101, 421, 202, 20, 8, '#c5b082', ink, 2);
        line('M' + (x - 93) + ' 425h185', '#fce3aa', 3);
        if (!paintOnly) {
          box(x - 72, 10, 144, 43, 15, p === side ? k : white, k, 2);
          const glyph = p === side ? white : k;
          label(x - 32, 33, p === 0 ? 'Ⅰ' : 'Ⅱ', 26, glyph);
          if (versusBot(s.mode) && p === 1) {
            box(x - 8, 20, 42, 26, 9, null, glyph, 2);
            dot(x + 4, 32, 3, glyph);
            dot(x + 22, 32, 3, glyph);
            line('M' + (x + 12) + ' 18v-5', glyph, 2.5);
          } else arrow(x + 19, 32, p * pi, 0.94, glyph);
        }
        const collapse = an && (p === side ? an.act.pull : hit ? an.act.shake : null);
        const f = collapse ? clamp((localTime - (p === side ? 0 : hitTime)) / 590, 0, 1) : 0;
        let tower = s.castles[p];
        for (let b of tower) {
          const isPicked = p === side && pick === b.id;
          if (an && isPicked) continue;
          const fallen = collapse?.fallen.some(k => k.id === b.id);
          const shattered = hit && p === other && an.act.broken.includes(b.id);
          let x = b.x,
            y = b.y,
            a = 0;
          if (fallen || shattered) {
            if (f >= 1) continue;
            let d = b.x >= M.cx[p] ? 1 : -1;
            x += d * f * 44;
            y += (451 - y) * f * f;
            a = d * (0.05 + f * 0.87);
          } else if (collapse?.shaky && f > 0 && !reduce.matches) {
            x += sin(f * 18) * 6 * (1 - f);
            a = sin(f * 18) * 0.04 * (1 - f);
          }
          at(
            x,
            y,
            () => {
              brick(b, isPicked, !paintOnly);
              if (!paintOnly && p === side && !an && U.loads) {
                const danger = M.extract(s, b.id).danger;
                if (danger !== 1) mark(-b.w / 2 + 7, -14, danger === 0, 10);
                else badge(-b.w / 2 + 7, -14, '!', '#b47524');
              }
              if (forecast && p === other) {
                const fallen = forecast.shake?.fallen.some(piece => piece.id === b.id);
                const loss = forecast.impacts.reduce((n, a) => n + (a.block === b ? a.damage : 0), 0);
                if (loss || fallen) {
                  box(-b.w / 2 + 2, -b.h / 2 + 2, b.w - 4, b.h - 4, 5, fallen ? '#e69b1c66' : '#da694b55', red, 2);
                  badge(0, 0, loss ? '−' + loss : '↓', loss ? red : '#99571d');
                }
              }
              if (!paintOnly && !an && p === side && plucked?.fallen.some(k => k.id === b.id))
                box(-b.w / 2 + 2, -b.h / 2 + 2, b.w - 4, b.h - 4, 5, '#da694b55', red, 2);
            },
            a,
            1,
            1,
            fallen || shattered ? 1 - f * f : 1,
          );
        }
        const roof = tower.find(b => b.cap);
        if (roof) {
          const drop = collapse?.lost ? f : 0;
          const lean = collapse?.shaky && f > 0 ? sin(f * 15) * 0.11 * (1 - f) : 0;
          crown(
            x + drop * 42 * M.dir[p],
            roof.y - 34 + (417 - (roof.y - 34)) * drop * drop,
            p,
            lean + drop * 1.48 * M.dir[p],
          );
        } else crown(x + 42 * M.dir[p], 411, p, 1.51 * M.dir[p]);
        if (!paintOnly && s.mode) {
          for (let i = 0; i < 3; i++) {
            const a = s.bins[p][i],
              x = ammoX(p, i);
            box(x - 27, 466, 54, 53, 11, '#f7f0df', '#bfa780', 1.6);
            if (a) at(x, 493, () => brick({ ...a, w: 49, h: 44 }, p === side && pick === -i - 1));
            else dot(x, 493, 3, '#cbbba0');
          }
        }
      }
      if (s.mode >= 3) paintMend(s, an);
      const high = an ? an.high : s.high;
      const [X, Y] = M.launcher(side, high === true);
      if (high === 'split') launcher(side, true, !an && plucked?.b);
      launcher(side, high === true, !an && plucked?.b);
      const target = demo ? [450, 401] : mending(s) ? null : s.aim;
      const arc =
        an?.act.arc ||
        (!an && plucked && target && !plucked.lost ? M.flight(s, plucked.b, target, high) : null);
      if (!an && !paintOnly && !mending(s)) preview(s, plucked, target, arc, demo);
      if (arc?.upper && !paintOnly) {
        const upper = arc.upper;
        const ratio = an ? clamp((localTime - 420) / max(1, an.arrive - 420), 0, 1) : 1;
        const k = round(ratio * (upper.points.length - 1));
        const trail = chain(upper.points.slice(0, k + 1));
        line(trail, '#fffbe9d9', 7);
        line(trail, upper.hit ? '#376d91' : red, 3.2, [8, 6]);
        const [x, y] = upper.points[k];
        if (!an) mark(x, y, !!upper.hit, 11);
        else if (!hit) {
          const r = ease(localTime / 420);
          at(ammoX(side, -an.id - 1) * (1-r) + x*r, 490*(1-r) + y*r - 42*sin(r*pi),
            () => brick({ ...plucked.b, w: 24, h: 20 }, false, false), -localTime * 0.008);
        } else shine(x, y, 1.5 * (1-clamp((localTime-hitTime)/390,0,1)), gold);
      }
      if (arc) {
        let k = an
          ? round(clamp((localTime - 420) / max(1, an.arrive - 420), 0, 1) * (arc.points.length - 1))
          : arc.points.length - 1;
        const path = chain(arc.points.slice(0, k + 1));
        if (!paintOnly) {
          line(path, '#fffbe9d9', 7);
          line(path, arc.hit ? green : red, 3.2, [6, 9]);
          if (!an) {
            const [x, y] = arc.points.at(-1);
            circle(x, y, 14, '#fff7d7ad', arc.hit ? green : red, 3);
            dot(x, y, 4);
            const [u, v] = arc.goal;
            if (dist(x, y, u, v) > 23) {
              circle(u, v, 11, null, ink, 1.8);
              line('M' + (u - 16) + ' ' + v + 'h32m-16 -16v32', ink, 1.8);
            }
          }
        }
        if (an && !hit) {
          const b = plucked.b;
          const r = ease(localTime / 420);
          const x0 = an.id < 0 ? ammoX(side, -an.id - 1) : b.x,
            y0 = an.id < 0 ? 490 : b.y;
          const [x, y] = arc.points[k];
          at(
            x0 * (1 - r) + x * r,
            y0 * (1 - r) + y * r - 42 * sin(r * pi),
            () => brick({ ...b, w: arc.upper ? 31 : 40, h: arc.upper ? 27 : 34 }, false, false),
            localTime * 0.009,
          );
        }
        if (hit) {
          const [x, y] = arc.points.at(-1),
            r = clamp((localTime - hitTime) / 440, 0, 1);
          for (let j = 0; j < 8; j++) {
            let a = (j * pi) / 4 + 0.35;
            shine(x + cos(a) * (22 + r * 37), y + sin(a) * (19 + r * 40), 1 - r, j % 2 ? gold : red);
          }
        }
      }
      if (paintOnly) return;
      const w = M.wind(s);
      if (w)
        at(310, 31, () => {
          arrow(0, -5, w < 0 ? pi : 0, 1.21, blue);
          label(0, 16, abs(w), 15, ink);
        });
      if (!s.mode) {
        for (let i = 0; i < M.allowance(s.i); i++) {
          const x = 310 + (i - (M.allowance(s.i) - 1) / 2) * 42;
          circle(x, 495, 13, i >= s.shots.length ? gold : '#e3dcca', '#ad8458', 2);
          if (i >= s.shots.length) shine(x, 495, 0.61, white);
        }
      }
      if (!an && plucked && !demo) {
        const c = plucked.danger === 2 ? red : plucked.danger === 1 ? '#bd7a2a' : green;
        badge(310, 360, plucked.danger === 2 ? '×' : plucked.danger === 1 ? '!' : '✓', c);
        for (let j = 0; j < M.material[plucked.b.m].power; j++)
          shine(310 + (j - (M.material[plucked.b.m].power - 1) * 0.5) * 19, 392, 0.72, c);
      }
      if (demo) {
        arrow(36, 220, pi * 0.36, 1.12, red);
        if (!reduce.matches) {
          const n = round((arc.points.length - 1) * clamp(((ts % 2700) - 500) / 1540, 0, 1));
          at(
            ...arc.points[n],
            () => brick({ ...plucked.b, w: 32, h: 28 }, false, false),
            n * 0.19,
            1,
            1,
            0.84,
          );
        }
      }
    }
    function holdReplay() {
      const record = { i: S.i, mode: S.mode, shots: S.shots, guided: !!S.guided };
      if (!Array.isArray(book.films)) book.films = [];
      book.films = [record, ...book.films.filter(f => JSON.stringify(f) !== JSON.stringify(record))].slice(
        0,
        6,
      );
    }
    function watch(r) {
      let valid;
      try {
        valid = M.replay(r.i, r.mode, r.shots);
      } catch {}
      if (!valid || valid.winner === -1) return;
      close();
      U = { film: r, scene: M.initial(r.i, r.mode), wait: 180 };
      refresh();
      request();
    }
    function gallery() {
      workshop.sync();
      panel(t('album'), gallery);
      const best = bestRoute();
      if (best) sheet.append(button('★ ' + t('best'), () => watch(best), 'prime'));
      if (!Array.isArray(book.films) || !book.films.length) {
        sheet.append(element('p', t('empty')));
        return;
      }
      book.films.forEach((r, j) => {
        if (
          index(r?.i, count) &&
          index(r.mode, 5) &&
          r.i < (r.mode >= 3 ? 12 : count) &&
          Array.isArray(r.shots)
        )
          sheet.append(
            button(
              (r.guided ? '? ' : '') + '▷ ' + t(modes[r.mode]) + ' ' + (r.i + 1) + ' · ' + r.shots.length,
              () => watch(r),
            ),
          );
      });
    }
    function modesPanel() {
      panel(t('branch'), modesPanel);
      modes.slice(0, 3).forEach((k, m) =>
        sheet.append(
          button(
            t(k),
            () => {
              close();
              visit(level, m);
            },
            mode === m ? 'on' : '',
          ),
        ),
      );
      sheet.append(
        row(
          button(t('forgeAI'), () => arenas(3)),
          button(t('forgePair'), () => arenas(4)),
        ),
        element('p', t('forgeRules')),
        element('p', t('rules')),
      );
    }
    function summary() {
      const local = localPair(mode);
      const score =
        S.winner === 0
          ? !mode &&
            S.shots.length > shotGoal[level]
            ? 2
            : 3
          : 0;
      const title = mode
        ? S.winner === 0
          ? 'redWon'
          : S.winner === 1
            ? 'blueWon'
            : 'drawn'
        : score
          ? 'complete'
          : 'again';
      const reason =
        S.winner === 2
          ? 'drawn'
          : S.castles[1 - S.turn].some(b => b.cap) && !S.castles[S.turn].some(b => b.cap)
            ? 'own'
            : S.castles.every(v => v.some(b => b.cap))
              ? 'out'
              : 'dropped';
      if (!local) award(score);
      result(score, reason, {
        title,
        rated: !local,
        more: () => sheet.append(button(t('album'), () => watch(S))),
        ...(mode ? { action: 'branch', next: modesPanel } : {}),
      });
    }
    function animate(act, id, high) {
      U.flight = { act, id, high, t: 0, arrive: 420 + (act.arc ? act.arc.end * 680 : 0) };
      U.bot = 0;
      request();
      refresh();
    }
    function settle() {
      const v = U.flight.act;
      U.flight = null;
      if (film()) {
        U.scene = v.next;
        if (U.scene.winner >= 0) {
          U.end = 1000;
        } else U.wait = 330;
        refresh();
        return;
      }
      S = v.next;
      U = {};
      if (S.winner !== -1) {
        holdReplay();
        commit();
        summary();
        return;
      }
      if (versusBot(mode) && S.turn === 1) U.bot = 840;
      if (localPair(mode)) {
        const next = () => {
          panel(t(S.turn ? 'blueTurn' : 'redTurn'), next);
          sheet.append(element('p', t('pass')), button(t('resume'), close, 'prime'));
        };
        next();
      }
      commit();
      if (!mode || v.repair) flash(v.reason);
    }
    function hint() {
      function tryMoves(s) {
        const list = M.enumerate(s);
        for (let { v } of list) if (v.next.winner === 0 || (v.next.winner < 0 && tryMoves(v.next))) return v;
      }
      if (mode || busy() || S.winner !== -1) return;
      const v = tryMoves(S);
      if (!v) return flash('out');
      const [id, x, y, h] = v.next.shots.at(-1);
      S.pick = id;
      S.aim = [x, y];
      S.high = h;
      assisted();
      commit();
    }
    function select(x, y) {
      const p = S.turn;
      const b = S.castles[p].find(v => abs(v.x - x) < v.w / 2 + 1 && abs(v.y - y) < 25);
      if (b) return b.id;
      if (mode && y > 452) {
        const i = round((x - M.cx[p]) / 61) + 1;
        if (S.bins[p][i]) return -1 - i;
      }
      return null;
    }
    function aim(x, y) {
      if (S.mode >= 3 && S.pick < 0) {
        const r = M.patchAt(S, S.pick, [x, y]);
        if (r) {
          if (S.high === 'split') S.high = false;
          S.aim = [r.piece.x, r.piece.y];
          return;
        }
      }
      if ((x - 310) * M.dir[S.turn] > 0 && S.pick !== null) S.aim = M.target(S, round(x), round(y));
    }
    function go() {
      if (film()) {
        U = {};
        app.restore();
        return;
      }
      if (busy()) return;
      if (S.winner >= 0) return summary();
      if (S.pick === null) return flash(!level && !mode ? 'tutorial' : 'pickBrick');
      const risky = M.extract(S, S.pick).lost;
      if (risky && !U.confirm) {
        U.confirm = true;
        return flash('risk');
      }
      if (!S.aim && !risky) return flash('aim');
      const act = M.attempt(S, S.pick, S.aim || [310, 310], S.high);
      if (!act) {
        S.aim = null;
        return flash('aim');
      }
      remember();
      animate(act, S.pick, S.high);
    }
    function step(dt) {
      if (U.flight) {
        const f = U.flight;
        f.t += dt * (reduce.matches ? 4 : 1);
        if (f.t >= (f.act.arc ? f.arrive : 0) + 680) settle();
        return true;
      }
      if (film()) {
        if (U.end) {
          U.end -= dt;
          if (U.end <= 0) {
            U = {};
            app.restore();
            refresh();
          }
          return true;
        }
        U.wait -= dt;
        if (U.wait <= 0) {
          const [id, x, y, h] = U.film.shots[U.scene.shots.length];
          animate(M.attempt(U.scene, id, [x, y], h), id, h);
        }
        return true;
      }
      if (U.bot) {
        U.bot -= dt;
        if (U.bot <= 0) {
          const act = M.ai(S),
            [id, , , high] = act.next.shots.at(-1);
          animate(act, id, high);
        }
        return true;
      }
      return !reduce.matches && !S.i && !S.mode && !S.shots.length && S.pick === null;
    }
    function split() {
      if (busy() || S.winner !== -1 || !M.canSplit(S, S.pick)) return;
      if (mending(S)) S.aim = null;
      S.high = S.high === 'split' ? false : 'split';
      U.confirm = false;
      lastFlash = '';
      commit();
    }
    function chooseBrick(id) {
      if (!M.source(S, id)) return;
      S.pick = id;
      if (S.high === 'split' && !M.canSplit(S, id)) S.high = false;
      S.aim = null;
      U.confirm = U.loads = false;
      lastFlash = '';
      commit();
    }
    return {
      key(k, fine) {
        if (film()) {
          if (k !== 'escape') return false;
          $('main').click();
          return true;
        }
        if (busy() || S.winner !== -1) return false;
        const pieces = S.castles[S.turn], n = pieces.length;
        if (k === 'escape' && S.pick !== null) {
          S.aim = S.pick = null;
          if (S.high === 'split') S.high = false;
          lastFlash = '';
          U.confirm = false;
          commit();
        } else if (k === 'h' && !mode) useTool(3);
        else if (k === 'a') useTool(0);
        else if (k === 'b' && M.canSplit(S, S.pick)) split();
        else if (k === 'l') useTool(1);
        else if (k === 'v') useTool(2);
        else if (/^[1-3]$/.test(k) && mode) chooseBrick(-Number(k));
        else if (k === 'r' && S.pick < 0 && mode >= 3) {
          const sites = M.repairSites(S, S.pick);
          if (sites.length) {
            const last = M.patchAt(S, S.pick, S.aim);
            const pos = sites.findIndex(v => v.piece.id === last?.piece.id);
            const { x, y } = sites[(pos + 1) % sites.length].piece;
            keys.playAt(x, y);
          } else flash('mendTip');
        } else if (n && (k === 'home' || k === 'end' || k === 'q' || k === 'e')) {
          const i = pieces.findIndex(b => b.id === S.pick);
          const j = k === 'home' ? 0 : k === 'end' ? n - 1
            : k === 'e' ? (i + 1) % n : i < 0 ? n - 1 : (i + n - 1) % n;
          chooseBrick(pieces[j].id);
        } else if (k.startsWith('arrow')) {
          if (S.pick === null) {
            flash('pickBrick');
            return true;
          }
          const step = fine ? 1 : 12;
          const [x, y] = S.aim && !mending(S) ? S.aim : [M.cx[1 - S.turn], 335];
          const dx = k === 'arrowleft' ? -step : k === 'arrowright' ? step : 0;
          const dy = k === 'arrowup' ? -step : k === 'arrowdown' ? step : 0;
          keys.playAt(...M.target(S, x + dx, y + dy));
        } else if (k === ' ') {
          if (S.pick === null && n) chooseBrick(pieces[0].id);
          else if (!S.aim) keys.playAt(M.cx[1 - S.turn], 335);
          else $('main').click();
        } else return false;
        return true;
      },
      keyArt() {
        if (S.winner !== -1) return;
        const b = S.pick === null ? S.castles[S.turn][0] : M.source(S, S.pick);
        if (!b) return;
        if (S.pick < 0) keyRing(M.cx[S.turn] - (S.pick + 2) * 61, 495, false, 27);
        else keyRing(b.x, b.y, false, 21);
        if (S.pick !== null && !S.aim) keyRing(M.cx[1 - S.turn], 335, true);
      },
      initial: M.initial,
      valid,
      modes: 5,
      limit: m => (m >= 3 ? 12 : count),
      help() {
        sheet.append(element('p', t('forgeRules')), element('p', t('splitHelp')));
      },
      restore() {
        if (versusBot(S.mode) && S.turn === 1 && S.winner === -1) U.bot = 700;
      },
      draw(ts) {
        stage(state(), ts);
      },
      step,
      down(x, y) {
        if (S.winner !== -1) return;
        U.confirm = false;
        if (mode >= 3 && S.pick < 0 && M.patchAt(S, S.pick, [x, y])) {
          aim(x, y);
          return;
        }
        const id = select(x, y);
        if (id !== null) {
          S.pick = id;
          if (S.high === 'split' && !M.canSplit(S, id)) S.high = false;
          S.aim = null;
          U.loads = false;
        } else aim(x, y);
      },
      move(x, y) {
        if (S.winner === -1) aim(x, y);
      },
      up(x, y) {
        if (S.winner === -1) aim(x, y);
      },
      busy,
      go,
      gallery,
      branch: modesPanel,
      noUndo: () => film() || localPair(mode),
      secondary: () => localPair(mode) ? '' : null,
      button: () =>
        film() ? 'exit' : S.winner >= 0 ? 'view' : U.confirm ? 'unsafe' : mending(S) ? 'mend' : 'fire',
      disabled: () => busy() && !film(),
      label: () => (mode ? t(modes[mode]) + ' ' + (level + 1) : null),
      status: () =>
        film()
          ? '▷ ' + (U.scene.shots.length + 1) + ' / ' + U.film.shots.length
          : mode
            ? '⚑ ' + (S.shots.length + 1) + ' / 24'
            : M.allowance(level) - S.shots.length + ' / ' + M.allowance(level),
      tip() {
        if (film()) return t('album');
        if (U.flight?.act.pull.lost) return t(S.turn && versusBot(mode) ? 'dropped' : 'own');
        if (U.bot || (U.flight && versusBot(mode) && S.turn === 1)) return t('thinking');
        if (S.winner !== -1)
          return t(
            !mode && !S.castles[0].some(b => b.cap)
              ? 'own'
              : mode
                ? S.winner === 2
                  ? 'drawn'
                  : S.winner === 0
                    ? 'redWon'
                    : 'blueWon'
                : S.winner === 0
                  ? 'dropped'
                  : 'out',
          );
        if (M.canSplit(S, S.pick) && !mending(S)) return t('splitTip');
        if (S.pick < 0 && mode >= 3 && M.repairSites(S, S.pick).length) return t('mendTip');
        if (U.loads) return t('loadHint');
        if (!level && !mode && S.pick === null && !S.shots.length) return t('tutorial');
        if (S.pick === null) return t(S.bins[S.turn].length ? 'reclaim' : 'pickBrick');
        const risk = M.extract(S, S.pick).danger;
        return t(risk === 2 ? 'risk' : !S.aim ? 'aim' : risk ? 'shaky' : 'safe');
      },
      tools: () =>
        film()
          ? []
          : [
              [
                S.high ? 'low' : 'high',
                () => {
                  S.high = !S.high;
                  U.confirm = false;
                  commit();
                },
                S.high === true,
                busy() || S.winner !== -1,
              ],
              [
                'power',
                () => {
                  U.loads = !U.loads;
                  refresh();
                  request();
                },
                U.loads,
                busy(),
              ],
              ['scope', () => magnify(), false, busy() || S.winner !== -1],
              ...(M.canSplit(S, S.pick) ? [['split', split, S.high === 'split', busy() || S.winner !== -1]] : []),
              ...(!mode ? [['hint', hint, false, busy() || S.winner !== -1]] : []),
            ],
      menu(m = mode, refocus = false) {
        panel(t('menu'), () => app.menu(m));
        const buttons = modes.map((name, i) => {
          const control = button(t(name), () => app.menu(i, true), i === m ? 'on' : '');
          control.setAttribute('aria-pressed', String(i === m));
          return control;
        });
        const chooser = element('div', '', 'modes');
        chooser.setAttribute('role', 'group');
        chooser.setAttribute('aria-label', t('branch'));
        chooser.append(row(...buttons.slice(0, 3)), row(...buttons.slice(3)));
        sheet.append(chooser, grid(m, app.limit(m)));
        if (refocus) buttons[m].focus({ preventScroll: true });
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
    rate: s => s.mode === 2 || s.mode === 4 || s.winner !== 0 ? 0 :
      !s.mode && s.shots.length > shotGoal[s.i] ? 2 : 3,
    finished: s => s.winner === 0,
    film: r => index(r.mode, 5) && M.replay(r.i, r.mode, r.shots)?.winner >= 0,
  });
  const resumeMode = !F && index(book.mode, app.modes || 4) ? book.mode : 0;
  visit(index(level, app.limit?.(resumeMode) || count) ? level : 0, resumeMode);
  fit();
})();
