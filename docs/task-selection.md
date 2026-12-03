# Task selection and provenance

## Current collection

The published edition of 3 December 2026 contains the 40 packages selected in `AFE_Taskonomy_v1/逐题分类.tsv`. The selection replaces the earlier placeholder collection. All task instructions and supplementary scientific documents are read from the selected packages; the site no longer relies on individually written detail-page summaries. [Public content snapshot](../src/data/tasks.json) · [Import and build process](task-content-pipeline.md)

| Source collection | Selected tasks |
| --- | ---: |
| deepresearch_xhw | 6 |
| drug_lk_hard | 10 |
| external_collaboration | 8 |
| gui_cli | 10 |
| wetlab_xsy | 6 |
| Total | 40 |

The domain and workflow views both contain 40 entries. The Drug links resolve to `scored_versions/drug_lk_hard/p1-progress-v1/tasks/`; those versions take precedence over their older originals. The other selected links resolve to their original package directories. An explicit `发布题包路径` or `package_path` column can select a future package version; otherwise the importer follows the domain view and checks it against the workflow view. When classification links have not been created, the manifest's archive path is sufficient.

## Classification and identity

The 10 scientific fields and 15 task types are explicit axes, not inferred from whatever happens to remain in the collection. Mathematics was removed from the published taxonomy on 3 December 2026. This edition occupies 8 fields, 10 task types and 22 field–type intersections. Empty categories remain visible with zero counts. The selection's primary classification takes precedence over older tags inside individual packages. As approved on 3 December 2026, packages resolved within `drug_lk_hard` are classified as Medicine for the website. This rule applies after version selection, leaving source tables and links unchanged. The 10 Drug tasks bring Medicine to 12 tasks and reduce Chemistry to 8. [Taxonomy registry](../src/data/taxonomy.mjs)

Each task keeps an `archiveKey` matching the manifest and a stable website `id`. Existing bilingual catalogue titles and URLs are optional presentation metadata in `task-presentation.json`. A legacy display title is used only while its recorded source heading matches; a changed source heading automatically replaces it while the URL stays stable. Instructions, public context, acceptance criteria, resource limits and short excerpts are imported from the packages. New tasks need no entry in the presentation file: the importer derives their URL, title and excerpt.

The four homepage showcase cards are M13 photometry, efficient fine-tuning literature review, the Western Cape river corridor and crystal stability. Pyramid activities use only selected tasks. Where an activity has no selected task, its definition and filtered catalogue link remain, without substituting a task from another category. L2 and L3 retain their scientific definitions; related L1 cards are labelled as related workflows.

## Scientific levels

The collection retains the project's approved L1 assignment when a legacy package omits its level or records `not-applicable`. An explicit `metadata.afe.level` of L1, L2 or L3 takes precedence, so a newly classified research task does not require changes to the rendering code. Difficulty, budget and package quality do not independently determine the scientific level.

The local revision of 1 December 2026 uses **Major breakthroughs / 重大突破** for L3. Its definition follows revision 1159 of the [Chinese contributor guide](https://aicarrier.feishu.cn/wiki/L7dCwf0R0iGaWfkPCpWca5nCn9f): the contributor defines a research question or direction for the agent to investigate; relative to L2, it demands greater scientific significance and problem complexity, while also considering resource scale and verification needs, such as wet-lab experiments or large-scale simulations. The website title follows the project's naming request.

## Content verification

The 40 tasks contain 86 public Markdown and JSON documents, including all 170 wet-lab subquestions. The snapshot preserves each document's original text. Display uses the same content, with a source-file download for direct comparison. The audit command checks every selected record against a fresh import, including versions, classification, instructions, supplements and resource limits.

Ten Drug packages omit a task version; the site leaves that field absent rather than using the Harbor schema version as a package version. The other 30 packages have a declared task version. Source instructions may describe author-declared budgets alongside current Harbor execution limits; both remain identifiable and are not silently reconciled by the website.
