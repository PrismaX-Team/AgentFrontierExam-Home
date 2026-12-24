import {test} from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import {mkdtemp,writeFile,readFile,rm,symlink} from 'node:fs/promises';
import tasks from '../src/data/tasks.json' with {type:'json'};
import {reportRankings} from '../src/data/report-rankings.mjs';
import results from '../src/data/results.json' with {type:'json'};
import swarm from '../src/data/swarm.json' with {type:'json'};
import replays from '../src/data/replays.json' with {type:'json'};
import {checkPublication,released} from '../src/data/publication.mjs';
import {readSnapshot,directory} from '../scripts/lib/snapshot.mjs';
import {importSnapshot} from '../scripts/import-tasks.mjs';
import {build,project} from '../scripts/build.mjs';
import {researchHeader, researchNote} from '../src/views/research-note.mjs';
import {researchPost} from '../src/data/blog.mjs';
import {illustrations} from '../scripts/lib/plates.mjs';

const source=[tasks,results,swarm,replays];
const reject=mutate=>{
  const trial=structuredClone(source);
  mutate(...trial);
  assert.throws(()=>checkPublication(...trial));
};
const closed=rows=>rows.find(t=>t.access==='brief');

test('all open tasks have both rounds for each model with the correct selected version',()=>{
  checkPublication(...source);
  assert.equal(tasks.length,34);
  assert.equal(released.length,10);
  assert.equal(new Set(tasks.map(t=>t.domain)).size,10);
  assert.deepEqual(Object.keys(results.public).sort(),released.slice().sort());
  assert.equal(Object.values(replays).flatMap(r=>Object.values(r)).flat().length,140);
  assert.equal(results.board.reduce((n,row)=>n+row.valid,0),results.counts.valid);
});
test('the AFE report cohort drives the directory, comparisons and rankings',()=>{
  assert.equal(tasks.some(t=>t.id==='assisted-lifting'),false);
  assert.equal(tasks.find(t=>t.id==='shared-carrying').access,'open');
  const counts=Object.groupBy(tasks,t=>t.domain);
  assert.deepEqual(Object.fromEntries(Object.entries(counts).map(([field,rows])=>[field,rows.length])),{
    'Life sciences':7, Chemistry:6, 'Energy and electrical engineering':5, 'Materials science':5,
    Physics:3, Medicine:2, Mathematics:2, 'Information and computing sciences':2,
    Neuroscience:1, 'Astronomy and space science':1,
  });
  assert.deepEqual([results.common.length,results.extended.length],[16,27]);
  assert.deepEqual(results.counts,{valid:448,invalid:23,zero:5,met:0});
  const {total,up,tie,down}=results.pairs;
  assert.deepEqual([total,up,tie,down],[214,166,8,40]);
  for(const [round,score,rank] of [['first',12.26,2.18],['second',19.88,3.12]]){
    const rows=Object.values(reportRankings).map(model=>model[round]);
    assert.equal(Number((rows.reduce((s,row)=>s+row.score,0)/rows.length).toFixed(2)),score);
    assert.equal(reportRankings.GPT[round].rank,rank);
  }
});

test('closed briefs cannot receive an instruction, experimental details, URL or extra field',()=>{
  reject(records=>closed(records).documents=[]);
  reject(records=>closed(records).zh.package='test');
  reject(records=>closed(records).access='open');
  reject(records=>closed(records).summary='https://example.invalid/solution');
  reject((records,r)=>r.public[closed(records).id]=r.public['volcano-array']);
  reject((records,r,s)=>s[closed(records).id]={});
  reject((records,r,s,t)=>t[closed(records).id]={});
  reject((records,r)=>r.closed={});
});
test('hidden artifacts and malformed links cannot enter through approved tasks',()=>{
  reject(records=>records.find(t=>t.access==='open').documents[0].path='../test.txt');
  reject(records=>records.find(t=>t.access==='open').documents.push({}));
  reject((t,r)=>r.public['volcano-array'].scores[0][0].location='internal');
  reject((t,r,s,runs)=>runs['volcano-array'].GPT[1][0].notes='internal');
  reject((t,r,s,runs)=>runs['shared-carrying'].GPT[0][0].raw[0]='text');
  reject((t,r,s,runs)=>runs['volcano-array'].GPT[1][0].layout.pop());
});
test('unavailable or invalid positions stay distinct from a measured zero',()=>{
  const rows=Object.values(replays).flatMap(r=>Object.values(r)).flat(2);
  assert.ok(rows.some(r=>r.value===null));
  assert.ok(rows.some(r=>r.value===0));
  assert.ok(rows.some(r=>r.sec===null&&r.value!=null));
  const empty=swarm['chromatin-contacts'].groups.live16;
  assert.equal(empty.valid,0);
  assert.equal(empty.best,null);
  assert.equal(empty.median,null);
  reject((t,r,s)=>s['chromatin-contacts'].groups.live16.best=0);
});
test('reused independent cohorts contribute only 16 runs per task to the team experiment',()=>{
  const groups=Object.values(swarm).flatMap(t=>Object.entries(t.groups))
    .filter(([key])=>!key.startsWith('first')||key==='first16');
  assert.equal(groups.reduce((n,[key])=>n+Number(key.match(/\d+$/)[0]),0),760);
  assert.equal(groups.reduce((n,[,g])=>n+g.valid,0),730);
});
test('grade and replay share the exact selected version and metric',()=>{
  reject((t,r)=>r.public['volcano-array'].scores[0][0].value+=.001);
  reject((t,r,s,frames)=>frames['volcano-array'].GPT[0][0].selected=true);
  reject((t,r,s,frames)=>frames['shared-carrying'].GPT[0][0].v=4);
  reject((t,r,s,frames)=>delete frames['shared-carrying'].GPT);
  reject((t,r)=>r.complete.reverse());
  reject((t,r)=>r.board[0].up++);
  reject((t,r)=>r.pairs.total++);
});
test('longitudinal comparison covers each comparison set',()=>{
  const sums=rows=>rows.reduce((n,r)=>n+r.up+r.tie+r.down,0);
  assert.equal(sums(results.board),results.common.length*7);
  assert.equal(sums(results.complete),results.extended.length*7);
  assert.equal(illustrations().size,4);
});
test('both editions distinguish personal gains from new records in the 34-task report',()=>{
  const best=91, ownOnly=75, pairs=214;
  for(const lang of ['en','zh']){
    const header=researchHeader(lang,researchPost[lang]);
    const article=researchNote(lang);
    for (const n of [best,best+ownOnly,pairs]) assert.ok(article.includes(String(n)));
    for (const n of [best,best+ownOnly]) assert.ok(article.includes((n*100/pairs).toFixed(1)+'%'));
    assert.match(header,/34/);
    assert.match(header,/27/);

    assert.ok(!/undefined|NaN|35 tasks|35 道/.test(article+header));
    for(const [model,round] of [['GPT',0],['GPT',1]]){
      const bestRun=replays['volcano-array'][model][round].find(run=>run.selected);
      assert.ok(article.includes(bestRun.raw[0].toFixed(6)));
    }
  }
});
test('both languages show the original report panels at their native proportions',async ()=>{
  const panels=['1','2','3','4b','4c','4d','5a','5d','8a','8b','9a','9b','10a','10b'];
  for(const lang of ['en','zh']){
    const html=researchHeader(lang,researchPost[lang])+researchNote(lang);
    const figures=[...html.matchAll(/<figure class="report-figure" id="fig-([^"]+)">\s*<a href="([^"]+)" data-report-figure[^>]*>\s*<img src="([^"]+)" width="(\d+)" height="(\d+)" alt="([^"]+)"/g)];
    assert.deepEqual(figures.map(([,id])=>id),panels);
    assert.equal((html.match(/<figure\b/g) || []).length, panels.length);
    assert.doesNotMatch(html, /site-comparison|note-map/);
    for(const [,id,link,src,width,height,alt] of figures){
      assert.equal(src,link);
      const png=await readFile(path.join(project,'src',src));
      assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[+width,+height],id);
      assert.equal(/\p{Script=Han}/u.test(alt),lang==='zh');
    }
  }
});
test('a rejected source cannot partially overwrite a reviewed export',async t=>{
  const root=await mkdtemp(path.join(project,'.task-import-test-'));
  t.after(()=>rm(root,{force:true,recursive:true}));
  const fixture=path.join(root,'source'),destination=path.join(root,'copy');
  const imported=await importSnapshot(directory,{destination:fixture});
  assert.equal(imported.length,4);
  assert.equal((await importSnapshot(fixture,{destination})).length,4);
  assert.deepEqual(await importSnapshot(fixture,{destination}),[]);
  const prior=await readFile(path.join(destination,'tasks.json'),'utf8');
  await writeFile(path.join(fixture,'tasks.json'),prior+' ');
  await writeFile(path.join(fixture,'replays.json'),'{}');
  await assert.rejects(()=>importSnapshot(fixture,{destination}));
  assert.equal(await readFile(path.join(destination,'tasks.json'),'utf8'),prior);
  await rm(path.join(fixture,'replays.json'));
  await symlink(path.join(directory,'replays.json'),path.join(fixture,'replays.json'));
  await assert.rejects(()=>readSnapshot(fixture), /regular file/);
  await assert.rejects(()=>build({source:fixture}),/Legacy/);
});

test('team archive and rescoring preserve 760 positions and the same 1915 submissions',()=>{
  const records=Object.values(swarm).flatMap(x=>Object.values(x.runs)).flat();
  assert.equal(records.length,760);
  assert.equal(records.filter(x=>x.pick!==null).length,730);
  assert.equal(records.flatMap(x=>x.values).length,1915);
  assert.equal(records.flatMap(x=>x.adjusted).filter(Number.isFinite).length,1827);
  assert.equal(records.filter(x=>x.reviewed).length,58);
  assert.equal(records.filter(x=>x.paused).length,114);
  assert.equal(records.filter(x=>x.pick!==x.chosen).length,48);
  assert.equal(swarm['shared-carrying'].runs.first16[6].memory,16);
  reject((_,r,s)=>s['volcano-array'].runs.live8[0].messages=[]);
  reject((_,r,s)=>s['volcano-array'].runs.live8[0].activity=['agent',2,3]);
  reject((_,r,s)=>s['shared-carrying'].groups.first8.revised.best=100);
  reject((_,r,s)=>s['shared-carrying'].runs.first16[2].adjusted[0]=0);
  reject((_,r,s)=>s['brain-signal-gating'].runs.static4.pop());
});
