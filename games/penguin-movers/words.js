(() => {
  const keys='title|help|pause|levels|undo|hint|retry|resume|close|next|win|end|lose|sofa|piano|fish|board|bumps|move|rotate|turn|ice|lift|align|oops|scores|tip|hinting|done|rise|choose|total|locked|start|brake'.split('|');
  const text={
    'zh-CN':'企鹅搬家公司|搬运手册|休息一下|选关|撤销|提示|重试|继续|关闭|下一单|稳稳送达！|24 单全部送达！|撞了 5 次，歇歇脚吧|沙发|钢琴|鱼缸|长板|磕碰|拖动家具，对准绿毯再松手。|拖企鹅转向，拖家具或空地移动。|在转梯中心松手，转 90° 开门。|冰面会打滑，停一下再松手。|对齐蓝色电梯，在中心松手上楼。|快到了！转一下，对齐虚线。|哎哟！退一点再转，留意两头。|零碰撞拿三星。撞 1–2 次得两星，3–4 次得一星，5 次停工。撤销可挽回星星。|虚线是参考路线，短棍是家具朝向。提示不扣星。|跟着虚线，按短棍方向转动。|门开了，去下一站！|上楼啦！|第 {n} 单|共 {n} / 72 星|先完成上一单|先去转梯或电梯。|拖住刹车',
    en:'Penguin Movers|Moving guide|Paused|Jobs|Undo|Hint|Retry|Resume|Close|Next job|Safe delivery!|All 24 jobs done!|Five bumps! Take a break.|Sofa|Piano|Fish tank|Plank|Bumps|Drag the load to the green rug and release.|Drag a penguin to turn. Drag elsewhere to move.|Release on the spiral to turn 90° and open the gate.|Ice is slippery. Hold still before letting go.|Line up with the blue lift and release in the middle.|Almost! Turn to match the outline.|Ouch! Back up and mind both ends.|No bumps earns three stars. Get two for 1–2 bumps, one for 3–4. Five ends the run. Undo restores stars.|Dashes mark a route. Short bars show how to turn. Hints are free.|Follow the dashes and match the bars.|Gate open! Keep going.|Up a floor!|Job {n}|{n} / 72 stars|Finish the previous job first|Use the stairs or lift first.|Hold to brake',
    ja:'ペンギン引越し便|運び方|休憩中|お仕事|戻す|ヒント|やり直す|続ける|閉じる|次へ|お届け完了！|全24件お届け完了！|5回ぶつかったよ。ひと休み！|ソファ|ピアノ|水槽|長い板|衝突|家具を緑のラグに合わせて指を離そう。|ペンギンをドラッグで回転、他の場所で移動。|らせん階段の中央で離すと90°回って扉が開くよ。|氷は滑るよ。止まってから指を離そう。|青いリフトに向きを合わせて中央で離そう。|あと少し！点線に向きを合わせよう。|いてて！少し下がって両端に注意。|衝突ゼロで星3つ、1～2回で星2つ、3～4回で星1つ。5回で終了。戻すと星も戻るよ。|点線は道順、短い線は家具の向き。ヒントで星は減らないよ。|点線に沿って、短い線の向きに回そう。|扉が開いたよ！|上の階に到着！|お仕事 {n}|星 {n} / 72|前のお仕事を終えよう|先に階段かリフトへ。|長押しで停止',
    ko:'펭귄 이삿짐센터|운반 안내|쉬는 중|목록|무르기|힌트|다시|계속|닫기|다음 집|배달 성공!|24건 모두 완료!|다섯 번 부딪혔어요. 잠시 쉬어요!|소파|피아노|어항|긴 판자|충돌|가구를 끌어 초록 러그에 맞추고 놓으세요.|펭귄을 끌어 회전하고 다른 곳을 끌어 이동해요.|나선 계단 중앙에서 놓으면 90° 돌며 문이 열려요.|얼음은 미끄러워요. 멈춘 뒤 놓으세요.|파란 승강기에 방향을 맞추고 중앙에서 놓아요.|거의 다 왔어요! 점선에 맞게 돌리세요.|아야! 살짝 물러나 양쪽 끝을 살펴요.|충돌이 없으면 별 3개, 1~2회는 2개, 3~4회는 1개, 5회면 종료돼요. 무르면 별도 돌아와요.|점선은 추천 경로, 짧은 선은 방향이에요. 힌트는 무료예요.|점선을 따라 짧은 선에 방향을 맞춰요.|문이 열렸어요!|위층 도착!|배달 {n}|별 {n} / 72|이전 배달부터 마치세요|먼저 계단이나 승강기로 가세요.|길게 눌러 멈춤',
    fr:'Les manchots déménagent|Mode d’emploi|Pause|Missions|Annuler|Indice|Rejouer|Reprendre|Fermer|Suite|Bien livré !|24 missions réussies !|Cinq chocs ! Petite pause.|Canapé|Piano|Aquarium|Planche|Chocs|Fais glisser le meuble sur le tapis vert et lâche.|Tire un manchot pour pivoter, ailleurs pour avancer.|Lâche au centre de la spirale pour tourner de 90° et ouvrir la porte.|Sur la glace, marque un arrêt avant de lâcher.|Aligne le meuble sur le monte-charge bleu et lâche au centre.|Presque ! Pivote pour suivre le contour.|Aïe ! Recule et surveille les deux bouts.|Trois étoiles sans choc, deux pour 1 à 2 chocs, une pour 3 à 4. Échec au 5e. Annuler rend les étoiles.|Les pointillés indiquent un trajet et les traits courts le sens du meuble. Les indices sont gratuits.|Suis les pointillés et aligne le meuble sur les traits.|Porte ouverte !|Étage supérieur !|Mission {n}|{n} / 72 étoiles|Termine la mission précédente|Prends d’abord l’escalier ou le monte-charge.|Maintiens pour freiner',
    de:'Pinguin-Umzug|Anleitung|Pause|Aufträge|Zurück|Tipp|Neustart|Weiter|Schließen|Weiter|Gut geliefert!|Alle 24 Aufträge erledigt!|Fünf Stöße! Zeit für eine Pause.|Sofa|Klavier|Aquarium|Brett|Stöße|Zieh die Last auf den grünen Teppich und lass los.|Am Pinguin drehen, überall sonst verschieben.|Auf der Spirale loslassen. Eine 90°-Drehung öffnet das Tor.|Auf Eis vor dem Loslassen kurz stillhalten.|Am blauen Lift ausrichten und in der Mitte loslassen.|Fast da! Dreh die Last passend zur Kontur.|Aua! Geh zurück und achte auf beide Enden.|Ohne Stoß gibt es drei Sterne, bei 1–2 zwei, bei 3–4 einen. Bei fünf ist Schluss. Zurück gibt Sterne wieder.|Striche zeigen den Weg, Balken die Ausrichtung. Tipps kosten keine Sterne.|Folge der Linie und richte dich an den Balken aus.|Tor offen!|Etage erreicht!|Auftrag {n}|{n} / 72 Sterne|Vorigen Auftrag abschließen|Erst die Treppe oder den Lift nehmen.|Halten zum Bremsen',
    es:'Mudanzas Pingüino|Cómo jugar|Pausa|Pedidos|Deshacer|Pista|Repetir|Seguir|Cerrar|Siguiente|¡Entrega hecha!|¡24 pedidos entregados!|¡Cinco golpes! Toca descansar.|Sofá|Piano|Pecera|Tablón|Golpes|Arrastra el mueble hasta la alfombra verde y suelta.|Arrastra un pingüino para girar y el resto para mover.|Suelta en la espiral para girar 90° y abrir la puerta.|En el hielo, para un momento antes de soltar.|Alinea el mueble con el ascensor azul y suelta en el centro.|¡Casi! Gira para encajar en el contorno.|¡Ay! Retrocede y vigila ambos extremos.|Sin golpes ganas tres estrellas, con 1–2 dos y con 3–4 una. Al quinto pierdes. Deshacer recupera estrellas.|La línea de puntos es una ruta y las barras marcan la orientación. Las pistas son gratis.|Sigue los puntos y alinea el mueble con las barras.|¡Puerta abierta!|¡Arriba!|Pedido {n}|{n} / 72 estrellas|Termina el pedido anterior|Usa antes las escaleras o el ascensor.|Mantén para frenar',
    'pt-BR':'Mudanças Pinguim|Como jogar|Pausa|Pedidos|Desfazer|Dica|Repetir|Continuar|Fechar|Próximo|Entrega feita!|24 pedidos entregues!|Cinco batidas! Hora de descansar.|Sofá|Piano|Aquário|Tábua|Batidas|Arraste o móvel até o tapete verde e solte.|Arraste um pinguim para girar e o resto para mover.|Solte na espiral para girar 90° e abrir o portão.|No gelo, pare um pouco antes de soltar.|Alinhe com o elevador azul e solte no centro.|Quase! Gire para encaixar no contorno.|Ai! Recue e observe as duas pontas.|Sem batidas são três estrelas, com 1–2 são duas e com 3–4 é uma. Na quinta você perde. Desfazer recupera estrelas.|O pontilhado sugere um caminho. As barras mostram a posição. Dicas não custam estrelas.|Siga os pontos e se alinhe com as barras.|Portão aberto!|Chegamos ao andar!|Pedido {n}|{n} / 72 estrelas|Conclua o pedido anterior|Use a escada ou o elevador primeiro.|Segure para frear',
    "vi": "Chim cánh cụt chuyển nhà|Hướng dẫn chuyển nhà|Tạm dừng|Chọn đơn|Hoàn tác|Gợi ý|Thử lại|Tiếp tục|Đóng|Đơn tiếp theo|Chuyển phát an toàn!|Tất cả 24 công việc đã hoàn thành!|Va chạm 5 lần, nghỉ chút nhé!|Ghế sofa|Đàn piano|Hồ cá|Ván dài|Va chạm|Kéo đồ tới thảm xanh, căn thẳng rồi thả.|Kéo chim cánh cụt để xoay, kéo đồ hoặc chỗ trống để di chuyển.|Thả ở giữa bệ xoay để quay 90° và mở cửa.|Đường băng trơn, dừng hẳn rồi thả.|Căn vào thang máy xanh, thả ở giữa để lên tầng.|Gần đến rồi! Xoay khớp nét đứt.|Lùi chút rồi xoay, để ý hai đầu!|Không va chạm được ba sao. Va 1–2 lần được hai, 3–4 lần được một, 5 lần phải dừng. Hoàn tác để lấy lại sao.|Nét đứt chỉ đường, vạch ngắn chỉ hướng đồ. Gợi ý không trừ sao.|Theo nét đứt và xoay theo vạch ngắn.|Cửa mở rồi, đi tiếp thôi!|Trên một tầng!|Đơn {n}|{n}/72 ngôi sao|Kết thúc công việc trước tiên|Đi thang máy trước đi.|Giữ để phanh",
    "tr": "Nakliyeci penguenler|Taşıma rehberi|Duraklatıldı|İşler|Geri al|İpucu|Tekrar dene|Devam et|Kapat|Bir sonraki iş|Güvenli teslimat!|24 iş tamamlandı!|5 çarpışma! Mola ver.|Kanape|Piyano|Akvaryum|Uzun tahta|Çarpışma|Eşyayı yeşil halıya hizalayıp bırak.|Pengueni sürükleyerek çevir, eşyayı veya boşluğu sürükleyerek taşı.|Döner tablanın ortasında bırak. 90° dönünce kapı açılır.|Buz kaygan, bırakmadan önce dur.|Mavi asansöre hizalan, yukarı çıkmak için ortada bırak.|Az kaldı! Kesik çizgiyle hizala.|Biraz geri çekilip döndür. İki uca dikkat!|Çarpışmasız üç yıldız alırsın. 1–2 çarpışmada iki, 3–4’te bir yıldız kalır. Beşincide durursun. Geri alarak yıldızları kurtarabilirsin.|Kesik çizgi rotayı, kısa çizgiler eşyanın yönünü gösterir. İpucu yıldız götürmez.|Kesik çizgiyi izle, kısa çizgilere göre döndür.|Kapı açıldı. Devam et!|Bir kat yukarı!|İş {n}|{n}/72 yıldız|Önce önceki işi bitir|Önce merdivenleri kullanın ya da asansörü.|Fren için basılı tut",
    "id": "Pinguin Pindahan|Panduan pindahan|Dijeda|Tugas|Urung|Tips|Coba lagi|Lanjutkan|Tutup|Tugas berikutnya|Pengiriman aman!|Semua 24 pekerjaan selesai!|5 benturan! Istirahat dulu.|Sofa|Piano|Akuarium|Papan panjang|Benturan|Seret perabot, sejajarkan dengan karpet hijau lalu lepas.|Seret penguin untuk memutar, perabot atau ruang kosong untuk bergerak.|Lepas di tengah landasan putar untuk berputar 90° dan membuka pintu.|Es licin. Berhenti sejenak sebelum melepas.|Sejajarkan dengan lift biru, lepas di tengah untuk naik.|Hampir! Putar sesuai garis putus-putus.|Mundur sedikit sebelum memutar. Awas kedua ujungnya!|Tanpa benturan dapat tiga bintang. 1–2 benturan memberi dua, 3–4 memberi satu, 5 menghentikan pekerjaan. Urungkan untuk memulihkan bintang.|Garis putus-putus menunjukkan jalur, garis pendek arah perabot. Petunjuk tidak mengurangi bintang.|Ikuti garis putus-putus dan putar sesuai garis pendek.|Gerbang terbuka! Teruskan.|Tingkat lebih tinggi!|Pesanan {n}|{n}/72 bintang|Selesaikan pekerjaan sebelumnya terlebih dahulu|Gunakan tangga atau lift pertama.|Tahan untuk rem",
    "zh-TW": "企鵝搬家公司|搬運手冊|休息一下|選關|復原|提示|重試|繼續|關閉|下一單|穩穩送達！|24 單全部送達！|撞了 5 次，歇歇腳吧|沙發|鋼琴|魚缸|長板|磕碰|拖曳傢俱，對準綠毯再鬆手。|拖企鵝轉向，拖傢俱或空地移動。|在轉梯中心鬆手，轉 90° 開門。|冰面會打滑，停一下再鬆手。|對齊藍色電梯，在中心鬆手上樓。|快到了！轉一下，對齊虛線。|哎喲！退一點再轉，留意兩頭。|零碰撞拿三星。撞 1–2 次得兩星，3–4 次得一星，5 次停工。復原可挽回星星。|虛線是參考路線，短棍是傢俱朝向。提示不扣星。|跟著虛線，按短棍方向轉動。|門開了，去下一站！|上樓啦！|第 {n} 單|共 {n} / 72 星|先完成上一單|先去轉梯或電梯。|拖住剎車",
    "ru": "Пингвины-грузчики|Справочник грузчика|Пауза|Заказы|Отмена|Совет|Ещё раз|Продолжить|Закрыть|Следующий заказ|Безопасная доставка!|Все 24 заказа выполнены!|5 столкновений. Пора отдохнуть!|Диван|Фортепиано|Аквариум|Длинная доска|Удары|Перетащи мебель, выровняй по зелёному ковру и отпусти.|Тяни пингвина для поворота, мебель или пустое место для движения.|Отпусти в центре поворотной площадки. Поворот на 90° откроет дверь.|Лёд скользкий. Остановись, потом отпускай.|Выровняй по синему лифту и отпусти в центре, чтобы подняться.|Почти! Поверни по контуру.|Отступи и поверни. Следи за обоими концами!|Без ударов — три звезды, за 1–2 удара — две, за 3–4 — одна. Пятый удар останавливает работу. Отмена вернёт звёзды.|Пунктир показывает путь, чёрточки — поворот мебели. Подсказки не отнимают звёзды.|Иди по пунктиру и поворачивай по коротким меткам.|Дверь открыта, идём дальше!|Наверх!|Заказ {n}|{n} / 72 звезды|Завершить предыдущее задание|Используйте лестницу или лифт.|Зажми для торможения",
    "it": "Pinguini traslocatori|Guida al trasloco|In pausa|Incarichi|Annulla|Aiuto|Riprova|Riprendi|Chiudi|Prossimo incarico|Consegna sicura!|Tutti i 24 lavori fatti!|Cinque urti! Fate una pausa.|Divano|Pianoforte|Acquario|Asse lunga|Urti|Trascina il mobile sul tappeto verde, allinea e rilascia.|Trascina il pinguino per ruotare, il mobile o uno spazio vuoto per spostarti.|Rilascia al centro della pedana girevole per ruotare di 90° e aprire la porta.|Sul ghiaccio si scivola. Fermati prima di rilasciare.|Allinea col montacarichi blu e rilascia al centro per salire.|Ci sei quasi! Ruota lungo il tratteggio.|Arretra prima di girare. Attenzione alle due estremità!|Tre stelle senza urti, due con 1–2, una con 3–4. Al quinto ti fermi. Annullando puoi recuperare le stelle.|Il tratteggio indica il percorso, i trattini l’orientamento del mobile. Gli aiuti non costano stelle.|Segui il tratteggio e ruota come indicano i segmenti.|Cancello aperto! Continua a camminare.|Su un piano!|Consegna {n}|{n} / 72 stelle|Termina prima il lavoro precedente|Usare le scale o l'ascensore prima.|Tenere premuto per frenare"
  };
  const instructions={
  "zh-CN": {
    "anchor": "点一只企鹅固定，拖另一只绕转。再点解除。"
  },
  "en": {
    "anchor": "Tap one penguin to pin it. Drag its partner to pivot. Tap again to free."
  },
  "ja": {
    "anchor": "片方をタップで固定、もう片方をドラッグで回転。再タップで解除。"
  },
  "ko": {
    "anchor": "한 마리를 눌러 고정하고 다른 쪽을 끌어 돌려요. 다시 누르면 해제."
  },
  "fr": {
    "anchor": "Touchez un pingouin pour le fixer. Faites pivoter l’autre. Retouchez pour libérer."
  },
  "de": {
    "anchor": "Pinguin antippen und um ihn drehen. Erneut tippen löst ihn."
  },
  "es": {
    "anchor": "Toca un pingüino para fijarlo. Arrastra al otro. Repite para soltar."
  },
  "pt-BR": {
    "anchor": "Toque em um pinguim para fixar. Arraste o outro para girar. Toque para soltar."
  },
  "vi": {
    "anchor": "Chạm một chú để giữ, kéo chú kia xoay. Chạm lại để thả."
  },
  "tr": {
    "anchor": "Bir penguene dokunup sabitle, diğerini sürükle. Tekrar dokunup bırak."
  },
  "id": {
    "anchor": "Ketuk satu penguin untuk menahan, seret satunya untuk memutar. Ketuk lagi untuk melepas."
  },
  "zh-TW": {
    "anchor": "點一隻企鵝固定，拖另一隻繞轉。再點解除。"
  },
  "ru": {
    "anchor": "Закрепите пингвина касанием. Тяните второго. Снова коснитесь, чтобы отпустить."
  },
  "it": {
    "anchor": "Tocca un pinguino per fissarlo. Trascina l’altro. Ritocca per liberare."
  }
};
  BooplandI18n.register('penguin-movers',Object.fromEntries(Object.entries(text).map(([lang,row])=>{
    const values=row.split('|');
    return [lang,{...Object.fromEntries(keys.map((k,i)=>[k,values[i]])),...instructions[lang]}];
  })));
})();
