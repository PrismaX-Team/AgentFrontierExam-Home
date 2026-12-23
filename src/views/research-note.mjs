import results from '../data/results.json' with {type:'json'};
import swarm from '../data/swarm.json' with {type:'json'};
import replays from '../data/replays.json' with {type:'json'};
import contours from '../data/contours.json' with {type:'json'};

// Render every reported number from the same local snapshot as the explorer.
export function researchNote(lang) {
  const zh=lang==='zh', tr=(en,cn)=>zh?cn:en;
  const {pairs,counts,common,extended,board,complete}=results;
  const n=(v,d=2)=>v.toFixed(d);
  const selected=id=>replays[id].GPT.map(run=>run.find(s=>s.selected));
  const sites=selected('volcano-array'), tray=selected('shared-carrying');
  const layouts=sites.map(({layout,raw,value},k)=>`<figure>
    <svg viewBox="-11 -11 22 22" aria-hidden="true"><g transform="scale(1 -1)">
      <g fill="none" stroke="currentColor" opacity=".45">${contours.map(({meters,d})=>`<path stroke-width="${meters%50?.043:.071}" d="${d}"/>`).join('')}</g>
      <g fill="currentColor" stroke="var(--paper)" stroke-width=".07">${layout.map(([x,y])=>`<circle cx="${x}" cy="${y}" r=".184"/>`).join('')}</g>
    </g></svg>
    <figcaption><b>${k?tr('With prior work','共享研究'):tr('Independent','独立研究')} · ${n(value)}</b>
    <span>${tr('Interference','干扰')} ${n(raw[0],6)}</span></figcaption>
  </figure>`).join('');
  const count=([a,b])=>[a,b].map(obj=>Math.round(obj.raw[0]*216));
  const [a,b]=count(tray);
  const med=swarm['shared-carrying'].groups;
  const sampleScore=rows=>[0,1].map(i=>n(rows.reduce((sum,r)=>sum+(i?r.second:r.first),0)/rows.length)).join(' → ');
  const outcomes=[
    [pairs.up,tr('Improved','提高')],[pairs.tie,tr('Tied','持平')],[pairs.down,tr('Declined','下降')]
  ];
  const summary=`<figure class="pair-figure">
    <svg viewBox="0 0 650 134" aria-hidden="true">${Array.from({length:pairs.total},(_,i)=>{
      const k=i<pairs.up?0:i<pairs.up+pairs.tie?1:2;
      const [x,y]=[9+(i%37)*17.52,12+Math.floor(i/37)*21];
      return k===2?`<path fill="var(--gold)" d="M${x} ${y-7}l7 7-7 7-7-7Z"/>`:k===1?
        `<path stroke="var(--muted)" stroke-width="2.5" d="M${x-5} ${y}h10"/>`:
        `<circle cx="${x}" cy="${y}" r="5.35" fill="var(--green)"/>`;
    }).join('')}</svg>
    <figcaption>${outcomes.map(([v,key],i)=>`<span><i aria-hidden="true">${['●','–','◆'][i]}</i> ${v} ${key}</span>`).join('')}</figcaption>
  </figure>`;
  const sample=`<div class="study-samples">
    <a href="/leaderboard/?scope=strict"><span>${tr(`${common.length} tasks with matching versions`,`${common.length} 道同版题`)}</span><strong>${sampleScore(board)} ↗</strong></a>
    <a href="/leaderboard/?scope=complete"><span>${tr(`${extended.length} tasks with complete scores`,`${extended.length} 道成绩完整的题目`)}</span><strong>${sampleScore(complete)} ↗</strong></a>
  </div>`;
  const m=med.first8.revised??med.first8,l=med.live8.revised??med.live8;
  const lede=tr(
    `A team is building a telescope on a simulated volcanic plateau. It has 1,600 possible sites and enough equipment for 36. Move a station and a false signal can weaken. The same move can add kilometers of cable or make an earthquake harder to locate. Which layout would you build?`,
    `设想你要在一片模拟火山高原上建一座射电望远镜。手里有 1,600 个备选位置，设备只够装 36 个站。挪动一个站，图像里的假信号可能变弱，光纤却要多铺几公里，地震定位也可能变差。你会把站建在哪里？`);
  return `<p class="article-lede">${lede}</p>
  <p>${tr('Now give a second researcher the same problem and the methods tried by the first. Can they find a better layout? Agent Frontier Exam asks this question across ten fields. We study what a single agent can achieve, how much progress survives the handoff to another round, and what changes when several agents work together.', '再把这道题交给第二位研究者，同时提供前人试过的方法。它能选出更好的位置吗？Agent Frontier Exam 把这个问题带到十个领域。我们关心单个智能体能做成什么，前一轮的研究能为下一轮带来多少进展，以及多个智能体同时工作时又会发生什么。')}</p>
  <h2 id="evidence">${tr('What counts as progress?','怎么判断研究有进展？')}</h2>
  <p>${tr('A researcher can hand an agent a demanding workflow or a question where the goal remains open. In both cases, the task specifies the evidence that would count. Here the agent must submit actual locations. An independent program recomputes image interference, cable length and location accuracy from those coordinates.', '研究者可以把一段需要专业判断的工作交给智能体，也可以提出一个至今没有达到预期目标的问题。两种题都要先约定验收证据。比如台站选址，智能体要交出具体站点，独立的评分程序用这些坐标重新计算成像干扰、光纤长度和地震定位精度。')}</p>
  <div class="article-maps">${layouts}</div>
  <p class="figure-source">${tr('GPT 6.2 · Best valid layout in each round. Each dot is one station. Contours show the same simulated terrain.','GPT 6.2 每轮最佳有效布局。每个点代表一个站，等高线表示同一片模拟地形。')}</p>
  <p>${tr(`In this example the strongest false signal fell from ${n(sites[0].raw[0],6)} to ${n(sites[1].raw[0],6)}. The target was 0.114 or less, with all constraints satisfied. This is measurable progress with a gap still to close.`,`这次对照中，最强假信号从 ${n(sites[0].raw[0],6)} 降到 ${n(sites[1].raw[0],6)}。验收要求是满足所有限制，并将假信号压到 0.114 或以下。改进有多大，离目标还差多少，都可以直接核对。`)}
  <a href="/replays/?task=volcano-array&amp;model=GPT">${tr('Replay all six layouts','回放六版布局')} ↗</a></p>
  <h2 id="rounds">${tr('Two rounds on the same problems','同一道题，做两轮')}</h2>
  <p>${tr('Seven models tackle 35 tasks. In the first round they work independently. In the second, agents receive available methods from the first round and human research references where supplied. Each run allows up to three submissions. We usually keep the best valid submission within each run. Archived filter designs kept their original version choices when rescored.', '七个模型分别解答 35 道题。首轮各自独立探索。第二轮，智能体可以查阅首轮留下的可用方法，题目有人类研究资料时也会一并提供。每场最多交三版，通常选同一场里最好的有效版本。滤波器题重评时保留了原来的选卷。')}</p>
  <p>${tr(`Take one model on one task and compare its two rounds. We have ${pairs.total} such comparisons with a valid result on both sides. The mean score rose from ${n(pairs.first)} to ${n(pairs.second)} out of 100. Each symbol below is one comparison.`,`把一个模型在同一道题的两轮表现放在一起算一组。两轮都有有效成绩的共 ${pairs.total} 组，百分制均分从 ${n(pairs.first)} 提高到 ${n(pairs.second)}。下图每个符号代表一组。`)}</p>
  ${summary}
  <p>${tr(`The tasks behind those averages vary by model. For a like-for-like comparison we can keep the ${extended.length} tasks with valid results from every model in both rounds. A stricter comparison also requires the same task version at solving and scoring. The direction of change persists in both samples.`,`不同模型有效作答的题目有差异。要比较模型，可以只看所有模型两轮都有效的 ${extended.length} 题，也可以再收紧条件，要求作答与评分使用同一题目版本。两种取法下，第二轮的整体均分都有提高。`)}</p>
  ${sample}
  <p>${tr(`The snapshot covers ${counts.valid} valid runs, ${counts.invalid} invalid submissions and ${counts.zero} rule-based zeros. We keep those categories separate. Several tasks were rescored using archived submissions. Tools, connectivity and budgets vary across tasks and batches. These comparisons measure the observed change and cannot isolate how much came from shared methods alone.`,`这一版记录包括 ${counts.valid} 场有效成绩、${counts.invalid} 场无效交卷和 ${counts.zero} 场按规则判零。三者分开统计。部分题目用旧答卷重新计分，作答工具、联网条件和预算也随题目和批次变化。我们能看见两轮之间的变化，单靠这组对照还无法拆出其中多少来自方法共享。`)}</p>
  <h2 id="teams">${tr('When agents work together','多个智能体同时研究')}</h2>
  <p>${tr(`Consider another task. Two partners carry a tray through narrow openings, and only one can see the route. GPT 6.2’s chosen submissions made ${a} and ${b} successful deliveries out of 216. Forecasting the openings accurately is a second requirement. A better delivery count alone cannot earn full credit.`,`再看协同搬运。两位搭档抬着托盘穿过狭窄的开口，只有一位能看见路线。GPT 6.2 的两轮计分版分别在 216 次运送中成功了 ${a} 次和 ${b} 次。验收还要求准确预报开口的位置，送达次数增加只能说明其中一项有了进步。`)}</p>
  <p>${tr('The agents in our separate team experiment are researchers solving the problem. The partners carrying the tray are part of the simulation. Across ten tasks we tested groups of 2, 4, 8 and 16 DeepSeek V4.1 Flash agents working separately, reading a fixed archive or exchanging ideas live.', '这里有两种合作。托盘两端的搭档是模拟世界里的角色。协作实验里的智能体则是设计搬运方案的研究者。我们在十道题上用 DeepSeek V4.1 Flash 组成 2、4、8、16 人的研究团队，分别让它们独立作答、查阅固定资料或边做边交流。')}</p>
  <p>${tr(`For eight agents on the tray task, the best independent result was ${n(m.best)} and the best live result was ${n(l.best)}. The corresponding medians were ${n(m.median)} and ${n(l.median)}. Only six independent agents had valid scores, compared with all eight live agents. The highest-scoring independent agent also had more memory. These differences matter when interpreting the medians.`,`搬运题上，八人独立组和八人实时协作组的最佳成绩分别为 ${n(m.best)} 和 ${n(l.best)}，中位数却分别为 ${n(m.median)} 和 ${n(l.median)}。独立组有六人拿到有效成绩，实时组八人全都有分。独立组最高分的成员还增加过内存。解读中位数时，要把这些条件也算进去。`)}
  <a href="/leaderboard/?view=swarm&amp;task=shared-carrying&amp;size=8&amp;metric=median">${tr('Explore Agent Swarm','查看协作对照')} ↗</a></p>
  <h2 id="open">${tr('Study the evidence','从交卷继续追问')}</h2>
  <p>${tr('The ten open tasks include instructions, comparisons and a replay of submitted versions. The remaining 25 have short descriptions. Replays align submissions by order and show recorded elapsed times. They document the artifacts and measurements available to us.','十道开放题提供题面、成绩对照和逐版回放，其余 25 题提供简介。回放按交卷顺序对齐，标出有记录的用时，依据是实际交付物和核验结果。')}
  <a href="/tasks/#open-tasks">${tr('Browse open tasks','浏览开放题目')} ↗</a></p>
  <p class="figure-source">${tr('Research preview · Main experiment snapshot','研究预览 · 主实验数据截点')} ${results.date} ${results.stamp.slice(11,16)} HKT. ${tr('The team study includes 22 December rescoring and the original 21 December results.','协作实验同时展示 12 月 22 日的重评分和 12 月 21 日的原始成绩。')}</p>`;
}
