'use strict';
(()=>{
  const locales=['zh-CN','en','ja','ko','fr','de','es','pt-BR', "vi", "tr", "id", "zh-TW", "ru", "it"];
  const dict={};
  function add(lang,ui,orders,colors,motifs,tips){
    const d=dict[lang]={};
    function split(keys,values){
      const words=values.split('|');
      if(keys.length!==words.length)throw Error(lang+' '+keys[0]);
      keys.forEach((k,i)=>d[k]=words[i]);
    }
    split('title shelf help close orders free height trace fine undo redo reset glaze fire shape back next again save saved empty firing retry match pen turn draw thin thick full lost edit all'.split(' '),ui);
    [orders,colors,motifs,tips].forEach((v,i)=>split(Array.from({length:[24,7,7,4][i]},(_,j)=>['o','c','m','tip'][i]+j),v));
  }
  add(locales[0],
    '指尖陶坊|作品架|玩法|关闭|器型委托|自由创作|高度|沿虚线拖动一侧，捏出器型|精修|撤销|重做|重置|上釉|入窑|拉坯|返回|下一件|再做一件|收藏|已收藏|烧成后点爱心，把作品放上架。|窑火正旺…|再修一下|相似度|手绘|左右转动 · 上下移动纹样|在陶面画线 · 拖动陶轮转向|细笔|粗笔|架子满了，先取消一件收藏|无法保存到本机|仿制|全部委托完成',
    '晨光碗|清茶杯|圆月罐|浅荷盘|梨形瓶|束腰杯|玉露瓶|铃兰盏|石榴罐|南瓜钵|竹节觚|水滴壶|直肩瓶|高足碗|梅瓶|卷云尊|玉壶春|喇叭觚|飞碟壶|沙漏瓶|双环罐|小葫芦|叠玉瓶|如意尊',
    '青瓷|象牙|夜蓝|桃霞|蜜金|苔绿|藤紫','素面|春樱|青海波|远山|游鱼|藤叶|弦月',
    '在泥坯一侧沿虚线描画，另一侧会同步成形。用精修收细瓶颈。|器型达到 75%、88%、96% 各得一星。上釉不影响相似度，随时可以回来修坯。|选釉色与纹样，在陶面上下拖动调整位置。手绘时拖动下方陶轮换一面。|烧成后点爱心收藏。点顶部器型可换委托或自由创作，切换会保留各自的草稿。');
  add(locales[1],
    'Clay Studio|Shelf|How to play|Close|Orders|Free play|Height|Trace one side of the dotted outline|Fine tool|Undo|Redo|Reset|Glaze|Fire|Shape|Back|Next|New piece|Keep|Kept|Tap the heart after firing to keep a piece here.|In the kiln…|Refine|Match|Paint|Swipe to spin · Drag up or down to shift the pattern|Draw on the pot · Drag the wheel to turn|Fine|Bold|Shelf full. Unheart a piece first.|Couldn’t save on this device|Remake|All orders complete',
    'Dawn bowl|Tea cup|Moon jar|Lotus dish|Pear vase|Waisted cup|Dew flask|Lily cup|Ruby jar|Pumpkin bowl|Bamboo goblet|Drop jug|Tall bottle|Stem bowl|Plum vase|Cloud urn|Jade flask|Trumpet vase|Saucer pot|Hourglass|Twin rings|Gourd|Jade tower|Wish urn',
    'Celadon|Ivory|Midnight|Peach|Honey|Moss|Wisteria','Plain|Blossom|Waves|Peaks|Fish|Vine|Moon',
    'Trace one dotted edge. Both sides change together. Use the fine tool on narrow necks.|Earn stars at 75%, 88% and 96%. Only the shape counts. You can still adjust it after glazing.|Pick a glaze and a pattern. Drag the pattern up or down. When painting, drag the wheel below to turn.|Tap the heart after firing to keep a piece. Tap the pot name to switch orders or play freely. Each keeps its own draft.');
  add(locales[2],
    '指先の陶房|作品棚|遊び方|閉じる|注文帳|自由制作|高さ|片側の点線をなぞって形を作ろう|微調整|元に戻す|やり直す|リセット|釉掛け|焼く|成形|戻る|次へ|もう一つ|飾る|展示中|焼き上がったらハートを押して棚に飾ろう。|焼成中…|形を直す|一致度|手描き|左右で回転・上下で模様を移動|器に描く・ろくろを動かして回転|細筆|太筆|棚がいっぱいです。ハートを一つ外してください。|端末に保存できません|複製|全注文達成',
    '朝焼け椀|湯のみ|月の壺|蓮の皿|洋梨の花瓶|くびれ杯|露の瓶|すずらん杯|ざくろ壺|かぼちゃ鉢|竹の杯|しずく壺|肩張り瓶|高台椀|梅瓶|雲の壺|玉壺春瓶|ラッパ花瓶|円盤壺|砂時計瓶|二重の壺|ひょうたん|玉の塔|如意壺',
    '青磁|象牙|藍|桃|蜂蜜|苔|藤','無地|桜|青海波|山|魚|つる草|三日月',
    '片側の点線をなぞると左右が同時に変わります。細い首には微調整を。|一致度75%、88%、96%で星を獲得。形だけが評価され、釉掛け後も修正できます。|釉薬と模様を選び、上下に動かして配置。手描き中は下のろくろを動かして回転します。|焼成後にハートを押すと棚に飾れます。器の名前から注文と自由制作を切り替えます。作業は個別に保存されます。');
  add(locales[3],
    '손끝 도예실|작품장|놀이 방법|닫기|주문서|자유 제작|높이|한쪽 점선을 따라 모양을 빚어요|세밀하게|실행 취소|다시 실행|초기화|유약|굽기|빚기|뒤로|다음|새 작품|소장|소장 중|다 구운 뒤 하트를 눌러 작품을 보관하세요.|굽는 중…|다듬기|일치도|그리기|좌우로 돌리고 위아래로 무늬를 옮겨요|그릇에 그림을 그리고 물레를 밀어 돌려요|가는 붓|굵은 붓|작품장이 가득 찼어요. 하트를 하나 해제하세요.|기기에 저장할 수 없어요|복제|모든 주문 완성',
    '아침 사발|찻잔|달항아리|연꽃 접시|배 모양 병|허리 잔|이슬 병|은방울꽃 잔|석류 항아리|호박 대접|대나무 잔|물방울 단지|각진 병|굽다리 그릇|매병|구름 항아리|옥호춘병|나팔 병|원반 단지|모래시계 병|쌍고리 항아리|호리병|옥탑 병|여의 항아리',
    '청자|상아|남색|복숭아|꿀빛|이끼|등나무','민무늬|벚꽃|물결|산|물고기|덩굴|초승달',
    '한쪽 점선을 따라 그리면 양쪽이 함께 변해요. 좁은 목은 세밀하게 다듬으세요.|일치도 75%, 88%, 96%마다 별을 받아요. 모양만 평가하며 유약을 바른 뒤에도 고칠 수 있어요.|유약과 무늬를 골라 위아래로 위치를 바꿔요. 그림을 그릴 땐 아래 물레를 밀어 돌려요.|구운 뒤 하트를 눌러 소장하세요. 위의 이름을 누르면 주문이나 자유 제작을 고를 수 있어요. 작업은 따로 저장돼요.');
  add(locales[4],
    'Atelier de poterie|Étagère|Règles|Fermer|Commandes|Création libre|Hauteur|Suis les pointillés sur un côté|Outil fin|Annuler|Rétablir|Repartir|Émailler|Cuire|Façonner|Retour|Suite|Nouvelle pièce|Garder|En rayon|Après cuisson, touche le cœur pour exposer ta pièce.|En cuisson…|Retoucher|Fidélité|Peindre|Glisse de côté pour tourner, de haut en bas pour le motif|Dessine sur le pot et fais tourner le tour|Fin|Épais|Étagère pleine. Retire un cœur.|Sauvegarde impossible|Refaire|Commandes terminées',
    'Bol de l’aube|Tasse à thé|Pot lunaire|Plat lotus|Vase poire|Gobelet cintré|Flacon de rosée|Coupe muguet|Pot rubis|Bol courge|Calice bambou|Cruche goutte|Bouteille haute|Bol sur pied|Vase prune|Urne nuage|Flacon de jade|Vase trompette|Pot soucoupe|Sablier|Deux anneaux|Calebasse|Tour de jade|Urne à vœux',
    'Céladon|Ivoire|Bleu nuit|Pêche|Miel|Mousse|Glycine','Uni|Fleurs|Vagues|Cimes|Poisson|Liane|Lune',
    'Suis les pointillés d’un côté. Les deux côtés changent ensemble. Utilise l’outil fin pour les cols étroits.|Gagne une étoile à 75 %, 88 % et 96 %. Seule la forme compte. Tu peux la retoucher après l’émaillage.|Choisis un émail et un motif. Déplace le motif de haut en bas. Pour peindre l’autre face, fais pivoter le tour sous le pot.|Après cuisson, touche le cœur pour garder ta pièce. Touche son nom pour changer de commande ou créer librement. Chaque ébauche est conservée.');
  add(locales[5],
    'Töpferstube|Regal|Spielhilfe|Schließen|Aufträge|Freies Töpfern|Höhe|Fahre auf einer Seite die Punktlinie nach|Fein|Zurücknehmen|Wiederholen|Neu formen|Glasur|Brennen|Formen|Zurück|Weiter|Neues Stück|Behalten|Im Regal|Tippe nach dem Brand aufs Herz, um dein Werk auszustellen.|Im Ofen…|Nachformen|Ähnlichkeit|Malen|Seitlich drehen · Muster nach oben oder unten ziehen|Auf dem Ton malen · Zum Drehen die Scheibe ziehen|Dünn|Dick|Regal voll. Entferne zuerst ein Herz.|Speichern nicht möglich|Nachbilden|Alle Aufträge geschafft',
    'Morgenschale|Teebecher|Mondkrug|Lotusteller|Birnenvase|Taillenbecher|Tauflasche|Lilienkelch|Rubintopf|Kürbisschale|Bambuskelch|Tropfenkrug|Hohe Flasche|Fußschale|Pflaumenvase|Wolkenurne|Jadeflasche|Trichtervase|Linsentopf|Sanduhr|Doppelring|Kürbisflasche|Jadeturm|Wunschurne',
    'Seladon|Elfenbein|Nachtblau|Pfirsich|Honig|Moos|Flieder','Uni|Blüten|Wellen|Berge|Fisch|Ranke|Mond',
    'Fahre eine gepunktete Seite nach. Beide Seiten ändern sich zugleich. Nutze das feine Werkzeug für schmale Hälse.|Bei 75 %, 88 % und 96 % bekommst du je einen Stern. Nur die Form zählt. Du kannst sie auch nach dem Glasieren ändern.|Wähle Glasur und Muster. Verschiebe das Muster nach oben oder unten. Beim Malen kannst du unten die Scheibe drehen.|Tippe nach dem Brand aufs Herz. Über den Namen kannst du frei töpfern oder den Auftrag wechseln. Jeder Entwurf wird separat gespeichert.');
  add(locales[6],
    'Taller de barro|Estante|Cómo jugar|Cerrar|Encargos|Estilo libre|Altura|Sigue la línea de puntos de un lado|Ajuste fino|Deshacer|Rehacer|Reiniciar|Esmaltar|Cocer|Moldear|Volver|Siguiente|Otra pieza|Guardar|En estante|Tras la cocción, toca el corazón para guardar la pieza.|En el horno…|Retocar|Parecido|Pintar|Desliza de lado para girar y en vertical para mover el motivo|Dibuja en la pieza y arrastra el torno para girar|Fino|Grueso|Estante lleno. Quita un corazón.|No se pudo guardar|Recrear|Encargos completos',
    'Cuenco alba|Taza de té|Tarro lunar|Plato de loto|Jarrón pera|Copa curva|Frasco de rocío|Copa lirio|Tarro rubí|Bol calabaza|Cáliz bambú|Jarra gota|Botella alta|Copa con pie|Jarrón ciruela|Urna nube|Frasco de jade|Jarrón trompeta|Olla disco|Reloj de arena|Doble aro|Calabaza|Torre de jade|Urna de deseos',
    'Celadón|Marfil|Azul noche|Melocotón|Miel|Musgo|Lila','Liso|Flores|Olas|Montañas|Pez|Enredadera|Luna',
    'Sigue la línea de puntos de un lado. Ambas mitades cambian a la vez. Usa el ajuste fino para los cuellos estrechos.|Consigue estrellas al 75 %, 88 % y 96 %. Solo cuenta la forma. Puedes retocarla tras esmaltar.|Elige esmalte y motivo. Arrastra el motivo hacia arriba o abajo. Al pintar, mueve el torno para girar la pieza.|Toca el corazón tras la cocción para guardar tu obra. Toca el nombre para cambiar de encargo o crear libremente. Se conserva cada boceto.');
  add(locales[7],
    'Ateliê de barro|Estante|Como jogar|Fechar|Encomendas|Modo livre|Altura|Siga a linha pontilhada de um lado|Ajuste fino|Desfazer|Refazer|Reiniciar|Esmaltar|Queimar|Modelar|Voltar|Próxima|Nova peça|Guardar|Na estante|Após a queima, toque no coração para guardar sua peça.|No forno…|Retocar|Semelhança|Pintar|Deslize de lado para girar e na vertical para mover a estampa|Desenhe na peça e arraste o torno para girar|Fino|Grosso|Estante cheia. Remova um coração.|Não foi possível salvar|Recriar|Encomendas concluídas',
    'Tigela da aurora|Xícara de chá|Pote lunar|Prato de lótus|Vaso pera|Taça curva|Frasco de orvalho|Taça lírio|Pote rubi|Tigela abóbora|Cálice bambu|Jarra gota|Garrafa alta|Taça com pé|Vaso ameixa|Urna nuvem|Frasco de jade|Vaso trombeta|Pote disco|Ampulheta|Anel duplo|Cabaça|Torre de jade|Urna dos desejos',
    'Celadon|Marfim|Azul-noite|Pêssego|Mel|Musgo|Lilás','Liso|Flores|Ondas|Montanhas|Peixe|Ramo|Lua',
    'Siga a linha pontilhada de um lado. Os dois lados mudam juntos. Use o ajuste fino nos gargalos estreitos.|Ganhe estrelas com 75%, 88% e 96%. Só a forma conta. Dá para retocar mesmo depois de esmaltar.|Escolha o esmalte e a estampa. Arraste a estampa para cima ou para baixo. Ao pintar, arraste o torno para girar.|Após a queima, toque no coração para guardar a peça. Toque no nome para mudar de encomenda ou criar livremente. Cada rascunho é salvo separadamente.');
  add("vi", "Xưởng gốm|Kệ gốm|Cách chơi|Đóng|Đơn đặt|Tự do|Chiều cao|Vuốt dọc nét đứt một bên để nặn dáng|Chỉnh tinh|Hoàn tác|Làm lại|Đặt lại|Tráng men|Nung|Tạo dáng|Quay lại|Mẫu sau|Làm món mới|Lưu|Đã lưu|Sau khi nung, chạm vào tim để đặt đồ gốm lên kệ.|Đang nung…|Chỉnh sửa|Độ giống|Vẽ tay|Vuốt ngang để xoay, vuốt dọc để dời họa tiết|Vẽ trên gốm, kéo bàn xoay để đổi mặt|Nét mảnh|Nét dày|Kệ đã đầy. Bỏ tim một món trước.|Không thể lưu trên thiết bị này|Làm theo mẫu|Đã xong mọi đơn",
    "Bát bình minh|Tách trà|Hũ trăng tròn|Đĩa sen|Bình dáng lê|Cốc thắt eo|Bình sương ngọc|Chén linh lan|Hũ lựu|Bát bí đỏ|Ly trúc|Ấm giọt nước|Bình vai thẳng|Bát chân cao|Bình mai|Bình mây cuộn|Bình xuân ngọc|Ly loa kèn|Ấm đĩa bay|Bình đồng hồ cát|Hũ hai quai|Hồ lô nhỏ|Bình ngọc tầng|Bình như ý",
    "Men ngọc|Ngà voi|Xanh đêm|Hồng đào|Vàng mật|Xanh rêu|Tím tử đằng",
    "Trơn|Hoa anh đào|Sóng biển|Núi xa|Cá bơi|Lá leo|Trăng khuyết",
    "Vuốt theo nét đứt ở một bên để nặn cả hai bên. Chọn Chỉnh tinh để thu hẹp cổ bình.|Đạt 75%, 88% và 96% độ giống sẽ được thêm một sao ở mỗi mốc. Men không tính điểm. Bạn có thể quay lại chỉnh dáng sau khi tráng men.|Chọn men và họa tiết, rồi vuốt dọc trên gốm để dời họa tiết. Khi vẽ tay, kéo bàn xoay phía dưới để đổi mặt.|Sau khi nung, chạm vào tim để lưu. Chạm tên mẫu ở trên để đổi đơn hoặc nặn tự do. Mỗi mẫu giữ bản nháp riêng.");
  add("tr", "Çömlek Atölyesi|Raf|Nasıl oynanır|Kapat|Siparişler|Serbest|Yükseklik|Bir kenarı kesik çizgi boyunca sürükle|İnce ayar|Geri al|Yinele|Sıfırla|Sırla|Pişir|Biçim ver|Geri|Sonraki|Yeni parça|Sakla|Saklandı|Pişirdikten sonra kalbe dokunarak eseri rafa koy.|Fırında…|Düzelt|Benzerlik|Boya|Yana kaydırarak çevir, yukarı veya aşağı sürükleyerek deseni taşı|Çömleği boya, çevirmek için çarkı sürükle|İnce|Kalın|Raf dolu. Önce bir eserin kalbini kaldır.|Bu cihaza kaydedilemedi|Benzerini yap|Tüm siparişler tamamlandı",
    "Şafak kâsesi|Çay fincanı|Dolunay küpü|Nilüfer tabağı|Armut biçimli vazo|İnce belli bardak|Çiy vazosu|Müge kâsesi|Nar küpü|Kabak kâsesi|Bambu kadeh|Damla demlik|Dik omuzlu vazo|Ayaklı kâse|Erik vazosu|Bulut vazosu|Yeşim baharı|Borazan kadeh|Uçan daire|Kum saati vazosu|Çift kulplu küp|Su kabağı|Yeşim kule|Dilek vazosu",
    "Seladon|Fildişi|Gece mavisi|Şeftali|Bal sarısı|Yosun yeşili|Mor salkım",
    "Sade|Kiraz çiçeği|Dalgalar|Uzak dağlar|Balıklar|Sarmaşık|Hilal",
    "Bir yandaki kesik çizgiyi takip et. İki yan birlikte şekillenir. Dar boyunlar için ince ayarı kullan.|%75, %88 ve %96 benzerlikte birer yıldız kazanırsın. Yalnızca biçim önemlidir. Sırladıktan sonra da düzeltebilirsin.|Sır ve desen seç. Deseni yukarı veya aşağı sürükleyerek taşı. Boyarken çevirmek için alttaki çarkı sürükle.|Pişirdikten sonra saklamak için kalbe dokun. Sipariş değiştirmek veya serbest çalışmak için üstteki ada dokun. Her taslak ayrı saklanır.");
  add("id", "Studio Gerabah|Rak|Cara main|Tutup|Pesanan|Bebas|Tinggi|Geser satu sisi mengikuti garis putus-putus|Perhalus|Urung|Ulangi|Atur ulang|Glasir|Bakar|Bentuk|Kembali|Lanjut|Buat lagi|Simpan|Tersimpan|Setelah dibakar, ketuk hati untuk menaruh karya di rak.|Dalam tungku…|Perbaiki|Kemiripan|Lukis|Geser mendatar untuk memutar, geser vertikal untuk mengatur motif|Gambar pada gerabah, geser roda untuk memutar|Tipis|Tebal|Rak penuh. Lepas satu tanda hati dulu.|Tidak dapat menyimpan di perangkat ini|Tiru bentuk|Semua pesanan selesai",
    "Mangkuk fajar|Cangkir teh|Guci purnama|Piring teratai|Vas bentuk pir|Cangkir berlekuk|Vas embun giok|Cawan lili lembah|Guci delima|Mangkuk labu|Gelas bambu|Teko tetes air|Vas bahu lurus|Mangkuk berkaki|Vas prem|Vas awan|Giok musim semi|Gelas terompet|Teko piring terbang|Vas jam pasir|Guci dua cincin|Labu kecil|Vas giok bertingkat|Vas harapan",
    "Seladon|Gading|Biru malam|Persik|Kuning madu|Hijau lumut|Ungu wisteria",
    "Polos|Sakura|Ombak|Gunung jauh|Ikan|Sulur daun|Bulan sabit",
    "Susuri garis putus-putus di satu sisi. Kedua sisi berubah bersama. Gunakan Perhalus untuk leher yang sempit.|Raih satu bintang di setiap ambang kemiripan 75%, 88% dan 96%. Hanya bentuk yang dinilai. Bentuk masih bisa diubah setelah diglasir.|Pilih glasir dan motif, lalu geser motif ke atas atau bawah. Saat melukis, geser roda di bawah untuk memutar gerabah.|Setelah membakar, ketuk hati untuk menyimpan karya. Ketuk nama di atas untuk mengganti pesanan atau berkarya bebas. Setiap draf disimpan terpisah.");
  add("zh-TW", "指尖陶坊|作品架|玩法|關閉|器型委託|自由創作|高度|沿虛線拖曳一側，捏出器型|精修|復原|重做|重置|上釉|入窯|拉坯|返回|下一件|再做一件|收藏|已收藏|燒成後點愛心，把作品放上架。|窯火正旺…|再修一下|相似度|手繪|左右轉動 · 上下移動紋樣|在陶面畫線 · 拖曳陶輪轉向|細筆|粗筆|架子滿了，先取消一件收藏|無法儲存到本機|仿製|全部委託完成",
    "晨光碗|清茶杯|圓月罐|淺荷盤|梨形瓶|束腰杯|玉露瓶|鈴蘭盞|石榴罐|南瓜缽|竹節觚|水滴壺|直肩瓶|高足碗|梅瓶|捲雲尊|玉壺春|喇叭觚|飛碟壺|沙漏瓶|雙環罐|小葫蘆|疊玉瓶|如意尊",
    "青瓷|象牙|夜藍|桃霞|蜜金|苔綠|藤紫",
    "素面|春櫻|青海波|遠山|游魚|藤葉|弦月",
    "在泥坯一側沿虛線描畫，另一側會同步成形。用精修收細瓶頸。|器型達到 75%、88%、96% 各得一星。上釉不影響相似度，隨時可以回來修坯。|選釉色與紋樣，在陶面上下拖曳調整位置。手繪時拖曳下方陶輪換一面。|燒成後點愛心收藏。點頂部器型可換委託或自由創作，切換會保留各自的草稿。");
  add("ru", "Гончарная мастерская|Полка|Как играть|Закрыть|Заказы|Свободно|Высота|Ведите пальцем по пунктиру с одной стороны|Доводка|Отменить|Повторить|Сброс|Глазурь|Обжиг|Лепка|Назад|Далее|Ещё одно|На полку|На полке|После обжига нажмите на сердце, чтобы поставить работу на полку.|В печи…|Доработать|Сходство|Роспись|Ведите вбок, чтобы повернуть изделие, вверх или вниз — чтобы сдвинуть узор|Рисуйте на изделии. Чтобы повернуть его, двигайте круг внизу|Тонкая|Толстая|Полка заполнена. Сначала снимите сердечко с одной работы.|Не удалось сохранить на устройстве|По образцу|Все заказы готовы",
    "Чаша рассвета|Чайная чашка|Горшок «Полнолуние»|Блюдо «Лотос»|Ваза-груша|Фигурный стакан|Ваза «Роса»|Чаша «Ландыш»|Кувшин «Гранат»|Чаша-тыква|Бокал «Бамбук»|Чайник «Капля»|Ваза с прямыми плечами|Чаша на ножке|Ваза «Слива»|Ваза «Облака»|Весенний нефрит|Бокал-раструб|Чайник «НЛО»|Песочные часы|Кувшин с кольцами|Малая тыква|Башня из нефрита|Ваза желаний",
    "Селадон|Слоновая кость|Ночной синий|Персиковый|Медовый|Мох|Глициния",
    "Без узора|Сакура|Волны|Дальние горы|Рыбки|Листья лозы|Полумесяц",
    "Ведите по пунктиру с одной стороны. Обе стороны меняются вместе. Для узкого горлышка пригодится доводка.|За сходство в 75%, 88% и 96% даётся по звезде. Учитывается только форма. Вернуться к лепке можно и после нанесения глазури.|Выберите глазурь и узор. Чтобы сдвинуть узор, ведите вверх или вниз. При росписи поверните изделие, двигая круг внизу.|После обжига нажмите на сердце, чтобы сохранить работу. Нажмите на название вверху, чтобы сменить заказ или лепить свободно. Черновики сохраняются отдельно.");
  add("it", "Bottega di ceramica|Scaffale|Come si gioca|Chiudi|Ordini|Libero|Altezza|Trascina un lato lungo la linea tratteggiata|Ritocco|Annulla|Ripeti|Azzera|Smalta|Cuoci|Modella|Indietro|Avanti|Nuovo pezzo|Conserva|Conservato|Dopo la cottura tocca il cuore per mettere il pezzo sullo scaffale.|Nel forno…|Rifinisci|Somiglianza|Dipingi|Scorri di lato per ruotare o in verticale per spostare il motivo|Dipingi sul vaso, trascina il tornio per ruotarlo|Sottile|Spesso|Scaffale pieno. Prima togli un cuore.|Impossibile salvare sul dispositivo|Riproduci|Ordini completati",
    "Ciotola dell’alba|Tazza da tè|Giara della luna piena|Piatto di loto|Vaso a pera|Tazza sagomata|Vaso di rugiada|Coppa di mughetto|Giara a melagrana|Ciotola a zucca|Calice di bambù|Teiera a goccia|Vaso a spalla dritta|Coppa con piede|Vaso di pruno|Vaso di nuvole|Giada di primavera|Calice a tromba|Teiera a disco|Vaso a clessidra|Giara a due anelli|Piccola zucca|Torre di giada|Vaso dei desideri",
    "Celadon|Avorio|Blu notte|Pesca|Miele|Verde muschio|Glicine",
    "Liscio|Fiori di ciliegio|Onde|Monti lontani|Pesci|Foglie di vite|Luna crescente",
    "Segui il tratteggio su un lato. I due lati cambiano insieme. Usa il ritocco per i colli stretti.|Guadagni una stella al 75%, all’88% e al 96% di somiglianza. Conta solo la forma. Puoi ritoccarla anche dopo la smaltatura.|Scegli smalto e motivo. Trascina il motivo in alto o in basso. Durante la pittura trascina il tornio in basso per ruotare il pezzo.|Dopo la cottura tocca il cuore per conservare il pezzo. Tocca il nome in alto per cambiare ordine o modellare liberamente. Ogni bozza resta salvata separatamente.");
  const pigments={
    'zh-CN':'墨青|米白|橘红|钴蓝|天蓝|浅金|酒红|墨绿|棕褐|砖红|深紫|豆沙红',
    'en':'Deep teal|Cream|Orange|Cobalt blue|Sky blue|Pale gold|Burgundy|Forest green|Umber|Brick red|Dark purple|Dusty rose',
    'ja':'青緑|生成り|橙色|コバルトブルー|空色|淡い金色|ワインレッド|深緑|焦げ茶|れんが色|濃紫|くすみピンク',
    'ko':'청록색|크림색|주황색|코발트 블루|하늘색|연한 금색|와인색|진녹색|암갈색|벽돌색|진보라|말린 장미색',
    'fr':'Bleu canard|Crème|Orange|Bleu cobalt|Bleu ciel|Or pâle|Bordeaux|Vert forêt|Terre d’ombre|Rouge brique|Violet foncé|Vieux rose',
    'de':'Petrol|Cremeweiß|Orange|Kobaltblau|Himmelblau|Hellgold|Weinrot|Waldgrün|Umbra|Ziegelrot|Dunkelviolett|Altrosa',
    'es':'Verde azulado|Crema|Naranja|Azul cobalto|Azul cielo|Oro pálido|Burdeos|Verde bosque|Tierra de sombra|Rojo ladrillo|Morado oscuro|Rosa viejo',
    'pt-BR':'Verde-petróleo|Creme|Laranja|Azul-cobalto|Azul-celeste|Dourado claro|Bordô|Verde-floresta|Marrom escuro|Vermelho-tijolo|Roxo escuro|Rosa antigo',
    'vi':'Xanh cổ vịt|Kem|Cam|Xanh cô ban|Xanh da trời|Vàng nhạt|Đỏ rượu|Xanh rừng|Nâu sẫm|Đỏ gạch|Tím đậm|Hồng đất',
    'tr':'Koyu turkuaz|Krem|Turuncu|Kobalt mavisi|Gök mavisi|Açık altın|Bordo|Orman yeşili|Koyu kahve|Tuğla kırmızısı|Koyu mor|Gül kurusu',
    'id':'Hijau kebiruan|Krem|Jingga|Biru kobalt|Biru langit|Emas muda|Merah anggur|Hijau hutan|Cokelat tua|Merah bata|Ungu tua|Merah mawar kusam',
    'zh-TW':'墨青|米白|橘紅|鈷藍|天藍|淺金|酒紅|墨綠|棕褐|磚紅|深紫|豆沙紅',
    'ru':'Бирюзовый|Кремовый|Оранжевый|Кобальтовый|Небесно-голубой|Светлое золото|Бордовый|Тёмно-зелёный|Умбра|Кирпичный|Тёмно-фиолетовый|Пыльная роза',
    'it':'Verde petrolio|Crema|Arancione|Blu cobalto|Azzurro cielo|Oro pallido|Bordeaux|Verde bosco|Terra d’ombra|Rosso mattone|Viola scuro|Rosa antico',
  };
  for(const lang of locales){
    pigments[lang].split('|').forEach((color,i)=>dict[lang]['ink'+i]=color);
  }
  const toolText = {
  "zh-CN": {
    "rib": "竹篦",
    "ribTip": "拖出一段直边，两端各定半径。键盘用方向键，空格定两端。"
  },
  "en": {
    "rib": "Rib",
    "ribTip": "Drag a straight edge between two radii. Arrows move, Space sets each end."
  },
  "ja": {
    "rib": "へら",
    "ribTip": "両端の太さを決めて直線を引く。矢印で移動、空白で端を指定。"
  },
  "ko": {
    "rib": "밀대",
    "ribTip": "직선 양 끝의 굵기를 드래그로 정해요. 화살표로 이동, 스페이스로 끝 지정."
  },
  "fr": {
    "rib": "Estèque",
    "ribTip": "Tracez un bord droit. Flèches pour bouger, espace pour chaque extrémité."
  },
  "de": {
    "rib": "Schiene",
    "ribTip": "Zieh eine gerade Kante. Pfeile bewegen, Leertaste setzt die Enden."
  },
  "es": {
    "rib": "Listón",
    "ribTip": "Traza un borde recto. Mueve con flechas y fija cada extremo con espacio."
  },
  "pt-BR": {
    "rib": "Régua",
    "ribTip": "Trace uma borda reta. Mova com setas e marque as pontas com espaço."
  },
  "vi": {
    "rib": "Thước",
    "ribTip": "Kéo tạo cạnh thẳng. Dùng mũi tên để di chuyển, phím cách để chốt hai đầu."
  },
  "tr": {
    "rib": "Cetvel",
    "ribTip": "Düz kenar çiz. Oklarla ilerle, boşlukla uçları belirle."
  },
  "id": {
    "rib": "Bilah",
    "ribTip": "Tarik sisi lurus. Gerakkan dengan panah, spasi untuk menentukan kedua ujung."
  },
  "zh-TW": {
    "rib": "竹篦",
    "ribTip": "拖出一段直邊，兩端各定半徑。鍵盤用方向鍵，空格定兩端。"
  },
  "ru": {
    "rib": "Рейка",
    "ribTip": "Тяните ровный край. Стрелки двигают, пробел ставит концы."
  },
  "it": {
    "rib": "Stecca",
    "ribTip": "Traccia un bordo dritto. Frecce per muovere, spazio per fissare le estremità."
  }
};
  for (const code of Object.keys(dict)) Object.assign(dict[code],toolText[code]);
  BooplandI18n.register('clay-studio',dict);
})();
