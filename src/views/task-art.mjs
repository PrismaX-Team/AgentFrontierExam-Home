import {escape} from './layout.mjs';
import images from '../data/field-images.json' with {type:'json'};

const charts = {
  'volcano-array': {
    en:'Station layouts on a contour map of the simulated plateau',
    zh:'模拟高原等高线图上的台站布局',
    width:2880,
  },
  'mof-adsorption-energy': {
    en:'Atomic structure of a porous metal–organic framework',
    zh:'多孔金属有机框架的原子结构',
  },
  'shared-carrying': {
    en:'Trajectories from the joint carrying simulation',
    zh:'协同搬运仿真中的运动轨迹',
  },
  'brain-signal-gating': {
    en:'Distribution of confidence scores for EEG decisions',
    zh:'脑电判断的置信度分布',
  },
  'chromatin-contacts': {
    en:'Heat map of chromatin contact frequencies',
    zh:'染色质接触频率热图',
  },
};

const licenses = {
  'CC BY 2.0':'licenses/by/2.0/',
  'CC BY 3.0':'licenses/by/3.0/',
  'CC BY-SA 3.0':'licenses/by-sa/3.0/',
  'CC BY-SA 4.0':'licenses/by-sa/4.0/',
  'Public domain':'publicdomain/mark/1.0/',
};

export function imageCredit(image,lang) {
  const license = lang === 'zh' && image.license === 'Public domain' ? '公有领域' : image.license;
  return `<a href="${escape(image.source)}">${escape(image[lang])}</a>
    <span>${escape(image.author)} · <a href="https://creativecommons.org/${licenses[image.license]}">${license}</a></span>`;
}

export function fieldPicture(image) {
  return `<img src="/assets/fields/${image.slug}.webp" width="180" height="180" alt="" loading="lazy" decoding="async">`;
}

// The strip supplies its own link text. Standalone charts get a descriptive alternative.
export function taskChart(id,lang) {
  const chart = charts[id];
  if (!chart) return '';
  return `<span class="ascent-picture"><img src="/assets/ascent/${id}.webp" alt="${lang ? escape(chart[lang]) : ''}" draggable="false"
    width="${chart.width ?? 480}" height="270"${lang ? ' loading="lazy"' : ''}></span>`;
}

export function taskFigure(task,lang) {
  const chart = taskChart(task.id,lang);
  const image = images.find(item=>item.domain===task.domain);
  if (!image && !chart) return '';
  const photo = image ? `${fieldPicture(image)}<figcaption>${imageCredit(image,lang)}</figcaption>` : '';
  return `<figure class="brief-figure">${chart}${photo}</figure>`;
}
