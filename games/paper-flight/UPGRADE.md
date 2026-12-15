# 纸飞机 · 四章飞行册

2026-12-16，基线 `700f28e`，工作区未提交版。小游戏目录 `games/paper-flight/`。面向喜欢短局躲避、追连击和重玩挑战的玩家。原榜单 83.3 的评语指出战术和敌人变化有限。此处提供复测证据，正式九维评判、分数和清单合并由主会话处理。

## 改造与复现

原版提供自动射击、三种敌机、三条命、两块橡皮、吸附掉落、连击和无尽波次。本版保留这些能力，保留原飞机画稿、纸笔调色、八语、音效开关和原最高分键。大厅仍引用 [原定稿](cover-art-v2.webp) 和 `#fdf2df`，简介建议在 [upgrade-entry.json](upgrade-entry.json)。没有修改公共文件或新增音乐。

- 进入后起飞，移动鼠标、按方向键 / WASD 或拖动手指。机身圆圈为碰撞核心，触控时飞机在指尖上方。第一关 18 秒，依次飞向中央、偏左、偏右，穿过至少两道门并活到结束。连续两段都在纸带出现后立即用橡皮，会因目标不足失败，点「重新起飞」可立即再试。P、Esc 或暂停键可停飞。问号打开手册。
- 初航、逆风、岔路、回旋各三关。每六秒一次编排，加入阶梯、V 队、交叉翼、摆动缺口、双门、纸风车、重型和终场混编。纸风车会悬停、抛出环形墨点再离开。青色气流横向推移飞机、笔迹和道具，后段出现上下反向风层和上下游走的变向风。累计停留三秒可借风激活三向火力。
- 每飞过金门加 50 分，每三次补一块橡皮，已满另加 100 分。蓝门给护盾。按空格或橡皮擦能脱险，也会抹掉当前可见的门。两种门均计入任务。完成任务获得一星，无伤和不用橡皮各加一星。点航线名可回看每关最佳星数和成绩。最后一站完成后可进入无尽飞行。
- 初始青芽均衡，过 1–2 解锁雨燕，过 2–1 解锁丹顶。点机库切换。雨燕体积小、速度快，普通笔迹击破飞机后可再穿一架，易被吹偏。丹顶机心大、速度慢，抗风、常态散射且吸附范围大。新增 [雨燕](swallow.svg)、[丹顶](crane.svg) 的分面纸折、排线和色带，Canvas 单独绘制风向、撕边纸带、星门、盾门、风车、受击及借风效果。
- `boopland-paper-flight-best` 继续读写全局纪录。新增 `boopland-paper-flight-log-v1` 保存各站最佳成绩、星数、选关、机型和无尽纪录。存储异常时本页仍可玩。重进恢复到选中关的起飞页，不恢复空中位置。短横屏将暂停、得分和橡皮分放两侧，旋转保持同一 480 × 600 逻辑场地。

## 实测环境与证据

Windows 11 Pro，Node 24.15.0，本机 Chrome 158.0.8127.108 无头模式，Playwright Core，单个浏览器单页串行。每个浏览器脚本从 [base.cjs](../../../.qa/upgrade45/paper-flight/base.cjs) 启动随机回环端口的静态站。所有证据放在 [专用目录](../../../.qa/upgrade45/paper-flight/)，该目录位于仓库外的同一工作区。复验时可在 PowerShell 中运行以下命令，每个脚本结束再启动下一个。

```powershell
Set-Location D:/boopland/boopland
node --test games/paper-flight/engine.test.cjs
$qa = 'D:/boopland/.qa/upgrade45/paper-flight'
foreach ($suite in 'solve','stress','campaign','touch','matrix','integration','extra') {
  node "$qa/$suite.cjs"
  if ($LASTEXITCODE -ne 0) { break }
}
```

### 正常 UI 操作

- [鼠标脚本](../../../.qa/upgrade45/paper-flight/campaign.cjs) 用离线求解的坐标，从页面进度条读时间，经 Playwright 移动鼠标、点击起飞和下一站。无预存档、无战局注入、无加速。十二关各一次通过，357.233 秒为第一次起飞至最终结算的实际间隔，含关间操作。刷新后 32/36 星、最佳 2220，十二关均可选，另两款机型可切换并试飞。[原始日志](../../../.qa/upgrade45/paper-flight/campaign.log) · [开始](../../../.qa/upgrade45/paper-flight/campaign-start.png) · [分层风](../../../.qa/upgrade45/paper-flight/stage8-12.png) · [终场](../../../.qa/upgrade45/paper-flight/stage12-225.png) · [结算](../../../.qa/upgrade45/paper-flight/finish12.png) · [刷新后的航线](../../../.qa/upgrade45/paper-flight/campaign-map.png) · [雨燕](../../../.qa/upgrade45/paper-flight/swift.png) · [丹顶](../../../.qa/upgrade45/paper-flight/crane.png)。
- 后续微调了起飞提示、进度条更新频率、任务达标勾和大数显示。完整十二关证据取自调整前，战局规则相同。调整后重新覆盖五状态布局与第一关，未再次完整跑十二关。

| 章节 | 任务一 · 实得/目标 | 任务二 · 实得/目标 | 任务三 · 实得/目标 |
| --- | --- | --- | --- |
| 初航 | 穿门 2/2 | 击落 18/8 | 连击 13/5 |
| 逆风 | 穿门 4/3 | 借风 7/4 | 得分 1140/600 |
| 岔路 | 穿门 5/4 | 连击 17/9 | 击落 31/19 |
| 回旋 | 借风 11/6 | 得分 2220/1250 | 穿门 8/6 |

- [触控模拟脚本](../../../.qa/upgrade45/paper-flight/touch.cjs) 用 Chrome 触点事件持续拖动。新档首关三门全过，三星 320 分。重玩在前两条纸带上使用橡皮，0/2 门、70 分，活到终点仍失败。再次起飞、打开手册、暂停、横竖屏互换、无尽结束和重试，刷新后星数及纪录保留。无尽仅短时操作后让飞机自然掉命，16 秒结束，30 分。[日志](../../../.qa/upgrade45/paper-flight/touch.log) · [拖动](../../../.qa/upgrade45/paper-flight/touch-2.png) · [成功](../../../.qa/upgrade45/paper-flight/touch-win.png) · [失败](../../../.qa/upgrade45/paper-flight/touch-fail.png) · [短横屏](../../../.qa/upgrade45/paper-flight/touch-landscape.png)。
- [矩阵脚本](../../../.qa/upgrade45/paper-flight/matrix.cjs) 用共享语言 API 切换八语，检查起飞、飞行、暂停、失败、胜利。320×568、360×640、390×844、568×320、844×390、768×1024、1024×768、1280×720、1920×1080，合计 360 组。含键盘移动、P、Esc、空格、暂停冻结、鼠标重试。未发现页面溢出、被裁主按钮、语言丢失或未替换键。[逐项记录](../../../.qa/upgrade45/paper-flight/matrix.json) · [汇总](../../../.qa/upgrade45/paper-flight/matrix.log) · [小竖屏](../../../.qa/upgrade45/paper-flight/ready-320.png) · [短横屏](../../../.qa/upgrade45/paper-flight/ready-568.png)。

### 引擎验证与故障注入

- [22 项单测](engine.test.cjs) 含原有 13 项，增加档案校验、纸带边缘内外 0.05 单位、同一岔路四种结果、机型差异、借风、风车、十二关静止测试和正常首关驾驶。[单测日志](../../../.qa/upgrade45/paper-flight/engine.log)。[求解脚本](../../../.qa/upgrade45/paper-flight/solve.cjs) 每 0.2 秒选取目标，按 60 Hz 调用引擎，只给移动输入。每关每款机型试 24 个自动策略，36 个组合均找到无伤不用橡皮的解。默认机型完全静止无一过关。[汇总](../../../.qa/upgrade45/paper-flight/solve.log) · [可重放坐标](../../../.qa/upgrade45/paper-flight/solutions.json)。
- [引擎压力脚本](../../../.qa/upgrade45/paper-flight/stress.cjs) 设置无敌以观察长程，种子 13、171、7352，各模拟 600 秒，均到第 34 波。单时刻峰值为 12 架敌机、54 个墨点、27 条己方笔迹、4 个道具、16 项排程。[日志](../../../.qa/upgrade45/paper-flight/stress.log)。这项不证明无尽高波次能自然存活。
- [集成脚本](../../../.qa/upgrade45/paper-flight/integration.cjs) 实测 file 直开、法语返回、HTTP 德语搜索进入、返回及前进后退，框架关闭未重载大厅。拦截入口及引擎请求，分别在 0% 和 44% 取消。中断主脚本后从加载失败页重试成功。在大厅预置旧最高分 3470、三组异常档和模拟拒绝访问 localStorage，均可运行。早期发现纸纹相对地址错误，已修复并复测。[日志](../../../.qa/upgrade45/paper-flight/integration.log) · [慢加载](../../../.qa/upgrade45/paper-flight/loading-assets.png) · [失败重试](../../../.qa/upgrade45/paper-flight/retry-load.png) · [拒绝存储](../../../.qa/upgrade45/paper-flight/denied.png)。
- [补充脚本](../../../.qa/upgrade45/paper-flight/extra.cjs) 预填满星、九位数纪录、丹顶和 4–1，模拟 blur，12 次重开清屏，减弱动态下三种视口 × 八语 × 三面板。首段 5801.7 毫秒的 792 个 requestAnimationFrame 间隔，中位 6.9 毫秒，P95 为 7.2 毫秒，最长 173.8 毫秒。仅代表这次自动化采样，存在长帧。[日志](../../../.qa/upgrade45/paper-flight/extra.log) · [分岔门与纸风车](../../../.qa/upgrade45/paper-flight/seeded-fork.png)。

## 九维观察和局限

| 维度 | 可核查表现 | 证据边界 |
| --- | --- | --- |
| D1 核心 | 同一首关触控穿门与提前清屏产生相反结局 | 无真实玩家偏好数据 |
| D2 操作 | 鼠标十二关、触控持续拖动、键盘与核心圆边缘判定 | 未测真机手指遮挡和输入延迟 |
| D3 引导 | 目标计数、起飞提示、手册、受伤来源、缺目标反馈 | 无独立新手盲测 |
| D4 公平 | 三机型均有全关三星解，初始机静止无法通关 | 求解器了解关卡，不能推导人类通关率 |
| D5 完整性 | 十二关到总章结算、机库、刷新、失败重开、无尽自然结算 | 短局不跨页续飞 |
| D6 深度 | 不同机型、星门与盾门、横风蓄力、连击及最佳星数 | 无尽后段复用阵型，长期平衡未穷举 |
| D7 美术 | 定稿机翼、纸折分色、手绘缺口和风向、指示圆与盾圈 | 短横屏实体较小，未做视障辨识研究 |
| D9 稳定 | 集成、压力及重开日志见上 | 有长帧，未测实体低端机、真实弱网超时或上线统计平台 |
| D10 适配 | 360 组主状态及 72 组面板，长说明在面板内滚动 | 中英核读，其他六语做覆盖与排版检查，未母语审校 |

声音按本次要求排除。全程未开启音效，不作听感判断。未测 Safari、Firefox、实体手机安全区、多标签语言联动、读屏或真实系统切出。没有新增大厅记录，合并后仍由主会话检查大厅排序、简介和字库。
