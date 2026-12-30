/* Boopland · paper workshop */
(() => {
  'use strict';
  const slug = 'snowglobe-studio',
    serial = 460,
    count = 24,
    story = serial === 442 || serial === 466;
  const text = {
    ventTip: [
      "点左边风口换向，上下拖动调高度。",
      "Tap the left vent to turn it. Drag up or down to set its height.",
      "左の送風口を押して向きを変え、上下にドラッグで高さを調整。",
      "왼쪽 바람구멍을 눌러 방향을 바꾸고 위아래로 끌어 높이를 맞춰요.",
      "Touchez l’aération à gauche pour changer le sens, glissez pour la hauteur.",
      "Linke Düse antippen, nach oben oder unten verschieben.",
      "Toca la boquilla izquierda para girarla. Arrastra para subir o bajar.",
      "Toque na saída esquerda para girar. Arraste para ajustar a altura.",
      "Chạm cửa gió trái để đổi hướng, kéo lên xuống để chỉnh độ cao.",
      "Soldaki ağza dokunarak yönü, sürükleyerek yüksekliği ayarla.",
      "Ketuk lubang kiri untuk mengubah arah. Geser untuk mengatur tinggi.",
      "點左邊風口換向，上下拖動調高度。",
      "Нажмите на сопло слева для смены направления. Тяните вверх или вниз.",
      "Tocca il getto a sinistra per invertirlo. Trascina per alzarlo o abbassarlo.",
    ],
    ventHelp: [
      "雪花越过虚线时会被横风吹偏。V 可切换右吹、左吹或关闭，↑ ↓ 移动风口。",
      "Flakes get a sideways push when they cross the dashed line. V cycles right, left and off. ↑ ↓ move the vent.",
      "点線を越えると横風が吹きます。Vで右・左・切、↑ ↓で高さを変更。",
      "점선을 지나면 눈이 옆으로 밀려요. V로 오른쪽, 왼쪽, 끄기를 바꾸고 ↑ ↓로 높이를 맞춰요.",
      "Les flocons dévient en passant les pointillés. V alterne droite, gauche et arrêt. ↑ ↓ pour la hauteur.",
      "An der gestrichelten Linie lenkt ein Luftstoß den Schnee ab. V schaltet rechts, links, aus. ↑ ↓ für die Höhe.",
      "Los copos se desvían al cruzar la línea discontinua. V alterna derecha, izquierda y apagado. ↑ ↓ ajustan la altura.",
      "Os flocos desviam ao cruzar a linha tracejada. V alterna direita, esquerda e desligado. ↑ ↓ ajustam a altura.",
      "Tuyết bị đẩy ngang khi qua đường đứt nét. V đổi phải, trái và tắt. ↑ ↓ chỉnh độ cao.",
      "Kar taneleri kesikli çizgiyi geçince yana savrulur. V sağ, sol ve kapalı arasında geçiş yapar. ↑ ↓ yükseklik ayarı.",
      "Salju terdorong ke samping saat melintasi garis putus-putus. V berganti kanan, kiri, mati. ↑ ↓ mengatur tinggi.",
      "雪花越過虛線時會被橫風吹偏。V 可切換右吹、左吹或關閉，↑ ↓ 移動風口。",
      "За пунктиром снег сдувает в сторону. V переключает вправо, влево и выкл. ↑ ↓ меняют высоту.",
      "I fiocchi deviano superando la linea tratteggiata. V alterna destra, sinistra e spento. ↑ ↓ per l’altezza.",
    ],
    title: [
      '摇一场小雪',
      'A Little Snowfall',
      'スノードームの小雪',
      '작은 눈보라',
      'Un peu de neige',
      'Ein Hauch Schnee',
      'Un poco de nieve',
      'Uma pequena nevasca',
      "Lắc tuyết rơi",
      "Kar yağdır",
      "Goyang Salju",
      "搖一場小雪",
      "Встряхни снег",
      "Scuoti la neve",
    ],
    desc: [
      '摆树枝、转屋檐，拨动玻璃球，看雪花落在哪儿，给小动物留条路。',
      'Set the branches and turn the roof. Shake the globe and leave a path through the snow.',
      '枝や屋根を動かしてスノードームを振り、小さな動物の通り道を残そう。',
      '가지와 지붕을 놓고 유리구를 흔들어 눈 속에 동물의 길을 남겨요.',
      'Disposez les branches et inclinez le toit. Secouez la boule et gardez un chemin dans la neige.',
      'Setze Äste und neige das Dach. Schüttle die Kugel und lass einen Weg im Schnee frei.',
      'Coloca ramas, gira el tejado y agita la bola para dejar un camino entre la nieve.',
      'Coloque galhos, gire o telhado e sacuda o globo para deixar um caminho na neve.',
      "Xếp cành cây, nghiêng mái nhà rồi lắc quả cầu tuyết. Xem tuyết rơi vào đâu và chừa lối cho các bạn nhỏ.",
      "Dalları yerleştir, çatıyı eğ ve kar küresini salla. Kar tanelerini izle, minik hayvanlara yol bırak.",
      "Atur dahan, miringkan atap lalu goyang bola salju. Amati jatuhnya salju dan sisakan jalan bagi hewan kecil.",
      "擺樹枝、轉屋簷，撥動玻璃球，看雪花落在哪兒，給小動物留條路。",
      "Расставьте ветки, наклоните крышу и встряхните снежный шар. Проследите за снежинками и оставьте зверятам дорожку.",
      "Sistema i rami, inclina il tetto e scuoti la palla di neve. Guarda dove cadono i fiocchi e lascia un passaggio agli animaletti.",
    ],
    album: ['作品册', 'Gallery', '作品集', '작품집', 'Galerie', 'Galerie', 'Galería', 'Galeria', "Bộ sưu tập", "Albüm", "Galeri", "作品冊", "Альбом", "Album"],
    help: ['玩法', 'How to play', '遊び方', '게임 방법', 'Règles', 'Anleitung', 'Cómo jugar', 'Como jogar', "Cách chơi", "Nasıl oynanır", "Cara bermain", "玩法", "Как играть", "Come si gioca"],
    redo: ['重做', 'Redo', 'やり直す', '다시 실행', 'Rétablir', 'Wiederholen', 'Rehacer', 'Refazer', 'Làm lại', 'Yinele', 'Ulangi', '重做', 'Повторить', 'Ripristina'],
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
    guide2: ['参考', 'Guide', '見本', '참고', 'Modèle', 'Vorlage', 'Modelo', 'Modelo', "Hướng dẫn", "Kılavuz", "Panduan", "參考", "Правила", "Guida"],
    exit: ['返回', 'Back', '戻る', '뒤로', 'Retour', 'Zurück', 'Volver', 'Voltar', "Về", "Geri", "Kembali", "返回", "Назад", "Indietro"],
    test: ['试一试', 'Test', '試す', '시험', 'Essai', 'Test', 'Probar', 'Testar', "Thử", "Dene", "Uji", "試一試", "Проверить", "Prova"],
    branch: [
      '自由摇雪',
      'Snow studio',
      '自由に降らす',
      '자유 눈놀이',
      'Atelier',
      'Schneekugel',
      'Taller',
      'Oficina',
      "Tự tạo cảnh",
      "Kar atölyesi",
      "Kreasi salju",
      "自由搖雪",
      "Свой пейзаж",
      "Neve libera",
    ],
    keys: [
      "键盘 · 1–3 选屋檐或树枝，左右移动，空格转向。W 换风向，T 看雪路，Enter 摇雪或完成。",
      "Keyboard · Choose a roof or branch with 1–3. Move with ← → and tilt with Space. W changes the wind and T shows the paths. Press Enter to shake or finish.",
      "キーボード · 1〜3で屋根や枝を選び、左右で移動、スペースで傾ける。Wで風向き、Tで雪の道筋を表示。Enterで振るか完成。",
      "키보드 · 1–3으로 지붕이나 가지를 골라 좌우로 옮기고 스페이스로 기울여요. W로 바람을 바꾸고 T로 눈길을 봐요. Enter로 흔들거나 완성해요.",
      "Clavier · Choisissez un toit ou une branche avec 1 à 3. Déplacez avec ← → et inclinez avec Espace. W change le vent, T montre les trajectoires. Entrée pour secouer ou finir.",
      "Tastatur · Mit 1–3 Dach oder Ast wählen, mit ← → bewegen und mit der Leertaste neigen. W ändert den Wind, T zeigt die Flugbahnen. Enter zum Schütteln oder Abschließen.",
      "Teclado · Elige un tejado o rama con 1–3. Mueve con ← → e inclina con Espacio. W cambia el viento y T muestra las trayectorias. Intro para agitar o terminar.",
      "Teclado · Escolha um telhado ou galho com 1–3. Mova com ← → e incline com Espaço. W muda o vento e T mostra os trajetos. Enter para sacudir ou concluir.",
      "Bàn phím · 1–3 chọn mái nhà hoặc cành cây, ← → di chuyển, phím cách đổi độ nghiêng. W đổi hướng gió, T xem đường tuyết rơi, Enter lắc hoặc hoàn tất.",
      "Klavye · 1–3 ile çatı ya da dal seç, ← → ile taşı, boşlukla eğ. W rüzgârı değiştirir, T karın izlediği yolu gösterir. Sallamak veya bitirmek için Enter’a bas.",
      "Papan ketik · Pilih atap atau dahan dengan 1–3, geser dengan ← → dan miringkan dengan Spasi. W mengubah arah angin, T menampilkan lintasan salju. Tekan Enter untuk mengguncang atau menyelesaikan.",
      "鍵盤 · 1–3 選屋簷或樹枝，左右移動，空白鍵轉向。W 換風向，T 看雪路，Enter 搖雪或完成。",
      "Клавиатура · 1–3 выбирают крышу или ветку, ← → двигают, пробел наклоняет. W меняет ветер, T показывает путь снега. Enter — встряхнуть или завершить.",
      "Tastiera · Scegli un tetto o un ramo con 1–3. Sposta con ← → e inclina con Spazio. W cambia il vento e T mostra le traiettorie. Premi Invio per scuotere o finire.",
    ],
    guide: [
      '点屋檐让积雪滑向另一边，拖圆钮平移屋檐或树枝。在空处左右划决定风向，或按摇雪沿用上次的风。',
      'Tap a roof or bough to tilt it. Drag its pin sideways. Swipe empty glass to blow snow left or right, or shake with the last wind.',
      '屋根や枝を押して傾け、丸いピンを左右に移動。空を横になぞって風を起こすか、前と同じ向きに振りましょう。',
      '지붕이나 가지를 눌러 기울이고 핀을 끌어 옮겨요. 하늘을 밀어 바람을 정하거나 같은 방향으로 흔드세요.',
      'Touchez un toit ou une branche pour l’incliner. Tirez la punaise. Balayez le ciel pour changer le vent ou secouez à nouveau.',
      'Dach oder Ast antippen zum Kippen, den Knopf zum Verschieben ziehen. Wische über den Himmel für Wind oder schüttle erneut.',
      'Toca tejado o rama para inclinar. Arrastra el botón. Desliza sobre el cielo para dirigir el viento o vuelve a agitar.',
      'Toque no telhado ou galho para inclinar. Arraste o pino. Deslize no céu para mudar o vento ou agite de novo.',
      "Chạm mái nhà hoặc cành cây để đổi độ nghiêng. Kéo nút tròn để di chuyển ngang. Vuốt chỗ trống sang trái hoặc phải để chọn hướng gió. Chạm Lắc để dùng hướng gió cũ.",
      "Çatıyı veya dalı eğmek için dokun. Yuvarlak düğmeden tutup yana sürükle. Rüzgâr için camın boş yerinde sağa veya sola kaydır. Önceki rüzgârı kullanmak için Salla’ya dokun.",
      "Ketuk atap atau dahan agar miring. Seret tombol bulat ke samping untuk memindahkannya. Usap bagian kaca yang kosong ke kiri atau kanan untuk menentukan arah angin. Ketuk Goyang untuk memakai arah terakhir.",
      "點屋簷讓積雪滑向另一邊，拖圓鈕平移屋簷或樹枝。在空處左右劃決定風向，或按搖雪沿用上次的風。",
      "Коснитесь крыши или ветки, чтобы изменить наклон. Потяните круглый рычажок вбок. Проведите по пустому месту влево или вправо, чтобы задать ветер. Кнопка «Встряхнуть» сохранит прежнее направление.",
      "Tocca il tetto o un ramo per inclinarlo. Trascina il perno tondo di lato. Scorri sul vetro libero a destra o a sinistra per scegliere il vento, oppure tocca Scuoti per mantenere la direzione precedente.",
    ],
    extra: [
      '花盆至少接到标出的雪量，别让门口超过红线。每局雪量固定。目标会随关卡改变，数字是雪片数，门口越空星越多。',
      'Meet the minimum for both pots and stay under the door limit. Each scene has a fixed number of flakes. A clearer door earns more stars.',
      '左右の鉢に指定の数以上の雪を集め、玄関は上限以下に。雪の量は毎回同じです。玄関の雪が少ないと星が増えます。',
      '화분은 표시된 수 이상, 문은 제한 이하여야 해요. 눈의 양은 같아요. 문 앞 눈이 적을수록 별이 늘어요.',
      'Atteignez le minimum des pots sans dépasser la limite de la porte. Même quantité à chaque essai. Moins de neige à la porte donne plus d’étoiles.',
      'Sammle genug Flocken in beiden Töpfen. Die Tür darf höchstens die angezeigte Menge haben. Weniger Schnee an der Tür gibt mehr Sterne.',
      'Llena las macetas al menos hasta la marca sin superar el límite de la puerta. La cantidad es fija. Menos nieve en la puerta da más estrellas.',
      'Alcance o mínimo dos vasos sem passar do limite da porta. A neve é fixa. Menos neve na porta rende mais estrelas.',
      "Mỗi chậu phải nhận ít nhất số bông tuyết ghi bên dưới. Đừng để tuyết trước cửa vượt vạch đỏ. Lượng tuyết mỗi màn cố định. Cửa càng thoáng, càng nhiều sao.",
      "İki saksının da en az gösterilen sayıda kar tanesi toplaması gerek. Kapıdaki kırmızı çizgiyi geçme. Her bölümde kar miktarı sabit. Kapıda ne kadar az kar varsa o kadar çok yıldız alırsın.",
      "Setiap pot harus menampung setidaknya sejumlah angka yang tertera. Salju di pintu tak boleh melewati garis merah. Jumlah salju tiap babak tetap. Makin sedikit salju di pintu, makin banyak bintang.",
      "花盆至少接到標出的雪量，別讓門口超過紅線。每局雪量固定。目標會隨關卡改變，數字是雪片數，門口越空星越多。",
      "В каждый горшок должно упасть не меньше снежинок, чем указано. У двери нельзя превысить красную черту. Число снежинок на уровне постоянно. Чем свободнее вход, тем больше звёзд.",
      "In ogni vaso devono cadere almeno i fiocchi indicati. Davanti alla porta non superare la linea rossa. La quantità di neve è fissa per ogni livello. Meno neve all’ingresso dà più stelle.",
    ],
    shake: ['摇雪', 'Shake', '振る', '흔들기', 'Secouer', 'Schütteln', 'Agitar', 'Agitar', "Lắc", "Salla", "Goyang", "搖雪", "Встряхнуть", "Scuoti"],
    arrange: [
      '轻点转向，横拖平移，再摇雪',
      'Tap to tilt, drag to slide, then shake',
      '押して傾け、横に動かして振ろう',
      '눌러 기울이고 끌어 옮긴 후 흔들어요',
      'Inclinez, déplacez et secouez',
      'Kippen, verschieben, schütteln',
      'Inclina, mueve y agita',
      'Incline, mova e agite',
      "Chạm để nghiêng, kéo ngang rồi lắc.",
      "Dokunarak eğ, yana sürükle, sonra salla.",
      "Ketuk untuk memiringkan, geser lalu goyang.",
      "輕點轉向，橫拖平移，再搖雪",
      "Коснитесь для наклона, сдвиньте и встряхните.",
      "Tocca per inclinare, sposta di lato e scuoti.",
    ],
    redirect: [
      '把雪引向缺雪的花盆，留出门口',
      'Guide snow to both pots. Keep the door clear.',
      '鉢に雪を集めて玄関をあけよう',
      '화분에 눈을 모으고 문 앞을 비워요',
      'Neige dans les pots, porte dégagée',
      'Schnee in die Töpfe, Tür frei halten',
      'Nieve en las macetas, puerta libre',
      'Neve nos vasos e porta livre',
      "Dẫn tuyết vào chậu còn thiếu và chừa lối ra cửa.",
      "Karı eksik saksıya yönlendir, kapıyı açık tut.",
      "Arahkan salju ke pot yang kurang. Sisakan jalan di pintu.",
      "把雪引向缺雪的花盆，留出門口",
      "Направьте снег в пустой горшок и освободите вход.",
      "Guida la neve nel vaso meno pieno e lascia libero l’ingresso.",
    ],
    direction: ['风向', 'Wind', '風向き', '바람', 'Vent', 'Wind', 'Viento', 'Vento', "Gió", "Rüzgâr", "Angin", "風向", "Ветер", "Vento"],
    drift: [
      '飘雪中…',
      'Snowing…',
      '降雪中…',
      '눈이 내려요…',
      'Il neige…',
      'Es schneit…',
      'Nevando…',
      'Nevando…',
      "Tuyết đang rơi…",
      "Kar yağıyor…",
      "Salju turun…",
      "飄雪中…",
      "Идёт снег…",
      "Nevica…",
    ],
    skip: ['落定', 'Settle', '着地', '쌓기', 'Déposer', 'Absetzen', 'Posar', 'Pousar', "Cho rơi hết", "Hemen indir", "Jatuhkan", "落定", "Осадить", "Fai cadere"],
    keep: [
      '留住这场雪',
      'Keep the snow',
      'この雪を残す',
      '눈을 간직해요',
      'Garder la neige',
      'Schnee sichern',
      'Guardar nieve',
      'Guardar neve',
      "Lưu cảnh tuyết",
      "Karı kaydet",
      "Simpan salju",
      "留住這場雪",
      "Сохранить снег",
      "Salva la neve",
    ],
    rules: [
      '收藏后从作品册打开副本，向另一边划，看看同一片屋檐下的另一场雪。',
      'Reopen a copy in the gallery and swipe the other way for a different snowfall under the same roof.',
      '作品集で複製を開き、逆向きになぞると同じ屋根で違う雪が降ります。',
      '작품집에서 사본을 열고 반대로 밀어 같은 지붕 위 다른 눈을 보세요.',
      'Ouvrez une copie et balayez dans l’autre sens pour une nouvelle chute.',
      'Öffne eine Kopie und wische andersherum für neuen Schnee.',
      'Abre una copia y desliza al otro lado para ver otra nevada.',
      'Abra uma cópia e deslize para o outro lado para ver outra nevasca.',
      "Lưu rồi mở bản sao trong bộ sưu tập. Vuốt sang bên kia xem tuyết rơi khác đi dưới cùng mái nhà.",
      "Kaydet, albümden bir kopya aç ve ters yöne kaydır. Aynı çatının altında bu kez nasıl kar yağacak?",
      "Simpan lalu buka salinan di galeri. Usap ke arah sebaliknya untuk melihat salju yang berbeda di bawah atap yang sama.",
      "收藏後從作品冊開啟副本，向另一邊劃，看看同一片屋簷下的另一場雪。",
      "Сохраните пейзаж и откройте его копию в альбоме. Проведите в другую сторону и посмотрите, как ляжет снег под той же крышей.",
      "Salva la scena e aprine una copia nell’album. Scorri nell’altro senso per vedere una nevicata diversa sotto lo stesso tetto.",
    ],
    trace: ['看雪路', 'Snow paths', '雪の軌跡', '눈길 보기', 'Trajets', 'Schneespur', 'Rutas', 'Trajetos', "Xem đường rơi", "Karın yolu", "Jejak salju", "看雪路", "Путь снега", "Traiettorie"],
    traceTip: [
      '虚线预演几片雪的落点，改屋檐看看。',
      'Dashes trace sample flakes. Shift the eaves.',
      '点線が雪の落ちる道。屋根を動かそう。',
      '점선은 눈이 내리는 길이에요. 지붕을 옮겨요.',
      'Les pointillés montrent quelques flocons. Bougez le toit.',
      'Linien zeigen Flockenbahnen. Schiebe das Dach.',
      'Las líneas indican copos. Mueve el tejado.',
      'As linhas mostram flocos. Mova o telhado.',
      "Nét đứt chỉ đường rơi của vài bông tuyết. Thử dịch mái nhà.",
      "Kesik çizgiler birkaç tanenin yolunu gösterir. Çatıyı kaydır.",
      "Garis putus menunjukkan jalur beberapa keping salju. Geser atap.",
      "虛線預演幾片雪的落點，改屋簷看看。",
      "Пунктир показывает путь снежинок. Сдвиньте крышу.",
      "I tratteggi mostrano il percorso di alcuni fiocchi. Sposta il tetto.",
    ],
    compare: [
      '对比上次',
      'Compare',
      '前と比較',
      '이전 비교',
      'Comparer',
      'Vergleich',
      'Comparar',
      'Comparar',
      "So lần trước",
      "Karşılaştır",
      "Bandingkan",
      "對比上次",
      "Сравнить",
      "Confronta",
    ],
    compared: [
      '切换了两次雪景。看三个雪量的变化。',
      'Swapped snowfalls. Compare the three totals.',
      '前の雪景色に切り替えました。三つの量を比べよう。',
      '직전 눈과 바꿨어요. 세 수치를 비교해요.',
      'Neige échangée. Comparez les trois quantités.',
      'Schneefall gewechselt. Vergleiche die drei Mengen.',
      'Nevada cambiada. Compara los tres totales.',
      'Neve trocada. Compare os três totais.',
      "Đã đổi cảnh. So lượng tuyết ở hai chậu và trước cửa.",
      "Diğer kar manzarası. Saksılardaki ve kapıdaki sayıları karşılaştır.",
      "Salju berganti. Bandingkan jumlah di kedua pot dan di pintu.",
      "切換了兩次雪景。看三個雪量的變化。",
      "Другой снегопад. Сравните числа у горшков и у двери.",
      "È cambiata la nevicata. Confronta i numeri dei vasi e della porta.",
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
  let book, blocked = false;
  let level = 0,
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
  let journal, future = [], beforeChange = null;
  function restoreBook(seed) {
    journal = window.BooplandWorkshopBook({
      storage: () => F?.storage ?? window.BooplandStorage ?? localStorage,
      key: saveKey, serial, count, story, valid: app.valid,
    }, seed);
    book = journal.book;
    level = F?.pick(count) ?? book.level;
  }
  function persist(passive = false) {
    if (!S || active !== null || app.immediate?.() || app.review?.()) return;
    if (beforeChange) {
      if (beforeChange[1] !== paletteIndex || JSON.stringify(beforeChange[0]) !== JSON.stringify(S)) {
        history.push(beforeChange);
        if (history.length > 48) history.shift();
        future.length = 0;
      }
      beforeChange = null;
    }
    const draft = { level, free, S: clone(S), paletteIndex };
    blocked = !journal.save(draft, history, future, passive);
  }
  function remember() {
    beforeChange ??= [clone(S), paletteIndex];
  }
  function resume() {
    U = {};
    if (app.resume) app.resume();
  }
  function travel(from, to) {
    if (active !== null || !from.length) return;
    to.push([clone(S), paletteIndex]);
    if (to.length > 48) to.shift();
    [S, paletteIndex] = from.pop();
    lastFlash = '';
    resume();
    commit();
  }
  function undo() {
    if (active !== null) return;
    if (app.review?.()) return app.reviewUndo?.();
    if (app.deskUndo?.()) return;
    travel(history, future);
  }
  function redo() {
    if (active !== null) return;
    if (app.review?.()) return app.reviewRedo?.();
    if (app.deskRedo?.()) return;
    travel(future, history);
  }
  function refresh() {
    if (!S) return;
    document.title = t('title');
    $('pick').textContent = (free ? t('free') : t('menu') + ' ' + (level + 1) + ' / ' + count) + ' ▾';
    $('branch').textContent = t(!story && free ? 'regular' : 'branch');
    $('points').textContent = free ? '✧' : stars(book.stars[level] || 0);
    const note = F?.saveNote || (blocked ? window.BooplandI18n.t('common.sessionOnly') : '');
    if ($('session').textContent !== note) $('session').textContent = note;
    canvas.setAttribute('aria-description', t('keys'));
    $('tip').textContent = lastFlash && now() < until ? t(lastFlash) : app.tip();
    $('progress').textContent = app.status?.() || '';
    const review = app.review?.();
    $('undo').disabled = review ? !app.reviewCanUndo?.() : !history.length;
    $('redo').disabled = review ? !app.reviewCanRedo?.() : !future.length;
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
    journal.sync();
    if (recover && book.draft) i = book.draft.level;
    const page = journal.page(i, blank);
    active = beforeChange = null;
    history = page ? clone(page.trail) : [];
    future = page ? clone(page.redo) : [];
    lastFlash = '';
    level = page?.draft.level ?? i;
    free = blank;
    paletteIndex = page?.draft.paletteIndex ?? level % 5;
    S = page ? clone(page.draft.S) : app.init();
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
      app.keyArt();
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
  let gesture = null;
  function abortGesture() {
    if (active === null) return;
    const id = active;
    active = null;
    if (canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id);
    if (gesture && !app.committed?.()) {
      [S, paletteIndex] = gesture;
      beforeChange = null;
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
      gesture = app.review?.() || app.immediate?.() ? null : [clone(S), paletteIndex];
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
    if (text.extra) sheet.append(element('p', t('extra')), element('p', t('ventTip') + ' ' + t('ventHelp')));
    if (text.rules) sheet.append(element('h2', t('branch')), element('p', t('rules')));
    sheet.append(element('p', t('keys'), 'keys'), button(t('resume'), close, 'prime'));
  }
  function visit(i, blank = false) {
    if (i !== level || blank !== free) start(i, blank);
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
    journal.sync();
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
      if (i === level && !free) b.setAttribute('aria-current', 'true');
      const saved = journal.page(i, false);
      if (saved?.trail.length || saved?.redo.length) {
        b.classList.add('draft');
        b.title = t('draft');
        b.setAttribute('aria-label', t('draft') + ' · ' + (i + 1) + ' · ' + stars(book.stars[i] || 0));
      }
      b.append(element('small', stars(book.stars[i] || 0)));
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
    journal.sync();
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
    // Soft toys for the studio, and the family who keep returning in the stories.
    const furs = ['#f8deb3', '#ca8e61', '#da8d56', '#b0b3ab', '#e8ba71', '#af8c79'];
    const skins = ['#ffeacb', '#f2c48b', '#f9cc92', '#eee2c5', '#ffe4af', '#ecc4a2'];
    function head(species = 0, mood = 0, plush = false, tilt = 0) {
      const fur = furs[species],
        soft = skins[species];
      for (const dir of [-1, 1])
        at(
          43 * dir,
          -36,
          () => {
            if (species === 0) {
              path('M-16 12C-25 -35 12 -81 46 -42Q67 -16 58 35Q57 68 37 66Q15 62 17 30L3 3Z', fur, ink, 2.8);
              path('M5 -7Q11 -45 30 -29Q54 -15 45 48Q33 69 31 15Q23 -11 5 -7', '#e19b84', null);
              if (plush) line('M-10 1Q4 -70 35 -37Q64 -14 53 39', '#a67f53', 1.7, [4, 4]);
            } else if (species === 1 || species === 5) {
              circle(0, 0, 27, fur, ink, 2.7);
              circle(0, 0, 17, '#eab296', '#a36c48', 1.5);
              line('M-10 -5Q1 -16 11 -3', '#f5d5ac', 2.8);
            } else if (species === 4) {
              ellipse(19, 39, 21, 48, '#a87349', ink, 2.5);
              line('M21 11Q38 44 22 73', '#dda977', 4);
            } else {
              path('M-28 0Q13 -50 22 -43Q28 -36 24 27Z', fur, ink, 2.7);
              path('M-10 -3L14 -31L15 11Z', '#eba28b', null);
            }
          },
          dir * 0.13 + tilt * 0.12,
          dir,
          1,
        );
      const shape = path(
        'M-61 -8C-61 -74 60 -71 62 -9Q81 51 2 54Q-79 50 -61 -8Z',
        mix(-18, -43, 32, 53, soft, fur),
        ink,
        2.6,
      );
      C.save();
      C.clip(shape);
      if (species === 2) path('M-69 -9Q-35 -21 0 13Q30 -20 66 -6L78 65H-83Z', '#ffefd4', null);
      if (species === 3)
        for (let i of [-1, 0, 1]) at(i * 17, -47, () => path('M-7 -9L1 21L7 -8', '#787e76', null), -0.2 * i);
      if (species === 4) ellipse(-26, -16, 24, 36, '#ab7556', null);
      if (plush) line('M-3 -55Q5 -8 -1 54', '#a7754f', 1.3, [4, 4]);
      C.restore();
      for (let i of [-1, 1]) {
        eye(25 * i, 1, 6.5, mood === 1);
        ellipse(39 * i, 15, 11, 5, '#dd8a7494', null);
        if (mood < 0) line('M' + i * 31 + ' -9l' + -i * 11 + ' -6', ink, 2.1);
        if (species === 3 || species === 0)
          for (let j of [0, 1])
            line('M' + i * 49 + ' ' + (15 + 7 * j) + 'l' + i * 23 + ' ' + (j * 7 - 3), ink, 1.7);
      }
      ellipse(0, 24, 22, 15, '#fff1d5', null);
      path('M-8 16Q0 12 8 16Q8 21 0 23Q-8 21 -8 16', dark, null);
      line(mood < 0 ? 'M-6 33Q0 26 6 33' : 'M0 23V28Q6 34 11 27M0 28Q-6 34 -11 27', ink, 1.9);
      dot(-3, 17, 1.4, white);
    }
    function guest(x, y, z, species, color, mood = 0, sign = 1, turn = 0) {
      at(
        x,
        y,
        () => {
          shadow(0, 0, 53, 8);
          for (let i of [-1, 1]) ellipse(23 * i, -5, 21, 13, furs[species], ink, 2.5);
          path('M-28 -86Q-54 -42 -42 -16Q-4 0 42 -16Q52 -50 28 -86Z', color, ink, 2.8);
          for (let j = 0; j < 3; j++) circle(0, -55 + j * 15, 3.5, white, ink, 1.2);
          for (let i of [-1, 1])
            at(
              34 * i,
              -63,
              () => {
                ellipse(0, 18, 13, 27, color, ink, 2.4);
                ellipse(0, 35, 13, 11, furs[species]);
              },
              -0.39 * i,
            );
          at(0, -114, () => head(species, mood, false, turn), turn);
          path('M-34 -72Q-7 -63 34 -72L17 -55L0 -65L-13 -54Z', white, ink, 1.7);
        },
        0,
        z * sign,
        z,
      );
    }
    // Roof pins move in steps. Each segment either holds a flake in a notch
    // or carries it to the lower end before it enters the next layer of air.
    const pins = [
      [240, 188, 97, 21],
      [183, 113, 65, 19],
      [335, 247, 51, 16],
    ];
    const width = [2, 3, 2],
      left = [-2, -2, -10];
    function parts(s) {
      return [1, 0, 2]
        .filter(i => i < s.pos.length)
        .map(i => {
          const [x, y, r, b] = pins[i],
            ox = x + 23 * s.pos[i],
            tilt = s.dir[i];
          return { i, ox, y, r, b, tilt, at: x => y + ((tilt ? tilt * (x - ox) : abs(x - ox)) * b) / r };
        });
    }
    function fall(s, record = false) {
      let rand = random(1237 + level * 523),
        result = [0, 0, 0],
        flakes = [],
        heights = new Array(82).fill(0),
        layers = parts(s);
      for (let id = 0; id < 156; id++) {
        let x = 118 + rand() * 244,
          y = 73 + rand() * 12,
          jitter = rand() - 0.5,
          v = s.wind * (0.21 + rand() * 0.1) + jitter * 0.19;
        let points = [],
          elapsed = 0;
        function to(X, Y, speed = 1) {
          elapsed += dist(x, y, X, Y) * speed;
          x = X;
          y = Y;
          if (record) points.push([x, y, elapsed]);
        }
        to(x, y);
        // Apply a single gust on crossing the vent. Snow already caught on a roof stays there.
        let held = false, gust = s.vent || 0;
        function drift(bottom) {
          const h = s.ventY ?? 220;
          if (gust && bottom >= h) {
            if (y < h) to(clamp(x + v * (h - y), 69, 411), h);
            v += gust * 0.37;
            gust = 0;
          }
          return x + v * (bottom - y);
        }
        for (const p of layers) {
          let xx = clamp(drift(p.y), 69, 411);
          if (abs(xx - p.ox) > p.r) {
            to(xx, p.y);
            continue;
          }
          to(xx, p.at(xx) - 4);
          if (rand() < 0.14 && p.i === 0) {
            held = true;
            break;
          }
          let sign = p.tilt || Math.sign(xx - p.ox) || 1;
          to(p.ox + sign * (p.r + 4), p.y + p.b - 4, 0.75);
          v = v * 0.47 + sign * 0.14;
        }
        if (!held) {
          let X = clamp(drift(320), 84, 396),
            k = X < 158 ? 0 : X > 322 ? 2 : 1;
          if (k === 1 && (X < 201 || X > 279)) k = -1;
          if (k >= 0) result[k]++;
          let ground = k === 1 ? 347 : k < 0 ? 344 : 318;
          let bin = round((X - 40) / 5),
            base = bin;
          for (let i = 0; i < 6; i++) {
            let a = heights[bin - 1],
              b = heights[bin + 1];
            if (heights[bin] <= min(a, b) + 1) break;
            const next = bin + (a < b ? -1 : 1);
            if (abs(base - next) > 5 || (k === 0 && next > 23) || (k === 2 && next < 57)) break;
            bin = next;
          }
          to(bin * 5 + 40 + jitter * 2, ground - 5 * heights[bin]++ - 4);
        }
        if (record) flakes.push({ points, delay: Math.floor(id / 8) * 46, elapsed: elapsed * 2.45 });
      }
      return { result, flakes };
    }
    function base(i = level) {
      const n = free ? 3 : i < 3 ? 1 : i < 10 ? 2 : 3;
      return {
        pos: [0, 0, 0].slice(0, n),
        dir: [1, 0, -1].slice(0, n),
        wind: i < 4 ? 0 : (i % 3) - 1,
        shaken: false,
      };
    }
    const plans = [];
    function order() {
      if (plans[level]) return plans[level];
      let best = null,
        rank = -Infinity,
        rand = random(level * 3791 + 774);
      for (let i = 0; i < 34; i++) {
        let s = base();
        s.pos = s.pos.map((_, j) => (j < 2 ? round(rand() * 4) - 2 : round(rand() * 12) - 10));
        s.dir = s.dir.map(() => round(rand() * 2) - 1);
        s.wind = level < 4 ? 0 : Math.floor(rand() * 3) - 1;
        if (!level) {
          s.dir = [-1];
          s.pos = [0];
          s.wind = 0;
        }
        const r = fall(s).result;
        let value = min(r[0], r[2]) * 0.4 + r[level % 2 ? 0 : 2] * 0.3 - r[1] * 2.8 + rand() * 3;
        if (!level) {
          s.dir = [0];
          const a = fall(s).result;
          best = { s, r: a };
          break;
        }
        if (value > rank) {
          rank = value;
          best = { s, r };
        }
      }
      const slack = level < 6 ? 13 : level < 14 ? 8 : 4;
      best.target = best.r.map((v, i) => (i === 1 ? v + (level < 10 ? 7 : 3) : max(5, v - slack)));
      return (plans[level] = best);
    }
    const pass = (r, i) => (i === 1 ? r <= order().target[i] : r >= order().target[i]);
    const ready = () => S.shaken && !U.storm && (free || U.result.every(pass));
    function settle() {
      const f = fall(S, true);
      U.result = f.result;
      U.flakes = f.flakes;
    }
    function setup() {
      return { pos: [...S.pos], dir: [...S.dir], wind: S.wind, vent: S.vent || 0, ventY: S.ventY ?? 220 };
    }
    function beforeEdit() {
      if (S.shaken) S.prior = setup();
      S.shaken = false;
    }
    function swap() {
      if (!S.shaken || !S.prior || U.storm) return;
      mutate(() => {
        let old = setup();
        Object.assign(S, { vent: 0, ventY: 220 }, S.prior);
        S.prior = old;
        U = {};
        settle();
      });
      flash('compared');
    }
    function shake(wind = S.wind) {
      remember();
      if (wind !== S.wind) beforeEdit();
      U = {};
      S.wind = wind;
      S.shaken = true;
      settle();
      U.storm = reduce.matches ? 0 : 2400;
      commit();
    }
    function flake(f) {
      let [x, y] = f.points.at(-1);
      if (U.storm && !paintOnly) {
        let t = 2400 - U.storm - f.delay;
        if (t < 0) return;
        if (t < f.elapsed) {
          let d = t / 2.45;
          for (let i = 1; i < f.points.length; i++) {
            let [a, b, c] = f.points[i - 1],
              [X, Y, Z] = f.points[i];
            if (d > Z) continue;
            let m = (d - c) / max(1, Z - c);
            x = a + (X - a) * m;
            y = b + (Y - b) * m;
            break;
          }
        }
      }
      dot(x, y + 1, 4.5, '#97b8c8');
      dot(x, y, 4.5, '#fffdf6');
    }
    function house() {
      const color = hues();
      path('M145 178L335 178V344H145Z', mix(154, 188, 330, 350, '#ffdfa7', color[0]), ink, 2.6);
      for (let i = 0; i < 7; i++) line('M146 ' + (202 + i * 20) + 'h188', '#c28c5c', 1.4);
      box(200, 234, 80, 118, 30, '#a95b43', ink, 3);
      for (let j = 0; j < 4; j++) line('M' + (214 + 17 * j) + ' 251v84', '#834434', 1.8);
      circle(263, 310, 6, gold);
      circle(240, 263, 18, '#ffeaa9', ink, 2);
      line('M222 263h36M240 245v36', ink, 3);
      for (let j of [-1, 1])
        at(240 + j * 68, 263, () => {
          box(-18, -29, 36, 54, 7, '#fff8c7');
          line('M0 -27V24M-18 -4H18', ink, 2.6);
          box(-24, 23, 48, 9, 3, '#9b5c40');
          box(-25, 20, 51, 8, 4, white, null);
        });
      path('M135 198Q240 139 345 195L337 211H143Z', color[0], ink, 2.4);
      for (let x of [118, 362]) {
        at(x, 321, () => {
          path('M-39 0H39L30 36H-28Z', '#cc784e');
          box(-43, -5, 86, 12, 5, '#f5b071');
          line('M-26 15q13 13 25 0t26 0', '#f8d9aa', 3);
        });
      }
    }
    function limb(p) {
      let a = p.ox - p.r,
        b = p.ox + p.r,
        s = chain([
          [a, p.at(a)],
          [p.ox, p.y],
          [b, p.at(b)],
        ]);
      if (p.i) {
        let x = p.ox;
        line('M' + x + ' ' + p.y + 'l-9 38', ink, 10);
        line('M' + x + ' ' + p.y + 'l-9 38', '#99613a', 6);
        for (let j = 0; j < 8; j++) {
          let X = a + 8 + (j * (p.r * 2 - 16)) / 7;
          at(
            X,
            p.at(X),
            () =>
              path('M0 0Q-25 -28 -4 -27Q9 -44 14 -18Q26 -12 0 0', j % 2 ? '#648976' : '#8aae92', ink, 1.6),
            0.31 * (j - 3),
          );
        }
      }
      line(s, ink, p.i ? 12 : 22);
      line(s, p.i ? '#ac8256' : '#ae5039', p.i ? 8 : 17);
      line(s, p.i ? '#efc99c' : '#e99061', p.i ? 2.5 : 5);
      if (!paintOnly) {
        circle(p.ox, p.y, 15, white, U.hold === p.i ? red : ink, 2);
        at(
          p.ox,
          p.y,
          () => line(p.tilt ? 'M-8 -5H4V-9L10 0L4 9V5H-8' : 'M-10 4L0 -4L10 4', red, 2.8),
          0,
          p.tilt || 1,
          1,
        );
      }
    }
    function trajectories() {
      const signature = JSON.stringify([S.pos, S.dir, S.wind, S.vent, S.ventY]);
      if (U.signature !== signature) {
        U.preview = fall(S, true).flakes.filter((_, i) => i % 19 === 1);
        U.signature = signature;
      }
      for (let f of U.preview) {
        const pts = f.points.map(([x, y]) => [x, y]),
          [x, y] = pts.at(-1);
        const color = x < 164 || x > 312 ? green : x > 201 && x < 279 ? red : '#785436';
        line(chain(pts), '#fffde7af', 5.8);
        line(chain(pts), color, 2.4, [6, 6]);
        circle(x, y, 5, white, color, 2);
      }
    }
    function globe() {
      shadow(240, 425, 150, 18);
      const rim = circle(240, 212, 202, mix(194, 18, 243, 381, '#a3c4cc', '#e0e6cf'), ink, 2.4);
      C.save();
      C.clip(rim);
      let rand = random(683);
      for (let i = 0; i < 98; i++) dot(rand() * 400 + 40, rand() * 351, rand() * 2.6 + 0.5, '#fffbe3b6');
      path('M25 310Q123 224 220 305Q315 220 465 253V421H20Z', '#f7faf1', null);
      for (let i = 0; i < 7; i++) {
        let x = 56 + (i % 2 ? 300 : 0) + i * 9,
          y = 285 - i * 9;
        at(x, y, () => {
          path('M0 -66L-19 -29H-9L-28 4H28L9 -29H19Z', '#6d9785', '#638274', 1.5);
          path('M0 -67L-13 -39Q0 -49 13 -39Z', white, null);
        });
      }
      path('M39 356Q123 334 220 347Q315 329 462 352V434H10Z', '#fffbea', null);
      house();
      if (S.vent && !paintOnly) {
        const h = S.ventY ?? 220;
        line('M45 ' + h + 'H435', '#43727cc4', 2, [7, 8]);
        for (const x of [92, 240, 388])
          at(x, h, () => line('M-5 -5L3 0L-5 5', '#346770', 3), S.vent < 0 ? pi : 0);
      }
      for (let p of parts(S)) limb(p);
      if (S.shaken) {
        if (!U.flakes) settle();
        for (let f of U.flakes) flake(f);
      }
      if (!paintOnly && S.trace && !U.storm) trajectories();
      if (S.shaken && !U.storm && U.result[1] < 20) guest(228, 353, 0.46, level % 5, hues()[1], 0, -1, -0.12);
      C.restore();
      circle(240, 212, 197, null, '#fff8daac', 3);
      circle(240, 212, 201, null, '#67878b', 1.8);
      if (!paintOnly) {
        line('M28 140V290', '#adc5bf', 4);
        at(28, S.ventY ?? 220, () => {
          circle(0, 0, 22, S.vent ? '#e1f3eb' : white, '#346770', 2.2);
          line('M-12 -6H2Q11 -6 5 -11M-14 0H12M-10 6H5Q13 7 6 12', '#346770', 2.5);
          if (S.vent) line('M5 -6L12 0L5 6', '#346770', 2.6);
          else line('M-12 13L12 -13', red, 2.7);
        }, S.vent < 0 ? pi : 0);
      }
      line('M67 156Q76 104 123 72', '#fffef3ad', 10);
      ellipse(139, 61, 8, 7, '#fffef3bc', null);
      line('M412 159Q424 196 418 225', '#fffef389', 7);
      path(
        'M135 366Q239 386 345 366L392 423Q346 450 240 451Q112 448 88 423Z',
        mix(126, 377, 345, 423, '#ce935e', '#a6673c'),
        ink,
        2.5,
      );
      path('M118 362Q240 385 362 362L366 380Q240 406 114 380Z', '#f1ba71', ink, 2);
      if (paintOnly) {
        at(240, 421, () => {
          line('M-82 -8Q-52 7 0 -5Q43 9 82 -8', white, 2);
          flower(0, -5, 1.14, hues()[0]);
          shine(-39, -2, 0.64, white);
          shine(39, -2, 0.64, white);
        });
        return;
      }
      for (let i = 0; i < 3; i++) {
        const x = 116 + 124 * i,
          y = 410;
        let visible = S.shaken && !U.storm,
          r = U.result?.[i] || 0,
          goal = free ? '' : (i === 1 ? '≤' : '≥') + order().target[i];
        box(x - 50, y - 19, 100, 38, 13, white, ink, 1.7);
        if (visible && S.prior) {
          U.previous ??= fall(S.prior).result;
          const diff = r - U.previous[i];
          if (diff)
            at(x, 368, () => {
              box(-23, -11, 46, 22, 9, white, '#ac9668', 1.4);
              label(
                0,
                1,
                (diff > 0 ? '+' : '−') + abs(diff),
                15,
                (i === 1 ? diff < 0 : diff > 0) ? green : red,
              );
            });
        }
        if (visible) mark(x - 38, y, !goal || pass(r, i), 10);
        if (goal) {
          const k = visible ? (pass(r, i) ? green : red) : i === 1 ? red : green;
          const length = 82,
            full = (length * order().target[i]) / 156;
          line('M' + (x - 41) + ' ' + (y + 25) + 'h82', '#f5d7a8', 6);
          if (visible) line('M' + (x - 41) + ' ' + (y + 25) + 'h' + (length * r) / 156, k, 5);
          line('M' + (x - 41 + full) + ' ' + (y + 20) + 'v10', dark, 2.7);
        }
        fitText(x + (visible ? 9 : 0), y + 1, (visible ? r + ' ' : '') + goal, 19, 72);
      }
    }
    function find(x, y) {
      return parts(S).find(p => abs(p.ox - x) < p.r + 7 && abs(p.at(x) - y) < 32);
    }
    let roof = 0;
    return {
      init: () => base(),
      resume() {
        if (S.shaken) settle();
      },
      key(k) {
        if (U.storm) return false;
        const i = Number(k) - 1;
        if (roof >= S.pos.length) roof = 0;
        const { ox, y } = parts(S).find(p => p.i === roof);
        if (i >= 0 && i < S.pos.length) roof = i;
        else if (k === 'arrowleft' || k === 'arrowright')
          playAt(ox, y, ox + (k === 'arrowright' ? 23 : -23), y);
        else if (k === ' ') playAt(ox, y);
        else if (k === 'v') playAt(28, S.ventY ?? 220);
        else if (k === 'arrowup' || k === 'arrowdown')
          playAt(28, S.ventY ?? 220, 28, (S.ventY ?? 220) + (k === 'arrowup' ? -10 : 10));
        else if (k === 'w') useTool(0);
        else if (k === 't') useTool(1);
        else if (k === 'c') useTool(2);
        else return false;
        return true;
      },
      keyArt() {
        if (U.storm) return;
        for (const { ox, y, i } of parts(S)) keyMark(ox, y - 32, i + 1, i === (roof < S.pos.length ? roof : 0));
      },
      draw: globe,
      down(x, y) {
        if (U.storm) return;
        if (y >= 382 && S.shaken && S.prior) return swap();
        if (x <= 54 && abs(y - (S.ventY ?? 220)) <= 31) {
          U.ventDrag = { start: y, orig: S.ventY ?? 220 };
          return;
        }
        let hit = find(x, y);
        U.start = x;
        U.hold = hit?.i;
        U.orig = S.pos[U.hold];
      },
      move(x, y) {
        if (U.ventDrag) {
          const d = U.ventDrag;
          if (abs(y - d.start) < 6 && !d.moved) return;
          d.moved = true;
          const h = clamp(d.orig + round((y - d.start) / 10) * 10, 140, 290);
          if (h !== (S.ventY ?? 220)) {
            remember();
            beforeEdit();
            S.ventY = h;
            if (!S.vent) S.vent = 1;
          }
          return;
        }
        if (U.hold == null) return;
        if (abs(x - U.start) >= 11.5) U.dragged = true;
        let i = U.hold,
          d = clamp(U.orig + round((x - U.start) / 23), left[i], width[i]);
        if (S.pos[i] === d) return;
        if (!U.moved) remember();
        beforeEdit();
        S.pos[i] = d;
        U.moved = true;
      },
      up(x, y, cancel) {
        if (U.ventDrag) {
          if (!cancel) {
            this.move(x, y);
            if (!U.ventDrag.moved) {
              remember();
              beforeEdit();
              S.vent = S.vent === 1 ? -1 : S.vent === -1 ? 0 : 1;
            }
          }
          U = {};
          if (S.shaken) settle();
          commit();
          return;
        }
        if (U.storm || U.start == null) return;
        if (!cancel) this.move(x);
        const i = U.hold;
        if (!cancel && i != null && !U.moved && !U.dragged) {
          remember();
          beforeEdit();
          S.dir[i] = S.dir[i] === 1 ? -1 : S.dir[i] + 1;
        }
        if (!cancel && i == null && abs(x - U.start) > 38) return shake(Math.sign(x - U.start));
        U = {};
        if (S.shaken) settle();
        commit();
      },
      step(dt) {
        if (U.storm) {
          U.storm = max(0, U.storm - dt);
          if (!U.storm) refresh();
          return true;
        }
      },
      tip: () =>
        t(U.storm ? 'drift' : U.ventDrag || (S.vent && !S.shaken && !S.trace) ? 'ventTip' : S.trace ? 'traceTip' : ready() ? 'keep' : S.shaken ? 'redirect' : 'arrange'),
      status: () => t('direction') + ' ' + ['←', '↓', '→'][S.wind + 1],
      tools: () => [
        [
          'direction',
          () =>
            mutate(() => {
              U = {};
              beforeEdit();
              S.wind = S.wind === 1 ? -1 : S.wind + 1;
            }),
          false,
          !!U.storm,
        ],
        ['trace', () => mutate(() => (S.trace = !S.trace)), S.trace, !!U.storm],
        S.shaken && S.prior ? ['compare', swap, false, !!U.storm] : ['style', cycle],
      ],
      button: () => (U.storm ? 'skip' : ready() ? 'done' : 'shake'),
      go() {
        if (U.storm) {
          U.storm = 0;
          return;
        }
        if (!ready()) return shake();
        finished(free || U.result[1] <= order().r[1] ? 3 : 2);
      },
      valid(s, i, blank) {
        const n = blank ? 3 : i < 3 ? 1 : i < 10 ? 2 : 3;
        const ok = s =>
          [-1, 0, 1].includes(s.wind) &&
          (s.vent == null || [-1, 0, 1].includes(s.vent)) &&
          (s.ventY == null || (Number.isInteger(s.ventY) && s.ventY >= 140 && s.ventY <= 290 && s.ventY % 10 === 0)) &&
          Array.isArray(s.dir) &&
          Array.isArray(s.pos) &&
          s.pos.length === n &&
          s.dir.length === n &&
          s.pos.every((v, j) => Number.isInteger(v) && v >= left[j] && v <= width[j]) &&
          s.dir.every(v => [-1, 0, 1].includes(v));
        return ok(s) && (!s.prior || ok(s.prior));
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
  $('redo').onclick = redo;
  const useTool = index => $('extras').children[index]?.click();
  function playAt(x, y, toX = x, toY = y) {
    active = -1;
    lastFlash = '';
    app.down?.(x, y);
    if (toX !== x || toY !== y) app.move?.(toX, toY);
    active = null;
    app.up?.(toX, toY, false);
    commit();
  }
  function keyMark(x, y, key, selected = false) {
    circle(x, y, 13, selected ? ink : '#fff9e6', selected ? '#fff9e6' : ink, 1.8);
    label(x, y + 0.5, String(key), 18, selected ? '#fff9e6' : ink);
  }
  const redrawDialog = window.BooplandWorkshopKeys({
    dialog, sheet, canvas, request, view: () => view?.(),
    press(key, shift) {
      if (active !== null) return false;
      if (key === 'enter') {
        $('main').click();
        return true;
      }
      return app.key(key, shift);
    },
    cancel() {
      if (active === null) return false;
      abortGesture();
      return true;
    },
  });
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
    redrawDialog();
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
