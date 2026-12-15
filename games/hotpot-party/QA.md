# 火锅争夺战 · 第四辑 04

2026-12-16，Codex 独立开发自验，版本 1.0，工作区基线 `13e98809bfa7ad4eb19cfd03239237920e6338e2`。本游戏为未提交新增。针对短局休闲和同屏对战玩家。按 [v2.2 规则](../../docs/game-rating-rules.md) 留九维证据，声音排除，分数与正式登记交由集成会话处理。未提交、部署或更改共享清单。

[游戏入口](index.html) · [清单对象](catalog-entry.json) · [构建 SHA-256](../../../.qa/hotpot-party/build.txt) · [本机测试目录](../../../.qa/hotpot-party/) · [结构与链接核验](../../../.qa/hotpot-party/verify.json)

## 操作与复现

1. 单人控制红围巾小猫 P1，对手是预判熟度、偏爱自己口味的小兔，挑高分食物的小熊和抢快、偶尔烫嘴的小鸭。双人时 P2 接管小兔。开局左侧鱼丸带绿勾，立即按住小猫拖到鱼丸中心松开可得 7 分。食材可以直接点取。
2. 双人触控从画面左、右半边分别起手，各管一双筷子，两人都可跨过中线。松开时按筷尖判定。鼠标始终操作 P1。两人共用键盘时 P1 用 WASD 和空格，P2 用方向键和 Enter。Esc 暂停或返回，问号查看说明，切出会暂停。中途重开会从第一锅再来。
3. 肉卷、丸子、青菜依次需 1.85、2.70、1.15 秒，熟后可夹 2.15、2.85、1.65 秒。绿勾与倒计时绿圈同现，正好分别 +5、+7、+4，爱心偏好另 +3。连吃三口熟食额外 +4，可重复，夹空或被抢不打断，吃错打断。浅圈未满 −2，深色叉号 −3，辣椒 −6。吃到后同一座位收筷 0.54 秒，玩家分数条显示恢复。分数可为负数。
4. 30 秒限时挑战比单锅。三轮赛每锅 20 秒，逐锅轮换偏好，第二锅火力 1.36 倍、偏好另 +6，第三锅反向加快。限时与第三锅最后 6 秒正分翻倍。中途结算以当锅排位，第二锅下方另列累计，最终按三锅总分，最高同分并列。无锁关和付费门槛。
5. 同一食材首个请求起约 50 毫秒内汇总，按各自松开时的距离和熟度结算，最近者独得。差距在汤面半径的 0.8% 以内视作等距，首局优先席在玩家间随机，等距后按座位轮换。对手也走同一队列。无人在同次结算重复吃到，结束前已提交的请求会结清。
6. `boopland:hotpot-party:1` 保存四种组合各自的最高正分，双人取人类玩家较高值。仅完成整场时更新，不保存半局或跨刷新续局。禁用存储时可在本页继续。纯静态，支持 file 和 HTTP；无音乐、无自定义上报。

## 验收环境与复跑

Windows NT 10.0.26300，i7-13700KF，Chrome 158.0.8127.108 无头，Node 24.15.0，Playwright Core 1.66.0。测试依赖相邻 `../p4art/node_modules` 的 Playwright Core、Sharp，静态服务限回环随机端口。正式游戏无运行依赖。以下均为浏览器自动化、模拟触摸、图像检查或逻辑测试，未声称人工试玩或实体手机测试。

```powershell
Set-Location D:/boopland/.qa/hotpot-party
node verify.cjs
node look.cjs
node first.cjs
node visible.cjs
node visible.cjs touch
node solo-series.cjs
node contest.cjs
node matches.cjs
node matches.cjs touch
node draw-match.cjs
node penalties.cjs
node edges.cjs
node matrix.cjs
node lobby.cjs
node physics.cjs
node stress.cjs
```

每次正常开局随机，重跑会覆盖本机同名证据。数值、争抢发起顺序、是否达到平分目标可能变动。测试分层如下。

### 正常 UI 输入

- [首次尝试](../../../.qa/hotpot-party/first.cjs) 从 file 直开中文，1280 × 720。使用开场提示，从 (286,455) 拖到 (482,323) 得 7 分。暂停 1 秒，逐项比较时间、位置、熟度与分数均冻结。继续后不再进食，自然超时以 7 对 170、169、138 落败。点重试后四人归零。该脚本只在输入后观测状态，种子 1435314697。[瞄准](../../../.qa/hotpot-party/first-aim.png) · [入嘴](../../../.qa/hotpot-party/first-bite.png) · [暂停](../../../.qa/hotpot-party/first-pause.png) · [败局](../../../.qa/hotpot-party/first-loss.png) · [日志](../../../.qa/hotpot-party/first.json)
- [可见画面识别](../../../.qa/hotpot-party/visible.cjs) 仅用截图中的绿色勾章定位食材，读取可见的结算与计时文字。无游戏变量读取、改钟或注入。单人 file 鼠标 37 次拖动，34 口熟菜，300 分胜，约 31.0 秒含启动；双人 HTTP 390 × 844 发送 34 组真实浏览器双触点序列，301、296、120、59，约 31.1 秒含启动。两局均点重试回到 30 秒。[单人日志](../../../.qa/hotpot-party/visible.json) · [单人胜局](../../../.qa/hotpot-party/visibleWin.png) · [双指日志](../../../.qa/hotpot-party/fingers.json) · [双指实机](../../../.qa/hotpot-party/fingers3.png) · [双指胜局](../../../.qa/hotpot-party/fingersWin.png)
- [单人三轮脚本](../../../.qa/hotpot-party/solo-series.cjs) 用同一屏幕识别方法连过三锅，174 + 216 + 221 = 611，其他总分 272、265、141。74 次鼠标拖动。此组测试不读取随机种子。[逐锅记录](../../../.qa/hotpot-party/series.json) · [总分](../../../.qa/hotpot-party/seriesWin.png)

### 读取运行状态辅助瞄准，输入仍走浏览器，不改局面或时钟

- [双指争抢](../../../.qa/hotpot-party/contest.cjs) 通过 [CDP 操作](../../../.qa/hotpot-party/hands.cjs) 同次发送两个不同 ID 的触点，含 touchStart、touchMove、touchEnd。390 × 844，DPR 2。第一对从左右跨区夹肉卷和丸子，分别 +8 和 +7。随后四次争同一块，P2 更近、P1 更近、等距、再次等距，实际归属依次为 P2、P1、P1、P2。落后方显示被抢且分数不变，原食材消失。取消和持筷旋转到 844 × 390 后无悬挂指针，暂停 800 毫秒快照相同，恢复后推进。[日志](../../../.qa/hotpot-party/contest.json) · [交叉](../../../.qa/hotpot-party/cross.png) · [争同一块](../../../.qa/hotpot-party/contest.png)
- [追平脚本](../../../.qa/hotpot-party/draw-match.cjs) 根据当前分差选择给两人夹哪些菜，达到目标后停手等自然超时。种子 1320689131，17.87 秒时两人各 195，结束时对手 141 和 92。实际并列第一，双星标出，无注入分数。[平局日志](../../../.qa/hotpot-party/draw-match.json) · [平局截图](../../../.qa/hotpot-party/draw-match.png)
- [完整对局](../../../.qa/hotpot-party/matches.cjs) 优先挑偏好或正熟食材。单人鼠标种子 3090743378，366 胜，刷新回读 366。双指三轮种子依次 2069535615、384806071、1536509100，P1 为 218、327、274，P2 为 203、266、308。总分 819、777、175、144。第三锅 P2 反超当锅，P1 仍赢总分。约 60.98 秒含锅间点击，重试归零，刷新切回双人三轮显示 819。[鼠标](../../../.qa/hotpot-party/mouse.json) · [双人](../../../.qa/hotpot-party/touch.json) · [第二锅](../../../.qa/hotpot-party/touch-end1.png) · [第三锅](../../../.qa/hotpot-party/touch-end2.png)
- [负分脚本](../../../.qa/hotpot-party/penalties.cjs) 实际鼠标依次夹辣椒、未熟和过熟，得到 −6、−2、−3。[日志](../../../.qa/hotpot-party/penalties.json) · [辣](../../../.qa/hotpot-party/hot.png) · [未熟](../../../.qa/hotpot-party/raw.png) · [过熟](../../../.qa/hotpot-party/burnt.png)

### 专项检查、故障注入与逻辑模拟

- [边界脚本](../../../.qa/hotpot-party/edges.cjs) 中键盘测试用真实按键，P1 向左上、P2 向右，同时空格和 Enter 各得 7 和 5。Esc 暂停、恢复。暂停时通过公共接口轮切八语，同一快照不变。关闭 Chrome 无头焦点模拟后打开另一标签，原页实际进入暂停，语言随另一标签改为日语。该次无需走脚本中的合成 blur 兜底。另注入损坏 JSON、null、数组、混合无效值，仅保留合法的 88。模拟禁用存储和减少动态效果，仍取得 7 分。末帧专项直接设剩余 0.01 秒，第一个请求 +16，结束后再发请求仍为 16，队列清空。[记录](../../../.qa/hotpot-party/edges.json) · [键盘](../../../.qa/hotpot-party/keyboard.png) · [禁用存储](../../../.qa/hotpot-party/private.png)
- [布局矩阵](../../../.qa/hotpot-party/matrix.cjs) 遍历 320×568、360×640、390×844、568×320、844×390、768×1024、1024×768、1280×720、1920×1080 与 zh-CN、en、ja、ko、fr、de、es、pt-BR 的全部 72 种组合。每组检查开始、帮助、游玩、暂停、最后 6 秒、平局共 6 个状态。后两项注入时间与分数，前四项点实际控件。页面溢出、控件中心遮挡、横向挤出、标题和返回链接异常均为 0。长帮助与短横屏结算内容允许弹层内滚动，操作栏固定。八语各 49 个非空键。开发会话复核了中文、英文语义，其余以覆盖和布局为主，无母语审校。[432 个状态](../../../.qa/hotpot-party/matrix.json) · [德语小屏](../../../.qa/hotpot-party/m0deentry.png) · [帮助](../../../.qa/hotpot-party/m0dehelp.png) · [横屏平局](../../../.qa/hotpot-party/m3detie.png)
- [大厅与加载](../../../.qa/hotpot-party/lobby.cjs) 仅在 Chrome 内拦截清单响应追加本条，未写入共享文件。真实 games.html 搜索标题，从 HTML 延迟 0%、图片延迟 85% 分别中途返回。再故障注入中断 pot.webp，点重试到 30 秒。开局后从暂停页返回、浏览器后退重进和前进恢复列表，搜索保持，清单共拉取一次。另测 file 日语和 HTTP 法语直进返回。回环与 file 未发统计请求。单结果只有一页，不能据此认定多页滚动还原通过。正式清单、子目录部署和线上统计待集成人核验。[日志](../../../.qa/hotpot-party/lobby.json) · [85%](../../../.qa/hotpot-party/image-loading.png) · [失败](../../../.qa/hotpot-party/fail.png)
- [规则模拟](../../../.qa/hotpot-party/physics.cjs) Node VM 独立加载同一引擎。13 个计分和争抢分支，另含平分与负分比较。种子 1–36，限时及三锅各用三种策略，432 场。每 2 秒找第一份熟菜的独胜次数为 13、16、18、0，每 1.14 秒同策略为 36、36、36、35，同速优先高价值均为 36。说明各锅有可胜路径，第三锅对慢速操作较严。仅为理想策略取样，不能推算玩家胜率。[数据](../../../.qa/hotpot-party/physics.json)
- [性能测试](../../../.qa/hotpot-party/stress.cjs) 独立运行，1920 × 1080，HTTP 到加载完成约 400 毫秒，连续暂停重开 15 次，再自然跑完一局。约 29.99 秒统计 4317 次 requestAnimationFrame 回调，约 144 次/秒，中位间隔 6.9 毫秒，P95 7.0 毫秒，最大 7.2 毫秒，超过 50 毫秒为 0。仅表明该次桌面回调节奏，非实体设备呈现帧率。引擎按 60 Hz 固定步长运行。资源无 HTTP 错误，未观察到脚本异常。[原始时间戳](../../../.qa/hotpot-party/stress.json)

## 九维观察

| 维度 | 直接观察与不足 |
| --- | --- |
| D1 核心玩法 | [双人实战](../../../.qa/hotpot-party/fingers.json) 同锅 301 比 296，偏好、出筷时机和失误能改变名次。快速点击亦有效，追求效率时拖动未必占优。 |
| D2 操作反馈 | [争抢](../../../.qa/hotpot-party/contest.json) 跨区不换手，近端得菜、等距轮换、拿空和负分反馈明确。小屏同点争抢时两双筷尖和手指容易重叠。 |
| D3 规则表达 | [开场](../../../.qa/hotpot-party/menu2.png) 绿勾与筷子提示能完成第一口。圈耗尽、连吃中断和优先规则要读帮助。开发者熟悉规则，无独立新手访谈。 |
| D4 公平与平衡 | [自然平局](../../../.qa/hotpot-party/draw-match.png) 与 [策略模拟](../../../.qa/hotpot-party/physics.json) 支持同分和可胜性。偏好食物价值不同，短局存在局面差异，未做长期人群平衡分析。 |
| D5 流程完成 | [单人三锅](../../../.qa/hotpot-party/series.json)、[双人三锅](../../../.qa/hotpot-party/touch.json) 和 [失败重试](../../../.qa/hotpot-party/first.json) 走通。退出本局后不续局。 |
| D6 持续体验 | [第二锅](../../../.qa/hotpot-party/touch-play1-0.png) 提高火力和偏好回报，[第三锅](../../../.qa/hotpot-party/touch-play2-1.png) 反向与翻倍造成追分机会。三锅后以同屏对抗和破纪录为主。 |
| D7 美术 | [开始](../../../.qa/hotpot-party/menu7.png)、[反馈](../../../.qa/hotpot-party/hot.png)、[结算](../../../.qa/hotpot-party/touch-end2.png) 保持水彩角色、围巾、锅与食材轮廓。冒分会短时盖住部分嘴部，方便读数但削弱表情。 |
| D9 稳定性 | [连续重试](../../../.qa/hotpot-party/stress.json)、[坏档](../../../.qa/hotpot-party/edges.json) 和 [加载故障](../../../.qa/hotpot-party/lobby.json) 已测。没有长时间低端设备压力数据。 |
| D10 适配 | [矩阵](../../../.qa/hotpot-party/matrix.json) 和 [同时键盘](../../../.qa/hotpot-party/keyboard.png) 覆盖输入与翻译。短横屏操作目标较小，未验证实体设备安全区、读屏器、浏览器缩放或 Safari、Firefox。 |

## 美术及复核

内置 image_gen 原创制作 [角色表](friends.webp)、[汤锅](pot.webp)、[食材](bites.webp)、[独立透明封面](cover-play.webp)。[最终提示词与切片脚本](../../../.qa/hotpot-party/art-prompts.md)。封面 640 × 470，透明边缘下使用大厅纸色 #fcf2df。[同排对照](../../../.qa/hotpot-party/covers.png) · 实际大厅临时登记卡 [1440](../../../.qa/hotpot-party/card-1440.png)、[390](../../../.qa/hotpot-party/card-390.png)、[320](../../../.qa/hotpot-party/card-320.png)。小卡仍能看清两双筷子夹一片肉卷。

测试发现并修复开局辣椒在头 0.12 秒被误判为刚补入的食材，已覆盖引擎边界与实际负分。原先读取存档时脚本仅等到入口按钮存在，会在图片解码前读到空白；改为等待加载完成，再测鼠标和触控存档均通过。尚未进行真人双指手感、低端机和多浏览器验证。建议后续优先用实体短横屏复核触点遮挡、键盘布局差异及第三锅难度。
