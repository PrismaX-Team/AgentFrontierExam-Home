# 官网设计与协作

[启动说明](../README.md#run-locally) · [当前范围](../项目现状.md) · [排版原则](visual-design.md) · [首页交互](research-notebook.md)

## 修改位置

| 页面 | 入口 |
| --- | --- |
| 首页主视觉与翻页 | `src/views/home.mjs`、`src/views/folio.mjs`、`src/assets/folio.js` 和 `src/assets/folio.css` |
| 任务配图 | `scripts/lib/plates.mjs` 和 `src/data/plates.mjs` |
| 导航、语言、主题、页脚 | `src/views/layout.mjs`、`src/views/footer.mjs`、`src/assets/site.js` 和 `src/assets/site.css` |
| 目录、矩阵与题面 | `src/views/catalog.mjs`、`src/views/coverage.mjs` 和 `src/views/task-content.mjs` |
| 榜单、协作实验和交卷回放 | `src/views/experiments.mjs`、`src/assets/study.js` 和 `src/assets/study.css` |
| 数据范围 | `src/data/publication.mjs`、`scripts/lib/snapshot.mjs` 和 `scripts/check.mjs` |
| 共建指南与研究解读 | `src/data/blog/` 和 `src/views/research-note.mjs` |
| 科学委员会与贡献者 | `src/data/contributors.mjs` |

## 已有设计取舍

- 首页保留米白纸面、浅绿页栏和原有中英文标题比例。桌面首屏同时容纳导航、标题和主视觉。窄屏及字体放大时允许自然滚动。主视觉仍在评审中。
- 切换目录、榜单和共建页时，标题可见字形的起点保持一致。等字体加载完再比较长标题、中文末行和人名。
- 目录每页十条简介共用一个面板。矩阵交点筛选列表。十道开放题另设详情入口。更新时检查快照、下载、生成页面和离线包的范围。
- 绿色、蓝色和赭黄分别标记独立研究、共享研究和协作实验。暗色主题使用炭黑阅读底和低饱和实色。不要只靠颜色区分成绩和无效记录。
- 主榜标明比较样本。协作实验单独展示人数、计分口径和成员结果。回放按真实交卷顺序对齐，保留每次交卷的用时。

## 提交前检查

运行 `npm run check` 和 `git diff --check`。建议在 1440 × 900、1280 × 800、1024 × 768 与 390 × 844 检查涉及的页面。切换中英文和明暗主题，验证触控、键盘、减少动态效果和语言切换后的选中状态。

协作阶段将改动提交到以 `collab/website` 为目标的拉取请求。`main` 的推送会触发官网发布。
