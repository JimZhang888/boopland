# 牧羊犬出动 · 开发与验收

2026-12-15，Codex 第 01 独立会话自测。基于 614136e43fc6fc9cde13861c812435e0f378de8e，游戏整体为未提交新增文件。[构建校验值](../../../.qa/meadow-herder/build.txt) · [入口](index.html) · [清单建议](catalog-entry.json) · [本地测试目录](../../../.qa/meadow-herder/)。按 v2.2 留证，评分、真实大厅登记和发布由主会话处理。

## 操作

- 从第一关直接玩。按住鼠标或手指慢慢上滑，让红领巾牧羊犬跟在羊后面。点空地也能跑到指定位置，松开后跑完这段路。羊往左偏就先绕到左侧挡一下。追太紧，羊头上冒出红色短线，先拉开距离让羊群聚拢。狗身边的虚线圈是判断距离的参考。
- 看绿色箭头和圈口木牌。单圈接纳全群，双圈按羊毛颜色分开。羊身体中心通过对应圈口才计一次，进去后会在圈里坐下。河只能从木桥过，狗会沿可通行的最短折线路径绕栏。黑羊戴金铃，更容易受惊，也更容易落单。
- 点关名可任选 12 个牧场。计时从第一次操作牧场开始，时限内完成至少一星，界面列出三档门槛。星级按物理步数判定，时间向上取到十分之一秒显示。练习无时限、无星、不改纪录。切换模式重开本关，局中切换先确认。重试按钮立即重开。暂停、帮助与选关冻结时间。键盘可用 Tab 聚焦牧场、方向键移动、Esc 暂停。
- 本地键 `boopland:meadow-herder:1` 记录每关最短步数、关卡、模式和进行中快照。每三秒、暂停、切出或离开保存。刷新恢复到暂停状态，取消原触点和未跑完的路线。结算后重开回到同一关准备状态。坏档忽略不合法的数字或整份局面。禁用存储时弹窗提示，仍可在本页游玩。没有跨设备同步。

## 浏览器通关记录

Windows NT 10.0.26300，i7-13700KF，Chrome 158.0.8127.108 无头，Node 24.15.0，Playwright Core 1.66.0。所有脚本从 `D:/boopland/.qa/meadow-herder` 运行，依赖已有的 `../p4art/node_modules` 和本机 Chrome。测试服务器仅监听回环地址。运行游戏本身不需要任何安装。

[公共测试入口](../../../.qa/meadow-herder/base.cjs) · [连续通关脚本](../../../.qa/meadow-herder/play.cjs) · [选点策略](../../../.qa/meadow-herder/pilot.cjs)。执行 `node play.cjs mouse` 和 `node play.cjs touch`。前者用 file 直开、1280×720、Playwright 鼠标按下与移动，后者用回环 HTTP 子目录、390×844、CDP 模拟单指按下和移动。每关从自然开局开始，结算点下一关，连续走完 12 关。脚本读取犬、羊和障碍物数据，每约 120 毫秒调整落点，未改盘面、时钟、存档或结算。两次完整测试均取得 36 颗星。实测秒数由对应日志的固定步数除以 60 后保留两位，下表为最后一次全流程复测。自动选点不代表新手用时，重跑时受实际输入派发时刻影响。

| 关 | 重点 | 羊 | 三星 / 限时（秒） | [鼠标](../../../.qa/meadow-herder/mouse.log) | [触摸模拟](../../../.qa/meadow-herder/touch.log) |
|---|---|---:|---:|---:|---:|
| 01 初次放牧 | 缓推整群 | 3 | 10 / 40 | 3.08 | 3.07 |
| 02 斜坡 | 斜向拦截 | 4 | 16 / 55 | 4.15 | 4.12 |
| 03 两小群 | 先聚拢或分批送 | 5 | 22 / 65 | 7.48 | 7.30 |
| 04 铃铛声 | 绕栏与黑羊 | 4 | 25 / 75 | 3.75 | 3.73 |
| 05 浅水桥 | 对准桥头 | 5 | 27 / 80 | 4.33 | 4.32 |
| 06 往南走 | 穿过栏间缺口后左转 | 5 | 34 / 100 | 16.28 | 16.27 |
| 07 分羊圈 | 黑白分圈 | 5 | 29 / 85 | 7.62 | 7.55 |
| 08 河湾 | 先向左过桥，再横赶 | 5 | 37 / 105 | 29.48 | 23.57 |
| 09 交错小径 | 两群交换方向 | 6 | 42 / 110 | 21.50 | 21.92 |
| 10 双桥 | 两路南下 | 6 | 45 / 115 | 10.67 | 10.57 |
| 11 南北两家 | 在同一缺口双向穿行 | 6 | 49 / 125 | 10.53 | 12.05 |
| 12 最后一渡 | 过桥再分色 | 7 | 56 / 140 | 30.82 | 30.28 |

- [鼠标逐点轨迹](../../../.qa/meadow-herder/mouse-runs.json) · [触摸逐点轨迹](../../../.qa/meadow-herder/tap-runs.json)。log 各行依次为本关步数、屏幕 x、屏幕 y、当前目标羊编号和已入栏数。截图包括[起步](../../../.qa/meadow-herder/phone.png)、[实机上滑](../../../.qa/meadow-herder/moving.png)、[第六关](../../../.qa/meadow-herder/mouse6.png)、[桥头](../../../.qa/meadow-herder/tap8.png)、[末关](../../../.qa/meadow-herder/mouse12.png)、[末关结算](../../../.qa/meadow-herder/tap12win.png)和[纪录总览](../../../.qa/meadow-herder/tap-stars.png)。
- [首关固定手势](../../../.qa/meadow-herder/look.cjs) 从牧场宽度 50%、高度 82% 处按下，每 183 毫秒沿中线向上移动约 3.7% 画布高度，共 12 段，[自然入栏](../../../.qa/meadow-herder/played.png)。这组只读画布外框。开发者了解规则，未安排陌生玩家盲测。
- 鼠标连续 162.897 秒，触屏连续 157.177 秒，采集浏览器 requestAnimationFrame 间隔分别 23357 和 22567 个。两次中位数约 6.9 ms，P95 约 7 ms，各有一次超过 100 ms，最大 354.1 和 243 ms。采样含截图、重绘地图、弹层，未定位孤立长帧原因。游戏按 60 Hz 模拟，渲染可跳过过密回调。这些数据不能换算成实机手机帧率。

## 专项复核

| 范围和重跑命令 | 方法与观测 |
|---|---|
| [node lifecycle.cjs](../../../.qa/meadow-herder/lifecycle.cjs) | [两种输入记录](../../../.qa/meadow-herder/lifecycle.log)。鼠标及触摸分别在首关跑向左下，暂停核对时间不变、刷新续玩，手机从 320×568 切到 568×320。均在第 2400 步[超时](../../../.qa/meadow-herder/mobilefail.png)，点重试后选中线 (310,394) 在第 294 步[成功](../../../.qa/meadow-herder/mobileretry.png)。切模式、取消、回大厅、后退、练习过关，计时成绩保留。 |
| [node recover.cjs](../../../.qa/meadow-herder/recover.cjs) | 第七关 3/5 时暂停、刷新，逐只比对坐标、速度和入栏状态。第一关练习超过 40 秒，暂停再刷新，继续至[49.9 秒过关](../../../.qa/meadow-herder/longwin.png)。[结果](../../../.qa/meadow-herder/recover.log) · [分圈恢复](../../../.qa/meadow-herder/part.png) · [超时限练习](../../../.qa/meadow-herder/long.png)。 |
| [node matrix.cjs](../../../.qa/meadow-herder/matrix.cjs) | 320×568、360×640、390×844、568×320、844×390、768×1024、1024×768、1280×720、1920×1080，分别切 zh-CN、en、ja、ko、fr、de、es、pt-BR。开局、帮助、暂停、选关、游玩、模式确认、练习、成功、失败共 648 组，检查文档和弹层尺寸、控件边界与重叠、标题及返回路径。成功和失败通过注入结算字段快速检查长译文，另有上面的自然流程。[复测无溢出](../../../.qa/meadow-herder/matrix.log) · [逐项结果与动态文本](../../../.qa/meadow-herder/matrix.json) · [德语选关](../../../.qa/meadow-herder/ui-320-de-fields.png) · [葡语失败](../../../.qa/meadow-herder/ui-568-pt-BR-lost.png)。 |
| [node robust.cjs](../../../.qa/meadow-herder/robust.cjs) | [复测日志](../../../.qa/meadow-herder/faults.log)。第二触点未抢控制，触摸取消清除路线。另一同源页通过公共 API 依次切换八语言，暂停步数不变，标题、牧场名、暂停框和链接跟随。模拟 hidden 事件，测试 Esc、方向键、刷新和 35 次重开。注入非法 JSON、null、越界纪录、残缺快照及[存储抛错](../../../.qa/meadow-herder/blocked.png)，均能开玩。 |
| [node edge.cjs](../../../.qa/meadow-herder/edge.cjs) | [引擎与注入检查](../../../.qa/meadow-herder/edge.log)。固定种子 6815，随机边缘和越界目标、无效坐标、两种模式和每 6/9/12/15 步选点的 96 局均有覆盖，96 局均成功。抽出单羊放在边界或障碍扩张角点，140 个可达样本均能在 30 模拟秒内入栏。合计 328696 步，每步检查入栏守恒、中心路径穿越、障碍侵入、边界和错圈，未见违规。另直接设定时间验证星级边界。 |
| [node extra.cjs](../../../.qa/meadow-herder/extra.cjs) | [额外测试](../../../.qa/meadow-herder/extra.log)。第 2、4、6 关各有一个被栏封住的外侧角点，无法从场内进入，不计入可达样本。点击时改道至栏前。末关练习让狗在场底来回跑 432000 步，即两小时模拟时间，逐步断言羊的位置有效。校验所有起点、八语言各 37 个键和清单译名。 |
| [node lobby.cjs](../../../.qa/meadow-herder/lobby.cjs) | 仅在测试 HTTP 响应的清单副本中插入条目，与猫咪推箱子相邻。入口等待、paint.js 等待、游玩后返回均保持大厅请求计数 1。阻塞 game.js 时[进度 68%](../../../.qa/meadow-herder/slow.png)，人为中断 flock.webp 后[显示重试](../../../.qa/meadow-herder/failure.png)，重载恢复，继续再返回德语大厅。[日志](../../../.qa/meadow-herder/lobby.log) 中两次取消和一次图片失败均为预设。启动脚本计 5 个，角色解码交给 waitFor，统计脚本一次。 |

## 修复与九维观察

1. **D1 玩法。** 同一首局直点 (310,390) 在 274 步收齐，冲到 (310,170) 则 600 步后仍为零，[对照](../../../.qa/meadow-herder/edge.log)。距离和站位有效。熟练后前几关可以用少数点击完成。
2. **D2 手感。** 可拖、可点、可沿栏绕行。羊受惊有短线和文字，入栏更新木牌。最后入栏动画的短暂窗口里打开其他弹层可能漏看结算，已令其优先展示结果。最后一次全流程后仅改了这项弹层优先级，[三次自然通关分别点暂停、帮助、切模式](../../../.qa/meadow-herder/end.cjs) 均[显示结算](../../../.qa/meadow-herder/end.log)，并重跑布局和首关手势。犬冲入羊群时会和羊的图形短暂重叠。
3. **D3 引导。** 开局虚线指向羊群后侧，按关引入黑羊、过桥和分圈。提示只显示当前重点，复合关可翻阅[帮助](../../../.qa/meadow-herder/help.png)。虚线圈供估距，实际反应还受遮挡和性格影响。
4. **D4 公平性。** 第 10 关最初犬起点与中栏扩张范围重叠，已移到左侧。按障碍物扩张半径分别限制犬羊位置，对过窄死角封栏并测试。所有关有三星路线，第 8 关转弯比相邻关慢，仍需真人测试门槛。
5. **D5 完整度。** 12 关双模式直接可选，成绩和进行中的局面可恢复。存档用一个浏览器本地槽位，多标签同时玩同一游戏可能覆盖。
6. **D6 深度。** 先并群再过桥或分批走、交叉换位、反向共用缺口提供不同处理方式。固定地图方便刷纪录，通关后没有随机新图或长期养成。
7. **D7 美术。** 犬和两色羊各有站立、伸腿、收腿和坐姿，桥板、笔触、河岸和圈口按碰撞布局绘制。修复纸纹相对路径后已重测。短横屏动物较小，近距追逐主要依靠轮廓和领巾辨别。[实机](../../../.qa/meadow-herder/short.png) · [独立封面](cover-play.webp)。
8. **D9 稳定。** 连续浏览器流程、压力模拟、恢复及故障降级见上。切出暂停，模拟单次补帧上限 200 ms，严重卡顿时游戏时间可能落后墙钟。没有发生已知穿栏或不可恢复死角，样本无法穷尽所有轨迹。
9. **D10 适配。** 初版 568×320 日语说明多出 7 px [内部滚动](../../../.qa/meadow-herder/matrix-first.log)，压缩图示和段距后[完整显示](../../../.qa/meadow-herder/ja-short.png)。中文和英语重点核对语义，其余语言检查覆盖、动态替换和排版，未做母语审校。画布有操作标签，未做读屏通关验证。

D8 按要求排除，全程无音频。未试实体手机、Safari、Firefox、低端机、操作系统后台回收、长期留存、线上统计或真实发布。真实大厅的清单合并、搜索、分页、字体子集和历史记录由主会话最终联调。

## 图稿

内置 imagegen 制作[透明角色图集](flock.webp)和[玩法封面](cover-play.webp)。[源角色 PNG](../../../.qa/meadow-herder/animals.png) · [源封面 PNG](../../../.qa/meadow-herder/cover.png) · [WebP 导出](../../../.qa/meadow-herder/export.cjs)。封面按手机裁切保留上下纸边，640×511，底部 13 行 RGB 中位数 253、241、220，使用 #fdf1dc。核对大厅 [308×187](../../../.qa/meadow-herder/lobby1440.png)、[174×138](../../../.qa/meadow-herder/lobby390.png)、[139×104](../../../.qa/meadow-herder/lobby320.png) 下犬、羊和入口均可辨认。

<details><summary>内置工具最终提示</summary>

角色图集，透明背景。

```text
A clean TRANSPARENT PNG sprite atlas, landscape 4 columns x 3 rows, exactly twelve separate painted game sprites, one animal centered in each equal cell, wide transparent padding, invisible grid. For a polished Chinese picture book herding game. Every animal is fully visible from head to feet to tail and faces RIGHT, slightly elevated three-quarter side view. Handmade delicate warm sepia colored pencil outlines and soft gouache watercolor fills with texture, luminous highlights, beautifully detailed yet clear tiny silhouettes. Cute round chibi proportions, shiny dark eyes, little peach cheek blush, soft tufts. No text, no symbols, no background, no ground or shadows.
ROW ONE: four poses of the same adorable young black and white border collie puppy with a bright vermilion red knotted bandana blowing back, fluffy white-tipped black tail, short legs, triangular ears, white forehead blaze. First standing alert, then running stretched forward, then running with legs tucked under, finally sitting happily looking at viewer tongue out.
ROW TWO: four poses of the same plump little ivory WHITE lamb, plump cloud of wool with scalloped edge and curly forelock, tiny warm tan ears and cream face, short brown hooves. First standing facing right, then running stretched, then running legs together, finally sitting happily facing viewer.
ROW THREE: same four poses of a round charcoal BLACK lamb with dark slate curly wool, dark gray face and pink inner ears, gold bell on a narrow golden collar. First standing facing right, then running stretched, then running legs together, finally sitting facing viewer.
Strict 4 by 3 regular grid, all twelve animal illustrations isolated. NO extra items.
```

封面，参考顺序为猫咪推箱子定稿、实机上滑截图和本作透明图集。

```text
Create a separate polished illustrated horizontal 3:2 game cover for a quiet paper game library. Use image 1 ONLY as style reference for the delicate colored pencil outlines, warm light ivory #fcf2df negative space and watercolor textures. Do not include its cat or boxes. Image 2 shows the actual gameplay, reference for action only: herding sheep to the pen opening. Image 3 is the design sheet: use the same adorable black and white young border collie, red tied scarf, and ivory lamb. NOT a sprite sheet. One unified storybook illustration.
Single clear playful action, seen slightly from above at a three quarter angle: on the lower LEFT the fluffy short-legged black and white puppy in a lively forward running stride, red bandana trailing, tongue just out, looking to the RIGHT at TWO plump curly ivory lambs bounding together toward an OPEN wooden sheep pen at upper RIGHT. The lead lamb is passing between two honey-colored timber gate posts, the second lamb is still just ahead of the dog. Clearly readable opening, no rail blocking the way; suggest the pen only with a few short wooden rails, pale straw in the pen. All three faces and paws carefully drawn, each animal its own clear silhouette. The puppy is the largest focal point. Tiny tufts of wool, subtle directional fur, soft short pencil contact shadows. Keep the group compact and comfortably within the center 76% of width and central 68% height, clean generous light buttercream paper margins all around. No landscape, no full field, no decorations, no UI, arrows, typography, numbers, symbols, border, no extra characters.
```

</details>
