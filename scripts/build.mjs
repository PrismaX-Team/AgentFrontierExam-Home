import {illustrations} from './lib/plates.mjs';
import {experimentPages} from '../src/views/experiments.mjs';
import {cp, mkdir, mkdtemp, readFile, readdir, rename, rm, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {crc32} from 'node:zlib';
import {localizedPath, page} from '../src/views/layout.mjs';
import {homePage} from '../src/views/home.mjs';
import {catalogue, taskPage} from '../src/views/catalog.mjs';
import {contribute, packageGuide, authorship} from '../src/views/community.mjs';
import {blogPages} from '../src/views/blog.mjs';
import {contributors} from '../src/views/contributors.mjs';
import {checkPublication} from '../src/data/publication.mjs';
import results from '../src/data/results.json' with {type:'json'};
import swarm from '../src/data/swarm.json' with {type:'json'};
import replays from '../src/data/replays.json' with {type:'json'};

export const project = fileURLToPath(new URL('../',import.meta.url));
export const output = path.join(project,'dist');

async function sitePages(archive, lang) {
  const zh = lang === 'zh';
  const tasks = archive.map(task => {
    const alternate = zh ? task : task.zh;
    return {...task, ...(zh ? task.zh : {}), translatedSearch: alternate.title + ' ' + alternate.summary};
  });
  return [
    {route:'/', title:'Agent Frontier Exam', description:zh ? '同一道科研题，比较 AI 智能体独立研究、借鉴已有工作与团队协作的表现。' : 'Compare independent research, progress with shared methods and collaboration among scientific AI agents.', home:true, body:homePage(tasks,lang)},
    {route:'/tasks/', title:zh ? '科研任务' : 'Tasks', description:zh ? '按研究领域和科研活动浏览任务简报。' : 'Browse task briefs by scientific field and research activity.', catalog:true, body:catalogue(tasks,lang)},
    ...tasks.filter(t=>t.access==='open').map(t => ({route:`/tasks/${t.id}/`, title:t.title, description:t.summary, body:taskPage(t,tasks,lang)})),
    {route:'/contribute/', title:zh ? '共建科研任务' : 'Contribute a scientific task', description:zh ? '通过端砚 ReX 提交科研流程题或科学突破题。' : 'Contribute a research workflow or a breakthrough question through Duanyan ReX.', community:true, body:contribute(lang)},
    {route:'/contribute/task-package/', title:zh ? '任务包指南' : 'Task package guide', description:zh ? '通过带注释的 Harbor 示例了解科研任务包的结构和准备方法。' : 'Read an annotated Harbor example and prepare a scientific task package.', community:true, body:packageGuide(lang)},
    {route:'/authorship/', title:zh ? '参与与署名' : 'Authorship', description:zh ? '了解 Agent Frontier Exam 的共建署名、领域委员会职责与参与方式。' : 'Contributor credit, the role of the Area Committee, and how to join Agent Frontier Exam.', community:true, body:authorship(lang)},
    ...experimentPages(tasks,lang),
    ...await blogPages(lang),
    {route:'/contributors/', title:zh ? '贡献者' : 'Contributors', description:zh ? 'Agent Frontier Exam 项目领导团队、领域委员会和任务贡献者名录。' : 'The project leadership, Area Committee and task contributors behind Agent Frontier Exam.', community:true, body:contributors(lang)},
  ].map(route => ({...route, lang}));
}

export async function build({source = process.env.AFE_TASK_SOURCE} = {}) {
  if (source) throw new Error('Legacy sources are disabled. Build the reviewed public snapshot without AFE_TASK_SOURCE.');
  const tasks = JSON.parse(await readFile(path.join(project,'src/data/tasks.json'),'utf8'));
  checkPublication(tasks,results,swarm,replays);
  const routes = (await Promise.all(['en','zh'].map(lang => sitePages(tasks,lang)))).flat();
  const stage=await mkdtemp(path.join(project,'.site-build-'));
  const previous=path.join(stage,'previous');
  const ready=path.join(stage,'ready');
  try {
    const assets = path.join(ready,'assets');
    await cp(path.join(project,'src/assets'),assets,{recursive:true,filter:file=>{
      const rel=path.relative(path.join(project,'src/assets'),file);
      return rel!==path.join('downloads','tasks');
    }});
    const plateDir=path.join(assets,'plates');
    await mkdir(plateDir,{recursive:true});
    for(const [name,art] of illustrations())await writeFile(path.join(plateDir,name),art);
    for (const task of tasks) {
      for (const document of task.documents ?? []) {
        const files=[[document.path,document.content],...Object.entries(document.translations ?? {}).map(([lang,content]) => [document.path.replace(/\.md$/,`.${lang}.md`),content])];
        for (const [name,content] of files) {
          const file=path.join(assets,'downloads/tasks',task.id,name);
          await mkdir(path.dirname(file),{recursive:true});
          await writeFile(file,content);
        }
      }
    }
    // Pages caches styles and scripts across deployments. New markup must
    // request fresh bytes when its corresponding style or behaviour changes.
    const assetUrls = new Map();
    for (const name of await readdir(assets)) {
      if (!/\.(css|js)$/.test(name)) continue;
      const url = '/assets/' + name;
      const version = crc32(await readFile(path.join(assets,name))).toString(36);
      assetUrls.set(url, url + '?v=' + version);
    }
    for(const route of routes) {
      const dir=path.join(ready,localizedPath(route.route,route.lang));
      await mkdir(dir,{recursive:true});
      await writeFile(path.join(dir,'index.html'),page(route,assetUrls));
    }
    // Existing review bookmarks converge on the chosen contribution guide.
    const retired = path.join(ready,'contribute2');
    await mkdir(retired);
    await writeFile(path.join(retired,'index.html'), `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>Contribute · Agent Frontier Exam</title><script>location.replace((location.protocol === 'file:' ? '../contribute/index.html' : '../contribute/') + location.search + location.hash)</script><meta http-equiv="refresh" content="0;url=../contribute/"></head><body><a href="../contribute/">Contribute to Agent Frontier Exam</a></body></html>`);
    let replaced=false;
    try { await rename(output,previous);replaced=true; } catch(error) { if(error.code!=='ENOENT')throw error; }
    try { await rename(ready,output); }
    catch(error) {if(replaced) await rename(previous,output);throw error;}
  } finally {await rm(stage,{recursive:true,force:true});}
  return routes.map(r=>localizedPath(r.route,r.lang));
}

if(process.argv[1] && path.resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  const sourceIndex=process.argv.indexOf('--source');
  if (sourceIndex>=0 && (!process.argv[sourceIndex+1] || process.argv[sourceIndex+1].startsWith('--'))) throw new Error('--source requires a directory');
  const routes=await build({source:sourceIndex>=0 ? process.argv[sourceIndex+1] : process.env.AFE_TASK_SOURCE});
  console.log(`Built ${routes.length} pages in dist/.`);
}
