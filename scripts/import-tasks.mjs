import {mkdir,mkdtemp,rename,rm,writeFile,readFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {directory,readSnapshot} from './lib/snapshot.mjs';

// Read and validate all four files before updating any destination. The input
// must be explicitly chosen and already prepared for publication.
export async function importSnapshot(source,{destination=directory}={}){
  if(!source)throw new Error('Supply --source <reviewed public export directory>');
  const data=await readSnapshot(source);
  const changes=[];
  for(const row of data){
    const dest=path.join(destination,row.key+'.json');
    const prior=await readFile(dest,'utf8').catch(err=>{
      if(err.code==='ENOENT')return null;
      throw err;
    });
    if(prior!==row.data)changes.push({...row,dest,prior});
  }
  if(!changes.length)return [];
  await mkdir(destination,{recursive:true});
  const stage=await mkdtemp(path.join(destination,'.review-'));
  const installed=[];
  try{
    for(const row of changes)await writeFile(path.join(stage,row.key),row.data);
    for(const row of changes){
      await rename(path.join(stage,row.key),row.dest);
      installed.push(row);
    }
  }catch(err){
    for(const row of installed.reverse()){
      if(row.prior===null)await rm(row.dest);
      else await writeFile(row.dest,row.prior);
    }
    throw err;
  }finally{await rm(stage,{recursive:true,force:true})}
  return changes.map(row=>row.key);
}

if(process.argv[1] && path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const i=process.argv.indexOf('--source');
  const names=await importSnapshot(i===-1?null:process.argv[i+1]);
  console.log(names.length?'Updated reviewed public data for '+names.join(', ')+'.':'Snapshot is unchanged.');
}
