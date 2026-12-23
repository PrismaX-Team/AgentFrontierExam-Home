// Illustrations are generated as editable vector art in scripts/lib/plates.mjs.
export const plates={
  'volcano-array':{
    file:'array.svg',alt:'A Y-shaped array of thirty-six stations on a simulated plateau.',
    caption:'GPT 6.2, independent round, first submission. Contours interpolate the simulated terrain at 10 m intervals.',
    zh:['模拟高原上的 36 个站点组成 Y 形阵列。','GPT 6.2 首轮第一版交卷。等高线由模拟地形插值得到，间隔为 10 米。']
  },
  'brain-signal-gating':{
    file:'signals.svg',alt:'Illustration of a short interval selected from several channels of electrical activity.',
    caption:'Illustration of the decision window in a multi-channel recording. The traces are schematic.',
    zh:['多路信号里用色带标出的片段。','多通道记录中的决策窗口示意。曲线为绘制的示例。']
  },
  'mof-adsorption-energy':{
    file:'framework.svg',alt:'A molecule inside an open framework, drawn as a ball-and-stick model.',
    caption:'Schematic of adsorption inside a pore. Geometry and sizes are illustrative.',
    zh:['球棍图展示多孔材料内部的分子。','孔隙中的气体吸附示意。图中结构和尺寸仅作说明。']
  },
  'shared-carrying':{
    file:'tray.svg',alt:'Top view of a pair of agents moving a tray towards two narrow openings.',
    caption:'Illustration of a cooperative carrying task. The route and obstacle positions are schematic.',
    zh:['两位搭档将托盘运向两处狭窄开口的俯视图。','协作搬运任务示意。图中的路径和障碍物位置仅作说明。']
  },
};

export function plateFor(id,lang='en'){
  const art=plates[id];
  if (!art || lang!=='zh') return art;
  const [alt,caption]=art.zh;
  return {...art,alt,caption};
}
