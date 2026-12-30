/* Boopland · paper workshop */
(() => {
  'use strict';
  const slug = 'twin-cut',
    serial = 412,
    count = 12,
    story = serial === 435;
  const extraCount = 12;
  const text = {
    backcut:["剪错了？沿剪口往上退，再往下剪。","Trace up the cut to rewind, then cut down again.","切り口を上になぞって戻り、切り直そう。","자른 선을 따라 위로 되돌려 다시 잘라요.","Remonte la découpe pour la corriger.","Am Schnitt hochziehen, dann neu schneiden.","Sube por el corte y vuelve a cortar.","Suba pelo corte e recorte novamente.","Kéo lên theo vết cắt rồi cắt lại.","Kesikten yukarı çıkıp yeniden kes.","Tarik naik di garis potong lalu gunting lagi.","剪錯了？沿剪口往上退，再往下剪。","Проведи вверх по разрезу и режь заново.","Risali lungo il taglio e taglia di nuovo."],
    album: ['作品册', 'Gallery', '作品集', '작품집', 'Galerie', 'Galerie', 'Galería', 'Galeria', "Bộ sưu tập", "Albüm", "Galeri", "作品冊", "Альбом", "Album"],
    help: ['玩法', 'How to play', '遊び方', '게임 방법', 'Règles', 'Anleitung', 'Cómo jugar', 'Como jogar', "Cách chơi", "Nasıl oynanır", "Cara bermain", "玩法", "Как играть", "Come si gioca"],
    undo: ['撤销', 'Undo', '戻す', '되돌리기', 'Annuler', 'Zurück', 'Deshacer', 'Desfazer', "Hoàn tác", "Geri al", "Urung", "復原", "Отмена", "Annulla"],
    redo: ['重做', 'Redo', 'やり直す', '다시 실행', 'Rétablir', 'Wiederholen', 'Rehacer', 'Refazer', 'Làm lại', 'Yinele', 'Ulangi', '重做', 'Повторить', 'Ripristina'],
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
    title: [
      '一剪两张脸',
      'Two Faces, One Cut',
      'ひと切りのふたつの顔',
      '한 번에 두 얼굴',
      'Un trait, deux visages',
      'Ein Schnitt, zwei Gesichter',
      'Un corte, dos caras',
      'Um corte, dois rostos',
      "Một nhát hai gương mặt",
      "Tek kesik iki yüz",
      "Sekali Gunting Dua Wajah",
      "一剪兩張臉",
      "Два лица одним разрезом",
      "Un taglio, due volti",
    ],
    desc: [
      '从顶端一路剪到底，穿过圆点。展开看两张小脸，再给它们挪挪眼睛。',
      'Cut down through the dots to make two faces. Move their eyes after opening the paper.',
      '上から丸を通って下まで切ろう。紙を開いたら両方の目を動かせるよ。',
      '위에서 점을 지나 아래까지 오리세요. 두 얼굴이 드러나면 눈을 옮겨 보세요.',
      'Découpez de haut en bas en passant par les points. Déplacez ensuite les yeux des deux visages.',
      'Schneide von oben durch die Punkte nach unten. Verschiebe dann die Augen beider Gesichter.',
      'Corta de arriba abajo pasando por los puntos. Luego mueve los ojos de las dos caras.',
      'Corte de cima para baixo passando pelos pontos. Depois mova os olhos dos dois rostos.',
      "Cắt từ trên xuống qua tất cả các chấm tròn. Mở tờ giấy để thấy hai khuôn mặt rồi chỉnh đôi mắt theo ý bạn.",
      "Noktalardan geçerek kâğıdı yukarıdan aşağıya kes. İki yüzü ayır ve gözleri istediğin yere taşı.",
      "Gunting dari atas ke bawah melewati semua titik. Buka kertas untuk melihat dua wajah, lalu geser matanya sesukamu.",
      "從頂端一路剪到底，穿過圓點。展開看兩張小臉，再給它們挪挪眼睛。",
      "Разрежьте бумагу сверху вниз через все точки. Раздвиньте половинки и передвиньте глазки на двух мордочках.",
      "Taglia il foglio dall’alto in basso passando per i puntini. Aprilo per scoprire due musetti e sposta gli occhi a piacere.",
    ],
    keys: [
      "方向键移动，按住空格剪纸或拖动，Shift 微调。Home 回到剪口，1–4 选花模，C 换色，O 开合。 回车确认，Z 撤销，Y 重做，Esc 取消。",
      "Move with arrows. Hold Space to cut or drag, Shift for small steps. Home returns to the cut. 1–4 choose a stamp, C changes color and O opens or joins the faces. Enter confirms. Z undoes, Y redoes and Esc cancels.",
      "矢印で移動、スペースを押しながら切る・引く。Shiftで微調整、Homeで切り口へ。1〜4で型、Cで色、Oで開閉。 Enterで決定、Zで戻す、Yでやり直す、Escで中止。",
      "방향키로 옮겨요. 스페이스를 누른 채 자르거나 끌고 Shift로 미세 조정해요. Home은 자른 끝, 1–4는 모양, C는 색, O는 펼치기와 접기예요. Enter로 확인, Z로 실행 취소, Y로 다시 실행, Esc로 취소해요.",
      "Flèches pour bouger. Maintenez Espace pour couper ou glisser, Maj pour affiner. Début revient à la coupe. 1–4 pour les motifs, C pour la couleur, O pour ouvrir ou replier. Entrée valide, Z annule, Y rétablit et Échap interrompt le geste.",
      "Mit Pfeilen bewegen, Leertaste zum Schneiden oder Ziehen halten. Umschalt für kleine Schritte, Pos1 für die Schnittstelle. 1–4 wählen das Motiv, C die Farbe, O klappt auf oder zu. Enter bestätigt, Z macht rückgängig, Y stellt wieder her, Esc bricht ab.",
      "Usa las flechas y mantén Espacio para cortar o arrastrar. Mayús afina el paso e Inicio vuelve al corte. 1–4 eligen molde, C cambia el color y O abre o junta las caras. Intro confirma, Z deshace, Y rehace y Esc cancela.",
      "Use as setas e segure Espaço para cortar ou arrastar. Shift faz ajustes finos e Home volta ao corte. 1–4 escolhem o molde, C muda a cor e O abre ou fecha. Enter confirma, Z desfaz, Y refaz e Esc cancela.",
      "Di chuyển bằng phím mũi tên. Giữ phím cách để cắt hoặc kéo, giữ Shift để chỉnh nhẹ. Home trở về vết cắt. 1–4 chọn khuôn, C đổi màu, O mở hoặc gấp. Enter xác nhận, Z hoàn tác, Y làm lại, Esc hủy thao tác.",
      "Oklarla ilerle. Kesmek ya da sürüklemek için boşluk tuşunu, ince ayar için Shift’i basılı tut. Home kesik ucuna döner. 1–4 kalıbı, C rengi seçer, O açıp kapatır. Enter onaylar, Z geri alır, Y yineler, Esc iptal eder.",
      "Gunakan panah. Tahan Spasi untuk memotong atau menyeret, Shift untuk gerak kecil. Home kembali ke ujung potongan. 1–4 memilih pola, C mengganti warna, O membuka atau melipat. Enter untuk konfirmasi, Z untuk urung, Y untuk ulangi, Esc untuk batal.",
      "方向鍵移動，按住空白鍵剪紙或拖曳，Shift 微調。Home 回到剪口，1–4 選花模，C 換色，O 開合。 Enter 確認，Z 復原，Y 重做，Esc 取消。",
      "Стрелки двигают курсор. Удерживайте пробел, чтобы резать или тянуть, Shift — для точности. Home вернёт к надрезу. 1–4 выбирают форму, C меняет цвет, O открывает или складывает. Enter подтверждает, Z отменяет, Y возвращает, Esc прерывает действие.",
      "Usa le frecce. Tieni premuta la barra spaziatrice per tagliare o trascinare, Maiusc per piccoli passi. Home torna al taglio. 1–4 scelgono lo stampo, C cambia colore e O apre o richiude. Invio conferma, Z annulla, Y ripristina ed Esc interrompe.",
    ],
    guide: [
      '拖动剪刀，碰到的圆点会变绿。松手后可以接着剪。剪完拖动切边修形，点眼睛切换表情。',
      'Drag the scissors. Touched dots turn green. Lift and continue any time. Drag the edge to reshape it, or tap an eye to change its expression.',
      'はさみをドラッグ。通った丸は緑に変わります。途中で離しても大丈夫。切った後は縁を引いて調整し、目をタップして表情を変えよう。',
      '가위를 끌면 지난 점이 녹색이 돼요. 놓았다가 다시 이어도 돼요. 가장자리를 끌어 모양을 바꾸고 눈을 눌러 표정을 바꾸세요.',
      'Faites glisser les ciseaux. Les points touchés passent au vert. Reprenez le trait à tout moment. Ajustez le bord coupé et touchez un œil pour changer d’expression.',
      'Ziehe die Schere. Berührte Punkte werden grün. Setze jederzeit neu an. Ziehe die Schnittkante in Form und tippe auf ein Auge, um den Ausdruck zu ändern.',
      'Arrastra las tijeras. Los puntos tocados se vuelven verdes. Puedes parar y seguir. Arrastra el borde para retocarlo o toca un ojo para cambiar la expresión.',
      'Arraste a tesoura. Os pontos tocados ficam verdes. Pode parar e continuar. Ajuste a borda e toque no olho para mudar a expressão.',
      "Di chuyển chiếc kéo qua từng chấm để chấm chuyển xanh. Bạn có thể thả tay rồi cắt tiếp. Khi xong, kéo mép vừa cắt để sửa nét hoặc chạm vào mắt để đổi nét mặt.",
      "Makası sürükle. Üzerinden geçtiğin noktalar yeşile döner. Bırakıp kaldığın yerden devam edebilirsin. Sonra kesik kenarı çekerek şekli düzelt, ifadeyi değiştirmek için göze dokun.",
      "Seret gunting melewati titik agar warnanya menjadi hijau. Kamu bisa melepas lalu melanjutkan potongan. Setelah selesai, geser tepi potongan untuk mengubah bentuk dan ketuk mata untuk mengganti ekspresi.",
      "拖曳剪刀，碰到的圓點會變綠。鬆手後可以接著剪。剪完拖曳切邊修形，點眼睛切換表情。",
      "Ведите ножницы через точки, чтобы они стали зелёными. Можно отпустить и продолжить с места разреза. Затем потяните за край бумаги, чтобы поправить силуэт, или коснитесь глаза, чтобы изменить выражение мордочки.",
      "Trascina le forbici sui puntini per farli diventare verdi. Puoi fermarti e riprendere dal taglio. Alla fine trascina il bordo per ritoccare il profilo o tocca un occhio per cambiare espressione.",
    ],
    cut: [
      '从上面的小剪刀往下拖，穿过圆点。',
      'Drag the scissors down through the dots.',
      'はさみを下へ引き、丸を通ろう。',
      '가위를 아래로 끌어 점을 지나세요.',
      'Glissez vers le bas à travers les points.',
      'Ziehe die Schere durch die Punkte nach unten.',
      'Baja las tijeras por los puntos.',
      'Puxe a tesoura para baixo pelos pontos.',
      "Kéo chiếc kéo từ trên xuống qua các chấm tròn.",
      "Yukarıdaki makası noktalardan geçirerek aşağı çek.",
      "Seret gunting dari atas ke bawah melewati titik.",
      "從上面的小剪刀往下拖，穿過圓點。",
      "Ведите ножницы сверху вниз через точки.",
      "Trascina le forbici dall’alto in basso passando per i puntini.",
    ],
    edit: [
      '拖动鼻尖或眼睛，点眼睛换表情。',
      'Drag the nose or eyes. Tap the eyes to blink.',
      '鼻や目を動かそう。目をタップするとウィンク。',
      '코나 눈을 끄세요. 눈을 누르면 깜빡여요.',
      'Déplacez le nez ou les yeux. Touchez un œil pour le fermer.',
      'Verschiebe Nase oder Augen. Tippe aufs Auge zum Blinzeln.',
      'Mueve la nariz o los ojos. Toca un ojo para cerrarlo.',
      'Mova o nariz ou os olhos. Toque no olho para piscar.',
      "Kéo chóp mũi hoặc mắt. Chạm vào mắt để đổi nét mặt.",
      "Burun ucunu ya da gözü sürükle. İfadeyi değiştirmek için göze dokun.",
      "Geser ujung hidung atau mata. Ketuk mata untuk mengubah ekspresi.",
      "拖曳鼻尖或眼睛，點眼睛換表情。",
      "Потяните за нос или глаз. Коснитесь глаза, чтобы изменить выражение.",
      "Sposta il naso o gli occhi. Tocca un occhio per cambiare espressione.",
    ],
    join: ['合拢', 'Join', '合わせる', '합치기', 'Réunir', 'Zusammen', 'Unir', 'Juntar', "Khép lại", "Birleştir", "Satukan", "合攏", "Сдвинуть", "Riunisci"],
    open: ['分开', 'Open', '開く', '펼치기', 'Ouvrir', 'Öffnen', 'Separar', 'Separar', "Tách ra", "Ayır", "Pisahkan", "分開", "Раздвинуть", "Separa"],
    miss: [
      '合拢纸片，拖切边靠近剩下的圆点。',
      'Join the paper and drag the edge toward the other dots.',
      '紙を合わせて、縁を残りの丸へ引こう。',
      '종이를 합쳐 가장자리를 남은 점에 맞추세요.',
      'Réunissez le papier et tirez le bord vers les points restants.',
      'Füge das Papier zusammen und ziehe den Rand zu den übrigen Punkten.',
      'Une el papel y ajusta el borde a los puntos que faltan.',
      'Junte o papel e ajuste a borda aos pontos restantes.',
      "Khép hai mảnh giấy rồi kéo mép cắt sát các chấm còn lại.",
      "İki parçayı birleştirip kesik kenarı kalan noktalara çek.",
      "Satukan kertas lalu geser tepi potongan ke titik yang tersisa.",
      "合攏紙片，拖切邊靠近剩下的圓點。",
      "Сдвиньте половинки и подтяните край разреза к оставшимся точкам.",
      "Riunisci le due metà e avvicina il bordo ai puntini rimasti.",
    ],
    freeTip: [
      '从剪刀往下画一条喜欢的轮廓。',
      'Draw a profile down from the scissors.',
      'はさみから下へ好きな輪郭を描こう。',
      '가위에서 아래로 윤곽을 그리세요.',
      'Dessinez un profil depuis les ciseaux.',
      'Zeichne von der Schere aus eine Kontur nach unten.',
      'Dibuja el perfil desde las tijeras hacia abajo.',
      'Desenhe o perfil da tesoura para baixo.',
      "Bắt đầu từ chiếc kéo và vẽ một đường viền tùy ý xuống dưới.",
      "Makastan başlayıp aşağı doğru istediğin şekli çiz.",
      "Mulai dari gunting, gambar garis sesukamu ke bawah.",
      "從剪刀往下畫一條喜歡的輪廓。",
      "Начните у ножниц и проведите вниз любой контур.",
      "Parti dalle forbici e disegna verso il basso il profilo che preferisci.",
    ],
    regular: ['主线', 'Main', '本編', '기본', 'Base', 'Basis', 'Normal', 'Normal', "Màn chính", "Ana oyun", "Utama", "主線", "Основные", "Principali"],
    revise: [
      '打开副本',
      'Edit a copy',
      '複製して編集',
      '사본 열기',
      'Modifier une copie',
      'Kopie bearbeiten',
      'Editar copia',
      'Editar cópia',
      "Sửa bản sao",
      "Kopyayı düzenle",
      "Edit salinan",
      "開啟副本",
      "Изменить копию",
      "Modifica una copia",
    ],
    guide2: ['参考', 'Guide', '見本', '참고', 'Modèle', 'Vorlage', 'Modelo', 'Modelo', "Mẫu", "Örnek", "Contoh", "參考", "Образец", "Modello"],
    exit: ['返回', 'Back', '戻る', '뒤로', 'Retour', 'Zurück', 'Volver', 'Voltar', "Về", "Geri", "Kembali", "返回", "Назад", "Indietro"],
    test: ['试一试', 'Test', '試す', '시험', 'Essai', 'Test', 'Probar', 'Testar', "Thử", "Dene", "Uji", "試一試", "Проверить", "Prova"],
    branch: ['镂花面具', 'Masks', '切り絵', '가면', 'Masques', 'Masken', 'Máscaras', 'Máscaras', "Mặt nạ giấy", "Desenli maske", "Topeng ukir", "鏤花面具", "Ажурные маски", "Maschere"],
    rules: [
      '先穿过圆点剪开纸面，再选花样，在左脸点出虚线里的花，右脸会对称镂空。错了再点一下取下。也可在自由创作里剪自己的花纹。',
      'Cut through the dots. Choose a punch and tap the outlined shapes on the left cheek. The right mirrors each cut. Tap again to remove. Make your own in free play.',
      '点を通って切り、型を選んで左の点線に穴を開けよう。右にも写ります。再タップで消去。自由制作で模様を作れます。',
      '점을 따라 자르고 무늬를 골라 왼쪽 볼에 찍어요. 오른쪽에도 비쳐요. 다시 누르면 지워요. 자유 창작도 가능해요.',
      'Découpez par les points, choisissez le poinçon et touchez les formes à gauche. La droite suit. Retouchez pour effacer. Créez en mode libre.',
      'Schneide durch die Punkte. Wähle eine Form und tippe links auf die Konturen. Rechts spiegelt mit. Erneut tippen löscht. Eigene Muster im freien Spiel.',
      'Corta por los puntos, elige un molde y toca los contornos izquierdos. Se refleja a la derecha. Toca de nuevo para borrar. Crea en modo libre.',
      'Corte pelos pontos. Escolha um molde e toque nos contornos da esquerda. O outro lado acompanha. Toque de novo para apagar. Crie no modo livre.',
      "Cắt qua các chấm rồi chọn khuôn. Chạm vào nét đứt trên má trái để đục cùng một hình trên cả hai má. Chạm lại với cùng khuôn để bỏ hình. Bạn cũng có thể tự tạo hoa văn khi chơi tự do.",
      "Noktalardan geçerek kes ve bir kalıp seç. Soldaki kesikli şekle dokununca sağda da aynı desen açılır. Aynı kalıpla tekrar dokunarak deseni kaldır. Serbest tasarımda kendi desenini oluştur.",
      "Gunting melewati semua titik lalu pilih pola. Ketuk garis putus-putus di wajah kiri untuk melubangi kedua sisi secara simetris. Ketuk lagi dengan pola yang sama untuk menghapusnya. Buat pola sendiri di mode bebas.",
      "先穿過圓點剪開紙面，再選花樣，在左臉點出虛線裡的花，右臉會對稱鏤空。錯了再點一下取下。也可在自由創作裡剪自己的花紋。",
      "Разрежьте бумагу по точкам и выберите форму. Коснитесь пунктира слева, чтобы вырезать узор сразу с обеих сторон. Коснитесь той же формой ещё раз, чтобы убрать его. В свободном режиме придумайте свой узор.",
      "Taglia passando per i punti e scegli uno stampo. Tocca il tratteggio sul musetto sinistro per ritagliare lo stesso motivo su entrambi i lati. Ripeti con lo stesso stampo per rimuoverlo. In modalità libera puoi inventare un motivo.",
    ],
    punch: ['镂花', 'Punch', '型抜き', '찍기', 'Percer', 'Stanzen', 'Troquel', 'Furar', "Đục hình", "Desen kes", "Lubangi", "鏤花", "Вырезать", "Intaglia"],
    tapStamp: [
      '点左脸虚线镂花，点工具换花样。',
      'Tap a dashed shape on the left. Change punch below.',
      '左の点線をタップ。下で型を変更。',
      '왼쪽 점선을 눌러요. 아래에서 무늬를 바꿔요.',
      'Touchez les pointillés à gauche. Changez de poinçon en bas.',
      'Tippe links auf die Kontur. Wechsle unten die Form.',
      'Toca el contorno izquierdo. Cambia el molde abajo.',
      'Toque no contorno esquerdo. Troque o molde abaixo.',
      "Chạm vào nét đứt bên trái để đục hình. Đổi khuôn ở dưới.",
      "Soldaki kesikli şekle dokun. Kalıbı alttan değiştir.",
      "Ketuk pola putus-putus di kiri. Ganti pola di bawah.",
      "點左臉虛線鏤花，點工具換花樣。",
      "Коснитесь пунктира слева. Меняйте форму внизу.",
      "Tocca il tratteggio a sinistra. Cambia stampo in basso.",
    ],
    showMask: [
      '两边花纹都亮了。可以调眼睛和表情。',
      'Both cheeks match. Try moving the eyes.',
      '両側の模様が完成。目も動かせます。',
      '양쪽이 맞아요. 눈도 옮겨 보세요.',
      'Motifs accordés. Déplacez les yeux.',
      'Beide Seiten passen. Verschiebe die Augen.',
      'Ambos lados coinciden. Mueve los ojos.',
      'Os lados combinam. Mova os olhos.',
      "Hai bên đã khớp. Giờ bạn có thể chỉnh mắt và nét mặt.",
      "İki desen de hazır. Şimdi gözleri ve ifadeyi ayarla.",
      "Kedua pola sudah cocok. Atur mata dan ekspresinya.",
      "兩邊花紋都亮了。可以調眼睛和表情。",
      "Узоры готовы. Теперь можно поправить глаза и выражение.",
      "I motivi sono pronti. Ora puoi regolare gli occhi e l’espressione.",
    ],
    p0: ['花瓣', 'Petal', '花びら', '꽃잎', 'Pétale', 'Blatt', 'Pétalo', 'Pétala', "Cánh hoa", "Taç yaprak", "Kelopak", "花瓣", "Лепесток", "Petalo"],
    p1: ['星星', 'Star', '星', '별', 'Étoile', 'Stern', 'Estrella', 'Estrela', "Ngôi sao", "Yıldız", "Bintang", "星星", "Звезда", "Stella"],
    p2: ['爱心', 'Heart', 'ハート', '하트', 'Cœur', 'Herz', 'Corazón', 'Coração', "Trái tim", "Kalp", "Hati", "愛心", "Сердце", "Cuore"],
    p3: ['雪花', 'Snow', '雪', '눈꽃', 'Neige', 'Schnee', 'Nieve', 'Neve', "Bông tuyết", "Kar tanesi", "Keping salju", "雪花", "Снежинка", "Fiocco"],
    ears: [
      '点耳朵换造型。点脸颊镂花，按住拖动调大小和角度。',
      'Tap ears to restyle. Press a cheek and drag to size and turn the cutout.',
      '耳をタップして変更。頬からドラッグして型の大きさと角度を調整。',
      '귀를 눌러 바꿔요. 볼을 누르고 끌어 크기와 각도를 맞춰요.',
      'Touchez les oreilles. Glissez sur la joue pour tourner et agrandir.',
      'Tippe auf die Ohren. Ziehe auf der Wange für Größe und Winkel.',
      'Toca las orejas. Arrastra en la mejilla para girar y cambiar tamaño.',
      'Toque nas orelhas. Arraste na bochecha para girar e redimensionar.',
      "Chạm tai để đổi kiểu, chạm má để đục hình. Nhấn giữ và kéo để chỉnh cỡ và góc.",
      "Kulaklara dokunarak şekli değiştir. Yanağa dokunarak desen aç. Boyut ve açı için basılı tutup sürükle.",
      "Ketuk telinga untuk mengubah bentuk dan pipi untuk melubangi. Tahan dan seret untuk mengatur ukuran dan sudut.",
      "點耳朵換造型。點臉頰鏤花，按住拖曳調大小和角度。",
      "Коснитесь уха, чтобы сменить его форму, а щеки — чтобы вырезать узор. Потяните, чтобы изменить размер и наклон.",
      "Tocca le orecchie per cambiarle o la guancia per intagliare. Tieni premuto e trascina per regolare dimensioni e angolo.",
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
    C = canvas.getContext('2d'),
    sheet = $('sheet'),
    dialog = $('dialog');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)'),
    W = 480,
    H = 460;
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
  function scissors(x, y, scale = 1, turn = 0) {
    at(
      x,
      y,
      () => {
        path('M-22 -47Q-22 -60 -13 -44L16 20L8 24Z', '#b4c7cc');
        path('M22 -47Q19 -58 14 -46L-15 20L-8 24Z', '#dfebdf');
        line('M16 -35L5 -10', white, 2);
        circle(0, 0, 5, gold);
        for (const k of [-1, 1])
          at(
            k * 17,
            30,
            () => {
              ellipse(0, 0, 12, 16, k > 0 ? '#cb7c59' : '#e19c65', ink);
              ellipse(0, 0, 7, 10, white, ink, 1.4);
            },
            -k * 0.42,
          );
      },
      turn,
      scale,
    );
  }
  const session = window.BooplandAtelierSession({
    slug, count, extraCount, colors: palette.length,
    key: 'boopland:' + slug + ':v1',
    storage: () => F?.storage ?? window.BooplandStorage ?? localStorage,
  });
  const { book } = session;
  let blocked = false;
  let special = !!book.draft?.special,
    level = F?.pick(count) ?? clamp(book.level | 0, 0, count - 1),
    free = false,
    S,
    U = {},
    history = [],
    future = [],
    beforeChange = null,
    active = null,
    stamp = 0,
    view = null,
    paintOnly = false;
  let tools = [],
    lastFlash = '',
    until = 0,
    force = false,
    pending = 0,
    drawScale = 1,
    currentFrame = 0;
  const now = () => performance.now();
  function persist(passive = false) {
    if (!S || active !== null) return;
    if (beforeChange) {
      if ((free && beforeChange[2] !== level) ||
          beforeChange[1] !== paletteIndex || JSON.stringify(beforeChange[0]) !== JSON.stringify(S)) {
        history.push(beforeChange);
        if (history.length > 48) history.shift();
        future.length = 0;
      }
      beforeChange = null;
    }
    const draft = { level, free, special, S: clone(S), paletteIndex };
    blocked = !session.save(draft, history, future, passive);
  }
  // A free drawing can be based on a different board than a saved copy.
  function checkpoint() {
    return free ? [clone(S), paletteIndex, level] : [clone(S), paletteIndex];
  }
  function remember() {
    beforeChange ??= checkpoint();
  }
  function resume() {
    U = {};
    keys.reset();
    if (app.resume) app.resume();
  }
  function travel(from, to) {
    if (active !== null || !from.length || dialog.open) return;
    to.push(checkpoint());
    const entry = from.pop();
    [S, paletteIndex] = entry;
    if (free && entry.length === 3) level = entry[2];
    lastFlash = '';
    resume();
    commit();
  }
  function refresh() {
    if (!S) return;
    document.title = t('title');
    $('pick').textContent =
      (free
        ? t('free')
        : (special ? '✧ ' : t('menu') + ' ') + (level + 1) + ' / ' + (special ? extraCount : count)) + ' ▾';
    $('branch').textContent = special ? t('regular') : '✦ ' + t('branch');
    $('points').textContent = free ? '✧' : stars((special ? book.extra : book.stars)[level] || 0);
    const note = F?.saveNote || (blocked ? window.BooplandI18n.t('common.sessionOnly') : '');
    if ($('session').textContent !== note) $('session').textContent = note;
    canvas.setAttribute('aria-description', t('keys'));
    $('tip').textContent = lastFlash && now() < until ? t(lastFlash) : app.tip();
    $('progress').textContent = app.status?.() || '';
    $('undo').disabled = !history.length;
    $('redo').disabled = !future.length;
    $('main').textContent = t(app.button?.() || 'done');
    tools = app.tools?.() || [];
    const wrap = $('extras');
    if (wrap.children.length !== tools.length)
      wrap.replaceChildren(...tools.map((_, i) => button('', () => { if (active === null) tools[i]?.[1](); })));
    tools.forEach(([key, _, on, disabled], i) => {
      let b = wrap.children[i];
      b.textContent = t(key);
      b.className = on ? 'on' : '';
      b.disabled = !!disabled;
    });
  }
  function flash(key, ms = 2300) {
    lastFlash = key;
    until = now() + ms;
    refresh();
    setTimeout(() => {
      if (now() >= until) refresh();
    }, ms + 25);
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
  function cycle() {
    mutate(() => (paletteIndex = (paletteIndex + 1) % palette.length));
  }
  function start(i, blank, variant, item) {
    session.sync();
    const prior = session.page(i, variant, blank);
    special = variant && !blank;
    free = blank;
    level = prior?.draft.level ?? i;
    active = beforeChange = null;
    history = prior ? clone(prior.trail) : [];
    future = prior ? clone(prior.redo) : [];
    lastFlash = '';
    paletteIndex = prior?.draft.paletteIndex ?? level % palette.length;
    S = prior ? clone(prior.draft.S) : app.init();
    if (item) {
      remember();
      level = item.level;
      S = clone(item.S);
      paletteIndex = item.paletteIndex;
    }
    resume();
    commit();
  }
  function reset() {
    if (active !== null) return;
    remember();
    lastFlash = '';
    paletteIndex = level % palette.length;
    S = app.init();
    resume();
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
  function eventPoint(e) {
    const b = canvas.getBoundingClientRect();
    return {
      x: clamp(((e.clientX - b.left) * W) / b.width, 0, W),
      y: clamp(((e.clientY - b.top) * H) / b.height, 0, H),
    };
  }
  // Roll back only the unfinished gesture. The undo and redo stacks belong
  // to earlier completed edits and must survive cancellation and tab changes.
  function abortGesture() {
    if (active === null) return false;
    const id = active;
    active = null;
    if (beforeChange) [S, paletteIndex] = beforeChange;
    beforeChange = null;
    lastFlash = '';
    if (id >= 0 && canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id);
    resume();
    refresh();
    request();
    return true;
  }
  function handle(e) {
    if (e.type === 'pointerdown') {
      if (e.button !== 0 || active !== null || dialog.open || app.busy?.()) return;
      canvas.setPointerCapture(e.pointerId);
      active = e.pointerId;
      lastFlash = '';
      remember();
      const { x, y } = eventPoint(e);
      app.down?.(x, y);
    } else if (active === e.pointerId) {
      if (e.type === 'pointercancel' || e.type === 'lostpointercapture') return abortGesture();
      const { x, y } = eventPoint(e);
      if (e.type === 'pointermove') app.move?.(x, y);
      else {
        active = null;
        app.up?.(x, y, false);
        persist();
      }
    } else return;
    refresh();
    request();
  }
  window.addEventListener('blur', abortGesture);
  window.addEventListener('pagehide', abortGesture);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) abortGesture();
  });
  for (const name of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel', 'lostpointercapture'])
    canvas.addEventListener(name, handle);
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
      if (active === null) fn();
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
    sheet.replaceChildren();
    dialog.classList.toggle('help', redraw === help);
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
    const body = element('div', '', 'instructions');
    body.tabIndex = 0;
    body.setAttribute('role', 'region');
    body.setAttribute('aria-label', t('help'));
    body.append(element('p', t('desc')), element('p', t('guide')));
    if (text.extra) body.append(element('p', t('extra')));
    body.append(element('h2', t('branch')), element('p', t('rules')), element('p', t('keys'), 'keys'));
    sheet.append(body, button(t('resume'), close, 'prime'));
    if (reading) body.focus({ preventScroll: true });
    body.scrollTop = progress * (body.scrollHeight - body.clientHeight);
  }
  function visit(i, variant, blank = false) {
    if (i !== level || variant !== special || blank !== free) start(i, blank, variant);
  }
  function menu(variant = special) {
    session.sync();
    const refreshMenu = () => menu(variant);
    panel(t(variant ? 'branch' : 'menu'), refreshMenu);
    const toggle = button(variant ? t('regular') : '✦ ' + t('branch'), () => menu(!variant), 'on');
    toggle.id = 'switch';
    sheet.append(toggle);
    if (variant) sheet.append(element('p', t('rules')));
    const grid = element('div', '', 'grid');
    for (let i = 0; i < (variant ? extraCount : count); i++) {
      let b = button(
        String(i + 1),
        () => {
          close();
          visit(i, variant);
        },
        i === level && !free && special === variant ? 'on' : '',
      );
      if (i === level && !free && special === variant) b.setAttribute('aria-current', 'true');
      if (story && !variant && i && !book.stars[i - 1]) b.disabled = true;
      const score = (variant ? book.extra : book.stars)[i] || 0;
      const page = session.page(i, variant, false);
      if (!score && (page?.trail.length || page?.redo.length)) {
        b.classList.add('draft');
        b.title = t('resume');
        b.setAttribute('aria-label', t('resume') + ' · ' + (i + 1));
      }
      b.append(element('small', stars(score)));
      grid.append(b);
    }
    sheet.append(grid);
    grid.querySelector('.on')?.scrollIntoView({ block: 'nearest' });
    if (!story)
      sheet.append(
        button(
          t('free'),
          () => {
            close();
            visit(level, false, true);
          },
          'free',
        ),
      );
  }
  function imageOf(code, item) {
    const before = [S, U, paletteIndex, level, free, drawScale, special],
      origWidth = canvas.width,
      origHeight = canvas.height;
    if (item) {
      S = item.S;
      U = {};
      paletteIndex = item.paletteIndex;
      level = item.level;
      free = item.free;
      special = !!item.special;
    }
    const large = code === 'full',
      temp = document.createElement('canvas'),
      ctx = temp.getContext('2d');
    temp.width = large ? 1440 : code === 'thumb' ? 300 : 720;
    temp.height = (temp.width * H) / W;
    ctx.fillStyle = '#fcf2df';
    ctx.fillRect(0, 0, temp.width, temp.height);
    if (large && canvas.width < temp.width) {
      canvas.width = temp.width;
      canvas.height = temp.height;
      drawScale = temp.width / W;
    }
    paintOnly = true;
    draw();
    ctx.drawImage(canvas, 0, 0, temp.width, temp.height);
    if (canvas.width !== origWidth) {
      canvas.width = origWidth;
      canvas.height = origHeight;
    }
    paintOnly = false;
    [S, U, paletteIndex, level, free, drawScale, special] = before;
    draw();
    return temp.toDataURL(large ? 'image/png' : 'image/webp', 0.87);
  }
  function pict(src) {
    const i = element('img');
    i.src = src;
    i.alt = t('title');
    return i;
  }
  function download(item) {
    const a = element('a');
    a.download = slug + '-' + Date.now() + '.png';
    a.href = imageOf('full', item);
    a.click();
  }
  function addWork() {
    const item = { S: clone(S), level, free, special, paletteIndex };
    if (JSON.stringify(book.list[0]) !== JSON.stringify(item)) book.list.unshift(item);
    book.list.length = min(book.list.length, 12);
    persist();
  }
  function album() {
    session.sync();
    panel(t('album'), album);
    const list = element('div', '', 'gallery');
    book.list.forEach((item, j) => {
      const btn = button('', () => inspect(j));
      btn.append(
        pict(imageOf('thumb', item)),
        element('small', item.free ? t('free') : (item.special ? '✦ ' : '') + String(item.level + 1)),
      );
      list.append(btn);
    });
    app.shelf?.();
    sheet.append(element('p', book.list.length ? t('recent') : t('empty')), list);
    if (book.list.length && app.exhibit)
      sheet.append(
        button(
          t('exhibit'),
          () => {
            close();
            app.exhibit();
            request();
            refresh();
          },
          'prime',
        ),
      );
  }
  function inspect(j) {
    const item = book.list[j];
    panel(t('album'), () => inspect(j));
    const reopen = button(
      t('revise'),
      () => {
        close();
        start(item.level, item.free, !!item.special, item);
      },
      'on',
    );
    reopen.id = 'revise';
    sheet.append(
      pict(imageOf('show', item)),
      button(t('download'), () => download(item), 'prime'),
      ...(app.tag?.(item, j) || []),
      reopen,
      button(t('album'), album),
    );
  }
  function finished(score, detail, kept = false) {
    const targets = special ? book.extra : book.stars,
      limit = special ? extraCount : count;
    if (score && !free) targets[level] = max(score, targets[level] || 0);
    if (story && score && !kept) {
      addWork();
      kept = true;
    }
    commit();
    const last = !free && score && Object.keys(targets).length === limit;
    panel(t(free ? 'done' : !score ? 'again' : last ? 'all' : 'complete'), () =>
      finished(score, detail, kept),
    );
    if (!free) sheet.append(element('div', stars(score), 'stars'));
    sheet.append(pict(imageOf('show')));
    if (app.feedback?.()) sheet.append(element('p', app.feedback()));
    if (detail) sheet.append(element('p', t(detail)));
    const hold = button(t(kept ? 'saved' : 'save'), () => {
      addWork();
      finished(score, detail, true);
    });
    hold.disabled = kept;
    if (!story || score)
      sheet.append(
        row(
          hold,
          button(t('download'), () => download()),
        ),
      );
    if (kept && (blocked || F)) sheet.append(element('small', t('local')));
    const again = button(t('back'), close);
    let next = button(
      t(free ? 'retry' : last && level === limit - 1 ? 'menu' : 'next'),
      () => {
        if (!free && last && level === limit - 1) return menu();
        close();
        if (free) reset();
        else visit((level + 1) % limit, special);
      },
      'prime',
    );
    sheet.append(score || free ? row(again, next) : button(t('back'), close, 'prime'));
  }
  const app = (() => {
    const top = 108,
      bottom = 369,
      mid = 240;
    const sample = i => [S.x[i], top + 3 * i],
      current = () => sample(S.n);
    const aims = () =>
      free
        ? []
        : range(2 + Math.floor(level / 3), i => {
            const n = 2 + Math.floor(level / 3),
              j = round(((i + 1) * 87) / (n + 1));
            return [
              mid + (i % 2 ? 1 : -1) * (level % 2 === 1 ? -1 : 1) * (24 + ((level * 5 + i * 11) % 27)),
              top + j * 3,
              j,
            ];
          });
    const hits = () => aims().filter(([x, y, i]) => S.n >= i && abs(S.x[i] - x) < 21).length;
    function advance(x, y) {
      const maxI = clamp(round((y - top) / 3), S.n, 87),
        n = S.n,
        p = S.x[n];
      for (let i = n + 1; i <= maxI; i++) S.x[i] = clamp(p + ((x - p) * (i - n)) / (maxI - n), 171, 309);
      S.n = maxI;
      if (S.n === 87 && !S.complete) {
        S.complete = true;
        S.split = true;
        U.opening = now();
      }
    }
    function trace(x, y) {
      // Require deliberate upward travel near the seam. Touching the handles
      // above the cutting point to resume a paused cut must not undo it.
      const j = clamp(round((y - top) / 3), 0, S.n);
      if (y < U.high - 12 && j < S.n && abs(x - S.x[j]) < 43) {
        U.old ??= S.x.slice();
        S.n = j;
        S.x.length = j + 1;
        U.high = y;
      } else if (y > current()[1]) {
        advance(x, y);
        U.high = y;
      }
    }
    function adjust(x, y) {
      if (U.eye >= 0) {
        let i = U.eye;
        S.eyes[i] = [clamp(x - (i ? 1 : -1) * U.gap, i ? 317 : 101, i ? 376 : 164), clamp(y, 155, 256)];
      } else {
        const j = clamp(round((y - top) / 3), 1, 86);
        for (let i = max(1, j - 11); i <= min(j + 11, 87); i++) {
          const a = (1 + cos(((i - j) * pi) / 12)) / 2;
          S.x[i] = clamp(S.x[i] * (1 - a) + (x - U.edge) * a, 171, 309);
        }
      }
    }
    function leaf(i, k = (level + i) % 3) {
      const c = hues()[i];
      if (k === 1) {
        path('M78 170 C52 48 84 9 112 32 Q135 49 132 123 L161 91 Q177 34 196 47 C228 68 172 144 158 169Z', c);
        path('M91 116 Q75 46 94 48 Q110 43 113 115M150 121Q194 43 193 74L170 127', '#f1c5ad', null);
      } else if (k === 0) {
        path('M63 187 Q32 68 47 58 Q64 53 143 112 L179 124 L175 141Z', c);
        path('M74 152L58 79Q94 93 123 125Z', '#f2b498', null);
        line('M68 102L79 119M77 99L89 118', '#f9d0a9', 2);
      } else {
        circle(91, 119, 60, c);
        circle(91, 118, 40, '#ca8b70', '#a26b53', 1.4);
        line('M60 108Q88 67 121 108', '#ffdab3', 4);
      }
    }
    // Reversible paper punches. Each hole is registered in local face coordinates.
    const holes = [
      'M0 15C-8 4 -23 -7 -6 -15Q16 -10 0 15Z',
      'M0 -15L4 -5L15 -5L7 2L9 13L0 7L-9 13L-7 2L-15 -5L-4 -5Z',
      'M0 13C-27 -5 -9 -19 0 -8C9 -19 27 -5 0 13Z',
      'M0 -14L5 -7L12 -7L10 0L13 7L5 7L0 14L-5 7L-13 7L-10 0L-13 -7L-5 -7Z',
    ];
    const points = [
      [103, 157],
      [148, 146],
      [109, 295],
      [145, 325],
      [94, 211],
      [126, 247],
    ];
    const patterns = [
      [0, 2],
      [1, 3],
      [0, 3, 4],
      [1, 2, 5],
      [0, 1, 3],
      [0, 2, 4, 5],
      [1, 2, 3, 4],
      [0, 1, 2, 5],
      [0, 1, 3, 4, 5],
      [0, 1, 2, 3, 4],
      [0, 2, 3, 4, 5],
      [0, 1, 2, 3, 4, 5],
    ];
    function stencil() {
      return !special
        ? []
        : patterns[level].map((j, i) => [...points[j], (level * 3 + i + (i > 2 ? 1 : 0)) % 4]);
    }
    const filled = ([x, y, k]) => (S.marks || []).some(([a, b, t]) => dist(a, b, x, y) < 18 && t === k);
    const stampCount = () => stencil().filter(filled).length;
    function cutout(x, y, k, ghost = false, tilt = 0, scale = 1) {
      at(
        x,
        y,
        () => {
          if (ghost) {
            path(holes[k], '#fffce25e', null);
            line(holes[k], S.die === k ? '#354f40' : '#6d493d', 2, [3, 3]);
          } else {
            path(holes[k], '#fcf2df', ink, 2);
            line(
              k === 0 ? 'M-2 6Q-3 0 1 -5' : k === 3 ? 'M0 7V-6M-5 -3L5 3M-5 3L5 -3' : 'M-8 -3L-3 -6',
              '#c59b65',
              1.5,
            );
          }
        },
        (k === 0 ? 0.5 : 0) + tilt,
        scale,
      );
    }
    function faceDetail(i) {
      for (const [x, y, k, angle, size] of S.marks || []) cutout(x, y, k, false, angle, size);
      if (!paintOnly && special && S.complete && S.split) {
        for (const p of stencil()) if (!filled(p)) cutout(...p, true);
      }
    }
    function pierce(x, y) {
      const q = min(x, 480 - x) + 25;
      if (q < 65 || q > 175 || y < 121 || y > 347) return false;
      // A mirrored punch must leave both independently positioned eyes intact.
      if (!special && (dist(q, y, ...S.eyes[0]) < 27 || dist(480 - q, y, ...S.eyes[1]) < 27)) return false;
      const target = stencil().find(([a, b]) => dist(a, b, q, y) < 24);
      const a = target ? target[0] : round(q),
        b = target ? target[1] : round(y);
      if (special && !target) return false;
      S.marks ??= [];
      let old = S.marks.findIndex(([X, Y]) => dist(X, Y, a, b) < 20);
      if (old >= 0) {
        let [removed] = S.marks.splice(old, 1);
        if (removed[2] === S.die) return true;
      }
      if (S.marks.length < 34) {
        S.marks.push([a, b, S.die]);
        if (free) U.turn = { x, y };
      }
      U.spark = [a, b];
      U.touch = now();
      if (target && target[2] === S.die) S.die = stencil().find(p => !filled(p))?.[2] ?? S.die;
      return true;
    }
    function crown(i) {
      const k = ((special ? level + 2 * i : (level + i) % 3) + (S.crowns?.[i] || 0)) % 6,
        c = hues()[i];
      if (k < 3) return leaf(i, k);
      if (k === 3) {
        path('M83 152Q17 109 46 62Q104 65 140 123Z', c);
        path('M83 118L58 78L117 115', '#fff2bf', ink, 1.7);
        line('M152 124Q148 88 161 47M154 76Q181 72 186 52M155 99Q129 78 135 56', ink, 11);
        line('M152 124Q148 88 161 47M154 76Q181 72 186 52M155 99Q129 78 135 56', '#cb9665', 7);
      } else if (k === 4) {
        path('M53 158Q24 44 76 41Q140 26 147 142Z', c);
        path('M68 132Q45 71 80 61Q113 47 121 129Z', '#ffd1ae', ink, 1.6);
        flower(86, 79, 0.92, '#fff3c4');
      } else {
        path('M74 142Q109 12 195 37Q136 48 151 117Z', '#edbc73', ink, 2.4);
        for (const [x, y, z] of [
          [89, 99, 40],
          [104, 76, 30],
          [128, 53, 19],
        ])
          line('M' + x + ' ' + y + 'l' + z + ' 10', '#986b42', 2);
        path('M77 156Q24 121 32 84Q71 84 113 142Z', c, ink);
      }
    }

    function draw() {
      const spread = paintOnly || S.split ? 1 : 0,
        offset =
          spread *
          25 *
          (reduce.matches || paintOnly || !U.opening ? 1 : clamp((now() - U.opening) / 320, 0, 1));
      const arr = range(88, i =>
        i <= S.n ? sample(i) : [S.x[S.n] + ((mid - S.x[S.n]) * (i - S.n)) / (87 - S.n), top + 3 * i],
      );
      // Rounded snips retain the user's route and take the corners off sudden turns.
      if (S.complete) {
        const a = arr.map(p => p[0]);
        for (let i = 1; i < 87; i++) {
          let d = min(5, i, 87 - i),
            sum = 0;
          for (let j = -d; j <= d; j++) sum += a[i + j] * (1 + d - abs(j));
          arr[i][0] = sum / (d + 1) ** 2;
        }
      }
      for (let i = 0; i <= 1; i++) {
        at(
          i ? 480 + offset : -offset,
          0,
          () => {
            const points = i ? arr.map(([x, y]) => [480 - x, y]) : arr;
            const main = soften(points) + ' Q105 414 69 319 Q34 266 62 167 Q83 102 158 104Z';
            at(-4, 7, () => path(main, '#76503224', null));
            if (special || free) crown(i);
            else leaf(i);
            const shape = path(main, hues()[i], ink, 2.5);
            C.save();
            C.clip(shape);
            path('M57 310Q116 279 140 291Q241 252 315 214L320 405L60 419Z', '#ffe7bd80', null);
            path('M88 392Q128 308 198 264Q250 254 324 266L303 406Z', '#fff1ce', null);
            line('M75 184Q98 116 159 115M69 198L67 207', '#fff1d296', 4);
            for (let j = 0; j < 6; j++) line('M' + (78 + 6 * j) + ' 268l6 -5', '#76502d61', 1.5);
            const [x, y] = S.eyes[i],
              ax = i ? 480 - x : x;
            ellipse(ax - 17, y + 25, 19, 11, '#d16d538c', null);
            eye(ax, y, 10, S.sleep[i], 2);
            line(`M${ax - 9} ${y - 24}q10 -7 18 -1`, ink, 2.3);
            line(S.sleep[i] ? 'M153 296q13 -10 28 -1' : 'M151 291q17 23 34 1', ink, 2.8);
            if (!i) {
              let nose = arr[41];
              ellipse(nose[0] - 3, nose[1], 12, 9, dark, null);
              dot(nose[0] - 6, nose[1] - 4, 2, white);
            }
            if (special || free) faceDetail(i);
            C.restore();
            for (let j = 0; j < 3; j++)
              line(`M86 ${258 + j * 9}q-22 ${-8 + 8 * j} -38 ${-12 + 13 * j}`, ink, 1.5);
          },
          0,
          i ? -1 : 1,
          1,
        );
      }
      if (paintOnly) return;
      if (!S.complete) {
        if (U.old && U.old.length > S.n + 1)
          line(soften(U.old.map((x, i) => [x, top + 3 * i]).slice(S.n)), '#a45c36aa', 2.3, [5, 5]);
        line(soften(arr.slice(S.n)), white, 2, [5, 7]);
        line(soften(arr.slice(0, S.n + 1)), '#fbf8ee', 8);
        line(soften(arr.slice(0, S.n + 1)), ink, 1.7);
      }
      if (!S.complete || !S.split) {
        for (const [x, y, i] of aims()) {
          if (S.n >= i && abs(S.x[i] - x) < 21) mark(x, y, true, 12);
          else {
            circle(x, y, 16, '#fffaf1c9', '#955d32', 1.7);
            dot(x, y, 5, red);
          }
        }
      }
      if (!S.complete) {
        let [x, y] = current();
        scissors(x, y - 23, 0.9, pi);
        line('M223 393L240 407L257 393', green, 4);
      } else if (S.split) {
        shine(227, 80);
        shine(242, 58, 0.55);
        if (special || free) {
          for (let j = 0; j < 4; j++)
            at(150 + j * 60, 416, () => {
              circle(
                0,
                0,
                24,
                j === S.die ? '#e1ead5' : white,
                j === S.die ? green : '#c1aa8a',
                j === S.die ? 3 : 1.7,
              );
              path(holes[j], j === S.die ? green : hues()[j % 3], ink, 1.4);
            });
          if (U.spark && now() - U.touch < 420) {
            let [x, y] = U.spark,
              f = (now() - U.touch) / 420;
            for (let a = 0; a < 4; a++)
              shine(x - 25 + 27 * cos(a * 1.58) * (1 + f), y + 27 * sin(a * 1.58) * (1 + f), 1 - f);
          }
        }
      }
    }
    return {
      init: () => ({
        marks: [],
        die: stencil()[0]?.[2] ?? 0,
        x: [240],
        n: 0,
        complete: false,
        split: false,
        eyes: [
          [142, 211],
          [338, 211],
        ],
        sleep: [false, false],
      }),
      resume() {
        S.die ??= 0;
        S.marks ??= [];
      },
      draw,
      step: () =>
        !reduce.matches && ((!!U.opening && now() - U.opening < 360) || (!!U.touch && now() - U.touch < 440)),
      cursor: () => ({ point: S.complete ? [240, 230] : current(), step: 9, fine: 3 }),
      key(k) {
        const i = Number(k) - 1;
        if (k === 'c') useTool(0);
        else if (k === 'o') useTool(tools.length - 1);
        else if ((special || free) && S.split && i >= 0 && i < 4)
          keys.playAt(150 + i * 60, 422);
        else return false;
        return true;
      },
      keyArt() {
        if ((special || free) && S.split) {
          for (let i = 0; i < 4; i++) keyMark(128 + i * 60, 441, i + 1, S.die === i);
        }
      },
      down(x, y) {
        if ((special || free) && S.split && y >= 386) {
          const j = round((x - 150) / 60);
          if (j >= 0 && j < 4) S.die = j;
          U.only = true;
          return;
        }
        remember();
        if ((special || free) && S.complete && y < 103) {
          const j = x < 240 ? 0 : 1;
          S.crowns ??= [0, 0];
          S.crowns[j] = (S.crowns[j] + 1) % 6;
          U.only = true;
          return;
        }
        if ((special || free) && S.split && pierce(x, y)) {
          U.only = true;
          return;
        }
        U.start = [x, y];
        U.draw = !S.complete;
        if (U.draw) {
          U.high = y;
          U.old = null;
          if (y < current()[1] + 50) advance(x, y);
          else {
            U.draw = false;
            U.wait = true;
            flash(free ? 'freeTip' : 'cut');
          }
        } else {
          U.eye = -1;
          U.gap = S.split ? 25 : 0;
          S.eyes.forEach(([ex, ey], i) => {
            if (dist(ex + (i ? 1 : -1) * U.gap, ey, x, y) < 32) U.eye = i;
          });
          U.edge = x < S.x[clamp(round((y - top) / 3), 0, 87)] ? -U.gap : U.gap;
        }
      },
      move(x, y) {
        if (U.turn) {
          let p = S.marks.at(-1);
          p[3] = round(Math.atan2(y - U.turn.y, x - U.turn.x) * 100) / 100;
          p[4] = clamp(dist(x, y, U.turn.x, U.turn.y) / 30, 0.58, 1.62);
          return;
        }
        if (U.wait || U.only) return;
        if (U.draw) {
          if (!S.complete) trace(x, y);
        } else adjust(x, y);
      },
      up(x, y) {
        if (U.only) {
          if (U.turn && dist(U.turn.x, U.turn.y, x, y) > 3) this.move(x, y);
          U.only = false;
          U.turn = null;
          return;
        }
        if (U.wait) {
          U.wait = false;
          return;
        }
        if (U.draw) {
          if (!S.complete && S.n < 87) trace(x, y);
          U.old = null;
        } else if (U.eye >= 0 && dist(x, y, ...U.start) < 9) {
          S.sleep[U.eye] = !S.sleep[U.eye];
        } else if (dist(x, y, ...U.start) >= 4) adjust(x, y);
      },
      tip: () =>
        t(
          !S.complete
            ? S.n ? 'backcut' : free
              ? 'freeTip'
              : 'cut'
            : !S.split && !free
              ? 'miss'
              : free && S.split
                ? 'ears'
                : special
                  ? stampCount() === stencil().length
                    ? 'showMask'
                    : 'tapStamp'
                  : 'edit',
        ),
      status: () =>
        special && S.complete && S.split
          ? '✿ ' + stampCount() + ' / ' + stencil().length
          : free
            ? round((S.n / 87) * 100) + '%'
            : hits() + ' / ' + aims().length,
      tools: () => [
        ['style', cycle],
        ...((special || free) && S.split
          ? [
              [
                'p' + S.die,
                () => {
                  S.die = (S.die + 1) % 4;
                  commit();
                },
                true,
              ],
            ]
          : []),
        [
          S.split ? 'join' : 'open',
          () =>
            mutate(() => {
              S.split = !S.split;
              U.opening = now();
            }),
          false,
          !S.complete,
        ],
      ],
      go() {
        if (!S.complete) return flash(free ? 'freeTip' : 'cut');
        if (special && stampCount() < stencil().length) return flash('tapStamp');
        let total = aims().length,
          h = hits();
        finished(free || h === total ? 3 : h >= total * 0.66 ? 2 : h ? 1 : 0, h < total ? 'miss' : '');
      },
    };
  })();
  $('pick').onclick = () => { if (active === null) menu(); };
  $('branch').onclick = () => { if (active === null) menu(!special); };
  $('help').onclick = () => { if (active === null) help(); };
  $('gallery').onclick = () => { if (active === null) album(); };
  $('undo').onclick = () => travel(history, future);
  $('redo').onclick = () => travel(future, history);
  $('reset').onclick = reset;
  const useTool = i => $('extras').children[i]?.click();
  function keyMark(x, y, key, selected = false) {
    circle(x, y, 12, selected ? ink : '#fff9e6', selected ? '#fff9e6' : ink, 1.8);
    label(x, y + 0.5, String(key), 17, selected ? '#fff9e6' : ink);
  }
  function keyRing(x, y, pressed, r = 10) {
    circle(x, y, r, null, '#fff9e6', 6);
    circle(x, y, r, null, pressed ? red : ink, 2.6);
    if (pressed) dot(x, y, 2.8, red);
  }
  const keys = window.BooplandDrawingKeys({
    app, canvas, dialog, sheet, request, view: () => view?.(),
    active: () => active, abort: abortGesture, main: $('main'),
    begin(x, y) {
      active = -1;
      lastFlash = '';
      remember();
      app.down?.(x, y);
      refresh();
      request();
    },
    finish(x, y) {
      active = null;
      app.up?.(x, y, false);
      commit();
    },
  });
  $('main').onclick = () => {
    if (active === null) {
      lastFlash = '';
      app.go();
      refresh();
      request();
    }
  };
  window.addEventListener('boopland:languagechange', () => {
    refresh();
    keys.redrawDialog();
    request();
  });
  window.addEventListener('pagehide', () => persist(true));
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) persist(true);
    else {
      stamp = 0;
      request();
    }
  });
  window.addEventListener('pageshow', () => {
    stamp = 0;
    request();
  });
  new ResizeObserver(fit).observe($('stage'));
  start(book.draft?.level ?? level, !!book.draft?.free, special);
  fit();
})();
