// The neighbourhood exhibition. Columns always follow the site's language order.
(() => {
  'use strict';
  const languages = ['zh-CN','en','ja','ko','fr','de','es','pt-BR'];
  const {stories, definitions, fields} = DetectiveCases;
  // Close two gaps in the early files without changing their identities or solution keys.
  const clarifications=[
    '全程只有同一人经手。|One person handled it throughout.|扱ったのは終始一人。|한 명이 내내 다뤘어요.|Une seule personne l’a manipulée.|Nur eine Person handhabte ihn.|Solo la manipuló una persona.|Uma só pessoa a manuseou.',
    '14:00 至 14:10 连拍，画一直端正。|Frames from 14:00 through 14:10 show it straight throughout.|14:00〜14:10の連写でもずっと水平。|14:00~14:10 연속 사진에서도 계속 반듯해요.|Cadre droit sur toute la série de 14:00 à 14:10.|Durchgehend gerade in der Serie 14:00–14:10.|Recto en toda la secuencia de 14:00 a 14:10.|Reto em toda a sequência de 14:00 a 14:10.',
    '记录还注明当时只有签名人在场，使用了这把刷子。|Only the signer was present and used this brush, per the log.|記録では署名者だけが在室し、そのブラシを使用。|기록상 서명자 혼자 있었고 이 솔을 썼어요.|Le registre confirme que seule la personne signataire était là et utilisait cette brosse.|Laut Protokoll war nur die unterzeichnende Person dort und benutzte diese Bürste.|Solo quien firmó estaba presente y usó ese cepillo según el registro.|Só quem assinou estava lá e usou essa escova, segundo o registro.'
  ];
  languages.forEach((lang,i)=>{
    [[0,'d1'],[1,'d0'],[1,'d1']].forEach(([id,key],j)=>stories[lang][id][fields.indexOf(key)]+=' '+clarifications[j].split('|')[i]);
  });
  const tr = row => row.split('|');
  // title, question, three independent events, and the epilogue found inside the parcel.
  const files = [
    [
      '镜里的邮戳|The mirrored seal|鏡の消印|거울 속 우표|Le sceau du miroir|Der Spiegelstempel|El sello del espejo|O selo no espelho',
      '夜展首封请柬寄出了。玻璃里映着谁的印章？|The first invitation is in the mail. Whose stamp is reflected in the glass?|夜展の招待状が出された。ガラスに映る印は誰のもの？|첫 초대장을 보냈어요. 유리에 비친 도장은 누구 거죠?|La première invitation est partie. Quel sceau se reflète dans la vitre ?|Die erste Einladung ist unterwegs. Wessen Stempel spiegelt sich im Glas?|Salió la primera invitación. ¿De quién es el sello reflejado en el cristal?|Saiu o primeiro convite. De quem é o selo refletido no vidro?',
      '请柬投入邮筒|Invitation posted|投函|초대장 발송|Envoi du carton|Einwurf der Karte|Envío de la tarjeta|Envio do convite',
      '咖啡店开门|Café opens|開店|카페 개점|Ouverture du café|Café öffnet|Abre el café|Abertura do café',
      '路灯熄灭|Street lights off|街灯消灯|가로등 소등|Extinction des réverbères|Straßenlicht aus|Se apagan las farolas|Postes se apagam',
      '信上没写街名，只画着一座旧钟楼。守钟人是第一位收到请柬的客人。|No address, just a drawing of the old tower. The clock keeper was the first guest invited.|宛名の代わりに古い時計塔の絵。最初の客は時計守だった。|주소 대신 시계탑 그림 한 장. 첫 손님은 시계지기였어요.|Pour adresse, un dessin de la tour. La première invitation allait au gardien de l’horloge.|Nur ein Bild des Turms statt einer Adresse. Die erste Einladung ging an den Turmwächter.|Solo un dibujo de la torre como dirección. El relojero fue el primer invitado.|No lugar do endereço, o desenho da torre. O relojoeiro foi o primeiro convidado.'
    ],[
      '没有署名的星|The unsigned star|名もなき星|이름 없는 별|L’étoile anonyme|Stern ohne Namen|La estrella anónima|Estrela sem nome',
      '画框上多了一颗纸星。谁把它挂了上去？|A paper star hangs on the frame. Who put it there?|額に紙の星を飾ったのは誰？|액자에 종이별을 단 사람은 누구죠?|Qui a accroché une étoile en papier au cadre ?|Wer hat den Papierstern an den Rahmen gehängt?|¿Quién colgó la estrella de papel en el marco?|Quem pendurou a estrela de papel na moldura?',
      '纸星挂起|Star hung|星を飾る|별 장식|Pose de l’étoile|Stern aufgehängt|Se cuelga la estrella|Colocação da estrela',
      '天窗打开|Skylight opens|天窓が開く|천창 열림|Ouverture du toit|Dachfenster auf|Se abre el tragaluz|Clarabóia aberta',
      '合影拍摄|Group portrait taken|集合写真の撮影|단체 촬영|Photo de groupe|Gruppenbild|Foto de grupo|Foto em grupo',
      '纸星背面藏着盲文展签。用指尖就能读到这幅画的名字。|The star hides a Braille label. A fingertip can read the painting’s title.|裏には点字。指先で絵の題が読める。|별 뒤에 점자 표찰이 있어 손끝으로 그림 제목을 읽을 수 있어요.|Au dos, le titre du tableau se lit en braille, du bout des doigts.|Auf der Rückseite lässt sich der Bildtitel in Braille ertasten.|Al dorso se puede leer con los dedos el título en braille.|No verso, os dedos leem o título do quadro em braile.'
    ],[
      '轻了一只盆|A pot too light|軽すぎる鉢|가벼워진 화분|Le pot trop léger|Der leichte Topf|La maceta ligera|O vaso leve',
      '展台只剩空盆。谁搬走了带土的花苗？|Only an empty pot remains. Who took the seedling with its soil?|鉢は空っぽ。苗を土ごと運んだのは誰？|빈 화분만 남았어요. 흙째 모종을 옮긴 사람은 누구죠?|Il reste un pot vide. Qui a emporté le plant avec sa terre ?|Ein leerer Topf. Wer nahm den Setzling samt Erde mit?|Queda una maceta vacía. ¿Quién se llevó la planta con su tierra?|Só restou o vaso. Quem levou a muda com a terra?',
      '花苗移走|Seedling removed|苗を運ぶ|모종 이동|Départ du plant|Setzling entfernt|Retiran la planta|Retirada da muda',
      '水泵停止|Pump stops|ポンプ停止|펌프 정지|Arrêt de la pompe|Pumpe aus|Se para la bomba|Bomba desligada',
      '遮阳帘降下|Blinds lowered|日よけが下りる|차양 내림|Stores baissés|Rollo unten|Bajan las persianas|Persianas baixam',
      '花苗栽进了旧茶壶。壶嘴正好当作排水孔，这是夜展第一件活作品。|The seedling went into a teapot. The spout drains the show’s first living exhibit.|古い急須に植え替えた苗。注ぎ口が排水口になる、生きた展示だ。|묘목을 낡은 주전자에 심었어요. 주둥이로 물을 빼는 살아 있는 작품이죠.|Une vieille théière abrite le plant. Son bec draine la première œuvre vivante.|Der Setzling wächst in einer Teekanne. Durch die Tülle fließt das Wasser ab.|La planta está en una tetera. El pico sirve de desagüe para la primera obra viva.|A muda foi para um bule. O bico drena a primeira obra viva da mostra.'
    ],[
      '少一格的底片|The missing frame|消えた一コマ|사라진 한 컷|La vue manquante|Das fehlende Negativ|El fotograma perdido|O negativo sumido',
      '底片被领走一张。谁拿到了相连的票根？|One negative was collected. Who holds the matching ticket stub?|ネガが一枚引き取られた。半券の持ち主は？|필름 한 컷을 찾아갔어요. 짝이 맞는 표의 주인은 누구죠?|Un négatif a été retiré. À qui appartient le talon correspondant ?|Ein Negativ wurde abgeholt. Wer hat den passenden Abriss?|Retiraron un negativo. ¿Quién tiene la otra mitad del vale?|Retiraram um negativo. Quem tem a outra metade da senha?',
      '底片取走|Negative collected|ネガの受け取り|필름 수령|Retrait du négatif|Negativ abgeholt|Retiran el negativo|Retirada do negativo',
      '烤箱预热完成|Oven ready|予熱完了|예열 완료|Four chaud|Ofen vorgeheizt|Horno listo|Forno pronto',
      '店招点亮|Sign lit|看板点灯|간판 켜짐|Enseigne allumée|Ladenschild an|Se ilumina el letrero|Letreiro aceso',
      '底片夹进了灯箱。灯一亮，八十年前的街角和今天的窗景重合了。|The negative slid into a light box. An eighty-year-old street corner lined up with the view outside.|ライトボックスのネガに光が差すと、八十年前の街角が窓の外と重なった。|라이트박스를 켜자 80년 전 골목이 창밖 풍경과 겹쳤어요.|Sur la boîte à lumière, la rue d’il y a 80 ans se superpose à la vue actuelle.|Im Leuchtkasten deckt sich die Straße vor 80 Jahren mit dem Blick aus dem Fenster.|En la caja de luz la calle de hace 80 años coincide con la vista actual.|Na caixa de luz, a rua de 80 anos atrás se sobrepõe à vista da janela.'
    ],[
      '迟到的影子|The late shadow|遅れた影|늦은 그림자|L’ombre en retard|Der späte Schatten|La sombra tardía|A sombra atrasada',
      '有人挪动了投影灯。那一刻，只有谁在值班？|Someone moved the projector. Who was alone on duty then?|映写機が動いた。その時の当番は誰？|영사기를 옮긴 순간 혼자 근무한 사람은 누구죠?|Qui était de garde au déplacement du projecteur ?|Wer hatte Dienst, als der Projektor versetzt wurde?|¿Quién estaba de turno cuando movieron el proyector?|Quem estava de plantão quando moveram o projetor?',
      '投影灯移位|Projector moved|映写機が動く|영사기 이동|Déplacement du projecteur|Projektor versetzt|Mueven el proyector|Mudança do projetor',
      '门票售罄|Tickets sold out|完売|매진|Dernier billet vendu|Ausverkauft|Se agotan las entradas|Ingressos esgotados',
      '窗帘合拢|Curtains drawn|カーテン閉鎖|커튼 닫힘|Fermeture du rideau|Vorhang zu|Cierran las cortinas|Cortinas fecham',
      '灯移了半步。画里的树影恰好落在白墙上，给纸星长出了一截树枝。|Half a step to the left, and the tree’s shadow gave the paper star a branch to sit on.|半歩ずらすと、木の影が紙の星を支える枝になった。|반걸음 옮기니 나무 그림자가 종이별을 받치는 가지가 됐어요.|Un demi-pas et l’ombre de l’arbre offre une branche à l’étoile en papier.|Ein halber Schritt, und der Schatten eines Astes trägt den Papierstern.|Medio paso y la sombra del árbol le da una rama a la estrella de papel.|Meio passo e a sombra da árvore dá um galho à estrela de papel.'
    ],[
      '轮印的尽头|End of the trail|車輪の行方|바퀴 자국 끝|Au bout des traces|Am Ende der Spur|El fin de las huellas|Fim do rastro',
      '种子箱坐上了哪辆车？每人只推自己的车。|Which cart took the seeds? Each person pushes only their own.|種箱を運んだのは誰の台車？各自が自分の車を押す。|씨앗 상자를 실은 수레는 누구 거죠? 각자 자기 수레만 써요.|Quel chariot portait les graines ? Chacun pousse le sien.|Auf welchem Wagen lagen die Samen? Jeder schiebt nur den eigenen.|¿Qué carro llevó las semillas? Cada cual empuja el suyo.|Qual carrinho levou as sementes? Cada um empurra o seu.',
      '种子箱装车|Seeds loaded|種を積む|씨앗 적재|Chargement des graines|Samen verladen|Cargan las semillas|Carga de sementes',
      '风扇启动|Fan starts|送風開始|팬 가동|Démarrage du ventilateur|Lüfter an|Arranca el ventilador|Ventilador ligado',
      '侧门开启|Side door opens|脇扉が開く|옆문 열림|Ouverture latérale|Seitentür auf|Abre la puerta lateral|Porta lateral aberta',
      '箱子到了售票处。每张门票背面都粘了一粒可以种下的种子。|The box reached the ticket desk. Each ticket now carries a seed to plant at home.|種箱は切符売場へ。券の裏に一粒ずつ、家でまける種が付いた。|상자는 매표소로 갔어요. 입장권마다 집에서 심을 씨앗이 붙어 있어요.|La boîte est à la billetterie. Chaque billet porte une graine à semer chez soi.|An der Kasse klebt jetzt an jeder Eintrittskarte ein Samen für daheim.|La caja llegó a taquilla. Cada entrada lleva una semilla para plantar en casa.|A caixa chegou à bilheteria. Cada ingresso leva uma semente para plantar em casa.'
    ],[
      '反向的座次|Seats in reverse|逆の席順|거꾸로 된 좌석|Places inversées|Umgekehrte Plätze|Asientos al revés|Lugares invertidos',
      '有人收走了桌牌。照片是从桌子对面拍的。|Who took the place cards? The photo was taken from across the table.|席札を集めたのは誰？写真はテーブルの向かい側から。|자리표를 걷은 사람은 누구죠? 맞은편에서 찍은 사진이에요.|Qui a pris les cartons de table ? Photo prise en face.|Wer nahm die Tischkarten? Das Foto stammt von der Gegenseite.|¿Quién recogió las tarjetas? La foto se tomó desde enfrente.|Quem recolheu os cartões? A foto foi tirada do outro lado.',
      '桌牌收走|Cards removed|札を回収|자리표 회수|Retrait des cartons|Karten eingesammelt|Recogen tarjetas|Coleta dos cartões',
      '第一杯茶送到|First tea served|お茶が届く|첫 차 제공|Premier thé servi|Erster Tee serviert|Sirven el primer té|Primeiro chá servido',
      '壁炉熄火|Fire dies out|暖炉が消える|벽난로 꺼짐|Feu éteint|Kamin aus|Se apaga el fuego|Lareira apaga',
      '三张桌牌拼成一张街区地图。沿着折痕走，刚好能逛遍三个展厅。|The cards form a map. Follow its folds to visit all three venues.|札を合わせると街の地図。折り目をたどれば三会場を回れる。|자리표를 합치면 지도예요. 접힌 선을 따라 세 전시장을 돌 수 있어요.|Ces cartons forment un plan. Les plis relient les trois salles.|Die Karten ergeben einen Stadtplan. Die Falze verbinden alle drei Orte.|Las tarjetas forman un mapa. Sus pliegues unen las tres salas.|Os cartões formam um mapa. As dobras ligam os três espaços.'
    ],[
      '未打孔的票|The unpunched ticket|穴のない切符|구멍 없는 표|Le billet intact|Die ungelochte Karte|La entrada sin picar|Ingresso sem furo',
      '末班导览旗被取走。领旗人是唯一没进厅的人。|The last tour flag is gone. Only the person who stayed outside could take it.|最後の旗を持ち出せたのは入場しなかった一人だけ。|마지막 안내 깃발은 입장하지 않은 한 사람만 가져갈 수 있어요.|Seule la personne restée dehors a pu prendre le dernier drapeau.|Nur wer draußen blieb, konnte die letzte Fahne holen.|Solo quien se quedó fuera pudo llevarse la última bandera.|Só quem ficou do lado de fora pôde levar a última bandeira.',
      '导览旗取走|Flag collected|旗を取る|깃발 수령|Retrait du drapeau|Fahne abgeholt|Retiran la bandera|Retirada da bandeira',
      '正厅关门|Main hall closes|本館閉館|본관 폐관|Fermeture du hall|Saal schließt|Cierra la sala|Salão fecha',
      '投影结束|Projection ends|上映終了|상영 종료|Fin de projection|Film endet|Fin de proyección|Fim da projeção',
      '旗在街口摇晃。最后一队客人是看完夜展才下班的工作人员。|The flag waved outside. The last tour was for the crew coming off shift.|通りで旗が揺れる。最後のツアーは仕事を終えたスタッフのためだった。|거리에서 깃발이 펄럭여요. 마지막 관람객은 근무를 마친 직원들이었어요.|Le drapeau flotte dehors. Dernière visite pour l’équipe en fin de service.|Die Fahne weht draußen. Die letzte Führung gilt dem Team nach Feierabend.|La bandera ondea fuera. La última visita era para el personal que salía de trabajar.|A bandeira tremula na rua. A última visita era para a equipe no fim do turno.'
    ],[
      '午夜接力|Midnight relay|真夜中のリレー|자정의 바통|Relais de minuit|Mitternachtsstaffel|Relevo de medianoche|Revezamento da meia-noite',
      '展灯由三人轮流看管。谁在熄灯时把灯搬回钟楼？|Three take turns. Who returned the lantern to the tower at lights out?|三人で交代。消灯の瞬間に灯りを時計塔へ返したのは誰？|셋이 교대해요. 소등 순간 등을 탑에 돌려준 사람은 누구죠?|Trois personnes se relaient. Qui a rendu la lampe à la tour à l’extinction ?|Drei wechseln sich ab. Wer brachte beim Erlöschen die Laterne zum Turm?|Tres se turnan. ¿Quién devolvió la lámpara a la torre al apagarse?|Três se revezam. Quem devolveu a lanterna à torre quando ela apagou?',
      '展灯熄灭|Lantern goes out|展示灯消灯|전시등 소등|Extinction de la lampe|Laterne erlischt|Se apaga la lámpara|Lanterna apaga',
      '末班车到站|Last bus arrives|最終バス到着|막차 도착|Arrivée du dernier bus|Letzter Bus kommt|Llega el último bus|Último ônibus chega',
      '温室闭馆|Glasshouse closes|温室閉館|온실 폐관|Fermeture de la serre|Glashaus schließt|Cierra el invernadero|Estufa fecha',
      '钟楼里亮起一颗星。守钟人把那封请柬剪成了灯罩，窗上正好映出整条街。|A star lit the tower. The keeper had cut the first invitation into a shade that projected the whole street.|時計塔に一番星。時計守が招待状で作ったランプシェードが街を映す。|탑에 별이 떴어요. 첫 초대장으로 만든 갓이 온 거리를 창에 비췄어요.|Une étoile dans la tour. Le gardien a découpé le premier carton en abat-jour qui projette toute la rue.|Ein Stern im Turm. Der Schirm aus der ersten Einladung wirft die ganze Straße ans Fenster.|Brilla una estrella en la torre. La primera invitación, hecha pantalla de lámpara, proyecta toda la calle.|Uma estrela na torre. A primeira carta virou uma cúpula de luz que projeta a rua inteira.'
    ]
  ].map(file=>file.map(tr));
  const terms = {
    seal:'蜡封倒影|Seal reflection|封印の反射|밀랍 반사상|Reflet du sceau|Siegelbild|Reflejo del sello|Reflexo do selo',
    stamps:'个人印章|Personal stamps|各自の印|개인 도장|Sceaux personnels|Eigene Stempel|Sellos personales|Selos pessoais',
    photo:'现场照片|Scene photo|現場写真|현장 사진|Photo des lieux|Tatortfoto|Foto del lugar|Foto do local',
    badges:'袖章登记|Armbands|腕章台帳|완장 명단|Brassards|Armbinden|Brazaletes|Braçadeiras',
    marks:'挂星人的袖章带这两种图案|The star hanger’s band has both marks|星を掛けた人の腕章にはこの二つ|별을 단 사람의 완장에는 이 두 무늬|Le brassard de la personne qui a accroché l’étoile porte ces deux signes|Beide Zeichen auf der Binde beim Aufhängen|Ambas marcas en el brazalete de quien colgó la estrella|As duas marcas na braçadeira de quem pendurou a estrela',
    scale:'台秤|Scales|台ばかり|저울|Balance|Waage|Balanza|Balança',
    gross:'整盆 / 空盆|Full / empty pot|鉢全体 / 空鉢|전체 / 빈 화분|Pot plein / vide|Topf voll / leer|Maceta llena / vacía|Vaso cheio / vazio',
    net:'各自带走的净重|Net load per person|各自の正味重量|각자 옮긴 순무게|Charge nette de chacun|Nettolast pro Person|Carga neta por persona|Carga líquida por pessoa',
    ticket:'取件联|Claim slip|引換票|교환권|Bon de retrait|Abholschein|Resguardo|Comprovante',
    half:'两半拼合，每列恰有一个实心圆|Pair the halves. Exactly one filled dot per column|重ねて各列に穴 ● が一つ|겹치면 칸마다 구멍 ● 하나|Superposez les moitiés. Un seul trou ● par colonne|Zusammen genau ein Loch ● pro Spalte|Al superponer, un solo agujero ● por columna|Ao sobrepor, um só furo ● por coluna',
    stub:'个人票根|Ticket stubs|半券|표 조각|Talons|Abrisse|Talones|Canhotos',
    shifts:'投影灯值班表|Projector shifts|映写当番|영사기 근무표|Service de projection|Projektordienst|Turnos del proyector|Turnos do projetor',
    tread:'轮印|Tracks|車輪跡|바퀴 자국|Traces|Radspur|Huellas|Rastro',
    dist:'载种车全程 / 车轮整圈数|Seed cart distance / full wheel turns|種の台車の距離 / 車輪の回転数|수레 이동 거리 / 바퀴 회전 수|Trajet du chariot / tours de roue|Weg des Samenwagens / Radumdrehungen|Trayecto del carro / vueltas de rueda|Trajeto do carrinho / voltas da roda',
    rim:'各车轮周长|Wheel circumferences|車輪の円周|바퀴 둘레|Circonférences|Radumfänge|Circunferencias|Circunferências',
    seat:'收牌人的位置，从照片左侧数|Collector’s place from the left in the photo|回収者は写真の左から|회수자는 사진 왼쪽부터|Place de la personne qui ramasse, depuis la gauche de la photo|Platz der sammelnden Person von links im Foto|Lugar de quien recoge desde la izquierda de la foto|Posição de quem recolhe a partir da esquerda da foto',
    plan:'座次图|Seating plan|座席表|좌석표|Plan de table|Sitzplan|Plano de mesa|Mapa de lugares',
    side:'从背后看座次，从左到右|Seats from behind, left to right|背後から左→右|뒤에서 왼쪽부터|De dos, de gauche à droite|Von hinten, links nach rechts|Desde atrás, de izquierda a derecha|Por trás, da esquerda para a direita',
    gate:'入场验票|Entry log|入場記録|입장 기록|Contrôle|Einlass|Control|Portaria',
    punch:'两个入场号|Both admitted numbers|入場した二番号|입장한 두 번호|Deux numéros admis|Beide Einlassnummern|Números admitidos|Números admitidos',
    pass:'个人票号|Ticket numbers|本人の券番号|개인 표 번호|Billets|Kartennummern|Entradas|Ingressos',
    relay:'展灯交接簿|Lantern rota|展示灯当番|전시등 교대표|Relais de la lampe|Laternendienst|Relevos de la lámpara|Turnos da lanterna',
    cycle:'起始时间，每隔 4 分钟换一人，循环|Start. Change every 4 minutes and repeat|開始。4分で交代、繰り返す|시작. 4분마다 교대, 반복|Début. Changement toutes les 4 min en boucle|Beginn. Alle 4 Minuten wechseln, dann von vorn|Inicio. Rotar cada 4 min en bucle|Início. Rodízio a cada 4 min em ciclo',
    old:'昨日存根|Yesterday’s copy|昨日の控え|어제 기록|Copie d’hier|Beleg von gestern|Copia de ayer|Cópia de ontem',
    other:'门卫排班|Gate shifts|門番当番|입구 근무|Service de garde|Tordienst|Turnos de portería|Turnos da portaria',
    fast:'快 {n} 分钟|{n} min fast|{n}分進み|{n}분 빠름|avance de {n} min|{n} Min. vor|adelanta {n} min|{n} min adiantado',
    slow:'慢 {n} 分钟|{n} min slow|{n}分遅れ|{n}분 느림|retard de {n} min|{n} Min. nach|atrasa {n} min|{n} min atrasado',
    record:'记录|Log|記録|기록|Relevé|Protokoll|Registro|Registro',
    exact:'标准时|Real time|正確な時刻|표준시|Heure exacte|Echte Zeit|Hora real|Hora real',
    who:'经手人|Handled by|担当|담당자|Responsable|Verantwortlich|Responsable|Responsável',
    reported:'我记得是|I remember|確か|제가 기억하기론|De mémoire|Ich denke|Recuerdo|Eu lembro',
    reason0:'倒过来读印记，再查印章。|Read the reflection backwards and match the stamp.|反射を逆に読んで印を照合。|거꾸로 읽어 도장을 대조해요.|Inversez le reflet et comparez les sceaux.|Spiegelbild umkehren und Stempel abgleichen.|Invierte el reflejo y compara sellos.|Inverta o reflexo e confira os selos.',
    reason1:'找同时带两个图案的袖章。|Only one band bears both marks.|両方の印がある腕章を探す。|두 무늬가 모두 있는 완장을 찾아요.|Un seul brassard porte les deux signes.|Nur eine Binde trägt beide Zeichen.|Solo un brazalete lleva ambas marcas.|Uma braçadeira tem as duas marcas.',
    reason2:'只算花苗和土，别把容器算进去。|Weigh only the plant and soil, excluding the pot.|鉢を除き、苗と土だけを量る。|화분은 빼고 모종과 흙만 재요.|Pesez la terre et le plant sans le pot.|Nur Erde und Pflanze wiegen, ohne Topf.|Pesa la planta y tierra sin la maceta.|Pese só a muda e a terra, sem o vaso.',
    reason3:'逐列比对，孔不能重叠，也不能缺。|Check each column for gaps or overlapping holes.|列ごとに重なりも空白もないか確認。|열마다 겹치거나 빠진 구멍을 확인해요.|Vérifiez chaque colonne, sans vide ni doublon.|Pro Spalte weder Lücke noch doppeltes Loch.|Revisa cada columna, sin huecos ni doble agujero.|Confira as colunas sem lacunas nem furos duplos.',
    reason4:'用校准后的移灯时间查值班区间。|Match the corrected move time to a projector shift.|移動時刻を直して映写当番を調べる。|이동 시각을 바로잡아 근무표와 맞춰요.|Corrigez l’heure du déplacement et vérifiez le service.|Korrigierte Zeit mit dem Projektordienst abgleichen.|Corrige la hora del traslado y busca el turno.|Corrija a hora da mudança e veja o turno.',
    reason5:'轮子转一圈走多远？|How far does one turn take the cart?|一回転で進む距離は？|한 바퀴에 얼마나 가죠?|Quelle distance en un tour ?|Wie weit reicht eine Radumdrehung?|¿Qué distancia recorre una vuelta?|Quanto anda em uma volta?',
    reason6:'面对面时，左右会互换。|Opposite viewpoints swap left and right.|向かい合うと左右が逆。|마주 보면 좌우가 바뀌어요.|Face à face, les côtés s’inversent.|Gegenüber sind links und rechts vertauscht.|De frente se invierten los lados.|De frente os lados se invertem.',
    reason7:'划掉已进厅的两个票号。|Cross out both numbers that went in.|入場済みの二番号を消す。|입장한 두 번호를 지워요.|Rayez les deux billets contrôlés.|Beide eingelassenen Nummern streichen.|Tacha los dos números que entraron.|Risque os dois números que entraram.',
    reason8:'从起始时刻到实际熄灯，每过四分钟向后移一位，末位接首位。|From the start to actual lights out, advance once per full four minutes, wrapping around.|開始から実際の消灯まで満4分ごとに一人進み、最後は先頭へ。|시작부터 실제 소등까지 4분마다 한 칸씩, 끝에서 처음으로 가요.|Du début à l’extinction réelle, avancez en boucle d’un rang par tranche de quatre minutes.|Vom Start bis zum echten Erlöschen alle vier Minuten im Kreis weiterrücken.|Desde el inicio al apagado real avanza en círculo cada cuatro minutos completos.|Do início até apagar de fato, avance em círculo a cada quatro minutos completos.'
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
