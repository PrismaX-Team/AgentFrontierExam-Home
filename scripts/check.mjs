import path from 'node:path';
import assert from 'node:assert/strict';
import {readFile,stat,readdir} from 'node:fs/promises';
import {build,output,project} from './build.mjs';
import {escape, localizedPath} from '../src/views/layout.mjs';
import {plates} from '../src/data/plates.mjs';
import {areaCommittee, contributorGroups} from '../src/data/contributors.mjs';
import {blogHref, blogPosts, contributorGuide} from '../src/data/blog.mjs';
import {documentHref, documentAnchor} from '../src/views/task-content.mjs';
import {scientificFields, scientificWorkflows} from '../src/data/taxonomy.mjs';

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
  const switcher = html.match(/data-language="(?:en|zh)" href="([^"]+)"/);
  assert.equal(new URL(switcher[1],fake+route).pathname, other, `Wrong language switch on ${route}`);
  for (const key of ['tasks','leaderboard','replays','contribute','contributors','blogs']) {
    const target=localizedPath('/'+key+'/',zh?'zh':'en');
    assert.ok([...html.matchAll(/<a href="([^"]+)"/g)].some(([,href])=>new URL(href,fake+route).pathname===target),`Missing ${key} navigation on ${route}`);
  }
  const contributorsPath = localizedPath('/contributors/',zh ? 'zh' : 'en');
  const mainNav = html.match(/<nav id="primary-nav"[^>]*>(.*?)<\/nav>/s)[1];
  const peopleLink = [...mainNav.matchAll(/<a href="([^"]+)"([^>]*)>/g)].find(([,href]) =>
    new URL(href,fake+route).pathname === contributorsPath);
  assert.ok(peopleLink, `Missing Contributors navigation on ${route}`);
  assert.equal(peopleLink[2].includes('aria-current="page"'), route === contributorsPath);
  const blogPath = localizedPath('/blogs/', zh ? 'zh' : 'en');
  const blogLink = [...mainNav.matchAll(/<a href="([^"]+)"([^>]*)>/g)]
    .find(([,href]) => new URL(href,fake+route).pathname === blogPath);
  assert.ok(blogLink, `Missing Blogs navigation on ${route}`);
  assert.equal(blogLink[2].includes('aria-current'), route.startsWith(blogPath));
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
  assert.equal((home.match(/data-chapter="/g)??[]).length,3);
  assert.equal((home.match(/class="showcase-card"/g)??[]).length,4);
  assert.ok(!/pyramid/.test(home));
  for(let k=0;k<3;k++)assert.ok(home.includes(`id="chapter-${k}"`));
  for(const [key,entry] of Object.entries(plates)){
    assert.ok(home.includes(`plates/${entry.file}`));
    assert.ok(tasks.some(t=>t.id===key && t.access==='open'));
  }
  for(const kind of ['leaderboard','replays']){
    const content=pages.get(localizedPath('/'+kind+'/',lang)).html;
    const data=JSON.parse(content.match(/<script type="application\/json" id="study-data">([\s\S]*?)<\/script>/)[1]);
    assert.equal(data.totalTasks,tasks.length);
    assert.deepEqual(data.studies.map(x=>x.id),tasks.filter(t=>t.access==='open').map(t=>t.id));
    assert.equal(Boolean(data.replays),kind==='replays');
    assert.equal(Boolean(data.swarm),kind==='leaderboard');
    assert.ok(content.includes('/assets/study.js'));
  }
  assert.equal([...directory.matchAll(/data-axis-domain=/g)].length,scientificFields.length);
  assert.equal([...directory.matchAll(/data-axis-workflow=/g)].length,scientificWorkflows.length);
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
    assert.ok(brief.includes('replays/?task='+task.id));
    for (const [element, value] of [[/<h1>(.*?)<\/h1>/s, text.title], [/<p class="brief-lede">(.*?)<\/p>/s, text.summary]]) {
      const visible = brief.match(element)?.[1].replace(/<[^>]+>/g, '');
      assert.equal(visible, escape(value), `Missing brief text ${lang}/${task.id}`);
    }
    for (const document of task.documents ?? []) {
      assert.ok(brief.includes(`id="${documentAnchor(document)}"`),`Missing public document on ${task.id}`);
      const sourcePath=path.join(output,documentHref(task,document,lang));
      assert.equal(await readFile(sourcePath,'utf8'),document.translations?.[lang] ?? document.content,`Source document was altered: ${task.id}/${document.path}`);
    }
    if (plates[task.id]) {
      assert.ok(home.includes(escape(text.title)),`Missing showcase ${task.id}`);
      assert.ok(plates[task.id],`Missing artwork ${task.id}`);
    }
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
console.log(`Verified ${routes.length} English and Chinese pages, ${tasks.length} briefs, ${expected.length} public tasks, experiments, chapter destinations, local links, anchors, language switches and assets.`);
