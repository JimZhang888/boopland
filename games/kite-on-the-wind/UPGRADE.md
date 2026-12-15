# 追风纸鸢 · 升级验收

2026-12-16，基线 d956085，工作区未提交版。Windows 11 Pro、i7-13700KF、Chrome 158.0.8127.108 无头模式。本报告只记事实和限制，九维评分与大厅登记由主会话处理。不含音乐。

## 体验变化

旧表的短板是仅三段内容。原来 34 / 61 / 43 m 的三段、三种风、60 Hz 飞行动力、张力失速与三秒绷断、失误后连续绕回、单段练习及精准度星级均保留在「航线图 → 经典三段」。首屏默认进入新挑战。

- 18 条手工航线共 61 段，单条净飞行 8–40 秒。1–6 学滑行、刹车、阵风与回风，7–10 学指定动作，11–15 加入摆动旗和窄金标分叉，16–18 混合多次变风与连续特技。八条风曲线。摆动旗归零时回到虚线处，不临场改判定。
- 挑战里漏门只重置当前段并断连。落地、断线可以重飞或跳到失误段练习。练习从设定起高、零速度和 50% 张力开始，不授予整条航线的星，也不解锁纸鸢。正常串飞会携带速度、张力和高度。
- [纸鸢坊](../../../.qa/upgrade17/kite-on-the-wind/unlocked.png)里春燕沿用原系数。第 2 关解锁金斑蝶，收放响应 1.31 倍、风敏感度 1.22 倍。第 5 关解锁青羽鸮，风敏感度 0.52 倍、收放 0.88 倍。第 9 关解锁锦鲤，速度响应系数 0.76 倍、特技冲量 8，春燕为 4.2。区别同时作用于正常飞行与松手预测。
- 无尽飞行按种子逐段生成，间隔从 8 秒缩至 6 秒，半径从 10 m 缩至 6 m。漏一门即结束。重飞复用当前种子，「换一阵风」另起。每次刷新纪录即存分数、门数、最长连招三项独立纪录。结算保留最近 12 段误差。
- 保留燕子、线轴、风向袋、手绘小旗和纸纹，新增三张手绘 SVG。线绳弧垂随张力改变，收放有方向标，双尾带沿曲线法向展宽。按项目规则撤去湖景和装饰地形的绘制与加载，原图文件保留。定稿 cover-art-v2.webp 与大厅 #fcf0d9 未改。[合并用文案](upgrade-entry.json)只提供简介，集成时也需同步大厅记录中 locales 的中文简介。
- 入口仍为 [index.html](index.html)，相对路径，六个必需脚本和公共加载器、统计各一次。启动等待所选纸鸢解码。存档 boopland-kite-log-v2 按关和练习段分别记最佳星、精准度、得分，合并读取 boopland-kite-precision-route 和后缀 0、1、2 的旧键，经典完赛写回旧键。刷新恢复选关、解锁和纪录，未完成的短局不跨刷新续飞。

## 操作复现

1. 从新档按「放飞纸鸢」，按住收线或 ↑ 约 1.1 秒再松手。放线或 ↓ 可减速、下降。留意中央倒计时，归零时纸鸢身上的白点须在两旗之间。绿点预测最多 1.6 秒的松手高度。上方两个风向读数分别代表现在和 1.6 秒后，右上小旗预告下一门。
2. 每门最后 3 秒点中间的特技键或按空格。张力 ≤42% 俯冲、≥58% 跃升，中间翻转。指定动作时把指针移入标记区再点。特技能回稳线张力并改变速度。每门 100 基础分加 0–100 精准度，连续带技过门每层多 50 分，至 8 层封顶。金标可替代普通门，宽度为普通门的 74%，多 125 分。
3. 新航线通过得一星，平均精准度至少 50 得二星，至少 75 且无漏门、全程连招得三星。经典和单段练习沿用 55 / 85。第 12 关首段用春燕持续收线约 2.55 秒，倒数进入 3 秒后点特技，可试飞 56 m 金标。过高时提前放线。
4. 长按放线直至落地，或持续收线直至断线，试用重飞。Esc 或暂停键可暂停。读指南暂停计时，失焦与切后台清空按键。所有弹层上方都可回大厅。

## 验收方式与证据

脚本及原始日志在 [独立 QA 目录](../../../.qa/upgrade17/kite-on-the-wind/)。从游戏目录执行 `node flight.test.cjs`，或执行 `node D:/boopland/.qa/upgrade17/kite-on-the-wind/脚本名.cjs`。浏览器脚本共用 [harness.cjs](../../../.qa/upgrade17/kite-on-the-wind/harness.cjs)，加载本机 Chrome 与指定 playwright-core，回环端口由系统分配。以下均为自动化或引擎测试，无真人试玩数据。

### 正常界面操作，无关卡或计时注入

- [campaign.cjs](../../../.qa/upgrade17/kite-on-the-wind/campaign.cjs) 从空浏览器上下文按正常 UI 逐关开始、结算、下一关。脚本知道关卡配置，约每 166 ms 读取可见仪表并发送方向键和空格。1024×768 中文，18/18、61/61，约 414.9 秒局内操作，含菜单与换鸢共 422.4 秒。刷新得 [53/54 星](../../../.qa/upgrade17/kite-on-the-wind/all18.png)，第 15 关 73 精准度为二星。后续逐一选择并实际起飞 [蝶](../../../.qa/upgrade17/kite-on-the-wind/wing1air.png)、[鸮](../../../.qa/upgrade17/kite-on-the-wind/wing2air.png)、[鲤](../../../.qa/upgrade17/kite-on-the-wind/wing3air.png)。[输入及结算日志](../../../.qa/upgrade17/kite-on-the-wind/campaign.json)。这一长跑在最终界面细修前启动，物理与航线相同。其旧截图中少下一门预告、张力目标框和结算插图，结束态特技键多显示一次连招的问题也已修正。最终 HUD 见下方专项。
- [manual.cjs](../../../.qa/upgrade17/kite-on-the-wind/manual.cjs) 虽名为 manual，执行方式是 Playwright 鼠标及 Chrome DevTools 触控模拟。分别从 HTTP 1280×720、file 390×844 新档落地失败 → 重飞 → 暂停 → 特技通关 → 刷新续到第 2 关 → 选练习 → 无尽断线 → 重飞 → 返回。触控包含暂停和恢复时切换 844×390。[最后一轮](../../../.qa/upgrade17/kite-on-the-wind/manual.json) 两次精准度均为 90，计时依真实帧会变。[开始](../../../.qa/upgrade17/kite-on-the-wind/mouse-new.png) · [触摸飞行](../../../.qa/upgrade17/kite-on-the-wind/touch-air.png) · [横屏暂停](../../../.qa/upgrade17/kite-on-the-wind/touch-paused.png) · [失败](../../../.qa/upgrade17/kite-on-the-wind/touch-lost.png) · [重飞完成](../../../.qa/upgrade17/kite-on-the-wind/touch-clear.png)。
- [result.cjs](../../../.qa/upgrade17/kite-on-the-wind/result.cjs) 在 768×1024 用界面键盘飞完 [经典三段](../../../.qa/upgrade17/kite-on-the-wind/classicDone.png)，3 门、94 精准度、883 分，旧键写回 94。随后用公共语言接口和浏览器尺寸切换检查 72 组同一结算页。[记录](../../../.qa/upgrade17/kite-on-the-wind/result.json)。
- [perf.cjs](../../../.qa/upgrade17/kite-on-the-wind/perf.cjs) 英文 1280×720 无尽模式读 HUD 键盘控线，首次实测连过 5 门、1720 分、连招 5，后续放线结束并刷新核实纪录。36.007 秒内记录 5104 个 rAF 间隔，中位 6.9 ms，P95 7.1 ms，最大 152.9 ms，3 次超过 50.5 ms。含截图和自动化开销，不等于实际显示帧率。另连续重开 20 次。[性能与纪录](../../../.qa/upgrade17/kite-on-the-wind/perf.json) · [结算](../../../.qa/upgrade17/kite-on-the-wind/infiniteResult.png)。无头新开标签未自然触发失焦，改用派发 blur 检查暂停，不能代替实体设备切后台。

### 规则引擎与操作窗口

- [原测试及新增断言](flight.test.cjs) 全通过。[日志](../../../.qa/upgrade17/kite-on-the-wind/flight.log) 含原始整线、各练习、确定性、失速与绷线救回、错门绕回、落地 3.55 秒和断线 5.57 秒。追加四款全航线、金标、指定动作、单段及同种子无尽。
- [engine.cjs](../../../.qa/upgrade17/kite-on-the-wind/engine.cjs) 复用 [solve.cjs](../../../.qa/upgrade17/kite-on-the-wind/solve.cjs) 的反馈控制。18 关 × 4 款，加 5 条有分叉航线的全金标路线 × 4，共 92 套。每 200 ms 修正，在剩余 0.6、1、1.4、1.8、2.2、2.4、2.6、2.8、3 秒开始尝试特技，满足姿态才触发。828/828 完整连招过关，244/244 单段通过。按 20、30、45、60、90、120、144 Hz 回放，644/644 通过，基准时序精准度极差 0。春燕普通线另测每 100–500 ms 修正，90/90 通过。[逐关原始结果](../../../.qa/upgrade17/kite-on-the-wind/engine.json)。同一脚本在 16 个无尽种子中连续通过 9–21 门后失误，不保证随机序列穷尽可解。
- [offset.cjs](../../../.qa/upgrade17/kite-on-the-wind/offset.cjs) 把春燕输入改为每 14 个物理步一次，且仅在渲染帧边界下发。126/126 过关，[逐关分差](../../../.qa/upgrade17/kite-on-the-wind/offset.json) 最大 17 精准度，来自 20 Hz 下第 5、13 关的输入量化。固定物理步长不能消除低帧输入延迟。以上为引擎模拟，未强制真实浏览器切到七档刷新率。

### 注入与边界专项

- [matrix.cjs](../../../.qa/upgrade17/kite-on-the-wind/matrix.cjs) 用公共语言接口、DOM 点击及几何检测，覆盖 320×568、360×640、390×844、568×320、844×390、768×1024、1024×768、1280×720、1920×1080 与八语交叉共 72 组，检查开场、航线、指南、选鸢、练习、无尽、飞行、暂停。另写入已完成进度抽查后段布局。初测小屏选关宽 40 px，改四列后[复测无越界或小于 44 px 的实测触区](../../../.qa/upgrade17/kite-on-the-wind/matrix.json)。[短横屏德文](../../../.qa/upgrade17/kite-on-the-wind/late568de.png) · [小屏中文](../../../.qa/upgrade17/kite-on-the-wind/matrix320zh-CN.png)。
- [edge.cjs](../../../.qa/upgrade17/kite-on-the-wind/edge.cjs) 预置 17 关解锁，检查 [第 18 关小屏金标](../../../.qa/upgrade17/kite-on-the-wind/gold320.png)，实操第 12 关 [金标练习](../../../.qa/upgrade17/kite-on-the-wind/goldResult.png)、第 7 关 [漏做翻转](../../../.qa/upgrade17/kite-on-the-wind/missedTrick.png) 与双指按下、取消。[记录](../../../.qa/upgrade17/kite-on-the-wind/edge.json)。金标旗改为向左飘，避免与下方普通门小旗重叠。
- [storage.cjs](../../../.qa/upgrade17/kite-on-the-wind/storage.cjs) 注入老键 92 / 0 / 42 / 84、非法 JSON、越界类型及拒绝读取存储。附加检查指南中换语言、同源标签同步。[日志](../../../.qa/upgrade17/kite-on-the-wind/storage.json) · [旧档](../../../.qa/upgrade17/kite-on-the-wind/legacy.png) · [拒绝存储](../../../.qa/upgrade17/kite-on-the-wind/denied.png)。
- [lobby.cjs](../../../.qa/upgrade17/kite-on-the-wind/lobby.cjs) 从 [实际大厅搜索](../../../.qa/upgrade17/kite-on-the-wind/lobby.png) 进入，分别延迟入口、飞行绘图脚本并取消，拦截一次 flight.js 验证 [失败重试](../../../.qa/upgrade17/kite-on-the-wind/failed.png)，检查开局返回与前进后退。列表脚本只请求一次，搜索保留。独立德文慢加载返回、法文失败重试并返回通过。[日志](../../../.qa/upgrade17/kite-on-the-wind/lobby.json)。加载失败最初有依赖脚本连带错误，补充初始化检查后专项复测无页面错误。大厅仍为原登记，未合并新文案。

## 九维观察与限制

| 维度 | 依据与限制 |
| --- | --- |
| D1 核心 | 同段可保普通线或争金标，手动调张力改变过门和特技。见 [金标实飞](../../../.qa/upgrade17/kite-on-the-wind/edge.json)。未做人群趣味调查。 |
| D2 操作 | [按住、松开、暂停与重试](../../../.qa/upgrade17/kite-on-the-wind/manual.json) 及双指取消有效。20 Hz 非对齐输入仍有分差。 |
| D3 引导 | 首关有松手预测和实时提示，后续指定动作有张力框，漏技有文字。见 [漏技](../../../.qa/upgrade17/kite-on-the-wind/missedTrick.png)。自动化知道规则，未做陌生人盲测。 |
| D4 难度 | [完整求解](../../../.qa/upgrade17/kite-on-the-wind/engine.json) 确认多机型参数与金标都有通过时序。反馈控制器的结果不能换算为玩家成功率。 |
| D5 流程 | [完整挑战](../../../.qa/upgrade17/kite-on-the-wind/campaign.json)、[经典](../../../.qa/upgrade17/kite-on-the-wind/result.json)、无尽、练习、重开、续进度闭环。刷新后从关首起飞。 |
| D6 持续体验 | 四种手感、连招星级、分叉、种子重飞和[纪录](../../../.qa/upgrade17/kite-on-the-wind/perf.json)。没有长期留存或无限种子保证。 |
| D7 美术 | [原燕子](../../../.qa/upgrade17/kite-on-the-wind/mouse-new.png)、[新纸鸢](../../../.qa/upgrade17/kite-on-the-wind/unlocked.png)、[动态线绳](../../../.qa/upgrade17/kite-on-the-wind/gold390.png)与[结算](../../../.qa/upgrade17/kite-on-the-wind/touch-clear.png)。短横屏的旗距较紧，翼面临近时用短横线补示边界。 |
| D9 运行 | [实际帧采样](../../../.qa/upgrade17/kite-on-the-wind/perf.json)、[存储降级](../../../.qa/upgrade17/kite-on-the-wind/storage.json)、[加载恢复](../../../.qa/upgrade17/kite-on-the-wind/lobby.json)。有少量长帧，未做真机热降频、长时间后台或线上网络与统计验证。 |
| D10 适配 | 八语各 106 键，检查 [72 组布局](../../../.qa/upgrade17/kite-on-the-wind/matrix.json) 和 [结算](../../../.qa/upgrade17/kite-on-the-wind/result.json)，中英语义重点核对，其他语言为覆盖和布局抽查。仅本机 Chrome 与模拟触摸，未实测 iOS、Android、其他浏览器、系统放大字体、真实安全区与读屏。 |
