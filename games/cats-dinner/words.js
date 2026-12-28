(() => {
  'use strict';
  const keys = [
    'title','how','select','level','undo','hint','reset','soundOn','soundOff','close','back','next','again','more','less',
    'goal','rule','inspect','see','sleep','empty','many','rollback','safe','eating','hinted','undoOk',
    'stuck','stranded','blocked','win','complete','clean','fair','helped','better','count','progress',
    'help1','help2','help3','help4','keys','medals','labels','tin','cat','nap','fed','prev'
  ];
  const rows = {
    'zh-CN': [
      '开罐啦！','怎么玩','选关','第 {n} 关','撤销','提示','重来','打开音效','关闭音效','关闭','继续','下一关','再玩一次','下一页','上一页',
      '点开罐头，只让一只醒猫看见','只看横竖。猫挡视线，矮罐头不挡。','点猫看视线，点罐头开饭。','这只猫看得见 {n} 个罐头','睡着啦，还是会挡住视线','没有醒猫看见这罐','哎呀，{n} 只猫撞到一起啦！','罐头放回去了，换一罐试试。','只有一只猫看见','开饭啦！','先开圈起来的这一罐','退回到上一步了',
      '还有猫饿着呢','有只猫再也看不到罐头了。回去给它留一罐吧。','剩下的罐头没法分完。回去换个顺序吧。','全都吃饱啦！','60 关全通啦！','一气呵成，三条小鱼！','没用提示，收下两条小鱼！','在提示下喂饱了全家。','不用提示、不失误、不撤销，赢三条鱼。','喂饱了 {n} 只猫','已完成 {n} / {all} 关',
      '点罐头。横竖看得见它的醒猫都会来。只能来一只！','点猫看视线。猫会挡住后面的猫，矮罐头不会。','吃饱的猫趴在罐头那一格，继续挡住视线。','没猫来或撞了头，就换一罐。喂饱全家就过关。','方向键选位，空格或 A 确认。Z / X 撤销，H / Y 提示，R / RB 重来。','通关得一条鱼，不用提示得两条，再零失误、零撤销得三条。','甲乙丙','开罐，{r} 行 {c} 列','查看猫的视线，{r} 行 {c} 列','睡猫，{r} 行 {c} 列','已喂饱 {n} / {all} 只','上一关'
    ],
    en: [
      'Dinner Time!','How to play','Choose a level','Level {n}','Undo','Hint','Retry','Sound on','Mute','Close','Continue','Next level','Play again','Next page','Previous page',
      'Tap a tin only one awake cat can see','Look along rows and columns. Cats block sight. Tins don’t.','Tap a cat to see its view. Tap a tin to open it.','Tins in sight · {n}','Asleep, but still blocking the view','No awake cat saw that tin','Bonk! {n} cats went for it!','The tin is back. Try another.','Just one cat sees it','Dinner’s served!','Try the circled tin first','Last move undone',
      'Still hungry!','One cat can no longer reach any tin. Undo and save one for it.','The remaining tins won’t feed everyone. Undo and try another order.','Full tummies!','All levels cleared!','Perfect run! Three fish!','Two fish for solving it without hints!','Everyone ate with a little help.','Earn three fish with no hints, misses or undos.','Cats fed · {n}','Levels cleared · {n} / {all}',
      'Tap a tin. Every awake cat that sees it along a row or column comes running. You need exactly one.','Tap a cat to see its view. Cats block sight, low tins don’t.','After dinner, the cat sleeps on the tin’s square and still blocks sight.','No takers or a head bump? Try another tin. Feed everyone to win.','Arrows to move, Space or A to choose. Z / X to undo, H / Y for a hint, R / RB to retry.','One fish for finishing, two without hints, three if you also avoid misses and undos.','ABC','Open tin, row {r}, column {c}','Show view, row {r}, column {c}','Sleeping cat, row {r}, column {c}','Fed {n} of {all}','Previous level'
    ],
    ja: [
      '缶を開けよう！','遊び方','ステージ選択','ステージ {n}','戻す','ヒント','やり直す','音をオン','音をオフ','閉じる','続ける','次へ','もう一度','次のページ','前のページ',
      '起きている猫が1匹だけ見える缶をタップ','縦横だけ。猫は視線を遮り、低い缶は遮りません。','猫をタップで視線を確認。缶をタップでごはん。','この猫から見える缶は {n} 個','眠っていても視線を遮ります','起きている猫には見えません','ごっつん！ {n} 匹来ちゃった！','缶を戻しました。別の缶で試してね。','1匹だけ見ています','ごはんだよ！','丸で囲んだ缶から開けよう','一手戻しました',
      'まだお腹がぺこぺこ','もう缶が届かない猫がいます。戻って缶を残そう。','残りの缶では全員に行き渡りません。戻って順番を変えよう。','みんな満腹！','全ステージクリア！','完璧！ お魚3匹！','ヒントなしでお魚2匹！','ヒントを使って全員満腹。','ヒントもミスも手戻りもなしでお魚3匹。','満腹の猫 {n} 匹','クリア {n} / {all}',
      '缶をタップ。縦横に缶が見える起きた猫が集まります。1匹だけなら成功！','猫をタップで視線を確認。猫は視線を遮り、低い缶は遮りません。','満腹の猫は缶があったマスで眠り、視線を遮り続けます。','誰も来ないときやぶつかったときは別の缶へ。全員満腹でクリア。','矢印で選択、スペースか A で決定。Z / X で戻す、H / Y でヒント、R / RB でやり直し。','クリアでお魚1匹、ヒントなしで2匹。さらにミスも手戻りもなければ3匹。','ABC','{r}行{c}列の缶を開ける','{r}行{c}列の猫の視線を見る','{r}行{c}列の眠る猫','満腹 {n} / {all} 匹','前のステージ'
    ],
    ko: [
      '캔을 따자!','게임 방법','단계 선택','{n}단계','무르기','힌트','다시','소리 켜기','소리 끄기','닫기','계속','다음 단계','다시 하기','다음 쪽','이전 쪽',
      '깨어 있는 한 마리만 보는 캔을 눌러요','가로세로만 봐요. 고양이는 시야를 가리지만 낮은 캔은 괜찮아요.','고양이를 눌러 시야를 보고 캔을 눌러 열어요.','이 고양이에게 보이는 캔 {n}개','잠들어도 시야를 가려요','깨어 있는 고양이가 아무도 못 봤어요','쿵! {n}마리가 부딪혔어요!','캔을 돌려놓았어요. 다른 캔을 눌러요.','한 마리만 봤어요','밥 먹자!','동그라미 친 캔부터 열어요','한 수 물렀어요',
      '아직 배가 고파요','더는 캔을 볼 수 없는 고양이가 있어요. 돌아가서 캔을 남겨 주세요.','남은 캔을 모두 나눠 줄 수 없어요. 돌아가서 순서를 바꿔요.','모두 배불러요!','모든 단계 완료!','완벽해요! 물고기 세 마리!','힌트 없이 물고기 두 마리!','힌트로 모두 배불리 먹었어요.','힌트, 실수, 무르기 없이 물고기 세 마리를 얻어요.','배부른 고양이 {n}마리','완료 {n} / {all}',
      '캔을 누르면 가로나 세로로 캔이 보이는 깨어 있는 고양이가 모두 달려와요. 딱 한 마리만 오면 돼요.','고양이를 누르면 시야가 보여요. 고양이는 시야를 가려도 낮은 캔은 가리지 않아요.','배부른 고양이는 캔이 있던 칸에서 자며 계속 시야를 가려요.','아무도 안 오거나 부딪히면 다른 캔을 열어요. 모두 먹으면 성공!','방향키로 이동, 스페이스 또는 A로 선택. Z / X 무르기, H / Y 힌트, R / RB 다시 하기.','완료하면 물고기 한 마리, 힌트 없이 두 마리, 실수와 무르기도 없으면 세 마리예요.','ABC','{r}행 {c}열 캔 열기','{r}행 {c}열 고양이 시야 보기','{r}행 {c}열 자는 고양이','배부른 고양이 {n} / {all}','이전 단계'
    ],
    fr: [
      'À table !','Règles du jeu','Choisir un niveau','Niveau {n}','Annuler','Indice','Rejouer','Activer le son','Couper le son','Fermer','Continuer','Suite','Rejouer','Page suivante','Page précédente',
      'Touche une boîte qu’un seul chat éveillé voit','En ligne ou en colonne, seuls les chats bloquent la vue.','Touche un chat pour voir son champ de vision ou une boîte pour l’ouvrir.','Boîtes en vue · {n}','Même endormi, il bloque la vue','Aucun chat éveillé ne l’a vue','Boum ! {n} chats se bousculent !','La boîte est revenue. Essaie une autre boîte.','Un seul chat la voit','À table !','Commence par la boîte entourée','Dernier coup annulé',
      'Encore faim !','Un chat n’a plus accès aux boîtes. Reviens en arrière et garde-lui une boîte.','Impossible de nourrir tout le monde. Annule et change l’ordre.','Tous rassasiés !','Tous les niveaux terminés !','Sans faute ! Trois poissons !','Deux poissons pour avoir joué sans indice !','Un petit indice et tout le monde a mangé.','Trois poissons sans indice, erreur ni annulation.','Chats nourris · {n}','Niveaux terminés · {n} / {all}',
      'Touche une boîte. Les chats éveillés qui la voient dans leur ligne ou colonne accourent. Il en faut un seul !','Touche un chat pour voir son champ de vision. Les chats bloquent la vue, les boîtes sont trop basses.','Le chat dort ensuite à la place de la boîte et bloque toujours la vue.','Un choc ou personne en vue ? Essaie une autre boîte. Nourris tous les chats pour gagner.','Flèches pour bouger, Espace ou A pour choisir. Z / X pour annuler, H / Y pour un indice, R / RB pour rejouer.','Un poisson à la fin, deux sans indice, trois si tu évites aussi erreurs et annulations.','ABC','Ouvrir, ligne {r}, colonne {c}','Voir la vue du chat, ligne {r}, colonne {c}','Chat endormi, ligne {r}, colonne {c}','Chats nourris {n} sur {all}','Niveau précédent'
    ],
    de: [
      'Futterzeit!','Spielregeln','Level wählen','Level {n}','Zurück','Tipp','Neustart','Ton an','Ton aus','Schließen','Weiter','Weiter','Nochmal','Nächste Seite','Vorige Seite',
      'Tippe auf eine Dose, die nur eine wache Katze sieht','Nur waagerecht und senkrecht. Nur Katzen versperren die Sicht.','Tippe auf eine Katze für ihre Sicht oder auf eine Dose zum Öffnen.','Sichtbare Dosen · {n}','Auch schlafend versperrt sie die Sicht','Keine wache Katze sieht die Dose','Rumms! {n} Katzen stoßen zusammen!','Die Dose ist zurück. Versuch eine andere.','Nur eine Katze sieht sie','Futter ist da!','Öffne zuerst die markierte Dose','Zug zurückgenommen',
      'Noch hungrig!','Eine Katze kommt an keine Dose mehr heran. Geh zurück und lass ihr eine übrig.','Das Futter reicht so nicht für alle. Geh zurück und ändere die Reihenfolge.','Alle satt!','Alle Level geschafft!','Perfekt! Drei Fische!','Zwei Fische fürs Lösen ohne Tipp!','Mit etwas Hilfe sind alle satt.','Drei Fische ohne Tipps, Fehler und Zurücknehmen.','Satte Katzen · {n}','Geschafft · {n} / {all}',
      'Tippe auf eine Dose. Alle wachen Katzen, die sie in ihrer Zeile oder Spalte sehen, laufen los. Es darf nur eine sein!','Tippe auf eine Katze für ihre Sicht. Katzen versperren die Sicht, niedrige Dosen nicht.','Nach dem Fressen schläft die Katze auf dem Feld der Dose und versperrt weiter die Sicht.','Keine Katze oder ein Zusammenstoß? Versuch eine andere Dose. Mach alle satt!','Pfeile zum Bewegen, Leertaste oder A zum Auswählen. Z / X zurück, H / Y Tipp, R / RB Neustart.','Ein Fisch fürs Lösen, zwei ohne Tipp, drei ohne Tipp, Fehler und Zurücknehmen.','ABC','Dose öffnen, Zeile {r}, Spalte {c}','Sicht zeigen, Zeile {r}, Spalte {c}','Schlafende Katze, Zeile {r}, Spalte {c}','Satt {n} von {all}','Voriges Level'
    ],
    es: [
      '¡A comer!','Cómo jugar','Elige nivel','Nivel {n}','Deshacer','Pista','Reiniciar','Activar sonido','Silenciar','Cerrar','Seguir','Siguiente','Repetir','Página siguiente','Página anterior',
      'Toca una lata que solo vea un gato despierto','Solo en fila o columna. Los gatos tapan la vista y las latas no.','Toca un gato para ver su campo de visión o una lata para abrirla.','Latas a la vista · {n}','Aunque duerma, tapa la vista','Ningún gato despierto la ha visto','¡Pum! ¡Han chocado {n} gatos!','La lata ha vuelto. Prueba con otra.','Solo la ve un gato','¡A comer!','Prueba primero la lata marcada','Última jugada deshecha',
      '¡Aún hay hambre!','Un gato ya no puede alcanzar ninguna lata. Retrocede y guárdale una.','Así no comerán todos. Retrocede y cambia el orden.','¡Todos llenos!','¡Completaste todos los niveles!','¡Perfecto! ¡Tres peces!','¡Dos peces por jugar sin pistas!','Con algo de ayuda, todos han comido.','Gana tres peces sin pistas, errores ni jugadas deshechas.','Gatos alimentados · {n}','Niveles superados · {n} / {all}',
      'Toca una lata. Acudirán los gatos despiertos que la vean en su fila o columna. ¡Solo debe venir uno!','Toca un gato para ver su campo de visión. Los gatos tapan la vista y las latas bajas no.','Al comer, el gato se duerme en la casilla de la lata y sigue tapando la vista.','¿Nadie viene o han chocado? Prueba otra lata. Dales de comer a todos para ganar.','Flechas para moverte, espacio o A para elegir. Z / X para deshacer, H / Y para una pista, R / RB para reiniciar.','Un pez por terminar, dos sin pistas y tres si tampoco te equivocas ni deshaces jugadas.','ABC','Abrir lata, fila {r}, columna {c}','Ver alcance, fila {r}, columna {c}','Gato dormido, fila {r}, columna {c}','Han comido {n} de {all}','Nivel anterior'
    ],
    'pt-BR': [
      'Hora do rango!','Como jogar','Escolha a fase','Fase {n}','Desfazer','Dica','Reiniciar','Ativar som','Silenciar','Fechar','Continuar','Próxima','Jogar de novo','Próxima página','Página anterior',
      'Toque numa lata que só um gato acordado veja','Vale a linha ou a coluna. Só os gatos bloqueiam a visão.','Toque no gato para ver seu alcance ou na lata para abrir.','Latas à vista · {n}','Mesmo dormindo, ele bloqueia a visão','Nenhum gato acordado viu a lata','Tum! {n} gatos bateram de frente!','A lata voltou. Tente outra.','Só um gato está vendo','Hora de comer!','Abra primeiro a lata marcada','Jogada desfeita',
      'Ainda tem gato com fome!','Um gato ficou sem acesso às latas. Volte e guarde uma para ele.','Assim vai faltar comida. Volte e mude a ordem.','Todos de barriga cheia!','Você venceu todas as fases!','Perfeito! Três peixes!','Dois peixes por jogar sem dicas!','Com uma ajudinha, todos comeram.','Ganhe três peixes sem dicas, erros ou jogadas desfeitas.','Gatos alimentados · {n}','Fases concluídas · {n} / {all}',
      'Toque numa lata. Os gatos acordados que a veem na linha ou coluna virão correndo. Só pode vir um!','Toque no gato para ver seu alcance. Os gatos bloqueiam a visão, mas as latas são baixinhas.','Depois de comer, o gato dorme na casa da lata e continua bloqueando a visão.','Não veio ninguém ou houve uma trombada? Tente outra lata. Alimente todos para vencer.','Setas para mover, espaço ou A para escolher. Z / X para desfazer, H / Y para dica, R / RB para reiniciar.','Um peixe ao terminar, dois sem dicas e três se também não errar nem desfizer jogadas.','ABC','Abrir lata, linha {r}, coluna {c}','Ver alcance, linha {r}, coluna {c}','Gato dormindo, linha {r}, coluna {c}','Comeram {n} de {all}','Fase anterior'
    ],
    "vi": [
      "Mở nắp nào!", "Cách chơi", "Chọn một cấp độ", "Màn {n}", "Hoàn tác", "Gợi ý", "Thử lại", "Bật âm", "Tắt âm", "Đóng", "Tiếp tục", "Màn tiếp", "Chơi lại", "Trang kế tiếp",
      "Trang trước", "Chỉ có một con mèo tỉnh lại mới thấy được", "Xem theo hàng và cột. Mèo chặn đường nhìn. Không có đĩa.", "Nhấn vào một con mèo để xem góc nhìn của nó. Nhấn vào một hộp để mở nó.",
      "Đồ hộp trong tầm nhìn · {n}", "Ngủ, nhưng vẫn chặn đường nhìn", "Không có con mèo nào thức dậy thấy cái hộp đó", "{n} con mèo đã đi theo nó!", "Tinh dầu đã trở lại. Thử cái khác đi.",
      "Chỉ có một con mèo thấy nó", "Bữa tối xong rồi!", "Đầu tiên thử cái hộp tròn", "Hoàn tất chuyển động cuối", "Vẫn đói!", "Một con mèo không thể tiếp cận được bất kỳ hộp nào nữa. Hủy và giữ lại một cái.",
      "Những hộp còn lại không đủ cho mọi người ăn. Hủy và thử một lệnh khác.", "Bụng đầy!", "Tất cả các cấp độ đã được hoàn tất!", "Chuyển động hoàn hảo! Ba con cá!",
      "Hai con cá vì đã giải được mà không cần gợi ý!", "Mọi người ăn với một chút giúp đỡ.", "Kiếm được 3 con cá mà không có gợi ý, trượt hay hủy bỏ.",
      "Mèo ăn · {n}", "Tất cả các cấp độ đã được xóa · {n} / {all}", "Nhấn vào cái bình. Mỗi con mèo thức dậy thấy nó dọc theo một hàng hay cột sẽ chạy tới. Anh cần chính xác một cái.",
      "Nhấn vào một con mèo để xem góc nhìn của nó. Mèo chặn tầm nhìn, thùng thấp không.", "Sau bữa ăn, con mèo ngủ trên mặt phẳng của hộp và vẫn chặn tầm nhìn.",
      "Không có người nhận hay là bị đâm đầu? Thử một hộp khác đi. Đưa thức ăn cho mọi người để thắng.", "Phím mũi tên di chuyển, Space hay A chọn. Z/ X để hủy, H/ Y để gợi ý, R/ RB để thử lại.",
      "Một con cá để hoàn thành, hai không có gợi ý, ba nếu anh cũng tránh bỏ lỡ và hủy bỏ.", "ABC", "Mở hộp, hàng {r}, cột {c}", "Hiện khung, hàng {r}, cột {c}",
      "Mèo ngủ, hàng {r}, cột {c}", "{n} trong số {all} con đã được nuôi", "Bước trước"
    ],
    "tr": [
      "Kavanozu aç!", "Nasıl oynanır", "Bir seviye seç", "Bölüm {n}", "Geri al", "İpucu", "Tekrar dene", "Ses açık", "Sesi kapat", "Kapat", "Devam", "Sonraki bölüm",
      "Tekrar oyna", "Sonraki sayfa", "Önceki sayfa", "Sadece bir uyanmış kedinin görebileceği bir kutuya dokun", "Sıra ve sütunlara bak. Kediler görüşü engelliyor. Kanatlar yoktur.",
      "Görünümünü görmek için bir kediye dokun. Açmak için kutuya dokun.", "Konteyner görünüyor · {n}", "Uyuyor, ama hala görüşü engelliyor", "Uyanmış bir kedi o kutuyu görmedi",
      "{n} kedi bu işe girdi!", "Kutu geri geldi. Başka bir tane deneyelim.", "Sadece bir kedi görür", "Yemek servis edildi!", "Önce daire şeklindeki kutuyu dene",
      "Son hareket geri alınmış", "Hala açsın!", "Bir kedi artık hiçbir kutuya ulaşamaz. Geri al ve bir tanesini sakla.", "Geri kalan konserveler herkesi besleyemez. Geri al ve başka bir emri dene.",
      "Karnı dolu!", "Tüm seviyeler temiz!", "Mükemmel koş! Üç balık!", "İpucu olmadan çözdüğün için iki balık!", "Herkes biraz yardımla yedi.", "İpucu, kaçırma veya geri alma olmadan üç balık kazan.",
      "Kediler beslenmiş · {n}", "Sınıflar temizlendi · {n} / {all}", "Bir kutuya dokun. Bir sıra veya sütun boyunca onu gören her uyanmış kedi koşarak gelir. Tam olarak bir taneye ihtiyacın var.",
      "Görünümünü görmek için bir kediye dokun. Kediler görüşü engeller, düşük kutular engellemez.", "Yemekten sonra, kedi kutunun karesinde uyuyor ve hala gözümüzü kapatıyor.",
      "Alıcı yok ya da kafaya çarpma? Başka bir kutu deneyelim. Kazanmak için herkesi beslemek.", "Hareket etmek için ok tuşları, seçmek için boşluk veya A. Geri almak için Z / X, ipucu için H / Y, tekrar denemek için R / RB.",
      "Bir balık bitirmek için, iki ipucu olmadan, üç eğer kaçırmayı ve geri almayı da önlersen.", "ABC", "Açık kutu, {r}. satır, {c}. sütun", "Göster görüntüsü, satır {r}, sütun {c}",
      "Uyanmış kedi, {r}. satır, {c}. sütun", "{all} &apos; ten {n} &apos; si beslendi", "Önceki seviye"
    ],
    "id": [
      "Buka Stoples!", "Cara bermain", "Pilih tingkat", "Level {n}", "Urung", "Tips", "Coba lagi", "Suara aktif", "Matikan suara", "Tutup", "Lanjut", "Level berikut",
      "Main lagi", "Halaman berikutnya", "Halaman sebelumnya", "Ketuk tin hanya satu kucing bangun bisa melihat", "Lihat sepanjang baris dan kolom. Kucing menghalangi pandangan. Tins tidak.",
      "Sentuh kucing untuk melihat pandangannya. Tekan tin untuk membukanya.", "Tins dalam pandangan · {n}", "Tidur, tapi masih menghalangi pandangan",
      "Tidak ada kucing yang bangun melihat tin itu", "Bonk! {n} kucing pergi untuk itu!", "Tin itu kembali. Coba yang lain.", "Hanya satu kucing melihatnya",
      "Makan malam disajikan!", "Cobalah tin yang berbentuk lingkaran dulu", "Gerakan terakhir yang dibatalkan", "Masih lapar!", "Satu kucing tidak bisa lagi mencapai timah apapun. Undo dan simpan satu untuk itu.",
      "Kaleng yang tersisa tidak akan cukup untuk memberi makan semua orang. Batalkan dan coba perintah lain.", "Penuh perut!", "Semua tingkatan dibebaskan!",
      "Lari sempurna! Tiga ikan!", "Dua ikan untuk menyelesaikan tanpa petunjuk!", "Semua orang makan dengan sedikit bantuan.", "Dapatkan tiga ikan tanpa petunjuk, kegagalan atau perbaikan.",
      "Kucing diberi makan · {n}", "Tingkat dihilangkan · {n} / {all}", "Ketuk tin. Setiap kucing yang bangun yang melihatnya di sepanjang baris atau kolom datang berlari. Kau butuh satu.",
      "Sentuh kucing untuk melihat pandangannya. Kucing menghalangi pandangan, tin rendah tidak.", "Setelah makan malam, kucing tidur di kotak timah dan masih menghalangi pandangan.",
      "Tidak ada yang mengambil atau kepala bump? Coba tin lain. Beri makan semua orang untuk menang.", "Anak panah untuk bergerak, Space atau A untuk memilih. Z / X untuk membatalkan, H / Y untuk petunjuk, R / RB untuk mencoba lagi.",
      "Satu ikan untuk menyelesaikan, dua tanpa petunjuk, tiga jika Anda juga menghindari kegagalan dan undos.", "ABC", "Buka tin, baris {r}, kolom {c}",
      "Tunjukkan tampilan, baris {r}, kolom {c}", "Kucing tidur, baris {r}, kolom {c}", "Fed {n} dari {all}", "Tingkat sebelumnya"
    ],
    "zh-TW": [
      "開罐啦！", "怎麼玩", "選關", "第 {n} 關", "復原", "提示", "重來", "開啟音效", "關閉音效", "關閉", "繼續", "下一關", "再玩一次", "下一頁", "上一頁", "點開罐頭，只讓一隻醒貓看見", "只看橫豎。貓擋視線，矮罐頭不擋。", "點貓看視線，點罐頭開飯。",
      "這隻貓看得見 {n} 個罐頭", "睡著啦，還是會擋住視線", "沒有醒貓看見這罐", "哎呀，{n} 只貓撞到一起啦！", "罐頭放回去了，換一罐試試。", "只有一隻貓看見", "開飯啦！", "先開圈起來的這一罐", "退回到上一步了", "還有貓餓著呢", "有隻貓再也看不到罐頭了。回去給它留一罐吧。",
      "剩下的罐頭沒法分完。回去換個順序吧。", "全都吃飽啦！", "60 關全通啦！", "一氣呵成，三條小魚！", "沒用提示，收下兩條小魚！", "在提示下餵飽了全家。", "不用提示、不失誤、不復原，贏三條魚。", "餵飽了 {n} 只貓", "已完成 {n} / {all} 關", "點罐頭。橫豎看得見它的醒貓都會來。只能來一隻！",
      "點貓看視線。貓會擋住後面的貓，矮罐頭不會。", "吃飽的貓趴在罐頭那一格，繼續擋住視線。", "沒貓來或撞了頭，就換一罐。餵飽全家就過關。", "方向鍵選位，空格或 A 確認。Z / X 復原，H / Y 提示，R / RB 重來。", "通關得一條魚，不用提示得兩條，再零失誤、零復原得三條。",
      "甲乙丙", "開罐，{r} 行 {c} 列", "檢視貓的視線，{r} 行 {c} 列", "睡貓，{r} 行 {c} 列", "已餵飽 {n} / {all} 只", "上一關"
    ],
    "ru": [
      "Открой банку!", "Как играть", "Выберите уровень", "Уровень {n}", "Отмена", "Совет", "Ещё раз", "Звук вкл.", "Выключить звук", "Закрыть", "Продолжить", "Дальше",
      "Ещё раз", "Следующая страница", "Предыдущая страница", "Нажмите на олово только один бодрствующий кот может увидеть", "Посмотрите вдоль строк и столбцов. Кошки блокируют вид. Банки не делают.",
      "Нажмите на кошку, чтобы увидеть ее вид. Нажмите на банку, чтобы открыть ее.", "Консервы в виду · {n}", "Спящий, но все еще блокирующий вид", "Ни один кот не видел эту коробку",
      "{n} кошки пошли за ним!", "Консерва вернулась. Попробуй еще.", "Только одна кошка видит это", "Ужин подаётся!", "Попробуйте сначала обведенную олово",
      "Отменить последний ход", "Все еще голодна!", "Одна кошка больше не может добраться до любой банки. Отменить и сохранить для него.", "Оставшиеся банки не накормят всех. Отменить и попробовать другой заказ.",
      "Полные животы!", "Все уровни очищены!", "Идеальный забег! Три рыбы!", "Две рыбы за решение без подсказок!", "Все ели с небольшой помощью.", "Заработать три рыбы без подсказок, пропусков или отмены.",
      "Кот кормится · {n}", "Уровни, разрешенные · {n} / {all}", "Потрогайте банку. Каждый бодрствующий кот, который видит его вдоль ряда или колонки, прибегает. Тебе нужно точно одно.",
      "Нажмите на кошку, чтобы увидеть ее вид. Кошки блокируют вид, низкие банки не.", "После ужина кот спит на квадрате и все еще блокирует вид.", "Никто не берет, или голова ударилась? Попробуй еще одну банку. Кормить всех, чтобы выиграть.",
      "Стрелки для перемещения, пространство или выбрать. Z / X, чтобы отменить, H / Y для подсказки, R / RB, чтобы повторить.", "Одна рыба для отделки, два без подсказок, три, если вы также избегать промахов и отмен.",
      "ABC", "Открытая банки, строка {r}, колонка {c}", "Показать вид, строка {r}, столбец {c}", "Спящий кот, строка {r}, колонка {c}", "{n} из {all}", "Предыдущий уровень"
    ],
    "it": [
      "Apri il barattolo!", "Come si gioca", "Scegli un livello", "Livello {n}", "Annulla", "Aiuto", "Riprova", "Audio attivo", "Disattiva audio", "Chiudi", "Continua",
      "Livello dopo", "Rigioca", "Pagina successiva", "Home page", "Toccare una lattina che solo un gatto sveglio può vedere", "Guarda lungo le righe e le colonne. I gatti bloccano la vista. Le lattine non lo fanno.",
      "Toccare un gatto per vedere la sua vista. Toccare una lattina per aprirla.", "Lattine in vista · {n}", "Addormentato, ma ancora bloccando la vista",
      "Nessun gatto sveglio ha visto quella scatola", "Bonk! {n} gatti hanno partecipato!", "La scatola è tornata. Prova un altro.", "Solo un gatto lo vede",
      "La cena è servita!", "Prova prima la scatola circolare", "Ultima mossa annullata", "Ancora affamato!", "Un gatto non può più raggiungere nessuna scatola. Annulla e salvane uno per questo.",
      "Le lattine rimanenti non sfamano tutti. Annulla e prova un altro ordine.", "Panci piene!", "Tutti i livelli cancellati!", "La corsa perfetta! Tre pesci!",
      "Due pesci per averlo risolto senza suggerimenti!", "Tutti hanno mangiato con un piccolo aiuto.", "Guadagna tre pesci senza suggerimenti, mancanze o annullamenti.",
      "I gatti nutriti · {n}", "Livelli cancellati · {n} / {all}", "Toccare una lattina. Ogni gatto sveglio che lo vede lungo una fila o colonna viene correndo. Ne hai bisogno esattamente uno.",
      "Toccare un gatto per vedere la sua vista. I gatti bloccano la vista, le lattine basse no.", "Dopo cena, il gatto dorme sul quadrato della latta e blocca ancora la vista.",
      "Nessun acquirente o un urto alla testa? Prova un'altra scatola. Nutrire tutti per vincere.", "Frecce per spostare, spazio o A per scegliere.Z / X per annullare, H / Y per un suggerimento, R / RB per riprovare.",
      "Un pesce per finire, due senza suggerimenti, tre se si evita anche misses e undos.", "ABC", "Scatola aperta, riga {r}, colonna {c}", "Mostra vista, riga {r}, colonna {c}",
      "Gatto addormentato, riga {r}, colonna {c}", "Pagina {n} di {all}", "Livello precedente"
    ]
  };
  const extraKeys=['swap','main','pair','pairProgress','firstTable','swapRule','moved','newOrder','firstDone','second','pairWin','orders','changed','numberRule','rewound','backSteps'];
  const extra={
    'zh-CN':['换一罐','主线','第 {n} 组','已完成 {n} / {all} 组','第一桌，先喂饱全家','第二桌猫不变，只挪动星标罐。','第二桌，星标罐换位置了','同一群猫，要换个开罐顺序。','第一桌吃饱啦！','第二桌','两桌都吃饱啦！','两桌的开罐顺序，金色是换位罐','猫一动，视线也变了','数字是看见它的醒猫数，只有 1 才能开。','已退回 {n} 步','退回 {n} 步'],
    en:['Tin Twist','Main','Pair {n}','Pairs solved · {n} / {all}','Feed all the cats at table one','Same cats at table two. Only the ★ tin moves.','Table two · The ★ tin moved','Same cats, different opening order.','First table fed!','Table two','Both tables fed!','Opening orders · The gold tin moved','The view has changed','Numbers count awake cats in sight. Aim for 1.','Moves undone · {n}','Undo {n} moves'],
    ja:['缶の移動','通常','第 {n} 組','クリア {n} / {all} 組','まずは全員にごはんを','2回目は猫は同じで、★の缶だけ移動。','2回目、★の缶が移動したよ','同じ猫でも、開ける順番を変えよう。','1回目は満腹！','2回目へ','2回とも満腹！','缶を開けた順。金色は移動した缶。','見える缶が変わったよ','数字は缶が見える起きた猫の数。1なら開けられるよ。','{n} 手戻しました','{n} 手戻す'],
    ko:['캔 이동','기본','{n}번 짝','완료 {n} / {all}쌍','첫 번째 밥을 모두 먹여요','두 번째엔 고양이는 그대로, ★ 캔만 옮겨요.','두 번째, ★ 캔이 옮겨졌어요','같은 고양이도 여는 순서가 달라져요.','첫 끼 완료!','두 번째','두 끼 모두 성공!','두 번의 순서예요. 금색은 옮긴 캔이에요.','보이는 캔이 달라졌어요','숫자는 캔을 보는 깨어 있는 고양이 수예요. 1을 찾아요.','{n}수 물렀어요','{n}수 무르기'],
    fr:['Duo','Classique','Duo {n}','Duos réussis · {n} / {all}','Nourris tous les chats de la première table','À la seconde table, seule la boîte ★ bouge.','Table 2 · La boîte ★ a bougé','Mêmes chats, nouvel ordre d’ouverture.','Première table servie !','Table 2','Deux tables servies !','Ordres d’ouverture · La boîte dorée a bougé','Le champ de vision change','Le chiffre compte les chats éveillés en vue. Vise 1.','Coups annulés · {n}','Annuler {n} coups'],
    de:['Duo','Normal','Duo {n}','Duos gelöst · {n} / {all}','Mach alle am ersten Tisch satt','Am zweiten Tisch wandert nur die ★-Dose.','Tisch 2 · Die ★-Dose steht woanders','Gleiche Katzen, neue Reihenfolge.','Tisch eins ist satt!','Tisch 2','Beide Tische satt!','Reihenfolge · Die goldene Dose ist gewandert','Die Sicht hat sich geändert','Die Zahl zählt wache Katzen in Sicht. Wähle 1.','{n} Züge zurückgenommen','{n} Züge zurück'],
    es:['Dúo','Clásico','Dúo {n}','Dúos resueltos · {n} / {all}','Da de comer a todos en la primera mesa','En la segunda solo se mueve la lata ★.','Mesa 2 · La lata ★ se movió','Mismos gatos, distinto orden.','¡Primera mesa lista!','Mesa 2','¡Dos mesas servidas!','Orden de apertura · Se movió la lata dorada','Cambió la vista','El número indica cuántos gatos despiertos la ven. Busca el 1.','Jugadas deshechas · {n}','Deshacer {n} jugadas'],
    'pt-BR':['Dupla','Normal','Dupla {n}','Duplas completas · {n} / {all}','Alimente todos na primeira mesa','Na segunda, só a lata ★ muda de lugar.','Mesa 2 · A lata ★ mudou de lugar','Mesmos gatos, outra ordem.','Primeira mesa servida!','Mesa 2','Duas mesas servidas!','Ordem de abertura · A lata dourada mudou','A visão mudou','O número indica quantos gatos acordados veem a lata. Procure 1.','Jogadas desfeitas · {n}','Desfazer {n} jogadas'],
    "vi": [
      "Đổi chai đi", "Chính", "Cặp {n}", "Đã giải quyết cặp · {n} / {all}", "Ăn cho tất cả mèo ở bàn", "Cũng giống như mèo ở bàn. Chỉ có ★ tin di chuyển.",
      "Bàn · Tinh dầu đã chuyển đi", "Cũng giống mèo, nhưng mở cửa khác.", "Bữa ăn đầu tiên!", "Bàn", "Cả hai bàn đều ăn!", "Mở lệnh · Cái hộp vàng đã di chuyển",
      "Tầm nhìn đã thay đổi", "Số lượng con mèo tỉnh dậy trong tầm nhìn. Đánh mục tiêu 1.", "Đi lại · {n}", "Hủy {n} nước đi"
    ],
    "tr": [
      "Değiştir", "Ana bölüm", "{n} çift", "Çiftler çözüldü · {n} / {all}", "Birinci masadaki bütün kedileri besle", "İkinci masada da aynı kedi. Sadece ★ kavanozu hareket eder.",
      "Masa · Kalem taşındı", "Aynı kedi, farklı açılış sırası.", "İlk masa beslendi!", "Masa", "Her iki masa da beslendi!", "Açılış emri · Altın kutu hareket etti",
      "Görünüm değişti", "Sayılar, gözle görülür uyanık kedileri sayıyor. 1'i hedef al.", "Hareketler geri alınmış · {n}", "{n} hamleyi geri al"
    ],
    "id": [
      "Penggantian", "Utama", "Grup {n}", "Pair selesai · {n} / {all}", "Beri makan semua kucing di meja satu", "Kucing yang sama di meja dua. Hanya timah ★ bergerak.",
      "Tabel dua · Tin ★ bergerak", "Kucing yang sama, urutan pembukaan yang berbeda.", "Meja pertama dimakan!", "Tabel dua", "Kedua meja dimakan!", "Pembukaan pesanan · Tin emas bergerak",
      "Tampilan telah berubah", "Angka menghitung kucing yang bangun di depan mata. Aim untuk 1.", "Gerakan yang dibatalkan · {n}", "Batalkan {n} gerakan"
    ],
    "zh-TW": ["換一罐","主線","第 {n} 組","已完成 {n} / {all} 組","第一桌，先餵飽全家","第二桌貓不變，只挪動星標罐。","第二桌，星標罐換位置了","同一群貓，要換個開罐順序。","第一桌吃飽啦！","第二桌","兩桌都吃飽啦！","兩桌的開罐順序，金色是換位罐","貓一動，視線也變了","數字是看見它的醒貓數，只有 1 才能開。","已退回 {n} 步","退回 {n} 步"],
    "ru": [
      "Олово Твист", "Сюжет", "Пара {n}", "Пары решены · {n} / {all}", "Накормите всех кошек за столом один", "Те же кошки за столом. Только ★ олово движется.",
      "Таблица · ★ олово переместился", "Одни и те же кошки, другой порядок открытия.", "Первый стол накормлен!", "Таблица", "Оба стола накормлены!", "Открытие ордеров · Золотая фольга двигалась",
      "Мнение изменилось", "Числа считают бодрствующих кошек в поле зрения. Цель 1.", "Ходы, отменённые · {n}", "Отменить {n} хода"
    ],
    "it": [
      "Cambia la bottiglia", "Storia", "Coppia {n}", "Coppie risolte · {n} / {all}", "Dare da mangiare a tutti i gatti al tavolo uno", "Gli stessi gatti al tavolo due. Solo il ★ tin si muove.",
      "Tabella due · Il ★ tin si è spostato", "Stessi gatti, diverso ordine di apertura.", "Primo tavolo alimentato!", "Tabella due", "Entrambi i tavoli alimentati!",
      "Ordini di apertura · La latta d'oro si è mossa", "La vista è cambiata", "I numeri contano i gatti svegli in vista. Mirare a 1.", "Move undone · {n}",
      "Annulla {n} mosse"
    ]
  };
  BooplandI18n.register('cats-dinner', Object.fromEntries(Object.entries(rows).map(([code, row])=>{
    const values=row.concat(extra[code]);
    return [code, Object.fromEntries(keys.concat(extraKeys).map((key,i)=>[key,values[i]]))];
  })));
})();
