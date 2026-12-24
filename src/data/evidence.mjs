// AFE v1.0 appendix, Task-specific milestones and score transformations.
// The human milestone and the full-credit endpoint are distinct.
export const evidence={
  'mof-adsorption-energy': [
    ['Adsorption energy error','吸附能误差'],
    ['The verifier measures mean absolute error across 1,768 adsorption energies. A lower error earns a higher score.','验收程序计算 1,768 个吸附能预测值的平均绝对误差，误差越小，得分越高。'],
    ['An error of 0.10 eV earns 36.00 points.','平均绝对误差为 0.10 eV 时，得 36.00 分。']
  ],
  'reaction-barriers':[
    ['Reaction barrier error','反应能垒误差'],
    ['The score depends on the mean absolute error in forward barriers across 287 reactions. Zero error earns full credit.','验收程序统计 287 个反应的正向能垒预测值与参考值的平均绝对误差，零误差对应满分。'],
    ['An error of 0.20 eV earns 25.00 points.','平均绝对误差为 0.20 eV 时，得 25.00 分。']
  ],
  'brain-signal-gating':[
    ['Coverage under a risk limit','错误率受限时的覆盖率'],
    ['Coverage is the fraction of trials classified. It counts as zero if the error rate exceeds 20% for a subject in a session. The score uses the mean effective coverage across ten subject–session pairs.','覆盖率是作出分类的试次占比。若某名受试者在一次记录中的错误率超过 20%，该次覆盖率计零。得分取决于 10 组记录的平均有效覆盖率。'],
    ['An effective coverage of 23% earns 5.29 points.','平均有效覆盖率为 23% 时，得 5.29 分。']
  ],
  'dna-barcodes':[
    ['Distinct labels','可区分的标签数'],
    ['Both quality checks must pass. Increasing the number of distinguishable labels brings the score closer to 100.','两项质量检查都要通过。可区分的标签越多，分数越接近 100 分。'],
    ['158 distinct labels earn 54.79 points.','158 个可区分的标签对应 54.79 分。']
  ],
  'volcano-array':[
    ['Image interference','成像干扰'],
    ['Minimize the peak sidelobe level while meeting the spacing, coverage, fiber and earthquake localization constraints.','在满足站间距、覆盖范围、光纤长度和地震定位约束的前提下，尽量降低峰值旁瓣电平。'],
    ['A peak sidelobe level of 0.114 earns 52.81 points.','峰值旁瓣电平为 0.114 时，得 52.81 分。']
  ],
  'pxr-potency-efficacy':[
    ['Joint prediction and selection','联合预测与筛选'],
    ['Prediction accuracy and the quality of the two ranked lists contribute equally to the joint quality metric.','预测准确度和两份候选榜单的排序质量各占联合质量指标的一半。'],
    ['A joint quality of 0.717584 earns 50.00 points.','联合质量为 0.717584 时，得 50.00 分。']
  ],
  'insurance-risk':[
    ['Distance to the lowest cost','与最低成本的差距'],
    ['Submit a contract and a lower bound on cost. The verifier measures guaranteed savings and how close the cost comes to that bound.','提交合同和成本下界。验收程序衡量合同能保证节省多少成本，以及实际成本与下界的差距。'],
    ['A certified index of 0.477841 earns 47.78 points.','认证指数为 0.477841 时，得 47.78 分。']
  ],
  'fixed-point-filters':[
    ['Correctness, area and timing','正确性、面积与时序'],
    ['The verifier checks optimality on eight small cases and area and timing on 16 practical cases. The score is 100 times the square of filter progress.','验收程序检查 8 个小型用例的最优性，以及 16 个实用用例的面积和时序。得分为完成度的平方乘以 100。'],
    ['Filter progress of 0.857143 earns 73.47 points.','滤波器设计完成度为 0.857143 时，得 73.47 分。']
  ],
  'shared-carrying':[
    ['Safe deliveries and accurate forecasts','安全通过和位置预报'],
    ['The score combines overall and worst-group delivery rates with the timeliness and accuracy of 432 opening forecasts.','评分综合考虑总体送达率、表现最差组的送达率，以及 432 次开口位置预测的及时性和准确性。'],
    ['A carrying progress score of 0.50 earns 25.00 points.','搬运完成度为 0.50 时，得 25.00 分。']
  ],
  'chromatin-contacts':[
    ['Contact patterns and uncertainty','接触模式与不确定性'],
    ['The verifier combines the squared core score with the quality of the uncertainty estimates. It checks how often the intervals cover the observations.','验收程序将核心指标的平方与不确定性估计质量结合，检查预测区间覆盖真实观测值的频率。'],
    ['A combined quality of 0.1825 earns 18.25 points.','综合质量为 0.1825 时，得 18.25 分。']
  ]
};
