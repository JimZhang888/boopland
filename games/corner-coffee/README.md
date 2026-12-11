# 街角咖啡店

原生 HTML / CSS / JavaScript 的单人咖啡经营游戏，入口为 `index.html`。已登记在大厅 `games.html` 的「休闲」分类，可搜索「街角咖啡店」。无构建步骤、外部资源或运行依赖，支持相对路径和网站子目录。

## 一轮营业

1. 选好今日特调和街坊委托，打开店门，点客人接单。首日 6 位，每天增加 2 位，最多 12 位，同时等候上限为 3 人。
2. 取杯，按配方添加材料。每种材料只加一份，顺序可灵活调整，盖盖后不能继续加料。
3. 点「开始萃取」，指针进入绿色区间再点「停止萃取」。初始合格区间为 44–72%，萃取过淡或过苦需要重做。
4. 盖盖，向选中的客人交付。正确配方获得售价，较快完成额外获得 ¥1–2 小费。错单退回并扣 10 秒耐心，超时客人离开。
5. 全部客人接待完或离开后自动打烊，结算营业额、小费、原料与配送费、净利润、退回和废弃数。可从暂停菜单提前打烊。
6. 购买设备，开始下一天。资金、天数、设备及营业中途的订单、杯子、库存、账目均自动保存。

| 饮品 | 配方（每杯包含杯子和杯盖） | 售价 | 基础原料成本 |
| --- | --- | --- | --- |
| 热美式 | 合格浓缩＋热水 | ¥12 | ¥2.6 |
| 冰拿铁 | 冰＋合格浓缩＋牛奶 | ¥16 | ¥4 |
| 冰焦糖拿铁 | 冰＋合格浓缩＋牛奶＋焦糖 | ¥20 | ¥4.8 |
| 馥芮白（特调） | 合格浓缩＋牛奶 | ¥17 | ¥3.7 |
| 冰黑咖啡（特调） | 冰＋合格浓缩＋水 | ¥15 | ¥2.9 |
| 焦糖浓缩（特调） | 合格浓缩＋焦糖 | ¥18 | ¥3.3 |

首日第四位和第六位客人必点当天特调。此后每天第 1、4、7、10 位客人点特调，其他客人从三种常规饮品中选择。打烊后可更换次日菜单。每款特调都接受绿区萃取，命中金区并正确交付还能获得对应饮品的永久印章和额外小费。馥芮白为 46–62%（¥2），冰黑咖啡为 53–63%（¥4），焦糖浓缩为 64–70%（¥6）。集过章的饮品仍可赚取金区小费。

有客人在店且还有空位时，可以提前叫来下一位客人接急单。急单从抵达开始倒计时 24 秒，购买等候椅后延长至 49 秒。起初最多接一张急单。按时交付加 ¥3，可以和速度小费及特调奖励叠加。

### 双杯吧台与街坊委托

两张订单可以各占一个杯位，共用一台萃取机。切换订单会保留各自的配方进度，机器按钮和仪表会显示正在萃取的单号。在第一杯萃取时可以为第二杯取杯、加冰。两杯都盖好后交付第一杯，另一张订单会出现六秒倒计时，按时交付第二杯多得 ¥2。客人离开时其杯子计入废弃。

每天选择一项委托，三条路线各有三级。完成一、二、三级目标分别获得 ¥8、¥16、¥24 的打烊酬金，窗前会添上花、鸟或星星。再次选取同一路线时可使用它的进阶规则。全九级完成后可重玩三级委托。

| 委托 | 每级所需 | 首级完成后再次选取 |
| --- | --- | --- |
| 同桌双杯 | 完成 1、2、3 组双杯交付 | 清空队列后两人同行，剩余一位时单独到店 |
| 早班快取 | 交付 1、2、3 张急单 | 可同时接两张急单 |
| 品鉴小组 | 交付 1、2、3 杯金区特调 | 不同客人的金区会移动，金区小费再加 ¥2 |

每日每种原料备货量为当天客人数＋4。原料按使用量记成本，倒掉的原料不退款。某种原料少于 4 份时可补货：每种增加 4 份，额外收 ¥6 配送费，新增原料仍在实际使用时计成本。成本在打烊时扣除，即使资金为负也能继续营业恢复资金，不会因重做耗尽原料而卡死。

| 设备 | 价格 | 效果 |
| --- | --- | --- |
| 稳压萃取机 | ¥50 | 合格绿区扩大为 34–82% |
| 节鲜冷藏柜 | ¥80 | 每份牛奶成本从 ¥1.2 降为 ¥0.8 |
| 窗边等候椅 | ¥100 | 每位客人的耐心增加 25 秒 |

## 操作与保存

- 鼠标、触屏点击客人、材料与操作按钮；无拖拽或仅悬停才能使用的功能。
- `Q/W/E` 切换第一、二、三张订单，`S` 交付选中订单，`3` 可从任意杯位停止正在进行的萃取。
- `1` 拿杯、`2` 加冰、`3` 开始/停止萃取、`4` 热水、`5` 牛奶、`6` 焦糖、`7` 盖盖；`X` 倒掉，`P` / `Esc` 暂停；Tab 与 Enter 可访问所有按钮。
- 打开说明、切换标签页、失去窗口焦点或离开页面时暂停；返回或刷新后手动继续，离线不扣耐心。
- 存档键：`boopland-corner-coffee-v1`，独立于其他游戏。存档损坏时回到初始状态；存储不可用时显示提示，仍可游玩。
- 「重新开店」有确认步骤，仅重置本游戏进度。返回大厅保留公共语言参数。
- 通过项目 `i18n.js` 注册八国语言，没有新增语言开关。沿用项目纸张与铅笔线稿视觉，以及统一的 `analytics.js`。

## 实现与调参

- `engine.js`：不依赖 DOM 的营业状态机、配方、萃取、队列、账目、升级与存档校验。
- `CONFIG` 集中管理初始资金、客人数、耐心、到店间隔、萃取时长、错单惩罚和配送数值；`ITEMS` 为材料成本，`RECIPES` 为配方/售价，`UPGRADES` 为升级价格。金额以 0.1 为整数单位存储，避免浮点账目误差。
- `game.js`：输入、页面反馈、自动保存和暂停。
- `art.js` 绘制材料图标、杯内配料、萃取流和窗前委托纪念物。`storefront.webp` 是开店页及大厅共用的店面插画，`cover.svg` 用作页签图标。
- `translations.js` / `style.css`：八国语言与横竖屏布局。超小窗口或放大文字允许必要滚动；帮助和结算使用可内部滚动的弹层。

## 本次验证（2026-12-11）

22 项规则及接入测试通过。双杯用例覆盖后台萃取、恢复、超时清台、六秒临界点和旧单迁移。规则旅程通过实际接单、制作和交付走完三条路线的九级目标，并复验最高级重复结算。

Chrome 实测在第一杯萃取时切去第二杯取杯加冰，暂停并刷新后继续，完成两杯并单和首日六单，打烊收到 ¥8 委托酬金。另在浏览器完成三条路线的首级，分别验证双客到店、同时两张急单和金区加价。已检查结算、桌面双杯吧台和手机三客排队画面。

Chrome 浏览器通过本地 HTTP 从大厅进入，选冰黑咖啡，主动呼叫急单，完成首日六杯，其中两杯特调命中金区，小费合计 ¥23。营业中途刷新后继续，打烊后购入稳压萃取机，改选焦糖浓缩并在第 2 天接到对应订单。另从本地文件打开游戏并完成接单和拿杯。

八种语言各覆盖九种视口（下方列出尺寸），检查游玩时的订单、材料、萃取表、交付、重做、急单、补货与返回入口。使用 Chrome 模拟触摸。实体手机、Safari、Firefox 及真人长期经营平衡尚待验证。

大厅与开店页共用 G 版「人物精修」的 WebP 导出。营业时，六位客人的票据头像来自 `guests.webp`，吧台背景来自 `workbench.webp`。两者均使用内置 ImageGen 按[噗通艺术风格参考图](../../docs/art-reference/boopland-style-corner-coffee-g.png)绘制。杯位和萃取状态叠画在背景上，随订单切换。

<details><summary>吧台与客人头像的生成提示词</summary>

**吧台**

> Use attached approved G illustration as exact style and setting reference. Create a horizontal panoramic 2:1 illustration of the working counter INSIDE this very same cafe, straight-on view at countertop height. Background layer for a game; NO people, loose drinking cups in foreground, drinks, tray, buttons, labels, frames, text or letters. At far left (left 34%) a compact sage green espresso machine with round pressure gauge, portafilter, empty drip tray and two upside down white cups on top. At far right a small pot of daisies. Between the objects is a quiet pale rectangular window showing distant gently sketched trees/houses; almost blank, low contrast. A large continuously clear warm maple wood counter surface across the lower quarter where two player cups will be drawn later; leave the center and center-right entirely clear for these cups. Soft brown pencil line, readable silhouettes, warm ivory toothy paper, pale sage and oat broad flat colors, loving care in the gauge and shelf joinery but otherwise restrained. Easy and calm like the reference. Edge to edge single landscape illustration. Aim for scene width twice its height. No envelope.

**客人头像**

> Create a game portrait sprite sheet in the EXACT illustrated style of the attached Boopland cafe scene. 3 columns by 2 rows of equal square tiles, 3:2 landscape full image, six separated head-and-shoulders busts centered exactly in their cells, identical size. Uniform warm ivory background on all tiles, absolutely no frames, borders, dividers, captions, text, numerals, logos or shadows around the figures. Leave a little clear space on all sides of each bust, no overlap between cells. Top row left to right: the reference short chestnut bob lady with blue scarf and apricot coat looking right, a smiling young man with a sage beanie and ochre collar, a silver-haired woman with round glasses and dusty lilac cardigan. Bottom row: a wavy brown-haired man with a blue overshirt, a friendly tan-skinned dark curly-haired woman with sage blouse, an older man with a small mustache and oat flat cap. Refined grouped locks, tiny expressive eyes and brows, little profile noses, delicate ears, simple warm cheek color. Soft brown pencil outlines and flat colored paper, same quiet clarity and lightly modeled heads as reference. No anime. This sheet is cut into six small square customer portraits for an order board.

</details>

## 历史验证（2026-11-09）

从项目根目录执行：

```sh
node --test games/corner-coffee/engine.test.cjs games/corner-coffee/integration.test.cjs
node --check games/corner-coffee/game.js
node --check games/corner-coffee/art.js
```

14 项测试全部通过：三种饮品售价/成本/小费、动作门槛、重复材料、封杯、错单和重复交错限制、废料成本、萃取品质和自动停止、暂停和存档恢复、队列/超时、临界超时结算、补货与负资金、完整一日与三项升级、提前结算、损坏存档、八国语言与占位符、入口资源和大厅登记。原有煎饼游戏的 17 项测试也通过。

浏览器通过本机静态 HTTP 服务实测：大厅搜索→进入→完成首日全部 6 单→结算→购买稳压萃取机→开始第 2 天；同时实测错单退回与重做、键盘 1–7/X、帮助与暂停、刷新恢复、提前打烊、重新开店和返回大厅，未发现浏览器脚本错误。首日测试包含两杯废弃，结果为营业额 ¥100＋小费 ¥10−原料 ¥28.8＝净利润 ¥81.2，与资金变化一致。

布局检查覆盖 320×568、360×640、390×844、568×320、844×390、768×1024、1024×768、1280×720、1920×1080，主要操作均在视口内；八国语言检查了 320×568 与 568×320。针对法/德/西/葡长文案修正了最小竖屏的溢出，并额外检查三人排队、最长焦糖拿铁配方、杯子状态与萃取区之间无重叠。大厅字体子集已补齐新增文案中原字体支持的字符，并同步两处缓存版本。

验收限制：浏览器工具禁止 `file://` 导航，因此直接双击方式仅通过普通脚本、相对资源路径、无模块/网络依赖的静态检查；没有使用实体手机测试触屏。触屏使用标准按钮事件，浏览器尺寸检查不等同于实体设备验收。
