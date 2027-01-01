/* 1부 탈출 */
'use strict';
(function(){const X=F.X,{E,lerp,ss,S,sat,N,act}=F.hp,A=F.hp.A,fv=F.fv;
const Zn=21.9;const red=(t,L,s)=>{};
/* 1-1 경보 */
F.scene('1a','B',{m:'alarm',kr:'gold',mus:'alarm',amb:'alarm',side:1,cd:180,t0:3},$=>{
  // 붉은 눈들이 켜짐
  for(let i=0;i<11;i++)$.at('r'+i,1.6-Math.floor(i/3)*3.1,33.5+(i%3)*2.75,-90,{});
  $.s(4.2,{c:[[6.6,1.1,35.0],[5.2,1.35,35.6]],a:[[-1,1.8,36.2],[-2,1.9,36.2]],f:[36,33]},{x:[X.fade(0,1.0,{in:1}),{f:(t,L,s)=>{for(let i=0;i<11;i++){const k=ss(.9+i*.13,1.05+i*.13,t),u=F.who('r'+i).dmg;u.acc.value.multiplyScalar(k);u.eye.value.multiplyScalar(k);}}}],ev:[[0,'siren',{t1:9}],[.9,'powerup',{}]]});
  for(let i=0;i<11;i++)$.off('r'+i);
  $.at('kr',0,-20.3,180,{ring:.9}).at('nova',-1.75,-17.3,180,{g:0}).at('bast',1.6,-17.0,180,{g:0}).at('spec',3.3,-18.5,188,{g:0}).at('med',-3.5,-18.4,172,{g:0});
  $.say([['A01',.5]],{c:[[5.6,3.3,-12.9],[4.4,2.7,-13.5]],a:[[-.5,1.5,-19.0],[-.4,1.5,-18.8]],f:[36,33]},{one:{nova:{look:[2,4.5,-10]},bast:{look:[-3,4.5,-10]},spec:{look:[0,4.5,-9]},med:{look:[2,4.5,-10]},kr:{look:[0,5,-10],lk:.6}},post:.6});
  $.say('A02',['mcu','spec'],{set:{spec:{look:'bast'},bast:{look:'spec'},nova:{look:'bast'},med:{look:'bast'},kr:{look:'nova'}},post:.5});
  $.say('A03',['ms','bast',{a:26}],{one:{bast:{lks:[[0,'spec'],[.9,[0,1.5,-6]]]}}});
  $.say('A04',['mcu','med',{mv:'r'}],{});
  $.s(1.9,['cu','nova',{a:24}],{one:{nova:{lks:[[0,[-4,1.6,-12]],[.7,'bast']]}}});
  $.say('A05',['low','kr',{f:36,mv:'in up'}],{pre:.9,post:1.1,set:{kr:{look:[0,2,-9]}}});
  $.s(4.6,{c:[[-1.6,1.25,-25.4],[-1.2,1.5,-24.0]],a:[[0,1.55,-16],[0,1.5,-12]],f:[36,33]},{set:{nova:{g:1},bast:{g:1},spec:{g:1},med:{g:1}},mv:{kr:{x:0,z:-11.5,t0:.3},nova:{x:-1.1,z:-13.0,t0:.9},bast:{x:1.2,z:-12.8,t0:1.0},spec:{x:2.4,z:-14.5,t0:1.15},med:{x:-2.3,z:-14.4,t0:1.25}},ev:[[.8,'gear',{}],[1.2,'gear',{}],[1.5,'gear',{}]]});
  // 나란히 걸어오는 다섯
  $.at('kr',0,-3.2+12.2,180,{ring:.9}).at('nova',-1.9,8.2,180).at('bast',1.8,8.3,180).at('spec',3.5,7.4,182).at('med',-3.7,7.3,178);
  $.s(5.0,{c:[[.5,.55,17.6],[.4,.75,18.6]],a:[[0,1.55,10],[0,1.5,12]],f:[38,35]},{set:{kr:{z:9.6},nova:{z:8.8},bast:{z:8.9},spec:{z:7.9},med:{z:7.8}},mv:{kr:{x:0,z:13.4,c:'Walk'},nova:{x:-1.9,z:12.4,c:'Walk'},bast:{x:1.8,z:12.5,c:'Walk'},spec:{x:3.5,z:11.5,c:'Walk'},med:{x:-3.7,z:11.4,c:'Walk'}},x:[X.smoke([-5,0,9],1.6,{c:[.34,.16,.14],a:.22}),X.smoke([5,0,8],1.6,{c:[.34,.16,.14],a:.22,seed:9})]});
});
/* 1-2 복도 총격 */
const EN=[[-3.7,Zn+.3],[-.9,Zn+.1],[1.5,Zn],[4.4,Zn-.5]];
F.scene('1b','B',{m:'alarm',kr:'gold',mus:'chase',amb:'alarm',side:1,t0:20,hand:.22,pre:.35,post:.45},$=>{
  // 경비병들이 뛰어와 자리 잡음
  $.at('e4',-9.6,10.2,-165,{}).at('e5',-10.6,9.0,-165,{});
  $.s(2.4,{c:[[-3.6,.55,16.4],[-3.3,.6,16.8]],a:[[-9.4,1.3,11.6],[-6.2,1.2,18.5]],f:[40,42]},{mv:{e4:{p:[[-7.6,16.4],[-3.8,20.2]],c:'Sprint'},e5:{p:[[-8.6,15.0],[-5.0,19.2]],c:'Sprint'}}});
  $.off('e4','e5');EN.forEach((p,i)=>$.at('e'+i,p[0],p[1]+4.5,0,{a:'idle',look:'kr'}));$.at('kr',0,7.4,180,{ring:.8});
  $.say([['Y01',.8]],{c:[[2.9,1.25,26.9],[2.4,1.45,26.0]],a:[[-.2,1.35,16],[-.3,1.3,10]],f:[40,36]},{d:0,mv:{e0:{x:EN[0][0],z:EN[0][1],t1:1.1,end:0},e1:{x:EN[1][0],z:EN[1][1],t0:.1,t1:1.2,end:0},e2:{x:EN[2][0],z:EN[2][1],t0:.05,t1:1.15,end:0},e3:{x:EN[3][0],z:EN[3][1],t0:.2,t1:1.25,end:0}},post:.6});
  $.set('e0 e1 e2 e3',{a:'crouch',aim:'kr',h:-.10}).at('nova',-1.6,8.6,180,{a:'crouch',h:-.3}).at('bast',1.5,8.4,180,{a:'crouch',h:-.3}).at('spec',2.7,7.2,180,{a:'crouch',h:-.3}).at('med',-2.8,7.0,180,{a:'crouch',h:-.3});
  const V=(t,n,sd)=>X.vol([0,1.35,21],s=>{const p=s.P.kr||{x:0,y:0,z:9};return [p.x,(p.y||0)+1.35,p.z+.35];},t,n,9,{metal:1,sp:.42,fs:7,seed:sd});
  $.s(3.4,['low','kr',{a:16,f:38,d:1.15}],{mv:{kr:{x:0,z:10.6,c:'Walk'}},x:[V(.1,28,1)]});
  $.say('A06',['lowc','kr',{a:30}],{pre:.5,post:.7,x:[V(0,22,2)]});
  $.say('A07',['ms','spec',{a:-34,s:1,d:.9}],{pre:.35,one:{spec:{look:'kr',a:'idle',g:1}},x:[V(0,18,3)]});
  const SL=1.15;$.s(3.2,{c:[[-7.6,1.05,15.4],[-6.8,1.35,16.2]],a:[[-.4,1.5,15.5],[0,1.1,19.4]],f:[44,39]},{one:{kr:{a:'none'}},x:[V(0,6,4),{f:(t,L,s)=>{const z=lerp(10.6,18.2,ss(0,SL,t)),y=Math.sin(sat(t/SL)*Math.PI)*2.3*(t<SL?1:0);act(A.kr,t,[[0,'dash'],[.26,'leap','out'],[.84,'leap'],[SL,'slam','in3'],[2.0,'slam'],[2.8,'stand','io'],[9,'stand']],[0,y,z],180,{tilt:[t<SL?-14*Math.sin(sat(t/SL)*Math.PI):0,0,0]});s.P.kr={x:0,y,z,yaw:180};}},X.dust([0,0,18.9],SL,4.2,{n:40,sk:1.5}),{f:t=>{const u=t-SL;F.ring([0,0,18.9],u,6.5,.5,[7,4.4,1.4]);F.chunks([0,.1,19],31,u,{n:46,sp:6,s:.07});F.crack([0,0,18.9],2.6*sat(u*9),1.7,u>0?.9:0);if(u>0)F.lamp([0,1.4,19],[1,.7,.3],60*Math.exp(-u*6),14);},ev:[[SL,'boom',{z:1.1}]]},
    X.die('e0',SL+.10,{c:'Death2',v:[-1.6,.5,2.2]}),X.die('e1',SL+.05,{v:[-.6,.7,2.8]}),X.die('e2',SL+.05,{c:'Death2',v:[.6,.7,2.8]}),X.die('e3',SL+.12,{v:[1.8,.5,2.0]})]});
  $.off('e0','e1','e2','e3').at('kr',0,18.2,180,{ring:.8});
  // 양쪽에서 더 몰려옴
  $.at('e4',10.2,17.0,80,{a:'crouch',h:-.1}).at('e5',11.0,20.2,70,{a:'crouch',h:-.1}).at('bast',1.7,13.2,-100,{a:'aim'}).at('nova',-.4,12.2,-100,{a:'aim'}).at('spec',-1.9,10.9,110,{a:'idle'}).at('med',-3.4,9.8,110,{a:'idle'});
  $.say('A08',['ms','bast',{a:22,f:33}],{pre:.2,post:.6,x:[X.gun('bast',.55,9,11,'e4',{}),X.vol('e4',[.4,1.4,13.4],.1,8,7,{seed:3}),X.die('e4',1.3,{c:'Death2',v:[1,.1,.2]})]});
  $.off('e4').set('nova',{a:'idle',aim:'e5'});
  $.say('A09',{on:'nova',c:[[3.4,1.0,1.6],[3.0,1.15,1.2]],a:[[-.5,1.25,.2],[.4,1.25,.3]],f:[36,33]},{pre:.15,post:1.4,mv:{nova:{p:[[6.2,13.9]],c:'Sprint',t0:0,end:-120}},x:[X.gun('nova',.95,10,12,'e5',{na:1}),X.vol('e5',[6.5,1.2,14.2],.2,9,8,{seed:6}),X.die('e5',1.75,{v:[1.4,.1,.5]})]});
  $.off('e5');
  // 왼쪽 통로 총격
  $.at('e0',-11.2,21.0,-30,{a:'crouch',h:-.1}).at('e1',-9.0,22.3,-20,{a:'aim'}).at('e2',-12.2,18.4,-60,{a:'aim'}).at('e3',-7.4,21.2,-10,{a:'crouch',h:-.1}).at('spec',-3.2,13.0,140,{a:'aim'}).at('med',-2.0,11.8,140,{a:'aim'}).at('nova',5.6,15.0,120).at('bast',-.6,15.4,120,{a:'aim'}).at('kr',2.0,19.4,120,{ring:.7});
  F.skirm($,{h:['spec','bast','med'],f:['e0','e1','e2','e3'],heavy:['bast'],seed:21,t:'aim pov fall run face aim',p:[[-5.2,15.2],[-4.0,16.4]]});
  for(const k of ['e0','e1','e2','e3'])$.off(k);
  $.at('spec',-2.2,12.0,180,{}).at('med',-3.5,11.3,180,{g:1}).at('bast',1.0,14.6,180,{}).off('nova').at('kr',4.5,20,180,{ring:.7});
  $.say(['A10',['A11',null]],{on:'spec',c:[[1.3,1.4,4.4],[1.1,1.4,4.0]],a:[[-.5,1.25,0],[-.5,1.25,0]],f:[36,34]},{pre:.3,gap:.25,post:.5,mv:{spec:{p:[[-3.9,18.4]],c:'Jog'},med:{p:[[-5.0,17.2]],c:'Jog'}},set:{med:{look:'spec'},spec:{look:'med'}}});
});
/* 1-3 문 */
F.scene('1c','B',{m:'alarm',kr:'gold',mus:'chase',amb:'alarm',side:-1,t0:50,hand:.16},$=>{
  $.at('med',-23.0,23.3,180,{a:'clip',c:'Interact',g:0}).at('spec',-25.4,22.4,10,{a:'crouch',aim:[-25,1.2,10],h:-.28}).at('bast',-27.4,23.2,180,{}).at('nova',-28.8,22.0,6,{a:'crouch',aim:[-27,1.2,10],h:-.28}).at('kr',-25.0,20.0,0,{ring:.7,k:[[0,'guard'],[9,'guard']]});
  const V=(t,n,sd)=>X.vol([-25,1.4,8.8],[-25,1.3,19.2],t,n,7,{metal:1,sp:1.3,fs:5,seed:sd});
  $.at('e0',-27.0,10.6,180,{a:'aim'}).at('e1',-23.6,10.0,180,{a:'aim'});
  $.s(2.6,{c:[[-25.9,2.0,8.9],[-25.6,1.9,9.0]],a:[[-25,1.3,17],[-25,1.4,20]],f:[46,43]},{x:[X.gun('e0',.1,12,8,'kr',{sp:1.4}),X.gun('e1',.25,12,8,'kr',{sp:1.4}),V(0,10,9)]});$.off('e0','e1');
  $.say('A38',['ms','spec',{a:38,f:33}],{pre:.4,post:.4,one:{spec:{lks:[[0,[-25,1.2,10]],[.45,'med']]}},x:[X.gun('spec',0,3,10,[-25,1.2,10],{}),V(0,10,2)]});
  $.say('A39',['mcu','med',{a:-40}],{pre:.35,post:.5,x:[V(.2,7,5),X.spark('med','WristR',{c:.5})]});
  $.say('A40',['mcu','bast',{a:24}],{pre:.6,post:.6,set:{bast:{look:'spec'},spec:{look:'bast',a:'idle',aim:null,yaw:60,g:1},nova:{look:'bast',a:'idle',aim:null},med:{look:'bast'}}});
  $.say('A41',['cu','spec',{a:30}],{pre:.5,post:.6});
  $.say([['A42',.35]],{c:[[-22.2,1.15,19.4],[-22.6,1.2,19.9]],a:[[-25,1.5,23.6],[-25,1.3,26]],f:[38,42]},{d:0,post:2.0,one:{kr:{a:'none'}},x:[{f:(t,L,s)=>{const T0=.82;const z=lerp(20.6,24.0,ss(.40,T0,t))+ss(T0+.2,2.2,t)*2.4;act(A.kr,t,[[0,'guard'],[.38,'guard'],[.65,'wind','io'],[T0,'punch','in3'],[1.25,'punch'],[1.8,'stand','io'],[9,'stand']],[-25,0,z],180,{});s.P.kr={x:-25,y:0,z,yaw:180};const u=t-T0;if(u>0){F.hp.clash([-25,1.9,24.6],u,91,{k:2.2,dir:[0,.3,1]});F.lamp([-25,2,24],[1,.7,.35],70*Math.exp(-u*7),13);}}},X.dust([-25,0,25.2],.82,2.6,{sk:1.2}),{ev:[[.82,'clash',{k:2.2}],[.84,'doorbreak',{}]]}]});
});
/* 1-4 격납고: 매캅이 길을 막음 */
F.scene('1d','B',{m:'std',kr:'gold',mus:'mec',amb:'hangar',side:1,axis:['kr','mec'],t0:70},$=>{
  $.at('bast',-25.4,26.6,150,{}).at('nova',-24.6,25.4,150,{}).at('spec',-23.6,25.6,150,{}).at('med',-26.2,25.0,150,{}).at('kr',-22.6,26.2,160,{ring:.8});
  $.s(3.6,{c:[[-19.0,2.2,27.4],[-19.8,2.0,28.6]],a:[[-26,1.6,30],[-32.5,2.2,33.5]],f:[38,40]},{mv:{bast:{p:[[-25.6,29.2]],c:'Walk',t1:2.6},nova:{p:[[-24.4,28.2]],c:'Walk',t1:2.6},spec:{p:[[-23.2,28.0]],c:'Walk',t1:2.6},med:{p:[[-26.6,27.4]],c:'Walk',t1:2.6},kr:{p:[[-22.0,29.0]],c:'Walk',t1:2.6}}});
  $.say('A12',['ms','bast',{a:-30}],{pre:.4,post:.5,one:{bast:{look:[-33,2,34]},nova:{look:[-33,2,34]},spec:{look:[-33,2,34]}}});
  $.at('kr',-20.9,32.6,-90,{ring:.8,k:[[0,'guard'],[9,'guard']]}).at('nova',-24.4,31.2,-95,{a:'idle',look:'mec'}).at('bast',-25.9,32.8,-95,{a:'idle',look:'mec'}).at('spec',-25.0,35.0,-90,{a:'idle',look:'mec'}).at('med',-27.0,36.9,-90,{a:'idle',look:'mec'}).at('mec',-15.2,33.2,90,{});
  const TL=.9;$.s(3.9,{c:[[-19.6,.40,35.9],[-19.0,.55,35.6]],a:[[-15.6,2.9,33.3],[-15.3,1.55,33.2]],f:[44,37]},{one:{mec:{a:'none'}},x:[{f:(t,L,s)=>{const y=t<TL?Math.max(0,8.8*(1-(t/TL)**2)):0;act(A.mec,t,[[0,'fall'],[TL-.05,'fall'],[TL+.06,'land','in'],[2.0,'land'],[3.0,'stand','io'],[9,'stand']],[-15.2,y,33.2],90,{});s.P.mec={x:-15.2,y,z:33.2,yaw:90};const u=t-TL;if(u>0){F.crack([-15.2,0,33.2],2.9*sat(u*9),2.7,.92);F.lamp([-16,1.2,33.2],[1,.35,.2],50*Math.exp(-u*6),12);F.chunks([-15.2,.1,33.2],47,u,{n:40,sp:5,s:.07});}}},X.dust([-15.2,0,33.2],TL,4.0,{n:40,sk:1.9}),{ev:[[TL,'boom',{z:.9}]]}]});
  $.s(1.8,['mcu','nova',{a:28}],{one:{nova:{look:'mec'}}});
  $.say('A13',['lowc','mec',{a:20,d:1.25}],{pre:.8,post:.8,set:{mec:{look:'kr',a:'stand'},kr:{look:'mec'}}});
  $.say('A14',['mcu','kr',{a:28}],{pre:.8,post:.8});
  $.say('A15',['cu','mec',{a:24}],{pre:.6,post:.9});
  $.say('A16',['2s','kr nova',{yaw:140,d:.95,f:31}],{pre:.5,post:.5,one:{kr:{k:[[0,'guard'],[9,'guard']],lks:[[0,'mec'],[.4,'nova']]},nova:{look:'kr'}}});
  $.say('A17',['cu','nova',{a:26}],{pre:.6,post:.6,one:{nova:{look:'kr',lks:[[0,'kr'],[1.6,[-30,1.6,33]]]}}});
  $.s(2.4,{c:[[-19.2,1.0,36.6],[-19.8,1.2,36.0]],a:[[-24.5,1.4,33.2],[-27,1.4,33.6]],f:[36,34]},{mv:{nova:{p:[[-27.0,30.4]],c:'Jog',t0:.1},bast:{p:[[-27.0,33.6]],c:'Jog',t0:.05,t1:1.2},spec:{p:[[-26.8,35.4]],c:'Jog',t0:.2,t1:1.4}}});
  $.s(3.4,['2s','kr mec',{f:30,d:1.15,mv:'in'}],{set:{mec:{k:[[0,'stand'],[1.2,'stand'],[2.0,'guard','io'],[9,'guard']]}}});
});
/* 1-5 1차전과 시동 */
F.scene('1e','B',{m:'std',kr:'gold',mus:'duel1',amb:'hangar',side:1,t0:95,hand:.14,axis:['kr','mec'],pre:.4,post:.5},$=>{
  const Y=-90;
  $.at('kr',-19,33.4,-90,{ring:.55}).at('mec',-16.2,33.4,90,{});
  let a=X.duel([['jab','a'],['hook','b'],['slip','a',{kb:1.2}]],{p:[-17.6,0,33.4],yaw:Y,seed:1});
  $.s(a.d,F.dcam(4.4,-.6,1.25,1.45,36,{in:.7}),{x:[a]});
  a=X.duel([['jab','b'],['punch','a']],{p:[-17.0,0,33.4],yaw:Y,seed:11});$.s(a.d,F.dcam(-3.2,-2.0,1.75,1.55,37,{in:.4}),{x:[a]});
  $.say('A18',['lowc','mec',{a:24,d:1.3}],{pre:.8,post:.7,set:{mec:{x:-14.9,z:33.4,yaw:90,k:[[0,'guard'],[9,'guard']],look:'kr'},kr:{x:-18.2,k:[[0,'guard'],[9,'guard']],look:'mec'}}});
  $.say('A19',['lowc','kr',{a:24,d:1.25}],{pre:.6,post:.7});
  a=X.duel([['clash','a'],['gut','a'],['upper','a']],{p:[-16.5,0,33.4],yaw:Y,seed:2});
  $.s(a.d,F.dcam(-3.6,-1.3,.62,1.55,42,{in:.5}),{x:[a]});
  // 배 쪽: 병사들이 몰려오고, 시동은 안 걸리고
  const team=()=>$.at('bast',-26.5,33.0,64,{g:0,a:'clip',c:'Interact',look:[-28,1.5,33]}).at('spec',-26.2,35.0,80,{g:0,look:'bast'}).at('med',-26.0,37.4,-80,{g:1,a:'crouch',h:-.2}).at('nova',-26.4,30.2,-70,{g:1,a:'crouch',h:-.2});
  $.off('kr','mec');team();$.at('e0',-9.6,38.6,80,{}).at('e1',-8.0,39.8,80,{}).at('e2',-7.4,37.8,80,{}).at('e3',-10.4,40.2,80,{});
  $.s(2.2,{c:[[-13.5,.6,36.4],[-14.0,.7,36.2]],a:[[-8,1.3,39],[-12,1.2,39]],f:[38,40]},{mv:{e0:{p:[[-15.4,38.2]],c:'Sprint'},e1:{p:[[-13.8,39.4]],c:'Sprint'},e2:{p:[[-13.0,37.4]],c:'Sprint'},e3:{p:[[-16.4,40.0]],c:'Sprint'}}});
  F.skirm($,{h:['nova','med'],f:['e0','e1','e2','e3'],seed:33,t:'aim pov face',p:[[-25,31]]});
  $.say('A20',['ms','bast',{a:-40,f:34}],{pre:.5,one:{bast:{look:[-28,1.7,33.2]},spec:{look:'bast'}},x:[{ev:[[.2,'sputter',{}],[1.5,'sputter',{}]]},X.vol([-14,1.4,38],[-27,2.2,35],.2,8,6,{metal:1,sp:1.4})]});
  $.say('A21',['ots','bast,spec',{f:32}],{pre:.5,post:.4,set:{spec:{look:'bast',yaw:-10},bast:{a:'idle',look:'spec',yaw:-150}}});
  const TK=.8;$.say([['A22',1.9]],['mws','spec',{a:-50,f:33,d:.9}],{post:.9,set:{spec:{x:-26.9,z:33.5,yaw:88}},one:{spec:{k:[[0,'guard'],[.48,'wind','io'],[TK,'punch','in3'],[1.2,'punch'],[1.7,'stand','io'],[9,'stand']],lks:[[0,[-29,1.4,33.5]],[1.6,'bast']]},bast:{x:-25.6,z:31.9,look:'spec',yaw:160}},x:[{f:(t,L)=>{const u=t-TK;F.hp.clash([-27.5,1.35,33.5],u,7,{k:.6});if(u>.25){const k=ss(.25,.9,u);for(const z of[30.2,37.9])for(const x of[-35.8,-30.4])F.put(0,[x,2.9,z],2.4,[.8,3.2,8],.18*k);for(let i=0;i<14;i++){const q=(t*.9+S(i,1))%1,an=S(i,2)*6.28,r=1.5+q*4.5;F.put(i%2?2:10,[-29+Math.cos(an)*r,.3+q*.5,34+Math.sin(an)*r],1.2+q*1.6,[.6,.6,.62],.26*k*(1-q),{f:S(i,4)*60,r:S(i,5)*6+t});}}},ev:[[TK,'clash',{k:.7}],[TK+.25,'engine',{t1:99}]]}]});
  a=X.duel([['catch','b'],['hook','a',{kb:.6}]],{p:[-15.4,0,33.6],yaw:Y,seed:3});
  $.off('bast','spec','med','nova','e0','e1','e2','e3').at('kr',-16.3,33.6,-90,{ring:.55}).at('mec',-14.5,33.6,90,{});
  $.s(a.d,F.dcam(3.1,1.4,1.5,1.62,34,{in:.45}),{x:[a]});
  a=X.duel([['grab','b']],{p:[-14.9,0,33.6],yaw:Y,seed:31});$.s(a.d+.3,F.dcam(4.6,1.0,1.1,1.3,38,{in:.3}),{x:[a]});
  $.off('kr','mec').at('med',-26.0,36.4,-70,{}).at('nova',-25.8,34.4,-80,{});
  $.say(['A23',['A24',null]],['2s','med nova',{yaw:60,f:33}],{pre:.4,gap:.3,post:.4,set:{med:{look:[-22,6,27],g:1},nova:{look:[-22,6,27]}},one:{nova:{lks:[[0,'med'],[1.2,[-22,5,27]]]}},ev:[[0,'engine',{t1:9}]]});
  const TS=.75;$.s(3.4,{c:[[-25.2,1.75,30.6],[-24.9,1.85,30.2]],a:[[-22.3,3.0,26.4],[-22.0,4.6,26.2]],f:[36,42]},{set:{nova:{x:-25.6,z:31.6,yaw:-28,a:'aim',aim:[-22.2,2.6,25.7]},med:{a:'none'}},x:[X.gun('nova',.40,5,9,[-22.2,2.6,25.7],{sp:.05}),{f:(t,L,s)=>{const u=t-TS;const p=[-22.2,2.6,25.8];F.hp.clash(p,u,61,{k:.8,c:[7,11,16]});const q=ss(1.1,2.9,t);if(q>0){for(let i=0;i<3;i++)F.put(8,[-24+i*3.2,4.4,33],2.2+q*2.5,[1.5,2.0,3.0],.10*q,{d:[.08,-1,0],l:9});BUNKER.M.lR.color.setRGB(2+6*(.5+.5*Math.sin(t*9)),.3,.14);}},ev:[[TS,'clash',{k:.6}],[1.2,'roof',{t1:9}],[1.1,'siren',{t1:3.3}],[0,'engine',{t1:9}]]}]});
  $.off('nova','med');
  // 다시 붙음, 쓰러뜨리고 멈칫
  a=X.duel([['slip','a'],['hook','a'],['punch','a',{kb:1.6}]],{p:[-14.0,0,33.6],yaw:Y,seed:41});$.at('kr',-14.9,33.6,-90,{ring:.55}).at('mec',-13.1,33.6,90,{});
  $.s(a.d,F.dcam(-3.9,-.9,1.6,1.5,36,{in:.8}),{x:[a]});
  a=X.duel([['slam','a']],{p:[-12.0,0,33.6],yaw:Y,seed:4});
  $.s(a.d+.25,F.dcam(-4.2,-.4,.7,1.5,38,{in:.6}),{x:[a]});
  const dn={x:-10.9,z:33.6,yaw:90,a:'down',k:null,look:'kr',dm:.35};
  $.s(2.6,['low','kr',{a:-26,f:36,d:.95}],{set:{kr:{x:-12.5,z:33.6,yaw:-90,a:'x',k:[[0,'guard'],[.8,'wind','io'],[9,'wind']],look:'mec'},mec:dn}});
  $.say('A25',['cu','mec',{a:-18,d:1.05,f:25}],{pre:1.6,post:1.5,x:[{f:(t,L,s)=>{const q=ss(.6,1.3,t)*(1-ss(4.2,4.6,t));s.st.mec.free=q;s.st.mec.pw=lerp(1,.6,q);}}],ev:[[.6,'glitch',{}],[4.3,'glitch',{}]]});
  $.say('A26',['cu','kr',{a:20,d:1.05}],{pre:1.0,post:1.0,one:{kr:{k:[[0,'wind'],[1.5,'stand','io'],[9,'stand']]}}});
  a=X.duel([['punch','b',{kb:3.4,r:1.15}]],{p:[-11.6,0,33.6],yaw:Y,seed:5});
  $.say([['A27',0]],F.dcam(3.8,-1.8,1.1,1.5,38,{}),{post:.4,set:{kr:{k:null,a:'idle',x:-12.5},mec:{a:'idle',x:-10.7,dm:.35}},x:[a]});
  $.say('A28',{c:[[-24.0,1.5,31.4],[-23.8,1.5,31.6]],a:[[-27.6,1.9,33.2],[-27.6,1.9,33.2]],f:[30,26]},{pre:.3,post:.5,set:{kr:{a:'none'},mec:{a:'none'},nova:{x:-27.4,y:.9,z:33.4,yaw:-90,g:0,a:'idle',look:[-16,1.5,33.6]}},x:[{ev:[[0,'engine',{t1:9}]]}]});
  $.off('nova').at('kr',-16,33.6,90,{ring:.6});
  $.s(3.0,{c:[[-21.6,.5,37.0],[-22.2,.6,36.8]],a:[[-16.4,1.5,33.6],[-24,5.4,33.8]],f:[38,44]},{x:[X.fly('kr',[[0,[-16,0,33.6]],[.85,[-16,0,33.6]],[1.35,[-17.4,1.5,33.7],'in'],[2.8,[-31,9.5,34.2],'in']],{yaw:90,tilt:[[0,0],[.9,0],[1.5,-42,'io'],[2.8,-66,'io']],keys:[[0,'guard'],[.8,'duck','io'],[1.15,'superP','in3'],[9,'superP']],jl:1.4}),X.dust([-16,0,33.6],1.1,3.4,{sk:1.0}),{ev:[[1.1,'launch',{}]]}]});
});
/* 1-6 사막 탈출 */
F.scene('1f','T',{m:'desert',kr:'gold',mus:'escape',amb:'desert',t0:5,hand:.16,side:1},$=>{
  const ship=(P,yw,pt,rl,o)=>({f:(t,L,s)=>{const q=F.key(P,t);F.ship2(q,typeof yw==='function'?yw(t):yw,pt||0,(rl||0)+Math.sin(t*1.7)*1.5,(o&&o.k)||9);},ev:[[0,'ship',{t1:99}]]});
  const skyL={dens:0,fogD:.0060,fogC:[.040,.055,.095]};
  $.s(3.6,{c:[[9,3.0,-52],[7,3.2,-50]],a:[[0,1.5,0],[0,2.5,0]],f:[34,32]},{x:[{f:(t,L,s)=>{const o=ss(1.0,3.4,t);F.desDoor.forEach(d=>d.position.x=d.userData.s*(12.5/2+12.2*o));for(let i=0;i<3;i++)F.put(0,[0,-2-i*5,0],26,[3.2,2.6,1.6],.12*o);const b=.5+.5*Math.sin(t*6);F.desLamp.r.color.setRGB(3+9*b,.4+.8*b,.2);}},X.fade(0,.6,{in:1})],ev:[[1.0,'roof',{t1:9}]]});
  $.s(5.0,{c:[[-15,2.1,-40],[-14.5,2.8,-38.5]],a:[[0,1,0],[1,17.5,1]],f:[40,42]},{x:[ship([[0,[0,-17,0]],[1.5,[0,-6,0],'lin'],[5.0,[3,28,5],'in']],t=>20+18*ss(1.4,5,t),-6,0),X.fly('kr',[[0,[5.5,-15,-3]],[1.8,[5.8,-4,-3],'lin'],[5.0,[10,31,2],'in']],{yaw:-20,tilt:-14,jl:1.5}),{f:(t,L,s)=>{F.desDoor.forEach(d=>d.position.x=d.userData.s*(12.5/2+12.2));for(let i=0;i<3;i++)F.put(0,[0,-2-i*5,0],26,[3.2,2.6,1.6],.12);F.wash&&F.wash(t,[0,.3,0],ss(.8,2.0,t),{r0:11,v:9});const b=.5+.5*Math.sin(t*6);F.desLamp.r.color.setRGB(3+9*b,.4+.8*b,.2);}}],ev:[[.7,'launch',{}]]});
  const Q0=(t)=>[t*22,46+Math.sin(t*.7)*2,t*6];let qo=0;const Q=t=>Q0(t);
  const sh2=(off,rl)=>({f:(t,L,s)=>{F.ship2(Q(t+off),75,0,(rl||0)+Math.sin((t+off)*2.1)*13,9);},ev:[[0,'ship',{t1:99}]]});
  const kr2=(t)=>{const q=Q(t);return [q[0]-15+Math.sin(t*1.5)*2.0,q[1]+3.0+Math.sin(t*2.1)*.8,q[2]+4.6];};
  const fk=(off,o)=>X.fly('kr',Array.from({length:16},(_,i)=>[i*.3,kr2(i*.3+off),'lin']),Object.assign({tilt:-62,jl:1.6},o||{}));
  // 뒤쫓는 전투기 두 대
  const gp=(i,t)=>{const q=Q(t);return [q[0]-46-i*16+Math.sin(t*.9+i)*4,q[1]+5+i*4+Math.sin(t*1.3+i*2)*2,q[2]-8+i*17];};
  const gs=(t)=>{for(let i=0;i<2;i++){const p=gp(i,t);F.craft(i,p,75,4,Math.sin(t*1.9+i*2)*16,8);F.put(0,[p[0]+5,p[1]-.4,p[2]+1],2.2,[12,1.4,.5],.7);}};
  $.s(3.2,(t,L)=>{const q=Q(t);L.cam=[q[0]+24,q[1]+4,q[2]+12];L.at=[q[0]-16,q[1]+1,q[2]+1];L.fov=36;},{x:[sh2(0),{f:t=>gs(t),ev:[[0,'ship',{t1:99}]]}],L:skyL});
  $.s(3.0,(t,L)=>{const p=gp(1,t+.6),q=Q(t+.6);L.cam=[p[0]-10,p[1]+3.4,p[2]+3.4];L.at=[q[0]-6,q[1]+1,q[2]+2];L.fov=40;},{x:[sh2(.6),{f:t=>{gs(t+.6);for(let j=0;j<34;j++){const T=.25+j*.075,u=t-T;if(u<0||u>.8)continue;const p=gp(1,T+.6),q=Q(T+.6);F.tracer([p[0]+4,p[1]-1,p[2]+(j%2?1.6:-1.6)],[q[0]+12+(S(j,1)-.5)*14,q[1]+(S(j,2)-.3)*8,q[2]+(S(j,3)-.5)*12],u,170,{w:.09,l:7,c:[14,3.2,1]});}},ev:Array.from({length:17},(_,j)=>[.25+j*.15,'cannon',{}])}],L:skyL});
  const TB=1.5;$.s(3.6,(t,L)=>{const p=gp(0,t+.8);L.cam=[p[0]+13,p[1]+1.5,p[2]+13];L.at=[p[0]-.5,p[1]+.4,p[2]];L.fov=42;},{x:[sh2(.8),{f:(t,L,s)=>{const P=gp(0,Math.min(t,TB+.4)+.8);if(t<TB+.02)F.craft(0,gp(0,t+.8),75,4,Math.sin(t*1.9)*16,8);else{const u=t-TB,q=gp(0,t+.8);F.craft(0,[q[0]-u*9,q[1]-u*u*7,q[2]-u*3],75-u*60,-18*u,u*160,8);F.trail(x=>{const v=x-TB,z=gp(0,x+.8);return [z[0]-v*9,z[1]-v*v*7,z[2]-v*3];},t,{t0:TB,t1:99,dt:.03,life:1.6,w:3.4,a:.6,s:3,hot:5,c:[.16,.15,.15]});}F.boom(gp(0,TB+.8),t-TB,5.0,41,{dust:0,c:0});}},X.fly('kr',Array.from({length:14},(_,i)=>{const t=i*.3,g=gp(0,t+.8),k=Math.min(1,t/TB);const a=[g[0]+34*(1-k)+(t>TB?-(t-TB)*26:0),g[1]+9*(1-k)+(t>TB?(t-TB)*9:0),g[2]+10*(1-k)-(t>TB?(t-TB)*9:0)];return [t,a,'lin'];}),{yaw:88,tilt:-74,pose:'superP',jl:2}),{ev:[[TB,'boom',{z:2.6}],[0,'whooshfly',{}]],sh:[[TB,1.6,3.5]]}],L:skyL});
  const MS=8,mp=(i,t,T0)=>{const a=S(i,11)*6.28,b=1.9+S(i,12)*2.6;const q=Q(t),k=Math.max(0,1-(t+.0)/T0);return [q[0]-9-k*78+Math.cos(a+t*2.3)*b*1.4,q[1]-3-k*(20+S(i,13)*12)+Math.sin(a+t*2.3)*b,q[2]-k*26+(S(i,14)-.5)*22*k+Math.sin(t*3+i)*1.5];};
  const mis=(t,T0,kill,off)=>{for(let i=0;i<MS;i++){const tk=kill?kill[i]:99;const m=F.mis[i]||(F.mis[i]=F.mkMissile());const live=t<tk;m.visible=live;const p=mp(i,t+off,T0),p2=mp(i,t+off+.03,T0);if(live){m.position.set(...p);m.lookAt(p[0]*2-p2[0],p[1]*2-p2[1],p[2]*2-p2[2]);m.scale.setScalar(1.5);const d=F.vnrm(F.vsub(p,p2));F.jet(F.vadd(p,d,.8),d,1,t,{l:3.0,w:.5,c:[13,6,1.8]});F.put(0,p,3.5,[9,4,1.4],.16);}
    F.trail(x=>mp(i,x+off,T0),t,{t0:-1.6,t1:Math.min(tk,99),dt:.045,life:1.5,w:1.5,a:.40,s:i+3,hot:14,c:[.55,.58,.66]});if(kill&&t>=tk)F.boom(mp(i,tk+off,T0),t-tk,3.2,300+i*17,{dust:0,smoke:.7,sp:60,li:30,c:0});}};
  $.say('A29',(t,L)=>{const q=Q(t);L.cam=[q[0]+13,q[1]+2.8,q[2]+9.5];L.at=[q[0]-5,q[1]-1.5,q[2]-1];L.fov=41;},{pre:1.0,post:1.1,x:[sh2(0),{f:t=>mis(t,6.4,null,0),ev:[[0,'missile',{t1:99}]]}],L:skyL});
  $.s(2.4,(t,L)=>{const p=mp(2,t+1.2,7);L.cam=[p[0]-6,p[1]+1.2,p[2]+2.4];const q=Q(t+1.2);L.at=[q[0],q[1],q[2]];L.fov=44;L.shake=.3;},{x:[sh2(1.2),{f:t=>mis(t,7,null,1.2),ev:[[0,'missile',{t1:99}]]}],L:skyL});
  $.say('A30',(t,L)=>{const q=kr2(t+2.2);L.cam=[q[0]+3.3,q[1]+.1,q[2]+2.5];L.at=[q[0]-.2,q[1]+.9,q[2]];L.fov=36;},{pre:.8,post:.8,x:[sh2(2.2),fk(2.2,{yaw:-90,tilt:-32,pose:'power'}),{f:t=>{mis(t,6.4,null,2.2);const u=t-1.05;if(u>0){const q=kr2(t+2.2);F.hp.drone([q[0]-.5-u*9,q[1]+2.0+Math.sin(u*3)*.6,q[2]-.6-u*2.2],90,0,Math.sin(t*5)*12,.72);}},ev:[[0,'missile',{t1:99}],[1.05,'drone',{t1:99}]]}],L:skyL});
  const kl=Array.from({length:8},(_,i)=>.6+i*.36);
  $.s(4.9,(t,L)=>{const q=Q(t+4.0);const e=t/4.9;L.cam=[q[0]+lerp(5,10,e),q[1]+lerp(6.5,8.5,e),q[2]+lerp(19,25,e)];L.at=[q[0]-lerp(13,8,e),q[1]-1.0,q[2]-2];L.fov=46;},{x:[sh2(4.0),fk(4.0,{yaw:90,tilt:-62,pose:'superP'}),{f:(t)=>{mis(t,10.5,kl,4.0);const q=kr2(t+4);F.hp.drone([q[0]-4.5,q[1]+2.4,q[2]-1.5+Math.sin(t*3)*1.2],90,0,Math.sin(t*5)*16,.8);kl.forEach((T,i)=>{const u=t-T+.14;if(u>0&&u<.16){const b=mp(i,T+4.0,10.5),a=i%2?[q[0]-4.5,q[1]+2.3,q[2]-1.5]:[q[0]-.3,q[1]+.6,q[2]];F.beam(a,b,.16,i%2?[1,6,12]:[12,8,2.5],1);}});},ev:kl.map(x=>[x,'boom',{z:2.0}]).concat(kl.map(x=>[x-.14,'laser',{}]))}],sh:kl.map(x=>[x,.35,5]),L:skyL});
  $.say('A31',(t,L)=>{const q=Q(t+.4);L.cam=[q[0]-lerp(20,15,t/2.4),q[1]+1,q[2]+6.5];L.at=[q[0]+3,q[1]+.4,q[2]];L.fov=40;},{pre:.25,post:1.3,x:[{f:(t)=>{F.ship2(Q(t+.4),75,0,lerp(8,58,ss(.1,1.1,t))-55*ss(1.3,2.3,t),9);const q=Q(-.2);F.boom([q[0]-3,q[1]+1.5,q[2]-7],t+.12,5.5,77,{dust:0});},ev:[[0,'boom',{z:3}],[0,'ship',{t1:9}]]},fk(.4,{yaw:-90})],sh:[[0,1.5,3]],L:skyL});
  $.say([['A32',2.2]],(t,L)=>{const q=Q(t-4);const e=E.io(sat(t/9));L.cam=[q[0]-20,q[1]-3.5+e*4,q[2]+lerp(5,1,e)];L.at=[q[0]+12,q[1]+5.5,q[2]+2];L.fov=38;},{post:4.0,x:[sh2(-4),X.fly('kr',Array.from({length:36},(_,i)=>{const q=Q(i*.3-4);return [i*.3,[q[0]-4+Math.sin(i*.2)*.5,q[1]+2.6+Math.sin(i*.33)*.4,q[2]+6.4],'lin'];}),{yaw:-100,tilt:-60,jl:1.3}),{f:(t,L)=>{F.putMoon(L,20,[.22,.42],1,{});}}],L:skyL});
  $.say(['A43','A44','A45'],(t,L)=>{const q=Q(t-5);const e=E.io(sat(t/9));L.cam=[q[0]+lerp(13.5,11.5,e),q[1]+lerp(1.6,2.6,e),q[2]+lerp(15,13,e)];L.at=[q[0]+1.6,q[1]+1.0,q[2]+3.4];L.fov=37;},{pre:.5,gap:.55,post:1.6,x:[sh2(-5),X.fly('kr',Array.from({length:50},(_,i)=>{const q=Q(i*.3-5);return [i*.3,[q[0]+5.2+Math.sin(i*.25)*.4,q[1]+1.3+Math.sin(i*.4)*.3,q[2]+8.6],'lin'];}),{yaw:-90,tilt:-60,jl:1.2}),X.fade(99,100)],L:skyL});
});
/* 1-7 사령관 */
F.scene('1g','B',{m:'dark',mus:'villain',amb:'hangar',side:-1,axis:['cmd','mec'],t0:140},$=>{
  $.at('mec',-15.0,33.6,90,{a:'caught',dm:.55,look:[-17,0,33.6],pw:.8}).at('cmd',-21.5,31.2,-118,{g:0,a:'back'});
  const sm=[X.smoke([-11.5,0,36.5],1.1,{seed:4}),X.fire([-12.2,0,36.9],.7,{lamp:.8}),X.spark('mec','UpperArmR',{c:.7,col:[12,7,3]})];
  $.s(4.6,{c:[[-24.6,1.3,37.2],[-23.6,1.4,36.7]],a:[[-16.6,1.35,33.2],[-16.8,1.25,33.2]],f:[38,35]},{mv:{cmd:{p:[[-17.3,33.1]],c:'Walk',end:-100}},x:sm.concat([X.fade(0,.5,{in:1})])});
  $.set('cmd',{look:'mec',a:'back'});
  $.say('A33',['ots','mec,cmd',{h:-.55,f:30,d:1.2}],{pre:.8,post:.8,x:sm});
  $.say('A34',['cu','mec',{a:26,f:26}],{pre:1.1,post:1.2,set:{mec:{look:'cmd'}},x:sm});
  $.say('A35',['mcu','cmd',{a:30}],{pre:.6,post:.8,x:sm});
  $.say('A36',['cu','cmd',{a:-26,mv:'in'}],{pre:1.1,post:2.2,one:{cmd:{lks:[[0,'mec'],[.8,[-6,2.2,30]]]}},x:sm.concat([X.fade(4.2,5.6)])});
});
})();
