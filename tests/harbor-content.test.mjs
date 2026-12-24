import {test} from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {mkdtemp,mkdir,writeFile,readFile,symlink,rm} from 'node:fs/promises';
import {parseSelection,readHarborPackage,readCollection} from '../scripts/lib/harbor-reader.mjs';
import {taskDocuments,renderTaskMarkdown} from '../src/views/task-content.mjs';
import {collectionCounts} from '../src/views/field-explorer.mjs';
import {homePage} from '../src/views/home.mjs';

// Historical reader regression checks only use synthetic fixtures. This
// helper cannot target the live snapshot or import any real task library.
async function importTasks(source,{destination}){
 assert.equal(path.dirname(destination),source);
 const {tasks,packages}=await readCollection(source);
 const data=JSON.stringify(tasks);
 const changed=data!==await readFile(destination,'utf8').catch(()=>null);
 if(changed)await writeFile(destination,data);
 return {tasks,packages,changed};
}

const project=fileURLToPath(new URL('../',import.meta.url));
const header='题包\t主领域\t主要科学流程\t归档相对路径';
const row=key=>({'题包':key,'主领域':'化学','主要科学流程':'性质与结局预测','归档相对路径':'original/'+key});
const inventory=keys=>header+'\n'+keys.map(key=>[key,'化学','性质与结局预测','original/'+key].join('\t')).join('\n')+'\n';
const config=`schema_version = "1.4"
[task]
name = "afe/example"
version = "1.2.0"
authors = [{name="Scientific team",email="private@example.invalid"}]
[metadata.afe]
level = "L1"
domains = ["生命"]
[metadata.internal]
secret = "NEVER_PUBLISH_THIS"
[agent]
timeout_sec = 1500
[environment]
cpus = 2
memory_mb = 4096
[verifier]
command = "NEVER_EXECUTE_THIS"
`;
async function file(root,relative,content) {
 const full=path.join(root,relative);await mkdir(path.dirname(full),{recursive:true});await writeFile(full,content);
}
async function fixture(t) {
 const root=await mkdtemp(path.join(project,'.task-import-test-'));
 t.after(()=>rm(root,{recursive:true,force:true}));
 return root;
}
async function packageFiles(root,relative,description='# A scientific task\n\nPredict a measured outcome.\n') {
 await file(root,relative+'/task.toml',config);
 await file(root,relative+'/instruction.md',description);
}

test('the selected manifest and scored classification views control membership and package version',async t=>{
 const root=await fixture(t);
 await packageFiles(root,'original/one','# Original\n\nAn older objective.\n');
 await packageFiles(root,'scored/one','# Scored task\n\nThe current objective.\n');
 await packageFiles(root,'original/unselected','# Hidden task\n\nNot selected.\n');
 await file(root,'逐题分类.tsv',inventory(['one']));
 for(const view of ['by_domain/化学','by_scientific_workflow/性质与结局预测']) {
  await mkdir(path.join(root,view),{recursive:true});
  await symlink('../../scored/one',path.join(root,view,'one'));
 }
 const presentation={one:{id:'stable-one',title:'Readable title',titleZh:'展示标题',sourceHeading:'Scored task'}};
 const first=await readCollection(root,{presentation});
 assert.equal(first.tasks.length,1);
 assert.match(first.tasks[0].documents[0].content,/current objective/);
 assert.equal(first.tasks[0].domain,'Chemistry'); // the selected classification overrides stale package tags
 assert.equal(first.tasks[0].packageVersion,'1.2.0');
 assert.equal(first.packages[0].path,'scored/one');
 assert.deepEqual(first,await readCollection(root,{presentation}));
 assert.equal(first.tasks[0].title,'Readable title');
 await file(root,'scored/one/instruction.md','# Scored task\n\nA revised acceptance condition.\n');
 assert.match((await readCollection(root)).tasks[0].documents[0].content,/revised acceptance/);
 await file(root,'scored/one/instruction.md','# A renamed scientific task\n\nA revised objective.\n');
 const renamed=(await readCollection(root,{presentation})).tasks[0];
 assert.equal(renamed.id,'stable-one');
 assert.equal(renamed.title,'A renamed scientific task');
 assert.equal(renamed.zh.title,'A renamed scientific task');
 await rm(path.join(root,'by_scientific_workflow/性质与结局预测/one'));
 await symlink('../../original/one',path.join(root,'by_scientific_workflow/性质与结局预测/one'));
 await assert.rejects(readCollection(root),/different versions/);
});

test('Drug tasks import as Medicine without changing their selected version or unrelated classifications',async t=>{
 const root=await fixture(t),destination=path.join(root,'snapshot.json');
 const selected='scored_versions/drug_lk_hard/p1-progress-v1/tasks/one';
 await packageFiles(root,'original/one','# Original task\n\nAn older objective.\n');
 await packageFiles(root,selected,'# Selected Drug task\n\nThe current objective.\n');
 await packageFiles(root,'original/two');
 const manifest=inventory(['one','two']);
 await file(root,'逐题分类.tsv',manifest);
 for(const view of ['by_domain/化学','by_scientific_workflow/性质与结局预测']) {
  await mkdir(path.join(root,view),{recursive:true});
  await symlink('../../'+selected,path.join(root,view,'one'));
 }
 const result=await importTasks(root,{destination});
 assert.equal(result.tasks.find(task=>task.archiveKey==='one').domain,'Medicine');
 assert.match(result.tasks.find(task=>task.archiveKey==='one').documents[0].content,/current objective/);
 assert.equal(result.packages.find(task=>task.key==='one').path,selected);
 assert.equal(result.tasks.find(task=>task.archiveKey==='two').domain,'Chemistry');
 assert.equal(await readFile(path.join(root,'逐题分类.tsv'),'utf8'),manifest);
 assert.equal((await importTasks(root,{destination})).changed,false);
});

test('public task instructions, contracts and all subquestions survive; implementation and answers do not',async t=>{
 const root=await fixture(t);
 await packageFiles(root,'.');
 const questions={topics:{topic:'A scientific topic'},items:Array.from({length:12},(_,i)=>({id:`item_${i+1}`,payload:{target:i},allowed_choices:['A','B']}))};
 await file(root,'environment/input/items.json',JSON.stringify(questions));
 await file(root,'environment/input/README.md','# Data layout\n\nEvery column is described here.\n');
 await file(root,'environment/data/contract.json','{"maximum_RMSE":[1.1,0.7],"threshold":null}');
 await file(root,'environment/data/training.json','[{"training":"NEVER_PUBLISH_THIS"}]');
 await file(root,'environment/data/instruction.md','# A stale copy');
 await file(root,'tests/answers.json','{"secret":"NEVER_PUBLISH_THIS"}');
 await file(root,'solution/solve.sh','NEVER_EXECUTE_THIS');
 await file(root,'environment/Dockerfile','RUN NEVER_EXECUTE_THIS');
 const task=await readHarborPackage(root,row('example'));
 assert.equal(task.documents.length,4);
 assert.equal(task.documents[0].content,await readFile(path.join(root,'instruction.md'),'utf8'));
 assert.deepEqual(JSON.parse(task.documents.find(d=>d.path.endsWith('items.json')).content),questions);
 assert.deepEqual(task.package.limits,{timeoutSeconds:1500,cpus:2,memoryMiB:4096});
 assert.deepEqual(task.package.authors,['Scientific team']);
 assert.doesNotMatch(JSON.stringify(task),/NEVER_PUBLISH_THIS|NEVER_EXECUTE_THIS|private@example/);
 for(const lang of ['en','zh']) {
  const {html,contents}=taskDocuments(task,lang);
  assert.equal((html.match(/<details>/g)||[]).length,12);
  for(const item of questions.items)assert.ok(html.includes(item.id));
  assert.ok(html.includes('<code>1.1</code>'));
  assert.ok(html.includes('<code>null</code>'));
  assert.ok(contents.includes('#document-environment-input-items-json'));
 }
});

test('classification plus a package is sufficient to add a task, rebuild it and remove a retired task',async t=>{
 const root=await fixture(t),destination=path.join(root,'snapshot.json');
 await packageFiles(root,'original/first');
 await file(root,'逐题分类.tsv',inventory(['first']));
 const initial=await importTasks(root,{destination});
 assert.equal(initial.tasks.length,1);assert.equal(initial.changed,true);
 assert.equal((await importTasks(root,{destination})).changed,false);
 await packageFiles(root,'original/new_task','# New measurement\n\nMeasure a new scientific quantity.\n');
 await file(root,'逐题分类.tsv',inventory(['first','new_task']));
 const expanded=await importTasks(root,{destination});
 assert.equal(expanded.tasks.length,2);
 const next=expanded.tasks.find(task=>task.id==='new-task');
 assert.equal(next.title,'New measurement');assert.equal(next.summary,'Measure a new scientific quantity.');
 assert.equal(collectionCounts(expanded.tasks).fields.get('Chemistry'),2);
 await file(root,'逐题分类.tsv',inventory(['new_task']));
 assert.deepEqual((await importTasks(root,{destination})).tasks.map(task=>task.id),['new-task']);
});

test('source languages are retained and optional instruction translations are selected without changing task identity',async t=>{
 const root=await fixture(t);await packageFiles(root,'.','# Source task\n\nOriginal instructions.\n');
 await file(root,'instruction.zh.md','# 源任务\n\n对应的中文题面。\n');
 const task=await readHarborPackage(root,row('translated'));
 assert.equal(task.documents[0].content,'# Source task\n\nOriginal instructions.\n');
 assert.equal(task.zh.summary,'对应的中文题面。');
 assert.match(taskDocuments(task,'zh').html,/对应的中文题面/);
 assert.match(taskDocuments(task,'zh').html,/instruction.zh.md/);
 assert.match(taskDocuments(task,'en').html,/Original instructions/);
});

test('invalid selections, invalid TOML and documents outside the package stop import',async t=>{
 assert.throws(()=>parseSelection(inventory(['one','one'])),/Duplicate/);
 const root=await fixture(t);await packageFiles(root,'package');
 await file(root,'outside.md','A file outside the package');
 const packageRoot=path.join(root,'package');
 await file(packageRoot,'task.toml',config+'\n[metadata.website]\ndocuments=["../outside.md"]\n');
 await assert.rejects(readHarborPackage(packageRoot,row('example')),/escapes/);
 await file(packageRoot,'task.toml',config+'\n[metadata.website]\ndocuments=["tests/answers.json"]\n');
 await assert.rejects(readHarborPackage(packageRoot,row('example')),/Not a public/);
 await file(packageRoot,'task.toml','[broken');
 await assert.rejects(readHarborPackage(packageRoot,row('example')));
});

test('explicit scientific levels override the collection default; legacy unassigned levels use the approved default',async t=>{
 const root=await fixture(t);await packageFiles(root,'.');
 for(const [declared,expected] of [['L3',3],['not-applicable',1]]) {
  await file(root,'task.toml',config.replace('level = "L1"',`level = "${declared}"`));
  assert.equal((await readHarborPackage(root,row('example'))).level,expected);
 }
 await file(root,'task.toml',config.replace('level = "L1"','level = "L7"'));
 await assert.rejects(readHarborPackage(root,row('example')),/Invalid scientific level/);
});

test('Markdown keeps tables, code, unique headings and document links without executing HTML',()=>{
 const document={path:'instruction.md'},other={path:'docs/public/notes.md'};
 const content='# Original heading\n\n## Repeated\n\n## Repeated\n\n| Measure | Limit |\n| --- | --- |\n| Force | 0.1 |\n\n```json\n{"answer":"<script>"}\n```\n\n<script>alert(1)</script>\n\n[Notes](docs/public/notes.md) and [local path](/work/output/result.json).';
 const html=renderTaskMarkdown(content,{document,documents:[document,other]});
 assert.doesNotMatch(html,/<h1|<script|href="\/work/);
 assert.match(html,/<table>/);assert.match(html,/<pre><code class="language-json">/);
 assert.match(html,/id="document-instruction-md-repeated-2"/);
 assert.match(html,/href="#document-docs-public-notes-md"/);
 assert.match(html,/<span>local path<\/span>/);
 assert.match(html,/&lt;script&gt;/);
});


test('the scrolling showcase links only to open tasks with an illustration',()=>{
 const example={title:'A new task',summary:'An example.',domain:'Engineering',workflow:'Modelling and simulation'};
 const html=homePage([{...example,id:'volcano-array',access:'open'},{...example,id:'shared-carrying',access:'brief'}],'en');
 assert.match(html,/<a class="ascent-slide" href="\/tasks\/volcano-array\/"[^>]*>\s*<span[^>]*><img[^>]+volcano-array\.webp[^>]*><\/span>\s*Telescope siting\s*<\/a>/);
 assert.doesNotMatch(html,/shared-carrying|showcase-card|showcase-grid/);
});
