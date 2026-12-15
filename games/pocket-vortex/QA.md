# 黑洞大吞噬 · 验收记录

2026-12-15，Codex 本地开发验收。项目基线 1f078f6，游戏目录为未提交工作副本。入口 [index.html](./index.html)，大厅元数据 [catalog-entry.json](./catalog-entry.json)。动作类，适合用一只手玩短局。评价依据为项目 v2.2 九维规则，D8 不计，未自行给分或登记榜单。

## 怎么玩

- 按住黑洞想去的方向，沿屏幕拖动转向，抬手刹停。短点可以去目标处。键盘可用方向键或 WASD，Esc 或 P 暂停。在第一次操作前不计时。
- 先顺着文具移动。近处能吞的物件有绿圈，太大时显示所需等级。底栏显示现在能吞的物件和下一级示例。地图上黑点是自己，绿点可以吞，金点增强吸力，红圈是钟楼。离开目标区域后留意方向箭头。
- 连续 1.65 秒没吞到东西会断连。每 8 件升一档，至多 4 倍。吃星后吸力范围扩大至 1.83 倍，持续 4 秒，再吃刷新。大件有更高分值，同级物件长得快。
- 限时模式要长到 7 级，吞完指定钟楼。钟楼广场 65 秒 1 座、环城大道 60 秒 2 座、三塔新城 55 秒 3 座。每剩一秒加 100 分。悠闲清图不限时，目标依次为 187、279、424 件。地图按钮选街区，开局底部切换模式。正在游玩时换图、重开都要二次确认。
- 通关后按地图和模式分别更新最高分、最快时间和最长连吞。结算灰星表示可以再挑战的目标，金星按历史最佳表现点亮。限时考验得分与速度，悠闲考验得分与连吞。可分局获得。
- 游戏用 localStorage 存纪录和最近选择，用 sessionStorage 记住同一标签页内暂停或离开的局面，两者的键都是 `boopland.pocket-vortex.1`。恢复后先暂停，关掉标签页不保证续局。禁用存储时仍可游玩，本页内保留纪录。没有音乐、额外上报、后端或构建步骤。

## 实测方式与证据

环境为 Windows NT 10.0.26300，Chrome 158.0.8127.108，Playwright 驱动本机无头 Chrome。使用 file URL 和带 /site/ 前缀的回环 HTTP 服务器。本机脚本、截图、日志位于 [D:/boopland/.qa/pocket-vortex/](../../../.qa/pocket-vortex/)，以下文件名都相对于该目录。临时证据不随静态站点发布。

首次按画面提示，鼠标向右、方向键向右和模拟单指拖动均可开始。初版斜向拖动只吞到一个物件，在初级增加轻吸附和四条斜线上的文具。用引擎固定方向运行 1.83 秒，在第一象限每 5° 采样，18 条都达到 2 级以上，仅为规则抽样。浏览器里从左右两侧起步，约 0.47～0.53 秒进入 2 级。没有招募首次接触游戏的玩家。

### 正常通关及失败

下表来自 [runs.log](../../../.qa/pocket-vortex/runs.log)、[final.log](../../../.qa/pocket-vortex/final.log) 和 [failure.log](../../../.qa/pocket-vortex/failure.log)。通关脚本 routes.cjs、final.cjs 用只读绘图观察器取位置，按邻近、大小和金星优先级选择方向，使用浏览器鼠标按下、连续移动和抬起。没有改时钟、写入游戏状态、预置通关存档或调用结算函数。路线有全图信息优势，成绩仅证明可达性。用时为画面显示的游戏时间。第一组在加入结算星标前执行，第二组在加入后执行。最后仅调整了外语标题字体、缺脚本时的保护及冻结监听，相关路径另测。

| 街区 / 模式 | 视口 CSS px | 方向及结果 | 用时 | 分数 | 最长连吞 | 截图 |
| --- | --- | --- | --- | ---: | ---: | --- |
| 广场限时 | 1000×700 | 东起，1/1 | 14.2 秒 | 14101 | 51 | route0-1000-done.png |
| 广场限时 | 390×844 | 西起，1/1 | 13.3 秒 | 15974 | 69 | route0-390-done.png |
| 大道限时 | 844×390 | 东起，2/2 | 19.5 秒 | 26090 | 129 | route1-844-done.png |
| 新城限时 | 1280×720 | 东起，3/3 | 18.7 秒 | 24969 | 121 | route2-1280-done.png |
| 广场悠闲 | 768×1024 | 西起，187/187 | 38.2 秒 | 32575 | 153 | route0-768-done.png |
| 广场限时复测 | 320×568 | 西起，1/1 | 12.6 秒 | 16128 | 71 | final0-320-done.png |
| 大道悠闲 | 844×390 | 东起，279/279 | 45.4 秒 | 57860 | 263 | final1-844-done.png |
| 新城悠闲 | 1280×720 | 西起，424/424 | 76.1 秒 | 89515 | 391 | final2-1280-done.png |
| 新城限时 | 320×568 | 德语，触点移动一次后等待，0/3 超时 | 55.0 秒 | 30 | 3 | failed.png |

超时实等约 55.7 秒含动画，检查八语言失败文案，点击重开后得分 0、计时 0:55。胜局后通过重开和换图进入后续各局。第二组连续三局共约 137 秒墙钟游玩，最长一局记录 11068 次绘制间隔，中位约 6.9 ms，第 95 百分位约 7.1 ms，最大约 20.9 ms。首组首局截屏期间单次间隔上限 79.5 ms。仅描述该机器的绘制回调，无法代表实体手机帧率。

### 布局、译文与系统流程

- [matrix-ready.log](../../../.qa/pocket-vortex/matrix-ready.log) 对 320×568、360×640、390×844、568×320、844×390、768×1024、1024×768、1280×720、1920×1080 各走八语言。逐个检查开始、帮助、地图、游玩和暂停的滚动尺寸、头部相交、控件名称及返回链接语言。每个尺寸一次 CDP 触摸按下、移动、变向、抬起，都到 3 级，得分 220～340。检查切语言后分数、暂停、确认重开、减少动效。八语言为 zh-CN、en、ja、ko、fr、de、es、pt-BR。三次结算另遍历八语言。中英文核对玩法语义，其他语言做覆盖、布局和基础措辞检查，未做母语审校。
- 初测继续按钮被背景色覆盖、法语帮助在 320 宽需要内滚、远处道具有锯齿。修正按钮选择器、缩短法语、重排小屏说明，并按比例缓存缩小图集。复测矩阵没有报告越界或脚本错误。截图见 [开局](../../../.qa/pocket-vortex/start390zh-CN.png)、[成长](../../../.qa/pocket-vortex/route0-1000-lv5.png)、[短横屏](../../../.qa/pocket-vortex/play568zh-CN.png)、[帮助](../../../.qa/pocket-vortex/help320.png)、[结算](../../../.qa/pocket-vortex/final0-320-fr.png)。
- [http-final.log](../../../.qa/pocket-vortex/http-final.log) 验证脚本加载失败重试、街区图延迟时加载界面 85% 返回、法语回传、同源标签页切换西语、旋转后暂停刷新恢复 180 分及 1:04、浏览器后退回到暂停、损坏存档回退、两种存储均抛异常时仍能玩到 180 分。第一次故意阻断 city.js 时发现后续脚本连带报错，增加依赖检测，重试复测无连带错误。
- HTTP 测试只在内存中的服务器响应里临时插入卡片，便于与首页对照，没有写入公共文件或在交付 JSON 指定排位。测试搜索进入、返回保持搜索词。 [iframe.log](../../../.qa/pocket-vortex/iframe.log) 与 [visibility.log](../../../.qa/pocket-vortex/visibility.log) 均完成入口请求及图片加载期间取消、进入后带 60 分退出再进恢复。有一次附加复测没赶上第二次取消的可见窗口，记录在 visibility-real.log。正式大厅合并后的排序、分类、翻页与浏览器前进仍由集成人复核。
- [live2.log](../../../.qa/pocket-vortex/live2.log) 关闭 Playwright 聚焦模拟后切换标签页，真实 blur 触发暂停，约 1.8 秒后返回仍为 1:03。单独向前台页发冻结命令时 Chrome 未派发 freeze 或 visibilitychange，不能据此确认操作系统冻结路径。未测实体机、移动 Safari、Firefox、刘海安全区、原生读屏、极端字体缩放、长时低端设备表现或线上统计。没有发布。

## 九维判断与下一轮

| 维度 | 本次可见效果、局限及建议 |
| --- | --- |
| D1 核心 | 广场两条路线的时间、连吞和得分不同。冲塔与绕路追分有取舍。熟练后可测试更多高风险绕行收益。 |
| D2 操作 | 拖动、点按、键盘、渐陷、镜头缓动与升级提示均触发。满级吸力大时会一口吞很多，建议实体机核查拇指遮挡。 |
| D3 引导 | 开局单行提示、绿圈、等级门槛、指向与小地图分担信息。金星与结算星标的区别可进一步面向新手验证。 |
| D4 难度 | 三张图限时均有可行路线。第三图自动路线比第二图快，不能推断严格递增，建议按新玩家完成率调时限。 |
| D5 流程 | 两模式三图全部跑通，超时可重试，暂停可续，同标签页可恢复。关标签页只承诺保留本地纪录。 |
| D6 耐玩 | 错开的车流、金星绕行、分数与速度或连吞双目标促成重玩。路网固定，熟悉后可研究轮换布局。 |
| D7 美术 | 原创纸面物件、黑洞与封面呼应，裁切测试保留了小车和洞口。满级新城局部物件密，建议继续核查低分辨率缩放。 |
| D9 稳定 | 见最长 76 秒连续局和存储异常、重试记录。未做长时内存测试。 |
| D10 适配 | 九种视口与八语言交叉检查，见矩阵。动态无障碍提示覆盖等级和目标，实时动作依赖视觉，仍需实际读屏评估。 |

## 美术文件与制作记录

内置 imagegen 生成透明图集与独立封面。图集按生成的透明通道整理切片和间距，导出 [street.webp](./street.webp)，1024×1024。封面在查看 go2.png 实机后绘制，导出 [cover-featured.webp](./cover-featured.webp)，640×427。底部 12 行每通道中位数 #fbeacf。与相邻定稿相比纸色稍暖，文字区无明显色带。实际大厅样式对比见 [桌面](../../../.qa/pocket-vortex/lobby1440.png)、[390 宽](../../../.qa/pocket-vortex/lobby390.png)、[320 宽](../../../.qa/pocket-vortex/lobby320.png)。原始生成稿保留在本机 Codex generated_images/01a279e2-5ffa-7112-9ce7-8273d6f1b092 目录，运行不依赖原稿。

<details><summary>内置绘图工具的最终提示词</summary>

**street.webp**

Create one square large crisp production GAME SPRITE SHEET, 4 by 4 evenly spaced grid of SIXTEEN isolated small street props on true transparent background with absolutely NO visible grid lines or shared shading. Each fully contained centered inside its equal square cell with ample clear padding, equal optical scale, detached and never touching, no cast shadows. Charming Japanese picture-book colored pencils with very thin slightly irregular warm umber line work, careful soft watercolor washes and gentle directional pencil shading with sparse highlights like miniature storybook toys. Cheerful warm pastel colors red ochre buttery yellow sage teal, clear contrast, legible at small scale, no text or letters or logos anywhere. Orthographic high three-quarter view from above, looking somewhat down on each object. Row 1 left to right: a short diagonal sharpened yellow pencil with pink eraser; a mint blue small closed spiral notebook with a star on cover; a white and coral eraser with blue wrapper; one golden five-point star token with smaller inset star emboss. Row 2: orange traffic cone with white stripe; potted green shrub with single yellow blossom; bright red vintage round pillar postbox; a blue circular traffic sign bearing a white right arrow on short grey pole and base. Row 3: round little green deciduous tree with visible trunk; cute red vintage compact car cream roof blue windows facing left; mustard yellow mini delivery van with cream roof facing right; blue two-tone retro bus with many windows facing left. Row 4: tiny cream coffee kiosk green and white striped awning; small cottage with orange tiled gabled roof; a whole three-story coral apartment building with teal roof and rows of blue windows; a tall ochre clock tower with turquoise spire. Transparent gutters around each, no scenes or ground, no humans, beautiful intricate but simple silhouettes.

**cover-featured.webp**

Create a polished ORIGINAL horizontal 3:2 children's picture book watercolor game cover, no text. A single delightful action: on light warm cream paper #fcf2df a miniature red vintage car (ivory roof, muted light blue windows, little dark tires, no people) is being irresistibly sucked nose-first down-left into a round inky black hole drawn as a wide ellipse on the ground. The car's rear wheels are up high at upper right, the body tips downward steeply, its nose disappearing inside the opening, lower bumper partly occluded by the near rim. The black hole takes the lower middle of the composition, dark midnight indigo charcoal with a few thin slightly lighter spiralling curves inside and a slim jade green lip, fine ochre outside line. ONE little orange-white traffic cone at left tilts toward the same hole mid-air, small accent only. Two or three short curved motion pencil strokes behind the rear, a couple tiny golden dots. Ground fades into empty plain very pale warm ivory paper with only a whisper of pencil contact shadow. No background scenery, NO text numbers letters signs symbols arrows, NO UI. Image 1 reference for exact game red car, orange cone and hole colors only; do NOT copy any user interface, roads, text, icons, greenery, houses or other objects. Image 2 is STYLE ONLY: match its gentle hand-drawn warm brown pencil contours with subtle line weight variation, delicate directional pencil grain over pastel watercolor, precise lovely detailing, soft minimal short shade on blank light cream paper. Do not include a cat or boxes. Very readable simple silhouette at thumbnail size. Keep the entire car, hole, and cone inside central 72% of width and 76% of height with gentle generous margins, harmonious, high quality detailed precision, no frame.

</details>
