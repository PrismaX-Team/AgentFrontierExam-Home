import http from 'node:http';
import path from 'node:path';
import {readFile,stat} from 'node:fs/promises';
import {build,output,project} from './build.mjs';

const type={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webp':'image/webp','.jpg':'image/jpeg','.png':'image/png','.svg':'image/svg+xml','.woff':'font/woff','.woff2':'font/woff2','.txt':'text/plain; charset=utf-8','.md':'text/markdown; charset=utf-8','.json':'application/json; charset=utf-8'};
const args=process.argv.slice(2);
function option(name,fallback){const i=args.indexOf(name);return i<0?fallback:args[i+1];}
const host=option('--host','127.0.0.1'),port=Number(option('--port',4173));
await build({source:option('--source',process.env.AFE_TASK_SOURCE)});
// Keep unreleased per-task measurements out of dist, offline bundles and non-local previews.
const localMatrix=host==='127.0.0.1' ? await readFile(path.join(project,'.local/score-matrix.json'),'utf8')
  .then(JSON.parse).catch(error=>{if(error.code!=='ENOENT')throw error}) : null;
const server=http.createServer(async (req,res)=>{
  if (req.method!=='GET' && req.method!=='HEAD') {res.writeHead(405,{Allow:'GET, HEAD'}).end();return;}
  try {
    const url=new URL(req.url,'http://localhost');
    const file=path.resolve(output,'.'+decodeURIComponent(url.pathname));
    if(file!==output && !file.startsWith(output+path.sep)) {res.writeHead(404).end();return;}
    let target=file;
    if((await stat(file)).isDirectory()) {
      if(!url.pathname.endsWith('/')) {res.writeHead(308,{Location:url.pathname+'/'+url.search}).end();return;}
      target=path.join(file,'index.html');
    }
    let content=await readFile(target);
    if(localMatrix && req.headers.host===`${host}:${port}` && /^\/(?:zh\/)?leaderboard\/(?:index\.html)?$/.test(url.pathname)){
      content=Buffer.from(content.toString().replace(/(<script type="application\/json" id="study-data">)(.*?)(<\/script>)/s,(_,start,json,end)=>{
        const data=JSON.parse(json);
        if(data.results.stamp!==localMatrix.stamp || data.results.board.some(({model},i)=>localMatrix.names[i]!==model))return _;
        const scores={};
        for(const {id} of data.catalogue){
          const pairs=localMatrix.scores[id];
          if(!data.results.public[id] && Array.isArray(pairs) && pairs.length===data.results.board.length &&
             pairs.every(pair=>Array.isArray(pair) && pair.length===2 && pair.every(v=>v===null || v==='zero' || (Number.isFinite(v) && v>=0 && v<=100))))scores[id]=pairs;
        }
        return start+JSON.stringify({...data,localScores:scores}).replaceAll('<','\\u003c')+end;
      }));
      res.setHeader('Cache-Control','no-store');
    }
    res.writeHead(200,{'Content-Type':type[path.extname(target)]??'application/octet-stream','Content-Length':content.length});
    res.end(req.method==='HEAD'?undefined:content);
  } catch(error) {res.writeHead(error instanceof URIError?400:404).end();}
});
server.listen(port,host,()=>console.log(`Agent Frontier Exam is serving at http://${host}:${server.address().port}/`));
