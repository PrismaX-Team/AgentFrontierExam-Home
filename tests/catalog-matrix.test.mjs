import {test} from 'node:test';
import assert from 'node:assert/strict';
import {catalogue} from '../src/views/catalog.mjs';
import data from '../src/data/tasks.json' with {type:'json'};

test('only the ten open tasks have links in the directory',()=>{
  for(const lang of ['en','zh']){
    const html=catalogue(data,lang);
    assert.equal((html.match(/class="catalog-row"/g)||[]).length,34);
    assert.equal((html.match(/class="gallery-card"/g)||[]).length,10);
    for (const panel of html.split('<section class="catalog-directory"')) {
      const links=[...panel.matchAll(/href="\/tasks\/([^/?#]+)\/"/g)].map(m=>m[1]);
      assert.deepEqual(links.sort(),data.filter(t=>t.access==='open').map(t=>t.id).sort());
    }
    assert.doesNotMatch(html,/class="atlas-levels"|name="level"/);
    assert.match(html,/name="access"/);
  }
});

test('Characteristics uses the report taxonomy and its 19 attributes in both languages',()=>{
  for (const lang of ['en','zh']) {
    const html=catalogue(data,lang);
    assert.match(html,/data-panel="characteristics">(Characteristics|任务特征)<\/a>/);
    assert.doesNotMatch(html,/Scientific Taskonomy|class="catalog-overview"/);
    const panel=html.split('id="characteristics"')[1].split('class="catalog-directory"')[0];
    assert.match(panel,/id="taskonomy-heading">(Taskonomy|任务分类体系)<\/h2>/);
    assert.match(panel,/id="library-heading">(Scientific Attribute Library|科学属性库)<\/h2>/);
    assert.match(panel,/--report-tasks:34/);
    assert.match(panel,/id="fig-2">\s*<a href="(\/assets\/report\/afe_task_construction_20261222.png)" data-report-figure[^>]*>\s*<img src="\1" width="2160" height="1425"/);
    assert.match(panel,/<dialog class="report-viewer"/);
    assert.doesNotMatch(panel,/35 tasks|35 道/);
    const bars=[...panel.matchAll(/<ul class="trait-bars">([\s\S]*?)<\/ul>/g)];
    assert.deepEqual(bars.map(match=>[...match[1].matchAll(/<b>(\d+)<\/b>/g)].map(m=>Number(m[1]))),
      [[13,8,6,5,2]]);
    const families=[...panel.matchAll(/<details class="attribute-family"[^>]*>([\s\S]*?)<\/details>/g)];
    assert.deepEqual(families.map(f=>f[1].match(/<dt>/g).length),[3,4,3,4,3,2]);
    assert.deepEqual(families.map(f=>Number(f[1].match(/--count:(\d+)/)[1])),[21,12,3,6,6,2]);
  }
});

test('briefs in separate native groups retain a single alphabetical order for paging', () => {
  const tasks = ['D','G','A','H','C','F','B','E'].map((title,i) => ({
    id:title.toLowerCase(), title, summary:'A short summary.', domain:i%2 ? 'Physics' : 'Neuroscience',
    workflow:'Modelling and simulation', access:'brief',
  }));
  const html = catalogue(tasks);
  const rows = [...html.matchAll(/<li class="catalog-row" data-order="(\d+)"[\s\S]*?<h3 id="brief-[^"]+">([^<]+)<\/h3>/g)];
  assert.equal(rows.length,8);
  assert.deepEqual(rows.sort((a,b)=>Number(a[1])-Number(b[1])).map(row=>row[2]),[...'ABCDEFGH']);
  assert.match(html, /<nav class="catalog-pager" aria-label="Task brief pages" hidden>/);
  for (const lang of ['en','zh']) {
    const entries = [...catalogue(tasks,lang).matchAll(/<li class="catalog-row"[\s\S]*?<\/li>/g)];
    assert.equal(entries.length,tasks.length);
    for (const [entry] of entries) {
      assert.doesNotMatch(entry,/<a\b|<button\b|\btabindex=|\brole="(?:link|button)"/);
      assert.equal(entry.match(/<p>([\s\S]*?)<\/p>/)[1].replace(/<[^>]+>/g,''),'A short summary.');
    }
  }
});
