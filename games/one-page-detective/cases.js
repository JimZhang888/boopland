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
        "Một lá thư trong mưa", "Lúc 19:20, một lá thư mời màu xanh bị mất từ cửa sổ quán cà phê. Ai đã di chuyển nó, và tại sao?", "Cà phê Rainbreak · 19:20",
        "Linh Lam", "Người sở hữu", "Cửa sổ đóng kín cả buổi tối. Mưa không thể đến được bàn của thư.", "Xuân Thủy", "Người bưu điện", "Tôi đã trốn ở cửa, tôi chưa bao giờ chạm vào chữ xanh đó.",
        "MB", "Nhà minh họa", "Khi tôi đến lúc 19:10, Xu đang gấp dù của mình bên cửa.", "Đường nước cửa sổ", "Cửa sổ mở. Một dấu vết không bị phá vỡ của nước mưa đến chính xác nơi chữ cái xanh nằm.",
        "Ảnh máy ảnh", "Máy ảnh không người lái của Mo chụp ảnh Xu lấy chữ xanh vào lúc 19:07.", "Thư trong ngăn kéo", "Bức thư mời ở trong ngăn kéo. Nó có dấu hiệu nước khô; con dấu còn nguyên vẹn và chưa mở.",
        "Ghi chú khô", "Một ghi chú bên cạnh tủ khô có ghi: \"19:09. Thư khô; đặt vào ngăn kéo bàn.” Nó không có chữ ký.", "Bức ảnh trước đó", "Bức ảnh chụp lúc 19:00 cho thấy lá thư trên bàn cửa sổ. Bộ hiển thị thời tiết ghi nhận mưa bắt đầu từ 19:05.",
        "Đồi ướt", "Đồm bên cửa vẫn còn chảy nước. Mũi của nó mang tên của Xu, phù hợp với lời khai của Mo.", "Dấu vết nước liên tục từ cửa sổ mở chứng tỏ bàn đã bị ướt.",
        "Bức ảnh 19:07 cho thấy Xu đang cầm lá thư. Ông ta không chỉ ở bên cửa.", "Mưa thổi qua cửa sổ và làm ướt lá thư.", "Lá thư ướt được lấy và để trên kệ để khô.",
        "Thư khô được đặt trong ngăn kéo của bàn.", "Xu tìm thấy lá thư ướt khi đang trốn tránh mưa. Anh ta đã làm khô nó và đặt nó vào ngăn kéo, sau đó từ chối chạm vào nó vì anh ta sợ bị buộc tội. Lin đang bận trong bếp và nhớ sai cửa sổ. Không có gì bị đánh cắp; lá thư được đặt an toàn."
      ],
      [
        "Bức ảnh bị cong", "Lúc 14:20, một bức tranh trong phòng tranh treo lệch. Không có vỡ kính, và không ai thừa nhận đã chạm vào nó.", "Phòng triển lãm lá nhỏ · 14:20",
        "Đúng vậy", "Trưởng nhóm", "Bức ảnh đã bị lệch khi chúng tôi mở cửa lúc 14:00. Những người đến thăm hôm nay không liên quan gì đến nó.", "Anh ấy",
        "Dọn dẹp", "Tôi không vào phòng trưng bày kể từ 14:00. Tôi ở trong nhà kho.", "Đậu phộng", "Khách", "Tôi đổ nước xuống dưới bức tranh lúc 14:11 và đi tìm khăn giấy.",
        "Bức ảnh mở đầu", "Một khung kỹ thuật số cho thấy một bức ảnh chụp lúc 14:10. Bức ảnh thẳng và sàn nhà khô.", "Đóng", "Bảng ghi chép có chữ ký của He: \"14:12, dọn dẹp vết nước tràn.\" Mực đã khô.",
        "Sợi xanh", "Một sợi xanh bị kẹt trên khung trên tương ứng với bàn chải của anh ta.", "Cốc và hóa đơn", "Một cốc bị rơi nằm cạnh một hóa đơn nước được ghi thời gian 14:11. Dấu vết nước dẫn từ cốc đến tường dưới bức tranh.",
        "Cọ lau sạch", "Cọ xanh có cán dài đứng bên tủ. Đầu nắm của nó có sơn tương ứng với khung. Cọ vừa rửa vẫn còn ướt.", "Hình ảnh sau", "Bức ảnh 14:13 của khung kỹ thuật số cho thấy bức ảnh bị cong và sàn dưới nó đã sạch.",
        "Bức ảnh được chiếu thẳng vào lúc 14:10, vì vậy nó không bị cong vào lúc mở màn.", "Bảng ghi chép dọn dẹp 14:12 đã được ký kết trái ngược với tuyên bố của He rằng ông ta chưa bao giờ vào phòng trưng bày.",
        "Nước đổ ra sàn dưới bức tranh.", "Ai đó vào phòng trưng bày và dọn dẹp vết đổ bằng cái cọ dài.", "Cọ bắt lấy khung và đẩy bức ảnh cong.", "Anh ta vô tình đập vào khung khi đang dọn dẹp vết đổ. Sợ bị đổ lỗi, ông từ chối vào phòng triển lãm. Các sợi lông xanh và sơn tương thích kết nối cọ và khung. Ji nhầm bức ảnh này với một bức ảnh khác từ hôm qua. Đó là một tai nạn nhỏ trong việc dọn dẹp."
      ],
      [
        "Cái hoa mặt trời mất tích", "Lúc 16:20, cây hoa mặt trời trong nhà kính và cái bình của nó đã biến mất. Đường xe dẫn qua một cửa bên.", "Nhà kính · 16:20",
        "Tối", "Nhà quản lý", "Cửa bên kia đã bị khóa cả buổi chiều. Không ai mang gì qua nó cả.", "Anh bạn", "Tư vấn làm vườn", "Hôm nay tôi chỉ sắp xếp công cụ, không di chuyển hoa mặt trời.",
        "Chu", "Khách", "Tôi nghe tiếng báo động nhiệt độ lúc 16h05, rồi rời nhà kính.", "Đăng ký cửa bên", "Khóa điện tử ghi lại cửa mở lúc 16:06 và đóng lúc 16.09. Đường mòn vượt qua ngưỡng.",
        "Đơn chuyển nhượng", "Bảng ghi chú viết: \"16:08, moonflower → Người đàn ông ký tên là người di chuyển nó.", "Bản ghi nhiệt độ", "Nhà kính đạt 38 °C và phát ra một tiếng kêu báo động lúc 16:05. Nhãn của cây nói là phải chuyển hoa mặt trời vào nơi có bóng râm ở trên 30 độ C.",
        "Xe vườn", "Một vết nứt trên lốp xe hơi tương ứng với đường ray cửa bên, một dấu nước tròn tương ứng với đáy của cái chảo bị mất.", "Nơi trú ẩn",
        "Hoa mặt trời ở trong phòng ngủ bên ngoài cửa bên. Nhãn của nó còn nguyên vẹn, đất ẩm và cái bình không bị hư hại.", "Chỗ khoá rỗng", "Một vòng tròn nhạt vẫn còn trên sàn bên cạnh một lá vàng mặt trời. Không có dấu vết kéo hay đồ gốm bị vỡ.",
        "Thời gian khóa và dấu vết qua cửa ra vào cho thấy cửa bên đã được mở.", "Bảng chuyển giao của người đàn ông ký vào 16:08 xác định hoa mặt trời và vị trí mới của nó.",
        "Nhà kính nóng quá và báo động nhiệt độ vang lên.", "Hoa mặt trời được kéo ra khỏi cửa bên.", "Hoa mặt trời được đặt dưới chỗ trú ẩn bóng mát.",
        "Người đàn ông theo nhãn của cây sau khi báo động nhiệt độ và di chuyển hoa mặt trời vào bóng râm. Ông phủ nhận vì sợ bị trách vì đã hành động mà không nói với Tống, người đã cho rằng cửa bên vẫn khóa. Bảng ghi cửa, bảng chuyển nhượng và vị trí của cái bình đã giúp tôi tìm ra được người cứu hộ."
      ]
    ],
    "tr": [
      [
        "Yağmurda Bir Mektup", "Saat 19:20'de, kafenin pencere masasından mavi bir davet kayıp. Kim taşıdı ve neden?", "Rainbreak Cafe · 19:20", "Lin Lam",
        "Sahibi", "Pencere bütün akşam kapalıydı. Yağmur mektup masasına ulaşamazdı.", "Xuejun", "Posta işçisi", "Kapının yanında saklandım.", "MB", "İllüstratör",
        "Saat 19:10'da geldim. Xu, kapının yanında şemsiyesini kapatıyormuş.", "Pencere su izleri", "Pencere açık. Yağmur suyunun kesişmemiş bir izleri mavi harfin bulunduğu noktaya doğru ulaşıyor.",
        "Kamera fotoğrafı", "Mo'nun gözetlemesiz ara kamerası Xu'nun mavi harfi 19:07'de aldığını fotoğrafladı.", "Sertifikalar", "Davet kayıt defterinde. Kurumuş su izleri var. Mühür bozuk değil ve açılmamış.",
        "Kurutma notları", "Kurutma rafının yanındaki bir notta şöyle yazıyor: \"19:09. Mektup kuru, kasa çekmecesine koy. İmzasız.", "Daha önceki fotoğraf",
        "Saat 19:00'da çekilen fotoğrafta pencere masasındaki mektup görülüyor. Hava durumu ekranı 19:05'te yağmur kaydetti.", "Sıcak şemsiye", "Kapının yanındaki şemsiye hala damlalıyor. Kancası Xu'nun adını taşıyor, Mo'nun ifadesiyle uyumlu.",
        "Açık pencereden sürekli olarak akan su, masanın ıslak olduğunu kanıtlıyor.", "19:07 fotoğrafı Xu'nun mektubu elinde tutduğunu gösteriyor. Sadece kapıda durmadı.",
        "Yağmur pencereden fırlayıp mektubu ıslatıyor.", "Sıcak mektuplar alınır ve kuruması için raf üzerinde bırakılır.", "Kuru mektup masa çekmecesine konur.",
        "Xu yağmurdan kaçarken yağmurlu mektubu buldu. Onu kuruttu ve çekmeceye koydu. Sonra da suçlanacağından korktuğu için ona dokunmayı reddetti. Lin mutfakta meşguldü ve pencereyi yanlış hatırladı. Hiçbir şey çalınmadı; mektup güvenli bir şekilde saklandı."
      ],
      [
        "Eğri Resim", "Saat 14:20'de, galeriden bir resim eğri bir şekilde asılı duruyor. Kırık cam yok ve kimse ona dokunduğunu itiraf etmiyor.", "Küçük Yaprak Galerisi · 14:20",
        "Evet, o", "Kuratör", "Saat 14:00'de açıldığımızda resim zaten eğriydi. Bugünki ziyaretçilerin bununla hiçbir ilgisi yoktu.", "Hey", "Temizleyici",
        "Saat 14:00'ten beri galeriye girmedim.", "Biber şekeri", "Ziyaretçi", "Saat 14:11'de resimin altına su döktüm ve kağıt havlular bulmaya gittim.",
        "Açılış fotoğrafı", "Dijital çerçeve 14:10'da çekilmiş bir fotoğrafı gösteriyor. Resim düz ve zemin kuru.", "Temizleme log", "Klipboard'da He'nin imzası var: \"14:12, galeri su sızıntısı temizlendi.\" Mürekkep kurudu.",
        "Yeşil fiber", "Üst çerçevedeki yeşil bir lif He'nin fırçası ile aynı.", "Kupa ve fatura", "Düşmüş bir bardak, 14:11'de su faturası yanında yatıyor. Su izleri bardaktan resimin altındaki duvara kadar uzanıyor.",
        "Temizleme fırçası", "Uzun kolu olan yeşil fırça dolabın yanında duruyor. Eldiven ucu çerçeveye uygun boya ile kaplıdır. Yeni yıkadığım fırça hala ıslak.",
        "Daha sonraki fotoğraf", "Dijital çerçeve 14:13 fotoğrafı, resim eğri ve alttaki zemin çoktan temiz olduğunu gösteriyor.", "Resim 14:10'da düzdü, yani açılış saatinde eğri değildi.",
        "İmzalanmış 14:12 temizlik kaydı He'nin galeriye hiç girmediği iddiasıyla çelişiyor.", "Resimde yeraltına su dökülmüştür.", "Biri galeriye girer ve uzun fırça ile sızıntıyı temizler.",
        "Fırça çerçevesi yakalar ve resim eğri bir şekilde itilmeye başlar.", "Sıkışan suyu temizlerken çarşafa çarpmış. Suçlanmasından korkan sanatçı, galeriye girmeyi reddetti. Yeşil kıl ve uyumlu boya fırça ve çerçeveyle bağlantı kurar. Ji bu resmi dün çekilen bir diğeriyle karıştırdı. Temizlik sırasında küçük bir kaza oldu."
      ],
      [
        "Kayıp Ay Çiçeği", "Saat 16:20'de seradaki ay çiçekleri ve çiçek kapları yok oldu. Tekerlek izleri yan kapıdan içeriye gidiyor.", "Glasshouse · 16:20",
        "Su Qing", "Koruyucu", "Yanı kapısı bütün öğleden sonra kilitlenmişti. Kimse bir şey taşımıyor.", "Adam", "Bahçecilik asistanı", "Bugün sadece aletleri sıraladım, ay çiçeklerini hiç hareket etmedim.",
        "Çok uzakta", "Ziyaretçi", "16:05'te sıcaklık alarmını duydum ve seradan ayrıldım.", "Yan kapının kağıdı", "Elektronik kilit kapının 16:06'da açıldığını ve 16: 09'da kapandığını kaydeder. Tekerlek izleri eşikten geçiyor.",
        "Nakil kağıdı", "Klipboard'da şöyle yazıyor: \"16:08, moonflower → Adam, taşıyan kişi olarak imza atmış.", "Sıcaklık kaydı", "Sera 38°C'ye ulaşmış ve 16:05'te alarm çalmıştır. Bitki etiketi ay çiçeklerini 30 derecenin üzerindeki gölgeye taşımanızı söylüyor.",
        "Bahçe arabası", "Arabanın lastiklerindeki bir çukur, yan kapının izleriyle aynı.", "Gölgelik bir yer", "Ay çiçekleri yan kapının dışındaki sığınakta. Etiketi bozuk değil, toprak nemli ve pot zarar görmemiş.",
        "Boş pot yeri", "Güneşin sarıya boyanmış yapraklarının yanında yeraltında solgun bir çember kalmıştır. Çekme izleri ya da kırık seramik yok.", "Kilit zamanları ve eşikteki izler yan kapının açıldığını gösteriyor.",
        "Adamın 16:08'de imzaladığı transfer belgesi ay çiçeklerini ve yeni konumlarını tanımlıyor.", "Sera aşırı ısınıyor ve sıcaklık alarmı çalıyor.",
        "Ay çiçekleri yan kapıdan tekerlekli olarak çıkar.", "Ay çiçekleri gölgelik sığınak altında yerleştirilir.", "Adam, sıcak alarmdan sonra bitki etiketini takip etti ve ay çiçeklerini gölgeye taşıdı. Su'ya söylemediği için suçlanacağından korktuğu için bunu reddetti. Su yan kapının kilitlenmiş olduğunu düşündü. Kapı kayıtları, transfer belgesi ve pot yeri zamanında kurtarmayı izliyor."
      ]
    ],
    "id": [
      [
        "Sebuah surat dalam hujan", "Pada pukul 19:20, sebuah undangan biru hilang dari meja jendela kafe. Siapa yang memindahkan itu, dan mengapa?", "Kafe Rainbreak · 19:20",
        "Lin Lam", "Pemilik", "Jendelanya tertutup sepanjang malam. Hujan tidak bisa mencapai meja surat.", "Xuejun", "Pekerja pos", "Aku berlindung di pintu, aku tak pernah menyentuh huruf biru itu.",
        "MB", "Ilustrator", "Saat aku tiba pukul 19:10, Xu sedang melipat payungnya di pintu.", "Jejak air jendela", "Jendelanya terbuka. Jejak air hujan yang tak terputus mencapai titik tepat di mana huruf biru itu berada.",
        "Foto kamera", "Kamera interval Mo yang tidak diawasi memotret Xu mengambil surat biru pada pukul 19:07.", "Surat di laci", "Undangan ada di laci counter. Ini memiliki tanda air kering; segelnya masih utuh dan belum dibuka.",
        "Catatan kering", "Sebuah catatan di samping rak pengeringan berbunyi: \"19:09. Surat kering; letakkan di laci counter. \"Ia tidak ditandatangani.",
        "Foto sebelumnya", "Foto pukul 19:00 menunjukkan surat di meja jendela. Tayangan cuaca mencatat hujan dimulai pada 19:05.", "Payung basah", "Payung di pintu masih menempel. Kailnya bertuliskan nama Xu, yang konsisten dengan kesaksian Mo.",
        "Jejak air yang terus menerus dari jendela terbuka membuktikan meja itu basah.", "Foto 19:07 menunjukkan Xu memegang surat itu. Dia tidak tinggal hanya di pintu.",
        "Hujan menerpa jendela dan membasahi surat itu.", "Surat basah diambil dan ditinggalkan di rak untuk kering.", "Surat kering diletakkan di laci counter.",
        "Xu menemukan surat basah saat berlindung dari hujan. Dia mengeringkannya dan meletakkannya di laci, lalu menolak menyentuhnya karena dia takut akan disalahkan. Lin sibuk di dapur dan lupa jendelanya. Tidak ada yang dicuri; surat itu diletakkan dengan aman."
      ],
      [
        "Gambar yang Bengkok", "Pada 14:20, gambar galeri tergantung melengkung. Tidak ada kaca pecah, dan tidak ada yang mengaku menyentuhnya.", "Galeri Daun Kecil · 14:20",
        "Dia", "Kurator", "Gambarnya sudah bengkok saat kita buka pukul 14:00. Pengunjung hari ini tidak ada hubungannya dengan itu.", "Hei", "Pembersih",
        "Aku tidak masuk ke galeri sejak pukul 14:00. Aku tinggal di gudang.", "Sugar", "Pengunjung", "Aku menumpahkan air di bawah gambar pada pukul 14:11 dan pergi mencari handuk kertas.",
        "Membuka foto", "Sebuah bingkai digital menunjukkan sebuah foto yang diambil pada 14:10. Gambarnya lurus dan lantainya kering.", "Pembersihan log",
        "Klipboard itu berisi tanda tangannya: “14:12, galeri air tumpah dibersihkan.” Tintanya sudah kering.", "Serat hijau", "Serat hijau yang tertangkap pada bingkai atas cocok dengan sikatnya, goresan baru menandai sudut.",
        "Cangkir dan penerimaan", "Sebuah cangkir jatuh berbaring di samping penerimaan air yang dijadwalkan 14:11. Tanda air mengarah dari cangkir ke dinding di bawah gambar.",
        "Berus pembersihan", "Kuas hijau bertangan panjang berdiri di lemari. Titik pegangannya memiliki cat yang cocok dengan bingkai. Kuas yang baru dicuci masih basah.",
        "Foto kemudian", "Foto 14:13 dari bingkai digital menunjukkan gambar yang melengkung dan lantai di bawahnya sudah bersih.", "Gambarnya lurus pada pukul 14:10, jadi tidak melengkung pada waktu pembukaan.",
        "Log pembersihan 14:12 yang ditandatangani bertentangan dengan klaim He bahwa dia tidak pernah masuk ke galeri.", "Air tumpah di lantai di bawah gambar.",
        "Seseorang memasuki galeri dan membersihkan tumpahan dengan sikat panjang.", "Kuas menangkap bingkai dan mendorong gambar melengkung.", "Dia tidak sengaja memukul bingkai saat membersihkan tumpahan. Takut untuk disalahkan, ia menolak masuk ke galeri. Bulu hijau dan cat yang cocok menghubungkan sikat dan bingkai. Ji salah gambar ini dengan satu lagi dari kemarin. Ini adalah kecelakaan kecil saat membersihkan."
      ],
      [
        "Bunga bulan yang hilang", "Pada pukul 16:20, bunga bulan rumah kaca dan potnya hilang. Jalur roda mengarah melalui pintu samping.", "Glasshouse · 16:20",
        "Su Qing", "Pemelihara", "Pintu samping terkunci sepanjang sore. Tak ada yang membawa apapun melaluinya.", "Manny", "Asisten kebun", "Aku hanya mengurus alat-alat hari ini, aku tak pernah memindahkan bunga bulan.",
        "Di luar sana", "Pengunjung", "Aku mendengar alarm panas pada pukul 16:05, lalu meninggalkan rumah kaca.", "Log pintu samping", "Kunci elektronik merekam pintu dibuka pada 16:06 dan ditutup pada 16.09. Jalur roda melewati ambang pintu.",
        "Pengiriman", "Klipboardnya berbunyi: \"16:08, moonflower → Pelindung Shade.\" Orang yang menandatangani sebagai orang yang memindahkan itu.", "Log suhu",
        "Rumah kaca mencapai 38 ° C dan membunyikan alarm pada pukul 16:05. Label tanaman mengatakan untuk memindahkan bunga bulan ke naungan di atas 30 ° C.",
        "Troli kebun", "Sebuah lubang di ban troli cocok dengan jejak pintu samping. tanda air bulat cocok dengan dasar pot yang hilang.", "Shelter", "Bunga bulan berada di tempat perlindungan di luar pintu samping. Labelnya masih utuh, tanahnya lembab dan potnya tidak rusak.",
        "Tempat pot kosong", "Lingkaran pucat tetap di lantai di samping daun yang kuning. Tidak ada tanda tarik atau keramik yang patah.", "Waktu kunci dan jejak di atas ambang menunjukkan bahwa pintu samping dibuka.",
        "Surat transfer yang ditandatangani pria pada 16:08 mengidentifikasi bunga bulan dan lokasi barunya.", "Rumah kaca terlalu panas dan alarm suhu terdengar.",
        "Bunga bulan dikeluarkan melalui pintu samping.", "Bunga bulan ditempatkan di bawah tempat berlindung.", "Pria mengikuti label tanaman setelah alarm panas dan memindahkan bunga bulan ke tempat yang teduh. Dia menyangkalnya karena dia takut disalahkan karena bertindak tanpa memberitahu Su, yang mengasumsikan pintu samping tetap terkunci. Log pintu, slip transfer dan lokasi pot melacak penyelamatan yang tepat waktu."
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
        "Письмо в дождь", "В 19:20 с окна кафе отсутствует синее приглашение. Кто переместил его и почему?", "Кафе «Рейнбрейк · 19:20", "Линь", "Владелец",
        "Окно было закрыто весь вечер. Дождь не мог донести письмо до стола.", "Сюй", "Почтовый работник", "Я спрятался у двери, но не тронул эту синюю букву.",
        "Мо", "Иллюстратор", "Когда я приехал в 19:10, Сюй складывал зонтик у двери.", "Окно водный след", "Окно открыто. Непрерывный поток дождевой воды достигает точного места, где лежит синяя буква.",
        "Фотоаппарат", "Беспроводная камера Мо сфотографировала Сюй, который поднимал синее письмо в 19:07.", "Письмо в ящике", "Приглашение в ящике. На нем имеются высушенные следы воды; печать неповреждена и не вскрыта.",
        "Сушка нота", "Рядом с сушилкой стоит надпись: «19:09. Письмо сухо; положить в ящик на столе. &quot; Это письмо не подписано.", "Ранее сделанная фотография",
        "На фотографии 19:00 видно письмо на столе у окна. Дисплей погоды показывает дождь начиная с 19:05.", "Мокрый зонтик", "Золотой зонтик у двери все еще капает. На крючке нанесено имя Сюй, что согласуется с показаниями Мо.",
        "Непрерывный след воды из открытого окна доказывает, что стол был мокрым.", "На фотографии 19:07 Сюй держит письмо. Он не оставался только у двери.",
        "Дождь дует через окно и увлажняет письмо.", "Влажное письмо поднимается и оставляется на стойке для сушки.", "Сухое письмо помещается в ящик счетчика.",
        "Сюй нашел мокрое письмо, когда он укрывался от дождя. Он высушил ее и положил в ящик, а затем отказался прикасаться к ней, опасаясь, что его обвинят. Лин был занят на кухне и не помнил окна. Ничего не было украдено, письмо было безопасно спрятано."
      ],
      [
        "Кривая картина", "В 14:20, картинка из галереи висит кривовато. Никаких разбитых стеклянных сосудов, и никто не признается, что трогал его.", "Маленький лист · 14:20",
        "Джи", "Куратор", "Картина была уже неправильной, когда мы открыли в 14:00. Сегодняшние посетители не имели к этому никакого отношения.", "Он", "Уборщик",
        "Я не входил в галерею с 14:00. Я остался в кладовой.", "Танг", "Посетитель", "Я пролил воду под картиной в 14:11 и пошел искать бумажные полотенца.",
        "Вступительная фотография", "В цифровой рамке показана фотография, сделанная в 14:10. Картина прямой и пол сухой.", "Журнал очистки", "На буфере записей стоит Его подпись: «14:12, галерея очищена от разлива воды».",
        "Зеленое волокно", "Зеленое волокно, попавшееся на верхней раме, совпадает с кистью Хея. Свежий царапинкой отмечается угол.", "Кубок и квитанция",
        "Падшая чашка лежит рядом с квитанцией о покупке воды, датой 14:11. Водные следы ведут от чашки к стене под картиной.", "Чистящая щетка", "Зеленая кисть с длинным хвостом стоит у шкафа. Его наконечник ручки имеет краску, соответствующую рамке. Свежемочённая кисть все еще мокрая.",
        "Поздняя фотография", "Фотографии цифровой рамки 14:13 показывают картину неправильной, а пол под ней уже чистый.", "Картина была прямой в 14:10, так что она не была кривой в время открытия.",
        "Подписанный журнал уборки 14:12 противоречит утверждению Хе, что он никогда не входил в галерею.", "Вода разливается на пол под картиной.", "Кто-то входит в галерею и очищает разлив длинным кистью.",
        "Кисть ловит рамку и толкает картину в кривую.", "Он случайно ударил в рамку, когда чистил разлив. Боясь, что его обвинят, он отказался войти на галерею. Зеленые щетинки и соответствующая краска соединяют кисть и рамку. Джи спутал эту фотографию с другой, сделанной вчера. Это была небольшая авария при уборке."
      ],
      [
        "Пропавший лунный цветок", "В 16:20 тепличная луна и её горшок исчезли. Колесные следы проходят через боковую дверь.", "Глазури · 16:20", "Су", "Хранитель",
        "Боковая дверь была закрыта всю ночь. Никто ничего не переносил через нее.", "Мужчина", "Помощник садоводов", "Я только сегодня сортировал инструменты, лунку не передвигал.",
        "Чжоу", "Посетитель", "Я услышал тревогу в 16:05, затем покинул теплицу.", "Боковой дверной брус", "Электронный замок регистрирует открытие двери в 16:06 и закрытие в 16.09. Колесные следы пересекают порог.",
        "Переводная квитанция", "Буфера читает: «16:08, лунный цветок → Мужчина подписался как человек, который передвигает его.", "Логарифм температуры",
        "Теплица достигла 38°C и в 16:05 раздался сигнал тревоги. На этикетке растения указано, что лунку следует переносить в тень при температуре выше 30°C.",
        "Садовая тележка", "Врезка в шине тележки совпадает с следами на боковых дверях. Круглый водный знак совпадает с основанием отсутствующего горшка.",
        "Укрытие для тени", "Лунный цветок в убежище за пределами боковой двери. Его этикетка неповреждена, почва влажная, а горшок не поврежден.", "Пустое место",
        "Бледный круг остается на полу рядом с пожелтевшим от солнца листом. Нет никаких следов перемещения или сломанной керамики.", "Время закрытия и следы, оставленные на пороге, показывают, что боковая дверь была открыта.",
        "В подписанном человеком в 16:08 листе о передаче указано новое местоположение лунного цветка.", "Теплица перегревается, и звучит температурный сигнал тревоги.",
        "Лунный цветок выносится через боковую дверь.", "Лунный цветок помещается под тенистый укрытие.", "Человек следовал за меткой растения после тревоги жары и переместил лунку в тень. Он отрицал это, потому что боялся вины за то, что не сказал Су, которая предположила, что боковая дверь осталась запертой. Дверной журнал, счёт передачи и местоположение горшка отслеживают своевременное спасение."
      ]
    ],
    "it": [
      [
        "Una lettera nella pioggia", "Alle 19:20, dal tavolo della vetrina del caffè manca un invito blu. Chi l'ha spostata e perché?", "Recensioni su Rainbreak Café · 19:20",
        "Lino", "Proprietario", "La finestra era chiusa per tutta la sera. La pioggia non poteva raggiungere il tavolo della lettera.", "Xu Zhong", "Operaio postale",
        "Mi sono rifugiato vicino alla porta, non ho mai toccato quella lettera blu.", "MB", "Illustratore", "Quando sono arrivato alle 19:10, Xu stava piegando il suo ombrello vicino alla porta.",
        "Finestra acqua trail", "La finestra è spalancata. Una scia ininterrotta di acqua piovana raggiunge il punto esatto dove si trovava la lettera blu.",
        "Fotocamera fotografica", "La telecamera a intervalli non sorvegliata di Mo ha fotografato Xu mentre raccoglieva la lettera blu alle 19:07.", "Lettera nel cassetto",
        "L'invito è nel cassetto del bancone. Ha segni di acqua secca; il sigillo è intatto e non aperto.", "Nota di asciugatura", "Una nota accanto al portasciugamani dice: “19:09. Lettera asciutta; messa nel cassetto del bancone.” Non è firmata.",
        "Fotografia precedente", "La fotografia delle 19:00 mostra la lettera sul tavolo della finestra. Il display meteo registra pioggia a partire dalle 19:05.",
        "Ombrello bagnato", "L'ombrello vicino alla porta sta ancora gocciolando. Il suo gancio porta il nome di Xu, coerente con la testimonianza di Mo.",
        "La continua scia d'acqua dalla finestra aperta dimostra che il tavolo si è bagnato.", "La fotografia delle 19:07 mostra Xu mentre maneggiava la lettera. Non si fermò solo alla porta.",
        "La pioggia soffia attraverso la finestra e bagna la lettera.", "La lettera bagnata viene presa e lasciata sul rack per asciugare.", "La lettera asciutta è messa nel cassetto del contatore.",
        "Xu ha trovato la lettera bagnata mentre si riparava dalla pioggia. Lo asciugò e lo mise nel cassetto, poi si rifiutò di toccarlo perché temeva di essere incolpato. Lin era impegnato in cucina e si ricordò male della finestra. Non è stato rubato nulla; la lettera è stata messa al sicuro."
      ],
      [
        "Il quadro storto", "Alle 14:20, un quadro della galleria è appeso storto. Nessun vetro rotto, e nessuno ammette di averlo toccato.", "Galleria di Little Leaf · 14:20",
        "Sì", "Direttore", "L'immagine era già storta quando abbiamo aperto alle 14:00. I visitatori di oggi non avevano niente a che fare con esso.", "Ehi",
        "Pulitore", "Non sono entrato in galleria dalle 14:00, sono rimasto nel magazzino.", "Zucchero di canna", "Visitatore", "Ho versato acqua sotto l'immagine alle 14:11 e sono andato a trovare asciugamani di carta.",
        "Fotografia di apertura", "Una cornice digitale mostra una fotografia scattata alle 14:10. L'immagine è dritta e il pavimento è asciutto.", "Log di pulizia",
        "Gli appunti portano la Sua firma: “14:12, lavaggio delle acque della galleria”. L’inchiostro è asciutto.", "Fibra verde", "Una fibra verde catturata sul telaio superiore corrisponde al pennello di He. Un nuovo graffio segna l’angolo.",
        "Tazza e ricevuta", "Una tazza caduta giace accanto a una ricevuta dell'acqua cronometrata 14:11. Le macchie d'acqua conducono dalla tazza al muro sotto l'immagine.",
        "Spazzola di pulizia", "Il pennello verde a manico lungo si trova vicino all'armadio. La sua punta della maniglia ha vernice corrispondente al telaio. Il pennello appena lavato è ancora bagnato.",
        "Fotografia successiva", "La foto 14:13 della cornice digitale mostra l’immagine storta e il pavimento sottostante già pulito.", "L'immagine era dritta alle 14:10, quindi non era storta all'ora di apertura.",
        "Il registro di pulizia firmato 14:12 contraddice la sua affermazione di non essere mai entrato nella galleria.", "L'acqua è versata sul pavimento sotto l'immagine.",
        "Qualcuno entra nella galleria e pulisce la fuoriuscita con la spazzola lunga.", "Il pennello cattura la cornice e spinge l'immagine storta.", "Ha accidentalmente colpito il telaio mentre pulisce la fuoriuscita. Temendo di essere accusato, ha negato di entrare nella galleria. Setole verdi e vernice corrispondente collegano il pennello e la cornice. Ji ha confuso questa foto con un'altra di ieri. E' stato un piccolo incidente di pulizia."
      ],
      [
        "Il fiore di luna mancante", "Alle 16:20, la luna di luna e il suo vaso sono andati. Le rotaie portano attraverso una porta laterale.", "Casa di vetro · 16:20",
        "Suqing", "Custode", "La porta laterale era chiusa a chiave tutto il pomeriggio. Nessuno ha portato nulla attraverso di esso.", "Uomo", "Assistente di giardinaggio",
        "Oggi ho ordinato solo gli attrezzi, non ho mai spostato il fiore di luna.", "Ciò che è lontano", "Visitatore", "Ho sentito l'allarme di calore alle 16:05, poi ho lasciato la serra.",
        "Log della porta laterale", "La serratura elettronica registra l'apertura della porta alle 16:06 e la chiusura alle 16.09. Le tracce delle ruote attraversano la soglia.",
        "Bollettino di trasferimento", "Gli appunti dicono: “16:08, moonflower → L’uomo ha firmato come la persona che lo ha spostato.", "Log della temperatura",
        "La serra ha raggiunto i 38°C e ha suonato un allarme alle 16:05. L'etichetta della pianta dice di spostare il fiore di luna in ombra sopra i 30 ° C.",
        "Carrello da giardino", "Una tacca nel pneumatico del carrello corrisponde alle tracce della porta laterale, mentre una marca circolare corrisponde alla base del vaso mancante.",
        "Rifugio di ombra", "Il fiore di luna è nel rifugio fuori dalla porta laterale. La sua etichetta è intatta, il terreno è umido e il vaso è intatto.",
        "Punto vuoto del POT", "Un pallido cerchio rimane sul pavimento accanto a una foglia ingiallita dal sole. Non ci sono segni di trascinamento o ceramiche rotte.",
        "I tempi di chiusura e le tracce attraverso la soglia mostrano che la porta laterale è stata aperta.", "La lettera di trasferimento firmata dall’uomo alle 16:08 identifica il fiore di luna e la sua nuova posizione.",
        "La serra si surriscalda e suona l'allarme di temperatura.", "Il fiore di luna viene lanciato fuori dalla porta laterale.", "Il fiore di luna è posto sotto il riparo di ombra.",
        "L'uomo ha seguito l'etichetta della pianta dopo l'allarme di calore e ha spostato il fiore di luna in ombra. Lo negò perché temeva di essere accusato di non averlo detto a Su, che presumeva che la porta laterale fosse rimasta chiusa. Il registro della porta, lo slip di trasferimento e la posizione del piatto tracciano un salvataggio tempestivo."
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
