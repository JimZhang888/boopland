'use strict';
(()=>{
const keys=`title|help|pause|orders|reset|close|play|next|cake|flowers|glass|minus|plus|goal|safe|start|air|breeze|delicate|reverse|warm|balance|lower|brake|raise|win|hard|roof|edge|drift|ground|soft|center|done|rule1|rule2|rule3|rule4|rule5|keys|best|time|picked|again|limit`.split('|');
const rows={
'zh-CN':`气球快递员|飞行手册|已暂停|配送单|重试|关闭|继续|下一单|草莓蛋糕|郁金香|玻璃杯|减一个气球，下降|加一个气球，上升|越过屋顶，轻落星垫中央。|轻落 ≤ {v}|点 ＋ 起飞，越过屋顶后减到 1 个气球轻落。|用 ＋ 和 − 调高度，朝星垫飞。|鲜花轻，随风快，提早下降。|玻璃易碎，落地前加球减速。|箭头朝左是逆风，换个高度顺风飞。|橙色热气流会把包裹向上托。|2 个气球稳住高度，1 个缓降。|减到 1 个气球，向星垫下降。|点 ＋ 减缓落速！|点 ＋ 升高，避开屋顶！|签收成功|落地太重，包裹破损了|撞到屋顶了，早点加球|擦到边沿了，对准星垫再落|飘出航线了，留意风向|落空了，再飞远一点|无损轻落|正中星垫|24 单全部送达|点 ＋ 或 − 出发。2 球稳高，3 球上升，1 球缓降，0 球急落。|看箱底高度的箭头。风带你左右移动，橙色气流向上托。|虚线预报未来 3 秒。✓ 能轻落，! 有风险。起飞后 40 秒内送达。|送达、无损轻落、落进中间括号各得一星。落速超过 {v} 会摔坏。|让包裹碰到飞信，成功送达后收藏。收信不影响星级。|↑ ↓ 调气球 · Esc 暂停 · R 重试|最佳|剩 {v} 秒|已收信|再飞一次|本页暂存`,
en:`Balloon Courier|Flight guide|Paused|Deliveries|Retry|Close|Resume|Next|Cake|Tulips|Glass|Release a balloon to descend|Add a balloon to rise|Clear the roofs and land softly on the star.|Soft ≤ {v}|Tap + to rise. Drop to 1 balloon past the roof.|Use + and − to land on the star.|Flowers drift faster. Descend early.|Fragile glass! Add lift before landing.|Left arrows mean headwind. Change height.|Orange currents lift your parcel.|2 balloons hold level. 1 descends slowly.|Drop to 1 balloon to glide down.|Tap + to slow your fall!|Tap + to clear the roof!|Delivered!|Too fast! The parcel broke.|Roof hit. Rise earlier.|Caught the edge. Aim for the mat.|Off course. Watch the wind.|Fell short. Fly farther.|Soft landing|On target|All 24 delivered!|Tap + or − to launch. 2 balloons hold level, 3 rise, 1 sinks gently, 0 drops fast.|Read the wind at the base of the box. Orange currents lift you.|Dots predict 3 seconds. ✓ means gentle, ! means risk. Deliver within 40 seconds.|One star each for delivery, a soft landing and touching down between the brackets. Above {v} the parcel breaks.|Touch a flying letter with the box and deliver to keep it. Letters are optional.|↑ ↓ Balloons · Esc Pause · R Retry|Best|{v}s left|Letter collected|Fly again|Session only`,
ja:`風船の配達屋さん|飛び方|一時停止|配達リスト|やり直す|閉じる|続ける|次へ|ケーキ|チューリップ|グラス|風船を減らして下降|風船を足して上昇|屋根を越えて星の中心にそっと着地。|安全 ≤ {v}|＋で出発。屋根を越えたら風船を1個に。|＋と−で高さを変えて星を目指そう。|花は軽くて速い。早めに降りよう。|グラスは着地前に風船を足して減速。|左矢印は向かい風。高さを変えよう。|オレンジの上昇気流に乗ろう。|2個で水平、1個でゆっくり下降。|風船を1個にして星へ降りよう。|＋で落下を緩めよう！|＋で屋根を越えよう！|配達成功！|着地が速すぎて壊れたよ|屋根に衝突。早めに上がろう|端に衝突。マットを狙おう|コース外。風向きを見よう|届かないよ。もう少し先へ|無傷で着地|星の中心|全24件を配達！|＋か−で出発。風船2個で水平、3個で上昇、1個で下降、0個で急降下。|箱の底の高さで風向きを見よう。オレンジの気流は上向き。|点線は3秒先までの予測。✓は安全、! は注意。制限は40秒。|配達、無傷、括弧の間への着地で星を各1個。落下速度が{v}を超えると壊れるよ。|箱で空飛ぶ手紙に触れて配達すると収集。星には影響しないよ。|↑ ↓ 風船 · Esc 一時停止 · R 再挑戦|最高|残り{v}秒|手紙を収集|もう一度|一時保存のみ`,
ko:`풍선 배달부|비행 안내|일시 정지|배달 목록|다시|닫기|계속|다음|케이크|튤립|유리잔|풍선을 빼서 하강|풍선을 더해 상승|지붕을 넘어 별 한가운데에 살며시 착지하세요.|안전 ≤ {v}|＋로 출발해 지붕을 넘으면 풍선을 1개로 줄이세요.|＋와 −로 높이를 바꿔 별에 착지하세요.|꽃은 가벼워서 빨라요. 일찍 내려가세요.|유리잔은 착지 전 풍선을 더해 속도를 줄이세요.|왼쪽 화살표는 맞바람이에요. 높이를 바꾸세요.|주황색 상승 기류를 타고 올라가세요.|2개는 수평, 1개는 천천히 하강해요.|풍선을 1개로 줄여 내려가세요.|＋로 낙하 속도를 줄이세요!|＋로 지붕을 넘으세요!|배달 완료!|너무 빨리 떨어져 깨졌어요|지붕에 부딪혔어요. 더 일찍 올라가세요|가장자리에 걸렸어요. 매트를 노리세요|경로 이탈. 바람을 확인하세요|너무 일찍 내렸어요. 더 멀리 가세요|안전 착지|정중앙|24건 모두 배달 완료!|＋나 −로 출발해요. 2개는 수평, 3개는 상승, 1개는 하강, 0개는 급강하해요.|상자 바닥 높이의 화살표가 풍향이에요. 주황색 기류는 위로 밀어요.|점선은 3초 예측이에요. ✓는 안전, ! 는 위험해요. 제한 시간은 40초예요.|배달, 안전 착지, 괄호 사이 착지마다 별 하나를 받아요. 낙하 속도가 {v}을 넘으면 깨져요.|상자로 편지를 건드린 뒤 배달하면 수집해요. 별에는 영향이 없어요.|↑ ↓ 풍선 · Esc 정지 · R 재시도|최고|{v}초 남음|편지 획득|다시 비행|임시 저장만 가능`,
fr:`Livraison en ballon|Guide de vol|Pause|Livraisons|Réessayer|Fermer|Reprendre|Suite|Gâteau|Tulipes|Verre|Lâcher un ballon pour descendre|Ajouter un ballon pour monter|Survole les toits et pose le colis sur l’étoile en douceur.|En douceur ≤ {v}|Décolle avec +. Après le toit, garde 1 ballon.|Vise l’étoile avec + et −.|Les fleurs filent vite. Descends tôt.|Verre fragile ! Freine avec + avant le sol.|Vent contraire à gauche. Change de hauteur.|Les courants orange te soulèvent.|2 ballons pour flotter, 1 pour descendre.|Garde 1 ballon pour descendre.|Freine avec + !|Monte avec + pour éviter le toit !|Colis livré !|Chute trop rapide. Colis cassé.|Toit heurté. Monte plus tôt.|Bord heurté. Vise le tapis.|Hors trajet. Surveille le vent.|Trop court. Vole plus loin.|En douceur|Au centre|24 colis livrés !|Pars avec + ou −. 2 ballons pour flotter, 3 pour monter, 1 pour descendre, 0 pour chuter.|Lis le vent au bas du colis. Les courants orange te soulèvent.|Les points prédisent 3 secondes. ✓ en douceur, ! danger. Tu as 40 secondes.|Une étoile pour la livraison, une pour la douceur et une entre les crochets. Au-delà de {v}, le colis casse.|Touche la lettre avec le colis et livre-le pour la garder. Elle ne vaut pas d’étoile.|↑ ↓ Ballons · Esc Pause · R Rejouer|Record|Encore {v} s|Lettre obtenue|Revoler|Session seule`,
de:`Ballonpost|Flugtipps|Pause|Aufträge|Neustart|Schließen|Weiter|Weiter|Torte|Tulpen|Glas|Ballon lösen und sinken|Ballon hinzufügen und steigen|Über die Dächer und sanft auf dem Stern landen.|Sanft ≤ {v}|Mit + starten. Nach dem Dach auf 1 Ballon gehen.|Mit + und − auf dem Stern landen.|Blumen fliegen schneller. Früh sinken.|Glas ist zerbrechlich. Mit + abbremsen.|Pfeile nach links? Höhe wechseln.|Orange Aufwinde tragen dich hoch.|2 Ballons halten die Höhe, 1 sinkt sanft.|Mit 1 Ballon sanft sinken.|Mit + abbremsen!|Mit + über das Dach!|Zugestellt!|Zu schnell! Paket zerbrochen.|Dach getroffen. Früher steigen.|Kante getroffen. Matte anpeilen.|Vom Kurs abgekommen. Wind beachten.|Zu kurz. Weiter fliegen.|Sanft gelandet|Genau mittig|Alle 24 zugestellt!|Mit + oder − starten. 2 Ballons halten die Höhe, 3 steigen, 1 sinkt, 0 fallen schnell.|Wind auf Höhe des Kistenbodens ablesen. Orange Luftströme tragen dich hoch.|Punkte zeigen die nächsten 3 Sekunden. ✓ sanft, ! riskant. Du hast 40 Sekunden.|Je ein Stern für Lieferung, sanftes Landen und Landen zwischen den Klammern. Über {v} zerbricht das Paket.|Berühre den Brief mit der Kiste und liefere sie ab, um ihn zu sammeln. Briefe sind freiwillig.|↑ ↓ Ballons · Esc Pause · R Neustart|Rekord|Noch {v} s|Brief gesammelt|Nochmal|Nur temporär`,
es:`Correo en globo|Guía de vuelo|Pausa|Entregas|Reintentar|Cerrar|Continuar|Siguiente|Tarta|Tulipanes|Copa|Soltar un globo para bajar|Añadir un globo para subir|Supera los tejados y aterriza suavemente en la estrella.|Suave ≤ {v}|Pulsa +. Tras el tejado deja 1 globo.|Usa + y − para llegar a la estrella.|Las flores vuelan rápido. Baja antes.|Cristal frágil. Frena con + antes de caer.|Si el viento va a la izquierda, cambia de altura.|Las corrientes naranjas te elevan.|2 globos mantienen la altura, 1 baja.|Deja 1 globo para bajar despacio.|¡Frena con +!|¡Sube con + para evitar el tejado!|¡Entregado!|Demasiado rápido. Se rompió.|Choque con el tejado. Sube antes.|Rozaste el borde. Apunta al tapete.|Fuera de ruta. Vigila el viento.|Te quedaste corto. Vuela más lejos.|Aterrizaje suave|En el centro|¡24 entregas!|Sal con + o −. Con 2 globos flotas, con 3 subes, con 1 bajas y sin globos caes rápido.|Mira el viento a la altura de la base de la caja. Las corrientes naranjas te elevan.|Los puntos predicen 3 segundos. ✓ suave, ! peligro. Tienes 40 segundos.|Una estrella por entregar, otra por aterrizar suave y otra por caer entre las marcas. Por encima de {v} se rompe.|Toca la carta con la caja y entrégala para conservar la carta. No afecta a las estrellas.|↑ ↓ Globos · Esc Pausa · R Reintentar|Récord|Quedan {v} s|Carta obtenida|Volver a volar|Solo esta sesión`,
'pt-BR':`Correio de balão|Guia de voo|Pausa|Entregas|Repetir|Fechar|Continuar|Próxima|Bolo|Tulipas|Taça|Soltar um balão para descer|Adicionar um balão para subir|Passe pelos telhados e pouse suavemente na estrela.|Suave ≤ {v}|Toque em +. Após o telhado deixe 1 balão.|Use + e − para pousar na estrela.|Flores voam rápido. Desça cedo.|Vidro frágil. Freie com + antes de pousar.|Vento à esquerda? Mude de altura.|As correntes laranja fazem você subir.|2 balões mantêm a altura, 1 desce.|Deixe 1 balão para descer devagar.|Freie com +!|Suba com + para evitar o telhado!|Entrega feita!|Queda rápida demais. Quebrou.|Bateu no telhado. Suba antes.|Bateu na borda. Mire no tapete.|Fora da rota. Observe o vento.|Faltou distância. Voe mais longe.|Pouso suave|Bem no centro|24 entregas feitas!|Saia com + ou −. Com 2 balões você flutua, com 3 sobe, com 1 desce e sem balões cai rápido.|Observe o vento na base da caixa. As correntes laranja fazem você subir.|Os pontos preveem 3 segundos. ✓ suave, ! perigo. Você tem 40 segundos.|Uma estrela pela entrega, outra pelo pouso suave e outra por pousar entre as marcas. Acima de {v} o pacote quebra.|Toque na carta com a caixa e conclua a entrega para guardar a carta. Não afeta as estrelas.|↑ ↓ Balões · Esc Pausa · R Repetir|Recorde|Restam {v} s|Carta coletada|Voar de novo|Só nesta sessão`,
"vi": "Giao hàng bằng bóng|Hướng dẫn bay|Tạm dừng|Giao hàng|Thử lại|Đóng|Tiếp tục|Tiếp|Bánh|Tulip|Ly thủy tinh|Bớt một bóng để hạ xuống|Thêm một bóng để bay lên|Bay qua mái nhà rồi đáp nhẹ giữa đệm sao.|Êm ≤ {v}|Chạm ＋ để bay lên. Qua mái nhà thì giảm còn một bóng để đáp nhẹ.|Dùng ＋ và − chỉnh độ cao để tới đệm sao.|Hoa trôi nhanh hơn. Xuống sớm.|Cốc dễ vỡ. Thêm bóng để giảm tốc trước khi đáp.|Mũi tên trái là gió ngược. Đổi độ cao tìm gió xuôi.|Luồng khí nóng màu cam đẩy gói hàng lên.|2 bóng giữ độ cao, 1 bóng hạ chậm.|Để lại 1 bóng, hạ xuống đệm sao.|Nhấn + để chậm rơi!|Chạm + để bay lên tránh mái nhà!|Đã giao!|Đáp quá mạnh, hàng hỏng rồi!|Va mái nhà! Thêm bóng sớm hơn.|Chạm mép rồi. Nhắm đệm sao trước khi hạ.|Lệch đường bay rồi! Chú ý hướng gió.|Không đủ. Bay xa hơn.|Hạ cánh nhẹ nhàng|Đến mục tiêu rồi|Tất cả 24 chiếc đã được giao!|Chạm ＋ hoặc − để xuất phát. 2 bóng giữ độ cao, 3 bay lên, 1 hạ chậm, 0 rơi nhanh.|Nhìn mũi tên ngang đáy hộp. Gió đẩy sang trái phải, luồng khí cam nâng hộp lên.|Nét đứt dự báo 3 giây tới. ✓ đáp nhẹ, ! nguy hiểm. Giao trong 40 giây sau khi bay.|Giao tới nơi, đáp nhẹ nguyên vẹn và vào giữa hai dấu ngoặc, mỗi mục một sao. Hạ nhanh hơn {v} sẽ hỏng.|Chạm thư bay bằng kiện hàng. Giao thành công để sưu tập thư. Thư không ảnh hưởng số sao.|↑ ↓ Điều chỉnh bóng · Esc Tạm dừng · R Thử lại|Kỷ lục|Còn {v}s|Thư đã nhận|Bay lại|Chỉ phiên này",
"tr": "Balonlu kurye|Uçuş rehberi|Duraklatıldı|Teslimat|Tekrar dene|Kapat|Devam et|İleri|Pasta|Laleler|Cam bardak|Alçalmak için bir balon bırak|Yükselmek için bir balon ekle|Çatıları aş, yıldızlı minderin ortasına yumuşakça in.|Yumuşak ≤ {v}|＋ ile havalan. Çatıyı geçince yumuşak iniş için tek balona düş.|＋ ve − ile yüksekliği ayarla, yıldızlı mindere git.|Çiçekler rüzgârda hızla sürüklenir. Erken alçal.|Bardak kırılabilir. İnişten önce balon ekleyip yavaşla.|Sol ok karşıdan esen rüzgârdır. Arkadan rüzgâr almak için yüksel veya alçal.|Turuncu sıcak hava akımı paketi yukarı taşır.|2 balon irtifayı korur, 1 balon yavaşça indirir.|Yıldıza inmek için tek balon bırak.|Yavaşlamak için ＋ tuşuna bas!|Çatıyı aşmak için + ile yüksel!|Teslim edildi!|Çok hızlı! Paket kırıldı.|Çatıya çarptın. Daha önce balon ekle.|Kenara değdin. İnmeden önce yıldızı hedefle.|Rotadan çıktın. Rüzgâr yönüne dikkat.|Kısa kaldı. Daha uzaklara uç.|Yumuşak iniş|Hedef üzerinde|Tüm 24'ü teslim edildi!|＋ veya − ile başla. 2 balon yüksekliği korur, 3 yükseltir, 1 yavaş indirir, 0 hızla düşürür.|Kutunun alt hizasındaki oka bak. Rüzgâr sağa sola iter, turuncu akım yukarı kaldırır.|Kesik çizgi 3 saniyelik tahmindir. ✓ yumuşak iniş, ! risk demek. Kalkıştan sonra 40 saniyede teslim et.|Teslimat, hasarsız yumuşak iniş ve ortadaki işaretlerin arasına iniş birer yıldız verir. İniş hızı {v} değerini aşarsa paket hasar görür.|Paketi uçan mektuba değdir. Başarılı teslimatta mektubu alırsın. Mektup yıldızları etkilemez.|↑ ↓ Balon sayısı · Esc Duraklat · R Yeniden dene|Rekor|{v}s kaldı|Alınan mektuplar|Tekrar uç|Bu oturumda",
"id": "Kurir Balon|Panduan penerbangan|Dijeda|Pengiriman|Coba lagi|Tutup|Lanjutkan|Lanjut|Kue|Tulip|Gelas kaca|Lepaskan balon untuk turun|Tambahkan balon untuk naik|Lewati atap dan mendarat perlahan di tengah alas bintang.|Pelan ≤ {v}|Ketuk ＋ untuk terbang. Setelah melewati atap, sisakan satu balon agar mendarat lembut.|Atur ketinggian dengan ＋ dan − menuju bantalan bintang.|Bunga bergerak lebih cepat. Turun lebih awal.|Gelas mudah pecah. Tambah balon agar melambat sebelum mendarat.|Panah kiri berarti angin berlawanan. Ubah tinggi.|Arus oranye mengangkat paketmu.|2 balon menjaga ketinggian, 1 balon turun pelan.|Sisakan 1 balon untuk turun ke bintang.|Tekan + untuk memperlambat jatuhmu!|Tekan + untuk naik melewati atap!|Diantar!|Pendaratan keras, paket rusak!|Menabrak atap. Tambah balon lebih awal.|Kena tepi. Bidik bintang dulu sebelum turun.|Keluar jalur. Perhatikan arah angin.|Terjadi kurang. Terbang lebih jauh.|Pendaratan lembut|Pada target|Semua 24 dikirim!|Ketuk ＋ atau − untuk mulai. Dua balon menjaga ketinggian, tiga naik, satu turun perlahan, nol jatuh cepat.|Lihat panah sejajar dasar kotak. Angin mendorong ke samping, arus oranye mengangkat kotak.|Garis putus-putus memperkirakan 3 detik berikutnya. ✓ berarti lembut, ! berisiko. Antar dalam 40 detik sejak lepas landas.|Satu bintang masing-masing untuk pengiriman, pendaratan lembut tanpa kerusakan dan mendarat di antara tanda tengah. Lebih cepat dari {v} merusak paket.|Sentuhkan paket ke surat terbang. Surat dikoleksi setelah pengiriman berhasil dan tidak memengaruhi bintang.|↑ ↓ Atur balon · Esc Jeda · R Coba lagi|Terbaik|{v}s tersisa|Surat dikumpulkan|Terbang lagi|Hanya sesi ini",
"zh-TW": "氣球快遞員|飛行手冊|已暫停|配送單|重試|關閉|繼續|下一單|草莓蛋糕|鬱金香|玻璃杯|減一個氣球，下降|加一個氣球，上升|越過屋頂，輕落星墊中央。|輕落 ≤ {v}|點 ＋ 起飛，越過屋頂後減到 1 個氣球輕落。|用 ＋ 和 − 調高度，朝星墊飛。|鮮花輕，隨風快，提早下降。|玻璃易碎，落地前加球減速。|箭頭朝左是逆風，換個高度順風飛。|橙色熱氣流會把包裹向上託。|2 個氣球穩住高度，1 個緩降。|減到 1 個氣球，向星墊下降。|點 ＋ 減緩落速！|點 ＋ 升高，避開屋頂！|簽收成功|落地太重，包裹破損了|撞到屋頂了，早點加球|擦到邊沿了，對準星墊再落|飄出航線了，留意風向|落空了，再飛遠一點|無損輕落|正中星墊|24 單全部送達|點 ＋ 或 − 出發。2 球穩高，3 球上升，1 球緩降，0 球急落。|看箱底高度的箭頭。風帶你左右移動，橙色氣流向上託。|虛線預報未來 3 秒。✓ 能輕落，! 有風險。起飛後 40 秒內送達。|送達、無損輕落、落進中間括號各得一星。落速超過 {v} 會摔壞。|讓包裹碰到飛信，成功送達後收藏。收信不影響星級。|↑ ↓ 調氣球 · Esc 暫停 · R 重試|最佳|剩 {v} 秒|已收信|再飛一次|本頁暫存",
"ru": "Курьер на шариках|Как летать|Пауза|Поставки|Ещё раз|Закрыть|Продолжить|Далее|Торт|Тюльпаны|Стакан|Отпусти шарик, чтобы снизиться|Добавь шарик, чтобы подняться|Перелети через крыши и мягко опустись в центр звезды.|Мягко ≤ {v}|Нажми ＋ для взлёта. За крышей оставь один шарик для мягкой посадки.|Меняй высоту кнопками ＋ и − и лети к площадке со звездой.|Цветы летят быстрее. Начни снижаться раньше.|Стакан хрупкий. Перед посадкой добавь шарик для торможения.|Стрелки влево — встречный ветер. Смени высоту, чтобы поймать попутный.|Оранжевый поток тёплого воздуха поднимает посылку.|2 шарика держат уровень. 1 медленно опускается.|Оставь 1 шарик и спускайся на звезду.|Нажми ＋, чтобы замедлить падение!|Нажми +, чтобы подняться над крышей!|Доставлено!|Жёсткая посадка! Посылка повреждена.|Удар о крышу! Добавь шарик раньше.|Задели край. Перед спуском прицелься в звезду.|Сносит с курса. Следи за ветром.|Не хватило. Лети дальше.|Мягкая посадка|На цели|Все 24 доставлены!|Начни с ＋ или −. Два шарика держат высоту, три поднимают, один плавно опускает, без шариков груз быстро падает.|Смотри на стрелку на уровне дна коробки. Ветер несёт вбок, оранжевый поток поднимает вверх.|Пунктир показывает следующие 3 секунды. ✓ — мягкая посадка, ! — риск. Доставь за 40 секунд после взлёта.|По звезде за доставку, мягкую посадку без повреждений и попадание между скобками в центре. При скорости выше {v} груз повредится.|Коснись посылкой летящего письма. Оно попадёт в коллекцию после доставки и не влияет на звёзды.|↑ ↓ Шарики · Esc Пауза · R Повтор|Рекорд|Осталось {v} сек|Собранные письма|Ещё полёт|До закрытия",
"it": "Corriere in pallone|Guida di volo|In pausa|Consegne|Riprova|Chiudi|Riprendi|Avanti|Torta|Tulipani|Bicchiere|Lascia un palloncino per scendere|Aggiungi un palloncino per salire|Supera i tetti e atterra piano al centro della stella.|Morbido ≤ {v}|Tocca ＋ per alzarti. Dopo il tetto lascia un solo palloncino per atterrare piano.|Regola l’altezza con ＋ e − per raggiungere il cuscino stellato.|Il vento spinge i fiori più in fretta. Scendi prima.|Il bicchiere è fragile. Aggiungi un palloncino per rallentare prima di atterrare.|Freccia a sinistra? Vento contrario. Cambia quota.|Correnti arancioni sollevano il tuo pacco.|2 palloncini mantengono il livello. 1 scende lentamente.|Lascia 1 palloncino per scendere sulla stella.|Tocca ＋ per rallentare la caduta!|Premi + per salire sopra i tetti!|Consegnato!|Troppo veloce! Il pacco si è rotto.|Urto sul tetto. Aggiungi un palloncino prima.|Hai sfiorato il bordo. Mira alla stella prima di scendere.|Fuori rotta! Osserva la direzione del vento.|Non è bastato. Vola più lontano.|Atterraggio morbido|Sul bersaglio|Tutti i 24 consegnati!|Parti con ＋ o −. Due palloncini tengono la quota, tre salgono, uno scende piano, zero fanno cadere in fretta.|Guarda la freccia all’altezza del fondo del pacco. Il vento sposta di lato, la corrente arancione solleva.|Il tratteggio prevede i prossimi 3 secondi. ✓ indica atterraggio morbido, ! rischio. Consegna entro 40 secondi dal decollo.|Una stella per la consegna, una per l’atterraggio morbido senza danni e una per il centro tra le parentesi. Oltre {v} il pacco si danneggia.|Tocca la lettera volante col pacco. Dopo la consegna entrerà nella raccolta. Non influisce sulle stelle.|↑ ↓ Palloncini · Esc Pausa · R Riprova|Record|{v} secondi rimanenti|Lettere raccolte|Vola di nuovo|Solo per la sessione"};
const dict={};
for(const [lang,row] of Object.entries(rows)){
  const cells=row.split('|');
  if(cells.length!==keys.length) throw Error(lang);
  dict[lang]=Object.fromEntries(keys.map((key,i)=>[key,cells[i]]));
}
const toolText = {
  "zh-CN": {
    "gust": "空中用 ← → 侧推，两次共用。",
    "west": "向左侧推",
    "east": "向右侧推"
  },
  "en": {
    "gust": "Use ← → in flight. Two bursts total.",
    "west": "Push left",
    "east": "Push right"
  },
  "ja": {
    "gust": "飛行中に ← → で横移動。合計2回。",
    "west": "左へ",
    "east": "右へ"
  },
  "ko": {
    "gust": "비행 중 ← → 옆으로 분사. 총 2회.",
    "west": "왼쪽 분사",
    "east": "오른쪽 분사"
  },
  "fr": {
    "gust": "En vol, ← → pour dévier. Deux jets en tout.",
    "west": "Vers la gauche",
    "east": "Vers la droite"
  },
  "de": {
    "gust": "Im Flug ← → zum Lenken. Zwei Schübe.",
    "west": "Nach links",
    "east": "Nach rechts"
  },
  "es": {
    "gust": "En vuelo, ← → para girar. Dos impulsos.",
    "west": "Hacia la izquierda",
    "east": "Hacia la derecha"
  },
  "pt-BR": {
    "gust": "No ar, use ← →. Dois impulsos ao todo.",
    "west": "Para a esquerda",
    "east": "Para a direita"
  },
  "vi": {
    "gust": "Dùng ← → khi bay. Tổng hai lần đẩy.",
    "west": "Đẩy trái",
    "east": "Đẩy phải"
  },
  "tr": {
    "gust": "Uçuşta ← → ile yön ver. İki itiş hakkı.",
    "west": "Sola it",
    "east": "Sağa it"
  },
  "id": {
    "gust": "Saat terbang, tekan ← →. Dua dorongan total.",
    "west": "Dorong kiri",
    "east": "Dorong kanan"
  },
  "zh-TW": {
    "gust": "空中用 ← → 側推，兩次共用。",
    "west": "向左側推",
    "east": "向右側推"
  },
  "ru": {
    "gust": "В полёте ← → для манёвра. Всего два толчка.",
    "west": "Толчок влево",
    "east": "Толчок вправо"
  },
  "it": {
    "gust": "In volo, ← → per deviare. Due spinte totali.",
    "west": "Spingi a sinistra",
    "east": "Spingi a destra"
  }
};
for (const code of Object.keys(dict)) Object.assign(dict[code],toolText[code]);
BooplandI18n.register('balloon-parcel',dict);
})();
