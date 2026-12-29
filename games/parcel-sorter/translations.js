(() => {
  const messages = {
    'zh-CN': {
      name:'快递分拣局',score:'积分',time:'剩余时间',combo:'连击',lives:'机会',desk:'一号工作台',wall:'期待中转站',parcels:'传送带上的包裹',destinations:'目的地分拣口',pause:'暂停',resume:'继续分拣',ready:'准备就绪',running:'正在营业',paused:'休息一下',ended:'本班完成',welcome:'开工啦！',intro:'看清面单，把每一份期待送到对的地方。',easy:'轻松早班',rush:'高峰挑战',seconds:'{n} 秒',start:'开始分拣',best:'最佳：{n}',selected:'已选：{name}',parcelLabel:'包裹 {id}，面单 {name}',livesLabel:'剩余 {n} 次机会',delivered:'已送达 {n} 件',correct:'稳稳送达！+{n}',wrong:'它要去{name} · 机会 −1',missed:'包裹溜走了 · 机会 −1',streak:'{n} 连击！×{m}',finished:'辛苦啦，准时下班！',exhausted:'休息一下，再接再厉！',newBest:'新纪录！',pausedText:'传送带和倒计时都暂停了。',summary:'送达 {n} · 最高连击 {combo}',replay:'再来一班',change:'换个班次',soundOn:'开启音效',soundOff:'关闭音效',help:'玩法说明',close:'关闭',helpDrag:'拖动包裹到同名分拣口；也可以先点包裹，再点站点。颜色、图标和站名帮助你辨认。',helpKeys:'数字键 1 / 2 / 3 投递选中包裹，空格暂停或继续。Tab 选择包裹、Enter 确认；未手动选择时自动选择最靠右的包裹。',helpScore:'送对一件得 10 分。第 5 连击起 ×2，第 10 连击起 ×3；失误会中断连击。',helpLives:'练习以外，错投或漏件扣一次机会，5 次用完结束。经典班限时，晋升和每日班逐批倒计时。切换页面会自动暂停。',gotIt:'明白了',station0:'青禾站',station1:'晴空站',station2:'日落站',keyLabel:'{name}，快捷键 {key}'
    },
    en: {
      name:'Parcel Club',score:'Score',time:'Time left',combo:'Combo',lives:'Chances',desk:'Sorting desk 01',wall:'Good things in transit',parcels:'Parcels on the conveyor',destinations:'Delivery stations',pause:'Pause',resume:'Resume',ready:'Ready',running:'On duty',paused:'On a break',ended:'Shift complete',welcome:'Time to clock in!',intro:'Read the label and send each parcel to its matching station.',easy:'Easy shift',rush:'Rush hour',seconds:'{n} sec',start:'Start sorting',best:'Best: {n}',selected:'Selected: {name}',parcelLabel:'Parcel {id}, label {name}',livesLabel:'{n} chances left',delivered:'{n} delivered',correct:'Safely delivered! +{n}',wrong:'This belongs at {name} · −1 chance',missed:'A parcel slipped away · −1 chance',streak:'{n} in a row! ×{m}',finished:'A job well done!',exhausted:'Take a break, then try again!',newBest:'New personal best!',pausedText:'The conveyor and timer are paused.',summary:'Delivered {n} · Best combo {combo}',replay:'Another shift',change:'Change shift',soundOn:'Enable sound',soundOff:'Mute sound',help:'How to play',close:'Close',helpDrag:'Drag a parcel to the station with the same name, or select it and tap a station. Use the colors, icons and names to match them.',helpKeys:'Press 1 / 2 / 3 to sort the selected parcel. Space pauses or resumes. Use Tab and Enter to select parcels. Without a manual selection, the rightmost parcel is selected.',helpScore:'Each correct delivery earns 10 points. Reach 5 in a row for ×2 and 10 for ×3. Mistakes reset your combo.',helpLives:'Outside practice, wrong or missed deliveries cost one of your five chances. Classic shifts are timed. Career and daily shifts have a timer per batch. Switching tabs pauses play.',gotIt:'Got it',station0:'Greenwood',station1:'Skyline',station2:'Sunset',keyLabel:'{name}, shortcut {key}'
    },
    ja: {
      name:'小包仕分け局',score:'スコア',time:'残り時間',combo:'連続',lives:'チャンス',desk:'仕分け台 01',wall:'期待を届ける中継所',parcels:'ベルト上の小包',destinations:'届け先',pause:'一時停止',resume:'再開',ready:'準備完了',running:'営業中',paused:'休憩中',ended:'勤務終了',welcome:'お仕事を始めよう！',intro:'ラベルを見て、同じ名前の届け先に小包を送ろう。',easy:'ゆったり勤務',rush:'大忙し勤務',seconds:'{n} 秒',start:'仕分け開始',best:'最高：{n}',selected:'選択中：{name}',parcelLabel:'小包 {id}、ラベル {name}',livesLabel:'残り {n} 回',delivered:'{n} 個お届け',correct:'無事にお届け！+{n}',wrong:'届け先は{name} · 残り −1',missed:'小包が通過しました · 残り −1',streak:'{n} 連続！×{m}',finished:'お疲れさまでした！',exhausted:'ひと休みして、もう一度！',newBest:'自己ベスト更新！',pausedText:'ベルトとタイマーを停止しています。',summary:'お届け {n} · 最高連続 {combo}',replay:'もうひと勤務',change:'勤務を変更',soundOn:'音をオン',soundOff:'音をオフ',help:'遊び方',close:'閉じる',helpDrag:'小包を同じ名前の届け先へドラッグするか、小包を選んで届け先をタップします。色・アイコン・名前を確認しましょう。',helpKeys:'1 / 2 / 3 で選択中の小包を送ります。スペースで停止・再開。Tab と Enter でも選択できます。手動選択がないときは一番右の小包が選ばれます。',helpScore:'正しく送ると 10 点。5 連続から ×2、10 連続から ×3。ミスをすると連続記録が途切れます。',helpLives:'練習以外では、誤配や見逃しでチャンスが 1 減り、5 回で終了。クラシックはシフト全体、昇進とデイリーは各組に制限時間があります。画面を切り替えると一時停止します。',gotIt:'わかった',station0:'青葉駅',station1:'青空駅',station2:'夕日駅',keyLabel:'{name}、キー {key}'
    },
    ko: {
      name:'택배 분류소',score:'점수',time:'남은 시간',combo:'연속',lives:'기회',desk:'분류대 01',wall:'설렘을 전하는 곳',parcels:'컨베이어 위의 택배',destinations:'배송 목적지',pause:'일시 정지',resume:'계속하기',ready:'준비 완료',running:'근무 중',paused:'휴식 중',ended:'근무 완료',welcome:'분류를 시작해요!',intro:'라벨을 보고 같은 이름의 목적지로 보내세요.',easy:'느긋한 근무',rush:'바쁜 시간',seconds:'{n} 초',start:'분류 시작',best:'최고: {n}',selected:'선택: {name}',parcelLabel:'택배 {id}, 송장 {name}',livesLabel:'기회 {n}회 남음',delivered:'{n}개 배송 완료',correct:'무사히 도착! +{n}',wrong:'{name}으로 가야 해요 · 기회 −1',missed:'택배가 지나갔어요 · 기회 −1',streak:'{n}개 연속! ×{m}',finished:'수고했어요, 퇴근해요!',exhausted:'잠시 쉬고 다시 도전해요!',newBest:'새로운 최고 기록!',pausedText:'컨베이어와 타이머가 멈췄어요.',summary:'배송 {n} · 최고 연속 {combo}',replay:'한 번 더',change:'근무 바꾸기',soundOn:'소리 켜기',soundOff:'소리 끄기',help:'게임 방법',close:'닫기',helpDrag:'같은 이름의 목적지로 택배를 드래그하거나 택배를 고른 뒤 목적지를 눌러요. 색상, 아이콘, 이름을 확인하세요.',helpKeys:'1 / 2 / 3으로 선택한 택배를 보내요. 스페이스로 정지하거나 계속해요. Tab과 Enter로도 선택할 수 있어요. 직접 선택하지 않으면 가장 오른쪽 택배가 선택돼요.',helpScore:'맞게 보내면 10점. 5개 연속부터 ×2, 10개 연속부터 ×3이에요. 실수하면 연속 기록이 초기화돼요.',helpLives:'연습 외에는 오배송하거나 놓치면 기회가 1회 줄고 5회를 다 쓰면 끝나요. 클래식은 근무 전체에, 승급과 일일 근무는 묶음마다 시간 제한이 있어요. 탭을 바꾸면 자동으로 멈춰요.',gotIt:'알겠어요',station0:'초록역',station1:'하늘역',station2:'노을역',keyLabel:'{name}, 단축키 {key}'
    },
    fr: {
      name:'Le tri des colis',score:'Score',time:'Temps restant',combo:'Série',lives:'Chances',desk:'Poste de tri 01',wall:'De belles choses en route',parcels:'Colis sur le tapis',destinations:'Destinations',pause:'Pause',resume:'Reprendre',ready:'Prêt',running:'Au travail',paused:'En pause',ended:'Service terminé',welcome:'Au travail !',intro:'Lisez l’étiquette et envoyez le colis à la bonne destination.',easy:'Service calme',rush:'Heure de pointe',seconds:'{n} s',start:'Commencer',best:'Record : {n}',selected:'Choisi : {name}',parcelLabel:'Colis {id}, étiquette {name}',livesLabel:'{n} chances restantes',delivered:'{n} colis livrés',correct:'Bien livré ! +{n}',wrong:'Direction {name} · −1 chance',missed:'Un colis est passé · −1 chance',streak:'{n} à la suite ! ×{m}',finished:'Beau travail !',exhausted:'Une pause, puis on réessaie !',newBest:'Nouveau record !',pausedText:'Le tapis et le chrono sont en pause.',summary:'Livrés : {n} · Meilleure série : {combo}',replay:'Encore un service',change:'Changer de service',soundOn:'Activer le son',soundOff:'Couper le son',help:'Règles du jeu',close:'Fermer',helpDrag:'Glissez le colis vers la destination du même nom, ou sélectionnez-le puis touchez sa destination. Repérez les couleurs, icônes et noms.',helpKeys:'Les touches 1 / 2 / 3 trient le colis choisi. Espace met en pause ou reprend. Tab et Entrée permettent de sélectionner. Sans choix manuel, le colis le plus à droite est choisi.',helpScore:'Une bonne livraison vaut 10 points. Dès 5 réussites de suite : ×2, dès 10 : ×3. Une erreur remet la série à zéro.',helpLives:'Hors entraînement, chaque erreur ou colis manqué coûte une des 5 chances. Le chrono couvre tout le service classique, ou un seul lot en carrière et au défi du jour. Changer d’onglet met en pause.',gotIt:'Compris',station0:'Verdure',station1:'Ciel bleu',station2:'Couchant',keyLabel:'{name}, touche {key}'
    },
    de: {
      name:'Paketpost',score:'Punkte',time:'Restzeit',combo:'Serie',lives:'Chancen',desk:'Sortierplatz 01',wall:'Gute Dinge unterwegs',parcels:'Pakete auf dem Band',destinations:'Zielstationen',pause:'Pause',resume:'Weiter',ready:'Bereit',running:'Im Dienst',paused:'In Pause',ended:'Feierabend',welcome:'Die Schicht beginnt!',intro:'Lies das Etikett und sende jedes Paket zur passenden Station.',easy:'Ruhige Schicht',rush:'Stoßzeit',seconds:'{n} Sek.',start:'Sortieren',best:'Rekord: {n}',selected:'Gewählt: {name}',parcelLabel:'Paket {id}, Etikett {name}',livesLabel:'Noch {n} Chancen',delivered:'{n} zugestellt',correct:'Gut angekommen! +{n}',wrong:'Das Ziel ist {name} · −1 Chance',missed:'Ein Paket ist vorbei · −1 Chance',streak:'{n} in Folge! ×{m}',finished:'Gut gemacht, Feierabend!',exhausted:'Kurz verschnaufen, dann weiter!',newBest:'Neuer Rekord!',pausedText:'Band und Uhr stehen still.',summary:'Zugestellt: {n} · Beste Serie: {combo}',replay:'Noch eine Schicht',change:'Schicht wechseln',soundOn:'Ton einschalten',soundOff:'Ton ausschalten',help:'Spielanleitung',close:'Schließen',helpDrag:'Ziehe ein Paket zur Station mit demselben Namen oder wähle es aus und tippe auf die Station. Achte auf Farben, Symbole und Namen.',helpKeys:'1 / 2 / 3 sortieren das gewählte Paket. Die Leertaste pausiert oder setzt fort. Mit Tab und Enter wählst du Pakete. Ohne eigene Auswahl wird das Paket ganz rechts gewählt.',helpScore:'Richtig zugestellt gibt 10 Punkte. Ab 5 Treffern in Folge gilt ×2, ab 10 gilt ×3. Fehler beenden die Serie.',helpLives:'Außer im Training kosten falsche und verpasste Zustellungen eine von 5 Chancen. Im klassischen Modus läuft die Zeit pro Schicht, bei Karriere und Tagesaufgabe pro Gruppe. Ein Tabwechsel pausiert das Spiel.',gotIt:'Verstanden',station0:'Grünwald',station1:'Himmel',station2:'Abendrot',keyLabel:'{name}, Taste {key}'
    },
    es: {
      name:'Club de paquetes',score:'Puntos',time:'Tiempo',combo:'Racha',lives:'Intentos',desk:'Mesa de reparto 01',wall:'Buenas cosas en camino',parcels:'Paquetes en la cinta',destinations:'Destinos',pause:'Pausa',resume:'Continuar',ready:'Todo listo',running:'En servicio',paused:'En pausa',ended:'Turno terminado',welcome:'¡A trabajar!',intro:'Lee la etiqueta y envía cada paquete al destino correcto.',easy:'Turno tranquilo',rush:'Hora punta',seconds:'{n} s',start:'Empezar',best:'Récord: {n}',selected:'Elegido: {name}',parcelLabel:'Paquete {id}, etiqueta {name}',livesLabel:'Quedan {n} intentos',delivered:'{n} entregados',correct:'¡Bien entregado! +{n}',wrong:'Va a {name} · −1 intento',missed:'Se escapó un paquete · −1 intento',streak:'¡{n} seguidos! ×{m}',finished:'¡Buen trabajo!',exhausted:'¡Descansa y vuelve a probar!',newBest:'¡Nuevo récord!',pausedText:'La cinta y el reloj están en pausa.',summary:'Entregados: {n} · Mejor racha: {combo}',replay:'Otro turno',change:'Cambiar turno',soundOn:'Activar sonido',soundOff:'Silenciar',help:'Cómo jugar',close:'Cerrar',helpDrag:'Arrastra el paquete al destino del mismo nombre, o elígelo y toca el destino. Guíate por los colores, iconos y nombres.',helpKeys:'1 / 2 / 3 envían el paquete elegido. Espacio pausa o continúa. Tab y Enter sirven para seleccionar. Si no eliges, se selecciona el paquete más a la derecha.',helpScore:'Cada entrega correcta da 10 puntos. Desde 5 seguidas: ×2; desde 10: ×3. Un error reinicia la racha.',helpLives:'Salvo en la práctica, cada error o paquete perdido cuesta uno de los 5 intentos. El reloj mide todo el turno clásico o cada lote en carrera y en el reto diario. Cambiar de pestaña pausa el juego.',gotIt:'Entendido',station0:'Arboleda',station1:'Cielo',station2:'Ocaso',keyLabel:'{name}, tecla {key}'
    },
    'pt-BR': {
      name:'Clube das encomendas',score:'Pontos',time:'Tempo',combo:'Sequência',lives:'Chances',desk:'Mesa de triagem 01',wall:'Coisas boas a caminho',parcels:'Encomendas na esteira',destinations:'Destinos',pause:'Pausar',resume:'Continuar',ready:'Tudo pronto',running:'Em serviço',paused:'Em pausa',ended:'Turno concluído',welcome:'Hora de começar!',intro:'Leia a etiqueta e mande cada encomenda ao destino certo.',easy:'Turno tranquilo',rush:'Hora do rush',seconds:'{n} s',start:'Começar',best:'Recorde: {n}',selected:'Escolhido: {name}',parcelLabel:'Encomenda {id}, etiqueta {name}',livesLabel:'Restam {n} chances',delivered:'{n} entregues',correct:'Entrega certinha! +{n}',wrong:'O destino é {name} · −1 chance',missed:'Uma encomenda passou · −1 chance',streak:'{n} seguidas! ×{m}',finished:'Bom trabalho, fim do turno!',exhausted:'Descanse e tente de novo!',newBest:'Novo recorde!',pausedText:'A esteira e o relógio estão pausados.',summary:'Entregues: {n} · Maior sequência: {combo}',replay:'Mais um turno',change:'Trocar turno',soundOn:'Ativar som',soundOff:'Silenciar',help:'Como jogar',close:'Fechar',helpDrag:'Arraste a encomenda ao destino com o mesmo nome ou selecione-a e toque no destino. Observe as cores, os ícones e os nomes.',helpKeys:'1 / 2 / 3 enviam a encomenda selecionada. Espaço pausa ou continua. Tab e Enter selecionam. Sem escolha manual, a encomenda mais à direita é selecionada.',helpScore:'Cada entrega certa vale 10 pontos. A partir de 5 seguidas: ×2; de 10: ×3. Erros zeram a sequência.',helpLives:'Fora do treino, cada erro ou pacote perdido custa uma das 5 chances. O tempo vale para o turno clássico inteiro e para cada lote na carreira e no turno diário. Mudar de aba pausa o jogo.',gotIt:'Entendi',station0:'Bosque',station1:'Céu azul',station2:'Poente',keyLabel:'{name}, tecla {key}'
    },
    "vi": {
      "name": "Trạm chia bưu kiện",
      "score": "Điểm",
      "time": "Còn lại",
      "combo": "Liên tiếp",
      "lives": "Lượt",
      "desk": "Bàn phân loại 01",
      "wall": "Những điều tốt đẹp đang đi qua",
      "parcels": "Hàng hóa trên máy bơm",
      "destinations": "Trạm giao hàng",
      "pause": "Tạm dừng",
      "resume": "Tiếp tục",
      "ready": "Sẵn sàng",
      "running": "Đang làm nhiệm vụ",
      "paused": "Nghỉ giải lao",
      "ended": "Hết ca",
      "welcome": "Vào ca thôi!",
      "intro": "Đọc nhãn và gửi mỗi gói đến trạm tương ứng.",
      "easy": "Ca nhẹ",
      "rush": "Giờ cao điểm",
      "seconds": "{n} giây",
      "start": "Phân loại",
      "best": "Kỷ lục {n}",
      "selected": "Đã chọn: {name}",
      "parcelLabel": "Kiện {id}, nhãn {name}",
      "livesLabel": "Còn {n} lượt",
      "delivered": "Đã giao {n}",
      "correct": "Đã giao! +{n}",
      "wrong": "Đến {name} · −1 lượt",
      "missed": "Lỡ một kiện · −1 lượt",
      "streak": "Chuỗi {n}! ×{m}",
      "finished": "Làm tốt lắm!",
      "exhausted": "Nghỉ ngơi, rồi thử lại đi!",
      "newBest": "Kỷ lục mới!",
      "pausedText": "Băng chuyền và đồng hồ đã tạm dừng.",
      "summary": "Đã giao {n} · Chuỗi tốt nhất {combo}",
      "replay": "Chơi lại",
      "change": "Đổi ca",
      "soundOn": "Bật âm",
      "soundOff": "Tắt âm",
      "help": "Cách chơi",
      "close": "Đóng",
      "helpDrag": "Kéo kiện hàng vào trạm có cùng biểu tượng trên nhãn, hoặc chạm kiện rồi chạm trạm. Nhớ xem dấu chuyển trạm nếu có.",
      "helpKeys": "Dùng 1 / 2 / 3 để giao kiện đang chọn. Phím cách để tạm dừng hoặc tiếp tục. Chọn kiện bằng Tab rồi Enter. Mặc định chọn kiện ngoài cùng bên phải.",
      "helpScore": "Giao đúng được 10 điểm cơ bản. Từ kiện thứ 5 liên tiếp nhân 2, từ kiện thứ 10 nhân 3. Sai hoặc bỏ lỡ sẽ mất chuỗi.",
      "helpLives": "Ngoài luyện tập, giao sai hoặc để kiện trôi qua mép phải mất 1 trong 5 lượt. Ca cổ điển tính giờ cả ca, ca thăng tiến và hằng ngày tính giờ từng đợt. Đổi thẻ sẽ tạm dừng.",
      "gotIt": "Đã hiểu",
      "station0": "Trạm Lá",
      "station1": "Trạm Mây",
      "station2": "Hoàng hôn",
      "keyLabel": "{name}, phím {key}"
    },
    "tr": {
      "name": "Paket ayırma",
      "score": "Puan",
      "time": "Süre",
      "combo": "Kombo",
      "lives": "Hak",
      "desk": "Ayırma masası 01",
      "wall": "İyi şeyler geçişte",
      "parcels": "Paketler konveyörde",
      "destinations": "Teslimat istasyonları",
      "pause": "Duraklat",
      "resume": "Devam et",
      "ready": "Hazır",
      "running": "Görevdeyim",
      "paused": "Mola",
      "ended": "Vardiya bitti",
      "welcome": "İş başına!",
      "intro": "Etiketi oku ve her paketi uygun istasyona gönder.",
      "easy": "Rahat vardiya",
      "rush": "Yoğun saat",
      "seconds": "{n} saniyede",
      "start": "Ayırmaya başla",
      "best": "Rekor {n}",
      "selected": "Seçilmiş: {name}",
      "parcelLabel": "Paket {id}, etiket {name}",
      "livesLabel": "Kalan hak: {n}",
      "delivered": "Teslim: {n}",
      "correct": "Teslim edildi! +{n}",
      "wrong": "Hedef {name} · −1 hak",
      "missed": "Paket kaçtı · −1 hak",
      "streak": "{n} üst üste! ×{m}",
      "finished": "İyi iş çıkardın!",
      "exhausted": "Bir ara ver, sonra tekrar deneyelim!",
      "newBest": "Yeni kişisel rekor!",
      "pausedText": "Konveyör ve saat durduruldu.",
      "summary": "Teslim {n} · En iyi seri {combo}",
      "replay": "Tekrar oyna",
      "change": "Vardiya değiştir",
      "soundOn": "Sesi aç",
      "soundOff": "Sesi kapat",
      "help": "Nasıl oynanır",
      "close": "Kapat",
      "helpDrag": "Paketi etiketteki simgeyle eşleşen durağa sürükle veya önce pakete, sonra durağa dokun. Varsa yönlendirme işaretine dikkat et.",
      "helpKeys": "Seçili paketi 1 / 2 / 3 ile gönder. Boşluk ile duraklat veya sürdür. Tab ile seç, Enter ile onayla. Seçmezsen en sağdaki paket seçilir.",
      "helpScore": "Doğru teslimat 10 temel puan verir. Üst üste 5. paketten itibaren ×2, 10. paketten itibaren ×3 kazanırsın. Hata yaparsan seri biter.",
      "helpLives": "Pratik dışında yanlış teslimat veya sağdan kaçan paket 5 haktan birini götürür. Klasik modda tüm vardiya, kariyer ve günlük modda her grup sürelidir. Sekme değiştirince oyun durur.",
      "gotIt": "Anladım",
      "station0": "Yaprak",
      "station1": "Bulut",
      "station2": "Gün batımı",
      "keyLabel": "{name}, tuş {key}"
    },
    "id": {
      "name": "Pilah Paket",
      "score": "Skor",
      "time": "Waktu",
      "combo": "Kombo",
      "lives": "Nyawa",
      "desk": "Meja sortir 01",
      "wall": "Hal-hal baik dalam transit",
      "parcels": "Paket di konveyer",
      "destinations": "Stasiun pengiriman",
      "pause": "Jeda",
      "resume": "Lanjutkan",
      "ready": "Siap",
      "running": "Bertugas",
      "paused": "Istirahat",
      "ended": "Sif selesai",
      "welcome": "Mulai giliran!",
      "intro": "Baca label dan kirimkan setiap paket ke stasiun yang sesuai.",
      "easy": "Sif santai",
      "rush": "Jam sibuk",
      "seconds": "{n} detik",
      "start": "Mulai pilah",
      "best": "Rekor {n}",
      "selected": "Dipilih: {name}",
      "parcelLabel": "Paket {id}, label {name}",
      "livesLabel": "Sisa nyawa: {n}",
      "delivered": "Terkirim {n}",
      "correct": "Terkirim! +{n}",
      "wrong": "Tujuan {name} · −1 nyawa",
      "missed": "Paket terlewat · −1 nyawa",
      "streak": "{n} beruntun! ×{m}",
      "finished": "Kerja yang baik!",
      "exhausted": "Berhenti, lalu coba lagi!",
      "newBest": "Rekor pribadi baru!",
      "pausedText": "Konveyer dan timer dihentikan.",
      "summary": "Terkirim {n} · Kombo tertinggi {combo}",
      "replay": "Main lagi",
      "change": "Ganti sif",
      "soundOn": "Aktifkan suara",
      "soundOff": "Matikan suara",
      "help": "Cara bermain",
      "close": "Tutup",
      "helpDrag": "Seret paket ke pos dengan simbol yang cocok, atau ketuk paket lalu pos. Perhatikan juga tanda pengalihan pada label.",
      "helpKeys": "Tekan 1 / 2 / 3 untuk mengirim paket terpilih. Spasi untuk menjeda atau melanjutkan. Pilih dengan Tab lalu Enter. Paket paling kanan dipilih secara otomatis.",
      "helpScore": "Pengiriman benar bernilai dasar 10 poin. Pengali ×2 mulai paket ke-5 dan ×3 mulai paket ke-10 berturut-turut. Kesalahan memutus kombo.",
      "helpLives": "Di luar latihan, salah kirim atau paket lolos ke kanan mengurangi 1 dari 5 nyawa. Waktu berlaku untuk seluruh sif klasik dan tiap kelompok pada karier dan sif harian. Berpindah tab menjeda permainan.",
      "gotIt": "Paham",
      "station0": "Daun",
      "station1": "Awan",
      "station2": "Senja",
      "keyLabel": "{name}, tombol {key}"
    },
    "zh-TW": {
      "name": "快遞分揀局",
      "score": "積分",
      "time": "剩餘時間",
      "combo": "連擊",
      "lives": "機會",
      "desk": "一號工作臺",
      "wall": "期待中轉站",
      "parcels": "傳送帶上的包裹",
      "destinations": "目的地分揀口",
      "pause": "暫停",
      "resume": "繼續分揀",
      "ready": "準備就緒",
      "running": "正在營業",
      "paused": "休息一下",
      "ended": "本班完成",
      "welcome": "開工啦！",
      "intro": "看清面單，把每一份期待送到對的地方。",
      "easy": "輕鬆早班",
      "rush": "高峰挑戰",
      "seconds": "{n} 秒",
      "start": "開始分揀",
      "best": "最佳：{n}",
      "selected": "已選：{name}",
      "parcelLabel": "包裹 {id}，面單 {name}",
      "livesLabel": "剩餘 {n} 次機會",
      "delivered": "已送達 {n} 件",
      "correct": "穩穩送達！+{n}",
      "wrong": "它要去{name} · 機會 −1",
      "missed": "包裹溜走了 · 機會 −1",
      "streak": "{n} 連擊！×{m}",
      "finished": "辛苦啦，準時下班！",
      "exhausted": "休息一下，再接再厲！",
      "newBest": "新紀錄！",
      "pausedText": "傳送帶和倒計時都暫停了。",
      "summary": "送達 {n} · 最高連擊 {combo}",
      "replay": "再來一班",
      "change": "換個班次",
      "soundOn": "開啟音效",
      "soundOff": "關閉音效",
      "help": "玩法說明",
      "close": "關閉",
      "helpDrag": "拖曳包裹到同名分揀口；也可以先點包裹，再點站點。顏色、圖示和站名幫助你辨認。",
      "helpKeys": "數字鍵 1 / 2 / 3 投遞選中包裹，空格暫停或繼續。Tab 選擇包裹、Enter 確認；未手動選擇時自動選擇最靠右的包裹。",
      "helpScore": "送對一件得 10 分。第 5 連擊起 ×2，第 10 連擊起 ×3；失誤會中斷連擊。",
      "helpLives": "練習以外，錯投或漏件扣一次機會，5 次用完結束。經典班限時，晉升和每日班逐批倒數。切換頁面會自動暫停。",
      "gotIt": "明白了",
      "station0": "青禾站",
      "station1": "晴空站",
      "station2": "日落站",
      "keyLabel": "{name}，快捷鍵 {key}"
    },
    "ru": {
      "name": "Сортировка посылок",
      "score": "Счёт",
      "time": "Время",
      "combo": "Комбо",
      "lives": "Шансы",
      "desk": "Сортировочный стол 01",
      "wall": "Хорошие вещи в пути",
      "parcels": "Посылки на конвейере",
      "destinations": "Станции доставки",
      "pause": "Пауза",
      "resume": "Продолжить",
      "ready": "Готово",
      "running": "На службе",
      "paused": "Перерыв",
      "ended": "Смена завершена",
      "welcome": "За работу!",
      "intro": "Прочитайте этикетку и отправьте каждый пакет на соответствующую станцию.",
      "easy": "Лёгкая смена",
      "rush": "Час пик",
      "seconds": "{n} сек",
      "start": "Начать",
      "best": "Рекорд {n}",
      "selected": "Выбранные: {name}",
      "parcelLabel": "Посылка {id}, метка {name}",
      "livesLabel": "Осталось шансов: {n}",
      "delivered": "Доставлено: {n}",
      "correct": "Доставлено! +{n}",
      "wrong": "Цель {name} · −1 шанс",
      "missed": "Посылка ушла · −1 шанс",
      "streak": "{n} подряд! ×{m}",
      "finished": "Хорошо сделано!",
      "exhausted": "Сделайте перерыв, а затем попробуйте снова!",
      "newBest": "Новый личный рекорд!",
      "pausedText": "Конвейер и таймер приостановлены.",
      "summary": "Доставлено {n} · Серия {combo}",
      "replay": "Ещё раз",
      "change": "Выбрать смену",
      "soundOn": "Включить звук",
      "soundOff": "Выключить звук",
      "help": "Как играть",
      "close": "Закрыть",
      "helpDrag": "Перетащи посылку на станцию с таким же значком или нажми сначала на посылку, затем на станцию. Учитывай метки пересылки.",
      "helpKeys": "Отправь выбранную посылку клавишей 1 / 2 / 3. Пробел ставит игру на паузу и продолжает её. Выбери посылку клавишей Tab и подтверди Enter. По умолчанию выбрана крайняя справа.",
      "helpScore": "За верную доставку даётся 10 базовых очков. С 5-й подряд действует множитель ×2, с 10-й — ×3. Ошибка прерывает серию.",
      "helpLives": "Вне тренировки ошибка или пропуск отнимает один из 5 шансов. В классике время отведено на всю смену, в карьере и смене дня — на каждую партию. Смена вкладки ставит игру на паузу.",
      "gotIt": "Понятно",
      "station0": "Лист",
      "station1": "Облако",
      "station2": "Закат",
      "keyLabel": "{name}, клавиша {key}"
    },
    "it": {
      "name": "Smista i pacchi",
      "score": "Punti",
      "time": "Tempo",
      "combo": "Combo",
      "lives": "Vite",
      "desk": "Banco di smistamento 01",
      "wall": "Cose buone in transito",
      "parcels": "Pacchi sul trasportatore",
      "destinations": "Stazioni di consegna",
      "pause": "Pausa",
      "resume": "Riprendi",
      "ready": "Pronto",
      "running": "Sul servizio",
      "paused": "Pausa",
      "ended": "Turno finito",
      "welcome": "Si comincia!",
      "intro": "Leggi l'etichetta e invia ogni pacco alla stazione corrispondente.",
      "easy": "Turno facile",
      "rush": "Ora di punta",
      "seconds": "{n} secondi",
      "start": "Inizia",
      "best": "Record {n}",
      "selected": "Selezionato: {name} volte",
      "parcelLabel": "Pacco {id}, etichetta {name}",
      "livesLabel": "Vite rimaste: {n}",
      "delivered": "Consegne: {n}",
      "correct": "Consegnato! +{n}",
      "wrong": "Destinazione {name} · −1 vita",
      "missed": "Pacco perso · −1 vita",
      "streak": "{n} di fila! ×{m}",
      "finished": "Un lavoro ben fatto!",
      "exhausted": "Prendi una pausa, poi riprova!",
      "newBest": "Nuovo record personale!",
      "pausedText": "Il trasportatore e il timer sono in pausa.",
      "summary": "Consegne {n} · Serie migliore {combo}",
      "replay": "Rigioca",
      "change": "Cambia turno",
      "soundOn": "Attiva audio",
      "soundOff": "Disattiva audio",
      "help": "Come si gioca",
      "close": "Chiudi",
      "helpDrag": "Trascina il pacco alla stazione con lo stesso simbolo o tocca il pacco e poi la stazione. Controlla anche i segni di deviazione sull’etichetta.",
      "helpKeys": "Premi 1 / 2 / 3 per inviare il pacco selezionato. La barra spaziatrice mette in pausa o riprende. Seleziona con Tab e conferma con Invio. In automatico viene scelto il pacco più a destra.",
      "helpScore": "Una consegna corretta vale 10 punti base. Dalla quinta di fila il moltiplicatore è ×2, dalla decima ×3. Un errore interrompe la serie.",
      "helpLives": "Fuori dall’allenamento, ogni errore o pacco che supera il bordo destro costa una delle 5 vite. Il tempo vale per tutto il turno classico e per ogni lotto in carriera e nel turno giornaliero. Cambiare scheda mette in pausa.",
      "gotIt": "Capito",
      "station0": "Foglia",
      "station1": "Nuvola",
      "station2": "Tramonto",
      "keyLabel": "{name}, tasto {key}"
    }
  };
  const rows = `classic|经典|Classic|定番|기본|Classique|Klassik|Clásico|Clássico|Cổ điển|Klasik|Klasik|經典|Классика|Classico
route|晋升班|Career|昇進|승급|Carrière|Karriere|Carrera|Carreira|Sự nghiệp|Kariyer|Karier|晉升班|Карьера|Carriera
daily|每日班|Daily|日替り|오늘|Du jour|Heute|Diario|Diário|Hôm nay|Günlük|Harian|每日班|Сегодня|Oggi
practice|练习|Practice|練習|연습|Exercice|Übung|Práctica|Treino|Luyện|Alıştırma|Latihan|練習|Практика|Prova
mix|混合|Mix|混合|혼합|Mixte|Mix|Mixto|Misto|Hỗn hợp|Karışık|Campur|混合|Смесь|Misto
plain|同站|Match|通常|일반|Direct|Direkt|Directo|Direto|Trùng hình|Eşleştir|Cocok|同站|По знаку|Uguale
plus|顺延|Forward|次へ|다음|Suivant|Weiter|Avanza|Avanço|Tiến|İleri|Maju|順延|Вперёд|Avanti
minus|回退|Back|前へ|이전|Retour|Zurück|Atrás|Volta|Lùi|Geri|Mundur|回退|Назад|Indietro
flip|改址|Reroute|転送|주소 변경|Déviation|Umleitung|Desvío|Desvio|Đổi trạm|Yön değişimi|Alih rute|改址|Переадресация|Deviazione
flipTip|⇢ 件按原站送，进金区改为 +1 站|⇢ Use the label. In gold, go +1 station.|⇢ は表示の駅へ。金色に入ると +1 駅|⇢ 표시된 역으로, 금색 구간에서는 +1 역|⇢ Suivez l’étiquette. En zone dorée, +1 station.|⇢ Etikett beachten. In Gold eine Station weiter.|⇢ Sigue la etiqueta. En zona dorada, +1 estación.|⇢ Siga a etiqueta. Na área dourada, +1 estação.|⇢ Theo nhãn. Vào vùng vàng đi thêm 1 trạm.|⇢ Etikete göre gönder. Altın bölgede +1 durak.|⇢ Ikuti label. Di zona emas, maju 1 pos.|⇢ 件按原站送，進金區改為 +1 站|⇢ По метке. В золотой зоне на станцию дальше.|⇢ Segui l’etichetta. In zona oro, +1 stazione.
relay|中转|Relay|中継|경유|Relais|Umstieg|Escala|Escala|Chuyển tiếp|Aktarma|Transit|中轉|Пересылка|Transito
fast|闪送|Express|速達|특급|Express|Eilpost|Exprés|Expresso|Hỏa tốc|Ekspres|Kilat|閃送|Экспресс|Rapido
plainTip|看箱上图案，点同图分拣口|Tap the bin with the same symbol.|同じマークの箱をタップ|같은 그림의 분류함을 누르세요|Touchez le bac du même symbole.|Tippe auf das gleiche Symbol.|Toca el mismo símbolo.|Toque no símbolo igual.|Chạm trạm có cùng biểu tượng.|Aynı simgeli durağa dokun.|Ketuk pos dengan simbol yang sama.|看箱上圖案，點同圖分揀口|Нажми на такой же знак.|Tocca la stazione con lo stesso simbolo.
plusTip|+1 往后一站 · 3 转 1|+1 Next station. 3 wraps to 1.|+1 次の駅へ。3 の次は 1|+1 다음 역으로. 3 다음은 1|+1 Station suivante. Après 3, retour à 1.|+1 Nächste Station. Nach 3 kommt 1.|+1 Estación siguiente. Del 3 al 1.|+1 Próxima estação. Do 3 para o 1.|+1 Sang trạm sau · 3 → 1|+1 Sonraki durak · 3 → 1|+1 Pos berikut · 3 → 1|+1 往後一站 · 3 轉 1|+1 На станцию вперёд · 3 → 1|+1 Stazione dopo · 3 → 1
minusTip|−1 往前一站 · 1 转 3|−1 Previous station. 1 wraps to 3.|−1 前の駅へ。1 の前は 3|−1 이전 역으로. 1 이전은 3|−1 Station précédente. Avant 1, c’est 3.|−1 Vorige Station. Vor 1 kommt 3.|−1 Estación anterior. Del 1 al 3.|−1 Estação anterior. Do 1 para o 3.|−1 Về trạm trước · 1 → 3|−1 Önceki durak · 1 → 3|−1 Pos sebelumnya · 1 → 3|−1 往前一站 · 1 轉 3|−1 На станцию назад · 1 → 3|−1 Stazione prima · 1 → 3
fastTip|ϟ 同站 · 闪电亮时底分 22|ϟ Match the label. 22 base while lit.|ϟ 同じ駅。点灯中は基本 22 点|ϟ 같은 역. 불이 켜지면 기본 22점|ϟ Même symbole. 22 pts de base si allumé.|ϟ Gleiches Ziel. Leuchtet der Blitz, gibt es 22 Punkte.|ϟ Mismo destino. Si brilla, base de 22.|ϟ Mesmo destino. Se aceso, base de 22.|ϟ Theo nhãn · 22 điểm cơ bản khi sáng|ϟ Aynı durak · Işık yanarken 22 temel puan|ϟ Sesuai label · 22 poin dasar saat menyala|ϟ 同站 · 閃電亮時底分 22|ϟ По метке · 22 очка до множителя, пока горит|ϟ Come sull’etichetta · 22 punti base se acceso
relayTip|① +1 先投原站盖章，再顺延一站|① +1 Stamp at the label, then send to the next station.|① +1 表示の駅で押印してから次の駅へ|① +1 표시된 역에서 도장을 찍고 다음 역으로|① +1 Tamponnez au bac indiqué, puis livrez au suivant.|① +1 Am Ziel stempeln, dann eine Station weiter.|① +1 Sella en su estación y entrega en la siguiente.|① +1 Carimbe na estação indicada e envie à próxima.|① +1 Đóng dấu tại trạm trên nhãn, rồi chuyển sang trạm kế.|① +1 Önce etiketteki durakta damgala, sonra bir ileri gönder.|① +1 Cap di pos yang tertera, lalu kirim ke pos berikutnya.|① +1 先投原站蓋章，再順延一站|① +1 Поставь штамп по метке и отправь на следующую станцию.|① +1 Timbra alla stazione indicata, poi invia alla successiva.
practiceTip|每次练 6 件，不限时。错件留在带上，点亮正确站。|Train on 6 parcels at your pace. A mistake highlights the right bin. Try again.|時間無制限で6個。間違えたら光る駅に再挑戦。|시간 제한 없이 6개 연습. 틀리면 빛나는 역으로 다시 보내세요.|6 colis sans chrono. En cas d’erreur, réessayez dans le bac indiqué.|6 Pakete ohne Zeitdruck. Bei Fehlern leuchtet das richtige Ziel auf.|6 paquetes sin reloj. Si fallas, prueba de nuevo en la estación iluminada.|6 pacotes sem tempo limite. Se errar, tente de novo no destino iluminado.|Tập 6 kiện không giới hạn giờ. Giao sai thì kiện ở lại, trạm đúng sẽ sáng.|Süre sınırı olmadan 6 paketle çalış. Hatalı paket bantta kalır, doğru durak yanar.|Latih 6 paket tanpa batas waktu. Jika salah, paket tetap di ban dan pos yang benar menyala.|每次練 6 件，不限時。錯件留在帶上，點亮正確站。|Тренировка без таймера на 6 посылок. При ошибке посылка остаётся, а нужная станция подсвечивается.|Allenati su 6 pacchi senza limiti di tempo. Se sbagli, il pacco resta e la stazione giusta si illumina.
chainHelp|每批三件，按票面顺序送到最终站得连投奖。先点包裹选件，盖章不占顺序。方向键换件，B 入账。倒计时为最后一件的出带时间。|Finish each trio in ticket order for a bonus. Select by tap or arrow keys. Stamps do not count toward the order. B banks. The timer tracks the end of the batch.|3個を伝票順に届けてボーナス。タップか矢印キーで選択。押印は順番に含みません。Bで確保。時計はバッチ終了まで。|세 개를 표 순서대로 배송하면 보너스. 탭 또는 방향키로 선택. 도장은 순서와 무관해요. B로 적립. 시간은 묶음 종료까지예요.|Livrez les trios dans l’ordre du ticket pour un bonus. Touchez ou utilisez les flèches pour choisir. Les tampons ne comptent pas. B pour encaisser. Le chrono indique la fin du lot.|Liefere je drei Pakete in der Reihenfolge des Tickets. Auswahl per Tipp oder Pfeiltaste. Stempel zählen dabei nicht. B zum Sichern. Die Uhr zeigt die Zeit bis zum Ende der Gruppe.|Completa cada trío en el orden indicado para ganar un bono. Elige con un toque o las flechas. Sellar no cuenta. B para cobrar. El reloj indica el final del lote.|Entregue cada trio na ordem do bilhete para ganhar bônus. Toque ou use as setas para selecionar. Carimbos não contam. B para cobrar. O relógio indica o fim do lote.|Giao đủ 3 kiện theo thứ tự trạm đích trên phiếu để nhận thưởng. Chọn kiện bằng cách chạm hoặc dùng phím mũi tên. Đóng dấu không tính vào thứ tự. B để thu điểm. Đồng hồ đếm đến khi kiện cuối trôi khỏi băng chuyền.|Her 3 paketi fişteki son durak sırasıyla teslim et, bonus kazan. Dokunarak veya ok tuşlarıyla seç. Damga sıralamaya girmez. B ile puanı al. Sayaç son paketin banttan çıkışını gösterir.|Kirim 3 paket ke pos akhir sesuai urutan tiket untuk mendapat bonus. Pilih dengan mengetuk atau tombol panah. Pemberian cap tidak dihitung dalam urutan. Tekan B untuk mengambil bonus. Waktu menunjukkan kapan paket terakhir keluar.|每批三件，按票面順序送到最終站得連投獎。先點包裹選件，蓋章不佔順序。方向鍵換件，B 入賬。倒計時為最後一件的出帶時間。|Отправляй тройки на конечные станции по порядку в билете. Выбирай посылки касанием или стрелками. Штамп не влияет на порядок. B — забрать бонус. Таймер показывает время до ухода последней посылки.|Per il bonus consegna i 3 pacchi alle stazioni finali nell’ordine del biglietto. Seleziona con il tocco o le frecce. I timbri non contano per l’ordine. Premi B per incassare. Il timer indica quando uscirà l’ultimo pacco.
cashHelp|连投奖金逐批加 30、60、90… 可随时入账并重新累积。乱序或失误清空未入账奖金，末批送完自动入账。|Each perfect trio adds 30, then 60, then 90… Bank to secure it and restart at 30. A broken order or mistake loses the pot. The last batch banks automatically.|連続で30、60、90…と加算。確保すると30から再開。順番違いかミスで未確保分を失います。最終便後に自動確保。|연속 성공 시 30, 60, 90… 추가. 적립하면 다시 30부터. 순서가 깨지거나 실수하면 미적립 점수를 잃어요. 마지막에 자동 적립.|Chaque trio réussi ajoute 30, puis 60, puis 90… Encaissez pour sécuriser et repartir à 30. Une erreur ou un désordre perd la cagnotte. Encaissement automatique à la fin.|Jede richtige Folge bringt 30, dann 60, dann 90… Sichern setzt auf 30 zurück. Fehler oder falsche Reihenfolge kosten den offenen Bonus. Am Ende wird automatisch gesichert.|Cada trío en orden suma 30, luego 60, 90… Cobra y vuelve a empezar en 30. Un fallo o desorden pierde el bote. Cobro automático al final.|Cada trio em ordem soma 30, depois 60, 90… Receba e recomece em 30. Um erro ou troca de ordem perde o bônus pendente. No fim, o resgate é automático.|Mỗi bộ ba đúng thứ tự cộng thêm 30, 60, 90… Thu điểm bất cứ lúc nào để giữ thưởng và tính lại từ 30. Giao sai, lỡ kiện hoặc sai thứ tự sẽ mất thưởng chưa thu. Cuối đợt cuối, điểm thưởng tự động được cộng.|Sırayla tamamlanan her üçlü 30, 60, 90… puan ekler. Puanları istediğin an alıp 30’dan başla. Sıra bozulursa veya hata yaparsan alınmayan bonus silinir. Son grupta otomatik alınır.|Setiap kelompok yang tepat menambah 30, 60, 90… poin. Ambil bonus kapan saja untuk menyimpannya dan mulai lagi dari 30. Salah kirim, paket lolos, atau urutan keliru menghapus bonus yang belum diambil. Bonus diambil otomatis pada akhir kelompok terakhir.|連投獎金逐批加 30、60、90… 可隨時入賬並重新累積。亂序或失誤清空未入賬獎金，末批送完自動入賬。|За каждую верную тройку к бонусу прибавляется 30, 60, 90… очков. Забери бонус в любой момент, чтобы начать снова с 30. Ошибка или нарушение порядка сжигает незабранный бонус. После последней партии он начисляется автоматически.|Ogni terna in ordine aggiunge 30, 60, 90… punti. Incassa quando vuoi per ripartire da 30. Un errore o una consegna fuori ordine annulla il bonus non incassato. L’incasso è automatico dopo l’ultimo lotto.
order|依次送达|Deliver in order|順番に配達|순서대로|Dans l’ordre|Reihenfolge|En orden|Em ordem|Thứ tự|Sıra|Urutan|依次送達|Порядок|Ordine
cash|入账|Bank|確保|적립|Encaisser|Sichern|Cobrar|Receber|Thu điểm|Puanı al|Ambil|入賬|Забрать|Incassa
break|断链|Chain lost|連鎖切れ|연결 끊김|Série brisée|Kette weg|Sin cadena|Sem série|Đứt chuỗi|Seri bitti|Kombo putus|斷鏈|Обрыв|Serie persa
chain|连投|Chain|連鎖|연결|Chaîne|Kette|Cadena|Série|Chuỗi|Seri|Rangkaian|連投|Цепочка|Serie
allChain|每批连投|Chain every trio|全便連鎖|모두 연결|Tous les trios|Alle Ketten|Todos en orden|Trios em ordem|Đúng thứ tự mọi đợt|Her grubu sırayla bitir|Semua kelompok berurutan|每批連投|Все партии по порядку|Tutti i lotti in ordine
stamp|已盖章，再投下一站|Stamped! Now one station ahead.|押印済み。次の駅へ|도장 완료. 다음 역으로|Tamponné ! Au bac suivant.|Gestempelt! Eine Station weiter.|¡Sellado! A la siguiente.|Carimbado! Vá à próxima.|Đã đóng dấu! Chuyển đến trạm kế.|Damgalandı! Bir sonraki durağa.|Sudah dicap! Kirim ke pos berikutnya.|已蓋章，再投下一站|Штамп есть! Теперь на станцию вперёд.|Timbro fatto! Ora alla stazione successiva.
late|金区投递|Gold zone|金エリア|금색 구간|Zone dorée|Goldzone|Zona dorada|Zona dourada|Vùng vàng|Altın bölge|Zona emas|金區投遞|Зона золота|Zona d’oro
express|闪送加分|Lit express|速達成功|특급 성공|Express réussi|Eilbonus|Exprés a tiempo|Bônus expresso|Hỏa tốc|Ekspres|Bonus kilat|閃送加分|Экспресс|Bonus lampo
banked|累计入账|Bonuses banked|確保した点|누적 적립|Bonus encaissés|Gesichert|Bonos cobrados|Bônus recebidos|Đã thu|Alınan|Diambil|累計入賬|Получено|Incasso
quota|送达目标|Delivery goal|配達目標|배송 목표|Objectif|Lieferziel|Objetivo|Meta|Mục tiêu|Hedef|Target|送達目標|Цель|Obiettivo
wave|批次|Batch|便|묶음|Lot|Gruppe|Lote|Lote|Đợt|Grup|Grup|批次|Партия|Lotto
rank|职级|Rank|職位|직급|Rang|Rang|Rango|Nível|Chức vụ|Unvan|Pangkat|職級|Звание|Grado
rank0|实习生|Trainee|見習い|수습|Stagiaire|Lehrling|Aprendiz|Aprendiz|Học việc|Stajyer|Magang|實習生|Стажёр|Tirocinante
rank1|分拣员|Sorter|仕分け係|분류원|Agent|Sortierer|Clasificador|Triador|Nhân viên phân loại|Ayırma görevlisi|Penyortir|分揀員|Сортировщик|Smistatore
rank2|调度员|Dispatcher|配車係|배차원|Régulateur|Disponent|Coordinador|Coordenador|Điều phối viên|Sevkiyatçı|Pengatur kiriman|排程員|Диспетчер|Addetto alle spedizioni
rank3|领班|Supervisor|班長|반장|Chef d’équipe|Teamleitung|Supervisor|Supervisor|Trưởng ca|Vardiya şefi|Kepala sif|領班|Старший смены|Capoturno
rank4|站长|Station chief|駅長|역장|Chef de gare|Stationsleitung|Jefe de estación|Chefe da estação|Trưởng trạm|İstasyon şefi|Kepala pos|站長|Начальник станции|Capostazione
rank5|金牌局长|Postmaster|郵便局長|우체국장|Directeur|Postleitung|Director postal|Chefe dos correios|Cục trưởng vàng|Altın müdür|Direktur emas|金牌局長|Золотой директор|Direttore d’oro
up|晋升|Promoted|昇進|승급|Promotion|Befördert|Ascenso|Promoção|Tăng cấp|Terfi etti|Dipromosikan|晉升|Повышен|Promosso
retryErrors|重练错件|Retry errors|誤配を練習|오답 연습|Revoir les erreurs|Fehler üben|Repasar fallos|Rever erros|Tập lại kiện sai|Hataları çalış|Ulangi yang salah|重練錯件|Разобрать ошибки|Ripeti gli errori
review|错件复盘|Review|振り返り|복습|Bilan|Rückblick|Repaso|Revisão|Kiện sai|Hatalar|Kesalahan|錯件覆盤|Ошибки|Errori
next|下一班|Next shift|次の勤務|다음 근무|Suite|Weiter|Siguiente|Próximo|Ca tiếp theo|Sonraki vardiya|Sif berikutnya|下一班|Следующая смена|Turno seguente
clear|全班达标|Goal met|目標達成|목표 달성|Objectif atteint|Ziel erreicht|Meta lograda|Meta atingida|Đã đạt mục tiêu|Hedef tuttu|Target tercapai|全班達標|Цель достигнута|Obiettivo raggiunto
short|未达目标|Goal missed|目標未達|목표 미달|Objectif manqué|Ziel verfehlt|Falta para la meta|Meta não atingida|Chưa đạt mục tiêu|Hedefe ulaşılamadı|Target belum tercapai|未達目標|Цель не достигнута|Obiettivo mancato
trained|练习完成|Practice complete|練習終了|연습 완료|Exercice terminé|Übung beendet|Práctica terminada|Treino concluído|Đã tập xong|Pratik bitti|Latihan selesai|練習完成|Тренировка завершена|Allenamento finito
memory|本页暂存|Session only|一時保存|임시 저장|Session seule|Nur temporär|Solo esta sesión|Só nesta sessão|Lưu tạm|Geçici kayıt|Sesi ini saja|本頁暫存|Только в этой вкладке|Solo per ora
waiting|下一件|Next parcel|次の小包|다음 택배|Colis suivant|Nächstes Paket|Siguiente|Próximo|Kiện tiếp theo|Sonraki paket|Paket berikut|下一件|Следующая посылка|Prossimo pacco
beltTip|点箱再点站，或直接拖入 · 金区底分 15|Tap a parcel then a bin, or drag. Gold pays 15.|選んでタップかドラッグ。金色で15点|선택 후 탭 또는 드래그. 금색 15점|Touchez puis déposez ou glissez. Or = 15.|Tippen oder ziehen. Gold zählt 15.|Toca o arrastra. Zona dorada = 15.|Toque ou arraste. Ouro vale 15.|Chọn gói rồi chọn trạm, hoặc kéo thả. Vùng vàng được 15 điểm.|Paketi ve durağı seç ya da sürükle. Altın bölge 15 puan.|Pilih paket lalu pos, atau seret. Zona emas bernilai 15.|點箱再點站，或直接拖入 · 金區底分 15|Выбери посылку и станцию или перетащи. Золотая зона — 15 очков.|Tocca pacco e stazione o trascina. Zona oro 15 punti.
routeTip|按票选件投递，连投后可入账|Follow the ticket. Bank after a trio.|伝票順に配達。3個で確保可能|표 순서대로 배송 후 적립|Suivez le ticket, puis encaissez.|In Ticketfolge liefern, dann sichern.|Sigue el billete y cobra tras el trío.|Siga o bilhete e cobre após o trio.|Giao theo phiếu rồi thu thưởng từng bộ ba.|Fiş sırasıyla teslim et, üçlüden sonra bonusu al.|Ikuti urutan tiket dan ambil bonus tiap tiga paket.|按票選件投遞，連投後可入賬|Следуй билету и забирай бонус за тройку.|Segui il biglietto e incassa dopo la terna.
level0|青禾首发|First run|初便|첫 배송|Premier départ|Erste Tour|Primera ruta|Primeira rota|Chuyến đầu Trạm Lá|Yaprak çıkışı|Awal di Daun|青禾首發|Старт у Листа|Partenza da Foglia
level1|顺延一站|One stop on|次の駅|다음 역|Escale suivante|Eine Station weiter|Una parada más|Próxima parada|Tiến một trạm|Bir durak ileri|Maju satu pos|順延一站|На станцию вперёд|Una stazione avanti
level2|逆行闪送|Reverse express|逆回り速達|역방향 특급|Express inversé|Rückwärts-Express|Exprés inverso|Expresso inverso|Hỏa tốc ngược|Ters ekspres|Kilat mundur|逆行閃送|Обратный экспресс|Espresso inverso
level3|双程邮戳|Two stops|二段中継|두 번의 경유|Deux étapes|Zwei Etappen|Dos paradas|Duas paradas|Hai trạm một dấu|Çift duraklı damga|Cap dua pos|雙程郵戳|Двойной штамп|Timbro su due tappe
level4|晴空转运|Sky transfer|空の中継|하늘 환승|Relais aérien|Luftpost|Transbordo|Ponte aérea|Trung chuyển Trạm Mây|Bulut aktarması|Transit Awan|晴空轉運|Пересадка у Облака|Scalo a Nuvola
level5|日落末班|Sunset run|夕暮れ最終便|노을 막차|Au couchant|Letzte Tour|Al ocaso|Ao poente|Chuyến cuối Hoàng hôn|Gün batımı son seferi|Sif terakhir Senja|日落末班|Последняя смена на Закате|Ultimo turno a Tramonto
lost|漏件|Missed|通過|놓침|Manqué|Verpasst|Perdido|Perdido|Lỡ kiện|Kaçan paket|Terlewat|漏件|Пропуск|Pacco perso
hazard|越线扣一次机会|Crossing the line costs one chance|通過でチャンス −1|통과하면 기회 −1|Hors tapis : −1 chance|Vorbei kostet eine Chance|Al salir pierdes un intento|Ao sair, perde uma chance|Kiện qua vạch mất 1 lượt|Çizgiyi geçen paket bir hak götürür|Paket lewat garis mengurangi 1 nyawa|越線扣一次機會|За пропуск теряешь один шанс|Oltre la linea perdi una vita
again|重新开始|Restart|やり直す|다시 시작|Recommencer|Neustart|Reiniciar|Reiniciar|Chơi lại|Baştan|Ulang|重新開始|Заново|Riavvia
wrongBin|错投|Wrong bin|誤配|오배송|Erreur|Falsch|Error|Erro|Nhầm trạm|Yanlış durak|Salah pos|錯投|Ошибки|Errori
expected|应投|Send to|正解|정답|Destination|Ziel|Destino|Destino|Trạm đúng|Doğru durak|Pos tujuan|應投|Нужная станция|Stazione corretta
goals|晋升目标|Career goals|昇進目標|승급 목표|Objectifs|Ziele|Ascensos|Promoções|Mục tiêu nghề nghiệp|Kariyer hedefleri|Tujuan karier|晉升目標|Цели карьеры|Obiettivi di carriera
chainTip|按票面顺序送达，连投三件得奖金|Finish all three in ticket order for a bonus.|伝票の順に3個届けるとボーナス|표 순서대로 세 개를 보내면 보너스|Livrez le trio dans l’ordre pour un bonus.|Bonus für drei in Ticketreihenfolge.|Entrega el trío en orden para ganar un bono.|Entregue o trio em ordem para ganhar bônus.|Giao đủ 3 món theo thứ tự trên phiếu để nhận thưởng.|Fişteki sırayla 3 teslimat yap ve bonus kazan.|Kirim ketiganya sesuai urutan tiket untuk bonus.|按票面順序送達，連投三件得獎金|Доставь все три по порядку и получи бонус.|Consegna tutti e tre nell’ordine indicato per il bonus.
`.trim().split(/\r?\n/);
  for (const row of rows) {
    const [key,...values] = row.split('|');
    Object.values(messages).forEach((dict,index) => dict[key] = values[index]);
  }
  for (const value of Object.values(messages)) {
    value.title = value.name + ' · Boopland';
    for (let i=0;i<3;i++) value['bin'+i] = value.keyLabel.replace('{name}',value['station'+i]).replace('{key}',i+1);
  }
  window.BooplandI18n?.register('parcelSorter', messages);
})();
