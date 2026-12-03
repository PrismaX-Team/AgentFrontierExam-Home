# 题包驱动的网站内容

## 本次交付

2026-12-03 的发布版本读取 `AFE_Taskonomy_v1/逐题分类.tsv` 选定的 40 题，共 86 份公开文档、170 个湿实验子题。按最新范围保留 10 个领域、15 种任务类型，删除数学领域；分类为空时显示 0。网站读取源题包，不改写源题包。

用户确认：正文保持题包原文，界面、分类、目录导航继续中英双语。源文件中已有的中文、英文和混合内容不由网站改写。详情页中的科学参数、阈值、输出格式、工具说明和验收要求直接来自题包。

任务目录只展示题名、短摘要、领域、类型和层级，条目不可点击；筛选、矩阵定位和分页保持可用。首页任务展示与金字塔题卡保留完整详情入口。详情仍由同一读取器生成，展示范围不改变源内容的自动同步方式。

## 更新命令

安装已锁定的构建依赖后，直接从源目录导入并构建：

```sh
npm ci --ignore-scripts
npm run build -- --source /path/to/AFE_Taskonomy_v1
npm run check
npm run check:archive -- /path/to/AFE_Taskonomy_v1
```

`npm run dev -- --source /path/to/AFE_Taskonomy_v1` 会先同步并构建，再在 `http://localhost:4173/` 提供预览。已有预览服务时只需重新构建，它会读取新的静态输出。也可设置 `AFE_TASK_SOURCE`，随后直接运行 `npm run build`。需要只同步内容时使用 `npm run import:tasks -- --source ...`。

流程是：**选题与分类表 → Harbor 题包 → 公开内容快照 → 中英文静态页面**。新增、修改、移除任务后，更新选题分类表再运行同一命令即可。导入不执行题包、Dockerfile、评分器或参考解，也不解压输入数据。

GitHub Pages 无法访问内部源目录，因此仓库保留 `src/data/tasks.json` 这一份确定性的公开快照。普通构建从快照生成页面；带源目录的构建先更新快照。没有变化的题包重复导入不会改写快照。目录数量、分布图、矩阵、筛选、分页和相关任务都由同一组记录计算。

## 选题与版本

选题表必须提供 `题包`、`主领域`、`主要科学流程`、`归档相对路径`。可增加 `发布题包路径` 或 `package_path` 明确指定版本；否则优先使用 `by_domain` 分类链接，并在存在流程链接时检查两者是否指向同一个版本。没有分类链接的新题可直接使用归档路径。

这避免把当前 10 道 Drug 题误读成原始版本：分类视图指向的是 `scored_versions` 评分版。只读取选题表内的任务，不遍历目录自动发布其他包。重复身份、未知分类、指向不同版本的分类链接、无效 TOML/JSON 会报错，不会静默丢掉题目。

2026-12-03 用户确认：来自 `drug_lk_hard` 的任务在网站统一归入 Medicine（医学）。读取器先按原分类链接解析题包版本，再依据解析后的来源目录应用这项网站分类；源选题表和分类链接不改写。当前 10 道 Drug 题全部由化学转入医学，医学共 12 题、化学共 8 题；再次导入也会保留此分类。

默认沿用本批已确认的 L1。仅在旧包缺少等级或写 `not-applicable` 时使用这个默认值；题包明确写 L1/L2/L3 时读取其值。

## 读取哪些内容

| 来源 | 网站用途 |
| --- | --- |
| `instruction.md` | 完整题面，保留原来的段落、章节、列表、表格、代码块与科学符号 |
| `[task]` 的 name、version、authors.name | 题包身份、版本和任务署名；不读取联系人邮箱 |
| `[agent].timeout_sec` 与 `[environment]` 的 cpus、gpus、memory_mb、storage_mb | 标示当前运行配置；不展示 Dockerfile 或构建脚本 |
| `environment/input/`、`environment/data/` 下的公开 Markdown 和定义性 JSON | 输入说明、实验背景、验收契约、结构与配体说明、计算协议、单位、方法和模型说明 |
| `items.json` | 全部子题、候选条件及检索主题；按原有结构展示，可逐题展开 |
| `docs/public/` 与 `README.public.md` | 新题包可以直接放入的补充公开说明 |
| `metadata.website.documents` | 可选的其他 Markdown / JSON 说明文件路径 |

训练集、测试集、查询数据表、development 数据、批量参考能量以及科学数据二进制文件不复制到官网。`tests/`、`solution/`、`authoring/`、内部迁移记录和构建环境文件不作为公开正文。题面本身给出的输入说明、输出要求和科学契约完整保留。相对路径和软链接经包边界检查；读取器不会把包外文件带到网页。

JSON 使用统一的键值和列表阅读组件，不为每道题编写组件。较长的记录数组可以逐条展开；所有记录仍在页面中，原始文件也可下载。Markdown 使用关闭原始 HTML 的 [markdown-it](https://github.com/markdown-it/markdown-it) 解析，TOML 使用 [smol-toml](https://github.com/squirrelchat/smol-toml)。不把文件内容当成可执行脚本。

## 标题、语言与首页

`src/data/task-presentation.json` 只保留旧题已有的稳定 URL 和双语展示标题，属于可选的展示层。题面和验收条件不写在这里。旧展示标题关联导入时的源标题；源标题改变后自动采用新标题，保留原 URL，避免旧译名覆盖新题意。新任务未登记时，标题从题面首个标题提取，URL 从题包键生成，短摘要从题面首段或实验背景的 `scientific_question` 提取。

若题包提供 `instruction.en.md` / `instruction.zh.md`，页面自动使用对应语种；没有译文时两种界面都显示同一份原文。以下是可选的网站元数据，普通 Harbor 包不需要增加它们也能导入：

```toml
[metadata.website]
slug = "stable-task-url"
title_en = "Optional English display title"
title_zh = "可选中文展示标题"
summary_en = "Optional short catalogue description."
summary_zh = "可选的目录简述。"
documents = ["docs/public/scientific-protocol.md"]
```

首页只关联当前选题，已移除的占位题不会留在展示卡或相关任务中。七块 L1 几何保持原样；暂时没有入选任务的活动保留其说明和零题筛选入口。已有配图的正式任务优先用于展示，无配图任务无需生成图片。

## 验证

- `npm run check` 构建并检查 96 个中英文页面、链接、锚点、语言切换、资源，以及公开文档下载与快照内容一致。
- 自动测试覆盖版本选择、内容完整性、边界、翻译选择、重复导入，以及新增一题、修改题面和从清单移除题目后重新生成。
- `npm run check:archive` 对快照和源目录作逐题、逐文档的完整比较，检测内容或分类是否过期。
- 浏览器验收覆盖中英文、桌面浅色与手机深色、四页目录、零题筛选、全部 40 题的手机阅读、结构化子题展开和首页入口。

当前数量属于这次选题，不是导入器的限制。未来已有分类的题包可以通过同一流程加入，而不必编写新的详情页。
