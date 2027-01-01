/* SCENES: "혼자가 아니다" — RIFTLINE promo film */
'use strict';
(function(){
const lerp=F.lerp,ss=F.ss,rg=F.rg,sat=F.sat,E=F.E,N=F.noise,K=F.key,add=F.vadd,S=F.S01,D=Math.PI/180;
const A=F.A={};F.moreCh=['ch_sable','ch_raven','ch_warden','ch_sentry',skinModelKey('wraith','hunter')];
const PRE={dusk:{sun:[1.35,.20],skyK:1.0,top:[.20,.15,.32],mid:[.62,.34,.40],low:[1.12,.54,.28],sunC:[1,.52,.20],sunK:1.05,lc:[1,.62,.34],li:6.2,cl:1}};F.PRE=PRE;
const COV=[.6,0,3.2];   // NOVA's stone block
F.stage=async()=>{
  A.nova=F.Actor('nova',{gun:'wraith',skin:'hunter'});A.spec=F.Actor('specter',{gun:'wraith'});A.bast=F.Actor('bastion',{gun:'viper'});A.kr=F.Actor('kr2',{scale:1.25});A.mec=F.Actor('mecop',{scale:1.32});
  A.en=['sable','raven','warden','sentry','raven','sable'].map(a=>F.Actor(a,{gun:'lance'}));F.drone=F.mkDrone();F.mis=[0,1,2,3,4,5,6,7].map(()=>F.mkMissile());
  const M=F.mat,c=F.cover=new T3.Group();F.add(F.rbox(2.7,.98,.56,.05,1.5).translate(0,.49,0),M.stone,{p:c});F.add(F.rbox(2.84,.15,.62,.04,1.5).translate(0,1.05,0),M.stoneL,{p:c});F.add(F.rbox(2.95,.16,.76,.05,1.5).translate(0,.08,0),M.stoneL,{p:c});c.position.set(...COV);F.S.add(c);
  await F.heroFloor(.3,9.6,8,8.6,200,.055);await F.heroFloor(.6,.2,9,10,190,.045);
  const R=A.kr.c.robot;A.kr.joint=(hex,k)=>{R.joint.emissive.set(hex).convertSRGBToLinear();R.joint.emissiveIntensity=k;};A.mec.c.mats.forEach(m=>{m.emissive.setRGB(0,0,0);});
  const e=A.mec.c.mats[0];A.mec.eye=k=>{A.mec.eyeK=k;};
};
const all=()=>[A.nova,A.spec,A.bast,A.kr,A.mec,...A.en];
/* ---------- acting helpers ---------- */
const CY=.92;     // seconds for one step pair at walking pace used in the film
function walk(a,t,x,z,yaw,o){o=o||{};const h=o.hd;a.show().pose({p:[x,o.y||0,z],yaw,clip:[[o.clip||'Walk',t*(o.sp||1)+(o.ph||0),1]],sp:o.lean,hd:h,look:o.look,lookK:o.lookK,gun:o.gun===false?null:Object.assign({yaw:yaw,pitch:0,low:.75},o.gun||{})});return a;}
// crouched behind something, shooting over it
function shootPose(a,p,yaw,pitch,kick,o){o=o||{};const h=o.h==null?-.16:o.h,b=Math.sin((o.t||0)*2.1)*.006;a.show().pose({p,yaw,hip:[0,h+b,.04],hr:[-6,-14,0],sp:[-12+kick*3,4,0],fL:{p:[-.14,a.ag==='bastion'?.09:.088,-.24],r:[0,8,0]},fR:{p:[.17,.088,.26],r:[0,-30,0]},gun:{yaw:yaw+(o.dy||0),pitch,kick,low:o.low||0}});return a;}
const kickAt=(t,T)=>{let k=0;for(const x of T)if(t>=x)k=Math.max(k,Math.exp(-(t-x)*22));return k;};
const burst=(t0,n,r)=>Array.from({length:n},(_,i)=>t0+i/(r||11));
// one gun firing: flashes, shells, tracers; T = shot times, aim(t) world point
function fire(a,t,T,aim,s0,o){o=o||{};const m=a.muzzle(),p=[m.x,m.y,m.z],q=aim;const d=F.vnrm(F.vsub(q,p));T.forEach((x,i)=>{const u=t-x;if(u<0||u>2.4)return;F.muzzle(p,d,u,s0+i,{k:o.k||1,li:o.li});if(i%3===0)F.muzzleSmoke(p,d,u,s0+i);if(!o.nt){const e=add(q,[S(i,s0)-.5,S(i,s0+1)-.5,S(i,s0+2)-.5],o.sp==null?.7:o.sp);F.tracer(p,add(p,F.vnrm(F.vsub(e,p)),60),u,170,{w:.028});}
    if(o.sh!==false){const r=v3(1,0,0).applyQuaternion(a.Rq);F.shell(add(p,d,-.42),[r.x*2.2+S(i,3)*.6,1.6+S(i,4)*.8,r.z*2.2+S(i,5)*.5],u,s0+i);}});}
// NOVA sitting with her back against the block, facing the sun
function backPose(a,o){o=o||{};const br=Math.sin((o.t||0)*5.2)*.012*(o.br==null?1:o.br);a.show().pose({p:o.p||[COV[0]+.02,0,COV[2]+.60],yaw:180+(o.y||0),hip:[0,-.60+br*.5,.01],hr:[12,0,0],sp:[-6+br*120,o.tw||0,0],hd:o.hd,look:o.look,lookK:o.lookK,fL:{p:[-.18,.088,-.40],r:[0,12,0],k:[-.30,1,-.5]},fR:{p:[.16,.088,-.70],r:[8,-14,0],k:[.22,1,-.6]},gun:{yaw:180+(o.gy==null?-34:o.gy),pitch:o.gp==null?52:o.gp,low:.22,off:[.03,-.17,-.05],noL:true},hL:{p:[-.235,.50+Math.sin((o.t||0)*5.2)*.006,-.30],e:[-1,.05,.55],f:[.25,-.30,-1],t:[.9,.1,-.2],c:26}});
  return a;}
/* ---------- big fighters ---------- */
const FY={kr2:.082,mecop:.066};
const G=(a,o)=>{const y=FY[a.ag],f=(p,r,k)=>({p:[p[0],p[1]+y,p[2]],r,k});return Object.assign({hip:o.hip,hr:o.hr||[0,0,0],sp:o.sp||[0,0,0],hd:o.hd||[0,0,0],fL:f(o.L[0],o.L[1]||[0,0,0],o.L[2]||[-.15,0,-1]),fR:f(o.R[0],o.R[1]||[0,0,0],o.R[2]||[.15,0,-1]),hL:{p:o.l[0],e:o.l[1]||[-1,-.7,.3],f:o.l[2]||[.1,.2,-1],t:o.l[3]||[.9,.3,0],c:o.l[4]==null?88:o.l[4]},hR:{p:o.r[0],e:o.r[1]||[1,-.7,.3],f:o.r[2]||[-.1,.2,-1],t:o.r[3]||[-.9,.3,0],c:o.r[4]==null?88:o.r[4]}},{});};
const FP={
  stand:{hip:[0,-.03,0],sp:[3,0,0],L:[[-.17,0,.02],[0,14,0]],R:[[.17,0,-.02],[0,-14,0]],l:[[-.34,.94,-.04],[-1,0,.4],[.05,-1,-.1],[.4,0,-1],55],r:[[.34,.94,-.04],[1,0,.4],[-.05,-1,-.1],[-.4,0,-1],55]},
  guard:{hip:[0,-.13,0],hr:[-4,-22,0],sp:[-9,-8,0],hd:[4,26,0],L:[[-.17,0,-.28],[0,10,0]],R:[[.20,0,.30],[0,-38,0]],l:[[-.15,1.30,-.44]],r:[[.17,1.22,-.30]]},
  wideL:{hip:[0,-.20,.02],hr:[-8,20,0],sp:[-10,18,0],hd:[6,-34,0],L:[[-.24,0,-.20],[0,20,0]],R:[[.26,0,.30],[0,-30,0]],l:[[-.40,1.12,-.30]],r:[[.30,1.05,.12]]},
  wind:{hip:[.03,-.17,.10],hr:[-4,-42,0],sp:[-4,-34,0],hd:[2,62,0],L:[[-.18,0,-.32],[0,6,0]],R:[[.20,0,.34],[-16,-46,0]],l:[[-.26,1.28,-.42]],r:[[.46,1.30,.30],[.6,-.2,1],[-.3,.3,-1]]},
  hook:{hip:[-.02,-.17,-.12],hr:[-6,34,0],sp:[-10,40,0],hd:[4,-54,0],L:[[-.18,0,-.36],[0,24,0]],R:[[.20,.05,.30],[-34,-8,0]],l:[[-.28,1.16,-.18]],r:[[-.16,1.40,-.62],[1,.35,.1],[-1,.1,-.5],[0,1,-.2]]},
  punch:{hip:[0,-.17,-.16],hr:[-8,30,0],sp:[-12,30,0],hd:[8,-52,0],L:[[-.17,0,-.46],[0,14,0]],R:[[.20,.05,.38],[-38,-10,0]],l:[[-.26,1.18,-.14]],r:[[.02,1.34,-.74],[1,-.15,.2],[0,0,-1],[-1,.1,0]]},
  jab:{hip:[0,-.15,-.10],hr:[-6,-30,0],sp:[-10,-26,0],hd:[6,48,0],L:[[-.17,0,-.44],[0,6,0]],R:[[.20,0,.32],[-14,-36,0]],l:[[-.02,1.34,-.72],[-1,-.15,.2],[0,0,-1],[1,.1,0]],r:[[.24,1.20,-.16]]},
  duck:{hip:[.12,-.42,.02],hr:[-14,-14,-8],sp:[-30,4,-10],hd:[26,8,0],L:[[-.22,0,-.26],[0,14,0]],R:[[.26,.04,.30],[-28,-34,0]],l:[[-.10,.98,-.44]],r:[[.24,.86,-.24]]},
  gut:{hip:[.02,-.30,-.18],hr:[-10,36,0],sp:[-16,34,0],hd:[14,-60,0],L:[[-.20,0,-.46],[0,20,0]],R:[[.22,.06,.34],[-40,-10,0]],l:[[-.26,1.06,-.14]],r:[[.02,.98,-.66],[1,-.3,.2],[0,.1,-1],[-1,.2,0]]},
  upper:{hip:[0,.02,-.12],hr:[4,34,0],sp:[10,34,0],hd:[16,-52,0],L:[[-.18,0,-.30],[0,18,0]],R:[[.18,.08,.22],[-46,-8,0]],l:[[-.30,1.00,.06]],r:[[.04,1.84,-.36],[1,-.6,-.2],[0,1,-.05],[-1,0,.2]]},
  hitB:{hip:[0,-.08,.20],hr:[14,10,0],sp:[24,12,0],hd:[20,0,8],L:[[-.18,.03,-.20],[18,10,0]],R:[[.20,0,.34],[0,-24,0]],l:[[-.52,1.26,-.18],[-1,.1,.4],[-.4,.3,-1],[.6,.6,0],30],r:[[.52,1.20,-.10],[1,.1,.4],[.4,.3,-1],[-.6,.6,0],30]},
  hitG:{hip:[0,-.18,.22],hr:[-26,0,0],sp:[-34,0,0],hd:[-10,0,0],L:[[-.18,0,-.14],[0,8,0]],R:[[.20,0,.26],[0,-20,0]],l:[[-.34,1.0,-.48],[-1,-.3,.3],[-.2,-.2,-1],[.8,.4,0],35],r:[[.34,.98,-.46],[1,-.3,.3],[.2,-.2,-1],[-.8,.4,0],35]},
  grab:{hip:[0,-.12,-.16],hr:[-6,10,0],sp:[-10,6,0],hd:[4,-14,0],L:[[-.20,0,-.38],[0,12,0]],R:[[.20,0,.30],[-8,-26,0]],l:[[-.12,1.42,-.62],[-1,-.3,.2],[.2,.3,-1],[.9,.3,0],42],r:[[.12,1.46,-.64],[1,-.3,.2],[-.2,.3,-1],[-.9,.3,0],42]},
  throw:{hip:[0,-.22,-.05],hr:[-10,-58,0],sp:[-20,-56,0],hd:[8,40,0],L:[[-.24,0,-.10],[0,-20,0]],R:[[.24,0,.22],[0,-60,0]],l:[[.30,1.10,-.62],[-.4,-.6,-.6],[.6,-.1,-1],[.5,.8,0],30],r:[[.62,1.00,-.10],[1,-.3,.6],[1,-.1,-.3],[0,.8,-.6],30]},
  leap:{hip:[0,.06,-.02],hr:[10,-20,0],sp:[22,-26,0],hd:[-22,30,0],L:[[-.16,.26,-.30],[-20,6,0],[-.2,.3,-1]],R:[[.18,.14,.40],[-60,-10,0]],l:[[-.42,1.52,-.44],[-1,-.3,.2]],r:[[.34,1.92,.22],[.8,.2,.8],[-.2,.5,.6]]},
  slam:{hip:[0,-.22,-.18],hr:[-20,24,0],sp:[-30,26,0],hd:[14,-40,0],L:[[-.22,0,-.44],[0,16,0]],R:[[.22,.03,.34],[-34,-14,0]],l:[[-.36,1.02,.02]],r:[[.04,1.22,-.74],[1,.2,.2],[0,-.2,-1],[-1,0,.1]]},
  catch:{hip:[0,-.26,.06],hr:[-2,-8,0],sp:[4,-6,0],hd:[8,10,0],L:[[-.24,0,-.30],[0,14,0]],R:[[.26,0,.42],[0,-34,0]],l:[[-.09,1.33,-.52],[-1,-.4,.1],[0,1,.12],[1,0,-.1],16],r:[[.09,1.25,-.50],[1,-.4,.1],[0,1,.12],[-1,0,-.1],20]},
  down:{hip:[0,-.62,.10],hr:[24,0,0],sp:[-24,0,0],hd:[-14,0,6],L:[[-.24,0,-.40],[8,16,0],[-.3,.6,-1]],R:[[.20,0,-.02],[-30,-20,0],[.6,.2,-1]],l:[[-.46,.24,.30],[-1,.4,.6],[-.2,-1,0],[.6,0,-1],20],r:[[.44,.22,.24],[1,.4,.6],[.2,-1,0],[-.6,0,-1],20]},
  land:{hip:[.02,-.48,.05],hr:[-24,0,0],sp:[-26,8,0],hd:[34,-6,0],L:[[-.25,0,-.34],[0,12,0],[-.3,0,-1]],R:[[.20,.06,.42],[-50,-8,0],[.2,-.6,-1]],l:[[-.62,.92,.32],[-.4,.3,1],[-.5,-.2,.9],[0,1,0],30],r:[[.20,.09,-.42],[1,.2,.2],[0,-.7,-1],[-1,0,0],80]},
  fall:{hip:[0,0,0],hr:[0,0,0],sp:[-8,0,0],hd:[-18,0,0],L:[[-.15,.22,-.18],[-34,8,0],[-.2,0,-1]],R:[[.13,.06,.16],[-52,-8,0]],l:[[-.62,1.30,.10],[-.6,.2,.8],[-.8,-.3,.4],[0,.6,-.6],28],r:[[.60,1.26,.14],[.6,.2,.8],[.8,-.3,.4],[0,.6,-.6],28]},
  dash:{hip:[0,0,0],hr:[0,16,0],sp:[-10,18,0],hd:[44,-26,0],L:[[-.14,.12,.16],[-60,6,0]],R:[[.14,.02,.34],[-70,-6,0]],l:[[-.34,1.02,.34],[-.7,.2,.8],[-.2,-.9,.3],[.5,0,-1]],r:[[.32,1.06,.40],[.7,.2,.9],[.2,-.9,.3],[-.5,0,-1]]},
  superP:{hip:[0,0,0],hr:[0,26,0],sp:[-4,30,0],hd:[52,-50,0],L:[[-.14,.10,.22],[-64,6,0]],R:[[.14,.0,.40],[-74,-6,0]],l:[[-.36,1.10,.30],[-.7,.2,.8],[-.2,-.9,.3],[.5,0,-1]],r:[[.10,1.86,-.22],[1,-.1,.2],[0,1,-.12],[-1,0,.1]]},
  power:{hip:[0,-.16,0],hr:[-4,0,0],sp:[-2,0,0],hd:[6,0,0],L:[[-.27,0,-.06],[0,22,0]],R:[[.27,0,.06],[0,-22,0]],l:[[-.40,.98,-.22],[-1,-.1,.5],[.2,.1,-1],[.8,.5,0]],r:[[.40,.98,-.22],[1,-.1,.5],[-.2,.1,-1],[-.8,.5,0]]},
  point:{hip:[0,-.05,0],hr:[0,12,0],sp:[0,16,0],hd:[4,-26,0],L:[[-.18,0,-.12],[0,12,0]],R:[[.18,0,.10],[0,-18,0]],l:[[-.36,.96,0],[-1,0,.4],[.05,-1,-.1],[.4,0,-1],70],r:[[.16,1.46,-.66],[1,-.4,.2],[0,0,-1],[-1,.1,0],[6,80,84,88]]},
  up:{hip:[0,-.04,0],hr:[0,-10,0],sp:[6,-8,0],hd:[16,12,0],L:[[-.18,0,-.06],[0,12,0]],R:[[.18,0,.08],[0,-16,0]],l:[[-.36,.98,-.02],[-1,0,.4],[.05,-1,-.1],[.4,0,-1],70],r:[[.30,1.96,-.10],[1,-.2,.3],[0,1,0],[-1,0,.2],88]},
};
const mir=o=>{const m=p=>[-p[0],p[1],p[2]],r=q=>q&&[q[0],-q[1],-q[2]],h=x=>[m(x[0]),x[1]&&m(x[1]),x[2]&&m(x[2]),x[3]&&m(x[3]),x[4]],f=x=>[m(x[0]),r(x[1]),x[2]&&m(x[2])];return {hip:m(o.hip),hr:r(o.hr),sp:r(o.sp),hd:r(o.hd),L:f(o.R),R:f(o.L),l:h(o.r),r:h(o.l)};};
// keys: [[time, pose name or 'm:name' (mirrored), ease], ...]
const pz=(a,n)=>G(a,n.startsWith('m:')?mir(FP[n.slice(2)]):FP[n]);
function act(a,t,keys,p,yaw,o){o=o||{};const s=K(keys.map(k=>[k[0],pz(a,k[1]),k[2]]),t);s.p=p;s.yaw=yaw;s.tilt=o.tilt;if(o.look){s.look=o.look;s.lookK=o.lookK;}a.show().pose(s);return a;}
F.act=act;F.FP=FP;
const kj=(k,emo)=>{const c={calm:0x3fa9ff,focus:0xffc23a,angry:0xff3a22,happy:0x5dff8a}[emo||'calm'];A.kr.joint(c,(k==null?1:k)*2.2);};
const mecEyes=(k,t)=>{if(!(k>0))return;const h=A.mec.pos('Head'),f=v3(0,0,-1).applyQuaternion(A.mec.B.Head.getWorldQuaternion(q4()).multiply(A.mec.rest.Head.q.clone().invert())),r=v3(1,0,0).applyQuaternion(A.mec.B.Head.getWorldQuaternion(q4()).multiply(A.mec.rest.Head.q.clone().invert())),u=v3().crossVectors(r,f);for(const s of[-1,1]){const p=h.clone().addScaledVector(f,.282).addScaledVector(r,s*.056).addScaledVector(u,.137);F.put(0,[p.x,p.y,p.z],.085*k,[16,9.5,1.4],1,{z:.1});F.put(0,[p.x,p.y,p.z],.34*k,[8,4.2,.5],.30,{z:.1});}};
const ship=(p,yaw,pitch,roll)=>{const s=F.ship;s.visible=true;s.position.set(...p);s.quaternion.copy(F.eq([pitch||0,yaw||0,roll||0]));s.updateMatrixWorld(true);return q=>{const v=s.localToWorld(v3(q[0],q[1],q[2]));return [v.x,v.y,v.z];};};
const discs=[[-.62*12,-.33*12,.30*12],[-.62*12,-.33*12,-.30*12],[.47*12,-.34*12,.47*12],[.47*12,-.34*12,-.47*12]].map(d=>[-d[2],d[1],d[0]]);
const engines=(L2W,t,k)=>discs.forEach((d,i)=>{const p=L2W(d);F.put(0,p,5.2,[1.6,6,14],.42*k,{});F.put(0,add(p,[0,-1,0],.7),8.5,[.8,3.2,8],.20*k,{});});
const drone=(p,yaw,pitch,roll,s)=>{const d=F.drone;d.visible=true;d.position.set(...p);d.scale.setScalar(s||.62);d.quaternion.copy(F.eq([pitch||0,(yaw||0)+90,0]));if(roll)d.quaternion.multiply(q4().setFromAxisAngle(v3(1,0,0),roll*D));d.updateMatrixWorld(true);};
const EN=[[-3.4,-8.2],[-1.5,-9.6],[1.2,-8.9],[3.7,-7.4],[-5.6,-5.4],[5.9,-4.6]];
const enemies=(t,f)=>A.en.forEach((a,i)=>f(a,i,EN[i]));
// fires that go on burning after the strike
const FIRES=[[-3.4,-8.2,1],[-1.2,-9.8,.8],[1.4,-9.0,.9],[3.9,-7.6,1.1],[-5.8,-5.2,.8],[6.1,-4.4,.8]];
const burning=(t,k,o)=>{o=o||{};FIRES.forEach(([x,z,s],i)=>{if(o.skip&&o.skip.includes(i))return;for(let j=0;j<5;j++){const a=j/5*TAU+i,rr=j?.30*s:0,h=(j?1.15:1.75)*s*(.85+.3*S(i*7+j,3))*k,w=h*.62;F.put(j%2?14:15,[x+Math.cos(a)*rr,h*.46-.06,z+Math.sin(a)*rr],w,[1,1,1],.95,{d:[.02,1,0],l:h,f:t*26+S(i*7+j,1)*64,z:j*.05});}F.glow([x,.6*s,z],2.6*s*k,[6,2.4,.6],.16);
    for(let j=0;j<6;j++){const T0=5,u=(t*.8+j/6*T0+S(i,6)*T0)%T0,q=u/T0,p=[x+Math.sin(u*.8+i)*.4+u*.35,.9+u*1.15*s,z-u*.25];F.put(j%2?2:6,p,(1.0+u*.85)*s*k,[.16,.13,.13],.34*Math.pow(1-q,1.2)*ss(0,.1,q)*(o.sm==null?1:o.sm),{f:(S(i*5+j,7)*50+t*9)%63,r:S(i*5+j,8)*6+t*.2});}if(i<1&&!o.nl)F.lamp([x+1.5,1.2,z],[1,.5,.18],(13+4*Math.sin(t*17+i*3)+3*Math.sin(t*41+i))*k,13);F.crack([x,0,z],1.6*s,i*2.7,.8);});};
// a soft light from the camera's side so faces turned away from the sun still read
const fill=(L,k,c,d)=>{const e=L.cam,a=L.at;F.lamp([e[0]+(a[0]-e[0])*.12+.5,e[1]+.75,e[2]+(a[2]-e[2])*.12],c||[.80,.88,1.0],k,d||9);};
const dark=()=>{F.doorK=.03;};
const haze=(t,B,n0,c,a,s0)=>{for(let i=0;i<n0;i++){const x=B[0]+((S(i,s0||1)+t*.010*(1+S(i,2)))%1-.5)*B[3],z=B[2]+(S(i,(s0||1)+1)-.5)*B[5],y=B[1]+S(i,(s0||1)+2)*B[4];F.put(i%2?2:10,[x,y,z],2.6+S(i,4)*2.6,c||[.8,.62,.56],(a||.16)*(.5+.5*Math.sin(t*.4+i*2.1)),{f:(S(i,5)*60+t*7)%63,r:S(i,6)*6+t*.05});}};
const wind=(t,k)=>F.leavesAt(t,{wind:.55+k*3});
// leaves thrown outward by a blast at p (time u since the blast)
const blast=(p,u,n0,o)=>{o=o||{};if(u<0)return;const m=new T3.Matrix4();F.air.forEach((im,k)=>{const N0=Math.min(im.count,Math.round(n0/4));for(let i=0;i<N0;i++){const s=k*200+i,a=S(s,1)*TAU,e=1-Math.exp(-u*(2.2+S(s,2)*1.5)),r=.5+(o.R||4)*(.35+S(s,3)*.9)*e,h=(o.h||1.6)*S(s,4)*(1-Math.exp(-u*4))*Math.exp(-u*.55)+.05+.12*Math.max(0,Math.sin(u*2+s));const z=.09+S(s,5)*.05;m.compose(v3(p[0]+Math.cos(a+u*.25)*r,p[1]+h,p[2]+Math.sin(a+u*.25)*r),q4().setFromEuler(new T3.Euler(u*(5+S(s,6)*6)*Math.exp(-u*.5)*2+s,u*3+s*2,s)),v3(z,z,z));im.setMatrixAt(i,m);}im.instanceMatrix.needsUpdate=true;});};
/* ================= the shots ================= */
const SH=F.SH=[];const shot=(id,d,f)=>SH.push({id,d,f});
const cam=(L,c,a,fov,o)=>{L.cam=c;L.at=a;if(fov)L.fov=fov;if(o)Object.assign(L,o);};
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
const focus=(L,p,ap,mx)=>{L.fz=dist(L.cam,p);L.ap=ap;if(mx)L.mx=mx;};
const shad=(L,c,r)=>{L.shC=c;L.shR=r;};
const WS=1.42;   // walking speed that matches the clip
// 1. boots on the temple stones
shot('feet',4.6,(t,L)=>{const z=13.35-WS*t;walk(A.nova,t,-.20,z,0,{ph:.10});walk(A.spec,t,-1.50,z+.55,0,{ph:.72});walk(A.bast,t,1.28,z+.30,0,{ph:.38});wind(t+3,.15);
  cam(L,[.26,.085+ss(0,4.6,t)*.03,7.35],[lerp(.06,-.04,ss(0,4,t)),lerp(.50,.92,ss(.5,4.2,t)),13],41,{roll:.035,ex:.80,dens:.013,volK:.6,shake:.10+.5*Math.max(0,Math.exp(-Math.abs(t-3.65)*9))});focus(L,[-.1,.1,z],.9,20);shad(L,[0,0,10],6.5);L.fade=1-ss(0,1.0,t);F.motes([0,0,9.5],[4,2.6,4],t,70,3,.5);
  for(let i=0;i<9;i++){const u=t-(i*.665-.2);if(u<0||u>1.3)continue;const zz=13.35-WS*(i*.665-.2);F.dustRing([-.20+(i%2?.10:-.10),0,zz-.1],u,.34,i,{n:7,T:1.2,a:.20,s:.5});}});
// 2. three abreast, sun behind them
shot('trio',4.1,(t,L)=>{const z=7.6-WS*t;walk(A.nova,t,0,z,0,{ph:.2,hd:[0,Math.sin(t*1.2)*14,0],gun:false});if(A.nova.c.gun)A.nova.c.gun.visible=false;walk(A.spec,t,-1.12,z+.75,0,{ph:.75,hd:[0,18-ss(.4,1.2,t)*42,0]});walk(A.bast,t,1.14,z+.92,0,{ph:.45,hd:[-4,-14+ss(1.4,2.2,t)*34,0]});wind(t+8,.15);
  const c=[lerp(-.55,.35,ss(0,4,t)),lerp(.50,.72,ss(0,4,t)),z-3.0];cam(L,c,[.02,1.17,z+.2],33,{ex:.86,dens:.012,volK:.6,shake:.10});fill(L,5);focus(L,[0,1.3,z],.55,16);shad(L,[0,0,z],5);F.motes([0,0,z],[4,2.6,4],t,60,5,.4);});
// 3. NOVA, close
shot('smirk',2.1,(t,L)=>{const z=1.9-WS*t*.8,up=ss(.85,1.35,t);walk(A.nova,t,0,z,0,{sp:.8,ph:.5,hd:[-2+up*3,-16+ss(.1,.9,t)*16,ss(.2,.8,t)*5],gun:{low:.75-up*.70,yaw:0}});walk(A.spec,t,-1.25,z+1.1,0,{sp:.8,ph:.75});walk(A.bast,t,1.35,z+1.3,0,{sp:.8,ph:.45});wind(t+13,.15);
  cam(L,[-.42,1.45,z-1.22],[.02,1.50,z],27,{ex:.92,dens:.010,volK:.5,shake:.08});fill(L,2.6,[.95,.92,1]);focus(L,[0,1.5,z-.08],1.5,18);shad(L,[0,0,z],3.4);});
// 4. over her shoulder: too many of them
const T4=[...burst(.10,5),...burst(.85,6),...burst(1.75,7)];
shot('over',2.6,(t,L)=>{F.cover.visible=true;const kk=kickAt(t,T4),yw=6+Math.sin(t*2.2)*7;shootPose(A.nova,[.72,0,4.02],yw,1.2,kk,{t,h:-.10});enemies(t,(a,i,[x,z])=>{const T=burst(.05+S(i,3)*.5,4).concat(burst(.9+S(i,4)*.6,5),burst(1.9+S(i,5)*.4,5)),yaw=180+Math.atan2(-( .7-x),-(4-z))/D+180;const tx=[.7,1.15,4];shootPose(a,[x+Math.sin(t+i)*.1,0,z+.6*t*(i%2)],Math.atan2(-(tx[0]-x),-(tx[2]-z))/D,-.6,kickAt(t,T),{t:t+i,h:-.05});fire(a,t,T,tx,i*20,{sp:1.6,sh:false,li:5});});
  fire(A.nova,t,T4,[lerp(-2,0,S(Math.floor(t*4),1)),1.1,-9],7,{sp:.9});[.18,.42,.66,.95,1.2,1.38,1.62,1.9,2.1,2.3].forEach((x,i)=>F.hit([-.35+S(i,1)*2.1,.55+S(i,2)*.56,2.92],[0,.35,-1],t-x,i,{k:1.1}));[.3,.8,1.5,2.05].forEach((x,i)=>F.hit([.1+S(i,7)*1.6,1.13,3.05],[0,1,-.4],t-x,i+30,{k:1.2}));wind(t+18,.2);
  cam(L,[2.05-.25*t,1.62,5.75],[-.55,1.05,-4],40,{ex:1.0,shake:.42,dens:.014});focus(L,[.7,1.3,3.6],.5,14);shad(L,[0,0,0],11);});
// 5. them
shot('foes',1.5,(t,L)=>{F.cover.visible=true;enemies(t,(a,i,[x,z])=>{const T=burst(.02+S(i,6)*.2,6,10).concat(burst(.8+S(i,7)*.2,6,10)),tx=[.7,1.0,4];shootPose(a,[x,0,z+.7*t],Math.atan2(-(tx[0]-x),-(tx[2]-z))/D,-.4,kickAt(t,T),{t:t+i,h:-.06});fire(a,t,T,tx,i*20+300,{sp:.8,li:11});});wind(t+22,.2);
  cam(L,[-.35+.3*t,.72,-5.0],[-2.35,1.28,-9.2],38,{ex:1.0,shake:.45});focus(L,[-3.4,1.3,-7.9],.6,14);shad(L,[-1.5,0,-7],7);});
// 6. back against the stone
shot('slam',1.9,(t,L)=>{F.cover.visible=true;const k=ss(.30,.72,t);if(t<.52){const T=burst(.0,3);shootPose(A.nova,[lerp(.72,.62,k),0,lerp(4.02,3.95,k)],lerp(0,96,k),lerp(1,20,k),kickAt(t,T),{t,h:lerp(-.10,-.34,k),low:k*.4});fire(A.nova,t,T,[-1,1.1,-9],70,{});}else{const u=E.back(sat((t-.52)/.32));backPose(A.nova,{p:[lerp(.56,COV[0]+.02,u),0,lerp(4.02,COV[2]+.60,u)],t,hd:[lerp(8,-6,ss(.7,1.1,t)),lerp(-30,16,ss(.8,1.4,t)),0]});}
  [.05,.16,.3,.44,.6,.72,.85,1.0,1.12,1.28,1.45,1.6,1.75].forEach((x,i)=>{F.hit([-.5+S(i,11)*2.2,1.08+S(i,12)*.06,2.95+S(i,13)*.3],[0,1,.45],t-x,i+50,{k:1.35,c:8});F.tracer([-3+S(i,14)*6,1.4,-9],[.2+S(i,15)*2,1.35+S(i,16)*.5,9],t-x-.02,150,{});});if(t>.78)F.dustRing([.62,0,3.72],t-.80,.5,3,{n:10,a:.3,T:1});wind(t+25,.2);
  cam(L,[3.25,.52,5.6-.2*t],[.62,.70,3.65],33,{ex:1.0,shake:.40+.7*Math.exp(-Math.abs(t-.84)*14)});focus(L,[.6,.8,3.7],.6,14);shad(L,[.6,0,3.6],3.2);});
// 7. the call
shot('call',5.0,(t,L)=>{F.cover.visible=true;const ear=ss(.05,.38,t);backPose(A.nova,{t,ear,hd:[4+Math.sin(t*3)*2,lerp(14,-10,ss(.2,1.2,t))+Math.sin(t*2.1)*5+(t>3.6?ss(3.6,3.9,t)*26:0),-6],tw:Math.sin(t*1.7)*3});
  for(let i=0;i<22;i++){const x=i*.215+S(i,3)*.12;F.hit([-.55+S(i,21)*2.3,1.09+S(i,22)*.04,2.95+S(i,23)*.32],[0,1,.35],t-x,i+80,{k:1.1,c:7});if(i%2)F.tracer([-3+S(i,24)*6,1.4,-9],[S(i,25)*2,1.45+S(i,26)*.6,9],t-x,150,{});}wind(t+29,.2);
  cam(L,[lerp(1.62,1.28,E.out(t/5)),.70,lerp(6.05,5.42,E.out(t/5))],[.62,.80,3.9],27,{ex:1.06,shake:.24});focus(L,[.6,.86,3.95],1.2,18);shad(L,[.6,0,3.8],2.4);F.motes([.6,0,4],[2,2,2],t,30,9,.4);});
// 8. the friends go down
shot('friends',2.1,(t,L)=>{F.cover.visible=true;const tb=1.02,B=[-5.6,0,4.7];const run=(a,x0,z,ph)=>{if(t<tb)walk(a,t,x0+4.9*t,z,-90,{clip:'Sprint',ph,gun:{low:.5}});else{const u=t-tb,dx=x0+4.9*tb,fl=Math.min(u,.82),d=dx<B[0]?-1:1;a.show().pose({p:[dx+d*3.0*fl+1.2*fl,Math.max(0,3.6*fl-4.6*fl*fl),z+(z>B[2]?1.6:-1.4)*fl],yaw:-90,tilt:[d*lerp(0,78,ss(0,.75,u)),0,d*20*fl],clip:[['JumpLoop',u*1.4,1]],hL:{p:[-.62,1.35,-.1],c:20,f:[-1,.3,0],t:[0,1,0]},hR:{p:[.60,1.30,.1],c:20,f:[1,.3,0],t:[0,1,0]}});if(a.c.gun)a.c.gun.visible=false;}};
  run(A.bast,-10.6,5.3,0);run(A.spec,-9.0,4.1,.3);F.boom(B,t-tb,1.55,11,{c:30});[.15,.35,.5,.7].forEach((x,i)=>{F.tracer([2,1.2,-9],[-9+i*1.5,.6,5],t-x,150);F.hit([-8.4+i*1.4,0,5.6],[0,1,0],t-x-.09,i+140,{k:1.4});});wind(t+35,.3);if(t>tb)blast(B,t-tb,200,{R:5,h:2.4});
  cam(L,[-6.9+.3*t,.50,10.0],[-6.7+.9*t,1.15,4.6],40,{ex:1.0,shake:.30+2.6*Math.exp(-Math.max(0,t-tb)*4)*(t>tb?1:0)});focus(L,[-6,1,4.8],.3,10);shad(L,[-6,0,5],6);L.flash=t>tb?.35*Math.exp(-(t-tb)*22):0;});
// 9. nobody answers
shot('alone1',3.4,(t,L)=>{F.cover.visible=true;const gl=Math.exp(-t*1.6);backPose(A.nova,{t,br:1.4,ear:ss(.35,.7,t),y:0,hd:[6-ss(2.2,3,t)*16,lerp(52,18,ss(.9,1.8,t))-ss(2.3,3.1,t)*14,-4],gp:34});F.lamp([-4.6,1.2,5.4],[1,.5,.2],22*gl,12);wind(t+38,.1);
  for(let i=0;i<16;i++){const u=t+1.2+S(i,1);F.put(i%2?2:6,[-5+u*1.0+S(i,2)*2.6,.5+S(i,3)*2.4+u*.18,2.4+S(i,4)*2.6],1.7+u*.5,[.30,.24,.24],.20*ss(0,.5,t+.4),{f:(S(i,5)*50+t*10)%63,r:S(i,6)*6+t*.2});}F.embers([-1.5,.2,4.4],[2.5,1.5],t,26,5,{wx:.9});
  cam(L,[lerp(1.95,1.62,t/3.4),.86,lerp(5.15,4.98,t/3.4)],[.60,.85,3.93],25,{ex:1.04,shake:.10,desat:.12*ss(1.5,3,t)});focus(L,[.62,.88,3.95],1.3,18);shad(L,[.6,0,3.8],2.4);});
// 10. from above: only her, and all of them
shot('alone2',4.8,(t,L)=>{F.cover.visible=true;backPose(A.nova,{t,br:1.2,hd:[-12,-6+Math.sin(t)*8,0],gp:30});const C=[[-6.2,.6],[-3.6,-3.2],[.4,-4.6],[4.4,-3.4],[7.2,.4],[-8.2,4.2]];A.en.forEach((a,i)=>{const [x,z]=C[i],dx=.6-x,dz=3.6-z,l=Math.hypot(dx,dz),k=.52*t;const px=x+dx/l*k,pz2=z+dz/l*k,yaw=Math.atan2(-dx,-dz)/D;walk(a,t,px,pz2,yaw,{sp:.62,ph:S(i,1),gun:{low:.0,yaw,pitch:-5}});});
  const e=E.io5(sat(t/4.0));wind(t+42,.05);cam(L,[lerp(1.0,.75,e),lerp(1.5,6.6,e),lerp(6.9,11.0,e)],[.6,lerp(.80,.10,e),lerp(3.9,.6,e)],lerp(33,40,e),{ex:lerp(1.05,1.65,e),desat:.12,shake:.05,dens:.008,vg:.40});focus(L,[.6,.8,3.9],lerp(.8,.05,e),14);shad(L,[0,0,1.5],10);
  for(let i=0;i<9;i++){F.put(6,[-7+S(i,2)*4+t*.3,.4+S(i,3)*.8,3+S(i,4)*3.4],2.2+t*.2,[.34,.28,.28],.18,{f:(S(i,5)*50+t*8)%63,r:S(i,6)*6});}F.crack([-5.6,0,4.7],1.7,3,.85);});
// 11. a voice
shot('voice',2.7,(t,L)=>{F.cover.visible=true;const lk=ss(1.05,1.6,t);const zs=70-20*t;ship([1.5,13.5,zs],0,0,0);backPose(A.nova,{t,br:.7,ear:ss(.0,.3,t),hd:[lerp(-14,30,lk),lerp(8,-2,lk),lerp(-6,0,lk)],gp:36});wind(t+48,ss(.8,2.4,t)*1.8);
  cam(L,[lerp(.98,.90,t/2.7),lerp(.60,.56,t/2.7),lerp(5.45,5.22,t/2.7)],[.60,.86,3.9],26,{ex:1.05,shake:.06+.35*ss(1.4,2.6,t)});focus(L,[.6,.88,3.95],1.4,18);shad(L,[.6,0,3.8],2.4);F.motes([.6,0,4],[2,2,2],t,40,9,.5);});
// 12. the carrier breaks over the gate
shot('carrier',3.3,(t,L)=>{const zs=lerp(56,1,E.out(t/3.3)*.35+t/3.3*.65),ys=lerp(14.2,13.6,ss(0,2.6,t));const W2=ship([lerp(1.2,0,t/3),ys,zs],Math.sin(t*1.3)*1.5,lerp(-4,3,t/3),Math.sin(t*1.7)*3);engines(W2,t,1);const near=Math.exp(-Math.pow((zs-6)/9,2));wind(t+51,1.6+near*3);
  if(zs<24)F.dustRing([0,0,Math.max(4,zs-2)],Math.max(0,(24-zs)/22),6,4,{n:34,a:.30,T:2.4,s:.8});
  cam(L,[1.55,.55,5.1],[lerp(.3,.1,t/3),lerp(5.0,12.5,ss(.6,2.5,t)),lerp(18,10,ss(.8,2.9,t))],lerp(48,56,t/3.3),{ex:.84,shake:.18+1.5*near,dens:.009,volK:.6});fill(L,3);shad(L,[0,0,10],16);});
// 13. KR2.0 on deck
shot('deck',5.2,(t,L)=>{const P=[0,40,30-6*t];const W2=ship(P,0,-2,Math.sin(t*.9)*1.2);engines(W2,t,1);const f=W2([0,.62,-3.9]);act(A.kr,t,[[0,'stand'],[2.9,'stand'],[3.5,'power','back'],[5.2,'power']],f,0,{});kj(lerp(.30,1.05,ss(.5,1.3,t))+.7*Math.exp(-Math.abs(t-3.3)*5),'calm');A.kr.head([lerp(-30,4,ss(.25,1.05,t)),0,0]);
  const e=E.io(sat(t/4.6));cam(L,W2([lerp(2.4,.42,e),lerp(.95,1.35,e),lerp(-9.4,-7.0,e)]),W2([lerp(.35,0,e),lerp(1.75,2.20,e),-3.95]),lerp(38,33,e),{ex:.86,shake:.14,dens:0,fogD:.0008,ao:.8});fill(L,13,[.86,.92,1]);focus(L,W2([0,2.3,-4.1]),.9,16);shad(L,W2([0,1.5,-3]),6);
  for(let i=0;i<14;i++){const u=(t*.8+S(i,1))%1,p=W2([(S(i,2)-.5)*26,(S(i,3)-.4)*12,-26+u*70]);F.put(10,p,7+S(i,4)*7,[1.2,.86,.78],.16*Math.sin(u*Math.PI),{f:S(i,5)*60,r:S(i,6)*6});}});
// 14. the drop
shot('drop',2.0,(t,L)=>{const y=24-4.5*t-5.0*t*t,W2=ship([.4,31.5+t*1.5,3.5-6*t],0,3,2);engines(W2,t,1);act(A.kr,t,[[0,'fall'],[1.3,'fall'],[1.9,'land','in']],[0,y,-1.2],0,{tilt:[lerp(-58,-10,ss(.2,1.8,t)),0,Math.sin(t*3)*5]});kj(1.2);const bk=A.kr.pos('Chest');
  for(const s of['L','R']){const p=A.kr.pos('Foot'+s);F.jet([p.x,p.y-.05,p.z],[0,-1,.25],1,t,{l:1.1,w:.18});}F.jet([bk.x,bk.y,bk.z+.25],[0,-.4,1],1,t+3,{l:1.1,w:.22});for(let i=0;i<46;i++){const a=S(i,1)*TAU,r=1.3+S(i,2)*3.2;F.put(1,[Math.cos(a)*r,y-3+((t*34+S(i,4)*14)%14),-1.2+Math.sin(a)*r],.018,[4,4.2,5],.40,{d:[0,1,0],l:2.2});}
  cam(L,[lerp(1.9,1.0,t/2),y+lerp(-1.4,-1.0,t/2),-1.2-lerp(3.9,2.7,E.in(t/2))],[lerp(0,.05,t/2),y+lerp(1.35,1.05,t/2),-1.15],43,{ex:.90,shake:.35+.6*ss(1.0,1.9,t),roll:lerp(-.16,.05,t/2),dens:.002,fogD:.001});fill(L,9);shad(L,[0,y+1,-1],6);});
// 15. impact
const TL=.10;const slow=t=>t<TL+.10?t:TL+.10+(t-TL-.10)*.62;
shot('impact',2.5,(t0,L)=>{F.cover.visible=true;const t=slow(t0),u=t-TL,P=[0,0,-1.2];act(A.kr,t,[[0,'fall'],[TL,'land','in'],[TL+.09,'land'],[2.4,'land']],[0,u<0?-u*14:-.02*Math.exp(-u*6),-1.2],0,{tilt:[u<0?-6:0,0,0]});kj(1.1+1.6*Math.exp(-Math.max(0,u)*3));if(u>.9)A.kr.head([ss(.9,1.4,u)*16,ss(.9,1.4,u)*-6,0]);
  if(u>=0){F.dustRing(P,u,3.6,3,{n:34,a:.55,T:3,s:.62});F.dustRing(P,u,1.6,8,{n:18,a:.5,T:2.2,s:.8,v:5});F.ring(P,u,7.5,.55,[3,6,11],{w:.07});F.ring(P,u-.05,5,.7,[5,3.4,2],{w:.05,a:.5});F.crack(P,2.4*Math.min(1,u*14),2.2,.95);F.chunks([0,.1,-1.2],4,u,{n:46,sp:6.8,s:.075,r0:.9});F.sparks([0,.15,-1.2],9,[0,.8,0],u,{n:34,sp:10,life:.7,c:[4,7,12]});F.lamp([0,.8,-1.6],[.5,.75,1],26*Math.exp(-u*7),12);blast(P,u,360,{R:5.2,h:2.6});}else wind(t+63,2);
  enemies(t,(a,i,[x,z])=>{if(i<4)shootPose(a,[x,0,z+3+1.6*(u>0?-(1-Math.exp(-u*3))*.5:0)],180,-2,0,{t,h:-.05-.10*Math.exp(-Math.max(0,u-.1)*2)*(u>0?1:0)});});if(u<.5){backPose(A.nova,{t,hd:[8,-20,0]});}else backPose(A.nova,{t,hd:[8,-40,0]});
  cam(L,[lerp(2.0,1.7,t/2),.34,lerp(-5.0,-4.7,t/2)],[.05,.98,-1.2],37,{ex:.86,volK:.55,shake:.15+3.4*Math.exp(-Math.max(0,u)*4.2)*(u>=0?1:0),dens:.02});focus(L,[0,1,-1.3],.45,12);shad(L,[0,0,-1.2],5.5);fill(L,7);L.flash=u>=0?.3*Math.exp(-u*26):0;});
// 16. drone out
shot('drone',2.5,(t,L)=>{F.cover.visible=true;act(A.kr,t,[[0,'land'],[.95,'stand','io5'],[2.5,'stand']],[0,0,-1.2],0,{});kj(1.0);const u=t-1.05;A.kr.head([0,ss(.9,1.3,t)*8,0]);if(u>0){const q=K([[0,[0,1.95,-.75]],[.30,[-.95,3.05,-.55],'out3'],[.75,[-1.02,3.12,-.75],'io'],[1.45,[-4.2,5.6,-9.5],'in3']],u);drone(q,lerp(0,18,ss(.8,1.4,u)),-14*ss(.75,1.1,u)*1,0,.52*ss(0,.18,u));F.glow([q[0],q[1]-.05,q[2]],1.3,[1.5,5,11],.35);if(u<.6)for(let i=0;i<14;i++){const r=[S(i,1)-.5,S(i,2)*.3,S(i,3)-.1];F.put(2,add([0,1.9,-.55],r,u*3+.2),.3+u*1.6,[.95,.95,1],.40*Math.pow(1-u/.6,1.5),{f:S(i,4)*60,r:S(i,5)*6});}F.sparks([0,1.95,-.6],21,[0,1,.4],u,{n:20,sp:6,life:.4,c:[4,8,13]});}
  F.crack([0,0,-1.2],2.4,2.2,.9);F.dustRing([0,0,-1.2],t+1.1,3.4,3,{n:26,a:.42,T:3.2,s:.7});wind(t+66,.6);cam(L,[lerp(1.35,.95,t/2.5),lerp(.85,1.10,t/2.5),-4.9],[-.12,lerp(1.25,1.95,ss(.2,1.2,t)),-1.2],36,{ex:.84,shake:.12,volK:.5,dens:.010});fill(L,9);focus(L,[0,1.7,-1.3],.55,12);shad(L,[0,0,-1.2],4.5);});
// 17. marked
const LOCK=[.45,.78,1.08,1.36,1.62,1.86];
shot('mark',3.7,(t,L)=>{F.cover.visible=true;const T3e=[];enemies(t,(a,i,[x,z])=>{const T=burst(.1+S(i,3)*.5,4).concat(burst(1.1+S(i,4)*.6,5),burst(2.2+S(i,5)*.5,6)),mv=[x+Math.sin(t*.8+i)*.35,0,z+1.5+Math.cos(t*.7+i*2)*.3];shootPose(a,mv,Math.atan2(-(0-mv[0]),-(-1.2-mv[2]))/D,16,kickAt(t,T),{t:t+i,h:-.05});fire(a,t,T,L.cam&&[lerp(2,-1.6,t/3.7),6,-1],i*20+500,{sp:2.5,li:5});T3e.push(mv);});act(A.kr,t,[[0,'stand'],[9,'stand']],[0,0,-1.2],0,{});backPose(A.nova,{t,hd:[10,-60,0]});kj(1.2);
  const e=t/3.7;cam(L,[lerp(3.4,-2.6,ss(0,1,e)),lerp(6.6,7.2,e)+Math.sin(t*3)*.05,lerp(.4,-1.2,e)],[lerp(.6,-.4,e),.4,lerp(-6.2,-7.2,e)],52,{ex:2.0,shake:.16,gain:[.90,1.0,1.08],satu:.72,con:1.12,vg:.5,gr:.05});shad(L,[0,0,-6],9);wind(t+70,.2);F.crack([0,0,-1.2],2.4,2.2,.9);F.marks=T3e;});
// 18. fire
shot('fire',1.5,(t,L)=>{F.cover.visible=true;act(A.kr,t,[[0,'stand'],[.30,'stand'],[.62,'point','back'],[1.5,'point']],[0,0,-1.2],0,{});kj(1.3,'focus');wind(t+74,.4);F.crack([0,0,-1.2],2.4,2.2,.9);cam(L,[lerp(-1.55,-1.30,t/1.5),1.62,lerp(-3.9,-3.6,t/1.5)],[.12,1.92,-1.25],30,{ex:.86,shake:.10,volK:.5,dens:.008});fill(L,8);focus(L,[0,1.95,-1.35],1.0,16);shad(L,[0,0,-1.2],3.6);ship([0,15,13],0,2,0);});
// missiles: a pod mouth, up and over, straight down on the mark
const SPH=[0,14.0,12.5];const TG=EN.map(([x,z])=>[x*.95,.2,z+1.6]);const M0=i=>.12+i*.15,MF=i=>1.75+S(i,2)*.22;
const podW=i=>{const s=i%2?1:-1,c=(i>>1)%3,r=i%3;return [s*(.20+c*.085)*12,(.245+r*.042)*12,.02*12];};
const mpath=(i,o)=>{const l=podW(i),p0=[SPH[0]+l[0],SPH[1]+l[1],SPH[2]+l[2]],q=TG[i%6],s=i%2?1:-1,sp=o||0;const a=[p0[0]+s*(1.5+S(i,3)*3.5),p0[1]+3.5+S(i,4)*3,p0[2]-7],b=[q[0]+s*(2.5+S(i,5)*3),q[1]+11+S(i,6)*3,q[2]+5];return u=>{const k=sat(u),e=k*k*(1.6-.6*k),m=1-e;return [0,1,2].map(j=>m*m*m*p0[j]+3*m*m*e*a[j]+3*m*e*e*b[j]+e*e*e*q[j]+(j<2?Math.sin(e*13+i*2+j*1.6)*.35*Math.sin(e*Math.PI):0));};};
function missiles(T,o){o=o||{};for(let i=0;i<6;i++){const t0=M0(i),d=MF(i),P=mpath(i),pt=x=>P((x-t0)/d);const u=T-t0;if(u<0)continue;F.trail(pt,T,{t0,t1:t0+d,s:i*5+1,w:o.w||.95,life:2.6,dt:.018,a:.60,hot:11});if(u<d){const p=pt(T),q=pt(T+.015),dr=F.vnrm(F.vsub(q,p)),m=F.mis[i];m.visible=true;m.position.set(...p);m.scale.setScalar(o.s||.95);m.quaternion.setFromUnitVectors(v3(0,0,-1),v3(...dr));m.updateMatrixWorld(true);const bk=add(p,dr,-.95*(o.s||.95)*.95);F.jet(bk,[-dr[0],-dr[1],-dr[2]],1,T+i,{l:2.2,w:.34,c:[14,6.5,1.8]});F.glow(bk,2.4,[12,6,2],.45);}
    if(o.boom!==false)F.boom(TG[i],T-t0-d,o.S||2.0,i*13+5,{li:26,n:4,c:20,smoke:.9});if(u<.5){const l=podW(i),b=[SPH[0]+l[0],SPH[1]+l[1],SPH[2]+l[2]];for(let j=0;j<6;j++)F.put(2,add(b,[(S(j,1)-.5)*1.6,(S(j,2)-.3)*1.2,1.2+S(j,3)*2],u*3),.8+u*4,[1,.92,.88],.5*Math.pow(1-u/.5,1.4),{f:S(j,4)*60,r:S(j,5)*6});F.glow(b,3.2,[13,7,2.6],.8*(1-u/.5));}}}
// 19. launch
shot('launch',2.3,(t,L)=>{const T=t+.0,W2=ship(SPH,0,2+1.5*Math.exp(-((t%.15)*10)),0);engines(W2,t,.8);missiles(T,{boom:false,s:1.25,w:1.1});const lead=mpath(1)((Math.max(0,T-.25)-M0(1))/MF(1));const e=ss(.75,2.2,t);cam(L,[lerp(6.9,4.6,e),lerp(16.0,16.4,e),lerp(3.6,4.6,e)],[lerp(0,-2.2,e),lerp(17.0,9.5,e),lerp(12.0,-6.5,e)],46,{ex:.95,shake:.35+.5*Math.exp(-t*1.0),dens:.004,fogD:.0015});shad(L,[0,15,9],10);wind(t+78,.5);
  enemies(t,(a,i,[x,z])=>shootPose(a,[x,0,z+1.5],180,30,0,{t:t+i}));act(A.kr,t,[[0,'point'],[9,'point']],[0,0,-1.2],0,{});kj(1.3,'focus');});
// 20. they look up
shot('rain',1.55,(t,L)=>{F.cover.visible=true;const T=t+.98;missiles(T,{s:1.0,S:2.0});enemies(t,(a,i,[x,z])=>{const hit=T-M0(i)-MF(i);if(hit>.06)return;const T6=burst(S(i,3)*.2,8,10);shootPose(a,[TG[i][0],0,TG[i][2]],180+Math.sin(i)*10,lerp(12,40,ss(0,.4,t)),kickAt(t,T6),{t:t+i,h:-.05});fire(a,t,T6,[S(i,1)*6-3,14,6],i*20+800,{sp:2,li:5});});
  cam(L,[-.6,.52,-11.4],[.2,lerp(3.6,2.6,t/1.5),0],50,{ex:.82,volK:.5,dens:.009,shake:.25+2.4*ss(.85,1.1,t)});shad(L,[0,0,-6],9);wind(t+82,.4);});
// 21. he does not look back
const T21=t=>t*.60;
shot('boom',3.6,(t,L)=>{const T=2.05+T21(t)*1.0,zk=-2.7+.62*t;walk(A.kr,t*.8,0,zk,180,{gun:false,hd:[-4,0,0]});kj(1.0,'calm');missiles(T,{s:1.0,S:2.35});if(t>1.7)burning(t,ss(1.7,3,t),{nl:1});F.embers([0,.3,-4],[7,5],t,60,8,{wx:.5});wind(t+86,.8);
  cam(L,[lerp(-.85,-.62,t/3.6),lerp(.66,.80,t/3.6),lerp(2.2,2.65,t/3.6)],[.12,lerp(1.45,1.60,t/3.6),-2],42,{ex:.88,shake:.20+.8*Math.max(0,Math.sin(t*2.2)*Math.exp(-t*.4)),dens:.010});fill(L,6,[1,.92,.86]);focus(L,[0,1.6,zk+.3],.5,12);shad(L,[0,0,-3],9);});
// 22. NOVA sees it
shot('wow',2.7,(t,L)=>{F.cover.visible=true;A.nova.show().pose({p:[.62,0,4.0],yaw:0,hip:[0,-.17,.0],hr:[-10,0,0],sp:[-10,0,0],hd:[10+ss(0,1,t)*6,-4,ss(.2,.9,t)*4],fL:{p:[-.14,.09,-.16],r:[0,8,0]},fR:{p:[.17,.09,.22],r:[0,-26,0]},gun:{yaw:12,pitch:-24,low:.85}});for(const x of[0,.45,.95,1.5])F.lamp([.4,1.6,1.4],[1,.52,.22],16*Math.exp(-Math.max(0,t-x)*3.2)*(t>=x?1:0),9);F.pl=Math.min(F.pl,2);F.embers([.4,.6,2.6],[1.6,1],t,34,3,{wx:.3});wind(t+90,.8);
  cam(L,[lerp(-.10,.02,t/2.2),1.34,lerp(2.12,2.26,t/2.2)],[.60,1.32,3.9],27,{ex:.98,shake:.16,volK:.45,dens:.007});focus(L,[.62,1.36,3.8],1.3,18);shad(L,[.6,0,3.8],2.6);});
// 23. something walks out of the fire
shot('mecop',4.9,(t,L)=>{dark();burning(t+4,1,{});const wk=.92,z=-15.2+wk*t*1.25;const st=Math.max(0,t-.4);A.mec.show().pose({p:[0,z<-13.75?1.44:lerp(1.44,0,sat((z+13.75)/2.3)),z],yaw:180,clip:[['Walk',t*.86,1]],hd:[-6,0,0],hL:{p:[-.42,.80,-.02],e:[-1,0,.5],f:[0,-1,-.1],t:[.4,0,-1],c:62},hR:{p:[.42,.80,-.02],e:[1,0,.5],f:[0,-1,-.1],t:[-.4,0,-1],c:62}});mecEyes(ss(.5,1.1,t)*(1.25-.45*ss(2.5,4,t)),t);
  for(let i=0;i<34;i++){const u=t*.5+S(i,1)*3;F.put(i%2?6:2,[(S(i,2)-.5)*7+Math.sin(u)*.3,.3+S(i,3)*3.2,-9.5-S(i,4)*4.2],1.8+S(i,5)*1.8,[.36,.26,.24],(.40-.22*ss(1.6,4.4,t))*(1-.6*Math.exp(-Math.pow((S(i,2)-.5)*7,2))*ss(1.4,3.4,t)),{f:(S(i,6)*50+t*9)%63,r:S(i,7)*6+t*.1});}F.embers([0,.2,-8],[5,3],t,70,12,{wx:.4});wind(t+94,.2);
  [2,3,4,5].forEach(i=>{const x=t-(.42+i*.78);if(x>0)F.dustRing([(i%2?.2:-.2),0,-14.6+i*.9],x,.8,i+60,{n:9,a:.3,T:1.3,s:.6});});cam(L,[lerp(.95,.62,t/4.9),lerp(.46,.60,t/4.9),lerp(-5.2,-5.9,t/4.9)],[.02,lerp(1.75,1.62,t/4.9),-11.5],35,{ex:.92,shake:.10+.35*Math.max(0,Math.cos((t-.42)/.78*TAU)-.8)*5*.4,dens:.018});focus(L,[0,1.6,z],.45,12);shad(L,[0,0,-9.5],7);});
// 24. "매캅."
shot('name',1.5,(t,L)=>{dark();act(A.kr,t,[[0,'stand'],[1.5,'stand']],[0,0,-1.2],0,{});A.kr.head([lerp(-10,2,ss(0,.5,t)),lerp(14,0,ss(0,.6,t)),0]);kj(lerp(.9,1.5,ss(.3,.9,t)),t>.55?'focus':'calm');F.embers([0,.2,-2],[3,2],t,30,14);wind(t+99,.3);cam(L,[lerp(-1.05,-.92,t),1.72,lerp(-3.55,-3.4,t)],[.02,1.95,-1.25],25,{ex:.84,shake:.07,volK:.45,dens:.010});fill(L,8,[1,.80,.62]);focus(L,[0,1.95,-1.4],1.3,18);shad(L,[0,0,-1.2],3.2);});
// 25. his turn
shot('threat',3.0,(t,L)=>{dark();burning(t+9,1,{sm:.6});act(A.mec,t,[[0,'stand'],[.9,'stand'],[1.7,'m:up','io'],[1.9,'m:up'],[2.5,'guard','back'],[3,'guard']],[0,0,-9.1],180,{});mecEyes(1,t);F.embers([0,.2,-8.6],[3,2],t,50,15);wind(t+101,.2);cam(L,[lerp(.95,.72,t/3),lerp(.80,.92,t/3),lerp(-6.0,-6.3,t/3)],[-.02,1.92,-9.1],33,{ex:1.0,shake:.09});focus(L,[0,1.9,-9],.7,14);shad(L,[0,0,-9.1],4);});
// 26. stand back
shot('power',4.0,(t,L)=>{dark();F.cover.visible=true;const pw=ss(1.9,2.8,t);act(A.kr,t,[[0,'stand'],[1.75,'stand'],[2.5,'power','back'],[4,'power']],[0,0,-1.2],0,{});A.kr.head([0,lerp(-34,0,ss(1.3,1.8,t)),0]);kj(lerp(1.0,2.3,pw)+.3*pw*Math.sin(t*40),'calm');backPose(A.nova,{t,hd:[10,-60,0]});F.crack([0,0,-1.2],2.4+pw*.5,2.2,.95);
  if(pw>0){for(let i=0;i<46;i++){const T0=.9,u=(t*1.0+S(i,1)*T0)%T0,a=S(i,2)*TAU,r=.55+S(i,3)*1.5;F.put(1,[Math.cos(a)*r,u*3.2,-1.2+Math.sin(a)*r],.030,[2.5,7,14],pw*Math.sin(u/T0*Math.PI),{d:[0,1,0],l:.35+S(i,4)*.6});}F.put(0,[0,1.4,-1.2],5.2,[1.2,4,9],.30*pw,{});F.lamp([0,.6,-1.9],[.4,.7,1],14*pw*(.85+.15*Math.sin(t*31)),9);for(let k=0;k<2;k++)F.ring([0,.02,-1.2],(t-2.0+k*.5)%1.0,3.6,1.0,[1.5,5,11],{w:.05,a:.45*pw});F.dustRing([0,0,-1.2],Math.max(0,t-2.1),2.6,5,{n:26,a:.34,T:2.2,s:.7});for(let i=0;i<26;i++){const a=S(i,7)*TAU,r=.6+S(i,8)*1.6,h=(t-2)*(.4+S(i,9)*.9)*pw;F.rock([Math.cos(a)*r,.03+Math.max(0,h),-1.2+Math.sin(a)*r],.02+S(i,6)*.045,[t*2+i,t*1.3,i]);}}
  F.embers([0,.2,-2],[3,2],t,24,16);if(pw>.05)blast([0,0,-1.2],(t-2)*.9,240,{R:3.4,h:2.8});else wind(t+104,.4);cam(L,[lerp(-1.75,-1.25,E.out(t/4)),lerp(.62,.80,t/4),lerp(-5.0,-4.2,E.out(t/4))],[.05,lerp(1.45,1.55,t/4),-1.2],36,{ex:lerp(.86,.80,pw),shake:.10+.55*pw,volK:.5,dens:.009});fill(L,7*(1-pw*.6));focus(L,[0,1.6,-1.3],.55,13);shad(L,[0,0,-1.2],4.5);});
/* ---------- the fight ---------- KR2.0 comes from the south (+z), MECOP from the north */
const both=(t,ka,kb,za,zb,o)=>{o=o||{};act(A.kr,t,ka,[o.xa||0,o.ya||0,za],o.yaw||0,{tilt:o.ta});act(A.mec,t,kb,[o.xb||0,o.yb||0,zb],180+(o.ywb||0),{tilt:o.tb});mecEyes(.8,t);};
const clash=(p,u,s0,o)=>{o=o||{};if(u<0)return;const k=o.k||1;F.put(5,p,1.9*k,[12,8,4.5],Math.max(0,1-u/.09),{f:s0,r:s0,z:.8});F.glow(p,1.9*k,[9,6,3.4],Math.max(0,1-u/.12)*.6);F.sparks(p,s0,o.dir||[0,.3,0],u,{n:Math.round(34*k),sp:9*k,life:.6,w:.022,c:o.c||[11,7,3]});F.lamp(p,[1,.72,.42],24*k*Math.exp(-u*15),7);for(let i=0;i<5;i++)F.put(2,add(p,[S(i,s0)-.5,S(i,s0+1)-.4,S(i,s0+2)-.5],.3+u*1.6),.3+u*1.4,[.85,.8,.78],.30*Math.pow(Math.max(0,1-u/.7),2),{f:S(i,s0+3)*60,r:S(i,s0+4)*6});};
const hs=(t,T,h)=>{let o=0;for(const x of T){if(t<=x)break;o+=Math.min(h,t-x);}return t-o;};   // hit-stop: time stands still for h seconds at each contact
const base=(t,L,tw,k)=>{dark();burning(tw,1,{sm:.5,nl:1,skip:[5,3]});F.embers([0,.2,-5],[5,4],tw,46,21);wind(tw+60,k==null?.5:k);F.crack([0,0,-1.2],2.6,2.2,.9);L.dens=.014;};
// 27. charge
shot('charge',1.45,(t,L)=>{base(t,L,t+20);const e=E.in(sat(t/1.3));const za=lerp(-.6,-4.05,e),zb=lerp(-10.6,-6.35,e);A.kr.show().pose({p:[0,0,za],yaw:0,clip:[['Sprint',t*1.25,1]],sp:[-14,0,0],hd:[14,0,0]});A.mec.show().pose({p:[0,0,zb],yaw:180,clip:[['Sprint',t*1.2+.3,1]],sp:[-12,0,0],hd:[12,0,0]});mecEyes(.9,t);kj(2);const b=A.kr.pos('Chest');F.jet([b.x,b.y-.1,b.z+.3],[0,-.25,1],ss(0,.3,t),t,{l:1.5,w:.32});
  for(let i=0;i<8;i++){const u=t-i*.17;if(u>0){F.dustRing([.1,0,lerp(-.6,-4.05,E.in(sat(i*.17/1.3)))],u,.8,i,{n:8,a:.34,T:1.1,s:.7});F.dustRing([.1,0,lerp(-10.6,-6.35,E.in(sat(i*.17/1.3)))],u,.8,i+30,{n:8,a:.34,T:1.1,s:.7});}}
  cam(L,[lerp(7.2,5.0,e),.72,-5.1],[0,1.35,-5.2],lerp(48,40,e),{ex:1.0,shake:.45,zb:.05+.05*e});shad(L,[0,0,-5.2],7);});
// 28. first exchange: his hook misses, ours do not
const C28=[.98,1.46];
shot('trade',2.15,(t0,L)=>{const t=hs(t0,[.98,1.46],.075);base(t,L,t0+22);kj(2.0);both(t,[[0,'guard'],[.18,'guard'],[.44,'duck','out'],[.62,'duck'],[.80,'m:wind','io'],[.97,'gut','in3'],[1.12,'gut'],[1.28,'duck','io'],[1.45,'upper','in3'],[1.75,'upper'],[2.1,'guard']],[[0,'wind'],[.20,'wind'],[.42,'hook','in3'],[.66,'hook'],[.96,'guard','io'],[1.05,'hitG','out3'],[1.40,'hitG'],[1.50,'hitB','out3'],[2.1,'hitB']],lerp(-4.12,-4.50,ss(.7,1.0,t))-.12*ss(1.3,1.5,t),lerp(-6.0,-6.05,t)-.30*ss(.98,1.15,t)-.55*ss(1.46,1.8,t),{yb:.22*Math.max(0,Math.sin(sat((t-1.46)/.45)*Math.PI))});
  const g=A.kr.pos('WristR'),gp=[g.x,g.y,g.z-.10];clash([gp[0],gp[1],gp[2]-.05],t-.975,31,{dir:[0,.2,-1]});clash([gp[0],gp[1]+.05,gp[2]-.03],t-1.455,47,{k:1.35,dir:[0,1,-.3]});if(t>.30&&t<.62){const w=A.mec.pos('WristR');F.put(2,[w.x,w.y,w.z],.7,[.9,.9,.95],.18,{f:10});}
  F.dustRing([0,0,-4.6],t-.98,1.4,71,{n:14,a:.3,T:1.2,s:.6});cam(L,[lerp(4.1,3.5,t/2),lerp(1.35,.95,ss(.9,1.6,t)),lerp(-4.0,-5.6,E.io(sat(t/2)))],[0,lerp(1.45,1.75,ss(1.2,1.7,t)),-5.2],36,{ex:1.0,shake:.22+2.2*Math.exp(-Math.max(0,t0-.98)*9)*(t0>.98?1:0)+3.0*Math.exp(-Math.max(0,t0-1.54)*8)*(t0>1.54?1:0)});focus(L,[0,1.5,-5.1],.35,9);shad(L,[0,0,-5.2],4.6);});
// 29. he catches us and throws
shot('throw',1.75,(t0,L)=>{const t=hs(t0,[.40],.07);base(t,L,t0+25);kj(1.8);const u=sat((t-.92)/.62),fl=t>.92;const a=E.io(sat((t-.55)/.42));const kp=fl?[lerp(1.5,8.2,E.out(u)),1.15*Math.sin(Math.min(1,u*.96+.12)*Math.PI)*1.5+.55*(1-u),lerp(-6.4,-6.1,u)]:[lerp(0,1.5,a*a),.55*a,lerp(-4.55,-6.3,a)];
  act(A.kr,t,[[0,'jab','in3'],[.38,'jab'],[.52,'hitB','out'],[.9,'fall'],[1.7,'fall']],kp,fl?90+u*20:lerp(0,90,a),{tilt:fl?[30+u*60,0,20*u]:[a*24,0,0]});act(A.mec,t,[[0,'guard'],[.20,'guard'],[.38,'grab','out3'],[.55,'grab'],[.92,'throw','in'],[1.2,'throw'],[1.75,'wideL']],[0,0,-6.15],180+lerp(0,-20,ss(.55,.9,t)),{});mecEyes(.8,t);const g=A.mec.pos('WristL');clash([g.x,g.y,g.z],t-.39,53,{k:.8});if(fl){F.dustRing([.6,0,-5.8],t-.92,1.6,77,{n:16,a:.34,T:1.3,s:.7});}
  cam(L,[lerp(-3.4,-2.7,t/1.7),.80,lerp(-3.0,-2.5,t/1.7)],[lerp(0,2.6,ss(.75,1.4,t)),lerp(1.55,1.3,t/1.7),-5.4],41,{ex:1.0,shake:.24+1.6*Math.exp(-Math.max(0,t-.39)*9)*(t>.39?1:0)+1.4*Math.exp(-Math.max(0,t-.92)*6)*(t>.92?1:0),roll:.04*ss(.8,1.3,t)});shad(L,[2,0,-5.5],6.5);});
// 30. into the pagoda
const PK=[8.05,0,-5.75];
shot('crash',1.8,(t0,L)=>{const ti=.22,t=t0<ti+.05?t0:ti+.05+(t0-ti-.05)*.8,u=t-ti;base(t,L,t0+27);const x=u<0?lerp(5.2,PK[0]-.25,E.in(t/ti)):PK[0]-.25+.10*Math.exp(-u*7);act(A.kr,t,[[0,'fall'],[ti,'hitB'],[ti+.35,'down','in'],[1.0,'down'],[1.8,'down']],[x,u<0?lerp(1.5,.75,t/ti):Math.max(0,.75-u*2.4),PK[2]],90,{tilt:[u<0?50:Math.max(0,28-u*90),0,0]});kj(u<0?1.8:(.35+.9*Math.abs(N(t*17,4)))*(1),u>.1?'angry':'calm');
  if(u>=0){const W=[8.35,1.15,-5.9];F.boomless&&0;F.dustRing([PK[0],0,PK[2]],u,2.6,81,{n:22,a:.34,T:2.0,s:.6});for(let i=0;i<16;i++){const e=1-Math.exp(-u*3);F.put(i%2?6:2,[W[0]+(S(i,1)-.75)*3.2*e,.4+S(i,2)*2.4*(.4+e),W[2]+(S(i,3)-.5)*3.4*e],1.0+e*1.4,[.80,.68,.58],.34*Math.pow(Math.max(0,1-u/1.7),1.6)*ss(0,.06,u),{f:(S(i,4)*50+t*14)%63,r:S(i,5)*6});}F.chunks(W,91,u,{n:90,dir:[-1,.55,.1],sp:6.2,s:.085,r0:.9,sprd:1.0});F.sparks(W,95,[-1,.4,0],u,{n:36,sp:9,life:.7});F.put(0,W,3,[9,6,4],Math.max(0,1-u/.1)*.7);}
  cam(L,[lerp(5.0,5.3,t0/1.8),.60,-2.15],[8.0,1.12,-5.7],38,{ex:1.0,shake:.18+3.2*Math.exp(-Math.max(0,u)*5)*(u>=0?1:0)});focus(L,[8,1,-5.7],.3,9);shad(L,[8,0,-5.6],5);if(F.pag)F.pag.rotation.z=u>0?-.018*(1-Math.exp(-u*9))*(1+.5*Math.exp(-u*3)*Math.sin(u*30)):0;});
// 31. from above
shot('leap',1.55,(t,L)=>{base(t,L,t+30);const e=t/1.5,p=[lerp(1.6,5.4,e),lerp(2.0,4.3,Math.sin(e*Math.PI*.62)),-5.7];act(A.kr,t,[[0,'down'],[2,'down']],[PK[0]-.25,0,PK[2]],90,{});kj(.6+.3*N(t*15,3),'angry');act(A.mec,t,[[0,'leap'],[1.05,'leap'],[1.55,'slam','in']],p,-90,{tilt:[lerp(6,-16,e),0,0]});mecEyes(1.1,t);const w=A.mec.pos('WristR'),q=[w.x,w.y,w.z];F.glow(q,1.1+.15*Math.sin(t*50),[13,8,1.6],.8);F.put(5,q,1.5,[10,6,1.2],.5,{f:t*7,r:t*5});for(let i=0;i<20;i++){const T0=.5,u=(t+S(i,1)*T0)%T0,r=[S(i,2)-.5,S(i,3)-.5,S(i,4)-.5];F.put(1,add(q,r,1.6*(1-u/T0)),.022,[12,8,2],.9,{d:F.vnrm(r),l:.28});}F.lamp(q,[1,.75,.25],20,10);const bk=A.mec.pos('Chest');
  cam(L,[7.35,.62,-4.35],[bk.x+.2,bk.y+.25,bk.z],40,{ex:.94,shake:.18+.5*e,roll:-.06});shad(L,[6,1,-5.7],6);});
// 32. caught
const TC=.16;
shot('catch',3.1,(t0,L)=>{const t=hs(t0,[TC],.10),u=t-TC;base(t,L,t0+32);const push=ss(1.3,2.6,t);const xm=lerp(5.85,5.62,push);act(A.kr,t,[[0,'down'],[.10,'catch','out3'],[TC,'catch'],[1.2,'catch'],[3,'catch']],[7.55,u>0?-.02*Math.exp(-u*5):0,-5.72],90,{});kj(lerp(.8,3.0,ss(.7,1.8,t))+.3*Math.sin(t*37)*push,'angry');act(A.mec,t,[[0,'leap'],[TC,'slam','in3'],[3,'slam']],[u<0?lerp(4.7,5.85,t/TC):xm,u<0?lerp(1.4,0,t/TC):0,-5.72],-90,{});mecEyes(1,t);const w=A.mec.pos('WristR'),q=[w.x+.16,w.y,w.z];
  if(u>=0){clash(q,u,61,{k:1.6,dir:[0,.4,0],c:[12,8,2.5]});F.ring([7.2,0,-5.7],u,5.5,.5,[10,6.5,2.2],{w:.07});F.ring(q,u,3.6,.32,[11,8,4],{d:[1,.1,0],w:.06,a:.7});F.crack([7.4,0,-5.7],2.3*Math.min(1,u*14),5.1,.95);F.dustRing([7.3,0,-5.7],u,3.0,83,{n:26,a:.45,T:2.4,s:.7});F.chunks([7.3,.1,-5.7],99,u,{n:44,sp:5.5,s:.09,r0:.8});for(let i=0;i<22;i++){const T0=.22,v=(t+S(i,1)*T0)%T0,r=F.vnrm([S(i,2)-.5,S(i,3)-.5,S(i,4)-.5]);F.put(1,add(q,r,v*3.2),.016,push>.4?[12,5,3]:[12,8,2.5],(1-v/T0)*(.55+.6*push),{d:r,l:.20});}F.glow(q,1.1+.25*Math.sin(t*43),[12,7.5,2.4],.42+.3*push);F.lamp(q,[1,.68,.34],20+14*push+4*Math.sin(t*47),8);}
  cam(L,[lerp(6.9,6.75,t/3),lerp(.72,1.35,ss(.4,2.4,t)),lerp(-1.75,-2.75,E.io(sat(t/2.8)))],[lerp(6.7,7.0,ss(.5,2,t)),lerp(1.45,1.72,ss(.4,2.4,t)),-5.7],36,{ex:.98,shake:.16+3.0*Math.exp(-Math.max(0,u)*5)*(u>=0?1:0)+.35*push});focus(L,[7,1.6,-5.7],.4,10);shad(L,[7,0,-5.7],4.6);if(F.pag)F.pag.rotation.z=-.018;});
// 33. our turn
shot('launchup',1.95,(t0,L)=>{const t=hs(t0,[.42],.09),u=t-.42;base(t,L,t0+35);const fly=Math.max(0,u);act(A.kr,t,[[0,'catch'],[.16,'catch'],[.30,'duck','io'],[.41,'upper','in3'],[.9,'upper'],[1.9,'guard']],[7.45-.35*ss(.2,.42,t),.35*ss(.42,.6,t)*(1-ss(.8,1.2,t)),-5.72],90,{});kj(2.2,'angry');act(A.mec,t,[[0,'slam'],[.30,'slam'],[.43,'hitB','out3'],[2,'fall']],[5.75-3.4*fly,Math.max(0,7.2*fly-4.9*fly*fly),-5.72],-90,{tilt:[-fly*62,0,fly*12]});mecEyes(.7,t);const g=A.kr.pos('WristR'),q=[g.x-.12,g.y+.10,g.z];clash(q,u,67,{k:1.9,dir:[-.6,1,0]});F.ring(q,u,4.2,.35,[8,9,12],{d:[-.5,1,0],w:.06});for(const s of['L','R']){const p=A.kr.pos('Foot'+s);F.jet([p.x,p.y,p.z],[.2,-1,0],ss(.3,.42,t)*(1-ss(.7,1.0,t)),t,{l:1.2,w:.26});}F.dustRing([7.2,0,-5.7],u,2.8,87,{n:24,a:.42,T:2,s:.7});
  // the drone joins in
  const v=t-.62;if(v>0){const d=[lerp(2.2,4.0,ss(0,.9,v)),lerp(4.6,3.35,ss(0,.8,v)),lerp(-2.6,-4.1,ss(0,.9,v))];const m=A.mec.pos('Chest');drone(d,Math.atan2(-(m.x-d[0]),-(m.z-d[2]))/D,-6,0,.55);const T=burst(.10,14,14);T.forEach((x,i)=>{const w=v-x;if(w<0||w>.2)return;F.tracer(add(d,[0,-.12,0],1),[m.x+(S(i,1)-.5)*.5,m.y+(S(i,2)-.5)*.7,m.z],w,60,{c:[3,9,14],w:.04,l:1.4});F.muzzle(add(d,[.1,-.15,-.1],1),F.vnrm([m.x-d[0],m.y-d[1],m.z-d[2]]),w,i+60,{li:0});if(w>.06)F.sparks([m.x+(S(i,1)-.5)*.5,m.y+(S(i,2)-.5)*.7,m.z+.2],i+200,[0,.3,1],w-.06,{n:9,sp:5,life:.35,c:[6,9,13]});});}
  cam(L,[lerp(7.4,6.3,t/1.9),lerp(.62,.80,t/1.9),lerp(-1.7,-.9,t/1.9)],[lerp(6.8,4.2,ss(.42,1.4,t)),lerp(1.5,3.0,ss(.42,1.1,t)),-5.6],42,{ex:.98,shake:.2+3.2*Math.exp(-Math.max(0,u)*6)*(u>=0?1:0)});shad(L,[5.5,1,-5.6],6.5);if(F.pag)F.pag.rotation.z=-.018;});
// 33b. one breath: each of them, coming
const rush=(a,t,z,yaw,c)=>{act(a,t,[[0,'dash'],[9,'dash']],[0,.62+Math.sin(t*9)*.03,z],yaw,{tilt:[-50,0,Math.sin(t*7)*4]});for(const s of['L','R']){const p=a.pos('Foot'+s);F.jet([p.x,p.y,p.z],[0,-.12,yaw?-1:1],1,t,{l:1.7,w:.26,c});}const b=a.pos('Chest');for(let i=0;i<40;i++){const an=S(i,1)*TAU,r=.9+S(i,2)*2.6,sg=yaw?-1:1;F.put(1,[Math.cos(an)*r,.9+Math.sin(an)*r*.8,z+sg*(-5+((t*30+S(i,4)*12)%12))],.018,c?[9,6,2.4]:[4,6,9],.42,{d:[0,0,1],l:2.4});}return b;};
shot('runA',.95,(t,L)=>{base(t,L,t+37.0,1.2);const z=1.2-5.2*t;const b=rush(A.kr,t,z,0);kj(2.0,'calm');cam(L,[lerp(-1.25,-.75,t),lerp(1.05,1.25,t),z-lerp(4.9,4.0,t)],[0,1.62,z-1.0],36,{ex:.90,shake:.6,volK:.5,dens:.008,roll:-.07,zb:.03});fill(L,8);shad(L,[0,0,z],5);});
shot('runB',.95,(t,L)=>{base(t,L,t+38.0,1.2);const z=-11.4+5.2*t;const b=rush(A.mec,t,z,180,[13,7.5,1.4]);mecEyes(1.3,t);cam(L,[lerp(1.25,.75,t),lerp(1.05,1.25,t),z+lerp(5.0,4.1,t)],[0,1.68,z+1.05],36,{ex:.96,shake:.6,roll:.07,zb:.03});shad(L,[0,0,z],5);});
// 34. everything, at once
const TX=2.35;
shot('final',2.05,(t0,L)=>{const w=t0<.62?t0:.62+(t0-.62)*.36,TX=1.55,TT=.62+(TX-.62)*.36,k=sat(w/TT),e=E.in(k);base(w,L,t0+39,1.2);const za=lerp(-1.6,-3.86,e),zb=lerp(-8.8,-6.55,e),y=.55+.20*Math.sin(k*Math.PI);const pk=[[0,'dash'],[TT*.35,'dash'],[TT*.94,'superP','io'],[9,'superP']];act(A.kr,w,pk,[0,y,za],0,{tilt:[lerp(-52,-74,k),0,0]});act(A.mec,w,pk,[0,y,zb],180,{tilt:[lerp(-52,-74,k),0,0]});kj(2.2,'calm');mecEyes(1.3,w);
  const g=A.kr.pos('WristR'),g2=A.mec.pos('WristR');for(const s of['L','R']){const p=A.kr.pos('Foot'+s),p2=A.mec.pos('Foot'+s);F.jet([p.x,p.y,p.z],[0,-.1,1],1,w,{l:1.7,w:.24});F.jet([p2.x,p2.y,p2.z],[0,-.1,-1],1,w,{l:1.7,w:.24,c:[13,7.5,1.4]});}F.glow([g.x,g.y,g.z],.8,[1.6,6,14],.6);F.glow([g2.x,g2.y,g2.z],.8,[14,8,1.4],.6);for(let i=0;i<34;i++){const T0=.35,v=(w*1.4+S(i,1)*T0)%T0,a=S(i,2)*TAU,r=lerp(1.9,.15,v/T0);F.put(1,[Math.cos(a)*r,1.55+Math.sin(a)*r,-5.2+(S(i,3)-.5)*.5],.014,i%2?[3,7,13]:[13,8,2.4],k*k*.9,{d:[Math.cos(a),Math.sin(a),0],l:.3});}
  const u=t0-TX;if(u>0){F.glow([0,1.55,-5.2],1.5+u*40,[16,15,14],1);F.put(5,[0,1.55,-5.2],7,[16,14,12],1,{f:1.3,r:.3,z:2});F.sparks([0,1.55,-5.2],5,null,u,{n:80,sp:22,life:.6,w:.03,air:1});F.lamp([.4,1.6,-5.2],[1,.9,.8],40,12);}cam(L,[lerp(5.2,3.55,E.io(k)),lerp(1.0,1.35,k),lerp(-5.5,-5.2,k)],[0,1.50,-5.2],lerp(44,36,k),{ex:.96,shake:.3+.4*k,zb:.015+.05*k*(t0<TX?1:0)});fill(L,4);shad(L,[0,0,-5.2],7);L.flash=u>0?Math.min(6,u*u*60):0;L.fade=u>.22?ss(.22,.44,u):0;L.fcol=[1,1,1];if(F.pag)F.pag.rotation.z=-.018;});
// 35. name
shot('logo',7.4,(t,L)=>{cam(L,[0,1.0,6],[0,1.3,0],40,{ex:.0,dens:0,ao:0,vg:0,gr:.012});L.fade=1;const k=ss(0,1.1,t);L.fcol=[lerp(1,.030,k),lerp(1,.024,k),lerp(1,.040,k)];L.hide=1;L.n=1;});
/* ---------- time table ---------- */
F.retime=()=>{let x=0;SH.forEach(s=>{s.t=x;x+=s.d;});F.T=x;};F.retime();
F.which=t=>{let s=SH[0];for(const q of SH)if(t>=q.t-1e-6)s=q;return s;};
F.NS=4;F.only=null;
F.update=(t,L)=>{F.fxBegin();all().forEach(a=>a.show(false));F.ship.visible=F.drone.visible=false;F.mis.forEach(m=>m.visible=false);F.marks=null;F.doorK=.55;F.cover.visible=false;if(F.pag)F.pag.rotation.z=0;if(A.nova.c.gun)[A.nova,A.spec,A.bast].forEach(a=>a.c.gun&&(a.c.gun.visible=true));
  if(F.lightOn!=='dusk'){F.light('dusk',PRE.dusk);F.lightOn='dusk';}
  Object.assign(L,{n:F.NS,shutter:.5,fogC:[.30,.20,.24],fogC2:[.95,.46,.25],fogD:.0045,dens:.012,volAmb:[.016,.013,.018],bk:.075,skk:.05,ap:0,vg:.34,con:1.07,satu:1.07,gr:.022});const s=F.at_&&F.at_(t)||F.which(F.shotT==null?t:F.shotT);const u=t-s.t;s.f(Math.max(0,Math.min(s.d,u)),L);F.now=s;F.nowT=u;const dm=F.mat.door,q=F.doorK>.2;dm.emissiveIntensity=F.doorK;dm.color.setScalar(q?1:.16);F.mat.glow.color.setRGB(q?5:.35,q?2.2:.16,q?.7:.06);};
// stay inside one shot while the sub-pictures of a frame are drawn
{const d0=F.draw;F.draw=(t,fps)=>{F.shotT=t;d0(t,fps);F.shotT=null;};}
})();
