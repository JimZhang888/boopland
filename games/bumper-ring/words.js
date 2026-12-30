'use strict';
(() => {
  const keys=[
    'title quick tour records help pause stop prev next you rival1 rival2 rival3',
    'map0 map1 map2 map3 map4',
    'tip0 tip1 tip2 tip3 tip4',
    'start goal drive release alive kos bumps side points',
    'hold go cool dash stun edge shrink knock flank',
    'controls help2 help3 help4',
    'final win place last fell pushed streak',
    'menu again ok resume wins total record cups best volatile medals'
  ].join(' ').split(' ');
  const strings={
    'zh-CN':[
      '纸上碰碰车|淘汰赛|巡回赛|战绩|怎么玩|已暂停|暂停|上一张桌面|下一站|你|小狗|小熊|兔子',
      '方格纸桌|弹簧钉|对冲跑道|薄冰桌|旋转双钉',
      '虚线外的纸面会收起|碰到圆钉就会弹开|箭头把车推向对面|蓝冰上刹车更慢|绕开转动的弹簧钉',
      '拖动开车，蓄满松手冲刺|把对手撞下桌，留到最后|拖动转向，瞄准车侧|松手冲刺！|剩 {n} 辆|撞出 {n}|碰撞 {n}|侧撞 {n}|{n} 分',
      '拖动蓄力|松手冲刺|恢复中|冲刺！|回稳中|小心桌沿！|{n} 秒后收圈|撞出一辆！|侧撞！',
      '你开红车。在场内任意处拖动，金圈满时松手冲刺。键盘用方向键或 WASD，空格冲刺，Esc 暂停。|短拖慢行，提前松手刹车。撞向对手侧面更有力。车心越过桌沿就出局。|小狗追击，小熊守中，兔子绕侧。红色虚线标出下一圈。|巡回赛共五站，按名次得 4、2、1、0 分，撞出一辆再加 1 分。同分看末站名次。每站结束后保存。',
      '巡回赛第 {n} 名|守住桌面！|第 {n} 名|你是最后留下的车手|你滑出了桌沿|{who}把你撞出了桌面|连胜 {n} 局',
      '选场|再来一局|知道了|继续开车|获胜局数|累计撞出|最长连胜|巡回赛冠军|巡回赛最高分|无法存档，进度仅本页有效。|每桌获胜得一星，同局每撞出一辆再得一星，最多三星。'
    ],
    en:[
      'Paper Bumpers|Knockout|Circuit|Records|How to play|Paused|Pause|Previous table|Next stop|You|Pup|Bear|Bunny',
      'Graph paper|Spring pins|Crossfire|Thin ice|Twin spinners',
      'The outer strip folds away|Pins bounce you back|Arrows launch you across|Braking takes longer on ice|Dodge the spinning pins',
      'Drag to drive, release at full charge|Bump everyone off the table|Steer for a side hit|Release to dash!|{n} left|Knockouts {n}|Hits {n}|Side hits {n}|{n} pts',
      'Drag to charge|Release!|Recharging|Dash!|Recovering|Watch the edge!|Shrinks in {n} s|Knockout!|Side hit!',
      'Drive the red car. Drag anywhere and release when the gold ring fills to dash. Arrow keys or WASD steer, Space dashes and Esc pauses.|Short drags go slowly. Release early to brake. Hit rivals from the side for more force. Stay inside the rim with the center of your car.|Pup chases, Bear guards the middle and Bunny flanks. The dashed red line marks the next edge.|Five stops. Places earn 4, 2, 1 or 0 points. Each knockout adds 1. Final race order breaks ties. Progress saves after each stop.',
      'Circuit rank #{n}|Last car standing!|Place #{n}|You held the table|You slipped off the edge|{who} bumped you off|Win streak · {n}',
      'Tables|Play again|Got it|Resume|Wins|Total knockouts|Best streak|Circuit titles|Best circuit score|Storage unavailable. Progress lasts only on this page.|Win a star on each table. Each knockout in that win adds a star, up to three.'
    ],
    ja:[
      '紙のバンパーカー|勝ち抜き戦|ツアー|戦績|遊び方|一時停止|一時停止|前のテーブル|次の会場|あなた|イヌ|クマ|ウサギ',
      '方眼紙|ばねピン|加速レーン|薄氷|回転ピン',
      '点線の外側が折り畳まれる|ピンに当たると跳ね返る|矢印で反対側へ加速|氷の上では滑りやすい|回るピンをかわそう',
      'ドラッグで走り、満タンで離して突進|相手を落として最後まで残ろう|横からぶつかろう|離して突進！|残り {n} 台|押し出し {n}|衝突 {n}|横当て {n}|{n} 点',
      'ドラッグでためる|離して突進|充電中|突進！|立て直し中|端に注意！|あと {n} 秒で縮小|押し出した！|横当て！',
      'あなたは赤い車。どこでもドラッグで運転し、金の輪が満ちたら離して突進。矢印キーか WASD で移動、スペースで突進、Esc で一時停止。|短くドラッグすると低速。早めに離すとブレーキ。横からぶつかると強く弾ける。車の中心が端を越すと脱落。|イヌは追いかけ、クマは中央を守り、ウサギは横から狙う。赤い点線は次の境界。|ツアーは全5戦。順位に応じて 4、2、1、0 点、押し出すたびに 1 点加算。同点なら最終戦の順位で決定。毎戦終了時に保存。',
      'ツアー {n} 位|最後の一台！|第 {n} 位|テーブルを守り抜いた|端から滑り落ちた|{who}に押し出された|連勝 {n}',
      '会場選択|もう一度|閉じる|再開|勝利数|押し出し合計|最多連勝|ツアー優勝|ツアー最高点|保存できません。このページでのみ有効です。|各会場で勝てば星1つ。その試合で押し出した数だけ加算し、最大3つ。'
    ],
    ko:[
      '종이 범퍼카|탈락전|투어|기록|게임 방법|일시 정지|일시 정지|이전 경기장|다음 경기|나|강아지|곰|토끼',
      '모눈종이|스프링 핀|가속 차선|얇은 얼음|회전 핀',
      '점선 바깥이 접혀요|핀에 닿으면 튕겨 나가요|화살표를 타고 반대편으로|얼음 위에서는 쉽게 미끄러져요|회전하는 핀을 피하세요',
      '드래그로 운전하고 충전되면 놓으세요|상대를 밀어내고 끝까지 버텨요|옆면을 노리세요|놓으면 돌진!|{n}대 남음|밀어내기 {n}|충돌 {n}|측면 충돌 {n}|{n}점',
      '드래그로 충전|놓으면 돌진|충전 대기|돌진!|회복 중|가장자리 주의!|{n}초 후 축소|밀어냈어요!|측면 충돌!',
      '빨간 차가 내 차예요. 아무 곳이나 드래그하고 금색 고리가 차면 놓아 돌진하세요. 방향키나 WASD로 이동하고 스페이스로 돌진, Esc로 멈춰요.|짧게 끌면 천천히 달리고 일찍 놓으면 멈춰요. 옆에서 부딪치면 더 강해요. 차 중심이 가장자리를 넘으면 탈락해요.|강아지는 추격하고 곰은 중앙을 지키며 토끼는 옆을 노려요. 빨간 점선은 다음 경계예요.|투어는 총 5경기예요. 순위에 따라 4, 2, 1, 0점에 한 대 밀어낼 때마다 1점 추가. 동점이면 마지막 경기 순위로 결정해요. 매 경기 후 저장돼요.',
      '투어 {n}위|최후의 한 대!|{n}위|끝까지 버텼어요|가장자리에서 미끄러졌어요|{who}에게 밀려났어요|{n}연승',
      '경기장|다시 하기|확인|계속|승리|총 밀어내기|최다 연승|투어 우승|투어 최고 점수|저장할 수 없어요. 이 페이지에서만 유지돼요.|각 경기장에서 이기면 별 하나를 얻어요. 그 경기에서 한 대 밀어낼 때마다 하나씩, 최대 세 개예요.'
    ],
    fr:[
      'Autos de papier|Élimination|Circuit|Palmarès|Règles|Pause|Mettre en pause|Table précédente|Étape suivante|Vous|Chiot|Ourson|Lapin',
      'Papier quadrillé|Plots à ressort|Voies rapides|Glace fine|Plots tournants',
      'Le bord se replie au pointillé|Les plots vous repoussent|Les flèches vous propulsent|La glace allonge le freinage|Évitez les plots en rotation',
      'Glissez et relâchez à pleine charge|Éjectez les autres de la table|Visez le flanc des autres|Relâchez pour foncer !|En jeu {n}|Éjections {n}|Chocs {n}|Chocs de côté {n}|{n} pts',
      'Glissez|Relâchez !|Recharge|Turbo !|Reprise|Attention au bord !|Repli dans {n} s|Éjection !|De côté !',
      'Pilotez la voiture rouge en glissant le doigt. Relâchez quand le cercle doré est plein pour foncer. Clavier : flèches ou WASD, espace pour le turbo, Échap pour la pause.|Glissez peu pour ralentir, relâchez tôt pour freiner. Un choc de côté est plus fort. Vous perdez si le centre de la voiture dépasse le bord.|Chiot poursuit, Ourson garde le centre et Lapin contourne. Le pointillé rouge marque le prochain bord.|Cinq étapes. Selon le rang, gagnez 4, 2, 1 ou 0 point, plus 1 par éjection. La dernière course départage les ex æquo. Sauvegarde après chaque étape.',
      'Circuit · rang {n}|Victoire !|Rang {n}|Vous gardez la table|Vous avez glissé hors de la table|{who} vous a éjecté|Victoires de suite · {n}',
      'Tables|Rejouer|Compris|Reprendre|Victoires|Éjections|Meilleure série|Circuits gagnés|Record du circuit|Sauvegarde impossible. Données limitées à cette page.|Une étoile par table gagnée, plus une par éjection lors de cette victoire. Trois maximum.'
    ],
    de:[
      'Papierflitzer|K. o.|Tour|Rekorde|Spielanleitung|Pause|Pausieren|Voriger Tisch|Nächste Runde|Du|Welpe|Bär|Hase',
      'Karopapier|Federknöpfe|Tempospuren|Dünnes Eis|Drehknöpfe',
      'Der Rand klappt nach innen|Knöpfe stoßen dich zurück|Pfeile geben dir Schub|Auf Eis bremst du langsamer|Weiche den Drehknöpfen aus',
      'Ziehen und voll geladen loslassen|Schubse alle anderen vom Tisch|Ziele auf die Seite|Für Schub loslassen!|Im Spiel {n}|Rauswürfe {n}|Treffer {n}|Seitentreffer {n}|{n} Pkt.',
      'Ziehen|Loslassen!|Lädt auf|Schub!|Erholung|Achtung, Kante!|Kleiner in {n} s|Rausgeschubst!|Seitentreffer!',
      'Dein Auto ist rot. Ziehe irgendwo zum Lenken. Lass bei vollem Goldring für Schub los. Pfeiltasten oder WASD lenken, Leertaste für Schub, Esc für Pause.|Kurze Züge fahren langsam. Frühes Loslassen bremst. Seitentreffer stoßen stärker. Sobald die Wagenmitte über die Kante ragt, bist du raus.|Welpe verfolgt, Bär bewacht die Mitte und Hase greift seitlich an. Die rote Strichlinie zeigt die nächste Kante.|Fünf Runden. Je nach Platz gibt es 4, 2, 1 oder 0 Punkte und 1 pro Rauswurf. Bei Gleichstand entscheidet die letzte Runde. Nach jeder Runde wird gespeichert.',
      'Tour · Platz {n}|Gewonnen!|Platz {n}|Du hast den Tisch verteidigt|Du bist abgerutscht|{who} hat dich geschubst|Siegesserie · {n}',
      'Tische|Nochmal|Verstanden|Weiter|Siege|Rauswürfe|Beste Serie|Toursiege|Tourrekord|Speichern nicht möglich. Daten gelten nur auf dieser Seite.|Ein Stern pro gewonnenem Tisch und ein weiterer pro Rauswurf beim Sieg, höchstens drei.'
    ],
    es:[
      'Coches de papel|Eliminación|Circuito|Récords|Cómo jugar|Pausa|Pausar|Mesa anterior|Siguiente etapa|Tú|Perro|Oso|Conejo',
      'Papel cuadriculado|Resortes|Carriles turbo|Hielo fino|Doble giro',
      'El borde se pliega por la línea|Los resortes te hacen rebotar|Las flechas te impulsan|En hielo cuesta frenar|Esquiva los resortes giratorios',
      'Arrastra y suelta al llenar el aro|Saca a los demás de la mesa|Apunta al costado|¡Suelta para acelerar!|Quedan {n}|Expulsiones {n}|Choques {n}|Laterales {n}|{n} pts',
      'Arrastra|¡Suelta!|Recarga|¡Turbo!|Recuperando|¡Cuidado con el borde!|Se reduce en {n} s|¡Expulsión!|¡De lado!',
      'Conduce el coche rojo arrastrando en cualquier parte. Suelta al llenar el aro dorado para acelerar. Flechas o WASD para girar, espacio para el turbo y Esc para pausar.|Arrastra poco para ir despacio y suelta antes para frenar. El golpe lateral es más fuerte. Si el centro del coche cruza el borde, quedas fuera.|Perro persigue, Oso protege el centro y Conejo ataca de lado. La línea roja discontinua marca el próximo borde.|Cinco etapas. Gana 4, 2, 1 o 0 puntos según tu puesto y 1 por cada expulsión. La última carrera desempata. Se guarda tras cada etapa.',
      'Circuito · puesto {n}|¡Victoria!|Puesto {n}|Has defendido la mesa|Te caíste por el borde|{who} te sacó de la mesa|Victorias seguidas · {n}',
      'Mesas|Otra vez|Entendido|Continuar|Victorias|Expulsiones|Mejor racha|Circuitos ganados|Récord del circuito|No se puede guardar. El progreso solo dura en esta página.|Gana una estrella por mesa y otra por expulsión en esa victoria, hasta tres.'
    ],
    'pt-BR':[
      'Carrinhos de papel|Eliminatória|Circuito|Recordes|Como jogar|Pausa|Pausar|Mesa anterior|Próxima etapa|Você|Cão|Urso|Coelho',
      'Papel quadriculado|Pinos de mola|Pistas de impulso|Gelo fino|Giro duplo',
      'A borda dobra na linha tracejada|Os pinos jogam você para trás|As setas dão impulso|No gelo demora mais para frear|Desvie dos pinos giratórios',
      'Arraste e solte ao encher o aro|Tire os rivais da mesa|Mire na lateral|Solte para acelerar!|Restam {n}|Eliminações {n}|Batidas {n}|Laterais {n}|{n} pts',
      'Arraste|Solte!|Recarga|Turbo!|Recuperando|Cuidado com a borda!|Encolhe em {n} s|Eliminação!|De lado!',
      'Dirija o carro vermelho arrastando em qualquer lugar. Solte quando o aro dourado encher para acelerar. Setas ou WASD para dirigir, espaço para o turbo e Esc para pausar.|Arraste pouco para ir devagar. Solte cedo para frear. A batida lateral é mais forte. Se o centro do carro passar da borda, você sai.|Cão persegue, Urso guarda o centro e Coelho ataca de lado. A linha vermelha tracejada mostra a próxima borda.|Cinco etapas. Ganhe 4, 2, 1 ou 0 pontos por posição e 1 por eliminação. A última corrida desempata. O progresso é salvo após cada etapa.',
      'Circuito · {n}º lugar|Vitória!|{n}º lugar|Você defendeu a mesa|Você escorregou da mesa|{who} tirou você da mesa|Vitórias seguidas · {n}',
      'Mesas|Jogar de novo|Entendi|Continuar|Vitórias|Eliminações|Melhor sequência|Títulos no circuito|Recorde no circuito|Não foi possível salvar. O progresso só vale nesta página.|Ganhe uma estrela por mesa vencida e mais uma por eliminação na vitória, até três.'
    ],
    "vi": [
      "Xe điện đụng giấy|Loại trực tiếp|Giải đấu|Thành tích|Cách chơi|Tạm dừng|Tạm dừng|Bàn trước|Điểm dừng tiếp theo|Bạn|Cún con|Gấu|Thỏ", "Giấy ô ly|Chốt lò xo|Đường đối đầu|Băng mỏng|Hai chốt xoay",
      "Giấy ngoài nét đứt sẽ gấp lại|Chạm chốt tròn sẽ bật lại|Mũi tên đẩy xe sang phía đối diện|Xe phanh chậm hơn trên băng xanh|Tránh các chốt xoay", "Kéo để lái, thả khi đầy để tăng tốc|Húc đối thủ khỏi bàn, trụ lại đến cuối|Kéo để lái, nhắm vào hông xe|Thả tay để tăng tốc!|Còn {n}|Hất văng {n}|Va chạm {n}|Bị đâm {n} lần|{n} điểm",
      "Kéo lấy đà|Thả ra!|Đang sạc lại|Lao lên!|Đang khôi phục|Coi chừng rìa!|Thu nhỏ trong {n} giây|Hất văng một xe!|Đâm ngang!", "Bạn lái xe đỏ. Kéo ở bất cứ đâu trong sân. Khi vòng vàng đầy, thả tay để tăng tốc. Dùng phím mũi tên hoặc WASD để lái, phím cách để tăng tốc, Esc để tạm dừng.|Kéo ngắn để đi chậm, thả sớm để phanh. Húc vào hông đối thủ sẽ mạnh hơn. Tâm xe vượt mép bàn là bị loại.|Cún đuổi theo, gấu giữ giữa, thỏ vòng bên hông. Nét đứt đỏ là ranh giới tiếp theo.|Giải có năm chặng. Theo thứ hạng nhận 4, 2, 1 hoặc 0 điểm. Mỗi xe húc ra ngoài cộng 1 điểm. Hòa thì xét hạng chặng cuối. Tự lưu sau mỗi chặng.",
      "Hạng giải đấu {n}|Trụ lại cuối cùng!|Hạng {n}|Chỉ còn xe của bạn trên bàn|Anh trượt khỏi bờ vực|{who} đẩy bạn khỏi bàn|Chiến thắng liên tiếp · {n}", "Chọn bàn|Chơi lại|Đã hiểu|Tiếp tục|Chiến thắng|Tổng số xe hất văng|Chuỗi thắng dài nhất|Vô địch giải đấu|Điểm giải cao nhất|Không thể lưu. Tiến trình chỉ kéo dài trên trang này.|Thắng một bàn được 1 sao. Trong ván thắng, mỗi xe bạn hất văng thêm 1 sao, tối đa 3 sao."
    ],
    "tr": [
      "Kâğıt çarpışan arabalar|Eleme|Turnuva|Sonuçlar|Nasıl oynanır|Duraklatıldı|Duraklat|Önceki masa|Bir sonraki durakta|Sen|Köpek|Ayı|Tavşan",
      "Kareli kâğıt|Yaylı pimler|Karşılıklı pist|İnce buz|Dönen iki pim", "Kesik çizginin dışı katlanır|Yuvarlak pimlerden sekersin|Oklar aracı karşıya iter|Mavi buzda fren daha geç tutar|Dönen yaylı pimlerden kaç",
      "Sürükleyip sür, halka dolunca bırak ve hızlan|Rakipleri masadan düşür, sona kal|Yön ver, araçların yanına nişan al|Bırak ve hızlan!|{n} kalıyor|Nokaut sayısı {n}|Çarpışma {n}|Yan isabet {n}|{n} puan",
      "Güç için sürükle|Bırak!|Yeniden yükleniyor|Atıl!|Denge sağlanıyor|Kenarlarına dikkat et!|{n} saniye içinde küçülür|Bir aracı attın!|Yan vuruş!",
      "Kırmızı araç senin. Sahada istediğin yerde sürükle, altın halka dolunca bırak ve hızlan. Oklar veya WASD ile sür, Boşluk ile hızlan, Esc ile duraklat.|Kısa sürükleyince yavaş gidersin, erken bırakırsan fren yaparsın. Yandan çarpmak daha güçlüdür. Aracın merkezi masanın kenarını geçerse elenirsin.|Köpek kovalar, ayı merkezi korur, tavşan yandan yaklaşır. Kırmızı kesik çizgi sonraki sınırdır.|Turnuva beş etap. Sıraya göre 4, 2, 1 veya 0 puan, düşürdüğün her araç için 1 ek puan alırsın. Eşitlikte son etap sırası belirler. Her etap sonunda kaydedilir.",
      "Turnuva sırası {n}|Masada tek kaldın!|{n}. sıra|Masada sadece sen kaldın|Kenarından kaymışsın|{who} seni masadan attı|Kazanma serisi · {n}", "Masalar|Tekrar oyna|Anladım|Devam et|Kazandı|Toplam nokaut sayısı|En iyi seri|Turnuva zaferleri|Turnuva rekoru|Kayıt yapılamıyor. İlerleme sadece bu sayfada kalır.|Masada kazanmak 1 yıldız getirir. Aynı maçta attığın her araç için 1 yıldız daha alırsın. En fazla 3 yıldız."
    ],
    "id": [
      "Bom-Bom Kertas|Gugur|Turnamen|Rekor|Cara bermain|Dijeda|Jeda|Meja sebelumnya|Berhenti berikutnya|Kamu|Anjing|Beruang|Kelinci", "Kertas kotak|Pasak pegas|Jalur berlawanan|Es tipis|Dua pasak berputar",
      "Kertas di luar garis putus-putus akan terlipat|Mobil memantul saat menabrak pasak|Panah mendorong mobil ke seberang|Rem lebih lambat di es biru|Hindari pasak pegas yang berputar",
      "Seret untuk menyetir, lepas saat penuh untuk melesat|Tabrak lawan hingga jatuh. Bertahanlah sampai akhir|Seret untuk membidik sisi mobil|Lepas untuk melesat!|{n} tersisa|Tersingkir {n}|Tabrakan {n}|Tabrak sisi {n}|{n} poin",
      "Seret untuk mengisi daya|Lepaskan!|Mengisi ulang|Melesat!|Memulihkan|Awas tepinya!|Menurun dalam {n} detik|Satu mobil keluar!|Tabrak samping!", "Kamu mengemudikan mobil merah. Seret di arena dan lepas saat lingkaran emas penuh untuk melesat. Gunakan panah atau WASD untuk menyetir, Spasi untuk melesat dan Esc untuk jeda.|Seret pendek untuk bergerak pelan dan lepas lebih awal untuk mengerem. Benturan dari samping lebih kuat. Jika tengah mobil melewati tepi meja, kamu gugur.|Anjing mengejar, beruang menjaga tengah, kelinci mengapit. Garis merah putus-putus adalah batas berikutnya.|Turnamen terdiri dari lima tahap. Posisi akhir memberi 4, 2, 1 atau 0 poin. Tiap mobil yang kamu singkirkan menambah 1 poin. Jika seri, posisi tahap terakhir menentukan. Progres disimpan tiap tahap.",
      "Peringkat turnamen {n}|Bertahan terakhir!|Peringkat {n}|Hanya mobilmu yang tersisa|Kau tergelincir dari tepi|{who} mendorongmu keluar meja|Menang berturut-turut · {n}",
      "Meja|Main lagi|Paham|Lanjutkan|Menang|Total mobil tersingkir|Rentetan terbaik|Juara turnamen|Rekor turnamen|Tidak dapat menyimpan. Progres hanya bertahan di halaman ini.|Menang di satu meja memberi 1 bintang. Tiap mobil yang kamu singkirkan dalam kemenangan itu menambah 1 bintang, maksimal 3."
    ],
    "zh-TW": [
      "紙上碰碰車|淘汰賽|巡迴賽|戰績|怎麼玩|已暫停|暫停|上一張桌面|下一站|你|小狗|小熊|兔子", "方格紙桌|彈簧釘|對沖跑道|薄冰桌|旋轉雙釘", "虛線外的紙面會收起|碰到圓釘就會彈開|箭頭把車推向對面|藍冰上剎車更慢|繞開轉動的彈簧釘", "拖曳開車，蓄滿鬆手衝刺|把對手撞下桌，留到最後|拖曳轉向，瞄準車側|鬆手衝刺！|剩 {n} 輛|撞出 {n}|碰撞 {n}|側撞 {n}|{n} 分",
      "拖曳蓄力|鬆手衝刺|恢復中|衝刺！|回穩中|小心桌沿！|{n} 秒後收圈|撞出一輛！|側撞！", "你開紅車。在場內任意處拖曳，金圈滿時鬆手衝刺。鍵盤用方向鍵或 WASD，空格衝刺，Esc 暫停。|短拖慢行，提前鬆手剎車。撞向對手側面更有力。車心越過桌沿就出局。|小狗追擊，小熊守中，兔子繞側。紅色虛線標出下一圈。|巡迴賽共五站，按名次得 4、2、1、0 分，撞出一輛再加 1 分。同分看末站名次。每站結束後儲存。",
      "巡迴賽第 {n} 名|守住桌面！|第 {n} 名|你是最後留下的車手|你滑出了桌沿|{who}把你撞出了桌面|連勝 {n} 局", "選場|再來一局|知道了|繼續開車|獲勝局數|累計撞出|最長連勝|巡迴賽冠軍|巡迴賽最高分|無法存檔，進度僅本頁有效。|每桌獲勝得一星，同局每撞出一輛再得一星，最多三星。"
    ],
    "ru": [
      "Бумажный автодром|На вылет|Турнир|Рекорды|Как играть|Пауза|Пауза|Предыдущий стол|Следующая остановка|Вы|Щенок|Медведь|Кролик", "Бумага в клетку|Пружинные штифты|Встречная полоса|Тонкий лёд|Две вертушки",
      "Бумага за пунктиром свернётся|Машина отскакивает от круглых штырьков|Стрелки толкают машину на другую сторону|На синем льду тормозной путь длиннее|Объезжай вращающиеся пружинные штырьки",
      "Веди пальцем. Когда круг заполнится, отпусти для рывка|Сбей соперников со стола и останься последним|Целься в бок машины соперника|Отпусти для рывка!|{n} оставшихся|Нокауты {n}|Столкновения {n}|Боковые удары {n}|Очки {n}",
      "Потяни для разгона|Отпусти!|Перезарядка|Рывок!|Восстановление|Смотри за краем!|Уменьшается за {n} сек|Машина выбита!|Боковой удар!", "Ты за рулём красной машины. Веди пальцем по арене. Когда золотой круг заполнится, отпусти для рывка. Управление — стрелки или WASD, рывок — пробел, пауза — Esc.|Короткое движение — малая скорость. Отпусти раньше для торможения. Удар в бок сильнее. Если центр машины за краем стола, она выбывает.|Щенок преследует, медведь держит центр, кролик заходит сбоку. Красный пунктир — следующая граница.|В турнире пять этапов. За место дают 4, 2, 1 или 0 очков, за каждую сбитую машину ещё 1. При равенстве решает место на последнем этапе. После каждого этапа игра сохраняется.",
      "Место в турнире {n}|Победа на столе!|Место {n}|На столе осталась только твоя машина|Ты скользнул с края|{who} выбивает тебя со стола|Серия побед · {n}", "Столы|Ещё раз|Понятно|Продолжить|Победы|Всего нокаутов|Лучшая серия|Победы в турнире|Рекорд турнира|Не удалось сохранить. Прогресс длится только на этой странице.|За победу на столе получишь звезду. Каждая выбитая в этой же партии машина даёт ещё одну. Максимум 3 звезды."
    ],
    "it": [
      "Autoscontro di carta|Eliminazione|Torneo|Record|Come si gioca|In pausa|Pausa|Tavolo precedente|La prossima fermata|Tu|Cagnolino|Orso|Coniglio",
      "Carta a quadretti|Perni a molla|Piste opposte|Ghiaccio sottile|Doppio chiodo rotante", "La carta oltre il tratteggio si ripiega|I perni tondi fanno rimbalzare l’auto|Le frecce spingono l’auto dall’altra parte|Sul ghiaccio blu si frena più lentamente|Evita i perni a molla rotanti",
      "Trascina per guidare, rilascia a carica piena per scattare|Spingi i rivali giù dal tavolo e resta in gara fino alla fine|Sterza e mira al fianco del rivale|Rilascia per scattare!|Auto rimaste: {n}|Eliminate {n}|Urti {n}|Colpi laterali {n}|{n} punti",
      "Trascina per caricare|Libera!|Ricarica|Scatto!|Ripristino|Guarda il bordo!|Si restringe in {n} s|Auto eliminata!|Colpo laterale!", "Guidi l’auto rossa. Trascina in qualsiasi punto e rilascia quando l’anello dorato è pieno per scattare. Usa le frecce o WASD per guidare, spazio per scattare ed Esc per la pausa.|Trascina poco per andare piano e rilascia prima per frenare. Colpire di lato è più efficace. Esci di gara quando il centro dell’auto supera il bordo.|Il cane insegue, l’orso difende il centro e il coniglio aggira di lato. Il tratteggio rosso indica il prossimo bordo.|Il torneo ha cinque tappe. Il piazzamento vale 4, 2, 1 o 0 punti, ogni rivale eliminato dà 1 punto in più. In caso di parità conta l’ultima tappa. Salvataggio dopo ogni tappa.",
      "Posto nel torneo {n}|Resta solo la tua auto!|Posto {n}|La tua auto è l’ultima sul tavolo|Sei scivolato fuori dal bordo|{who} ti ha buttato giù dal tavolo|Striscia di vittorie · {n}",
      "Tavoli|Rigioca|Capito|Riprendi|Vince|Totale eliminazioni|Serie migliore|Tornei vinti|Record del torneo|Salvataggio non disponibile. I progressi durano solo su questa pagina.|Vinci su un tavolo per avere una stella. Ogni auto eliminata nella stessa vittoria ne aggiunge una, fino a tre."
    ]
  };
  const messages={};
  for(const [lang,lines] of Object.entries(strings)){
    const values=lines.join('|').split('|');
    if(values.length!==keys.length)throw Error(lang);
    messages[lang]=Object.fromEntries(keys.map((key,i)=>[key,values[i]]));
  }
  const toolText = {
  "zh-CN": {
    "brace": "正面反弹",
    "braceTip": "蓄半圈后回拉到摇杆中心或按 X，短暂弹开正面来车。侧后方无防护。",
    "braceShort": "回中反弹 · X"
  },
  "en": {
    "brace": "Counter",
    "braceTip": "After half charge, pull to the stick center or press X to briefly repel head-on hits. Sides and rear stay open.",
    "braceShort": "Center to counter · X"
  },
  "ja": {
    "brace": "受け流し",
    "braceTip": "半分ためてスティックを中央に戻すか X。短時間、正面の車を弾く。横と後ろは無防備。",
    "braceShort": "中央で反撃 · X"
  },
  "ko": {
    "brace": "반격",
    "braceTip": "반 이상 충전하고 조이스틱을 중앙으로 당기거나 X를 눌러요. 잠깐 정면만 튕겨내요.",
    "braceShort": "중앙 반격 · X"
  },
  "fr": {
    "brace": "Parade",
    "braceTip": "À mi-charge, recentrez le levier ou appuyez sur X pour repousser brièvement les chocs de face. Les côtés et l’arrière restent exposés.",
    "braceShort": "Recentrer · X"
  },
  "de": {
    "brace": "Konter",
    "braceTip": "Ab halber Ladung den Stick zentrieren oder X drücken. Wehrt kurz Frontalstöße ab. Seiten und Heck bleiben offen.",
    "braceShort": "Mitte zum Kontern · X"
  },
  "es": {
    "brace": "Rebote",
    "braceTip": "Con media carga, centra la palanca o pulsa X. Repele por un instante los choques frontales, pero no los laterales o traseros.",
    "braceShort": "Centrar y rebotar · X"
  },
  "pt-BR": {
    "brace": "Rebater",
    "braceTip": "Com meia carga, centralize a alavanca ou pressione X. Rebate rapidamente batidas de frente. Lados e traseira ficam expostos.",
    "braceShort": "Centralize e rebata · X"
  },
  "vi": {
    "brace": "Đỡ đòn",
    "braceTip": "Nạp nửa vòng, kéo cần về tâm hoặc nhấn X để đỡ va chạm phía trước trong chốc lát. Hai bên và sau vẫn hở.",
    "braceShort": "Về tâm đỡ đòn · X"
  },
  "tr": {
    "brace": "Karşıla",
    "braceTip": "Yarı dolunca kolu merkeze çek ya da X’e bas. Kısa süre önden geleni sektirir. Yanlar ve arka savunmasız.",
    "braceShort": "Merkezde sektir · X"
  },
  "id": {
    "brace": "Tangkis",
    "braceTip": "Setelah terisi separuh, tarik ke tengah atau tekan X. Tangkis sejenak dari depan. Sisi dan belakang tetap terbuka.",
    "braceShort": "Ke tengah untuk menangkis · X"
  },
  "zh-TW": {
    "brace": "正面反彈",
    "braceTip": "蓄半圈後回拉到搖桿中心或按 X，短暫彈開正面來車。側後方無防護。",
    "braceShort": "回中反彈 · X"
  },
  "ru": {
    "brace": "Блок",
    "braceTip": "При половине заряда верните рычаг в центр или нажмите X. Кратко отражает удары спереди. Бока и тыл открыты.",
    "braceShort": "В центр для блока · X"
  },
  "it": {
    "brace": "Parata",
    "braceTip": "A metà carica centra la leva o premi X. Respingi brevemente gli urti frontali. Fianchi e retro restano esposti.",
    "braceShort": "Centra per parare · X"
  }
};
  for (const code of Object.keys(messages)) Object.assign(messages[code],toolText[code]);
  BooplandI18n.register('bumper-ring',messages);
})();
