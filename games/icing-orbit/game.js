/* Boopland · paper workshop */
(() => {
  'use strict';
  const slug = 'icing-orbit',
    serial = 455,
    count = 20,
    story = serial === 442 || serial === 466;
  const text = {
    title: [
      '奶油转一圈',
      'Icing in Bloom',
      'くるくるクリーム',
      '빙글빙글 생크림',
      'Fleurs de crème',
      'Sahneblüten',
      'Flores de crema',
      'Flores de glacê',
      "Xoay kem một vòng",
      "Krema spirali",
      "Putaran Krim",
      "奶油轉一圈",
      "Вихрь крема",
      "Giro di panna",
    ],
    desc: [
      '横拖裱花嘴，在旋转的蛋糕上挤出花瓣。换色重放手势，再添一层。',
      'Slide the piping tip across a spinning cake to draw petals. Replay your gesture in another color.',
      '回るケーキに横の動きで花びらを絞り、色を変えて重ねよう。',
      '돌아가는 케이크에 꽃잎을 짜고 다른 색으로 동작을 재생해 겹쳐요.',
      'Déplacez la douille sur un gâteau tournant pour tracer des pétales. Rejouez le geste dans une autre couleur.',
      'Ziehe die Tülle über den drehenden Kuchen. Wiederhole deine Blüten in einer zweiten Farbe.',
      'Mueve la manga sobre la tarta giratoria y dibuja pétalos. Repite el gesto en otro color.',
      'Mova o bico sobre o bolo giratório para desenhar pétalas. Repita o gesto em outra cor.',
      "Đẩy đầu ống qua một chiếc bánh xoay để vẽ cánh hoa. Lặp lại cử chỉ của anh bằng màu khác.",
      "Yapraklar çizmek için boru ucunu dönen bir kek üzerine sürükle. Jesteği başka bir renkte tekrarla.",
      "Seret ujung pipa melewati kue yang berputar untuk menggambar bunga. Ulangi gerakanmu dengan warna lain.",
      "橫拖裱花嘴，在旋轉的蛋糕上擠出花瓣。換色重放手勢，再添一層。",
      "Скользите наконечник трубы через вращающийся торт, чтобы нарисовать лепестки. Повторите жест в другом цвете.",
      "Fai scorrere la punta del piping su una torta rotante per disegnare i petali. Ripetere il gesto in un altro colore.",
    ],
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
    draft: ['未完草稿', 'Draft', '下書き', '초안', 'Brouillon', 'Entwurf', 'Borrador', 'Rascunho', "Dự thảo", "Taslak", "Draf", "未完草稿", "Проект", "Bozza"],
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
    guide: [
      '按住画面就挤奶油，横拖改变花嘴离圆心的距离。让花嘴跟着虚线经过右侧的小圆环。松手会收尖，一整圈后自动停。',
      'Hold to pipe and drag horizontally to change the radius. Follow the guide through the ring on the right. Release for a tip. One full turn stops automatically.',
      '押して絞り、横に動かして半径を調整。右の輪で点線を追おう。離すと先が細くなり、一周で自動停止。',
      '꾹 눌러 짜고 가로로 끌어 반경을 바꿔요. 오른쪽 고리에서 점선을 따라가요. 놓으면 가늘어지고 한 바퀴 후 멈춰요.',
      'Pressez pour pocher et glissez horizontalement. Suivez les pointillés dans le cercle à droite. Relâchez pour affiner. Arrêt après un tour.',
      'Halte zum Spritzen, ziehe seitlich für den Radius. Folge der Vorlage am rechten Ring. Loslassen zieht eine Spitze. Nach einer Runde stoppt es.',
      'Mantén para decorar y desliza de lado para ajustar el radio. Sigue la guía en el aro derecho. Suelta para afinar. Se detiene al dar una vuelta.',
      'Segure para confeitar e deslize de lado para ajustar o raio. Siga o guia no aro direito. Solte para afinar. Para após uma volta.',
      "Giữ vào ống và kéo ngang để thay đổi bán kính. Theo hướng dẫn viên qua vòng tròn bên phải. Thôi đi, để tôi cho cậu một lời khuyên. Một vòng xoay hoàn chỉnh sẽ tự động dừng lại.",
      "Yarıçapı değiştirmek için boruya basılı tutun ve yatay olarak çekin. Sağdaki halkadan rehberi izleyin. Bağış için bırakın. Bir tam dönüş otomatik olarak durdurulur.",
      "Tahan pada pipa dan seret secara horizontal untuk mengubah radius. Ikuti panduan melalui cincin di sebelah kanan. Lepaskan untuk tip. Satu putaran penuh berhenti secara otomatis.",
      "按住畫面就擠奶油，橫拖改變花嘴離圓心的距離。讓花嘴跟著虛線經過右側的小圓環。鬆手會收尖，一整圈後自動停。",
      "Удерживайте трубу и перетаскивайте горизонтально, чтобы изменить радиус. Следуйте за гидом через кольцо справа. Отпустите за чаевые. Один полный поворот останавливается автоматически.",
      "Tenere premuto il tubo e trascinare orizzontalmente per cambiare il raggio. Segui la guida attraverso l'anello sulla destra. Rilasciare per una mancia. Un giro completo si ferma automaticamente.",
    ],
    extra: [
      '后面的蛋糕需要内外两层。换色重放会缩小手势，再转半瓣。也能自己重画一圈。撤销会取下上一笔。',
      'Later cakes need two layers. Replay shrinks and offsets your gesture in a new color. Draw by hand instead if you like. Undo removes a stroke.',
      '後半は二重に。色を変えて再生すると小さくずらして重ねます。手描きや一筆戻すこともできます。',
      '뒤에는 두 겹이 필요해요. 재생하면 색을 바꾸고 반 칸 옮겨 작게 그려요. 직접 그리거나 한 획 취소해도 돼요.',
      'Plus tard, faites deux couches. Rejouer réduit et décale le geste dans une autre couleur. Vous pouvez aussi redessiner ou annuler un trait.',
      'Später brauchst du zwei Lagen. Wiederholen verkleinert und versetzt die Geste in neuer Farbe. Zeichne selbst oder nimm einen Zug zurück.',
      'Luego se necesitan dos capas. Repetir reduce y desfasa el gesto en otro color. También puedes dibujar otra vuelta o deshacer.',
      'Depois faça duas camadas. Repetir reduz e desloca o gesto em outra cor. Também pode desenhar outra volta ou desfazer.',
      "Bánh sau này cần hai lớp. Lặp lại thu nhỏ và xoay chuyển cử chỉ của bạn thành một màu mới. Nếu muốn, hãy vẽ tay. Undo xóa một đường vẽ.",
      "Daha sonraki keklerin iki katmanı gerekir. Replay, hareketinizi küçültüp yeni bir renk ile değiştirir. İstediğinizde elinizle çizebilirsiniz. Geri al bir vuruşu kaldırır.",
      "Kue kemudian membutuhkan dua lapisan. Replay mengurangi dan mengganti gerak tubuhmu dengan warna baru. Gambar dengan tangan sebaliknya jika Anda suka. Undo menghapuskan sebuah stroke.",
      "後面的蛋糕需要內外兩層。換色重放會縮小手勢，再轉半瓣。也能自己重畫一圈。復原會取下上一筆。",
      "Позднее тортов нужно два слоя. Реплей уменьшает и смещает ваш жест в новом цвете. Рисовать вручную вместо, если вам нравится. Отменить удаляет ход.",
      "Torte successive hanno bisogno di due strati. Replay riduce e sposta il tuo gesto in un nuovo colore. Disegna a mano invece, se ti piace. Annulla rimuove un tratto.",
    ],
    branch: ['自由裱花', 'Studio', '自由制作', '자유 장식', 'Atelier', 'Atelier', 'Taller', 'Ateliê', "Phòng thu", "Stüdyo", "Kreativitas bebas", "自由裱花", "Студия", "Libertà di creazione"],
    pipe: [
      '按住一圈。左右滑，让花嘴靠近右侧的小圆环。',
      'Hold for a turn. Slide sideways toward the ring on the right.',
      '一周押して、左右に動かし右の輪を追おう。',
      '한 바퀴 누르고 좌우로 움직여 오른쪽 고리를 따라요.',
      'Maintenez un tour. Visez le cercle de droite en glissant.',
      'Halte eine Runde. Ziehe seitlich zum Ring rechts.',
      'Mantén una vuelta. Desliza hacia el aro derecho.',
      'Segure por uma volta. Deslize até o aro direito.',
      "Chờ một chút. Đẩy sang bên phải.",
      "Bir dakika bekle. Sağdaki halkaya doğru yan yana kaydırın.",
      "Tunggu sebentar. Slide ke samping menuju cincin di sebelah kanan.",
      "按住一圈。左右滑，讓花嘴靠近右側的小圓環。",
      "Подожди, пока поворачиваю. Скользите вбок к кольцу справа.",
      "Fermatevi per un giro. Fai scorrere lateralmente verso l'anello a destra.",
    ],
    pipeFree: [
      '按住挤奶油，横拖画花瓣，重放添一层。',
      'Hold to pipe. Slide for petals. Replay adds a layer.',
      '押して絞り、横に動かして花びらに。再生で重ねます。',
      '눌러 짜고 가로로 끌어 꽃잎을 그려요. 재생하면 겹쳐요.',
      'Pressez, glissez pour les pétales, rejouez pour doubler.',
      'Halte und ziehe für Blüten. Wiederholen fügt eine Lage hinzu.',
      'Mantén y desliza para dibujar pétalos. Repite para otra capa.',
      'Segure e deslize para fazer pétalas. Repita para outra camada.',
      "Giữ ống. Đẩy lên để tìm cánh hoa. Replay thêm một lớp.",
      "Pipoya tutun. Yapraklar için kaydır. Replay bir katman ekler.",
      "Pegang pipa. Slide untuk bunga. Replay menambahkan lapisan.",
      "按住擠奶油，橫拖畫花瓣，重放添一層。",
      "Держите трубку. Слайд для лепестков. Повторение добавляет слой.",
      "Tenere la pipa. Scivolare per petali. Replay aggiunge un livello.",
    ],
    layer: [
      '再点换色重放，或沿内圈亲手挤一层。',
      'Replay in a new color or pipe the inner ring by hand.',
      '色を変えて重ねるか、内側を自分で絞ろう。',
      '색을 바꿔 재생하거나 안쪽을 직접 짜요.',
      'Rejouez en couleur ou tracez le tour intérieur.',
      'Wiederhole in Farbe oder zeichne die innere Runde.',
      'Repite en otro color o dibuja el aro interior.',
      'Repita em outra cor ou desenhe a volta interna.',
      "Lặp lại trong một màu mới hoặc ống vòng trong bằng tay.",
      "Yeni bir renk ile tekrarla ya da iç halkayı elle pompala.",
      "Ulangi dalam warna baru atau pipa cincin dalam dengan tangan.",
      "再點換色重放，或沿內圈親手擠一層。",
      "Повторите в новом цвете или трубе внутреннее кольцо вручную.",
      "Rigioca in un nuovo colore o pipe l'anello interno a mano.",
    ],
    repeat: ['换色重放', 'Layer', '重ねる', '겹치기', 'Doubler', 'Doppeln', 'Repetir', 'Repetir', "Lớp", "Katman", "Lapisan", "換色重放", "Слой", "Livello"],
    slow: ['慢转', 'Slow', '低速', '느리게', 'Lent', 'Langsam', 'Lento', 'Lento', "Chậm", "Yavaş", "Lambat", "慢轉", "Медленно", "Lento"],
    pause: ['停转', 'Pause', '止める', '멈춤', 'Pause', 'Pause', 'Pausa', 'Pausar', "Tạm dừng", "Duraklat", "Jeda", "停轉", "Пауза", "Pausa"],
    seam: [
      '对齐起点收尾，沿点线补上缺口。',
      'Meet the first dot and fill any gaps along the guides.',
      '始点に合わせて点線の隙間を埋めよう。',
      '시작점을 맞추고 빈 곳을 채워요.',
      'Rejoignez le début et comblez les vides.',
      'Schließe die Naht und fülle die Lücken.',
      'Une los extremos y completa los huecos.',
      'Una as pontas e complete as lacunas.',
      "Hãy gặp chấm đầu tiên và lấp đầy bất kỳ khoảng trống nào dọc theo đường dẫn.",
      "İlk noktayı bul ve yönlendirmeler boyunca boşlukları doldur.",
      "Temui titik pertama dan isi semua celah di sepanjang panduan.",
      "對齊起點收尾，沿點線補上缺口。",
      "Встреча с первой точкой и заполнить любые пробелы вдоль руководств.",
      "Incontra il primo punto e riempi eventuali spazi lungo le guide.",
    ],
    full: [
      '奶油已挤满，试试撤销或保存。',
      'Cake full. Undo or save your work.',
      'いっぱいです。戻すか保存しよう。',
      '다 찼어요. 취소하거나 저장하세요.',
      'Gâteau plein. Annulez ou gardez.',
      'Voll. Nimm eine Lage zurück oder speichere.',
      'Pastel lleno. Deshaz o guarda.',
      'Bolo cheio. Desfaça ou salve.',
      "Bánh đầy. Hủy hoặc lưu công việc của bạn.",
      "Pasta doldu. İşinizi geri al veya kaydet.",
      "Kue penuh. Batalkan atau simpan pekerjaan Anda.",
      "奶油已擠滿，試試復原或儲存。",
      "Торт полный. Отменить или сохранить работу.",
      "Torta piena. Annulla o salva il tuo lavoro.",
    ],
    petalTip: [
      '点花心改重放角度，横拖挤花，换色重放。',
      'Tap the center to set repeat spacing. Slide, then replay in color.',
      '花の中心で角度を調整。横に絞って色替え再生。',
      '꽃 중심으로 반복 각도를 바꾸고 옆으로 짜고 색을 바꿔요.',
      'Touchez le cœur pour l’angle. Glissez et rejouez en couleur.',
      'Tippe für den Winkel auf die Mitte. Ziehe und wiederhole in Farbe.',
      'Toca el centro para cambiar el ángulo. Desliza y repite en color.',
      'Toque no centro para ajustar o ângulo. Deslize e repita em cores.',
      "Nhấn vào trung tâm để thiết lập khoảng cách lặp lại. Slide, sau đó chơi lại màu sắc.",
      "Tekrar aralığını ayarlamak için ortasına dokun. Slayt, sonra renkli tekrarla.",
      "Tekan pusat untuk mengatur jarak pengulangan. Slide, kemudian replay dalam warna.",
      "點花心改重放角度，橫拖擠花，換色重放。",
      "Нажмите на центр, чтобы установить интервал повторения. Слайд, затем повторить в цвете.",
      "Toccare il centro per impostare la spaziatura delle ripetizioni. Scorrevole, poi riprodotto a colori.",
    ],
    exhibit: [
      '重看裱花',
      'Watch piping',
      '絞り方を見る',
      '짜는 과정 보기',
      'Voir le geste',
      'Verzierung ansehen',
      'Ver decoración',
      'Ver confeitaria',
      "Xem ống dẫn",
      "Pip-pip-pip",
      "Lihat pipa",
      "重看裱花",
      "Часы с резинкой",
      "Guardare il piping",
    ],
    sealed: [
      '首尾相接，花环合上了。',
      'The ends meet. A complete ring!',
      '端がつながって輪になりました。',
      '양 끝이 만나 고리가 됐어요.',
      'Les extrémités forment un anneau.',
      'Beide Enden bilden einen Ring.',
      'Los extremos forman un anillo.',
      'As pontas formaram um anel.',
      "Đầu đuôi kết hợp, một vòng tròn hoàn chỉnh!",
      "Sonuçta bir yüzük oluştu.",
      "Ujung-ujungnya bertemu, cincin lengkap!",
      "首尾相接，花環合上了。",
      "Концы соприкасаются. Полное кольцо!",
      "Le estremità si incontrano. Un anello completo!",
    ],
    join: [
      '接着挤。用原色在收尖处按下，就能续上这圈。',
      'Press near the tip in the same color to continue this ring.',
      '同じ色で先端付近を押すと続きを絞れます。',
      '같은 색으로 끝 부분을 누르면 이어 짤 수 있어요.',
      'Même couleur, appuyez près de la pointe pour continuer.',
      'Mit gleicher Farbe an der Spitze ansetzen und fortfahren.',
      'Pulsa cerca de la punta con el mismo color para continuar.',
      'Toque perto da ponta com a mesma cor para continuar.',
      "Nhấn gần đầu cùng màu để tiếp tục vòng tròn này.",
      "Bu halkayı devam ettirmek için aynı renkte olan ucu yakınına basın.",
      "Tekan dekat ujung dengan warna yang sama untuk melanjutkan cincin ini.",
      "接著擠。用原色在收尖處按下，就能續上這圈。",
      "Нажмите вблизи конца в том же цвете, чтобы продолжить это кольцо.",
      "Premere vicino alla punta nello stesso colore per continuare questo anello.",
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
  const saveKey = 'boopland:' + slug + ':v1';
  let book = { level: 0, stars: {}, list: [], draft: null },
    blocked = false;
  try {
    let data = JSON.parse((F?.storage ?? localStorage).getItem(saveKey));
    if (data && Array.isArray(data.list) && data.stars) Object.assign(book, data);
  } catch {}
  let level = F?.pick(count) ?? clamp(book.level | 0, 0, count - 1),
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
  // Only archived drafts carry their own undo tail. Keep the original v1
  // document shape for the open work and skip a broken entry in isolation.
  const isIndex = (x, n) => Number.isInteger(x) && x >= 0 && x < n;
  const draftKey = (n, blank) => (blank ? 'free' : 'main-' + n);
  function usable(d) {
    return (
      !!d &&
      isIndex(d.level, count) &&
      typeof d.free === 'boolean' &&
      !(story && d.free) &&
      d.S &&
      typeof d.S === 'object' &&
      isIndex(d.paletteIndex, 5) &&
      app.valid(d.S, d.level, d.free)
    );
  }
  function cleanTail(t, d) {
    if (!Array.isArray(t) || !usable(d)) return [];
    return t
      .slice(-48)
      .filter(x => Array.isArray(x) && x.length === 2 && usable({ ...d, S: x[0], paletteIndex: x[1] }));
  }
  function shortTail() {
    let budget = serial === 455 ? 70000 : 24000,
      from = history.length;
    while (from > 0) {
      const size = JSON.stringify(history[from - 1]).length;
      if (size > budget && from < history.length) break;
      from--;
      budget -= size;
    }
    return history.slice(from);
  }
  function restoreBook() {
    const object = o => !!o && typeof o === 'object' && !Array.isArray(o);
    const prior = object(book.folders) ? book.folders : {};
    if (!object(book.stars)) book.stars = {};
    book.stars = Object.fromEntries(
      Object.entries(book.stars).filter(
        ([k, v]) => isIndex(+k, count) && Number.isInteger(v) && v > 0 && v <= 3,
      ),
    );
    if (!isIndex(book.level, count)) book.level = 0;
    if (!isIndex(level, count)) level = book.level;
    if (!usable(book.draft)) book.draft = null;
    book.trail = cleanTail(book.trail, book.draft);
    book.list = book.list.filter(usable).slice(0, 12);
    if (book.plates)
      book.plates = Object.fromEntries(
        Object.entries(book.plates).filter(([k, d]) => usable(d) && d.level === +k),
      );
    if (book.traces && !object(book.traces)) book.traces = {};
    const saved = {};
    for (let d of [prior.main, prior.free])
      if (usable(d)) saved[draftKey(d.level, d.free)] = { draft: d, trail: [] };
    for (let entry of Object.values(book.pages || {})) {
      const d = entry?.draft;
      if (usable(d)) saved[draftKey(d.level, d.free)] = { draft: d, trail: cleanTail(entry.trail, d) };
    }
    if (book.draft) delete saved[draftKey(book.draft.level, book.draft.free)];
    book.pages = saved;
    delete book.folders;
  }
  // A tab that navigates away must never publish its stale copy over a newer
  // session. For an explicit edit, the latest edit owns this one canvas only.
  let lastPublished = null;
  function blendDisk(other) {
    if (!other || !Array.isArray(other.list) || !other.stars) return;
    for (let [i, score] of Object.entries(other.stars))
      if (isIndex(+i, count) && [1, 2, 3].includes(score)) book.stars[i] = max(score, book.stars[i] || 0);
    const unique = new Set();
    book.list = [...book.list.slice(0, 1), ...other.list.filter(usable), ...book.list.slice(1)]
      .filter(item => {
        const str = JSON.stringify(item);
        if (unique.has(str)) return false;
        unique.add(str);
        return true;
      })
      .slice(0, 12);
    if (serial === 442 && other.plates) {
      book.plates ??= {};
      for (const [i, d] of Object.entries(other.plates))
        if (usable(d) && d.level === +i && (free || +i !== level || !book.plates[i])) book.plates[i] = d;
    }
    if (serial === 466 && other.traces) book.traces = { ...other.traces, ...book.traces };
    if (serial === 463 && Array.isArray(other.codes))
      book.codes = Array.from(
        new Set([...(Array.isArray(book.codes) ? book.codes : []), ...other.codes]),
      ).slice(0, 6);
    for (const entry of [...Object.values(other.pages || {}), other]) {
      const d = entry?.draft;
      if (!usable(d) || draftKey(level, free) === draftKey(d.level, d.free)) continue;
      book.pages[draftKey(d.level, d.free)] = { draft: d, trail: cleanTail(entry.trail, d) };
    }
    if (free && isIndex(other.level, count)) book.level = other.level;
  }
  function publishWithoutConflict(passive) {
    if (F || !lastPublished) return true;
    try {
      const disk = localStorage.getItem(saveKey);
      if (disk === lastPublished) return true;
      if (passive) return false;
      if (disk) blendDisk(JSON.parse(disk));
    } catch {}
    return true;
  }
  function publish(text) {
    (F?.storage ?? localStorage).setItem(saveKey, text);
    lastPublished = text;
    blocked = false;
  }

  function writeBook() {
    // On a very small quota retry without *serialized* undo stacks only.
    // The open session keeps its history even when persistence is unavailable.
    try {
      publish(JSON.stringify(book));
    } catch {
      try {
        publish(JSON.stringify(book, (k, v) => (k === 'trail' ? undefined : v)));
      } catch {
        blocked = true;
      }
    }
  }
  function persist(passive = false) {
    if (!S || active !== null || !publishWithoutConflict(passive)) return;
    if (!free) book.level = level;
    book.draft = { level, free, S: clone(S), paletteIndex };
    book.trail = shortTail();
    writeBook();
  }
  function park() {
    if (!S) return;
    persist();
    book.pages[draftKey(level, free)] = { draft: book.draft, trail: book.trail };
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
    if (active !== null) return;
    if (app.review?.()) return app.reviewUndo?.();
    if (!history.length) return;
    [S, paletteIndex] = history.pop();
    lastFlash = '';
    resume();
    commit();
  }
  function refresh() {
    if (!S) return;
    document.title = t('title');
    $('pick').textContent = (free ? t('free') : t('menu') + ' ' + (level + 1) + ' / ' + count) + ' ▾';
    $('branch').textContent = t(!story && free ? 'regular' : 'branch');
    $('points').textContent = free ? '✧' : stars(book.stars[level] || 0);
    $('session').textContent = F?.saveNote || '';
    $('tip').textContent = lastFlash && now() < until ? t(lastFlash) : app.tip();
    $('progress').textContent = app.status?.() || '';
    const review = app.review?.();
    $('undo').disabled = review ? !app.reviewCanUndo?.() : !history.length;
    $('reset').disabled = !!review;
    $('pick').disabled = !!review;
    $('branch').disabled = !!review;
    $('gallery').disabled = !!review;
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
  function start(i = level, blank = false, recover = false) {
    if (recover) i = clamp(book.draft?.level ?? i, 0, count - 1);
    active = null;
    history = [];
    lastFlash = '';
    level = i;
    free = blank;
    paletteIndex = i % 5;
    S = app.init();
    delete book.pages[draftKey(i, blank)];
    if (recover && book.draft && book.draft.level === i && book.draft.free === blank) {
      S = clone(book.draft.S);
      paletteIndex = book.draft.paletteIndex | 0;
      history = (book.trail || []).slice();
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
  let gesture = null;
  function abortGesture() {
    if (active === null) return;
    const id = active;
    active = null;
    if (canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id);
    if (gesture && !app.committed?.()) {
      [S, paletteIndex, history] = gesture;
      gesture = null;
      app.abort?.();
      resume();
    }
    gesture = null;
    lastFlash = '';
    refresh();
    request();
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
      gesture = app.review?.() || app.immediate?.() ? null : [clone(S), paletteIndex, history.slice()];
      app.down?.(x, y);
    } else if (active !== null) {
      if (e.type === 'pointermove') app.move?.(x, y);
      else if (e.type !== 'pointerup') return abortGesture();
      else {
        active = null;
        gesture = null;
        app.up?.(x, y, false);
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
    if (text.rules) sheet.append(element('h2', t('branch')), element('p', t('rules')));
    sheet.append(button(t('resume'), close, 'prime'));
  }
  function visit(i, blank = false) {
    if (i === level && blank === free) return;
    park();
    const entry = book.pages[draftKey(i, blank)];
    if (entry && entry.draft.level === i) {
      book.draft = entry.draft;
      book.trail = entry.trail;
      start(i, blank, true);
    } else start(i, blank);
  }
  function openCopy(item) {
    visit(item.level, item.free);
    remember();
    S = clone(item.S);
    paletteIndex = item.paletteIndex;
    active = null;
    lastFlash = '';
    resume();
    commit();
  }
  function menu() {
    panel(t('menu'), menu);
    const grid = element('div', '', 'grid');
    for (let i = 0; i < count; i++) {
      const b = button(
        String(i + 1),
        () => {
          close();
          visit(i);
        },
        i === level && !free ? 'on' : '',
      );
      if (story && i && !book.stars[i - 1]) b.disabled = true;
      if (book.pages[draftKey(i, false)]?.trail.length) {
        b.classList.add('draft');
        b.title = t('draft');
      }
      b.append(element('small', stars(book.stars[i] || 0)));
      grid.append(b);
    }
    sheet.append(grid);
    if (!story)
      sheet.append(
        button(
          t('free'),
          () => {
            close();
            visit(book.pages.free?.draft.level ?? level, true);
          },
          'free',
        ),
      );
  }
  function imageOf(code, item) {
    const before = [S, U, paletteIndex, level, free, drawScale],
      origWidth = canvas.width,
      origHeight = canvas.height;
    if (item) {
      S = item.S;
      U = {};
      paletteIndex = item.paletteIndex;
      level = item.level;
      free = item.free;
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
    [S, U, paletteIndex, level, free, drawScale] = before;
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
    const item = { S: clone(S), level, free, paletteIndex };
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
        element('small', item.free ? t('free') : String(item.level + 1)),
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
        openCopy(item);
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
    const targets = book.stars,
      limit = count;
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
        if (free) {
          remember();
          S = app.init();
          resume();
          commit();
        } else visit((level + 1) % limit);
      },
      'prime',
    );
    sheet.append(score || free ? row(again, next) : button(t('back'), close, 'prime'));
  }
  const app = (() => {
    const tau = 2 * pi,
      center = [240, 215],
      colors = ['#e88b87', '#fff4c8', '#98c6ac', '#c1a2ca', '#a16d4d', '#edbd5d'];
    const petals = [0, 1, 2, 3, 4, 5, 2, 6, 3, 7, 0, 2, 3, 4, 3, 5, 6, 4, 7, 8];
    const guides = () => (level >= 10 ? 2 : 1);
    const offset = () => pi / max(1, free ? S.gaps || 4 : petals[level]);
    const xy = (a, r) => [r * cos(a), r * sin(a)];
    function radial(a, layer = 0) {
      if (layer) return radial(a - offset()) * 0.61;
      const j = petals[level],
        rise = level >= 6 ? 32 : 21;
      return (
        114 +
        (j ? rise * cos(j * a + 0.2) : 0) +
        (level === 6 || level === 14 || level === 17 ? 8 * sin(a * 3) : 0)
      );
    }
    const target = i => range(145, j => xy((j * tau) / 144, radial((j * tau) / 144, i)));
    const current = () => (!free && guides() === 2 && (U.metrics ??= grade())[0] >= 0.78 ? 1 : 0);
    function tail() {
      const stroke = S.lines.at(-1),
        dots = stroke?.dots;
      if (!stroke || stroke.color !== S.color || dots.length >= 221 || !S.paused) return null;
      const [a, r] = dots.at(-1);
      if (abs(a - S.phase) > tau / 215) return null;
      return { stroke, a, r };
    }
    const allowance = () => (level < 2 ? 40 : level < 8 ? 33 : 29);
    function grade() {
      if (free) return [1];
      const layers = range(guides(), () => range(72, () => 0));
      for (const { dots } of S.lines)
        for (const [a, r] of dots) {
          const j = ((round((a * 72) / tau) % 72) + 72) % 72;
          for (let i = 0; i < layers.length; i++)
            for (let d = -1; d <= 1; d++) {
              let k = (j + d + 72) % 72;
              const diff = abs(r - radial((k * tau) / 72, i));
              layers[i][k] = max(layers[i][k], clamp(1 - (diff - 9) / allowance(), 0, 1));
            }
        }
      return layers.map(a => a.reduce((s, v) => s + v, 0) / a.length);
    }
    function sealed() {
      const dots = S.lines.at(-1)?.dots;
      return dots?.length >= 215 && abs(dots[0][1] - dots.at(-1)[1]) <= 9;
    }
    function demonstrator() {
      const data = book.list[U.movie],
        before = [S, paintOnly, level, free, paletteIndex];
      S = data.S;
      paintOnly = true;
      level = data.level;
      free = data.free;
      paletteIndex = data.paletteIndex;
      cake();
      at(...center, () =>
        S.lines.forEach((stroke, j) => {
          if (U.percent > j) cream(stroke, min(1, U.percent - j));
        }),
      );
      [S, paintOnly, level, free, paletteIndex] = before;
      line('M66 430h348', '#c9ae89', 5);
      line('M66 430h' + 348 * min(1, U.percent / data.S.lines.length), green, 5);
    }
    function cream(lineData, portion = 1) {
      const arr = lineData.dots.slice(0, max(1, round(portion * lineData.dots.length)));
      const xys = arr.map(([a, r]) => xy(a, r)),
        inked = colors[lineData.color],
        p = soften(xys);
      if (!xys.length) return;
      if (xys.length < 3) {
        dot(...xys[0], 8, inked);
        return;
      }
      at(1, 3, () => line(p, '#7534122e', 23));
      line(p, '#935f44', 21);
      line(p, inked, 19);
      for (let d of [-5, 0, 5]) {
        line(soften(arr.map(([a, r]) => xy(a, r + d))), d < 0 ? '#72391c30' : '#fffee091', 2.6);
      }
      for (let i = 0; i < xys.length - 1; i += 4) {
        const [x, y] = xys[i],
          [xx, yy] = xys[i + 1];
        at(x, y, () => line('M-3 -7Q4 0 -3 7', '#fff7d895', 1.9), Math.atan2(yy - y, xx - x));
      }
      const [a, r] = arr.at(-1);
      at(
        ...xys.at(-1),
        () => {
          path('M-6 8Q3 8 14 -5L20 -6Q4 -12 -5 -8', inked, null);
        },
        a + pi / 2,
      );
    }
    function cake() {
      let [x, y] = center;
      shadow(x, y + 173, 153, 19);
      at(
        x,
        y,
        () => {
          ellipse(0, 6, 191, 190, '#c4a17c', ink, 2);
          circle(0, 0, 191, mix(0, -140, 5, 160, '#fffefa', '#d2dbcb'), '#887660', 2.4);
          circle(0, 0, 181, '#f3e8c8', '#92a995', 3.2);
          circle(0, 5, 167, '#bf7c48', '#985935', 2.6);
          circle(0, -1, 167, mix(0, -149, 0, 166, '#f9d796', '#fee5ba'), '#a97652', 2);
          circle(0, 0, 158, '#ffeecd', '#efc992', 3);
          const r = random(271);
          for (let i = 0; i < 85; i++) {
            let a = r() * tau;
            dot(...xy(a, 159 + r() * 5), r() * 2 + 0.4, '#bb794894');
          }
          for (let i = 0; i < 24; i++)
            at(
              ...xy((i * pi) / 12, 174),
              () => ellipse(0, 0, 5, 2.9, white, '#c8a571', 0.8),
              (i * pi) / 12 + pi / 2,
            );
          for (let i = 0; i < 6; i++)
            at(
              0,
              0,
              () => {
                ellipse(0, -15, 7, 16, i % 2 ? '#87ad87' : '#98c49e', green, 1.3);
                line('M0 0V-24', white, 1.3);
              },
              (i * pi) / 3,
            );
          flower(0, 0, 1.03, '#e7897a', 0.3);
          for (let i = 0; i < 3; i++) dot(6 * cos((i * tau) / 3), 6 * sin((i * tau) / 3), 3.4, white);
        },
        paintOnly ? 0 : -S.phase,
      );
    }
    function draw() {
      if (U.movie != null && !paintOnly) return demonstrator();
      cake();
      const [x, y] = center,
        a = S.phase,
        working = U.hold || U.replay,
        pass = U.hold ? U.pass : current();
      at(
        x,
        y,
        () => {
          S.lines.forEach((v, j) => cream(v, j === S.lines.length - 1 && U.replay ? U.t / U.end : 1));
          if (paintOnly) return;
          if (!free)
            for (let i = 0; i < guides(); i++)
              if (pass === i || !S.lines.length) {
                let p = chain(target(i));
                line(p, '#fff9e2a8', 4);
                line(p, i === 0 ? '#a86447' : '#547969', 2.3, [5, 8]);
              }
          if (U.hold) circle(...xy(...S.lines.at(-1).dots[0]), 12, null, green, 3);
        },
        paintOnly ? 0 : -a,
      );
      if (paintOnly) return;
      const rr = U.hold ? S.lines.at(-1).dots.at(-1)[1] : (tail()?.r ?? U.radius ?? 114);
      const color = colors[S.color];
      if (!free) circle(x + radial(a, pass), y, 15, '#fffde1a8', green, 3.2);
      if (!U.replay)
        at(
          x + rr,
          y,
          () => {
            path('M-7 -4L-15 -37L16 -37L7 -4Z', '#c7dbdb', ink, 1.8);
            path(
              'M-14 -37Q-48 -59 -27 -97Q-19 -110 -11 -118L-14 -134L4 -129L16 -133L11 -117Q54 -71 16 -37Z',
              color,
              ink,
              2.2,
            );
            line('M-20 -86Q-31 -66 -15 -50', '#fff8ce9c', 4);
            line('M-11 -116Q0 -110 11 -117', ink, 4);
            circle(0, -1, 6, color);
          },
          0.24,
          0.78,
        );
      for (let i = 0; i < 6; i++)
        at(90 + i * 60, 430, () => {
          circle(0, 0, 20, colors[i], S.color === i ? green : '#b48866', S.color === i ? 3.6 : 1.5);
          line('M-10 2Q-15 -10 1 -11', '#fffae7c2', 3);
          if (S.color === i) mark(15, -13, true, 9);
        });
      if (U.hold && U.t > U.end * 0.79) {
        const start = S.lines.at(-1).dots[0][1];
        line(
          'M' + (x + rr) + ' ' + (y + 18) + 'H' + (x + start),
          abs(start - rr) < 10 ? green : red,
          3.3,
          [4, 4],
        );
        line('M' + (x + start) + ' ' + (y + 9) + 'v19', green, 3);
      }
      if (free) badge(266, 191, '×' + (S.gaps || 4));
      if (working) line('M20 12H' + (20 + 440 * clamp(U.t / U.end, 0, 1)), green, 5);
    }
    const radius = x => round(clamp(114 + (x - 354) * 0.99, 34, 154));
    function up() {
      if (!U.hold) return;
      U.hold = false;
      S.paused = true;
      U.metrics = grade();
      commit();
    }
    function repeat() {
      if (!S.lines.length || U.hold || U.replay) return;
      if (S.lines.length >= 10) return flash('full');
      remember();
      const src = S.lines.at(-1),
        next = (src.color + 1) % colors.length;
      const shade = S.color === src.color ? next : S.color;
      const ratio = src.dots.reduce((a, p) => a + p[1], 0) / src.dots.length < 70 ? 1.37 : 0.61;
      S.lines.push({
        dots: src.dots.map(([a, r]) => [a + offset(), clamp(round(r * ratio), 24, 153)]),
        color: shade,
      });
      S.color = shade;
      S.paused = true;
      U = { replay: true, t: 0, end: reduce.matches ? 120 : 1550 };
      commit();
    }
    function metrics() {
      return (U.metrics ??= grade()).map(v => round(v * 100) + '%').join(' · ');
    }
    return {
      init: () => ({ lines: [], color: 0, phase: 0, paused: reduce.matches, slow: false }),
      draw,
      down(x, y) {
        if (U.movie != null) {
          U.percent = clamp((x - 66) / 348, 0, 1) * book.list[U.movie].S.lines.length;
          U.play = false;
          return;
        }
        if (U.replay) return;
        if (free && dist(x, y, ...center) < 30) return mutate(() => (S.gaps = ((S.gaps || 4) % 8) + 1));
        if (y >= 399) {
          S.color = clamp(round((x - 90) / 60), 0, 5);
          return;
        }
        const r = radius(x),
          edge = tail(),
          resumeLine = edge && abs(edge.r - r) <= 13;
        if (!resumeLine && S.lines.length >= 10) return flash('full');
        remember();
        const duration = S.slow ? 12800 : 6700,
          source = resumeLine ? edge.stroke.dots : null;
        const time = source ? (duration * (source.length - 1)) / 220 : 0;
        U = {
          hold: true,
          t: time,
          end: duration,
          pass: current(),
          start: source ? source[0][0] : S.phase,
          desired: r,
          radius: r,
          metrics: grade(),
        };
        S.paused = false;
        if (!source) S.lines.push({ dots: [[S.phase, r]], color: S.color });
      },
      move(x) {
        if (U.hold) U.desired = radius(x);
        if (U.movie != null) U.percent = clamp((x - 66) / 348, 0, 1) * book.list[U.movie].S.lines.length;
      },
      up,
      step(dt) {
        if (U.movie != null) {
          if (!U.play) return false;
          U.percent += dt / 1800;
          if (U.percent >= book.list[U.movie].S.lines.length + 0.62) U.percent = 0;
          return true;
        }
        if (U.hold) {
          U.t = min(U.end, U.t + dt);
          const line = S.lines.at(-1),
            f = U.t / U.end;
          U.radius += (U.desired - U.radius) * min(1, dt / 56);
          S.phase = U.start + f * tau;
          while (line.dots.length <= f * 220)
            line.dots.push([U.start + (line.dots.length * tau) / 220, round(U.radius)]);
          if (f >= 1) up();
          return true;
        }
        if (U.replay) {
          U.t += dt;
          if (U.t >= U.end) {
            U = { metrics: grade() };
            commit();
            return false;
          }
          return true;
        }
        if (!S.paused) {
          S.phase = (S.phase + (dt * tau) / (S.slow ? 12800 : 6700)) % tau;
          return true;
        }
      },
      committed: () => U.t !== undefined && U.t === U.end && !U.hold,
      review: () => U.movie != null,
      exhibit() {
        U = { movie: 0, percent: 0, play: true };
      },
      button: () => (U.movie != null ? 'exit' : 'done'),
      status: () =>
        U.movie != null
          ? U.movie + 1 + ' / ' + book.list.length
          : free
            ? S.lines.length + ' / 10'
            : metrics(),
      tip: () =>
        t(
          U.movie != null
            ? 'exhibit'
            : free
              ? 'petalTip'
              : tail() && !U.hold
                ? 'join'
                : sealed() && min(...(U.metrics ?? grade())) > 0.85
                  ? 'sealed'
                  : guides() === 2 && S.lines.length === 1
                    ? 'layer'
                    : S.lines.length
                      ? 'seam'
                      : 'pipe',
        ),
      tools: () =>
        U.movie != null
          ? [
              [
                U.play ? 'pause' : 'resume',
                () => {
                  U.play = !U.play;
                  request();
                  refresh();
                },
              ],
              [
                'next',
                () => {
                  U = { movie: (U.movie + 1) % book.list.length, percent: 0, play: true };
                  request();
                  refresh();
                },
              ],
            ]
          : [
              [
                'slow',
                () => {
                  S.slow = !S.slow;
                  commit();
                },
                S.slow,
                !!U.replay,
              ],
              [
                S.paused ? 'resume' : 'pause',
                () => {
                  S.paused = !S.paused;
                  commit();
                },
                S.paused,
                !!U.replay,
              ],
              ['repeat', repeat, false, !S.lines.length || !!U.replay],
            ],
      feedback: () => (free ? '' : metrics()),
      go() {
        if (U.movie != null) {
          U = {};
          return;
        }
        if (U.replay) return;
        if (!S.lines.length) return flash('pipe');
        S.paused = true;
        const q = min(...grade()),
          score = q >= 0.84 ? 3 : q >= 0.65 ? 2 : q >= 0.39 ? 1 : 0;
        finished(score, score < 3 && !free ? 'seam' : '');
      },
      valid(s) {
        return (
          Number.isFinite(s.phase) &&
          Number.isInteger(s.color) &&
          !!colors[s.color] &&
          Array.isArray(s.lines) &&
          s.lines.length <= 10 &&
          s.lines.every(
            v =>
              v &&
              Number.isInteger(v.color) &&
              !!colors[v.color] &&
              Array.isArray(v.dots) &&
              v.dots.length > 0 &&
              v.dots.length <= 221 &&
              v.dots.every(
                p =>
                  Array.isArray(p) && p.length === 2 && p.every(Number.isFinite) && p[1] >= 20 && p[1] <= 160,
              ),
          )
        );
      },
    };
  })();
  $('pick').onclick = () => {
    if (active === null) menu();
  };
  $('branch').onclick = () => {
    if (active !== null) return;
    if (app.branch) return app.branch();
    if (free) visit(book.level || 0, false);
    else visit(book.pages.free?.draft.level ?? level, true);
  };
  $('help').onclick = () => {
    if (active === null) help();
  };
  $('gallery').onclick = () => {
    if (active === null) album();
  };
  $('undo').onclick = undo;
  $('reset').onclick = () => {
    if (active === null) {
      if (app.review?.()) return;
      remember();
      lastFlash = '';
      paletteIndex = level % 5;
      S = app.init();
      resume();
      commit();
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
  window.addEventListener('pagehide', () => {
    abortGesture();
    persist(true);
  });
  window.addEventListener('blur', abortGesture);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      abortGesture();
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
  restoreBook();
  start(level, !!book.draft?.free, true);
  fit();
})();
