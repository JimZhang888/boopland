'use strict';
(()=>{
  const langs=['zh-CN','en','ja','ko','fr','de','es','pt-BR', "vi", "tr", "id", "zh-TW", "ru", "it"];
  const words=Object.fromEntries(langs.map(l=>[l,{}]));
  function add(keys,...rows){
    rows.forEach((row,i)=>{
      const values=row.split('|');
      if(values.length!==keys.length)throw Error(langs[i]+': '+keys[0]+' '+values.length+'/'+keys.length);
      keys.forEach((k,j)=>words[langs[i]][k]=values[j]);
    });
  }
  add('title task album save photo undo redo shuffle reset zoom close prev next none saved empty download remove full fail match off done'.split(' '),
    '女神的衣橱|主题挑战|收藏册|收藏|拍照|撤销|重做|随机搭配|恢复初始造型|切换远近景|关闭|上一处|下一处|卸下|已收藏这套造型|收藏喜欢的造型，随时回来试穿。|保存写真|移除|收藏册已满，请先移除一套。|本机无法保存，离开前请下载写真。|按提示搭配，集齐三项即可完成挑战。|退出挑战|已完成',
    "Goddess Wardrobe|Challenges|Album|Save|Photo|Undo|Redo|Shuffle|Reset look|Change zoom|Close|Previous scene|Next scene|None|Look saved|Save looks to try them on again.|Download portrait|Remove|Album full. Remove a look first.|Storage unavailable. Download your photo before leaving.|Match all three details to complete a challenge.|Leave challenge|Complete",
    '女神のクローゼット|お題|アルバム|お気に入り|撮影|元に戻す|やり直す|ランダム|初期コーデ|ズーム|閉じる|前の背景|次の背景|外す|保存しました|好きなコーデを保存して、また着てみよう。|写真を保存|削除|アルバムがいっぱいです。先に一つ削除してください。|端末に保存できません。写真をダウンロードしてください。|三つの条件を満たしてお題をクリアしよう。|お題を終了|達成',
    '여신의 옷장|도전|앨범|저장|촬영|실행 취소|다시 실행|무작위|기본 코디|확대 전환|닫기|이전 배경|다음 배경|해제|저장했어요|코디를 저장해 다시 입어 보세요.|사진 저장|삭제|앨범이 가득 찼어요. 하나를 삭제하세요.|저장할 수 없어요. 사진을 다운로드하세요.|세 조건을 모두 맞춰 도전을 완료하세요.|도전 종료|완료',
    'Dressing de déesse|Défis|Album|Garder|Photo|Annuler|Rétablir|Au hasard|Tenue initiale|Zoom|Fermer|Décor précédent|Décor suivant|Retirer|Tenue enregistrée|Gardez vos tenues pour les remettre.|Télécharger|Supprimer|Album plein. Supprimez une tenue.|Stockage indisponible. Téléchargez votre photo.|Réunissez les trois éléments pour réussir le défi.|Quitter le défi|Réussi',
    'Göttinnenschrank|Aufgaben|Album|Merken|Foto|Zurück|Wiederholen|Zufällig|Zurücksetzen|Zoom|Schließen|Vorige Kulisse|Nächste Kulisse|Ohne|Gespeichert|Speichere Looks zum erneuten Anprobieren.|Foto speichern|Entfernen|Album voll. Entferne einen Look.|Speicher nicht verfügbar. Lade das Foto herunter.|Erfülle alle drei Vorgaben.|Aufgabe beenden|Geschafft',
    'Armario de diosa|Retos|Álbum|Guardar|Foto|Deshacer|Rehacer|Al azar|Restablecer|Zoom|Cerrar|Escena anterior|Escena siguiente|Quitar|Conjunto guardado|Guarda conjuntos para volver a usarlos.|Descargar foto|Eliminar|Álbum lleno. Elimina un conjunto.|Sin almacenamiento. Descarga tu foto.|Reúne los tres elementos para completar el reto.|Salir del reto|Completado',
    'Closet da deusa|Desafios|Álbum|Salvar|Foto|Desfazer|Refazer|Aleatório|Restaurar|Zoom|Fechar|Cenário anterior|Próximo cenário|Tirar|Look salvo|Salve seus looks para usá-los novamente.|Baixar foto|Excluir|Álbum cheio. Exclua um look.|Sem armazenamento. Baixe sua foto.|Combine os três elementos para vencer o desafio.|Sair do desafio|Concluído',
    "Tủ đồ nữ thần|Thách thức|Bộ sưu tập|Lưu|Ảnh|Hoàn tác|Làm lại|Trộn|Đặt lại hình dạng|Thay đổi phóng to|Đóng|Cảnh trước|Cảnh tiếp theo|Không có|Nhìn ra đã được cứu rồi|Giữ lại để thử lại lần nữa.|Tải về|Xoá|Album đầy. Để tôi xem trước.|Không thể lưu. Tải ảnh của anh trước khi đi.|Trùng với tất cả ba chi tiết để hoàn thành một thử thách.|Đi thử thách đi|Hoàn tất",
    "Tanrıça gardırobu|Zorluklar|Albüm|Kaydet|Fotoğraf|Geri al|Yinele|Karıştır|Başlangıç haline dön|Zoomu değiştir|Kapat|Önceki sahne|Sonraki sahne|Hiçbiri|Bu çok güzel|Yeniden denemek için görüntüleri kaydet.|Portreyi indirin|Sil|Albüm dolu. Önce bir bakışı kaldır.|Kayıt yapılamıyor. Fotoğrafınızı bırakmadan önce indirin.|Zorlu bir görevi tamamlamak için üç ayrıntıyı da eşleştir.|Gitme|Tamam",
    "Lemari Sang Dewi|Tantangan|Album|Simpan|Foto|Urung|Ulangi|Acak|Reset tampilan|Ubah zoom|Tutup|Acara sebelumnya|Scene berikutnya|Tidak ada|Lihat diselamatkan|Simpan penampilan untuk mencobanya lagi.|Muat turun potret|Buang|Album penuh. Lepaskan matamu dulu.|Tidak dapat menyimpan. Unduh fotomu sebelum pergi.|Sesuai dengan semua tiga detail untuk menyelesaikan tantangan.|Tinggalkan tantangan|Selesai",
    "女神的衣櫥|主題挑戰|收藏冊|收藏|拍照|復原|重做|隨機搭配|恢復初始造型|切換遠近景|關閉|上一處|下一處|卸下|已收藏這套造型|收藏喜歡的造型，隨時回來試穿。|儲存寫真|移除|收藏冊已滿，請先移除一套。|本機無法儲存，離開前請下載寫真。|按提示搭配，集齊三項即可完成挑戰。|退出挑戰|已完成",
    "Гардероб богини|Проблемы|Альбом|Сохранить|Фото|Отмена|Вернуть|Перемешать|Сбросить вид|Изменить масштаб|Закрыть|Предыдущая сцена|Следующая сцена|Нет|Посмотри спасённым|Сохранить взгляды, чтобы попробовать их снова.|Скачать портрет|Удалить|Альбом полный. Сначала удалите взгляд.|Не удалось сохранить. Загрузите свою фотографию перед отъездом.|Соответствуют все три детали, чтобы завершить задачу.|Оспаривание отпуска|Полная",
    "Guardaroba della dea|Sfide|Album|Salva|Foto|Annulla|Ripristina|Mescola|Reimposta lo sguardo|Cambia zoom|Chiudi|Scena precedente|Scena successiva|Nessuno|Guarda salvato|Salva gli sguardi per provarli di nuovo.|Scarica il ritratto|Rimuovi|Album completo. Rimuovi prima un look.|Salvataggio non disponibile. Scarica la tua foto prima di partire.|Abbina tutti e tre i dettagli per completare una sfida.|Lasciare la sfida|Completa");
  add([...Object.keys(Studio.groups),...Object.values(Studio.groups).flat()],
    '服装|美妆|美发|饰品|鞋包|布景|连衣裙|上衣|半裙|裤装|外套|套装|脸型|肤色|眼型|瞳色|眉型|口红|妆容|面饰|发型|发色|刘海|头饰|耳饰|项链|眼镜|手饰|胸针|鞋子|袜子|箱包|花束|场景|飘落物|柔光|相框',
    'Clothes|Beauty|Hair|Jewelry|Extras|Studio|Dresses|Tops|Skirts|Pants|Coats|Looks|Face|Skin|Eyes|Iris|Brows|Lipstick|Makeup|Details|Style|Color|Bangs|Headwear|Earrings|Necklace|Glasses|Bracelet|Brooch|Shoes|Socks|Bags|Flowers|Scene|Effects|Light|Frame',
    '衣装|メイク|ヘア|装飾|小物|背景|ワンピース|トップス|スカート|パンツ|上着|セット|輪郭|肌色|目元|瞳色|眉|リップ|化粧|飾り|髪型|髪色|前髪|髪飾り|ピアス|ネックレス|眼鏡|腕飾り|ブローチ|靴|靴下|バッグ|花束|風景|エフェクト|光|フレーム',
    '의상|뷰티|헤어|장신구|소품|배경|원피스|상의|치마|바지|겉옷|세트|얼굴형|피부|눈매|눈동자|눈썹|립스틱|화장|장식|스타일|염색|앞머리|머리 장식|귀걸이|목걸이|안경|팔찌|브로치|신발|양말|가방|꽃다발|장면|효과|빛|액자',
    'Tenues|Beauté|Cheveux|Bijoux|Extras|Studio|Robes|Hauts|Jupes|Pantalons|Vestes|Looks|Visage|Peau|Yeux|Iris|Sourcils|Rouge|Maquillage|Détails|Coupe|Couleur|Frange|Coiffes|Boucles|Collier|Lunettes|Bracelet|Broche|Chaussures|Bas|Sacs|Fleurs|Décor|Effets|Lumière|Cadre',
    'Mode|Beauty|Haare|Schmuck|Extras|Studio|Kleider|Oberteile|Röcke|Hosen|Jacken|Sets|Gesicht|Hautton|Augen|Iris|Brauen|Lippen|Make-up|Details|Frisur|Farbe|Pony|Kopfschmuck|Ohrringe|Kette|Brille|Armband|Brosche|Schuhe|Socken|Taschen|Blumen|Kulisse|Effekte|Licht|Rahmen',
    'Ropa|Belleza|Pelo|Joyas|Extras|Estudio|Vestidos|Tops|Faldas|Pantalones|Abrigos|Conjuntos|Rostro|Piel|Ojos|Iris|Cejas|Labial|Maquillaje|Detalles|Estilo|Color|Flequillo|Tocados|Pendientes|Collar|Gafas|Pulsera|Broche|Zapatos|Medias|Bolsos|Flores|Escena|Efectos|Luz|Marco',
    'Roupas|Beleza|Cabelo|Joias|Extras|Estúdio|Vestidos|Blusas|Saias|Calças|Casacos|Looks|Rosto|Pele|Olhos|Íris|Sobrancelhas|Batom|Maquiagem|Detalhes|Estilo|Cor|Franja|Enfeites|Brincos|Colar|Óculos|Pulseira|Broche|Sapatos|Meias|Bolsas|Flores|Cenário|Efeitos|Luz|Moldura',
    "Quần áo|Đẹp trai|Tóc|Đồ trang sức|Ngoài|Phòng thu|Quần áo|Trên|Váy|Đoạn|Áo khoác|Nhìn kìa|Mặt|Da|Mắt|Đường kính|Đầu lông mày|Son môi|Đồ trang điểm|Chi tiết|Kiểu dáng|Màu|Tóc|Đầu|Đôi tai|Đôi dây chuyền|Kính|Cổ tay|Băng gạc|Giày|Đồ lót|Túi|Hoa|Cảnh|Hiệu ứng|Ánh sáng|Khung",
    "Giysiler|Güzellik|Saç|Mücevher|Eklentiler|Stüdyo|Elbise|Ceket|Etek|Madde|Paltolar|Bak|Yüz|Cilt|Gözler|Iris|Kaşlar|Ruj|Makyaj|Ayrıntılar|Tarz|Renk|Çizgiler|Şapka|Kulaklıklar|Kolye|Gözlükler|Bileklik|Broş|Ayakkabı|Çoraplar|Çantalar|Çiçekler|Sahne|Etkiler|Işık|Çerçeve",
    "Pakaian|Kecantikan|Rambut|Perhiasan|Ekstra|Kreativitas bebas|Gaun|Jaket|Rok|Paragraf|Jaket|Terlihat|Wajah|Kulit|Mata|Iris|Alis|Lipstik|Make-up|Rincian|Gaya|Warna|Liu Hai|Topi|Anting-anting|Kalung|Kacamata|Perhiasan|Brosur|Sepatu|Kaos kaki|Tas|Bunga|Scene|Efek|Cepat|Bingkai",
    "服裝|美妝|美髮|飾品|鞋包|佈景|連衣裙|上衣|半裙|褲裝|外套|套裝|臉型|膚色|眼型|瞳色|眉型|口紅|妝容|面飾|髮型|髮色|劉海|頭飾|耳飾|項鍊|眼鏡|手飾|胸針|鞋子|襪子|箱包|花束|場景|飄落物|柔光|相框",
    "Одежда|Красота|Волосы|Ювелирные изделия|Дополнительные|Студия|Платья|Топы|Юбки|Пункты|Коты|Взгляды|Лицо|Кожа|Глаза|Ирис|Брови|Помада|Макияж|Детали|Стиль|Цвет|Боб|Головные уборы|Серьги|Ожерелье|Очки|Браслет|Брошь|Обувь|Носки|Сумки|Цветы|Сцена|Последствия|Свет|Рамка",
    "Abbigliamento|Bellezza|Capelli|Gioielli|Extra|Libertà di creazione|Abiti|Giacca|Gonne|Articolo|Cappotti|Aspetti|Faccia|Pelle|Occhi|Iris|Sopracciglia|Rossetto|Trucco|Dettagli|Stile|Colore|Frange|Copricapo|Orecchini|Collana|Occhiali|Bracciale|Spilla|Scarpe|Calzini|Borse|Fiori|Scena|Effetti|Luce|Cornice");
  add(['dress','scene','look'].flatMap(k=>Array.from({length:Studio.counts[k]},(_,i)=>k+i)),
    '蔷薇序曲|星夜圆舞|雏菊来信|月光新娘|绯红歌剧|薄荷茶会|黑纱蝴蝶|紫藤花雨|香槟流光|草莓方格|翡翠之吻|蓝调假日|蔷薇花房|海风露台|巴黎黄昏|晴日花野|星夜舞厅|樱花小径|秋日咖啡馆|冬日雪湖|花房日记|午夜星河|海岛来信|书院秋色|夏日远行|都市剪影|林间婚礼|月下精灵',
    'Rosette|Starry Night|Daisy Blue|Moon Bride|Carmen|Mint Tea|Noir|Wisteria|Champagne|Strawberry|Emerald|Blue Holiday|Rose salon|Sea terrace|Paris dusk|Meadow|Ballroom|Sakura|Café|Snow lake|Rose diary|Midnight|Island|Campus|Summer|City|Wedding|Moonlight',
    '薔薇の序曲|星の夜|雛菊|月の花嫁|オペラ|ミント|黒蝶|藤の雨|シャンパン|いちご|翡翠|青い休日|薔薇の間|海辺|パリの夕暮れ|花畑|舞踏会|桜道|カフェ|雪の湖|花日記|真夜中|島の便り|学院|夏旅|都会|結婚式|月の精',
    '장미|별밤|데이지|달빛 신부|카르멘|민트|검은 나비|등나무|샴페인|딸기|비취|파란 휴일|장미 살롱|바다|파리의 저녁|초원|무도회장|벚꽃|카페|눈 내린 호수|꽃 일기|한밤|섬|학교|여름|도시|결혼식|달빛',
    'Rosette|Nuit étoilée|Marguerite|Mariée|Opéra|Menthe|Papillon|Glycine|Champagne|Fraise|Émeraude|Azur|Salon rose|Terrasse|Paris|Prairie|Bal|Sakura|Café|Lac gelé|Roses|Minuit|Île|École|Été|Ville|Mariage|Clair de lune',
    'Rose|Sternennacht|Blüte|Mondbraut|Oper|Minze|Falter|Glyzinie|Gold|Erdbeere|Smaragd|Azur|Rosensalon|Terrasse|Paris|Wiese|Ballsaal|Kirschblüte|Café|Eissee|Rosen|Mitternacht|Insel|Schule|Sommer|Stadt|Hochzeit|Mondlicht',
    'Roseta|Estrellas|Margarita|Novia|Ópera|Menta|Mariposa|Glicinia|Champán|Fresa|Esmeralda|Azul|Salón rosa|Terraza|París|Prado|Baile|Cerezos|Café|Lago nevado|Rosas|Medianoche|Isla|Colegio|Verano|Ciudad|Boda|Luna',
    'Roseta|Estrelas|Margarida|Noiva|Ópera|Menta|Borboleta|Glicínia|Champanhe|Morango|Esmeralda|Azul|Salão rosa|Terraço|Paris|Prado|Baile|Cerejeiras|Café|Lago gelado|Rosas|Meia-noite|Ilha|Escola|Verão|Cidade|Casamento|Luar',
    "Hoa hồng|Đêm sao phượng|Xanh lá cây|Cô dâu Mặt Trăng|Red Opera|Trà bạc hà|Đen|Cá hồi|Sâm panh|Đậu Hà Lan|Hôn lễ đá quý|Ngày nghỉ xanh|Hồng phòng khách|Biển|Đêm Paris|Đầm lầy|Phòng tiệc|Đường hoa anh đào|Cà phê|Hồ tuyết|Nhật ký của Rose|Nửa đêm|Iceland|Trường học|Mùa hè|Thành phố|Hôn lễ|Ánh trăng",
    "Rosetta|Yıldızlı Gece|Daisy mavi|Ay Gelin|Kırmızı Opera|Bitki çayı|Siyah|Moğollar|Şampanya|Çilek|Öpücük|Mavi Bayram|Gül salonu|Deniz terası|Paris Alacakaranlığı|Çayır|Starlight Ballroom|Cherry blossoms|Kahve|Kar gölü|Gül günlükleri|Gece yarısı|İzlanda|Kampüs|Yaz|Şehir|Düğün|Ay ışığı",
    "Prelude to Roses|Malam Berbintang|Biru Daisy|Moonlight Bride|Red Opera|Teh Mint|Hitam|Kerang ungu|Champagne berkilau|Strawberi|Ciuman Emerald|Blues Holiday|Salon Rose|Terrace laut|Paris senja|Meadow|Star Night Ballroom|Cherry Blossom Trail|Kopi|Danau Salju|Buku harian Rose|Tengah malam|Islandia|Kampus|Musim Panas|Kota|Pernikahan|Moonlight",
    "薔薇序曲|星夜圓舞|雛菊來信|月光新娘|緋紅歌劇|薄荷茶會|黑紗蝴蝶|紫藤花雨|香檳流光|草莓方格|翡翠之吻|藍調假日|薔薇花房|海風露臺|巴黎黃昏|晴日花野|星夜舞廳|櫻花小徑|秋日咖啡館|冬日雪湖|花房日記|午夜星河|海島來信|書院秋色|夏日遠行|都市剪影|林間婚禮|月下精靈",
    "Розетка|Звёздная ночь|Блу, Дейзи|Лунная невеста|Кармен|Мятный чай|Чёрный|Вистра|Шампанское|Клубника|Изумруд|Голубой праздник|Розовый салон|Морская терраса|Парижские сумерки|Луг|Бальный зал|Сакура|Кофе|Снежное озеро|Дневник Розы|Полночь|Исландия|Кампус|Лето|Город|Свадьба|Лунный свет",
    "Rosetta|Notte stellata|Margherita blu|Luna sposa|L'Opera di Rosso|Tè alla menta|Nero|Glicine|Champagne che scorre|Fragola|Smeraldo|Vacanze di vacanza|La casa delle rose|Terrazza sul mare|Il crepuscolo di Parigi|Prato|Sala da ballo|Sakura|Caffè|Lago della neve|Diario di Rose|Mezzanotte|Isola|Il campus|Estate|Città|Matrimonio|Luce della luna");
  const names={
    top:'丝带衬衣 奶油黑 花间吊带 水手条纹 丁香一字领 柔缎衬衫 摩卡马甲 青苔针织',
    skirt:'樱粉百褶 金扣直筒 碎花长裙 蓝莓牛仔 学院格纹 海风圆点 酒红叠浪 香草千层',
    pants:'靛蓝牛仔 黑色阔腿 卡其短裤 水洗短裤',coat:'珍珠粗花呢 墨色西装 驼色风衣 浅蓝牛仔',
    face:'鹅蛋脸 圆脸 瓜子脸 方圆脸 长椭圆 心形脸',skin:'蜜桃 瓷白 杏仁 小麦 焦糖 可可',
    eyes:'杏眼 猫眼 圆眸 丹凤 垂眸 闭眼',iris:'琥珀 湖蓝 橄榄 雾紫 乌木 海蓝 蜂蜜 蔷薇',
    brow:'柳叶 轻挑 平眉 浓眉 弯月',lips:'豆沙 正红 玫粉 山茶 蜜橘 浆果 裸粉 杏桃 蔷薇 栗棕 绯红 奶咖',
    makeup:'桃花 微醺 落日 烟紫 珊瑚 胭脂',detail:'泪痣 雀斑 桃心 星芒',
    hair:'偏分柔卷 长直发 锁骨发 高丸子 高马尾 双麻花 中卷发 低盘发 双马尾 耳下短发',
    dye:'栗棕 黑巧 赤茶 蜂蜜金 勃艮第 樱粉 银灰 蓝紫 乌黑 冷棕 枫叶 奶油金',
    fringe:'八字 斜分 齐刘海 碎卷 中分',hat:'发间玫瑰 花环 星冠 绒蝶 草帽 贝雷帽 发箍 星夹',
    ear:'珍珠 蔷薇 星坠 海蓝宝 金环 翡翠',neck:'珍珠 红宝石 星芒 蓝水晶 丝绒颈带 绿松石',
    glasses:'金边 圆角 墨镜 方框',wrist:'珍珠 金环 腕表 丝带',pin:'红玫瑰 蝶结 星芒 雏菊',
    shoe:'珍珠高跟 黑色尖头 芭蕾舞鞋 白球鞋',sock:'白短袜 黑短袜 白中筒 黑中筒 白长袜 黑长袜 肤色丝袜 玫瑰丝袜',
    bag:'绗缝粉包 黑金手袋 藤编篮 酒红方包',flowers:'白玫瑰 雏菊 红玫瑰 粉蔷薇',
    effect:'花瓣 星屑 飞雪 光斑',light:'蜂蜜 晚蓝 玫光 复古',frame:'留白 描金 酒红 樱粉'
  };
  for(const [key,list] of Object.entries(names)){
    list.split(' ').forEach((label,i)=>langs.forEach(l=>words[l][key+i]=l==='zh-CN'?label:words[l][key]+' '+String(i+1).padStart(2,'0')));
  }
  BooplandI18n.register('goddess',words);
})();
