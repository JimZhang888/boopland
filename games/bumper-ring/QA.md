# 《纸上碰碰车》交付与实测

2026-12-15 · Codex · 动作 · `games/bumper-ring/index.html`  
基于工作区 HEAD `1f078f6` 的未提交新增目录。大厅条目见 [catalog-entry.json](./catalog-entry.json)。未写入公共清单、分数或排位。下文按 v2.2 整理验收依据，正式评分留给集成人。D8 排除。游戏没有音乐或音效。

## 玩法

- 直接打开 [index.html](./index.html)。场地底部带“你”的红色小猫车由玩家驾驶。按下时不会计时，拖动后开始。鼠标和单指都能在场地任意位置或下方手势提示上起拖。拖动方向就是油门方向，短拖慢行。把手指拉回起点附近可以卸力，提前松手会刹车。惯性仍会让车向前滑。
- 保持约半档以上油门 0.54 秒，金圈充满、箭头变双层时松手冲刺。冲刺后有恢复期。也可用方向键或 WASD 驾驶，空格冲刺，Esc 暂停。撞击时短暂失控，蓄力保留一部分。追着侧面撞比擦过车尾更容易把车送出场。
- 虚线表示下一圈，外圈先预警后收缩。靠近边缘时看红弧和朝内的箭头。车心越过桌沿出局，最后留下的车获胜。小狗追人，小熊守中反击，兔子预判绕侧。大家共用转向、加速、充能、冲刺、机关、受击与出界判定，电脑的思考间隔、目标选择及出手策略不同。
- 淘汰赛可切换五张桌面。方格纸桌适合练习，弹簧钉可以反弹，对冲跑道有相向加速带，薄冰桌上转向和刹车变慢，旋转双钉会改变行车路线。后四桌还会偏心收圈。每桌胜利记一星，同局每撞出一辆加一星，最高三星。奖杯按钮看记录。
- 巡回赛五站，按名次获 4、2、1、0 分，撞出一辆加 1 分。总分相同时看最后一站名次。玩家提前出局时，后台按原规则跑完剩余对战，直接结算。每站结束保存下一站与累计分。中途退出可以重打当站。结算可一键再来或去下一站。
- 记录保存在 `boopland:bumper-ring:v1`。坏数据按字段回退，禁用存储时保留页内进度并提示。通过共享 i18n 读取语言，返回大厅保留语言。可以用 file 或子目录静态服务器打开，不依赖构建或在线资源。公共加载器计五个外部启动脚本并等待车手图解码，统计只引入公共脚本。

## 实测环境和证据

Windows 11 专业版，i7-13700KF，Chrome 158.0.8127.108 无头浏览器，Playwright，桌面鼠标和键盘输入，CDP 单指触摸模拟。均为浏览器自动化或规则模拟，没有真人试玩数据。下列文件名相对本机 [实测目录](../../../.qa/bumper-ring/)（`D:/boopland/.qa/bumper-ring/`），截图、测试代码和日志留在仓库外。本机从游戏目录运行 QA 脚本，需环境中已有 Playwright 和 Chrome，游戏本身无此依赖。

| 检查 | 实际结果 | 证据 |
| --- | --- | --- |
| 首次操作与反馈 | 首屏标明红车、目标、蓄满松手。直接拖动出现摇杆和蓄力圈，松手后看到冲刺线，碰撞冒星。引导测试由熟悉设计的开发者执行，无法证明所有初见玩家都会理解。 | `matrixzh-CN390.png`、`aim.png`、`dash.png`、`touchboost.png`、`warning.png` |
| 单指和鼠标 | 只向前拖动一次再放手的 5 局全负。另一轮每约 160 ms 根据位置调整方向、寻找冲刺机会，交替触摸 4 局与鼠标 3 局，分别胜 2 和 3 局。该轮用包装函数只读比赛位置及事件，再发出浏览器输入；共 48.255 秒，零脚本错误。未改车速、名次或出界判定。 | `pointer.cjs`、`pointer.log`、`driver.cjs`、`driver.log`、`touch-win.png`、`mouse-win.png` |
| 巡回赛与再来 | 从空存档用键盘输入跑完五站，第二站后刷新，第三站和累计分恢复。末轮五站名次 1、1、1、2、1，分别撞出 2、2、1、1、2 辆，26 分夺冠。随后转淘汰赛获胜，再来并查看战绩。仅监听比赛状态用于转向决策和记录，游戏自行结算。先前一轮也测到总冠军末站只得第三，以及淘汰赛先负再胜。 | `tour.cjs`、`tour-final.log`、`tour.log`、`arena0.png` 到 `arena4.png`、`result4.png`、`win.png`、`records.png` |
| 连续运行 | 末轮键盘测试从开始到 6 局结束用时 43.694 秒，含中途主动刷新。刷新后在页面用 rAF 记录 4005 个回调间隔，中位 6.9 ms，P95 为 7 ms，超过 50 ms 的为 0。该测量仅反映该桌面环境的回调间隔，不能外推实际显示帧率或手机性能。 | `tour-final.log` |
| 存档与暂停 | 非法 JSON 后切桌重载成功。越界场地、非法星级和负积分被丢弃，合法 5 胜保留。拦截 localStorage 后法语提示无法保存，仍从第一站进入第二站。鼠标驾驶中用 Esc 暂停，暂停中切八语言及横竖屏，计时不变，恢复后继续至出局。模拟 blur 也会暂停。 | `edge.cjs`、`edge.log`、`repair.png`、`pause.png` |
| 本地大厅与加载器 | file 入口返回中文大厅。回环 HTTP 子目录下，浏览器拦截清单响应临时加入本条以预览首屏，磁盘清单保持原样。入口 0% 和等待车手图 85% 时分别取消，入场后返回，再用浏览器后退、前进。三次返回期间大厅文档总请求数 1。单独故意拦截一次车手图触发失败，日文重试成功并返回日文大厅。日志中单次 ERR_FAILED 是故障注入。 | `lobby.cjs`、`lobby-final.log`、`retry.png` |
| 卡片 | 1440、390、320 宽实测封面约为 308 × 187、174 × 138、139 × 104。并排查看《口袋停车场》及其他定稿，主体与撞击点保留，手机只裁去部分速度线。底部 13 行 RGB 均值约 253/241/222，使用 #fdf1de。 | `lobby1440.png`、`lobby390.png`、`lobby320.png` |

## 布局与语言

最终两组共 386 个状态检查均通过，未捕获页面脚本异常。

- 基线视口为 320 × 568、360 × 640、390 × 844、568 × 320、844 × 390、768 × 1024、1024 × 768、1280 × 720、1920 × 1080，另测 510 × 300、667 × 375、932 × 430。检查页面滚动、按钮边界/可访问名称、提示、选场和画布相对位置。长帮助与战绩可在弹层内滚动，操作按钮留在底部。宽屏改成左场地右操作，窄短横屏隐藏过长的非中日韩标题。
- `matrix.cjs` 对 zh-CN、en、ja、ko、fr、de、es、pt-BR 跑 130 个页面状态，包括各尺寸首屏、触摸进入、失败、再来、暂停和部分横竖屏切换。详见 `matrix-final.log`、`matrixzh-CN*.png`、`matrixpt-BR*.png`、`loss*.png`。
- `supplement.cjs` 用预置第五站存档，八语言检查末站开始、暂停、总排名以及五张已获星桌面的选场页，共 256 个布局状态。该项只验证后段界面，不计入完整通关。详见 `supplement.log`、`finalshort.png`、`short-record.png`。对应按键、无障碍标题、63 个词条、动态占位符与清单标题已核对。中文、英文做了语义复核，其余六种检查结构和布局，未做母语审校。
- 调整过宽屏场地占比、高瘦竖屏的选场间距、短横屏的德语标题、帮助弹层固定按钮、快速缩窗时的玩家标签高度上限及鼠标焦点框。在故意让图片加载失败时发现画布也会抛异常，现会在贴图不可用时跳过绘制，由公共加载器接管重试。

## 规则与平衡抽样

`physics.cjs` 直接调用引擎。以 Park–Miller 发生器、初始值 n × 104729（n 取 1 至 120）逐桌比较三种操作，间隔 18 个物理步决策。共 1800 局都在 37 秒模拟时间内完成，名次为 1 至 4 的全排列，撞出计数合计不超过 3。日志 `physics.log` 每对数字为胜局数和累计撞出数。

| 每格 120 局中的胜局 | 方格 | 弹簧 | 跑道 | 薄冰 | 旋转 |
| --- | ---: | ---: | ---: | ---: | ---: |
| 一直往中心开 | 0 | 1 | 2 | 0 | 1 |
| 直追最近的对手 | 11 | 5 | 7 | 3 | 1 |
| 近边缘回撤，场内瞄准后松手 | 64 | 61 | 69 | 57 | 66 |

以第 27 组弹簧桌为例，守中约 3.1 秒第四，追逐约 13.02 秒第三，瞄准后冲刺约 4.27 秒第一并撞出三辆。只有固定程序策略参与，不代表玩家胜率。早期模拟发现碰撞太容易中断蓄力，已改为撞车后保留 58% 并缩短充满时间。样本显示持续乱追很难取胜，新手难度仍需真人验证。

## 九维观察与后续

| 维度 | 观察与局限 | 依据 |
| --- | --- | --- |
| D1 核心 | 侧撞、蓄力、回撤会改变结果。开场相向冲刺也可能很快结束。 | 规则对照、driver.log |
| D2 操作 | 拖动无需按中小车，松手、双箭头、碰撞星芒和短暂停顿相互呼应。触屏遮挡与反向拖动的舒适度待真机确认。 | aim、dash、touchboost 截图 |
| D3 引导 | 首屏给出目标与操作。规则页解释车心越界和计分。个别玩家可能需要进一步示范如何取消满蓄力。 | 首屏、帮助、结算 |
| D4 平衡 | 四车共用物理与机关，进攻、守中、绕行差异来自电脑决策。简单追逐在后两桌成功率低。 | physics.log |
| D5 完整度 | 两个模式、重开、暂停、五站累计、重载恢复均已覆盖。按站存档，不保留单站内的位置和速度。 | tour-final、edge |
| D6 持续体验 | 五种场地改变安全路线，三星要求在获胜同时主动撞出对手。巡回赛路线固定，后续可比较不同出发方位的影响。 | arena0 至 arena4、records |
| D7 美术 | 实机、战绩、封面共享角色造型，桌沿、星标、虚线和纸纹标示可玩空间。小屏密集碰撞时耳朵和邻车会短暂重叠。 | 实机与大厅三种裁切 |
| D9 稳定 | 损坏存档、禁用存储、重复开局、资源失败重试均测过。测试时长有限。 | tour-final、lobby-final、edge |
| D10 适配 | 鼠标、键盘、单指模拟均完成比赛。警告有文字、图形和颜色。Canvas 位置未提供全程读屏播报。 | matrix-final、supplement、driver |

下一步优先在真机上复核小屏急转、长按松手和手指遮挡，再根据首次游玩录像确认是否需要调整第一局的对手出手时机。未验实体手机、安全区实机、Safari / Firefox、真实读屏和系统大字、长时间后台恢复、多标签同步冲突、线上统计、真实部署及集成后的最终排序与筛选。未改公共文件，未提交或发布。

## 美术来源

内置 image_gen 生成原创透明图集 [drivers.webp](./drivers.webp) 和独立封面 [cover-play.webp](./cover-play.webp)，本地转换 WebP。桌面、标线、警告、机关与反馈由 [paint.js](./paint.js) 绘制。生成用的两段完整提示如下。

```text
Use case: illustration-story. Square transparent PNG game sprite atlas, precisely 2 by 2 grid, four separate charming animal drivers seated in vintage round carnival bumper cars. Each sprite fills 84% of its own quadrant, perfectly centered with clear transparent padding. All face viewer from a high slightly top-down frontal view so each base bumper forms a broad near-circle, same scale. Top left cream white kitten with pointy ears and a red racing scarf driving a tomato red car with ivory star. Top right tan floppy-eared puppy in dusty blue car. Bottom left tiny brown bear in mustard yellow car. Bottom right gray rabbit in sage green car. Each driver has visible determined friendly tiny eyes, blush cheeks, two little paws gripping steering wheel. Toy car details: smooth colored enamel rounded tub with ivory pinstripes, two cream headlights, thick warm charcoal rubber bumper encircling base, NO wheels or poles. Refined children's picture book gouache watercolor and colored pencils on paper, warm delicate fine brown outlines, subtle fur details, textured pigment, soft lighting, strong readable silhouettes for small scale. No cast shadows, no grid lines, no labels, no numbers or words, no background, no other objects, all four intact.

Use case: illustration-story. A single polished horizontal 3:2 lobby cover illustration for the game. Image 1 supplies the exact playable car and driver designs. Image 2 shows the actual game, its grid paper circular tabletop with dashed orange rim and physics action. Image 3 is a reference ONLY for delicate colored pencil and watercolor technique, pale paper, breathing room and clarity; do not use its characters or objects. Illustrate one real play moment in close-up: the cream kitten with red scarf in the red star bumper car on the left is accelerating toward the right, bumping the SIDE of the blue floppy-eared puppy's blue car at the curved edge of the paper tabletop. The red car is in three quarter right-facing view. The blue is facing slightly toward viewer, tilting a bit up on the outer edge from impact, puppy looks surprised. Two thick charcoal bumper rings are just touching with a single small yellow hand-drawn impact star between them. Little paws on their steering wheels, no other vehicles. A few short fine pencil speed lines, short soft shadows. Large connected clear shapes. Keep the SAME two original characters and paint details as the sprites. Very simple clean nearly uniform pale warm ivory paper #fcf2df. Only a small local patch of faint grid ground just under them fading into the paper, just a short orange dashed curved table edge under the blue car, all else empty paper. No title, text, UI, numbers, borders, background objects or scenery. Use the center 71 percent width and 63 percent height for the pair, generous quiet empty paper around ALL sides for cropping. Not photoreal, not 3D, delicate thin warm pencil lines, soft watercolor pigments with refined fur, hand drawn details and gentle light.
```

