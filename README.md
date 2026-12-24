# Agent Frontier Exam

Agent Frontier Exam studies what AI agents can accomplish on scientific problems, how they build on earlier work, and what changes when they work together. This branch contains a **design candidate** for the bilingual static website. The [existing public site](https://prismax-team.github.io/AgentFrontierExam-Home/) has a separate release cycle.

## Explore

- **Home** shows the research fields along the mountain trails and links each featured image to its task.
- **Tasks** opens a filterable gallery of ten public tasks. All 34 briefs are searchable by field and research activity. Characteristics presents the Taskonomy and the Scientific Attribute Library.
- **Leaderboard** compares seven models across R-Indep (independent exploration) and R-Cont (research continuation). The chart, model rankings and 34-task matrix appear together. Each cell shows the score and within-task rank. Select a cell for details.
- **Contribute** introduces one submission through Duanyan ReX, a package example and authorship guidance. **Contributors** lists people and roles. **Blogs** connects a concise study preview with the bilingual contribution guide.

## Run locally

Use Node.js 24 and npm. The data required for this preview is included. No experiment database or service credentials are needed. To work on the current design, check out `collab/website`.

```sh
git clone --branch collab/website https://github.com/PrismaX-Team/AgentFrontierExam-Home.git
cd AgentFrontierExam-Home
npm ci --ignore-scripts
npm run dev
```

Open [English](http://127.0.0.1:4173/) or [中文](http://127.0.0.1:4173/zh/). Use `npm run dev -- --port 4182` for a different port. Run `npm run build` after edits, then refresh the browser. The preview server serves the generated files from `dist/`.

| Command | Result |
| --- | --- |
| `npm run build` | Checks the public snapshot and replaces the previous static output with a clean build in `dist/` |
| `npm run check` | Rebuilds, checks routes and assets, then runs the tests |
| `npm run check:archive` | Checks the four public data files and the ten-task release boundary |
| `npm run check:archive -- /path/to/reviewed-export` | Also compares all four files to a reviewed public export |
| `npm run import:tasks -- --source /path/to/reviewed-export` | Validates and imports the four files together |
| `npm run package:offline` | Builds a self-contained HTML file in `dist-offline/` |

The site accepts a **reviewed public export**. Keep `AFE_TASK_SOURCE` unset. Direct builds from a task archive are disabled. The export excludes private problem statements, unrounded scores for the 24 briefs, grading programs, source paths, messages and credentials. The deployable artifact is `dist/`. Reference screenshots, earlier design studies and local review material are outside it.

### Leaderboard data

Both languages, the local preview and the offline release use the same 34-task matrix. Ten open tasks have scored submissions in `results.json`. For the other 24 tasks, `report-scores.json` contains only the scores at the precision shown in the report and their precomputed ranks. It contains no task packages or submission records.

## Editorial documents

- [Current status and next decisions](项目现状.md)
- [Design decisions](docs/design-decisions.md) and [visual principles](docs/visual-design.md)
- [Research notebook](docs/research-notebook.md)
- [Pages and editorial sources](docs/pages-and-sources.md)
- [Task selection](docs/task-selection.md) and [data pipeline](docs/task-content-pipeline.md)
- [Release checklist](docs/publication-plan.md)

For design changes, open a pull request targeting `collab/website`. A push to `main` triggers the Pages release workflow.
