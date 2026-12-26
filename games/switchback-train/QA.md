# 382《车尾变车头》验收记录

## 交付与规则

- 从本目录 `index.html` 直接打开，或由静态站点进入。公共脚本依次接入加载器 v2、统计、八语。加载器计数为 6，等列车图集解码与首局初始化完成再放行。
- 选款仅使用本地《Boopland-第382至396款精选试玩.html#382》的默认推荐。Chrome 实点首局 7 步、进阶 14 步，均到站。原页面只有两局。正式版把两张原题分别放在去程 01、08，保留 9 步和 15 步车票。
- 一次走一格。岩石、车身、当前尾格都挡路。接到小鸡时原车厢不前移，红旗所在的旧车尾立刻带头，接客点成为新尾。可先经过黄站。接齐时检查**换向后的车头**，车尾本已在站内就当步结束。
- 六章按初次发车、舍近求远、长车摆尾、单向道岔、归途近道、终点调度推进。蓝箭头只限制离开方向，车头压住蓝格时右下角保留出口标记。红白栏杆在最后一次接客后开放。返程沿用 48 张地形，重新安排发车、乘客和黄站，共 96 道独立题。没有前置解锁条件。
- 触屏轻点相邻绿框，或在棋盘上向目标方向滑动。鼠标可点格。悬停或按住相邻小鸡能在红旗处预看出口，按住超过 430 ms 松手不走。方向键与 WASD 移动，Z 或退格撤回，H 在提示、画路线和收起间轮换，R 重开，Esc 或 P 暂停。
- 提示先给首步、目标与下次换头落点，再画到下一位乘客的一段，接齐后只画回家路线。死局与步数不足分别判断，可以按提示退至最近可完成的节点。超出最短步数到站时，可直接退到仍可摘星的最晚一步。各关独立续玩和保留最好纪录。音效仅含操作触发的简短合成反馈，可关闭。
- 普通存档键 `boopland:switchback-train:1`，重放方向序列恢复位置及撤回栈。信息流使用公共 `BooplandFeed.pick(96)` 与隔离存储。普通清单不带随机参数。大厅接入用同目录 `catalog-entry.json`，本次未写入公共清单或公共字体。

## 第一轮 · 搜索和边界

1. 试玩比较发现，若允许走入即将腾空的尾格，进阶题可缩短到 10 步，违反原题 14 步。正式规则统一阻挡全车，复核原题分别为 7、14 步。
2. 生成时剔除不可达、缺少开局选择和机关没有实际作用的候选。用有序车身及剩余乘客做状态，逐步等成本广度优先搜索。另写数组坐标版枚举器，独立构造边界、碰撞、接客反转及道岔结果，再逐条与游戏引擎比对。独立枚举还保留首次接客的步数，用来检验近客策略。
3. 共核验 106,500 个去重状态，含 9,161 个无出口的非胜利状态。96 局全可解，每局把标注最短值减一均无解。去程 32 局、返程 36 局中，最早可能接到第一位乘客的所有分支都无法拿星，即使允许并列选择。返程 19 专门覆盖接齐时旧尾已在站内。所有带箭头或栏杆的题都在一条最优解中实际使用相应机关。

每行从左到右列出本章 8 局的最短步数。

| 站次 | 去程 | 返程 |
| --- | --- | --- |
| 01–08 | 7 8 8 9 12 13 13 14 | 10 9 11 13 13 16 17 14 |
| 09–16 | 10 12 14 14 16 17 19 19 | 12 14 16 16 18 17 18 20 |
| 17–24 | 14 15 16 18 18 18 19 20 | 16 19 21 17 19 21 23 22 |
| 25–32 | 14 13 15 14 15 16 19 19 | 13 16 19 16 17 21 22 21 |
| 33–40 | 13 13 15 16 17 18 19 21 | 14 18 17 20 16 23 21 26 |
| 41–48 | 17 18 17 19 21 24 23 27 | 18 21 19 23 24 25 26 26 |

## 第二轮 · 浏览器实玩与画面

- 用 Playwright Core 驱动独立无头 Chrome，桌面鼠标点格，触屏模拟用 tap、CDP 触摸序列、滑动和长按，键盘按实际方向键。走过首局 7 步、绕路 9 步、进阶 14 步。实测撤回接客、错误方向、重开取消与确认、暂停继续、换关再回、刷新续玩、横竖屏旋转、切音效、全关选择及下一局。
- 发现提示线会穿过小鸡，首次移动和换头后出口可能同格。把线路改为避开物件中心的点线，首步改用棕黄箭头，换头落点另用绿虚框、小车头和出口箭头。新增悬停及长按预判，复测长按释放不移动，随后的轻点仍只走一步。
- 复查去程 08 向下接客后虽可继续走却无法到站，给出退 1 步恢复。去程 48 向上走后仍可通行，但至少还需 38 步，明确提示余票不足。测试满 9 步未到站不能继续，能退到第 7 步。另测蓝箭头出向和最后接客后的栏杆开放。

## 第三轮 · 启动、存档与大厅

- 验证 file 直开及随机本机端口的 HTTP 静态访问。临时服务器只在测试响应内附加本条 JSON，使用实际 `games.html` 搜索中文名，并分别在请求入口、慢载图集和开始游玩后返回。筛选保留，清单没有重复请求。后退、前进、独立页返回及德语传递通过。
- 发现首图尚未解码就离开时，过早的 pagehide 保存可覆盖普通进度。改成完成首局恢复后才写入，并跳过同一份数据的重复写入。复测刻意延迟图集 1.2 秒后从加载器退出，再让图集返回一次 404 并点击重试，原 2/9 进度保留。
- 先留普通局，再用 random=1 游玩、刷新、返回，核对普通存档未变。复测多标签语言同步、坏 JSON 存档、拒绝 localStorage、关内切语种、静音跨刷新。脚本未报错。刻意制造的图集失败由公共加载器接管。

## 第四轮 · 回归和尺寸

- 从同一游戏入口连续按方向键走完 **96 局共 1,640 步**，核对每局结算和本地纪录全部等于上表最短步数。重新运行独立搜索仍为 96/96。绕路结算新增摘星回退，首局路径「上上右右右下右下左」从第 9 步退回第 6 步，首步已错的路线退至起点。
- 视口均为 CSS 像素。实测 320×568、360×640、390×844、568×320、844×390、768×1024、1024×768、1280×720、1920×1080。每种尺寸切换 zh-CN、en、ja、ko、fr、de、es、pt-BR，各检开场、提示、暂停、指南、选关、去程末关、余票警告，共 504 个状态。检查页面尺寸、按钮与状态位置、重叠和溢出。短横屏选关原先底部说明需要滚动，改为 8 站单排后复测 504 项零异常，九种视口选关弹窗均无内部溢出。长指南允许在弹窗内滚动，顶栏可一直返回和关闭。另检查 568×320 法语绕路结算含摘星回退，所有按钮可见。
- 另用 390×844 的 DPR 2 触屏模拟转到 844×390 再转回，位置、车长和步数保留。减少动态效果下可完整通关。定时器模拟 15、30、60、120 Hz 动画调度均为 7 步到站，非物理屏刷新率测试。CDP 冻结及恢复后进度保留。无头标签切换没有发送真实可见性事件，另模拟 visibilitychange 验证暂停弹窗、继续及接着走一步。
- 本机 QA 脚本和截图位于仓库外 `D:/boopland/.qa/prod396/switchback-train/`。独立枚举 `audit.cjs`，交互和全关 `play.cjs`，启动和大厅 `http.cjs`，布局 `matrix.cjs`，边界和恢复 `edge.cjs`、`background.cjs`。未在实体手机、微信内置浏览器、Safari、Firefox 或线上站点实测。未核验实体设备听感、刘海安全区及操作系统真实休眠。正式大厅登记与字体子集由总会话处理。

## 美术与裁切

先看《街角咖啡店》G 版、桌面和手机 12 张定稿，重点对照《猫咪推箱子》和《口袋停车场》。内置 imagegen 生成原创透明图集，保留透明通道导出本目录 `train.webp`。封面取去程 33 向右走一步后底行的相邻三格，红旗尾车、绿车头及前方小鸡从左到右排布，弧线指明换头方向。用同一图集作画，去掉远处地形与界面，导出 `cover.webp` 640×450。底边约 3% 各通道中位数为 252、242、223，卡色 `#fcf2df`。实机大厅临时联调的 1440、390、320 宽度下封面分别约 308×187、174×138、139×104。与相邻定稿并排复看，两端完整，纸色平顺。原始封面构图保存在仓库外 QA 目录的 `cover-original.png`。

<details>
<summary>图集生成提示原文</summary>

Generate a single landscape 3:2 2D game sprite atlas on transparent background (alpha). Six separate adorable original hand-illustrated miniatures, in a precise 3-column × 2-row regular grid with invisible edges, no labels, no letters, no digits anywhere. Each icon centered in its own square, same bold scale occupying 80 percent of that square, ample transparent space between icons. Front-on, upright, simple nearly square silhouettes. The craftsmanship of an artisan Japanese children's picture book. Soft translucent warm watercolour washes, delicate coloured-pencil grain following the shapes, confident chestnut pencil outlines with natural variation, gentle shading around edges, tiny creamy glints, distinct readable silhouettes at very small size. No colored backgrounds, no ground, no track, no drop shadows or sticker outlines. 
ROW ONE LEFT: a friendly dark jade teal miniature locomotive seen directly from the front, rounded green body, cream windshield with two dark smiling eyes, tiny smiling mouth, bright red short chimney, golden headlight and red buffer, two little dark wheels. Readably a lively green steam train engine.
ROW ONE CENTER: a matching little empty cinnamon-orange caboose seen squarely from the side, rounded boxy carriage, a prominent single triangular vermilion RED pennant waving on a short pole on its roof is its distinctive symbol, two little dark wheels with brass hubs below. No face or chick.
ROW ONE RIGHT: a matching honey-orange open train wagon seen squarely from the side with two little dark wheels. A fluffy round lemon yellow baby chick passenger with a tuft and orange beak, blushing pink cheeks, tiny black eyes and happy expression pokes its head and little wings over the top of the wagon, riding in it. No flag.
ROW TWO LEFT: a fluffy round lemon yellow baby chick standing upright with two downy swept head tufts and tiny feet, rosy cheeks, little orange beak, small dark eyes, looking excited to board the train, waving one wing. It has a tiny brick-red crossbody satchel. No cart or hat. 
ROW TWO CENTER: a warm golden yellow miniature railway station building, golden curved gable roof, small white round analog clock at the top and dark open arched entrance below, tiny red flag. No text.
ROW TWO RIGHT: one simple chunky, angular grayish taupe boulder seen slightly from above, a very small patch of sage moss. Low contrast, as a background blocking tile.
Keep EACH of the six ALONE in their respective cell with generous clear alpha gaps. The six should look very appealing as a coherent set of handcrafted physical toys illustrated in coloured pencil.

</details>

## 集成后复测

将紧凑竖屏的棋盘与提示区改为随可用高度分配。两个普通标签页分别完成第 1、2 关，再关掉旧页，刷新后两条路线分别为 7、8 步。

普通存档通过 [game-progress.js](../../assets/game-progress.js) 防止旧页面在后台或退出时写回过期快照。沿用原存档键和格式，随机开局仍使用临时存储。当前入口的启动脚本计数为 7。大厅已统一登记，见[本批评分](../../docs/game-rating-reports/collection-396.md)。

Windows 无头 Chrome 另测中、德两种语言各 23 个视口的首屏与转屏、Esc 暂停与恢复、两个普通标签页先后关闭及 4 种损坏存档的启动与帮助。触控由浏览器模拟，未使用实体手机。

## 第三轮体验复测

修复按住 Esc 会把暂停窗口关掉的问题。玩法说明改为单独滚动，小屏底部始终看得到“继续”。两册 96 关共回放 1,640 步，再测换头、死路、回退、转屏和续玩。

Windows Chrome 模拟安全区。首屏检查 8 种尺寸与中、德、法、巴西葡萄牙语。用测试存档进入后段关卡，另查德、日、英、巴西葡萄牙语的 4 种尺寸与帮助窗口。长按 Esc 只暂停一次，松开再按可关闭。触控及安全边距为浏览器模拟，未在实体手机验证。
