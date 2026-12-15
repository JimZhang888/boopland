# 镜面灯塔 · 升级与验收

2026-12-16，基线 `700f28e`，本地未提交版。供集成人复测，无自评分。面向喜欢短局空间推理的玩家，单图设计目标约几十秒至数分钟。测试用预定步骤，耗时不代表新玩家解题时长。

## 实际变化

- 旧评语提到 6 张，基线还包含 4 张挑战图。原 10 图的光源、镜片朝向和坐标逐格保留。[核验清单及文件哈希](../../../.qa/upgrade45/mirror-lighthouse/audit.log)
- 加入 32 张固定海图。第 11–15 图引入保向潮门，第 16–20 图引入共用一次操作的红链双镜，第 21–25 图要求持续照亮浮标来开闸。26–30 为三塔，31–36 混合多种机关，37–42 要同时亮四塔。海图集可直接选关，无强制解锁。
- 每日挑战有独立的 12 张底图，按本地日期轮换、镜像，再从可解、零亮灯且至少需 4 转的起局中确定一局。同日可重试，跨日点击每日入口或刷新后更新，未离开的旧局不强制中断。只保存当日挑战，不承诺永不重复。
- 点击斜镜转 90°。眼睛按钮进入试转，点镜片查看虚线预演及预计亮塔数，再点同一面确认，眼睛或关闭取消。提示依次显示受阻位置或回路与剩余最少转数、指出下一面镜、预演这一步。指镜后本次保留通关与最佳成绩，重开才可再摘星。自行试转、撤销和第一层提示不扣星。星标要求净转数等于最少转数。
- 8 张带 ◇ 的图可收集不同最短路线。找到一条后重开，铜点记下上次最短路线转过的镜片。不同顺序形成同一终局只算一次，集齐变 ◆。17 张有多种获胜朝向组合，不能把未被照到的镜片随意拨动算作新的最短路线。
- 沿用原灯塔、光源和礁石插画及纸质海图。海鸥看提示时偏头，通关时挥翅。光线上标方向，塔顶放光并打勾，联动镜带链环，水闸实际抬杆。手册有图例，短屏收起常驻图例。支持 Tab、回车、空格、Ctrl/Cmd+Z、P 暂停及减少动态效果。
- 基线仅在内存中记已过图，未写入关卡存档。没有可迁出的旧局面。保留公共游玩历史、语言键和图号。新版用 `boopland:mirror-lighthouse:1` 存各图独立操作序列、辅助标记、最佳、独立最佳和路线。读取时回放验合法性，丢弃异常序列。拒绝写入时显示 !，海图集说明进度仅在当前页有效。
- 大厅仍按 `gamelist.js` 的 `cover-art-v2.webp` 和 `#fdeed8`，[原大厅卡片](../../../.qa/upgrade45/mirror-lighthouse/lobby.png)。[新简介](upgrade-entry.json) 待主会话合并。旧 `lobby-entry.json` 为历史文件，不用于此次登记。无音乐改动，未动公共代码，未提交或部署。

## 可复现操作

1. [独立打开](index.html) 或从大厅搜索“镜面灯塔”。新档点 D5，1 转亮塔。下一图先转两次 E3，再转 B3、E3、E5，5 转完成。重开，只转后三面，3 转摘星。[长路线](../../../.qa/upgrade45/mirror-lighthouse/desktop-long.png) · [按图记录](../../../.qa/upgrade45/mirror-lighthouse/play.log)
2. 第 6 图观察起始回路，按三次提示，再点高亮镜，检查辅助标记。第 22 图先后转 C3、C6、F3，观察开闸与两塔。[诊断](../../../.qa/upgrade45/mirror-lighthouse/desk-chart22-hint1.png) · [定位](../../../.qa/upgrade45/mirror-lighthouse/desk-chart22-hint2.png) · [预演](../../../.qa/upgrade45/mirror-lighthouse/desk-chart22-hint3.png)
3. 第 39 图依次尝试三组，每组之间重开。分别为 D1 F2 C5 E5 C6 D6、C2 F2 C5 E5 C6 D6、D1 F2 D5 E5 C6 D6。每组用 6 转，倒序重复第 1 组不会增加进度。[铜点](../../../.qa/upgrade45/mirror-lighthouse/copper-pins-1.png) · [三条集齐](../../../.qa/upgrade45/mirror-lighthouse/route-3.png)
4. 第 42 图可转 B1 C1 D4，切换横竖屏，预演 E4、取消，再转 E4 C6 E5 F5。四塔同亮。全清后可重游第 1 图。[中途](../../../.qa/upgrade45/mirror-lighthouse/mid.png) · [短横屏预演](../../../.qa/upgrade45/mirror-lighthouse/rotated-trial.png) · [完成](../../../.qa/upgrade45/mirror-lighthouse/touch-all.png)
5. 进入每日挑战，转一面后回主线，再进入每日、刷新，对比转数和日期。暂停再继续。选海图可直接返回原进度；重开只清本次操作和辅助标记。[暂停](../../../.qa/upgrade45/mirror-lighthouse/touch-paused.png) · [当日完成](../../../.qa/upgrade45/mirror-lighthouse/touch-day-lit.png)

## 验收数据与边界

环境为 Windows 10.0.26300、i7-13700KF、本机 Chrome 158.0.8127.108 无头、Node 24.15.0。使用指定 Playwright Core，随机回环 HTTP 端口与 file，浏览器串行、每次一页。以下证据位于工作区的独立 QA 目录，非游戏运行依赖。

|范围|实测与证据|
|---|---|
|正常 UI|[主流程脚本](../../../.qa/upgrade45/mirror-lighthouse/play.cjs) 读[预先求解的坐标表](../../../.qa/upgrade45/mirror-lighthouse/plans.json)，桌面鼠标与模拟触控各从空白上下文逐图操作，未注入进度。两者各完成 42 图全星、重开、撤销、5 转降至 3 转、刷新、暂停、辅助通关再独立完成及当日挑战。2026-12-16 每日用界面提示 4 转完成。两段从开局可交互后计时约 28.83、23.84 秒，含自动截图和脚本等待。[日志](../../../.qa/upgrade45/mirror-lighthouse/play.log)|
|分支与压力|[触控脚本](../../../.qa/upgrade45/mirror-lighthouse/forks.cjs) 正常选图，走完 8 图共 17 条最短路线，各重复倒序一条并刷新核验。关闭动效后在第 42 图连续模拟 150 次转动、25 次重开，约 7.81 秒。此为脚本耗时，非帧率。[日志](../../../.qa/upgrade45/mirror-lighthouse/forks.log) · [收集结果](../../../.qa/upgrade45/mirror-lighthouse/forks-done.png)|
|引擎|[原测试扩展](optics.test.cjs) 共 45 项通过。主线 5,870 个朝向状态，106 个获胜组合，282 个状态含重复到达，最少 1–7 转，42 图合计 177 转。穷举每图所有状态，检查提示让最短距离减一。独立比对采用先关闸、浮标被照到后再全量开闸的二次遍历。检查从 2026-12-16 起连续 366 个日期，覆盖 48 种每日镜像布局及 12,288 个状态。[日志](../../../.qa/upgrade45/mirror-lighthouse/node.log)|
|终止性|同一格同一入射方向只展开一次，上限 6×6×4。闸前到达的光只在浮标首次亮起时放行一次。每次旋转或撤销重新追光。联动镜共用一个二值开关，任意两种朝向组合间的最少操作即不同开关数，取全部赢局中的最小值。|
|界面与语言|[矩阵脚本](../../../.qa/upgrade45/mirror-lighthouse/matrix.cjs) 检查 320×568、360×640、390×844、568×320、844×390、768×1024、1024×768、1280×720、1920×1080，八语各测第 42 图开局、手册、三级提示、通关，共 288 组。检查一屏、可交互中心、主文案和带语言返回链接，无脚本异常。最小镜片宽 38.6875 CSS px。八语各 89 键和插值一致。[摘要](../../../.qa/upgrade45/mirror-lighthouse/matrix.log) · [明细](../../../.qa/upgrade45/mirror-lighthouse/matrix.json) · [德语](../../../.qa/upgrade45/mirror-lighthouse/de-hint-320.png) · [法语](../../../.qa/upgrade45/mirror-lighthouse/fr-guide-320.png)|
|生命周期和故障注入|[专项脚本](../../../.qa/upgrade45/mirror-lighthouse/faults.cjs) 覆盖日语 file 键盘操作并返回，真实旧文件拦截替换后恢复新版，四种坏档、拒绝存储、固定时钟跨日、调用共享语言接口、模拟 document.hidden 事件。独立与大厅内阻断灯塔图片后重试。入口请求及脚本加载中分别在 0%、44% 取消，正常游玩返回后搜索词保留，浏览器后退恢复已转一步、前进回大厅，清单仅请求一次。[日志](../../../.qa/upgrade45/mirror-lighthouse/faults.log) · [拒绝存储](../../../.qa/upgrade45/mirror-lighthouse/storage-denied.png) · [中途返回](../../../.qa/upgrade45/mirror-lighthouse/load-optics.png) · [重试](../../../.qa/upgrade45/mirror-lighthouse/retry-frame.png)|

### 复跑

从仓库根目录用 PowerShell 串行执行。QA 的 [harness.cjs](../../../.qa/upgrade45/mirror-lighthouse/harness.cjs) 引用本机 Chrome 和 `D:/boopland/.qa/p4art/node_modules/playwright-core`。脚本使用独立浏览器上下文，不需要清理真实用户数据。

```powershell
$q = 'D:/boopland/.qa/upgrade45/mirror-lighthouse'
node --test games/mirror-lighthouse/optics.test.cjs *> "$q/node.log"
foreach ($suite in 'audit','play','forks','matrix','faults') {
  node "$q/$suite.cjs" *> "$q/$suite.log"
  if ($LASTEXITCODE -ne 0) { throw $suite }
}
```

### 九维观察和未测范围

|维度|观察与局限|
|---|---|
|D1 核心玩法|第 39 图可用不同分支完成相同目标。前十图保留原布局，部分单线图基本只需顺光逐面转。[路线日志](../../../.qa/upgrade45/mirror-lighthouse/forks.log)|
|D2 操作反馈|试转、撤销和联动同时更新，触控与鼠标均可完成。连续试转需要二次确认，未测真实手指遮挡。[试转](../../../.qa/upgrade45/mirror-lighthouse/trial.png)|
|D3 引导|机关依次出现，提示从诊断到预演。第一层可能只指出一支受阻，需自行判断另一支。[示例](../../../.qa/upgrade45/mirror-lighthouse/desk-chart6-hint1.png)|
|D4 难度公平|全部穷举可达，超转不判负。新机关首次出现时转数会回落，未做玩家难度曲线研究。[引擎记录](../../../.qa/upgrade45/mirror-lighthouse/node.log)|
|D5 流程|自由选关、暂停续玩、全清重游及每日分档可用。没有限时失败场景；旧版内存局面在离开页面时无法找回。[全清](../../../.qa/upgrade45/mirror-lighthouse/desk-all.png)|
|D6 持续体验|主线 42 图、8 图多路线与每日变体。每日底图有限，后续会重现相同结构，无历史日历。[每日图](../../../.qa/upgrade45/mirror-lighthouse/desk-day.png)|
|D7 美术|海鸥表情和塔光随状态变化。小横屏收起角色和图例，密集分光时需细看箭头。[桌面](../../../.qa/upgrade45/mirror-lighthouse/desktop-open.png) · [短屏](../../../.qa/upgrade45/mirror-lighthouse/zh-CN-play-568.png)|
|D9 稳定性|记录正常流程和短压力时段，未长时间挂机、未测多标签同时写入、配额耗尽或实体设备性能。单条记录重载校验限制 16,384 转。[故障记录](../../../.qa/upgrade45/mirror-lighthouse/faults.log)|
|D10 适配与本地化|最短横屏格宽低于 44px，长手册在弹窗内滚动。中英核对关键语义，其余六语检查结构、布局及部分截图，未做母语审校。未测实体触屏、刘海安全区、浏览器放大、真实系统切后台、读屏器、跨标签同步和非 Chrome 浏览器。[矩阵](../../../.qa/upgrade45/mirror-lighthouse/matrix.json)|

未测公网部署与线上统计上报、15 秒慢加载阈值、非零页码和深滚动的大厅恢复。D8 按项目要求排除。
