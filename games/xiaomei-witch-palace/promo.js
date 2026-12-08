(() => {
  'use strict';
  const keys = 'skip|brandNote|navStory|navPlay|play|eyebrow|titleFirst|titleLast|tagline|description|discover|playNote|palaceAlt|characterTag|artCaption|highlights|mainLevels|trials|mechanics|endings|storyTag|storyTitle|storyLead|storyBody|quote|storyFoot|worlds|playTag|playTitle|playBody|m0|d0|m1|d1|m2|d2|m3|d3|m4|d4|m5|d5|characterTitle|characterBody|design|gentleTag|gentleTitle|gentleBody|noTimer|undo|hint|save|finalPlay|actDesc0|actDesc1|actDesc2|actDesc3'.split('|');
  const copy = {
    'zh-CN': [
      '跳到正文','把快乐，藏进一页故事里','故事与世界','解谜玩法','开始冒险','中国手绘漫画 · 剧情解谜冒险','小美勇闯','女巫宫','兔耳一戴，向月光出发。',
      '陪12岁的兔耳女孩小美，走进手绘月光宫殿。24关主线、18个试炼、六类机关，一段关于勇气与重逢的解谜冒险。','翻开这段故事','点开即玩 · 手机与电脑都可以','月光下的手绘女巫宫','12岁的兔耳冒险家','一颗勇敢的心，一段月光里的约定。','游戏亮点','关主线故事','个独立试炼','类解谜机关','种温暖结局',
      '月光里的约定','一座宫殿，藏着一个没说完的故事。','外婆失踪的那一夜，只留下半张游园票。','小美戴上兔耳发箍，穿着最喜欢的公主短裙，循着纸兔的脚印走进宫殿。那里有沉睡的花、没有寄出的信，还有一位快要忘记自己名字的女巫。','“我有一点害怕，但我还想再往前走一步。”','找回24段记忆，让一个被遗忘的约定重新发光。','四幕旅程',
      '动一点脑筋，让世界亮起来','六种机关，不止一种灵光。','观察线索、收集碎片、组合钥匙。每解开一道机关，故事就向前走一点。',
      '九宫月灯','一盏牵动四邻，用几次巧妙的翻转，点亮整片月光。','联动符轮','转动一个符轮，旁边也会跟着走。找到它们的默契。','月露药剂','在瓶子间倒来倒去，把月露调成刚刚好的分量。','记忆拼序','交换相邻的记忆，把散落的往事排回原来的顺序。','镜槽光路','旋转镜槽，让一束月光穿过回廊，抵达出口。','守夜天平','重量与距离都重要。交换砝码，让两边恰好平衡。',
      '裙摆轻轻，勇气满满。','兔耳发箍、粉色公主短裙、白色运动鞋，还有装满线索的小挎包。小美的每一步，都离想见的人更近一点。','看看小美的人物设定','留一点时间，给好奇心','慢慢想，也没关系。','没有倒计时催促。可以撤销，也可以看看提示。走累了就停一会儿，月光会替你记住进度。','没有倒计时','自由撤销','分步提示','自动存档','陪小美走一程',
      '第1—6关 · 半张游园票，指向月门深处的秘密。','第7—12关 · 眠花与镜水之间，童年的约定渐渐苏醒。','第13—18关 · 跟着旧相册和纸鹤，寻找遗失的夏天。','第19—24关 · 穿过最后一道月门，听见被遗忘的名字。'
    ],
    en: [
      'Skip to content','A little joy on every page','Story & world','Puzzles','Play now','Chinese hand-drawn comics · Story & puzzles','Xiaomei &','the Witch Palace','Bunny ears on. Follow the moonlight.',
      'Join 12-year-old Xiaomei in a hand-painted moonlit palace. 24 story rooms, 18 trials and six kinds of puzzles weave a tale of courage and reunion.','Discover the story','Play in your browser · Phone or computer','A hand-painted witch palace in moonlight','A 12-year-old bunny-eared explorer','A brave heart. A promise in moonlight.','Game highlights','story rooms','extra trials','puzzle types','warm endings',
      'A promise in moonlight','A palace with a story still waiting to be told.','The night Grandma vanished, she left half a fairground ticket.','With bunny ears and her favorite princess dress, Xiaomei follows paper-rabbit footprints into a palace of sleeping flowers, unsent letters and a witch who is forgetting her own name.','“I’m a little scared. But I can take one more step.”','Recover 24 memories and bring a forgotten promise back to light.','Four acts',
      'A little thought lights up the world','Six puzzles. Many little discoveries.','Read clues, collect fragments and assemble keys. Each solved mechanism opens another piece of the story.',
      'Moon lamps','Each lamp flips its neighbors. Find the moves that light all nine.','Linked rune dials','Turn one dial and its neighbor moves too. Find their shared rhythm.','Moon-dew potions','Pour between bottles until every drop is in the right place.','Memory cards','Swap neighboring memories to restore the order of the past.','Mirror channels','Rotate channels to guide a ray of moonlight to the exit.','Keeper’s scales','Weight and distance both matter. Swap weights to find a perfect balance.',
      'A light dress. A brave heart.','Bunny ears, a pink princess dress, white sneakers and a little bag full of clues. Every step brings Xiaomei closer to someone she misses.','Explore Xiaomei’s character design','Make a little room for curiosity','Take your time.','No countdown to rush you. Undo a move or ask for a hint. Pause whenever you like; autosave keeps your place when browser storage is available.','No timer','Undo moves','Step-by-step hints','Autosave','Walk beside Xiaomei',
      'Rooms 1–6 · Half a ticket points beyond the moon gate.','Rooms 7–12 · A childhood promise stirs among flowers and reflections.','Rooms 13–18 · Albums and paper cranes lead to a forgotten summer.','Rooms 19–24 · Beyond the final gate, a forgotten name awaits.'
    ],
    ja: [
      '本文へ','ページの中に、小さな楽しみを','物語と世界','謎解き','冒険を始める','中国手描き漫画風 · 物語と謎解き','小美と','魔女の宮殿','うさ耳をつけて、月明かりの向こうへ。',
      '12歳の小美と手描きの月光宮殿へ。物語24ステージ、試練18問、6種類の仕掛けがつなぐ、勇気と再会の冒険。','物語をのぞく','ブラウザーですぐ遊べる · スマホ・パソコン対応','月明かりに浮かぶ手描きの魔女の宮殿','12歳のうさ耳冒険家','勇敢な心と、月明かりの約束。','ゲームの特徴','物語ステージ','追加の試練','種類の仕掛け','温かな結末',
      '月明かりの約束','この宮殿には、語り終えていない物語がある。','おばあちゃんが消えた夜、半分の遊園地チケットが残された。','うさ耳とお気に入りのプリンセスドレスで、紙うさぎの足跡を追う小美。宮殿には眠る花、届かなかった手紙、そして自分の名前を忘れかけた魔女が待っている。','「少し怖い。でも、もう一歩だけ進んでみたい。」','24の記憶を集め、忘れられた約束に光を灯そう。','全4幕の旅',
      'ひらめきが世界を照らす','6つの仕掛け、いくつもの発見。','手がかりを読み、かけらを集め、鍵を作る。仕掛けを解くたびに物語が進む。',
      '九つの月灯','隣の灯りも一緒に反転。工夫してすべてを灯そう。','連動する符輪','ひとつ回すと隣も動く。ぴったり合う組み合わせを探そう。','月露の薬瓶','瓶から瓶へ注いで、ちょうどよい量に分けよう。','記憶の並べ替え','隣り合う記憶を交換し、過去の順序を取り戻そう。','鏡の光路','溝を回転させ、月光を出口まで導こう。','夜守りの天秤','重さと距離を考え、おもりを交換して釣り合わせよう。',
      '軽やかなスカート、いっぱいの勇気。','うさ耳、ピンクのドレス、白いスニーカー。小さなバッグに手がかりを詰めて、会いたい人へ一歩ずつ。','小美のキャラクター設定を見る','好奇心のためのひととき','ゆっくり考えて、大丈夫。','時間制限はありません。一手戻すことも、ヒントを見ることもできます。進み具合は自動保存されます。','時間制限なし','一手戻せる','段階的なヒント','自動保存','小美と一緒に歩こう',
      '第1〜6ステージ · 半分のチケットが月の門へ導く。','第7〜12ステージ · 花と鏡の水面に幼い日の約束がよみがえる。','第13〜18ステージ · 古いアルバムと折り鶴で、失われた夏を探す。','第19〜24ステージ · 最後の月の門の先で、忘れられた名前を聞く。'
    ],
    ko: [
      '본문으로','이야기 한 장에 담긴 작은 즐거움','이야기와 세계','퍼즐','모험 시작','중국 수작업 만화풍 · 이야기 퍼즐','샤오메이와','마녀의 궁전','토끼 귀를 달고, 달빛을 향해.',
      '12살 샤오메이와 손으로 그린 달빛 궁전을 탐험하세요. 본편 24개 방, 추가 도전 18개, 여섯 가지 퍼즐로 만나는 용기와 재회의 이야기.','이야기 살펴보기','브라우저에서 바로 · 휴대폰과 컴퓨터 지원','달빛 속 손으로 그린 마녀의 궁전','12살 토끼 귀 모험가','용감한 마음, 달빛 속 약속.','게임 특징','개 이야기 방','개 추가 도전','종류의 퍼즐','가지 따뜻한 결말',
      '달빛 속 약속','궁전에는 아직 끝나지 않은 이야기가 있어요.','할머니가 사라진 밤, 반쪽짜리 놀이공원 표가 남았어요.','토끼 귀와 좋아하는 공주 드레스를 입은 샤오메이는 종이 토끼의 발자국을 따라가요. 궁전에는 잠든 꽃, 보내지 못한 편지, 자기 이름을 잊어 가는 마녀가 기다려요.','“조금 무섭지만, 한 걸음 더 가 보고 싶어.”','24개의 기억을 찾아 잊힌 약속을 다시 밝혀 주세요.','네 막의 여정',
      '작은 생각으로 세상을 밝혀요','여섯 가지 퍼즐, 수많은 발견.','단서를 읽고 조각을 모아 열쇠를 만드세요. 퍼즐을 풀 때마다 이야기가 한 걸음 나아가요.',
      '아홉 달빛 등','하나를 누르면 이웃도 바뀌어요. 모든 등을 밝혀 보세요.','연동 룬 바퀴','바퀴 하나를 돌리면 옆도 움직여요. 맞는 조합을 찾아요.','달이슬 물약','병 사이로 물약을 옮겨 정확한 양을 맞춰요.','기억 순서','이웃한 기억을 바꾸어 과거의 순서를 되찾아요.','거울 빛길','통로를 돌려 달빛을 출구까지 이끌어요.','밤지기의 저울','무게와 거리 모두 중요해요. 추를 바꾸어 균형을 맞춰요.',
      '가벼운 치맛자락, 가득한 용기.','토끼 귀, 분홍 공주 드레스, 하얀 운동화, 단서가 가득한 작은 가방. 한 걸음마다 보고 싶은 사람에게 가까워져요.','샤오메이 캐릭터 설정 보기','호기심을 위한 잠깐의 시간','천천히 생각해도 괜찮아요.','시간제한은 없어요. 되돌리거나 힌트를 볼 수 있어요. 쉬고 싶으면 잠시 멈추세요. 진행 상황은 자동으로 저장돼요.','시간제한 없음','되돌리기','단계별 힌트','자동 저장','샤오메이와 함께 걷기',
      '1~6번 방 · 반쪽 표가 달의 문 너머를 가리켜요.','7~12번 방 · 꽃과 거울 물결 사이로 어린 날의 약속이 깨어나요.','13~18번 방 · 앨범과 종이학을 따라 잃어버린 여름을 찾아요.','19~24번 방 · 마지막 문 너머, 잊힌 이름이 기다려요.'
    ],
    fr: [
      'Aller au contenu','Un peu de joie à chaque page','Histoire et univers','Énigmes','Jouer','BD chinoise dessinée à la main · Énigmes','Xiaomei et','le palais sorcier','Oreilles de lapin, cap sur le clair de lune.',
      'Accompagnez Xiaomei, 12 ans, dans un palais peint à la main : 24 salles, 18 défis et six familles d’énigmes pour une histoire de courage et de retrouvailles.','Découvrir l’histoire','Dans votre navigateur · Mobile et ordinateur','Un palais de sorcière peint au clair de lune','Une exploratrice de 12 ans aux oreilles de lapin','Un cœur courageux, une promesse au clair de lune.','Les points forts','salles du récit','défis bonus','types d’énigmes','fins chaleureuses',
      'Une promesse au clair de lune','Un palais, une histoire encore inachevée.','La nuit où Mamie a disparu, elle a laissé un demi-billet de fête foraine.','Avec ses oreilles de lapin et sa robe préférée, Xiaomei suit les traces d’un lapin de papier. Dans le palais : des fleurs endormies, des lettres jamais envoyées et une sorcière qui oublie son nom.','« J’ai un peu peur, mais je veux faire encore un pas. »','Retrouvez 24 souvenirs pour éclairer une promesse oubliée.','Un voyage en quatre actes',
      'Un peu de réflexion, un monde qui s’éclaire','Six énigmes, mille petites découvertes.','Lisez les indices, rassemblez les fragments et fabriquez les clés. Chaque mécanisme résolu fait avancer le récit.',
      'Lampes lunaires','Chaque lampe inverse ses voisines. Trouvez comment les allumer toutes.','Roues liées','Tournez une roue : sa voisine suit. Accordez leurs symboles.','Rosée de lune','Versez de flacon en flacon pour obtenir les bonnes quantités.','Souvenirs à classer','Échangez les cartes voisines pour remettre le passé dans l’ordre.','Chemins de miroirs','Tournez les conduits pour guider la lumière vers la sortie.','Balance du veilleur','Le poids et la distance comptent. Échangez les masses pour équilibrer.',
      'Une robe légère, un cœur vaillant.','Oreilles de lapin, robe rose, baskets blanches et petit sac rempli d’indices. Chaque pas rapproche Xiaomei de ceux qui lui manquent.','Voir les dessins du personnage','Un moment pour la curiosité','Prenez votre temps.','Aucun compte à rebours. Annulez un coup ou consultez un indice. Faites une pause : votre progression est sauvegardée automatiquement.','Sans chronomètre','Annuler un coup','Indices progressifs','Sauvegarde auto','Marcher avec Xiaomei',
      'Salles 1–6 · Un demi-billet mène au-delà de la porte lunaire.','Salles 7–12 · Une promesse d’enfance s’éveille parmi fleurs et reflets.','Salles 13–18 · Albums et grues de papier révèlent un été oublié.','Salles 19–24 · Derrière la dernière porte attend un nom oublié.'
    ],
    de: [
      'Zum Inhalt','Ein kleines Glück auf jeder Seite','Geschichte und Welt','Rätsel','Jetzt spielen','Chinesischer Comicstil · Rätselabenteuer','Xiaomei im','Hexenpalast','Hasenohren auf. Dem Mondlicht entgegen.',
      'Begleite die zwölfjährige Xiaomei in einen handgemalten Mondpalast. 24 Räume, 18 Prüfungen und sechs Rätselarten erzählen von Mut und Wiedersehen.','Die Geschichte entdecken','Im Browser spielen · Handy und Computer','Ein handgemalter Hexenpalast im Mondlicht','Eine zwölfjährige Entdeckerin mit Hasenohren','Ein mutiges Herz. Ein Versprechen im Mondlicht.','Das erwartet dich','Geschichtsräume','Zusatzprüfungen','Rätselarten','herzliche Enden',
      'Ein Versprechen im Mondlicht','Ein Palast mit einer unvollendeten Geschichte.','In der Nacht, als Oma verschwand, blieb eine halbe Jahrmarktkarte zurück.','Mit Hasenohren und ihrem liebsten Prinzessinnenkleid folgt Xiaomei den Spuren eines Papierhasen. Im Palast warten schlafende Blumen, ungesendete Briefe und eine Hexe, die ihren Namen vergisst.','„Ich habe etwas Angst. Aber einen Schritt möchte ich noch gehen.“','Finde 24 Erinnerungen und bring ein vergessenes Versprechen zum Leuchten.','Eine Reise in vier Akten',
      'Ein Gedanke bringt die Welt zum Leuchten','Sechs Rätsel, viele kleine Entdeckungen.','Lies Hinweise, sammle Bruchstücke und baue Schlüssel. Mit jedem gelösten Mechanismus geht die Geschichte weiter.',
      'Mondlampen','Jede Lampe schaltet ihre Nachbarn um. Bringe alle neun zum Leuchten.','Verbundene Runen','Drehst du ein Rad, bewegt sich sein Nachbar mit. Stimme die Zeichen ab.','Mondtau-Tränke','Gieße zwischen Flaschen um, bis die Mengen genau stimmen.','Erinnerungskarten','Tausche benachbarte Karten und ordne die Vergangenheit neu.','Spiegelwege','Drehe die Kanäle und leite das Mondlicht zum Ausgang.','Waage der Nacht','Gewicht und Abstand zählen. Tausche Gewichte, bis alles im Lot ist.',
      'Leichtes Kleid, großer Mut.','Hasenohren, rosa Kleid, weiße Turnschuhe und eine kleine Tasche voller Hinweise. Jeder Schritt bringt Xiaomei einem geliebten Menschen näher.','Xiaomeis Figurenentwurf ansehen','Zeit für deine Neugier','Denk in Ruhe nach.','Kein Countdown drängt dich. Nimm einen Zug zurück oder nutze einen Hinweis. Du kannst pausieren; dein Fortschritt wird automatisch gespeichert.','Ohne Zeitlimit','Züge zurücknehmen','Hinweise in Schritten','Automatisch speichern','Begleite Xiaomei',
      'Räume 1–6 · Eine halbe Karte weist hinter das Mondtor.','Räume 7–12 · Ein Kindheitsversprechen erwacht zwischen Blumen und Spiegeln.','Räume 13–18 · Alben und Papierkraniche führen in einen vergessenen Sommer.','Räume 19–24 · Hinter dem letzten Tor wartet ein vergessener Name.'
    ],
    es: [
      'Ir al contenido','Un poco de alegría en cada página','Historia y mundo','Acertijos','Jugar','Cómic chino dibujado a mano · Aventura','Xiaomei y','el palacio brujo','Orejas de conejo y rumbo a la luz de luna.',
      'Acompaña a Xiaomei, de 12 años, a un palacio pintado a mano. 24 salas, 18 desafíos y seis tipos de acertijos cuentan una historia de valentía y reencuentros.','Descubrir la historia','Juega en el navegador · Móvil y ordenador','Un palacio de bruja pintado bajo la luna','Una exploradora de 12 años con orejas de conejo','Un corazón valiente. Una promesa bajo la luna.','Lo que te espera','salas de historia','desafíos extra','tipos de acertijo','finales entrañables',
      'Una promesa bajo la luna','Un palacio con una historia aún por terminar.','La noche en que desapareció la abuela, dejó media entrada de feria.','Con orejas de conejo y su vestido favorito, Xiaomei sigue las huellas de un conejo de papel. En el palacio hay flores dormidas, cartas sin enviar y una bruja que empieza a olvidar su nombre.','«Tengo un poco de miedo, pero quiero dar un paso más».','Recupera 24 recuerdos para iluminar una promesa olvidada.','Un viaje en cuatro actos',
      'Una idea puede iluminar el mundo','Seis acertijos, muchos descubrimientos.','Lee pistas, reúne fragmentos y crea llaves. Cada mecanismo resuelto abre otro capítulo de la historia.',
      'Luces de luna','Cada lámpara cambia sus vecinas. Busca cómo encender las nueve.','Ruedas enlazadas','Gira una rueda y su vecina también se mueve. Alinea los símbolos.','Rocío de luna','Vierte entre frascos hasta conseguir las cantidades exactas.','Orden de recuerdos','Intercambia cartas vecinas para devolver al pasado su orden.','Caminos de espejos','Gira los canales para guiar la luz lunar hasta la salida.','Balanza del guardián','Importan el peso y la distancia. Intercambia pesas hasta equilibrar.',
      'Vestido ligero, corazón valiente.','Orejas de conejo, vestido rosa, zapatillas blancas y un bolso lleno de pistas. Cada paso acerca a Xiaomei a alguien que echa de menos.','Ver el diseño de Xiaomei','Un momento para la curiosidad','Piensa sin prisa.','No hay cuenta atrás. Deshaz un movimiento o pide una pista. Puedes descansar: tu progreso se guarda automáticamente.','Sin cronómetro','Deshacer','Pistas por pasos','Guardado automático','Camina con Xiaomei',
      'Salas 1–6 · Media entrada señala más allá de la puerta lunar.','Salas 7–12 · Una promesa infantil despierta entre flores y reflejos.','Salas 13–18 · Álbumes y grullas de papel revelan un verano olvidado.','Salas 19–24 · Tras la última puerta espera un nombre olvidado.'
    ],
    'pt-BR': [
      'Ir para o conteúdo','Um pouco de alegria em cada página','História e mundo','Enigmas','Jogar','Quadrinhos chineses desenhados à mão · Aventura','Xiaomei e','o palácio da bruxa','Orelhas de coelho e rumo ao luar.',
      'Acompanhe Xiaomei, de 12 anos, em um palácio pintado à mão. São 24 salas, 18 desafios e seis tipos de enigmas em uma história de coragem e reencontros.','Descobrir a história','Jogue no navegador · Celular e computador','Um palácio de bruxa pintado sob o luar','Uma exploradora de 12 anos com orelhas de coelho','Um coração valente. Uma promessa ao luar.','Destaques do jogo','salas da história','desafios extras','tipos de enigma','finais acolhedores',
      'Uma promessa ao luar','Um palácio com uma história ainda por contar.','Na noite em que a vovó sumiu, deixou metade de um ingresso de parque.','De orelhas de coelho e vestido favorito, Xiaomei segue as pegadas de um coelho de papel. No palácio há flores adormecidas, cartas nunca enviadas e uma bruxa que está esquecendo o próprio nome.','“Estou com um pouco de medo, mas quero dar mais um passo.”','Recupere 24 memórias e ilumine uma promessa esquecida.','Uma jornada em quatro atos',
      'Uma ideia pode iluminar o mundo','Seis enigmas, muitas descobertas.','Leia pistas, recolha fragmentos e monte chaves. Cada mecanismo resolvido revela mais um pedaço da história.',
      'Luzes da lua','Cada lâmpada muda suas vizinhas. Descubra como acender as nove.','Rodas conectadas','Gire uma roda e a vizinha também anda. Combine os símbolos.','Orvalho da lua','Despeje entre frascos até chegar às quantidades certas.','Ordem das memórias','Troque cartas vizinhas para devolver a ordem ao passado.','Caminhos de espelhos','Gire os canais e leve o luar até a saída.','Balança do guardião','Peso e distância importam. Troque os pesos para equilibrar os lados.',
      'Vestido leve, coragem de sobra.','Orelhas de coelho, vestido rosa, tênis brancos e uma bolsinha cheia de pistas. Cada passo aproxima Xiaomei de quem ela sente falta.','Ver o desenho da personagem','Um momento para a curiosidade','Pense com calma.','Não há contagem regressiva. Desfaça uma jogada ou peça uma dica. Pode fazer uma pausa: seu progresso é salvo automaticamente.','Sem cronômetro','Desfazer jogadas','Dicas por etapas','Salvamento automático','Caminhe com Xiaomei',
      'Salas 1–6 · Meio ingresso aponta para além do portão lunar.','Salas 7–12 · Uma promessa de infância desperta entre flores e reflexos.','Salas 13–18 · Álbuns e tsurus revelam um verão esquecido.','Salas 19–24 · Depois do último portão, um nome esquecido espera.'
    ]
  };
  const catalog = {};
  for (const [language, values] of Object.entries(copy)) {
    if (values.length !== keys.length) throw new Error(`Incomplete promo translation: ${language}`);
    catalog[language] = Object.fromEntries(keys.map((key, i) => [key, values[i]]));
  }
  const i18n = window.BooplandI18n;
  i18n.register('palacePromo', catalog);
  let currentAct = 0;
  const tabs = [...document.querySelectorAll('.journey-tabs button')];
  const art = document.getElementById('journey-art');
  const caption = document.getElementById('journey-caption');
  function render() {
    document.title = `${i18n.t('palace.title')} · ${i18n.t('palacePromo.tagline')}`;
    art.dataset.act = String(currentAct);
    art.setAttribute('aria-label', i18n.t(`palace.act${currentAct}`));
    caption.textContent = i18n.t(`palacePromo.actDesc${currentAct}`);
    tabs.forEach((button, index) => button.setAttribute('aria-pressed', String(index === currentAct)));
  }
  tabs.forEach((button, index) => button.addEventListener('click', () => { currentAct = index; render(); }));
  window.addEventListener('boopland:languagechange', render);
  render();

  const dialog = document.getElementById('design-dialog');
  let opener;
  for (const id of ['view-design', 'design-image']) {
    document.getElementById(id).addEventListener('click', event => {
      opener = event.currentTarget;
      dialog.showModal();
    });
  }
  document.getElementById('close-design').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => opener?.focus());
})();
