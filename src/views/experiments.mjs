import contours from '../data/contours.json' with {type:'json'};
import results from '../data/results.json' with {type:'json'};
import swarm from '../data/swarm.json' with {type:'json'};
import replays from '../data/replays.json' with {type:'json'};
import {evidence} from '../data/evidence.mjs';
import {escape} from './layout.mjs';
import {axisLabel} from '../data/taxonomy.mjs';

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
    case 'pxr-potency-efficacy':return text('Profiles matched','命中目标')+' '+a.filter(Boolean).length+' / 2';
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
    return `<div><dt>${zh?['独立研究','共享研究'][p]:['Independent','Shared research'][p]}</dt><dd>${best.toFixed(['insurance-risk','shared-carrying'].includes(id)?4:2)} <span>${result.unit==='eV'?'eV':'/ 100'}</span></dd><dd class="raw-value">${metric}</dd><dd>${winners.map(x=>`<a href="/replays/?task=${id}&amp;model=${x.model}">${x.model} · V${x.v}</a>`).join(' · ')}</dd></div>`;
  });
  return `<section class="result-story"><div><h2>${name}</h2><p>${goal}</p><p><strong>${zh?'参照依据':'Reference'}</strong>　${ref}</p></div>
  <div class="story-scores"><h3>${zh?'主实验各轮最高计分':'Top official result in each round'}</h3><dl>${top.join('')}</dl>
  <div class="story-links"><a class="text-link" href="/leaderboard/?view=tasks&amp;task=${id}">${zh?'比较七个模型':'Compare all models'}</a><a class="text-link" href="/replays/?task=${id}">${zh?'交卷回放':'Replay submissions'} ↗</a></div></div></section>`;
}

export function experimentPages(tasks,lang){
  const zh=lang==='zh';
  const studies=tasks.filter(t=>t.access==='open').map(t=>({
    id:t.id,title:t.title,summary:t.summary,domain:axisLabel(t.domain,lang),evidence:evidence[t.id].map(pair=>pair[Number(zh)]),
  }));
  const map=`<svg aria-hidden="true" width="0" height="0" style="position:absolute" xmlns="http://www.w3.org/2000/svg"><defs><g id="contours">${contours.map(c=>`<path d="${c.d}"${c.meters%50?'':' stroke-width=".095"'}/>`).join('')}</g></defs></svg>`;
  // Include enough HTML for a useful first read without the interactive client.
  const fallback=replay=>{
    const tr=(a,b)=>zh?b:a;
    const count=results.common.length;
    const rows=[...results.board].sort((a,b)=>b.second-a.second).map(r=>
      `<tr><th scope="row">${r.model}</th><td>${r.first.toFixed(2)}</td><td>${r.second.toFixed(2)}</td></tr>`).join('');
    const entries=studies.map(t=>`<li><a href="/tasks/${t.id}/">${escape(t.title)}</a></li>`).join('');
    const sample=replays['volcano-array'].GPT.map((track,i)=>`<tr>
      <th scope="row">${i?tr('Shared','共享研究'):tr('Independent','独立研究')}</th>
      ${track.map(v=>`<td>${v.raw[0].toFixed(6)}${v.selected?' *':''}</td>`).join('')}
    </tr>`).join('');
    const data=replay?
      `<h2>${tr('Telescope array · GPT 6.2','望远镜选址 · GPT 6.2')}</h2>
      <p>${tr('Interference in each layout. Lower is better. The selected layout is marked with an asterisk.','各版布局的干扰值，越低越好。星号标记计分版。')}</p>
      <table class="plain-table"><thead><tr><th>${tr('Round','轮次')}</th><th>V1</th><th>V2</th><th>V3</th></tr></thead><tbody>${sample}</tbody></table>`:
      `<h2>${tr(`Mean scores on ${count} matched tasks`,`${count} 道同版题的平均分`)}</h2>
      <p>${tr('Valid results in both rounds for all seven models. Scores are out of 100.','七个模型在两轮中都有有效成绩。各题等权，满分 100。')}</p>
      <table class="plain-table"><thead><tr><th>${tr('Model','模型')}</th><th>${tr('Independent','独立研究')}</th><th>${tr('Shared','共享研究')}</th></tr></thead><tbody>${rows}</tbody></table>`;
    return `<section class="static-study">${data}
      <p>${tr('Enable JavaScript for interactive comparisons.','启用 JavaScript 可交互对照。')} <a href="/blogs/two-rounds/">${tr('Read the study','阅读实验解读')}</a></p>
      <h3>${tr('Open tasks','开放题目')}</h3><ul>${entries}</ul>
    </section>`;
  };
  const panel=study=>{
    const replay=study==='replays';
    const title=replay?(zh?'研究回放':'Replays'):(zh?'模型榜单':'Leaderboard');
    const description=replay?(zh?'对照同一道题的两轮交卷，查看成果、得分和研究目标。':'Follow the submissions to one scientific problem across two rounds.'):
      (zh?'比较独立研究、共享已有研究和智能体协作的表现。':'Compare independent work, research with shared methods and teams of agents.');
    const content=JSON.stringify({studies,results,totalTasks:tasks.length,...(replay?{replays}:{swarm,matched:tasks.filter(t=>results.extended.includes(t.id)).map(t=>({id:t.id,title:t.title}))})}).replaceAll('<','\\u003c');
    return {route:'/'+study+'/',title,description,body:`<article class="site-frame section-landing experiment" data-study="${study}">
      <header class="study-heading"><h1 class="section-title">${title}</h1><p>${zh?'实验记录':'Experiment snapshot'}　<time datetime="${results.stamp}">${results.date.replaceAll('-','.')} · ${results.stamp.slice(11,16)} HKT</time></p></header>
      <script type="application/json" id="study-data">${content}</script>
      ${replay?map:''}<div id="study-view">${fallback(replay)}</div>
    </article>`};
  };
  return ['leaderboard','replays'].map(panel);
}
