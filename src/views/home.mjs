import {ascent, taskStrip} from './ascent.mjs';
import {fieldAtlas} from './field-atlas.mjs';
import {expertise} from './community.mjs';

export function homePage(tasks, lang = 'en') {
  const zh = lang === 'zh';
  return `${ascent(tasks,lang)}
  <section class="home-section" id="showcase" aria-labelledby="showcase-heading">
    <div class="ascent-gallery">
      <div class="section-heading"><h2 id="showcase-heading">${zh ? '任务展示' : 'Task showcase'}</h2>
        <a class="text-link" href="/tasks/#task-directory">${zh ? '浏览全部任务' : 'Browse all tasks'}</a></div>
      ${taskStrip(tasks,lang)}
    </div>
  </section>
  ${fieldAtlas(tasks,lang)}
  <section class="site-frame home-contribute" aria-labelledby="invitation-heading"><div class="invitation">
    <div><h2 id="invitation-heading">${zh ? '共建科学任务' : 'Contribute a scientific task'}</h2><p>${zh
      ? '从你的研究中选取一项有挑战的科研工作，或一个尚待解答的科学问题，并说明怎样的证据足以证明智能体完成了它。'
      : 'Bring a demanding research workflow or an open scientific question, together with a way to tell when it has been solved.'}</p></div>
    <a class="solid-link" href="/contribute/">${zh ? '参与共建' : 'How to contribute'}</a>
  </div></section>
  ${expertise(lang, {controls: false})}`;
}
