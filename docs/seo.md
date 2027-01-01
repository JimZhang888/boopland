# Boopland 搜索收录与发布

## 更新页面

游戏名称、玩法简介、封面、分类和各语言版本沿用根目录 `gamelist.js`。每次更新清单、入口、共用脚本或分类样式后，在项目根目录依次运行以下命令。生成文件与改动一起发布，静态站点无需安装依赖。

```sh
node scripts/update-lobby-data.cjs
node scripts/update-startup-versions.cjs
node scripts/update-seo.cjs
node --test tests/seo.test.cjs tests/fourteen-languages.test.cjs tests/startup-cache.test.cjs
```

已有命令 `node scripts/update-sitemap.cjs` 现在也会同步搜索信息和分类页。生成命令均支持 `--check`，只检查差异。分类文案和分组在 `scripts/seo-catalogue.cjs`，模板在 `scripts/update-seo.cjs`。请在源文件改动，生成区的手工修改会被覆盖。

- 游戏采用站点地图中已有的 `https://www.boopland.com/games/<slug>/index.html` 作为规范网址。分享、语言与随机开局参数仍可使用。搜索摘要和分享卡片默认英文，浏览器标题和描述跟随全站语言。
- 首页与大厅保留 14 种语言的链接。分类总览位于 [collections/index.html](../collections/index.html)，可以从大厅页脚进入。分类卡片、简介和游戏链接均可直接从 HTML 读取，切换语言复用大厅词典。
- 图片仍使用登记的封面。部分分享平台可能不展示 SVG 图片。游戏依然需要 JavaScript 才能运行，关闭脚本时提供简介和相关游戏链接。

## 通知搜索引擎

[GitHub 工作流](../.github/workflows/indexnow.yml) 在收到成功的 `Production` 部署状态事件时运行。需启用 GitHub Actions，并由部署集成回传该事件。若项目未回传事件，可在确认主分支版本已上线后，从 GitHub Actions 的 IndexNow 页面选择主分支手动运行。

[通知脚本](../scripts/indexnow.cjs) 先核对正式域名上的公开验证文件和站点地图。任一项不符即停止。首次或缓存失效时提交整张地图，以后比较上次成功保存的各页摘要，只通知新增、更新和移除的网址。游戏目录内的脚本、图片和关卡等变动也会参与比较。验证文件由 IndexNow 公开访问，与 Bing 站长账户的验证文件分开。不要把账户密码或 Bing API 密钥写入仓库。

本地运行 `node scripts/indexnow.cjs` 只显示待检查的网址数，不发起网络请求。工作流使用 `--submit` 并把状态保存在站外的临时目录。HTTP 200 或 202 只表示提交已接收或待验证，无法保证排名或收录。参阅 [IndexNow 协议](https://www.indexnow.org/documentation)。

## 发布后核对

1. 在 [Bing 站长工具](https://www.bing.com/webmasters/) 核对 `www.boopland.com` 的所有权，确认 [站点地图](https://www.boopland.com/sitemap.xml) 已被读取。已有验证文件不代表账户已验证。
2. 用网址检查工具抽查首页、游戏大厅、猫咪分类和《合成小猫》，区分抓取失败、等待收录与已经收录的页面。
3. 在 Vercel Analytics 中筛选 `yahoo.com` 并查看更具体的来源和访问页面。按周观察趋势。来源域名无法说明具体搜索词。
