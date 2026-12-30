# 大厅前 200 款玩法回归

范围按开发前的大厅顺序固定，从《猫咪推箱子》到《珍珠摇摇茶》。文件名中的数字表示当时的排名。用游戏目录名定位测试，即使日后大厅顺序变化也能复跑。测试不写大厅清单或评分表。

## 运行

在仓库根目录用 Node.js 运行。以下命令使用 Node.js 24 验证。

```powershell
node --test --test-concurrency=2 --test-reporter=spec tests/featured-*.test.cjs
node --test --test-concurrency=2 --test-reporter=spec tests/featured/*.browser.cjs
```

第一条运行规则、关卡和存档测试，不启动浏览器。第二条需要 Chrome 和 `playwright-core`。可以用 `PLAYWRIGHT_CORE` 环境变量指向本机已有的模块目录。测试复用 [浏览器启动脚本](../gameplay/suite.cjs)，支持 `CHROME_CHANNEL`。若设置 `SHOTS`，会把各局的关键画面写到指定目录，建议使用仓库外的绝对路径。

单独检查《抽一颗，全串消》的线头接力可以运行以下命令。

```powershell
node --test --test-name-pattern="^pearl-loop" tests/featured-041-050.test.cjs tests/featured/041-050.browser.cjs
```

## 逐关复查

[逐关测试](./campaigns.cjs) 单独执行，覆盖八款游戏的 220 个新增关卡和谜题。检查《镜湖双兔》的 100 个采花关、《弹珠机关工坊》的 12 份维修单，以及《想要的别打坏》《抽一颗，全串消》《这阵风归谁》《谁先出拳》《行李箱里的小龙》《五骰记分簿》各 18 题。

```powershell
node --test --test-reporter=spec tests/featured/campaigns.cjs
```

逐关测试通过游戏里的按钮和棋盘执行操作。解谜路线取自规则求解器或已核验的操作序列。《镜湖双兔》在浏览器中直接点击页面控件，其余七款使用模拟触摸。根据游戏分别核对通关、续关、普通模式进度隔离及刷新读档。规则测试另行检查关卡约束和解法。

## 如何解读结果

- 规则测试覆盖 200 款游戏。根据每款的玩法，检查可解性、回合顺序、资源消耗、碰撞、输入边界或回放。部分浏览器闭包中的逻辑由测试从源码提取后隔离运行。
- 每个浏览器用例对应一款游戏。测试使用独立的浏览器上下文，在本地文件或拦截到本机资源的测试页面上操作。部分用例使用预设棋盘、测试存档、可控时钟或在内存中加入的观察点来复现后期状态。这些观察点不会写入游戏文件。
- 前 50 款每 10 款一个文件，后 150 款每 50 款一个文件。小屏用例采用 Chrome 模拟触摸。测试通过只表明相应场景的断言成立，玩家体验和正式评分还需另行评估。

完整回归可再运行以下测试。游戏入口脚本使用 `BROWSER_CHANNEL` 指定浏览器，默认 Chrome。

```powershell
node --test --test-concurrency=2 --test-reporter=spec tests/*.test.cjs
node tests/game-entry-browser.cjs
node tests/game-languages-browser.cjs --lobby
```
