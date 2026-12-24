import {lstat,readFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {checkPublication} from '../../src/data/publication.mjs';

export const directory=fileURLToPath(new URL('../../src/data',import.meta.url));
export const names=['tasks','results','swarm','replays'];

export async function readSnapshot(root){
  // Only consume a reviewed public export. No directory crawl, environment
  // discovery, historical package paths or experiment database connection.
  const rows=[];
  for(const key of names){
    const file=path.join(root,key+'.json');
    if(!(await lstat(file)).isFile())throw new Error('Expected a regular file for '+key);
    const data=await readFile(file,'utf8');
    rows.push({key,data,value:JSON.parse(data)});
  }
  checkPublication(...rows.map(r=>r.value));
  return rows;
}
