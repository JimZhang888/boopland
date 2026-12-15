# 我是老司机 · 升级验收

2026-12-16，基线 `700f28e`，会话 44，未提交。目标是让休闲玩家用鼠标、触屏或键盘在几十秒内完成一次停车，能看懂偏差并尝试更省时的走法。旧大厅分 80，九维复评与登记由主会话完成。本次未改公共文件、定稿封面 `cover-art-v2.webp`、色值 `#fdefd9`、原声音逻辑。大厅简介见 [upgrade-entry.json](./upgrade-entry.json)。

## 从第一脚油门到复盘

- [开场](../../../.qa/upgrade45/old-driver/intro.png) 沿用橄榄绿小车、三角锥和纸面车位。原八关驾校依次解锁，保留原起点、目标、障碍、倒车要求、限时和评级条件。选关增加四个专项和四张双路线配送图，无需先通驾校。
- [自由驾驶](../../../.qa/upgrade45/old-driver/mouse-drag.png) 可按住踏板横向拖动，或用方向键、WASD、空格。反向先刹车。减短松油滑行，靠近车位降速。预测线从单条中心线改为车宽两侧的轨迹，按当前轮角推演。叉号标示接触侧，短横线表示同时松开转向与油门时预计停靠的车头或车尾。距车位 7 米内，空间足够的竖屏显示[局部放大](../../../.qa/upgrade45/old-driver/lens.png)。
- [精调](../../../.qa/upgrade45/old-driver/bend0.png) 可点 45° 或按 Z 开关。转弯关先直行到第一个圆点，点左锁方向，踩前进至 45° 自动停，松开再踩至 90°，再次点左回正，直走到车位。车身角度、挡位和位置都由玩家控制。精调每秒走 36 场地单位，转弯半径 60，参考线用同一曲率。按 P 暂停，R 需确认重来。
- 专项练窄框刹停、反向转角、双弯变线和狭道前进后倒。配送图为[码头](../../../.qa/upgrade45/old-driver/pier-B.png)、[早市](../../../.qa/upgrade45/old-driver/market.png)、[车站](../../../.qa/upgrade45/old-driver/terminal.png)、[环线](../../../.qa/upgrade45/old-driver/loop.png)。点路线可预览，车心先经过的 A 或 B 决定订单。在 Ⅱ 圈停 0.55 秒交货，再进入车位。R 位要求最后一次有效运动为倒车。整车进入内线、偏角小于 10°、松开踏板并停稳 1.2 秒完成。
- [结算](../../../.qa/upgrade45/old-driver/mouse-turn.png) 显示车位坐标系内的横纵偏差、角差、里程、换向、时间、精度和得分。14 个单位折算为一米，向右、向前和顺时针为正。[复盘](../../../.qa/upgrade45/old-driver/lens-review.png) 可拖动时间轴对照位置、速度、碰撞及换向。沿用 `boopland-old-driver-v1`，每条路线分存最高分、最高星、最快、最准和最高分车辙。重试时点路线可叠加[最佳车辙](../../../.qa/upgrade45/old-driver/personal.png)。旧档无明细时留空。未完成单局与逐帧明细不跨刷新。
- 开发中发现并修复斜停参考线穿过旧路锥、环线新站台过近、短横屏控件背景遮住画布、纸纹路径失效、引擎下载失败后继续引用以及星星动画临时撑宽结算。改动后重新验证。

## 复验方式与实测

环境为 Windows NT 10.0.26300、Node 24.15.0、本机无头 Chrome 158.0.8127.108，单浏览器单页串行，随机回环端口，保持静音。脚本使用指定的 playwright-core。证据位于 [本机验收目录](../../../.qa/upgrade45/old-driver/)，随工作区保留，不进入游戏资源。

```powershell
Set-Location D:/boopland/boopland
node games/old-driver/engine.test.cjs
$qa = 'D:/boopland/.qa/upgrade45/old-driver'
foreach ($test in 'smoke','play','matrix','storage','loader','all-ui','stress') {
  node "$qa/check.cjs" $test
  if ($LASTEXITCODE -ne 0) { throw $test }
}
```

| 类型 | 结果与证据 |
| --- | --- |
| 实时 UI 自动化 | [脚本入口](../../../.qa/upgrade45/old-driver/check.cjs) 和 [操作脚本](../../../.qa/upgrade45/old-driver/play.js) 从新档开始，按屏幕提示、数值和踏板操作。桌面鼠标直停 7.45 秒、90%，重试用键盘 7.40 秒、88%，最高分仍为 1420。鼠标转弯 23.76 秒、90%，键盘倒车 5.96 秒、90%。[日志](../../../.qa/upgrade45/old-driver/play.log) 覆盖约 120 秒，含切换尺寸和清空测试档后重载。 |
| 模拟触控 | 同一脚本清档后以 CDP 输入双指、暂停、横竖切换、继续、直停、重试。首次直停 7.63 秒、89%，重试 7.42 秒、89%。[专项](../../../.qa/upgrade45/old-driver/touch-drill.png) 13.67 秒、99%，[码头 A](../../../.qa/upgrade45/old-driver/touch-delivery.png) 18.38 秒、93%。来回撞边五次触发[失败](../../../.qa/upgrade45/old-driver/failed.png)，复盘后重试归零。 |
| 引擎验证 | [原测试扩展](./engine.test.cjs) 共 15 项通过，保留原 11 项的检查意图，适配新减速曲线、关卡数及配送前置条件。除定位注入的边界判定测试外，单独从出生点用精调踏板求解全部 16 个车位的 20 条参考路线，不写车位姿。全部零碰撞、三星，精度 99–100%。见 [逐条结果](../../../.qa/upgrade45/old-driver/engine.log)。 |
| 注入时钟的浏览器全流程 | [all-ui.js](../../../.qa/upgrade45/old-driver/all-ui.js) 控制游戏帧回调与时间源，按参考段长安排按键。空档从第 1 关依次解锁到毕业，再经菜单完成四专项与八次配送，无改车位姿或星级。共 [20 次三星](../../../.qa/upgrade45/old-driver/all-ui.log)，[60 颗星](../../../.qa/upgrade45/old-driver/complete.png)，另测超时失败和重开。这里的时长是模拟时间。 |
| 布局与语言 | [matrix.js](../../../.qa/upgrade45/old-driver/matrix.js) 按 320×568、360×640、390×844、568×320、844×390、768×1024、1024×768、1280×720、1920×1080 × 八语，检查游玩、驾校、配送、帮助 [288 组](../../../.qa/upgrade45/old-driver/matrix.json)，再查[结算 72 组](../../../.qa/upgrade45/old-driver/results-layout.json)。均无脚本所测越界。含可见画布、按钮中心命中、返回链接与译文占位检查，另抽查截图。长说明与已积累明细的选关册允许卡内滚动。 |
| 存储与生命周期注入 | [storage.js](../../../.qa/upgrade45/old-driver/storage.js) 注入无效 JSON、非法字段、[八关旧档](../../../.qa/upgrade45/old-driver/old-save.png) 和禁用存储。原 15 星和高分保留，新记录补齐，拒绝存储仍能解锁下一关。语言切换位置保持，模拟失焦暂停，连续重开 24 次通过。[日志](../../../.qa/upgrade45/old-driver/storage.log) |
| 载入与返回 | [loader.js](../../../.qa/upgrade45/old-driver/loader.js) 实测 file 法语和 HTTP 中文独立打开及返回、大厅搜索、入口延迟 0% 与脚本延迟 50% 取消、启动后回原搜索列表且无重新下载大厅、历史后退前进、拦截引擎加载失败后重试、独立加载中退出。[日志](../../../.qa/upgrade45/old-driver/loader.log) |
| 连续运行 | [stress.js](../../../.qa/upgrade45/old-driver/stress.js) 实测触控取消、触控 45° 停顿、P 暂停和模拟可见性事件。跨局 rAF 采样 19.632 秒，2816 个间隔，中位数 6.9 ms，P95 7.1 ms，最长 41.6 ms。是本机回调间隔，不能推算手机性能。[日志](../../../.qa/upgrade45/old-driver/stress.log) |

## 九维复核边界

| 维度 | 可核实的体验与局限 |
| --- | --- |
| D1 玩法 | [码头 B](../../../.qa/upgrade45/old-driver/dock-B-run.png) 宽绕 69.6 米，A 穿锥桶 41.9 米。取舍来自转向与空间，障碍均静止。 |
| D2 手感 | [双指](../../../.qa/upgrade45/old-driver/two-finger.png)、踏板拖动、精调回正均已实测。精调锁向与自由驾驶的松手回正有学习成本。 |
| D3 引导 | [转弯预警](../../../.qa/upgrade45/old-driver/bend1.png) 可见撞点和回正提示。偏离参考线后不会自动重算路径。 |
| D4 公平 | 全路线验证存在零碰撞解，限时与低帧率另测。解法与指引共享几何参数，未测陌生玩家成功率。 |
| D5 流程 | [毕业](../../../.qa/upgrade45/old-driver/master-win.png)、失败和重试均验证。关卡级存档，离开不保留半局。 |
| D6 深度 | 路线分别记星，可回看并比较分数、时间和偏差。任务和车身规格固定。 |
| D7 美术 | [驾驶](../../../.qa/upgrade45/old-driver/master-run.png) 保留车身和路锥素材，新增手绘货箱、摊棚、站台与动作图标。小横屏中车身和转向标记仍较小。 |
| D9 稳定 | 见存储、加载、重开和采样日志。未做长时内存或多标签同时写档测试。 |
| D10 易用性 | [短横屏](../../../.qa/upgrade45/old-driver/touch-land.png)、[德语小屏](../../../.qa/upgrade45/old-driver/layout-de-320.png)、[法语结算](../../../.qa/upgrade45/old-driver/result-fr568.png) 已抽看。中英语义重点核对，其他语言做键覆盖、状态与排版检查，未逐项母语审校。 |

未做实体手机、Safari、Firefox、屏幕阅读器、系统大字体、真实后台切换、生产统计或听音验证。没有人工逐关通关或用户研究数据。本文件不设新分数。
