/* 덧붙인 장면 2: 1부 도망가는 병사들, 4부 오메가 미사일·옥상의 스펙터, 6부 매캅 혼자 다섯 */
'use strict';
(function(){const X=F.X,{E,lerp,ss,S,sat,N,act,clash}=F.hp,A=F.hp.A,fv=F.fv,Y=F.yawTo,add=F.vadd,D=Math.PI/180,T3=THREE,W=F.who;
const KF=(f,d)=>Array.from({length:Math.ceil(d*12)+3},(_,i)=>[i/12,f(i/12)]),RED=[13,3,1];
const after=(id,prev)=>{const i=F.SC.findIndex(c=>c.id===id),c=F.SC.splice(i,1)[0],j=F.SC.findIndex(q=>q.id===prev);F.SC.splice(j<0?F.SC.length:j+1,0,c);};
/* ---------- 1-2b 괴물이다! ---------- */
F.scene('1b2','B',{m:'alarm',kr:'gold',mus:'chase',amb:'alarm',side:1,t0:44,hand:.16,pre:.35,post:.45},$=>{
  const P=[[-2.7,20.4],[-.9,21.0],[1.0,20.9],[2.8,20.2]],KZ=10.4;
  const V=(t,n,sd)=>X.vol([0,1.35,20.4],s=>{const p=s.P.kr||{x:0,y:0,z:14};return [p.x,(p.y||0)+1.4,p.z+.35];},t,n,11,{metal:1,sp:.42,fs:7,seed:sd});
  P.forEach((p,i)=>$.at('e'+i,p[0],p[1]+6,0,{a:'idle',look:'kr'}));$.at('kr',0,KZ,180,{g:0,ring:.8,a:'stand'});
  $.say([['Y02',1.15]],{c:[[2.9,1.25,26.6],[2.5,1.3,25.9]],a:[[-.2,1.3,18],[-.1,1.35,16]],f:[43,39]},{d:0,post:.5,mv:Object.fromEntries(P.map((p,i)=>['e'+i,{x:p[0],z:p[1],t0:i*.05,t1:1.05+i*.06,end:0}]))});
  $.set('e0 e1 e2 e3',{a:'crouch',aim:'kr',h:-.10});
  $.s(3.3,['low','kr',{a:16,f:39,d:1.2}],{mv:{kr:{x:0,z:14.4,c:'Walk'}},x:[V(.05,34,11)]});
  $.at('kr',0,14.4,180,{g:0,ring:.8,a:'stand'});
  $.s(2.6,{c:[[-3.9,1.15,22.6],[-3.6,1.2,22.2]],a:[[.2,1.35,18.0],[.2,1.4,17.6]],f:[46,43]},{mv:{kr:{x:0,z:17.2,c:'Walk'}},x:[V(.05,24,15),X.gun('e0',.1,14,9,'kr',{}),X.gun('e1',.15,13,9,'kr',{}),X.gun('e2',.05,14,9,'kr',{}),X.gun('e3',.2,12,9,'kr',{})]});
  // 총알이 떨어짐
  $.at('kr',0,17.7,180,{g:0,ring:.5,a:'stand',look:'e1'}).set('e0 e2 e3',{a:'idle',aim:null,look:'kr'}).set('e1',{a:'aim',aim:'kr',h:0});
  $.s(2.3,['mcu','e1',{a:-24}],{ev:[[.35,'gear',{}],[.8,'gear',{}],[1.25,'gear',{}]],b:(t,L,s)=>{s.st.e1.hd=[-12*ss(1.3,1.8,t),0,0];}});
  // 고개를 갸웃
  $.s(2.6,['mcu','kr',{a:18,f:33}],{b:(t,L,s)=>{s.st.kr.hd=[0,0,13*ss(.5,1.1,t)];},ev:[[.6,'gear',{}]]});
  const shrug={f:(t)=>{const k=ss(.2,.7,t);for(const g of[-1,1])A.kr.hand(g<0?'L':'R',{p:[g*lerp(.34,.52,k),lerp(.94,1.16,k),lerp(-.05,-.34,k)],e:[g,-.6,.3],f:[g*.5,.3,-.8],t:[g*.6,.6,0],c:14});}};
  $.s(1.9,['ms','kr',{a:-20,f:38}],{x:[shrug]});
  // 도망
  $.set('e0 e1 e2 e3',{a:'idle',aim:null,look:'kr'});
  $.say([['Y03',.55]],{c:[[1.7,1.15,28.2],[1.9,1.1,28.6]],a:[[-.1,1.35,19.6],[0,1.3,21.0]],f:[46,48]},{d:0,post:1.1,mv:{e0:{p:[[-2.6,26.0],[-3.0,33]],c:'Sprint',t0:.45},e1:{p:[[-.9,26.0],[-.9,33]],c:'Sprint',t0:.35},e2:{p:[[.4,26.0],[.4,33]],c:'Sprint',t0:.55},e3:{p:[[3.2,26.0],[3.5,33]],c:'Sprint',t0:.5}},one:{kr:{look:'e1'}}});
  $.off('e0','e1','e2','e3');$.at('kr',0,17.7,180,{g:0,ring:.4,a:'stand',look:[0,1.3,33]}).at('spec',1.9,15.6,170,{g:1,look:'kr'}).at('nova',-1.9,15.4,190,{g:1,look:'kr'});
  $.s(2.6,{c:[[2.7,2.15,21.9],[2.4,2.1,21.6]],a:[[-.1,1.35,16.6],[0,1.35,16.6]],f:[42,38]},{b:(t,L,s)=>{s.st.spec.hd=[lerp(0,-4,ss(.5,1,t)),lerp(0,-18,ss(1.2,1.6,t)),6*ss(1.2,1.6,t)];},ev:[]});
});after('1b2','1b');
/* ---------- 4-4b 오메가 미사일 ---------- */
F.scene('4d4','C',{m:'battle',st:1,kr:'gold',mus:'omega',amb:'battle',t0:520,hand:.14,pre:.35,post:.5,side:1,noocc:1,xa:[X.war(27)]},$=>{
  const CF=(i)=>t=>[-15+i*6.0+Math.sin(t*.9+i)*2.2,23+(i%3)*6.2+Math.sin(t*1.3+i*2)*1.2,-84+t*5.2-(i%2)*13],NC=6,crafts=(off,dead)=>({f:(t,L,s)=>{for(let i=0;i<NC;i++){if(dead&&t>=dead(i))continue;const T=t+off,p=CF(i)(T);F.craft(i,p,0,-4,Math.sin(T*1.3+i*2)*11,13);F.put(0,[p[0],p[1]-.3,p[2]+4.6],1.9,[14,1.6,.6],.85);F.put(0,[p[0],p[1],p[2]-5],3.0,RED,.5);}}});
  const strafe=(off,t0,t1,sd)=>({f:(t,L,s)=>{for(let j=0;j<70;j++){const T=t0+j*.045,u=t-T;if(T>t1||u<0||u>.9)continue;const i=(j*5+sd)%NC,p=CF(i)(T+off);F.tracer([p[0]+(j%2?1:-1),p[1]-.8,p[2]+4],[(S(j,sd)-.5)*12,.3,-6+(S(j,sd+1)-.5)*34],u,190,{w:.10,l:6,c:[14,3.4,1]});}},ev:Array.from({length:10},(_,j)=>[t0+j*.24,'cannon',{g:.2}])});
  $.s(3.2,{c:[[3.4,1.0,5.5],[3.0,1.1,5.0]],a:[[0,15,-34],[0,16,-30]],f:[58,54]},{x:[crafts(0),strafe(0,.7,3.2,3),X.boom([-4,.5,-12],1.3,2.4),X.boom([6,.5,-9],2.1,2.6)],ev:[[0,'jet',{t1:4}],[.8,'whooshfly',{}]]});
  // 떠오름
  const KP=t=>[0,lerp(7.5,12.4,E.out(sat(t/1.6)))+.12*Math.sin(t*2),2],DR=(t,k)=>{for(const g of[-1,1])F.dr1(g<0?0:1,[g*lerp(8,3.1,k),KP(t)[1]+lerp(-3,1.7,k)+Math.sin(t*3+g)*.14,2.6+lerp(7,0,k)],0,0,Math.sin(t*2.6+g)*9,.78);};
  $.s(2.9,(t,L,s)=>{const e=E.io(sat(t/2.9)),p=KP(t);L.cam=[lerp(3.3,2.5,e),p[1]+lerp(-.7,.5,e),2-lerp(5.2,4.5,e)];L.at=[0,p[1]+1.35,2];L.fov=lerp(42,37,e);},{x:[X.fly('kr',KF(KP,3),{yaw:0,keys:[[0,'superP'],[.5,'superP'],[1.1,'power','io'],[9,'power']],tilt:[[0,0],[9,0]],jl:2.2}),{f:t=>{DR(t,ss(.2,1.5,t));if(t>1.2){F.ring([0,KP(t)[1]+1.5,2],t-1.2,4,.8,[9,6,2]);}}}],b:(t,L,s)=>{s.st.kr&&(s.st.kr.ring=1,s.st.kr.pw=1+.7*ss(.8,1.6,t));},ev:[[.2,'drone',{t1:3}],[1.1,'powerup',{}]]});
  // 미사일 여덟 발
  const T0=i=>.45+i*.13,FL=2.3,tg=i=>i%NC,OFF=4.6,mp=(i,t)=>{const u=sat((t-T0(i))/FL),e=u<.25?u*u*2:u*1.0-.125+(u-.25)*.1667,k=sat(e),sd=i%2?1:-1,hit=CF(tg(i))(OFF+T0(i)+FL),a=[sd*(.9+.3*(i>>1)),13.6+.3*(i>>1),2.8],b=[sd*(8+3.1*(i>>1)),24+2.4*(i>>1),-4],q=(x,y,z)=>x*(1-k)*(1-k)+2*y*k*(1-k)+z*k*k;return [q(a[0],b[0],hit[0]),q(a[1],b[1],hit[1]),q(a[2],b[2],hit[2])];};
  const mis=(o)=>({f:(t,L,s)=>{const T=t+o;for(let i=0;i<8;i++){const u=T-T0(i),m=F.mis[i]||(F.mis[i]=F.mkMissile());m.visible=false;if(u>-.01&&u<FL){const p=mp(i,T),q=mp(i,T+.02),d=F.vnrm(F.vsub(q,p));m.visible=true;m.position.set(...p);m.lookAt(p[0]+d[0],p[1]+d[1],p[2]+d[2]);m.scale.setScalar(1.25);const bk=[-d[0],-d[1],-d[2]];F.jet(add(p,bk,.7),bk,1,T,{l:2.8,w:.42,c:[13,8,2.4]});F.put(0,p,2.8,[9,5,1.6],.22);}if(u>0)F.trail(x=>mp(i,x),T,{t0:T0(i),t1:Math.min(T,T0(i)+FL),dt:.03,life:2.2,w:1.15,a:.42,s:i+3,hot:12,c:[.62,.62,.66]});}}});
  const KR2={f:()=>{}};const hold=(o)=>X.fly('kr',KF(t=>KP(t+3),6),{yaw:0,keys:[[0,'power'],[.3,'point','io'],[9,'point']],tilt:[[0,0],[9,0]],jl:2});
  $.s(3.1,{c:[[6.4,15.6,13.5],[5.4,15.4,12.0]],a:[[0,15,-12],[0,18,-26]],f:[50,48]},{x:[hold(),{f:t=>DR(t+3,1)},crafts(OFF),mis(0)],ev:Array.from({length:8},(_,i)=>[T0(i),'launch',{}]).filter((_,i)=>i%2===0).concat([[0,'drone',{t1:4}],[.5,'missile',{t1:4}]]),sh:[[.5,.5,4],[.9,.4,4]]});
  const S4=1.55;$.s(1.25,(t,L,s)=>{const T=t+S4,p=mp(3,T),q=mp(3,T+.06),d=F.vnrm(F.vsub(q,p));L.cam=[p[0]-d[0]*5.4+1.5,p[1]-d[1]*5.4+1.3,p[2]-d[2]*5.4];L.at=[p[0]+d[0]*12,p[1]+d[1]*12-.2,p[2]+d[2]*12];L.fov=54;L.shake=.35;},{x:[crafts(OFF+S4),mis(S4)],ev:[[0,'missile',{t1:3}],[.1,'whooshfly',{}]]});
  const H=i=>{let m=99;for(let j=0;j<8;j++)if(tg(j)===i)m=Math.min(m,T0(j)+FL);return m;},S5=2.35,deb={f:(t,L,s)=>{for(let i=0;i<8;i++){const th=T0(i)+FL-S5,u=t-th;if(u<0)continue;const p=CF(tg(i))(OFF+T0(i)+FL);F.boom(p,u,i<6?6.4:4.2,300+i*17,{dust:0,li:i%3?0:34,c:0});if(i<6)for(let j=0;j<3;j++){const v=[(S(i*3+j,5)-.5)*15,4+S(i*3+j,6)*7,(S(i*3+j,7)-.3)*13],f=x=>[p[0]+v[0]*x,Math.max(.2,p[1]+v[1]*x-7*x*x),p[2]+v[2]*x];F.put(5,f(u),1.1,[13,6,1.6],Math.max(0,1-u/3),{f:u*20});F.trail(x=>f(x),u,{t0:0,t1:3.2,dt:.05,life:1.5,w:1.3,a:.5,s:i*7+j,hot:6,c:[.15,.14,.14]});}}},ev:Array.from({length:8},(_,i)=>[T0(i)+FL-S5,'boom',{z:2.6}]),sh:Array.from({length:8},(_,i)=>[T0(i)+FL-S5,.5,4])};
  $.s(4.1,{c:[[-3.6,2.0,9],[-3.1,2.2,8.2]],a:[[0,21,-46],[0,19,-42]],f:[62,58]},{x:[{f:(t,L,s)=>{for(let i=0;i<NC;i++){if(t+S5>=H(i))continue;const p=CF(i)(t+S5+OFF);F.craft(i,p,0,-4,Math.sin((t+S5+OFF)*1.3+i*2)*11,13);F.put(0,[p[0],p[1],p[2]-5],3,RED,.5);}}},mis(S5),deb]});
  // 드론 둘이 거리를 쓸고 지나감
  const RB=[[0,-3.4,-13],[1,2.6,-17],[2,-.6,-22],[3,4.2,-26],[4,-4.0,-30],[5,1.0,-34]];RB.forEach(q=>$.at('r'+q[0],q[1],q[2],180,{g:0,a:'aim'}));
  const dz=t=>11-t*17,TK=RB.map(q=>(11-q[2]-7.5)/17);
  $.s(3.7,(t,L,s)=>{const z=dz(t);L.cam=[.5,lerp(6.4,7.4,t/3.7),z+7.5];L.at=[0,1.7,z-13];L.fov=52;},{x:[{f:(t,L,s)=>{const z=dz(t);for(const g of[-1,1]){const p=[g*2.3,5.3+Math.sin(t*3+g)*.2,z];F.dr1(g<0?0:1,p,0,9,g*Math.sin(t*2.2)*12,.85);for(let j=0;j<44;j++){const T=.1+j*.075,u=t-T;if(u<0||u>.4)continue;const zz=dz(T);F.tracer([g*2.3+(j%2?.3:-.3),5.0,zz-1],[g*(1.2+2.8*S(j,7)),.4,zz-9-5*S(j,8)],u,150,{w:.07,l:4,c:[3,8,14]});}}}}].concat(RB.map((q,i)=>X.wreck('r'+q[0],TK[i],1.7))),ev:[[0,'drone',{t1:5}]].concat(Array.from({length:16},(_,j)=>[.1+j*.2,'cannon',{g:.16}]))});
  RB.forEach(q=>$.off('r'+q[0]));
  $.at('nova',2.2,10.0,0,{g:1,a:'idle',look:[0,10,-20]});$.say('X03',['mcu','nova',{a:-22}],{pre:.35,post:.5,x:[X.barr]});
});after('4d4','4d3');
/* ---------- 4-5c 옥상의 스펙터 ---------- */
F.scene('4e3','C',{m:'battle',st:1,kr:'gold',mus:'sniper',amb:'battle',t0:600,hand:.10,pre:.35,post:.5,side:1,noocc:1},$=>{
  const RY=32,RF={f:()=>{const g=F.roofProp();g.position.set(0,RY,26.2);}},WR=X.war(41);
  const B=[[0,-2.6,-24],[1,1.4,-27],[2,-.4,-33],[3,3.4,-37],[4,-3.6,-41]],bots=(z)=>B.forEach(q=>$.at('r'+q[0],q[1],q[2]+(z||0),180,{g:0})),mvB=(d)=>Object.fromEntries(B.map(q=>['r'+q[0],{x:q[1],z:q[2]+d,c:'Walk',keep:1}]));
  const scope=()=>({ev:[[0,'scope',{}]]});
  const EY=[.62,RY+1.12,17.0],aimAt=(k,o)=>(t,L,s)=>{const q=s.P[k]||{x:0,z:-30,y:0},r=o.rc&&t>o.rc?Math.exp(-(t-o.rc)*5)*(1-Math.exp(-(t-o.rc)*60)):0;L.cam=EY;const sw=Math.exp(-t*1.6);L.at=[q.x+.42*sw+.05*Math.sin(t*2.1),1.95+.30*sw*Math.sin(t*3)+.04*Math.sin(t*1.7)+2.1*r,q.z];L.fov=o.f||5.2;};
  bots();$.at('spec',.6,18.4,0,{g:1,a:'crouch',h:-.30,y:RY,aim:[0,1,-28]});
  $.s(3.6,{c:[[2.0,RY+3.7,21.0],[1.6,RY+3.0,20.0]],a:[[-.2,RY-9,2],[-.1,RY-15,-8]],f:[58,54]},{x:[RF,WR],mv:mvB(4),ev:[[.4,'wind',{t1:9}]]});
  bots(4);$.s(1.9,{c:[[-.75,RY+1.05,15.9],[-.6,RY+1.06,16.05]],a:[[.55,RY+1.12,18.3],[.55,RY+1.12,18.3]],f:[36,31]},{x:[RF]});
  const SH=(k,T,z)=>[X.wreck(k,T+.07,z||1.6),{ev:[[T,'gun',{k:'spec',g:1.2}],[T+.35,'gear',{}]],sh:[[T,1.0,9]]}];
  $.s(2.5,aimAt('r1',{rc:1.45}),{R:0,hand:0,x:[scope(),RF].concat(SH('r1',1.45)),mv:mvB(6)});$.off('r1');
  $.s(1.1,{c:[[2.0,RY+1.0,15.9],[1.9,RY+1.0,16.0]],a:[[.55,RY+1.05,18.2],[.55,RY+1.05,18.2]],f:[38,37]},{x:[RF,X.gun('spec',.30,1,5,[0,1,-28],{})]});
  $.s(1.9,aimAt('r0',{rc:.85}),{R:0,hand:0,x:[scope(),RF].concat(SH('r0',.85)),mv:mvB(7)});$.off('r0');
  $.s(1.7,aimAt('r3',{rc:.70,f:4.4}),{R:0,hand:0,x:[scope(),RF].concat(SH('r3',.70)),mv:mvB(7)});$.off('r3','r2','r4');
  // 뒤에서 올라온 전투기
  const CP=t=>[1.2+Math.sin(t*1.1)*1.2,RY+lerp(-9,7.0,E.out(sat(t/2.1))),44+.6*Math.sin(t*.9)];
  $.say([['X10',1.5]],{c:[[-1.6,RY+1.0,15.0],[-1.3,RY+1.15,15.2]],a:[[.7,RY+1.6,20],[.8,RY+2.9,24]],f:[50,48]},{d:0,vo:1,post:.55,one:{spec:{a:'crouch',lks:[[0,[0,1,-28]],[1.9,[1,RY+6,44]]]}},x:[RF,X.craft(0,CP,{k:6.5,yaw:180,pt:0,roll:t=>6*Math.sin(t*2),q:1})],ev:[[.5,'jet',{t1:3}],[.6,'rumble',{d:2,g:.4}]]});
  // 달림, 폭발이 뒤따름
  const RX=t=>lerp(.6,-7.0,ss(.1,2.35,t)),RZ=t=>lerp(20.8,17.7,ss(.4,2.35,t)),run={pre:s=>{s.skip=Object.assign(s.skip||{},{spec:1});if(!s.st.spec)s.st.spec={x:0,z:0,y:0,yaw:0,a:'idle',g:1};},f:(t,L,s)=>{const j=t>2.25?Math.sin(sat((t-2.25)/.8)*Math.PI)*1.3:0;const w=Math.max(0,t-2.3);A.spec.show().pose({p:[RX(t)-w*1.2,RY+j,RZ(t)-w*5.5],yaw:lerp(72,20,ss(1.9,2.5,t)),clip:[['Sprint',t*1.25,1]]});s.P.spec={x:RX(t),y:RY,z:RZ(t),yaw:72};}};
  $.s(2.9,{c:[[-8.6,RY+1.5,13.6],[-9.2,RY+1.1,12.6]],a:[[-1.2,RY+1.3,20.6],[-7.0,RY+1.2,17.2]],f:[46,44]},{x:[RF,run,X.craft(0,t=>[CP(3)[0]-t*3.4,CP(3)[1]-.5,42],{k:6.5,yaw:200,pt:8,roll:-10,q:1}),{f:(t,L,s)=>{for(let j=0;j<40;j++){const T=.1+j*.06,u=t-T;if(u<0||u>.5)continue;const c=CP(3);F.tracer([c[0]-T*3.4,c[1]-1,38],[RX(T-.25)+1.2+S(j,3),RY+.1,RZ(T)+.6+(S(j,4)-.5)*2],u,150,{w:.10,l:5,c:[14,3.4,1]});}}}].concat([0,1,2,3,4,5].map(i=>X.boom([RX(.25+i*.38)+2.7,RY+.3,RZ(.25+i*.38)+1.3+(i%2?.9:-.5)],.45+i*.38,2.3,{dust:0}))),ev:Array.from({length:9},(_,j)=>[.1+j*.27,'cannon',{g:.24}])});
  // 떨어짐, 잡음
  const FY_=t=>RY+1-4.9*t*t-2.5*t,TC=1.75,fallS={pre:s=>{s.skip=Object.assign(s.skip||{},{spec:1,kr:1});for(const k of['spec','kr'])if(!s.st[k])s.st[k]={x:0,z:0,y:0,yaw:0,a:'idle',g:0};},f:(t,L,s)=>{const u=Math.min(t,TC),sy=FY_(u),w=t-TC,px=-7.6-.3*u+(w>0?w*5:0),py=sy+(w>0?w*3-.6:0),pz=13.6-.9*u-(w>0?w*17:0);if(t<TC)act(A.spec,t,[[0,'fall'],[.5,'hang','io'],[1.0,'fall','io'],[1.5,'hang','io'],[9,'fall']],[px,py,pz],90,{tilt:[50+20*Math.sin(t*5),0,t*60]});
    const e=sat((t-.75)/(TC-.75)),kx=lerp(-3,px,e),ky=t<TC?lerp(FY_(TC)-14,FY_(TC)-.5,e):py-.3,kz=lerp(-46,pz,e);if(t>.7){act(A.kr,t,[[0,'superP'],[TC-.1,'superP'],[TC+.05,'hold'],[9,'hold']],[kx,ky,kz],t<TC?-165:-20,{tilt:[t<TC?-78:-16,0,0]});for(const f of['L','R']){const g=A.kr.pos('Foot'+f),b=A.kr.pos('LowerLeg'+f);F.jet([g.x,g.y,g.z],F.vnrm([g.x-b.x,g.y-b.y,g.z-b.z]),1,s.T+t,{l:2.6,w:.24,c:[12,8,2.5]});}}else A.kr.g.visible=false;if(t>=TC){const f=fv(-20);act(A.spec,t,[[0,'sitU'],[9,'sitU']],[kx+f[0]*.42,ky+.78,kz+f[2]*.42],70,{tilt:[-18,0,0]});}s.P.spec={x:px,y:py,z:pz,yaw:90};s.P.kr={x:kx,y:ky,z:kz,yaw:0};}};
  $.s(2.7,(t,L,s)=>{const y=FY_(Math.min(t,TC)),w=ss(TC,2.7,t);L.cam=[.4,lerp(23,13.5,sat(t/TC)),4.4];L.at=[lerp(-7.7,-3.5,w),lerp(y+.2,y+2,w),lerp(12.8,0,w)];L.fov=lerp(36,46,w);},{x:[RF,fallS,X.boom([-6.4,RY+1,18.6],.15,3.0,{dust:0})],ev:[[0,'wind',{t1:3}],[.95,'whooshfly',{}],[TC,'metal',{g:.3}]],sh:[[TC,.6,5]]});
  // 안겨 있는 스펙터
  const CAR=(o)=>({pre:s=>{s.skip=Object.assign(s.skip||{},{spec:1,kr:1});for(const k of['spec','kr'])if(!s.st[k])s.st[k]={x:0,z:0,y:0,yaw:0,a:'idle',g:0};},f:(t,L,s)=>{const y=14+.16*Math.sin(t*1.8),p=[0,y,0];act(A.kr,t,[[0,'hold'],[9,'hold']],p,180,{});act(A.spec,t,[[0,'sitU'],[9,'sitU']],[.05,y+.80,.44],-90,{tilt:[-14,0,0]});for(const g of[-1,1])A.kr.hand(g<0?'L':'R',{p:[g*.40,1.02,-.46],e:[g,-.4,.2],f:[-g*.3,.1,-1],t:[0,1,0],c:20});for(const f of['L','R']){const g=A.kr.pos('Foot'+f),b=A.kr.pos('LowerLeg'+f);F.jet([g.x,g.y,g.z],F.vnrm([g.x-b.x,g.y-b.y,g.z-b.z]),1,s.T+t,{l:2.0,w:.22,c:[12,8,2.5]});}s.P.kr={x:0,y,z:0,yaw:180};s.P.spec={x:.05,y:y+.8,z:.44,yaw:-90};const k=o&&o.n?Math.sin(sat((t-.5)/.5)*Math.PI):0;A.kr.head([0,0,0]);}});
  $.say('X08',{c:[[-.9,15.9,3.5],[-.8,15.9,3.2]],a:[[0,15.55,.2],[0,15.55,.2]],f:[40,36]},{pre:1.0,post:.9,x:[CAR()],one:{spec:{}},ev:[[0,'jet',{t1:4}]]});
  // 쫓아온 전투기 격추
  $.s(2.5,{c:[[3.8,14.6,5.2],[3.5,14.7,4.8]],a:[[-.6,16.4,-2],[-.9,17.2,-4]],f:[48,46]},{x:[CAR(),X.craft(0,t=>[-3+t*1.5,26-t*1.2,-46+t*9],{k:6.5,yaw:0,pt:-8,roll:t=>10*Math.sin(t*2),t1:1.25,q:1}),{f:(t,L,s)=>{const u=t-1.0;if(u>0&&u<.32){const h=A.kr.pos('Head');F.beam([h.x,h.y+.1,h.z-.2],[-1.3,24.6,-35],.34*(1-Math.abs(u-.16)/.16),[14,10,3],1);}}},X.boom([-1.2,24.6,-35],1.22,6.5,{dust:0})],ev:[[1.0,'laser',{}]]});
});after('4e3','4e2');
/* ---------- 6-6b 매캅 혼자 다섯 ---------- */
F.scene('6f4','C',{m:'skyw',fort:1,cy:-150,cv:500,kr:'void',mus:'deck3',amb:'battle',rv:'out',t0:140,hand:.18,pre:.3,post:.4,side:1,axis:['mec','r0'],xa:[F.fortZ({k:1,c:.15}),X.smoke([-9,2,-54],6,{n:10,T:7,a:.5,wx:1.1}),X.fire([-8,.1,-53],4,{sm:0}),X.smoke([12,1,24],5,{n:9,T:7,a:.45,wx:1.1,seed:6}),X.fire([12,.1,24],2.6,{sm:0})]},$=>{
  const RB=[[0,-3.4,-5],[1,-1.2,-3.2],[2,1.2,-3.4],[3,3.4,-5],[4,0,-1.2]];
  RB.forEach(q=>$.at('r'+q[0],q[1],q[2],0,{g:0}));$.at('mec',0,-13.0,180,{g:0,a:'stand',free:1,look:'r4'});
  $.s(3.4,{c:[[2.7,1.1,-17.4],[2.3,1.2,-16.8]],a:[[0,1.7,-8],[0,1.7,-8]],f:[44,41]},{mv:Object.fromEntries(RB.map(q=>['r'+q[0],{x:q[1]*.9,z:q[2]-3.0,c:'Walk',keep:1}])),ev:[.5,1.3,2.1,2.9].map(x=>[x,'thud',{k:1.4}])});
  RB.forEach(q=>$.off('r'+q[0]));
  $.s(1.8,['mcu','mec',{a:20,f:32}],{one:{mec:{k:[[0,'stand'],[.5,'stand'],[1.0,'guard','io'],[9,'guard']]}},ev:[[.6,'gear',{}],[.9,'metal',{g:.3}]]});
  F.brawl($,{a:'mec',p:[0,0,-11],bs:['r0','r1','r2','r3'],yaw:180,sd:9,keep:[-20,-4],sa:{free:1}});
  // 마지막 하나: 하늘로 집어 던짐
  $.at('mec',0,-12,180,{g:0,free:1});$.at('r4',0,-10.2,0,{g:0});
  const TT=1.15,thr={pre:s=>{s.skip=Object.assign(s.skip||{},{mec:1,r4:1});},f:(t,L,s)=>{act(A.mec,t,[[0,'guard'],[.25,'catch','in'],[.75,'duck','io'],[TT,'up','in'],[1.9,'up'],[2.6,'stand','io'],[9,'stand']],[0,0,-12],180,{});const u=Math.max(0,t-TT),a=W('r4'),y=u>0?u*34:lerp(0,.5,ss(.5,TT,t));act(a,t,[[0,'guard'],[.3,'hang','io'],[9,'hang']],[u*5,y,-10.4-u*3],0,{tilt:[u*300,0,u*120]});if(u>1.25)a.g.visible=false;s.P.mec={x:0,y:0,z:-12,yaw:180};}};
  $.s(4.2,(t,L,s)=>{const k=ss(1.0,2.0,t);L.cam=[3.3,.75,-15.6];L.at=[lerp(0,2.4,k),lerp(1.7,16,k),lerp(-11,-9,k)];L.fov=lerp(44,56,k);},{x:[thr,X.boom([6.25,43,-14.1],TT+1.25,7.5,{dust:0})],ev:[[.28,'clash',{g:.6}],[TT,'whoosh',{k:2}]],sh:[[.3,.5,5]]});
  $.off('r4');$.at('mec',0,-12,180,{g:0,a:'stand',free:1,look:[0,2,10]});$.s(2.0,['ms','mec',{a:-20,f:36}],{b:(t,L,s)=>{s.st.mec.hd=[0,lerp(0,-22,ss(.3,.8,t))+lerp(0,40,ss(1.0,1.6,t)),0];},ev:[[.4,'gear',{}]]});
});after('6f4','6f3');
})();
