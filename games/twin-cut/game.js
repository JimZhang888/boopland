/* Boopland · paper workshop */
(() => {
  'use strict';
  const slug = 'twin-cut',
    serial = 412,
    count = 12,
    story = serial === 435;
  const extraCount = 12;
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
      "Cắt qua các chấm để tạo ra hai mặt. Đi mắt sau khi mở tờ giấy.",
      "İki yüz yapmak için noktaları kesin. Gazeteyi açtıktan sonra gözlerini hareket ettirin.",
      "Potong melalui titik-titik untuk membuat dua wajah. Memindahkan mata mereka setelah membuka kertas.",
      "從頂端一路剪到底，穿過圓點。展開看兩張小臉，再給它們挪挪眼睛。",
      "Разрезать вниз через точки, чтобы сделать две лица. Движение глаз после открытия бумаги.",
      "Tagliare attraverso i punti per fare due facce. Muovi i loro occhi dopo aver aperto il foglio.",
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
      "Kéo cái kéo đi. Chấm chạm màu xanh lá cây. Nâng và tiếp tục bất cứ lúc nào. Kéo rìa để thay đổi hình dạng, hoặc nhấn vào mắt để thay đổi biểu cảm.",
      "Makasları çek. Dokunulan noktalar yeşil olur. Her an kaldırıp devam edebilirsin. Kenarını yeniden biçimlendirmek için çekin, ya da ifadesini değiştirmek için bir göze dokunun.",
      "Tarik guntingnya. Titik yang disentuh berubah menjadi hijau. Angkat dan lanjutkan kapanpun. Seret tepi untuk membentuknya kembali, atau tap mata untuk mengubah ekspresinya.",
      "拖曳剪刀，碰到的圓點會變綠。鬆手後可以接著剪。剪完拖曳切邊修形，點眼睛切換表情。",
      "Перетащите ножницы. Прикосновенные точки становятся зелеными. Поднять и продолжить в любое время. Перетащите край, чтобы изменить его форму, или нажмите глаз, чтобы изменить свое выражение.",
      "Trascina le forbici. I punti toccati diventano verdi. Sollevare e continuare in qualsiasi momento. Trascina il bordo per rimodellarlo o tocca un occhio per cambiarne l'espressione.",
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
      "Kéo kéo xuống qua các chấm.",
      "Makasları noktaların arasına çek.",
      "Seret gunting ke bawah melalui titik-titik.",
      "從上面的小剪刀往下拖，穿過圓點。",
      "Перетащите ножницы вниз через точки.",
      "Trascinare le forbici verso il basso attraverso i punti.",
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
      "Vẽ mũi hay mắt. Đánh mắt để nháy mắt.",
      "Burnunu ya da gözlerini çiz. Gözlerini kırpmak için dokun.",
      "Tarik hidung atau mata. Tekan mata untuk berkedip.",
      "拖曳鼻尖或眼睛，點眼睛換表情。",
      "Передайте нос или глаза. Нажмите глаза, чтобы моргнуть.",
      "Trascinare il naso o gli occhi. Toccare gli occhi per battere le palpebre.",
    ],
    join: ['合拢', 'Join', '合わせる', '합치기', 'Réunir', 'Zusammen', 'Unir', 'Juntar', "Gia nhập", "Katıl", "Bergabung", "合攏", "Объединение", "Partecipa"],
    open: ['分开', 'Open', '開く', '펼치기', 'Ouvrir', 'Öffnen', 'Separar', 'Separar', "Mở", "Aç", "Buka", "分開", "Открыть", "Apri"],
    miss: [
      '合拢纸片，拖切边靠近剩下的圆点。',
      'Join the paper and drag the edge toward the other dots.',
      '紙を合わせて、縁を残りの丸へ引こう。',
      '종이를 합쳐 가장자리를 남은 점에 맞추세요.',
      'Réunissez le papier et tirez le bord vers les points restants.',
      'Füge das Papier zusammen und ziehe den Rand zu den übrigen Punkten.',
      'Une el papel y ajusta el borde a los puntos que faltan.',
      'Junte o papel e ajuste a borda aos pontos restantes.',
      "Gặp lại giấy và kéo cạnh về phía các chấm khác.",
      "Kağıda katıl ve kenarlarını diğer noktalara doğru çek.",
      "Bergabunglah dengan kertas dan seret tepinya ke titik-titik lainnya.",
      "合攏紙片，拖切邊靠近剩下的圓點。",
      "Присоединитесь к бумаге и перетащите край к другим точкам.",
      "Unisci la carta e trascina il bordo verso gli altri punti.",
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
      "Vẽ một đường nét từ cái kéo.",
      "Makaslardan aşağıya doğru bir profil çiz.",
      "Gambar profil dari gunting.",
      "從剪刀往下畫一條喜歡的輪廓。",
      "Нарисуйте профиль вниз от ножниц.",
      "Disegna un profilo giù dalle forbici.",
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
    branch: ['镂花面具', 'Masks', '切り絵', '가면', 'Masques', 'Masken', 'Máscaras', 'Máscaras', "Mặt nạ", "Maskeler", "Topeng", "鏤花面具", "Маски", "Maschere"],
    rules: [
      '先穿过圆点剪开纸面，再选花样，在左脸点出虚线里的花，右脸会对称镂空。错了再点一下取下。也可在自由创作里剪自己的花纹。',
      'Cut through the dots. Choose a punch and tap the outlined shapes on the left cheek. The right mirrors each cut. Tap again to remove. Make your own in free play.',
      '点を通って切り、型を選んで左の点線に穴を開けよう。右にも写ります。再タップで消去。自由制作で模様を作れます。',
      '점을 따라 자르고 무늬를 골라 왼쪽 볼에 찍어요. 오른쪽에도 비쳐요. 다시 누르면 지워요. 자유 창작도 가능해요.',
      'Découpez par les points, choisissez le poinçon et touchez les formes à gauche. La droite suit. Retouchez pour effacer. Créez en mode libre.',
      'Schneide durch die Punkte. Wähle eine Form und tippe links auf die Konturen. Rechts spiegelt mit. Erneut tippen löscht. Eigene Muster im freien Spiel.',
      'Corta por los puntos, elige un molde y toca los contornos izquierdos. Se refleja a la derecha. Toca de nuevo para borrar. Crea en modo libre.',
      'Corte pelos pontos. Escolha um molde e toque nos contornos da esquerda. O outro lado acompanha. Toque de novo para apagar. Crie no modo livre.',
      "Cắt qua những chấm. Chọn một cái đấm và gõ vào hình dạng được vẽ trên má trái. Đường thẳng phải phản chiếu mỗi đoạn cắt. Nhấn lại để gỡ bỏ. Tự tạo ra trong tự do chơi.",
      "Noktaları kesin. Bir yumruk seçin ve sol yanağının üzerindeki çizgili şekilleri vurun. Sağ taraf her kesimi yansıtıyor. Silmek için tekrar dokun. Özgürce oyna.",
      "Potong titik-titiknya. Pilihlah pukulan dan tekan bentuk yang digambarkan di pipi kiri. Celah kanan mencerminkan setiap potongan. Tekan lagi untuk menghilangkan. Buatlah sendiri dalam permainan bebas.",
      "先穿過圓點剪開紙面，再選花樣，在左臉點出虛線裡的花，右臉會對稱鏤空。錯了再點一下取下。也可在自由創作裡剪自己的花紋。",
      "Разрезать точки. Выберите удар и нажмите на очерченные формы на левой щеке. Правая зеркала каждого разреза. Нажмите еще раз, чтобы удалить. Создайте свой собственный в свободной игре.",
      "Tagliare attraverso i punti. Scegli un pugno e toccare le forme delineate sulla guancia sinistra. La destra riflette ogni taglio. Toccare di nuovo per rimuovere. Crea il tuo gioco libero.",
    ],
    punch: ['镂花', 'Punch', '型抜き', '찍기', 'Percer', 'Stanzen', 'Troquel', 'Furar', "Đánh", "Çiçek", "Floral", "鏤花", "Пунш", "Pugno"],
    tapStamp: [
      '点左脸虚线镂花，点工具换花样。',
      'Tap a dashed shape on the left. Change punch below.',
      '左の点線をタップ。下で型を変更。',
      '왼쪽 점선을 눌러요. 아래에서 무늬를 바꿔요.',
      'Touchez les pointillés à gauche. Changez de poinçon en bas.',
      'Tippe links auf die Kontur. Wechsle unten die Form.',
      'Toca el contorno izquierdo. Cambia el molde abajo.',
      'Toque no contorno esquerdo. Troque o molde abaixo.',
      "Nhấn vào hình chữ nhật ở bên trái. Thay đổi đòn tấn công.",
      "Sol taraftaki noktalı bir şekle dokunun. Aşağıda dövme değiştir.",
      "Tap bentuk bergaris di sebelah kiri. Ubah pukulan di bawah.",
      "點左臉虛線鏤花，點工具換花樣。",
      "Нажмите пунктирную форму слева. Изменение удара ниже.",
      "Toccare una forma tratteggiata a sinistra. Cambiare punzone sotto.",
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
      "Hai má giống nhau. Thử di chuyển mắt đi.",
      "İki yanak da aynı. Gözlerini hareket ettir.",
      "Kedua pipinya cocok. Coba gerakkan matamu.",
      "兩邊花紋都亮了。可以調眼睛和表情。",
      "Обе щеки совпадают. Попробуй двигать глазами.",
      "Entrambe le guance corrispondono. Prova a muovere gli occhi.",
    ],
    p0: ['花瓣', 'Petal', '花びら', '꽃잎', 'Pétale', 'Blatt', 'Pétalo', 'Pétala', "Cánh hoa", "Yaprak", "Bunga", "花瓣", "Лепесток", "Petalo"],
    p1: ['星星', 'Star', '星', '별', 'Étoile', 'Stern', 'Estrella', 'Estrela', "Sao", "Yıldız", "Bintang", "星星", "Звезда", "Stella"],
    p2: ['爱心', 'Heart', 'ハート', '하트', 'Cœur', 'Herz', 'Corazón', 'Coração', "Tình yêu", "Kalp", "Cinta", "愛心", "Сердце", "Cuore"],
    p3: ['雪花', 'Snow', '雪', '눈꽃', 'Neige', 'Schnee', 'Nieve', 'Neve', "Tuyết", "Kar", "Salju", "雪花", "Снег", "Neve"],
    ears: [
      '点耳朵换造型。点脸颊镂花，按住拖动调大小和角度。',
      'Tap ears to restyle. Press a cheek and drag to size and turn the cutout.',
      '耳をタップして変更。頬からドラッグして型の大きさと角度を調整。',
      '귀를 눌러 바꿔요. 볼을 누르고 끌어 크기와 각도를 맞춰요.',
      'Touchez les oreilles. Glissez sur la joue pour tourner et agrandir.',
      'Tippe auf die Ohren. Ziehe auf der Wange für Größe und Winkel.',
      'Toca las orejas. Arrastra en la mejilla para girar y cambiar tamaño.',
      'Toque nas orelhas. Arraste na bochecha para girar e redimensionar.',
      "Nhấn tai để thay đổi. Nhấn vào một gò má và kéo đến kích thước và quay cái cắt.",
      "Yeniden tasarlamak için kulakları vur. Yanaklarına bas ve büyüklüğüne göre çek ve kesitleri çevir.",
      "Tekan telinga untuk mengubah gaya. Tekan pipi dan seret ke ukuran dan putar potongan.",
      "點耳朵換造型。點臉頰鏤花，按住拖曳調大小和角度。",
      "Нажмите уши, чтобы рестилей. Нажмите щёку и перетащите на размер и поверните вырез.",
      "Toccare le orecchie per rimodellare. Premere una guancia e trascinare per dimensionare e ruotare il ritaglio.",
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
      if (!special && dist(q, y, ...S.eyes[0]) < 27) return false;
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
          if (!S.complete) advance(x, y);
        } else adjust(x, y);
      },
      up(x, y) {
        if (U.only) {
          U.only = false;
          U.turn = null;
          return;
        }
        if (U.wait) {
          history.pop();
          U.wait = false;
          return;
        }
        if (U.draw) {
          if (!S.complete && S.n < 87) advance(x, y);
        } else if (U.eye >= 0 && dist(x, y, ...U.start) < 9) S.sleep[U.eye] = !S.sleep[U.eye];
      },
      tip: () =>
        t(
          !S.complete
            ? free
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
