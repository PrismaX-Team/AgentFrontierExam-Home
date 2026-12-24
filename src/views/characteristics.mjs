import {figureViewer, reportFigure} from './research-figures.mjs';
import {axisLabel,scientificWorkflows} from '../data/taxonomy.mjs';

// Each task contributes once to each family it assesses.
const families = [
  ['Accuracy and fidelity','准确性与保真度',21,[
    ['Numerical accuracy','数值准确性','How closely do the predictions match reference values?','预测值与参考值有多接近？'],
    ['Signal fidelity','信号保真度','How well does the result reproduce a waveform or spectrum?','结果在多大程度上还原了波形或频谱？'],
    ['Structural fidelity','结构保真度','Does the reconstruction preserve spatial relationships?','重建结果是否保留了原有的空间关系？'],
  ]],
  ['Discrimination, ranking and selection','判别、排序与选优',12,[
    ['Classification','分类','Which cases are assigned to the correct class?','哪些样本被分到了正确的类别？'],
    ['Anomaly localization','异常定位','How accurately does the method locate faults?','方法能否准确定位故障？'],
    ['Ranking','排序','How closely does the candidate order match the reference ranking?','候选对象的排序与参考顺序有多一致？'],
    ['Candidate selection','候选筛选','How well do the candidates selected for follow-up perform?','选出的候选对象在后续验证中表现如何？'],
  ]],
  ['Discovery yield and coverage','发现产出与覆盖',3,[
    ['Discovery yield','发现产出','How many distinct hits does the agent find within the query budget?','在规定的查询次数内，找到了多少个不同的目标？'],
    ['Selective coverage','选择性覆盖率','What fraction of trials can the method classify within the error limit?','在错误率限制下，方法能对多少比例的试次作出判断？'],
    ['Replay coverage','复现覆盖率','What fraction of target events can the agent reproduce within the time limit?','在限定时间内，能复现多少比例的目标事件？'],
  ]],
  ['System performance and reliability','系统性能与可靠性',6,[
    ['Resource use','资源消耗','How much of a resource, such as circuit area, does the design use?','设计占用了多少电路面积等资源？'],
    ['Capacity','容量','How many items can the system support at the required quality?','在满足质量要求的条件下，系统可容纳多少个对象？'],
    ['Function','功能','Does the system perform the intended operation?','系统能否完成预期操作？'],
    ['Reliability','可靠性','How consistently does the system work under the specified conditions?','系统在指定条件下能否稳定运行？'],
  ]],
  ['Uncertainty estimation quality','不确定性估计质量',6,[
    ['Error magnitude','误差大小','How closely do estimated errors match observed errors?','估计误差与实际误差有多接近？'],
    ['Error ranking','误差排序','Do larger errors receive higher uncertainty scores?','误差更大的样本是否获得了更高的不确定性评分？'],
    ['Interval calibration','区间校准','How closely does observed coverage match the nominal coverage?','区间的实际覆盖率与标称覆盖率有多接近？'],
  ]],
  ['Bounds and proofs','界限与证明',2,[
    ['Optimality gap','最优性差距','How far is the cost of a feasible solution from a certified lower bound?','可行解的成本与已证明的下界相差多少？'],
    ['Proof progress','证明进度','Which claims have passed formal verification?','哪些命题已经通过形式化验证？'],
  ]],
];

export function characteristics(lang,counts,reportTasks) {
  const zh=lang==='zh', tr=(en,cn)=>zh?cn:en;
  const label=row=>row[Number(zh)];
  const bars=`<ul class="trait-bars">${scientificWorkflows.map(type=>{
    const n=counts.types.get(type);
    return `<li><span>${axisLabel(type,lang)}</span><i aria-hidden="true" style="--count:${n}"></i><b>${n}</b></li>`;
  }).join('')}</ul>`;
  const library=families.map((row,i)=>{
    const [,,count,items]=row;
    return `<details class="attribute-family"${i===0?' open':''}>
      <summary><span>${label(row)}</span><i aria-hidden="true" style="--count:${count}"></i>
        <b>${count} ${tr('tasks','题')}</b></summary>
      <dl>${items.map(item=>`<div><dt>${label(item)}</dt><dd>${tr(item[2],item[3])}</dd></div>`).join('')}</dl>
    </details>`;
  }).join('');
  return `<div id="characteristics" data-catalog-panel style="--report-tasks:${reportTasks}">
    <section class="trait-panel taskonomy" aria-labelledby="taskonomy-heading">
      <header>
        <h2 id="taskonomy-heading">${tr('Taskonomy','任务分类体系')}</h2>
        <p>${tr(`The AFE technical report examines ${reportTasks} research tasks across ten disciplines.`,
          `AFE 技术报告分析了 10 个学科的 ${reportTasks} 道科研任务。`)}</p>
      </header>
      ${reportFigure(tr,'2',{preview:true})}
      <div class="trait-notes">
        <section>
          <h3>${tr('Discipline','学科领域')}</h3>
          <p>${tr('Each sector on the outer ring represents a task. The seven crosses mark life sciences tasks, from predicting protein folding to designing DNA barcodes.',
            '外圈每个扇区代表一道任务。带十字标记的 7 道题属于生命科学，涵盖蛋白质折叠预测、酶变体筛选和 DNA 条形码设计。')}</p>
        </section>
        <section>
          <h3>${tr('Task type','任务类型')}</h3>
          ${bars}
        </section>
        <section>
          <h3>${tr('Research autonomy','研究自主性')}</h3>
          <p>${tr('Every task sets the question and leaves the method open. In the thin-film task, agents also decide which eight of 32 samples to measure again.',
            '所有任务都给定研究问题，方法由智能体自主设计。薄膜任务还要求智能体从 32 个样品中选出 8 个追加测量。')}</p>
        </section>
      </div>
    </section>
    <section class="trait-panel attribute-library" aria-labelledby="library-heading">
      <header>
        <h2 id="library-heading">${tr('Scientific Attribute Library','科学属性库')}</h2>
        <p>${tr('The inner rings group 19 scientific attributes into six families. The coloured bands along the rim show which families contribute to each task’s score.','内圈将 19 项科学属性归为 6 类。沿外缘的色带可以看出，每道题的评分涉及哪些属性类别。')}</p>
      </header>
      ${library}
      <p class="trait-example">${tr('In the EEG task, the method can abstain. Its error rate must stay at or below 20%. Within that limit, the more trials it classifies, the higher its selective coverage.','在脑电任务中，方法可以放弃判断。错误率不得超过 20%，在此前提下，作出判断的试次占比越高，选择性覆盖率就越高。')}</p>
    </section>
    ${figureViewer(tr)}
  </div>`;
}
