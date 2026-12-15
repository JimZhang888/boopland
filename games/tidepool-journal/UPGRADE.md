# 赶海日记 · 四季实测记录

2026-12-16，Codex 会话 15。基线 `d956085`，工作区未提交。沿用 [旧评](../../docs/game-ratings.md) 所载 77.8 的历史记录，本次不自行给分。面向喜欢观察和路线规划的休闲玩家，鼠标或触摸操作。每趟最多四份收获，时间由行动推进，可以随时停下来读图。

## 这次改了什么

- 旧版三片滩涂、六种生物，主要压力来自回岸倒计时。保留三片滩、每片五个独立点位、六种痕迹、三件工具、每趟洗牌、教学暂存、单孔一次、四格桶、压线回岸及晚归放生。
- 四季随选，每季 15 个观察位置，跨季有重访，合计 50 种。每个位置都有按**剩余分钟**标注的时间窗，星号标出的 12 个稀有位置包括只在剩 8 分或 4 分时开放的冬季目标。潮水随动作上移。观察、查图、读委托均免费，主动等潮一次推进 2 分钟，不用挂机。
- 每季六份委托。采齐一组并按时回岸得普通印，不失手、不等潮、满桶交付得金印。同季可中途改选委托。不同季切换或重开会先提示放归当前收获。季内 15 种全登记点亮纪念章，六金印再烫金。物种记录跨季共享。
- 图鉴里可标记目标，卡片列出海滩、时窗、痕迹、工具，登记后增加独立的外形辨认笔记。复用原六种生物和海星等本地美术，新增 43 张程序手绘 SVG，水际、不同滩面的观察点、出水、工具挥动和入桶都有反馈，支持减少动态效果。[全图版](../../../.qa/upgrade17/tidepool-journal/plates.png) 为 QA 排图。
- 原始 `boopland-tidepool-journal-v1` 不覆盖，按六个合法物种读取正安全整数，与 v2 计数取较大值。v2 保存图鉴、印章、目标与本趟位置顺序、操作序列、选择。恢复时重演合法步骤，拒绝伪造位置、重复采集、非法工具及已结束的序列。坏局丢弃，能读的收藏保留。教学隔离，结算先登记再保存下一趟起点，刷新结算页回到同一委托起点，不重复登记。禁止存储时界面提示仅本次有效。
- 本地相对路径、6 个启动脚本、共享八语、加载器和统计入口保留，未添加音频。封面 [cover-art-v2.webp](cover-art-v2.webp) 和纸色 `#fdeed5` 沿用。游戏目录的 [候选简介](upgrade-entry.json) 交主会话合并，旧的本地 lobby-entry 副本也已对齐。未改公共文件、评分、实际大厅登记，未提交或部署。

## 复现

1. 双击 [index.html](index.html) 或从静态服务器访问。开局点旗子标出的双孔和横足迹，依次用小铲、长夹，回岸即交第一份委托。另取鸟蛤、潮池虾且不等潮、不失手，可得金印。问号进入不计时教学，点双孔、小铲、回岸，原趟继续。
2. 点委托第 6 份。春季白鹭湾先取沙钱，去芦苇汊取扇贝，再去外礁池取章鱼，折返白鹭湾取招潮蟹。各次下手时剩 18、14、10、4 分钟，最后用 2 分钟回岸，恰好成功。若先走去外礁池，回程就错过沙钱的早窗。
3. 点季节章切冬季。图鉴点叶海龙标记，直达外礁池剩 14 分，先观察，连续等潮三次到 8 分，用抄网，剩 6 分回岸。也可按第四份委托走满桶路线。尝试在时窗外下手不消耗分钟。
4. 失败路径为春季先对蛏子误用长夹，再用小铲，去外礁池到剩 11 分。等潮两次后再等会提示晚归，选继续再回岸会放归。选重试重开。暂停键或 Escape 可查规则，暂停页提供重试。教学、取消重开和刷新均可检查保留状态。

## 证据与复跑

Windows 10.0.26300，Chrome 158.0.8127.108 无头模式，Node 24.15.0。日期按上海时间，日志首行为 UTC。浏览器脚本用 [base.cjs](../../../.qa/upgrade17/tidepool-journal/base.cjs) 调用指定本机 Chrome 和 `D:/boopland/.qa/p4art/node_modules/playwright-core`，静态服务仅绑定 127.0.0.1 随机端口。证据目录 [D:/boopland/.qa/upgrade17/tidepool-journal](../../../.qa/upgrade17/tidepool-journal/) 在仓库外，仅供本机复评。

|方式|实测结果|
|---|---|
|正常 UI 自动化|[play.cjs](../../../.qa/upgrade17/tidepool-journal/play.cjs) 使用预先求得的物种顺序，根据实际显示的痕迹标题定位乱序点位，逐次 click 或 tap。读取存档核对结果，不向游戏注入操作或进度。[中文鼠标](../../../.qa/upgrade17/tidepool-journal/mouse.log) 1280×720 连续 29.745 秒，[英文模拟触控](../../../.qa/upgrade17/tidepool-journal/touch.log) 390×844 连续 29.605 秒，中途[横屏](../../../.qa/upgrade17/tidepool-journal/touch-rotated.png)再转回。各自新档做教学、错工具、暂停、刷新、晚归告警取消及确认、救回、重试，再依次完成 24 趟金印委托。每份档 96 个登记、50 种非零、24 个金印、4 枚烫金章。刷新核验全部图鉴卡片和笔记。时间包含测试等待、截图，不代表玩家用时。|
|引擎|在游戏目录执行 `node --test shore.test.cjs`，[9 项通过](../../../.qa/upgrade17/tidepool-journal/engine.log)。旧五项改为按趟取真实位置及按时窗调整次序。另枚举每季 15×14×13×12 个四物种排列，按直接移动、无等待、无失误筛选，逐份委托用一条解在洗牌地图上实际执行、逐次恢复和回岸。日志前四列含从 0 开始的季节和委托、可行排列数、代表路线。春季首份 698 种，末份 1 种。另测时间窗外无损、拒绝坏局、八语各 213 键及占位符对应。|
|布局|[matrix.cjs](../../../.qa/upgrade17/tidepool-journal/matrix.cjs) 和 [日志](../../../.qa/upgrade17/tidepool-journal/matrix.log)。320×568、360×640、390×844、568×320、844×390、768×1024、1024×768、1280×720、1920×1080 逐一跑中英日韩法德西葡巴八语。每组检查当前地图、季节、委托、冬季末份、选中稀有、图鉴、暂停、结算，576 个状态。检查页面和主要容器边界、可见按钮中心命中、点位与时间牌裁切、弹窗横向溢出及返回链接。最终未报异常。|
|异常存储与独立入口|[edge.cjs](../../../.qa/upgrade17/tidepool-journal/edge.cjs) 和 [日志](../../../.qa/upgrade17/tidepool-journal/edge.log)。注入 v1 六种记录，蛏子 23→24，旧键原样保留。另注入坏 JSON、非法计数和重放、拒绝存储 getter。随后通过 UI 查图标记、等潮、暂存教学、取消换季、刷新、另一标签调用共享语言接口切日语、压线回岸。独立 [file 韩语](../../../.qa/upgrade17/tidepool-journal/file.png) 与 HTTP 英语返回成功。|
|压力与补充|[repeat.cjs](../../../.qa/upgrade17/tidepool-journal/repeat.cjs) 和 [日志](../../../.qa/upgrade17/tidepool-journal/repeat.log)。法语短横屏 15 次采集、Escape、确认重试，普通印和再试。另注入 visibilitychange 验证自动暂停及存档保持。[album.cjs](../../../.qa/upgrade17/tidepool-journal/album.cjs) 注入满图鉴与金印，320×568 检查八语共 480 张季节卡片含重访，图像解码、笔记和横向范围均通过，[日志](../../../.qa/upgrade17/tidepool-journal/album.log)。该注入只用于排版。|
|加载与返回|[lobby.cjs](../../../.qa/upgrade17/tidepool-journal/lobby.cjs) 和 [日志](../../../.qa/upgrade17/tidepool-journal/lobby.log)。大厅搜索本作，拦截入口和主程序模拟等待，在 0% 和 70% 取消。拦截痕迹图片触发失败，解除后正常重试、操作、返回、浏览器后退恢复选择再前进，大厅页面请求一次，搜索与语言保留。独立西语页拦截翻译脚本后重试成功。上述脚本各自报告无页面脚本错误，无服务器 404。|

浏览器脚本在证据目录运行 `node play.cjs mouse`、`node play.cjs touch`、`node matrix.cjs`、`node edge.cjs`、`node repeat.cjs`、`node album.cjs`、`node lobby.cjs`。初测发现小竖屏长译名挤压、开局工具误亮、结算背景误报晚归，均已修正后复跑。

## 九维观察和局限

|维度|观察与边界|
|---|---|
|D1 核心|[春季末份](../../../.qa/upgrade17/tidepool-journal/mouse-request5.png) 路线顺序有后果。时间可以拿来多收一份或直接等潮。没有实时操作压力，主要挑战在规划。|
|D2 操作|[收获](../../../.qa/upgrade17/tidepool-journal/mouse-caught.png)、工具示例、错误摇动、真桶位飞入、风险二次确认。连续快点下动画可被下一次刷新截断，未测硬件输入延迟。|
|D3 引导|[开局](../../../.qa/upgrade17/tidepool-journal/mouse-start.png)、[规则](../../../.qa/upgrade17/tidepool-journal/touch-pause.png)。首次采集有对应工具提示，时窗解释在图鉴与规则。教学沿用单点入门，复杂路线需自行读表。|
|D4 公平|[救回](../../../.qa/upgrade17/tidepool-journal/mouse-rescued.png) 不抹旧收藏。所有委托有满桶解，后段单一时窗可能因一次失手错过。未测玩家失败率。|
|D5 流程|[最终回岸](../../../.qa/upgrade17/tidepool-journal/touch-result23.png) 和 [普通印](../../../.qa/upgrade17/tidepool-journal/silver.png) 均可重试。完成末份后循环到下一季，季节可自由切换。|
|D6 持续价值|[纪念章](../../../.qa/upgrade17/tidepool-journal/mouse-stamps.png)、[观察笔记](../../../.qa/upgrade17/tidepool-journal/touch-guide.png)。收藏完成后只有重走路线和累计次数，未设计无限新委托。|
|D7 美术|[章鱼](../../../.qa/upgrade17/tidepool-journal/mouse-rare-octo.png)、[叶海龙](../../../.qa/upgrade17/tidepool-journal/touch-rare-dragon.png)。新图线条比旧水彩更规整，部分同类共用轮廓结构。物种与时窗按游戏设计，非野外采集指南。|
|D9 稳定|[拒绝存储](../../../.qa/upgrade17/tidepool-journal/denied.png)、[加载重试](../../../.qa/upgrade17/tidepool-journal/loadfailure.png)。存储受限时关页失效。多标签的收藏取大值合并，同一时刻并发写同物种及本趟快照无事务保障。未做长时内存、帧率、实网和线上统计验证。|
|D10 适配|[法语小竖屏](../../../.qa/upgrade17/tidepool-journal/size320.png)、[法语短横屏](../../../.qa/upgrade17/tidepool-journal/size568.png)、[德语图鉴](../../../.qa/upgrade17/tidepool-journal/small-album.png)。短横屏有 40–42px 高的紧凑按钮，长列表在弹层内滚动。中文、英文检查了主要流程语义，其余六语为文本覆盖、布局及部分操作检查，未做母语审校。未测实体手机、其他浏览器、屏幕阅读器、极端字号及真实刘海安全区。|

D8 依规则排除。以上均为开发者自动化与截图复核，未进行独立玩家盲测。
