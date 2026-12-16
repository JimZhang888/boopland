# 金拉米 · 牌室升级与验收

2026-12-16，基线 `1c78f0c`，本目录未提交改动。历史大厅 85.5，保留原名、路径、定稿 `cover-art-v2.webp` 与 `#fdeed4`。仅提供 [七语及中文介绍](./upgrade-entry.json)，公共清单与评分交由主会话处理。无音频改动。

面向想学组牌和有短局经验的单人玩家。可以只练一次弃牌，打一场先胜两局的杯赛，或累计到 100 分。入口 [index.html](./index.html) 支持 file 和普通静态 HTTP，保留共享八语、统计、四脚本加载器、带语言的返回链接。

## 从原桌到新桌

- 原有三种自动理牌、最小散牌、推荐、首轮让牌、流局及 25/25 计分继续可用。拖动或 Shift 加左右键可单张移位，按「理牌」回到自动。自由排列不改变计分。选中弃牌后桌面笔记和牌组编号随分组变化。
- 「分析」可预演拿明牌，摸牌后比较每张合法弃牌留下的散牌、未见补牌和对手明取未弃的关联牌。点表格行再点「选这张」，仍需自行决定弃牌或敲牌。补牌仅计能在再弃之前直接降低最少散牌点数的未知牌，其中可能有对手暗手。关联只按同点或同花相距一两点标记。
- 敲牌时查看合法亮牌组合、可能直接贴上的牌及其中公开已知的牌。普通敲牌后防守方可连续贴牌，平分也会下扣。Gin 禁贴。结算展示防守前后最少散牌、逐张贴向与分差奖励。牌室里的逐手复盘只列已结算局，拖滑杆看双方，点曲线跳到弃牌步，换弃牌试算该步敲牌得分。曲线记录弃后最少散牌，贴牌另算。换牌默认按最少散牌亮牌，原始敲牌保留实际声明。
- 原电脑保留为熟手。新手偏好丢大散牌，通常等到 4 点才敲。高手考虑未知补牌数、公开关联牌、可贴入口和余牌。三档共用发牌与计分。百分快局可换档，完赛记入本场电脑用过的最低档。松果杯按新手、熟手、高手逐局升级，先赢两局夺冠，流局同档再战。两个模式独立续玩。只保留每种模式当前一场完整牌谱，重开需确认，已完赛累计和课程完成标记继续保留。
- 「牌室 → 残局课」有 6 道选择弃牌、4 道判断计分、1 道亮牌抉择。用同一规则引擎判定。第 11 题同样只剩 A♠，亮三个同点组让 4♠ 贴入，对手下扣 26，改亮三条顺子赢 3 分。[失败尝试](D:/boopland/.qa/upgrade88/gin-rummy/trap.png) · [正确解法](D:/boopland/.qa/upgrade88/gin-rummy/lesson-10.png)
- 原纸绘花色、木托、纸纹及桌布延用，新增原创内联矢量松鼠牌友、思考抬牌和眨眼、高手眼镜、得分条、摸弃位移动画及结束动作。窄屏让位给手牌，说明与复盘在弹层内滚动。支持减少动态效果。
- 原 `boopland-gin-rummy-v1` 的 seed 和 actions 继续驱动百分快局。新字段 club 保存杯赛、两套手牌顺序、档位、战绩和课程，floor 保存最低档。恢复时校验并重放合法动作，拒绝超过 20,000 步的异常记录。若独立杯赛记录损坏，保留正常百分快局。写入受阻可留在内存中继续。未确认的选牌、当前弹层和练习草稿不跨刷新保存。

## 验收环境和复现

Windows 10.0.26300，Node 24.15.0，本机 Chrome 158.0.8127.108 无头模式，playwright-core，单浏览器、单页顺序运行，HTTP 随机回环端口。以下 QA 链接指向本工作区的 [证据目录](D:/boopland/.qa/upgrade88/gin-rummy/)，不作为网页运行依赖。浏览器脚本从该目录执行，late 使用 play 留下的两个终场记录，recovery 读取 Git 基线。play 用随机新档，每次分数会不同。

```powershell
Set-Location D:/boopland/boopland/games/gin-rummy
node --test *.test.cjs
Set-Location D:/boopland/.qa/upgrade88/gin-rummy
node play.cjs
node course.cjs
node matrix.cjs
node recovery.cjs
node late.cjs
node lobby.cjs
```

### 正常 UI 操作

- [play.cjs](D:/boopland/.qa/upgrade88/gin-rummy/play.cjs) 通过可见提示和按钮完成两场，读存档用于断言和保留证据。无发牌注入、跳局、加速或代执行引擎操作。鼠标 1280×720 新档种子 1290457495，跟随提示，能敲就敲，12 局 81 次玩家弃牌，36 比 102 落败，204.774 秒。模拟触控 390×844 清空测试站点存储后从牌室进入杯赛，种子 2152895905，部分回合主动拿明牌，24 次弃牌，2 比 0 夺冠，牌分 26 比 0，63.774 秒。均操作暂停、查看复盘、结算刷新及再来一场。该轮共 274.517 秒，含等待、截图和重载。[日志](D:/boopland/.qa/upgrade88/gin-rummy/play.log) · [逐局数据](D:/boopland/.qa/upgrade88/gin-rummy/play.json) · [鼠标终场档](D:/boopland/.qa/upgrade88/gin-rummy/mouse-end.json) · [触控终场档](D:/boopland/.qa/upgrade88/gin-rummy/touch-end.json)
- 具体选择示例取鼠标首局第一次弃牌。弃 Q♦ 与 K♠ 都剩 48，前者有 6 种未见补牌，后者 4 种。若拆手中顺子的 9♥，剩 78。实际弃 Q♦。提示仅辅助，电脑未获取对方暗手。
- [course.cjs](D:/boopland/.qa/upgrade88/gin-rummy/course.cjs) 模拟触控依次完成 11/11，首题故意答错重试，末题两种方案对比，刷新保留。另测触控拖动与取消、鼠标拖动、键盘移位、明牌锁定、旋转保留选牌、取消重开、双存档切换和帮助弹窗暂停。[记录](D:/boopland/.qa/upgrade88/gin-rummy/course.log) · [拖动](D:/boopland/.qa/upgrade88/gin-rummy/drag.png) · [连续贴牌](D:/boopland/.qa/upgrade88/gin-rummy/lesson-8.png)
- 完整随机对局后补充了曲线、结算角色、贴牌演示和局部用语，优化恢复及重复计算。最后一轮用原终场记录重新加载核验新版画面，重跑课程、布局和边界项。未将重新加载记作第二次正常通关。

### 引擎与注入验证

- [23 项通过](D:/boopland/.qa/upgrade88/gin-rummy/engine.log)，含全部 18 项原测试、100 场原策略固定种子百分快局。[新增测试](./upgrade.test.cjs) 用独立子集判定对照 256 副牌的分组及防守、全部计分类课程合法声明，另查 0–10 两侧计分 121 对、非法声明原子性、完整课程解。80 个初始手牌逐牌核对补牌。1,677 次三档决策用抛错访问器禁止读取对手私牌和暗牌内容。180 场先胜两局的固定档换座模拟，新手对熟手 21 胜 39 负，熟手对高手 27 胜 33 负，新手对高手 18 胜 42 负。样本用于策略对照，非真实用户胜率。
- [late.cjs](D:/boopland/.qa/upgrade88/gin-rummy/late.cjs) 生成并注入合法牌局记录，部分步骤刻意放弃敲牌。种子 0 普通敲得 4，2 遭下扣 26，4 选第二种组合遭下扣 33，54 Gin 得 31。核对计分、存档重放、曲线首尾和试算无写入。10 次确认重开。60 次同步打开分析、读取布局、关闭的耗时排序，第 31 / 57 / 60 项约 5.4 / 10.6 / 27.9 ms，未含完整绘制与输入时延。[记录](D:/boopland/.qa/upgrade88/gin-rummy/late.log) · [选择方案](D:/boopland/.qa/upgrade88/gin-rummy/alternate-preview.png) · [下扣](D:/boopland/.qa/upgrade88/gin-rummy/alternate-score.png) · [Gin](D:/boopland/.qa/upgrade88/gin-rummy/gin-score.png)
- [matrix.cjs](D:/boopland/.qa/upgrade88/gin-rummy/matrix.cjs) 注入 11 张手牌及已完赛记录，调用共享语言接口和 DOM 控件，逐一检查 320×568、360×640、390×844、568×320、844×390、768×1024、1024×768、1280×720、1920×1080，八语分别覆盖游玩、分析、牌室、帮助、暂停、结算、复盘。检查视口外溢、控件中心命中、语言链接、未替换键及状态保持。修复葡语 390 宽桌布外伸 4px。检测脚本将正文句末 gin. 和本身很短的暂停说明误报，改为识别命名空间键及确实需滚动的短容器。复测 504 组零告警。[记录](D:/boopland/.qa/upgrade88/gin-rummy/matrix.log) · [明细](D:/boopland/.qa/upgrade88/gin-rummy/matrix.json)
- [recovery.cjs](D:/boopland/.qa/upgrade88/gin-rummy/recovery.cjs) 从基线引擎生成 900 号旧档，首局 0 比 18，次局持 11 张。核对整局状态，出牌后在电脑回合刷新。测试 5 例坏档、杯赛损坏保留经典局、拒绝存储仍能摸弃、合成 hidden 事件停走及恢复。减少动态效果下 file 日语直接打开、摸牌、提示和返回。[记录](D:/boopland/.qa/upgrade88/gin-rummy/recovery.log) · [拒绝存储](D:/boopland/.qa/upgrade88/gin-rummy/denied.png) · [本地文件](D:/boopland/.qa/upgrade88/gin-rummy/file.png)
- [lobby.cjs](D:/boopland/.qa/upgrade88/gin-rummy/lobby.cjs) 通过搜索 Gin Rummy 进入，分别延迟入口与 game.js，在 0% 和 65% 取消。正常进入摸牌后返回，前进后退保留搜索及手牌，清单请求 1 次。另测独立 HTTP 启动中返回、故意阻断一次脚本后重试并返回。[日志](D:/boopland/.qa/upgrade88/gin-rummy/lobby.log) · [加载中](D:/boopland/.qa/upgrade88/gin-rummy/script-loading.png) · [故障重试](D:/boopland/.qa/upgrade88/gin-rummy/failed.png)

## 九维观察与边界

| 维度 | 已核实与局限 |
| --- | --- |
| D1 核心 | [弃牌对比](D:/boopland/.qa/upgrade88/gin-rummy/mouse-study.png) 可在同分时比较后续机会，未模拟多回合期望收益。 |
| D2 操作 | [拖动](D:/boopland/.qa/upgrade88/gin-rummy/drag.png) 与点选分开，敲牌二次确认，已出牌不撤销。 |
| D3 引导 | [贴牌路径](D:/boopland/.qa/upgrade88/gin-rummy/lesson-8.png) 与算式可以回查，首次玩家是否能独立理解未做人群测试。 |
| D4 公平 | [隔离及换座](D:/boopland/.qa/upgrade88/gin-rummy/engine.log) 覆盖三档，高手为启发式，长期平衡待更多样本。本地存档无法防止用户主动查看或修改。 |
| D5 流程 | [失败重试](D:/boopland/.qa/upgrade88/gin-rummy/mouse-retry.png) 与 [杯赛获胜](D:/boopland/.qa/upgrade88/gin-rummy/final-phone.png) 都完成。随机 UI 杯赛未走到第三局，第三局由引擎模拟覆盖。 |
| D6 持续体验 | [逐手曲线](D:/boopland/.qa/upgrade88/gin-rummy/final-phone-chart.png) 与 11 道固定课可重练。只复盘当前场已结束的局，没有跨场历史牌谱库。 |
| D7 美术 | [桌面](D:/boopland/.qa/upgrade88/gin-rummy/board-1280-zh-CN.png) 与 [手机](D:/boopland/.qa/upgrade88/gin-rummy/touch-begin.png) 延用本作纸牌；短屏会收起笔记、缩小角色。 |
| D9 稳定 | [持续对局](D:/boopland/.qa/upgrade88/gin-rummy/play.log) 和异常恢复通过。未测超长存档性能、并发标签页同时写档、断电或真实线上统计。 |
| D10 适配 | [德语小屏](D:/boopland/.qa/upgrade88/gin-rummy/board-320-de.png)、[短横屏](D:/boopland/.qa/upgrade88/gin-rummy/board-568-de.png) 已检查，短横屏单牌宽度不足 44px。中文和英文重点审读，其他六语仅核对结构、占位、布局及部分语义，未母语审校。 |

以上为 Chrome 自动化、模拟触控、代码测试与截图人工检查。未测实体触屏、其他浏览器内核、屏幕阅读器、真实切后台或实际跨标签同步。声音按项目要求排除，不自行给分，未提交或部署。

