# 林间快门 · 观察手记升级

2026-12-16，基线 `d956085`，本目录未提交版本。原大厅分 79.5，旧评指出六种鸟的收集规模偏小。本次只交付本作及[八语登记文案](upgrade-entry.json)，沿用原名、路径、`cover-art-v2.webp` 和 `#fdf0d9`。未写大厅和评分表。供主会话按 v2.2 复测，不自行给分。

## 改动和复现

- 从单一林溪扩至林溪、苇塘和果园。每处清晨、正午、黄昏各一份六鸟名单，访客交叉，时间影响动作窗口和游水速度。首卷林溪清晨保留旧六种和知更鸟教学。重新出门会调整顺序、落点。黑天鹅只在苇塘黄昏，纵纹腹小鸮只在果园黄昏。每轮无放回，漏拍可免费按下一只。点击手记条目可查路线。
- [进入游戏](index.html)后点鸟自动对焦，也可拖框、用方向键移动、按 F 或点对焦，等合焦与 ✦ 重合时按空格或快门。首次停在知更鸟等输入。每次访客约 11.6 秒，有两次动作机会。枝动、木屑、水纹、落果等预告位置。主体被裁或叶片遮住会扣分。
- 每卷六张。把鸟身放在十字或迎向视线一侧的辅助圆圈，分别拍居中和前方留白。位置、清晰度、动作上限各 40、40、20。单张满 40 收录。林溪考居中，苇塘考留白，果园两者都要。路线另考指定动作及不同鸟种数。点目标查阈值，整卷拍完记最佳星数。点今日委托显示按本地日期轮替的目标，可与所在路线一起完成。
- 点底片查看本卷，点单张看原构图和三项拆分，手记可回看每种鸟的新档最佳照片。按下一只后立刻连拍六次可复现空镜和重试。换卷前有确认。帮助、手记、照片及暂停面板均冻结拍摄。没有新增音乐，保留原可关的短提示音。
- [存档](journal.js)将姿势时间、场景尺寸、栖点偏移及镜框作为数字保存，重算照片，无需持久化图片或 HTML。v1 六项合法成绩及音效设置保留，旧版未保存照片，标为旧纪录。v2 保留当前卷、最佳照片、路线和当日纪录。另一个标签的更高纪录会合并，当前卷仍按最近写入恢复。存储受限时在面板标明仅本次保留。
- 原六张鸟图和翠鸟俯冲沿用，新加十二种鸟各两幅图、知更鸟鸣唱、蓝山雀展翼及栖点材质，共 33 个新增 WebP。使用内置 imagegen，[提示原文](../../../.qa/upgrade17/woodland-shutter/prompts.md)与 [分图](../../../.qa/upgrade17/woodland-shutter/pack.cjs)、[枝石](../../../.qa/upgrade17/woodland-shutter/perch.cjs)、[叶片与桦木](../../../.qa/upgrade17/woodland-shutter/leaves.cjs)脚本存于独立 QA 目录。生成透明图版保留原始副本，分片导出时校正半透明底。程序叠加动作、局部水纹和遮挡，旧远景不再加载。

## 验证与证据

Windows 本机 Chrome 158.0.8127.108，Node 24.15.0，[随机端口静态服务与 Playwright 配置](../../../.qa/upgrade17/woodland-shutter/base.cjs)。单人短局，目标是每卷约半分钟到两分钟。以下为自动化证据，不作人工盲玩或实体机结论。QA 文件在 `D:/boopland/.qa/upgrade17/woodland-shutter/`，不随网站部署。

| 范围 | 过程和结果 |
|---|---|
| 正常 UI · HTTP 鼠标 | [play.cjs](../../../.qa/upgrade17/woodland-shutter/play.cjs) 在 QA 目录执行 `node play.cjs strict`。空镜 0 分、重试、暂停、全九线各拍六种，按林溪、苇塘、果园的朝午晚顺序依次 598、598、598、596、593、580、587、577、594 分，路线全三星，刷新后 [18/18](../../../.qa/upgrade17/woodland-shutter/strict-collection.png)，[用时 284.407 秒](../../../.qa/upgrade17/woodland-shutter/strict.log)。通过可见 SVG 的屏幕坐标和动作标志瞄准，无改档、跳时或调用游戏函数。初版脚本跨帧读取被替换的 SVG 节点会点偏，严格轮改为同一帧读取。 |
| 版本差异 | 九线连跑后细化了叶片与桦木，统一模拟和绘制时钟。[三条代表路线鼠标复跑](../../../.qa/upgrade17/woodland-shutter/final.log) 用 `node play.cjs final 0 5 8`，597、585、597，三线皆三星。随后对界面计数封顶并合并多标签纪录。末版重测触控、引擎、矩阵、异常和大厅，没有再次做九线整段鼠标连跑。 |
| 正常 UI · file 模拟触控 | 390×844，`node play.cjs touch`。新档故意拍空、重试、暂停，12 月 16 日委托 589、苇塘黄昏 591、果园黄昏 599。委托及两条稀有路线均三星，委托所在林溪黄昏的常规目标两星。刷新后 15/18。[末版 94.277 秒日志](../../../.qa/upgrade17/woodland-shutter/touch-final.log)、[空镜](../../../.qa/upgrade17/woodland-shutter/touch-miss.png)、[每日结算](../../../.qa/upgrade17/woodland-shutter/touch-roll-daily.png)、[稀有种](../../../.qa/upgrade17/woodland-shutter/touch-act-8-0.png)、[存照](../../../.qa/upgrade17/woodland-shutter/touch-saved.png)。 |
| 引擎 | 在游戏目录运行 `node --test field.test.cjs`。[13/13 通过](../../../.qa/upgrade17/woodland-shutter/engine.log)，保留旧七项，旧追踪用例改读当次随机栖点。4 种画幅 ×（9 条路线 × 12 种子 + 54 份每日目标）合计 648 卷，逐步跟焦，均在六张内达三星并核对照片反序列化。两稀有种各 80 轮每轮必遇。 |
| 生命周期和异常 | [edge.cjs](../../../.qa/upgrade17/woodland-shutter/edge.cjs) 仅在本次 Node 进程内关闭 Playwright 强制前台模拟，以真实切页触发 Chrome 可见性事件。[日志](../../../.qa/upgrade17/woodland-shutter/edge.log) 记录后台 3.4 秒起止均为 5.6013 秒，恢复后继续。键盘按住空格、方向、拖动、暂停中旋屏、取消换卷、刷新续卷、欢迎页切英文均保留剩余五张。注入 [旧档](../../../.qa/upgrade17/woodland-shutter/legacy.png)、无效 JSON、非法结构、拒读写和配额异常，均能再拍和回看。 |
| 布局和八语 | [matrix.cjs](../../../.qa/upgrade17/woodland-shutter/matrix.cjs) 交替 file/HTTP，320×568、360×640、390×844、568×320、844×390、768×1024、1024×768、1280×720、1920×1080。各语言开场和结算全九尺寸，动作、帮助、每日、手记、路线、暂停和本卷查三个代表尺寸，单照查一尺寸。共 [320 次](../../../.qa/upgrade17/woodland-shutter/matrix.json)，[无检测异常](../../../.qa/upgrade17/woodland-shutter/matrix.log)，含文字越界、控件中心命中、页面滚动和返回语言。[小竖屏](../../../.qa/upgrade17/woodland-shutter/matrix-fr-0.png)、[短横屏](../../../.qa/upgrade17/woodland-shutter/matrix-de-3.png)。 |
| 加载与返回 | [lobby.cjs](../../../.qa/upgrade17/woodland-shutter/lobby.cjs) 通过请求延迟及中断模拟慢网和失败。大厅搜索林间快门，入口 0% 与图片 85% 均可取消，丢失鸟图显示[失败重试](../../../.qa/upgrade17/woodland-shutter/sprite-error.png)。开局拍照、返回、浏览器后退和前进，搜索保留，大厅只请求一次。file/HTTP 独立日语返回、德语 [15 秒慢网重试](../../../.qa/upgrade17/woodland-shutter/slow-retry.png) 通过。[记录](../../../.qa/upgrade17/woodland-shutter/lobby.log)。 |
| 性能抽样 | [stability.cjs](../../../.qa/upgrade17/woodland-shutter/stability.cjs) 于 1280×720 通过 MutationObserver 观测时间条样式更新，[36.50 秒 1038 次](../../../.qa/upgrade17/woodland-shutter/stability.log)，均值 28.44 次/秒，中位 34.7 ms、P95 36 ms，最长间隔 476.6 ms。同机并发，未测合成帧率。另做 15 次六拍重试、注入日期加一天核对委托变化。 |

## 九维观察与限制

- D1：同一林溪黄昏的居中与留白分别有利于路线和当日任务；一卷需分配构图。熟练后可重复按下一只等目标，缺少多人或长线竞争。
- D2：修复第六次触摸抬手误点重试，复测六拍停在结算。动作位移大时仍需跟框，触控用浏览器模拟，未测真机多指延迟。
- D3：[首屏](../../../.qa/upgrade17/woodland-shutter/edge-fresh.png)直接提示点鸟和 ✦，照片给分项；双任务的细则需打开目标面板。
- D4：每次访问有两段动作窗口，免费跳过、防重复计种。自动化能精确读取坐标，不能证明新手也能达同样成功率。
- D5：[整卷回看](../../../.qa/upgrade17/woodland-shutter/final-roll-0.png)、[部分快照恢复](../../../.qa/upgrade17/woodland-shutter/edge.log)和全收录已覆盖。长期只保留每种最佳和当前卷，未提供下载或跨浏览器同步。
- D6：9 路线、27 颗路线星、每日 54 种组合轮换。完成后主要追求技巧和纪录，没有无限新内容。
- D7：[林溪](../../../.qa/upgrade17/woodland-shutter/final-act-0-0.png)、[苇塘](../../../.qa/upgrade17/woodland-shutter/touch-act-5-0.png)、[果园](../../../.qa/upgrade17/woodland-shutter/touch-act-8-0.png)共享纸上图鉴。动作由绘制姿势、尾部、位移和局部效果组合，遮挡用躯干采样与椭圆近似，羽尖与叶缘非逐像素判定。
- D9：未见正常轮脚本异常。单次更新有近半秒长尾，单次推进上限 80 ms，重载时节奏可能放慢。未测长时内存、真机低电模式、系统强杀及生产统计。两个标签并行操作共享当前卷的最后写入。
- D10：八语结构和实机布局核对，中文与英文重点审读，其余无母语审校。小屏手记、结算和说明在弹层内滚动。未覆盖 iOS Safari、Firefox、屏幕阅读器、系统大字和刘海真机。大厅使用原登记检查，文案合并与正式复评由主会话完成。
