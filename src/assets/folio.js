// Curved sheets meet at a fixed spine. The opened cartographic plates use the
// same contours and submitted positions as the replay. Other patterns are illustrative.
(() => {
  const root=document.querySelector('#taskonomy');
  if (!root) return;
  const canvas=root.querySelector('canvas'), ctx=canvas.getContext('2d');
  if (!ctx) { canvas.hidden=true;return; }
  const tabs=Array.from(root.querySelectorAll('[data-chapter]'));
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const {sin,cos,PI}=Math, tau=2*PI;
  const hits=[];
  const {lines,maps}=JSON.parse(root.querySelector('#folio-data').textContent);
  const contours=lines.flatMap(s=>s.split('M').filter(Boolean).map(d=>d.trim().split(' ').map(p=>p.split(',').map(Number))));
  const hasSite=(map,[x,y])=>map.some(([a,b])=>a===x&&b===y);
  let active=-1,hover=-1,tilt=0,goalTilt=0,frame=0,night=false;
  const lift=[0,0,0], opened=[0,0,0];
  let last=0;

  function path(points,close=false) {
    const p=new Path2D();
    for(let i=0;i<points.length;i++)p[i?'lineTo':'moveTo'](...points[i]);
    if(close)p.closePath();
    return p;
  }
  function stroke(points,col,width=1) {
    ctx.strokeStyle=col;ctx.lineWidth=width;ctx.stroke(path(points));
  }
  function circle([x,y],r,col) {
    ctx.fillStyle=col;ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill();
  }
  function gradient(a,b,colours){
    const g=ctx.createLinearGradient(...a,...b);
    colours.forEach(([n,c])=>g.addColorStop(n,c));return g;
  }
  function stations(N,fn){return Array.from({length:N+1},(_,i)=>fn(i/N))}
  // Each leaf has a fixed binding, foreshortened outer corners and a varying
  // tangent at the seam. The taper produces the curl along its free edge.
  function sheet(side,rise,stretch=1,offset=0,curl=0){
    const span=315*stretch;
    return (u,v)=>{
      const a=rise+.013*sin(v*PI)+curl*v;
      const s=sin(a),c=cos(a),roll=sin(PI*u);
      const bow=.128-.062*s;
      const reach=span*(u*c-bow*s*roll);
      const h=span*(s*u+bow*c*roll+.008*sin(2*PI*u)*s);
      const dx=side*reach*(1-.065*v);
      return [400+v*(40+tilt*28)+dx+h*tilt*.06,
        544-v*216+dx*(.096+tilt*.04)-h*(.99-.043*v)+offset];
    };
  }
  const outline=pt=>path([...stations(42,t=>pt(t,0)),...stations(24,t=>pt(1,t)),...stations(42,t=>pt(1-t,1)),...stations(10,t=>pt(0,1-t))],true);
  function inlay(pt,colour,pattern,side) {
    ctx.save();ctx.globalAlpha*=.78;
    for(const v of [.083,.92])stroke(stations(32,t=>pt(.105+t*.79,v)),colour,.8);
    // Small drafting ticks along the outer edge.
    for(let i=0;i<39;i++){
      const v=.102+i*.021;stroke([pt(.914,v),pt(i%5?.925:.938,v)],colour,.8)
    }
    if(pattern>=4 && pattern<=6){
      const idx=pattern-4;
      const xy=([x,y])=>pt(.51+side*x*.037,.5+y*.039);
      ctx.save();
      ctx.globalAlpha*=.61;
      for(const [i,curve] of contours.entries())stroke(curve.map(xy),colour,i%4?.85:1.46);
      ctx.restore();
      for(const p of maps[idx]){
        const point=xy(p);
        const fresh=idx && !hasSite(maps[idx-1],p);
        if(fresh && side===1)circle(point,4.1,night?'#f8cf87':'#9b652f');
        circle(point,3.15,night?'#192520':'#f4f0de');
        circle(point,2.35,colour);
      }
    }else if(pattern===7 || pattern===8){
      const agents=stations(8,t=>pt(.52+.275*cos(t*tau+.21),.50+.316*sin(t*tau+.21))).slice(0,8);
      for(let j=0;j<8;j++){
        const anchor=agents[j],r=6;
        if(pattern===8)for(const span of [1,3,4])stroke([anchor,agents[(j+span)%8]],colour,.88);
        circle(anchor,r+3,night?'#25322e':'#fcf4df');
        circle(anchor,r,colour);
      }
    }else if(pattern===0){
      // Topographic contours
      for(let i=0;i<22;i++){
        const r=.035+i*.016;
        stroke(stations(91,t=>{
          const a=t*tau,b=r*(1+.12*cos(a*3+r*8)+.095*sin(a*4+1)+.076*sin(a*6+r*3)+.044*cos(a*8-r*5));
          return pt(.53+.83*b*cos(a),.51+.92*b*sin(a))
        }),colour,i%5?.75:1.55);
      }
      for(let i=0;i<25;i++)circle(pt(.53+.285*sin(24.1*i),.52+.244*sin(3.1*i+3.7)),i%4===0?2.9:1.5,colour)
    } else if(pattern===1){
      // Seven independent paths
      for(let i=0;i<7;i++){
        const line=stations(64,t=>pt(.16+.67*t,.2+.088*i+.095*sin(t*5+i*.72)+.075*t*sin(i+t*11)));
        stroke(line,colour,1.55);
        for(const j of [0,32,64])circle(line[j],2.4,colour)
      }
    } else if(pattern===2){
      // A simultaneous exchange between groups of agents
      const ring=(r,n,off)=>stations(n,i=>pt(.51+r*.85*cos(tau*i+off),.495+r*sin(tau*i+off))).slice(0,n);
      const inner=ring(.153,8,.15),outer=ring(.349,16,.22);
      for(let j=0;j<16;j++){
        for(let k=0;k<3;k++)stroke([outer[j],inner[(Math.floor(j/2)+k*3)%8]],colour,.75);
        stroke([outer[j],outer[(j+1)%16]],colour,.8);
      }
      for(const p of [...inner,...outer])circle(p,3.1,colour)
    } else {
      for(let i=0;i<38;i++){
        stroke(stations(42,t=>pt(.12+t*.735,.17+.017*i+.10*sin(t*6-.06*i)*sin(PI*t))),colour,.7);
      }
    }
    ctx.restore();
  }
  const paper=[
    ['#507d6c','#9abdab','#c4d7c6','#e3e9d7','#315e50'],
    ['#51758a','#9eb9c4','#c1d3d9','#e0e9e9','#334f69'],
    ['#a48349','#d9b77c','#e5d1aa','#f5e6c8','#78562b']
  ];
  const darkPaper=[
    ['#224333','#416c56','#729980','#a7bc95','#d8e6cf'],
    ['#1f364a','#456179','#738fa0','#a1b4bf','#d1e1eb'],
    ['#503d24','#846537','#ad925d','#cfb782','#f1dfba']
  ];
  function leaf(side,rise,id,pattern,alpha=1,stretch=1,curl=0) {
    const [deep,mid,light,rim,ink]=(night?darkPaper:paper)[id];
    const point=sheet(side,rise,stretch,0,curl),face=outline(point);
    const tint=lift[id];
    ctx.save();
    ctx.globalAlpha=alpha;
    ctx.fillStyle=gradient(point(0,.42),point(1,.42),[[0,deep],[.13,mid],[.58,light],[.89,rim],[1,light]]);
    ctx.fill(face);
    ctx.clip(face);
    ctx.fillStyle=gradient(point(.42,1),point(.42,0),[[0,'#ffffff33'],[.58,'#ffffff00'],[.98,'#162f3029'],[1,'#082b3035']]);
    ctx.fillRect(0,0,840,650);
    ctx.globalAlpha*=pattern===3?.37:.72+tint*.25;
    if(pattern>=0)inlay(point,ink,pattern,side);
    ctx.restore();
    ctx.globalAlpha=alpha;
    ctx.strokeStyle=deep+'9c';ctx.lineWidth=.86;ctx.stroke(face);
    stroke(stations(48,t=>point(t,.006)),rim,1.8);
    stroke(stations(28,t=>point(.996,t)),rim,1.55);
    ctx.globalAlpha=1;
    if(alpha>.25)hits.push({face,id});
  }
  function cover(side) {
    const base=sheet(side,-.041,1.046,18);
    const p=outline(base);
    ctx.save();
    ctx.shadowColor=night?'#000a':'#162d2b4d';ctx.shadowBlur=18;ctx.shadowOffsetY=14;
    ctx.fillStyle=night?'#293e36':'#406352';
    ctx.fill(p);ctx.restore();
    for(let i=9;i>=0;i--){
      const off=i*1.4,edge=sheet(side,-.04,1.045,off+5);
      stroke(stations(32,t=>edge(t,0)),i<3?'#698475':'#294d41',2.2);
      stroke(stations(20,t=>edge(1,t)),i<3?'#5a7564':'#1e4237',2.2);
    }
    const end=outline(sheet(side,-.04,1.045,4));
    ctx.fillStyle='#456d5a';ctx.fill(end);
    ctx.strokeStyle='#789482';ctx.lineWidth=1.35;ctx.stroke(end);
    for(let j=21;j>=0;j--){
      const pt=sheet(side,.084-j*.0052,1-.0008*j,1.1+j*.04);
      ctx.fillStyle=night?(j%4?'#8f9683':'#696e62'):(j%4?'#e5e3d1':'#c5c6ad');
      ctx.fill(outline(pt))
    }
    leaf(side,.108,0,3,.79);
  }
  function draw(){
    const w=canvas.width;
    ctx.setTransform(w/840,0,0,canvas.height/650,0,0);
    ctx.clearRect(0,0,840,650);hits.length=0;
    ctx.save();ctx.translate(422,477);ctx.scale(1,.4);
    const floor=ctx.createRadialGradient(0,0,12,0,0,415);
    floor.addColorStop(0,night?'#0009':'#23392d4f');floor.addColorStop(.72,night?'#0003':'#3d473525');floor.addColorStop(1,'#30362600');
    ctx.fillStyle=floor;ctx.fillRect(-417,-417,834,834);ctx.restore();
    ctx.save();ctx.translate(424,478);ctx.transform(1,.096,-.205,1,0,0);
    for(let i=-13;i<=13;i++){
      const col=night?'#a9b8ad17':'#647a6521';
      stroke([[i*28,-137],[i*28,137]],col,.85)
      if(Math.abs(i)<8)stroke([[-366,i*18],[366,i*18]],col,.85)
    }
    ctx.restore();
    for(const side of [-1,1])cover(side);
    stroke([[385,557],[399,562],[414,559]],'#264c41',6)
    // Each pair shares a binding. Lower the unselected leaves into the
    // gutter and periodically change the order to reveal the chosen plate.
    const spread=opened.reduce((a,b)=>a+b,0);
    for(const side of [-1,1]){
      const left=side<0;
      const g=lift[0]*.098,b=lift[1]*.098,s=lift[2]*.088;
      const offset=left?.105:0;
      const z=(angle,id)=>angle*(1-spread)+spread*(.135+id*.045);
      const faint=1-spread*.37;
      leaf(side,z(.185+g*.4,0),0,-1,.87*faint,1,.026);
      leaf(side,z(.279+g*.61,0),0,-1,.90*faint,1,-.03);
      leaf(side,z(.358+g+offset,0),0,left?0:1,.96*faint,1,.042);
      leaf(side,z(.52+g*.5+b*.57+offset,1),1,3,.77*faint,1.003,-.024);
      leaf(side,z(.692+g*.37+b+offset,1),1,left?1:0,.87*faint,1.012,.048);
      leaf(side,z(.866+g*.31+b*.55+s*.42+offset,2),2,-1,.63*faint,1.005,-.05);
      leaf(side,z(1.032+g*.27+b*.4+s+offset,2),2,left?2:3,.82*faint,1.009,.037);
      // A second pass keeps the selected opening readable across the seam.
      for(const id of [0,1,2].sort((a,b)=>opened[a]-opened[b])){
        const amount=opened[id];if(amount<.005)continue;
        const angle=(.26+id*.35)*(1-amount)+(.55+(left?.126:0))*amount;
        const plate=left?[4,5,7][id]:[5,6,8][id];
        leaf(side,angle-.083,id,-1,.78*amount,1.002,.015);
        leaf(side,angle,id,plate,.996*amount,1.03,-.035)
      }
    }
    ctx.setTransform(1,0,0,1,0,0);
  }
  function step(time) {
    const dt=last?Math.min(48,time-last):16;
    last=time;
    let running=false;
    function approach(a,b,duration){
      const delta=b-a;
      if(reduced.matches||Math.abs(delta)<.002)return b;
      running=true;
      return b-delta*Math.exp(-dt/duration);
    }
    for(let i=0;i<3;i++){
      lift[i]=approach(lift[i],(i===hover||i===active)?1:0,86);
      opened[i]=approach(opened[i],i===active?1:0,146);
    }
    tilt=approach(tilt,goalTilt,102);
    draw();
    frame=running?requestAnimationFrame(step):0;
    if(!frame)last=0;
  }
  const animate=()=>{if(!frame)frame=requestAnimationFrame(step)};
  function resize(){
    const w=Math.min(1800,Math.round(canvas.clientWidth*Math.max(1.6,devicePixelRatio)));
    if(w!==canvas.width){canvas.width=w;canvas.height=Math.round(w*650/840)}
    night=document.documentElement.dataset.theme==='dark';
    if(!hits.length)draw();
    else animate();
  }
  function aim(id){
    hover=id;tabs.forEach((t,i)=>t.classList.toggle('hover',i===id));
    animate()
  }
  function select(i) {
    active=i===active?-1:i;
    root.dataset.opening=active<0?'overview':String(active);
    root.querySelector('#opening').hidden=active!==-1;
    tabs.forEach((el,id)=>{
      el.setAttribute('aria-pressed',id===active);
      document.getElementById('chapter-'+id).hidden=id!==active;
      root.querySelector('[data-caption="'+id+'"]').hidden=id!==active;
    });
    animate()
  }
  tabs.forEach((t,i)=>{
    t.setAttribute('role','button');t.setAttribute('aria-pressed','false');
    t.addEventListener('click',e=>{if(!e.ctrlKey&&!e.metaKey&&!e.shiftKey){e.preventDefault();select(i)}});
    t.addEventListener('keydown',e=>{if(e.key===' '){e.preventDefault();select(i)}});
    t.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')aim(i)});
    t.addEventListener('pointerleave',()=>aim(-1));
    t.addEventListener('focus',()=>aim(i));
    t.addEventListener('blur',()=>aim(-1));
  });
  function hit(e){
    const rect=canvas.getBoundingClientRect();
    const x=(e.clientX-rect.left)*840/rect.width,y=(e.clientY-rect.top)*650/rect.height;
    return hits.findLast(({face})=>ctx.isPointInPath(face,x,y))?.id??-1;
  }
  canvas.addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse')return;
    goalTilt=reduced.matches?0:(e.offsetX/canvas.clientWidth-.5)*.62;
    const id=hit(e);canvas.style.cursor=id===-1?'auto':'pointer';aim(id)
  });
  canvas.addEventListener('pointerleave',()=>{goalTilt=0;aim(-1)});
  // A lifting sheet can move away from a still pointer. Retain the sheet the
  // reader actually pressed until the browser delivers the corresponding click.
  let press=null;
  canvas.addEventListener('pointerdown',e=>{
    const id=e.pointerType==='mouse'&&hover>=0&&canvas.style.cursor==='pointer'?hover:hit(e);
    press={id,x:e.clientX,y:e.clientY};
  });
  canvas.addEventListener('pointercancel',()=>{press=null});
  canvas.addEventListener('click',e=>{
    const samePress=press&&Math.hypot(press.x-e.clientX,press.y-e.clientY)<10;
    select(samePress?press.id:hit(e));
    press=null;
  });
  const close=()=>{const i=active;select(-1);tabs[i]?.focus({preventScroll:true})};
  root.querySelectorAll('.book-close').forEach(el=>el.addEventListener('click',close));
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&active!==-1)close()});
  new ResizeObserver(resize).observe(canvas);
  new MutationObserver(resize).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  resize();
})();
