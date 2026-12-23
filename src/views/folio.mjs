import contours from '../data/contours.json' with {type:'json'};
import replays from '../data/replays.json' with {type:'json'};
import swarm from '../data/swarm.json' with {type:'json'};

export function folio(tasks,lang) {
  const zh=lang==='zh', fields=new Set(tasks.map(task=>task.domain)).size;
  const nOpen=tasks.filter(t=>t.access==='open').length;
  const runs=replays['volcano-array'].GPT.map(round=>round.find(s=>s.selected));
  const [first,next]=runs.map(v=>v.raw[0].toFixed(6));
  const {first8,live8}=swarm['shared-carrying'].groups;
  const [solo,team]=[first8,live8].map(r=>(r.revised??r).median.toFixed(2));
  const plates={maps:[replays['volcano-array'].GPT[0][0].layout,...runs.map(v=>v.layout)],lines:contours.map(c=>c.d)};
  const leaves=zh ? [
    ['独立研究','36 个站，建在哪里？',`一道射电望远镜选址题，需从 1,600 个位置中选出 36 个站。GPT 6.2 独立研究时最好的方案把成像干扰降到 ${first}，目标是 0.114 或更低。`,'查看完整题目','/tasks/volcano-array/'],
    ['共享研究','参考前人的方法有用吗？','查阅首轮方法和人类参考资料后，GPT 6.2 重新布置了 36 个望远镜站点。成像干扰降低了，仍未达到 0.114 的目标。','对照两轮布局','/replays/?task=volcano-array&amp;model=GPT'],
    ['多智能体协作','八个智能体一起做呢？','在协同搬运题里，让八个智能体分别研究，或边做边交流。两组最佳成绩相近，中位数却相差很大。','探索协作实验','/leaderboard/?view=swarm&amp;task=shared-carrying&amp;size=8&amp;metric=median'],
  ] : [
    ['Independent','Where should 36 stations go?',`Design a telescope by choosing 36 of 1,600 sites. Working independently, GPT 6.2 found a layout with interference of ${first}. The target was 0.114 or less.`,'Read the task','/tasks/volcano-array/'],
    ['Shared research','Can the next round get closer?','With earlier methods and human references, GPT 6.2 rearranged 36 telescope stations. Interference fell but remained above the target of 0.114.','Compare both layouts','/replays/?task=volcano-array&amp;model=GPT'],
    ['Agent Swarm','What if eight agents work together?', 'Eight agents designed a strategy for carrying a tray. Their best results were similar with and without live discussion. Their medians were very different.','Explore Agent Swarm','/leaderboard/?view=swarm&amp;task=shared-carrying&amp;size=8&amp;metric=median'],
  ];
  const captions=zh?[
    '独立研究　首版布局 → 计分布局',
    '计分布局　独立研究 → 共享研究',
    '分组示意　独立作答 → 实时协作',
  ]:[
    'Independent · First → Selected layout',
    'Selected layouts · Independent → Shared',
    'Schematic · Independent → Live team',
  ];
  const pair=(left,right,x,y)=>`<dl class="folio-finding"><div><dt>${left}</dt><dd>${x}</dd></div><div><dt>${right}</dt><dd>${y}</dd></div></dl>`;
  const details=[
    '',
    pair(zh?'独立研究 · 干扰值':'Independent · interference',zh?'共享研究 · 干扰值':'Shared · interference',first,next),
    pair(zh?'独立组 · 中位数':'Independent · median',zh?'实时组 · 中位数':'Live team · median',solo,team)
  ];
  return `<section id="taskonomy" aria-label="Agent Frontier Exam">
    <div class="spread"><div class="copy" aria-live="polite" aria-atomic="true">
      <div class="intro" id="opening"><h1 lang="en">Agent<br><span><em>Frontier</em> Exam</span></h1>
      <p>${zh?'七个 AI 模型先独立研究，再参考已有成果，重新挑战同一道题。另用十道题比较各自探索和实时协作的表现。':'Seven AI models tackle each scientific problem independently, then with access to earlier work. Ten tasks also test teams of agents.'}</p>
      <div class="folio-actions">
        <a class="folio-link" href="/tasks/">${zh?`${tasks.length} 道题 · ${fields} 个领域`:`${tasks.length} tasks · ${fields} fields`} <span aria-hidden="true">↗</span></a>
        <a class="folio-link replay-entry" href="/replays/"><svg width="16" height="16" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9" stroke="currentColor" fill="none" stroke-width="1.25"/><path fill="currentColor" d="M8 5.8 14 10l-6 4.2Z"/></svg>${zh?`回放 ${nOpen} 道开放题`:`Replay ${nOpen} open tasks`}</a>
      </div></div>
      ${leaves.map(([name,title,text,link,url],i)=>`<section id="chapter-${i}" class="chapter" hidden>
        <button class="book-close" type="button"><span aria-hidden="true">←</span> Agent Frontier Exam</button>
        <h2>${title}</h2><p>${text}</p>${details[i]}<div class="folio-actions"><a class="folio-link" href="${url}">${link} <span aria-hidden="true">↗</span></a>
        ${i===0?`<a class="folio-link" href="/leaderboard/?sort=first">${zh?'首轮排名':'Round one results'} <span aria-hidden="true">↗</span></a>`:''}</div></section>`).join('')}
    </div>
    <figure class="volume">
      <script type="application/json" id="folio-data">${JSON.stringify(plates)}</script>
      <canvas aria-hidden="true" width="840" height="650"></canvas>
      <figcaption>${leaves.map(([name,,,,link],i)=>`<a href="${link}" data-chapter="${i}" aria-controls="chapter-${i}"><i aria-hidden="true"></i>${name}</a>`).join('')}
        ${captions.map((label,i)=>`<span data-caption="${i}" hidden>${label}</span>`).join('')}
      </figcaption>
    </figure></div>
  </section>`;
}
