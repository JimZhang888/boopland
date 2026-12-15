# 一笔画滑道 · 验收记录

2026-12-15，Codex 独立开发会话 03。基线 `614136e`，交付为未提交新目录 `games/hamster-track/`。验收版 SHA-256 前 12 位按 [关卡](levels.js) `8D62BF1E9596`、[物理](physics.js) `684F4C00CE72`、[交互](game.js) `999C814CAC7F`、[绘制](art.js) `9439182C47D5` 标识。参考 v2.2 整理九维观察。大厅登记、线上发布与正式评分由集成人处理。

## 操作和约定

- 打开 [游戏](index.html) 即玩。鼠标或单指从车前绿点向右画，向左退笔可以擦除并回墨，松开发车。第 1 关顺着示范虚线连到旗台即可。路面靠近旗台边缘会自动接平。棕点表示小车路径，未收集的星在失败后标上虚线圈。
- 三颗星都要在同一次行驶中摘到，轮下还要有终点台面并到达旗杆。空中掠过、撞上木台前沿、漏星、根本爬不上坡都不能获胜。可以直接从起点重画，按钮重画或按 R 也可中断本轮。回放为 0.46 倍速，拖进度条定格，点继续接着看。问号、选关、暂停或 Esc 可停住行驶。未完成的笔画被打断时还原到落笔前。
- 24 关均可选。01–06 练习下坡、变坡与回升，07–12 穿越会擦掉墨迹的带状区，13–18 在毛线球之间选线，19–24 利用一次性加速与惯性飞跃。墨量按平滑后的实际有效线长扣减，橡皮带不扣墨。下坡加速，凸弯处可能离轨。木台前沿有阻挡，手绘轨道为单面支撑。每秒 240 步，沿行进方向检查跨过的轨段，拾星用连续线段判定，毛线球用车身中心、前后端和头部的扫掠圆判定。
- 连点提示依次显示技巧、参考虚线和描线辅助，再点关闭。辅助要求手动跟完参考带，沿横向采样的高度差不超过 31 个世界单位且距末点至多 20 单位时才贴合示例线。它仍走相同的物理规则，允许记录成绩。选回已通过的关卡可以回放个人最省墨轨迹。
- 选关底部进入自由画。用「布置」拖动三颗星和两座木台，点「画滑道」后不限墨试跑。自由画也按三星到旗标准给出反馈。可以故意摆出无解局，自行再移动目标即可。滑道始终向右，左拖用于改线，不能画回环。
- 浏览器存储键为 `boopland:hamster-track:1`。保存当前关、最近一笔、自由画布置及路线、各关最佳路线。重载时重新跑物理校验通关记录，恢复到可回放的状态，不续播中途的瞬时速度。存储被禁用时暂停或帮助里会提示，仅保留页面内进度。不同来源间不共享进度。纯静态、无音乐、无音效，使用公共加载器、语言模块和统计脚本。

## 可复跑证据

Windows 10.0.26300，Node 24.15.0，Chrome 158.0.8127.108 无头版。Playwright 通过 [公共测试脚本](../../../.qa/hamster-track/base.cjs) 调用本机 Chrome，鼠标用浏览器输入，模拟触摸用 CDP 触点和 Playwright tap。没有实体触屏或陌生玩家盲测。操作者知道关卡设计，逐关脚本按预设折线插值，未注入通关、得分、速度或位置。

在 [本机证据目录](../../../.qa/hamster-track/) 下运行以下命令。依赖相邻的 `../p4art/node_modules/playwright-core`，HTTP 脚本自行启动回环静态服务，结束后关闭。日志、原始轨迹、截图及封面母稿留在证据目录，不随游戏部署。

```powershell
Set-Location D:/boopland/.qa/hamster-track
node probe.cjs
node play.cjs mouse
node play.cjs touch
node flow.cjs mouse
node flow.cjs touch
node matrix.cjs
node bounds.cjs
node robust.cjs
node lobby.cjs
node marathon.cjs
```

| 项目 | 过程、结果和证据 |
| --- | --- |
| 鼠标完整流程 | file，1280×720，逐关画线、松手、结算、下一关。24/24，72 星，0 次描线辅助。重载 24 关标记仍在，选回 16 关回放至胜利。总计 70.041 秒。[脚本](../../../.qa/hamster-track/play.cjs) · [日志](../../../.qa/hamster-track/mouse.log) · [原始输入](../../../.qa/hamster-track/mouse.json) · [开局](../../../.qa/hamster-track/mouse-start.png) · [16 关](../../../.qa/hamster-track/mouse-ride16.png) · [全通](../../../.qa/hamster-track/mouse-final.png) |
| 模拟触摸完整流程 | 本机 HTTP，390×844，同样逐关前进，24/24，72 星，0 次描线辅助。刷新后重选 16 关回放成功。总计 76.594 秒。[日志](../../../.qa/hamster-track/touch.log) · [原始输入](../../../.qa/hamster-track/touch.json) · [双断口](../../../.qa/hamster-track/touch-ride11.png) · [末关](../../../.qa/hamster-track/touch-ride24.png) · [结算](../../../.qa/hamster-track/touch-final.png) · [选关册](../../../.qa/hamster-track/touch-complete.png) |
| 同页面长局 | [脚本](../../../.qa/hamster-track/marathon.cjs) 在 HTTP、844×390、英语模拟触屏同一页面连续运行 119.289 秒，24 关各发车一次，偶数关另慢放一次。[记录](../../../.qa/hamster-track/marathon.log) · [实际笔迹](../../../.qa/hamster-track/marathon.json) · [末关截图](../../../.qa/hamster-track/endurance.png)。23 关原始输入与示例点不同，平滑、接台后可能重合。第 21 关的备选点取整未过引擎预检，使用原参考线。每 6 关取一次 DOM 计数，事件监听器均为 55，未观察到脚本异常。 |
| 操作分支 | [脚本](../../../.qa/hamster-track/flow.cjs) 分别用 [HTTP 鼠标 41.764 秒](../../../.qa/hamster-track/desktop.log) 和 [file 触摸 45.021 秒](../../../.qa/hamster-track/finger.log) 实测。错误起点、轻点、取消、[耗尽](../../../.qa/hamster-track/finger-empty.png)、回墨、[掉沟](../../../.qa/hamster-track/finger-drop.png)、重画、[暂停两秒](../../../.qa/hamster-track/finger-pause.png)、[拖动回放](../../../.qa/hamster-track/finger-review.png)、改变视口保留进度。第 2 关直连[漏星](../../../.qa/hamster-track/desktop-miss.png)后直接改线通关，13 和 24 关直连[撞球](../../../.qa/hamster-track/desktop-yarn.png)后按[三级提示](../../../.qa/hamster-track/finger-hint24.png)描线通过。11 关途中刷新后回放至通关。 |
| 自由画 | 同上两套输入都实际[移动木台和三颗星](../../../.qa/hamster-track/finger-free-edit.png)，起终点高度改为 160 和 360，星心改为 (201,166)、(354,231)、(522,296)，[三星到站](../../../.qa/hamster-track/finger-free-win.png)。刷新恢复自定义布局和轨迹并回放成功。 |
| 引擎模拟 | [脚本](../../../.qa/hamster-track/probe.cjs) 固定种子 772439。[结果](../../../.qa/hamster-track/probe.log) · [逐关耗墨、拾星横坐标、落点、替代路径与失败样本](../../../.qa/hamster-track/probes.json)。20,453 次带断言的模拟，包括 24 条参考线、24 条直连、每关 3 档各 200 条高度扰动、每关 250 条乱线、3 个单独移走一星的反例和 2 个回归。各关另做相同输入重放一致性校验。所有示例均通过，直连只过第 1 关，去掉任一星都返回漏星，每关都有扰动解。额外检查跨步命中、目标台位置、落地、障碍、墨量及有限步数。模拟分布不能换算为玩家通关率。 |
| 语言与布局 | [脚本](../../../.qa/hamster-track/matrix.cjs) · [明细](../../../.qa/hamster-track/matrix.json) · [汇总](../../../.qa/hamster-track/matrix.log)。zh-CN、en、ja、ko、fr、de、es、pt-BR，每种运行开局、帮助、选关、失败、三级提示、胜利、慢放、暂停和自由布置。每个状态切到 320×568、360×640、390×844、568×320、844×390、768×1024、1024×768、1280×720、1920×1080。648 组未检测到页面溢出、主控件重叠、文案超出自身边界或返回语言不符。小屏长帮助和选关允许弹层内部滚动。[中文帮助](../../../.qa/hamster-track/zh-CN-help320.png) · [法文底部](../../../.qa/hamster-track/fr-scroll-end.png) · [德文短屏](../../../.qa/hamster-track/de-guide568.png) · [日文平板](../../../.qa/hamster-track/ja-open768.png) |
| 边界与重试 | [脚本](../../../.qa/hamster-track/bounds.cjs) · [日志](../../../.qa/hamster-track/bounds.log)。单独向状态行注入 24 种文案，8 语言 × 3 视口共 [576 组](../../../.qa/hamster-track/bounds.json)，未发现越界。另用葡语实际模拟触摸完成小竖屏 01、[短横屏 11](../../../.qa/hamster-track/bounds-win568.png)、平板竖横屏 16 和 18、[长横屏 24](../../../.qa/hamster-track/bounds-win844.png)，连续 55 次松手后立刻重画，随后正常通关。 |
| 异常注入和恢复 | [脚本](../../../.qa/hamster-track/robust.cjs) · [日志](../../../.qa/hamster-track/robust.log)。46 键 × 8 语言检查非空及插值字段，注入 6 种无效或部分损坏存档，再测[存储禁止](../../../.qa/hamster-track/storage-blocked.png)。已加载页面断网后完赛。无头切标签未自动失焦，单独注入 blur 验证[暂停](../../../.qa/hamster-track/blur.png)及恢复。保持回放游标依次切八语言，另页切日文，同源同步后刷新，返回日文大厅。模拟双指干扰、400 个注入的无主移动事件、25 轮键盘重画和 Esc 开关暂停后再次实际通关。 |
| 大厅预览 | [脚本](../../../.qa/hamster-track/lobby.cjs) 只替换 QA 浏览器收到的清单响应，放置 8 张预览卡，未写公共文件。[结果](../../../.qa/hamster-track/lobby.log) · [1440](../../../.qa/hamster-track/lobby1440.png) · [390](../../../.qa/hamster-track/lobby390.png) · [320](../../../.qa/hamster-track/lobby320.png)。封面显示约 308×187、174×138、139×104。底部取样中位色 #fdf2df 与 [清单](catalog-entry.json) 相符。实测框架开局后返回、入口请求与资源加载中取消，三次均保留原大厅，文档总请求 1 次。直接访问故意延迟主脚本见[进度 70%](../../../.qa/hamster-track/loading.png)，再主动阻断物理脚本，[失败重试](../../../.qa/hamster-track/interrupted.png)恢复后能打开帮助并返回德语大厅。 |

## 已定位问题与修复

1. 第 24 关随机扰动曾使车在一次积分里落地又进入下一段，读取空的原接触面。[初始异常](../../../.qa/hamster-track/bug.log)和[触发笔迹](../../../.qa/hamster-track/bad-contact.json)可复查。落地瞬间改为更新接触段，再测旧样例与当前关卡均胜利。毛线球检测也从单圆扩为四个扫掠圆，调整上方障碍间隙后复跑全部关卡。
2. 短横屏快速触摸后立即点暂停，Chrome 在一次连续手势中接到 pointerup 但漏发 click。[早期失败](../../../.qa/hamster-track/flow.log)。仅在画布防止默认触摸手势，复测[事件序列](../../../.qa/hamster-track/finger2.log)及完整[触摸分支](../../../.qa/hamster-track/finger.log)通过。
3. 首版纸纹偏重、帮助图旗杆紧贴上缘，已减淡并调整构图。[初版](../../../.qa/hamster-track/first-help.png)与[复测](../../../.qa/hamster-track/zh-CN-help1280.png)。封面使用实机分层绘制函数重新构图，保留落笔、滑行、摘星和目标方向。[导出脚本](../../../.qa/hamster-track/cover.cjs) · [原稿](../../../.qa/hamster-track/cover-master.png) · [独立 WebP](cover-play.webp)。
4. 故意阻断引擎脚本曾引发下游引用异常。增加启动依赖检查，让公共加载器统一处理重试。测试静态服务也已补齐 SVG 媒体类型，确认故障画面的纸飞机可以解码显示。

## 九维观察

| 维度 | 实测优点与边界 |
| --- | --- |
| D1 核心玩法 | [第 2 关](../../../.qa/hamster-track/finger-miss.png)一条直线能到台却漏星，调低前段后可以收齐。路线直接决定速度和落点。车一旦发出，玩家只能观察或重画。 |
| D2 操作与反馈 | [退笔回墨](../../../.qa/hamster-track/desktop-empty.png)、[可定格轨迹](../../../.qa/hamster-track/desktop-review.png)、直接重画均有反馈。小屏指腹会遮住当前笔尖，短横屏更易看清细节。 |
| D3 引导 | [开局](../../../.qa/hamster-track/touch-start.png)示范从绿点出发，按需给技巧、虚线、描线辅助，失败区分七种原因。第一层技巧按机制给出，无法逐段解释任意线形。 |
| D4 难度与公平 | [逐关扰动](../../../.qa/hamster-track/probe.log)体现难度差异。参考点纵坐标独立扰动 ±12 时，第 1、11、24 关分别过 200、106、36 次，每关各试 200 次。后段坡尾敏感，描线辅助可降低手稳要求，成绩不区分有无辅助。 |
| D5 完成度 | [24 关记录](../../../.qa/hamster-track/mouse-complete.png)、自由画、失败重试、途中重载和回放均有覆盖。只存一张自由画，不能保留多套作品。 |
| D6 持续体验 | [备用解](../../../.qa/hamster-track/probes.json)、比拼省墨、加速与断口组合和自由布置提供再玩空间。关卡均为固定布局，终点始终在右侧。 |
| D7 视觉 | [行驶](../../../.qa/hamster-track/mouse-ride11.png)、[终点](../../../.qa/hamster-track/zh-CN-win1280.png)和[同排封面](../../../.qa/hamster-track/lobby390.png)沿用小车、领巾、铅笔和木台。轮转、颠簸和表情按状态变化。竖屏按物理比例完整容纳，画板上下留白较多。 |
| D9 稳定性 | [鼠标](../../../.qa/hamster-track/mouse.log)、[模拟触摸](../../../.qa/hamster-track/touch.log)首次 24 关流程分别采集 9,113 和 10,106 个浏览器动画回调间隔。中位均约 6.9 ms，P95 均约 7.1 ms，超过 100 ms 的各 2 次、1 次，最长 361.1、270.9 ms。包含截图与并发测试负载。待机绘制有限频，回调不等于实绘帧率。 |
| D10 适配与本地化 | [布局矩阵](../../../.qa/hamster-track/matrix.log)和[切换验证](../../../.qa/hamster-track/robust.log)覆盖八种语言。短屏按钮可触，帮助内滚动，关键状态配文字与图形。键盘可操作菜单和回放，画线需指针。 |

## 验证边界

- 体验对象为喜欢短局物理益智的玩家。引擎示例从发车到结束约 1.80–2.24 秒，不含画线、思考和重试。以固定步长重演整笔，平滑、轮地接触和惯性均为二维近似。车轮共用一个有效支撑点，急转处两轮的视觉接触可能略有偏差，围巾和线尾不计碰撞。
- 中英文做过逐项含义核对。日、韩、法、德、西、巴葡检查键、占位、布局、切换与关键文案，未请母语审校。未在实体手机、Safari、Firefox 或高倍辅助缩放环境验收。无真人难度数据，无长期电量或内存泄漏结论。
- 本地验证不涉及线上统计上报、生产环境缓存和正式清单。公共清单的最终页码、分类搜索、前进后退与上线往返由集成人联调。
