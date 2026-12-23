# Agent Frontier Exam

Agent Frontier Exam studies what AI agents can accomplish on scientific problems, how they build on earlier work, and what changes when they work together. This branch contains a **design candidate** for the bilingual static website. The [existing public site](https://prismax-team.github.io/AgentFrontierExam-Home/) has a separate release cycle.

## Explore

- **Home** opens a research notebook. Select a page or bookmark to compare real telescope layouts or see how eight agents approached a transport problem. Escape closes the spread.
- **Tasks** covers 35 problems in ten fields. The searchable index contains short descriptions. Ten approved tasks have a separate entry point for the original instructions, goals, reference evidence and measured results. Instructions retain the language used in the task.
- **Leaderboard** compares seven models on matched samples. Inspect individual placements on the ten open tasks, or explore a separate study of 760 independent, archive-assisted and live-team runs. The original and revised scores use the same submissions.
- **Replays** compares submissions by round or by model. The timeline aligns actual submission order. Recorded elapsed times are shown separately.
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

The site accepts a **reviewed public export**. Keep `AFE_TASK_SOURCE` unset. Direct builds from a task archive are disabled. The export excludes private problem statements, individual scores for closed tasks, grading programs, source paths, messages and credentials. The deployable artifact is `dist/`. Reference screenshots, earlier design studies and local review material are outside it.

## Editorial documents

- [Current status and next decisions](项目现状.md)
- [Design decisions](docs/design-decisions.md) and [visual principles](docs/visual-design.md)
- [Research notebook](docs/research-notebook.md)
- [Pages and editorial sources](docs/pages-and-sources.md)
- [Task selection](docs/task-selection.md) and [data pipeline](docs/task-content-pipeline.md)
- [Release checklist](docs/publication-plan.md)

For design changes, open a pull request targeting `collab/website`. A push to `main` triggers the Pages release workflow.
