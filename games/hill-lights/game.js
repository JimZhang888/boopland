/* Boopland · 下坡点亮夜市 */
(() => {
  'use strict';
  const slug = 'hill-lights',
    count = 30;
  const text = {
    title: [
      '下坡点亮夜市',
      'Downhill Lights',
      '坂道で灯す夜市',
      '내리막 야시장',
      'Le marché des lumières',
      'Licht für den Nachtmarkt',
      'Luces cuesta abajo',
      'Luzes na descida',
      "Xuống dốc thắp chợ đêm",
      "Gece pazarını aydınlat",
      "Nyalakan Pasar Malam",
      "下坡點亮夜市",
      "Огни ночного рынка",
      "Luci al mercato notturno",
    ],
    desc: [
      '白天借阳光拉车上坡，夜里放车发电，让烤箱和夜市灯火准时亮起。',
      'Use sunlight to haul carts uphill. Release them at night to power the oven and market lights on time.',
      '昼の太陽で車を坂の上へ。夜は下りながら発電し、オーブンと夜市を灯そう。',
      '낮에는 햇빛으로 수레를 끌어 올리고 밤에는 내려보내 오븐과 야시장에 전기를 공급해요.',
      'Montez les wagons au soleil. La nuit, leur descente alimente le four et les lampes du marché.',
      'Ziehe Wagen mit Sonnenkraft bergauf. Nachts versorgt ihre Talfahrt den Ofen und die Marktlichter mit Strom.',
      'Usa el sol para subir los carros. De noche suéltalos para encender el horno y las luces del mercado.',
      'Use o sol para puxar vagões ladeira acima. À noite, solte-os para acender o forno e o mercado.',
      "Dùng ánh sáng mặt trời để kéo xe lên đồi. Chúng được thả vào ban đêm để cung cấp điện cho lò nướng và đèn thị trường đúng giờ.",
      "Güneş ışığını arabaları tepeye çekmek için kullan. Geceleri fırın ve pazar ışıklarını zamanında çalıştırmak için onları serbest bırak.",
      "Gunakan cahaya matahari untuk menarik kereta ke atas bukit. Melepaskan mereka di malam hari untuk memasok listrik oven dan lampu pasar tepat waktu.",
      "白天借陽光拉車上坡，夜裡放車發電，讓烤箱和夜市燈火準時亮起。",
      "Используйте солнечный свет, чтобы поднимать тележки вверх. Выпустите их ночью, чтобы подключить печь и свет рынка вовремя.",
      "Usa la luce del sole per trasportare i carrelli in salita. Rilasciarli di notte per alimentare il forno e le luci del mercato in tempo.",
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
      '长夜',
      'Long night',
      '長い夜',
      '긴 밤',
      'Nuit longue',
      'Lange Nacht',
      'Noche larga',
      'Noite longa',
      "Đêm dài",
      "Uzun gece",
      "Malam yang panjang",
      "長夜",
      "Долгая ночь",
      "Una lunga notte",
    ],
    variant: [
      '额外的售票高峰从天亮持续到七个时段后，算准中间那束阳光。',
      'Plan seven shifts with an extra burst of sunlight in the middle.',
      '七つの時間帯。途中の日差しを活用しよう。',
      '일곱 시간대. 중간의 추가 햇빛을 활용해요.',
      'Sept périodes et une éclaircie au milieu.',
      'Sieben Schichten mit Sonne zwischendurch.',
      'Siete turnos con sol extra a mitad.',
      'Sete turnos com sol extra no meio.',
      "Kế hoạch 7 ca với một đợt ánh sáng mặt trời ở giữa.",
      "Yedi vardiya planlayın ve ortasında bir güneş ışığı fırtınası olsun.",
      "Rencanakan tujuh shift dengan ledakan tambahan cahaya matahari di tengah.",
      "額外的售票高峰從天亮持續到七個時段後，算準中間那束陽光。",
      "Планируйте семь смен с дополнительным вспышкой солнечного света в середине.",
      "Pianifica sette turni con un'esplosione di luce solare extra nel mezzo.",
    ],
    guide: [
      '点每条轨道的停靠站。先让一辆满车下到半山，另一辆留在山顶。',
      'Tap a stop on each track. Move one full cart halfway down. Leave the other at the top.',
      '各線の駅を選択。満員の一台を中腹へ、もう一台は頂上に残そう。',
      '각 선로의 역을 눌러요. 만원차 한 대는 중간으로, 한 대는 꼭대기에 둬요.',
      'Choisissez une gare par piste. Un wagon plein à mi-pente, l’autre en haut.',
      'Pro Strecke eine Station antippen. Einen vollen Wagen zur Mitte, den anderen oben lassen.',
      'Toca una parada por vía. Baja un carro lleno a mitad y deja el otro arriba.',
      'Toque em uma estação por trilho. Desça um carro cheio até a metade e deixe outro no alto.',
      "Nhấn vào một điểm dừng trên mỗi đoạn. Đưa một chiếc xe đầy xuống nửa đường. Để cái kia ở trên đỉnh.",
      "Her bir parçada bir durağa dokun. Bir dolu arabayı yarıya kadar aşağıya taşı. Diğerini üstte bırak.",
      "Tekan menghentikan pada setiap trek. Pergi satu kereta penuh setengah jalan ke bawah. Tinggalkan yang lain di atas.",
      "點每條軌道的停靠站。先讓一輛滿車下到半山，另一輛留在山頂。",
      "Нажмите на остановку на каждой дорожке. Переместите одну полную тележку наполовину вниз. Оставить другой на вершине.",
      "Tocca una fermata su ogni traccia. Muovi un carrello pieno a metà strada. Lasciate l'altro in cima.",
    ],
    extra: [
      '下坡每段满车发 3、空车发 1。上坡满车花 5、空车花 4。停在半山接客，到山脚下客。',
      'Down per step gives 3 full or 1 empty. Up costs 5 full or 4 empty. Stop midway to board. Unload at the foot.',
      '下り一駅は満員3、空1。上りは満員5、空4消費。中腹停車で乗車、麓で降車。',
      '내리막 한 칸은 만원 3, 빈차 1 생산. 오르막은 만원 5, 빈차 4 소비. 중간 정차 때 승차, 아래서 하차.',
      'Par section, descendre donne 3 plein ou 1 vide. Monter coûte 5 plein ou 4 vide. Arrêt au milieu pour charger, en bas pour vider.',
      'Abwärts je Abschnitt voll 3, leer 1. Aufwärts kostet voll 5, leer 4. Mitte zum Einsteigen, unten aussteigen.',
      'Por tramo, bajar da 3 lleno o 1 vacío. Subir cuesta 5 lleno o 4 vacío. Recoge en medio y descarga abajo.',
      'Por trecho, descer dá 3 cheio ou 1 vazio. Subir custa 5 cheio ou 4 vazio. Embarque no meio e desembarque embaixo.',
      "Thấp hơn mỗi bước cho 3 đầy hoặc 1 trống. Tăng giá 5 đầy hoặc 4 trống. Dừng lại giữa đường lên tàu. Bỏ súng xuống chân.",
      "Adım başına aşağı 3 tam veya 1 boş verir. 5 dolu ya da 4 boş. Gemiye binmek için ortada dur. Ayakta boşalt.",
      "Turun per langkah memberikan 3 penuh atau 1 kosong. Up biaya 5 penuh atau 4 kosong. Berhenti di tengah jalan ke kapal. Buang di kaki.",
      "下坡每段滿車發 3、空車發 1。上坡滿車花 5、空車花 4。停在半山接客，到山腳下客。",
      "Вниз за шаг дает 3 полных или 1 пустой. Стоимость 5 полных или 4 пустых. Остановиться на полпути к борту. Разгрузка в месте ступни.",
      "Giù per passo dà 3 pieno o 1 vuoto. Fino a costi 5 pieni o 4 vuoti. Fermati a metà strada per salire a bordo. Scaricare al piede.",
    ],
    rules: [
      '上方预报每轮太阳能和用电量，多余的电不能留到下一轮。每轮供电后，送客最多且浪费最少得三星。',
      'Top forecast shows solar and demand. Surplus is lost each shift. Power all shifts, deliver most passengers and waste least for three stars.',
      '上は太陽光と需要。余りは消えます。全時間帯に給電し、乗客最多で余り最少なら星三つ。',
      '위에 햇빛과 수요가 보여요. 남는 전력은 사라져요. 모든 시간에 공급하고 승객 최대, 낭비 최소면 별 셋.',
      'En haut, soleil et demande. Surplus perdu à chaque tour. Tout alimenter, maximum de passagers et minimum de pertes pour trois étoiles.',
      'Oben Sonne und Bedarf. Überschuss verfällt. Für drei Sterne alle versorgen, die meisten Fahrgäste und kleinste Verluste.',
      'Arriba sol y demanda. El excedente se pierde. Abastece todo, lleva más pasajeros y desperdicia menos para tres estrellas.',
      'No alto, sol e consumo. Excesso se perde. Abasteça tudo, leve mais passageiros e desperdice menos para três estrelas.',
      "Dự báo trên cho thấy năng lượng mặt trời và nhu cầu. Thiếu hụt bị mất mỗi ca. Đưa điện cho tất cả các ca, vận chuyển nhiều hành khách nhất và tiêu thụ ít nhất để có 3 sao.",
      "En yüksek tahmin güneş ve talep gösteriyor. Her vardiyada fazlası kaybedilir. Tüm vardiyaları güçlendir, en çok yolcuyu taşı ve üç yıldız için en az atık üret.",
      "Top ramalan menunjukkan surya dan permintaan. Surplus hilang setiap shift. Daya semua shift, memberikan penumpang yang paling dan limbah paling sedikit untuk tiga bintang.",
      "上方預報每輪太陽能和用電量，多餘的電不能留到下一輪。每輪供電後，送客最多且浪費最少得三星。",
      "Верхний прогноз показывает солнечную энергию и спрос. Избыток теряется каждую смену. Мощность все смены, доставить наибольшее количество пассажиров и отходов наименее для трех звезд.",
      "La previsione superiore mostra il solare e la domanda. Il surplus viene perso ad ogni turno. Potenzia tutti i turni, consegna il maggior numero di passeggeri e spreca il minimo per tre stelle.",
    ],
    dispatch: ['发车', 'Dispatch', '発車', '출발', 'Départ', 'Abfahrt', 'Salida', 'Partida', "Gửi", "Gönder", "Jadwal", "發車", "Диспетчер", "Spedizione"],
    short: [
      '还缺电。再放一辆车，或撤销上轮。',
      'Not enough power. Lower another cart or undo a shift.',
      '電力不足。もう一台下げるか一手戻そう。',
      '전력이 부족해요. 더 내리거나 한 수 물러나요.',
      'Insuffisant. Descendez un wagon ou annulez un tour.',
      'Strom fehlt. Noch einen senken oder zurück.',
      'Falta energía. Baja otro carro o deshaz.',
      'Falta energia. Desça outro carro ou desfaça.',
      "Không đủ điện. Bỏ xe xuống hoặc hủy một chuyến đi.",
      "Yeterince güç yok. Bir araba daha indir ya da bir değişimi iptal et.",
      "Tak cukup daya. Turunkan kargo lain atau batalkan shift.",
      "還缺電。再放一輛車，或復原上輪。",
      "Недостаточно мощности. Опустить другую тележку или отменить смену.",
      "Non abbastanza potenza. Abbassare un altro carrello o annullare un cambio.",
    ],
    dead: [
      '剩余车位无法应付高峰。撤销发车，留更多车在山上。',
      'Insufficient height for the peak. Undo and keep more carts uphill.',
      '次の山に備えて戻し、車を上に残そう。',
      '고비를 넘기기 어려워요. 되돌려 차를 위에 남겨요.',
      'Pic impossible. Annulez et gardez plus de wagons en haut.',
      'Spitze nicht erreichbar. Zurück und mehr Wagen oben lassen.',
      'Pico imposible. Deshaz y deja carros arriba.',
      'Pico impossível. Desfaça e deixe mais carros no alto.',
      "Không đủ cao cho đỉnh núi. Hãy hủy và giữ xe lên núi.",
      "Tepe için yeterli yükseklik yok. Geri alın ve daha fazla arabayı tepeye bırakın.",
      "Tingginya tidak cukup untuk puncak. Batalkan dan tetapkan lebih banyak kereta ke atas.",
      "剩餘車位無法應付高峰。復原發車，留更多車在山上。",
      "Недостаточная высота для пике. Отменить и сохранить больше тележек вверх.",
      "Altezza insufficiente per il picco. Annullare e mantenere più carrelli in salita.",
    ],
    loss: ['余电', 'Surplus', '余り', '남음', 'Surplus', 'Übrig', 'Sobra', 'Sobra', "Dư", "Fazla", "Listrik", "餘電", "Излишки", "Eccedenza"],
    people: ['送客', 'Riders', '乗客', '승객', 'Clients', 'Gäste', 'Viajeros', 'Pessoas', "Kỵ sĩ", "Biniciler", "Penumpang", "送客", "Райдеры", "Cavalieri"],
    ready: [
      '点站台，上坡储能，下坡发电。',
      'Tap stops. Go up to store, down to generate.',
      '駅を選択。上って蓄え、下って発電。',
      '역을 눌러 올라가 저장하고 내려가 발전해요.',
      'Touchez les arrêts. Montez pour stocker, descendez pour produire.',
      'Halte antippen. Aufwärts speichern, abwärts erzeugen.',
      'Toca paradas. Sube para almacenar, baja para generar.',
      'Toque nas paradas. Suba para guardar, desça para gerar.',
      "Đầu bơm dừng. Lên để lưu trữ, xuống để tạo ra.",
      "Tap durdu. Depoya doğru yukarı, üretime doğru aşağı.",
      "Tap berhenti. Pergi ke atas untuk menyimpan, ke bawah untuk menghasilkan.",
      "點站臺，上坡儲能，下坡發電。",
      "Насос останавливается. Вверх, чтобы хранить, вниз, чтобы генерировать.",
      "Tap si ferma. Vai su per memorizzare, giù per generare.",
    ],
    deep: [
      '赶末班',
      'Last ride',
      '終便',
      '막차',
      'Dernier trajet',
      'Letzte Fahrt',
      'Último viaje',
      'Última viagem',
      "Chuyến cuối cùng",
      "Son yolculuk",
      "Perjalanan terakhir",
      "趕末班",
      "Последняя поездка",
      "L'ultima corsa",
    ],
    deepGuide: [
      '绿号是本轮唯一能在半山接客的轨道。红号的满车必须在这轮下到山脚。',
      'Only the green track can board midway this turn. The red track must bring a full cart to the foot.',
      'この回は緑の線だけ中腹で乗車可。赤の線は満員で麓へ。',
      '이번에는 초록 선만 중간에서 태워요. 빨간 선은 만원차가 아래로 와야 해요.',
      'Seule la voie verte embarque au milieu. La rouge doit amener un wagon plein en bas.',
      'Nur Grün nimmt mittig Gäste auf. Rot muss voll nach unten fahren.',
      'Solo la vía verde recoge a mitad. La roja debe bajar llena hasta el pie.',
      'Só o trilho verde embarca no meio. O vermelho precisa chegar cheio embaixo.',
      "Chỉ có đường xanh mới được lên tàu giữa vòng này. Đường đỏ phải mang một chiếc xe đầy đến chân.",
      "Bu dönüşün ortasında sadece yeşil şeritle gidebilirsin. Kırmızı yol, ayağa tam bir araba getirmelidir.",
      "Hanya jalur hijau bisa naik di tengah-tengah putaran ini. Jalur merah harus membawa sebuah kereta penuh ke kaki.",
      "綠號是本輪唯一能在半山接客的軌道。紅號的滿車必須在這輪下到山腳。",
      "Только зеленый путь может подняться на борт в середине этого поворота. Красный след должен принести полную тележку к ноге.",
      "Solo la pista verde può salire a metà di questo turno. La pista rossa deve portare un carrello pieno al piede.",
    ],
    deepRules: [
      '先看后面几轮的红号，提前接人。空车经过关闭的半山站不会上客。每轮仍要供足电。',
      'Plan for later red arrivals. Empty carts do not board at closed stops. Keep all lamps powered.',
      '先の赤を見て準備。閉じた中腹駅では乗れません。毎回の電力も確保。',
      '다음 빨간 번호에 맞춰 미리 태워요. 닫힌 역에서는 못 태워요. 전력도 맞춰요.',
      'Anticipez les arrivées rouges. Pas de montée aux arrêts fermés. Alimentez chaque tour.',
      'Spätere rote Termine vorbereiten. Geschlossene Halte nehmen niemanden auf. Strombedarf erfüllen.',
      'Anticipa las llegadas rojas. En paradas cerradas no suben pasajeros. Cubre la demanda.',
      'Prepare chegadas vermelhas. Ninguém embarca em estações fechadas. Atenda ao consumo.',
      "Kế hoạch cho những người đỏ tới sau. Xe rỗng không được lên xe ở các trạm dừng đóng cửa. Giữ mọi đèn sáng.",
      "Daha sonraki kırmızı gelmeleri planla. Boş arabalar kapalı duraklar üzerinde binmez. Tüm lambaları çalıştırın.",
      "Berencana untuk datangnya Red nanti. Kereta kosong tidak naik di perhentian tertutup. Jaga semua lampunya menyala.",
      "先看後面幾輪的紅號，提前接人。空車經過關閉的半山站不會上客。每輪仍要供足電。",
      "Планируйте прибытие красных позже. Порожние тележки не поднимаются на закрытых остановках. Все лампы должны быть включены.",
      "Pianificare per gli arrivi successivi rossi. I carrelli vuoti non salgono alle fermate chiuse. Mantenere tutte le lampade accese.",
    ],
    missBus: [
      '红号需要满车到站。若是空车，撤回到同号码绿灯时接人。',
      'Red needs a full arrival. If empty, undo to its green turn and board.',
      '赤は満員で到着。空なら同じ番号の緑の回へ戻り乗車。',
      '빨간 번호는 만원차 도착. 비었다면 같은 번호의 초록 차례로 돌아가 태워요.',
      'Arrivée pleine en rouge. À vide, revenez au vert du même numéro.',
      'Rot braucht volle Ankunft. Bei leerem Wagen zurück zur grünen Runde.',
      'El rojo debe llegar lleno. Si está vacío, vuelve al verde de ese número.',
      'Vermelho deve chegar cheio. Se vazio, volte ao verde do mesmo número.',
      "Red cần một đội quân đầy đủ. Nếu trống, hủy đến màu xanh lá cây và bàn.",
      "Red'in tam bir gelişine ihtiyacı var. Eğer boşsa, yeşil döngüye geri dön ve tahtası.",
      "Red butuh kedatangan penuh. Jika kosong, batalkan ke putaran hijau dan papan.",
      "紅號需要滿車到站。若是空車，撤回到同號碼綠燈時接人。",
      "Красный должен прибыть полностью. Если пустая, отменить до его зеленый поворот и доски.",
      "Rosso ha bisogno di un arrivo completo. Se vuoto, annullare al suo turno verde e tavola.",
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
    const positions = range(27, j => [j % 3, Math.floor(j / 3) % 3, Math.floor(j / 9)]);
    const height = n => n % 3,
      full = n => n > 2;
    function ride(car, end, open = true) {
      const delta = height(car) - end;
      const give = delta > 0 ? delta * (full(car) ? 3 : 1) : 0;
      const cost = delta < 0 ? -delta * (full(car) ? 5 : 4) : 0;
      const get = open && end === 1 && delta !== 0 && !full(car);
      return {
        give,
        cost,
        boarded: get,
        next: delta === 0 ? car : end === 0 ? 0 : end + 3 * Number(full(car) || get),
        passengers: end === 0 && delta > 0 && full(car) ? 1 : 0,
      };
    }
    function dispatch(cars, to, sun, load, platform = -1, drop = -1) {
      const trips = cars.map((n, j) => ride(n, to[j], platform === -1 || platform === j));
      const sum = k => trips.reduce((a, b) => a + b[k], 0);
      const supply = sun + sum('give'),
        cost = sum('cost');
      return {
        trips,
        served: drop === -1 || trips[drop].passengers > 0,
        cars: trips.map(t => t.next),
        supply,
        cost,
        spare: supply - load - cost,
        passengers: sum('passengers'),
      };
    }
    function solve(d, cars = d.start, t = 0) {
      const cache = new Map();
      function step(cars, t) {
        if (t >= d.rounds.length) return { spare: 0, passengers: 0, path: [] };
        const key = cars.join('') + '-' + t;
        if (cache.has(key)) return cache.get(key);
        let best = null;
        const [sun, load] = d.rounds[t];
        for (let moves of positions) {
          let p = dispatch(cars, moves, ...d.rounds[t]);
          if (p.spare < 0 || !p.served) continue;
          const sub = step(p.cars, t + 1);
          if (!sub) continue;
          let r = {
            spare: sub.spare + p.spare,
            passengers: sub.passengers + p.passengers,
            path: [moves, ...sub.path],
          };
          if (
            !best ||
            r.passengers > best.passengers ||
            (r.passengers === best.passengers && r.spare < best.spare)
          )
            best = r;
        }
        cache.set(key, best);
        return best;
      }
      return step(cars, t);
    }
    const special = [];
    function commuter(i) {
      if (special[i]) return special[i];
      const r = random(i * 537493 + 778),
        pick = n => Math.floor(r() * n);
      for (let z = 0; z < 120; z++) {
        const start = [5, pick(2) ? 4 : 2, pick(2) ? 0 : 2];
        const rounds = [
          [6 + pick(4), 0],
          [6 + pick(4), 1],
          [0, 1 + pick(3)],
          [6 + pick(4), 1],
          [0, 2 + pick(3)],
          [0, 1 + pick(3)],
        ].map(v => v.concat([pick(3), -1]));
        const d = { start, rounds };
        const ref = solve(d);
        if (!ref || ref.passengers < 3) continue;
        let cars = start,
          deadline = 0,
          hops = 0;
        ref.path.forEach((moves, t) => {
          const v = dispatch(cars, moves, ...rounds[t]);
          cars = v.cars;
          hops += v.trips.filter(f => f.boarded).length;
          const delivered = v.trips.map((f, j) => (f.passengers ? j : -1)).filter(j => j >= 0);
          if (t >= 2 && delivered.length) {
            rounds[t][3] = delivered[pick(delivered.length)];
            deadline++;
          }
        });
        if (deadline < 2 || hops < 2) continue;
        const exact = solve(d);
        if (exact) return (special[i] = { ...d, par: exact.passengers, spare: exact.spare });
      }
      throw Error('No commuter schedule');
    }
    function plan(i, m) {
      if (m === 2) return commuter(i);
      let r = random(7876 + 71513 * i + 583111 * m),
        rand = n => Math.floor(r() * n);
      for (let tries = 0; tries < 90; tries++) {
        const start = !i && !m ? [5, 5, 0] : [rand(2) ? 5 : 4, rand(2) ? 4 : 0, rand(2) ? 2 : 0];
        const rounds =
          !i && !m
            ? [
                [0, 3],
                [0, 9],
              ]
            : [
                [6 + rand(4), rand(2)],
                [7 + rand(4), 1],
                [0, 2 + rand(3)],
                [0, 3 + rand(4)],
                [0, 1 + rand(3)],
              ];
        if (m) {
          rounds.splice(3, 0, [6 + rand(5), 1]);
          rounds.push([0, 2 + rand(2)]);
        }
        const d = { start, rounds };
        const s = solve(d);
        if (s) return { ...d, par: s.passengers, spare: s.spare };
      }
      throw Error('No night route');
    }
    return { height, full, ride, plan, dispatch, solve };
  })();
  const app = (() => {
    let D;
    function sun(x, y, z) {
      at(
        x,
        y,
        () => {
          for (let j = 0; j < 8; j++) at(0, 0, () => line('M0 -13V-18', '#d58c45', 2.6), (j * pi) / 4);
          circle(0, 0, 10, '#f7d268', ink, 1.7);
        },
        0,
        z,
      );
    }
    function light(x, y, z, on) {
      at(
        x,
        y,
        () => {
          if (on) {
            circle(0, 0, 25, '#ffdf7860', null);
            circle(0, 0, 19, '#ffd97884', null);
          }
          ellipse(0, 0, 12, 16, on ? '#f9c65c' : '#d3c9af', ink, 2);
          ellipse(0, 0, 6, 16, null, on ? '#bd6938' : '#b49b79', 1.4);
          for (let j of [-1, 1]) box(-8, j * 15 - 3, 16, 6, 2, '#ac7051', ink, 1.7);
          line('M0 17v9', ink, 2);
          line('M-3 25h6', red, 3);
        },
        0,
        z,
      );
    }
    function cart(x, y, z, f, k = 0) {
      at(
        x,
        y,
        () => {
          if (f)
            for (let i of [-1, 1]) {
              at(
                i * 15,
                -20,
                () => {
                  for (let j of [-1, 1]) circle(j * 10, -8, 6, '#bd8e63', ink, 1.7);
                  circle(0, 0, 14, i < 0 ? '#e1aa76' : '#fff4db', ink, 1.9);
                  for (let j of [-1, 1]) eye(j * 5, 0, 2);
                  ellipse(0, 6, 3, 2, ink, null);
                },
                i * 0.11,
              );
            }
          for (let j of [-1, 1]) {
            circle(j * 18, 16, 8, ink, ink);
            circle(j * 18, 16, 4, white, null);
          }
          path('M-36 -14H34L28 13L-26 13Z', ['#db8c61', '#80b0a4', '#ecc267'][k], ink, 2.5);
          line('M-25 -8H21', white, 2.1);
          for (let j of [-1, 1]) dot(j * 19, 5, 2.5, ink);
          medal(0, 1, 8);
        },
        0,
        z,
      );
    }
    const xPos = (j, h) => 61 + j * 196 + 49 * h,
      yPos = h => 387 - h * 102;
    const finished = () => S.round === D.rounds.length;
    function preview() {
      return M.dispatch(S.cars, S.to, ...D.rounds[min(S.round, D.rounds.length - 1)]);
    }
    function draw() {
      const v = U.demo || S,
        done = v.round === D.rounds.length,
        p = M.dispatch(v.cars, v.to, ...D.rounds[min(v.round, D.rounds.length - 1)]),
        length = D.rounds.length,
        wide = min(112, 591 / length);
      const arrival = D.rounds[min(v.round, length - 1)];
      D.rounds.forEach(([solar, target, platform, drop], j) => {
        const x = 310 + (j - (length - 1) / 2) * wide;
        choice(
          x,
          48,
          j === v.round,
          () => {
            sun(-15, -16, 0.72);
            label(12, -14, solar, 21);
            light(-15, 15, 0.57, j < v.round);
            label(12, 17, target, 21);
            if (j < v.round) mark(25, -28, true, 11);
          },
          wide - 6,
          77,
        );
        if (mode === 2) {
          badge(x - 22, 103, platform + 1, green);
          if (drop !== -1) badge(x + 18, 103, drop + 1, red);
          else line('M' + (x + 11) + ' 103h12', ink, 2.2);
        }
      });
      for (let j = 0; j < 3; j++) {
        let k = M.height(v.cars[j]),
          h = v.to[j],
          f = M.full(v.cars[j]),
          x = xPos(j, 0),
          y = yPos(0);
        const t = p.trips[j],
          net = t.give - t.cost;
        if (mode === 2) {
          badge(x + 8, 154, j + 1, ink);
          if (arrival[2] === j && !done) badge(x + 8, 278, j + 1, green);
        }
        fitText(x + 45, mode === 2 ? 153 : 116, net > 0 ? '+' + net : net, 25, 152, net < 0 ? red : green);
        path(
          `M${x - 15} ${y + 20}L${x + 95} ${y - 190}V${y + 20}Z`,
          ['#ecd5a2', '#c2d6ac', '#c2d7d2'][j],
          null,
        );
        for (let n = 0; n <= 12; n++)
          at(x + 8 * n, y + 12 - 17 * n, () => line('M-12 -4L12 4', '#ab7e53', 4.6));
        for (let n of [-1, 1])
          line(
            chain([
              [x + n * 8, y + 13],
              [x + 98 + n * 8, y - 190],
            ]),
            '#77563e',
            3.1,
          );
        for (let u = 0; u < 3; u++) {
          const X = xPos(j, u),
            Y = yPos(u);
          if (h === u) circle(X, Y, 34, '#ffd7757d', gold, 3.4);
          wood(X - 34, Y + 16, 68, 10);
          if (k !== u || U.busy) {
            const d = M.ride(v.cars[j], u),
              val = d.give - d.cost;
            circle(X, Y, 19, white, h === u ? green : '#b58c70', 2);
            if (h === u) mark(X, Y, true, 16);
            else if (k !== u) fitText(X, Y, (val > 0 ? '+' : '') + val, 17, 34, val > 0 ? green : red);
          }
        }
        if (h !== k)
          arrow(
            xPos(j, (k + h) * 0.5),
            yPos((k + h) * 0.5),
            -1.12 + (h < k ? pi : 0),
            1,
            net < 0 ? red : green,
          );
        const z = U.busy ? linear(k, h, ease(U.time / 610)) : k;
        cart(xPos(j, z), yPos(z), 0.99, f, j);
        if (mode === 2 && arrival[3] === j && !done) {
          badge(x + 63, 385, j + 1, red);
          if (p.served) mark(x + 81, 375, true, 11);
        }
      }
      const demand = D.rounds[min(v.round, length - 1)][1];
      const lit = done ? demand : clamp(p.supply - p.cost, 0, demand);
      const span = min(56, 437 / demand);
      line('M93 427Q312 466 527 427', ink, 2.6);
      for (let j = 0; j < demand; j++) {
        const xx = 310 + (j - (demand - 1) / 2) * span;
        light(xx, 460 - 18 * ((xx - 310) / 215) ** 2, 0.91, j < lit);
      }
      fitText(90, 513, t('people') + ' ' + v.people + '/' + D.par, 21, 165);
      label(310, 512, done ? '✓' : p.supply - p.cost + ' / ' + demand, 28, p.spare < 0 ? red : green);
      fitText(519, 513, t('loss') + ' ' + (done ? v.loss : max(0, p.spare)), 21, 165);
    }
    function down(x, y) {
      if (U.busy || finished() || y < 130 || y > 425) return;
      const u = clamp(round((387 - y) / 102), 0, 2),
        j = clamp(round((x - 61 - 49 * u) / 196), 0, 2);
      mutate(() => {
        S.to[j] = u;
      });
    }
    function resultScreen() {
      const stars = S.people === D.par ? (S.loss <= D.spare ? 3 : 2) : 1;
      summary(stars, '', {
        more: () =>
          sheet.append(
            element(
              'p',
              t('people') +
                ' ' +
                S.people +
                ' / ' +
                D.par +
                ' · ' +
                t('loss') +
                ' ' +
                S.loss +
                ' / ' +
                D.spare,
            ),
          ),
      });
    }
    function go() {
      if (finished()) {
        resultScreen();
        return;
      }
      if (!preview().served) {
        flash('missBus');
        return;
      }
      if (preview().spare < 0) {
        flash('short');
        return;
      }
      U.busy = true;
      U.time = 0;
    }
    function replay() {
      if (!S.schedule?.length || U.busy) return;
      U = { time: 0, busy: true, demo: { cars: D.start, to: S.schedule[0], round: 0, people: 0, loss: 0 } };
      refresh();
      request();
    }
    function step(dt) {
      if (!U.busy) return;
      U.time += dt;
      if (U.time < 730) return true;
      if (U.demo) {
        const d = U.demo,
          p = M.dispatch(d.cars, d.to, ...D.rounds[d.round]);
        d.cars = p.cars;
        d.people += p.passengers;
        d.loss += p.spare;
        d.round++;
        if (d.round >= S.schedule.length) {
          U = {};
          refresh();
          return;
        }
        d.to = S.schedule[d.round];
        U.time = 0;
        return true;
      }
      U.busy = false;
      let v = preview();
      mutate(() => {
        S.schedule ??= [];
        S.schedule.push(S.to);
        S.cars = v.cars;
        S.to = S.cars.map(M.height);
        S.round++;
        S.people += v.passengers;
        S.loss += v.spare;
      });
      if (finished()) resultScreen();
      else if (!M.solve(D, S.cars, S.round)) flash('dead', 5200);
    }
    function hint() {
      const v = M.solve(D, S.cars, S.round);
      if (v) clue(() => (S.to = clone(v.path[0])));
      else flash('dead');
    }
    return {
      initial: (i, m) => {
        const d = M.plan(i, m);
        return {
          ...base(i, m),
          cars: d.start,
          to: d.start.map(M.height),
          round: 0,
          people: 0,
          loss: 0,
          schedule: [],
        };
      },
      valid: (s, i, m) =>
        validLevel(s, i, m) &&
        s.cars.length === 3 &&
        s.cars.every(v => index(v, 6)) &&
        s.to.length === 3 &&
        s.to.every(v => index(v, 3)) &&
        index(s.round, M.plan(i, m).rounds.length + 1) &&
        index(s.people, 26) &&
        index(s.loss, 155) &&
        (!s.schedule ||
          (Array.isArray(s.schedule) &&
            s.schedule.length === s.round &&
            s.schedule.every(row => row.length === 3 && row.every(x => index(x, 3))))),
      restore() {
        D = M.plan(level, mode);
      },
      draw,
      down,
      go,
      step,
      hint,
      disabled: () => U.busy,
      busy: () => U.busy,
      button: () => (finished() ? 'done' : 'dispatch'),
      status: () => S.round + ' / ' + D.rounds.length,
      tools: () => (finished() ? [['replay', replay, false, U.busy || !S.schedule?.length]] : [gainTool()]),
      tip: () =>
        t(
          finished()
            ? 'complete'
            : mode === 2
              ? preview().served
                ? 'deepGuide'
                : 'missBus'
              : !level && !mode && !S.round
                ? 'guide'
                : S.round
                  ? 'extra'
                  : 'ready',
        ),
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
