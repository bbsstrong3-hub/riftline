/* 4부 도시 (뒤): 구조, 박격포와 거대 로봇, 매캅 2차전, 무너지는 건물, 내민 손 */
'use strict';
(function(){const X=F.X,{E,lerp,ss,S,sat,N,act,clash}=F.hp,A=F.hp.A,fv=F.fv,Y=F.yawTo,add=F.vadd,D=Math.PI/180;
const FT=()=>X.fortUp([16,150,-210],24,{sc:1.4});
Object.assign(F.FP,{lift2:{hip:[0,-.06,0],hr:[0,0,0],sp:[8,0,0],hd:[24,0,0],L:[[-.17,0,-.12],[-16,12,0]],R:[[.17,0,.18],[-36,-14,0]],l:[[-.27,1.90,-.22],[-1,-.2,.3],[0,1,-.35],[1,0,.2],8],r:[[.27,1.90,-.22],[1,-.2,.3],[0,1,-.35],[-1,0,.2],8]},
  open:{hip:[0,-.05,0],hr:[0,0,0],sp:[4,0,0],hd:[4,0,0],L:[[-.22,0,-.04],[0,16,0]],R:[[.22,0,.04],[0,-16,0]],l:[[-.72,1.26,-.06],[-.3,-.8,.3],[-1,.05,-.2],[0,1,0],12],r:[[.72,1.26,-.06],[.3,-.8,.3],[1,.05,-.2],[0,1,0],12]},
  give:{hip:[0,-.40,.02],hr:[-8,0,0],sp:[-8,8,0],hd:[24,-8,0],L:[[-.15,-.01,.38],[-72,8,0],[-.15,-1,-.7]],R:[[.16,0,-.30],[0,-6,0],[.1,.3,-1]],l:[[-.27,.52,-.14],[-1,.1,.4],[.15,-.7,-.8],[.9,.2,-.1],30],r:[[.14,1.10,-.60],[1,-.5,.2],[-.05,.18,-1],[-.35,.9,0],10]}});
/* 거대 로봇 (세 배) */
const TN='r8',TK=3.0,tnat=.98*1.32*TK;if(F.SET==='C'){const rs=F.resetSet;F.resetSet=()=>{rs&&rs();const a=F.army&&F.army[8];if(a&&a._big){a.g.scale.setScalar(a.k);a._big=0;}};}
const big=(a,t,o)=>{a.g.scale.setScalar(a.k*TK);a._big=1;a.g.updateMatrixWorld(true);if(!(o&&o.dead)){const h=a.pos('Head'),f=fv(180);F.put(0,[h.x+f[0]*.6,h.y+.32,h.z+f[2]*.6],2.3,[13,1.5,.45],.62);F.put(0,[h.x+f[0]*.6,h.y+.32,h.z+f[2]*.6],.7,[15,3,1],.9);}};
const titan=(p0,p1,d,o)=>{o=o||{};const l=Math.hypot(p1[0]-p0[0],p1[1]-p0[1]),v=l/d,st=.665*tnat/Math.max(.01,v),T=[];if(l>.5)for(let t=(o.ph||.35)*st;t<d;t+=st)T.push(t);const ps=t=>{const e=sat(t/d);return [lerp(p0[0],p1[0],e),0,lerp(p0[1],p1[1],e)];};
  return {pos:ps,pre:s=>{s.skip=Object.assign(s.skip||{},{[TN]:1});s.st[TN]={x:p0[0],z:p0[1],y:0,yaw:180,a:'idle',g:0};},f:(t,L,s)=>{const a=F.who(TN),p=ps(t),T0=s.T+t;if(o.keys)act(a,t,o.keys,p,180,{tilt:o.tilt&&o.tilt(t)});else if(l>.5)a.show().pose({p,yaw:180,clip:[['Walk',(l*sat(t/d))/tnat+.665*(1-(o.ph||.35)),1]],sp:[-4,0,0]});else a.show().pose({p,yaw:180,clip:[['Idle',T0*.4,1]]});if(a.c.gun)a.c.gun.visible=false;big(a,t);s.P[TN]={x:p[0],y:0,z:p[2],yaw:180};
    T.forEach((x,i)=>{const u=t-x;if(u>0&&u<2){const q=ps(x);F.dustRing([q[0]+(i%2?-.9:.9),.02,q[2]+1.0],u,4.2,i*31+5,{n:20,T:1.8});F.chunks([q[0]+(i%2?-.9:.9),.1,q[2]+1.2],i*17+3,u,{n:14,sp:3.5,s:.08});}});},ev:T.map(x=>[x,'thud',{k:3.4}]).concat(T.map(x=>[x+.05,'rumble',{d:.6,g:.35}])),sh:T.map(x=>[x,o.sk==null?.7:o.sk,6])};};
/* 4-5 옆길 구조 */
F.scene('4d2','C',{m:'battle',st:1,kr:'gold',mus:'war1',amb:'battle',t0:280,hand:.20,pre:.3,post:.45,side:1,xa:[FT(),X.barr,X.war(6)]},$=>{
  $.at('med',6.0,1.0,-90,{g:1}).at('c3',16.1,3.7,90,{a:'clip',c:'CrouchIdle',look:'med'}).at('c5',16.7,4.9,100,{a:'clip',c:'CrouchIdle',look:'med'});
  $.s(2.9,{on:'med',c:[[2.5,1.1,-3.3],[2.8,1.15,-2.7]],a:[[.3,1.2,0],[.6,1.2,0]],f:[38,35]},{mv:{med:{x:14.7,z:3.0,c:'Sprint'}},x:[X.vol([34,2,0],s=>{const p=s.P.med;return [p.x+1.3,.2,p.z-.7];},.15,18,8,{seed:5,sp:1.1})]});
  const gr=(k,t0)=>({f:(t,L,s)=>{const a=F.who(k),p=a.pos('Chest'),q=ss(t0,t0+.5,t);F.put(0,[p.x,p.y-.05,p.z],1.5,[1.2,7,3.4],.30*q);for(let i=0;i<14;i++){const u=((t*.7+S(i,3))%1),b=i*2.4+t*1.5;F.put(0,[p.x+Math.cos(b)*.45,p.y-.5+u*1.2,p.z+Math.sin(b)*.45],.10,[2,9,4.5],.8*q*(1-u));}F.lamp([p.x-.3,p.y+.2,p.z-.5],[.3,1,.55],8*q,4);},ev:[[t0,'chime',{g:.6}]]});
  $.set('med',{g:0,a:'heal',yaw:-90,x:15.1,z:3.5,look:'c3'}).set('c3',{a:'clip',c:'CrouchIdle',x:16.3});
  $.say('X09',{c:[[15.5,1.25,.6],[15.5,1.2,.9]],a:[[15.6,.95,3.4],[15.6,.95,3.4]],f:[37,34]},{pre:.25,post:1.1,x:[gr('c3',.5)]});
  $.at('r0',34,1.0,90,{g:0}).at('r1',36,-2.4,90,{g:0}).at('r2',38,3.6,90,{g:0});
  $.s(2.4,{c:[[19.2,.6,-2.4],[19.0,.7,-2.3]],a:[[33,1.7,0],[32,1.7,0]],f:[35,33]},{mv:{r0:{x:29,z:1,c:'Walk'},r1:{x:30.6,z:-2.4,c:'Walk'},r2:{x:33,z:3.6,c:'Walk'}},x:[X.gun('r0',.5,10,8,[16,1.0,3],{na:1,sp:1.4}),X.gun('r1',.8,9,8,[16,1.0,2],{na:1,sp:1.4})]});
  $.at('spec',13.6,-4.8,-90,{g:1,a:'aim',aim:'r1'});
  $.s(1.9,['ms','spec',{a:28}],{x:[X.gun('spec',.15,14,11,'r1',{})]});
  $.s(1.7,{c:[[26.2,.7,-5.4],[26.4,.8,-5.0]],a:[[30.6,1.5,-2.4],[30.6,1.5,-2.4]],f:[38,36]},{x:[X.vol('spec',[30.6,1.4,-2.4],.05,9,13,{metal:true,sp:.3,fs:.4}),X.wreck('r1',.75,1.9)]});$.off('r1');
  $.say('X08',['mcu','spec',{a:-22}],{pre:.2,post:.6,set:{spec:{a:'idle',aim:null,look:[30,1,-2]}}});
  $.off('spec').set('med',{look:[17.6,3,.4]}).set('c3',{look:[17.6,3,.4]}).set('c5',{look:[17.6,3,.4]});
  $.s(2.3,{c:[[11.9,1.15,-.7],[12.3,1.15,-.5]],a:[[16.9,1.6,2.0],[16.8,1.5,2.0]],f:[41,38]},{ln:[['X10',.3]],x:[X.drop('r0',[17.5,0,.2],.95,{h:7,yaw:90,end:'guard',sk:.8})]});
  $.at('r0',17.5,.2,Y(17.5,.2,15.8,3),{g:0,k:[[0,'guard'],[.1,'guard'],[.6,'up','io'],[9,'up']]});
  $.s(1.1,{c:[[15.0,.55,3.1],[15.0,.6,3.0]],a:[[17.4,1.9,.2],[17.4,2.1,.2]],f:[46,44]},{one:{med:{a:'none'},c3:{a:'none'},c5:{a:'none'}},ev:[[.2,'gear',{}]]});
  $.at('nova',13.3,-1.2,Y(13.3,-1.2,17.5,.2),{g:1,a:'aim',aim:'r0'}).set('r0',{k:[[0,'up'],[9,'up']]});
  $.s(2.0,['ots','nova,r0',{d:1.3,f:36}],{x:[X.gun('nova',.08,11,13,'r0',{sp:.2}),X.wreck('r0',.95,1.7)]});$.off('r0');
  $.say('X02',['mcu','nova',{a:24}],{pre:.2,post:.45,set:{nova:{a:'idle',aim:null,look:'med'}}});
  $.set('med',{a:'idle',g:1,look:null}).set('c3',{a:'idle',look:null}).set('c5',{a:'idle',look:null}).set('nova',{a:'aim',aim:'r2'});
  $.s(3.2,{c:[[5.9,1.2,.6],[5.0,1.3,1.2]],a:[[14,1.2,2.6],[10,1.2,3.4]],f:[38,37]},{mv:{c3:{p:[[9,4.2],[3.4,5.2]],c:'Sprint'},c5:{p:[[9.5,2.8],[2.2,3.9]],c:'Sprint',t0:.1},med:{p:[[9.6,3.6],[4.6,4.6]],c:'Sprint',t0:.25}},x:[X.gun('nova',.2,14,10,'r2',{}),X.gun('r2',.5,10,7,'nova',{sp:2,na:1}),X.wreck('r2',1.9,1.8)]});
});
/* 4-5.5 거리 위 추격 */
F.scene('4d3','C',{m:'battle',st:1,kr:'gold',mus:'air1',amb:'battle',t0:306,hand:.18,pre:.3,post:.45,side:1,xa:[FT(),X.war(21)]},$=>{
  const KF=(f,d)=>Array.from({length:Math.ceil(d*12)+2},(_,i)=>[i/12,f(i/12)]);const R5=[0,1,2,3,4];
  const dv=i=>t=>[lerp(-26+i*14,-6+i*3,sat(t/2.6)),lerp(74+i*5,11+(i%2)*3,Math.pow(sat(t/2.6),.8)),lerp(-190-i*9,16-i*3,sat(t/2.9+.02*i))];
  $.at('bast',-.9,10.1,0,{g:1,a:'aim',aim:[0,14,-40]}).at('spec',-4.4,10,0,{g:1,a:'aim',aim:[0,14,-40]}).at('nova',2.2,10,0,{g:1,a:'aim',aim:[0,14,-40]});
  $.s(3.0,{c:[[-2.6,1.5,14.6],[-2.5,1.6,14.2]],a:[[0,9,-10],[0,8,-10]],f:[54,50]},{x:[X.barr].concat(R5.map(i=>X.fly('r'+i,KF(dv(i),3.0),{jl:2.2})),[X.gun('bast',.9,18,12,[0,16,-50],{}),X.gun('nova',1.0,16,11,[2,16,-50],{}),X.gun('spec',1.1,16,11,[-2,16,-50],{})]),ev:[[.2,'jet',{t1:3}],[1.6,'whooshfly',{}],[2.3,'whooshfly',{}]]});
  $.off('bast','spec','nova',...R5.map(i=>'r'+i));
  $.s(1.9,{c:[[2.2,.5,-3.4],[2.0,.6,-3.2]],a:[[0,1.2,-6],[.3,13,-7.5]],f:[46,50]},{x:[X.fly('kr',[[0,[0,0,-6]],[.45,[0,0,-6]],[1.9,[.4,26,-9],'in']],{yaw:0,keys:[[0,'duck'],[.40,'duck'],[.6,'superP','out'],[9,'superP']],tilt:[[0,0],[.5,0],[.9,-8]],jl:2.2}),X.dust([0,.02,-6],.45,4,{q:1})],ev:[[.45,'launch',{}]]});
  // 쫓고 쫓기기
  const fk=t=>[Math.sin(t*1.9)*3.2,17+Math.sin(t*1.3)*2.6,40-t*31],fr=i=>t=>{const q=fk(t-.34-i*.13);return [q[0]+(i%2?1:-1)*(1.5+i*.55),q[1]+1.2-i*.5,q[2]+1.5];};
  const shots=(t0,c)=>c.map(([i,T,ox,oy])=>X.ray('r'+i,(t,s)=>{const q=fk(t);return [q[0]+ox,q[1]+oy,q[2]-26];},T+t0,.22,{w:.16,c:[14,2.6,.8]}));
  $.s(3.4,(t,L,s)=>{const q=fk(t);L.cam=[q[0]*.5+1.3,q[1]+.3+Math.sin(t*1.1)*.6,q[2]-8.0];L.at=[q[0]*.8,q[1]+.5,q[2]+2];L.fov=46;},{R:12,x:[X.fly('kr',KF(fk,3.4),{roll:KF(t=>Math.cos(t*1.9)*-34,3.4),jl:2})].concat([0,1,2,3].map(i=>X.fly('r'+i,KF(fr(i),3.4),{jl:1.8})),shots(0,[[0,.4,1.4,.8],[1,.8,-1.6,-.5],[0,1.3,.8,-1.2],[2,1.7,-1.2,1.0],[1,2.1,1.6,.2],[3,2.5,-.9,-1.0],[0,2.9,1.2,1.1]])),ev:[[0,'whooshfly',{}],[1.6,'whooshfly',{}]]});
  const ft=t=>fk(t+3.0);const f2=i=>t=>fr(i)(t+3.0);
  $.s(3.0,(t,L,s)=>{const a=f2(0)(t),q=ft(t);L.cam=[a[0]+1.0,a[1]+1.7,a[2]+4.2];L.at=[q[0],q[1]+.5,q[2]-5];L.fov=47;},{R:14,x:[X.fly('kr',KF(ft,3.0),{roll:[[0,0],[.7,0],[1.35,360,'io'],[1.9,360],[2.5,0,'io'],[3,0]],jl:2})].concat([0,1,2,3].map(i=>X.fly('r'+i,KF(f2(i),3.0),{jl:1.8})),[[0,.2,.9,.4],[1,.55,-.8,.9],[2,.95,.2,-.4],[0,1.4,-.6,.3],[3,1.8,.9,-.5],[1,2.2,.3,1.0]].map(([i,T,ox,oy])=>X.ray('r'+i,(t,s)=>{const q=ft(t);return [q[0]+ox*1.6,q[1]+oy*1.6,q[2]-30];},T,.20,{w:.14,c:[14,2.6,.8]})))});
  // 갑자기 멈춤: 하나를 붙잡아 던짐
  const ks=t=>[0,18+.15*Math.sin(t*3),lerp(6,-9,E.out(sat(t/.7)))],r1=t=>t<.95?[lerp(1.6,.2,sat(t/.95)),lerp(19.5,18.1,sat(t/.95)),lerp(26,-10.9,sat(t/.95))]:t<1.45?[lerp(.2,-.9,(t-.95)/.5),18.1+Math.sin((t-.95)*6.28)*.7,lerp(-10.9,-10.2,(t-.95)/.5)]:[lerp(-.9,2.2,sat((t-1.45)/.5)),lerp(18.1,17,sat((t-1.45)/.5)),lerp(-10.2,-33,sat((t-1.45)/.5))],r0=t=>[lerp(-3,2.2,ss(.2,1.9,t)),lerp(21,17,ss(.3,1.9,t)),t<1?lerp(22,-34,sat(t/1.0)):-34];
  $.s(2.9,{c:[[6.4,18.6,-4.0],[5.6,18.9,-4.6]],a:[[-.2,18.9,-9],[.4,18.4,-16]],f:[46,44]},{R:12,x:[X.fly('kr',KF(ks,2.9),{yaw:[[0,0],[.5,0]],tilt:[[0,-74],[.25,-74],[.6,6,'io'],[9,0]],keys:[[0,'superP'],[.3,'superP'],[.6,'guard','io'],[.9,'grab','in3'],[1.25,'grab'],[1.45,'throw','io'],[1.9,'throw'],[2.4,'guard','io'],[9,'guard']],jl:1.4}),X.fly('r1',KF(r1,2.9),{yaw:0,tilt:[[0,-74],[.95,-60],[1.5,-20]],roll:[[0,0],[.95,0],[1.45,120],[2.0,500]],jet:.6}),X.fly('r0',KF(r0,2.9),{yaw:[[0,0],[1.0,0],[1.5,180]],jl:1.6}),X.wreck('r1',1.95,2.2,{p:[2.2,16.2,-33.5]}),X.wreck('r0',2.0,2.4,{p:[2.4,16.6,-34]})],ev:[[.25,'whooshfly',{}],[.92,'clash',{k:1.4}],[1.45,'whoosh',{k:2}]],sh:[[.92,.5,5]]});
  // 빛줄기 한 번에 둘
  const b2=t=>[-4.6+t*.6,23-t*1.2,-62+t*7],b3=t=>[4.8-t*.5,20-t*.4,-66+t*7];
  $.s(2.7,{c:[[2.3,20.4,-5.2],[1.9,20.3,-6.0]],a:[[0,19.3,-24],[.4,19.3,-26]],f:[42,39]},{R:12,x:[X.fly('kr',[[0,[0,18,-9]],[2.7,[0,18.1,-9]]],{yaw:0,tilt:0,keys:[[0,'guard'],[.25,'wind','io'],[.55,'point','in3'],[9,'point']]}),X.fly('r2',KF(b2,2.7),{yaw:180}),X.fly('r3',KF(b3,2.7),{yaw:180}),X.ray('kr',t=>{const a=b2(t),b=b3(t),k=ss(1.0,1.45,t);return [lerp(a[0],b[0],k),lerp(a[1]+1.2,b[1]+1.2,k),lerp(a[2],b[2],k)];},.65,1.1,{w:.34}),X.wreck('r2',.95,2.4,{p:b2(.95)}),X.wreck('r3',1.55,2.6,{p:b3(1.55)})],ev:[[.2,'powerup',{g:.25,d:.4}]]});
  const jets={f:(t,L,s)=>{for(const k of['kr','r4'])if(F.who(k).g.visible)for(const f of['L','R']){const a=F.who(k),e=a.pos('Foot'+f),b=a.pos('LowerLeg'+f);F.jet([e.x,e.y,e.z],F.vnrm([e.x-b.x,e.y-b.y,e.z-b.z]),1,s.T+t,{l:1.5,w:.20,c:k==='kr'?[13,8,2]:[12,3.2,1]});}},ev:[[0,'jet',{t1:99}]]};
  const du=X.duel([['hook','b'],['slip','a'],['upper','a']],{p:[0,18,-12],yaw:-40,seed:5,a:'kr',b:'r4'}),dT=du.ev.filter(e=>e[1]==='clash').pop()[0]+.45;
  $.at('kr',0,-12,-40,{g:0,y:18}).at('r4',0,-13,140,{g:0,y:18});
  $.s(dT+.95,F.dcam(4.6,-.8,1.3,1.5,40,{in:.6,gy:18}),{x:[du,jets,X.wreck('r4',dT,2.6)]});$.off('r4','kr');
  // 도시 위, 요새를 봄
  $.s(3.4,{c:[[1.9,25.2,-5.0],[1.5,25.0,-5.6]],a:[[5,40,-60],[6,46,-70]],f:[44,41]},{R:10,x:[X.fly('kr',[[0,[0,23.4,-11]],[3.4,[0,23.7,-11]]],{yaw:-8,tilt:0,keys:[[0,'guard'],[.5,'stand','io'],[9,'stand']]})],ev:[[0,'ship',{t1:99}]]});
});
/* 4-6 박격포 */
F.scene('4e','C',{m:'battle',st:1,kr:'gold',mus:'mortar',amb:'battle',t0:330,hand:.20,pre:.35,post:.5,side:1,xa:[FT(),X.barr,X.war(9)]},$=>{
  const MP=[-10.2,.17,11.3],MY=168;const mo=(rc)=>F.mort(MP,MY,{k:2.0,rc}),MO={f:()=>mo(0)};
  const G=[];for(let i=0;i<8;i++)G.push([(-1+i%3)*4.2+(i%2)*1.1,-34-Math.floor(i/3)*6]);const army=()=>G.forEach((q,i)=>$.at('r'+i,q[0],q[1],180,{g:0,a:'idle'})),noA=()=>{for(let i=0;i<9;i++)$.off('r'+i);};
  army();$.s(4.4,{c:[[1.4,3.2,-14],[1.0,2.6,-15]],a:[[0,1.4,-36],[0,1.4,-34]],f:[40,37]},{mv:Object.fromEntries(G.map((q,i)=>['r'+i,{x:q[0],z:q[1]+7,c:'Walk',keep:1}]))});noA();
  // 벽 뒤에서 버팀
  const H=(a,h)=>$.at('bast',-.9,10.2,0,{g:1,a,h}).at('spec',-4.4,10.1,0,{g:1,a,h}).at('nova',2.2,10.1,0,{g:1,a,h}).at('med',5.2,10.6,0,{g:1,a,h});
  H('crouch',-.42);$.set('bast spec nova med',{low:.55,look:[0,1,0]});
  $.say('X01',{c:[[-2.6,1.05,13.9],[-2.3,1.1,13.5]],a:[[.8,.95,9.4],[.9,.95,9.4]],f:[43,40]},{pre:.35,post:1.5,x:[X.vol([0,2,-25],[.6,.84,8.5],0,26,10,{sp:3.0,seed:4}),X.vol([0,2,-25],[-.6,2.2,20],.2,10,8,{sp:3.0,seed:9})]});
  // 땅이 울림
  $.s(3.3,['cu','bast',{a:-24}],{set:{bast:{a:'crouch',h:-.3,low:.8,lks:[[0,[0,1,0]],[.9,[0,1.6,-40]],[1.7,[0,7,-50]]]}},ln:[['X04',1.9]],ev:[[.35,'thud',{k:3}],[1.25,'thud',{k:3.4}],[2.15,'thud',{k:3.8}]],sh:[[.35,.5,6],[1.25,.7,6],[2.15,.9,6]]});
  const FR=[[0,-2.5,-63.5],[1,2.9,-64.5],[2,-2.2,-70],[3,3.3,-71]];FR.forEach(q=>$.at('r'+q[0],q[1],q[2],180,{g:0}));const fr=d=>Object.fromEntries(FR.map(q=>['r'+q[0],{x:q[1],z:q[2]+d,c:'Walk',keep:1}]));
  $.s(5.0,{c:[[1.9,.45,-49.6],[1.6,.6,-49.0]],a:[[.2,3.4,-66],[.2,4.0,-62]],f:[46,48]},{R:16,mv:fr(11),x:[titan([.2,-74],[.2,-62],5.0,{}),X.smoke([-3,0,-60],3.4,{seed:4,n:9,a:.45}),X.smoke([4,0,-64],3.0,{seed:8,n:9,a:.45})],ev:[[2.6,'mus',{k:'titan'}]]});
  $.s(3.4,{c:[[-3.4,.9,-44.5],[-3.0,1.1,-45.2]],a:[[.2,4.6,-57],[.2,5.0,-55]],f:[43,40]},{R:12,x:[titan([.2,-60],[.2,-52.5],3.4,{ph:.6})]});
  FR.forEach(q=>$.off('r'+q[0]));
  // 총이 안 먹힘
  H('aim');$.set('bast spec nova med',{low:0,look:null,lks:null,aim:[.2,4.4,-44]});const gunAll=(t0)=>[X.gun('bast',t0,20,12,[.2,4.4,-44],{}),X.gun('spec',t0+.1,18,11,[.2,4.2,-44],{}),X.gun('nova',t0+.15,18,11,[.2,4.0,-44],{}),X.gun('med',t0+.2,16,10,[.2,4.3,-44],{})];
  $.s(2.3,{c:[[8.6,1.9,13.2],[7.8,1.8,12.8]],a:[[0,1.4,8],[0,1.5,7]],f:[42,40]},{x:gunAll(.1).concat([titan([.2,-50],[.2,-45],2.3,{sk:.3})])});
  const vT=()=>[0,1,2].map(i=>X.vol([i*3-3,1.5,9],s=>{const p=s.P[TN]||{z:-44};return [.2,4.0+i*.5,p.z+.9];},.05+i*.03,18,11,{metal:true,sp:.7,fs:1,seed:i*7+2}));
  $.s(2.4,{c:[[4.0,2.4,-32],[3.6,2.6,-32.6]],a:[[.2,4.2,-43],[.2,4.4,-42]],f:[44,42]},{R:12,x:[titan([.2,-46],[.2,-41.5],2.4,{ph:.5})].concat(vT())});
  // 거대 로봇이 쏨
  $.set('bast spec nova med',{aim:null,a:'crouch',h:-.3});
  $.s(2.7,{c:[[5.0,8.0,-49],[4.5,7.6,-48]],a:[[0,1.6,2],[0,1.0,4]],f:[46,44]},{R:16,x:[titan([.2,-41],[.2,-41],2.7,{keys:[[0,'stand'],[.3,'stand'],[.9,'point','io'],[9,'point']]}),X.ray(TN,(t)=>[lerp(7.5,.5,ss(1.1,2.2,t)),.7,8.6],1.0,1.3,{w:.9,c:[14,3.2,1.0]}),X.boom([6.0,.5,8.4],1.25,2.6),X.boom([3.6,.5,8.4],1.55,2.8),X.boom([1.4,.5,8.4],1.9,3.0)],ev:[[.4,'charge',{d:.6}]]});
  $.off('bast');
  $.s(2.0,{c:[[-7.6,1.0,16.6],[-7.9,1.1,16.9]],a:[[1.0,1.1,9.6],[-3.6,.9,11.4]],f:[46,44]},{one:{nova:{a:'clip',c:'CrouchIdle',g:0},med:{a:'clip',c:'CrouchIdle',g:0},spec:{a:'clip',c:'CrouchIdle',g:0}},x:[X.boom([3.4,.5,8.4],.05,3.0),X.boom([.8,.6,8.3],.32,3.0),{pre:s=>{s.st.bast={x:-1,z:10.2,y:0,yaw:90,a:'none',g:0};},f:(t,L,s)=>{const e=1-Math.pow(1-sat((t-.35)/1.1),2);A.bast.show().pose({p:[lerp(-1.0,-6.6,e),0,lerp(10.2,13.4,e)],yaw:62,clip:[[t<.35?'Idle':'Roll',t<.35?t:Math.min((t-.35)*1.05,ANIM.clips.Roll.dur-.02),1]]});if(A.bast.c.gun)A.bast.c.gun.visible=false;}}],ev:[[.5,'fall',{k:'bast'}]]});
  // 덮개 밑의 박격포
  $.at('bast',-8.6,12.5,Y(-8.6,12.5,-10.2,11.3),{g:0,a:'clip',c:'Kneel',ct:.5,cr:0,look:[-10.2,1.0,11.3]}).off('nova','spec','med');
  $.s(3.0,{c:[[-12.1,.9,8.0],[-11.9,1.0,8.3]],a:[[-9.8,1.0,11.8],[-9.7,1.05,11.9]],f:[40,36]},{one:{bast:{a:'clip',c:'Interact',ct:0,cr:1}},x:[MO,X.smoke([-10.2,.2,11.3],.8,{a:.2})],ev:[[.5,'metal',{g:.5}],[1.4,'gear',{}]]});
  $.say('D12',{c:[[-7.9,1.5,10.4],[-8.0,1.5,10.6]],a:[[-8.6,1.48,12.5],[-8.6,1.5,12.5]],f:[32,28]},{pre:.5,post:.7,x:[MO],set:{bast:{a:'idle',yaw:20}}});
  $.at('spec',-4.4,10.1,0,{g:1,look:'bast'}).at('nova',2.2,10.1,0,{g:1,look:'bast'}).at('med',5.2,10.6,0,{g:1,look:'bast'});
  $.say('D32',{c:[[-6.9,1.38,8.3],[-7.0,1.42,8.7]],a:[[-8.05,1.50,11.0],[-8.05,1.54,11.0]],f:[35,30]},{pre:.5,post:.5,x:[MO],one:{spec:{a:'none'},nova:{a:'none'},med:{a:'none'}},set:{bast:{x:-8.0,z:11.0,yaw:-26,look:[-3,1.5,8]}}});
  $.s(1.8,{c:[[.9,1.42,6.9],[1.1,1.45,7.1]],a:[[3.3,1.35,10.3],[3.3,1.38,10.3]],f:[38,36]},{one:{bast:{a:'none'},spec:{lks:[[0,'bast'],[.7,[0,3,-30]]]},nova:{lks:[[0,[-8,1.5,13]],[.6,[0,3,-30]]]},med:{lks:[[0,[-8,1.5,13]],[.8,[0,3,-30]]]}}});
  const rc=(t,L)=>{let r=0;L.forEach(T=>{const u=t-T;if(u>0)r+=Math.exp(-u*9)*Math.cos(u*22);});return r;};
  const fire1=(T)=>({f:(t,L)=>{const u=t-T;if(u<0)return;const p=[MP[0]-.05,MP[1]+1.75,MP[2]-.35];if(u<.10){F.put(5,p,1.9,[15,8,3],1-u/.10,{f:3,r:u*20});F.lamp(p,[1,.6,.3],90*(1-u/.1),16);}for(let i=0;i<14;i++){const k=Math.min(1,u/1.6);F.put(i%2?2:6,[p[0]+(S(i,T*9|0)-.5)*1.2*k,p[1]+.3+k*(1.0+S(i,2)*1.4),p[2]-k*(.3+S(i,3)*.9)],.5+k*1.3,[.62,.60,.58],.42*(1-k),{f:(i*5+t*18)%63,r:i+t*.3});}if(u<.5){const q=[p[0]+u*6,p[1]+u*34,p[2]-u*26];F.tracer(p,q,.001,1,{w:.12,l:2.5,c:[14,8,3]});}},ev:[[T,'mortar',{}]],sh:[[T,.7,7]]});
  const load=(t,T)=>{const b=ss(T-.55,T-.2,t)*(1-ss(T-.06,T+.25,t));A.bast.hand('R',{p:[lerp(.30,.12,b),lerp(.95,1.66,b),lerp(-.1,-.52,b)],e:[1,-.2,.3],f:[0,-.5,-.8],t:[-1,0,0],c:40});A.bast.hand('L',{p:[lerp(-.30,-.10,b),lerp(.95,1.50,b),lerp(-.1,-.52,b)],e:[-1,-.2,.3],f:[0,-.3,-.9],t:[1,0,0],c:40});};
  const T1=1.5;$.set('bast',{x:-9.35,z:12.0,yaw:Y(-9.35,12.0,-10.15,11.3),look:null,a:'idle'}).off('spec','nova','med');
  $.s(3.2,{c:[[-12.1,1.45,13.7],[-12.0,1.5,13.5]],a:[[-9.7,1.40,11.7],[-9.7,1.55,11.7]],f:[44,41]},{x:[{f:t=>{mo(rc(t,[T1]));load(t,T1);}},fire1(T1)],ev:[[T1-.3,'metal',{g:.3}]]});
  army();G.forEach((q,i)=>{$.C.st['r'+i].z+=7;});
  $.s(4.4,{c:[[-2.6,10.5,-11],[-2.0,9,-14]],a:[[0,0,-27.5],[0,0,-28.5]],f:[46,44]},{mv:Object.fromEntries(G.map((q,i)=>['r'+i,{x:q[0],z:q[1]+10.5,c:'Walk',keep:1}])),x:[X.shell([-9,2,13],[.6,.2,-27],-.4,1.9,{h:30,z:5.5}),X.wreck('r1',1.52,2.4),X.wreck('r0',1.60,1.6),X.wreck('r2',1.66,1.6),X.wreck('r4',1.72,1.5)]});noA();
  const TL=[.5,1.25,2.0,2.75,3.5];$.s(4.4,{c:[[-7.0,2.2,15.2],[-7.4,2.1,14.8]],a:[[-9.7,1.6,10.9],[-9.3,2.3,8.4]],f:[42,42]},{x:[{f:t=>{mo(rc(t,TL));const T=TL.find(x=>t<x+.3)||9;load(t,T);}}].concat(TL.map(fire1))});
  const H1=[[-3.5,-24,.3],[3.8,-27,.75],[-.8,-32,1.25],[4.6,-36,1.7],[-4.2,-38,2.1],[1.2,-22,2.5],[-2.6,-29,2.95],[3.0,-41,3.3]];
  const RW=[[3,-3.8,-31],[5,4.4,-30],[6,-4.0,-37],[7,0.8,-36],[4,4.2,-38],[0,-1,-24],[1,3.4,-23.5],[2,-3.4,-25]];RW.forEach(q=>$.at('r'+q[0],q[1],q[2],180,{g:0}));
  $.s(4.6,{c:[[8.2,1.0,-12],[7.4,1.2,-13]],a:[[0,2.2,-30],[0,2.4,-30]],f:[46,44]},{x:H1.map((q,i)=>X.shell([-9,2,13],[q[0],.2,q[1]],q[2]-1.5,1.5,{h:30,z:4.2,w:i<3?1:0})).concat([X.wreck('r2',.32,2),X.wreck('r1',.8,1.8),X.wreck('r0',1.3,1.8),X.wreck('r5',1.75,1.8),X.wreck('r6',2.15,1.8),X.wreck('r7',2.5,1.8),X.wreck('r3',3.0,1.8),X.wreck('r4',3.35,1.8)])});
  RW.forEach(q=>$.off('r'+q[0]));
  $.s(3.0,{c:[[-1.0,.5,-20],[-1.0,.6,-19]],a:[[0,2.4,-34],[0,2.6,-34]],f:[48,46]},{x:[[-4,-27,.2],[2.5,-25,.6],[0,-31,1.0],[5,-29,1.35],[-3,-35,1.7],[3,-33,2.1]].map(q=>X.shell([-9,2,13],[q[0],.2,q[1]],q[2]-1.5,1.5,{h:30,z:4.6,w:0}))});
  // 불길을 뚫고 나옴
  const fireAt=(z)=>[X.fire([-4,0,z],2.4,{sm:0}),X.fire([3.6,0,z-3],2.8,{sm:0}),X.fire([-1.5,0,z-6],2.2,{sm:0}),X.smoke([0,1,z-4],3.6,{n:10,a:.5,seed:12})];
  $.s(3.6,{c:[[2.4,.7,-22],[2.0,.9,-22.6]],a:[[.2,4.2,-40],[.2,4.7,-37]],f:[44,42]},{R:14,x:[titan([.2,-46],[.2,-37],3.6,{})].concat(fireAt(-41))});
  $.s(2.0,{c:[[-3.6,2.2,-25],[-3.3,2.3,-25.6]],a:[[.2,5.0,-36],[.2,5.3,-36]],f:[42,37]},{R:12,x:[titan([.2,-36],[.2,-36],2.0,{keys:[[0,'stand'],[.3,'stand'],[1.1,'point','io'],[9,'point']]}),{f:(t)=>{const w=F.who(TN).pos('WristR'),k=ss(.9,2.0,t);F.put(0,[w.x,w.y,w.z+1.0],3.4*k,[14,3.4,1.1],.7*k);F.lamp([w.x,w.y,w.z+2],[1,.3,.15],60*k,16);}}].concat(fireAt(-41)),ev:[[.9,'charge',{d:1.1}]]});
  const T2=1.55;$.s(2.3,{c:[[-12.0,1.6,12.9],[-11.7,1.6,12.8]],a:[[-9.5,1.58,11.9],[-9.5,1.62,11.9]],f:[34,29]},{ln:[['X06',.35]],x:[{f:t=>{mo(rc(t,[T2]));load(t,T2);}},fire1(T2)]});
  const hT=[.55,1.15,1.75],TD=1.95;const tx={f:(t,L,s)=>{const a=F.who(TN);a.g.visible=true;if(t<TD)act(a,t,[[0,'point'],[hT[0],'point'],[hT[0]+.12,'hitB','out3'],[hT[1]-.05,'guard','io'],[hT[1]+.12,'m:hitB','out3'],[hT[2],'hitB'],[9,'hitB']],[.2,0,-36],180,{});else a.show().pose({p:[.2,0,-36-1.5*ss(0,1.5,t-TD)],yaw:180,clip:[['Death',Math.min((t-TD)*.62,ANIM.clips.Death.dur-.03),1]]});big(a,t,{dead:t>TD});s.P[TN]={x:.2,y:0,z:-36,yaw:180};}};
  const dd=ANIM.clips.Death.dur/.62;const sl=t=>t<hT[2]-.04?t:t<hT[2]+1.5?hT[2]-.04+(t-hT[2]+.04)*.2:hT[2]+.268+(t-hT[2]-1.5);
  $.s(4.6,{c:[[7.0,1.6,-22],[6.2,1.9,-23.2]],a:[[.2,4.3,-36],[.2,4.2,-36]],f:[45,41]},{R:14,tw:sl,x:[titan([.2,-36],[.2,-36],4.6,{}),tx,X.shell([-9,2,13],[1.2,5.4,-35.2],hT[0]-1.5,1.5,{h:30,z:3.0}),X.shell([-9,2,13],[-.9,4.4,-35.0],hT[1]-1.5,1.5,{h:30,z:3.4,w:0}),X.shell([-9,2,13],[.2,5.0,-35.0],hT[2]-1.5,1.5,{h:30,z:5.6,w:0}),{f:t=>{const u=t-hT[2];if(u>0){F.chunks([.2,5.0,-35.4],91,u,{n:90,sp:12,s:.22});F.sparks([.2,5.0,-35.2],93,[0,.6,1],u,{n:90,sp:15,life:1.2,w:.03});F.put(4,[.2,4.8,-35.0],1+u*40,[8,5,2.5],.7*Math.max(0,1-u/.4),{f:.1});}}}].concat(fireAt(-41))});
  const TF=dd*.62;$.s(3.4,{c:[[7.0,.9,-29.8],[6.6,1.0,-30.2]],a:[[.2,3.0,-37],[.2,1.2,-38]],f:[48,45]},{R:14,x:[titan([.2,-36],[.2,-36],3.4,{}),{f:(t,L,s)=>{const a=F.who(TN),u=.75+t*1.15;a.show().pose({p:[.2,0,-37.2],yaw:180,clip:[['Death',Math.min(u*.62,ANIM.clips.Death.dur-.03),1]]});big(a,t,{dead:1});F.forms&&0;const q=t-1.45;if(q>0){F.dustRing([.2,.02,-38],q,10,55,{n:40,T:2.6});F.chunks([.2,.3,-38],57,q,{n:60,sp:8,s:.16});}}}].concat(fireAt(-42)),ev:[[1.45,'thud',{k:5}],[1.45,'crash',{g:.9}],[1.5,'rumble',{d:1.6,g:.7}]],sh:[[1.45,1.8,3]]});
  // 한숨 돌림
  $.at('spec',-5.2,12.9,40,{g:1,look:'bast'}).at('bast',-8.0,10.9,-36,{g:0,look:[0,3,-36]});
  $.say('D13',['mcu','spec',{a:-26}],{pre:.9,post:.3,one:{spec:{lks:[[0,[0,2,-36]],[.45,'bast']]}},x:[MO]});
  $.say('D14',{c:[[-7.05,1.5,9.0],[-7.1,1.5,9.15]],a:[[-8.0,1.52,10.9],[-8.0,1.52,10.9]],f:[30,26]},{pre:.7,post:.9,one:{spec:{a:'none'},bast:{lks:[[0,[0,2,-36]],[.35,[-5.2,1.55,12.9]]]}},x:[MO,X.smoke([-10.2,1.6,11.1],.7,{a:.35})]});
  $.at('nova',1.8,7.2,0,{g:1}).at('med',4.2,7.4,0,{g:1}).set('bast',{g:1,a:'idle',x:-3.2,z:7.0,yaw:0,look:null}).set('spec',{x:-5.6,z:7.2,yaw:0,look:null});
  $.say('X05',{c:[[1.2,1.0,-6.5],[.8,1.1,-5.6]],a:[[-.6,1.2,5],[-.6,1.2,2]],f:[40,38]},{pre:.25,post:1.2,mv:{bast:{x:-2.4,z:-3.2,c:'Jog'},nova:{x:2.4,z:-2.6,c:'Jog',t0:.1},spec:{x:-5.0,z:-2.2,c:'Jog',t0:.15},med:{x:4.6,z:-1.4,c:'Jog',t0:.2}}});
});
/* 4-7 매캅 */
F.scene('4f','C',{m:'battle',st:1,kr:'gold',mus:'duel2',amb:'battle',t0:470,hand:.14,pre:.35,post:.5,side:1,xa:[FT(),X.war(13)]},$=>{
  const ball=(P)=>({f:(t,L,s)=>{const p=F.key(P,t),q=F.key(P,Math.max(0,t-.10));F.put(0,p,46,[15,4,1.1],.75);F.put(0,p,17,[24,9,3],.95);F.put(5,p,13,[20,8,3],1,{f:t*26,r:t*7});F.tracer(q,p,.001,1,{w:2.6,l:40,c:[16,4,1.1]});for(let i=1;i<14;i++){const c=F.key(P,Math.max(0,t-i*.07));if(t-i*.07>0)F.put(i%2?2:6,[c[0],c[1]+2,c[2]],9+i*1.3,[.10,.08,.08],.55*(1-i/14),{f:(i*7+t*20)%63,r:i});}F.lamp(p,[1,.4,.2],120,60);}});
  $.at('nova',.5,2.6,180,{g:1,lks:[[0,[-1,1.4,10]],[1.7,[1,1.8,10]]]});
  const P0=[[0,[6,92,-260]],[3.0,[1.4,26,-78]]];
  $.s(3.0,{c:[[.95,1.25,6.3],[.85,1.3,6.0]],a:[[.5,2.25,2.6],[.5,2.35,2.6]],f:[38,36]},{x:[ball(P0)],ev:[[.5,'whistle',{d:2.5}],[.8,'missile',{t1:3.0}]]});
  $.at('kr',-3.0,5.0,-20,{g:0,a:'guard',look:[1,20,-60]});
  $.say('D15',['cu','kr',{a:-22}],{pre:.25,post:.15,ev:[[0,'whistle',{d:1.5}]]});
  const T=.60,IMP={pre:s=>{s.skip=Object.assign(s.skip||{},{kr:1,mec:1});['kr','mec'].forEach(k=>{if(!s.st[k])s.st[k]={x:0,z:0,y:0,yaw:0,a:'idle',g:0};});},f:(t,L,s)=>{const u=t-T,sl=u>0?.9*(1-Math.exp(-u*3.4)):0;const k=ss(.06,T-.06,t),kp=[lerp(-3.0,.5,k),0,lerp(5.0,.35,k)+sl];act(A.kr,t,[[0,'dash'],[T-.14,'dash'],[T-.02,'catch','in3'],[9,'catch']],kp,t<T-.14?Y(-3,5,.5,.35):0,{tilt:[t<T-.14?-22:0,0,0]});s.P.kr={x:kp[0],y:0,z:kp[2],yaw:0};const e=Math.pow(sat(t/T),1.15),mp=[lerp(1.4,.5,e),lerp(24,.02,e),lerp(-70,-1.43,e)+sl];act(A.mec,t,[[0,'superP'],[T-.10,'superP'],[T,'punch','in3'],[9,'punch']],mp,180,{tilt:[t<T-.05?-58:-6,0,0]});s.P.mec={x:mp[0],y:mp[1],z:mp[2],yaw:180};if(u<0){F.put(0,[mp[0],mp[1]+1,mp[2]],8,[13,4,1.2],.5);F.tracer([mp[0]+.2,mp[1]+4,mp[2]-10],[mp[0],mp[1]+1,mp[2]],.001,1,{w:.8,l:14,c:[13,3.6,1.1]});}
    if(u>0){const c=[.5,1.85,-.45+sl];clash(c,u,77,{k:3.6,dir:[0,.4,.2]});F.put(4,c,.6+u*34,[9,5.5,2.5],.8*Math.max(0,1-u/.5),{f:.10});F.dustRing([.5,.02,0],u,9,61,{n:46,T:2.4});F.crack([.5,0,.7],3.0*sat(u*9),5,.95);F.chunks([.5,.1,.4],63,u,{n:70,sp:8,s:.12});F.lamp([c[0],c[1]+.3,c[2]],[1,.6,.3],160*Math.exp(-u*5),26);for(const q of[[-12.4,9,-6],[-12.4,13,-13],[12.4,8,-5],[12.4,14,-14]])F.chunks(q,q[1]*7|0,Math.max(0,u-.10),{n:36,sp:5,s:.09});}},ev:[[T,'clash',{k:3.4}],[T,'boom',{z:2.6}],[T+.1,'glass',{g:.8}],[T-.5,'whooshfly',{}]],sh:[[T,2.2,3.2]]};
  $.set('nova',{g:0,a:'clip',c:'CrouchIdle',look:null,lks:null});
  $.s(3.0,{c:[[6.4,1.15,3.2],[5.4,1.25,2.6]],a:[[.3,1.45,.4],[.3,1.4,.5]],f:[40,37]},{tw:t=>t<T?t:t<T+1.5?T+(t-T)*.2:T+.3+(t-T-1.5),x:[IMP]});
  const KC=(z)=>$.at('kr',.5,z,0,{g:0,k:[[0,'catch'],[9,'catch']]}).at('mec',.5,z-1.78,180,{g:0,k:[[0,'punch'],[9,'punch']]});KC(1.25);
  $.say('D16',['cu','mec',{a:32,f:32}],{pre:.5,post:.5,x:[{f:(t,L,s)=>{F.hp.clash([.5,1.85,.45],.02+(t*9%1)*.05,(t*9|0)+5,{k:.22,dir:[0,.6,0]});}}]});
  $.off('nova');$.at('nova',.6,3.2,180,{g:1});const SL={pre:s=>{s.skip=Object.assign(s.skip||{},{kr:1,mec:1});},f:(t,L,s)=>{const u=Math.max(0,t-.35),e=1-Math.exp(-u*2.8),kz=1.25+2.6*e,mz=-.53-5.4*e;act(A.kr,t,[[0,'catch'],[.25,'catch'],[.42,'punch','in3'],[.8,'guard','io'],[9,'guard']],[.4,0,kz],0,{});act(A.mec,t,[[0,'punch'],[.30,'punch'],[.48,'hitB','out3'],[1.1,'land','io'],[1.9,'guard','io'],[9,'guard']],[.5,0,mz],180,{});s.P.kr={x:.4,y:0,z:kz,yaw:0};s.P.mec={x:.5,y:0,z:mz,yaw:180};if(u>0){F.hp.clash([.45,1.6,.4],u,99,{k:2.2,dir:[0,.4,-.3]});if(u<1.1)for(const a of[A.kr,A.mec])for(const f of['L','R']){const q=a.pos('Foot'+f);F.sparks([q.x,.05,q.z],(t*20|0)*3+(f==='L'?1:2),[0,.6,a===A.mec?1:-1],(t*20)%1/20,{n:8,sp:4,life:.3,w:.012});F.put(2,[q.x,.25,q.z],.7,[.40,.36,.32],.35*(1-u/1.1),{f:(t*30)%63});}}},ev:[[.40,'clash',{k:2.4}],[.42,'whoosh',{k:2}],[.5,'metal',{g:.6}]],sh:[[.40,1.0,4]]};
  $.s(2.5,{c:[[7.4,1.3,-.6],[7.0,1.4,-.8]],a:[[.4,1.4,-.4],[.4,1.4,-.9]],f:[44,42]},{x:[SL],mv:{nova:{p:[[1.6,7.0]],c:'Sprint',t0:.3}}});$.off('nova');
  $.at('kr',.4,3.8,0,{g:0,a:'stand',look:'mec'}).at('mec',.5,-5.9,180,{g:0,a:'guard',look:'kr'});
  $.say('D17',['mcu','kr',{a:-22}],{pre:.7,post:.5});
  $.say('D18',['mcu','mec',{a:24}],{pre:.45,post:.5});
  $.say('D19',['cu','kr',{a:18,f2:26}],{pre:.5,post:.7});
  $.s(2.2,['cu','mec',{a:-16}],{b:(t,L,s)=>{s.st.mec.free=.55*ss(.3,.9,t)*(1-ss(1.3,1.5,t));s.st.mec.pw=1-.5*(Math.sin(t*40)>.6&&t>1.1&&t<1.6?1:0);},ev:[[1.15,'glitch',{}]]});
  $.say('D20',['lowc','mec',{a:20}],{pre:.25,post:.55,set:{mec:{a:'x',k:[[0,'guard'],[.25,'power','io'],[9,'power']]}},x:[{f:(t)=>{const u=t-.3;if(u>0){F.dustRing([.5,.02,-5.9],u,5,71,{n:30});F.put(4,[.5,1.2,-5.9],.5+u*12,[9,2.4,.8],.6*Math.max(0,1-u/.5),{f:.1});}}}],ev:[[.2,'powerup',{g:.5}]],sh:[[.3,.7,3]]});
  $.set('mec kr',{k:null,a:'guard'});
  const dz=(i,o)=>F.duels($,Object.assign({n:2,p:[.3,0,-2.2],yaw:0},o));
  dz(0,{sd:3,cs:2,sets:[[['clash','a'],['jab','b'],['slip','a']],[['hook','b'],['gut','a'],['upper','a']]]});
  dz(0,{sd:7,cs:5,p:[1.6,0,-6.5],yaw:28,slow:[1],sets:[[['jab','b'],['jab','a'],['catch','b']],[['clash','b'],['punch','a']]]});
  $.at('spec',-4.6,9.6,0,{g:1,look:[0,1.8,-6]}).off('kr','mec');
  $.say('D21',['mcu','spec',{a:24}],{pre:.3,post:.5,x:[X.barr],ev:[[.5,'clash',{k:1.5}],[1.6,'clash',{k:1.8}],[2.6,'clash',{k:2}]],sh:[[.5,.3,5],[1.6,.4,5],[2.6,.5,5]]});$.off('spec');
  dz(0,{sd:19,cs:4,p:[2.4,0,-9],yaw:-34,sets:[[['gut','b'],['catch','a'],['hook','a']],[['slam','b'],['slip','a']]]});
  dz(0,{sd:23,cs:7,p:[-.6,0,-12.5],yaw:150,slow:[0],sets:[[['jab','a'],['clash','b'],['upper','b']],[['punch','b'],['hook','b']]]});
  dz(0,{sd:11,cs:1,n:1,p:[-3.0,0,-13],yaw:62,sets:[[['grab','b'],['slip','b']]]});
  // 벽을 타고 올라감
  const WALL={pre:s=>{s.skip=Object.assign(s.skip||{},{kr:1,mec:1});['kr','mec'].forEach(k=>{if(!s.st[k])s.st[k]={x:0,z:0,y:0,yaw:0,a:'idle',g:0};});},f:(t,L,s)=>{const e=Math.pow(sat(t/2.7),.9),y=lerp(1.5,25,e),z=lerp(-13,-20.5,e),j=Math.sin(t*50)*.05;act(A.kr,0,[[0,'hitG'],[9,'hitG']],[-12.05,y,z+j],-90,{tilt:[14,0,0]});act(A.mec,0,[[0,'grab'],[9,'grab']],[-10.45,y-.35,z],90,{tilt:[-26,0,0]});s.P.kr={x:-12.05,y,z,yaw:-90};s.P.mec={x:-10.45,y:y-.35,z,yaw:90};for(const f of['L','R']){const q=A.mec.pos('Foot'+f);F.jet([q.x,q.y,q.z],[.25,-.95,.2],1.2,s.T+t,{l:3.0,w:.30,c:[13,3.2,1]});}
    for(let i=0;i<16;i++){const ti=i*.17,u=t-ti;if(u<0||u>2)continue;const k=Math.pow(sat(ti/2.7),.9),q=[-12.2,lerp(1.5,25,k)+1.4,lerp(-13,-20.5,k)];F.chunks(q,i*19+7,u,{n:20,sp:5,s:.11});if(u<.5)F.sparks(q,i*23+1,[1,.2,0],u,{n:16,sp:7,life:.4,w:.014});F.put(i%2?2:6,[q[0]+u*1.6,q[1]-u*1.2,q[2]],1.2+u*2.2,[.50,.46,.42],.42*Math.max(0,1-u/1.6),{f:(i*9+t*20)%63,r:i});}},ev:[[0,'jet',{t1:2.7}],[.1,'crash',{g:.6}],[.5,'glass',{g:.6}],[1.0,'glass',{g:.7}],[1.5,'crash',{g:.5}],[2.0,'glass',{g:.6}]],sh:[[0,.9,1.0]]};
  $.s(2.7,{c:[[-2.6,5,-8],[-3.4,20,-13.5]],a:[[-11.6,4,-14],[-11.6,25,-20]],f:[46,44],e:'io'},{x:[WALL]});
  // 공중에서 주고받음
  const air={f:(t,L,s)=>{for(const k of['kr','mec'])for(const f of['L','R']){const a=A[k],e=a.pos('Foot'+f),b=a.pos('LowerLeg'+f);F.jet([e.x,e.y,e.z],F.vnrm([e.x-b.x,e.y-b.y,e.z-b.z]),1,s.T+t,{l:1.7,w:.22,c:k==='kr'?[13,8,2]:[12,3.2,1]});}},ev:[[0,'jet',{t1:99}]]};
  F.duels($,{n:2,p:[-3,27,-22],yaw:-60,sd:15,cs:3,cd:1.15,slow:[1],sets:[[['gut','a'],['hook','b'],['slip','a']],[['clash','a'],['upper','a']]],x:()=>[air]});
  $.s(2.3,{c:[[5.8,1.0,-15],[5.4,1.1,-15.6]],a:[[-.6,5,-24],[-.6,1.6,-24]],f:[46,42]},{x:[X.drop('mec',[-.6,0,-24],.75,{h:26,yaw:180,end:'knees',sk:1.3}),X.boom([-.6,.2,-24],.75,2.2)]});
  $.s(2.0,{c:[[2.8,1.0,-7.5],[2.5,1.1,-7.2]],a:[[0,3.4,-3.4],[0,1.7,-3.4]],f:[42,38]},{x:[X.drop('kr',[0,0,-3.6],.7,{h:16,yaw:0,end:'guard',sk:.6})]});
  // 빛줄기가 건물을 벰
  const q0=[0,1.5,-3.6];$.at('mec',-.6,-24,180,{g:0,k:[[0,'knees'],[.25,'knees'],[.75,'point','io'],[9,'point']]});$.at('kr',0,-3.6,0,{g:0});
  const HB=(t)=>t<1.35?q0:t<2.0?[lerp(0,12.5,ss(1.35,2.0,t)),lerp(1.4,2.2,ss(1.35,2.0,t)),lerp(-3.6,-12.4,ss(1.35,2.0,t))]:[12.5,2.3,lerp(-12.4,-29,ss(2.0,3.0,t))];
  $.s(3.7,{c:[[-3.8,1.7,2.4],[-4.2,1.9,1.6]],a:[[.6,1.6,-14],[6.0,2.4,-17]],f:[42,44]},{x:[{pre:s=>{s.skip=Object.assign(s.skip||{},{kr:1});},f:(t,L,s)=>{const e=E.out(sat((t-1.12)/.45));const p=[lerp(0,-5.2,e),0,lerp(-3.6,-4.6,e)];act(A.kr,t,[[0,'guard'],[1.05,'guard'],[1.15,'m:duck','out'],[1.7,'land','io'],[9,'land']],p,0,{tilt:[0,0,lerp(0,0,e)]});s.P.kr={x:p[0],y:0,z:p[2],yaw:0};}},X.ray('mec',HB,1.05,2.0,{w:.34,c:[14,2.6,.8]}),X.boom([12.4,2.4,-14],2.1,2.6),X.boom([12.4,2.4,-19],2.4,3.0),X.boom([12.4,2.4,-24.5],2.7,3.2),X.boom([12.4,2.2,-28],3.0,3.0)],ev:[[.5,'charge',{d:.55}]]});
});
/* 4-8 무너지는 건물 */
const WP=(th,h,z,off)=>[12.6-h*Math.sin(th)-Math.cos(th)*(off||0),h*Math.cos(th)-Math.sin(th)*(off||0),z];
const lean=(th)=>({f:(t,L,s)=>{const q=typeof th==='function'?th(t):th,T=s.T+t;s.th=q;F.city.fall.rotation.z=q+Math.sin(T*31)*.0008;for(let n=Math.floor(T*2.2)-5;n<=Math.floor(T*2.2);n++){const u=T-n/2.2;if(u<0||u>2.4)continue;const h=6+S(n,3)*28,z=-12-S(n,4)*17,p=WP(q,h,z,.2);F.chunks(p,n*7+3,u,{n:16,sp:2.2,s:.16});F.put(n%2?2:6,[p[0],p[1]-u*3.5,p[2]],1.6+u*2.4,[.46,.42,.38],.40*Math.max(0,1-u/2.2),{f:(n*9+T*16)%63,r:n});}for(let j=0;j<9;j++){const u=(T*.5+j/9)%1;F.put(j%2?2:6,[12.2-u*5-S(j,5)*2,.5+u*3.0,-12-S(j,6)*17],2.2+u*4.0,[.44,.40,.36],.42*(1-u)*ss(0,.15,u)*ss(0,.10,q),{f:(j*7+T*14)%63,r:j});}},ev:[[0,'quake',{t1:99}]]});
F.scene('4g','C',{m:'battle',st:1,kr:'gold',mus:'fall',amb:'battle',t0:580,hand:.20,pre:.35,post:.5,side:1,xa:[FT()]},$=>{
  $.s(3.2,{c:[[-6.6,1.3,-3.2],[-6.2,1.4,-4.0]],a:[[13,9,-20],[12,14,-20]],f:[54,50]},{x:[lean(t=>.075*Math.pow(ss(.4,3.2,t),1.5)),X.boom([12.4,2.0,-16],.35,2.6,{dust:1}),X.boom([12.5,2.0,-25],.8,2.6,{dust:1})],ev:[[.35,'crash',{g:.9}],[.9,'glass',{g:.8}],[1.4,'rumble',{d:2.5,g:.9}]],sh:[[.35,1.0,2],[1.4,.5,1]]});
  $.at('nova',1.8,1.0,-30,{g:1,look:[12,8,-20]});
  $.say('D22',['mcu','nova',{a:24}],{pre:.35,post:.3,ev:[[0,'rumble',{d:4,g:.5}]],hand:.34});$.off('nova');
  const CV=[['c0',11.6,-15.5,-3.0,-7.5],['c1',11.8,-18,-4.4,-11],['c2',11.4,-20.5,-3.4,-13.5],['c3',11.9,-22.5,-5.0,-15],['c5',11.5,-25,-4.0,-17.5]];
  const put=()=>CV.forEach(q=>$.at(q[0],q[1],q[2],90,{}));put();
  $.s(3.8,{c:[[-6.0,1.2,-8.5],[-5.4,1.3,-9.0]],a:[[9.5,3.2,-20],[7.0,2.8,-18]],f:[46,44]},{x:[lean(t=>lerp(.075,.20,E.io(sat(t/3.8))))],mv:Object.fromEntries(CV.map((q,i)=>[q[0],{x:q[3]+4,z:q[4],c:i%2?'Jog':'Sprint',t0:i*.12}])),ev:[[.6,'crash',{g:.5}],[2.4,'crash',{g:.6}],[0,'rumble',{d:4,g:.7}]]});
  CV.forEach(q=>$.off(q[0]));
  // 오메가가 날아오름
  $.at('kr',-4.6,-5.0,-50,{g:0,a:'stand',look:[6,18,-20]});
  $.s(1.5,['mcu','kr',{a:20}],{ev:[[0,'rumble',{d:2,g:.5}]]});
  const HZ=-20.5,HH=13.5;
  $.s(1.9,{c:[[-6.4,.8,-9.6],[-6.0,.9,-10.2]],a:[[-3,3,-8],[4.0,11,-20]],f:[50,48]},{x:[lean(t=>lerp(.20,.44,E.io(sat(t/1.9)))),X.fly('kr',[[0,[-4.6,.1,-5.0]],[.25,[-4.6,.1,-5.0]],[1.9,[3.6,9.6,-19.4],'io']],{yaw:-52,keys:[[0,'duck'],[.25,'duck'],[.5,'lift2','io'],[9,'lift2']],tilt:[[0,0],[.25,-10],[.7,-40,'io'],[9,-34]],jl:2.4})],ev:[[.25,'launch',{}]]});
  $.off('kr');
  // 건물을 받침
  const HO=(th,o)=>{o=o||{};return {pre:s=>{s.skip=Object.assign(s.skip||{},{kr:1});if(!s.st.kr)s.st.kr={x:0,z:0,y:0,yaw:0,a:'idle',g:0};},f:(t,L,s)=>{const q=typeof th==='function'?th(t):th,T=s.T+t,P=WP(q,HH,HZ,.10),a=A.kr,b=-32+(o.b||0)*Math.sin(T*3),sh=Math.sin(T*47)*.012+Math.sin(T*31)*.012;const po=r=>act(a,0,[[0,'lift2'],[9,'lift2']],r,-90,{tilt:[b,0,Math.sin(T*2.1)*1.5]});let r=[P[0]-1.7,P[1]-1.9,P[2]];for(let i=0;i<2;i++){po(r);a.g.updateMatrixWorld(true);const l=a.pos('WristL'),w=a.pos('WristR');r=[r[0]+P[0]-(l.x+w.x)/2,r[1]+P[1]-(l.y+w.y)/2+sh,r[2]+P[2]-(l.z+w.z)/2];}po(r);a.g.updateMatrixWorld(true);s.P.kr={x:r[0],y:r[1],z:r[2],yaw:-90};s.kr0=r;for(const f of['L','R']){const e=a.pos('Foot'+f),c=a.pos('LowerLeg'+f),d=F.vnrm([e.x-c.x,e.y-c.y,e.z-c.z]);F.jet([e.x,e.y,e.z],d,1.05,T,{l:3.6,w:.30,c:[9,5,1.3]});if(f==='L')F.lamp([e.x+d[0]*1.5,e.y+d[1]*1.5,e.z],[1,.65,.25],9,11);}for(const h of['WristL','WristR']){const w=a.pos(h);F.sparks([w.x,w.y,w.z],(T*9|0)*5+(h==='WristL'?1:3),[-.6,-.6,0],(T*9)%1/9,{n:10,sp:5,life:.5,w:.014});}},ev:[[0,'jet',{t1:99,k:'kr'}]]};};
  const TC=.42;
  const krCam=(dx,dy,dz,f0,f1,o)=>(t,L,s)=>{const th=(o&&o.th)?o.th(t):.6,P=WP(th,HH,HZ,.1),e=E.io(sat(t/s.d)),r=[P[0]-1.2,P[1]-1.35,P[2]],k=1-(o&&o.in||0)*e;L.cam=[r[0]+dx*k,r[1]+dy*k,r[2]+dz*k];L.at=[r[0]+(o&&o.ax||0),r[1]+(o&&o.ay||0),r[2]];L.fov=lerp(f0,f1,e);};
  const th1=t=>t<TC?lerp(.44,.56,t/TC):.60-.04*Math.exp(-(t-TC)*3);
  $.s(3.0,krCam(-3.4,-1.4,5.2,46,42,{th:th1,in:.12,ay:.3}),{x:[lean(th1),HO(th1),{f:(t,L,s)=>{const u=t-TC;if(u>0){const p=WP(.6,HH,HZ,.1);clash(p,u,301,{k:2.6,dir:[-.6,-.6,0]});F.chunks(p,303,u,{n:60,sp:7,s:.20});F.put(4,p,.6+u*22,[9,6,2.5],.7*Math.max(0,1-u/.45),{f:.1});}}}],ev:[[TC,'clash',{k:3}],[TC,'crash',{g:.9}],[TC+.1,'metal',{g:.8}]],sh:[[TC,1.6,2.4]]});
  const t6=t=>.60+.0035*Math.sin(t*5);
  $.say('D23',krCam(-1.9,.5,2.5,34,30,{in:.1,ay:.55}),{pre:.35,post:.7,x:[lean(t6),HO(t6)],ev:[[0,'rumble',{d:4,g:.5}]],hand:.34});
  // 아래: 사람들이 빠져나감
  CV.forEach((q,i)=>$.at(q[0],q[1]-3.5-i*.5,q[2]*.9,90,{}));$.at('med',3.2,-11.0,-120,{g:0,a:'idle'});
  $.s(3.8,{c:[[-6.4,1.0,-6.2],[-5.8,1.1,-6.0]],a:[[4,3.6,-17],[2,3.0,-16]],f:[52,50]},{x:[lean(t6),HO(t6)],mv:Object.fromEntries(CV.map((q,i)=>[q[0],{x:q[3]-1,z:q[4]*.7,c:i%2?'Jog':'Sprint',t0:i*.25}])),one:{med:{a:'clip',c:'Wave',g:0}},ev:[[0,'rumble',{d:5,g:.5}],[1.5,'crash',{g:.4}]]});
  CV.forEach(q=>$.off(q[0]));$.off('med');
  // 도시 한가운데, 건물을 떠받친 작은 빛
  $.s(5.0,{c:[[-5.4,2.0,20],[-5.0,2.6,17]],a:[[3.5,13,-20],[3.0,14.5,-20]],f:[56,52]},{x:[lean(t6),HO(t6),{f:(t,L,s)=>{const p=s.kr0;if(p)F.put(0,[p[0]+.6,p[1]+1.2,p[2]],9,[10,6.5,2],.35);}}],ev:[[0,'rumble',{d:6,g:.6}],[.2,'heart',{}]]});
  // 매캅이 봄
  $.at('mec',-1.8,-32.0,Y(-1.8,-32.0,4,-20),{g:0,a:'stand',look:[4.2,10.6,-20.5]});
  $.s(2.6,{c:[[-3.6,.9,-36.0],[-3.4,1.0,-35.6]],a:[[-.6,3.6,-30],[.6,5.6,-27]],f:[50,48]},{x:[lean(t6),HO(t6)],mv:{mec:{x:-1.0,z:-29.6,c:'Walk',t1:1.8}}});
  $.say('D24',['mcu','mec',{a:-24,h:-.2}],{pre:.5,post:.6,x:[lean(t6),HO(t6)]});
  const t7=t=>.60+.05*ss(.2,2.6,t);
  $.say('D25',krCam(-2.1,-.9,2.3,36,31,{in:.14,ay:.5,th:t7}),{pre:.4,post:.8,x:[lean(t7),HO(t7)],ev:[[.2,'crash',{g:.4}],[0,'rumble',{d:5,g:.55}]],hand:.34});
  $.say('D26',['cu','mec',{a:16}],{pre:.5,post:1.1,b:(t,L,s)=>{s.st.mec.free=.75*ss(.2,1.8,t);},x:[lean(.65)]});
  $.off('mec');$.at('nova',-1.6,-6.0,10,{g:0,a:'idle',look:[3.6,10.5,-20]}).at('c4',5.4,-14.5,110,{}).at('med',4.4,-13.6,110,{g:0});
  const t8=t=>.65+.02*t/3;
  $.s(2.7,{c:[[-4.6,1.1,-2.0],[-4.4,1.2,-1.6]],a:[[2.6,1.6,-11],[0,1.5,-7]],f:[44,42]},{x:[lean(t8)],mv:{c4:{x:-2.8,z:-5.6,c:'Sprint'},med:{x:-3.4,z:-4.4,c:'Sprint',t0:.1}},ln:[['X02',1.5]],ev:[[0,'rumble',{d:4,g:.6}]]});
  $.off('nova','c4','med');
  // 손을 놓고 빠져나옴, 무너짐
  const TR=.35,t9=t=>t<TR?.67:.67+.06*(t-TR)+.20*(t-TR)*(t-TR);
  const wall={f:(t,L,s)=>{const u=t-1.5;if(u<0)return;const T=s.T+t;for(let i=0;i<70;i++){const k=sat(u/1.9*(.65+.6*S(i,1)));const z=lerp(-22,21,Math.pow(k,.8)),y=.5+S(i,2)*8*Math.min(1,.4+k);F.put(i%2?2:6,[(S(i,3)-.5)*17,y,z],3.5+k*6.5,[.42,.37,.32],.85*ss(0,.12,k),{f:Math.floor(S(i,4)*60+T*9)%63,r:S(i,5)*6+T*.2});}L.fade=Math.max(L.fade||0,ss(2.9,3.55,t));L.fcol=[.30,.262,.225];},ev:[[TR+.5,'crash',{g:1}],[1.4,'boom',{z:3.4}],[1.7,'boom',{z:3.0}],[1.5,'glass',{g:1}],[1.9,'crash',{g:1}],[.6,'rumble',{d:3.2,g:1}]],sh:[[1.4,2.0,1.2]]};
  $.s(3.7,{c:[[-2.0,2.0,21],[-1.8,2.2,22.5]],a:[[2.5,10,-20],[1.0,7,-20]],f:[54,54]},{x:[lean(t9),X.fly('kr',[[0,[3.4,9.4,-20.5]],[TR,[3.4,9.4,-20.5]],[1.3,[-1.5,2.4,-6],'io'],[1.9,[-1.6,.2,6],'out']],{yaw:180,tilt:[[0,-20],[.5,-70,'io'],[1.5,-70],[1.9,-20,'io']],pose:'dash',jl:2}),X.boom([-11.5,24,-20],1.35,5,{dust:1}),X.boom([-11.5,16,-14],1.6,4.4,{dust:1}),X.boom([-4,2,-20],2.0,5.5,{dust:1}),wall]});
});
/* 4-9 손을 잡아라 */
F.scene('4h','C',{m:'ruin',st:2,kr:'gold',mus:'hand2',amb:'ruin',t0:660,hand:.07,pre:.6,post:.8,side:1,xa:[FT()]},$=>{
  const fog=F.puffs(20,[18,4,20],{z:7,at:[0,2.4,-12],a:.16,c:[.50,.45,.40],v:[.5,.1,.3]});
  const SP=X.spark('kr','Chest',{c:.55,col:[13,7,2]}),SH=X.spark('kr','ShoulderL',{c:.8,col:[13,7,2]});
  $.at('kr',0,-3.0,0,{g:0,a:'sink',dm:.38,ring:.45,pw:.55});
  $.s(5.0,{c:[[3.2,.7,2.2],[2.6,.8,1.4]],a:[[0,1.0,-3.4],[0,1.05,-3.4]],f:[40,36]},{x:[X.fade(0,2.2,{in:1,c:[.30,.262,.225]}),fog,SP,SH],ev:[[.3,'rock',{}],[1.2,'rock',{}],[2.0,'spark',{}]]});
  $.at('mec',-1.6,-12.5,180,{g:0,a:'idle'});
  $.s(4.2,{c:[[1.5,1.25,-.4],[1.3,1.3,-.7]],a:[[-.4,1.4,-9],[-.4,1.5,-8]],f:[36,34]},{x:[fog,SP],mv:{mec:{x:-.1,z:-5.7,c:'Walk',t1:3.9}}});
  $.set('mec',{x:-.1,z:-4.95,yaw:180,a:'x',k:[[0,'stand'],[.5,'stand'],[1.3,'point','io'],[9,'point']],look:'kr'}).set('kr',{look:'mec'});
  const gl={f:(t)=>{const w=A.mec.pos('WristR'),k=ss(1.1,1.8,t);F.put(0,[w.x,w.y,w.z+.25],1.1*k,[13,3,1],.7*k);F.lamp([w.x,w.y,w.z+.5],[1,.3,.15],14*k,6);}};
  $.s(3.0,{c:[[3.1,1.25,-4.6],[2.8,1.3,-4.6]],a:[[0,1.35,-4.5],[0,1.35,-4.5]],f:[38,35]},{x:[fog,SP,gl],ev:[[1.0,'charge',{d:.9,g:.5}]]});
  const gP={f:(t)=>{const w=A.mec.pos('WristR');F.put(0,[w.x,w.y,w.z+.25],1.1,[13,3,1],.6);F.lamp([w.x,w.y,w.z+.5],[1,.3,.15],12,6);}};
  $.set('mec',{k:[[0,'point'],[9,'point']]}).set('kr',{a:'give'});
  $.say('D37',{c:[[-1.7,1.35,-5.0],[-1.5,1.4,-4.85]],a:[[0,1.35,-3.1],[0,1.4,-3.1]],f:[36,31]},{pre:.9,post:1.1,x:[fog,SP,gP],one:{kr:{a:'x',k:[[0,'sink'],[.3,'sink'],[1.3,'give','io'],[9,'give']]}}});
  $.say('D38',['cu','mec',{a:-20}],{pre:.7,post:.9,x:[gP],b:(t,L,s)=>{s.st.mec.free=.25+.15*Math.sin(t*9);}});
  $.say('D39',['cu','kr',{a:20}],{pre:.7,post:1.1,x:[gP]});
  // 손이 닿으려 함
  const hnd=(t,a,b)=>{const k=ss(a,b,t);A.mec.g.updateMatrixWorld(true);const h=A.kr.pos('WristR'),q=A.mec.g.worldToLocal(new THREE.Vector3(h.x-.02,h.y+.05,h.z-.40));A.mec.hand('R',{p:[lerp(.16,q.x,k),lerp(1.46,q.y,k),lerp(-.66,q.z,k)],e:[1,-.4,.2],f:[lerp(0,-.05,k),lerp(0,-.15,k),-1],t:[lerp(-1,-.3,k),lerp(.1,.9,k),0],c:[lerp(6,10,k),lerp(80,14,k),lerp(84,16,k),lerp(88,18,k)]});};
  const HD={f:(t,L,s)=>{hnd(t,.6,3.4);}};
  $.s(4.6,(t,L,s)=>{const a=A.kr.pos('WristR'),b=A.mec.pos('WristR'),m=[(a.x+b.x)/2,(a.y+b.y)/2+.02,(a.z+b.z)/2],e=E.io(sat(t/4.6));L.cam=[m[0]+lerp(1.75,1.35,e),m[1]+.20,m[2]+lerp(.34,.22,e)];L.at=m;L.fov=34;},{b:(t,L,s)=>{s.st.mec.free=lerp(.3,1,ss(.8,3.6,t));},x:[HD,fog],ap:5,ev:[[.8,'gear',{g:.3}],[2.8,'heart',{}]]});
  const H1={f:(t,L,s)=>hnd(9,0,1)};
  $.set('mec',{free:1});
  $.s(2.6,['cu','mec',{a:18,f2:27}],{x:[H1]});
  $.say('D27',{c:[[2.1,1.5,-2.9],[1.9,1.5,-3.1]],a:[[-.05,2.0,-4.9],[-.05,2.0,-4.9]],f:[32,28]},{pre:.5,post:.5,x:[H1],b:(t,L,s)=>{const g=(Math.sin(t*33)>.5&&t>.5)?1:0;s.st.mec.free=1-.8*g*(t<2?1:.4);},ev:[[.4,'glitch',{}]]});
  $.say('D28',['cu','mec',{a:-14,f2:25}],{pre:1.0,post:1.3,x:[H1]});
  $.say('D29',{c:[[-2.4,1.6,12],[-2.3,1.7,11]],a:[[12,108,-140],[12,114,-146]],f:[40,34]},{pre:.3,post:.5,x:[fog],ev:[[0,'ship',{t1:99}]]});
  // 수동 조종
  const fo={f:(t,L,s)=>{const k=ss(.5,1.5,t),j=Math.sin(t*46)*.035*(t>.3?1:0);A.mec.hand('R',{p:[lerp(.10,.14,k)+j,lerp(.80,1.48,k)+j,-.66],e:[1,-.4,.2],f:[0,0,-1],t:[-1,.1,0],c:[6,lerp(14,80,k),lerp(16,84,k),88]});const w=A.mec.pos('WristR'),lo=A.mec.g.worldToLocal(new THREE.Vector3(w.x,w.y,w.z));A.mec.hand('L',{p:[lerp(-.30,lo.x-.05,ss(.5,.9,t)),lerp(.95,lo.y+.03,ss(.5,.9,t)),lerp(-.05,lo.z+.10,ss(.5,.9,t))],e:[-1,-.4,.2],f:[1,.1,-.2],t:[0,1,-.3],c:60});A.mec.head([Math.sin(t*38)*4,Math.sin(t*29)*6,0]);F.put(0,[w.x,w.y,w.z+.25],1.4*k,[14,3,1],.7*k);F.lamp([w.x,w.y,w.z+.5],[1,.3,.15],18*k,6);}};
  $.say('D30',{c:[[2.3,1.6,-3.2],[2.0,1.65,-3.4]],a:[[0,1.75,-4.9],[0,1.8,-4.9]],f:[38,34]},{pre:.45,post:.35,hand:.22,x:[fo,X.spark('mec','Head',{c:.3,col:[14,3,1]})],b:(t,L,s)=>{s.st.mec.free=1-ss(.2,.5,t)*(.75+.25*Math.sin(t*50));},ev:[[.15,'glitch',{}],[.6,'powerup',{g:.5,d:1}]]});
  // 피하지 않음
  $.at('nova',2.4,5.6,10,{g:1,look:'kr'}).at('med',-1.9,6.4,-10,{g:0,look:'kr'}).at('c2',-3.2,7.4,-10,{look:'kr'}).at('c5',3.7,7.0,15,{look:'kr'}).at('c0',1.3,8.0,0,{look:'kr'});
  $.s(2.2,{c:[[-.9,2.0,-6.8],[-.8,2.0,-6.5]],a:[[.2,1.5,-2],[.2,1.45,0]],f:[42,39]},{one:{mec:{a:'none'},kr:{a:'x',k:[[0,'sink'],[.15,'sink'],[1.0,'open','io'],[9,'open']],look:[0,1.9,-6]}},x:[SP,fog],hand:.16});
  // 꿰뚫림
  const TP=.55,Q=.9;const PR={f:(t,L,s)=>{const u=t-TP;const w=A.mec.pos('WristR'),p=[w.x,w.y,w.z],c=A.kr.pos('Chest'),q=[c.x,c.y+.06,c.z],o=[q[0]+.1,q[1]+.05,q[2]+26];if(u>0&&u<Q){const k=ss(0,.05,u)*(1-ss(Q-.2,Q,u));F.beam(p,q,.26*k,[15,3,1],1);F.beam(q,o,.20*k,[15,6,2],1);F.put(5,p,1.0*k,[14,4,1.4],1,{f:t*30,r:t*9});F.put(0,q,3.2*k,[14,6,2],.8);F.put(5,q,1.5*k,[15,9,4],1,{f:t*40,r:t*13});F.lamp([q[0]+.3,q[1],q[2]-.5],[1,.45,.2],60*k,14);F.sparks(q,(t*14|0)*5,[0,.2,1],(t*14)%1/14,{n:30,sp:10,life:.5,w:.016,c:[14,7,2]});F.sparks(q,(t*14|0)*5+2,[0,.3,-1],(t*14)%1/14,{n:12,sp:6,life:.4,w:.012,c:[14,7,2]});}if(u>0){F.chunks([q[0],q[1],q[2]+.2],411,u,{n:40,sp:6,s:.05});}},ev:[[TP,'cannon',{g:.8}],[TP,'laser',{}],[TP+.05,'glass',{g:.5}]],sh:[[TP,.9,2.2]]};
  $.s(4.0,{c:[[4.6,1.5,-3.6],[3.9,1.55,-3.4]],a:[[0,1.5,-4.0],[0,1.5,-3.6]],f:[40,36]},{tw:t=>t<TP?t:t<TP+2.6?TP+(t-TP)*.24:TP+.624+(t-TP-2.6),set:{mec:{k:[[0,'point'],[9,'point']],free:0},kr:{a:'x',k:[[0,'open'],[TP,'open'],[TP+.22,'hitG','out3'],[9,'hitG']],look:null}},one:{nova:{a:'none'},med:{a:'none'},c2:{a:'none'},c5:{a:'none'},c0:{a:'none'}},b:(t,L,s)=>{const u=t-TP;s.st.kr.pw=u<0?.7:lerp(.7,.25,ss(0,.6,u))*(Math.sin(t*90)>-.2?1:.3);s.st.kr.ring=u<0?.5:.5*(1-ss(0,.3,u));},x:[PR,fog]});
  $.say('D31',['mcu','nova',{a:16,f2:24}],{pre:.25,post:.5,mvc:'fast',ev:[[0,'mus',{k:'pierce'}]]});
  // 쓰러짐
  $.off('c2','c5','c0','med').set('kr',{a:'x',ring:0});
  $.s(4.4,{c:[[2.4,.75,-.4],[2.1,.7,-.3]],a:[[0,1.2,-3.0],[0,.6,-2.9]],f:[38,35]},{one:{nova:{a:'none'},mec:{a:'none'},kr:{k:[[0,'hitG'],[.5,'hitG'],[1.3,'knees','in'],[2.3,'sink','io'],[9,'sink']],ring:0}},b:(t,L,s)=>{s.st.kr.pw=.28*(Math.sin(t*41)>.1?1:.4)*(1-ss(2.6,3.9,t));s.st.kr.dm=.5;},x:[fog,X.spark('kr','Chest',{c:.35,col:[13,7,2]})],ev:[[1.25,'fall',{k:'kr'}],[1.3,'metal',{g:.5}],[2.8,'powerdown',{}]]});
  $.set('kr',{a:'lieB',k:null,yaw:180,z:-2.2,pw:0,dm:.5}).set('nova',{x:1.0,z:6.5,yaw:0,a:'idle',look:'kr'}).set('mec',{x:-.1,z:-5.6,k:null,a:'stand',free:0,look:'kr'});
  $.s(4.6,{c:[[-5.2,4.6,2.6],[-4.6,6.2,2.0]],a:[[0,.4,-1.6],[0,.3,-1.8]],f:[42,42]},{mv:{nova:{x:.75,z:-1.2,c:'Sprint',t0:.2,t1:2.1,end:20}},x:[fog],ev:[[.3,'steps',{t1:2.1,dt:.26,k:'nova',run:1}]]});
});
})();
