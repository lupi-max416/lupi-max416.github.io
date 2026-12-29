# lumas

[博客首页](https://lupi-max416.github.io/) · [课程](https://lupi-max416.github.io/courses/) · [归档](https://lupi-max416.github.io/archives/) · [订阅](https://lupi-max416.github.io/atom.xml)

[图与网络](https://lupi-max416.github.io/courses/graph-theory/) 按课堂顺序分为 15 讲。讲义在 `content/gt-*.md`，课程标识为 `graph-theory`，`order` 是讲次。每讲配图放在 `assets/art/`，文件名与 `slug` 一致。原有七篇的链接沿用到对应讲次，跨讲内容在正文互相引用。

[初等数论](https://lupi-max416.github.io/courses/number-theory/) 按实际授课分为 14 讲。正文在 `content/nt-*.md`，课程标识为 `number-theory`。第 12 讲引入 Pell 方程，第 13 讲续讲连分数与类数公式，第 14 讲是椭圆曲线专题。

这是一个可以独立打开的静态博客。GitHub Pages 从仓库根目录提供网站。文章、模板与生成结果在同一个分支，不再依赖 Hexo 或 Volantis。字体、头像、背景和公式样式均随站点发布。

## 新增一篇笔记

使用 Node.js 20 或更高版本。第一次在本机打开项目时，在仓库目录运行 `npm ci`。Windows PowerShell 也可以使用 `npm.cmd`。

在 `content/` 新建一个 UTF-8 的 Markdown 文件，例如 `05-basis.md`。文件名只用于管理，文章链接由 `slug` 决定。

```markdown
---
title: 基向量与坐标
slug: basis
course: linear-algebra
order: 3
date: '2026-12-29'
summary: 同一个向量换一组基来描述，坐标会发生什么变化？
tags: [向量, 坐标]
---

## 从一个例子开始

行内公式写成 $v = 2e_1 + 3e_2$。

$$
v = \begin{pmatrix} 2 \\ 3 \end{pmatrix}
$$
```

- `date` 请填实际发布日期。`slug` 用唯一的小写英文、数字和连字符，发布后保持不变。
- `course` 可选 `linear-algebra`（线性代数）、`graph-theory`（图与网络）、`number-theory`（初等数论）、`data-structures`（数据结构）或 `journal`（随笔）。`order` 控制课程内的先后顺序。
- 新课程在 `tools/site.mjs` 注册，参考现有课程。`cover` 默认使用课程配图，可指定 `assets/art/` 下不带扩展名的 SVG 文件名。
- 用二级或三级标题生成文内目录。代码块标记语言，例如 `python`、`cpp`。图片放在 `assets/` 下，普通笔记中可写 `![说明](../../assets/example.webp)`。
- 四篇入门示范笔记保留了 `sample: true`，由 AI 辅助编写。个人新作不必写这个字段。草稿请保存在公开仓库之外。
- 如需撤下笔记，同时移除对应的 `notes/文章标识/index.html` 后再生成。不要只删除 Markdown 而保留旧页面。

## 生成与预览

```sh
npm run build
npm run check
npm run preview
```

打开 [本地预览](http://127.0.0.1:4173/)。按 Ctrl+C 结束。也可直接双击根目录 `index.html`。更新 Markdown 后要重新运行构建和检查。预览服务器仅监听本机。

构建会重新生成首页、文章页、课程页、归档、搜索索引、订阅和站点地图。请改 `tools/` 的模板与 `assets/site.css`、`assets/site.js`，直接修改生成的 HTML 会在下次构建时被覆盖。

## 发布

确认修改范围后，将 Markdown 和生成的页面一同提交并推送。只上传 Markdown 不会触发重新生成。

```sh
git status --short
git add -A
git diff --cached --stat
git commit -m "新增课程笔记"
git push origin main
```

## 首页与阅读

- 窗台时钟使用访客设备的本地时间。头发、窗外光线、灯光、微粒可以暂停，右下角可进入壁纸模式，Esc 返回。
- 发丝动画由 `assets/breeze.js` 驱动，分区与关节位置对应 1635 × 962 的现有插画。若换图，请同步调整坐标或停用该脚本。直接双击源码内的首页时，浏览器可能限制读取本地纹理，使用本地预览服务器可以查看完整动效。
- Ctrl+K 或 ⌘K 打开本地全文搜索。文章支持 KaTeX、代码高亮、复制、目录和上一篇、下一篇导航。
- 头像和背景来源见[关于页](https://lupi-max416.github.io/about/#credits)，站点字体与图标许可见 [assets/licenses.txt](assets/licenses.txt)。插画版权归各自权利人所有。
