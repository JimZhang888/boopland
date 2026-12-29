// The neighbourhood exhibition. Columns always follow the site's language order.
(() => {
  'use strict';
  const languages = ['zh-CN','en','ja','ko','fr','de','es','pt-BR', "vi", "tr", "id", "zh-TW", "ru", "it"];
  const {stories, definitions, fields} = DetectiveCases;
  // Close two gaps in the early files without changing their identities or solution keys.
  const clarifications=[
    '全程只有同一人经手。|One person handled it throughout.|扱ったのは終始一人。|한 명이 내내 다뤘어요.|Une seule personne l’a manipulée.|Nur eine Person handhabte ihn.|Solo la manipuló una persona.|Uma só pessoa a manuseou.|Chỉ một người cầm lá thư từ đầu đến cuối.|Mektuba başından sonuna yalnızca bir kişi dokundu.|Hanya satu orang menangani surat itu dari awal hingga akhir.|全程只有同一人經手。|Всё это время письмо было в руках только одного человека.|Una sola persona ha maneggiato la lettera dall’inizio alla fine.',
    '14:00 至 14:10 连拍，画一直端正。|Frames from 14:00 through 14:10 show it straight throughout.|14:00〜14:10の連写でもずっと水平。|14:00~14:10 연속 사진에서도 계속 반듯해요.|Cadre droit sur toute la série de 14:00 à 14:10.|Durchgehend gerade in der Serie 14:00–14:10.|Recto en toda la secuencia de 14:00 a 14:10.|Reto em toda a sequência de 14:00 a 14:10.|Loạt ảnh từ 14:00 đến 14:10 cho thấy tranh luôn thẳng.|14:00 ile 14:10 arasındaki tüm karelerde tablo düz.|Semua foto dari pukul 14:00 sampai 14:10 menunjukkan lukisan tetap lurus.|14:00 至 14:10 連拍，畫一直端正。|На всех снимках с 14:00 до 14:10 картина висит ровно.|In tutte le foto dalle 14:00 alle 14:10 il quadro è dritto.',
    '记录还注明当时只有签名人在场，使用了这把刷子。|Only the signer was present and used this brush, per the log.|記録では署名者だけが在室し、そのブラシを使用。|기록상 서명자 혼자 있었고 이 솔을 썼어요.|Le registre confirme que seule la personne signataire était là et utilisait cette brosse.|Laut Protokoll war nur die unterzeichnende Person dort und benutzte diese Bürste.|Solo quien firmó estaba presente y usó ese cepillo según el registro.|Só quem assinou estava lá e usou essa escova, segundo o registro.|Sổ ghi chỉ người ký có mặt và đã dùng bàn chải này.|Kayda göre yalnızca imza sahibi oradaydı ve bu fırçayı kullandı.|Catatan menyebut hanya penanda tangan yang hadir dan menggunakan sikat ini.|記錄還註明當時只有簽名人在場，使用了這把刷子。|В журнале отмечено, что в зале был лишь подписавший запись и он работал этой щёткой.|Secondo il registro era presente solo chi ha firmato e ha usato questa spazzola.'
  ];
  languages.forEach((lang,i)=>{
    [[0,'d1'],[1,'d0'],[1,'d1']].forEach(([id,key],j)=>stories[lang][id][fields.indexOf(key)]+=' '+clarifications[j].split('|')[i]);
  });
  const tr = row => row.split('|');
  // title, question, three independent events, and the epilogue found inside the parcel.
  const files = [
    [
      '镜里的邮戳|The mirrored seal|鏡の消印|거울 속 우표|Le sceau du miroir|Der Spiegelstempel|El sello del espejo|O selo no espelho|Dấu in trong gương|Aynadaki mühür|Cap di cermin|鏡裡的郵戳|Печать в зеркале|Il sigillo allo specchio',
      '夜展首封请柬寄出了。玻璃里映着谁的印章？|The first invitation is in the mail. Whose stamp is reflected in the glass?|夜展の招待状が出された。ガラスに映る印は誰のもの？|첫 초대장을 보냈어요. 유리에 비친 도장은 누구 거죠?|La première invitation est partie. Quel sceau se reflète dans la vitre ?|Die erste Einladung ist unterwegs. Wessen Stempel spiegelt sich im Glas?|Salió la primera invitación. ¿De quién es el sello reflejado en el cristal?|Saiu o primeiro convite. De quem é o selo refletido no vidro?|Thiệp mời đầu tiên của triển lãm đêm đã gửi. Kính phản chiếu dấu của ai?|Gece sergisinin ilk davetiyesi gönderildi. Camda kimin mührü görünüyor?|Undangan pertama pameran malam sudah dikirim. Cap siapa yang terpantul di kaca?|夜展首封請柬寄出了。玻璃裡映著誰的印章？|Отправлено первое приглашение на ночную выставку. Чья печать отражается в стекле?|Il primo invito alla mostra notturna è stato spedito. Di chi è il sigillo riflesso nel vetro?',
      '请柬投入邮筒|Invitation posted|投函|초대장 발송|Envoi du carton|Einwurf der Karte|Envío de la tarjeta|Envio do convite|Bỏ thiệp vào hòm thư|Davetiye postalandı|Undangan diposkan|請柬投入郵筒|Отправка приглашения|Invito imbucato',
      '咖啡店开门|Café opens|開店|카페 개점|Ouverture du café|Café öffnet|Abre el café|Abertura do café|Quán cà phê mở cửa|Kafe açıldı|Kafe dibuka|咖啡店開門|Открытие кафе|Apertura del bar',
      '路灯熄灭|Street lights off|街灯消灯|가로등 소등|Extinction des réverbères|Straßenlicht aus|Se apagan las farolas|Postes se apagam|Đèn đường tắt|Sokak lambaları söndü|Lampu jalan padam|路燈熄滅|Выключение фонарей|Lampioni spenti',
      '信上没写街名，只画着一座旧钟楼。守钟人是第一位收到请柬的客人。|No address, just a drawing of the old tower. The clock keeper was the first guest invited.|宛名の代わりに古い時計塔の絵。最初の客は時計守だった。|주소 대신 시계탑 그림 한 장. 첫 손님은 시계지기였어요.|Pour adresse, un dessin de la tour. La première invitation allait au gardien de l’horloge.|Nur ein Bild des Turms statt einer Adresse. Die erste Einladung ging an den Turmwächter.|Solo un dibujo de la torre como dirección. El relojero fue el primer invitado.|No lugar do endereço, o desenho da torre. O relojoeiro foi o primeiro convidado.|Trên thư chỉ có hình tháp đồng hồ cũ. Người giữ tháp là vị khách đầu tiên nhận thiệp.|Mektupta adres yerine eski saat kulesi çiziliydi. Davetiyeyi ilk alan kulenin bekçisi oldu.|Surat itu hanya bergambar menara jam tua. Penjaga menara menjadi tamu pertama yang menerima undangan.|信上沒寫街名，只畫著一座舊鐘樓。守鍾人是第一位收到請柬的客人。|Вместо адреса на письме рисунок старой часовой башни. Первым приглашение получил смотритель часов.|Al posto dell’indirizzo c’è il disegno della vecchia torre. Il custode dell’orologio è stato il primo invitato.'
    ],[
      '没有署名的星|The unsigned star|名もなき星|이름 없는 별|L’étoile anonyme|Stern ohne Namen|La estrella anónima|Estrela sem nome|Ngôi sao vô danh|İmzasız yıldız|Bintang tanpa nama|沒有署名的星|Звезда без подписи|La stella senza firma',
      '画框上多了一颗纸星。谁把它挂了上去？|A paper star hangs on the frame. Who put it there?|額に紙の星を飾ったのは誰？|액자에 종이별을 단 사람은 누구죠?|Qui a accroché une étoile en papier au cadre ?|Wer hat den Papierstern an den Rahmen gehängt?|¿Quién colgó la estrella de papel en el marco?|Quem pendurou a estrela de papel na moldura?|Ai đã treo ngôi sao giấy lên khung tranh?|Çerçeveye kâğıt yıldızı kim astı?|Siapa yang menggantung bintang kertas pada bingkai?|畫框上多了一顆紙星。誰把它掛了上去？|Кто повесил бумажную звезду на раму картины?|Chi ha appeso la stella di carta alla cornice?',
      '纸星挂起|Star hung|星を飾る|별 장식|Pose de l’étoile|Stern aufgehängt|Se cuelga la estrella|Colocação da estrela|Treo sao giấy|Yıldız asıldı|Bintang digantung|紙星掛起|Звезду повесили|Stella appesa',
      '天窗打开|Skylight opens|天窓が開く|천창 열림|Ouverture du toit|Dachfenster auf|Se abre el tragaluz|Clarabóia aberta|Mở cửa sổ mái|Çatı penceresi açıldı|Jendela atap dibuka|天窗開啟|Открытие окна в крыше|Lucernario aperto',
      '合影拍摄|Group portrait taken|集合写真の撮影|단체 촬영|Photo de groupe|Gruppenbild|Foto de grupo|Foto em grupo|Chụp ảnh nhóm|Grup fotoğrafı çekildi|Foto bersama|合影拍攝|Групповое фото|Foto di gruppo',
      '纸星背面藏着盲文展签。用指尖就能读到这幅画的名字。|The star hides a Braille label. A fingertip can read the painting’s title.|裏には点字。指先で絵の題が読める。|별 뒤에 점자 표찰이 있어 손끝으로 그림 제목을 읽을 수 있어요.|Au dos, le titre du tableau se lit en braille, du bout des doigts.|Auf der Rückseite lässt sich der Bildtitel in Braille ertasten.|Al dorso se puede leer con los dedos el título en braille.|No verso, os dedos leem o título do quadro em braile.|Mặt sau ngôi sao có tên tranh viết bằng chữ nổi, có thể đọc bằng đầu ngón tay.|Yıldızın arkasında tablonun adı Braille alfabesiyle yazılıydı. Parmak uçlarınla okuyabilirsin.|Di balik bintang ada label Braille. Judul lukisan bisa dibaca dengan ujung jari.|紙星背面藏著盲文展籤。用指尖就能讀到這幅畫的名字。|На обороте звезды табличка со шрифтом Брайля. Название картины можно прочесть пальцами.|Sul retro della stella c’è una targhetta in braille. Il titolo si può leggere con la punta delle dita.'
    ],[
      '轻了一只盆|A pot too light|軽すぎる鉢|가벼워진 화분|Le pot trop léger|Der leichte Topf|La maceta ligera|O vaso leve|Chậu trống|Boş saksı|Pot kosong|輕了一隻盆|Пустой горшок|Il vaso vuoto',
      '展台只剩空盆。谁搬走了带土的花苗？|Only an empty pot remains. Who took the seedling with its soil?|鉢は空っぽ。苗を土ごと運んだのは誰？|빈 화분만 남았어요. 흙째 모종을 옮긴 사람은 누구죠?|Il reste un pot vide. Qui a emporté le plant avec sa terre ?|Ein leerer Topf. Wer nahm den Setzling samt Erde mit?|Queda una maceta vacía. ¿Quién se llevó la planta con su tierra?|Só restou o vaso. Quem levou a muda com a terra?|Trên bục chỉ còn chậu trống. Ai mang cây con cùng đất đi?|Sergide boş saksı kaldı. Fideyi toprağıyla kim taşıdı?|Di atas panggung tinggal pot kosong. Siapa yang membawa bibit beserta tanahnya?|展臺只剩空盆。誰搬走了帶土的花苗？|На подставке остался пустой горшок. Кто унёс саженец с землёй?|Sulla base resta un vaso vuoto. Chi ha portato via la piantina con la terra?',
      '花苗移走|Seedling removed|苗を運ぶ|모종 이동|Départ du plant|Setzling entfernt|Retiran la planta|Retirada da muda|Chuyển cây con|Fide taşındı|Bibit dipindahkan|花苗移走|Саженец унесли|Piantina spostata',
      '水泵停止|Pump stops|ポンプ停止|펌프 정지|Arrêt de la pompe|Pumpe aus|Se para la bomba|Bomba desligada|Máy bơm dừng|Pompa durdu|Pompa berhenti|水泵停止|Остановка насоса|Pompa spenta',
      '遮阳帘降下|Blinds lowered|日よけが下りる|차양 내림|Stores baissés|Rollo unten|Bajan las persianas|Persianas baixam|Hạ rèm che nắng|Güneşlik indirildi|Tirai peneduh diturunkan|遮陽簾降下|Штору опустили|Tenda abbassata',
      '花苗栽进了旧茶壶。壶嘴正好当作排水孔，这是夜展第一件活作品。|The seedling went into a teapot. The spout drains the show’s first living exhibit.|古い急須に植え替えた苗。注ぎ口が排水口になる、生きた展示だ。|묘목을 낡은 주전자에 심었어요. 주둥이로 물을 빼는 살아 있는 작품이죠.|Une vieille théière abrite le plant. Son bec draine la première œuvre vivante.|Der Setzling wächst in einer Teekanne. Durch die Tülle fließt das Wasser ab.|La planta está en una tetera. El pico sirve de desagüe para la primera obra viva.|A muda foi para um bule. O bico drena a primeira obra viva da mostra.|Cây con được trồng trong ấm trà cũ, vòi ấm làm lỗ thoát nước. Đây là tác phẩm sống đầu tiên của triển lãm đêm.|Fide eski bir demliğe dikildi. Su emzikten akıyor. Bu, serginin ilk canlı eseri.|Bibit itu ditanam di teko tua. Ceratnya menjadi saluran air. Inilah karya hidup pertama pameran malam.|花苗栽進了舊茶壺。壺嘴正好當作排水孔，這是夜展第一件活作品。|Саженец посадили в старый чайник, а носик отвёл лишнюю воду. Так появился первый живой экспонат ночной выставки.|La piantina è finita in una vecchia teiera. Il beccuccio fa da drenaggio per la prima opera vivente della mostra.'
    ],[
      '少一格的底片|The missing frame|消えた一コマ|사라진 한 컷|La vue manquante|Das fehlende Negativ|El fotograma perdido|O negativo sumido|Tấm phim còn thiếu|Eksik negatif|Negatif yang hilang|少一格的底片|Пропавший негатив|Il negativo mancante',
      '底片被领走一张。谁拿到了相连的票根？|One negative was collected. Who holds the matching ticket stub?|ネガが一枚引き取られた。半券の持ち主は？|필름 한 컷을 찾아갔어요. 짝이 맞는 표의 주인은 누구죠?|Un négatif a été retiré. À qui appartient le talon correspondant ?|Ein Negativ wurde abgeholt. Wer hat den passenden Abriss?|Retiraron un negativo. ¿Quién tiene la otra mitad del vale?|Retiraram um negativo. Quem tem a outra metade da senha?|Một tấm phim âm bản đã được lấy. Ai giữ cuống vé khớp với phiếu nhận?|Bir negatif alındı. Eşleşen bilet koçanı kimde?|Satu negatif telah diambil. Siapa yang memegang potongan tiket pasangannya?|底片被領走一張。誰拿到了相連的票根？|Один негатив забрали. У кого соответствующий корешок квитанции?|È stato ritirato un negativo. Chi ha la matrice corrispondente?',
      '底片取走|Negative collected|ネガの受け取り|필름 수령|Retrait du négatif|Negativ abgeholt|Retiran el negativo|Retirada do negativo|Nhận phim âm bản|Negatif alındı|Negatif diambil|底片取走|Получение негатива|Negativo ritirato',
      '烤箱预热完成|Oven ready|予熱完了|예열 완료|Four chaud|Ofen vorgeheizt|Horno listo|Forno pronto|Lò đã nóng|Fırın ısındı|Oven selesai dipanaskan|烤箱預熱完成|Печь разогрелась|Forno preriscaldato',
      '店招点亮|Sign lit|看板点灯|간판 켜짐|Enseigne allumée|Ladenschild an|Se ilumina el letrero|Letreiro aceso|Biển hiệu sáng|Tabela yandı|Papan toko menyala|店招點亮|Вывеска зажглась|Insegna accesa',
      '底片夹进了灯箱。灯一亮，八十年前的街角和今天的窗景重合了。|The negative slid into a light box. An eighty-year-old street corner lined up with the view outside.|ライトボックスのネガに光が差すと、八十年前の街角が窓の外と重なった。|라이트박스를 켜자 80년 전 골목이 창밖 풍경과 겹쳤어요.|Sur la boîte à lumière, la rue d’il y a 80 ans se superpose à la vue actuelle.|Im Leuchtkasten deckt sich die Straße vor 80 Jahren mit dem Blick aus dem Fenster.|En la caja de luz la calle de hace 80 años coincide con la vista actual.|Na caixa de luz, a rua de 80 anos atrás se sobrepõe à vista da janela.|Tấm phim được đặt trong hộp đèn. Khi đèn sáng, góc phố tám mươi năm trước trùng với cảnh ngoài cửa sổ hôm nay.|Negatif ışıklı kutuya yerleştirildi. Işık yanınca seksen yıl önceki sokak köşesi bugünkü manzarayla örtüştü.|Negatif dimasukkan ke kotak cahaya. Saat menyala, sudut jalan delapan puluh tahun lalu bertumpuk dengan pemandangan hari ini.|底片夾進了燈箱。燈一亮，八十年前的街角和今天的窗景重合了。|Негатив вставили в световой короб. Когда зажёгся свет, вид улицы восемьдесят лет назад совпал с сегодняшним.|Il negativo è finito nel visore. Alla luce, l’angolo di strada di ottant’anni fa si sovrappone a quello di oggi.'
    ],[
      '迟到的影子|The late shadow|遅れた影|늦은 그림자|L’ombre en retard|Der späte Schatten|La sombra tardía|A sombra atrasada|Bóng đến muộn|Geciken gölge|Bayangan terlambat|遲到的影子|Запоздавшая тень|L’ombra in ritardo',
      '有人挪动了投影灯。那一刻，只有谁在值班？|Someone moved the projector. Who was alone on duty then?|映写機が動いた。その時の当番は誰？|영사기를 옮긴 순간 혼자 근무한 사람은 누구죠?|Qui était de garde au déplacement du projecteur ?|Wer hatte Dienst, als der Projektor versetzt wurde?|¿Quién estaba de turno cuando movieron el proyector?|Quem estava de plantão quando moveram o projetor?|Có người đã chuyển đèn chiếu. Khi đó ai là người duy nhất trực?|Projektörün yeri değiştirildi. O sırada nöbette olan tek kişi kimdi?|Seseorang memindahkan proyektor. Siapa satu-satunya petugas saat itu?|有人挪動了投影燈。那一刻，只有誰在值班？|Кто-то передвинул прожектор. Кто в тот момент дежурил один?|Qualcuno ha spostato il proiettore. Chi era l’unica persona di turno in quel momento?',
      '投影灯移位|Projector moved|映写機が動く|영사기 이동|Déplacement du projecteur|Projektor versetzt|Mueven el proyector|Mudança do projetor|Đèn chiếu chuyển chỗ|Projektör taşındı|Proyektor dipindahkan|投影燈移位|Прожектор передвинули|Proiettore spostato',
      '门票售罄|Tickets sold out|完売|매진|Dernier billet vendu|Ausverkauft|Se agotan las entradas|Ingressos esgotados|Hết vé|Biletler tükendi|Tiket habis|門票售罄|Билеты распроданы|Biglietti esauriti',
      '窗帘合拢|Curtains drawn|カーテン閉鎖|커튼 닫힘|Fermeture du rideau|Vorhang zu|Cierran las cortinas|Cortinas fecham|Rèm khép|Perdeler kapandı|Tirai ditutup|窗簾合攏|Шторы закрыли|Tende chiuse',
      '灯移了半步。画里的树影恰好落在白墙上，给纸星长出了一截树枝。|Half a step to the left, and the tree’s shadow gave the paper star a branch to sit on.|半歩ずらすと、木の影が紙の星を支える枝になった。|반걸음 옮기니 나무 그림자가 종이별을 받치는 가지가 됐어요.|Un demi-pas et l’ombre de l’arbre offre une branche à l’étoile en papier.|Ein halber Schritt, und der Schatten eines Astes trägt den Papierstern.|Medio paso y la sombra del árbol le da una rama a la estrella de papel.|Meio passo e a sombra da árvore dá um galho à estrela de papel.|Đèn dịch nửa bước. Bóng cây trong tranh in lên tường trắng, tặng ngôi sao giấy một cành cây.|Projektör yarım adım kayınca resimdeki ağacın gölgesi beyaz duvara düştü. Kâğıt yıldızın bir dalı oldu.|Lampu bergeser setengah langkah. Bayangan pohon jatuh di dinding putih dan menjadi dahan bagi bintang kertas.|燈移了半步。畫裡的樹影恰好落在白牆上，給紙星長出了一截樹枝。|Прожектор сдвинули на полшага. На белую стену легла тень дерева с картины, и у бумажной звезды появилась веточка.|È bastato mezzo passo. L’ombra dell’albero del quadro è finita sulla parete bianca e la stella di carta ha trovato un ramo.'
    ],[
      '轮印的尽头|End of the trail|車輪の行方|바퀴 자국 끝|Au bout des traces|Am Ende der Spur|El fin de las huellas|Fim do rastro|Cuối vệt bánh xe|Tekerlek izinin sonu|Ujung jejak roda|輪印的盡頭|Конец колеи|Alla fine delle tracce',
      '种子箱坐上了哪辆车？每人只推自己的车。|Which cart took the seeds? Each person pushes only their own.|種箱を運んだのは誰の台車？各自が自分の車を押す。|씨앗 상자를 실은 수레는 누구 거죠? 각자 자기 수레만 써요.|Quel chariot portait les graines ? Chacun pousse le sien.|Auf welchem Wagen lagen die Samen? Jeder schiebt nur den eigenen.|¿Qué carro llevó las semillas? Cada cual empuja el suyo.|Qual carrinho levou as sementes? Cada um empurra o seu.|Hòm hạt giống được chở bằng xe nào? Ai cũng chỉ đẩy xe của mình.|Tohum sandığı hangi arabaya yüklendi? Herkes yalnız kendi arabasını itiyor.|Kotak benih dimuat ke gerobak siapa? Masing-masing hanya mendorong gerobaknya sendiri.|種子箱坐上了哪輛車？每人只推自己的車。|На чью тележку погрузили ящик семян? Каждый катит только свою.|Su quale carrello è stata caricata la cassa dei semi? Ognuno spinge solo il proprio.',
      '种子箱装车|Seeds loaded|種を積む|씨앗 적재|Chargement des graines|Samen verladen|Cargan las semillas|Carga de sementes|Chất hòm lên xe|Sandık yüklendi|Kotak dimuat|種子箱裝車|Погрузка семян|Cassa caricata',
      '风扇启动|Fan starts|送風開始|팬 가동|Démarrage du ventilateur|Lüfter an|Arranca el ventilador|Ventilador ligado|Quạt chạy|Vantilatör açıldı|Kipas menyala|風扇啟動|Включение вентилятора|Ventilatore acceso',
      '侧门开启|Side door opens|脇扉が開く|옆문 열림|Ouverture latérale|Seitentür auf|Abre la puerta lateral|Porta lateral aberta|Cửa bên mở|Yan kapı açıldı|Pintu samping dibuka|側門開啟|Открытие боковой двери|Porta laterale aperta',
      '箱子到了售票处。每张门票背面都粘了一粒可以种下的种子。|The box reached the ticket desk. Each ticket now carries a seed to plant at home.|種箱は切符売場へ。券の裏に一粒ずつ、家でまける種が付いた。|상자는 매표소로 갔어요. 입장권마다 집에서 심을 씨앗이 붙어 있어요.|La boîte est à la billetterie. Chaque billet porte une graine à semer chez soi.|An der Kasse klebt jetzt an jeder Eintrittskarte ein Samen für daheim.|La caja llegó a taquilla. Cada entrada lleva una semilla para plantar en casa.|A caixa chegou à bilheteria. Cada ingresso leva uma semente para plantar em casa.|Hòm được đưa đến quầy vé. Mặt sau mỗi vé có một hạt giống để gieo.|Sandık gişeye ulaştı. Her biletin arkasına ekilebilecek bir tohum yapıştırıldı.|Kotak itu tiba di loket. Di balik setiap tiket ditempel satu benih yang bisa ditanam.|箱子到了售票處。每張門票背面都粘了一粒可以種下的種子。|Ящик доставили в кассу. На оборот каждого билета приклеили семечко для посадки.|La cassa è arrivata in biglietteria. Sul retro di ogni biglietto è stato incollato un seme da piantare.'
    ],[
      '反向的座次|Seats in reverse|逆の席順|거꾸로 된 좌석|Places inversées|Umgekehrte Plätze|Asientos al revés|Lugares invertidos|Thứ tự đảo ngược|Ters oturma düzeni|Urutan terbalik|反向的座次|Обратная рассадка|I posti invertiti',
      '有人收走了桌牌。照片是从桌子对面拍的。|Who took the place cards? The photo was taken from across the table.|席札を集めたのは誰？写真はテーブルの向かい側から。|자리표를 걷은 사람은 누구죠? 맞은편에서 찍은 사진이에요.|Qui a pris les cartons de table ? Photo prise en face.|Wer nahm die Tischkarten? Das Foto stammt von der Gegenseite.|¿Quién recogió las tarjetas? La foto se tomó desde enfrente.|Quem recolheu os cartões? A foto foi tirada do outro lado.|Có người thu thẻ bàn. Ảnh chụp từ phía đối diện bàn.|Biri masa kartlarını topladı. Fotoğraf masanın karşısından çekildi.|Seseorang mengambil kartu meja. Foto diambil dari seberang meja.|有人收走了桌牌。照片是從桌子對面拍的。|Кто-то собрал настольные таблички. Снимок сделан с противоположной стороны стола.|Qualcuno ha ritirato i segnaposto. La foto è stata scattata dal lato opposto del tavolo.',
      '桌牌收走|Cards removed|札を回収|자리표 회수|Retrait des cartons|Karten eingesammelt|Recogen tarjetas|Coleta dos cartões|Thu thẻ bàn|Kartlar toplandı|Kartu meja diambil|桌牌收走|Таблички собраны|Segnaposto ritirati',
      '第一杯茶送到|First tea served|お茶が届く|첫 차 제공|Premier thé servi|Erster Tee serviert|Sirven el primer té|Primeiro chá servido|Mang trà đầu tiên|İlk çay geldi|Teh pertama tiba|第一杯茶送到|Первый чай подан|Primo tè servito',
      '壁炉熄火|Fire dies out|暖炉が消える|벽난로 꺼짐|Feu éteint|Kamin aus|Se apaga el fuego|Lareira apaga|Lửa lò tắt|Şömine söndü|Api perapian padam|壁爐熄火|Камин погас|Camino spento',
      '三张桌牌拼成一张街区地图。沿着折痕走，刚好能逛遍三个展厅。|The cards form a map. Follow its folds to visit all three venues.|札を合わせると街の地図。折り目をたどれば三会場を回れる。|자리표를 합치면 지도예요. 접힌 선을 따라 세 전시장을 돌 수 있어요.|Ces cartons forment un plan. Les plis relient les trois salles.|Die Karten ergeben einen Stadtplan. Die Falze verbinden alle drei Orte.|Las tarjetas forman un mapa. Sus pliegues unen las tres salas.|Os cartões formam um mapa. As dobras ligam os três espaços.|Ba thẻ ghép thành bản đồ khu phố. Đi theo nếp gấp sẽ qua đủ ba phòng trưng bày.|Üç kart birleşince semt haritası oldu. Kat izlerini izlersen üç salonu da gezebilirsin.|Ketiga kartu membentuk peta kawasan. Ikuti lipatannya untuk mengunjungi ketiga ruang pamer.|三張桌牌拼成一張街區地圖。沿著摺痕走，剛好能逛遍三個展廳。|Вместе три таблички образуют карту квартала. По линиям сгиба можно обойти три выставочных зала.|I tre segnaposto formano la mappa del quartiere. Seguendo le pieghe si visitano tutte e tre le sale.'
    ],[
      '未打孔的票|The unpunched ticket|穴のない切符|구멍 없는 표|Le billet intact|Die ungelochte Karte|La entrada sin picar|Ingresso sem furo|Chiếc vé chưa bấm|Delinmemiş bilet|Tiket tanpa lubang|未打孔的票|Непробитый билет|Il biglietto non forato',
      '末班导览旗被取走。领旗人是唯一没进厅的人。|The last tour flag is gone. Only the person who stayed outside could take it.|最後の旗を持ち出せたのは入場しなかった一人だけ。|마지막 안내 깃발은 입장하지 않은 한 사람만 가져갈 수 있어요.|Seule la personne restée dehors a pu prendre le dernier drapeau.|Nur wer draußen blieb, konnte die letzte Fahne holen.|Solo quien se quedó fuera pudo llevarse la última bandera.|Só quem ficou do lado de fora pôde levar a última bandeira.|Cờ của đoàn tham quan cuối đã được lấy. Người lấy cờ là người duy nhất không vào phòng.|Son turun bayrağını alan kişi, salona girmeyen tek kişiydi.|Orang yang mengambil bendera tur terakhir adalah satu-satunya yang tidak masuk ruang pamer.|末班導覽旗被取走。領旗人是唯一沒進廳的人。|Флаг последней экскурсии забрал тот единственный, кто не вошёл в зал.|Chi ha ritirato la bandiera dell’ultima visita è l’unica persona che non è entrata in sala.',
      '导览旗取走|Flag collected|旗を取る|깃발 수령|Retrait du drapeau|Fahne abgeholt|Retiran la bandera|Retirada da bandeira|Nhận cờ đoàn|Tur bayrağı alındı|Bendera tur diambil|導覽旗取走|Флаг забрали|Bandiera ritirata',
      '正厅关门|Main hall closes|本館閉館|본관 폐관|Fermeture du hall|Saal schließt|Cierra la sala|Salão fecha|Đóng sảnh chính|Ana salon kapandı|Aula utama ditutup|正廳關門|Главный зал закрыт|Sala principale chiusa',
      '投影结束|Projection ends|上映終了|상영 종료|Fin de projection|Film endet|Fin de proyección|Fim da projeção|Kết thúc buổi chiếu|Gösterim bitti|Pemutaran selesai|投影結束|Показ окончен|Proiezione finita',
      '旗在街口摇晃。最后一队客人是看完夜展才下班的工作人员。|The flag waved outside. The last tour was for the crew coming off shift.|通りで旗が揺れる。最後のツアーは仕事を終えたスタッフのためだった。|거리에서 깃발이 펄럭여요. 마지막 관람객은 근무를 마친 직원들이었어요.|Le drapeau flotte dehors. Dernière visite pour l’équipe en fin de service.|Die Fahne weht draußen. Die letzte Führung gilt dem Team nach Feierabend.|La bandera ondea fuera. La última visita era para el personal que salía de trabajar.|A bandeira tremula na rua. A última visita era para a equipe no fim do turno.|Cờ phấp phới đầu phố. Đoàn cuối là nhân viên xem triển lãm đêm trước khi tan ca.|Bayrak sokağın başında dalgalandı. Son ziyaretçiler, vardiya sonunda sergiyi gezen çalışanlardı.|Bendera berkibar di ujung jalan. Rombongan terakhir adalah para petugas yang berkeliling sebelum pulang kerja.|旗在街口搖晃。最後一隊客人是看完夜展才下班的工作人員。|Флаг колыхался у входа на улицу. Последними гостями стали сами сотрудники, заглянувшие на выставку перед уходом домой.|La bandiera sventolava all’angolo. L’ultimo gruppo era il personale che visitava la mostra prima di tornare a casa.'
    ],[
      '午夜接力|Midnight relay|真夜中のリレー|자정의 바통|Relais de minuit|Mitternachtsstaffel|Relevo de medianoche|Revezamento da meia-noite|Tiếp sức nửa đêm|Gece yarısı nöbeti|Pergantian tengah malam|午夜接力|Полуночная смена|Il turno di mezzanotte',
      '展灯由三人轮流看管。谁在熄灯时把灯搬回钟楼？|Three take turns. Who returned the lantern to the tower at lights out?|三人で交代。消灯の瞬間に灯りを時計塔へ返したのは誰？|셋이 교대해요. 소등 순간 등을 탑에 돌려준 사람은 누구죠?|Trois personnes se relaient. Qui a rendu la lampe à la tour à l’extinction ?|Drei wechseln sich ab. Wer brachte beim Erlöschen die Laterne zum Turm?|Tres se turnan. ¿Quién devolvió la lámpara a la torre al apagarse?|Três se revezam. Quem devolveu a lanterna à torre quando ela apagou?|Ba người thay phiên trông đèn triển lãm. Ai đưa đèn về tháp đồng hồ lúc đèn tắt?|Sergi lambasına üç kişi sırayla bakıyor. Lamba söndüğünde onu saat kulesine kim geri götürdü?|Tiga orang bergantian menjaga lampu pameran. Siapa yang membawanya kembali ke menara jam saat lampu padam?|展燈由三人輪流看管。誰在熄燈時把燈搬回鐘樓？|Трое по очереди следят за фонарём выставки. Кто унёс его в часовую башню, когда свет погас?|Tre persone sorvegliano a turno la lampada. Chi l’ha riportata alla torre dell’orologio quando si è spenta?',
      '展灯熄灭|Lantern goes out|展示灯消灯|전시등 소등|Extinction de la lampe|Laterne erlischt|Se apaga la lámpara|Lanterna apaga|Đèn triển lãm tắt|Sergi lambası söndü|Lampu pameran padam|展燈熄滅|Фонарь погас|Lampada spenta',
      '末班车到站|Last bus arrives|最終バス到着|막차 도착|Arrivée du dernier bus|Letzter Bus kommt|Llega el último bus|Último ônibus chega|Chuyến cuối đến|Son araç geldi|Angkutan terakhir tiba|末班車到站|Прибытие последнего рейса|Arrivo ultima corsa',
      '温室闭馆|Glasshouse closes|温室閉館|온실 폐관|Fermeture de la serre|Glashaus schließt|Cierra el invernadero|Estufa fecha|Nhà kính đóng cửa|Sera kapandı|Rumah kaca ditutup|溫室閉館|Закрытие теплицы|Serra chiusa',
      '钟楼里亮起一颗星。守钟人把那封请柬剪成了灯罩，窗上正好映出整条街。|A star lit the tower. The keeper had cut the first invitation into a shade that projected the whole street.|時計塔に一番星。時計守が招待状で作ったランプシェードが街を映す。|탑에 별이 떴어요. 첫 초대장으로 만든 갓이 온 거리를 창에 비췄어요.|Une étoile dans la tour. Le gardien a découpé le premier carton en abat-jour qui projette toute la rue.|Ein Stern im Turm. Der Schirm aus der ersten Einladung wirft die ganze Straße ans Fenster.|Brilla una estrella en la torre. La primera invitación, hecha pantalla de lámpara, proyecta toda la calle.|Uma estrela na torre. A primeira carta virou uma cúpula de luz que projeta a rua inteira.|Một ngôi sao sáng trong tháp đồng hồ. Người giữ tháp cắt thiệp mời thành chụp đèn, cả con phố in lên cửa sổ.|Saat kulesinde bir yıldız yandı. Bekçi davetiyeyi kesip abajur yaptı. Bütün sokak pencereye yansıdı.|Bintang menyala di menara jam. Penjaga menggunting undangan menjadi kap lampu. Seluruh jalan terpantul di jendela.|鐘樓裡亮起一顆星。守鍾人把那封請柬剪成了燈罩，窗上正好映出整條街。|В часовой башне зажглась звезда. Смотритель вырезал из приглашения абажур, а в окне отразилась вся улица.|Una stella si è accesa nella torre. Il custode ha ritagliato un paralume dall’invito e sulla finestra si è riflessa l’intera strada.'
    ]
  ].map(file=>file.map(tr));
  const terms = {
    seal:'蜡封倒影|Seal reflection|封印の反射|밀랍 반사상|Reflet du sceau|Siegelbild|Reflejo del sello|Reflexo do selo|Bóng dấu sáp|Mum mührün yansıması|Pantulan segel lilin|蠟封倒影|Отражение печати|Riflesso del sigillo',
    stamps:'个人印章|Personal stamps|各自の印|개인 도장|Sceaux personnels|Eigene Stempel|Sellos personales|Selos pessoais|Con dấu cá nhân|Kişisel mühürler|Cap pribadi|個人印章|Личные печати|Sigilli personali',
    photo:'现场照片|Scene photo|現場写真|현장 사진|Photo des lieux|Tatortfoto|Foto del lugar|Foto do local|Ảnh hiện trường|Olay yeri fotoğrafı|Foto lokasi|現場照片|Фото с места|Foto della scena',
    badges:'袖章登记|Armbands|腕章台帳|완장 명단|Brassards|Armbinden|Brazaletes|Braçadeiras|Danh sách băng tay|Kol bandı listesi|Daftar ban lengan|袖章登記|Список повязок|Registro delle fasce',
    marks:'挂星人的袖章带这两种图案|The star hanger’s band has both marks|星を掛けた人の腕章にはこの二つ|별을 단 사람의 완장에는 이 두 무늬|Le brassard de la personne qui a accroché l’étoile porte ces deux signes|Beide Zeichen auf der Binde beim Aufhängen|Ambas marcas en el brazalete de quien colgó la estrella|As duas marcas na braçadeira de quem pendurou a estrela|Băng tay người treo sao có cả hai hình|Yıldızı asanın kol bandında iki işaret de var|Ban lengan pemasang bintang memuat kedua tanda|掛星人的袖章帶這兩種圖案|На повязке того, кто повесил звезду, оба знака|La fascia di chi ha appeso la stella ha entrambi i segni',
    scale:'台秤|Scales|台ばかり|저울|Balance|Waage|Balanza|Balança|Cân bàn|Terazi|Timbangan|檯秤|Весы|Bilancia',
    gross:'整盆 / 空盆|Full / empty pot|鉢全体 / 空鉢|전체 / 빈 화분|Pot plein / vide|Topf voll / leer|Maceta llena / vacía|Vaso cheio / vazio|Chậu đủ / chậu rỗng|Dolu / boş saksı|Pot penuh / kosong|整盆 / 空盆|Полный / пустой горшок|Vaso pieno / vuoto',
    net:'各自带走的净重|Net load per person|各自の正味重量|각자 옮긴 순무게|Charge nette de chacun|Nettolast pro Person|Carga neta por persona|Carga líquida por pessoa|Khối lượng tịnh mỗi người mang|Kişi başına net yük|Berat bersih tiap orang|各自帶走的淨重|Вес груза без горшка|Carico netto per persona',
    ticket:'取件联|Claim slip|引換票|교환권|Bon de retrait|Abholschein|Resguardo|Comprovante|Phiếu nhận|Teslim fişi|Bukti pengambilan|取件聯|Квитанция|Ricevuta di ritiro',
    half:'两半拼合，每列恰有一个实心圆|Pair the halves. Exactly one filled dot per column|重ねて各列に穴 ● が一つ|겹치면 칸마다 구멍 ● 하나|Superposez les moitiés. Un seul trou ● par colonne|Zusammen genau ein Loch ● pro Spalte|Al superponer, un solo agujero ● por columna|Ao sobrepor, um só furo ● por coluna|Ghép hai nửa, mỗi cột đúng một chấm đặc|İki yarıyı birleştir. Her sütunda tek dolu nokta olmalı|Gabungkan kedua bagian. Tiap kolom tepat satu titik penuh|兩半拼合，每列恰有一個實心圓|Совместите половинки. В каждом столбце ровно одна закрашенная точка|Unisci le due metà. Ogni colonna deve avere un solo punto pieno',
    stub:'个人票根|Ticket stubs|半券|표 조각|Talons|Abrisse|Talones|Canhotos|Cuống vé cá nhân|Bilet koçanları|Potongan tiket|個人票根|Корешки квитанций|Matrici dei biglietti',
    shifts:'投影灯值班表|Projector shifts|映写当番|영사기 근무표|Service de projection|Projektordienst|Turnos del proyector|Turnos do projetor|Ca trực máy chiếu|Projektör nöbetleri|Jadwal petugas proyektor|投影燈值班表|Дежурства у прожектора|Turni al proiettore',
    tread:'轮印|Tracks|車輪跡|바퀴 자국|Traces|Radspur|Huellas|Rastro|Vệt bánh xe|Tekerlek izleri|Jejak roda|輪印|Следы колёс|Tracce di ruote',
    dist:'载种车全程 / 车轮整圈数|Seed cart distance / full wheel turns|種の台車の距離 / 車輪の回転数|수레 이동 거리 / 바퀴 회전 수|Trajet du chariot / tours de roue|Weg des Samenwagens / Radumdrehungen|Trayecto del carro / vueltas de rueda|Trajeto do carrinho / voltas da roda|Đường xe đi / số vòng bánh xe|Arabanın yolu / tam tur sayısı|Jarak gerobak / putaran penuh roda|載種車全程 / 車輪整圈數|Путь тележки / полные обороты колеса|Distanza del carrello / giri completi',
    rim:'各车轮周长|Wheel circumferences|車輪の円周|바퀴 둘레|Circonférences|Radumfänge|Circunferencias|Circunferências|Chu vi mỗi bánh xe|Tekerlek çevreleri|Keliling roda|各車輪周長|Длина окружности колёс|Circonferenze delle ruote',
    seat:'收牌人的位置，从照片左侧数|Collector’s place from the left in the photo|回収者は写真の左から|회수자는 사진 왼쪽부터|Place de la personne qui ramasse, depuis la gauche de la photo|Platz der sammelnden Person von links im Foto|Lugar de quien recoge desde la izquierda de la foto|Posição de quem recolhe a partir da esquerda da foto|Vị trí người thu thẻ, đếm từ trái ảnh|Kartları toplayanın fotoğrafta soldan yeri|Posisi pengambil kartu dari kiri foto|收牌人的位置，從照片左側數|Место собравшего таблички слева на фото|Posto di chi ritira, da sinistra nella foto',
    plan:'座次图|Seating plan|座席表|좌석표|Plan de table|Sitzplan|Plano de mesa|Mapa de lugares|Sơ đồ chỗ ngồi|Oturma planı|Denah tempat duduk|座次圖|Схема мест|Pianta dei posti',
    side:'从背后看座次，从左到右|Seats from behind, left to right|背後から左→右|뒤에서 왼쪽부터|De dos, de gauche à droite|Von hinten, links nach rechts|Desde atrás, de izquierda a derecha|Por trás, da esquerda para a direita|Nhìn từ sau, từ trái sang phải|Arkadan bakınca soldan sağa|Dari belakang, kiri ke kanan|從背後看座次，從左到右|Вид сзади, слева направо|Da dietro, da sinistra a destra',
    gate:'入场验票|Entry log|入場記録|입장 기록|Contrôle|Einlass|Control|Portaria|Sổ soát vé|Giriş kaydı|Catatan masuk|入場驗票|Проверка билетов|Controllo ingressi',
    punch:'两个入场号|Both admitted numbers|入場した二番号|입장한 두 번호|Deux numéros admis|Beide Einlassnummern|Números admitidos|Números admitidos|Hai số vé đã vào|Giriş yapan iki bilet numarası|Dua nomor tiket yang masuk|兩個入場號|Два номера вошедших|Numeri dei due ingressi',
    pass:'个人票号|Ticket numbers|本人の券番号|개인 표 번호|Billets|Kartennummern|Entradas|Ingressos|Số vé|Bilet numaraları|Nomor tiket|個人票號|Номера билетов|Numeri di biglietti',
    relay:'展灯交接簿|Lantern rota|展示灯当番|전시등 교대표|Relais de la lampe|Laternendienst|Relevos de la lámpara|Turnos da lanterna|Sổ trực đèn triển lãm|Sergi lambası nöbeti|Jadwal penjaga lampu|展燈交接簿|Дежурства у фонаря|Turni alla lampada',
    cycle:'起始时间，每隔 4 分钟换一人，循环|Start. Change every 4 minutes and repeat|開始。4分で交代、繰り返す|시작. 4분마다 교대, 반복|Début. Changement toutes les 4 min en boucle|Beginn. Alle 4 Minuten wechseln, dann von vorn|Inicio. Rotar cada 4 min en bucle|Início. Rodízio a cada 4 min em ciclo|Giờ bắt đầu. Đổi người mỗi 4 phút rồi lặp lại|Başlangıç saati. Her 4 dakikada bir sırayla değişir|Waktu mulai. Bergiliran setiap 4 menit lalu ulangi|起始時間，每隔 4 分鐘換一人，迴圈|Время начала. Смена каждые 4 минуты по кругу|Ora di inizio. Cambio ogni 4 minuti a rotazione',
    old:'昨日存根|Yesterday’s copy|昨日の控え|어제 기록|Copie d’hier|Beleg von gestern|Copia de ayer|Cópia de ontem|Bản sao hôm qua|Dün\'ün kopyası|Salinan kemarin|昨日存根|Вчерашний экземпляр|La copia di ieri',
    other:'门卫排班|Gate shifts|門番当番|입구 근무|Service de garde|Tordienst|Turnos de portería|Turnos da portaria|Ca trực cổng|Kapı nöbetleri|Jadwal penjaga pintu|門衛排班|Дежурства на входе|Turni all’ingresso',
    fast:'快 {n} 分钟|{n} min fast|{n}分進み|{n}분 빠름|avance de {n} min|{n} Min. vor|adelanta {n} min|{n} min adiantado|Đồng hồ nhanh {n} phút|Saat {n} dakika ileri|Jam maju {n} menit|快 {n} 分鐘|Часы спешат на {n} мин|Orologio avanti di {n} min',
    slow:'慢 {n} 分钟|{n} min slow|{n}分遅れ|{n}분 느림|retard de {n} min|{n} Min. nach|atrasa {n} min|{n} min atrasado|Đồng hồ chậm {n} phút|Saat {n} dakika geri|Jam terlambat {n} menit|慢 {n} 分鐘|Часы отстают на {n} мин|Orologio indietro di {n} min',
    record:'记录|Log|記録|기록|Relevé|Protokoll|Registro|Registro|Báo cáo|Kayıt|Catatan|記錄|Лог|Registrazione',
    exact:'标准时|Real time|正確な時刻|표준시|Heure exacte|Echte Zeit|Hora real|Hora real|Giờ chuẩn|Doğru saat|Waktu standar|標準時|Точное время|Ora esatta',
    who:'经手人|Handled by|担当|담당자|Responsable|Verantwortlich|Responsable|Responsável|Người phụ trách|Sorumlu kişi|Penanggung jawab|經手人|Ответственный|Responsabile',
    reported:'我记得是|I remember|確か|제가 기억하기론|De mémoire|Ich denke|Recuerdo|Eu lembro|Tôi nhớ|Hatırladım|Aku ingat|我記得是|Я помню|Io ricordo',
    reason0:'倒过来读印记，再查印章。|Read the reflection backwards and match the stamp.|反射を逆に読んで印を照合。|거꾸로 읽어 도장을 대조해요.|Inversez le reflet et comparez les sceaux.|Spiegelbild umkehren und Stempel abgleichen.|Invierte el reflejo y compara sellos.|Inverta o reflexo e confira os selos.|Đọc ngược bóng phản chiếu rồi tìm con dấu khớp.|Yansımayı tersten oku ve mührü bul.|Baca pantulan secara terbalik dan cocokkan capnya.|倒過來讀印記，再查印章。|Прочтите отражение в обратном порядке и найдите печать.|Leggi il riflesso al contrario e confrontalo con i sigilli.',
    reason1:'找同时带两个图案的袖章。|Only one band bears both marks.|両方の印がある腕章を探す。|두 무늬가 모두 있는 완장을 찾아요.|Un seul brassard porte les deux signes.|Nur eine Binde trägt beide Zeichen.|Solo un brazalete lleva ambas marcas.|Uma braçadeira tem as duas marcas.|Chỉ một băng tay có cả hai dấu.|İki işaret de yalnızca bir kol bandında var.|Hanya satu ban lengan memuat kedua tanda.|找同時帶兩個圖案的袖章。|Только на одной повязке есть оба знака.|Una sola fascia ha entrambi i segni.',
    reason2:'只算花苗和土，别把容器算进去。|Weigh only the plant and soil, excluding the pot.|鉢を除き、苗と土だけを量る。|화분은 빼고 모종과 흙만 재요.|Pesez la terre et le plant sans le pot.|Nur Erde und Pflanze wiegen, ohne Topf.|Pesa la planta y tierra sin la maceta.|Pese só a muda e a terra, sem o vaso.|Chỉ tính cây và đất, trừ khối lượng chậu.|Yalnızca fideyi ve toprağı hesapla. Saksıyı çıkar.|Hitung bibit dan tanah saja. Kurangi berat pot.|只算花苗和土，別把容器算進去。|Учтите только саженец и землю, вычтите вес горшка.|Conta solo la piantina e la terra, sottrai il peso del vaso.',
    reason3:'逐列比对，孔不能重叠，也不能缺。|Check each column for gaps or overlapping holes.|列ごとに重なりも空白もないか確認。|열마다 겹치거나 빠진 구멍을 확인해요.|Vérifiez chaque colonne, sans vide ni doublon.|Pro Spalte weder Lücke noch doppeltes Loch.|Revisa cada columna, sin huecos ni doble agujero.|Confira as colunas sem lacunas nem furos duplos.|Mỗi cột phải có đúng một chấm đặc.|Her sütunda tam bir dolu nokta olmalı.|Setiap kolom harus memiliki tepat satu titik penuh.|逐列比對，孔不能重疊，也不能缺。|В каждом столбце нужна ровно одна закрашенная точка.|Ogni colonna deve avere esattamente un punto pieno.',
    reason4:'用校准后的移灯时间查值班区间。|Match the corrected move time to a projector shift.|移動時刻を直して映写当番を調べる。|이동 시각을 바로잡아 근무표와 맞춰요.|Corrigez l’heure du déplacement et vérifiez le service.|Korrigierte Zeit mit dem Projektordienst abgleichen.|Corrige la hora del traslado y busca el turno.|Corrija a hora da mudança e veja o turno.|Chỉnh giờ chuyển đèn rồi tra ca trực.|Projektörün taşınma saatini düzeltip nöbeti bul.|Koreksi waktu perpindahan proyektor lalu periksa jadwal.|用校準後的移燈時間查值班區間。|Сверьте время переноса прожектора с поправкой и график дежурств.|Correggi l’ora dello spostamento e cerca il turno corrispondente.',
    reason5:'轮子转一圈走多远？|How far does one turn take the cart?|一回転で進む距離は？|한 바퀴에 얼마나 가죠?|Quelle distance en un tour ?|Wie weit reicht eine Radumdrehung?|¿Qué distancia recorre una vuelta?|Quanto anda em uma volta?|Bánh xe lăn một vòng đi được bao xa?|Bir tam turda araba ne kadar yol alır?|Berapa jarak tempuh dalam satu putaran roda?|輪子轉一圈走多遠？|Сколько проезжает тележка за оборот колеса?|Quanta strada fa il carrello in un giro di ruota?',
    reason6:'面对面时，左右会互换。|Opposite viewpoints swap left and right.|向かい合うと左右が逆。|마주 보면 좌우가 바뀌어요.|Face à face, les côtés s’inversent.|Gegenüber sind links und rechts vertauscht.|De frente se invierten los lados.|De frente os lados se invertem.|Nhìn từ phía đối diện, trái phải đổi chỗ.|Karşıdan bakınca sağ ve sol yer değiştirir.|Dari arah berlawanan, kiri dan kanan bertukar.|面對面時，左右會互換。|При взгляде с другой стороны лево и право меняются местами.|Dalla parte opposta, destra e sinistra si invertono.',
    reason7:'划掉已进厅的两个票号。|Cross out both numbers that went in.|入場済みの二番号を消す。|입장한 두 번호를 지워요.|Rayez les deux billets contrôlés.|Beide eingelassenen Nummern streichen.|Tacha los dos números que entraron.|Risque os dois números que entraram.|Gạch hai số vé đã vào sảnh.|İçeri giren iki bilet numarasını ele.|Coret dua nomor tiket yang sudah masuk.|劃掉已進廳的兩個票號。|Вычеркните два номера тех, кто вошёл в зал.|Elimina i due numeri di chi è entrato.',
    reason8:'从起始时刻到实际熄灯，每过四分钟向后移一位，末位接首位。|From the start to actual lights out, advance once per full four minutes, wrapping around.|開始から実際の消灯まで満4分ごとに一人進み、最後は先頭へ。|시작부터 실제 소등까지 4분마다 한 칸씩, 끝에서 처음으로 가요.|Du début à l’extinction réelle, avancez en boucle d’un rang par tranche de quatre minutes.|Vom Start bis zum echten Erlöschen alle vier Minuten im Kreis weiterrücken.|Desde el inicio al apagado real avanza en círculo cada cuatro minutos completos.|Do início até apagar de fato, avance em círculo a cada quatro minutos completos.|Từ giờ bắt đầu đến giờ tắt đèn thực tế, cứ đủ bốn phút chuyển một người, hết danh sách quay lại đầu.|Başlangıçtan lambanın gerçekten söndüğü ana kadar her dört tam dakikada sıradaki kişiye geç. Sondan sonra başa dön.|Dari waktu mulai hingga lampu benar-benar padam, maju satu orang tiap empat menit penuh. Setelah yang terakhir, kembali ke awal.|從起始時刻到實際熄燈，每過四分鐘向後移一位，末位接首位。|До фактического выключения фонаря отсчитывайте от начала по четыре полные минуты на человека. После последнего вернитесь к первому.|Conta un cambio per ogni intervallo completo di quattro minuti dall’inizio allo spegnimento effettivo. Dopo l’ultimo riparti dal primo.'
  };
  for (const key of Object.keys(terms)) terms[key] = tr(terms[key]);
  const initialSeeds = [85,291,871,401,456,218,727,820,909];
  const hours = [7,9,11,14,16,17,19,21,23];
  const icons = ['piece','star','plant','camera','lamp','flower','ticket','flag','lamp'];
  const range = [0,1,2];
  const fmt = m => [Math.floor(m/60), m%60].map(v=>String(v).padStart(2,'0')).join(':');
  const mod = (n,len=3)=>(n%len+len)%len;
  // Only facts are generated. The solutions follow from the same records we print.
  function make(seed, kind) {
    let x = seed;
    const roll = n => {
      x = (Math.imul(x,1664525)+1013904223) >>> 0;
      return Math.floor(x/4294967296*n);
    };
    const mix = items => {
      const a = items.slice();
      for (let i=a.length-1;i;i--) {
        const j=roll(i+1);
        [a[i],a[j]]=[a[j],a[i]];
      }
      return a;
    };
    if (kind == null) kind=roll(files.length);
    const venue = kind%3, base=hours[kind]*60+(kind===8 ? 31 : 0);
    const times=mix([6+roll(4),12+roll(4),19+roll(4)]).map(n=>base+n);
    const watch = mix(range);
    const offsets=range.map(i=>kind<3 || (kind<6 && i!==0) ? 0 : (1+roll(4))*(roll(2)?1:-1));
    const accurate=roll(3);
    const claims=watch.map((event,w)=>times[event]+(w===accurate?0:(offsets[event]||1+roll(4))));
    const slots=mix([0,1,2,3,4,5]);
    const indexOf = id=>slots.indexOf(id);
    const pairs=watch.flatMap((event,w)=>w===accurate?[]:[{w,e:indexOf(event)}]);
    const order=mix(range);
    const sorted=range.slice().sort((a,b)=>times[a]-times[b]);
    const timeline=sorted.map(n=>order.indexOf(n));
    const timed=kind===4 || kind===8;
    const proof=(timed?[0,4]:[3,4]).map(indexOf);
    let labels, keys, value, formula, desc, list, object, icon;
    const target=roll(3);
    switch(kind) {
      case 0: {
        const signs=mix(['◆','●','▲']);
        keys=[signs.join(''),signs.slice().reverse().join(''),[signs[1],signs[0],signs[2]].join('')];
        value=keys[target];
        formula=Array.from(value).reverse().join('');
        desc='seal'; list='stamps'; icon='wax'; break;
      }
      case 1: {
        const signs=mix(['▲','●','■','◆']);
        keys=range.map(i=>signs[i]+signs[(i+1)%3]+signs[3]);
        value=keys[target];
        formula=value[1]+' + '+value[0];
        desc='marks'; list='badges'; icon='star'; break;
      }
      case 2: {
        const net=120+roll(30)*5, tare=45+roll(10)*5;
        keys=[net,net+tare,net-tare].map(n=>n+' g');
        value=keys[0]; formula=(net+tare)+' g / '+tare+' g';
        desc='gross'; list='net'; icon='scale'; break;
      }
      case 3: {
        const dots=mix(['●','○','●','○','○']);
        const invert=a=>a.map(c=>c==='○'?'●':'○');
        value=dots.join('');
        keys=[value,invert(dots).join(''),invert(dots.slice(0,2)).concat(dots.slice(2)).join('')];
        formula=keys[1]; desc='half'; list='stub'; icon='ticket'; break;
      }
      case 4: {
        keys=[0,11,17].map((m,i)=>fmt(base+m)+'–'+fmt(base+[10,16,29][i]));
        value=keys[sorted.indexOf(0)]; list='shifts'; break;
      }
      case 5: {
        const rim=80+roll(9)*5, count=4+roll(5);
        keys=[rim,rim-10,rim+15].map(n=>n+' cm');
        value=keys[0]; formula=(rim*count/100).toFixed(2)+' m / '+count;
        desc='dist'; list='rim'; icon='wheel'; break;
      }
      case 6: {
        keys=['①','②','③']; value=keys[2-target]; formula=keys[target];
        desc='seat'; list='side'; icon='camera'; break;
      }
      case 7: {
        const n=roll(9)+1;
        keys=[n*10+1,n+10*(n%9+1),n*10+4].map((x,i)=>'#'+x+'-'+(i+1));
        value=keys[target]; formula=keys.filter(v=>v!==value).join(' + ');
        desc='punch'; list='pass'; icon='ticket'; break;
      }
      case 8: {
        keys=['①','②','③']; value=keys[Math.floor((times[0]-base)/4)%3]; list='cycle'; break;
      }
    }
    labels=mix(keys);
    const actor=labels.indexOf(value), options=mix(keys);
    const answer=options.indexOf(value);
    const d={id:'night-'+kind,kind,venue,seed,art:'desk',actor,pairs,proof,options,answer,order:timeline,
      icons:slots.map(i=>[icons[kind],'clock','bell',icon||'ticket','book',timed?'book':'ticket'][i]),
      // A neutral list of the observations for verification, without answer indices.
      facts:{times,claims,watch,offsets,slots,base,labels,formula,order}};
    const pages=languages.map((lang,l)=>{
      const old=stories[lang][venue], T=k=>terms[k][l], data={};
      const [title,brief,...events]=files[kind].map(columns=>columns[l]);
      data.title=title; data.brief=brief; data.location=old[2].split(' · ')[0]+' · '+fmt(base+28);
      data.ending=events[3];
      const names=range.map(w=>old[3+3*w]);
      const roster=arr=> {
        const ids=range.slice();
        if(kind===6 || kind===8) ids.sort((a,b)=>arr[a].localeCompare(arr[b]));
        return ids.map(i=>names[i]+'  '+arr[i]).join('   /   ');
      };
      range.forEach(i=>{
        data['n'+i]=names[i]; data['r'+i]=old[4+3*i];
        data['w'+i]=events[watch[i]]+' · '+T('reported')+' '+fmt(claims[i]);
        data['s'+i]=events[order[i]];
      });
      const clock=i=>fmt(times[i]+offsets[i])+' · '+(offsets[i] ? T(offsets[i]>0?'fast':'slow').replace('{n}',Math.abs(offsets[i])) : T('exact'));
      const extra=timed ? T('other') : T('old');
      const clues=range.map(i=>[events[i],T('record')+'  '+clock(i)]);
      clues.push(timed?[T('old'),T(list)+' · '+roster(labels.slice(1).concat(labels[0]))]:
        [T(['seal','photo','scale','ticket','','tread','photo','gate'][kind]),(desc==='seal'?'':T(desc)+' · ')+formula],
        [T(kind===6?'plan':kind===8?'relay':list), (kind===6?T(list)+' · ':kind===8?fmt(base)+' · '+T(list)+' · ':'')+roster(labels)],
        [extra,(timed?'':T(list)+' · ')+roster(timed?['①','②','③']:labels.slice(2).concat(labels.slice(0,2)))]);
      slots.forEach((id,i)=>{[data['e'+i],data['d'+i]]=clues[id];});
      pairs.forEach(({w,e},i)=>{
        const event=slots[e];
        data['x'+i]=events[event]+' · '+fmt(claims[w])+' ≠ '+fmt(times[event])+' ('+clock(event)+')';
      });
      data.rule=T('reason'+kind);
      data.detail=[formula||fmt(times[0]),value,T('who')+' · '+names[actor]].join(' → ');
      data.stamps=order.map(e=>fmt(times[e]));
      return data;
    });
    return {d,pages};
  }
  function install(index,seed,kind) {
    const {d,pages}=make(seed,kind);
    definitions[index]=d;
    languages.forEach((lang,i)=>{
      const page=pages[i];
      stories[lang][index]=fields.map(k=>page[k]);
    });
    return pages;
  }
  const additions=initialSeeds.map((seed,k)=>install(k+3,seed,k));
  function deal(seed) {
    const pages=install(12,seed);
    const messages={};
    languages.forEach((lang,l)=>{
      messages[lang]={};
      stories[lang].forEach((row,i)=>{
        fields.forEach((k,j)=>messages[lang][i+'.'+k]=row[j]);
        if(i<3) return;
        const page=i===12?pages[l]:additions[i-3][l];
        for(const k of ['rule','detail']) messages[lang][i+'.'+k]=page[k];
        page.stamps.forEach((v,j)=>messages[lang][i+'.time'+j]=v);
      });
    });
    BooplandI18n.register('detectiveCase',messages);
  }
  Object.assign(DetectiveCases,{make,deal});
})();
