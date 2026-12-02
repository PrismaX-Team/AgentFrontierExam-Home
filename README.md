# Agent Frontier Exam

Agent Frontier Exam evaluates AI agents on scientific work, from demanding research workflows to verifiable breakthroughs. This repository contains the English and Chinese Taskonomy website and its editorial documentation.

**[Visit the Agent Frontier Exam website](https://prismax-team.github.io/AgentFrontierExam-Home/).** GitHub Pages publishes the site from this public repository. Each push to `main` builds the site, checks it and deploys the result.

The first offline edition is available in the [v0.1 release](https://github.com/PrismaX-Team/AgentFrontierExam-Home/releases/tag/v0.1.0). Run `npm run package:offline` to build a self-contained copy of the current bilingual site.

![Four scientific task cards showing a star cluster, a connectivity matrix, a river corridor and a crystal lattice](review/v0.1-showcase.png)

## Explore the site

- The pyramid links scientific workflows, scientific breakthroughs and major breakthroughs to examples. Selecting a solid brings that level forward. The three sectors at the centre of L1 each open a different activity. Examples come only from the selected collection; empty activities retain their catalogue links. A faded solid opens its own level. The complete pyramid beside **All levels**, the surrounding paper and Escape return to the assembled view.
- Explore 40 selected tasks by field, task type or scientific level. A divided glass dish shows the 11 fields, a tray of 15 wells shows the activities, and a three-tier pyramid shows the level counts. Hover, focus or tap a vessel or its label to read the count. All 11 fields and 15 types remain visible, including zero-count categories. The matrix and searchable index show non-clickable task summaries, ten tasks per page. Homepage showcase and pyramid cards open the full task instructions and public scientific references.
- Contribute illustrates how a workflow, scientific breakthrough or major breakthrough fits in a task package. It links to Duanyan ReX, the official Harbor task format, the annotated package guide and the participation and authorship rules.
- Choose **中文** or **EN** in the header to open the same page in the other language, including the current catalogue filters. Search matches terms from either language. The sun and moon control switches between warm ivory and charcoal. The site follows the system appearance until the reader makes a choice.
- The footer links to Shanghai AI Laboratory, Duanyan and project resources. **Copy citation** copies a BibTeX entry for the benchmark website.

## Run locally

Use Node.js 24 and npm. Run `npm ci --ignore-scripts` to install the locked build dependencies. The published website is static and has no application server or runtime API dependency.

```sh
npm ci --ignore-scripts
npm run dev
```

Open `http://127.0.0.1:4173/`. To choose a port, run `npm run dev -- --port 8080`.

| Command | Output |
| --- | --- |
| `npm run build` | Build a static site from the committed public content snapshot |
| `npm run build -- --source /path/to/AFE_Taskonomy_v1` | Import the selected Harbor packages and build the website in one command |
| `npm run import:tasks -- --source /path/to/AFE_Taskonomy_v1` | Refresh the public content snapshot without building |
| `npm run check:archive -- /path/to/AFE_Taskonomy_v1` | Compare every selected task and public document with the original packages |
| `npm run check` | Rebuilds the site and checks page links, anchors, illustrations and pyramid destinations |
| `npm run package:offline` | A complete, self-contained site in `dist-offline/agent-frontier-exam-v0.1.html` |

## Editorial documents

| Topic | Document |
| --- | --- |
| Release scope and publication process | [Publication plan](docs/publication-plan.md) |
| Scientific levels, pyramid geometry and interactions | [Homepage and pyramid](docs/home-and-pyramid.md) |
| Section headers, cards, night colours and bilingual typography | [Visual design principles](docs/visual-design.md) |
| Routes, community materials and sources | [Pages and editorial sources](docs/pages-and-sources.md) |
| Task selection, package provenance and scientific-level evidence | [Task card provenance](docs/task-selection.md) |
| Automatic package import and content fields | [Task content pipeline](docs/task-content-pipeline.md) |
| Current edition and next editorial decisions | [项目现状](项目现状.md) |

The earlier [motion study](review/pyramid-motion.mp4) and [interactive design study](review/pyramid-study.html) document the evolution of the homepage. The [earlier AFE portal](https://prismax-team.github.io/AgentFrontierExam-Tasks/en/) has its own repository and release cycle.
