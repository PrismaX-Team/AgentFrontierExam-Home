import assert from 'node:assert/strict';
import briefScores from './report-scores.json' with {type:'json'};
import {reportRankings} from './report-rankings.mjs';

// Rank on the original values. Equal display strings can have different ranks.
// A missing score ranks below a rule-assigned zero or a valid zero.
export function rankRound(values) {
  const scores=values.map(v=>v===null ? -1 : v==='zero' ? 0 : v);
  return scores.map((score,i)=>{
    assert.ok(values[i]===null || (Number.isFinite(score) && score>=0 && score<=100));
    const better=scores.filter(s=>s>score).length;
    const tied=scores.filter(s=>s===score).length;
    const display=score<0 ? null : values[i]==='zero' ? '0*' :
      score>0 && score<0.01 ? '<0.01' : score.toFixed(2);
    return [display,1+better+(tied-1)/2];
  });
}

export function scoreMatrix(tasks,results,briefs=briefScores) {
  const models=results.board.map(row=>row.model);
  assert.deepEqual(briefs.models,models,'Unexpected score column order');
  const ids=tasks.filter(task=>!results.public[task.id]).map(task=>task.id);
  assert.deepEqual(Object.keys(briefs.rows).sort(),ids.sort(),'Incorrect set of task results');
  const rows={};
  for(const {id} of tasks){
    const open=results.public[id];
    const rounds=open ? [0,1].map(p=>rankRound(open.scores.map(pair=>pair[p].value))) : briefs.rows[id];
    assert.ok(Array.isArray(rounds) && rounds.length===2,id);
    for(const round of rounds){
      assert.ok(Array.isArray(round) && round.length===models.length,id);
      for(const cell of round){
        assert.ok(Array.isArray(cell) && cell.length===2,id);
        const [score,rank]=cell;
        assert.ok(score===null || (typeof score==='string' && /^(?:0\*|<0\.01|100\.00|\d{1,2}\.\d{2})$/.test(score)),id);
        assert.ok(Number.isFinite(rank) && Number.isInteger(2*rank) && rank>=1 && rank<=models.length,id);
      }
      assert.equal(round.reduce((sum,[,r])=>sum+r,0),models.length*(models.length+1)/2,id);
    }
    rows[id]=rounds;
  }
  for(const [p,key] of ['first','second'].entries()){
    models.forEach((model,i)=>{
      const ranks=tasks.map(({id})=>rows[id][p][i][1]);
      const expected=reportRankings[model][key];
      assert.equal(Number((ranks.reduce((a,b)=>a+b,0)/tasks.length).toFixed(2)),expected.rank,model);
      assert.equal(ranks.filter(r=>r<=2).length,expected.top,model);
      assert.equal(ranks.filter(r=>r>=models.length-1).length,expected.bottom,model);
    });
  }
  return rows;
}
