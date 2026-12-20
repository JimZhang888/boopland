# 纸上防线 · MaxTD

从 `D:\WorkSpaceAI\Projects\MaxTD` 的 Paperline TD 1.2.2 移植到 Boopland。
在 20 × 13 的方格纸上部署八种单位，改变敌军的行进路线，守住东侧指挥部。游戏支持无限波次、升级、回收、加速、音效和本地战绩。

## 打开

在根目录 `games.html` 搜索 **MaxTD** 或 **纸上防线**，点击卡片进入。
也可直接打开本目录 `index.html`。所有运行资源均为本地相对路径，不需要安装依赖、构建、后端或联网。
普通静态服务器及网站子目录部署同样可用。

## 噗通美术

以[《街角咖啡店》G 版](../../docs/art-reference/boopland-style-corner-coffee-g.png)为画风参考。当前版本沿用[大厅封面](cover-featured.webp)里的橙色绕行线、沙袋、斑点甲虫和绿顶小屋。战场、部署卡和单位档案共用人物造型，布防预览用绿线表示改道，落子后恢复橙线。

### 2026-12-13 游戏内美术

- [牛皮纸](assets/kraft.webp)按九宫格包住棋盘，四角固定，毛边沿各自的方向延展。可见纸边随视口在约 4 至 9 像素之间调整。可落子的格线、实时路线、射程与单位由 Canvas 按实际显示分辨率绘制。
- [小队与设施](assets/scouts.webp)和[转身动作](assets/poses.webp)为透明图集。牛皮纸、[战报背景](assets/meadow.webp)和两张图集用内置图像生成工具绘制，导出为本地 WebP。图集坐标在 `art.js` 中。更新人物时按头顶至鞋底的可见轮廓测量，交给 `scoutFrame` 统一外框比例。头巾、背包、马尾的宽度不参与决定身高。
- 桌面右栏集中部署和支援数值，竖屏改为四列两行，短横屏并排显示地图和单位。窄屏部分语言使用短名，单位档案和读屏名称保留全称。
- [手册插画](cover-play.webp)完整显示，战报用本局的甲虫、小屋与沙袋表现失守。玩法、初始阵地、经济数值及存档仍由原来的引擎和保存逻辑管理。

<details>
<summary>早期版本的插画素材与生成提示词</summary>

四张插画使用内置图像生成工具，并导出为本地 WebP。桌面、图鉴和封面使用同一段风格提示。

> Use the supplied coffee illustration ONLY as a draftsmanship, color and surface reference: refined warm Boopland picture-book cartoon, delicate warm-gray/brown colored-pencil outlines, restrained flat gouache washes, tangible ivory paper grain, short soft shadows, crisp equipment details, breathing room. No lettering, typography, watermarks or border.

**[布防桌](assets/field-desk.webp)**

> Landscape 3:2 full-bleed illustrated backdrop for an actual playable tower-defense tabletop. Strict bird's-eye view, no vanishing point. A quietly sunlit light honey-colored wooden field-desk, faint horizontal grain and plank joints. Central 2/3 of the table must be completely empty as a paper game board will be laid over it in software. Treat peripheral objects as an art-directed still life: at far left middle (x=9%) a handsome open round brass pocket compass on a softly folded sage-green canvas pouch, with real readable needle shape but no text; at bottom left corner a little orange pencil and curling paper shaving; at top right edge the corner of a closed moss green notebook with elastic strap; at far right lower corner two deeply detailed miniature hand-sewn sandbags and small dry sprig. Place these peripheral objects well apart, keep them in the outermost 15% of the composition. Emphasize the crafted objects and soft contrasting washes. NO center map, NO handwriting, NO UI, no characters, no weapons, no grid, no lettering. This is a whole illustration.

**[单位图鉴](assets/field-guide.webp)**

> An exact uniform 4 columns by 2 rows contact sheet, landscape 2:1 ratio, of eight standalone icon illustrations for a friendly tabletop tower defense field journal. Each occupies the exact center of its own identical square tile, good margins, generously filling its tile, with completely plain warm ivory paper background (identical tint on all, #faf4e5). No text, no lines dividing tiles, no collage, no numbering, no shadows joining tiles, no cut-off heads. TOP ROW in strict order: 1 portrait waist up smiling alert young scout in rounded sage helmet and leafy green scarf holding a short stylized wooden toy blaster close to chest, looking right. 2 portrait waist up thoughtful scout with deep teal hood and goggles pushed above brow, a long wooden toy spyglass over one shoulder, looking left. 3 portrait waist up freckled stout scout with orange headband and rolled cuff carrying a comically chunky cardboard tube on shoulder. 4 portrait waist up young female communications scout with brown tied-back hair, plum work shirt and sage radio headset, adjusting a tiny field radio, looking down at the device. BOTTOM ROW in strict order: 1 a miniature stack of three to five chubby ochre stitched canvas sandbags with folded seams, no people. 2 a tiny warm clay-orange timber workshop, tilted tiled shed roof, little chimney, warm window, no people. 3 a tiny teal-roofed green radio hut with single delicate antenna dish and luminous cream window, no people. 4 a small lilac domed observatory with protruding short telescope, stones around base, no people. Figures have natural faces, kind eyes, a few individual hair strands, hat seams and separate fabric tones, not vector emoji or rigid geometric cartoons. Approved for a children's board game. Objects in bottom row drawn in matching three-quarter view. Make portraits thoughtfully individual, unified pencil line quality. No badges or discs behind characters.

**[大厅封面与战地手册插画](assets/field-manual.webp)**

> Create a 3:2 landscape, edge-to-edge narrative key artwork for a cozy tabletop tower-defense game. At the center, the instant a young brown-haired girl in a sage-green rolled-sleeve field scout shirt and cream scarf carefully lowers one little sandbag game piece onto a large squared-paper map with fingertip and thumb. A second friendly scout at left wearing muted slate-blue clothes leans in to watch the move. The map in the foreground has a hand-plotted amber winding dashed route bending around a few sandbag miniatures toward a charming green-roofed miniature field headquarters with little swallowtail flag. A few small terra-cotta toy beetle counters at the opposite end establish playful tower-defense. Medium close framing, gentle oblique overhead view so faces, hands, grid and destination make a strong triangular composition readable on a small card thumbnail. Distant background is a soft open canvas scout tent and hints of greenery. Warm paper, atmospheric space, sharply observed fabric, folds and eyes. No actual weapons, no typography or emblems, no borders. Maintain the supplied reference's natural character proportions and warm narrative mood.

**[地形纸](assets/field-map.webp)**

> Create a NEW landscape 3:2 map illustration, a very quiet light-colored pencil-and-watercolor survey map substrate for a tile game. Use the coffee illustration solely as a reference for quality and delicacy of the tiny illustrations and paper texture. Perfectly flat full-bleed straight-on view of one sheet of pale ivory drawing paper, no outer frame or desk. A soft hand-tinted sketch of grassland with broken pale sage patches, especially close to the far corners, thin soft undulating topographic contour lines on the northwest and southeast, tiny loose grass/pebble motifs at the lower left, far upper right. Like small colored-pencil marginalia in a field notebook. Rest of the picture at least 70% visibly empty opening of continuous cream paper with subtle natural fiber texture, including the whole middle horizontal third, to be overprinted by a 20 × 13 playing grid and moving game pieces in software. Fine low-contrast thumb-sized marginal drawings of ridges, little tufts and leaf shadows. The background MUST be quieter and lighter than typical art and never look like scenery viewed from an angle. No stands of forests, water, rocks which feel like physical barriers, roads, grid lines, lettering, numbers, buildings, flags, people, roads, borders, compass, frames, fold marks or game pieces. This is a softly illustrated completely traversable field map.

</details>

## 操作

- 点击单位卡片，再点击战场格子部署；沙袋支持按住拖动连续放置。
- 点击已部署单位，在下方升级或回收。
- 点击开始按钮出兵；默认自动衔接波次，同一按钮可暂停或恢复。顶部「布防工具」可开启每波结束后整备，查看下一波、调整阵地后手动开始。
- 战斗速度可选 1×、2×、3×、5×、10×；暂停时也可以预先选择恢复后的速度。
- 暂停时棋盘保持完整可见，仍可部署、拖动沙袋、查看射程、升级和回收；敌人、攻击及波次计时停止，点击「继续守卫」或按空格恢复。
- 数字 1–8 选兵，空格开始/暂停，Q 切换路线，Esc 取消，U 升级，Delete 回收，Z 撤销布防。
- 准备或暂停时，信息栏左侧 ↶ 可撤销最近的部署、升级或回收，最多 30 步；一次连续沙袋拖放算一步，恢复战斗会清空历史。
- 阵地与战斗自动保存在当前浏览器，战斗中每 2 秒保存一次，暂停、操作完成及正常离开时及时保存。刷新或从大厅返回会恢复；战斗中的存档先保持暂停。突然关闭浏览器或崩溃可能损失最近约 2 秒真实时间的进度，禁用存储时明确提示且仍可游玩。
- 聚焦战场后，用方向键移动光标，Enter 部署或选中。
- 战斗中先暂停，再点顶部「布防工具」左边的「重新开始」（小屏上是带三角的环形箭头）。确认后从第 1 波重新布防，选「继续本局」则保留阵地并维持暂停。「我的战绩」里也可以重开。
- 手册、详情和战绩弹窗会暂缓战斗；进入后台会暂停。

## 大厅适配

- 使用根目录 `BooplandI18n` 的统一语言状态，支持中文、英语、日语、韩语、法语、德语、西班牙语和巴西葡萄牙语。
- `i18n.js` 只注册 `maxtd` 作用域的文案，不再单独保存游戏语言。
- 切换语言保留当前对局，返回链接携带 `lang`，弹窗内也有直接返回大厅入口。
- `h5.css` 提供一屏布局；`app.js` 根据可用宽高完整容纳战场，缩放/旋转不会重建对局。
- 短横屏和最小竖屏精简装饰与单位插画，保留全部八种部署按钮和主要操作。极端小窗口、放大文字允许必要滚动。
- 战绩使用 `boopland-maxtd-records-v1`，不覆盖源项目或其他游戏的记录；存储不可用时仍可游玩。
- 仅左上角中文标题“纸上防线”使用本地汇文明朝体子集 `assets/huiwen-maxtd.woff2`；其他标题使用公共标题字体及系统回退字体，按钮、说明和数值使用系统字体。字体只包含这四个汉字，无联网依赖。授权见 `assets/HUIWEN-MINCHO-LICENSE.txt`；可用 `python games/maxtd/build-font.py 原版字体路径.ttf` 重新生成，网站运行不需要构建。

## 2026-12-05 调整

- 顶部当前波次后常驻显示本波敌人 `HP ×系数`；准备阶段按第一波的 `×1.00` 显示。伤害、攻速和干扰减速的全局支援数值移至顶部，横竖屏均可见。
- 突击手、狙击手、火箭兵、信息兵各有东、东南、南、西南、西、西北、北、东北八种直立姿态，共 32 张缓存矢量精灵。根据目标方位选取朝向，装填时持续瞄准；射击带后坐和枪口闪光，弹道保留实际目标方向。
- 军工研究所增加炉火与烟气，科技研究所增加旋转雷达与信号，科学中心增加轨道能量与扩散脉冲。卡片使用 SVG 动画，战场使用每座建筑 16 帧的缓存动态图；暂停时停止，开启减少动态效果时使用静态帧。
- 沙袋墙移到部署面板第一位，数字键仍按 1–8 对应卡片顺序。
- 起始经费调整为 1000；敌人 HP 每波增长由 10% 提高至 15%，即第 N 波系数为 `1.15 ** (N - 1)`。八种语言的手册同步更新。
- 火力定位统一：突击手每 0.62 秒对单个目标造成 11 点基础伤害；狙击手每 1.95 秒对单个目标造成 68 点基础伤害，弹道在目标处结束；火箭兵每 2.3 秒发射一次，爆炸半径 1.35 格，区域内每个敌人受到 29 点基础伤害。角色卡、详情和八种语言的手册同步说明。
- 选中单位的信息栏直接显示单体/群体定位、实际伤害、射程、射击间隔；范围攻击显示影响半径，信息兵另显示实际减速。数值随升级与全局支援变化，桌面和平板允许文案换行，小屏保留紧凑操作布局。

## 2026-12-11 布防与续局优化

- 快速拖放沙袋对相邻指针采样之间的格子插值，避免首尾落下、中间漏格；仍逐格检查经费、入口、敌人位置和通路。
- 自动存档保留敌人位置与血量、飞行炮弹、攻击冷却、波次队列、经费、升级、速度与路线设置；载入时重算寻路及全局增益，损坏存档有提示并安全回退。
- 续局使用 `boopland-maxtd-battle-v1`，与原有战绩独立；保留对局 ID，避免刷新生成重复战报。失败后清除进行中存档，重开先记录原局再创建新阵地。
- 波间整备和撤销说明覆盖八语言，新增入口位于既有顶栏和信息栏，不占用额外棋盘行。
- 33 项规则/接入测试、八语言 × 九视口共 72 组浏览器检查通过；两种真实输入布阵分别守住 9、10 波并正常失败结算。HTTP 子目录、大厅往返、后台暂停、禁用及损坏存储均通过。截图与记录见 [qa/2026-12-11](./qa/2026-12-11/report.json)，评价见[版本复评](../../docs/game-rating-reports/maxtd-2026-12-11.md)。
- 验证使用 Windows 无头 Chrome 158、鼠标/键盘及模拟触摸。未做实体手机、Safari/Firefox、母语译文审校或长期平衡验证。

## 验证

从项目根目录运行（仅验证需要 Node.js）：

```powershell
node --test games/maxtd/tests/*.test.cjs
node --check games/maxtd/app.js
node --check games/maxtd/art.js
node --check games/maxtd/i18n.js
node games/maxtd/qa/browser-check.cjs
node games/maxtd/qa/edge-check.cjs
```

2026-12-05 本轮验证：

- 27 项自动测试通过，包括四角色八方向及扇区边缘瞄准、实际目标伤害、装填期间跟踪与丢失目标后保持朝向；全部脚本语法检查和 `git diff --check` 通过。
- 无头 Chrome 实测 `320×568`、`360×640`、`390×844`、`568×320`、`844×390`、`768×1024`、`1024×768`、`1280×720`、`1920×1080`：无页面溢出，HP 系数、三项支援数据、八张部署卡、开始/暂停与返回入口均可见；最小横竖屏遍历八种语言通过。
- 88 张缓存图片全部解码成功；逐图查看四角色的 32 个方向，检查桌面和手机截图。实际触摸事件部署三座建筑后顶部数值正确，升级、回收、自动换波、暂停/继续、减少动态效果和重开验证通过；第 100 波系数与六位经费在 320px 宽度下不重叠。
- 普通静态服务器与 `file://` 入口均在本轮浏览器实测可用，无脚本或资源错误。未使用真实手机验证安全区和触摸手感。
- 暂停布防追加验证：`1280×720`、`390×844`、`568×320` 下使用鼠标、模拟触摸和键盘完成暂停部署、连续拖放沙袋、选中升级与回收；棋盘无遮挡，敌人、出兵队列及战斗计时保持冻结，空格恢复后继续推进。
- 火力定位追加验证：28 项自动测试通过，覆盖突击手与狙击手单体命中、重叠/同线敌人、升级与支援加成、射击频率以及火箭范围伤害。八种语言的狙击手详情均显示 68 点伤害、1.95 秒间隔与单体攻击；中文详情检查桌面及手机横竖屏，未发现页面溢出或脚本错误。
- 信息栏和 5× 追加验证：八种语言下检查桌面、平板的攻击类型与实际数据换行，升级及全局支援变化即时更新；四档速度按钮在 `320×568`、`390×844`、`568×320`、`768×1024`、`1280×720` 均可见可操作，无页面溢出。浏览器测得 1× 和 5× 分别约每秒推进 0.99、5.02 秒战斗时间，暂停选速与恢复后执行通过。
- 2026-12-06 新增 10×：五档速度在八种语言、七种视口下均可见可操作，检查开始/暂停/继续状态的窄屏布局；320px 窄屏保留按钮文字，省去开始按钮图标。实测 10× 每秒推进约 10.07 秒战斗时间，暂停选速和恢复通过，28 项自动测试通过。

2026-11-05 验证结果：

- 25 项测试通过：战斗规则、寻路、防止堵路、升级回收、完整波次、失败结算、八国语言完整性与参数、资源相对路径、唯一清单记录、存储禁用和语言链接传递。
- 浏览器实测 `320×568`、`360×640`、`390×844`、`568×320`、`844×390`、`768×1024`、`1024×768`、`1280×720`、`1920×1080`。正常游戏页面无横纵滚动，全部部署按钮、开始/暂停和返回入口在视口内。
- 在最小横竖屏遍历八国语言，未发现卡片裁切或未翻译键名；切换前后经费和波次一致。
- 实际操作通过：鼠标/键盘选择、部署、升级、回收、开始、暂停、加速、自动下一波、失败结算、结算后重开、手册、战绩、刷新保留战绩、大厅搜索与往返、多标签语言同步。浏览器未报告脚本错误。
- 限制：测试浏览器的安全策略禁止 `file://`，所以本地双击仅完成静态资源、普通脚本及路径检查，未在该浏览器实测。触摸设备、安全区和浏览器缩放尚未用真机验证。

源目录保持原样；不包含 Electron、安装包、`node_modules` 或源项目的临时预览资源。
