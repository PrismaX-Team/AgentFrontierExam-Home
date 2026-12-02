import path from 'node:path';
import {readFile, writeFile, rename} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {readCollection} from './lib/harbor-reader.mjs';

const project = fileURLToPath(new URL('../',import.meta.url));
export async function importTasks(source, {destination = path.join(project,'src/data/tasks.json')} = {}) {
  if (!source) throw new Error('Supply --source <AFE_Taskonomy_v1 directory> or set AFE_TASK_SOURCE');
  const presentation = JSON.parse(await readFile(path.join(project,'src/data/task-presentation.json'),'utf8'));
  const {tasks,packages} = await readCollection(source,{presentation,defaultLevel:1});
  const json = JSON.stringify(tasks,null,2)+'\n';
  let prior;
  try {prior=await readFile(destination,'utf8');} catch(error) {if(error.code!=='ENOENT')throw error;}
  if (prior !== json) {
    const temporary=destination+'.pending';
    await writeFile(temporary,json);
    await rename(temporary,destination);
  }
  return {tasks,packages,changed:prior!==json};
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const index=process.argv.indexOf('--source');
  const source=index>=0 ? process.argv[index+1] : process.env.AFE_TASK_SOURCE;
  const result=await importTasks(source);
  console.log(`Imported ${result.tasks.length} tasks and ${result.tasks.reduce((n,t)=>n+t.documents.length,0)} public documents (${result.changed ? 'updated' : 'unchanged'}).`);
}
