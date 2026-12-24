import results from '../data/results.json' with {type:'json'};
import {evidence} from '../data/evidence.mjs';
import {escape} from './layout.mjs';
import {scoreMatrix} from '../data/score-matrix.mjs';
import {reportRankings} from '../data/report-rankings.mjs';

// The score and the underlying scientific measurement belong to the same
// submission. Multiple winners can have different raw values at a shared cap.
function rawResult(id,[a,b],zh){
  const text=(en,cn)=>zh?cn:en;
  switch(id){
    case 'volcano-array':return text('Interference','干扰值')+' '+a.toFixed(6);
    case 'mof-adsorption-energy':
    case 'reaction-barriers':return text('Error','误差')+' '+a.toFixed(6)+' eV';
    case 'brain-signal-gating':return text('Coverage','覆盖率')+' '+(100*a).toFixed(2)+'%';
    case 'dna-barcodes':return text(`${a} labels`,`${a} 个标签`);
    case 'insurance-risk':return text('Certified index','认证指数')+' '+a.toFixed(6);
    case 'fixed-point-filters':return text(`${a} / 24 valid`,`${a} / 24 个有效`);
    case 'pxr-potency-efficacy':return text('Joint quality','联合质量')+' '+a.toFixed(5);
    case 'shared-carrying':return text('Delivered','送达')+' '+Math.round(a*216)+' / 216 · '+(100*b).toFixed(1)+' cm';
    case 'chromatin-contacts':return text('Core metric','核心指标')+' '+a.toFixed(5);
  }
}

export function resultStory(task,lang){
  const zh=lang==='zh', {id}=task;
  const [name,goal,ref]=evidence[id].map(pair=>pair[Number(zh)]);
  const result=results.public[id], values=result.scores;
  const top=[0,1].map(p=>{
    const entries=values.map((pair,i)=>({...pair[p],model:results.board[i].model}));
    const best=Math[result.unit==='eV'?'min':'max'](...entries.map(e=>e.value));
    const winners=entries.filter(e=>e.value===best);
    const metric=[...new Set(winners.map(w=>rawResult(id,w.raw,zh)))].join(' · ');
    return `<div><dt>${zh?['独立探索','接续研究'][p]:['R-Indep','R-Cont'][p]}</dt><dd>${best.toFixed(['insurance-risk','shared-carrying'].includes(id)?4:2)} <span>${result.unit==='eV'?'eV':'/ 100'}</span></dd><dd class="raw-value">${metric}</dd><dd>${winners.map(x=>`<a href="/leaderboard/?task=${id}&amp;round=${p+1}&amp;highlight=${x.model}#task-ranks">${x.model} · V${x.v}</a>`).join(' · ')}</dd></div>`;
  });
  return `<section class="result-story"><div><h2>${name}</h2><p>${goal}</p><p><strong>${zh?'专家设定的里程碑':'Human milestone'}</strong>　${ref}</p></div>
  <div class="story-scores"><h3>${zh?'主实验各轮最高计分':'Top official result in each round'}</h3><dl>${top.join('')}</dl>
  <div class="story-links"><a class="text-link" href="/leaderboard/?task=${id}#task-ranks">${zh?'比较七个模型':'Compare all models'}</a></div></div></section>`;
}

export function experimentPages(tasks,lang){
  const zh=lang==='zh';
  const scores=scoreMatrix(tasks,results);
  const catalogue=tasks.map(({id,title})=>({id,title,rounds:scores[id]}));
  const fallback=()=>{
    const tr=(a,b)=>zh?b:a;
    const count=tasks.length;
    const rows=Object.values(reportRankings).sort((a,b)=>b.first.score-a.first.score).map(r=>
      `<tr><th scope="row">${r.name}</th><td>${r.first.score.toFixed(2)}</td><td>${r.second.score.toFixed(2)}</td></tr>`).join('');
    const entries=catalogue.map(t=>`<li><a href="/tasks/${results.public[t.id]?t.id+'/':'#brief-'+t.id}">${escape(t.title)}</a></li>`).join('');
    const data=`<h2>${tr(`Mean scores on ${count} scientific tasks`,`${count} 道题的平均分`)}</h2>
      <p>${tr('Scores are out of 100.','各题满分 100。')}</p>
      <table class="plain-table"><thead><tr><th>${tr('Model','模型')}</th><th>${tr('R-Indep','独立探索')}</th><th>${tr('R-Cont','接续研究')}</th></tr></thead><tbody>${rows}</tbody></table>`;
    return `<section class="static-study">${data}
      <p>${tr('Enable JavaScript for interactive comparisons.','启用 JavaScript 可交互对照。')} <a href="/blogs/two-rounds/">${tr('Read the study','阅读实验解读')}</a></p>
      <h3 id="task-ranks">${tr('All tasks','全部任务')}</h3><ul>${entries}</ul>
    </section>`;
  };
  const title=zh?'模型榜单':'Leaderboard';
  const description=zh?'比较七个模型在独立探索和接续研究中的表现。':'Compare seven models across independent exploration and research continuation.';
  const content=JSON.stringify({catalogue,results,totalTasks:tasks.length,reportRankings}).replaceAll('<','\\u003c');
  return [{route:'/leaderboard/',title,description,body:`<article class="site-frame section-landing experiment" data-study="leaderboard">
      <header class="study-heading"><h1 class="section-title">${title}</h1><p>${zh?'主实验记录':'Main experiment'}　<time datetime="${results.stamp}">${results.date.replaceAll('-','.')}</time></p></header>
      <script type="application/json" id="study-data">${content}</script>
      <div id="study-view">${fallback()}</div>
    </article>`}];
}
