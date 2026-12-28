/* Boopland · 恐龙的脚步是西瓜 */
(() => {
  'use strict';
  const slug = 'melon-foley',
    count = 24;
  const text = {
    title: [
      '恐龙的脚步是西瓜',
      'Watermelon Footsteps',
      '恐竜の足音はスイカ',
      '공룡의 발소리는 수박',
      'Les pas du dinosaure',
      'Dino mit Melonenschritten',
      'Pisadas de sandía',
      'Passos de melancia',
      "Dưa hấu bước khủng long",
      "Karpuz adımları",
      "Langkah Semangka",
      "恐龍的腳步是西瓜",
      "Арбузные шаги",
      "Passi d’anguria",
    ],
    desc: [
      '拍西瓜、抖湿布，把脚步和水花拖到无声电影里，放映你的拟音版。',
      'Thump a melon and shake a wet cloth. Drag footsteps and splashes into a silent film and play your own cut.',
      'スイカを叩いて濡れ布を振ろう。足音と水しぶきを無声映画に重ねて上映！',
      '수박을 치고 젖은 천을 흔들어 무성 영화에 발걸음과 물소리를 넣어요.',
      'Tapez sur une pastèque et secouez un chiffon mouillé pour bruiter les pas et les éclaboussures du film muet.',
      'Klopfe auf eine Melone und schüttle ein nasses Tuch. Vertone den Stummfilm mit Schritten und Spritzern.',
      'Golpea una sandía y agita un paño húmedo. Pon pasos y salpicaduras en la película muda.',
      'Bata na melancia e sacuda o pano molhado. Dê passos e respingos ao filme mudo.',
      "Đập một quả dứa và lắc một tấm vải ướt. Kéo dấu chân và nước chảy vào một bộ phim câm và chơi đoạn của chính mình.",
      "Karpuzu yere vur ve ıslak bir bezi salla. Sessiz bir filmde adım ve sıçramaları çek ve kendi kesimini oynat.",
      "Tampar melon dan goncangkan kain basah. Seret langkah kaki dan splashes ke film bisu dan bermain cut Anda sendiri.",
      "拍西瓜、抖溼布，把腳步和水花拖到無聲電影裡，放映你的擬音版。",
      "Потрясите дыню и встряхните мокрый платок. Перетащите шаги и брызги в немое кино и играть свой собственный разрез.",
      "Colpisci un melone e scuoti un panno umido. Trascina i passi e gli schizzi in un film muto e riproduci il tuo taglio.",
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
      '幼崽版',
      'Tiny feet',
      '子ども版',
      '아기 편',
      'Petits pas',
      'Kleine Füße',
      'Pasitos',
      'Passinhos',
      "Chân nhỏ bé",
      "Küçük ayaklar",
      "Kaki kecil",
      "幼崽版",
      "Крошечные ножки",
      "Piedini piccoli",
    ],
    variant: [
      '为同一幕重新拟音，给幼崽配轻盈的脚步。',
      'Cut a lighter set of footsteps for the same scenes.',
      '同じ場面を軽い足音に。',
      '같은 장면에 가벼운 발소리를 입혀요.',
      'Redoublez la scène avec des pas légers.',
      'Vertone dieselbe Szene mit leichten Schritten.',
      'Vuelve a doblar la escena con pasos suaves.',
      'Refaça a cena com passos mais leves.',
      "Cắt một bộ dấu chân nhẹ hơn cho cùng một cảnh.",
      "Aynı sahneler için daha hafif bir ayak izi setini kes.",
      "Potong set cahaya dari langkah kaki untuk adegan yang sama.",
      "為同一幕重新擬音，給幼崽配輕盈的腳步。",
      "Вырезать более легкий набор шагов для тех же сцен.",
      "Taglia un set di passi più leggero per le stesse scene.",
    ],
    guide: [
      '点道具试听，再点画格。西瓜配脚印，晚两格抖湿布。',
      'Tap a prop, then a frame. Melon for a stomp, wet rag two frames later.',
      '道具を聞いてコマに置く。足にスイカ、2コマ後に布。',
      '도구를 듣고 칸에 놓아요. 수박 발소리 두 칸 뒤 젖은 천!',
      'Touchez un objet puis une case. Pastèque pour le pas, linge deux cases après.',
      'Erst Requisite, dann Bild antippen. Melone zum Stampfen, Lappen zwei Bilder später.',
      'Toca un objeto y un cuadro. Sandía al pisar, trapo dos cuadros después.',
      'Toque no objeto e no quadro. Melancia ao pisar, pano dois quadros depois.',
      "Nhấn vào một đồ vật, rồi một khung hình. Đậu xanh cho một cú đập, vải ướt hai khung sau đó.",
      "Bir malzemeye dokun, sonra bir çerçeveye. Bir vuruş için karpuz, iki vuruş sonra ıslak bir çuval.",
      "Ketuk prop, lalu bingkai. Melon untuk menggosok, kain basah dua frame kemudian.",
      "點道具試聽，再點畫格。西瓜配腳印，晚兩格抖溼布。",
      "Нажмите на реквизит, затем на кадр. Диня за ступеньку, мокрый тряп через два кадра.",
      "Tocca un oggetto, quindi un fotogramma. Melone per un calpestio, straccio bagnato due fotogrammi dopo.",
    ],
    extra: [
      '足印、浪花、断枝、叶片、气流是动作点。拖动画格移位，点同一道具的画格可擦除。两行可以叠声。',
      'Foot, spray, twig, leaf and breeze mark cues. Drag to move, tap the same prop to erase. Layer two tracks.',
      '足跡・水・枝・葉・風が合図。ドラッグで移動、同じ道具で消す。2段で音を重ねよう。',
      '발·물·가지·잎·바람에 맞춰요. 끌어 옮기고 같은 도구로 지워요. 두 줄로 겹쳐요.',
      'Pied, eau, branche, feuille et vent donnent les repères. Glissez pour déplacer, même objet pour effacer. Deux pistes.',
      'Fuß, Wasser, Zweig, Blatt und Wind markieren Einsätze. Ziehen versetzt, dasselbe Objekt löscht. Zwei Spuren.',
      'Pie, agua, rama, hoja y viento son pistas. Arrastra para mover, toca con el mismo objeto para borrar. Dos pistas.',
      'Pé, água, galho, folha e vento marcam ações. Arraste para mover e repita o objeto para apagar. Duas faixas.',
      "Chân, nước, cành cây, lá và gió là dấu hiệu. Kéo để di chuyển, nhấn vào cùng một đồ vật để xóa. Lớp hai đoạn.",
      "Ayaklar, püskürtme, dal, yaprak ve rüzgar işaretleri. Hareket etmek için çek, silmek için aynı malzemeye dokun. İki parçaya ayır.",
      "Kaki, semprotan, ranting, daun dan angin tanda tanda. Seret untuk bergerak, tekan prop yang sama untuk menghapus. Layer dua trek.",
      "足印、浪花、斷枝、葉片、氣流是動作點。拖曳畫格移位，點同一道具的畫格可擦除。兩行可以疊聲。",
      "Нога, спрей, ветка, лист и ветер маркировать подсказки. Перетащите, чтобы двигаться, нажмите на тот же реквизит, чтобы удалить. Слои двух треков.",
      "Piede, spruzzo, ramoscello, foglia e brezza marcano i segnali. Trascinare per spostare, toccare lo stesso prop per cancellare. Layer due tracce.",
    ],
    rules: [
      '放映按质感和时机评星。跟录时看红线点道具，盲放时点画面揭晓。',
      'Play rates timing and texture. Several mixes work. Blind play hides props until you tap.',
      '再生で質感とタイミングを採点。複数の組み合わせが有効。目隠し再生はタップで公開。',
      '재생 시 타이밍과 질감을 봐요. 여러 조합이 가능해요. 가리기는 화면을 눌러 공개해요.',
      'Le timing et la texture comptent. Plusieurs mix possibles. Touchez pour révéler les objets cachés.',
      'Zeitpunkt und Klang zählen. Mehrere Lösungen. Beim Blindspiel tippen zum Aufdecken.',
      'Se valora el tiempo y la textura. Varias mezclas sirven. Toca para revelar los objetos ocultos.',
      'Valem tempo e textura. Há várias soluções. Toque para revelar os objetos escondidos.',
      "Tốc độ chơi, thời gian và kết cấu. Một vài hỗn hợp có tác dụng. Bị mù sẽ giấu đồ chơi cho đến khi bạn gõ.",
      "Oyun hızı, zamanlama ve doku. Birkaç karışım işe yarar. Kör oyunda, dokuncaya kadar malzemeler gizlenir.",
      "Mainkan tingkat waktu dan tekstur. Beberapa campuran bekerja. Blind play menyembunyikan props sampai kau menekan.",
      "放映按質感和時機評星。跟錄時看紅線點道具，盲放時點畫面揭曉。",
      "Играть цены времени и текстуры. Несколько смесей работают. Слепая игра скрывает реквизит, пока вы не нажмете.",
      "Gioca tempi e texture. Diversi mix funzionano. Blind play nasconde gli oggetti di scena fino a quando non tocchi.",
    ],
    blind: ['盲放', 'Blind', '目隠し', '가리기', 'Caché', 'Blind', 'Oculto', 'Oculto', "Mất thị giác", "Kör", "Blind play", "盲放", "Слепой", "Cieco"],
    sound: ['有声', 'Sound', '音あり', '소리', 'Son', 'Ton', 'Sonido', 'Som', "Âm thanh", "Ses", "Suara", "有聲", "Звук", "Audio"],
    mute: ['静音', 'Muted', '消音', '음소거', 'Muet', 'Stumm', 'Silencio', 'Mudo', "Đóng tiếng", "Sessiz", "Dimatikan", "靜音", "Выключен", "Silenziato"],
    show: [
      '点画面揭晓道具',
      'Tap to reveal the props',
      'タップして道具を見る',
      '눌러서 도구 공개',
      'Touchez pour révéler',
      'Zum Aufdecken tippen',
      'Toca para revelar',
      'Toque para revelar',
      "Nhấn để hiển thị các đồ vật",
      "Resimleri göstermek için dokun",
      "Tap untuk mengungkapkan prop",
      "點畫面揭曉道具",
      "Нажмите, чтобы раскрыть реквизит",
      "Toccare per rivelare gli oggetti di scena",
    ],
    swap: [
      '检查红色的动作点，试试换个道具或移动一格。',
      'Check the red cues. Swap a prop or move it by one frame.',
      '赤い合図の道具やタイミングを変えてみよう。',
      '빨간 표시의 도구나 타이밍을 바꿔 보세요.',
      'Vérifiez les repères rouges. Changez d’objet ou décalez-le.',
      'Prüfe rote Stellen. Wechsle das Objekt oder verschiebe es.',
      'Cambia el objeto o mueve un cuadro en los puntos rojos.',
      'Troque o objeto ou mova um quadro nos pontos vermelhos.',
      "Kiểm tra những dấu hiệu đỏ. Thay thế một đồ vật hoặc di chuyển nó một khung.",
      "Kırmızı işaretlere bak. Bir malzemeyi değiştir veya bir kare kadar hareket et.",
      "Periksa tanda merah. Tukar prop atau pindahkan satu frame.",
      "檢查紅色的動作點，試試換個道具或移動一格。",
      "Проверьте красные знаки. Обменять реквизит или переместить его на один кадр.",
      "Controlla i segnali rossi. Scambia un oggetto o spostalo di un fotogramma.",
    ],
    heavy: ['重脚步', 'Stomp', '重い足', '쿵쿵', 'Pas lourd', 'Stampfen', 'Pisotón', 'Pisada', "Đập", "Adım adım", "Langkah keras", "重腳步", "Стомп", "Fate passi forti"],
    light: ['轻脚步', 'Tiptoe', '軽い足', '살금살금', 'Pas léger', 'Trippeln', 'Puntillas', 'Passo leve', "Đầu ngón chân", "Parmak uçlu", "Perlahan-lahan", "輕腳步", "Типто", "Punta"],
    depth: [
      '第一行近声，第二行远声。点动作小图可逐格试听，拖到另一行改变远近。',
      'Near on top, distant below. Tap a cue to listen. Drag between tracks to change depth.',
      '上は近く、下は遠く。合図で試聴、段を移して距離変更。',
      '위는 가까이, 아래는 멀리. 표시를 눌러 듣고 줄을 옮겨 거리를 조절해요.',
      'Proche en haut, loin en bas. Touchez pour écouter et changez de piste pour la distance.',
      'Oben nah, unten fern. Einsatz antippen zum Hören, für Abstand Spur wechseln.',
      'Cerca arriba, lejos abajo. Toca para oír y arrastra entre pistas.',
      'Perto em cima, longe embaixo. Toque para ouvir e arraste entre faixas.',
      "Gần trên, xa dưới. Nhấn vào một dấu hiệu để nghe. Kéo giữa các kênh để thay đổi độ sâu.",
      "Yukarıda yakın, aşağıda uzak. Dinlemek için bir işarete dokun. Derinliği değiştirmek için parçalar arasında sürükle.",
      "Dekat di atas, jauh di bawah. Tekan tanda untuk mendengarkan. Seret antara trek untuk mengubah kedalaman.",
      "第一行近聲，第二行遠聲。點動作小圖可逐格試聽，拖到另一行改變遠近。",
      "Близко сверху, далеко снизу. Нажмите на подсказку, чтобы послушать. Перетаскивайте между треками, чтобы изменить глубину.",
      "Vicino in alto, lontano in basso. Toccare un segnale per ascoltare. Trascinare tra le tracce per cambiare la profondità.",
    ],
    record: ['跟录', 'Live', '実演', '실시간', 'Direct', 'Live', 'En vivo', 'Ao vivo', "Tầng", "Ağırlık", "Tingkat", "跟錄", "Живой", "Seguire"],
    live: [
      '倒数结束后，跟着红线点道具。已有声音会保留，第二次叠在远轨。',
      'After the count, tap props at the red line. Existing clips stay. Overdub on the far track.',
      '合図の後、赤線に合わせ道具を押そう。音がある所は下段へ。',
      '카운트 후 빨간 선에 맞춰 눌러요. 기존 소리 위에 먼 트랙으로 겹쳐요.',
      'Après le décompte, touchez les objets au trait rouge. Superposez sur la piste lointaine.',
      'Nach Countdown passend zur roten Linie tippen. Vorhandene Töne bleiben, neue kommen auf die Fernspur.',
      'Tras la cuenta, toca objetos al paso de la línea roja. Superpón en la pista lejana.',
      'Após a contagem, toque nos objetos na linha vermelha. Sobreponha na faixa distante.',
      "Sau khi đếm, nhấn vào đồ chơi ở đường đỏ. Các đoạn phim hiện có vẫn còn. Đánh dấu trên đường đi xa.",
      "Saymadan sonra, kırmızı çizgiye doğru malzemeleri atın. Mevcut klipler kalıyor. Uzaktaki parçayı çal.",
      "Setelah menghitung, tekan props di garis merah. Klip yang ada tetap ada. Overdub di trek jauh.",
      "倒數結束後，跟著紅線點道具。已有聲音會保留，第二次疊在遠軌。",
      "После подсчета, нажмите реплики на красной линии. Существующие клипы остаются. Овердаб на дальнем треке.",
      "Dopo il conteggio, toccare puntelli alla linea rossa. Le clip esistenti rimangono. Overdub sulla traccia lontana.",
    ],
    take: [
      '拟音已落到画格上。可拖动微调，或再跟录一层。',
      'Take placed. Drag to adjust or record another layer.',
      '録音完了。微調整か重ね録りを。',
      '녹음 완료. 끌어 조정하거나 덧녹음해요.',
      'Prise posée. Ajustez ou superposez une piste.',
      'Aufnahme fertig. Verschieben oder zweite Spur aufnehmen.',
      'Toma lista. Ajusta o graba otra capa.',
      'Gravação feita. Ajuste ou sobreponha outra camada.',
      "Đứng lên. Kéo để điều chỉnh hoặc ghi lại một lớp khác.",
      "Yerlerini al. Yeni bir katmanı düzenlemek veya kaydetmek için çekin.",
      "Berdirilah. Seret untuk mengatur atau merekam lapisan lain.",
      "擬音已落到畫格上。可拖曳微調，或再跟錄一層。",
      "Возьмите место. Перетащите, чтобы настроить или записать другой слой.",
      "Prendere posto. Trascinare per regolare o registrare un altro livello.",
    ],
    deep: ['双主角', 'Duet', '二人組', '두 주인공', 'Duo', 'Duo', 'Dúo', 'Dupla', "Hai nhân vật chính", "İkili", "Dua protagonis", "雙主角", "Дуэт", "Duetto"],
    deepGuide: [
      '两只恐龙相向而行。大龙配上轨 Ⅰ，幼崽配下轨 Ⅱ。照格内动作配音，两轨都要合拍。',
      'Match the big feet on track I and little feet on II. Follow the cues in each cell. Both tracks count.',
      '大きい恐竜は上段Ⅰ、子どもは下段Ⅱ。各コマの印を見て両方を合わせよう。',
      '큰 공룡은 위 Ⅰ, 아기는 아래 Ⅱ. 칸의 표시에 맞춰 두 줄 모두 소리를 넣어요.',
      'Grand dinosaure en haut I, petit en bas II. Suivez les indices des cases sur les deux pistes.',
      'Großer Dino auf Spur I, kleiner auf II. Folge den Zeichen in den Feldern beider Spuren.',
      'El grande en la pista I y el pequeño en la II. Sigue las marcas de ambas pistas.',
      'Grande na faixa I, pequeno na II. Siga as marcas nas duas faixas.',
      "Cùng với chân lớn trên đường đua I và chân nhỏ trên đường đua II. Theo dấu hiệu trong mỗi phòng. Cả hai đều tính.",
      "Büyük ayakların I. parçada, küçük ayakların II. parçada olduğunu birleştir. Her hücredeki işaretlere uy. Her iki yol da geçerli.",
      "Sesuai dengan kaki besar di trek I dan kaki kecil di II. Ikuti petunjuk di setiap sel. Kedua trek dihitung.",
      "兩隻恐龍相向而行。大龍配上軌 Ⅰ，幼崽配下軌 Ⅱ。照格內動作配音，兩軌都要合拍。",
      "Соответствуйте большие ноги на треке I и малые ноги на II. Следуйте указаниям в каждой клетке. Оба пути имеют значение.",
      "Abbina i piedi grandi sulla pista I e i piedini sulla II. Seguire gli indizi in ogni cella. Entrambe le tracce contano.",
    ],
    deepRules: [
      '跟录时点恐龙选声轨，绿虚线标出正在录的角色。可分两遍录，放映后红线停在首个错位。',
      'Tap a dinosaur to choose the live track. Green dashes show the actor. Try two passes. Playback stops on the first miss.',
      '恐竜をタップして録る段を選択。緑の破線が目印。二度に分けて録音でき、最初のずれで停止。',
      '공룡을 눌러 녹음할 줄을 정해요. 초록 점선이 선택을 보여요. 두 번 나눠 녹음해요.',
      'Touchez un dinosaure pour enregistrer sa piste soulignée en vert. Deux prises possibles. Retour au premier écart.',
      'Dino antippen, um die grün markierte Spur aufzunehmen. Zwei Durchgänge möglich. Halt beim ersten Fehler.',
      'Toca un dinosaurio para grabar su pista verde. Haz dos pasadas. Se marca el primer fallo.',
      'Toque no dinossauro para gravar a faixa verde. Faça duas tomadas. A linha marca o primeiro erro.',
      "Nhấn vào một con khủng long để chọn đoạn nhạc trực tiếp. Điểm xanh lá cây cho thấy diễn viên. Thử hai lần đi. Để lại một bình luận.",
      "Canlı parçayı seçmek için bir dinozoru seçin. Yeşil çizgiler oyuncuyu gösterir. İki kez dene. Oynatma ilk kaçırmada durdu.",
      "Tekan dinosaurus untuk memilih trek langsung. Garis hijau menunjukkan aktor. Coba dua kali. Playback berhenti pada miss pertama.",
      "跟錄時點恐龍選聲軌，綠虛線標出正在錄的角色。可分兩遍錄，放映後紅線停在首個錯位。",
      "Нажмите динозавра, чтобы выбрать живой трек. Зеленые тире показывают актёра. Попробуй два раза. Воспроизведение останавливается при первом промахе.",
      "Toccare un dinosauro per scegliere la traccia dal vivo. I trattini verdi mostrano l'attore. Prova due passaggi. La riproduzione si interrompe al primo errore.",
    ],
    zoom: [
      '放大后点上方整条时间尺，快速移到要改的七格。',
      'Zoom in, then tap the full ruler to move the seven-frame window.',
      '拡大後は目盛りで七コマの位置を変更。',
      '확대 후 눈금을 눌러 일곱 칸을 옮겨요.',
      'Touchez la règle pour déplacer les sept cases agrandies.',
      'Skala antippen, um sieben vergrößerte Bilder zu verschieben.',
      'Toca la regla para mover los siete cuadros ampliados.',
      'Toque na régua para mover os sete quadros ampliados.',
      "Phóng to, sau đó nhấn vào đường kẻ để di chuyển cửa sổ bảy khung.",
      "Yaklaştır, sonra yedi çerçeve penceresini hareket ettirmek için tam çizgiye dokun.",
      "Zum, lalu tap penentu penuh untuk memindahkan jendela tujuh frame.",
      "放大後點上方整條時間尺，快速移到要改的七格。",
      "Увеличьте масштаб, а затем нажмите на полную линейку, чтобы переместить окно с семью кадрами.",
      "Ingrandisci, quindi tocca il righello completo per spostare la finestra a sette fotogrammi.",
    ],
    pace: [
      '½ 可切换半速跟录和放映，声音本身保持原速。',
      '½ toggles slow recording and playback. Prop sounds stay intact.',
      '½で録音と再生を半速に。道具音はそのまま。',
      '½로 녹음·재생을 반속으로 바꿔요. 효과음은 그대로예요.',
      '½ ralentit la prise et le film, sans changer les sons.',
      '½ halbiert das Tempo, nicht den Klang.',
      '½ ralentiza película y toma sin alterar los sonidos.',
      '½ reduz a velocidade sem mudar os sons.',
      "½ chuyển đổi ghi âm chậm và chơi lại. Âm thanh của đồ chơi vẫn còn nguyên.",
      "½ yavaş kayıt ve oynatmayı değiştirir. Sesleri de bozulmadan kalmıştır.",
      "½ togol rekaman dan pemutaran lambat. Suara prop tetap utuh.",
      "½ 可切換半速跟錄和放映，聲音本身保持原速。",
      "½ переключает медленную запись и воспроизведение. Звуки реплики остаются нетронутыми.",
      "½ attiva o disattiva la registrazione lenta e la riproduzione. I suoni degli oggetti rimangono intatti.",
    ],
    tone: [
      '放好道具后点画面中的符号。＝原声，−轻敲，＋重拍。',
      'After placing a prop tap its badge. = natural, − light, + heavy.',
      '配置後に印を押す。＝通常、−軽く、＋強く。',
      '배치 후 기호를 눌러요. = 기본, − 약하게, + 강하게.',
      'Touchez le signe après la pose. = normal, − léger, + fort.',
      'Nach Platzierung Zeichen antippen. = normal, − sanft, + kräftig.',
      'Toca el signo al colocar. = normal, − suave, + fuerte.',
      'Toque no sinal. = normal, − leve, + forte.',
      "Sau khi đặt một đồ vật, nhấn vào biểu tượng của nó. = natural, − light, + heavy.",
      "Bir malzemeyi yerleştirdikten sonra, onun simgesini tıklayın. = doğal, − hafif, + ağır.",
      "Setelah meletakkan prop, tekan lencananya. = natural, − light, + heavy.",
      "放好道具後點畫面中的符號。＝原聲，−輕敲，＋重拍。",
      "После размещения реплики нажмите на ее значок. = естественный, − легкий, + тяжелый.",
      "Dopo aver posizionato un oggettivo, tocca il suo badge. = naturale, − leggero, + pesante.",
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
    const plan = (i, m) => {
      if (m === 2) {
        const near = plan(i, 0).map(([f, k]) => [f, k, 0]);
        const far = plan((7 * i + 1) % 24, 0).map(([f, k]) => [13 - f, k, 1]);
        if (!far.some(([f]) => near.some(([v]) => v === f))) far.push([near[0][0], 0, 1]);
        return [...near, ...far].sort((a, b) => a[0] - b[0]);
      }
      const cards = [
        [0, 1],
        [0, 0, 1],
        [0, 2, 3],
        [4, 0, 1, 4],
        [0, 3, 0, 1],
        [2, 0, 2, 0],
        [4, 2, 3, 1],
        [2, 3, 0, 1, 4],
      ];
      let list = cards[i % 8].slice();
      if (i >= 8 && i < 16) list.unshift(i % 2 ? 2 : 4);
      if (i >= 16) {
        list.unshift(i % 2 ? 3 : 4);
        list.push(i % 2 ? 2 : 0);
      }
      const start = [3, 1, 0][Math.floor(i / 8)];
      let f = start;
      return list.map((k, j) => {
        if (j) f += k === 1 || list.length >= 6 ? 2 : list.length < 4 ? 4 : 2 + ((i + j) % 2);
        return [f, k];
      });
    };
    const rank = (k, p, m) => {
      const a = [m ? [2, 4, 5] : [0, 2, 5], [1, 3], [5, 2, 0], [3, 4, 1], [4, 3]][k];
      return a.includes(p) ? (a[0] === p || (k === 2 && p === 2) || (k === 3 && p === 4) ? 1 : 0.78) : 0.2;
    };
    function judge(s) {
      const cues = plan(s.i, s.m),
        taken = new Set();
      const grades = cues.map(([f, k, lane]) => {
        let best = 0,
          id = -1;
        s.lanes.forEach((l, j) =>
          l.forEach((p, x) => {
            const slot = j * 14 + x;
            if (p < 0 || taken.has(slot) || (lane != null && lane !== j)) return;
            const v = rank(k, p, lane ?? s.m) * (x === f ? 1 : abs(x - f) === 1 ? 0.64 : 0);
            if (v > best) {
              best = v;
              id = slot;
            }
          }),
        );
        taken.add(id);
        return best;
      });
      const scores = [0, 1]
        .map(j => grades.filter((_, k) => cues[k][2] === j))
        .map(a => (a.length ? a.reduce((u, v) => u + v) / a.length : 1));
      const ratio =
        grades.reduce((a, b) => a + b) / grades.length -
        max(0, s.lanes.flat().filter(p => p !== -1).length - cues.length - 2) * 0.046;
      const score = ratio >= 0.86 ? 3 : ratio >= 0.64 ? 2 : ratio >= 0.42 ? 1 : 0;
      return {
        grades,
        ratio,
        scores,
        stars: min(score, min(...scores) < 0.39 ? 0 : min(...scores) < 0.72 ? 2 : 3),
      };
    }
    function windowStart(f) {
      return clamp(round(f) - 3, 0, 7);
    }
    function frameAt(x, head = 0, zoom = false) {
      return head + clamp(round((x - (zoom ? 58 : 37)) / (zoom ? 84 : 42)), 0, zoom ? 6 : 13);
    }
    function timbre(n) {
      return n === 1 ? [0.54, 1.16] : n === 2 ? [1.21, 0.84] : [1, 1];
    }
    return { plan, judge, rank, windowStart, frameAt, timbre };
  })();
  const app = (() => {
    const colors = ['#b2cc8a', '#8dc2bf', '#daa06c', '#d5b9cc', '#f4c876', '#b89070'];
    let audio,
      nodes = [];
    function quiet() {
      nodes.splice(0).forEach(n => {
        try {
          n.stop();
        } catch {}
      });
    }
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) quiet();
    });
    // Physical impact plus brief filtered noise. Each prop has its own material and attack.
    function hit(p, lane = 0, style = 0) {
      U.hit = p;
      U.pop = 1;
      U.lane = lane;
      request();
      if (book.silent) return;
      try {
        audio ??= new AudioContext();
        audio.resume().catch(() => {});
        const rate = audio.sampleRate,
          r = random(5654 + p),
          b = audio.createBuffer(1, Math.floor(rate * [0.34, 0.48, 0.2, 0.38, 0.43, 0.18][p]), rate);
        const d = b.getChannelData(0);
        let lo = 0,
          hi = 0,
          res = 0,
          last = 0;
        for (let i = 0; i < d.length; i++) {
          let s = i / rate,
            v = r() * 2 - 1;
          lo += (v - lo) * [0.044, 0.17, 0.11, 0.72, 0.076, 0.79][p];
          hi += (v - hi) * 0.048;
          if (r() < 0.0018) res = r();
          res *= 0.994;
          const tap = (start, h, k) =>
            s < start
              ? 0
              : Math.exp(-(s - start) * k) *
                sin((s - start) * (h + 48 * Math.exp(-(s - start) * 54)) * pi * 2);
          d[i] = clamp(
            [
              tap(0, 88, 14) * 0.72 + lo * Math.exp(-s * 26),
              (lo - hi) * (0.32 + res * 2.1) * Math.exp(-s * 6),
              tap(0, 480, 57) * 0.53 + tap(0.038, 355, 42) * 0.43 + lo * Math.exp(-s * 30),
              (lo - last) * (0.02 + res * 0.5) * sin((i * pi) / d.length),
              lo * sin((i * pi) / d.length) * 1.7,
              (lo - hi) * (0.8 * Math.exp(-s * 79) + (s > 0.046 ? 0.72 * Math.exp(-85 * (s - 0.046)) : 0)),
            ][p],
            -0.88,
            0.88,
          );
          last = lo;
        }
        const src = audio.createBufferSource();
        src.buffer = b;
        const [strength, pace] = M.timbre(style);
        src.playbackRate.value = pace;
        const gain = audio.createGain();
        gain.gain.value = strength * [0.72, 1.96, 0.85, 1.67, 0.74, 1.08][p] * (lane ? 0.42 : 1);
        src.connect(gain);
        gain.connect(audio.destination);
        nodes.push(src);
        src.onended = () => {
          nodes = nodes.filter(x => x !== src);
        };
        src.start();
      } catch {
        book.silent = true;
      }
    }
    function prop(x, y, p, z = 1, a = 0) {
      at(
        x,
        y,
        () => {
          if (!p) {
            ellipse(0, 2, 27, 24, mix(-10, -12, 12, 25, '#c1d888', '#83ae78'), ink, 2.4);
            for (let i = -1; i <= 1; i++)
              line(`M${i * 11} -19q${i * 18 + 3} 10 ${i * 4 - 4} 39`, '#52784e', 4.3);
            line('M-1 -19Q-5 -34 6 -32t2 5', ink, 2.9);
            line('M-18 -9l5 -5', white, 3.3);
          } else if (p === 1) {
            path('M-24 -26L12 -18Q6 2 27 13L2 24Q-8 13 -27 15Q-16 -5 -24 -26Z', '#97c8ce', ink, 2.2);
            line('M-16 -12q1 14 -5 22M4 -11q1 14 12 22M-22 10Q-6 8 6 18', '#548a93', 2);
            drop(27, -9, 0.85);
            drop(19, -21, 0.55);
          } else if (p === 2) {
            path('M-29 -6Q-14 -35 9 -14Q20 -24 28 -8L14 8Q-2 28 -26 16Z', '#bc7950', ink);
            ellipse(-8, -6, 20, 12, '#ffebc3', ink);
            ellipse(-8, -6, 12, 7, '#a87654', ink);
            line('M-19 11l6 3M2 9l5 -2', sand, 2);
          } else if (p === 3) {
            path('M-28 -22L6 -16L21 -25L27 18L14 25L-23 19Z', '#c7c5cd', ink);
            line('M-28 -22L-9 0L6 -16L12 19L21 -25M-23 19L-9 0L14 25', '#fffbe9', 3);
            shine(-18, -19, 0.8);
          } else if (p === 4) {
            path('M-30 19L-6 -5L7 7L-19 27Z', '#d2885d', ink);
            path('M-10 -7Q-2 -24 9 -27L25 -9L18 -11L25 0L8 11Z', '#edd1a1', ink);
            line('M-10 -5L6 12M-3 -10L7 -19M4 -4L12 -11M11 2L16 -3', ink, 2.3);
          } else {
            line('M-22 22L-4 1L-16 -14M-4 1L22 -22', '#75462a', 8);
            line('M-22 22L-4 1L-16 -14M-4 1L22 -22', '#d39257', 3.8);
            leaf(12, -13, 0.67, 1.3);
          }
        },
        a,
        z,
      );
    }
    function drop(x, y, z = 1) {
      at(x, y, () => path('M0 -12Q14 5 2 9Q-11 10 0 -12', '#91c2c8', ink, 1.6), 0.25, z);
    }
    function cue(x, y, k, z = 1) {
      at(
        x,
        y,
        () => {
          if (!k) {
            ellipse(-1, 4, 10, 8, ink, null);
            for (let j = -1; j <= 1; j++) dot(j * 8, -7 + abs(j) * 3, 3.2, ink);
          }
          if (k === 1) {
            drop(-5, 1, 0.86);
            drop(6, -4, 0.59);
          }
          if (k === 2) prop(0, 0, 5, 0.5);
          if (k === 3) leaf(-7, 10, 0.72, 0.51);
          if (k === 4) line('M-13 -4H6Q15 -6 8 -10M-8 2H10M-14 7H0', blue, 3);
        },
        0,
        z,
      );
    }
    function dino(x, y, z, f = 0, b = 0) {
      at(
        x,
        y,
        () => {
          const k = ['#9fbd80', '#8bc3b6', '#ecc172'][level % 3],
            darkK = ['#689062', '#579c8d', '#d48955'][level % 3];
          for (let j = 0; j < 5; j++)
            at(
              -99 + 21 * j,
              -36 - j * j * 4.35,
              () => path('M-13 0Q-3 -36 11 -1Z', darkK, ink, 2),
              -0.55,
              0.95,
            );
          at(17, -22, () => box(-16, -21, 36, 42, 13, darkK, ink, 2.8), 0, 1, 1 - f);
          path(
            'M-131 -55Q-84 -19 -64 -75C-51 -106 -40 -136 -10 -150C27 -172 65 -149 68 -117C105 -123 113 -79 94 -69Q76 -55 43 -58C54 -23 18 -8 -21 -14C-65 -13 -99 -22 -131 -55Z',
            mix(0, -130, 0, -10, k, darkK),
            ink,
            3.4,
          );
          path('M-6 -82Q15 -68 35 -61Q52 -29 2 -20Q-35 -21 -6 -82', '#f8dcab', null);
          line('M0 -54q11 5 25 4M-3 -40q8 4 25 4', '#b48a60', 2.1);
          at(
            -36,
            -23,
            () => {
              box(-17, -19, 39, 43, 14, k, ink, 3);
              line('M3 22l2 -5M13 20l1 -4', ink, 2);
            },
            0,
            1,
            1 + f,
          );
          path('M15 -67Q36 -45 48 -61Q57 -49 41 -45Q28 -40 12 -52', k, ink, 2.3);
          for (let j = 0; j < 3; j++) dot(-52 + j * 12, -55 - (j % 2) * 11, 4 + j, '#d1db9f');
          eye(19, -114, 8.2, b > 0.77);
          ellipse(5, -98, 12, 5, pink, null);
          dot(84, -102, 2.5, ink);
          line('M52 -89Q56 -77 70 -85', ink, 2.7);
          path('M39 -153L65 -141L70 -134L61 -128L11 -144Z', '#eb9e68', ink, 2.6);
          path('M-19 -152Q19 -194 47 -147L56 -140Q14 -157 -19 -152', '#d89252', ink, 2.7);
          line('M-1 -157l8 -4', white, 3);
        },
        0,
        z,
        z * (1 - 0.1 * b),
      );
    }
    const startCell = () => (!book.zoom ? 0 : U.busy ? M.windowStart(max(0, U.f)) : (U.head ?? 0));
    const frameX = i => (book.zoom ? 58 + 84 * (i - startCell()) : 37 + 42 * i);
    function film(f, blind) {
      const x = 111 + f * 31,
        events = M.plan(level, mode),
        ground = mode ? 194 : 191;
      box(9, 8, 602, 229, 22, '#f9f1dd', '#a58360', 3);
      for (let j = 0; j < 27; j++) for (let y of [16, 223]) box(21 + j * 21.5, y, 15, 7, 2, '#bd9b70', null);
      line('M25 195Q293 190 591 198', '#a98865', 2.6);
      let b = 0;
      for (let [time, k, lane] of events) {
        if (lane === 1) continue;
        let xx = time * 31 + 115,
          p = f - time;
        if (k === 0) b = max(b, 1 - abs(p) * 1.6);
        if (k === 1) {
          ellipse(xx - 29, 196, 58, 11, '#add2cf', ink, 1.7);
          if (abs(p) < 2)
            for (let j = 0; j < 5; j++) drop(xx - 75 + j * 20, 163 - 11 * sin(j) + 14 * p * p, 0.8);
        } else if (k === 2 || k === 3)
          prop(xx + 15, 180 - 21 * max(0, 1 - abs(p)), k === 2 ? 5 : 3, 0.54, p * 0.3);
        else if (k === 4) cue(xx - 8, 101, k, 1.7);
      }
      shadow(x, 197, 77, 11);
      if (mode === 2) {
        const kid = 528 - f * 32,
          pulse = events.find(([t, k, l]) => l === 1 && abs(t - f) < 0.56);
        line('M26 116Q313 112 587 116', '#ceaf7c', 1.8);
        shadow(kid, 116, 43, 5);
        at(kid, 112, () => dino(0, 0, 0.46, sin((f * pi) / 2) * 0.44, pulse ? 0.9 : 0), 0, -1, 1);
        if (pulse) cue(kid + 48, 96, pulse[1], 1.09);
        dino(x, 205, 0.54, sin((f * pi) / 2) * 0.53, b);
        if (!blind) {
          badge(43, 63, 'Ⅱ', S.track === 1 ? green : ink);
          badge(570, 172, 'Ⅰ', S.track === 0 ? green : ink);
          if (!U.busy || U.record) line(S.track ? 'M31 118H580' : 'M31 210H580', green, 2.5, [6, 6]);
        }
      } else dino(x, ground, mode ? 0.67 : 0.85, sin((f * pi) / 2) * 0.52, b);
      if (blind) {
        fitText(310, 373, t('show'), 29, 546);
        return;
      }
      if (U.record) {
        badge(47, 47, U.f < 0 ? Math.ceil(-U.f) : '●', red);
        if (U.f < 0) {
          circle(310, 120, 40, white, red, 3);
          label(310, 123, Math.ceil(-U.f), 43, red);
        }
      }
      if (U.pop > 0 && U.hit !== undefined) {
        const xx = x > 310 ? x - 136 : x + 122,
          yy = U.busy ? 84 - (1 - U.pop) * 18 : 132 - (1 - U.pop) * 12;
        at(
          xx,
          yy,
          () => {
            ellipse(0, 0, 39, 33, white, '#b99d72', 1.66);
            prop(0, 0, U.hit, 0.87, -0.1);
            for (let j = 0; j < 3; j++) at(0, 0, () => line('M0 -40v-11', ink, 2.6), j * 0.42 - 0.4);
          },
          0,
          U.lane ? 0.7 : 1,
          U.lane ? 0.7 : 1,
          min(1, U.pop * 2.1),
        );
      }
      if (!U.busy) {
        choice(224, 48, book.zoom, () => label(0, 0, book.zoom ? '1×' : '2×', 21), 76, 43);
        choice(314, 48, book.half, () => label(0, 0, '½', 25), 76, 43);
        const col = clamp(round(f), 0, 13),
          l = U.lane ?? 0;
        if (S.lanes[l][col] !== -1)
          choice(
            405,
            48,
            true,
            () => {
              prop(-20, 0, S.lanes[l][col], 0.38);
              label(13, 0, ['=', '−', '+'][S.style[l][col]], 24);
            },
            80,
            43,
          );
      }
      if (mode !== 2) fitText(f > 7 ? 95 : 529, 53, t(mode ? 'light' : 'heavy'), 21, 135);
      if (book.zoom) box(16 + 42 * startCell(), 243, 294, 40, 9, '#dfebcf', green, 2);
      for (let i = 0; i < 14; i++) {
        const X = 37 + i * 42,
          j = events.findIndex(e => e[0] === i);
        if (j >= 0 && mode !== 2) {
          circle(X, 264, 19, U.review ? (U.review[j] >= 0.75 ? '#c8e5b0' : '#f6b49f') : '#fae3a5', null);
          cue(X, 264, events[j][1], 1.08);
        } else label(X, 264, i + 1, 17, '#957b60');
      }
      for (let i = startCell(); i < startCell() + (book.zoom ? 7 : 14); i++) {
        const X = frameX(i),
          size = book.zoom ? 39 : 20;
        for (let l = 0; l < 2; l++) {
          let y = 313 + l * 57,
            p = S.lanes[l][i];
          box(
            X - size,
            y - 26,
            size * 2,
            53,
            8,
            p !== -1 ? colors[p] + '66' : l ? '#f5ebd7' : '#fff9ec',
            '#bca88e',
            1.7,
          );
          if (mode === 2) {
            const q = events.findIndex(e => e[0] === i && e[2] === l);
            if (q >= 0) {
              box(
                X - size + 1,
                y - 25,
                size * 2 - 2,
                50,
                9,
                U.review ? (U.review[q] >= 0.75 ? '#c8e5b0' : '#f6b49f') : '#f9e7b8',
                l ? blue : green,
                2,
              );
              if (p < 0) cue(X, y, events[q][1], 1.13);
              else cue(X + 10, y - 16, events[q][1], 0.57);
            }
          }
          if (p >= 0) {
            prop(X, y - 6, p, book.zoom ? 0.72 : l ? 0.46 : 0.56);
            if (S.style[l][i])
              badge(X + (book.zoom ? 28 : 12), y + 12, S.style[l][i] === 1 ? '−' : '+', blue);
            const r = random(348 + p);
            for (let j = 0; j < 15; j++) {
              let h = 2 + r() * [9, 6, 9, 7, 8, 9][p] * (p === 4 ? sin((j * pi) / 15) : 1 - j / 17);
              line(`M${X - 15 + j * 2} ${y + 17 - h / 2}v${h}`, ink, 1.55);
            }
          }
        }
      }
      const X = 37 + f * 42,
        needle = frameX(f);
      line('M' + X + ' 244V280', red, 2.4);
      if (needle >= 8 && needle < 612) line('M' + needle + ' 286V399', red, 2.4);
      dot(X, 241, 4, red);
      for (let j = 0; j < 6; j++)
        choice(
          67 + j * 97,
          469,
          j === S.p,
          () => {
            prop(0, 0, j, 1.17, U.hit === j ? -0.24 * (U.pop || 0) : 0);
          },
          87,
          102,
        );
      if (U.drag && U.drag.moved) {
        const d = U.drag,
          [lane, frame] = slot(d.x, d.y);
        if (d.y >= 280 && d.y <= 409) {
          const px = frameX(frame),
            py = 313 + 57 * lane;
          box(px - 20, py - 27, 40, 54, 8, null, green, 3);
          const action = events.find(v => v[0] === frame && (v[2] === undefined || v[2] === lane));
          choice(
            clamp(px, 97, 523),
            169,
            true,
            () => {
              prop(-47, 0, d.p, 0.88, -0.12);
              label(6, 1, (lane ? 'Ⅱ' : 'Ⅰ') + ' · ' + (frame + 1), 20);
              if (action) cue(57, 1, action[1], 1.5);
            },
            170,
            65,
          );
        } else prop(d.x, d.y - 36, d.p, 0.96, -0.18);
      }
    }
    function slot(x, y) {
      return [
        clamp(round((y - 313) / 57), 0, 1),
        M.frameAt(x, y < 284 ? 0 : startCell(), !!book.zoom && y >= 284),
      ];
    }
    function down(x, y) {
      if (!U.busy && !U.blind && y <= 82 && x >= 178 && x <= 449) {
        U.knob = true;
        const f = round(U.f ?? M.plan(level, mode)[0][0]),
          l = U.lane ?? 0;
        if (x < 269) {
          book.zoom = !book.zoom;
          U.head = M.windowStart(f);
          if (book.zoom) flash('zoom');
        } else if (x < 360) {
          book.half = !book.half;
          flash('pace');
        } else if (S.lanes[l][f] >= 0)
          mutate(() => {
            S.style[l][f] = (S.style[l][f] + 1) % 3;
            hit(S.lanes[l][f], l, S.style[l][f]);
            flash('tone');
          });
        return;
      }
      if (mode === 2 && y < 229 && !U.blind && (!U.busy || U.record)) {
        S.track = y < 118 ? 1 : 0;
        return;
      }
      if (U.record) {
        if (y < 409 || U.f < -0.45) return;
        const p = clamp(round((x - 67) / 97), 0, 5),
          f = clamp(round(U.f), 0, 13),
          l = mode === 2 ? S.track : S.lanes[0][f] === -1 ? 0 : 1;
        S.lanes[l][f] = p;
        S.style[l][f] = 0;
        S.p = p;
        hit(p, l);
        return;
      }
      if (U.blind) {
        quiet();
        U = {};
        return;
      }
      if (U.busy) return;
      let [l, f] = slot(x, y);
      if (y < 284) {
        U.f = f;
        U.head = M.windowStart(f);
        if (S.lanes.some(l => l[f] >= 0))
          S.lanes.forEach((l, j) => {
            if (l[f] >= 0) hit(l[f], j, S.style[j][f]);
          });
        return;
      }
      const palette = y >= 409,
        p = palette ? clamp(round((x - 67) / 97), 0, 5) : S.lanes[l][f];
      if (p >= 0) {
        hit(p, palette ? S.track || 0 : l);
        if (palette) S.p = p;
      }
      U.drag = { x, y, X: x, Y: y, l, f, p: palette || p >= 0 ? p : S.p, palette };
    }
    function move(x, y) {
      if (U.knob) return;
      const d = U.drag;
      if (!d) {
        if (!U.busy && y < 284) {
          U.f = slot(x, y)[1];
          U.head = M.windowStart(U.f);
        }
        return;
      }
      d.x = x;
      d.y = y;
      if (dist(x, y, d.X, d.Y) > 12) d.moved = true;
    }
    function up(x, y) {
      delete U.knob;
      let d = U.drag;
      if (!d) return;
      delete U.drag;
      const [l, f] = slot(x, y);
      if (y < 280 || y > 409) return;
      mutate(() => {
        const style = d.moved && !d.palette ? S.style[d.l][d.f] : 0;
        if (d.moved && !d.palette) S.lanes[d.l][d.f] = -1;
        const p = d.moved ? d.p : S.p;
        const erase = !d.moved && S.lanes[l][f] === p;
        S.lanes[l][f] = erase ? -1 : p;
        S.style[l][f] = style;
        U.f = f;
        U.review = null;
        if (!erase) hit(p, l, style);
      });
    }
    function record() {
      if (U.record) {
        quiet();
        U = {};
        commit();
        return;
      }
      if (U.busy) return;
      try {
        if (!book.silent) {
          audio ??= new AudioContext();
          audio.resume().catch(() => {});
        }
      } catch {
        book.silent = true;
      }
      quiet();
      remember();
      U = { busy: true, record: true, f: -3, prev: -1, base: clone(S.lanes) };
      commit();
    }
    function start(blind = false) {
      quiet();
      if (U.busy || U.blind) {
        U = {};
        request();
        refresh();
        return;
      }
      if (!book.silent)
        try {
          audio ??= new AudioContext();
          audio.resume().catch(() => {});
        } catch {
          book.silent = true;
        }
      U = { busy: true, blind, f: 0, prev: -1 };
      refresh();
      request();
    }
    function step(dt) {
      if (U.pop > 0) U.pop = max(0, U.pop - dt / 330);
      if (!U.busy) return U.pop > 0;
      U.f += dt / (U.record ? 440 : 231) / (book.half ? 2 : 1);
      if (U.record && U.f < 0) return true;
      if (U.f >= 14) {
        if (U.record) {
          U = { f: 13, head: 7 };
          commit();
          flash('take');
          return;
        }
        U.busy = false;
        U.f = 13;
        refresh();
        if (!U.blind) {
          let v = M.judge(S);
          U.review = v.grades;
          const j = v.grades.findIndex(g => g < 0.75);
          if (j >= 0) U.f = M.plan(level, mode)[j][0];
          U.head = M.windowStart(U.f);
          summary(v.stars, v.stars < 3 ? 'swap' : '', {
            more: () => {
              if (mode === 2)
                sheet.append(
                  element(
                    'p',
                    'Ⅰ  ' + round(v.scores[0] * 100) + '%    ·    Ⅱ  ' + round(v.scores[1] * 100) + '%',
                  ),
                );
              if (!v.stars) sheet.append(button(t('save'), () => keep()));
            },
          });
        }
        return;
      }
      if (U.prev !== Math.floor(U.f)) {
        U.prev = Math.floor(U.f);
        const tape = U.record ? U.base : S.lanes;
        tape.forEach((l, j) => {
          if (l[U.prev] >= 0) hit(l[U.prev], j, S.style[j][U.prev]);
        });
      }
      return true;
    }
    return {
      initial: (i, m) => ({
        ...base(i, m),
        track: 0,
        p: m === 1 ? 2 : 0,
        style: range(2, () => Array(14).fill(0)),
        lanes: range(2, () => range(14, () => -1)),
      }),
      valid: (s, i, m) =>
        validLevel(s, i, m) &&
        index(s.p, 6) &&
        s.lanes.length === 2 &&
        s.lanes.every(a => a.length === 14 && a.every(v => v === -1 || index(v, 6))),
      restore() {
        S.style ??= range(2, () => Array(14).fill(0));
      },
      help() {
        for (let k of ['zoom', 'pace', 'tone']) sheet.append(element('p', t(k)));
      },
      draw: () => film(max(0, U.f ?? M.plan(level, mode)[0][0]), U.blind),
      step,
      down,
      move,
      up,
      leave: quiet,
      status: () =>
        U.blind ? '?' : S.lanes.flat().filter(p => p >= 0).length + ' / ' + M.plan(level, mode).length,
      tip: () =>
        t(
          mode === 2 && !U.blind
            ? U.record
              ? 'deepRules'
              : U.review?.some(g => g < 0.75)
                ? 'swap'
                : 'deepGuide'
            : U.record
              ? 'live'
              : U.blind
                ? 'show'
                : U.review?.some(g => g < 0.75)
                  ? 'swap'
                  : mode
                    ? 'variant'
                    : level || S.lanes.flat().some(p => p >= 0)
                      ? 'depth'
                      : 'guide',
        ),
      tools: () => [
        [
          book.silent ? 'mute' : 'sound',
          () => {
            quiet();
            book.silent = !book.silent;
            if (!book.silent) hit(S.p);
            commit();
          },
        ],
        ['blind', () => start(true), U.blind, U.busy],
        ['record', record, U.record, (U.busy && !U.record) || U.blind],
        ['save', () => keep(), false, U.blind || U.busy],
      ],
      button: () => (U.busy ? 'stop' : U.blind ? 'show' : 'play'),
      go: () => start(false),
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
