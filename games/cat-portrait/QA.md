# 猫咪照相馆 · 实现与验收

2026-12-16，Codex 第 06 个独立开发会话自测。游戏版本 1.0.0，开发起点 13e9880，当前为新增、未提交目录。按 [评分规则 v2.2](../../docs/game-rating-rules.md) 提供九维实测证据，未自行给分。大厅登记、最终评分与海报由主会话处理。

[直接打开游戏](index.html) · [清单记录](catalog-entry.json) · [版本文件 SHA-256](../../../.qa/cat-portrait/build.txt) · [完整测试目录](../../../.qa/cat-portrait/)

## 操作复现

- 休闲短局，面向想拍猫、收集表情或挑战时机的玩家。每组一个快门，第一下道具才启动 18、16、15、14 秒四档倒计时。点左上返回，点委托编号任选一组，重拍立即重置。帮助、相册、委托选择、暂停都会冻结取景。键盘 1、2、3 用道具，空格拍照，Esc 暂停或返回。
- 点气泡同款道具，同时吸引喜欢它的猫。正常反应时间为逗猫棒 0.8 秒、摇铃 0.3 秒、鱼干 1.3 秒，同一件道具冷却 0.65 秒。先用慢的，再用快的。转头期间气泡下的进度线增长，看镜头时缩短。第 7 组起 Z 多等 1.5 秒，第 13 组起 ! 只专注 1.3 秒，第 19 组起同一气泡两个图案代表二选一，第二次命中会重新计时。
- 第一组点逗猫棒，约 1.2 秒按快门可拍到双猫抬爪。只摇铃或开局直接拍就会得到花絮。最后一组先给鱼干，约 2.5 秒后用逗猫棒、再过半秒摇铃，约第 3.78 秒拍。等所有气泡都亮 ★ 最稳。各组输入时刻可查 [routes.json](../../../.qa/cat-portrait/routes.json)，时间为相对第一次道具的秒数，0、1、2 分别代表逗猫棒、摇铃、鱼干。
- 全员 ✓ 或 ★ 才成功。每只普通看镜头 80 分，金星笑脸 100 分，其他 0 分，平均后四舍五入。成功得一星，全员金星、使用次数不超过右侧目标各加一星。目标取覆盖所有偏好的最少道具数。倒计时结束自动拍。没有音乐或音效。
- 结算可以保存花絮和成功照，也可直接下载。照片是快门点击时的 1080 × 792 画布编码，Chrome 使用 WebP。拍摄引导、闪动的道具和气泡不入相。点击相册缩略图可放大、下载或二次确认删除。最多 24 张，不自动覆盖旧照。满册后可先删图再返回保存。
- 存储键 `boopland:cat-portrait:v1` 保存所选组和最佳星级，`boopland:cat-portrait:v1:prints` 保存照片和逐条校验值。刷新回到该组起点，未收入相册的临时照片不会恢复。坏字段跳过，无法解析的整份 JSON 回退空记录。存储异常会提示仅在当前页保留。不同源和 file/HTTP 不共享相册，多标签同时写入没有合并。

## 美术与接入

- [封面](cover-play.webp)及[操作素材](assets/)使用内置 image_gen 生成透明原稿，[完整提示词](../../../.qa/cat-portrait/prompts.md)、[封面原稿](../../../.qa/cat-portrait/cover.png)、[道具原稿](../../../.qa/cat-portrait/tools.png)与 [Sharp 导出脚本](../../../.qa/cat-portrait/export.cjs)留在测试目录。封面取自首组羽毛引导双猫抬爪的玩法。640 × 392 透明 WebP，底部透明，清单选用 #fcf2df。[308 × 187、174 × 138、139 × 104 并排比较](../../../.qa/cat-portrait/comparison.png)以两张定稿为参考，尚未在实际大厅注册。
- [paint.js](paint.js) 按每帧姿态绘制七种毛色、眼睑、瞳孔、耳尖、领巾、帽子、抬爪和尾巴。道具运动与瞳孔追视共享轨迹，[studio.js](studio.js) 给出姿态、表情及计分，[game.js](game.js) 使用最后提交的画面和同一份判定。画布不绘制外部文件图像，file 直开也能导出。
- 纯静态相对路径，引入共同 i18n、加载器与统计，加载器计 5 个启动脚本和四张必需道具图。无自行添加的远端请求或运行时依赖。清单键与 time-mender 对齐，七语本地化标题与游戏内一致，无排名字段。

## 验收环境与方法

Windows NT 10.0.26300、i7-13700KF、Chrome 158.0.8127.108 无头、Node 24.15.0、Playwright Core 1.66.0。在 `D:/boopland/.qa/cat-portrait/` 运行脚本，[base.cjs](../../../.qa/cat-portrait/base.cjs) 使用已有的 ../p4art/node_modules 和本机 Chrome，HTTP 为回环临时随机端口下的 /site 子路径。测试工具仅用于验收。下文区分正常 UI 自动化、模拟触摸、注入和纯逻辑计算。开发者已知规则，未做独立新玩家盲测。

### 正常 UI 输入与模拟触摸

- [play.cjs](../../../.qa/cat-portrait/play.cjs) 运行 `node play.cjs` 为 file 1280 × 720 鼠标，`node play.cjs touch` 为 HTTP 390 × 844、DPR 2 模拟触摸。每次新上下文开局先直接拍失败，点重试，然后依照离线算好的时序正常点击，逐组通过结算按钮推进到 24，刷新检查 72 星和第 1、12、24 组照片。全程没有改时钟、关卡、输入结果或存档。自动操作时长不代表玩家耗时。
- 最终复测鼠标 82.624 秒、模拟触摸 80.989 秒，均 24 组全 100 分三星。[鼠标逐次输入](../../../.qa/cat-portrait/mouse.json) · [鼠标日志](../../../.qa/cat-portrait/mouse.log) · [触摸逐次输入](../../../.qa/cat-portrait/touch.json) · [触摸日志](../../../.qa/cat-portrait/touch.log) · [桌面完成](../../../.qa/cat-portrait/mousecomplete.png) · [手机完成](../../../.qa/cat-portrait/touchcomplete.png)。
- [extra.cjs](../../../.qa/cat-portrait/extra.cjs) 模拟触摸第 3 组给鱼干后故意晚拍，拍到[集体哈欠](../../../.qa/cat-portrait/yawn.png)。第 24 组改为铃、棒、鱼的[错误顺序](../../../.qa/cat-portrait/bad-order.png)，相近拍摄时间只得 32 分，2/5 看镜头。另一标签调用公共语言接口，验证已开始的游戏保持道具次数并携日语链接。[日志](../../../.qa/cat-portrait/extra.log)。

### 输入边界、图像核对与存储故障

- [edges.cjs](../../../.qa/cat-portrait/edges.cjs) 和 [实测日志](../../../.qa/cat-portrait/edges.log)。CDP 分别对道具和快门发 touchStart、touchCancel，未使用道具或拍摄。模拟触摸点错道具后[暂停](../../../.qa/cat-portrait/paused.png)，等待 800 毫秒并旋转到 844 × 390，计时保持，继续后恢复；竖屏下保存花絮，刷新回看与下载字节相同，取消删除保留，确认删除再刷新为 0 张。
- 注入只读 click 捕获监听器，在游戏处理快门前对画布做同参数编码并读取气泡状态。5 次与结算照片逐字节一致，分数与气泡一致。第一组逗猫棒后约 [125 ms 转头](../../../.qa/cat-portrait/freeze-125.png) 0 分、[1180 ms 金星](../../../.qa/cat-portrait/freeze-1180.png) 100 分、[3620 ms 眨眼](../../../.qa/cat-portrait/freeze-3620.png) 0 分、[3830 ms 普通合格](../../../.qa/cat-portrait/freeze-3830.png) 80 分、[5530 ms 跳走](../../../.qa/cat-portrait/freeze-5530.png) 0 分。以上是点击前设定的等待量，包含浏览器调度偏差。
- 正常 UI 在第 24 组逐张存满 24 张，序列化后 2,794,655 字符。第 25 张提示[满册](../../../.qa/cat-portrait/full.png)，删一张返回后成功补存并通过刷新。故障注入另测了截断图像、非法字段、空值、残缺 JSON 和存储读写拒绝。[损坏记录](../../../.qa/cat-portrait/damaged.png)跳过，保留 4 张好照片，拒绝存储时页内相册可用且提示临时保存。未对整个系统浏览器配置做真实磁盘耗尽测试。

### 逻辑、适配与加载

- [solve.cjs](../../../.qa/cat-portrait/solve.cjs) 单独枚举道具顺序与 0.1 秒间隔，按 0.05 秒扫描拍摄时刻。[解表](../../../.qa/cat-portrait/solve.log)每组至少一条最少次数的全员金星路线，记录到的最短连续金星区间为 0.65 秒。[verify.cjs](../../../.qa/cat-portrait/verify.cjs) 在各组路线中点和前后 0.1、0.2 秒共验 120 次三星，另遍历七种姿态，核对清单、八语各 49 个键和五张透明素材。[逻辑日志](../../../.qa/cat-portrait/verify.log)。逻辑样本未计为浏览器通关。
- [matrix.cjs](../../../.qa/cat-portrait/matrix.cjs) 在 320 × 568、360 × 640、390 × 844、568 × 320、844 × 390、768 × 1024、1024 × 768、1280 × 720、1920 × 1080 九个 CSS 视口与 zh-CN、en、ja、ko、fr、de、es、pt-BR 八个 URL 语言，检查开局、帮助、失败、拍摄中、暂停、成功。开启减少动态效果，查边界、横向溢出、触区中心、44 像素按钮和返回语言。[432 项记录](../../../.qa/cat-portrait/matrix.json)无脚本标记问题，部分帮助说明需要弹层内部滚动。初版德语标题断字和计时换行已修正。[小竖屏](../../../.qa/cat-portrait/ui-320-de-start.png) · [短横屏](../../../.qa/cat-portrait/ui-568-de-result.png) · [平板](../../../.qa/cat-portrait/ui-768-zh-CN-live.png)。
- [dialogs.cjs](../../../.qa/cat-portrait/dialogs.cjs) 通过公共语言 API 切换，另查选组、已存照片、相册、回看和删除的面板边界与固定按钮。[360 项记录](../../../.qa/cat-portrait/dialogs.json)。中英文重点复核，日文和德文抽查，其他语言以键覆盖与布局为主，未经母语审校。
- [loading.cjs](../../../.qa/cat-portrait/loading.cjs) 经网络拦截给相机图加延迟和主动中断。[慢加载 96%](../../../.qa/cat-portrait/loader-slow.png)、[失败重试](../../../.qa/cat-portrait/loader-retry.png)、加载中退出、启动后弹层及页头返回、file 法语、HTTP 日语与韩语、历史后退前进均通过。[日志](../../../.qa/cat-portrait/loading.log)含刻意失败和离开页面取消下载。尚未联测正式大厅卡片和同源框架中的页码、筛选、滚动恢复。
- [life.cjs](../../../.qa/cat-portrait/life.cjs) 关闭自动聚焦模拟后，在无头 Chrome 切换标签和最小化测试窗口。早期只依赖页面隐藏，观察到窗口失焦而 hidden 仍为 false。补上窗口失焦处理，复测两种操作后均显示暂停，等待 300 毫秒计时未变，能继续。[事件记录](../../../.qa/cat-portrait/life.log)。单独通过 CDP 发 frozen/active 没有产生隐藏、失焦或暂停弹层，不能据此认定系统强制冻结会进入手动暂停。循环对单帧时间差设 0.1 秒上限。
- [perf.cjs](../../../.qa/cat-portrait/perf.cjs) 在 1280 × 720 测键盘、暂停中切语言、注入 hidden 与 visibilitychange 后暂停，随后连续五猫第 24 组三局，包含两次重拍与[倒计时自动拍照](../../../.qa/cat-portrait/timeout.png)。[性能日志](../../../.qa/cat-portrait/perf.log)记录 32.256 秒内 4,631 个 rAF 间隔，中位数 6.9 ms，P95 7.0 ms，最大 69.5 ms，超过 50 ms 一次。仅为本机浏览器回调采样，包含结算与测试环境干扰，不能推断手机实际显示帧率。

## 九维证据和限制

| 维度 | 可复核观察 | 不足或未验证范围 |
| --- | --- | --- |
| D1 核心乐趣 | 第 24 组同用三件道具，改变顺序使[错误路线](../../../.qa/cat-portrait/bad-order.png)的 32 分变为[正确路线](../../../.qa/cat-portrait/mouseresult24.png)的 100 分。 | 早期同偏好组合解法直观，主要练快门。 |
| D2 操作反馈 | [转头](../../../.qa/cat-portrait/freeze-125.png)、[眨眼](../../../.qa/cat-portrait/freeze-3620.png)、[跳走](../../../.qa/cat-portrait/freeze-5530.png)的拍摄状态与结果一致，取消触摸未误拍。 | 道具为点击后自动挥动，不支持手画轨迹。 |
| D3 引导 | [开局提示](../../../.qa/cat-portrait/mousestart.png)给出匹配和拍摄条件，[失败页](../../../.qa/cat-portrait/mousefail.png)说明原因和均分。 | 全部星级细则需看帮助或结算。 |
| D4 难度公平 | [24 组可解时序](../../../.qa/cat-portrait/routes.json)与两条正常输入通关记录相互印证，错误操作可立即重拍。 | 第 11 组和后期金星窗口较短，未测普通玩家成功率。 |
| D5 流程 | [24 组 72 星](../../../.qa/cat-portrait/touchcomplete.png)和[相册回看](../../../.qa/cat-portrait/touchalbum.png)经过刷新核验。 | 不恢复中途倒计时，需手动收藏照片。 |
| D6 持续价值 | 组合同步、慢反应、短专注与二选一偏好，追求最少次数和[收藏花絮](../../../.qa/cat-portrait/yawn.png)。 | 固定 24 组，熟悉后可以背时序。 |
| D7 美术 | [封面对照](../../../.qa/cat-portrait/comparison.png)、[双猫特写](../../../.qa/cat-portrait/mousestage1.png)、[五猫同框](../../../.qa/cat-portrait/mousestage24.png)都可辨认道具、配饰和姿态。 | 角色共用基础骨架，短横屏下双图标气泡较小。 |
| D9 稳定性 | [性能采样](../../../.qa/cat-portrait/perf.log)、[满册与故障恢复](../../../.qa/cat-portrait/edges.log)、[加载重试](../../../.qa/cat-portrait/loading.log)。 | 无头 Chrome 样本有限。浏览器配额与同源其他存储都会影响可存数量。 |
| D10 适配与语言 | [主流程矩阵](../../../.qa/cat-portrait/matrix.log)与[相册委托矩阵](../../../.qa/cat-portrait/dialogs.log)共 792 项，包含八语和短横屏。 | 未测实体触屏、刘海安全区、Safari、Firefox、读屏器、超大系统字体和线上统计。 |

D8 按规则排除。以上记录仅用于主会话复核，不代表公开榜单评分或实际玩家评价。

