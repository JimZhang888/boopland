/* Boopland · paper workshop */
(() => {
  'use strict';
  const slug = 'curl-salon',
    serial = 434,
    count = 12,
    story = serial === 435;
  const extraCount = 12;
  const text = {
    curlTip:["横划剪毛，上推卷紧，下拉松卷。","Swipe across to cut, up to curl, down to loosen.","横でカット、上で巻く、下でゆるめる。","가로로 자르고 위로 말고 아래로 풀어요.","Coupe en travers, monte pour friser, descends pour lisser.","Quer schneiden, hoch aufrollen, runter lockern.","Corta de lado, sube para rizar, baja para soltar.","Corte de lado, suba para enrolar, desça para soltar.","Gạt ngang để cắt, lên để uốn, xuống để thả.","Yana kes, yukarı kıvır, aşağı aç.","Geser mendatar untuk memotong, naik untuk keriting, turun untuk melonggarkan.","橫劃剪毛，上推捲緊，下拉鬆捲。","Вбок — стриги, вверх — завей, вниз — распусти.","Taglia di lato, su per arricciare, giù per sciogliere."],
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
      '卷毛理发店',
      'The Curl Salon',
      'くるくる理髪店',
      '곱슬머리 미용실',
      'Le salon des boucles',
      'Lockensalon',
      'Peluquería de rizos',
      'Salão dos cachos',
      "Tiệm tóc xoăn",
      "Kıvırcık kuaför",
      "Salon Keriting",
      "捲毛理髮店",
      "Кудрявая парикмахерская",
      "Salone dei ricci",
    ],
    desc: [
      '给小羊驼修刘海。拉一拉看卷度，横划剪毛，等卷毛弹回去再比对客人的照片。',
      'Style an alpaca’s fringe. Stretch a curl, swipe across to snip, then match the photo after it springs back.',
      'アルパカの前髪を引いて横に切り、くるんと戻ったら写真と見比べよう。',
      '알파카 앞머리를 당겨 가로로 자르고 되돌아온 모양을 사진과 비교해요.',
      'Étirez une boucle, coupez en travers et comparez la frange de l’alpaga à sa photo.',
      'Ziehe eine Locke lang, schneide quer und vergleiche den Pony des Alpakas mit dem Foto.',
      'Estira un rizo, corta de lado y compara el flequillo de tu alpaca con la foto.',
      'Estique um cacho, corte de lado e compare a franja da alpaca com a foto.',
      "Tỉa mái cho chú lạc đà alpaca. Kéo thử một lọn, vuốt ngang để cắt rồi chờ lông xoăn co lại trước khi so với ảnh mẫu.",
      "Yavru alpakanın perçemini kes. Bukleleri çekip ne kadar uzadıklarına bak. Yana kaydırarak kes ve kıvrımlar geri gelince fotoğrafla karşılaştır.",
      "Rapikan poni alpaka. Tarik seikat bulu untuk menguji ikalnya, sapu ke samping untuk memotong, lalu tunggu ikalnya kembali sebelum membandingkan dengan foto.",
      "給小羊駝修劉海。拉一拉看卷度，橫劃剪毛，等捲毛彈回去再比對客人的照片。",
      "Подстригите чёлку альпаке. Потяните за локон, проведите поперёк, чтобы подрезать его, и сравните с фото, когда он снова завьётся.",
      "Spunta la frangia dell’alpaca. Tira un ricciolo, taglia in orizzontale e aspetta che torni su prima di confrontarlo con la foto.",
    ],
    keys: [
      "1–7 选发束，方向键移动剪刀，Shift 微调，空格开剪。Q、W、E 对应下方工具。编发时用 1–4 选发股。 回车确认，Z 撤销，Y 重做，Esc 取消。",
      "1–7 choose a lock. Move the scissors with arrows, hold Shift for precision and press Space to cut. Q, W and E use the tools below. When braiding, 1–4 pick a strand. Enter confirms. Z undoes, Y redoes and Esc cancels.",
      "1〜7で毛束、矢印でハサミを移動。Shiftで微調整、スペースで切る。Q・W・Eで下の道具を使い、編むときは1〜4で毛束を選択。 Enterで決定、Zで戻す、Yでやり直す、Escで中止。",
      "1–7로 머리카락을 고르고 방향키로 가위를 옮겨요. Shift로 미세 조정하고 스페이스로 잘라요. Q, W, E는 아래 도구예요. 땋을 때는 1–4로 가닥을 골라요. Enter로 확인, Z로 실행 취소, Y로 다시 실행, Esc로 취소해요.",
      "1–7 pour les mèches. Déplacez les ciseaux avec les flèches, Maj pour affiner, Espace pour couper. Q, W et E pour les outils du bas. Pour les tresses, 1–4 choisissent un brin. Entrée valide, Z annule, Y rétablit et Échap interrompt le geste.",
      "1–7 wählen eine Locke. Pfeile bewegen die Schere, Umschalt verfeinert, die Leertaste schneidet. Q, W und E bedienen die Werkzeuge unten. Beim Flechten wählen 1–4 die Strähnen. Enter bestätigt, Z macht rückgängig, Y stellt wieder her, Esc bricht ab.",
      "Elige un mechón con 1–7 y mueve las tijeras con las flechas. Mayús afina y Espacio corta. Q, W y E usan las herramientas de abajo. Al trenzar, elige mechones con 1–4. Intro confirma, Z deshace, Y rehace y Esc cancela.",
      "Escolha a mecha com 1–7 e mova a tesoura com as setas. Shift ajusta e Espaço corta. Q, W e E usam as ferramentas abaixo. Na trança, escolha as mechas com 1–4. Enter confirma, Z desfaz, Y refaz e Esc cancela.",
      "1–7 chọn lọn tóc. Phím mũi tên di chuyển kéo, Shift chỉnh nhẹ, phím cách để cắt. Q, W, E dùng các dụng cụ bên dưới. Khi tết tóc, dùng 1–4 chọn lọn. Enter xác nhận, Z hoàn tác, Y làm lại, Esc hủy thao tác.",
      "1–7 ile bukle seç, oklarla makası hareket ettir. Shift ince ayar yapar, boşluk tuşu keser. Q, W ve E alttaki araçları kullanır. Örerken 1–4 ile tutam seç. Enter onaylar, Z geri alır, Y yineler, Esc iptal eder.",
      "1–7 memilih ikal. Gerakkan gunting dengan panah, tahan Shift untuk langkah kecil, tekan Spasi untuk memotong. Q, W, E memakai alat di bawah. Saat mengepang, pilih helai dengan 1–4. Enter untuk konfirmasi, Z untuk urung, Y untuk ulangi, Esc untuk batal.",
      "1–7 選髮束，方向鍵移動剪刀，Shift 微調，空白鍵開剪。Q、W、E 對應下方工具。編髮時用 1–4 選髮股。 Enter 確認，Z 復原，Y 重做，Esc 取消。",
      "1–7 выбирают локон. Двигайте ножницы стрелками, Shift уменьшает шаг, пробел стрижёт. Q, W и E включают инструменты внизу. При плетении цифры 1–4 выбирают прядь. Enter подтверждает, Z отменяет, Y возвращает, Esc прерывает действие.",
      "1–7 scelgono il ricciolo. Muovi le forbici con le frecce, tieni premuto Maiusc per la precisione e taglia con la barra spaziatrice. Q, W ed E usano gli strumenti in basso. Per le trecce scegli la ciocca con 1–4. Invio conferma, Z annulla, Y ripristina ed Esc interrompe.",
    ],
    guide: [
      '下拉一绺看它能伸多长。横划剪毛，松手后卷毛会缩短。绿虚线是吹干后的目标长度，浸湿会显示蓝色下剪线。',
      'Pull down to test a lock. Swipe across to cut. Curls shrink on release. Green dashes show the dry goal. Wet hair reveals blue cutting lines.',
      '下に引くと伸び、横に払うと切れます。離すと縮みます。緑は乾いた時の目標、濡らすと青い切り線が出ます。',
      '아래로 당겨 보고 옆으로 쓸어 잘라요. 놓으면 줄어요. 녹색은 마른 목표선, 적시면 파란 절단선이 보여요.',
      'Tirez puis coupez en travers. Les boucles remontent. Vert pour la longueur sèche. Mouillez pour voir la coupe en bleu.',
      'Ziehe nach unten und schneide quer. Locken springen hoch. Grün zeigt das trockene Ziel, nass zeigt Blau die Schnittlinie.',
      'Tira hacia abajo y corta de lado. El rizo encoge. Verde indica el largo seco. Moja para ver la línea azul de corte.',
      'Puxe para baixo e corte de lado. O cacho encolhe. Verde é o alvo seco. Molhe para ver o corte em azul.',
      "Kéo lọn lông xuống để xem nó duỗi dài đến đâu. Vuốt ngang để cắt. Khi thả tay, lông sẽ co lại. Nét đứt xanh lá là độ dài lúc khô. Làm ướt để thấy đường cắt xanh dương.",
      "Bukleyi aşağı çekip ne kadar uzadığını gör. Yana kaydırıp kes. Bırakınca bukle kısalır. Yeşil kesikli çizgi kuru boyu gösterir. Kesim yerini mavi çizgiyle görmek için tüyü ıslat.",
      "Tarik satu ikal ke bawah untuk melihat panjangnya saat lurus. Sapu menyamping untuk memotong. Saat dilepas, ikal memendek lagi. Garis hijau adalah target saat kering. Basahi untuk melihat garis potong biru.",
      "下拉一綹看它能伸多長。橫劃剪毛，鬆手後捲毛會縮短。綠虛線是吹乾後的目標長度，浸溼會顯示藍色下剪線。",
      "Потяните локон вниз, чтобы оценить длину. Проведите поперёк для стрижки. Когда отпустите, локон подпрыгнет. Зелёный пунктир показывает цель после сушки. Намочите шерсть, чтобы увидеть синюю линию среза.",
      "Tira un ricciolo verso il basso e scorri in orizzontale per tagliare. Appena rilasci, si accorcia. La linea verde tratteggiata indica la lunghezza da asciutto. Bagna il pelo per vedere in blu dove tagliare.",
    ],
    extra: [
      '没剪准可以撤销。剪准五绺就能过关，七绺全对得三星。收藏的合照里有原样、湿发和最后的造型。',
      'Undo a bad cut. Match five locks to pass or all seven for three stars. One photo shows the original, wet trim and finished style.',
      '切りすぎたら戻せます。5束合えば合格、7束すべてで星3つ。元の髪、濡れ髪、仕上がりを1枚の写真に残せます。',
      '잘못 자르면 되돌릴 수 있어요. 다섯 가닥을 맞추면 통과, 일곱 가닥을 다 맞추면 별 셋이에요. 처음 모습과 젖은 머리, 완성된 머리를 사진 한 장에 담아요.',
      'Annulez une mauvaise coupe. Cinq mèches justes suffisent pour passer, sept pour trois étoiles. Une photo réunit la coiffure de départ, les mèches mouillées et le résultat.',
      'Ein falscher Schnitt lässt sich rückgängig machen. Fünf richtige Locken reichen zum Bestehen, sieben für drei Sterne. Ein Foto zeigt den Anfang, das nasse Fell und die fertige Frisur.',
      'Puedes deshacer un corte. Acierta cinco rizos para pasar o los siete para ganar tres estrellas. Una foto reúne el antes, el pelo mojado y el peinado final.',
      'Você pode desfazer um corte. Acerte cinco cachos para passar ou os sete para ganhar três estrelas. Uma foto reúne o antes, o pelo molhado e o resultado.',
      "Cắt hỏng có thể hoàn tác. Tỉa đúng năm lọn để qua màn, đủ bảy lọn để lấy ba sao. Ảnh lưu ghép ba kiểu tóc ban đầu, lúc ướt và khi hoàn tất.",
      "Yanlış kesimi geri alabilirsin. Beş doğru bukleyle geçer, yediyle üç yıldız alırsın. İlk hâli, ıslak hâli ve son model tek fotoğrafta saklanır.",
      "Potongan yang keliru bisa dibatalkan. Lima ikal sesuai untuk lulus, tujuh untuk tiga bintang. Simpan satu foto berisi tampilan awal, saat basah, dan hasil akhir.",
      "沒剪準可以復原。剪準五綹就能過關，七綹全對得三星。收藏的合照裡有原樣、濕髮和最後的造型。",
      "Ошибочный срез можно отменить. Для победы хватит пяти верных локонов, для трёх звёзд нужны все семь. На одном фото сохранятся исходный вид, мокрые пряди и готовая причёска.",
      "Puoi annullare un taglio. Bastano cinque ricci giusti per passare, ne servono sette per tre stelle. Una sola foto riunisce il prima, il pelo bagnato e il risultato finale.",
    ],
    tip: [
      '下拉试卷度，横划剪毛。浸湿可看下剪线。',
      'Pull down to test a curl. Swipe across to cut. Wet to see cut lines.',
      '下に引いて横に切ろう。濡らすと切り線が見えるよ。',
      '당겨 보고 옆으로 잘라요. 적시면 자를 선이 보여요.',
      'Tirez puis coupez en travers. Mouillez pour voir le trait.',
      'Ziehe nach unten, schneide quer. Nässe zeigt die Schnittlinie.',
      'Tira y corta de lado. Moja para ver la línea de corte.',
      'Puxe e corte de lado. Molhe para ver o traço.',
      "Kéo xuống để thử độ xoăn, vuốt ngang để cắt. Làm ướt để thấy đường cắt.",
      "Bukleyi aşağı çek, yana kaydırarak kes. Kesim çizgisini görmek için ıslat.",
      "Tarik ikal ke bawah, sapu ke samping untuk memotong. Basahi agar garis potong terlihat.",
      "下拉試卷度，橫劃剪毛。浸溼可看下剪線。",
      "Потяните локон вниз, стригите поперёк. Намочите, чтобы увидеть линию среза.",
      "Tira verso il basso, taglia di lato. Bagna i ricci per vedere la linea di taglio.",
    ],
    cut: [
      '沿蓝线横划，吹干后看看卷度。',
      'Swipe along blue lines. Dry to check the bounce.',
      '青い線で横に切ったら、乾かしてみよう。',
      '파란 선을 따라 자르고 말려 보세요.',
      'Coupez le long du bleu, puis séchez.',
      'Schneide entlang der blauen Linien. Dann föhnen.',
      'Corta por las líneas azules y seca.',
      'Corte nas linhas azuis e seque.',
      "Vuốt ngang theo nét xanh dương rồi sấy khô để kiểm tra.",
      "Mavi çizgi boyunca kes, kurutup bukleyi kontrol et.",
      "Potong melintang mengikuti garis biru, lalu keringkan untuk memeriksa hasilnya.",
      "沿藍線橫劃，吹乾後看看卷度。",
      "Стригите по синей линии, затем высушите и проверьте длину.",
      "Taglia lungo la linea blu e asciuga per controllare i ricci.",
    ],
    short: [
      '红色那绺剪短了。撤销，或试试别的造型。',
      'Red locks are too short. Undo or try a new style.',
      '赤い束は短すぎます。戻すかアレンジしよう。',
      '빨간 가닥은 너무 짧아요. 되돌리거나 새 모양을 시도해요.',
      'En rouge, trop court. Annulez ou changez de style.',
      'Rote Locken sind zu kurz. Zurück oder neu stylen.',
      'El rojo indica que quedó corto. Deshaz o cambia el estilo.',
      'Vermelho é curto demais. Desfaça ou mude o penteado.',
      "Lọn màu đỏ quá ngắn. Hãy hoàn tác hoặc thử kiểu khác.",
      "Kırmızı bukle çok kısa. Geri al veya başka bir model dene.",
      "Ikal merah terlalu pendek. Urungkan atau coba gaya lain.",
      "紅色那綹剪短了。復原，或試試別的造型。",
      "Красный локон слишком короткий. Отмените срез или попробуйте другой стиль.",
      "Il riccio rosso è troppo corto. Annulla il taglio o prova un altro stile.",
    ],
    wet: ['浸湿', 'Wet', '濡らす', '적시기', 'Mouiller', 'Nässen', 'Mojar', 'Molhar', "Làm ướt", "Islat", "Basahi", "浸溼", "Намочить", "Bagna"],
    dry: ['吹干', 'Dry', '乾かす', '말리기', 'Sécher', 'Föhnen', 'Secar', 'Secar', "Sấy khô", "Kurut", "Keringkan", "吹乾", "Высушить", "Asciuga"],
    bow: ['发饰', 'Clip', '髪飾り', '머리핀', 'Barrette', 'Spange', 'Lazo', 'Laço', "Nơ tóc", "Toka", "Jepit rambut", "髮飾", "Заколка", "Fermaglio"],
    good: [
      '像照片一样！试试发饰，再拍照留念。',
      'A match! Try a clip before the photo.',
      'ぴったり！髪飾りも試してみよう。',
      '딱 맞아요! 머리핀도 해 봐요.',
      'Parfait ! Essayez une barrette.',
      'Passt! Probiere noch eine Spange.',
      '¡Perfecto! Prueba un lazo.',
      'Perfeito! Tente um laço.',
      "Giống ảnh rồi! Thử thêm nơ trước khi chụp nhé.",
      "Fotoğraftaki gibi oldu! Çekimden önce bir toka dene.",
      "Sudah cocok dengan foto! Coba jepit rambut sebelum memotret.",
      "像照片一樣！試試髮飾，再拍照留念。",
      "Как на фото! Добавьте заколку и сделайте снимок на память.",
      "Proprio come in foto! Prova un fermaglio prima dello scatto.",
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
    branch: ['编双辫', 'Braids', '三つ編み', '양 갈래', 'Tresses', 'Zöpfe', 'Trenzas', 'Tranças', "Tết hai bím", "Çift örgü", "Dua kepang", "編雙辮", "Две косы", "Due trecce"],
    rules: [
      '修好刘海再点编辫。照小圆珠的颜色，把外侧发束拖过中间或直接点发梢，让它压到辫子上。两边各编一条。点错可以撤销。',
      'Trim the fringe, then tap Braids. Match each bead by crossing an outer strand over the center. Drag or tap its tip. Braid both sides. Undo a slip.',
      '前髪を切って三つ編みへ。玉と同じ色の外側の毛先を中央に重ねます。ドラッグかタップで両側を編もう。やり直しも可能。',
      '앞머리를 자르고 양 갈래를 누르세요. 구슬 색과 같은 바깥 가닥을 가운데로 끌거나 끝을 눌러요. 양쪽을 땋고 실수는 되돌려요.',
      'Coupez la frange puis ouvrez Tresses. Passez la mèche extérieure de la couleur de la perle au centre. Glissez ou touchez sa pointe. Tressez les deux côtés.',
      'Pony schneiden, dann Zöpfe öffnen. Lege außen die Strähne in Perlenfarbe über die Mitte. Ziehe oder tippe das Ende an. Flechte beide Seiten.',
      'Corta y abre Trenzas. Cruza sobre el centro el mechón exterior del color de la cuenta. Arrastra o toca la punta. Trenza ambos lados.',
      'Corte e abra Tranças. Cruze a mecha externa da cor da conta sobre o centro. Arraste ou toque a ponta. Faça os dois lados.',
      "Tỉa xong mái thì nhấn Tết tóc. Chọn lọn ngoài trùng màu hạt mẫu. Kéo qua lọn giữa hoặc chạm vào ngọn để bắt chéo. Tết đủ cả hai bên. Nếu chọn nhầm, hãy hoàn tác.",
      "Perçemi kesince Ör’e dokun. Boncuğun rengine uyan dış tutamı ortadakinin üstünden geçir veya ucuna dokun. İki yanda da birer örgü yap. Yanlış adımı geri alabilirsin.",
      "Rapikan poni lalu ketuk Kepang. Pilih helai luar yang sewarna dengan manik. Seret melewati helai tengah atau ketuk ujungnya untuk menyilang. Kepang kedua sisi. Langkah yang salah bisa dibatalkan.",
      "修好劉海再點編辮。照小圓珠的顏色，把外側髮束拖過中間或直接點發梢，讓它壓到辮子上。兩邊各編一條。點錯可以復原。",
      "Подровняйте чёлку и нажмите «Заплести». Выберите крайнюю прядь в цвет бусины. Перетащите поверх средней или коснитесь кончика. Заплетите обе косы. Ошибку можно отменить.",
      "Spunta la frangia e premi Intreccia. Scegli la ciocca esterna del colore della perlina. Trascinala sopra quella centrale o toccane la punta. Completa entrambe le trecce. Se sbagli, annulla.",
    ],
    loom: ['编辫', 'Braid', '編む', '땋기', 'Tresser', 'Flechten', 'Trenzar', 'Trançar', "Tết tóc", "Ör", "Kepang", "編辮", "Заплести", "Intreccia"],
    fringe: ['修剪', 'Trim', '切る', '자르기', 'Couper', 'Schneiden', 'Cortar', 'Cortar', "Tỉa mái", "Kes", "Pangkas", "修剪", "Стричь", "Taglia"],
    braidTip: [
      '对照圆珠，点同色外侧发梢交叉编辫。',
      'Tap the outer tip that matches the bead.',
      '玉と同じ色の外側の毛先をタップ。',
      '구슬 색과 같은 바깥 가닥을 눌러요.',
      'Touchez la pointe extérieure de la couleur de la perle.',
      'Tippe das äußere Ende in Perlenfarbe an.',
      'Toca la punta exterior del color de la cuenta.',
      'Toque na ponta externa da cor da conta.',
      "Nhìn hạt mẫu rồi chạm lọn ngoài cùng màu để bắt chéo.",
      "Boncuğa bak, aynı renkteki dış tutamın ucuna dokun.",
      "Lihat warna manik lalu ketuk ujung helai luar yang sewarna.",
      "對照圓珠，點同色外側髮梢交叉編辮。",
      "Коснитесь конца крайней пряди того же цвета, что и бусина.",
      "Tocca la punta della ciocca esterna del colore della perlina.",
    ],
    wrong: [
      '这股颜色不对，撤销后试另一边。',
      'Wrong color. Undo and try the other side.',
      '色が違います。戻して反対を試そう。',
      '색이 달라요. 되돌려 반대쪽을 써요.',
      'Autre couleur. Annulez et changez de côté.',
      'Falsche Farbe. Zurück und andere Seite wählen.',
      'Color distinto. Deshaz y prueba el otro lado.',
      'Cor diferente. Desfaça e tente o outro lado.',
      "Sai màu rồi. Hãy hoàn tác và thử lọn bên kia.",
      "Bu renk uymadı. Geri alıp diğer tutamı dene.",
      "Warnanya belum cocok. Urungkan dan coba helai satunya.",
      "這股顏色不對，復原後試另一邊。",
      "Цвет не совпал. Отмените ход и возьмите другую прядь.",
      "Il colore non corrisponde. Annulla e prova l’altra ciocca.",
    ],
    goto: [
      '刘海剪好了。点编辫，给两侧编花样。',
      'Fringe ready. Tap Braid for the side locks.',
      '前髪は完成。両側を編もう。',
      '앞머리 완성. 양쪽을 땋아요.',
      'Frange prête. Tressez les côtés.',
      'Pony fertig. Flechte die Seiten.',
      'Flequillo listo. Trenza los lados.',
      'Franja pronta. Faça as tranças.',
      "Tóc mái đã xong. Nhấn Tết tóc để tết cả hai bên.",
      "Perçem hazır. Ör’e dokun ve iki yanı da ör.",
      "Poni sudah rapi. Ketuk Kepang dan buat kepangan di kedua sisi.",
      "劉海剪好了。點編辮，給兩側編花樣。",
      "Чёлка готова. Нажмите «Заплести» и сделайте две косы.",
      "La frangia è pronta. Premi Intreccia per fare le due trecce.",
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
    canvas.setAttribute('aria-description', t('keys') + ' · C ↑ / V ↓');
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
    body.append(element('p', t('desc')), element('p', t('guide')), element('p', t('curlTip') + ' · C ↑ / V ↓'));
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
    const cuts = [
      [210, 196, 166, 166, 166, 196, 210],
      [259, 162, 149, 141, 149, 162, 259],
      [202, 202, 144, 144, 144, 202, 202],
      [249, 197, 154, 116, 138, 165, 229],
      [213, 180, 144, 126, 121, 156, 183],
      [226, 173, 127, 149, 154, 177, 248],
      [257, 175, 122, 172, 122, 175, 257],
      [190, 182, 175, 167, 154, 147, 144],
      [224, 185, 146, 116, 145, 185, 224],
      [156, 157, 155, 153, 166, 173, 225],
      [290, 183, 164, 134, 153, 176, 274],
      [258, 168, 123, 140, 155, 198, 278],
    ];
    const original = [301, 246, 207, 204, 207, 246, 301],
      X = i => 96 + 48 * i,
      root = i => [116, 91, 77, 68, 77, 91, 116][i];
    // Extra curl stores length in a coil. Wetting a strand reveals the same
    // full length before and after a roll. Only the shears remove wool.
    function turns(i) {
      const n = S.coils?.[i];
      return n === 1 || n === 2 ? n : 0;
    }
    function shapeCurl(i, delta) {
      if (i < 0 || i >= 7 || S.wet || S.loom) return;
      const t = turns(i), next = clamp(t + delta, 0, 2);
      const length = S.locks[i] - (next - t) * 12;
      if (t === next || length < root(i) + 34) return;
      S.coils = Array.from({length: 7}, (_, j) => j === i ? next : turns(j));
      S.locks[i] = length;
    }
    const spring = i => 12 * turns(i) +
      [18, 36, 52][
        (level < 3 ? level : Math.floor(level * 0.8) + Math.floor(i / 2) + (level > 7 ? i : 0)) % 3
      ];
    const error = i => abs(S.locks[i] - cuts[level][i]),
      tol = () => (level < 3 ? 19 : level < 7 ? 15 : 12);
    const okay = i => error(i) <= tol(),
      matched = () => S.locks.filter((v, i) => okay(i)).length;
    const coat = () =>
      [
        ['#fff1cc', '#dfb47b', '#a76b3e'],
        ['#e9bb86', '#c08459', '#8b533d'],
        ['#fff6df', '#e9cab2', '#a87969'],
        ['#c78a64', '#995e4e', '#784433'],
        ['#ffe4b2', '#cea570', '#8e6140'],
      ][paletteIndex];
    function clip(x, y, v) {
      at(
        x,
        y,
        () => {
          if (v === 1) {
            flower(0, 0, 1.38, '#ec9b83', 0.3);
            flower(18, 16, 0.73, '#f9c266', 1);
          }
          if (v === 2) {
            for (let i of [-1, 1])
              at(
                0,
                0,
                () => {
                  path('M0 0Q31 -31 34 -11Q42 21 10 8Z', '#d47755', ink, 2);
                  line('M4 1L18 -4', '#ffd793', 3);
                },
                0,
                i,
                1,
              );
            circle(0, 0, 10, gold);
          }
          if (v === 3) {
            box(-29, -9, 58, 18, 9, '#80b6a9');
            for (let i = -2; i <= 2; i++) shine(i * 9, 0, 0.38, white);
          }
        },
        0.28,
      );
    }
    function lock(i, y, wet = false) {
      const [light, mid, deep] = coat(),
        x = X(i),
        y0 = root(i),
        k = (spring(i) - 18) / 17 + (wet ? 0 : turns(i) * .46),
        d = max(33, y - y0);
      at(x, y0, () => {
        const p = `M-24 7Q-31 -19 -11 -18 Q12 -34 22 -11 Q32 -4 25 12 Q22 ${d * 0.44} 23 ${d - 35} C32 ${d - 1} 4 ${d + 8} -9 ${d - 4} Q-33 ${d - 9} -24 ${d - 36}Q-32 ${d * 0.49} -24 7Z`;
        path(p, mix(-12, 3, 21, d, light, wet ? mid : '#efd1ab'), deep, 2.8);
        let arr = range(3, () => []);
        for (let j = 0; j <= 24; j++) {
          const f = j / 24,
            z = f * (d - 34),
            s = sin(f * (2 + k) * pi) * 8;
          arr.forEach((a, n) => a.push([s + (n - 1) * 11, z + 2]));
        }
        for (let j = 0; j < 3; j++)
          line(soften(arr[j]), j === 0 ? '#fffbed96' : deep + '68', j === 0 ? 5 : 2);
        at(0, d - 19, () => {
          if (!wet) {
            path(
              'M-23 -15Q-35 7 -11 15C19 30 35 -4 12 -16Q-3 -26 -12 -13',
              mix(0, -16, 4, 14, light, mid),
              deep,
              2,
            );
            line('M-23 -15C-10 -32 16 -21 12 -4C7 10 -13 4 -7 -5Q-5 -8 -1 -5', deep, 2.3);
            line('M-20 -9Q-18 10 0 12', light, 4);
          } else {
            line('M-15 -10Q-17 4 -5 14M14 -12Q16 6 8 11', deep, 1.8);
            path('M8 2Q-6 21 9 21Q21 19 8 2', '#a5cfca', '#699c9a', 1.6);
            dot(6, 16, 2.1, white);
          }
        });
      });
    }
    const braidInk = ['#dc8866', '#83afa7', '#efc563'];
    const orders = [
      ['020', '202'],
      ['202', '020'],
      ['002', '220'],
      ['2002', '0220'],
      ['0200', '2002'],
      ['2202', '0200'],
      ['02200', '20022'],
      ['20220', '02022'],
      ['00202', '20200'],
      ['200202', '002220'],
      ['020220', '200020'],
      ['022002', '202200'],
    ];
    const braidX = i => (i ? 337 : 143);
    function braidPlan(side) {
      const row = orders[level][side],
        given = S.plaits?.[side] || [];
      const expected = [0, 1, 2],
        current = [0, 1, 2];
      const flip = (a, j) => {
        const t = a[j];
        a[j] = a[1];
        a[1] = t;
        return t;
      };
      const need = Array.from(row, ch => flip(expected, +ch));
      const history = given.map(j => {
        const old = [...current];
        flip(current, j);
        return { j, old, top: current[1] };
      });
      const bad = history.findIndex((v, i) => v.top !== need[i]);
      return {
        bad,
        need,
        history,
        current,
        l: given.length,
        total: free ? 6 : row.length,
        done: given.length === (free ? 6 : row.length) && (free || bad < 0),
      };
    }
    function ribbon(x, y, k) {
      at(x, y, () => {
        path('M0 0Q-33 -22 -33 -7Q-40 18 -27 16Q-18 18 0 5Q33 24 34 12L32 -8Q27 -21 0 0Z', k, ink, 2.5);
        circle(0, 3, 8, '#fff0c0');
      });
    }
    function jewel(x, y, h, r = 17) {
      at(
        x,
        y,
        () => {
          circle(0, 0, 18, braidInk[h], ink, 2);
          if (h === 0) dot(0, 0, 6, white);
          if (h === 1) line('M-5 0H5M0 -5V5', white, 4);
          if (h === 2) path('M0 -8L7 5H-7Z', white, null);
        },
        0,
        r / 18,
      );
    }
    const rowY = j => 74 + j * 44;
    function plait(side, small) {
      const { bad, current, history, need, l, total, done } = braidPlan(side);
      if (!small && !free) {
        for (let j = 0; j < total; j++) {
          const x = side ? 94 : -94;
          jewel(x, rowY(j) + 20, need[j], j === l ? 18 : 14);
          if (j < l) mark(x + (side ? -15 : 15), rowY(j) + 30, history[j].top === need[j], 8);
          if (j === l)
            line(
              chain([
                [x - 21, rowY(j) + 43],
                [x + 21, rowY(j) + 43],
              ]),
              green,
              3,
            );
        }
      }
      const x = i => (i - 1) * 50;
      function strand(from, to, y, col) {
        const path =
          'M' +
          from +
          ' ' +
          y +
          'C' +
          from +
          ' ' +
          (y + 17) +
          ' ' +
          to +
          ' ' +
          (y + 30) +
          ' ' +
          to +
          ' ' +
          (y + 44);
        line(path, ink, 31);
        line(path, braidInk[col], 26);
        at(-5, 0, () => line(path, '#fff7d08c', 4));
      }
      for (let j = 0; j < 3; j++) strand(x(j) * 0.49, x(j), 30, j);
      for (const [i, { j, old }] of history.entries()) {
        strand(x(2 - j), x(2 - j), rowY(i), old[2 - j]);
        strand(0, x(j), rowY(i), old[1]);
        strand(x(j), 0, rowY(i), old[j]);
      }
      const y = rowY(l);
      for (let j = 0; j < 3; j++) {
        strand(x(j), x(j) * (done ? 0.41 : 1.05), y, current[j]);
        if (!small && !done) jewel(x(j) * 1.05, y + 48, current[j], j === 1 ? 13 : 22);
      }
      if (done) {
        ribbon(0, y + 38, hues()[1]);
        if (!small) mark(0, y + 73, true, 12);
      } else if (!small) {
        if (l < total)
          for (let j of [0, 2])
            at(x(j), y + 83, () => line('M-13 0H18L10 -6M18 0L10 6', green, 3.2), 0, j === 0 ? 1 : -1, 1);
        if (U.side === side && U.px != null)
          line(
            chain([
              [x(U.wing), y + 44],
              [U.px - braidX(side), U.py],
            ]),
            braidInk[current[U.wing]],
            10,
          );
      }
      ribbon(0, 34, hues()[0]);
    }
    function drawPlaits() {
      for (let k = 0; k < 2; k++) at(braidX(k), 0, () => plait(k, false));
    }
    const both = () => braidPlan(0).done && braidPlan(1).done;
    function plaitStart(x, y) {
      const side = x < 240 ? 0 : 1,
        wing = x < braidX(side) ? 0 : 2;
      const { done, l, total } = braidPlan(side);
      if (
        done ||
        l >= total ||
        abs(x - braidX(side)) < 20 ||
        abs(y - (rowY(l) + 48)) > 43 ||
        abs(x - braidX(side)) > 84
      )
        return;
      U = { side, wing, px: x, py: y };
    }

    function head(lengths, wet, acc, active = false) {
      const [light, mid, deep] = coat();
      const grin = !active || matched() === 7;
      shadow(242, 425, 143, 14);
      path('M146 283Q168 368 131 401Q200 435 352 404Q312 372 335 284Z', light);
      path(
        'M102 407Q91 359 167 344Q242 374 317 344Q387 352 377 407Q240 451 102 407Z',
        mix(120, 351, 361, 433, '#bdd4b3', '#88ada2'),
        ink,
        2.6,
      );
      for (let j = 0; j < 7; j++) line(`M${136 + 35 * j} 363l${(j - 3) * 4} 41`, '#fbf8d562', 5);
      path('M167 343Q242 381 317 343L291 392L241 371L192 393Z', white);
      circle(242, 376, 12, gold);
      dot(241, 374, 3, ink);
      for (const n of [-1, 1])
        at(
          240 + 120 * n,
          138,
          () => {
            path('M-28 3Q-52 -86 13 -115C50 -103 62 -41 19 18Z', light, ink, 2.7);
            path('M-16 -14Q-27 -76 12 -97Q40 -53 7 -11Z', '#e5a388', '#aa6b52', 2);
            line('M-6 -23Q6 -58 20 -61', '#b47d56', 2);
          },
          n * 0.29,
          n,
          1,
        );
      path(
        'M99 205Q55 121 146 101Q213 65 303 97Q403 97 387 202Q409 309 323 332Q247 379 157 337Q67 318 99 205Z',
        mix(130, 203, 340, 375, light, mid),
        ink,
        3,
      );
      path('M111 203Q127 118 237 126Q368 130 368 232Q369 318 255 340Q106 336 111 203Z', '#ffe8be', null);
      ellipse(242, 292, 75, 55, '#fff0d0', null);
      for (let i of [-1, 1]) {
        ellipse(241 + i * 89, 266, 22, 12, '#e99e7899', null);
        eye(240 + i * 69, 237, 11, grin && (!active || matched() === 7));
        for (let j = 0; j < 3; j++) line(`M${233 + 90 * i + j * 8} 262l-3 7`, '#b9684d', 1.8);
      }
      path('M223 278Q240 271 257 278Q261 288 241 293Q218 288 223 278Z', '#805442', ink, 2.2);
      line('M240 293V302Q227 317 216 302M240 302Q254 317 265 302', ink, 3.3);
      for (const i of [0, 6, 1, 5, 2, 4, 3]) {
        const k = active && !wet && U.index === i && !U.slicing ? clamp((U.y - U.oy) / 65, 0, 1) : 0;
        let ext = wet ? 1 : k;
        if (active && U.cut?.[i] && !wet) ext = 1;
        if (active && U.t > 0 && U.changed?.[i] && !wet) ext = (U.t / 420) ** 2 * cos((420 - U.t) / 42);
        lock(i, lengths[i] + spring(i) * ext, wet || ext > 0.6);
        if (active && !wet && turns(i)) {
          for (let j = 0; j < turns(i); j++)
            circle(X(i) + j * 12 - 6, root(i) - 5, 5, '#f0b85c', '#925936', 1.4);
        }
      }
      if ((active || acc || (lengths === S.locks && !wet)) && (special || free) && S.plaits)
        for (let k = 0; k < 2; k++) {
          if (S.plaits[k].length) at(k ? 386 : 94, 185, () => plait(k, true), 0, 0.42, 0.49);
        }
      clip(338, 104, acc);
    }
    function snip(x, y) {
      const { lastX: X0, lastY: Y0 } = U;
      if (abs(x - X0) < 0.1) return;
      for (let i = 0; i < 7; i++) {
        const p = X(i),
          entered = U.index === i && !U.cut[i] && abs(U.ox - p) < 23;
        if (!entered && (p < min(X0, x) || p > max(X0, x))) continue;
        const h = entered ? y : Y0 + ((y - Y0) * (p - X0)) / (x - X0);
        if (h < root(i) + 10 || h > original[i] + spring(i) + 10) continue;
        const next = round(clamp(h - spring(i), root(i) + 34, S.locks[i]));
        if (next < S.locks[i]) {
          if (!U.saved) {
            remember();
            U.saved = true;
          }
          S.locks[i] = next;
          U.cut[i] = true;
        }
      }
    }
    let lockIndex = 0, cutHeight = 240;
    return {
      init: () => ({ locks: [...original], wet: false, acc: 0, plaits: [[], []], loom: false }),
      draw() {
        if (S.loom && !paintOnly) return drawPlaits();
        if (paintOnly) {
          for (let j = 0; j < 2; j++) at(-6, 26 + 218 * j, () => head(j ? S.locks : original, j, 0), 0, 0.406);
          at(153, 61, () => head(S.locks, false, S.acc), 0, 0.735);
          shine(288, 76, 1.1);
          shine(308, 55, 0.63);
          return;
        }
        head(S.locks, S.wet, S.acc, true);
        if (!free && !(special && both() && matched() === 7)) {
          at(
            0,
            3,
            () => {
              box(6, 5, 87, 87, 12, white, '#b69c7a', 2);
              at(1, 5, () => head(cuts[level], false, 0), 0, 0.2);
            },
            -0.03,
          );
          for (let i = 0; i < 7; i++) {
            const x = X(i),
              z = cuts[level][i],
              good = okay(i),
              low = S.locks[i] < z - tol();
            const y = z + (S.wet ? spring(i) : 0),
              k = good ? green : low ? red : S.wet ? '#376d94' : green;
            line(`M${x - 19} ${y}h38`, white, 6);
            line(`M${x - 19} ${y}h38`, k, 3.2, [5, 5]);
            if (good || low) mark(x, y + 6, good, 10);
            else if (!S.wet && (level === 0 || U.index === i)) {
              const t = y + spring(i);
              line(`M${x} ${y}V${t}m-14 0h28`, '#376d94', 2.5);
            }
          }
        }
        if (U.slicing) scissors(U.x, U.y, 0.75, ((U.x > U.ox ? 1 : -1) * pi) / 2);
        if (U.t > 0)
          for (const id in U.changed) {
            const i = +id,
              f = 1 - U.t / 420;
            at(
              X(i) + sin(i * 30 + f) * 18,
              S.locks[i] + 40 + f * 137,
              () => line('M-12 0Q-4 -22 8 -8Q16 12 0 10Q-6 9 -4 5', coat()[1], 7),
              f * 3,
              1,
              1,
              1 - f,
            );
          }
      },
      key(k, shift) {
        const i = Number(k) - 1;
        if (['q', 'w', 'e'].includes(k)) useTool(['q', 'w', 'e'].indexOf(k));
        else if (S.loom) {
          if (k === 'escape') useTool(0);
          else if (i >= 0 && i < 4) {
            const side = i < 2 ? 0 : 1;
            keys.playAt(braidX(side) + (i % 2 ? 52 : -52), rowY(braidPlan(side).l) + 48);
          } else return false;
        } else if (k === 'c' || k === 'v') {
          mutate(() => shapeCurl(lockIndex, k === 'c' ? 1 : -1));
        } else if (i >= 0 && i < 7) lockIndex = i;
        else if (k === 'home') cutHeight = 240;
        else if (k === 'arrowleft') lockIndex = max(0, lockIndex - 1);
        else if (k === 'arrowright') lockIndex = min(6, lockIndex + 1);
        else if (k === 'arrowup' || k === 'arrowdown')
          cutHeight = clamp(cutHeight + (k === 'arrowup' ? -1 : 1) * (shift ? 1 : 6), 80, 365);
        else if (k === ' ') keys.playAt(X(lockIndex) - 18, cutHeight, X(lockIndex) + 18, cutHeight);
        else return false;
        return true;
      },
      keyArt() {
        if (S.loom) {
          for (let side = 0; side < 2; side++) {
            const { l, total } = braidPlan(side);
            if (l >= total) continue;
            const x = braidX(side), y = rowY(l) + 82;
            keyMark(x - 52, y, side * 2 + 1);
            keyMark(x + 52, y, side * 2 + 2);
          }
        } else {
          const x = X(lockIndex);
          line('M' + (x - 20) + ' ' + cutHeight + 'h40', white, 6);
          line('M' + (x - 20) + ' ' + cutHeight + 'h40', ink, 2.5);
          scissors(x - 37, cutHeight, 0.56, pi / 2);
        }
      },
      down(x, y) {
        if (S.loom) return plaitStart(x, y);
        U = { ox: x, oy: y, lastX: x, lastY: y, x, y, index: round((x - 96) / 48), cut: {} };
      },
      move(x, y) {
        if (S.loom) {
          if (U.side != null) {
            U.px = x;
            U.py = y;
          }
          return;
        }
        U.x = x;
        U.y = y;
        if (!S.wet && !U.slicing && abs(y - U.oy) >= 24 && abs(y - U.oy) > 1.8 * abs(x - U.ox) &&
            U.index >= 0 && U.index < 7 && U.oy >= root(U.index)-20 && U.oy <= S.locks[U.index]+22)
          U.rolling = true;
        if (!U.rolling && !U.slicing && abs(x - U.ox) >= 12) U.slicing = true;
        if (U.slicing) snip(x, y);
        U.lastX = x;
        U.lastY = y;
      },
      up(x, y, cancel) {
        if (S.loom) {
          if (!cancel && U.side != null) mutate(() => S.plaits[U.side].push(U.wing));
          U = {};
          return;
        }
        this.move(x, y);
        if (U.rolling && abs(y - U.oy) >= 30) shapeCurl(U.index, y < U.oy ? 1 : -1);
        U = { changed: U.cut, t: reduce.matches ? 0 : 420 };
      },
      step(dt) {
        if (U.t > 0) {
          U.t -= dt;
          return true;
        }
      },
      tools: () => {
        const toggle = [
          S.loom ? 'fringe' : 'loom',
          () =>
            mutate(() => {
              U = {};
              S.plaits ??= [[], []];
              S.loom = !S.loom;
              S.wet = false;
            }),
          S.loom,
        ];
        const bow = ['bow', () => mutate(() => (S.acc = (S.acc + 1) % 4)), !!S.acc];
        if (S.loom) return [toggle, ['style', cycle], bow];
        return [
          [
            S.wet ? 'dry' : 'wet',
            () =>
              mutate(() => {
                S.wet = !S.wet;
                U = { changed: original, t: S.wet || reduce.matches ? 0 : 420 };
              }),
            S.wet,
          ],
          ['style', cycle],
          special || free ? toggle : bow,
        ];
      },
      tip: () =>
        t(
          S.loom
            ? !free && [0, 1].some(i => braidPlan(i).bad >= 0)
              ? 'wrong'
              : both()
                ? matched() === 7 || free
                  ? 'good'
                  : 'fringe'
                : 'braidTip'
            : special && matched() === 7 && !both()
              ? 'goto'
              : free
                ? 'curlTip'
                : matched() === 7
                  ? 'good'
                  : S.locks.some((h, i) => h < cuts[level][i] - tol())
                    ? 'short'
                    : S.wet
                      ? 'cut'
                      : 'curlTip',
        ),
      status: () =>
        S.loom
          ? [0, 1].map(i => braidPlan(i).l + '/' + braidPlan(i).total).join(' · ')
          : free
            ? ''
            : '✓ ' + matched() + ' / 7',
      go() {
        if (special && !both()) {
          if (!S.loom) {
            S.loom = true;
            S.wet = false;
            U = {};
            commit();
          }
          return flash([0, 1].some(i => braidPlan(i).bad >= 0) ? 'wrong' : 'braidTip');
        }
        const n = matched();
        if (special && n < 5) {
          S.loom = false;
          commit();
          return flash('tip');
        }
        finished(free ? 3 : max(0, n - 4), free || n === 7 ? '' : n >= 5 ? 'extra' : 'guide');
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
