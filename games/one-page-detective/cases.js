(() => {
  const fields = ['title','brief','location','n0','r0','w0','n1','r1','w1','n2','r2','w2','e0','d0','e1','d1','e2','d2','e3','d3','e4','d4','e5','d5','x0','x1','s0','s1','s2','ending'];
  const stories = {
    'zh-CN': [
      ['雨夜的来信','19:20，咖啡店窗边的蓝色邀请函不见了。谁动过它，又为什么？','雨歇咖啡店 · 19:20','林岚','店主','窗户整晚关着，放信的桌面不可能淋到雨。','许舟','邮递员','我只在门口避雨，没有碰过那封蓝色的信。','莫末','插画师','我19:10到店时，许舟正在门口收伞。','窗边水痕','窗户开着一道缝。雨水留下连续水痕，一直延伸到蓝信原来放的位置。','相机照片','莫末留在窗边的定时相机拍下19:07的画面：许舟拿起了桌上的蓝信。','抽屉里的信','蓝色邀请函在柜台抽屉里。纸面有干掉的水痕，封口完好，没有被拆开。','烘干便条','烘干架旁留着便条：「19:09，信已晾干，收到柜台抽屉里了。」没有署名。','桌面旧照片','相机19:00的照片里，蓝信平放在窗边。天气牌记录19:05开始下雨。','湿雨伞','门口的伞还在滴水。挂钩下贴着许舟的姓名签，符合莫末看到他收伞的说法。','连续水痕从开着的窗通到放信处，桌面确实被雨淋湿了。','19:07的照片直接拍到许舟拿信，他并非只待在门口。','雨从窗缝飘进来，打湿了蓝信。','湿信被拿起，放到架上晾干。','信晾干后，被收进柜台抽屉。','许舟为避雨进店，发现信被打湿，便把它晾干后收进抽屉。他怕擅自动信被责怪，才否认碰过信。林岚忙于后厨，记错了窗户状态。信没有被偷，只是被好好收了起来。'],
      ['歪掉的画','14:20，画廊里的一幅画忽然歪了。没有碎玻璃，也没有人承认碰过它。','小叶画廊 · 14:20','季白','馆长','这幅画14:00开馆时就已经歪了，与今天来的人无关。','阿禾','保洁员','14:00以后我就没有进过展厅，一直在储物间。','唐糖','参观者','14:11我把水洒在了画下，马上去洗手间找纸巾。','开馆照片','墙上的电子相框显示14:10拍摄的展厅照片：画框端正，地面干燥。','清洁记录','签到板上有阿禾的签名：「14:12，展厅清理洒水」。签名墨迹已干。','绿色纤维','画框上角夹着绿色纤维，和阿禾清洁刷的刷毛一致。框角有一道新擦痕。','水杯与小票','倒下的水杯旁有14:11的购水小票。水迹从杯子通向画框下方。','清洁刷','绿刷毛的长柄刷靠在柜边，杆端有画框同色的漆痕。刷子刚洗过，仍然湿着。','第二张照片','电子相框里14:13的照片显示画已经歪了，画下的地面已经擦干。','14:10画框仍然端正，所以不可能在14:00开馆时就歪了。','有签名的14:12展厅清洁记录，推翻了阿禾没进展厅的说法。','水被洒在了画下的地面。','有人进展厅，用长柄刷清理水迹。','清洁刷碰到画框，把画推歪了。','阿禾清理洒水时，长柄刷碰歪了画。他担心被责备，否认进过展厅。绿色刷毛与漆痕把接触位置连在了一起。季白把昨天另一幅画的情况记混了。这是一场清洁时的小意外。'],
      ['消失的月光花','16:20，温室中央的月光花不见了，花盆也没留下。门外只有一串车轮印。','玻璃温室 · 16:20','苏青','管理员','侧门整个下午都锁着，没人通过侧门搬运过东西。','小满','园艺助手','我今天只整理工具，没有搬动过月光花。','周远','访客','16:05我听见高温报警，之后就离开了温室。','侧门记录','电子门锁记录侧门于16:06打开、16:09关闭。泥地车轮印穿过了门槛。','搬运单','夹板上写着：「16:08，月光花 → 遮阴棚」，搬运人签名是小满。','温度记录','16:05温室达到38°C并报警。花签注明：月光花在30°C以上应转入阴凉处。','小推车','推车轮胎的缺口与侧门轮印一致。车板留有和花盆底座同大的圆形水印。','遮阴棚','侧门外的遮阴棚下就是月光花。花签完整，土壤湿润，花盆没有损坏。','花盆旧位置','地面留下圆形浅印，旁边落着一片晒黄的叶子。没有拖拽沟痕或碎陶片。','门锁的开关时间和穿过门槛的轮印，证明侧门并非一直锁着。','16:08的搬运单由小满签名，写明了月光花的新位置。','温室升温，高温警报响起。','月光花被推车从侧门运出。','月光花被安放在遮阴棚下。','小满听到高温报警，按花签说明把月光花搬去遮阴。他没先报告管理员，怕被责备才否认搬花。苏青以为侧门始终上锁。门锁、搬运单和花盆的位置拼出了同一条路线：这是一次及时的保护。']
    ],
    en: [
      ['A Letter in the Rain','At 19:20, a blue invitation is missing from the café window table. Who moved it, and why?','Rainbreak Café · 19:20','Lin','Owner','The window was shut all evening. Rain could not have reached the letter’s table.','Xu','Postal worker','I sheltered by the door. I never touched that blue letter.','Mo','Illustrator','When I arrived at 19:10, Xu was folding his umbrella by the door.','Window water trail','The window is ajar. An unbroken trail of rainwater reaches the exact spot where the blue letter lay.','Camera photograph','Mo’s unattended interval camera photographed Xu picking up the blue letter at 19:07.','Letter in the drawer','The invitation is in the counter drawer. It has dried water marks; the seal is intact and unopened.','Drying note','A note beside the drying rack reads: “19:09. Letter dry; put in the counter drawer.” It is unsigned.','Earlier photograph','The 19:00 photograph shows the letter on the window table. The weather display records rain starting at 19:05.','Wet umbrella','The umbrella by the door is still dripping. Its hook bears Xu’s name, consistent with Mo’s testimony.','The continuous water trail from the open window proves the table got wet.','The 19:07 photograph shows Xu handling the letter. He did not stay only by the door.','Rain blows through the window and wets the letter.','The wet letter is picked up and left on the rack to dry.','The dry letter is put in the counter drawer.','Xu found the wet letter while sheltering from the rain. He dried it and put it in the drawer, then denied touching it because he feared being blamed. Lin was busy in the kitchen and misremembered the window. Nothing was stolen; the letter was put away safely.'],
      ['The Crooked Picture','At 14:20, a gallery picture hangs crooked. No broken glass, and nobody admits touching it.','Little Leaf Gallery · 14:20','Ji','Curator','The picture was already crooked when we opened at 14:00. Today’s visitors had nothing to do with it.','He','Cleaner','I have not entered the gallery since 14:00. I stayed in the storeroom.','Tang','Visitor','I spilled water below the picture at 14:11 and went to find paper towels.','Opening photograph','A digital frame shows a photograph taken at 14:10. The picture is straight and the floor is dry.','Cleaning log','The clipboard bears He’s signature: “14:12, gallery water spill cleaned.” The ink is dry.','Green fibre','A green fibre caught on the upper frame matches He’s brush. A fresh scrape marks the corner.','Cup and receipt','A fallen cup lies beside a water receipt timed 14:11. Water marks lead from the cup to the wall below the picture.','Cleaning brush','The long-handled green brush stands by the cupboard. Its handle tip has paint matching the frame. The freshly washed brush is still wet.','Later photograph','The digital frame’s 14:13 photograph shows the picture crooked and the floor beneath it already clean.','The picture was straight at 14:10, so it was not crooked at opening time.','The signed 14:12 cleaning log contradicts He’s claim of never entering the gallery.','Water is spilled on the floor below the picture.','Someone enters the gallery and cleans the spill with the long brush.','The brush catches the frame and pushes the picture crooked.','He accidentally knocked the frame while cleaning the spill. Afraid of being blamed, he denied entering the gallery. Green bristles and matching paint connect the brush and frame. Ji confused this picture with another one from yesterday. It was a small cleaning accident.'],
      ['The Missing Moonflower','At 16:20, the greenhouse moonflower and its pot are gone. Wheel tracks lead through a side door.','Glasshouse · 16:20','Su','Keeper','The side door was locked all afternoon. Nobody carried anything through it.','Man','Gardening assistant','I only sorted tools today. I never moved the moonflower.','Zhou','Visitor','I heard the heat alarm at 16:05, then left the greenhouse.','Side-door log','The electronic lock records the door opening at 16:06 and closing at 16:09. Wheel tracks cross the threshold.','Transfer slip','The clipboard reads: “16:08, moonflower → shade shelter.” Man signed as the person moving it.','Temperature log','The greenhouse reached 38°C and sounded an alarm at 16:05. The plant label says to move the moonflower into shade above 30°C.','Garden trolley','A notch in the trolley tyre matches the side-door tracks. A circular water mark matches the base of the missing pot.','Shade shelter','The moonflower is in the shelter outside the side door. Its label is intact, the soil is moist and the pot is undamaged.','Empty pot spot','A pale circle remains on the floor beside a sun-yellowed leaf. There are no drag marks or broken pottery.','Lock times and tracks across the threshold show that the side door was opened.','Man’s signed transfer slip at 16:08 identifies the moonflower and its new location.','The greenhouse overheats and the temperature alarm sounds.','The moonflower is wheeled out through the side door.','The moonflower is placed under the shade shelter.','Man followed the plant label after the heat alarm and moved the moonflower into shade. He denied it because he feared blame for acting without telling Su, who assumed the side door stayed locked. The door log, transfer slip and pot location trace a timely rescue.']
    ],
    "vi": [
      [
        "Lá thư đêm mưa", "19:20, tấm thiệp mời màu xanh bên cửa sổ quán cà phê biến mất. Ai đã lấy nó đi, vì sao?", "Quán Mưa Tạnh · 19:20",
        "Lâm", "Chủ quán", "Cửa sổ đóng suốt tối. Mưa không thể làm ướt bàn đặt lá thư.", "Hứa", "Bưu tá", "Tôi chỉ trú mưa ở cửa, chưa hề chạm vào lá thư xanh.",
        "Mạc", "Họa sĩ", "Lúc 19:10 tôi tới, Hứa đang gấp ô ở cửa.", "Vệt nước bên cửa", "Cửa sổ hé mở. Một vệt nước mưa liền mạch kéo đến chỗ đặt thư xanh.",
        "Ảnh hẹn giờ", "Máy ảnh hẹn giờ của Mạc bên cửa sổ chụp lúc 19:07. Hứa đang nhấc lá thư xanh trên bàn.", "Thư trong ngăn kéo", "Thiệp xanh nằm trong ngăn kéo quầy, có vết nước đã khô. Niêm phong còn nguyên.",
        "Giấy nhắn bên giá phơi", "Ghi chú không ký tên bên giá phơi ghi “19:09, thư đã khô, đã cất vào ngăn kéo quầy”.", "Ảnh chiếc bàn", "Ảnh 19:00 cho thấy lá thư xanh đặt cạnh cửa sổ. Bảng thời tiết ghi mưa bắt đầu lúc 19:05.",
        "Ô ướt", "Ô ở cửa vẫn nhỏ nước, dưới móc có tên Hứa. Khớp với lời Mạc về việc Hứa gấp ô.", "Vệt nước từ cửa sổ hé mở kéo đến chỗ đặt thư, chứng tỏ mưa đã làm ướt bàn.",
        "Ảnh 19:07 chụp Hứa cầm thư. Hứa không chỉ đứng ở cửa.", "Mưa tạt qua khe cửa sổ làm ướt thư xanh.", "Lá thư ướt được nhặt lên đặt trên giá phơi.",
        "Thư khô được cất trong ngăn kéo quầy.", "Vào quán trú mưa, Hứa thấy thư ướt nên hong khô và cất vào ngăn kéo. Sợ bị trách vì tự ý động vào thư, Hứa chối. Lâm bận trong bếp nên nhớ nhầm. Lá thư đã được cất cẩn thận."
      ],
      [
        "Bức tranh lệch", "14:20, một bức tranh trong phòng trưng bày bị lệch. Kính không vỡ, chẳng ai nhận đã chạm vào tranh.", "Phòng tranh Lá Nhỏ · 14:20",
        "Quý", "Quản lý", "Lúc mở cửa 14:00 tranh đã lệch rồi. Không liên quan đến khách hôm nay.", "Hòa",
        "Lao công", "Sau 14:00 tôi luôn ở trong kho, chưa hề vào phòng tranh.", "Đường", "Khách xem", "14:11 tôi làm đổ nước dưới tranh rồi vào nhà vệ sinh lấy khăn giấy ngay.",
        "Ảnh lúc mở cửa", "Khung ảnh điện tử hiển thị ảnh lúc 14:10. Khung tranh thẳng, sàn khô.", "Sổ vệ sinh", "Bảng có chữ ký của Hòa bên dòng “14:12, lau nước đổ trong phòng tranh”. Mực đã khô.",
        "Sợi xanh", "Sợi xanh kẹt ở góc trên khung tranh trùng lông bàn chải của Hòa. Có vết xước mới.", "Cốc và hóa đơn", "Bên cốc đổ có hóa đơn mua nước lúc 14:11. Vệt nước kéo từ cốc đến dưới tranh.",
        "Bàn chải", "Bàn chải cán dài lông xanh cạnh tủ vừa rửa, còn ướt. Đầu cán dính sơn cùng màu khung tranh.", "Ảnh sau đó", "Ảnh lúc 14:13 cho thấy tranh đã lệch, sàn bên dưới đã lau khô.",
        "Ảnh từ 14:00 đến 14:10 cho thấy tranh vẫn thẳng khi mở cửa.", "Chữ ký của Hòa lúc 14:12 chứng minh Hòa đã vào phòng tranh.",
        "Nước đổ ra sàn dưới bức tranh.", "Có người vào dùng bàn chải cán dài lau nước.", "Bàn chải chạm khung khiến bức tranh lệch.", "Hòa vô tình đụng khung khi lau nước rồi chối vì sợ bị trách. Sợi xanh và vết sơn trùng nhau. Quý nhớ nhầm bức tranh khác hôm qua. Đây là sự cố khi dọn dẹp."
      ],
      [
        "Hoa ánh trăng mất tích", "16:20, chậu hoa ánh trăng giữa nhà kính biến mất. Ngoài cửa chỉ còn một vệt bánh xe.", "Nhà kính · 16:20",
        "Tô", "Quản lý", "Cửa bên khóa suốt chiều. Chưa ai chở gì qua đó.", "Mãn", "Phụ vườn", "Hôm nay tôi chỉ xếp dụng cụ. Tôi không chuyển chậu hoa ánh trăng.",
        "Chu", "Khách xem", "16:05 tôi nghe báo động nhiệt độ cao rồi rời nhà kính.", "Nhật ký cửa bên", "Khóa điện tử ghi cửa mở lúc 16:06, đóng lúc 16:09. Vệt bánh xe lấm bùn băng qua ngưỡng cửa.",
        "Phiếu vận chuyển", "Trên bảng có phiếu “16:08, hoa ánh trăng → mái che” mang chữ ký Mãn.", "Nhật ký nhiệt độ", "16:05 nhà kính đạt 38°C và báo động. Nhãn hoa dặn đưa vào bóng râm khi trên 30°C.",
        "Xe đẩy", "Vết sứt lốp xe khớp dấu bánh ở cửa bên. Trên xe có vệt nước tròn bằng đáy chậu.", "Mái che",
        "Chậu hoa nằm dưới mái che ngoài cửa bên. Nhãn còn nguyên, đất ẩm, chậu lành.", "Vị trí cũ", "Nền có vòng tròn nhạt và một lá úa nắng. Không có vết kéo hoặc mảnh vỡ.",
        "Nhật ký và vệt bánh xe qua ngưỡng cửa chứng minh cửa bên từng mở.", "Phiếu 16:08 có chữ ký Mãn và ghi rõ chỗ mới của hoa.",
        "Nhiệt độ tăng, chuông báo động vang lên.", "Chậu hoa được đẩy qua cửa bên.", "Chậu hoa được đặt dưới mái che.",
        "Mãn nghe báo động và đưa hoa vào bóng râm theo nhãn. Mãn chưa báo quản lý nên sợ bị trách, còn Tô tưởng cửa luôn khóa. Khóa, phiếu và chậu hoa xác nhận hoa đã được cứu kịp thời."
      ]
    ],
    "tr": [
      [
        "Yağmurlu gecedeki mektup", "Saat 19:20. Kafenin pencere kenarındaki mavi davetiye kayıp. Onu kim, neden aldı?", "Yağmur Kafe · 19:20", "Lin",
        "Kafe sahibi", "Pencere akşam boyunca kapalıydı. Yağmur mektubun durduğu masayı ıslatmış olamaz.", "Xu", "Postacı", "Sadece girişte yağmurdan korundum. Mavi mektuba hiç dokunmadım.", "Mo", "Çizer",
        "19:10’da geldiğimde Xu girişte şemsiyesini kapatıyordu.", "Pencere izi", "Pencere aralık. Yağmur suyu pencereyle mavi mektubun yeri arasında kesintisiz iz bırakmış.",
        "Fotoğraf", "Mo’nun pencere kenarındaki zaman ayarlı kamerası 19:07’de Xu’yu masadan mavi mektubu alırken çekmiş.", "Çekmecedeki mektup", "Mavi davetiye tezgâh çekmecesinde. Üzerinde kurumuş su izleri var. Mührü bozulmamış.",
        "Kurutma notu", "Rafın yanındaki imzasız notta “19:09, mektup kurudu, tezgâh çekmecesine kaldırıldı” yazıyor.", "Masanın eski fotoğrafı",
        "19:00’daki karede mektup pencere kenarında. Hava kaydına göre yağmur 19:05’te başlamış.", "Islak şemsiye", "Kapıdaki şemsiye hâlâ damlıyor. Askıdaki Xu etiketi, Mo’nun Xu’yu şemsiyesini kapatırken gördüğü ifadesiyle uyumlu.",
        "Yağmur izi aralık pencereden mektubun yerine kadar uzanıyor. Masa ıslanmış.", "19:07’de çekilen fotoğrafta Xu mektubu alıyor. Hep kapıda durmamış.",
        "Pencere aralığından giren yağmur mektubu ıslattı.", "Islak mektup alınıp rafa kurutmaya kondu.", "Kuruyan mektup tezgâh çekmecesine kaldırıldı.",
        "Yağmurdan kaçan Xu mektubu ıslak görünce kurutup çekmeceye koydu. İzinsiz aldığı için azarlanmaktan korkup inkâr etti. Lin mutfakta meşguldü, pencereyi yanlış hatırladı. Mektup güvende."
      ],
      [
        "Eğri tablo", "14:20’de galeride bir tablonun eğri olduğu fark edildi. Cam sağlam, kimse dokunduğunu kabul etmiyor.", "Küçük Yaprak Galerisi · 14:20",
        "Ji", "Müdür", "14:00’te açtığımızda tablo zaten eğriydi. Bugünkü ziyaretçilerle ilgisi yok.", "He", "Temizlikçi",
        "14:00’ten beri depodaydım, salona hiç girmedim.", "Tang", "Ziyaretçi", "14:11’de tablonun altına su döktüm. Hemen peçete almaya lavaboya gittim.",
        "Açılış fotoğrafı", "Dijital çerçevedeki 14:10 fotoğrafında tablo düz, zemin kuru.", "Temizlik kaydı", "“14:12, salondaki su temizlendi” kaydının altında He’nin kurumuş imzası var.",
        "Yeşil lif", "Çerçevenin üst köşesindeki yeşil lif He’nin fırçasının kıllarıyla aynı. Köşede yeni bir çizik var.", "Bardak ve fiş", "Devrilen bardağın yanında 14:11 tarihli su fişi var. Su izi tablonun altına uzanıyor.",
        "Temizlik fırçası", "Dolabın yanındaki uzun saplı yeşil fırça yeni yıkanmış, hâlâ ıslak. Sapın ucundaki boya çerçeveyle aynı renkte.",
        "İkinci fotoğraf", "14:13 fotoğrafında tablo eğri, altındaki zemin silinmiş ve kuru.", "14:00–14:10 fotoğraflarında tablo düz. Açılışta eğri değildi.",
        "14:12’deki imzalı kayıt He’nin salona girdiğini kanıtlıyor.", "Tablonun altına su döküldü.", "Biri salona girip uzun saplı fırçayla suyu temizledi.",
        "Fırça çerçeveye çarpıp tabloyu eğdi.", "He suyu silerken tabloyu yanlışlıkla eğdi ve azar işitmekten korkup inkâr etti. Yeşil lif ve boya izi teması doğruladı. Ji dünkü başka bir tabloyla karıştırdı."
      ],
      [
        "Kayıp ay çiçeği", "16:20’de seranın ortasındaki ay çiçeği saksısıyla kayboldu. Dışarıda yalnızca tekerlek izleri var.", "Cam sera · 16:20",
        "Su", "Sorumlu", "Yan kapı öğleden sonra hep kilitliydi. Oradan kimse bir şey taşımadı.", "Man", "Bahçıvan yardımcısı", "Bugün sadece aletleri düzenledim. Ay çiçeğini taşımadım.",
        "Zhou", "Ziyaretçi", "16:05’te yüksek sıcaklık alarmını duyunca seradan çıktım.", "Yan kapı kaydı", "Elektronik kilide göre kapı 16:06’da açılıp 16:09’da kapandı. Çamurlu tekerlek izleri eşiği geçiyor.",
        "Taşıma belgesi", "Panoda “16:08, ay çiçeği → gölgelik” yazıyor. Taşıyanın imzası Man’a ait.", "Sıcaklık kaydı", "16:05’te sera 38°C’ye ulaştı ve alarm çaldı. Etikete göre çiçek 30°C’nin üzerinde gölgeye alınmalı.",
        "El arabası", "Lastikteki çentik kapıdaki izlerle eşleşiyor. Arabada saksının tabanı kadar yuvarlak su izi var.", "Gölgelik", "Ay çiçeği yan kapının dışındaki gölgelikte. Etiket ve saksı sağlam, toprak nemli.",
        "Eski yer", "Yerde soluk bir halka ve sararmış bir yaprak var. Sürükleme izi veya kırık parça yok.", "Kilit kaydı ve eşikteki izler yan kapının açıldığını kanıtlıyor.",
        "Man’ın imzaladığı 16:08 belgesi çiçeğin yeni yerini belirtiyor.", "Sera ısındı ve alarm çaldı.",
        "Ay çiçeği arabayla yan kapıdan çıkarıldı.", "Ay çiçeği gölgeliğe kondu.", "Man alarmı duyunca etikete göre çiçeği gölgeye taşıdı. Haber vermediği için azar işitmekten korkup inkâr etti. Su kapıyı kilitli sanıyordu. Kayıtlar ve saksı çiçeğin zamanında korunduğunu gösteriyor."
      ]
    ],
    "id": [
      [
        "Surat di malam hujan", "Pukul 19:20, undangan biru di dekat jendela kafe hilang. Siapa yang memindahkannya dan mengapa?", "Kafe Usai Hujan · 19:20",
        "Lin", "Pemilik kafe", "Jendela tertutup sepanjang malam. Hujan mustahil membasahi meja tempat surat itu.", "Xu", "Tukang pos", "Saya hanya berteduh di pintu. Saya tidak pernah menyentuh surat biru itu.",
        "Mo", "Ilustrator", "Saat saya tiba pukul 19:10, Xu sedang melipat payung di pintu.", "Jejak air", "Jendela terbuka sedikit. Jejak air hujan menyambung dari celah itu hingga tempat surat biru semula.",
        "Foto kamera", "Kamera otomatis milik Mo di dekat jendela memotret Xu saat mengambil surat biru dari meja pukul 19:07.", "Surat di laci", "Undangan biru ada di laci meja kasir. Ada bekas air yang sudah kering, segelnya masih utuh.",
        "Catatan pengeringan", "Di dekat rak ada catatan tanpa nama. “19:09, surat sudah kering dan disimpan di laci meja kasir.”",
        "Foto meja sebelumnya", "Foto pukul 19:00 menunjukkan surat biru di tepi jendela. Hujan tercatat mulai pukul 19:05.", "Payung basah", "Payung di pintu masih menetes. Label Xu di bawah kait sesuai dengan kesaksian Mo tentang Xu yang melipat payung.",
        "Jejak air dari jendela sampai ke tempat surat. Meja memang terkena hujan.", "Foto pukul 19:07 menunjukkan Xu mengambil surat. Ia tidak hanya berada di pintu.",
        "Hujan masuk lewat celah jendela dan membasahi surat biru.", "Surat basah diangkat dan diletakkan di rak agar kering.", "Surat kering disimpan di laci meja kasir.",
        "Saat berteduh, Xu melihat surat basah, mengeringkan lalu menyimpannya di laci. Ia menyangkal karena takut dimarahi telah menyentuhnya tanpa izin. Lin sibuk di dapur dan salah ingat tentang jendela. Surat itu aman."
      ],
      [
        "Lukisan miring", "Pukul 14:20, sebuah lukisan di galeri tampak miring. Kacanya utuh. Tidak ada yang mengaku menyentuhnya.", "Galeri Daun Kecil · 14:20",
        "Ji", "Kurator", "Saat galeri buka pukul 14:00 lukisan sudah miring. Pengunjung hari ini tidak ada hubungannya.", "He", "Petugas kebersihan",
        "Sejak pukul 14:00 saya berada di gudang dan tidak masuk ruang pamer.", "Tang", "Pengunjung", "Pukul 14:11 saya menumpahkan air di bawah lukisan dan langsung ke toilet untuk mencari tisu.",
        "Foto pembukaan", "Foto di bingkai digital pukul 14:10 menunjukkan lukisan lurus dan lantai kering.", "Catatan kebersihan",
        "Baris “14:12, membersihkan tumpahan di ruang pamer” ditandatangani He. Tinta sudah kering.", "Serat hijau", "Serat hijau di sudut atas bingkai cocok dengan bulu sikat He. Ada goresan baru.",
        "Gelas dan struk", "Di samping gelas yang jatuh ada struk air pukul 14:11. Jejak air menuju bawah lukisan.",
        "Sikat", "Sikat hijau bergagang panjang di dekat lemari masih basah setelah dicuci. Ujung gagang terkena cat sewarna bingkai.",
        "Foto kedua", "Foto pukul 14:13 menunjukkan lukisan miring dan lantai di bawahnya sudah dilap hingga kering.", "Foto pukul 14:00–14:10 menunjukkan lukisan lurus sejak pembukaan.",
        "Tanda tangan He pukul 14:12 membantah bahwa ia tidak masuk ruang pamer.", "Air tumpah di bawah lukisan.",
        "Seseorang masuk dan membersihkannya dengan sikat bergagang panjang.", "Sikat menyenggol bingkai hingga lukisan miring.", "He tidak sengaja menyenggol lukisan saat membersihkan tumpahan. Ia menyangkal karena takut dimarahi. Serat dan cat membuktikannya. Ji keliru mengingat lukisan lain kemarin."
      ],
      [
        "Bunga bulan hilang", "Pukul 16:20 bunga bulan di tengah rumah kaca hilang bersama potnya. Di luar hanya ada jejak roda.", "Rumah kaca · 16:20",
        "Su", "Pengelola", "Pintu samping terkunci sepanjang sore. Tak ada yang mengangkut barang lewat sana.", "Man", "Asisten kebun", "Hari ini saya hanya merapikan alat. Saya tidak memindahkan bunga bulan.",
        "Zhou", "Pengunjung", "Saya mendengar alarm suhu tinggi pukul 16:05 lalu keluar dari rumah kaca.", "Catatan pintu", "Kunci elektronik mencatat pintu samping dibuka pukul 16:06 dan ditutup 16:09. Jejak roda berlumpur melewati ambang.",
        "Surat angkut", "Papan mencatat “16:08, bunga bulan → tempat teduh” dengan tanda tangan Man sebagai pengangkut.", "Catatan suhu",
        "Pukul 16:05 suhu mencapai 38°C dan alarm berbunyi. Label meminta bunga dipindahkan ke tempat teduh jika suhu di atas 30°C.",
        "Gerobak", "Cacat ban cocok dengan jejak di pintu samping. Ada bekas air bundar seukuran alas pot pada gerobak.", "Tempat teduh", "Bunga bulan berada di bawah naungan di luar pintu samping. Label utuh, tanah lembap, pot tidak rusak.",
        "Posisi semula", "Ada bekas lingkaran pucat dan daun menguning di lantai. Tidak ada bekas seretan atau pecahan.", "Catatan kunci dan jejak roda membuktikan pintu samping sempat dibuka.",
        "Surat angkut pukul 16:08 yang ditandatangani Man menunjukkan lokasi baru bunga.", "Suhu naik dan alarm berbunyi.",
        "Bunga dibawa dengan gerobak lewat pintu samping.", "Bunga ditempatkan di bawah naungan.", "Man mendengar alarm dan menaati label. Ia menyangkal karena takut dimarahi belum melapor. Su mengira pintu selalu terkunci. Kunci, surat angkut dan pot menunjukkan bunga diselamatkan tepat waktu."
      ]
    ],
    "zh-TW": [
      [
        "雨夜的來信", "19:20，咖啡店窗邊的藍色邀請函不見了。誰動過它，又為什麼？", "雨歇咖啡店 · 19:20", "林嵐", "店主", "窗戶整晚關著，放信的桌面不可能淋到雨。", "許舟", "郵遞員", "我只在門口避雨，沒有碰過那封藍色的信。", "莫末", "插畫師", "我19:10到店時，許舟正在門口收傘。",
        "窗邊水痕", "窗戶開著一道縫。雨水留下連續水痕，一直延伸到藍信原來放的位置。", "相機照片", "莫末留在窗邊的定時相機拍下19:07的畫面：許舟拿起了桌上的藍信。", "抽屜裡的信", "藍色邀請函在櫃檯抽屜裡。紙面有幹掉的水痕，封口完好，沒有被拆開。", "烘乾便條", "烘乾架旁留著便條：「19:09，信已晾乾，收到櫃檯抽屜裡了。」沒有署名。",
        "桌面舊照片", "相機19:00的照片裡，藍信平放在窗邊。天氣牌記錄19:05開始下雨。", "溼雨傘", "門口的傘還在滴水。掛鉤下貼著許舟的姓名籤，符合莫末看到他收傘的說法。", "連續水痕從開著的窗通到放信處，桌面確實被雨淋溼了。", "19:07的照片直接拍到許舟拿信，他並非只待在門口。",
        "雨從窗縫飄進來，打溼了藍信。", "溼信被拿起，放到架上晾乾。", "信晾乾後，被收進櫃檯抽屜。", "許舟為避雨進店，發現信被打溼，便把它晾乾後收進抽屜。他怕擅自動信被責怪，才否認碰過信。林嵐忙於後廚，記錯了窗戶狀態。信沒有被偷，只是被好好收了起來。"
      ],
      [
        "歪掉的畫", "14:20，畫廊裡的一幅畫忽然歪了。沒有碎玻璃，也沒有人承認碰過它。", "小葉畫廊 · 14:20", "季白", "館長", "這幅畫14:00開館時就已經歪了，與今天來的人無關。", "阿禾", "保潔員", "14:00以後我就沒有進過展廳，一直在儲物間。", "唐糖", "參觀者",
        "14:11我把水灑在了畫下，馬上去洗手間找紙巾。", "開館照片", "牆上的電子相框顯示14:10拍攝的展廳照片：畫框端正，地面乾燥。", "清潔記錄", "簽到板上有阿禾的簽名：「14:12，展廳清理灑水」。簽名墨跡已幹。", "綠色纖維", "畫框上角夾著綠色纖維，和阿禾清潔刷的刷毛一致。框角有一道新擦痕。",
        "水杯與小票", "倒下的水杯旁有14:11的購水小票。水跡從杯子通向畫框下方。", "清潔刷", "綠刷毛的長柄刷靠在櫃邊，杆端有畫框同色的漆痕。刷子剛洗過，仍然溼著。", "第二張照片", "電子相框裡14:13的照片顯示畫已經歪了，畫下的地面已經擦乾。", "14:10畫框仍然端正，所以不可能在14:00開館時就歪了。",
        "有簽名的14:12展廳清潔記錄，推翻了阿禾沒進展廳的說法。", "水被灑在了畫下的地面。", "有人進展廳，用長柄刷清理水跡。", "清潔刷碰到畫框，把畫推歪了。", "阿禾清理灑水時，長柄刷碰歪了畫。他擔心被責備，否認進過展廳。綠色刷毛與漆痕把接觸位置連在了一起。季白把昨天另一幅畫的情況記混了。這是一場清潔時的小意外。"
      ],
      [
        "消失的月光花", "16:20，溫室中央的月光花不見了，花盆也沒留下。門外只有一串車輪印。", "玻璃溫室 · 16:20", "蘇青", "管理員", "側門整個下午都鎖著，沒人透過側門搬運過東西。", "小滿", "園藝助手", "我今天只整理工具，沒有搬動過月光花。", "周遠", "訪客", "16:05我聽見高溫報警，之後就離開了溫室。",
        "側門記錄", "電子門鎖記錄側門於16:06開啟、16:09關閉。泥地車輪印穿過了門檻。", "搬運單", "夾板上寫著：「16:08，月光花 → 遮陰棚」，搬運人簽名是小滿。", "溫度記錄", "16:05溫室達到38°C並報警。花簽註明：月光花在30°C以上應轉入陰涼處。", "小推車",
        "推車輪胎的缺口與側門輪印一致。車板留有和花盆底座同大的圓形水印。", "遮陰棚", "側門外的遮陰棚下就是月光花。花簽完整，土壤溼潤，花盆沒有損壞。", "花盆舊位置", "地面留下圓形淺印，旁邊落著一片曬黃的葉子。沒有拖拽溝痕或碎陶片。", "門鎖的開關時間和穿過門檻的輪印，證明側門並非一直鎖著。",
        "16:08的搬運單由小滿簽名，寫明瞭月光花的新位置。", "溫室升溫，高溫警報響起。", "月光花被推車從側門運出。", "月光花被安放在遮陰棚下。", "小滿聽到高溫報警，按花籤說明把月光花搬去遮陰。他沒先報告管理員，怕被責備才否認搬花。蘇青以為側門始終上鎖。門鎖、搬運單和花盆的位置拼出了同一條路線：這是一次及時的保護。"
      ]
    ],
    "ru": [
      [
        "Письмо под дождём", "В 19:20 со стола у окна в кафе пропало синее приглашение. Кто и зачем его взял?", "Кафе «После дождя» · 19:20", "Линь", "Хозяйка кафе",
        "Окно весь вечер было закрыто. Дождь никак не мог намочить стол с письмом.", "Сюй", "Почтальон", "Я лишь укрывался от дождя у входа. Синего письма я не касался.",
        "Мо", "Иллюстратор", "Когда я пришёл в 19:10, Сюй складывал зонт у входа.", "Следы воды", "Окно приоткрыто. От щели тянется непрерывная дорожка дождевой воды до места, где лежало письмо.",
        "Снимок", "Камера Мо у окна сработала по таймеру в 19:07. На снимке Сюй берёт со стола синее письмо.", "Письмо в ящике", "Синее приглашение лежит в ящике под стойкой. На бумаге высохшие разводы. Печать не нарушена.",
        "Записка у сушилки", "Рядом с сушилкой записка без подписи. «19:09. Письмо высохло. Убрано в ящик под стойкой».", "Ранний снимок",
        "В 19:00 синее письмо лежало у окна. Согласно записи, дождь начался в 19:05.", "Мокрый зонт", "С зонта у входа ещё капает. На крючке имя Сюя. Это совпадает с рассказом Мо о том, как Сюй складывал зонт.",
        "След от приоткрытого окна доказывает, что дождь намочил стол с письмом.", "На снимке в 19:07 Сюй берёт письмо. Значит, он отходил от двери.",
        "Дождь через щель в окне намочил синее письмо.", "Мокрое письмо подняли и положили сушиться.", "Высохшее письмо убрали в ящик под стойкой.",
        "Сюй зашёл укрыться от дождя, заметил мокрое письмо, высушил его и убрал в ящик. Он отрицал это, боясь упрёков за самовольство. Линь была занята на кухне и перепутала, когда закрыла окно. Письмо в сохранности."
      ],
      [
        "Кривая картина", "В 14:20 в галерее заметили, что картина висит криво. Стекло цело. Никто не признаётся, что касался рамы.", "Галерея «Листок» · 14:20",
        "Цзи", "Куратор", "При открытии в 14:00 картина уже висела криво. Сегодняшние гости ни при чём.", "Хэ", "Уборщик",
        "С 14:00 я был в кладовой и в зал не заходил.", "Тан", "Посетитель", "В 14:11 я пролил воду под картиной и сразу пошёл за салфетками.",
        "Снимок при открытии", "На цифровом снимке в 14:10 рама висит ровно, пол сухой.", "Журнал уборки", "Под записью «14:12. Уборка пролитой воды в зале» подпись Хэ. Чернила высохли.",
        "Зелёное волокно", "В верхнем углу рамы свежая царапина и зелёная щетинка, такая же, как на щётке Хэ.", "Стакан и чек",
        "У опрокинутого стакана чек за воду на 14:11. От стакана под картину тянется мокрый след.", "Щётка", "У шкафа вымытая и ещё мокрая зелёная щётка на длинной ручке. На её конце краска в цвет рамы.",
        "Второй снимок", "На фото в 14:13 картина висит криво, а пол под ней уже вытерт насухо.", "С 14:00 до 14:10 картина висела ровно, в том числе при открытии.",
        "Подпись Хэ в журнале уборки в 14:12 доказывает, что он заходил в зал.", "Под картиной пролили воду.", "Кто-то зашёл и вытер воду щёткой на длинной ручке.",
        "Щётка задела раму и сдвинула картину.", "Хэ случайно задел раму при уборке и испугался выговора. Зелёное волокно и краска подтвердили контакт. Цзи перепутал эту картину с другой, которую видел вчера."
      ],
      [
        "Исчезнувший лунный цветок", "В 16:20 из центра теплицы пропал лунный цветок вместе с горшком. Снаружи лишь следы колёс.", "Стеклянная теплица · 16:20", "Су", "Смотритель",
        "Боковая дверь после полудня всё время была заперта. Никто оттуда ничего не вывозил.", "Мань", "Помощник садовника", "Сегодня я только разбирал инструменты. Лунный цветок я не переносил.",
        "Чжоу", "Посетитель", "В 16:05 я услышал сигнал о перегреве и вышел из теплицы.", "Журнал двери", "По данным замка дверь открылась в 16:06 и закрылась в 16:09. Грязные следы колёс пересекают порог.",
        "Накладная", "На планшете запись «16:08, лунный цветок → под навес». Подписал перевозчик Мань.", "Температура",
        "В 16:05 при 38°C сработала сигнализация. На бирке указано, что выше 30°C цветок нужно перенести в тень.",
        "Тележка", "Выемка в шине совпадает со следом у двери. На тележке мокрый круг размером с дно горшка.",
        "Навес", "Лунный цветок под навесом за боковой дверью. Бирка и горшок целы, земля влажная.", "Прежнее место",
        "На полу бледный круг и пожелтевший лист. Нет ни борозд, ни осколков.", "Замок и следы колёс доказывают, что боковую дверь открывали.",
        "В накладной на 16:08 с подписью Маня указано новое место цветка.", "В теплице стало жарко и сработала сигнализация.",
        "Цветок вывезли через боковую дверь на тележке.", "Цветок поставили под навес.", "Мань услышал сигнал и перенёс цветок в тень по инструкции. Он боялся выговора за то, что не предупредил Су. Смотритель считал дверь запертой. Замок, накладная и горшок помогли установить, как цветок вовремя спасли."
      ]
    ],
    "it": [
      [
        "La lettera sotto la pioggia", "Alle 19:20 sparisce l’invito blu dal tavolo accanto alla finestra del bar. Chi lo ha preso e perché?", "Caffè Dopo la pioggia · 19:20",
        "Lin", "Proprietaria", "La finestra è rimasta chiusa tutta la sera. La pioggia non poteva bagnare il tavolo con la lettera.", "Xu", "Postino",
        "Mi sono solo riparato dalla pioggia all’ingresso. Non ho mai toccato la lettera blu.", "Mo", "Illustratore", "Quando sono arrivato alle 19:10, Xu stava chiudendo l’ombrello all’ingresso.",
        "Traccia d’acqua", "La finestra è socchiusa. Una scia continua d’acqua arriva dalla fessura al punto in cui si trovava la lettera blu.",
        "Fotografia", "La macchina fotografica di Mo vicino alla finestra ha scattato una foto automatica alle 19:07. Xu sta prendendo la lettera blu dal tavolo.", "Lettera nel cassetto",
        "L’invito blu è nel cassetto del bancone. Mostra aloni d’acqua asciutti. Il sigillo è intatto.", "Nota sullo stendino", "Un biglietto anonimo accanto allo stendino dice «19:09, lettera asciutta, riposta nel cassetto del bancone».",
        "Foto precedente", "Alle 19:00 la lettera blu era sul tavolo vicino alla finestra. Il registro meteo segna l’inizio della pioggia alle 19:05.",
        "Ombrello bagnato", "L’ombrello all’ingresso gocciola ancora. Sul gancio c’è il nome di Xu. Corrisponde al racconto di Mo, che lo ha visto chiuderlo.",
        "La scia d’acqua dalla finestra alla lettera prova che il tavolo si è bagnato.", "La foto delle 19:07 mostra Xu che prende la lettera. Non è rimasto sempre alla porta.",
        "La pioggia entra dalla finestra socchiusa e bagna la lettera blu.", "La lettera viene raccolta e messa sullo stendino.", "Una volta asciutta, la lettera viene riposta nel cassetto del bancone.",
        "Xu entra per ripararsi, vede la lettera bagnata, la asciuga e la mette nel cassetto. Teme un rimprovero per averla presa senza permesso e nega. Lin, impegnata in cucina, ricorda male la finestra. La lettera è al sicuro."
      ],
      [
        "Il quadro storto", "Alle 14:20 un quadro in galleria è storto. Il vetro è intatto e nessuno ammette di averlo toccato.", "Galleria Fogliolina · 14:20",
        "Ji", "Curatore", "Il quadro era già storto all’apertura delle 14:00. I visitatori di oggi non c’entrano.", "He",
        "Addetto alle pulizie", "Dalle 14:00 sono rimasto nel deposito, senza mai entrare in sala.", "Tang", "Visitatore", "Alle 14:11 ho versato acqua sotto il quadro e sono corso in bagno a cercare della carta.",
        "Foto d’apertura", "La cornice digitale mostra una foto delle 14:10. Il quadro è dritto e il pavimento asciutto.", "Registro pulizie",
        "La nota «14:12, pulizia dell’acqua in sala» porta la firma di He. L’inchiostro è asciutto.", "Fibra verde", "Nell’angolo superiore della cornice ci sono un graffio recente e una fibra verde identica alle setole della spazzola di He.",
        "Bicchiere e scontrino", "Uno scontrino per l’acqua delle 14:11 è vicino al bicchiere rovesciato. La scia arriva sotto il quadro.",
        "Spazzola", "Vicino all’armadio c’è una spazzola verde appena lavata e ancora bagnata. Sulla punta del lungo manico c’è vernice del colore della cornice.",
        "Seconda foto", "Nella foto delle 14:13 il quadro è già storto e il pavimento sottostante è stato asciugato.", "Nelle foto dalle 14:00 alle 14:10 il quadro è dritto, anche all’apertura.",
        "La firma di He delle 14:12 dimostra che è entrato in sala.", "Si versa acqua sotto il quadro.",
        "Qualcuno entra e pulisce con la spazzola dal manico lungo.", "La spazzola urta la cornice e sposta il quadro.", "He ha urtato il quadro per sbaglio durante la pulizia e ha negato per paura di un rimprovero. La fibra e la vernice confermano il contatto. Ji ha confuso il quadro con un altro visto ieri."
      ],
      [
        "Il fiore di luna scomparso", "Alle 16:20 il fiore di luna al centro della serra è sparito con il vaso. Fuori restano solo tracce di ruote.", "Serra di vetro · 16:20",
        "Su", "Custode", "La porta laterale era chiusa a chiave tutto il pomeriggio. Nessuno ha trasportato nulla di lì.", "Man", "Aiuto giardiniere",
        "Oggi ho solo riordinato gli attrezzi. Non ho spostato il fiore di luna.", "Zhou", "Visitatore", "Alle 16:05 ho sentito l’allarme per il caldo e sono uscito dalla serra.",
        "Registro della porta", "La serratura elettronica registra l’apertura alle 16:06 e la chiusura alle 16:09. Tracce di ruote infangate superano la soglia.",
        "Documento di trasporto", "La nota «16:08, fiore di luna → tettoia» è firmata da Man, che ha effettuato il trasporto.", "Registro termico",
        "Alle 16:05 la serra ha raggiunto 38°C ed è scattato l’allarme. Il cartellino prescrive di spostare il fiore all’ombra oltre 30°C.",
        "Carrello", "Una tacca sul pneumatico coincide con la traccia alla porta. Sul piano c’è un alone circolare grande come la base del vaso.",
        "Tettoia", "Il fiore è sotto la tettoia fuori dalla porta laterale. Cartellino e vaso intatti, terra umida.",
        "Posizione iniziale", "Sul pavimento ci sono un cerchio chiaro e una foglia ingiallita dal sole. Nessuna traccia di trascinamento o coccio.",
        "Il registro e le tracce provano che la porta laterale è stata aperta.", "La nota delle 16:08 firmata da Man indica la nuova posizione del fiore.",
        "La serra si scalda e scatta l’allarme.", "Il carrello porta il fiore fuori dalla porta laterale.", "Il fiore viene sistemato sotto la tettoia.",
        "Man sente l’allarme e porta il fiore all’ombra come indica il cartellino. Nega per paura di un rimprovero perché non ha avvisato Su, che credeva la porta chiusa. Serratura, documento e vaso confermano che il fiore è stato salvato in tempo."
      ]
    ]
  };
  const definitions = [
    {id:'letter',art:'cafe',actor:1,points:[[32,29],[75,38],[68,72],[59,31],[27,69],[11,72]]},
    {id:'picture',art:'gallery',actor:1,points:[[15,32],[83,34],[67,22],[32,76],[72,78],[15,64]]},
    {id:'flower',art:'greenhouse',actor:1,points:[[74,27],[45,67],[16,30],[68,77],[89,55],[27,78]]}
  ].map(c => ({...c,pairs:[{w:0,e:0},{w:1,e:1}],order:[0,1,2]}));
  window.DetectiveCases = {fields,stories,definitions};
})();
