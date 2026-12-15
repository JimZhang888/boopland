# 姑苏寻物记 · 画卷与委托

2026-12-16，基线 `d956085`，会话 16，未提交。类型为休闲探索与寻物解谜，适合喜欢看画、找细节、随时歇手的玩家。设计时按每封约 2–5 分钟考虑，未采集玩家时长。旧表四维 8.0 / 8.5 / 6.0 / 8.5，旧大厅 77.0，旧评指出寻齐后可重复内容有限。本文只交付验证依据，由主会话统一复测和评分。

## 可以怎样玩

- [入口](index.html) 打开就是雨后平江河街。点桥东头的铜铃，等乌篷船靠岸，掀黄帘，再点猫。也能从任一线索开始。原有撑伞、拨柳、揭罩、推布、开窗、分荷叶、开竹篓和八篇线索都保留。拖动、下方方向键和滑杆可横移，画卷获得焦点后可用方向键，滚轮、双指、加减键均可缩放。
- 点顶栏「委托册」，可以随时选页。原八物是独立序章。另有 24 封独立可玩的委托，平江河街、枫庭水榭、山塘灯市各八封。画师从一柄旧扇里的纸燕追到妹妹的戏台。读完的信在册中显示后半段与最佳印记，各页单独保留当前进度。
- 第 1 封在月洞门找笔，揭竹篓取朱印。第 7 封先找铜钥匙，才能开红匣，点金蝶后在原处换时辰取纸燕。第 24 封要在河街两岸追两只蝶，另有伞、篓和红匣。选手记看地标和所需时辰，点画下的日月按钮切换。提示依次给出方位、机关特写和定位。目标时辰不同会先说明，定位时自动切换及放大。
- 无提示无误点得金印，仅用方向提示或点错物件得银印，细看定位后得朱印。自由挑战在册顶点三幅画中的任意一幅，随机取八件，昼夜各四个起始目标，另有干扰物。点错三件结束，空白、拖动和双指不消耗墨。重试沿用同一布局，换一局抽新种子。暂停可重开本页，历史印记保留。
- `boopland-gusu-journey-v3` 保存序章、各封委托、各场自由挑战及镜头，首次读取旧 `boopland-gusu-progress-v2`，保留旧键。拒绝存储时只能在当前页面保留。缩放上限从 2.2 到 2.8，落点按实际缩放保底 22 CSS 像素半径。手机竖屏加目标缩略栏，消息移出画面。没有计时或音乐。

## 内容和交接

- 原定稿 [cover-art-v2.webp](cover-art-v2.webp)、色值 `#fcecd4`、游戏名与路径均保留。大厅合并使用 [upgrade-entry.json](upgrade-entry.json)，文案含基础中文和七种译文，中文同样适用于清单的 zh-CN。历史 lobby-entry.json 不作为本次登记来源。未修改大厅或公共脚本。
- [journey.js](journey.js) 编排场景、18 个地标、54 个站位、固定委托和种子洗牌。[atelier.js](atelier.js) 绘制新增八物、锁匣、金蝶、灯影与萤光。[drawing.js](drawing.js) 复用原八物图集和机关。新水彩场景 [garden.webp](garden.webp)、[market.webp](market.webp) 使用内置 imagegen，以原平江画卷作风格参照，转换为 WebP。[两条完整提示词](../../../.qa/upgrade17/gusu-hidden-objects/prompts.txt)。夜晚用同一幅原画叠色、灯火和分时对象。其他角色是画中人物，动态来自机关、船、蝶、夜灯和入册反馈。
- 纯静态相对路径，入口共七个启动脚本，沿用公共加载器、统计和八语设置。首屏只等待当前画卷和图集，切页前检查场景可解码。未部署。游戏目录原无独立测试。

## 实测范围和复现

Windows 10.0.26300，Chrome 158.0.8127.108 无头，Node 24.15.0，Playwright Core。证据是本机文件，位于 [专属 QA 目录](../../../.qa/upgrade17/gusu-hidden-objects/)。在该目录执行 `node solve.cjs` 等同名脚本即可复跑。共用 [base.cjs](../../../.qa/upgrade17/gusu-hidden-objects/base.cjs) 从 D:/boopland/.qa/p4art/node_modules 使用 Playwright 和 Sharp，绑定 127.0.0.1 随机端口，仅测试本地文件。以下耗时为自动化运行数据。

| 范围 | 方法与结果 |
| --- | --- |
| 根据画面操作 | [walk.cjs](../../../.qa/upgrade17/gusu-hidden-objects/walk.cjs) / [日志](../../../.qa/upgrade17/gusu-hidden-objects/walk.log) 在 390×844 从截图选点，模拟点铜铃、船帘、猫，实际完成 1/8。另选第 5 封点戏面到 1/5。无引擎坐标查询。随后连续 60.150 秒跑 256 轮选页、换昼夜、缩放、暂停、重开，刷新确认序章猫仍在。[船靠岸](../../../.qa/upgrade17/gusu-hidden-objects/hand-bell.png) / [灯市](../../../.qa/upgrade17/gusu-hidden-objects/hand-fair.png) |
| 鼠标全解 | [solve.cjs](../../../.qa/upgrade17/gusu-hidden-objects/solve.cjs) / [日志](../../../.qa/upgrade17/gusu-hidden-objects/solve.log) 新档 1280×720，读取路线和 SVG 矩阵辅助定位，实际鼠标拖动、点击、日月切换及下一封，没有写档或直接调用过关。序章 17 步，24 封 146 件共 227 步，合计 244。检查新目标绘制节点、中心与画卷命中，操作时离视口边缘最少 38.8 CSS 像素。再实测灯市自由挑战 2420010258，点错三件、同种重试、完成、换到 3939377299。种子每次重跑不同。[开场](../../../.qa/upgrade17/gusu-hidden-objects/start.png) / [帘后](../../../.qa/upgrade17/gusu-hidden-objects/cat.png) / [失误](../../../.qa/upgrade17/gusu-hidden-objects/lost.png) / [终章](../../../.qa/upgrade17/gusu-hidden-objects/end.png) |
| 模拟触控全解 | [touch.cjs](../../../.qa/upgrade17/gusu-hidden-objects/touch.cjs) / [日志](../../../.qa/upgrade17/gusu-hidden-objects/touch.log) 新档双指放大至约 1.59 倍、拖动、重开、从手记选猫、提示定位、暂停、刷新、中途转 844×390 再转回，序章 17 步后重试，再完成第 7 封。另用 [guided.cjs](../../../.qa/upgrade17/gusu-hidden-objects/guided.cjs) / [日志](../../../.qa/upgrade17/gusu-hidden-objects/guided.log) 全程点两级提示和定位，读取可见定位环的屏幕中心后触控，不读路线或写通关状态。交替 320×568 和 568×320 完成全部 24 封，227 步中 117 步短横屏，轮换八语。脚本通过公共接口设置语言。[手机首屏](../../../.qa/upgrade17/gusu-hidden-objects/touch-new.png) / [提示](../../../.qa/upgrade17/gusu-hidden-objects/detail-320.png) / [旋转](../../../.qa/upgrade17/gusu-hidden-objects/rotate.png) / [触控结算](../../../.qa/upgrade17/gusu-hidden-objects/touch-win.png) / [韩语短屏](../../../.qa/upgrade17/gusu-hidden-objects/guided-ko.png) |
| 引擎检查 | [engine.cjs](../../../.qa/upgrade17/gusu-hidden-objects/engine.cjs) / [日志](../../../.qa/upgrade17/gusu-hidden-objects/engine.log) 检查 24 个编排和每景种子 1–3000 共 9000 局随机布局，验证站位与物品不重复、钥匙存在、边界、字典结构。最近站位间距 83.24 画卷单位。固定委托分成直接 65、竹篓 24、红伞 20、锁匣 14、金蝶 23。随机局是结构检查，未逐个点击。 |
| 像素注入检查 | [pixels.cjs](../../../.qa/upgrade17/gusu-hidden-objects/pixels.cjs) / [日志](../../../.qa/upgrade17/gusu-hidden-objects/pixels.log) 注入独立原尺寸 SVG 检验图层，54 落点 × 昼夜 × 直放与四种机关共 540 组。比较有无物件两张截图的中心 45×45 区域，任一 RGB 通道相差至少 30 的像素最少 272 个。此检查验证出现，不代表人人都能一眼辨认。直放图标按站位轮换，未穷举 16 件与全部站位的排列。[日间测试图](../../../.qa/upgrade17/gusu-hidden-objects/full-1-0.png) / [夜间测试图](../../../.qa/upgrade17/gusu-hidden-objects/full-2-1.png) |
| 适配和语言 | [matrix.cjs](../../../.qa/upgrade17/gusu-hidden-objects/matrix.cjs) / [日志](../../../.qa/upgrade17/gusu-hidden-objects/matrix.log) 320×568、360×640、390×844、568×320、844×390、768×1024、1024×768、1280×720、1920×1080，分别切 zh-CN、en、ja、ko、fr、de、es、pt-BR，检查首局、两级提示、委托册、末页、暂停、自由挑战，合计 504 组。检查可见主控件及弹窗边界、页面滚动、语言参数与裸键，最终零越界报告。说明和长列表允许内部滚动。[短横](../../../.qa/upgrade17/gusu-hidden-objects/new-568.png) / [书册](../../../.qa/upgrade17/gusu-hidden-objects/library-320.png) |
| 故障与大厅 | [resilience.cjs](../../../.qa/upgrade17/gusu-hidden-objects/resilience.cjs) / [日志](../../../.qa/upgrade17/gusu-hidden-objects/resilience.log) 注入 v2 旧档、四种异常数据、存储拒绝，验证丢弃无效物件、镜头与开帘状态、无存储时切页恢复。file 韩语进灯市返回，HTTP 英文首图集故障后重试返回。中文大厅搜姑苏，拦截入口和首图分别在 0%、96% 取消、正常入局返回，前进后退保留搜索，大厅文档共下载一次。[旧档](../../../.qa/upgrade17/gusu-hidden-objects/migrated.png) / [加载故障](../../../.qa/upgrade17/gusu-hidden-objects/error.png) / [加载返回](../../../.qa/upgrade17/gusu-hidden-objects/lobby-image.png) |
| 补测 | [edges.cjs](../../../.qa/upgrade17/gusu-hidden-objects/edges.cjs) / [日志](../../../.qa/upgrade17/gusu-hidden-objects/edges.log) 注入后续园林图加载失败，重试进入第 7 封。未取钥匙先点红匣会选钥匙，无法跳过。滚轮、键盘平移缩放、暂停与 Escape、减少动画、挑战种子刷新均执行。[未解锁](../../../.qa/upgrade17/gusu-hidden-objects/locked.png) |

## 九维观察与边界

| 维度 | 观察与局限 |
| --- | --- |
| D1 玩法 | 第 7 封锁匣与蝶影需要不同的动作，直取物仍以视觉匹配为主。见 edges、solve。 |
| D2 手感 | 保留原摇铃靠岸等待，双指结束不会拾物。首轮发现快速拖动会吞下次暂停，恢复画卷内 touchstart 抑制并由 touch 复验。真实手指的遮挡大小未测。 |
| D3 引导 | 首条提示明确桥铃，方向、局部、定位可逐级使用。定位能直接指出下一步，降低了自行推理的需要。见 guided。 |
| D4 公平 | 站位固定分离，错误物件只扣一次，空白无惩罚。随机抽样不能证明全部种子难度相等。见 engine、pixels、solve。 |
| D5 流程 | 序章、24 封、自由挑战、重开和逐页续玩闭合，剧情页可跳读。没有跨设备同步。见 solve、resilience。 |
| D6 持续性 | 24 封回信可回看，留最佳印记。三景轮换且地标有限，熟悉后会记住站位。见 [全册](../../../.qa/upgrade17/gusu-hidden-objects/all.png)。 |
| D7 美术 | [园林](../../../.qa/upgrade17/gusu-hidden-objects/quest1.png)、[灯市](../../../.qa/upgrade17/gusu-hidden-objects/quest14.png)、[河街夜景](../../../.qa/upgrade17/gusu-hidden-objects/quest24.png) 维持手绘画卷。新增矢量器物和原图集中物件放大后的笔触有差别。 |
| D9 稳定 | walk 的连续操作、恢复和故障路径通过，未测长时间内存曲线、后台冻结或实体低端机帧率。 |
| D10 适配 | matrix 首轮发现桌面进度标记有 3 像素外扩，增加内距后复验通过。中英重点核对语义，另六语检查结构、关键界面及布局，未做母语审校。最小竖屏缩略格小于 44 像素，可用手记大格替代。未测实体设备、Safari、Firefox、系统级文字放大、读屏及真实安全区。 |

未验证线上分析上报、跨标签冲突、正式合并后的大厅文案和排序。无音乐，声音按要求排除。
