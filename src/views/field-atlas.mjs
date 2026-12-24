import {escape, filteredHref, taskHref} from './layout.mjs';
import {axisLabel} from '../data/taxonomy.mjs';
import images from '../data/field-images.json' with {type:'json'};
import {fieldPicture} from './task-art.mjs';

export function fieldAtlas(tasks,lang) {
  const zh = lang === 'zh';
  const directory = zh ? '全部开放题' : 'All open tasks';
  const groups = Map.groupBy(tasks,task=>task.domain);
  if (!images.every(image=>groups.has(image.domain))) return '';
  // Two disciplines have no open task. Link to their filtered briefs instead.
  const featured = new Set(['shared-carrying','chromatin-contacts']);
  const fields = images.map((image,i) => {
    const angle = i * 2 * Math.PI / images.length;
    const x = +(50 + Math.cos(angle) * 50).toFixed(3);
    const y = +(50 + Math.sin(angle) * 50).toFixed(3);
    const group = groups.get(image.domain);
    const task = group.find(t=>featured.has(t.id)) ?? group.find(t=>t.access==='open');
    const field = axisLabel(image.domain,lang);
    const href = task ? taskHref(task)+'?image=field' : filteredHref('domain',image.domain)+'#task-directory';
    const title = task?.title ?? (zh ? `${group.length} 道任务` : `${group.length} task briefs`);
    return {image,title,href,x,y,field};
  });
  return `<section class="field-atlas" id="research-fields" aria-labelledby="fields-heading">
    <h2 id="fields-heading">${zh
      ? `${fields.length} 个领域，<em>${tasks.length} 道科学任务</em>`
      : `${fields.length} fields, ${tasks.length} scientific tasks`}</h2>
    <div class="atlas-stage">
      <div class="atlas-orbit">
        <svg class="atlas-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <circle cx="50" cy="50" r="50"/>
          ${fields.map(({x,y})=>`<path d="M50 50L${x} ${y}"/>`).join('\n')}
        </svg>
        <a class="atlas-core" href="/tasks/#open-tasks" aria-label="${directory}">
          <span class="atlas-dial" aria-hidden="true"></span>
          <span class="atlas-wordmark" lang="en">AFE</span>
          <span class="atlas-preview" aria-hidden="true"></span>
          <span class="atlas-link">${directory} <span aria-hidden="true">↗</span></span>
        </a>
        ${fields.map(({image,title,href,x,y,field}) => `<a class="atlas-field ${x<50?'west':'east'}" href="${href}"
          style="left:${x}%;top:${y}%" aria-label="${escape(field)} · ${escape(title)}">
          ${fieldPicture(image)}
          <span class="atlas-name">${escape(field)}</span>
          <span class="atlas-task" hidden>${escape(title)}</span>
        </a>`).join('\n')}
      </div>
    </div>
  </section>`;
}
