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
      "Mở nắp nào!", "Cách chơi", "Chọn một cấp độ", "Màn {n}", "Hoàn tác", "Gợi ý", "Chơi lại", "Bật âm", "Tắt âm", "Đóng", "Tiếp tục", "Màn tiếp", "Chơi lại", "Trang kế tiếp",
      "Trang trước", "Mở hộp chỉ một mèo thức nhìn thấy.", "Chỉ nhìn ngang dọc. Mèo chắn tầm nhìn, hộp thấp thì không.", "Chạm mèo để xem tầm nhìn, chạm hộp để cho ăn.",
      "Mèo này nhìn thấy {n} hộp", "Mèo ngủ vẫn chắn tầm nhìn.", "Không mèo thức nào nhìn thấy hộp này.", "Ôi, {n} mèo va vào nhau!", "Hộp đã về chỗ cũ. Thử hộp khác.",
      "Chỉ một mèo nhìn thấy.", "Đến giờ ăn rồi!", "Mở hộp khoanh tròn trước.", "Đã lùi một bước.", "Vẫn còn mèo đói!", "Một mèo không còn thấy hộp nào. Lùi lại để dành hộp cho nó.",
      "Không thể chia hết các hộp còn lại. Lùi lại và đổi thứ tự.", "Mèo nào cũng no rồi!", "Đã qua đủ 60 màn!", "Hoàn hảo! Nhận ba cá!",
      "Hai cá vì không dùng gợi ý!", "Nhờ gợi ý, cả nhà đều no.", "Không dùng gợi ý, không sai, không hoàn tác để được ba cá.",
      "Đã cho {n} mèo ăn", "Đã qua {n} / {all} màn", "Chạm để mở hộp. Mọi mèo thức nhìn thấy hộp theo hàng ngang hoặc dọc đều chạy đến. Chỉ được có một con!",
      "Chạm mèo để xem tầm nhìn. Mèo che mắt mèo phía sau, hộp thấp thì không.", "Mèo ăn no sẽ nằm ngủ tại ô vừa có hộp và vẫn chắn tầm nhìn.",
      "Không mèo nào đến hoặc mèo va nhau thì thử hộp khác. Cho cả nhà ăn no để qua màn.", "Mũi tên chọn ô, phím cách hoặc A xác nhận. Z / X hoàn tác, H / Y gợi ý, R / RB chơi lại.",
      "Qua màn được một cá, không dùng gợi ý được hai. Muốn có ba thì còn phải không sai, không hoàn tác.", "ABC", "Mở hộp, hàng {r}, cột {c}", "Xem tầm nhìn của mèo, hàng {r}, cột {c}",
      "Mèo ngủ, hàng {r}, cột {c}", "Đã ăn no {n} / {all}", "Màn trước"
    ],
    "tr": [
      "Konserveyi aç!", "Nasıl oynanır", "Bir seviye seç", "Bölüm {n}", "Geri al", "İpucu", "Baştan", "Sesi aç", "Sesi kapat", "Kapat", "Devam", "Sonraki bölüm",
      "Tekrar oyna", "Sonraki sayfa", "Önceki sayfa", "Sadece bir uyanık kedinin gördüğü konserveyi aç.", "Sadece yatay ve dikey bak. Kediler görüşü keser, kutular kesmez.",
      "Görüş için kediye, yemek için kutuya dokun.", "Görünen kutu sayısı {n}", "Uyuyan kedi de görüşü keser.", "Bu kutuyu hiçbir uyanık kedi görmüyor.",
      "Eyvah, {n} kedi çarpıştı!", "Kutu yerine döndü. Başkasını dene.", "Sadece bir kedi görür", "Yemek hazır!", "Önce çember içindeki kutuyu aç.",
      "Son hamle geri alındı.", "Aç kalan kedi var!", "Bir kedi artık kutu göremiyor. Geri dön, ona bir kutu bırak.", "Kalan kutular dağıtılamıyor. Geri dönüp sırayı değiştir.",
      "Tüm kediler doydu!", "60 bölüm tamam!", "Kusursuz! Üç balık kazandın!", "İpucusuz çözüm için iki balık!", "İpucuyla tüm kediler doydu.", "Üç balık için ipucu kullanma, hata yapma ve hamle geri alma.",
      "Doyan kedi {n}", "Geçilen bölüm {n} / {all}", "Kutuya dokununca onu yatay veya dikey gören tüm uyanık kediler gelir. Sadece biri gelmeli!",
      "Kedinin görüşünü görmek için ona dokun. Kediler arkadakilerin görüşünü keser, alçak kutular kesmez.", "Doyan kedi kutunun olduğu karede uyur ve görüşü kesmeye devam eder.",
      "Hiç kedi gelmezse veya kediler çarpışırsa başka kutu dene. Hepsini doyurup bölümü geç.", "Oklarla kareyi seç, boşluk veya A ile onayla. Z / X geri al, H / Y ipucu, R / RB baştan.",
      "Bitirince bir, ipucusuz iki balık kazanırsın. Üç balık için ayrıca hatasız ve geri almadan bitir.", "ABC", "Kutuyu aç, satır {r}, sütun {c}", "Kedinin görüşüne bak, satır {r}, sütun {c}",
      "Uyuyan kedi, satır {r}, sütun {c}", "Doyan {n} / {all}", "Önceki seviye"
    ],
    "id": [
      "Buka Kaleng!", "Cara bermain", "Pilih tingkat", "Level {n}", "Urung", "Tips", "Ulang", "Aktifkan suara", "Matikan suara", "Tutup", "Lanjut", "Level berikut",
      "Main lagi", "Halaman berikutnya", "Halaman sebelumnya", "Buka kaleng yang terlihat oleh satu kucing terjaga saja.", "Hanya baris dan kolom. Kucing menghalangi pandangan, kaleng pendek tidak.",
      "Ketuk kucing untuk melihat pandangannya, kaleng untuk memberi makan.", "Kaleng yang terlihat {n}", "Kucing tidur tetap menghalangi pandangan.",
      "Tak satu pun kucing terjaga melihat kaleng ini.", "Aduh! {n} kucing bertabrakan!", "Kaleng dikembalikan. Coba yang lain.", "Hanya satu kucing yang melihatnya.",
      "Saatnya makan!", "Buka kaleng yang dilingkari dulu.", "Langkah terakhir diurungkan.", "Masih ada kucing lapar!", "Ada kucing yang tak bisa melihat kaleng lagi. Mundur dan sisakan satu untuknya.",
      "Sisa kaleng tak bisa dibagikan. Mundur dan coba urutan lain.", "Semua kucing kenyang!", "Semua 60 level tuntas!",
      "Sempurna! Tiga ikan untukmu!", "Dua ikan karena tak memakai tips!", "Semua kucing kenyang berkat tips.", "Raih tiga ikan tanpa tips, kesalahan, atau pembatalan langkah.",
      "Kucing kenyang {n}", "Level selesai {n} / {all}", "Ketuk kaleng. Semua kucing terjaga yang melihatnya di baris atau kolom yang sama akan datang. Pastikan hanya satu!",
      "Ketuk kucing untuk melihat jangkauan pandangnya. Kucing menghalangi pandangan kucing lain, kaleng pendek tidak.", "Kucing yang kenyang tidur di petak bekas kaleng dan tetap menghalangi pandangan.",
      "Jika tak ada kucing yang datang atau mereka bertabrakan, coba kaleng lain. Kenyangkan semua kucing untuk menang.", "Panah pilih petak, spasi atau A konfirmasi. Z / X urungkan, H / Y tips, R / RB ulang.",
      "Selesai dapat satu ikan, tanpa tips dapat dua. Untuk tiga, kamu juga harus bebas kesalahan dan tak mengurungkan langkah.", "ABC", "Buka kaleng, baris {r}, kolom {c}",
      "Lihat pandangan kucing, baris {r}, kolom {c}", "Kucing tidur, baris {r}, kolom {c}", "Kenyang {n} / {all}", "Level sebelumnya"
    ],
    "zh-TW": [
      "開罐啦！", "怎麼玩", "選關", "第 {n} 關", "復原", "提示", "重來", "開啟音效", "關閉音效", "關閉", "繼續", "下一關", "再玩一次", "下一頁", "上一頁", "點開罐頭，只讓一隻醒貓看見", "只看橫豎。貓擋視線，矮罐頭不擋。", "點貓看視線，點罐頭開飯。",
      "這隻貓看得見 {n} 個罐頭", "睡著啦，還是會擋住視線", "沒有醒貓看見這罐", "哎呀，{n} 只貓撞到一起啦！", "罐頭放回去了，換一罐試試。", "只有一隻貓看見", "開飯啦！", "先開圈起來的這一罐", "退回到上一步了", "還有貓餓著呢", "有隻貓再也看不到罐頭了。回去給它留一罐吧。",
      "剩下的罐頭沒法分完。回去換個順序吧。", "全都吃飽啦！", "60 關全通啦！", "一氣呵成，三條小魚！", "沒用提示，收下兩條小魚！", "在提示下餵飽了全家。", "不用提示、不失誤、不復原，贏三條魚。", "餵飽了 {n} 只貓", "已完成 {n} / {all} 關", "點罐頭。橫豎看得見它的醒貓都會來。只能來一隻！",
      "點貓看視線。貓會擋住後面的貓，矮罐頭不會。", "吃飽的貓趴在罐頭那一格，繼續擋住視線。", "沒貓來或撞了頭，就換一罐。餵飽全家就過關。", "方向鍵選位，空格或 A 確認。Z / X 復原，H / Y 提示，R / RB 重來。", "通關得一條魚，不用提示得兩條，再零失誤、零復原得三條。",
      "甲乙丙", "開罐，{r} 行 {c} 列", "檢視貓的視線，{r} 行 {c} 列", "睡貓，{r} 行 {c} 列", "已餵飽 {n} / {all} 只", "上一關"
    ],
    "ru": [
      "Открой банку!", "Как играть", "Выберите уровень", "Уровень {n}", "Отмена", "Совет", "Заново", "Включить звук", "Выключить звук", "Закрыть", "Продолжить", "Дальше",
      "Ещё раз", "Следующая страница", "Предыдущая страница", "Открой банку, которую видит только одна неспящая кошка.", "Смотри по рядам и столбцам. Кошки закрывают обзор, а низкие банки нет.",
      "Нажми на кошку, чтобы увидеть её обзор, или на банку, чтобы покормить.", "Видно банок — {n}", "Спящая кошка по-прежнему закрывает обзор.", "Ни одна неспящая кошка не видит эту банку.",
      "Ой! Столкнулись кошки ({n})!", "Банка снова на месте. Выбери другую.", "Видит только одна кошка.", "Ужин подаётся!", "Сначала открой банку в кружке.",
      "Последний ход отменён.", "Кто-то ещё голоден!", "Одна кошка больше не видит ни одной банки. Вернись и оставь ей банку.", "Оставшиеся банки не распределить. Вернись и измени порядок.",
      "Все кошки сыты!", "Все 60 уровней пройдены!", "Без ошибок! Три рыбки!", "Две рыбки за решение без подсказок!", "Все кошки сыты благодаря подсказке.", "Для трёх рыбок пройди без подсказок, ошибок и отмен.",
      "Сытых кошек — {n}", "Пройдено {n} / {all}", "Нажми на банку. Все бодрствующие кошки, видящие её в своём ряду или столбце, прибегут. Должна прийти только одна!",
      "Нажми на кошку, чтобы узнать, что она видит. Кошки загораживают обзор другим, а низкие банки нет.", "Сытая кошка ложится на клетку банки и продолжает закрывать обзор.", "Если никто не пришёл или кошки столкнулись, выбери другую банку. Накорми всех, чтобы пройти уровень.",
      "Стрелки — выбор клетки, пробел или A — подтвердить. Z / X — отмена, H / Y — совет, R / RB — заново.", "За прохождение одна рыбка, без подсказок — две. Для трёх нужно ещё и обойтись без ошибок и отмен.",
      "ABC", "Открыть банку, ряд {r}, столбец {c}", "Проверить обзор кошки, ряд {r}, столбец {c}", "Спящий кот, строка {r}, колонка {c}", "Сыты {n} из {all}", "Предыдущий уровень"
    ],
    "it": [
      "Apri la scatoletta!", "Come si gioca", "Scegli un livello", "Livello {n}", "Annulla", "Aiuto", "Riavvia", "Attiva audio", "Disattiva audio", "Chiudi", "Continua",
      "Livello dopo", "Rigioca", "Pagina successiva", "Home page", "Apri una lattina che vede un solo gatto sveglio.", "Guarda lungo righe e colonne. I gatti coprono la vista, le lattine basse no.",
      "Tocca un gatto per vedere dove guarda e una lattina per dargli da mangiare.", "Lattine in vista — {n}", "Anche dormendo copre la vista.",
      "Nessun gatto sveglio vede la lattina.", "Ops! {n} gatti si sono scontrati!", "Lattina rimessa a posto. Provane un’altra.", "Solo un gatto lo vede",
      "La cena è servita!", "Apri prima la lattina cerchiata.", "Ultima mossa annullata.", "C’è ancora chi ha fame!", "Un gatto non vede più lattine. Torna indietro e lasciane una per lui.",
      "Non puoi distribuire le lattine rimaste. Torna indietro e cambia ordine.", "Tutti i gatti sono sazi!", "Tutti i 60 livelli superati!", "Perfetto! Tre pesci!",
      "Due pesci per la soluzione senza aiuti!", "Hai sfamato tutti con un aiuto.", "Per tre pesci completa senza aiuti, errori o annullamenti.",
      "Gatti sazi — {n}", "Livelli superati {n} / {all}", "Tocca una lattina. Arrivano tutti i gatti svegli che la vedono sulla loro riga o colonna. Deve arrivarne uno solo!",
      "Tocca un gatto per vedere dove guarda. I gatti bloccano la vista di quelli dietro, le lattine basse no.", "Un gatto sazio si sdraia sulla casella della lattina e continua a coprire la vista.",
      "Se non arriva nessuno o i gatti si scontrano, prova un’altra lattina. Sfama tutti per superare il livello.", "Frecce per scegliere, barra spaziatrice o A per confermare. Z / X annulla, H / Y aiuto, R / RB ricomincia.",
      "Un pesce per completare, due senza aiuti. Per tre evita anche errori e annullamenti.", "ABC", "Apri lattina, riga {r}, colonna {c}", "Controlla la visuale del gatto, riga {r}, colonna {c}",
      "Gatto addormentato, riga {r}, colonna {c}", "Sazi {n} / {all}", "Livello precedente"
    ]
  };
  const delivered={
    "zh-CN": {
      "delivery": "送到家",
      "homeRule": "蓝罐送到猫面前，猫在原地睡。"
    },
    "en": {
      "delivery": "Delivery",
      "homeRule": "Blue tins go to the cat. It sleeps in place."
    },
    "ja": {
      "delivery": "出前",
      "homeRule": "青い缶は配達。猫は動かず寝るよ。"
    },
    "ko": {
      "delivery": "배달",
      "homeRule": "파란 캔은 배달돼요. 고양이는 제자리에서 자요."
    },
    "fr": {
      "delivery": "Livraison",
      "homeRule": "La boîte bleue va au chat. Il dort sur place."
    },
    "de": {
      "delivery": "Lieferung",
      "homeRule": "Blaue Dosen kommen zur Katze. Sie schläft am Platz."
    },
    "es": {
      "delivery": "Reparto",
      "homeRule": "La lata azul va al gato. Duerme donde está."
    },
    "pt-BR": {
      "delivery": "Entrega",
      "homeRule": "A lata azul vai até o gato. Ele dorme ali mesmo."
    },
    "vi": {
      "delivery": "Giao tận nhà",
      "homeRule": "Lon xanh đến tận nơi. Mèo ngủ tại chỗ."
    },
    "tr": {
      "delivery": "Teslimat",
      "homeRule": "Mavi kutu kediye gider. Kedi yerinde uyur."
    },
    "id": {
      "delivery": "Antar",
      "homeRule": "Kaleng biru diantar ke kucing. Ia tidur di tempat."
    },
    "zh-TW": {
      "delivery": "送到家",
      "homeRule": "藍罐送到貓面前，貓在原地睡。"
    },
    "ru": {
      "delivery": "Доставка",
      "homeRule": "Синюю банку доставят. Кот уснёт на месте."
    },
    "it": {
      "delivery": "Consegna",
      "homeRule": "La scatola blu arriva al gatto. Lui dorme dov’è."
    }
  };
  const extraKeys=['swap','main','pair','pairProgress','firstTable','swapRule','moved','newOrder','firstDone','second','pairWin','orders','changed','numberRule','rewound','backSteps','levelMap'];
  const extra={
    'zh-CN':['换一罐','主线','第 {n} 组','已完成 {n} / {all} 组','第一桌，先喂饱全家','第二桌猫不变，只挪动星标罐。','第二桌，星标罐换位置了','同一群猫，要换个开罐顺序。','第一桌吃饱啦！','第二桌','两桌都吃饱啦！','两桌的开罐顺序，金色是换位罐','猫一动，视线也变了','数字是看见它的醒猫数，只有 1 才能开。','已退回 {n} 步','退回 {n} 步', "选关"],
    en:['Tin Twist','Main','Pair {n}','Pairs solved · {n} / {all}','Feed all the cats at table one','Same cats at table two. Only the ★ tin moves.','Table two · The ★ tin moved','Same cats, different opening order.','First table fed!','Table two','Both tables fed!','Opening orders · The gold tin moved','The view has changed','Numbers count awake cats in sight. Aim for 1.','Moves undone · {n}','Undo {n} moves', "Levels"],
    ja:['缶の移動','通常','第 {n} 組','クリア {n} / {all} 組','まずは全員にごはんを','2回目は猫は同じで、★の缶だけ移動。','2回目、★の缶が移動したよ','同じ猫でも、開ける順番を変えよう。','1回目は満腹！','2回目へ','2回とも満腹！','缶を開けた順。金色は移動した缶。','見える缶が変わったよ','数字は缶が見える起きた猫の数。1なら開けられるよ。','{n} 手戻しました','{n} 手戻す', "ステージ"],
    ko:['캔 이동','기본','{n}번 짝','완료 {n} / {all}쌍','첫 번째 밥을 모두 먹여요','두 번째엔 고양이는 그대로, ★ 캔만 옮겨요.','두 번째, ★ 캔이 옮겨졌어요','같은 고양이도 여는 순서가 달라져요.','첫 끼 완료!','두 번째','두 끼 모두 성공!','두 번의 순서예요. 금색은 옮긴 캔이에요.','보이는 캔이 달라졌어요','숫자는 캔을 보는 깨어 있는 고양이 수예요. 1을 찾아요.','{n}수 물렀어요','{n}수 무르기', "단계"],
    fr:['Duo','Classique','Duo {n}','Duos réussis · {n} / {all}','Nourris tous les chats de la première table','À la seconde table, seule la boîte ★ bouge.','Table 2 · La boîte ★ a bougé','Mêmes chats, nouvel ordre d’ouverture.','Première table servie !','Table 2','Deux tables servies !','Ordres d’ouverture · La boîte dorée a bougé','Le champ de vision change','Le chiffre compte les chats éveillés en vue. Vise 1.','Coups annulés · {n}','Annuler {n} coups', "Niveaux"],
    de:['Duo','Normal','Duo {n}','Duos gelöst · {n} / {all}','Mach alle am ersten Tisch satt','Am zweiten Tisch wandert nur die ★-Dose.','Tisch 2 · Die ★-Dose steht woanders','Gleiche Katzen, neue Reihenfolge.','Tisch eins ist satt!','Tisch 2','Beide Tische satt!','Reihenfolge · Die goldene Dose ist gewandert','Die Sicht hat sich geändert','Die Zahl zählt wache Katzen in Sicht. Wähle 1.','{n} Züge zurückgenommen','{n} Züge zurück', "Level"],
    es:['Dúo','Clásico','Dúo {n}','Dúos resueltos · {n} / {all}','Da de comer a todos en la primera mesa','En la segunda solo se mueve la lata ★.','Mesa 2 · La lata ★ se movió','Mismos gatos, distinto orden.','¡Primera mesa lista!','Mesa 2','¡Dos mesas servidas!','Orden de apertura · Se movió la lata dorada','Cambió la vista','El número indica cuántos gatos despiertos la ven. Busca el 1.','Jugadas deshechas · {n}','Deshacer {n} jugadas', "Niveles"],
    'pt-BR':['Dupla','Normal','Dupla {n}','Duplas completas · {n} / {all}','Alimente todos na primeira mesa','Na segunda, só a lata ★ muda de lugar.','Mesa 2 · A lata ★ mudou de lugar','Mesmos gatos, outra ordem.','Primeira mesa servida!','Mesa 2','Duas mesas servidas!','Ordem de abertura · A lata dourada mudou','A visão mudou','O número indica quantos gatos acordados veem a lata. Procure 1.','Jogadas desfeitas · {n}','Desfazer {n} jogadas', "Fases"],
    "vi": [
      "Đổi hộp", "Màn chính", "Cặp {n}", "Đã xong {n} / {all} cặp", "Cho cả nhà ăn no ở bàn một.", "Bàn hai giữ nguyên vị trí mèo. Chỉ hộp có sao chuyển chỗ.",
      "Bàn hai · Hộp ★ đã đổi chỗ", "Vẫn những chú mèo đó, hãy đổi thứ tự mở hộp.", "Mèo bàn một đã no!", "Bàn hai", "Mèo cả hai bàn đều no!", "Thứ tự mở hộp hai bàn. Hộp vàng đã đổi chỗ.",
      "Mèo vừa di chuyển, tầm nhìn đã đổi.", "Số trên hộp là số mèo thức thấy nó. Chỉ mở khi số đó là 1.", "Đã lùi {n} bước", "Lùi {n} bước", "Chọn màn"
    ],
    "tr": [
      "Kutuyu taşı", "Ana oyun", "Grup {n}", "Tamamlanan grup {n} / {all}", "İlk masadaki tüm kedileri doyur.", "İkinci masada kediler aynı yerde. Sadece yıldızlı kutu taşınır.",
      "İkinci masa · ★ kutusu taşındı", "Kediler aynı. Kutuları farklı sırayla aç.", "İlk masadaki kediler doydu!", "İkinci masa", "İki masadaki kediler de doydu!", "İki masada kutu sırası. Taşınan kutu altın renkte.",
      "Kedi hareket edince görüş değişti.", "Sayı, kutuyu gören uyanık kedilerin sayısıdır. Yalnızca 1 yazanı aç.", "{n} hamle geri alındı", "{n} hamleyi geri al", "Bölümler"
    ],
    "id": [
      "Pindah kaleng", "Utama", "Grup {n}", "Grup selesai {n} / {all}", "Kenyangkan semua kucing di meja pertama.", "Di meja kedua posisi kucing tetap. Hanya kaleng berbintang yang berpindah.",
      "Meja kedua · Kaleng ★ berpindah", "Kucingnya sama. Ubah urutan membuka kaleng.", "Kucing meja pertama kenyang!", "Meja kedua", "Semua kucing di kedua meja kenyang!", "Urutan membuka kaleng di kedua meja. Kaleng yang berpindah berwarna emas.",
      "Kucing bergerak, pandangan berubah.", "Angka menunjukkan jumlah kucing terjaga yang melihat kaleng. Hanya buka yang bernomor 1.", "Mundur {n} langkah", "Mundur {n} langkah", "Level"
    ],
    "zh-TW": ["換一罐","主線","第 {n} 組","已完成 {n} / {all} 組","第一桌，先餵飽全家","第二桌貓不變，只挪動星標罐。","第二桌，星標罐換位置了","同一群貓，要換個開罐順序。","第一桌吃飽啦！","第二桌","兩桌都吃飽啦！","兩桌的開罐順序，金色是換位罐","貓一動，視線也變了","數字是看見它的醒貓數，只有 1 才能開。","已退回 {n} 步","退回 {n} 步", "選關"],
    "ru": [
      "Смена банки", "Основные", "Пара {n}", "Пары решены · {n} / {all}", "Накорми всех за первым столом.", "За вторым столом кошки на тех же местах. Переместится только банка со звездой.",
      "Второй стол · Банка ★ сменила место", "Кошки те же. Измени порядок открытия банок.", "За первым столом все сыты!", "Второй стол", "За обоими столами все сыты!", "Порядок открытия банок. Золотым отмечена перемещённая банка.",
      "Кошка сместилась, обзор изменился.", "Число показывает, сколько неспящих кошек видит банку. Открывай только банки с цифрой 1.", "Отменено ходов — {n}", "Ходов назад — {n}", "Уровни"
    ],
    "it": [
      "Sposta lattina", "Principali", "Coppia {n}", "Coppie risolte · {n} / {all}", "Sfama tutti al primo tavolo.", "Al secondo tavolo i gatti restano fermi. Si sposta solo la lattina con la stella.",
      "Secondo tavolo · La lattina ★ si è spostata", "Stessi gatti, cambia l’ordine di apertura delle lattine.", "Gatti sazi al primo tavolo!", "Secondo tavolo", "Tutti sazi a entrambi i tavoli!",
      "Ordine di apertura ai due tavoli. La lattina spostata è dorata.", "Il gatto si è mosso e la visuale è cambiata.", "Il numero indica quanti gatti svegli vedono la lattina. Apri solo quelle con 1.", "Mosse annullate — {n}",
      "Annulla {n} mosse", "Livelli"
    ]
  };
  BooplandI18n.register('cats-dinner', Object.fromEntries(Object.entries(rows).map(([code, row])=>{
    const values=row.concat(extra[code]);
    return [code, {...delivered[code],...Object.fromEntries(keys.concat(extraKeys).map((key,i)=>[key,values[i]]))}];
  })));
})();
