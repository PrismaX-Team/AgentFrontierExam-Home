// Only quotations of numerical values here. Comparison conditions are as important
// as the number. Values and reference descriptions come from the released tasks.
export const evidence={
  'mof-adsorption-energy': [
    ['Adsorption energy error','吸附能误差'],
    ['Predict the energy after relaxation for large metal–organic frameworks. The mean absolute error is measured in electron volts. Lower is better.','预测大尺寸金属有机框架弛豫后的吸附能。以电子伏特衡量预测值与参考值之间的平均绝对误差，越小越好。'],
    ['0.179 eV · EquiformerV2-Large on ODAC23. This published reference used additional training information and was not rerun under the task budget. A zero error gives 100 points.','0.179 eV，来自 ODAC23 的 EquiformerV2-Large。文献方法使用额外训练信息，未在本题预算下复跑。误差为零时得 100 分。']
  ],
  'reaction-barriers':[
    ['Reaction barrier error','反应能垒误差'],
    ['Estimate the forward energy barrier from the geometry of each reaction’s endpoints. Lower mean absolute error in electron volts is better.','根据反应开始和结束时的结构估计正向反应能垒。以电子伏特计，平均绝对误差越小越好。'],
    ['0.41108 eV · The task authors recorded this ExtraTrees result on the same 287 test reactions. A zero error gives 100 points.','0.41108 eV，原作者用 ExtraTrees 在同一批 287 个测试反应上的记录。误差为零时得 100 分。']
  ],
  'brain-signal-gating':[
    ['Coverage under a risk limit','错误率受限时的覆盖率'],
    ['Make as many useful decisions as possible while keeping errors within the specified limit. A subject above 20% error contributes zero coverage. The score is 100 times the square of average coverage over the ten episodes.','在规定的错误率限制内，尽量多做有效判断。单名受试者的错误率超过 20% 时，其覆盖率计零。分数为十段平均有效覆盖率的平方乘 100。'],
    ['15.27% coverage · A recorded threshold method calibrated on the first session of the same task.','覆盖率 15.27%，来自同题中使用第一阶段数据校准的阈值方法。']
  ],
  'dna-barcodes':[
    ['Distinct labels','可区分的标签数'],
    ['Maximize the number of short labels while meeting both quality limits. A higher count approaches the 100-point limit without reaching it.','满足两项质量限制，尽可能增加可区分的短标签数量。分数随数量增加而逼近 100，有限数量达不到满分。'],
    ['158 labels · Expert target proposed by the author. No measured result confirms this target.','158 个标签是作者提出的专家目标，尚无实测达成记录。']
  ],
  'volcano-array':[
    ['Image interference','成像干扰'],
    ['Reach the engineering target of 0.114 or less for the strongest false signal, subject to spacing, coverage, fiber and earthquake-location limits. The score approaches 100 asymptotically.','工程目标是把最强干扰信号压到 0.114 或以下，同时满足间距、覆盖、布线和地震定位限制。百分制分数可以逼近 100，达到工程目标仍有改进空间。'],
    ['0.120798 · Best feasible value reported by the contributor. The layout and runtime were unavailable for independent verification.','0.120798，供题者报告的最佳合规值。缺少布局和耗时，未独立复核。']
  ],
  'pxr-potency-efficacy':[
    ['Joint prediction and selection','联合预测与筛选'],
    ['Identify both response profiles while meeting two overall prediction-error limits. Full credit requires every condition to hold.','找出两类目标响应，同时控制两项整体预测误差。全部达标才可满分。'],
    ['No confirmed human reference. The historical single hit came from a model. Earlier submissions were rescored.','尚无可确认的人类参照。历史记录中的单项命中来自模型。这里使用旧答卷重评成绩。']
  ],
  'insurance-risk':[
    ['Distance to the lowest cost','离最低成本的距离'],
    ['Submit a contract and a lower bound on achievable cost. Numerical checks can establish an approximation. A proof of exact optimality requires separate verification.','交付合同和可达到成本的下界。数值检查可以验证近似程度，精确最优仍需单独核验证明。'],
    ['The authors’ optimal monotone contract guarantees no saving across the full range, worth zero under the current rule. This is a theoretical reference for a restricted class.','供题方推导的最优单调合同在全区间的保证节约为零，新规则下对应零分。它只代表这一类合同的理论结果。']
  ],
  'fixed-point-filters':[
    ['Correctness, area and timing','正确性、面积与时序'],
    ['All 24 cases must compute exactly. Minimize adders in eight small cases and meet both area and timing limits in at least 14 of the other 16.','24 个用例须全部正确。8 个小例使用最少加减器，其余 16 例中至少 14 例同时满足面积和时序目标。'],
    ['0.58 progress, worth 60 points · Expert estimate without a measured human run. Earlier designs were rescored.','进度 0.58 对应 60 分，来自专家估计，没有人类实测。这里使用原有设计的重评成绩。']
  ],
  'shared-carrying':[
    ['Safe deliveries and accurate forecasts','安全通过和位置预报'],
    ['Deliver all 216 loads safely and forecast both openings on time. The root mean square error of all 432 forecasts must be at most 4 cm for full credit.','安全送达全部 216 件载荷，按时预测两处开口。满分要求全部 432 次位置预报的均方根误差不超过 4 厘米。'],
    ['60 points · An estimate. The exploratory trials used weaker disturbances. The main results include re-evaluation of archived submissions.','60 分是估计值。早期试验的干扰较弱。主实验包含对归档答卷的复评。']
  ],
  'chromatin-contacts':[
    ['Transfer to unseen regions','向未见区域迁移'],
    ['Estimate contact changes at unseen locations. A score of 100 is a mathematical ceiling requiring all four components to reach one.','预测未见区域的接触变化。100 分是数学上限，要求四个分量均为 1。'],
    ['The authors’ spline regression achieved 0.2990 on a development replay. This reference predates the revised scoring rule and is not directly comparable to the points below.','作者的样条回归在开发回放中记录为 0.2990，早于计分规则修订，不能直接与本页百分制成绩比较。']
  ]
};
