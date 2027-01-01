/* 7부 (뒤): 수색, 재건, 사원, 칩 */
'use strict';
(function(){const X=F.X,{E,lerp,ss,S,sat,N,act,clash}=F.hp,A=F.hp.A,fv=F.fv,Y=F.yawTo,add=F.vadd,D=Math.PI/180,T3=THREE,W=F.who;
const KF=(f,d)=>Array.from({length:Math.ceil(d*12)+3},(_,i)=>[i/12,f(i/12)]);
/* 밥그릇, 냄비 */
const col=h=>new T3.Color(h).convertSRGBToLinear();
F.bowl=(i,p,T,o)=>{o=o||{};const g=F.prop('bowl'+i,()=>{const G=new T3.Group(),P=[[0,0],[.045,0],[.05,.012],[.085,.045],[.102,.085],[.098,.086],[.08,.048],[.045,.02],[0,.018]].map(q=>new T3.Vector2(...q)),m=new T3.Mesh(new T3.LatheGeometry(P,36),new T3.MeshStandardMaterial({color:col(0xe9e4d8),roughness:.35,side:2})),s=new T3.Mesh(new T3.CircleGeometry(.088,32),new T3.MeshStandardMaterial({color:col(0xc4531c),roughness:.25}));s.rotation.x=-Math.PI/2;s.position.y=.066;m.castShadow=true;G.add(m,s);for(let k=0;k<9;k++){const n=new T3.Mesh(new T3.TorusGeometry(.030+.022*S(k,3),.0042,6,18,4.6),new T3.MeshStandardMaterial({color:col(0xf0d58a),roughness:.5}));n.position.set((S(k,4)-.5)*.07,.070,(S(k,5)-.5)*.07);n.rotation.set(Math.PI/2+(S(k,6)-.5)*.5,0,k*1.3);G.add(n);}const e=new T3.Mesh(new T3.SphereGeometry(.022,14,10),new T3.MeshStandardMaterial({color:col(0xf7b32b),roughness:.4}));e.scale.y=.5;e.position.set(.03,.074,-.02);G.add(e);G.traverse(x=>{x.frustumCulled=false;});return G;});g.position.set(...p);g.scale.setScalar(o.s||1);if(o.r)g.rotation.y=o.r;for(let k=0;k<5;k++){const u=(T*.45+k/5+i*.13)%1;F.put(k%2?2:6,[p[0]+Math.sin(u*5+k)*.03,p[1]+.10+u*.34,p[2]],.10+u*.22,[.85,.86,.9],.20*(1-u)*ss(0,.2,u),{f:(k*11+T*14)%63,r:k});}return g;};
F.potf=(p,T,o)=>{const g=F.prop('pot',()=>{const G=new T3.Group(),M=new T3.MeshStandardMaterial({color:col(0x1c1d20),roughness:.55,metalness:.7}),c=(a,b,h,y,m)=>{const q=new T3.Mesh(new T3.CylinderGeometry(a,b,h,30,1,false),m||M);q.position.y=y;q.castShadow=true;G.add(q);return q;};c(.26,.24,.22,.62);c(.275,.275,.02,.735);c(.245,.245,.01,.735,new T3.MeshStandardMaterial({color:col(0xb94a18),roughness:.25}));for(let i=0;i<3;i++){const a=i*2.094,q=new T3.Mesh(new T3.CylinderGeometry(.014,.014,.95,8),M);q.position.set(Math.cos(a)*.34,.44,Math.sin(a)*.34);q.rotation.set(Math.sin(a)*.22,0,-Math.cos(a)*.22);q.castShadow=true;G.add(q);}for(let i=0;i<9;i++){const a=i*.698,q=new T3.Mesh(new T3.DodecahedronGeometry(.10+.03*S(i,3),0),new T3.MeshStandardMaterial({color:col(0x6d675f),roughness:.95}));q.position.set(Math.cos(a)*.46,.05,Math.sin(a)*.46);q.castShadow=q.receiveShadow=true;G.add(q);}for(let i=0;i<4;i++){const q=new T3.Mesh(new T3.CylinderGeometry(.035,.04,.55,8),new T3.MeshStandardMaterial({color:col(0x3a2415),roughness:.95}));q.position.y=.10;q.rotation.set(Math.PI/2-.22,0,i*.8);q.castShadow=true;G.add(q);}G.traverse(x=>{x.frustumCulled=false;});return G;});g.position.set(...p);for(let k=0;k<7;k++){const u=(T*.35+k/7)%1;F.put(k%2?2:6,[p[0]+Math.sin(u*4+k)*.08,p[1]+.80+u*.9,p[2]],.24+u*.6,[.82,.82,.86],.22*(1-u)*ss(0,.15,u),{f:(k*11+T*14)%63,r:k});}return g;};
// 두 손으로 그릇을 듦
F.eat=(k,i,o)=>({f:(t,L,s)=>{const a=W(k);if(!a||!a.g.visible||!s.st[k])return;o=o||{};const q=k==='kr'?1.05:k==='mec'?1.0:1,y=(o.y||.60)+(o.up?.10*ss(o.up,o.up+.5,t)*(1-ss(o.up+1.1,o.up+1.6,t)):0),z=o.z||-.36;a.hand('L',{p:[-.115*q,y*q,z*q],e:[-1,-.4,.2],f:[.5,.1,-.9],t:[.55,.8,0],c:34});a.hand('R',{p:[.115*q,y*q,z*q],e:[1,-.4,.2],f:[-.5,.1,-.9],t:[-.55,.8,0],c:34});a.g.updateMatrixWorld(true);const l=a.pos('WristL'),r=a.pos('WristR'),f=fv((s.P[k]||{}).yaw||0);F.bowl(i,[(l.x+r.x)/2+f[0]*.09,(l.y+r.y)/2+.005,(l.z+r.z)/2+f[2]*.09],s.T+t,{s:o.s||1.05});}});
const CF=(p,z)=>({f:(t,L,s)=>{F.potf(p,s.T+t);X.fire([p[0],p[1]-.02,p[2]],z||.34,{sm:0,lamp:.55,lz:.1}).f(t,L,s);}});F.campf=CF;
/* ---------- 7-6 수색 ---------- */
F.scene('7s','C',{m:'night',cy:-70,cv:360,kr:'void',mus:'search',amb:'sky',t0:10,hand:.06,pre:1.0,post:1.1,side:1,noocc:1},$=>{
  const SH=(o)=>({f:(t,L,s)=>{const T=s.T+t;F.ship2([0,.25*Math.sin(T*.7),0],90,0,Math.sin(T*.8)*3,9);const a=Math.sin(T*.55)*16,b=[9+60*Math.cos(.9),-1.2,Math.sin(a*D)*60],p0=[6.4,-1.3,0],p1=[46,-58,Math.sin(a*D)*46];F.beam(p0,p1,3.4,[1.2,1.5,2.1],.10);F.beam(p0,p1,1.1,[2.2,2.6,3.4],.16);F.put(0,p0,2.4,[5,6,8],.8);F.put(0,p1,26,[1.3,1.6,2.2],.35);},ev:[[0,'ship',{t1:99}]]});
  $.s(5.6,{c:[[34,5,24],[25,3.4,21]],a:[[4,-2,0],[5,-3,0]],f:[40,36]},{x:[SH()]});
  $.at('nova',3.4,-1.82,-38,{y:-1.38,g:0,look:[16,-4,-14]});const ra={f:(t)=>{const k=ss(.1,.6,t);A.nova.hand('R',{p:[lerp(.25,.13,k),lerp(.9,1.44,k),lerp(-.05,-.06,k)],e:[1,-.5,.3],f:[-.2,.9,-.2],t:[-.3,.2,-.9],c:54});}};const WC=(f0,f1)=>({c:[[5.5,.42,-3.9],[5.3,.40,-3.7]],a:[[3.45,.16,-1.8],[3.45,.17,-1.8]],f:[f0,f1]});
  $.say('H01',WC(28,25),{pre:1.0,post:1.5,R:3,x:[SH(),ra],ev:[[.6,'beep',{g:.2}],[4.6,'glitch',{g:.25}]]});
  $.off('nova');$.s(4.0,{c:[[-26,3,-22],[-22,2.4,-22]],a:[[6,-3,0],[8,-4,0]],f:[42,39]},{x:[SH()],ev:[[.6,'glitch',{g:.2}],[2.2,'glitch',{g:.15}]]});
  $.at('nova',3.4,-1.82,-38,{y:-1.38,g:0,look:[16,-4,-14]});
  $.say('H02',WC(24,21),{pre:1.4,post:1.5,R:3,x:[SH()],b:(t,L,s)=>{s.st.nova.hd=[lerp(0,10,ss(.5,1.6,t)),0,0];}});
});
F.scene('7s2','T',{m:'night',kr:'void',mus:'search',amb:'temple',t0:60,hand:.05,pre:.9,post:1.0,side:1,xa:[{f:(t,L,s)=>{if(s.o.nomap)return;const T=s.T+t;F.holo2('map',[0,1.28,-1.9],0,.8+.05*Math.sin(T*27),T,{s:1.7,rx:-62});F.lamp([0,1.9,-1.9],[.42,.84,1],7,5);}}]},$=>{
  $.at('med',1.35,-3.0,Y(1.35,-3.0,0,-1.9),{g:0,look:[0,1.25,-1.9]}).at('bast',-.9,-3.6,Y(-.9,-3.6,0,-1.9),{g:0,look:[0,1.2,-1.9]}).at('nova',-1.9,-.8,Y(-1.9,-.8,0,-1.9),{g:0,look:[0,1.2,-1.9]}).at('mec',3.6,.4,Y(3.6,.4,0,-1.5),{g:0,a:'stand',free:1,look:[0,1.3,-1.9]});
  $.s(4.4,{c:[[3.9,2.3,2.7],[3.0,2.1,2.9]],a:[[0,1.25,-2.2],[0,1.25,-2.2]],f:[40,37]},{ev:[[.5,'blip',{n:3,g:.3}],[2.4,'glitch',{g:.3}]]});
  $.s(3.2,['mcu','med',{a:24}],{b:(t,L,s)=>{s.st.med.hd=[lerp(0,14,ss(.9,2.0,t)),lerp(0,7,ss(1.0,1.5,t))-lerp(0,7,ss(1.6,2.1,t)),0];},ev:[[.8,'glitch',{g:.3}]]});
  $.say('H03',['mcu','bast',{a:-22}],{pre:.9,post:.8,set:{bast:{look:'nova'}}});
  $.say('H04',['cu','nova',{a:20}],{pre:.8,post:1.1,set:{nova:{lks:[[0,[0,1.2,-1.9]],[.5,'bast']]}},x:[X.tear('nova',.3)]});
  $.s(4.6,['ms','mec',{a:-24,f:33}],{set:{nova:{lks:null,look:'mec'},mec:{lks:[[0,'nova'],[2.2,[14,13,30]]]}}});
  $.s(4.8,{c:[[1.6,2.4,-5.8],[1.3,2.5,-4.9]],a:[[2.4,2.3,4],[2.3,3.2,6]],f:[40,42]},{nomap:1,one:{med:{a:'none'},bast:{a:'none'},nova:{a:'none'},mec:{lks:null,look:[14,16,30],yaw:160}}});
});
/* ---------- 7-7 다시 세우는 도시 ---------- */
F.scene('7r','C',{m:'morning',st:2,kr:'void',mus:'rebuild',amb:'city',t0:4,hand:.07,pre:.6,post:.7,side:1},$=>{
  const slab=(i,p,r)=>{const g=F.prop('slb'+i,()=>{const G=new T3.Group(),m=F.city.M.rub,a=new T3.Mesh(F.uvBox(new T3.BoxGeometry(3.4,.46,2.3),1.6),m);a.castShadow=a.receiveShadow=true;G.add(a);for(let j=0;j<7;j++){const b=new T3.Mesh(new T3.CylinderGeometry(.02,.02,.8,5),F.city.M.dark);b.rotation.z=1.57;b.position.set(1.8*(j%2?1:-1),(S(j,2)-.5)*.25,(S(j,3)-.5)*1.9);b.rotation.y=S(j,4)-.5;G.add(b);}G.traverse(x=>{x.frustumCulled=false;});return G;});g.position.set(...p);g.rotation.set(...(r||[0,0,0]));return g;};
  const NF={nofx:1};
  $.at('c0',-3.9,-7.0,-90,{a:'clip',c:'Interact'}).at('c4',.4,-7.2,90,{a:'clip',c:'Interact'}).at('mec',-6.8,1.2,0,{g:0,free:1});
  $.s(3.4,{c:[[3.2,1.1,-2.6],[2.6,1.15,-3.0]],a:[[-1.7,.9,-7],[-1.7,.95,-7]],f:[42,39]},Object.assign({one:{mec:{a:'none'}},x:[{f:(t)=>slab(0,[-1.75,.42+.05*Math.sin(t*6),-7.1],[0,.1,.05*Math.sin(t*5)])}],ev:[[.6,'rock',{}]]},NF));
  $.at('mec',-1.75,-4.6,0,{g:0,a:'stand',free:1,look:[-1.7,1.2,-7]}).set('c0',{a:'idle',look:'mec'}).set('c4',{a:'idle',look:'mec'});
  $.s(3.2,['low','mec',{a:20,f:37}],Object.assign({one:{mec:{lks:[[0,'c0'],[.9,'c4'],[1.8,[-1.7,.5,-7]]]}},x:[{f:()=>slab(0,[-1.75,.30,-7.1],[0,.1,0])}]},NF));
  const up=(k)=>({f:(t,L,s)=>{const y=typeof k==='function'?k(t):k;const a=A.mec.pos('WristL'),b=A.mec.pos('WristR');slab(0,[(a.x+b.x)/2,(a.y+b.y)/2+.34,(a.z+b.z)/2],[0,.1,0]);}});
  $.at('mec',-1.75,-7.1,0,{g:0,free:1,k:[[0,'duck'],[.5,'duck'],[1.5,'lift2','io'],[9,'lift2']],look:null}).set('c0',{x:-4.6,z:-5.6,yaw:-60}).set('c4',{x:1.6,z:-5.4,yaw:50});
  $.s(3.4,{c:[[1.8,1.0,-2.4],[1.5,1.0,-2.9]],a:[[-1.7,1.9,-7],[-1.7,2.3,-7]],f:[46,43]},Object.assign({x:[up(0)],ev:[[.9,'rock',{}],[1.2,'metal',{g:.3}]]},NF));
  $.at('spec',5.6,1.8,Y(5.6,1.8,-1.7,-7),{g:0,look:'mec'}).set('mec',{k:[[0,'lift2'],[9,'lift2']]});
  $.say('H08',['mcu','spec',{a:-24}],Object.assign({pre:.35,post:.4,x:[up(0)]},NF));
  // 두 번째 것도
  const two={f:(t,L,s)=>{const k=ss(.5,1.4,t);A.mec.hand('L',{p:[-.42,1.78,-.10],e:[-1,-.2,.3],f:[0,1,-.35],t:[1,0,.2],c:8});A.mec.hand('R',{p:[lerp(.42,.44,k),lerp(.62,1.74,k),lerp(-.30,-.10,k)],e:[1,-.2,.3],f:[0,1,-.35],t:[-1,0,.2],c:8});A.mec.g.updateMatrixWorld(true);const a=A.mec.pos('WristL'),b=A.mec.pos('WristR');slab(0,[a.x-.5,a.y+.34,a.z],[0,.1,.03]);slab(1,[b.x+.6,b.y+.34+.5,b.z-.1],[0,-.2,-.04]);}};
  $.s(4.4,['ms','mec',{a:20,f:38,h:-.3}],Object.assign({set:{mec:{k:null,a:'stand',look:'spec'}},x:[two],ev:[[.6,'rock',{}],[1.1,'metal',{g:.3}]]},NF));
  $.say('H10',['mcu','spec',{a:22}],Object.assign({pre:.25,post:.7,x:[{f:(t,L,s)=>{two.f(9,L,s);}}]},NF));
  // 아이가 손을 흔듦
  $.off('spec','c0','c4').at('mec',-.6,-2.0,180,{g:0,a:'stand',free:1,k:null,look:'c1'}).at('c1',-.1,1.3,0,{a:'clip',c:'Wave',look:'mec'});
  const wv={f:(t)=>{const k=ss(1.1,1.8,t);A.mec.hand('R',{p:[lerp(.34,.46,k),lerp(.94,1.58,k),lerp(-.04,-.16,k)],e:[1,-.6,.3],f:[.15*Math.sin(t*7)*k,1,-.1],t:[-1,0,.1],c:lerp(50,8,k)});}};
  $.s(4.0,{c:[[3.6,1.3,-.9],[3.2,1.3,-.8]],a:[[-.3,1.35,-.5],[-.3,1.35,-.5]],f:[40,37]},Object.assign({x:[wv],ev:[[2.0,'chime',{g:.15}]]},NF));
  $.off('mec','c1');
  $.s(5.6,{c:[[-3.2,30,70],[-2.2,18,52]],a:[[0,8,-30],[0,7,-20]],f:[46,42]},{st:0,x:[X.traffic]});
});
/* ---------- 7-8 사원에서 ---------- */
const FP=[-.2,0,.4];
F.scene('7f','T',{m:'dusk',kr:'void',mus:'home',amb:'temple',t0:200,hand:.045,pre:1.1,post:1.2,side:1},$=>{
  const C0=CF(FP);const st=()=>$.at('spec',1.35,.9,Y(1.35,.9,FP[0],FP[2]),{g:0,a:'sitN',look:[FP[0],.7,FP[2]]}).at('med',1.15,-.75,Y(1.15,-.75,FP[0],FP[2]),{g:0,a:'sitN',look:[FP[0],.7,FP[2]]}).at('bast',-.4,-1.55,Y(-.4,-1.55,FP[0],FP[2]),{g:0,a:'sitN',look:[FP[0],.7,FP[2]]}).at('nova',-1.75,-.35,Y(-1.75,-.35,FP[0],FP[2]),{g:0,a:'sitN',look:[FP[0],.7,FP[2]]}).at('mec',2.9,2.9,Y(2.9,2.9,FP[0],FP[2]),{g:0,a:'stand',free:1,look:[FP[0],.7,FP[2]]});st();
  const ES=[-1.35,.10,1.25];const SEAT={f:(t,L,s)=>{if(s.o.nob)return;F.bowl(5,[ES[0],.03,ES[2]],s.T+t,{s:1.25});}},eats=()=>[F.eat('spec',0,{up:1.4}),F.eat('med',1,{up:2.4}),F.eat('bast',2),F.eat('nova',3)];
  $.s(6.8,{c:[[-7.6,3.0,6.6],[-5.2,1.9,4.4]],a:[[0,1.9,-3],[-.1,.95,-.3]],f:[42,37]},{nob:1,x:[C0].concat(eats())});
  // 빈자리에 한 그릇
  $.say('H14',{c:[[-.35,1.35,3.0],[-.45,1.2,2.75]],a:[[.25,.66,.8],[-.05,.58,.85]],f:[42,38]},{pre:1.3,post:1.0,nob:1,one:{spec:{look:[ES[0],.3,ES[2]]},bast:{a:'none'}},x:[C0,F.eat('med',1),F.eat('nova',3),{f:(t,L,s)=>{const k=ss(.4,1.5,t),a=A.spec;a.hand('R',{p:[lerp(.1,.20,k),lerp(.60,.42,k),lerp(-.36,-.66,k)],e:[1,-.3,.2],f:[-.1,-.1,-1],t:[-.5,.8,0],c:28});a.g.updateMatrixWorld(true);const w=a.pos('WristR');const q=[lerp(w.x-.05,ES[0],ss(1.5,2.2,t)),lerp(w.y+.0,.03,ss(1.5,2.2,t)),lerp(w.z+.05,ES[2],ss(1.5,2.2,t))];F.bowl(5,q,s.T+t,{s:1.2});}}],ev:[[2.2,'metal',{g:.06}]]});
  $.at('spec',1.35,.9,Y(1.35,.9,FP[0],FP[2]),{g:0,a:'sitN',look:[ES[0],.2,ES[2]]});
  $.s(4.2,{c:[[-.35,.55,2.7],[-.55,.48,2.35]],a:[[-1.35,.16,1.2],[-1.35,.14,1.2]],f:[32,27]},{x:[C0,SEAT],ap:5});
  $.say('H15',['cu','bast',{a:-22}],{pre:1.0,post:1.3,set:{bast:{look:[ES[0],.3,ES[2]]}},x:[C0,SEAT,F.eat('bast',2)]});
  $.s(3.6,['cu','nova',{a:22}],{set:{nova:{look:[ES[0],.2,ES[2]],lk:.6}},x:[C0,SEAT,F.eat('nova',3),X.tear('nova',1.0)]});
  // 노바 혼자, 그 자리에
  $.off('spec','med','bast').at('nova',.12,3.2,180,{y:1.14,a:'perch',g:0,look:[0,2.4,14]}).at('mec',5.2,6.0,180,{g:0,a:'stand',free:1,look:[0,3,30]});
  $.s(6.2,{c:[[.6,1.75,-5.0],[.6,1.9,-3.0]],a:[[.75,2.0,3.2],[.75,2.1,3.4]],f:[37,34]},{nob:1,x:[X.sitH('nova')],ev:[[0,'mus',{k:'promise2'}]]});
  $.say('G21',{c:[[.62,1.95,7.2],[.62,1.95,6.6]],a:[[.55,1.85,3.2],[.55,1.86,3.2]],f:[30,28]},{pre:1.4,post:1.0,x:[X.sitH('nova')]});
  $.say('G22',['cu','nova',{a:22}],{pre:.7,post:.7,set:{nova:{look:[1.2,1.6,3.6]}},x:[X.sitH('nova')]});
  $.at('spec',2.6,1.4,Y(2.6,1.4,.8,3.4),{g:0,look:[1.1,1.3,3.2]});
  const CAN=F.can={f:(t,L,s)=>{const g=F.prop('can',()=>{const G=new T3.Group(),m=new T3.MeshStandardMaterial({color:col(0xd8a21c),roughness:.35,metalness:.55}),d=new T3.MeshStandardMaterial({color:col(0x17181b),roughness:.5,metalness:.7}),c=(M,a,b,h,y,x,z)=>{const q=new T3.Mesh(new T3.CylinderGeometry(a,b,h,28),M);q.position.set(x||0,y,z||0);q.castShadow=true;G.add(q);};c(m,.15,.15,.40,.20);c(d,.153,.153,.10,.20);c(d,.155,.155,.016,.40);c(d,.155,.155,.016,.008);c(d,.035,.035,.06,.44,.07);const r=new T3.Mesh(new T3.TorusGeometry(.155,.012,8,40),new T3.MeshStandardMaterial({color:col(0xb3202a),roughness:.5}));r.rotation.x=Math.PI/2;r.position.y=.31;G.add(r);for(const s of[-1,1]){const b=new T3.Mesh(new T3.TorusGeometry(.045,.012,8,20),r.material);b.position.set(s*.045,.33,.16);b.rotation.y=s*.5;G.add(b);}G.traverse(x=>{x.frustumCulled=false;});return G;});const k=s.o.canK;let p=[1.22,1.14,3.25];if(k){const w=A.spec.pos('WristR');p=F.mix([w.x,w.y-.42,w.z],p,ss(k,k+.8,t));}g.position.set(...p);g.rotation.y=.4;}};
  $.say('G23',{c:[[1.15,2.1,6.7],[1.1,2.05,6.3]],a:[[.95,1.6,2.6],[.95,1.6,2.7]],f:[36,33]},{pre:1.9,post:.9,canK:.6,mv:{spec:{x:1.9,z:2.2,c:'Walk',t1:.9,end:Y(1.9,2.2,1.2,3.3)}},x:[X.sitH('nova'),CAN,{f:(t)=>{const k=ss(.2,1.0,t)*(1-ss(1.7,2.3,t));A.spec.hand('R',{p:[lerp(.25,.16,k),lerp(.9,1.42,k),lerp(-.05,-.58,k)],e:[1,-.3,.2],f:[0,-.2,-1],t:[-1,.1,0],c:60});}}],ev:[[1.4,'metal',{g:.16}]]});
  $.off('spec');
  $.say('G32',['mcu','nova',{a:-24}],{pre:1.1,post:.9,set:{nova:{look:[0,2.2,14]}},x:[X.sitH('nova'),CAN]});
  $.say('G33',['cu','nova',{a:20,f2:25}],{pre:.9,post:1.5,x:[X.sitH('nova'),CAN,X.tear('nova',.8)]});
  $.say('G24',['ms','mec',{a:20,f:34}],{pre:1.0,post:1.2,x:[CAN]});
  $.at('bast',-2.6,1.2,Y(-2.6,1.2,-.5,-6),{g:1,look:'nova'});
  $.say('G25',['mcu','bast',{a:24}],{pre:.9,post:1.1,x:[CAN]});
  $.off('bast');
  // 크게 부름
  $.at('nova',-.2,-2.4,0,{y:0,a:'idle',g:0,look:[0,9,-16]}).at('mec',5.2,6.0,0,{g:0,a:'stand',free:1,look:[0,9,-16]});
  $.s(3.6,{c:[[-3.8,1.3,-5.6],[-3.4,1.3,-5.3]],a:[[-.2,1.3,-2.4],[-.2,1.35,-2.4]],f:[38,35]},{nob:1,mv:{nova:{x:-.2,z:-3.2,c:'Walk',t1:1.5,end:0}},b:(t,L,s)=>{s.st.nova.hd=[lerp(8,-12,ss(1.8,2.8,t)),0,0];}});
  const cup={f:(t)=>{const k=ss(.0,.5,t);A.nova.hand('L',{p:[lerp(-.25,-.10,k),lerp(.9,1.42,k),lerp(-.05,-.20,k)],e:[-1,-.5,.3],f:[.25,.75,-.5],t:[.5,0,.8],c:20});A.nova.hand('R',{p:[lerp(.25,.10,k),lerp(.9,1.42,k),lerp(-.05,-.20,k)],e:[1,-.5,.3],f:[-.25,.75,-.5],t:[-.5,0,.8],c:20});}};
  $.say('G26',{c:[[.9,1.1,-5.7],[.7,1.1,-5.2]],a:[[-.2,1.5,-3.2],[-.2,1.55,-3.2]],f:[38,33]},{nob:1,pre:.7,post:2.2,x:[cup]});
  $.s(5.2,{c:[[-.2,2.0,1.6],[-.2,2.2,2.2]],a:[[-.2,2.0,-3.2],[-.2,4.4,-7]],f:[40,42]},{nob:1});
  $.say('G27',['cu','nova',{a:18,f2:24}],{nob:1,pre:1.4,post:2.2,set:{nova:{look:[0,7,-16]}},x:[X.tear('nova',0)]});
  const pin={f:(t)=>{const k=ss(.5,1.6,t);A.nova.hand('R',{p:[lerp(.25,.20,k),lerp(.9,1.86,k),lerp(-.05,-.22,k)],e:[1,-.4,.2],f:[0,1,-.15],t:[-1,0,.1],c:[88,88,88,6]});}};
  $.s(9.5,{c:[[-.6,1.5,-.6],[-.5,1.2,.6]],a:[[-.1,2.1,-3.4],[-.1,7.5,-9]],f:[40,46],e:'io'},{nob:1,x:[pin,{f:(t,L,s)=>{const k=ss(5.0,8.0,t);if(k<=0)return;const p=[6,64,-120],w=.75+.25*Math.sin(t*5);F.put(0,p,13*k*w,[4,1.4,12],.9);F.put(5,p,12*k*w,[14,9,24],1,{f:3,r:.3});F.put(0,p,3.2*k,[16,13,22],1);}}],ev:[[6.4,'chime',{g:.2}]]});
});
/* ---------- 7-9 칩 (끝 글자 뒤) ---------- */
F.scene('7p','T',{m:'night2',kr:'void',mus:null,amb:'temple',t0:30,hand:.03,pre:.5,post:.5,side:1},$=>{
  const P=[.4,.012,-1.2],TF=1.6,chipX=(f)=>({f:(t,L,s)=>{const u=f?t+9:t-TF;let p,r;if(u<0){const k=sat(t/TF);p=[P[0]-1.6*(1-k),P[1]+16*(1-k)*(1-k)+2*(1-k),P[2]-2.4*(1-k)];r=[t*400,t*260];F.put(0,p,.8,[4,1.4,12],.7);}else{const b=Math.abs(Math.sin(Math.min(u,1.0)*Math.PI*1.5))*.22*Math.exp(-u*3.2)*(u<1?1:0);p=[P[0]+.10*(1-Math.exp(-u*3)),P[1]+b,P[2]+.12*(1-Math.exp(-u*3))];r=[u<1?(1-u)*200:0,34];}
    const q=s.bk?s.bk(t):0;F.chip(p,q,{rx:r[0],ry:r[1],s:1.5});if(u>0&&u<3)for(let i=0;i<5;i++){const v=(u*.7+i/5)%1;F.put(i%2?2:6,[p[0],p[1]+.03+v*.28,p[2]],.05+v*.14,[.5,.5,.6],.24*(1-v)*Math.exp(-u*.5),{f:(i*9+t*12)%63,r:i});}},ev:f?[]:[[TF,'metal',{g:.35}],[TF+.34,'metal',{g:.16}],[TF+.62,'metal',{g:.07}],[TF-.9,'whistle',{d:.9,g:.3}]]});
  $.s(4.8,{c:[[1.15,.16,-.35],[1.02,.15,-.45]],a:[[.48,.05,-1.1],[.5,.04,-1.1]],f:[30,26]},{ap:6,x:[chipX(0)],b:(t,L,s)=>{s.bk=t=>0;}});
  const pulse=(T)=>t=>{let k=0;T.forEach(x=>{const u=t-x;if(u>0)k=Math.max(k,Math.exp(-u*3.4)*(1-Math.exp(-u*40)));});return k*1.5;};
  const B1=[1.6,3.0,4.4];$.s(5.6,{c:[[.92,.17,-.72],[.84,.15,-.80]],a:[[.5,.03,-1.08],[.5,.03,-1.08]],f:[26,21]},{ap:6,x:[chipX(1)],b:(t,L,s)=>{s.bk=pulse(B1);},ev:B1.map(x=>[x,'blip',{n:1,g:.25}])});
  $.say('G28',{c:[[.72,.13,-.86],[.66,.11,-.92]],a:[[.5,.02,-1.08],[.5,.02,-1.08]],f:[20,15]},{pre:1.1,post:1.9,vo:1,ap:6,x:[chipX(1),X.fade(3.9,4.0)],b:(t,L,s)=>{s.bk=t=>.35+1.2*F.lineEnv('G28',t-1.1)+.15*Math.sin(t*5);}});
});
})();
