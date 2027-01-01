/* 7부 희생 */
'use strict';
(function(){const X=F.X,{E,lerp,ss,S,sat,N,act,clash}=F.hp,A=F.hp.A,fv=F.fv,Y=F.yawTo,add=F.vadd,D=Math.PI/180,T3=THREE,W=F.who;
const KF=(f,d)=>Array.from({length:Math.ceil(d*12)+3},(_,i)=>[i/12,f(i/12)]);const RED=[13,3,1],VIO=[4.2,.8,13];const fort=F.fortZ;
const jet1=(k,l)=>({f:(t,L,s)=>{const a=W(k);if(!a||!a.g.visible)return;for(const f of['L','R']){const e=a.pos('Foot'+f),b=a.pos('LowerLeg'+f);F.jet([e.x,e.y,e.z],F.vnrm([e.x-b.x,e.y-b.y,e.z-b.z]),1,s.T+t,{l:l||1.7,w:.22,c:k==='kr'?[3.2,.5,11]:[12,3.2,1]});}}});
/* 품에 안은 폭탄 심 */
F.core=(p,q,k,T,o)=>{o=o||{};const g=F.prop('core',()=>{const G=new T3.Group(),dk=new T3.MeshStandardMaterial({color:new T3.Color(.012,.014,.018),roughness:.5,metalness:.8}),pl=new T3.MeshStandardMaterial({color:new T3.Color(.22,.24,.27),roughness:.45,metalness:.9}),cy=(m,a,b,h,y)=>{const z=new T3.Mesh(new T3.CylinderGeometry(a,b,h,28),m);z.position.y=y;z.castShadow=true;G.add(z);};G.userData.c=new T3.MeshBasicMaterial({color:new T3.Color(1,1,1)});cy(G.userData.c,.235,.235,.72,0);for(const s of[-1,1]){cy(pl,.30,.30,.12,s*.40);cy(dk,.24,.27,.10,s*.50);}for(let i=0;i<3;i++)cy(dk,.265,.265,.05,(i-1)*.20);for(let i=0;i<6;i++){const a=i/6*6.283,z=new T3.Mesh(new T3.BoxGeometry(.045,.74,.045),pl);z.position.set(Math.cos(a)*.275,0,Math.sin(a)*.275);z.rotation.y=-a;z.castShadow=true;G.add(z);}G.traverse(x=>{x.frustumCulled=false;});return G;});g.position.set(...p);if(q)g.quaternion.copy(q);g.scale.setScalar(o.s||1);const c=(.72+.28*Math.sin(T*(o.w||7)))*k;g.userData.c.color.setRGB(12*c,2.6*c,.8*c);g.updateMatrixWorld(true);F.put(0,p,1.5*(o.s||1),[12,2.8,.9],.34*c);F.lamp([p[0],p[1]+.2,p[2]],[1,.42,.2],7*c,5);return g;};
// KR 이 가슴에 안고 있음 (자세를 잡은 뒤에 부름)
const HUG=(o)=>({f:(t,L,s)=>{o=o||{};const a=A.kr;if(!a.g.visible&&!o.force)return;const P=s.P.kr||{yaw:0},c=a.pos('Chest');a.g.updateMatrixWorld(true);const m=new T3.Vector3(0,0,-1).transformDirection(a.g.matrixWorld),p=[c.x+m.x*.33,c.y-.36+m.y*.33,c.z+m.z*.33],cs=.62;const q=new T3.Quaternion().setFromRotationMatrix(a.g.matrixWorld).multiply(new T3.Quaternion().setFromEuler(new T3.Euler(0,0,.22)));const l=v=>{const z=a.g.worldToLocal(new T3.Vector3(...v));return [z.x,z.y,z.z];},r=new T3.Vector3(1,0,0).transformDirection(a.g.matrixWorld),k=o.r0?1-ss(o.r0,o.r0+.5,t):1;
  const Lp=l([p[0]-r.x*.17+m.x*.10,p[1]-.13,p[2]-r.z*.17+m.z*.10]),Rp=l([p[0]+r.x*.17+m.x*.10,p[1]+.10,p[2]+r.z*.17+m.z*.10]);if(!o.noL)a.hand('L',{p:Lp,e:[-1,-.5,.3],f:[.9,.15,-.3],t:[0,1,0],c:26});if(!o.noR)a.hand('R',{p:Rp,e:[1,-.4,.3],f:[-.9,.1,-.3],t:[0,1,0],c:26});F.core(p,q,o.k||1,s.T+t,Object.assign({s:cs},o));if(o.tm!=null){const u=typeof o.tm==='function'?o.tm(t):o.tm-t,v=L.cam;F.holo2('time',[p[0]+m.x*.45,p[1]+.02,p[2]+m.z*.45],Math.atan2(v[0]-p[0],v[2]-p[2])/D,1,s.T+t,{s:.40,u,c:'255,84,48',b:3});}}});
const AU=(z)=>X.aura('kr',z);
const DW=(sd,o)=>({f:(t,L,s)=>{const T=s.T+t,c=(o&&o.c)||2.2;for(let n=Math.floor(T/c)-2;n<=Math.floor(T/c);n++){const t0=n*c+S(n,sd)*c*.7,u=T-t0;if(u<0||u>3)continue;const p=[(S(n,sd+1)-.5)*40,.4,-50+S(n,sd+3)*70];if(Math.hypot(p[0]-L.cam[0],p[2]-L.cam[2])<11)continue;F.boom(p,u,1.5+S(n,sd+4)*1.6,n*13+sd,{dust:0,li:10});}}});
/* ---------- 7-1 내가, 안고 올라간다 ---------- */
F.scene('7a','C',{m:'skyw',fort:1,cy:-100,cv:380,kr:'void',mus:'heavy',amb:'fort',rv:'out',t0:190,hand:.08,pre:.7,post:.8,side:1,xa:[fort({k:.5,c:0,nc:1}),DW(41,{c:3}),AU(.5),{f:(t,L,s)=>{F.bomb(.75+.25*Math.sin((s.T+t)*7));}},X.smoke([12,1,24],5,{n:9,T:7,a:.4,wx:1.1,seed:6}),X.fire([12,.1,24],2.4,{sm:0})]},$=>{
  const B0=[0,1.9,32];$.at('med',.1,29.2,180,{g:0,look:[0,1.3,30.4]}).at('nova',-1.9,28.2,180,{g:1,look:B0}).at('cmd',3.4,26.4,180,{g:0,look:B0}).at('kr',1.5,25.6,180,{g:0,a:'stand',look:B0}).at('mec',4.9,25.4,180,{g:0,a:'stand',free:1,look:B0}).at('bast',-3.6,26.0,180,{g:1,look:B0}).at('spec',-4.9,27.2,180,{g:1,look:B0});
  $.say('G01',{c:[[-1.5,1.45,30.7],[-1.35,1.45,30.5]],a:[[.1,1.42,29.2],[.1,1.42,29.2]],f:[36,30]},{pre:1.0,post:1.3,set:{med:{lks:[[0,[0,1.2,30.4]],[1.0,[-1.9,1.5,28.2]]],look:null}},one:{nova:{a:'none'}}});
  $.say('G29',['mcu','spec',{a:-24}],{pre:.25,post:.4,one:{spec:{look:'med'}}});
  $.s(2.6,['cu','med',{a:22}],{one:{med:{lks:null,look:[0,.9,30.6]}},x:[X.tear('med',.5)],b:(t,L,s)=>{s.st.med.hd=[4,8*Math.sin(t*3.6)*ss(.3,.7,t)*(1-ss(1.9,2.3,t)),0];}});
  $.s(3.6,{c:[[-6.5,5.2,21.5],[-5.6,4.6,22.4]],a:[[0,1.5,30],[0,1.5,30]],f:[46,42]},{x:[F.bombT(128)],ev:[[.5,'beep',{}],[1.5,'beep',{}],[2.5,'beep',{}]]});
  $.s(2.8,['cu','kr',{a:-20}],{one:{kr:{lks:[[0,B0],[1.3,[0,24,10]]],look:null}}});
  $.say('G02',['ms','kr',{a:24,f:33}],{pre:.7,post:.8,mv:{kr:{x:.9,z:27.4,c:'Walk',t1:1.6}}});
  $.say('G03',['cu','nova',{a:-22}],{pre:.7,post:.8,set:{nova:{look:'kr'}}});
  $.say('G04',['cu','kr',{a:20,f2:26}],{pre:.9,post:1.1,set:{kr:{look:'nova',yaw:110}}});
  $.say('G05',['cu','nova',{a:20,f2:25}],{pre:.05,post:.6,mvc:'fast',set:{nova:{yaw:-80,g:0}}});
  $.say('G06',['ms','mec',{a:-24,f:35}],{pre:.5,post:.9,set:{mec:{look:'kr',yaw:120}},mv:{mec:{x:3.1,z:26.6,c:'Walk',t1:1.5}}});
  const sh={f:(t)=>{const k=ss(.2,1.1,t),c=A.mec.pos('UpperArmR');A.kr.g.updateMatrixWorld(true);const q=A.kr.g.worldToLocal(new T3.Vector3(c.x,c.y+.14,c.z));A.kr.hand('R',{p:[lerp(.34,q.x,k),lerp(.94,q.y,k),lerp(-.04,q.z,k)],e:[1,-.3,.2],f:[0,-.2,-1],t:[-1,.1,0],c:22});}};
  $.at('kr',1.75,27.2,Y(1.75,27.2,3.1,26.6),{g:0,a:'stand',look:'mec'}).set('mec',{yaw:Y(3.1,26.6,1.75,27.2)});
  $.say('G07',{c:[[1.6,1.9,23.6],[1.8,1.9,24.0]],a:[[2.4,1.75,26.9],[2.4,1.75,26.9]],f:[38,33]},{pre:1.2,post:1.3,one:{cmd:{a:'none'}},x:[sh],ev:[[1.0,'metal',{g:.2}]]});
  $.s(2.6,['cu','mec',{a:-18,f2:26}],{b:(t,L,s)=>{s.st.mec.hd=[lerp(0,16,ss(.6,1.8,t)),0,0];}});
  // 요새가 기울어 떨어짐
  const TL=.7;$.s(3.2,{c:[[-3.4,1.5,22.4],[-3.2,1.5,22.8]],a:[[.2,1.4,28],[.2,1.4,28]],f:[46,44]},{ln:[['Z04',1.1]],x:[{f:(t,L,s)=>{L.at=[L.at[0]+1.2*ss(TL,TL+.5,t),L.at[1]-.5*ss(TL,TL+.6,t),L.at[2]];}}],set:{bast:{a:'idle'}},ev:[[TL,'crash',{g:1}],[TL,'metal',{g:1}],[TL+.1,'rumble',{d:3,g:1}],[1.0,'alarm',{}],[2.2,'alarm',{}]],sh:[[TL,2.6,1.1]],hand:.2});
  $.off('med','nova','cmd','kr','mec','bast','spec');
  $.s(3.4,{c:[[-130,30,-120],[-116,18,-112]],a:[[0,-4,0],[0,-26,0]],f:[44,42]},{x:[fort(t=>({k:.35+.3*Math.sin(t*31),c:0,nc:1,p:-4-6*t/3.4,r:5+7*t/3.4,at:[0,-26*Math.pow(t/3.4,1.6),0]})),{f:(t,L,s)=>{F.props.bomb&&(F.props.bomb.visible=false);}},X.smoke([0,-6,-58],16,{n:14,T:6,a:.6,wx:1.3}),X.boom([-26,-8,-28],.5,10,{dust:0}),X.boom([30,-10,30],1.5,11,{dust:0})],ev:[[0,'rumble',{d:4,g:1}],[.5,'boom',{z:3}],[1.5,'boom',{z:3}]]});
});
/* ---------- 7-2 요새를 밀어 올림 ---------- */
F.scene('7b','C',{m:'ruin',st:2,kr:'void',mus:'push',amb:'city',t0:20,hand:.16,pre:.35,post:.5,side:1,xa:[{f:(t,L,s)=>{if(s.C.o.m==='ruin'&&!s.o.m)Object.assign(L,{fogD:.0028,dens:.006});}}]},$=>{
  const FU=(f)=>({f:(t,L,s)=>{const o=f(t);F.fortAt(o.at,o.y||184,o.p||0,o.r||0,o.sc||1.0);F.fortCan.visible=false;F.fortLive(s.T+t,{k:o.k==null?.4:o.k,c:0});const q=F.fort;for(let i=0;i<22;i++){const u=((s.T+t)*.16+i/22)%1,w=[(S(i,3)-.5)*36,2+u*46,-56+S(i,4)*100],v=q.localToWorld(new T3.Vector3(...w));F.put(i%2?2:6,[v.x+u*18,v.y,v.z],12+u*36,[.10,.09,.09],.5*(1-u)*ss(0,.1,u),{f:(i*9+t*9)%63,r:i});}for(let i=0;i<4;i++){const v=q.localToWorld(new T3.Vector3((S(i,5)-.5)*34,1,-52+i*30));F.put(i%2?14:15,[v.x,v.y+4,v.z],12,[1,1,1],.95,{d:[.1,1,0],l:20,f:t*24+i*11});}}});
  $.s(3.8,{c:[[-2.8,1.6,6],[-2.6,1.6,5.2]],a:[[0,70,-95],[0,62,-95]],f:[56,54]},{x:[FU(t=>({at:[-2,lerp(122,84,Math.pow(t/3.8,1.3)),-118],p:-7,r:lerp(6,11,t/3.8),k:.3+.25*Math.sin(t*29)}))],ev:[[0,'rumble',{d:5,g:1}],[0,'ship',{t1:99}],[1.0,'boom',{z:2.5,far:1}],[2.6,'boom',{z:2.5,far:1}]]});
  ['c0','c1','c2','c4','c5'].forEach((k,i)=>$.at(k,-3.8+i*1.8,1.8+(i%2)*1.2,0,{lks:[[0,[0,2,-8]],[.3+i*.1,[0,70,-80]]]}));
  $.s(2.6,{c:[[.4,.9,-3.8],[.2,.95,-3.3]],a:[[-.2,1.45,2.2],[-.2,1.5,2.2]],f:[40,37]},{L:t=>({ex:lerp(1.16,.62,ss(.3,2.2,t))}),ev:[[0,'rumble',{d:3,g:1}]]});
  ['c0','c1','c2','c4','c5'].forEach(k=>$.off(k));
  // 배 밑에서 떠받침
  const PU=(ks)=>({pre:s=>{s.skip=Object.assign(s.skip||{},{kr:1,mec:1});['kr','mec'].forEach(k=>{if(!s.st[k])s.st[k]={x:0,z:0,y:0,yaw:0,a:'idle',g:0};});s.st.mec.free=1;},f:(t,L,s)=>{const T=s.T+t,j=Math.sin(T*47)*.03;act(A.kr,0,[[0,'lift2'],[9,'lift2']],[-3.2+j,-26.45,4],180,{tilt:[0,0,Math.sin(T*3)*1.4]});act(A.mec,0,[[0,'lift2'],[9,'lift2']],[2.6-j,-26.75,4.6],180,{tilt:[0,0,Math.sin(T*3+1)*1.4]});s.P.kr={x:-3.2,y:-26.45,z:4,yaw:180};s.P.mec={x:2.6,y:-26.75,z:4.6,yaw:180};for(const k of['kr','mec'])for(const h of['WristL','WristR']){const w=W(k).pos(h);F.sparks([w.x,w.y,w.z],(T*9|0)*5+(h==='WristL'?1:3)+(k==='kr'?7:0),[0,-.7,.3],(T*9)%1/9,{n:12,sp:6,life:.5,w:.016});}}});
  const SKY={m:'skyw',cy:-160,cv:500};const FR=(k)=>fort(t=>({k:.5+.1*Math.sin(t*25),c:0,nc:1}));
  $.s(1.7,{c:[[30,3.5,-8],[30,3.2,-7]],a:[[20,1.2,0],[30,-8,2]],f:[46,50]},Object.assign({x:[FR(),X.fly('kr',[[0,[14,.1,-1]],[.35,[20,.3,-.6]],[1.6,[38,-34,3],'in']],{yaw:-90,keys:[[0,'dash'],[.3,'dash'],[.6,'superP','out'],[9,'superP']],tilt:[[0,-20],[.35,-40],[.7,-150]],jl:2}),X.fly('mec',[[0,[12,.1,2]],[.5,[20,.3,2.2]],[1.7,[36,-32,5],'in']],{yaw:-90,keys:[[0,'dash'],[.45,'dash'],[.75,'superP','out'],[9,'superP']],tilt:[[0,-20],[.5,-40],[.85,-150]],jl:2})],ev:[[.3,'whooshfly',{}],[.5,'whooshfly',{}]]},SKY));
  $.s(4.2,{c:[[12,-31,16],[9.5,-29.5,14]],a:[[0,-25,4],[0,-25,4]],f:[48,44]},Object.assign({x:[FR(),PU(),jet1('kr',4.6),jet1('mec',4.8),AU(1)],ev:[[.1,'clash',{k:2.6}],[.1,'metal',{g:1}],[0,'quake',{t1:99}],[.3,'powerup',{g:.5,d:2}]],sh:[[.1,1.4,1.4]],hand:.4},SKY));
  $.say('X15',(t,L,s)=>{const h=A.mec.pos('Head');L.cam=[h.x+1.7,h.y-.35,h.z+1.5];L.at=[h.x,h.y+.15,h.z];L.fov=37;},Object.assign({pre:.2,post:.2,x:[FR(),PU(),jet1('kr',4.6),jet1('mec',4.8)],hand:.5},SKY));
  $.say('X17',(t,L,s)=>{const h=A.kr.pos('Head');L.cam=[h.x-1.5,h.y-.35,h.z+1.4];L.at=[h.x,h.y+.15,h.z];L.fov=36;},Object.assign({pre:.15,post:.3,b:(t,L,s)=>{s.st.kr.pw=1+1.2*ss(.1,.8,t);},x:[FR(),PU(),jet1('kr',5.5),jet1('mec',4.8),AU(1.3)],hand:.5},SKY));
  const lo=t=>t<2.0?lerp(62,45,E.out(t/2.0)):lerp(45,96,Math.pow(sat((t-2.3)/3.2),2));
  $.s(5.6,{c:[[-5.2,1.6,15],[-5.0,1.8,13.6]],a:[[0,34,-40],[0,48,-46]],f:[62,58]},{x:[FU(t=>({at:[0,lo(t),-74],p:lerp(-7,2,ss(1.4,4,t)),r:lerp(11,1,ss(1.2,4,t)),k:.3+.6*ss(2,4,t)})),{f:(t,L,s)=>{const y=lo(t)-26;F.put(0,[-3.2,y,-70],13,[4,.8,12],.8);F.put(5,[-3.2,y,-70],5,[8,3,15],1,{f:t*30});F.put(0,[3.0,y,-69],13,[12,3.6,1],.8);F.put(5,[3.0,y,-69],5,[15,8,3],1,{f:t*30+9});for(const x of[-3.2,3.0])F.beam([x,y-1,-70],[x,y-16,-70],1.3,x<0?[3.4,.7,11]:[12,3.2,1],.8);}}],ev:[[0,'rumble',{d:3,g:1}],[1.2,'glass',{g:1}],[1.6,'glass',{g:.8}],[0,'quake',{t1:3}],[2.4,'powerup',{g:.6,d:2}],[2.4,'ship',{t1:99}]],sh:[[0,.9,.6]]});
  $.s(5.0,{c:[[-150,-34,-150],[-128,-20,-140]],a:[[0,-60,0],[0,6,0]],f:[42,38]},{m:'dawn',cy:-96,cv:300,x:[fort(t=>({k:.7,c:0,nc:1,at:[0,lerp(-96,4,E.out(sat(t/4.4))),0],p:2,r:1})),X.smoke([0,0,-58],14,{n:12,T:6,a:.45,wx:1.3}),F.puffs(40,[110,20,110],{v:[0,-4,40],z:44,at:[0,-64,0],a:.5,c:[1.02,.80,.70]})],ev:[[0,'ship',{t1:99}]]});
});
/* ---------- 7-3 작별 ---------- */
F.scene('7c','C',{m:'dawn',fort:1,cy:-150,cv:160,kr:'void',mus:'farewell',amb:'fort',rv:'out',t0:300,hand:.045,pre:1.0,post:1.1,side:1,xa:[fort({k:.6,c:0,nc:1}),AU(.45),X.smoke([10,1,-50],4,{n:8,T:8,a:.28,wx:1})]},$=>{
  const KZ=-33;$.at('nova',-.7,-28.6,0,{g:0,look:'kr'}).at('med',1.5,-28.0,0,{g:0,look:'kr'}).at('spec',-2.9,-27.8,0,{g:0,look:'kr'}).at('bast',3.3,-27.2,0,{g:1,look:'kr'}).at('mec',-4.9,-26.6,0,{g:0,a:'stand',free:1,look:'kr'}).at('cmd',5.3,-25.2,0,{g:0,look:'kr'}).at('kr',.2,-19.5,0,{g:0,a:'hold'});
  $.s(5.4,{c:[[4.6,1.3,-37.5],[3.8,1.5,-37.0]],a:[[.2,1.5,-27],[.1,1.6,-31]],f:[38,35]},{mv:{kr:{x:.2,z:KZ,c:'Walk',t1:5.2}},one:{nova:{x:-1.9},med:{x:2.2}},x:[HUG({tm:70})],ev:[[.5,'beep',{}],[1.5,'beep',{}],[2.5,'beep',{}],[3.5,'beep',{}],[4.5,'beep',{}]]});
  $.at('kr',.2,KZ,180,{g:0,a:'hold',look:'nova'});
  $.say('Z06',{c:[[.95,1.35,-31.3],[.85,1.4,-31.45]],a:[[.18,1.42,-32.7],[.18,1.45,-32.7]],f:[38,33]},{pre:.5,post:.9,x:[HUG({tm:61})],ev:[[.4,'beep',{}],[2.4,'beep',{}]]});
  // 스펙터
  $.say('G08',['cu','spec',{a:-22}],{pre:1.1,post:.9});
  $.say('G09',['cu','kr',{a:20}],{pre:.9,post:1.0,one:{kr:{look:'spec'}},x:[HUG()]});
  $.s(2.8,['cu','spec',{a:18,f2:26}],{x:[X.tear('spec',.6)],b:(t,L,s)=>{s.st.spec.hd=[lerp(0,14,ss(1.2,2.0,t)),0,0];}});
  // 바스티온: 경례
  const sal={f:(t)=>{const k=ss(.3,1.0,t);A.bast.hand('R',{p:[lerp(.25,.19,k),lerp(.9,1.60,k),lerp(-.1,-.20,k)],e:[1,-.1,.1],f:[-.75,.35,-.35],t:[-.2,-.6,-.8],c:4});}};
  $.set('bast',{g:0});$.say('G10',['mcu','bast',{a:-24}],{pre:1.1,post:1.0,x:[sal]});
  $.say('G11',['mcu','kr',{a:-22}],{pre:.8,post:.9,one:{kr:{look:'bast'}},x:[HUG()]});
  // 메딕
  $.say('G12',['cu','med',{a:24}],{pre:.9,post:.8,x:[X.tear('med',0)]});
  $.say('G13',['cu','kr',{a:-20}],{pre:.9,post:1.0,one:{kr:{look:'med'}},x:[HUG()]});
  $.say('G30',['cu','med',{a:-20,f2:25}],{pre:.8,post:1.2,x:[X.tear('med',0)]});
  $.say('G35',['cu','kr',{a:22}],{pre:1.0,post:1.1,one:{kr:{look:'med'}},x:[HUG()]});
  // 매캅
  const fst={f:(t)=>{const k=ss(.4,1.2,t);A.mec.hand('R',{p:[lerp(.34,.10,k),lerp(.94,1.28,k),lerp(-.04,-.34,k)],e:[1,-.4,.2],f:[-.9,.1,-.3],t:[0,.9,.1],c:lerp(50,88,k)});}};
  $.s(3.6,['mcu','mec',{a:-22}],{x:[fst],b:(t,L,s)=>{s.st.mec.hd=[lerp(0,14,ss(1.3,2.2,t)),0,0];},ev:[[1.1,'metal',{g:.3}]]});
  // 노바
  $.s(3.0,{c:[[3.4,1.5,-31.4],[3.0,1.5,-31.2]],a:[[-.2,1.45,-30.6],[-.1,1.5,-31.2]],f:[38,35]},{mv:{nova:{x:0,z:-31.55,c:'Walk',t1:2.6}},one:{med:{a:'none'},bast:{a:'none'},cmd:{a:'none'}},x:[HUG({tm:38})],ev:[[1.0,'beep',{g:.3}],[2.0,'beep',{g:.3}]]});
  $.at('nova',.15,-31.55,0,{g:0,look:'kr'});const no=()=>({med:{a:'none'},bast:{a:'none'},spec:{a:'none'},cmd:{a:'none'},mec:{a:'none'}});
  $.say('G14',{c:[[.95,1.66,-32.75],[.82,1.64,-32.55]],a:[[.15,1.50,-31.55],[.15,1.50,-31.55]],f:[36,31]},{pre:.7,post:.8,x:[X.tear('nova',0),HUG()],ap:5});
  $.say('G15',{c:[[-.62,1.72,-31.25],[-.5,1.74,-31.35]],a:[[.2,1.93,-33],[.2,1.94,-33]],f:[38,32]},{pre:1.2,post:1.3,one:Object.assign(no(),{nova:{a:'none'}}),x:[HUG()]});
  $.say('G16',{c:[[.78,1.60,-32.5],[.68,1.58,-32.38]],a:[[.15,1.50,-31.55],[.15,1.49,-31.55]],f:[32,27]},{pre:.9,post:1.3,x:[X.tear('nova',0),HUG()],ap:5});
  // 다시, 손가락
  const PK=(a)=>({f:(t,L,s)=>{const b=ss(.5,1.7,a==null?t:a),g=ss(1.7,2.4,a==null?t:a);HUG({noR:1}).f(t,L,s);const w=[lerp(-.02,-.06,b),1.20,-32.22];A.kr.g.updateMatrixWorld(true);A.nova.g.updateMatrixWorld(true);const k=A.kr.g.worldToLocal(new T3.Vector3(w[0],w[1],w[2]-.10)),n=A.nova.g.worldToLocal(new T3.Vector3(w[0]-.01,w[1]-.02,w[2]+.10));A.kr.hand('R',{p:[lerp(.34,k.x,b),lerp(.9,k.y,b),lerp(-.1,k.z,b)],e:[1,-.6,.2],f:[-.25,.15,-.9],t:[-.8,.5,0],c:[88,88,88,lerp(14,62,g)]});A.nova.hand('L',{p:[lerp(-.25,n.x,b),lerp(.85,n.y,b),lerp(-.05,n.z,b)],e:[-1,-.6,.2],f:[.25,.15,-.9],t:[.8,.5,0],c:[88,88,88,lerp(10,60,g)]});}});
  $.s(5.0,{c:[[-1.05,1.42,-32.5],[-.78,1.36,-32.36]],a:[[-.04,1.20,-32.22],[-.05,1.20,-32.22]],f:[34,28]},{one:no(),x:[PK()],ap:5,ev:[[2.3,'metal',{g:.08}],[2.3,'chime',{g:.1}],[3.2,'heart',{}]]});
  $.say('G17',{c:[[-.50,1.74,-31.0],[-.40,1.76,-31.15]],a:[[.2,1.90,-33],[.2,1.92,-33]],f:[38,30]},{pre:1.3,post:2.0,one:Object.assign(no(),{nova:{a:'none'}}),x:[PK(9)]});
  // 물러섬
  $.at('kr',.2,KZ,180,{g:0,a:'hold',look:'nova'}).at('nova',.15,-31.3,0,{g:0,look:'kr'});
  $.s(3.4,{c:[[-3.6,1.2,-29.6],[-3.3,1.2,-29.9]],a:[[.1,1.5,-33],[.1,1.5,-34.4]],f:[42,38]},{one:no(),x:[{pre:s=>{s.skip=Object.assign(s.skip||{},{kr:1});},f:(t,L,s)=>{const z=lerp(KZ,-38.5,E.io(sat((t-.3)/2.6)));A.kr.show().pose({p:[.2,0,z],yaw:180,clip:[['Walk',3-(KZ-z)*.82,1]]});s.P.kr={x:.2,y:0,z,yaw:180};}},HUG({tm:24})],ev:[[.5,'step1',{}],[1.2,'step1',{}],[1.9,'step1',{}],[2.6,'step1',{}]]});
  $.at('kr',.2,-38.5,180,{g:0,a:'hold',look:[0,1.5,-30]});
  $.say('G18',['low','kr',{a:-22,f:36}],{pre:.7,post:.6,one:Object.assign(no(),{nova:{a:'none'}}),x:[HUG(),AU(1)],ev:[[.2,'voidl',{t1:99}]]});
  $.say('G19',['cu','kr',{a:18,f2:25}],{pre:.5,post:.6,one:Object.assign(no(),{nova:{a:'none'}}),b:(t,L,s)=>{s.st.kr.pw=1+1.2*ss(.5,2,t);},x:[HUG(),AU(1.2)],ev:[[0,'voidl',{t1:99}],[.6,'charge',{d:1.4}]]});
  const TU=.55;$.s(2.5,{c:[[-3.2,.7,-34.4],[-3.0,.8,-34.8]],a:[[.2,1.6,-38.5],[.2,16,-42]],f:[46,52]},{one:no(),x:[{pre:s=>{s.skip=Object.assign(s.skip||{},{kr:1});},f:(t,L,s)=>{const u=Math.max(0,t-TU),y=30*u*u;act(A.kr,0,[[0,'hold'],[9,'hold']],[.2,y-.15*ss(.1,TU-.1,t)*(1-ss(TU,TU+.1,t)),-38.5],180,{tilt:[-6*ss(0,.3,u),0,0]});s.P.kr={x:.2,y,z:-38.5,yaw:180};if(u>0){F.put(4,[.2,.4,-38.5],.5+u*26,[6,2,15],.9*Math.max(0,1-u/.8),{f:.1});F.dustRing([.2,.02,-38.5],u,9,61,{n:44,T:2.2});F.beam([.2,.1,-38.5],[.2,y,-38.5],.9,[3.4,.7,11],.7*Math.max(0,1-u/1.6));}}},HUG(),jet1('kr',4),AU(1)],ev:[[TU,'launch',{}],[TU,'void',{}],[TU,'boom',{z:2}]],sh:[[TU,1.6,2.2]]});
  // 케이알!
  $.at('nova',.15,-30.5,0,{g:0,look:[.2,60,-60]}).set('kr',{a:'none'});
  const sky=(t0)=>({f:(t,L,s)=>{const u=t+t0,y=16+34*u+10*u*u,p=[.2,y,-38.5-u*2];F.put(0,p,9,[4.6,1,14],.9);F.put(5,p,4,[9,5,16],1,{f:t*30});for(let i=0;i<40;i++){const v=u-i*.045;if(v<-.4)break;const q=[.2+Math.sin(i)*.3,16+34*v+10*v*v,-38.5-v*2];F.put(i%2?2:6,q,2.0+i*.22,[.24,.10,.48],.80*(1-i/40),{f:(i*7+t*12)%63,r:i});}}});
  $.say('G20',{c:[[.9,.9,-25.6],[.7,.8,-29.6]],a:[[.2,3.4,-38],[.2,5.3,-40]],f:[52,56]},{pre:.5,post:1.2,mv:{nova:{x:.15,z:-36.6,c:'Sprint',t1:1.5}},x:[sky(.3)],one:no()});
  $.at('nova',.15,-36.6,0,{g:0,a:'knees',look:[.2,80,-70]});
  $.s(3.4,{c:[[1.5,.9,-39.0],[1.3,.95,-38.7]],a:[[.15,.98,-36.6],[.15,1.0,-36.6]],f:[38,33]},{one:no(),x:[X.tear('nova',0)]});
  $.at('mec',-.9,-34.4,0,{g:0,a:'stand',free:1,look:[.2,120,-90]}).at('med',1.5,-33.6,0,{g:0,look:[.2,120,-90]}).at('spec',-2.9,-33.2,0,{g:0,look:[.2,120,-90]}).at('bast',3.1,-32.8,0,{g:0,look:[.2,120,-90]});$.off('cmd');
  $.s(4.6,{c:[[.3,1.2,-26.4],[.3,1.0,-25.4]],a:[[.2,4.6,-40],[.2,6.6,-42]],f:[50,50]},{x:[sky(2.2)]});
});
/* ---------- 7-4 하늘로, 우주로 ---------- */
F.scene('7d','C',{m:'dawn',cy:-120,cv:60,kr:'void',mus:'farewell',amb:'sky',t0:20,hand:.08,pre:.5,post:.6,side:1,noocc:1,xa:[AU(1)]},$=>{
  const UP=(f,o)=>({pre:s=>{s.skip=Object.assign(s.skip||{},{kr:1});if(!s.st.kr)s.st.kr={x:0,z:0,y:0,yaw:0,a:'idle',g:0};},f:(t,L,s)=>{const p=f(t);act(A.kr,0,[[0,'hold'],[9,'hold']],p,(o&&o.y)||180,{tilt:[(o&&o.t)==null?-8:o.t,0,2*Math.sin(t*2)]});s.P.kr={x:p[0],y:p[1],z:p[2],yaw:(o&&o.y)||180};}});
  const rel=(f,c,a,f0,f1,d)=>(t,L,s)=>{const p=f(t),e=E.io(sat(t/d));L.cam=[0,1,2].map(i=>p[i]+lerp(c[0][i],c[1][i],e));L.at=[0,1,2].map(i=>p[i]+lerp(a[0][i],a[1][i],e));L.fov=lerp(f0,f1,e);};
  const u1=t=>[0,20+70*t+14*t*t,0];
  $.s(4.6,rel(u1,[[5.5,-6,7],[4.5,2.5,6]],[[0,2.5,0],[0,1.6,0]],46,40,4.6),{x:[UP(u1),HUG({tm:17}),jet1('kr',5),F.puffs(44,[40,120,40],{v:[0,-90,0],z:13,at:[0,120,-10],a:.30,c:[1.05,.80,.72]})],ev:[[0,'whooshfly',{}],[0,'wind',{t1:9}],[.5,'beep',{g:.4}],[1.5,'beep',{g:.4}],[2.5,'beep',{g:.4}],[3.5,'beep',{g:.4}]]});
  const u2=t=>[0,900+90*t,0];
  $.s(3.6,rel(u2,[[-1.6,1.9,1.9],[-1.3,2.0,1.6]],[[0,1.9,0],[0,1.95,0]],36,31,3.6),{m:'night',cy:200,x:[UP(u2),HUG(),jet1('kr',5)],ev:[[0,'wind',{t1:9}]]});
});
/* 떠오르는 기억: 그림은 앞부분 영상에서 가져와 바꿔 끼움 */
F.scene('7m','C',{m:'mind',kr:'void',mus:'farewell',amb:'void',rv:'void',t0:5,hand:0,pre:.5,post:.5},$=>{
  const blank=(d,ln)=>$.s(d,{c:[0,2,6],a:[0,2,0],f:40},{ln:ln||[],vo:1,x:[{f:(t,L)=>{L.fade=1;L.fcol=[0,0,0];}}]});
  blank(3.6,[['B24',.5]]);blank(3.2,[['C28',.5]]);blank(4.6,[['A43',.4]]);blank(4.2,[['C23',.6]]);blank(3.4,[['E33',.8]]);blank(4.4,[['C20',.7]]);
});
F.scene('7n','C',{m:'space',kr:'void',mus:'ascend',amb:'space',rv:'void',t0:30,hand:.02,pre:.8,post:.9,side:1,noocc:1,xa:[AU(.7),{f:(t,L,s)=>{const c=L.cam;if(c&&s.P.kr)F.lamp([c[0]*.9+.8,c[1]+1.3,c[2]*.9],[.50,.66,1],5.5,9);}}]},$=>{
  const FL=(o)=>({pre:s=>{s.skip=Object.assign(s.skip||{},{kr:1});if(!s.st.kr)s.st.kr={x:0,z:0,y:0,yaw:0,a:'idle',g:0};},f:(t,L,s)=>{o=o||{};const T=s.T+t,p=[0,.06*Math.sin(T*.7),0];act(A.kr,t,o.k||[[0,'hold'],[9,'hold']],p,o.y||0,{tilt:[o.t==null?6:o.t,0,3*Math.sin(T*.5)]});s.P.kr={x:0,y:p[1],z:0,yaw:o.y||0};}});
  const EA={earth:[[40,-640,-120],600]};
  $.s(6.6,{c:[[14,5,20],[9,3.4,14]],a:[[0,1.4,0],[0,1.3,0]],f:[38,34]},Object.assign({x:[FL({y:150}),HUG()],ev:[[1.0,'heart',{}],[3.0,'heart',{}],[5.0,'heart',{}]]},EA));
  $.say('H11',{c:[[1.5,1.95,-1.7],[1.3,1.95,-1.5]],a:[[0,1.9,0],[0,1.92,0]],f:[36,31]},Object.assign({pre:1.6,post:1.0,x:[FL({y:0}),HUG({tm:16.9})],one:{kr:{lks:[[0,[0,1.5,-3]],[1.0,[3,9,-14]]]}},ev:[[.9,'beep',{g:.3}],[1.9,'beep',{g:.3}],[2.9,'beep',{g:.3}],[3.9,'beep',{g:.3}]]},EA));
  // 손가락을 봄
  const pin={f:(t,L,s)=>{HUG({noR:1}).f(t,L,s);const k=ss(.2,1.2,t);A.kr.hand('R',{p:[lerp(.34,.24,k),lerp(1.0,1.48,k),lerp(-.2,-.50,k)],e:[1,-.6,.2],f:[-.2,.95,-.1],t:[-.5,0,-.8],c:[88,88,88,8]});}};
  $.say('H12',{c:[[-.75,2.05,1.0],[-.55,2.05,.82]],a:[[.15,1.88,-.5],[.18,1.9,-.55]],f:[40,34]},Object.assign({pre:1.9,post:.8,x:[FL({y:0}),pin],one:{kr:{look:[.3,1.9,-.7]}},ev:[[1.2,'chime',{g:.12}],[2.2,'heart',{}]]},EA));
  $.say('H13',{c:[[-1.0,1.85,-1.35],[-.85,1.85,-1.2]],a:[[0,1.9,0],[0,1.91,0]],f:[32,27]},Object.assign({pre:.9,post:.9,x:[FL({y:0}),HUG({tm:7.8})],one:{kr:{look:[2,-20,-30]}},ev:[[.5,'heart',{}],[2.3,'heart',{}]]},EA));
  // 꼭 끌어안음
  $.s(4.2,{c:[[3.4,1.7,3.6],[2.8,1.7,3.0]],a:[[0,1.35,0],[0,1.35,0]],f:[38,33]},Object.assign({x:[FL({y:200,k:[[0,'hold'],[1.0,'hold'],[2.0,'hitG','io'],[9,'hitG']]}),HUG({tm:4.4,w:16}),{f:(t,L,s)=>{const k=ss(1.4,4.0,t);if(k>0){F.hole(0,[0,1.2,-1.9],.4+4.2*k*k,s.T+t,k,{n:110,lk:4,tl:.4,c1:[3.6,2.0,6.6],c2:[1.3,.27,4.6]});}}}],b:(t,L,s)=>{s.st.kr.pw=1+1.6*ss(1.5,4,t);},ev:[[.4,'beep',{g:.5}],[1.4,'beep',{g:.5}],[2.4,'beep',{g:.5}],[3.4,'beep',{g:.6}],[1.4,'voidl',{t1:99}]]},EA));
  // 검은 해
  const BP=[-6,26,-330],TB=.8;$.s(9.5,{c:[[0,4,40],[0,6,30]],a:[[0,10,-300],[0,16,-300]],f:[44,42]},Object.assign({one:{kr:{a:'none'}},x:[{f:(t,L,s)=>{const T=s.T+t;if(t<TB){F.put(0,BP,9,[5,1.4,14],.9);F.put(5,BP,4,[12,7,18],1,{f:t*30});}const u=t-TB;if(u>=0){const w=Math.exp(-u*1.5);L.flash=(L.flash||0)+1.1*Math.exp(-u*4.2);F.put(0,BP,60+190*(1-Math.exp(-u*3)),[16,12,9],.9*w);F.put(5,BP,40+120*(1-Math.exp(-u*3)),[18,10,5],1*w,{f:3,r:u*.3});F.put(4,BP,10+u*260,[14,9,6],.8*Math.max(0,1-u/1.3),{f:.06});for(let i=0;i<70;i++){const a=i*2.399,r=(20+70*S(i,3))*(1-Math.exp(-u*2.2)),k=u<1.0?1:1-ss(1.0,2.6+S(i,5),u),q=[BP[0]+Math.cos(a)*r*k,BP[1]+Math.sin(a)*r*k*.9,BP[2]+Math.sin(i*5)*20];F.put(i%2?3:2,q,16+22*S(i,4),[1.0,.55,.28],.5*Math.min(1,u*3)*(1-ss(1.5,3.2,u)),{f:(i*9+t*12)%63,r:i});}}const h=u-.9;if(h>0){const k=E.out(sat(h/1.5)),c=1-E.in(sat((h-4.2)/1.9)),R=46*k*(1+.02*Math.sin(T*2))*Math.max(.001,c);F.hole(0,BP,R,T,Math.min(1,h*3)*(h<6.1?1:0),{n:150,lk:0,tl:.28,c1:[7,4.6,12],c2:[2.2,.45,7]});const v=h-6.05;if(v>0){F.put(5,BP,26*Math.exp(-v*3),[10,6,18],1,{f:3});F.put(4,BP,2+v*90,[6,3,14],.7*Math.max(0,1-v/.9),{f:.05});}}}}],ev:[[TB,'boom',{z:6,far:1}],[TB,'rumble',{d:3,g:.5}],[TB+.9,'void',{}],[TB+.9,'voidl',{t1:7.6}],[TB+6.95,'void',{}]]},{earth:[[0,-640,-250],600]}));
});
/* ---------- 7-5 도시 ---------- */
F.scene('7e','C',{m:'after',st:2,kr:'void',mus:'quiet',amb:'city',t0:40,hand:.07,pre:.8,post:.9,side:1,xa:[]},$=>{
  const dim=(k)=>({f:(t,L,s)=>{const q=typeof k==='function'?k(t):k;L.ex*=lerp(1,.34,q);L.satu*=lerp(1,.75,q);F.S.environmentIntensity;}}),HP=[6,190,-330],sun=(k)=>({f:(t,L,s)=>{const q=typeof k==='function'?k(t):k;if(q>0)F.hole(0,HP,46*q,s.T+t,1,{n:90,lk:0,tl:.3,c1:[13,9,20],c2:[5,1.1,13]});}});
  const CS=[['c0',-4.4,7],['c1',-2.5,5.4],['c2',-.5,7.2],['c4',1.5,5.6],['c5',3.4,7.4]];CS.forEach((q,i)=>$.at(q[0],q[1],q[2],0,{look:[4,60,-110]}));
  $.s(4.8,{c:[[-.6,1.5,12.6],[-.5,1.4,11.8]],a:[[1.6,11,-16],[2.0,13,-18]],f:[56,52]},{x:[dim(1),sun(1)],ev:[[0,'voidl',{t1:99}]]});
  $.s(3.6,{c:[[.9,.95,1.2],[.6,1.0,1.8]],a:[[-.4,1.45,6.2],[-.4,1.5,6.2]],f:[40,37]},{x:[dim(t=>1-ss(1.3,2.6,t))]});
  $.say('W03',{c:[[-3.0,1.4,.2],[-2.5,1.5,.8]],a:[[-.2,1.35,6],[0,1.4,6]],f:[46,42]},{L:()=>({ex:1.5}),pre:1.0,post:1.6,vo:1,set:{c0:{a:'clip',c:'Wave',look:null},c1:{a:'clip',c:'Dance',look:null},c2:{a:'clip',c:'Dance',look:null,cr:1.1},c4:{a:'clip',c:'Wave',look:null},c5:{a:'clip',c:'Dance',look:null,cr:.9}}});
  $.s(4.0,{c:[[-4,30,60],[-3,38,48]],a:[[0,22,-40],[0,26,-60]],f:[50,48]},{x:[]});
});
F.scene('7e2','C',{m:'dawn',fort:1,cy:-150,cv:120,kr:'void',mus:'quiet',amb:'fort',rv:'out',t0:420,hand:.05,pre:.8,post:.9,side:1,xa:[fort({k:.6,c:0,nc:1})]},$=>{
  $.at('nova',.15,-36.6,0,{g:0,a:'knees',look:[6,120,-200]}).at('mec',-1.1,-35.3,0,{g:0,a:'stand',free:1,look:[6,120,-200]}).at('med',1.6,-34.4,0,{g:0,look:[6,120,-200]}).at('spec',-3.1,-34.0,0,{g:0,look:[6,120,-200]}).at('bast',3.2,-33.6,0,{g:0,look:[6,120,-200]});
  $.s(4.4,{c:[[1.2,.95,-38.7],[1.0,.98,-38.4]],a:[[.15,1.0,-36.6],[.15,1.0,-36.6]],f:[36,30]},{x:[X.tear('nova',0)],one:{med:{a:'none'},bast:{a:'none'},spec:{a:'none'},mec:{a:'none'}},b:(t,L,s)=>{s.st.nova.hd=[lerp(0,22,ss(1.6,3.0,t)),0,0];}});
  const fst={f:(t)=>{const k=ss(.6,1.5,t);A.mec.hand('R',{p:[lerp(.34,.10,k),lerp(.94,1.28,k),lerp(-.04,-.34,k)],e:[1,-.4,.2],f:[-.9,.1,-.3],t:[0,.9,.1],c:lerp(50,88,k)});}};
  $.s(3.4,['mcu','mec',{a:-20}],{x:[fst],ev:[[1.3,'metal',{g:.25}]]});
  // 떨어지는 작은 빛
  $.s(5.6,{c:[[.5,1.2,-31.5],[.5,1.0,-31.2]],a:[[.4,10,-48],[.4,9,-48]],f:[52,50]},{x:[{f:(t,L,s)=>{const u=sat((t-1.4)/3.2);if(u<=0||u>=1)return;const f=v=>[lerp(-60,46,v),lerp(118,34,Math.pow(v,1.25)),-170];const p=f(u);F.put(0,p,11,[4,1.4,12],.9*Math.sin(u*Math.PI));F.put(5,p,6,[10,7,18],1,{f:t*20});for(let i=1;i<40;i++){const q=f(Math.max(0,u-i*.010)),b=f(Math.max(0,u-(i-1)*.010)),d=F.vsub(b,q);F.put(1,q,.9*(1-i/40),[5,2,14],1.2*(1-i/40)*Math.sin(u*Math.PI),{d:F.vnrm(d),l:F.vlen(d)*1.6});}}}],ev:[[1.5,'chime',{g:.2}]]});
});
})();
