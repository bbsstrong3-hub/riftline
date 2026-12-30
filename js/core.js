'use strict';
/* ================= CORE: utils, world geometry, nav, hit tests, audio ================= */
const $=id=>document.getElementById(id);
const rand=(a,b)=>a+Math.random()*(b-a);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const lerp=(a,b,t)=>a+(b-a)*t;
const angDiff=(a,b)=>((b-a+Math.PI)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI;
const lerpAng=(a,b,t)=>a+angDiff(a,b)*t;
const hex=n=>'#'+(n>>>0).toString(16).padStart(6,'0');
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const r2=v=>Math.round(v*100)/100;
const pick=a=>a[Math.floor(Math.random()*a.length)];
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function mulberry(seed){let a=seed>>>0;return ()=>{a+=0x6D2B79F5;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};}
// camera convention (three.js YXZ): yaw 0 looks toward -z, positive pitch looks up
function dirFrom(yaw,pitch){const c=Math.cos(pitch);return {x:-Math.sin(yaw)*c,y:Math.sin(pitch),z:-Math.cos(yaw)*c};}
function yawTo(fx,fz,tx,tz){return Math.atan2(-(tx-fx),-(tz-fz));}

/* ---------- world state ---------- */
let MW=30.5,MDp=22.5,BOXES=[],NAVB=[],SITES=[],HOLDS=[],NODES=[],ADJ=[],NEXT=null,curMapId=null,MAPDEF=null;
const smokes=[]; // logic smokes {x,y,z,r,R,t,life,...}

function buildMapLogic(id){
  MAPDEF=MAPS[id];curMapId=id;BOXES=[];const sz=MAPDEF.size||[61,45];MW=sz[0]/2;MDp=sz[1]/2;
  const box=(x,z,w,d,h,mat,trim)=>BOXES.push({x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2,y0:0,y1:h,cx:x,cz:z,w,d,h,mat,trim,static:true});
  box(0,-MDp,MW*2+1,1,7,'W2');box(0,MDp,MW*2+1,1,7,'W2');box(-MW,0,1,MDp*2+1,7,'W2');box(MW,0,1,MDp*2+1,7,'W2');
  MAPDEF.boxes.forEach(b=>box(b[0],b[1],b[2],b[3],b[4],b[5],b[4]>=4));
  // map gimmicks: breakable walls (static for the nav graph, can be shot down) and doors (moving, not in the nav graph)
  if(MAPDEF.gim){(MAPDEF.gim.brk||[]).forEach((g,i)=>{box(g[0],g[1],g[2],g[3],g[4],'W2',false);const b=BOXES[BOXES.length-1];b.brk=i;b.hp=b.hp0=450;});
    (MAPDEF.gim.door||[]).forEach((g,i)=>{box(g[0],g[1],g[2],g[3],g[4],'METAL',false);const b=BOXES[BOXES.length-1];b.door=i;b.static=false;b.y1=-.01;b.dk=0;b.closed=false;});}
  SITES=MAPDEF.sites;
  buildNav();
  HOLDS=MAPDEF.holds.map(h=>{let x=h[0],z=h[1];if(inNavBox(x,z)){const n=NODES[nearestNode(x,z)];x=n.x;z=n.z;}return {x,z,wx:h[2],wz:h[3],site:h[4]};});
}
const inSite=(x,z)=>SITES.find(s=>x>s.x0&&x<s.x1&&z>s.z0&&z<s.z1)||null;
const siteByName=n=>SITES.find(s=>s.n===n);
const inBounds=(x,z)=>x>-MW+1&&x<MW-1&&z>-MDp+1&&z<MDp-1;

function rayAABB(ox,oy,oz,dx,dy,dz,b,maxT){
  let t0=0,t1=maxT,a,c,s;
  if(Math.abs(dx)<1e-9){if(ox<b.x0||ox>b.x1)return -1;}else{a=(b.x0-ox)/dx;c=(b.x1-ox)/dx;if(a>c){s=a;a=c;c=s;}if(a>t0)t0=a;if(c<t1)t1=c;if(t0>t1)return -1;}
  if(Math.abs(dy)<1e-9){if(oy<b.y0||oy>b.y1)return -1;}else{a=(b.y0-oy)/dy;c=(b.y1-oy)/dy;if(a>c){s=a;a=c;c=s;}if(a>t0)t0=a;if(c<t1)t1=c;if(t0>t1)return -1;}
  if(Math.abs(dz)<1e-9){if(oz<b.z0||oz>b.z1)return -1;}else{a=(b.z0-oz)/dz;c=(b.z1-oz)/dz;if(a>c){s=a;a=c;c=s;}if(a>t0)t0=a;if(c<t1)t1=c;if(t0>t1)return -1;}
  return t0;
}
function rayWorld(ox,oy,oz,dx,dy,dz,maxT){
  let best=maxT;
  for(const b of BOXES){const t=rayAABB(ox,oy,oz,dx,dy,dz,b,best);if(t>=0&&t<best)best=t;}
  if(dy<-1e-6){const t=-oy/dy;if(t<best)best=t;}
  return best;
}
// wall penetration: wooden crates and metal boxes can be shot through (cost depends on how much you cross); walls and ability walls can't
const PEN_MAT={WOOD:1,METAL:1.5};
function rayAABB2(ox,oy,oz,dx,dy,dz,b,maxT){
  let t0=0,t1=maxT,a,c,s;
  if(Math.abs(dx)<1e-9){if(ox<b.x0||ox>b.x1)return null;}else{a=(b.x0-ox)/dx;c=(b.x1-ox)/dx;if(a>c){s=a;a=c;c=s;}if(a>t0)t0=a;if(c<t1)t1=c;if(t0>t1)return null;}
  if(Math.abs(dy)<1e-9){if(oy<b.y0||oy>b.y1)return null;}else{a=(b.y0-oy)/dy;c=(b.y1-oy)/dy;if(a>c){s=a;a=c;c=s;}if(a>t0)t0=a;if(c<t1)t1=c;if(t0>t1)return null;}
  if(Math.abs(dz)<1e-9){if(oz<b.z0||oz>b.z1)return null;}else{a=(b.z0-oz)/dz;c=(b.z1-oz)/dz;if(a>c){s=a;a=c;c=s;}if(a>t0)t0=a;if(c<t1)t1=c;if(t0>t1)return null;}
  return [t0,t1];
}
// returns {stopT: where the bullet finally stops, segs:[[enterT,exitT,mult]] for each crate it went through}
function rayPen(ox,oy,oz,dx,dy,dz,maxT,pen){
  let solid=maxT;const cand=[];
  for(const b of BOXES){const f=b.static&&PEN_MAT[b.mat];
    if(!f||pen<=0){const t=rayAABB(ox,oy,oz,dx,dy,dz,b,solid);if(t>=0&&t<solid)solid=t;continue;}
    const r=rayAABB2(ox,oy,oz,dx,dy,dz,b,maxT);if(r)cand.push([r[0],r[1],f]);}
  if(dy<-1e-6){const t=-oy/dy;if(t<solid)solid=t;}
  cand.sort((a,b)=>a[0]-b[0]);
  let left=pen,stop=solid;const segs=[];
  for(const [t0,t1,f] of cand){if(t0>=stop)break;const ex=Math.min(t1,stop),cost=(ex-t0)*f;
    if(cost>left){stop=t0+left/f;break;}
    left-=cost;segs.push([t0,ex,Math.max(.35,1-.55*cost/pen)]);}
  return {stopT:stop,segs};
}
function segBlocked(ax,ay,az,bx,by,bz,useSmoke){
  const dx=bx-ax,dy=by-ay,dz=bz-az,len=Math.hypot(dx,dy,dz);if(len<1e-6)return false;
  const ux=dx/len,uy=dy/len,uz=dz/len;
  for(const b of BOXES){if(rayAABB(ax,ay,az,ux,uy,uz,b,len)>=0)return true;}
  if(useSmoke)for(const s of smokes){if(s.r<1)continue;
    const px=s.x-ax,py=s.y-ay,pz=s.z-az;const t=clamp(px*ux+py*uy+pz*uz,0,len);
    const qx=ax+ux*t-s.x,qy=ay+uy*t-s.y,qz=az+uz*t-s.z;if(qx*qx+qy*qy+qz*qz<s.r*s.r*.92)return true;}
  return false;
}
function collides(x,z,feet,r){for(const b of BOXES){if(x+r>b.x0&&x-r<b.x1&&z+r>b.z0&&z-r<b.z1&&feet<b.y1-.36&&feet+1.7>b.y0)return true;}return false;}
function groundAt(x,z,feet,r){let g=0;for(const b of BOXES){if(x+r>b.x0&&x-r<b.x1&&z+r>b.z0&&z-r<b.z1&&feet>=b.y1-.36&&b.y1>g)g=b.y1;}return g;}
function clear2D(x0,z0,x1,z1){
  const dx=x1-x0,dz=z1-z0,len=Math.hypot(dx,dz);if(len<1e-4)return true;
  for(const b of NAVB){
    if(x0>b.x0&&x0<b.x1&&z0>b.z0&&z0<b.z1){ // starting inside the safety margin: test the real wall instead
      const r={x0:b.x0+.42,x1:b.x1-.42,z0:b.z0+.42,z1:b.z1-.42,y0:0,y1:10};if(rayAABB(x0,1,z0,dx/len,0,dz/len,r,len)>=0)return false;continue;}
    if(rayAABB(x0,1,z0,dx/len,0,dz/len,b,len)>=0)return false;}
  return true;
}
const inNavBox=(x,z)=>NAVB.some(b=>x>b.x0&&x<b.x1&&z>b.z0&&z<b.z1);

/* ---------- nav: grid nodes + all-pairs next-hop table ---------- */
function buildNav(){
  NAVB=BOXES.filter(b=>b.y1>.4).map(b=>({x0:b.x0-.5,x1:b.x1+.5,z0:b.z0-.5,z1:b.z1+.5,y0:0,y1:10}));
  NODES=[];
  for(let x=-MW+1.75;x<=MW-1.7;x+=2.5)for(let z=-MDp+2.5;z<=MDp-2.4;z+=2.5)if(!inNavBox(x,z))NODES.push({x,z});
  const n=NODES.length;ADJ=NODES.map(()=>[]);
  for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){
    const a=NODES[i],b=NODES[j],d=Math.hypot(a.x-b.x,a.z-b.z);
    if(d<3.7&&clear2D(a.x,a.z,b.x,b.z)){ADJ[i].push([j,d]);ADJ[j].push([i,d]);}
  }
  NEXT=new Int16Array(n*n).fill(-1);
  const dist=new Float64Array(n),heap=[];
  const push=(d,i)=>{heap.push([d,i]);let k=heap.length-1;while(k>0){const p=(k-1)>>1;if(heap[p][0]<=heap[k][0])break;[heap[p],heap[k]]=[heap[k],heap[p]];k=p;}};
  const pop=()=>{const top=heap[0],last=heap.pop();if(heap.length){heap[0]=last;let k=0;for(;;){const l=k*2+1,r=l+1;let m=k;if(l<heap.length&&heap[l][0]<heap[m][0])m=l;if(r<heap.length&&heap[r][0]<heap[m][0])m=r;if(m===k)break;[heap[m],heap[k]]=[heap[k],heap[m]];k=m;}}return top;};
  for(let t=0;t<n;t++){
    dist.fill(1e9);dist[t]=0;heap.length=0;push(0,t);
    while(heap.length){const [d,u]=pop();if(d>dist[u])continue;
      for(const [v,w] of ADJ[u]){const nd=d+w;if(nd<dist[v]){dist[v]=nd;NEXT[v*n+t]=u;push(nd,v);}}}
  }
}
function nearestNode(x,z){
  let best=-1,bd=1e9,fb=0,fd=1e9;
  for(let i=0;i<NODES.length;i++){const d=Math.hypot(NODES[i].x-x,NODES[i].z-z);if(d<fd){fd=d;fb=i;}if(d<bd&&d<8&&clear2D(x,z,NODES[i].x,NODES[i].z)){bd=d;best=i;}}
  return best>=0?best:fb;
}
function buildPath(x0,z0,x1,z1){
  if(clear2D(x0,z0,x1,z1))return [{x:x1,z:z1}];
  const n=NODES.length,s=nearestNode(x0,z0),t=nearestNode(x1,z1);
  const pts=[];let u=s,guard=0;
  pts.push({x:NODES[s].x,z:NODES[s].z});
  while(u!==t&&guard++<400){u=NEXT[u*n+t];if(u<0)break;pts.push({x:NODES[u].x,z:NODES[u].z});}
  pts.push({x:x1,z:z1});
  const out=[];let cx=x0,cz=z0,i=0;
  while(i<pts.length){let j=pts.length-1;while(j>i&&!clear2D(cx,cz,pts[j].x,pts[j].z))j--;out.push(pts[j]);cx=pts[j].x;cz=pts[j].z;i=j+1;}
  return out;
}
function pathLen(x0,z0,x1,z1){const p=buildPath(x0,z0,x1,z1);let L=0,cx=x0,cz=z0;for(const q of p){L+=Math.hypot(q.x-cx,q.z-cz);cx=q.x;cz=q.z;}return L;}

/* ---------- analytic hitboxes (work for bots, remote players and dummies alike) ---------- */
function raySphere(ox,oy,oz,dx,dy,dz,cx,cy,cz,r){
  const lx=cx-ox,ly=cy-oy,lz=cz-oz;const tc=lx*dx+ly*dy+lz*dz;if(tc<0)return -1;
  const d2=lx*lx+ly*ly+lz*lz-tc*tc;if(d2>r*r)return -1;return tc-Math.sqrt(r*r-d2);
}
function rayCylY(ox,oy,oz,dx,dy,dz,cx,cz,r,y0,y1){
  const px=ox-cx,pz=oz-cz;const a=dx*dx+dz*dz;if(a<1e-9)return -1;
  const b=2*(px*dx+pz*dz),c=px*px+pz*pz-r*r;const disc=b*b-4*a*c;if(disc<0)return -1;
  const sq=Math.sqrt(disc);
  for(const t of [(-b-sq)/(2*a),(-b+sq)/(2*a)]){if(t<0)continue;const y=oy+dy*t;if(y>=y0&&y<=y1)return t;}
  return -1;
}
function hitDims(e){const c=e.cs||0;return {head:1.62-.47*c,bodyTop:1.48-.44*c,legTop:.9-.34*c};}
function rayHitEnt(ox,oy,oz,dx,dy,dz,e,maxT){
  const h=hitDims(e);const y=e.y;let best=maxT,part=null,t;
  t=raySphere(ox,oy,oz,dx,dy,dz,e.x,y+h.head,e.z,.17);if(t>=0&&t<best){best=t;part='head';}
  t=rayCylY(ox,oy,oz,dx,dy,dz,e.x,e.z,.27,y+h.legTop,y+h.bodyTop);if(t>=0&&t<best){best=t;part='body';}
  t=rayCylY(ox,oy,oz,dx,dy,dz,e.x,e.z,.21,y,y+h.legTop);if(t>=0&&t<best){best=t;part='legs';}
  return part?{t:best,part}:null;
}

/* ---------- audio ---------- */
let AC=null,master=null,noiseBuf=null,volSetting=.7;
function initAudio(){
  if(AC){if(AC.state!=='running'&&AC.state!=='closed'){try{const p=AC.resume();if(p&&p.catch)p.catch(()=>{});}catch(e){}}return;}
  try{AC=new (window.AudioContext||window.webkitAudioContext)();master=AC.createGain();master.gain.value=volSetting*.6;master.connect(AC.destination);
    noiseBuf=AC.createBuffer(1,AC.sampleRate*.4,AC.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;}catch(e){AC=null;}
  if(AC)loadSfx();
}
/* recorded gun sounds (OpenGameArt CC0: The Free Firearm Sound Library, Gun Reload Sounds, Handgun Reload) */
const SFX={buf:{},loading:false};
function RLA_SFX(d){window.RLA_SFXDATA=d;}
function loadSfx(){if(SFX.loading||!AC)return;SFX.loading=true;
  const go=()=>{const D=window.RLA_SFXDATA;if(!D)return;for(const k in D){try{const bin=atob(D[k]);const u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
      const r=AC.decodeAudioData(u.buffer,b=>{SFX.buf[k]=b;},()=>{});if(r&&r.catch)r.catch(()=>{});}catch(e){}}};
  // extra CC0 recordings (The Free Firearm Sound Library): AK-47 near shot for the 정찰자 rifles
  try{fetch('assets/snd_scout_ak.wav?v=1').then(r=>r.arrayBuffer()).then(b=>AC.decodeAudioData(b,x=>{SFX.buf.scout_ak=x;},()=>{})).catch(()=>{});}catch(e){}
  if(window.RLA_SFXDATA)go();else{const sc=document.createElement('script');sc.src='assets/sfx.js?v=2';sc.async=true;sc.onload=go;sc.onerror=()=>{SFX.loading=false;};document.head.appendChild(sc);}}
function sfxPlay(k,vol,pan,o){const b=SFX.buf[k];if(!b||!AC||vol<.01)return null;o=o||{};const t=AC.currentTime+(o.delay||0);
  const s=AC.createBufferSource();s.buffer=b;s.playbackRate.value=o.rate||1;let n=s;
  if(o.lp){const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=o.lp;f.Q.value=.5;n.connect(f);n=f;}
  if(o.hp){const f=AC.createBiquadFilter();f.type='highpass';f.frequency.value=o.hp;f.Q.value=.6;n.connect(f);n=f;}
  const g=AC.createGain();g.gain.value=vol;n.connect(g);g.connect(outNode(pan));
  try{if(o.dur)s.start(t,o.off||0,o.dur);else s.start(t,o.off||0);}catch(e){return null;}return s;}

function setVolume(v){volSetting=v;if(master)master.gain.value=v*.6;}
function outNode(pan){if(!AC)return null;if(pan&&AC.createStereoPanner){const p=AC.createStereoPanner();p.pan.value=clamp(pan,-1,1);p.connect(master);return p;}return master;}
function sShot(vol,bright,len,pan){
  if(!AC||vol<.02)return;const t=AC.currentTime;len=len||1;const out=outNode(pan);
  const s=AC.createBufferSource();s.buffer=noiseBuf;const f=AC.createBiquadFilter();f.type='lowpass';
  f.frequency.setValueAtTime(4200*bright,t);f.frequency.exponentialRampToValueAtTime(260,t+.14*len);
  const g=AC.createGain();g.gain.setValueAtTime(.7*vol,t);g.gain.exponentialRampToValueAtTime(.001,t+.18*len);
  s.connect(f);f.connect(g);g.connect(out);s.start(t);s.stop(t+.2*len+.05);
  const o=AC.createOscillator(),og=AC.createGain();o.frequency.setValueAtTime(140*bright,t);o.frequency.exponentialRampToValueAtTime(45,t+.1*len);
  og.gain.setValueAtTime(.5*vol,t);og.gain.exponentialRampToValueAtTime(.001,t+.12*len);o.connect(og);og.connect(out);o.start(t);o.stop(t+.13*len+.02);
}
function tone(freq,dur,vol,type,slide,pan){
  if(!AC||vol<.005)return;const t=AC.currentTime;const o=AC.createOscillator(),g=AC.createGain();o.type=type||'square';
  o.frequency.setValueAtTime(freq,t);if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+dur);
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(outNode(pan));o.start(t);o.stop(t+dur+.02);
}
function whoosh(f0,f1,v,pan){if(!AC)return;const t=AC.currentTime;const s=AC.createBufferSource();s.buffer=noiseBuf;const f=AC.createBiquadFilter();f.type='bandpass';f.frequency.setValueAtTime(f0||600,t);f.frequency.exponentialRampToValueAtTime(f1||2400,t+.25);const g=AC.createGain();g.gain.setValueAtTime(v||.35,t);g.gain.exponentialRampToValueAtTime(.001,t+.3);s.connect(f);f.connect(g);g.connect(outNode(pan));s.start(t);s.stop(t+.32);}
// footstep: heel + toe noise taps shaped by the surface
const STEP_SURF={sand:{f:700,q:.7,v:.9,len:.09},concrete:{f:2100,q:1.1,v:.8,len:.06},snow:{f:1100,q:.6,v:.75,len:.11},wet:{f:2600,q:.9,v:.8,len:.07,splash:1},
  wood:{f:1300,q:1.6,v:.9,len:.07,thump:180},metal:{f:2400,q:5,v:.75,len:.08,ring:1900}};
function stepSfx(vol,pan,surf,heavy){
  if(!AC||vol<.01)return;const S=STEP_SURF[surf]||STEP_SURF.concrete;const t0=AC.currentTime,out=outNode(pan);
  [0,.045].forEach((dt,i)=>{const t=t0+dt;const s=AC.createBufferSource();s.buffer=noiseBuf;s.playbackRate.value=.8+Math.random()*.4;
    const f=AC.createBiquadFilter();f.type='bandpass';f.frequency.value=S.f*(i?1.25:1)*(.9+Math.random()*.2);f.Q.value=S.q;
    const g=AC.createGain();const v=vol*S.v*(i?.55:1)*(heavy?1.5:1);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+S.len*(heavy?1.6:1));
    s.connect(f);f.connect(g);g.connect(out);s.start(t,Math.random()*.3);s.stop(t+S.len*2);});
  const lo=AC.createOscillator(),lg=AC.createGain();lo.frequency.setValueAtTime((S.thump||95)*(heavy?.8:1),t0);lo.frequency.exponentialRampToValueAtTime(45,t0+.08);
  lg.gain.setValueAtTime(vol*(heavy?.5:.28),t0);lg.gain.exponentialRampToValueAtTime(.001,t0+.1);lo.connect(lg);lg.connect(out);lo.start(t0);lo.stop(t0+.12);
  if(S.ring){const o=AC.createOscillator(),og=AC.createGain();o.type='triangle';o.frequency.value=S.ring*(.95+Math.random()*.1);og.gain.setValueAtTime(vol*.06,t0);og.gain.exponentialRampToValueAtTime(.001,t0+.18);o.connect(og);og.connect(out);o.start(t0);o.stop(t0+.2);}
  if(S.splash){const s=AC.createBufferSource();s.buffer=noiseBuf;const f=AC.createBiquadFilter();f.type='highpass';f.frequency.value=4000;const g=AC.createGain();g.gain.setValueAtTime(vol*.25,t0+.02);g.gain.exponentialRampToValueAtTime(.001,t0+.12);s.connect(f);f.connect(g);g.connect(out);s.start(t0+.02);s.stop(t0+.15);}
}
const coinSfx=()=>{tone(988,.08,.1,'triangle');setTimeout(()=>tone(1319,.14,.1,'triangle'),70);};
const clickSfx=()=>tone(700,.03,.04,'triangle');
// spatialized volume/pan relative to a listener {x,z,yaw}
function spatial(L,x,z,range){
  const dx=x-L.x,dz=z-L.z,d=Math.hypot(dx,dz);const vol=clamp(1-d/(range||45),0,1);
  const rx=Math.cos(L.yaw),rz=-Math.sin(L.yaw);// listener right vector
  const pan=d<.5?0:clamp((dx*rx+dz*rz)/d,-1,1)*.8;
  return {vol:vol*vol,pan,d};
}

// unlock / re-wake game audio on any tap, key or return to the tab (mobile browsers suspend it)
['pointerdown','touchend','keydown','click'].forEach(t=>addEventListener(t,()=>{try{initAudio();}catch(e){}},{capture:true,passive:true}));
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&AC)try{initAudio();}catch(e){}});

/* ---------- key bindings: physical key -> the default key of the action (so all game code keeps using default codes) ---------- */
const KEY_ACTIONS=[['KeyW','앞으로'],['KeyS','뒤로'],['KeyA','왼쪽'],['KeyD','오른쪽'],['Space','점프'],['KeyC','앉기'],['ShiftLeft','걷기'],['KeyF','발사(키보드)'],['KeyZ','정조준'],['KeyR','장전'],
  ['Digit1','주무기'],['Digit2','보조무기'],['Digit3','칼'],['Digit4','조준선 바꾸기'],['KeyQ','Q 스킬'],['KeyE','E 스킬'],['KeyX','궁극기'],['KeyT','살펴보기'],['KeyV','스프레이'],['KeyO','핑'],['KeyG','코어 설치·해제'],
  ['KeyB','상점'],['Tab','점수판'],['KeyU','채팅'],['KeyN','마이크']];
let KB_WAIT=null;
/* ---------- the browser keeps its hands off during a match ----------
   Crouching with Ctrl turned ordinary keys into browser shortcuts: Ctrl+W (crouch and walk) closed the tab, Ctrl+R (crouch and reload) reloaded the page, Ctrl+1 to 3 jumped to another tab.
   Chrome on Android asks the page first, and so does a computer in full screen; in a normal computer window Ctrl+W cannot be stopped, so leaving a running match asks once.
   A long press or a right click no longer opens the browser's own menu anywhere, except where something can be typed. */
const typingIn=t=>!!(t&&t.closest&&t.closest('input,textarea,select'));
const inGameNow=()=>{try{return !!inMatchView();}catch(e){return false;}};
addEventListener('keydown',e=>{if(e._rl||!inGameNow()||typingIn(e.target))return;if(e.ctrlKey||e.metaKey||e.altKey||e.key==='Alt'||e.key==='ContextMenu'||/^F[1367]$/.test(e.key))e.preventDefault();},true);
addEventListener('contextmenu',e=>{if(!typingIn(e.target))e.preventDefault();},true);
addEventListener('dragstart',e=>{if(!typingIn(e.target))e.preventDefault();},true);
addEventListener('beforeunload',e=>{try{if(inGameNow()&&!M.ended&&!M.demo&&!M.mode.range&&!M.mode.tut){e.preventDefault();e.returnValue='';}}catch(_){}});
function kbMap(){try{return (typeof S==='function'&&S().keys)||{};}catch(e){return {};}}
function kbRemap(code){const m=kbMap();for(const def in m){if(m[def]===code)return def;}
  if(m[code]&&m[code]!==code)return null; // its default key was moved elsewhere -> this key does nothing now
  return code;}
const keyName=c=>!c?'-':c.replace(/^Key/,'').replace(/^Digit/,'').replace('ShiftLeft','L-Shift').replace('ShiftRight','R-Shift').replace('ControlLeft','L-Ctrl').replace('AltLeft','L-Alt').replace('Space','Space').replace('Arrow','');
['keydown','keyup'].forEach(type=>addEventListener(type,e=>{
  if(e._rl)return;const tg=e.target;if(tg&&(tg.tagName==='INPUT'||tg.tagName==='TEXTAREA'||tg.tagName==='SELECT'))return;
  if(KB_WAIT&&type==='keydown'){e.preventDefault();e.stopImmediatePropagation();const f=KB_WAIT;KB_WAIT=null;f(e.code==='Escape'?null:e.code);return;}
  const to=kbRemap(e.code);if(to===e.code)return;
  e.stopImmediatePropagation();if(to===null){return;}
  if(to==='Tab'||to==='Space')e.preventDefault();
  const ev=new KeyboardEvent(type,{code:to,key:e.key,repeat:e.repeat,bubbles:true,cancelable:true,shiftKey:e.shiftKey,ctrlKey:e.ctrlKey});ev._rl=1;(tg||window).dispatchEvent(ev);if(ev.defaultPrevented)e.preventDefault();
},true));
