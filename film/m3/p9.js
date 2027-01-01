/* 만든 사람들: 진짜 장면 위에 글자 */
'use strict';
(function(){const X=F.X,{E,lerp,ss,S,sat,N,act,clash}=F.hp,A=F.hp.A,fv=F.fv,Y=F.yawTo,add=F.vadd,D=Math.PI/180,T3=THREE,W=F.who;
const KF=(f,d)=>Array.from({length:Math.ceil(d*12)+3},(_,i)=>[i/12,f(i/12)]);
const SHIP=(o)=>{o=o||{};return {f:(t,L,s)=>{const T=s.T+t;F.ship2([0,.3*Math.sin(T*.6),0],90,0,Math.sin(T*.7)*3+(o.r||0),9);},ev:[[0,'ship',{t1:99}]]};};
const FM=(p,T)=>t=>[p[0]+.5*Math.sin((t+T)*.7),p[1]+.5*Math.sin((t+T)*1.05),p[2]+.6*Math.sin((t+T)*.5)];
const MF=(p,d,T)=>X.fly('mec',KF(FM(p,T||0),d),{yaw:-90,tilt:-74,pose:'superP',jl:2.0});
const PF=(o)=>F.puffs((o&&o.n)||26,[150,18,90],Object.assign({v:[-60,0,0],z:26,at:[0,-34,0],a:.22,c:[1.0,.78,.72]},o||{}));
F.scene('8a','C',{m:'dawn',cy:-90,cv:620,kr:'void',mus:'credits',amb:'sky',t0:0,hand:.04,pre:0,post:0,side:1,noocc:1},$=>{
  $.s(11,{c:[[38,4.5,27],[26,2.6,28]],a:[[3,0,0],[1,0,0]],f:[33,37]},{x:[SHIP(),MF([-5,2.8,12],11),PF()]});
  const q=FM([-5,2.8,12],11);$.s(8,(t,L,s)=>{const p=q(t),e=t/8;L.cam=[p[0]+lerp(5.0,4.0,e),p[1]+lerp(1.3,.7,e),p[2]-lerp(4.4,3.5,e)];L.at=[p[0]-.4,p[1]+.1,p[2]];L.fov=38;},{x:[SHIP(),MF([-5,2.8,12],8,11),PF()]});
  $.s(9,{c:[[-30,7,34],[-24,5.5,31]],a:[[6,1,-4],[8,2,-6]],f:[40,37]},{x:[SHIP({r:-3}),MF([-5,2.8,12],9,19),PF()]});
});
F.scene('8b','C',{m:'morning',st:0,kr:'void',mus:'credits',amb:'city',t0:30,hand:.04,pre:0,post:0,side:1,nofx:1,noocc:1,xa:[F.kid]},$=>{
  $.at('c0',-10.9,-1,10,{a:'clip',c:'Walk'}).at('c2',-10.3,-8.5,176,{a:'clip',c:'Walk'}).at('c4',10.6,-14,0,{a:'clip',c:'Walk'});
  $.s(8,{c:[[-10.7,1.55,9.8],[-10.5,1.65,6.4]],a:[[-5.5,2.2,-26],[-4.4,3.4,-36]],f:[46,44]},{x:[X.traffic],mv:{c0:{x:-10.9,z:-12,c:'Walk',keep:1},c2:{x:-10.3,z:3,c:'Walk',keep:1},c4:{x:10.6,z:-26,c:'Walk',keep:1}}});
  $.off('c0','c2','c4').at('c1',.9,-2.2,8,{a:'clip',c:'Wave',look:[0,4,-5]}).at('c3',1.9,-1.5,16,{a:'idle',look:[0,4,-5]});
  $.s(8,{c:[[2.5,1.35,3.0],[1.5,1.6,4.3]],a:[[.15,2.5,-5.2],[0,2.9,-5.2]],f:[44,46]},{x:[F.statue,X.traffic]});
  $.off('c1','c3');
  $.s(8,{c:[[-7,52,74],[5,43,62]],a:[[0,5,-34],[0,8,-38]],f:[43,45]},{x:[X.traffic]});
});
const FP=[-.2,0,.4],LK=[FP[0],.7,FP[2]],ES=[-1.35,.03,1.25];
F.scene('8c','T',{m:'dusk',kr:'void',mus:'credits',amb:'temple',t0:300,hand:.04,pre:0,post:0,side:1},$=>{
  const C0=F.campf(FP),yy=(x,z)=>Y(x,z,FP[0],FP[2]);
  $.at('spec',1.35,.9,yy(1.35,.9),{g:0,a:'sitN',look:'mec'}).at('med',1.15,-.75,yy(1.15,-.75),{g:0,a:'sitN',look:LK}).at('bast',-.4,-1.55,yy(-.4,-1.55),{g:0,a:'sitN',look:LK}).at('nova',-1.75,-.35,yy(-1.75,-.35),{g:0,a:'sitN',look:'mec'}).at('mec',.35,2.35,yy(.35,2.35),{g:0,a:'sitN',free:1,look:LK});
  const me={f:(t,L,s)=>{const a=W('mec');a.hand('R',{p:[.10,.78,-.52],e:[1,-.3,.2],f:[-.3,.2,-.9],t:[-.3,.9,0],c:40});a.hand('L',{p:[-.30,.52,-.36],e:[-1,-.2,.3],f:[.2,-.4,-.9],t:[.9,.2,0],c:30});a.g.updateMatrixWorld(true);const w=a.pos('WristR'),f=fv(s.P.mec.yaw);F.bowl(4,[w.x+f[0]*.20,w.y+.05,w.z+f[2]*.20],s.T+t,{s:1.0});A.mec.head([10*ss(.5,1.3,t)-4*Math.sin(t*1.2)*ss(1.5,2,t),0,0]);}},B=[F.eat('spec',0,{up:3.1}),F.eat('med',1,{up:1.4}),F.eat('bast',2,{up:5.2}),F.eat('nova',3,{up:4.4})],SB={f:(t,L,s)=>F.bowl(5,ES,s.T+t,{s:1.25})};
  $.s(9,{c:[[-4.6,1.7,-2.6],[-4.1,1.5,-2.0]],a:[[.1,.78,.9],[.1,.78,.9]],f:[42,37]},{x:[C0,SB,me].concat(B)});
  // 매캅과 하이파이브
  $.off('med','bast','nova').at('mec',.9,-1.0,90,{a:'stand',g:0,free:1,look:'spec'}).at('spec',-.55,-1.0,-90,{g:0,look:'mec'});
  const TH=2.2,hi={f:(t,L,s)=>{const a=ss(.6,1.1,t),b=ss(1.3,TH,t),u=t-TH,dn=1-ss(.5,1.1,u);A.spec.hand('R',{p:[lerp(.26,.20,a*dn),lerp(.9,1.78,a*dn),lerp(-.05,-.50,a*dn)],e:[1,-.3,.2],f:[0,1,-.12],t:[-1,0,0],c:6});A.mec.hand('R',{p:[lerp(.34,.20,b*dn),lerp(.94,1.30,b*dn),lerp(-.04,-.46,b*dn)],e:[1,-.3,.2],f:[0,1,-.12],t:[-1,0,0],c:6});if(u>0&&u<.5)F.put(5,[.0,1.88,-1.0],.5*(1-u*2),[6,5,3],1-u*2,{f:3});}};
  $.s(8,{c:[[.1,1.55,2.6],[.15,1.6,2.9]],a:[[.15,1.55,-1.0],[.15,1.5,-1.0]],f:[38,40]},{x:[hi],ev:[[TH,'clap',{}]]});
  // 노바, 계단 위
  $.off('spec','mec').at('nova',.12,3.2,180,{y:1.14,a:'perch',g:0,look:[0,4.5,14]});
  $.s(9,{c:[[.62,1.95,-2.6],[.62,2.3,-5.4]],a:[[.72,2.0,3.2],[.72,3.2,4.2]],f:[36,38]},{x:[X.sitH('nova'),F.can]});
});
F.scene('8d','C',{m:'space',kr:'void',mus:'credits',amb:'space',rv:'void',t0:120,hand:.01,pre:0,post:0,side:1,noocc:1},$=>{
  const EA={earth:[[40,-640,-120],600]};
  $.s(22,{c:[[0,6,44],[0,9,26]],a:[[0,13,-300],[0,10,-300]],f:[46,42]},Object.assign({x:[{f:(t,L,s)=>{const P0=[-8,34,-330],u=sat((t-15.5)/6.3),e=u*u,p=[lerp(P0[0],26,e),lerp(P0[1],-34,e),P0[2]],w=(.72+.28*Math.sin(t*2.2))*ss(.5,3,t);F.put(0,p,13*w,[4,1.4,12],.8);F.put(5,p,10*w,[12,8,20],1,{f:3,r:.3});F.put(0,p,2.6,[16,13,22],w);if(u>0)for(let i=1;i<40;i++){const v=Math.max(0,u-i*.008),z=v*v,q=[lerp(P0[0],26,z),lerp(P0[1],-34,z),P0[2]];F.put(0,q,3.4*(1-i/40),[3.6,1.3,10],.5*(1-i/40)*ss(0,.1,u));}}}],ev:[[16,'chime',{g:.12}]]},EA));
});
const i=F.SC.findIndex(c=>c.id==='7p');if(i>=0)F.SC.push(F.SC.splice(i,1)[0]);
})();
