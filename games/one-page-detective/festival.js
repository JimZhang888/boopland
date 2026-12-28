// The neighbourhood exhibition. Columns always follow the site's language order.
(() => {
  'use strict';
  const languages = ['zh-CN','en','ja','ko','fr','de','es','pt-BR', "vi", "tr", "id", "zh-TW", "ru", "it"];
  const {stories, definitions, fields} = DetectiveCases;
  // Close two gaps in the early files without changing their identities or solution keys.
  const clarifications=[
    '全程只有同一人经手。|One person handled it throughout.|扱ったのは終始一人。|한 명이 내내 다뤘어요.|Une seule personne l’a manipulée.|Nur eine Person handhabte ihn.|Solo la manipuló una persona.|Uma só pessoa a manuseou.|Một người xử lý nó suốt.|Tek bir kişi bütünüyle kontrol etti.|Satu orang yang menanganinya.|全程只有同一人經手。|Все это время с ним работал один человек.|Una persona ha gestito tutto.',
    '14:00 至 14:10 连拍，画一直端正。|Frames from 14:00 through 14:10 show it straight throughout.|14:00〜14:10の連写でもずっと水平。|14:00~14:10 연속 사진에서도 계속 반듯해요.|Cadre droit sur toute la série de 14:00 à 14:10.|Durchgehend gerade in der Serie 14:00–14:10.|Recto en toda la secuencia de 14:00 a 14:10.|Reto em toda a sequência de 14:00 a 14:10.|Các khung từ 14:00 đến 14:10 cho thấy nó thẳng hàng.|14:00\'den 14:10\'a kadarki çerçeveler, tümünü doğrudan gösteriyor.|Frame dari 14:00 sampai 14:10 menunjukkannya lurus sepanjang.|14:00 至 14:10 連拍，畫一直端正。|Фрагменты с 14:00 до 14:10 показывают его прямо на протяжении всего фильма.|I fotogrammi dalle 14:00 alle 14:10 lo mostrano dritto per tutto.',
    '记录还注明当时只有签名人在场，使用了这把刷子。|Only the signer was present and used this brush, per the log.|記録では署名者だけが在室し、そのブラシを使用。|기록상 서명자 혼자 있었고 이 솔을 썼어요.|Le registre confirme que seule la personne signataire était là et utilisait cette brosse.|Laut Protokoll war nur die unterzeichnende Person dort und benutzte diese Bürste.|Solo quien firmó estaba presente y usó ese cepillo según el registro.|Só quem assinou estava lá e usou essa escova, segundo o registro.|Chỉ có người ký tên là có mặt và dùng cái cọ này, theo bản ghi chép.|Sadece imzacı oradaydı ve bu fırçayı kullandı, bu da kayıtlara göre.|Hanya penandatangan yang hadir dan menggunakan sikat ini, menurut log.|記錄還註明當時只有簽名人在場，使用了這把刷子。|Только подписавший присутствовал и использовал эту кисть, согласно журналу.|Solo il firmatario era presente e ha usato questo pennello, per il log.'
  ];
  languages.forEach((lang,i)=>{
    [[0,'d1'],[1,'d0'],[1,'d1']].forEach(([id,key],j)=>stories[lang][id][fields.indexOf(key)]+=' '+clarifications[j].split('|')[i]);
  });
  const tr = row => row.split('|');
  // title, question, three independent events, and the epilogue found inside the parcel.
  const files = [
    [
      '镜里的邮戳|The mirrored seal|鏡の消印|거울 속 우표|Le sceau du miroir|Der Spiegelstempel|El sello del espejo|O selo no espelho|Đầu ấn gương|Aynalı mühür|Stempel cermin|鏡裡的郵戳|Зеркальная печать|Il sigillo specchiato',
      '夜展首封请柬寄出了。玻璃里映着谁的印章？|The first invitation is in the mail. Whose stamp is reflected in the glass?|夜展の招待状が出された。ガラスに映る印は誰のもの？|첫 초대장을 보냈어요. 유리에 비친 도장은 누구 거죠?|La première invitation est partie. Quel sceau se reflète dans la vitre ?|Die erste Einladung ist unterwegs. Wessen Stempel spiegelt sich im Glas?|Salió la primera invitación. ¿De quién es el sello reflejado en el cristal?|Saiu o primeiro convite. De quem é o selo refletido no vidro?|Đây là lời mời đầu tiên. Dấu ấn của ai phản chiếu trong ly?|İlk davet mektupta. Camda kimin damgası yansımış?|Undangan pertama ada di surat. Siapa stempel yang terpancar di kaca?|夜展首封請柬寄出了。玻璃裡映著誰的印章？|Первое приглашение уже в почте. Чья печать отражается в стекле?|Il primo invito è nella posta. Di chi è il timbro riflesso nel bicchiere?',
      '请柬投入邮筒|Invitation posted|投函|초대장 발송|Envoi du carton|Einwurf der Karte|Envío de la tarjeta|Envio do convite|Gửi lời mời|Davet gönderildi|Undangan dikirim|請柬投入郵筒|Приглашение отправлено|Invito pubblicato',
      '咖啡店开门|Café opens|開店|카페 개점|Ouverture du café|Café öffnet|Abre el café|Abertura do café|Cà phê mở cửa|Kahvehane açılıyor|Cafe dibuka|咖啡店開門|Открытие кафе|Il caffè apre',
      '路灯熄灭|Street lights off|街灯消灯|가로등 소등|Extinction des réverbères|Straßenlicht aus|Se apagan las farolas|Postes se apagam|Tắt đèn đường đi|Sokak lambaları söndü|Lampu jalan mati|路燈熄滅|Уличные фонари выключены|Luci della strada spente',
      '信上没写街名，只画着一座旧钟楼。守钟人是第一位收到请柬的客人。|No address, just a drawing of the old tower. The clock keeper was the first guest invited.|宛名の代わりに古い時計塔の絵。最初の客は時計守だった。|주소 대신 시계탑 그림 한 장. 첫 손님은 시계지기였어요.|Pour adresse, un dessin de la tour. La première invitation allait au gardien de l’horloge.|Nur ein Bild des Turms statt einer Adresse. Die erste Einladung ging an den Turmwächter.|Solo un dibujo de la torre como dirección. El relojero fue el primer invitado.|No lugar do endereço, o desenho da torre. O relojoeiro foi o primeiro convidado.|Không có địa chỉ, chỉ là một bức vẽ của tòa tháp cũ. Người giữ đồng hồ là khách mời đầu tiên được mời.|Adres yok, sadece eski kulenin bir çizimi. Saatçi davet edilen ilk misafir oldu.|Tak ada alamat, hanya gambar menara tua. Pemegang jam adalah tamu pertama yang diundang.|信上沒寫街名，只畫著一座舊鐘樓。守鍾人是第一位收到請柬的客人。|Никакого адреса, только чертеж старой башни. Часовщик был первым гостем, которого пригласили.|Nessun indirizzo, solo un disegno della vecchia torre. Il guardiano dell\'orologio era il primo ospite invitato.'
    ],[
      '没有署名的星|The unsigned star|名もなき星|이름 없는 별|L’étoile anonyme|Stern ohne Namen|La estrella anónima|Estrela sem nome|Sao không ký hiệu|İmzasız yıldız|Bintang tak tertanda|沒有署名的星|Неподписанная звезда|La stella senza firma',
      '画框上多了一颗纸星。谁把它挂了上去？|A paper star hangs on the frame. Who put it there?|額に紙の星を飾ったのは誰？|액자에 종이별을 단 사람은 누구죠?|Qui a accroché une étoile en papier au cadre ?|Wer hat den Papierstern an den Rahmen gehängt?|¿Quién colgó la estrella de papel en el marco?|Quem pendurou a estrela de papel na moldura?|Một ngôi sao giấy treo trên khung. Ai đặt nó ở đó?|Çevreye asılı bir kağıt yıldız var. Kim koydu oraya?|Sebuah bintang kertas tergantung di bingkai. Siapa yang menaruhnya di sana?|畫框上多了一顆紙星。誰把它掛了上去？|На раме висит бумажная звезда. Кто его туда положил?|Una stella di carta è appesa alla cornice. Chi l\'ha messo lì?',
      '纸星挂起|Star hung|星を飾る|별 장식|Pose de l’étoile|Stern aufgehängt|Se cuelga la estrella|Colocação da estrela|Sao bị treo|Yıldız asıldı|Bintang tergantung|紙星掛起|Звезда повешена|Stella appesa',
      '天窗打开|Skylight opens|天窓が開く|천창 열림|Ouverture du toit|Dachfenster auf|Se abre el tragaluz|Clarabóia aberta|Đèn trời mở ra|Gökdelenin penceresi açılıyor|Skylight terbuka|天窗開啟|Открывается светильник|Il lucernario si apre',
      '合影拍摄|Group portrait taken|集合写真の撮影|단체 촬영|Photo de groupe|Gruppenbild|Foto de grupo|Foto em grupo|Chụp chân dung nhóm|Grup portre çekildi|Potret kelompok diambil|合影拍攝|Групповой портрет|Ritratto di gruppo preso',
      '纸星背面藏着盲文展签。用指尖就能读到这幅画的名字。|The star hides a Braille label. A fingertip can read the painting’s title.|裏には点字。指先で絵の題が読める。|별 뒤에 점자 표찰이 있어 손끝으로 그림 제목을 읽을 수 있어요.|Au dos, le titre du tableau se lit en braille, du bout des doigts.|Auf der Rückseite lässt sich der Bildtitel in Braille ertasten.|Al dorso se puede leer con los dedos el título en braille.|No verso, os dedos leem o título do quadro em braile.|Ngôi sao ẩn một nhãn chữ Braille. Một ngón tay có thể đọc được tiêu đề của bức tranh.|Yıldız Braille yazısı ile yazılmış bir etiketi gizliyor. Parmak uçlarıyla tablonun başlığını okuyabilirsiniz.|Bintang menyembunyikan label Braille. Dengan ujung jari bisa membaca judul lukisan.|紙星背面藏著盲文展籤。用指尖就能讀到這幅畫的名字。|Звезда скрывает надпись на языке Брайля. Кончиком пальца можно прочитать название картины.|La stella nasconde un’etichetta in Braille. Con un dito si può leggere il titolo del dipinto.'
    ],[
      '轻了一只盆|A pot too light|軽すぎる鉢|가벼워진 화분|Le pot trop léger|Der leichte Topf|La maceta ligera|O vaso leve|Một cái chảo quá nhẹ|Çok hafif bir kap|Pot terlalu ringan|輕了一隻盆|Горшок слишком легкий|Un vaso troppo leggero',
      '展台只剩空盆。谁搬走了带土的花苗？|Only an empty pot remains. Who took the seedling with its soil?|鉢は空っぽ。苗を土ごと運んだのは誰？|빈 화분만 남았어요. 흙째 모종을 옮긴 사람은 누구죠?|Il reste un pot vide. Qui a emporté le plant avec sa terre ?|Ein leerer Topf. Wer nahm den Setzling samt Erde mit?|Queda una maceta vacía. ¿Quién se llevó la planta con su tierra?|Só restou o vaso. Quem levou a muda com a terra?|Chỉ còn lại một cái bình trống. Ai đã lấy cây con cùng đất của nó?|Sadece boş bir kap kaldı. Kim toprağı ve bitkiyi aldı?|Hanya sebuah pot kosong yang tersisa. Siapa yang mengambil bibit dengan tanahnya?|展臺只剩空盆。誰搬走了帶土的花苗？|Остается только пустой горшок. Кто взял саженцы с землей?|Rimane solo un vaso vuoto. Chi ha preso la piantina con il suo terreno?',
      '花苗移走|Seedling removed|苗を運ぶ|모종 이동|Départ du plant|Setzling entfernt|Retiran la planta|Retirada da muda|Đã gỡ bỏ cây con|Bitkiler kaldırıldı|Seedling dibuang|花苗移走|Удаление саженца|Piantina rimossa',
      '水泵停止|Pump stops|ポンプ停止|펌프 정지|Arrêt de la pompe|Pumpe aus|Se para la bomba|Bomba desligada|Bơm dừng lại|Pompa durdu|Pompa berhenti|水泵停止|Остановки насоса|Arresta la pompa',
      '遮阳帘降下|Blinds lowered|日よけが下りる|차양 내림|Stores baissés|Rollo unten|Bajan las persianas|Persianas baixam|Đóng cửa|Perdeler indirildi|Blinds turun|遮陽簾降下|Жалюзи опустились|Tende abbassate',
      '花苗栽进了旧茶壶。壶嘴正好当作排水孔，这是夜展第一件活作品。|The seedling went into a teapot. The spout drains the show’s first living exhibit.|古い急須に植え替えた苗。注ぎ口が排水口になる、生きた展示だ。|묘목을 낡은 주전자에 심었어요. 주둥이로 물을 빼는 살아 있는 작품이죠.|Une vieille théière abrite le plant. Son bec draine la première œuvre vivante.|Der Setzling wächst in einer Teekanne. Durch die Tülle fließt das Wasser ab.|La planta está en una tetera. El pico sirve de desagüe para la primera obra viva.|A muda foi para um bule. O bico drena a primeira obra viva da mostra.|Cây con đã được đặt vào một cái cốc trà. Đầu phun hút nước của bộ sưu tập đầu tiên của chương trình.|Bitki çaydanlığa girdi. Bu boru, serginin ilk canlı sergisini boşaltır.|Tanaman itu masuk ke dalam teh. Penutup ini mengalirkan pameran hidup pertama pameran.|花苗栽進了舊茶壺。壺嘴正好當作排水孔，這是夜展第一件活作品。|Рассаду поместили в чайник. Стеклянный люк спускает первый живой экспонат выставки.|La piantina è andata in una teiera. Il beccuccio drena il primo esemplare vivente della mostra.'
    ],[
      '少一格的底片|The missing frame|消えた一コマ|사라진 한 컷|La vue manquante|Das fehlende Negativ|El fotograma perdido|O negativo sumido|Bức ảnh bị mất|Kayıp çerçeve|Frame yang hilang|少一格的底片|Недостающая рамка|Il quadro mancante',
      '底片被领走一张。谁拿到了相连的票根？|One negative was collected. Who holds the matching ticket stub?|ネガが一枚引き取られた。半券の持ち主は？|필름 한 컷을 찾아갔어요. 짝이 맞는 표의 주인은 누구죠?|Un négatif a été retiré. À qui appartient le talon correspondant ?|Ein Negativ wurde abgeholt. Wer hat den passenden Abriss?|Retiraron un negativo. ¿Quién tiene la otra mitad del vale?|Retiraram um negativo. Quem tem a outra metade da senha?|Một âm tính đã được thu thập. Ai có vé tương ứng?|Bir negatif toplandı. Maç biletleri kimin elinde?|Satu negatif dikumpulkan. Siapa yang memiliki tiket yang cocok?|底片被領走一張。誰拿到了相連的票根？|Был собран один негатив. Кто владеет соответствующим билетом?|Un negativo è stato raccolto. Chi possiede il biglietto corrispondente?',
      '底片取走|Negative collected|ネガの受け取り|필름 수령|Retrait du négatif|Negativ abgeholt|Retiran el negativo|Retirada do negativo|Tổng hợp âm|Negatif toplandı|Negatif dikumpulkan|底片取走|Собранные негативы|Negativo raccolto',
      '烤箱预热完成|Oven ready|予熱完了|예열 완료|Four chaud|Ofen vorgeheizt|Horno listo|Forno pronto|Lò nướng sẵn sàng|Fırın hazır|Oven siap|烤箱預熱完成|Печь готова|Forno pronto per l\'uso',
      '店招点亮|Sign lit|看板点灯|간판 켜짐|Enseigne allumée|Ladenschild an|Se ilumina el letrero|Letreiro aceso|Đèn hiệu|İmza ışıklandı|Tanda terang|店招點亮|Знак освещенный|Segno illuminato',
      '底片夹进了灯箱。灯一亮，八十年前的街角和今天的窗景重合了。|The negative slid into a light box. An eighty-year-old street corner lined up with the view outside.|ライトボックスのネガに光が差すと、八十年前の街角が窓の外と重なった。|라이트박스를 켜자 80년 전 골목이 창밖 풍경과 겹쳤어요.|Sur la boîte à lumière, la rue d’il y a 80 ans se superpose à la vue actuelle.|Im Leuchtkasten deckt sich die Straße vor 80 Jahren mit dem Blick aus dem Fenster.|En la caja de luz la calle de hace 80 años coincide con la vista actual.|Na caixa de luz, a rua de 80 anos atrás se sobrepõe à vista da janela.|Bức ảnh âm được đưa vào một hộp ánh sáng. Một góc phố 80 năm tuổi, với tầm nhìn ra ngoài.|Negatif bir ışık kutusuna kayıyordu. 80 yıllık bir sokak köşesi dışarıdaki manzarayla bir araya gelmiş.|Negatifnya terlempar ke kotak cahaya. Sebuah sudut jalan berusia 80 tahun berbaris dengan pemandangan di luar.|底片夾進了燈箱。燈一亮，八十年前的街角和今天的窗景重合了。|Негатив скользил в световой ящик. Восьмидесятилетний угол улицы, выстроенный в ряд с видом снаружи.|Il negativo scivolava in una scatola luminosa. Un angolo di strada di ottant’anni allineato con la vista esterna.'
    ],[
      '迟到的影子|The late shadow|遅れた影|늦은 그림자|L’ombre en retard|Der späte Schatten|La sombra tardía|A sombra atrasada|Bóng tối|Geç gölge|Bayangan akhir|遲到的影子|Поздняя тень|La tarda ombra',
      '有人挪动了投影灯。那一刻，只有谁在值班？|Someone moved the projector. Who was alone on duty then?|映写機が動いた。その時の当番は誰？|영사기를 옮긴 순간 혼자 근무한 사람은 누구죠?|Qui était de garde au déplacement du projecteur ?|Wer hatte Dienst, als der Projektor versetzt wurde?|¿Quién estaba de turno cuando movieron el proyector?|Quem estava de plantão quando moveram o projetor?|Có người đã di chuyển máy chiếu. Ai là người duy nhất làm nhiệm vụ?|Birileri projeksiyonu taşıdı. Kim görevde tek başınaydı o zaman?|Seseorang memindahkan projektor. Siapa yang sendirian bertugas?|有人挪動了投影燈。那一刻，只有誰在值班？|Кто-то переместил проектор. Кто тогда был один на дежурстве?|Qualcuno ha spostato il proiettore. Chi era solo in servizio allora?',
      '投影灯移位|Projector moved|映写機が動く|영사기 이동|Déplacement du projecteur|Projektor versetzt|Mueven el proyector|Mudança do projetor|Đổi vị trí|Projeksiyon taşındı|Projector dipindah|投影燈移位|Проектор перемещен|Il proiettore è stato spostato',
      '门票售罄|Tickets sold out|完売|매진|Dernier billet vendu|Ausverkauft|Se agotan las entradas|Ingressos esgotados|Vé hết rồi|Biletler tükendi|Tiket habis terjual|門票售罄|Билеты распроданы|Biglietti esauriti',
      '窗帘合拢|Curtains drawn|カーテン閉鎖|커튼 닫힘|Fermeture du rideau|Vorhang zu|Cierran las cortinas|Cortinas fecham|Băng giấy rút ra|Perdeler çekildi|Tirai ditarik|窗簾合攏|Занавес натянут|Le tende sono tirate',
      '灯移了半步。画里的树影恰好落在白墙上，给纸星长出了一截树枝。|Half a step to the left, and the tree’s shadow gave the paper star a branch to sit on.|半歩ずらすと、木の影が紙の星を支える枝になった。|반걸음 옮기니 나무 그림자가 종이별을 받치는 가지가 됐어요.|Un demi-pas et l’ombre de l’arbre offre une branche à l’étoile en papier.|Ein halber Schritt, und der Schatten eines Astes trägt den Papierstern.|Medio paso y la sombra del árbol le da una rama a la estrella de papel.|Meio passo e a sombra da árvore dá um galho à estrela de papel.|Nửa bước sang bên trái, và bóng cây cho ngôi sao giấy một cành cây để ngồi.|Yarım adım sola attım ve ağacın gölgesinde, kağıt yıldızın üzerine oturacak bir dal gördüm.|Setengah langkah ke kiri, dan bayangan pohon memberikan bintang kertas cabang untuk duduk.|燈移了半步。畫裡的樹影恰好落在白牆上，給紙星長出了一截樹枝。|Полтора шага налево, и тень дерева дала бумажной звезде ветку, на которой она могла сидеть.|Mezzo passo a sinistra, e l’ombra dell’albero diede alla stella di carta un ramo su cui sedersi.'
    ],[
      '轮印的尽头|End of the trail|車輪の行方|바퀴 자국 끝|Au bout des traces|Am Ende der Spur|El fin de las huellas|Fim do rastro|Cuối đường đi|İzlerin sonu|Akhir dari jejak|輪印的盡頭|Конец маршрута|Fine del percorso',
      '种子箱坐上了哪辆车？每人只推自己的车。|Which cart took the seeds? Each person pushes only their own.|種箱を運んだのは誰の台車？各自が自分の車を押す。|씨앗 상자를 실은 수레는 누구 거죠? 각자 자기 수레만 써요.|Quel chariot portait les graines ? Chacun pousse le sien.|Auf welchem Wagen lagen die Samen? Jeder schiebt nur den eigenen.|¿Qué carro llevó las semillas? Cada cual empuja el suyo.|Qual carrinho levou as sementes? Cada um empurra o seu.|Xe nào mang hạt giống? Mỗi người chỉ đẩy theo ý mình.|Tohumları hangi araba aldı? Her kişi sadece kendisini itiyor.|Kereta mana yang membawa benih? Setiap orang hanya mendorong mereka sendiri.|種子箱坐上了哪輛車？每人只推自己的車。|В какой тележке были семена? Каждый человек толкает только своих.|Quale carro ha preso i semi? Ogni persona spinge solo la propria.',
      '种子箱装车|Seeds loaded|種を積む|씨앗 적재|Chargement des graines|Samen verladen|Cargan las semillas|Carga de sementes|Tải hạt giống|Tohum yüklendi|Benih dimuat|種子箱裝車|Загруженные семена|Semi caricati',
      '风扇启动|Fan starts|送風開始|팬 가동|Démarrage du ventilateur|Lüfter an|Arranca el ventilador|Ventilador ligado|Bắt đầu|Fan başlar|Kipasnya mulai|風扇啟動|Вентилятор старта|Fan inizia',
      '侧门开启|Side door opens|脇扉が開く|옆문 열림|Ouverture latérale|Seitentür auf|Abre la puerta lateral|Porta lateral aberta|Cửa bên mở ra|Yan kapılar açılıyor|Pintu samping terbuka|側門開啟|Открывается боковая дверь|La porta laterale si apre',
      '箱子到了售票处。每张门票背面都粘了一粒可以种下的种子。|The box reached the ticket desk. Each ticket now carries a seed to plant at home.|種箱は切符売場へ。券の裏に一粒ずつ、家でまける種が付いた。|상자는 매표소로 갔어요. 입장권마다 집에서 심을 씨앗이 붙어 있어요.|La boîte est à la billetterie. Chaque billet porte une graine à semer chez soi.|An der Kasse klebt jetzt an jeder Eintrittskarte ein Samen für daheim.|La caja llegó a taquilla. Cada entrada lleva una semilla para plantar en casa.|A caixa chegou à bilheteria. Cada ingresso leva uma semente para plantar em casa.|Hộp đã đến quầy vé. Mỗi vé giờ mang một hạt giống để trồng ở nhà.|Kutu bilet kasasına ulaştı. Her bilet artık evde ekilmek üzere bir tohum taşıyor.|Kotak itu sampai di departemen tiket. Setiap tiket sekarang membawa benih untuk ditanam di rumah.|箱子到了售票處。每張門票背面都粘了一粒可以種下的種子。|Ящик дошел до кассы. Каждый билет теперь содержит семена, которые можно посадить дома.|La scatola ha raggiunto la biglietteria. Ogni biglietto ora porta un seme da piantare a casa.'
    ],[
      '反向的座次|Seats in reverse|逆の席順|거꾸로 된 좌석|Places inversées|Umgekehrte Plätze|Asientos al revés|Lugares invertidos|Ghế ngược lại|Yerler ters|Kursi dibalik|反向的座次|Сиденья в обратном порядке|Sedili in retromarcia',
      '有人收走了桌牌。照片是从桌子对面拍的。|Who took the place cards? The photo was taken from across the table.|席札を集めたのは誰？写真はテーブルの向かい側から。|자리표를 걷은 사람은 누구죠? 맞은편에서 찍은 사진이에요.|Qui a pris les cartons de table ? Photo prise en face.|Wer nahm die Tischkarten? Das Foto stammt von der Gegenseite.|¿Quién recogió las tarjetas? La foto se tomó desde enfrente.|Quem recolheu os cartões? A foto foi tirada do outro lado.|Ai lấy thẻ ngồi? Bức ảnh được chụp từ phía bên kia bàn.|Yemek kartlarını kim aldı? Fotoğraf masanın karşısından çekildi.|Siapa yang mengambil kartu tempat duduk? Foto itu diambil dari seberang meja.|有人收走了桌牌。照片是從桌子對面拍的。|Кто взял карточки? Фото было сделано с другой стороны стола.|Chi ha preso i biglietti? La foto è stata scattata dall\'altra parte del tavolo.',
      '桌牌收走|Cards removed|札を回収|자리표 회수|Retrait des cartons|Karten eingesammelt|Recogen tarjetas|Coleta dos cartões|Đã lấy lá bài|Kartlar kaldırıldı|Kartu dibuang|桌牌收走|Карты удалены|Carte rimosse',
      '第一杯茶送到|First tea served|お茶が届く|첫 차 제공|Premier thé servi|Erster Tee serviert|Sirven el primer té|Primeiro chá servido|Trà đầu tiên được phục vụ|İlk çay servis edildi|Teh pertama disajikan|第一杯茶送到|Первый чай подаётся|Primo tè servito',
      '壁炉熄火|Fire dies out|暖炉が消える|벽난로 꺼짐|Feu éteint|Kamin aus|Se apaga el fuego|Lareira apaga|Lửa tắt rồi|Ateş söndü|Api mati|壁爐熄火|Огонь угасает|Il fuoco si spegne',
      '三张桌牌拼成一张街区地图。沿着折痕走，刚好能逛遍三个展厅。|The cards form a map. Follow its folds to visit all three venues.|札を合わせると街の地図。折り目をたどれば三会場を回れる。|자리표를 합치면 지도예요. 접힌 선을 따라 세 전시장을 돌 수 있어요.|Ces cartons forment un plan. Les plis relient les trois salles.|Die Karten ergeben einen Stadtplan. Die Falze verbinden alle drei Orte.|Las tarjetas forman un mapa. Sus pliegues unen las tres salas.|Os cartões formam um mapa. As dobras ligam os três espaços.|Các lá bài tạo thành một bản đồ. Theo các nếp gấp của nó để thăm tất cả ba địa điểm.|Kartlar bir harita oluşturur. Üç mekan da ziyaret etmek için katlanmasını izleyin.|Kartu-kartu membentuk peta. Ikuti lipatannya untuk mengunjungi ketiga tempat tersebut.|三張桌牌拼成一張街區地圖。沿著摺痕走，剛好能逛遍三個展廳。|Карты образуют карту. Следуйте за его складками, чтобы посетить все три места.|Le carte formano una mappa. Seguite le sue pieghe per visitare tutti e tre i luoghi.'
    ],[
      '未打孔的票|The unpunched ticket|穴のない切符|구멍 없는 표|Le billet intact|Die ungelochte Karte|La entrada sin picar|Ingresso sem furo|Vé không đục lỗ|Delikli bilet|Tiket yang tidak ditempel|未打孔的票|Непробитый билет|Il biglietto non perforato',
      '末班导览旗被取走。领旗人是唯一没进厅的人。|The last tour flag is gone. Only the person who stayed outside could take it.|最後の旗を持ち出せたのは入場しなかった一人だけ。|마지막 안내 깃발은 입장하지 않은 한 사람만 가져갈 수 있어요.|Seule la personne restée dehors a pu prendre le dernier drapeau.|Nur wer draußen blieb, konnte die letzte Fahne holen.|Solo quien se quedó fuera pudo llevarse la última bandera.|Só quem ficou do lado de fora pôde levar a última bandeira.|Cờ cuối cùng đã biến mất. Chỉ có người ở ngoài mới có thể lấy nó.|Son tur bayrağı gitti. Sadece dışarıda kalan kişi onu alabilirdi.|Bendera terakhir sudah hilang. Hanya orang yang tinggal di luar bisa mengambilnya.|末班導覽旗被取走。領旗人是唯一沒進廳的人。|Последний флаг турне исчез. Только тот, кто остался снаружи, мог его взять.|L\'ultima bandiera del tour è sparita. Solo la persona che era rimasta fuori poteva prenderla.',
      '导览旗取走|Flag collected|旗を取る|깃발 수령|Retrait du drapeau|Fahne abgeholt|Retiran la bandera|Retirada da bandeira|Cờ đã thu thập|Bayrak toplandı|Bendera dikumpulkan|導覽旗取走|Флаг собран|Bandiera raccolta',
      '正厅关门|Main hall closes|本館閉館|본관 폐관|Fermeture du hall|Saal schließt|Cierra la sala|Salão fecha|Tòa nhà chính đóng cửa|Ana salon kapandı|Ruang utama ditutup|正廳關門|Закрытие главного зала|Chiusura della sala principale',
      '投影结束|Projection ends|上映終了|상영 종료|Fin de projection|Film endet|Fin de proyección|Fim da projeção|Hết trình chiếu|Projesyon sona erdi|Projeksi berakhir|投影結束|Конец проекции|Fine della proiezione',
      '旗在街口摇晃。最后一队客人是看完夜展才下班的工作人员。|The flag waved outside. The last tour was for the crew coming off shift.|通りで旗が揺れる。最後のツアーは仕事を終えたスタッフのためだった。|거리에서 깃발이 펄럭여요. 마지막 관람객은 근무를 마친 직원들이었어요.|Le drapeau flotte dehors. Dernière visite pour l’équipe en fin de service.|Die Fahne weht draußen. Die letzte Führung gilt dem Team nach Feierabend.|La bandera ondea fuera. La última visita era para el personal que salía de trabajar.|A bandeira tremula na rua. A última visita era para a equipe no fim do turno.|Cờ đang được treo bên ngoài. Chuyến đi cuối cùng là cho đội tàu đang rời khỏi ca.|Bayrak dışarıda sallandı. Son tur, mürettebatın vakit kaybetmemesi içindi.|Bendera dikibarkan di luar. Tur terakhir adalah untuk kru yang keluar dari shift.|旗在街口搖晃。最後一隊客人是看完夜展才下班的工作人員。|Флаг развевался снаружи. Последний тур был для команды, выходящей из смены.|La bandiera sventolava fuori. L\'ultimo tour è stato per l\'equipaggio che tornava dal turno.'
    ],[
      '午夜接力|Midnight relay|真夜中のリレー|자정의 바통|Relais de minuit|Mitternachtsstaffel|Relevo de medianoche|Revezamento da meia-noite|Nửa đêm|Gece yarısı relay|Relay tengah malam|午夜接力|Полуночное эстафетное бегание|Stagione di mezzanotte',
      '展灯由三人轮流看管。谁在熄灯时把灯搬回钟楼？|Three take turns. Who returned the lantern to the tower at lights out?|三人で交代。消灯の瞬間に灯りを時計塔へ返したのは誰？|셋이 교대해요. 소등 순간 등을 탑에 돌려준 사람은 누구죠?|Trois personnes se relaient. Qui a rendu la lampe à la tour à l’extinction ?|Drei wechseln sich ab. Wer brachte beim Erlöschen die Laterne zum Turm?|Tres se turnan. ¿Quién devolvió la lámpara a la torre al apagarse?|Três se revezam. Quem devolveu a lanterna à torre quando ela apagou?|Ba người lượt đi. Ai đưa đèn về tháp khi đèn tắt?|Üç kişi sırayla. Işıklar söndükten sonra feneri kuleye kim geri getirdi?|Tiga berturut-turut. Siapa yang mengembalikan lantern ke menara saat lampu mati?|展燈由三人輪流看管。誰在熄燈時把燈搬回鐘樓？|Трое по очереди. Кто возвращал фонарь в башню, когда свет гас?|Tre si alternano. Chi ha restituito la lanterna alla torre quando le luci si sono spente?',
      '展灯熄灭|Lantern goes out|展示灯消灯|전시등 소등|Extinction de la lampe|Laterne erlischt|Se apaga la lámpara|Lanterna apaga|Đèn tắt rồi|Fener sönüyor|Lantern akan mati|展燈熄滅|Фонарь гаснет|La lanterna si spegne',
      '末班车到站|Last bus arrives|最終バス到着|막차 도착|Arrivée du dernier bus|Letzter Bus kommt|Llega el último bus|Último ônibus chega|Xe buýt cuối cùng đến|Son otobüs geliyor|Bus terakhir tiba|末班車到站|Последний автобус прибывает|Arriva l\'ultimo autobus',
      '温室闭馆|Glasshouse closes|温室閉館|온실 폐관|Fermeture de la serre|Glashaus schließt|Cierra el invernadero|Estufa fecha|Glasshouse đóng cửa|Glasshouse kapatıldı|Glasshouse ditutup|溫室閉館|Закрытие «Гарсенхауса|La Glasshouse chiude',
      '钟楼里亮起一颗星。守钟人把那封请柬剪成了灯罩，窗上正好映出整条街。|A star lit the tower. The keeper had cut the first invitation into a shade that projected the whole street.|時計塔に一番星。時計守が招待状で作ったランプシェードが街を映す。|탑에 별이 떴어요. 첫 초대장으로 만든 갓이 온 거리를 창에 비췄어요.|Une étoile dans la tour. Le gardien a découpé le premier carton en abat-jour qui projette toute la rue.|Ein Stern im Turm. Der Schirm aus der ersten Einladung wirft die ganze Straße ans Fenster.|Brilla una estrella en la torre. La primera invitación, hecha pantalla de lámpara, proyecta toda la calle.|Uma estrela na torre. A primeira carta virou uma cúpula de luz que projeta a rua inteira.|Một ngôi sao chiếu sáng tháp. Người giữ cửa đã cắt tấm thiệp mời đầu tiên thành một cái bóng mà chiếu lên toàn bộ con phố.|Kuleyi bir yıldız aydınlattı. Kapıcı ilk daveti ilk daveti bütün sokağı yansıtan bir gölgeye çevirmişti.|Sebuah bintang menyala di menara. Pemelihara telah memotong undangan pertama ke dalam bayangan yang memproyeksikan seluruh jalan.|鐘樓裡亮起一顆星。守鍾人把那封請柬剪成了燈罩，窗上正好映出整條街。|Звезда осветила башню. Сторож вырезал первое приглашение в тень, которая проецируется на всю улицу.|Una stella illuminava la torre. Il custode aveva tagliato il primo invito in un’ombra che proiettava tutta la strada.'
    ]
  ].map(file=>file.map(tr));
  const terms = {
    seal:'蜡封倒影|Seal reflection|封印の反射|밀랍 반사상|Reflet du sceau|Siegelbild|Reflejo del sello|Reflexo do selo|Hình phản xạ|Mühür yansıması|Refleksi Seal|蠟封倒影|Отражение печати|Riflessione della guarnizione',
    stamps:'个人印章|Personal stamps|各自の印|개인 도장|Sceaux personnels|Eigene Stempel|Sellos personales|Selos pessoais|Đáy cá nhân|Kişisel pullar|Stempel pribadi|個人印章|Персональные марки|Francobolli personali',
    photo:'现场照片|Scene photo|現場写真|현장 사진|Photo des lieux|Tatortfoto|Foto del lugar|Foto do local|Hình ảnh cảnh|Sahne fotoğrafı|Foto adegan|現場照片|Фото сцены|Scene foto',
    badges:'袖章登记|Armbands|腕章台帳|완장 명단|Brassards|Armbinden|Brazaletes|Braçadeiras|Băng tay|Kolye|Band|袖章登記|Наручные браслеты|Braccialetti',
    marks:'挂星人的袖章带这两种图案|The star hanger’s band has both marks|星を掛けた人の腕章にはこの二つ|별을 단 사람의 완장에는 이 두 무늬|Le brassard de la personne qui a accroché l’étoile porte ces deux signes|Beide Zeichen auf der Binde beim Aufhängen|Ambas marcas en el brazalete de quien colgó la estrella|As duas marcas na braçadeira de quem pendurou a estrela|Đường dây của ngôi sao có cả hai dấu hiệu|Yıldız askı bandı iki işareti de içeriyor|Band bintang hanger memiliki kedua tanda|掛星人的袖章帶這兩種圖案|На ленте звезды вешалки имеются оба знака|La banda del gancio a stella ha entrambi i segni',
    scale:'台秤|Scales|台ばかり|저울|Balance|Waage|Balanza|Balança|Mức độ|Ölçek|Skala|檯秤|Шкалы|Bilance',
    gross:'整盆 / 空盆|Full / empty pot|鉢全体 / 空鉢|전체 / 빈 화분|Pot plein / vide|Topf voll / leer|Maceta llena / vacía|Vaso cheio / vazio|Đổi tên|Pot dolu / boş|Pot penuh / kosong|整盆 / 空盆|Полный / пустой горшок|Vaso pieno / vuoto',
    net:'各自带走的净重|Net load per person|各自の正味重量|각자 옮긴 순무게|Charge nette de chacun|Nettolast pro Person|Carga neta por persona|Carga líquida por pessoa|Tải trọng|Kişi başına net yük|Net load per orang|各自帶走的淨重|Чистая грузоподъемность на человека|Carico netto per persona',
    ticket:'取件联|Claim slip|引換票|교환권|Bon de retrait|Abholschein|Resguardo|Comprovante|Đơn yêu cầu|Talep kağıdı|Klaim slip|取件聯|Форма претензии|Scheda di reclamo',
    half:'两半拼合，每列恰有一个实心圆|Pair the halves. Exactly one filled dot per column|重ねて各列に穴 ● が一つ|겹치면 칸마다 구멍 ● 하나|Superposez les moitiés. Un seul trou ● par colonne|Zusammen genau ein Loch ● pro Spalte|Al superponer, un solo agujero ● por columna|Ao sobrepor, um só furo ● por coluna|Cặp đôi nửa kia. Chính xác một chấm đầy trên mỗi cột|Yarıları birleştir. Sütun başına tam bir dolu nokta|Pasangan setengah. Tepat satu titik penuh per kolom|兩半拼合，每列恰有一個實心圓|Сложите половинки в пару. Точно одна заполненная точка в колонке|Abbina le metà. Esattamente un punto riempito per colonna',
    stub:'个人票根|Ticket stubs|半券|표 조각|Talons|Abrisse|Talones|Canhotos|Ticket stub|Bilet fiyatları|Tiket|個人票根|Индивидуальные корни|Stub dei biglietti',
    shifts:'投影灯值班表|Projector shifts|映写当番|영사기 근무표|Service de projection|Projektordienst|Turnos del proyector|Turnos do projetor|Đổi máy chiếu|Projeksiyon değişimleri|Projector shift|投影燈值班表|Смены проектора|Shift del proiettore',
    tread:'轮印|Tracks|車輪跡|바퀴 자국|Traces|Radspur|Huellas|Rastro|Đĩa|Parçalar|Trek|輪印|Пути|Tracce',
    dist:'载种车全程 / 车轮整圈数|Seed cart distance / full wheel turns|種の台車の距離 / 車輪の回転数|수레 이동 거리 / 바퀴 회전 수|Trajet du chariot / tours de roue|Weg des Samenwagens / Radumdrehungen|Trayecto del carro / vueltas de rueda|Trajeto do carrinho / voltas da roda|Khoảng cách xe trộn / vòng quay đầy đủ|Tohum arabası mesafe / tam tekerlek dönüşleri|Jarak kereta benih / putaran roda penuh|載種車全程 / 車輪整圈數|Расстояние между тележками/полные повороты колес|Distanza del carrello / giri completi della ruota',
    rim:'各车轮周长|Wheel circumferences|車輪の円周|바퀴 둘레|Circonférences|Radumfänge|Circunferencias|Circunferências|Chu vi bánh xe|Tekerlek çevreleri|Lingkaran roda|各車輪周長|Окружность колес|Circonferenze della ruota',
    seat:'收牌人的位置，从照片左侧数|Collector’s place from the left in the photo|回収者は写真の左から|회수자는 사진 왼쪽부터|Place de la personne qui ramasse, depuis la gauche de la photo|Platz der sammelnden Person von links im Foto|Lugar de quien recoge desde la izquierda de la foto|Posição de quem recolhe a partir da esquerda da foto|Địa điểm của nhà sưu tập từ bên trái trong bức ảnh|Fotoğrafta soldan gelen koleksiyoncu|Tempat kolektor dari kiri dalam foto|收牌人的位置，從照片左側數|Коллекционерское место слева на фото|Il posto del collezionista da sinistra nella foto',
    plan:'座次图|Seating plan|座席表|좌석표|Plan de table|Sitzplan|Plano de mesa|Mapa de lugares|Phương án ngồi|Oturma planı|Rencana kursi|座次圖|План мест|Piano dei posti a sedere',
    side:'从背后看座次，从左到右|Seats from behind, left to right|背後から左→右|뒤에서 왼쪽부터|De dos, de gauche à droite|Von hinten, links nach rechts|Desde atrás, de izquierda a derecha|Por trás, da esquerda para a direita|Ghế từ sau, từ trái sang phải|Arka koltuklar, soldan sağa|Kursi dari belakang, kiri ke kanan|從背後看座次，從左到右|Сиденья сзади, слева направо|Sedili da dietro, da sinistra a destra',
    gate:'入场验票|Entry log|入場記録|입장 기록|Contrôle|Einlass|Control|Portaria|Nhập vào|Giriş log|Log entri|入場驗票|Журнал ввода|Registro delle entrate',
    punch:'两个入场号|Both admitted numbers|入場した二番号|입장한 두 번호|Deux numéros admis|Beide Einlassnummern|Números admitidos|Números admitidos|Cả hai đều thừa nhận số|İkisi de sayıları kabul etti|Keduanya mengakui angka|兩個入場號|Оба допустимые числа|Entrambi i numeri ammessi',
    pass:'个人票号|Ticket numbers|本人の券番号|개인 표 번호|Billets|Kartennummern|Entradas|Ingressos|Số vé|Bilet numaraları|Nomor tiket|個人票號|Номера билетов|Numeri di biglietti',
    relay:'展灯交接簿|Lantern rota|展示灯当番|전시등 교대표|Relais de la lampe|Laternendienst|Relevos de la lámpara|Turnos da lanterna|Đường đi Lantern|Aydınlatma|Rute Lantern|展燈交接簿|Лантерн рота|Lanterna rota',
    cycle:'起始时间，每隔 4 分钟换一人，循环|Start. Change every 4 minutes and repeat|開始。4分で交代、繰り返す|시작. 4분마다 교대, 반복|Début. Changement toutes les 4 min en boucle|Beginn. Alle 4 Minuten wechseln, dann von vorn|Inicio. Rotar cada 4 min en bucle|Início. Rodízio a cada 4 min em ciclo|Bắt đầu. Thay đổi mỗi 4 phút và lặp lại|Başla. Her 4 dakikada bir değiştir ve tekrarla|Mulai. Ubah setiap 4 menit dan ulangi|起始時間，每隔 4 分鐘換一人，迴圈|Начало. Изменять каждые 4 минуты и повторять|Inizia. Cambiare ogni 4 minuti e ripetere',
    old:'昨日存根|Yesterday’s copy|昨日の控え|어제 기록|Copie d’hier|Beleg von gestern|Copia de ayer|Cópia de ontem|Bản sao hôm qua|Dün\'ün kopyası|Salinan kemarin|昨日存根|Вчерашний экземпляр|La copia di ieri',
    other:'门卫排班|Gate shifts|門番当番|입구 근무|Service de garde|Tordienst|Turnos de portería|Turnos da portaria|Cổng thay đổi|Kapı değişti|Gerbang bergeser|門衛排班|Сдвиги ворот|Porta spostamenti',
    fast:'快 {n} 分钟|{n} min fast|{n}分進み|{n}분 빠름|avance de {n} min|{n} Min. vor|adelanta {n} min|{n} min adiantado|Đồng hồ nhanh {n} phút|Saat {n} dakika ileri|Jam maju {n} menit|快 {n} 分鐘|Часы спешат на {n} мин|Orologio avanti di {n} min',
    slow:'慢 {n} 分钟|{n} min slow|{n}分遅れ|{n}분 느림|retard de {n} min|{n} Min. nach|atrasa {n} min|{n} min atrasado|Đồng hồ chậm {n} phút|Saat {n} dakika geri|Jam terlambat {n} menit|慢 {n} 分鐘|Часы отстают на {n} мин|Orologio indietro di {n} min',
    record:'记录|Log|記録|기록|Relevé|Protokoll|Registro|Registro|Báo cáo|Kayıt|Catatan|記錄|Лог|Registrazione',
    exact:'标准时|Real time|正確な時刻|표준시|Heure exacte|Echte Zeit|Hora real|Hora real|Thời gian thực|Gerçek zamanlı|Waktu nyata|標準時|Реальное время|In tempo reale',
    who:'经手人|Handled by|担当|담당자|Responsable|Verantwortlich|Responsable|Responsável|Được xử lý bởi|İşleten|Ditangani oleh|經手人|Обработано|Gestito da',
    reported:'我记得是|I remember|確か|제가 기억하기론|De mémoire|Ich denke|Recuerdo|Eu lembro|Tôi nhớ|Hatırladım|Aku ingat|我記得是|Я помню|Io ricordo',
    reason0:'倒过来读印记，再查印章。|Read the reflection backwards and match the stamp.|反射を逆に読んで印を照合。|거꾸로 읽어 도장을 대조해요.|Inversez le reflet et comparez les sceaux.|Spiegelbild umkehren und Stempel abgleichen.|Invierte el reflejo y compara sellos.|Inverta o reflexo e confira os selos.|Đọc hình phản chiếu ngược lại và so sánh với tem.|Yansımayı geriden oku ve damgayı karşılaştırın.|Baca refleksi ke belakang dan sesuaikan dengan stempel.|倒過來讀印記，再查印章。|Читайте отражение назад и сопоставьте печать.|Leggi il riflesso all\'indietro e confronta il timbro.',
    reason1:'找同时带两个图案的袖章。|Only one band bears both marks.|両方の印がある腕章を探す。|두 무늬가 모두 있는 완장을 찾아요.|Un seul brassard porte les deux signes.|Nur eine Binde trägt beide Zeichen.|Solo un brazalete lleva ambas marcas.|Uma braçadeira tem as duas marcas.|Chỉ có một dải mang cả hai dấu hiệu.|Sadece bir grup ikisini de taşıyor.|Hanya satu band yang memiliki kedua tanda.|找同時帶兩個圖案的袖章。|Только одна полоса имеет оба знака.|Solo una banda porta entrambi i marchi.',
    reason2:'只算花苗和土，别把容器算进去。|Weigh only the plant and soil, excluding the pot.|鉢を除き、苗と土だけを量る。|화분은 빼고 모종과 흙만 재요.|Pesez la terre et le plant sans le pot.|Nur Erde und Pflanze wiegen, ohne Topf.|Pesa la planta y tierra sin la maceta.|Pese só a muda e a terra, sem o vaso.|Chỉ cân cây và đất, không tính củ.|Ekin ve toprağı, çubuk dışında, sadece tartın.|Beratkan hanya tanaman dan tanah, kecuali pot.|只算花苗和土，別把容器算進去。|Взвешивайте только растение и почву, исключая горшок.|Pesare solo la pianta e il terreno, escluso il vaso.',
    reason3:'逐列比对，孔不能重叠，也不能缺。|Check each column for gaps or overlapping holes.|列ごとに重なりも空白もないか確認。|열마다 겹치거나 빠진 구멍을 확인해요.|Vérifiez chaque colonne, sans vide ni doublon.|Pro Spalte weder Lücke noch doppeltes Loch.|Revisa cada columna, sin huecos ni doble agujero.|Confira as colunas sem lacunas nem furos duplos.|Kiểm tra mỗi cột để tìm khoảng trống hoặc lỗ trùng lặp.|Her sütun boşluklar veya örtüşen delikler için kontrol edin.|Periksa setiap kolom untuk celah atau lubang tumpang tindih.|逐列比對，孔不能重疊，也不能缺。|Проверьте каждый столбец на наличие пробелов или перекрывающихся отверстий.|Controllare ogni colonna per lacune o fori sovrapposti.',
    reason4:'用校准后的移灯时间查值班区间。|Match the corrected move time to a projector shift.|移動時刻を直して映写当番を調べる。|이동 시각을 바로잡아 근무표와 맞춰요.|Corrigez l’heure du déplacement et vérifiez le service.|Korrigierte Zeit mit dem Projektordienst abgleichen.|Corrige la hora del traslado y busca el turno.|Corrija a hora da mudança e veja o turno.|Đặt thời gian di chuyển được sửa đổi vào một chuyển động của máy chiếu.|Düzeltilmiş hareket zamanı projeksiyon kaymasına eşle.|Sesuaikan waktu pergerakan yang dikoreksi dengan pergeseran projektor.|用校準後的移燈時間查值班區間。|Согласуйте скорректированное время перемещения со сдвигом проектора.|Abbina il tempo di spostamento corretto a uno spostamento del proiettore.',
    reason5:'轮子转一圈走多远？|How far does one turn take the cart?|一回転で進む距離は？|한 바퀴에 얼마나 가죠?|Quelle distance en un tour ?|Wie weit reicht eine Radumdrehung?|¿Qué distancia recorre una vuelta?|Quanto anda em uma volta?|Một vòng xe sẽ đi bao xa?|Bir dönme arabayı ne kadar uzaklara götürür?|Berapa jauh satu putaran membawa kereta?|輪子轉一圈走多遠？|Как далеко за один поворот можно проехать?|Quanto lontano porta il carrello una volta girato?',
    reason6:'面对面时，左右会互换。|Opposite viewpoints swap left and right.|向かい合うと左右が逆。|마주 보면 좌우가 바뀌어요.|Face à face, les côtés s’inversent.|Gegenüber sind links und rechts vertauscht.|De frente se invierten los lados.|De frente os lados se invertem.|Điểm nhìn đối diện đổi trái sang phải.|Sol ve sağ karşıt görüşler değişiyor.|Titik pandang berlawanan bertukar kiri dan kanan.|面對面時，左右會互換。|Противоположные точки зрения поменялись влево и вправо.|I punti di vista opposti si scambiano a sinistra e a destra.',
    reason7:'划掉已进厅的两个票号。|Cross out both numbers that went in.|入場済みの二番号を消す。|입장한 두 번호를 지워요.|Rayez les deux billets contrôlés.|Beide eingelassenen Nummern streichen.|Tacha los dos números que entraron.|Risque os dois números que entraram.|Để lại hai con số đã được ghi vào.|Her iki numara da geçerli.|Garis keluar kedua angka yang masuk.|劃掉已進廳的兩個票號。|Зачеркните оба числа, которые были внесены.|Sbarra entrambi i numeri che sono entrati.',
    reason8:'从起始时刻到实际熄灯，每过四分钟向后移一位，末位接首位。|From the start to actual lights out, advance once per full four minutes, wrapping around.|開始から実際の消灯まで満4分ごとに一人進み、最後は先頭へ。|시작부터 실제 소등까지 4분마다 한 칸씩, 끝에서 처음으로 가요.|Du début à l’extinction réelle, avancez en boucle d’un rang par tranche de quatre minutes.|Vom Start bis zum echten Erlöschen alle vier Minuten im Kreis weiterrücken.|Desde el inicio al apagado real avanza en círculo cada cuatro minutos completos.|Do início até apagar de fato, avance em círculo a cada quatro minutos completos.|Từ lúc bắt đầu đến khi đèn tắt, tiến một lần mỗi bốn phút, vòng quanh.|Baştan itibaren ışıklar söndükten sonra, dört dakikada bir ileriye doğru dönerek.|Dari awal sampai lampu mati, maju sekali setiap empat menit, mengelilingi.|從起始時刻到實際熄燈，每過四分鐘向後移一位，末位接首位。|От начала до фактического выключения огня, продвигайтесь один раз в полные четыре минуты, оборачиваясь.|Dall\'inizio fino allo spegnimento delle luci, avanza una volta ogni quattro minuti, avvolgendosi.'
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
