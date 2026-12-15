# 多米诺大师 · 实现与验收

2026-12-15，Codex 第 06 个开发会话。工作区基线 `614136e`，新增文件未提交。交付 [入口](index.html) 和 [单条清单](catalog-entry.json)，由集成人负责正式登记、字体子集和评分。没有改公共文件、其他游戏或榜单，没有发布。脚本、日志、原画和截图均保存在本机 [独立验证目录](../../../.qa/domino-cascade/)，不随站点分发。[文件摘要与本地化审计](../../../.qa/domino-cascade/audit.log) 可用于比对版本。

## 怎么玩

点空孔放牌，点有虚线底圈的牌顺时针转一档，或用左右转向键。可拖动换位。按住约 220 毫秒放大，松开选中，再用橡皮收回。灯泡显示一块参考牌的位置和朝向。点红牌、顺势拖向下一格，或点轻推开始。箭头指向相邻一格，普通牌可直行或转 60°。紫色双翼须正对中轴，触发后同时向两侧倒下。所有金铃响起即完成。

- 1–6 关学习直线、转角、连续缺口和折返。7–12 关接通固定双翼，13–18 关自己安放双翼，19–24 关串联多处分岔。末关补六块普通牌和三组双翼，敲响四只铃。[全部关卡初始局面](../../../.qa/domino-cascade/gallery.png)
- 断链处标叉。拖进度条查看任意帧，用播放键复盘，倍速键在 1、0.5、0.25 倍间切换。失败后可直接慢放。调一调恢复推牌前的局面。随时可选关。暂停菜单提供重摆，撤销保留最近 150 步编辑。
- 工具箱有三个自动保存的作品位，65 个孔，可放普通牌、双翼和铃。红牌可拖动或长按选中后转向。至少放一只铃才能试推。
- 本地键 `boopland:domino-cascade:1` 保存各关摆法、已过关标志、作品和当前位置。编辑即时写入。倾倒中刷新回到推前，重进不保留回放时间和撤销栈。校验位置、角度、种类、库存、重叠和红牌数量，单个坏局面单独复位。存储被禁时仍可玩，暂停或作品列表有提示。
- 无音乐和音频请求。六项外部启动脚本，角色图解码接入公共加载器，公共统计脚本一次。

## 测试环境和复现

Windows 10.0.26300，Chrome 158.0.8127.108 无头实例，Node 24.15.0。Playwright 使用本机 Chrome，触摸使用浏览器设备模拟和 CDP 触点。测试者已知解法。关卡输入脚本读取参考解、网格映射和当前存档来定位操作，按正常输入推进，没有注入通关进度、改判定或改播放时钟。下列注入检查与正常通关分别记录。

在 `D:/boopland/.qa/domino-cascade/` 运行。公用驱动见 [base.cjs](../../../.qa/domino-cascade/base.cjs)，使用相邻 `p4art/node_modules/playwright-core`，拼图总览用相邻 sharp。可在命令后加 `*> 名称.log` 保存 PowerShell 输出。游戏本身没有这些依赖。

| 方法 | 观察与证据 |
| --- | --- |
| [node flow.cjs mouse](../../../.qa/domino-cascade/flow.cjs) | file，1280×720，68.005 秒。空缺失败、慢放、暂停恢复、角度错误、撤销、调位，再从第 1 关连续点下一关到第 24 关。第 12 关刷新后核对摆法，末关打开全勾选关页。[日志](../../../.qa/domino-cascade/mouse.log) · [逐关与帧间隔](../../../.qa/domino-cascade/mouse-flow.json) · [开局](../../../.qa/domino-cascade/mouseopen1.png) · [间断](../../../.qa/domino-cascade/mousegap.png) · [卡住](../../../.qa/domino-cascade/mousewrong.png) · [暂停](../../../.qa/domino-cascade/mousepaused.png) · [结算](../../../.qa/domino-cascade/mousewin24.png) |
| [node flow.cjs touch](../../../.qa/domino-cascade/flow.cjs) | file，390×844，66.410 秒。模拟单指重复全流程 24 关，正常失败和纠错，第 7、13、20、24 关依次命中 2、2、3、4 只铃。[日志](../../../.qa/domino-cascade/touch.log) · [逐关与帧间隔](../../../.qa/domino-cascade/touch-flow.json) · [首次补牌](../../../.qa/domino-cascade/touchready1.png) · [双翼](../../../.qa/domino-cascade/touchfall7.png) · [中段](../../../.qa/domino-cascade/touchwin13.png) · [末关接力](../../../.qa/domino-cascade/touchfall24.png) · [全通](../../../.qa/domino-cascade/touchmap.png) |
| [node free.cjs](../../../.qa/domino-cascade/free.cjs) 和 [node rapid.cjs](../../../.qa/domino-cascade/rapid.cjs) | 1280×720 鼠标与 568×320 模拟触屏。拖动、占位拒绝、触摸取消、红牌滑推、移除全部铃后拒推、撤销、进度条 Home/End、三槽隔离、重置撤回、刷新、转屏。三个作品分别保留 7、5、2 个部件。包含直线和分岔成功以及向界外倾倒失败。[记录](../../../.qa/domino-cascade/free.log) · [快速拖放事件](../../../.qa/domino-cascade/rapid.log) · [放大](../../../.qa/domino-cascade/fingerzoom.png) · [双铃](../../../.qa/domino-cascade/fingersplitOK.png) · [边界](../../../.qa/domino-cascade/fingeredge.png) |
| [node long.cjs](../../../.qa/domino-cascade/long.cjs) | 1024×768 鼠标逐块建 31 件折返长链，正常速度一次、四分之一速三次，均敲响铃，刷新布局一致。连跑 86.174 秒，从开推前到末次结算采样 12270 个 requestAnimationFrame 间隔，中位 6.9 ms，P95 7.1 ms，大于 100 ms 的间隔为 0。含截图时间，仅描述该无头环境调度。[原始记录](../../../.qa/domino-cascade/long.json) · [进行中](../../../.qa/domino-cascade/snake0.png) · [终局](../../../.qa/domino-cascade/snakeOK.png) |
| [node physics.cjs](../../../.qa/domino-cascade/physics.cjs) | Node 调用规则。24 个参考解各重复两遍并比对角度帧。逐一删去每个缺口牌、挪到另一处空位、分别改为其他五个方向。88 个删牌、88 个挪位和 440 个转向样例均未通关。另测六方向普通牌和双翼接触、不同距离的铃、种子 93721 的 200 盘密集布局。[事件、解和错误样本](../../../.qa/domino-cascade/physics.json) · [摘要](../../../.qa/domino-cascade/physics.log) |
| [node matrix.cjs](../../../.qa/domino-cascade/matrix.cjs) | 9 个视口 × 8 种语言 × 10 次状态遍历，720 组无越界、丢语言参数和进度重置。含末关、帮助两次遍历、小屏翻页、选关、作品、自由搭建、暂停、失败、成功、时间轴。使用公共 setLanguage 切换，回放中段用 range 的 input 事件定位。大屏帮助两次均为同一整页。[矩阵数据](../../../.qa/domino-cascade/matrix.json) · [法语](../../../.qa/domino-cascade/help320fr.png) · [德语第 1 页](../../../.qa/domino-cascade/help568de.png) · [第 2 页](../../../.qa/domino-cascade/more568de.png) · [作品位](../../../.qa/domino-cascade/slots568de.png) · [手机结算](../../../.qa/domino-cascade/win390zh-CN.png) |
| [node robust.cjs](../../../.qa/domino-cascade/robust.cjs) | 人为写入非法 JSON、字段越界、重复放置、局部损坏，保留完好关卡。注入末关已摆局面，倾倒中刷新、模拟 hidden 事件暂停、恢复并转屏成功。注入 100 组界外和次指事件、300 次旋转、300 次撤销及 100 次开推并返回编辑。另测 Esc 开关暂停、拒绝存储后仍能过关。[日志](../../../.qa/domino-cascade/robust.log) · [恢复](../../../.qa/domino-cascade/resume.png) · [禁用存档](../../../.qa/domino-cascade/nosave.png) |
| [node lobby.cjs](../../../.qa/domino-cascade/lobby.cjs) | 回环 HTTP 子目录，仅在测试响应副本插入临时清单项。观察实际大厅卡片，框架内推牌至失败、返回、分别阻塞入口和 art.js 后返回，大厅仍仅请求一次。独立页阻塞 game.js 时进度 70%，主动拦截 mouse.webp 后通过加载器重试成功，回大厅保留 de。日志内两次取消与一次资源失败由脚本安排。[记录](../../../.qa/domino-cascade/lobby.log) · [慢加载](../../../.qa/domino-cascade/slow.png) · [失败](../../../.qa/domino-cascade/failure.png) |
| [node audit.cjs](../../../.qa/domino-cascade/audit.cjs) 与 [node gallery.cjs](../../../.qa/domino-cascade/gallery.cjs) | 检查脚本语法、路径、清单结构、八语言各 50 项及占位符一致，输出 SHA-256。通过浏览器逐关截图并拼成总览。 |

布局覆盖 320×568、360×640、390×844、568×320、844×390、768×1024、1024×768、1280×720、1920×1080。语言覆盖 zh-CN、en、ja、ko、fr、de、es、pt-BR。中文和英语重点核对语义，其他语言检查动态替换、结构、布局和明显错语，未经母语者逐句审校。

## 几何复核和修复

[物理实现](mechanics.js) 使用三角孔距、底边铰链、有限厚度的有向长方体。按转角加速，先移前方已倒的牌，再移后方跟进的牌。候选运动用两物体的面法向和棱叉积作分离轴，碰撞时二分 13 次，停在接触前沿。达到接触且方向合格才释放下一铰链。分岔共享触发锁，两翼各自碰撞。铃以中心撞块近似。动画每个步长按 13 ms 播放，末端留出铃摆时间。关卡参考解只用于库存、孔位范围和提示，判定读实际摆出的几何体。

- 1296 个检查场景，5375 次传递逐项复算碰撞间距和前因。最大接触间隙约 0.00000525 孔距。选取所有解、逐一缺牌、反向等局面，共 33811 帧、550032 对邻近体复核，最大数值交叠不足 2×10⁻⁹ 孔距。沿小盘各实际角位移的 25%、50%、75% 又复核 940330 对，均在 10⁻⁶ 穿透容差内。复核使用同一盒体定义，另写投影距离计算。没有穷举所有组合，也不推断连续时间严格无误差。
- 初版 8、10、11 关的斜入分岔会卡翼，已重排为正向入射并限制双翼触发角度。初版遮挡按中心深度，后牌会盖住前牌尖。改为按实际分离平面排遮挡顺序，复看[接力](../../../.qa/domino-cascade/mousefall1.png)和[平铺](../../../.qa/domino-cascade/mousewin1.png)。
- 初版撤回删铃仍选着铃，现同步恢复工具。短横屏快速拖放后下一次点按被浏览器手势吞掉，现仅在棋盘编辑区拦截单指兼容手势，快速和连续拖放均复验。Esc 首次暂停会立即被原生弹窗取消，已阻止该次默认操作。小屏帮助分页，短横屏第三作品位下缘已完整复核。

## 九维观察与边界

| 维度 | 观察与局限 |
| --- | --- |
| D1 核心玩法 | 接力、转向、同时敲响多铃有直接因果，可自行重造。[首关逆向失败](../../../.qa/domino-cascade/mousewrong.png)与[正确解](../../../.qa/domino-cascade/mousewin1.png)有不同结果。没有自由角度或力度挑战。 |
| D2 操作反馈 | 自动沿来向放置、按住放大、撤销和拖动复盘降低重试成本。[短横屏末关](../../../.qa/domino-cascade/fingerlatehint.png)的孔距仍小于常规按钮。 |
| D3 引导 | 分阶段提示、断点叉号、单块参考位置与朝向。提示会直接给出一块摆法，熟练玩家可能觉得较强。没有新手盲测。 |
| D4 公平性 | [逐块扰动](../../../.qa/domino-cascade/physics.json)验证位置与角度都影响结果，失败不扣资源。不声明唯一解，章节首关刻意回落难度。 |
| D5 完成度 | [全 24 关](../../../.qa/domino-cascade/mousemap.png)、三作品、重试、恢复均闭合。存储不可用时仅当前页有效。 |
| D6 持续体验 | [双翼嵌套](../../../.qa/domino-cascade/mouseready24.png)和[自建长链](../../../.qa/domino-cascade/snake.png)提供更多编排方式。无作品分享与跨设备同步。 |
| D7 美术 | [鼠角色图集](mouse.webp)含四种姿态，牌面、木台、铃和接力依照实机绘制。高密度处箭头叠画于牌面以保辨识。独立[封面](cover-play.webp) 640×493，底 15 行 RGB 中位 251、238、220，卡色 #fbeedc。对照[桌面](../../../.qa/domino-cascade/lobby1440.png)、[390](../../../.qa/domino-cascade/lobby390.png)、[320](../../../.qa/domino-cascade/lobby320.png)同排裁切。内置 imagegen 的[角色提示词](../../../.qa/domino-cascade/sprite.txt)和[封面提示词](../../../.qa/domino-cascade/cover-prompt.txt)及原始 PNG 留在测试目录。 |
| D9 稳定性 | [长链](../../../.qa/domino-cascade/long.log)与[容错](../../../.qa/domino-cascade/robust.log)均通过。预演计算在主线程，密集搭建在低性能设备上的首次启动延时未测。 |
| D10 适配 | [矩阵](../../../.qa/domino-cascade/matrix.log)通过，键盘支持部分操作。落子以指针为主，未做全键盘或读屏独立通关。 |

按规则排除 D8。未测实体手机、Safari、Firefox、线上统计、系统回收、发布环境、长时间跨日会话和真实用户留存。正式清单写入后的搜索分页、前进后退和字体覆盖留给集成回归。