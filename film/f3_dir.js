/* DIRECTOR: a film written as short lines. Scenes hold people and where they stand; shots say who talks, who moves, where the camera is. Everything stays a pure function of time */
'use strict';
(function(){
const H=F.hp,{lerp,ss,rg,sat,E,N,S,D,A,act,FP,kj,mecEyes,burst,kickAt,fire,shootPose,clash,fill}=H,T3=THREE,K=F.key,add=F.vadd;
const X=F.X={};F.SC=[];F.LN=F.LN||{};
const W2A=F.W2A={n:'nova',b:'bast',s:'spec',d:'med',o:'kr',k:'kr',v:'kr','1':'kr',M:'mec',m:'mec',N:'mec',c:'cmd',e:'e0'};
const HT=F.HT={nova:1.58,spec:1.60,bast:1.60,med:1.60,cmd:1.62,kr:2.02,mec:2.14};const WD=F.WD={kr:1.25,mec:1.32};
const ht=k=>HT[k]||(k[0]==='r'?2.14:1.6),wd=k=>WD[k]||(k[0]==='r'?1.32:1);
const who=F.who=k=>A[k]&&!Array.isArray(A[k])?A[k]:k[0]==='e'?A.en&&A.en[+k.slice(1)]:k[0]==='r'?F.army&&F.army[+k.slice(1)]:k[0]==='c'?F.civ&&F.civ[+k.slice(1)]:null;
const sd=k=>{let n=0;for(const c of k)n=n*7+c.charCodeAt(0);return n%97;};
const LI=F.LI=id=>F.LN[id]||{w:'n',d:1.6,t:id};
const env=F.lineEnv=(id,u)=>{const q=LI(id);if(u<0||u>q.d+.06)return 0;if(!q.e)return Math.max(0,.45+.45*Math.sin(u*24)+.35*N(u*9,3))*ss(0,.08,u)*(1-ss(q.d-.1,q.d,u));const x=u*48,i=Math.floor(x);return lerp(q.e[i]||0,q.e[i+1]||0,x-i);};
const r24=x=>Math.round(x*24)/24,clone=o=>{const r={};for(const k in o)r[k]=Object.assign({},o[k]);return r;};
const yawTo=F.yawTo=(x,z,X1,Z1)=>Math.atan2(-(X1-x),-(Z1-z))/D,fv=y=>[-Math.sin(y*D),0,-Math.cos(y*D)],rv=y=>[Math.cos(y*D),0,-Math.sin(y*D)];F.fv=fv;F.rv=rv;
const angD=(a,b)=>{let d=(b-a)%360;if(d>180)d-=360;if(d<-180)d+=360;return d;};

/* ---------- scenes and shots ---------- */
F.scene=(id,set,o,fn)=>{const C={id,set,o:o||{},sh:[],st:{},t:0};F.SC.push(C);fn(mk(C));return C;};
const mk=C=>{const $={C};
  $.at=(k,x,z,yaw,o)=>{C.st[k]=Object.assign({x,z,y:0,yaw:yaw||0,a:'idle',g:1,lid:0},o||{});return $;};
  $.set=(k,o)=>{k.split(' ').forEach(q=>Object.assign(C.st[q],o));return $;};$.off=(...k)=>{k.forEach(q=>delete C.st[q]);return $;};
  $.face=(a,b)=>{const p=C.st[a],q=C.st[b];p.yaw=yawTo(p.x,p.z,q.x,q.z);return $;};
  $.s=(d,cam,o)=>{o=o||{};const s={id:C.id+'_'+String(C.sh.length+1).padStart(2,'0'),set:C.set,cam,o,C,L:[],ev:[],shk:[],fi:{},die:{},t:C.t,mv:o.mv||null};
    for(const k in o.set||{}){if(!C.st[k])$.at(k,0,0,0);Object.assign(C.st[k],o.set[k]);}
    let t=o.pre==null?(C.o.pre==null?.5:C.o.pre):o.pre;const ln=o.ln==null?[]:Array.isArray(o.ln)?o.ln:[o.ln];ln.forEach(q=>{const id=Array.isArray(q)?q[0]:q;if(Array.isArray(q)&&q[1]!=null)t=q[1];s.L.push([id,t]);t+=LI(id).d+(o.gap==null?.28:o.gap);});
    if(d==null)d=Math.max(1.1,t-(ln.length?(o.gap==null?.28:o.gap):0)+(o.post==null?(C.o.post==null?.7:C.o.post):o.post));s.d=Math.max(1/24,r24(d));
    s.st=clone(C.st);for(const k in o.one||{}){if(!s.st[k])s.st[k]={x:0,z:0,y:0,yaw:0,a:'idle',g:1};Object.assign(s.st[k],o.one[k]);}
    (o.x||[]).forEach(x=>{if(x.pre)x.pre(s);if(x.ev)s.ev.push(...x.ev);if(x.sh)s.shk.push(...x.sh);});if(o.ev)s.ev.push(...o.ev);if(o.sh)s.shk.push(...o.sh);
    for(const k in s.mv||{}){const m=s.mv[k],q=C.st[k];if(!q)continue;const P=[[q.x,q.z]].concat(m.p||[[m.x,m.z]]);m.P=P;m.L=[0];for(let i=1;i<P.length;i++)m.L.push(m.L[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));m.t0=m.t0||0;m.t1=m.t1||s.d;m.v=m.L[m.L.length-1]/(m.t1-m.t0);m.c=m.c||(m.v<1.9*wd(k)?'Walk':m.v<4.2*wd(k)?'Jog':'Sprint');const n=P.length;const e=P[n-1],b=P[n-2];m.ye=m.yaw!=null?m.yaw:yawTo(b[0],b[1],e[0],e[1]);if(!m.keep){q.x=e[0];q.z=e[1];q.yaw=m.end!=null?m.end:m.ye;}
      const nat={Walk:.98*1.33/2,Jog:3.6*.92/2,Sprint:4.97*.67/2}[m.c]*wd(k);s.ev.push([m.t0,'steps',{t1:Math.min(m.t1,s.d),dt:nat/Math.max(.1,m.v),k,big:wd(k)>1?1:0,run:m.c==='Walk'?0:1}]);}
    C.sh.push(s);C.t+=s.d;return $;};
  $.say=(ln,cam,o)=>$.s(null,cam,Object.assign({ln},o||{}));
  return $;};
F.rebuild=()=>{const SH=F.SH=[];let x=0;const put=(id,d,f,s)=>{SH.push({id,d,f,t:x,s});x+=d;};if(F.M3)F.SC.forEach(C=>{if(C.set===F.SET)C.sh.forEach(s=>put(s.id,s.d,(t,L)=>draw(s,t,L),s));});else{const q=(F.SET==='B'?F.scB:F.scT)||{};for(const id in q)put(id,q[id][0],q[id][1]);}
  for(const id in F.extra||{})put(id,F.extra[id][0],F.extra[id][1]);F.T=x;if(!SH.length)SH.push({id:'-',d:1,f:(t,L)=>{H.cam(L,[0,2,-8],[0,1,-16],40);},t:0});return SH.length;};
F.tl3=()=>F.SC.map(C=>({id:C.id,set:C.set,mus:C.o.mus||null,o:{amb:C.o.amb||null,rv:C.o.rv||null},sh:C.sh.map(s=>({id:s.id,d:s.d,L:s.L,ev:s.ev.filter(e=>e[0]<s.d)}))}));

/* ---------- where somebody is ---------- */
const place=F.place=(k,s,t)=>{const q=s.st[k],m=s.mv&&s.mv[k];if(!m)return {x:q.x,y:q.y||0,z:q.z,yaw:q.yaw,v:0,on:0,dist:0};const u=sat((t-m.t0)/(m.t1-m.t0)),l=m.L[m.L.length-1]*(m.e?E[m.e](u):u);let i=1;while(i<m.L.length-1&&l>m.L[i])i++;const f=m.L[i]>m.L[i-1]?(l-m.L[i-1])/(m.L[i]-m.L[i-1]):1,a=m.P[i-1],b=m.P[i];let y=m.yaw!=null?m.yaw:yawTo(a[0],a[1],b[0],b[1]);
  if(m.yaw==null&&i<m.P.length-1){const c=m.P[i+1],y2=yawTo(b[0],b[1],c[0],c[1]),r=Math.min(.5,(m.L[i]-m.L[i-1])*.5);y+=angD(y,y2)*.5*ss(r,0,m.L[i]-l);}if(m.yaw==null&&i>1){const c=m.P[i-2],y0=yawTo(c[0],c[1],a[0],a[1]),r=Math.min(.5,(m.L[i]-m.L[i-1])*.5);y-=angD(y0,y)*.5*ss(r,0,l-m.L[i-1]);}
  if(t<m.t0)y=q.yaw+angD(q.yaw,y)*ss(m.t0-.35,m.t0,t);if(t>m.t1&&m.end!=null)y=y+angD(y,m.end)*ss(m.t1-.05,m.t1+.4,t);return {x:lerp(a[0],b[0],f),y:(q.y||0)+(m.y1!=null?(m.y1-(q.y||0))*u:0),z:lerp(a[1],b[1],f),yaw:y,v:t>m.t0&&t<m.t1?m.v:0,on:ss(m.t0-.02,m.t0+.16,t)*(1-ss(m.t1-.14,m.t1+.05,t)),dist:l,c:m.c};};
const talk=(k,s,t)=>{let w=0,e=0;for(const [id,t0] of s.L){const q=LI(id);if(s.o.vo&&(s.o.vo===1||s.o.vo.includes(id)))continue;if(W2A[q.w]!==k&&!(s.o.by&&s.o.by[id]===k))continue;w=Math.max(w,ss(t0-.12,t0+.12,t)*(1-ss(t0+q.d-.05,t0+q.d+.35,t)));e=Math.max(e,env(id,t-t0));}return [w,e];};
const tgt=(L,s)=>{if(!L)return null;if(Array.isArray(L))return L;const b=who(L);if(!b||!s.st[L])return null;const h=b.pos('Head'),k=wd(L);return [h.x,h.y+.07*k,h.z];};
const lookAt=(q,s,t)=>{if(q.lks){let a=tgt(q.lks[0][1],s);for(let i=1;i<q.lks.length;i++){const b=tgt(q.lks[i][1],s);if(t>q.lks[i][0]&&b)a=a?F.mix(a,b,ss(q.lks[i][0],q.lks[i][0]+.35,t)):b;}return a;}return tgt(q.look,s);};
const aimAt=(a,k,to)=>{const h=a.pos('Head'),d=[to[0]-h.x,to[1]-h.y,to[2]-h.z];return [Math.atan2(-d[0],-d[2])/D,Math.atan2(d[1],Math.hypot(d[0],d[2]))/D];};
function body(k,s,t,T){const a=who(k),q=s.st[k];if(!a||q.a==='none'||s.skip&&s.skip[k])return;const P=place(k,s,t),sk=sd(k),g=q.g&&a.c.gun,kt=s.fi[k]?kickAt(t,s.fi[k]):0,[tw]=talk(k,s,t),dd=s.die[k];P.k=k;s.P[k]=P;let p=[P.x,P.y,P.z];
  if(a.c.gun&&!q.g)a.c.gun.visible=false;
  if(dd&&t>=dd.t){const u=t-dd.t,e=dd.v?1-Math.exp(-u*4.5):0;const C=ANIM.clips[dd.c||'Death'];a.show().pose({p:[p[0]+(dd.v?dd.v[0]*e:0),p[1]+(dd.v&&dd.v[1]?Math.max(0,dd.v[1]*u*3-4.9*u*u):0),p[2]+(dd.v?dd.v[2]*e:0)],yaw:dd.yaw==null?P.yaw:dd.yaw,clip:[[dd.c||'Death',Math.min(u*(dd.r||1.25),C.dur-.03),1]]});if(a.c.gun)a.c.gun.visible=false;s.dead[k]=1;return;}
  const aimT=q.aim?(Array.isArray(q.aim)?q.aim:tgt(q.aim,s)):null;
  if(P.on>0){const nat={Walk:.98,Jog:3.6,Sprint:4.97}[P.c]*wd(k);const cl=[[P.c,P.dist/nat+sk*.07,P.on],['Idle',T+sk*.3,1-P.on]];a.show().root(p,P.yaw);let gy=P.yaw,gp=0;if(aimT&&g){const r=Math.hypot(aimT[0]-p[0],aimT[2]-p[2]);gy=yawTo(p[0],p[2],aimT[0],aimT[2]);gp=Math.atan2(aimT[1]-(p[1]+1.45),r)/D;const dy=angD(P.yaw,gy);gy=P.yaw+Math.max(-75,Math.min(75,dy));}
    a.pose({p,yaw:P.yaw,clip:cl,sp:q.sp||[P.c==='Walk'?-3:-8,aimT?angD(P.yaw,gy)*.45:0,0],gun:g?{yaw:aimT?gy:P.yaw+lerp(14,0,P.on),pitch:aimT?gp+kt*1.4:0,low:aimT?0:P.c==='Walk'?.82:.88,kick:kt}:null});return;}
  const br=Math.sin(T*1.9+sk)*.5;
  if(q.k){const z=q.k.map(x=>x);act(a,t,z,p,P.yaw,{tilt:q.tilt});if(a.c.gun&&!q.g)a.c.gun.visible=false;return;}
  if((q.a==='aim'||q.a==='crouch')&&!a.c.gun){const y=aimT?yawTo(p[0],p[2],aimT[0],aimT[2]):P.yaw;act(a,0,[[0,'point'],[9,'point']],p,y,{tilt:[kt*3+br*.3,0,0]});return;}
  if(q.a==='aim'||q.a==='crouch'){let y=P.yaw,pi=0;if(aimT){y=yawTo(p[0],p[2],aimT[0],aimT[2]);pi=Math.atan2(aimT[1]-(p[1]+(q.a==='crouch'?1.1:1.5)),Math.hypot(aimT[0]-p[0],aimT[2]-p[2]))/D;}if(q.a==='crouch')shootPose(a,p,y,pi,kt,{h:q.h==null?-.16:q.h,t:T+sk,low:q.low||0});else a.show().pose({p,yaw:y,clip:[['Idle',T+sk*.3,1]],sp:[-5+kt*2,0,0],gun:g?{yaw:y+N(T*2,sk)*.6,pitch:pi+kt*1.2,low:q.low||0,kick:kt}:null});return;}
  if(q.a==='perch'){F.perch(a,[p[0],p[1]+br*.004,p[2]],P.yaw,{q:wd(k)>1?1.2:1,sp:q.sp||[4+br*.5,0,0]});return;}
  if(FP[q.a]||q.a.startsWith('m:')){act(a,0,[[0,q.a],[9,q.a]],[p[0],p[1]+br*.004,p[2]],P.yaw+br*.4,{tilt:q.tilt||[br*.35,0,0]});if(a.c.gun&&!q.g)a.c.gun.visible=false;return;}
  if(q.a==='clip'){a.show().pose({p,yaw:P.yaw,clip:[[q.c,(q.ct==null?T:t*(q.cr||1)+q.ct),1]],sp:q.sp,tilt:q.tilt});if(a.c.gun&&!q.g)a.c.gun.visible=false;return;}
  const ge=(!g&&!(k==='kr'||k==='mec'))?tw*.85:0,cl=ge>0?[['Talk',T+sk*.2,ge],['Idle',T+sk*.3,1-ge]]:[['Idle',T+sk*.3,1]];
  if(k==='kr'||k==='k1'||k==='mec'||k[0]==='r'){if(k==='kr'||k==='k1')act(a,0,[[0,'stand'],[9,'stand']],[p[0],p[1]+br*.004,p[2]],P.yaw,{tilt:[br*.4,0,0]});else a.show().pose({p,yaw:P.yaw,clip:[['Idle',T*.6+sk*.3,1]]});return;}
  a.show().pose({p,yaw:P.yaw,clip:cl,sp:q.sp,gun:g?{yaw:P.yaw+(q.gy==null?14:q.gy),pitch:q.gp==null?-6:q.gp,low:q.low==null?.95:q.low}:null});if(a.c.gun&&!q.g)a.c.gun.visible=false;}
function head(k,s,t,T){const a=who(k),q=s.st[k];if(!a||q.a==='none'||s.dead[k]||s.skip&&s.skip[k])return;const sk=sd(k),[w,e]=talk(k,s,t);const L=lookAt(q,s,t);if(L)a.look(L,q.lk==null?.85:q.lk,q.lm);const z=q.still?0:1;
  a.head([z*(-e*4.2+N(T*.7+sk,1)*1.5+w*2.2*N(T*2.6+sk,2))+(q.hd?q.hd[0]:0),z*(N(T*.5+sk,2)*2.4+w*2.6*N(T*1.7+sk,3))+(q.hd?q.hd[1]:0),z*(N(T*.4+sk,5)*1.2+w*2.0*N(T*1.3+sk,7))+(q.hd?q.hd[2]:0)]);
  if(a.fc){a.fc.o.value=sat(e*1.1)*(q.mo==null?1:q.mo)+(q.mouth||0);a.fc.b.value=Math.max(q.nb?0:F.blinkAt(T+sk*1.7,sk),q.lid||0);a.fc.w.value=0;}s.tk[k]=[w,e];}
/* ---------- what the robots look like ---------- */
F.forms=(s,t,T)=>{const a=A.kr,m=A.mec;if(a&&s.st.kr){const q=s.st.kr,f=q.form||s.C.o.kr||'silver',e=(s.tk.kr||[0,0])[1],J=a.c.robot.joint,u=a.dmg;u.k.value=q.dm||0;u.hot.value=q.hot==null?.3:q.hot;u.t.value=T;u.line.value=0;if(a.vd){a.vd.R.value=q.vR!=null?q.vR:f==='void'?3:0;a.vd.k.value=(q.pw==null?1:q.pw)*(.85+.5*e);a.vd.t.value=T;}
    a.c.mats.forEach(x=>{if(x!==J&&x._c0){x.color.copy(x._c0);if(f==='one')x.color.multiply(F._one||(F._one=new T3.Color(.95,.58,.34)));}});const pw=q.pw==null?1:q.pw;
    if(f==='gold'){u.scan.value=9;a.joint(0xffb52e,(1.7+1.6*e+.25*Math.sin(T*5))*pw);F.omega&&a.omega&&F.omega(a,{light:1,ring:q.ring==null?.9:q.ring});}else{u.scan.value=-1;if(F.omega&&a.omega)F.omega(a,{on:0});if(f==='one')a.joint(0xff9a3a,(1.3+1.7*e)*pw);else if(f!=='void')a.joint(0x3fa9ff,(1.6+2.0*e)*pw);}}
  if(m&&s.st.mec&&!(s.st.mec.a==='none'&&!(s.skip&&s.skip.mec))){const q=s.st.mec,f=q.form||s.C.o.mec||'one',e=(s.tk.mec||[0,0])[1],u=m.dmg,pw=q.pw==null?1:q.pw;u.k.value=q.dm||0;u.hot.value=.3;u.t.value=T;u.line.value=0;if(f==='beta'){u.scan.value=-1;u.acc.value.set(0,0,0);F.mec1&&F.mec1(m,false);mecEyes((.9+.5*e)*pw,T);}
    else{u.scan.value=9;const fr=q.free||0,g=(1+.12*Math.sin(T*4)+.5*e)*pw;u.acc.value.set(lerp(2.5,.9,fr)*g,lerp(.16,.42,fr)*g,.05*g);if(m.v1){F.mec1(m,1);m.v1.plates.forEach(x=>{if(!/^ua/.test(x.userData.part))x.visible=false;});}if(pw>0)mecEyes((1.2+.7*e)*pw,T,[14,lerp(.85,6.4,fr),lerp(.28,.9,fr)]);}}
  for(const k in s.st)if(k[0]==='r'&&who(k)){const u=who(k).dmg,pw=s.dead[k]?0:1;if(!u)continue;u.scan.value=9;u.k.value=0;u.acc.value.set(2.2*pw,.14*pw,.05*pw);u.eye.value.set(13*pw,.8*pw,.28*pw);}};

/* ---------- camera ---------- */
const occ=()=>{if(F.SET==='B')return BOXES;const o=F.cs&&F.cs.C.o;return o&&o.fort?F.occF||[]:o&&o.noocc?[]:F.occ||[];};
const hitBox=(a,b,o)=>{const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]];let t0=0,t1=1;const lo=[o.x0,o.y0||0,o.z0],hi=[o.x1,o.y1,o.z1];for(let i=0;i<3;i++){if(Math.abs(d[i])<1e-6){if(a[i]<lo[i]||a[i]>hi[i])return false;continue;}let p=(lo[i]-a[i])/d[i],q=(hi[i]-a[i])/d[i];if(p>q){const z=p;p=q;q=z;}t0=Math.max(t0,p);t1=Math.min(t1,q);if(t0>t1)return false;}return true;};
const near=(c,o,r)=>c[0]>o.x0-r&&c[0]<o.x1+r&&c[2]>o.z0-r&&c[2]<o.z1+r&&c[1]<o.y1+r&&c[1]>(o.y0||0)-r;
const clear=F.clear=(c,a,s,skip)=>{for(const o of occ()){if(!(o.y1>.05))continue;if(near(c,o,.28))return 0;const e=[a[0]+(c[0]-a[0])*.06,a[1]+(c[1]-a[1])*.06,a[2]+(c[2]-a[2])*.06];if(hitBox(c,e,o))return 0;}
  const dx=a[0]-c[0],dz=a[2]-c[2],l=Math.hypot(dx,dz);if(l>.01)for(const k in s.st){if(skip.includes(k)||s.st[k].a==='none')continue;const P=s.P[k]||place(k,s,0),w=k==='kr'||k==='mec'||k[0]==='r'?.55:.38,u=((P.x-c[0])*dx+(P.z-c[2])*dz)/(l*l);if(u<-.02||u>.93)continue;const e=Math.hypot(c[0]+dx*u-P.x,c[2]+dz*u-P.z),y=c[1]+(a[1]-c[1])*u;if(e<w&&y<(P.y||0)+ht(k)+.25&&y>(P.y||0))return 0;if(Math.hypot(P.x-c[0],P.z-c[2])<w+.15&&c[1]<(P.y||0)+ht(k)+.3)return 0;}return 1;};
const CT={cu:[.98,26,0,-.01,30],mcu:[1.5,29,-.12,-.04,32],ms:[2.45,31,-.30,-.10,34],mws:[4.0,33,-.55,-.25,32],ws:[6.6,36,-.75,-.1,32],low:[2.7,37,-.42,-1.15,24],lowc:[1.5,34,-.06,-.62,26],hi:[3.3,34,-.45,1.5,30],prof:[1.45,29,-.04,0,84],back:[2.6,35,-.05,.12,158],top:[4.5,38,-.6,4.2,20]};
const sideN=(s,f)=>{const o=s.o.side!=null?s.o.side:s.C.o.side!=null?s.C.o.side:1,ax=s.C.o.axis;let n;if(ax){const a=s.st[ax[0]],b=s.st[ax[1]];if(a&&b){const l=Math.hypot(b.x-a.x,b.z-a.z)||1;n=[(b.z-a.z)/l*o,0,-(b.x-a.x)/l*o];}}if(!n&&s.C.o.cd!=null){const c=fv(s.C.o.cd);n=c;}if(!n)return o;return (f[2]*n[0]-f[0]*n[2])*-1>=0?1:-1;};
// subject in the frame: type, person, options {a angle, d distance x, f lens, h height, mv move}
function shotCam(s,spec,t){const c=spec;let [ty,k,o]=c;o=o||{};if(ty==='ots'||ty==='2s'||ty==='grp')return pairCam(s,c,t);const q=CT[ty],P=Object.assign({},s.P[k]&&!o.fix?s.P[k]:place(k,s,o.fix?(o.fix===1?0:o.fix):t)),sc=ty==='cu'||ty==='mcu'||ty==='lowc'||ty==='prof'?lerp(1,wd(k),.9):wd(k);let hy=(P.y||0)+(o.hh!=null?o.hh:ht(k));const q0=s.st[k],lowP=q0&&!o.hh&&(q0.k||q0.a==='clip'&&!/Idle|Talk/.test(q0.c)||q0.a==='crouch'||q0.a==='perch'||(FP[q0.a]&&!/^(stand|guard|power|rigd|back|wake)$/.test(q0.a)));if(lowP||o.dyn){const b=who(k).pos('Head');P.x=b.x;P.z=b.z;hy=b.y+.08*wd(k);}const fy=o.yaw!=null?o.yaw:P.yaw,f=fv(fy),sg=o.s||sideN(s,f);
  const base=(ang,dm)=>{const y=(fy-ang*sg)*D,d=q[0]*(o.d||1)*dm*sc;return [P.x-Math.sin(y)*d,Math.max(.22,hy+q[3]*(ty==='low'||ty==='lowc'?sc:1)+(o.h||0)),P.z-Math.cos(y)*d];};const at=[P.x,hy+q[2]*sc*.85+(o.ah||0),P.z];const a0=o.a!=null?o.a:q[4];
  if(!s._cg)s._cg={};let g=s._cg[k+ty];if(!g){g=[a0,1];if(!o.free){let ok=0;const P0=s.P;for(const dm of[1,.84,.7,.56]){for(const a of[a0,a0*.55,a0*1.45,a0*.15,-a0*.5,-a0,a0*2,-a0*1.6]){const c=base(a,dm);if(clear(c,at,s,[k])){g=[a,dm];ok=1;break;}}if(ok)break;}}s._cg[k+ty]=g;}
  const C=base(g[0],g[1]);if(o.lead){const v=fv(P.yaw);at[0]+=v[0]*o.lead;at[2]+=v[2]*o.lead;}return {c:C,a:at,f:o.f||q[1],k,sub:[P.x,hy,P.z],r:q[0]*sc};}
function pairCam(s,c,t){let [ty,ks,o]=c;o=o||{};const L=ks.split(/[ ,>]+/),P=L.map(k=>place(k,s,o.fix?0:t));
  if(ty==='ots'){const [A0,B0]=P,ka=L[0],kb=L[1];let dx=B0.x-A0.x,dz=B0.z-A0.z;const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;const sg=o.s||sideN(s,[dx,0,dz]);const n=[-dz*sg,0,dx*sg],w=wd(ka),f=(o.d||1);const C=[A0.x-dx*.92*w*f-n[0]*-.46*w,(A0.y||0)+ht(ka)+.05*w+(o.h||0),A0.z-dz*.92*w*f-n[2]*-.46*w];const at=[B0.x+n[0]*.05,(B0.y||0)+ht(kb)-.10*wd(kb),B0.z+n[2]*.05];return {c:C,a:at,f:o.f||31,k:kb,sub:[B0.x,(B0.y||0)+ht(kb),B0.z],r:3};}
  let cx=0,cz=0,hy=0,y0=0;P.forEach((p,i)=>{cx+=p.x;cz+=p.z;hy=Math.max(hy,(p.y||0)+ht(L[i]));y0=Math.min(y0,p.y||0);});cx/=P.length;cz/=P.length;let sp=0;P.forEach(p=>P.forEach(q=>sp=Math.max(sp,Math.hypot(p.x-q.x,p.z-q.z))));
  let y;if(o.yaw!=null)y=o.yaw;else if(ty==='2s'&&P.length>1&&s.C.o.cd==null){const dx=P[1].x-P[0].x,dz=P[1].z-P[0].z,sg=o.s||(s.C.o.side!=null?s.C.o.side:1);y=Math.atan2(-dz*sg,dx*sg)/D+(o.a||0)+180;y=Math.atan2(-(dz*sg),-(-dx*sg))/D+(o.a||0);}else y=(s.C.o.cd||0)+(o.a||0);
  const d=Math.max(2.9,sp*1.22+1.9)*(o.d||1),fo=o.f||34;const mkc=(yy,dm)=>[cx-Math.sin(yy*D)*d*dm,y0+(o.hh!=null?o.hh:hy*.86)+(o.h||0),cz-Math.cos(yy*D)*d*dm],at=[cx,y0+hy*.66+(o.ah||0),cz];
  if(!s._cg)s._cg={};let g=s._cg[ty+ks];if(!g){g=[y,1];let ok=0;if(!o.free)for(const dm of[1,.85,.7,.58]){for(const a of[0,14,-14,28,-28,42,-42,60,-60]){if(clear(mkc(y+a,dm),at,s,L)){g=[y+a,dm];ok=1;break;}}if(ok)break;}s._cg[ty+ks]=g;}
  return {c:mkc(g[0],g[1]),a:at,f:fo,k:L[0],sub:[cx,hy,cz],r:d};}
const MVS={in:(q,e)=>{const d=F.vsub(q.a,q.c);q.c=add(q.c,d,.13*e);},out:(q,e)=>{const d=F.vsub(q.a,q.c);q.c=add(q.c,d,.13*(1-e));},l:(q,e)=>trk(q,-.16*(e-.5)),r:(q,e)=>trk(q,.16*(e-.5)),up:(q,e)=>{q.c=[q.c[0],q.c[1]+(e-.5)*.16*q.r,q.c[2]];},dn:(q,e)=>{q.c=[q.c[0],q.c[1]-(e-.5)*.16*q.r,q.c[2]];},orb:(q,e)=>orb(q,(e-.5)*16),orbr:(q,e)=>orb(q,(.5-e)*16),orbb:(q,e)=>orb(q,(e-.5)*46),fast:(q,e)=>{const d=F.vsub(q.a,q.c);q.c=add(q.c,d,.38*E.out3(e));},crane:(q,e)=>{q.c=[q.c[0],q.c[1]+e*.55*q.r,q.c[2]];},still:()=>{}};
const trk=(q,k)=>{const d=F.vsub(q.a,q.c),l=Math.hypot(d[0],d[2])||1,n=[-d[2]/l,0,d[0]/l],w=k*q.r;q.c=add(q.c,n,w);q.a=add(q.a,n,w*.55);},orb=(q,a)=>{const s=Math.sin(a*D),c=Math.cos(a*D),x=q.c[0]-q.a[0],z=q.c[2]-q.a[2];q.c=[q.a[0]+x*c+z*s,q.c[1],q.a[2]-x*s+z*c];};F.camOrb=orb;
function camera(s,t,L){const c=s.cam,o=s.o,e=E.io(sat(t/s.d)),el=sat(t/s.d);let q;if(typeof c==='function'){c(t,L,s);q={c:L.cam,a:L.at,f:L.fov,sub:L.at,r:6,cu:1};}
  else if(c&&!Array.isArray(c)){const ar=(v,d)=>v==null?d:Array.isArray(v[0])?v.length===2?F.mix(v[0],v[1],c.e?E[c.e](el):e):K(v.map((x,i)=>[i/(v.length-1),x]),el):v;const P=c.on?place(c.on,s,t):null;const cc=ar(c.c),aa=ar(c.a);q={c:P?[cc[0]+P.x,cc[1]+(P.y||0),cc[2]+P.z]:cc,a:P?[aa[0]+P.x,aa[1]+(P.y||0),aa[2]+P.z]:aa,f:Array.isArray(c.f)?lerp(c.f[0],c.f[1],e):c.f||35,sub:null,r:6};q.sub=q.a;if(c.to){const b=who(c.to),h=b.pos('Chest');q.a=F.mix(q.a,[h.x,h.y,h.z],c.tk==null?1:c.tk);q.sub=q.a;}}
  else{q=shotCam(s,c,t);const m=(c[2]&&c[2].mv)||o.mvc||'in';m.split(' ').forEach(x=>MVS[x]&&MVS[x](q,e));if(c[2]&&c[2].f2)q.f=lerp(q.f,c[2].f2,e);}
  L.cam=q.c;L.at=q.a;L.fov=q.f;let sh=o.hand==null?(s.C.o.hand==null?.09:s.C.o.hand):o.hand;for(const [T,am,k] of s.shk)if(t>=T)sh+=am*Math.exp(-(t-T)*(k||5));L.shake=(L.shake||0)+sh;
  if(o.ap!==0&&Array.isArray(c)){const ty=c[0],ap=o.ap||{cu:8,mcu:7,prof:8,ots:8,lowc:6,ms:4}[ty]||0;if(ap){L.fz=H.dist(L.cam,q.sub);L.ap=ap;L.mx=ty==='ms'?8:12;}}if(o.ap&&!Array.isArray(c)){L.fz=H.dist(L.cam,o.fz?(typeof o.fz==='string'?tgt(o.fz,s):o.fz):q.a);L.ap=o.ap;L.mx=12;}
  s.q=q;const R=o.R||Math.max(3.2,Math.min(26,(q.r||5)*1.5+2));L.shC=o.shC||[q.sub[0],0+(q.sub[1]>3?q.sub[1]-2:0),q.sub[2]];L.shR=R;if(o.L)Object.assign(L,typeof o.L==='function'?o.L(t,s):o.L);}

/* ---------- light ---------- */
F.moods={};
function light(s,t,L){const m=s.o.m||s.C.o.m||'std',f=F.moods[F.SET+':'+m]||F.moods[F.SET+':std'];const c=L.cam,a=s.q.sub,dx=c[0]-a[0],dz=c[2]-a[2],l=Math.hypot(dx,dz)||1,cd=[dx/l,0,dz/l],sg=(s.C.o.key||1);f&&f(s,t,L,cd,[-cd[2]*sg,0,cd[0]*sg]);}
const envB=p=>{const E0={B:[0,-20],A:[-30,-18],cage:[-34,-21.2],C:[29,-18],cmd:[0,3],hang:[0,33],hangW:[-22,31]};let b='B',d=1e9;for(const k in E0){const e=Math.hypot(E0[k][0]-p[0],E0[k][1]-p[2]);if(e<d&&F.envs[k]){d=e;b=k;}}return b;};
const LT=F.LTb=(cd,n,rim,fil,ru,fu)=>{const B=F.base;B.rD.value.set(-cd[0]*.85+n[0]*.55,ru==null?.5:ru,-cd[2]*.85+n[2]*.55);B.rC.value.set(...rim);B.fD.value.set(cd[0]*.8-n[0]*.55,fu==null?.35:fu,cd[2]*.8-n[2]*.55);B.fC.value.set(...fil);};
const mB=(o)=>(s,t,L,cd,n)=>{const B=F.base,k=typeof o.k==='function'?o.k(s.T+t):o.k;F.S.environment=F.envs[o.env||envB(s.q.sub)]||F.envs.B;B.k.value=k;B.tint.value.set(...(o.tint||[1,1,1]));B.env.value=o.e==null?1:o.e;F.sun.intensity=o.sun==null?2.2:o.sun;LT(cd,n,o.rim,o.fil,o.ru,o.fu);Object.assign(L,{ex:o.ex||1.25,dens:o.dens==null?.016:o.dens},o.L||{});if(o.f)o.f(s,t,L);};
Object.assign(F.moods,{
  'B:std':mB({k:1.45,rim:[2.2,2.4,2.9],fil:[.60,.58,.60],ex:1.36}),
  'B:dark':mB({k:.62,rim:[1.9,2.1,2.7],fil:[.40,.40,.45],sun:1.0,e:.75,ex:1.42}),
  'B:alarm':mB({k:x=>.80+.18*Math.sin(x*5.2),tint:[1.25,.66,.56],rim:[2.5,1.25,.95],fil:[.62,.50,.48],sun:1.5,e:.9,ex:1.38,f:(s,t,L)=>{const x=s.T+t,a=x*3.4,c=s.q.sub;F.lamp([c[0]+Math.cos(a)*4.5,3.6,c[2]+Math.sin(a)*4.5],[1,.13,.07],20,12);F.brkLamp&&F.brkLamp(x);}}),
  'B:red':mB({k:.34,rim:[2.4,.42,.28],fil:[.42,.16,.13],tint:[1.2,.45,.38],sun:.5,e:.5,ex:1.3}),
  'B:lab':mB({k:1.9,tint:[1.06,1.02,.95],rim:[2.2,2.1,1.9],fil:[.75,.72,.66],sun:2.6,ex:1.12,dens:.010,L:{satu:.82,con:1.0,vg:.22,gain:[1.02,1.0,.95],lift:[.012,.010,.006]}}),
  'B:labn':mB({k:.62,tint:[1.05,.95,.82],rim:[1.9,1.7,1.4],fil:[.42,.38,.34],sun:1.0,ex:1.25,dens:.012,L:{satu:.84,con:1.0,vg:.30}}),
  'B:void':mB({k:.30,tint:[.72,.55,1.35],rim:[1.3,.65,3.0],fil:[.24,.20,.36],sun:.4,e:.5,ex:1.3}),
  'B:fire':mB({k:(x)=>.40+.05*Math.sin(x*9)+.04*Math.sin(x*23),tint:[1.55,.74,.36],rim:[4.6,1.9,.62],fil:[1.0,.52,.30],sun:.3,e:.55,ex:1.5,dens:.05,L:{volAmb:[.22,.095,.035],satu:.96}})});
const mT=(pre,o)=>(s,t,L)=>{o=o||{};F.baseT(L,pre);if(o.f)o.f(s,t,L);Object.assign(L,o.L||{});fill(L,o.fk==null?(pre==='dusk'?5.5:3.4):o.fk,o.fc);H.wind&&!s.o.nowind&&F.air&&H.wind(s.T+t+40,o.w==null?.25:o.w);if(o.moon)F.putMoon(L,o.moon[0],null,1,{dir:o.moon[1]});};
Object.assign(F.moods,{'T:std':mT('dusk',{L:{ex:1.04}}),'T:dusk':mT('dusk',{L:{ex:1.04}}),'T:night':mT('night',{moon:[12,[-1.72,.42]]}),'T:night2':mT('night2',{moon:[12,[1.50,.26]]}),'T:desert':mT('desert',{w:0,fk:0})});

/* ---------- one picture ---------- */
const hideAll=()=>{(F.mis||[]).forEach(m=>m.visible=false);(F.gs||[]).forEach(g=>g.visible=false);(F.dr||[]).forEach(g=>g.visible=false);F.resetSet&&F.resetSet();};
// more flying machines: copies of the dropship and of the drone
F.craft=(i,p,yaw,pitch,roll,k)=>{F.gs=F.gs||[];let g=F.gs[i];if(!g){g=F.gs[i]=F.dship.clone();F.S.add(g);}g.visible=true;g.position.set(...p);g.scale.setScalar(k||9);g.quaternion.copy(F.eq([0,(yaw||0)+90,0])).multiply(F.eq([0,0,pitch||0])).multiply(F.eq([roll||0,0,0]));g.updateMatrixWorld(true);return g;};
F.dr1=(i,p,yaw,pitch,roll,sc)=>{F.dr=F.dr||[];let d=F.dr[i];if(!d){d=F.dr[i]=F.drone.clone();F.S.add(d);}d.visible=true;d.position.set(...p);d.scale.setScalar(sc||.62);d.quaternion.copy(F.eq([pitch||0,(yaw||0)+90,0]));if(roll)d.quaternion.multiply(q4().setFromAxisAngle(v3(1,0,0),roll*D));d.updateMatrixWorld(true);};
function draw(s,t,L){hideAll();const T=s.T0=(s.C.o.t0||0)+s.t+t;s.T=s.t+(s.C.o.t0||0);s.P={};s.dead={};s.tk={};F.cs=s;const tt=s.o.tw?s.o.tw(t):t,o=s.o;if(o.b)o.b(tt,L,s);
  for(const k in s.st)body(k,s,tt,T);for(const k in s.st)head(k,s,tt,T);
  F.forms(s,tt,T);camera(s,t,L);light(s,t,L);if(o.L)Object.assign(L,typeof o.L==='function'?o.L(t,s):o.L);
  (s.C.o.xa||[]).forEach(x=>x.f&&x.f(tt,L,s));(o.x||[]).forEach(x=>x.f&&x.f(x.rt?t:tt,L,s));if(o.f)o.f(tt,L,s);}
F.drawShot=draw;

/* ---------- things that happen ---------- */
const pt=(p,s)=>typeof p==='string'?tgt(p,s)||[0,1.2,0]:typeof p==='function'?p(s):p;
X.gun=(k,t0,n,r,to,o)=>{o=o||{};const T=Array.isArray(t0)?t0:burst(t0,n,r||11);return {pre:s=>{s.fi[k]=(s.fi[k]||[]).concat(T);if(s.st[k]&&!o.na){s.st[k].aim=s.st[k].aim||to;if(s.st[k].a==='idle')s.st[k].a='aim';}},f:(t,L,s)=>{const a=who(k);if(!a||s.dead[k]||!s.st[k])return;const q=pt(to,s);if(!a.c.gun){const w=a.pos('WristR'),m=[w.x,w.y,w.z],d=F.vnrm(F.vsub(q,m)),b=F.vadd(m,d,.28),cc=o.c||[14,1.6,.6];T.forEach((x,i)=>{const u=t-x;if(u<0||u>1.5)return;if(u<.09){F.put(5,b,1.0,cc,1-u/.09,{f:i,r:i*2.1});F.lamp(b,[1,.25,.12],18*(1-u/.09),8);}F.tracer(b,[q[0]+(S(i,3)-.5)*(o.sp||.5),q[1]-.35+(S(i,4)-.5)*(o.sp||.5),q[2]+(S(i,5)-.5)*(o.sp||.5)],u,o.v||70,{w:.05,l:2.2,c:cc});});return;}fire(a,t,T,[q[0],q[1]-(typeof to==='string'?.35:0),q[2]],o.seed||sd(k)*7+T[0]*10|0,{sp:o.sp==null?.5:o.sp,k:o.k,li:o.li,sh:o.sh});},ev:T.map(x=>[x,'gun',{k,w:o.w||0}])};};
// bullets that come from somebody out of the frame and strike near a point
X.vol=(from,to,t0,n,r,o)=>{o=o||{};const T=burst(t0,n,r||7),sp=o.sp==null?.9:o.sp,v=o.v||95;return {f:(t,L,s)=>{const a0=pt(from,s),b0=pt(to,s);T.forEach((x,i)=>{const u=t-x;if(u<0||u>2)return;const j=i+(o.seed||1)*31,a=[a0[0]+(S(j,1)-.5)*(o.fs||2.5),a0[1]+(S(j,2)-.3)*.5,a0[2]+(S(j,3)-.5)*(o.fs||2.5)],b=[b0[0]+(S(j,4)-.5)*sp*2,Math.max(.03,b0[1]+(S(j,5)-.5)*sp*1.6),b0[2]+(S(j,6)-.5)*sp*2];F.tracer(a,b,u,v,{w:.024,c:o.c||[12,3.6,1.5]});const d=u-F.vlen(F.vsub(b,a))/v;if(d>0)o.metal?F.sparks(b,j*7,F.vnrm(F.vsub(a,b)),d,{n:12,sp:6,life:.3,w:.012}):F.hit(b,o.n||[0,1,0],d,j*9,{k:.9});});},ev:T.map((x,i)=>[x+.12,o.metal?'ping':'impact',{i}]).concat(T.map(x=>[x,'gunfar',{}]))};};
X.die=(k,t,o)=>({pre:s=>{s.die[k]=Object.assign({t},o||{});},ev:[[t+.55,'fall',{k}]]});
X.boom=(p,t,z,o)=>{o=o||{};const sd0=o.seed||(Math.abs(p[0]*7+p[2]*3+t*11)|0)+3;return {f:u=>F.boom(p,u-t,z,sd0,o),sh:[[t,(o.sk==null?.5:o.sk)*Math.min(3,z)*.55,3.6]],ev:[[t,'boom',{z}]]};};
X.dust=(p,t,R,o)=>({f:u=>F.dustRing(p,u-t,R,(o&&o.seed)||17,o||{}),ev:o&&o.q?[]:[[t,'thud',{k:R}]],sh:[[t,(o&&o.sk==null?.25:o&&o.sk||.25),5]]});
X.hit=(p,n,t,o)=>({f:u=>F.hit(p,n,u-t,(o&&o.seed)||5,o||{}),ev:[[t,'impact',{}]]});
X.smoke=(p,z,o)=>{o=o||{};return {f:(t,L,s)=>{const T=s.T+t;const n=o.n||7;for(let j=0;j<n;j++){const T0=o.T||5.5,u=(T*(o.v||.8)+j/n*T0+S(j,(o.seed||3))*1.1)%T0,q=u/T0;F.put(j%2?2:6,[p[0]+Math.sin(u*.8+j)*.4*z+u*(o.wx==null?.3:o.wx)*z,p[1]+.3*z+u*1.1*z,p[2]-u*.2*z],(1.0+u*.8)*z,o.c||[.15,.13,.13],(o.a||.36)*Math.pow(1-q,1.2)*ss(0,.1,q),{f:(S(j,7)*50+T*9)%63,r:S(j,8)*6+T*.2});}}};};
X.fire=(p,z,o)=>{o=o||{};return {f:(t,L,s)=>{const T=s.T+t;for(let j=0;j<5;j++){const a=j/5*TAU+p[0],rr=j?.30*z:0,h=(j?1.15:1.75)*z*(.85+.3*S(j,3+p[0])),w=h*.62;F.put(j%2?14:15,[p[0]+Math.cos(a)*rr,p[1]+h*.46-.06,p[2]+Math.sin(a)*rr],w,[1,1,1],.95,{d:[.02,1,0],l:h,f:T*26+S(j,1+p[2])*64,z:j*.05});}F.glow([p[0],p[1]+.6*z,p[2]],2.6*z,[6,2.4,.6],.16);if(o.lamp)F.lamp([p[0],p[1]+1.1*z,p[2]+(o.lz||.6)],[1,.5,.18],(12+3*Math.sin(T*17+p[0]*3)+2.5*Math.sin(T*41))*o.lamp*z,13*z);if(o.sm!==0)X.smoke([p[0],p[1]+.8*z,p[2]],z*.8,{n:5,seed:p[0]}).f(t,L,s);}};};
X.spark=(k,bone,o)=>({f:(t,L,s)=>{const a=who(k);if(!a||!s.st[k])return;const p0=a.pos(bone||'Chest'),p=[p0.x,p0.y,p0.z],T=s.T+t,c=(o&&o.c)||.8,cc=(o&&o.col)||[6,10,16],s0=sd(k)+(bone||'').length*5;for(let n=Math.floor(T/c)-1;n<=Math.floor(T/c);n++){const tt=n*c+S(n,s0+7)*c*.6,u=T-tt;if(u<0||u>.5)continue;F.sparks(p,s0+n*13,[0,.5,0],u,{n:12,sp:2.4,life:.3,w:.010,c:cc});F.put(5,p,.34,cc,Math.max(0,1-u/.06),{f:n,r:n*2.1});}}});
X.fade=(t0,t1,o)=>({rt:1,f:(t,L)=>{const k=ss(t0,t1,t);L.fade=Math.max(L.fade||0,o&&o.in?1-k:k);L.fcol=(o&&o.c)||[0,0,0];}});
X.flash=(t0,k,r)=>({rt:1,f:(t,L)=>{if(t>=t0)L.flash=(L.flash||0)+k*Math.exp(-(t-t0)*(r||7));}});
X.cap=(txt,t0,t1,st)=>({ev:[[t0,'cap',{txt,t1,st:st||'place'}]]});
X.motes=(p,b,n,a)=>({f:(t,L,s)=>F.motes(p,b,s.T+t,n||60,7,a||.35)});
X.embers=(p,b,n)=>({f:(t,L,s)=>F.embers(p,b,s.T+t+9,n||40,23)});
// a robot in the air along a path [[t,[x,y,z],ease],...]; o.tilt forward lean, o.pose
X.fly=(k,keys,o)=>{o=o||{};return {pre:s=>{s.skip=Object.assign(s.skip||{},{[k]:1});if(!s.st[k])s.st[k]={x:0,z:0,y:0,yaw:0,a:'idle',g:1};},f:(t,L,s)=>{const a=who(k),p=K(keys,t),q=K(keys,t+.05),p0=K(keys,t-.05),v=F.vsub(q,p0),h=Math.hypot(v[0],v[2]),yw=o.yaw!=null?(Array.isArray(o.yaw)?K(o.yaw,t):o.yaw):h>.02?Math.atan2(-v[0],-v[2])/D:0;const sp=Math.hypot(...v)/.1;let pt=o.tilt!=null?(Array.isArray(o.tilt)?K(o.tilt,t):o.tilt):-Math.min(78,sp*5)*(h>.02?1:0);if(o.aim){const el=Math.atan2(v[1],h)/D;pt=-(90-el);}
    const ps=o.keys||[[0,o.pose||'superP'],[9,o.pose||'superP']];act(a,t,ps,p,yw,{tilt:[pt,0,o.roll?(Array.isArray(o.roll)?K(o.roll,t):o.roll):Math.sin(s.T*3+t*5)*2]});s.P[k]={x:p[0],y:p[1],z:p[2],yaw:yw};if(a.c.gun)a.c.gun.visible=false;const J=o.jet==null?1:o.jet;if(J){const c=o.jc||({gold:[13,8,2],void:[3.2,.5,11]}[s.st.kr&&s.st.kr.form||s.C.o.kr]||[1.6,5.4,13]);for(const f of['L','R']){const e=a.pos('Foot'+f),b=a.pos('LowerLeg'+f),d=F.vnrm([e.x-b.x,e.y-b.y,e.z-b.z]);F.jet([e.x,e.y,e.z],d,J,s.T+t,{l:1.2*(o.jl||1),w:.20,c:k==='mec'||k[0]==='r'?[12,3.2,1]:c});}}},ev:[[0,'jet',{t1:99,k}]]};};
// a gunfight written in one line: who fights whom, and how many pictures. Every picture takes the next idea from the list
F.skirm=($,o)=>{const C=$.C,H0=o.h,R0=o.f.slice(),T=(o.t||'aim pov run fall ots face').split(' ');let n=o.seed||1;const rnd=k=>S(n*13+k,7),pick=(L,k)=>L[Math.floor(rnd(k)*L.length)%L.length];const mt=!!o.metal;
  for(const ty of T){n++;const h=H0[n%H0.length],lv=R0.filter(k=>C.st[k]&&!C.st[k].out);if(!lv.length&&ty!=='run'&&ty!=='face')continue;const f=lv.length?pick(lv,1):null,sg=rnd(2)<.5?-1:1,hq=C.st[h],fq=f&&C.st[f];const back={};H0.forEach(k=>{back[k]=Object.assign({},C.st[k]);});
    const inc=(t,m,at)=>X.vol(f||o.src||[0,1.4,0],at||(s=>{const p=s.P[h]||hq;return [p.x+sg*.5,1.1,p.z];}),t,m,7,{metal:mt,sp:.9,fs:4,seed:n*3});const hv=(o.heavy||[]).includes(h);
    const out=k=>{C.st[k].out=1;delete C.st[k];const i=R0.indexOf(k);if(i>=0)R0.splice(i,1);};
    if(ty==='aim'){$.s(2.1+rnd(3)*.7,['ms',h,{a:(22+rnd(4)*16)*sg,s:sg,f:33,mv:rnd(5)<.5?'in':'l'}],{one:{[h]:{a:hq.a==='crouch'?'crouch':'aim',aim:f}},x:[X.gun(h,.25,hv?12:6+Math.floor(rnd(6)*4),hv?13:11,f,{}),X.gun(h,1.45,hv?8:5,hv?13:11,f,{}),inc(.1,7)]});}
    else if(ty==='pov'){const dx=hq.x-fq.x,dz=hq.z-fq.z,l=Math.hypot(dx,dz)||1,nx=-dz/l*sg,nz=dx/l*sg;$.s(2.0+rnd(3)*.5,{c:[[fq.x-dx/l*2.3+nx*1.1,1.75,fq.z-dz/l*2.3+nz*1.1],[fq.x-dx/l*2.0+nx*.9,1.65,fq.z-dz/l*2.0+nz*.9]],a:[fq.x+dx*.55,1.15,fq.z+dz*.55],f:38},{one:{[h]:{aim:f,a:hq.a==='crouch'?'crouch':'aim'},[f]:{aim:h,a:fq.a==='crouch'?'crouch':'aim'}},x:[X.gun(f,.1,6,9,h,{sp:1.6}),X.gun(h,.85,5,11,f,{}),X.die(f,1.12+rnd(8)*.1,{c:rnd(9)<.5?'Death':'Death2',v:[-dx/l*1.1,.2,-dz/l*1.1]})]});out(f);}
    else if(ty==='fall'){const dx=hq.x-fq.x,dz=hq.z-fq.z,l=Math.hypot(dx,dz)||1,nx=-dz/l*sg,nz=dx/l*sg;$.s(1.6+rnd(3)*.3,{c:[[fq.x+dx/l*1.9+nx*2.3,.5,fq.z+dz/l*1.9+nz*2.3],[fq.x+dx/l*1.8+nx*2.1,.6,fq.z+dz/l*1.8+nz*2.1]],a:[fq.x,1.15*(f[0]==='r'?1.25:1),fq.z],f:37},{one:{[f]:{aim:h,a:'aim'}},x:[X.gun(f,0,4,9,h,{sp:2}),X.vol(h,[fq.x,1.2,fq.z],.28,5,13,{metal:true,sp:.25,fs:.4,seed:n,c:[10,7,3]}),X.die(f,.5,{c:rnd(9)<.5?'Death':'Death2',v:[-dx/l*1.4,.3,-dz/l*1.4]})]});out(f);}
    else if(ty==='ots'){$.s(2.2+rnd(3)*.5,['ots',h+','+f,{s:sg,d:1.25,f:33}],{ap:3,one:{[h]:{aim:f,a:'aim'},[f]:{aim:h,a:'aim'}},x:[X.gun(h,.2,8,11,f,{}),X.gun(f,.1,5,8,h,{sp:1.8}),X.die(f,.95,{v:[(fq.x-hq.x)*.1,.2,(fq.z-hq.z)*.1]})]});out(f);}
    else if(ty==='run'){const P=(o.p||[])[Math.floor(rnd(1)*(o.p||[1]).length)]||[hq.x+sg*3,hq.z-1.5];$.s(1.9+rnd(3)*.5,{on:h,c:[[sg*3.4,.85+rnd(4)*.6,1.8],[sg*3.0,.95+rnd(4)*.6,1.2]],a:[[0,1.2,0],[0,1.2,0]],f:36},{mv:{[h]:{p:[P],c:'Sprint'}},x:[inc(.05,10,s=>{const p=s.P[h]||hq;return [p.x-sg*.8,.4,p.z+.6];})].concat(f?[X.gun(h,.5,4,11,f,{na:1})]:[])});}
    else if(ty==='face'){const lk=f||null;$.s(1.5+rnd(3)*.3,['mcu',h,{a:26*sg,s:sg}],{one:{[h]:{look:lk||hq.look,a:lk?'aim':hq.a,aim:lk}},x:(lk?[X.gun(h,.3,5,11,lk,{})]:[]).concat([inc(.1,5)])});}
  }return $;};
/* ---------- two machines fight: moves with their own timing. a strikes b (or b answers) ---------- */
const MV=F.MV={
  jab:{d:.62,c:.28,h:1.72,a:[[0,'guard'],[.14,'guard'],[.28,'jab','in3'],[.38,'jab'],[.62,'guard','io']],b:[[0,'guard'],[.27,'guard'],[.34,'hitB','out3'],[.62,'guard','io']],kb:.25,k:.7},
  punch:{d:1.12,c:.58,h:1.72,a:[[0,'guard'],[.14,'guard'],[.44,'wind','io'],[.58,'punch','in3'],[.80,'punch'],[1.12,'guard','io']],b:[[0,'guard'],[.56,'guard'],[.66,'hitB','out3'],[.90,'hitB'],[1.12,'guard','io']],kb:1.1,k:1.25},
  hook:{d:1.1,c:.56,h:1.80,a:[[0,'guard'],[.12,'guard'],[.42,'wind','io'],[.56,'hook','in3'],[.78,'hook'],[1.1,'guard','io']],b:[[0,'guard'],[.54,'guard'],[.64,'hitB','out3'],[.9,'hitB'],[1.1,'guard','io']],kb:.9,k:1.2},
  gut:{d:.95,c:.44,h:1.25,a:[[0,'guard'],[.10,'guard'],[.30,'duck','out'],[.44,'gut','in3'],[.64,'gut'],[.95,'guard','io']],b:[[0,'guard'],[.43,'guard'],[.52,'hitG','out3'],[.76,'hitG'],[.95,'guard','io']],kb:.7,k:1.15},
  upper:{d:1.35,c:.48,h:1.85,a:[[0,'guard'],[.14,'duck','io'],[.34,'duck'],[.48,'upper','in3'],[.86,'upper'],[1.35,'guard','io']],b:[[0,'guard'],[.47,'guard'],[.56,'hitB','out3'],[1.05,'hitB'],[1.35,'land','in']],kb:1.6,up:1.1,k:1.5},
  slip:{d:1.15,c:.74,h:1.25,a:[[0,'guard'],[.16,'guard'],[.34,'duck','out'],[.56,'duck'],[.74,'gut','in3'],[.9,'gut'],[1.15,'guard','io']],b:[[0,'guard'],[.06,'wind','io'],[.32,'wind'],[.44,'hook','in3'],[.68,'hook'],[.84,'hitG','out3'],[1.15,'guard','io']],kb:.7,k:1.1},
  catch:{d:1.5,c:.52,h:1.55,a:[[0,'guard'],[.12,'guard'],[.38,'wind','io'],[.52,'punch','in3'],[1.5,'punch']],b:[[0,'guard'],[.36,'guard'],[.50,'catch','in3'],[1.5,'catch']],kb:0,k:1.0,hold:1},
  clash:{d:1.3,c:.60,h:1.65,a:[[0,'guard'],[.14,'guard'],[.44,'wind','io'],[.60,'punch','in3'],[.82,'punch'],[1.3,'guard','io']],b:[[0,'guard'],[.14,'guard'],[.44,'wind','io'],[.60,'punch','in3'],[.82,'punch'],[1.3,'guard','io']],kb:.9,ka:.9,k:2.2,wave:1},
  grab:{d:1.5,c:.34,h:1.55,a:[[0,'guard'],[.16,'guard'],[.34,'grab','in3'],[.70,'grab'],[.98,'throw','io'],[1.5,'guard','io']],b:[[0,'guard'],[.32,'guard'],[.42,'hitG','out3'],[.72,'hitG'],[.92,'fall','io'],[1.5,'down','in']],kb:3.2,up:.8,t2:.80,k:.9},
  slam:{d:1.5,c:.86,h:1.45,a:[[0,'guard'],[.10,'guard'],[.34,'leap','out'],[.66,'leap'],[.86,'slam','in3'],[1.1,'slam'],[1.5,'guard','io']],b:[[0,'guard'],[.60,'guard'],[.80,'catch','io'],[.90,'down','out3'],[1.3,'down'],[1.5,'guard','io']],kb:.3,jump:1.5,k:1.9,wave:1}};
// list: [[move, 'a'|'b' who strikes, {o}], ...]; p = middle on the ground, yaw = heading from a to b
X.duel=(list,o)=>{o=o||{};const ka=o.a||'kr',kb=o.b||'mec',sep=o.sep||1.78;const Q=[];let t=o.t0||0,m=[(o.p||[0,0,0])[0],(o.p||[0,0,0])[1],(o.p||[0,0,0])[2]];let f=fv(o.yaw||0);list.forEach((q,i)=>{const M=MV[q[0]],st=q[1]||'a',z=q[2]||{};Q.push({M,st,t,m:m.slice(),n:q[0],z,i});const kb0=(z.kb==null?M.kb:z.kb)-(M.ka||0),sg=st==='a'?1:-1;m=add(m,f,sg*kb0*.5+sg*(M.kb-kb0)*0);t+=M.d*(z.r?1/z.r:1);});const TT=t;
  const pos=(t)=>{let q=Q[0];for(const x of Q)if(t>=x.t-1e-6)q=x;const r=q.z.r||1,u=(t-q.t)*r,M=q.M,kb0=q.z.kb==null?M.kb:q.z.kb;const e=u<(M.t2||M.c)?0:1-Math.exp(-(u-(M.t2||M.c))*5),sg=q.st==='a'?1:-1;const A0=add(q.m,f,-sep/2),B0=add(q.m,f,sep/2);let pa=A0,pb=B0;const nx=Q[q.i+1],mE=nx?nx.m:add(q.m,f,sg*kb0*.5),fin=ss(M.d*.62,M.d,u);
    const S0=q.st==='a'?A0:B0,V0=q.st==='a'?B0:A0,V1=add(V0,f,sg*kb0*e),S1=M.ka?add(S0,f,-sg*M.ka*e):S0;const SE=q.st==='a'?add(mE,f,-sep/2):add(mE,f,sep/2),VE=q.st==='a'?add(mE,f,sep/2):add(mE,f,-sep/2);let vs=F.mix(V1,VE,fin),ss_=F.mix(S1,SE,fin);if(M.up&&u>(M.t2||M.c)){const w=(u-(M.t2||M.c))/(M.d-(M.t2||M.c));vs=[vs[0],vs[1]+Math.sin(sat(w*1.25)*Math.PI)*M.up*(q.z.up||1),vs[2]];}if(M.jump){const w=rg(.18,M.c,u);ss_=[ss_[0],ss_[1]+Math.sin(w*Math.PI)*M.jump,ss_[2]];}
    const ak=M.a,bk=M.b;return q.st==='a'?{a:ss_,b:vs,ak,bk,u,q}:{a:vs,b:ss_,ak:bk,bk:ak,u,q};};
  const ev=[],sh=[];Q.forEach(q=>{const c=q.t+q.M.c/(q.z.r||1);ev.push([c,'clash',{k:q.M.k}]);sh.push([c,.34*q.M.k,7]);if(q.M.up||q.M.jump)ev.push([q.t+q.M.d*.93,'thud',{k:1.6}]);ev.push([Math.max(0,c-.16),'whoosh',{k:q.M.k}]);});
  return {d:TT,pre:s=>{s.skip=Object.assign(s.skip||{},{[ka]:1,[kb]:1});[ka,kb].forEach(k=>{if(!s.st[k])s.st[k]={x:0,z:0,y:0,yaw:0,a:'idle',g:0};});s.duel={pos,f,ka,kb,yaw:o.yaw||0};},f:(t,L,s)=>{},body:(t,s)=>{const z=pos(t);act(who(ka),z.u,z.ak,z.a,o.yaw||0,{});act(who(kb),z.u,z.bk,z.b,(o.yaw||0)+180,{});s.P[ka]={x:z.a[0],y:z.a[1],z:z.a[2],yaw:o.yaw||0};s.P[kb]={x:z.b[0],y:z.b[1],z:z.b[2],yaw:(o.yaw||0)+180};},
    fx:(t,s)=>{Q.forEach(q=>{const c=q.t+q.M.c/(q.z.r||1),u=t-c;if(u<0||u>1.4)return;const p=add(add(q.m,f,(q.st==='a'?1:-1)*.22),[0,1,0],q.M.h);clash(p,u,500+q.i*37+(o.seed||0),{k:q.M.k,dir:[f[0]*(q.st==='a'?.5:-.5),.35,f[2]*(q.st==='a'?.5:-.5)],c:o.c});if(q.M.wave){F.put(4,p,.5+u*13,o.wc||[6,4,2],.6*Math.max(0,1-u/.34),{f:.10});F.dustRing([q.m[0],q.m[1],q.m[2]],u,3.4,700+q.i,{n:20,T:1.6});}});},ev,sh};};
// camera beside the fight: at = where between them, n = metres to the side, b = metres back from a, h height
F.dcam=(n,b,h,ah,f,o)=>(t,L,s)=>{const D0=s.duel,z=D0.pos(o&&o.still?0:t),m=F.mix(z.a,z.b,(o&&o.k)==null?.5:o.k),v=D0.f,sd=[-v[2],0,v[0]];const e=E.io(sat(t/s.d)),w=(o&&o.in||0)*e;L.cam=[m[0]+sd[0]*(n-w*Math.sign(n))+v[0]*b,(o&&o.gy||0)+h+(o&&o.up||0)*e,m[2]+sd[2]*(n-w*Math.sign(n))+v[2]*b];{const gy=(o&&o.gy)||0;L.at=[m[0]+v[0]*((o&&o.la)||0),gy+(m[1]-gy)*.6+ah,m[2]+v[2]*((o&&o.la)||0)];}L.fov=f||35;};
// the duel needs its bodies before heads and lights
const body0=draw;F.drawShot=(s,t,L)=>body0(s,t,L);
const _rb=F.rebuild;F.rebuild=()=>{F.SC.forEach(C=>C.sh.forEach(s=>{if(s.hooked)return;s.hooked=1;const D0=(s.o.x||[]).filter(x=>x.body);if(D0.length){const b=s.o.b,f=s.o.f;s.o=Object.assign({},s.o,{b:(t,L,q)=>{if(b)b(t,L,q);D0.forEach(x=>x.body(t,q));},f:(t,L,q)=>{D0.forEach(x=>x.fx(t,q));if(f)f(t,L,q);}});}}));return _rb();};
})();
