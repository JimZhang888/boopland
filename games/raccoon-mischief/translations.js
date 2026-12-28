(function(){'use strict';
const keys='title|subtitle|intro|start|continue|pause|resume|notes|help|close|reset|resetAsk|yesReset|cancel|controls|move|canvas|noise|take|drop|empty|holding|picked|placed|hidden|caught|saved|storage|corrupt|new|newAsk|complete|ending|free|hint|hintMore|hintTitle|progress|zone0|zone1|zone2|story0|story1|story2|rule1|rule2|rule3|rule4|rule5|rule6|travel|taskDone|noiseReady|noiseWait|pauseText|first|noteHint|say_listen|say_chase|say_search|say_caught|say_found|say_wet|say_apple|say_tea|say_flowers|say_parcel|say_party|otto|mina|fern|ivo|lulu|pip|fruitstall|flowerstall|basket|bellpost|picnic|pond|scarecrow|teatable|sprinkler|bench|wash|fountain|line|door|square|slipper|fruitSign|flowerSign|apple|bread|cabbage|bell|flower|hat|can|teapot|crate|umbrella|gardenSlipper|sock|soap|ribbon|parcel|mailSign|washSign'.split('|');
const values={
'zh-CN':[
'捣蛋浣熊','一张小镇的恶作剧手记','小镇正忙，你刚睡醒。搬动一点小东西，让今天变得不太一样。','出门捣蛋','继续捣蛋','暂停','继续','捣蛋手记','玩法','合上','整理本区','把本区物件归位？已完成的手记会保留，跨区物件也会送回原处。','归位物件','算了','点击走动 · WASD / 方向键 · E 拿放 · 空格叫唤','移动','俯视小镇。点击物件靠近拿取，点击地面移动；E 拿放，空格叫唤。','叫一声','拿起来','放下来','靠近带菱形标记的物件，再试一次。','抱着：{item}','拿到了{item}','放下了{item}','藏进花篮了！居民看不见里面。','被请回路边啦。东西留在原地，手记进度还在。','手记已保存','浏览器未允许存储；本次仍可游玩，关闭页面后无法续玩。','旧手记无法读取，已安全开始新一天。','新的一天','重新开始整本手记？当前进度会被替换。','小镇，乱得很可爱','十八件小小的意外，凑成了特别的一天。居民们终于发现：你也只是想参加野餐。','自由捣蛋 · 随时继续探索','线索','再提示一点','手记线索','{count} / 18 件小事','早市','花园','洗衣巷','奥托认真看摊，米娜总想把一切插进花篮。招牌和商品偶尔也会认错家。','阿蕨爱护花草，伊沃守着下午茶。喷头、帽子和水壶，谁能让他们放下手里的事？','露露要晒最白的布，皮普只认门口招牌。把全镇的小东西带来，办一场不请自来的聚会。','走一走：点击地面，或用方向键 / WASD。手机也可拖动左下摇杆。','拿与放：点击物件会自动走近拿取；E 或按钮拿放。带着物件按住画面拖动，松手就放下。','藏与换：物件放在花篮里会被藏好。放进设施附近会自动摆上去；留意按钮上的目的地。','看与听：扇形是居民视野。拿着他的东西被看见会遭追赶；叫一声能让附近的人来查看，铃铛传得更远。','慢慢来：没有倒计时。被抓只会退回路边。打开手记或暂停菜单会暂停世界。','卡住时：暂停中可整理本区。所有物件可找回，完成的手记不会撤销。地图可以带着东西跨区旅行。','来到{zone}','手记添了一笔：{task}','叫一声','稍等…','世界休息一下。进度会自动保存。','先试试：把拖鞋藏进右边的花篮。','点线索逐步获得帮助；完成顺序自由。','哪儿响？','等等，小家伙！','放哪儿了？','下次轻一点！','原来在这儿。','湿答答的！','苹果也能开花？','这茶壶……漏雨？','花店收快递？','包裹也要洗？','一起野餐吧！','奥托','米娜','阿蕨','伊沃','露露','皮普','果蔬摊','花摊','花篮','铃座','野餐布','池边','稻草人','茶桌','喷头踏板','长椅','洗衣盆','喷泉','晾衣绳','投递屋','聚会圆台','拖鞋','果蔬招牌','鲜花招牌','苹果','面包','卷心菜','铃铛','一枝花','草帽','浇水壶','茶壶','木箱','雨伞','园丁拖鞋','红袜子','肥皂','丝带','包裹','投递招牌','洗衣招牌'],
en:[
'Raccoon Mischief','A little town, a crooked little notebook','The town is busy. You just woke up. Move a few things and make today a little less ordinary.','Let’s meddle','Continue','Pause','Resume','Mischief notes','How to play','Close','Tidy this area','Return objects in this area to their homes? Completed notes stay. Visiting objects also go home.','Return objects','Cancel','Click to walk · WASD / arrows · E pick/drop · Space chirp','Move','Top-down town. Click objects to approach and pick up; click ground to walk. E picks or drops, Space chirps.','Chirp','Pick up','Put down','Move closer to an object marked with a diamond.','Carrying: {item}','Picked up {item}','Put down {item}','Hidden in the basket! Residents cannot see inside.','Escorted to the roadside. Your object stays there; completed notes stay too.','Notebook saved','Storage is unavailable. You can play, but progress cannot survive closing the page.','The old notebook was unreadable. A new day has safely begun.','A new day','Start the whole notebook again? This replaces your progress.','A lovely little mess','Eighteen little surprises made an extraordinary day. At last, the neighbours realise you only wanted to join the picnic.','Free mischief · Keep exploring','Clue','A little more help','Notebook clues','{count} / 18 little surprises','Morning market','Garden','Laundry lane','Otto minds his stall. Mina thinks everything belongs in a flower basket. Even signs and groceries can end up in the wrong home.','Fern tends the plants; Ivo guards afternoon tea. A sprinkler, a hat and two very different pots may interrupt their routines.','Lulu wants the whitest laundry. Pip trusts every sign. Bring trinkets from across town for an uninvited little party.','Walk: click the ground, use WASD / arrows, or drag the lower-left joystick on touch screens.','Pick and drop: click an object to approach and collect it. Use E or the action button. While carrying, drag across the scene and release to put it down.','Hide and swap: baskets hide objects. Dropping near a fixture places the object on it. The action button shows the destination.','Sight and sound: fans show vision. Carry someone’s things in sight and they may chase. Chirps attract nearby neighbours; a bell reaches farther.','Take your time: there is no timer. Getting caught only sends you to the roadside. Notes and the pause menu stop the world.','Recovery: tidy the area from Pause. Objects return; completed notes stay. You can carry objects between areas using the map.','Arrived at {zone}','A new note: {task}','Chirp','One moment…','The world takes a breath. Progress saves automatically.','First try: hide the slipper in the basket on the right.','Reveal clues gradually. Complete notes in any order.','What was that?','Wait, little bandit!','Where did it go?','Gently next time!','There it is.','Soggy slippers!','An apple bouquet?','This teapot leaks?','Flowers take parcels?','Wash the parcel too?','Picnic for everyone!','Otto','Mina','Fern','Ivo','Lulu','Pip','Produce stall','Flower stall','Flower basket','Bell stand','Picnic blanket','Pond edge','Scarecrow','Tea table','Sprinkler pedal','Bench','Wash tub','Fountain','Clothesline','Delivery hut','Party circle','Slipper','Produce sign','Flower sign','Apple','Bread','Cabbage','Bell','Flower','Straw hat','Watering can','Teapot','Wooden crate','Umbrella','Garden slipper','Red sock','Soap','Ribbon','Parcel','Delivery sign','Laundry sign'],
"vi": [
    "Gấu mèo tinh nghịch", "Một thị trấn nhỏ, một cuốn sổ nhỏ uốn lượn", "Thị trấn bận rộn. Anh vừa thức dậy. Đi lại vài thứ và làm cho ngày hôm nay không bình thường nữa.",
    "Hãy can thiệp", "Tiếp tục", "Tạm dừng", "Tiếp tục", "Ghi chú của Mischief", "Cách chơi", "Đóng", "Dọn dẹp khu vực này đi", "Trả lại những vật dụng trong khu vực này cho người dân? Những ghi chú hoàn thành ở lại. Các vật thể đến thăm cũng về nhà.",
    "Mục tiêu", "Hủy", "Click để đi · WASD/ mũi tên · E chọn/ thả · Không gian", "Bước", "Thị trấn từ trên xuống. Nhấn vào các vật để đến gần và nhặt lên; nhấn vào mặt đất để đi. E nhặt lên hoặc thả xuống, Space chirps.",
    "Nói lên đi", "Nghe này", "Bỏ xuống đi", "Đi gần hơn tới vật thể được đánh dấu bằng kim cương.", "Đang mang: {item}", "Được {item}", "Bỏ xuống {item}",
    "Trốn trong rổ! Người dân không thể nhìn thấy bên trong.", "Đưa đến bờ đường. Vật của bạn vẫn ở đó; ghi chú hoàn thành cũng ở đó.", "Bảng ghi chú đã được lưu",
    "Không có bộ nhớ lưu trữ. Bạn có thể chơi, nhưng tiến trình không thể tồn tại khi đóng trang.", "Sổ cũ không đọc được, một ngày mới đã bắt đầu an toàn.",
    "Một ngày mới", "Bắt đầu lại toàn bộ cuốn sổ? Đây là tiến trình của anh.", "♪ Thật là rối rắm ♪", "18 điều bất ngờ đã tạo nên một ngày đặc biệt. Cuối cùng, hàng xóm nhận ra anh chỉ muốn tham gia bữa ăn trưa.",
    "Tự do gây rối · Tiếp tục khám phá", "Đường dẫn", "Giúp tôi thêm chút đi", "Gợi ý ghi chú", "{count} / 18 Những bất ngờ nhỏ", "Chợ sáng", "Vườn", "Đường giặt ủi",
    "Otto coi chừng chỗ của mình. Mina nghĩ mọi thứ đều thuộc về một cái giỏ hoa. Thậm chí cả biển hiệu và đồ ăn cũng có thể bị lạc trong nhà.", "Fern chăm sóc cây cối, Ivo bảo vệ trà chiều, một cái vòi nước, một cái mũ và hai cái chảo khác nhau có thể làm gián đoạn công việc của họ.",
    "Lulu muốn giặt sạch nhất. Pip tin mọi dấu hiệu. Mang đồ chơi từ cả thành phố đến cho một bữa tiệc nhỏ không mời.", "Walk: click vào mặt đất, sử dụng WASD / mũi tên, hoặc kéo thanh điều khiển bên trái dưới trên màn hình cảm ứng.",
    "Pick and drop: click một đối tượng để tiếp cận và thu thập nó. Dùng E hoặc nút hành động. Trong khi mang, kéo qua cảnh và thả để đặt nó xuống.",
    "Hide and swap: rổ giấu các vật thể. Bỏ xuống gần một thiết bị đặt vật thể trên nó. Nút hành động cho thấy mục tiêu.", "Sight and sound: fans show vision Mang đồ của ai đó vào tầm nhìn và họ có thể đuổi theo. Chirps thu hút hàng xóm gần đó; một chuông chạm tới xa hơn.",
    "Cứ tự nhiên: không có máy đo thời gian. Bị bắt chỉ khiến anh phải đi đường. Ghi chú và menu tạm dừng dừng thế giới.", "Phục hồi: dọn dẹp khu vực từ Pause. Các đối tượng trở lại; ghi chú hoàn thành ở lại. Bạn có thể mang vật thể giữa các khu vực bằng cách sử dụng bản đồ.",
    "Đến {zone}", "Một ghi chú mới: {task}", "Nói lên đi", "Chờ chút...", "Thế giới đang thở. Tiến trình tự động lưu.", "Thử nghiệm đầu tiên: giấu chiếc dép trong cái giỏ bên phải.",
    "Tự nhiên tiết lộ. Tất cả ghi chú theo bất kỳ thứ tự nào.", "Cái gì vậy?", "Khoan đã, tên cướp nhỏ!", "Nó đi đâu rồi?", "Lần sau nhẹ nhàng hơn!", "Nó đây rồi.",
    "Đồ ướt!", "Một bó hoa táo?", "Nồi trà này bị rò rỉ à?", "Hoa nhận hàng chứ?", "Rửa gói hàng nữa à?", "Ăn trưa cho mọi người!", "Tám", "Tôi không biết",
    "Từ xa", "Ivo", "Lulu", "Atari", "Sản xuất", "Quán hoa", "Bộ hoa", "Đứng chuông", "Chăn đi dạo", "Bờ hồ", "Sợ chó", "Bàn trà", "Đạp chân phun nước", "Bàn",
    "Bồn rửa", "Suối nước", "Đường dây quần áo", "Căn nhà giao hàng", "Vòng tròn tiệc tùng", "Đồ lót", "Tạo dấu hiệu", "Ký hiệu hoa", "Táo", "Bánh mì", "Bắp cải",
    "Chuông", "Hoa", "Mũ lụa", "Nồi nước", "Nồi trà", "Hộp gỗ", "Đôi mươi", "Đồ vườn", "Đỏ", "Xà phòng", "Băng dính", "Bưu kiện", "Dấu giao hàng", "Tấm biển giặt ủi"
  ],
"tr": [
    "Yaramaz rakun", "Küçük bir kasaba, eğri küçük bir defter", "Şehir meşgul. Daha yeni uyandın. Birkaç şeyi değiştir ve bugünü biraz daha sıradan kıl.",
    "Hadi karışalım", "Devam", "Duraklat", "Devam et", "Ne", "Nasıl oynanır", "Kapat", "Burayı temizle", "Bu bölgedeki nesneleri evlerine geri göndermek mi? Tamamlanmış notlar kalıyor. Ziyaret edilen nesneler de eve gider.",
    "Geri dönen nesneler", "İptal", "Yürümek için tıkla · WASD / ok · E seç/at · Uzay gürültüsü", "Hamle", "Yukarıdan aşağıya şehir. Yaklaşmak ve kaldırmak için nesnelere tıkla; yürümek için yere tıkla. E kaldırır veya bırakır, Uzay çığlıklar saçar.",
    "Bağır", "Aç şunu", "İndir", "Elmas ile işaretlenen bir nesneye yaklaş.", "Taşıma: {item}", "{item}'yi aldım", "{item}'yi bırak", "Sepete sakla! Yerliler içeriyi göremiyor.",
    "Yol kenarından eskort. Nesneniz orada kalıyor, tamamlanmış notlar da orada kalıyor.", "Not defteri kaydedildi", "Depolama mevcut değil. Oynayabilirsin ama ilerleme sayfayı kapatarak devam edemez.",
    "Eski not defteri okunmazdı.", "Yeni bir gün", "Tüm defter yeniden başlatılır mı? Bu ilerlemenin yerini alıyor.", "Çok güzel bir karmaşa", "18 küçük sürpriz harika bir gün yaptı. Sonunda komşuların farkına varacaklar ki sen sadece pikniğe katılmak istedin.",
    "Özgür kötülük · Keşfetmeye devam et", "İpucu", "Biraz daha yardım et", "Not defteri ipuçları", "{count} / 18 küçük sürpriz", "Sabah pazarı", "Bahçe",
    "Çamaşırhane yolu", "Otto, standına dikkat ediyor. Mina her şeyin çiçek sepeti içinde olduğunu düşünüyor. Hatta işaretler ve gıdalar bile yanlış evde son bulabilir.",
    "Fern bitkilere bakıyor, Ivo öğleden sonra çayını koruyor. bir su sızdırma cihazı, bir şapka ve iki farklı kap rutinlerini bozabilir.", "Lulu en beyaz çamaşırları istiyor. Pip her işarete güvenir. Davetsiz bir parti için şehrin diğer tarafından küçük eşyalar getir.",
    "Yürü: yere tıklayın, WASD / okları kullanın veya dokunmatik ekranlarda sol alt joystick'i çekin.", "Pick and drop: yaklaşmak ve almak için bir nesneye tıklayın. E ya da eylem düğmesini kullan. Taşırken, sahnenin üzerine çekin ve bırakın, böylece aşağıya indirebilirsiniz.",
    "Gizle ve değişim: Sepetler nesneleri gizler. Bir cihaza yakın bırakmak, objeyi üzerine yerleştirir. Etkinlik düğmesi hedefi gösterir.", "Görme ve işitme: Fanlar görüş gösterirler. Bir kimsenin eşyalarını göz önünde taşı. Belki takip ederler. Çığlıklar yakındaki komşuları çeker; bir çan daha uzaklara ulaşır.",
    "Zamanınızı alınız. Yakalanmak sadece seni yol kenarına gönderir. Notlar ve durdurma menü dünyayı durdurur.", "Geri alma: Pause'dan alan temizlenir. Nesneler geri döner; tamamlanmış notlar kalır. Haritayı kullanarak bölgeler arasında nesneler taşıyabilirsiniz.",
    "{zone}'de geldik", "Yeni bir not: {task}", "Bağır", "Bir dakika...", "Dünya bir nefes alıyor. İlerleme otomatik olarak kaydediliyor.", "İlk deneme: ayakkabıyı sağdaki sepete sakla.",
    "İpuçları yavaş yavaş ortaya çıkar. Herhangi bir sırayla notları tamamla.", "Neydi o?", "Bekle, küçük hırsız!", "Nereye gitti?", "Bir dahaki sefere nazik ol!",
    "İşte burada.", "Sütlü ayakkabılar!", "Elma buketi mi?", "Bu çaydanlık sızıyor mu?", "Çiçekler paket alıyor mu?", "Paketi de yıkadın mı?", "Herkes için piknik!",
    "Otto", "Mina", "Far", "Ivo", "Lulu", "Atari", "Üretim durdu", "Çiçek standı", "Çiçek sepeti", "Çan duvarı", "Piknik battaniye", "Gölet kenarı", "Korkunç",
    "Çay masası", "Sulama pedalı", "Banka", "Tuvalet", "Fırtına", "Çalışma bandı", "Teslimat kulübesi", "Parti çemberinde", "Pantolon", "İşareti üret", "Çiçek işareti",
    "Elma", "Ekmek", "Lahana", "Çanlar çalıyor", "Çiçek", "Yağmur şapkası", "Sulama kabını", "Çaydanlık", "Ahşap sandık", "Şemsiye", "Bahçe pantolonu", "Kırmızı çorap",
    "Sabun", "Çizgi", "Paket", "Teslimat işareti", "Çamaşırhane işareti"
  ],
"id": [
    "Rakun Usil", "Sebuah kota kecil, sebuah buku catatan kecil yang bengkok", "Kota ini sibuk. Kau baru saja bangun. Memindahkan beberapa hal dan membuat hari ini sedikit kurang biasa.",
    "Mari kita campur tangan", "Lanjut", "Jeda", "Lanjutkan", "Catatan Mischief", "Cara bermain", "Tutup", "Bersihkan area ini", "Kembalikan benda-benda di daerah ini ke rumah mereka? Catatan yang selesai tinggal. Objek kunjungan juga pulang.",
    "Kembalikan objek", "Batal", "Klik untuk berjalan · WASD / panah · E pick/drop · Space chirp", "Langkah", "Kota dari atas ke bawah. Klik objek untuk mendekati dan mengambilnya; klik tanah untuk berjalan. E mengambil atau melepaskan, Space berbunyi.",
    "Katakan padaku", "Angkat", "Turunkan", "Bergerak lebih dekat ke objek yang ditandai dengan berlian.", "Mengangkat: {item}", "Diambil {item}", "Turunkan {item}",
    "Tersembunyi di keranjang! Penduduk tidak bisa melihat di dalam.", "Diantar ke pinggir jalan. Objekmu tetap di sana; catatan yang selesai juga tetap.",
    "Notebook disimpan", "Penyimpanan tidak tersedia. Kau bisa bermain, tapi kemajuan tidak bisa bertahan menutup halaman.", "Buku catatan lama tidak bisa dibaca hari baru telah dimulai dengan aman.",
    "Hari yang baru", "Mulai seluruh notebook lagi? Ini menggantikan kemajuanmu.", "Sebuah kekacauan kecil yang indah", "Delapan belas kejutan kecil membuat hari yang luar biasa. Akhirnya, tetangga menyadari kau hanya ingin bergabung dengan piknik.",
    "Kekerasan gratis · Teruskan menjelajahi", "Petunjuk", "Sedikit bantuan lagi", "Petunjuk Notebook", "{count} / 18 kejutan kecil", "Pasar pagi", "Green Land",
    "Laundry Hall", "Otto memperhatikan tempatnya. Mina berpikir semua benda berada di keranjang bunga. Bahkan tanda dan barang dagangan bisa berakhir di rumah yang salah.",
    "Fern merawat tanaman, Ivo menjaga teh sore, sebuah sprinkler, topi dan dua pot yang berbeda bisa mengganggu rutinitas mereka.", "Lulu ingin cucian yang paling putih. Pip percaya setiap tanda. Bawa barang-barang kecil dari sepanjang kota untuk pesta kecil yang tidak diundang.",
    "Jalan: klik di tanah, gunakan WASD / panah, atau seret joystick kiri bawah pada layar sentuh.", "Pick and drop: klik sebuah objek untuk mendekati dan mengumpulkannya. Gunakan E atau tombol aksi. Saat membawa, seret di sepanjang adegan dan lepaskan untuk meletakkannya.",
    "Hide and swap: keranjang menyembunyikan objek. Melepaskan dekat sebuah fixture menempatkan objek padanya. Tombol aksi menunjukkan tujuan.", "Sight and sound: fans show vision Bawa barang orang lain di depan mata dan mereka mungkin mengejar. Chirps menarik tetangga dekat; sebuah bel mencapai jauh.",
    "Ambil waktumu: tidak ada waktu. Tertangkap hanya akan mengirimmu ke pinggir jalan. Catatan dan menu pause menghentikan dunia.", "Pemulihan: membersihkan area dari Pause. Objek kembali; catatan yang selesai tinggal. Anda dapat membawa objek antara area menggunakan peta.",
    "Datang pada {zone}", "Sebuah catatan baru: {task}", "Katakan padaku", "Sebentar...", "Dunia mengambil napas. Progres disimpan secara otomatis.", "Cobaan pertama: sembunyikan sepatu di keranjang di sebelah kanan.",
    "Mengungkapkan petunjuk secara bertahap. Melengkapi catatan dalam urutan apapun.", "Apa itu?", "Tunggu, bandit kecil!", "Kemana perginya?", "Perlahan-lahan lain kali!",
    "Di sana.", "Slipper basah!", "Buket apel?", "Pot teh ini bocor?", "Bunga mengambil paket?", "Cuci paket juga?", "Piknik untuk semua orang!", "Otto",
    "Mina", "Jauh", "Ivo", "Lulu", "Orange", "Produksi terhenti", "Bunga stall", "Basket bunga", "Bell", "Sepatu piknik", "Tepi kolam", "Straw Man", "Meja teh",
    "Pedal sprinkler", "Kursi", "Toilet", "Air mancur", "Jaring pakaian", "Hutan pengiriman", "Lingkaran Partai", "Sneakers", "Produksi tanda", "Tanda bunga",
    "Apple", "Roti", "Kulba", "Bunyi lonceng", "Bunga", "Topi jerami", "Botol air", "Pot Teh", "Peti kayu", "Payung", "Slipper kebun", "Kaus kaki merah", "Sabun",
    "Pita", "Paket", "Tanda pengiriman", "Tanda cucian"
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
    "Енот-проказник", "Городок, маленькая, кривая тетрадка", "Город занят. Ты только что проснулся. Переместите несколько вещей и сделайте сегодня немного менее обычными.",
    "Давайте вмешаться", "Продолжить", "Пауза", "Продолжить", "Записки о злодеяниях", "Как играть", "Закрыть", "Убираемся в этом районе", "Вернуть объекты в этом районе в свои дома? Завершенные заметки остаются. Посещение объектов также идет домой.",
    "Возвращаемые объекты", "Отмена", "Нажмите, чтобы ходить · WASD / стрелки · E подбирать/сбросить · Космический звук", "Ход", "Город сверху вниз. Нажмите объекты, чтобы подойти и поднять; нажмите землю, чтобы идти. E выбирает или падает, Космический шипит.",
    "Чирп", "Пикап", "Положить", "Подойдите ближе к объекту, отмеченному ромбом.", "Перевозка: {item}", "Поднято {item}", "Уложенные {item}", "Спрятанный в корзине! Жители не могут видеть внутри.",
    "Сопровождаем к дороге. Ваш объект остается там; завершенные заметки также остаются.", "Сохранение блокнота", "Хранение недоступно. Вы можете играть, но прогресс не может пережить закрытие страницы.",
    "Старый блокнот был нечитаемым. Новый день безопасно начался.", "Новый день", "Запустить весь блокнот заново? Это заменяет ваш прогресс.", "Прекрасный небольшой беспорядок",
    "Восемнадцать маленьких сюрпризов сделали день необычным. Наконец-то соседи поняли, что ты просто хотела присоединиться к пикнику.", "Бесплатный вред · Продолжайте исследовать",
    "Ключ", "Немного больше помощи", "Тетрадь подсказок", "{count} / 18 сюрпризов", "Утренний рынок", "Сад", "Прачечная", "Отто заботится о своей стойке. Мина считает, что всё должно быть в цветочной корзине. Даже знаки и продукты могут оказаться в неправильном доме.",
    "Ферн ухаживает за растениями, Иво охраняет чай. Поливной кран, шляпа и два очень разных горшка могут нарушить их рутины.", "Лулу хочет белейшее белье. Пип доверяет каждому знаку. Принесите мелочи из всего города для неприглашенной небольшой вечеринки.",
    "Прогулка: нажмите на землю, используйте WASD / стрелки, или перетащите левый нижний джойстик на сенсорных экранах.", "Pick and drop: нажмите на объект, чтобы подойти и собрать его. Используйте E или кнопку действия. При перемещении, перетащите по сцене и отпустите, чтобы положить его вниз.",
    "Скрыть и обменять: корзины скрывают объекты. Падение рядом с приспособлением ставит объект на него. Кнопка действия показывает место назначения.",
    "Зрение и слух: вентиляторы показывают видение. Носите чьи-то вещи в поле зрения, и они могут преследовать. Шикарный звук привлекает близлежащих соседей, а колокол доходит дальше.",
    "Не торопитесь: таймера нет. Если тебя поймают, то ты будешь на обочине дороги. Заметки и меню паузы останавливают мир.", "Восстановление: упорядочить область от Паузы. Объекты возвращаются; завершенные заметки остаются. Вы можете переносить объекты между областями, используя карту.",
    "Прибыли в {zone}", "Новая записка: {task}", "Чирп", "Одну минуту…", "Мир делает глоток воздуха. Прогресс сохраняется автоматически.", "Первая попытка: спрятать тапочки в корзине справа.",
    "Раскрывайте улики постепенно. Полные заметки в любом порядке.", "Что это было?", "Подожди, маленький бандит!", "Куда он делся?", "Нежно в следующий раз!",
    "Вот он.", "Промокшие тапочки!", "Букет яблок?", "Этот чайник протекает?", "Цветы принимают посылки?", "Посылку тоже вытирать?", "Пикник для всех!",
    "Отто", "Мина", "Папоротники", "Иво", "Лулу", "Пип", "Продуктовый киоск", "Цветочный киоск", "Цветочная корзина", "Колокольня", "Пикник одеяло", "Края прудов",
    "Пугало", "Чайный стол", "Педаль спринклера", "Скамья", "Умывальник", "Фонтан", "Вешалка", "Доставка хижина", "Партийный круг", "Слип", "Знак продукта",
    "Цветочный знак", "Яблоко", "Хлеб", "Капуста", "Белл", "Цветок", "Соломенная шляпа", "Поливная емкость", "Чайник", "Деревянный ящик", "Зонтики", "Садовая тапочка",
    "Красный носки", "Мыло", "Лента", "Посылка", "Знак доставки", "Знак прачечной"
  ],
"it": [
    "Procione birichino", "Una piccola città, un piccolo quaderno storto", "La città è affollata. Ti sei appena svegliato. Spostare alcune cose e rendere oggi un po 'meno ordinario.",
    "Facciamoci coinvolgere", "Continua", "Pausa", "Riprendi", "Note di Mischief", "Come si gioca", "Chiudi", "Ripulire questa zona", "Ritorno oggetti in questa zona alle loro case? Le note completate rimangono. Gli oggetti visitabili vanno anche a casa.",
    "Restituire gli oggetti", "Annulla", "Clicca per camminare · WASD / frecce · E pick / drop · Chirp dello spazio", "Mossa", "Top-down città. Clicca sugli oggetti per avvicinarsi e raccogliere; clicca su terra per camminare. E sceglie o cade, lo spazio cinguetta.",
    "Grida", "Prendi", "Mettilo giù", "Avvicinarsi a un oggetto contrassegnato da un rombo.", "Numero di posti: {item}", "Raccolto {item}", "Mettere giù {item}",
    "Nascosto nel cestino! I residenti non possono vedere dentro.", "Scortato al bordo della strada. L'oggetto rimane lì; le note completate rimangono anche.",
    "Notebook salvato", "Lo storage non è disponibile. Puoi giocare, ma i progressi non sopravvivono alla chiusura della pagina.", "Il vecchio quaderno era illeggibile. Una nuova giornata è iniziata in sicurezza.",
    "Un nuovo giorno", "Riavviare l'intero notebook? Questo sostituisce i tuoi progressi.", "Un piccolo pasticcio", "Diciotto piccole sorprese hanno reso straordinaria la giornata. Finalmente, i vicini si rendono conto che volevi solo partecipare al picnic.",
    "Libero di malizia · Continua a esplorare", "Indizio", "Un po' più di aiuto", "Notebook indizi", "{count} / 18 piccole sorprese", "Mercato della mattina",
    "Giardino", "Corridoio della lavanderia", "Otto si preoccupa della sua bancarella. Mina pensa che tutto appartenga a un cesto di fiori. Anche i cartelli e i generi alimentari possono finire nella casa sbagliata.",
    "Fern si prende cura delle piante, Ivo custodisce il tè pomeridiano, un irrigatore, un cappello e due vasi molto diversi possono interrompere le loro routine.",
    "Lulu vuole il bucato più bianco. Pip si fida di ogni segno. Portare ninnoli da tutta la città per una piccola festa non invitata.", "Cammina: clicca sul terreno, usa WASD / frecce, o trascina il joystick in basso a sinistra su touch screen.",
    "Pick and drop: clicca su un oggetto per avvicinarti e raccoglierlo. Usare E o il pulsante di azione. Mentre si trasporta, trascinare attraverso la scena e rilasciare per metterlo giù.",
    "Nascondere e scambiare: i cestini nascondono gli oggetti. Rilasciando vicino a un apparecchio si posiziona l'oggetto su di esso. Il pulsante di azione mostra la destinazione.",
    "Vista e suono: i ventilatori mostrano visione. Portare le cose di qualcuno in vista e potrebbero inseguire. I cinguetti attirano i vicini; una campana raggiunge più lontano.",
    "Prendete il vostro tempo: non c'è timer. Essere scoperti ti manda solo sul ciglio della strada. Note e il menu di pausa fermano il mondo.", "Recupero: riordinare l'area da Pausa. Gli oggetti ritornano; le note completate rimangono. È possibile trasportare oggetti tra le aree utilizzando la mappa.",
    "Arrivato a {zone}", "Una nuova nota: {task}", "Grida", "Un momento…", "Il mondo prende fiato. Progresso salva automaticamente.", "Primo tentativo: nascondere la pantofola nel cestino a destra.",
    "Rivela gli indizi gradualmente. Completa le note in qualsiasi ordine.", "Che cosa era?", "Aspetta, piccolo bandito!", "Dove è andato?", "Dolcemente la prossima volta!",
    "Eccolo qui.", "Ciabatte bagnate!", "Un bouquet di mele?", "Questa teiera perde?", "I fiori prendono pacchi?", "Lavate anche il pacco?", "Pic-nic per tutti!",
    "Otto", "Mina", "Felce", "Ivo", "Lola", "Arancione", "Produrre stand", "Fiore stall", "Cesto di fiori", "Stand per campane", "Coperta da picnic", "Bordo dello stagno",
    "Spaventapasseri", "Tavolo da tè", "Sprinkler a pedale", "Banco", "Vasca da bagno", "Fontana", "Asciugamano", "Cabina di consegna", "Cerchio del partito",
    "Pantofole", "Produrre il segno", "Segno del fiore", "Mela", "Pane", "Cavoli", "Campana", "Fiore", "Cappello di paglia", "Annaffiatoio da giardino", "Teiera",
    "Cassa di legno", "Ombrello", "Pantofola da giardino", "Calzino rosso", "Sapone", "Nastro", "Pacco", "Segno di consegna", "Segno di lavanderia"
  ]};
const tasks={
'zh-CN':['拖鞋开花：把早市拖鞋藏进花篮','今天卖什么？交换两块摊位招牌','苹果花束：让米娜把苹果送进花篮','摊主离岗：让奥托走到街角另一端','咚！让卷心菜碰响铃座','借来的午餐：野餐布上放苹果和面包','稻草人的新帽子','园丁拖鞋泡个澡','让阿蕨找回湿拖鞋','漏雨的下午茶：让伊沃发现茶桌上的浇水壶','用木箱压住喷头踏板','让居民走进喷头的水花','一只红袜子，一盆粉色布','喷泉也想洗泡泡浴','花店收快递？让皮普看见屋前鲜花招牌','把稻草人的帽子晾起来','让露露把包裹当衣物洗','收尾：聚会圆台放铃铛、鲜花和丝带，再在旁边叫唤'],
en:['A slipper in bloom: hide the market slipper in the basket','What do we sell? Swap the two stall signs','Apple bouquet: let Mina take an apple to her basket','Off duty: lure Otto to the far side of the corner','Clang! Put the cabbage against the bell stand','Borrowed lunch: apple and bread on the picnic blanket','A new hat for the scarecrow','Give the garden slipper a bath','Let Fern retrieve the soggy slipper','Leaky tea: let Ivo find a watering can on the tea table','Hold the sprinkler pedal down with the crate','Bring a neighbour into the sprinkler spray','One red sock, one pink wash','Give the fountain a bubble bath','Flower delivery? Let Pip see a flower sign by the hut','Hang the scarecrow’s hat on the clothesline','Let Lulu wash a parcel as laundry','Finale: bell, flower and ribbon on the party circle, then chirp beside it'],
"vi": [
    "Một đôi giày trong hoa: giấu đôi giày thị trường trong rổ", "Chúng ta bán gì? Thay đổi hai dấu hiệu ngừng xe", "Quà táo: để Mina lấy một quả táo vào giỏ của cô ấy",
    "Không có nhiệm vụ: lôi Otto đến góc xa", "Clang! Đặt cà chua vào cái đế chuông", "Mượn bữa trưa: táo và bánh mì trên chăn đi dạo", "Mũ mới cho con sợ hãi",
    "Để cho cái giày vườn tắm đi", "Để Fern lấy cái dép ướt ra", "Trà bị rò rỉ: để Ivo tìm một cái bình nước trên bàn trà", "Giữ chân đạp máy phun nước với cái hộp",
    "Đưa người hàng xóm vào máy phun nước", "Một cái tất đỏ, một cái hồng", "Để nước tràn vào suối nước", "Đặt hoa? Cho Pip xem một tấm biển hoa ở gần cái lều",
    "Treo cái mũ của con rắn sợ trên dây thừng", "Để Lulu giặt như tắm rửa", "Cuối cùng: chuông, hoa và dây thừng trên vòng tròn của buổi tiệc, rồi tiếng kêu bên cạnh nó"
  ],
"tr": [
    "Çiçek açan bir ayakkabının: pazar ayakkabısını sepete sakla", "Ne satıyoruz? İki işareti değiştir", "Elma buketi: Mina'ya sepete bir elma almasını bırak",
    "Görevden uzak: Otto'yu köşenin öte tarafına götür", "Clang! Lahanayı çanlara koyun", "Ödünç alınan öğle yemeği: piknik battaniyesinin üzerinde elma ve ekmek",
    "Korkunç kuş için yeni bir şapka", "Bahçe pantolonuna bir banyo yap", "Bırak Fern, ıslak ayakkabıyı alsın", "Kaçan çay: Ivo'ya çay masasında bir su kabını bulmasını bırak",
    "Sulama pedalını kutuyla bas", "Komşuları su sızdıran spreye sok", "Bir kırmızı çorap, bir pembe yıkama", "Fırtına banyosu yap", "Çiçek göndermek mi? Pip'e kulübenin yanındaki çiçek işaretini göster",
    "Korkunç şapkayı çamaşır ipine as", "Lulu'ya bir paketi çamaşır gibi yıkamasını bırak", "Final: Parti çemberinde çan, çiçek ve kurdele, sonra yanında bir çığlık"
  ],
"id": [
    "Sepatu yang berbunga: sembunyikan sepatu pasar di keranjang", "Apa yang kita jual? Tukar dua tanda gantung", "Buket apel: biarkan Mina mengambil apel ke keranjangnya",
    "Diluar tugas: mengajak Otto ke sisi jauh dari sudut", "Clang! Letakkan kubis melawan stand lonceng", "Makan siang yang dipinjam: apel dan roti di selimut piknik",
    "Topi baru untuk si penakut", "Berikan sepatu taman mandi", "Biarkan Fern mengambil sandal basah itu", "Teh bocor: biarkan Ivo menemukan kantong air di meja teh",
    "Tahan pedal sprinkler dengan kotak itu", "Bawa tetangga ke dalam semprotan sprinkler", "Satu kaus merah, satu mencuci merah muda", "Berikan air mancur mandi gelembung",
    "Pengiriman bunga? Biarkan Pip melihat tanda bunga di pondok", "Hanging scarecrow's hat on the clothesline", "Biarkan Lulu mencuci paket sebagai pakaian",
    "Finale: lonceng, bunga dan pita di lingkaran partai, kemudian berteriak di sebelahnya"
  ],
"zh-TW": ["拖鞋開花：把早市拖鞋藏進花籃","今天賣什麼？交換兩塊攤位招牌","蘋果花束：讓米娜把蘋果送進花籃","攤主離崗：讓奧托走到街角另一端","咚！讓捲心菜碰響鈴座","借來的午餐：野餐布上放蘋果和麵包","稻草人的新帽子","園丁拖鞋泡個澡","讓阿蕨找回溼拖鞋","漏雨的下午茶：讓伊沃發現茶桌上的澆水壺","用木箱壓住噴頭踏板","讓居民走進噴頭的水花","一隻紅襪子，一盆粉色布","噴泉也想洗泡泡浴","花店收快遞？讓皮普看見屋前鮮花招牌","把稻草人的帽子晾起來","讓露露把包裹當衣物洗","收尾：聚會圓臺放鈴鐺、鮮花和絲帶，再在旁邊叫喚"],
"ru": [
    "Тапочка в цвету: спрятать тапочки рынка в корзине", "Что мы продаем? Поменяйте знаки двух столкновений", "Букет из яблок: пусть Мина принесет яблоко в корзину",
    "Не на службе: замани Отто в дальнюю сторону угла", "Кланг! Положи капусту на колокольню", "Занятый обед: яблоко и хлеб на одеяле для пикника", "Новая шляпа для пугало",
    "Давайте садовой тапочки ванну", "Пусть Ферн вернёт мокрое тапочки", "Протекает чай: пусть Иво найдет поливную емкость на чайном столике", "Подержите педаль разбрызгивателя вместе с ящиком",
    "Приведите соседа в спрей спринклер", "Один красный носки, один розовый стирки", "Дайте фонтану пузырьковую ванну", "Доставка цветов? Пусть Пип увидит цветочную табличку у хижины",
    "Повесить шляпу пугало на вешалку", "Пусть Лулу стирать пакет, как прачечная", "Финал: колокол, цветок и лента на круге партии, затем шипение рядом с ним"
  ],
"it": [
    "Una pantofola in fiore: nascondi la pantofola di mercato nel cestino", "Cosa vendiamo? Scambia i due cartelli", "Bouquet di mele: lascia che Mina porti una mela nel suo cestino",
    "Fuori servizio: attirare Otto verso il lato opposto dell'angolo", "Clang! Mettere il cavolo contro il campanile", "Pranzo preso in prestito: mela e pane sulla coperta da picnic",
    "Un nuovo cappello per lo spaventapasseri", "Dai un bagno alla pantofola da giardino", "Lascia che Fern recuperi la pantofola bagnata", "Tè che perde: lascia che Ivo trovi un annaffiatoio sul tavolo da tè",
    "Tenere il pedale dell'irrigatore abbassato con la cassa", "Portare un vicino nella spruzzata dell'irrigatore", "Un calzino rosso, un lavaggio rosa",
    "Dai alla fontana un bagno di bolle", "Consegna di fiori? Lascia che Pip veda un cartello di fiori vicino alla capanna", "Appendi il cappello dello spaventapasseri sul stendino",
    "Lascia che Lulu lavi un pacco come la biancheria", "Finale: campana, fiore e nastro sul cerchio della festa, poi cinguettare accanto ad esso"
  ]};
const hints={
'zh-CN':[
['篮子能挡住居民视线。','拖鞋在奥托摊位右下。拿起后绕过中央花坛，靠近右下花篮再放下。'],['招牌也是可以搬的物件。','把果蔬牌放到花摊，再把鲜花牌放到果蔬摊。完成后仍可借走牌子。'],['米娜会照料放在花摊上的东西。','先把果蔬牌放在花摊，奥托就不急着认领了。把苹果放在花摊，退开或叫唤引米娜过来。也可先引开奥托。'],['声音或失窃物都能引人离岗。','在奥托附近叫一声，等他过来再走远些叫。或者拿他的东西，引他追到右边。'],['卷心菜又圆又重。','把卷心菜放在中央偏左的铃座。铃声会同时吸引两个人。'],['一张野餐布需要两种点心。','先将面包放到左下野餐布，再带来苹果。苹果被米娜藏起后也可取回。'],['园丁的草帽可以借给另一个头。','将草帽放到花园左上的稻草人旁。'],['水会留下痕迹。','把园丁拖鞋放到池边，拿起时仍然是湿的。'],['阿蕨会找回自己看见的失物。','湿拖鞋留在池边或放到阿蕨面前，退开并等他搬回原处。'],['伊沃会查看自己的茶桌。','把浇水壶放到右上茶桌，再叫一声让伊沃靠近它。'],['有些重物只能慢慢拖。','木箱在花园下方。拿住它移到喷头踏板，再放下。'],['喷头需要持续压着。','保持木箱在踏板上，在喷头旁叫唤；也可以拿着居民的物品引他追来。'],['红色会染到水里。','把红袜子放到左上洗衣盆。'],['肥皂碰到流动的水会怎样？','把肥皂放在中央喷泉旁。'],['有些东西要从另一条街带过来。','从早市带鲜花招牌到洗衣巷右下投递屋，叫唤引皮普来读。'],['先给稻草人戴过帽子，也可以稍后补做。','从花园拿草帽，用地图带到洗衣巷，放在右上晾衣绳旁。'],['露露习惯洗盆里的所有东西。','把包裹放到左上洗衣盆，叫一声让露露注意它。'],['跨区收集的东西也可以凑成礼物。','带早市铃铛、一枝花和洗衣巷丝带到左下圆台，逐件放好，空手在旁边叫一声。'] ],
en:[
['A basket blocks curious eyes.','The slipper is below-right of Otto’s stall. Pick it up, go around the middle planter and drop it beside the basket at lower right.'],['Signs are movable objects too.','Put the produce sign at the flower stall and the flower sign at the produce stall. You can borrow them again later.'],['Mina tends things left at her stall.','A produce sign at the flower stall confuses Otto. Put the apple there and call Mina over. Or distract Otto first, then deliver it.'],['Noise or stolen possessions can draw someone away.','Chirp near Otto, wait for him, then move farther away and chirp again. Or carry his things and lead a chase to the right.'],['A cabbage is round and rather heavy.','Drop the cabbage beside the bell stand near the centre-left. The ring attracts both neighbours.'],['A picnic needs two snacks.','Put bread on the lower-left blanket, then bring the apple. You can retrieve an apple from Mina’s basket.'],['The gardener’s hat fits another head.','Put the straw hat beside the scarecrow in the upper-left garden.'],['Water leaves a lasting trace.','Drop the garden slipper at the pond edge. It stays wet when picked up.'],['Fern retrieves belongings he can see.','Leave the wet slipper at the pond or in front of Fern. Step back and let him carry it home.'],['Ivo checks his tea table.','Put the watering can on the upper-right tea table, then chirp to bring Ivo close.'],['Heavy objects move slowly.','Take the crate from the lower garden to the sprinkler pedal and put it down.'],['The pedal needs to stay pressed.','Leave the crate on the pedal and chirp by the sprinkler. You can also lure a chase through the spray.'],['Red dye runs in water.','Put the red sock in the wash tub at upper left.'],['Soap loves running water.','Put the soap beside the central fountain.'],['Some props need a trip across town.','Carry the flower sign from the market to the lower-right delivery hut. Chirp to bring Pip over to read it.'],['The scarecrow can borrow the hat before or after this.','Take the hat from the garden to Laundry Lane using the map, then drop it by the upper-right clothesline.'],['Lulu washes whatever is in the tub.','Put the parcel in the upper-left wash tub. Chirp to get Lulu’s attention.'],['Small things from far apart make a lovely present.','Bring the market bell, a flower and the laundry ribbon to the lower-left circle. Put them all down, then chirp beside them.'] ],
"vi": [
    ["Một cái giỏ che mắt người khác.","Đồ đạc ở dưới bên phải của Otto. Cầm nó lên, đi quanh cái chậu ở giữa và thả nó xuống bên cạnh cái rổ ở bên phải dưới."],
    ["Các dấu hiệu cũng là vật chuyển động.","Đặt biển hiệu sản phẩm ở chợ hoa và biển hiệu hoa ở chợ sản phẩm. Anh có thể mượn chúng sau."], ["Mina trông coi những thứ còn lại ở quầy của cô.","Một biển hiệu sản phẩm tại chợ hoa làm Otto bối rối. Đặt quả táo vào đó và gọi Mina tới. Hoặc là làm mất tập trung Otto trước, rồi đưa nó đi."],
    ["Tiếng ồn hay đồ ăn cắp có thể kéo người ta đi.","Tiếng kêu gần Otto, chờ hắn, sau đó đi xa hơn và lại kêu nữa. Hoặc mang đồ của hắn và dẫn đầu một cuộc đuổi theo về phía phải."],
    ["Một củ cải là tròn và khá nặng.","Bỏ cà chua xuống bên cạnh cái chuông ở giữa bên trái. Nhẫn thu hút cả hai hàng xóm."], ["Một bữa ăn ngoài trời cần hai món ăn.","Đặt bánh mì lên trên tấm chăn bên dưới bên trái, rồi mang táo đến. Anh có thể lấy một quả táo từ giỏ của Mina."],
    ["Mũ của thợ làm vườn phù hợp với đầu khác.","Đặt cái mũ lụa bên cạnh con sợ trong vườn bên trái trên."], ["Nước để lại dấu vết lâu dài.","Bỏ cái giày sân vườn xuống bờ hồ. Nó vẫn còn ướt khi được nhặt lên."],
    ["Fern lấy lại những thứ mà anh ta có thể thấy.","Để giày ướt ở hồ nước hoặc trước Fern. Lùi lại và để hắn mang nó về nhà."], ["Ivo kiểm tra bàn trà của mình.","Đặt bình nước lên bàn trà bên phải, rồi kêu lên để Ivo đến gần."],
    ["Các vật nặng di chuyển chậm.","Đưa cái hộp từ vườn dưới lên tới chân đế phun nước và đặt nó xuống."], ["Điều khiển cần phải giữ nguyên.","Để cái hộp trên chân ga và kêu lên bên cái máy phun nước. Anh cũng có thể lôi kéo một con đuổi theo bằng cách phun thuốc."],
    ["Màu đỏ chảy trong nước.","Đặt tất đỏ vào bồn rửa ở phía trên bên trái."], ["Xà phòng thích nước chảy.","Đặt xà phòng bên cạnh cái vòi nước trung tâm."],
    ["Một số đồ dùng cần phải đi qua thành phố.","Đưa biển hoa từ chợ đến cái lều giao hàng bên dưới bên phải. Chirp sẽ đưa Pip đến đọc nó."], ["Sợ chó có thể mượn nó trước hay sau.","Đem chiếc mũ từ vườn đến Laundry Lane bằng cách sử dụng bản đồ, sau đó thả nó xuống dây thừng quần áo bên phải."],
    ["Lulu rửa những thứ trong bồn tắm.","Đặt gói vào bồn rửa trên bên trái. Chirp để thu hút sự chú ý của Lulu."], ["Những thứ nhỏ bé từ xa lại là món quà tuyệt vời.","Đưa chuông chợ, một bông hoa và dây thừng giặt tới vòng tròn bên trái. Bỏ hết xuống, rồi kêu lên bên cạnh."]
  ],
"tr": [
    ["Bir sepet merak eden gözleri engeller.","Pantolün Otto'nun standının sağ alt kısmında. Al, ortadaki bitkinin etrafını dolaş ve sağ alttaki sepeti bırak."],
    ["İşaretler de hareketli nesnelerdir.","Çiçek standına ürün işaretini koy ve çiçek standına da ürün işaretini koyun. Daha sonra tekrar ödünç alabilirsin."],
    ["Mina, standında bıraktığı şeyleri düzenler.","Çiçek standındaki bir ürün işareti Otto'yu şaşırtır. Elmayı oraya koy ve Mina'yı çağır. Ya da önce Otto'nun dikkatini dağıtıp sonra teslim et."],
    ["Gürültü veya çalınan eşyalar birini uzaklaştırabilir.","Otto'nun yanına çığlık at, onu bekle, sonra uzaklaş ve tekrar çığlık at. Ya da yükünü taşı ve sağ taraftan bir atış yap."],
    ["Lahana yuvarlak ve ağırdır.","Lahanayı sol ortadaki çan duvarının yanına bırak. Yüzük her iki komşuyu da çekiyor."], ["Piknik için iki öğün yemek gerekir.","Ekmeği sol alt battaniye üzerine koy, sonra elmayı getir. Mina'nın sepetinden bir elma alabilirsin."],
    ["Bahçıvan şapkası başka bir kafaya uygundur.","Sol üst bahçedeki korkutucunun yanına saman şapkasını koy."], ["Su, kalıcı izler bırakır.","Bahçe pantolonunu göl kenarında bırak. Yüklendiği zaman ıslak kalıyor."],
    ["Fern, görebildiği eşyaları geri alır.","Sıcak ayakkabıyı gölet kenarına ya da Fern'ın önüne bırak. Geri çekil ve eve götürmesine izin ver."],
    ["Ivo çay masasını kontrol ediyor.","Sulama kabını sağ üst çay masasına koy, sonra Ivo'yu yaklaştırmak için çığlık at."], ["Ağır nesneler yavaş hareket eder.","Sandıkları aşağı bahçeden su pompası pedalına götür ve yere bırak."],
    ["Pedalın basılı kalması gerekiyor.","Sandık pedalda kalıyor ve su sızdıran tarafa doğru tırmanıyor. Ayrıca sprey ile kovalamaca da yapabilirsin."],
    ["Kırmızı boya suda çözünür.","Kırmızı çorapları sol üstteki çamaşır makinesine koy."], ["Sabun akıcı suyu sever.","Sabunları merkezdeki çeşmenin yanına koy."],
    ["Bazı malzemeler şehrin diğer tarafına taşınmalı.","Çiçek işaretini pazardan aşağıda sağdaki teslimat kulübesine taşı. Pip'i okumaya getirecek bir şeyler söyle."],
    ["Korkucu şapkayı bundan önce ya da sonra ödünç alabilir.","Şapkayı bahçeden Laundry Lane'e haritayı kullanarak götürün, sonra sağ üst kıyafet bandı tarafından bırakın."],
    ["Lulu, banyodaki her şeyi yıkadı.","Paketi sol üstteki lavaboya koy. Lulu'nun dikkatini çekmek için çirp."], ["Uzaklardan gelen küçük şeyler güzel bir hediye olur.","Pazar zilini, bir çiçek ve çamaşır kurutunu sol alt daireye getirin. Hepsini yere bırak, sonra yanlarında çığlık at."]
  ],
"id": [
    ["Sebuah keranjang menghalangi mata yang ingin tahu.","Slipper itu di bawah kanan dari stand Otto. Ambilnya, pergi ke sekitar tanaman tengah dan jatuhkan di samping keranjang di bawah kanan."],
    ["Tanda-tanda juga benda bergerak.","Letakkan tanda produk di stand bunga dan tanda bunga di stand produk. Kau bisa meminjamnya lagi nanti."],
    ["Mina mengurus barang-barang yang ditinggalkan di kiosnya.","Sebuah tanda produk di stand bunga membuat Otto bingung. Letakkan apel di sana dan panggil Mina. Atau mengalihkan perhatian Otto dulu, lalu menyerahkannya."],
    ["Kebisingan atau barang curian bisa menarik seseorang.","Chirp dekat Otto, menunggu dia, kemudian bergerak jauh dan chirp lagi. Atau membawa barang-barangnya dan memimpin pengejaran ke kanan."],
    ["Kulba adalah bulat dan cukup berat.","Jatuhkan kubis di samping stand lonceng dekat kiri tengah. Cincin menarik kedua tetangga."], ["Picnic membutuhkan dua snack.","Letakkan roti di selimut kiri bawah, lalu bawa apelnya. Anda dapat mengambil apel dari keranjang Mina."],
    ["Topi tukang kebun cocok dengan kepala lain.","Letakkan topi jerami di samping burung pemangsa di taman kiri atas."], ["Air meninggalkan jejak yang abadi.","Jatuhkan sepatu taman di tepi kolam. Ini tetap basah ketika diambil."],
    ["Fern mengambil barang-barang yang dia bisa lihat.","Tinggalkan sepatu basah di kolam atau di depan Fern. Mundur dan biarkan dia membawanya pulang."],
    ["Ivo memeriksa meja tehnya.","Letakkan botol air di atas meja teh kanan, lalu berteriak untuk membawa Ivo dekat."], ["Objek berat bergerak perlahan.","Ambil kotak dari taman bawah ke pedal sprinkler dan letakkan di bawah."],
    ["Pedal harus tetap ditekan.","Tinggalkan kotak di pedal dan berteriak dengan sprinkler. Kau juga bisa menarik kejaran melalui semprotan."], ["Pewarna merah berjalan di air.","Letakkan kaus merah di bak mandi di kiri atas."],
    ["Sabun suka air mengalir.","Letakkan sabun di samping air mancur pusat."], ["Beberapa props butuh perjalanan ke kota.","Bawa tanda bunga dari pasar ke gubuk pengiriman di bawah kanan. Chirp untuk membawa Pip untuk membacanya."],
    ["Scarecrow bisa meminjam topi sebelum atau setelah ini.","Ambil topi dari taman ke Laundry Lane menggunakan peta, lalu jatuhkan di atas garis pakaian kanan."],
    ["Lulu mencuci apa pun yang ada di bak mandi.","Letakkan paketnya di bak mandi kiri atas. Chirp untuk mendapatkan perhatian Lulu."], ["Hal-hal kecil dari jauh membuat hadiah yang indah.","Bawa lonceng pasar, bunga dan pita cucian ke lingkaran kiri bawah. Letakkan mereka semua, lalu berteriak di samping mereka."]
  ],
"zh-TW": [
    ["籃子能擋住居民視線。","拖鞋在奧托攤位右下。拿起後繞過中央花壇，靠近右下花籃再放下。"], ["招牌也是可以搬的物件。","把果蔬牌放到花攤，再把鮮花牌放到果蔬攤。完成後仍可借走牌子。"], ["米娜會照料放在花攤上的東西。","先把果蔬牌放在花攤，奧托就不急著認領了。把蘋果放在花攤，退開或叫喚引米娜過來。也可先引開奧托。"],
    ["聲音或失竊物都能引人離崗。","在奧托附近叫一聲，等他過來再走遠些叫。或者拿他的東西，引他追到右邊。"], ["捲心菜又圓又重。","把捲心菜放在中央偏左的鈴座。鈴聲會同時吸引兩個人。"], ["一張野餐布需要兩種點心。","先將麵包放到左下野餐布，再帶來蘋果。蘋果被米娜藏起後也可取回。"],
    ["園丁的草帽可以借給另一個頭。","將草帽放到花園左上的稻草人旁。"], ["水會留下痕跡。","把園丁拖鞋放到池邊，拿起時仍然是溼的。"], ["阿蕨會找回自己看見的失物。","溼拖鞋留在池邊或放到阿蕨面前，退開並等他搬回原處。"], ["伊沃會檢視自己的茶桌。","把澆水壺放到右上茶桌，再叫一聲讓伊沃靠近它。"],
    ["有些重物只能慢慢拖。","木箱在花園下方。拿住它移到噴頭踏板，再放下。"], ["噴頭需要持續壓著。","保持木箱在踏板上，在噴頭旁叫喚；也可以拿著居民的物品引他追來。"], ["紅色會染到水裡。","把紅襪子放到左上洗衣盆。"], ["肥皂碰到流動的水會怎樣？","把肥皂放在中央噴泉旁。"],
    ["有些東西要從另一條街帶過來。","從早市帶鮮花招牌到洗衣巷右下投遞屋，叫喚引皮普來讀。"], ["先給稻草人戴過帽子，也可以稍後補做。","從花園拿草帽，用地圖帶到洗衣巷，放在右上晾衣繩旁。"], ["露露習慣洗盆裡的所有東西。","把包裹放到左上洗衣盆，叫一聲讓露露注意它。"], ["跨區收集的東西也可以湊成禮物。","帶早市鈴鐺、一枝花和洗衣巷絲帶到左下圓臺，逐件放好，空手在旁邊叫一聲。"]
  ],
"ru": [
    ["Корзина блокирует любопытные глаза.","Тапочка находится справа внизу от столика Отто. Поднимите его, обойдите средний цветник и бросьте его рядом с корзиной в правом нижнем углу."],
    ["Знаки тоже являются движущимися объектами.","Положите знак продукта на цветочный киоск и цветочный знак на продуктовый киоск. Вы можете взять их снова позже."],
    ["Мина убирает вещи, оставленные у неё на лавке.","Знак продукта на цветочном киоске сбивает Отто с толку. Положи яблоко туда и позови Мину. Или отвлечь Отто, а потом доставить."],
    ["Шум или украденные вещи могут отвлечь кого-то.","Чиркни рядом с Отто, подожди его, затем отступи и снова чиркни. Или носить его вещи и вести погоню на правой стороне."],
    ["Капуста круглая и довольно тяжелая.","Бросьте капусту рядом с колокольней в центре слева. Кольцо привлекает обоих соседей."], ["На пикник нужно две закуски.","Положить хлеб на нижнем левом одеяле, затем принести яблоко. Вы можете забрать яблоко из корзины Мины."],
    ["Шляпа садовника подходит для другой головы.","Положите соломенный шлем рядом со страхи в саду в левом верхнем углу."], ["Вода оставляет неизгладимый след.","Бросьте садовую тапочку на берегу пруда. При подборе он остается влажным."],
    ["Ферн получает вещи, которые он может увидеть.","Оставить влажную тапочку у пруда или перед Папоротником. Отступи назад и дай ему отнести его домой."],
    ["Иво проверяет чайный столик.","Положите поливную емкость на чайный стол в правом верхнем углу, а затем подойдите к Иво."], ["Тяжелые предметы движутся медленно.","Перенесите ящик из нижнего сада к педали распылителя и опустите его."],
    ["Педаль должна оставаться нажатой.","Оставьте ящик на педали и стукните по распылителю. Также можно заманить охоту через спрей."], ["Красный краситель течет в воде.","Положите красный носок в ванну для умывания в верхнем левом углу."],
    ["Мыло любит проточную воду.","Положите мыло рядом с центральным фонтаном."], ["Некоторые реквизиты нужно перевезти через город.","Перенесите цветочный знак с рынка в нижнюю правую хижину доставки. Череп, чтобы привести Пипа, чтобы прочитать его."],
    ["Пугало может взять шляпу до или после этого.","Принесите шляпу из сада в Laundry Lane, используя карту, затем бросьте ее в верхнем правом углу."],
    ["Лулу моет все, что есть в ванне.","Положите пакет в верхний левый умывальник. Черепашки, чтобы привлечь внимание Лулу."], ["Маленькие вещи из далеких мест делают прекрасный подарок.","Принесите колокол рынка, цветок и ленту прачечной в нижнем левом круге. Положи их все, а потом хрипит рядом с ними."]
  ],
"it": [
    ["Un cesto blocca gli occhi curiosi.","La pantofola è in basso a destra della bancarella di Otto. Prendilo, gira intorno alla fioriera centrale e lascialo cadere accanto al cestino in basso a destra."],
    ["Anche i segni sono oggetti mobili.","Mettere il segno di prodotto presso la bancarella di fiori e il segno di fiore presso la bancarella dei prodotti. Puoi prenderli in prestito di nuovo in seguito."],
    ["Mina si prende cura delle cose lasciate al suo stand.","Un cartello di prodotti agricoli alla bancarella dei fiori confonde Otto. Mettete la mela lì e chiamate Mina. O distrarre Otto prima, poi consegnarlo."],
    ["Il rumore o i beni rubati possono allontanare qualcuno.","Cirri vicino a Otto, aspetta, poi allontanati e cirri di nuovo. O portare le sue cose e condurre un inseguimento a destra."],
    ["Un cavolo è rotondo e piuttosto pesante.","Lascia cadere il cavolo accanto al campanile vicino al centro-sinistra. L'anello attira entrambi i vicini."],
    ["Un picnic ha bisogno di due spuntini.","Mettere il pane sulla coperta in basso a sinistra, poi portare la mela. Puoi recuperare una mela dal cestino di Mina."],
    ["Il cappello del giardiniere si adatta ad un’altra testa.","Metti il cappello di paglia accanto allo spaventapasseri nel giardino in alto a sinistra."],
    ["L’acqua lascia una traccia duratura.","Lascia cadere la pantofola da giardino sul bordo dello stagno. Rimane bagnato quando raccolto."], ["Fern recupera gli effetti personali che può vedere.","Lasciate la pantofola bagnata al laghetto o davanti a Fern. Fai un passo indietro e lascia che lo porti a casa."],
    ["Ivo controlla il suo tavolo da tè.","Mettete l'annaffiatoio sul tavolo da tè in alto a destra, poi chiamate Ivo con un canto."], ["Gli oggetti pesanti si muovono lentamente.","Prendi la cassa dal giardino inferiore al pedale dell'irrigatore e mettila giù."],
    ["Il pedale deve rimanere premuto.","Lasciate la cassa sul pedale e chiamate l'irrigatore. Puoi anche attirare un inseguimento attraverso lo spray."],
    ["Tintura rossa corre in acqua.","Mettete il calzino rosso nella vasca del lavaggio in alto a sinistra."], ["Il sapone ama l'acqua corrente.","Mettere il sapone accanto alla fontana centrale."],
    ["Alcune cose devono essere portate da un'altra strada.","Portate il cartello del fiore dal mercato alla capanna di consegna in basso a destra. Chirp per portare Pip sopra per leggerlo."],
    ["Lo spaventapasseri può prendere in prestito il cappello prima o dopo questo.","Prendi il cappello dal giardino e portalo a Laundry Lane usando la mappa, poi lascialo cadere dalla stendibiancheria in alto a destra."],
    ["Lulu lava tutto quello che c'è nella vasca.","Mettete il pacco nel lavandino in alto a sinistra. Cirri per attirare l'attenzione di Lulu."],
    ["Piccole cose da lontano fanno un bel regalo.","Porta la campana del mercato, un fiore e il nastro di lavanderia al cerchio in basso a sinistra. Mettili tutti giù, poi cinguettate accanto a loro."]
  ]};
const dict={};function build(lang,words,ts,hs){if(words.length!==keys.length)console.error('locale length',lang,words.length,keys.length);let d={};keys.forEach((k,i)=>d[k]=words[i]);ts.forEach((v,i)=>d['task'+i]=v);hs.forEach((v,i)=>{d['hint'+i+'a']=v[0];d['hint'+i+'b']=v[1]});dict[lang]=d}
Object.keys(values).forEach(l=>build(l,values[l],tasks[l],hints[l]));
window.RaccoonLocale={keys,values,tasks,hints,build,dict};
BooplandI18n.register('raccoon',dict);
})();
