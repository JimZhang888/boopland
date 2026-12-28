# 信息流游戏入口

信息流只需给单款游戏的网址加 `random=1`。大厅继续使用原链接。接入细节和实测结果见[本次改动说明](./feed-start-changes.md)。

**新玩家也能直接随机开局。** 无需先进入大厅、创建存档或逐关解锁。例如，首次打开 [镜湖双兔](../games/mirror-bunnies/index.html?lang=zh-CN&random=1) 或 [小熊借木过河](../games/bear-planks/index.html?lang=zh-CN&random=1) 的随机链接，可直接进入第 1–50 关中的任意一关。若之前没有普通存档，之后从大厅打开仍从第 1 关开始。

- 已有语言参数时，用 [口袋停车场 · 中文随机开局](../games/pocket-traffic/index.html?lang=zh-CN&random=1) 这样的地址，路径为 `games/pocket-traffic/index.html?lang=zh-CN&random=1`。
- 没有其他参数时，用 `games/pocket-traffic/index.html?random=1`。
- 普通入口示例为 [口袋停车场 · 正常续玩](../games/pocket-traffic/index.html?lang=zh-CN)。去掉参数或传 `random=0` 都保留原流程。

## 分发规则

1. 每次新加载支持的游戏时，从第 1 关到总关数除以 2 向下取整的关卡中抽取一关。99 关对应第 1–49 关。多模式游戏采用下表所列关卡数对应的题本、赛道、订单或挑战，排除每日题和无尽模式。已有 `trial` 参数的挑战入口沿用原逻辑。
2. 同一浏览器的同一存储空间按游戏分别记录最近抽到的起始关，最多避开 5 个，候选不足时至少留 1 个可选。没有可用的本地存储时仍能随机，可能连续重复。记录不跨设备同步。
3. 每次进入只抽一次。重来和下一关沿用游戏内操作。重新加载页面会重新抽取，恢复仍在内存中的页面会继续本局。若信息流复用同一个页面，换一轮展示时需重新加载游戏网址。
4. 随机局的进度只在当前页面内有效，普通入口照常读写原存档。未接入的游戏即使带参数也沿用原流程，包含正常存档和续玩。需要按顺序解谜的《发条小镇》首次从第一关开始。

## 已支持的 383 款

点击游戏名可测试中文随机入口。按游戏目录名排序。范围按玩家看到的序号列出，关卡总数采用本次接入的模式。

| 游戏 | 目录名 | 总数 | 起始范围 |
| --- | --- | ---: | ---: |
| [松果兵工厂](../games/acorn-arsenal/index.html?lang=zh-CN&random=1) | `acorn-arsenal` | 12 | 1–6 |
| [松果保龄球](../games/acorn-bowling/index.html?lang=zh-CN&random=1) | `acorn-bowling` | 24 | 1–12 |
| [横竖抢松果](../games/acorn-duel/index.html?lang=zh-CN&random=1) | `acorn-duel` | 24 | 1–12 |
| [灯影方格](../games/akari-lanterns/index.html?lang=zh-CN&random=1) | `akari-lanterns` | 60 | 1–30 |
| [巷口棒球社](../games/alley-baseball/index.html?lang=zh-CN&random=1) | `alley-baseball` | 6 | 1–3 |
| [摇摇动物船](../games/animal-ferry/index.html?lang=zh-CN&random=1) | `animal-ferry` | 20 | 1–10 |
| [一个消消乐](../games/animal-match/index.html?lang=zh-CN&random=1) | `animal-match` | 16 | 1–8 |
| [踩着箭上去](../games/arrow-ascent/index.html?lang=zh-CN&random=1) | `arrow-ascent` | 12 | 1–6 |
| [气球快递员](../games/balloon-parcel/index.html?lang=zh-CN&random=1) | `balloon-parcel` | 24 | 1–12 |
| [流水小食堂](../games/bamboo-bites/index.html?lang=zh-CN&random=1) | `bamboo-bites` | 48 | 1–24 |
| [小熊借木过河](../games/bear-planks/index.html?lang=zh-CN&random=1) | `bear-planks` | 100 | 1–50 |
| [河狸开闸](../games/beaver-locks/index.html?lang=zh-CN&random=1) | `beaver-locks` | 48 | 1–24 |
| [炮台骑错了](../games/beetle-rider/index.html?lang=zh-CN&random=1) | `beetle-rider` | 24 | 1–12 |
| [小怪兽替补队](../games/bench-beasts/index.html?lang=zh-CN&random=1) | `bench-beasts` | 6 | 1–3 |
| [莓果圈圈](../games/berry-loop/index.html?lang=zh-CN&random=1) | `berry-loop` | 36 | 1–18 |
| [小鸟让一让](../games/bird-parade/index.html?lang=zh-CN&random=1) | `bird-parade` | 60 | 1–30 |
| [饼干岛争夺战](../games/biscuit-isles/index.html?lang=zh-CN&random=1) | `biscuit-isles` | 32 | 1–16 |
| [宝剑用到零](../games/blade-to-zero/index.html?lang=zh-CN&random=1) | `blade-to-zero` | 60 | 1–30 |
| [花溪连线](../games/blossom-flow/index.html?lang=zh-CN&random=1) | `blossom-flow` | 72 | 1–36 |
| [回旋镖果园](../games/boomerang-orchard/index.html?lang=zh-CN&random=1) | `boomerang-orchard` | 48 | 1–24 |
| [噗通大串门](../games/boop-parade/index.html?lang=zh-CN&random=1) | `boop-parade` | 12 | 1–6 |
| [跟青蛙借一跳](../games/borrow-a-hop/index.html?lang=zh-CN&random=1) | `borrow-a-hop` | 36 | 1–18 |
| [明天借我半天](../games/borrowed-morning/index.html?lang=zh-CN&random=1) | `borrowed-morning` | 30 | 1–15 |
| [小鼠也能夺冠](../games/bracket-mouse/index.html?lang=zh-CN&random=1) | `bracket-mouse` | 30 | 1–15 |
| [急刹！面包到了](../games/bread-brake/index.html?lang=zh-CN&random=1) | `bread-brake` | 12 | 1–6 |
| [分身早餐车](../games/breakfast-echoes/index.html?lang=zh-CN&random=1) | `breakfast-echoes` | 12 | 1–6 |
| [铅笔打砖块](../games/brick-breaker/index.html?lang=zh-CN&random=1) | `brick-breaker` | 24 | 1–12 |
| [泡泡果园](../games/bubble-orchard/index.html?lang=zh-CN&random=1) | `bubble-orchard` | 24 | 1–12 |
| [珍珠摇摇茶](../games/bubble-tea/index.html?lang=zh-CN&random=1) | `bubble-tea` | 256 | 1–128 |
| [绑好了再走！](../games/buckle-up/index.html?lang=zh-CN&random=1) | `buckle-up` | 18 | 1–9 |
| [斗牛小兔](../games/bunny-rodeo/index.html?lang=zh-CN&random=1) | `bunny-rodeo` | 16 | 1–8 |
| [纽扣拆拆屋](../games/button-boards/index.html?lang=zh-CN&random=1) | `button-boards` | 48 | 1–24 |
| [蛋糕分一分](../games/cake-halves/index.html?lang=zh-CN&random=1) | `cake-halves` | 36 | 1–18 |
| [小蜡烛走夜路](../games/candle-night/index.html?lang=zh-CN&random=1) | `candle-night` | 60 | 1–30 |
| [糖豆挤挤消](../games/candy-shove/index.html?lang=zh-CN&random=1) | `candy-shove` | 48 | 1–24 |
| [水豚弹上天](../games/capy-launch/index.html?lang=zh-CN&random=1) | `capy-launch` | 36 | 1–18 |
| [水豚泡澡堂](../games/capybara-bath/index.html?lang=zh-CN&random=1) | `capybara-bath` | 12 | 1–6 |
| [拆我家，砸你家](../games/castle-sling/index.html?lang=zh-CN&random=1) | `castle-sling` | 24 | 1–12 |
| [猫鼠翻翻棋](../games/cat-mouse-flip/index.html?lang=zh-CN&random=1) | `cat-mouse-flip` | 36 | 1–18 |
| [猫咪照相馆](../games/cat-portrait/index.html?lang=zh-CN&random=1) | `cat-portrait` | 24 | 1–12 |
| [别让小猫掉下去](../games/cat-seesaw/index.html?lang=zh-CN&random=1) | `cat-seesaw` | 12 | 1–6 |
| [猫咪推箱子](../games/cat-sokoban/index.html?lang=zh-CN&random=1) | `cat-sokoban` | 72 | 1–36 |
| [猫咪潜行](../games/cat-stealth/index.html?lang=zh-CN&random=1) | `cat-stealth` | 24 | 1–12 |
| [猫咪伸懒腰](../games/cat-stretch/index.html?lang=zh-CN&random=1) | `cat-stretch` | 48 | 1–24 |
| [开罐啦！](../games/cats-dinner/index.html?lang=zh-CN&random=1) | `cats-dinner` | 60 | 1–30 |
| [翻转小快递](../games/ceiling-run/index.html?lang=zh-CN&random=1) | `ceiling-run` | 24 | 1–12 |
| [生意一条街](../games/chain-street/index.html?lang=zh-CN&random=1) | `chain-street` | 18 | 1–9 |
| [粉笔跳房子](../games/chalk-hopscotch/index.html?lang=zh-CN&random=1) | `chalk-hopscotch` | 12 | 1–6 |
| [一笔挡回去](../games/chalk-rally/index.html?lang=zh-CN&random=1) | `chalk-rally` | 12 | 1–6 |
| [小鸡躲沙包](../games/chick-dodge/index.html?lang=zh-CN&random=1) | `chick-dodge` | 12 | 1–6 |
| [夹走它的下一招](../games/claw-duel/index.html?lang=zh-CN&random=1) | `claw-duel` | 60 | 1–30 |
| [指尖陶坊](../games/clay-studio/index.html?lang=zh-CN&random=1) | `clay-studio` | 24 | 1–12 |
| [三只钟都不准](../games/clock-clips/index.html?lang=zh-CN&random=1) | `clock-clips` | 60 | 1–30 |
| [机械钟表铺](../games/clockmakers-bench/index.html?lang=zh-CN&random=1) | `clockmakers-bench` | 30 | 1–15 |
| [发条小画家](../games/clockwork-painter/index.html?lang=zh-CN&random=1) | `clockwork-painter` | 120 | 1–60 |
| [发条星城](../games/clockwork-starhold/index.html?lang=zh-CN&random=1) | `clockwork-starhold` | 12 | 1–6 |
| [云朵救援队](../games/cloud-rescue/index.html?lang=zh-CN&random=1) | `cloud-rescue` | 24 | 1–12 |
| [猜色密码](../games/color-code/index.html?lang=zh-CN&random=1) | `color-code` | 20 | 1–10 |
| [给炮弹打个结](../games/comet-knot/index.html?lang=zh-CN&random=1) | `comet-knot` | 12 | 1–6 |
| [星星追着我](../games/comet-tail/index.html?lang=zh-CN&random=1) | `comet-tail` | 24 | 1–12 |
| [向漫画借梯子](../games/comic-ladder/index.html?lang=zh-CN&random=1) | `comic-ladder` | 48 | 1–24 |
| [蚂蚁搬饼干](../games/cookie-carriers/index.html?lang=zh-CN&random=1) | `cookie-carriers` | 56 | 1–28 |
| [饼干穿门战](../games/cookie-gate/index.html?lang=zh-CN&random=1) | `cookie-gate` | 8 | 1–4 |
| [我把路吃掉了](../games/cookie-path/index.html?lang=zh-CN&random=1) | `cookie-path` | 48 | 1–24 |
| [云朵棉花糖](../games/cotton-cloud/index.html?lang=zh-CN&random=1) | `cotton-cloud` | 6 | 1–3 |
| [玩具吊车公司](../games/crane-co/index.html?lang=zh-CN&random=1) | `crane-co` | 16 | 1–8 |
| [月牙饼干铺](../games/crescent-biscuits/index.html?lang=zh-CN&random=1) | `crescent-biscuits` | 30 | 1–15 |
| [球拍长歪了](../games/crooked-paddle/index.html?lang=zh-CN&random=1) | `crooked-paddle` | 24 | 1–12 |
| [十字刀客](../games/cross-slash/index.html?lang=zh-CN&random=1) | `cross-slash` | 12 | 1–6 |
| [小熊打铁铺](../games/cub-keysmith/index.html?lang=zh-CN&random=1) | `cub-keysmith` | 48 | 1–24 |
| [卷毛理发店](../games/curl-salon/index.html?lang=zh-CN&random=1) | `curl-salon` | 12 | 1–6 |
| [等齐了再开球](../games/curling-cues/index.html?lang=zh-CN&random=1) | `curling-cues` | 12 | 1–6 |
| [弧线任意球](../games/curve-kick/index.html?lang=zh-CN&random=1) | `curve-kick` | 20 | 1–10 |
| [割绳子](../games/cut-the-rope/index.html?lang=zh-CN&random=1) | `cut-the-rope` | 12 | 1–6 |
| [和魔王分牌](../games/demon-deal/index.html?lang=zh-CN&random=1) | `demon-deal` | 24 | 1–12 |
| [课桌冰壶](../games/desk-curling/index.html?lang=zh-CN&random=1) | `desk-curling` | 12 | 1–6 |
| [桌面漂移](../games/desk-drift/index.html?lang=zh-CN&random=1) | `desk-drift` | 6 | 1–3 |
| [指尖滑板](../games/desk-skate/index.html?lang=zh-CN&random=1) | `desk-skate` | 10 | 1–5 |
| [桌面潜行者](../games/desk-sneak/index.html?lang=zh-CN&random=1) | `desk-sneak` | 15 | 1–7 |
| [海豚逐浪](../games/dolphin-bay/index.html?lang=zh-CN&random=1) | `dolphin-bay` | 18 | 1–9 |
| [多米诺大师](../games/domino-cascade/index.html?lang=zh-CN&random=1) | `domino-cascade` | 24 | 1–12 |
| [多米诺数阵](../games/domino-tiling/index.html?lang=zh-CN&random=1) | `domino-tiling` | 60 | 1–30 |
| [一颗种子两头长](../games/double-sprout/index.html?lang=zh-CN&random=1) | `double-sprout` | 48 | 1–24 |
| [一针两面](../games/double-stitch/index.html?lang=zh-CN&random=1) | `double-stitch` | 24 | 1–12 |
| [小鸭一个都不能少](../games/duck-crew/index.html?lang=zh-CN&random=1) | `duck-crew` | 18 | 1–9 |
| [老鹰抓小鸡](../games/eagle-chicks/index.html?lang=zh-CN&random=1) | `eagle-chicks` | 12 | 1–6 |
| [满街都是我](../games/echo-avenue/index.html?lang=zh-CN&random=1) | `echo-avenue` | 15 | 1–7 |
| [回声迷宫](../games/echo-maze/index.html?lang=zh-CN&random=1) | `echo-maze` | 60 | 1–30 |
| [墙外是近路](../games/edge-tunnels/index.html?lang=zh-CN&random=1) | `edge-tunnels` | 48 | 1–24 |
| [电梯值班员](../games/elevator-dispatch/index.html?lang=zh-CN&random=1) | `elevator-dispatch` | 15 | 1–7 |
| [飞盘等我](../games/fetch-flight/index.html?lang=zh-CN&random=1) | `fetch-flight` | 30 | 1–15 |
| [花火接力](../games/firework-relay/index.html?lang=zh-CN&random=1) | `firework-relay` | 36 | 1–18 |
| [谁先出拳](../games/first-strike/index.html?lang=zh-CN&random=1) | `first-strike` | 54 | 1–27 |
| [抓石子儿](../games/five-pebbles/index.html?lang=zh-CN&random=1) | `five-pebbles` | 16 | 1–8 |
| [翻屋找鱼干](../games/flip-room/index.html?lang=zh-CN&random=1) | `flip-room` | 20 | 1–10 |
| [翻页动画社](../games/flipbook-club/index.html?lang=zh-CN&random=1) | `flipbook-club` | 9 | 1–4 |
| [冰上分家](../games/floe-slice/index.html?lang=zh-CN&random=1) | `floe-slice` | 21 | 1–10 |
| [楼下接好啦](../games/floor-catch/index.html?lang=zh-CN&random=1) | `floor-catch` | 48 | 1–24 |
| [奶泡画小猫](../games/foam-kitten/index.html?lang=zh-CN&random=1) | `foam-kitten` | 12 | 1–6 |
| [把世界调糊一点](../games/fog-lens/index.html?lang=zh-CN&random=1) | `fog-lens` | 48 | 1–24 |
| [折页寻猫](../games/fold-cat/index.html?lang=zh-CN&random=1) | `fold-cat` | 24 | 1–12 |
| [森林炸弹人](../games/forest-bomber/index.html?lang=zh-CN&random=1) | `forest-bomber` | 12 | 1–6 |
| [山林消防队](../games/forest-fire-crew/index.html?lang=zh-CN&random=1) | `forest-fire-crew` | 24 | 1–12 |
| [化石开盲盒](../games/fossil-find/index.html?lang=zh-CN&random=1) | `fossil-find` | 27 | 1–13 |
| [狐狸还没选好藏哪儿](../games/fox-alibi/index.html?lang=zh-CN&random=1) | `fox-alibi` | 48 | 1–24 |
| [狐狸换洞啦](../games/fox-burrows/index.html?lang=zh-CN&random=1) | `fox-burrows` | 20 | 1–10 |
| [暂停键只有一颗](../games/freeze-step/index.html?lang=zh-CN&random=1) | `freeze-step` | 12 | 1–6 |
| [冰雷符阵](../games/frost-thunder-wards/index.html?lang=zh-CN&random=1) | `frost-thunder-wards` | 8 | 1–4 |
| [三桌客人点三道菜](../games/fruit-banquet/index.html?lang=zh-CN&random=1) | `fruit-banquet` | 48 | 1–24 |
| [谁快谁再挑](../games/fruit-tempo/index.html?lang=zh-CN&random=1) | `fruit-tempo` | 24 | 1–12 |
| [猫毛滚滚](../games/furball-roll/index.html?lang=zh-CN&random=1) | `furball-roll` | 12 | 1–6 |
| [踢走小炸弹](../games/fuse-kick/index.html?lang=zh-CN&random=1) | `fuse-kick` | 36 | 1–18 |
| [花庭华容](../games/garden-klotski/index.html?lang=zh-CN&random=1) | `garden-klotski` | 72 | 1–36 |
| [圈块菜园](../games/garden-plots/index.html?lang=zh-CN&random=1) | `garden-plots` | 72 | 1–36 |
| [你开价，我选边](../games/gear-bid/index.html?lang=zh-CN&random=1) | `gear-bid` | 36 | 1–18 |
| [宝石切磨师](../games/gem-cut/index.html?lang=zh-CN&random=1) | `gem-cut` | 20 | 1–10 |
| [这招送你了](../games/gift-a-move/index.html?lang=zh-CN&random=1) | `gift-a-move` | 36 | 1–18 |
| [挑一只送给你](../games/gift-line/index.html?lang=zh-CN&random=1) | `gift-line` | 30 | 1–15 |
| [碎瓷开花](../games/gilded-flowers/index.html?lang=zh-CN&random=1) | `gilded-flowers` | 36 | 1–18 |
| [玻璃风铃铺](../games/glass-chime/index.html?lang=zh-CN&random=1) | `glass-chime` | 8 | 1–4 |
| [滑行邮差](../games/glide-post/index.html?lang=zh-CN&random=1) | `glide-post` | 48 | 1–24 |
| [鼯鼠送信](../games/glider-mail/index.html?lang=zh-CN&random=1) | `glider-mail` | 20 | 1–10 |
| [萤火弹弹队](../games/glow-ricochet/index.html?lang=zh-CN&random=1) | `glow-ricochet` | 24 | 1–12 |
| [宝箱是诱饵](../games/golden-detour/index.html?lang=zh-CN&random=1) | `golden-detour` | 30 | 1–15 |
| [夜市捞金鱼](../games/goldfish-scoop/index.html?lang=zh-CN&random=1) | `goldfish-scoop` | 9 | 1–4 |
| [夜市套大鹅](../games/goose-rings/index.html?lang=zh-CN&random=1) | `goose-rings` | 12 | 1–6 |
| [一路绿灯](../games/green-wave/index.html?lang=zh-CN&random=1) | `green-wave` | 24 | 1–12 |
| [方格舰队](../games/grid-fleet/index.html?lang=zh-CN&random=1) | `grid-fleet` | 12 | 1–6 |
| [姑苏寻物记](../games/gusu-hidden-objects/index.html?lang=zh-CN&random=1) | `gusu-hidden-objects` | 24 | 1–12 |
| [仓鼠鼓鼓腮](../games/hamster-cheeks/index.html?lang=zh-CN&random=1) | `hamster-cheeks` | 36 | 1–18 |
| [仓鼠推币机](../games/hamster-pusher/index.html?lang=zh-CN&random=1) | `hamster-pusher` | 12 | 1–6 |
| [一笔画滑道](../games/hamster-track/index.html?lang=zh-CN&random=1) | `hamster-track` | 24 | 1–12 |
| [勇者，先欠着](../games/hero-credit/index.html?lang=zh-CN&random=1) | `hero-credit` | 48 | 1–24 |
| [消失的橡皮擦](../games/hidden-eraser/index.html?lang=zh-CN&random=1) | `hidden-eraser` | 24 | 1–12 |
| [下坡点亮夜市](../games/hill-lights/index.html?lang=zh-CN&random=1) | `hill-lights` | 30 | 1–15 |
| [种子去搭车](../games/hitch-seed/index.html?lang=zh-CN&random=1) | `hitch-seed` | 30 | 1–15 |
| [蜂蜜保卫战](../games/honey-heist/index.html?lang=zh-CN&random=1) | `honey-heist` | 8 | 1–4 |
| [巷口投篮](../games/hoop-alley/index.html?lang=zh-CN&random=1) | `hoop-alley` | 12 | 1–6 |
| [偷走脚步声](../games/hush-bottle/index.html?lang=zh-CN&random=1) | `hush-bottle` | 12 | 1–6 |
| [奶油转一圈](../games/icing-orbit/index.html?lang=zh-CN&random=1) | `icing-orbit` | 20 | 1–10 |
| [染色花田](../games/ink-bloom/index.html?lang=zh-CN&random=1) | `ink-bloom` | 48 | 1–24 |
| [章鱼倒着走](../games/ink-recoil/index.html?lang=zh-CN&random=1) | `ink-recoil` | 60 | 1–30 |
| [圈地小画家](../games/ink-territory/index.html?lang=zh-CN&random=1) | `ink-territory` | 30 | 1–15 |
| [隐形猫又来了](../games/invisible-kitty/index.html?lang=zh-CN&random=1) | `invisible-kitty` | 12 | 1–6 |
| [果酱夹心消](../games/jam-sandwich/index.html?lang=zh-CN&random=1) | `jam-sandwich` | 48 | 1–24 |
| [果冻黏黏碰](../games/jelly-cling/index.html?lang=zh-CN&random=1) | `jelly-cling` | 36 | 1–18 |
| [方向键也能卖](../games/key-bazaar/index.html?lang=zh-CN&random=1) | `key-bazaar` | 12 | 1–6 |
| [追风纸鸢](../games/kite-on-the-wind/index.html?lang=zh-CN&random=1) | `kite-on-the-wind` | 18 | 1–9 |
| [猫咪拆家](../games/kitten-chaos/index.html?lang=zh-CN&random=1) | `kitten-chaos` | 12 | 1–6 |
| [小猫借把伞](../games/kitten-umbrella/index.html?lang=zh-CN&random=1) | `kitten-umbrella` | 30 | 1–15 |
| [梯间寻宝](../games/ladder-rescue/index.html?lang=zh-CN&random=1) | `ladder-rescue` | 40 | 1–20 |
| [萤火回声](../games/lantern-echo/index.html?lang=zh-CN&random=1) | `lantern-echo` | 30 | 1–15 |
| [小车只认脚下](../games/lantern-rover/index.html?lang=zh-CN&random=1) | `lantern-rover` | 24 | 1–12 |
| [小鱼快关灯](../games/lantern-shoal/index.html?lang=zh-CN&random=1) | `lantern-shoal` | 12 | 1–6 |
| [最后一班渡船](../games/last-ferry/index.html?lang=zh-CN&random=1) | `last-ferry` | 30 | 1–15 |
| [最后一传](../games/last-pass/index.html?lang=zh-CN&random=1) | `last-pass` | 24 | 1–12 |
| [末班车追踪令](../games/last-stop-clues/index.html?lang=zh-CN&random=1) | `last-stop-clues` | 60 | 1–30 |
| [药水别摇匀](../games/layer-spells/index.html?lang=zh-CN&random=1) | `layer-spells` | 48 | 1–24 |
| [熄灯之后](../games/lights-out/index.html?lang=zh-CN&random=1) | `lights-out` | 40 | 1–20 |
| [醒狮上桩](../games/lion-poles/index.html?lang=zh-CN&random=1) | `lion-poles` | 12 | 1–6 |
| [液体猫咪](../games/liquid-kitty/index.html?lang=zh-CN&random=1) | `liquid-kitty` | 18 | 1–9 |
| [机械修复所](../games/little-fix/index.html?lang=zh-CN&random=1) | `little-fix` | 10 | 1–5 |
| [小小编组站](../games/little-rail-yard/index.html?lang=zh-CN&random=1) | `little-rail-yard` | 72 | 1–36 |
| [哪把椅子在撒谎](../games/lying-chair/index.html?lang=zh-CN&random=1) | `lying-chair` | 60 | 1–30 |
| [万能剪贴簿](../games/magic-scrapbook/index.html?lang=zh-CN&random=1) | `magic-scrapbook` | 12 | 1–6 |
| [磁铁总动员](../games/magnet-bots/index.html?lang=zh-CN&random=1) | `magnet-bots` | 30 | 1–15 |
| [叠牌寻对](../games/mahjong-solitaire/index.html?lang=zh-CN&random=1) | `mahjong-solitaire` | 24 | 1–12 |
| [滚珠木迷宫](../games/marble-maze/index.html?lang=zh-CN&random=1) | `marble-maze` | 30 | 1–15 |
| [弹珠派对](../games/marble-rush/index.html?lang=zh-CN&random=1) | `marble-rush` | 12 | 1–6 |
| [弹珠变身赛](../games/marble-shift/index.html?lang=zh-CN&random=1) | `marble-shift` | 12 | 1–6 |
| [弹珠机关工坊](../games/marble-works/index.html?lang=zh-CN&random=1) | `marble-works` | 20 | 1–10 |
| [借一笔打魔王](../games/matchstick-quest/index.html?lang=zh-CN&random=1) | `matchstick-quest` | 72 | 1–36 |
| [豆豆迷宫](../games/maze-muncher/index.html?lang=zh-CN&random=1) | `maze-muncher` | 12 | 1–6 |
| [牧羊犬出动](../games/meadow-herder/index.html?lang=zh-CN&random=1) | `meadow-herder` | 12 | 1–6 |
| [恐龙的脚步是西瓜](../games/melon-foley/index.html?lang=zh-CN&random=1) | `melon-foley` | 24 | 1–12 |
| [相册翻翻](../games/memory-album/index.html?lang=zh-CN&random=1) | `memory-album` | 12 | 1–6 |
| [流星锤小兔](../games/meteor-hare/index.html?lang=zh-CN&random=1) | `meteor-hare` | 18 | 1–9 |
| [吃谁变谁](../games/mimic-feast/index.html?lang=zh-CN&random=1) | `mimic-feast` | 32 | 1–16 |
| [镜湖双兔](../games/mirror-bunnies/index.html?lang=zh-CN&random=1) | `mirror-bunnies` | 100 | 1–50 |
| [镜面灯塔](../games/mirror-lighthouse/index.html?lang=zh-CN&random=1) | `mirror-lighthouse` | 42 | 1–21 |
| [地鼠借锤子](../games/mole-mallet/index.html?lang=zh-CN&random=1) | `mole-mallet` | 12 | 1–6 |
| [鼹鼠开近道](../games/mole-shortcut/index.html?lang=zh-CN&random=1) | `mole-shortcut` | 12 | 1–6 |
| [给魔王挑装备](../games/monster-outfit/index.html?lang=zh-CN&random=1) | `monster-outfit` | 30 | 1–15 |
| [怪兽试吃会](../games/monster-tasters/index.html?lang=zh-CN&random=1) | `monster-tasters` | 28 | 1–14 |
| [山海镇妖关](../games/mountain-spirit-pass/index.html?lang=zh-CN&random=1) | `mountain-spirit-pass` | 10 | 1–5 |
| [手摇八音盒](../games/music-box-roll/index.html?lang=zh-CN&random=1) | `music-box-roll` | 16 | 1–8 |
| [鸟窝要试睡](../games/nest-test/index.html?lang=zh-CN&random=1) | `nest-test` | 18 | 1–9 |
| [盒里还有盒](../games/nested-locks/index.html?lang=zh-CN&random=1) | `nested-locks` | 12 | 1–6 |
| [套娃出远门](../games/nesting-trip/index.html?lang=zh-CN&random=1) | `nesting-trip` | 48 | 1–24 |
| [守夜小火车](../games/night-rail-guard/index.html?lang=zh-CN&random=1) | `night-rail-guard` | 12 | 1–6 |
| [谁藏了栗子？](../games/nut-mystery/index.html?lang=zh-CN&random=1) | `nut-mystery` | 10 | 1–5 |
| [谁不一样](../games/odd-buddies/index.html?lang=zh-CN&random=1) | `odd-buddies` | 12 | 1–6 |
| [我是老司机](../games/old-driver/index.html?lang=zh-CN&random=1) | `old-driver` | 16 | 1–8 |
| [旧物焕新所](../games/old-things-renewal/index.html?lang=zh-CN&random=1) | `old-things-renewal` | 27 | 1–13 |
| [一根面条](../games/one-noodle/index.html?lang=zh-CN&random=1) | `one-noodle` | 18 | 1–9 |
| [一页侦探](../games/one-page-detective/index.html?lang=zh-CN&random=1) | `one-page-detective` | 12 | 1–6 |
| [一笔修路](../games/one-road/index.html?lang=zh-CN&random=1) | `one-road` | 36 | 1–18 |
| [星球接力](../games/orbit-hopper/index.html?lang=zh-CN&random=1) | `orbit-hopper` | 30 | 1–15 |
| [一杆小星球](../games/orbit-putt/index.html?lang=zh-CN&random=1) | `orbit-putt` | 12 | 1–6 |
| [折纸军团](../games/origami-bastion/index.html?lang=zh-CN&random=1) | `origami-bastion` | 10 | 1–5 |
| [同舟共桨](../games/otter-oars/index.html?lang=zh-CN&random=1) | `otter-oars` | 12 | 1–6 |
| [立体装箱大师](../games/pack-perfect/index.html?lang=zh-CN&random=1) | `pack-perfect` | 16 | 1–8 |
| [调色小画室](../games/paint-recipes/index.html?lang=zh-CN&random=1) | `paint-recipes` | 9 | 1–4 |
| [纸桥工程师](../games/paper-bridge/index.html?lang=zh-CN&random=1) | `paper-bridge` | 54 | 1–27 |
| [纸上马戏团](../games/paper-circus/index.html?lang=zh-CN&random=1) | `paper-circus` | 12 | 1–6 |
| [火柴人跳水](../games/paper-diver/index.html?lang=zh-CN&random=1) | `paper-diver` | 12 | 1–6 |
| [纸飞机](../games/paper-flight/index.html?lang=zh-CN&random=1) | `paper-flight` | 12 | 1–6 |
| [纸上高尔夫](../games/paper-golf/index.html?lang=zh-CN&random=1) | `paper-golf` | 9 | 1–4 |
| [纸丘炮战](../games/paper-hill-artillery/index.html?lang=zh-CN&random=1) | `paper-hill-artillery` | 12 | 1–6 |
| [纸间飞钩](../games/paper-hook/index.html?lang=zh-CN&random=1) | `paper-hook` | 12 | 1–6 |
| [纸偶杂耍](../games/paper-juggler/index.html?lang=zh-CN&random=1) | `paper-juggler` | 8 | 1–4 |
| [小小剪纸铺](../games/paper-lace/index.html?lang=zh-CN&random=1) | `paper-lace` | 24 | 1–12 |
| [纸械试验场](../games/paper-machines/index.html?lang=zh-CN&random=1) | `paper-machines` | 12 | 1–6 |
| [纸弹对决](../games/paper-rounds/index.html?lang=zh-CN&random=1) | `paper-rounds` | 9 | 1–4 |
| [纸页故事家](../games/paper-storyteller/index.html?lang=zh-CN&random=1) | `paper-storyteller` | 18 | 1–9 |
| [纸片相扑](../games/paper-sumo/index.html?lang=zh-CN&random=1) | `paper-sumo` | 8 | 1–4 |
| [时停纸战](../games/paper-timefight/index.html?lang=zh-CN&random=1) | `paper-timefight` | 18 | 1–9 |
| [摩登时代](../games/paper-tower/index.html?lang=zh-CN&random=1) | `paper-tower` | 12 | 1–6 |
| [纸翼试飞场](../games/paper-wing-lab/index.html?lang=zh-CN&random=1) | `paper-wing-lab` | 24 | 1–12 |
| [纸间祖玛](../games/paper-zuma/index.html?lang=zh-CN&random=1) | `paper-zuma` | 6 | 1–3 |
| [透视小镇](../games/parallax-village/index.html?lang=zh-CN&random=1) | `parallax-village` | 18 | 1–9 |
| [快递分拣局](../games/parcel-sorter/index.html?lang=zh-CN&random=1) | `parcel-sorter` | 6 | 1–3 |
| [猫爪竞拍会](../games/paw-auction/index.html?lang=zh-CN&random=1) | `paw-auction` | 8 | 1–4 |
| [猫爪抢鱼干](../games/paws-and-fish/index.html?lang=zh-CN&random=1) | `paws-and-fish` | 9 | 1–4 |
| [泡泡占海湾](../games/pearl-bay/index.html?lang=zh-CN&random=1) | `pearl-bay` | 15 | 1–7 |
| [开蚌串手链](../games/pearl-bracelet/index.html?lang=zh-CN&random=1) | `pearl-bracelet` | 6 | 1–3 |
| [抽一颗，全串消](../games/pearl-loop/index.html?lang=zh-CN&random=1) | `pearl-loop` | 72 | 1–36 |
| [孤子跳棋](../games/peg-solitaire/index.html?lang=zh-CN&random=1) | `peg-solitaire` | 120 | 1–60 |
| [小岛连桥](../games/pencil-bridges/index.html?lang=zh-CN&random=1) | `pencil-bridges` | 84 | 1–42 |
| [一笔围栏](../games/pencil-fences/index.html?lang=zh-CN&random=1) | `pencil-fences` | 36 | 1–18 |
| [不等号谜题](../games/pencil-futoshiki/index.html?lang=zh-CN&random=1) | `pencil-futoshiki` | 72 | 1–36 |
| [铅笔数和](../games/pencil-kakuro/index.html?lang=zh-CN&random=1) | `pencil-kakuro` | 90 | 1–45 |
| [铅笔数织](../games/pencil-nonogram/index.html?lang=zh-CN&random=1) | `pencil-nonogram` | 48 | 1–24 |
| [铅笔拉力赛](../games/pencil-rally/index.html?lang=zh-CN&random=1) | `pencil-rally` | 16 | 1–8 |
| [铅笔数独](../games/pencil-sudoku/index.html?lang=zh-CN&random=1) | `pencil-sudoku` | 42 | 1–21 |
| [企鹅搬家公司](../games/penguin-movers/index.html?lang=zh-CN&random=1) | `penguin-movers` | 24 | 1–12 |
| [企鹅造雪道](../games/penguin-slope/index.html?lang=zh-CN&random=1) | `penguin-slope` | 20 | 1–10 |
| [错位摄影师](../games/perspective-snap/index.html?lang=zh-CN&random=1) | `perspective-snap` | 6 | 1–3 |
| [郊游小巴](../games/picnic-bus/index.html?lang=zh-CN&random=1) | `picnic-bus` | 48 | 1–24 |
| [叠罗汉赛跑](../games/piggyback-rally/index.html?lang=zh-CN&random=1) | `piggyback-rally` | 36 | 1–18 |
| [拔针救援](../games/pin-rescue/index.html?lang=zh-CN&random=1) | `pin-rescue` | 24 | 1–12 |
| [管线工坊](../games/pipe-workshop/index.html?lang=zh-CN&random=1) | `pipe-workshop` | 99 | 1–49 |
| [布偶小诊所](../games/plush-infirmary/index.html?lang=zh-CN&random=1) | `plush-infirmary` | 24 | 1–12 |
| [掌心造物岛](../games/pocket-islet/index.html?lang=zh-CN&random=1) | `pocket-islet` | 12 | 1–6 |
| [口袋停车场](../games/pocket-traffic/index.html?lang=zh-CN&random=1) | `pocket-traffic` | 99 | 1–49 |
| [背包里有座地下城](../games/pocket-vault/index.html?lang=zh-CN&random=1) | `pocket-vault` | 60 | 1–30 |
| [行李箱里的小龙](../games/pocket-wyrm/index.html?lang=zh-CN&random=1) | `pocket-wyrm` | 40 | 1–20 |
| [一竿过九弯](../games/pole-raft/index.html?lang=zh-CN&random=1) | `pole-raft` | 12 | 1–6 |
| [小蛙踏荷](../games/pond-steps/index.html?lang=zh-CN&random=1) | `pond-steps` | 72 | 1–36 |
| [爆米花开锅](../games/popcorn-pot/index.html?lang=zh-CN&random=1) | `popcorn-pot` | 12 | 1–6 |
| [立体书工坊](../games/popup-atelier/index.html?lang=zh-CN&random=1) | `popup-atelier` | 20 | 1–10 |
| [布丁分头走](../games/pudding-split/index.html?lang=zh-CN&random=1) | `pudding-split` | 48 | 1–24 |
| [绒球碰碰消](../games/puff-pops/index.html?lang=zh-CN&random=1) | `puff-pops` | 48 | 1–24 |
| [缝一只会跳的气球](../games/puff-stitch/index.html?lang=zh-CN&random=1) | `puff-stitch` | 24 | 1–12 |
| [河豚过圈](../games/puffer-hoops/index.html?lang=zh-CN&random=1) | `puffer-hoops` | 12 | 1–6 |
| [一拉就开演](../games/pull-the-show/index.html?lang=zh-CN&random=1) | `pull-the-show` | 24 | 1–12 |
| [小狗学歪了](../games/pup-school/index.html?lang=zh-CN&random=1) | `pup-school` | 12 | 1–6 |
| [小狗泡泡澡](../games/pup-spa/index.html?lang=zh-CN&random=1) | `pup-spa` | 4 | 1–2 |
| [小狗绕大树](../games/puppy-leash/index.html?lang=zh-CN&random=1) | `puppy-leash` | 12 | 1–6 |
| [画线救小狗](../games/puppy-shelter/index.html?lang=zh-CN&random=1) | `puppy-shelter` | 24 | 1–12 |
| [刺猬接果子](../games/quill-fruit/index.html?lang=zh-CN&random=1) | `quill-fruit` | 12 | 1–6 |
| [拼布小铺](../games/quilt-patches/index.html?lang=zh-CN&random=1) | `quilt-patches` | 24 | 1–12 |
| [合成小兔](../games/rabbit-merge/index.html?lang=zh-CN&random=1) | `rabbit-merge` | 12 | 1–6 |
| [最后一笔交给雨](../games/rain-wash/index.html?lang=zh-CN&random=1) | `rain-wash` | 20 | 1–10 |
| [雨滴旅行](../games/raindrop-trip/index.html?lang=zh-CN&random=1) | `raindrop-trip` | 18 | 1–9 |
| [篮筐接力](../games/rebound-hoop/index.html?lang=zh-CN&random=1) | `rebound-hoop` | 24 | 1–12 |
| [后坐力存钱罐](../games/recoil-jar/index.html?lang=zh-CN&random=1) | `recoil-jar` | 12 | 1–6 |
| [反着来](../games/reverse-command/index.html?lang=zh-CN&random=1) | `reverse-command` | 6 | 1–3 |
| [倒带侦探](../games/rewind-sleuth/index.html?lang=zh-CN&random=1) | `rewind-sleuth` | 12 | 1–6 |
| [小船不许碰](../games/ripple-pier/index.html?lang=zh-CN&random=1) | `ripple-pier` | 12 | 1–6 |
| [撕条河，搭座桥](../games/river-ribbon/index.html?lang=zh-CN&random=1) | `river-ribbon` | 48 | 1–24 |
| [卷走一条路](../games/road-scroll/index.html?lang=zh-CN&random=1) | `road-scroll` | 48 | 1–24 |
| [打出去的牌成精了](../games/rogue-backs/index.html?lang=zh-CN&random=1) | `rogue-backs` | 72 | 1–36 |
| [滚滚印章](../games/roll-print/index.html?lang=zh-CN&random=1) | `roll-print` | 24 | 1–12 |
| [翻滚石块](../games/rolling-block/index.html?lang=zh-CN&random=1) | `rolling-block` | 48 | 1–24 |
| [屋顶留一瓦](../games/rooftop-paws/index.html?lang=zh-CN&random=1) | `rooftop-paws` | 36 | 1–18 |
| [地毯洗香香](../games/rug-rescue/index.html?lang=zh-CN&random=1) | `rug-rescue` | 6 | 1–3 |
| [禁令贴到哪儿好](../games/rule-stickers/index.html?lang=zh-CN&random=1) | `rule-stickers` | 60 | 1–30 |
| [球门长腿了](../games/running-goals/index.html?lang=zh-CN&random=1) | `running-goals` | 12 | 1–6 |
| [沙画消除](../games/sand-ribbons/index.html?lang=zh-CN&random=1) | `sand-ribbons` | 12 | 1–6 |
| [沙丘引泉](../games/sand-springs/index.html?lang=zh-CN&random=1) | `sand-springs` | 24 | 1–12 |
| [沙滩城堡](../games/sandcastle-bay/index.html?lang=zh-CN&random=1) | `sandcastle-bay` | 24 | 1–12 |
| [沙漏里有只鼠](../games/sandglass-mouse/index.html?lang=zh-CN&random=1) | `sandglass-mouse` | 12 | 1–6 |
| [翻面三明治](../games/sandwich-flip/index.html?lang=zh-CN&random=1) | `sandwich-flip` | 60 | 1–30 |
| [蚂蚁闻香路](../games/scent-trail/index.html?lang=zh-CN&random=1) | `scent-trail` | 30 | 1–15 |
| [邻座小心愿](../games/seat-harmony/index.html?lang=zh-CN&random=1) | `seat-harmony` | 32 | 1–16 |
| [七拍撞八拍](../games/seven-eight/index.html?lang=zh-CN&random=1) | `seven-eight` | 60 | 1–30 |
| [一盏走马灯](../games/shadow-carousel/index.html?lang=zh-CN&random=1) | `shadow-carousel` | 24 | 1–12 |
| [光影博物馆](../games/shadow-gallery/index.html?lang=zh-CN&random=1) | `shadow-gallery` | 12 | 1–6 |
| [影子捉迷藏](../games/shadow-path/index.html?lang=zh-CN&random=1) | `shadow-path` | 24 | 1–12 |
| [影子钉在这儿](../games/shadow-pin/index.html?lang=zh-CN&random=1) | `shadow-pin` | 48 | 1–24 |
| [皮影戏班](../games/shadow-theatre/index.html?lang=zh-CN&random=1) | `shadow-theatre` | 24 | 1–12 |
| [潮滩探宝队](../games/shell-survey/index.html?lang=zh-CN&random=1) | `shell-survey` | 18 | 1–9 |
| [一网打尽](../games/shoal-loop/index.html?lang=zh-CN&random=1) | `shoal-loop` | 20 | 1–10 |
| [咔嚓搭桥](../games/shutter-bridge/index.html?lang=zh-CN&random=1) | `shutter-bridge` | 36 | 1–18 |
| [这块地往右掉](../games/sideways-orchard/index.html?lang=zh-CN&random=1) | `sideways-orchard` | 60 | 1–30 |
| [方格战记](../games/siege-tactics/index.html?lang=zh-CN&random=1) | `siege-tactics` | 12 | 1–6 |
| [路牌搬家](../games/signpost-shuffle/index.html?lang=zh-CN&random=1) | `signpost-shuffle` | 60 | 1–30 |
| [蛛丝守林夜](../games/silkwood-watch/index.html?lang=zh-CN&random=1) | `silkwood-watch` | 12 | 1–6 |
| [蚕宝啃树叶](../games/silkworm-leaf/index.html?lang=zh-CN&random=1) | `silkworm-leaf` | 30 | 1–15 |
| [我画的小鱼会游](../games/sketch-fish/index.html?lang=zh-CN&random=1) | `sketch-fish` | 15 | 1–7 |
| [打水漂](../games/skipping-stones/index.html?lang=zh-CN&random=1) | `skipping-stones` | 24 | 1–12 |
| [楼影花园](../games/skyscraper-garden/index.html?lang=zh-CN&random=1) | `skyscraper-garden` | 72 | 1–36 |
| [山道速降](../games/slalom-sketch/index.html?lang=zh-CN&random=1) | `slalom-sketch` | 12 | 1–6 |
| [史莱姆揉揉乐](../games/slime-lab/index.html?lang=zh-CN&random=1) | `slime-lab` | 6 | 1–3 |
| [弹弓快递](../games/slingshot-post/index.html?lang=zh-CN&random=1) | `slingshot-post` | 24 | 1–12 |
| [追风单车赛](../games/slipstream-sprint/index.html?lang=zh-CN&random=1) | `slipstream-sprint` | 10 | 1–5 |
| [零食整理铺](../games/snack-shelves/index.html?lang=zh-CN&random=1) | `snack-shelves` | 48 | 1–24 |
| [蜗牛背上的城](../games/snail-hamlet/index.html?lang=zh-CN&random=1) | `snail-hamlet` | 28 | 1–14 |
| [雪地寻踪](../games/snow-tracks/index.html?lang=zh-CN&random=1) | `snow-tracks` | 72 | 1–36 |
| [雪球还给你](../games/snowball-return/index.html?lang=zh-CN&random=1) | `snowball-return` | 12 | 1–6 |
| [摇一场小雪](../games/snowglobe-studio/index.html?lang=zh-CN&random=1) | `snowglobe-studio` | 24 | 1–12 |
| [雪庭寻光](../games/snowlight-slide/index.html?lang=zh-CN&random=1) | `snowlight-slide` | 72 | 1–36 |
| [雪人的头先走](../games/snowman-detour/index.html?lang=zh-CN&random=1) | `snowman-detour` | 48 | 1–24 |
| [肥皂溜冰场](../games/soap-slide/index.html?lang=zh-CN&random=1) | `soap-slide` | 72 | 1–36 |
| [想要的别打坏](../games/spare-the-wing/index.html?lang=zh-CN&random=1) | `spare-the-wing` | 30 | 1–15 |
| [拐弯乒乓球](../games/spin-pong/index.html?lang=zh-CN&random=1) | `spin-pong` | 10 | 1–5 |
| [小心劈叉！](../games/split-rides/index.html?lang=zh-CN&random=1) | `split-rides` | 12 | 1–6 |
| [小猫没来过](../games/spotless-cat/index.html?lang=zh-CN&random=1) | `spotless-cat` | 48 | 1–24 |
| [邮票别撕散](../games/stamp-rivals/index.html?lang=zh-CN&random=1) | `stamp-rivals` | 30 | 1–15 |
| [磁力夺星](../games/star-magnets/index.html?lang=zh-CN&random=1) | `star-magnets` | 10 | 1–5 |
| [整条街都是我演的](../games/street-standin/index.html?lang=zh-CN&random=1) | `street-standin` | 30 | 1–15 |
| [小偷长长手](../games/stretch-hand/index.html?lang=zh-CN&random=1) | `stretch-hand` | 24 | 1–12 |
| [一勺糖画](../games/sugar-painting/index.html?lang=zh-CN&random=1) | `sugar-painting` | 12 | 1–6 |
| [切片糖工坊](../games/sugar-slices/index.html?lang=zh-CN&random=1) | `sugar-slices` | 72 | 1–36 |
| [行李箱收纳师](../games/suitcase-story/index.html?lang=zh-CN&random=1) | `suitcase-story` | 30 | 1–15 |
| [宝箱还得背下山](../games/summit-chest/index.html?lang=zh-CN&random=1) | `summit-chest` | 48 | 1–24 |
| [给楼下留点阳光](../games/sunlit-neighbors/index.html?lang=zh-CN&random=1) | `sunlit-neighbors` | 48 | 1–24 |
| [拼一场太阳雨](../games/sunshower-loop/index.html?lang=zh-CN&random=1) | `sunshower-loop` | 36 | 1–18 |
| [卷卷寿司](../games/sushi-scroll/index.html?lang=zh-CN&random=1) | `sushi-scroll` | 24 | 1–12 |
| [寿司胖胖猫](../games/sushi-tumble/index.html?lang=zh-CN&random=1) | `sushi-tumble` | 12 | 1–6 |
| [借招小侠](../games/swap-swords/index.html?lang=zh-CN&random=1) | `swap-swords` | 18 | 1–9 |
| [门开了，路没了](../games/swing-door/index.html?lang=zh-CN&random=1) | `swing-door` | 48 | 1–24 |
| [车尾变车头](../games/switchback-train/index.html?lang=zh-CN&random=1) | `switchback-train` | 96 | 1–48 |
| [小镇道岔](../games/switchyard/index.html?lang=zh-CN&random=1) | `switchyard` | 24 | 1–12 |
| [松手，收剑！](../games/sword-gather/index.html?lang=zh-CN&random=1) | `sword-gather` | 48 | 1–24 |
| [抽桌布大师](../games/tablecloth-trick/index.html?lang=zh-CN&random=1) | `tablecloth-trick` | 12 | 1–6 |
| [七巧山河](../games/tangram-landscapes/index.html?lang=zh-CN&random=1) | `tangram-landscapes` | 24 | 1–12 |
| [林间帐篷](../games/tent-camp/index.html?lang=zh-CN&random=1) | `tent-camp` | 60 | 1–30 |
| [拉我一把！](../games/tether-bears/index.html?lang=zh-CN&random=1) | `tether-bears` | 13 | 1–6 |
| [证据会化掉](../games/thaw-clues/index.html?lang=zh-CN&random=1) | `thaw-clues` | 60 | 1–30 |
| [绕线开花](../games/thread-bloom/index.html?lang=zh-CN&random=1) | `thread-bloom` | 48 | 1–24 |
| [潮汐哨塔](../games/tidal-outposts/index.html?lang=zh-CN&random=1) | `tidal-outposts` | 12 | 1–6 |
| [潮汐造岛师](../games/tide-sculpt/index.html?lang=zh-CN&random=1) | `tide-sculpt` | 20 | 1–10 |
| [扎染小院](../games/tie-dye-yard/index.html?lang=zh-CN&random=1) | `tie-dye-yard` | 36 | 1–18 |
| [一根钢丝](../games/tightrope-walk/index.html?lang=zh-CN&random=1) | `tightrope-walk` | 30 | 1–15 |
| [抽木搭桥](../games/timber-crossing/index.html?lang=zh-CN&random=1) | `timber-crossing` | 36 | 1–18 |
| [时间修理师](../games/time-mender/index.html?lang=zh-CN&random=1) | `time-mender` | 20 | 1–10 |
| [小小拆迁师](../games/tiny-wreck/index.html?lang=zh-CN&random=1) | `tiny-wreck` | 18 | 1–9 |
| [小镇广播站](../games/town-radio/index.html?lang=zh-CN&random=1) | `town-radio` | 42 | 1–21 |
| [本领交换所](../games/trait-swap/index.html?lang=zh-CN&random=1) | `trait-swap` | 16 | 1–8 |
| [树屋小火车](../games/tree-train/index.html?lang=zh-CN&random=1) | `tree-train` | 20 | 1–10 |
| [隧道滑板猫](../games/tube-kitty/index.html?lang=zh-CN&random=1) | `tube-kitty` | 20 | 1–10 |
| [拔河别太用力](../games/tug-trick/index.html?lang=zh-CN&random=1) | `tug-trick` | 12 | 1–6 |
| [拆楼大师](../games/tumble-town/index.html?lang=zh-CN&random=1) | `tumble-town` | 30 | 1–15 |
| [积木两面画](../games/twin-blocks/index.html?lang=zh-CN&random=1) | `twin-blocks` | 24 | 1–12 |
| [一剪两张脸](../games/twin-cut/index.html?lang=zh-CN&random=1) | `twin-cut` | 12 | 1–6 |
| [双门奇旅](../games/twin-portal-journey/index.html?lang=zh-CN&random=1) | `twin-portal-journey` | 18 | 1–9 |
| [画里找不同](../games/twin-sketch/index.html?lang=zh-CN&random=1) | `twin-sketch` | 18 | 1–9 |
| [两头都馋](../games/twin-snack/index.html?lang=zh-CN&random=1) | `twin-snack` | 36 | 1–18 |
| [只寄两枚图章](../games/twin-stamps/index.html?lang=zh-CN&random=1) | `twin-stamps` | 60 | 1–30 |
| [双键小侠](../games/two-key-hero/index.html?lang=zh-CN&random=1) | `two-key-hero` | 24 | 1–12 |
| [教外星人认雨伞](../games/umbrella-class/index.html?lang=zh-CN&random=1) | `umbrella-class` | 60 | 1–30 |
| [借个伞影](../games/umbrella-hitch/index.html?lang=zh-CN&random=1) | `umbrella-hitch` | 12 | 1–6 |
| [尾浪飞板](../games/wake-board/index.html?lang=zh-CN&random=1) | `wake-board` | 12 | 1–6 |
| [推着小屋走](../games/walking-cottage/index.html?lang=zh-CN&random=1) | `walking-cottage` | 24 | 1–12 |
| [荒原复绿](../games/wasteland-rewild/index.html?lang=zh-CN&random=1) | `wasteland-rewild` | 8 | 1–4 |
| [水上拓画铺](../games/water-marbling/index.html?lang=zh-CN&random=1) | `water-marbling` | 8 | 1–4 |
| [水彩分类](../games/water-sort/index.html?lang=zh-CN&random=1) | `water-sort` | 24 | 1–12 |
| [火漆印章铺](../games/wax-letter/index.html?lang=zh-CN&random=1) | `wax-letter` | 6 | 1–3 |
| [雾海描鲸师](../games/whale-sight/index.html?lang=zh-CN&random=1) | `whale-sight` | 30 | 1–15 |
| [这阵风归谁](../games/wind-duel/index.html?lang=zh-CN&random=1) | `wind-duel` | 48 | 1–24 |
| [这张牌有个洞](../games/window-deck/index.html?lang=zh-CN&random=1) | `window-deck` | 60 | 1–30 |
| [发条夺旗赛](../games/windup-flags/index.html?lang=zh-CN&random=1) | `windup-flags` | 8 | 1–4 |
| [借风帆船赛](../games/windward-regatta/index.html?lang=zh-CN&random=1) | `windward-regatta` | 12 | 1–6 |
| [冰淇淋别倒！](../games/wobble-cone/index.html?lang=zh-CN&random=1) | `wobble-cone` | 12 | 1–6 |
| [颠勺大师](../games/wok-flip/index.html?lang=zh-CN&random=1) | `wok-flip` | 12 | 1–6 |
| [木版套色](../games/woodblock-print/index.html?lang=zh-CN&random=1) | `woodblock-print` | 24 | 1–12 |
| [榫卯动物园](../games/woodlock-zoo/index.html?lang=zh-CN&random=1) | `woodlock-zoo` | 20 | 1–10 |
| [羊群里有个我](../games/wool-disguise/index.html?lang=zh-CN&random=1) | `wool-disguise` | 12 | 1–6 |
| [毛线解结](../games/yarn-untangle/index.html?lang=zh-CN&random=1) | `yarn-untangle` | 48 | 1–24 |
| [昨天的我](../games/yesterday-me/index.html?lang=zh-CN&random=1) | `yesterday-me` | 24 | 1–12 |
| [昨日防线](../games/yesterday-watch/index.html?lang=zh-CN&random=1) | `yesterday-watch` | 12 | 1–6 |

## 沿用普通入口的 129 款

包括需要前序进度的游戏、持续经营或养成的游戏，以及没有独立编号关卡的对局、自由玩法等。信息流可统一传参，这些游戏会忽略 `random=1`。

| 游戏 | 目录名 |
| --- | --- |
| 动物连连看 | `animal-link` |
| 蚂蚁王国 | `ant-burrow` |
| 星屑巡航 | `asteroid-patrol` |
| 旧物拍卖会 | `attic-auction` |
| 纸间双陆棋 | `backgammon` |
| 背包远征 | `backpack-frontier` |
| 小熊淘金记 | `bear-gold-pan` |
| 纸上碰碰车 | `bumper-ring` |
| 面包出炉啦 | `bun-bake` |
| 商队远行 | `caravan-trader` |
| 街角卡牌店 | `card-shop-notebook` |
| 合成小猫 | `cat-merge` |
| 猫咪温泉旅馆 | `cat-onsen` |
| 符号奇匣 | `charm-reels` |
| 纸上西洋跳棋 | `checkers` |
| 纸上国际象棋 | `chess` |
| 小鸡过马路 | `chicken-crossing` |
| 争上游 | `climb-up` |
| 发条小镇 | `clockwork-town` |
| 云间来信 | `cloud-leap` |
| 垂直极限 | `core-descent` |
| 挖到地心去 | `core-digger` |
| 街角咖啡店 | `corner-coffee` |
| 角隅拼棋 | `corner-polyomino` |
| 异样回廊 | `corridor-anomalies` |
| 给猫盖被子 | `cozy-cat-quilt` |
| 彩笔大作战 | `crayon-rush` |
| 大乾诗圣 | `daqian-poet` |
| 地底手记 | `deep-dig-notebook` |
| 地底守灯人 | `deep-lamp-keeper` |
| 骰隐江湖 | `dice-jianghu` |
| 点格成方 | `dots-and-boxes` |
| 斗地主 | `doudizhu` |
| 纸城地牢 | `dungeon-expedition` |
| 五骰记分簿 | `five-dice-scorebook` |
| 一树四季 | `four-season-bonsai` |
| 狐狸面包房 | `fox-bakery` |
| 谁在镜头后 | `frame-witness` |
| 空当接龙 | `freecell` |
| 金拉米 | `gin-rummy` |
| 女神的衣橱 | `goddess-wardrobe` |
| 黄金矿工 | `gold-miner` |
| 五子棋 | `gomoku` |
| 红心大战 | `hearts` |
| 草药炼金铺 | `herbal-alchemy` |
| 六角小田园 | `hex-meadow` |
| 山间小旅馆 | `hillside-inn` |
| 蜜蜂花园 | `honeybee-garden` |
| 火锅争夺战 | `hotpot-party` |
| 猫爪冰球 | `ice-paws` |
| 墨牌工坊 | `ink-poker` |
| 小猫抓娃娃 | `kitten-crane` |
| 纸间接龙 | `klondike` |
| 小鱼化鲲 | `little-kun` |
| 失落文字簿 | `lost-glyphs` |
| 一滴就满 | `lotus-splash` |
| 播种棋 | `mancala` |
| 纸上防线 | `maxtd` |
| 深夜煎饼摊 | `midnight-pancake` |
| 迷你割草 | `mini-mow` |
| 雾海渔记 | `mist-sea-journal` |
| 苔光山谷 | `mosslight-valley` |
| 南通长牌 | `nantong-changpai` |
| 夜访登记簿 | `night-guestbook` |
| 九宫格探险 | `nine-grid` |
| 九宫格探险 | `ninefold-quest` |
| 上班摸鱼 | `office-slacker` |
| 一键钓鱼 | `one-cast` |
| 再翻一张 | `one-more-card` |
| 纸兽家谱 | `paper-beast-lineage` |
| 纸间节拍 | `paper-beat` |
| 纸上台球 | `paper-billiards` |
| 爆米花小径 | `paper-blast-path` |
| 纸境造景师 | `paper-diorama` |
| 纸上农场 | `paper-farm` |
| 纸上地铁 | `paper-metro` |
| 纸上弹珠台 | `paper-pinball` |
| 纸间黑白棋 | `paper-reversi` |
| 纸上贪吃蛇 | `paper-snake` |
| 纸塔牌途 | `paper-spire` |
| 叠叠高 | `paper-stack` |
| 纸间衣橱 | `paper-wardrobe` |
| 钉阵旅人 | `peg-expedition` |
| 铅笔扫雷 | `pencil-mines` |
| 纸间拼图 | `picture-slide` |
| 口袋水族馆 | `pocket-aquarium` |
| 袖珍文明 | `pocket-civilization` |
| 口袋小宇宙 | `pocket-cosmos` |
| 小小游乐园 | `pocket-funfair` |
| 黑洞大吞噬 | `pocket-vortex` |
| 九十九号邮局 | `post-office-99` |
| 捣蛋浣熊 | `raccoon-mischief` |
| 奇物鉴定室 | `relic-cabinet` |
| 街区调度局 | `rescue-dispatch` |
| 弹球小堡 | `ricochet-delvers` |
| 移门庄园 | `room-drafts` |
| 夜班回收队 | `salvage-shift` |
| 放学守门员 | `school-goalkeeper` |
| 画腿快跑 | `scribble-legs` |
| 荒岛七日 | `seven-day-island` |
| 指尖羽毛球 | `shuttle-rally` |
| 六面勇者 | `six-face-hero` |
| 云港指挥台 | `sky-traffic` |
| 浮岛商旅 | `skybound-caravan` |
| 铲雪小队 | `snow-plow` |
| 胖猫挤沙发 | `sofa-cats` |
| 候鸟南飞 | `southbound-flock` |
| 蜘蛛纸牌 | `spider-solitaire` |
| 陀螺大赛 | `spinning-tops` |
| 蘑菇疯长 | `spore-grove` |
| 卡片聚落 | `stack-village` |
| 拼招小侠 | `stitch-hero` |
| 攀峰手记 | `summit-journal` |
| 拆毛衣 | `sweater-unravel` |
| 糖葫芦小摊 | `tanghulu-cart` |
| 同一扇窗，三十年 | `thirty-winters` |
| 三招定胜负 | `three-move-duel` |
| 三秒大挑战 | `three-second-club` |
| 潮汐小馆 | `tidal-table` |
| 赶海日记 | `tidepool-journal` |
| 小小流水线 | `tiny-factory` |
| 小镇监工 | `town-overseer` |
| 纸间升级 | `tractor` |
| 24 点 | `twenty-four` |
| 山谷狙击 | `valley-shot` |
| 晴雨花铺 | `weather-florist` |
| 林间快门 | `woodland-shutter` |
| 纸上象棋 | `xiangqi` |
| 寄给昨天的伞 | `yesterday-parcel` |
