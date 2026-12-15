# 气球快递员 · 1.0 自测记录

2026-12-16，Codex 第 08 会话。基线 `13e98809bfa7ad4eb19cfd03239237920e6338e2`，本目录新增、未提交。[入口](index.html) · [清单对象](catalog-entry.json) · [文件 SHA-256](../../../.qa/balloon-parcel/build.txt) · [本机证据目录](../../../.qa/balloon-parcel/)。评分按 [v2.2](../../docs/game-rating-rules.md) 留证，由主会话统一判断。未改公共文件，未提交或部署。

## 上手与复现

单人短局动作游戏，面向喜欢惯性控制、精准降落的休闲玩家。每单通常按 6–12 秒设计，40 秒限时。进入后先看风和屋顶，点击 ＋ 或 − 才开始。方向键 ↑↓、W/S、键盘加减均可用。Esc 暂停，R 重试。点左上关号回看已解锁订单，点问号看手册。无音乐。

- 包裹底边中心决定风层。横向随风，层间平滑过渡。橙色区额外向上托举。静风竖向 2 球保持、3 球上升、4 球快升、1 球缓降、0 球急降，增减后有惯性。虚线用同一方程预测不再操作时未来 3 秒，标 ✓ 为预期轻落，! 为风险。上边界限制升高，飞离左右边界或超时失败。
- 柯基需要保护的是箱子。箱底两侧各 14 逻辑单位参与楼体碰撞，绳和气球不作独立障碍物碰撞。箱底中心从上方越过垫面且在垫内才可签收，包括恰好压在边界。只擦到箱角或撞到侧壁失败。中央括号标出精准区。送达、轻落、精准各一星，三个条件同时满足才三星。蛋糕轻落上限 70，超过 107 破损。鲜花随风系数 1.16、响应快，阈值 79 / 124。玻璃杯系数 0.92、惯性大，阈值 48 / 88，单球稳定下降速度为 58，需要补球缓冲。碰到飞信后成功签收才计入独立收藏。
- 第一单简易解可点 ＋，约 3.25 秒、3.42 秒各点一次 −，实测 [file 三星](../../../.qa/balloon-parcel/file-win.png)。收信解按 0、1.2、5.6、7.2 秒依次 ＋ − − ＋。直接点 − 会[撞楼](../../../.qa/balloon-parcel/loss-file.png)。改为 ＋，1.2 秒 −，约 6.4 秒连续两次 −，会[硬着陆](../../../.qa/balloon-parcel/fast.png)。[边缘对照](../../../.qa/balloon-parcel/rim.log)中，起飞后等 4.62 秒再分隔 200ms 点击两次 − 会[擦边](../../../.qa/balloon-parcel/edge.png)，提前至 4.39 秒会[轻落两星](../../../.qa/balloon-parcel/near.png)。时间仅供复现，按帧调度会有小幅误差。
- 24 单依次解锁，1–6 熟悉三种货物，7–12 换层穿过逆风，13–18 借热流，19–24 组合逆风、双楼、热流和窄垫。通关后保留各单最高星和已收信的并集。键 `boopland:balloon-parcel:1`，只接受连续合法记录，读取时检查类型和范围，不做防作弊验证。刷新从最新解锁订单起飞，不存半途位置。存储拒绝时当页有效。

## 环境与复跑

Windows 10.0.26300，i7-13700KF，Node 24.15.0，Playwright Core 1.66.0 驱动本机无头 Chrome 158.0.8127.108。脚本依赖相邻的 `../p4art/node_modules`，HTTP 只监听 127.0.0.1 随机端口。程序本身无安装步骤。测试者了解规则，浏览器脚本按预先计算的路线操作，未做真人盲测、实体手机、Safari、Firefox 或线上统计验收。八语检查了字典、动态内容与布局，中英文逐项核读，其他六语未由母语者校对。

```powershell
Set-Location D:/boopland/.qa/balloon-parcel
node solve.cjs
node physics.cjs
node play.cjs mouse
node play.cjs touch
node matrix.cjs
node variants.cjs
node flow.cjs
node edges.cjs
node rim.cjs
node loader.cjs
node perf.cjs
```

- **正常 UI**　[play.cjs](../../../.qa/balloon-parcel/play.cjs) 在独立空白环境，鼠标 1280×720、触屏模拟 390×844，实际按钮坐标与实际时钟，不改进度、游戏状态、时间或规则。预计算的 [paths.json](../../../.qa/balloon-parcel/paths.json) 用 period / 120 秒为间隔，p 中 1 为 ＋、−1 为 −、0 为等待。第一次全程各 24 单、119 次增减，均为 72 星 24 信，累计从起飞至弹窗分别 187.823、187.893 秒。[首轮鼠标](../../../.qa/balloon-parcel/before-mouse.json) · [首轮触摸](../../../.qa/balloon-parcel/before-touch.json)。随后修正逆风贴边时绳组裁切和提示、添加 freeze 事件处理，物理参数未变。终版结果见下方。
- **逻辑模拟及注入**　[solve.cjs](../../../.qa/balloon-parcel/solve.cjs) 以 0.4 秒为步长做有限束搜索，使用原引擎。[physics.cjs](../../../.qa/balloon-parcel/physics.cjs) 重放验证每单三星且收信。固定种子对后续点击施加独立 ±10 物理帧抖动，2,400 次重放中 2,212 次送达、2,005 次三星收信。该数字仅反映这些路线对时序扰动的敏感度。另直接构造接触前状态，508 个断言覆盖垫边、精准区、楼体、轻落及破损阈值。VM 内临时暴露绘制器的绳索数组，1,000 局随机增减合计 398,066 步、160,386 次有效变化，活动绳数与球数一致，有限值、长度及角度检查通过，绳长约 32.58–50.38，负载最大摆角约 0.301 弧度。[日志](../../../.qa/balloon-parcel/physics.log) · [数据](../../../.qa/balloon-parcel/physics.json)。
- **环境与故障注入**　[flow.log](../../../.qa/balloon-parcel/flow.log) 中测试五种坏档、拒绝存储、减少动效、多标签语言同步、方向切换自动暂停及恢复、重试、键盘、file 返回。前台 CDP 冻结未观察到暂停，额外派发 freeze 事件验证处理器。另在 [edges.cjs](../../../.qa/balloon-parcel/edges.cjs) 关闭焦点模拟后实际切到新标签，原页失焦、暂停并保留 3 球，切回仍暂停。该环境原页 visibility 为 visible，不能推断手机后台行为。[edges.log](../../../.qa/balloon-parcel/edges.log)。
- **加载与大厅**　[loader.cjs](../../../.qa/balloon-parcel/loader.cjs) 阻断 cake.webp 后出现重试并可恢复，延迟脚本在 56% 返回，另有 [15 秒慢网重试](../../../.qa/balloon-parcel/slow15.png)。只在本机浏览器响应中临时追加清单对象，搜索进入、入口等待中取消、资源等待中取消、开局返回、前进后退后搜索词仍在，清单只请求一次。[日志](../../../.qa/balloon-parcel/loader.log)。未验证公共清单正式合并后的排位、生产域名及非零滚动位置恢复。

## 终版全程复测

两条流程均从空进度按顺序玩到结局，最终 72 / 72 星、24 / 24 信，刷新后核对两项总数及第 24 单解锁。每次输入记录为方向和相对本局起飞的毫秒数。时长合计含结算等待，未包括点击下一单和重试之间的间隔。

| 输入 | 尝试 | 增减次数 | 合计 | 未满星及补测 |
|---|---:|---:|---:|---|
| [鼠标](../../../.qa/balloon-parcel/mouse.json) · [日志](../../../.qa/balloon-parcel/mouse.log) | 25 | 126 | 194.834 秒 | 20 单首次未居中，第二次三星 |
| [模拟触摸](../../../.qa/balloon-parcel/touch.json) · [日志](../../../.qa/balloon-parcel/touch.log) | 28 | 148 | 229.569 秒 | 6 单首次落速超轻落线，第二次三星。22 单前三次两星，第四次三星 |

时序差异会影响星级，尤其是玻璃订单。建议后续真人试玩优先看第 6、22 单减速提示是否够早。[终版结算](../../../.qa/balloon-parcel/mouse-win-24.png) · [完整订单](../../../.qa/balloon-parcel/mouse-grid.png)。

## 九维证据与不足

| 项目 | 可复核观察 | 边界 |
|---|---|---|
| D1 玩法 | 同样是第一单，提前稳住能[收信并送达](../../../.qa/balloon-parcel/mouse-win-1.png)，晚减球会擦边。 | 横向完全依赖风，失去有利风层可能需要重试。 |
| D2 操作 | [旋转暂停](../../../.qa/balloon-parcel/rotate.png)、球数上下限、软着陆速度和预测点同步反馈。 | 预测以之后不操作为前提，密集点击时需重新估计。 |
| D3 引导 | [初始提示](../../../.qa/balloon-parcel/1280.png)、落速警示、失败归因和帮助。 | 失去航线和超时共用提示，收信规则需打开手册。 |
| D4 公平 | 逐单实跑及 508 项边界断言，碰撞与预测共用 120 Hz 固定步进。 | 第 6 单抖动重放 100 次中仅 51 次保住三星和信，玻璃需要练习。 |
| D5 流程 | [最终签收](../../../.qa/balloon-parcel/touch-win-24.png)、[订单回选](../../../.qa/balloon-parcel/touch-grid.png)、重试、刷新恢复和坏档降级。 | 短局仅存完成成绩。 |
| D6 深度 | [第 9 单](../../../.qa/balloon-parcel/mouse-play-9.png) 穿过中层逆风，[第 23 单](../../../.qa/balloon-parcel/stress23.png) 两段热流后调高，飞信提供绕路目标。 | 固定航线，没有随机模式。 |
| D7 美术 | [卡片对照](../../../.qa/balloon-parcel/crop.png)、[桌面](../../../.qa/balloon-parcel/card1440.png)、[390](../../../.qa/balloon-parcel/card390.png)、[320](../../../.qa/balloon-parcel/card320.png)。角色、气球、货物和星垫延续到实机。 | 窄屏主要靠货物文字辨识箱面细节。 |
| D9 性能 | [perf.cjs](../../../.qa/balloon-parcel/perf.cjs) 写入前 22 单测试档，1280×720 第 23 单连续重试 12 次，期间暂停 4 次。29.752 秒录到 4,252 个 rAF 间隔，P50 6.9ms，P95 7ms，最大 178.2ms，超过 33.5ms 两次。[数据](../../../.qa/balloon-parcel/timing.json)。 | rAF 含暂停和截图开销，存在长帧，不代表真机帧率。 |
| D10 适配 | [matrix.json](../../../.qa/balloon-parcel/matrix.json) 在 320×568、360×640、390×844、568×320、844×390、768×1024、1024×768、1280×720、1920×1080 各切八语，飞行、暂停、选关、帮助共 288 组，未检出页面溢出、返回语言错误或主要触区不足。另以 [variants.cjs](../../../.qa/balloon-parcel/variants.cjs) 内存注入预览 4 个窄屏、8 语、24 单及 5 种失败，928 组外框无越界。 | 弹层正文可内部滚动，未覆盖屏幕阅读器和真实刘海安全区。 |

D8 依规则排除。画面使用内置 image_gen 生成原创透明图集与封面。[完整提示词](../../../.qa/balloon-parcel/art-prompts.md) · [角色与道具](../../../.qa/balloon-parcel/sprites.png) · [楼房](../../../.qa/balloon-parcel/buildings.png) · [封面原图](../../../.qa/balloon-parcel/cover.png) · [WebP 导出](../../../.qa/balloon-parcel/export.cjs) · [透明封面](cover-play.webp)。纸底由清单的 #fcf2df 透出。
