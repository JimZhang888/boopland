# 游戏素材更新

站点保留纯静态部署和本地双击入口。打包和版本检查只在开发时运行。正常浏览与 Vercel 部署无需安装新依赖。

## 更新图片后

在仓库根目录使用 Node.js。下列命令重新生成封面和已接入的游戏素材版本。一起提交变动的图片、脚本和页面。

```sh
node scripts/update-lobby-data.cjs
node scripts/update-art-versions.cjs
node --test tests/art-delivery.test.cjs tests/catalogue-startup.test.cjs tests/fourteen-languages.test.cjs
```

两个更新脚本都支持 `--check` 只读检查。若另有任务正在编辑同一游戏，先确认工作区改动。

- 大厅封面按每张图的内容生成版本。换一张封面只更新这一张的图片地址。精简清单加载失败时仍能从完整清单使用普通路径。
- 已接入的游戏在 `scripts/update-art-versions.cjs` 的 `sets` 中列出。每款游戏的运行图片共用一个版本，动态拼接的图片地址、预加载、CSS 和 SVG 中的引用须一致。增加引用时使用与同款游戏现有地址相同的 `?art=` 和十二位版本号，再运行更新脚本。新增素材目录时同步登记。
- 两款换装游戏的首屏美术脚本各自按内容生成版本。已有的服饰分包继续使用 `scripts/wardrobe-packs.cjs` 的版本规则。《纸间衣橱》的完整背景稿保留在 `games/paper-wardrobe/scene-art.js`，由更新脚本生成首屏与五个分包。修改原稿后重新生成，避免直接编辑生成文件。
- 《我穿越到大乾当诗圣》的 13 张 PNG 是源文件。换图时同步生成同名无损 WebP，保持原始宽高和透明通道，保留完全透明像素的 RGB，并在转码后逐像素核对 RGBA。版本脚本不负责图片转码。新图片只有在确认不再引用原稿后才考虑加入 `.vercelignore`。

## 上线后抽查

浏览器中选择带 `?art=` 的图片或美术脚本，检查响应包含 `max-age=2592000` 和 `immutable`。再检查常规入口 HTML 没有获得长期缓存。复访时保持浏览器缓存开启。游戏内打开非默认背景，确认首次选择下载对应分包，刷新后能恢复存档。
