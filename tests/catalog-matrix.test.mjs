import {test} from 'node:test';
import assert from 'node:assert/strict';
import {catalogue} from '../src/views/catalog.mjs';
import data from '../src/data/tasks.json' with {type:'json'};

test('only the ten open tasks have links in the directory',()=>{
  for(const lang of ['en','zh']){
    const html=catalogue(data,lang);
    assert.equal((html.match(/class="catalog-row"/g)||[]).length,35);
    const links=[...html.matchAll(/href="\/tasks\/([^/?#]+)\/"/g)].map(m=>m[1]);
    assert.deepEqual(links.sort(),data.filter(t=>t.access==='open').map(t=>t.id).sort());
    assert.doesNotMatch(html,/class="atlas-levels"|name="level"/);
    assert.match(html,/name="access"/);
  }
});

test('a field and activity pair links to all its briefs, including without scripts', () => {
  const tasks = [
    {id:'a', title:'A', domain:'Engineering', workflow:'Modelling and simulation', summary:'A first brief.',access:'brief'},
    {id:'b', title:'B', domain:'Physics', workflow:'Method development and evaluation', summary:'A second brief.',access:'brief'},
    {id:'c', title:'C', domain:'Engineering', workflow:'Modelling and simulation', summary:'A third brief.',access:'brief'},
  ];
  const html = catalogue(tasks);
  assert.match(html, /<h2 id="matrix-heading">Scientific Taskonomy<\/h2>/);
  const links = [...html.matchAll(/<a class="matrix-cell" href="([^"]+)"[^>]*><span class="matrix-mark"><span class="circle-count">(\d+)<\/span>/g)];
  assert.deepEqual(links.map(link => Number(link[2])).sort(), [1,2]);
  assert.deepEqual([...html.matchAll(/<a class="coverage-pair" href="([^"]+)"/g)].map(link => link[1]).sort(),links.map(link => link[1]).sort());
  assert.match(html, /id="field-engineering" aria-labelledby="field-engineering-name"/);
  const marks = [...html.matchAll(/class="matrix-cell"[^>]+--mark:([\d.]+)"/g)].map(match => Number(match[1])).sort();
  assert.ok(Math.abs((marks[0] / marks[1]) ** 2 - .5) < 1e-9);
  const [, href] = links.find(link => link[2] === '2');
  const {searchParams, hash} = new URL(href.replaceAll('&amp;','&'), 'https://example.invalid/tasks/');
  assert.equal(searchParams.get('domain'), 'Engineering');
  assert.equal(searchParams.get('workflow'), 'Modelling and simulation');
  assert.equal(searchParams.has('level'), false);
  const group = html.split(`class="catalog-group" id="${hash.slice(1)}"`)[1].split('</ul>')[0];
  assert.match(group, /id="brief-a"/);
  assert.match(group, /id="brief-c"/);
  assert.doesNotMatch(group, /id="brief-b"/);
  assert.match(group, />Clear selection<\/a>/);
  assert.doesNotMatch(html,/Tasks per circle|matrix-scale/);
  assert.match(html,/<th scope="col" class="matrix-tally">Tasks<\/th>/);
  const mapGroups = links.map(link => link[1].split('#')[1]).sort();
  assert.deepEqual([...html.matchAll(/data-coverage-group="([^"]+)"/g)].map(link => link[1]).sort(),mapGroups);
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
