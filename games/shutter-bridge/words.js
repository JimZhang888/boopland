(() => {
  'use strict';
  const keys='title restart help levels height scene slow pause resume frame undo shoot hint close next replay film level c0 c1 c2 c3 c4 c5 intro double move triple partial guide stuck high low far walk win done score progress clean clear rule1 rule2 rule3 medal keys pad'.split(' ');
  const lines={
    'zh-CN':[
      '咔嚓搭桥','重来','玩法','选关','高差 ≤ 1 格','跃出水面的鱼和两岸，点画面拍照','慢放','暂停','继续','逐帧','撤回','拍照','提示','关闭','下一关','从头挑战','底片 {n}/{m}','第 {n} 关',
      '初次合影','两次曝光','来回穿梭','高低双跃','三段接力','交错的鱼群',
      '等鱼背接近岸高，拍照帮小兔过河。','分两次拍，把不同高度的纸影连起来。','同一条鱼，换个位置再拍一次。','分三次拍，补上桥里的空隙。','纸影留下了，接着拍缺口。','等鱼背碰到金色虚线再拍。','试试撤回，再换个位置拍。','下一步太高，撤回再拍。','下一步太低，撤回再拍。','中间隔太远，撤回再拍。','桥接上了！','小兔过河啦！','全部过河！','用了 {n} 张底片 · 撤回 {u} 次','已过河 {n}/{m}  ·  ✦ {g}','金萝卜到手！','纸影桥完成！',
      '点画面或按快门。所有鱼背都会留下一道纸影，真鱼继续游。','小兔只踩纸影。上下不能超过岸边标尺的一格，横向要够近。绿色连线表示这一步能走。','暂停也能拍。慢放为原速的 ¼，逐帧向前一步。撤回会回到上一张拍摄时刻并暂停。','不用提示或撤回就能赢得金萝卜。','空格拍照，P 暂停，S 慢放，→ 逐帧，Z 撤回，H 提示，R 重来，L 选关。','手柄 A 拍照或确认，B 撤回或返回，X 慢放，Y 逐帧，Start 暂停，LB 玩法，RB 提示，方向键选菜单，按右摇杆重来。'
    ],
    en:[
      'Snap a Bridge','Retry','How to play','Levels','Rise or drop ≤ 1','Leaping fish between two banks. Tap to shoot.','Slow','Pause','Play','Step','Undo','Snap','Hint','Close','Next level','Play again','Film {n}/{m}','Level {n}',
      'First shot','Double exposure','Side to side','High and low','Triple take','Crosscurrents',
      'Snap the fish near bank height to build a bridge.','Use two shots to link prints at different heights.','Snap the same fish again in a new spot.','Fill the gaps in three shots.','Your prints stay. Aim for the gap.','Line up the fish with the gold dashes.','Try undoing and shooting in another spot.','Too high. Undo and try again.','Too low. Undo and try again.','Too far. Undo and fill the gap.','Bridge connected!','Across the river!','All rivers crossed!','Shots {n} · Undos {u}','Cleared {n}/{m}  ·  ✦ {g}','Golden carrot!','Bridge complete!',
      'Tap the scene or shutter. Every fish leaves a paper step at its back, then swims on.','Bunny walks on prints only. Keep gaps short and height changes within one mark on the bank. Green links show possible steps.','You can shoot while paused. Slow runs at ¼ speed. Step advances one frame. Undo pauses at the last shot.','Win a gold carrot without hints or undos.','Space to shoot, P to pause, S to slow down, → to step, Z to undo, H for a hint, R to retry, L for levels.','Gamepad A to shoot or select, B to undo or return, X to slow down, Y to step, Start to pause, LB for help, RB for a hint. Use the D-pad for menus and press the right stick to retry.'
    ],
    ja:[
      'パシャッと橋づくり','やり直す','遊び方','ステージ','高低差は1目盛まで','両岸の間で跳ねる魚。タップで撮影。','スロー','一時停止','再生','コマ送り','戻す','撮影','ヒント','閉じる','次へ','最初から','残り {n}/{m}','第{n}面',
      '初めての一枚','二重露光','行ったり来たり','大小のジャンプ','三枚のリレー','交差する波',
      '魚の背が岸の高さにそろったら撮影しよう。','2枚の写真で高さの違う足場をつなごう。','同じ魚を別の場所でもう一度撮ろう。','3枚の写真で橋の隙間を埋めよう。','紙の足場は残るよ。次は隙間をねらおう。','魚の背を金色の点線に合わせよう。','一枚戻して別の場所で撮ろう。','次が高すぎるよ。戻して撮り直そう。','次が低すぎるよ。戻して撮り直そう。','遠すぎるよ。戻して隙間を埋めよう。','橋がつながった！','川を渡ったよ！','全ステージ達成！','撮影 {n}枚 · 戻した回数 {u}','クリア {n}/{m}  ·  ✦ {g}','金のニンジン！','紙の橋が完成！',
      '画面かシャッターをタップ。すべての魚の背に紙の足場が残り、魚は泳ぎ続けます。','ウサギは紙の上だけを歩きます。間隔は狭く、高低差は岸の目盛一つまで。緑の線は渡れる印です。','一時停止中も撮影できます。スローは¼倍速、コマ送りは1コマ前進。戻すと直前の撮影時点で止まります。','ヒントと「戻す」を使わずに渡ると金のニンジンを獲得。','スペースで撮影、Pで一時停止、Sでスロー、→でコマ送り、Zで戻す、Hでヒント、Rでやり直し、Lで面選択。','パッドのAで撮影・決定、Bで戻す・戻る、Xでスロー、Yでコマ送り、Startで一時停止、LBで遊び方、RBでヒント。方向キーで選び、右スティック押し込みでやり直し。'
    ],
    ko:[
      '찰칵 다리 놓기','다시 하기','게임 방법','단계 선택','높이 차 1칸 이내','강 위로 뛰는 물고기. 화면을 눌러 촬영하세요.','느리게','일시 정지','재생','한 프레임','취소','촬영','힌트','닫기','다음 단계','처음부터','필름 {n}/{m}','{n}단계',
      '첫 사진','이중 노출','이리저리','높고 낮게','세 장의 릴레이','엇갈리는 물결',
      '물고기 등이 강둑 높이에 올 때 찍으세요.','두 번 찍어서 높이가 다른 발판을 이으세요.','다른 위치에서 같은 물고기를 다시 찍으세요.','사진 세 장으로 빈 곳을 채우세요.','발판이 남았어요. 빈틈을 노리세요.','물고기 등을 금색 점선에 맞춰 찍으세요.','취소하고 다른 위치에서 찍어 보세요.','너무 높아요. 취소하고 다시 찍으세요.','너무 낮아요. 취소하고 다시 찍으세요.','너무 멀어요. 취소하고 틈을 채우세요.','다리가 이어졌어요!','강을 건넜어요!','모든 강을 건넜어요!','필름 {n}장 · 취소 {u}회','완료 {n}/{m}  ·  ✦ {g}','황금 당근 획득!','종이 다리 완성!',
      '화면이나 셔터를 누르면 모든 물고기 등 위치에 종이 발판이 생겨요. 물고기는 계속 헤엄쳐요.','토끼는 종이 위만 걸어요. 간격이 좁고 높이 차가 강둑 눈금 한 칸 이내여야 해요. 초록 선은 건널 수 있는 곳이에요.','멈춘 채로도 찍을 수 있어요. 느리게는 ¼배속이에요. 한 프레임씩 전진하거나 취소로 직전 촬영 순간에 멈출 수 있어요.','힌트나 취소 없이 건너면 황금 당근을 받아요.','스페이스 촬영, P 일시 정지, S 느리게, → 한 프레임, Z 취소, H 힌트, R 다시 하기, L 단계 선택.','게임패드 A 촬영·선택, B 취소·뒤로, X 느리게, Y 한 프레임, Start 일시 정지, LB 게임 방법, RB 힌트. 방향키로 메뉴를 고르고 오른쪽 스틱을 눌러 다시 시작해요.'
    ],
    fr:[
      'Un pont en photo','Rejouer','Règles','Niveaux','Écart vertical ≤ 1','Poissons entre les rives. Touchez pour photographier.','Ralenti','Pause','Lecture','Image +','Annuler','Photo','Indice','Fermer','Niveau suivant','Au début','Vues {n}/{m}','Niveau {n}',
      'Première photo','Double pose','Allers-retours','Petits et grands sauts','Trois prises','Courants croisés',
      'Visez les poissons à hauteur de rive.','Reliez les marches en deux photos.','Reprenez le même poisson ailleurs.','Comblez les trous en trois photos.','Le papier reste en place. Visez le trou.','Alignez les dos sur les pointillés dorés.','Annulez et visez un autre endroit.','Trop haut. Annulez et réessayez.','Trop bas. Annulez et réessayez.','Trop loin. Annulez et comblez le trou.','Le pont est prêt !','Rivière traversée !','Toutes les rivières !','Photos {n} · Annulations {u}','Niveaux finis {n}/{m}  ·  ✦ {g}','Carotte en or !','Pont terminé !',
      'Touchez la scène ou le déclencheur. Chaque poisson laisse une marche en papier à hauteur de dos et continue de nager.','Le lapin ne marche que sur le papier. Gardez les marches proches, avec un écart vertical maximal d’une graduation. Le vert indique un passage.','Vous pouvez photographier en pause. Le ralenti divise la vitesse par quatre. Image + avance d’une image. Annuler fige la scène à la dernière prise.','Traversez sans indice ni annulation pour gagner une carotte en or.','Espace pour photographier, P pour la pause, S pour le ralenti, → pour avancer, Z pour annuler, H pour un indice, R pour rejouer et L pour les niveaux.','Manette A pour prendre une photo ou valider, B pour annuler ou revenir, X pour ralentir, Y pour avancer, Start pour la pause, LB pour les règles et RB pour un indice. Utilisez la croix pour naviguer et cliquez sur le stick droit pour rejouer.'
    ],
    de:[
      'Klick zur Brücke','Neustart','Anleitung','Level','Höhenabstand ≤ 1','Springende Fische. Zum Fotografieren tippen.','Zeitlupe','Pause','Weiter','Schritt','Zurück','Foto','Tipp','Schließen','Weiter','Von vorn','Film {n}/{m}','Level {n}',
      'Erstes Foto','Doppelbelichtung','Hin und her','Hoch und tief','Drei Fotos','Querströmung',
      'Fotografiere die Fische auf Uferhöhe.','Verbinde die Stufen mit zwei Fotos.','Fotografiere denselben Fisch an zwei Orten.','Schließe die Lücken mit drei Fotos.','Das Papier bleibt. Ziele auf die Lücke.','Bringe die Fische an die goldenen Linien.','Nimm das Foto zurück und ziele neu.','Zu hoch. Geh zurück und versuch es erneut.','Zu tief. Geh zurück und versuch es erneut.','Zu weit. Geh zurück und fülle die Lücke.','Die Brücke steht!','Am anderen Ufer!','Alle Flüsse geschafft!','Fotos {n} · Zurück {u}×','Geschafft {n}/{m}  ·  ✦ {g}','Goldene Möhre!','Brücke fertig!',
      'Tippe aufs Bild oder den Auslöser. Auf Höhe jedes Fischrückens bleibt eine Papierstufe. Die Fische schwimmen weiter.','Der Hase läuft nur auf Papier. Die Lücken müssen klein sein. Der Höhenunterschied darf höchstens einen Teilstrich betragen. Grün zeigt mögliche Schritte.','Fotografieren geht auch in der Pause. Die Zeitlupe läuft mit ¼ Tempo. Schritt geht ein Bild weiter. Zurück hält beim letzten Foto an.','Schaffe es ohne Tipp und ohne Zurück, um eine goldene Möhre zu bekommen.','Leertaste für ein Foto, P für Pause, S für Zeitlupe, → für einen Schritt, Z für Zurück, H für einen Tipp, R für Neustart und L für Level.','Gamepad A für Foto oder Auswahl, B für Zurück, X für Zeitlupe, Y für einen Schritt, Start für Pause, LB für Hilfe, RB für einen Tipp. Mit dem Steuerkreuz wählen und für einen Neustart den rechten Stick drücken.'
    ],
    es:[
      'Puente de fotos','Reintentar','Cómo jugar','Niveles','Desnivel ≤ 1','Peces entre dos orillas. Toca para hacer una foto.','Lento','Pausa','Seguir','Avanzar','Deshacer','Foto','Pista','Cerrar','Siguiente','Desde el inicio','Fotos {n}/{m}','Nivel {n}',
      'Primera foto','Doble exposición','Vaivén','Saltos desiguales','Tres tomas','A contracorriente',
      'Haz la foto con los peces a la altura de la orilla.','Une los peldaños con dos fotos.','Fotografía al mismo pez en dos sitios.','Cierra los huecos con tres fotos.','El papel se queda. Apunta al hueco.','Alinea los lomos con las rayas doradas.','Deshaz la foto y apunta a otro sitio.','Muy alto. Deshaz la foto e inténtalo de nuevo.','Muy bajo. Deshaz la foto e inténtalo de nuevo.','Muy lejos. Deshaz la foto y llena el hueco.','¡Puente conectado!','¡Cruzaste el río!','¡Todos los ríos!','Fotos {n} · Deshechas {u}','Superados {n}/{m}  ·  ✦ {g}','¡Zanahoria de oro!','¡Puente completo!',
      'Toca la escena o el botón de disparo. Cada pez deja un peldaño de papel a la altura del lomo y sigue nadando.','El conejo solo pisa el papel. Deja huecos cortos y un desnivel máximo de una marca en la orilla. El verde indica pasos posibles.','También puedes hacer fotos en pausa. El modo lento va a ¼ de velocidad. Avanzar mueve un fotograma. Deshacer pausa la escena en la última foto.','Cruza sin pistas ni deshacer fotos para ganar una zanahoria de oro.','Espacio para la foto, P para pausa, S para cámara lenta, → para avanzar, Z para deshacer, H para una pista, R para reiniciar y L para niveles.','Mando A para foto o confirmar, B para deshacer o volver, X para cámara lenta, Y para avanzar, Start para pausa, LB para ayuda y RB para una pista. Usa la cruceta en los menús y pulsa la palanca derecha para reiniciar.'
    ],
    'pt-BR':[
      'Ponte de fotos','Reiniciar','Como jogar','Fases','Desnível ≤ 1','Peixes entre margens. Toque para fotografar.','Lento','Pausa','Voltar','Avançar','Desfazer','Foto','Dica','Fechar','Próxima fase','Do começo','Fotos {n}/{m}','Fase {n}',
      'Primeira foto','Dupla exposição','Vai e vem','Saltos desiguais','Três fotos','Correntezas',
      'Fotografe os peixes na altura da margem.','Ligue os degraus com duas fotos.','Fotografe o mesmo peixe em dois lugares.','Preencha os espaços com três fotos.','O papel fica. Mire no espaço vazio.','Alinhe os peixes com os traços dourados.','Desfaça a foto e mire em outro lugar.','Alto demais. Desfaça e tente de novo.','Baixo demais. Desfaça e tente de novo.','Longe demais. Desfaça e preencha o vão.','Ponte ligada!','Você atravessou!','Todos os rios vencidos!','Fotos {n} · Desfeitas {u}','Concluídas {n}/{m}  ·  ✦ {g}','Cenoura de ouro!','Ponte completa!',
      'Toque na cena ou no obturador. Cada peixe deixa um degrau de papel na altura do dorso e continua nadando.','O coelho só pisa no papel. Mantenha vãos curtos e desníveis de até uma marca da margem. O verde indica passos possíveis.','Dá para fotografar na pausa. O modo lento usa ¼ da velocidade. Avançar passa um quadro. Desfazer pausa a cena na última foto.','Atravesse sem dicas nem fotos desfeitas para ganhar uma cenoura de ouro.','Espaço para foto, P para pausa, S para câmera lenta, → para avançar, Z para desfazer, H para dica, R para reiniciar e L para fases.','Controle A para foto ou confirmar, B para desfazer ou voltar, X para câmera lenta, Y para avançar, Start para pausa, LB para ajuda e RB para dica. Use o direcional nos menus e pressione o analógico direito para reiniciar.'
    ],
    "vi": [
      "Ghép cầu tí tách", "Thử lại", "Cách chơi", "Chọn màn", "Tăng hay giảm ≤ 1", "Cá nhảy giữa hai bờ. Nhấn để bắn.", "Chậm", "Tạm dừng", "Chơi", "Bước", "Hoàn tác",
      "Đóng", "Gợi ý", "Đóng", "Màn tiếp", "Chơi lại", "Phim {n}/{m}", "Màn {n}", "Bắn lần đầu tiên", "Nhiệt độ", "Bên cạnh", "Cao và thấp", "Ba lần", "Đường sông",
      "Bắn cá gần bờ để xây cầu.", "Dùng hai bức ảnh để liên kết các dấu vân tay ở độ cao khác nhau.", "Lại bắt cùng một con cá ở một nơi khác.", "Lấp đầy khoảng trống trong 3 đợt.",
      "Dấu vân tay của anh ở lại. Đánh vào khoảng trống.", "Đặt cá với những đường chéo vàng.", "Thử hủy và bắn ở một chỗ khác.", "Quá cao. Hủy và thử lại.",
      "Quá thấp. Hủy và thử lại.", "Quá xa. Hủy và lấp chỗ trống.", "Cây cầu kết nối!", "Qua sông!", "Tất cả sông đều vượt qua!", "Bắn {n} phát · {u} chiếc",
      "Đã hoàn tất {n}/{m}  ·  ✦ {g}", "Cà rốt vàng!", "Cầu hoàn tất!", "Nhấn vào cảnh hoặc chụp. Mỗi con cá để lại một dấu chân trên giấy sau lưng, rồi bơi tiếp.",
      "Bunny chỉ đi theo dấu vân tay. Giữ khoảng cách ngắn và thay đổi độ cao trong một dấu hiệu trên bờ. Các liên kết xanh biểu thị các bước có thể.",
      "Anh có thể bắn khi đang tạm dừng. Chậm chạp chạy với tốc độ ¼. Step tiến một frame. Hủy bỏ các đoạn ngừng ở cảnh cuối.", "Giành được một quả cà rốt vàng mà không cần gợi ý hay hủy bỏ.",
      "Space để bắn, P để tạm dừng, S để chậm lại, → để bước, Z để hủy, H cho gợi ý, R để thử lại, L cho các cấp độ.", "Gamepad A để bắn hoặc chọn, B để hủy hoặc trở lại, X để chậm lại, Y để bước, Start để tạm dừng, LB để giúp đỡ, RB để gợi ý. Dùng D-pad cho menu và nhấn đĩa phải để thử lại."
    ],
    "tr": [
      "Çıtçıt köprü", "Tekrar dene", "Nasıl oynanır", "Bölümler", "Yükselme veya düşme ≤ 1", "İki kıyı arasında atlayan balık. Ateş etmek için dokun.", "Yavaş",
      "Duraklat", "Oyna", "Adım", "Geri al", "Sıkıştır", "İpucu", "Kapat", "Sonraki bölüm", "Tekrar oyna", "Film {n}/{m}", "Bölüm {n}", "İlk atış", "Çift açıklık",
      "Yan yana", "Yüksek ve düşük", "Üçlü çekim", "Balık sürüleri", "Köprü inşa etmek için kıyı yüksekliğine yakın balığı yakala.", "Farklı yükseklikte olan parmak izini birleştirmek için iki atış kullan.",
      "Aynı balığı yeni bir yerde tekrar yakala.", "Boşlukları üç atışla doldur.", "Parmak izini bırakıyorum. Boşluk için hedef alın.", "Altın çizgilerle balıkları sırala.",
      "Geri al ve başka bir yerde çek.", "Çok yüksek. Geri al ve tekrar dene.", "Çok düşük. Geri al ve tekrar dene.", "Çok uzak. Geri al ve boşluğu doldur.",
      "Köprü bağlandı!", "Nehrin karşısında!", "Tüm nehirler geçildi!", "Atış {n} · NGC {u} için sonuçlar", "{n}/{m}'i temizledim  ·  ✦ {g}", "Altın havuç!",
      "Köprü tamamlandı!", "Sahneye veya kapıya dokun. Her balık arkasında bir kağıt adım bırakır ve sonra yüzmeye devam eder.", "Bunny sadece parmak iziyle yürür. Araları kısa tutun ve yükseklik değişiklikleri kıyıdaki bir işaret içinde olsun. Yeşil bağlantılar olası adımları gösterir.",
      "Durdurduğunuzda ateş edebilirsiniz. Yavaş hızda çalışır. Adım bir çerçeve ileri gider. Son atışta durdurma işlemini geri al.", "İpucu ve geri alma olmadan altın havuç kazan.",
      "Atış için uzay, durdurmak için P, yavaşlamak için S → Adım için, Z geri almak için, H ipucu için, R tekrar denemek için, L seviyeler için.", "Gamepad A ateş etmek veya seçmek, B geri almak veya geri dönmek, X yavaşlamak, Y adım, Başlat durdurmak, LB yardım için, RB bir ipucu için. Menüler için D-pad'i kullan ve tekrar denemek için sağ çubuğa basın."
    ],
    "id": [
      "Rakit Jembatan", "Coba lagi", "Cara bermain", "Level", "Naik atau turun ≤ 1", "Ikan melompat antara dua bank. Tekan untuk menembak.", "Lambat", "Jeda",
      "Main", "Langkah", "Urung", "Adsorpsi", "Tips", "Tutup", "Level berikut", "Main lagi", "Film {n}/{m}", "Level {n}", "Tembak pertama", "Eksposisi ganda", "Dari sisi ke sisi",
      "Tinggi dan rendah", "Tiga relay", "Ikan-ikan berpindah-pindah", "Snap ikan dekat bank tinggi untuk membangun jembatan.", "Gunakan dua tembakan untuk menghubungkan cetakan pada ketinggian yang berbeda.",
      "Snap ikan yang sama lagi di tempat baru.", "Isi celah-celah dalam tiga tembakan.", "Sidik jarimu tetap ada. Arahkan ke celah.", "Jajarkan ikan dengan garis emas.",
      "Cobalah membatalkan dan menembak di tempat lain.", "Terlalu tinggi. Batalkan dan coba lagi.", "Terlalu rendah. Batalkan dan coba lagi.", "Terlalu jauh. Undo dan mengisi celah.",
      "Jembatan terhubung!", "Sebelah sungai!", "Semua sungai diseberangi!", "Tembak {n} · {u} Undos", "Dibebaskan {n}/{m}  ·  ✦ {g}", "Lobak emas!", "Jembatan selesai!",
      "Tekan adegan atau penutup. Setiap ikan meninggalkan langkah kertas di belakangnya, lalu berenang.", "Bunny berjalan hanya dengan sidik jari. Jaga jarak pendek dan perubahan ketinggian dalam satu tanda di tepi. Link hijau menunjukkan langkah yang mungkin.",
      "Kau bisa menembak saat dihentikan. Perlahan berjalan pada kecepatan ¼. Langkah maju satu frame. Undo pause pada shot terakhir.", "Menang wortel emas tanpa petunjuk atau undos.",
      "Space untuk menembak, P untuk pause, S untuk memperlambat, → untuk langkah, Z untuk membatalkan, H untuk petunjuk, R untuk mencoba lagi, L untuk tingkat.",
      "Gamepad A untuk menembak atau memilih, B untuk membatalkan atau kembali, X untuk memperlambat, Y untuk langkah, Mulai untuk pause, LB untuk bantuan, RB untuk petunjuk. Gunakan D-pad untuk menu dan tekan stick kanan untuk mencoba lagi."
    ],
    "zh-TW": [
      "咔嚓搭橋", "重來", "玩法", "選關", "高差 ≤ 1 格", "躍出水面的魚和兩岸，點畫面拍照", "慢放", "暫停", "繼續", "逐幀", "撤回", "拍照", "提示", "關閉", "下一關", "從頭挑戰", "底片 {n}/{m}", "第 {n} 關", "初次合影", "兩次曝光", "來回穿梭",
      "高低雙躍", "三段接力", "交錯的魚群", "等魚背接近岸高，拍照幫小兔過河。", "分兩次拍，把不同高度的紙影連起來。", "同一條魚，換個位置再拍一次。", "分三次拍，補上橋裡的空隙。", "紙影留下了，接著拍缺口。", "等魚背碰到金色虛線再拍。", "試試撤回，再換個位置拍。", "下一步太高，撤回再拍。",
      "下一步太低，撤回再拍。", "中間隔太遠，撤回再拍。", "橋接上了！", "小兔過河啦！", "全部過河！", "用了 {n} 張底片 · 撤回 {u} 次", "已過河 {n}/{m}  ·  ✦ {g}", "金蘿蔔到手！", "紙影橋完成！", "點畫面或按快門。所有魚背都會留下一道紙影，真魚繼續遊。",
      "小兔只踩紙影。上下不能超過岸邊標尺的一格，橫向要夠近。綠色連線表示這一步能走。", "暫停也能拍。慢放為原速的 ¼，逐幀向前一步。撤回會回到上一張拍攝時刻並暫停。", "不用提示或撤回就能贏得金蘿蔔。", "空格拍照，P 暫停，S 慢放，→ 逐幀，Z 撤回，H 提示，R 重來，L 選關。",
      "手柄 A 拍照或確認，B 撤回或返回，X 慢放，Y 逐幀，Start 暫停，LB 玩法，RB 提示，方向鍵選選單，按右搖桿重來。"
    ],
    "ru": [
      "Собери мост", "Ещё раз", "Как играть", "Уровни", "Повышение или понижение ≤ 1", "Рыба прыгает между двумя берегами. Нажмите, чтобы стрелять.", "Медленно",
      "Пауза", "Играть", "Шаг", "Отмена", "Снап", "Совет", "Закрыть", "Дальше", "Ещё раз", "Фильм {n}/{m}", "Уровень {n}", "Первый выстрел", "Двойное воздействие",
      "Сбоку в сторону", "Высокая и низкая", "Тройной взгляд", "Перекрестные течения", "Прицепить рыбу вблизи высоты банков, чтобы построить мост.", "Используйте два снимка, чтобы связать печати на разных высотах.",
      "Снимите ту же рыбу снова в новом месте.", "Заполните пробелы в трех выстрелах.", "Твои отпечатки останутся. Цель для разрыва.", "Выравнивайте рыбу с золотыми тире.",
      "Попробуйте отменить и снимать в другом месте.", "Слишком высокая. Отменить и попытаться снова.", "Слишком низко. Отменить и попытаться снова.",
      "Слишком далеко. Отменить и заполнить пробел.", "Мост подключен!", "Через реку!", "Все реки пересечены!", "Выстрелы {n} · Незарегистрированные {u}",
      "Расчищено {n}/{m}  ·  ✦ {g}", "Золотая морковь!", "Мост готов!", "Нажмите на сцену или затвор. Каждая рыба оставляет бумажный шаг на спине, а затем плавает дальше.",
      "Кролик ходит только по отпечаткам. Зазоры должны быть небольшими, а изменения высоты должны быть в пределах одной отметки на берегу. Зеленые ссылки показывают возможные шаги.",
      "Вы можете стрелять, пока приостановлен. Медленные движения на ¼ скорости. Шаг продвигает на один кадр. Отмена паузы на последнем кадре.", "Выиграйте золотой морковь без подсказок или отмены.",
      "Пространство, чтобы стрелять, P, чтобы приостановить, S, чтобы замедлить, → шаг, Z, чтобы отменить, H для подсказки, R, чтобы повторить, L для уровней.",
      "Геймпад A стрелять или выбрать, B отменить или вернуться, X, чтобы замедлить, Y, чтобы шаг, Начало, чтобы приостановить, LB для помощи, RB для подсказки. Используйте D-pad для меню и нажмите правый стержень, чтобы повторить."
    ],
    "it": [
      "Ponte a incastro", "Riprova", "Come si gioca", "Livelli", "Aumento o diminuzione ≤ 1", "Pesce che salta tra due banche. Toccare per sparare.", "Lento",
      "Pausa", "Gioca", "Passo", "Annulla", "Assorbimento", "Aiuto", "Chiudi", "Livello dopo", "Rigioca", "Foglio di supporto {n}/{m}", "Livello {n}", "Il primo colpo",
      "Doppia esposizione", "Da lato a lato", "Alto e basso", "Tripla presa", "Correnti incrociate", "Snap il pesce vicino al livello della banca per costruire un ponte.",
      "Utilizza due scatti per collegare stampe a altezze diverse.", "Scatta lo stesso pesce in un nuovo punto.", "Riempire le lacune in tre colpi.", "Le tue impronte rimangono. Mirare per il divario.",
      "Allineare il pesce con i trattini d'oro.", "Prova a annullare e scattare in un altro punto.", "Troppo in alto. Annulla e riprova.", "Troppo basso. Annulla e riprova.",
      "Troppo lontano. Annulla e riempi il vuoto.", "Bridge collegato!", "Dall'altra parte del fiume!", "Tutti i fiumi attraversati!", "Colpi {n} · Undos {u}",
      "Cancellato {n}/{m}  ·  ✦ {g}", "Carota d'oro!", "Ponte completo!", "Toccare la scena o l'otturatore. Ogni pesce lascia un passo di carta sulla sua schiena, poi nuota.",
      "Coniglio cammina su stampe solo. Mantenere gli spazi brevi e i cambiamenti di altezza entro un segno sulla banca. I collegamenti verdi mostrano i possibili passaggi.",
      "Puoi sparare mentre sei in pausa. Lento corre a ¼ di velocità. Step avanza di un fotogramma. Annulla le pause all'ultimo scatto.", "Vinci una carota d'oro senza suggerimenti o disfare.",
      "Spazio per sparare, P per mettere in pausa, S per rallentare, → Premere per passare, Z per annullare, H per un suggerimento, R per riprovare, L per i livelli.",
      "Gamepad A per sparare o selezionare, B per annullare o tornare, X per rallentare, Y per passo, Start per mettere in pausa, LB per aiuto, RB per un suggerimento. Usa il D-pad per i menu e premi la levetta destra per riprovare."
    ]
  };
  const extra='stars classic toggle aim more link miss detour starClear starWin swap ready high low far pickInfo starRule'.split(' ');
  const starLines={
    'zh-CN':[
      '摘星','普通','切换普通与摘星模式 · C / RT','鱼背圆点进入星框时拍照，再连通两岸。','还有星框没拍到，试试慢放。','星台拍齐了，让小兔踩着星台过河。','没拍进星框。撤回，对准鱼背圆点。','走不到星台，撤回补桥。','摘到 {n} 颗星，小兔过河啦！','摘星成功！','换星位','可以过河',
      '上坡太高（{x} 格），撤回再拍。','下坡太低（{x} 格），撤回再拍。','间距是步幅的 {x} 倍，撤回补桥。',
      '每关有四种星位。再点当前关可换题。小圆点记录每种星位的成绩。',
      '摘星时，把鱼背圆点拍进每个星框。星星落在纸影上，小兔必须踩到它们才能过河。按 C 或手柄 RT 切换模式，各自保留进度。'
    ],
    en:[
      'Star hunt','Classic','Switch modes · C / RT','Snap a back dot inside each star box. Build a path through them.','A star box is empty. Try slow motion.','Now link the stars to both banks.','Missed a box. Undo and aim the dot.','Star off the path. Undo and reconnect it.','Bunny landed on all the stars ({n})!','Stars collected!','New targets','Ready to cross',
      'Up {x} steps. Undo and try lower.','Down {x} steps. Undo and try higher.','Gap is {x} times the limit. Undo and fill it.',
      'Four layouts per level. Tap the current level again to change targets. The dots track each layout.',
      'In Star hunt, photograph a fish’s back dot inside each star box. Bunny must step on every starred print. C or RT switches modes. Each keeps its own progress.'
    ],
    ja:[
      '星集め','通常','モード切替 · C / RT','魚の背の点が星の枠に入ったら撮影しよう。','まだ空の星枠があるよ。スローでねらおう。','星の足場と両岸をつなごう。','枠の外だよ。戻して背の点を合わせよう。','星まで届かないよ。戻してつなごう。','星を全部踏んだよ（{n}個）！','星集め成功！','星の配置を変える','渡れるよ',
      '上りが{x}目盛。戻してもっと低く。','下りが{x}目盛。戻してもっと高く。','間隔が限界の{x}倍。戻して埋めよう。',
      '各面に4種類の配置があります。今の面をもう一度選ぶと配置が変わります。丸は各配置の成績です。',
      '星集めでは魚の背の点が星の枠に入ったら撮影します。星の付いた足場をすべて踏みましょう。CかRTでモードを切り替え、進み具合は別々に保存されます。'
    ],
    ko:[
      '별 모으기','기본','모드 전환 · C / RT','물고기 등의 점이 별 칸에 들어오면 찍으세요.','빈 별 칸이 있어요. 느리게 찍어 보세요.','이제 별 발판을 양쪽 강둑에 이으세요.','칸을 빗나갔어요. 취소하고 점을 맞추세요.','별에 닿지 않아요. 취소하고 이으세요.','별 {n}개를 모두 밟았어요!','별 모으기 성공!','별 옮기기','건널 수 있어요',
      '{x}칸 올라가요. 취소하고 낮춰 보세요.','{x}칸 내려가요. 취소하고 높여 보세요.','간격이 한계의 {x}배예요. 취소하고 메우세요.',
      '단계마다 배치가 네 가지예요. 현재 단계를 다시 누르면 바뀌어요. 점은 배치별 기록이에요.',
      '별 모으기에서는 등 위의 점이 별 칸에 들어올 때 찍고 별이 있는 발판을 모두 밟으세요. C나 RT로 모드를 바꿔도 각각 진행 상황이 저장돼요.'
    ],
    fr:[
      'Étoiles','Classique','Changer de mode · C / RT','Visez chaque cadre étoilé avec le point du dos.','Cadre vide. Essayez le ralenti.','Reliez les étoiles aux deux rives.','Cadre manqué. Annulez et visez avec le point.','Étoile hors parcours. Annulez et reliez-la.','Toutes les étoiles ({n}) ont été touchées !','Étoiles gagnées !','Autres cibles','Passage libre',
      'Montée de {x} crans. Annulez et visez plus bas.','Descente de {x} crans. Annulez et visez plus haut.','Écart de {x} fois la limite. Annulez et comblez-le.',
      'Quatre parcours par niveau. Retouchez le niveau en cours pour changer de cibles. Les points indiquent vos résultats.',
      'En mode Étoiles, photographiez le point du dos dans chaque cadre. Le lapin doit marcher sur toutes les marches étoilées. C ou RT change de mode. Les progrès sont sauvegardés séparément.'
    ],
    de:[
      'Sternjagd','Klassik','Modus wechseln · C / RT','Triff jeden Sternrahmen mit dem Rückenpunkt.','Ein Rahmen ist leer. Nutze die Zeitlupe.','Verbinde die Sterne mit beiden Ufern.','Rahmen verfehlt. Zurück und neu zielen.','Stern abseits. Zurück und neu verbinden.','Alle Sterne betreten ({n})!','Sterne gesammelt!','Neue Ziele','Weg frei',
      '{x} Stufen hoch. Zurück und tiefer zielen.','{x} Stufen runter. Zurück und höher zielen.','Lücke beim {x}-fachen Limit. Zurück und füllen.',
      'Vier Varianten pro Level. Wähle das aktuelle Level erneut für neue Ziele. Punkte zeigen die Ergebnisse.',
      'Bei der Sternjagd muss der Punkt auf dem Fischrücken beim Foto im Rahmen sein. Der Hase muss alle Sternstufen betreten. C oder RT wechselt den Modus. Fortschritte werden getrennt gespeichert.'
    ],
    es:[
      'Estrellas','Clásico','Cambiar de modo · C / RT','Fotografía el punto del lomo dentro de cada marco.','Falta un marco. Prueba a cámara lenta.','Conecta las estrellas con las dos orillas.','Fuera del marco. Deshaz y apunta con el punto.','Estrella aislada. Deshaz y conéctala.','¡Pisaste todas las estrellas ({n})!','¡Estrellas ganadas!','Otros marcos','Puedes cruzar',
      'Subida de {x} marcas. Deshaz y apunta más bajo.','Bajada de {x} marcas. Deshaz y apunta más alto.','Distancia de {x} veces el límite. Deshaz y acércate.',
      'Cuatro variantes por nivel. Vuelve a tocar el nivel actual para cambiar los marcos. Los puntos indican el progreso.',
      'En Estrellas, fotografía el punto del lomo dentro de cada marco. El conejo debe pisar todos los peldaños con estrella. Cambia de modo con C o RT. El progreso se guarda por separado.'
    ],
    'pt-BR':[
      'Estrelas','Clássico','Trocar de modo · C / RT','Fotografe o ponto do dorso dentro de cada moldura.','Falta uma moldura. Tente o modo lento.','Ligue as estrelas às duas margens.','Fora da moldura. Desfaça e alinhe o ponto.','Estrela isolada. Desfaça e ligue o caminho.','Pisou em todas as estrelas ({n})!','Estrelas coletadas!','Novos alvos','Pode atravessar',
      'Subida de {x} marcas. Desfaça e mire mais baixo.','Descida de {x} marcas. Desfaça e mire mais alto.','Distância de {x} vezes o limite. Desfaça e aproxime.',
      'Quatro variantes por fase. Toque de novo na fase atual para trocar os alvos. Os pontos mostram seu progresso.',
      'Em Estrelas, fotografe o ponto do dorso dentro de cada moldura. O coelho precisa pisar em todos os degraus com estrela. C ou RT troca de modo. Cada modo salva seu progresso.'
    ],
    "vi": [
      "Đi săn sao", "Cổ điển", "Chuyển chế độ · C / RT", "Đặt một chấm ở bên trong mỗi hộp sao. Đưa chúng qua một con đường.", "Một hộp sao trống. Thử quay chậm đi.",
      "Bây giờ liên kết các ngôi sao với hai bờ.", "Lỡ một cái hộp. Hủy và nhắm chấm.", "Đi ra khỏi đường đi. Hủy và kết nối lại.", "Bunny đã hạ cánh trên tất cả các ngôi sao ({n})!",
      "Ngôi sao đã được thu thập!", "Mục tiêu mới", "Sẵn sàng vượt qua", "Trên {x} bậc thang. Hủy và thử xuống thấp hơn.", "Xuống {x} bậc thang. Hủy và thử cao hơn.",
      "Khoảng cách là {x} lần giới hạn. Hủy và lấp đầy nó.", "Bốn bản vẽ mỗi cấp. Nhấn vào cấp độ hiện tại một lần nữa để thay đổi mục tiêu. Các chấm theo dõi mỗi bản vẽ.",
      "Trong Star hunt, chụp ảnh một chấm lưng cá bên trong mỗi hộp sao. Bunny phải bước lên từng dấu chân có sao. C hay RT chuyển chế độ. Mỗi người giữ tiến trình riêng của mình."
    ],
    "tr": [
      "Yıldız avcılığı", "Klasik", "Modları değiştir · C / RT", "Her yıldız kutusunun içine bir nokta yerleştir. Onların arasından bir yol yap.", "Yıldız kutusu boş. Yavaş çekim dene.",
      "Şimdi yıldızları iki kıyıya bağla.", "Bir kutu kaçırdım. Geri al ve noktayı hedef al.", "Yoldan çekil. Geri al ve tekrar bağla.", "Bunny tüm yıldızlara inmiş ({n})!",
      "Yıldızlar toplandı!", "Yeni hedefler", "Geçmeye hazırım", "{x} merdiven. Geri al ve aşağıya in.", "{x} merdiven. Geri al ve daha yüksekte dene.",
      "Gap sınırın {x} katı. Geri al ve doldur.", "Her seviye için dört düzenleme. Hedefleri değiştirmek için mevcut seviyeye tekrar dokun. Noktalar her düzeni takip ediyor.",
      "Star Hunt'ta, her yıldız kutusu içinde bir balığın arka noktasını fotoğraflayın. Bunny her yıldızlı iz üzerinde ayak bastı. C veya RT modu değiştirir. Her biri kendi ilerlemesini koruyor."
    ],
    "id": [
      "Berburu bintang", "Klasik", "Mod switch · C / RT", "Snap titik balik di dalam setiap kotak bintang. Bangun jalan melalui mereka.", "Kotak bintang kosong. Coba slow motion.",
      "Sekarang hubungkan bintang-bintang ke kedua tepi.", "Terlepas kotak. Undo dan aim titik.", "Star keluar dari jalan. Batalkan dan sambungkan kembali.",
      "Bunny mendarat di semua bintang ({n})!", "Bintang dikumpulkan!", "Target baru", "Siap untuk menyeberangi", "{x} tangga. Undo dan coba lebih rendah.",
      "Turun {x} tangga. Undo dan coba lebih tinggi.", "Gap adalah {x} kali batas. Undo dan mengisi itu.", "Empat tata letak per tingkat. Tekan tingkat saat ini lagi untuk mengubah target. Titik-titik melacak setiap tata letak.",
      "Dalam Star Hunt, foto titik punggung ikan di dalam setiap kotak bintang. Bunny harus melangkah pada setiap cetakan bintang. C atau RT mengganti mode. Masing-masing menjaga kemajuannya sendiri."
    ],
    "zh-TW": [
      "摘星", "普通", "切換普通與摘星模式 · C / RT", "魚背圓點進入星框時拍照，再連通兩岸。", "還有星框沒拍到，試試慢放。", "星臺拍齊了，讓小兔踩著星臺過河。", "沒拍進星框。撤回，對準魚背圓點。", "走不到星臺，撤回補橋。", "摘到 {n} 顆星，小兔過河啦！", "摘星成功！",
      "換星位", "可以過河", "上坡太高（{x} 格），撤回再拍。", "下坡太低（{x} 格），撤回再拍。", "間距是步幅的 {x} 倍，撤回補橋。", "每關有四種星位。再點當前關可換題。小圓點記錄每種星位的成績。", "摘星時，把魚背圓點拍進每個星框。星星落在紙影上，小兔必須踩到它們才能過河。按 C 或手柄 RT 切換模式，各自保留進度。"
    ],
    "ru": [
      "Охота на звезды", "Классика", "Переключатель режимов · C / RT", "Присоедините обратную точку внутри каждой звезды. Постройте путь через них.", "Звездная коробка пуста. Попробуйте замедленный режим.",
      "Теперь связать звезды к обоим берегам.", "Пропустил коробку. Отменить и нацелиться на точку.", "Звезда с дороги. Отменить и повторно подключить его.",
      "Кролик приземлился на все звезды ({n})!", "Звезды собраны!", "Новые целевые показатели", "Готов к пересечению", "Вверх {x} ступеньки. Отменить и попробовать ниже.",
      "Спускается {x} ступеньки. Отменить и попробовать выше.", "Разрыв в {x} раза превышает предел. Отменить и заполнить его.", "Четыре макета на уровень. Нажмите текущий уровень снова, чтобы изменить цели. Точки отслеживают каждый макет.",
      "В Star Hunt фотографируйте точку спины рыбы внутри каждого звездного ящика. Кролик должен ступить на каждом звездообразном печати. C или RT переключает режимы. Каждый сохраняет свой собственный прогресс."
    ],
    "it": [
      "Caccia alle stelle", "Classico", "Commutare le modalità · C / RT", "Snap un punto posteriore all'interno di ogni scatola stella. Costruisci un percorso attraverso di loro.",
      "Una scatola stella è vuota. Prova il rallentatore.", "Ora collega le stelle a entrambe le banche.", "Ho perso una scatola. Annulla e mirare il punto.",
      "Star fuori dal sentiero. Annullare e riconnetterlo.", "Bunny è atterrato su tutte le stelle ({n})!", "Stelle raccolte!", "Nuovi obiettivi", "Pronto a attraversare",
      "Su {x} gradini. Annulla e prova più in basso.", "Discendere {x} gradini. Annulla e prova più in alto.", "Gap è {x} volte il limite. Annulla e riempilo.",
      "Quattro layout per livello. Toccare nuovamente il livello corrente per cambiare gli obiettivi. I punti tracciano ogni layout.", "In Star hunt, fotografa un punto sul dorso di un pesce all'interno di ogni scatola stella. Bunny deve calpestare ogni stampa stellata. C o RT cambiano le modalità. Ognuno mantiene il proprio progresso."
    ]
  };
  const aligned={
    'zh-CN':'星框对准了，可以拍照！',
    en:'Star lined up. Take a shot!',
    ja:'星の枠に入ったよ。撮影しよう！',
    ko:'별 칸에 들어왔어요. 지금 찍으세요!',
    fr:'Étoile en vue. Prenez la photo !',
    de:'Stern im Rahmen. Jetzt fotografieren!',
    es:'¡Estrella alineada! Haz la foto.',
    'pt-BR':'Estrela alinhada. Tire a foto!',
    "vi": "Sao sắp xếp. Bắn đi!",
    "tr": "Yıldızlar sıraya girdi. Atış yap!",
    "id": "Bintang berbaris. Tembak!",
    "zh-TW": "星框對準了，可以拍照！",
    "ru": "Звезда выстроилась. Выстрели!",
    "it": "Stella allineata. Prendi un colpo!"
  };
  const starMedal={
    'zh-CN':'不用提示或撤回就能赢得金星。',
    en:'Win a gold star without hints or undos.',
    ja:'ヒントと「戻す」を使わずに渡ると金の星を獲得。',
    ko:'힌트나 취소 없이 건너면 황금별을 받아요.',
    fr:'Traversez sans indice ni annulation pour gagner une étoile en or.',
    de:'Für einen Goldstern brauchst du den Weg ohne Tipp und ohne Zurück.',
    es:'Cruza sin pistas ni deshacer fotos para ganar una estrella de oro.',
    'pt-BR':'Atravesse sem dicas nem fotos desfeitas para ganhar uma estrela de ouro.',
    "vi": "Giành ngôi sao vàng mà không cần gợi ý hay hủy bỏ.",
    "tr": "İpuçları ve geri almasız altın yıldız kazan.",
    "id": "Menang bintang emas tanpa petunjuk atau undos.",
    "zh-TW": "不用提示或撤回就能贏得金星。",
    "ru": "Выиграйте золотую звезду без подсказок или отмены.",
    "it": "Vinci una stella d'oro senza suggerimenti o disfare."
  };
  BooplandI18n.register('shutter-bridge',Object.fromEntries(Object.entries(lines).map(([lang,values])=>
    [lang,Object.fromEntries([...keys.map((key,i)=>[key,values[i]]),...extra.map((key,i)=>[key,starLines[lang][i]]),['starMedal',starMedal[lang]],['aligned',aligned[lang]]])])));
})();
