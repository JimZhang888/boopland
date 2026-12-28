/* Boopland · 小车只认脚下 */
(() => {
  'use strict';
  const slug = 'lantern-rover',
    count = 24;
  const text = {
    title: [
      '小车只认脚下',
      'One-Light Rover',
      '足元だけを見る車',
      '발밑만 보는 자동차',
      'Le petit robot à un phare',
      'Ein Licht fürs Auto',
      'El coche de una luz',
      'Carrinho de uma luz',
      "Xe nhỏ nhìn đường",
      "Yola bakan araba",
      "Mobil Melihat Jalan",
      "小車只認腳下",
      "Машинка и дорога",
      "L’auto guarda in basso",
    ],
    desc: [
      '小车只记得灯亮没亮。画一套看路标转弯的规则，跑通三张地图。',
      'The rover remembers just one light. Set its turns for each road sign and test one rulebook on three maps.',
      '覚えられるのはライトの点灯だけ。標識ごとの曲がり方を決めて三つの地図を走ろう。',
      '불이 켜졌는지만 기억하는 자동차에 표지판별 규칙을 정해 지도 세 장을 달려요.',
      'La voiture ne retient que l’état de son phare. Choisissez ses virages et testez les mêmes règles sur trois cartes.',
      'Das Auto merkt sich nur den Lichtzustand. Lege die Regeln für jedes Schild fest und teste sie auf drei Karten.',
      'El coche solo recuerda si la luz está encendida. Define los giros por señal y prueba las reglas en tres mapas.',
      'O carro só lembra se a luz está acesa. Defina as curvas de cada placa e teste as regras em três mapas.',
      "Rover chỉ nhớ một ánh sáng. Đặt hướng đi cho mỗi biển báo và kiểm tra một quy tắc trên ba bản đồ.",
      "Rover sadece bir ışığı hatırlar. Her bir yol işareti için dönüşlerini belirle ve üç harita üzerinde bir kural kitabı test et.",
      "Rover hanya ingat satu cahaya. Tetapkan putaran untuk setiap tanda jalan dan uji satu buku aturan pada tiga peta.",
      "小車只記得燈亮沒亮。畫一套看路標轉彎的規則，跑通三張地圖。",
      "Ровер помнит только один свет. Установите повороты для каждого дорожного знака и проверьте один правильный набор на трех картах.",
      "Il rover ricorda solo una luce. Imposta le curve per ogni segnale stradale e testa un regolamento su tre mappe.",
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
    guided: [
      '使用提示的路线会标上「?」，最高两星。重来可独立挑战，已存的独立最佳会保留。',
      'A ? marks hints. These runs earn at most two stars. Restart to try unaided. Your best solo route is kept.',
      'ヒント使用は「?」印で星二つまで。やり直して自力で挑戦。自力のベストは残ります。',
      '힌트 사용 시 ? 표시와 별 두 개가 최대예요. 다시 시작해 혼자 도전하세요. 최고 기록은 유지돼요.',
      'Un ? signale les indices, avec deux étoiles au plus. Rejouez sans aide. Votre meilleur parcours reste enregistré.',
      'Mit Tipp erscheint ein ? und es gibt höchstens zwei Sterne. Starte für einen eigenen Versuch neu. Dein bester Weg bleibt.',
      'Con pistas aparece ? y ganas dos estrellas como máximo. Reinicia para jugar sin ayuda. Tu mejor ruta se conserva.',
      'Com dicas aparece ? e o máximo é duas estrelas. Reinicie para jogar sem ajuda. Sua melhor rota fica salva.',
      "A? marks hints. Những đường đua này có thể đạt được tối đa hai ngôi sao. Để thử lại mà không cần trợ giúp. Đường đi tốt nhất của anh vẫn được giữ.",
      "A? işaretler ipucu. Bu yürüyüşler en fazla iki yıldız kazanır. Yardımsız denemek için yeniden başlat. En iyi solo rotanız korunmuş.",
      "A? tanda petunjuk. Jalanan ini memperoleh paling banyak dua bintang. Mulai kembali untuk mencoba tanpa bantuan. Rute solo terbaikmu tetap terjaga.",
      "使用提示的路線會標上「?」，最高兩星。重來可獨立挑戰，已存的獨立最佳會保留。",
      "A? обозначает подсказки. Эти прохождения получают максимум две звезды. Перезапустить, чтобы попробовать самостоятельно. Ваш лучший маршрут сохраняется.",
      "A ? segna suggerimenti. Queste piste guadagnano al massimo due stelle. Riavvia per provare senza aiuto. Il tuo miglior percorso da solista viene mantenuto.",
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
      "Đường đi đơn giản nhất",
      "En iyi solo rota",
      "Rute solo terbaik",
      "本關獨立最佳",
      "Лучший одиночный маршрут",
      "Miglior percorso solo",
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
      "Tiến trình sẽ kéo dài cho đến khi bạn rời trang này.",
      "İlerleme bu sayfadan ayrılana kadar devam eder.",
      "Progres berlangsung sampai Anda meninggalkan halaman ini.",
      "本次進度只在當前頁面保留。",
      "Прогресс продолжается до тех пор, пока вы не покинете эту страницу.",
      "Il progresso dura fino a quando non si lascia questa pagina.",
    ],
    play: ['放映', 'Play', '再生', '재생', 'Lire', 'Abspielen', 'Reproducir', 'Reproduzir', "Phát", "Oynat", "Putar", "放映", "Смотреть", "Riproduci"],
    stop: ['停止', 'Stop', '停止', '정지', 'Arrêter', 'Stopp', 'Parar', 'Parar', "Dừng", "Dur", "Setop", "停止", "Стоп", "Ferma"],
    pause: ['暂停', 'Pause', '一時停止', '일시 정지', 'Pause', 'Pause', 'Pausa', 'Pausa', "Tạm dừng", "Duraklat", "Jeda", "暫停", "Пауза", "Pausa"],
    slow: ['慢放', 'Slow', 'スロー', '느리게', 'Ralenti', 'Zeitlupe', 'Lento', 'Devagar', "Chậm", "Yavaş", "Lambat", "慢放", "Медленно", "Lento"],
    test: ['试一试', 'Test', '試す', '시험', 'Essai', 'Test', 'Probar', 'Testar', "Thử", "Dene", "Uji", "試一試", "Проверить", "Prova"],
    speed: ['常速', 'Normal', '通常', '보통', 'Normal', 'Normal', 'Normal', 'Normal', "Thường", "Normal", "Normal", "常速", "Обычно", "Normale"],
    trail: ['轨迹', 'Trail', '軌跡', '자취', 'Trace', 'Spur', 'Rastro', 'Trilha', "Đường đi", "İz", "Jejak", "軌跡", "Трейл", "Sentiero"],
    replay: ['回放', 'Replay', '再生', '다시 보기', 'Revoir', 'Ansehen', 'Repetición', 'Rever', "Xem lại", "İzle", "Putar", "回放", "Повтор", "Rivedi"],
    clear: ['清空', 'Clear', '消す', '지우기', 'Effacer', 'Leeren', 'Borrar', 'Limpar', "Xóa", "Temizle", "Bersihkan", "清空", "Очистить", "Cancella"],
    mode: ['模式', 'Mode', 'モード', '모드', 'Mode', 'Modus', 'Modo', 'Modo', "Chế độ", "Mod", "Gameplay", "模式", "Мод", "Modalità"],
    step: ['单步', 'Step', '一歩', '한 단계', 'Un pas', 'Schritt', 'Un paso', 'Um passo', "Bước", "Adım", "Langkah", "單步", "Шаг", "Passo"],
    revise: [
      '再调整一下',
      'Adjust it',
      '調整しよう',
      '다시 조정',
      'À ajuster',
      'Anpassen',
      'Ajustar',
      'Ajustar',
      "Điều chỉnh nó",
      "Ayarla",
      "Setellah",
      "再調整一下",
      "Настроить",
      "Regolalo",
    ],
    branch: [
      '换灯街',
      'Switch town',
      '切替街',
      '전등 길',
      'Interrupteurs',
      'Schalter',
      'Interruptores',
      'Interruptores',
      "Thay đổi thành phố",
      "Şehir değiştir",
      "Ganti kota",
      "換燈街",
      "Перемещение города",
      "Cambia città",
    ],
    variant: [
      '带金圈的路牌会先翻转车灯，再按新状态执行规则。',
      'Gold-ring signs switch the lamp before reading the rule.',
      '金の輪では先にランプが反転し、その後で規則を読む。',
      '금테 표지는 먼저 불을 바꾼 후 규칙을 읽어요.',
      'Les anneaux dorés inversent le phare avant la règle.',
      'Goldring wechselt das Licht vor dem Lesen der Regel.',
      'El aro dorado cambia la luz antes de leer la regla.',
      'O aro dourado troca a luz antes de ler a regra.',
      "Các dấu hiệu vòng vàng bật đèn trước khi đọc quy tắc.",
      "Altın halkalı işaretler, kuralı okumadan önce lambayı açar.",
      "Tanda cincin emas menyalakan lampu sebelum membaca aturan.",
      "帶金圈的路牌會先翻轉車燈，再按新狀態執行規則。",
      "Золотые знаки переключают лампу перед чтением правила.",
      "I segni dell'anello d'oro accendono la lampada prima di leggere la regola.",
    ],
    guide: [
      '点箭头切换左转、直走、右转。小车朝右出发，送到包裹再回车库。',
      'Tap arrows to set left, straight or right. Start east, deliver and return.',
      '矢印を押して左・直進・右。右へ発進し、配達して戻ろう。',
      '화살표를 눌러 좌·직진·우를 정해요. 오른쪽으로 출발해 배달하고 돌아와요.',
      'Touchez les flèches pour régler gauche, tout droit ou droite. Partez à droite, livrez puis revenez.',
      'Pfeile antippen für links, geradeaus oder rechts. Nach rechts starten, liefern und zurück.',
      'Toca flechas para girar o seguir. Sal a la derecha, entrega y vuelve.',
      'Toque nas setas para virar ou seguir. Saia à direita, entregue e volte.',
      "Nhấn mũi tên để đặt trái, thẳng hay phải. Bắt đầu từ phía đông, giao hàng và quay lại.",
      "Sol, düz veya sağa koymak için oklara dokun. Doğuya doğru başla, teslim et ve dön.",
      "Tap panah untuk mengatur kiri, lurus atau kanan. Mulai timur, mengirim dan kembali.",
      "點箭頭切換左轉、直走、右轉。小車朝右出發，送到包裹再回車庫。",
      "Нажмите стрелки, чтобы установить левый, прямой или правой. Начало на восток, доставка и возвращение.",
      "Toccare le frecce per impostare a sinistra, dritto o destro. Inizia ad est, consegna e ritorno.",
    ],
    extra: [
      '上排灯灭，下排灯亮。点右下包裹切换送达后是否换灯。取决于小车朝向，不是地图方向。',
      'Top row lamp off, bottom on. Tap the parcel to toggle a lamp change on delivery. Turns follow the car’s heading.',
      '上は消灯、下は点灯。右下の荷物で配達時の切替を選ぶ。車から見た向きで曲がる。',
      '위는 꺼짐, 아래는 켜짐. 오른쪽 아래 소포로 배달 때 불을 바꿀지 정해요. 차 기준으로 회전해요.',
      'En haut éteint, en bas allumé. Touchez le colis pour changer le phare à la livraison. Tournez selon la voiture.',
      'Oben aus, unten an. Paket unten rechts schaltet Lichtwechsel bei Lieferung. Abbiegen aus Fahrersicht.',
      'Arriba apagada, abajo encendida. Toca el paquete para cambiar la luz al entregar. Giros desde el coche.',
      'Em cima apagada, embaixo acesa. Toque no pacote para trocar a luz na entrega. Vire na direção do carro.',
      "Đèn ở hàng trên tắt, ở hàng dưới bật. Nhấn vào gói để bật thay đổi đèn khi nhận hàng. Đường rẽ theo hướng xe.",
      "Üst sıra lambası kapalı, alt sıra açık. Paketi dokun, paketin teslim edilmesinde lamba değişimi için. Çevirmeler arabanın yönünü takip eder.",
      "Lampu baris atas mati, bawahnya menyala. Tekan paket untuk mengganti lampu pada saat pengiriman. Belok mengikuti arah mobil.",
      "上排燈滅，下排燈亮。點右下包裹切換送達後是否換燈。取決於小車朝向，不是地圖方向。",
      "Верхний огонь ряда выключен, нижний огонь включен. Нажмите на пакет, чтобы переключить лампу изменения на доставку. Повороты следуют за направлением движения автомобиля.",
      "Lampada di fila superiore spenta, fondo acceso. Toccare il pacco per attivare un cambio di lampada alla consegna. Le curve seguono la direzione dell’auto.",
    ],
    rules: [
      '同一套规则跑完三张图。点右侧数字预览或单步检查，红框指出出错前执行的规则。最短往返三星。',
      'One rule set for all three maps. Tap numbers to preview or step through. Red marks the last rule before failure. Shortest round trips get three stars.',
      '同じ規則で三面。数字で選択、一歩ずつ確認。赤は失敗直前の規則。最短で星三つ。',
      '한 규칙으로 세 지도. 숫자로 미리 보고 한 걸음씩 확인해요. 빨강은 실패 직전 규칙. 최단 왕복이면 별 셋.',
      'Mêmes règles sur trois cartes. Touchez les chiffres ou avancez pas à pas. Rouge pour la dernière règle. Trajets les plus courts pour trois étoiles.',
      'Gleiche Regeln für drei Karten. Zahlen wählen oder schrittweise prüfen. Rot zeigt die letzte Regel. Kürzeste Wege für drei Sterne.',
      'Mismas reglas en tres mapas. Toca números o ve paso a paso. Rojo indica la última regla. Ida y vuelta más corta da tres estrellas.',
      'Mesmas regras nos três mapas. Toque nos números ou dê passos. Vermelho marca a última regra. Menor trajeto vale três estrelas.',
      "Một quy tắc được thiết lập cho cả ba bản đồ. Nhấn vào số để xem trước hoặc bước qua. Màu đỏ đánh dấu quy tắc cuối cùng trước khi thất bại. Chuyến đi vòng quanh ngắn nhất được 3 sao.",
      "Üç harita için tek bir kural belirlenmiş. Önizleme veya adım için sayılara dokun. Kırmızı, başarısızlıktan önceki son kuralı gösterir. En kısa gidiş dönüş yolculuklar üç yıldız alır.",
      "Satu aturan ditetapkan untuk ketiga peta. Tap nomor untuk melihat atau melangkah melalui. Merah menandakan aturan terakhir sebelum gagal. Perjalanan seputar terpendek mendapatkan tiga bintang.",
      "同一套規則跑完三張圖。點右側數字預覽或單步檢查，紅框指出出錯前執行的規則。最短往返三星。",
      "Одно правило для всех трех карт. Нажмите номера для предварительного просмотра или шаг через. Красный цвет обозначает последнее правило перед сбоем. Самые короткие поездки в оба конца получают три звезды.",
      "Una regola impostata per tutte e tre le mappe. Toccare i numeri per visualizzare in anteprima o passare. Il rosso indica l'ultima regola prima del fallimento. I viaggi di andata e ritorno più brevi ottengono tre stelle.",
    ],
    wall: [
      '前方没路了，修改刚才亮起的规则。',
      'No road ahead. Edit the highlighted rule.',
      '行き止まり。光った規則を変更。',
      '길이 없어요. 표시된 규칙을 바꿔요.',
      'Impasse. Modifiez la règle indiquée.',
      'Sackgasse. Markierte Regel ändern.',
      'Sin camino. Ajusta la regla marcada.',
      'Sem saída. Ajuste a regra marcada.',
      "Không có đường nào trước mặt. Sửa quy tắc đã tô sáng.",
      "Önümüzde yol yok. İzlenen kuralı düzenley.",
      "Tak ada jalan di depan. Sunting aturan yang ditandai.",
      "前方沒路了，修改剛才亮起的規則。",
      "Нет дороги впереди. Изменить выделенное правило.",
      "Nessuna strada avanti. Modificare la regola evidenziata.",
    ],
    loop: [
      '小车绕圈了，检查车灯和方向。',
      'Loop detected. Check lamp and turns.',
      '同じ道を回っています。灯りと向きを確認。',
      '빙빙 돌아요. 불과 방향을 확인해요.',
      'Boucle ! Vérifiez phare et virages.',
      'Schleife! Licht und Richtung prüfen.',
      'Bucle. Revisa luz y giro.',
      'Volta repetida. Reveja luz e direção.',
      "Đã phát hiện vòng tròn. Kiểm tra đèn và quay.",
      "Döngü tespit edildi. Lampayı kontrol et ve dön.",
      "Loop dideteksi. Periksa lampu dan putar.",
      "小車繞圈了，檢查車燈和方向。",
      "Обнаружена петля. Проверка лампы и повороты.",
      "Loop rilevato. Controllare lampada e giri.",
    ],
    run: [
      '跑三张图',
      'Run all 3',
      '三面走る',
      '세 곳 운행',
      'Tester les 3',
      'Alle 3',
      'Probar 3',
      'Testar 3',
      "Chạy hết 3 cái đi",
      "Hepsini çalıştır 3",
      "Jalankan semua 3",
      "跑三張圖",
      "Запустить все 3",
      "Eseguire tutti e 3",
    ],
    thru: [
      '第 13 组起是环线。送到包裹后直行，红箭头标出出口方向。',
      'Maps 13+ are loops. Drive straight through delivery. Red marks the exit.',
      '13組から環状。配達後は直進。赤矢印が出口。',
      '13번부터 순환로예요. 배달 뒤 직진. 빨간 화살표는 출구예요.',
      'Dès 13, circuits. Continuez tout droit après livraison. Rouge pour la sortie.',
      'Ab 13 Rundwege. Nach Lieferung geradeaus. Rot zeigt die Ausfahrt.',
      'Desde 13, circuitos. Sigue recto al entregar. Rojo indica salida.',
      'A partir da 13, circuitos. Siga reto ao entregar. Vermelho indica saída.',
      "Map 13+ là vòng tròn. Đi thẳng qua đường giao hàng. Đỏ đánh dấu lối ra.",
      "Haritalar 13+ döngülerdir. Düzgün bir şekilde gönder. Kırmızı çıkış işareti.",
      "Peta 13+ adalah loop. Jalankan langsung melalui pengiriman. Merah menandai keluar.",
      "第 13 組起是環線。送到包裹後直行，紅箭頭標出出口方向。",
      "Карты 13+ являются петлями. Проезжайте прямо через доставку. Красный цвет обозначает выход.",
      "Le mappe 13+ sono loop. Guida dritto attraverso la consegna. Il rosso segna l'uscita.",
    ],
    deep: ['自定灯语', 'Lamp logic', '灯り規則', '전등 규칙', 'Phares', 'Lichtplan', 'Faros', 'Faróis', "Logic đèn", "Lampa mantığı", "Logika Lampu", "自定燈語", "Ламповая логика", "Lampada logica"],
    deepGuide: [
      '点路标旁的小灯，决定经过它是否换灯。先按进站灯态转弯，再换灯。包裹处直行。',
      'Tap lamps beside the signs to switch after turning. Read the arriving lamp first. Go straight at delivery.',
      '標識横の灯で切替を設定。着いた時の灯で曲がり、その後に切替。荷物は直進。',
      '표지 옆 전구로 전환을 정해요. 도착 때 불로 회전하고 전환해요. 배달은 직진.',
      'Touchez les lampes des panneaux. Tournez selon le phare à l’arrivée, puis inversez. Livraison tout droit.',
      'Licht am Schild wählen. Erst mit altem Licht abbiegen, dann umschalten. Geradeaus liefern.',
      'Toca luces junto a señales. Gira según la luz de llegada y cámbiala después. Entrega recto.',
      'Toque nas luzes dos sinais. Vire com a luz de chegada e troque depois. Entrega em frente.',
      "Nhấn đèn bên cạnh biển báo để chuyển sau khi quay. Đọc đèn đến trước. Đi thẳng đến nơi giao hàng.",
      "Dönüşten sonra değiştirmek için işaretlerin yanındaki lambaları bas. Önce gelen lambayı oku. Teslimat noktasına doğru gidin.",
      "Tap lampu di samping tanda-tanda untuk switch setelah berputar. Baca lampu yang datang pertama. Pergilah ke tempat pengiriman.",
      "點路標旁的小燈，決定經過它是否換燈。先按進站燈態轉彎，再換燈。包裹處直行。",
      "Нажмите лампы рядом с знаками, чтобы переключиться после поворота. Сначала прочитайте приходящую лампу. Идите прямо к доставке.",
      "Toccare le lampade accanto ai segni per passare dopo aver girato. Leggere la lampada in arrivo prima. Vai dritto alla consegna.",
    ],
    deepRules: [
      '暂停后点走过的路格，查看当时用的规则，单步复盘。三张图共用一套规则。',
      'Stop and tap a visited tile to inspect its rule. Step through the shared program for all three maps.',
      '停止後に通ったマスを押して規則を確認。三面共通の設定で一歩ずつ。',
      '멈추고 지난 칸을 눌러 규칙을 봐요. 세 지도를 한 규칙으로 한 걸음씩 확인해요.',
      'À l’arrêt, touchez une case parcourue pour voir sa règle. Avancez pas à pas sur les trois cartes.',
      'Anhalten und besuchtes Feld antippen. Gemeinsam genutzte Regeln schrittweise prüfen.',
      'Detente y toca una casilla visitada para ver la regla. Revisa paso a paso los tres mapas.',
      'Pare e toque em uma casa visitada para ver a regra. Confira os três mapas passo a passo.',
      "Dừng lại và nhấn vào một mảng đã được viếng thăm để kiểm tra quy tắc của nó. Bước qua chương trình chia sẻ cho cả ba bản đồ.",
      "Kuralını incelemek için ziyaret edilen bir taş üzerinde dur ve tıklayınız. Üç harita için ortak programı adım adım izle.",
      "Berhenti dan tap pada ubin yang telah dikunjungi untuk memeriksa aturannya. Langkah melalui program yang dibagikan untuk ketiga peta.",
      "暫停後點走過的路格，檢視當時用的規則，單步覆盤。三張圖共用一套規則。",
      "Остановитесь и нажмите на посещенный плитку, чтобы проверить его правила. Пройдите через общую программу для всех трех карт.",
      "Fermati e tocca una tessera visitata per ispezionare la sua regola. Passa attraverso il programma condiviso per tutte e tre le mappe.",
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
  const validLevel = (s, i, m) => s.i === i && s.m === m;
  const base = (i, m) => ({ i, m });
  function linear(a, b, s) {
    return a + (b - a) * s;
  }
  const tipWhen = (test, key) => (test ? t(key) : '');
  function dotDash(arr, k = green, w = 3) {
    if (arr.length < 2) return;
    line(chain(arr), white, w + 3);
    line(chain(arr), k, w, [5, 7]);
  }
  function wood(x, y, w, h, k = '#dbad78') {
    box(x, y, w, h, Math.min(9, h * 0.38), mix(x, y, x + w / 2, y + h, '#f6da9c', k), ink, 2.1);
    line('M' + (x + w * 0.12) + ' ' + (y + h * 0.36) + 'h' + w * 0.62, '#fff3cb', 2.4);
    line(
      'M' + (x + w * 0.2) + ' ' + (y + h * 0.7) + 'q' + w * 0.14 + ' -3 ' + w * 0.33 + ' 0',
      '#a87650',
      1.4,
    );
  }
  function flag(x, y, z = 1, k = red) {
    at(
      x,
      y,
      () => {
        line('M0 3V-55', ink, 4);
        path('M1 -54Q10 -63 34 -51L27 -42L35 -32Q17 -43 1 -34Z', k, ink, 2);
        line('M5 -50l14 3', '#ffe9bc', 2.8);
        circle(0, -56, 3, gold, ink, 1.7);
      },
      0,
      z,
    );
  }
  function medal(x, y, r = 14, k = gold) {
    at(
      x,
      y,
      () => {
        const p = range(10, j => {
          const a = (pi * j) / 5 - pi / 2,
            r = j % 2 ? 8 : 16;
          return [r * cos(a), r * sin(a)];
        });
        path(chain(p) + 'Z', k, ink, 1.7);
        shine(-2, -3, 0.37, white);
      },
      0,
      r / 16,
    );
  }
  function leaf(x, y, z = 1, a = 0, k = '#96b574') {
    at(
      x,
      y,
      () => {
        path('M0 0Q-7 -25 8 -30Q18 -10 0 0Z', k, ink, 1.4);
        line('M0 0L6 -21', '#627b50', 1.4);
      },
      a,
      z,
    );
  }
  function track(x, y, w, p, k = green) {
    line('M' + x + ' ' + y + 'h' + w, '#c7b99d', 9);
    if (p > 0) line('M' + x + ' ' + y + 'h' + min(w, w * p), k, 8);
    circle(x + w * clamp(p, 0, 1), y, 13, white, k, 3);
  }
  function confetti(x, y, p) {
    if (p < 0 || p >= 1) return;
    for (let j = 0; j < 16; j++) {
      const a = (j * pi) / 8,
        d = (p + 0.16) * (j % 2 ? 116 : 83);
      shine(x + cos(a) * d, y + sin(a) * d + p * p * 28, (1 - p) * 1.25, j % 2 ? gold : hues()[j % 3]);
    }
  }
  function still() {
    draw();
    const out = document.createElement('canvas');
    out.width = 260;
    out.height = 226;
    const g = out.getContext('2d');
    g.fillStyle = '#faf6e9';
    g.fillRect(0, 0, 260, 226);
    g.drawImage(canvas, 0, 0, 260, 226);
    return out.toDataURL('image/webp', 0.76);
  }
  function keep(s = S) {
    const item = { s: clone(s), image: still(), score: book.stars[pageKey()] || 0 };
    const signature = JSON.stringify(item.s);
    const previous = Array.isArray(book.art) ? book.art : [];
    book.art = [item, ...previous.filter(v => v && JSON.stringify(v.s) !== signature)].slice(0, 12);
    commit();
    gallery();
  }
  function openEntry(s) {
    if (!index(s?.m, app.modes || 2) || !index(s.i, app.limit?.(s.m) || count)) return;
    close();
    visit(s.i, s.m);
    if (JSON.stringify(S) !== JSON.stringify(s)) {
      remember();
      S = clone(s);
      restore();
    }
    app.open?.();
    commit();
  }
  function gallery() {
    panel(t('album'), gallery);
    const best = bestRoute();
    if (best) sheet.append(button('★ ' + t('best'), () => openEntry(best), 'prime'));
    if (app.galleryExtra) app.galleryExtra();
    if (!book.art?.length) {
      if (!app.galleryExtra) sheet.append(element('p', t('empty')));
      return;
    }
    const group = element('div', '', 'gallery');
    sheet.append(element('p', t('recent')), group);
    if (Array.isArray(book.art))
      for (let v of book.art) {
        try {
          const s = v.s;
          if (!app.valid(s, s.i, s.m)) continue;
          const b = button(
            (s.m === deep ? t('deep') : s.m ? t('branch') : t('menu')) +
              ' ' +
              (s.i + 1) +
              (v.score ? ' · ' + stars(v.score) : ''),
            () => openEntry(s),
          );
          if (/^data:image\/(webp|png);base64,/.test(v.image)) {
            const img = element('img');
            img.alt = '';
            img.src = v.image;
            b.prepend(img);
          }
          group.append(b);
        } catch {}
      }
  }
  function extraButton() {
    const solved = range(count, i => book.stars[pageKey(i, deep)] || 0);
    return button(
      t('deep') + '   ' + solved.filter(Boolean).length + ' / ' + count + '   ›',
      extraLevels,
      'prime',
    );
  }
  function extraLevels() {
    panel(t('deep'), extraLevels);
    sheet.append(element('p', t('deepGuide')), element('p', t('deepRules')), grid(deep, count));
  }
  function branch() {
    if (app.branch) return app.branch();
    const m = mode ? 0 : 1;
    const show = () => {
      panel(t(m ? 'branch' : 'menu'), show);
      if (text.deep) sheet.append(extraButton());
      if (m && text.variant) sheet.append(element('p', t('variant')));
      sheet.append(grid(m, app.limit?.(m) || count));
    };
    show();
  }
  function summary(score, reason, options = {}) {
    if (score && !options.free) award(score);
    const more = () => {
      options.more?.();
      if (score)
        sheet.append(
          row(
            button(t('back'), close),
            button(t('save'), () => keep(), 'prime'),
          ),
        );
    };
    const failed = !score ? { action: 'back', next: close } : {};
    result(score, reason, {
      ...failed,
      ...options,
      ...(options.free ? { rated: false, action: 'menu', next: menu } : {}),
      more,
    });
  }
  function clue(fn) {
    remember();
    assisted();
    fn();
    commit();
  }
  function gainTool() {
    return ['hint', app.hint, false, !!app.busy?.()];
  }

  function arrow(x, y, a, z = 1, k = ink) {
    at(x, y, () => line('M-13 0H13L4 -8M13 0L4 8', k, 3.4), a, z);
  }
  const now = () => performance.now();
  const key = 'boopland:' + slug + ':v1';
  let book = { pages: {}, stars: {}, level: 0, mode: 0 },
    blocked = false,
    previous = '';
  try {
    let raw = (F?.storage ?? localStorage).getItem(key),
      data = JSON.parse(raw);
    if (
      data &&
      data.pages &&
      data.stars &&
      !Array.isArray(data.pages) &&
      typeof data.pages === 'object' &&
      typeof data.stars === 'object'
    ) {
      book = data;
      previous = raw;
    }
  } catch {}
  const index = (i, size) => Number.isInteger(i) && i >= 0 && i < size;
  let level = F?.pick(count) ?? (index(book.level, count) ? book.level : 0),
    mode = 0,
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
    pending = 0,
    drawScale = 1,
    currentFrame = 0,
    prior = null;
  const pageKey = (i = level, m = mode) => m + '-' + i;
  book.stars = Object.fromEntries(
    Object.entries(book.stars).filter(([k, v]) => /^[01234]-[0-9]+$/.test(k) && index(v, 4)),
  );
  if (!book.best || Array.isArray(book.best) || typeof book.best !== 'object') book.best = {};
  function persist(passive = false) {
    if (!S || active !== null) return;
    book.level = level;
    book.mode = mode;
    book.pages[pageKey()] = { s: clone(S), h: history.slice(-18) };
    try {
      const storage = F?.storage ?? localStorage;
      const latest = storage.getItem(key);
      if (previous && latest !== previous) {
        if (passive) return;
        try {
          const remote = JSON.parse(latest);
          if (remote?.stars && remote?.pages) {
            for (let [k, v] of Object.entries(remote.stars))
              if (index(v, 4)) book.stars[k] = max(book.stars[k] || 0, v);
            for (let [k, v] of Object.entries(remote.pages)) if (k !== pageKey()) book.pages[k] = v;
            if (remote.best && typeof remote.best === 'object') {
              if (!book.best || typeof book.best !== 'object') book.best = {};
              for (const [k, v] of Object.entries(remote.best))
                if (v?.score > (book.best[k]?.score || 0)) book.best[k] = v;
            }
            app.merge?.(remote);
          }
        } catch {}
      }
      let value = JSON.stringify(book);
      try {
        storage.setItem(key, value);
      } catch {
        value = JSON.stringify(book, (k, v) => (k === 'h' && Array.isArray(v) ? undefined : v));
        storage.setItem(key, value);
      }
      previous = value;
      blocked = false;
    } catch {
      blocked = true;
    }
  }
  function remember() {
    history.push(clone(S));
    if (history.length > 48) history.shift();
  }
  function restore() {
    app.leave?.();
    U = {};
    app.restore?.();
  }
  function undo() {
    if (active !== null || !history.length || app.noUndo?.()) return;
    S = history.pop();
    lastFlash = '';
    restore();
    commit();
  }
  function restart() {
    if (active !== null) return;
    remember();
    lastFlash = '';
    S = app.initial(level, mode);
    if (app.noHistory?.()) history = [];
    restore();
    commit();
  }
  function visit(i, m = 0, restart = false) {
    if (S) persist();
    active = null;
    level = i;
    mode = m;
    history = [];
    lastFlash = '';
    paletteIndex = (i + m) % palette.length;
    let old = book.pages[pageKey()];
    const valid = x => {
      try {
        return x && app.valid(x, i, m);
      } catch {
        return false;
      }
    };
    if (!restart && valid(old?.s)) {
      S = clone(old.s);
      if (Array.isArray(old.h)) history = old.h.filter(valid).slice(-18);
    } else S = app.initial(i, m);
    restore();
    commit();
  }
  function refresh() {
    if (!S) return;
    document.title = t('title');
    $('pick').textContent =
      (mode === deep
        ? t('deep') + ' ' + (level + 1) + ' / ' + count
        : app.label?.() || (mode ? t('branch') : t('menu')) + ' ' + (level + 1) + ' / ' + count) + ' ▾';
    $('branch').textContent =
      t(app.branchKey?.() || (mode ? 'menu' : 'branch')) + (!mode && text.deep ? ' ＋' : '');
    $('points').textContent = app.secondary?.() ?? stars(book.stars[pageKey()] || 0);
    $('session').textContent = F?.saveNote || (blocked ? t('temporary') : '');
    $('tip').textContent = lastFlash && now() < until ? t(lastFlash) : app.tip();
    $('progress').textContent = (S.guided ? '? ' : '') + (app.status?.() || '');
    $('undo').disabled = !history.length || !!app.noUndo?.();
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
  function abort() {
    if (active === null) return;
    const id = active;
    active = null;
    if (canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id);
    if (prior) {
      S = prior[0];
      history = prior[1];
      prior = null;
      restore();
    } else app.cancel?.();
    refresh();
    request();
  }
  function handle(e) {
    const down = e.type === 'pointerdown';
    if ((down && (active !== null || e.button !== 0 || dialog.open)) || (!down && active !== e.pointerId))
      return;
    const { x, y } = eventPoint(e);
    if (down) {
      if (app.busy?.()) return;
      canvas.setPointerCapture(e.pointerId);
      active = e.pointerId;
      lastFlash = '';
      prior = [clone(S), history.slice()];
      app.down?.(x, y);
    } else if (e.type === 'pointermove') app.move?.(x, y);
    else if (e.type === 'pointerup') {
      active = null;
      prior = null;
      app.up?.(x, y);
      persist();
    } else return abort();
    if (e.type !== 'pointermove') refresh();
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
    for (let id of ['desc', 'guide', 'extra', 'rules', 'guided'])
      if (text[id] && (id !== 'guided' || app.hint)) sheet.append(element('p', t(id)));
    if (text.deep && mode === deep) sheet.append(element('p', t('deepGuide')), element('p', t('deepRules')));
    app.help?.();
    sheet.append(button(t('resume'), close, 'prime'));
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
      if (book.pages[k]?.h?.length && !book.stars[k]) b.classList.add('draft');
      b.append(element('small', stars(book.stars[k] || 0)));
      grid.append(b);
    }
    return grid;
  }
  function menu() {
    if (mode === deep) return extraLevels();
    panel(t('menu'), menu);
    if (text.deep) sheet.append(extraButton());
    sheet.append(grid());
    app.menu?.();
  }
  function assisted() {
    S.guided = true;
    for (const h of history) if (!h.closed && !h.end && !(h.winner >= 0)) h.guided = true;
  }
  function tier(score, s = S) {
    return s.guided ? min(2, score) : score;
  }
  function bestRoute() {
    const v = book.best?.[pageKey()];
    try {
      return v?.s && app.valid(v.s, level, mode) ? v.s : null;
    } catch {
      return null;
    }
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
    const directions = [
        [1, 0],
        [0, 1],
        [-1, 0],
        [0, -1],
      ],
      glyphs = [0, 1, 2];
    const at = (x, y) => y * 7 + x;
    const xy = n => [n % 7, Math.floor(n / 7)];
    function advance(n, d) {
      let [x, y] = xy(n),
        [u, v] = directions[d];
      return index(x + u, 7) && index(y + v, 5) ? at(x + u, y + v) : -1;
    }
    function plan(i, m, attempt = 0) {
      const r = random(73819 * (1 + i) + 522 * m + 761387 * attempt),
        num = n => Math.floor(n * r());
      const code = [...glyphs];
      for (let j = 2; j > 0; j--) {
        let k = num(j + 1);
        [code[k], code[j]] = [code[j], code[k]];
      }
      if (!i && !m) code.splice(0, 3, 1, 0, 2);
      const rules = [code, code.map(v => 2 - v)];
      // Later deliveries use a drive-through. The return never assumes that a sign's lit action is the inverse of its unlit action.
      const drive = i >= 12 || m === 2;
      const switches = range(3, j => !!((1 + ((3 * i + attempt) % 6)) & (1 << j)));
      if (drive) {
        const shift = m === 2 ? 1 + (i % 2) : (i + 1) % 3;
        rules[1] = range(3, j => code[(j + shift) % 3]);
      }
      const boards = range(3, k => {
        const len = min(19, 6 + Math.floor(i / 3) + k + 3 * m);
        let route = [],
          order = [];
        for (let tries = 0; tries < 220; tries++) {
          route = [at(0, num(5))];
          order = [];
          let d = 0;
          while (route.length <= len) {
            const opts = [d, (d + 1) % 4, (d + 3) % 4].filter(t => {
              const n = advance(route.at(-1), t);
              return n !== -1 && !route.includes(n) && (!order.length ? t === 0 : true);
            });
            if (!opts.length) break;
            d = opts[num(opts.length)];
            order.push(d);
            route.push(advance(route.at(-1), d));
          }
          if (route.length > len && new Set(order).size >= 3) break;
        }
        let target = route.at(-1),
          turnIndex = route.length - 1;
        if (drive) {
          const top = num(2),
            right = 4 + num(3),
            bot = 3 + num(2),
            reverse = num(2),
            cell = (x, y) => at(x, reverse ? 4 - y : y);
          route = [];
          for (let x = 0; x <= right; x++) route.push(cell(x, top));
          for (let y = top + 1; y <= bot; y++) route.push(cell(right, y));
          for (let x = right - 1; x >= 0; x--) route.push(cell(x, bot));
          for (let y = bot - 1; y >= top; y--) route.push(cell(0, y));
          for (let trial = 0; trial < 4 + k + (i % 4); trial++) {
            const e = 1 + num(route.length - 3),
              u = route[e],
              v = route[e + 1];
            const dirs = abs(u - v) === 1 ? [1, 3] : [0, 2];
            const d = dirs[num(2)],
              a = advance(u, d),
              b = advance(v, d);
            if (a >= 0 && b >= 0 && !route.includes(a) && !route.includes(b)) route.splice(e + 1, 0, a, b);
          }
          order = route.slice(1).map((v, j) => [0, 1, 2, 3].find(d => advance(route[j], d) === v));
          const mid = order
            .map((d, j) => (d === order[j - 1] && j >= 2 && j < route.length - 2 ? j : 0))
            .filter(Boolean);
          turnIndex = mid.reduce((a, b) => (abs(a - route.length / 2) < abs(b - route.length / 2) ? a : b));
          target = route[turnIndex];
        }
        const cells = range(35, () => null),
          lamps = [];
        let light = 0;
        route.forEach((n, j) => {
          if (j === 0 || j === route.length - 1) return;
          if (drive && j === turnIndex) {
            light = 1 - light;
            return;
          }
          if (m === 2) {
            const id = rules[light].indexOf((order[j] - order[j - 1] + 5) % 4);
            cells[n] = { id };
            if (switches[id]) light = 1 - light;
          } else if (m && (drive || order[j] === order[j - 1]) && (!lamps.length || j % 4 === 2)) {
            lamps.push(n);
            light = 1 - light;
            cells[n] = { id: rules[light].indexOf((order[j] - order[j - 1] + 5) % 4), lever: true };
          } else cells[n] = { id: rules[light].indexOf((order[j] - order[j - 1] + 5) % 4) };
        });
        for (let x = 0; x < 4 + Math.floor(i / 3); x++) {
          const n = num(35);
          if (!route.includes(n)) cells[n] = { id: num(3) };
        }
        return {
          cells,
          start: route[0],
          target,
          route,
          lamps,
          drive,
          exit: order[turnIndex],
          par: drive ? route.length : 2 * route.length - 1,
        };
      });
      if (m === 2) {
        const probe = { boards, rules, switches };
        // Discard maps that can be bypassed with a constant lamp policy.
        if (noSwitchRoute(probe) && attempt < 30) return plan(i, m, attempt + 1);
        return probe;
      }
      return { boards, rules };
    }
    function noSwitchRoute(data) {
      for (let j = 0; j < 729; j++) {
        const rule = range(2, l => range(3, k => Math.floor(j / 3 ** (k + 3 * l)) % 3));
        for (let flip of [false, true]) if (data.boards.every(b => run(b, rule, flip).at(-1).ok)) return true;
      }
      return false;
    }
    function run(b, rules, flip, switches) {
      const frames = [],
        seen = new Set();
      let n = b.start,
        d = 0,
        l = 0,
        full = false;
      for (let j = 0; j < 160; j++) {
        const v = { n, d, l, full, id: -1, turn: 1 };
        if (n === b.start && full) {
          frames.push({ ...v, ok: true });
          return frames;
        }
        if (n === b.target) {
          full = true;
          if (flip) l = 1 - l;
          if (!b.drive) d = (d + 2) % 4;
        } else if (j) {
          const tile = b.cells[n];
          if (!tile) {
            frames.push({ ...v, error: 'wall' });
            return frames;
          }
          if (tile.lever) l = 1 - l;
          v.id = tile.id;
          v.before = l;
          v.turn = rules[l][v.id];
          if (switches?.[v.id]) l = 1 - l;
          d = (d + v.turn + 3) % 4;
        }
        const key = [n, d, l, full].join();
        const x = { ...v, d, l, full };
        frames.push(x);
        if (seen.has(key)) {
          x.error = 'loop';
          return frames;
        }
        seen.add(key);
        const step = advance(n, d);
        if (step === -1) {
          x.error = 'wall';
          return frames;
        }
        n = step;
      }
      frames.at(-1).error = 'loop';
      return frames;
    }
    return { plan, run, xy, noSwitchRoute };
  })();
  const app = (() => {
    let D;
    function lamp(x, y, on, z = 1) {
      at(
        x,
        y,
        () => {
          if (on) for (let i = 0; i < 7; i++) at(0, 0, () => line('M0 -22V-29', gold, 3), i * 0.89);
          path('M-10 14Q-11 9 -16 1C-28 -28 28 -28 16 1L10 14Z', on ? '#ffe380' : '#d2d1c9', ink, 2.3);
          box(-9, 10, 18, 11, 4, '#9d8d78', ink);
          line('M-5 -3l5 6l5 -6M0 3v7', ink, 1.5);
          line('M-8 -8l4 -3', white, 3.6);
        },
        0,
        z,
      );
    }
    function parcel(x, y, z = 1) {
      at(
        x,
        y,
        () => {
          box(-23, -16, 46, 37, 4, '#dca56e', ink, 2.6);
          box(-6, -16, 12, 37, 1, '#f9d590', ink, 1.7);
          line('M-23 -6H23', ink, 2);
          box(4, 1, 13, 11, 2, white, ink, 1.4);
        },
        0,
        z,
      );
    }
    function car(x, y, a, z, l, delivered) {
      at(
        x,
        y,
        () => {
          if (l) path('M19 -5L74 -24L74 15L19 3', '#ffda4f6b', null);
          box(-18, -24, 31, 31, 12, '#d18e5c', ink, 2.7);
          box(-13, -19, 22, 16, 6, '#d2e8dd', ink, 1.6);
          box(-29, -7, 57, 24, 8, '#de805d', ink, 2.4);
          if (!delivered) parcel(-21, -12, 0.53);
          for (let j of [-15, 15]) {
            circle(j, 16, 9, ink, ink);
            circle(j, 16, 4, '#ffe9bd', null);
          }
          circle(26, 1, 5, l ? '#ffd740' : white, ink, 1.7);
          eye(1, -11, 3);
          line('M-4 4h10', '#ffd8ab', 2.3);
        },
        a,
        z,
      );
    }
    function sign(x, y, k, z = 1) {
      at(
        x,
        y,
        () => {
          if (k === 0) flower(0, 0, 0.91, '#e99474');
          if (k === 1) {
            leaf(-8, 13, 1.14, 0.35, '#93bd7d');
            line('M-3 3l-3 -9', ink, 1.6);
          }
          if (k === 2) path('M-16 7C-25 0 -19 -9 -10 -8Q-4 -25 8 -9Q23 -7 16 8Z', '#a8cfd4', ink, 2);
        },
        0,
        z,
      );
    }
    const coords = n => {
      const [x, y] = M.xy(n);
      return [52 + x * 66, 42 + y * 65];
    };
    function draw() {
      const b = D.boards[S.map],
        f = U.path?.[U.index] || { n: b.start, l: 0, d: 0 };
      const last = U.path?.slice(0, U.index + 1).findLast(u => u.id >= 0);
      for (let n = 0; n < 35; n++) {
        const [x, y] = coords(n),
          c = b.cells[n];
        box(
          x - 31,
          y - 31,
          62,
          62,
          11,
          c || [b.start, b.target].includes(n) ? '#fff3d9' : '#e0e5c9',
          c?.lever ? gold : '#c5b399',
          c?.lever ? 5 : 1.45,
        );
        if (n === b.target) {
          parcel(x, y, 0.82);
          if (b.drive) arrow(x, y - 20, (b.exit * pi) / 2, 0.68, red);
        } else if (n === b.start) {
          line(`M${x - 25} ${y - 7}l25 -18 25 18`, red, 4.5);
          arrow(x, y + 9, 0);
        } else if (c) sign(x, y, c.id, 1.12);
        else {
          leaf(x, y + 6, 0.42, -1.19);
          leaf(x, y + 5, 0.55, 0.37);
        }
      }
      if (U.path)
        dotDash(
          U.path.slice(0, U.index + 1).map(v => coords(v.n)),
          f.full ? gold : green,
          3.5,
        );
      const [x, y] = coords(f.n);
      const prev = U.path?.[U.index - 1] || f,
        [a, before] = coords(prev.n),
        p = U.busy ? ease(U.tick / (book.slow ? 320 : 114)) : 1;
      const X = linear(a, x, p),
        Y = linear(before, y, p);
      if (f.d === 2) at(X, Y, () => car(0, 0, 0, 0.87, f.l, f.full), 0, -1, 1);
      else car(X, Y, (f.d * pi) / 2, 0.87, f.l, f.full);
      if (f.error) mark(x + 18, y - 18, false);
      for (let j = 0; j < 3; j++)
        choice(
          545,
          66 + j * 103,
          j === S.map,
          () => {
            label(0, 0, j + 1, 29);
            if (U.pass > j) mark(31, -18);
          },
          112,
          85,
        );
      for (let j = 0; j < 3; j++) {
        if (mode === 2)
          choice(
            148 + j * 127,
            360,
            S.switches[j],
            () => {
              sign(-22, 1, j, 0.82);
              lamp(21, -1, S.switches[j], 0.68);
            },
            104,
            44,
          );
        else sign(148 + j * 127, 361, j, 1);
      }
      if (U.path && !U.busy && U.index < U.path.length - 1) badge(48, 359, U.index + 1, blue);
      for (let l = 0; l < 2; l++) {
        lamp(49, 414 + 80 * l, l, 1);
        for (let j = 0; j < 3; j++) {
          const highlight = last?.id === j && (last.before ?? last.l) === l;
          choice(
            148 + j * 127,
            414 + 80 * l,
            highlight,
            () => {
              const d = S.rules[l][j] - 1;
              if (d) {
                line(`M0 18V-1Q0 -10 ${d * 10} -10H${d * 21}`, ink, 4);
                arrow(d * 14, -10, d === 1 ? 0 : pi, 0.78);
              } else arrow(0, 0, -pi / 2, 1.35);
              if (highlight && f.error) mark(35, -15, false);
            },
            104,
            68,
          );
        }
      }
      choice(
        548,
        447,
        S.flip,
        () => {
          parcel(0, -43);
          arrow(0, 0, pi / 2, 0.76);
          lamp(0, 42, S.flip, 0.95);
        },
        111,
        173,
      );
    }
    function down(x, y) {
      if (y < 332 && x < 487) {
        if (U.path) {
          const n = clamp(round((x - 52) / 66), 0, 6) + 7 * clamp(round((y - 42) / 65), 0, 4);
          const k = U.path.findIndex((v, j) => v.n === n && j <= U.index);
          if (k >= 0) {
            U.index = k;
            lastFlash = '';
            commit();
          }
        }
        return;
      }
      U = {};
      mutate(() => {
        if (y < 332) S.map = clamp(round((y - 66) / 103), 0, 2);
        else if (x > 480) S.flip = !S.flip;
        else if (mode === 2 && y < 383) {
          const k = clamp(round((x - 148) / 127), 0, 2);
          S.switches[k] = !S.switches[k];
        } else {
          let l = Number(y > 453),
            j = clamp(round((x - 148) / 127), 0, 2);
          S.rules[l][j] = (S.rules[l][j] + 1) % 3;
        }
      });
    }
    function begin() {
      U.path = M.run(D.boards[S.map], S.rules, S.flip, S.switches);
      U.index = 0;
      U.tick = 0;
    }
    function single() {
      if (!U.path || U.index === U.path.length - 1) begin();
      else U.index++;
      if (U.path[U.index].error) flash(U.path[U.index].error);
      commit();
    }
    function step(dt) {
      if (!U.busy) return;
      U.tick += dt;
      if (U.tick < (book.slow ? 380 : 132)) return true;
      U.tick = 0;
      if (U.index < U.path.length - 1) {
        U.index++;
        return true;
      }
      const f = U.path.at(-1);
      if (!f.ok) {
        U.busy = false;
        flash(f.error, 4400);
        commit();
        return;
      }
      U.pass++;
      U.steps += U.path.length;
      if (U.pass === 3) {
        U.busy = false;
        summary(U.steps <= D.boards.reduce((n, b) => n + b.par, 0) ? 3 : 2, '');
        commit();
        return;
      }
      S.map = U.pass;
      begin();
      refresh();
      return true;
    }
    function hint() {
      const last = U.path
        ?.slice(0, U.index + 1)
        .findLast(v => v.id >= 0 && v.turn !== D.rules[v.before ?? v.l][v.id]);
      clue(() => {
        U = {};
        if (last) {
          const l = last.before ?? last.l;
          S.rules[l][last.id] = D.rules[l][last.id];
          return;
        }
        if (mode === 2)
          for (let j = 0; j < 3; j++)
            if (S.switches[j] !== D.switches[j]) {
              S.switches[j] = D.switches[j];
              return;
            }
        for (let l = 0; l < 2; l++)
          for (let j = 0; j < 3; j++)
            if (S.rules[l][j] !== D.rules[l][j]) {
              S.rules[l][j] = D.rules[l][j];
              return;
            }
        S.flip = true;
      });
    }
    return {
      initial: (i, m) => ({
        ...base(i, m),
        rules: range(2, () => [1, 1, 1]),
        flip: false,
        map: 0,
        switches: [false, false, false],
      }),
      valid: (s, i, m) =>
        validLevel(s, i, m) &&
        index(s.map, 3) &&
        s.rules.length === 2 &&
        s.rules.every(v => v.length === 3 && v.every(k => index(k, 3))) &&
        typeof s.flip === 'boolean',
      restore() {
        S.switches ??= [false, false, false];
        D = M.plan(level, mode);
      },
      draw,
      down,
      hint,
      go() {
        if (U.busy) {
          U.busy = false;
          return;
        }
        U = { busy: true, pass: 0, steps: 0 };
        S.map = 0;
        begin();
      },
      step,
      tools: () => [
        ['step', single, false, U.busy],
        [
          'slow',
          () => {
            book.slow = !book.slow;
            commit();
          },
          book.slow,
        ],
        gainTool(),
      ],
      tip: () =>
        t(
          U.path?.[U.index]?.error ||
            (mode === 2
              ? U.path
                ? 'deepRules'
                : 'deepGuide'
              : level >= 12
                ? 'thru'
                : mode
                  ? 'variant'
                  : S.rules[0].every(n => n === 1)
                    ? 'guide'
                    : 'extra'),
        ),
      status: () => (U.pass || 0) + ' / 3',
      button: () => (U.busy ? 'stop' : 'run'),
      busy: () => U.busy,
    };
  })();
  const deep = text.deep ? app.modes || 2 : -1;
  if (deep > 0) app.modes = deep + 1;
  const safe = fn => () => {
    if (active === null) fn();
  };
  $('pick').onclick = safe(menu);
  $('help').onclick = safe(help);
  $('gallery').onclick = safe(gallery);
  $('branch').onclick = safe(branch);
  $('undo').onclick = undo;
  $('reset').onclick = restart;
  $('main').onclick = safe(() => {
    lastFlash = '';
    app.go();
    refresh();
    request();
  });
  document.addEventListener('keydown', e => {
    if (
      dialog.open ||
      active !== null ||
      e.repeat ||
      e.target instanceof HTMLButtonElement ||
      e.target instanceof HTMLInputElement ||
      e.target instanceof HTMLAnchorElement
    )
      return;
    if ((e.key === 'Enter' || e.key === ' ') && !$('main').disabled) {
      e.preventDefault();
      $('main').click();
    } else if (e.key.toLowerCase() === 'z' && !$('undo').disabled) {
      e.preventDefault();
      undo();
    } else if (app.key?.(e.key)) {
      e.preventDefault();
      commit();
    }
  });
  window.addEventListener('boopland:languagechange', () => {
    refresh();
    view?.();
    request();
  });
  window.addEventListener('pagehide', () => {
    abort();
    persist(true);
  });
  window.addEventListener('blur', abort);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      abort();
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
  const resumeMode = !F && index(book.mode, app.modes || 2) ? book.mode : 0;
  visit(index(level, app.limit?.(resumeMode) || count) ? level : 0, resumeMode);
  fit();
})();
