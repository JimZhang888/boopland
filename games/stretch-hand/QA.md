# 小偷长长手 · 独立验收

2026-12-15，Codex 第 06 会话。工作起点 `1365947adb2efb960b67569267bc275d72a10132`，仅新增 `games/stretch-hand/`，未提交。[入口](index.html) · [清单对象](catalog-entry.json) · [交付构建 SHA256](../../../.qa/stretch-hand/build.txt) · [本机证据目录](../../../.qa/stretch-hand/)。按 v2.2 留九维观察，分数、真实清单合并及对外发布由主会话负责。无声音。

## 玩法

- 打开就能玩。拖动小浣熊的爪子，或依次点弯道。手臂会沿画出的路线伸长，松手可以分段接着画。碰饼干、绕回袖子或超过臂长上限会失败。圆环提示甜点宽度，红叉表示空手能过但回程会卡住。撤回去掉上一笔，重画清空本关。
- 碰到甜点再松手就沿原路收回。碰花能融化同花纹的薄荷饼干。轨道上的糖球只撞甜点，回程按住盘面等它过去，松开继续。撞球后能直接再收一次。打开提示可看示范路线，回程按住时还会预测直接放手后能否抵达起点。遇到没有全程直达时机的自选路线，可在途中分段等待。
- 取回得一星、途经金星加一星、臂长不超金刻度再加一星。右上显示本次臂长和极限。关号打开 24 关总览，可自由选关、重刷。不扣提示分，最高星数和最短距离分别记录，可以来自不同次通关。
- 本地键 `boopland:stretch-hand:1` 存关号、成绩、尚未拿到甜点的路线。读取时重放有效坐标；异常成绩、越界索引、过长或无法合法重放的路线降级。刷新后能继续画，撤回会把恢复的部分视作一笔。回程、失败或结算中刷新时从本关起点继续，不保留按住状态、回放时间或失败轨迹。切出、帮助、选关和暂停冻结回程。画布聚焦后方向键也可移动，空格在有糖球时等候，Esc 暂停。默认以触摸或鼠标为主。

## 复跑与范围

Windows NT 10.0.26300，Intel i7-13700KF，Chrome 158.0.8127.108 无头，Node 24.15.0，Playwright Core 1.66.0。脚本在项目旁的本机证据目录，依赖现有 `../p4art/node_modules` 和本机 Chrome。游戏本身无需安装。以下命令在 PowerShell 中依次执行，测试服务器只监听回环地址。

```powershell
Set-Location D:/boopland/.qa/stretch-hand
node first.cjs
node check.cjs
node collide.cjs > collide.log
node rules.cjs > rules.log
node play.cjs mouse
node play.cjs touch
node crash.cjs > crash.log
node rapid.cjs > rapid.log
node robust.cjs > robust.log
node matrix.cjs > matrix.log
node late.cjs > late.log
node lobby.cjs > lobby.log
node gallery.cjs
```

### 浏览器输入

[启动和 HTTP 服务](../../../.qa/stretch-hand/base.cjs)。[固定手势](../../../.qa/stretch-hand/first.cjs) 在 390×844 以鼠标从 (103,548) 按下，经过 (136,327)、(254,313)，在 (294,309) 松开，完成三星首关。该次只凭画面定点。开发者知道规则，未做陌生玩家盲测。[开局](../../../.qa/stretch-hand/opening.png) · [伸手](../../../.qa/stretch-hand/reach.png) · [到手](../../../.qa/stretch-hand/got.png) · [回程](../../../.qa/stretch-hand/return.png) · [结算](../../../.qa/stretch-hand/won.png) · [帮助](../../../.qa/stretch-hand/help.png)。

[全程脚本](../../../.qa/stretch-hand/play.cjs) 分别用 file 直开 1280×720 的 Playwright 鼠标、HTTP 子目录 390×844 的 CDP 单指模拟。读取同版本关卡示范点，每段发五个移动事件，沿途持续按下；有糖球时点提示、按住等到页面显示勾号再等约 95 ms 松手。每关点下一关，从空存档连续跑完。没有注入关卡、成绩、时钟或胜负。选点和等候使用了提示，时间和成功率不能视为人类玩家数据。

[鼠标逐关记录](../../../.qa/stretch-hand/mouse.log) · [触摸逐关记录](../../../.qa/stretch-hand/touch.log) · [鼠标采样](../../../.qa/stretch-hand/mouse.json) · [触摸采样](../../../.qa/stretch-hand/touch.json) · [关卡汇总](../../../.qa/stretch-hand/coverage.json)。开局、回程、结算截图依次按 `touchlevelN.png`、`touchreturnN.png`、`touchresultN.png` 命名，鼠标对应前缀为 `mouse`，N 从 1 到 24。

鼠标和触屏各连续完成 24 关、各得 72 星。记录浏览器 requestAnimationFrame 的相邻回调间隔。鼠标共 151.964 秒、21,830 个间隔，触摸共 150.540 秒、21,595 个间隔，中位均约 6.9 ms，P95 均约 7 ms，最长分别 83.3 和 97.2 ms。最终两轮没有超过 100 ms 的间隔。此前并行复测时[鼠标](../../../.qa/stretch-hand/mouse-pre-final.log)和[触屏](../../../.qa/stretch-hand/touch-pre-final.log)曾分别有 3 和 2 次超过 100 ms，未定位长帧具体原因。回调间隔并非每帧重绘时间，静止画面会主动降频。

[逐关反例生成](../../../.qa/stretch-hand/collide.cjs) 在示范路线中插入或替换转角，挑出可空手到达、回程会撞固定饼干的路线。[24 条坐标](../../../.qa/stretch-hand/unsafe.json) 交给 [浏览器逐点触摸](../../../.qa/stretch-hand/crash.cjs)，通过选关进入 1 至 24，每关均显示“甜点卡住了”，重试后长度复位。另在第 14 关直接收回撞球，再用原路线按住、提示放手后赢得三星。[实测日志](../../../.qa/stretch-hand/crash.log) · [第 7 关](../../../.qa/stretch-hand/blocked7.png) · [末关卡住](../../../.qa/stretch-hand/blocked24.png) · [撞球](../../../.qa/stretch-hand/candy.png) · [原路重试](../../../.qa/stretch-hand/pull.png)。

[操作和容错脚本](../../../.qa/stretch-hand/robust.cjs) 及 [日志](../../../.qa/stretch-hand/robust.log) 记录两种输入。一次移动从 (101,380) 到 (382,142) 被第一块饼干截住，另测打结、过长。绕到 (52,105) 再取蛋糕，用了 510 单位，只得一星。回程暂停一秒两张屏幕字节相同，继续并结算。再从星星处刷新，已画 240 单位保持，完成后纪录换成三星和 387 单位。触摸额外测双指、取消、320×568 转 568×320、另一同源标签通过公共 API 切换八语言，已画长度均不变。两端各重画 30 次，实际点击返回大厅再后退，成绩保留。[高速碰墙](../../../.qa/stretch-hand/t-wall.png) · [打结](../../../.qa/stretch-hand/t-knot.png) · [臂长用尽](../../../.qa/stretch-hand/t-long.png) · [暂停](../../../.qa/stretch-hand/t-paused.png) · [一星](../../../.qa/stretch-hand/t-one.png) · [续画](../../../.qa/stretch-hand/t-restore.png) · [转屏](../../../.qa/stretch-hand/t-rotate.png)。

### 引擎模拟与注入

[引擎](board.js) 在 400×480 坐标中计算，横屏等比换轴，逻辑距离不变。空手半径 7、回程半径 20。用线段与扩张后的圆角矩形求首个接触，旧袖段在自身局部坐标中检测。糖球按正弦往复，甜点速度 144，回程沿折点拆段，每段最多 1/120 秒，做相对运动扫掠。提示在当前、等 120 ms、等 240 ms 三个时刻模拟剩余全程，三次都通过才给松手信号。属于离散采样，不能保证任意延迟下都安全。

- [固定种子脚本](../../../.qa/stretch-hand/rules.cjs) · [日志](../../../.qa/stretch-hand/rules.log)。每关都能三星回到起点，并复现回程碰撞。后 12 关各测 80 个不同初始等待值，步长 0.05 秒，分别都有成功与撞球样本。用种子 20261215 对每个转角两轴分别施加 ±5 范围的偏移，1,200 例中 1,181 例通过，19 例失败。后者包含路径和时序的共同影响，不能据此推断玩家难度。末关原地等候 7,200 模拟秒，再等 1.3 秒后成功取回。
- 同脚本对各块饼干施加共 37,200 个随机长短线段，两种半径交替，13,358 个有接触。以独立的点到内矩形距离公式、间隔不超过 0.5 单位复查首次命中前的样本与接触点，未发现漏判。该采样不能证明所有切线都准确。
- 故障注入只用于专项检查。模拟 document.hidden 事件后暂停，四组非法存档和一组禁用存储均能继续操作。[禁存提示](../../../.qa/stretch-hand/storage.png)。[大厅测试](../../../.qa/stretch-hand/lobby.cjs) 仅在回环服务器的清单响应中临时插入本作。拦截入口、拦截 paint.js、进入游戏后分别返回，大厅请求数仍为 1。阻塞 game.js 观察到 [68%](../../../.qa/stretch-hand/slow.png)，故意中断图集请求后 [显示重试](../../../.qa/stretch-hand/failure.png)，重载成功并返回德语大厅。[日志](../../../.qa/stretch-hand/lobby.log) 中两次取消和一次资源失败为预设。公共加载器计 5 个外部启动脚本，图集解码交给 waitFor，公共统计脚本一次。

### 适配与美术

- [矩阵脚本](../../../.qa/stretch-hand/matrix.cjs) · [布局明细](../../../.qa/stretch-hand/matrix.json) · [结果](../../../.qa/stretch-hand/matrix.log)。320×568、360×640、390×844、568×320、844×390、768×1024、1024×768、1280×720、1920×1080 分别覆盖 zh-CN、en、ja、ko、fr、de、es、pt-BR。鼠标操作并通过公共语言接口切换。开局、帮助、选关、暂停、失败、画线、携物、成功、末关提示共 648 组，检查文档和弹层尺寸、按钮越界与重叠、可访问名称及链接语言。[小竖屏](../../../.qa/stretch-hand/ui-320-de-opening.png) · [短横帮助](../../../.qa/stretch-hand/ui-568-fr-help.png) · [平板](../../../.qa/stretch-hand/ui-768-ko-last.png) · [桌面](../../../.qa/stretch-hand/ui-1920-en-win.png)。
- [补测脚本](../../../.qa/stretch-hand/late.cjs) · [数据](../../../.qa/stretch-hand/late.json) · [日志](../../../.qa/stretch-hand/late.log)。另测 320×568 和 568×320 的糖球关、撞球及窄路警告，48 组无布局异常。第 14 关按住等 [勾号](../../../.qa/stretch-hand/cue.png) 后松手，短横屏 [取回布丁](../../../.qa/stretch-hand/small14.png)，首关撤回危险转角再完成。检查各语言 40 个键和参数，重点校对中文与英文，其他六语检查覆盖、排版和动态替换，未做母语审校。
- 内置 imagegen 生成两套透明角色及甜点素材和独立封面。[提示全文](../../../.qa/stretch-hand/prompts.txt) · [角色原图](../../../.qa/stretch-hand/source.png) · [结算原图](../../../.qa/stretch-hand/win.png) · [封面原图](../../../.qa/stretch-hand/cover.png) · [等比导出脚本](../../../.qa/stretch-hand/export.cjs)。[图集](pastry.webp) 配合 [画布绘制](paint.js) 的袖子、爪子、饼干、糖球、盘子、星星与花钮。封面用首关伸手画面定动作，参照猫咪推箱子定稿的彩铅和暖纸。补纸边后 [WebP](cover-play.webp) 640×506，底部 13 行 RGB 中位色 #fdeed4。经临时大厅 [308×187](../../../.qa/stretch-hand/lobby1440.png)、[174×138](../../../.qa/stretch-hand/lobby390.png)、[139×104](../../../.qa/stretch-hand/lobby320.png) 与猫咪推箱子、商队远行对照，动作两端、拱起的袖子和饼干完整。

## 修复和九维观察

- **D1 核心玩法**　[一星绕路](../../../.qa/stretch-hand/t-one.png)和[三星短路](../../../.qa/stretch-hand/t-three.png)在同一关成立，选点既改变距离，也改变能否完整送回。前两关有简单折线解。
- **D2 操作反馈**　支持连续拖画、分段点按、撤回和原路再收。320×568 快速触摸撞墙后约 90 ms 加一次截图再点重试，曾出现按钮收到按下和抬起却缺少点击，[20 次中 19 次](../../../.qa/stretch-hand/rapid-before.log)。主控按钮改为单一触点在原控件内抬起才触发，并阻止重复的兼容点击。[专项脚本](../../../.qa/stretch-hand/rapid.cjs) [复测 20 次通过](../../../.qa/stretch-hand/rapid.log)。Esc 开暂停又立刻关闭的问题已阻止同次默认行为并复测。拖画时指尖会挡住局部，建议精细弯道用点按。
- **D3 引导**　第一关虚线直接示范，后续按需提示花钮、宽度和等待，失败显示轨迹与碰撞点。打开提示才会给出松手时机，复杂关仍需读[帮助](../../../.qa/stretch-hand/help.png)。提示是固定示范，无法为任意半条路径动态改道。
- **D4 难度与公平**　初测发现 3、5、9、20 等关卡示范线被挡、打结或过窄，部分轨道没有足够让路空间。重排转角和轨道，并为第 7 关补充开门后的固定障碍。第 13 关曾在勾号出现后约 0.1 秒松手仍[撞球](../../../.qa/stretch-hand/late13.png)，现增加预测余量并调相位。24 关都有三星解和失败样本。末关仅在 80 个固定初始等待值中通过 12 个，该实验只测一种画法，真人时机容错仍待观察。
- **D5 完成度**　[24 关](../../../.qa/stretch-hand/tour.png)自由选，能连续逐关推进至[末关结算](../../../.qa/stretch-hand/touchresult24.png)、[总览](../../../.qa/stretch-hand/touchcomplete.png)和重玩。刷新能续画但无法恢复回程，多标签同时玩会覆盖成绩。
- **D6 持续体验**　1–6 关绕行和通道，7–12 关加入融化障碍，13–18 关加入滚糖与停顿，19–24 关结合两种机关和多条轨道。可不摘星走近路，也可按自己的节奏争取三星。固定关卡和固定糖球起相便于练习，熟悉后没有随机新图。
- **D7 美术**　暖纸、彩铅毛发与针织条纹呼应，失手捂脸，拿回[草莓蛋糕](../../../.qa/stretch-hand/touchresult1.png)、[布丁](../../../.qa/stretch-hand/touchresult2.png)和[蓝莓慕斯](../../../.qa/stretch-hand/touchresult3.png)时分别展示对应食物。初版结算统一画蛋糕，已补图复测。举爪、用力、收获和失败是不同姿态，手臂按折线延伸，急弯偶有条纹压叠。
- **D9 稳定性**　连续实机自动化、坏档、重复重开和长时模拟见上。修正过公共纸纹的相对路径和主按钮背景对比度。单帧最多推进 0.1 秒，高负载下游戏时间可能落后墙钟。采样包含截图和切换关卡，不能推断低端手机帧率。
- **D10 适配与本地化**　横屏重排控制区和画板，保留已画路径。名称、帮助、按钮、动态结果、语言链接和可访问名称均有八语言。短横屏触控需要更精细，部分小屏选关按钮宽度略小于 44 px。未做全程键盘或读屏通关。

D8 按要求排除。未测实体手机、Safari、Firefox、刘海安全区、系统回收、极端文字放大、线上统计和真实玩家留存。未更改公共文件，正式大厅登记、字体子集、排序和海报留给主会话。
