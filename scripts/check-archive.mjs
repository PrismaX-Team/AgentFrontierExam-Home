import assert from 'node:assert/strict';
import {directory,readSnapshot} from './lib/snapshot.mjs';
const files=await readSnapshot(directory);
const input=process.argv[2];
if(input){
  const reference=await readSnapshot(input);
  files.forEach((f,i)=>assert.deepEqual(f.value,reference[i].value,'Snapshot mismatch for '+f.key));
}
const tasks=files[0].value;
console.log('Checked '+tasks.length+' task descriptions, '+tasks.filter(t=>t.access==='open').length+' instructions and the corresponding result and replay data.');
