# 小猫抓娃娃 · 验收记录

2026-12-15，Codex 第 04 款独立开发会话。以 1f078f6 为起点，交付目录为 `games/kitten-crane/`，新文件未提交。按 v2.2 整理可复查的证据，由主会话统一评价。没有写入分数、排位或公共清单。

## 玩法

打开 [index.html](index.html) 即可练习。抓爪起始位置在橘子猫上方。点“下爪”，等布偶升起，朝左拖到箭头出口上方，看到“就是这里”再点“松爪”。也可以点玻璃直接指定位置、短按方向键微调或长按移动。键盘支持左右、空格，聚焦机台时 Home 和 End 可移到两端。问号或 Esc 可暂停查看说明。

- 虚线跟随爪心，短横线的圆点标出目标的平衡点。颜色和相对位置一起提示偏差。边缘接触可挤动邻居。夹持条受偏心、重量和摆动影响，猛然反向会加速滑落。抓稳后缓行、停稳可以恢复部分夹力。运送时虚线考虑横向惯性。
- 用 120 Hz 固定步长模拟弹性悬挂、夹持损耗和软布偶间的圆形接触。无抽奖、保底、隐藏胜率或付费机制。相同起始状态与同一时间步的相同输入可复现。改变转向、时机或落点会改变结果。
- 点机台名或挑战可换台。棉花糖练定点，回转带要预判往返，穿堂风要看箭头逆风微调。每台四盘免费无限练习、四张限爪订单。按图示从左到右交付，提前送出后续目标或用尽爪数即失败，其他布偶可先送走。每个目标只用一爪得三星，记录最少爪数。最后一张要求整盘顺序清空。
- 图鉴有 9 只常规布偶及各自的星冠变体。点击任意图鉴格可查看对应练习盘，再点按钮开新盘。新开练习或挑战会替换当前局，图鉴和最佳记录保留。
- 本地存储 `boopland:kitten-crane:1` 保存图鉴、记录及最近一次准备下爪时的盘面。抓取或运送途中刷新回到本爪前，入出口后记账。重新打开恢复布偶位置和进度，不保留瞬时惯性。存储不可用时本次页面仍能玩，弹层会提示。页面无音乐、无音效、无外部素材请求。

## 浏览器与模拟证据

Windows 10.0.26300，Chrome 158.0.8127.108，Playwright 驱动本机无头浏览器。包含真实浏览器的鼠标、键盘事件和模拟触屏。并非用户研究或实体手机测试。下列截图、脚本与日志在本机 [独立测试目录](../../../.qa/kitten-crane/)，不随站点发布。

| 范围 | 结果与证据 |
| --- | --- |
| 首次进入与操作 | 无开始页，提示和初始对齐可直接下爪。验收者了解机制，未做陌生玩家盲测。[开局](../../../.qa/kitten-crane/opening.png) · [下降](../../../.qa/kitten-crane/lowering.png) · [夹起](../../../.qa/kitten-crane/carrying.png) · [出口](../../../.qa/kitten-crane/exit.png) |
| 桌面核心流程 | 1280×720，鼠标按住拖动、点选、暂停、继续、入册、刷新、重开、抓空、偏心滑落、先送兔子错序失败、重试后两爪三星、下一盘、星冠猫和六只练习清盘，最后键盘移动加空格抓起。连续 74.288 秒。[记录](../../../.qa/kitten-crane/play.log) · [脚本](../../../.qa/kitten-crane/play.cjs) · [滑落](../../../.qa/kitten-crane/slip.png) · [错序](../../../.qa/kitten-crane/lost.png) · [胜利](../../../.qa/kitten-crane/win.png) · [清盘](../../../.qa/kitten-crane/clear.png) |
| 中后段真实输入 | 844×390 触屏模拟。回转带 02 用 3 爪完成 3 只，穿堂风 04 用 6 爪完成 6 只。脚本只读绘制时的姿态来选点和时机，操作通过触屏点击，未改帧率、盘面、夹力或得分。45.773 秒采集 6524 个动画帧间隔，中位 6.9 ms，P95 为 7 ms，超过 100 ms 一次。数据含截图与弹层切换，不能推断手机帧率。[脚本](../../../.qa/kitten-crane/advanced.cjs) · [日志](../../../.qa/kitten-crane/advanced.log) · [传送带](../../../.qa/kitten-crane/mid1.png) · [末关结算](../../../.qa/kitten-crane/result2.png) |
| 设备与语言 | 320×568、360×640、390×844、568×320、844×390、768×1024、1024×768、1280×720、1920×1080。夹起状态和挑战栏各检查 9×8 组，另有 9 组帮助、4 个小屏×3 类弹层×8 语言，共 249 项检查无失败。触屏拖动送达，过程中切换八语言，进度保留。核对标题、动态入册、静态说明、可访问名称、尺寸与带语言的返回路径。[矩阵](../../../.qa/kitten-crane/matrix.cjs) · [日志](../../../.qa/kitten-crane/matrix.log) · [小屏法语](../../../.qa/kitten-crane/order-320fr.png) · [横屏德语](../../../.qa/kitten-crane/carry-568de.png) |
| 容错与恢复 | 损坏 JSON、越界字段、存储抛错、抓取途中刷新、转屏后送达、挑战刷新恢复至 1/2 且余 4 爪、五次抓空用尽机会后重开、图鉴定位星冠鸭均通过。另连续重排 30 次，模拟 hidden 事件后恢复送达，568×320 下八语言失败弹层均无溢出。[容错](../../../.qa/kitten-crane/robust.log) · [可见性与弹层](../../../.qa/kitten-crane/lifecycle.log) · [无存储](../../../.qa/kitten-crane/storage.png) · [短屏详情](../../../.qa/kitten-crane/elephant.png) |
| 规则引擎 | Node 直接运行物理逻辑，全部 12 个练习盘和 12 张挑战均找到无多余爪的路线，完整轨迹含落点、等待步数和夹力。固定输入序列两遍，各 1985 次操作、1191950 步，核对玩偶数量守恒、位置范围、可回到瞄准或结算状态及两遍汇总一致。压力样本特意覆盖出口边缘，不能当作真人成功率。[路线](../../../.qa/kitten-crane/solve.log) · [压测](../../../.qa/kitten-crane/edge.cjs) · [结果](../../../.qa/kitten-crane/edge.log) |
| 加载与大厅 | file 直开和回环 HTTP 子目录均实测。测试服务器只在内存返回的清单副本中临时插入条目，以便和同类卡片同排。嵌入页在入口等待、art.js 等待及游玩后均可原地返回，大厅请求数保持 1。独立页阻塞 game.js 时显示 68%，人为让 plush.webp 请求失败后点重试恢复，回大厅保留 de。加载器计 5 项外部启动脚本，布偶解码用 waitFor，统计脚本一次。[脚本](../../../.qa/kitten-crane/lobby.cjs) · [日志](../../../.qa/kitten-crane/lobby.log) · [慢加载](../../../.qa/kitten-crane/slow.png) · [失败重试](../../../.qa/kitten-crane/failure.png) |
| 封面 | [独立 WebP](cover-play.webp) 640×426，底部约 3% 纸色中位数 RGB 252、239、217，登记 #fcefd9。对照真实大厅样式，人物、夹爪、左下出口和纸色衔接正常。[308×187](../../../.qa/kitten-crane/lobby1440.png) · [174×138](../../../.qa/kitten-crane/lobby390.png) · [139×104](../../../.qa/kitten-crane/lobby320.png) |

## 迭代、优点与改进

- D1、D2、D4。定点、移动预判和抵消风力有不同的操作节奏。开局爪位约为设计坐标 256，直接下爪稳定抓猫。移到 226 后下爪会偏心滑落。早期版本从兔子位置横移约 1 秒就松爪，有机会在出口外侧重叠碰撞并过度弹起。已限制接触修正产生的速度，回弹时约束边界，做了[过早松爪复测](../../../.qa/kitten-crane/early.png)及专门压力测试。当前采用圆形软接触，耳朵、四肢无独立碰撞。后续可测试异形抓点。
- D3、D5、D6。初始瞄准、分阶段提示、夹力条和失败原因降低试错成本。挑战会记录最佳表现，图鉴可直达稀有盘。静态练习熟悉后容易掌握，长期深度取决于风力和传送带技巧。尚无长期玩家样本，可再观察新手对顺序限制与滑落时机的理解。
- D7。实机分层绘制机台、活动猫爪和绒布玩偶。封面基于实机夹起动作。星冠颜色已降低饱和度，修正缩小时冠饰比例、图集相邻裁片和纸纹路径。短横屏结算与图鉴详情已压缩成一屏，长说明、机台列表及图鉴允许弹层内滚动。
- D9、D10。静止盘面休眠，弹层及页面隐藏暂停，存储故障可降级。已测 zh-CN、en、ja、ko、fr、de、es、pt-BR，重点语义复核中文和英语，其余核查覆盖、动态替换与排版，未做母语审校。画布提供滑块语义、位置、目标和夹力读值，未用读屏软件做完整无视觉通关。
- D8 按约定排除。未验实体手机、Safari、Firefox、真实系统后台回收、低端机持续负载和线上统计。尚待主会话完成真实清单登记、字体子集、搜索分页和发布环境回归。未向公共文件写入任何临时名次。

## 美术交付

使用内置 imagegen 生成[九宫格布偶](plush.webp)和[独立封面](cover-play.webp)，浏览器画布转为 WebP。原始 PNG 保留在本机生成目录，游戏运行只依赖本目录的 WebP 与仓库公共资源。以下是生成时的完整提示。

<details><summary>布偶图集</summary>

Use case: illustration-story. Production-ready TRANSPARENT game sprite atlas, square. Exactly NINE original handmade stuffed animal prizes in a perfectly regular 3 by 3 rectangular grid. Each toy is alone, centered within its own cell, padded with 12% transparent empty margins. No floor or shadow. All the same size, seen straight from front, round bun-shaped sitting bodies, little feet pointing forward, tiny stubby arms, large round heads merging into bodies, readable at 64px. Tactile children's picture book illustration with warm sepia fine colored pencil contours, soft watercolor fills, gentle short tufts of fuzzy fabric, delicate seam stitches, rosy cheeks, dark brown embroidered bead eyes, excellent detail, readable expressive sweet personality. Not photorealistic. Clear, airy color. No white sticker outlines, no backgrounds, no grid lines, no text.
Top row left to right: golden ginger tabby kitten with ivory muzzle and belly and sage green neckerchief, pale rose bunny with two short ears and a small cherry bow, blue-gray penguin with lemon yellow scarf.
Middle row left to right: caramel teddy bear in little teal overalls, fluffy ivory lamb with a berry bell collar, red-orange fox with eyes smiling shut and a cream bib.
Bottom row left to right: a sage green frog with a little orange bow tie and round protruding eyes, a lavender elephant with big pink ears and little trunk, a honey yellow duckling in a powder blue sailor hat. Each plush is complete and isolated.

</details>

<details><summary>大厅封面</summary>

参考输入为[夹起截图](../../../.qa/kitten-crane/catch.png)和[猫咪推箱子封面](../cat-sokoban/cover-featured.webp)。

Use case: illustration-story. Redraw the first reference screenshot of the actual game as a beautiful separate wide 3:2 horizontal children's book illustration for a small game cover. Use reference 1 ONLY for the mechanical claw, the stuffed ginger kitten prize and the little exit bin. Use reference 2 ONLY for its pale warm ivory flat paper background (#fcf2df), airy negative space, delicate brown colored pencil lines and soft watercolor washes, craftsmanship and amount of detail; do NOT include that cat's pose or the box or rug. No game interface, no text whatsoever.
Composition: Just right of center a large front-facing claw machine claw is carrying ONE adorable seated ginger tabby PLUSH kitten in the air toward a small open prize chute at its lower LEFT. The mechanical claw has a small cat-face-shaped golden enamel motor casing at the top dangling from one vertical cable coming from the top paper edge. Exactly two curving brushed steel claw fingers with golden brass rivets start from under the motor and hug both sides of the plush; curved rubber-coated coral tips turned inward snugly supporting its tummy. Clear, expressive, beautifully drawn central subject. The fuzzy ginger striped kitten toy has a green bandana, cream belly, dark brown bead eyes, little pink paw pads and visible stitched seams. On lower left only one secondary object, a small pale honey tan padded rectangular prize chute with dark open top, rounded corners, sage green label with a plain cream down arrow on its front. A couple of little movement strokes to right of the lifted prize. Shift the bin and prize close to each other. Short faint pencil shadows underneath. Leave large clean blank paper margins around everything, all objects contained in middle 60% of width and central 78% of height except narrow hanging cable. No bottom cropping. NO full machine, screen, other toys, border, words, numbers, UI, controls or lines of text. Hand-illustrated, soft warm delicate watercolor and colored pencil texture, exquisite storybook vignette.

</details>
