import contours from '../../src/data/contours.json' with {type:'json'};
import replays from '../../src/data/replays.json' with {type:'json'};
import {plates} from '../../src/data/plates.mjs';

// Scalable diagrams. Only the array page is a measured figure.
const series=(k,f)=>Array.from({length:k},(_,j)=>f(j)).join('');
const {cos,sin,PI,exp}=Math;
const tau=PI*2;
const fig=(title,base,ink,art)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 450" width="720" height="450" role="img">
<title>${title}</title>
<defs>
  <pattern id="fine" width="18" height="18" patternUnits="userSpaceOnUse"><path d="M18 0H0V18" stroke="${ink}" fill="none" opacity=".2"/></pattern>
  <pattern id="hatch" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(40)"><path d="M0 0v9" stroke="${ink}" stroke-width="2" opacity=".56"/></pattern>
  <radialGradient id="wash"><stop stop-color="#fffef8" stop-opacity=".42"/><stop offset="1" stop-color="${base}"/></radialGradient>
</defs>
<path fill="${base}" d="M0 0H720V450H0Z"/>
<rect width="720" height="450" fill="url(#fine)"/>
<rect width="720" height="450" fill="url(#wash)" opacity=".53"/>
<g fill="none" stroke="${ink}" stroke-linecap="round" stroke-linejoin="round">${art}</g>
</svg>`;

function plateau(){
  const sites=replays['volcano-array'].GPT[0][0].layout;
  const lines=contours.map(({meters,d})=>`<path d="${d}" opacity="${meters%50?.68:.85}" stroke-width="${meters%50?.043:.081}"/>`).join('');
  return fig(plates['volcano-array'].alt,'#d8e3d6','#336758',`
  <g transform="translate(358 223) scale(23.6 -23.6)">
    ${lines}
    <g fill="#9f5627" stroke="#fff8ea" stroke-width=".073">
      ${sites.map(([x,y])=>`<circle cx="${x}" cy="${y}" r=".164"/>`).join('')}
    </g>
  </g>
  <g transform="translate(361 225)" opacity=".62">
    ${series(120,j=>`<path transform="rotate(${j*3})" d="M0 -258v${j%5?5:12}" stroke-width="${j%5?1:1.85}"/>`)}
    <circle r="243" stroke-dasharray="3 6"/>
  </g>
  <path d="M75 111V53l-9 20m9-20 9 20 M529 381v9h118v-9" stroke-width="2.8"/>
  <path d="M75 52l11 29-11-6-11 6Z" fill="#336758"/>
  <g stroke="none" fill="#295347" font-family="Georgia,serif" font-size="21"><text x="67" y="42">N</text><text x="569" y="374">5 km</text></g>`);
}

function signals(){
  // Illustrative, deterministic waveforms. The shaded interval marks a decision window.
  const trace=j=>series(361,i=>{
    const phase=.77*j,x=i*2;
    const wave=(sin(.17*i+phase)+.41*sin(.41*i+phase*2)+.59*cos(.254*i-j*1.81)+.32*cos(.8*i+phase))*(.6+.24*cos(.035*i+j))+
      (sin(.76*i-1.3*j)+.4*cos(.57*i-1.3*j)+.53*sin(1.13*i+j*1.29))*exp(-((i-152)**2)/2311)+
      .21*cos(i*2.48+phase)*sin(i*1.15+phase+j);
    return (i?'L':'M')+x+' '+(46+j*45+wave*(9+2*cos(j*3.1))).toFixed(1);
  });
  return fig(plates['brain-signal-gating'].alt,'#dae5e6','#31586d',`
  <rect x="236" y="0" width="162" height="450" fill="#dfb971" fill-opacity=".36" stroke="none"/>
  <path d="M236 0v450M398 0v450" stroke="#9e6c35" stroke-dasharray="7 5" stroke-width="2.2"/>
  <path d="M244 24h146m-10-5 10 5-10 5m-126-10-10 5 10 5" stroke="#885520" stroke-width="2.6"/>
  ${series(9,i=>`<path d="${trace(i)}" stroke-width="${i===4?3.1:2.12}" stroke="${i===4?'#996224':'#24546a'}" opacity="${i%2===0?.98:.7}"/>`)}
  `);
}

function framework(){
  // Two interlinked planes of rings, with a small guest molecule at their centre.
  const proj=(x,y,z)=>[360+156*x+81*z,218+103*y+42*z-27*x].map(t=>Number(t.toFixed(1)));
  const sphere=(p,r,id)=>`<circle cx="${p[0]}" cy="${p[1]}" r="${r}" fill="url(#${id})" stroke-width="1.25" stroke="#4a483f" />`;
  const bond=(a,b,size)=>`<path d="M${a}L${b}" stroke="#5d5b49" stroke-width="${size}"/><path d="M${a}L${b}" stroke="#cac3a7" stroke-width="${size*.54}" transform="translate(-.85 -1.1)"/>`;
  const grad=(id,light,base,shade)=>`<radialGradient id="${id}" cx=".33" cy=".29" r=".7"><stop stop-color="${light}"/><stop offset=".56" stop-color="${base}"/><stop offset="1" stop-color="${shade}"/></radialGradient>`;
  let layers='',connectors='';
  for(const z of [-1,1]){
    let links='',atoms='';
    for(let y=-3;y<=3;y+=2)for(let x=-3;x<=3;x+=2){
      const vertex=proj(x,y,z);
      atoms+=sphere(vertex,18.4,'metal');
      if(z<0)connectors+=bond(vertex,proj(x,y,1),8)+sphere(proj(x,y,0),9,'site');
      for(const [dx,dy] of [[1,0],[0,1]]){
        const site=(a,b)=>proj(x+a*dx-b*dy,y+dy*a+dx*b,z);
        const ring=Array.from({length:6},(_,i)=>site(1+.352*cos(i*tau/6),.29*sin(i*tau/6)));
        links+=bond(vertex,ring[3],9)+bond(ring[0],site(2,0),9);
        ring.forEach((p,j)=>{links+=bond(p,ring[(j+1)%6],6);atoms+=sphere(p,8.6,'site')});
      }
    }
    layers+=`<g opacity="${z<0?.47:.93}">${links}${atoms}</g>`;
    if(z<0)layers+=`<g opacity=".84">${connectors}</g><g transform="translate(347 219) rotate(-36)"><path d="M-33 0H33" stroke-width="10"/>${sphere([-41,0],22,'gas')}${sphere([0,0],22,'site')}${sphere([41,0],22,'gas')}</g>`;
  }
  return fig(plates['mof-adsorption-energy'].alt,'#ede3cb','#514938',`
    <defs>
      ${grad('metal','#fff2ca','#bd8b44','#73562c')}
      ${grad('site','#f6f6e7','#7e958b','#324b44')}
      ${grad('gas','#ffe5cc','#ba6044','#743727')}
    </defs>${layers}`);
}

function tray(){
  const wall=(x,y,w,h)=>`<g transform="translate(${x} ${y})"><rect width="${w}" height="${h}" fill="#acb8a8"/><rect width="${w}" height="${h}" fill="url(#hatch)" stroke-width="2"/></g>`;
  const hands=mirror=>`<g transform="scale(1 ${mirror})">
    <ellipse cy="-72" rx="52" ry="20" fill="#dbe2d4" stroke-width="3.6"/><circle cy="-83" r="21" fill="#fff7e9" stroke-width="4"/>
    <path d="M-44-67l-15 14 17 21M44-67l15 14-17 21" stroke-width="12" stroke="#355448"/>
    <path d="M-44-67l-15 14 17 21M44-67l15 14-17 21" stroke="#efe2bf" stroke-width="6"/>
  </g>`;
  return fig(plates['shared-carrying'].alt,'#dfe4d8','#3d6358',`
    ${wall(206,-8,32,121)}${wall(206,351,32,130)}
    ${wall(525,-20,32,88)}${wall(525,293,32,190)}
    <path d="M-12 280C127 252 212 275 352 217S539 140 714 180" stroke-dasharray="9 11" stroke-width="3.2"/>
    <path d="M684 159l32 21-35 4 16-9Z" fill="#3d6358"/>
    <path d="M96 274v-92M96 274v92M525 180v-87M525 180v87" opacity=".75" stroke-width="2" stroke-dasharray="4 4"/>
    <g transform="translate(350 218) rotate(-20)">
      <path d="M0 80L172-68Q197 64 142 141Z" fill="#a6c4b0" opacity=".62" stroke-dasharray="8 4" />
      ${hands(1)}${hands(-1)}
      <rect x="-75" y="-39" width="150" height="78" rx="10" stroke-width="3" fill="#efe0b8"/>
      <rect x="-59" y="-29" width="118" height="58" rx="7" fill="#87b3bf" stroke-width="2.5"/>
      <path d="M-44 11q10 9 20 0t20 0t20 0t20 0M-30-6q10 9 20 0t20 0t20 0" stroke="#f6f3dd" stroke-width="3"/>
    </g>
    ${series(2,i=>`<g transform="translate(${i?610:93} ${i?162:262}) rotate(${i?7:-9})" opacity=".56">
      <rect x="-61" y="-38" width="122" height="76" rx="5" stroke-dasharray="4 6" stroke-width="2"/>
      <circle r="17" cy="-69" stroke-width="2"/><circle r="17" cy="69" stroke-width="2"/>
    </g>`)}`);
}

export function illustrations(){
  return new Map([['array.svg',plateau()],['signals.svg',signals()],['framework.svg',framework()],['tray.svg',tray()]]);
}
