/* 덧붙인 장면 3: 2부 KR1.0 의 여름, 5부 사람 방패, 7부 사령관 */
'use strict';
(function(){const X=F.X,{E,lerp,ss,S,sat,N,act,clash}=F.hp,A=F.hp.A,fv=F.fv,Y=F.yawTo,add=F.vadd,D=Math.PI/180,T3=THREE,W=F.who;
const KF=(f,d)=>Array.from({length:Math.ceil(d*12)+3},(_,i)=>[i/12,f(i/12)]),col=h=>new T3.Color(h).convertSRGBToLinear();
/* ---------- 2-3b 그해 여름 ---------- */
F.scene('2c2','C',{m:'morning',st:0,kr:'one',mus:'past',amb:'city',t0:10,hand:.06,pre:.6,post:.6,side:1,nofx:1,noocc:1,xa:[F.kid]},$=>{
  const car=(i,x,z,y)=>{const c=F.city.cars[i];c.position.set(x,0,z);c.rotation.set(0,y*D,0);};
  // 횡단보도
  $.at('kr',-1.6,-3.4,0,{g:0,a:'stand',pw:1,look:[-4.4,1,-9]}).at('c3',3.4,.6,90,{a:'idle'}).at('c1',4.5,1.1,90,{a:'idle'}).at('c0',5.6,.3,90,{a:'idle'});
  const stop={f:(t,L,s)=>{car(2,-4.6,-11.5+2.2*(1-Math.pow(sat(t/1.1),.5))*-1.6,0);car(3,-4.9,-17.5,0);const k=ss(.1,.5,t);A.kr.hand('R',{p:[lerp(.34,.16,k),lerp(.94,1.34,k),lerp(-.05,-.62,k)],e:[1,-.4,.3],f:[0,1,.12],t:[-1,0,0],c:4});}};
  $.s(4.6,{c:[[6.8,1.55,6.6],[6.2,1.55,6.2]],a:[[-.9,1.25,-1.6],[-1.3,1.25,-1.8]],f:[46,43]},{mv:{c3:{x:-3.6,z:.6,c:'Walk',keep:1},c1:{x:-2.5,z:1.1,c:'Jog',keep:1},c0:{x:-1.2,z:.3,c:'Walk',keep:1}},x:[stop,F.placeT('도시','그해 여름',.5,4.0)],ev:[[.5,'blip',{n:2,g:.3}]]});
  $.off('c0','c1','c3');
  // 상자 나르기
  const BX={f:(t,L,s)=>{const g=F.prop('boxes',()=>{const G=new T3.Group(),m=[0xb98a55,0xa97a46,0xc49762].map(h=>new T3.MeshStandardMaterial({color:col(h),roughness:.9})),tp=new T3.MeshStandardMaterial({color:col(0xd9c08c),roughness:.6});for(let i=0;i<7;i++){const w=.50+.12*S(i,3),h=.26+.10*S(i,4),q=new T3.Group(),b=new T3.Mesh(new T3.BoxGeometry(w,h,w*.8),m[i%3]),k=new T3.Mesh(new T3.BoxGeometry(w+.004,.05,w*.8+.004),tp);b.castShadow=b.receiveShadow=true;q.add(b,k);q.userData.h=h;G.add(q);}G.traverse(x=>{x.frustumCulled=false;});return G;});
    for(const q of[-1,1])A.kr.hand(q<0?'L':'R',{p:[q*.22,.84,-.50],e:[q,-.4,.4],f:[-q*.3,.05,-1],t:[q*.2,1,0],c:20});A.kr.g.updateMatrixWorld(true);const l=A.kr.pos('WristL'),r=A.kr.pos('WristR'),f=fv((s.P.kr||{}).yaw||0);let y=Math.min(l.y,r.y)+.06,T=s.T+t;g.position.set((l.x+r.x)/2+f[0]*.20,0,(l.z+r.z)/2+f[2]*.20);g.rotation.y=((s.P.kr||{}).yaw||0)*D;let sx=0;g.children.forEach((q,i)=>{const h=q.userData.h;sx+=Math.sin(T*3.2+i*.5)*.011*(i+1);q.position.set(sx,y+h/2,Math.cos(T*2.3+i*.4)*.008*i);q.rotation.set(0,(S(i,5)-.5)*.5,-Math.sin(T*3.2+i*.5)*.02*i);y+=h;});}};
  $.at('kr',-9.9,-6.5,180,{g:0,a:'idle',pw:1}).at('c2',-10.9,1.3,0,{a:'idle',look:'kr'});
  $.s(4.2,{c:[[-7.9,1.25,3.6],[-7.8,1.3,4.6]],a:[[-10.0,1.55,-5],[-10.0,1.6,-1.8]],f:[44,42]},{mv:{kr:{x:-9.9,z:-.9,c:'Walk',keep:1}},x:[BX],b:(t,L,s)=>{s.st.c2.hd=[10*ss(1.0,2.4,t),0,0];}});
  // 떨어지는 화분
  $.at('c2',-10.6,-3.4,180,{a:'idle'}).at('kr',-9.3,.1,0,{g:0,a:'stand',pw:1,look:'c2'});
  const TP=1.72,pot={f:(t,L,s)=>{const g=F.prop('potf',()=>{const G=new T3.Group(),p=new T3.Mesh(new T3.CylinderGeometry(.17,.12,.24,18),new T3.MeshStandardMaterial({color:col(0xb5532c),roughness:.8})),e=new T3.Mesh(new T3.CylinderGeometry(.15,.15,.02,18),new T3.MeshStandardMaterial({color:col(0x2c1d12),roughness:1}));e.position.y=.12;G.add(p,e);for(let i=0;i<9;i++){const a=i*.7,l=new T3.Mesh(new T3.SphereGeometry(.07,8,6),new T3.MeshStandardMaterial({color:col(i%3?0x3f8a3a:0xe4572e),roughness:.8}));l.position.set(Math.cos(a)*.09,.22+.07*(i%3),Math.sin(a)*.09);l.scale.y=.7;G.add(l);}G.traverse(x=>{x.castShadow=true;x.frustumCulled=false;});return G;});const k=ss(TP-.55,TP-.05,t);A.kr.hand('R',{p:[lerp(.34,.42,k),lerp(.94,1.98,k),lerp(-.05,-.50,k)],e:[1,-.2,.3],f:[0,.35,-1],t:[-1,.2,0],c:lerp(10,26,ss(TP,TP+.15,t))});A.kr.g.updateMatrixWorld(true);const w=A.kr.pos('WristR');if(t<TP){const u=TP-t;g.position.set(w.x-.05,w.y+.20+12*Math.min(1,u/1.25)*Math.min(1,u/1.25)+3*u,w.z-.16);g.rotation.set(t*2,0,t*1.4);}else{g.position.set(w.x-.05,w.y+.20-.05*Math.sin(Math.min(1,(t-TP)*4)*Math.PI),w.z-.16);g.rotation.set(0,0,0);}}};
  $.s(3.6,{c:[[-7.2,1.35,2.9],[-7.4,1.35,2.5]],a:[[-9.8,1.95,-.6],[-9.8,1.8,-.6]],f:[46,42]},{mv:{c2:{x:-9.75,z:1.9,c:'Walk',keep:1}},x:[pot],one:{kr:{lks:[[0,'c2'],[.7,[-9.6,8,-.8]],[2.2,'c2']]}},ev:[[TP,'metal',{g:.18}]]});
  $.off('c2');
  // 꼬마와 하이파이브
  $.at('kr',-.4,-1.0,90,{g:0,a:'land',pw:1,look:[.9,.95,-1]}).at('c1',2.3,-1.0,90,{a:'idle',look:'kr'}).at('med',-2.4,-2.6,Y(-2.4,-2.6,0,-1),{g:0,a:'idle',look:'kr'});
  const TH=1.75,hf={f:(t,L,s)=>{const a=ss(.5,1.0,t),b=ss(1.2,TH,t),u=t-TH,dn=1-ss(.35,.9,u),c=F.civ[1];A.kr.hand('L',{p:[-.30,.34,-.20],e:[-1,.2,.5],f:[-.1,-.6,-.8],t:[1,.1,0],c:20});A.kr.hand('R',{p:[lerp(.34,.14,a),lerp(.6,.80,a),lerp(-.1,-.56,a)],e:[1,-.4,.3],f:[0,1,-.05],t:[-1,0,0],c:5});A.kr.g.updateMatrixWorld(true);c.g.updateMatrixWorld(true);const w=A.kr.pos('WristR'),f=fv(90),h=c.g.worldToLocal(new T3.Vector3(w.x-f[0]*-.10,w.y+.02,w.z));c.hand('R',{p:[lerp(.28,h.x,b*dn),lerp(.9,h.y,b*dn),lerp(-.05,h.z,b*dn)],e:[1,-.3,.2],f:[0,1,-.1],t:[-1,0,0],c:6});}};
  $.s(3.4,{c:[[.35,1.05,2.5],[.38,1.0,2.2]],a:[[.35,.98,-1],[.35,.98,-1]],f:[40,36]},{mv:{c1:{x:.62,z:-1.0,c:'Jog',t0:0,t1:1.0,end:90}},x:[hf],one:{med:{a:'none'}},ev:[[TH,'clap',{}],[TH+.1,'chime',{g:.14}]]});
  // 나란히, 해 쪽으로
  $.off('c1');$.at('kr',.55,1.0,0,{g:0,a:'stand',pw:1,look:[0,5,-60]}).at('med',-.55,1.2,0,{g:0,a:'idle',look:[0,5,-60]});
  $.s(4.4,{c:[[0,1.25,6.6],[0,1.35,7.9]],a:[[0,2.0,-6],[0,2.7,-8]],f:[40,42]},{x:[X.traffic],one:{kr:{lks:[[0,[0,5,-60]],[1.6,'med'],[3.2,[0,5,-60]]]},med:{lks:[[0,[0,5,-60]],[2.0,'kr']]}}});
});
/* ---------- 5-2b 사람 방패 ---------- */
F.scene('5b2','C',{m:'ruin',st:2,kr:'gold',mus:'kid',amb:'battle',t0:190,hand:.12,pre:.4,post:.5,side:1,noocc:1,xa:[F.kid]},$=>{
  const R9=[[-3.8,-7.3],[-1.8,-8.1],[.35,-7.7],[2.3,-7.9],[4.1,-7.1]],rob=(a,o)=>R9.forEach((q,i)=>$.at('r'+i,q[0],q[1],180,Object.assign({g:0,a},o||{}))),K0=()=>$.at('kr',0,-2.2,180,{g:0,a:'lieB',dm:.5,ring:0,pw:0}).at('med',-.92,-2.55,-90,{g:0,a:'heal',look:'kr',lk:.45});
  K0();rob('aim',{aim:[0,.6,-2.3]});const glow={f:(t,L,s)=>{for(let i=0;i<5;i++){const a=W('r'+i);if(!a||!a.g.visible)continue;const w=a.pos('WristR');F.put(5,[w.x,w.y,w.z],.34+.05*Math.sin(t*20+i),[14,2.8,.9],.9,{f:t*30+i,r:t*5});F.put(0,[w.x,w.y,w.z],1.0,[10,1.8,.5],.35);}}};
  $.s(2.4,{c:[[.9,.55,-.3],[.7,.6,-.6]],a:[[0,1.45,-7],[0,1.5,-7]],f:[48,45]},{x:[glow],ev:[[.1,'charge',{d:2.2}]]});
  // 꼬마가 뛰어와 막아섬
  const KP=[.15,-4.6],arm=(k0)=>({f:(t,L,s)=>{const c=F.civ[1],k=k0==null?1:ss(k0,k0+.3,t);if(!s.st.c1||k<=0)return;for(const g of[-1,1])c.hand(g<0?'L':'R',{p:[g*lerp(.26,.66,k),lerp(.9,1.36,k),lerp(-.05,-.10,k)],e:[g,-.5,.3],f:[g,.05,-.1],t:[0,.2,-1],c:10});}});
  $.at('c1',2.9,3.4,0,{a:'idle'});$.at('nova',2.3,-2.9,20,{g:1,a:'crouch',h:-.3,look:[0,1,-5]}).at('bast',-2.7,-2.9,-20,{g:1,a:'crouch',h:-.3,look:[0,1,-5]}).at('spec',3.7,-2.4,24,{g:1,a:'crouch',h:-.3,look:[0,1,-5]});
  $.s(3.0,{c:[[-2.1,.85,.9],[-2.5,.85,-.4]],a:[[1.5,.75,0],[.3,.85,-4.2]],f:[44,40]},{mv:{c1:{p:[[1.6,-.9],[KP[0],KP[1]]],c:'Sprint',t0:0,t1:2.1,end:0}},x:[glow,arm(2.1)],one:{nova:{lks:[[0,[0,1,-8]],[.9,'c1']]},bast:{a:'none'}},ev:[[.3,'heart',{}],[1.5,'heart',{}]]});
  $.at('c1',KP[0],KP[1],0,{a:'idle',look:'r2'});
  $.s(2.6,{c:[[.62,.98,-6.7],[.52,.96,-6.35]],a:[[.15,.88,-4.6],[.15,.88,-4.6]],f:[36,31]},{x:[arm()],ev:[[.5,'heart',{}],[1.6,'heart',{}]]});
  $.s(2.2,['mcu','r2',{a:-20}],{one:{r2:{lks:[[0,[0,.6,-2.3]],[.5,'c1']]}},x:[glow],b:(t,L,s)=>{s.st.r2.hd=[0,0,14*ss(.9,1.5,t)];},ev:[[.9,'gear',{}]]});
  // 하나둘 옆에 섬
  const LN=[['c3',-.95,3.5,-.6],['c0',1.35,4.6,.9],['c2',-2.15,-5.6,.4],['c4',2.45,6.2,.2],['c5',-3.3,-7.0,-.4]];LN.forEach(([k,x,x0,z0])=>$.at(k,x0<0?x0-1:x0+1,z0-1.2,0,{a:'idle'}));
  $.s(4.2,{c:[[.9,1.75,-10.4],[.5,1.7,-9.7]],a:[[0,1.0,-4.2],[0,1.05,-4.3]],f:[50,46]},{mv:Object.fromEntries(LN.map(([k,x,x0,z0],i)=>[k,{x,z:-4.55+(i%2)*.15,c:i%2?'Jog':'Walk',t0:.1+i*.28,t1:2.2+i*.36,end:0}])),x:[arm()],ev:[[.9,'heart',{}],[2.2,'heart',{}]]});
  const line=()=>{LN.forEach(([k,x],i)=>$.at(k,x,-4.55+(i%2)*.15,0,{a:'idle',look:'r'+(i%5)}));};line();
  const join={f:(t,L,s)=>{LN.forEach(([k],i)=>{const c=W(k);if(!c||!c.g.visible)return;for(const g of[-1,1])c.hand(g<0?'L':'R',{p:[g*.50,.84,-.04],e:[g,-.4,.4],f:[g*.9,-.5,-.1],t:[0,.3,-1],c:34});});}};
  $.s(4.4,{c:[[-3.5,1.5,-7.0],[2.7,1.45,-6.9]],a:[[-3.0,1.25,-4.5],[1.9,1.15,-4.5]],f:[34,34],e:'io'},{x:[arm(),join],one:Object.fromEntries([0,1,2,3,4].map(i=>['r'+i,{a:'none'}]))});
  // 대장도, 스펙터도
  $.at('bast',-.38,-3.95,0,{g:0,a:'idle',look:'r2'}).at('spec',1.75,-3.8,0,{g:0,a:'idle',look:'r3'}).at('nova',.75,-3.9,0,{g:0,a:'idle',look:'r2'});
  const sh={f:(t,L,s)=>{const k=ss(.3,.9,t),a=A.bast,c=F.civ[1];c.g.updateMatrixWorld(true);a.g.updateMatrixWorld(true);const b=c.pos('UpperArmL'),q=a.g.worldToLocal(new T3.Vector3(b.x-.02,b.y+.07,b.z+.02));a.hand('R',{p:[lerp(.26,q.x,k),lerp(.9,q.y,k),lerp(-.05,q.z,k)],e:[1,-.3,.3],f:[.1,-.3,-1],t:[-1,.1,0],c:24});}};
  $.s(3.0,{c:[[1.2,1.25,-7.1],[1.0,1.22,-6.8]],a:[[.1,1.22,-4.3],[.1,1.25,-4.3]],f:[38,34]},{x:[arm(),sh,join],one:Object.fromEntries([0,1,2,3,4].map(i=>['r'+i,{a:'none'}])),ev:[[.9,'heart',{}]]});
  // 로봇들이 망설임
  $.s(3.0,{c:[[-.9,1.5,-4.0],[-.6,1.5,-4.2]],a:[[.2,1.7,-7.8],[.3,1.7,-7.8]],f:[46,42]},{one:Object.assign({c1:{a:'none'},c3:{a:'none'},bast:{a:'none'},c2:{a:'none'},nova:{a:'none'}},Object.fromEntries([0,1,2,3,4].map(i=>['r'+i,{a:'idle',aim:null,lks:[[0,[0,1,-4.5]],[.5+i*.16,'r'+((i+(i%2?1:4))%5)],[1.6+i*.1,[0,1,-4.5]]]}]))),ev:[[.5,'gear',{}],[.9,'glitch',{g:.3}],[1.5,'gear',{}]]});
});
/* ---------- 7-5c 사령관 ---------- */
F.scene('7e3','C',{m:'dawn',fort:1,cy:-150,cv:120,kr:'void',mus:'quiet',amb:'fort',rv:'out',t0:470,hand:.05,pre:.7,post:.8,side:1,xa:[F.fortZ({k:.6,c:0,nc:1})]},$=>{
  $.at('cmd',3.2,-27.4,24,{g:0,a:'knees',look:[6,120,-200]}).at('e0',6.0,-20.6,30,{a:'idle',look:'cmd'}).at('e1',4.4,-20.2,20,{a:'idle',look:'cmd'});
  $.s(4.6,{c:[[1.2,1.15,-31.0],[1.35,1.15,-30.6]],a:[[3.25,1.05,-27.0],[3.25,1.08,-27.0]],f:[40,36]},{mv:{e0:{x:4.2,z:-25.7,c:'Walk',t1:3.9,end:26},e1:{x:2.6,z:-25.5,c:'Walk',t1:4.1,end:16}},b:(t,L,s)=>{s.st.cmd.hd=[lerp(-4,20,ss(1.6,3.2,t)),0,0];}});
  $.at('cmd',3.2,-27.4,24,{g:0,a:'idle',look:[6,120,-200]}).at('e0',4.2,-25.9,26,{a:'idle',look:'cmd'}).at('e1',2.6,-25.7,16,{a:'idle',look:'cmd'});
  $.s(3.6,['cu','cmd',{a:-20,f:30}],{b:(t,L,s)=>{s.st.cmd.lk=1-ss(1.5,2.5,t);s.st.cmd.hd=[lerp(0,18,ss(1.6,2.7,t)),0,0];},one:{e0:{a:'none'},e1:{a:'none'}}});
  $.at('mec',-2.2,-24.2,Y(-2.2,-24.2,3,-24),{g:0,a:'stand',free:1,look:'cmd'});
  $.s(4.6,{c:[[-.3,1.55,-30.0],[-.1,1.6,-30.6]],a:[[3.0,1.2,-25],[2.8,1.3,-20]],f:[42,40]},{set:{cmd:{look:null,lk:1}},mv:{cmd:{x:2.6,z:-17.6,c:'Walk',keep:1},e0:{x:3.5,z:-16.6,c:'Walk',keep:1},e1:{x:1.7,z:-16.4,c:'Walk',keep:1}},b:(t,L,s)=>{s.st.cmd.hd=[14,0,0];}});
});
})();
