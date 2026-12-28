/* Boopland · 拆我家，砸你家 */
(() => {
  'use strict';
  const slug = 'castle-sling',
    count = 24;
  const text = {
    title: [
      '拆我家，砸你家',
      'Castle Sling',
      '自分の城から一投！',
      '내 성을 빼서 네 성에 쏙',
      'Châteaux à la fronde',
      'Burgschleuder',
      'Castillos a pedradas',
      'Duelo de castelos',
      "Phá nhà tôi, ném nhà bạn",
      "Sök ve fırlat",
      "Bongkar dan Lempar",
      "拆我家，砸你家",
      "Разбери и брось",
      "Smonta e lancia",
    ],
    desc: [
      '从自己的城堡抽砖投向对面。打落王冠前，先看脚下还剩几根支柱。',
      'Pull a brick from your own castle and hurl it at the other crown. Check your supports before you throw.',
      '自分の城からレンガを抜いて相手の王冠を落とそう。投げる前に足元の柱を確認！',
      '내 성의 벽돌을 빼서 상대 왕관을 떨어뜨리세요. 던지기 전에 내 기둥을 살펴봐요.',
      'Retirez une brique de votre château et lancez-la sur la couronne adverse. Vérifiez d’abord vos appuis !',
      'Zieh einen Stein aus deiner Burg und wirf ihn gegen die andere Krone. Prüfe vorher die eigenen Stützen.',
      'Saca un ladrillo de tu castillo para derribar la corona rival. Comprueba antes tus propios pilares.',
      'Tire um bloco do seu castelo e derrube a coroa rival. Confira seus pilares antes de lançar.',
      "Kéo một viên gạch từ lâu đài của mình và ném nó vào vương miện kia. Kiểm tra các thiết bị trước khi ném.",
      "Kendi şatosundan bir tuğla çıkar ve onu diğer taç'a fırlat. Atmadan önce desteklerini kontrol et.",
      "Tarik batu bata dari kastilmu sendiri dan lemparkan ke mahkota yang lain. Periksa dukunganmu sebelum kau melempar.",
      "從自己的城堡抽磚投向對面。打落王冠前，先看腳下還剩幾根支柱。",
      "Вытащить кирпич из своего замка и бросить его в другую корону. Проверьте свои поддержки, прежде чем вы бросите.",
      "Tirare un mattone dal proprio castello e lanciarlo alla corona dell'altro. Controlla i tuoi supporti prima di lanciare.",
    ],
    album: [
      '对局回放',
      'Replays',
      '対局再生',
      '다시 보기',
      'Revoir',
      'Wiederholung',
      'Repeticiones',
      'Reprises',
      "Lặp lại",
      "Yeniden oynat",
      "Ulangi",
      "對局回放",
      "Повторения",
      "Ripetizioni",
    ],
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
      '对局结束后可以在这里回看最近六场。',
      'Finish a match to replay the last six here.',
      '終了した直近6戦を再生できます。',
      '끝난 최근 여섯 판을 볼 수 있어요.',
      'Les six dernières parties terminées apparaîtront ici.',
      'Hier erscheinen die letzten sechs Partien.',
      'Aquí puedes repetir las seis últimas partidas.',
      'Veja aqui as últimas seis partidas concluídas.',
      "Kết thúc một trận đấu để chơi lại 6 trận trước đây.",
      "Son altı maçı tekrar oynamak için bir maçı bitir.",
      "Selesai pertandingan untuk memainkan kembali enam terakhir di sini.",
      "對局結束後可以在這裡回看最近六場。",
      "Завершите игру, чтобы переиграть последние шесть здесь.",
      "Termina una partita per rigiocare le ultime sei partite qui.",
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
    branch: ['换玩法', 'Modes', 'モード', '모드', 'Modes', 'Modus', 'Modos', 'Modos', "Chế độ", "Modlar", "Mode", "換玩法", "Режимы", "Modalità"],
    guide: [
      '点自己的砖，再点对方的支柱瞄准。也可以直接拖过去。虚线停在首次撞击，按发射才会拆砖。点高抛可以绕过前排。',
      'Pick your brick, then tap an enemy pillar to aim, or drag between them. The line ends at first impact. Only Fire pulls the brick. Try a high arc over the front row.',
      '自分のブロックを押して相手の柱を狙おう。ドラッグでも操作できます。点線は最初の衝突まで。発射すると抜けます。高く投げて前列を越えよう。',
      '내 벽돌과 상대 기둥을 차례로 누르거나 끌어 조준하세요. 점선은 첫 충돌까지예요. 발사해야 벽돌이 빠져요. 앞줄은 높이 넘겨요.',
      'Touchez votre brique puis un pilier adverse, ou glissez entre les deux. Le tracé finit au premier choc. Seul le tir extrait la brique. Tentez un tir en cloche.',
      'Tippe auf deinen Stein und dann auf eine gegnerische Säule oder ziehe direkt. Die Linie endet am ersten Treffer. Erst beim Schuss löst sich der Stein. Ein hoher Bogen überwindet die Front.',
      'Toca tu bloque y luego una columna rival o arrastra entre ambos. La línea termina al chocar. Solo al disparar se saca el bloque. Usa el tiro alto para superar la primera fila.',
      'Toque no seu bloco e depois num pilar rival ou arraste entre eles. A linha termina no primeiro impacto. Só ao lançar o bloco sai. Tente um arco alto sobre a frente.',
      "Chọn gạch của bạn, sau đó nhấn vào một cột địch để nhắm, hoặc kéo giữa chúng. Đường tròn kết thúc khi va chạm đầu tiên. Chỉ có Lửa mới kéo gạch. Thử một cú bắn cao qua hàng đầu tiên.",
      "Tuğlayı seçin, sonra hedeflemek için düşman sütununa dokunun veya aralarında sürükleyin. İlk çarpışmada çizgi biter. Sadece Ateş tuğlayı çekiyor. Ön sıranın üstünden yüksek bir yayı dene.",
      "Pilih bata Anda, kemudian tekan pilar musuh untuk bertujuan, atau seret di antara mereka. Garis berakhir pada dampak pertama. Hanya api yang menarik batu bata. Cobalah busur tinggi di atas baris depan.",
      "點自己的磚，再點對方的支柱瞄準。也可以直接拖過去。虛線停在首次撞擊，按發射才會拆磚。點高拋可以繞過前排。",
      "Выберите свой кирпич, а затем нажмите на столб врага, чтобы прицелиться, или перетащите между ними. Линия заканчивается при первом ударе. Только Огонь тянет кирпич. Попробуйте сделать высокую дугу над первым рядом.",
      "Scegli il tuo mattone, quindi toccare un pilastro nemico per mirare, o trascinare tra di loro. La linea termina al primo impatto. Solo il Fuoco tira il mattone. Prova un arco alto sopra la prima fila.",
    ],
    extra: [
      '木砖、陶砖、石砖分别打 1、2、3 点。砖上数字是耐久。拆除后先结算自己的重心，再看能否发射。黄色表示松动，红色表示王冠会掉。',
      'Wood, clay and stone deal 1, 2 and 3 damage. Numbers show durability. Your castle must stand after removal to fire. Amber warns of shifting weight. Red means your crown falls.',
      '木・陶器・石の威力は1・2・3。数字は耐久値。抜いた後も城が立てば発射可能。黄は不安定、赤は王冠落下。',
      '나무, 도기, 돌의 위력은 1, 2, 3이에요. 숫자는 내구도예요. 블록을 뺀 뒤 성이 버텨야 쏠 수 있어요. 노랑은 흔들림, 빨강은 왕관 추락이에요.',
      'Bois, argile et pierre infligent 1, 2 et 3 dégâts. Les chiffres donnent la résistance. Il faut tenir après le retrait pour tirer. Jaune pour un déséquilibre, rouge pour la chute.',
      'Holz, Ton und Stein machen 1, 2 und 3 Schaden. Zahlen zeigen Haltbarkeit. Die Burg muss nach dem Ziehen stehen. Gelb warnt vor Wackeln, Rot vor Kronensturz.',
      'Madera, arcilla y piedra hacen 1, 2 y 3 de daño. Los números indican resistencia. Tu castillo debe aguantar tras sacar el bloque. Amarillo avisa de inestabilidad y rojo de caída.',
      'Madeira, argila e pedra causam 1, 2 e 3 de dano. Os números indicam resistência. Seu castelo precisa aguentar a retirada. Amarelo indica oscilação, vermelho indica queda.',
      "Gỗ, đất sét và đá gây ra 1, 2 và 3 sát thương. Số liệu cho thấy độ bền. Lâu đài của anh phải đứng vững sau khi bị phá hủy. Amber cảnh báo về sự chuyển đổi trọng lượng. Đỏ nghĩa là vương miện của anh rơi xuống.",
      "Tahta, çamur ve taş 1, 2 ve 3 zarar verir. Sayılar dayanıklılık gösteriyor. Kaleniz ateşe götürüldüğünde ayakta durmalı. Amber ağırlık değişimi konusunda uyarıyor. Kırmızı, taçınızın düştüğü anlamına geliyor.",
      "Kayu, tanah liat dan batu menyebabkan 1, 2 dan 3 kerusakan. Angka menunjukkan ketahanan. Kastilmu harus berdiri setelah dipindah ke api. Amber memperingatkan berat badan yang bergeser. Merah berarti mahkotamu jatuh.",
      "木磚、陶磚、石磚分別打 1、2、3 點。磚上數字是耐久。拆除後先結算自己的重心，再看能否發射。黃色表示鬆動，紅色表示王冠會掉。",
      "Дерево, глина и камень наносят 1, 2 и 3 ед. урона. Числа показывают долговечность. Ваш замок должен стоять после удаления на огонь. Амбер предупреждает о смещении веса. Красный означает, что твоя корона падает.",
      "Legno, argilla e pietra infliggono 1, 2 e 3 danni. I numeri mostrano la durevolezza. Il tuo castello deve stare dopo la rimozione al fuoco. Ambra avverte di spostare il peso. Rosso significa che la tua corona cade.",
    ],
    rules: [
      '残局在限弹内取胜。对战时先掉王冠的一方输，24 投平局。飞过中线留下的整砖可在城下捡起，最多存 3 块。陶砖必碎，木砖碰石头会碎。',
      'Win sieges in limited shots. In duels the first fallen crown loses, with a draw after 24 throws. Up to three intact shots across the center can be picked up below the castle. Clay shatters, wood breaks on stone.',
      '詰め城は回数制限あり。対戦は先に王冠が落ちたら負け。24投で引き分け。中央を越えた無傷の弾は城の下に3個まで残ります。陶器は必ず割れ、木は石に当たると割れます。',
      '공성은 횟수가 제한돼요. 대전은 먼저 왕관이 떨어지면 패배, 24번 후 무승부예요. 넘어온 온전한 벽돌은 성 아래 3개까지 모여요. 도기는 늘 깨지고 나무는 돌에 닿으면 깨져요.',
      'Sièges à tirs limités. En duel, la première couronne tombée perd. Nul après 24 tirs. Ramassez jusqu’à trois projectiles entiers sous votre château. L’argile casse toujours et le bois contre la pierre.',
      'Belagerungen haben ein Schusslimit. Im Duell verliert die erste gefallene Krone. Nach 24 Würfen gibt es ein Remis. Bis zu drei ganze Geschosse bleiben unter der Burg. Ton zerspringt immer, Holz an Stein.',
      'Los asedios tienen tiros limitados. En duelo pierde la primera corona que caiga. Empate tras 24 tiros. Recoge hasta tres bloques intactos bajo tu castillo. La arcilla se rompe siempre, la madera contra piedra.',
      'Cercos têm tiros limitados. No duelo perde quem deixar cair a coroa primeiro. Empate após 24 tiros. Pegue até três blocos inteiros sob o castelo. Argila sempre quebra, madeira quebra contra pedra.',
      "Chiến thắng trong những cuộc bao vây hạn chế. Trong trận đấu, vương miện đầu tiên rơi xuống sẽ thua, với một trận hòa sau 24 ném. Tới 3 viên đạn còn nguyên vẹn ở giữa có thể được lấy ra từ dưới lâu đài. Đất sét vỡ, gỗ vỡ trên đá.",
      "Sınırlı sayıda atışla kuşatmaları kazan. Düellolarda ilk düşen taç kaybeder, 24 atışlar sonrasında beraberlikle sonuçlanır. Merkezin üzerindeki üç tane sağlam atış şatonun altından alınabilir. Çamur kırılır, ahşap taştan kırılır.",
      "Menang pengepungan dalam tembakan terbatas. Dalam duel, mahkota yang jatuh pertama kalah, dengan hasil imbang setelah 24 lemparan. Hingga tiga tembakan yang utuh di sepanjang pusat dapat diambil di bawah kastil. Tanah liat hancur, kayu pecah di batu.",
      "殘局在限彈內取勝。對戰時先掉王冠的一方輸，24 投平局。飛過中線留下的整磚可在城下撿起，最多存 3 塊。陶磚必碎，木磚碰石頭會碎。",
      "Выиграйте осады в ограниченном количестве выстрелов. В дуэли первая падающая корона проигрывает, при ничьей после 24 бросков. До трех неповрежденных выстрелов по центру можно поднять ниже замка. Глина разрушается, дерево разбивает камень.",
      "Vinci gli assedi in colpi limitati. Nei duelli perde la prima corona caduta, con pareggio dopo 24 lanci. Fino a tre colpi intatti attraverso il centro possono essere raccolti sotto il castello. L'argilla si frantuma, il legno si rompe sulla pietra.",
    ],
    practice: ['限弹残局', 'Siege', '詰め城', '공성', 'Siège', 'Belagerung', 'Asedio', 'Cerco', "Vây hãm", "Kuşatma", "Pengepungan", "限彈殘局", "Осада", "Assedio"],
    ai: [
      '人机对战',
      'Vs CPU',
      '対コンピューター',
      '컴퓨터 대전',
      'Contre l’IA',
      'Gegen CPU',
      'Vs. máquina',
      'Vs. máquina',
      "CPU",
      "CPU karşısında",
      "Manusia melawan robot",
      "人機對戰",
      "Против ЦП",
      "Uomo contro robot",
    ],
    hotseat: [
      '同屏双人',
      'Two players',
      'ふたり対戦',
      '두 명 대전',
      'Duo local',
      'Zu zweit',
      'Dos jugadores',
      'Dois jogadores',
      "Hai người",
      "İki kişilik",
      "Dua pemain",
      "同屏雙人",
      "Вдвоём",
      "Due giocatori",
    ],
    pass: [
      '轮到另一方。交给下一位再继续。',
      'Pass the screen to the next player.',
      '次の人に画面を渡してね。',
      '다음 사람에게 화면을 넘겨요.',
      'Passez l’écran au joueur suivant.',
      'Gib den Bildschirm weiter.',
      'Pasa la pantalla al rival.',
      'Passe a tela ao rival.',
      "Đưa màn hình cho người chơi tiếp theo.",
      "Ekranı bir sonraki oyuncuya ver.",
      "Serahkan layar ke pemain berikutnya.",
      "輪到另一方。交給下一位再繼續。",
      "Передавать экран следующему игроку.",
      "Passare lo schermo al giocatore successivo.",
    ],
    low: ['平射', 'Low shot', '低く', '낮게', 'Tir bas', 'Flach', 'Tiro bajo', 'Tiro baixo', "Bắn thấp", "Düşük atış", "Tembakan rendah", "平射", "Низкий удар", "Colpo basso"],
    high: ['高抛', 'High arc', '高く', '높게', 'Cloche', 'Hoch', 'Tiro alto', 'Tiro alto', "Góc cao", "Yüksek arc", "Busur tinggi", "高拋", "Высокая дуга", "Alto arco"],
    power: ['受力', 'Loads', '荷重', '하중', 'Appuis', 'Last', 'Apoyos', 'Apoios', "Tải", "Yükler", "Muat", "受力", "Грузы", "Caricamento"],
    fire: ['发射', 'Fire', '発射', '발사', 'Tirer', 'Feuer', 'Disparar', 'Lançar', "Bắn", "Ateş", "Tembak", "發射", "Огонь", "Spara"],
    unsafe: [
      '仍要拆',
      'Pull anyway',
      '抜く',
      '그래도 빼기',
      'Retirer',
      'Trotzdem',
      'Sacar igual',
      'Tirar assim',
      "Dù sao cũng kéo đi",
      "Yine de çek",
      "Tarik saja",
      "仍要拆",
      "Все равно вытащить",
      "Tira comunque",
    ],
    pickBrick: [
      '点自己的砖，再瞄准对面的支柱。',
      'Pick your brick, then aim at a rival pillar.',
      '自分のブロックを選んで相手の柱を狙おう。',
      '내 벽돌을 고른 뒤 상대 기둥을 겨냥해요.',
      'Choisissez une brique et visez un pilier adverse.',
      'Wähle einen Stein und ziele auf eine Säule.',
      'Elige tu bloque y apunta al pilar rival.',
      'Escolha seu bloco e mire no pilar rival.',
      "Chọn gạch của mình, sau đó nhắm vào cột đối thủ.",
      "Tuğlanı seç, sonra rakip bir sütun hedefle.",
      "Pilih batu bata Anda, kemudian bertujuan pada pilar pesaing.",
      "點自己的磚，再瞄準對面的支柱。",
      "Выберите свой кирпич, а затем нацеливаться на столб соперника.",
      "Scegli il tuo mattone, poi mira a un pilastro rivale.",
    ],
    aim: [
      '点对面瞄准。看虚线最先碰到哪块砖。',
      'Tap across to aim. Check the first impact.',
      '相手側を押して初めに当たる場所を確認。',
      '건너편을 눌러 첫 충돌 지점을 보세요.',
      'Visez en face et vérifiez le premier choc.',
      'Ziele gegenüber. Prüfe den ersten Treffer.',
      'Apunta al otro lado. Mira el primer choque.',
      'Mire do outro lado. Veja o primeiro impacto.',
      "Nhấn để nhắm. Kiểm tra chỗ va chạm đầu tiên.",
      "Nişan almak için dokun. İlk çarpışmayı kontrol et.",
      "Tekan untuk mengarahkan. Periksa dampak pertama.",
      "點對面瞄準。看虛線最先碰到哪塊磚。",
      "Нажмите на цель. Проверьте первый удар.",
      "Toccare attraverso per mirare. Controlla il primo impatto.",
    ],
    risk: [
      '先拆会掉冠！换一块，或再按确认。',
      'Your crown will fall! Choose again or confirm.',
      '抜くと王冠が落ちます！選び直すか確定。',
      '빼면 왕관이 떨어져요! 다시 고르거나 확인해요.',
      'Votre couronne tombera ! Changez ou confirmez.',
      'Deine Krone fällt! Neu wählen oder bestätigen.',
      '¡Caerá tu corona! Cambia o confirma.',
      'Sua coroa vai cair! Troque ou confirme.',
      "Vương miện của ngươi sẽ rơi xuống! Chọn lại hoặc xác nhận.",
      "Taçınız düşecek! Tekrar seç veya doğrula.",
      "Mahkotamu akan jatuh! Pilih lagi atau konfirmasi.",
      "先拆會掉冠！換一塊，或再按確認。",
      "Твоя корона падет! Выберите еще раз или подтвердите.",
      "La tua corona cadrà! Scegliere nuovamente o confermare.",
    ],
    shaky: [
      '城会晃，王冠仍有支撑。',
      'Shaky, but your crown stays up.',
      '揺れても王冠は落ちません。',
      '흔들리지만 왕관은 버텨요.',
      'Instable mais la couronne tient.',
      'Wacklig, die Krone bleibt oben.',
      'Se tambalea, pero la corona aguanta.',
      'Balança, mas a coroa se mantém.',
      "Lắc lư, nhưng vương miện của anh vẫn còn.",
      "Sallanıyor ama taç yükseliyor.",
      "Goyang, tapi mahkotamu tetap berdiri.",
      "城會晃，王冠仍有支撐。",
      "Дрожащие, но твоя корона остается вверху.",
      "Tremolante, ma la tua corona rimane in piedi.",
    ],
    safe: [
      '支撑稳当，可以发射。',
      'Supports look steady. Fire when ready.',
      '支えは安定。発射できます。',
      '지지대가 안정적이에요. 발사하세요.',
      'Appuis stables. Feu à volonté.',
      'Stützen stehen. Feuer frei.',
      'Apoyos estables. Puedes disparar.',
      'Apoios firmes. Pode lançar.',
      "Các lực lượng hỗ trợ trông ổn định. Bắn khi sẵn sàng.",
      "Destekler sabit görünüyor. Hazır olduğunda ateş et.",
      "Dukungan terlihat stabil. Tembak saat siap.",
      "支撐穩當，可以發射。",
      "Поддержки выглядят стабильными. Огонь, когда готов.",
      "Supporta look costante. Spara quando sei pronto.",
    ],
    loadHint: [
      '绿点能拆，黄点会晃，红叉会掉冠。',
      'Green is safe, amber wobbles, red drops the crown.',
      '緑は安全、黄は揺れ、赤は落下。',
      '초록은 안전, 노랑은 흔들림, 빨강은 추락이에요.',
      'Vert stable, jaune instable, rouge chute.',
      'Grün sicher, Gelb wacklig, Rot stürzt.',
      'Verde seguro, amarillo tiembla, rojo cae.',
      'Verde seguro, amarelo balança, vermelho cai.',
      "Xanh lá cây an toàn, hồng lắc lư, đỏ rơi vương miện.",
      "Yeşil güvenli, amber sallanıyor, kırmızı taç düşürüyor.",
      "Hijau aman, amber goncang, merah jatuh mahkota.",
      "綠點能拆，黃點會晃，紅叉會掉冠。",
      "Зеленый безопасен, янтарный колеблется, красный падает корону.",
      "Verde è sicuro, ambra oscilla, rosso cade la corona.",
    ],
    own: [
      '自家王冠先落地，没能开炮。',
      'Your crown fell before you could shoot.',
      '自分の王冠が落ちて撃てませんでした。',
      '쏘기 전에 내 왕관이 떨어졌어요.',
      'Votre couronne est tombée avant le tir.',
      'Die eigene Krone fiel vor dem Schuss.',
      'Tu corona cayó antes de disparar.',
      'Sua coroa caiu antes do disparo.',
      "Vương miện của anh rơi trước khi anh bắn được.",
      "Ateş edemeden taçınız düştü.",
      "Mahkotamu jatuh sebelum kau bisa menembak.",
      "自家王冠先落地，沒能開炮。",
      "Твоя корона упала, прежде чем ты смог стрелять.",
      "La tua corona è caduta prima che tu potesse sparare.",
    ],
    dropped: [
      '王冠着地！支点倒下了。',
      'Crown down! The supports gave way.',
      '支えが崩れ王冠が落ちました！',
      '기둥이 무너져 왕관이 떨어졌어요!',
      'Appuis brisés, la couronne touche terre !',
      'Stützen weg, Krone am Boden!',
      '¡Cedió el apoyo y cayó la corona!',
      'O apoio cedeu e a coroa caiu!',
      "Bỏ vương miện xuống! Các lực lượng hỗ trợ đã rút lui.",
      "Taçını indir! Destekler yol verdi.",
      "Mahkota turun! Dukungan melepaskan diri.",
      "王冠著地！支點倒下了。",
      "Корону опусти! Поддержка уступила место.",
      "Corona giù! I supporti cedettero.",
    ],
    out: [
      '这次用完了砖。撤销后换个支点试试。',
      'Out of shots. Undo and try another support.',
      '回数切れ。戻して別の柱を狙おう。',
      '기회를 다 썼어요. 되돌리고 다른 기둥을 노려요.',
      'Plus de tirs. Annulez et changez de pilier.',
      'Keine Schüsse. Zurück und andere Stütze wählen.',
      'Sin tiros. Deshaz y prueba otro apoyo.',
      'Sem tiros. Desfaça e tente outro apoio.',
      "Không còn đạn nữa. Hủy và thử hỗ trợ khác.",
      "Atış yok. Geri al ve başka bir destekle deneyelim.",
      "Kehabisan tembakan. Batalkan dan coba dukungan lain.",
      "這次用完了磚。復原後換個支點試試。",
      "Нет выстрелов. Отмените и попробуйте другую поддержку.",
      "Senza colpi. Annulla e prova un altro supporto.",
    ],
    miss: [
      '没打中。改瞄准点或抛射高度。',
      'Missed. Change aim or arc.',
      '外れ。狙いや高さを変えよう。',
      '빗나갔어요. 조준이나 높이를 바꿔요.',
      'Manqué. Changez la visée ou la hauteur.',
      'Daneben. Ziel oder Bogen ändern.',
      'Fallaste. Cambia la mira o el arco.',
      'Errou. Mude a mira ou o arco.',
      "Thiếu. Thay đổi mục tiêu hay cung.",
      "Kaçırdım. Nişan veya yayı değiştir.",
      "Terlepas. Ubah sasaran atau busur.",
      "沒打中。改瞄準點或拋射高度。",
      "Промахнулся. Изменить цель или дуги.",
      "Mancato. Cambiare mira o arco.",
    ],
    crash: [
      '砖碎了，再找一个支点。',
      'Brick broken. Find another support.',
      '壊れた！次の支点へ。',
      '깨졌어요. 다음 기둥을 찾아요.',
      'Brique cassée. Visez un autre appui.',
      'Stein gebrochen. Nächste Stütze suchen.',
      'Bloque roto. Busca otro apoyo.',
      'Bloco quebrado. Busque outro apoio.',
      "Gạch vỡ. Tìm người hỗ trợ khác.",
      "Tuğla kırıldı. Başka bir destek bul.",
      "Brick pecah. Cari dukungan lain.",
      "磚碎了，再找一個支點。",
      "Кирпич сломан. Найдите другую поддержку.",
      "Mattone rotto. Trova un altro supporto.",
    ],
    dent: [
      '裂开了。再打同一块能继续削弱它。',
      'Cracked. Hit it again to weaken it.',
      'ひびが入りました。もう一度当てよう。',
      '금이 갔어요. 한 번 더 맞혀요.',
      'Fissure ! Tirez encore dessus.',
      'Ein Riss! Noch einmal treffen.',
      'Se agrietó. Dale otra vez.',
      'Rachou. Acerte de novo.',
      "Đã bị vỡ. Đánh nó lại để làm yếu nó.",
      "Çökmüş. Zayıflatmak için tekrar vur.",
      "Terpecah. Pukul lagi untuk melemahkan.",
      "裂開了。再打同一塊能繼續削弱它。",
      "Раскололся. Ударьте его снова, чтобы ослабить его.",
      "Crepato. Colpiscilo di nuovo per indebolirlo.",
    ],
    thinking: [
      '对手正在挑砖…',
      'Opponent aiming…',
      '相手が狙っています…',
      '상대가 조준 중…',
      'Adversaire en joue…',
      'Gegner zielt…',
      'Rival apuntando…',
      'Rival mirando…',
      "Đối thủ đang nhắm...",
      "Rakip hedef alıyor...",
      "Musuh mengarahkan...",
      "對手正在挑磚…",
      "Противник нацеливается...",
      "Avversario che mira...",
    ],
    drawn: ['平局', 'Draw', '引き分け', '무승부', 'Égalité', 'Remis', 'Empate', 'Empate', "Hòa", "Berabere", "Seri", "平局", "Ничья", "Pareggio"],
    redWon: [
      '红方胜',
      'Red wins',
      '赤の勝ち',
      '빨강 승리',
      'Victoire rouge',
      'Rot gewinnt',
      'Gana rojo',
      'Vermelho vence',
      "Đỏ thắng",
      "Kırmızı kazanıyor",
      "Merah menang",
      "紅方勝",
      "Красные выигрывают",
      "Il rosso vince",
    ],
    blueWon: [
      '蓝方胜',
      'Blue wins',
      '青の勝ち',
      '파랑 승리',
      'Victoire bleue',
      'Blau gewinnt',
      'Gana azul',
      'Azul vence',
      "Xanh thắng",
      "Mavi kazanıyor",
      "Biru menang",
      "藍方勝",
      "Синий выигрывает",
      "Il blu vince",
    ],
    reclaim: [
      '城下有整砖，点它就能还击。',
      'Pick up an intact brick below your castle.',
      '城の下の無傷の弾を拾えます。',
      '성 아래 온전한 벽돌을 집어 반격해요.',
      'Prenez une brique entière sous le château.',
      'Ganzen Stein unter der Burg aufnehmen.',
      'Recoge un bloque entero bajo tu castillo.',
      'Pegue um bloco inteiro sob o castelo.',
      "Lấy một viên gạch còn nguyên dưới lâu đài của anh.",
      "Kalenin altından bir tuğla al.",
      "Ambil batu bata yang masih utuh di bawah kastilmu.",
      "城下有整磚，點它就能還擊。",
      "Подберите неповрежденный кирпич под вашим замком.",
      "Prendi un mattone intatto sotto il tuo castello.",
    ],
    redTurn: [
      '红方回合',
      'Red turn',
      '赤の番',
      '빨강 차례',
      'Tour rouge',
      'Rot am Zug',
      'Turno rojo',
      'Vez vermelha',
      "Đường đỏ",
      "Kırmızı dön",
      "Belok merah",
      "紅方回合",
      "Красный поворот",
      "Girare in rosso",
    ],
    blueTurn: [
      '蓝方回合',
      'Blue turn',
      '青の番',
      '파랑 차례',
      'Tour bleu',
      'Blau am Zug',
      'Turno azul',
      'Vez azul',
      "Đi vòng xanh",
      "Mavi dön",
      "Berbalik biru",
      "藍方回合",
      "Синий поворот",
      "La svolta blu",
    ],
    tutorial: [
      '点箭头下的木砖，照虚线发射，打掉蓝方支柱。',
      'Pick the wood under the arrow. Fire along the dotted arc at the blue pillar.',
      '矢印下の木を選び、点線に沿って青の柱を撃とう。',
      '화살표 아래 나무를 고르고 점선을 따라 파란 기둥에 쏴요.',
      'Choisissez le bois sous la flèche et tirez sur le pilier bleu.',
      'Holz unter dem Pfeil wählen und auf die blaue Stütze feuern.',
      'Elige la madera bajo la flecha y dispara al pilar azul.',
      'Escolha a madeira sob a seta e atire no pilar azul.',
      "Chọn gỗ dưới mũi tên. Bắn dọc theo cung chấm ở cột xanh.",
      "Okların altındaki ağacı seç. Mavi sütundaki noktalı yayı takip edin.",
      "Pilih kayu di bawah panah. Tembak di sepanjang busur bertitik di pilar biru.",
      "點箭頭下的木磚，照虛線發射，打掉藍方支柱。",
      "Выберите дерево под стрелкой. Огонь вдоль пунктирной дуги у синего столба.",
      "Scegli il legno sotto la freccia. Sparate lungo l'arco tratteggiato al pilastro blu.",
    ],
    scope: ['放大', 'Zoom', '拡大', '확대', 'Loupe', 'Lupe', 'Lupa', 'Lupa', "Phóng to", "Yakınlaştır", "Perbesar", "放大", "Увеличить", "Ingrandisci"],
    ownTower: [
      '自家城',
      'My castle',
      '自分の城',
      '내 성',
      'Mon château',
      'Meine Burg',
      'Mi castillo',
      'Meu castelo',
      "Lâu đài của tôi",
      "Kalem",
      "Kastilku",
      "自家城",
      "Мой замок",
      "Il mio castello",
    ],
    targetTower: ['对方城', 'Rival castle', '相手の城', '상대 성', 'Adversaire', 'Gegner', 'Rival', 'Rival', "Lâu đài đối thủ", "Rakip kale", "Kastil saingan", "對方城", "Замок-конкурент", "Castello di Rival"],
    readyAim: [
      '红色十字是瞄准点，绿框是首撞砖。',
      'Red cross marks aim. Green outlines first impact.',
      '赤は照準、緑は最初に当たるブロック。',
      '빨간 십자는 조준점, 녹색은 첫 충돌이에요.',
      'La croix rouge vise. Le cadre vert marque le premier choc.',
      'Rot zeigt das Ziel, Grün den ersten Treffer.',
      'Rojo apunta. Verde marca el primer impacto.',
      'Vermelho mira. Verde indica o primeiro impacto.',
      "Chữ thập đỏ đánh dấu mục tiêu. Đường màu xanh dương là điểm va chạm đầu tiên.",
      "Kırmızı haç işaretleri hedefe. Yeşil ilk çarpışmayı gösteriyor.",
      "Salib merah menandakan tujuan. Hijau menunjukkan tabrakan pertama.",
      "紅色十字是瞄準點，綠框是首撞磚。",
      "Красный крест на цели. Зеленый контур указывает на первое столкновение.",
      "Le croci rosse mirano. Verde delinea primo impatto.",
    ],
    forgeAI: [
      '修城对机',
      'Repair vs CPU',
      '補修対AI',
      '수리 대 AI',
      'Réparer · IA',
      'Reparatur · KI',
      'Reparar · IA',
      'Reparo · IA',
      "Sửa chữa CPU",
      "Tamir vs CPU",
      "Perbaiki vs CPU",
      "修城對機",
      "Ремонт против CPU",
      "Riparazione vs CPU",
    ],
    forgePair: [
      '双人修城',
      'Repair duel',
      '補修対戦',
      '수리 대전',
      'Duel de réparation',
      'Reparaturduell',
      'Duelo de reparación',
      'Duelo de reparo',
      "Sửa chữa trận đấu",
      "Tamir düellosu",
      "Perbaiki duel",
      "雙人修城",
      "Ремонтная дуэль",
      "Riparazione del duello",
    ],
    forgeRules: [
      '修城对战中，先点城下捡来的砖，再点自家带加号的受损位置，按修补可消耗本回合补墙。也可以瞄准敌城反击。12 座城的风向与支撑各异。',
      'In a repair duel, select a recovered block. Tap a plus on your castle and press Repair to spend the turn rebuilding, or aim across to return fire. Try twelve keeps with changing winds.',
      '補修対戦では拾った弾を選び、自城の＋と補修を押すと一手で直せます。敵に撃ち返すこともできます。風と構造が異なる12の城。',
      '수리 대전에서는 주운 블록을 고르고 내 성의 +를 누른 뒤 수리하면 한 턴을 써서 복구해요. 적에게 되쏠 수도 있어요. 바람과 구조가 다른 12개 성에 도전해요.',
      'Choisissez une brique récupérée. Dans un duel de réparation, touchez un + puis Réparer pour restaurer un mur en un tour, ou ripostez. Douze tours et vents variables.',
      'Wähle im Reparaturduell einen aufgefangenen Stein. Tippe auf ein Plus und auf Reparieren, um den Zug zum Ausbessern zu nutzen, oder schieß zurück. Zwölf Burgen mit wechselndem Wind.',
      'En un duelo de reparación, elige un bloque recogido. Toca un + propio y Reparar para gastar el turno en arreglarlo o apunta al rival. Doce castillos con vientos variables.',
      'No duelo de reparo, escolha um bloco recolhido. Toque em um + e em Reparar para usar o turno reconstruindo ou atire de volta. Doze castelos com ventos variados.',
      "Trong một trận đấu sửa chữa, chọn một khối đã được khôi phục. Nhấn vào một dấu cộng trên lâu đài của bạn và nhấn Repair để dành thời gian xây dựng lại, hoặc nhắm vào để bắn trả. Thử 12 lần với gió thay đổi.",
      "Tamir düellosunda, geri kazanılmış bir blok seç. Kalenizde bir artı işaretleyin ve tur yeniden inşa etmek için Tamir'e basın veya ateş etmeye devam etmek için hedefe doğru ilerleyin. Değişen rüzgarlarla 12 tane deney yap.",
      "Dalam duel perbaikan, pilih blok yang dipulihkan. Tap plus pada kastil Anda dan tekan Repair untuk menghabiskan putaran membangun kembali, atau bertujuan untuk kembali menembak. Cobalah 12 kali dengan angin yang bervariasi.",
      "修城對戰中，先點城下撿來的磚，再點自家帶加號的受損位置，按修補可消耗本回合補牆。也可以瞄準敵城反擊。12 座城的風向與支撐各異。",
      "В дуэли по ремонту выберите восстановленный блок. Нажмите плюс на вашем замке и нажмите Ремонт, чтобы провести поворот восстановления, или цель через, чтобы вернуть огонь. Попробуйте двенадцать держать с изменяющимися ветрами.",
      "In un duello di riparazione, seleziona un blocco recuperato. Toccare un plus sul tuo castello e premere Riparazione per trascorrere il turno di ricostruzione, o mirare attraverso per rispondere al fuoco. Prova dodici torri con venti mutevoli.",
    ],
    mend: ['修补', 'Repair', '補修', '수리', 'Réparer', 'Reparieren', 'Reparar', 'Reparar', "Sửa chữa", "Tamir et", "Perbaiki", "修補", "Ремонт", "Riparazione"],
    mended: [
      '这块砖补进了墙里。',
      'Block fitted back into the wall.',
      '壁を補修できた。',
      '벽을 수리했어요.',
      'Le mur est réparé.',
      'Mauer ausgebessert.',
      'Muro reparado.',
      'Muro reparado.',
      "Khối sắt được gắn vào tường.",
      "Blok duvara yerleşti.",
      "Blok yang dipasang kembali ke dinding.",
      "這塊磚補進了牆裡。",
      "Блок вставляется в стену.",
      "Blocco montato di nuovo nel muro.",
    ],
    mendTip: [
      '点自家加号补墙，或瞄准对面反击。',
      'Tap a plus to repair or aim across to fire back.',
      '＋で補修か、相手を狙って反撃。',
      '+를 눌러 수리하거나 적을 겨냥해요.',
      'Touchez un + pour réparer ou visez en face.',
      'Mit + reparieren oder zurückschießen.',
      'Pulsa + para reparar o apunta al rival.',
      'Toque em + para reparar ou mire no rival.',
      "Nhấn vào một dấu cộng để sửa chữa hoặc nhắm vào để bắn lại.",
      "Tamir etmek için artı işaretine basın veya ateş etmek için hedefe doğru basın.",
      "Tekan plus untuk memperbaiki atau bertujuan untuk menembak kembali.",
      "點自家加號補牆，或瞄準對面反擊。",
      "Нажмите плюс, чтобы ремонт или цель через огонь обратно.",
      "Toccare un plus per riparare o mirare attraverso per sparare indietro.",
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
    U = {};
    app.restore?.();
  }
  function undo() {
    if (active !== null || !history.length) return;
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
    $('pick').textContent = (app.label?.() || t('menu') + ' ' + (level + 1) + ' / ' + count) + ' ▾';
    $('branch').textContent = t(app.branchKey?.() || 'branch');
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
      if (text[id]) sheet.append(element('p', t(id)));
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
    panel(t('menu'), menu);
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
    const floorY = 424,
      rise = 46,
      cx = [114, 506],
      dir = [1, -1];
    const material = {
      w: { hp: 1, mass: 1, power: 1, speed: 412 },
      s: { hp: 3, mass: 2.2, power: 3, speed: 332 },
      g: { hp: 1, mass: 0.8, power: 2, speed: 482 },
      r: { hp: 8, mass: 1.7, power: 3, speed: 340 },
    };
    // Lintels span open bays. The repair arena has a symmetric blueprint
    // for both players so rebuilding any slot retains its contact geometry.
    const keeps = [
      ['sss', 'wgw', 'S'],
      ['s s', 'S', 'gwg'],
      ['www', 'S', 's s', 'W'],
      ['sgs', 'G', 'sws', 'gwg'],
      ['sws', 'sss', 'W', 'ggs'],
      ['gsg', 'W', 's s', 'S', 'www'],
      ['sss', 's s', 'W', 'wgw'],
      ['w w', 'G', 'sgs', 'S'],
      ['gwg', 'sgs', 'S', 'w w'],
      ['s s', 'S', 'gsg', 'W', 's s'],
      ['sss', 'W', 'ggg', 'sss', 'G'],
      ['wgw', 'S', 'sws', 'S', 'gwg'],
    ];
    function blueprint(s, p = s.turn) {
      return towers(s.i, p, true);
    }
    function repairSites(s, id) {
      if (s.mode < 3 || s.winner !== -1 || id >= 0 || !source(s, id)) return [];
      const p = s.turn,
        own = s.castles[p],
        power = material[source(s, id).m].power;
      const sites = [];
      for (let slot of blueprint(s)) {
        const old = own.find(b => b.id === slot.id);
        if (old?.hp === slot.hp) continue;
        const hp = min(slot.hp, (old?.hp || 0) + power);
        const piece = { ...slot, hp };
        const result = balance([...own.filter(b => b.id !== slot.id), piece]);
        if (!result.fallen.length && !result.lost)
          sites.push({ piece, gain: hp - (old?.hp || 0), result, added: !old });
      }
      return sites;
    }
    function patchAt(s, id, aim) {
      if (!aim || s.mode < 3 || !(id < 0) || (aim[0] - 310) * dir[s.turn] > 0) return null;
      return repairSites(s, id).find(
        ({ piece: b }) => abs(aim[0] - b.x) <= b.w / 2 + 2 && abs(aim[1] - b.y) < b.h / 2 + 1,
      );
    }
    function replyValue(s) {
      if (s.winner !== -1) return 0;
      const list = enumerate(s);
      if (!list.length) return -100;
      return list[0].value;
    }
    function counterplay(s, list) {
      const choices = list.slice(0, 7);
      const mood = s.i % 3;
      for (let j = 0; j < s.bins[s.turn].length; j++) {
        const id = -1 - j;
        for (let r of repairSites(s, id)) {
          const b = r.piece,
            v = attempt(s, id, [b.x, b.y]);
          const weight = b.cap ? 4.3 : b.z === 0 ? 3.5 : 1.5;
          choices.push({ v, value: weight * r.gain + (r.added ? 3 : 0) + (mood === 1 ? 4 : 0) });
        }
      }
      let best = null,
        top = -Infinity;
      for (let { v, value } of choices) {
        if (v.next.winner === s.turn) return v;
        const risk = replyValue(v.next);
        const reserve = v.next.bins[s.turn].length * 1.3;
        const gain = value + reserve - risk * [0.7, 1, 0.85][mood] - (v.intact && mood === 2 ? 5 : 0);
        if (gain > top) {
          best = v;
          top = gain;
        }
      }
      return best;
    }

    function towers(level, side, forge = false) {
      // Columns are listed from the rear to the exposed face. A capital letter
      // denotes a lintel carrying the course above, independent of the roof.
      const fronts = [
        ['s w'],
        ['w w'],
        ['s s', 'w w'],
        ['wgs'],
        ['gwg', 'wsw'],
        ['sss', 'www'],
        ['wsw', 'gsw'],
        ['s w', 's w', 'w w'],
        ['wsw', 'S', 'w w'],
        ['w s', 'W', 'swg'],
        ['gss', 'ssg', 'www'],
        ['sss', 'S', 'sss'],
        ['s s', 'S', 'wgs'],
        ['w s', 'W', 'sss', 'gsg'],
        ['ssg', 'www', 'sss', 'ggw'],
        ['s s', 'S', 's s', 's s'],
        ['sws', 'S', 'sss', 'wwg'],
        ['sss', 'sss', 'wgg', 'sss'],
        ['sss', 'S', 'sss', 'sss'],
        ['s s', 'S', 'ssw', 'G'],
        ['wsg', 'wsw', 'sss', 'sws'],
        ['s s', 's s', 'S', 'sss'],
        ['sss', 'ssw', 'sss', 'sss'],
        ['sss', 'sss', 'S', 'sss', 'sss'],
      ];
      const homes = [
        ['wss', 'wsw'],
        ['sws', 'ssw'],
        ['ssw', 'sss', 'wgw'],
        ['sws', 'S', 'wgs'],
        ['sss', 'gww', 'swg'],
        ['sss', 'S', 'sws', 'ggw'],
      ];
      const rows = forge
        ? keeps[level]
        : side
          ? fronts[level]
          : homes[level === 18 ? 5 : level % homes.length];
      const bricks = [];
      function add(k, m, x, z, w, cap = false) {
        bricks.push({
          id: k,
          m,
          x: cx[side] + dir[side] * x,
          z,
          y: floorY - (z + 0.5) * rise,
          w,
          h: rise,
          hp:
            material[m].hp +
            (w > 100 && !cap ? (level >= 18 ? 6 : 3) : 0) +
            (side && level >= 12 && m === 's' && w < 100 ? 1 : 0),
          cap,
        });
      }
      for (let z = 0; z < rows.length; z++) {
        const row = rows[z];
        if (row.length === 1) add(z * 3, row.toLowerCase(), 0, z, 166);
        else for (let k = 0; k < 3; k++) if (row[k] !== ' ') add(z * 3 + k, row[k], (k - 1) * 56, z, 54);
      }
      add(40, 'r', 0, rows.length, 166, true);
      add(41, 'w', -56, rows.length + 1, 51);
      if (level % 3 === 2) add(42, 'g', 56, rows.length + 1, 51);
      if (forge)
        for (let piece of bricks) {
          if (piece.cap) piece.hp = 10;
          else if (piece.z === 0) piece.hp += piece.m === 's' ? 2 : 3;
          else if (piece.w > 100) piece.hp += 1;
          if (!piece.cap && piece.hp <= 3 && balance(bricks.filter(b => b !== piece)).lost) piece.hp = 4;
        }
      return bricks;
    }
    // Vertical load transfer by contact intervals. A rigid row can straddle a gap
    // when its centre of mass remains between two supports. Recompute reactions
    // after every falling course, so removing a counterweight may tip its neighbour.
    function balance(pile) {
      let pieces = pile.slice(),
        fallen = [],
        shaky = false,
        loads = {};
      for (let pass = 0; pass <= pile.length; pass++) {
        let loose = new Set(),
          weights = {},
          warn = false;
        for (let b of pieces) {
          const wt = (material[b.m].mass * b.w) / 54 + (b.cap ? 1.8 : 0);
          weights[b.id] = { m: wt, q: wt * b.x };
        }
        for (let b of pieces.slice().sort((a, b) => b.z - a.z)) {
          if (b.z === 0) continue;
          const w = weights[b.id],
            x = w.q / w.m;
          let contacts = pieces
            .filter(k => k.z === b.z - 1)
            .map(k => ({ k, l: max(b.x - b.w / 2, k.x - k.w / 2), r: min(b.x + b.w / 2, k.x + k.w / 2) }))
            .filter(k => k.r - k.l >= 5)
            .sort((a, b) => a.l - b.l);
          if (!contacts.length || x < contacts[0].l - 1e-6 || x > contacts.at(-1).r + 1e-6) {
            loose.add(b.id);
            continue;
          }
          if (
            b.w > 100 &&
            ((contacts.length === 1 && contacts[0].k.w < 100) ||
              min(x - contacts[0].l, contacts.at(-1).r - x) < 14)
          )
            warn = true;
          const left = contacts[0],
            right = contacts.at(-1),
            a = min(x, (left.l + left.r) / 2),
            d = max(x, (right.l + right.r) / 2);
          function send(k, amount, place) {
            weights[k.id].m += amount;
            weights[k.id].q += amount * place;
          }
          if (contacts.length === 1 || d - a < 0.001) send(left.k, w.m, x);
          else {
            const part = (w.m * (d - x)) / (d - a);
            send(left.k, part, a);
            send(right.k, w.m - part, d);
          }
        }
        if (!loose.size) {
          shaky = warn;
          loads = weights;
          break;
        }
        fallen.push(...pieces.filter(b => loose.has(b.id)));
        pieces = pieces.filter(b => !loose.has(b.id));
      }
      const lost = !pieces.some(b => b.cap);
      return { pieces, fallen, lost, shaky: !lost && shaky, loads };
    }
    const allowance = i => (i < 3 ? 1 : i < 8 ? 2 : 3);
    function initial(i = 0, mode = 0) {
      let castles = [towers(i, 0), towers(i, 1)];
      if (mode >= 3) castles = [towers(i, 0, true), towers(i, 1, true)];
      else if (mode) castles[1] = castles[0].map(b => ({ ...b, x: 620 - b.x }));
      return {
        i,
        mode,
        castles,
        bins: [[], []],
        turn: 0,
        shots: [],
        pick: null,
        aim: null,
        high: false,
        winner: -1,
      };
    }
    function wind(s) {
      if (s.mode >= 3) return [-52, 58, 0, 74, -72, 28][(s.i + Math.floor(s.shots.length / 2)) % 6];
      if (s.i < 4) return 0;
      const k = [-44, 0, 48, -68, 36, -32, 74, -54];
      return k[(s.i + Math.floor(s.shots.length / (s.mode ? 2 : 1))) % k.length];
    }
    function source(s, id) {
      const p = s.turn;
      return id < 0 ? s.bins[p][-1 - id] : s.castles[p].find(b => b.id === id);
    }
    function extract(s, id) {
      const b = source(s, id);
      if (!b) return null;
      const after = balance(s.castles[s.turn].filter(k => id < 0 || k !== b));
      return { ...after, b, danger: after.lost ? 2 : after.fallen.length || after.shaky ? 1 : 0 };
    }
    function launcher(p, high = false) {
      return [221 + p * 178, high ? 249 : 402];
    }
    function target(s, x, y) {
      return [clamp(x, s.turn ? 13 : 331, s.turn ? 289 : 607), clamp(y, 104, floorY - 5)];
    }
    function flight(s, brick, aim, high) {
      const p = s.turn,
        [x, y] = launcher(p, high),
        [u, v] = target(s, ...aim);
      const g = 712,
        a = wind(s),
        duration = clamp((abs(u - x) / material[brick.m].speed) * (high ? 1.39 : 0.81), 0.39, 1.68);
      let vx = (u - x) / duration - (a * duration) / 2,
        vy = (v - y) / duration - (g * duration) / 2;
      // The sling has finite tension. Very high shots fall short when overloaded.
      const factor = min(1, 620 / Math.hypot(vx, vy));
      vx *= factor;
      vy = max(-558, vy * factor);
      const at = t => [x + vx * t + (a * t * t) / 2, y + vy * t + (g * t * t) / 2];
      let hit = null,
        end = 0,
        points = [];
      for (let k = 0; k <= 222; k++) {
        end = k / 120;
        const [X, Y] = at(end);
        points.push([X, Y]);
        hit =
          s.castles[1 - p].find(b => {
            const dx = max(0, abs(X - b.x) - b.w / 2 + 2),
              dy = max(0, abs(Y - b.y) - b.h / 2 + 2);
            return dx * dx + dy * dy <= 10 * 10;
          }) || null;
        if (hit || Y >= floorY - 9 || X < 0 || X > 620) break;
      }
      return { vx, vy, a, end, hit, points, goal: [u, v] };
    }
    function attempt(s, id, aim, high = false) {
      const p = s.turn,
        o = 1 - p,
        pull = extract(s, id);
      if (!pull || s.winner >= 0) return null;
      const next = {
        ...s,
        castles: s.castles.slice(),
        bins: s.bins.map(v => v.slice()),
        shots: [...s.shots, [id, ...aim, !!high]],
        pick: null,
        high: false,
        aim: null,
      };
      next.castles[p] = pull.pieces;
      if (id < 0) next.bins[p].splice(-1 - id, 1);
      if (pull.lost) {
        next.winner = o;
        return { next, pull, reason: 'own' };
      }
      if (s.mode >= 3 && id < 0 && (aim[0] - 310) * dir[p] <= 0) {
        const repair = patchAt(s, id, aim);
        if (!repair) return null;
        next.castles[p] = repair.result.pieces;
        next.turn = o;
        if (next.shots.length >= 24) next.winner = 2;
        return { next, pull, repair, reason: 'mended' };
      }
      const arc = flight(s, pull.b, aim, high),
        b = arc.hit,
        power = material[pull.b.m].power;
      let left = s.castles[o];
      if (b) left = left.map(k => (k !== b ? k : { ...b, hp: b.hp - power })).filter(k => k.hp > 0);
      const shake = balance(left);
      next.castles[o] = shake.pieces;
      const X = arc.points.at(-1)[0];
      const intact =
        pull.b.m !== 'g' &&
        (pull.b.m !== 'w' || !b || b.m === 'w' || b.m === 'g') &&
        X >= 0 &&
        X <= 620 &&
        (X - 310) * dir[p] > 0;
      if (intact && s.mode) {
        next.bins[o].push({ m: pull.b.m, hp: pull.b.hp });
        if (next.bins[o].length > 3) next.bins[o].shift();
      }
      const gone = b && b.hp <= power;
      let reason = !b ? 'miss' : gone ? 'crash' : 'dent';
      if (shake.lost) {
        next.winner = p;
        reason = 'dropped';
      } else if (!s.mode && next.shots.length >= allowance(s.i)) {
        next.winner = 1;
        reason = 'out';
      } else if (s.mode) {
        next.turn = o;
        if (next.shots.length >= 24) {
          next.winner = 2;
          reason = 'drawn';
        }
      }
      return { next, pull, arc, shake, intact, gone, reason };
    }
    function options(s) {
      const list = [...s.bins[s.turn].map((b, i) => -i - 1), ...s.castles[s.turn].map(b => b.id)];
      const best = new Map();
      for (let id of list) {
        const r = extract(s, id);
        if (!r || r.lost) continue;
        const cost = id < 0 ? -3 : r.fallen.length + r.danger;
        if (!best.has(r.b.m) || best.get(r.b.m).cost > cost) best.set(r.b.m, { id, cost });
      }
      return [...best.values()];
    }
    function enumerate(s) {
      const enemy = s.castles[1 - s.turn],
        moves = [];
      for (const { id, cost } of options(s)) {
        const seen = new Set();
        for (const b of enemy)
          for (const high of [false, true])
            for (let edge of [0, 1]) {
              const v = attempt(s, id, [round(b.x - dir[s.turn] * b.w * 0.33 * edge), b.y + 8 * edge], high);
              if (!v?.arc?.hit || seen.has(v.arc.hit.id)) continue;
              seen.add(v.arc.hit.id);
              const h = v.arc.hit,
                damage = min(h.hp, material[v.pull.b.m].power);
              const value = v.shake.lost
                ? 200
                : damage * 3 +
                  (v.gone ? 4 : 0) +
                  v.shake.fallen.length * 8 +
                  (v.shake.shaky ? 4 : 0) +
                  (h.cap ? 6 : 0) -
                  cost * 2 -
                  (v.intact && s.mode ? 3 : 0);
              moves.push({ v, value });
            }
      }
      return moves.sort((a, b) => b.value - a.value);
    }
    function ai(s) {
      const list = enumerate(s);
      if (s.mode >= 3) {
        const move = counterplay(s, list);
        if (move) return move;
      }
      if (!list.length) {
        const id = s.castles[s.turn][0].id;
        return attempt(s, id, [cx[1 - s.turn], floorY - 24]);
      }
      const difficulty = Math.floor(s.i / 8);
      const pick =
        difficulty === 2
          ? 0
          : difficulty === 1
            ? s.shots.length % 4 === 3
              ? 1
              : 0
            : (s.shots.length + s.i) % 4;
      return list[min(list.length - 1, pick)].v;
    }
    function replay(i, m, shots) {
      if (!Array.isArray(shots) || shots.length > 24) return null;
      let state = initial(i, m);
      for (let a of shots) {
        if (
          !Array.isArray(a) ||
          a.length !== 4 ||
          !Number.isInteger(a[0]) ||
          !Number.isFinite(a[1]) ||
          !Number.isFinite(a[2]) ||
          typeof a[3] !== 'boolean'
        )
          return null;
        const action = attempt(state, a[0], [a[1], a[2]], a[3]);
        if (!action) return null;
        state = action.next;
      }
      return state;
    }
    return {
      repairSites,
      patchAt,
      keeps,
      cx,
      dir,
      floorY,
      material,
      initial,
      allowance,
      wind,
      source,
      extract,
      balance,
      launcher,
      target,
      flight,
      attempt,
      options,
      enumerate,
      ai,
      replay,
    };
  })();
  const app = (() => {
    const teams = ['#b6563d', '#487786'];
    const versusBot = m => m === 1 || m === 3;
    const localPair = m => m === 2 || m === 4;
    function arenas(m) {
      const show = () => {
        panel(t(modes[m]), show);
        sheet.append(element('p', t('forgeRules')), grid(m, 12));
      };
      show();
    }
    function mending(s) {
      return M.patchAt(s, s.pick, s.aim);
    }
    function paintMend(s, an) {
      if (an?.act.repair) {
        const b = an.act.repair.piece,
          r = ease(an.t / 510);
        const x = ammoX(s.turn, -an.id - 1);
        at(
          x + (b.x - x) * r,
          493 + (b.y - 493) * r - sin(r * pi) * 62,
          () => brick({ ...b, w: 42 + (b.w - 42) * r, h: 37 + (b.h - 37) * r }, false, true),
          0.8 * (1 - r),
        );
        if (r > 0.85)
          for (let j = 0; j < 4; j++) shine(b.x + 34 * cos((j * pi) / 2), b.y + 30 * sin((j * pi) / 2), 0.85);
      } else if (!an && s.pick < 0) {
        const selected = mending(s);
        for (let { piece: b, gain } of M.repairSites(s, s.pick)) {
          const on = selected?.piece.id === b.id;
          box(
            b.x - b.w / 2 + 2,
            b.y - b.h / 2 + 2,
            b.w - 4,
            b.h - 4,
            6,
            on ? '#7fb888e0' : '#bad5ac8c',
            green,
            on ? 4 : 2,
          );
          badge(b.x, b.y, '+' + gain, on ? green : '#736039');
        }
      }
    }
    // The magnifier draws the same tower and evaluates the same first impact.
    // Its crosshair can be steered by touch or shifted in two-unit increments.
    function magnify(side = S.pick === null ? S.turn : 1 - S.turn) {
      if (busy() || S.winner !== -1) return;
      panel(t('scope'), () => magnify(side));
      const own = side === S.turn;
      const art = element('canvas'),
        g = art.getContext('2d');
      art.className = 'zoom';
      art.width = 702;
      art.height = 1080;
      art.setAttribute('aria-label', t(own ? 'ownTower' : 'targetTower'));
      const left = M.cx[side] - 117,
        top = 82;
      const caption = element('p', '', 'caption');
      function render() {
        const prev = C;
        C = g;
        try {
          g.setTransform(3, 0, 0, 3, -3 * left, -3 * top);
          g.lineJoin = 'round';
          g.lineCap = 'round';
          g.clearRect(left, top, 234, 360);
          const tower = S.castles[side],
            topBrick = tower.find(b => b.cap);
          for (let b of tower) {
            at(b.x, b.y, () => brick(b, own && S.pick === b.id));
            if (own) {
              const v = M.extract(S, b.id);
              if (v.danger === 1) badge(b.x - b.w / 2 + 8, b.y - 13, '!', '#9d6d30');
              else mark(b.x - b.w / 2 + 7, b.y - 13, !v.lost, 10);
            }
          }
          if (topBrick) crown(M.cx[side], topBrick.y - 34, side);
          let msg = own ? 'pickBrick' : 'aim';
          if (S.pick !== null) {
            let p = M.extract(S, S.pick);
            if (p.lost) msg = 'risk';
            else if (own) msg = p.danger ? 'shaky' : 'safe';
            else if (S.aim && !mending(S)) {
              const arc = M.flight(S, p.b, S.aim, S.high);
              const [x, y] = arc.goal;
              const h = arc.hit;
              if (h) box(h.x - h.w / 2 + 2, h.y - h.h / 2 + 2, h.w - 4, h.h - 4, 5, '#94c57a62', green, 3);
              line(chain(arc.points), '#ffffeb', 6);
              line(chain(arc.points), h ? green : red, 3, [5, 5]);
              mark(...arc.points.at(-1), !!h, 10);
              circle(x, y, 14, null, red, 2);
              line('M' + (x - 20) + ' ' + y + 'h40m-20 -20v40', red, 1.8);
              msg = h ? 'readyAim' : 'miss';
            }
          }
          caption.textContent = t(msg);
        } finally {
          C = prev;
        }
      }
      function spot(e) {
        const rect = art.getBoundingClientRect();
        const x = left + ((e.clientX - rect.left) * 234) / rect.width,
          y = top + ((e.clientY - rect.top) * 360) / rect.height;
        U.confirm = false;
        if (own) {
          const id = select(x, y);
          if (id !== null) {
            S.pick = id;
            S.aim = null;
          }
        } else aim(x, y);
        render();
        commit();
      }
      let pointer = null;
      art.onpointerdown = e => {
        if (e.button || pointer !== null) return;
        pointer = e.pointerId;
        art.setPointerCapture(pointer);
        spot(e);
      };
      art.onpointermove = e => {
        if (pointer === e.pointerId) spot(e);
      };
      art.onlostpointercapture = art.onpointercancel = () => {
        pointer = null;
      };
      art.onpointerup = e => {
        if (pointer === e.pointerId) {
          spot(e);
          pointer = null;
        }
      };
      const targets = row(
        button(t('ownTower'), () => magnify(S.turn), own ? 'on' : ''),
        button(
          t('targetTower'),
          () => {
            if (S.pick !== null) magnify(1 - S.turn);
            else caption.textContent = t('pickBrick');
          },
          !own ? 'on' : '',
        ),
      );
      sheet.append(targets, art, caption);
      if (!own) {
        const arrows = ['←', '↑', '↓', '→'].map((v, i) =>
          button(v, () => {
            const [x, y] = S.aim && !mending(S) ? S.aim : [M.cx[side], 332];
            aim(x + [-2, 0, 0, 2][i], y + [0, -2, 2, 0][i]);
            render();
            commit();
          }),
        );
        sheet.append(row(...arrows));
      }
      sheet.append(
        row(
          button(t(S.high ? 'low' : 'high'), () => {
            S.high = !S.high;
            commit();
            magnify(side);
          }),
          button(t('done'), close, 'prime'),
        ),
      );
      render();
    }

    const modes = ['practice', 'ai', 'hotseat', 'forgeAI', 'forgePair'];
    const film = () => U.film != null;
    const state = () => (film() ? U.scene : S);
    const busy = () => !!(U.flight || U.bot || film());
    function valid(s, i, m) {
      if ((m >= 3 && i >= 12) || s.i !== i || s.mode !== m || typeof s.high !== 'boolean') return false;
      const expected = M.replay(i, m, s.shots);
      return (
        expected &&
        s.turn === expected.turn &&
        s.winner === expected.winner &&
        JSON.stringify(s.castles) === JSON.stringify(expected.castles) &&
        JSON.stringify(s.bins) === JSON.stringify(expected.bins) &&
        (s.pick === null || !!M.source(s, s.pick)) &&
        (!s.aim || (Array.isArray(s.aim) && s.aim.length === 2 && s.aim.every(Number.isFinite)))
      );
    }
    function crown(x, y, p, a = 0, z = 1) {
      at(
        x,
        y,
        () => {
          path(
            'M-40 -25L-18 -9L0 -37L19 -10L39 -27L31 6H-29Z',
            mix(-2, -34, 12, 5, '#ffdf7c', '#e6a039'),
            ink,
            2.6,
          );
          path('M-27 -10L-16 -3L0 -23L14 -4L28 -11L23 1H-23Z', '#f7c663', null);
          box(-34, 1, 68, 10, 5, '#f8ba45', ink, 2.4);
          for (let [x, y] of [
            [-40, -25],
            [0, -37],
            [39, -27],
          ])
            circle(x, y, 4.6, '#ffe497', ink, 2.2);
          path('M0 -19L8 -9L0 -1L-8 -9Z', teams[p], ink, 1.5);
          line('M-26 5H-5', white, 2);
          shine(1, -11, 0.43, white);
        },
        a,
        z,
      );
    }
    function brick(b, selected = false, ui = true) {
      const { m, w, h, hp } = b,
        l = -w / 2 + 2,
        y = -h / 2 + 2;
      let colors = {
        s: ['#a7c6c3', '#769899'],
        w: ['#f9d38b', '#cd8e54'],
        g: ['#efa882', '#d1684e'],
        r: ['#d6c7b7', '#a4937a'],
      }[m];
      box(l, y + 2, w - 4, h - 5, 6, colors[1], selected ? green : ink, selected ? 4 : 2.2);
      const shape = box(
        l + 1,
        y,
        w - 6,
        h - 9,
        6,
        mix(l, y, -l, -y, ...colors),
        selected ? green : ink,
        selected ? 4 : 1.8,
      );
      C.save();
      C.clip(shape);
      line('M' + (l + 6) + ' ' + (y + 5) + 'H' + (-l - 6), '#fff1cebc', 2.8);
      if (m === 'w') {
        for (let j = 0; j < 3; j++) line('M' + l + ' ' + (j * 8 - 10) + 'q12 -5 27 0t32 0', '#ad7447a6', 1.2);
        ellipse(l + 16, -4, 8, 3, null, '#af7448', 1.4);
      } else if (m === 'g') {
        for (let x = l; x < -l; x += 21) line('M' + x + ' 1l10 -6 11 6', '#ffdfae', 2.4);
      } else {
        for (let i = 0; i < 8; i++)
          dot(l + 5 + ((i * 53) % (w - 15)), y + 8 + ((i * 17) % 22), 1 + (i % 2), '#465f582a');
        line('M' + (l + 3) + ' 0l7 -5 6 3', '#fff9daa1', 1.7);
        if (b.cap)
          for (let x of [-55, 55]) {
            circle(x, -1, 7, '#e3c48f', ink, 1.5);
            line('M' + (x - 3) + ' -4l6 6', ink, 1.3);
          }
      }
      const initial = M.material[m].hp;
      if (hp < initial) line('M-8 -22L-13 -8L-7 -4L-16 2L-15 18M-7 -4L-1 3', ink, 2);
      C.restore();
      if (ui) {
        const x = w > 90 ? 0 : 6;
        circle(x, -1, 12, '#fff8e4dc', null);
        label(x, 0, hp, 19, dark);
      }
    }
    function launcher(p, high, loaded) {
      const [x, y] = M.launcher(p, high);
      at(
        x,
        y,
        () => {
          if (high) {
            line('M-6 28L-15 171M6 28L16 171', ink, 12);
            line('M-6 28L-15 171M6 28L16 171', '#cb9056', 8);
            line('M-10 56L11 102L-13 152', ink, 6);
          }
          path('M-9 23L-24 -3L-15 -5L0 10L14 -6L23 -3L7 23Z', '#c89154', ink, 2.4);
          line('M-20 -3Q0 21 20 -3', '#97644e', 4);
          if (loaded) at(0, -5, () => brick({ ...loaded, w: 35, h: 31 }, false, false), 0.14);
        },
        0,
        M.dir[p],
        1,
      );
    }
    function ammoX(p, j) {
      return M.cx[p] + (j - 1) * 61;
    }
    function preview(s, plucked, target, arc, ghost) {
      if (!plucked || s.winner !== -1) return;
      const p = s.turn,
        o = 1 - p,
        b = plucked.b;
      const color = plucked.lost ? red : plucked.danger ? '#b57a2c' : green;
      at(
        310,
        83,
        () => {
          const strike = arc?.hit,
            damage = M.material[b.m].power;
          const act =
            target && !plucked.lost ? M.attempt(s, b.id !== undefined ? b.id : s.pick, target, s.high) : null;
          const lost = act?.shake?.lost;
          const width = plucked.lost || !strike ? 172 : 278;
          box(-width / 2, -26, width, 51, 17, '#fff9eb', color, 1.9);
          if (plucked.lost) {
            crown(-44, 5, p, 0.34, 0.63);
            arrow(-6, 0, pi / 2, 0.82, red);
            mark(40, 1, false, 15);
            return;
          }
          let x = -width / 2 + 28;
          at(x, 0, () => brick({ ...b, w: 42, h: 37 }, false, false));
          for (let i = 0; i < damage; i++) shine(x + 32 + i * 16, 0, 0.74, '#bf7628');
          if (!strike) {
            arrow(42, 0, 0, 0.7, color);
            return;
          }
          arrow(x + 91, 0, 0, 0.74, color);
          at(x + 133, 0, () => brick({ ...strike, w: 50, h: 40 }, false, false));
          label(x + 133, 0, max(0, strike.hp - damage), 20, dark);
          if (strike.hp <= damage) line('M' + (x + 115) + ' 17l34 -34', red, 3);
          crown(93, 5, o, lost ? 0.62 : 0, 0.61);
          if (lost) arrow(122, 1, pi / 2, 0.77, red);
        },
        0,
        0.91,
        0.91,
        ghost ? 0.76 : 1,
      );
    }
    function stage(s, ts) {
      const an = U.flight,
        side = s.turn,
        other = 1 - side;
      const demo = !paintOnly && !an && !s.i && !s.mode && !s.shots.length && s.pick === null;
      const pick = an ? an.id : demo ? 41 : s.pick;
      const plucked = an?.act.pull || M.extract(s, pick);
      const localTime = an ? an.t : 0,
        hitTime = an ? an.arrive : 0;
      const hit = an && localTime >= hitTime && !!an.act.arc;
      for (let p = 0; p < 2; p++) {
        const x = M.cx[p],
          k = teams[p];
        shadow(x, 438, 107, 12);
        box(x - 101, 421, 202, 20, 8, '#c5b082', ink, 2);
        line('M' + (x - 93) + ' 425h185', '#fce3aa', 3);
        if (!paintOnly) {
          box(x - 72, 10, 144, 43, 15, p === side ? k : white, k, 2);
          const glyph = p === side ? white : k;
          label(x - 32, 33, p === 0 ? 'Ⅰ' : 'Ⅱ', 26, glyph);
          if (versusBot(s.mode) && p === 1) {
            box(x - 8, 20, 42, 26, 9, null, glyph, 2);
            dot(x + 4, 32, 3, glyph);
            dot(x + 22, 32, 3, glyph);
            line('M' + (x + 12) + ' 18v-5', glyph, 2.5);
          } else arrow(x + 19, 32, p * pi, 0.94, glyph);
        }
        const collapse = an && (p === side ? an.act.pull : hit ? an.act.shake : null);
        const f = collapse ? clamp((localTime - (p === side ? 0 : hitTime)) / 590, 0, 1) : 0;
        let tower = s.castles[p];
        for (let b of tower) {
          const isPicked = p === side && pick === b.id;
          if (an && isPicked) continue;
          const fallen = collapse?.fallen.some(k => k.id === b.id);
          const shattered = hit && p === other && an.act.gone && b.id === an.act.arc.hit?.id;
          let x = b.x,
            y = b.y,
            a = 0;
          if (fallen || shattered) {
            if (f >= 1) continue;
            let d = b.x >= M.cx[p] ? 1 : -1;
            x += d * f * 44;
            y += (451 - y) * f * f;
            a = d * (0.05 + f * 0.87);
          } else if (collapse?.shaky && f > 0 && !reduce.matches) {
            x += sin(f * 18) * 6 * (1 - f);
            a = sin(f * 18) * 0.04 * (1 - f);
          }
          at(
            x,
            y,
            () => {
              brick(b, isPicked, !paintOnly);
              if (!paintOnly && p === side && !an && U.loads) {
                const danger = M.extract(s, b.id).danger;
                if (danger !== 1) mark(-b.w / 2 + 7, -14, danger === 0, 10);
                else badge(-b.w / 2 + 7, -14, '!', '#b47524');
              }
              if (!paintOnly && !an && p === side && plucked?.fallen.some(k => k.id === b.id))
                box(-b.w / 2 + 2, -b.h / 2 + 2, b.w - 4, b.h - 4, 5, '#da694b55', red, 2);
            },
            a,
            1,
            1,
            fallen || shattered ? 1 - f * f : 1,
          );
        }
        const roof = tower.find(b => b.cap);
        if (roof) {
          const drop = collapse?.lost ? f : 0;
          const lean = collapse?.shaky && f > 0 ? sin(f * 15) * 0.11 * (1 - f) : 0;
          crown(
            x + drop * 42 * M.dir[p],
            roof.y - 34 + (417 - (roof.y - 34)) * drop * drop,
            p,
            lean + drop * 1.48 * M.dir[p],
          );
        } else crown(x + 42 * M.dir[p], 411, p, 1.51 * M.dir[p]);
        if (!paintOnly && s.mode) {
          for (let i = 0; i < 3; i++) {
            const a = s.bins[p][i],
              x = ammoX(p, i);
            box(x - 27, 466, 54, 53, 11, '#f7f0df', '#bfa780', 1.6);
            if (a) at(x, 493, () => brick({ ...a, w: 49, h: 44 }, p === side && pick === -i - 1));
            else dot(x, 493, 3, '#cbbba0');
          }
        }
      }
      if (s.mode >= 3) paintMend(s, an);
      const high = an ? an.high : s.high;
      const [X, Y] = M.launcher(side, high);
      launcher(side, high, !an && plucked?.b);
      const target = demo ? [450, 401] : mending(s) ? null : s.aim;
      const arc =
        an?.act.arc ||
        (!an && plucked && target && !plucked.lost ? M.flight(s, plucked.b, target, high) : null);
      if (!an && !paintOnly && !mending(s)) preview(s, plucked, target, arc, demo);
      if (arc) {
        let k = an
          ? round(clamp((localTime - 420) / max(1, an.arrive - 420), 0, 1) * (arc.points.length - 1))
          : arc.points.length - 1;
        const path = chain(arc.points.slice(0, k + 1));
        if (!paintOnly) {
          line(path, '#fffbe9d9', 7);
          line(path, arc.hit ? green : red, 3.2, [6, 9]);
          if (!an) {
            const [x, y] = arc.points.at(-1);
            circle(x, y, 14, '#fff7d7ad', arc.hit ? green : red, 3);
            dot(x, y, 4);
            const [u, v] = arc.goal;
            if (dist(x, y, u, v) > 23) {
              circle(u, v, 11, null, ink, 1.8);
              line('M' + (u - 16) + ' ' + v + 'h32m-16 -16v32', ink, 1.8);
            }
          }
        }
        if (an && !hit) {
          const b = plucked.b;
          const r = ease(localTime / 420);
          const x0 = an.id < 0 ? ammoX(side, -an.id - 1) : b.x,
            y0 = an.id < 0 ? 490 : b.y;
          const [x, y] = arc.points[k];
          at(
            x0 * (1 - r) + x * r,
            y0 * (1 - r) + y * r - 42 * sin(r * pi),
            () => brick({ ...b, w: 40, h: 34 }, false, false),
            localTime * 0.009,
          );
        }
        if (hit) {
          const [x, y] = arc.points.at(-1),
            r = clamp((localTime - hitTime) / 440, 0, 1);
          for (let j = 0; j < 8; j++) {
            let a = (j * pi) / 4 + 0.35;
            shine(x + cos(a) * (22 + r * 37), y + sin(a) * (19 + r * 40), 1 - r, j % 2 ? gold : red);
          }
        }
      }
      if (paintOnly) return;
      const w = M.wind(s);
      if (w)
        at(310, 31, () => {
          arrow(0, -5, w < 0 ? pi : 0, 1.21, blue);
          label(0, 16, abs(w), 15, ink);
        });
      if (!s.mode) {
        for (let i = 0; i < M.allowance(s.i); i++) {
          const x = 310 + (i - (M.allowance(s.i) - 1) / 2) * 42;
          circle(x, 495, 13, i >= s.shots.length ? gold : '#e3dcca', '#ad8458', 2);
          if (i >= s.shots.length) shine(x, 495, 0.61, white);
        }
      }
      if (!an && plucked && !demo) {
        const c = plucked.danger === 2 ? red : plucked.danger === 1 ? '#bd7a2a' : green;
        badge(310, 360, plucked.danger === 2 ? '×' : plucked.danger === 1 ? '!' : '✓', c);
        for (let j = 0; j < M.material[plucked.b.m].power; j++)
          shine(310 + (j - (M.material[plucked.b.m].power - 1) * 0.5) * 19, 392, 0.72, c);
      }
      if (demo) {
        arrow(36, 220, pi * 0.36, 1.12, red);
        if (!reduce.matches) {
          const n = round((arc.points.length - 1) * clamp(((ts % 2700) - 500) / 1540, 0, 1));
          at(
            ...arc.points[n],
            () => brick({ ...plucked.b, w: 32, h: 28 }, false, false),
            n * 0.19,
            1,
            1,
            0.84,
          );
        }
      }
    }
    function holdReplay() {
      const record = { i: S.i, mode: S.mode, shots: S.shots, guided: !!S.guided };
      if (!Array.isArray(book.films)) book.films = [];
      book.films = [record, ...book.films.filter(f => JSON.stringify(f) !== JSON.stringify(record))].slice(
        0,
        6,
      );
    }
    function watch(r) {
      let valid;
      try {
        valid = M.replay(r.i, r.mode, r.shots);
      } catch {}
      if (!valid || valid.winner === -1) return;
      close();
      U = { film: r, scene: M.initial(r.i, r.mode), wait: 180 };
      refresh();
      request();
    }
    function gallery() {
      panel(t('album'), gallery);
      const best = bestRoute();
      if (best) sheet.append(button('★ ' + t('best'), () => watch(best), 'prime'));
      if (!Array.isArray(book.films) || !book.films.length) {
        sheet.append(element('p', t('empty')));
        return;
      }
      book.films.forEach((r, j) => {
        if (
          index(r?.i, count) &&
          index(r.mode, 5) &&
          r.i < (r.mode >= 3 ? 12 : count) &&
          Array.isArray(r.shots)
        )
          sheet.append(
            button(
              (r.guided ? '? ' : '') + '▷ ' + t(modes[r.mode]) + ' ' + (r.i + 1) + ' · ' + r.shots.length,
              () => watch(r),
            ),
          );
      });
    }
    function modesPanel() {
      panel(t('branch'), modesPanel);
      modes.slice(0, 3).forEach((k, m) =>
        sheet.append(
          button(
            t(k),
            () => {
              close();
              visit(level, m);
            },
            mode === m ? 'on' : '',
          ),
        ),
      );
      sheet.append(
        row(
          button(t('forgeAI'), () => arenas(3)),
          button(t('forgePair'), () => arenas(4)),
        ),
        element('p', t('forgeRules')),
        element('p', t('rules')),
      );
    }
    function summary() {
      const local = localPair(mode);
      const score =
        S.winner === 0
          ? !mode &&
            S.shots.length > [1, 1, 1, 2, 2, 2, 2, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 3, 2, 2, 2, 3, 3][level]
            ? 2
            : 3
          : 0;
      const title = mode
        ? S.winner === 0
          ? 'redWon'
          : S.winner === 1
            ? 'blueWon'
            : 'drawn'
        : score
          ? 'complete'
          : 'again';
      const reason =
        S.winner === 2
          ? 'drawn'
          : S.castles[1 - S.turn].some(b => b.cap) && !S.castles[S.turn].some(b => b.cap)
            ? 'own'
            : S.castles.every(v => v.some(b => b.cap))
              ? 'out'
              : 'dropped';
      if (!local) award(score);
      result(score, reason, {
        title,
        rated: !local,
        more: () => sheet.append(button(t('album'), () => watch(S))),
        ...(mode ? { action: 'branch', next: modesPanel } : {}),
      });
    }
    function animate(act, id, high) {
      U.flight = { act, id, high, t: 0, arrive: 420 + (act.arc ? act.arc.end * 680 : 0) };
      U.bot = 0;
      request();
      refresh();
    }
    function settle() {
      const v = U.flight.act;
      U.flight = null;
      if (film()) {
        U.scene = v.next;
        if (U.scene.winner >= 0) {
          U.end = 1000;
        } else U.wait = 330;
        refresh();
        return;
      }
      S = v.next;
      U = {};
      if (S.winner !== -1) {
        holdReplay();
        commit();
        summary();
        return;
      }
      if (versusBot(mode) && S.turn === 1) U.bot = 840;
      if (localPair(mode)) {
        const next = () => {
          panel(t(S.turn ? 'blueTurn' : 'redTurn'), next);
          sheet.append(element('p', t('pass')), button(t('resume'), close, 'prime'));
        };
        next();
      }
      commit();
      if (!mode || v.repair) flash(v.reason);
    }
    function hint() {
      function tryMoves(s) {
        const list = M.enumerate(s);
        for (let { v } of list) if (v.next.winner === 0 || (v.next.winner < 0 && tryMoves(v.next))) return v;
      }
      if (mode || busy() || S.winner !== -1) return;
      const v = tryMoves(S);
      if (!v) return flash('out');
      const [id, x, y, h] = v.next.shots.at(-1);
      S.pick = id;
      S.aim = [x, y];
      S.high = h;
      assisted();
      commit();
    }
    function select(x, y) {
      const p = S.turn;
      const b = S.castles[p].find(v => abs(v.x - x) < v.w / 2 + 1 && abs(v.y - y) < 25);
      if (b) return b.id;
      if (mode && y > 452) {
        const i = round((x - M.cx[p]) / 61) + 1;
        if (S.bins[p][i]) return -1 - i;
      }
      return null;
    }
    function aim(x, y) {
      if (S.mode >= 3 && S.pick < 0) {
        const r = M.patchAt(S, S.pick, [x, y]);
        if (r) {
          S.aim = [r.piece.x, r.piece.y];
          return;
        }
      }
      if ((x - 310) * M.dir[S.turn] > 0 && S.pick !== null) S.aim = M.target(S, round(x), round(y));
    }
    function go() {
      if (film()) {
        U = {};
        app.restore();
        return;
      }
      if (busy()) return;
      if (S.winner >= 0) return summary();
      if (S.pick === null) return flash(!level && !mode ? 'tutorial' : 'pickBrick');
      const risky = M.extract(S, S.pick).lost;
      if (risky && !U.confirm) {
        U.confirm = true;
        return flash('risk');
      }
      if (!S.aim && !risky) return flash('aim');
      const act = M.attempt(S, S.pick, S.aim || [310, 310], S.high);
      if (!act) {
        S.aim = null;
        return flash('aim');
      }
      remember();
      animate(act, S.pick, S.high);
    }
    function step(dt) {
      if (U.flight) {
        const f = U.flight;
        f.t += dt * (reduce.matches ? 4 : 1);
        if (f.t >= (f.act.arc ? f.arrive : 0) + 680) settle();
        return true;
      }
      if (film()) {
        if (U.end) {
          U.end -= dt;
          if (U.end <= 0) {
            U = {};
            app.restore();
            refresh();
          }
          return true;
        }
        U.wait -= dt;
        if (U.wait <= 0) {
          const [id, x, y, h] = U.film.shots[U.scene.shots.length];
          animate(M.attempt(U.scene, id, [x, y], h), id, h);
        }
        return true;
      }
      if (U.bot) {
        U.bot -= dt;
        if (U.bot <= 0) {
          const act = M.ai(S),
            [id, , , high] = act.next.shots.at(-1);
          animate(act, id, high);
        }
        return true;
      }
      return !reduce.matches && !S.i && !S.mode && !S.shots.length && S.pick === null;
    }
    return {
      initial: M.initial,
      valid,
      modes: 5,
      limit: m => (m >= 3 ? 12 : count),
      help() {
        sheet.append(element('p', t('forgeRules')));
      },
      restore() {
        if (versusBot(S.mode) && S.turn === 1 && S.winner === -1) U.bot = 700;
      },
      draw(ts) {
        stage(state(), ts);
      },
      step,
      down(x, y) {
        if (S.winner !== -1) return;
        U.confirm = false;
        if (mode >= 3 && S.pick < 0 && M.patchAt(S, S.pick, [x, y])) {
          aim(x, y);
          return;
        }
        const id = select(x, y);
        if (id !== null) {
          S.pick = id;
          S.aim = null;
          U.loads = false;
        } else aim(x, y);
      },
      move(x, y) {
        if (S.winner === -1) aim(x, y);
      },
      up(x, y) {
        if (S.winner === -1) aim(x, y);
      },
      busy,
      go,
      gallery,
      branch: modesPanel,
      noUndo: () => film() || localPair(mode),
      button: () =>
        film() ? 'exit' : S.winner >= 0 ? 'view' : U.confirm ? 'unsafe' : mending(S) ? 'mend' : 'fire',
      disabled: () => busy() && !film(),
      label: () => (mode ? t(modes[mode]) + ' ' + (level + 1) : null),
      status: () =>
        film()
          ? '▷ ' + (U.scene.shots.length + 1) + ' / ' + U.film.shots.length
          : mode
            ? '⚑ ' + (S.shots.length + 1) + ' / 24'
            : M.allowance(level) - S.shots.length + ' / ' + M.allowance(level),
      tip() {
        if (film()) return t('album');
        if (U.flight?.act.pull.lost) return t(S.turn && versusBot(mode) ? 'dropped' : 'own');
        if (U.bot || (U.flight && versusBot(mode) && S.turn === 1)) return t('thinking');
        if (S.winner !== -1)
          return t(
            !mode && !S.castles[0].some(b => b.cap)
              ? 'own'
              : mode
                ? S.winner === 2
                  ? 'drawn'
                  : S.winner === 0
                    ? 'redWon'
                    : 'blueWon'
                : S.winner === 0
                  ? 'dropped'
                  : 'out',
          );
        if (S.pick < 0 && mode >= 3 && M.repairSites(S, S.pick).length) return t('mendTip');
        if (U.loads) return t('loadHint');
        if (!level && !mode && S.pick === null && !S.shots.length) return t('tutorial');
        if (S.pick === null) return t(S.bins[S.turn].length ? 'reclaim' : 'pickBrick');
        const risk = M.extract(S, S.pick).danger;
        return t(risk === 2 ? 'risk' : !S.aim ? 'aim' : risk ? 'shaky' : 'safe');
      },
      tools: () =>
        film()
          ? []
          : [
              [
                S.high ? 'low' : 'high',
                () => {
                  S.high = !S.high;
                  U.confirm = false;
                  commit();
                },
                S.high,
                busy() || S.winner !== -1,
              ],
              [
                'power',
                () => {
                  U.loads = !U.loads;
                  refresh();
                  request();
                },
                U.loads,
                busy(),
              ],
              ['scope', () => magnify(), false, busy() || S.winner !== -1],
              ...(!mode ? [['hint', hint, false, busy() || S.winner !== -1]] : []),
            ],
      menu() {
        sheet.children[0].after(
          row(
            button(t('forgeAI'), () => arenas(3)),
            button(t('forgePair'), () => arenas(4)),
          ),
        );
        for (let m of [1, 2]) sheet.append(element('h2', t(modes[m])), grid(m));
      },
    };
  })();
  const safe = fn => () => {
    if (active === null) fn();
  };
  $('pick').onclick = safe(menu);
  $('help').onclick = safe(help);
  $('gallery').onclick = safe(() => app.gallery());
  $('branch').onclick = safe(() => app.branch());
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
  const resumeMode = !F && index(book.mode, app.modes || 4) ? book.mode : 0;
  visit(index(level, app.limit?.(resumeMode) || count) ? level : 0, resumeMode);
  fit();
})();
