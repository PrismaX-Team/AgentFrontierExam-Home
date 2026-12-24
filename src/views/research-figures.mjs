import {escape} from './layout.mjs';
// Full-page renders of the exact PDF panels included in the AFE manuscript.
// Numbers follow the numbered LaTeX captions (the overall score chart is unnumbered).
const figures = {
  '1': ['Fig1-frontier-v13-print',1760,991,
    'Agent Frontier Exam', 'Agent Frontier Exam 概览',
    'Earlier human and agent findings guide successive attempts to reach a scientific target.',
    '人类与智能体已有的研究成果为后续探索提供依据，逐轮接近科学目标。'],
  '2': ['afe_task_construction_20261222',2160,1425,
    'Task construction and scientific attributes', '任务构建与科学属性',
    'A molecular search problem goes through four stages of review. The wheel maps 34 tasks to six families of scientific attributes.',
    '分子搜索任务从提出到准入的四个阶段，圆环标出 34 道题各自考查的科学属性。'],
  '3': ['evaluation-framework',2160,992,
    'Cumulative research evaluation', '累积式科研评测',
    'Seven systems work independently, then consult a shared research pool. Both rounds use the same verifier.',
    '七个系统先独立探索，再利用共享研究池接续研究。两轮使用同一套验收规则。'],
  '4b': ['afe_progress_b',1180,791,
    'Outcomes for 214 valid pairs', '214 组有效对照的结果',
    '91 results beat the first-round record, 75 beat only the system’s own score and 48 did not improve.',
    '91 组超过首轮最佳，75 组只超过自己，48 组持平或下降。'],
  '4c': ['afe_progress_c',1580,730,
    'Scores over six submissions', '两轮各三次提交的得分变化',
    'Each line tracks the mean best score so far within each round. Gemini finished at 22.88, Kimi at 22.55 and GPT at 22.30.',
    '每条线表示本轮截至该次提交的最佳成绩均值。第二轮结束时 Gemini 为 22.88，Kimi 为 22.55，GPT 为 22.30。'],
  '4d': ['afe_progress_d',1970,585,
    'Personal and shared research pools', '个人记录与共享研究池',
    'With access to shared work, nine scores rose and one stayed the same. The largest gain was 15.07 points on station layout.',
    '查阅共享研究池后，九道题得分提高，一道持平。台站选址增幅最大，提高了 15.07 分。'],
  '5a': ['afe_transfer_a',1350,865,
    'Who cited whom', '各系统之间的引用',
    'Rows identify first-round sources and columns identify second-round users. Kimi cited GPT on 28 tasks and GPT cited Kimi on one.',
    '行是首轮成果来源，列是第二轮引用方。Kimi 在 28 道题中引用 GPT，反向引用仅一次。'],
  '5d': ['afe_transfer_d',1220,1001,
    'Changes in task leaders', '各任务领先者的变化',
    'Of the 24 tasks with an available winning submission and a new record, 11 changed leaders. Ten new leaders cited the previous winner.',
    '在有首轮冠军方案可查且刷新了纪录的 24 道题中，11 道更换了领先者，其中 10 位新领先者引用了上轮冠军。'],
  '8a': ['afe_swarm_a',1420,797,
    'Independent work and continuation', '先独立探索，再分组接续',
    'Mean best scores in continuation at 2, 4, 8 and 16 agents per stage were 12.34, 18.47, 22.19 and 21.70.',
    '每批 2、4、8、16 个智能体的接续组平均最佳得分依次为 12.34、18.47、22.19 和 21.70。'],
  '8b': ['afe_swarm_b',930,825,
    'Live collaboration', '实时协作',
    'Live teams of 2, 4, 8 and 16 averaged 11.13, 15.34, 22.32 and 17.79 points respectively.',
    '2、4、8、16 个智能体实时协作时，平均最佳得分依次为 11.13、15.34、22.32 和 17.79。'],
  '9a': ['case9_scores',1150,942,
    'Chromatin prediction scores', '染色质接触预测得分',
    'Qwen led both rounds, rising from 12.58 to 15.25. Three systems improved and four declined.',
    'Qwen 两轮都领先，得分从 12.58 升至 15.25。三个系统得分提高，四个下降。'],
  '9b': ['case9_profile',1200,962,
    'Predictions and observations at Q01', 'Q01 区域的预测值与实测值',
    'The top panel overlays GPT’s two predictions and observations in 64 bins. The lower panel shows mean absolute error for each bin.',
    '上图是 GPT 在 64 个区间内的两次预测与实测曲线，下图是各区间的平均绝对误差。'],
  '10a': ['case10_psl',1300,746,
    'Peak sidelobe level by system', '各系统的峰值旁瓣电平',
    'Four systems matched 0.119904. GPT lowered its own record to 0.117271. The expert target is 0.114.',
    '四个系统追平了 0.119904 的首轮纪录。GPT 将纪录降至 0.117271，专家目标为 0.114。'],
  '10b': ['case10_layouts',1190,872,
    'Starting and final station layouts', '初始布局与最终选址',
    'The Y-shaped starter is on the left. The blue rings on the right mark 22 sites GPT kept from Claude’s design.',
    '左侧为初始的 Y 形布局。右侧的蓝圈标出 GPT 从 Claude 方案中保留的 22 个站点。'],
};

export function reportFigure(tr, id, {preview = false} = {}) {
  const [file,width,height,en,zh,altEn,altZh] = figures[id];
  const src = `/assets/report/${file}.png`;
  const number = tr(`Fig. ${id}`,`图 ${id}`);
  const title = escape(tr(en,zh));
  return `<figure class="report-figure" id="fig-${id}">
    <a href="${src}" data-report-figure="${number} · ${title}" aria-label="${tr('Enlarge','放大')} ${number} · ${title}">
      <img src="${src}" width="${width}" height="${height}" alt="${escape(tr(altEn,altZh))}" ${id==='1'?'fetchpriority="high"':'loading="lazy"'} decoding="async">
    </a>
    <figcaption><strong>${number}</strong> <span>${preview ? tr('AFE technical report','AFE 技术报告') : title}</span>
      ${preview ? `<span class="figure-expand">${tr('View full figure','查看完整原图')}</span>` : ''}
      <svg width="16" height="16" viewBox="0 0 20 20" aria-hidden="true" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round"><path d="M3 8V3h5m4 0h5v5m0 4v5h-5m-4 0H3v-5"/></svg>
    </figcaption>
  </figure>`;
}

export function figureViewer(tr) {
  return `<dialog class="report-viewer" aria-labelledby="view-caption">
    <div class="view-toolbar">
      <strong id="view-caption" aria-live="polite"></strong>
      <button type="button" data-view="previous" aria-label="${tr('Previous figure','上一张图')}">←</button>
      <button type="button" data-view="next" aria-label="${tr('Next figure','下一张图')}">→</button>
      <button type="button" data-view="zoom" aria-pressed="false" aria-label="${tr('Zoom figure','缩放图片')}">
        <svg width="21" height="21" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.7" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="M15 15l6 6M6.5 10h7"/><path class="zoom-plus" d="M10 6.5v7"/></svg>
      </button>
      <button type="button" data-view="close" aria-label="${tr('Close figure','关闭图片')}" autofocus>×</button>
    </div>
    <div class="view-canvas"></div>
  </dialog>`;
}
