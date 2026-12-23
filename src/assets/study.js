(() => {
  'use strict';
  const root=document.querySelector('.experiment');
  if(!root) return;
  const view=root.querySelector('#study-view');
  const {studies,results,swarm,replays,matched,totalTasks}=JSON.parse(document.querySelector('#study-data').textContent);
  const zh=document.documentElement.lang.startsWith('zh');
  const tr=(a,b)=>zh?b:a;
  const word={first:tr('Independent','独立研究'),second:tr('Shared','共享研究'),change:tr('Change','变化'),
    model:tr('Model','模型'),score:tr('Score','分数'),best:tr('Best','最佳'),median:tr('Median','中位数'),
    task:tr('Task','题目'),size:tr('Agents','人数'),round:tr('Round','轮次'),method:tr('Setting','方式')};
  const modes=['first','static','live'],sizeOptions=[2,4,8,16];
  const modeNames=[word.first,tr('Shared archive','静态共享'),tr('Live team','实时协作')];
  const models=results.board.map(b=>b.model);
  const longNames={GPT:'GPT 6.2',Gemini:'Gemini 4 Neon',DeepSeek:'DeepSeek V4.1 Flash',MiniMax:'MiniMax M4',Claude:'Claude Opus 5.5',Kimi:'Kimi K3.1 Pro',Qwen:'Qwen4 Max'};
  const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const addr=()=>window.afePreviewAddress??location;
  const query=()=>new URLSearchParams(addr().search);
  const read=(key,options,fallback)=>options.find(v=>String(v)===query().get(key))??fallback;
  const findTask=()=>studies.find(t=>t.id===query().get('task'))??studies.find(t=>t.id===(!isReplays&&selectView()==='swarm'?'shared-carrying':'volcano-array'))??studies[0];
  const isReplays=root.dataset.study==='replays';
  const roundAmount=(val,decimals=2)=>Number.isFinite(val)?val.toFixed(decimals):'—';
  const useRaw=t=>!isReplays && t.id===query().get('task') && selectView()==='tasks' && results.public[t.id].kind==='mapped' && query().get('measure')==='error';
  const errorTask=t=>(!isReplays && selectView()==='swarm')?!revised()&&swarm[t.id].unit==='eV':useRaw(t);
  const selectedPairs=t=>results.public[t.id].scores.map(pair=>pair.map(x=>useRaw(t)?{...x,value:x.raw[0]}:x));
  const decimals=t=>errorTask(t)?5:['insurance-risk','shared-carrying'].includes(t.id)?4:2;
  const num=(t,value)=>roundAmount(value,decimals(t));
  const diff=(x,d=2)=>Math.abs(x)<1e-11?'0':(x>0?'+':'−')+(Math.abs(x)<.5*10**-d?'&lt;'+(10**-d).toFixed(d):Math.abs(x).toFixed(d));
  const unit=t=>errorTask(t)?tr('Mean absolute error · eV · lower is better','平均绝对误差 · eV · 越低越好'):tr('Points out of 100 · higher is better','百分制 · 越高越好');
  const direction=t=>errorTask(t)?-1:1;
  const source=t=>({mapped:tr('Archived errors converted to scores','原卷误差换算'),revised:tr('Original submissions rescored','原卷重新计分'),rescore:tr('Earlier submissions, rescored','旧卷重评'),current:tr('Same-version scores','同版成绩')})[results.public[t.id].kind];
  const link=(path,title,extra='')=>`<a class="text-link ${extra}" href="../${path}">${esc(title)} <span aria-hidden="true">↗</span></a>`;
  function fieldSelect(label,key,entries,value){
    return `<label class="study-select"><span>${label}</span><select data-control="${key}">${entries.map(([k,v])=>`<option value="${esc(k)}" ${value===k?'selected':''}>${esc(v)}</option>`).join('')}</select></label>`;
  }
  const taskSelector=t=>fieldSelect(word.task,'task',studies.map(x=>[x.id,x.title]),t.id);
  function buttons(label,key,entries,value){
    return `<div class="seg" role="group" aria-label="${label}">${entries.map(([k,v])=>`<button data-action="${key}" data-value="${k}" aria-pressed="${String(k)===String(value)}">${v}</button>`).join('')}</div>`;
  }
  function modelLabel(m){
    return `<span class="model-long">${longNames[m]}</span><span class="model-short" title="${longNames[m]}">${m}</span>`;
  }
  const colours=['green','blue','gold'];
  function symbol(i){return `<i class="symbol ink-${colours[i]}" aria-hidden="true"></i>`}
  const note=(label,text,extra='')=>`<details class="study-note" ${extra}><summary>${label}</summary>${text}</details>`;
  const selectView=()=>read('view',['overview','tasks','swarm'],'overview');
  function navigation(mode){
    const items=[['overview',tr('Overall','总体表现')],['tasks',tr('Open tasks','开放题目')],['swarm',tr('Agent Swarm','多智能体协作')]];
    return `<nav class="result-nav" aria-label="${tr('Result views','结果视图')}">${items.map(([key,title])=>`<a href="?view=${key}" data-action="view" data-value="${key}" ${mode===key?'aria-current="page"':''}>${title}</a>`).join('')}</nav>`;
  }
  function rankTable(order,entries,total){
    const cohort=entries.slice().sort((a,b)=>b[order]-a[order]);
    const col=(key,text)=>`<th scope="col" ${key===order?'aria-sort="descending"':''}><button data-action="sort" data-value="${key}">${text} <span aria-hidden="true">${order===key?'↓':'↕'}</span></button></th>`;
    return `<div class="data-frame"><table class="research-table main-table">
    <caption class="visually-hidden">${tr(`Mean scores across ${total} tasks`,`${total} 道共同题的模型平均分`)}</caption>
    <thead><tr><th scope="col">#</th><th scope="col">${word.model}</th>
    <th scope="col" class="track-head"><span>0</span><span>50</span><span>100</span></th>
    ${col('first',symbol(0)+word.first)}${col('second',symbol(1)+word.second)}${col('change',word.change)}
    <th scope="col" class="trend-label">${tr('Improved · tied · declined','提高 · 持平 · 下降')}</th></tr></thead>
    <tbody>${cohort.map((row,i)=>{
      const {model,first,second,change,up,down,tie}=row;
      return `<tr><td>${i+1}</td><th scope="row">${modelLabel(model)}</th>
      <td class="pair-axis"><div class="pair-track"><span style="left:${Math.min(first,second)}%;width:${Math.abs(change)}%"></span><i style="left:${first}%"></i><i style="left:${second}%"></i></div></td>
      <td>${roundAmount(first)}</td><td>${roundAmount(second)}</td><td class="delta">${diff(change)}</td>
      <td class="trend"><div><span class="notches" aria-hidden="true">${Array.from({length:total},(_,j)=>`<i class="${j<up?'up':j<up+tie?'same':'down'}"></i>`).join('')}</span><span>${up} · ${tie} · ${down}</span></div></td></tr>`;
    }).join('')}</tbody></table></div>`;
  }
  function overview(){
    const order=read('sort',['first','second','change'],'second');
    const full=read('scope',['strict','complete'],'strict')==='complete';
    const set=full?results.extended:results.common, entries=full?results.complete:results.board;
    const n=set.length;
    const sum=k=>entries.reduce((v,r)=>v+r[k],0);
    const mean=k=>roundAmount(sum(k)/models.length);
    const count=n*models.length;
    const {valid,invalid,zero,met}=results.counts, all=results.pairs;
    return `<div class="overview-header"><div><h2>${tr('What changed in round two?','第二轮有什么变化？')}</h2>
      <p>${tr(`After seeing prior work, agents improved in ${sum('up')} of ${count} matched comparisons. ${sum('tie')} tied and ${sum('down')} declined.`,`同一模型在同一道题上作答两轮。查阅已有研究后，${count} 组对照中有 ${sum('up')} 组提高、${sum('tie')} 组持平、${sum('down')} 组下降。`)}</p></div>
          <dl class="mean-change"><div><dt>${tr('Independent mean','独立研究均分')}</dt><dd>${mean('first')}</dd></div><div><dt>${tr('Shared mean','共享研究均分')}</dt><dd>${mean('second')}</dd></div></dl></div>
      <div class="sampling">
        ${buttons(tr('Comparison set','比较范围'),'scope',[
          ['strict',tr(`${results.common.length} same-version tasks`,`${results.common.length} 题 · 同版`)],
          ['complete',tr(`${results.extended.length} complete tasks`,`${results.extended.length} 题 · 成绩完整`)]
        ],full?'complete':'strict')}
        <p>${full?tr(`Includes ${results.extended.length-results.common.length} tasks graded on earlier submissions.`,`含 ${results.extended.length-results.common.length} 道旧卷新评题。`):tr('All seven models, both rounds, matching task versions.','题目版本一致，七个模型两轮成绩齐全。')}</p>
      </div>
      ${rankTable(order,entries,n)}
      <div class="result-key"><p>${tr('Sort by either round or the change in points.', '点击表头可切换排名。')} <span class="key-extra">${tr('Each mark represents one task.','每个小格代表一道题。')}</span></p>
        <a class="text-link" href="../blogs/two-rounds/">${tr('Read the study','阅读实验解读')} ↗</a></div>
      <section class="coverage"><h3>${tr(`All ${totalTasks} tasks · ${valid+invalid+zero} runs`,`全库 ${totalTasks} 题 · ${valid+invalid+zero} 场`)}</h3>
      <p>${tr(`Across the ${all.total} model–task pairs with valid scores in both rounds, the mean rose from ${roundAmount(all.first)} to ${roundAmount(all.second)}. ${all.up} improved, ${all.tie} tied and ${all.down} declined. Each model covers a different set of tasks in this comparison.`,`全库有 ${all.total} 组同题同模型对照在两轮均有有效成绩，均分从 ${roundAmount(all.first)} 提高到 ${roundAmount(all.second)}。其中 ${all.up} 组提高、${all.tie} 组持平、${all.down} 组下降。各模型有效作答的题目不同。`)}</p>
      <dl>${[[valid,tr('Valid runs','有效场次')],[invalid,tr('Invalid submissions','无效场次')],[zero,tr('Rule-based zeros','按规则判零')]].map(([n,label])=>`<div><dt>${label}</dt><dd>${n}</dd>${n===valid?`<small>${tr(`including ${met} at 100`,`其中 ${met} 场满分`)}</small>`:''}</div>`).join('')}</dl>
      </section>
      ${note(tr(`Which ${n} tasks count?`,`哪些题计入这 ${n} 题？`),`<p>${tr(`${totalTasks} tasks, seven models and two rounds give ${valid+invalid+zero} runs. The ranking requires valid results from all models in both rounds. The smaller sample also requires matching task versions at solving and scoring. Some scoring rules have since been revised in place. An asterisk marks earlier submissions graded against a newer version.`,`${totalTasks} 题、七个模型分别作答两轮，共 ${valid+invalid+zero} 场。排名只考虑所有模型两轮均有效的题目。同版对照还要求作答和评分的题目版本相同，其中部分计分规则曾原位更新。星号标示用新版规则重评旧版答卷的题目。`)}</p>
      <ul class="matched">${matched.filter(t=>set.includes(t.id)).map(t=>`<li>${esc(t.title)}${results.common.includes(t.id)?'':' *'}</li>`).join('')}</ul>`)}
      ${note(tr('What did the agents see?','模型能看到哪些资料？'),`<p>${tr('The main study uses DeepSeek V4.1 Flash (1017). Agents first work independently. Round two adds the available methods from round one and human reference material where supplied. Each run allows up to three submissions. Each run contributes one selected version, normally the best valid one. The filter task retains the original version choices after rescoring. Scores are averaged equally over tasks and changes are calculated before rounding.','主实验中 DeepSeek V4.1 Flash 使用 1017 版本。首轮独立研究。第二轮提供首轮可用方法，以及题目已有的人类参考资料。每场最多交三版，通常取同一场内最佳有效版。滤波器题在旧卷换算时保留了原来的选卷。各题等权，先计算变化再四舍五入。')}</p>
      <p>${tr('Revised scoring rules were applied to archived submissions without a new round of agent work. A full score is included among valid results. Some tasks have theoretical ceilings. Time limits, tools and connectivity vary by task and batch. Changes alone cannot isolate the effect of sharing.','计分规则更新后根据原有答卷重算，模型没有重新作答。满分场次包含在有效成绩中。部分题目的满分是理论上限。预算、工具和联网条件因题目和批次而异，分数变化不能单独归因于共享。')}</p>`)}
      <div class="next-study"><button data-action="view" data-value="tasks">${tr('Compare results by task','逐题比较')} →</button><button data-action="view" data-value="swarm">${tr('Explore Agent Swarm','探索智能体协作')} →</button></div>`;
  }
  function scores(t){
    const pairs=selectedPairs(t);
    const order=read('sort',['first','second','change'],'second');
    const score=pair=>order==='change'?pair[1].value-pair[0].value:pair[Number(order==='second')].value;
    const rows=pairs.map((pair,i)=>({pair,m:models[i]})).sort((a,b)=>(score(b.pair)-score(a.pair))*direction(t));
    const col=k=>`<th scope="col" ${order===k?'aria-sort="'+(errorTask(t)?'ascending':'descending')+'"':''}><button data-action="sort" data-value="${k}"><span class="col-title">${word[k]}</span><span aria-hidden="true" class="col-tiny">${k==='change'?'Δ':k==='first'?'R1':'R2'}</span> ${order===k?(errorTask(t)?'↑':'↓'):'↕'}</button></th>`;
    return `<div class="data-frame"><table class="research-table individual"><thead><tr><th scope="col">${word.model}</th>${col('first')}${col('second')}${col('change')}<th scope="col"><span class="col-title">${tr('Replay','回放')}</span><span class="col-tiny">▷</span></th></tr></thead>
      <tbody>${rows.map(({pair:[a,b],m})=>`<tr class="${query().get('highlight')===m?'highlight-row':''}"><th scope="row">${modelLabel(m)}</th>${[a,b].map(r=>`<td>${num(t,r.value)} <small>V${r.v}</small></td>`).join('')}<td class="${direction(t)*(b.value-a.value)>0?'delta':''}">${diff(b.value-a.value,decimals(t))}</td>
      <td><a class="play-link" aria-label="${tr('Replay','回放')} ${m}" href="../replays/?task=${t.id}&amp;model=${m}">▷</a></td></tr>`).join('')}</tbody></table></div>`;
  }
  function studyLinks(t,team=false){
    return `<div class="study-links">${link('tasks/'+t.id+'/',tr('Full task','完整题面'))}${link('replays/?task='+t.id,team?tr('Main study replay','同题主实验回放'):tr('Replay','研究回放'))}</div>`;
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
  function tasks(){
    const t=findTask();
    const p=results.public[t.id];
    const round=read('round',[1,2],2);
    return `<div class="matrix-intro"><div><h2>${tr('Ten open tasks','十道开放题')}</h2><p>${tr('Choose a task to see scores and submissions. Rank 1 is best within each task.','点选题目查看成绩与交卷。数字为题内名次，1 代表该题最好成绩。')}</p></div>
    ${buttons(word.round,'round',[[1,word.first],[2,word.second]],round)}</div>
    <div class="ranks" aria-label="${tr('Ranks within each task','各题名次')}"><table class="score-matrix"><thead><tr><th>${word.task}</th>${models.map(m=>`<th scope="col"><span>${m}</span></th>`).join('')}</tr></thead>
    <tbody>${studies.map(tk=>{
      const data=selectedPairs(tk).map(pair=>pair[round-1].value);
      return `<tr class="${tk===t?'picked':''}"><th scope="row"><button data-action="task" data-value="${tk.id}" aria-pressed="${tk===t}" title="${esc(tk.title)}"><span class="brief">${briefTitle[tk.id]}</span><span class="long">${esc(tk.title)}</span></button></th>${data.map((x,i)=>{
        const rank=1+data.filter(y=>(y-x)*direction(tk)>1e-10).length;
        const label=esc(`${tk.title} · ${models[i]} · ${num(tk,x)} ${errorTask(tk)?'eV':'/ 100'}`);
        return `<td><button data-action="task" data-value="${tk.id}" class="heat rank-${rank}" data-model="${models[i]}" title="${label}" aria-label="${label}">${rank}</button></td>`
      }).join('')}</tr>`
    }).join('')}</tbody></table></div>
    <div class="task-focus" id="selected-task"><div><h2>${esc(t.title)}</h2><p>${esc(t.summary)}</p></div>${studyLinks(t)}</div>
    ${p.kind==='mapped'?buttons(tr('Reported measure','计量方式'),'measure',[['points',tr('Points','百分制')],['error',tr('Error in eV','原始误差 eV')]],useRaw(t)?'error':'points'):''}
    <div class="table-note"><span>${unit(t)}</span><span>${source(t)} · ${p.common?tr('In both comparison sets','计入两组对照'):tr(`In the ${results.extended.length}-task set only`,`仅计入 ${results.extended.length} 题对照`)}</span></div>
    <p class="col-tiny legend-tiny">R1 · ${word.first}　R2 · ${word.second}　Δ · ${word.change}</p>
    ${scores(t)}<p class="smallprint">${tr('V indicates the submission selected within each run. The change is the second value minus the first.','V 表示该场选用的交卷版本。变化为第二轮数值减去第一轮数值。')}</p>
    <div class="research-notes"><div><h3>${esc(t.evidence[0])}</h3><p>${esc(t.evidence[1])}</p></div><div><h3>${tr('Reference','参照依据')}</h3><p>${esc(t.evidence[2])}</p></div></div>`;
  }
  // Small groups reuse the first N independent agents. Never resample them.
  const hasRevision=Boolean(swarm?.[studies[0].id].groups.first16.revised);
  const revised=()=>hasRevision&&query().get('scale')!=='original';
  const groupFor=(task,mode,n)=>mode==='first'?swarm[task.id].runs.first16.slice(0,n):swarm[task.id].runs[mode+n];
  function teamResults(t){
    const groups=swarm[t.id].groups;
    if(!revised())return groups;
    return Object.fromEntries(Object.entries(groups).map(([key,g])=>[key,{...g,...g.revised}]));
  }
  function memberInfo(member){
    const values=revised()?member.adjusted:member.values;
    const pick=revised()?member.chosen:member.pick;
    return {values,pick,score:pick?values[pick-1]:null};
  }
  function memoryNote(t,n){
    const {memory}=swarm[t.id];
    const pieces=modes.map((mode,j)=>{
      const amounts=new Map();
      for(const agent of groupFor(t,mode,n)){
        if(agent.memory>memory)amounts.set(agent.memory,(amounts.get(agent.memory)||0)+1);
      }
      return [...amounts].map(([m,k])=>tr(`${modeNames[j]} · ${k} of ${n} used ${m} GiB`,`${modeNames[j]}组 ${k} 人用 ${m} GiB`));
    }).flat();
    return pieces.length?`<p class="smallprint alert">${tr('Increased memory','实际增配')}　${pieces.join(zh?'，':' · ')}${zh?'。':'.'}</p>`:'';
  }
  function memberSection(t,n){
    const rows=modes.map(mode=>groupFor(t,mode,n));
    const ids=rows.flatMap((row,i)=>row.map((_,j)=>modes[i]+'-'+(j+1)));
    const defaultIndex=Math.max(0,rows[2].findIndex(member=>memberInfo(member).score===teamResults(t)['live'+n].best));
    const active=read('agent',ids,'live-'+(defaultIndex+1));
    const [mode,label]=active.split('-'),side=modes.indexOf(mode);
    const chosen=rows[side][Number(label)-1];
    const {score,pick,values}=memberInfo(chosen);
    const scale=errorTask(t)?Math.ceil(Math.max(...rows.flatMap(row=>row.map(a=>memberInfo(a).score??0)))*10)/10||1:100;
    const valueText=x=>x==null?tr('Invalid','无效'):num(t,x)+(errorTask(t)?' eV':'');
    const title=tr('Each agent’s submissions','逐份看交卷');
    const detail=tr(`${modeNames[side]} · Agent ${label}`,`${modeNames[side]}组 · ${label} 号`);
    const byMode=rows.map((row,i)=>`<div class="member-line ink-${colours[i]}">
      <div class="member-label">${symbol(i)}${modeNames[i]}</div>
      <div class="member-charts" role="group" aria-label="${modeNames[i]}">
      ${row.map((member,j)=>{
        const {score:x}=memberInfo(member);
        const id=modes[i]+'-'+(j+1), text=tr(`Agent ${j+1}`,`${j+1} 号`)+' · '+valueText(x);
        return `<button class="member-point" data-action="agent" data-value="${id}" aria-pressed="${id===active}" aria-label="${modeNames[i]} · ${text}" title="${text}" aria-controls="agent-report" tabindex="${id===active?0:-1}">
          <span class="member-track">${j%4===0?`<span class="score-axis" aria-hidden="true"><span>${scale}</span><span>${Number((scale/2).toFixed(3))}</span><span>0</span></span>`:''}${x===null?'<i class="invalid">×</i>':`<i class="member-mark" style="height:${100*x/scale}%"></i>`}</span>
          <span class="member-index">${j+1}</span>
        </button>`;
      }).join('')}</div></div>`).join('');
    const [a,b,c]=chosen.activity||[];
    const activity=mode==='live'&&a!==undefined
      ?tr(`By the original scoring submission, this agent had opened ${a} teammate posts, reported adopting ${b} and matched ${c} shared attachments.`,`截至原计分版，打开队友帖子 ${a} 篇，声明采纳 ${b} 篇，匹配到 ${c} 个原附件。`)
      :mode==='static'&&a!==undefined
       ?tr(`Across all submissions, this agent cited ${a} first-round versions and ${b} human sources matched by link.`,`这场作答引用了 ${a} 份首轮交卷，按链接匹配到 ${b} 份人类参考资料。`)
       :mode==='first'?tr('This agent worked independently without a shared archive.','这名成员独立研究，不能查阅其他成员的交卷。'):'';
    const high=chosen.memory>swarm[t.id].memory;
    const measure=tr(`0–${scale}${errorTask(t)?' eV · lower is better':' points · higher is better'}`,`0–${scale}${errorTask(t)?' eV · 越低越好':' 分 · 越高越好'}`);
    return `<section class="member-section" id="members">
      <h3>${title}</h3>
      <p>${tr('Select a member to inspect each submission. Numbers identify agents within a group only.','点选成员，查看各版成绩。编号只在各自组内有效。')}</p>
      <div class="member-grid" style="--agents:${n}">
      <div class="member-drawings ${n===16?'sixteen':''}">
        <div class="member-key"><span>${measure}</span><span>×　${tr('No valid submission','无有效交卷')}</span></div>
        ${byMode}
      </div>
      <div class="member-report ink-${colours[side]}" aria-live="polite" aria-atomic="true" id="agent-report">
        <h4>${detail}</h4>
        <p class="member-result">${valueText(score)}${!errorTask(t)&&score!=null?'<small> / 100</small>':''}</p>
        <dl>${values.map((x,i)=>`<div class="${pick===i+1?'selected':''}"><dt>V${i+1} ${pick===i+1?tr('· Selected','· 计分版'):''}</dt><dd>${valueText(x)}</dd></div>`).join('')}</dl>
        <p class="smallprint">${high?tr('Increased memory','内存增配'):tr('Memory','内存')}　${chosen.memory} GiB</p>
        ${activity?`<p class="member-activity">${activity}</p>`:''}
        ${chosen.paused?`<p class="smallprint">† ${tr('The clock kept running during a service pause.','这名成员曾暂停，时限照常计算。')}</p>`:''}
        ${chosen.reviewed?`<p class="smallprint">${tr('Submitted before an interruption and verified afterwards.','中断前已交卷，随后经复核确认。')}</p>`:''}
        ${score===null?`<p class="smallprint">${tr('This run is excluded from both group statistics.','这份作答不计入最佳值或中位数。')}</p>`:''}
      </div></div>
    </section>`;
  }

  const teamTotal=()=>Object.values(swarm).reduce((out,s)=>{
    for(const [k,b] of Object.entries(s.groups)){
      if(k.startsWith('first')&&k!=='first16')continue;
      out.valid+=b.valid;out.n+=Number(k.match(/\d+/)[0]);
    }return out;
  },{valid:0,n:0});
  function chartAxes(values,n,right=540){
    const lo=Math.min(...values),hi=Math.max(...values);
    // Snap both ends to a labelled tick. Reserve width for raw eV values.
    const span=Math.max(hi-lo,hi>1?2:.002);
    const step=10**Math.floor(Math.log10(span/4));
    const interval=([1,2,2.5,5,10].find(k=>k>=span/(4*step))||10)*step;
    const start=Math.max(0,Math.floor((lo-(hi===lo?span*.5:0))/interval)*interval);
    const end=Math.max(start+interval*2,Math.ceil((hi+(hi===lo?span*.5:0))/interval)*interval);
    const ticks=Array.from({length:1+Math.round((end-start)/interval)},(_,i)=>start+interval*i);
    const labels=ticks.map(v=>String(+v.toFixed(7)));
    const left=Math.max(83,Math.max(...labels.map(s=>s.length))*10+26);
    const x=i=>n===1?(left+right)/2:left+i*(right-left)/(n-1),y=v=>22+199*(end-v)/(end-start);
    return {x,y,grid:ticks.map((v,i)=>`<path d="M${left-10} ${y(v)}H${right+12}" class="hair"/><text x="${left-19}" y="${y(v)+5}" text-anchor="end">${labels[i]}</text>`).join('')};
  }
  function swarmChart(t,stat,size){
    const groups=teamResults(t);
    const series=modes.map(mode=>sizeOptions.map(n=>groups[mode+n][stat]));
    const {x,y,grid}=chartAxes(series.flat().filter(Number.isFinite),sizeOptions.length);
    const caption=sizeOptions.map((n,i)=>`${n} · ${modeNames.map((name,j)=>name+' '+num(t,series[j][i])).join(', ')}`).join('. ');
    return `<div class="swarm-figure"><div class="table-note"><span>${unit(t)}</span><span>${word[stat]}</span></div>
    <svg viewBox="0 0 588 269" role="img" aria-label="${esc(caption)}" class="lines">
      ${grid}<path class="guide" d="M${x(sizeOptions.indexOf(size))} 10v222"/>
      ${series.map((row,j)=>{
        const d=row.map((v,i)=>v===null?'':((!i||row[i-1]==null)?'M':'L')+x(i)+','+y(v)).join(' ');
        return `<g class="series ink-${colours[j]}"><path class="trace" d="${d}"/>${row.map((v,i)=>v===null?'':`<g transform="translate(${x(i)} ${y(v)})"><title>${modeNames[j]} · ${sizeOptions[i]} · ${num(t,v)}</title>${j===0?'<circle r="6"/>':j===1?'<rect x="-5" y="-5" width="10" height="10"/>':'<path d="M0 -7L7 0 0 7 -7 0Z"/>'}</g>`).join('')}</g>`;
      }).join('')}
      ${sizeOptions.map((n,i)=>`<g data-action="size" data-value="${n}" class="hotcol"><text text-anchor="middle" x="${x(i)}" y="253">${zh?n+' 人':n+' agents'}</text><rect x="${x(i)-36}" width="72" height="265" fill="transparent"/></g>`).join('')}
    </svg><div class="figure-key">${modeNames.map((name,i)=>`<span>${symbol(i)}${name}</span>`).join('')}</div></div>`;
  }
  function teamDiagram(type,size){
    const {cos,sin}=Math;
    const nodes=Array.from({length:size},(_,i)=>[90+(size===2?39:67)*cos(i*2*Math.PI/size),38+29*sin(i*2*Math.PI/size)]);
    const lines=nodes.map(([x,y],i)=>`<path d="M${x} ${y} L${type===1?'90 38':nodes[(i+Math.max(1,size/2-1))%size].join(' ')}"/>`);
    return `<svg class="team-diagram ink-${colours[type]}" viewBox="0 0 180 77" aria-hidden="true">${type?lines.join(''):''}${type===1?'<rect x="82" y="31" width="16" height="14" rx="2"/>':''}${nodes.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="4.6"/>`).join('')}</svg>`;
  }
  function swarmView(){
    const t=findTask(),{n,valid}=teamTotal();
    const stat=read('metric',['best','median'],'median'),size=read('size',sizeOptions,8);
    const {minutes,memory,online}=swarm[t.id],groups=teamResults(t);
    const subset=modes.map(mode=>groups[mode+size]);
    const [solo,,live]=subset;
    const pairCompared=live.valid && solo.valid;
    const contrast=pairCompared?tr(
      `At ${size} agents, the best result went from ${num(t,solo.best)} working independently to ${num(t,live.best)} live. The median went from ${num(t,solo.median)} to ${num(t,live.median)}.`,
      `同样 ${size} 个智能体，独立组和实时协作组的最佳值分别为 ${num(t,solo.best)} 和 ${num(t,live.best)}，中位数分别为 ${num(t,solo.median)} 和 ${num(t,live.median)}。`
    ):tr('No matched comparison is available at this size.','这组人数下缺少有效对照。');
    const sharedCost=tr(`The archive adds ${size} more runs to the original ${size}.`,`静态共享另用前一轮的 ${size} 份作答，共 ${size*2} 场。`);
    const descriptions=zh?['互相看不到方法，分别作答。','增加一轮，读取前一轮的固定资料和可用的人类参考。','同一轮内互相交流，各自交卷。']:['Work separately without seeing peers’ methods.','An extra round with a fixed archive of prior work and available human references.','Exchange ideas during one round and submit separately.'];
    const edge=t.id==='chromatin-contacts'?tr('No valid submission from the 16-agent live team. All included extra identifiers. The gap is not a score of zero.','16 人实时组的交卷都含有额外编号，未产生有效成绩。图中留空，不计作零分。'):'';
    const rows=modes.map((mode,i)=>{
      const b=subset[i];
      return `<tr><th scope="row">${symbol(i)}${modeNames[i]}${b.paused?' †':''}</th><td>${b.valid} / ${size}</td><td>${num(t,b.best)}</td><td>${num(t,b.median)}</td></tr>`;
    }).join('');
    function improved(mode){
      let up=0,eligible=0;
      for(const task of studies){
        const data=teamResults(task);
        const start=data[mode+2][stat],end=data[mode+16][stat];
        if(Number.isFinite(start)&&Number.isFinite(end)){
          eligible++;
          if(direction(task)*(end-start)>1e-10)up++;
        }
      }
      return up+'/'+eligible;
    }
    return `<div class="matrix-intro"><div><h2>${tr('Does a larger team help?','更多智能体一起做，会更好吗？')}</h2>
    <p>${tr(`${n} runs of DeepSeek V4.1 Flash (1214) across ${studies.length} tasks. ${valid} had a valid result. This separate experiment does not enter the main ranking.`,`DeepSeek V4.1 Flash（1214）在 ${studies.length} 题上作答 ${n} 场，其中 ${valid} 场有效。协作实验单独比较，不计入主榜。`)}</p></div>
    ${taskSelector(t)}</div>
    ${hasRevision?`<div class="team-scales">${buttons(tr('Scoring rules','计分方式'),'scale',[['adjusted',tr('Revised · Dec 22','12 月 22 日重评')],['original',tr('Original · Dec 21','12 月 21 日原始')]],revised()?'adjusted':'original')}<p>${tr('Same submissions under two scoring rules.','同一批答卷，两套计分规则。')}</p></div>`:''}
    <div class="swarm-main"><div>${swarmChart(t,stat,size)}
      <p class="sample-insight">${contrast}</p></div>
      <div class="team-table"><div class="setting-row"><div><span>${tr('Agents per group','每组智能体数')}</span>${buttons(word.size,'size',sizeOptions.map(n=>[n,n]),size)}</div><div><span>${tr('Plot','图中显示')}</span>${buttons(word.score,'metric',[['best',word.best],['median',word.median]],stat)}</div></div>
      <table class="plain-table"><caption>${tr(`${size} agents per group`,`每组 ${size} 人`)} · ${esc(t.domain)}</caption>
        <thead><tr><th>${word.method}</th><th>${tr('Valid','有效')}</th><th>${word.best}</th><th>${word.median}</th></tr></thead><tbody>${rows}</tbody></table>
      <p class="smallprint"><strong>${sharedCost}</strong> ${tr(`Standard budget · 2 CPU cores, ${memory} GiB, ${minutes} min, ${online?'online':'offline'}. Up to three submissions. Grading was offline.`,`每人标准配置 2 核、${memory} GiB、${minutes} 分钟，${online?'联网':'离线'}作答。最多交三版，离线评分。`)}</p>
      ${memoryNote(t,size)}
      ${subset.some(b=>b.paused)?`<p class="smallprint">† ${tr('Some agents or archive sources were paused while their clocks kept running.','部分成员或资料来源的作答曾暂停，计时仍继续。')}</p>`:''}
      ${edge?`<p class="smallprint alert">${edge}</p>`:''}
      ${!revised()&&swarm[t.id].earlier?`<p class="smallprint alert">${tr('This task uses an earlier measure. Compare within this study only.','本题保留协作实验当时的计分方式，不能和主实验分数直接比较。')}</p>`:''}
      ${studyLinks(t,true)}</div>
    </div>
    ${memberSection(t,size)}
    <section class="protocol"><h3>${tr('Three settings, different budgets','三种条件，预算不同')}</h3><div class="team-modes">
    ${modeNames.map((name,i)=>`<div>${teamDiagram(i,size)}<strong>${name}</strong><p>${descriptions[i]}</p></div>`).join('')}</div>
    <p>${tr('Independent results use the first N of the same 16 agents. Shared research adds N new runs after those N attempts. Compare live teams with independent agents at the same size to hold the number of runs fixed.','独立组使用同一批 16 人中预先编号的前 N 人。静态共享在此基础上又增加 N 人作答。若要保持作答次数一致，应比较相同人数的实时组与独立组。')}</p></section>
    <section class="swarm-all"><h3>${tr('From two agents to sixteen','从 2 人到 16 人')}</h3>
    <p>${tr(`Comparing ${stat==='median'?'medians':'best results'}, shared research improved on ${improved('static')} tasks and live teams on ${improved('live')} tasks with valid results at both sizes. Team size also changes total compute.`,`按${word[stat]}比较两端均有有效结果的题目，静态共享有 ${improved('static')} 题提高，实时协作有 ${improved('live')} 题提高。人数变化也改变了总算力。`)}</p>
    <div class="matrix-scroll" tabindex="0"><table class="plain-table team-summary"><thead><tr><th>${word.task}</th>${modeNames.map((m,i)=>`<th>${symbol(i)}${m}</th>`).join('')}</tr></thead><tbody>
    ${studies.map(tk=>`<tr><th scope="row"><button data-action="sample" data-value="${tk.id}">${esc(tk.title)}${errorTask(tk)?' (eV ↓)':''}</button></th>${modes.map(m=>{
      const group=teamResults(tk),first=group[m+2][stat],last=group[m+16][stat];
      return `<td class="${last!=null&&first!=null&&(last-first)*direction(tk)>0?'delta':''}">${num(tk,first)} → ${num(tk,last)}</td>`;
    }).join('')}</tr>`).join('')}</tbody></table></div></section>
    ${note(tr('Conditions and limitations','实验条件与局限'),`<p>${tr('DeepSeek V4.1 Flash (1214) with Claude Code. Each agent contributes its best valid submission. Invalid runs are omitted from medians. The original study used raw errors for two tasks. The revised scores reuse the same submissions. Activity counts preserve the original observation windows. Opening or citing a post does not establish how it affected the result. Team results and main study scores come from different runs and model builds. More agents can increase the chance of a strong outlier.','协作实验使用 DeepSeek V4.1 Flash（1214）和 Claude Code。每人取最佳有效提交，无效场次不进入中位数。原始计分中两题记录误差。重评使用同一批答卷。阅读和引用统计沿用原有记录，不能据此判断某条消息对成绩的影响。协作实验与主实验使用不同批次和模型版本，分数不能直接比较。人数增加也会提高出现极端好成绩的机会。')}</p>`)}`;
  }
  // Submission replays contain verified outputs only, never private agent messages.
  let timer=null;
  const notes=zh?[
    '从 Y 形阵列出发，搜索单点或成对替换后仍合规的布局。',
    '沿用前一版的初始化方法，并在每次调整后核对各项工程限制。',
    '利用保留的候选布局，对多个站点的联动调整排序。',
    '从首轮方法继续搜索。部分初始布局超出光纤预算，最后须恢复到合规范围。',
    '每次调整最多三个站点，在候选布局之间搜索，共安排 2,400 次扩展。',
    '增加起始布局，分四轮探索，选择交换站点时同时考虑信号、布线和定位。'
  ]:[
    'Start with a Y-shaped array and try replacing one station or a pair at a time.',
    'Reuse the earlier initialization and check operating limits after each accepted change.',
    'Use previously saved layouts to rank coordinated moves across several sites.',
    'Start from earlier work. Some promising layouts exceed the fiber budget and must return to a feasible design.',
    'Explore up to three site changes at a time across 2,400 search expansions.',
    'Use more starting layouts and four search passes. Rank exchanges by interference, cable length and geometry.'
  ];
  const sharedSite=(other,[x,y])=>other?.layout?.some(([a,b])=>a===x && b===y);
  function stationMap(s,other){
    // Preserve both spatial axes. Lines depict topography, not agent actions.
    return `<svg class="terrain" viewBox="0 0 490 263" role="img" aria-label="${tr('Selected stations in the simulated plateau','模拟高原上的选定站点')}">
      <g transform="translate(245,131) scale(12.4,-12.4)">
        <use href="#contours"/>
        ${s.layout.map(([x,y])=>`<circle cx="${x}" cy="${y}" class="${sharedSite(other,[x,y])?'overlap':'distinct'}" r=".235"><title>${x}, ${y} km</title></circle>`).join('')}
      </g>
      <g class="map-axis"><path d="M24 46V22l-3 6m3-6 3 6 M26 230v5h62v-5"/><text x="18" y="16">N</text><text x="26" y="225">5 km</text></g>
    </svg>`;
  }
  const metrics=(id,[a,b,c])=>({
    'volcano-array':[[tr('Interference ↓','干扰 ↓'),roundAmount(a,6)],[tr('Fiber · km','光纤 · 公里'),roundAmount(b)+' / 47'],[tr('Location factor','最大定位因子'),roundAmount(c,3)+' / 2.75']],
    'mof-adsorption-energy':[[tr('Absolute error ↓','平均绝对误差 ↓'),roundAmount(a,6)+' eV']],
    'reaction-barriers':[[tr('Absolute error ↓','平均绝对误差 ↓'),roundAmount(a,6)+' eV']],
    'brain-signal-gating':[[tr('Coverage','覆盖率'),roundAmount(a*100)+'%'],[tr('Error limit','错误率上限'),'20%']],
    'dna-barcodes':[[tr('Labels','标签数'),a],[tr('Synthesis flows','合成流数'),roundAmount(b,3)],[tr('Cross score × 1,000','交叉得分 × 1,000'),roundAmount(c,3)]],
    'insurance-risk':[[tr('Contract points','合同分'),roundAmount(b,4)],[tr('Bound bonus','下界加分'),roundAmount(c,4)]],
    'fixed-point-filters':[[tr('Valid circuits','合法电路'),a+' / 24']],
    'pxr-potency-efficacy':[[tr('Profiles matched','目标命中'),(Array.isArray(a)?a.filter(Boolean).length:'—')+' / 2'],[tr('Error check','误差检查'),b?tr('Pass','通过'):tr('Fail','未通过')]],
    'shared-carrying':[[tr('Deliveries','送达数'),Math.round(a*216)+' / 216'],[tr('Forecast error','预报误差'),roundAmount(b*100)+' cm']],
    'chromatin-contacts':[[tr('Core metric','核心指标'),roundAmount(a,5)]],
  })[id];
  function tracePlot(t,series,all,idx){
    const ns=all.map(r=>r.value).filter(Number.isFinite);
    const max=Math.max(...all.map(r=>r.v)),{grid,x,y}=chartAxes(ns,max,506);
    return `<svg class="lines trace-plot" viewBox="0 0 588 269" role="img" aria-label="${esc(series.slice(0,idx+1).map(s=>'V'+s.v+' '+num(t,s.value)).join(', '))}">
      ${grid}${Array.from({length:max},(_,i)=>`<text x="${x(i)}" y="253" text-anchor="middle">V${i+1}</text>`).join('')}
      <g class="series">${series.slice(0,idx+1).map((s,i)=>{
        if(s.value==null)return '';
        const prev=series[i-1];
        const line=prev?.value!=null&&prev.v===s.v-1?`<path d="M${x(prev.v-1)} ${y(prev.value)}L${x(s.v-1)} ${y(s.value)}" class="trace"/>`:'';
        return line+`<circle cx="${x(s.v-1)}" cy="${y(s.value)}" r="${i===idx?7:4}"/>`;
      }).join('')}</g></svg>`;
  }
  function outcomePlot(t,s){
    const tray=t.id==='shared-carrying',cols=tray?18:6,rows=tray?12:4;
    const count=tray?Math.round(s.raw[0]*216):s.raw[0];
    const dx=tray?19.4:55,dy=tray?17.25:48;
    return `<svg viewBox="0 0 490 263" class="outcome-plot" role="img" aria-label="${count} / ${cols*rows}">
      ${Array.from({length:rows*cols},(_,i)=>`<circle cx="${245+((i%cols)-(cols-1)*.5)*dx}" cy="${131+(Math.floor(i/cols)-(rows-1)*.5)*dy}" r="${tray?5.45:14.5}" class="${i<count?'done':'missing'}"/>`).join('')}
    </svg>`;
  }
  function singleOutcome(t,s){
    return `<div class="single-outcome"><div><span>${tr('Selected result','计分结果')}</span>
      <b>${num(t,s.value)} <small>/ 100</small></b></div>
      <div class="score-rule"><i style="width:${s.value}%"></i></div>
      <div aria-hidden="true"><span>0</span><span>50</span><span>100</span></div></div>`;
  }
  function submission(t,model,p,frames,all,step,side,other,dual,single){
    const i=Math.min(step,frames.length-1),s=frames[i];
    const label=p===0?word.first:word.second;
    const time=s.sec==null?tr('Time unrecorded','时间未记录'):Math.floor(s.sec/60)+':'+String(s.sec%60).padStart(2,'0');
    const details=s.value==null?[]:metrics(t.id,s.raw);
    const info=t.id==='volcano-array'&&model==='GPT'?notes[3*p+s.v-1]:null;
    const prev=frames[i-1];
    const change=prev?.value!=null&&s.value!=null?tr('Change from V','相比 V')+prev.v+'　'+diff(s.value-prev.value,decimals(t)):null;
    const heading=dual?longNames[model]:label;
    const plot=single?singleOutcome(t,s):s.layout?stationMap(s,other):
      (s.value!=null && ['shared-carrying','fixed-point-filters'].includes(t.id))?outcomePlot(t,s):
      tracePlot(t,frames,all,i);
    const series=dual?(side?'ochre':'slate'):(side?'blue':'green');
    return `<section class="run ink-${series}">
      <div class="run-name"><h3>${heading}</h3><span>${dual?label:longNames[model]}</span></div>
      <div class="run-step"><b>V${s.v}　${time}</b><span>${i<step?tr('Last available','最后一版'):s.selected?tr('Selected','计分版'):tr('Submitted','已提交')}</span>
      ${single?'':`<strong>${s.value==null?tr('Invalid','无效'):num(t,s.value)} <small>${s.value==null?'':'/ 100'}</small></strong>`}</div>
      <div class="plot-wrap">${plot}${single?'':`<button class="expand-plot" data-action="expand" data-value="${side}" aria-label="${tr('Enlarge plot','放大图示')} · ${heading}"><svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M3 8V3H8M12 3h5v5M17 12v5h-5M8 17H3v-5"/></svg></button>`}</div>
      <dl class="run-measures">${details.map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
      ${single?'':`<p class="run-interpret">${s.value==null?tr('No valid score for this version.','本版没有有效成绩。'):info??change??tr('First recorded submission.','首份有记录的交卷。')}</p>
      <div class="version-list">${frames.map((f,j)=>`<button data-action="step" data-value="${j}" aria-pressed="${i===j}">V${f.v} <span>${num(t,f.value)}${f.selected?' *':''}</span></button>`).join('')}</div>`}
    </section>`;
  }
  function compareAt(t,pair){
    if(t.id==='volcano-array'){
      const common=pair[0].layout.filter(p=>sharedSite(pair[1],p)).length;
      return tr(`${common} of 36 sites coincide. Filled dots show the ${36-common} sites unique to each layout. The limits are 47 km of fiber and a location factor of 2.75.`,`两版有 ${common} 个共同站点。实心点表示各自另选的 ${36-common} 个站点。光纤上限为 47 公里，定位因子上限为 2.75。`);
    }
    if(t.id==='shared-carrying'||t.id==='fixed-point-filters'){
      return t.id==='shared-carrying'?tr('Filled dots count successful deliveries out of 216, grouped by outcome.','实心点表示 216 次运送中成功送达的数量，按结果分组。'):tr('Filled dots count valid circuits out of 24, grouped by outcome.','实心点表示 24 个电路中通过合法性检查的数量，按结果分组。');
    }
    return '';
  }
  function pairState(){
    const t=findTask(), model=read('model',models,'GPT');
    const other=read('compare',models.filter(m=>m!==model),'');
    const phase=read('phase',[0,1],1);
    const rounds=other?[phase,phase]:[0,1];
    const names=[model,other||model];
    const tracks=names.map((m,i)=>replays[t.id][m][rounds[i]]);
    const count=Math.max(...tracks.map(a=>a.length));
    const step=read('step',Array.from({length:count},(_,i)=>i),0);
    return {t,model,other,phase,rounds,names,tracks,count,step};
  }
  function replay(){
    const {t,model,other,phase,rounds,names,tracks,count,step}=pairState();
    const paired=tracks.map(a=>a[Math.min(a.length-1,step)]);
    const compare=count>1?compareAt(t,paired):'';
    const panel=read('panel',['both','left','right'],'both');
    const keys=tracks.map((a,i)=>longNames[names[i]]+' · V'+paired[i].v+' · '+num(t,paired[i].value));
    return `<div class="replay-select">${taskSelector(t)}
      ${fieldSelect(word.model,'model',models.map(m=>[m,longNames[m]]),model)}
      ${fieldSelect(tr('Compare with','对照对象'),'compare',[['',tr('Both rounds','比较两轮')],...models.filter(m=>m!==model).map(m=>[m,longNames[m]])],other)}
      ${other?buttons(word.round,'phase',[[0,word.first],[1,word.second]],phase):''}
    </div>
    <div class="replay-intro"><div><h2>${esc(t.title)}</h2><p>${esc(t.summary)}</p></div>
    <div class="study-links">${link('tasks/'+t.id+'/',tr('Read task','完整题面'))}${link('leaderboard/?view=tasks&task='+t.id,tr('All scores','全部成绩'))}</div></div>
    ${count<=1?`<p class="single-note">${tr('Each run has one recorded submission.','两侧各有一次交卷，直接对照最终结果。')}</p>`:`<div class="transport"><button data-action="play" aria-label="${timer?tr('Pause','暂停'):tr('Play','播放')}">
      <svg viewBox="0 0 20 20" aria-hidden="true"><path d="${timer?'M5 4h3v12H5zm7 0h3v12h-3z':'M6 3 17 10 6 17Z'}"/></svg>
      ${timer?tr('Pause','暂停'):tr('Play','播放')}</button>
      <div class="scrub" style="--steps:${count}" role="group" aria-label="${tr('Submission versions','交卷版本')}">${Array.from({length:count},(_,i)=>`<button data-action="step" data-value="${i}" aria-pressed="${step===i}"><span>${tr('Submission','第')} ${i+1}${zh?' 版':''}</span></button>`).join('')}</div>
      ${buttons(tr('Playback speed','速度'),'speed',[[1,'1×'],[2,'2×']],read('speed',[1,2],1))}
    </div>`}
    <p role="status" class="visually-hidden">${keys.join(' / ')}</p>
    <div class="mobile-lens">${buttons(tr('View submissions','查看交卷'),'panel',[['both',tr('Both','并排')],['left',other?model:word.first],['right',other?other:word.second]],panel)}</div>
    <div data-panel="${panel}" class="comparison ${other?'two-models':''}">${tracks.map((frames,i)=>submission(t,names[i],rounds[i],frames,tracks.flat(),step,i,paired[1-i],Boolean(other),count<=1)).join('')}</div>
    ${compare?`<p class="plot-note">${compare}</p>`:''}
    <p class="smallprint">${count<=1?tr('Times are minutes and seconds since the start of each run.','用时以分、秒表示。'):tr('* Selected version. Times are minutes and seconds since each round began. Playback aligns submission order, not elapsed time. A shorter run stays on its last recorded version.','* 为最终计分版。用时以每轮开始为起点，按分、秒显示。按交卷顺序同步，较短的一侧会停在最后一版。')} ${source(t)} · ${unit(t)}.</p>
    ${t.id==='fixed-point-filters'?`<p class="smallprint">${tr('Archived versions were rescored without changing the selection. Qwen’s original first-round V1 was retained, and Gemini’s interrupted first round used the archived V3. In both cases V2 scores higher under the revised rule.','滤波器旧卷重新计分，沿用原选卷。Qwen 首轮保留 V1，Gemini 首轮中断后采用留存的 V3。新规则下两场均为 V2 得分更高。')}</p>`:''}
    ${t.id==='volcano-array'?`<p class="smallprint">${tr('Contours interpolate simulated terrain. The dots show the 36 submitted sites. GPT method descriptions summarize the submitted reports.','等高线根据模拟地形插值，圆点表示每版选出的 36 个站点。GPT 的方法说明摘述自交卷报告。')}</p>`:''}
    <div class="research-notes"><div><h3>${esc(t.evidence[0])}</h3><p>${esc(t.evidence[1])}</p></div><div><h3>${tr('Reference','参照依据')}</h3><p>${esc(t.evidence[2])}</p></div></div>`;
  }

  function render(){
    const previous=view.contains(document.activeElement)?document.activeElement:null;
    const focusKey=previous?.dataset.action, val=previous?.dataset.value;
    const mode=selectView();
    const team=!isReplays&&mode==='swarm';
    root.querySelector('.study-heading p').innerHTML=team?
      (revised()?tr('Team study · Rescored','协作实验 · 重评')+'　<time datetime="2026-12-22">2026.12.22</time>':
      tr('Team study','协作实验')+'　<time datetime="2026-12-21">2026.12.21</time>'):
      tr('Main experiment','主实验记录')+`　<time datetime="${results.stamp}">${results.date.replaceAll('-','.')} · ${results.stamp.slice(11,16)} HKT</time>`;
    view.innerHTML=isReplays?replay():navigation(mode)+({overview,tasks,swarm:swarmView})[mode]();
    if(isReplays&&focusKey)focusAction(focusKey,val);
    if(isReplays&&previous?.dataset.control)view.querySelector('[data-control="'+previous.dataset.control+'"]')?.focus({preventScroll:true});
  }
  function stop(){clearInterval(timer);timer=null}
  function advance(){
    const {step,count}=pairState();
    if(step+2>=count)stop();
    change('step',step+1,false,true);
  }
  function play(){
    if(timer){stop();render();return}
    const {count,step}=pairState();
    if(count<2)return;
    if(step===count-1)change('step',0,false);
    timer=setInterval(advance,3500/read('speed',[1,2],1));render();
  }
  function change(key,value,push,automatic=false,highlight=null){
    const q=query();
    const resume=key==='speed'&&Boolean(timer);
    if(!automatic)stop();
    if(['model','compare','task','phase'].includes(key))q.delete('step');
    if(['model','compare','task'].includes(key))q.delete('panel');
    if(['task','view','size'].includes(key))q.delete('agent');
    if(key==='view'){q.delete('scale');q.delete('sort');q.delete('metric');q.delete('size');q.delete('measure')}
    if(key==='task'){
      if(highlight)q.set('highlight',highlight);else q.delete('highlight');
      if(!useRaw(findTask()) || value!==findTask().id)q.delete('measure');
    }
    if(key==='model'&&q.get('compare')===value)q.delete('compare');
    q.set(key,value);
    if(window.afePreviewAddress)window.afePreviewAddress.setSearch('?'+q,push,'');
    else history[push?'pushState':'replaceState'](null,'','?'+q);
    if(resume)timer=setInterval(advance,3500/Number(value));
    window.dispatchEvent(new Event('afe:addresschange'));
    render();
  }
  function focusAction(key,value){
    const actions=[...view.querySelectorAll('button[data-action],a[data-action]')];
    actions.find(b=>b.dataset.action===key && (value===undefined||value===b.dataset.value))?.focus({preventScroll:true});
  }
  view.addEventListener('keydown',event=>{
    const key=event.key;
    if(!event.target.matches('.member-point')||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(key))return;
    const points=Array.from(view.querySelectorAll('.member-point'));
    const size=points.length/3, i=points.indexOf(event.target);
    const row=Math.floor(i/size);
    const to={ArrowLeft:i-1,ArrowRight:i+1,ArrowUp:i-size,ArrowDown:i+size,Home:row*size,End:(row+1)*size-1}[key];
    event.preventDefault();
    if(points[to]){points[to].click();view.querySelector('.member-point[aria-pressed="true"]').scrollIntoView({block:'nearest'})}
  });
  view.addEventListener('change',event=>{
    const key=event.target.dataset.control;
    if(!key)return;
    change(key,event.target.value,false);
    view.querySelector('[data-control="'+key+'"]')?.focus({preventScroll:true});
  });
  view.addEventListener('click',e=>{
    const btn=e.target.closest('[data-action]');
    if(!btn||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    e.preventDefault();
    const {action:key,value}=btn.dataset;
    const goTop=key==='sample'||btn.closest('.next-study');
    if(key==='expand'){
      if(timer){stop();render()}
      const run=view.querySelectorAll('.run')[Number(value)];
      const modal=document.createElement('dialog');
      modal.className='plot-dialog '+run.classList[1];
      const heading=run.querySelector('.run-name h3').textContent, details=run.querySelector('.run-step b').textContent;
      modal.setAttribute('aria-label',heading);
      modal.innerHTML=`<header><strong>${esc(heading)} · ${esc(details)}</strong>
        <button type="button" autofocus>${tr('Close','关闭')} ×</button></header>${run.querySelector('.plot-wrap>svg').outerHTML}
        <p>${esc(view.querySelector('.plot-note')?.textContent||'')}</p>`;
      view.append(modal);
      modal.addEventListener('click',e=>{if(e.target===modal||e.target.closest('button'))modal.close()});
      modal.addEventListener('close',()=>{modal.remove();focusAction('expand',value)});
      modal.showModal();return;
    }
    if(key==='play')play();
    else change(key==='sample'?'task':key,value,key==='view'||key==='task',false,btn.dataset.model);
    if(key==='agent'&&e.detail&&matchMedia('(max-width:880px)').matches){
      focusAction(key,value);
      view.querySelector('#agent-report')?.scrollIntoView({block:'nearest'});
    }else if(key==='task'){
      view.querySelector('#selected-task')?.scrollIntoView({block:'start'});
      view.querySelector('#selected-task a')?.focus({preventScroll:true});
    }else if(goTop){root.scrollIntoView({block:'start'});view.querySelector('select')?.focus({preventScroll:true})}
    else focusAction(key,value);
  });
  window.addEventListener('popstate',()=>{stop();render()});
  window.addEventListener('pagehide',stop);
  render();
})();
