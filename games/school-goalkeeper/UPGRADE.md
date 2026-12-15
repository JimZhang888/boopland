# 放学守门员 · 升级与验收

2026-12-16 · 会话 06 · 基线 `d956085` 上的本地未提交修改。适合想快速玩一局点球、再练预判的玩家。旧表为四维 7.5 / 8.5 / 7.5 / 8.5，历史总分 79，指出短局内容偏轻。[旧记录](../../docs/game-ratings.md) 仍由主会话维护。本次按 [v2.2 证据要求](../../docs/game-rating-rules.md) 留证，不自行评分。D8 排除，无音乐。

## 改了什么

旧版只有十球随机落点，出脚前固定 850 毫秒直接给出答案。保留六格点按、原键位、斜纹时机条、擦球失分、正负毫秒、同一脚重扑及原门将和足球。新增三轮杯赛、六种射门、四项训练、预判移位、逐球复盘和分模式纪录。开场可对比 [升级前](../../../.qa/upgrade17/school-goalkeeper/before.png) 和 [升级后](../../../.qa/upgrade17/school-goalkeeper/mouse-start.png)。原定稿 `cover-art-v2.webp` 和大厅色值 `#fcf0db` 不变。中文和七种译文见 [upgrade-entry.json](./upgrade-entry.json)，未改大厅。

1. 进入 [游戏](./index.html) 点开始。蓝段可点一次任意格，先站到该列。站对列使窗口提前 105 ms 打开、延后 100 ms 关闭，站错列则迟开 45 ms、早关 90 ms。也可留在中路。斜纹段再点一次才算扑救。每次只有一次移位和一次起扑。
2. 看支撑脚和摆腿，脚边印记放大方向和高度。虚线是假动作，等最后一步换实线。红弧出现时顺弧平移一列，高度不变。直射窗口为出脚前 270 到出脚后 180 ms，快球为 −245 至 +90 ms，弧线为 −95 至 +310 ms。边界外 86 ms 内擦球，仍失分。时机条上虚线是出脚，倒三角为实际起扑。
3. QWE / ASD 对应上下排。左右键扑低角，按住上再按左右键扑高角。单按并松开上或下扑中路。P 或暂停键冻结，帮助和纪录面板也冻结。切到后台后须手动继续。↻ 确认后重开本轮。
4. 每轮踢满十球，扑住六球以上胜，五球平。杯赛依次遇到爱急停的蓝 11、擅长旋转的黄 9、混合快慢球的紫 10。平负重赛当轮。杯赛无单脚重扑。普通赛和练习可重扑替换本球，整轮不更新纪录。已完成的原轮成绩保留。
5. 四项练习各六球，覆盖六区，提示落点，窗口两端各放宽 75 ms。慢放从最后约 1.5 秒助跑开始，0.4 倍速，拖动可看完整助跑。左右翻本轮各脚，退出返回最新结果。查看 [触控重扑](../../../.qa/upgrade17/school-goalkeeper/touch-retry.png) 和 [慢放](../../../.qa/upgrade17/school-goalkeeper/mouse-replay.png)。
6. 基线没有独立游戏存档、也没有目录内测试文件。沿用公共语言和历史，不虚构旧比分。新键 `boopland:school-goalkeeper:v1` 按模式保存种子、已结算动作与纪录。刷新恢复已结算球，正在踢的球重新开始。存储拒绝时仅当页有效。引入五份启动脚本和关键图片解码等待，保留公共返回与统计。

## 验收方法与复现

Windows 本机 Chrome 158.0.8127.108，无头模式。Node 24.15.0，使用指定的 `D:/boopland/.qa/p4art/node_modules/playwright-core`。在 [证据目录](../../../.qa/upgrade17/school-goalkeeper/) 运行下列脚本。[公共测试入口](../../../.qa/upgrade17/school-goalkeeper/common.cjs) 用回环地址和随机端口，另测 file。截图与日志位于仓库外，复制仓库时须另带该目录。

### 新档正常界面

[play.cjs](../../../.qa/upgrade17/school-goalkeeper/play.cjs) 每次启动独立浏览器，从普通界面读箭头、弯向、时机提示并发送指针或按键，不写存档、不改时钟、不读引擎目标。刻意早扑和放弃末球用于制造失分。用时含截图、暂停、复盘和重试，不能推算玩家胜率。

| 命令 | 实际覆盖 | 证据 |
| --- | --- | --- |
| `node play.cjs mouse` | 1280×720，42.976 秒，10 比 0，慢放、翻球、单球重试和下一局 | [日志](../../../.qa/upgrade17/school-goalkeeper/mouse-log.json) · [胜](../../../.qa/upgrade17/school-goalkeeper/mouse-complete.png) |
| `node play.cjs touch` | 390×844 模拟触控，暂停中转到 844×390 再转回，42.472 秒，5 比 5。重扑最后一脚到 6 比 4，仍为十球 | [日志](../../../.qa/upgrade17/school-goalkeeper/touch-log.json) · [平](../../../.qa/upgrade17/school-goalkeeper/touch-complete.png) · [横屏](../../../.qa/upgrade17/school-goalkeeper/touch-rotated.png) |
| `node play.cjs loss` | 43.931 秒，0 比 10，重扑后再开 | [日志](../../../.qa/upgrade17/school-goalkeeper/loss-log.json) · [负](../../../.qa/upgrade17/school-goalkeeper/loss-complete.png) |
| `node play.cjs keys` | 30.062 秒，QWE/ASD 完成弧线训练 6 比 0 | [日志](../../../.qa/upgrade17/school-goalkeeper/keys-log.json) · [结算](../../../.qa/upgrade17/school-goalkeeper/keys-complete.png) |
| `node play.cjs cup` | 108.577 秒，连续三轮各 10 比 0。半决赛第六球后刷新保留结果，打完决赛领取冠军 | [逐球](../../../.qa/upgrade17/school-goalkeeper/cup-log.json) · [冠军](../../../.qa/upgrade17/school-goalkeeper/cup-complete.png) · [纪录](../../../.qa/upgrade17/school-goalkeeper/cup-book.png) |

### 规则、注入与边界

- `node solve.cjs` 用 0–383 的种子跑十球、三轮杯赛和四项练习，共 3,072 组、24,576 球。六类 × 六区全部出现。每球测不移位和三列移位、开关边界、擦球、越界和另五个错误目标，共 1,376,256 次判定。所有生成题均有解，最窄有效区间 200 ms。对十球逐个枚举 0–10 扑救数，验证全部胜平负分界。种子 210 第 1 球右下直射，+230 ms 分别得到站对扑住、站错失球、未站位擦球。[脚本](../../../.qa/upgrade17/school-goalkeeper/solve.cjs) · [日志](../../../.qa/upgrade17/school-goalkeeper/solve.json)
- `node render.cjs` 向绘制函数送入 36 组射门，取 SVG 屏幕变换和 elementFromPoint。每组测开关边界、擦球与早晚失球。在门线上，成功时球心距手套设计锚点最大 0.000009 个设计单位，早晚越界 87 ms 时最小间隔 50.35。另查看 [左上](../../../.qa/upgrade17/school-goalkeeper/contact-0.png)、[中上](../../../.qa/upgrade17/school-goalkeeper/contact-1.png)、[右上](../../../.qa/upgrade17/school-goalkeeper/contact-2.png)、[左下](../../../.qa/upgrade17/school-goalkeeper/contact-3.png)、[中下](../../../.qa/upgrade17/school-goalkeeper/contact-4.png)、[右下](../../../.qa/upgrade17/school-goalkeeper/contact-5.png)。锚点验证不等同逐像素碰撞。[脚本](../../../.qa/upgrade17/school-goalkeeper/render.cjs) · [日志](../../../.qa/upgrade17/school-goalkeeper/render.json)
- `node edges.cjs` 注入半决赛胜、平、负，验证晋级与留轮，注入四练习的前五球，实际点第六球完成和重开。固定种子验证预判、重复输入、方向键组合、暂停换语言、模拟 hidden 和刷新恢复。[脚本](../../../.qa/upgrade17/school-goalkeeper/edges.cjs) · [日志](../../../.qa/upgrade17/school-goalkeeper/edges.json) · [提前站位](../../../.qa/upgrade17/school-goalkeeper/lean.png)
- `node matrix.cjs` 检查 320×568、360×640、390×844、568×320、844×390、768×1024、1024×768、1280×720、1920×1080，逐项切换 zh-CN、en、ja、ko、fr、de、es、pt-BR。开场、实战、暂停、结算、慢放、帮助、纪录、练习选择、杯赛和冠军共 720 组。结算及冠军由存档注入，检测页面溢出、文字键、链接、按钮中心命中和弹窗宽度。零报告，最小球格高约 50 CSS px。长帮助在弹窗内滚动。[脚本](../../../.qa/upgrade17/school-goalkeeper/matrix.cjs) · [日志](../../../.qa/upgrade17/school-goalkeeper/matrix.json) · [葡语短横屏](../../../.qa/upgrade17/school-goalkeeper/pt-champion-568.png)
- `node integration.cjs` 直开 file 和 HTTP，保留公共旧语言和游玩历史，五个坏档样例，注入拒绝存储。大厅搜索后分别延迟入口和关键图并取消，再进入并返回，验证搜索保留、浏览器历史往返和清单只请求一次。拦截关键图失败再恢复请求并点重试。[脚本](../../../.qa/upgrade17/school-goalkeeper/integration.cjs) · [日志](../../../.qa/upgrade17/school-goalkeeper/integration.json) · [失败可重试](../../../.qa/upgrade17/school-goalkeeper/failed-load.png) · [拒绝存储](../../../.qa/upgrade17/school-goalkeeper/denied.png)
- `node stability.cjs` 英文、减少动态效果、1280×720。12 次开始和确认重开，再连续六球逐次进入并退出慢放。23.16 秒内，在实战帧采集 2,826 个 requestAnimationFrame 间隔，中位数 6.9 ms，P95 为 7 ms，2 个超过 100 ms。这是本机无头浏览器回调间隔，不代表实机显示帧率。 [脚本](../../../.qa/upgrade17/school-goalkeeper/stability.cjs) · [日志](../../../.qa/upgrade17/school-goalkeeper/stability.json)

复测中修复了纪录弹窗缺少函数导出、320 宽长译文底部越界、轨迹覆盖门将面部、夺冠图标撑开侧栏的问题。以上为修复后数据。

## 九维观察和边界

| 维度 | 已观察到的表现 | 限制 |
| --- | --- | --- |
| D1 核心玩法 | [同球三种站位](../../../.qa/upgrade17/school-goalkeeper/solve.json) 改变结果，旋转与急停需要不同判断。 | 熟练后仍可靠末步提示，不强制提前站位。 |
| D2 操作反馈 | [触控](../../../.qa/upgrade17/school-goalkeeper/touch-log.json) 和 [键盘](../../../.qa/upgrade17/school-goalkeeper/edges.json) 可直接点按，单球锁定，复盘可回看起扑。 | 取最近已显示帧计时，性能下降会影响操作精度。 |
| D3 引导 | [初见](../../../.qa/upgrade17/school-goalkeeper/touch-start.png) 有绿斜纹提示，假动作与红弧有分辨，失败区分高低、被骗、未算旋转和早晚。 | 移位利弊完整解释需打开帮助，未做新手访谈。 |
| D4 公平 | [全部生成样本可解](../../../.qa/upgrade17/school-goalkeeper/solve.json)，擦球不计扑住。 | 只测试一批种子，实际用户对快球的容错尚未测量。 |
| D5 流程 | [三轮杯赛](../../../.qa/upgrade17/school-goalkeeper/cup-log.json) 与 [失败重试](../../../.qa/upgrade17/school-goalkeeper/loss-log.json) 闭合。 | 只保存已结算球，刷新不恢复当前帧。 |
| D6 持续价值 | [分模式纪录](../../../.qa/upgrade17/school-goalkeeper/cup-book.png)、四项专项和逐球复盘可针对性训练。 | 对手按球型池和种子变化，不会学习玩家习惯。 |
| D7 美术 | [扑救](../../../.qa/upgrade17/school-goalkeeper/contact-0.png) 保留封面动作，衣色、号码、发型和跑线区分对手。 | 门将仍用有限手绘姿态接续，球路按六区建模。 |
| D9 稳定性 | [连续重开](../../../.qa/upgrade17/school-goalkeeper/stability.json)、坏档和加载恢复完成。 | 帧间隔有长尾，未测低端机、长时间内存和多标签同时写进度。 |
| D10 适配 | [720 组](../../../.qa/upgrade17/school-goalkeeper/matrix.json) 覆盖八语，中文与英文核读，另六语做词条对应和布局检查。 | 未作母语审校、读屏、放大文字、实体设备、安全区刘海、Safari 或 Firefox 实测。 |

未部署，未验证线上统计、慢网 15 秒超时、跨站环境及大厅合并新简介后的字体与裁切。当前大厅回归基于工作区原登记。未改公共文件，未提交。

