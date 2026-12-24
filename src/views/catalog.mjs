import {resultStory} from './experiments.mjs';
import {escape, keepEnding, taskHref, filteredHref, taskTypeLabel} from './layout.mjs';
import images from '../data/field-images.json' with {type:'json'};
import {taskFigure,taskChart,fieldPicture} from './task-art.mjs';
import {taskDocuments, packageFacts} from './task-content.mjs';
import {axisLabel, activityAliases} from '../data/taxonomy.mjs';
import {characteristics} from './characteristics.mjs';
import {collectionCounts} from './field-explorer.mjs';
import {groupId, taskCount} from './coverage.mjs';

const labels = {
  en: {
    catalogue: 'Tasks',
    type: 'Task type', field: 'Field',
    briefs: 'Task briefs', clearSelection: 'Clear selection', filter: 'Filter tasks',
    search: 'Search', query: 'Title, field or task type', fields: 'All fields', types: 'All task types',
    apply: 'Apply filters',
    clear: 'Clear filters', rowClass: 'Field / task type', rowLevel: 'Access',
    pages: 'Task brief pages', pageList: 'Pages', previous: 'Previous', next: 'Next',
    explore: 'Explore all tasks', breadcrumb: 'Breadcrumb',
    version: 'Task package version', source: 'Source', input: 'Starting materials',
    deliverable: 'What the agent delivers', evidence: 'How success is assessed', significance: 'Scientific significance',
    related: 'Related tasks', browse: 'Browse all tasks',
  },
  zh: {
    catalogue: '任务目录',
    type: '任务类型', field: '领域',
    briefs: '任务列表', clearSelection: '清除选择', filter: '筛选任务',
    search: '搜索', query: '题目、领域或任务类型', fields: '全部领域', types: '全部类型',
    apply: '应用筛选',
    clear: '清除筛选', rowClass: '领域 / 任务类型', rowLevel: '开放',
    pages: '任务列表分页', pageList: '页码', previous: '上一页', next: '下一页',
    explore: '浏览全部任务', breadcrumb: '面包屑导航',
    version: '任务包版本', source: '来源', input: '起始材料',
    deliverable: '任务交付物', evidence: '验收依据', significance: '科学意义',
    related: '相关任务', browse: '浏览全部任务',
  },
};

function choices(values, label) {
  return values.map(value => `<option value="${escape(value)}">${escape(label(value))}</option>`).join('');
}

function row(task, position, lang) {
  const t = labels[lang];
  const availability=task.access==='open'?(lang==='zh'?'开放':'Open'):(lang==='zh'?'简介':'Brief');
  const title=keepEnding(escape(task.title),lang);
  const other = lang === 'zh' ? 'en' : 'zh';
  const translation = [task.translatedSearch, axisLabel(task.domain,other), axisLabel(task.workflow,other), availability].filter(Boolean).join(' ');
  return `<li class="catalog-row" data-order="${position}" data-task-id="${escape(task.id)}" data-translation="${escape(translation)}" data-domain="${escape(task.domain)}" data-workflow="${escape(task.workflow || '')}" data-access="${task.access}">
    <div class="catalog-title">
      <div class="catalog-copy"><h3 id="brief-${escape(task.id)}">${task.access==='open'?`<a href="${taskHref(task)}">${title} <span aria-hidden="true">↗</span></a>`:title}</h3><p>${keepEnding(escape(task.summary), lang)}</p></div>
      <div class="catalog-meta"><span><span class="visually-hidden">${t.field} · </span>${escape(axisLabel(task.domain,lang))}</span>
        <span><span class="visually-hidden">${t.type} · </span>${keepEnding(escape(taskTypeLabel(task,lang)), lang)}</span></div>
      <span class="catalog-row-level" ><span class="entry-level-key">${t.rowLevel} </span>${availability}</span>
    </div>
  </li>`;
}

function filters(domains, workflows, tasks, lang) {
  const t = labels[lang];
  const opened=tasks.filter(task=>task.access==='open').length;
  return `<form class="catalog-controls" role="search" aria-label="${t.filter}" method="get" action="/tasks/" hidden>
    <label class="catalog-search">${t.search}<input type="search" name="q" placeholder="${t.query}" autocomplete="off"></label>
    <label>${t.field}<select name="domain"><option value="">${t.fields}</option>${choices(domains, field=>axisLabel(field,lang))}</select></label>
    <label>${t.type}<select name="workflow"><option value="">${t.types}</option>${choices(workflows, type=>axisLabel(type,lang))}</select></label>
    <label>${t.rowLevel}<select name="access"><option value="">${lang==='zh'?'全部题目':'All tasks'}</option><option value="open">${lang==='zh'?'开放题面':'Open tasks'} (${opened})</option><option value="brief">${lang==='zh'?'仅简介':'Briefs only'} (${tasks.length-opened})</option></select></label>
    <button type="submit" class="visually-hidden">${t.apply}</button>
  </form>`;
}

function gallery(tasks,lang) {
  const zh=lang==='zh';
  const order=['volcano-array','brain-signal-gating','mof-adsorption-energy','chromatin-contacts','shared-carrying'];
  const position=t=>order.includes(t.id)?order.indexOf(t.id):order.length;
  const examples=tasks.filter(t=>t.access==='open').sort((a,b)=>position(a)-position(b));
  const fields=[...new Set(examples.map(t=>t.domain))];
  const tabs=[
    ['open-tasks',zh?'开放题目':'Open tasks',examples.length],
    ['task-directory',zh?'全部任务':'All tasks',tasks.length],
    ['characteristics',zh?'任务特征':'Characteristics'],
  ];
  return `<header class="gallery-intro">
      <h1>${zh?'任务画廊':'Task Gallery'}</h1>
      <div><a href="/contribute/">${zh?'参与出题':'Contribute a task'} <span aria-hidden="true">↗</span></a>
        <a href="/leaderboard/">${zh?'查看榜单':'View leaderboard'} <span aria-hidden="true">→</span></a></div>
    </header>
    <nav class="gallery-tabs" aria-label="${zh?'任务视图':'Task views'}">
      ${tabs.map(([id,title,n])=>`<a href="#${id}" data-panel="${id}">${title}${n==null?'':` <span>${n}</span>`}</a>`).join('')}
    </nav>
    <section id="open-tasks" data-catalog-panel aria-label="${zh?'开放题目':'Open tasks'}">
      <div class="gallery-filter" hidden>
        <div><h2>${zh?'按领域筛选':'Filter by field'}</h2><span role="status"></span></div>
        <div role="group" aria-label="${zh?'研究领域':'Research field'}">
          ${['',...fields].map(field=>`<button type="button" data-field="${escape(field)}" aria-pressed="${!field}">${field?escape(axisLabel(field,lang)):zh?'全部':'All'}</button>`).join('')}
        </div>
      </div>
      <div class="gallery-grid">${examples.map(task=>{
        const image=images.find(entry=>entry.domain===task.domain);
        const art=taskChart(task.id,lang)||(image?fieldPicture(image):'');
        return `<a class="gallery-card" href="${taskHref(task)}" data-field="${escape(task.domain)}">
          <div class="gallery-art">${art}</div>
          <div class="gallery-copy">
            <span>${escape(axisLabel(task.domain,lang))}<i aria-hidden="true">↗</i></span>
            <h3>${keepEnding(escape(task.title),lang)}</h3>
            <p>${keepEnding(escape(task.summary),lang)}</p>
            <small>${escape(taskTypeLabel(task,lang))}</small>
          </div>
        </a>`;
      }).join('')}</div>
    </section>`;
}

export function catalogue(tasks, lang = 'en') {
  const t = labels[lang];
  const order = new Intl.Collator(lang, {sensitivity:'base'});
  const ordered = [...tasks].sort((a,b)=>order.compare(a.title,b.title) || a.id.localeCompare(b.id,'en'));
  const positions = new Map(ordered.map((task,index) => [task,index]));
  const counts = collectionCounts(tasks);
  const sortAxis = (a,b) => order.compare(axisLabel(a,lang),axisLabel(b,lang));
  const domains = [...counts.fields.keys()].sort(sortAxis);
  const workflows = [...counts.types.keys()].sort(sortAxis);
  const groups = Map.groupBy(ordered, task => groupId(task.domain,task.workflow));
  const taskGroups = [...groups].map(([id,entries]) => {
    const {domain,workflow} = entries[0];
    const groupLabel = escape(axisLabel(domain,lang) + ' · ' + axisLabel(workflow,lang));
    return `<div class="catalog-group" id="${id}">
      <div class="matrix-native-result"><p><strong>${groupLabel}</strong><br>${taskCount(entries.length,lang)}</p><a class="text-link" href="?#task-directory">${t.clearSelection}</a></div>
      <ul class="catalog-list" aria-label="${groupLabel}">${entries.map(task=>row(task,positions.get(task),lang)).join('\n')}</ul>
    </div>`;
  }).join('\n');
  return `<div class="page-frame site-frame section-landing" id="catalogue" data-lang="${lang}" data-type-aliases="${escape(JSON.stringify(activityAliases))}">
    ${gallery(ordered,lang)}
    ${characteristics(lang,counts,tasks.length)}
    <section class="catalog-directory" id="task-directory" data-catalog-panel aria-labelledby="directory-heading">
      <div class="directory-heading"><h2 class="visually-hidden" id="directory-heading" tabindex="-1">${t.briefs}</h2></div>
      ${filters(domains,workflows,tasks,lang)}
      <div class="catalog-register">
        <div class="catalog-status"><div><p aria-live="polite" aria-atomic="true" data-results>${taskCount(tasks.length,lang)}</p>
          <a class="text-link" data-clear href="/tasks/" hidden>${t.clear}</a></div>
          <span class="catalog-column-label" aria-hidden="true">${t.rowClass}</span><span class="catalog-column-label" aria-hidden="true">${t.rowLevel}</span></div>
        ${taskGroups}
        <ul class="catalog-list" data-page-list aria-labelledby="directory-heading" hidden></ul>
      </div>
      <nav class="catalog-pager" aria-label="${t.pages}" hidden>
        <a class="page-step" data-previous rel="prev">${t.previous}</a><ol aria-label="${t.pageList}"></ol>
        <a class="page-step" data-next rel="next">${t.next}</a>
      </nav>
      <section class="catalog-empty" hidden><h2></h2><p></p><a class="text-link" href="/tasks/" data-clear>${t.explore}</a></section>
    </section>
  </div>`;
}

function fact(label, content) {
  return `<div><dt>${label}</dt><dd>${content}</dd></div>`;
}

function briefSection(title, text, lang, id) {
  return text ? `<section class="brief-section"${id ? ` id="${id}"` : ''}><h2>${title}</h2><p>${keepEnding(escape(text), lang)}</p></section>` : '';
}

export function taskPage(task, tasks, lang = 'en') {
  const t = labels[lang];
  const order = new Intl.Collator(lang, {sensitivity:'base'});
  const sharedType = other => other.workflow === task.workflow;
  const related = tasks.filter(other=>other.access==='open' && other.id!==task.id && (other.domain === task.domain || sharedType(other)))
    .sort((a,b)=>Number(sharedType(b))-Number(sharedType(a)) || order.compare(a.title,b.title)).slice(0,3);
  const figure = taskFigure(task,lang);
  const field = escape(axisLabel(task.domain,lang));
  const type = escape(taskTypeLabel(task,lang));
  const fieldLink = `<a href="${filteredHref('domain',task.domain)}#task-directory">${field}</a>`;
  const facts = [
    fact(t.field,fieldLink),
    task.workflow ? fact(t.type,`<a href="${filteredHref('workflow',task.workflow)}#task-directory">${type}</a>`) : '',

    task.packageVersion ? fact(t.version,escape(task.packageVersion)) : '',
    task.sourceLabel ? fact(t.source,task.sourceUrl ? `<a href="${escape(task.sourceUrl)}">${escape(task.sourceLabel)}</a>` : escape(task.sourceLabel)) : '',
  ].join('') + packageFacts(task,lang);
  const documents = taskDocuments(task,lang);
  const sections = documents.html || briefSection(t.input,task.input,lang) + briefSection(t.deliverable,task.deliverable,lang)
    + briefSection(t.evidence,task.evidence,lang,'assessment') + briefSection(t.significance,task.significance,lang);
  return `<article class="site-frame task-page">
    <nav aria-label="${t.breadcrumb}" class="breadcrumbs"><a href="/tasks/">${t.catalogue}</a><span aria-hidden="true">/</span>${fieldLink}</nav>
    <div class="brief-heading${figure ? ' with-figure' : ''}"><header>
      <p class="eyeline">${type}</p><h1>${keepEnding(escape(task.title), lang)}</h1><p class="brief-lede">${keepEnding(escape(task.summary), lang)}</p></header>${figure}</div>
    ${resultStory(task,lang)}
    <div class="brief-body${sections ? '' : ' metadata-only'}"><aside class="task-sidebar"><dl class="brief-facts">${facts}</dl>${documents.contents}</aside>
      ${sections ? `<div class="brief-reading${documents.html ? ' task-reading' : ''}">${sections}</div>` : ''}</div>
    <section class="related-section"><div class="section-heading"><h2>${related.length ? t.related : t.explore}</h2>
      <a class="text-link" href="/tasks/">${t.browse}</a></div>${related.length ? `<ul>${related.map(other=>`<li><a href="${taskHref(other)}">${keepEnding(escape(other.title), lang)}</a><span>${escape(taskTypeLabel(other,lang))}</span></li>`).join('')}</ul>` : ''}</section>
  </article>`;
}
