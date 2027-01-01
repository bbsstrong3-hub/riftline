/* PART 2: stage, clock and defaults. The scenes live in f2_temple.js (F.scT) and f2_base.js (F.scB) */
'use strict';
(function(){
const {lerp,ss,sat,E,A,cam}=F.hp;const B=F.base;
F.moreCh=["ch_trail","ch_bulwark","ch_titan",'ch_sable','ch_raven','ch_warden','ch_sentry',skinModelKey('wraith','hunter')].concat(F.SET==='C'?['ch_bolt','ch_skye','ch_orbit','ch_forge','ch_lumen','ch_ember']:[]);
F.stage=async()=>{const base=F.SET==='B';
  A.nova=F.Actor('nova',{gun:'wraith',skin:'hunter'});A.spec=F.Actor('specter',{gun:'wraith'});A.bast=F.Actor('bastion',{gun:'viper'});A.med=F.Actor('medic',{gun:'wasp'});A.kr=F.Actor('kr2',{scale:1.25});A.mec=F.Actor('mecop',{scale:1.32});
  if(base)A.en=['sable','raven','warden','sentry','raven','sable'].map(a=>F.Actor(a,{gun:'lance'}));F.drone=F.mkDrone();F.mis=[];
  const R=A.kr.c.robot;A.kr.joint=(hex,k)=>{R.joint.emissive.set(hex).convertSRGBToLinear();R.joint.emissiveIntensity=k;};
  if(base){for(const k in A)(Array.isArray(A[k])?A[k]:[A[k]]).forEach(a=>F.litAll(a.g));F.litAll(F.drone);if(F.stageB)await F.stageB();}else if(F.stageT&&F.SET!=='C')await F.stageT();if(F.faces)F.faces();F.hp.damage(A.mec,5.2,2.3);F.hp.damage(A.kr,4.6,8.1);F.rebuild();
};
F.all=()=>{const o=[];for(const k in A)(Array.isArray(A[k])?o.push(...A[k]):o.push(A[k]));return o;};
F.rebuild=()=>{const s=(F.SET==='B'?F.scB:F.scT)||{};const SH=F.SH=[];let x=0;for(const id in s){SH.push({id,d:s[id][0],f:s[id][1],t:x});x+=s[id][0];}F.T=x;if(!SH.length)SH.push({id:'-',d:1,f:(t,L)=>{cam(L,[0,2,-8],[0,1,-16],40);},t:0});return SH.map(q=>[q.id,+q.t.toFixed(2),q.d]);};
F.which=t=>{let s=F.SH[0];for(const q of F.SH)if(t>=q.t-1e-6)s=q;return s;};F.NS=F.NS||4;
F.update=(t,L)=>{F.fxBegin();F.all().forEach(a=>{a.show(false);if(a.c.gun)a.c.gun.visible=true;});[A.mec,A.kr].forEach((a,i)=>{if(a.dmg){a.dmg.k.value=F.SET==='T'?1:0;a.dmg.hot.value=F.SET==='T'?.5:0;a.dmg.t.value=t;}});F.ship.visible=F.drone.visible=false;if(F.pag)F.pag.rotation.z=0;L.n=F.NS;
  if(F.SET==='B'){B.k.value=1.22;B.tint.value.set(1,1,1);B.rC.value.set(0,0,0);B.fC.value.set(0,0,0);B.env.value=1;B.up.value=1;B.shK.value=.55;F.sun.color.setRGB(.86,.95,1.05);F.sun.intensity=2.2;F.sunDir.set(.14,1,.10).normalize();F.S.environment=F.envs.B||null;if(F.baseReset)F.baseReset(L);
    Object.assign(L,{shutter:.5,fogC:[.018,.024,.032],fogC2:[.018,.024,.032],fogD:.010,dens:.030,hF:.05,volK:.9,volAmb:[.05,.06,.07],volFar:60,bk:.085,skk:.05,ap:0,vg:.34,con:1.06,satu:1.05,gr:.022,ao:1,pen:.05,ex:1});}
  const s=F.at_&&F.at_(t)||F.which(F.shotT==null?t:F.shotT);const u=t-s.t;s.f(Math.max(0,Math.min(s.d,u)),L);F.now=s;F.nowT=u;};
if(!F._d0){F._d0=F.draw;F.draw=(t,fps)=>{F.shotT=t;F._d0(t,fps);F.shotT=null;};}
// one picture of a named scene at its own time
F.peek=(id,u)=>{const s=F.SH.find(q=>q.id===id);if(!s)throw new Error('없는 장면 '+id);return s.t+Math.min(u,s.d-1e-3);};
})();
