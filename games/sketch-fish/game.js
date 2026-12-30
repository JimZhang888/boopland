/* Boopland · paper workshop */
(() => {
  'use strict';
  const slug = 'sketch-fish',
    serial = 432,
    count = 15,
    story = serial === 435;
  const extraCount = 15;
  const text = {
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
      '我画的小鱼会游',
      'Draw a Swimming Fish',
      '描いた魚が泳ぐ',
      '내가 그린 물고기',
      'Dessine un poisson',
      'Mein Fisch schwimmt',
      'Mi pez sabe nadar',
      'Meu peixe sabe nadar',
      "Cá vẽ biết bơi",
      "Çizdiğim balık yüzüyor",
      "Gambar Ikan Berenang",
      "我畫的小魚會遊",
      "Рыбка с рисунка",
      "Pesci disegnati",
    ],
    desc: [
      '在鱼身两侧各画一片鳍。左鳍越大越往右拐，靠尾巴转得更急。试游穿环，收藏自己的小鱼。',
      'Draw a fin on each side. A larger left fin turns right. Fins near the tail turn faster. Swim through hoops and collect your fish.',
      '両側にヒレを描こう。左が大きいと右へ、尾に近いと急旋回。輪を通して水槽に集めよう。',
      '양쪽에 지느러미를 그려요. 왼쪽이 크면 오른쪽으로, 꼬리 쪽이면 더 급하게 돌아요. 고리를 통과해 모으세요.',
      'Dessinez deux nageoires. La gauche plus grande fait tourner à droite, plus vite près de la queue. Visez les anneaux et collectionnez vos poissons.',
      'Zeichne zwei Flossen. Links größer lenkt nach rechts, näher am Schwanz wird die Kurve enger. Schwimme durch Reifen und sammle deine Fische.',
      'Dibuja aletas. Una izquierda mayor gira a la derecha. Cerca de la cola giran más. Atraviesa los aros y colecciona peces.',
      'Desenhe nadadeiras. Uma esquerda maior vira à direita. Perto da cauda, vira mais. Passe pelos aros e colecione peixes.',
      "Vẽ một chiếc vây mỗi bên thân cá. Vây trái càng lớn, cá càng rẽ phải. Vây gần đuôi giúp cá ngoặt gấp hơn. Cho cá bơi qua vòng rồi lưu vào bộ sưu tập.",
      "İki yüzgeç çiz. Büyük sol yüzgeç balığı sağa döndürür. Kuyruğa yakın yüzgeçle daha keskin dön. Halkalardan geçip balığını kaydet.",
      "Gambar dua sirip ikan. Sirip kiri yang besar membuatnya belok kanan. Dekat ekor, belokannya makin tajam. Lewati lingkaran dan simpan ikanmu.",
      "在魚身兩側各畫一片鰭。左鰭越大越往右拐，靠尾巴轉得更急。試遊穿環，收藏自己的小魚。",
      "Нарисуйте рыбке два плавника. Чем больше левый, тем сильнее она поворачивает вправо. Ближе к хвосту поворот круче. Проплывите сквозь кольца и сохраните рыбку.",
      "Disegna due pinne. Una sinistra più grande fa virare a destra. Più vicina alla coda, più stretta la curva. Attraversa i cerchi e salva il pesce.",
    ],
    tankGuide: [
      "点一条鱼单独看，点水面回到鱼群。",
      "Tap a fish to watch it alone. Tap the water to see the whole school.",
      "魚をタップして1匹だけ観察。水面をタップすると全員に戻ります。",
      "물고기를 누르면 한 마리만 보여요. 물을 누르면 모두 돌아와요.",
      "Touchez un poisson pour l’isoler. Touchez l’eau pour revoir le banc.",
      "Tippe einen Fisch an, um ihn einzeln zu sehen. Tippe ins Wasser für den Schwarm.",
      "Toca un pez para verlo solo. Toca el agua para ver el grupo.",
      "Toque num peixe para vê-lo sozinho e na água para rever o cardume.",
      "Chạm vào một chú cá để ngắm riêng. Chạm mặt nước để xem cả đàn.",
      "Bir balığa dokunup onu tek başına izle. Tüm balıklar için suya dokun.",
      "Ketuk ikan untuk melihatnya sendiri. Ketuk air untuk melihat semua ikan.",
      "點一條魚單獨看，點水面回到魚群。",
      "Коснитесь рыбки, чтобы рассмотреть её, и воды, чтобы увидеть всю стаю.",
      "Tocca un pesce per vederlo da solo e l’acqua per rivedere il banco.",
    ],
    tankKeys: [
      "空格暂停或继续，左右键换鱼，A 看全部。按 Esc 回到画布。",
      "Space pauses or resumes. Left and right switch fish, A shows all and Esc returns to your drawing.",
      "スペースで一時停止と再開、左右で魚を切り替え、Aで全員。Escでお絵描きに戻ります。",
      "스페이스로 멈추거나 다시 시작해요. 좌우 키로 물고기를 바꾸고 A로 모두 봐요. Esc로 그림에 돌아가요.",
      "Espace met en pause ou reprend. Gauche et droite changent de poisson, A montre le banc, Échap revient au dessin.",
      "Leertaste pausiert oder setzt fort. Links und rechts wechseln den Fisch. A zeigt alle, Esc führt zurück zum Bild.",
      "Espacio pausa o reanuda. Izquierda y derecha cambian de pez, A muestra todos y Esc vuelve al dibujo.",
      "Espaço pausa ou retoma. Esquerda e direita trocam de peixe. A mostra todos e Esc volta ao desenho.",
      "Phím cách để tạm dừng hoặc tiếp tục. Trái phải để đổi cá. A xem cả đàn, Esc quay lại tranh.",
      "Boşluk tuşu duraklatır veya sürdürür. Sol ve sağ okla balık değiştir. A tümünü gösterir, Esc çizime döner.",
      "Spasi untuk jeda atau lanjut. Kiri dan kanan mengganti ikan, A menampilkan semua, Esc kembali ke gambar.",
      "空白鍵暫停或繼續，左右鍵換魚，A 看全部。按 Esc 回到畫布。",
      "Пробел ставит на паузу и продолжает. Стрелки влево и вправо меняют рыбку, A показывает всех, Esc возвращает к рисунку.",
      "La barra spaziatrice ferma o riprende. Sinistra e destra cambiano pesce, A li mostra tutti ed Esc torna al disegno.",
    ],
    pauseTank: [
      "暂停",
      "Pause",
      "一時停止",
      "일시 정지",
      "Pause",
      "Pause",
      "Pausa",
      "Pausar",
      "Tạm dừng",
      "Duraklat",
      "Jeda",
      "暫停",
      "Пауза",
      "Pausa",
    ],
    nextFish: [
      "下一条",
      "Next fish",
      "次の魚",
      "다음 물고기",
      "Poisson suivant",
      "Nächster Fisch",
      "Otro pez",
      "Próximo peixe",
      "Cá tiếp theo",
      "Sonraki balık",
      "Ikan berikut",
      "下一條",
      "Другая рыбка",
      "Altro pesce",
    ],
    allFish: [
      "看全部",
      "All fish",
      "みんな",
      "모두 보기",
      "Le banc",
      "Alle Fische",
      "Ver todos",
      "Ver todos",
      "Cả đàn",
      "Tümü",
      "Semua",
      "看全部",
      "Вся стая",
      "Vedi tutti",
    ],
    oneFish: [
      "收藏更多小鱼，就能看它们一起游。",
      "Save more fish to watch them swim together.",
      "魚を増やすと一緒に泳ぐ姿が見られます。",
      "물고기를 더 저장하면 함께 헤엄쳐요.",
      "Gardez d’autres poissons pour les voir nager ensemble.",
      "Speichere mehr Fische, um sie zusammen schwimmen zu sehen.",
      "Guarda más peces para verlos nadar juntos.",
      "Salve mais peixes para vê-los nadando juntos.",
      "Lưu thêm cá để xem chúng bơi cùng nhau.",
      "Daha çok balık kaydedip onları birlikte izle.",
      "Simpan ikan lain untuk melihat mereka berenang bersama.",
      "收藏更多小魚，就能看牠們一起游。",
      "Сохраните ещё рыбок, чтобы они плавали вместе.",
      "Salva altri pesci per vederli nuotare insieme.",
    ],
    keys: [
      "1、2 选左右鳍根，3、4 选已有的鳍柄。按住空格用方向键画或拖，Shift 微调。M 镜像，C 换色。水道上用数字转向，B 返回。 回车确认，Z 撤销，Y 重做，Esc 取消。",
      "1 and 2 aim at the fin roots, 3 and 4 at their handles. Hold Space and use arrows to draw or drag. Shift for precision, M to mirror, C for color. In the course, numbers turn and B goes back. Enter confirms. Z undoes, Y redoes and Esc cancels.",
      "1・2でひれの根元、3・4で取っ手へ。スペースと矢印で描く・引く。Shiftで微調整、Mで反転、Cで色。コースでは数字で方向転換、Bで戻る。 Enterで決定、Zで戻す、Yでやり直す、Escで中止。",
      "1·2는 지느러미 시작점, 3·4는 손잡이예요. 스페이스를 누른 채 방향키로 그리거나 끌어요. Shift는 미세 조정, M은 대칭, C는 색이에요. 물길에서는 숫자로 돌고 B로 돌아와요. Enter로 확인, Z로 실행 취소, Y로 다시 실행, Esc로 취소해요.",
      "1 et 2 visent la base des nageoires, 3 et 4 les poignées. Maintenez Espace avec les flèches pour dessiner ou glisser. Maj affine, M reflète et C colore. Dans le parcours, chiffres pour tourner, B pour revenir. Entrée valide, Z annule, Y rétablit et Échap interrompt le geste.",
      "1 und 2 wählen die Flossenansätze, 3 und 4 die Griffe. Mit Leertaste und Pfeilen zeichnen oder ziehen. Umschalt für Feinarbeit, M spiegelt, C färbt. Im Parcours lenken die Zahlen, B geht zurück. Enter bestätigt, Z macht rückgängig, Y stellt wieder her, Esc bricht ab.",
      "1 y 2 apuntan a la base de las aletas, 3 y 4 a las asas. Mantén Espacio y usa flechas para dibujar o arrastrar. Mayús afina, M refleja y C cambia el color. En el circuito gira con números y vuelve con B. Intro confirma, Z deshace, Y rehace y Esc cancela.",
      "1 e 2 vão à base das barbatanas, 3 e 4 às alças. Segure Espaço e use as setas para desenhar ou arrastar. Shift ajusta, M espelha e C muda a cor. No percurso, vire com os números e volte com B. Enter confirma, Z desfaz, Y refaz e Esc cancela.",
      "1 và 2 đến gốc vây, 3 và 4 đến tay nắm. Giữ phím cách và dùng phím mũi tên để vẽ hoặc kéo. Shift chỉnh nhẹ, M lật đối xứng, C đổi màu. Trên đường bơi, phím số đổi hướng, B quay lại. Enter xác nhận, Z hoàn tác, Y làm lại, Esc hủy thao tác.",
      "1 ve 2 yüzgeç köklerine, 3 ve 4 tutamaçlara gider. Boşluk tuşunu basılı tutup oklarla çiz veya sürükle. Shift ince ayar yapar, M yansıtır, C rengi değiştirir. Parkurda sayılarla dön, B ile geri gel. Enter onaylar, Z geri alır, Y yineler, Esc iptal eder.",
      "1 dan 2 menuju pangkal sirip, 3 dan 4 ke pegangan. Tahan Spasi dan gunakan panah untuk menggambar atau menyeret. Shift untuk langkah kecil, M untuk mencerminkan, C untuk warna. Di lintasan, belok dengan angka dan kembali dengan B. Enter untuk konfirmasi, Z untuk urung, Y untuk ulangi, Esc untuk batal.",
      "1、2 選左右鰭根，3、4 選已有的鰭柄。按住空白鍵用方向鍵畫或拖曳，Shift 微調。M 鏡像，C 換色。水道上用數字轉向，B 返回。 Enter 確認，Z 復原，Y 重做，Esc 取消。",
      "1 и 2 выбирают основания плавников, 3 и 4 — ручки. Зажмите пробел и рисуйте или тяните стрелками. Shift уменьшает шаг, M отражает, C меняет цвет. На трассе цифры задают поворот, B возвращает назад. Enter подтверждает, Z отменяет, Y возвращает, Esc прерывает действие.",
      "1 e 2 puntano alla base delle pinne, 3 e 4 alle maniglie. Tieni premuta la barra spaziatrice e usa le frecce per disegnare o trascinare. Maiusc per la precisione, M per riflettere, C per il colore. Sul percorso usa i numeri per girare e B per tornare. Invio conferma, Z annulla, Y ripristina ed Esc interrompe.",
    ],
    guide: [
      '从鱼身向外划出弧线，松手会封口。左右都画好后看左上角的虚线预报。两鳍越大游得越远，尽量穿过每个环的中心。',
      'Arc out from the body and release to close each fin. Follow the dotted preview at top left. Bigger fins travel farther. Aim for the centers.',
      '体から弧を描き、離してヒレを閉じます。左上の点線で進路を確認。両方大きいと遠くへ。輪の中心を狙おう。',
      '몸에서 바깥으로 곡선을 그리고 놓으세요. 왼쪽 위 점선으로 경로를 보세요. 양쪽이 크면 더 멀리 가요. 고리 중앙을 노리세요.',
      'Tracez un arc et relâchez pour fermer chaque nageoire. Suivez la prévision en haut à gauche. Agrandissez les deux pour aller plus loin. Visez le centre.',
      'Ziehe Bögen vom Körper weg. Beim Loslassen schließen sich die Flossen. Die Vorschau oben links zeigt die Route. Große Flossen kommen weiter. Ziele in die Mitte.',
      'Traza un arco desde el cuerpo y suelta. Mira la ruta arriba a la izquierda. Las aletas grandes llegan más lejos. Apunta al centro.',
      'Trace um arco saindo do corpo e solte. Veja a trajetória no alto à esquerda. Nadadeiras grandes vão mais longe. Mire no centro.',
      "Vẽ một đường cong từ thân cá ra ngoài. Khi thả tay, nét vẽ tự khép lại. Vẽ đủ hai vây rồi xem đường bơi dự kiến ở góc trên trái. Vây càng lớn, cá bơi càng xa. Hãy đi qua tâm từng vòng.",
      "Gövdenin dışına doğru bir yay çiz. Bırakınca şekil kapanır. İki yüzgeci de çizince sol üstteki kesikli rotaya bak. Yüzgeçler büyüdükçe balık daha uzağa gider. Her halkanın merkezini hedefle.",
      "Buat garis lengkung dari badan ke luar. Bentuknya menutup saat dilepas. Setelah kedua sirip selesai, periksa perkiraan jalur di kiri atas. Makin besar sirip, makin jauh ikan berenang. Bidik pusat setiap lingkaran.",
      "從魚身向外劃出弧線，鬆手會封口。左右都畫好後看左上角的虛線預報。兩鰭越大遊得越遠，儘量穿過每個環的中心。",
      "Проведите дугу от туловища наружу. Когда отпустите, контур замкнётся. Нарисуйте оба плавника и посмотрите на пунктир слева вверху. Чем крупнее плавники, тем дальше плывёт рыбка. Цельтесь в центр каждого кольца.",
      "Traccia un arco dal corpo verso l’esterno. La pinna si chiude quando rilasci. Disegnale entrambe e guarda la traiettoria tratteggiata in alto a sinistra. Pinne grandi fanno andare più lontano. Punta al centro di ogni cerchio.",
    ],
    fin: [
      '从鱼身往外画一道弧线，当作鱼鳍。',
      'Draw a curved fin out from the body.',
      '体から外へ弧を描いてヒレにしよう。',
      '몸에서 바깥으로 지느러미를 그리세요.',
      'Dessinez une nageoire en arc depuis le corps.',
      'Zeichne einen Flossenbogen vom Körper weg.',
      'Dibuja un arco desde el cuerpo para la aleta.',
      'Desenhe uma nadadeira em arco a partir do corpo.',
      "Vẽ một nét cong từ thân cá ra ngoài để tạo vây.",
      "Bir yüzgeç için gövdeden dışarı doğru yay çiz.",
      "Gambar lengkungan dari badan ke luar untuk membuat sirip.",
      "從魚身往外畫一道弧線，當作魚鰭。",
      "Проведите дугу от туловища наружу, чтобы получился плавник.",
      "Traccia un arco dal corpo verso l’esterno per creare una pinna.",
    ],
    one: [
      '再画另一边，或点镜像补齐。',
      'Draw the other side or tap Mirror.',
      '反対側を描くか、反転をタップ。',
      '다른 쪽을 그리거나 대칭을 누르세요.',
      'Dessinez l’autre côté ou touchez Miroir.',
      'Zeichne die andere Seite oder spiegle sie.',
      'Dibuja el otro lado o usa Espejo.',
      'Desenhe o outro lado ou toque em Espelhar.',
      "Vẽ vây bên kia hoặc nhấn Đối xứng.",
      "Diğer yüzgeci çiz veya Aynala’ya dokun.",
      "Gambar sirip satunya atau ketuk Cerminkan.",
      "再畫另一邊，或點映象補齊。",
      "Нарисуйте второй плавник или нажмите «Отразить».",
      "Disegna l’altra pinna o premi Specchia.",
    ],
    two: [
      '看左上角的泳迹。想右转就画大左鳍。',
      'Watch the preview. Enlarge the left fin for a right turn.',
      '左上の軌跡を確認。右折は左を大きく。',
      '왼쪽 위 경로를 보세요. 왼쪽을 키우면 우회전해요.',
      'Regardez l’aperçu. Agrandissez à gauche pour tourner à droite.',
      'Sieh die Vorschau. Links größer für eine Rechtskurve.',
      'Mira la ruta. Agranda la izquierda para girar a la derecha.',
      'Veja a rota. Aumente a esquerda para virar à direita.',
      "Xem đường bơi ở góc trên trái. Muốn rẽ phải, hãy vẽ vây trái lớn hơn.",
      "Sol üstteki rotaya bak. Sağa dönmek için sol yüzgeci büyüt.",
      "Lihat jalur di kiri atas. Perbesar sirip kiri untuk belok kanan.",
      "看左上角的泳跡。想右轉就畫大左鰭。",
      "Путь виден слева вверху. Чтобы повернуть вправо, увеличьте левый плавник.",
      "Guarda il percorso in alto a sinistra. Ingrandisci la pinna sinistra per virare a destra.",
    ],
    shift: [
      "横拖箭头调鳍宽，往尾巴拖转得更急。",
      "Drag sideways to resize fins, toward the tail for tighter turns.",
      "矢印を横に引くとひれの幅が変わり、尾に寄せると急旋回。",
      "화살표를 옆으로 끌어 폭을 바꾸고, 꼬리 쪽으로 당겨 급회전해요.",
      "Tirez de côté pour élargir la nageoire ou vers la queue pour mieux virer.",
      "Seitlich ziehen ändert die Breite, zum Schwanz hin wird die Kurve enger.",
      "Arrastra de lado para ajustar el ancho o hacia la cola para girar más.",
      "Arraste para os lados para ajustar a largura ou para a cauda para virar mais.",
      "Kéo ngang chỉnh độ rộng vây. Kéo gần đuôi để rẽ gấp.",
      "Eni ayarlamak için yana, dar dönüş için kuyruğa doğru sürükle.",
      "Geser ke samping untuk mengatur lebar, ke ekor untuk belokan tajam.",
      "橫拖箭頭調鰭寬，往尾巴拖轉得更急。",
      "Тяните вбок для ширины, к хвосту для крутого поворота.",
      "Trascina di lato per variare la larghezza, verso la coda per curve strette.",
    ],
    extra: [
      '上下拖鱼鳍上的双箭头可调整位置。收藏后，从作品册打开鱼缸就能一起游。',
      'Drag the arrows on fins to move them. Keep your fish, then open the tank from the gallery.',
      'ヒレの矢印で位置を調整。保存して作品集の水槽で泳がせよう。',
      '화살표로 위치를 바꿔요. 저장하고 작품집에서 어항을 여세요.',
      'Déplacez les nageoires avec les flèches. Gardez vos poissons et ouvrez l’aquarium dans la galerie.',
      'Verschiebe Flossen mit den Pfeilen. Sichere deine Fische und öffne das Aquarium in der Galerie.',
      'Mueve las aletas con las flechas. Guarda tus peces y abre la pecera en la galería.',
      'Mova as nadadeiras pelas setas. Salve os peixes e abra o aquário na galeria.',
      "Kéo mũi tên trên vây lên xuống để đổi vị trí. Lưu cá rồi mở bể cá trong bộ sưu tập để xem chúng cùng bơi.",
      "Yüzgeçteki çift oku yukarı veya aşağı sürükle. Balıklarını kaydet, sonra birlikte yüzmelerini izlemek için albümden akvaryumu aç.",
      "Seret panah ganda ke atas atau bawah untuk menggeser sirip. Simpan ikan lalu buka akuarium di galeri untuk melihat mereka berenang bersama.",
      "上下拖魚鰭上的雙箭頭可調整位置。收藏後，從作品冊開啟魚缸就能一起遊。",
      "Перемещайте плавники вверх и вниз за двойную стрелку. Сохраните рыбок и откройте аквариум в альбоме, чтобы посмотреть, как они плавают вместе.",
      "Trascina su o giù la doppia freccia per spostare la pinna. Salva i pesci e apri l’acquario nell’album per vederli nuotare insieme.",
    ],
    mirror: ['镜像', 'Mirror', '反転', '대칭', 'Miroir', 'Spiegeln', 'Espejo', 'Espelhar', "Đối xứng", "Aynala", "Cerminkan", "映象", "Отразить", "Specchia"],
    swim: ['试游', 'Swim', '泳ぐ', '헤엄', 'Nager', 'Schwimmen', 'Nadar', 'Nadar', "Bơi thử", "Yüzdür", "Coba berenang", "試遊", "Пробный заплыв", "Prova di nuoto"],
    exhibit: ['鱼缸', 'Fish tank', '水槽', '어항', 'Aquarium', 'Aquarium', 'Pecera', 'Aquário', "Bể cá", "Akvaryum", "Akuarium", "魚缸", "Аквариум", "Acquario"],
    redrawHint: [
      '重画一侧就能改变路线，左右一样大能游直。',
      'Redraw one side to turn. Equal fins swim straight.',
      '片側を描き直そう。同じ大きさなら直進。',
      '한쪽을 다시 그리세요. 같은 크기는 직진해요.',
      'Modifiez un côté. Des nageoires égales vont tout droit.',
      'Ändere eine Seite. Gleiche Flossen schwimmen geradeaus.',
      'Cambia un lado. Aletas iguales nadan recto.',
      'Mude um lado. Nadadeiras iguais seguem reto.',
      "Vẽ lại một vây để đổi hướng. Hai vây bằng nhau giúp cá bơi thẳng.",
      "Rotayı değiştirmek için bir yüzgeci yeniden çiz. Eş yüzgeçler düz götürür.",
      "Gambar ulang satu sirip untuk mengubah arah. Sirip simetris membuat ikan lurus.",
      "重畫一側就能改變路線，左右一樣大能遊直。",
      "Перерисуйте один плавник, чтобы изменить путь. Симметричные плавники ведут прямо.",
      "Ridisegna una pinna per cambiare rotta. Con pinne simmetriche il pesce va dritto.",
    ],
    far: [
      '差一点够到最远的环。试试把两边画大些。',
      'Almost there. Enlarge both fins to reach farther.',
      'もう少し。両方大きくすると遠くまで泳げます。',
      '거의 다 왔어요. 양쪽 모두 키워 보세요.',
      'Presque ! Agrandissez les deux nageoires pour aller plus loin.',
      'Fast! Vergrößere beide für mehr Reichweite.',
      'Casi. Agranda las dos para llegar más lejos.',
      'Quase! Aumente as duas para ir mais longe.',
      "Cá chưa chạm tới vòng cuối. Thử vẽ cả hai vây to hơn.",
      "Son halkaya yetişemedin. İki yüzgeci de büyütmeyi dene.",
      "Lingkaran terakhir belum terjangkau. Coba perbesar kedua sirip.",
      "差一點夠到最遠的環。試試把兩邊畫大些。",
      "До дальнего кольца чуть не хватило. Увеличьте оба плавника.",
      "Manca poco all’ultimo cerchio. Prova a ingrandire entrambe le pinne.",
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
    branch: ['回旋水道', 'Slalom', '回遊', '회전', 'Slalom', 'Slalom', 'Eslalon', 'Slalom', "Đường lượn", "Slalom", "Jalur berliku", "迴旋水道", "Слалом", "Slalom"],
    rules: [
      '画好双鳍后点航线。每段点一次切换左转、直游、右转。鱼鳍面积差决定每次能转多急。虚线穿过每个环后试游。',
      'Draw both fins. Open the course and tap each segment to steer left, straight or right. Fin imbalance sets turn strength. Guide the dots through every hoop.',
      '両ヒレを描いてコースへ。各区間をタップして左・直進・右を選択。ヒレの差で曲がり方が変わります。全ての輪を通ろう。',
      '양쪽 지느러미를 그린 뒤 코스를 열어요. 구간을 눌러 좌회전, 직진, 우회전을 정해요. 크기 차로 회전이 바뀌어요. 모든 고리를 통과하세요.',
      'Dessinez les nageoires. Sur le parcours, touchez chaque étape pour tourner ou aller droit. L’écart des nageoires règle le virage. Passez tous les anneaux.',
      'Zeichne Flossen. Tippe auf die Abschnitte für links, gerade oder rechts. Ungleiche Flossen machen engere Kurven. Triff alle Reifen.',
      'Dibuja aletas. En la ruta toca cada tramo para girar o seguir recto. La diferencia de tamaño ajusta el giro. Pasa todos los aros.',
      'Desenhe nadadeiras. Na rota toque nos trechos para virar ou seguir reto. A diferença de tamanho ajusta a curva. Passe pelos aros.',
      "Vẽ hai vây rồi nhấn Lộ trình. Chạm vào từng đoạn để đổi giữa rẽ trái, bơi thẳng và rẽ phải. Hai vây càng chênh lệch, cá càng ngoặt gấp. Khi nét đứt qua đủ các vòng, hãy bơi thử.",
      "İki yüzgeci de çiz ve Rota’ya dokun. Her bölümde düz, sol veya sağ yönü seç. Yüzgeçler arasındaki fark arttıkça dönüş keskinleşir. Kesikli çizgi bütün halkalardan geçince balığı yüzdür.",
      "Gambar kedua sirip lalu ketuk Rute. Ketuk tiap segmen untuk memilih kiri, lurus atau kanan. Selisih ukuran sirip menentukan tajamnya belokan. Coba berenang setelah garis putus-putus melewati semua lingkaran.",
      "畫好雙鰭後點航線。每段點一次切換左轉、直遊、右轉。魚鰭面積差決定每次能轉多急。虛線穿過每個環後試遊。",
      "Нарисуйте оба плавника и нажмите «Маршрут». Нажимайте на участки, чтобы выбрать поворот влево, вправо или движение прямо. Чем больше разница между плавниками, тем круче поворот. Когда пунктир пройдёт через все кольца, запускайте заплыв.",
      "Disegna le due pinne e premi Rotta. Tocca ogni tratto per andare a sinistra, dritto o a destra. Più le pinne sono diverse, più strette saranno le curve. Prova a nuotare quando il tratteggio attraversa ogni cerchio.",
    ],
    course: ['航线', 'Course', 'コース', '코스', 'Parcours', 'Kurs', 'Ruta', 'Rota', "Lộ trình", "Rota", "Rute", "航線", "Маршрут", "Rotta"],
    steer: [
      '点下方箭头改变每段方向，虚线要穿过圆环。',
      'Tap the arrows to steer the dots through the hoops.',
      '下の矢印で点線を輪に通そう。',
      '화살표를 눌러 점선을 고리에 맞춰요.',
      'Touchez les flèches pour viser les anneaux.',
      'Lenke die Punkte mit den Pfeilen durch die Reifen.',
      'Usa las flechas para pasar por los aros.',
      'Use as setas para passar pelos aros.',
      "Chạm các mũi tên phía dưới để đường nét đứt đi qua từng vòng.",
      "Alttaki oklarla yön ver. Kesikli çizgi her halkadan geçsin.",
      "Ketuk panah di bawah agar jalur putus-putus melewati tiap lingkaran.",
      "點下方箭頭改變每段方向，虛線要穿過圓環。",
      "Стрелками внизу проведите пунктир через каждое кольцо.",
      "Usa le frecce in basso per far passare la linea tratteggiata in ogni cerchio.",
    ],
    curve: [
      '左右鳍要一大一小。拉开大小差，可以转得更急。',
      'Make one fin larger for tighter turns.',
      '左右のヒレの差を広げると急に曲がれます。',
      '지느러미 크기 차가 클수록 급히 돌아요.',
      'Une nageoire plus grande resserre les virages.',
      'Für engere Kurven eine Flosse vergrößern.',
      'Agranda una aleta para girar más.',
      'Aumente uma nadadeira para virar mais.',
      "Vẽ một vây lớn, một vây nhỏ. Chênh lệch càng lớn, cá càng ngoặt gấp.",
      "Bir yüzgeci büyük, diğerini küçük çiz. Fark arttıkça dönüş keskinleşir.",
      "Buat satu sirip lebih besar. Makin besar selisihnya, makin tajam belokannya.",
      "左右鰭要一大一小。拉開大小差，可以轉得更急。",
      "Сделайте один плавник крупнее другого. Чем больше разница, тем круче поворот.",
      "Disegna una pinna più grande dell’altra. Maggiore è la differenza, più strette sono le curve.",
    ],
    testAgain: [
      '淡线是上次的路线。调整箭头或回去改鱼鳍。',
      'The faint line shows the last swim. Adjust arrows or fins.',
      '薄い線は前の軌跡。矢印やヒレを調整しよう。',
      '흐린 선은 지난 경로예요. 화살표나 지느러미를 바꿔요.',
      'Le trait pâle montre le dernier essai. Ajustez flèches ou nageoires.',
      'Die blasse Linie zeigt die letzte Fahrt. Passe Pfeile oder Flossen an.',
      'La línea tenue es la ruta anterior. Ajusta las flechas o las aletas.',
      'A linha clara é a rota anterior. Ajuste setas ou nadadeiras.',
      "Nét mờ là đường bơi trước. Chỉnh mũi tên hoặc quay lại sửa vây.",
      "Soluk çizgi önceki rotan. Okları değiştir veya yüzgeçleri düzelt.",
      "Garis pudar menunjukkan rute sebelumnya. Ubah arah panah atau perbaiki sirip.",
      "淡線是上次的路線。調整箭頭或回去改魚鰭。",
      "Бледная линия показывает прошлый путь. Измените стрелки или поправьте плавники.",
      "La linea chiara mostra l’ultimo percorso. Cambia le frecce o torna a ritoccare le pinne.",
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
    if (active !== null || !from.length || dialog.open || app.busy()) return;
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
    canvas.setAttribute('aria-description', t(U.exhibit ? 'tankKeys' : 'keys'));
    $('tip').textContent = lastFlash && now() < until ? t(lastFlash) : app.tip();
    $('progress').textContent = app.status?.() || '';
    const preview = app.busy();
    $('undo').disabled = preview || !history.length;
    $('redo').disabled = preview || !future.length;
    $('reset').disabled = preview;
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
    if (active !== null || app.busy()) return;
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
      if (e.button !== 0 || active !== null || dialog.open) return;
      if (U.exhibit && e.isPrimary) {
        const { x, y } = eventPoint(e);
        return app.inspectFish(x, y);
      }
      if (app.busy()) return;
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
    dialog.classList.toggle('help', redraw === help && !U.exhibit);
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
    if (U.exhibit) {
      panel(t('exhibit'), help);
      sheet.append(
        element('p', app.tip()),
        element('p', t('tankKeys'), 'keys'),
        button(t('resume'), close, 'prime'),
      );
      return;
    }
    panel(t('help'), help);
    const body = element('div', '', 'instructions');
    body.tabIndex = 0;
    body.setAttribute('role', 'region');
    body.setAttribute('aria-label', t('help'));
    body.append(element('p', t('desc')), element('p', t('guide')), element('p', t('shift')));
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
            lastFlash = '';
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
    const bends = [0, 0.36, -0.43, 0, 0.67, -0.68, 0.87, -0.89, 0.23, -0.52, 1.06, -1.12, 0.8, -0.31, 1.21];
    const arc = (bend, s) => {
      const a = (s * bend) / 300;
      return [240 + (bend ? ((1 - cos(a)) * 300) / bend : 0), 393 - (bend ? (sin(a) * 300) / bend : s), a];
    };
    function model(fins) {
      let thrust = 0,
        force = 0;
      fins.forEach((v, i) => {
        if (!v) return;
        let sum = 0;
        v.forEach(([x, y], j) => {
          const [X, Y] = v[(j + 1) % v.length];
          sum += x * Y - y * X;
        });
        let area = min(12500, abs(sum) / 2);
        thrust += area;
        force += (i ? -1 : 1) * area * clamp(1 + (v[0][1] - 213) / 115, 0.48, 1.62);
      });
      return [clamp(force / 7100, -1.4, 1.4), min(342, 157 + thrust / 66)];
    }
    // Stretch along the fin root so that a change in span preserves the drawn outline.
    // Always use the original stroke, even if the handle is dragged against an edge.
    function trimFin(fin, side, dx, dy) {
      const root = fin[0][0], direction = side ? 1 : -1;
      const width = max(...fin.map(([x]) => abs(x - root)));
      const limit = side ? 464 - root : root - 16;
      const span = clamp(width + direction * dx, min(14, width), max(width, limit));
      const scale = width ? span / width : 1;
      const ys = fin.map(([, y]) => y);
      const offset = round(clamp(dy, max(137 - fin[0][1], 66 - min(...ys)), min(283 - fin[0][1], 397 - max(...ys))));
      return fin.map(([x, y]) => [scale === 1 ? x : root + round((x - root) * scale * 100) / 100, y + offset]);
    }
    function route(fins = S.fins) {
      const [curve, length] = model(fins);
      const n = level < 3 ? 1 : level < 8 ? 2 : 3,
        last = level < 3 ? 244 : level < 8 ? 284 : 318;
      const aims = free ? [] : range(n, i => arc(bends[level], last - (n - 1 - i) * 89));
      const pts = range(100, i => arc(curve, (i * length) / 99)),
        tol = level < 3 ? 37 : level < 8 ? 31 : 26;
      const distances = aims.map(([x, y]) => min(...pts.map(([X, Y]) => dist(x, y, X, Y))));
      return { curve, length, aims, pts, tol, distances };
    }
    const ghost = [
      [183, 176],
      [128, 141],
      [47, 192],
      [62, 260],
      [177, 295],
      [187, 261],
    ];
    function fish(x, y, size, a, flap = 0, s = S, colors = hues(), edit = false) {
      at(
        x,
        y,
        () => {
          if (!edit) C.translate(-240, -208);
          let [c, b, q] = colors;
          at(
            238,
            316,
            () => {
              path(
                'M-18 -15Q-21 18 -54 50Q-88 89 -72 107Q-29 112 0 92Q37 116 71 103Q85 76 50 52Q20 27 19 -15Z',
                mix(0, 20, 0, 101, c, q),
              );
              for (let i = -2; i <= 2; i++) line(`M${4 * i} 21Q${10 * i} 56 ${26 * i} 88`, '#99603487', 2);
            },
            0.19 * flap,
          );
          for (let i = 0; i < 2; i++) {
            const v = s.fins[i] || ghost.map(([x, y]) => [i ? 480 - x : x, y]);
            if (!s.fins[i] && !edit) continue;
            at(
              v[0][0],
              v[0][1],
              () => {
                at(-v[0][0], -v[0][1], () => {
                  const p = soften(v) + 'Z';
                  if (!s.fins[i]) {
                    path(p, '#acc3b52e', null);
                    line(p, '#829982', 2.4, [6, 7]);
                    line(
                      i
                        ? 'M308 189L354 175L346 187M354 175L342 168'
                        : 'M172 189L126 175L134 187M126 175L138 168',
                      green,
                      3,
                    );
                  } else {
                    let mask = path(p, mix(235, 242, i ? 380 : 100, 259, b, c), ink, 2.5);
                    C.save();
                    C.clip(mask);
                    for (let j = 1; j <= 5; j++)
                      line(chain([v[0], v[Math.floor((j * (v.length - 1)) / 6)]]), '#fffcd882', 2.3);
                    C.restore();
                  }
                });
              },
              (i ? 1 : -1) * flap * 0.18,
            );
          }
          path(
            'M240 85C151 92 156 224 202 301L223 344Q240 357 257 344L279 301C326 224 328 92 240 85Z',
            mix(200, 125, 295, 315, q, c),
            ink,
            2.7,
          );
          path('M181 154Q187 103 237 96Q173 139 197 250Q166 199 181 154Z', '#fffadc8a', null);
          for (const i of [-1, 1])
            at(
              240 + 52 * i,
              133,
              () => {
                circle(0, 0, 15, white);
                eye(0, -1, 7, false, i);
                line('M-9 42Q0 58 10 44', '#a56f48', 2);
              },
              0.2 * i,
            );
          for (let j = 0; j < 6; j++)
            for (let i = 0; i < 4 - j * 0.4; i++) {
              const m = 3 - Math.floor(j * 0.4);
              at(240 + (i - m / 2) * 22, 202 + 18 * j, () => line('M-10 0Q0 17 10 0', '#80402055', 2));
            }
          path('M196 175Q208 242 240 241Q267 239 281 172Q240 210 196 175Z', white, null);
          path('M218 261Q238 205 253 266Q262 302 240 326Q242 285 218 261Z', b, ink, 1.7);
          line('M240 255Q251 277 242 304', '#fffcda', 2);
          line('M227 107Q240 100 253 107', red, 2.6);
        },
        a,
        size,
      );
    }
    function tank(art = false) {
      const k = box(12, 9, 456, 440, 42, mix(200, 0, 200, 460, '#e0eadc', '#add4d2'), '#8faba0', 2);
      for (let i = 0; i < 8; i++)
        circle(39 + ((i * 41) % 423), 411 - ((i * 113) % 392), 4 + (i % 3) * 2, null, '#fffef1a9', 2);
      return k;
    }
    function rings(pre, tt) {
      const { aims, pts, tol } = route();
      if (pre && U.orig) {
        const original = S.fins.slice();
        original[U.drag] = U.orig;
        line(chain(route(original).pts.map(([x, y]) => [x, y])), '#77654870', 5);
      }
      if (pre) line(chain(pts.map(([x, y]) => [x, y])), '#3c706c', 6, [8, 9]);
      else line(chain(pts.slice(0, round(100 * tt)).map(([x, y]) => [x, y])), '#fffbdd', 3, [5, 7]);
      for (const [x, y] of aims) {
        const good = pts.slice(0, round(100 * tt)).some(([X, Y]) => dist(x, y, X, Y) <= tol);
        circle(x, y, tol, null, good ? green : '#a36839', pre ? 11 : 9);
        circle(x, y, tol, null, good ? '#bddeb0' : '#ffd781', pre ? 6 : 5);
        if (good && !pre) mark(x, y);
      }
    }
    // The curve selected by the fins is conserved. Only the direction can change between gates.
    const courses = [
      [-1, 1, 0],
      [1, -1, 1],
      [0, -1, 1],
      [-1, 0, 1],
      [1, 0, -1],
      [-1, 1, 1, -1],
      [1, -1, -1, 1],
      [1, -1, 0, -1],
      [-1, 0, 1, 1],
      [0, 1, 0, -1],
      [1, -1, -1, 0, 1],
      [-1, 0, 1, 1, -1],
      [0, 1, -1, -1, 1],
      [1, -1, 0, 1, -1],
      [-1, 1, 1, -1, -1],
    ];
    const strength = () =>
      [0.58, 0.66, 0.78, 0.91, 0.97, 0.82, 0.96, 0.64, 1.02, 0.85, 0.68, 1.06, 0.79, 0.9, 1.15][level];
    function track(turns, bend, length) {
      const step = 336 / turns.length,
        span = (step * length) / 342,
        rise = bend * 103;
      let x = 72,
        y = 194,
        arr = [[x, y, pi / 2]];
      for (let j = 0; j < turns.length; j++) {
        let dy = clamp(y + turns[j] * rise, 53, 328) - y;
        for (let i = 1; i <= 24; i++) {
          const t = i / 24;
          arr.push([
            x + span * t,
            y + dy * (0.5 - 0.5 * cos(pi * t)),
            pi / 2 + Math.atan2(dy * pi * sin(pi * t), 2 * span),
          ]);
        }
        x += span;
        y += dy;
      }
      return arr;
    }
    function slalom() {
      const [curve, length] = model(S.fins),
        bend = abs(curve);
      const n = courses[level].length,
        points = track(S.turns, bend, length),
        goal = track(courses[level], strength(), 342);
      const tol = level < 5 ? 29 : level < 10 ? 24 : 20;
      let rings = range(n, i => goal[24 + 24 * i]);
      let distances = rings.map(([x, y], i) => dist(x, y, ...points[24 + 24 * i]));
      return { n, bend, length, points, rings, distances, tol, hit: distances.filter(x => x <= tol).length };
    }
    const sx = (j, n) => 240 + (j - (n - 1) / 2) * 77;
    function mapView(ts, small = false) {
      const { n, bend, length, points, rings, distances, tol } = slalom(),
        npts = points.length - 1;
      let curr = U.run && !small ? round(npts * min(1, U.t / 2200)) : npts;
      let k = tank();
      C.save();
      C.clip(k);
      if (S.ghost && !U.run && !small) line(chain(S.ghost), '#48707444', 4);
      line(chain(points.slice(0, curr + 1)), U.run ? '#fffdf0' : '#4b7271', small ? 6 : 3.8, [7, 6]);
      for (let [i, [x, y]] of rings.entries()) {
        const good = distances[i] <= tol && curr >= (i + 1) * 24;
        circle(x, y, tol, null, good ? '#4d7756' : '#a9783c', 8);
        circle(x, y, tol, null, good ? '#c3ddb3' : '#ffd88a', 4);
        if (!small && !U.run) {
          dot(x, y, 11, '#fffbea');
          label(x, y, i + 1, 16, good ? green : ink);
        }
        if (good && U.run) mark(x, y);
      }
      if (!small) {
        const [x, y, a] = points[U.run ? curr : 0];
        fish(x, y, 0.205, a, U.run ? sin(ts / 90) : 0);
        if (!U.run) {
          line('M25 370H455', '#648982', 1.9, [4, 8]);
          S.turns.forEach((d, j) =>
            at(sx(j, n), 415, () => {
              const ok = distances[j] <= tol;
              box(-32, -28, 64, 56, 13, ok ? '#d2e4b4' : white, ok ? green : '#a28a64', 2);
              at(0, 0, () => line('M-15 0H14L5 -9M14 0L5 9', ok ? green : ink, 3.5), d * 0.88);
              if (ok) mark(25, -23, true, 9);
              else label(-21, -17, j + 1, 13, ink);
            }),
          );
        }
      }
      C.restore();
    }

    const grip = i => [i ? 316 : 164, S.fins[i][0][1] + 16];
    // Measure each drawing around the middle of the fish, including long
    // fins. The tail swings behind this point when the fish turns.
    function shoal(items) {
      const count = items.length;
      const cols = Math.ceil(Math.sqrt(count)), rows = Math.ceil(count / cols);
      const size = count === 1 ? 105 : min(45 + (12 - count) * 2.7, 188 / cols, 181 / rows);
      return items.map(({ S: data, paletteIndex }, i) => {
        const col = i % cols, row = Math.floor(i / cols);
        const across = min(cols, count - row * cols);
        const [curve, length] = model(data.fins);
        let reach = 208;
        for (const fin of data.fins) {
          if (!fin) continue;
          const [x0, y0] = fin[0];
          for (const [x, y] of fin) {
            const swing = 0.18 * min(dist(x0, y0, 240, 244), dist(x, y, x0, y0));
            reach = max(reach, dist(x, y, 240, 244) + swing + 4);
          }
        }
        const radius = size * (0.9 + 0.1 * length / 342);
        const angle = i * 2.4 + 0.4;
        const speed = 22 + length * 0.082;
        return {
          data, colors: palette[paletteIndex], radius, scale: radius / reach,
          curve, speed, angle, turn: 0, phase: i * 1.87,
          x: 240 + (col - (across - 1) / 2) * 431 / cols,
          y: 229 + (row - (rows - 1) / 2) * 418 / rows,
        };
      });
    }
    function swimTogether(group, dt, time) {
      const seconds = min(dt, 42) / 1000;
      // Look ahead before turning. Fin area controls speed and the balance
      // between left and right fins gives each fish its own preferred arc.
      for (const a of group) {
        const dx = cos(a.angle), dy = sin(a.angle);
        const x = a.x + dx * a.speed * 0.65, y = a.y + dy * a.speed * 0.65;
        const margin = a.radius + 58;
        let ax = (max(0, 20 + margin - x) - max(0, x + margin - 460)) * 0.049;
        let ay = (max(0, 17 + margin - y) - max(0, y + margin - 441)) * 0.049;
        for (const b of group) {
          if (b === a) continue;
          const sx = x - b.x - cos(b.angle) * b.speed * 0.42;
          const sy = y - b.y - sin(b.angle) * b.speed * 0.42;
          const d = max(1, Math.hypot(sx, sy));
          const avoid = max(0, a.radius + b.radius + 27 - d) * 0.032 / d;
          ax += sx * avoid;
          ay += sy * avoid;
        }
        const away = dx * ay - dy * ax;
        const direct = dx * ax + dy * ay;
        const drift = 0.43 * a.curve + 0.26 * sin(time * 0.0014 + a.phase);
        const steer = Math.atan2(away + drift * 0.4, 1 + direct);
        const turn = clamp(drift + steer * 1.68, -3.2, 3.2);
        a.turn += (turn - a.turn) * min(1, seconds * 7);
        a.advance = seconds * a.speed / (1 + 0.29 * abs(a.turn) + 0.48 * max(0, -direct));
      }
      for (const a of group) {
        a.angle += a.turn * seconds;
        a.x += cos(a.angle) * a.advance;
        a.y += sin(a.angle) * a.advance;
      }
      for (let pass = 0; pass < 4; pass++) {
        for (let i = 0; i < group.length; i++) {
          const a = group[i];
          for (let j = 0; j < i; j++) {
            const b = group[j], dx = a.x - b.x, dy = a.y - b.y;
            const d = Math.hypot(dx, dy);
            const space = a.radius + b.radius + 3;
            if (d >= space || !d) continue;
            const push = (space - d) / (2 * d);
            a.x += push * dx;
            a.y += push * dy;
            b.x -= push * dx;
            b.y -= push * dy;
          }
        }
        for (const a of group) {
          a.x = clamp(a.x, 19 + a.radius, 461 - a.radius);
          a.y = clamp(a.y, 16 + a.radius, 442 - a.radius);
        }
      }
    }
    function aquarium() {
      for (const f of U.solo || U.group) {
        const x = f.x + 36 * f.scale * cos(f.angle);
        const y = f.y + 36 * f.scale * sin(f.angle);
        fish(x, y, f.scale, f.angle + pi / 2, sin(U.t / 124 + f.phase), f.data, f.colors);
      }
    }
    function watch(index) {
      U.index = index;
      U.solo = index < 0 ? null : shoal([U.art[index]]);
      refresh();
      request();
    }
    function nextFish(step) {
      const n = U.group.length;
      watch((U.index < 0 ? (step > 0 ? 0 : n - 1) : (U.index + step + n) % n));
    }
    function pauseTank() {
      U.paused = !U.paused;
      refresh();
      request();
    }
    function run() {
      if (S.fins.some(x => !x)) return flash('one');
      U.run = 1;
      U.t = 0;
      request();
    }
    return {
      init: () => ({
        fins: [null, null],
        last: 0,
        ...(special ? { turns: courses[level].map(() => 0), plan: false } : {}),
      }),
      draw(ts) {
        if (special && S.plan && !paintOnly && !U.exhibit) {
          mapView(ts);
          return;
        }
        if (!paintOnly && (U.run || U.exhibit)) {
          let k = tank();
          C.save();
          C.clip(k);
          if (U.exhibit) aquarium();
          else {
            const { curve, length } = route(),
              s = min(1, U.t / 2200);
            rings(false, s);
            let [x, y, a] = arc(curve, s * length);
            fish(x, y, 0.264, a, sin(ts / 90));
          }
          C.restore();
          return;
        }
        shadow(241, 414, 95, 15);
        fish(0, 0, 1, 0, 0, S, hues(), true);
        if (special && paintOnly) {
          at(10, 0, () => mapView(ts, true), 0, 0.29);
        }
        if (!free && !paintOnly)
          at(
            8,
            2,
            () => {
              if (special) mapView(ts, true);
              else {
                tank();
                rings(true, 1);
              }
            },
            0,
            0.32,
          );
        if (!paintOnly)
          for (let i = 0; i < 2; i++)
            if (S.fins[i])
              at(...grip(i), () => {
                circle(0, 0, 17, U.drag === i ? '#ffe59c' : '#fff7d9ef', green, 1.8);
                for (const angle of [0, pi / 2])
                  at(0, 0, () => line('M-4 -8L0 -12L4 -8M0 -11V11M-4 8L0 12L4 8', green, 2.1), angle);
              });
      },
      busy: () => !!(U.exhibit || U.run),
      cursor: () => special && S.plan ? null : { point: [191, 213] },
      key(k) {
        const i = Number(k) - 1;
        if (special && S.plan) {
          if (i >= 0 && i < S.turns.length) keys.playAt(sx(i, S.turns.length), 420);
          else if (k === 'escape' || k === 'b') useTool(0);
          else return false;
        } else if (i === 0 || i === 1) keys.aim(i ? 289 : 191, 213);
        else if ((i === 2 || i === 3) && S.fins[i - 2]) keys.aim(...grip(i - 2));
        else if (k === 'm') useTool(0);
        else if (k === 'c') useTool(1);
        else return false;
        return true;
      },
      keyArt() {
        if (special && S.plan)
          S.turns.forEach((_, i) => keyMark(sx(i, S.turns.length) - 24, 390, i + 1));
      },
      down(x, y) {
        if (U.exhibit || U.run) return;
        if (special && S.plan) {
          if (y >= 365) {
            const n = S.turns.length,
              i = round((x - 240) / 77 + (n - 1) / 2);
            if (i >= 0 && i < n)
              mutate(() => {
                S.turns[i] = S.turns[i] === 0 ? -1 : S.turns[i] === -1 ? 1 : 0;
              });
          }
          return;
        }
        if (x < 157 && y < 147 && !free) return;
        for (let i = 0; i < 2; i++)
          if (S.fins[i] && dist(x, y, ...grip(i)) < 25) {
            remember();
            U.drag = i;
            U.x0 = x;
            U.y0 = y;
            U.orig = clone(S.fins[i]);
            S.last = i;
            return;
          }
        remember();
        U.side = x < 240 ? 0 : 1;
        S.last = U.side;
        let i = U.side,
          base = clamp(y, 151, 280),
          root = i ? 289 : 191;
        U.pts = [[root, base]];
        S.fins[i] = [
          [root, base],
          [x, y],
          [root, clamp(base + 70, 160, 308)],
        ];
      },
      move(x, y) {
        if (U.orig) {
          S.fins[U.drag] = trimFin(U.orig, U.drag, round(x - U.x0), y - U.y0);
          return;
        }
        if (!U.pts) return;
        let i = U.side,
          p = U.pts,
          root = i ? 289 : 191;
        x = clamp(x, i ? root : 16, i ? 464 : root);
        y = clamp(y, 80, 392);
        if (dist(x, y, ...p.at(-1)) < 4 || p.length > 190) return;
        p.push([round(x), round(y)]);
        S.fins[i] = [...p, [root, clamp(max(p[0][1] + 42, y), 184, 324)]];
      },
      up(x, y) {
        if (U.orig || U.pts) {
          this.move(x, y);
          U = {};
        }
      },
      step(dt) {
        if (U.exhibit) {
          if (U.paused) return false;
          U.t += dt;
          swimTogether(U.solo || U.group, dt, U.t);
          return true;
        }
        if (U.run) {
          U.t += dt;
          if (U.t > 2640) {
            U.run = 0;
            if (special) {
              const { points, hit, n, distances, tol, length } = slalom();
              S.ghost = points.filter((_, j) => j % 3 === 0).map(([x, y]) => [round(x), round(y)]);
              const miss = max(...distances);
              finished(
                hit === n ? (miss < tol * 0.45 ? 3 : miss < tol * 0.8 ? 2 : 1) : 0,
                hit === n ? '' : length < 316 ? 'far' : 'testAgain',
              );
              return false;
            }
            const r = route(),
              miss = max(...r.distances),
              won = miss <= r.tol;
            finished(
              !won ? 0 : miss < r.tol * 0.48 ? 3 : miss < r.tol * 0.75 ? 2 : 1,
              won ? '' : r.length < 244 ? 'far' : 'redrawHint',
            );
            return false;
          }
          return true;
        }
      },
      tip: () =>
        t(
          U.exhibit
            ? U.group.length > 1 ? 'tankGuide' : 'oneFish'
            : U.run
              ? 'swim'
              : special && S.plan
                ? slalom().length < 297
                  ? 'far'
                  : slalom().bend < 0.22
                    ? 'curve'
                    : 'steer'
                : !S.fins.some(Boolean)
                  ? 'fin'
                  : S.fins.some(f => !f)
                    ? 'one'
                    : U.orig || free || level || abs(model(S.fins)[0]) > 0.1
                      ? 'shift'
                      : 'two',
        ),
      status: () =>
        U.exhibit
          ? (U.solo ? (U.index + 1) + ' / ' : '') + U.group.length
          : special && S.plan
            ? slalom().hit + ' / ' + S.turns.length
            : S.fins.filter(Boolean).length + ' / 2',
      button: () => (U.exhibit ? 'back' : U.run ? 'back' : special && !S.plan ? 'course' : 'swim'),
      tools: () =>
        U.exhibit
          ? [
              [U.paused ? 'resume' : 'pauseTank', pauseTank],
              ...(U.group.length === 1 ? [] : [
                ['nextFish', () => nextFish(1)],
                ['allFish', () => watch(-1), !U.solo, !U.solo],
              ]),
            ]
          : U.run
            ? []
            : special && S.plan
            ? [['back', () => mutate(() => (S.plan = false))]]
            : [
                [
                  'mirror',
                  () =>
                    mutate(() => {
                      let i = S.last;
                      S.fins[1 - i] = S.fins[i].map(([x, y]) => [480 - x, y]);
                    }),
                  false,
                  !S.fins[S.last],
                ],
                ['style', cycle],
              ],
      exhibit() {
        const art = book.list.slice();
        if (!art.length) return;
        U = { exhibit: true, t: 0, paused: reduce.matches, art, group: shoal(art), index: -1 };
      },
      inspectFish(x, y) {
        if (!U.exhibit || U.group.length < 2 || x < 12 || y < 9 || x > 468 || y > 449) return;
        if (U.solo) return watch(-1);
        const i = U.group.findIndex(a => dist(x, y, a.x, a.y) <= a.radius + 5);
        if (i >= 0) watch(i);
      },
      previewKey(k) {
        if (!U.exhibit) return false;
        if (k === ' ') pauseTank();
        else if (U.group.length > 1 && k === 'arrowright') nextFish(1);
        else if (U.group.length > 1 && k === 'arrowleft') nextFish(-1);
        else if (k === 'a') watch(-1);
        else return false;
        return true;
      },
      go() {
        if (U.exhibit || U.run) {
          U = {};
          return;
        }
        if (special && !S.plan) {
          if (S.fins.some(f => !f)) return flash('one');
          mutate(() => (S.plan = true));
          return;
        }
        run();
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
