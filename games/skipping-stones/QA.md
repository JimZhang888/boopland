# 打水漂 · 1.0.0 验收记录

2026-12-16，Codex 第 02 会话。休闲，面向想用一根手指玩短局、练准度的玩家。每投预期约 2–6 秒，瞄准不限时。按 [九维规则 v2.2](../../docs/game-rating-rules.md) 提供分项证据，统一评分、榜单和海报归主会话。无音乐或音效。当前为未提交工作区版本，[17 个运行文件与清单的 SHA-256](../../../.qa/skipping-stones/build.json) 不含本报告。入口为 [index.html](index.html)，八语登记建议见 [catalog-entry.json](catalog-entry.json)。

## 怎样投

- 从水面任意处向箭头方向划。竖屏向上，横屏向右。长划增力，斜划瞄准，先向一侧鼓出再回到瞄准线可以加旋。沿原路退回起点再松手取消。可慢划停住观察，松手才投。
- 白点表示触水，末尾的 × 是下沉点，不再算一跳。普通圈接受任意一次触水，双圈仅接受 ×。要在一投内满足上方全部条件。预览出现 ✓ 表示可过，★ 表示达到金星。圈心内半径为金星区，非圈关要比每个已列目标多 2 跳或 4 米。多圈结算显示最偏的一次距圆心的上界。
- 荷花池静水，秋日溪流每跳侧推，落日晚湖在 13 米之后的接触处反向推。物理见 [engine.js](engine.js)。抛物线交点按重力和离水速度解析求解，接触后按材质和自旋衰减，剩余速度低于 3.08 m/s 时沉水。量距用正前方投影，速度与帧率不参与手势判分。这是简化的游戏模型。
- 通过第 4、10 关分别解锁碧玉、金沙。左上方关卡按钮可回选，右上奖杯进三个水域的自由投掷。保存键为 `boopland:skipping-stones:v1`，保存通关和金星、选中关卡、石头、模式及各水域的跳数和距离纪录。飞行中刷新重回本关起手态。浏览器禁止存储时本次会话仍可推进。
- 普通首投可径直长划。测试按水面主轴的 38% 与 235 CSS px 中较小者作为 100% 力度，起点取石头中心。下表角度是游戏面板值，实际手势向右侧或下方偏转该值除以 0.53 的度数。满力测试多划 2.5%。有旋时用 12 段弧，弦中点垂直偏移为满力长度乘以（0.025 + 0.21 × 旋转绝对值 / 100），负旋转向左或向上。具体轨迹见 [base.cjs](../../../.qa/skipping-stones/base.cjs)。

## 验证边界

Windows，本机 Chrome 158.0.8127.108 无头模式，Playwright Core，随机回环端口。所有测试资料在 [独立 QA 目录](../../../.qa/skipping-stones/)。按该目录作为工作目录执行各个 `node *.cjs` 脚本，依赖旁边 p4art/node_modules。原画用内置 imagegen 两次生成，透明封面与九格角色道具图，导出为独立 WebP。见 [完整提示词](../../../.qa/skipping-stones/prompts.txt)、[导出脚本](../../../.qa/skipping-stones/export.cjs)、[小尺寸参照](../../../.qa/skipping-stones/crops.png)。测试工具及截图不随网页加载。

**正常 UI 自动化**　[campaign.cjs](../../../.qa/skipping-stones/campaign.cjs) 读取预先算出的手势数值，实际通过鼠标或 CDP 触摸事件操作。没有预置或修改存档、改时钟、调用游戏函数或绕过解锁。作者了解实现，属于已知解验证，不代表首次接触的真人测试或通关率。两次独立空档均先点锁定石头，短划 14% 得 0 跳并失败，再重试。从第一关连续走到最后，含暂停读数冻结、继续、第 11 关刷新、三投自由模式、刷新核对纪录、重新选关和从帮助页返回大厅。[HTTP 鼠标记录](../../../.qa/skipping-stones/mouse.json) 为 1280×720，115.020 秒。[file 模拟触摸记录](../../../.qa/skipping-stones/touch.json) 为 390×844，118.998 秒。两组 24 关的跳数、显示距离、星级逐项相同，均取得 21 颗金星。自由投掷两次最佳分开保存，为 12 跳、39.3 m。[最终日志](../../../.qa/skipping-stones/final.log)

| 关 | 石 | 力度 % | 角度 ° | 旋转 % | 两组实测 | 结果 | 结算截图 |
| ---: | --- | ---: | ---: | ---: | --- | --- | --- |
| 1 | 青纹 | 100 | 0 | 0 | 7 跳  ·  25.0 m | 金星 | [鼠标](../../../.qa/skipping-stones/mouse-end1.png) · [触摸](../../../.qa/skipping-stones/touch-end1.png) |
| 2 | 青纹 | 100 | 0 | 0 | 7 跳  ·  25.0 m | 金星 | [鼠标](../../../.qa/skipping-stones/mouse-end2.png) · [触摸](../../../.qa/skipping-stones/touch-end2.png) |
| 3 | 青纹 | 100 | 14 | 0 | 7 跳  ·  24.2 m | 金星 | [鼠标](../../../.qa/skipping-stones/mouse-end3.png) · [触摸](../../../.qa/skipping-stones/touch-end3.png) |
| 4 | 青纹 | 100 | 0 | 0 | 7 跳  ·  25.0 m | 金星 | [鼠标](../../../.qa/skipping-stones/mouse-end4.png) · [触摸](../../../.qa/skipping-stones/touch-end4.png) |
| 5 | 碧玉 | 100 | -11 | -45 | 10 跳  ·  27.8 m | 金星 | [鼠标](../../../.qa/skipping-stones/mouse-end5.png) · [触摸](../../../.qa/skipping-stones/touch-end5.png) |
| 6 | 碧玉 | 58 | 0 | 0 | 5 跳  ·  11.8 m | 金星 | [鼠标](../../../.qa/skipping-stones/mouse-end6.png) · [触摸](../../../.qa/skipping-stones/touch-end6.png) |
| 7 | 碧玉 | 88 | 10 | 0 | 8 跳  ·  20.7 m | 金星 | [鼠标](../../../.qa/skipping-stones/mouse-end7.png) · [触摸](../../../.qa/skipping-stones/touch-end7.png) |
| 8 | 碧玉 | 100 | 0 | 0 | 8 跳  ·  24.2 m | 通过 | [鼠标](../../../.qa/skipping-stones/mouse-end8.png) · [触摸](../../../.qa/skipping-stones/touch-end8.png) |
| 9 | 青纹 | 100 | -10 | 0 | 7 跳  ·  24.6 m | 金星 | [鼠标](../../../.qa/skipping-stones/mouse-end9.png) · [触摸](../../../.qa/skipping-stones/touch-end9.png) |
| 10 | 碧玉 | 90 | 16 | 0 | 8 跳  ·  20.7 m | 金星 | [鼠标](../../../.qa/skipping-stones/mouse-end10.png) · [触摸](../../../.qa/skipping-stones/touch-end10.png) |
| 11 | 金沙 | 100 | 0 | 0 | 6 跳  ·  30.0 m | 通过 | [鼠标](../../../.qa/skipping-stones/mouse-end11.png) · [触摸](../../../.qa/skipping-stones/touch-end11.png) |
| 12 | 碧玉 | 80 | -8 | 0 | 7 跳  ·  18.1 m | 金星 | [鼠标](../../../.qa/skipping-stones/mouse-end12.png) · [触摸](../../../.qa/skipping-stones/touch-end12.png) |
| 13 | 碧玉 | 92 | 0 | 0 | 8 跳  ·  22.1 m | 金星 | [鼠标](../../../.qa/skipping-stones/mouse-end13.png) · [触摸](../../../.qa/skipping-stones/touch-end13.png) |
| 14 | 碧玉 | 100 | -2 | 0 | 8 跳  ·  24.2 m | 金星 | [鼠标](../../../.qa/skipping-stones/mouse-end14.png) · [触摸](../../../.qa/skipping-stones/touch-end14.png) |
| 15 | 青纹 | 70 | -16 | 0 | 5 跳  ·  14.9 m | 金星 | [鼠标](../../../.qa/skipping-stones/mouse-end15.png) · [触摸](../../../.qa/skipping-stones/touch-end15.png) |
| 16 | 碧玉 | 100 | 12 | -45 | 10 跳  ·  28.3 m | 金星 | [鼠标](../../../.qa/skipping-stones/mouse-end16.png) · [触摸](../../../.qa/skipping-stones/touch-end16.png) |
| 17 | 青纹 | 100 | 12 | 0 | 7 跳  ·  24.4 m | 金星 | [鼠标](../../../.qa/skipping-stones/mouse-end17.png) · [触摸](../../../.qa/skipping-stones/touch-end17.png) |
| 18 | 碧玉 | 64 | 4 | 45 | 7 跳  ·  15.8 m | 金星 | [鼠标](../../../.qa/skipping-stones/mouse-end18.png) · [触摸](../../../.qa/skipping-stones/touch-end18.png) |
| 19 | 碧玉 | 100 | -5 | 75 | 11 跳  ·  31.8 m | 金星 | [鼠标](../../../.qa/skipping-stones/mouse-end19.png) · [触摸](../../../.qa/skipping-stones/touch-end19.png) |
| 20 | 碧玉 | 100 | 0 | -45 | 10 跳  ·  28.6 m | 通过 | [鼠标](../../../.qa/skipping-stones/mouse-end20.png) · [触摸](../../../.qa/skipping-stones/touch-end20.png) |
| 21 | 青纹 | 100 | 8 | -100 | 10 跳  ·  34.0 m | 金星 | [鼠标](../../../.qa/skipping-stones/mouse-end21.png) · [触摸](../../../.qa/skipping-stones/touch-end21.png) |
| 22 | 碧玉 | 68 | 8 | 100 | 10 跳  ·  20.9 m | 金星 | [鼠标](../../../.qa/skipping-stones/mouse-end22.png) · [触摸](../../../.qa/skipping-stones/touch-end22.png) |
| 23 | 青纹 | 100 | -7 | -45 | 8 跳  ·  28.0 m | 金星 | [鼠标](../../../.qa/skipping-stones/mouse-end23.png) · [触摸](../../../.qa/skipping-stones/touch-end23.png) |
| 24 | 碧玉 | 100 | -6 | 100 | 12 跳  ·  34.9 m | 金星 | [鼠标](../../../.qa/skipping-stones/mouse-end24.png) · [触摸](../../../.qa/skipping-stones/touch-end24.png) |


**纯逻辑验证**　[solve.cjs](../../../.qa/skipping-stones/solve.cjs) 按解锁顺序枚举角度、旋转和力度，[24 关均找到金星解](../../../.qa/skipping-stones/solutions.json)。不把搜索结果算作界面实玩。[physics.cjs](../../../.qa/skipping-stones/physics.cjs) 对每关一条金星轨迹以 15、24、30、60、90、120、144 Hz 取样，共 41,086 个时间样本、221 个交点，终点和跳数一致。另扫描 178,605 组投掷，最远约 39.366 m。圆周内外各 0.000001 m 和正压线分别命中、未命中和命中。飞越圈但没有接触无效，双圈的非下沉接触无效。青纹、碧玉、金沙在静水满力零旋时分别为 7、8、6 跳，满旋为 10、12、8 跳。[原始结果](../../../.qa/skipping-stones/physics.json)

**布局与注入**　[matrix.cjs](../../../.qa/skipping-stones/matrix.cjs) 预置已通 24 关的存档，在第 24 关通过指针瞄准、释放，在取得飞行快照后跳进动画时钟检查结算。覆盖 320×568、360×640、390×844、568×320、844×390、768×1024、1024×768、1280×720、1920×1080 与 zh-CN、en、ja、ko、fr、de、es、pt-BR 的全组合。起手、帮助、选关、暂停、自由菜单、瞄准、飞行、成功、失败共 648 个状态，[记录](../../../.qa/skipping-stones/matrix.json) 和 [日志](../../../.qa/skipping-stones/matrix.log) 无检测到的页面滚动、主要 DOM 控件越界、碰撞或丢失手势。长帮助及窄屏关卡页允许弹层内部滚动。脚本不探测画布内图形重叠，另抽看了中德法等截图。中英文校对主要语义，其余语言检查键、关键动态文字和版式，未做母语审校。

**故障和恢复**　[edge.cjs](../../../.qa/skipping-stones/edge.cjs) 中阻断或延迟资源、注入坏 JSON、非法进度、禁用存储用于异常验证。[实测](../../../.qa/skipping-stones/edge.json) 慢加载 85% 可返回德语大厅，图片请求中断后点击公共重试恢复，坏档回到第 1 关，禁用存储与减少动态效果下可进第 2 关。还测试了无效点按、touchCancel、飞行中竖转横、暂停后第二个标签页写入语言设置，德语切到日语时均为 2 跳、13.1 m，继续后以 7 跳完成。320×568 上同轨迹 201 ms 与 1577 ms 的模拟触摸均为 8 跳、23.3 m。无头 Chrome 冻结命令未发出可见性事件，[单独注入 document.hidden 和 visibilitychange](../../../.qa/skipping-stones/lifecycle.cjs) 验证恢复时仍暂停，另逐语实际从帮助返回，八次均保留 lang。[结果](../../../.qa/skipping-stones/lifecycle.json)

**大厅与封面**　集成人登记后只读联调。[lobby.cjs](../../../.qa/skipping-stones/lobby.cjs) 在休闲分类搜“打水漂”，实际检查 [308×187](../../../.qa/skipping-stones/lobby1440.png)、[174×138](../../../.qa/skipping-stones/lobby390.png)、[139×104](../../../.qa/skipping-stones/lobby320.png) 及 [844 宽](../../../.qa/skipping-stones/lobby844.png)，尾巴、石头与水花完整。透明封面以 #fcf2df 承底。分别延迟入口和必需图片，在 0%、85% 返回，再正常进入、返回、浏览器后退和前进，查询与分类保持，大厅 HTML 共请求 1 次。[日志](../../../.qa/skipping-stones/lobby.json) · [框架内游戏](../../../.qa/skipping-stones/lobby-game.png)。单屏搜索结果无法验证多页深滚动位置。

## 九维证据与局限

| 编号 | 直接观察与证据 | 局限 |
| --- | --- | --- |
| D1 核心乐趣 | [短划失败](../../../.qa/skipping-stones/touch-fail.png) 后满力直划 7 跳，换碧玉弧投能在 [末关](../../../.qa/skipping-stones/touch-end24.png) 同时穿过三圈。第 6 关需要主动减力。 | 已知解，未采集玩家口碑。 |
| D2 操作反馈 | [划弧预览](../../../.qa/skipping-stones/mouse-aim24.png)、[弹跳水花](../../../.qa/skipping-stones/mouse-flight7.png)、[暂停](../../../.qa/skipping-stones/touch-pause.png) 与灰色重试落点均有对应状态。通过仅在湖面拦截触摸起始，修复快划后紧接的暂停点按丢失。 | 手机触摸由 Chrome 模拟，无实体屏触感数据。 |
| D3 引导 | [首屏](../../../.qa/skipping-stones/touch-start.png) 给出方向与跳数，[帮助](../../../.qa/skipping-stones/touch-help.png) 说明回退取消、旋转和双圈，失败提示按短投、过投、偏离给建议。 | 手势曲率仍需几次练习，未做新手盲测。 |
| D4 难度公平 | [逐关解](../../../.qa/skipping-stones/solutions.json) 和两套完整输入验证，初版第 21、24 关金星采样不足后已调位并重测。 | 第 24 关采样中金沙石不够 9 跳，需换石。没有长期难度统计。 |
| D5 流程 | [选关留星](../../../.qa/skipping-stones/touch-all.png)、[自由纪录](../../../.qa/skipping-stones/touch-free.png)、第 11 关和纪录刷新、加载失败重试均覆盖。 | 不续存半空轨迹，禁用存储后无法跨刷新恢复。 |
| D6 深度 | 水流、反向推力、双圈下沉、多圈连中和分项纪录提供不同目标。[溪流瞄准](../../../.qa/skipping-stones/touch-aim12.png) · [反流多圈](../../../.qa/skipping-stones/mouse-end24.png) | 固定水域与有限速度，纪录有上限。 |
| D7 美术 | [封面](cover-play.webp)、[起手](../../../.qa/skipping-stones/mouse-start.png)、[实玩](../../../.qa/skipping-stones/mouse-flight1.png)、[结算](../../../.qa/skipping-stones/mouse-end24.png) 使用一致领巾、石纹与三种标志，轨迹与波纹按交点绘制。 | [短横屏](../../../.qa/skipping-stones/end-fr568.png) 后段落点较密。 |
| D9 性能稳定 | [perf.cjs](../../../.qa/skipping-stones/perf.cjs) 在 1280×720 采集浏览器 rAF 回调间隔，12 局自由抛投加 15 次飞行中重试共 57.275 秒。启动至就绪一次为 111 ms，7,342 个飞行间隔中位 6.9 ms，P95 为 7 ms，最大 13.9 ms，无脚本错误。[日志](../../../.qa/skipping-stones/perf.json) | 回调不是实际显示帧，结果仅限此次回环和无头 Chrome。 |
| D10 适配与语言 | [小屏德语](../../../.qa/skipping-stones/end-de320.png)、[横屏法语](../../../.qa/skipping-stones/end-fr568.png)、[旋转途中](../../../.qa/skipping-stones/rotate.png)、[切语言](../../../.qa/skipping-stones/language.png)，八语返回路径已点击。 | 未测 iOS、安全区真机、Safari、Firefox、系统大字体、读屏完整流程；投掷需要触摸或鼠标。 |

声音 D8 依规则排除。无提交、部署或共享文件改动。后续改动判定、触摸处理或关卡布局时应重跑两次完整路径。