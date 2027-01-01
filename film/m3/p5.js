/* 5부 진화: 꺼져 가는 빛, 일 분, 마음속, 보이드 얼티밋 */
'use strict';
(function(){const X=F.X,{E,lerp,ss,S,sat,N,act,clash}=F.hp,A=F.hp.A,fv=F.fv,Y=F.yawTo,add=F.vadd,D=Math.PI/180,T3=THREE,V=[4.2,.8,13];
{const rs=F.resetSet;F.resetSet=()=>{rs&&rs();if(F.SET!=='C'||!F.army)return;F.army.forEach(a=>{if(a._big){a.g.scale.setScalar(a.k);a._big=0;}});
  // KR1.0 을 따로 한 명 더
  if(!A.k1&&A.kr){const a=A.k1=F.Actor('kr2',{scale:1.25}),J=a.c.robot.joint,o=new T3.Color(.95,.58,.34),seen=new Set(),sh=a.c.mats[0]===A.kr.c.mats[0];a.c.mats.forEach(m=>{if(m!==J&&!seen.has(m)){seen.add(m);if(!sh)m.color.multiply(o);}});const all0=F.all;F.all=()=>all0().concat([a]);a.joint=(hex,k)=>{J.emissive.set(hex).convertSRGBToLinear();J.emissiveIntensity=k;};a.g.visible=false;console.log('KR1.0 재질 같이 씀',sh,J===A.kr.c.robot.joint);}};}
F.HT.k1=2.02;if(F.WD)F.WD.k1=1.25;
/* ---------- 보이드 도구 ---------- */
// 검은 구멍
const HV=`varying vec2 u;varying float vZ;void main(){u=position.xy;vec4 m=modelViewMatrix*vec4(0.,0.,0.,1.);float s=length(modelMatrix[0].xyz);m.xy+=position.xy*s;vZ=-m.z;gl_Position=projectionMatrix*m;}`;
const HF=`varying vec2 u;varying float vZ;uniform sampler2D tD;uniform vec2 res;uniform float t,k,tl;uniform vec3 c1,c2;float h(float n){return fract(sin(n)*43758.5453);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float n=i.x+i.y*57.;return mix(mix(h(n),h(n+1.),f.x),mix(h(n+57.),h(n+58.),f.x),f.y);}
void main(){float r=length(u);float a=atan(u.y,u.x);vec2 q=mat2(cos(tl),-sin(tl),sin(tl),cos(tl))*u;
 float ring=exp(-pow((r-1.05)/.055,2.))*1.5+exp(-pow((r-1.05)/.16,2.))*.45;
 float sw=ns(vec2(a*2.5+5.*log(r+.02)-t*2.6,r*5.-t*1.3));float gl=pow(max(0.,1.-(r-1.)/1.9),3.)*step(1.,r)*(.10+.55*sw*sw);
 vec2 e=vec2(q.x,q.y/.20);float re=length(e),ae=atan(e.y,e.x);float bn=smoothstep(1.35,1.6,re)*(1.-smoothstep(1.9,2.9,re))*(.45+.9*ns(vec2(ae*3.-t*3.4,re*9.)))*(1.+.55*cos(ae+.4));float fr=step(q.y,0.);float band=bn*(r>1.02?1.:fr);
 float in1=1.-smoothstep(.98,1.03,r);vec3 col=c1*(ring+band*1.25)+c2*gl;float al=clamp(in1+band*.5*in1+min(.75,gl*.6),0.,1.);float zz=texture2D(tD,gl_FragCoord.xy/res).x;zz=.05*900./(900.-zz*(900.-.05));float oc=smoothstep(-.25,.05,zz-vZ);gl_FragColor=vec4(col*k,al*min(1.,k*1.4))*oc;}`;
const HL=[];F.hole=(i,p,r,t,k,o)=>{o=o||{};let m=HL[i];if(!m){m=HL[i]=new T3.Mesh(new T3.PlaneGeometry(6,6),new T3.ShaderMaterial({uniforms:{tD:{value:F.rtS.depthTexture},res:{value:new T3.Vector2(F.rtF.width,F.rtF.height)},t:{value:0},k:{value:1},tl:{value:.3},c1:{value:new T3.Vector3()},c2:{value:new T3.Vector3()}},vertexShader:HV,fragmentShader:HF,transparent:true,depthWrite:false,depthTest:false,blending:T3.CustomBlending,blendEquation:T3.AddEquation,blendSrc:T3.OneFactor,blendDst:T3.OneMinusSrcAlphaFactor}));m.frustumCulled=false;m.renderOrder=-2;F.SP.add(m);}
  m.visible=k>0&&r>0;m.position.set(...p);m.scale.setScalar(Math.max(.001,r));const u=m.material.uniforms;u.t.value=t;u.k.value=k;u.tl.value=o.tl==null?.32:o.tl;u.c1.value.set(...(o.c1||[6.5,3.6,12]));u.c2.value.set(...(o.c2||[2.4,.45,8.5]));
  F.lamp([p[0],p[1],p[2]+(o.lz==null?1:o.lz)*r],[.55,.25,1],(o.lk==null?30:o.lk)*k*Math.min(3,r),12+r*9);const n=o.n==null?70:o.n;for(let j=0;j<n;j++){const ph=(t*(.35+.25*S(j,i+1))+S(j,i+2))%1,ra=r*(1.15+4.2*Math.pow(1-ph,1.5)),an=j*2.399+ph*7,ti=(S(j,i+3)-.5)*1.3,q=z=>{const a=an-z*.35,R=ra*(1+z*.12);return [p[0]+Math.cos(a)*R,p[1]+Math.sin(a)*R*Math.sin(ti)+R*.10*Math.sin(j),p[2]+Math.sin(a)*R*Math.cos(ti)];};const a0=q(1),b0=q(0),d=F.vsub(b0,a0),l=Math.hypot(...d);F.put(1,b0,.018*r*(1+S(j,4)),[5,1.4,13],.9*k*Math.sin(ph*Math.PI),{d:F.vnrm(d),l:Math.min(l,1.6*r)});}return m;};
const rs1=F.resetSet;F.resetSet=()=>{rs1&&rs1();HL.forEach(m=>m&&(m.visible=false));};
X.hole=(p,t0,t1,r,o)=>{o=o||{};return {f:(t,L,s)=>{if(t<t0||t>t1+.4)return;const u=t-t0,a=ss(0,o.in||.7,u),b=1-ss(t1,t1+.35,t),R=r*(a+.18*Math.sin(Math.min(1,u/.9)*Math.PI))*(b*.9+.1);const q=typeof p==='function'?p(t,s):p;F.hole(o.i||0,q,R,s.T+t,b*Math.min(1,a*2),o);if(u<.4)F.put(4,q,.5+u*r*16,[5,1.6,13],.7*(1-u/.4),{f:.1});},ev:[[t0,'void',{}],[t0,'voidl',{t1}]],sh:[[t0,.5*Math.min(2,r),3]]};};
// 로봇이 빨려 들어감
X.suck=(k,p0,hp,T,d,o)=>{o=o||{};return {f:(t,L,s)=>{if(t<T)return;const a=F.who(k),u=t-T;if(!a)return;if(u>=d){a.g.visible=false;const v=u-d;if(v<.3)F.put(4,hp,.4+v*9,[6,2,14],.8*(1-v/.3),{f:.1});return;}const e=Math.pow(u/d,2.3),j=S(k.charCodeAt(1),5)*6.28,w=(1-e)*e*4*(o.w||1.6),p=[lerp(p0[0],hp[0],e)+Math.cos(j+u*3)*w,lerp(p0[1]||0,hp[1]-1,Math.pow(u/d,1.5)),lerp(p0[2],hp[2],e)+Math.sin(j+u*3)*w];act(a,u,[[0,'stand'],[.25,'fall','out'],[9,'fall']],p,(o.yaw||180)+u*u*120,{tilt:[u*u*60,0,u*40]});const q=1-.92*ss(.72,1,u/d);a.g.scale.setScalar(a.k*q);a._big=1;a.g.updateMatrixWorld(true);if(a.c.gun)a.c.gun.visible=false;const c=a.pos('Chest');for(let i=0;i<5;i++){const z=S(i,7)*6+u*5;F.put(1,[c.x+Math.cos(z)*.6*q,c.y+Math.sin(z*1.3)*.7*q,c.z],.03,V,.8,{d:F.vnrm(F.vsub(hp,p)),l:.9*q+1.6*e});}},ev:[[T+d,'zap',{}],[T,'whooshfly',{}]]};};
// 떠오르는 돌
F.rise=(T,o)=>{o=o||{};const n=o.n||150,g=F.prop('rise',()=>{const q=new T3.DodecahedronGeometry(.5,1),P=q.attributes.position;for(let i=0;i<P.count;i++){const k=1-.45*F.hash(Math.round(P.getX(i)*40)+Math.round(P.getY(i)*60)*3+Math.round(P.getZ(i)*80)*7);P.setXYZ(i,P.getX(i)*k,P.getY(i)*k,P.getZ(i)*k);}q.computeVertexNormals();F.uvBox(q,2.2);const m=new T3.InstancedMesh(q,F.city.M.rub,220);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;return m;});const M=new T3.Matrix4(),p0=o.p||[0,0,-4],R=o.r||13,h=o.h||5;for(let i=0;i<n;i++){const a=S(i,61)*6.283,r=1.6+Math.sqrt(S(i,62))*R,t=Math.max(0,T-S(i,63)*(o.sp||1.2)),y=.08+h*(.25+S(i,64))*(1-Math.exp(-t*(.35+.5*S(i,65))))+Math.sin(T*1.1+i)*.10*Math.min(1,t),sc=.12+Math.pow(S(i,66),3)*.85;let q=[p0[0]+Math.cos(a+t*.05)*r,p0[1]+y,p0[2]+Math.sin(a+t*.05)*r];if(o.to){const e=Math.pow(sat((T-(o.tt||3)-S(i,67)*1.5)/1.2),2);q=F.mix(q,o.to,e);}const C=F.cs&&F.cs.q&&F.cs.q.c,A1=F.cs&&F.cs.q&&F.cs.q.a;let k=1;if(C){const d=F.vlen(F.vsub(q,C));k=ss(1.6+sc,3.4+sc*1.5,d);if(A1){const v=F.vsub(A1,C),l=F.vlen(v)||1,w=F.vsub(q,C),u=(w[0]*v[0]+w[1]*v[1]+w[2]*v[2])/l;if(u>0&&u<l-.6){const z=F.vlen(F.vsub(w,v.map(x=>x/l*u)));k*=ss(.35+sc*.6,.9+sc,z);}}}M.compose(new T3.Vector3(...q),new T3.Quaternion().setFromEuler(new T3.Euler(t*.5*(S(i,68)-.5)*2,i+t*.3,t*.4*(S(i,69)-.5)*2)),new T3.Vector3(sc*k+.0001,sc*.8*k+.0001,sc*k+.0001));g.setMatrixAt(i,M);}g.count=n;g.instanceMatrix.needsUpdate=true;};
// 보라 번개
X.bolt=(a,b,t0,t1,o)=>{o=o||{};return {f:(t,L,s)=>{if(t<t0||t>t1)return;const T=s.T+t,n=Math.floor(T*(o.r||13)),A0=typeof a==='function'?a(t,s):a,B1=typeof b==='function'?b(t,s):b;if(S(n,o.sd||3)<(o.off==null?.35:o.off))return;const m=9;let p=A0;const L0=F.vlen(F.vsub(B1,A0)),w=(o.am||.13)*L0;for(let i=1;i<=m;i++){const e=i/m,z=Math.sin(e*Math.PI),q=F.mix(A0,B1,e).map((v,k)=>v+(S(n*17+i,k+(o.sd||3))-.5)*w*z);const d=F.vsub(q,p),l=F.vlen(d);F.put(1,F.mix(p,q,.5),o.w||.05,o.c||[9,4.5,18],1.2,{d:F.vnrm(d),l:l*1.08});p=q;}F.put(5,A0,(o.fl||.7),[7,2.5,15],.9,{f:n,r:n});F.lamp(F.mix(A0,B1,.5),[.6,.35,1],(o.li==null?26:o.li),12);},ev:[[t0,'zap',{}]]};};
// KR3.0 을 감싸는 검은 기운
X.aura=(k,z)=>({f:(t,L,s)=>{const a=F.who(k);if(!a||!a.g.visible||!s.st[k])return;const T=s.T+t,c=a.pos('Chest'),q=z==null?1:typeof z==='function'?z(t):z;if(q<=0)return;for(let i=0;i<12;i++){const u=(T*.55+i/12)%1,j=i*2.4;F.put(i%2?2:6,[c.x+Math.cos(j)*.45,c.y-.9+u*2.3,c.z+Math.sin(j)*.45],.5+u*.9,[.012,.004,.03],.42*q*Math.sin(u*Math.PI),{f:(i*9+T*14)%63,r:j});}for(let i=0;i<16;i++){const u=(T*.8+S(i,7))%1,j=i*2.4+T*.8;F.put(5,[c.x+Math.cos(j)*(.5+.3*S(i,8)),c.y-1.1+u*2.6,c.z+Math.sin(j)*(.5+.3*S(i,8))],.05,[5,1.4,14],.9*q*Math.sin(u*Math.PI),{f:i});}F.lamp([c.x,c.y+.3,c.z+1.0],[.5,.2,1],6*q,5);}});
const CAP=(h,T0)=>(t)=>h;
/* ---------- 5-1 꺼져 가는 빛 ---------- */
const fogR=()=>F.puffs(18,[18,4,20],{z:7,at:[0,2.4,-14],a:.14,c:[.50,.45,.40],v:[.4,.1,.2]});const FT=()=>X.fortUp([16,150,-210],24,{sc:1.4});
const SPK=()=>X.spark('kr','Chest',{c:.7,col:[13,7,2]});
const KC=(dx,dy,dz,f0,f1,o)=>(t,L,s)=>{const h=A.kr.pos('Head'),e=E.io(sat(t/s.d));L.cam=[h.x+dx*(1-.10*e),h.y+dy*(1-.10*e),h.z+dz*(1-.10*e)];L.at=[h.x+(o&&o.ax||0),h.y+(o&&o.ay||.05),h.z+(o&&o.az||.06)];L.fov=lerp(f0,f1,e);L.fz=F.hp.dist(L.cam,L.at);L.ap=5;};
const NC=(f0,f1)=>({c:[[-.20,.58,-2.36],[-.10,.63,-2.42]],a:[[.70,1.05,-2.72],[.70,1.06,-2.72]],f:[f0||36,f1||31]}),MC=(f0,f1)=>({c:[[.26,.58,-2.20],[.15,.63,-2.28]],a:[[-.72,1.04,-2.56],[-.72,1.05,-2.56]],f:[f0||36,f1||31]});
const down=($,o)=>$.at('kr',0,-2.2,180,Object.assign({g:0,a:'lieB',dm:.5,ring:0,pw:.16},o||{}));
F.scene('5a','C',{m:'ruin',st:2,kr:'gold',mus:'dying',amb:'ruin',t0:20,hand:.06,pre:.7,post:.8,side:1,xa:[FT(),fogR()]},$=>{
  const flick=(a,b)=>(t,L,s)=>{s.st.kr.pw=(a+b*Math.sin(t*3))*(Math.sin(t*37)>-.6?1:.3);};
  down($).at('nova',.90,-2.70,90,{g:0,a:'heal',look:'kr',lk:.45});
  $.say('E01',NC(40,35),{pre:.5,post:.7,x:[SPK()],b:flick(.10,.05)});
  $.say('E02',KC(.34,.92,.62,32,28),{pre:1.2,post:.9,x:[SPK()],b:flick(.22,.08),one:{kr:{look:'nova'}}});
  $.say('E03',NC(34,29),{ap:5,pre:.7,post:.8,x:[X.tear('nova',.4)]});
  $.say('E04',KC(-.40,.86,.58,31,27),{pre:.8,post:1.2,x:[SPK()],b:flick(.16,.08)});
  $.at('med',-3.4,6.6,0,{g:0});
  $.s(2.7,{c:[[3.5,1.25,2.2],[3.1,1.25,1.7]],a:[[-.2,.8,-1.9],[-.1,.8,-2.2]],f:[38,36]},{mv:{med:{p:[[-1.0,-1.9]],c:'Sprint',t1:2.3}},x:[SPK()],b:flick(.10,.05)});
  $.at('med',-.92,-2.55,-90,{g:0,a:'heal',look:'kr',lk:.45});const H=(a,c,k)=>({f:(t,L,s)=>{const h=a.length?a:a;F.holo2('heart',h,c||180,k==null?1:typeof k==='function'?k(t):k,s.T+t,{s:.72,a:.14,c:'255,120,70',b:2.4});}});
  $.say('E05',{c:[[.75,1.05,-.95],[.68,1.05,-1.05]],a:[[-.62,.98,-2.55],[-.62,1.0,-2.55]],f:[36,32]},{pre:.9,post:.8,x:[H([-.05,1.12,-2.45],35)],ev:[[.2,'beep',{}],[1.4,'beep',{}]]});
  $.say('E06',NC(37,34),{ap:5,pre:.15,post:.45,one:{nova:{look:'med'}}});
  $.say('E07',MC(34,30),{ap:5,pre:1.0,post:1.2,x:[X.tear('med',1.0)]});
  $.s(3.2,{c:[[-3.2,3.4,1.6],[-3.0,3.9,1.9]],a:[[0,.5,-2.5],[0,.5,-2.5]],f:[38,38]},{x:[SPK()],b:flick(.08,.05),ev:[[1.5,'rock',{}]]});
  // 다시 몰려옴
  const LN6=[[-4.2,1.5,-15.5],[-1.9,2.3,-17.5],[.6,2.9,-19],[3.2,2.6,-18.2],[5.6,1.9,-16.4],[7.6,1.2,-15]];
  $.at('bast',-2.8,-6.6,0,{g:1,look:[0,3,-22]}).at('spec',3.1,-6.0,0,{g:1,look:[0,3,-22]});
  const ball=(t,T)=>{for(let i=0;i<22;i++){const t0=S(i,1)*3-1,u=T+t-t0;if(u<0||u>2.2)continue;const k=u/2.2,a=[16+(S(i,2)-.5)*60,138,-200],b=[(S(i,4)-.5)*22,0,-26-S(i,5)*60],p=F.mix(a,b,Math.pow(k,1.3)),q=F.mix(a,b,Math.pow(Math.max(0,k-.05),1.3));F.tracer(q,p,.001,1,{w:.5,l:9,c:[14,3.0,.9]});F.put(0,p,5,[9,2.2,.7],.5);}};
  $.s(2.6,{c:[[.2,1.4,-4.2],[.2,1.45,-4.6]],a:[[.6,7,-22],[.6,4.5,-22]],f:[50,46]},{x:[{f:t=>ball(t,.6)}],ev:[[.2,'whistle',{d:1.6}],[1.2,'boom',{z:1.2,far:1}],[1.9,'boom',{z:1.4,far:1}]],sh:[[1.2,.3,4],[1.9,.4,4]]});
  LN6.forEach((q,i)=>$.at('r'+i,q[0],q[2],180,{g:0,y:q[1]}));
  $.s(3.0,{c:[[.4,1.0,-8.6],[.2,1.1,-9.2]],a:[[1.0,3.6,-18],[1.0,3.7,-18]],f:[42,38]},{x:[X.smoke([-3,1,-21],3,{n:9,a:.4}),X.smoke([5,1,-22],3,{n:9,a:.4,seed:9})],ev:[[.4,'gear',{}],[1.1,'step1',{}],[1.7,'step1',{}]]});
  LN6.forEach((q,i)=>$.off('r'+i));
  $.say('E08',['mcu','bast',{a:-26}],{pre:.25,post:.35});
  $.say('E09',['mcu','spec',{a:24}],{pre:.5,post:.7,set:{spec:{look:null}},x:[{f:t=>{const k=ss(.1,.5,t);A.spec.hand('L',{p:[lerp(-.25,-.10,k),lerp(1.0,1.18,k),lerp(-.2,-.44,k)],e:[-1,-.4,.2],f:[.2,.5,-.8],t:[1,.2,0],c:50});}}],ev:[[.4,'gear',{}]]});
  // 숨겨 둔 것
  const chip=(k)=>({f:(t,L,s)=>{const q=ss(.2,.9,t);A.med.hand('R',{p:[.10,lerp(.5,.86,q),-.52],e:[1,-.3,.2],f:[-.1,.35,-1],t:[-.3,.9,0],c:24});A.med.g.updateMatrixWorld(true);const w=A.med.pos('WristR'),f=fv(-90);F.chip([w.x+f[0]*.16,w.y+.07,w.z+f[2]*.16],(k||1)*(.7+.3*Math.sin((s.T+t)*4)),{c:[5,1.1,14],ry:20,rx:-20,s:1.25});}});
  $.say('E10',['mcu','med',{a:-22}],{pre:.9,post:.9,one:{nova:{a:'none'},med:{lks:[[0,'kr'],[.5,[.8,1.1,-2.7]]]}}});
  $.say('E11',{c:[[.35,1.02,-1.75],[.28,1.02,-1.85]],a:[[-.55,.98,-2.6],[-.52,.97,-2.6]],f:[30,26]},{pre:.9,post:.9,x:[chip(1)],ev:[[.5,'chime',{g:.4}]]});
  $.say('E12',NC(),{pre:.4,post:.6,vo:1,x:[{f:(t,L,s)=>{chip(1.5).f(9,L,s);A.med.g.updateMatrixWorld(true);const w=A.med.pos('WristR'),e=E.io(sat(t/s.d));L.cam=[w.x+.74-.16*e,w.y+.22,w.z+.42-.08*e];L.at=[w.x+.14,w.y+.06,w.z];L.fov=30;L.fz=F.hp.dist(L.cam,L.at);L.ap=5;}}]});
  $.say('E13',MC(33,29),{ap:5,pre:.7,post:1.0,x:[{f:(t,L,s)=>chip(1).f(9,L,s)}]});
  $.say('E14',NC(38,35),{ap:5,pre:.1,post:.5,one:{nova:{look:'med'}}});
  const hk=(t,a)=>{const b=ss(a,a+.9,t);A.kr.g.updateMatrixWorld(true);const n=A.nova.pos('WristL'),q=A.kr.g.worldToLocal(new T3.Vector3(n.x-.03,n.y+.03,n.z+.05));A.kr.hand('R',{p:[lerp(.46,q.x,b),lerp(.06,q.y,b),lerp(.26,q.z,b)],e:[.6,.2,1],f:[-.2,.4,-1],t:[-.4,.9,0],c:lerp(24,40,b)});};
  const hk2=(t,a)=>{const b=ss(a,a+.9,t);A.kr.g.updateMatrixWorld(true);const n=A.nova.pos('WristL'),q=A.kr.g.worldToLocal(new T3.Vector3(n.x-.03,n.y+.03,n.z+.05));A.kr.hand('L',{p:[lerp(-.50,q.x,b),lerp(.06,q.y,b),lerp(.20,q.z,b)],e:[-.6,.2,1],f:[.2,.4,-1],t:[.4,.9,0],c:lerp(24,40,b)});};
  $.say('E15',KC(-.36,.84,.66,33,29),{pre:1.1,post:.9,x:[SPK(),{f:t=>hk2(t,.3)}],b:flick(.20,.08),one:{kr:{look:'nova'}}});
  $.say('E16',NC(33,28),{ap:5,pre:.35,post:.9,x:[X.tear('nova',0),{f:t=>hk2(9,0)}]});
  $.say('E17',KC(.30,.80,.60,29,25),{pre:1.0,post:1.5,x:[SPK(),{f:t=>hk2(9,0)}],b:(t,L,s)=>{s.st.kr.pw=lerp(.26,0,ss(s.d-1.5,s.d-.3,t))*(Math.sin(t*33)>-.5?1:.4);},one:{kr:{look:'nova'}},ev:[[4.0,'powerdown',{}]]});
  $.s(3.4,{c:[[.05,1.28,-.9],[.0,1.25,-1.15]],a:[[.35,1.0,-2.7],[.2,1.0,-2.7]],f:[38,34]},{b:(t,L,s)=>{s.st.kr.pw=0;s.st.nova.hd=[-10*Math.sin(sat((t-1.6)/.8)*Math.PI),0,0];},set:{kr:{pw:0}},one:{nova:{lks:[[0,'kr'],[1.1,'med']]},med:{lks:[[0,'nova'],[2.6,'kr']]}},x:[X.tear('nova',0),{f:t=>hk2(9,0)}]});
});
/* ---------- 5-2 일 분 ---------- */
F.scene('5b','C',{m:'ruin',st:2,kr:'gold',mus:'minute',amb:'battle',t0:110,hand:.18,pre:.3,post:.45,side:1,xa:[FT(),fogR()]},$=>{
  down($,{pw:0}).at('med',-.92,-2.55,-90,{g:0,a:'heal',look:'kr',lk:.45});
  const soft=(u0,u1)=>({f:(t,L,s)=>{const c=L.cam;F.holo2('soft',[0,1.30,-2.75],Math.atan2(c[0]-0,c[2]+2.75)/D,1,s.T+t,{s:.95,u:lerp(u0,u1,sat(t/s.d)),c:'196,120,255',b:1.35});F.lamp([0,1.2,-2.2],[.6,.3,1],6,4);}});
  const glowC=(k)=>({f:(t,L,s)=>{const c=A.kr.pos('Chest');F.put(0,[c.x,c.y+.08,c.z],1.1,[3,.6,9],.5*k*(.8+.2*Math.sin((s.T+t)*5)));}});
  // 칩을 꽂음
  $.s(3.0,(t,L,s)=>{const c=A.kr.pos('Chest'),e=E.io(sat(t/3));L.cam=[c.x+.55-.1*e,c.y+.62,c.z+.72-.12*e];L.at=[c.x,c.y+.16,c.z];L.fov=32;L.fz=F.hp.dist(L.cam,L.at);L.ap=5;},{hand:.05,x:[{f:(t,L,s)=>{const c=A.kr.pos('Chest'),k=E.io(sat((t-.3)/1.3)),p=[c.x-.02,c.y+lerp(.46,.13,k),c.z+.02];A.med.g.updateMatrixWorld(true);const q=A.med.g.worldToLocal(new T3.Vector3(p[0]-.17,p[1]+.08,p[2]));A.med.hand('R',{p:[q.x,q.y,q.z],e:[1,.2,.2],f:[-.1,-.5,-1],t:[-.6,.4,0],c:30});if(t<1.75)F.chip(p,1.2,{c:[5,1.1,14],ry:90,s:1.2});const u=t-1.6;if(u>0){F.put(4,p,.1+u*3.4,[5,1.6,14],.8*Math.max(0,1-u/.7),{f:.1});F.sparks(p,77,[0,1,0],u,{n:40,sp:3.4,life:.9,w:.008,c:[6,2,15]});F.lamp([p[0],p[1]+.4,p[2]+.3],[.6,.3,1],14*Math.exp(-u*1.4)+2,4);}}}],ev:[[1.55,'glitch',{}],[1.6,'powerup',{g:.3,d:.8}]]});
  $.at('bast',-2.8,-5.8,0,{g:1,look:'med'}).at('spec',3.2,-5.4,0,{g:1,look:[0,2,-18]}).at('nova',.9,-5.2,0,{g:1,look:[0,2,-18]});
  $.say('E36',['mcu','bast',{a:-24}],{pre:.2,post:.25});
  const R8=[[-5.2,-10.4],[-2.8,-11.2],[-.6,-10.2],[1.8,-11.0],[4.2,-10.2],[6.2,-11.2],[-4.0,-13.4],[3.2,-13.4]];const put=()=>R8.forEach((q,i)=>$.at('r'+i,q[0],q[1],180,{g:0,a:'aim'})),clr=()=>{for(let i=0;i<9;i++)$.off('r'+i);};
  put();$.set('bast',{look:null,a:'aim',aim:'r1'}).set('spec',{look:null,a:'aim',aim:'r4'}).set('nova',{look:null,a:'aim',aim:'r3'});
  $.say('E37',['mcu','spec',{a:24}],{pre:.25,post:.3,x:[X.gun('spec',.2,6,11,'r4',{}),X.gun('spec',1.5,6,11,'r3',{})]});
  const all=t0=>[X.gun('bast',t0,16,12,'r1',{}),X.gun('spec',t0+.1,14,11,'r4',{}),X.gun('nova',t0+.15,14,11,'r3',{}),X.gun('r0',t0+.3,8,7,'bast',{sp:1.6}),X.gun('r2',t0+.4,8,7,'nova',{sp:1.6}),X.gun('r5',t0+.5,8,7,'spec',{sp:1.6})];
  $.s(3.2,{c:[[-6.8,2.0,-1.2],[-6.0,1.8,-1.6]],a:[[0,1.2,-7.5],[0,1.2,-8]],f:[46,43]},{one:{med:{a:'heal'}},x:all(.1).concat([soft(.02,.08),X.wreck('r1',1.5,1.4),X.wreck('r4',2.3,1.4)])});$.off('r1','r4');
  F.skirm($,{h:['nova','bast','spec'],f:['r0','r2','r3','r5'],heavy:['bast'],metal:1,seed:83,t:'fall aim pov aim fall',p:[[1.6,-5.0]]});clr();
  $.s(2.3,{c:[[1.35,1.15,-.4],[1.25,1.15,-.55]],a:[[-.45,1.05,-2.65],[-.45,1.05,-2.65]],f:[38,35]},{one:{bast:{a:'none'},spec:{a:'none'},nova:{a:'none'}},x:[soft(.21,.34),glowC(.5)],ev:[[.4,'beep',{}],[1.0,'beep',{}],[1.6,'beep',{}]],sh:[[.8,.5,4]]});
  // 조종당하는 매캅
  $.at('mec',.2,-12.5,180,{g:0,a:'idle'});$.set('nova bast spec',{a:'aim',aim:'mec'});
  $.s(3.4,{c:[[2.6,.8,-7.2],[2.3,.9,-7.4]],a:[[.2,1.8,-13],[.1,1.8,-11]],f:[40,37]},{one:{nova:{a:'none'},bast:{a:'none'},spec:{a:'none'}},mv:{mec:{x:.1,z:-9.6,c:'Walk'}},x:[X.fire([-3.4,.4,-13.6],1.6,{sm:0}),X.fire([3.8,.4,-14],1.8,{sm:0}),X.vol([0,1.5,-5],s=>{const p=s.P.mec;return [p.x,1.6,p.z+.6];},.2,18,9,{metal:true,sp:.5,fs:5,seed:6})]});
  $.at('mec',.1,-9.6,180,{g:0,k:[[0,'stand'],[.25,'stand'],[.7,'point','io'],[9,'point']]});
  $.s(1.5,['cu','mec',{a:-18}],{one:{mec:{k:[[0,'point'],[9,'point']]}},x:[X.spark('mec','Head',{c:.3,col:[14,3,1]})],ev:[[.1,'glitch',{}]]});
  $.s(2.6,{c:[[-4.2,1.5,-3.2],[-4.0,1.5,-3.0]],a:[[.2,1.2,-7.5],[.4,1.2,-6]],f:[44,42]},{set:{bast:{x:-1.9,z:-6.2},spec:{x:3.0,z:-5.0}},x:[X.ray('mec',t=>[lerp(-2.6,2.6,ss(.7,1.5,t)),.4,-5.8],.65,.95,{w:.30,c:[14,2.6,.8]}),X.boom([-2.3,.3,-6.0],.85,2.0),X.boom([.3,.3,-6.2],1.15,2.2),X.boom([2.6,.3,-5.8],1.45,2.2),{f:(t,L,s)=>{const fl=(k,T,vx,vz)=>{const u=t-T;if(u<0)return;const a=F.who(k),q=s.st[k],e=1-Math.exp(-u*3.2);a.show().pose({p:[q.x+vx*e,Math.max(0,2.2*u-4.9*u*u),q.z+vz*e],yaw:0,clip:[['Death2',Math.min(u*1.3,1.1),1]]});if(a.c.gun)a.c.gun.visible=false;};fl('bast',.95,-.7,1.9);fl('spec',1.5,.9,1.7);}}]});
  $.off('bast','spec').at('nova',.6,-4.9,0,{g:1,a:'aim',aim:'mec'});
  $.s(1.9,['ots','nova,mec',{d:1.2,f:34}],{one:{mec:{k:null,a:'guard'}},x:[X.gun('nova',.1,12,11,'mec',{sp:.3}),X.vol('nova',s=>{const p=s.P.mec;return [p.x,1.7,p.z+.6];},.1,10,11,{metal:true,sp:.3,fs:.3})]});$.off('mec','nova');
  F.duels($,{n:2,a:'nova',b:'mec',p:[.3,0,-6.9],yaw:0,sd:41,cs:3,sets:[[['slip','a'],['jab','a']],[['clash','b',{kb:.5}],['slip','a']]],sa:{g:0},sb:{g:0}});
  $.at('nova',.3,-4.55,0,{g:0,a:'sitU',look:'mec'}).at('mec',.3,-6.0,180,{g:0,k:[[0,'wind'],[.45,'wind'],[.75,'gut','in3'],[9,'gut']]});
  const TRB={f:(t,L,s)=>{const k=ss(.55,.78,t),j=(Math.sin(t*53)*.018+Math.sin(t*37)*.014)*(t>.78?1:0);A.mec.hand('R',{p:[lerp(.40,.02,k)+j,lerp(1.25,.66,k)+j,lerp(.25,-.70,k)+j],e:[1,.1,.3],f:[0,-.1,-1],t:[-1,.1,0],c:88});}};
  $.s(2.4,{c:[[2.7,.95,-4.6],[2.4,.95,-4.8]],a:[[.3,.98,-5.1],[.3,.98,-5.1]],f:[40,35]},{x:[TRB],b:(t,L,s)=>{s.st.mec.free=ss(.7,.9,t)*(.5+.5*Math.sin(t*25));},ev:[[.70,'whoosh',{k:2}],[.9,'glitch',{}],[1.1,'metal',{g:.3}]],sh:[[.75,.5,5]]});
  $.set('mec',{k:[[0,'gut'],[9,'gut']]});
  $.say('E29',{c:[[-.9,1.25,-4.2],[-.75,1.3,-4.4]],a:[[.25,1.75,-5.9],[.25,1.78,-5.9]],f:[36,32]},{pre:.35,post:.35,one:{nova:{a:'none'}},x:[{f:(t,L,s)=>TRB.f(t+1,L,s)},X.spark('mec','Head',{c:.3,col:[14,3,1]})],b:(t,L,s)=>{s.st.mec.free=.55+.45*Math.sin(t*23);},ev:[[.1,'glitch',{}],[1.7,'glitch',{}]]});
  $.s(1.7,{c:[[2.9,1.0,-3.0],[2.9,1.1,-3.0]],a:[[.3,1.4,-6],[.8,4.5,-9]],f:[42,46]},{x:[X.fly('mec',[[0,[.3,0,-6.0]],[.35,[.3,0,-6.0]],[1.7,[2.5,15,-24],'in']],{yaw:180,keys:[[0,'gut'],[.3,'hitG','io'],[.7,'hang','io'],[9,'hang']],tilt:[[0,0],[.5,20],[1.7,35]],jl:2})],ev:[[.3,'glitch',{}],[.35,'launch',{}]]});$.off('mec');
  $.at('nova',.6,-4.4,0,{g:1,a:'aim',aim:[0,1.4,-12]}).at('spec',2.4,-3.6,10,{g:1,a:'crouch',h:-.3,aim:[2,1.4,-12]}).at('bast',-2.2,-3.9,-10,{g:1,a:'crouch',h:-.3,aim:[-2,1.4,-12]});
  const R9=[[-4.6,-8.2],[-2.2,-9.0],[.4,-8.6],[2.8,-8.8],[5.0,-8.0]];const put2=()=>R9.forEach((q,i)=>$.at('r'+i,q[0],q[1],180,{g:0,a:'aim'}));put2();
  F.skirm($,{h:['spec','nova','bast'],f:['r0','r1','r3'],heavy:['bast'],metal:1,seed:129,t:'aim fall ots aim',p:[[1.6,-4.0]]});
  // 총알이 떨어짐
  $.s(2.0,['mcu','spec',{a:-24}],{one:{spec:{a:'aim',aim:'r2'}},x:[X.gun('spec',.1,3,9,'r2',{})],ev:[[.75,'metal',{g:.25}],[1.0,'metal',{g:.25}],[1.25,'metal',{g:.25}]]});
  $.s(2.3,{c:[[-1.5,1.2,-.5],[-1.35,1.2,-.7]],a:[[.1,1.05,-2.7],[.1,1.05,-2.7]],f:[38,35]},{one:{bast:{a:'none'},spec:{a:'none'},nova:{a:'none'}},x:[soft(.66,.83),glowC(.8)],ev:[[.4,'beep',{}],[.9,'beep',{}],[1.4,'beep',{}]],sh:[[.6,.6,4]]});
  put2();$.at('nova',.35,-3.7,0,{g:1,a:'aim',aim:'r2'}).at('bast',-1.6,-3.4,-15,{g:1,a:'idle',look:'r1'}).at('spec',1.9,-3.2,15,{g:1,a:'idle',look:'r3'});
  $.s(3.2,{c:[[4.6,3.0,1.6],[4.0,2.6,1.2]],a:[[0,.9,-4.6],[0,.9,-4.2]],f:[44,41]},{mv:Object.fromEntries(R9.map((q,i)=>['r'+i,{x:q[0]*.82,z:q[1]+1.9,c:'Walk'}])),x:[soft(.90,.97),glowC(.9)]});
  $.say('E38',MC(34,29),{ap:5,pre:.3,post:.5,one:{nova:{a:'none'},bast:{a:'none'},spec:{a:'none'}},x:[X.tear('med',0)]});
  const Zm=3.9;$.s(Zm+.9,(t,L,s)=>{const c=A.kr.pos('Chest'),e=Math.pow(sat((t-1.6)/(Zm-.9)),1.9);L.cam=[c.x+lerp(.42,.01,e),c.y+lerp(1.5,.22,e),c.z+lerp(1.15,.04,e)];L.at=[c.x,c.y+.06,c.z];L.fov=34;},{hand:.03,ln:[['Z01',.35]],one:{nova:{a:'none'},bast:{a:'none'},spec:{a:'none'},med:{a:'none'}},x:[{f:(t,L,s)=>{if(t<3)soft(1,1).f(t,L,s);}},glowC(1.4),{f:(t,L,s)=>{const c=A.kr.pos('Chest'),k=ss(1.2,Zm,t);F.put(0,[c.x,c.y+.12,c.z],1.2+2.5*k,[3,.5,10],.5+.5*k);}},X.fade(Zm-.5,Zm+.5,{c:[.006,.002,.018]})],ev:[[2.0,'voidl',{t1:9}],[3.0,'heart',{}]]});
});
/* ---------- 5-3 마음속 ---------- */
F.scene('5c','C',{m:'mind',kr:'gold',mus:'mind',amb:'void',rv:'void',t0:10,hand:.04,pre:1.0,post:1.1,side:1,axis:['kr','k1'],noocc:1},$=>{
  const one={f:(t,L,s)=>{const a=A.k1;if(!a||!s.st.k1)return;const e=(s.tk.k1||[0,0])[1];a.joint(0xff9a3a,1.5+1.9*e);}};$.C.o.xa=[one];
  const by={E18:'k1',E20:'k1',E22:'k1',E24:'k1',E25:'k1',E39:'k1'};const say=(id,c,o)=>$.say(id,c,Object.assign({by},o));
  const SK=(k,p,a)=>({f:(t,L,s)=>{const q=F.who(k).pos('Chest');F.put(0,[q.x,q.y,q.z],7.5,p,a*.20);F.put(0,[q.x,q.y,q.z],3.2,p,a*.22);F.lamp([q.x,q.y+1.2,q.z+1.3],[p[0]/p[0],p[1]/p[0],p[2]/p[0]],5,6);}});const K1=()=>SK('k1',[6,2.6,.8],.16);
  $.at('kr',0,0,0,{g:0,a:'sink',ring:0,pw:.35});
  $.s(5.4,{c:[[2.2,2.6,5.6],[1.5,1.2,4.0]],a:[[0,1.0,0],[0,1.1,0]],f:[36,34]},{x:[X.fade(0,1.8,{in:1,c:[.006,.002,.018]})],ev:[[1.0,'heart',{}],[2.6,'heart',{}]]});
  $.s(3.4,['cu','kr',{a:24}],{one:{kr:{a:'x',k:[[0,'sink'],[.8,'sink'],[2.6,'stand','io'],[9,'stand']]}},b:(t,L,s)=>{s.st.kr.pw=lerp(.3,.6,ss(.5,2,t));}});
  $.set('kr',{a:'stand',pw:.6}).at('k1',0,-9.5,180,{g:0,a:'stand',look:'kr'});
  $.s(3.8,{c:[[1.35,1.9,2.4],[1.2,1.9,2.0]],a:[[0,1.5,-4.2],[0,1.5,-5]],f:[36,33]},{mv:{k1:{x:0,z:-3.4,c:'Walk',t1:3.6}},x:[K1()]});
  $.at('k1',0,-3.3,180,{g:0,a:'stand',look:'kr'}).set('kr',{look:'k1'});
  say('E18',['mcu','k1',{a:-22}],{pre:.7,post:.9,x:[K1()]});
  say('E19',['mcu','kr',{a:22}],{pre:.7,post:.7,x:[K1()]});
  say('E20',['cu','k1',{a:-18}],{pre:.5,post:1.1,x:[K1()]});
  $.s(3.6,{c:[[-4.2,1.5,-1.6],[-4.0,1.5,-1.6]],a:[[0,1.25,-1.65],[0,1.25,-1.65]],f:[38,35]},{x:[K1()]});
  say('E21',['cu','kr',{a:20}],{pre:.8,post:1.1,x:[K1()],one:{kr:{look:null,hd:[-14,0,0]}}});
  // 그 불 속
  const FI=(k0,k1)=>({f:(t,L,s)=>{const k=lerp(k0,k1,ss(0,1.6,t));if(k<=0)return;for(let i=0;i<9;i++){const a=i/9*6.283+.35,r=6.2+1.2*S(i,3);X.fire([Math.cos(a)*r,0,-1.6+Math.sin(a)*r],(1.1+.6*S(i,4))*k,{sm:0,lamp:i%4===0?.5*k:0}).f(t,L,s);}F.embers([0,.2,-1.6],[6,4],s.T+t+9,Math.round(60*k),23);}});
  say('E22',['ms','k1',{a:-26,f:37}],{pre:.7,post:1.0,x:[K1(),FI(0,1)],ev:[[0,'fire',{t1:99}]]});
  say('E23',['ots','k1,kr',{f:33}],{pre:.6,post:.8,x:[K1(),FI(1,1)],ev:[[0,'fire',{t1:99}]]});
  say('E24',['cu','k1',{a:-16,f2:25}],{pre:1.1,post:1.3,x:[K1(),FI(1,1)],ev:[[0,'fire',{t1:99}]]});
  // 부르는 소리
  const ray=(k0,k1)=>({f:(t,L,s)=>{const k=lerp(k0,k1,ss(.4,1.6,t));for(let i=0;i<7;i++){const x=(i-3)*.34,w=.30+.22*S(i,5);F.beam([x*.5,26,-9],[x*1.6,0,-1.7+Math.sin(i*2)*.3],w,[2.4,1.9,1.1],.16*k*(.6+.4*Math.sin((s.T+t)*(.8+i*.13)+i)));}F.put(0,[0,7,-4],9,[3,2.4,1.4],.10*k);F.lamp([0,5,-2],[1,.9,.65],34*k,14);F.motes([0,2.4,-1.6],[2.2,2.6],s.T+t,50,7,.6*k);}});
  $.s(4.4,{c:[[2.9,.8,1.4],[2.6,.75,1.2]],a:[[0,1.9,-1.8],[0,2.5,-2.0]],f:[42,41]},{ln:[['D31',1.0]],vo:1,one:{kr:{lks:[[0,'k1'],[1.4,[0,9,-4]]]},k1:{lks:[[0,'kr'],[1.6,[0,9,-4]]]}},x:[K1(),FI(1,0),ray(0,1)],ev:[[1.0,'mus',{k:'call'}]]});
  say('E39',['mcu','k1',{a:-22}],{pre:.7,post:.9,x:[K1(),ray(1,1),{f:t=>{const b=ss(.3,1.3,t);A.k1.hand('R',{p:[lerp(.34,.12,b),lerp(.94,1.10,b),lerp(-.04,-.66,b)],e:[1,-.5,.2],f:[0,.05,-1],t:[-.4,.9,0],c:12});}}]});
  // 두 손
  const P=o=>({f:(t,L,s)=>{const b=o.a==null?ss(.3,2.2,t):o.a;A.k1.hand('R',{p:[.12,1.10,-.66],e:[1,-.5,.2],f:[0,.05,-1],t:[-.4,.9,0],c:12});A.k1.g.updateMatrixWorld(true);A.kr.g.updateMatrixWorld(true);const h=A.k1.pos('WristR'),q=A.kr.g.worldToLocal(new T3.Vector3(h.x+.03,h.y+.02,h.z+.24));A.kr.hand('R',{p:[lerp(.34,q.x,b),lerp(.94,q.y,b),lerp(-.04,q.z,b)],e:[1,-.5,.2],f:[0,.02,-1],t:[-.2,1,0],c:lerp(50,lerp(14,46,ss(1.9,2.3,o.a==null?t:9)),b)});if(b>.98){const w=A.k1.pos('WristR');F.put(0,[w.x,w.y,w.z+.14],1.3*(o.g||1),[9,5,2],.5*(o.g||1));}}});
  $.set('kr',{z:-1.76});
  $.s(3.8,{c:[1,1,1],a:[0,1,0],f:32},{x:[P({}),{f:(t,L,s)=>{const w=A.k1.pos('WristR'),e=E.io(sat(t/3.8));L.cam=[w.x+1.25-.25*e,w.y+.18,w.z+.35];L.at=[w.x,w.y+.02,w.z+.16];L.fov=32;L.fz=F.hp.dist(L.cam,L.at);L.ap=5;}},K1(),ray(1,1)],ev:[[2.2,'metal',{g:.15}],[2.3,'heart',{}]]});
  say('E25',['cu','k1',{a:-16,f2:25}],{pre:.7,post:1.0,x:[P({a:1}),K1(),ray(1,1)]});
  // 하나가 됨
  $.s(5.2,{c:[[-3.4,1.5,-1.0],[-2.7,1.6,-.6]],a:[[0,1.45,-1.9],[0,1.5,-1.3]],f:[38,34]},{b:(t,L,s)=>{const k=ss(1.0,2.8,t);s.st.kr.vR=3*ss(2.0,4.2,t);s.st.kr.pw=lerp(.6,1.4,k);},x:[P({a:1,g:1.6}),ray(1,1),{f:(t,L,s)=>{const k=ss(.8,3.0,t),a=A.k1,c=a.pos('Chest'),q=A.kr.pos('Chest');if(k>.97)a.g.visible=false;else{const z=1-k*.55;a.g.position.y+=0;}for(let i=0;i<120;i++){const u=sat((t-.7-S(i,3)*1.5)/1.2);if(u<=0||u>=1)continue;const p0=[c.x+(S(i,4)-.5)*.9,c.y+(S(i,5)-.55)*2.0,c.z+(S(i,6)-.5)*.5],p=F.mix(p0,[q.x,q.y,q.z],u*u);F.put(5,[p[0]+Math.sin(u*6+i)*.25*(1-u),p[1]+Math.cos(u*5+i)*.2*(1-u),p[2]],.07+.05*S(i,7),[13,6.5,2],1.2*Math.sin(u*Math.PI),{f:i});}F.put(0,[c.x,c.y,c.z],3.2,[13,7,2.4],.9*Math.sin(Math.PI*sat((t-.6)/2.6)));F.put(0,[q.x,q.y,q.z],2.6,[3,.6,10],.7*ss(2.4,4,t));}},X.fade(4.5,5.2,{c:[1.0,.9,1.0]})],ev:[[.8,'powerup',{g:.5,d:2.5}],[3.0,'void',{}],[4.4,'charge',{d:.8}]]});
});
/* ---------- 5-4 보이드 얼티밋 ---------- */
const RC=[[-4.0,-6.6],[-1.9,-7.4],[.4,-7.0],[2.5,-7.3],[4.4,-6.4],[-5.6,-3.6],[5.8,-3.4]];
F.scene('5d','C',{m:'storm',st:2,kr:'gold',mus:'rise3',amb:'void',t0:190,hand:.16,pre:.35,post:.5,side:1,xa:[FT()]},$=>{
  down($,{pw:0});const army=()=>RC.forEach((q,i)=>$.at('r'+i,q[0],q[1],Y(q[0],q[1],0,-2.4),{g:0,a:'aim',aim:[.3,1.1,-2.6]}));army();
  $.at('nova',.35,-3.9,0,{g:0,a:'open',look:[0,1.9,-7]}).at('med',-.92,-2.45,-90,{g:0,a:'heal',look:'kr',lk:.45}).at('bast',-2.1,-1.0,-20,{g:1,look:'r1'}).at('spec',2.2,-.8,20,{g:1,look:'r3'});
  $.s(3.4,{c:[[-.72,1.95,-10.2],[-.70,1.85,-9.4]],a:[[.15,1.15,-3.4],[.18,1.15,-3.4]],f:[40,35]},{x:[X.fade(0,.5,{in:1,c:[1,.9,1]})],ev:[[1.2,'gear',{}],[1.6,'charge',{d:1.4}]]});
  $.s(2.0,['cu','nova',{a:18}],{one:{nova:{a:'open',lid:.0}},ev:[[.2,'charge',{d:1.6}]]});
  // 땅이 울리고 돌이 떠오름
  $.s(2.6,{c:[[1.9,.22,-.4],[1.7,.3,-.5]],a:[[.2,.5,-2.8],[.1,.9,-2.9]],f:[38,38]},{x:[{f:(t,L,s)=>{F.rise(t-.3,{p:[0,0,-2.4],r:5,h:1.6,sp:1.0});const c=A.kr.pos('Chest');F.put(0,[c.x,c.y+.1,c.z],1.0+1.5*ss(.4,2.4,t),[3,.6,10],.4+.5*ss(.4,2.4,t));F.lamp([c.x,c.y+.7,c.z+.3],[.6,.3,1],16*ss(.3,2.4,t),6);}},X.bolt([.2,.3,-2.6],[2.4,.1,-1.6],.9,2.6,{sd:5,w:.02,li:8})],ev:[[0,'rumble',{d:3,g:.6}],[0,'voidl',{t1:99}]],sh:[[.3,.5,.8]]});
  $.say('E40',{c:[[-1.2,1.35,-3.6],[-1.35,1.4,-3.4]],a:[[-2.1,1.55,-1.1],[-2.1,1.6,-1.1]],f:[38,35]},{pre:.5,post:.7,x:[{f:(t,L,s)=>F.rise(t+2,{p:[0,0,-2.4],r:9,h:3.0,sp:1.2})}],one:{bast:{lks:[[0,'r1'],[.3,[-1.6,2.4,-2.6]]]}},ev:[[0,'voidl',{t1:99}]]});
  // 떠올라 변함
  $.off('med','nova','bast','spec');const up=(y0,y1,d,a0,a1,o)=>({pre:s=>{s.skip=Object.assign(s.skip||{},{kr:1});},f:(t,L,s)=>{const k=E.io(sat(t/d)),y=lerp(y0,y1,k),u=lerp(a0,a1,k);act(A.kr,t,(o&&o.k)||[[0,'hang'],[9,'hang']],[0,y,-2.4],180,{tilt:[u,0,0]});s.P.kr={x:0,y,z:-2.4,yaw:180};}});
  const ris=(T,h)=>({f:(t,L,s)=>F.rise(t+T,{p:[0,0,-3],r:12,h:h||5,n:200,sp:1.2})});
  $.at('kr',0,-2.4,180,{g:0,ring:0,pw:0,form:'gold',dm:.35});
  $.say(['Z02'],{c:[[3.2,.9,1.8],[2.7,1.0,1.4]],a:[[0,1.7,-2.4],[0,2.3,-2.4]],f:[40,38]},{pre:.7,post:.6,b:(t,L,s)=>{s.st.kr.vR=.8*ss(.6,2.6,t);s.st.kr.pw=ss(.5,2,t)*.8;},x:[up(.35,1.7,2.8,78,20),ris(3),X.bolt([0,7,-2.4],(t)=>{const c=A.kr.pos('Chest');return [c.x,c.y,c.z];},.6,9,{sd:9,am:.16,li:16})],ev:[[0,'voidl',{t1:99}]]});
  $.say(['Z03'],(t,L,s)=>{const c=A.kr.pos('Chest'),e=E.io(sat(t/s.d));L.cam=[c.x+lerp(-.95,-.6,e),c.y+.05,c.z+lerp(1.25,1.0,e)];L.at=[c.x,c.y+.10,c.z];L.fov=34;},{pre:.6,post:.7,b:(t,L,s)=>{s.st.kr.vR=lerp(.55,1.9,ss(0,s.d-.3,t));s.st.kr.pw=1;},x:[up(1.9,2.1,3,14,8),ris(5),X.aura('kr',.6)],ev:[[0,'voidl',{t1:99}],[.3,'gear',{}],[1.0,'gear',{}],[1.7,'gear',{}]]});
  const TU=LN=>LN;const dE=(F.LN.E26||{d:4}).d;
  $.say('E26',{c:[[.9,1.5,2.6],[.5,1.5,1.7]],a:[[0,2.9,-2.4],[0,3.1,-2.4]],f:[36,32]},{pre:.9,post:1.5,set:{kr:{form:'void',vR:3,dm:0,pw:1.2}},b:(t,L,s)=>{s.st.kr.vR=lerp(1.9,3,ss(0,.8,t));s.st.kr.pw=1.1+1.2*ss(.9+dE*.72,.9+dE,t);},x:[up(2.15,2.35,6,4,0,{k:[[0,'hang'],[.5,'stand','io'],[.9+dE*.55,'stand'],[.9+dE*.74,'burst','in3'],[99,'burst']]}),ris(7,6),X.aura('kr',1),X.bolt([-3,9,-5],(t)=>{const c=A.kr.pos('WristL');return [c.x,c.y,c.z];},.9+dE*.7,99,{sd:3,am:.14}),X.bolt([3.4,9,-4],(t)=>{const c=A.kr.pos('WristR');return [c.x,c.y,c.z];},.9+dE*.7,99,{sd:6,am:.14}),{f:(t,L,s)=>{const u=t-(.9+dE*.78);if(u>0){const c=A.kr.pos('Chest');F.put(4,[c.x,c.y,c.z],.6+u*30,[6,2,15],.9*Math.max(0,1-u/.8),{f:.1});F.put(0,[c.x,c.y,c.z],8,[3,.6,10],.7*Math.exp(-u*1.6));}}}],ev:[[0,'voidl',{t1:99}],[.9+dE*.76,'void',{}],[.9+dE*.78,'boom',{z:2.6}]],sh:[[.9+dE*.78,1.8,1.6]]});
  // 충격파가 로봇들을 밀어 냄
  army();$.s(2.6,{c:[[7.2,2.6,3.0],[6.6,2.4,2.4]],a:[[0,1.6,-4.4],[0,1.7,-4.4]],f:[46,44]},{tw:t=>t<.5?t:t<1.9?.5+(t-.5)*.3:.92+(t-1.9),x:[up(2.35,2.3,3,0,0,{k:[[0,'burst'],[9,'burst']]}),ris(9,6),X.aura('kr',1)].concat(RC.map((q,i)=>({f:(t,L,s)=>{const u=t-.28-.03*i;if(u<0)return;const a=F.who('r'+i),l=Math.hypot(q[0],q[1]+2.4),d=[q[0]/l,(q[1]+2.4)/l],e=7*(1-Math.exp(-u*1.9)),y=Math.max(0,4.2*u-4.9*u*u);act(a,u,[[0,'hitB'],[.3,'fall','io'],[9,'fall']],[q[0]+d[0]*e,y,q[1]+d[1]*e],Y(q[0],q[1],0,-2.4),{tilt:[40*Math.min(1,u*2),0,0]});}}))).concat([{f:(t,L,s)=>{const u=t-.2;if(u>0){F.put(4,[0,1.2,-2.4],1+u*24,[6,2,15],.9*Math.max(0,1-u/.7),{f:.1});F.dustRing([0,.03,-2.4],u,11,61,{n:50,T:2.2});}}}]),ev:[[.2,'void',{}],[.25,'boom',{z:2.2}]],sh:[[.25,1.4,2]]});
  RC.forEach((q,i)=>$.off('r'+i));
  $.at('spec',2.4,1.4,0,{g:1,look:[0,3.8,-2.4]}).at('bast',-2.2,1.6,0,{g:1,look:[0,3.8,-2.4]});
  $.say('E27',['mcu','spec',{a:-20}],{pre:.8,post:1.0,x:[ris(11,6)],ev:[[0,'voidl',{t1:99}]]});$.off('spec','bast');
  $.s(3.4,{c:[[.5,1.0,2.2],[.3,1.1,1.6]],a:[[0,2.2,-2.4],[0,1.55,-2.4]],f:[36,31]},{x:[up(2.2,.02,1.9,0,0,{k:[[0,'burst'],[.5,'stand','io'],[99,'stand']]}),ris(13,6),X.aura('kr',1)],ev:[[1.9,'metal',{g:.3}],[0,'voidl',{t1:99}]]});
});
/* ---------- 5-5 보이드 어택션 ---------- */
F.scene('5e','C',{m:'storm',st:2,kr:'void',mus:'void3',amb:'battle',t0:240,hand:.16,pre:.35,post:.5,side:1,xa:[FT(),X.aura('kr',1)]},$=>{
  const ris=(T,o)=>({f:(t,L,s)=>F.rise(t+T,Object.assign({p:[0,0,-5],r:13,h:4,n:170},o||{}))});
  const GR=[[-4.6,-10.5],[-1.8,-11.6],[1.2,-10.8],[4.0,-11.4],[-3.2,-14.2],[2.8,-14.4]];const put=()=>GR.forEach((q,i)=>$.at('r'+i,q[0],q[1],180,{g:0,a:'aim'})),clr=()=>{for(let i=0;i<9;i++)$.off('r'+i);};
  $.at('kr',0,-3.0,0,{g:0,a:'stand'});put();GR.forEach((q,i)=>$.set('r'+i,{aim:'kr'}));
  $.s(3.0,{c:[[1.7,1.9,.2],[1.5,1.9,-.2]],a:[[-.3,1.6,-8],[-.3,1.6,-9]],f:[40,37]},{x:[ris(3)].concat(GR.slice(0,4).map((q,i)=>X.ray('r'+i,(t,s)=>[.25*Math.sin(i*3),1.3+.2*Math.cos(i),-4.2],.9+i*.16,1.2,{w:.08,c:[7,1.3,.4]}))).concat([{f:(t,L,s)=>{const k=ss(.85,1.0,t)*(1-ss(2.6,2.9,t));if(k>0)F.hole(1,[0,1.45,-4.1],.62*k,s.T+t,k,{n:30,lk:10,tl:.1});}}]),ev:[[.85,'void',{}]]});
  $.say('E28',['cu','kr',{a:-18,f2:25}],{pre:.7,post:.8,one:{r0:{a:'none'},r1:{a:'none'},r2:{a:'none'},r3:{a:'none'},r4:{a:'none'},r5:{a:'none'}}});
  // 하늘에 열린 구멍
  const HP=[0,8.2,-13.5];$.set('kr',{k:[[0,'stand'],[.25,'stand'],[.8,'up','io'],[99,'up']]});
  $.s(2.4,{c:[[-2.4,1.0,-.2],[-2.2,1.0,-.5]],a:[[0,3.6,-8],[0,4.6,-10]],f:[50,48]},{x:[ris(5),X.hole(HP,.85,99,2.3,{})]});
  $.set('kr',{k:[[0,'up'],[99,'up']]});
  const SU=GR.map((q,i)=>X.suck('r'+i,[q[0],0,q[1]],HP,.35+i*.42,1.7,{}));
  $.s(4.9,{c:[[7.6,1.6,-5.4],[6.8,2.0,-5.8]],a:[[0,4.2,-12],[0,5.0,-12.5]],f:[50,47]},{x:[X.hole(HP,-3,99,2.4,{}),{f:(t,L,s)=>F.rise(t+6,{p:[0,0,-9],r:12,h:5,n:200,to:HP,tt:6.6})}].concat(SU)});
  clr();
  $.s(1.9,{c:[[1.6,2.2,-1.0],[1.4,2.2,-1.3]],a:[[-.1,3.4,-8],[-.1,3.6,-9]],f:[44,42]},{set:{kr:{k:[[0,'up'],[.7,'up'],[.95,'point','in3'],[99,'point']]}},x:[X.hole(HP,-3,.95,2.4,{})],ev:[[.95,'void',{}],[1.05,'boom',{z:1.6}]],sh:[[1.0,1.0,4]]});
  // 순간이동하며 하나씩
  $.set('kr',{k:null});const BL=(p,T,c)=>({f:(t,L,s)=>{const u=t-T;if(u<0||u>1.2)return;for(let i=0;i<22;i++){const a=i*2.4,r=.2+u*2.2*S(i,3);F.put(i%2?2:6,[p[0]+Math.cos(a)*r,p[1]+.3+S(i,4)*1.9+u*.4,p[2]+Math.sin(a)*r],.5+u*.9,[.010,.004,.03],.7*(1-u/1.2),{f:(i*7+t*30)%63,r:a});}F.put(0,[p[0],p[1]+1.2,p[2]],3*Math.exp(-u*5),[4,1,12],.7);},ev:[[T,'void',{}]]});
  const hit1=(r,q,yaw,pose,cam,at,o)=>{const f=fv(yaw),kp=[q[0]-f[0]*1.35,0,q[1]-f[2]*1.35];$.at(r,q[0],q[1],yaw+180,{g:0,a:'aim',aim:[q[0]-f[0]*6,1.4,q[1]-f[2]*6]}).at('kr',kp[0],kp[2],yaw,{g:0});const T=.42,TH=.72;$.s(1.75,{c:cam,a:at,f:[42,39]},Object.assign({x:[ris(8),{pre:s=>{s.skip=Object.assign(s.skip||{},{kr:1});},f:(t,L,s)=>{if(t<T){A.kr.g.visible=false;return;}act(A.kr,t,[[0,'wind'],[T+.08,'wind'],[TH,pose,'in3'],[99,pose]],kp,yaw,{});s.P.kr={x:kp[0],y:0,z:kp[2],yaw};const u=t-TH;if(u>0){const p=[q[0],1.55,q[1]];clash(p,u,r.charCodeAt(1)*9,{k:2,dir:[f[0],.3,f[2]],c:[6,2,15]});F.put(4,p,.3+u*16,[6,2,15],.8*Math.max(0,1-u/.4),{f:.1});}}},BL(kp,T-.04),{f:(t,L,s)=>{const u=t-TH;if(u<0)return;const a=F.who(r),e=1-Math.exp(-u*2.6);act(a,u,[[0,'hitB'],[.3,'fall','io'],[9,'fall']],[q[0]+f[0]*7*e,Math.max(0,3.0*u-4.9*u*u),q[1]+f[2]*7*e],yaw+180,{tilt:[50*Math.min(1,u*2),0,0]});}},X.wreck(r,TH+.42,1.8,{p:[q[0]+f[0]*4.6,.5,q[1]+f[2]*4.6]})],ev:[[TH,'clash',{k:2.6}]],sh:[[TH,.9,5]]},o||{}));$.off(r);};
  hit1('r0',[-3.4,-7.0],-60,'punch',[[-5.6,1.1,-3.6],[-5.3,1.2,-3.8]],[[-3.2,1.5,-6.8],[-3.6,1.5,-6.9]]);
  hit1('r1',[3.6,-6.6],70,'upper',[[1.4,.7,-3.0],[1.5,.8,-3.2]],[[3.2,1.7,-6.4],[3.4,1.8,-6.5]]);
  hit1('r2',[.3,-9.0],165,'hook',[[3.6,1.5,-9.8],[3.4,1.5,-9.6]],[[.3,1.5,-8.6],[.3,1.5,-8.2]]);
  // 거대 로봇을 손짓 하나로
  const TN='r8',TK=3.0,big=(t,p,k,o)=>{const a=F.who(TN);a.g.scale.setScalar(a.k*TK*k);a._big=1;a.g.updateMatrixWorld(true);};
  $.at('kr',0,-4.2,0,{g:0,a:'stand'}).at(TN,.3,-17,180,{g:0,a:'idle'});
  const tt=(f)=>({pre:s=>{s.skip=Object.assign(s.skip||{},{[TN]:1});},f});
  $.s(3.0,{c:[[1.9,1.5,-.6],[1.7,1.5,-.9]],a:[[0,3.4,-12],[0,3.6,-12]],f:[46,44]},{R:14,x:[tt((t,L,s)=>{const a=F.who(TN),z=lerp(-20,-15,sat(t/3));a.show().pose({p:[.3,.8*ss(-20,-15,z)*0+.9,z],yaw:180,clip:[['Walk',t*.62+.3,1]]});big(t,0,1);const h=a.pos('Head');F.put(0,[h.x,h.y+.3,h.z+.6],2.2,[13,1.5,.45],.6);}),X.smoke([-3,1,-18],3.2,{n:8,a:.4})],ev:[[.4,'thud',{k:3.4}],[1.5,'thud',{k:3.4}],[2.6,'thud',{k:3.4}]],sh:[[.4,.7,6],[1.5,.7,6],[2.6,.7,6]]});
  const sq=(t)=>1-.93*Math.pow(sat((t-1.5)/1.1),1.4);
  $.s(4.2,{c:[[6.4,1.3,-4.6],[5.8,1.6,-5.0]],a:[[.2,3.6,-12],[.2,5.2,-13]],f:[50,47]},{R:14,set:{kr:{k:[[0,'stand'],[.2,'stand'],[.6,'point','io'],[1.5,'point'],[2.4,'up','io'],[99,'up']]}},x:[ris(9),tt((t,L,s)=>{const a=F.who(TN),y=.9+5.0*ss(.5,1.9,t),c=[.3,y+3.2,-15];if(t<2.75){act(a,t,[[0,'guard'],[.5,'guard'],[.9,'hitG','io'],[1.5,'fall','io'],[9,'hitG']],[.3,y+(1-sq(t))*3.0,-15],180+t*t*9,{tilt:[0,0,Math.sin(t*9)*4]});big(t,0,sq(t));}else a.g.visible=false;const k=ss(.55,1.2,t)*(1-ss(2.8,3.0,t));if(t<2.8)for(let i=0;i<26;i++){const u=(t*.9+S(i,3))%1,an=i*2.4+t*4,r=lerp(5.5,.6,u)*(1-.5*ss(1.4,2.6,t));F.put(1,[c[0]+Math.cos(an)*r,c[1]+Math.sin(i*3)*2.4*(1-u),c[2]+Math.sin(an)*r],.06,V,k*Math.sin(u*Math.PI),{d:[-Math.sin(an),0,Math.cos(an)],l:1.8});}F.put(0,c,7*k,[3,.6,10],.6*k);F.lamp([c[0],c[1],c[2]+4],[.55,.25,1],50*k,22);if(t>2.45)F.hole(0,c,.9*ss(2.45,2.75,t)*(1-ss(3.1,3.25,t))+.001,s.T+t,1-ss(3.1,3.25,t),{n:60});const v=t-3.15;if(v>0){F.boom(c,v,5.5,91,{dust:0});F.put(4,c,1+v*40,[6,2,15],.9*Math.max(0,1-v/.5),{f:.1});F.chunks(c,93,v,{n:90,sp:13,s:.16});}})],ev:[[.55,'void',{}],[.6,'voidl',{t1:3.1}],[1.6,'metal',{g:.9}],[2.0,'crash',{g:.8}],[2.4,'metal',{g:.9}],[3.15,'boom',{z:4.5}]],sh:[[3.15,1.8,2.4]]});
  $.off(TN);$.set('kr',{k:null,a:'stand'});
  // 마지막 줄: 숨결 한 번에 꺼짐
  const LR=[];for(let i=0;i<8;i++)LR.push([-7+i*2.0,-12.2-(i%2)*1.6]);LR.forEach((q,i)=>$.at('r'+i,q[0],q[1],180,{g:0,a:'aim',aim:'kr'}));
  $.s(3.8,{c:[[-6.6,2.6,-2.0],[-6.0,2.9,-1.4]],a:[[0,1.2,-9],[0,1.2,-9.5]],f:[48,46]},{set:{kr:{z:-5,k:[[0,'stand'],[.35,'stand'],[.8,'slam','in3'],[99,'slam']]}},x:[ris(12),{f:(t,L,s)=>{const u=t-.82;if(u>0){F.put(4,[0,.5,-5.6],.5+u*26,[6,2,15],.9*Math.max(0,1-u/.9),{f:.1});F.dustRing([0,.03,-5.6],u,13,71,{n:60,T:2.4});F.put(0,[0,.4,-5.6],7,[3,.6,10],.9*Math.exp(-u*2));}LR.forEach((q,i)=>{const d=Math.hypot(q[0],q[1]+5.6),T=.82+d/16,v=t-T;if(v<0)return;const a=F.who('r'+i);a.dmg.acc.value.set(0,0,0);a.dmg.eye.value.set(0,0,0);a.show().pose({p:[q[0],0,q[1]-.5*Math.min(1,v)],yaw:180,clip:[['Death',Math.min(v*1.1,ANIM.clips.Death.dur-.03),1]]});});}}].concat([0,1,2,3].map(i=>X.bolt([0,.4,-5.6],[LR[i*2][0],1.4,LR[i*2][1]],1.2+i*.05,2.0,{sd:i+4,off:.15}))),ev:[[.8,'clash',{k:3}],[.82,'void',{}],[.85,'boom',{z:2.4}],[1.5,'powerdown',{}],[2.0,'metal',{g:.6}]],sh:[[.82,1.5,2.6]]});
  LR.forEach((q,i)=>$.off('r'+i));
});
/* ---------- 5-5b 주포를 삼킴 ---------- */
F.scene('5e2','C',{m:'storm',st:2,kr:'void',mus:'void3',amb:'battle',t0:285,hand:.14,pre:.35,post:.5,side:1,xa:[X.aura('kr',1),{f:(t,L)=>{Object.assign(L,{fogD:.0013,dens:.0022,fogC:[.050,.034,.090],fogC2:[.10,.055,.19]});}}]},$=>{
  const P0=[-1,118,-152],FA=(o)=>F.fortAt(P0,(o&&o.y)||190,(o&&o.p)==null?-26:o.p,(o&&o.r)||0,1.15),MZ=()=>FA()([0,-13,-75]),fo=(cf,o)=>({f:(t,L,s)=>{FA(typeof o==='function'?o(t):o);F.fortLive(s.T+t,{k:1,c:cf(t)});}});
  const gl=(k)=>({f:(t,L,s)=>{const m=MZ(),q=k(t);F.put(0,m,46*q,[14,3.2,1],.7*q);F.put(5,m,20*q,[15,5,1.6],.9*q,{f:t*20,r:t*5});for(let i=0;i<30;i++){const u=(t*.9+S(i,3))%1,a=i*2.4,r=lerp(34,3,u);F.put(1,[m[0]+Math.cos(a)*r,m[1]+Math.sin(a)*r*.8,m[2]+Math.sin(i)*9*(1-u)],.35,[14,4,1.4],q*Math.sin(u*Math.PI),{d:F.vnrm([-Math.cos(a),-Math.sin(a)*.8,0]),l:7});}}});
  const ris=(T)=>({f:(t,L,s)=>F.rise(t+T,{p:[0,0,-5],r:13,h:3,n:120})});
  $.at('kr',0,-5,0,{g:0,a:'stand',look:[17,130,-160]});
  $.s(3.8,{c:[[-2.6,1.6,5.2],[-2.5,1.7,4.6]],a:[[1,92,-118],[1,100,-128]],f:[46,38]},{ln:[['X04',1.3]],vo:1,x:[ris(8),fo(t=>lerp(.1,1.2,ss(0,3.6,t)),t=>({y:lerp(160,190,E.io(sat(t/2.6))),p:lerp(-6,-26,E.io(sat(t/2.6)))})),gl(t=>ss(1.8,3.8,t)*.8)],ev:[[.8,'charge',{d:3}],[0,'ship',{t1:99}],[.2,'rumble',{d:4,g:.5}]]});
  $.s(2.3,(t,L,s)=>{const m=MZ(),e=E.io(sat(t/2.3));L.cam=[m[0]+lerp(15,11,e),m[1]-lerp(10,7,e),m[2]+lerp(38,29,e)];L.at=[m[0]-1,m[1]+2,m[2]-8];L.fov=42;},{x:[fo(t=>lerp(.9,1.6,t/2.3)),gl(t=>lerp(.35,.6,t/2.3))],hand:.05,ev:[[0,'charge',{d:2.2}],[0,'ship',{t1:99}]]});
  $.s(1.9,['mcu','kr',{a:-22,h:-.25}],{x:[ris(12),{f:(t,L,s)=>{const c=A.kr.pos('Head');F.lamp([c.x+1,c.y+1.4,c.z-.6],[1,.3,.15],12*(.6+.4*Math.sin(t*17)),6);}}]});
  $.s(1.9,{c:[[-2.4,.6,-1.8],[-2.3,.7,-2.0]],a:[[0,1.6,-5],[.3,16,-11]],f:[46,50]},{x:[ris(14),fo(()=>1.5),X.fly('kr',[[0,[0,0,-5]],[.45,[0,0,-5]],[1.9,[0,30,-22],'in']],{yaw:0,keys:[[0,'duck'],[.4,'duck'],[.6,'superP','out'],[9,'superP']],tilt:[[0,0],[.5,0],[.9,-18]],jl:2.2}),X.dust([0,.02,-5],.45,5,{q:1})],ev:[[.45,'launch',{}],[.45,'void',{}]]});
  const KP=[0,31.2,-25],HP=[1.3,35.5,-33],hov={pre:s=>{s.skip=Object.assign(s.skip||{},{kr:1});},f:(t,L,s)=>{const j=Math.sin((s.T+t)*43)*.03;act(A.kr,0,[[0,'press2'],[9,'press2']],[KP[0]+j,KP[1]+.1*Math.sin(t*2),KP[2]],-10,{tilt:[14,0,0]});s.P.kr={x:KP[0],y:KP[1],z:KP[2],yaw:0};for(const f of['L','R']){const e=A.kr.pos('Foot'+f),b=A.kr.pos('LowerLeg'+f);F.jet([e.x,e.y,e.z],F.vnrm([e.x-b.x,e.y-b.y,e.z-b.z]),1.2,s.T+t,{l:2.6,w:.26,c:[3.2,.5,11]});}},ev:[[0,'jet',{t1:99,k:'kr'}]]};
  const bm=(t0,k0)=>({f:(t,L,s)=>{const u=t-t0;if(u<0)return;const k=ss(0,.12,u)*(k0||1),m=MZ(),T=s.T+t,w=k*(.92+.08*Math.sin(T*60));F.beam(m,HP,8.5*w,[5.5,.75,.22],.62);F.beam(m,HP,3.6*w,[12,4.2,1.5],.95);F.put(0,HP,17*w,[7,1.3,.4],.34);F.put(5,HP,7*w,[12,4,1.3],.7,{f:T*26,r:T*8});F.sparks(HP,(T*10|0)*5,[0,-.2,1],(T*10)%1/10,{n:40,sp:26,life:.6,w:.06,c:[15,6,2]});F.lamp([HP[0],HP[1]-2,HP[2]+5],[1,.35,.2],75*w,60);},ev:[[t0,'cannon',{}],[t0+.1,'rumble',{d:4,g:.9}]],sh:[[t0,1.5,.9]]});
  const big=(t0,r)=>({f:(t,L,s)=>{const u=t-t0;if(u<0)return;const k=ss(0,.6,u);F.hole(0,HP,(r||5.0)*k*(1+.03*Math.sin((s.T+t)*9)),s.T+t,1.0,{n:120,lk:0,tl:.42,c1:[3.0,1.7,5.6],c2:[1.0,.20,3.6]});},ev:[[Math.max(0,t0),'void',{}],[Math.max(0,t0),'voidl',{t1:99}]]});
  $.s(4.4,{c:[[-5.0,1.8,5.6],[-4.7,2.2,4.9]],a:[[1.5,27,-27],[1.7,31,-29]],f:[62,58]},{x:[fo(()=>1.7),hov,big(.35),bm(1.15)]});
  $.s(3.2,{c:[[3.4,31.6,-19.0],[3.0,31.8,-19.8]],a:[[.3,33.2,-26.5],[.4,33.6,-27]],f:[48,45]},{x:[fo(()=>1.7),hov,big(-3),bm(-2,.55)],hand:.45});
  $.at('bast',-2.4,1.6,0,{g:1,look:[0,33,-28]}).at('nova',-.4,.8,0,{g:1,look:[0,33,-28]}).at('spec',1.6,1.5,0,{g:1,look:[0,33,-28]}).at('med',3.3,2.0,0,{g:0,look:[0,33,-28]});
  const fl={f:(t,L,s)=>{const T=s.T+t;F.lamp([0,7,-7],[1,.40,.45],42*(.7+.3*Math.sin(T*19)),26);F.lamp([-4,4,-4],[.6,.3,1],20*(.7+.3*Math.sin(T*13+1)),16);}};
  $.s(2.6,{c:[[.7,1.0,-4.2],[.6,1.05,-3.7]],a:[[.4,1.5,1.2],[.4,1.5,1.2]],f:[44,41]},{one:{kr:{a:'none'}},x:[fl],ev:[[0,'rumble',{d:3,g:.8}],[0,'voidl',{t1:99}]],hand:.35});
  $.off('bast','nova','spec','med');
  // 되돌려 보냄
  const TV=1.25,back={f:(t,L,s)=>{const u=t-TV,m=MZ();if(t<TV){const k=1-.72*ss(.3,TV,t);F.hole(0,HP,5*k,s.T+t,1.0,{n:120,lk:0,tl:.42,c1:[3.0,1.7,5.6],c2:[1.0,.20,3.6]});}else{const k=ss(0,.08,u)*(1-ss(.9,1.25,u));F.beam(HP,m,5.5*k,[5,1.4,15],.9);F.beam(HP,m,2.2*k,[13,9,19],1);F.put(0,HP,20*k,[4,.9,13],.8);F.put(4,HP,1+u*50,[6,2,15],.9*Math.max(0,1-u/.5),{f:.1});}const v=t-TV-.35;if(v>0){F.boom(m,v*.55,20,911,{dust:0});F.boom([m[0]+12,m[1]+14,m[2]-22],Math.max(0,v-.35)*.55,16,917,{dust:0});}},ev:[[TV,'void',{}],[TV,'laser',{}],[TV+.35,'boom',{z:5}],[TV+.8,'boom',{z:4}],[TV+.5,'rumble',{d:3,g:.8}]],sh:[[TV,1.4,2],[TV+.4,1.2,1.6]]};
  $.s(4.2,{c:[[-4.8,1.8,5.4],[-4.6,2.0,5.0]],a:[[1.5,40,-45],[1,66,-88]],f:[58,48]},{x:[fo(t=>t<TV?1.5:Math.max(0,1.2-(t-TV)*2)),hov,back]});
  const sm=(n,c,a)=>({f:(t,L,s)=>{const T=s.T+t,m=FA({y:196,p:lerp(-22,10,E.io(sat(t/3.4))),r:lerp(0,9,ss(0,3,t))});for(let i=0;i<n;i++){const u=(T*.16+i/n)%1,q=m([(S(i,3)-.5)*26,6+u*50,-60+S(i,4)*70]);F.put(i%2?2:6,[q[0]+u*30,q[1],q[2]-u*20],14+u*46,c,a*(1-u)*ss(0,.1,u),{f:(i*9+T*9)%63,r:i});}for(let i=0;i<5;i++){const q=m([(S(i,5)-.5)*30,2,-64+i*14]);F.put(i%2?14:15,[q[0],q[1]+5,q[2]],13,[1,1,1],.95,{d:[.1,1,0],l:22,f:T*24+i*11});F.put(0,q,26,[9,3,1],.35);}}});
  $.s(3.4,{c:[[-2.6,1.6,5.2],[-2.5,1.7,5.0]],a:[[1,104,-132],[1,112,-138]],f:[38,42]},{one:{kr:{a:'none'}},x:[sm(34,[.10,.09,.10],.6),{f:(t,L,s)=>F.fortLive(s.T+t,{k:.7+.3*Math.sin(t*21),c:0})}],ev:[[0,'rumble',{d:4,g:.6}],[.6,'boom',{z:3,far:1}],[1.9,'boom',{z:3,far:1}],[0,'ship',{t1:99}]]});
});
/* ---------- 5-6 부르길래, 왔다 ---------- */
F.scene('5f','C',{m:'storm',st:2,kr:'void',mus:'reunion',amb:'ruin',t0:300,hand:.07,pre:.6,post:.8,side:1,axis:['kr','nova'],xa:[FT(),X.aura('kr',.7),fogR()]},$=>{
  $.at('kr',0,-4.4,0,{g:0,a:'stand'}).at('nova',.5,2.6,0,{g:0,look:'kr'}).at('med',-1.6,3.4,0,{g:0,look:'kr'}).at('spec',2.4,3.4,0,{g:1,look:'kr'}).at('bast',-3.0,3.0,0,{g:1,look:'kr'});
  $.s(3.6,{c:[[1.9,1.35,-7.4],[1.7,1.35,-7.0]],a:[[0,1.6,-3.6],[.1,1.55,-2.6]],f:[38,35]},{one:{kr:{yaw:0}}});
  $.s(3.0,['mcu','nova',{a:-20}],{mv:{nova:{x:.35,z:.4,c:'Walk'}}});
  $.at('kr',0,-4.4,0,{g:0,a:'stand'}).at('nova',.35,.4,0,{g:0,look:'kr'});
  $.s(2.6,['cu','kr',{a:150,f:33}],{one:{med:{a:'none'},bast:{a:'none'},spec:{a:'none'},kr:{yaw:0}}});
  $.say('E34',['cu','nova',{a:18}],{pre:.7,post:.8,x:[X.tear('nova',0)]});
  $.s(2.0,{c:[[-3.9,1.3,-2.0],[-3.7,1.3,-2.0]],a:[[.1,1.3,-2.3],[.1,1.3,-2.3]],f:[38,36]},{one:{kr:{yaw:0}},mv:{nova:{x:.15,z:-2.3,c:'Jog',t1:1.6}},x:[{f:(t,L,s)=>{const y=180*ss(.3,1.5,t);act(A.kr,0,[[0,'stand'],[9,'stand']],[0,0,-4.4],y,{});}}]});
  $.set('kr',{yaw:180,look:'nova'}).at('nova',.1,-2.7,0,{g:0,look:'kr'});
  $.say('E35',['cu','kr',{a:-18,f2:25}],{pre:1.0,post:1.2});
  // 안김
  const hug={f:(t,L,s)=>{const k=ss(.2,1.2,t);const c=A.kr.pos('Chest');A.nova.g.updateMatrixWorld(true);const q=v=>{const z=A.nova.g.worldToLocal(new T3.Vector3(...v));return [z.x,z.y,z.z];};const l=q([c.x-.30,c.y-.05,c.z+.10]),r=q([c.x+.30,c.y+.05,c.z+.10]);A.nova.hand('L',{p:F.mix([-.25,1.0,-.2],l,k),e:[-1,.2,.2],f:[.3,.1,-1],t:[.6,.7,0],c:30});A.nova.hand('R',{p:F.mix([.25,1.0,-.2],r,k),e:[1,.2,.2],f:[-.3,.1,-1],t:[-.6,.7,0],c:30});const h=ss(1.0,2.2,t);A.kr.hand('R',{p:[lerp(.34,.16,h),lerp(.94,1.16,h),lerp(-.04,-.52,h)],e:[1,-.2,.3],f:[-.7,.1,-.7],t:[0,1,0],c:22});}};
  $.s(4.8,{c:[[2.5,1.45,-3.0],[2.1,1.5,-3.1]],a:[[.05,1.45,-3.7],[.05,1.5,-3.7]],f:[36,31]},{set:{nova:{z:-3.72,hd:[-14,18,0]}},x:[hug,X.tear('nova',0)],ev:[[.6,'metal',{g:.12}],[1.4,'heart',{}]]});
  $.s(2.6,{c:[[-.2,1.5,.6],[-.3,1.5,.5]],a:[[-.3,1.45,3.4],[-.2,1.45,3.4]],f:[44,42]},{one:{kr:{a:'none'},nova:{a:'none'},spec:{look:'bast',x:1.0},bast:{x:-2.4,look:'spec'},med:{x:-.8}},x:[X.tear('med',0)]});
});
/* ---------- 5-7 형과 동생 ---------- */
F.scene('5g','C',{m:'storm',st:2,kr:'void',mus:'brother',amb:'battle',t0:330,hand:.16,pre:.35,post:.5,side:1,axis:['kr','mec'],xa:[FT(),X.aura('kr',1)]},$=>{
  const ris=(T,o)=>({f:(t,L,s)=>F.rise(t+T,Object.assign({p:[0,0,-6],r:13,h:2.6,n:120},o||{}))});
  // 매캅이 달려듦
  $.at('kr',0,-4.0,180,{g:0,a:'stand',look:null}).at('nova',.3,-1.7,0,{g:0,look:'kr'}).at('mec',1.2,-16,180,{g:0});
  const T=1.15;$.s(2.8,{c:[[5.6,1.3,-2.4],[5.0,1.4,-2.8]],a:[[.1,1.5,-5.4],[.1,1.5,-4.8]],f:[44,40]},{tw:t=>t<T?t:t<T+.9?T+(t-T)*.25:T+.225+(t-T-.9),x:[{pre:s=>{s.skip=Object.assign(s.skip||{},{mec:1,kr:1});},f:(t,L,s)=>{const e=Math.pow(sat(t/T),1.2),p=[lerp(2.0,.1,e),lerp(5.5,.02,e),lerp(-26,-5.95,e)];act(A.mec,t,[[0,'superP'],[T-.12,'superP'],[T,'punch','in3'],[9,'punch']],p,180,{tilt:[t<T-.05?-62:-5,0,0]});s.P.mec={x:p[0],y:p[1],z:p[2],yaw:180};for(const f of['L','R'])if(t<T){const q=A.mec.pos('Foot'+f);F.jet([q.x,q.y,q.z],[0,.4,-1],1,s.T+t,{l:2.4,w:.28,c:[12,3.2,1]});}const y=lerp(180,0,ss(T-.5,T-.08,t));act(A.kr,t,[[0,'stand'],[T-.3,'stand'],[T-.03,'catch','in3'],[9,'catch']],[0,0,-4.15],y,{});s.P.kr={x:0,y:0,z:-4.15,yaw:0};const u=t-T;if(u>0){clash([.05,1.85,-4.95],u,31,{k:3,dir:[0,.4,.1],c:[7,2.6,13]});F.put(4,[.05,1.8,-4.95],.5+u*24,[6,2,15],.8*Math.max(0,1-u/.5),{f:.1});F.dustRing([0,.02,-4.6],u,8,33,{n:40});}}}],ev:[[0,'whooshfly',{}],[T,'clash',{k:3.2}],[T,'void',{}]],sh:[[T,1.6,3]]});
  $.off('nova').at('kr',0,-4.15,0,{g:0,k:[[0,'catch'],[9,'catch']]}).at('mec',.05,-5.95,180,{g:0,k:[[0,'punch'],[9,'punch']]});
  $.s(1.8,['cu','mec',{a:30,f:32}],{b:(t,L,s)=>{s.st.mec.free=.6*(.5+.5*Math.sin(t*19));},x:[X.spark('mec','Head',{c:.25,col:[14,3,1]})],ev:[[.2,'glitch',{}],[1.1,'glitch',{}]]});
  // 막기만 함
  const sk=()=>[X.aura('kr',.4)];F.duels($,{n:1,p:[0,0,-5],yaw:0,sd:31,cs:2,sets:[[['jab','b'],['hook','b',{kb:.3}],['catch','b']]]});
  F.duels($,{n:1,p:[-.6,0,-5.6],yaw:24,sd:33,cs:5,sets:[[['punch','b',{kb:.3}],['clash','b'],['catch','b']]]});
  $.at('nova',2.6,1.2,0,{g:1,look:[0,1.9,-5]}).off('kr','mec');
  $.say('X10',['mcu','nova',{a:-20}],{pre:.3,post:.5,by:{X10:'nova'},ev:[[.3,'clash',{k:1.6}],[1.2,'clash',{k:1.8}]]});$.off('nova');
  F.duels($,{n:1,p:[.4,0,-6],yaw:-30,sd:37,cs:1,slow:[0],sets:[[['slam','b'],['catch','b']]]});
  $.at('kr',0,-4.55,0,{g:0,k:[[0,'catch'],[.6,'catch'],[1.6,'hold','io'],[99,'hold']]}).at('mec',0,-5.65,180,{g:0,k:[[0,'guard'],[.6,'guard'],[1.6,'stand','io'],[99,'stand']],hd:[12,0,0]});
  // 머리를 감쌈
  const hd={f:(t,L,s)=>{const k=ss(.7,1.8,t),h=A.mec.pos('Head');A.kr.g.updateMatrixWorld(true);const q=x=>{const v=A.kr.g.worldToLocal(new T3.Vector3(h.x+x,h.y+.05,h.z+.14));return [v.x,v.y,v.z];};A.kr.hand('L',{p:F.mix([-.2,1.3,-.5],q(-.20),k),e:[-1,-.4,.1],f:[.2,.3,-1],t:[.9,.3,0],c:16});A.kr.hand('R',{p:F.mix([.2,1.3,-.5],q(.20),k),e:[1,-.4,.1],f:[-.2,.3,-1],t:[-.9,.3,0],c:16});}};
  $.say('E30',{c:[[-2.4,1.75,-4.6],[-2.1,1.8,-4.7]],a:[[0,1.9,-5.0],[0,1.92,-5.0]],f:[36,31]},{pre:1.6,post:1.1,x:[hd],b:(t,L,s)=>{s.st.mec.free=.9*ss(1.2,2.6,t);}});
  $.s(3.0,{c:[[.95,2.05,-3.75],[.85,2.08,-3.95]],a:[[0,2.10,-5.6],[0,2.10,-5.6]],f:[32,28]},{one:{kr:{k:[[0,'hold'],[9,'hold']]},mec:{k:[[0,'stand'],[9,'stand']]}},x:[{f:(t,L,s)=>hd.f(9,L,s)}],b:(t,L,s)=>{s.st.mec.free=1-.9*ss(2.1,2.3,t);},ev:[[2.1,'glitch',{}]]});
  $.say('E43',{c:[[-2.4,1.6,4],[-2.3,1.7,3]],a:[[12,108,-140],[12,114,-146]],f:[40,34]},{pre:.3,post:.5,one:{kr:{a:'none',k:null},mec:{a:'none',k:null}},ev:[[0,'ship',{t1:99}]],x:[{f:(t,L,s)=>{const k=ss(1.2,2.6,t),a=[14,128,-190];F.beam(a,[0,3,-6],2.2*k,[13,3.2,1.0],.35*k);}}]});
  // 끌려 올라감
  const PU=(t,T0)=>{const e=Math.pow(sat((t-T0)/3.2),2.0);return [lerp(0,7,e),lerp(.1,34,e),lerp(-5.65,-52,e)];};
  const pull=(T0,gk)=>({pre:s=>{s.skip=Object.assign(s.skip||{},{mec:1});},f:(t,L,s)=>{const p=PU(t,T0),h=[14,128,-190];act(A.mec,t,[[0,'hitG'],[T0+.3,'hang','io'],[9,'hang']],p,180,{tilt:[10*Math.sin(t*3),0,6*Math.sin(t*2)]});A.mec.hand('R',{p:[.20,1.30,-.72],e:[1,-.4,.2],f:[0,-.1,-1],t:[-.4,.9,0],c:12});s.P.mec={x:p[0],y:p[1],z:p[2],yaw:180};const c=A.mec.pos('Chest');gk=gk||1;F.beam(h,[c.x,c.y,c.z-.4*(1-gk)],1.8*gk,[13,3.2,1.0],.34*gk);F.put(0,[c.x,c.y,c.z],4.2*gk,[13,3,1],.5*gk);F.lamp([c.x,c.y,c.z+1.5],[1,.35,.15],26*gk,10);F.motes([c.x,c.y,c.z],[1.6,2],s.T+t,40,7,.5);}});
  $.at('kr',0,-4.1,0,{g:0,k:[[0,'hold'],[.5,'hold'],[1.1,'reach','io'],[99,'reach']]}).at('mec',0,-5.65,180,{g:0});
  $.s(3.4,{c:[[3.4,.9,-1.6],[3.0,1.0,-2.0]],a:[[0,1.9,-5.4],[1.4,7.5,-11]],f:[44,46]},{b:(t,L,s)=>{s.st.mec.free=.9*(1-ss(1.6,2.6,t));},x:[pull(.35),{f:(t,L,s)=>{A.kr.look([PU(t,.35)[0],PU(t,.35)[1]+1.6,PU(t,.35)[2]],.9);}}],ev:[[.3,'powerup',{g:.5,d:1}],[.5,'ship',{t1:99}]]});
  $.s(2.2,(t,L,s)=>{const p=s.P.mec,h=A.mec.pos('Head');L.cam=[h.x-.9,h.y-.25,h.z+1.5];L.at=[h.x,h.y+.02,h.z];L.fov=36;},{b:(t,L,s)=>{s.st.mec.free=.6*(1-ss(.8,1.8,t));},x:[pull(-1.2,.30)],one:{kr:{a:'none',k:null}}});
  $.off('mec').set('kr',{k:null,a:'stand',look:[13,110,-170],yaw:-8});
  $.say('E44',['cu','kr',{a:-20,f2:24}],{pre:1.0,post:1.0});
  $.at('nova',1.5,-2.6,0,{g:1,look:[13,110,-170]}).at('bast',-1.9,-2.3,0,{g:1,look:[13,110,-170]}).at('spec',3.0,-1.8,0,{g:1,look:[13,110,-170]}).at('med',-3.3,-1.7,0,{g:0,look:[13,110,-170]});
  $.s(4.4,{c:[[-.3,1.0,3.4],[-.2,.8,4.6]],a:[[1.0,5.6,-12],[1.5,8.5,-16]],f:[50,50]},{x:[ris(4)],ev:[[0,'ship',{t1:99}],[1.0,'heart',{}]]});
});
})();
