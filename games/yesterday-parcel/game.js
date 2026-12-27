/* Boopland · paper workshop */
(() => {
  'use strict';
  const slug = 'yesterday-parcel',
    serial = 466,
    count = 12,
    story = serial === 442 || serial === 466;
  const text = {
    title: [
      '寄给昨天的伞',
      'An Umbrella for Yesterday',
      '昨日へ送る傘',
      '어제로 보낸 우산',
      'Un parapluie pour hier',
      'Ein Schirm für gestern',
      'Un paraguas para ayer',
      'Um guarda-chuva para ontem',
    ],
    desc: [
      '把礼物寄回昨天。愿望实现后，今天还能找到同样的礼物寄出去吗？',
      'Send a gift back to yesterday. Once the wish comes true, can you still find the same gift today?',
      '昨日に贈り物を届けよう。願いがかなった今日、同じ品をまた送れるかな？',
      '어제로 선물을 보내세요. 소원이 이뤄진 오늘 같은 선물을 다시 찾을 수 있을까요?',
      'Envoyez un cadeau à hier. Une fois le vœu réalisé, retrouverez-vous ce cadeau aujourd’hui ?',
      'Schicke ein Geschenk ins Gestern. Findest du es heute noch, nachdem der Wunsch erfüllt wurde?',
      'Envía un regalo al ayer. Una vez cumplido el deseo, ¿puedes encontrar ese regalo hoy?',
      'Envie um presente para ontem. Depois de realizar o desejo, ainda encontrará o mesmo presente hoje?',
    ],
    album: ['作品册', 'Gallery', '作品集', '작품집', 'Galerie', 'Galerie', 'Galería', 'Galeria'],
    help: ['玩法', 'How to play', '遊び方', '게임 방법', 'Règles', 'Anleitung', 'Cómo jugar', 'Como jogar'],
    undo: ['撤销', 'Undo', '戻す', '되돌리기', 'Annuler', 'Zurück', 'Deshacer', 'Desfazer'],
    reset: ['重来', 'Restart', 'やり直す', '다시 시작', 'Rejouer', 'Neustart', 'Reiniciar', 'Reiniciar'],
    menu: ['选关', 'Levels', 'ステージ', '단계', 'Niveaux', 'Stufen', 'Niveles', 'Fases'],
    free: [
      '自由创作',
      'Free play',
      '自由制作',
      '자유 창작',
      'Création libre',
      'Freies Spiel',
      'Modo libre',
      'Modo livre',
    ],
    next: ['下一关', 'Next', '次へ', '다음', 'Suite', 'Weiter', 'Siguiente', 'Avançar'],
    done: ['完成', 'Finish', '完成', '완성', 'Finir', 'Fertig', 'Terminar', 'Concluir'],
    close: ['关闭', 'Close', '閉じる', '닫기', 'Fermer', 'Schließen', 'Cerrar', 'Fechar'],
    back: ['继续调整', 'Edit', '手直し', '수정', 'Retoucher', 'Bearbeiten', 'Editar', 'Editar'],
    save: ['收藏', 'Keep', '保存', '저장', 'Garder', 'Sichern', 'Guardar', 'Salvar'],
    download: [
      '下载图片',
      'Save PNG',
      '画像保存',
      '이미지 저장',
      'Image PNG',
      'Bild laden',
      'Imagen PNG',
      'Baixar PNG',
    ],
    saved: ['已收藏', 'Saved', '保存済み', '저장됨', 'Enregistré', 'Gesichert', 'Guardada', 'Salvo'],
    empty: [
      '完成作品后，点收藏就能留在这里。',
      'Finish a piece and tap Keep to display it here.',
      '作品が完成したら保存して、ここに飾りましょう。',
      '작품을 완성하고 저장하면 여기에 표시돼요.',
      'Terminez une œuvre et touchez Garder pour l’exposer ici.',
      'Mit Sichern kommt dein fertiges Werk hierher.',
      'Termina una obra y toca Guardar para verla aquí.',
      'Termine uma obra e toque em Salvar para exibi-la aqui.',
    ],
    complete: [
      '完成啦！',
      'All done!',
      'できた！',
      '완성했어요!',
      'Bravo !',
      'Geschafft!',
      '¡Listo!',
      'Pronto!',
    ],
    all: [
      '全部过关！',
      'All clear!',
      '全ステージ達成！',
      '모두 완료!',
      'Tout est réussi !',
      'Alles geschafft!',
      '¡Todo superado!',
      'Tudo concluído!',
    ],
    again: [
      '再试一试',
      'Try again',
      'もう一度',
      '다시 도전',
      'Encore un essai',
      'Neuer Versuch',
      'Prueba otra vez',
      'Tente de novo',
    ],
    local: [
      '已留在本次作品册，下载可永久保留。',
      'Kept for this visit. Download a copy to keep it.',
      '今回は一時保存です。画像も保存してください。',
      '이번에만 보관돼요. 이미지를 다운로드하세요.',
      'Gardé pour cette visite. Téléchargez une copie.',
      'Nur für diese Sitzung. Lade eine Kopie herunter.',
      'Solo para esta sesión. Descarga una copia.',
      'Só nesta sessão. Baixe uma cópia.',
    ],
    recent: [
      '保留最近 12 件作品',
      'Last 12 creations',
      '最近の12作品',
      '최근 작품 12개',
      'Les 12 dernières œuvres',
      'Die letzten 12 Werke',
      'Últimas 12 obras',
      'Últimas 12 obras',
    ],
    style: ['换色', 'Colors', '色替え', '색상', 'Couleurs', 'Farben', 'Colores', 'Cores'],
    hint: ['提示', 'Hint', 'ヒント', '힌트', 'Indice', 'Tipp', 'Pista', 'Dica'],
    view: ['欣赏', 'View', '見る', '보기', 'Voir', 'Ansehen', 'Ver', 'Ver'],
    retry: ['重玩', 'Replay', 'もう一回', '다시 하기', 'Rejouer', 'Erneut', 'Repetir', 'Repetir'],
    resume: ['继续', 'Resume', '続ける', '계속', 'Reprendre', 'Weiter', 'Continuar', 'Continuar'],
    draft: ['未完草稿', 'Draft', '下書き', '초안', 'Brouillon', 'Entwurf', 'Borrador', 'Rascunho'],
    regular: ['主线', 'Main', '本編', '기본', 'Base', 'Basis', 'Normal', 'Normal'],
    revise: [
      '打开副本',
      'Edit a copy',
      '複製して編集',
      '사본 열기',
      'Modifier une copie',
      'Kopie bearbeiten',
      'Editar copia',
      'Editar cópia',
    ],
    guide2: ['参考', 'Guide', '見本', '참고', 'Modèle', 'Vorlage', 'Modelo', 'Modelo'],
    exit: ['返回', 'Back', '戻る', '뒤로', 'Retour', 'Zurück', 'Volver', 'Voltar'],
    test: ['试一试', 'Test', '試す', '시험', 'Essai', 'Test', 'Probar', 'Testar'],
    branch: ['回信簿', 'Replies', '返信帳', '답장', 'Réponses', 'Postbuch', 'Respuestas', 'Respostas'],
    guide: [
      '点选下方礼物。昨天必须实现心愿，今天也要有同样的物品能寄回。画面左边看愿望，右边看回礼。',
      'Pick a gift. Yesterday’s wish must come true on the left. Today, on the right, the same gift must be available to send back.',
      '下から贈り物を選びます。左で昨日の願いをかなえ、右で今日も同じ品を送り返せるようにしましょう。',
      '선물을 고르세요. 왼쪽의 어제 소원을 이루고 오른쪽의 오늘 같은 물건을 다시 보낼 수 있어야 해요.',
      'Choisissez un objet. À gauche le vœu d’hier doit se réaliser. À droite on doit pouvoir renvoyer le même objet aujourd’hui.',
      'Wähle ein Geschenk. Links muss sich der Wunsch von gestern erfüllen, rechts muss heute derselbe Gegenstand zum Versenden bereitstehen.',
      'Elige un regalo. A la izquierda se debe cumplir el deseo de ayer. A la derecha debe haber un regalo igual para enviar hoy.',
      'Escolha um presente. À esquerda o desejo de ontem precisa se realizar. À direita é preciso ter um presente igual para enviar hoje.',
    ],
    extra: [
      '第七封起，先选谁收到第一封信。用掉的东西也可能由第二位朋友补上。点上方头像可以回到第一封改寄。',
      'From letter seven, pick who goes first. The second friend can replace a spent gift. Tap a portrait to revise the first letter.',
      '七通目からは順番も選びます。使い切った品は二人目がお返しできるかも。顔を押すと一通目を変更できます。',
      '일곱 번째부터 순서를 골라요. 두 번째 친구가 쓴 물건을 채워 줄 수도 있어요. 얼굴을 눌러 첫 편지를 바꿔요.',
      'Dès la septième lettre, choisissez qui commence. Le second ami peut remplacer un cadeau usé. Touchez un portrait pour modifier la première lettre.',
      'Ab Brief sieben zählt die Reihenfolge. Der zweite Freund kann verbrauchte Dinge ersetzen. Ein Porträt führt zurück zum ersten Brief.',
      'Desde la séptima carta importa el orden. El segundo amigo puede reponer un regalo gastado. Toca un retrato para cambiar la primera carta.',
      'Da sétima carta em diante a ordem importa. O segundo amigo pode repor algo usado. Toque no retrato para alterar a primeira carta.',
    ],
    rules: [
      '每个愿望都有三种可能的过去。收集没能寄出的日子，也把它们读给朋友听。',
      'Each wish has three possible pasts. Collect the days you couldn’t mail, too.',
      '一つの願いに三つの過去。送れなかった日も集めてね。',
      '소원마다 세 가지 과거가 있어요. 보내지 못한 날도 모아 보세요.',
      'Chaque vœu a trois passés. Conservez aussi les jours impossibles à poster.',
      'Jeder Wunsch hat drei Vergangenheiten. Sammle auch die unversendbaren Tage.',
      'Cada deseo tiene tres pasados. Colecciona también los días que no pudiste enviar.',
      'Cada desejo tem três passados. Colecione também os dias que não pôde enviar.',
    ],
    yesterday: ['昨天', 'Yesterday', '昨日', '어제', 'Hier', 'Gestern', 'Ayer', 'Ontem'],
    today: ['今天', 'Today', '今日', '오늘', 'Aujourd’hui', 'Heute', 'Hoy', 'Hoje'],
    send: ['寄回去', 'Send back', '送り返す', '보내기', 'Renvoyer', 'Senden', 'Enviar', 'Enviar'],
    nextMail: [
      '寄第二封',
      'Next letter',
      '二通目へ',
      '다음 편지',
      'Lettre suivante',
      'Zweiter Brief',
      'Otra carta',
      'Outra carta',
    ],
    reverse: [
      '换先后',
      'Swap order',
      '順番を逆に',
      '순서 바꾸기',
      'Inverser',
      'Tauschen',
      'Invertir',
      'Inverter',
    ],
    reviseMail: [
      '改第一封',
      'First letter',
      '一通目へ',
      '첫 편지',
      'Première lettre',
      'Erster Brief',
      'Primera carta',
      'Primeira carta',
    ],
    choose: [
      '选一件礼物，看看昨天和今天',
      'Pick a gift to see both days.',
      '贈り物を選んで両方の日を見よう。',
      '선물을 골라 두 날을 살펴봐요.',
      'Choisissez un objet pour voir les deux jours.',
      'Ein Geschenk zeigt dir beide Tage.',
      'Elige un regalo para ver ambos días.',
      'Escolha um presente para ver os dois dias.',
    ],
    lost: [
      '心愿实现了，可今天拿什么寄回去？',
      'Wish granted. What can you send back?',
      '願いはかなったけど何を送り返す？',
      '소원은 이뤘지만 무엇을 돌려보낼까요?',
      'Vœu exaucé. Que renvoyer ?',
      'Wunsch erfüllt. Was schickst du zurück?',
      'Deseo cumplido. ¿Qué enviarás hoy?',
      'Desejo realizado. O que enviar hoje?',
    ],
    miss: [
      '礼物还在，却没能实现心愿。',
      'The gift remains, the wish is unfulfilled.',
      '品はあるけど願いはかなわなかった。',
      '선물은 있지만 소원은 이루지 못했어요.',
      'Le cadeau reste, le vœu attend.',
      'Geschenk da, Wunsch noch offen.',
      'Hay regalo, pero falta el deseo.',
      'O presente ficou, mas falta o desejo.',
    ],
    wrong: [
      '再读读联络信。谁应该先送出什么？',
      'Reread the note. Who sends what first?',
      '手紙を読み返そう。誰に何を先に送る？',
      '쪽지를 다시 읽고 누구에게 먼저 무엇을 보낼지 생각해요.',
      'Relisez le mot. À qui envoyer quoi en premier ?',
      'Lies die Notiz. Wer braucht welches Geschenk zuerst?',
      'Relee la nota. ¿Qué se envía primero y a quién?',
      'Releia o bilhete. Quem precisa de quê primeiro?',
    ],
    together: [
      '两份礼物都能寄回去了',
      'Both gifts can go back.',
      '二つとも送り返せるね。',
      '두 선물 다 보낼 수 있어요.',
      'Les deux cadeaux peuvent repartir.',
      'Beide Geschenke gehen zurück.',
      'Se pueden enviar ambos regalos.',
      'Os dois presentes podem voltar.',
    ],
    loop: [
      '这件回礼刚好能寄给昨天。',
      'This gift can go back to yesterday.',
      'この品なら昨日へ送り返せるね。',
      '이제 어제로 보낼 수 있어요.',
      'Ce cadeau peut repartir vers hier.',
      'Dieses Geschenk geht ins Gestern.',
      'Este regalo puede volver al ayer.',
      'Este presente pode voltar para ontem.',
    ],
    blocked: [
      '还在等朋友的帮助。',
      'Still waiting for help.',
      'まだ友達を待っている。',
      '친구를 기다리고 있어요.',
      'On attend de l’aide.',
      'Wartet noch auf Hilfe.',
      'Aún espera ayuda.',
      'Ainda espera ajuda.',
    ],
    w0: [
      '赶上校庆合影',
      'Join the school photo',
      '記念写真に間に合う',
      '학교 기념사진 찍기',
      'Photo de classe',
      'Zum Klassenfoto',
      'Llegar a la foto escolar',
      'Chegar à foto escolar',
    ],
    w1: [
      '点亮街角小店',
      'Light the corner shop',
      '店を明るくする',
      '가게 밝히기',
      'Éclairer la boutique',
      'Den Laden erhellen',
      'Iluminar la tienda',
      'Iluminar a loja',
    ],
    w2: [
      '送花去医院',
      'Bring flowers to the ward',
      '病室へ花を届ける',
      '병원에 꽃 배달하기',
      'Fleurs à l’hôpital',
      'Blumen zur Klinik',
      'Flores al hospital',
      'Flores ao hospital',
    ],
    w3: [
      '接奶奶过河',
      'Ferry Grandma home',
      '祖母を船で迎える',
      '할머니 모시고 강 건너기',
      'Ramener mamie en bac',
      'Oma über den Fluss',
      'Traer a abuela en barco',
      'Trazer a avó de barco',
    ],
    w4: [
      '赶上最后一曲',
      'Play the last song',
      '最後の曲を演奏する',
      '마지막 곡 연주하기',
      'Jouer le dernier air',
      'Das letzte Lied spielen',
      'Tocar la última canción',
      'Tocar a última música',
    ],
    w5: [
      '缝好旧被子',
      'Mend the old quilt',
      '古い布団を繕う',
      '낡은 이불 꿰매기',
      'Recoudre la couette',
      'Die Decke flicken',
      'Coser la vieja colcha',
      'Costurar a colcha',
    ],
    before0: [
      '没车票，躲进伞铺，买了把红伞。',
      'No fare. I sheltered in a shop and bought a red umbrella.',
      '切符がなく傘屋で雨宿りして赤い傘を買った。',
      '표가 없어 가게에서 비를 피하며 빨간 우산을 샀어.',
      'Sans billet, je me suis abrité chez le marchand et j’ai acheté un parapluie rouge.',
      'Ohne Ticket suchte ich Schutz im Laden und kaufte einen roten Schirm.',
      'Sin billete me refugié en la tienda y compré un paraguas rojo.',
      'Sem passagem me abriguei na loja e comprei um guarda-chuva vermelho.',
    ],
    before1: [
      '一停电，巷子黑得认不出家。',
      'The power cut left our street unrecognizable.',
      '停電で家が分からないほど道が暗い。',
      '정전으로 골목이 어두워 집도 안 보였어.',
      'La panne a plongé la rue dans le noir.',
      'Stromausfall. Unsere Gasse war stockdunkel.',
      'El apagón dejó la calle a oscuras.',
      'Faltou luz. A rua ficou irreconhecível.',
    ],
    before2: [
      '出院前，想让你看看春天。',
      'I want you to see spring before you leave the hospital.',
      '退院する前に春を見せてあげたい。',
      '퇴원 전에 봄을 보여 주고 싶어.',
      'Je veux t’apporter le printemps avant ta sortie.',
      'Noch im Krankenhaus sollst du den Frühling sehen.',
      'Quiero llevarte la primavera antes del alta.',
      'Quero mostrar a primavera antes da alta.',
    ],
    before3: [
      '奶奶说，河对岸亮灯就回家。',
      'Grandma promised to come home at lamplight.',
      '祖母は対岸に明かりがともったら帰ると言った。',
      '할머니는 건너편에 불이 켜지면 오신댔어.',
      'Mamie rentrera dès que les lampes s’allumeront.',
      'Oma wollte bei Lampenlicht heimkommen.',
      'La abuela volvería al encenderse las luces.',
      'A avó voltaria ao acenderem as luzes.',
    ],
    before4: [
      '台下空着一个座位，是留给你的。',
      'I saved a seat for you in the audience.',
      '客席の一つは君のために空けてある。',
      '네 자리를 하나 비워 뒀어.',
      'Je t’ai gardé une place dans le public.',
      'Im Publikum ist ein Platz für dich frei.',
      'Te reservé un asiento en el público.',
      'Guardei um lugar para você na plateia.',
    ],
    before5: [
      '被子破了。里面藏着你小时候的花布。',
      'The torn quilt showed the print you wore as a child.',
      '破れた布団から子供の頃の花柄の服が見えた。',
      '터진 이불 속에 네 어릴 적 꽃무늬 옷이 있었어.',
      'Dans la couette déchirée, ta robe d’enfant.',
      'Im Riss der Decke sah ich deinen Kinderstoff.',
      'En el roto asomaba la tela de tu infancia.',
      'Na colcha rasgada apareceu seu tecido de infância.',
    ],
    r0: [
      '撑伞步行上山，赶上了合影。/山顶风吹坏了红伞，也没买新伞。',
      'I walked uphill under the umbrella in time for the photo./The wind broke it. I never bought another.',
      '傘で山を登り写真に間に合った。/風で傘が壊れ、新しい傘も買っていない。',
      '우산을 쓰고 산에 올라 사진을 찍었어./바람에 망가졌고 새 우산은 안 샀어.',
      'À pied sous mon parapluie, pile pour la photo./Le vent l’a cassé. Je n’en ai pas racheté.',
      'Zu Fuß mit Schirm kam ich rechtzeitig an./Der Wind zerbrach ihn. Einen neuen kaufte ich nie.',
      'Subí con paraguas y llegué a la foto./El viento lo rompió y no compré otro.',
      'Subi com o guarda-chuva a tempo da foto./O vento quebrou e não comprei outro.',
    ],
    r1: [
      '留在山脚照相馆帮忙，错过了校庆。/店主送我一台旧相机。',
      'I helped at the studio and missed the festival./The owner gave me a used camera.',
      '写真館を手伝い学園祭に遅れた。/店主に古いカメラをもらった。',
      '사진관 일을 돕느라 축제를 놓쳤어./주인이 헌 카메라를 주셨어.',
      'J’ai raté la fête en aidant au studio./On m’a offert un vieil appareil.',
      'Beim Helfen im Fotoladen verpasste ich das Fest./Ich bekam eine alte Kamera.',
      'Ayudé en el estudio y perdí la fiesta./El dueño me regaló una cámara usada.',
      'Ajudei no estúdio e perdi a festa./O dono me deu uma câmera usada.',
    ],
    r2: [
      '搭上末班校车，赶上了合影。/凭校庆入场章领到新车票。',
      'The last school bus got me to the photo./My festival stamp earned a new ticket.',
      '最終バスで写真に間に合った。/入場印で新しい切符をもらえた。',
      '마지막 통학 버스로 사진을 찍었어./입장 도장으로 새 표를 받았어.',
      'Dernier bus, juste à temps pour la photo./Le tampon de la fête donne un billet neuf.',
      'Mit dem letzten Bus kam ich zum Foto./Der Feststempel brachte ein neues Ticket.',
      'Llegué a la foto en el último autobús./El sello de la fiesta me dio otro billete.',
      'Cheguei à foto no último ônibus./O carimbo da festa me deu outra passagem.',
    ],
    r3: [
      '烛光下，小店重新开张。/天亮前蜡烛燃尽了。',
      'We reopened by candlelight./The candle burned down by dawn.',
      'ろうそくで店を再開。/朝には燃え尽きた。',
      '촛불로 가게를 열었어./새벽에 다 탔어.',
      'Ouverture à la bougie./Elle a fondu avant l’aube.',
      'Bei Kerzenlicht war offen./Am Morgen war die Kerze weg.',
      'Abrimos a la luz de la vela./Se consumió antes del alba.',
      'Abrimos à luz de vela./De manhã ela acabou.',
    ],
    r4: [
      '灯笼照亮了招牌。/老板送了一盏谢礼。',
      'The lantern lit the sign./The owner gave me another lantern.',
      '提灯で看板が見えた。/お礼に提灯をもらった。',
      '등불로 간판이 보였어./주인이 등불을 선물했어.',
      'La lanterne éclaire l’enseigne./Le patron m’en offre une.',
      'Die Laterne erhellte das Schild./Zum Dank bekam ich eine zweite.',
      'El farol iluminó el letrero./El dueño me regaló otro.',
      'A lanterna iluminou a placa./O dono me deu outra.',
    ],
    r5: [
      '用硬币敲了半天门，没人应。/只好带回这枚硬币。',
      'I knocked with a coin. No answer./I brought the coin home.',
      '硬貨で戸を叩いたが返事なし。/硬貨は持ち帰った。',
      '동전으로 문을 두드려도 조용했어./동전을 가져왔어.',
      'J’ai frappé avec la pièce, sans réponse./J’ai gardé la pièce.',
      'Klopfen mit der Münze half nicht./Die Münze kam wieder mit.',
      'Llamé con la moneda. Nadie abrió./Conservé la moneda.',
      'Bati com a moeda. Ninguém abriu./Guardei a moeda.',
    ],
    r6: [
      '推车把整园春色送进病房。/医院送我一辆闲置的推车。',
      'I wheeled spring into the ward./The hospital gave me a spare cart.',
      '台車で病室に春を届けた。/病院に予備の台車をもらった。',
      '수레에 봄을 싣고 병실로 갔어./병원에서 남는 수레를 줬어.',
      'Une charrette de printemps à l’hôpital./On m’a offert une vieille charrette.',
      'Ein Wagen Frühling für die Klinik./Ich bekam einen freien Wagen.',
      'Llevé flores al hospital en carro./Me dieron otro carro libre.',
      'Levei flores de carrinho ao quarto./Ganhei outro carrinho.',
    ],
    r7: [
      '约好来年一起种花，没带鲜花。/花籽还在口袋里。',
      'We planned next year’s garden. No flowers yet./The seeds stayed in my pocket.',
      '来年の庭を約束。花はまだない。/種はポケットの中。',
      '내년 정원을 약속했지만 꽃은 없었어./씨앗은 주머니에 있어.',
      'Jardin prévu pour l’an prochain, sans fleurs./Les graines sont dans ma poche.',
      'Blumen erst im nächsten Jahr./Die Samen blieben in der Tasche.',
      'Planeamos el jardín sin flores aún./Las semillas siguen en el bolsillo.',
      'Planejamos o jardim, sem flores ainda./As sementes ficaram no bolso.',
    ],
    r8: [
      '扎了束花，放在你的床边。/丝带留在花束上。',
      'I left a bouquet at your bedside./The ribbon stayed on the flowers.',
      '枕元に花束を置いた。/リボンは花束のまま。',
      '침대 곁에 꽃을 뒀어./리본도 꽃에 묶여 있어.',
      'Un bouquet près de ton lit./Le ruban est resté autour.',
      'Ein Strauß stand am Bett./Das Band blieb daran.',
      'Dejé un ramo junto a tu cama./El lazo quedó en el ramo.',
      'Deixei flores junto à cama./A fita ficou no buquê.',
    ],
    r9: [
      '寄信约奶奶，船已经开了。/信退回来了。',
      'My note came after the boat left./The letter came back.',
      '手紙は船に間に合わず。/手紙が戻った。',
      '편지보다 배가 빨랐어./편지가 돌아왔어.',
      'Lettre arrivée après le départ./Elle est revenue.',
      'Der Brief verpasste die Fähre./Er kam zurück.',
      'La carta perdió el barco./Llegó devuelta.',
      'A carta perdeu a balsa./Voltou para mim.',
    ],
    r10: [
      '投币上船，接到了奶奶。/硬币进了票箱。',
      'One coin got us across./The coin stayed in the fare box.',
      '硬貨を入れて祖母を迎えた。/硬貨は料金箱の中。',
      '동전을 내고 할머니를 모셔 왔어./동전은 요금함에 있어.',
      'Une pièce pour la traversée./Elle reste dans la caisse.',
      'Mit einer Münze kamen wir über den Fluss./Die Münze blieb in der Kasse.',
      'La moneda pagó la travesía./Se quedó en la caja.',
      'A moeda pagou a viagem./Ficou no caixa.',
    ],
    r11: [
      '拿票接奶奶回家。/奶奶把备用船票塞给了我。',
      'The ticket took Grandma home./She slipped me her spare ticket.',
      '切符で祖母を家へ。/予備の切符を渡してくれた。',
      '표로 할머니를 모셔 왔어./할머니가 남는 표를 주셨어.',
      'Le billet a ramené mamie./Elle m’a donné un autre billet.',
      'Mit Ticket kam Oma heim./Sie gab mir das Ersatzticket.',
      'Volvimos con el billete./La abuela me dio otro de reserva.',
      'Voltamos com a passagem./A avó me deu outra.',
    ],
    r12: [
      '铃声正好赶上了尾奏。/铃铛掉进了舞台缝。',
      'The bell rang for the finale./It fell through the stage.',
      '鈴で最後の音を鳴らした。/鈴は舞台の隙間へ。',
      '종으로 마지막 음을 냈어./무대 틈으로 떨어졌어.',
      'La cloche a sonné au final./Elle est tombée sous la scène.',
      'Die Glocke läutete zum Schluss./Sie fiel unter die Bühne.',
      'La campana sonó al final./Cayó bajo el escenario.',
      'O sino tocou no final./Caiu sob o palco.',
    ],
    r13: [
      '跟着鼓点上台，演完最后一曲。/乐队给我一只纪念鼓。',
      'I drummed through the last song./The band gave me a souvenir drum.',
      '太鼓で最後まで演奏した。/記念の太鼓をもらった。',
      '북으로 마지막 곡을 연주했어./악단이 기념 북을 줬어.',
      'J’ai fini le morceau au tambour./Le groupe m’en a offert un.',
      'Ich trommelte bis zum Ende./Die Band schenkte mir eine Trommel.',
      'Toqué el tambor hasta el final./La banda me regaló otro.',
      'Toquei tambor até o fim./A banda me deu outro tambor.',
    ],
    r14: [
      '系好领结，掌声已经散了。/解下完好的丝带。',
      'By the time I tied my bow it was over./I untied the ribbon.',
      '蝶結びの間に終演。/リボンをほどいた。',
      '리본 매는 사이 끝났어./리본을 풀었어.',
      'Le temps de nouer mon ruban, trop tard./J’ai défait le ruban.',
      'Beim Binden verpasste ich das Lied./Das Band nahm ich ab.',
      'Anudé el lazo demasiado tarde./Lo desaté intacto.',
      'Amarrei o laço tarde demais./Desfiz a fita.',
    ],
    r15: [
      '拍了张破被子的照片，没舍得动。/相机还在。',
      'I only dared photograph the tear./I kept the camera.',
      '破れ目を撮るだけだった。/カメラは手元に。',
      '찢어진 곳을 찍기만 했어./카메라는 있어.',
      'J’ai juste pris la déchirure en photo./Je garde l’appareil.',
      'Ich knipste nur den Riss./Die Kamera blieb hier.',
      'Solo fotografié el roto./Guardé la cámara.',
      'Só fotografei o rasgo./Guardei a câmera.',
    ],
    r16: [
      '最后一针，花布又藏进被窝。/针断在了顶针上。',
      'One last stitch tucked the print inside./The needle broke on my thimble.',
      '最後の一針で布を包んだ。/指ぬきで針が折れた。',
      '마지막 한 땀으로 천을 덮었어./골무에 바늘이 부러졌어.',
      'Un dernier point a caché le tissu./L’aiguille s’est cassée.',
      'Ein Stich versteckte den Stoff./Die Nadel zerbrach am Fingerhut.',
      'La última puntada ocultó la tela./La aguja se rompió.',
      'O último ponto cobriu o tecido./A agulha quebrou.',
    ],
    r17: [
      '用彩线把破洞绣成花。/在夹层里找回旧线轴。',
      'I sewed a flower over the hole./Inside I found our old spool.',
      '穴に花を刺繍した。/中に古い糸巻きがあった。',
      '구멍에 꽃을 수놓았어./안에서 옛 실타래를 찾았어.',
      'Une fleur brodée sur le trou./La vieille bobine était dedans.',
      'Eine Blume über dem Loch./Innen lag die alte Garnrolle.',
      'Bordé una flor en el agujero./Dentro hallé el viejo carrete.',
      'Bordei uma flor sobre o furo./Achei o carretel dentro.',
    ],
    verify: ['看去向', 'Trace', '行き先', '경로 보기', 'Trajet', 'Weg', 'Rastrear', 'Traçar'],
    tracking: [
      '青点表示这张回礼能对上对方所需。',
      'Green dots match the other friend’s need.',
      '緑の点は相手の品と合う印です。',
      '초록 점은 상대가 필요한 물건에 맞아요.',
      'Le point vert correspond au besoin de l’autre.',
      'Grüne Punkte erfüllen den Bedarf des anderen.',
      'El punto verde coincide con el pedido del otro.',
      'Pontos verdes atendem ao pedido do outro.',
    ],
    p0: [
      '校车认不出漆黑的街口，司机只认窗台烛光。',
      'The bus driver looks for a candle in the dark shop window.',
      '運転手は暗い店の窓のろうそくを目印にする。',
      '운전사는 어두운 가게 창의 촛불을 찾아요.',
      'Le bus cherche une bougie à la fenêtre de la boutique.',
      'Der Busfahrer sucht eine Kerze im Ladenfenster.',
      'El conductor busca una vela en la tienda oscura.',
      'O motorista procura uma vela na janela da loja.',
    ],
    p1: [
      '花要挡雨，校庆山路上谁带着遮雨的东西？',
      'The flowers need shelter. Who can walk beside the cart in the rain?',
      '花を雨から守ろう。台車と一緒に歩けるのは誰？',
      '꽃이 비를 피해야 해요. 누가 수레와 함께 걸을까요?',
      'Qui abritera les fleurs en marchant près de la charrette ?',
      'Wer schützt die Blumen zu Fuß neben dem Wagen vor Regen?',
      '¿Quién puede caminar junto al carro y proteger las flores?',
      'Quem pode andar junto ao carrinho e abrigar as flores?',
    ],
    p2: [
      '奶奶的眼神不好，要照着床边花束上的结来绣。',
      'Grandma needs the knot on the bedside bouquet to guide her stitches.',
      '祖母は枕元の花束の結び目を見本に刺繍したい。',
      '할머니가 침대 곁 꽃다발 매듭을 보며 수를 놓으실 거예요.',
      'Mamie veut broder le nœud du bouquet près du lit.',
      'Oma braucht den Knoten am Strauß als Stickvorlage.',
      'La abuela quiere bordar el nudo del ramo junto a la cama.',
      'A avó quer bordar o nó do buquê ao lado da cama.',
    ],
    p3: [
      '奶奶带的被子还破着，船票快到期了。谁来补最后一针？',
      'The ferry ticket expires soon. Who can put in the quilt’s last stitch?',
      '船の切符が切れそう。布団に最後の一針を縫うのは？',
      '배표 기한이 다 돼요. 이불의 마지막 한 땀은 누가 꿸까요?',
      'Le billet expire. Qui fera le dernier point de la couette ?',
      'Das Ticket läuft ab. Wer näht den letzten Stich an der Decke?',
      'El billete vence pronto. ¿Quién dará la última puntada?',
      'A passagem vence logo. Quem fará o último ponto?',
    ],
    p4: [
      '台下空位是留给奶奶的。河边的投币快船还没开。',
      'The seat is for Grandma. The coin ferry is still at the dock.',
      '客席は祖母のため。硬貨で乗れる急行船が待っている。',
      '빈자리는 할머니 거예요. 동전으로 타는 쾌속선이 기다려요.',
      'Le siège est pour mamie. Le bac à pièces est encore là.',
      'Der Platz ist für Oma. Die Münzfähre wartet noch.',
      'La silla es para la abuela. La lancha acepta monedas.',
      'A cadeira é para a avó. A balsa aceita moedas.',
    ],
    p5: [
      '听见谢幕铃，小店才会点起招牌。等你们回家。',
      'Only the final bell signals the shop to light its sign. Come home.',
      '終演の鈴で店の看板をともす。帰っておいで。',
      '마지막 종이 울려야 간판을 켜요. 집에 오세요.',
      'Au dernier coup de cloche la boutique s’allume. Rentrez.',
      'Die Schlussglocke gibt das Zeichen fürs Ladenschild. Kommt heim.',
      'La campana final avisa a la tienda que encienda el letrero. Vuelvan.',
      'O sino final avisa a loja para iluminar a placa. Voltem para casa.',
    ],
    a0: [
      '小兔从校庆带回生日蜡烛。',
      'Bunny brought back a birthday candle.',
      'うさぎが誕生日のろうそくを持ち帰った。',
      '토끼가 생일 초를 가져왔어.',
      'Lapin rapporte une bougie d’anniversaire.',
      'Hase brachte eine Geburtstagskerze mit.',
      'Conejo trajo una vela de cumpleaños.',
      'Coelho trouxe uma vela de aniversário.',
    ],
    a1: [
      '送完花，医院送来了同样的红伞。',
      'The ward sent back another red umbrella.',
      '病院から同じ赤い傘が届いた。',
      '병원에서 같은 빨간 우산을 보냈어.',
      'L’hôpital a offert le même parapluie rouge.',
      'Die Klinik schickte einen gleichen roten Schirm.',
      'El hospital envió otro paraguas rojo.',
      'O hospital enviou outro guarda-chuva vermelho.',
    ],
    a2: [
      '被子夹层里还藏着一条旧丝带。',
      'An old ribbon was hidden in the quilt too.',
      '布団には古いリボンもあった。',
      '이불 속에 옛 리본도 있었어.',
      'Un vieux ruban se cachait dans la couette.',
      'In der Decke war auch ein altes Band.',
      'También había un lazo en la colcha.',
      'Havia uma fita na colcha também.',
    ],
    a3: [
      '奶奶从对岸带回了一枚新针。',
      'Grandma brought a new needle across.',
      '祖母が対岸から新しい針を持ち帰った。',
      '할머니가 강 건너에서 새 바늘을 가져왔어.',
      'Mamie a rapporté une aiguille neuve.',
      'Oma brachte eine neue Nadel mit.',
      'La abuela trajo una aguja nueva.',
      'A avó trouxe uma agulha nova.',
    ],
    a4: [
      '鼓手把演出挣的第一枚硬币交给船客。',
      'The drummer gave the passenger the first coin earned.',
      '太鼓奏者は最初の稼ぎの硬貨を船客へ。',
      '연주자가 처음 번 동전을 승객에게 줬어.',
      'Le batteur a offert sa première pièce au passager.',
      'Der erste Lohn des Trommlers ging an den Fahrgast.',
      'El músico dio su primera moneda al pasajero.',
      'O músico deu sua primeira moeda ao passageiro.',
    ],
    a5: [
      '门铃送给了乐手。小店门口，一家人都到了。',
      'The shop gave its doorbell to the player. Everyone came home.',
      '店の鈴を奏者へ。家族みんなが店に帰った。',
      '가게 문종을 연주자에게 줬어. 가족이 다 돌아왔어.',
      'Le musicien reçoit la clochette de la porte. Tous sont rentrés.',
      'Der Musiker bekam die Ladenglocke. Alle sind daheim.',
      'El músico recibió la campana de la tienda. Volvieron todos.',
      'O músico recebeu o sino da loja. Todos voltaram.',
    ],
    post: [
      '双信邮局',
      'Crossed mail',
      '交換郵便局',
      '교차 우체국',
      'Courrier croisé',
      'Kreuzpost',
      'Correo cruzado',
      'Cartas cruzadas',
    ],
    exchange: ['换物券', 'Trade', '交換券', '교환권', 'Troc', 'Tausch', 'Canje', 'Troca'],
    againPost: [
      '下一单',
      'New order',
      '次の便',
      '다음 주문',
      'Suite',
      'Nächste',
      'Otra ronda',
      'Outra rodada',
    ],
    postTip: [
      '两人各选一张对勾邮单。换物后，把回礼送给对方。',
      'Pick a checked slip each. Trade, then send gifts across.',
      '二人に丸印の伝票を選び、交換後に相手へ返そう。',
      '확인된 표를 하나씩 골라 교환한 뒤 서로에게 보내요.',
      'Un bon coché chacun. Échangez puis croisez les envois.',
      'Je ein passender Zettel. Tauschen und über Kreuz senden.',
      'Elige dos fichas válidas, canjea y cruza los envíos.',
      'Escolha duas fichas válidas, troque e cruze os envios.',
    ],
    postGuide: [
      '每人选一张邮单。左边是昨天需要的礼物，右边是今天的回礼。只有打勾的邮单能实现愿望。',
      'Pick a slip for each friend. The left icon is yesterday’s need, the right icon today’s return gift. Only checked slips fulfil wishes.',
      '各自一枚選びます。左は昨日欲しい品、右は今日のお返し。チェック付きだけ願いがかないます。',
      '한 명당 한 장을 골라요. 왼쪽은 어제 필요한 물건, 오른쪽은 오늘의 답례예요. 체크된 표만 소원을 이뤄요.',
      'Une fiche par ami. À gauche le besoin d’hier, à droite le cadeau reçu aujourd’hui. Seules les fiches cochées réalisent le vœu.',
      'Je Freund ein Zettel. Links der Wunsch von gestern, rechts das Gegengeschenk von heute. Nur Häkchen erfüllen den Wunsch.',
      'Una ficha por amigo. La izquierda pide un objeto ayer y la derecha lo devuelve hoy. Solo las fichas marcadas cumplen el deseo.',
      'Uma ficha por amigo. À esquerda o pedido de ontem, à direita o retorno de hoje. Só fichas com visto realizam desejos.',
    ],
    tradeGuide: [
      '点头像分配唯一的换物券。持券者必须把回礼换成券上另一件。两人将回礼交叉寄出，让下方两组物品都配成一对。独立邮局不会改动故事与收藏。',
      'Tap a portrait to assign the only voucher. Its owner must swap their return gift for the other item on it. Send to the opposite friend. Both pairs below must match. Story and gallery stay untouched.',
      '顔を押して交換券を一人に渡します。その人はお返しを券のもう一方の品と交換して相手に送ります。下の二組を一致させましょう。物語や作品集は変わりません。',
      '얼굴을 눌러 교환권을 한 명에게 주세요. 그 사람은 답례를 교환권의 다른 물건으로 바꿔요. 상대에게 보내 아래 두 쌍을 맞추세요. 이야기와 작품집은 그대로예요.',
      'Touchez le portrait qui utilisera le bon. Il doit troquer son cadeau contre l’autre objet du bon. Envoyez à l’autre ami pour faire deux paires en bas. Histoire et galerie restent intactes.',
      'Tippe auf das Porträt, das tauschen muss. Sein Geschenk wird gegen das andere auf dem Gutschein getauscht. Sende an den anderen Freund. Beide Paare unten müssen passen. Geschichte und Galerie bleiben gleich.',
      'Toca un retrato para asignar el vale. Su titular cambia el regalo recibido por el otro objeto del vale. Envía al otro amigo para completar los dos pares de abajo. No cambia la historia ni la galería.',
      'Toque no retrato que usará o vale. O titular troca o presente pelo outro objeto do vale. Envie ao outro amigo e complete os dois pares abaixo. A história e a galeria ficam intactas.',
    ],
    badTrade: [
      '这份回礼不在券上，点另一位头像试试。',
      'Gift not on the voucher. Tap the other face.',
      '券にない品です。もう一人の顔を押そう。',
      '교환권에 없는 물건이에요. 다른 얼굴을 눌러요.',
      'Hors du bon. Touchez l’autre visage.',
      'Fehlt auf dem Gutschein. Tippe das andere Gesicht an.',
      'No figura en el vale. Toca la otra cara.',
      'Fora do vale. Toque no outro rosto.',
    ],
    cross: [
      '回礼寄给对方。点头像换用券人。',
      'Send across. Tap a face to move the voucher.',
      '相手に送ります。顔で券の持ち主を変更。',
      '상대에게 보내요. 얼굴을 눌러 교환권을 옮겨요.',
      'Envoyez à l’autre. Touchez un visage pour le bon.',
      'Sende über Kreuz. Tippe auf ein Gesicht für den Tausch.',
      'Envía al otro. Toca una cara para pasar el vale.',
      'Envie ao outro. Toque no rosto para mover o vale.',
    ],
    postalIntro: [
      '昨天所需 → 今天回礼',
      'Yesterday’s need → Today’s return',
      '昨日の品 → 今日のお返し',
      '어제 필요한 것 → 오늘 답례',
      'Hier → Cadeau reçu aujourd’hui',
      'Bedarf gestern → Geschenk heute',
      'Pedido de ayer → Regalo de hoy',
      'Pedido de ontem → Retorno de hoje',
    ],
    toPost: [
      '核对寄出',
      'Post both',
      '確認して送る',
      '확인 발송',
      'Poster',
      'Versenden',
      'Enviar cartas',
      'Enviar cartas',
    ],
  };
  const I = window.BooplandI18n,
    F = window.BooplandFeed,
    L = I.languages.map(o => o.code);
  I.register(
    slug,
    Object.fromEntries(
      L.map((l, i) => [l, Object.fromEntries(Object.entries(text).map(([k, v]) => [k, v[i]]))]),
    ),
  );
  const t = (k, p) => I.t(slug + '.' + k, p),
    $ = id => document.getElementById(id);
  const canvas = $('canvas'),
    C = canvas.getContext('2d'),
    sheet = $('sheet'),
    dialog = $('dialog');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)'),
    W = 480,
    H = 460;
  const ink = '#634a37',
    dark = '#493628',
    white = '#fff8e7',
    green = '#50795d',
    gold = '#e9ad49',
    red = '#ad4c33',
    blue = '#749ba0',
    pink = '#e8a78e',
    sand = '#e5caa0';
  const pi = Math.PI,
    abs = Math.abs,
    min = Math.min,
    max = Math.max,
    cos = Math.cos,
    sin = Math.sin,
    sqrt = Math.sqrt,
    round = Math.round,
    clamp = (x, a, b) => min(b, max(a, x)),
    dist = (x, y, X, Y) => Math.hypot(X - x, Y - y);
  const clone = o => JSON.parse(JSON.stringify(o)),
    range = (n, f) => Array.from({ length: n }, (_, i) => f(i)),
    random = s => () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
  const palette = [
    ['#df925f', '#8eb1a6', '#efc15d'],
    ['#94abbc', '#eba492', '#f1cc8b'],
    ['#bcc490', '#d7986f', '#8da8bf'],
    ['#e5ae92', '#ad9ab8', '#a2be9c'],
    ['#d69d55', '#86b8be', '#bc8070'],
  ];
  let paletteIndex = 0;
  const hues = () => palette[paletteIndex % palette.length];
  function at(x, y, fn, angle = 0, sx = 1, sy = sx, alpha = 1) {
    C.save();
    C.translate(x, y);
    C.rotate(angle);
    C.scale(sx, sy);
    C.globalAlpha *= alpha;
    fn();
    C.restore();
  }
  function mix(x1, y1, x2, y2, a, b) {
    const g = C.createLinearGradient(x1, y1, x2, y2);
    g.addColorStop(0, a);
    g.addColorStop(1, b);
    return g;
  }
  function paint(path, fill, stroke = ink, width = 2) {
    if (fill) {
      C.fillStyle = fill;
      C.fill(path);
    }
    if (stroke && width > 0) {
      C.strokeStyle = stroke;
      C.lineWidth = width;
      C.stroke(path);
    }
    return path;
  }
  const path = (p, ...style) => paint(new Path2D(p), ...style);
  function line(p, k = ink, w = 2, dash = []) {
    C.setLineDash(dash);
    path(p, null, k, w);
    C.setLineDash([]);
  }
  function ellipse(x, y, rx, ry, ...style) {
    const p = new Path2D();
    p.ellipse(x, y, rx, ry, 0, 0, 2 * pi);
    return paint(p, ...style);
  }
  const circle = (x, y, r, ...style) => ellipse(x, y, r, r, ...style);
  const dot = (x, y, r, k = ink) => circle(x, y, r, k, null);
  function box(x, y, w, h, r, ...style) {
    const p = new Path2D();
    p.roundRect(x, y, w, h, r);
    return paint(p, ...style);
  }
  function label(x, y, string, size = 22, k = ink, anchor = 'center') {
    C.font = '600 ' + size + 'px Georgia, "Microsoft YaHei", sans-serif';
    C.fillStyle = k;
    C.textAlign = anchor;
    C.textBaseline = 'middle';
    C.fillText(String(string), x, y);
  }
  function chain(arr) {
    return arr.map(([x, y], i) => (i ? 'L' : 'M') + x + ' ' + y).join(' ');
  }
  function soften(arr) {
    if (arr.length < 3) return chain(arr);
    let d = chain([arr[0]]);
    for (let i = 1; i < arr.length - 1; i++) {
      let [x, y] = arr[i],
        [X, Y] = arr[i + 1];
      d += ' Q' + x + ' ' + y + ' ' + (x + X) / 2 + ' ' + (y + Y) / 2;
    }
    return d + ' L' + arr.at(-1).join(' ');
  }
  function shadow(x, y, r, h) {
    ellipse(x, y, r, h, '#97613b13', null);
    ellipse(x + 4, y, r * 0.78, h * 0.7, '#7e532919', null);
  }
  function flower(x, y, z = 1, k = '#edb0a0', rot = 0) {
    at(
      x,
      y,
      () => {
        for (let i = 0; i < 5; i++)
          at(
            0,
            0,
            () => {
              path('M0 1C-17 -11 -10 -26 -2 -19Q3 -23 8 -17Q14 -11 0 1', k, '#986552', 1.4);
              line('M0 -3L-2 -12', '#ffebd7', 1.5);
            },
            (i * 2 * pi) / 5,
          );
        circle(0, 0, 5, gold, '#936737', 1.2);
        for (let i = 0; i < 5; i++) dot(5 * cos(i * 1.256), 5 * sin(i * 1.256), 1.7, white);
      },
      rot,
      z,
    );
  }
  function shine(x, y, s = 1, k = '#e7a347') {
    at(x, y, () => path('M0 -13Q1 -1 10 0Q1 1 0 13Q-1 1 -10 0Q-1 -1 0 -13', k, null), 0, s);
  }
  function eye(x, y, r = 7, closed = false, dx = 0) {
    at(
      x,
      y,
      () => {
        if (closed) {
          line('M-7 -1Q0 8 7 -1', dark, 2.8);
          return;
        }
        ellipse(0, 0, 7, 9, dark, null);
        dot(-1 + dx, -4, 2.45, white);
        dot(2, 4, 1.1, '#ddaf73');
      },
      0,
      r / 7,
    );
  }
  function mark(x, y, ok = true, r = 12) {
    at(
      x,
      y,
      () => {
        circle(0, 0, 12, ok ? green : red, white, 1.5);
        line(ok ? 'M-6 0L-1 5 6 -5' : 'M-4 -4L4 4M4 -4L-4 4', white, 2.5);
      },
      0,
      r / 12,
    );
  }
  const ease = x => {
    x = clamp(x, 0, 1);
    return x * x * (3 - 2 * x);
  };
  function badge(x, y, k, color = green) {
    at(x, y, () => {
      circle(0, 0, 15, color, white, 2);
      label(0, 1, k, 18, white);
    });
  }
  function fitText(x, y, s, size = 21, width = 180, k = ink) {
    C.save();
    C.font = '600 ' + size + 'px "Segoe UI","Microsoft YaHei",sans-serif';
    C.fillStyle = k;
    C.textAlign = 'center';
    C.textBaseline = 'middle';
    C.fillText(s, x, y, width);
    C.restore();
  }
  function choice(x, y, checked, fn, w = 66, h = w) {
    at(x, y, () => {
      box(
        -w / 2,
        -h / 2,
        w,
        h,
        15,
        checked ? '#e7efdb' : white,
        checked ? green : '#b8a486',
        checked ? 3 : 1.7,
      );
      fn();
    });
  }
  function pulse(x, y, z = 1) {
    at(
      x,
      y,
      () => {
        circle(0, 0, 12, white, '#97623e', 2);
        dot(0, 0, 5, red);
      },
      0,
      z,
    );
  }
  const saveKey = 'boopland:' + slug + ':v1';
  let book = { level: 0, stars: {}, list: [], draft: null },
    blocked = false;
  try {
    let data = JSON.parse((F?.storage ?? localStorage).getItem(saveKey));
    if (data && Array.isArray(data.list) && data.stars) Object.assign(book, data);
  } catch {}
  let level = F?.pick(count) ?? clamp(book.level | 0, 0, count - 1),
    free = false,
    S,
    U = {},
    history = [],
    active = null,
    stamp = 0,
    view = null,
    paintOnly = false;
  let tools = [],
    lastFlash = '',
    until = 0,
    force = false,
    pending = 0,
    drawScale = 1,
    currentFrame = 0;
  const now = () => performance.now();
  // Only archived drafts carry their own undo tail. Keep the original v1
  // document shape for the open work and skip a broken entry in isolation.
  const isIndex = (x, n) => Number.isInteger(x) && x >= 0 && x < n;
  const draftKey = (n, blank) => (blank ? 'free' : 'main-' + n);
  function usable(d) {
    return (
      !!d &&
      isIndex(d.level, count) &&
      typeof d.free === 'boolean' &&
      !(story && d.free) &&
      d.S &&
      typeof d.S === 'object' &&
      isIndex(d.paletteIndex, 5) &&
      app.valid(d.S, d.level, d.free)
    );
  }
  function cleanTail(t, d) {
    if (!Array.isArray(t) || !usable(d)) return [];
    return t
      .slice(-48)
      .filter(x => Array.isArray(x) && x.length === 2 && usable({ ...d, S: x[0], paletteIndex: x[1] }));
  }
  function shortTail() {
    let budget = serial === 455 ? 70000 : 24000,
      from = history.length;
    while (from > 0) {
      const size = JSON.stringify(history[from - 1]).length;
      if (size > budget && from < history.length) break;
      from--;
      budget -= size;
    }
    return history.slice(from);
  }
  function restoreBook() {
    const object = o => !!o && typeof o === 'object' && !Array.isArray(o);
    const prior = object(book.folders) ? book.folders : {};
    if (!object(book.stars)) book.stars = {};
    book.stars = Object.fromEntries(
      Object.entries(book.stars).filter(
        ([k, v]) => isIndex(+k, count) && Number.isInteger(v) && v > 0 && v <= 3,
      ),
    );
    if (!isIndex(book.level, count)) book.level = 0;
    if (!isIndex(level, count)) level = book.level;
    if (!usable(book.draft)) book.draft = null;
    book.trail = cleanTail(book.trail, book.draft);
    book.list = book.list.filter(usable).slice(0, 12);
    if (book.plates)
      book.plates = Object.fromEntries(
        Object.entries(book.plates).filter(([k, d]) => usable(d) && d.level === +k),
      );
    if (book.traces && !object(book.traces)) book.traces = {};
    const saved = {};
    for (let d of [prior.main, prior.free])
      if (usable(d)) saved[draftKey(d.level, d.free)] = { draft: d, trail: [] };
    for (let entry of Object.values(book.pages || {})) {
      const d = entry?.draft;
      if (usable(d)) saved[draftKey(d.level, d.free)] = { draft: d, trail: cleanTail(entry.trail, d) };
    }
    if (book.draft) delete saved[draftKey(book.draft.level, book.draft.free)];
    book.pages = saved;
    delete book.folders;
  }
  // A tab that navigates away must never publish its stale copy over a newer
  // session. For an explicit edit, the latest edit owns this one canvas only.
  let lastPublished = null;
  function blendDisk(other) {
    if (!other || !Array.isArray(other.list) || !other.stars) return;
    for (let [i, score] of Object.entries(other.stars))
      if (isIndex(+i, count) && [1, 2, 3].includes(score)) book.stars[i] = max(score, book.stars[i] || 0);
    const unique = new Set();
    book.list = [...book.list.slice(0, 1), ...other.list.filter(usable), ...book.list.slice(1)]
      .filter(item => {
        const str = JSON.stringify(item);
        if (unique.has(str)) return false;
        unique.add(str);
        return true;
      })
      .slice(0, 12);
    if (serial === 442 && other.plates) {
      book.plates ??= {};
      for (const [i, d] of Object.entries(other.plates))
        if (usable(d) && d.level === +i && (free || +i !== level || !book.plates[i])) book.plates[i] = d;
    }
    if (serial === 466 && other.traces) book.traces = { ...other.traces, ...book.traces };
    if (serial === 463 && Array.isArray(other.codes))
      book.codes = Array.from(
        new Set([...(Array.isArray(book.codes) ? book.codes : []), ...other.codes]),
      ).slice(0, 6);
    for (const entry of [...Object.values(other.pages || {}), other]) {
      const d = entry?.draft;
      if (!usable(d) || draftKey(level, free) === draftKey(d.level, d.free)) continue;
      book.pages[draftKey(d.level, d.free)] = { draft: d, trail: cleanTail(entry.trail, d) };
    }
    if (free && isIndex(other.level, count)) book.level = other.level;
  }
  function publishWithoutConflict(passive) {
    if (F || !lastPublished) return true;
    try {
      const disk = localStorage.getItem(saveKey);
      if (disk === lastPublished) return true;
      if (passive) return false;
      if (disk) blendDisk(JSON.parse(disk));
    } catch {}
    return true;
  }
  function publish(text) {
    (F?.storage ?? localStorage).setItem(saveKey, text);
    lastPublished = text;
    blocked = false;
  }

  function writeBook() {
    // On a very small quota retry without *serialized* undo stacks only.
    // The open session keeps its history even when persistence is unavailable.
    try {
      publish(JSON.stringify(book));
    } catch {
      try {
        publish(JSON.stringify(book, (k, v) => (k === 'trail' ? undefined : v)));
      } catch {
        blocked = true;
      }
    }
  }
  function persist(passive = false) {
    if (!S || active !== null || !publishWithoutConflict(passive)) return;
    if (!free) book.level = level;
    book.draft = { level, free, S: clone(S), paletteIndex };
    book.trail = shortTail();
    writeBook();
  }
  function park() {
    if (!S) return;
    persist();
    book.pages[draftKey(level, free)] = { draft: book.draft, trail: book.trail };
  }
  function remember() {
    history.push([clone(S), paletteIndex]);
    if (history.length > 48) history.shift();
  }
  function resume() {
    U = {};
    if (app.resume) app.resume();
  }
  function undo() {
    if (active !== null) return;
    if (app.review?.()) return app.reviewUndo?.();
    if (app.deskUndo?.()) return;
    if (!history.length) return;
    [S, paletteIndex] = history.pop();
    lastFlash = '';
    resume();
    commit();
  }
  function refresh() {
    if (!S) return;
    document.title = t('title');
    $('pick').textContent = (free ? t('free') : t('menu') + ' ' + (level + 1) + ' / ' + count) + ' ▾';
    $('branch').textContent = t(!story && free ? 'regular' : 'branch');
    $('points').textContent = free ? '✧' : stars(book.stars[level] || 0);
    $('session').textContent = F?.saveNote || '';
    $('tip').textContent = lastFlash && now() < until ? t(lastFlash) : app.tip();
    $('progress').textContent = app.status?.() || '';
    const review = app.review?.();
    $('undo').disabled = review ? !app.reviewCanUndo?.() : !history.length;
    $('reset').disabled = !!review;
    $('pick').disabled = !!review;
    $('branch').disabled = !!review;
    $('gallery').disabled = !!review;
    $('main').textContent = t(app.button?.() || 'done');
    tools = app.tools?.() || [];
    const wrap = $('extras');
    if (wrap.children.length !== tools.length)
      wrap.replaceChildren(...tools.map((_, i) => button('', () => tools[i]?.[1]())));
    tools.forEach(([key, _, on, disabled], i) => {
      let b = wrap.children[i];
      b.textContent = t(key);
      b.className = on ? 'on' : '';
      b.disabled = !!disabled;
    });
    app.deskBar?.();
  }
  function flash(key, ms = 2300) {
    lastFlash = key;
    until = now() + ms;
    refresh();
    setTimeout(() => {
      if (now() >= until) refresh();
    }, ms + 25);
  }
  function commit() {
    persist();
    refresh();
    request();
  }
  function mutate(fn) {
    remember();
    lastFlash = '';
    fn();
    commit();
  }
  function cycle() {
    mutate(() => (paletteIndex = (paletteIndex + 1) % palette.length));
  }
  function start(i = level, blank = false, recover = false) {
    if (recover) i = clamp(book.draft?.level ?? i, 0, count - 1);
    active = null;
    history = [];
    lastFlash = '';
    level = i;
    free = blank;
    paletteIndex = i % 5;
    S = app.init();
    delete book.pages[draftKey(i, blank)];
    if (recover && book.draft && book.draft.level === i && book.draft.free === blank) {
      S = clone(book.draft.S);
      paletteIndex = book.draft.paletteIndex | 0;
      history = (book.trail || []).slice();
    }
    resume();
    commit();
  }
  function fit() {
    const stage = $('stage'),
      z = min(stage.clientWidth / W, stage.clientHeight / H);
    if (z <= 0) return;
    canvas.style.width = W * z + 'px';
    canvas.style.height = H * z + 'px';
    const pixels = clamp(Math.ceil(z * (devicePixelRatio || 1) * W), 720, 1800);
    if (pixels !== canvas.width) {
      canvas.width = pixels;
      canvas.height = round((pixels * H) / W);
    }
    drawScale = pixels / W;
    request();
  }
  // A small repeat of irregular pencil fibres stays still while the artwork moves.
  const fibre = (() => {
    const tile = document.createElement('canvas'),
      size = 236,
      g = tile.getContext('2d');
    tile.width = tile.height = size;
    const img = g.createImageData(size, size),
      r = random(73581);
    for (let j = 0; j < img.data.length; j += 4) {
      const shade = r() < 0.48 ? [101, 65, 32] : [255, 251, 234];
      img.data.set([...shade, round(25 * r())], j);
    }
    g.putImageData(img, 0, 0);
    g.lineWidth = 0.5;
    for (let i = 0; i < 1720; i++) {
      const x = r() * size,
        y = r() * size,
        d = r() * 8;
      g.strokeStyle = i % 2 ? '#fff9ce29' : '#744e3215';
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + d, y - d * (0.72 + r() * 0.42));
      g.stroke();
    }
    return C.createPattern(tile, 'repeat');
  })();
  function draw() {
    C.setTransform(drawScale, 0, 0, drawScale, 0, 0);
    C.lineJoin = 'round';
    C.lineCap = 'round';
    C.clearRect(0, 0, W, H);
    C.save();
    app.draw(currentFrame);
    C.restore();
    C.save();
    C.globalCompositeOperation = 'source-atop';
    C.scale(0.74, 0.74);
    C.fillStyle = fibre;
    C.fillRect(0, 0, W / 0.74, H / 0.74);
    C.restore();
  }
  function request() {
    if (!pending && !document.hidden) pending = requestAnimationFrame(frame);
  }
  function frame(ts) {
    pending = 0;
    if (dialog.open || document.hidden) return;
    const dt = clamp(ts - stamp, 0, 42);
    stamp = ts;
    currentFrame = ts;
    if (app.step && app.step(dt, ts)) request();
    draw();
  }
  function eventPoint(e) {
    const b = canvas.getBoundingClientRect();
    return {
      x: clamp(((e.clientX - b.left) * W) / b.width, 0, W),
      y: clamp(((e.clientY - b.top) * H) / b.height, 0, H),
    };
  }
  let gesture = null;
  function abortGesture() {
    if (active === null) return;
    const id = active;
    active = null;
    if (canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id);
    if (gesture && !app.committed?.()) {
      [S, paletteIndex, history] = gesture;
      gesture = null;
      app.abort?.();
      resume();
    }
    gesture = null;
    lastFlash = '';
    refresh();
    request();
  }
  function handle(e) {
    if (active !== null && active !== e.pointerId) return;
    if (e.type !== 'pointerdown' && active === null) return;
    let { x, y } = eventPoint(e);
    if (e.type === 'pointerdown') {
      if (e.button !== 0 || active !== null) return;
      canvas.setPointerCapture(e.pointerId);
      active = e.pointerId;
      lastFlash = '';
      gesture = app.review?.() || app.immediate?.() ? null : [clone(S), paletteIndex, history.slice()];
      app.down?.(x, y);
    } else if (active !== null) {
      if (e.type === 'pointermove') app.move?.(x, y);
      else if (e.type !== 'pointerup') return abortGesture();
      else {
        active = null;
        gesture = null;
        app.up?.(x, y, false);
        persist();
      }
    }
    refresh();
    request();
  }
  for (const name of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel', 'lostpointercapture'])
    canvas.addEventListener(name, handle);
  const stars = n => '★'.repeat(n) + '☆'.repeat(3 - n);
  function element(tag, txt = '', cls = '') {
    let o = document.createElement(tag);
    o.textContent = txt;
    o.className = cls;
    return o;
  }
  function button(label, fn, cls = '') {
    let b = element('button', label, cls);
    b.onclick = () => {
      if (active === null) fn();
    };
    return b;
  }
  function row(...nodes) {
    let r = element('div', '', 'row');
    r.append(...nodes);
    return r;
  }
  function close() {
    dialog.close();
    view = null;
    stamp = 0;
    request();
  }
  function panel(title, redraw) {
    view = redraw;
    sheet.replaceChildren();
    let x = button('×', close, 'x');
    x.setAttribute('aria-label', t('close'));
    sheet.append(row(element('h2', title), x));
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
  }
  dialog.addEventListener('cancel', e => {
    e.preventDefault();
    close();
  });
  dialog.addEventListener('click', e => {
    if (e.target === dialog) {
      const r = dialog.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) close();
    }
  });
  function help() {
    if (app.deskGuide?.()) return;
    panel(t('help'), help);
    sheet.append(element('p', t('desc')), element('p', t('guide')));
    if (text.extra) sheet.append(element('p', t('extra')));
    if (text.rules) sheet.append(element('h2', t('branch')), element('p', t('rules')));
    sheet.append(button(t('resume'), close, 'prime'));
  }
  function visit(i, blank = false) {
    if (i === level && blank === free) return;
    park();
    const entry = book.pages[draftKey(i, blank)];
    if (entry && entry.draft.level === i) {
      book.draft = entry.draft;
      book.trail = entry.trail;
      start(i, blank, true);
    } else start(i, blank);
  }
  function openCopy(item) {
    visit(item.level, item.free);
    remember();
    S = clone(item.S);
    paletteIndex = item.paletteIndex;
    active = null;
    lastFlash = '';
    resume();
    commit();
  }
  function menu() {
    panel(t('menu'), menu);
    const grid = element('div', '', 'grid');
    for (let i = 0; i < count; i++) {
      const b = button(
        String(i + 1),
        () => {
          close();
          visit(i);
        },
        i === level && !free ? 'on' : '',
      );
      if (story && i && !book.stars[i - 1]) b.disabled = true;
      if (book.pages[draftKey(i, false)]?.trail.length) {
        b.classList.add('draft');
        b.title = t('draft');
      }
      b.append(element('small', stars(book.stars[i] || 0)));
      grid.append(b);
    }
    sheet.append(grid);
    if (!story)
      sheet.append(
        button(
          t('free'),
          () => {
            close();
            visit(book.pages.free?.draft.level ?? level, true);
          },
          'free',
        ),
      );
  }
  function imageOf(code, item) {
    const before = [S, U, paletteIndex, level, free, drawScale],
      origWidth = canvas.width,
      origHeight = canvas.height;
    if (item) {
      S = item.S;
      U = {};
      paletteIndex = item.paletteIndex;
      level = item.level;
      free = item.free;
    }
    const large = code === 'full',
      temp = document.createElement('canvas'),
      ctx = temp.getContext('2d');
    temp.width = large ? 1440 : code === 'thumb' ? 300 : 720;
    temp.height = (temp.width * H) / W;
    ctx.fillStyle = '#fcf2df';
    ctx.fillRect(0, 0, temp.width, temp.height);
    if (large && canvas.width < temp.width) {
      canvas.width = temp.width;
      canvas.height = temp.height;
      drawScale = temp.width / W;
    }
    paintOnly = true;
    draw();
    ctx.drawImage(canvas, 0, 0, temp.width, temp.height);
    if (canvas.width !== origWidth) {
      canvas.width = origWidth;
      canvas.height = origHeight;
    }
    paintOnly = false;
    [S, U, paletteIndex, level, free, drawScale] = before;
    draw();
    return temp.toDataURL(large ? 'image/png' : 'image/webp', 0.87);
  }
  function pict(src) {
    const i = element('img');
    i.src = src;
    i.alt = t('title');
    return i;
  }
  function download(item) {
    const a = element('a');
    a.download = slug + '-' + Date.now() + '.png';
    a.href = imageOf('full', item);
    a.click();
  }
  function addWork() {
    const item = { S: clone(S), level, free, paletteIndex };
    if (JSON.stringify(book.list[0]) !== JSON.stringify(item)) book.list.unshift(item);
    book.list.length = min(book.list.length, 12);
    persist();
  }
  function album() {
    panel(t('album'), album);
    const list = element('div', '', 'gallery');
    book.list.forEach((item, j) => {
      const btn = button('', () => inspect(j));
      btn.append(
        pict(imageOf('thumb', item)),
        element('small', item.free ? t('free') : String(item.level + 1)),
      );
      list.append(btn);
    });
    app.shelf?.();
    sheet.append(element('p', book.list.length ? t('recent') : t('empty')), list);
    if (book.list.length && app.exhibit)
      sheet.append(
        button(
          t('exhibit'),
          () => {
            close();
            app.exhibit();
            request();
            refresh();
          },
          'prime',
        ),
      );
  }
  function inspect(j) {
    const item = book.list[j];
    panel(t('album'), () => inspect(j));
    const reopen = button(
      t('revise'),
      () => {
        close();
        openCopy(item);
      },
      'on',
    );
    reopen.id = 'revise';
    sheet.append(
      pict(imageOf('show', item)),
      button(t('download'), () => download(item), 'prime'),
      ...(app.tag?.(item, j) || []),
      reopen,
      button(t('album'), album),
    );
  }
  function finished(score, detail, kept = false) {
    const targets = book.stars,
      limit = count;
    if (score && !free) targets[level] = max(score, targets[level] || 0);
    if (story && score && !kept) {
      addWork();
      kept = true;
    }
    commit();
    const last = !free && score && Object.keys(targets).length === limit;
    panel(t(free ? 'done' : !score ? 'again' : last ? 'all' : 'complete'), () =>
      finished(score, detail, kept),
    );
    if (!free) sheet.append(element('div', stars(score), 'stars'));
    sheet.append(pict(imageOf('show')));
    if (app.feedback?.()) sheet.append(element('p', app.feedback()));
    if (detail) sheet.append(element('p', t(detail)));
    const hold = button(t(kept ? 'saved' : 'save'), () => {
      addWork();
      finished(score, detail, true);
    });
    hold.disabled = kept;
    if (!story || score)
      sheet.append(
        row(
          hold,
          button(t('download'), () => download()),
        ),
      );
    if (kept && (blocked || F)) sheet.append(element('small', t('local')));
    const again = button(t('back'), close);
    let next = button(
      t(free ? 'retry' : last && level === limit - 1 ? 'menu' : 'next'),
      () => {
        if (!free && last && level === limit - 1) return menu();
        close();
        if (free) {
          remember();
          S = app.init();
          resume();
          commit();
        } else visit((level + 1) % limit);
      },
      'prime',
    );
    sheet.append(score || free ? row(again, next) : button(t('back'), close, 'prime'));
  }
  const app = (() => {
    // Soft toys for the studio, and the family who keep returning in the stories.
    const furs = ['#f8deb3', '#ca8e61', '#da8d56', '#b0b3ab', '#e8ba71', '#af8c79'];
    const skins = ['#ffeacb', '#f2c48b', '#f9cc92', '#eee2c5', '#ffe4af', '#ecc4a2'];
    function head(species = 0, mood = 0, plush = false, tilt = 0) {
      const fur = furs[species],
        soft = skins[species];
      for (const dir of [-1, 1])
        at(
          43 * dir,
          -36,
          () => {
            if (species === 0) {
              path('M-16 12C-25 -35 12 -81 46 -42Q67 -16 58 35Q57 68 37 66Q15 62 17 30L3 3Z', fur, ink, 2.8);
              path('M5 -7Q11 -45 30 -29Q54 -15 45 48Q33 69 31 15Q23 -11 5 -7', '#e19b84', null);
              if (plush) line('M-10 1Q4 -70 35 -37Q64 -14 53 39', '#a67f53', 1.7, [4, 4]);
            } else if (species === 1 || species === 5) {
              circle(0, 0, 27, fur, ink, 2.7);
              circle(0, 0, 17, '#eab296', '#a36c48', 1.5);
              line('M-10 -5Q1 -16 11 -3', '#f5d5ac', 2.8);
            } else if (species === 4) {
              ellipse(19, 39, 21, 48, '#a87349', ink, 2.5);
              line('M21 11Q38 44 22 73', '#dda977', 4);
            } else {
              path('M-28 0Q13 -50 22 -43Q28 -36 24 27Z', fur, ink, 2.7);
              path('M-10 -3L14 -31L15 11Z', '#eba28b', null);
            }
          },
          dir * 0.13 + tilt * 0.12,
          dir,
          1,
        );
      const shape = path(
        'M-61 -8C-61 -74 60 -71 62 -9Q81 51 2 54Q-79 50 -61 -8Z',
        mix(-18, -43, 32, 53, soft, fur),
        ink,
        2.6,
      );
      C.save();
      C.clip(shape);
      if (species === 2) path('M-69 -9Q-35 -21 0 13Q30 -20 66 -6L78 65H-83Z', '#ffefd4', null);
      if (species === 3)
        for (let i of [-1, 0, 1]) at(i * 17, -47, () => path('M-7 -9L1 21L7 -8', '#787e76', null), -0.2 * i);
      if (species === 4) ellipse(-26, -16, 24, 36, '#ab7556', null);
      if (plush) line('M-3 -55Q5 -8 -1 54', '#a7754f', 1.3, [4, 4]);
      C.restore();
      for (let i of [-1, 1]) {
        eye(25 * i, 1, 6.5, mood === 1);
        ellipse(39 * i, 15, 11, 5, '#dd8a7494', null);
        if (mood < 0) line('M' + i * 31 + ' -9l' + -i * 11 + ' -6', ink, 2.1);
        if (species === 3 || species === 0)
          for (let j of [0, 1])
            line('M' + i * 49 + ' ' + (15 + 7 * j) + 'l' + i * 23 + ' ' + (j * 7 - 3), ink, 1.7);
      }
      ellipse(0, 24, 22, 15, '#fff1d5', null);
      path('M-8 16Q0 12 8 16Q8 21 0 23Q-8 21 -8 16', dark, null);
      line(mood < 0 ? 'M-6 33Q0 26 6 33' : 'M0 23V28Q6 34 11 27M0 28Q-6 34 -11 27', ink, 1.9);
      dot(-3, 17, 1.4, white);
    }
    function guest(x, y, z, species, color, mood = 0, sign = 1, turn = 0) {
      at(
        x,
        y,
        () => {
          shadow(0, 0, 53, 8);
          for (let i of [-1, 1]) ellipse(23 * i, -5, 21, 13, furs[species], ink, 2.5);
          path('M-28 -86Q-54 -42 -42 -16Q-4 0 42 -16Q52 -50 28 -86Z', color, ink, 2.8);
          for (let j = 0; j < 3; j++) circle(0, -55 + j * 15, 3.5, white, ink, 1.2);
          for (let i of [-1, 1])
            at(
              34 * i,
              -63,
              () => {
                ellipse(0, 18, 13, 27, color, ink, 2.4);
                ellipse(0, 35, 13, 11, furs[species]);
              },
              -0.39 * i,
            );
          at(0, -114, () => head(species, mood, false, turn), turn);
          path('M-34 -72Q-7 -63 34 -72L17 -55L0 -65L-13 -54Z', white, ink, 1.7);
        },
        0,
        z * sign,
        z,
      );
    }
    function camera(x, y, z = 1, a = 0) {
      at(
        x,
        y,
        () => {
          box(-24, -25, 14, 9, 3, '#cc7050');
          path('M-15 -15L-12 -26H11L16 -15', '#9faaa4');
          box(-36, -19, 72, 42, 7, '#617575', dark, 2.6);
          box(-35, -17, 70, 13, 4, '#c7d0c2', ink, 1.5);
          box(18, -13, 12, 7, 2, '#fff4ca');
          for (let i = 0; i < 4; i++) line('M' + (-31 + i * 3) + ' 2v14', '#88958c', 1);
          circle(2, 3, 19, '#cbbfaa', dark, 2.4);
          circle(2, 3, 15, '#27393d', dark, 1.7);
          circle(2, 3, 10, '#5d9295', dark, 1.7);
          circle(-2, -2, 4, '#d4f6dc', null);
          dot(7, 9, 2.3, white);
        },
        a,
        z,
      );
    }
    // Each errand owns three routes. In the second half a spent object can
    // return only via a second friend's errand, in the specified causal order.
    const routes = [
      ['umbrella', 'camera', 'ticket'],
      ['candle', 'lamp', 'coin'],
      ['cart', 'seed', 'ribbon'],
      ['letter', 'coin', 'ticket'],
      ['bell', 'drum', 'ribbon'],
      ['camera', 'needle', 'thread'],
    ];
    const partner = [
      [1, 0],
      [0, 2],
      [2, 5],
      [5, 3],
      [3, 4],
      [4, 1],
    ];
    const good = [2, 4, 6, 11, 13, 17],
      spent = [0, 3, 8, 10, 12, 16];
    const paired = () => level >= 6,
      episode = () => level - 6;
    function who(idx = S.page) {
      if (!paired()) return level;
      return partner[episode()][S.flip ? 1 - idx : idx];
    }
    const route = (page = S.page) => (S.picks[page] === -1 ? -1 : 3 * who(page) + S.picks[page]);
    const isFirst = () => !S.flip && route(0) === spent[who(0)];
    const waiting = () => paired() && (S.page === 1 ? !isFirst() : S.flip);
    const facts = () => {
      let r = route();
      return {
        wish: !waiting() && r !== -1 && (good.includes(r) || spent.includes(r)),
        back: !waiting() && r !== -1 && !spent.includes(r),
      };
    };
    function gift(name, x, y, z = 1, a = 0) {
      at(
        x,
        y,
        () => {
          switch (name) {
            case 'umbrella':
              line('M0 -42V29Q0 47 13 39L15 33', ink, 7);
              line('M0 -42V29Q0 47 13 39L15 33', '#d59954', 3.8);
              path(
                'M-47 6Q-44 -24 0 -35Q41 -27 47 6Q30 -5 17 6Q-2 -7 -18 6Q-34 -4 -47 6Z',
                '#cf6244',
                ink,
                2.6,
              );
              path('M-18 5Q-17 -22 0 -35Q15 -19 17 6Q0 -7 -18 5', '#ed8567', ink, 1.6);
              line('M-39 -2Q-28 -19 -15 -22', '#ffcab1', 3);
              break;
            case 'camera':
              camera(0, 0, 1.06);
              break;
            case 'ticket':
              path('M-43 -25H43V-6Q32 0 43 6V25H-43V6Q-33 0 -43 -6Z', '#e8bf73', ink, 2.6);
              line('M22 -23V23', red, 2, [4, 5]);
              box(-27, -15, 33, 25, 4, '#7ca4a4');
              box(-23, -11, 24, 10, 2, '#f9f0c3', null);
              for (let i of [-21, 0]) circle(i, 12, 4, ink);
              break;
            case 'candle':
              ellipse(0, 31, 30, 8, '#9fb6bb');
              box(-15, -8, 30, 40, 4, '#ed9b6c');
              ellipse(0, -6, 15, 5, '#fbd89a');
              line('M0 -8v-9', dark, 3);
              path('M0 -40Q20 -18 0 -15Q-15 -17 0 -40', gold);
              shine(0, -24, 0.57, white);
              break;
            case 'lamp':
              circle(0, -27, 12, null, ink, 4);
              ellipse(0, 2, 30, 29, '#dd6e4c');
              ellipse(0, 2, 14, 29, '#f4ab54', ink, 1.5);
              for (let i of [-1, 1]) box(-18, i * 27 - 4, 36, 9, 3, ink);
              line('M-3 32v10m7 -10v8', red, 4);
              shine(0, -1, 0.93, white);
              break;
            case 'coin':
              circle(1, 3, 33, '#bd7443');
              circle(-1, -2, 32, '#f5c65e');
              circle(-1, -2, 24, null, '#bd7443', 2);
              shine(-1, -2, 1.6, '#b97833');
              line('M-25 -10Q-19 -29 1 -26', white, 3);
              break;
            case 'cart':
              line('M-41 -28h10l6 43h57', ink, 4);
              path('M-30 -17H40L31 10H-26Z', '#dc9553');
              for (let j of [-19, 24]) {
                circle(j, 23, 10, ink);
                dot(j, 23, 4, white);
              }
              line('M-25 -6H32', '#ad7046', 2);
              break;
            case 'seed':
              box(-24, -33, 48, 65, 3, '#d3b578');
              path('M-23 -32L1 -21L23 -33', '#a37049');
              line('M0 21V4', green, 3);
              flower(0, -3, 0.85, pink);
              break;
            case 'ribbon':
              path('M-6 0L-25 34L-15 30L-10 40L1 3L18 37L24 28L36 31L9 -5', '#bf6243');
              path('M0 -6Q-39 -46 -39 -8Q-40 26 0 2Q41 21 38 -10Q32 -45 0 -6', '#ef927a');
              box(-9, -13, 18, 18, 5, '#f4b485');
              break;
            case 'letter':
              box(-38, -27, 76, 54, 4, '#f8dfa1');
              line('M-35 -23L0 6L36 -23');
              circle(0, 6, 10, red);
              shine(0, 6, 0.57, white);
              break;
            case 'bell':
              circle(0, -30, 8, null, ink, 4);
              circle(0, 26, 9, '#d99344');
              path('M-31 20C-15 8 -30 -24 0 -24C31 -23 15 9 31 20Z', '#f4c462');
              box(-32, 16, 64, 10, 5, '#e99a49');
              line('M-14 -1q0 -11 9 -15', white, 4);
              break;
            case 'drum':
              box(-30, -16, 60, 46, 12, red);
              ellipse(0, 23, 30, 10, '#dd8464');
              line('M-28 -8l11 30 15 -27 13 28 16 -30', '#ffd99b', 3);
              ellipse(0, -15, 30, 11, '#fcdfa3');
              line('M-34 -38l24 21M33 -37L7 -18', ink, 4);
              for (let j of [-9, 9]) dot(j, -18, 5, '#b37a46');
              break;
            case 'needle':
              line('M-34 26Q-16 -55 27 -26Q49 2 16 18Q-5 28 1 36', red, 3);
              path('M-32 37L16 -29Q38 -45 25 -23Z', '#a1bec6', dark, 2.6);
              line('M18 -21l6 -7', white, 3.3);
              break;
            case 'thread':
              box(-17, -25, 34, 52, 3, '#cd6a51');
              for (let i = 0; i < 8; i++) line('M-17 ' + (i * 5 - 18) + 'l34 -3', pink, 1.7);
              for (let j of [-28, 24]) box(-24, j, 48, 9, 5, '#d7a66a');
              line('M10 12q28 1 12 20t18 6', red, 3);
          }
        },
        a,
        z,
      );
    }
    function write(x, y, w, h, k, size = 18, color = ink) {
      const ctx = C;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      let lines;
      for (; size > 9; size--) {
        ctx.font = '600 ' + size + 'px "Segoe UI","Microsoft YaHei",sans-serif';
        const words = k.includes(' ') ? k.split(/(?<=\s)/) : Array.from(k);
        lines = [''];
        for (let part of words) {
          if (ctx.measureText(lines.at(-1) + part).width > w && lines.at(-1)) lines.push(part);
          else lines[lines.length - 1] += part;
        }
        if (lines.length * size * 1.23 <= h) break;
      }
      ctx.fillStyle = color;
      lines.forEach((str, i) =>
        ctx.fillText(str.trim(), x, y + (i - (lines.length - 1) / 2) * size * 1.22, w),
      );
    }
    function backdrop(x, y, who, what, time, wish, back) {
      at(
        x,
        y,
        () => {
          const light = wish || (time && back);
          const b = box(
            -103,
            -66,
            206,
            132,
            9,
            mix(0, -54, 0, 70, light ? '#f8d993' : '#92b2bd', light ? '#fff5d4' : '#dde6d6'),
            null,
          );
          C.save();
          C.clip(b);
          dot(66, -39, 18, light ? '#fff7ca' : '#e3e2c7');
          path('M-107 15Q-50 -34 -20 0Q42 -25 105 0V75H-107Z', '#93ad8a', null);
          path('M-111 52Q-15 24 108 32V70H-110Z', '#e0bd89', null);
          if (!time) {
            if (who === 0) {
              for (let i = 0; i < 18; i++)
                line(
                  'M' + (((i * 47) % 214) - 96) + ' ' + (((i * 39) % 90) - 70) + 'l-4 10',
                  '#f7fddddd',
                  1.6,
                );
              if (what === 'ticket' && wish) {
                box(-95, -25, 94, 55, 9, gold);
                for (let i = 0; i < 3; i++) box(-88 + i * 28, -19, 21, 20, 3, '#b9d5d3');
                for (let i of [-78, -19]) circle(i, 31, 9, dark);
              }
            }
            if (who === 1) {
              box(-93, -24, 83, 70, 6, '#c4844e');
              box(-86, -11, 66, 36, 3, light ? '#ffec93' : '#55626f');
              for (let i = 0; i < 5; i++) box(-97 + i * 18, -42, 19, 28, 5, i % 2 ? white : red);
            }
            if (who === 2) {
              for (let i = 0; i < 5; i++) {
                let x = -73 + i * 17;
                line('M' + x + ' 21v-48', green, 3);
                flower(x, -19 + cos(i) * 11, 0.73, i % 2 ? white : pink);
              }
            }
            if (who === 3) {
              path('M-117 13Q-13 -12 116 19V76H-115Z', '#8db7bd', null);
              guest(-46, 32, 0.46, 5, pink, wish ? 1 : 0);
              path('M-97 14H6L-20 44H-74Z', '#9b663e');
            }
            if (who === 4) {
              path('M-108 -69Q-29 -66 -71 -11Q-58 33 -67 48H-108Z', red);
              for (let i of [-54, -29, -5]) shine(i, -27 + sin(i) * 26, 0.88, white);
            }
            if (who === 5) {
              box(-92, -31, 84, 72, 7, '#eea488');
              for (let i = 0; i < 3; i++)
                for (let j = 0; j < 3; j++) flower(-77 + 26 * i, -17 + 23 * j, 0.5, white);
              if (!wish) line('M-70 -18l27 14 -15 13 19 21', ink, 4);
            }
          }
          if (time && what) {
            box(-77, -12, 94, 64, 5, '#dba765');
            path('M-77 -12L-97 -32H-2L17 -12Z', '#f5da9c');
            line('M-30 -11V51', '#f7deb0', 9);
          }
          guest(
            time ? 55 : 33,
            50,
            0.55,
            who,
            hues()[1],
            time ? (back ? 1 : -1) : wish ? 1 : 0,
            1,
            time ? 0.08 : -0.12,
          );
          if (!time && what) {
            if (what === 'umbrella') gift(what, 11, -21, 1.01, -0.31);
            else gift(what, -7, 24, 0.58, 0.05);
          }
          if (time && what) {
            if (back) gift(what, -30, -23, 0.89, -0.12);
            else {
              line('M-51 -43L-8 -2M-9 -43L-50 -3', red, 5);
            }
          }
          C.restore();
        },
        0,
        1,
      );
    }
    function textPair() {
      if (waiting() && route() !== -1) return [t('blocked'), t('wrong')];
      if (route() < 0) return [t('before' + who()), t('choose')];
      return t('r' + route()).split('/');
    }
    function draw() {
      if (desk && !paintOnly) return renderDesk();
      const pair = paired(),
        r = route(),
        a = who(),
        { wish, back } = facts(),
        v = textPair(),
        selected = S.picks[S.page];
      const helper = pair && isFirst() && S.page && wish && back;
      if (pair) {
        for (let i = 0; i < 2; i++) {
          const x = 46 + i * 388;
          choice(x, 37, S.page === i, () => at(0, 1, () => head(who(i)), 0, 0.29), 67, 57);
          if (i === 0 && route(0) >= 0 && S.page === 1) gift(routes[who(0)][S.picks[0]], x + 21, 48, 0.38);
        }
        write(240, 37, 299, 63, helper ? t('a' + episode()) : t('p' + episode()), 17, helper ? green : ink);
      } else {
        line('M64 38H157M323 38H417', '#bda483', 1.6, [5, 5]);
        for (let x of [62, 418]) flower(x, 38, 0.85);
        gift('letter', 240, 37, 0.89, -0.06);
      }
      fitText(240, 88, t('w' + a), 22, 426);
      for (let j = 0; j < 2; j++) {
        const x = 124 + j * 232;
        box(x - 112, 111, 224, 235, 9, '#fff9e9', '#98754e', 1.8);
        write(x, 129, 160, 28, t(j ? 'today' : 'yesterday'), 17);
        if (selected >= 0) mark(x + 86, 129, j ? back : wish, 12);
        backdrop(x, 213, a, selected < 0 ? null : routes[a][selected], j, wish, back);
        write(x, 311, 204, 64, v[j], 17);
      }
      if (paintOnly) {
        gift(routes[a][selected < 0 ? 0 : selected], 240, 402, 1.04);
        line('M189 410Q85 439 76 357M70 369L76 355L89 367', green, 3, [7, 7]);
        if (pair && S.page === 1) gift(routes[who(0)][S.picks[0]], 354, 406, 0.73, 0.16);
        return;
      }
      for (let i = 0; i < 3; i++)
        choice(
          93 + 147 * i,
          405,
          i === selected,
          () => {
            gift(routes[a][i], 0, 0, 0.85, -0.09);
            const which = 3 * a + i;
            if (book.traces?.[which]) {
              mark(-45, -27, good.includes(which) || spent.includes(which), 10);
              mark(45, -27, !spent.includes(which), 10);
            }
          },
          123,
          87,
        );
      if (helper) {
        const object = routes[who(0)][S.picks[0]];
        line('M368 352Q247 378 111 351', green, 3, [4, 5]);
        gift(object, 240, 358, 0.49, -0.25);
      }
      if (U.mail) {
        const f = 1 - U.mail / 690;
        const start = 93 + 147 * selected;
        const x = start * (1 - f) + 127 * f + 160 * sin(pi * f);
        const y = 405 - 208 * f - 85 * sin(pi * f);
        gift('letter', x, y, 0.81, 0.31 - f);
      }
    }
    // In the bonus post office two receipts must cross in opposite directions.
    // A single reversible voucher has to be redeemed by exactly one sender.
    // This desk has no reference to the book or to the active story draft.
    let desk = null,
      served = 0,
      serialOrder = 0,
      lastOrder = '';
    function resolveOrder(form, picks, owner) {
      const raw = picks.map((p, j) => form.rows[j].out[p]);
      const need = picks.map((p, j) => form.rows[j].incoming[p]);
      const qualifies = picks.map((p, j) => p >= 0 && form.rows[j].miss !== p);
      const pos = owner < 0 ? -1 : form.voucher.indexOf(raw[owner]);
      const sent = [...raw];
      if (owner >= 0) sent[owner] = pos < 0 ? null : form.voucher[1 - pos];
      const match = need.map((v, j) => !!v && v === sent[1 - j]);
      return {
        raw,
        need,
        qualifies,
        sent,
        match,
        valid: owner < 0 || pos >= 0,
        ok: qualifies.every(Boolean) && match.every(Boolean),
      };
    }
    function solveOrder(form) {
      const solutions = [];
      for (let a = 0; a < 3; a++)
        for (let b = 0; b < 3; b++)
          for (let owner of [-1, 0, 1]) {
            const r = resolveOrder(form, [a, b], owner);
            if (r.ok) solutions.push({ a, b, owner });
          }
      return solutions;
    }
    function newOrder(seed) {
      const rnd = random(seed);
      const roll = n => Math.floor(rnd() * n);
      function mixItems(items) {
        let a = [...items];
        for (let j = a.length - 1; j > 0; j--) {
          let k = roll(j + 1);
          [a[j], a[k]] = [a[k], a[j]];
        }
        return a;
      }
      const goods = [...new Set(routes.flat())];
      for (let trial = 0; trial < 160; trial++) {
        const pair = mixItems([0, 1, 2, 3, 4, 5]).slice(0, 2);
        const pool = mixItems(goods).slice(0, 3);
        let rows = pair.map(who => ({ who, incoming: mixItems(pool), out: mixItems(pool), miss: roll(3) }));
        const form = { rows, voucher: pool.slice(0, 2) };
        const options = solveOrder(form);
        if (options.length !== 1 || options[0].owner === -1) continue;
        const { a, b, owner } = options[0],
          r = resolveOrder(form, [a, b], owner);
        if (r.need[0] === r.need[1]) continue;
        return form;
      }
      // A known-good permutation should a generator ever exhaust its sampling budget.
      const [u, v, w] = mixItems(goods);
      return {
        voucher: [u, v],
        rows: [
          { who: 2, incoming: [u, v, w], out: [u, v, w], miss: 0 },
          { who: 5, incoming: [u, v, w], out: [v, w, u], miss: 2 },
        ],
      };
    }
    let idleDesk = null;
    const deskStorage = () => saveKey + ':desk';
    function deskSnapshot() {
      try {
        sessionStorage.setItem(deskStorage(), JSON.stringify({ served, entry: desk || idleDesk }));
      } catch {}
    }
    function restoreDesk() {
      if (idleDesk) {
        desk = idleDesk;
        idleDesk = null;
        return;
      }
      try {
        const saved = JSON.parse(sessionStorage.getItem(deskStorage()));
        const d = saved?.entry,
          valid = x =>
            [0, 1].includes(x.owner) &&
            x.picks?.length === 2 &&
            x.picks.every(v => [-1, 0, 1, 2].includes(v));
        if (!valid(d) || !Array.isArray(d.trail) || d.trail.length > 36 || !d.trail.every(valid)) return;
        const goods = routes.flat();
        if (
          d.form.rows.length !== 2 ||
          d.form.voucher.length !== 2 ||
          !d.form.voucher.every(x => goods.includes(x))
        )
          return;
        if (
          !d.form.rows.every(
            row =>
              [0, 1, 2, 3, 4, 5].includes(row.who) &&
              [row.incoming, row.out].every(v => v.length === 3 && v.every(x => goods.includes(x))),
          )
        )
          return;
        if (solveOrder(d.form).length !== 1 || (d.done && !resolveOrder(d.form, d.picks, d.owner).ok)) return;
        desk = d;
        served = Number.isInteger(saved.served) ? saved.served : 0;
        desk.stamp = 0;
      } catch {}
    }
    function enterDesk() {
      restoreDesk();
      if (!desk) {
        openDesk();
        deskHelp();
        return;
      }
      lastFlash = '';
      refresh();
      request();
    }
    function openDesk() {
      const seed = (Date.now() + Math.imul(++serialOrder, 4813)) >>> 0;
      let sample = newOrder(seed);
      if (JSON.stringify(sample) === lastOrder) sample = newOrder((seed + 83441) >>> 0);
      lastOrder = JSON.stringify(sample);
      desk = { form: sample, picks: [-1, -1], owner: 0, done: false, trail: [], stamp: 0 };
      lastFlash = '';
      refresh();
      request();
    }
    function closeDesk() {
      idleDesk = desk;
      deskSnapshot();
      desk = null;
      lastFlash = '';
      refresh();
      request();
    }
    function deskHelp() {
      panel(t('post'), deskHelp);
      sheet.append(
        element('p', t('postGuide')),
        element('p', t('tradeGuide')),
        button(t('resume'), close, 'prime'),
      );
    }
    function changeDesk(change) {
      if (desk.done) return;
      desk.trail.push({ picks: [...desk.picks], owner: desk.owner });
      if (desk.trail.length > 36) desk.trail.shift();
      change();
      lastFlash = '';
      refresh();
      request();
    }
    function setSeal(i) {
      changeDesk(() => (desk.owner = i));
    }
    function deskTap(x, y) {
      if (desk.done) return;
      if (y > 265 && y < 357) return setSeal(1 - desk.owner);
      if (y < 25 || y > 265) return;
      const j = y < 145 ? 0 : 1;
      if (x < 90) return setSeal(j);
      const i = clamp(round((x - 151) / 128), 0, 2);
      changeDesk(() => (desk.picks[j] = i));
    }
    function assess() {
      return resolveOrder(desk.form, desk.picks, desk.owner);
    }
    function deskTip() {
      const a = assess();
      if (desk.done || a.ok) return t('together');
      if (desk.inspect && desk.picks.some(p => p >= 0)) return t('tracking');
      if (desk.picks.includes(-1)) return t('postTip');
      if (!a.qualifies.every(Boolean)) return t('miss');
      return t(a.valid ? 'cross' : 'badTrade');
    }
    function confirmDesk() {
      if (desk.done) return openDesk();
      if (!assess().ok) {
        desk.stamp = reduce.matches ? 0 : 340;
        request();
        return;
      }
      desk.done = true;
      served++;
      desk.stamp = reduce.matches ? 0 : 580;
    }
    function renderDesk() {
      const f = desk.form,
        r = assess();
      const wave = desk.stamp / 580;
      fitText(240, 17, t('postalIntro'), 19, 438);
      for (let j of [0, 1]) {
        const row = f.rows[j],
          y = 88 + j * 117;
        choice(
          46,
          y,
          desk.owner === j,
          () => {
            at(0, -3, () => head(row.who), 0, row.who === 0 ? 0.34 : 0.44);
            if (desk.owner === j) badge(23, 31, '⇄', green);
          },
          76,
          92,
        );
        for (let i = 0; i < 3; i++) {
          const x = 151 + 128 * i;
          choice(
            x,
            y,
            desk.picks[j] === i,
            () => {
              line('M-9 3H10L4 -3M10 3L4 9', ink, 2.6);
              gift(row.incoming[i], -32, 3, 0.49, -0.13);
              gift(row.out[i], 32, 4, 0.49, 0.1);
              mark(0, -28, i !== row.miss, 11);
              if (desk.inspect && desk.picks[1 - j] >= 0) {
                const picks = desk.picks.slice();
                picks[j] = i;
                const next = resolveOrder(f, picks, desk.owner);
                if (next.match[1 - j]) {
                  circle(39, -31, 8, green, white, 1.6);
                  dot(39, -31, 2.5, white);
                } else line('M33 -31h12', '#ad6b48', 3);
              }
              if (desk.picks[j] === i && desk.owner === j) {
                const good = r.valid;
                fitText(0, 32, '⇄', 19, 31, good ? green : red);
              }
            },
            117,
            99,
          );
        }
      }
      box(39, 268, 402, 76, 14, '#fee6ac', '#966d42', 1.9);
      fitText(110, 306, t('exchange'), 18, 123);
      line('M181 270v71', '#98774b', 1.7, [5, 4]);
      gift(f.voucher[0], 222, 305, 0.65, -0.09);
      gift(f.voucher[1], 329, 305, 0.65, 0.09);
      line('M259 297H293L286 290M293 313H259L266 320', ink, 3);
      at(399, 307, () => head(f.rows[desk.owner].who), 0, 0.33);
      line('M360 271v71', '#98774b', 1.7, [5, 4]);
      for (let i = 0; i < 2; i++) {
        let x = 121 + i * 238,
          y = 401;
        if (!desk.done && desk.stamp && !r.match[i]) x += sin(wave * 27) * 7;
        at(x, y, () => {
          box(-111, -44, 222, 89, 12, white, r.match[i] ? green : '#b5a180', r.match[i] ? 2.6 : 1.6);
          at(-77, 1, () => head(f.rows[i].who), 0, 0.3);
          for (let j of [0, 1]) {
            const obj = j ? r.sent[1 - i] : r.need[i],
              X = j ? 55 : -25;
            if (obj) gift(obj, X, 1, 0.59);
            else if (j && desk.picks[1 - i] !== -1) mark(X, 1, false, 14);
            else circle(X, 0, 16, null, '#d7c9ad', 2);
          }
          line('M28 0H2L10 -7M2 0L10 7', ink, 2.7);
          if (desk.picks[i] !== -1 && desk.picks[1 - i] !== -1)
            mark(92, -24, r.match[i] && r.qualifies[i], 12);
          if (desk.done) {
            for (let k of [-1, 1]) shine(43 + k * 34, -26 - wave * 20, 1 + wave);
          }
        });
      }
    }
    function deskBar() {
      $('pick').style.opacity = '1';
      if (!desk) {
        $('pick').disabled = false;
        $('gallery').disabled = false;
        return;
      }
      deskSnapshot();
      $('pick').textContent = t('post');
      $('pick').disabled = true;
      $('undo').disabled = !desk.trail.length || desk.done;
      $('gallery').disabled = true;
      $('branch').textContent = t('exit');
      $('progress').textContent = '✓ ' + served;
      $('points').textContent = '';
    }
    function journal() {
      panel(t('branch'), journal);
      sheet.append(
        button(
          t('post'),
          () => {
            close();
            enterDesk();
          },
          'prime',
        ),
      );
      for (let i = 0; i < 6; i++) {
        const seen = range(3, j => !!book.traces?.[i * 3 + j]);
        const b = button(t('w' + i) + '  ·  ' + seen.filter(Boolean).length + '/3', () => {
          close();
          visit(i);
        });
        b.disabled = i !== 0 && !book.stars[i - 1];
        sheet.append(b);
        for (let j = 0; j < 3; j++)
          if (seen[j]) sheet.append(element('p', t('r' + (i * 3 + j)).replace('/', ' ')));
      }
      for (let i = 0; i < 6; i++)
        if (book.stars[6 + i]) {
          sheet.append(
            button(t('p' + i), () => {
              close();
              visit(6 + i);
            }),
            element('p', t('a' + i)),
          );
        }
    }
    function take(i) {
      mutate(() => {
        S.picks[S.page] = i;
        U = { mail: reduce.matches ? 0 : 690 };
        if (!waiting()) {
          book.traces ??= {};
          book.traces[route()] = true;
        }
      });
    }
    function next() {
      if (route() === -1) return flash('choose');
      if (paired() && S.page === 0) {
        if (!isFirst()) return flash('wrong');
        return mutate(() => {
          S.page = 1;
          U = {};
        });
      }
      if (waiting()) return flash('wrong');
      const { wish, back } = facts();
      if (!wish || !back) return flash(!wish ? 'miss' : 'lost');
      U = {};
      finished(3);
    }
    return {
      init: () => ({ page: 0, picks: [-1, -1], flip: paired() && level % 2 === 0 }),
      draw,
      go: () => (desk ? confirmDesk() : next()),
      branch: () => (desk ? closeDesk() : journal()),
      deskBar,
      immediate: () => !!desk,
      deskUndo() {
        if (!desk) return false;
        if (!desk.done && desk.trail.length) {
          Object.assign(desk, desk.trail.pop());
          refresh();
          request();
        }
        return true;
      },
      deskReset() {
        if (!desk) return false;
        if (!desk.done)
          changeDesk(() => {
            desk.picks = [-1, -1];
            desk.owner = 0;
          });
        else openDesk();
        return true;
      },
      deskGuide() {
        if (!desk) return false;
        deskHelp();
        return true;
      },
      down(x, y) {
        if (desk) return deskTap(x, y);
        U.press = [x, y];
      },
      up(x, y, cancel) {
        if (desk || cancel || !U.press || dist(...U.press, x, y) > 34) return;
        delete U.press;
        if (y > 349) {
          const i = round((x - 93) / 147);
          if (i >= 0 && i <= 2) take(i);
        }
        if (paired() && y < 78 && (x < 93 || x > 388)) {
          if (S.page === 1 && x < 93)
            mutate(() => {
              S.page = 0;
              U = {};
            });
          else if (S.page === 0 && x > 388)
            mutate(() => {
              S.flip = !S.flip;
              S.picks = [-1, -1];
              U = {};
            });
        }
      },
      step(dt) {
        if (desk) {
          if (desk.stamp > 0) {
            desk.stamp = max(0, desk.stamp - dt);
            return true;
          }
          return false;
        }
        if (U.mail > 0) {
          U.mail = max(0, U.mail - dt);
          return true;
        }
      },
      tip: () =>
        desk
          ? deskTip()
          : t(
              route() === -1
                ? 'choose'
                : paired() && !S.page
                  ? isFirst()
                    ? 'nextMail'
                    : 'wrong'
                  : waiting()
                    ? 'wrong'
                    : !facts().wish
                      ? 'miss'
                      : !facts().back
                        ? 'lost'
                        : paired()
                          ? 'together'
                          : 'loop',
            ),
      status: () => (paired() ? S.page + 1 + ' / 2' : Object.keys(book.traces || {}).length + ' / 18'),
      tools: () =>
        desk
          ? desk.done
            ? []
            : [
                ['exchange', () => setSeal(1 - desk.owner), false, desk.done],
                [
                  'verify',
                  () => {
                    desk.inspect = !desk.inspect;
                    refresh();
                    request();
                  },
                  desk.inspect,
                ],
                ['againPost', openDesk],
              ]
          : paired()
            ? [
                [
                  S.page ? 'reviseMail' : 'reverse',
                  () =>
                    mutate(() => {
                      if (S.page) S.page = 0;
                      else {
                        S.flip = !S.flip;
                        S.picks = [-1, -1];
                      }
                      U = {};
                    }),
                ],
              ]
            : [],
      button: () =>
        desk ? (desk.done ? 'againPost' : 'toPost') : paired() && S.page === 0 ? 'nextMail' : 'send',
      feedback: () => (paired() ? t('r' + route(0)).replace('/', ' ') + ' ' + t('a' + episode()) : t('loop')),
      valid(s, i) {
        return (
          Array.isArray(s.picks) &&
          s.picks.length === 2 &&
          s.picks.every(v => [-1, 0, 1, 2].includes(v)) &&
          (s.page === 0 || (i >= 6 && s.page === 1 && s.picks[0] >= 0))
        );
      },
    };
  })();
  $('pick').onclick = () => {
    if (active === null) menu();
  };
  $('branch').onclick = () => {
    if (active !== null) return;
    if (app.branch) return app.branch();
    if (free) visit(book.level || 0, false);
    else visit(book.pages.free?.draft.level ?? level, true);
  };
  $('help').onclick = () => {
    if (active === null) help();
  };
  $('gallery').onclick = () => {
    if (active === null) album();
  };
  $('undo').onclick = undo;
  $('reset').onclick = () => {
    if (active === null) {
      if (app.deskReset?.()) return;
      if (app.review?.()) return;
      remember();
      lastFlash = '';
      paletteIndex = level % 5;
      S = app.init();
      resume();
      commit();
    }
  };
  $('main').onclick = () => {
    if (active === null) {
      lastFlash = '';
      app.go();
      refresh();
      request();
    }
  };
  window.addEventListener('boopland:languagechange', () => {
    refresh();
    view?.();
    request();
  });
  window.addEventListener('pagehide', () => {
    abortGesture();
    persist(true);
  });
  window.addEventListener('blur', abortGesture);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      abortGesture();
      persist(true);
    } else {
      stamp = 0;
      request();
    }
  });
  window.addEventListener('pageshow', () => {
    stamp = 0;
    request();
  });
  new ResizeObserver(fit).observe($('stage'));
  restoreBook();
  start(level, !!book.draft?.free, true);
  fit();
})();
