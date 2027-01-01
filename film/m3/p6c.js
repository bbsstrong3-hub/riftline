/* 6부 (끝): 갑판 전투, 주포, 사령관, 폭탄 */
'use strict';
(function(){const X=F.X,{E,lerp,ss,S,sat,N,act,clash}=F.hp,A=F.hp.A,fv=F.fv,Y=F.yawTo,add=F.vadd,D=Math.PI/180,T3=THREE;
const KF=(f,d)=>Array.from({length:Math.ceil(d*12)+3},(_,i)=>[i/12,f(i/12)]);const RED=[13,3,1],VIO=[4.2,.8,13];const fort=F.fortZ,W=F.who;
const jet1=(k,l)=>({f:(t,L,s)=>{const a=W(k);if(!a||!a.g.visible)return;for(const f of['L','R']){const e=a.pos('Foot'+f),b=a.pos('LowerLeg'+f);F.jet([e.x,e.y,e.z],F.vnrm([e.x-b.x,e.y-b.y,e.z-b.z]),1,s.T+t,{l:l||1.7,w:.22,c:k==='kr'?[3.2,.5,11]:[12,3.2,1]});}}});
const DF=(n)=>[X.smoke([-9,2,-54],6,{n:10,T:7,a:.5,wx:1.1}),X.fire([-8,.1,-53],4,{sm:0})].concat(n?[X.smoke([12,1,24],5,{n:9,T:7,a:.45,wx:1.1,seed:6}),X.fire([12,.1,24],2.6,{sm:0}),X.smoke([-15,1,2],4,{n:8,T:7,a:.4,wx:1.1,seed:8}),X.fire([-15,.1,2],2.2,{sm:0})]:[]);
// 갑판에서 계속되는 폭발
const DW=(sd,o)=>({f:(t,L,s)=>{const T=s.T+t,c=(o&&o.c)||1.5;for(let n=Math.floor(T/c)-2;n<=Math.floor(T/c);n++){const t0=n*c+S(n,sd)*c*.7,u=T-t0;if(u<0||u>3)continue;const p=[(S(n,sd+1)-.5)*40,.4+S(n,sd+2)*((o&&o.h)||2),-20+S(n,sd+3)*66];if(Math.hypot(p[0]-L.cam[0],p[2]-L.cam[2])<9)continue;F.boom(p,u,1.8+S(n,sd+4)*2,n*13+sd,{dust:0,li:10});}}});
/* ---------- 6-6 갑판 ---------- */
F.scene('6f','C',{m:'skyw',fort:1,cy:-150,cv:500,kr:'void',mus:'deck',amb:'battle',rv:'out',t0:10,hand:.18,pre:.3,post:.45,side:1,xa:[fort({k:1,c:.15})].concat(DF(),[DW(5)])},$=>{
  const SP=(y)=>({f:(t,L,s)=>{F.ship2([1,(typeof y==='function'?y(t):y)+.2*Math.sin((s.T+t)*1.5),-37],190,0,Math.sin((s.T+t)*1.3)*3,9);F.wash&&F.wash(s.T+t,[1,.02,-37],.8,{r0:3,v:9});},ev:[[0,'ship',{t1:99}]]});
  $.at('nova',-.8,-31.5,180,{g:1});
  $.say('F12',{c:[[-4.4,1.4,-25.8],[-4.0,1.4,-26.4]],a:[[0,4.4,-35],[0,2.6,-33]],f:[46,42]},{pre:.35,post:1.5,one:{nova:{a:'none'}},x:[SP(t=>lerp(9,6.5,E.out(sat(t/1.4)))),X.drop('nova',[-.8,0,-31.5],1.75,{h:6,yaw:180,end:'guard',sk:.3}),X.drop('spec',[2.4,0,-32.5],2.05,{h:6,yaw:180,end:'guard',sk:.3}),X.drop('bast',[-3.4,0,-33],2.35,{h:6,yaw:180,end:'guard',sk:.5})]});
  const RB=[[-6,10],[-3,12],[0,9.5],[3,12.5],[6,10.5],[-8.5,15],[8.5,15.5],[1.5,17]];const put=(dz,o)=>RB.forEach((q,i)=>$.at('r'+i,q[0],q[1]+(dz||0),0,Object.assign({g:0,a:'aim'},o||{}))),clr=()=>{for(let i=0;i<9;i++)$.off('r'+i);};
  $.off('nova','spec','bast');put(14);
  $.s(3.4,{c:[[-5.6,.7,1.0],[-5.0,.9,.2]],a:[[0,1.8,20],[0,1.8,14]],f:[42,40]},{mv:Object.fromEntries(RB.map((q,i)=>['r'+i,{x:q[0],z:q[1]+2,c:'Jog',keep:1}])),ev:[[.2,'alarm',{}],[1.4,'alarm',{}]]});clr();
  $.at('bast',-1.2,-20.5,180,{g:1,a:'aim'}).at('spec',2.6,-21,180,{g:1,a:'aim'}).at('nova',.8,-23.5,180,{g:1,look:'bast'}).at('med',-3.6,-24,180,{g:0,look:'bast'});put(-9);
  const all=(t0)=>[X.gun('bast',t0,16,12,'r2',{}),X.gun('spec',t0+.1,14,11,'r3',{}),X.gun('r1',t0+.3,8,7,'bast',{sp:1.8}),X.gun('r3',t0+.4,8,7,'spec',{sp:1.8}),X.gun('r0',t0+.5,8,7,'bast',{sp:1.8})];
  $.s(2.8,{c:[[6.8,1.9,-25.5],[6.0,1.8,-25]],a:[[0,1.3,-12],[0,1.3,-11]],f:[45,42]},{x:all(.1).concat([X.wreck('r2',1.5,1.6)])});$.off('r2');
  $.say('F13',['mcu','bast',{a:-26}],{pre:.2,post:.35,one:{bast:{a:'idle',look:'nova',aim:null}},x:[X.gun('spec',.3,10,11,'r3',{na:1})]});
  $.s(2.2,{c:[[-7.6,1.1,-18.5],[-8.2,1.2,-15]],a:[[-4,1.2,-21],[-7,1.2,-12]],f:[42,40]},{mv:{nova:{p:[[-6,-17],[-10.5,-9]],c:'Sprint'},med:{p:[[-7,-19],[-10.8,-11.5]],c:'Sprint',t0:.15}},x:[X.vol([2,1.6,8],s=>{const p=s.P.nova;return [p.x+.9,.2,p.z];},.1,14,9,{metal:true,seed:3,sp:1.1})]});
  $.off('nova','med').at('bast',-9.6,-6.6,180,{g:1,a:'crouch',h:-.12}).at('spec',12.2,-14.2,180,{g:1,a:'crouch',h:-.16});clr();
  const R2=[[-7,3],[-3,5],[1,2.5],[4.5,5.5],[8,3],[11.5,5],[-11,6]];const put2=()=>R2.forEach((q,i)=>$.at('r'+i,q[0],q[1],0,{g:0,a:'aim'}));put2();
  F.skirm($,{h:['bast','spec'],f:['r0','r1','r2','r3','r4','r5'],heavy:['bast'],metal:1,seed:211,t:'aim pov fall aim ots fall'});clr();
  $.set('spec',{a:'crouch',h:-.3,low:.5,look:[11,1.5,3]});
  $.say('F31',['mcu','spec',{a:-24}],{pre:.35,post:.25,x:[X.vol([11,2,8],[12.3,1.45,-13.0],0,20,11,{metal:true,sp:.9,seed:8})]});
  $.set('bast',{a:'idle',x:-7.6,z:-8.2,look:[-2,1.6,8]});
  $.say('F32',['low','bast',{a:22,f:36}],{pre:.5,post:.5});
  put2();const bl=[['r0',.55],['r1',.85],['r6',1.1],['r2',1.45],['r3',1.8],['r4',2.2],['r5',2.6]];
  $.s(3.6,{c:[[-5.4,1.2,-11.2],[-4.9,1.3,-10.8]],a:[[-5.4,1.5,0],[2,1.5,2]],f:[44,42]},{set:{bast:{a:'aim',aim:'r0'}},one:{spec:{a:'none'}},x:[X.gun('bast',.15,42,13,s=>null,{})].slice(0,0).concat([{pre:s=>{s.fi.bast=Array.from({length:40},(_,i)=>.15+i/13);s.st.bast.aim=[-7,1.3,3];},f:(t,L,s)=>{const k=ss(.2,2.7,t),to=[lerp(-7,11.5,k),1.3,4];s.st.bast.aim=to;F.hp.fire(A.bast,t,s.fi.bast,to,771,{sp:1.0});},ev:Array.from({length:40},(_,i)=>[.15+i/13,'gun',{k:'bast',w:0}])}],bl.map(([k,T])=>X.wreck(k,T,1.6)),[X.cap('',0,0)].slice(0,0)),ln:[['X06',.3]],hand:.34});clr();
  // 갑판 포탑
  const GP=F.fortGun?F.fortGun[0]:[-23.8,2,-18];
  $.at('spec',3.4,-9.5,180,{g:1,a:'idle',look:[-18,2,-18]}).at('bast',-2.0,-10.6,180,{g:1,a:'idle',look:[-18,2,-18]});
  $.s(2.5,{c:[[2.4,1.3,-4.6],[2.0,1.3,-5.0]],a:[[.4,1.3,-10],[-3,1.5,-12]],f:[44,42]},{x:[X.strm([-16.2,2.0,-17.6],[-1,.3,-10.4],.5,2.4,{r:10,sp:4,c:RED,w:.12,m:3}),{f:(t,L)=>{for(let i=0;i<18;i++){const T=.62+i*.1,u=t-T;if(u>0&&u<.5)F.sparks([-1+(S(i,2)-.5)*5,.1,-10.4+(S(i,3)-.5)*4],i*7,[0,1,0],u,{n:16,sp:6,life:.45,w:.016});}}}],mv:{spec:{x:6.2,z:-8.4,c:'Sprint',t0:.55},bast:{x:-2.2,z:-5.6,c:'Sprint',t0:.55}},ev:[[.3,'gear',{}]]});
  $.at('bast',-9.8,-6.4,Y(-9.8,-6.4,-18.8,-18),{g:1,a:'crouch',h:-.1}).off('spec');
  $.s(3.2,{c:[[-7.4,1.7,-3.6],[-7.7,1.7,-4.0]],a:[[-12,1.5,-10],[-16,1.8,-15]],f:[40,37]},{x:[X.shell([-10.2,1.5,-7.2],[-18.8,1.6,-18],.9,.8,{h:2.6,z:4.6,w:0}),{f:t=>{const u=t-.9;if(u>0&&u<.12)F.put(5,[-10.3,1.5,-7.4],2.4,[15,9,4],1-u/.12,{f:2});}}],ev:[[.9,'mortar',{}],[1.72,'metal',{g:.9}]]});
  $.at('spec',-7.6,-5.0,180,{g:1,look:'bast'}).set('bast',{a:'idle',yaw:150});
  $.s(2.3,{c:[[-7.9,1.45,-9.0],[-8.0,1.45,-8.7]],a:[[-8.6,1.4,-5.6],[-8.6,1.4,-5.6]],f:[38,35]},{one:{spec:{lks:[[0,'bast'],[1.1,[2,8,-40]]]},bast:{lks:[[0,'spec'],[1.3,[2,8,-40]]]}},x:[X.smoke([-18.8,1.2,-18],3.4,{n:9,a:.5})],ev:[[1.0,'rumble',{d:1.4,g:.7}]],sh:[[1.0,.7,2]]});
});
/* ---------- 6-6b 요새 안 ---------- */
F.scene('6f2','B',{m:'alarm',mus:'deck',amb:'alarm',rv:'hall',side:1,t0:40,hand:.20,pre:.3,post:.45},$=>{
  $.at('nova',-.8,6.6,180,{g:1}).at('med',-2.4,5.2,180,{g:1});
  $.s(2.8,{c:[[1.8,1.2,15.2],[1.5,1.25,14.4]],a:[[-1.0,1.25,7],[-.9,1.25,10]],f:[38,36]},{mv:{nova:{x:-.4,z:11.6,c:'Jog'},med:{x:-2.0,z:10.0,c:'Jog'}},ev:[[0,'siren',{t1:9}]]});
  const RZ=[[-2.6,23.4],[.2,24.6],[2.8,23.0],[-.9,26.4]];const put=()=>RZ.forEach((q,i)=>$.at('r'+i,q[0],q[1],0,{g:0,a:'aim'}));put();
  $.s(2.5,{c:[[1.1,.6,17.6],[.9,.7,17.9]],a:[[0,1.7,24],[0,1.7,24]],f:[40,37]},{one:Object.fromEntries(RZ.map((q,i)=>['r'+i,{a:'idle'}])),b:(t,L,s)=>{},ev:[[.3,'gear',{}],[.9,'powerup',{g:.3}]]});
  $.set('nova',{a:'crouch',aim:'r1',h:-.15}).set('med',{a:'crouch',aim:'r0',h:-.15});
  $.say('X01',['mcu','nova',{a:-24}],{pre:.15,post:.5,one:{nova:{a:'idle',look:'med'}},x:[X.vol([0,1.6,23],[-.4,1.3,12.2],.3,10,10,{metal:true,sp:.9,seed:3})]});
  F.skirm($,{h:['nova','med'],f:['r0','r1','r2','r3'],metal:1,seed:307,t:'aim pov fall aim ots'});for(let i=0;i<4;i++)$.off('r'+i);
  // 맞붙음
  F.duels($,{n:2,a:'nova',b:'r4',p:[.4,0,15.8],yaw:180,sd:71,cs:3,sets:[[['slip','a'],['jab','a']],[['slip','a'],['upper','a']]],sa:{g:0},sb:{g:0}});
  $.at('nova',.4,15.0,180,{g:1,a:'aim',aim:'r4'}).at('r4',.2,18.4,0,{g:0,a:'idle'}).at('med',-2.2,12.6,180,{g:1});
  $.s(2.2,['ots','nova,r4',{d:1.2,f:36}],{x:[X.gun('nova',.1,14,13,'r4',{sp:.2}),X.wreck('r4',1.15,1.6)]});$.off('r4');
  $.say('X03',['mcu','nova',{a:24}],{pre:.2,post:.5,set:{nova:{a:'idle',aim:null,look:'med'}}});
  $.s(2.8,{c:[[-7.4,1.1,20.6],[-7.0,1.2,20.2]],a:[[-1,1.25,14.5],[-3,1.25,17]],f:[40,38]},{mv:{nova:{p:[[-4.4,18.6]],c:'Sprint'},med:{p:[[-5.4,17.0]],c:'Sprint',t0:.1}},sh:[[1.2,.8,3]],ev:[[1.2,'boom',{z:1.4,far:1}]]});
});
/* ---------- 6-6c 갑판의 거대 로봇 ---------- */
F.scene('6f3','C',{m:'skyw',fort:1,cy:-150,cv:500,kr:'void',mus:'deck2',amb:'battle',rv:'out',t0:52,hand:.18,pre:.3,post:.45,side:1,xa:[fort({k:1,c:.15})].concat(DF(),[DW(25)])},$=>{
  const TN='r8',TK=3.0,big=(a)=>{a.g.scale.setScalar(a.k*TK);a._big=1;a.g.updateMatrixWorld(true);const h=a.pos('Head');return h;},eye=(h,yw)=>{const f=fv(yw);F.put(0,[h.x+f[0]*.6,h.y+.32,h.z+f[2]*.6],2.3,[13,1.5,.45],.62);F.put(0,[h.x+f[0]*.6,h.y+.32,h.z+f[2]*.6],.7,[15,3,1],.9);};
  const tt=(f)=>({pre:s=>{s.skip=Object.assign(s.skip||{},{[TN]:1});if(!s.st[TN])s.st[TN]={x:0,z:8,y:0,yaw:0,a:'idle',g:0};},f:(t,L,s)=>{const a=W(TN);f(t,L,s,a);}});
  $.at('bast',-1.6,-9.0,180,{g:1,look:[0,1,8]}).at('spec',1.4,-8.4,180,{g:1,look:[0,1,8]});
  $.s(4.0,{c:[[4.6,.7,-6.4],[4.0,.8,-5.8]],a:[[0,1.0,7],[0,4.0,7.5]],f:[46,44]},{R:14,x:[tt((t,L,s,a)=>{const y=lerp(-7.2,0,E.io(sat((t-.3)/3)));act(a,t,[[0,'knees'],[2.4,'knees'],[3.6,'stand','io'],[9,'stand']],[0,y,8.5],0,{});const h=big(a);if(h.y>.4)eye(h,0);for(let i=0;i<10;i++){const u=(t*.7+S(i,3))%1;F.put(i%2?2:6,[(S(i,4)-.5)*7,.2+u*2.4,8.5+(S(i,5)-.5)*6],1.2+u*2.2,[.5,.44,.40],.4*(1-u),{f:(i*9+t*20)%63,r:i});}F.lamp([0,1,8.5],[1,.3,.15],40,16);})],ev:[[0,'alarm',{}],[.3,'gear',{}],[.4,'rumble',{d:3,g:.8}],[1.4,'alarm',{}],[3.3,'metal',{g:.8}]],sh:[[.3,.5,.6]]});
  $.s(2.0,{c:[[-.3,1.5,-5.9],[-.3,1.5,-6.1]],a:[[-.1,1.45,-8.8],[-.1,1.45,-8.8]],f:[38,35]},{one:{bast:{lks:[[0,[0,2,8]],[.5,[0,6.6,8]],[1.2,'spec']]},spec:{lks:[[0,[0,2,8]],[.4,[0,6.6,8]],[1.3,'bast']]}}});
  const TS=1.15;$.s(3.2,{c:[[-7.4,1.4,-9.5],[-7.0,1.5,-8.9]],a:[[0,2.8,-1],[0,2.2,-4]],f:[52,49]},{R:14,x:[tt((t,L,s,a)=>{const z=lerp(5.5,1.2,ss(0,.9,t));act(a,t,[[0,'up'],[.75,'up'],[TS,'slam','in3'],[2.2,'slam'],[3.0,'guard','io'],[9,'guard']],[0,0,z],0,{});eye(big(a),0);const u=t-TS;if(u>0){const p=[.1,.1,-4.0];F.dustRing(p,u,8,61,{n:40,T:2});F.chunks(p,63,u,{n:70,sp:9,s:.2});F.sparks(p,65,[0,1,0],u,{n:70,sp:10,life:.8,w:.03});F.put(5,p,5*Math.exp(-u*6),[15,8,3],1,{f:2});}})],mv:{bast:{x:-4.8,z:-9.6,c:'Sprint',t0:.55,t1:1.7},spec:{x:5.0,z:-9.4,c:'Sprint',t0:.5,t1:1.7}},ev:[[TS,'thud',{k:5}],[TS,'crash',{g:.9}],[TS,'metal',{g:1}]],sh:[[TS,1.8,3]]});
  $.at('bast',-5.6,-10.5,180,{g:1,a:'aim',aim:[0,3,1]}).at('spec',5.8,-10.2,180,{g:1,a:'aim',aim:[0,3,1]});
  const gd=tt((t,L,s,a)=>{act(a,0,[[0,'guard'],[9,'guard']],[0,0,1.2],0,{tilt:[2*Math.sin(t*6),0,0]});eye(big(a),0);});
  $.s(2.5,{c:[[8.2,1.8,-13.2],[7.4,1.8,-12.8]],a:[[0,2.4,-3],[0,2.6,-2]],f:[46,43]},{R:14,x:[gd,X.gun('bast',.1,26,13,[0,3.6,.4],{}),X.gun('spec',.15,22,11,[0,3.9,.4],{}),X.vol([-4,1.5,-10],[0,3.6,-.2],.15,22,12,{metal:true,sp:.8,fs:5,seed:4})]});
  // 매캅이 날아와 얼굴을 걷어참
  const TK1=.9;$.s(3.6,{c:[[7.6,3.4,-5.4],[6.8,3.8,-5.0]],a:[[0,5.6,.5],[0,4.8,2.2]],f:[50,47]},{R:14,tw:t=>t<TK1?t:t<TK1+1?TK1+(t-TK1)*.25:TK1+.25+(t-TK1-1),ln:[['X13',.35]],x:[tt((t,L,s,a)=>{const u=t-TK1;act(a,t,[[0,'wind'],[TK1,'wind'],[TK1+.22,'hitB','out3'],[2.2,'hitB'],[2.9,'guard','io'],[9,'guard']],[0,0,1.2+(u>0?2.4*(1-Math.exp(-u*2)):0)],0,{tilt:[u>0?14*Math.sin(Math.min(1,u/1.2)*3.14):0,0,0]});eye(big(a),0);}),{pre:s=>{s.skip=Object.assign(s.skip||{},{mec:1});if(!s.st.mec)s.st.mec={x:0,z:0,y:0,yaw:180,a:'idle',g:0,free:1,pw:1};s.st.mec.free=1;},f:(t,L,s)=>{const u=t-TK1,e=sat(t/TK1),p=u<0?[lerp(-14,-.2,e),lerp(20,5.0,e),lerp(-26,-1.3,e)]:[-.2-u*1.2,5.0+2.4*u-3.4*u*u,-1.3-u*2.6];if(p[1]<0)p[1]=0;act(A.mec,t,[[0,'superP'],[TK1-.12,'superP'],[TK1,'leap','in3'],[1.4,'leap'],[2.0,'land','io'],[9,'land']],p,t<TK1?150:180,{tilt:[u<-.05?-60:u<.4?40:0,0,0]});s.P.mec={x:p[0],y:p[1],z:p[2],yaw:180};if(u>0){const c=[0,6.0,.1];clash(c,u,91,{k:3.4,dir:[0,.3,1]});F.chunks(c,93,u,{n:50,sp:9,s:.16});}}},jet1('mec',2.0)],ev:[[.1,'whooshfly',{}],[TK1,'clash',{k:3.4}],[TK1,'metal',{g:1}]],sh:[[TK1,1.6,3]]});
  // 다리를 들어 바깥으로 넘김
  $.at('mec',0,0,180,{g:0,free:1});
  const th=(t)=>{const k=E.in(sat((t-1.1)/1.7));return k;};
  $.s(4.6,{c:[[2.0,1.8,-13.0],[1.0,2.2,-12.0]],a:[[6,3.4,2],[15,2.2,2]],f:[52,50]},{R:16,x:[tt((t,L,s,a)=>{const k=th(t),x=lerp(9,26,k)+Math.max(0,t-2.8)*9,y=lerp(0,2.4,ss(.5,1.4,t))*(t<2.8?1:1)-(t>2.8?5*(t-2.8)*(t-2.8):0);act(a,t,[[0,'hitB'],[.6,'hitB'],[1.4,'fall','io'],[9,'fall']],[x,y,2],-60,{tilt:[0,0,-62*ss(.9,2.6,t)]});eye(big(a),-60);}),{pre:s=>{s.skip=Object.assign(s.skip||{},{mec:1});},f:(t,L,s)=>{const k=th(t),x=lerp(6.6,20.6,k);act(A.mec,t,[[0,'grab'],[.4,'grab'],[1.0,'lift2','io'],[2.5,'lift2'],[2.9,'punch','in3'],[3.6,'guard','io'],[9,'guard']],[x,0,1.6],-90,{tilt:[-12*ss(.8,1.2,t)*(1-ss(2.8,3.2,t)),0,0]});s.P.mec={x,y:0,z:1.6,yaw:-90};for(const f of['L','R'])if(t>.8&&t<2.9){const q=A.mec.pos('Foot'+f);F.sparks([q.x,.05,q.z],(t*20|0)*3+(f==='L'?1:2),[-1,.6,0],(t*20)%1/20,{n:10,sp:6,life:.35,w:.016});}}},jet1('mec',2.6)],ev:[[.5,'metal',{g:1}],[.9,'powerup',{g:.5}],[2.8,'clash',{k:2}],[3.0,'crash',{g:.6}]],sh:[[.5,.7,2],[2.8,.9,3]]});
  $.at('mec',19.5,1.4,60,{g:0,a:'stand',free:1,look:[2,1.5,-7]}).at('bast',10.4,-3.7,Y(10.4,-3.7,19.5,1.4),{g:1,look:'mec'}).at('spec',11.6,-2.6,Y(11.6,-2.6,19.5,1.4),{g:1,look:'mec'});
  $.s(2.6,['mcu','mec',{a:-20}],{b:(t,L,s)=>{s.st.mec.hd=[-12*Math.sin(sat((t-1.0)/.9)*Math.PI),0,0];}});
  $.s(2.6,{c:[[14.4,1.5,-.9],[14.2,1.5,-1.1]],a:[[10.9,1.4,-3.2],[10.9,1.4,-3.2]],f:[38,35]},{one:{mec:{a:'none'},spec:{lks:[[0,'mec'],[1.2,'bast']],look:null}},b:(t,L,s)=>{s.st.bast.hd=[-10*Math.sin(sat((t-.5)/.9)*Math.PI),0,0];}});
});
/* ---------- 6-7 주포 ---------- */
F.scene('6g','C',{m:'skyw',fort:1,cy:-150,cv:500,kr:'void',mus:'ult2',amb:'sky',rv:'out',t0:60,hand:.16,pre:.35,post:.5,side:1,noocc:1,xa:[X.aura('kr',.9)]},$=>{
  const CH=(a,b,d)=>t=>({k:1,c:lerp(a,b,sat(t/d))}),MZ=[0,-13,-75];const glow=(k,up)=>({f:(t,L,s)=>{const q=typeof k==='function'?k(t):k,MZ=[0,-13+(up||0),-75];F.put(0,MZ,26*q,[10,2.2,.7],.6*q);F.put(5,MZ,11*q,[15,5,1.6],.9*q,{f:t*20,r:t*5});for(let i=0;i<26;i++){const u=(t*.9+S(i,3))%1,a=i*2.4,r=lerp(24,2.5,u);F.put(1,[MZ[0]+Math.cos(a)*r,MZ[1]+Math.sin(a)*r,MZ[2]-3+Math.sin(i)*7*(1-u)],.22,[14,4,1.4],q*Math.sin(u*Math.PI),{d:[-Math.cos(a),-Math.sin(a),0],l:4});}}});
  // 탑 위의 사령관
  $.at('cmd',0,37.9,0,{g:0,y:9,a:'idle',look:[0,2,-60]});
  $.say('F14',{c:[[1.7,9.3,35.0],[1.4,9.5,35.5]],a:[[0,10.45,38],[0,10.55,38]],f:[42,35]},{pre:.7,post:.8,x:[fort(CH(.2,.6,4))].concat(DF(1),[DW(9),{f:(t)=>{const b=ss(.5,1.1,t);A.cmd.hand('R',{p:[lerp(.28,.52,b),lerp(.85,1.62,b),lerp(0,-.18,b)],e:[1,-.2,.3],f:[.6,.8,-.1],t:[-1,.3,0],c:10});A.cmd.hand('L',{p:[lerp(-.28,-.52,b),lerp(.85,1.62,b),lerp(0,-.18,b)],e:[-1,-.2,.3],f:[-.6,.8,-.1],t:[1,.3,0],c:10});}}])});
  $.off('cmd');
  $.s(3.4,{c:[[24,-22,-122],[18,-19,-114]],a:[[0,-12,-66],[0,-12,-66]],f:[46,42]},{x:[fort(CH(.5,1.3,3.4)),glow(t=>ss(.3,3.2,t))],ev:[[.2,'charge',{d:3.2}],[0,'rumble',{d:4,g:.7}],[0,'ship',{t1:99}]]});
  // 구름 사이로 보이는 도시: 조준
  $.at('kr',0,0,0,{g:0}).at('mec',0,0,0,{g:0,pw:1,free:1});
  const pK=t=>[-5+.3*Math.sin(t),3.2+.25*Math.sin(t*1.7),-96],pM=t=>[-2.4+.3*Math.sin(t+2),2.9+.25*Math.sin(t*1.5+1),-95.4];
  const HV=(o)=>[X.fly('kr',KF(pK,9),Object.assign({yaw:180,tilt:0,pose:'stand',jl:1.1},o||{})),X.fly('mec',KF(pM,9),Object.assign({yaw:180,tilt:0,pose:'guard',jl:1.1},o||{}))];
  $.s(3.0,{c:[[-3.8,4.6,-103.5],[-3.8,4.8,-102.5]],a:[[-3,-4,-74],[-3,-5,-72]],f:[44,42]},{x:[fort(CH(.9,1.4,3)),glow(.9)].concat(HV()),ev:[[0,'charge',{d:3}]]});
  // 모든 포가 두 형제에게
  const dd=(ph,x0)=>t=>[x0+Math.sin(t*2.3+ph)*9,2+Math.sin(t*3.1+ph*2)*6,-96+t*9+Math.cos(t*1.9+ph)*5];
  const GS=[[-23.8,2,-18],[23.8,2,-18],[-23.8,2,4],[23.8,2,4],[-10,9,38],[10,9,38]];
  $.say('F18',{c:[[11,6,-112],[8,7,-106]],a:[[0,2,-70],[0,3,-64]],f:[52,50]},{pre:.5,post:2.6,vo:1,x:[fort(CH(1.1,1.4,4)),glow(.8),X.fly('kr',KF(dd(0,-6),6),{yaw:180,tilt:-55,jl:2}),X.fly('mec',KF(dd(2.4,6),6),{yaw:180,tilt:-55,jl:2})].concat(GS.map((g,i)=>X.strm(g,t=>{const f=i%2?dd(0,-6):dd(2.4,6),p=f(t+.1);return [p[0]+(i%3-1)*3,p[1]+1,p[2]-12];},.15+i*.08,4.6,{r:10,sp:8,c:RED,w:.15,m:2.6,q:i>1,v:260})))});
  // 나란히
  $.say('F16',(t,L,s)=>{const a=pM(t);L.cam=[a[0]+.6,a[1]+1.85,a[2]+2.5-.2*t/3];L.at=[a[0]-.1,a[1]+1.9,a[2]];L.fov=33;},{pre:.7,post:.7,x:[fort(CH(1.3,1.4,4))].concat(HV({pose:'stand'})),one:{mec:{lks:[[0,[0,-6,-60]],[.5,'kr']]}},ev:[[.1,'boom',{z:1,far:1}]]});
  $.say('F17',(t,L,s)=>{const a=pK(t);L.cam=[a[0]-.5,a[1]+1.75,a[2]+2.5-.2*t/3];L.at=[a[0]+.1,a[1]+1.8,a[2]];L.fov=33;},{pre:.5,post:.8,x:[fort(CH(1.3,1.4,4))].concat(HV({pose:'stand'})),one:{kr:{look:'mec'}}});
  // 뱃머리 밑으로 급강하
  const dv=(o)=>t=>[lerp(-5,0,E.io(sat(t/2)))+o[0],lerp(4,-15.5,E.io(sat(t/2.2)))+o[1],lerp(-150,-80,E.io(sat(t/2.4)))+o[2]];
  $.s(2.8,(t,L,s)=>{const q=dv([0,0,0])(t);L.cam=[q[0]+5,q[1]+2.4,q[2]-11];L.at=[q[0],q[1]+.6,q[2]+8];L.fov=50;},{R:16,x:[fort(CH(1.3,1.6,3)),glow(1),X.fly('kr',KF(dv([-2.2,.6,-3]),2.9),{yaw:180,tilt:-78,jl:3}),X.fly('mec',KF(dv([1.6,0,0]),2.9),{yaw:180,tilt:-78,jl:3}),F.puffs(26,[24,16,70],{v:[0,0,-60],z:6,at:[0,-10,-110],a:.2,c:[1,.74,.58]})],ev:[[0,'whooshfly',{}],[1.3,'whooshfly',{}]]});
  // 매캅이 포구를 밀어 올림
  const PM={pre:s=>{s.skip=Object.assign(s.skip||{},{mec:1});},f:(t,L,s)=>{const th=(s.pv==null?3.2*ss(.4,3,t):s.pv),j=Math.sin((s.T+t)*47)*.03,y=-20.05+71*Math.sin(th*D);act(A.mec,0,[[0,'lift2'],[9,'lift2']],[j,y,-71],180,{tilt:[0,0,Math.sin(t*3)*1.5]});s.P.mec={x:0,y,z:-71,yaw:180};for(const h of['WristL','WristR']){const w=A.mec.pos(h);F.sparks([w.x,w.y,w.z],(t*9|0)*5+(h==='WristL'?1:3),[0,-.6,-.4],(t*9)%1/9,{n:12,sp:6,life:.5,w:.016});}},ev:[[0,'metal',{g:.9}],[0,'quake',{t1:99}]]};
  $.s(3.2,{c:[[10.5,-21.0,-76],[9.0,-18.0,-75]],a:[[0,-17.6,-71],[0,-14.4,-71]],f:[48,45]},{set:{kr:{a:'none'}},x:[fort(t=>({k:1,c:1.6,p:3.2*ss(.4,3,t)})),glow(.30),PM,jet1('mec',4.4)],hand:.4,sh:[[.1,1,3]]});
  $.say('F19',(t,L,s)=>{const h=A.mec.pos('Head');L.cam=[h.x-1.7,h.y-.55,h.z-1.5];L.at=[h.x,h.y+.10,h.z];L.fov=38;},{pre:.5,post:.25,b:(t,L,s)=>{s.pv=3.2;},x:[fort({k:1,c:1.7,p:3.2}),PM,jet1('mec',4.4),X.spark('mec','ShoulderL',{c:.35,col:[14,5,2]})],hand:.5});
  // 보이드 얼티밋
  const Q=[0,-14,-190],dE=(F.LN.F20||{d:3}).d;$.set('kr',{a:'idle'}).set('mec',{a:'none'});
  $.say('F20',{c:[[1.9,-12.6,-185.2],[1.4,-12.3,-186.2]],a:[[0,-12.3,-190],[0,-12.2,-190]],f:[38,32]},{pre:.8,post:.55,b:(t,L,s)=>{s.st.kr.pw=1+1.4*ss(.5,.8+dE*.9,t);},x:[fort({k:1,c:1.7,p:3.2}),X.fly('kr',[[0,Q],[9,Q]],{yaw:180,tilt:0,keys:[[0,'guard'],[.8+dE*.45,'guard'],[.8+dE*.62,'burst','in3'],[99,'burst']],jl:1.6}),X.bolt([-5,-4,-196],t=>{const c=A.kr.pos('WristR');return [c.x,c.y,c.z];},.8+dE*.5,99,{sd:3,am:.16}),X.bolt([6,-5,-193],t=>{const c=A.kr.pos('WristL');return [c.x,c.y,c.z];},.8+dE*.5,99,{sd:6,am:.16}),X.hole([0,-12.4,-193.5],.8+dE*.42,99,2.7,{lk:4,c1:[4,2.3,7.5],c2:[1.5,.3,5]})],ev:[[.2,'voidl',{t1:99}]]});
  $.s(1.2,{c:[[3.2,-14.6,-176],[3.2,-14.6,-175]],a:[[0,-13.2,-190],[0,-13.2,-182]],f:[44,50]},{x:[fort({k:1,c:1.7,p:3.2}),X.fly('kr',KF(t=>[lerp(0,1.2,sat((t-.6)/.5)),-14.0,lerp(-190,-60,Math.pow(sat((t-.55)/.75),2))],1.8),{yaw:180,tilt:[[0,0],[.45,0],[.7,-84]],keys:[[0,'burst'],[.3,'duck','io'],[.6,'superP','out'],[9,'superP']],jl:4}),{f:(t,L,s)=>{const p=s.P.kr;if(t>.55){F.put(0,[p.x,p.y+.6,p.z],8,[4,.9,13],.8);F.tracer([p.x,p.y+.6,p.z-22],[p.x,p.y+.6,p.z],.001,1,{w:1.1,l:20,c:[6,1.6,15]});}}}],ev:[[.5,'void',{}],[.6,'whooshfly',{}],[.6,'boom',{z:2}]],sh:[[.6,1.2,3]]});
  const TS=.75;$.s(4.6,{c:[[92,2,-118],[86,0,-112]],a:[[0,-10,-66],[0,-8,-56]],f:[44,42]},{tw:t=>t<TS?t:t<TS+1.3?TS+(t-TS)*.12:TS+.156+(t-TS-1.3),set:{kr:{a:'none'}},x:[fort(t=>({k:1,c:t<TS?1.7:1.7*Math.exp(-(t-TS)*5),p:3.2-9*ss(TS+.35,3.3,t),r:5*ss(TS+.4,3.3,t),nc:t>TS+.42?1:0})),{f:(t,L,s)=>{const M=[0,-9.4,-66];if(t<TS){const z=lerp(-420,-75,sat(t/TS)),a=[0,-9.2,z];F.tracer([0,-9.2,z-90],a,.001,1,{w:2.6,l:110,c:[6,1.6,15]});F.put(0,a,16,[4,.9,13],.9);F.put(5,a,8,[9,5,16],1,{f:t*30});}const u=t-TS;if(u>0){F.put(4,[0,-9.2,-75],2+u*120,[6,2,15],.9*Math.max(0,1-u/.5),{f:.1});const k=ss(0,.16,u)*(1-ss(.95,1.15,u));F.hole(0,M,13*k+.001,s.T+t,k,{n:160,lk:0,tl:.5});}const v=u-1.05;if(v>0){F.boom(M,v,20,77,{dust:0});F.boom([0,-4,-40],Math.max(0,v-.35),14,79,{dust:0});F.boom([-12,2,-18],Math.max(0,v-.7),10,83,{dust:0});F.boom([14,2,8],Math.max(0,v-1.05),10,89,{dust:0});F.chunks(M,91,v,{n:120,sp:42,s:.9});F.put(4,M,4+v*150,[14,8,4],.8*Math.max(0,1-v/.7),{f:.1});F.lamp([M[0]+20,M[1],M[2]-20],[1,.6,.3],600*Math.exp(-v*2),220);}}}],ev:[[TS-.5,'whooshfly',{}],[TS,'void',{}],[TS+.05,'metal',{g:1}],[TS+1.3+.76,'boom',{z:6}],[TS+1.3+1.1,'boom',{z:5}],[TS+1.3+1.5,'boom',{z:4}],[TS+1.3+.8,'rumble',{d:3,g:1}]],sh:[[TS,1.2,3],[TS+1.3+.76,2.4,1.4]]});
  // 갑판을 뚫고 솟구침
  $.s(3.0,{c:[[10,1.8,-30],[9,2.2,-28.5]],a:[[0,2,-18],[0,8,-18]],f:[50,46]},{x:[fort({k:.5,c:0,nc:1,p:-4,r:4})].concat(DF(1),[DW(12),X.boom([0,0,-18],.5,5,{dust:0}),X.fly('kr',[[0,[0,-9,-18]],[.45,[0,-4,-18]],[1.2,[0,9,-18],'out'],[9,[0,10,-18]]],{yaw:200,keys:[[0,'up'],[1.0,'up'],[1.6,'guard','io'],[9,'guard']],tilt:0,jl:2}),{f:t=>{if(t<.48)A.kr.g.visible=false;F.chunks([0,.2,-18],57,t-.5,{n:80,sp:14,s:.3});}}]),ev:[[.5,'crash',{g:1}],[.5,'metal',{g:1}]],sh:[[.5,1.8,2.4]]});
  $.s(3.6,{c:[[-150,40,-150],[-136,34,-140]],a:[[0,0,-8],[0,-6,-8]],f:[40,38]},{x:[fort(t=>({k:.55+.3*Math.sin(t*23),c:0,nc:1,p:-5-3*t/3.6,r:6+3*t/3.6,at:[0,-6*t/3.6,0]})),X.smoke([0,0,-58],16,{n:14,T:6,a:.6,wx:1.3}),X.smoke([10,4,20],10,{n:10,T:6,a:.5,wx:1.3,seed:5}),X.fire([0,-4,-58],11,{sm:0}),X.fire([12,0,20],7,{sm:0}),X.boom([-18,-4,10],.8,9,{dust:0}),X.boom([20,-5,-30],1.9,11,{dust:0})],ev:[[0,'rumble',{d:4,g:.9}],[0,'ship',{t1:99}]]});
});
/* ---------- 6-8 사령관 ---------- */
F.scene('6h','C',{m:'skyw',fort:1,cy:-120,cv:420,kr:'void',mus:'son',amb:'sky',rv:'out',t0:110,hand:.12,pre:.45,post:.6,side:1,noocc:1,axis:['kr','cmd'],xa:[X.aura('kr',.6)]},$=>{
  const F0=(o)=>fort(Object.assign({k:.5,c:0,nc:1},o||{}));
  $.at('cmd',2,38.0,0,{g:0,y:9,a:'clip',c:'Idle'});
  $.s(2.7,{c:[[6.5,10.2,31.5],[6.1,10.4,32]],a:[[1.5,10.2,38],[3.5,10,38]],f:[42,39]},{x:[F0()].concat(DF(1),[X.boom([-7,11,40],.3,4,{dust:0}),X.boom([-1,15,40],1.1,5,{dust:0}),{f:(t,L,s)=>{const u=t-.45;if(u>0){const e=1-Math.exp(-u*1.6);A.cmd.show().pose({p:[2+4.6*e,9,38-.6*e],yaw:-60,clip:[['Death2',Math.min(u*.8,1.0),1]]});}}}]),ev:[[.5,'metal',{g:.8}]],sh:[[.3,1.2,3],[1.1,1.4,3]]});
  // 떨어짐
  const fl=t=>[28.2+t*.8,.6-5.2*t*t,13.6];
  $.s(2.3,{c:[[25.6,3.0,15.4],[25.8,3.2,15.2]],a:[[28.2,-2.0,13.6],[29.2,-18,13.6]],f:[56,46]},{ln:[['X16',.35]],x:[F0({r:7}),{pre:s=>{s.skip=Object.assign(s.skip||{},{cmd:1});},f:(t,L,s)=>{const p=fl(t);act(A.cmd,t,[[0,'fall'],[.4,'hang','io'],[.8,'fall','io'],[1.2,'hang','io'],[1.7,'fall','io'],[9,'hang']],p,-90,{tilt:[72+14*Math.sin(t*3),0,t*26]});s.P.cmd={x:p[0],y:p[1],z:p[2],yaw:0};}}],ev:[[0,'wind',{t1:9}]]});
  $.s(1.6,{c:[[3.2,9.6,-14],[3.0,9.8,-14.4]],a:[[0,10.5,-18],[6,8,-10]],f:[42,46]},{one:{cmd:{a:'none'}},x:[F0(),X.fly('kr',[[0,[0,9,-18]],[.6,[0,9,-18]],[1.6,[40,-10,16],'in']],{yaw:[[0,200],[.5,-120]],keys:[[0,'guard'],[.45,'duck','io'],[.7,'superP','out'],[9,'superP']],tilt:[[0,0],[.5,0],[.8,-80]],jl:2.6})],ev:[[.6,'whooshfly',{}],[.6,'void',{}]]});
  // 붙잡음
  const CT=.8,HA=(y)=>({pre:s=>{s.skip=Object.assign(s.skip||{},{kr:1,cmd:1});},f:(t,L,s)=>{const T=s.T+t,u=y==null?9:t-CT,e=u<0?sat(t/CT):1,d=u>0&&y!=null?1.2*(1-Math.exp(-u*3)):y==null?0:0,b=.12*Math.sin(T*1.6);const kp=[lerp(-16,0,E.out(e)),lerp(14,0,E.out(e))-d+b,0];act(A.kr,t,y==null?[[0,'slam'],[9,'slam']]:[[0,'superP'],[CT-.25,'superP'],[CT,'slam','in3'],[9,'slam']],kp,-90,{tilt:[u<-.1?-120:-38,0,0]});A.kr.g.updateMatrixWorld(true);A.kr.hand('R',{p:[.16,.42,-.62],e:[1,.2,.2],f:[0,-1,-.3],t:[-1,0,.2],c:58});A.kr.g.updateMatrixWorld(true);const w=A.kr.pos('WristR');const sw=Math.sin(T*1.7)*6;const cy=u<0?lerp(9,0,e):0;const root=[w.x+.05,w.y-2.02+cy,w.z];act(A.cmd,0,[[0,'hang'],[9,'hang']],root,90,{tilt:[0,0,sw]});A.cmd.g.updateMatrixWorld(true);if(u>-.1){const q=A.cmd.g.worldToLocal(new T3.Vector3(w.x+.03,w.y-.10,w.z));A.cmd.hand('R',{p:[q.x,q.y,q.z],e:[1,-.3,.1],f:[0,1,0],t:[-1,0,.2],c:58});}s.P.kr={x:kp[0],y:kp[1],z:kp[2],yaw:-90};s.P.cmd={x:root[0],y:root[1],z:root[2],yaw:90};}});
  const BG=fort({k:.5,c:0,nc:1,at:[-70,34,30],y:60,r:9,p:-6}),SM=X.smoke([-70,40,10],16,{n:10,T:6,a:.5,wx:1.3});
  $.s(3.4,{c:[[5.2,-.4,6.2],[4.4,-1.2,5.6]],a:[[.5,.9,0],[.6,-1.2,0]],f:[48,44]},{tw:t=>t<CT?t:t<CT+.9?CT+(t-CT)*.25:CT+.225+(t-CT-.9),x:[BG,SM,HA(1),jet1('kr',2.2)],ev:[[.1,'whooshfly',{}],[CT,'metal',{g:.6}],[CT,'impact',{}],[0,'wind',{t1:9}]],sh:[[CT,1,4]]});
  $.say('F21',(t,L,s)=>{const h=A.cmd.pos('Head'),e=E.io(sat(t/s.d));L.cam=[h.x-.92+.1*e,h.y+.42,h.z+.95-.1*e];L.at=[h.x,h.y+.05,h.z];L.fov=34;},{pre:.8,post:1.0,x:[BG,HA(),jet1('kr',2.2)],one:{cmd:{look:'kr'}},ev:[[0,'wind',{t1:9}]]});
  $.say('F22',(t,L,s)=>{const h=A.kr.pos('Head'),e=E.io(sat(t/s.d));L.cam=[h.x+1.25,h.y-.55,h.z+1.15-.1*e];L.at=[h.x,h.y+.02,h.z];L.fov=36;},{pre:.9,post:1.3,x:[BG,HA(),jet1('kr',2.2)],one:{kr:{look:'cmd'}},ev:[[0,'wind',{t1:9}]]});
  // 갑판에 내려놓음
  $.at('cmd',-2.0,-8.0,Y(-2,-8,-1.15,-9.6),{g:0,y:0,a:'knees',look:[-1.8,0,-9.5]}).at('kr',-.9,-9.9,Y(-.9,-9.9,-2,-8),{g:0,y:0,a:'stand',look:'cmd'});const F1=[F0()].concat(DF(1),[DW(21,{c:2.2})]);
  $.s(3.2,{c:[[3.6,1.2,-5.2],[3.1,1.2,-5.6]],a:[[-1.5,1.1,-8.8],[-1.5,1.1,-8.8]],f:[38,35]},{x:F1});
  $.say('F27',{c:[[-1.35,.92,-9.75],[-1.45,.95,-9.55]],a:[[-2.0,1.0,-8.05],[-2.0,1.0,-8.05]],f:[34,28]},{pre:1.2,post:1.3,ap:5,one:{kr:{a:'none'},cmd:{lk:.3}},x:F1});
  const hd={f:(t,L,s)=>{const k=ss(.3,1.3,t),c=A.cmd.pos('UpperArmR');A.kr.g.updateMatrixWorld(true);const q=A.kr.g.worldToLocal(new T3.Vector3(c.x+.02,c.y+.10,c.z-.06));A.kr.hand('R',{p:[lerp(.30,q.x,k),lerp(.9,q.y,k),lerp(-.1,q.z,k)],e:[1,-.3,.2],f:[-.1,-.3,-1],t:[-1,.1,0],c:20});}};
  $.say('F28',{c:[[-3.2,1.35,-7.5],[-3.0,1.4,-7.7]],a:[[-1.2,1.45,-9.35],[-1.2,1.5,-9.35]],f:[38,33]},{pre:1.5,post:1.5,set:{kr:{a:'knees',x:-1.15,z:-9.4,yaw:Y(-1.15,-9.4,-2,-8)}},x:F1.concat([hd]),ev:[[1.2,'metal',{g:.1}]]});
  $.s(2.6,['cu','cmd',{a:-18}],{one:{kr:{a:'none'},cmd:{look:null,hd:[10,0,0]}},x:F1.concat([X.tear('cmd',.3)])});
});
/* ---------- 6-9 자폭 장치 ---------- */
const bomb=(k,c)=>{const g=F.prop('bomb',()=>{const G=new T3.Group(),M=F.fortM,cy=(m,a,b,h,y,sg)=>{const q=new T3.Mesh(F.uvBox(new T3.CylinderGeometry(a,b,h,sg||32),1.4),m);q.position.y=y;q.castShadow=q.receiveShadow=true;G.add(q);return q;};cy(M.cr,1.75,2.0,.5,.25);cy(M.dk,1.45,1.6,.35,.66);cy(M.pl,.95,1.15,.5,1.05);G.userData.c=new T3.MeshBasicMaterial({color:new T3.Color(1,1,1)});cy(G.userData.c,.66,.66,1.5,2.0);for(let i=0;i<4;i++)cy(M.dk,.80,.80,.10,1.45+i*.38);cy(M.pl,1.15,.95,.5,3.0);cy(M.dk,.7,1.0,.5,3.45);for(let i=0;i<6;i++){const a=i/6*6.283,q=new T3.Mesh(F.uvBox(new T3.BoxGeometry(.16,2.3,.16),1),M.pl);q.position.set(Math.cos(a)*1.02,2.0,Math.sin(a)*1.02);q.rotation.y=-a;q.castShadow=true;G.add(q);}for(let i=0;i<5;i++){const a=i*1.27+.4,q=new T3.Mesh(new T3.TorusGeometry(.42,.06,8,20,2.6),M.dk);q.position.set(Math.cos(a)*1.95,.12,Math.sin(a)*1.95);q.rotation.set(0,-a,0);q.castShadow=true;G.add(q);}const p=new T3.Mesh(F.uvBox(new T3.BoxGeometry(.9,1.05,.5),1),M.pl);p.position.set(0,.55,-2.2);p.castShadow=true;G.add(p);G.traverse(x=>{x.frustumCulled=false;});return G;});g.position.set(0,0,32.4);const q=k==null?1:k;g.userData.c.color.setRGB((c?c[0]:12)*q,(c?c[1]:2.4)*q,(c?c[2]:.7)*q);F.put(0,[0,2.0,32.4],5.5,c||[12,2.6,.8],.35*q);F.lamp([0,2.2,30.6],[1,.4,.2],26*q,12);return g;};F.bomb=bomb;
const CNT=(s0)=>({f:(t,L,s)=>{const u=s0-t,c=L.cam;F.holo2('time',[1.95,2.15,30.3],Math.atan2(c[0]-1.95,c[2]-30.3)/D,1,s.T+t,{s:1.5,u,c:'255,84,48',b:3.4});}});F.bombT=CNT;
F.scene('6i','C',{m:'skyw',fort:1,cy:-110,cv:420,kr:'void',mus:'bomb',amb:'alarm',rv:'out',t0:150,hand:.14,pre:.4,post:.5,side:1,xa:[fort({k:.5,c:0,nc:1}),DW(31,{c:1.9}),X.aura('kr',.6),{f:(t,L,s)=>{bomb(.75+.25*Math.sin((s.T+t)*7));}}].concat(DF(1))},$=>{
  $.at('nova',-3.6,20.5,180,{g:1}).at('med',-2.0,19.2,180,{g:0});
  $.s(2.6,{c:[[4.2,1.3,27.0],[3.6,1.3,27.4]],a:[[-1.4,1.3,22],[-.6,1.3,26]],f:[42,40]},{mv:{nova:{x:-1.7,z:28.6,c:'Sprint'},med:{x:.55,z:29.0,c:'Sprint',t0:.1}}});
  $.set('nova',{yaw:180,look:[0,1.9,32.4]}).set('med',{yaw:180,a:'idle',look:[0,1.9,32.4]});
  $.say('F29',{c:[[-2.6,1.5,31.2],[-2.3,1.5,30.9]],a:[[.5,1.5,29.0],[.5,1.5,29.0]],f:[38,34]},{pre:.35,post:.5,one:{nova:{a:'none'}}});
  $.s(2.6,{c:[[-3.4,1.1,25.4],[-3.0,1.1,25.9]],a:[[0,1.9,32],[0,1.95,32]],f:[40,37]},{one:{}});
  $.say('F30',['mcu','nova',{a:24}],{pre:.35,post:.6,one:{nova:{look:'med'}}});
  const wk={f:(t,L,s)=>{const a=Math.sin(t*9),b=Math.cos(t*7);A.med.hand('L',{p:[-.16+.03*a,1.02+.03*b,-.46],e:[-1,-.4,.2],f:[.1,-.3,-1],t:[.9,.3,0],c:24+20*a});A.med.hand('R',{p:[.14+.03*b,1.06+.03*a,-.46],e:[1,-.4,.2],f:[-.1,-.3,-1],t:[-.9,.3,0],c:24+20*b});const w=A.med.pos('WristR');if(Math.sin(t*5)>.7)F.sparks([w.x,w.y,w.z+.2],(t*9|0)*3,[0,.6,-1],(t*9)%1/9,{n:8,sp:2,life:.3,w:.006});},ev:[[.3,'gear',{g:.4}],[1.0,'beep',{}],[1.5,'gear',{g:.4}]]};
  $.set('med',{x:.1,z:29.4,look:[0,1.0,30.4]});
  $.s(2.4,{c:[[-1.5,1.4,30.9],[-1.35,1.4,30.7]],a:[[.1,1.25,29.5],[.1,1.25,29.5]],f:[36,33]},{one:{nova:{a:'none'}},x:[wk]});
  $.say('Z05',{c:[[1.3,1.4,25.6],[1.15,1.45,26.0]],a:[[.7,1.9,31],[.75,1.95,31]],f:[42,38]},{pre:.5,post:1.0,x:[CNT(180)],set:{med:{a:'idle',look:[0,1.9,30]}},ev:[[.2,'alarm',{}],[2.2,'beep',{}],[3.2,'beep',{}],[4.2,'beep',{}]]});
  $.say('F23',{c:[[-1.6,1.45,30.7],[-1.4,1.45,30.5]],a:[[.1,1.45,29.4],[.1,1.45,29.4]],f:[34,29]},{pre:.15,post:.4,one:{nova:{a:'none'}},x:[wk]});
  $.at('cmd',2.9,23.2,160,{g:0,look:'med'}).at('kr',1.6,22.4,180,{g:0,a:'stand',look:[0,1.9,31]}).at('mec',4.4,22.2,180,{g:0,a:'stand',pw:1,free:1,look:[0,1.9,31]}).at('bast',-3.4,22.8,180,{g:1,look:[0,1.9,31]}).at('spec',-5.0,23.6,180,{g:1,look:[0,1.9,31]});
  $.s(2.6,{c:[[-.6,1.7,30.9],[-.5,1.7,30.6]],a:[[.2,1.4,23],[.2,1.4,23]],f:[44,41]},{one:{nova:{x:-2.3,lks:[[0,[0,1.9,31]],[.7,'cmd']],look:null},med:{x:1.9,z:28.9,yaw:150,lks:[[0,[0,1.9,31]],[.8,'cmd']],look:null}},x:[{f:(t,L,s)=>{}}]});
  $.say('F24',['cu','cmd',{a:-20,f2:25}],{pre:1.0,post:1.3,one:{cmd:{look:[0,.6,31]}}});
  $.s(5.4,{c:[[-1.5,1.5,24.2],[-.6,1.7,25.6]],a:[[.7,1.95,31],[1.1,2.05,31]],f:[38,31]},{one:{bast:{a:'none'},spec:{a:'none'},cmd:{a:'none'},kr:{a:'none'},mec:{a:'none'}},x:[CNT(161)],ev:[[.4,'beep',{}],[1.4,'beep',{}],[2.4,'beep',{}],[3.4,'beep',{}],[4.4,'beep',{}],[1,'rumble',{d:3,g:.5}]]});
});
})();
