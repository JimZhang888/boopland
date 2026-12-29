(function(){'use strict';
const keys='title|subtitle|intro|start|continue|pause|resume|notes|help|close|reset|resetAsk|yesReset|cancel|controls|move|canvas|noise|take|drop|empty|holding|picked|placed|hidden|caught|saved|storage|corrupt|new|newAsk|complete|ending|free|hint|hintMore|hintTitle|progress|zone0|zone1|zone2|story0|story1|story2|rule1|rule2|rule3|rule4|rule5|rule6|travel|taskDone|noiseReady|noiseWait|pauseText|first|noteHint|say_listen|say_chase|say_search|say_caught|say_found|say_wet|say_apple|say_tea|say_flowers|say_parcel|say_party|otto|mina|fern|ivo|lulu|pip|fruitstall|flowerstall|basket|bellpost|picnic|pond|scarecrow|teatable|sprinkler|bench|wash|fountain|line|door|square|slipper|fruitSign|flowerSign|apple|bread|cabbage|bell|flower|hat|can|teapot|crate|umbrella|gardenSlipper|sock|soap|ribbon|parcel|mailSign|washSign'.split('|');
const values={
'zh-CN':[
'捣蛋浣熊','一张小镇的恶作剧手记','小镇正忙，你刚睡醒。搬动一点小东西，让今天变得不太一样。','出门捣蛋','继续捣蛋','暂停','继续','捣蛋手记','玩法','合上','整理本区','把本区物件归位？已完成的手记会保留，跨区物件也会送回原处。','归位物件','算了','点击走动 · WASD / 方向键 · E 拿放 · 空格叫唤','移动','俯视小镇。点击物件靠近拿取，点击地面移动；E 拿放，空格叫唤。','叫一声','拿起来','放下来','靠近带菱形标记的物件，再试一次。','抱着：{item}','拿到了{item}','放下了{item}','藏进花篮了！居民看不见里面。','被请回路边啦。东西留在原地，手记进度还在。','手记已保存','浏览器未允许存储；本次仍可游玩，关闭页面后无法续玩。','旧手记无法读取，已安全开始新一天。','新的一天','重新开始整本手记？当前进度会被替换。','小镇，乱得很可爱','十八件小小的意外，凑成了特别的一天。居民们终于发现：你也只是想参加野餐。','自由捣蛋 · 随时继续探索','线索','再提示一点','手记线索','{count} / 18 件小事','早市','花园','洗衣巷','奥托认真看摊，米娜总想把一切插进花篮。招牌和商品偶尔也会认错家。','阿蕨爱护花草，伊沃守着下午茶。喷头、帽子和水壶，谁能让他们放下手里的事？','露露要晒最白的布，皮普只认门口招牌。把全镇的小东西带来，办一场不请自来的聚会。','走一走：点击地面，或用方向键 / WASD。手机也可拖动左下摇杆。','拿与放：点击物件会自动走近拿取；E 或按钮拿放。带着物件按住画面拖动，松手就放下。','藏与换：物件放在花篮里会被藏好。放进设施附近会自动摆上去；留意按钮上的目的地。','看与听：扇形是居民视野。拿着他的东西被看见会遭追赶；叫一声能让附近的人来查看，铃铛传得更远。','慢慢来：没有倒计时。被抓只会退回路边。打开手记或暂停菜单会暂停世界。','卡住时：暂停中可整理本区。所有物件可找回，完成的手记不会撤销。地图可以带着东西跨区旅行。','来到{zone}','手记添了一笔：{task}','叫一声','稍等…','世界休息一下。进度会自动保存。','先试试：把拖鞋藏进右边的花篮。','点线索逐步获得帮助；完成顺序自由。','哪儿响？','等等，小家伙！','放哪儿了？','下次轻一点！','原来在这儿。','湿答答的！','苹果也能开花？','这茶壶……漏雨？','花店收快递？','包裹也要洗？','一起野餐吧！','奥托','米娜','阿蕨','伊沃','露露','皮普','果蔬摊','花摊','花篮','铃座','野餐布','池边','稻草人','茶桌','喷头踏板','长椅','洗衣盆','喷泉','晾衣绳','投递屋','聚会圆台','拖鞋','果蔬招牌','鲜花招牌','苹果','面包','卷心菜','铃铛','一枝花','草帽','浇水壶','茶壶','木箱','雨伞','园丁拖鞋','红袜子','肥皂','丝带','包裹','投递招牌','洗衣招牌'],
en:[
'Raccoon Mischief','A little town, a crooked little notebook','The town is busy. You just woke up. Move a few things and make today a little less ordinary.','Let’s meddle','Continue','Pause','Resume','Mischief notes','How to play','Close','Tidy this area','Return objects in this area to their homes? Completed notes stay. Visiting objects also go home.','Return objects','Cancel','Click to walk · WASD / arrows · E pick/drop · Space chirp','Move','Top-down town. Click objects to approach and pick up; click ground to walk. E picks or drops, Space chirps.','Chirp','Pick up','Put down','Move closer to an object marked with a diamond.','Carrying: {item}','Picked up {item}','Put down {item}','Hidden in the basket! Residents cannot see inside.','Escorted to the roadside. Your object stays there; completed notes stay too.','Notebook saved','Storage is unavailable. You can play, but progress cannot survive closing the page.','The old notebook was unreadable. A new day has safely begun.','A new day','Start the whole notebook again? This replaces your progress.','A lovely little mess','Eighteen little surprises made an extraordinary day. At last, the neighbours realise you only wanted to join the picnic.','Free mischief · Keep exploring','Clue','A little more help','Notebook clues','{count} / 18 little surprises','Morning market','Garden','Laundry lane','Otto minds his stall. Mina thinks everything belongs in a flower basket. Even signs and groceries can end up in the wrong home.','Fern tends the plants; Ivo guards afternoon tea. A sprinkler, a hat and two very different pots may interrupt their routines.','Lulu wants the whitest laundry. Pip trusts every sign. Bring trinkets from across town for an uninvited little party.','Walk: click the ground, use WASD / arrows, or drag the lower-left joystick on touch screens.','Pick and drop: click an object to approach and collect it. Use E or the action button. While carrying, drag across the scene and release to put it down.','Hide and swap: baskets hide objects. Dropping near a fixture places the object on it. The action button shows the destination.','Sight and sound: fans show vision. Carry someone’s things in sight and they may chase. Chirps attract nearby neighbours; a bell reaches farther.','Take your time: there is no timer. Getting caught only sends you to the roadside. Notes and the pause menu stop the world.','Recovery: tidy the area from Pause. Objects return; completed notes stay. You can carry objects between areas using the map.','Arrived at {zone}','A new note: {task}','Chirp','One moment…','The world takes a breath. Progress saves automatically.','First try: hide the slipper in the basket on the right.','Reveal clues gradually. Complete notes in any order.','What was that?','Wait, little bandit!','Where did it go?','Gently next time!','There it is.','Soggy slippers!','An apple bouquet?','This teapot leaks?','Flowers take parcels?','Wash the parcel too?','Picnic for everyone!','Otto','Mina','Fern','Ivo','Lulu','Pip','Produce stall','Flower stall','Flower basket','Bell stand','Picnic blanket','Pond edge','Scarecrow','Tea table','Sprinkler pedal','Bench','Wash tub','Fountain','Clothesline','Delivery hut','Party circle','Slipper','Produce sign','Flower sign','Apple','Bread','Cabbage','Bell','Flower','Straw hat','Watering can','Teapot','Wooden crate','Umbrella','Garden slipper','Red sock','Soap','Ribbon','Parcel','Delivery sign','Laundry sign'],
"vi": [
    "Gấu mèo tinh nghịch", "Sổ nghịch ngợm trong thị trấn", "Thị trấn đã nhộn nhịp, còn bạn vừa thức giấc. Thử chuyển vài món đồ để hôm nay vui khác mọi ngày.",
    "Đi nghịch thôi", "Nghịch tiếp", "Tạm dừng", "Tiếp tục", "Sổ trò nghịch", "Cách chơi", "Đóng", "Dọn khu này", "Trả đồ trong khu này về chỗ cũ? Các trò đã hoàn thành vẫn được ghi lại. Đồ từ khu khác cũng được đưa về chỗ ban đầu.",
    "Trả đồ", "Hủy", "Chạm để đi · WASD / mũi tên · E nhặt hoặc đặt · Phím cách gọi", "Di chuyển", "Thị trấn nhìn từ trên cao. Chạm món đồ để đến gần và nhặt, chạm đất để đi. E nhặt hoặc đặt, phím cách gọi.",
    "Gọi", "Nhặt", "Đặt xuống", "Đến gần vật có dấu hình thoi rồi thử lại.", "Đang cầm · {item}", "Đã nhặt · {item}", "Đã đặt · {item}",
    "Đã giấu trong giỏ hoa! Người dân không nhìn thấy bên trong.", "Bạn bị đưa về lề đường. Đồ vẫn ở chỗ cũ, tiến độ trong sổ được giữ lại.", "Đã lưu sổ",
    "Trình duyệt không cho lưu. Bạn vẫn chơi được nhưng đóng trang sẽ mất tiến độ.", "Không đọc được sổ cũ. Một ngày mới đã bắt đầu.",
    "Một ngày mới", "Viết lại sổ từ đầu? Tiến độ hiện tại sẽ bị thay thế.", "Thị trấn rối tung mà đáng yêu", "Cả 30 trò đều đã vào sổ. Pip gửi bạn một tấm bưu thiếp, ký tên bằng dấu chân ướt nhẹp.",
    "Nghịch tự do · Khám phá tùy thích", "Gợi ý", "Gợi ý thêm", "Gợi ý trong sổ", "{count} / 30 trò", "Chợ sáng", "Vườn", "Đường giặt ủi",
    "Otto trông quầy cẩn thận, còn Mina thích cho mọi thứ vào giỏ hoa. Đôi khi biển hiệu và hàng hóa cũng về nhầm chỗ.", "Fern chăm cây, Ivo trông trà chiều. Vòi phun, mũ hay bình tưới sẽ khiến họ rời việc đang làm?",
    "Lulu muốn phơi vải trắng tinh. Pip chỉ nhìn biển trước cửa. Mang đồ từ khắp thị trấn đến mở tiệc bất ngờ nào.", "Chạm đất để đi, dùng WASD hoặc phím mũi tên. Trên điện thoại, bạn cũng có thể kéo cần ở góc dưới bên trái.",
    "Chạm đồ vật để tự đến gần và nhặt. Dùng E hoặc nút trên màn hình để nhặt và đặt. Khi đang cầm đồ, nhấn giữ rồi kéo trên màn hình, thả tay để đặt xuống.",
    "Giấu đồ trong giỏ hoa. Khi thả gần một vị trí phù hợp, đồ sẽ tự đặt lên đó. Xem đích đến trên nút.", "Vùng hình quạt là tầm nhìn của cư dân. Nếu thấy bạn cầm đồ của mình, họ sẽ đuổi theo. Gọi để thu hút người ở gần. Chuông vang xa hơn.",
    "Cứ thong thả, không có đếm ngược. Bị bắt chỉ khiến bạn trở về lề đường. Mở sổ hoặc trình đơn tạm dừng để dừng thời gian.", "Nếu bị kẹt, hãy dọn khu này trong trình đơn tạm dừng. Mọi món đồ đều tìm lại được. Trò đã hoàn thành vẫn được ghi lại. Dùng bản đồ để mang đồ sang khu khác.",
    "Đã đến · {zone}", "Ghi vào sổ · {task}", "Gọi", "Đợi chút…", "Thị trấn tạm nghỉ. Tiến độ tự động lưu.", "Thử giấu chiếc dép vào giỏ hoa bên phải.",
    "Chạm Gợi ý để xem dần manh mối. Bạn có thể làm theo bất kỳ thứ tự nào.", "Tiếng gì thế?", "Đợi đã, nhóc con!", "Nó đi đâu rồi?", "Lần sau nhẹ tay nhé!", "Nó đây rồi.",
    "Ướt sũng rồi!", "Một bó hoa táo?", "Ấm trà này… bị dột à?", "Tiệm hoa nhận bưu kiện à?", "Bưu kiện cũng cần giặt à?", "Cùng đi dã ngoại nào!", "Otto", "Mina",
    "Fern", "Ivo", "Lulu", "Pip", "Quầy rau quả", "Quầy hoa", "Giỏ hoa", "Đế chuông", "Khăn dã ngoại", "Bờ ao", "Bù nhìn", "Bàn trà", "Bàn đạp vòi phun", "Ghế dài",
    "Chậu giặt", "Đài phun nước", "Dây phơi", "Bưu cục", "Sân tiệc", "Dép", "Biển rau quả", "Biển hoa", "Táo", "Bánh mì", "Bắp cải",
    "Chuông", "Một cành hoa", "Mũ rơm", "Bình tưới", "Ấm trà", "Thùng gỗ", "Ô", "Dép làm vườn", "Tất đỏ", "Xà phòng", "Ruy băng", "Bưu kiện", "Biển bưu cục", "Biển giặt ủi"
  ],
"tr": [
    "Yaramaz rakun", "Kasabanın şaka defteri", "Kasaba iş başında, sen daha yeni uyandın. Birkaç eşyanın yerini değiştirip bugüne biraz neşe kat.",
    "Şakaya başla", "Şakaya devam", "Duraklat", "Devam et", "Şaka defteri", "Nasıl oynanır", "Kapat", "Bölgeyi düzenle", "Bu bölgedeki eşyalar yerine dönsün mü? Tamamlanan şakalar kalır. Diğer bölgelerden getirilenler de eski yerlerine döner.",
    "Yerine koy", "İptal", "Dokunarak yürü · WASD / oklar · E al veya bırak · Boşluk seslen", "Hareket", "Kasabanın üstten görünümü. Yaklaşıp almak için eşyaya, yürümek için yere dokun. E ile al veya bırak, boşlukla seslen.",
    "Seslen", "Al", "Bırak", "Baklava işaretli eşyaya yaklaşıp tekrar dene.", "Elinde · {item}", "Aldın · {item}", "Bıraktın · {item}", "Çiçek sepetine sakladın! Kasabalılar içini göremez.",
    "Seni yol kenarına bıraktılar. Eşya yerinde, defterdeki ilerlemen güvende.", "Defter kaydedildi", "Tarayıcı kayda izin vermiyor. Oynayabilirsin ama sayfayı kapatırsan devam edemezsin.",
    "Eski defter okunamadı. Yeni bir gün başladı.", "Yeni bir gün", "Deftere baştan başlansın mı? Mevcut ilerlemenin üzerine yazılacak.", "Ne tatlı bir karmaşa", "30 şaka da deftere girdi. Pip sana ıslak bir pati iziyle imzaladığı kartpostal gönderdi.",
    "Serbest şaka · Keşfe devam et", "İpucu", "Bir ipucu daha", "Defter ipuçları", "{count} / 30 şaka", "Sabah pazarı", "Bahçe",
    "Çamaşırhane yolu", "Otto tezgâhını kollar. Mina her şeyi çiçek sepetine koymak ister. Tabelalar ve ürünler bazen tezgâhlarını karıştırır.",
    "Fern bitkilere, Ivo ikindi çayına göz kulak olur. Fıskiye, şapka veya sulama kabı hangisini işinden alıkoyacak?", "Lulu bembeyaz çamaşır asmak ister. Pip sadece kapıdaki tabelaya bakar. Kasabanın dört yanından eşyalar getirip sürpriz bir parti ver.",
    "Yürümek için yere dokun, WASD veya okları kullan. Telefonda sol alttaki kolu da sürükleyebilirsin.", "Eşyaya dokununca yanına gidip alırsın. Alıp bırakmak için E veya ekrandaki düğmeyi kullan. Eşya taşırken ekrana basıp sürükle, bırakınca yere koyarsın.",
    "Eşyaları çiçek sepetine saklayabilirsin. Uygun bir yerin yakınına bırakınca eşya oraya oturur. Düğmedeki hedefi izle.", "Yelpaze biçimli alan sakinlerin görüşüdür. Eşyalarını taşıdığını görürlerse peşine düşerler. Seslenince yakındakiler gelir. Çan daha uzaktan duyulur.",
    "Acele etme, geri sayım yok. Yakalanırsan yol kenarına dönersin. Defteri veya duraklatma menüsünü açınca dünya durur.", "Takılırsan duraklatma menüsünden bölgeyi düzenle. Her eşya geri gelir, tamamlanan şakalar silinmez. Haritayla bölgeler arasında eşya taşıyabilirsin.",
    "Yeni bölge · {zone}", "Yeni kayıt · {task}", "Seslen", "Biraz bekle…", "Kasaba dinleniyor. İlerlemen otomatik kaydedilir.", "Önce terliği sağdaki çiçek sepetine sakla.",
    "İpuçlarını sırayla görmek için İpucu düğmesine dokun. Şakaları istediğin sırada yap.", "Neydi o?", "Bekle, ufaklık!", "Nereye gitti?", "Bir dahaki sefere daha yavaş!",
    "İşte burada.", "Sırılsıklam!", "Elma buketi mi?", "Bu çaydanlık sızıyor mu?", "Çiçekçi paket mi alıyor?", "Paketi de mi yıkayalım?", "Birlikte piknik yapalım!",
    "Otto", "Mina", "Fern", "Ivo", "Lulu", "Pip", "Manav", "Çiçekçi", "Çiçek sepeti", "Çan kaidesi", "Piknik örtüsü", "Gölet kenarı", "Korkuluk",
    "Çay masası", "Fıskiye pedalı", "Bank", "Çamaşır leğeni", "Süs havuzu", "Çamaşır ipi", "Postane", "Parti alanı", "Terlik", "Manav tabelası", "Çiçekçi tabelası",
    "Elma", "Ekmek", "Lahana", "Çan", "Bir çiçek", "Hasır şapka", "Sulama kabı", "Çaydanlık", "Ahşap sandık", "Şemsiye", "Bahçıvan terliği", "Kırmızı çorap",
    "Sabun", "Kurdele", "Paket", "Postane tabelası", "Çamaşırhane tabelası"
  ],
"id": [
    "Rakun Usil", "Buku keusilan kota kecil", "Kota sudah sibuk, kamu baru bangun. Pindahkan beberapa benda agar hari ini terasa berbeda.",
    "Mulai usil", "Lanjut usil", "Jeda", "Lanjutkan", "Buku keusilan", "Cara bermain", "Tutup", "Rapikan area", "Kembalikan barang di area ini ke tempat semula? Keusilan yang selesai tetap tercatat. Barang dari area lain juga akan dikembalikan.",
    "Kembalikan barang", "Batal", "Ketuk untuk jalan · WASD / panah · E ambil atau taruh · Spasi panggil", "Gerak", "Kota dilihat dari atas. Ketuk barang untuk mendekat dan mengambilnya, ketuk tanah untuk berjalan. E mengambil atau menaruh, Spasi memanggil.",
    "Panggil", "Ambil", "Taruh", "Dekati benda bertanda belah ketupat lalu coba lagi.", "Dibawa · {item}", "Diambil · {item}", "Ditaruh · {item}",
    "Tersembunyi di keranjang bunga! Warga tak bisa melihat isinya.", "Kamu dikembalikan ke tepi jalan. Barang tertinggal di tempat dan progresmu tetap tercatat.",
    "Buku tersimpan", "Peramban tidak mengizinkan penyimpanan. Kamu tetap bisa bermain, tetapi progres hilang saat halaman ditutup.", "Buku lama tidak terbaca. Hari baru dimulai.",
    "Hari yang baru", "Mulai buku dari awal? Progres saat ini akan ditimpa.", "Kota kacau yang menggemaskan", "Semua 30 keusilan tercatat. Pip mengirim kartu pos bertanda cap kaki yang masih basah.",
    "Bebas usil · Terus jelajahi kota", "Petunjuk", "Petunjuk lagi", "Petunjuk di buku", "{count} / 30 keusilan", "Pasar pagi", "Taman",
    "Cucian", "Otto menjaga lapaknya, sementara Mina ingin memasukkan segalanya ke keranjang bunga. Papan dan dagangan sesekali salah lapak.",
    "Fern merawat tanaman dan Ivo menjaga teh sore. Penyiram, topi, atau gembor mana yang bisa mengalihkan perhatian mereka?", "Lulu ingin menjemur kain paling putih. Pip cuma mengenali papan di pintu. Bawa barang dari penjuru kota untuk mengadakan pesta kejutan.",
    "Ketuk tanah, gunakan WASD atau tombol panah untuk berjalan. Di ponsel kamu juga bisa menyeret stik kiri bawah.", "Ketuk benda agar rakun mendekat dan mengambilnya. Gunakan E atau tombol aksi untuk mengambil dan menaruh. Saat membawa benda, tahan dan seret di layar, lalu lepaskan untuk menaruhnya.",
    "Sembunyikan barang di keranjang bunga. Taruh di dekat tempat yang sesuai agar barang otomatis menempel. Lihat tujuan pada tombol.", "Area berbentuk kipas menunjukkan pandangan warga. Pemilik yang melihatmu membawa barangnya akan mengejar. Panggil warga sekitar atau bunyikan lonceng agar terdengar lebih jauh.",
    "Santai saja, tak ada hitung mundur. Jika tertangkap, kamu hanya kembali ke tepi jalan. Membuka buku atau menu jeda menghentikan dunia.", "Jika buntu, rapikan area lewat menu jeda. Semua barang bisa ditemukan kembali dan keusilan yang selesai tetap tercatat. Gunakan peta untuk membawa barang antararea.",
    "Tiba di · {zone}", "Catatan baru · {task}", "Panggil", "Tunggu…", "Kota beristirahat. Progres tersimpan otomatis.", "Coba sembunyikan sandal di keranjang bunga sebelah kanan.",
    "Ketuk Petunjuk untuk melihat bantuan bertahap. Selesaikan tugas dalam urutan apa saja.", "Apa itu?", "Tunggu, si kecil!", "Ke mana perginya?", "Lain kali pelan-pelan, ya!",
    "Di sana.", "Basah kuyup!", "Buket apel?", "Teko ini bocor?", "Toko bunga menerima paket?", "Cuci paket juga?", "Ayo piknik bersama!", "Otto",
    "Mina", "Fern", "Ivo", "Lulu", "Pip", "Lapak sayur", "Lapak bunga", "Keranjang bunga", "Dudukan lonceng", "Tikar piknik", "Tepi kolam", "Orang-orangan sawah", "Meja teh",
    "Pedal penyiram", "Bangku", "Baskom cuci", "Air mancur", "Tali jemuran", "Kantor pos", "Panggung pesta", "Sandal", "Papan sayur", "Papan bunga",
    "Apel", "Roti", "Kubis", "Lonceng", "Setangkai bunga", "Topi jerami", "Gembor", "Teko", "Peti kayu", "Payung", "Sandal kebun", "Kaus kaki merah", "Sabun",
    "Pita", "Paket", "Papan pos", "Papan cucian"
  ],
"zh-TW": [
    "搗蛋浣熊", "一張小鎮的惡作劇手記", "小鎮正忙，你剛睡醒。搬動一點小東西，讓今天變得不太一樣。", "出門搗蛋", "繼續搗蛋", "暫停", "繼續", "搗蛋手記", "玩法", "合上", "整理本區", "把本區物件歸位？已完成的手記會保留，跨區物件也會送回原處。", "歸位物件", "算了",
    "點選走動 · WASD / 方向鍵 · E 拿放 · 空格叫喚", "移動", "俯視小鎮。點選物件靠近拿取，點選地面移動；E 拿放，空格叫喚。", "叫一聲", "拿起來", "放下來", "靠近帶菱形標記的物件，再試一次。", "抱著：{item}", "拿到了{item}", "放下了{item}",
    "藏進花籃了！居民看不見裡面。", "被請回路邊啦。東西留在原地，手記進度還在。", "手記已儲存", "瀏覽器未允許儲存；本次仍可遊玩，關閉頁面後無法續玩。", "舊手記無法讀取，已安全開始新一天。", "新的一天", "重新開始整本手記？當前進度會被替換。", "小鎮，亂得很可愛", "十八件小小的意外，湊成了特別的一天。居民們終於發現：你也只是想參加野餐。",
    "自由搗蛋 · 隨時繼續探索", "線索", "再提示一點", "手記線索", "{count} / 18 件小事", "早市", "花園", "洗衣巷", "奧托認真看攤，米娜總想把一切插進花籃。招牌和商品偶爾也會認錯家。", "阿蕨愛護花草，伊沃守著下午茶。噴頭、帽子和水壺，誰能讓他們放下手裡的事？",
    "露露要曬最白的布，皮普只認門口招牌。把全鎮的小東西帶來，辦一場不請自來的聚會。", "走一走：點選地面，或用方向鍵 / WASD。手機也可拖曳左下搖桿。", "拿與放：點選物件會自動走近拿取；E 或按鈕拿放。帶著物件按住畫面拖曳，鬆手就放下。", "藏與換：物件放在花籃裡會被藏好。放進設施附近會自動擺上去；留意按鈕上的目的地。",
    "看與聽：扇形是居民視野。拿著他的東西被看見會遭追趕；叫一聲能讓附近的人來檢視，鈴鐺傳得更遠。", "慢慢來：沒有倒計時。被抓只會退回路邊。開啟手記或暫停選單會暫停世界。", "卡住時：暫停中可整理本區。所有物件可找回，完成的手記不會復原。地圖可以帶著東西跨區旅行。", "來到{zone}",
    "手記添了一筆：{task}", "叫一聲", "稍等…", "世界休息一下。進度會自動儲存。", "先試試：把拖鞋藏進右邊的花籃。", "點線索逐步獲得幫助；完成順序自由。", "哪兒響？", "等等，小傢伙！", "放哪兒了？", "下次輕一點！", "原來在這兒。", "溼答答的！", "蘋果也能開花？",
    "這茶壺……漏雨？", "花店收快遞？", "包裹也要洗？", "一起野餐吧！", "奧托", "米娜", "阿蕨", "伊沃", "露露", "皮普", "果蔬攤", "花攤", "花籃", "鈴座", "野餐布", "池邊", "稻草人", "茶桌", "噴頭踏板", "長椅", "洗衣盆", "噴泉", "晾衣繩", "投遞屋",
    "聚會圓臺", "拖鞋", "果蔬招牌", "鮮花招牌", "蘋果", "麵包", "捲心菜", "鈴鐺", "一枝花", "草帽", "澆水壺", "茶壺", "木箱", "雨傘", "園丁拖鞋", "紅襪子", "肥皂", "絲帶", "包裹", "投遞招牌", "洗衣招牌"
  ],
"ru": [
    "Енот-проказник", "Блокнот городских проказ", "Городок уже шумит, а ты только проснулся. Переставь пару вещиц, и день пойдёт совсем иначе.",
    "Начать проказы", "Продолжить проказы", "Пауза", "Продолжить", "Блокнот проказ", "Как играть", "Закрыть", "Убраться в районе", "Разложить вещи в этом районе по местам? Записи об удавшихся проказах сохранятся. Вещи из других районов тоже вернутся на место.",
    "Вернуть вещи", "Отмена", "Иди касанием или клавишами WASD / стрелками · E взять или положить · Пробел позвать", "Движение", "Вид на городок сверху. Нажми на вещь, чтобы подойти и взять её, или на землю, чтобы идти. E берёт и кладёт вещи, пробел зовёт жителей.",
    "Позвать", "Взять", "Положить", "Подойди к вещи с ромбиком и попробуй ещё раз.", "В лапах · {item}", "Взято · {item}", "Оставлено · {item}", "Спрятано в корзине с цветами! Жители не видят, что внутри.",
    "Тебя отвели к обочине. Вещь осталась на месте, записи в блокноте целы.", "Блокнот сохранён", "Браузер не разрешает сохранение. Играть можно, но после закрытия страницы продолжить не получится.",
    "Старый блокнот не удалось прочитать. Начался новый день.", "Новый день", "Начать блокнот заново? Текущий прогресс будет заменён.", "Прелестный переполох",
    "Все 30 проказ в блокноте. Пип прислал тебе открытку и расписался мокрой лапкой.", "Свободные проказы · Исследуй городок",
    "Подсказка", "Ещё подсказка", "Подсказки в блокноте", "Проказы {count} / 30", "Утренний рынок", "Сад", "Прачечная", "Отто сторожит прилавок, а Мина всё норовит поставить в корзину с цветами. Иногда вывески и товары путают свои места.",
    "Ферн ухаживает за цветами, Иво бережёт чай. Что отвлечёт их от дел — разбрызгиватель, шляпа или лейка?", "Лулу сушит белоснежное бельё, а Пип верит вывеске у двери. Собери вещицы со всего городка и устрой праздник-сюрприз.",
    "Нажми на землю, используй WASD или стрелки. На телефоне можно двигать джойстик слева внизу.", "Нажми на предмет, и енот сам подойдёт и возьмёт его. Бери и клади вещи клавишей E или кнопкой. С вещью в лапах нажми на экран и потяни, затем отпусти, чтобы положить её.",
    "В корзине с цветами можно прятать вещи. Рядом с подходящим местом предмет встанет на него сам. Цель указана на кнопке.",
    "Секторы показывают, куда смотрят жители. Если хозяин заметит тебя со своей вещью, он погонится за тобой. Позови, чтобы привлечь соседей. Колокольчик слышно дальше.",
    "Не спеши, время не ограничено. Если тебя поймают, ты просто вернёшься на обочину. Блокнот и меню паузы останавливают игру.", "Если застрял, наведи порядок в районе через меню паузы. Все предметы можно вернуть, записи о проказах сохранятся. Карта позволяет переносить вещи между районами.",
    "Ты на месте · {zone}", "Новая запись · {task}", "Позвать", "Секунду…", "Городок отдыхает. Прогресс сохраняется автоматически.", "Для начала спрячь тапок в корзину с цветами справа.",
    "Нажми «Подсказка», чтобы получать советы по шагам. Порядок проказ любой.", "Откуда этот звук?", "Постой, малыш!", "Куда он делся?", "В другой раз потише!",
    "Вот он.", "Промокло насквозь!", "Букет яблок?", "Этот чайник протекает?", "Теперь в цветочном принимают посылки?", "Посылку тоже постирать?", "Устроим пикник!",
    "Отто", "Мина", "Ферн", "Иво", "Лулу", "Пип", "Овощная лавка", "Цветочная лавка", "Цветочная корзина", "Стойка звонка", "Плед для пикника", "Берег пруда",
    "Пугало", "Чайный стол", "Педаль полива", "Скамья", "Таз для стирки", "Фонтан", "Бельевая верёвка", "Почта", "Площадка праздника", "Тапок", "Вывеска овощной лавки",
    "Вывеска цветочной лавки", "Яблоко", "Хлеб", "Капуста", "Колокольчик", "Цветок", "Соломенная шляпа", "Лейка", "Чайник", "Деревянный ящик", "Зонт", "Тапок садовника",
    "Красный носок", "Мыло", "Лента", "Посылка", "Вывеска почты", "Вывеска прачечной"
  ],
"it": [
    "Procione birichino", "Diario degli scherzi in città", "La città è già in fermento e tu ti sei appena svegliato. Sposta qualche oggetto per rendere speciale questa giornata.",
    "Via agli scherzi", "Continua gli scherzi", "Pausa", "Riprendi", "Diario degli scherzi", "Come si gioca", "Chiudi", "Riordina la zona", "Rimettere tutto in ordine in questa zona? Gli scherzi riusciti restano nel diario. Anche gli oggetti portati da altre zone tornano al loro posto.",
    "Rimetti a posto", "Annulla", "Tocca per camminare · WASD / frecce · E prendi o posa · Spazio chiama", "Movimento", "Città vista dall’alto. Tocca un oggetto per avvicinarti e prenderlo, tocca il suolo per camminare. E prende o posa, la barra spaziatrice chiama.",
    "Chiama", "Prendi", "Posa", "Avvicinati a un oggetto contrassegnato da un rombo e riprova.", "In mano · {item}", "Preso · {item}", "Posato · {item}",
    "Al sicuro nel cesto di fiori! Gli abitanti non vedono cosa c’è dentro.", "Ti hanno riportato al bordo della strada. L’oggetto resta dov’era e i progressi nel diario sono al sicuro.",
    "Diario salvato", "Il browser non consente il salvataggio. Puoi giocare, ma chiudendo la pagina perderai i progressi.", "Impossibile leggere il vecchio diario. È iniziato un nuovo giorno.",
    "Un nuovo giorno", "Ricominciare il diario? I progressi attuali saranno sostituiti.", "Che delizioso trambusto", "Hai annotato tutti e 30 gli scherzi. Pip ti manda una cartolina firmata con l’impronta di una zampa bagnata.",
    "Scherzi liberi · Continua a esplorare", "Indizio", "Altro indizio", "Indizi del diario", "{count} / 30 scherzi", "Mercato della mattina",
    "Giardino", "Corridoio della lavanderia", "Otto sorveglia il banco e Mina vorrebbe infilare tutto nel cesto di fiori. Ogni tanto le insegne e la merce sbagliano banco.",
    "Fern cura le piante e Ivo sorveglia il tè del pomeriggio. A distrarli sarà l’irrigatore, il cappello o l’annaffiatoio?",
    "Lulu vuole stendere panni bianchissimi e Pip si fida solo dell’insegna alla porta. Porta oggetti da tutta la città per una festa a sorpresa.", "Tocca il terreno o usa WASD o le frecce per camminare. Sul telefono puoi anche trascinare la levetta in basso a sinistra.",
    "Tocca un oggetto per avvicinarti e prenderlo. Usa E o il pulsante per prenderlo o posarlo. Quando lo porti, tieni premuto e trascina sullo schermo. Rilascia per posarlo.",
    "Nascondi gli oggetti nel cesto di fiori. Posali vicino a un punto adatto per sistemarli al loro posto. Guarda la destinazione sul pulsante.",
    "Il ventaglio mostra il campo visivo degli abitanti. Se ti vedono con un loro oggetto ti inseguono. Chiama per attirare i vicini. La campanella si sente più lontano.",
    "Non c’è conto alla rovescia. Se ti prendono torni solo al bordo della strada. Aprire il diario o il menu di pausa ferma il tempo.", "Se ti blocchi, riordina la zona dal menu di pausa. Puoi recuperare tutti gli oggetti senza perdere gli scherzi completati. Usa la mappa per portarli da una zona all’altra.",
    "Sei qui · {zone}", "Nuova nota · {task}", "Chiama", "Un attimo…", "La città si riposa. I progressi si salvano automaticamente.", "Prova a nascondere la pantofola nel cesto di fiori a destra.",
    "Tocca Indizio per avere aiuti graduali. Completa gli scherzi nell’ordine che vuoi.", "Cos’era quel rumore?", "Aspetta, piccolino!", "Dove è andato?", "Più piano la prossima volta!",
    "Eccolo qui.", "Tutto fradicio!", "Un bouquet di mele?", "Questa teiera perde?", "Il fioraio riceve pacchi?", "Laviamo anche il pacco?", "Facciamo un picnic!",
    "Otto", "Mina", "Fern", "Ivo", "Lulu", "Pip", "Banco di ortaggi", "Banco di fiori", "Cesto di fiori", "Base del campanello", "Telo da picnic", "Bordo dello stagno",
    "Spaventapasseri", "Tavolo da tè", "Pedale dell’irrigatore", "Panchina", "Bacinella", "Fontana", "Filo da bucato", "Ufficio postale", "Pedana della festa",
    "Pantofola", "Insegna degli ortaggi", "Insegna dei fiori", "Mela", "Pane", "Cavolo", "Campanella", "Fiore", "Cappello di paglia", "Annaffiatoio", "Teiera",
    "Cassa di legno", "Ombrello", "Pantofola da giardino", "Calzino rosso", "Sapone", "Nastro", "Pacco", "Insegna della posta", "Insegna della lavanderia"
  ]};
const tasks={
'zh-CN':['拖鞋开花：把早市拖鞋藏进花篮','今天卖什么？交换两块摊位招牌','苹果花束：让米娜把苹果送进花篮','摊主离岗：让奥托走到街角另一端','咚！让卷心菜碰响铃座','借来的午餐：野餐布上放苹果和面包','稻草人的新帽子','园丁拖鞋泡个澡','让阿蕨找回湿拖鞋','漏雨的下午茶：让伊沃发现茶桌上的浇水壶','用木箱压住喷头踏板','让居民走进喷头的水花','一只红袜子，一盆粉色布','喷泉也想洗泡泡浴','花店收快递？让皮普看见屋前鲜花招牌','把稻草人的帽子晾起来','让露露把包裹当衣物洗','收尾：聚会圆台放铃铛、鲜花和丝带，再在旁边叫唤'],
en:['A slipper in bloom: hide the market slipper in the basket','What do we sell? Swap the two stall signs','Apple bouquet: let Mina take an apple to her basket','Off duty: lure Otto to the far side of the corner','Clang! Put the cabbage against the bell stand','Borrowed lunch: apple and bread on the picnic blanket','A new hat for the scarecrow','Give the garden slipper a bath','Let Fern retrieve the soggy slipper','Leaky tea: let Ivo find a watering can on the tea table','Hold the sprinkler pedal down with the crate','Bring a neighbour into the sprinkler spray','One red sock, one pink wash','Give the fountain a bubble bath','Flower delivery? Let Pip see a flower sign by the hut','Hang the scarecrow’s hat on the clothesline','Let Lulu wash a parcel as laundry','Finale: bell, flower and ribbon on the party circle, then chirp beside it'],
"vi": [
    "Dép nở hoa. Giấu dép ở chợ vào giỏ hoa", "Hôm nay bán gì? Đổi biển hai quầy", "Bó táo. Để Mina cho táo vào giỏ hoa",
    "Dụ Otto rời quầy đi đến đầu kia của phố", "Boong! Dùng bắp cải làm đế chuông reo", "Bữa trưa mượn tạm. Bày táo và bánh mì lên khăn dã ngoại", "Mũ mới cho bù nhìn",
    "Cho dép làm vườn đi tắm", "Để Fern tìm lại dép ướt", "Trà chiều bị dột. Để Ivo thấy bình tưới trên bàn trà", "Dùng thùng gỗ đè bàn đạp vòi phun",
    "Dụ cư dân bước vào làn nước phun", "Một chiếc tất đỏ, một chậu vải hồng", "Đài phun nước cũng muốn tắm bọt", "Tiệm hoa nhận bưu kiện? Để Pip thấy biển hoa trước bưu cục",
    "Phơi mũ của bù nhìn", "Để Lulu giặt bưu kiện như quần áo", "Đặt chuông, hoa và ruy băng lên sân tiệc rồi đứng cạnh đó gọi"
  ],
"tr": [
    "Çiçek açan terlik. Pazar terliğini çiçek sepetine sakla", "Bugün ne satıyoruz? İki tezgâhın tabelalarını değiştir", "Elma buketi. Mina elmayı çiçek sepetine koysun",
    "Otto’yu tezgâhtan sokağın öbür ucuna götür", "Çın! Lahanayla çan kaidesini çaldır", "Ödünç öğle yemeği. Piknik örtüsüne elma ve ekmek koy",
    "Korkuluğa yeni şapka", "Bahçıvan terliğini ıslat", "Fern ıslak terliği bulsun", "Yağmurlu çay saati. Ivo çay masasında sulama kabını görsün",
    "Fıskiye pedalına ahşap sandık koy", "Bir kasabalıyı fıskiyenin altına çek", "Bir kırmızı çorap, bir leğen pembe çamaşır", "Süs havuzuna köpük banyosu", "Çiçekçi paket mi alıyor? Pip postanedeki çiçekçi tabelasını görsün",
    "Korkuluğun şapkasını ipe as", "Lulu paketi çamaşır gibi yıkasın", "Parti alanına çan, çiçek ve kurdele koy. Yakında seslen"
  ],
"id": [
    "Sandal mekar. Sembunyikan sandal pasar di keranjang bunga", "Jual apa hari ini? Tukar kedua papan lapak", "Buket apel. Buat Mina menaruh apel di keranjang bunga",
    "Pancing Otto meninggalkan lapak hingga ujung jalan", "Ting! Bunyikan dudukan lonceng dengan kubis", "Bekal pinjaman. Letakkan apel dan roti di tikar piknik",
    "Topi baru untuk orang-orangan sawah", "Mandikan sandal kebun", "Buat Fern menemukan sandalnya yang basah", "Hujan saat minum teh. Buat Ivo melihat gembor di meja teh",
    "Tekan pedal penyiram dengan peti kayu", "Pancing warga masuk ke semprotan air", "Satu kaus kaki merah, sebaskom kain merah muda", "Air mancur juga ingin mandi busa",
    "Toko bunga menerima paket? Buat Pip melihat papan bunga di kantor pos", "Jemur topi orang-orangan sawah", "Buat Lulu mencuci paket seperti pakaian",
    "Taruh lonceng, bunga dan pita di panggung pesta, lalu panggil dari dekat"
  ],
"zh-TW": ["拖鞋開花：把早市拖鞋藏進花籃","今天賣什麼？交換兩塊攤位招牌","蘋果花束：讓米娜把蘋果送進花籃","攤主離崗：讓奧托走到街角另一端","咚！讓捲心菜碰響鈴座","借來的午餐：野餐布上放蘋果和麵包","稻草人的新帽子","園丁拖鞋泡個澡","讓阿蕨找回溼拖鞋","漏雨的下午茶：讓伊沃發現茶桌上的澆水壺","用木箱壓住噴頭踏板","讓居民走進噴頭的水花","一隻紅襪子，一盆粉色布","噴泉也想洗泡泡浴","花店收快遞？讓皮普看見屋前鮮花招牌","把稻草人的帽子晾起來","讓露露把包裹當衣物洗","收尾：聚會圓臺放鈴鐺、鮮花和絲帶，再在旁邊叫喚"],
"ru": [
    "Цветущий тапок. Спрячь тапок с рынка в корзину с цветами", "Чем торгуем? Поменяй местами вывески лавок", "Яблочный букет. Пусть Мина отнесёт яблоко в корзину с цветами",
    "Вымани Отто к другому концу улицы", "Дзынь! Позвони капустой по стойке звонка", "Обед взаймы. Положи яблоко и хлеб на плед", "Новая шляпа для пугала",
    "Искупай тапок садовника", "Пусть Ферн найдёт мокрый тапок", "Чай под дождём. Пусть Иво увидит лейку на чайном столе", "Прижми педаль полива деревянным ящиком",
    "Замани жителя под струи воды", "Один красный носок и таз розового белья", "Фонтан тоже хочет пенную ванну", "Цветочная почта? Пусть Пип увидит цветочную вывеску у почты",
    "Повесь шляпу пугала сушиться", "Пусть Лулу постирает посылку вместе с бельём", "Положи на площадку колокольчик, цветок и ленту. Позови рядом"
  ],
"it": [
    "Pantofola in fiore. Nascondi quella del mercato nel cesto di fiori", "Cosa vendiamo oggi? Scambia le insegne dei due banchi", "Mazzo di mele. Fai portare la mela a Mina nel cesto di fiori",
    "Attira Otto dal banco all’altro capo della strada", "Din! Suona il campanello con il cavolo", "Pranzo in prestito. Metti mela e pane sul telo da picnic",
    "Un cappello nuovo per lo spaventapasseri", "Fai fare un bagno alla pantofola da giardino", "Fai ritrovare a Fern la pantofola bagnata", "Tè sotto la pioggia. Fai notare a Ivo l’annaffiatoio sul tavolo da tè",
    "Tieni premuto il pedale dell’irrigatore con la cassa", "Attira un abitante sotto gli spruzzi", "Un calzino rosso e una bacinella di panni rosa",
    "Anche la fontana vuole un bagno di schiuma", "Pacchi dal fioraio? Mostra a Pip l’insegna dei fiori davanti alla posta", "Stendi il cappello dello spaventapasseri",
    "Fai lavare il pacco a Lulu come se fosse bucato", "Posa campanella, fiore e nastro sulla pedana della festa, poi chiama lì vicino"
  ]};
const hints={
'zh-CN':[
['篮子能挡住居民视线。','拖鞋在奥托摊位右下。拿起后绕过中央花坛，靠近右下花篮再放下。'],['招牌也是可以搬的物件。','把果蔬牌放到花摊，再把鲜花牌放到果蔬摊。完成后仍可借走牌子。'],['米娜会照料放在花摊上的东西。','先把果蔬牌放在花摊，奥托就不急着认领了。把苹果放在花摊，退开或叫唤引米娜过来。也可先引开奥托。'],['声音或失窃物都能引人离岗。','在奥托附近叫一声，等他过来再走远些叫。或者拿他的东西，引他追到右边。'],['卷心菜又圆又重。','把卷心菜放在中央偏左的铃座。铃声会同时吸引两个人。'],['一张野餐布需要两种点心。','先将面包放到左下野餐布，再带来苹果。苹果被米娜藏起后也可取回。'],['园丁的草帽可以借给另一个头。','将草帽放到花园左上的稻草人旁。'],['水会留下痕迹。','把园丁拖鞋放到池边，拿起时仍然是湿的。'],['阿蕨会找回自己看见的失物。','湿拖鞋留在池边或放到阿蕨面前，退开并等他搬回原处。'],['伊沃会查看自己的茶桌。','把浇水壶放到右上茶桌，再叫一声让伊沃靠近它。'],['有些重物只能慢慢拖。','木箱在花园下方。拿住它移到喷头踏板，再放下。'],['喷头需要持续压着。','保持木箱在踏板上，在喷头旁叫唤；也可以拿着居民的物品引他追来。'],['红色会染到水里。','把红袜子放到左上洗衣盆。'],['肥皂碰到流动的水会怎样？','把肥皂放在中央喷泉旁。'],['有些东西要从另一条街带过来。','从早市带鲜花招牌到洗衣巷右下投递屋，叫唤引皮普来读。'],['先给稻草人戴过帽子，也可以稍后补做。','从花园拿草帽，用地图带到洗衣巷，放在右上晾衣绳旁。'],['露露习惯洗盆里的所有东西。','把包裹放到左上洗衣盆，叫一声让露露注意它。'],['跨区收集的东西也可以凑成礼物。','带早市铃铛、一枝花和洗衣巷丝带到左下圆台，逐件放好，空手在旁边叫一声。'] ],
en:[
['A basket blocks curious eyes.','The slipper is below-right of Otto’s stall. Pick it up, go around the middle planter and drop it beside the basket at lower right.'],['Signs are movable objects too.','Put the produce sign at the flower stall and the flower sign at the produce stall. You can borrow them again later.'],['Mina tends things left at her stall.','A produce sign at the flower stall confuses Otto. Put the apple there and call Mina over. Or distract Otto first, then deliver it.'],['Noise or stolen possessions can draw someone away.','Chirp near Otto, wait for him, then move farther away and chirp again. Or carry his things and lead a chase to the right.'],['A cabbage is round and rather heavy.','Drop the cabbage beside the bell stand near the centre-left. The ring attracts both neighbours.'],['A picnic needs two snacks.','Put bread on the lower-left blanket, then bring the apple. You can retrieve an apple from Mina’s basket.'],['The gardener’s hat fits another head.','Put the straw hat beside the scarecrow in the upper-left garden.'],['Water leaves a lasting trace.','Drop the garden slipper at the pond edge. It stays wet when picked up.'],['Fern retrieves belongings he can see.','Leave the wet slipper at the pond or in front of Fern. Step back and let him carry it home.'],['Ivo checks his tea table.','Put the watering can on the upper-right tea table, then chirp to bring Ivo close.'],['Heavy objects move slowly.','Take the crate from the lower garden to the sprinkler pedal and put it down.'],['The pedal needs to stay pressed.','Leave the crate on the pedal and chirp by the sprinkler. You can also lure a chase through the spray.'],['Red dye runs in water.','Put the red sock in the wash tub at upper left.'],['Soap loves running water.','Put the soap beside the central fountain.'],['Some props need a trip across town.','Carry the flower sign from the market to the lower-right delivery hut. Chirp to bring Pip over to read it.'],['The scarecrow can borrow the hat before or after this.','Take the hat from the garden to Laundry Lane using the map, then drop it by the upper-right clothesline.'],['Lulu washes whatever is in the tub.','Put the parcel in the upper-left wash tub. Chirp to get Lulu’s attention.'],['Small things from far apart make a lovely present.','Bring the market bell, a flower and the laundry ribbon to the lower-left circle. Put them all down, then chirp beside them.'] ],
"vi": [
    ["Cư dân không nhìn thấy đồ trong giỏ.","Nhặt dép ở góc dưới bên phải quầy Otto. Vòng qua bồn hoa giữa chợ, đến giỏ hoa dưới bên phải rồi đặt dép xuống."],
    ["Biển hiệu cũng mang đi được.","Đặt biển rau quả ở quầy hoa rồi mang biển hoa sang quầy rau quả. Xong rồi vẫn có thể mượn biển."], ["Mina chăm sóc mọi thứ trên quầy hoa.","Đặt biển rau quả ở quầy hoa để Otto bớt vội đòi lại đồ. Đặt táo ở quầy hoa, lùi ra hoặc gọi Mina đến. Cũng có thể dụ Otto đi trước."],
    ["Tiếng gọi hay món đồ bị lấy đều có thể dụ người rời chỗ.","Gọi gần Otto. Khi ông ấy đến, đi xa hơn và gọi tiếp. Hoặc lấy đồ của Otto để ông ấy đuổi sang phải."],
    ["Bắp cải vừa tròn vừa nặng.","Đặt bắp cải lên đế chuông hơi lệch trái giữa chợ. Tiếng chuông sẽ thu hút cả hai người."], ["Khăn dã ngoại cần hai món ăn.","Đặt bánh mì trên khăn dã ngoại phía dưới bên trái rồi mang táo đến. Nếu Mina đã giấu táo, bạn có thể lấy lại."],
    ["Mũ rơm của người làm vườn cũng vừa một cái đầu khác.","Đặt mũ rơm cạnh bù nhìn ở góc trên bên trái vườn."], ["Nước để lại dấu vết.","Đặt dép làm vườn ở bờ ao. Khi nhặt lại dép vẫn ướt."],
    ["Fern sẽ lấy lại đồ bị mất nếu nhìn thấy.","Để dép ướt ở bờ ao hoặc trước mặt Fern, lùi lại và đợi Fern mang về chỗ cũ."], ["Ivo thường kiểm tra bàn trà.","Đặt bình tưới trên bàn trà ở góc trên bên phải rồi gọi để Ivo đến gần."],
    ["Vật nặng chỉ kéo chậm được.","Thùng gỗ ở phía dưới vườn. Kéo nó đến bàn đạp vòi phun rồi thả xuống."], ["Phải giữ bàn đạp luôn bị đè.","Giữ thùng gỗ trên bàn đạp và gọi bên vòi phun. Hoặc lấy đồ của cư dân để họ đuổi theo vào làn nước."],
    ["Màu đỏ sẽ loang trong nước.","Thả tất đỏ vào chậu giặt ở góc trên bên trái."], ["Xà phòng gặp nước chảy thì sao?","Đặt xà phòng cạnh đài phun nước ở giữa."],
    ["Có món phải mang từ phố khác đến.","Mang biển hoa từ chợ đến bưu cục ở góc dưới bên phải khu giặt ủi. Gọi Pip đến đọc biển."], ["Có thể cho bù nhìn đội mũ trước hoặc làm sau.","Lấy mũ rơm trong vườn, dùng bản đồ sang khu giặt ủi rồi đặt cạnh dây phơi phía trên bên phải."],
    ["Lulu giặt mọi thứ trong chậu.","Để bưu kiện vào chậu giặt phía trên bên trái rồi gọi Lulu."], ["Đồ từ nhiều khu khác nhau có thể ghép thành quà.","Mang chuông và hoa ở chợ cùng ruy băng khu giặt ủi đến sân tiệc dưới bên trái. Đặt từng món xuống rồi gọi bên cạnh khi tay không."]
  ],
"tr": [
    ["Kasabalılar sepetin içini göremez.","Terlik Otto’nun tezgâhının sağ altında. Al, ortadaki çiçekliği dolaş ve sağ alttaki sepete bırak."],
    ["Tabelalar da taşınabilir.","Manav tabelasını çiçekçiye, sonra çiçekçi tabelasını manava koy. Şaka bitince de tabelaları alabilirsin."],
    ["Mina çiçek tezgâhındaki her şeyle ilgilenir.","Önce manav tabelasını çiçekçiye koy ki Otto acele etmesin. Elmayı çiçek tezgâhına bırak, uzaklaş veya Mina’ya seslen. Önce Otto’yu da uzaklaştırabilirsin."],
    ["Ses veya kayıp bir eşya kasabalıyı yerinden kaldırabilir.","Otto’nun yanında seslen. Gelince biraz uzaklaşıp tekrar seslen. Ya da eşyasını alıp seni sağa kadar kovalamasını sağla."],
    ["Lahana yuvarlak ve ağırdır.","Lahanayı merkezin biraz solundaki çan kaidesine bırak. İkisi de sese gelir."], ["Piknik örtüsüne iki yiyecek gerek.","Sol alttaki piknik örtüsüne ekmeği koy, ardından elmayı getir. Mina saklasa bile elmayı geri alabilirsin."],
    ["Bahçıvanın hasır şapkası başka bir başa da olur.","Hasır şapkayı bahçenin sol üstündeki korkuluğa bırak."], ["Su iz bırakır.","Bahçıvan terliğini gölet kenarına bırak. Geri aldığında hâlâ ıslak olur."],
    ["Fern kayıp eşyasını görünce geri alır.","Islak terliği gölet kenarına veya Fern’in önüne bırak. Uzaklaşıp yerine götürmesini bekle."],
    ["Ivo çay masasını kontrol eder.","Sulama kabını sağ üstteki çay masasına bırakıp Ivo’ya seslen."], ["Ağır eşyaları ancak yavaşça sürükleyebilirsin.","Ahşap sandık bahçenin alt tarafında. Fıskiye pedalına sürükleyip bırak."],
    ["Fıskiye pedalı basılı kalmalı.","Sandığı pedalda tutup fıskiyenin yanında seslen. Birinin eşyasını alıp seni suya kadar kovalamasını da sağlayabilirsin."],
    ["Kırmızı boya suya karışır.","Kırmızı çorabı sol üstteki çamaşır leğenine bırak."], ["Sabun akan suya değerse ne olur?","Sabunu ortadaki süs havuzunun yanına bırak."],
    ["Bazı eşyalar başka sokaklardan gelir.","Pazardaki çiçekçi tabelasını çamaşırhanenin sağ altındaki postaneye götür. Pip’i seslenerek çağır."],
    ["Korkuluğa şapkayı önce de sonra da takabilirsin.","Bahçeden hasır şapkayı al. Haritayla çamaşırhaneye gidip sağ üstteki çamaşır ipine bırak."],
    ["Lulu leğendeki her şeyi yıkar.","Paketi sol üstteki leğene koy ve Lulu’ya seslen."], ["Farklı bölgelerden eşyalar birleşip hediyeye dönüşebilir.","Pazardan çan ve çiçek, çamaşırhaneden kurdele getir. Sol alttaki parti alanına tek tek bırak. Ellerin boşken yanında seslen."]
  ],
"id": [
    ["Warga tak bisa melihat isi keranjang.","Ambil sandal di kanan bawah lapak Otto. Putari taman bunga tengah, lalu taruh sandal di keranjang bunga kanan bawah."],
    ["Papan lapak juga bisa dibawa.","Taruh papan sayur di lapak bunga, lalu papan bunga di lapak sayur. Setelah selesai, papannya masih bisa dipinjam."],
    ["Mina merawat apa pun di lapak bunga.","Taruh papan sayur di lapak bunga agar Otto tidak buru-buru mengambil barangnya. Taruh apel di sana, menjauh atau panggil Mina. Kamu juga bisa memancing Otto pergi dulu."],
    ["Suara atau barang yang diambil bisa memancing warga pergi.","Panggil di dekat Otto. Saat ia mendekat, menjauhlah dan panggil lagi. Atau ambil barangnya agar ia mengejarmu ke kanan."],
    ["Kubis itu bulat dan berat.","Taruh kubis di dudukan lonceng sedikit ke kiri dari tengah pasar. Bunyinya menarik perhatian keduanya."], ["Tikar piknik butuh dua jenis makanan.","Taruh roti di tikar kiri bawah, lalu bawa apel. Apel yang disembunyikan Mina bisa diambil kembali."],
    ["Topi jerami tukang kebun juga pas di kepala lain.","Letakkan topi jerami di samping orang-orangan sawah di kiri atas taman."], ["Air meninggalkan bekas.","Taruh sandal kebun di tepi kolam. Saat diambil kembali, sandal masih basah."],
    ["Fern mengambil kembali barang hilang yang dilihatnya.","Tinggalkan sandal basah di tepi kolam atau di depan Fern. Menjauhlah dan tunggu Fern mengembalikannya."],
    ["Ivo memeriksa meja tehnya.","Taruh gembor di meja teh kanan atas, lalu panggil Ivo agar mendekat."], ["Barang berat hanya bisa diseret perlahan.","Peti kayu ada di bagian bawah taman. Seret ke pedal penyiram lalu lepaskan."],
    ["Pedal penyiram harus tetap tertekan.","Biarkan peti di atas pedal, lalu panggil di dekat penyiram. Bisa juga bawa barang warga agar ia mengejarmu ke semburan air."], ["Warna merah luntur di air.","Masukkan kaus kaki merah ke baskom cuci kiri atas."],
    ["Apa yang terjadi jika sabun kena air mengalir?","Letakkan sabun di dekat air mancur tengah."], ["Ada barang yang perlu dibawa dari jalan lain.","Bawa papan bunga dari pasar ke kantor pos di kanan bawah area cucian. Panggil Pip untuk membacanya."],
    ["Orang-orangan sawah boleh memakai topi sebelum atau sesudah tugas ini.","Ambil topi jerami di taman. Gunakan peta ke area cucian lalu letakkan di tali jemuran kanan atas."],
    ["Lulu mencuci semua isi baskom.","Taruh paket di baskom kiri atas lalu panggil Lulu."], ["Kumpulan benda dari area berbeda bisa jadi hadiah.","Bawa lonceng dan bunga dari pasar serta pita dari area cucian ke panggung kiri bawah. Taruh satu per satu lalu panggil dari dekat dengan tangan kosong."]
  ],
"zh-TW": [
    ["籃子能擋住居民視線。","拖鞋在奧托攤位右下。拿起後繞過中央花壇，靠近右下花籃再放下。"], ["招牌也是可以搬的物件。","把果蔬牌放到花攤，再把鮮花牌放到果蔬攤。完成後仍可借走牌子。"], ["米娜會照料放在花攤上的東西。","先把果蔬牌放在花攤，奧托就不急著認領了。把蘋果放在花攤，退開或叫喚引米娜過來。也可先引開奧托。"],
    ["聲音或失竊物都能引人離崗。","在奧托附近叫一聲，等他過來再走遠些叫。或者拿他的東西，引他追到右邊。"], ["捲心菜又圓又重。","把捲心菜放在中央偏左的鈴座。鈴聲會同時吸引兩個人。"], ["一張野餐布需要兩種點心。","先將麵包放到左下野餐布，再帶來蘋果。蘋果被米娜藏起後也可取回。"],
    ["園丁的草帽可以借給另一個頭。","將草帽放到花園左上的稻草人旁。"], ["水會留下痕跡。","把園丁拖鞋放到池邊，拿起時仍然是溼的。"], ["阿蕨會找回自己看見的失物。","溼拖鞋留在池邊或放到阿蕨面前，退開並等他搬回原處。"], ["伊沃會檢視自己的茶桌。","把澆水壺放到右上茶桌，再叫一聲讓伊沃靠近它。"],
    ["有些重物只能慢慢拖。","木箱在花園下方。拿住它移到噴頭踏板，再放下。"], ["噴頭需要持續壓著。","保持木箱在踏板上，在噴頭旁叫喚；也可以拿著居民的物品引他追來。"], ["紅色會染到水裡。","把紅襪子放到左上洗衣盆。"], ["肥皂碰到流動的水會怎樣？","把肥皂放在中央噴泉旁。"],
    ["有些東西要從另一條街帶過來。","從早市帶鮮花招牌到洗衣巷右下投遞屋，叫喚引皮普來讀。"], ["先給稻草人戴過帽子，也可以稍後補做。","從花園拿草帽，用地圖帶到洗衣巷，放在右上晾衣繩旁。"], ["露露習慣洗盆裡的所有東西。","把包裹放到左上洗衣盆，叫一聲讓露露注意它。"], ["跨區收集的東西也可以湊成禮物。","帶早市鈴鐺、一枝花和洗衣巷絲帶到左下圓臺，逐件放好，空手在旁邊叫一聲。"]
  ],
"ru": [
    ["Жители не видят, что в корзине.","Тапок справа внизу от прилавка Отто. Возьми его, обойди клумбу в центре и положи в корзину справа внизу."],
    ["Вывески тоже можно переносить.","Отнеси овощную вывеску в цветочную лавку, а цветочную — в овощную. После этого вывески всё ещё можно брать."],
    ["Мина заботится обо всём, что лежит на цветочном прилавке.","Сначала отнеси овощную вывеску к цветам, чтобы Отто не спешил за яблоком. Оставь яблоко на цветочном прилавке и отойди или позови Мину. Можно сперва отвлечь Отто."],
    ["Звук или пропажа могут заставить жителя уйти с места.","Позови рядом с Отто. Когда он подойдёт, отойди и позови снова. Или возьми его вещь и беги вправо, чтобы он погнался за тобой."],
    ["Капуста круглая и тяжёлая.","Положи капусту на стойку чуть левее центра. Звон привлечёт обоих жителей."], ["На пледе нужны два вида угощений.","Отнеси хлеб на плед слева внизу, затем принеси яблоко. Если Мина спрятала его, забери обратно."],
    ["Соломенная шляпа садовника подойдёт и другой голове.","Положи соломенную шляпу у пугала слева вверху в саду."], ["Вода оставляет следы.","Оставь тапок садовника у пруда. Когда поднимешь, он всё ещё будет мокрым."],
    ["Ферн забирает потерянные вещи, если замечает их.","Оставь мокрый тапок у пруда или перед Ферном. Отойди и подожди, пока он вернёт тапок на место."],
    ["Иво проверяет свой чайный стол.","Поставь лейку на чайный стол справа вверху и позови Иво."], ["Тяжёлые вещи можно только медленно волочить.","Ящик внизу сада. Дотащи его до педали полива и положи сверху."],
    ["Педаль полива должна оставаться нажатой.","Оставь ящик на педали и позови у разбрызгивателя. Можно взять вещь жителя, чтобы он побежал за тобой под струи."], ["Красный краситель переходит в воду.","Положи красный носок в таз слева вверху."],
    ["Что будет, если мыло попадёт в поток воды?","Положи мыло рядом с фонтаном в центре."], ["Некоторые вещи нужно принести с другой улицы.","Принеси цветочную вывеску с рынка к почте справа внизу у прачечной. Позови Пипа прочесть её."],
    ["Шляпу можно надеть на пугало до или после этой проказы.","Возьми шляпу в саду. По карте перейди в прачечную и оставь шляпу у верёвки справа вверху."],
    ["Лулу стирает всё, что попадает в таз.","Положи посылку в таз слева вверху и позови Лулу."], ["Вещицы из разных районов вместе станут подарком.","Принеси с рынка колокольчик и цветок, а из прачечной ленту. По одному положи их на площадку слева внизу и позови рядом с пустыми лапами."]
  ],
"it": [
    ["Gli abitanti non vedono dentro al cesto.","Prendi la pantofola in basso a destra del banco di Otto. Aggira l’aiuola centrale e posala nel cesto di fiori in basso a destra."],
    ["Anche le insegne si possono spostare.","Porta l’insegna degli ortaggi al banco di fiori e quella dei fiori al banco di ortaggi. Potrai prenderle anche dopo."],
    ["Mina si occupa di tutto ciò che c’è al banco di fiori.","Porta l’insegna degli ortaggi tra i fiori per rallentare Otto. Metti la mela sul banco di fiori, poi allontanati o chiama Mina. Puoi anche distrarre prima Otto."],
    ["Un rumore o un oggetto sottratto possono attirare chi sta di guardia.","Chiama vicino a Otto. Quando arriva, allontanati e chiama ancora. Oppure prendi un suo oggetto e fatti inseguire verso destra."],
    ["Il cavolo è tondo e pesante.","Metti il cavolo sulla base del campanello poco a sinistra del centro. Il suono attirerà entrambi."],
    ["Per il picnic servono due spuntini diversi.","Metti il pane sul telo in basso a sinistra, poi porta la mela. Puoi riprenderla anche se Mina l’ha nascosta."],
    ["Il cappello di paglia del giardiniere sta bene anche su un’altra testa.","Posa il cappello accanto allo spaventapasseri in alto a sinistra in giardino."],
    ["L’acqua lascia tracce.","Lascia la pantofola da giardino sul bordo dello stagno. Resterà bagnata quando la riprenderai."], ["Fern recupera gli oggetti smarriti quando li vede.","Lascia la pantofola bagnata allo stagno o davanti a Fern. Allontanati e aspetta che la riporti al suo posto."],
    ["Ivo controlla il suo tavolo da tè.","Metti l’annaffiatoio sul tavolo da tè in alto a destra e chiama Ivo."], ["Alcuni oggetti pesanti si trascinano solo lentamente.","La cassa è nella parte bassa del giardino. Trascinala sul pedale dell’irrigatore e lasciala lì."],
    ["Il pedale deve restare premuto.","Lascia la cassa sul pedale e chiama accanto all’irrigatore. Oppure prendi un oggetto di un abitante e fatti inseguire sotto gli spruzzi."],
    ["Il rosso si scioglie nell’acqua.","Metti il calzino rosso nella bacinella in alto a sinistra."], ["Cosa succede al sapone nell’acqua corrente?","Posa il sapone accanto alla fontana al centro."],
    ["Alcuni oggetti vanno portati da un’altra strada.","Porta l’insegna dei fiori dal mercato alla posta in basso a destra della lavanderia. Chiama Pip per fargliela leggere."],
    ["Puoi dare il cappello allo spaventapasseri prima o dopo questo scherzo.","Prendi il cappello in giardino. Usa la mappa per andare alla lavanderia e posalo al filo in alto a destra."],
    ["Lulu lava tutto ciò che trova nella bacinella.","Metti il pacco nella bacinella in alto a sinistra e chiama Lulu."],
    ["Oggetti di zone diverse possono formare un regalo.","Porta la campanella e un fiore dal mercato e il nastro dalla lavanderia alla pedana in basso a sinistra. Posali uno a uno, poi chiama lì vicino a zampe vuote."]
  ]};
const dict={};function build(lang,words,ts,hs){if(words.length!==keys.length)console.error('locale length',lang,words.length,keys.length);let d={};keys.forEach((k,i)=>d[k]=words[i]);ts.forEach((v,i)=>d['task'+i]=v);hs.forEach((v,i)=>{d['hint'+i+'a']=v[0];d['hint'+i+'b']=v[1]});dict[lang]=d}
Object.keys(values).forEach(l=>build(l,values[l],tasks[l],hints[l]));
window.RaccoonLocale={keys,values,tasks,hints,build,dict};
BooplandI18n.register('raccoon',dict);
})();
