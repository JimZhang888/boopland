/* Boopland · paper workshop */
(() => {
  'use strict';
  const slug = 'sketch-fish',
    serial = 432,
    count = 15,
    story = serial === 435;
  const extraCount = 15;
  const text = {
    album: ['作品册', 'Gallery', '作品集', '작품집', 'Galerie', 'Galerie', 'Galería', 'Galeria', "Phòng trưng bày", "Galeri", "Galeri", "作品冊", "Галерея", "Galleria"],
    help: ['玩法', 'How to play', '遊び方', '게임 방법', 'Règles', 'Anleitung', 'Cómo jugar', 'Como jogar', "Cách chơi", "Nasıl oynanır", "Cara bermain", "玩法", "Как играть", "Come si gioca"],
    undo: ['撤销', 'Undo', '戻す', '되돌리기', 'Annuler', 'Zurück', 'Deshacer', 'Desfazer', "Hoàn tác", "Geri al", "Urung", "復原", "Отмена", "Annulla"],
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
      "Chơi tự do",
      "Serbest oyun",
      "Main bebas",
      "自由創作",
      "Свободная игра",
      "Gioco libero",
    ],
    next: ['下一关', 'Next', '次へ', '다음', 'Suite', 'Weiter', 'Siguiente', 'Avançar', "Tiếp", "İleri", "Lanjut", "下一關", "Далее", "Avanti"],
    done: ['完成', 'Finish', '完成', '완성', 'Finir', 'Fertig', 'Terminar', 'Concluir', "Hoàn tất", "Bitir", "Selesai", "完成", "Завершить", "Fine"],
    close: ['关闭', 'Close', '閉じる', '닫기', 'Fermer', 'Schließen', 'Cerrar', 'Fechar', "Đóng", "Kapat", "Tutup", "關閉", "Закрыть", "Chiudi"],
    back: ['继续调整', 'Edit', '手直し', '수정', 'Retoucher', 'Bearbeiten', 'Editar', 'Editar', "Sửa", "Düzenle", "Sunting", "繼續調整", "Изменить", "Modifica"],
    save: ['收藏', 'Keep', '保存', '저장', 'Garder', 'Sichern', 'Guardar', 'Salvar', "Giữ", "Sakla", "Simpan", "收藏", "Оставить", "Tieni"],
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
      "Kết thúc một mảnh và nhấn giữ để hiển thị nó ở đây.",
      "Bir parçayı bitir ve burada göstermek için Saklama'ya dokun.",
      "Selesaikan bagian dan tekan Pertahankan untuk menampilkannya di sini.",
      "完成作品後，點收藏就能留在這裡。",
      "Закончить кусок и нажмите держать, чтобы показать его здесь.",
      "Termina un pezzo e tocca Mantieni per visualizzarlo qui.",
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
      "Đã xong rồi!",
      "Hepsi bitti!",
      "Semua selesai!",
      "完成啦！",
      "Все сделано!",
      "Tutto fatto!",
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
      "Chỉ để cho chuyến thăm này. Tải xuống một bản sao để giữ nó.",
      "Bu ziyaret için sakladım. Saklamak için bir kopya indirin.",
      "Dijaga untuk kunjungan ini. Muat turun salinan untuk menyimpannya.",
      "已留在本次作品冊，下載可永久保留。",
      "Сохранил для этого визита. Загрузите копию, чтобы сохранить ее.",
      "Conservato per questa visita. Scarica una copia per conservarla.",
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
      "12 lần tạo cuối cùng",
      "Son 12 yaratılış",
      "12 penciptaan terakhir",
      "保留最近 12 件作品",
      "Последние 12 создания",
      "Ultime 12 creazioni",
    ],
    style: ['换色', 'Colors', '色替え', '색상', 'Couleurs', 'Farben', 'Colores', 'Cores', "Màu", "Renkler", "Warna", "換色", "Цвета", "Colori"],
    hint: ['提示', 'Hint', 'ヒント', '힌트', 'Indice', 'Tipp', 'Pista', 'Dica', "Gợi ý", "İpucu", "Tips", "提示", "Совет", "Aiuto"],
    view: ['欣赏', 'View', '見る', '보기', 'Voir', 'Ansehen', 'Ver', 'Ver', "Xem", "Gör", "Lihat", "欣賞", "Смотреть", "Vedi"],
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
      "Vẽ một cái vây ở mỗi bên. Một cái vây lớn hơn ở bên trái sẽ quay về bên phải. Vây gần đuôi quay nhanh hơn. Bơi qua vòng và thu thập cá của bạn.",
      "Her iki tarafa birer yüzgeç çizin. Daha büyük sol yüzgeç sağa döner. Kuyruğa yakın yüzgeçler daha hızlı döner. Koltukların arasından yüz ve balıklarını topla.",
      "Gambarkan sirip di setiap sisi. Sirip kiri yang lebih besar berputar ke kanan. Sirip dekat ekor berputar lebih cepat. Berenang melalui lingkaran dan mengumpulkan ikan Anda.",
      "在魚身兩側各畫一片鰭。左鰭越大越往右拐，靠尾巴轉得更急。試遊穿環，收藏自己的小魚。",
      "Нарисуйте по плавнику с каждой стороны. Большой левый плавник поворачивает направо. Плавники у хвоста поворачиваются быстрее. Плыть через обруч и собирать рыбу.",
      "Disegna una pinna su ogni lato. Una pinna sinistra più grande gira a destra. Le pinne vicino alla coda girano più velocemente. Nuotare attraverso cerchi e raccogliere il pesce.",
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
      "Vây lưng hơi cong ra khỏi cơ thể và thả ra để đóng mỗi vây. Theo dõi bản xem trước chấm ở trên bên trái. Vây lớn đi xa hơn. Đánh vào trung tâm.",
      "Vücudun dışından bir yayı çek ve her yüzgeci kapatmak için bırak. Sol üstteki noktalı önizlemeyi izleyin. Daha büyük yüzgeçler daha uzaklara gider. Merkezleri hedef al.",
      "Busur keluar dari tubuh dan lepaskan untuk menutup setiap sirip. Ikuti pratinjau bertitik di kiri atas. Sirip yang lebih besar bergerak lebih jauh. Arahkan ke pusat.",
      "從魚身向外劃出弧線，鬆手會封口。左右都畫好後看左上角的虛線預報。兩鰭越大遊得越遠，儘量穿過每個環的中心。",
      "Сдвинуть плавники в сторону от тела и отпустить, чтобы закрыть каждый плавник. Следуйте пунктирному предварительному просмотру в верхнем левом углу. Большие плавники путешествуют дальше. Цель в центре.",
      "Arco fuori dal corpo e rilasciare per chiudere ogni pinna. Segui l'anteprima tratteggiata in alto a sinistra. Le pinne più grandi viaggiano più lontano. Mirare per i centri.",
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
      "Vẽ một cái vây cong ra khỏi cơ thể.",
      "Vücudundan eğri bir yüzgeç çıkar.",
      "Gambarkan sirip melengkung keluar dari tubuh.",
      "從魚身往外畫一道弧線，當作魚鰭。",
      "Нарисуйте изогнутый плавник, выходящий из тела.",
      "Disegna una pinna curva fuori dal corpo.",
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
      "Vẽ bên kia hoặc nhấn Gương.",
      "Diğer tarafı çiz veya Ayna'ya dokunun.",
      "Gambar sisi lain atau tekan Cermin.",
      "再畫另一邊，或點映象補齊。",
      "Нарисуйте другую сторону или нажмите зеркало.",
      "Disegna l'altro lato o tocca Specchio.",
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
      "Xem đoạn phim. Mở rộng vây trái để quay phải.",
      "Önizlemeyi izle. Sağ dönmek için sol yüzgeci büyüt.",
      "Lihatlah previewnya. Memperbesar sirip kiri untuk belok kanan.",
      "看左上角的泳跡。想右轉就畫大左鰭。",
      "Смотрите предварительный просмотр. Увеличьте левый плавник для правого поворота.",
      "Guarda l'anteprima. Ingrandisci la pinna sinistra per una svolta a destra.",
    ],
    shift: [
      '拖双箭头挪动鱼鳍，越靠尾巴转弯越急。',
      'Drag the double arrows. Fins near the tail turn faster.',
      '上下矢印でヒレを移動。尾に近いほど急に曲がるよ。',
      '화살표를 끌어 보세요. 꼬리 근처면 더 급하게 돌아요.',
      'Glissez les flèches. Près de la queue, le virage se resserre.',
      'Ziehe die Pfeile. Nahe am Schwanz wird die Kurve enger.',
      'Arrastra las flechas. Cerca de la cola, el giro se cierra.',
      'Arraste as setas. Perto da cauda, a curva fica mais fechada.',
      "Kéo mũi tên đôi. Vây gần đuôi quay nhanh hơn.",
      "İkili okları çek. Kuyruğa yakın yüzgeçler daha hızlı döner.",
      "Seret panah ganda. Sirip dekat ekor berputar lebih cepat.",
      "拖雙箭頭挪動魚鰭，越靠尾巴轉彎越急。",
      "Перетащите двойные стрелки. Плавники у хвоста поворачиваются быстрее.",
      "Trascinare le doppie frecce. Le pinne vicino alla coda girano più velocemente.",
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
      "Kéo mũi tên trên vây để di chuyển chúng. Giữ cá của anh, sau đó mở cái bể từ hành lang.",
      "Yönlerini hareket ettirmek için okları çek. Balıklarınızı saklayın, sonra galeriden tankınızı açın.",
      "Seret panah pada sirip untuk memindahkan mereka. Simpan ikanmu, lalu buka tangki dari galeri.",
      "上下拖魚鰭上的雙箭頭可調整位置。收藏後，從作品冊開啟魚缸就能一起遊。",
      "Перетащите стрелки на ласты, чтобы переместить их. Держите рыбу, а затем откройте аквариум из галереи.",
      "Trascinare le frecce sulle pinne per spostarli. Tenere il pesce, quindi aprire il serbatoio dalla galleria.",
    ],
    mirror: ['镜像', 'Mirror', '反転', '대칭', 'Miroir', 'Spiegeln', 'Espejo', 'Espelhar', "Gương", "Ayna", "Cermin", "映象", "Зеркало", "Specchio"],
    swim: ['试游', 'Swim', '泳ぐ', '헤엄', 'Nager', 'Schwimmen', 'Nadar', 'Nadar', "Bơi đi", "Yüzme", "Berenang", "試遊", "Плавание", "Nuotare"],
    exhibit: ['鱼缸', 'Fish tank', '水槽', '어항', 'Aquarium', 'Aquarium', 'Pecera', 'Aquário', "Hồ cá", "Balık tank", "Akuarium ikan", "魚缸", "Аквариум", "Serbatoio di pesci"],
    redo: [
      '重画一侧就能改变路线，左右一样大能游直。',
      'Redraw one side to turn. Equal fins swim straight.',
      '片側を描き直そう。同じ大きさなら直進。',
      '한쪽을 다시 그리세요. 같은 크기는 직진해요.',
      'Modifiez un côté. Des nageoires égales vont tout droit.',
      'Ändere eine Seite. Gleiche Flossen schwimmen geradeaus.',
      'Cambia un lado. Aletas iguales nadan recto.',
      'Mude um lado. Nadadeiras iguais seguem reto.',
      "Vẽ lại một bên để quay. Vây ngang bơi thẳng.",
      "Dönmek için bir tarafı yeniden çiz. Eşit yüzgeçler doğru yüzer.",
      "Gambar ulang satu sisi untuk berputar. Sirip yang sama berenang lurus.",
      "重畫一側就能改變路線，左右一樣大能遊直。",
      "Перерисуйте одну сторону, чтобы повернуть. Равные плавники плавают прямо.",
      "Ridisegna un lato per girare. Le pinne uguali nuotano dritte.",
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
      "Gần xong rồi. Mở rộng cả hai vây để đi xa hơn.",
      "Neredeyse geldik. Daha fazla ulaşmak için iki yüzgeci de genişlet.",
      "Hampir sampai. Memperbesar kedua sirip untuk mencapai lebih jauh.",
      "差一點夠到最遠的環。試試把兩邊畫大些。",
      "Почти готово. Увеличьте оба плавника, чтобы добраться дальше.",
      "Ci siamo quasi. Allarga entrambe le pinne per raggiungere più lontano.",
    ],
    regular: ['主线', 'Main', '本編', '기본', 'Base', 'Basis', 'Normal', 'Normal', "Chính", "Ana bölüm", "Utama", "主線", "Сюжет", "Storia"],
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
      "Bir kopyayı düzenleyin",
      "Sunting salinan",
      "開啟副本",
      "Редактирование копии",
      "Modificare una copia",
    ],
    guide2: ['参考', 'Guide', '見本', '참고', 'Modèle', 'Vorlage', 'Modelo', 'Modelo', "Hướng dẫn", "Kılavuz", "Panduan", "參考", "Правила", "Guida"],
    exit: ['返回', 'Back', '戻る', '뒤로', 'Retour', 'Zurück', 'Volver', 'Voltar', "Về", "Geri", "Kembali", "返回", "Назад", "Indietro"],
    test: ['试一试', 'Test', '試す', '시험', 'Essai', 'Test', 'Probar', 'Testar', "Thử", "Dene", "Uji", "試一試", "Проверить", "Prova"],
    branch: ['回旋水道', 'Slalom', '回遊', '회전', 'Slalom', 'Slalom', 'Eslalon', 'Slalom', "Chọc kim", "Slam", "Jarum", "迴旋水道", "Слалом", "Agugliatura"],
    rules: [
      '画好双鳍后点航线。每段点一次切换左转、直游、右转。鱼鳍面积差决定每次能转多急。虚线穿过每个环后试游。',
      'Draw both fins. Open the course and tap each segment to steer left, straight or right. Fin imbalance sets turn strength. Guide the dots through every hoop.',
      '両ヒレを描いてコースへ。各区間をタップして左・直進・右を選択。ヒレの差で曲がり方が変わります。全ての輪を通ろう。',
      '양쪽 지느러미를 그린 뒤 코스를 열어요. 구간을 눌러 좌회전, 직진, 우회전을 정해요. 크기 차로 회전이 바뀌어요. 모든 고리를 통과하세요.',
      'Dessinez les nageoires. Sur le parcours, touchez chaque étape pour tourner ou aller droit. L’écart des nageoires règle le virage. Passez tous les anneaux.',
      'Zeichne Flossen. Tippe auf die Abschnitte für links, gerade oder rechts. Ungleiche Flossen machen engere Kurven. Triff alle Reifen.',
      'Dibuja aletas. En la ruta toca cada tramo para girar o seguir recto. La diferencia de tamaño ajusta el giro. Pasa todos los aros.',
      'Desenhe nadadeiras. Na rota toque nos trechos para virar ou seguir reto. A diferença de tamanho ajusta a curva. Passe pelos aros.',
      "Kéo cả hai vây. Mở đường và nhấn vào mỗi phần để lái trái, thẳng hay phải. Không cân bằng vây tạo ra lực quay. Đưa chấm qua từng vòng.",
      "İki yüzgeci de çek. Kursu açın ve sol, doğru veya sağa dönmek için her bölüme dokunun. Fin dengesizliği dönme gücünü belirler. Noktaları her halkanın içine yönlendir.",
      "Tarik kedua siripnya. Buka jalur dan tekan setiap segmen untuk mengemudi kiri, lurus atau kanan. Fin ketidakseimbangan menetapkan kekuatan putar. Panduan titik-titik melalui setiap hoop.",
      "畫好雙鰭後點航線。每段點一次切換左轉、直遊、右轉。魚鰭面積差決定每次能轉多急。虛線穿過每個環後試遊。",
      "Нарисуйте обе плавники. Откройте курс и нажмите каждый сегмент, чтобы управлять влево, прямо или вправо. Дисбаланс плавника устанавливает прочность поворота. Руководство точек через каждый обруч.",
      "Disegna entrambe le pinne. Apri il percorso e tocca ogni segmento per sterzare a sinistra, dritto o destra. Lo squilibrio delle pinne imposta la forza di svolta. Guida i punti attraverso ogni cerchio.",
    ],
    course: ['航线', 'Course', 'コース', '코스', 'Parcours', 'Kurs', 'Ruta', 'Rota', "Đường", "Kurs", "Kursus", "航線", "Курс", "Corso"],
    steer: [
      '点下方箭头改变每段方向，虚线要穿过圆环。',
      'Tap the arrows to steer the dots through the hoops.',
      '下の矢印で点線を輪に通そう。',
      '화살표를 눌러 점선을 고리에 맞춰요.',
      'Touchez les flèches pour viser les anneaux.',
      'Lenke die Punkte mit den Pfeilen durch die Reifen.',
      'Usa las flechas para pasar por los aros.',
      'Use as setas para passar pelos aros.',
      "Nhấn vào mũi tên để điều khiển các chấm qua vòng tròn.",
      "Noktaları halkalardan geçirmek için oklara dokun.",
      "Tekan panah untuk memandu titik-titik melalui lingkaran.",
      "點下方箭頭改變每段方向，虛線要穿過圓環。",
      "Нажмите на стрелки, чтобы направить точки через обруч.",
      "Toccare le frecce per guidare i punti attraverso i cerchi.",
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
      "Làm một cái vây lớn hơn cho những vòng xoay chặt hơn.",
      "Daha sıkı dönmeler için bir yüzgeci daha büyük yap.",
      "Buat satu sirip lebih besar untuk putaran yang lebih ketat.",
      "左右鰭要一大一小。拉開大小差，可以轉得更急。",
      "Сделайте один плавник больше для более жестких поворотов.",
      "Fai una pinna più grande per curve più strette.",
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
      "Đường mờ biểu thị bơi cuối cùng. Điều chỉnh mũi tên hay vây.",
      "Soluk çizgi son yüzüşü gösteriyor. Okları veya yüzgeçleri düzelt.",
      "Garis pucat menunjukkan berenang terakhir. Setel panah atau sirip.",
      "淡線是上次的路線。調整箭頭或回去改魚鰭。",
      "Слабая линия показывает последний заплыв. Регулировка стрелок или плавников.",
      "La linea debole mostra l'ultimo nuoto. Regolare frecce o pinne.",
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
  const saveKey = 'boopland:' + slug + ':v1';
  let book = { level: 0, stars: {}, list: [], draft: null },
    blocked = false;
  try {
    let data = JSON.parse((F?.storage ?? localStorage).getItem(saveKey));
    if (data && Array.isArray(data.list) && data.stars) Object.assign(book, data);
  } catch {}
  book.extra ??= {};
  let special = !!book.draft?.special,
    level = F?.pick(count) ?? clamp(book.level | 0, 0, count - 1),
    free = false,
    S,
    U = {},
    history = [],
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
  function persist() {
    if (!S) return;
    if (!free && !special) book.level = level;
    book.draft = { level, free, special, S: clone(S), paletteIndex };
    try {
      (F?.storage ?? localStorage).setItem(saveKey, JSON.stringify(book));
      blocked = false;
    } catch {
      blocked = true;
    }
  }
  function remember() {
    history.push([clone(S), paletteIndex]);
    if (history.length > 48) history.shift();
  }
  function resume() {
    U = {};
    if (app.resume) app.resume();
  }
  function undo() {
    if (!history.length) return;
    [S, paletteIndex] = history.pop();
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
    $('session').textContent = F?.saveNote || '';
    $('tip').textContent = lastFlash && now() < until ? t(lastFlash) : app.tip();
    $('progress').textContent = app.status?.() || '';
    $('undo').disabled = !history.length;
    $('main').textContent = t(app.button?.() || 'done');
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
  function start(i = level, blank = false, recover = false, variant = false) {
    special = variant && !blank;
    if (recover) i = clamp(book.draft?.level ?? i, 0, (special ? extraCount : count) - 1);
    active = null;
    history = [];
    lastFlash = '';
    level = i;
    free = blank;
    paletteIndex = i % 5;
    S = app.init();
    if (recover && book.draft && book.draft.level === i && book.draft.free === blank) {
      S = book.draft.S;
      paletteIndex = book.draft.paletteIndex | 0;
    }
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
  function handle(e) {
    if (active !== null && active !== e.pointerId) return;
    if (e.type !== 'pointerdown' && active === null) return;
    let { x, y } = eventPoint(e);
    if (e.type === 'pointerdown') {
      if (e.button !== 0 || active !== null) return;
      canvas.setPointerCapture(e.pointerId);
      active = e.pointerId;
      lastFlash = '';
      app.down?.(x, y);
    } else if (active !== null) {
      if (e.type === 'pointermove') app.move?.(x, y);
      else {
        active = null;
        app.up?.(x, y, e.type === 'pointercancel');
        persist();
      }
    }
    refresh();
    request();
  }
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
    panel(t('help'), help);
    sheet.append(element('p', t('desc')), element('p', t('guide')));
    if (text.extra) sheet.append(element('p', t('extra')));
    sheet.append(element('h2', t('branch')), element('p', t('rules')));
    sheet.append(button(t('resume'), close, 'prime'));
  }
  function visit(i, variant, blank = false) {
    if (i === level && variant === special && blank === free) return;
    const key = variant ? 'extra' : blank ? 'free' : 'main';
    book.folders ??= {};
    book.folders[special ? 'extra' : free ? 'free' : 'main'] = clone(book.draft);
    const prior = book.folders[key];
    if (prior && prior.level === i) {
      book.draft = prior;
      start(i, blank, true, variant);
    } else start(i, blank, false, variant);
  }
  function menu(variant = special) {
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
      if (story && !variant && i && !book.stars[i - 1]) b.disabled = true;
      b.append(element('small', stars((variant ? book.extra : book.stars)[i] || 0)));
      grid.append(b);
    }
    sheet.append(grid);
    if (!story)
      sheet.append(
        button(
          t('free'),
          () => {
            close();
            visit(book.folders?.free?.level ?? level, false, true);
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
        special = !!item.special;
        free = item.free;
        level = item.level;
        paletteIndex = item.paletteIndex;
        S = clone(item.S);
        history = [];
        active = null;
        lastFlash = '';
        resume();
        commit();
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
        start(free ? level : (level + 1) % limit, free, false, special);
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
    function route() {
      const [curve, length] = model(S.fins);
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
          if (U.exhibit) {
            book.list.slice(0, 7).forEach(({ S: data, paletteIndex: pii }, i) => {
              let [curve, len] = model(data.fins),
                a = (U.t || 0) * 0.00024 * (1 + abs(curve)) * (curve > 0 ? 1 : -1) + i * 2.3;
              const r = clamp(len * 0.41 - abs(curve) * 38, 48, 138);
              fish(
                235 + sin(i * 3) * 58 + r * cos(a),
                233 + cos(i * 7) * 48 + r * sin(a),
                0.31,
                a + (curve > 0 ? pi : 0),
                sin(ts / 120 + i),
                data,
                palette[pii],
              );
            });
          } else {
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
                circle(0, 0, 14, '#fff7d9dc', green, 1.8);
                line('M-5 -4L0 -10L5 -4M0 -9V9M-5 4L0 10L5 4', green, 2.4);
              });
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
          let minY = min(...U.orig.map(v => v[1])),
            maxY = max(...U.orig.map(v => v[1]));
          const dy = round(
            clamp(y - U.y0, max(137 - U.orig[0][1], 66 - minY), min(283 - U.orig[0][1], 397 - maxY)),
          );
          S.fins[U.drag] = U.orig.map(([x, y]) => [x, y + dy]);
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
        if (U.run || U.exhibit) {
          U.t += dt;
          if (U.run && U.t > 2640) {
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
              won ? '' : r.length < 244 ? 'far' : 'redo',
            );
            return false;
          }
          return true;
        }
      },
      tip: () =>
        t(
          U.exhibit
            ? 'exhibit'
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
                    : free || level
                      ? 'shift'
                      : 'two',
        ),
      status: () =>
        U.exhibit
          ? ''
          : special && S.plan
            ? slalom().hit + ' / ' + S.turns.length
            : S.fins.filter(Boolean).length + ' / 2',
      button: () => (U.exhibit ? 'back' : U.run ? 'back' : special && !S.plan ? 'course' : 'swim'),
      tools: () =>
        U.run || U.exhibit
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
        U = { exhibit: true, t: 0 };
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
  $('pick').onclick = () => menu();
  $('branch').onclick = () => menu(!special);
  $('help').onclick = help;
  $('gallery').onclick = album;
  $('undo').onclick = undo;
  $('reset').onclick = () => {
    if (active === null) {
      let old = clone(S),
        colour = paletteIndex;
      start(level, free, false, special);
      history.push([old, colour]);
      refresh();
    }
  };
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
    view?.();
    request();
  });
  window.addEventListener('pagehide', persist);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) persist();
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
  start(level, !!book.draft?.free, true, special);
  fit();
})();
