/* 덧붙인 장면: 3부 라면·밤 습격, 4부 아이 구하기, 7부 찾아다니는 매캅·동상 */
'use strict';
(function(){const X=F.X,{E,lerp,ss,S,sat,N,act,clash}=F.hp,A=F.hp.A,fv=F.fv,Y=F.yawTo,add=F.vadd,D=Math.PI/180,T3=THREE,W=F.who;
const KF=(f,d)=>Array.from({length:Math.ceil(d*12)+3},(_,i)=>[i/12,f(i/12)]),col=h=>new T3.Color(h).convertSRGBToLinear();
const after=(id,prev)=>{const i=F.SC.findIndex(c=>c.id===id),c=F.SC.splice(i,1)[0],j=F.SC.findIndex(q=>q.id===prev);F.SC.splice(j<0?F.SC.length:j+1,0,c);};
/* 사원에도 로봇 군단, 크기 바꾼 배우 되돌리기 */
if(!F._p8){F._p8=1;const rs=F.resetSet;F.resetSet=()=>{rs&&rs();if(F.SET==='T'&&!F.army&&A.mec&&F.cs&&F.cs.C.o.army){F.army=[];for(let i=0;i<7;i++){const a=F.Actor('mecop',{scale:1.42});F.hp.damage(a,5.2,2.3);F.army.push(a);}const a0=F.all;F.all=()=>a0().concat(F.army);}
  (F.civ||[]).concat(A.k1||[]).forEach(a=>{if(a._z){a.g.scale.setScalar(a._z);a._z=0;}});};}
const SZ=(a,k)=>{if(!a)return;if(!a._z)a._z=a.g.scale.x;a.g.scale.setScalar(a._z*k);};
const KID=F.kid={f:()=>SZ(F.civ&&F.civ[1],.68)};
/* ---------- 3-2b 라면 ---------- */
const FP=[-.2,0,.4],LK=[FP[0],.7,FP[2]],ES=[-1.35,1.25];
F.scene('3b2','T',{m:'night',kr:'gold',mus:'ramen',amb:'temple',t0:95,hand:.05,pre:.5,post:.6,side:1,xa:[F.campf(FP,.40)]},$=>{
  const yy=(x,z)=>Y(x,z,FP[0],FP[2]);
  $.at('spec',1.35,.9,yy(1.35,.9),{g:0,a:'sitN',look:LK}).at('med',1.15,-.75,yy(1.15,-.75),{g:0,a:'sitN',look:LK}).at('bast',-.4,-1.55,yy(-.4,-1.55),{g:0,a:'sitN',look:LK}).at('nova',-1.75,-.35,yy(-1.75,-.35),{g:0,a:'sitN',look:LK}).at('kr',ES[0],ES[1],yy(ES[0],ES[1]),{g:0,a:'sitN',ring:0,pw:.55,look:LK});
  const K=X.sitH('kr'),I={spec:0,med:1,bast:2,nova:3},B=(ks,u)=>ks.split(' ').map((q,i)=>F.eat(q,I[q],u?{up:u+i*.55}:{}));
  const chop={f:(t,L,s)=>{const k=ss(.5,1.0,t),a=A.spec;a.hand('R',{p:[.27,lerp(.7,1.36,k)+.035*Math.sin(t*10)*k,-.34],e:[1,-.4,.2],f:[-.1,.95,-.25],t:[-.6,.3,-.7],c:44});a.hand('L',{p:[-.24,.62,-.38],e:[-1,-.2,.2],f:[.25,-.35,-1],t:[1,.1,0],c:30});a.g.updateMatrixWorld(true);const w=a.pos('WristR'),g=F.prop('chop',()=>{const G=new T3.Group(),m=new T3.MeshStandardMaterial({color:col(0x8a5a2b),roughness:.6});for(const q of[-1,1]){const c=new T3.Mesh(new T3.CylinderGeometry(.0045,.0065,.30,7),m);c.position.set(q*.008,.15,0);c.rotation.z=-q*.035;c.castShadow=true;G.add(c);}G.traverse(x=>{x.frustumCulled=false;});return G;});g.position.set(w.x,w.y+.07,w.z);g.rotation.set(.15,0,.25);}};
  $.say('J01',{c:[[-2.55,1.20,2.75],[-2.25,1.08,2.45]],a:[[.75,.84,.45],[.9,.86,.55]],f:[41,36]},{pre:1.3,post:.5,x:[K,chop].concat(B('med bast nova'))});
  $.say('J02',['mcu','bast',{a:-22}],{pre:.35,post:.5,set:{bast:{look:'spec'}},x:[K].concat(B('bast'))});
  $.say('J03',['mcu','spec',{a:24}],{pre:.3,post:.5,set:{spec:{look:'bast'}},x:[K].concat(B('spec'))});
  $.s(3.8,{c:[[-4.3,1.55,3.3],[-3.8,1.4,2.95]],a:[[-.2,.68,.15],[-.25,.68,.15]],f:[43,39]},{set:{spec:{look:LK},bast:{look:LK}},one:{kr:{lks:[[0,'bast'],[1.3,'med'],[2.4,'spec']]}},x:[K].concat(B('spec med bast nova',.5))});
  $.say('J05',['cu','kr',{a:-20}],{pre:1.0,post:.6,set:{kr:{look:'nova'}},x:[K].concat(B('nova bast'))});
  $.say('J06',['mcu','nova',{a:22}],{pre:1.1,post:.6,set:{nova:{lks:[[0,LK],[.5,'kr']]}},x:[K].concat(B('nova'))});
  $.say('J07',['cu','kr',{a:18,f2:25}],{pre:3.3,post:1.0,set:{nova:{lks:null,look:'kr'},kr:{lks:[[0,'nova'],[.9,'bast'],[1.7,'med'],[2.5,'spec'],[3.6,LK]]}},x:[K].concat(B('nova bast med'))});
  $.say('J08',{c:[[-2.6,1.42,2.5],[-2.45,1.38,2.4]],a:[[.4,.74,-.1],[.4,.74,-.1]],f:[44,41]},{pre:.45,post:1.0,set:{kr:{lks:null,look:'spec'},spec:{look:'kr'},med:{look:'kr'},bast:{look:'kr'}},x:[K].concat(B('spec med bast nova'))});
  $.say('J09',['cu','bast',{a:20}],{pre:.8,post:.5,set:{bast:{look:'nova'}},x:[K].concat(B('bast'))});
  $.say('J10',['mcu','nova',{a:-20}],{pre:.1,post:.7,set:{nova:{look:'bast'}},x:[K,F.eat('nova',3,{up:.05})]});
  $.s(5.4,{c:[[-5.6,2.4,6.2],[-6.4,3.2,7.4]],a:[[-.3,.9,0],[-.2,3.6,-4]],f:[38,42],e:'io'},{set:{kr:{look:LK},nova:{look:LK},bast:{look:LK},spec:{look:LK},med:{look:LK}},x:[K].concat(B('spec med bast nova',.9))});
});after('3b2','3b');
/* ---------- 3-3b 밤 습격: 조용히 ---------- */
F.scene('3c2','T',{m:'night',army:1,kr:'gold',mus:'raid',amb:'temple',t0:220,hand:.07,pre:.5,post:.5,side:1},$=>{
  const R=[[0,0,9.0],[1,-1.9,10.3],[2,1.9,10.1],[3,-.8,12.0],[4,-3.0,12.6],[5,2.6,12.9]];
  const walk=(d,t1)=>Object.fromEntries(R.map(([i,x,z])=>['r'+i,{x,z,c:'Walk',t1:t1||9,keep:1}]));
  R.forEach(([i,x,z])=>$.at('r'+i,x,z+6.5,0,{g:0}));
  $.s(5.0,{c:[[1.9,2.5,-4.6],[1.6,2.4,-3.4]],a:[[0,1.9,12],[0,1.8,12]],f:[38,35]},{mv:Object.fromEntries(R.map(([i,x,z])=>['r'+i,{x,z:z+2.2,c:'Walk',keep:1}])),ev:[1.0,1.9,2.8,3.7].map(x=>[x,'thud',{k:.9}])});
  R.forEach(([i,x,z])=>$.at('r'+i,x,z+2.2,0,{g:0}));
  $.s(3.0,{c:[[-1.9,.22,6.2],[-1.7,.24,6.0]],a:[[-.2,.95,10.4],[-.1,1.0,9.8]],f:[46,43]},{mv:walk(0,2.8),ev:[.5,1.3,2.1].map(x=>[x,'thud',{k:1.3}])});
  R.forEach(([i,x,z])=>$.at('r'+i,x,z,0,{g:0}));
  const up={f:t=>{const k=ss(.5,.95,t),a=W('r0');a.hand('R',{p:[lerp(.30,.34,k),lerp(.9,1.62,k),lerp(-.05,-.22,k)],e:[1,-.4,.2],f:[0,1,-.1],t:[-1,0,0],c:86});}};
  $.s(2.8,['low','r0',{a:20,f:38}],{set:{r0:{look:[0,3,-12]}},x:[up],ev:[[.9,'gear',{}]]});
  // 맨 뒤 로봇 뒤에서 나타난 빛
  const PK=[1.72,13.95];$.at('kr',PK[0],PK[1],0,{g:0,ring:0,pw:0,a:'stand',look:'r5'});
  const grab={f:(t,L,s)=>{const k=ss(1.25,1.75,t),a=A.kr,b=W('r5').pos('UpperArmL');a.g.updateMatrixWorld(true);const q=a.g.worldToLocal(new T3.Vector3(b.x,b.y+.20,b.z+.05));a.hand('R',{p:[lerp(.34,q.x,k),lerp(.94,q.y,k),lerp(-.05,q.z,k)],e:[1,-.5,.3],f:[0,-.25,-1],t:[-1,.1,0],c:20});}};
  $.s(3.1,{c:[[1.1,2.1,8.4],[1.3,2.1,8.8]],a:[[2.3,1.95,13],[2.3,1.98,13]],f:[33,30]},{one:{r5:{lks:[[0,[0,3,-12]],[2.1,'kr']]},...Object.fromEntries([0,1,2,3,4].map(i=>['r'+i,{a:'none'}]))},b:(t,L,s)=>{s.st.kr.pw=1.0*ss(.5,1.3,t);},x:[grab],ev:[[1.7,'metal',{g:.14}],[.5,'hum',{}]]});
  const yank={pre:s=>{s.skip=Object.assign(s.skip||{},{r5:1});if(!s.st.r5)s.st.r5={x:2.6,z:12.9,y:0,yaw:0,a:'idle',g:0};},f:(t)=>{const e=Math.pow(sat((t-.18)/.5),2);act(W('r5'),t,[[0,'stand'],[.18,'stand'],[.4,'fall','in'],[9,'fall']],[2.6,.25*Math.sin(Math.min(1,e)*Math.PI),12.9+e*9],0,{tilt:[28*e,0,0]});if(e>=1)W('r5').g.visible=false;}};
  $.s(1.5,{c:[[-2.6,1.5,8.2],[-2.5,1.5,8.3]],a:[[1.2,1.5,12.6],[1.2,1.5,12.9]],f:[42,42]},{one:{kr:{a:'none'}},x:[yank],ev:[[.2,'whoosh',{}]]});
  $.off('r5');
  // 두 번째: 위에서
  $.off('kr');$.s(3.0,{c:[[-4.9,1.35,8.9],[-4.6,1.3,9.3]],a:[[-3.0,1.75,12.6],[-2.9,1.6,12.9]],f:[42,38]},{one:{r0:{a:'none'},r1:{a:'none'},r2:{a:'none'},r3:{a:'none'},r4:{lks:[[0,[0,3,-12]],[.5,[3,1.8,13]],[1.3,[-3,1.6,20]]],b:1}},x:[X.drop('kr',[-3.0,0,14.3],2.0,{h:9,t0:.55,yaw:0}),{f:(t,L,s)=>{const u=t-2.35;if(u>0){const a=W('r4');F.put(5,[-3.0,1.9,13.0],1.0,[9,6,2],1-ss(.1,.4,u),{f:3});F.sparks([-3.0,1.8,12.9],77,[0,.4,-.6],u,{n:26,sp:4,life:.4,w:.012,c:[12,8,3]});}}}],ev:[[2.35,'clash',{g:.35}],[2.75,'fall',{k:'r4'}]]});
  $.off('r4');
  // 돌아보니
  $.at('kr',0,14.4,0,{g:0,a:'stand',ring:0,pw:.9,look:[0,1.9,9]}).set('r0 r1 r2 r3',{look:null,lks:null});$.at('r3',-.8,11.4,0,{g:0});
  $.s(3.2,{c:[[1.55,2.35,5.4],[1.3,2.3,5.7]],a:[[-.1,1.75,12],[0,1.8,13]],f:[40,36]},{mv:{},one:{r0:{yaw:180,look:'kr'},r1:{yaw:168,look:'kr'},r2:{yaw:-168,look:'kr'},r3:{yaw:180,look:'kr'}},ev:[[.3,'gear',{}],[1.2,'heart',{}]]});
  // 쉿
  const sh={f:(t)=>{const k=ss(.5,1.1,t);A.kr.hand('R',{p:[lerp(.34,.05,k),lerp(.94,1.40,k),lerp(-.05,-.30,k)],e:[1,-.8,.1],f:[-.04,1,.10],t:[-1,.1,.0],c:[2,92,94,94]});}};
  $.s(3.4,['mcu','kr',{a:10,f:33,f2:28}],{x:[sh],b:(t,L,s)=>{s.st.kr.hd=[5*ss(1.3,1.8,t),0,6*ss(1.3,1.8,t)];},ev:[[1.15,'chime',{g:.08}]]});
  $.s(1.9,['mcu','r0',{a:-22}],{set:{r0:{yaw:180,look:'kr',lks:null},r1:{yaw:168,look:'kr'},r2:{yaw:-168,look:'kr'},r3:{yaw:180,look:'kr'}},b:(t,L,s)=>{s.st.r0.hd=[0,0,-14*ss(.5,1.1,t)];},ev:[[.6,'gear',{}]]});
  // 세 번의 격투
  const CM=[[4.4,-.6,1.25,1.5,38,{in:.7}],[-3.4,-1.5,.62,1.6,44,{in:.5}],[3.4,-2.2,.5,1.7,46,{in:.2}]],ST=[[['slip','a'],['gut','a']],[['catch','a'],['grab','a']],[['slip','a'],['upper','a']]];
  const PP=[[0,0,12.6],[1.8,0,11.8],[-1.4,0,11.6]],YW=[20,-70,110],BB=['r3','r2','r1'];$.off('r1','r2','r3');
  BB.forEach((b,i)=>{const p=PP[i],yw=YW[i],f=fv(yw),a=X.duel(ST[i],{p,yaw:yw,seed:61+i*7,a:'kr',b});$.at('kr',p[0]-f[0]*.89,p[2]-f[2]*.89,yw,{g:0,ring:.5,pw:1}).at(b,p[0]+f[0]*.89,p[2]+f[2]*.89,yw+180,{g:0,a:'idle'});const c=CM[i],T=a.ev.filter(e=>e[1]==='clash').pop()[0];$.s(Math.max(a.d*.9,T+.45),F.dcam(c[0],c[1],c[2],c[3],c[4],c[5]),{x:[a],one:{r0:{a:'none'}},ev:i?[]:[[0,'mus',{k:'raid2'}]]});$.off(b);});
  // 쌓아 놓은 로봇, 손 털기
  const PL=[[1,-4.9,10.6,40],[2,-4.2,11.5,-30],[3,-5.3,11.9,95],[4,-4.4,10.0,160],[5,-5.6,11.0,-80]];PL.forEach(([i,x,z,y])=>$.at('r'+i,x,z,y,{g:0}));$.at('kr',-2.9,11.0,90,{g:0,a:'stand',ring:0,pw:.7,look:[-4.8,.5,11]});
  const dust={f:t=>{const q=Math.sin(t*9)*.07;A.kr.hand('R',{p:[.05,1.12+q,-.40],e:[1,-.4,.2],f:[-.8,.1,-.5],t:[0,.9,-.2],c:20});A.kr.hand('L',{p:[-.05,1.10-q,-.42],e:[-1,-.4,.2],f:[.8,.1,-.5],t:[0,.9,-.2],c:20});}};
  $.s(3.0,{c:[[-1.9,1.35,7.3],[-2.1,1.3,7.6]],a:[[-3.9,.95,11.1],[-3.9,.95,11.1]],f:[42,39]},{one:{r0:{a:'none'}},x:PL.map(([i],j)=>X.die('r'+i,-6-j*.3,{c:j%2?'Death':'Death2'})).concat([dust]),ev:[.35,.7,1.05,1.4,1.75].map(x=>[x,'metal',{g:.05}])});
  PL.forEach(([i])=>$.off('r'+i));$.off('kr');
  // 대장 로봇이 창문을 겨눔
  const RP=[-3.4,7.2],KP=[-3.4,4.9];$.at('r0',RP[0],RP[1],0,{g:0,a:'aim',aim:[-3.4,3.2,-11],look:[-3.4,3.2,-11]});
  $.s(1.8,{c:[[-5.9,1.5,9.9],[-5.7,1.55,9.7]],a:[[-3.2,2.2,2],[-3.2,2.3,0]],f:[40,38]},{ev:[[.2,'charge',{d:1.5}]]});
  const pal=()=>{const w=A.kr.pos('WristR');return [w.x,w.y+.05,w.z+.12];};
  const blk={pre:s=>{s.skip=Object.assign(s.skip||{},{kr:1});if(!s.st.kr)s.st.kr={x:KP[0],z:KP[1],y:0,yaw:180,a:'idle',g:0};},f:(t,L,s)=>{const e=E.out(sat(t/.32)),x=lerp(3.5,KP[0],e),z=KP[1]+.55*ss(1.2,2.6,t);act(A.kr,t,[[0,'dash'],[.3,'catch'],[1.2,'catch'],[2.6,'guard','io'],[9,'guard']],[x,0,z],t<.28?-90:180,{tilt:[t<.28?-10:0,0,0]});if(t>.28){const k=ss(.28,.42,t),j=N(t*23,3)*.012;A.kr.hand('R',{p:[lerp(.3,.10,k)+j,lerp(1.1,1.52,k)+j,lerp(-.3,-.66,k)],e:[1,-.4,.3],f:[0,1,.1],t:[-1,0,0],c:4});}s.P.kr={x,y:0,z,yaw:180};}};
  $.s(3.2,{c:[[-6.6,1.35,4.0],[-6.1,1.3,4.4]],a:[[-3.4,1.75,5.9],[-3.4,1.75,6.0]],f:[44,39]},{x:[blk,X.ray('r0',()=>pal(),.25,2.5,{w:.26,c:[14,3,1]}),{f:(t,L,s)=>{if(t<.3||t>2.8)return;const p=pal();F.put(5,p,1.0+.3*Math.sin(t*40),[12,7,3],.9,{f:t*30,r:t*7});for(let i=0;i<4;i++)F.sparks(p,(i*31+Math.floor(t*12+i)*7),[0,.3,.7],(t*12+i)%1*.4,{n:9,sp:5,life:.35,w:.012,c:[12,7,3]});}}],ev:[[.05,'whooshfly',{}],[.30,'clash',{g:.5}],[.3,'hum',{}]],sh:[[.3,.5,5]]});
  // 하늘로 올려침
  $.at('kr',-3.4,5.5,180,{g:0,ring:.6,pw:1,a:'stand'});
  const UPT=.55,ry=t=>t<UPT?0:Math.min(95,Math.pow((t-UPT)/1.25,1.15)*95),upp={pre:s=>{s.skip=Object.assign(s.skip||{},{kr:1,r0:1});},f:(t,L,s)=>{act(A.kr,t,[[0,'duck'],[.30,'duck'],[UPT-.02,'upper','in'],[1.3,'upper'],[2.1,'stand','io'],[9,'stand']],[-3.4,0,5.5],180,{});const a=W('r0'),y=ry(t);if(t<1.95)act(a,t,[[0,'guard'],[UPT,'guard'],[UPT+.12,'fall','in'],[9,'fall']],[-3.4,y,7.1+y*.50],0,{tilt:[t<UPT?0:20+(t-UPT)*420,0,0]});else a.g.visible=false;if(t>UPT&&t<1.95)for(let i=0;i<10;i++){const v=ry(t-i*.03);if(t-i*.03>UPT)F.put(0,[-3.4,v+1.5,7.1+v*.50],.9-.06*i,[9,6,2],.45*(1-i/10));}s.P.kr={x:-3.4,y:0,z:5.5,yaw:180};if(t>1.4)A.kr.head([-38*ss(1.4,1.9,t),0,0]);}};
  const FW={f:(t,L,s)=>{const u=t-2.05;if(u<0)return;const p=[-3.4,97,55];for(let j=0;j<210;j++){const a=S(j,3)*6.283,b=Math.acos(2*S(j,4)-1),v=42*(1-Math.exp(-u*1.5))*(.75+.25*S(j,5)),q=[p[0]+Math.sin(b)*Math.cos(a)*v,p[1]+Math.cos(b)*v-3.2*u*u,p[2]+Math.sin(b)*Math.sin(a)*v];F.put(5,q,3.6*(1-u/3.2),j%3?[14,9,3]:[14,4,1.4],Math.max(0,1-u/2.9)*(.6+.4*Math.sin(t*30+j)),{f:j%4});}F.put(0,p,70*Math.exp(-u*1.8)+10,[14,9,4],.8*Math.exp(-u*1.3));F.put(5,p,34*Math.exp(-u*3),[16,11,5],Math.exp(-u*3),{f:2});F.lamp([-3,16,8],[1,.75,.4],70*Math.exp(-u*1.5),60);}};
  $.s(5.0,(t,L,s)=>{const k=ss(.55,1.7,t);L.cam=[-2.0,.55,1.9];L.at=[lerp(-3.2,-3.35,k),lerp(1.75,14.2,k),lerp(6.2,9.8,k)];L.fov=lerp(46,54,k);},{one:{r0:{a:'idle'}},x:[upp,FW],ev:[[UPT,'clash',{g:.9}],[UPT,'launch',{}],[2.3,'boom',{z:2.2,far:1}]],sh:[[UPT,1.0,4]]});
  $.off('r0');
  // 아무도 안 깸
  $.s(2.8,{c:[[-1.6,2.1,1.2],[-1.4,2.2,.8]],a:[[.2,3.2,-11],[.2,3.2,-11]],f:[40,37]},{one:{kr:{a:'none'}},x:[{f:(t,L,s)=>{F.lamp([-3,16,4],[1,.75,.4],26*Math.exp(-t*1.3),60);}}],ev:[[.5,'boom',{z:1,far:1}],[.9,'mus',{k:'none'}]]});
  // 시치미
  $.at('kr',1.18,3.2,180,{y:1.14,a:'perch',g:0,ring:0,pw:.55,look:[1,2.6,14]}).at('r1',2.9,4.0,-100,{g:0});
  const foot={f:(t,L,s)=>{const k=ss(1.5,2.0,t)*(1-ss(2.3,2.8,t));const a=W('r1');a.g.position.x+=1.9*(1-Math.pow(1-ss(1.7,2.5,t),2));a.g.updateMatrixWorld(true);}};
  $.s(4.4,{c:[[1.0,1.75,8.3],[1.0,1.8,7.9]],a:[[1.55,1.05,3.2],[1.5,1.1,3.2]],f:[38,35]},{one:{kr:{lks:[[0,[1,2.6,14]],[.8,[2.9,.3,4.2]],[2.6,[1,2.9,14]]]}},x:[X.sitH('kr'),X.die('r1',-6,{c:'Death2'}),foot],ev:[[1.75,'metal',{g:.22}],[1.95,'fall',{k:'r1'}]]});
});after('3c2','3c');
/* ---------- 4-5b 아이 구하기 ---------- */
F.scene('4e2','C',{m:'battle',st:1,kr:'gold',mus:'kid',amb:'battle',t0:420,hand:.14,pre:.4,post:.5,side:1,noocc:1,xa:[F.X.war(33),KID]},$=>{
  const KP=[5.0,-21.4],RP=[.8,-31.5];
  $.at('c1',KP[0],KP[1],150,{a:'clip',c:'CrouchIdle',look:[1,1.2,-27]});
  $.s(3.4,{c:[[2.5,.75,-17.4],[2.8,.66,-18.0]],a:[[4.95,.55,-21.4],[4.95,.52,-21.4]],f:[38,32]},{x:[X.boom([1.4,.5,-36],1.1,2.8),X.boom([8,3,-44],2.3,3.0)],ev:[[.2,'heart',{}],[1.5,'heart',{}]]});
  $.at('r0',RP[0],RP[1],180,{g:0});
  $.s(3.2,{c:[[6.35,.98,-19.2],[6.25,.96,-19.4]],a:[[1.4,1.7,-29],[1.5,1.7,-28]],f:[40,37]},{mv:{r0:{x:RP[0],z:-27.4,c:'Walk',t1:2.4,end:-160}},one:{r0:{lks:[[0,[0,2,-10]],[2.2,'c1']]}},ev:[[.5,'thud',{k:2}],[1.3,'thud',{k:2.3}],[2.1,'thud',{k:2.6}]]});
  $.at('r0',RP[0],-27.4,Y(RP[0],-27.4,KP[0],KP[1]),{g:0,a:'aim',aim:[KP[0],.7,KP[1]],look:'c1'}).set('c1',{look:'r0'});
  $.s(1.8,{c:[[3.75,.72,-20.0],[3.9,.70,-20.15]],a:[[4.98,.62,-21.4],[4.98,.62,-21.4]],f:[27,24]},{ev:[[.1,'charge',{d:1.6}],[.5,'heart',{}]]});
  $.s(1.3,['low','r0',{a:-18,f:40}],{x:[{f:(t,L,s)=>{const w=W('r0').pos('WristR');F.put(5,[w.x,w.y,w.z],.5+1.1*t,[14,2.6,.8],.9,{f:t*30,r:t*6});F.put(0,[w.x,w.y,w.z],1.2+1.8*t,[10,1.6,.5],.5);}}],ev:[[0,'charge',{d:1.1}]]});
  // 몸으로 막음
  const KR0=[4.15,-22.55],KY=Y(KR0[0],KR0[1],KP[0],KP[1]),TA=.42,cov=(o)=>({pre:s=>{s.skip=Object.assign(s.skip||{},{kr:1});if(!s.st.kr)s.st.kr={x:KR0[0],z:KR0[1],y:0,yaw:KY,a:'idle',g:0};},f:(t,L,s)=>{const e=o?1:sat(t/TA),p=[lerp(-8,KR0[0],e),o?0:7*(1-e)*(1-e*.3),lerp(-8,KR0[1],e)];act(A.kr,t,o?[[0,'land'],[9,'land']]:[[0,'superP'],[TA-.08,'superP'],[TA+.06,'land','in'],[9,'land']],p,e<.9?-140:KY,{tilt:[e<.9?-60*(1-e):0,0,0]});const j=.02*N(t*31,2);for(const g of[-1,1])if(e>=1)A.kr.hand(g<0?'L':'R',{p:[g*.34+j,.66,-.66],e:[g,-.2,.3],f:[-g*.5,.0,-1],t:[-g*.2,.9,0],c:16});s.P.kr={x:p[0],y:p[1],z:p[2],yaw:KY};}});
  const bk=()=>{const c=A.kr.pos('Chest');return [c.x-.22,c.y+.05,c.z-.20];},BM=(t0,d)=>[X.ray('r0',()=>bk(),t0,d,{w:.24,c:[14,2.8,.9]}),{f:(t,L,s)=>{if(t<t0||t>t0+d)return;const p=bk();F.put(5,p,1.5+.4*Math.sin(t*37),[14,7,2],.9,{f:t*30,r:t*5});for(let i=0;i<4;i++)F.sparks(p,i*29+Math.floor(t*11+i)*5,[-.4,.5,-.6],(t*11+i)%1*.45,{n:11,sp:6,life:.4,w:.013,c:[13,7,2]});}}];
  $.s(2.4,{c:[[7.9,1.05,-18.4],[7.4,1.05,-18.9]],a:[[4.3,1.05,-22.2],[4.4,1.0,-22.1]],f:[44,40]},{x:[cov()].concat(BM(.34,2.2)),ev:[[.1,'whooshfly',{}],[TA,'thud',{k:3}],[.36,'clash',{g:.8}],[.4,'hum',{}]],sh:[[TA,1,4]]});
  $.say('N01',{c:[[5.75,.80,-20.75],[5.65,.80,-20.88]],a:[[4.28,1.32,-22.35],[4.28,1.32,-22.35]],f:[42,36]},{pre:.7,post:.7,one:{kr:{look:[5.0,.7,-21.4]}},x:[cov(1)].concat(BM(-.3,9)),ev:[[0,'hum',{}]]});
  // 돌아서 한 방
  $.at('kr',KR0[0],KR0[1],Y(KR0[0],KR0[1],RP[0],-27.4),{g:0,ring:1,pw:1.3,a:'stand',look:'r0'}).set('c1',{look:'kr'});
  $.s(2.3,{c:[[6.7,.95,-18.9],[6.4,.95,-19.2]],a:[[2.5,1.5,-25],[2.4,1.5,-25]],f:[46,43]},{one:{kr:{a:'stand',k:[[0,'guard'],[.22,'duck','io'],[.5,'press2','in'],[1.4,'press2'],[2.1,'stand','io'],[9,'stand']]}},x:[X.ray('kr','r0',.48,.55,{w:.5,c:[14,10,3]}),X.wreck('r0',.85,2.0)],ev:[[.48,'launch',{}]]});
  $.off('r0');
  // 손을 내밂
  const KK=[3.95,-22.5],K2=Y(KK[0],KK[1],KP[0],KP[1]);$.at('kr',KK[0],KK[1],K2,{g:0,a:'land',ring:0,pw:.7,look:[5,.75,-21.4]}).at('c1',KP[0]+.1,KP[1]+.1,Y(KP[0],KP[1],KK[0],KK[1]),{a:'idle',look:'kr'});
  const giv={f:(t,L,s)=>{const k=ss(.3,1.1,t),q=ss(1.5,2.3,t),a=A.kr,c=F.civ[1];a.hand('R',{p:[lerp(.34,.12,k),lerp(.6,.52,k),lerp(-.1,-.74,k)],e:[1,-.4,.3],f:[0,.1,-1],t:[.2,.9,0],c:14});a.hand('L',{p:[-.34,.30,-.18],e:[-1,.2,.5],f:[-.1,-.6,-.8],t:[1,.1,0],c:20});a.g.updateMatrixWorld(true);c.g.updateMatrixWorld(true);const w=a.pos('WristR'),f=fv(K2),h=c.g.worldToLocal(new T3.Vector3(w.x+f[0]*.14,w.y+.09,w.z+f[2]*.14));c.hand('L',{p:[lerp(-.25,h.x,q),lerp(.85,h.y,q),lerp(-.05,h.z,q)],e:[-1,-.4,.3],f:[.1,-.2,-1],t:[.6,.5,0],c:24});}};
  $.s(3.6,{c:[[7.1,1.30,-23.3],[6.8,1.25,-23.1]],a:[[4.45,.84,-21.9],[4.45,.84,-21.9]],f:[38,33]},{x:[giv],ev:[[2.3,'chime',{g:.14}]]});
  // 안고 날아오름
  const fp=t=>[lerp(4.2,1.5,ss(.5,2.4,t)),t<.45?0:Math.pow((t-.45)/1.9,1.7)*26,lerp(-22.4,-6,Math.pow(ss(.4,2.5,t),1.3))],car={f:(t,L,s)=>{const p=s.P.kr||{x:0,y:0,z:0},f=fv(180),a=F.civ[1];act(a,t,[[0,'sitU'],[9,'sitU']],[p.x+f[0]*.34,p.y+1.0,p.z+f[2]*.34],0,{});for(const g of[-1,1])A.kr.hand(g<0?'L':'R',{p:[g*.14,1.16+g*.10,-.52],e:[g,-.4,.2],f:[-g*.8,.05,-.5],t:[0,.9,0],c:16});}};
  $.off('c1');$.s(2.7,{c:[[6.6,.7,-15.6],[6.2,.75,-15.0]],a:[[4.2,1.4,-22.4],[2.0,20,-10]],f:[46,54],e:'in'},{x:[X.fly('kr',KF(fp,2.7),{yaw:180,keys:[[0,'duck'],[.4,'duck'],[.7,'hold','io'],[9,'hold']],tilt:[[0,0],[9,0]],jl:2.4}),{pre:s=>{s.skip=Object.assign(s.skip||{},{c1:1});s.st.c1={x:0,z:0,y:0,yaw:0,a:'idle',g:0};},f:car.f},X.dust([4.2,.02,-22.4],.45,4,{q:1}),X.boom([1,.5,-30],1.4,2.6)],ev:[[.45,'launch',{}]]});
  // 가족에게
  $.off('kr');$.at('c3',2.2,29.4,Y(2.2,29.4,.2,26.6),{a:'clip',c:'Kneel',ct:.5,cr:0,look:'c1'}).at('c0',3.6,30.4,-20,{a:'idle',look:'c1'}).at('c1',.3,27.0,180,{a:'idle',look:'c3'}).at('kr',-1.2,25.6,Y(-1.2,25.6,2,29),{g:0,a:'stand',ring:0,pw:.7,look:'c1'});
  const hug={f:t=>{const k=ss(1.0,1.5,t);for(const g of[-1,1])F.civ[3].hand(g<0?'L':'R',{p:[lerp(g*.3,g*.14,k),lerp(.8,1.02,k),lerp(-.1,-.50,k)],e:[g,-.2,.3],f:[-g*.8,.1,-.5],t:[0,.9,0],c:16});}};
  $.s(3.6,{c:[[-3.0,1.5,31.6],[-2.6,1.45,31.2]],a:[[1.0,1.0,28.2],[1.1,1.0,28.4]],f:[42,38]},{nowar:1,mv:{c1:{x:1.72,z:28.75,c:'Jog',t0:.1,t1:1.2,end:Y(1.72,28.75,2.2,29.4)}},x:[hug],ev:[[1.3,'heart',{}]]});
  const KP2=[1.55,28.45];$.at('c1',KP2[0],KP2[1],Y(KP2[0],KP2[1],-1.2,25.6),{a:'clip',c:'Wave',look:'kr'});
  $.s(4.4,{c:[[2.7,.78,30.3],[2.65,.76,30.1]],a:[[-.6,1.6,25.6],[-.4,6.0,20]],f:[42,50],e:'in'},{nowar:1,one:{c3:{a:'none'},c0:{a:'none'}},x:[X.fly('kr',[[0,[-1.2,0,25.6]],[2.3,[-1.2,0,25.6]],[4.4,[-2,44,-14],'in']],{yaw:[[0,Y(-1.2,25.6,1.6,28.4)],[1.6,Y(-1.2,25.6,1.6,28.4)],[2.2,0]],keys:[[0,'stand'],[1.9,'stand'],[2.25,'duck','io'],[2.6,'superP','out'],[9,'superP']],tilt:[[0,0],[2.4,0],[2.9,-26]],jl:2.4}),{f:(t)=>{A.kr.head([0,-14*Math.sin(sat((t-.7)/.9)*Math.PI),0]);}},X.dust([-1.2,.02,25.6],2.3,4,{q:1})],ev:[[2.3,'launch',{}]]});
});after('4e2','4e');
/* ---------- 7-6b 혼자 찾아다니는 매캅 ---------- */
F.scene('7s3','C',{m:'dawn',cy:-70,cv:260,kr:'void',mus:'search',amb:'sky',t0:80,hand:.05,pre:.8,post:.8,side:1,noocc:1},$=>{
  const P=t=>[-26+t*10.5,2+Math.sin(t*.9)*1.1,-8-t*3.2];
  $.s(5.6,(t,L,s)=>{const q=P(t);L.cam=[q[0]+7.5-t*.5,q[1]+1.1,q[2]+6.2];L.at=[q[0]+.8,q[1]+.3,q[2]];L.fov=40;},{x:[X.fly('mec',KF(P,5.6),{jl:2.2})],ev:[[0,'jet',{t1:5}]]});
  const HV=(o)=>X.fly('mec',KF(t=>[0,.14*Math.sin(t*1.5),0],9),{yaw:160,keys:[[0,o||'stand'],[9,o||'stand']],tilt:[[0,-6],[9,-6]],jl:1.6});
  $.s(4.4,{c:[[.55,2.25,3.5],[.45,2.22,3.1]],a:[[0,1.98,0],[0,2.0,0]],f:[32,28]},{x:[HV(),{f:(t)=>{A.mec.head([10*ss(2.9,3.7,t)*-2.2,lerp(0,38,ss(.2,.9,t))-lerp(0,74,ss(1.4,2.2,t))+lerp(0,36,ss(2.8,3.5,t)),0]);}}],ev:[[.3,'gear',{}],[1.5,'gear',{}],[0,'hum',{}]]});
  $.s(5.4,{c:[[-4.6,2.0,10.5],[-7.5,2.8,17]],a:[[0,1.3,0],[0,1.9,0]],f:[34,37]},{x:[HV(),{f:(t)=>{const k=ss(.8,1.8,t);A.mec.hand('R',{p:[lerp(.34,.10,k),lerp(.94,1.28,k),lerp(-.04,-.34,k)],e:[1,-.4,.2],f:[-.9,.1,-.3],t:[0,.9,.1],c:lerp(50,88,k)});A.mec.head([-20,0,0]);}}]});
});after('7s3','7s2');
/* ---------- 7-7b 동상 ---------- */
F.scene('7r2','C',{m:'morning',st:0,kr:'void',mus:'rebuild',amb:'city',t0:90,hand:.05,pre:.7,post:.8,side:1,nofx:1,noocc:1,xa:[KID]},$=>{
  const SP=[0,0,-5.2],PH=1.35;
  const ST=F.statue={f:(t,L,s)=>{const g=F.prop('ped',()=>{const G=new T3.Group(),st=new T3.MeshStandardMaterial({color:col(0x8d8a84),roughness:.8}),bx=(w,h,d,y)=>{const m=new T3.Mesh(new T3.BoxGeometry(w,h,d),st);m.position.y=y;m.castShadow=m.receiveShadow=true;G.add(m);};bx(3.4,.22,3.4,.11);bx(2.9,.22,2.9,.33);bx(2.0,.80,2.0,.84);bx(2.3,.12,2.3,1.29);
      const c=document.createElement('canvas');c.width=1024;c.height=420;const x=c.getContext('2d'),gr=x.createLinearGradient(0,0,1024,420);gr.addColorStop(0,'#5a3f1f');gr.addColorStop(.5,'#8a6533');gr.addColorStop(1,'#4b3418');x.fillStyle=gr;x.fillRect(0,0,1024,420);x.strokeStyle='#e9c98a';x.lineWidth=10;x.strokeRect(22,22,980,376);x.fillStyle='#ffe9bd';x.textAlign='center';x.font='150px "Black Han Sans","Noto Sans CJK KR"';x.fillText('KR2.0',512,190);x.font='74px "Black Han Sans","Noto Sans CJK KR"';x.fillText('부르면, 돌아온다.',512,320);
      const tx=new T3.CanvasTexture(c);tx.encoding=T3.sRGBEncoding;tx.anisotropy=8;const pl=new T3.Mesh(new T3.PlaneGeometry(1.56,.64),new T3.MeshStandardMaterial({map:tx,roughness:.45,metalness:.5}));pl.position.set(0,.84,1.005);G.add(pl);
      for(let i=0;i<64;i++){const a=(S(i,1)-.5)*3.0,r=1.55+S(i,2)*.55,px=Math.sin(a)*r,pz=Math.cos(a)*r,h=.10+.16*S(i,3),sm=new T3.Mesh(new T3.CylinderGeometry(.006,.008,h,5),F._fg||(F._fg=new T3.MeshStandardMaterial({color:col(0x3f7a35),roughness:.9}))),cl=[0xf2f2f2,0xf7c948,0xe4572e,0xb277e0,0xff8fb8][i%5];sm.position.set(px,.22+h/2,pz);sm.rotation.set((S(i,4)-.5)*.7,0,(S(i,5)-.5)*.7);const k='_f'+(i%5),hd=new T3.Mesh(new T3.SphereGeometry(.045,9,7),F[k]||(F[k]=new T3.MeshStandardMaterial({color:col(cl),roughness:.8})));hd.scale.y=.6;hd.position.set(px+(S(i,5)-.5)*-.1*h*4,.22+h,pz);hd.castShadow=true;G.add(sm,hd);}
      G.traverse(q=>{q.frustumCulled=false;});return G;});g.position.set(...SP);
    const a=A.k1;if(!a)return;SZ(a,1.7);a.g.visible=true;act(a,0,[[0,'stand'],[9,'stand']],[SP[0],SP[1]+PH,SP[2]],180,{});a.hand('R',{p:[.24,1.86,-.16],e:[1,-.4,.2],f:[0,1,-.10],t:[-1,0,.1],c:[88,88,88,6]});a.head([-10,0,0]);a.joint(0x3a2410,.10);F.lamp([2.4,5.6,-.6],[1,.84,.60],8,11);F.lamp([-2.6,4.2,-1.4],[1,.90,.72],3.5,9);}};
  const HOLD={f:(t,L,s)=>{const c=F.civ[1];if(!s.st.c1)return;c.g.updateMatrixWorld(true);const k=s.o.put;c.hand('R',{p:[.12,lerp(1.05,.55,k?ss(k,k+.5,t):0),-.42],e:[1,-.4,.2],f:[-.2,.1,-1],t:[-.3,.9,0],c:50});c.g.updateMatrixWorld(true);const w=c.pos('WristR'),g=F.prop('bq',()=>{const G=new T3.Group();for(let i=0;i<9;i++){const sm=new T3.Mesh(new T3.CylinderGeometry(.005,.007,.26,5),new T3.MeshStandardMaterial({color:col(0x3f7a35)})),hd=new T3.Mesh(new T3.SphereGeometry(.036,9,7),new T3.MeshStandardMaterial({color:col([0xb277e0,0xd9b3ff,0xffffff][i%3]),roughness:.8})),a=i*2.4,r=.02+.012*i;sm.position.set(Math.cos(a)*r*.5,0,Math.sin(a)*r*.5);sm.rotation.set(Math.sin(a)*r*2,0,-Math.cos(a)*r*2);hd.position.set(Math.cos(a)*r*1.1,.14,Math.sin(a)*r*1.1);hd.castShadow=true;G.add(sm,hd);}G.traverse(x=>{x.frustumCulled=false;});return G;});if(k&&t>k+.5){g.position.set(.55,.56,-3.55);g.rotation.set(1.2,.4,.2);}else{g.position.set(w.x,w.y+.10,w.z);g.rotation.set(.3,0,0);}}};
  $.s(5.6,{c:[[1.5,1.05,-.9],[1.9,1.5,1.3]],a:[[0,.95,-4.2],[0,4.0,-5.2]],f:[40,45],e:'io'},{x:[ST,X.traffic&&{f:()=>{}},F.placeT('도시','한 달 뒤',.6,4.8)]});
  $.at('c1',3.4,2.0,0,{a:'idle',look:[0,3,-5]});
  $.s(4.4,{c:[[3.5,.72,-.9],[3.2,.72,-1.2]],a:[[.9,.72,-2.7],[.75,.70,-3.0]],f:[42,38]},{put:2.3,mv:{c1:{x:.75,z:-2.7,c:'Jog',t0:0,t1:1.7,end:10}},x:[ST,HOLD],ev:[[3.0,'chime',{g:.12}]]});
  $.at('c1',.75,-2.6,0,{a:'idle',look:[0,4,-5]}).at('c0',-1.9,-.4,0,{a:'idle',look:[0,4,-5]}).at('c2',2.5,.3,8,{a:'idle',look:[0,4,-5]}).at('c3',-.5,.9,0,{a:'clip',c:'Idle',look:[0,4,-5]}).at('c4',-3.6,1.2,-12,{a:'idle',look:[0,4,-5]}).at('c5',3.9,1.8,14,{a:'idle',look:[0,4,-5]}).at('nova',.9,5.4,4,{g:0,look:[0,4.2,-5]}).at('mec',-1.1,5.8,-4,{g:0,a:'stand',free:1,look:[0,4.2,-5]});
  $.s(3.8,{c:[[1.5,2.5,-4.4],[1.1,2.6,-4.2]],a:[[0,1.15,1.6],[.1,1.2,2.2]],f:[48,44]},{x:[ST]});
  const pk=(k,a,b)=>({f:(t)=>{const q=ss(a,b,t),z=W(k),m=k==='mec';z.hand('R',{p:[lerp(.28,m?.16:.25,q),lerp(.9,m?1.40:1.27,q),lerp(-.05,-.42,q)],e:[1,-.5,.2],f:[-.1,1,-.1],t:[-1,0,.1],c:[88,88,88,8]});}});
  $.s(4.2,['mcu','nova',{a:22,f:33,f2:28}],{x:[ST,pk('nova',.9,1.7)],ev:[[1.7,'chime',{g:.1}]]});
  $.s(4.2,['mcu','mec',{a:-24,f:36,f2:32}],{x:[ST,pk('mec',1.0,2.0)],one:{mec:{lks:[[0,'nova'],[2.0,[-.9,2.0,4.6]],[3.2,[0,4.2,-5]]]},nova:{a:'none'}},ev:[[1.1,'gear',{}]]});
  $.s(5.0,{c:[[-.1,1.5,9.6],[-.1,1.9,11.2]],a:[[0,2.7,-5.2],[0,3.1,-5.2]],f:[36,38]},{x:[ST,pk('nova',-2,-1),pk('mec',-2,-1)]});
});after('7r2','7r');
})();
