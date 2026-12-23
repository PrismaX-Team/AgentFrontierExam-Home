import assert from 'node:assert/strict';
import {scientificFields,scientificWorkflows} from './taxonomy.mjs';

// Changes to this release set should be reviewed together with the accompanying
// instructions, illustrations, result summaries and submission replays.
export const released = [
  'mof-adsorption-energy','reaction-barriers','brain-signal-gating','dna-barcodes',
  'volcano-array','pxr-potency-efficacy','insurance-risk','fixed-point-filters',
  'shared-carrying','chromatin-contacts'
];
const names = ['DeepSeek','Claude','Kimi','Qwen','Gemini','MiniMax','GPT'];
const hasOnly=(item,keys)=>assert.deepEqual(Object.keys(item).sort(),[...keys].sort(),'Unexpected public fields');
const sameSet=(a,b)=>assert.deepEqual([...a].sort(),[...b].sort(),'Unexpected disclosure scope');
const point=n=>Number.isFinite(n)&&n>=0&&n<=100;
const count=n=>Number.isSafeInteger(n)&&n>=0;
const compactText=(value,max=450)=>{
  assert.ok(typeof value==='string' && value.trim() && value.length<=max && !/[<>\n\r]|https?:\/\//.test(value),'Expected a short plain-text brief');
};
function checkTask(task) {
  const open=released.includes(task.id);
  assert.equal(task.access,open?'open':'brief','Unexpected access');
  const fields=['id','title','summary','domain','workflow','access','zh'];
  hasOnly(task,open?[...fields,'documents','packageVersion']:fields);
  hasOnly(task.zh,['title','summary']);
  for(const version of [task,task.zh]){
    compactText(version.title,145);
    compactText(version.summary);
  }
  assert.ok(/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(task.id));
  assert.ok(scientificFields.includes(task.domain)&&scientificWorkflows.includes(task.workflow),'Unknown classification');
  if(!open)return;
  assert.match(task.packageVersion,/^[\w.+-]{1,88}$/);
  assert.equal(task.documents?.length,1);
  const [doc]=task.documents;
  hasOnly(doc,['path','format','language','content']);
  assert.equal(doc.path,'instruction.md');
  assert.ok(doc.format==='markdown'&&['zh','en'].includes(doc.language)&&doc.content?.trim(),'Invalid source instructions');
}

function checkMetrics(task,record){
  const raw=record.raw;
  assert.ok(Array.isArray(raw));
  if(record.value===null){assert.equal(raw.length,0);return}
  const lengths={'volcano-array':3,'dna-barcodes':3,'insurance-risk':3,'pxr-potency-efficacy':2,'shared-carrying':2};
  assert.equal(raw.length,lengths[task]??1);
  if(task==='pxr-potency-efficacy'){
    assert.ok(Array.isArray(raw[0])&&raw[0].length===2&&raw[0].every(v=>typeof v==='boolean')&&typeof raw[1]==='boolean');
  }else assert.ok(raw.every(Number.isFinite), 'Unexpected raw measurement');
}

function checkReplays(task,table,traces){
  hasOnly(traces,names);
  assert.equal(table.length,names.length);
  names.forEach((model,j)=>{
    const rounds=traces[model];
    assert.equal(rounds.length,2);
    assert.equal(table[j].length,2);
    rounds.forEach((frames,round)=>{
      const reported=table[j][round];
      hasOnly(reported,['value','raw','v']);
      assert.ok(point(reported.value));
      assert.ok(frames.length>=1&&frames.length<=3);
      frames.forEach((r,i)=>{
        const fields=['v','sec','value','raw','selected'];
        if(Object.hasOwn(r,'regraded')){
          assert.equal(r.regraded,true);
          fields.push('regraded');
        }
        if(task==='volcano-array'){
          fields.push('layout');
          assert.equal(r.layout?.length,36);
          assert.ok(r.layout.every(p=>Array.isArray(p)&&p.length===2&&p.every(v=>Number.isFinite(v)&&Math.abs(v)<=10)));
          assert.equal(new Set(r.layout.map(p=>p.join(','))).size,36);
        }
        hasOnly(r,fields);
        assert.ok(count(r.v)&&r.v>=1&&r.v<=3&&(!i||frames[i-1].v<r.v));
        assert.ok(r.sec===null||count(r.sec));
        assert.ok((point(r.value)||r.value===null)&&typeof r.selected==='boolean');
        checkMetrics(task,r);
      });
      const chosen=frames.filter(r=>r.selected);
      assert.equal(chosen.length,1);
      const {v,raw,value}=chosen[0];
      assert.deepEqual({v,raw,value},reported,'Selected version differs from the reported score');
      // Legacy filter runs keep the archived version decision through rescoring.
      if(task!=='fixed-point-filters')assert.ok(frames.every(r=>r.value===null||r.value<=value+1e-10),
        `Higher version in ${task} ${model}, round ${round+1}`);
    });
  });
}

function checkTeam(team,revised){
  hasOnly(team,['unit','earlier','minutes','memory','online','groups','runs']);
  assert.ok(['eV','pts'].includes(team.unit)&&count(team.minutes)&&count(team.memory));
  assert.ok(typeof team.online==='boolean'&&typeof team.earlier==='boolean');
  const settings=['first','static','live'],sizes=[2,4,8,16];
  hasOnly(team.groups,settings.flatMap(mode=>sizes.map(n=>mode+n)));
  // Each identifier below is an ordinal within a group. There are no private
  // run identifiers, messages, agent names or file links in this data.
  hasOnly(team.runs,['first16',...settings.slice(1).flatMap(mode=>sizes.map(n=>mode+n))]);
  for(const mode of settings)for(const n of sizes){
    const group=team.groups[mode+n];
    const groupKeys=['best','median','valid','submitted','paused'];
    if(revised){groupKeys.push('revised');hasOnly(group.revised,['best','median'])}
    hasOnly(group,groupKeys);
    const agents=mode==='first'?team.runs.first16.slice(0,n):team.runs[mode+n];
    assert.equal(agents.length,n);
    for(const agent of agents){
      hasOnly(agent,['values','memory','pick',...(revised?['adjusted','chosen','paused','reviewed','activity']:[])]);
      assert.ok([4,8,16,32].includes(agent.memory)&&agent.memory>=team.memory);
      assert.ok(Array.isArray(agent.values)&&agent.values.length>=1&&agent.values.length<=3);
      if(revised){
        assert.equal(typeof agent.paused,'boolean');
        assert.equal(typeof agent.reviewed,'boolean');
        assert.equal(agent.activity.length,{first:0,static:2,live:3}[mode]);
        assert.ok(agent.activity.every(count));
        assert.equal(agent.adjusted.length,agent.values.length);
        agent.values.forEach((x,i)=>assert.equal(x===null,agent.adjusted[i]===null));
      }
    }
    assert.equal(agents.reduce((n,x)=>n+x.values.length,0),group.submitted);
    for(const adjusted of (revised?[false,true]:[false])){
      const best=team.unit==='eV'&&!adjusted?Math.min:Math.max;
      const values=[];
      for(const member of agents){
        const scores=adjusted?member.adjusted:member.values;
        const pick=adjusted?member.chosen:member.pick;
        assert.ok(scores.every(x=>x===null||point(x)));
        const valid=scores.filter(Number.isFinite);
        if(!valid.length){assert.equal(pick,null);continue}
        assert.ok(Number.isInteger(pick)&&pick>=1&&pick<=scores.length);
        assert.equal(best(...valid),scores[pick-1]);
        values.push(scores[pick-1]);
      }
      values.sort((a,b)=>a-b);
      const nValid=values.length;
      const reading=adjusted?group.revised:group;
      assert.equal(group.valid,nValid);
      assert.equal(reading.best,nValid?best(...values):null);
      assert.equal(reading.median,nValid?(values[(nValid-1)>>1]+values[nValid>>1])/2:null);
    }
    assert.ok(count(group.valid)&&group.valid<=n&&count(group.submitted)&&group.submitted<=3*n);
    assert.equal(typeof group.paused,'boolean');
    if(group.valid===0)assert.ok(group.best===null&&group.median===null);
    else {
      assert.ok(Number.isFinite(group.best)&&Number.isFinite(group.median));
      assert.ok(team.unit==='eV'?group.best<=group.median:group.best>=group.median);
    }
  }
}

export function checkPublication(tasks, results, swarm, replays) {
  assert.equal(tasks.length,35,'This edition has 35 tasks');
  assert.equal(new Set(tasks.map(t=>t.id)).size,tasks.length,'Duplicate task');
  sameSet(tasks.filter(t=>t.access==='open').map(t=>t.id),released);
  for(const item of [tasks,results,swarm,replays]){
    assert.ok(!/\/mnt\/|\/root\/|\.internal\b|localhost|\/tests\/|(?:task|ver)-[a-f\d]{16}|[\w.+-]+@[\w.-]+\.\w+/i.test(JSON.stringify(item)),'Private material is not permitted in the website snapshot');
  }
  tasks.forEach(checkTask);
  hasOnly(results,['date','stamp','counts','common','extended','board','complete','pairs','public']);
  assert.match(results.stamp,/^\d{4}-\d\d-\d\dT\d\d:\d\d\+08:00$/);
  assert.equal(results.date,results.stamp.slice(0,10));
  hasOnly(results.counts,['valid','invalid','zero','met']);
  const {valid,invalid,zero,met}=results.counts;
  assert.ok(Object.values(results.counts).every(count)&&met<=valid);
  assert.equal(valid+invalid+zero,tasks.length*names.length*2);
  const pairs=results.pairs;
  hasOnly(pairs,['total','first','second','up','down','tie']);
  assert.ok([pairs.up,pairs.down,pairs.tie,pairs.total].every(count)&&point(pairs.first)&&point(pairs.second));
  assert.equal(pairs.up+pairs.down+pairs.tie,pairs.total);
  assert.ok(pairs.total*2<=valid&&pairs.total>=results.extended.length*names.length);
  assert.ok(results.common.every(k=>results.extended.includes(k)));
  assert.equal(results.board.reduce((n,r)=>n+r.valid,0),valid);
  for(const [ids,rows] of [[results.common,results.board],[results.extended,results.complete]]){
    assert.equal(ids.length,new Set(ids).size);
    assert.ok(ids.every(k=>tasks.some(t=>t.id===k)));
    assert.deepEqual(rows.map(row=>row.model),names,'Unexpected model order');
    for(const r of rows){
      const fields=['model','first','second','change','median','up','tie','down'];
      if(rows===results.board){
        fields.push('valid');
        assert.ok(count(r.valid)&&r.valid<=tasks.length*2);
      }
      hasOnly(r,fields);
      assert.ok(point(r.first)&&point(r.second)&&Number.isFinite(r.median));
      assert.ok([r.up,r.tie,r.down].every(count)&&Number.isFinite(r.change));
      assert.ok(Math.abs(r.first+r.change-r.second)<1e-8);
      assert.equal(r.up+r.tie+r.down,ids.length);
    }
  }
  for(const data of [results.public,swarm,replays])hasOnly(data,released);
  const revised=Object.hasOwn(swarm[released[0]].groups.first16,'revised');
  for(const task of released){
    const table=results.public[task];
    hasOnly(table,['unit','common','kind','scores']);
    assert.equal(table.unit,'pts');
    assert.ok(['mapped','revised','rescore','current'].includes(table.kind));
    assert.equal(table.common,results.common.includes(task));
    assert.ok(results.extended.includes(task));
    checkTeam(swarm[task],revised);
    checkReplays(task,table.scores,replays[task]);
  }
}
