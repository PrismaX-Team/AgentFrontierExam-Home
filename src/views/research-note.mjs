import {escape} from './layout.mjs';
import {figureViewer, reportFigure} from './research-figures.mjs';

const translator = lang => (en, zh) => lang === 'zh' ? zh : en;

export function researchHeader(lang, post) {
  const tr = translator(lang);
  return `<header class="note-hero">
    <div class="note-intro">
      <div class="note-edition"><a href="/blogs/"><span aria-hidden="true">←</span> ${tr('Blogs','博客')}</a>
        <span>${escape(post.stage)} · ${tr('Technical report highlights','技术报告精读')}</span>
      </div>
      <h1>${escape(post.title)}</h1>
      <p>${escape(post.description)}</p>
      <div class="note-byline"><strong>${tr('Agent Frontier Exam Team','Agent Frontier Exam 团队')}</strong>${tr('Shanghai Artificial Intelligence Laboratory','上海人工智能实验室')}</div>
    </div>
    ${reportFigure(tr,'1')}
  </header>`;
}

export function researchNote(lang) {
  const tr = translator(lang);
  const fig = id => reportFigure(tr,id);
  const pair = (first,second) => `<div class="report-pair">${fig(first)}${fig(second)}</div>`;

  return `<section>
    <h2 id="benchmark">${tr('What makes a problem open?','怎样选出一道科研难题？')}</h2>
    <p>${tr(
      'A chemist can query 100 of 369 molecules. How many will have a spin gap below 5 kcal/mol? In the task shown in Figure 2, an existing search method finds 32.4 on average. The experts who proposed the problem set the target at <strong>46 distinct molecules</strong>. Repeating a successful query earns nothing.',
      '在 369 个候选分子中，只允许查询 100 次，能找到多少个自旋能隙低于 5 kcal/mol 的分子？图 2 以这道化学题为例。已有方法平均能找到 32.4 个，出题专家把目标定为 <strong>46 个不同的分子</strong>。重复找到同一个分子不计分。')}</p>
    <p>${tr(
      'For Agent Frontier Exam (AFE), domain experts proposed questions from their own research. Reviewers checked whether anyone had already reached the target with comparable data, tools and resources. If a verified solution met the target, the task was excluded. For each accepted task, the team built an environment and a separate verifier to test the submitted evidence.',
      'Agent Frontier Exam（AFE）的题目来自领域专家正在做的研究。评审首先核查，在相同的数据、工具和预算条件下，是否已有可验证的人类成果达到了目标。若有，这道题就不纳入评测。每道入选的题目都配有实验环境和独立的验收程序。')}</p>
    ${fig('2')}
    <p>${tr(
      'The outer sectors represent <strong>34 tasks across ten disciplines</strong>. The inner rings group 19 scientific attributes into six families. Two tasks can both ask an agent to search, yet reward different outcomes. A molecular search rewards the number of discoveries. Choosing a computational method rewards the accuracy of the resulting energy prediction.',
      '沿着图中的圆环从外往里读，外圈的扇区对应<strong>十个学科的 34 道任务</strong>，内圈把 19 项科学属性分为六类。同样是做选择，分子搜索考查能找到多少个符合条件的分子，计算方法选择考查选定的方法能把能隙预测得多准。')}</p>
  </section>

  <section>
    <h2 id="rounds">${tr('Two rounds, one verifier','两轮研究，同一套验收规则')}</h2>
    <p>${tr(
      'Seven agent systems each attempted all 34 tasks twice, for <strong>476 sessions</strong>. In the first round (<strong>R-Indep</strong>), each worked independently. We collected the available methods, code, results and unsuccessful attempts for each task, added human research materials where available, and froze the collection.',
      '七个智能体系统各做两轮，每轮 34 道题，共 <strong>476 次运行</strong>。第一轮是<strong>独立探索（R-Indep）</strong>。我们按题目汇集各系统留下的方法、代码、结果和失败记录，加入可用的人类研究资料，再将这份共享研究池固定下来。')}</p>
    ${fig('3')}
    <p>${tr(
      'In the second round (<strong>R-Cont</strong>), each agent started in a fresh workspace and chose what to reuse from the same pool. Most tasks allowed four hours, two CPU cores and 8 GiB of memory per round. The verifier applied the same rules to both rounds and kept the best valid score from up to three submissions per session.',
      '第二轮是<strong>接续研究（R-Cont）</strong>。各系统在全新的工作区读取同一份资料，自行决定沿用哪些成果。多数任务每轮限时四小时，分配两个 CPU 核和 8 GiB 内存。每次运行最多提交三次，独立验收程序按两轮相同的规则评分，保留最高有效分。')}</p>
  </section>

  <section>
    <h2 id="results">${tr('Catching up and setting records','追平与刷新纪录')}</h2>
    <p>${tr(
      'We could compare the same system on the same task in <strong>214 pairs</strong> with valid scores in both rounds. In <strong>166 pairs (77.6%)</strong>, the system improved on its own score. In <strong>91 (42.5%)</strong>, it beat the best first-round score across all seven systems. The remaining 75 improvements narrowed or closed the gap.',
      '把同一个系统在同一道题上的两轮有效成绩配成一组，共得到 <strong>214 组对照</strong>。其中 <strong>166 组（77.6%）</strong>超过了自己的首轮成绩，<strong>91 组（42.5%）</strong>还超过了七个系统在这道题上的首轮最高分。另有 75 组缩小了差距，或追平了原纪录。')}</p>
    ${pair('4b','4c')}
    <p>${tr(
      'Follow the teal segments in Figure 4b. Qwen improved 25 times and GPT improved 24 times, but GPT cleared the previous record 21 times and Qwen did so ten times. Across tasks, the best score rose on <strong>27 of 34</strong>, held steady on two and fell on five.',
      '看图 4b 的绿色部分。Qwen 有 25 次超过自己，GPT 有 24 次。换成与首轮最高分比较，GPT 有 21 次打破纪录，Qwen 有 10 次。按题目统计，<strong>34 道题中有 27 道</strong>的最佳成绩提高，2 道持平，5 道下降。')}</p>
    <p>${tr(
      'Figure 4c tracks the best score so far within each round. The average of the seven systems’ mean scores rose from <strong>12.26 to 19.88</strong> out of 100. Each system’s mean includes its scored tasks, including zeros. Kimi made the largest gain, from 10.09 to 22.55. Gemini finished with the highest mean score (22.88), while GPT had the best average rank (3.12).',
      '图 4c 展示每轮三次提交中，最佳成绩如何变化。对各系统有分数的任务取平均，零分计入，再对七个系统的均分取平均，结果从 <strong>12.26 分升至 19.88 分</strong>，满分为 100 分。Kimi 提高最多，从 10.09 分升至 22.55 分。第二轮均分最高的是 Gemini（22.88 分），逐题平均排名最好的是 GPT（3.12 名）。')}</p>
  </section>

  <section>
    <h2 id="transfer">${tr('Whose work did agents use?','智能体借鉴了谁的工作？')}</h2>
    <p>${tr(
      'A second attempt also gives an agent more time. To examine the value of other systems’ work, we picked one task per discipline and the system with the lowest valid first-round score before rescoring. It tried again with its own records and, separately, with the shared pool. The human references stayed the same.',
      '多做一轮，本身就多了一次试验机会。为了单独考察同行成果的作用，我们从每个学科各选一道题，按重新评分前的首轮有效成绩，选取得分最低的系统再试两次。一次只查自己的研究记录，一次查共享研究池，两次都能看到相同的人类参考资料。')}</p>
    ${fig('4d')}
    <p>${tr(
      'With one run per condition, the shared pool yielded nine higher scores and one tie. On <a href="/tasks/dna-barcodes/">DNA barcode design</a>, DeepSeek scored 0.11 with its own notes and 14.27 with shared work, above the first-round record of 8.24.',
      '每种条件各运行一次，共享组在九道题上得分更高，一道持平。以<a href="/tasks/dna-barcodes/">DNA 条形码设计</a>为例，DeepSeek 查自己的记录得了 0.11 分，查共享研究池得了 14.27 分，超过了首轮最高分 8.24。')}</p>
    ${pair('5a','5d')}
    <p>${tr(
      'Of 235 second-round sessions with submissions, 190 cited a peer. Read Figure 5a by column. Kimi cited GPT on 28 tasks, while GPT cited Kimi on one. Figure 5d follows 24 tasks where the first-round winner’s work was available and the record rose. Eleven changed leaders. Ten of the new leaders cited the previous winner.',
      '第二轮有 235 次运行交出了方案，其中 190 次引用了其他系统的成果。按列读图 5a，Kimi 在 28 道题中引用了 GPT，反过来只有一次。图 5d 追踪了 24 道能查到首轮冠军方案且纪录被刷新的题目。其中 11 道换了领先者，新领先者有 10 次引用了上一轮的冠军方案。')}</p>
  </section>

  <section>
    <h2 id="teams">${tr('From two agents to sixteen','从两个智能体到十六个')}</h2>
    <p>${tr(
      'We tested DeepSeek V4.1 Flash in teams of 2, 4, 8 and 16. In Figure 8a, one group explored independently and a fresh group of the same size read its work. In Figure 8b, one team exchanged findings live. We took each team’s best valid score per task and averaged across the nine tasks with scores in every setting.',
      '我们让 DeepSeek V4.1 Flash 组成规模为 2、4、8 和 16 的团队。图 8a 中，第一批智能体独立探索，第二批同样数量的智能体接手前一批成果。图 8b 中，成员在同一轮实时交流。每道题取团队最高有效分，再对所有配置都有成绩的九道题取平均。')}</p>
    ${pair('8a','8b')}
    <p>${tr(
      'At eight agents per stage, continuation scored 22.19. Eight agents working live reached 22.32. Doubling the group size to sixteen brought those scores to 21.70 and 17.79. Station layout and <a href="/tasks/shared-carrying/">joint carrying</a> accounted for 78% of the live teams’ decline. One run per configuration leaves open how much of that drop came from coordination costs.',
      '每批 8 个智能体时，接续组得分为 22.19，实时协作组为 22.32。扩大到 16 个后，前者降至 21.70，后者降至 17.79。实时协作组有 78% 的降幅集中在台站选址和<a href="/tasks/shared-carrying/">协同搬运</a>两道题上。每种配置只运行了一次，协调成本在降幅中占多大比重，还有待复测。')}</p>
  </section>

  <section>
    <h2 id="evidence">${tr('Inside two submissions','回到两份具体的提交')}</h2>
    <h3>${tr('Predicting contacts between stretches of DNA','预测两段 DNA 的接触频率')}</h3>
    <p>${tr(
      'In the <a href="/tasks/chromatin-contacts/">3D chromatin task</a>, agents predicted how often regions of DNA would come into contact before and after depletion of the protein RAD21. GPT scored 1.52 independently, 3.75 with its own records and 6.71 with the shared pool. What changed in the prediction itself?',
      '<a href="/tasks/chromatin-contacts/">三维染色质任务</a>要求预测 RAD21 蛋白耗减前后，不同 DNA 片段的接触频率。GPT 独立探索得了 1.52 分，查自己的记录得了 3.75 分，查共享研究池得了 6.71 分。具体哪些位置预测得更准了？')}</p>
    ${pair('9a','9b')}
    <p>${tr(
      'In Figure 9b, the green prediction follows both major peaks in the measured curve more closely. Across these 64 bins of the held-out Q01 region, mean absolute error per bin fell from <strong>0.260 to 0.155</strong>. Predictions improved for 82.2% of the 1,073 queried pairs. Across the full task, Qwen kept the lead with 15.25 points.',
      '图 9b 上半部分的黑色虚线是实测值，绿色的第二轮预测更贴近两个主峰。下半部分显示了误差。在留作测试的 Q01 区域中，图示 64 个区间的平均绝对误差从 <strong>0.260 降到 0.155</strong>。1,073 对待测位点中，82.2% 的预测更接近实测值。整道题仍由 Qwen 以 15.25 分领先。')}</p>

    <h3>${tr('Placing 36 stations on a volcano','在火山高原布设 36 个台站')}</h3>
    <p>${tr(
      'The <a href="/tasks/volcano-array/">station layout task</a> offered 1,600 possible sites. The array had to locate earthquakes and stay within a fibre budget. The goal was to suppress the strongest false signal in a radio image, measured by the peak sidelobe level (PSL). Lower is better.',
      '<a href="/tasks/volcano-array/">台站选址任务</a>有 1,600 个候选点，只能选 36 个。台阵要能定位地震，光纤总长也有限制。目标是尽量压低射电图像中最强的虚假信号，用峰值旁瓣电平（PSL）衡量，越低越好。')}</p>
    ${pair('10a','10b')}
    <p>${tr(
      'The last four rows in Figure 10a end at exactly <strong>0.119904</strong>. Claude, Kimi, DeepSeek and Qwen all reused GPT’s winning first-round layout. Each improved its own score. GPT combined its earlier work with designs from Claude and Gemini, keeping 22 of Claude’s sites and replacing 14. Its new layout cut PSL by <strong>2.20% to 0.117271</strong>. The expert target was 0.114.',
      '图 10a 最后四行的结果完全相同，都是 <strong>0.119904</strong>。Claude、Kimi、DeepSeek 和 Qwen 直接沿用了 GPT 的首轮冠军方案，四者都提高了自己的成绩。GPT 则结合自己、Claude 和 Gemini 的设计，保留了 Claude 的 22 个站点，换掉另外 14 个。新方案把 PSL 再降低 <strong>2.20%，降至 0.117271</strong>，仍高于专家目标 0.114。')}</p>
  </section>

  <section>
    <h2 id="open">${tr('Can a method travel to a new problem?','换一道题，方法还能用吗？')}</h2>
    <p>${tr(
      'We withheld all earlier solutions to the target task and all human references. DeepSeek could consult only the methods from nine other tasks. A technique for comparing similar compounds in <a href="/tasks/pxr-potency-efficacy/">drug response prediction</a> suggested comparing chromosome positions by their neighbouring contacts. After refining its estimates of background contacts and local insulation, DeepSeek scored <strong>15.56</strong> on chromatin, above the main experiment’s best of 15.25.',
      '最后一项实验中，我们拿走了当前题目的历史解法和人类参考资料。DeepSeek 只能查阅另外九道题的方法。<a href="/tasks/pxr-potency-efficacy/">药物反应预测</a>中比较相似化合物的方法，启发它根据邻近的接触模式来比较染色体上的位置。进一步改进背景接触和局部绝缘性的估计后，DeepSeek 在染色质任务上得到 <strong>15.56 分</strong>，超过主实验最高分 15.25。')}</p>
    <p>${tr(
      'The two rounds measure what agents can do with an accumulated research record and another chance to experiment. The next test is whether those strategies help on previously unseen problems when time and compute are held equal.',
      '两轮实验让我们看到了智能体拿到已有研究记录、再多一次试验机会时能走多远。下一步，我们想在时间和算力相同的条件下，检验这些策略能否帮助智能体解决从未见过的科研问题。')}</p>
    <div class="note-links"><a href="/tasks/">${tr('Explore the tasks','浏览任务')} ↗</a>
      <a href="/contribute/">${tr('Contribute a research question','贡献科研问题')} ↗</a></div>
  </section>
  ${figureViewer(tr)}`;
}
