import {escape, taskHref} from './layout.mjs';
import {taskChart} from './task-art.mjs';
import {axisLabel} from '../data/taxonomy.mjs';

// Positions use the same 1200 × 360 coordinate system as the trail.
const peaks = [
  {id:'volcano-array', x:133, y:152, zh:'台站选址', en:'Telescope siting'},
  {id:'mof-adsorption-energy', x:373, y:92, zh:'多孔材料吸附', en:'Gas adsorption'},
  {id:'shared-carrying', x:579, y:199, zh:'协同搬运', en:'Joint carrying'},
  {id:'brain-signal-gating', x:820, y:70, zh:'脑电判断', en:'EEG decisions'},
  {id:'chromatin-contacts', x:1076, y:119, zh:'三维染色质', en:'3D chromatin'},
];

function openPeaks(tasks) {
  const open = new Map(tasks.filter(task => task.access === 'open').map(task => [task.id, task.domain]));
  return peaks.filter(peak => open.has(peak.id)).map(peak => ({...peak, domain:open.get(peak.id)}));
}

function flag(peak, lang, index) {
  return `<button type="button" class="ascent-flag" aria-pressed="${index === 0}"
      style="left:${peak.x / 12}%;top:${peak.y / 3.6}%;--wind:${-index * .69}s">
    <svg viewBox="0 0 35 40" aria-hidden="true">
      <circle class="pulse" cx="14" cy="34" r="8" stroke="#cb422a" fill="none"/>
      <circle class="base" cx="14" cy="34" r="8" stroke="#c04429" fill="#faf8ee" stroke-width="1.25"/>
      <path d="M14 34V3" stroke="currentColor" stroke-width="1.5"/>
      <circle cx="14" cy="34" r="3.4" fill="#c73c22" stroke="#fff6df"/>
      <path class="cloth" d="M14 4C21 0 26 8 35 4L31 10L34 15C26 18 21 11 14 15Z"/>
    </svg>
    <span>${escape(axisLabel(peak.domain,lang))}</span>
  </button>`;
}

export function ascent(tasks, lang) {
  const zh = lang === 'zh';
  const fields = new Set(tasks.map(task => task.domain)).size;
  const visible = openPeaks(tasks);
  return `<section class="ascent" aria-labelledby="ascent-title">
    <h1 id="ascent-title" lang="en">Agent Frontier Exam</h1>
    <p lang="en">Can AI agents keep advancing the scientific frontier?</p>
    <a class="ascent-counts" href="/tasks/">${tasks.length} ${zh ? '道科学任务' : 'scientific tasks'} <span>/</span> ${fields} ${zh ? '个领域' : 'fields'}</a>
    <div class="ascent-range" role="group" aria-label="${lang === 'zh' ? '山脊上的研究领域' : 'Research fields along the ridge'}">
      <img src="/assets/ascent/mountains.webp" alt="" width="2400" height="720" fetchpriority="high">
      <svg class="ascent-trail" viewBox="0 0 1200 360" preserveAspectRatio="none" aria-hidden="true">
        <defs><path id="as-hike" d="M-5 260 Q55 248 44 234 T95 205 Q138 200 119 182 T133 152 Q159 147 180 172 C207 203 228 178 237 175 T270 163 C297 155 268 142 310 128 S332 114 351 109 L373 92 C385 100 394 116 416 129 S437 157 464 169 S522 186 496 207 Q478 224 517 219 T579 199 Q628 177 650 177 C703 174 660 152 701 143 S723 130 742 128 C754 126 776 115 763 110 T789 89 L820 70 Q834 84 844 90 T875 108 Q899 122 880 132 T902 148 Q965 174 980 160 C1008 134 1035 165 1057 140 L1076 119 Q1090 116 1099 133 T1138 162 C1165 189 1114 197 1140 207 S1172 232 1207 224"/>
          <path id="as-foothills" d="M-8 300 C53 286 89 276 79 260 S132 239 122 221 Q118 213 145 208 C176 201 125 171 133 152"/>
          <path id="as-pass" d="M133 152 Q148 170 169 188 C185 203 162 211 188 220 S250 248 269 229 S317 201 330 186 C345 168 313 172 331 152 Q353 136 373 92"/>
          <path id="as-valley" d="M373 92 C367 127 393 136 388 157 S429 182 415 196 Q395 211 435 230 Q485 255 515 237 T579 199"/>
          <path id="as-spur" d="M579 199 C614 213 649 227 672 214 S715 179 703 171 Q695 164 722 156 C752 147 773 176 793 152 S778 124 798 113 Q823 95 820 70"/>
          <path id="as-east" d="M820 70 C853 119 831 139 861 155 Q886 164 884 176 C881 193 924 181 934 208 S991 241 1006 204 Q1014 181 1046 180 T1076 119"/>
          <path id="as-forest" d="M1076 119 C1071 163 1102 169 1091 192 S1144 216 1130 236 Q1120 252 1167 265 T1208 284"/>
        </defs>
        ${['foothills','pass','valley','spur','east','forest'].map((route,i)=>`<g class="ascent-branch" style="--delay:${-i*1.35}s">
          <use href="#as-${route}" stroke="#fff9e8" stroke-width="3.5" opacity=".82"/>
          <use href="#as-${route}" stroke="#bb553d" stroke-width="1.3"/>
          <use href="#as-${route}" class="guide" stroke="#ffedc4" stroke-width="1.9" stroke-linecap="round" stroke-dasharray="7 61"/>
        </g>`).join('')}

        <use href="#as-hike" stroke="#fff9e8" stroke-width="4.7" opacity=".76"/>
        <use href="#as-hike" stroke="#b25136" stroke-width="1.6"/>
        <use href="#as-hike" class="guide" stroke="#ffe5b6" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="9 59"/>
      </svg>
      ${visible.map((peak,i) => flag(peak,lang,i)).join('\n')}
    </div>
  </section>`;
}

export function taskStrip(tasks, lang) {
  const visible = openPeaks(tasks);
  if (!visible.length) return '';
  const order = [...visible.slice(3), ...visible.slice(0,3)];
  return `<div class="ascent-reel">
    <div class="ascent-track">
      ${order.map(peak => `<a class="ascent-slide" href="${taskHref(peak)}" draggable="false">
        ${taskChart(peak.id)}
        ${peak[lang]}
      </a>`).join('\n')}
    </div>
  </div>`;
}
