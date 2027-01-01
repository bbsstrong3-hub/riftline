/* 6부 (뒤): 형제, 공중전, 갑판, 주포, 사령관, 폭탄 */
'use strict';
(function(){const X=F.X,{E,lerp,ss,S,sat,N,act,clash}=F.hp,A=F.hp.A,fv=F.fv,Y=F.yawTo,add=F.vadd,D=Math.PI/180,T3=THREE;
const KF=(f,d)=>Array.from({length:Math.ceil(d*12)+3},(_,i)=>[i/12,f(i/12)]);const RED=[13,3,1],VIO=[4.2,.8,13];
const fort=F.fortZ;
const g1=(v,t,d)=>v==null?d:typeof v==='function'?v(t):v;
const SHIP=(o)=>{o=o||{};return {f:(t,L,s)=>{const T=s.T+t;F.ship2(g1(o.p,t,[0,0,0]),g1(o.y,t,90),g1(o.pt,t,0),g1(o.r,t,0)+Math.sin(T*1.7)*1.6,9);},ev:[[0,'ship',{t1:99}]]};};
const FLY=(k,p,o)=>{o=o||{};const f=typeof p==='function'?p:t=>[p[0]+.25*Math.sin(t*1.3+(k==='kr'?0:2)),p[1]+.22*Math.sin(t*1.9+(k==='kr'?1:3)),p[2]+.2*Math.sin(t*.9)];return X.fly(k,KF(f,o.d||9),Object.assign({yaw:-90,tilt:-72,pose:'superP',jl:1.8},o));};
const PF=(o)=>F.puffs((o&&o.n)||30,(o&&o.b)||[150,18,90],Object.assign({v:[-95,0,0],z:26,at:[0,-34,0],a:.26,c:[1.0,.74,.60]},o||{}));
const jet1=(k,l)=>({f:(t,L,s)=>{const a=F.who(k);if(!a||!a.g.visible)return;for(const f of['L','R']){const e=a.pos('Foot'+f),b=a.pos('LowerLeg'+f);F.jet([e.x,e.y,e.z],F.vnrm([e.x-b.x,e.y-b.y,e.z-b.z]),1,s.T+t,{l:l||1.7,w:.22,c:k==='kr'?[3.2,.5,11]:[12,3.2,1]});}}});
const A_=k=>F.who(k),HEATX=(q)=>({f:(t,L,s)=>{const a=A.mec,c=a.pos('Chest');F.lamp([c.x,c.y+.4,c.z+1.4],[1,.5,.2],8*q,7);}});
/* ---------- 6-4 형제 ---------- */
const roof=F.roofProp=()=>F.prop('roof',()=>{const G=new T3.Group(),M=F.city.M,b=(m,w,h,d,x,y,z,s)=>{const q=new T3.Mesh(F.uvBox(new T3.BoxGeometry(w,h,d),s||2),m);q.position.set(x,y,z);q.castShadow=q.receiveShadow=true;q.frustumCulled=false;G.add(q);return q;};b(M.conc,26,.5,18,0,-.25,0,2.4);b(M.w1,25.4,46,17.4,0,-23.5,0,3);for(let i=0;i<7;i++)for(const z of[-8.74,8.74])b(M.dark,24.4,1.7,.12,0,-3.2-i*3.6,z,2);for(let i=0;i<7;i++)for(const x of[-12.74,12.74])b(M.dark,.12,1.7,16.4,x,-3.2-i*3.6,0,2);for(const z of[-8.8,8.8])b(M.conc,26,.62,.4,0,.31,z,1.6);for(const x of[-12.8,12.8])b(M.conc,.4,.62,18,x,.31,0,1.6);b(M.ac,2.6,1.35,1.3,-3.2,.72,-3.1);b(M.ac,2.2,1.2,1.3,5.4,.64,-5.6);b(M.ac,2.2,1.2,1.3,8.1,.64,-5.6);b(M.dark,2.0,.06,.9,-3.2,1.42,-3.1);b(M.w1,4.6,3.0,3.6,8.6,1.5,4.6,2);b(M.dark,1.0,2.1,.08,6.24,1.05,4.6);{const q=new T3.Mesh(new T3.CylinderGeometry(1.5,1.5,2.5,28),M.tank);q.position.set(-9.4,2.0,-4.6);q.castShadow=true;G.add(q);for(const s of[-1,1])for(const r of[-1,1])b(M.dark,.12,.9,.12,-9.4+s,.4,-4.6+r);}{const q=new T3.Mesh(new T3.CylinderGeometry(.06,.1,8,10),M.pole);q.position.set(11,4,-7);q.castShadow=true;G.add(q);const l=new T3.Mesh(new T3.SphereGeometry(.16,12,10),new T3.MeshBasicMaterial({color:new T3.Color(9,.9,.4)}));l.position.set(11,8.1,-7);G.add(l);}G.traverse(x=>{x.frustumCulled=false;});return G;});
const RF={f:(t,L,s)=>{roof();F.put(0,[11,8.1,-7],2.6,RED,.45*(.5+.5*Math.sin((s.T+t)*3)));}};
F.scene('6d','C',{m:'dawn',cy:-60,cv:34,kr:'void',mus:'brothers',amb:'sky',t0:30,hand:.05,pre:.9,post:1.0,side:1,noocc:1,axis:['kr','mec'],xa:[RF,X.aura('kr',.55)]},$=>{
  const cr=(f,yw)=>({pre:s=>{s.skip=Object.assign(s.skip||{},{kr:1,mec:1});if(!s.st.mec)s.st.mec={x:0,z:0,y:0,yaw:0,a:'idle',g:0};},f:(t,L,s)=>{const p=f(t),v=fv(yw);act(A.kr,0,[[0,'hold'],[9,'hold']],p,yw,{tilt:[0,0,0]});act(A.mec,0,[[0,'hang'],[9,'hang']],[p[0]+v[0]*.55,p[1]+.62,p[2]+v[2]*.55],yw+90,{tilt:[70,0,0]});A.kr.hand('L',{p:[-.34,1.02,-.44],e:[-1,-.4,.2],f:[.2,.1,-1],t:[0,1,0],c:20});A.kr.hand('R',{p:[.34,1.02,-.44],e:[1,-.4,.2],f:[-.2,.1,-1],t:[0,1,0],c:20});s.P.kr={x:p[0],y:p[1],z:p[2],yaw:yw};s.P.mec=s.P.kr;}});
  $.at('kr',0,0,0,{g:0}).at('mec',0,0,0,{g:0,pw:0,free:1});
  $.s(6.2,{c:[[-18,6.0,16],[-12.5,4.0,11.5]],a:[[0,4.5,0],[0,1.6,0]],f:[42,38]},{x:[cr(t=>[0,lerp(13,.02,E.out(sat(t/4.6))),lerp(8,-.4,E.out(sat(t/4.6)))],-28),jet1('kr',2.0)],ev:[[0,'jet',{t1:4.6}],[4.5,'metal',{g:.25}]]});
  // 기대어 앉힘
  $.at('mec',-3.2,-1.95,180,{g:0,a:'sitU',pw:0,free:1,hd:[16,0,0]}).at('kr',-2.9,-.35,Y(-2.9,-.35,-3.2,-1.95),{g:0,a:'knees',look:'mec'});
  $.s(3.6,{c:[[1.2,1.35,1.2],[.6,1.3,.8]],a:[[-3.1,.95,-1.3],[-3.1,.95,-1.3]],f:[36,33]},{ev:[[1.2,'metal',{g:.15}]]});
  const on=(a,b,k)=>(t,L,s)=>{s.st.mec.pw=(k||1)*ss(a,b,t)*(Math.sin(t*37)>-.4||t>b?1:.25);s.st.mec.hd=[lerp(16,-4,ss(a+.2,b+.5,t)),0,0];};
  $.say('E31',{c:[[-2.3,1.05,-.15],[-2.45,1.08,-.35]],a:[[-3.2,1.12,-2.05],[-3.2,1.14,-2.05]],f:[34,29]},{pre:1.9,post:.8,one:{kr:{a:'none'}},b:on(.5,1.5),ev:[[.5,'powerup',{g:.25,d:1}],[1.0,'beep',{g:.2}]]});
  $.set('mec',{pw:1,hd:[-4,0,0],look:'kr'});
  $.say('E32',{c:[[-3.75,1.25,-2.0],[-3.65,1.28,-1.85]],a:[[-2.9,1.45,-.35],[-2.9,1.47,-.35]],f:[34,30]},{pre:.7,post:.9,one:{mec:{a:'none'}}});
  $.say('E33',{c:[[-2.45,1.08,-.3],[-2.55,1.1,-.45]],a:[[-3.2,1.14,-2.05],[-3.2,1.14,-2.05]],f:[30,26]},{pre:1.2,post:1.2,one:{kr:{a:'none'}}});
  // 자기 손을 봄
  const pal={f:(t,L,s)=>{const k=ss(.2,1.0,t)*(1-ss(99,100,t)),j=Math.sin(t*23)*.008*k;A.mec.hand('R',{p:[lerp(.04,.10,k)+j,lerp(.62,.84,k)+j,lerp(-.24,-.44,k)],e:[1,-.5,.2],f:[-.1,.75,-.5],t:[1,.1,0],c:18});}};
  $.say('E41',{c:[[-1.6,1.2,-.9],[-1.75,1.2,-1.0]],a:[[-3.15,1.02,-2.1],[-3.15,1.05,-2.1]],f:[34,30]},{pre:1.3,post:.9,one:{kr:{a:'none'},mec:{lks:[[0,[-2.9,.9,-2.6]],[2.4,[-2.9,1.2,-.35]]],look:null}},x:[pal]});
  const sh=(a)=>({f:(t)=>{const k=ss(a,a+.9,t),c=A.mec.pos('UpperArmR');A.kr.g.updateMatrixWorld(true);const q=A.kr.g.worldToLocal(new T3.Vector3(c.x,c.y+.12,c.z+.08));A.kr.hand('L',{p:[lerp(-.25,q.x,k),lerp(.5,q.y,k),lerp(-.22,q.z,k)],e:[-1,-.3,.2],f:[.1,-.3,-1],t:[1,.1,0],c:24});}});
  $.say('E42',{c:[[.5,1.35,-1.7],[.1,1.35,-1.6]],a:[[-3.0,1.15,-1.15],[-3.0,1.15,-1.15]],f:[34,30]},{pre:1.3,post:1.3,x:[sh(.3)],ev:[[1.0,'metal',{g:.14}]]});
  // 나란히 앉아
  $.at('kr',-.9,8.55,180,{g:0,a:'perch',y:.62,look:[0,0,60]}).at('mec',1.0,8.55,180,{g:0,a:'perch',y:.62,pw:1,free:1,look:[3,1,60]});const SH=X.sitH('kr mec');
  $.s(5.2,{c:[[.1,2.6,2.2],[.1,2.0,3.4]],a:[[.05,1.3,12],[.05,1.3,12]],f:[40,36]},{x:[SH]});
  $.say('F25',{c:[[2.2,1.5,10.6],[2.05,1.5,10.45]],a:[[.9,1.55,8.5],[.9,1.55,8.5]],f:[32,28]},{pre:1.0,post:.9,one:{mec:{lks:[[0,[6,-4,60]],[1.2,[-.9,1.9,8.9]]],look:null}},x:[SH]});
  $.say('F26',{c:[[-2.1,1.55,10.6],[-1.95,1.55,10.45]],a:[[-.8,1.6,8.5],[-.8,1.6,8.5]],f:[32,28]},{pre:.9,post:1.6,one:{kr:{lks:[[0,[0,2,50]],[.5,'mec']],look:null}},x:[SH]});
  $.s(3.8,{c:[[.05,1.9,13.6],[.05,1.8,12.9]],a:[[.05,1.25,8.4],[.05,1.25,8.4]],f:[36,33]},{x:[SH,{f:(t,L,s)=>{const k=ss(.5,1.3,t);A.mec.hand('R',{p:[.18,lerp(.62,.98,k),lerp(-.40,-.48,k)],e:[1,-.5,.2],f:[-.1,.8,-.5],t:[1,.1,0],c:lerp(14,88,ss(1.7,2.3,t))});}}],ev:[[1.9,'gear',{g:.3}]]});
  // 일행이 옴
  $.at('spec',5.0,1.0,90,{g:1,look:[-.3,1.6,3]}).at('bast',4.4,2.6,90,{g:1,look:[-.3,1.6,3]}).at('med',5.6,-.8,90,{g:0,look:[-.3,1.6,3]}).at('kr',-1.9,.5,-90,{g:0,a:'stand',y:0,look:null}).at('mec',-.6,2.4,-90,{g:0,a:'stand',y:0,pw:1,free:1,look:'nova'}).at('nova',3.4,1.9,90,{g:1,look:'mec'});
  const sp=SHIP({p:t=>[3,8.4+.2*Math.sin(t),-3],y:200});
  $.s(3.0,{c:[[-5.2,1.5,6.4],[-4.8,1.5,6.0]],a:[[1.6,2.0,1.6],[1.6,1.8,1.6]],f:[46,44]},{x:[sp],mv:{nova:{x:.9,z:2.3,c:'Walk'}}});
  const shk={f:(t,L,s)=>{const k=ss(.2,.9,t),m=ss(1.3,2.3,t);A.nova.hand('R',{p:[lerp(.25,.12,k),lerp(.85,1.16,k),lerp(-.05,-.50,k)],e:[1,-.5,.2],f:[0,.05,-1],t:[-.5,.8,0],c:16});A.nova.g.updateMatrixWorld(true);A.mec.g.updateMatrixWorld(true);const w=A.nova.pos('WristR'),q=A.mec.g.worldToLocal(new T3.Vector3(w.x-.20,w.y+.02,w.z));A.mec.hand('R',{p:[lerp(.34,q.x,m),lerp(.94,q.y,m),lerp(-.04,q.z,m)],e:[1,-.5,.2],f:[0,0,-1],t:[-.4,.9,0],c:lerp(50,30,m)});}};
  $.set('nova',{x:.62,z:2.35,yaw:90,g:0});
  $.s(3.6,{c:[[.2,1.5,5.0],[.1,1.5,4.6]],a:[[.05,1.45,2.35],[.05,1.45,2.35]],f:[36,32]},{x:[shk],one:{kr:{a:'none'},spec:{a:'none'},bast:{a:'none'},med:{a:'none'}},ev:[[2.2,'metal',{g:.16}],[2.3,'heart',{}]]});
  $.say('F06',['mcu','spec',{a:-22}],{pre:.5,post:.8,x:[sp],one:{spec:{look:'bast'}}});
  $.say('F05',['low','mec',{a:22,f:36}],{pre:.7,post:.8,set:{mec:{look:[0,20,60]}},one:{nova:{a:'none'},kr:{a:'none'}}});
  $.off('spec','bast','med','nova','kr','mec');
  $.s(4.6,{c:[[-9,1.2,7.5],[-8.6,1.6,7.8]],a:[[0,4,0],[10,18,34]],f:[50,46]},{x:[SHIP({p:t=>[lerp(3,20,Math.pow(sat((t-.4)/4),2)),lerp(8.4,26,Math.pow(sat((t-.4)/4),1.6)),lerp(-3,90,Math.pow(sat((t-.4)/4),2.2))],y:t=>lerp(200,372,E.io(sat(t/2.6))),pt:t=>12*ss(1,2.4,t)}),X.fly('kr',[[0,[-2,0,3.6]],[.5,[-2,0,3.6]],[2.0,[0,17,26],'in'],[4.6,[16,30,110]]],{yaw:180,keys:[[0,'duck'],[.45,'duck'],[.65,'superP','out'],[9,'superP']],tilt:[[0,0],[.5,0],[1.1,-60],[9,-72]],jl:2}),X.fly('mec',[[0,[-.6,0,2.4]],[.8,[-.6,0,2.4]],[2.3,[2.5,16,24],'in'],[4.6,[20,26,104]]],{yaw:180,keys:[[0,'duck'],[.75,'duck'],[.95,'superP','out'],[9,'superP']],tilt:[[0,0],[.8,0],[1.4,-60],[9,-72]],jl:2})],ev:[[.5,'launch',{}],[.8,'launch',{}],[.6,'mus',{k:'dog'}]]});
});
/* ---------- 6-5 공중전 ---------- */
F.scene('6e','C',{m:'skyw',cy:-110,cv:900,kr:'void',mus:'dog',amb:'sky',t0:20,hand:.16,pre:.3,post:.45,side:1,noocc:1,xa:[X.aura('kr',.8)]},$=>{
  const WN=(k,y)=>$.at(k,3.4,-1.82,-38,{y:y||-1.38,g:0,look:[14,1.5,-14]}),WC=(f0,f1,o)=>({c:[[5.5,.42,-3.9],[5.3,.40,-3.7]],a:[[3.45,.16,-1.8],[3.45,.17,-1.8]],f:[f0||28,f1||26]});
  $.at('kr',0,0,-90,{g:0}).at('mec',0,0,-90,{g:0,pw:1,free:1});const KP=[9,3.4,-10],MP=[7,2.4,10.5];
  const both=()=>[FLY('kr',KP),FLY('mec',MP)];
  $.s(5.0,{c:[[46,-10,30],[27,1,24]],a:[[2,-4,0],[2,1,0]],f:[40,36]},{x:[SHIP({r:t=>lerp(-16,2,ss(0,2,t))}),PF({n:40,a:.4})].concat(both())});
  // 나타난 적
  const ec=(i,o)=>t=>[lerp(260,-120,sat((t-.1*i)/3.9)),lerp(34,4+(i%3)*5,ss(0,2.6,t))+(i%2)*3,lerp(-96,-26+((i*17)%44),ss(.2,3.2,t))+Math.sin(t*1.4+i)*3];
  WN('nova');$.say('F07',WC(),{pre:.35,post:.3,x:[SHIP({r:-3}),PF()],R:3});$.off('nova');
  const gunN=(t0,t1,to,k)=>X.strm((t)=>[8.5,-.9,k||1.2],to,t0,t1,{r:15,c:[8,10,14],v:320});
  $.s(3.8,{c:[[-27,7.5,9],[-24,6.5,8]],a:[[16,2.5,-7],[18,2,-7]],f:[44,42]},{x:[SHIP({r:t=>-14*Math.sin(t*1.6)}),PF()].concat(both(),[0,1,2,3,4].map(i=>X.craft(i,ec(i),{k:6})),[X.strm(t=>ec(0)(t),[6,0,0],.9,2.3,{sp:9,c:RED}),X.strm(t=>ec(2)(t),[4,1,-4],1.3,2.8,{sp:9,c:RED,q:1}),gunN(1.0,2.6,t=>ec(1)(t+.1)),X.boom([30,10,-22],2.35,7,{dust:0})])});
  WN('bast');$.say('F08',WC(),{pre:.15,post:.25,x:[SHIP({r:5}),PF()],R:3,hand:.35});$.off('bast');
  const rl=t=>lerp(0,360,E.io(sat((t-.55)/1.35)));
  $.s(3.2,{c:[[24,2.5,24],[20,1.5,22]],a:[[2,1,0],[1,1,0]],f:[42,40]},{x:[SHIP({r:rl,p:t=>[0,2*Math.sin(sat((t-.5)/1.5)*Math.PI),0]}),PF(),X.craft(0,t=>[lerp(-90,60,t/3.2),7+2*Math.sin(t*3),-12],{k:5}),X.craft(1,t=>[lerp(-110,52,t/3.2),-7,13+2*Math.sin(t*2.4)],{k:5}),X.strm(t=>[lerp(-90,60,t/3.2)+6,7,-12],t=>[40,0,0],.3,2.2,{sp:7,c:RED,w:.14}),X.strm(t=>[lerp(-110,52,t/3.2)+6,-7,13],t=>[40,1,1],.5,2.4,{sp:7,c:RED,w:.14,q:1})],ev:[[.5,'whooshfly',{}]]});
  WN('spec');$.say('F09',WC(28,24),{pre:.1,post:.3,x:[SHIP({r:t=>8*Math.sin(t*5)}),PF()],R:3,hand:.55,b:(t,L,s)=>{s.st.spec.hd=[6*Math.sin(t*9),10*Math.sin(t*6.3),9*Math.sin(t*5)];}});$.off('spec');
  // 매캅이 올라타 뜯어냄
  const cA=t=>[2+t*.6,0,0];
  $.s(3.4,{c:[[9,5.5,11],[7.5,4.8,10]],a:[[1,2.2,0],[1,2.0,0]],f:[42,39]},{x:[X.craft(0,t=>[0,Math.sin(t*2)*.3,0],{k:7,yaw:90,pt:0,roll:t=>6*Math.sin(t*3)+14*ss(2.0,3,t),q:1}),PF({at:[0,-30,0]}),{pre:s=>{s.skip=Object.assign(s.skip||{},{mec:1,kr:1});},f:(t,L,s)=>{const k=sat(t/.7),p=[lerp(-14,-.4,E.in(k)),lerp(9,2.15,E.in(k)),lerp(5,0,k)];act(A.mec,t,[[0,'superP'],[.5,'superP'],[.72,'land','in3'],[1.0,'land'],[1.3,'up','io'],[1.6,'slam','in3'],[1.9,'slam'],[2.3,'up','io'],[2.6,'slam','in3'],[9,'slam']],p,-90,{tilt:[t<.6?-50:0,0,0]});A.kr.g.visible=false;s.P.mec={x:p[0],y:p[1],z:p[2],yaw:-90};[1.58,2.58].forEach((h,i)=>{const u=t-h;if(u>0){const q=[p[0]+1.1,p[1]+.1,p[2]];F.sparks(q,31+i,[-.6,1,0],u,{n:60,sp:9,life:.9,w:.02});F.chunks(q,33+i,u,{n:30,sp:7,s:.14});F.put(5,q,2.4*Math.exp(-u*6),[15,8,3],1,{f:i});}if(u>.1)X.fire([p[0]+1.2,p[1]-.2,p[2]],.9,{sm:0}).f(t,L,s);});}},HEATX(.5)],ev:[[.7,'metal',{g:1}],[1.58,'clash',{k:2}],[2.58,'clash',{k:2.4}],[2.6,'glass',{g:.7}]],sh:[[.7,.8,4],[1.58,.7,5],[2.58,.9,5]]});
  $.s(2.0,{c:[[14,4,12],[13,4,11]],a:[[0,1,0],[3,0,0]],f:[44,42]},{x:[X.craft(0,t=>[t*3,-t*t*6,0],{k:7,t1:1.0,yaw:90,pt:t=>-30*t,roll:t=>20+t*70,q:1}),PF({at:[0,-30,0]}),X.boom([2.4,-4,0],.95,9,{dust:0}),X.fly('mec',[[0,[-.4,2.1,0]],[.3,[-.4,2.1,0]],[1.0,[5,8,5],'out'],[2,[16,9,7]]],{yaw:-90,keys:[[0,'duck'],[.25,'duck'],[.5,'superP','out'],[9,'superP']],tilt:[[0,0],[.4,-20],[1,-70]],jl:2})],one:{kr:{a:'none'}}});
  $.say('F10',(t,L,s)=>{const h=A.mec.pos('Head');L.cam=[h.x+1.9,h.y+.35,h.z+1.25];L.at=[h.x,h.y,h.z];L.fov=34;},{pre:.5,post:.7,one:{kr:{a:'none'}},x:[FLY('mec',[0,0,0],{tilt:-62}),PF({at:[0,-30,0]})]});
  // 쏟아지는 미사일
  const ms=i=>t=>{const k=sat((t-.1*i)/3.4);return [lerp(210,20,k),lerp(20+S(i,3)*40,2+S(i,4)*6,k)+Math.sin(t*5+i)*3*(1-k),lerp((S(i,5)-.5)*130,(S(i,6)-.5)*10,k)+Math.cos(t*4+i*2)*4*(1-k)];};
  const MS=(n,f,t0,hide)=>({f:(t,L,s)=>{for(let i=0;i<n;i++){const u=t+(t0||0),p=f(i)(u),q=f(i)(u-.05),d=F.vnrm(F.vsub(p,q));if(hide&&hide(i,t,p))continue;F.put(0,p,2.6,RED,.8);F.put(1,F.vadd(p,d,.6),.22,[3,3,3.4],1,{d,l:1.9});for(let j=1;j<18;j++){const w=f(i)(u-j*.05);F.put(j%2?2:6,w,.6+j*.16,[.86,.80,.78],.5*(1-j/18),{f:(j*7+i*5+t*20)%63,r:j+i});}}},ev:[[0,'missile',{t1:99}]]});
  $.say('Z04',{c:[[-26,8,10],[-23,7,9]],a:[[20,4,-3],[22,4,-3]],f:[46,43]},{pre:.5,post:.9,x:[SHIP({r:3}),PF(),MS(14,ms,0)].concat(both()),ev:[[.2,'alarm',{}],[.4,'beep',{}],[.8,'beep',{}]]});
  $.say('F11',(t,L,s)=>{const h=A.kr.pos('Head');L.cam=[h.x+2.0,h.y+.4,h.z-1.3];L.at=[h.x,h.y,h.z];L.fov=34;},{pre:.3,post:.35,one:{mec:{a:'none'}},x:[FLY('kr',[0,0,0],{tilt:-60}),PF({at:[0,-30,0]})]});
  const HP=[24,2.5,0];$.s(4.0,{c:[[-22,9,14],[-17,7,13]],a:[[16,2,0],[18,2,0]],f:[46,44]},{x:[SHIP({r:0}),PF(),FLY('kr',t=>[lerp(9,17.5,E.out(sat(t/.8))),2,lerp(-10,0,E.out(sat(t/.8)))],{yaw:-90,tilt:[[0,-72],[.8,0]],keys:[[0,'superP'],[.5,'superP'],[.9,'press2','io'],[9,'press2']]}),FLY('mec',MP),X.hole(HP,.55,3.3,5.2,{lk:6,c1:[3.4,1.9,6.2],c2:[1.2,.25,4.2]}),MS(14,ms,1.2,(i,t,p)=>p[0]<26),{f:(t,L)=>{for(let i=0;i<14;i++){const T=.1*i+2.05-.0;const u=t-T+.3;if(u>0&&u<.35)F.put(4,HP,1+u*18,[6,2,15],.6*(1-u/.35),{f:.1});}}}],ev:Array.from({length:12},(_,i)=>[1.8+i*.1,'zap',{g:.5}])});
  // 형제가 함께
  const sp=(t)=>{const q=t*7;return [Math.cos(q),Math.sin(q)];};
  $.s(2.2,{c:[[7.5,2.5,6],[6.5,2.4,5.5]],a:[[0,1.2,0],[0,1.2,0]],f:[42,40]},{x:[PF({at:[0,-30,0]}),{pre:s=>{s.skip=Object.assign(s.skip||{},{mec:1,kr:1});},f:(t,L,s)=>{const q=Math.pow(t,1.5)*260,r=1.25,a=q*D,pk=[Math.sin(a)*r,0,Math.cos(a)*r],pm=[-Math.sin(a)*r,-.1,-Math.cos(a)*r];act(A.kr,0,[[0,'grab'],[9,'grab']],pk,q,{tilt:[-28*ss(.2,1.2,t),0,0]});act(A.mec,0,[[0,'grab'],[9,'grab']],pm,q+180,{tilt:[-28*ss(.2,1.2,t),0,0]});s.P.kr={x:pk[0],y:0,z:pk[2],yaw:q};s.P.mec={x:pm[0],y:0,z:pm[2],yaw:q+180};}},jet1('kr'),jet1('mec')],ev:[[.2,'whoosh',{k:2}],[.9,'whoosh',{k:2}],[1.5,'whooshfly',{}]]});
  const e3=i=>t=>[70+i*26+Math.sin(t*2+i)*2,3+i*2.5,-4+i*3];
  $.s(3.0,{c:[[30,10,38],[34,9,36]],a:[[40,3,0],[92,5,0]],f:[50,48]},{one:{mec:{a:'none'}},x:[PF(),X.fly('kr',KF(t=>[lerp(-30,190,Math.pow(sat((t-.2)/2.2),1.1)),lerp(1,9,sat((t-.2)/2.2)),lerp(-4,4,sat((t-.2)/2.2))],3),{yaw:-90,tilt:-84,roll:KF(t=>t*900,3),pose:'superP',jl:4})].concat([0,1,2].map(i=>X.craft(i,e3(i),{k:6,t1:[1.12,1.38,1.64][i],q:1})),[0,1,2].map(i=>X.boom(e3(i)([1.12,1.38,1.64][i]),[1.12,1.38,1.64][i],9,{dust:0}))),ev:[[.2,'whooshfly',{}]]});
  // 배에 달라붙은 로봇
  $.at('r0',0,0,0,{g:0}).at('r1',0,0,0,{g:0});WN('nova',-1.38);
  $.s(2.8,{c:[[8.6,3.6,-10.5],[8.0,3.3,-9.8]],a:[[2.6,1.0,-1.5],[2.6,1.0,-1.5]],f:[40,37]},{set:{nova:{g:0,look:[3.5,2.2,-4]}},one:{kr:{a:'none'},mec:{a:'none'}},x:[SHIP({r:t=>-6*Math.sin(t*2)}),PF(),{pre:s=>{s.skip=Object.assign(s.skip||{},{r0:1,mec:1});},f:(t,L,s)=>{const TG=1.5,u=t-TG;if(u<0)act(A_('r0'),t,[[0,'grab'],[.7,'wind','io'],[1.1,'slam','in3'],[1.5,'wind','io']],[3.6,.2,-3.7],180,{tilt:[10,0,0]});else act(A_('r0'),u,[[0,'hitG'],[9,'fall']],[3.6-u*4,.2+u*3-u*u*9,-3.7-u*16],180+u*400,{tilt:[u*200,0,0]});const e=sat((t-1.0)/.5),p=[lerp(-12,3.4,e)+Math.max(0,u)*2,lerp(6,.3,e)+Math.max(0,u)*1.5,lerp(-9,-4.9,e)-Math.max(0,u)*1];act(A.mec,t,[[0,'superP'],[1.35,'superP'],[1.5,'punch','in3'],[1.9,'punch'],[2.3,'guard','io'],[9,'guard']],p,t<1.4?-90:180,{tilt:[t<1.35?-60:0,0,0]});if(t<1.0)A.mec.g.visible=false;if(u>0)clash([3.5,1.6,-4.2],u,41,{k:2,dir:[0,.2,-1]});}},jet1('mec')],ev:[[1.1,'metal',{g:.8}],[1.5,'clash',{k:2.2}]],sh:[[1.1,.5,5],[1.5,.7,5]]});
  $.off('nova','r0','r1');
  // 구름 골짜기 추격
  const WL=(sg,sd)=>F.puffs(46,[150,34,13],{v:[-170,0,0],z:24,at:[20,-2,sg*33],a:.85,c:[.98,.66,.50],seed:sd}),CN=()=>[WL(-1,0),WL(1,7),PF({n:16,a:.3,v:[-170,0,0]})];
  const ch=(i)=>t=>[-46+i*9+6*Math.sin(t*.9+i),4+i*3+2.5*Math.sin(t*1.7+i*2),(i%2?-1:1)*(5+i*2)+4*Math.sin(t*1.3+i)];
  $.s(4.2,{c:[[-72,15,2],[-66,13,0]],a:[[0,1,0],[4,1,0]],f:[40,38]},{one:{kr:{a:'none'},mec:{a:'none'}},x:CN().concat([SHIP({r:t=>34*Math.sin(t*1.9),p:t=>[0,2*Math.sin(t*1.5),9*Math.sin(t*1.9)]})],[0,1,2].map(i=>X.craft(i,ch(i),{k:5.5,yaw:90,pt:0,roll:t=>26*Math.sin(t*1.5+i),q:i>0})),[0,1,2].map(i=>X.strm(t=>{const p=ch(i)(t);return [p[0]+6,p[1],p[2]];},t=>[60,2*Math.sin(t*1.5),9*Math.sin(t*1.9)],.2+i*.25,3.9,{sp:12,c:RED,w:.15,r:9,q:i>0}))),ev:[[0,'whooshfly',{}],[2.0,'whooshfly',{}]]});
  // KR3.0 이 위에 나타나 통째로 삼킴
  const c1=t=>[0,.4*Math.sin(t*3),0];
  $.s(3.6,{c:[[11,5.5,13],[9.5,5.0,12]],a:[[0,2.0,0],[0,1.6,0]],f:[44,40]},{one:{mec:{a:'none'}},x:CN().concat([{f:(t,L,s)=>{const k=1-ss(1.75,2.35,t);if(t<2.35)X.craft(0,c1,{k:5.5*Math.max(.05,k),yaw:90,pt:0,roll:t=>8*Math.sin(t*2)+t*t*9*ss(1.7,2.3,t),q:1}).f(t,L,s);}},{pre:s=>{s.skip=Object.assign(s.skip||{},{kr:1});},f:(t,L,s)=>{if(t<.5){A.kr.g.visible=false;return;}const u=t-.5,y=1.6+.4*Math.sin(t*3)+2.6*ss(1.5,2.2,t);act(A.kr,t,[[0,'land'],[.8,'land'],[1.1,'up','io'],[1.35,'slam','in3'],[1.7,'slam'],[2.1,'power','io'],[9,'power']],[-.2,y,0],-90,{});s.P.kr={x:-.2,y,z:0,yaw:-90};if(u<1)for(let i=0;i<20;i++){const a=i*2.4,r=.2+u*2.4*S(i,3);F.put(i%2?2:6,[-.2+Math.cos(a)*r,y+.3+S(i,4)*1.9,Math.sin(a)*r],.5+u*.9,[.010,.004,.03],.7*(1-u),{f:(i*7+t*30)%63,r:a});}}},X.hole([.2,.2,0],1.35,2.5,2.9,{lk:5,c1:[4,2.3,7.5],c2:[1.5,.3,5],in:.5}),jet1('kr')]),ev:[[.5,'void',{}],[1.35,'clash',{k:1.6}],[2.4,'boom',{z:1.4}]],sh:[[1.35,.8,4],[2.4,.9,4]]});
  // 매캅: 서로 부딪치게 함
  const h1=t=>[lerp(-60,0,sat(t/1.5)),3,lerp(-9,0,sat(t/1.5))],h2=t=>[lerp(64,1,sat(t/1.5)),4.5,lerp(10,0,sat(t/1.5))];
  $.s(3.2,{c:[[5,6,30],[3,5,27]],a:[[0,4,0],[0,5,0]],f:[50,46]},{one:{kr:{a:'none'}},x:[PF(),X.craft(0,h1,{k:6,t1:1.48}),X.craft(1,h2,{k:6,t1:1.48,q:1}),X.fly('mec',[[0,[0,3.4,0]],[1.15,[0,3.6,0]],[1.6,[0,16,2],'out'],[3.2,[1,19,3]]],{yaw:180,tilt:0,keys:[[0,'guard'],[1.0,'duck','io'],[1.25,'up','out'],[2.0,'guard','io'],[9,'guard']],jl:1.6}),X.boom([0,4,0],1.46,11,{dust:0})],ev:[[1.15,'launch',{}]]});
  // 바스티온이 옆문에서 쏨
  $.at('bast',3.4,-1.82,-25,{y:-1.40,g:1,a:'aim',aim:[22,2,-40]});
  $.s(2.6,{c:[[6.9,.75,-4.4],[6.6,.7,-4.1]],a:[[3.5,.05,-2.0],[3.5,.08,-2.0]],f:[38,34]},{R:4,one:{kr:{a:'none'},mec:{a:'none'}},x:[SHIP({r:t=>5*Math.sin(t*3)}),PF(),X.gun('bast',.2,26,13,[22,2,-40],{})],hand:.35});$.off('bast');
  const c9=t=>[lerp(90,18,sat(t/1.4)),8,lerp(-60,-22,sat(t/1.4))];
  $.s(2.4,{c:[[-16,5,-6],[-15,5,-5]],a:[[24,6,-26],[24,6,-26]],f:[46,44]},{one:{kr:{a:'none'},mec:{a:'none'}},x:[SHIP(),PF(),X.craft(0,c9,{k:6,t1:1.35}),X.strm([4.5,-.4,-2.4],t=>c9(t+.1),0,1.3,{r:14,sp:2,c:[14,8,3]}),X.boom([20,8,-24],1.33,10,{dust:0})]});
  // 요새
  const FF=(x,o)=>fort(t=>Object.assign({k:.9,c:.2,at:[g1(x,t),6,-10],y:-90,p:0,r:3},o||{}));
  $.say('F15',{c:[[-30,9,14],[-27,8,13]],a:[[30,7,-5],[34,9,-6]],f:[44,42]},{pre:1.9,post:1.1,vo:1,x:[SHIP({r:2}),PF({n:20,a:.2}),FF(t=>lerp(330,230,t/5)),X.smoke([250,40,-20],20,{n:9,a:.4})].concat(both()),ev:[[0,'ship',{t1:99}]]});
  const flak=(sd,n,b)=>({f:(t,L,s)=>{for(let i=0;i<n;i++){const T=i*.19+S(i,sd)*.1,u=t-T;if(u<0||u>2.2)continue;const p=[b[0]+(S(i,sd+1)-.5)*b[3]-u*34,b[1]+(S(i,sd+2)-.5)*b[4],b[2]+(S(i,sd+3)-.5)*b[5]];if(u<.16){F.put(5,p,5*(1-u/.16)+1,[15,8,3],1,{f:i,r:i});}for(let j=0;j<4;j++)F.put(j%2?2:6,[p[0]+Math.sin(j*2+i)*1.2*u,p[1]+Math.cos(j*3+i)*1.2*u,p[2]+Math.sin(j*5)*1.2*u],2.2+u*3.2,[.10,.09,.09],.6*(1-u/2.2),{f:(i*7+j*11+t*16)%63,r:i+j});}},ev:Array.from({length:Math.floor(n*.7)},(_,i)=>[i*.19*1.4,'boom',{z:.9,far:i%3?1:0}]),sh:Array.from({length:n},(_,i)=>[i*.19,.28,7])});
  $.s(4.4,{c:[[-22,6.5,13],[-19,5.5,12]],a:[[18,3,-3],[20,3,-3]],f:[48,46]},{x:[SHIP({r:t=>20*Math.sin(t*2.2),p:t=>[0,2.5*Math.sin(t*1.6),3*Math.sin(t*2.2+1)]}),PF({n:20}),FF(t=>lerp(205,140,t/4.4)),flak(3,22,[34,3,0,60,26,44]),FLY('kr',t=>[9,3.4+2*Math.sin(t*2),-10+2*Math.cos(t*1.7)]),FLY('mec',t=>[14+2*Math.sin(t),1+2*Math.sin(t*2.3),8])].concat([0,1,2].map(i=>X.strm(t=>[lerp(205,140,t/4.4)-20+i*18,9,-30+i*6],[2,2,0],.2+i*.3,3.6,{sp:16,c:RED,w:.16,r:9,q:i>0}))),ev:[[1.2,'whooshfly',{}],[3.0,'whooshfly',{}]]});
  // 배 밑으로 파고듦
  const un=t=>[lerp(-150,40,E.io(sat(t/4.2))),lerp(-34,-31,ss(0,2,t))+lerp(0,34,Math.pow(sat((t-2.9)/1.5),2)),lerp(-4,-44,ss(2.6,4.2,t))];
  $.s(4.4,(t,L,s)=>{const q=un(t);L.cam=[q[0]-24,q[1]+4+2*Math.sin(t),q[2]+12];L.at=[q[0]+12,q[1]+4,q[2]-2];L.fov=50;},{R:20,x:[{f:(t,L,s)=>{fort({k:1,c:.2,at:[0,0,0],y:-90}).f(t,L,s);}},{f:(t,L,s)=>{const q=un(t),b=un(t+.1),v=F.vsub(b,q);F.ship2(q,Math.atan2(v[0],v[2])/D,Math.atan2(v[1],Math.hypot(v[0],v[2]))/D,18*Math.sin(t*2),9);}},X.fly('mec',KF(t=>{const q=un(t+.22);return [q[0]+7,q[1]-1,q[2]+4];},4.4),{jl:2.2}),X.fly('kr',KF(t=>{const q=un(t+.1);return [q[0]+4,q[1]+1.5,q[2]-8];},4.4),{jl:2.2})],ev:[[0,'ship',{t1:99}],[.5,'whooshfly',{}],[2.9,'whooshfly',{}]]});
});
})();
