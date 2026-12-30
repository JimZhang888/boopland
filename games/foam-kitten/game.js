/* Boopland · paper workshop */
(() => {
  'use strict';
  const slug = 'foam-kitten',
    serial = 431,
    count = 12,
    story = serial === 435;
  const extraCount = 12;
  const text = {
    needle: ["挑花针","Stylus","ピック","라테펜","Pointe","Stift","Aguja","Agulha","Que vẽ","İğne","Jarum","挑花針","Игла","Ago"],
    dip: ["先铺奶泡或点咖啡，再从颜色里起针。","Start in foam or coffee you’ve drawn.","描いた泡やコーヒーから始めよう。","그려 둔 거품이나 커피에서 시작해요.","Partez de la mousse ou du café déjà tracé.","In Schaum oder Kaffee ansetzen.","Empieza en la espuma o el café que dibujaste.","Comece na espuma ou no café desenhado.","Bắt đầu trên bọt hoặc cà phê đã vẽ.","Önce çizdiğin köpüğe veya kahveye dokun.","Mulai di busa atau kopi yang sudah digambar.","先鋪奶泡或點咖啡，再從顏色裡起針。","Начните на нарисованной пенке или кофе.","Parti dalla schiuma o dal caffè già disegnato."],
    pointTip: ["从画好的颜色里往外挑，越靠中心，拉得越长。","Pull from a painted spot. Its center gives a longer tip.","描いた色から外へ。中心ほど長く伸びます。","그린 색에서 바깥으로 당겨요. 중앙일수록 길어져요.","Étirez une touche de couleur. Le centre donne une pointe plus longue.","Farbe herausziehen. Die Mitte ergibt längere Spitzen.","Arrastra desde una mancha. Del centro sale una punta más larga.","Puxe a cor já pintada. O centro dá uma ponta mais longa.","Kéo từ màu đã vẽ. Càng gần tâm, nét càng dài.","Boyadığın yerden çek. Ortadan daha uzun bir uç çıkar.","Tarik dari warna yang digambar. Dari tengah, ujung lebih panjang.","從畫好的顏色裡往外挑，越靠中心，拉得越長。","Вытяните цвет. Из центра штрих получится длиннее.","Trascina il colore. Dal centro ottieni una punta più lunga."],
    needleHelp: ["按 4 或选挑花针，从已有笔触里向外拖。针会带走表层的颜色，粗线能拉出长耳朵，细点适合挑胡须。拉出奶泡也消耗奶量。","Choose the stylus or press 4. Drag the surface color out from a stroke. Pull ears from thick foam or whiskers from coffee dots. Pulling foam uses milk.","4かピックを選び、描いた表面の色を引き出します。厚い泡は耳に、小さな点はひげに。泡を引くとミルクを使います。","4나 라테펜을 선택하고 맨 위 색을 끌어내요. 두꺼운 거품으로 귀를, 커피 점으로 수염을 만들어요. 거품을 당기면 우유가 줄어요.","Choisissez la pointe ou appuyez sur 4. Étirez la couleur du dessus pour former des oreilles avec la mousse et des moustaches avec les points de café. La mousse consomme du lait.","Mit 4 oder dem Stift die oberste Farbe ziehen. Aus dicker Schaumfläche entstehen Ohren, aus Kaffeepunkten Schnurrhaare. Schaum verbraucht Milch.","Elige la aguja o pulsa 4. Arrastra el color de la superficie. Forma orejas con espuma densa o bigotes con puntos de café. Estirar la espuma gasta leche.","Escolha a agulha ou aperte 4. Puxe a cor da superfície. Faça orelhas com espuma espessa ou bigodes com pontos de café. Puxar espuma gasta leite.","Nhấn 4 hoặc chọn que vẽ để kéo lớp màu trên cùng. Dùng bọt dày làm tai, chấm cà phê làm râu. Kéo bọt sẽ tốn sữa.","4’e bas veya iğneyi seç. Üstteki rengi çek. Kalın köpükten kulak, kahve noktalarından bıyık yap. Köpük çekmek süt harcar.","Tekan 4 atau pilih jarum untuk menarik warna teratas. Buat telinga dari busa tebal atau kumis dari titik kopi. Menarik busa memakai susu.","按 4 或選挑花針，從已有筆觸裡向外拖。針會帶走表層的顏色，粗線能拉出長耳朵，細點適合挑鬍鬚。拉出奶泡也消耗奶量。","Нажмите 4 или выберите иглу. Вытяните верхний цвет. Из густой пенки получатся ушки, из капель кофе — усы. На пенку уходит молоко.","Premi 4 o scegli l’ago. Trascina il colore in superficie. Crea orecchie dalla schiuma densa o baffi dalle gocce di caffè. Allungare la schiuma consuma latte."],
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
      '奶泡画小猫',
      'Latte Kittens',
      'ラテの子ねこ',
      '고양이 라테',
      'Chatons en mousse',
      'Milchkätzchen',
      'Gatitos de espuma',
      'Gatinhos de espuma',
      "Vẽ mèo bằng bọt sữa",
      "Süt köpüğünde kedi",
      "Kucing Busa Susu",
      "奶泡畫小貓",
      "Кот на молочной пенке",
      "Gatti nella schiuma",
    ],
    desc: [
      '停住铺一团奶泡，快划拉出尖耳朵。对照小样做十二杯拉花，或画自己的招牌。',
      'Hold for foam, flick for pointed ears. Recreate twelve designs or pour your own.',
      '止めて丸く、さっと引いて耳に。12杯のお手本に挑戦したり、自分のラテを描こう。',
      '꾹 눌러 거품을 만들고 빠르게 그어 귀를 만들어요. 12가지 도안 또는 자유 제작.',
      'Maintenez pour la mousse, glissez vite pour les oreilles. Douze modèles ou création libre.',
      'Halte für Schaum, wische für spitze Ohren. Zwölf Vorlagen oder eigene Motive.',
      'Mantén para hacer espuma y desliza rápido para las orejas. Doce modelos o diseño libre.',
      'Segure para criar espuma e deslize rápido para as orelhas. Faça 12 modelos ou crie o seu.',
      "Giữ tay để đổ một đốm bọt sữa, vuốt nhanh để tạo tai nhọn. Thử 12 mẫu trang trí cà phê hoặc tự vẽ mẫu riêng.",
      "Süt köpüğünü yaymak için basılı tut, sivri kulaklar için hızla kaydır. On iki deseni dene ya da kendi özel fincanını süsle.",
      "Tahan untuk menuang busa susu lalu sapu cepat untuk membentuk telinga runcing. Ikuti 12 contoh hiasan kopi atau buat motif khasmu.",
      "停住鋪一團奶泡，快劃拉出尖耳朵。對照小樣做十二杯拉花，或畫自己的招牌。",
      "Задержите руку, чтобы налить молочную пенку, и резко проведите в сторону для острых ушек. Повторите 12 рисунков на кофе или придумайте свой.",
      "Tieni premuto per versare la schiuma e scorri in fretta per disegnare le orecchie a punta. Riproduci i dodici modelli o inventa la tua decorazione.",
    ],
    keys: [
      "方向键移动，按住空格落笔，Shift 慢移。Home 回杯心，1–4 切换下方工具。 回车确认，Z 撤销，Y 重做，Esc 取消。",
      "Move with arrows and hold Space to pour or draw. Shift takes smaller steps. Home centers the pen. 1–4 choose the tools below. Enter confirms. Z undoes, Y redoes and Esc cancels.",
      "矢印で移動、スペースを押しながら注ぐ・描く。Shiftで微調整、Homeで中央へ。1〜4で下の道具を選択。 Enterで決定、Zで戻す、Yでやり直す、Escで中止。",
      "방향키로 옮기고 스페이스를 누른 채 그려요. Shift로 조금씩 움직여요. Home은 컵 중앙, 1–4은 아래 도구예요. Enter로 확인, Z로 실행 취소, Y로 다시 실행, Esc로 취소해요.",
      "Déplacez le curseur avec les flèches et maintenez Espace pour verser. Maj affine le geste. Début recentre et 1–4 choisissent les outils du bas. Entrée valide, Z annule, Y rétablit et Échap interrompt le geste.",
      "Pfeile bewegen die Spitze, Leertaste zum Zeichnen halten. Umschalt für kleine Schritte. Pos1 zentriert, 1–4 wählen die Werkzeuge unten. Enter bestätigt, Z macht rückgängig, Y stellt wieder her, Esc bricht ab.",
      "Muévete con las flechas y mantén Espacio para dibujar. Mayús afina el trazo, Inicio vuelve al centro y 1–4 eligen las herramientas de abajo. Intro confirma, Z deshace, Y rehace y Esc cancela.",
      "Use as setas e segure Espaço para desenhar. Shift ajusta o passo. Home volta ao centro e 1–4 escolhem as ferramentas abaixo. Enter confirma, Z desfaz, Y refaz e Esc cancela.",
      "Dùng phím mũi tên để di chuyển, giữ phím cách để vẽ và Shift để đi chậm. Home trở về giữa tách. 1–4 chọn dụng cụ bên dưới. Enter xác nhận, Z hoàn tác, Y làm lại, Esc hủy thao tác.",
      "Oklarla ilerle ve çizmek için boşluk tuşunu basılı tut. Shift adımı küçültür. Home fincanın ortasına döner. 1–4 alttaki araçları seçer. Enter onaylar, Z geri alır, Y yineler, Esc iptal eder.",
      "Gerakkan dengan panah dan tahan Spasi untuk menggambar. Shift memperkecil langkah. Home kembali ke tengah cangkir. 1–4 memilih alat di bawah. Enter untuk konfirmasi, Z untuk urung, Y untuk ulangi, Esc untuk batal.",
      "方向鍵移動，按住空白鍵落筆，Shift 慢移。Home 回杯心，1–4 切換下方工具。 Enter 確認，Z 復原，Y 重做，Esc 取消。",
      "Перемещайте перо стрелками и удерживайте пробел для рисования. Shift уменьшает шаг. Home возвращает в центр чашки. 1–4 выбирают инструменты внизу. Enter подтверждает, Z отменяет, Y возвращает, Esc прерывает действие.",
      "Usa le frecce e tieni premuta la barra spaziatrice per disegnare. Maiusc riduce il passo. Home torna al centro, 1–4 scelgono gli strumenti in basso. Invio conferma, Z annulla, Y ripristina ed Esc interrompe.",
    ],
    guide: [
      '照小样填白，切换咖啡笔点眼睛。慢移或停留会加粗，快划会收尖。虚线可随时开关。',
      'Fill the white shapes, then use coffee for details. Slow strokes spread, quick ones taper. Toggle guides any time.',
      '白く塗り、コーヒーで目を点します。止めると広がり、速く動かすと細くなります。点線は切替可能です。',
      '흰 부분을 채우고 커피로 눈을 찍으세요. 느리면 굵고 빠르면 뾰족해져요. 가이드를 켜고 끌 수 있어요.',
      'Remplissez les formes blanches puis dessinez au café. Un geste lent étale la mousse, un geste vif l’affine. Les guides sont facultatifs.',
      'Fülle die weißen Flächen, tupfe mit Kaffee die Augen. Langsam wird breit, schnell wird spitz. Hilfslinien lassen sich umschalten.',
      'Rellena en blanco y usa el café para los ojos. Los trazos lentos se ensanchan y los rápidos se afinan. Activa las guías si quieres.',
      'Preencha de branco e use café para os olhos. Traços lentos alargam a espuma, rápidos afinam. Alterne as guias quando quiser.',
      "Phủ bọt sữa lên phần trắng theo mẫu rồi dùng cà phê chấm mắt. Vẽ chậm hoặc dừng tay để nét to hơn, vuốt nhanh để nét thu nhọn. Bật tắt đường viền nét đứt bất cứ lúc nào.",
      "Örnekteki beyaz alanı köpükle doldur, kahveyle gözleri çiz. Yavaş hareket edersen ya da beklersen çizgi kalınlaşır. Hızla kaydırırsan ucu sivrilir. Kesikli çizgileri açıp kapatabilirsin.",
      "Isi bagian putih sesuai contoh lalu gunakan kopi untuk membuat mata. Gerakan pelan atau jeda mempertebal garis. Sapuan cepat membuat ujungnya runcing. Garis bantu bisa dinyalakan atau dimatikan kapan saja.",
      "照小樣填白，切換咖啡筆點眼睛。慢移或停留會加粗，快劃會收尖。虛線可隨時開關。",
      "Заполните пенкой белую часть образца и нарисуйте глаза кофе. Медленное движение или остановка утолщает линию, быстрый взмах заостряет её. Пунктир можно включать и выключать.",
      "Riempi di schiuma le zone bianche del modello e usa il caffè per gli occhi. Rallenta o fermati per allargare il tratto, scorri in fretta per assottigliarlo. Puoi mostrare o nascondere il tratteggio.",
    ],
    tip: [
      '按住铺奶泡，快划收尖。对照左上角的小样。',
      'Hold for foam. Flick for a tip. Match the top left sample.',
      '長押しで泡、速く引いて先端。左上をお手本に。',
      '눌러 거품을 만들고 빠르게 그어 보세요. 왼쪽 위를 참고해요.',
      'Maintenez puis glissez vite. Suivez le modèle en haut à gauche.',
      'Halte für Schaum, wische für Spitzen. Vorlage oben links.',
      'Mantén para verter y desliza rápido para afinar. Mira arriba a la izquierda.',
      'Segure para a espuma. Deslize para afinar. Modelo no alto à esquerda.',
      "Giữ để đổ bọt, vuốt nhanh để tạo chóp. Nhìn mẫu ở góc trên trái.",
      "Köpük için basılı tut, sivri uç için hızla kaydır. Örnek sol üstte.",
      "Tahan untuk menuang busa, sapu cepat untuk meruncingkan. Lihat contoh di kiri atas.",
      "按住鋪奶泡，快劃收尖。對照左上角的小樣。",
      "Задержитесь для пенки, проведите быстро для острого кончика. Образец слева вверху.",
      "Tieni premuto per versare la schiuma, scorri in fretta per la punta. Guarda in alto a sinistra.",
    ],
    four: [
      '今日四杯',
      'Today’s four',
      '今日の4杯',
      '오늘의 네 잔',
      'Les quatre du jour',
      'Vier von heute',
      'Las cuatro de hoy',
      'As quatro de hoje',
      "Bốn tách hôm nay",
      "Günün dört fincanı",
      "Empat cangkir hari ini",
      "今日四杯",
      "Четыре чашки дня",
      "Le quattro di oggi",
    ],
    extra: [
      '收藏后在作品册点开一杯，用星星选出今日四杯。选满后再加一杯会替换最早的一杯。',
      'Keep your cup and open it in the gallery. Star your four favorites today. A fifth replaces the oldest.',
      '保存した作品を開き、星で今日の4杯を選ぼう。5杯目で一番古いものが外れます。',
      '저장한 컵을 열고 별로 오늘의 네 잔을 골라요. 다섯째는 첫 잔과 교체돼요.',
      'Ouvrez vos créations et marquez vos quatre préférées du jour. Une cinquième remplace la première.',
      'Öffne die Tassen in der Galerie. Markiere vier Favoriten für heute. Die fünfte ersetzt die älteste.',
      'Abre tus tazas guardadas y marca cuatro favoritas hoy. La quinta reemplaza a la primera.',
      'Abra suas xícaras salvas e marque as quatro favoritas de hoje. A quinta substitui a primeira.',
      "Sau khi lưu, mở một tách trong bộ sưu tập. Chạm vào ngôi sao để chọn bốn tách yêu thích hôm nay. Tách thứ năm sẽ thay tách chọn đầu tiên.",
      "Kaydettiğin fincanı albümde aç. Yıldıza dokunarak bugün için dört fincan seç. Beşinci fincan ilk seçtiğinin yerini alır.",
      "Buka cangkir yang sudah disimpan di galeri. Ketuk bintang untuk memilih empat favorit hari ini. Cangkir kelima menggantikan yang dipilih pertama.",
      "收藏後在作品冊點開一杯，用星星選出今日四杯。選滿後再加一杯會替換最早的一杯。",
      "Откройте сохранённую чашку в альбоме. Звёздочкой отметьте четыре любимые чашки на сегодня. Пятая заменит ту, что вы выбрали первой.",
      "Apri una tazza salvata nell’album e tocca la stella per inserirla tra le quattro preferite di oggi. Una quinta tazza sostituirà la prima scelta.",
    ],
    coffee: ['咖啡笔', 'Coffee', 'コーヒー', '커피', 'Café', 'Kaffee', 'Café', 'Café', "Cà phê", "Kahve", "Kopi", "咖啡筆", "Кофе", "Caffè"],
    milk: ['奶泡', 'Foam', '泡', '거품', 'Mousse', 'Schaum', 'Espuma', 'Espuma', "Bọt sữa", "Süt köpüğü", "Busa susu", "奶泡", "Пенка", "Schiuma"],
    guideBtn: ['虚线', 'Guides', '点線', '가이드', 'Guides', 'Linien', 'Guías', 'Guias', "Nét đứt", "Kılavuz", "Garis bantu", "虛線", "Пунктир", "Tratteggio"],
    details: [
      '在奶泡上点眼睛，或划一划添个笑脸。',
      'Dot eyes on the foam or draw a smile.',
      '泡の上に目や笑顔を描こう。',
      '거품에 눈과 미소를 그려요.',
      'Dessinez des yeux ou un sourire sur la mousse.',
      'Tupfe Augen oder zeichne ein Lächeln auf den Schaum.',
      'Dibuja ojos o una sonrisa en la espuma.',
      'Faça os olhos ou um sorriso na espuma.',
      "Chấm mắt hoặc vẽ nụ cười trên bọt sữa.",
      "Köpüğe gözler için iki nokta koy veya bir gülümseme çiz.",
      "Beri dua titik mata atau gambar senyuman di atas busa.",
      "在奶泡上點眼睛，或劃一劃添個笑臉。",
      "Поставьте две точки для глаз или нарисуйте на пенке улыбку.",
      "Fai due puntini per gli occhi o disegna un sorriso sulla schiuma.",
    ],
    short: [
      '奶泡用完了，可以撤销一笔或点完成。',
      'Out of foam. Undo a stroke or finish.',
      '泡がなくなりました。一手戻すか完成にしよう。',
      '거품이 없어요. 되돌리거나 완성하세요.',
      'Plus de mousse. Annulez un trait ou terminez.',
      'Schaum verbraucht. Mache einen Strich rückgängig oder schließe ab.',
      'No queda espuma. Deshaz un trazo o termina.',
      'Sem espuma. Desfaça um traço ou conclua.',
      "Hết bọt sữa. Hoàn tác một nét hoặc nhấn Hoàn tất.",
      "Köpük bitti. Son çizgiyi geri al veya Bitir’e bas.",
      "Busa habis. Urungkan satu goresan atau tekan Selesai.",
      "奶泡用完了，可以復原一筆或點完成。",
      "Пенка закончилась. Отмените штрих или завершите работу.",
      "La schiuma è finita. Annulla un tratto o premi Fine.",
    ],
    score: [
      '白色部分越贴近小样，得星越多。用咖啡清理多余奶泡。',
      'Match the white silhouette for more stars. Trim stray foam with coffee.',
      '白い形が近いほど星が増えます。余分な泡はコーヒーで消せます。',
      '흰 윤곽이 비슷할수록 별이 많아요. 커피로 다듬으세요.',
      'Reproduisez le blanc pour plus d’étoiles. Effacez le surplus avec du café.',
      'Treffe die weiße Silhouette für mehr Sterne. Korrigiere mit Kaffee.',
      'Imita la silueta blanca para más estrellas. Retoca con café.',
      'Imite a silhueta branca para ganhar estrelas. Apare com café.',
      "Phần trắng càng giống mẫu, bạn càng được nhiều sao. Dùng cà phê xóa bọt thừa.",
      "Beyaz alan örneğe yaklaştıkça daha çok yıldız kazanırsın. Fazla köpüğü kahveyle ört.",
      "Semakin mirip bagian putih dengan contoh, semakin banyak bintangmu. Tutupi busa berlebih dengan kopi.",
      "白色部分越貼近小樣，得星越多。用咖啡清理多餘奶泡。",
      "Чем точнее белый силуэт повторяет образец, тем больше звёзд. Закрасьте лишнюю пенку кофе.",
      "Più la sagoma bianca somiglia al modello, più stelle ottieni. Copri la schiuma in eccesso con il caffè.",
    ],
    freeTip: [
      '慢慢倒出一团奶泡，再轻轻拉出形状。',
      'Pour a pool of foam, then pull a shape.',
      '泡を広げて、形を引き出そう。',
      '거품을 부어 모양을 만드세요.',
      'Versez une flaque de mousse puis étirez-la.',
      'Gieße Schaum ein und ziehe ihn in Form.',
      'Vierte espuma y dale forma.',
      'Despeje a espuma e dê forma a ela.',
      "Từ từ đổ bọt sữa rồi nhẹ tay kéo thành hình.",
      "Köpüğü yavaşça dök, sonra hafifçe çekerek şekil ver.",
      "Tuang busa perlahan lalu tarik lembut untuk membentuk pola.",
      "慢慢倒出一團奶泡，再輕輕拉出形狀。",
      "Медленно налейте пенку и плавно вытяните её в нужную форму.",
      "Versa piano la schiuma e trascinala delicatamente per darle forma.",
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
    branch: ['点睛杯', 'Details', '仕上げ', '꾸미기', 'Détails', 'Details', 'Detalles', 'Detalhes', "Tô điểm", "Süsleme", "Hiasan", "點睛杯", "Детали", "Dettagli"],
    rules: [
      '先铺满奶泡，再用咖啡描深色线、焦糖画金色点。三种颜色分别计分。按住咖啡或焦糖笔的起点可加粗。',
      'Fill with foam. Trace dark lines in coffee and gold dots in caramel. All three colors count. Hold either pen still to thicken it.',
      '泡を敷いてコーヒーで線を、キャラメルで金色の点を描こう。3色別々に採点。止めると太くなります。',
      '거품을 채우고 커피로 선을, 캐러멜로 금빛 점을 그려요. 세 색을 따로 채점해요. 멈추면 굵어져요.',
      'Remplissez de mousse. Traits foncés au café, points dorés au caramel. Trois notes. Maintenez pour épaissir.',
      'Fülle mit Schaum. Dunkle Linien mit Kaffee, goldene Punkte mit Karamell. Jede Farbe zählt. Halten macht dicker.',
      'Rellena con espuma. Traza líneas con café y puntos dorados con caramelo. Cada color puntúa. Mantén para engrosar.',
      'Complete com espuma. Faça linhas com café e pontos com caramelo. Cada cor conta. Segure para engrossar.',
      "Phủ bọt sữa, dùng cà phê tô nét nâu và caramen chấm đốm vàng. Từng màu được chấm điểm riêng. Giữ tay ở đầu nét cà phê hoặc caramen để làm nét đậm hơn.",
      "Önce köpüğü yay. Koyu çizgileri kahveyle, altın noktaları karamelle çiz. Üç renk ayrı puanlanır. Kahve veya karamel çizgisinin başında beklersen uç kalınlaşır.",
      "Tuang busa dulu. Gambar garis cokelat dengan kopi dan titik keemasan dengan karamel. Tiap warna dinilai terpisah. Tahan ujung pena kopi atau karamel di awal goresan untuk mempertebalnya.",
      "先鋪滿奶泡，再用咖啡描深色線、焦糖畫金色點。三種顏色分別計分。按住咖啡或焦糖筆的起點可加粗。",
      "Сначала налейте пенку, затем проведите тёмные линии кофе и поставьте золотистые точки карамелью. Каждый цвет оценивается отдельно. Задержите перо с кофе или карамелью в начале штриха, чтобы сделать его толще.",
      "Versa la schiuma, traccia le linee scure con il caffè e i punti dorati con il caramello. Ogni colore ha un punteggio. Tieni premuto all’inizio di un tratto di caffè o caramello per renderlo più spesso.",
    ],
    syrup: ['焦糖笔', 'Caramel', 'キャラメル', '캐러멜', 'Caramel', 'Karamell', 'Caramelo', 'Caramelo', "Caramen", "Karamel", "Karamel", "焦糖筆", "Карамель", "Caramello"],
    trace: [
      '照虚线铺奶泡，咖啡描棕线，焦糖点金斑。',
      'Fill with foam. Trace brown in coffee, gold in caramel.',
      '泡を敷き、茶色はコーヒー、金色はキャラメル。',
      '거품을 채운 뒤 갈색은 커피, 금색은 캐러멜이에요.',
      'Mousse, puis café sur le brun et caramel sur l’or.',
      'Erst Schaum, dann Kaffee für Braun und Karamell für Gold.',
      'Espuma, café para el marrón y caramelo para el dorado.',
      'Espuma, café no marrom e caramelo no dourado.',
      "Đổ bọt theo nét đứt. Tô nét nâu bằng cà phê, chấm vàng bằng caramen.",
      "Köpüğü çizgilere göre yay. Kahverengi çizgiler kahve, altın noktalar karamel.",
      "Isi pola dengan busa. Gunakan kopi untuk garis cokelat dan karamel untuk titik emas.",
      "照虛線鋪奶泡，咖啡描棕線，焦糖點金斑。",
      "Пенка по пунктиру, кофе по тёмным линиям, карамель на золотые точки.",
      "Versa la schiuma entro i bordi. Caffè per le linee scure, caramello per i punti dorati.",
    ],
    refine: [
      '看各色分数，补一补最少的那种。',
      'Touch up the lowest color score.',
      '低い色を描き足してみよう。',
      '점수가 낮은 색을 채워요.',
      'Retouchez la couleur la plus faible.',
      'Bessere die schwächste Farbe nach.',
      'Retoca el color con menos puntos.',
      'Retoque a cor com menos pontos.',
      "Xem điểm từng màu và sửa màu có điểm thấp nhất.",
      "Renk puanlarına bak ve en düşük olanı düzelt.",
      "Lihat nilai tiap warna. Perbaiki warna dengan nilai terendah.",
      "看各色分數，補一補最少的那種。",
      "Сравните баллы за цвета и поправьте тот, где баллов меньше всего.",
      "Controlla i punteggi e ritocca il colore con il valore più basso.",
    ],
    playback: ['回放', 'Replay', '再生', '재생', 'Revoir', 'Abspielen', 'Repetir', 'Rever', "Xem lại", "Tekrar izle", "Putar ulang", "回放", "Повтор", "Rivedi"],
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
    canvas.setAttribute('aria-description', t('keys'));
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
      b.setAttribute('aria-pressed', String(!!on));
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
    body.append(element('p', t('needleHelp')));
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
  function inspect(j, item = book.list[j]) {
    panel(t('album'), () => inspect(j, item));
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
    const cx = 240,
      cy = 247,
      r = 154;
    const shapes = [
      'M-98 -15L-92 -105L-33 -62Q0 -70 32 -62L95 -103L97 -12C122 125 -128 125 -98 -15Z',
      'M-94 -25C-144 -66 -82 -127 -48 -78Q0 -96 43 -78C78 -125 154 -75 94 -26C142 119 -142 119 -94 -25Z',
      'M0 112C-12 90 -152 4 -99 -73Q-52 -124 0 -50Q59 -129 105 -62C143 4 36 78 0 112Z',
      'M-61 -25C-117 -157 -30 -163 -15 -39L20 -39C32 -168 122 -149 64 -21C173 137 -178 147 -61 -25Z',
      'M-116 0Q-32 -113 57 -32L115 -81Q98 0 115 81L57 32Q-32 113 -116 0Z',
      'M0 -66C69 -182 129 -59 65 -34C168 -5 111 126 35 58C43 171 -95 130 -65 37C-178 64 -147 -105 -33 -61Z',
      'M-26 0Q-127 -104 -109 9C-94 126 151 106 119 -16Q103 -86 56 -46L66 0Q18 -85 -26 0Z',
      'M0 -121L35 -43L119 -32L58 25L73 113L0 73L-75 113L-56 25L-122 -29L-36 -43Z',
      'M0 -32C-65 -152 -184 -73 -70 6C-156 101 -29 141 0 34C35 146 151 100 70 6C177 -78 56 -141 0 -32Z',
      'M-103 37Q-99 -51 -8 -9C-28 -130 107 -127 78 -55Q116 -54 119 -32L63 -22C81 116 -88 116 -120 2Z',
      'M0 -90C32 -158 102 -101 63 -59C151 -73 132 38 65 12C144 96 43 130 7 69C0 161 -100 93 -59 40C-164 73 -128 -50 -72 -23C-128 -102 -13 -122 0 -90Z',
      'M-95 -97Q-57 -44 5 -63L76 -111L82 -15Q152 33 73 95Q-8 138 -62 67Q-100 139 -114 68L-83 32Q-123 -18 -95 -97Z',
    ];
    const limit = () => (free ? 100000 : 1250);
    const caramel = '#e99926';
    // Pen tracks are relative to the cup. Each order has different ingredients and surface details.
    const orders = [
      [
        [
          [[-38, -8]],
          [[38, -8]],
          [
            [-17, 22],
            [0, 33],
            [17, 22],
          ],
        ],
        [
          [-55, 14],
          [55, 14],
        ],
      ],
      [
        [
          [[-41, -15]],
          [[41, -15]],
          [
            [-11, 6],
            [0, 12],
            [11, 6],
          ],
          [
            [0, 13],
            [0, 33],
          ],
        ],
        [
          [-75, -60],
          [75, -60],
        ],
      ],
      [
        [
          [
            [-52, -44],
            [-36, -56],
            [-17, -34],
          ],
          [
            [30, -22],
            [49, -32],
            [66, -20],
          ],
        ],
        [
          [0, 41],
          [-26, 16],
          [26, 16],
        ],
      ],
      [
        [
          [
            [-40, 14],
            [-25, 6],
            [-12, 14],
          ],
          [
            [12, 14],
            [25, 6],
            [40, 14],
          ],
          [[0, 34]],
        ],
        [
          [-43, -64],
          [42, -64],
        ],
      ],
      [
        [
          [[-62, 0]],
          [
            [-36, -26],
            [-21, -5],
            [-21, 5],
            [-36, 26],
          ],
          [
            [72, -12],
            [87, 0],
            [72, 12],
          ],
        ],
        [
          [4, -14],
          [27, 3],
          [4, 17],
        ],
      ],
      [
        [
          [
            [0, -62],
            [0, -22],
          ],
          [
            [42, 8],
            [69, 8],
          ],
          [
            [-18, 20],
            [-37, 54],
          ],
          [
            [-51, 0],
            [-74, -11],
          ],
        ],
        [
          [0, -2],
          [-13, 10],
          [15, 11],
        ],
      ],
      [
        [
          [
            [-63, 4],
            [-41, -7],
            [-30, 8],
          ],
          [
            [39, 4],
            [59, -4],
            [87, 2],
          ],
          [
            [-22, 32],
            [23, 31],
          ],
        ],
        [
          [-49, 24],
          [53, 22],
        ],
      ],
      [
        [
          [[-33, -12]],
          [[28, -12]],
          [
            [-25, 12],
            [0, 30],
            [25, 11],
          ],
        ],
        [
          [0, -58],
          [-45, 54],
          [43, 54],
        ],
      ],
      [
        [
          [
            [-45, -24],
            [-29, 1],
            [-55, 23],
          ],
          [
            [45, -24],
            [29, 1],
            [55, 23],
          ],
          [
            [0, -11],
            [0, 14],
          ],
        ],
        [
          [-72, -28],
          [72, -28],
          [-55, 42],
          [55, 42],
        ],
      ],
      [
        [
          [[46, -59]],
          [
            [-50, 18],
            [-22, 37],
            [12, 14],
          ],
          [
            [54, -24],
            [78, -26],
          ],
        ],
        [
          [-40, -1],
          [-6, 9],
          [21, -35],
        ],
      ],
      [
        [
          [
            [0, -21],
            [23, -7],
            [14, 19],
            [-13, 19],
            [-24, -8],
            [0, -21],
          ],
        ],
        [
          [0, -62],
          [35, -26],
          [49, 44],
          [-41, 53],
          [-60, 0],
        ],
      ],
      [
        [
          [[-43, -9]],
          [[30, -8]],
          [
            [-18, 17],
            [-4, 25],
            [13, 16],
          ],
          [
            [-34, 36],
            [-6, 58],
            [29, 35],
          ],
        ],
        [
          [-63, -43],
          [44, -51],
          [4, 77],
        ],
      ],
    ];
    function accents(ctx, guide = false) {
      const [tracks, dots] = orders[level];
      ctx.save();
      ctx.lineCap = ctx.lineJoin = 'round';
      ctx.fillStyle = ctx.strokeStyle = bean;
      ctx.lineWidth = guide ? 3 : 12;
      for (const pts of tracks) {
        if (pts.length === 1) {
          ctx.beginPath();
          ctx.arc(...pts[0], 8, 0, 2 * pi);
          if (guide) ctx.stroke();
          else ctx.fill();
        } else {
          const s = new Path2D(chain(pts));
          if (guide) {
            ctx.strokeStyle = white;
            ctx.lineWidth = 5;
            ctx.stroke(s);
            ctx.setLineDash([4, 4]);
            ctx.strokeStyle = bean;
            ctx.lineWidth = 3;
          }
          ctx.stroke(s);
          ctx.setLineDash([]);
        }
      }
      for (let [x, y] of dots) {
        ctx.beginPath();
        ctx.arc(x, y, 10, 0, 2 * pi);
        if (guide) {
          ctx.strokeStyle = white;
          ctx.lineWidth = 5;
          ctx.stroke();
          ctx.strokeStyle = '#bc690a';
          ctx.lineWidth = 3;
          ctx.stroke();
        } else {
          ctx.fillStyle = caramel;
          ctx.fill();
        }
      }
      ctx.restore();
    }
    function report() {
      const o = document.createElement('canvas');
      o.width = 240;
      o.height = 230;
      const ctx = o.getContext('2d', { willReadFrequently: true });
      ctx.scale(0.5, 0.5);
      strokes(ctx);
      function colors() {
        let a = ctx.getImageData(0, 0, 240, 230).data;
        const d = new Uint8Array(a.length / 4);
        for (let j = 0; j < a.length; j += 4)
          d[j / 4] = a[j + 3] < 110 ? 0 : a[j] < 154 ? 2 : a[j + 1] < 199 ? 3 : 1;
        return d;
      }
      const mine = colors();
      ctx.clearRect(0, 0, 480, 460);
      ctx.translate(cx, cy);
      ctx.fillStyle = foam;
      ctx.fill(new Path2D(shapes[level]));
      accents(ctx);
      const want = colors();
      return [1, 2, 3].map(k => {
        let hit = 0,
          n = 0,
          right = 0,
          m = 0;
        // Let delicate pen lines miss the printed centre by a few pixels.
        const near = (pixels, j) =>
          pixels[j] === k ||
          (k > 1 && [-3, 3, 720, -720, -482, 482, 478, -478].some(d => pixels[j + d] === k));
        for (let j = 0; j < want.length; j++) {
          if (want[j] === k) {
            n++;
            if (near(mine, j)) hit++;
          }
          if (mine[j] === k) {
            m++;
            if (near(want, j)) right++;
          }
        }
        return min(1, (hit + right) / (n + m || 1));
      });
    }
    function marksText() {
      return (U.notes ??= report())
        .map((x, i) => t(['milk', 'coffee', 'syrup'][i]) + ' ' + round(x * 100) + '%')
        .join('  ·  ');
    }
    function review(item) {
      close();
      U = { replay: item, t: 0 };
      request();
      refresh();
    }

    const foam = '#fff4d8',
      bean = '#6e3b27';
    function strokes(ctx) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, 2 * pi);
      ctx.clip();
      for (const [espresso, arr] of S.lines) {
        ctx.fillStyle = espresso === 2 ? caramel : espresso ? bean : foam;
        for (let i = 0; i < arr.length; i++) {
          let [x, y, a] = arr[i];
          ctx.beginPath();
          ctx.arc(x, y, a, 0, 2 * pi);
          ctx.fill();
          if (!i) continue;
          let [p, q, b] = arr[i - 1],
            z = Math.atan2(y - q, x - p),
            u = sin(z),
            v = -cos(z);
          ctx.beginPath();
          ctx.moveTo(x + a * u, y + a * v);
          ctx.lineTo(p + b * u, q + b * v);
          ctx.lineTo(p - b * u, q - b * v);
          ctx.lineTo(x - a * u, y - a * v);
          ctx.fill();
        }
      }
      ctx.restore();
    }
    function score() {
      let temp = document.createElement('canvas');
      temp.width = 120;
      temp.height = 115;
      let ctx = temp.getContext('2d', { willReadFrequently: true });
      ctx.scale(0.25, 0.25);
      strokes(ctx);
      const d = ctx.getImageData(0, 0, 120, 115).data;
      ctx.clearRect(0, 0, W, H);
      ctx.translate(cx, cy);
      ctx.fillStyle = 'white';
      ctx.fill(new Path2D(shapes[level]));
      const target = ctx.getImageData(0, 0, 120, 115).data;
      let hit = 0,
        occupied = 0;
      for (let i = 0; i < d.length; i += 4) {
        let y = d[i] > 195 && d[i + 3] > 128,
          m = target[i + 3] > 128;
        if (y && m) hit++;
        if (y || m) occupied++;
      }
      return hit / occupied;
    }
    // The surface is a stack of discs joined by straight, tapered bands.
    // Sample the topmost band, ignoring guides and the printed reference cup.
    function pigmentAt(lines, x, y) {
      for (let j = lines.length - 1; j >= 0; j--) {
        const [pigment, points] = lines[j];
        let depth = 0;
        points.forEach(([px, py, radius], i) => {
          depth = max(depth, radius - dist(x, y, px, py));
          if (!i) return;
          const [a, b, start] = points[i - 1], dx = px - a, dy = py - b;
          const length = dx * dx + dy * dy;
          if (!length) return;
          const u = ((x - a) * dx + (y - b) * dy) / length;
          if (u > 0 && u < 1) {
            depth = max(depth, start + u * (radius - start) - dist(x, y, a + u * dx, b + u * dy));
          }
        });
        if (depth > 0) return { pigment, width: min(depth, 16) };
      }
      return null;
    }
    function beginPull(x, y) {
      const sample = pigmentAt(S.lines, x, y);
      if (!sample || dist(x, y, 0, 0) > r) return flash('dip');
      const reach = min(28 + 4 * sample.width, sample.pigment ? Infinity : (limit() - S.used) / 0.78);
      if (reach < 1) return flash('short');
      U.pull = { ...sample, reach, used: S.used, route: [[x, y, 0]] };
    }
    function pull(x, y) {
      const a = U.pull;
      const [px, py, length] = a.route.at(-1);
      const step = dist(x, y, px, py);
      if (step < 1 || length >= a.reach) return;
      const next = min(a.reach, length + step);
      const part = (next - length) / step;
      a.route.push([px + (x - px) * part, py + (y - py) * part, next]);
      if (a.route.length === 2) S.lines.push([a.pigment, []]);
      // Keep the tip sharp for short curls too. The stored stroke is also the
      // stroke used by replay, PNG export and the existing silhouette test.
      S.lines.at(-1)[1] = a.route.map(([u, v, d]) => [
        round(u), round(v), max(0.55, round(10 * a.width * (1 - d / next)) / 10),
      ]);
      if (!a.pigment) S.used = min(limit(), a.used + next * 0.78);
    }
    function add(x, y) {
      if (U.pull) return pull(x - cx, y - cy);
      if (!U.hold || (S.used >= limit() && !S.pen)) return;
      let list = S.lines.at(-1)[1],
        p = list.at(-1),
        time = now(),
        duration = clamp(time - U.time, 1, 80);
      x -= cx;
      y -= cy;
      if (dist(x, y, 0, 0) > r + 6) return;
      let step = p ? dist(p[0], p[1], x, y) : 0;
      let size = S.pen
        ? special && p && step < 1
          ? min(13, p[2] + duration * 0.034)
          : S.pen === 2
            ? 10
            : 6
        : !p
          ? 12
          : step < 2
            ? min(51, p[2] + duration * 0.085)
            : max(3, min(47, p[2] * 0.72 + 10 - step * 0.6 + duration * 0.12));
      size = round(size * 10) / 10;
      if (p && step < 1 && size === p[2]) return;
      if (!S.pen) S.used = min(limit(), S.used + (p ? step * 0.78 + max(0, size - p[2]) * 1.45 : 12));
      if (p && step < 1) list.pop();
      list.push([round(x), round(y), size]);
      U.time = time;
    }
    function draw() {
      shadow(cx - 6, 423, 151, 17);
      at(cx, cy, () => {
        circle(-3, 3, 192, '#b28b6522', null);
        circle(0, 0, 188, mix(0, -180, 0, 170, '#fffaec', '#e3c694'), '#9d7458', 2);
        circle(0, 0, 180, null, '#b89e70', 1.7);
        at(
          147,
          -108,
          () => {
            ellipse(0, 0, 40, 56, '#f1e3c8', ink);
            ellipse(-1, 0, 24, 37, '#cbb895', ink, 1.6);
            line('M-15 -46Q19 -56 30 -20', white, 3);
          },
          0.75,
        );
        circle(-3, 5, 171, '#92644363', null);
        circle(0, 0, 169, '#fff9eb', ink, 2.6);
        circle(0, 0, 158, '#a35d3b', ink, 2);
        circle(-1, 2, 151, mix(-89, -108, 58, 120, '#b37440', '#d69b62'), '#e4b274', 5);
        const rand = random(31);
        for (let j = 0; j < 103; j++) {
          let a = rand() * 6.28,
            rad = 139 + rand() * 13;
          dot(rad * cos(a), rad * sin(a), rand() * 2.2 + 0.5, j % 2 ? '#ffdf9880' : '#79341755');
        }
        line('M-153 -46Q-131 -129 -62 -146', '#fff3d4', 3);
      });
      if (U.replay && !paintOnly) {
        const before = S,
          all = U.replay.S.lines;
        const fraction = U.t / 135,
          j = min(all.length, Math.floor(fraction)),
          lines = all.slice(0, j);
        if (j < all.length)
          lines.push([all[j][0], all[j][1].slice(0, 1 + round((fraction - j) * all[j][1].length))]);
        S = { lines };
        strokes(C);
        S = before;
        return;
      }
      strokes(C);
      if (paintOnly) return;
      if (!free) {
        at(cx, cy, () => {
          if (S.guides || special) {
            line(shapes[level], '#61341b9e', 2.3, [4, 6]);
            line(shapes[level], '#fff7ce', 1.3, [4, 6]);
            if (special) accents(C, true);
          }
        });
        at(
          63,
          65,
          () => {
            box(-52, -52, 104, 104, 18, '#fcf4e3', '#ceb28c');
            circle(0, 0, 44, '#ad6f45');
            at(
              0,
              0,
              () => {
                path(shapes[level], foam, null);
                if (special) accents(C);
                else if ([0, 1, 3].includes(level)) {
                  eye(-36, 9, 10);
                  eye(36, 9, 10);
                  line('M-13 29q13 17 26 0', bean, 6);
                }
              },
              0,
              0.313,
            );
          },
          -0.09,
        );
        box(159, 31, 202, 14, 7, '#e7ddca', '#bcab90', 1.5);
        if (S.used < limit()) box(161, 33, 198 * (1 - S.used / limit()), 10, 5, '#8aaa8c', null);
      }
      if (special) {
        const stats = (U.notes ??= report());
        for (let j = 0; j < 3; j++)
          at(125 + 103 * j, 437, () => {
            box(-17, -15, 90, 30, 14, '#fff9e9e6', '#c8ae84', 1.4);
            circle(0, 0, 10, [foam, bean, caramel][j], ink, 1.7);
            label(17, 1, round(stats[j] * 100) + '%', 18, ink, 'left');
          });
      }
      if (U.pull) {
        const [x, y, d] = U.pull.route.at(-1);
        const color = U.pull.pigment === 2 ? caramel : U.pull.pigment ? bean : foam;
        at(cx + x, cy + y, () => {
          circle(0, 0, 7, color, ink, 1.4);
          line('M0 0L39 -59', ink, 5);
          line('M0 0L39 -59', '#d0dfdc', 2.3);
          line('M24 -37L52 -79', ink, 13);
          line('M24 -37L52 -79', '#cf8c5d', 9);
          line('M23 -40L48 -77', '#ffe6b8', 2.1);
          line('M-18 14H18', '#725443', 6);
          if (d < U.pull.reach) line('M-18 14h' + (36 * (1 - d / U.pull.reach)), '#fff5cb', 3);
        }, 0, x > 115 ? -1 : 1, 1);
      }
      if (U.hold) {
        const p = S.lines.at(-1)?.[1]?.at(-1);
        if (p) {
          circle(cx + p[0], cy + p[1], p[2] + 2, null, '#e6c8a9', 1.5);
          if (!S.pen)
            at(
              cx + p[0],
              cy + p[1],
              () => {
                line('M2 -2Q13 -13 16 -31', '#ffebcd', 6);
                path('M10 -27Q9 -43 30 -77Q64 -110 95 -67Q91 -22 49 -26L26 -31Z', '#b5c3bc', ink, 1.8);
                path('M13 -28Q27 -40 47 -41Q79 -35 92 -69Q75 -35 50 -28Z', '#e6ead9', null);
                line('M20 -40Q28 -68 48 -74', white, 3);
              },
              0,
              0.75,
            );
        }
      }
    }
    function daily() {
      const day = new Date().toDateString();
      if (book.day !== day) {
        book.day = day;
        book.picks = [];
      }
      return book.picks;
    }
    return {
      init: () => ({ pen: false, lines: [], used: 0, guides: level < 7 }),
      shelf() {
        const picks = daily();
        if (!picks.length) return;
        const list = element('div', '', 'gallery');
        for (const item of picks) {
          const b = button('', () => {
            panel(t('four'), album);
            sheet.append(
              pict(imageOf('show', item)),
              button(t('download'), () => download(item), 'prime'),
              button(t('album'), album),
            );
          });
          b.append(pict(imageOf('thumb', item)));
          list.append(b);
        }
        sheet.append(element('p', '★ ' + t('four')), list);
      },
      tag(item, j) {
        const picks = daily(),
          at = picks.findIndex(v => JSON.stringify(v) === JSON.stringify(item));
        const b = button(
          (at >= 0 ? '★ ' : '☆ ') + t('four') + ' ' + picks.length + ' / 4',
          () => {
            blocked = !session.choose(item, at < 0, new Date().toDateString());
            inspect(j, item);
          },
          at >= 0 ? 'on' : '',
        );
        return [
          b,
          ...(blocked || F ? [element('small', t('local'))] : []),
          button(t('playback'), () => review(item)),
        ];
      },
      draw,
      step(dt) {
        if (U.replay) {
          U.t += dt;
          return U.t < U.replay.S.lines.length * 135 + 400;
        }
        if (!U.hold || (S.pen && !special) || (!S.pen && S.used >= limit())) return false;
        const p = S.lines.at(-1)[1].at(-1);
        if (!p || p[2] >= (S.pen ? 13 : 51)) return false;
        add(cx + p[0], cy + p[1]);
        return true;
      },
      busy: () => !!(U.replay),
      cursor: () => ({ point: [cx, cy] }),
      key(k) {
        const i = Number(k) - 1;
        if (i < 0 || i > 3 || !Number.isInteger(i)) return false;
        useTool(i);
        return true;
      },
      down(x, y) {
        if (U.replay) return;
        if (dist(x, y, cx, cy) > r + 4) return;
        if (S.needle) return beginPull(x - cx, y - cy);
        if (!S.pen && S.used >= limit()) return flash('short');
        remember();
        S.lines.push([S.pen, []]);
        U.hold = true;
        U.time = now();
        add(x, y);
      },
      move: add,
      up(x, y) {
        if (U.hold || U.pull) {
          add(x, y);
          U.hold = false;
          U.pull = null;
          U.grade = score();
          if (special) U.notes = report();
        }
      },
      feedback: () => (special ? marksText() : ''),
      tip: () =>
        S.needle && !U.replay ? t('pointTip') : t(
          U.replay
            ? 'playback'
            : special
              ? 'trace'
              : S.pen
                ? 'details'
                : S.used >= limit()
                  ? 'short'
                  : free
                    ? 'freeTip'
                    : 'tip',
        ),
      status: () =>
        U.replay
          ? ''
          : free
            ? String(S.lines.length)
            : special
              ? round(((U.notes ??= report()).reduce((a, b) => a + b) * 100) / 3) + '%'
              : round((U.grade ??= score()) * 100) + '%',
      button: () => (U.replay ? 'exit' : 'done'),
      tools: () =>
        U.replay
          ? []
          : [
              [
                'milk',
                () => {
                  lastFlash = '';
                  delete S.needle;
                  S.pen = false;
                  commit();
                },
                !S.needle && !S.pen,
              ],
              [
                'coffee',
                () => {
                  lastFlash = '';
                  delete S.needle;
                  S.pen = true;
                  commit();
                },
                !S.needle && S.pen === true,
              ],
              ...(special || free
                ? [
                    [
                      'syrup',
                      () => {
                        lastFlash = '';
                        delete S.needle;
                        S.pen = 2;
                        commit();
                      },
                      !S.needle && S.pen === 2,
                    ],
                  ]
                : [
                    [
                      'guideBtn',
                      () => {
                        S.guides = !S.guides;
                        commit();
                      },
                      S.guides,
                    ],
                  ]),
              [
                'needle',
                () => {
                  lastFlash = '';
                  S.needle = true;
                  commit();
                },
                S.needle,
              ],
            ],
      go() {
        if (U.replay) {
          U = {};
          return;
        }
        if (!S.lines.length) return flash(special ? 'trace' : 'tip');
        if (special) {
          const grades = (U.notes = report()),
            threshold = min(...grades),
            avg = grades.reduce((a, b) => a + b) / 3;
          const grade =
            threshold < 0.24 || avg < 0.47
              ? 0
              : threshold >= 0.63 && avg >= 0.78
                ? 3
                : avg >= 0.65 && threshold >= 0.4
                  ? 2
                  : 1;
          return finished(grade, grade < 3 ? 'refine' : '');
        }
        let p = score(),
          s = p >= 0.78 ? 3 : p >= 0.61 ? 2 : p >= 0.4 ? 1 : 0;
        finished(s, free || s === 3 ? '' : 'score');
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
