/* 여러 부에서 같이 쓰는 도구 */
'use strict';
(function(){const H=F.hp,{lerp,ss,sat,S,N,E,A,act}=H,X=F.X,T3=THREE,D=Math.PI/180,add=F.vadd;
/* 소품: 한 번 만들고, 안 쓰는 그림에서는 숨김 */
F.props={};F.prop=(k,mk)=>{let g=F.props[k];if(!g){g=F.props[k]=mk();F.S.add(g);if(F.SET==='B')F.litAll&&F.litAll(g);}g.visible=true;return g;};
const rs=F.resetSet;F.resetSet=()=>{rs&&rs();for(const k in F.props)F.props[k].visible=false;if(F.holoM)F.holoM.visible=false;};
const col=h=>new T3.Color(h).convertSRGBToLinear();
const beamG=()=>{const G=new T3.Group(),m=new T3.MeshStandardMaterial({color:col(0x4a4038),roughness:.75,metalness:.55});const bx=(w,h,d,y)=>{const x=new T3.Mesh(new T3.BoxGeometry(w,h,d),m);x.position.y=y;x.castShadow=x.receiveShadow=true;x.frustumCulled=false;G.add(x);};bx(.42,.07,1,.19);bx(.42,.07,1,-.19);bx(.08,.36,1,0);return G;};
// 쇠기둥: 가운데 자리 p, 도는 각 [x,y,z], 길이
F.ibeam=(i,p,r,len)=>{const g=F.prop('beam'+i,beamG);g.position.set(...p);g.rotation.set(r[0]*D,r[1]*D,r[2]*D,'YXZ');g.scale.set(1,1,len||6);g.updateMatrixWorld(true);return g;};
// 기억 칩
F.chip=(p,k,o)=>{o=o||{};const g=F.prop('chip',()=>{const G=new T3.Group(),a=new T3.Mesh(new T3.BoxGeometry(.10,.014,.07),new T3.MeshStandardMaterial({color:col(0x1a2026),roughness:.35,metalness:.8})),b=new T3.Mesh(new T3.BoxGeometry(.046,.018,.032),new T3.MeshBasicMaterial({color:new T3.Color(1,1,1)}));G.add(a,b);for(let i=0;i<6;i++)for(const s of[-1,1]){const l=new T3.Mesh(new T3.BoxGeometry(.005,.004,.014),new T3.MeshStandardMaterial({color:col(0xd8b060),roughness:.3,metalness:1}));l.position.set(-.04+i*.016,0,s*.040);G.add(l);}G.userData.b=b;G.traverse(x=>{x.frustumCulled=false;x.castShadow=x.isMesh;});return G;});const c=o.c||[1.2,4.6,11];g.userData.b.material.color.setRGB(c[0]*k+.02,c[1]*k+.02,c[2]*k+.03);g.position.set(...p);g.rotation.set((o.rx||0)*D,(o.ry||0)*D,(o.rz||0)*D);g.scale.setScalar(o.s||1);g.updateMatrixWorld(true);F.put(0,p,.32*(o.s||1),c,.30*k);F.lamp([p[0],p[1]+.12,p[2]],[c[0]/c[2],c[1]/c[2],1],.9*k,1.6);return g;};
/* 둘이 길게 싸우는 장면을 여러 컷으로: 차례로 다른 동작, 다른 자리에서 찍기 */
const SETS=[[['jab','a'],['hook','b'],['slip','a']],[['clash','a'],['gut','b'],['upper','a']],[['slip','b'],['punch','a'],['jab','b']],[['catch','a'],['hook','a']],[['jab','b'],['jab','a'],['clash','b'],['punch','b']],[['gut','a'],['upper','a']],[['grab','b'],['hook','a']],[['slip','a'],['gut','a'],['punch','a']],[['clash','b'],['slip','a'],['hook','b']],[['jab','a'],['gut','a'],['clash','a'],['upper','b']],[['catch','b'],['upper','b']],[['punch','b'],['slip','a'],['punch','a']]];
const CAMS=[[4.4,-.6,1.25,1.45,36,{in:.7}],[-3.2,-2.0,1.75,1.55,37,{in:.4}],[-3.6,-1.3,.62,1.55,42,{in:.5}],[3.1,1.4,1.5,1.62,34,{in:.45}],[5.4,.4,1.0,1.35,33,{in:.9}],[-4.6,1.1,2.6,1.25,36,{in:.4,up:-.9}],[2.7,-2.2,.5,1.7,44,{in:.2}],[-5.6,-.3,.8,1.5,30,{in:.6}],[3.6,2.2,2.3,1.35,38,{in:.5,up:-.6}],[-2.9,1.9,1.1,1.6,40,{in:.3}]];
F.duels=($,o)=>{const ka=o.a||'kr',kb=o.b||'mec';let p=(o.p||[0,0,0]).slice();const f=F.fv(o.yaw||0);for(let i=0;i<o.n;i++){const q=(o.sd||0)+i,st=(o.sets&&o.sets[i])||SETS[q%SETS.length],cm=CAMS[(q*3+(o.cs||0))%CAMS.length];const a=X.duel(st,{p,yaw:o.yaw||0,seed:(o.sd||0)*13+i*7,a:ka,b:kb});
    $.at(ka,p[0]-f[0]*.89,p[2]-f[2]*.89,o.yaw||0,Object.assign({y:p[1]},o.sa||{})).at(kb,p[0]+f[0]*.89,p[2]+f[2]*.89,(o.yaw||0)+180,Object.assign({y:p[1]},o.sb||{}));
    const slow=o.slow&&o.slow.includes(i);let op={x:[a].concat(o.x?o.x(i,a,p):[])},d=a.d;if(slow){const q0=a.ev.filter(e=>e[1]==='clash').pop()[0],w=.34,k=5;d=a.d+w*(k-1);op.tw=t=>t<q0-.06?t:t<q0-.06+w*k?q0-.06+(t-q0+.06)/k:t-w*(k-1);const fix=e=>e[0]<=q0-.06?e[0]:q0-.06+(Math.min(e[0],q0-.06+w)-(q0-.06))*k+Math.max(0,e[0]-(q0-.06+w));a.ev=a.ev.map(e=>[fix(e),e[1],e[2]]);a.sh=a.sh.map(e=>[fix(e),e[1],e[2]]);op.x=[a].concat(o.x?o.x(i,a,p):[]);op.ev=[[Math.max(0,q0-.1),'swish',{g:.25,p:-9}]];}
    $.s(d,F.dcam(cm[0]*(o.cd||1),cm[1],cm[2]+(o.ch||0),cm[3],cm[4],Object.assign({gy:p[1]},cm[5])),Object.assign(op,o.o||{}));
    const last=st[st.length-1],sg=last[1]==='a'?1:-1;p=[p[0]+f[0]*sg*.55+(o.dr?o.dr[0]:0),p[1],p[2]+f[2]*sg*.55+(o.dr?o.dr[1]:0)];}
  return p;};
/* 빛나는 손, 상처에서 떨어지는 불꽃, 눈물 */
X.tear=(k,t0)=>({f:(t,L,s)=>{const a=F.who(k);if(!a||t<t0||!s.st[k])return;const h=a.pos('Head');for(const sd of[-1,1]){const u=(t-t0)*.05;F.put(5,[h.x+sd*.032,h.y+.055-Math.min(.10,u),h.z],.010,[2.2,2.5,3.0],.9,{f:1});}}});
/* 앉은 사람 손을 무릎에 */
X.sitH=(ks,o)=>({f:(t,L,s)=>{o=o||{};ks.split(' ').forEach((k,i)=>{const a=F.who(k);if(!a||!s.st[k])return;const q=k==='kr'?1.12:1;const no=(o.no||{})[k]||'';if(!no.includes('L'))a.hand('L',{p:[-.24*q,.60*q,-.40*q],e:[-1,-.2,.2],f:[.25,-.35,-1],t:[1,.1,0],c:30});if(!no.includes('R'))a.hand('R',{p:[.24*q,.58*q,-.38*q],e:[1,-.2,.2],f:[-.25,-.35,-1],t:[-1,.1,0],c:30});});}});
/* 흘러가는 구름 뭉치 */
F.puffs=(n,box,o)=>({f:(t,L,s)=>{o=o||{};const T=s.T+t,v=o.v||[0,0,0],c=o.c||[.92,.95,1.0],c0=o.at||[0,0,0];for(let i=0;i<n;i++){const q=[0,1,2].map(k=>{const b=box[k],x=(S(i,k+31+(o.seed||0))*b*2+T*v[k])%(b*2);return c0[k]+(x<0?x+b*2:x)-b;});const e=Math.min(1,...[0,2].map(k=>(1-Math.abs(q[k]-c0[k])/box[k])*5));F.put(i%2?2:6,q,(o.z||22)*(.6+.9*S(i,41)),c,(o.a||.30)*e*(.55+.45*S(i,42)),{f:Math.floor(S(i,43)*60),r:S(i,44)*6.28+T*.02});}}});
/* 글자: 부 제목, 장소 */
F.chap=(n,t)=>X.cap(n+'|'+t,.7,5.2,'chap');F.placeT=(a,b,t0,t1)=>X.cap(a+(b?'|'+b:''),t0==null?.5:t0,t1||3.9,'place');
})();
