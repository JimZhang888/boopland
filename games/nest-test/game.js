/* Boopland · paper workshop */
(() => {
  'use strict';
  const slug = 'nest-test',
    serial = 436,
    count = 18,
    story = serial === 435;
  const extraCount = 18;
  const text = {
    flexGuide: ["主线按住枝条空处上下拖，可弯枝移动交点。轻点仍会取下。按 B 选枝，再按上下键调弧。","Drag a twig vertically away from knots to shift its crossings. A tap still removes it. Press B to select a twig, then use ↑ or ↓.","主線では結び目以外の枝を上下にドラッグして交点を移動。タップで外す。Bで枝を選び↑↓で調整。","기본 모드에서 매듭을 피해 가지를 위아래로 끌어 교차점을 옮겨요. 탭하면 제거돼요. B로 선택하고 ↑↓로 조절해요.","Hors des nœuds, fais glisser une branche verticalement pour déplacer les croisements. Touche pour retirer. Sélectionne avec B et règle avec ↑↓.","Ziehe einen Zweig abseits der Knoten hoch oder runter, um Kreuzungen zu verschieben. Tippen entfernt ihn. Mit B wählen, mit ↑↓ biegen.","Arrastra una rama arriba o abajo lejos de los nudos para mover los cruces. Toca para quitarla. Elige con B y ajusta con ↑↓.","Arraste o galho para cima ou para baixo longe dos nós para mudar os cruzamentos. Toque para retirar. Escolha com B e ajuste com ↑↓.","Kéo cành lên xuống ở chỗ không có nút để dời giao điểm. Chạm để gỡ. Nhấn B chọn cành rồi dùng ↑↓.","Kesişimi taşımak için dalı düğümden uzakta yukarı aşağı sürükle. Dokunarak kaldır. B ile seç, ↑↓ ile ayarla.","Seret ranting naik turun di luar simpul untuk memindahkan persilangan. Ketuk untuk melepas. Pilih dengan B dan atur dengan ↑↓.","主線按住枝條空處上下拖，可彎枝移動交點。輕點仍會取下。按 B 選枝，再按上下鍵調弧。","Тяните ветку вверх или вниз вдали от узла, чтобы сдвинуть пересечение. Касание убирает её. Выбор по B, изгиб по ↑↓.","Trascina il ramo in verticale lontano dai nodi per spostare gli incroci. Tocca per rimuoverlo. Scegli con B e regola con ↑↓."],
    pairGuide: ["调弧时点滑块左边的树枝图或按 L 联动。拖另一条滑块，两枝弧度一增一减，总值不变。再点解除。","Tap the twig left of a slider or press L to link it. Move a different slider to trade bend between the two while keeping their sum. Tap again to unlink.","調整で左の枝の絵をタップ、またはLで連動。他のスライダーを動かすと合計を保って曲がりを移す。再タップで解除。","조절 중 왼쪽 가지 그림을 누르거나 L로 연결해요. 다른 막대를 움직이면 두 가지의 굽힘 합이 유지돼요. 다시 누르면 해제돼요.","Touche la branche à gauche du curseur ou appuie sur L pour la lier. Déplace un autre curseur pour répartir la courbure sans changer le total. Retouche pour délier.","Tippe links auf den Zweig oder drücke L zum Koppeln. Ein anderer Regler verteilt die Biegung auf beide Zweige, die Summe bleibt gleich. Erneutes Tippen löst die Kopplung.","Toca la rama a la izquierda del control o pulsa L para vincular. Mueve otro control para repartir la curvatura sin cambiar la suma. Toca de nuevo para soltar.","Toque no galho à esquerda do controle ou use L para vincular. Mova outro controle para redistribuir a curvatura sem mudar a soma. Toque de novo para soltar.","Chạm cành bên trái thanh trượt hoặc nhấn L để liên kết. Kéo thanh khác để chuyển độ cong giữa hai cành mà không đổi tổng. Chạm lại để tách.","Bağlamak için soldaki dala dokun veya L tuşuna bas. Başka bir sürgüyü kaydırarak toplamı değiştirmeden eğimi iki dala dağıt. Tekrar dokunarak ayır.","Ketuk ranting di kiri penggeser atau tekan L untuk menautkan. Geser yang lain untuk membagi lengkungan tanpa mengubah jumlahnya. Ketuk lagi untuk memutus.","調弧時點滑塊左邊的樹枝圖或按 L 聯動。拖另一條滑塊，兩枝弧度一增一減，總值不變。再點解除。","Нажмите ветку слева от ползунка или клавишу L. Двигайте другой ползунок, чтобы перераспределить изгиб без изменения суммы. Нажмите снова для отмены.","Tocca il ramo a sinistra del cursore o premi L per collegarlo. Muovi un altro cursore per redistribuire la curvatura a somma costante. Tocca di nuovo per scollegare."],
    pairTip: ["拖另一枝，一紧一松。再点枝图可解除。","Slide a second twig to trade bend. Tap the twig to unlink.","別の枝を動かして曲がりを移す。枝をタップして解除。","다른 가지를 움직여 굽힘을 나눠요. 가지를 누르면 해제돼요.","Ajuste une autre branche. Retouche la première pour délier.","Verschiebe einen anderen Regler. Zum Lösen den Zweig antippen.","Ajusta otra rama. Toca la primera para soltar.","Ajuste outro galho. Toque no primeiro para soltar.","Chỉnh cành khác để chia độ cong. Chạm lại để tách.","Başka dalı ayarla. Ayırmak için ilk dala dokun.","Atur ranting lain. Ketuk lagi untuk memutus.","拖另一枝，一緊一鬆。再點枝圖可解除。","Сдвиньте другой ползунок. Нажмите ветку для отмены.","Regola un altro ramo. Tocca il primo per scollegare."],
    linkTip: ["拖滑块对准绿带。点左侧枝图可联动。","Aim for green. Tap a twig on the left to link.","緑に合わせる。左の枝をタップで連動。","초록 띠에 맞춰요. 왼쪽 가지를 눌러 연결해요.","Vise la bande verte. Touche une branche à gauche pour la lier.","Ziele auf Grün. Tippe links zum Koppeln auf einen Zweig.","Apunta al verde. Toca una rama a la izquierda para vincular.","Mire no verde. Toque num galho à esquerda para vincular.","Nhắm dải xanh. Chạm cành bên trái để liên kết.","Yeşili hedefle. Bağlamak için soldaki dala dokun.","Bidik hijau. Ketuk ranting kiri untuk menautkan.","拖滑塊對準綠帶。點左側枝圖可聯動。","Цель — зелёная зона. Нажмите ветку слева для связи.","Mira al verde. Tocca un ramo a sinistra per collegarlo."],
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
      '鸟窝要试睡',
      'Nest Sleep Test',
      '鳥の巣おためし便',
      '새 둥지 시험대',
      'Un nid à l’essai',
      'Probeliegen im Nest',
      'Nido a prueba',
      'Teste do ninho',
      "Ngủ thử tổ chim",
      "Yuvayı dene",
      "Coba Sarang Burung",
      "鳥窩要試睡",
      "Проверка гнезда",
      "Prova il nido",
    ],
    desc: [
      '拖枝搭窝，点交叉处系紧，再铺绒草。请小鸟试睡，找到会翘起的那根树枝。',
      'Weave twigs, tie crossings and tuck in grass. Let the birds settle, then find which twig tips up.',
      '枝を渡し、交点を結んで草を敷こう。鳥が試しに寝ると浮いた枝が見えてきます。',
      '나뭇가지를 걸고 교차점을 묶어 풀을 깔아요. 새를 앉혀 들뜨는 가지를 찾아요.',
      'Croisez des branches, nouez les croisements, ajoutez de l’herbe et testez le nid avec les oiseaux.',
      'Kreuze Zweige, binde Knoten und polstere mit Gras. Lass die Vögel testen, welcher Zweig kippt.',
      'Cruza ramitas, ata las uniones y añade hierba. Deja que las aves prueben el nido.',
      'Cruze galhos, amarre as junções e forre com capim. As aves vão testar o ninho.',
      "Kéo cành làm tổ, buộc chỗ giao nhau rồi lót cỏ mềm. Mời chim nhỏ nằm thử để tìm cành bị bật lên.",
      "Dalları sürükleyip kesiştikleri yerden bağla. Yuvayı yumuşak otla döşe. Yavru kuşlar yatınca hangi dalın kalktığına bak.",
      "Seret ranting untuk membuat sarang, ikat di persilangan lalu lapisi rumput lembut. Ajak burung berbaring dan lihat ranting mana yang terangkat.",
      "拖枝搭窩，點交叉處繫緊，再鋪絨草。請小鳥試睡，找到會翹起的那根樹枝。",
      "Перетащите веточки, свяжите их на пересечениях и постелите мягкую траву. Уложите птенцов и посмотрите, какая веточка приподнимется.",
      "Trascina i rametti, legali agli incroci e aggiungi erba morbida. Fai sdraiare gli uccellini e osserva quale rametto si solleva.",
    ],
    keys: [
      "1–6 选两端搭枝，Shift 加数字拆掉第几根枝。左右键选交点，空格打结或解开。7 和 9 铺垫，8 排水，C 换色。T 开关调弧，上下换枝，左右调节。 回车确认，Z 撤销，Y 重做，Esc 取消。",
      "Join two perches with 1–6. Shift plus a number removes a twig in placement order. Left and right select a crossing, Space ties or unties it. 7 and 9 add padding, 8 drains, C changes color. T toggles tension. Up and down choose a twig, left and right adjust it. Enter confirms. Z undoes, Y redoes and Esc cancels.",
      "1〜6で左右をつなぎ、Shiftと数字で置いた順に枝を外す。左右で交点、スペースで結ぶ・ほどく。7と9で敷き草、8で排水、Cで色。Tでたわみ調整を開き、上下で枝を選んで左右で調整。 Enterで決定、Zで戻す、Yでやり直す、Escで中止。",
      "1–6으로 양 끝을 잇고 Shift와 숫자로 놓은 순서대로 가지를 빼요. 좌우 키로 교차점을 고르고 스페이스로 묶거나 풀어요. 7과 9는 깔개, 8은 배수, C는 색이에요. T로 휨 조정을 열고 위아래로 가지를 골라 좌우로 조절해요. Enter로 확인, Z로 실행 취소, Y로 다시 실행, Esc로 취소해요.",
      "1–6 relient les appuis. Maj et un chiffre retirent une branche selon l’ordre de pose. Gauche et droite choisissent un croisement, Espace noue ou dénoue. 7 et 9 garnissent, 8 draine, C colore. T ouvre la tension. Haut et bas choisissent la branche, gauche et droite la règlent. Entrée valide, Z annule, Y rétablit et Échap interrompt le geste.",
      "1–6 verbinden die Enden, Umschalt und Zahl entfernen einen Zweig in Legereihenfolge. Links und rechts wählen die Kreuzung, die Leertaste bindet oder löst. 7 und 9 polstern, 8 entwässert, C färbt. T öffnet die Spannung. Hoch und runter wählen den Zweig, links und rechts stellen ihn ein. Enter bestätigt, Z macht rückgängig, Y stellt wieder her, Esc bricht ab.",
      "Une dos apoyos con 1–6. Mayús y un número retiran la rama según el orden de colocación. Izquierda y derecha eligen el cruce, Espacio ata o suelta. 7 y 9 acolchan, 8 drena, C cambia el color. T abre la tensión. Arriba y abajo eligen rama, izquierda y derecha la ajustan. Intro confirma, Z deshace, Y rehace y Esc cancela.",
      "Una dois apoios com 1–6. Shift e um número retiram o galho pela ordem de colocação. Esquerda e direita escolhem o cruzamento, Espaço amarra ou solta. 7 e 9 acolchoam, 8 drena e C colore. T abre a tensão. Acima e abaixo escolhem o galho, esquerda e direita ajustam. Enter confirma, Z desfaz, Y refaz e Esc cancela.",
      "1–6 nối hai đầu. Shift và phím số tháo cành theo thứ tự đặt. Mũi tên trái phải chọn giao điểm, phím cách buộc hoặc tháo nút. 7 và 9 lót ổ, 8 thoát nước, C đổi màu. T mở bảng chỉnh độ cong. Lên xuống chọn cành, trái phải điều chỉnh. Enter xác nhận, Z hoàn tác, Y làm lại, Esc hủy thao tác.",
      "1–6 ile iki ucu bağla. Shift ve sayı, dalı yerleştirme sırasına göre kaldırır. Sol ve sağ okla kesişimi seç, boşluk tuşuyla bağla veya çöz. 7 ve 9 altlık ekler, 8 suyu akıtır, C rengi değiştirir. T gerilimi açar. Yukarı ve aşağı dal seçer, sol ve sağ ayarlar. Enter onaylar, Z geri alır, Y yineler, Esc iptal eder.",
      "1–6 menghubungkan dua ujung. Shift dan angka melepas ranting sesuai urutan pemasangan. Kiri dan kanan memilih persilangan, Spasi mengikat atau melepas. 7 dan 9 menambah alas, 8 menguras air, C mengubah warna. T membuka tegangan. Atas dan bawah memilih ranting, kiri dan kanan menyetel. Enter untuk konfirmasi, Z untuk urung, Y untuk ulangi, Esc untuk batal.",
      "1–6 選兩端搭枝，Shift 加數字拆掉第幾根枝。左右鍵選交點，空白鍵打結或解開。7 和 9 鋪墊，8 排水，C 換色。T 開關調弧，上下換枝，左右調節。 Enter 確認，Z 復原，Y 重做，Esc 取消。",
      "1–6 соединяют опоры. Shift и номер снимают ветку по порядку укладки. Влево и вправо выбирают пересечение, пробел завязывает или развязывает узел. 7 и 9 добавляют подстилку, 8 отводит воду, C меняет цвет. T открывает натяжение. Вверх и вниз выбирают ветку, влево и вправо регулируют её. Enter подтверждает, Z отменяет, Y возвращает, Esc прерывает действие.",
      "Collega due appoggi con 1–6. Maiusc e un numero rimuovono il ramo in ordine di posa. Sinistra e destra scelgono l’incrocio, la barra spaziatrice lega o scioglie. 7 e 9 aggiungono imbottitura, 8 drena, C cambia colore. T apre la tensione. Su e giù scelgono il ramo, sinistra e destra lo regolano. Invio conferma, Z annulla, Y ripristina ed Esc interrompe.",
    ],
    guide: [
      '从左边圆钉拖到右边，交叉搭满所需树枝。点交点绑草，直到每根枝条都连成一体。再点可拆。点枝条空处可取下。',
      'Drag between opposite pegs to cross the required twigs. Tap intersections to tie all twigs into one web. Tap again to untie. Tap a bare twig to remove it.',
      '左右のピンに枝を渡します。交点をタップして全ての枝を一つにつなごう。もう一度でほどき、枝をタップで外します。',
      '양쪽 못을 이어 가지를 교차해요. 교차점을 눌러 모든 가지를 하나로 엮어요. 다시 눌러 풀거나 가지를 눌러 빼요.',
      'Reliez les plots opposés. Touchez les croisements pour nouer toutes les branches ensemble. Retouchez pour dénouer ou touchez une branche pour la retirer.',
      'Ziehe Zweige zwischen gegenüberliegenden Stiften. Tippe auf Kreuzungen und verbinde alle Zweige. Erneutes Tippen löst den Knoten. Tippe auf einen Zweig zum Entfernen.',
      'Une clavijas opuestas. Toca los cruces para unir todas las ramas. Vuelve a tocar para desatar o toca una rama para quitarla.',
      'Ligue os pinos opostos. Toque nos cruzamentos para unir todos os galhos. Toque novamente para soltar ou num galho para remover.',
      "Kéo từ chốt tròn bên trái sang bên phải. Xếp chéo đủ số cành. Chạm vào giao điểm để buộc cỏ cho đến khi các cành nối thành một khối. Chạm lại để tháo nút. Chạm đoạn cành trống để gỡ cành.",
      "Soldaki yuvarlak çividen sağdakine sürükle. Gerekli sayıda dalı çapraz yerleştir. Hepsi birleşene kadar kesişimlere dokunup otla bağla. Düğümü çözmek için tekrar dokun. Dalı kaldırmak için boş bir noktasına dokun.",
      "Seret dari pasak kiri ke pasak kanan. Silangkan ranting sebanyak yang diminta. Ketuk persilangan untuk mengikatnya dengan rumput sampai semua tersambung. Ketuk lagi untuk melepas simpul. Ketuk bagian kosong ranting untuk mencabutnya.",
      "從左邊圓釘拖到右邊，交叉搭滿所需樹枝。點交點綁草，直到每根枝條都連成一體。再點可拆。點枝條空處可取下。",
      "Проведите от левого колышка к правому. Уложите нужное число веточек крест-накрест. Касайтесь пересечений, чтобы связать все ветки травой. Повторное касание развяжет узел. Коснитесь свободного участка ветки, чтобы убрать её.",
      "Trascina da un piolo a sinistra a uno a destra. Incrocia il numero di rametti richiesto. Tocca gli incroci per legarli con l’erba finché saranno tutti uniti. Tocca di nuovo per sciogliere un nodo. Tocca un tratto libero per togliere il rametto.",
    ],
    extra: [
      '一根草能绑一个结，或铺一侧绒垫。点下方羽毛铺垫。下雨时点中间水滴留排水缝。后期尽量在左右两侧都打结。',
      'One grass strand buys a knot or a pad. Tap the feathers to line the nest. In rain, tap the middle drop for drainage. Later, tie knots on both sides.',
      '草1本で結び目か敷物1つ。下の羽で敷き、雨は中央のしずくで水抜き。後半は左右に結び目を作ろう。',
      '풀 한 줄기로 매듭 하나나 깔개 하나를 만들어요. 아래 깃털을 누르세요. 비가 오면 가운데 물방울로 배수해요. 양쪽에 매듭을 지어요.',
      'Un brin sert de nœud ou de coussin. Touchez les plumes en bas. Sous la pluie, touchez la goutte pour drainer. Nouez des deux côtés.',
      'Ein Halm für Knoten oder Polster. Tippe unten auf Federn. Bei Regen öffnet der Tropfen den Abfluss. Binde später auf beiden Seiten.',
      'Usa una brizna por nudo o almohadilla. Toca las plumas. Con lluvia, toca la gota central para drenar. Ata a ambos lados.',
      'Use uma folha por nó ou almofada. Toque nas penas. Na chuva, toque na gota para drenar. Amarre dos dois lados.',
      "Mỗi cọng cỏ dùng để buộc một nút hoặc lót một bên tổ. Chạm lông vũ bên dưới để lót. Khi mưa, chạm giọt nước ở giữa để chừa khe thoát nước. Ở màn sau, buộc cả hai bên để giữ thăng bằng.",
      "Bir otla bir düğüm atabilir ya da yuvanın bir yanını döşeyebilirsin. Döşemek için alttaki tüylere dokun. Yağmurda ortadaki damlaya dokunarak suya yol aç. İleride denge için iki yana da düğüm at.",
      "Satu helai rumput bisa untuk satu simpul atau satu sisi alas. Ketuk bulu di bawah untuk memberi alas. Saat hujan, ketuk tetesan di tengah untuk membuka celah air. Di level lanjut, ikat kedua sisi agar seimbang.",
      "一根草能綁一個結，或鋪一側絨墊。點下方羽毛鋪墊。下雨時點中間水滴留排水縫。後期儘量在左右兩側都打結。",
      "Одной травинки хватит на узел или подстилку с одной стороны. Нажмите на перо внизу, чтобы постелить траву. Во время дождя коснитесь капли в центре, чтобы оставить сток. На поздних уровнях завязывайте узлы с обеих сторон.",
      "Un filo d’erba basta per un nodo o per imbottire un lato. Tocca le piume in basso per aggiungere il fondo. Quando piove, tocca la goccia al centro per far defluire l’acqua. Nei livelli avanzati fai nodi su entrambi i lati.",
    ],
    start: [
      '从一侧圆钉拖到对面，交叉搭树枝。',
      'Drag peg to opposite peg. Make twigs cross.',
      '反対側のピンへドラッグし、枝を交差させよう。',
      '반대쪽 못으로 끌어 가지를 교차해요.',
      'Reliez les plots en croisant les branches.',
      'Ziehe über Kreuz zum gegenüberliegenden Stift.',
      'Une las clavijas opuestas en cruz.',
      'Ligue pinos opostos cruzando os galhos.',
      "Kéo từ chốt tròn sang phía đối diện để xếp cành chéo nhau.",
      "Yuvarlak çividen karşı tarafa sürükleyerek dalları çapraz yerleştir.",
      "Seret dari pasak ke sisi seberang untuk menyilangkan ranting.",
      "從一側圓釘拖到對面，交叉搭樹枝。",
      "Тяните от колышка к противоположной стороне, перекрещивая ветки.",
      "Trascina da un piolo al lato opposto e incrocia i rametti.",
    ],
    tie: [
      '点交点绑紧。把所有枝条连成一张网。',
      'Tap crossings to bind all the twigs together.',
      '交点をタップし、全部の枝をつなごう。',
      '교차점을 눌러 모든 가지를 하나로 연결해요.',
      'Touchez les croisements pour tout nouer.',
      'Tippe Kreuzungen an, bis alles verbunden ist.',
      'Toca los cruces para unir todas las ramas.',
      'Toque nos cruzamentos para unir todos os galhos.',
      "Chạm các giao điểm để buộc mọi cành thành một mạng.",
      "Kesişimlere dokunarak bütün dalları birbirine bağla.",
      "Ketuk persilangan dan ikat semua ranting menjadi satu.",
      "點交點綁緊。把所有枝條連成一張網。",
      "Коснитесь пересечений и свяжите все ветки в одну сеть.",
      "Tocca gli incroci per legare tutti i rametti in un’unica rete.",
    ],
    pad: [
      '点下方羽毛，给小鸟垫一层软草。',
      'Tap a feather below for soft bedding.',
      '下の羽をタップして草を敷こう。',
      '아래 깃털을 눌러 풀을 깔아요.',
      'Touchez les plumes pour ajouter de l’herbe.',
      'Tippe auf die Federn für weiches Gras.',
      'Toca las plumas para añadir hierba.',
      'Toque nas penas para forrar.',
      "Chạm vào lông vũ bên dưới để lót cỏ mềm.",
      "Yumuşak ot sermek için alttaki tüylere dokun.",
      "Ketuk bulu di bawah untuk menambahkan alas rumput.",
      "點下方羽毛，給小鳥墊一層軟草。",
      "Нажмите на перо внизу, чтобы постелить мягкую траву.",
      "Tocca le piume in basso per aggiungere erba morbida.",
    ],
    drain: [
      '窝底积水了，点水滴留条排水缝。',
      'Water is pooling! Tap the drop to drain.',
      '水がたまるよ。しずくで水を抜こう。',
      '물이 고여요. 물방울을 눌러 빼요.',
      'L’eau s’accumule ! Touchez la goutte.',
      'Wasser staut sich! Tippe auf den Tropfen.',
      '¡Hay agua! Toca la gota para drenar.',
      'Há água acumulada! Toque na gota.',
      "Nước đọng dưới tổ. Chạm giọt nước để mở khe thoát.",
      "Yuvada su birikti. Damlaya dokunup suya yol aç.",
      "Air menggenang. Ketuk tetesan untuk membuka celah air.",
      "窩底積水了，點水滴留條排水縫。",
      "Внизу скопилась вода. Коснитесь капли, чтобы сделать сток.",
      "Nel nido c’è acqua. Tocca la goccia per aprire uno scolo.",
    ],
    tied: [
      '这两根已经连在一起，留些草铺垫吧。',
      'Already joined. Save grass for padding.',
      'この枝はつながっています。草を敷く分を残そう。',
      '이미 연결됐어요. 깔개용 풀을 남겨요.',
      'Déjà liées. Gardez de l’herbe pour le nid.',
      'Schon verbunden. Spare Gras für Polster.',
      'Ya están unidas. Guarda hierba para el nido.',
      'Já estão ligados. Guarde capim para forrar.',
      "Hai cành này đã nối rồi. Để dành cỏ lót tổ nhé.",
      "Dallar zaten bağlı. Biraz ot da döşemeye kalsın.",
      "Ranting ini sudah terhubung. Sisakan rumput untuk alas.",
      "這兩根已經連在一起，留些草鋪墊吧。",
      "Ветки уже соединены. Оставьте траву для подстилки.",
      "I rametti sono già collegati. Tieni un po’ d’erba per il fondo.",
    ],
    try: ['试睡', 'Test', '試し寝', '시험', 'Essai', 'Test', 'Probar', 'Testar', "Nằm thử", "Yatır", "Coba tidur", "試睡", "Уложить", "Prova il nido"],
    ready: [
      '请小鸟试睡，看看枝条撑不撑得住。',
      'Invite the birds to try their bed.',
      '小鳥に試してもらおう。',
      '새에게 둥지를 시험하게 해요.',
      'Invitez les oiseaux à essayer le nid.',
      'Lass die Vögel das Nest testen.',
      'Invita a las aves a probar el nido.',
      'Convide as aves para testar o ninho.',
      "Mời chim nằm thử xem cành có đỡ nổi không.",
      "Kuşları yatır ve dalların ağırlığı taşıyıp taşımadığına bak.",
      "Biarkan burung berbaring untuk menguji kekuatan ranting.",
      "請小鳥試睡，看看枝條撐不撐得住。",
      "Уложите птенцов и проверьте, выдержат ли ветки.",
      "Fai sdraiare gli uccellini e verifica se i rametti reggono.",
    ],
    limit: [
      '草用完了。再点一个结或软垫把草收回。',
      'No grass left. Tap a knot or pad to reclaim it.',
      '草が足りません。結び目か敷物をタップして回収。',
      '풀이 없어요. 매듭이나 깔개를 눌러 회수해요.',
      'Plus d’herbe. Défaites un nœud ou un coussin.',
      'Kein Gras übrig. Tippe auf Knoten oder Polster zum Lösen.',
      'Sin hierba. Toca un nudo o almohadilla para recuperarla.',
      'Sem capim. Toque num nó ou almofada para recuperá-lo.',
      "Hết cỏ. Chạm lại nút buộc hoặc đệm để lấy cỏ về.",
      "Ot bitti. Geri almak için düğüme ya da mindere tekrar dokun.",
      "Rumput habis. Ketuk lagi simpul atau alas untuk mengambilnya kembali.",
      "草用完了。再點一個結或軟墊把草收回。",
      "Трава кончилась. Коснитесь узла или подстилки, чтобы вернуть травинку.",
      "Erba finita. Tocca di nuovo un nodo o il fondo per recuperarla.",
    ],
    remove: [
      '点枝条中间取下，或从另一个钉子交叉搭起。',
      'Tap a twig to remove it. Cross from another peg.',
      '枝をタップして外し、別のピンから交差させよう。',
      '가지를 눌러 빼고 다른 못에서 교차하세요.',
      'Retirez une branche et croisez depuis un autre plot.',
      'Tippe einen Zweig weg und kreuze vom anderen Stift.',
      'Toca una rama para quitarla. Cruza desde otra clavija.',
      'Toque num galho para remover. Cruze de outro pino.',
      "Chạm giữa cành để gỡ hoặc kéo từ chốt khác để xếp chéo.",
      "Dalı ortasına dokunarak çıkar veya başka bir çividen çapraz dal yerleştir.",
      "Ketuk tengah ranting untuk melepas atau mulai silang dari pasak lain.",
      "點枝條中間取下，或從另一個釘子交叉搭起。",
      "Коснитесь середины ветки, чтобы убрать её, или тяните от другого колышка.",
      "Tocca il centro del rametto per toglierlo o incrociane uno da un altro piolo.",
    ],
    balance: [
      '左右都打结，重心会更稳。',
      'Add knots on both sides for balance.',
      '両側で結ぶと安定します。',
      '양쪽을 묶으면 안정돼요.',
      'Nouez des deux côtés pour équilibrer.',
      'Binde für mehr Halt auf beiden Seiten.',
      'Haz nudos a ambos lados para equilibrar.',
      'Faça nós nos dois lados para equilibrar.',
      "Buộc cả hai bên để tổ cân bằng hơn.",
      "İki yana da düğüm atarsan yuva daha dengeli olur.",
      "Ikat kedua sisi agar sarang lebih seimbang.",
      "左右都打結，重心會更穩。",
      "Завяжите узлы с обеих сторон для равновесия.",
      "Fai nodi su entrambi i lati per bilanciare il nido.",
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
    branch: ['试承重', 'Loads', '荷重', '하중', 'Charge', 'Last', 'Carga', 'Carga', "Thử tải", "Yük testi", "Uji beban", "試承重", "Нагрузка", "Prova di carico"],
    rules: [
      '先把预留的树枝绑紧、铺软草，再点调弧。拖每一根枝条的滑块，观察小鸟脚下的落点。鸟越重压得越低，附近的结会分摊重量。让所有落点进入绿带再试睡。',
      'Tie the twigs and add bedding. Open Tension. Move a slider for each twig. Heavier birds sink lower and nearby knots share the load. Bring every landing mark inside its green band.',
      '枝を結んで草を敷き、調整へ。枝のつまみを動かし、重い鳥ほど沈む足元の印を緑の帯に入れよう。近くの結び目が重さを分けます。',
      '가지를 묶고 풀을 깐 뒤 조절을 눌러요. 막대를 움직여 발밑 표시를 초록 띠에 넣어요. 무거울수록 내려가고 가까운 매듭이 힘을 나눠요.',
      'Nouez, garnissez puis ouvrez Tension. Réglez chaque branche pour placer les pieds dans le vert. Les oiseaux lourds s’enfoncent, les nœuds partagent le poids.',
      'Binde und polstere das Nest. Unter Spannung stellst du die Zweige ein. Schwere Vögel sinken tiefer, nahe Knoten teilen die Last. Bringe alle Marken ins Grüne.',
      'Ata y añade hierba. En Tensión mueve cada rama para llevar las marcas al verde. Las aves pesadas bajan más y los nudos comparten la carga.',
      'Amarre e forre. Em Tensão, mova os galhos para colocar as marcas no verde. Aves pesadas afundam mais e os nós dividem o peso.',
      "Buộc các cành có sẵn, lót cỏ rồi nhấn Chỉnh độ cong. Kéo thanh trượt của từng cành và nhìn vạch dưới chân chim. Chim càng nặng càng lún sâu, các nút gần đó giúp chia tải. Đưa mọi vạch vào dải xanh rồi cho chim nằm thử.",
      "Hazır dalları bağla, ot ser ve Eğimi ayarla’ya dokun. Her dalın sürgüsünü oynatıp kuşların altındaki işaretleri izle. Ağır kuşlar daha çok çöker, yakın düğümler yükü paylaşır. Tüm işaretler yeşil alana gelince kuşları yatır.",
      "Ikat ranting yang tersedia, pasang alas, lalu ketuk Atur lengkung. Geser pengatur tiap ranting dan amati penanda di bawah burung. Burung berat menekan lebih dalam. Simpul terdekat membagi beban. Masukkan semua penanda ke pita hijau lalu coba tidur.",
      "先把預留的樹枝綁緊、鋪軟草，再點調弧。拖每一根枝條的滑塊，觀察小鳥腳下的落點。鳥越重壓得越低，附近的結會分攤重量。讓所有落點進入綠帶再試睡。",
      "Свяжите готовые ветки, постелите траву и нажмите «Изгиб». Передвигайте ползунки веток и следите за отметками под птенцами. Тяжёлые птенцы сильнее прогибают ветки, а ближние узлы делят нагрузку. Когда все отметки окажутся в зелёной полосе, уложите птенцов.",
      "Lega i rametti già posati, aggiungi l’erba e premi Curvatura. Sposta i cursori dei rami e guarda i segni sotto gli uccellini. I più pesanti scendono di più e i nodi vicini distribuiscono il carico. Porta tutti i segni nella fascia verde e prova il nido.",
    ],
    tension: ['调弧', 'Tension', '調整', '조절', 'Tension', 'Spannung', 'Tensión', 'Tensão', "Chỉnh độ cong", "Eğimi ayarla", "Atur lengkung", "調弧", "Изгиб", "Curvatura"],
    tune: [
      '左右拖枝条滑块，让每只鸟的落点都进入绿带。',
      'Slide each twig until every foot mark is in green.',
      '枝を調整し、足元の印を緑に入れよう。',
      '가지를 밀어 발밑 표시를 초록 띠에 넣어요.',
      'Réglez les branches pour viser les bandes vertes.',
      'Schiebe die Zweige auf die grünen Bereiche.',
      'Mueve las ramas hasta llevar las marcas al verde.',
      'Mova os galhos até pôr todas as marcas no verde.',
      "Kéo các thanh trượt để mọi vạch nằm trong dải xanh.",
      "Sürgüleri oynatıp tüm işaretleri yeşil şeride getir.",
      "Geser pengatur agar semua penanda berada di pita hijau.",
      "左右拖枝條滑塊，讓每隻鳥的落點都進入綠帶。",
      "Переместите ползунки так, чтобы все отметки попали в зелёную полосу.",
      "Sposta i cursori per portare ogni segno nella fascia verde.",
    ],
    seat: [
      '小鸟坐得不稳。点调弧，修正红色落点。',
      'Unsteady. Open Tension to fix the red marks.',
      '不安定です。調整で赤い印を直そう。',
      '불안해요. 조절에서 빨간 표시를 맞추세요.',
      'Instable. Corrigez les marques rouges dans Tension.',
      'Wackelig. Korrigiere unter Spannung die roten Marken.',
      'Inestable. Corrige las marcas rojas en Tensión.',
      'Instável. Corrija as marcas vermelhas em Tensão.',
      "Chim chưa ngồi vững. Nhấn Chỉnh độ cong để sửa các vạch đỏ.",
      "Kuşlar dengede değil. Eğimi ayarla’ya dokunup kırmızı işaretleri düzelt.",
      "Burung belum stabil. Ketuk Atur lengkung untuk memperbaiki penanda merah.",
      "小鳥坐得不穩。點調弧，修正紅色落點。",
      "Птенцам неудобно. Нажмите «Изгиб» и поправьте красные отметки.",
      "Gli uccellini non sono stabili. Premi Curvatura e correggi i segni rossi.",
    ],
    even: [
      '越靠近绿带中线，落脚越稳。',
      'Closer to the center is steadier.',
      '緑の中央に近いほど安定。',
      '녹색 중앙일수록 안정돼요.',
      'Le centre de la bande est plus stable.',
      'Die Mitte des Bands ist stabiler.',
      'El centro de la banda es más estable.',
      'O centro da faixa é mais estável.',
      "Càng gần giữa dải xanh, chim càng vững.",
      "Yeşil şeridin ortasına yaklaştıkça denge artar.",
      "Makin dekat ke tengah pita hijau, makin stabil pijakannya.",
      "越靠近綠帶中線，落腳越穩。",
      "Чем ближе к середине зелёной полосы, тем устойчивее.",
      "Più il segno è vicino al centro della fascia verde, più stabile è l’appoggio.",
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
    canvas.setAttribute('aria-description', t('keys') + ' ' + t(special ? 'pairGuide' : 'flexGuide'));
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
    body.append(element('p', t('flexGuide')));
    body.append(element('h2', t('branch')), element('p', t('rules')), element('p', t('pairGuide')), element('p', t('keys'), 'keys'));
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
    const perch = i => 178 + 69 * i;
    const settings = () => {
      const sticks = free ? 2 : level < 6 ? 2 : level < 12 ? 3 : 4;
      const birds = 1 + (level % 3),
        rain = level % 6 > 2,
        pads = birds === 1 ? 1 : 2;
      return { sticks, birds, rain, pads, grass: free ? 9 : sticks - 1 + pads };
    };
    const knotKey = (a, b) => [a[0] * 3 + a[1], b[0] * 3 + b[1]].sort().join(':');
    function height([a, b, s], f) {
      return perch(a) * (1 - f) + perch(b) * f + 4 * f * (1 - f) * s;
    }
    function structure() {
      const { sticks, birds, rain, pads, grass } = settings();
      let knots = [],
        groups = S.arms.map((_, i) => i);
      S.arms.forEach((u, i) => {
        S.arms.forEach((v, j) => {
          if (j >= i || (u[0] - v[0]) * (u[1] - v[1]) >= 0) return;
          let l = 0,
            h = 1;
          for (let n = 0; n < 13; n++) {
            let f = (l + h) / 2;
            if ((height(u, f) - height(v, f)) * (u[0] - v[0]) > 0) l = f;
            else h = f;
          }
          let key = knotKey(u, v),
            tied = S.ties.includes(key);
          if (tied) {
            let merge = groups[j];
            groups = groups.map(g => (g === merge ? groups[i] : g));
          }
          knots.push({ i, j, key, x: 68 + l * 344, y: height(u, l), tied });
        });
      });
      const soft = S.pad.filter(Boolean).length,
        stock = grass - S.ties.length - soft;
      const linked = new Set(groups).size === 1;
      const balance =
        sticks < 3 || (knots.some(k => k.tied && k.x < 220) && knots.some(k => k.tied && k.x > 260));
      const fail =
        S.arms.length < sticks
          ? 'start'
          : !linked
            ? !knots.length
              ? 'remove'
              : 'tie'
            : soft < pads
              ? 'pad'
              : rain && !S.drain
                ? 'drain'
                : '';
      return { sticks, birds, rain, pads, stock, soft, knots, groups, linked, balance, fail };
    }
    function rainDrop(x, y, z = 1) {
      at(
        x,
        y,
        () => {
          path('M0 -17C3 -8 12 -4 12 5C12 20 -12 20 -12 5Q-11 -2 0 -17', '#8ec1ce', '#577b80', 1.6);
          line('M-6 3Q-8 9 -3 11', white, 2.6);
        },
        0,
        z,
      );
    }
    function bird(x, y, r, w, k, sleep = false, dir = 1) {
      at(
        x,
        y,
        () => {
          for (let i of [-1, 1]) line(`M${i * 11} -11v11h7`, ink, 3.7);
          path('M-22 -15Q-76 -20 -66 -43L-40 -37L-56 -56Q-48 -59 -23 -49Z', k);
          path(
            'M-33 -53Q-36 -88 0 -93Q40 -102 42 -60Q64 -10 14 -6Q-52 1 -33 -53Z',
            mix(0, -80, 24, -6, k, '#fae5b4'),
            ink,
            2.6,
          );
          path('M5 -63Q17 -72 36 -53Q51 -33 28 -15Q-20 3 -27 -25Q1 -23 5 -63Z', white, null);
          at(
            -25,
            -44,
            () => {
              path('M7 -7Q-25 -24 -31 1Q-36 9 -17 13Q5 20 13 1', k, ink, 2.3);
              line('M-29 7Q-8 13 -5 4M-25 0Q-12 5 -8 -2', '#ffe6b6', 2.6);
            },
            w * 0.4,
          );
          eye(15, -68, 6.6, sleep);
          ellipse(7, -52, 9, 4.6, '#ea9e7e', null);
          path('M39 -65L56 -59L40 -50Q35 -58 39 -65', gold, ink, 1.7);
          line('M-3 -93Q-15 -108 -20 -99M-2 -93Q-8 -111 1 -108', ink, 2.7);
        },
        w * 0.07,
        r * dir,
        r,
      );
    }
    function frameBranch(right) {
      at(
        right ? 480 : 0,
        0,
        () => {
          path(
            'M190 418Q67 385 48 277Q36 194 14 151L30 130Q54 164 60 191Q76 205 75 123L94 124Q88 237 86 249Q91 342 226 394Z',
            mix(27, 330, 96, 311, '#b77b50', '#d7ac73'),
            ink,
            2.5,
          );
          line('M60 229Q59 303 120 365M74 218L81 154M80 301Q98 326 124 343', '#986343', 2);
          for (let i = 0; i < 4; i++)
            at(
              81,
              132,
              () => {
                path('M0 0Q6 -33 41 -26Q33 2 0 0', i % 2 ? '#90b281' : '#b6c885', '#688562', 1.8);
                line('M0 -1Q8 -10 31 -20', '#688562', 1.6);
              },
              i * 0.9 - 1.77,
            );
          for (let i = 0; i < 3; i++) {
            circle(68, perch(i), 16, '#f3d59c', ink, 2.3);
            circle(68, perch(i), 10, null, '#c1895e', 1.5);
            dot(68, perch(i), 4, '#a96d43');
          }
        },
        0,
        right ? -1 : 1,
        1,
      );
    }
    function tuft(x, y, r, angle) {
      at(
        x,
        y,
        () => {
          path('M-12 17Q-36 -18 8 -35Q25 -7 2 9L-2 7L-1 13Z', '#fff5d1', '#a48c65', 1.6);
          line('M-16 23L4 -24M-8 8L-14 -2M-4 -1L6 -6M-2 -8L-7 -16', '#bb9f6d', 1.8);
        },
        angle,
        r,
      );
    }
    function bed(x, y, r) {
      at(
        x,
        y,
        () => {
          path('M-60 0Q-44 -32 -15 -18Q3 -44 32 -22Q57 -25 64 0Q33 28 -35 21Z', '#e9ce83', '#a38556', 2);
          for (let i = 0; i < 13; i++)
            at(
              -44 + i * 7,
              4 * sin(i * 12),
              () => line('M-11 -5Q0 11 23 -6', i % 2 ? white : '#af8c49', 3),
              0.53 * sin(i),
            );
          tuft(23, -8, 0.83, 0.7);
          tuft(-24, -6, 0.64, -1.2);
        },
        0,
        r,
      );
    }
    function armShape(a, sag = 0, tilt = 0) {
      const arr = range(23, j => [
        68 + (j * 344) / 22,
        height(a, j / 22) + sag * sin((pi * j) / 22) + (tilt * j) / 22,
      ]);
      line(soften(arr), ink, 12);
      line(soften(arr), '#c58b55', 8.5);
      line(soften(arr), '#f9da91', 2);
      for (const i of [2, 8, 16, 20]) at(...arr[i], () => line('M-1 -4L2 3', '#955a33', 1.8));
    }
    const plans = [
      [
        [0, 2],
        [2, 0],
      ],
      [
        [0, 1],
        [2, 0],
      ],
      [
        [1, 2],
        [2, 0],
      ],
      [
        [0, 2],
        [1, 0],
      ],
      [
        [0, 2],
        [2, 1],
      ],
      [
        [1, 2],
        [2, 1],
      ],
      [
        [0, 2],
        [1, 0],
        [2, 1],
      ],
      [
        [2, 0],
        [0, 1],
        [1, 2],
      ],
      [
        [0, 2],
        [2, 0],
        [2, 1],
      ],
      [
        [2, 0],
        [1, 2],
        [0, 2],
      ],
      [
        [1, 0],
        [2, 0],
        [0, 2],
      ],
      [
        [2, 0],
        [0, 1],
        [0, 2],
      ],
      [
        [0, 2],
        [1, 0],
        [2, 0],
        [0, 1],
      ],
      [
        [2, 0],
        [0, 1],
        [0, 2],
        [1, 2],
      ],
      [
        [2, 1],
        [0, 2],
        [2, 0],
        [1, 0],
      ],
      [
        [1, 2],
        [2, 0],
        [0, 2],
        [2, 1],
      ],
      [
        [0, 2],
        [1, 0],
        [2, 0],
        [0, 1],
      ],
      [
        [2, 0],
        [0, 1],
        [0, 2],
        [1, 2],
      ],
    ];
    const requested = i => 11 + ((level * 13 + i * 17 + 11) % 33);
    function startNest() {
      return {
        arms: special ? plans[level].map(([a, b]) => [a, b, 7]) : level === 0 && !free ? [[0, 2, 20]] : [],
        ties: [],
        pad: [false, false],
        drain: false,
        panel: false,
      };
    }
    // In the trial each rod is a parabolic spring. Intersections spread a
    // concentrated load onto both twigs, reducing the local displacement.
    const pigments = ['#ce8b56', '#719b8b', '#a38cb2', '#d8ad51'];
    function measure(state) {
      const { birds, knots } = state;
      const tolerance = level < 6 ? 6 : level < 12 ? 4.7 : 3.9;
      const seats = range(birds, j => {
        let f = birds === 1 ? 0.32 + 0.36 * (level % 2) : birds === 2 ? 0.27 + 0.46 * j : 0.23 + j * 0.27;
        let mass = 1 + ((j + level * 7) % 3);
        const x = 68 + 344 * f;
        const weights = S.arms.map(([a, b], i) => {
          const span = abs(a - b),
            orientation = (b - a) * 0.14 * (2 * f - 1);
          const location = (i + 0.5) / S.arms.length;
          return ((1 + orientation) * (0.09 + Math.exp(-17 * (f - location) ** 2))) / (1 + span * 0.16);
        });
        const total = weights.reduce((a, b) => a + b);
        function depth(springs, solid) {
          let stress = mass * (state.rain ? 5.6 : 4.6);
          let support = solid
            ? 0.72
            : knots.reduce((k, v) => k + (v.tied ? 0.64 / (1 + abs(x - v.x) / 95) : 0), 0);
          let y = 0;
          for (let i = 0; i < springs.length; i++) y += (weights[i] * springs[i]) / total;
          return y * (0.7 + f * (1 - f) * 1.2) + stress / (1 + support);
        }
        const height = depth(
            S.arms.map(a => a[2]),
            false,
          ),
          goal = depth(
            S.arms.map((_, i) => requested(i)),
            true,
          );
        const delta = height - goal;
        return { x, mass, height, goal, delta, good: abs(delta) <= tolerance };
      });
      return {
        seats,
        tolerance,
        solid: seats.every(s => s.good),
        precise: seats.every(s => abs(s.delta) <= tolerance * 0.59),
      };
    }
    // Link two live sliders by conserving their combined bend. Clamp the
    // pair together so reversing a drag never loses bend at either limit.
    function shareBend(sum, wanted) {
      const value = clamp(round(wanted), max(3, sum - 50), min(50, sum - 3));
      return [value, sum - value];
    }
    function flexBend(initial, fraction, dy) {
      const weight = 4 * fraction * (1 - fraction);
      return clamp(round(initial + dy / max(weight, 0.35)), 3, 41);
    }
    let anchor = -1;
    const sliderY = j => 223 + j * 62;
    function panelDraw() {
      const st = structure(),
        { seats, tolerance } = measure(st);
      if (S.arms.length < 4) {
        // Show how each spring contributes to the cup of the nest.
        const scale = S.arms.length === 2 ? 0.84 : 0.6,
          y = S.arms.length === 2 ? 388 : 419;
        at(
          240,
          y,
          () => {
            for (let j = 0; j < 3; j++)
              for (let i of [-1, 1]) circle(i * 178, (j - 1) * 42, 8, '#e5c58b', ink, 2);
            S.arms.forEach(([a, b, s], j) => {
              const pts = range(21, h => [
                -178 + h * 17.8,
                42 * (a - 1 + ((b - a) * h) / 20) + (((s - 10) * 4 * h) / 20) * (1 - h / 20),
              ]);
              line(soften(pts), ink, 10);
              line(soften(pts), pigments[j], 7);
            });
            for (let seat of seats)
              mark((seat.x - 240) * 1.03, clamp(seat.delta * 2, -28, 28), seat.good, 12);
          },
          0,
          scale,
        );
      }
      for (let [i, v] of seats.entries()) {
        let x = st.birds === 1 ? 240 : st.birds === 2 ? 136 + 208 * i : 93 + 147 * i;
        bird(x, 75, 0.46 + v.mass * 0.068, 0, hues()[i], v.good, i ? -1 : 1);
        for (let q = 0; q < v.mass; q++) dot(x - 7 * (v.mass - 1) + q * 14, 86, 4.3, ink);
        box(x - 52, 99, 104, 94, 12, '#ebe3cc', '#b59972');
        const z = 143 + clamp(v.delta * 2.5, -36, 36);
        box(x - 51, 143 - tolerance * 2.5, 102, tolerance * 5, 4, '#97b68a', green, 1.1);
        line('M' + (x - 43) + ' 143h86', '#fbfad9', 1.5, [6, 6]);
        line('M' + (x - 41) + ' ' + z + 'q41 6 82 0', ink, 4.5);
        mark(x, z, v.good, 11);
      }
      S.arms.forEach(([a, b, s], j) => {
        const y = sliderY(j),
          x = 130 + ((s - 3) / 47) * 273;
        const o = pigments[j];
        at(64, y, () => {
          box(-43, -26, 86, 52, 11, anchor === j ? '#dcecc5' : '#fff7df', anchor === j ? green : '#d1ba91', 1.6);
          if (anchor === j) {
            circle(34, -17, 11, green, white, 1.4);
            label(34, -17, '⇄', 15, white);
          }
          const v = [
            [-36, (a - 1) * 14],
            [0, (a + b - 2) * 7 + (s - 25) * 0.54],
            [36, (b - 1) * 14],
          ];
          line(soften(v), ink, 9);
          line(soften(v), o, 6);
          dot(...v[0], 6, ink);
          dot(...v.at(-1), 6, ink);
        });
        line('M130 ' + y + 'H403', '#80644e', 8);
        line('M130 ' + y + 'H403', '#e1c38f', 4);
        for (let i = 0; i < 6; i++) line('M' + (130 + i * 54.6) + ' ' + (y + 5) + 'v5', ink, 1.5);
        if (anchor === j) circle(x, y, 25, null, green, 3.4);
        circle(x, y, 19, o, ink, 2.2);
        line('M' + (x - 7) + ' ' + y + 'h14M' + x + ' ' + (y - 7) + 'v14', white, 2.5);
        label(445, y, s, 18);
      });
    }
    function pull(x) {
      if (U.slider == null) return;
      const value = clamp(round(3 + ((x - 130) * 47) / 273), 3, 50);
      if (anchor < 0) S.arms[U.slider][2] = value;
      else if (anchor !== U.slider) {
        [S.arms[U.slider][2], S.arms[anchor][2]] = shareBend(U.sum, value);
      }
    }
    function switchPanel() {
      anchor = -1;
      U = {};
      S.panel = !S.panel;
      commit();
    }

    function render(ts) {
      if (S.panel && !U.test && !U.rest && !paintOnly) return panelDraw();
      const st = structure(),
        { rain, birds, knots, groups, linked, fail } = st;
      const weights = special ? measure(st) : null;
      const test = paintOnly || U.test || U.rest;
      const f = paintOnly || U.rest ? 1 : U.test ? clamp(U.t / 890, 0, 1) : 0;
      const fall = f * f,
        kick = sin(f * 3.14),
        wob = U.t ? sin(U.t / 56) : 0;
      shadow(243, 417, 151, 14);
      if (rain)
        for (let i = 0; i < 18; i++) {
          const x = 22 + ((i * 137) % 439),
            y = 13 + (((U.t || 0) * 0.079 + i * 63) % 300);
          line(`M${x} ${y}l-6 12`, '#7bb2bc9c', 3);
        }
      frameBranch(false);
      frameBranch(true);
      for (let i = 0; i < 5; i++) {
        let y = 316 + 5 * i;
        line(`M83 ${y}Q224 ${446 + 8 * i} 398 ${y + 8}`, i % 2 ? '#94724c' : '#c49a60', 5);
      }
      if (rain && test && f > 0.4 && !S.drain) ellipse(240, 330, 105, 24, '#90bfce99', '#648e96', 2);
      if (rain && S.drain) for (let i = 0; i < 3; i++) rainDrop(240 + (i - 1) * 12, 334 + i * 15, 0.55);
      const isSlipping = i => !linked && groups[i] !== groups[0];
      S.arms.forEach((a, i) => {
        armShape(a, fall * (6 + 3 * birds), isSlipping(i) ? fall * (-63 + 6 * wob) : 0);
        if (!test && special) {
          let pos = 0.13 + i * 0.22;
          circle(68 + 344 * pos, height(a, pos), 9, pigments[i], ink, 1.7);
        }
      });
      const focused = U.bend?.index ?? U.flex;
      if (focused != null && !test && S.arms[focused]) {
        const f = U.bend?.fraction ?? 0.23;
        const x = 68 + f * 344, y = height(S.arms[focused], f);
        circle(x, y, 14, white, green, 2.5);
        label(x, y, '↕', 18, green);
      }
      if (U.start !== undefined && U.x !== undefined) {
        const [x, y] = U.start;
        line(`M${x} ${y}Q${(x + U.x) / 2} ${(y + U.y) / 2 + 36} ${U.x} ${U.y}`, '#bf864b', 9);
      }
      if (!paintOnly && level === 0 && S.arms.length === 1 && !test) {
        line('M69 316Q228 289 411 178', green, 3, [6, 8]);
        line('M388 178L408 179L398 194', green, 3);
      }
      const dd = fall * (6 + 3 * birds);
      if (!test) {
        for (let i = 0; i < 2; i++)
          at(i ? 338 : 142, 410, () => {
            circle(0, 0, 30, S.pad[i] ? '#a6c28f' : white, '#a8895e', 2.2);
            tuft(0, 4, 0.86, 0.54);
            if (S.pad[i]) mark(23, -18);
          });
        if (rain) {
          circle(240, 410, 30, white, '#7eaab2', 2.1);
          rainDrop(240, 410, 1.13);
          if (S.drain) mark(264, 391);
        }
      }
      for (let i = 0; i < 2; i++) if (S.pad[i]) bed(i ? 310 : 170, 335 + dd * 0.58, 1.05);
      for (let i = 0; i < birds; i++) {
        const x0 = 240 + (i - (birds - 1) / 2) * 98;
        const spot = weights?.seats[i];
        const x = special
          ? spot.x
          : birds === 1 && st.soft === 1 && test
            ? x0 + (S.pad[0] ? -50 : 50) * fall
            : x0;
        const y =
          112 + fall * (172 + (spot ? spot.height * 0.87 - 22 : 0) + dd + (!linked ? 48 : 0)) - kick * 30;
        bird(
          x,
          y,
          special ? 0.62 + spot.mass * 0.07 : birds === 3 ? 0.77 : i === 0 ? 0.91 : 0.72,
          kick * wob + (fail && test ? 0.38 * wob : 0),
          hues()[i],
          test && f > 0.8 && !fail,
          i === 0 ? 1 : -1,
        );
      }
      for (const v of knots) {
        const y = v.y + dd * sin(((v.x - 68) / 344) * pi);
        if (v.tied)
          at(v.x, y, () => {
            for (let i = -1; i <= 1; i++)
              at(i * 4, 0, () => {
                line('M-6 -10L6 10', ink, 5);
                line('M-6 -10L6 10', '#a6b75a', 3);
              });
            line('M3 4Q18 15 22 -1M7 6Q12 19 16 18', green, 3);
          });
        else if (!test) circle(v.x, v.y, 15, '#fff3ceae', green, 2.7);
      }
      if (test && !paintOnly && f >= 0.9) {
        if (special && linked && !weights.solid) {
          for (const v of weights.seats) if (!v.good) mark(v.x, 296 + v.height * 0.87, false, 15);
        } else if (!linked)
          S.arms.forEach((a, i) => {
            if (isSlipping(i)) mark(414, perch(a[1]) - 62, false, 16);
          });
        else if (fail === 'pad')
          for (let i = 0; i < 2; i++) {
            if (!S.pad[i]) mark(i ? 327 : 151, 351, false, 15);
          }
        else if (!fail) for (let i = 0; i < 3; i++) shine(220 + i * 25, 124 - sin(i * 1.5) * 17, 0.83);
      }
      if (!test && S.arms.length >= st.sticks && !linked && knots.length === 0) mark(241, 149, false);
      if (test && !fail && f > 0.87) {
        tuft(190, 342, 0.71, -1.3);
        tuft(332, 337, 0.8, 0.6);
      }
    }
    let joint = 0, tension = 0;
    function removeArm(i) {
      if (special || !S.arms[i]) return;
      mutate(() => {
        const removed = structure().knots.filter(k => k.i === i || k.j === i).map(k => k.key);
        S.arms.splice(i, 1);
        S.ties = S.ties.filter(k => !removed.includes(k));
        U = {};
      });
    }
    return {
      init: () => startNest(),
      resume() { anchor = -1; },
      draw: render,
      busy: () => !!(U.test),
      key(k, shift) {
        const i = Number(k) - 1;
        const dir = k === 'arrowleft' ? -1 : k === 'arrowright' ? 1 : 0;
        if (k === 'c') useTool(0);
        else if (special && (k === 't' || (S.panel && k === 'escape'))) useTool(1);
        else if (S.panel) {
          tension = min(tension, S.arms.length - 1);
          if (k === 'l') keys.playAt(64, sliderY(tension));
          else if (i >= 0 && i < S.arms.length) tension = i;
          else if (k === 'arrowup') tension = max(0, tension - 1);
          else if (k === 'arrowdown') tension = min(S.arms.length - 1, tension + 1);
          else if (dir) {
            const next = clamp(S.arms[tension][2] + dir * (shift ? 5 : 1), 3, 50);
            keys.playAt(130 + ((next - 3) * 273) / 47, sliderY(tension));
          } else return false;
        } else if (!special && k === 'b' && S.arms.length) {
          U = { flex: ((U.flex ?? -1) + 1) % S.arms.length };
        } else if (!special && U.flex != null && (k === 'arrowup' || k === 'arrowdown')) {
          const arm = S.arms[U.flex];
          mutate(() => { arm[2] = clamp(arm[2] + (k === 'arrowup' ? -1 : 1) * (shift ? 5 : 1), 3, 41); });
        } else if (k === 'escape' && U.flex != null) U = {};
        else if (!special && shift && i >= 0 && i < S.arms.length) removeArm(i);
        else if (!special && i >= 0 && i < 6) {
          if (U.post === i) U = {};
          else if (U.post == null || (U.post < 3) === (i < 3)) U = { post: i };
          else {
            const a = U.post;
            keys.playAt(a < 3 ? 68 : 412, perch(a % 3), i < 3 ? 68 : 412, perch(i % 3));
          }
        } else if (k === 'escape' && U.post != null) U = {};
        else if (i >= 6 && i < 9) keys.playAt(142 + (i - 6) * 98, 405);
        else if (dir || k === ' ' || k === 'home') {
          const { knots } = structure();
          if (!knots.length) return true;
          joint = k === 'home' ? 0 : (joint + dir + knots.length) % knots.length;
          if (k === ' ') keys.playAt(knots[joint].x, knots[joint].y);
        } else return false;
        return true;
      },
      keyArt() {
        if (U.rest) return;
        if (S.panel) {
          tension = min(tension, S.arms.length - 1);
          S.arms.forEach((v, i) => keyMark(13, sliderY(i), i + 1, i === tension));
          return;
        }
        const { knots, rain } = structure();
        if (!special) {
          for (let i = 0; i < 6; i++) keyMark(i < 3 ? 26 : 454, perch(i % 3), i + 1, U.post === i);
        }
        if (knots.length) {
          joint %= knots.length;
          keyRing(knots[joint].x, knots[joint].y, false, 22);
        }
        keyMark(105, 431, 7, S.pad[0]);
        if (rain) keyMark(205, 431, 8, S.drain);
        keyMark(375, 431, 9, S.pad[1]);
      },
      down(x, y) {
        if (U.test) return;
        if (U.rest) {
          U = {};
          return;
        }
        U = {};
        if (S.panel) {
          const i = round((y - 223) / 62);
          if (i >= 0 && i < S.arms.length) {
            if (x <= 107) {
              anchor = anchor === i ? -1 : i;
              return;
            }
            remember();
            tension = U.slider = i;
            if (anchor >= 0) U.sum = S.arms[anchor][2] + S.arms[i][2];
            pull(x);
          }
          return;
        }
        const st = structure(),
          take = () => {
            if (st.stock > 0) return true;
            flash('limit');
            return false;
          };
        if (y > 375) {
          const i = x < 240 ? 0 : 1;
          if (abs(x - 240) < 44 && st.rain) return mutate(() => (S.drain = !S.drain));
          if (abs(x - (i ? 338 : 142)) < 59 && (S.pad[i] || take())) mutate(() => (S.pad[i] = !S.pad[i]));
          return;
        }
        const ix = round((y - 178) / 69),
          left = x < 240;
        if (!special && ix >= 0 && ix < 3 && abs(x - (left ? 68 : 412)) < 40 && abs(y - perch(ix)) < 36) {
          U = { start: [left ? 68 : 412, perch(ix)], left, ix, curve: 0, steps: 0 };
          return;
        }
        const joints = st.knots
          .filter(k => dist(k.x, k.y, x, y) < 28)
          .sort((a, b) => dist(a.x, a.y, x, y) - dist(b.x, b.y, x, y));
        if (joints.length) {
          let k =
            joints.find(v => !v.tied && st.groups[v.i] !== st.groups[v.j]) ||
            joints.find(v => v.tied) ||
            joints[0];
          if (!free && !k.tied && st.groups[k.i] === st.groups[k.j]) return flash('tied');
          if (k.tied || take())
            mutate(() => {
              if (k.tied) S.ties = S.ties.filter(t => t !== k.key);
              else S.ties.push(k.key);
            });
          return;
        }
        const f = (x - 68) / 344;
        if (special || f <= 0 || f >= 1) return;
        let nearest = 16;
        S.arms.forEach((arm, index) => {
          const gap = abs(height(arm, f) - y);
          if (gap < nearest) {
            nearest = gap;
            U.bend = { index, y, fraction: f, initial: arm[2] };
          }
        });
      },
      move(x, y) {
        if (S.panel) return pull(x);
        if (U.bend) {
          const v = U.bend;
          if (v.dragged || abs(y - v.y) >= 7) {
            v.dragged = true;
            S.arms[v.index][2] = flexBend(v.initial, v.fraction, y - v.y);
          }
          return;
        }
        if (!U.start) return;
        U.x = x;
        U.y = y;
        if (abs(x - 240) < 43) {
          U.curve += y;
          U.steps++;
        }
      },
      up(x, y) {
        if (S.panel) {
          pull(x);
          U.slider = null;
          return;
        }
        if (U.bend) {
          const { index, initial, fraction, dragged, y: startY } = U.bend;
          U = {};
          if (dragged || abs(y - startY) >= 7) S.arms[index][2] = flexBend(initial, fraction, y - startY);
          else if (abs(x - (68 + fraction * 344)) < 16) removeArm(index);
          return;
        }
        if (!U.start) return;
        const j = round((y - 178) / 69),
          { ix, left, curve, steps } = U;
        U = {};
        if (j < 0 || j > 2 || abs(x - (left ? 412 : 68)) > 80) return flash('start');
        let a = left ? ix : j,
          b = left ? j : ix;
        if (S.arms.some(v => v[0] === a && v[1] === b) || S.arms.length >= (free ? 7 : settings().sticks))
          return flash('remove');
        mutate(() =>
          S.arms.push([a, b, steps ? round(clamp(curve / steps - (perch(a) + perch(b)) / 2, 3, 41)) : 19]),
        );
      },
      step(dt) {
        if (!U.test) return;
        U.t += dt;
        if (U.t >= 1620) {
          const resting = U = { rest: true };
          const check = structure();
          const weights = special ? measure(check) : null;
          if (special && !check.fail) {
            if (!weights.solid) {
              flash('seat');
              setTimeout(() => {
                if (U === resting) {
                  U = {};
                  S.panel = true;
                  lastFlash = '';
                  commit();
                }
              }, 1150);
            } else {
              U = {};
              finished(weights.precise ? 3 : 2, weights.precise ? '' : 'even');
            }
          } else if (check.fail && !free) {
            flash(check.fail);
            setTimeout(() => {
              if (U === resting) {
                U = {};
                request();
                refresh();
              }
            }, 1600);
          } else {
            U = {};
            finished(check.balance ? 3 : 2, check.balance ? '' : 'balance');
          }
          return false;
        }
        return true;
      },
      status() {
        if (S.panel) {
          let m = measure(structure());
          return '✓ ' + m.seats.filter(v => v.good).length + ' / ' + m.seats.length;
        }
        const { sticks, stock, soft, pads } = structure();
        return '╱ ' + S.arms.length + ' / ' + sticks + '   ❧ ' + stock + '   ◇ ' + soft + ' / ' + pads;
      },
      tip() {
        const st = structure();
        if (S.panel) return t(anchor >= 0 ? 'pairTip' : 'linkTip');
        return t(st.fail || (special && !measure(st).solid ? 'seat' : 'ready'));
      },
      tools: () => [
        ['style', cycle],
        ...(special
          ? [[S.panel ? 'exit' : 'tension', switchPanel, S.panel, !!U.test || !!structure().fail]]
          : []),
      ],
      button: () => (U.test ? 'close' : 'try'),
      go() {
        if (U.test) {
          U = {};
          return;
        }
        if (!S.arms.length) return flash('start');
        U = { test: true, t: reduce.matches ? 1550 : 0 };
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
