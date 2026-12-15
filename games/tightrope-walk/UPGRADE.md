# 一根钢丝 · 三十段屋顶挑战

2026-12-16，基线 d956085，工作区未提交版本。旧大厅分 77.8，历史四维为 7.5 / 8.5 / 7.0 / 8.5。旧评肯定了风旗预报和反向调整，指出三段更适合短时练习。本次由主会话统一复评和登记。[八语登记文案](upgrade-entry.json) 沿用游戏名、路径、封面 cover-art-v2.webp 与纸色 #fdf1dc。清单中已有 zh-CN 副本，合并时也请同步中文简介。

## 玩法和改动

- 自动前行，点按或按住左右按钮、← → 或 A / D 调整重心。前 4 米背风，旗子提前 2 秒指向风吹去的方向。松手有惯性，表针上方三角预示倾斜趋势。倾角达到 46° 失足。P、Esc 或右上按钮暂停，暂停、失足和结算都能重试。
- 保留钟楼巷、河湾屋脊和双塔之间的距离、速度和风序。连续完成头三段，结算列出三段基础分合计。自第 4 段起出现灯笼，6 起有雨，11 起要侧倾接鱼旗，16 起有双阵风，21 起有雨中双阵风，26–30 交错出现不同方向的挂件和连续推力。选段可看风序和挂件顺序。
- 雨中阻尼减小。按住下蹲、↓ 或 S，降低重心，减速并耗体抗风。松手居中恢复体力，疲劳会削弱调节力度。过 4 米后，在 ±12° 内点燕式、↑ 或 W，用 30 体力换取 1.35 秒单脚加速，承风更大，居中落地加 120 分。
- 灯笼要求 ±12°，命中加 50，失手会拉动钢丝。鱼旗要求按箭头侧倾 8–26°，加 100。命中任意挂件恢复 16 体力。连续成功每次多加 10，封顶 40。基础分保留稳定七成、速度三成，表演分另计奖励。每段三颗星分别代表抵达、稳定达标、单局完成所有挂件和燕式目标。
- 练习任选 30 段，失足可退约 5 米，恢复当时的风、体力和连击，不写正式成绩。无尽按固定顺序混排，翻转风向、改变挂件位置，过屋顶仅补 20 体力。记录最远距离和最高表演分。常规模式刷新后定位首个未过路段，不在钢丝中途自动续局。
- 保留原纸伞行者、露台落脚点、靴子关节和风叶。新增随角速度和用力回摆的竹杆、流苏、单脚动作、下蹲、脚下绳索回弹与悬挂物。窄屏把远处挂件收进进度尺，短横屏仪表移到两组按钮中间。无音乐。

## 实测和复现

Windows 11 Pro，Chrome 158.0.8127.108，无头模式。本机 Playwright Core，静态服务仅监听 127.0.0.1 随机端口。[测试目录](../../../.qa/upgrade17/tightrope-walk/) 在工作区仓库外。切换到该目录，用 node 加对应 .cjs 文件名即可复跑。原游戏目录没有测试脚本。下列浏览器操作由自动化执行。

### 正常界面，没有注入成绩或改游戏时钟

- [input.cjs](../../../.qa/upgrade17/tightrope-walk/input.cjs) 分别从新档打开 [file 鼠标](../../../.qa/upgrade17/tightrope-walk/mouse.json) 和 [HTTP 模拟触屏](../../../.qa/upgrade17/tightrope-walk/touch.json)。试按左右和下蹲，暂停核对时钟，再放手失足，重试后按可见倾角点按并做燕式。首段分别 14.4 秒、14.5 秒，表演分 1076、1066。重试后刷新读到第二段，返回大厅带语言。[开局](../../../.qa/upgrade17/tightrope-walk/mouse-ready.png) · [单脚动作](../../../.qa/upgrade17/tightrope-walk/mouse-glide.png) · [触控失足](../../../.qa/upgrade17/tightrope-walk/touch-fell.png) · [触控结算](../../../.qa/upgrade17/tightrope-walk/touch-crossed.png)
- [tour.cjs](../../../.qa/upgrade17/tightrope-walk/tour.cjs) 在 1024 × 768 从新档连续走完 30 段。读取可见倾角表的 CSS 指针位置和天气状态，通过键盘纠偏、首个预报时做燕式，鼠标点击下一段。686.633 秒，30/30 抵达，5 段三星，最佳合计 35036，末段后重开回到第 1 段。[逐段数据](../../../.qa/upgrade17/tightrope-walk/tour.json) · [终点](../../../.qa/upgrade17/tightrope-walk/tour-result30.png) · [重开日志](../../../.qa/upgrade17/tightrope-walk/tour.log)。此页载入后，又调整了结算星标、前三段小计、选段入口、指针及窄屏风旗和挂件，物理和判分未改。最终版另跑鼠标触控、练习无尽、全星注入回放与布局检查。
- [modes.cjs](../../../.qa/upgrade17/tightrope-walk/modes.cjs) 从新档选段进入 [第 30 段练习](../../../.qa/upgrade17/tightrope-walk/practice-play.png)，12 米失足，回到 7 米，再操控至终点。正式成绩未写入。无尽跨到第二段自然失足，52 米、961 分，重试和刷新保持纪录。[模式与帧间隔](../../../.qa/upgrade17/tightrope-walk/modes.json) · [无尽结算](../../../.qa/upgrade17/tightrope-walk/endless-fell.png)
- 同一次第 30 段练习在 1280 × 720 用独立 requestAnimationFrame 采样 25 秒，3531 个间隔，平均 141.2 次/秒，P95 为 7.1 ms，两次超过 50 ms，最大 125 ms。采样含截图和其他并行任务。该数值描述回调频率，不代表实体手机帧率。
- [gestures.cjs](../../../.qa/upgrade17/tightrope-walk/gestures.cjs) 用 Chrome 多点触控模拟核对左倾与下蹲同时生效、取消释放、按住时暂停恢复、A + S 和鼠标拖出松开。[记录](../../../.qa/upgrade17/tightrope-walk/gestures.json)
- [大厅测试](../../../.qa/upgrade17/tightrope-walk/lobby.cjs) 搜索一根钢丝，入口请求阻塞在 0%、角色图片阻塞在 92% 分别返回。阻断 walker.webp 后显示加载失败，重试开局，返回、浏览器后退和前进均保留搜索条件，列表文档只下载一次。独立葡语页面返回保持 pt-BR。[日志](../../../.qa/upgrade17/tightrope-walk/lobby.json) · [慢加载](../../../.qa/upgrade17/tightrope-walk/slow-walker.png) · [重试](../../../.qa/upgrade17/tightrope-walk/load-failed.png)

### 引擎、人工构造状态和注入

- [solve.cjs](../../../.qa/upgrade17/tightrope-walk/solve.cjs) 固定 120 Hz，在方向输入和燕式时机上搜索；仅回放输入。30 段全部同局三星，共命中 132 个挂件、完成 63 次燕式，稳定度 88–98%。不操作或始终按住下蹲均为 0/30。每 200 ms 决策、每次点按约 117 ms 可过 30/30。按倾角和速度每 300、600、900 ms 修正分别过 30、29、21 段，600 ms 失误在第 22 段。另测无尽前 200 段独立满体力起步。自动控制器不代表真人通关率。[明细](../../../.qa/upgrade17/tightrope-walk/engine.json) · [输入序列](../../../.qa/upgrade17/tightrope-walk/solutions.json) · [汇总](../../../.qa/upgrade17/tightrope-walk/solve.log)
- [replay.cjs](../../../.qa/upgrade17/tightrope-walk/replay.cjs) 仅在测试响应中注入入口，按上述序列运行正式引擎及结算，刷新后 [90 星](../../../.qa/upgrade17/tightrope-walk/replay-book.png)。[末段结算](../../../.qa/upgrade17/tightrope-walk/replay-30.png) · [逐段记录](../../../.qa/upgrade17/tightrope-walk/replay.json)。[cadence.cjs](../../../.qa/upgrade17/tightrope-walk/cadence.cjs) 在 20、30、60、90、120、144 Hz 分组固定步长，逐步相同输入下各段结果一致。
- [布局测试](../../../.qa/upgrade17/tightrope-walk/layout.cjs) 注入开局、行走、暂停、帮助、选段、失足、过关七态，八语 × 九视口共 [504 组](../../../.qa/upgrade17/tightrope-walk/layout.json)，检查页面和面板溢出、按钮尺寸和中心命中、风况与挂件关键遮挡、翻译占位及返回语言。视口为 320×568、360×640、390×844、568×320、844×390、768×1024、1024×768、1280×720、1920×1080。抽看 [小竖屏](../../../.qa/upgrade17/tightrope-walk/layout-de320walking.png)、[短横屏](../../../.qa/upgrade17/tightrope-walk/layout-de568walking.png)、[桌面](../../../.qa/upgrade17/tightrope-walk/layout-zh-CN1280walking.png)。长帮助允许内部滚动。
- [边界脚本](../../../.qa/upgrade17/tightrope-walk/edge.cjs) 注入旧档 861/938/997 定位第 4 段，模拟更低基础分仍保留 861，表演分独立更新。旧键 boopland-tightrope-best-0 至 -2 继续双写，新键 boopland-tightrope-tour-v2 保存分段星级、成绩和无尽纪录。四种坏档、读取拒绝和配额异常均可操作，写入受限时保留本页成绩。实测中途转屏、帮助暂停、另一标签切到德语后计时不变、连续 100 次 DOM 重试。无头浏览器切标签仍为 walking，另注入 blur、freeze、pagehide、visibilitychange 验证暂停处理。[记录](../../../.qa/upgrade17/tightrope-walk/edge.json)

## 九维证据边界

| 维度 | 观察与局限 |
|---|---|
| D1 核心 | 反向纠偏保命与主动侧倾得分存在取舍。单纯通关可以放弃挂件。 |
| D2 操作 | 点按、长按和双指取消有实测。真实手指遮挡与设备输入延迟待测。 |
| D3 引导 | 风向倒计时、目标区和失足方向可见。复杂连击仍需看帮助。 |
| D4 难度 | 全星有解。慢反应样本在后段更易失误，未做玩家群体测试。 |
| D5 流程 | 练习、重试、跨段及重开有记录。刷新只恢复分段进度。 |
| D6 深度 | 无尽会变换风序和挂件，但素材组合有限，长期留存未知。 |
| D7 美术 | 纸伞、杆、腿和绳索联动。窄屏远端挂件简化，未逐帧人工审片。 |
| D9 稳定 | 异常档和帧间隔有记录。未验证真实系统休眠、低端机和线上统计。 |
| D10 适配 | 八语均检查结构和布局，中英核读，其他语言未由母语者审校。未实测实体机、Safari、Firefox、读屏器及极端字体放大。 |

未修改公共文件，未提交或部署。
