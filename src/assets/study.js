(() => {
  'use strict';
  const root=document.querySelector('.experiment');
  if(!root) return;
  const view=root.querySelector('#study-view');
  const {results,catalogue,localScores={},totalTasks,reportRankings}=JSON.parse(document.querySelector('#study-data').textContent);
  const zh=document.documentElement.lang.startsWith('zh');
  const tr=(a,b)=>zh?b:a;
  const word={first:tr('R-Indep','独立探索'),second:tr('R-Cont','接续研究'),change:tr('Change','变化'),
    model:tr('Model','模型'),score:tr('Score','分数'),
    task:tr('Task','题目'),round:tr('Round','轮次')};
  const models=results.board.map(b=>b.model);
  const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const addr=()=>window.afePreviewAddress??location;
  const query=()=>new URLSearchParams(addr().search);
  const read=(key,options,fallback)=>options.find(v=>String(v)===query().get(key))??fallback;
  const roundAmount=(val,decimals=2)=>Number.isFinite(val)?val.toFixed(decimals):'—';
  const diff=(x,d=2)=>Math.abs(x)<1e-11?'0':(x>0?'+':'−')+(Math.abs(x)<.5*10**-d?'&lt;'+(10**-d).toFixed(d):Math.abs(x).toFixed(d));
  function fieldSelect(label,key,entries,value){
    return `<label class="study-select"><span>${label}</span><select data-control="${key}">${entries.map(([k,v])=>`<option value="${esc(k)}" ${value===k?'selected':''}>${esc(v)}</option>`).join('')}</select></label>`;
  }
  function buttons(label,key,entries,value){
    return `<div class="seg" role="group" aria-label="${label}">${entries.map(([k,v])=>`<button data-action="${key}" data-value="${k}" aria-pressed="${String(k)===String(value)}">${v}</button>`).join('')}</div>`;
  }
  const modelIcon=m=>`<i class="model-icon" data-model="${m}" aria-hidden="true"></i>`;
  function modelLabel(m){
    return `<span class="model-id">${modelIcon(m)}<span class="model-long">${reportRankings[m].name}</span><span class="model-short" title="${reportRankings[m].name}">${m}</span></span>`;
  }
  const roundSwitch=round=>buttons(word.round,'comparison',[['first',word.first],['second',word.second]],round);
  function performanceChart(rows,scope){
    const report=scope==='report';
    const score=row=>row.first;
    const sorted=[...rows].sort((a,b)=>score(b)-score(a));
    // Both rounds share an axis so the same score always has the same height.
    const peak=Math.max(...rows.flatMap(row=>[row.first,row.second]));
    const step=5, top=Math.ceil((peak+3)/step)*step;
    const labels=[
      ['strict',tr(`${results.common.length} same-version tasks`,`${results.common.length} 道同版题`)],
      ['complete',tr(`${results.extended.length} complete tasks`,`${results.extended.length} 道成绩完整题`)],
      ['report',tr(`${totalTasks} tasks · AFE v1.0`,`${totalTasks} 道题 · AFE v1.0`)]
    ];
    const roundName=tr('Mean scores in both rounds','两轮平均分');
    return `<section class="board-panel performance" aria-labelledby="performance-title">
      <div class="board-bar">
        <div><h2 id="performance-title">${tr('Model performance','模型表现')}</h2>
        <p>${report?tr('Mean score (0–100) · Mean human milestone 43.05','平均分（0–100）· 里程碑平均分 43.05'):tr('Mean score (0–100) · Higher is better','平均分（0–100）· 越高越好')}</p></div>
        <div class="board-options">
        <div class="round-key"><span>R-Indep · ${tr('Independent exploration','独立探索')}</span><span>R-Cont · ${tr('Research continuation','接续研究')}</span></div>
        ${fieldSelect(tr('Comparison set','比较范围'),'scope',labels,scope)}
        </div>
      </div>
      <div class="score-chart" role="group" aria-label="${roundName}">
        <div class="grid-lines" aria-hidden="true">${Array.from({length:top/step+1},(_,idx)=>`<span style="--tick:${100*idx*step/top}%"><i>${step*idx}</i></span>`).join('')}</div>
        ${sorted.map(row=>{
          const {model:m,first,second}=row;
          return `<div class="score-bar" data-model="${m}" style="--r1:${100*first/top}%;--r2:${100*second/top}%" tabindex="0" role="img" aria-label="${reportRankings[m].name} · R-Indep ${roundAmount(first)} · R-Cont ${roundAmount(second)}">
            <div class="column continuation"><b>${roundAmount(second)}</b></div>
            <div class="column independent"><b>${roundAmount(first)}</b></div>
            <div class="column-label">${modelLabel(m)}</div>
          </div>`;
        }).join('')}
      </div>
      <div class="board-caption">${report?
        tr(`${totalTasks} tasks · Means include zeros and exclude unscored runs. Bars are ordered by R-Indep score.`,`${totalTasks} 道题 · 均分计入零分，排除无成绩的场次。图中按独立探索阶段的均分排序。`):
        scope==='complete'?tr(`Includes ${results.extended.length-results.common.length} tasks rescored from earlier submissions.`,`含 ${results.extended.length-results.common.length} 道旧卷新评题。`):
        tr('All seven models completed both rounds on the same task versions.','七个模型均在相同版本的题目上完成两轮研究。')}
        <a href="../blogs/two-rounds/">${tr('Read the study','实验解读')} ↗</a>
      </div>
    </section>`;
  }

  function rankTable(entries,total,round,report){
    const cols=report?['rank','score','top','bottom']:['first','second','change'];
    const order=read('sort',cols,report?'rank':round);
    const lowerIsBetter=order==='rank'||order==='bottom';
    const asc=read('dir',['asc','desc'],lowerIsBetter?'asc':'desc')==='asc';
    const value=row=>report?reportRankings[row.model][round][order]:row[order];
    const cohort=[...entries].sort((a,b)=>(value(a)-value(b))*(asc?1:-1));
    const col=(key,text,short=text)=>`<th scope="col" ${key===order?'aria-sort="'+(asc?'ascending':'descending')+'"':''}><button data-action="sort" data-value="${key}" aria-label="${text}"><span class="col-title">${text}</span><span class="col-tiny" aria-hidden="true">${short}</span> <span aria-hidden="true">${order===key?(asc?'↑':'↓'):'↕'}</span></button></th>`;
    const title=tr('Model rankings','模型排名');
    return `<section class="board-panel standings" aria-labelledby="rank-title">
    <div class="board-bar">
      <div><h2 id="rank-title">${title}</h2><p>${tr(`${entries.length} models · ${total} tasks`,`${entries.length} 个模型 · ${total} 道题`)}${report?(round==='first'?' · R-Indep':' · R-Cont'):''}</p></div>
      ${report?roundSwitch(round):''}
    </div>
    <div class="ranking-scroll" role="region" aria-label="${title}" tabindex="0"><table class="research-table board-table">
    <caption class="visually-hidden">${tr(`${total} tasks · ${title}`,`${total} 道题 · 模型排名`)}</caption>
    <thead><tr><th scope="col">#</th><th scope="col">${word.model}</th>
    <th scope="col" class="harness">${tr('Harness','运行框架')}</th>
    ${report?col('rank',tr('Mean rank','平均名次'),tr('Rank','名次'))+col('score',tr('Mean score','平均分'),word.score)+col('top',tr('Top 2','前二'))+col('bottom',tr('Bottom 2','末二'),tr('Bot. 2','末二')):
       col('first',word.first)+col('second',word.second)+col('change',word.change,'Δ')+
       `<th scope="col" class="outcomes">${tr('Improved · Tied · Declined','提高 · 持平 · 下降')}</th>`}</tr></thead>
    <tbody>${cohort.map(row=>{
      const {model,first,second,change,up,down,tie}=row;
      const {rank,score,top,bottom}=reportRankings[model][round];
      const place=1+entries.filter(r=>lowerIsBetter?value(r)<value(row):value(r)>value(row)).length;
      return `<tr><td>${place}</td><th scope="row">${modelLabel(model)}</th><td class="harness">${reportRankings[model].harness}</td>
      ${report?`<td>${roundAmount(rank)}</td><td>${roundAmount(score)}</td><td>${top}</td><td>${bottom}</td>`:
      `<td>${roundAmount(first)}</td><td>${roundAmount(second)}</td><td class="delta">${diff(change)}</td>
      <td class="outcomes"><span class="outcome-bar" aria-hidden="true"><i style="flex:${up}"></i><i style="flex:${tie}"></i><i style="flex:${down}"></i></span><span>${up} · ${tie} · ${down}</span></td>`}</tr>`;
    }).join('')}</tbody></table></div>
    <div class="board-caption">${report?tr('Lower mean rank is better. Unscored systems rank last. Top 2 and Bottom 2 count tasks.','平均名次越低越好。无成绩的系统排在最后。前二和末二按题数统计。'):tr('R-Indep · Independent exploration　 R-Cont · Research continuation','R-Indep · 独立探索　 R-Cont · 接续研究')}</div>
    </section>`;
  }

  function currentRound(){
    return read('round',[1,2],query().get('comparison')==='first'?1:2);
  }

  function overview(round){
    const scope=read('scope',['strict','complete','report'],'report');
    const report=scope==='report';
    const entries=report?Object.entries(reportRankings).map(([model,{first,second}])=>({
      model,first:first.score,second:second.score
    })):scope==='complete'?results.complete:results.board;
    const count=report?totalTasks:scope==='complete'?results.extended.length:results.common.length;
    return performanceChart(entries,scope)+rankTable(entries,count,round===1?'first':'second',report);
  }

  const briefTitle={
    'volcano-array':tr('Telescope array','阵列选址'),
    'shared-carrying':tr('Joint carrying','协同搬运'),
    'brain-signal-gating':tr('Brain signals','脑信号'),
    'fixed-point-filters':tr('Digital filters','数字滤波器'),
    'pxr-potency-efficacy':tr('Drug response','药物响应'),
    'reaction-barriers':tr('Energy barriers','反应能垒'),
    'mof-adsorption-energy':tr('Adsorption','吸附能'),
    'insurance-risk':tr('Insurance risk','保险风险'),
    'chromatin-contacts':tr('Chromatin','染色质'),
    'dna-barcodes':tr('DNA barcodes','DNA 条码')
  };
  // Keep unreleased briefs in the static matrix without bundling their scores.
  function taskRows(round){
    const selected=query().get('task'), highlight=query().get('highlight');
    return catalogue.map(({id,title})=>{
      const open=results.public[id];
      const entries=open?.scores.map(pair=>pair[round-1].value) ?? localScores[id]?.map(pair=>pair[round-1]);
      const values=entries?.map(x=>x==='zero'?0:x);
      const href='../tasks/'+(open?id+'/':'#brief-'+id);
      const cells=values?.map((value,i)=>{
        // Average the occupied positions for equal scores, excluding missing scores.
        const rank=value===null?null:1+values.filter(x=>x!==null && x>value).length+(values.filter(x=>x===value).length-1)/2;
        const rule=entries[i]==='zero';
        const d=['insurance-risk','shared-carrying'].includes(id)?4:2;
        const score=value>0 && value<10**-d ? '<'+(10**-d).toFixed(d) : roundAmount(value,d);
        const detail=rule?tr('Rule-based zero','按规则判零'):value===null?tr('Unscored','无成绩'):score+' / 100';
        const label=esc(`${title} · ${models[i]} · ${round===1?'R-Indep':'R-Cont'} · ${detail}`);
        return `<td><button type="button" class="heat rank-${Math.round(rank)}${id===selected && models[i]===highlight?' marked':''}" title="${label}" aria-label="${label}">${rank??'—'}${rule?'*':''}</button></td>`;
      }).join('')??`<td colspan="${models.length}" class="held">${tr('Task brief','任务简介')}</td>`;
      return `<tr class="${selected===id?'picked':''}"><th scope="row"><a href="${href}" title="${esc(title)}"><span class="brief">${briefTitle[id]??esc(title)}</span><span class="long">${esc(title)}</span></a></th>${cells}</tr>`;
    }).join('');
  }

  function matrix(round){
    return `<section class="matrix-panel" id="task-ranks" aria-labelledby="matrix-title">
      <div class="matrix-intro"><div>
        <h2 id="matrix-title">${tr(`All ${totalTasks} tasks`,`全部 ${totalTasks} 道题`)}</h2>
        <p>${tr('Select a rank to see the score. Tied models share the average rank.','点选名次查看得分。并列时取平均名次。')}</p>
      </div>${roundSwitch(round===1?'first':'second')}</div>
      <div class="ranks" tabindex="0" role="region" aria-labelledby="matrix-title">
        <table class="score-matrix">
          <thead><tr><th>${word.task}</th>${models.map(m=>`<th scope="col" title="${reportRankings[m].name}">${modelIcon(m)}<span>${m}</span></th>`).join('')}</tr></thead>
          <tbody>${taskRows(round)}</tbody>
        </table>
      </div>
      <p class="matrix-key"><span>${tr('1 = best rank　 — Unscored　 * Rule-based zero','1 为最优名次　 — 无成绩　 * 按规则判零')}</span><output></output></p>
    </section>`;
  }

  function render(){
    const previous=view.querySelector('.ranks');
    const scroll=previous?.scrollTop;
    const round=currentRound();
    view.innerHTML=overview(round)+matrix(round);
    const ranks=view.querySelector('.ranks');
    if(previous)ranks.scrollTop=scroll;
    else if(query().has('task') || query().get('view')==='tasks' || addr().hash==='#task-ranks'){
      const row=ranks.querySelector('.picked');
      if(row)ranks.scrollTop=row.offsetTop-ranks.clientHeight/2;
      view.querySelector('#task-ranks').scrollIntoView({block:'start'});
    }
    const marked=ranks.querySelector('.marked');
    if(marked)showScore(marked);
  }
  function showScore(cell){
    view.querySelector('.marked')?.classList.remove('marked');
    cell.classList.add('marked');
    view.querySelector('.matrix-key output').textContent=cell.title;
  }
  function change(key,value){
    const q=query();
    q.delete('view');
    if(key==='sort'){
      const active=view.querySelector('th[aria-sort]');
      if(active?.querySelector('button')?.dataset.value===value)q.set('dir',active.getAttribute('aria-sort')==='ascending'?'desc':'asc');
      else q.delete('dir');
    }else{
      q.delete('sort');q.delete('dir');
    }
    if(key==='comparison'){
      q.delete('comparison');
      q.set('round',value==='first'?1:2);
    }else q.set(key,value);
    if(window.afePreviewAddress)window.afePreviewAddress.setSearch('?'+q,false,'');
    else history.replaceState(null,'','?'+q);
    window.dispatchEvent(new Event('afe:addresschange'));
    render();
  }
  view.addEventListener('change',event=>{
    if(event.target.dataset.control!=='scope')return;
    change('scope',event.target.value);
    view.querySelector('[data-control="scope"]').focus({preventScroll:true});
  });
  view.addEventListener('click',event=>{
    const cell=event.target.closest('.heat');
    if(cell){showScore(cell);return}
    const btn=event.target.closest('button[data-action]');
    if(!btn)return;
    const section=btn.closest('.matrix-panel')?'.matrix-panel':'.standings';
    const {action,value}=btn.dataset;
    change(action,value);
    view.querySelector(`${section} [data-action="${action}"][data-value="${value}"]`)?.focus({preventScroll:true});
  });
  window.addEventListener('popstate',render);
  render();
})();
