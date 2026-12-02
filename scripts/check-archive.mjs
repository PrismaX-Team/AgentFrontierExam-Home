import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {readCollection} from './lib/harbor-reader.mjs';

const source = process.argv[2] || process.env.AFE_TASK_SOURCE;
if (!source) throw new Error('Usage: npm run check:archive -- <AFE_Taskonomy_v1 directory>');
const tasks = JSON.parse(await readFile(new URL('../src/data/tasks.json',import.meta.url),'utf8'));
const presentation = JSON.parse(await readFile(new URL('../src/data/task-presentation.json',import.meta.url),'utf8'));
const actual = await readCollection(source,{presentation});
assert.deepEqual(tasks,actual.tasks,'The published snapshot differs from the selected packages. Run npm run import:tasks -- --source <directory>.');
console.log(`Matched ${tasks.length} selected tasks and ${tasks.reduce((n,t)=>n+t.documents.length,0)} complete public documents to their source packages, versions, fields and activities.`);
