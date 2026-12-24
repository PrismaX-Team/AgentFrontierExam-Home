import {test} from 'node:test';
import assert from 'node:assert/strict';
import {rankRound,scoreMatrix} from '../src/data/score-matrix.mjs';
import briefs from '../src/data/report-scores.json' with {type:'json'};
import tasks from '../src/data/tasks.json' with {type:'json'};
import results from '../src/data/results.json' with {type:'json'};

test('calculate ranks before rounding and distinguish missing, valid and rule-based zero scores',()=>{
  assert.deepEqual(rankRound([40.9636,40.9556,0.0005,0,'zero',null,null]),[
    ['40.96',1],['40.96',2],['<0.01',3],['0.00',4.5],['0*',4.5],[null,6.5],[null,6.5]
  ]);
});

test('the full leaderboard includes the 24 briefs in both rounds with no submission records',()=>{
  const rows=scoreMatrix(tasks,results);
  assert.equal(Object.keys(rows).length,34);
  assert.equal(Object.keys(briefs.rows).length,24);
  assert.deepEqual(rows['binary-crystal-heat-transport'][1],[
    ['9.33',5],['19.37',3],['23.46',2],['15.84',4],['27.06',1],['3.07',7],['5.36',6]
  ]);
  assert.deepEqual(rows['density-functional-selection'][1][0],['13.16',1]);
  assert.deepEqual(rows['spin-gaps-new-ligands'][1][6],['20.98',1]);
  assert.deepEqual(rows['dna-barcodes'][0][4],['8.24',1.5]);
  assert.deepEqual(rows['insurance-risk'][0][4],['40.96',2]);
  assert.deepEqual(rows['insurance-risk'][0][6],['40.96',1]);
  assert.equal(Object.keys(results.public).length,10);
});

test('reject incomplete rows, swapped model order, excess score precision and incorrect ranks',()=>{
  for(const mutate of [
    b=>delete b.rows['binary-crystal-heat-transport'],
    b=>b.rows['spin-gaps-new-ligands'].pop(),
    b=>b.models.reverse(),
    b=>b.rows['density-functional-selection'][0].pop(),
    b=>b.rows['density-functional-selection'][0][0][0]='1.2345',
    b=>b.rows['density-functional-selection'][1][0][1]=5,
  ]){
    const copy=structuredClone(briefs);
    mutate(copy);
    assert.throws(()=>scoreMatrix(tasks,results,copy));
  }
});
