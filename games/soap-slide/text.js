(() => {
  const messages = {};
  // Keep the same order in every column, including accessible control names.
  const keys = [
    'title levels help close undo restart hint mute unmute up right down left',
    'level moves target mud read start gone puzzle basic clear early wall puddle mat splashed',
    'dead hintMove win perfect finish summary next resume saved earlier later total',
    'playRule stainRule dishRule poolRule matRule starRule',
    'first rims water flowers pair master'
  ].join(' ').split(' ');
  function add(code, rows) {
    const strings = rows.join('|').split('|');
    if (keys.length!==strings.length) throw Error(code);
    messages[code] = Object.fromEntries(keys.map((k,i)=>[k,strings[i]]));
  }
  add('zh-CN', [
    '肥皂溜冰场|选关|怎么玩|关闭|撤回|重来|提示|关闭音效|开启音效|上|右|下|左',
    '第 {n} 关|{n} 步|三星目标 {n} 步|剩余污渍 {n} 处|第 {n} 关，肥皂在第 {y} 行第 {x} 列，剩余 {m} 处污渍|向右滑，碰到泥点就停。|擦过的格子，再滑回来就停不住了。|四块污渍，能五步回盒吗？|擦掉泥点，再滑进绿色皂盒。|洗净啦，滑回绿色皂盒！|皂盒也能刹车，先去洗完吧。|蓝砖是池壁，贴着它停下。|滑过蓝水坑，折返擦掉新泥点。|黄色防滑垫，每次都能停。|水坑溅出了泥点，回来时能刹车了。',
    '少了刹车点，撤一步试试。|往{dir}滑，最快还要 {n} 步。|洗得真干净！|最短路线！|全都洗净啦！|用了 {n} 步 · 最短 {par} 步|下一关|继续|进度仅本次有效|上一组|下一组|已完成 {n}/{total}',
    '滑动、点落点或按方向键，让肥皂直线滑行。|碰到泥点会停下并擦掉它，回程就不能在这里刹车。|池壁和皂盒也能刹车。洗净所有泥点后，滑进绿盒。|滑过水坑会留下泥点，记得回来擦。|黄色防滑垫每次都能刹车。|最短路线得三星，多一两步得两星。可随时撤回。',
    '初次打滑|瓷砖转角|水坑飞溅|防滑小花|借力回转|溜冰高手'
  ]);
  add('en', [
    'Soap Slide|Levels|How to play|Close|Undo|Restart|Hint|Mute|Sound on|Up|Right|Down|Left',
    'Level {n}|Moves {n}|3 stars in {n} moves|Spots left: {n}|Level {n}, soap at row {y}, column {x}, {m} spots left|Swipe right. The mud will stop you.|Clean tiles don’t stop you on the way back.|Four spots. Can you finish in five moves?|Clean every spot, then slide into the green dish.|All clean! Slide into the green dish.|The dish stops you too. Finish cleaning first.|Blue tiles are walls. Stop just before them.|Cross a puddle, then return to clean the mud.|Yellow mats stop you every time.|A new spot! Use it to stop on the way back.',
    'No way to finish. Undo a move.|Slide {dir} · Moves left: {n}|Squeaky clean!|A perfect glide!|All levels clean!|Moves: {n} · Minimum: {par}|Next level|Continue|This session only|Previous set|Next set|Cleared {n}/{total}',
    'Swipe, tap a landing tile or use the arrow keys to slide in a straight line.|Mud stops the soap once. After that you’ll slide right through.|Walls and the dish stop you too. Clean every spot and return to the green dish.|Cross each puddle to leave a spot, then come back to wipe it off.|Yellow mats stop you every time.|Take the shortest route for three stars. One or two extra moves earn two. Undo anytime.',
    'First slide|Tile corners|Splashes|Flower mats|Round trips|Master skater'
  ]);
  add('ja', [
    'せっけんスケート|ステージ|遊び方|閉じる|戻す|やり直す|ヒント|効果音をオフ|効果音をオン|上|右|下|左',
    '第{n}面|{n}手|{n}手で星3つ|残りの汚れ {n}か所|第{n}面、せっけんは{y}行{x}列、汚れは残り{m}か所|右にスワイプ。汚れで止まるよ。|一度ふいた場所ではもう止まれないよ。|汚れは4つ。5手で戻れるかな？|汚れを全部ふいて、緑のケースへ。|ピカピカ！緑のケースに戻ろう。|ケースでも止まるよ。残りの汚れをふこう。|青いタイルは壁。手前で止まるよ。|水たまりを通って、戻って泥をふこう。|黄色いマットでは何度でも止まれるよ。|泥がついたよ。戻るときに止まれるね。',
    '行き止まり。1手戻そう。|{dir}へ滑ろう。あと最短{n}手|ピカピカ！|最短ルート！|全ステージクリア！|{n}手でクリア · 最短{par}手|次の面へ|続ける|今回は保存されません|前の組|次の組|クリア {n}/{total}',
    'スワイプ、止まるマスをタップ、または矢印キーでまっすぐ滑るよ。|汚れで止まってふき取るよ。きれいなマスではもう止まれないよ。|壁やケースもブレーキになるよ。全部ふいて緑のケースへ。|水たまりを通ると泥が残るよ。戻ってふこう。|黄色いマットなら何度でも止まれるよ。|最短で星3つ、1～2手多いと星2つ。いつでも1手戻せるよ。',
    '初めての滑り|タイルの角|水しぶき|花マット|行ったり来たり|滑りの達人'
  ]);
  add('ko', [
    '비누 스케이트장|단계 선택|게임 방법|닫기|무르기|다시 시작|힌트|효과음 끄기|효과음 켜기|위|오른쪽|아래|왼쪽',
    '{n}단계|{n}회|{n}회에 별 3개|남은 얼룩 {n}개|{n}단계, 비누 위치 {y}행 {x}열, 남은 얼룩 {m}개|오른쪽으로 밀면 얼룩에서 멈춰요.|닦은 칸에서는 다시 멈출 수 없어요.|얼룩 4개를 닦고 다섯 번 만에 돌아갈까요?|얼룩을 다 닦고 초록색 비누 받침으로 가요.|깨끗해요! 초록색 비누 받침으로 돌아가요.|받침에서도 멈춰요. 남은 얼룩부터 닦아요.|파란 타일은 벽이에요. 바로 앞에서 멈춰요.|물웅덩이를 지나 다시 돌아와 진흙을 닦아요.|노란 매트에서는 매번 멈춰요.|새 얼룩이 생겼어요. 돌아올 때 멈출 수 있어요.',
    '이 길로는 못 끝내요. 한 수 물러 보세요.|{dir} 방향 · 최소 {n}회 남음|반짝반짝!|최단 경로 성공!|모든 단계 완료!|이동 {n}회 · 최소 {par}회|다음 단계|계속|이번 플레이만 저장|이전 묶음|다음 묶음|완료 {n}/{total}',
    '밀거나 멈출 칸을 눌러 보세요. 방향키로도 이동할 수 있어요.|얼룩에 닿으면 멈추고 닦아요. 닦은 칸은 다음에 그냥 지나가요.|벽과 받침에서도 멈춰요. 얼룩을 다 닦고 초록색 받침으로 돌아가요.|물웅덩이를 지나면 진흙이 남아요. 다시 와서 닦아 주세요.|노란 매트에서는 몇 번이든 멈출 수 있어요.|최단 경로는 별 3개, 1~2회 더 움직이면 별 2개예요. 언제든 무를 수 있어요.',
    '첫 미끄럼|타일 모퉁이|물보라|꽃 매트|돌고 돌아|스케이트 달인'
  ]);
  add('fr', [
    'Savon en piste|Niveaux|Comment jouer|Fermer|Annuler|Rejouer|Indice|Couper le son|Activer le son|Haut|Droite|Bas|Gauche',
    'Niv. {n}|Coups {n}|3 étoiles en {n} coups|Taches restantes : {n}|Niveau {n}, savon ligne {y}, colonne {x}, reste {m} taches|Glisse à droite. La tache va te freiner.|Une case propre ne te retient plus au retour.|Quatre taches. Sauras-tu rentrer en cinq coups ?|Efface les taches, puis rejoins le porte-savon vert.|Tout est propre ! Rejoins le porte-savon vert.|Le porte-savon te freine aussi. Finis le nettoyage.|Les blocs bleus te bloquent juste devant eux.|Traverse la flaque puis reviens effacer la boue.|Le tapis jaune t’arrête à chaque passage.|Une nouvelle tache ! Elle te freinera au retour.',
    'Sans issue. Annule le dernier coup.|Direction : {dir} · Coups restants : {n}|Tout propre !|Trajet parfait !|Tous les niveaux sont propres !|Coups : {n} · Minimum : {par}|Suivant|Continuer|Pour cette session|Série précédente|Série suivante|Terminés : {n}/{total}',
    'Glisse le doigt, touche la case d’arrivée ou utilise les flèches pour filer tout droit.|La tache te freine et disparaît. Au retour, tu glisses sans t’arrêter.|Les murs et le porte-savon te freinent aussi. Efface les taches puis rejoins le porte-savon vert.|Traverse chaque flaque et reviens nettoyer la boue laissée au passage.|Le tapis jaune t’arrête à chaque passage.|Le trajet le plus court vaut trois étoiles. Un ou deux coups de plus en valent deux. Tu peux annuler à tout moment.',
    'Première glisse|Coins carrelés|Éclaboussures|Tapis fleuris|Allers-retours|As de la glisse'
  ]);
  add('de', [
    'Seifenflitzer|Levelauswahl|Spielregeln|Schließen|Zurück|Neustart|Tipp|Ton aus|Ton an|Oben|Rechts|Unten|Links',
    'Level {n}|Züge {n}|3 Sterne in {n} Zügen|Flecken übrig: {n}|Level {n}, Seife in Zeile {y}, Spalte {x}, noch {m} Flecken|Wische nach rechts. Der Fleck bremst dich.|Saubere Fliesen bremsen dich nicht mehr.|Vier Flecken. Schaffst du es in fünf Zügen?|Wisch alles weg und rutsch in die grüne Schale.|Alles sauber! Ab in die grüne Schale.|Die Schale bremst auch. Wisch erst alles weg.|Blaue Steine sind Wände. Du hältst direkt davor.|Durch die Pfütze und zurück zum Schlammfleck.|Gelbe Matten bremsen dich jedes Mal.|Ein neuer Fleck! Er bremst dich auf dem Rückweg.',
    'Sackgasse! Nimm einen Zug zurück.|Nach {dir} · Züge bis zum Ziel: {n}|Blitzblank!|Kürzester Weg!|Alle Level geschafft!|Züge: {n} · Minimum: {par}|Weiter|Fortsetzen|Nur diese Sitzung|Vorige Gruppe|Nächste Gruppe|Gelöst: {n}/{total}',
    'Wische, tippe auf das Zielfeld oder nutze die Pfeiltasten. Die Seife rutscht geradeaus.|Ein Fleck bremst dich und verschwindet. Auf dem Rückweg rutschst du darüber hinweg.|Wände und Schale bremsen auch. Entferne alle Flecken und rutsch in die grüne Schale.|Rutsch durch jede Pfütze und wisch den neuen Schlammfleck auf dem Rückweg weg.|Auf gelben Matten hältst du jedes Mal an.|Der kürzeste Weg bringt drei Sterne, ein bis zwei Züge mehr bringen zwei. Du kannst Züge zurücknehmen.',
    'Erste Fahrt|Fliesenecken|Wasserspritzer|Blumenmatten|Hin und zurück|Eisprofis'
  ]);
  add('es', [
    'Jabón sobre hielo|Niveles|Cómo jugar|Cerrar|Deshacer|Reiniciar|Pista|Silenciar|Activar sonido|Arriba|Derecha|Abajo|Izquierda',
    'Nivel {n}|Mov. {n}|3 estrellas en {n} movimientos|Manchas restantes: {n}|Nivel {n}, jabón en fila {y}, columna {x}, quedan {m} manchas|Desliza a la derecha. La mancha te frenará.|La casilla limpia ya no te frena al volver.|Cuatro manchas. ¿Lo logras en cinco movimientos?|Limpia las manchas y vuelve a la jabonera verde.|¡Todo limpio! Vuelve a la jabonera verde.|La jabonera también frena. Termina de limpiar.|Los bloques azules te paran justo antes de tocarlos.|Cruza el charco y vuelve para limpiar el barro.|La alfombrilla amarilla siempre te frena.|¡Otra mancha! Te frenará al volver.',
    'Sin salida. Deshaz el último movimiento.|Dirección: {dir} · Movimientos restantes: {n}|¡Impecable!|¡Ruta perfecta!|¡Todo reluciente!|Movimientos: {n} · Mínimo: {par}|Siguiente|Continuar|Solo esta sesión|Grupo anterior|Grupo siguiente|Superados: {n}/{total}',
    'Desliza, toca la casilla de destino o usa las flechas para ir en línea recta.|Una mancha te frena y desaparece. Al volver pasarás de largo.|Las paredes y la jabonera también frenan. Limpia todo y vuelve a la jabonera verde.|Cruza cada charco y vuelve para limpiar el barro que dejes.|Las alfombrillas amarillas siempre te frenan.|La ruta más corta vale tres estrellas. Uno o dos movimientos extra te dan dos. Puedes deshacer cuando quieras.',
    'Primer impulso|Esquinas|Salpicaduras|Alfombrillas|Ida y vuelta|Patinaje experto'
  ]);
  add('pt-BR', [
    'Sabonete no gelo|Fases|Como jogar|Fechar|Desfazer|Reiniciar|Dica|Silenciar|Ativar som|Cima|Direita|Baixo|Esquerda',
    'Fase {n}|Mov. {n}|3 estrelas em {n} movimentos|Manchas restantes: {n}|Fase {n}, sabonete na linha {y}, coluna {x}, restam {m} manchas|Deslize para a direita. A mancha vai te parar.|O piso limpo não te segura na volta.|Quatro manchas. Consegue voltar em cinco jogadas?|Limpe as manchas e volte à saboneteira verde.|Tudo limpo! Volte à saboneteira verde.|A saboneteira também te para. Termine a limpeza.|Os blocos azuis te fazem parar logo antes deles.|Atravesse a poça e volte para limpar a lama.|O tapete amarelo sempre te faz parar.|Uma nova mancha! Ela vai te parar na volta.',
    'Sem saída. Desfaça a última jogada.|Direção: {dir} · Movimentos restantes: {n}|Um brinco!|Rota perfeita!|Todas as fases concluídas!|Movimentos: {n} · Mínimo: {par}|Próxima|Continuar|Só nesta sessão|Grupo anterior|Próximo grupo|Concluídas: {n}/{total}',
    'Deslize o dedo, toque na casa de destino ou use as setas para deslizar em linha reta.|Ao tocar na mancha, você para e limpa o piso. Na volta, passa direto.|As paredes e a saboneteira também te param. Limpe tudo e volte à saboneteira verde.|Passe por cada poça e volte para limpar a lama que ficou.|Os tapetes amarelos sempre te fazem parar.|O caminho mais curto vale três estrelas. Uma ou duas jogadas extras rendem duas. Você pode desfazer quando quiser.',
    'Primeiro deslize|Cantos|Respingos|Tapetes floridos|Ida e volta|Craque do gelo'
  ]);
  add("vi", [
    "Sân trượt xà phòng|Chọn màn|Cách chơi|Đóng|Hoàn tác|Chơi lại|Gợi ý|Tắt âm|Bật âm|Lên|Phải|Xuống|Trái", "Màn {n}|{n} bước|3 sao sau {n} bước|Còn {n} vết bẩn|Màn {n}, xà phòng ở hàng {y} cột {x}, còn {m} vết bẩn|Vuốt sang phải. Xà phòng dừng khi chạm vết bùn.|Khi trượt lại, ô đã sạch không còn giúp bạn dừng.|Bốn vết bẩn. Về hộp trong năm bước được không?|Lau hết vết bùn rồi trượt vào hộp xanh lá.|Sạch rồi! Trượt về hộp xanh lá!|Hộp cũng giúp dừng. Lau hết vết bẩn trước nhé.|Gạch xanh lam là thành bể. Xà phòng dừng sát cạnh.|Trượt qua vũng nước xanh rồi quay lại lau vết bùn mới.|Tấm đệm vàng luôn giúp xà phòng dừng lại.|Vũng nước để lại vết bùn. Quay lại để dừng ở đó.",
    "Mất chỗ dừng rồi. Thử lùi một bước.|Trượt {dir} · Còn ít nhất {n} bước|Sạch bong rồi!|Đường ngắn nhất!|Đã lau sạch tất cả các màn!|Đã đi {n} bước · Tối thiểu {par} bước|Màn tiếp|Tiếp tục|Chỉ lưu lần này|Bộ trước|Bộ kế tiếp|Đã qua {n}/{total}",
    "Vuốt, chạm điểm đến hoặc dùng phím mũi tên để xà phòng trượt thẳng.|Khi chạm vết bùn, xà phòng dừng lại và lau sạch vết đó. Lúc quay lại sẽ không dừng ở đó nữa.|Thành bể và hộp xà phòng cũng giúp dừng. Lau hết vết bùn rồi trượt vào hộp xanh lá.|Trượt qua vũng nước sẽ để lại vết bùn. Nhớ quay lại lau nhé.|Tấm đệm vàng luôn giúp xà phòng dừng lại.|Đường ngắn nhất được 3 sao. Thêm 1 hoặc 2 bước được 2 sao. Hoàn tác bất cứ lúc nào.",
    "Lần trượt đầu|Góc gạch|Nước bắn tung|Đệm hình hoa|Mượn đà quay lại|Cao thủ trượt băng"
  ]);
  add("tr", [
    "Sabun pisti|Bölümler|Nasıl oynanır|Kapat|Geri al|Baştan|İpucu|Sesi kapat|Sesi aç|Yukarı|Sağ|Aşağı|Sol", "Bölüm {n}|{n} hamle|{n} hamlede 3 yıldız|Kalan leke {n}|Bölüm {n}, sabun {y}. satır ve {x}. sütunda, {m} leke kaldı|Sağa kaydır. Sabun çamura değince durur.|Dönüşte temiz karede duramazsın.|Dört leke var. Beş hamlede sabunluğa dönebilir misin?|Çamuru temizle ve yeşil sabunluğa kay.|Tertemiz! Yeşil sabunluğa dön!|Sabunluk da seni durdurur. Önce lekeleri temizle.|Mavi karolar duvar. Hemen önlerinde durursun.|Mavi su birikintisinden kayıp geri dön ve yeni lekeyi sil.|Sarı kaydırmaz paspas seni her seferinde durdurur.|Sudan yeni bir leke sıçradı. Dönüşte orada durabilirsin.",
    "Duracak yer kalmadı. Bir hamle geri al.|Yön · {dir} · En az {n} hamle kaldı|Tertemiz!|En kısa yol!|Tüm bölümler tertemiz!|Hamle {n} · En az {par}|Sonraki bölüm|Devam|Yalnız bu oturumda|Önceki set|Bir sonraki set|Tamamlanan {n}/{total}",
    "Sabunu düz kaydırmak için parmağını kaydır, duracağı yere dokun veya yön tuşlarını kullan.|Sabun çamur lekesine değince durur ve lekeyi siler. Geri dönerken aynı yerde duramazsın.|Duvar ve sabunluk da seni durdurur. Tüm lekeleri silince yeşil sabunluğa kay.|Sudan geçince çamur lekesi kalır. Geri dönüp silmeyi unutma.|Sarı kaydırmaz paspas seni her seferinde durdurur.|En kısa yol 3 yıldız, 1 veya 2 fazla hamle 2 yıldız kazandırır. İstediğin zaman geri alabilirsin.",
    "İlk kayış|Karo köşeleri|Su sıçraması|Çiçekli paspas|Hızla geri dön|Paten ustası"
  ]);
  add("id", [
    "Arena Seluncur Sabun|Level|Cara bermain|Tutup|Urung|Ulang|Tips|Matikan suara|Aktifkan suara|Atas|Kanan|Bawah|Kiri", "Level {n}|{n} langkah|3 bintang dalam {n} langkah|Sisa noda {n}|Level {n}, sabun di baris {y} kolom {x}, sisa noda {m}|Geser ke kanan. Sabun berhenti saat menyentuh noda lumpur.|Petak yang sudah bersih tak bisa menghentikanmu saat kembali.|Empat noda. Bisa kembali ke wadah dalam lima langkah?|Bersihkan semua noda, lalu meluncur ke wadah hijau.|Sudah bersih! Meluncur ke wadah hijau!|Wadah juga menghentikanmu. Bersihkan semua noda dulu.|Ubin biru adalah dinding. Sabun berhenti tepat di sebelahnya.|Lewati genangan biru, lalu kembali untuk membersihkan noda baru.|Alas kuning selalu menghentikan sabun.|Genangan memercikkan lumpur. Saat kembali, kamu bisa berhenti di situ.",
    "Titik berhentinya hilang. Coba mundur satu langkah.|Geser ke {dir} · Minimal {n} langkah lagi|Bersih sekali!|Rute terpendek!|Semua level bersih!|Langkah {n} · Minimum {par}|Level berikut|Lanjut|Hanya sesi ini|Set sebelumnya|Set berikutnya|Selesai {n}/{total}",
    "Geser, ketuk tujuan, atau gunakan tombol panah agar sabun meluncur lurus.|Sabun berhenti di noda lumpur dan membersihkannya. Saat kembali, sabun tak berhenti di sana lagi.|Dinding dan wadah sabun juga menghentikanmu. Bersihkan semua noda lalu masuk ke wadah hijau.|Melewati genangan meninggalkan noda lumpur. Kembalilah untuk membersihkannya.|Alas kuning selalu menghentikan sabun.|Rute terpendek mendapat 3 bintang. Tambahan 1 atau 2 langkah mendapat 2 bintang. Kamu bisa mengurungkan langkah kapan saja.",
    "Luncuran pertama|Sudut ubin|Percikan air|Alas bunga|Putar balik|Ahli seluncur"
  ]);
  add("zh-TW", [
    "肥皂溜冰場|選關|怎麼玩|關閉|撤回|重來|提示|關閉音效|開啟音效|上|右|下|左", "第 {n} 關|{n} 步|三星目標 {n} 步|剩餘汙漬 {n} 處|第 {n} 關，肥皂在第 {y} 行第 {x} 列，剩餘 {m} 處汙漬|向右滑，碰到泥點就停。|擦過的格子，再滑回來就停不住了。|四塊汙漬，能五步回盒嗎？|擦掉泥點，再滑進綠色皂盒。|洗淨啦，滑回綠色皂盒！|皂盒也能剎車，先去洗完吧。|藍磚是池壁，貼著它停下。|滑過藍水坑，折返擦掉新泥點。|黃色防滑墊，每次都能停。|水坑濺出了泥點，回來時能剎車了。",
    "少了剎車點，撤一步試試。|往{dir}滑，最快還要 {n} 步。|洗得真乾淨！|最短路線！|全都洗淨啦！|用了 {n} 步 · 最短 {par} 步|下一關|繼續|進度僅本次有效|上一組|下一組|已完成 {n}/{total}", "滑動、點落點或按方向鍵，讓肥皂直線滑行。|碰到泥點會停下並擦掉它，回程就不能在這裡剎車。|池壁和皂盒也能剎車。洗淨所有泥點後，滑進綠盒。|滑過水坑會留下泥點，記得回來擦。|黃色防滑墊每次都能剎車。|最短路線得三星，多一兩步得兩星。可隨時撤回。",
    "初次打滑|瓷磚轉角|水坑飛濺|防滑小花|借力迴轉|溜冰高手"
  ]);
  add("ru", [
    "Мыльный каток|Уровни|Как играть|Закрыть|Отмена|Заново|Совет|Выключить звук|Включить звук|Вверх|Вправо|Вниз|Влево", "Уровень {n}|Ходов {n}|Цель на 3 звезды · ходов {n}|Осталось пятен {n}|Уровень {n}, мыло в ряду {y}, столбец {x}, осталось пятен {m}|Проведи вправо. Мыло остановится на грязном пятне.|На обратном пути чистая клетка уже не остановит мыло.|Четыре пятна. Вернёшься в мыльницу за пять ходов?|Сотри все пятна и скользи в зелёную мыльницу.|Чисто! Скользи в зелёную мыльницу!|Мыльница тоже остановит мыло. Сначала сотри пятна.|Синие плитки — стенка. Мыло останавливается перед ней.|Проскользни через синюю лужу и вернись стереть новое пятно.|Жёлтый коврик всегда останавливает мыло.|Лужа оставила пятно. На обратном пути оно остановит мыло.",
    "Не хватает упора. Отмени последний ход.|Скользи {dir} · Осталось ходов минимум {n}|До блеска!|Кратчайший путь!|Всё отмыто!|Ходов {n} · Минимум {par}|Дальше|Продолжить|До конца сеанса|Предыдущий набор|Следующий набор|Пройдено {n}/{total}",
    "Проведи пальцем, коснись точки остановки или нажми стрелку. Мыло скользит по прямой.|Мыло останавливается на пятне и стирает его. На обратном пути затормозить здесь уже не получится.|У стенки и в мыльнице мыло тоже останавливается. Сотри все пятна и скользи в зелёную мыльницу.|Когда проедешь через лужу, останется пятно. Вернись и сотри его.|Жёлтый коврик всегда останавливает мыло.|Кратчайший путь даёт 3 звезды, один или два лишних хода — 2 звезды. Отменять ходы можно в любое время.",
    "Первое скольжение|Плиточные углы|Брызги воды|Цветочные коврики|С разворота|Мастер катка"
  ]);
  add("it", [
    "Pista di sapone|Livelli|Come si gioca|Chiudi|Annulla|Riavvia|Aiuto|Disattiva audio|Attiva audio|Su|Destra|Giù|Sinistra", "Livello {n}|Mosse {n}|3 stelle in {n} mosse|Macchie rimaste {n}|Livello {n}, sapone alla riga {y} e colonna {x}, macchie rimaste {m}|Scorri a destra. Il sapone si ferma sulla macchia di fango.|Al ritorno, la casella pulita non ti fermerà più.|Quattro macchie. Torni nel portasapone in cinque mosse?|Pulisci le macchie e scivola nel portasapone verde.|Tutto pulito! Torna nel portasapone verde!|Anche il portasapone ti ferma. Prima pulisci le macchie.|Le piastrelle blu sono il bordo. Ti fermi a ridosso.|Attraversa la pozza blu e torna a pulire la nuova macchia.|Il tappetino giallo ti ferma ogni volta.|La pozza ha lasciato una macchia. Usala per fermarti al ritorno.",
    "Manca un punto di arresto. Prova ad annullare una mossa.|Direzione · {dir} · Minimo {n} mosse|Senza una macchia!|Percorso più breve!|Tutti i livelli puliti!|Mosse {n} · Minimo {par}|Livello dopo|Continua|Solo per la sessione|Set precedente|Prossimo set|Completati {n}/{total}",
    "Scorri, tocca il punto d’arrivo o usa le frecce per far scivolare il sapone in linea retta.|Il sapone si ferma sulla macchia di fango e la pulisce. Al ritorno non potrai più fermarti lì.|Anche il bordo e il portasapone ti fermano. Pulisci tutte le macchie e scivola nel portasapone verde.|Attraversando una pozza lasci una macchia. Ricordati di tornare a pulirla.|Il tappetino giallo ti ferma ogni volta.|Il percorso più breve vale 3 stelle. Con una o due mosse in più ne ottieni 2. Puoi annullare quando vuoi.",
    "Prima scivolata|Angoli di piastrelle|Spruzzi d’acqua|Tappetini di fiori|Cambio di direzione|Asso dei pattini"
  ]);
  const extra={
    relay: "交替脚垫|Flip mats|切替マット|교대 발판|Tapis alternés|Wechselmatten|Alfombras dobles|Tapetes alternados|Thảm đổi chỗ|Dönüşümlü paspas|Alas bergantian|交替腳墊|Смена ковриков|Tappeti alternati".split("|"),
    raised: "橙垫会刹车，踩上去后与蓝垫换色|Orange stops you. Step on it to swap orange and blue.|橙で停止。乗ると青と橙が入れ替わるよ|주황 발판은 멈추고 파랑과 색이 바뀌어요|Orange arrête et échange les couleurs avec le bleu|Orange bremst und tauscht die Farbe mit Blau|El naranja frena y cambia de color con el azul|O laranja freia e troca de cor com o azul|Thảm cam dừng lại và đổi màu với thảm lam|Turuncuda dur, maviyle rengi değişsin|Jingga menghentikan dan bertukar warna dengan biru|橘墊會煞車，踩上去後與藍墊換色|Оранжевый тормозит и меняется цветом с синим|Arancione frena e scambia colore con il blu".split("|")
  };
  Object.keys(messages).forEach((code,i)=>{
    messages[code].relay=extra.relay[i];
    messages[code].raised=extra.raised[i];
  });
  BooplandI18n.register('soap', messages);
})();