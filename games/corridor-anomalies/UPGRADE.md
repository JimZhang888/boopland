# 异样回廊 · 六站巡查

2026-12-16，基线 `700f28e`，本地未提交版本。面向喜欢记忆、观察和找不同的玩家。保留 4 章长局，另提供可随时换回的 6 站短局。短局设计为 30–36 次判断，没有倒计时。本次未测真人用时。本文给主会话提供复测依据，不给分。

## 从旧版到本版

- 经典四章仍按原顺序解锁。每章 20 次正确且最后连对 6 次。每副牌有 8 次正常、8 种异常。错误保留累计正确数、清零连胜。经典图鉴、对照、放大、方向键和新手记均保留。钟针加粗并补笔尖。邮格、门把手、雨伞、丝线等圈注移到实际变化处。
- 新增「种子巡查」。在旧四景各补 4 项，另绘麦香面包房与屋顶观星室，各 12 项。共 72 个按场景计的观察项，含 32 项经典变化。不同场景会复用猫的睡醒、箭头等主题。新增的 40 项均能双向切换，猫睡着或睁眼、天平平衡或倾斜、星图亮星在左或在右都可能是正常状态。先记住该站的基准才有意义。
- 编号 0–999999 固定站序、时段、基准和题序。各走过晨光、薄暮、月夜两站。每站 5 或 6 轮，至少有 1 轮正常、1 轮双异常，答错不跳题。巡查按正确次数记每个编号的最佳成绩。按 0–2、3–5 等三条一组分配题目，每个完整组覆盖全部观察项。没有外部日历依赖。
- SVG 新绘两座房间、巡廊猫与线索，沿用原场景八张水彩素材。呼吸、摇尾、振翅、飘浮和火光有静止轮廓差异。光照在道具下层。轻微摆动的相位不算变化。开启减少动态效果时保留全部判断依据。
- 观察册跨路线记录已判题，对每项保留最近一次看到的局面，未见项不揭示。错题回看保留最近 30 次失误，含把正常场景误判成异常的情况。可对照同一时段的基准与实况，双异常分两组展示。经典与巡查进度分开存，经典重开清空经典本局图鉴和经典错题，保留跨路线观察册。巡查重试保留错题和观察册。最多保存 50 个编号的最佳成绩。
- 保留 `boopland-corridor-anomalies-v1` 存档格式。首次建立 `boopland-corridor-patrol-v1` 时从经典操作记录还原已见项及最近错题。存档被拒绝时仍可在当前页游玩。修复旧版 4096 步抛错，恢复时线性重放，对超过 50 万步的异常大输入仍设保护。
- 入口保持相对路径和六个启动脚本，使用共享语言、加载器、统计、返回。保留当前大厅 `cover-art-v2.webp` 与 `#fdf1dc`。只向集成人提供 [八语简介](./upgrade-entry.json)。无新增音乐或外部依赖。

## 操作复现

1. [直接打开](./index.html?lang=zh-CN) 后选「观察基准」走经典四章。发现变化按折返或左键，相同按前行或右键。可在反馈画面切换基准看圈注对应的区域。
2. 便笺选「种子巡查」或顶栏「巡查」，输入 0 开始。首站面包房，第一次天平倾斜，第二次猫的姿态有变化，第三次看烟囱和樱桃。前五轮答案依次为 1、1、2、2、0。按「一处」「两处」「前行」或数字键 1、2、0。反馈后手动进入下一轮。换站先学习新的基准。
3. 第一次选「前行」可复现错误。进「图鉴」→「错题回看」→ 选这条记录，核对天平。关闭后点「重开」确认，原路线从头开始。在「巡查」里选「经典四章」能回到经典存档，重新打开巡查可继续原编号。
4. 点画面放大到落点，拖动平移，基准切换沿用同一取景。再点一下或「全景」退出。键盘焦点在画面时 Enter 或空格切换放大，WASD 平移，Esc 退出对照或放大。Ⅱ 或 P 暂停。弹窗内不能用判断键推进。
5. 结算可选下条路线。按 0、1、2 完成同组后打开「观察册」，下拉选房间，点条目查看正常与变化的局部对照。

## 复验入口

在游戏目录依次执行。浏览器测试仅使用本机 Chrome、指定 playwright-core、回环随机端口，同一时刻最多一个无头浏览器、一个活动页面。测试运行时保持静音。

```powershell
node --test engine.test.cjs
node --test browser.test.cjs
node D:/boopland/.qa/upgrade45/corridor-anomalies/legacy.cjs
node D:/boopland/.qa/upgrade45/corridor-anomalies/check.cjs
```

外部验收目录为 [本机 QA](../../../.qa/upgrade45/corridor-anomalies/)，仅用于复测，不随游戏部署。[扩展脚本](../../../.qa/upgrade45/corridor-anomalies/check.cjs) 也支持在文件名后单列 `layout gestures motion recovery loading pixels play longState` 中任意子项。截图名中的 mouse、touch 对应两种浏览器输入，collect 为跨路线收集，layout 为视口检查。

## 实测记录

本机 Windows NT 10.0.26300，Chrome 158.0.8127.108 无头模式，DPR 1。仅 Chrome 自动化和模拟触摸，未作实体设备或盲测玩家验证。

| 类型 | 实际操作和结果 | 证据 |
| --- | --- | --- |
| UI 操作 | 文件模式新档鼠标跑编号 0，HTTP 新档模拟触控跑编号 1。均先误判首轮，打开错题，确认重试并完成 30/30。触控档再用数字键完成 0，用鼠标完成 2 的 33/33，逐站打开已收集条目，72/72，再进 3。使用预先由固定种子求出的答案表，无跳关或局内状态写入。 | [过程日志](../../../.qa/upgrade45/corridor-anomalies/qa.log)、[结果](../../../.qa/upgrade45/corridor-anomalies/report.json)、[鼠标开场](../../../.qa/upgrade45/corridor-anomalies/mouse-intro.png)、[触控结算](../../../.qa/upgrade45/corridor-anomalies/touch-victory.png)、[观察册](../../../.qa/upgrade45/corridor-anomalies/collect-book.png) |
| 浏览器输入 | 双指、取消、拖动不算点按，拖到右下角得到 500 300 400 240；保持取景从 320×568 转到 568×320，再切 10 次基准。场景拖出画面不提交，判断按钮双击停留在反馈。暂停后浏览器动画时钟在两次采样间不动，恢复后继续。减少动态效果下动画数为零。 | [对照](../../../.qa/upgrade45/corridor-anomalies/edge-reference.png)、[实况](../../../.qa/upgrade45/corridor-anomalies/edge.png)、[暂停](../../../.qa/upgrade45/corridor-anomalies/touch-pause.png) |
| 布局 | 320×568、360×640、390×844、568×320、844×390、768×1024、1024×768、1280×720、1920×1080 与中英日韩法德西葡巴 8 种语言交叉实测 72 组。巡查中测中心命中、主按钮 44px、无页面溢出、切语及返回链接、巡查弹窗。语言切换使用共享接口。 | [矩阵](../../../.qa/upgrade45/corridor-anomalies/layouts.json)、[法语小屏](../../../.qa/upgrade45/corridor-anomalies/layout-fr-320.png)、[德语横屏](../../../.qa/upgrade45/corridor-anomalies/layout-de-568.png) |
| 存储与故障注入 | 写入原格式进行中存档、损坏字段、拒绝读写。经典和巡查来回切换后保留原画面与反馈。真实基线引擎另以四个种子各 90 轮、含失误，生成全程 740 份不同检查点，与新引擎恢复后的全部字段比对一致。 | [旧档脚本](../../../.qa/upgrade45/corridor-anomalies/legacy.cjs)、[旧档日志](../../../.qa/upgrade45/corridor-anomalies/legacy.log)、[拒绝存储](../../../.qa/upgrade45/corridor-anomalies/blocked.png) |
| 加载与往返 | 真实大厅按解谜筛选及中文搜索；回环测试服务器分别延迟入口与主脚本 1350ms，中途返回保留筛选和检索。正常入局后返回、后退前进、独立慢加载法语返回、主脚本故意 503 后日语重试、本地文件葡语返回。未上报线上统计。 | [大厅](../../../.qa/upgrade45/corridor-anomalies/lobby-search.png)、[入口](../../../.qa/upgrade45/corridor-anomalies/loading-index.png)、[资源加载](../../../.qa/upgrade45/corridor-anomalies/loading-app.png)、[错误重试](../../../.qa/upgrade45/corridor-anomalies/load-failure.png) |
| 渲染隔离 | Chrome 里把本作原水彩内联到分离的 SVG，按 900×540 光栅化。三时段、两套相反基准的 432 个单项变化和 36 个无异常对照。RGB 差值和大于 36 才计入，锚点横纵各 90 单位内最少 272 个像素变化。正常对照差异数为 0。 | [逐项数据](../../../.qa/upgrade45/corridor-anomalies/pixels.json) |
| 引擎 | 51 项通过。含经典 40 种子全流程、100 种子视觉与答案比对、超过 4096 步恢复。巡查编号 0–2999 共 93009 次决策，逐局基准差异求解，核对全部选项、六站时段、三编号覆盖、无异常及双异常、存取档。 | [测试](./engine.test.cjs)、[日志](../../../.qa/upgrade45/corridor-anomalies/engine.log) |

扩展浏览器套件一次连续运行 114196ms，包含切换上下文、加载、断言、截图与注入故障。实际巡查 UI 部分 61423ms。排除主动制造的加载失败，报告未记录脚本及资源错误。这些耗时不代表帧率或真人过关速度。

[原浏览器套件](./browser.test.cjs) 20 项通过，含 80 次经典 UI 决策、32 项图鉴、结局恢复和清空重开。该项通过渲染器输出与当前 SVG 比对来选答案，属于自动化辅助判断。[经典日志](../../../.qa/upgrade45/corridor-anomalies/classic.log) · [经典通关](../../../.qa/upgrade45/corridor-anomalies/classic/victory.png) · [经典图鉴](../../../.qa/upgrade45/corridor-anomalies/classic/complete-journal.png)

另单独运行 `check.cjs longState`，从 900000–900059 中挑各语言较长的双异常反馈，以可达操作历史注入存储后加载。九视口 × 八语共 72 组，未发现按钮中心被遮挡、页面溢出或反馈裁切。这组用来测极端排版，不计为正常通关。[数据](../../../.qa/upgrade45/corridor-anomalies/long-pairs.json) · [德语横屏](../../../.qa/upgrade45/corridor-anomalies/pair-de-568.png) · [法语小屏](../../../.qa/upgrade45/corridor-anomalies/pair-fr-320.png)

## 九维观察与边界

| 维度 | 观察与局限 |
| --- | --- |
| D1 核心 | 编号 0 首题，选前行失误，重试选一处正确。第三题少看烟囱或樱桃其中之一都会误判。仍是观察数量的选择题，不要求给出坐标。[错误](../../../.qa/upgrade45/corridor-anomalies/mouse-wrong.png) · [双异常](../../../.qa/upgrade45/corridor-anomalies/mouse-feedback.png) |
| D2 手感 | 修复拖动后指针已抬起但浏览器未派发 click 的情况。现在触控在按钮内抬手完成对照，过滤兼容点击。实测快速切换和拖出画面。200ms 内 14px 内同位置换按钮会抑制第二次提交，刻意快速连按可能需要再按。[修复前跟踪](../../../.qa/upgrade45/corridor-anomalies/pan-missing-click.json) · [专项回归](../../../.qa/upgrade45/corridor-anomalies/gestures.json) |
| D3 引导 | 开场保留经典折返和前行示意。巡查单独提示按处数作答，失误可对照两幅图。长说明用弹窗内滚动。未测完全陌生玩家对规则的理解速度。[正常局误判](../../../.qa/upgrade45/corridor-anomalies/clean-review.png) |
| D4 公平 | 同站基准固定，无限时，可同位置对照；暂停或减少动画仍有真实形状差异。最小差异的钟针在窄屏建议放大。像素测试覆盖单项，不证明所有组合对所有视力都同样容易。[像素](../../../.qa/upgrade45/corridor-anomalies/pixels.json) |
| D5 流程 | 经典和巡查均有完整通关、错误、重试、续局验证。每模式仅留一个当前进度。新巡查覆盖旧巡查前需确认。[通关](../../../.qa/upgrade45/corridor-anomalies/mouse-victory.png) |
| D6 耐玩 | 晨昏变化、可逆基准与双异常需要在同一主题重新学习，错题保留具体局面。收齐后仍是有限的物件组合，固定编号答案可记忆。[回看](../../../.qa/upgrade45/corridor-anomalies/mouse-review.png) |
| D7 美术 | 沿用四章水彩物件与回廊透视，新绘两室、猫与可动线索。两室仍共用主体透视，双异常圈注近边时可能截去一段圆弧，物件仍在画面内。[面包房](../../../.qa/upgrade45/corridor-anomalies/mouse-0.png) · [观星室](../../../.qa/upgrade45/corridor-anomalies/mouse-4.png) |
| D9 稳定 | 旧档、坏档、拒存、入口慢加载、资源失败重试已验。未测超长会话内存增长、多窗口并发写入、后台系统回收、真实公网及上线统计。[汇总](../../../.qa/upgrade45/corridor-anomalies/report.json) |
| D10 适配与语言 | 72 套巡查组合与 72 套长反馈组合。中英文按规则和截图核义，其余六语已验证字符串覆盖、布局和返回，未经母语审校。未实测手机硬件、安全区、软键盘覆盖、系统大字、读屏、Safari 或 Firefox。视觉找差仍依赖视力。 |

D8 依项目要求排除。未改大厅、共用脚本、封面及纸色，未提交或部署。
