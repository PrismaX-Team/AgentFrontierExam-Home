import path from 'node:path';
import assert from 'node:assert/strict';
import {readFile,stat,readdir} from 'node:fs/promises';
import {build,output,project} from './build.mjs';
import {escape, localizedPath} from '../src/views/layout.mjs';
import {areaCommittee, contributorGroups} from '../src/data/contributors.mjs';
import {blogHref, blogPosts, contributorGuide} from '../src/data/blog.mjs';
import {documentHref, documentAnchor} from '../src/views/task-content.mjs';
import {axisLabel, scientificFields} from '../src/data/taxonomy.mjs';
import images from '../src/data/field-images.json' with {type:'json'};

const routes = await build();
const fake = 'https://example.invalid';
const tasks = JSON.parse(await readFile(path.join(project,'src/data/tasks.json'),'utf8'));
const pages = new Map();
const referencedAssets = new Set();
for (const route of routes) {
  const html = await readFile(path.join(output,route,'index.html'),'utf8');
  const zh = route.startsWith('/zh/');
  for (const [,href] of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    const host = new URL(href,fake+route).hostname;
    assert.doesNotMatch(host,/(^|\.)(feishu\.cn|larksuite\.com|overleaf\.com)$/i,`Use published sources on ${route}`);
  }
  assert.ok(html.includes(`<html lang="${zh ? 'zh-CN' : 'en'}"`), `Incorrect language on ${route}`);
  assert.equal((html.match(/<h1[ >]/g)||[]).length,1,`Missing or duplicate title on ${route}`);
  assert.doesNotMatch(html,/\/mnt\/(?:shared|cluster)[-_]|LiveSciResearchBench|original_archive|TODO|PLACEHOLDER/);
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(new Set(ids).size,ids.length,`Duplicate id on ${route}`);
  const other = zh ? route.slice(3) : '/zh' + route;
  const home = zh ? '/zh/' : '/';
  const brand = html.match(/<a class="brand ascent-brand" href="([^"]+)"([^>]*)>\s*<svg[^>]*>.*?<\/svg>AFE\s*<\/a>/s);
  assert.ok(brand, `Missing AFE mountain logo on ${route}`);
  assert.equal(new URL(brand[1],fake+route).pathname,home,`Wrong logo destination on ${route}`);
  assert.equal(brand[2].includes('aria-current="page"'),route === home);
  assert.equal(html.includes('/typography-en.css'), !zh && route !== home, `Incorrect English typography on ${route}`);
  const switcher = html.match(/data-language="(?:en|zh)" href="([^"]+)"/);
  assert.equal(new URL(switcher[1],fake+route).pathname, other, `Wrong language switch on ${route}`);
  assert.doesNotMatch(html,/\/replays\/|>Replays<|>回放</);
  const mainNav = html.match(/<nav id="primary-nav"[^>]*>(.*?)<\/nav>/s)[1];
  const navLinks = [...mainNav.matchAll(/<a href="([^"]+)"([^>]*)>/g)];
  const targets = ['tasks','leaderboard','contribute','contributors','blogs']
    .map(key => localizedPath('/'+key+'/', zh ? 'zh' : 'en'));
  assert.deepEqual(navLinks.map(([,href]) => new URL(href,fake+route).pathname), targets,
    `Incorrect primary navigation order on ${route}`);
  assert.equal(navLinks.at(-1)[2].includes('aria-current'), route.startsWith(targets.at(-1)));
  assert.equal(navLinks.at(-2)[2].includes('aria-current="page"'), route === targets.at(-2));
  pages.set(route,{html, ids:new Set(ids), other});
}
for (const [route,{html,other}] of pages) {
  assert.ok(pages.has(other),`Missing translation of ${route}`);
  for (const [,raw] of html.matchAll(/\b(?:href|src|action)="([^"]+)"/g)) {
    const url = new URL(raw.replaceAll('&amp;','&'),fake+route);
    if (url.origin !== fake) continue;
    if (pages.has(url.pathname)) {
      assert.ok(url.pathname === other || route.startsWith('/zh/') === url.pathname.startsWith('/zh/'), `Unexpected language change at ${raw} on ${route}`);
      if (url.hash) assert.ok(pages.get(url.pathname).ids.has(decodeURIComponent(url.hash.slice(1))),`Broken anchor ${raw} on ${route}`);
    } else {
      assert.ok(url.pathname.startsWith('/assets/'),`Unknown route ${raw} on ${route}`);
      referencedAssets.add(url.pathname);
    }
  }
}
for (const asset of referencedAssets) assert.ok((await stat(path.join(output,asset))).isFile(),`Missing asset ${asset}`);
const retired = await readFile(path.join(output,'contribute2/index.html'),'utf8');
assert.match(retired, /http-equiv="refresh" content="0;url=\.\.\/contribute\/"/);

for (const lang of ['en','zh']) {
  const index = localizedPath('/blogs/',lang);
  const hrefs = route => [...pages.get(route).html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)]
    .map(([,href]) => new URL(href, fake + route).href);
  for (const post of blogPosts) {
    const route = localizedPath(blogHref(post),lang);
    assert.ok(hrefs(index).includes(fake + route), `Missing blog entry for ${route}`);
    const chapters = page => [...pages.get(page).html.matchAll(/<h2 id="([^"]+)"/g)].map(([,id]) => id);
    assert.deepEqual(chapters(route), chapters(pages.get(route).other), 'Translation must preserve chapter links');
  }
  const guideRoute = localizedPath(blogHref(contributorGuide),lang);
  const guideBody = pages.get(guideRoute).html;
  assert.equal((guideBody.match(/<table>/g)||[]).length, 5);
  assert.equal((guideBody.match(/<pre>/g)||[]).length, 14);
  assert.equal(hrefs(guideRoute).filter(url => url.startsWith(fake + '/assets/downloads/')).length, 3);
  for (const route of ['/contribute/', '/contribute/task-package/', '/authorship/']) {
    const links = hrefs(localizedPath(route,lang));
    assert.ok(links.includes(fake + guideRoute));
  }
  const homeRoute = localizedPath('/',lang);
  const home = pages.get(homeRoute).html;
  const directory = pages.get(localizedPath('/tasks/',lang)).html;
  const roster = pages.get(localizedPath('/contributors/',lang)).html;
  assert.doesNotMatch(roster, /roster-note|学术通讯|scientific correspondence/i);
  for (const group of contributorGroups) {
    const section = roster.split(`id="${group.id}"`)[1].split('</section>')[0];
    const entries = [...section.matchAll(/<li class="roster-entry">([\s\S]*?)<\/li>/g)].map(match => match[1]);
    assert.equal(entries.length,group.members.length, `Missing members of ${group.id}`);
    entries.forEach((entry, index) => {
      const member = group.members[index];
      assert.ok(entry.includes(`lang="en">${escape(member.name)}</span>`));
      assert.deepEqual([...entry.matchAll(/<span>([^<]+)<\/span>/g)].map(match => match[1]),
        member.affiliations.map(institution => escape(institution[lang])));
      const field = group.id === 'area-committee' ? member.field?.[lang] : undefined;
      assert.equal(entry.match(/<span class="roster-field">([^<]+)<\/span>/)?.[1], field && escape(field));
      assert.doesNotMatch(entry, /<a\b|<sup\b|\*|undefined|null/);
    });
  }
  for (const route of ['/', '/authorship/']) {
    const html = pages.get(localizedPath(route,lang)).html;
    assert.equal(html.includes('class="cc-expert-controls"'), route === '/authorship/');
    const cards = [...html.matchAll(/<li class="cc-expert">(.*?)<\/li>/gs)].map(match => match[1]);
    assert.equal(cards.length, areaCommittee.length);
    cards.forEach((card, index) => {
      const member = areaCommittee[index];
      assert.ok(card.includes(`>${escape(lang === 'zh' && member.nameZh ? member.nameZh : member.name)}</span>`));
      if (member.field) assert.ok(card.includes(`<span class="cc-expert-field">${escape(member.field[lang])}</span>`));
      const affiliation = card.match(/<span class="cc-expert-affiliation">([^<]*)<\/span>/)?.[1] ?? '';
      assert.equal(affiliation, member.affiliations.map(institution => escape(institution[lang])).join(' · '));
      assert.equal(card.includes('href='), Boolean(member.profile));
      assert.equal(card.includes('cc-expert-initial'), !member.portrait);
      assert.doesNotMatch(card, /undefined|null/);
    });
  }
  assert.match(home, /id="ascent-title" lang="en">Agent Frontier Exam<\/h1>/);
  const counts = home.match(/class="ascent-counts" href="([^"]+)">([^<]+)<span>\/<\/span>([^<]+)<\/a>/);
  const question = home.indexOf('Can AI agents keep advancing the scientific frontier?');
  assert.ok(question !== -1 && counts && home.indexOf(counts[0]) > question);
  assert.equal(new URL(counts[1],fake+homeRoute).pathname,localizedPath('/tasks/',lang));
  assert.equal(counts[2].trim(),tasks.length + (lang === 'zh' ? ' 道科学任务' : ' scientific tasks'));
  assert.equal(counts[3].trim(),scientificFields.length + (lang === 'zh' ? ' 个领域' : ' fields'));
  const flagNames = [...home.matchAll(/class="ascent-flag"[^>]*>[\s\S]*?<span>([^<]+)<\/span>/g)].map(m=>m[1]);
  assert.equal(new Set(flagNames).size,5);
  assert.ok(flagNames.every(name => lang === 'zh' ? /^\p{Script=Han}+$/u.test(name) : /^[a-z0-9 ]+$/i.test(name)));
  const slides = [...home.matchAll(/<a class="ascent-slide" href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)];
  assert.equal(slides.length,5);
  assert.equal(new Set(slides.map(match=>match[1])).size,5);
  for (const [,href,content] of slides) {
    const id = content.match(/src="[^"]*assets\/ascent\/([a-z-]+)\.webp"/)?.[1];
    const task = tasks.find(t=>t.id===id && t.access==='open');
    assert.ok(task);
    const link = new URL(href,fake+homeRoute);
    assert.equal(link.pathname,localizedPath('/tasks/'+id+'/',lang));
    assert.equal(link.search,'');
    assert.ok(pages.get(link.pathname).html.includes('assets/ascent/'+id+'.webp'), 'Missing showcase chart '+id);
    assert.ok(flagNames.includes(axisLabel(task.domain,lang)));
    assert.ok(content.replace(/<[^>]+>/g,'').trim().length);
  }
  const fields = [...home.matchAll(/<a class="atlas-field (?:west|east)" href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)];
  const fieldHeading = home.match(/<h2 id="fields-heading">(.*?)<\/h2>/)?.[1].replace(/<[^>]+>/g,'');
  assert.equal(fieldHeading, lang==='zh'
    ? `${scientificFields.length} 个领域，${tasks.length} 道科学任务`
    : `${scientificFields.length} fields, ${tasks.length} scientific tasks`);
  assert.equal(fields.length,scientificFields.length);
  assert.doesNotMatch(home,/atlas-credits|Image credits|图片来源/);
  assert.equal(new Set(fields.map(match=>match[1])).size,fields.length);
  for (const [i,[,href,content]] of fields.entries()) {
    const image = images[i];
    const group = tasks.filter(t=>t.domain===image.domain);
    assert.ok(group.length && scientificFields.includes(image.domain));
    const link = new URL(href,fake+homeRoute);
    assert.ok(content.includes('fields/'+image.slug+'.webp'));
    assert.ok(content.includes('>'+axisLabel(image.domain,lang)+'</span>'));
    if(group.some(t=>t.access==='open')){
      const task=group.find(t=>t.access==='open' && link.pathname===localizedPath('/tasks/'+t.id+'/',lang));
      assert.ok(task, 'Atlas must link to an open task in '+image.domain);
      assert.equal(link.searchParams.get('image'),'field');
      assert.ok(content.includes(escape(lang==='zh'?task.zh.title:task.title)));
    } else {
      assert.equal(link.pathname,localizedPath('/tasks/',lang));
      assert.equal(link.searchParams.get('domain'),image.domain);
      assert.equal(link.hash,'#task-directory');
    }
  }
  assert.equal((home.match(/id="showcase-heading"/g)??[]).length,1);
  assert.doesNotMatch(home,/data-chapter=|assets\/folio\.js/);
  assert.doesNotMatch(home,/showcase-card|showcase-grid/);
  assert.ok(!/pyramid/.test(home));
  {
    const kind='leaderboard';
    const content=pages.get(localizedPath('/'+kind+'/',lang)).html;
    const data=JSON.parse(content.match(/<script type="application\/json" id="study-data">([\s\S]*?)<\/script>/)[1]);
    assert.equal(data.totalTasks,tasks.length);
    assert.deepEqual(Object.keys(data.results.public).sort(),tasks.filter(t=>t.access==='open').map(t=>t.id).sort());
    assert.ok(!data.replays && !data.localScores);
    assert.deepEqual(data.catalogue.map(t=>t.id),tasks.map(t=>t.id));
    for(const task of data.catalogue){
      assert.deepEqual(task.rounds.map(row=>row.length),[7,7],task.id);
    }
    for(const [p,scored,zeros] of [[0,219,2],[1,234,3]]){
      const cells=data.catalogue.flatMap(task=>task.rounds[p]);
      assert.equal(cells.filter(([score])=>score!==null).length,scored);
      assert.equal(cells.filter(([score])=>score==='0*').length,zeros);
    }
    assert.ok(!data.swarm && !data.studies && !data.matched);
    assert.doesNotMatch(content,/view=swarm|Agent Swarm|Explore Agent Swarm/);
    assert.equal(content.includes('/assets/leaderboard.css'),kind==='leaderboard');
    assert.equal(Boolean(data.reportRankings),kind==='leaderboard');
    if(kind==='leaderboard'){
      const models=data.results.board.map(row=>row.model);
      assert.deepEqual(Object.keys(data.reportRankings).sort(),models.sort());
      for(const {name,harness,first,second} of Object.values(data.reportRankings)){
        assert.ok(name && harness);
        for(const {rank,score,top,bottom} of [first,second]){
          assert.ok(rank>=1 && rank<=models.length && score>=0 && score<=100);
          assert.ok([top,bottom].every(n=>Number.isInteger(n) && n>=0) && top+bottom<=tasks.length);
        }
      }
    }
    assert.ok(content.includes('/assets/study.js'));
  }
  assert.ok(directory.includes('data-panel="characteristics"'));
  assert.equal([...directory.matchAll(/class="attribute-family"/g)].length,6);
  assert.doesNotMatch(directory,/class="tasks-hero|class="matrix-section"|distribution-art\.css/);
  for (const task of tasks) {
    const text = lang === 'zh' ? task.zh : task;
    assert.ok(directory.includes(`id="brief-${task.id}"`),`Missing directory entry ${task.id}`);
    const entry=pages.get(localizedPath(`/tasks/${task.id}/`,lang));
    if(task.access==='brief'){
      assert.equal(entry,undefined,`Private detail route for ${task.id}`);
      assert.ok(!home.includes('/tasks/'+task.id+'/')&&!directory.includes('/tasks/'+task.id+'/'));
      continue;
    }
    const brief=entry.html;
    assert.ok(brief.includes('class="result-story"'));
    assert.ok(brief.includes('leaderboard/?task='+task.id+'#task-ranks'));
    for (const [element, value] of [[/<h1>(.*?)<\/h1>/s, text.title], [/<p class="brief-lede">(.*?)<\/p>/s, text.summary]]) {
      const visible = brief.match(element)?.[1].replace(/<[^>]+>/g, '');
      assert.equal(visible, escape(value), `Missing brief text ${lang}/${task.id}`);
    }
    for (const document of task.documents ?? []) {
      assert.ok(brief.includes(`id="${documentAnchor(document)}"`),`Missing public document on ${task.id}`);
      const sourcePath=path.join(output,documentHref(task,document,lang));
      assert.equal(await readFile(sourcePath,'utf8'),document.translations?.[lang] ?? document.content,`Source document was altered: ${task.id}/${document.path}`);
    }
    const photo = images.find(image=>image.domain===task.domain);
    const figure = brief.match(/<figure class="brief-figure">([\s\S]*?)<\/figure>/)?.[1];
    assert.ok(figure?.includes('assets/fields/'+photo.slug+'.webp'),'Missing field image '+task.id);
    assert.ok(figure.includes(escape(photo.source)) && figure.includes(escape(photo.author)));
    assert.doesNotMatch(figure,/assets\/plates\//);
  }
}
const expected=tasks.filter(t=>t.access==='open').map(t=>t.id).sort();
const downloaded=path.join(output,'assets/downloads/tasks');
assert.deepEqual((await readdir(downloaded)).sort(),expected);
for(const id of expected)assert.deepEqual(await readdir(path.join(downloaded,id)),['instruction.md']);
for(const dir of ['tasks','zh/tasks'])assert.deepEqual((await readdir(path.join(output,dir))).filter(f=>f!=='index.html').sort(),expected);
const assets = path.join(output,'assets');
for (const name of (await readdir(assets)).filter(n=>n.endsWith('.css'))) {
  const css = await readFile(path.join(assets,name),'utf8');
  for (const [,ref] of css.matchAll(/url\(["']?([^)'"]+)["']?\)/g)) {
    if (!ref.startsWith('data:')) assert.ok((await stat(path.resolve(assets,ref))).isFile());
  }
}
console.log(`Verified ${routes.length} English and Chinese pages, ${tasks.length} briefs, ${expected.length} public tasks, experiments, homepage flags and images, local links, anchors, language switches and assets.`);
