'use strict';
/* ================= 정찰자 발리송 (butterfly knife) =================
   The model is the user's own Meshy knife, cut into its three real parts: the blade and two handles, each handle turning on its own pin.
   - assets/gun_bali.js       light copy (100k triangles): 디벗, phones, other players' hands, and until the original has arrived
   - assets/gun_bali_hd.js + _0/_1/_2.jpg   the original: all 1.96 million triangles and the untouched 4096 pictures, for the player's own hand on a PC
   Knife axes: blade tip -Z, spine +Y, flat side X. Handle A (upper) opens over the top, handle B (lower) under the bottom; 0 = open, PI = closed. */
const BALI={k:'gun_bali',piv:null,hd:null,hdState:0,mat:null};
const BA_OCT=(x,y,o,i)=>{let z=1-Math.abs(x)-Math.abs(y);if(z<0){const X=(1-Math.abs(y))*(x<0?-1:1),Y=(1-Math.abs(x))*(y<0?-1:1);x=X;y=Y;}const l=Math.hypot(x,y,z)||1;o[i]=x/l;o[i+1]=y/l;o[i+2]=z/l;};
function baliTex(src,srgb,cb){const t=new THREE.Texture();t.flipY=false;t.encoding=srgb?THREE.sRGBEncoding:THREE.LinearEncoding;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.anisotropy=8;t._shared=true;
  const im=new Image();im.onload=()=>{t.image=im;t.needsUpdate=true;if(cb)cb(t);};im.onerror=()=>{if(cb)cb(null);};im.src=src;t.image=im;return t;}
function baliMat(T){const m=new THREE.MeshStandardMaterial({map:T[0],metalnessMap:T[1],roughnessMap:T[1],normalMap:T[2],metalness:1,roughness:1});m.normalScale.set(1,-1);m._shared=true;return m;}
function baliScene(geos,mat,piv){const g=new THREE.Group();g.name='BAL';const names=['BAL_K','BAL_A','BAL_B'];
  geos.forEach((geo,i)=>{const m=new THREE.Mesh(geo,mat);m.name=names[i]+'M';m.frustumCulled=false;const h=new THREE.Group();h.name=names[i];if(i)h.position.fromArray(piv[i-1]);m.position.copy(h.position).negate();h.add(m);g.add(h);});return g;}
function baliDecode(json,b64){ // the light copy
  const u=b64bytes(b64),dv=new DataView(u.buffer,u.byteOffset,u.byteLength);let o=0;const geos=json.parts.map(p=>{const n=p.nv,P=new Float32Array(n*3),N=new Float32Array(n*3),U=new Float32Array(n*2),I=new Uint32Array(p.ni),[a,b]=p.bb;
    for(let i=0;i<n*3;i++,o+=2){const c=i%3;P[i]=a[c]+(b[c]-a[c])*dv.getUint16(o,true)/65535;}
    for(let i=0;i<n;i++,o+=4)BA_OCT(dv.getInt16(o,true)/32767,dv.getInt16(o+2,true)/32767,N,i*3);
    for(let i=0;i<n*2;i++,o+=2)U[i]=dv.getUint16(o,true)/65535;
    for(let i=0;i<p.ni;i++,o+=4)I[i]=dv.getUint32(o,true);
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('uv',new THREE.BufferAttribute(U,2));g.setIndex(new THREE.BufferAttribute(I,1));g._shared=true;return g;});
  if(json.tracks)baliTracks(json.tracks);if(json.snd)BALI.snd=json.snd;
  const T=json.tex.map((n,i)=>{const url=URL.createObjectURL(new Blob([u.subarray(o,o+n)],{type:'image/jpeg'}));o+=n;return new Promise(res=>{const t=baliTex(url,i===0,x=>{URL.revokeObjectURL(url);res(x||t);});});});
  return Promise.all(T).then(T=>{BALI.piv=json.piv;BALI.mat=baliMat(T);return baliScene(geos,BALI.mat,json.piv);});}

/* ---------- moves ----------
   Every move was worked out beforehand with a small physics model (weights of blade and handles, wrist flicks, stops that bounce a little) and is played back here.
   One frame: P(3) where the fingers pinch, camera space | Rh(4) hand | lift(3) knife away from the fingers | Rk(4) held handle | a,b joints | index,middle,ring,little,thumb open | s where along the handle it is held */
const BT_SC=[2e4,2e4,2e4,32767,32767,32767,32767,2e4,2e4,2e4,32767,32767,32767,32767,100,100,1e4,1e4,1e4,1e4,1e4,2e4],BT_N=22;
function baliTracks(L){BALI.tr={};for(const q of L){const u=b64bytes(q.d),v=new Int16Array(u.buffer,u.byteOffset,u.length>>1),n=q.n,D=new Float32Array(n*BT_N);for(let c=0;c<BT_N;c++)for(let i=0;i<n;i++)D[i*BT_N+c]=v[c*n+i]/BT_SC[c];BALI.tr[q.name]={n,hz:q.hz,T:q.T,hits:q.hits,D};}}
const _bq=new THREE.Quaternion(),_bq2=new THREE.Quaternion();
function baliS(){return {P:AV(),Rh:AQ(),L:AV(),Rk:AQ(),a:0,b:0,f:[0,0,0,0,0],s:.115};}
function baliAt(R,t,o){const x=Math.max(0,Math.min(R.n-1.001,t*R.hz)),i=Math.floor(x),k=x-i,D=R.D,p=i*BT_N,q=Math.min(R.n-1,i+1)*BT_N,L=c=>D[p+c]+(D[q+c]-D[p+c])*k;
  o.P.set(L(0),L(1),L(2));o.Rh.set(D[p+3],D[p+4],D[p+5],D[p+6]).slerp(_bq.set(D[q+3],D[q+4],D[q+5],D[q+6]),k);o.L.set(L(7),L(8),L(9));o.Rk.set(D[p+10],D[p+11],D[p+12],D[p+13]).slerp(_bq.set(D[q+10],D[q+11],D[q+12],D[q+13]),k);
  o.a=L(14);o.b=L(15);for(let c=0;c<5;c++)o.f[c]=L(16+c);o.s=L(21);return o;}
function baliMix(A,B,k,o){o.P.copy(A.P).lerp(B.P,k);o.Rh.copy(A.Rh).slerp(B.Rh,k);o.L.copy(A.L).lerp(B.L,k);o.Rk.copy(A.Rk).slerp(B.Rk,k);o.a=A.a+(B.a-A.a)*k;o.b=A.b+(B.b-A.b)*k;for(let c=0;c<5;c++)o.f[c]=A.f[c]+(B.f[c]-A.f[c])*k;o.s=A.s+(B.s-A.s)*k;return o;}
const bs=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
/* ---------- the hand ---------- */
// thumb in front, index and middle behind, one handle between them; [closed, let go] for every finger joint
const BF={i:[[42,45,25],[12,16,10]],m:[[46,46,25],[14,18,12]],r:[[64,64,42],[20,26,16]],p:[[74,72,50],[16,22,14]],tc:[[6,10,14],[-8,-4,0]],tf:[-28,16]};
const bmix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
const BHP=new THREE.Object3D();BHP.userData={type:'knife',scaleK:1,hands:{right:{pos:[0,0,0],fingers:[0,0,-1],thumb:[0,1,0],curl:[[],[],[],[]],thumbCurl:[],thumbFold:0}}};
const BQ0=[-.060,.016,-.110],BPAD=[-6.875,2.121,-10.165];
// where the pinch point sits in this agent's hand: every body has its own finger lengths, so it is measured once per hand
function baliPinch(){const H=vmA&&vmA.hR;if(!H)return BQ0;if(H._bq)return H._bq;try{const h=BHP.userData.hands.right;h.curl=[BF.i[0],BF.m[0],BF.r[0],BF.p[0]];h.thumbCurl=BF.tc[0];h.thumbFold=BF.tf[0];BHP.position.set(.05,-.1,-.4);BHP.quaternion.set(0,0,0,1);BHP.updateMatrixWorld(true);
    poseVMArms(BHP,{noClamp:true,raw:true,leftTarget:vmCam.localToWorld(AV(-.3,-.6,-.2))});const inv=H.wr.matrixWorld.clone().invert(),wp=H.wr.getWorldPosition(AV()),qi=BHP.getWorldQuaternion(AQ()).invert();
    const tip=f=>{const c=H.chains[f],a=c[c.length-2].getWorldPosition(AV()),b=c[c.length-1].getWorldPosition(AV());return b.clone().add(b.clone().sub(a).multiplyScalar(.9)).sub(wp).applyQuaternion(qi).multiplyScalar(100);};
    const t=tip('Thumb'),i=tip('Index'),m=t.clone().add(i).multiplyScalar(.5);H._pm=[m.x,m.y,m.z];
    const lim=(v,l)=>Math.max(-l,Math.min(l,v));H._bq=[BQ0[0]+lim((m.x-BPAD[0])/100,.05),BQ0[1]+lim((m.y-BPAD[1])/100,.04),BQ0[2]+lim((m.z-BPAD[2])/100,.05)];}catch(e){H._bq=BQ0;console.warn('bali hand',e);}return H._bq;}
/* ---------- cuts ---------- */
// [seconds, wrist x,y,z, finger direction x,y,z, thumb side x,y,z, how far the point leans forward in the fist (degrees)]
const BSW={
  // from high right down across to the left, then back up the other way
  l1:{T:.44,in:.035,out:.21,k:[[0,.20,-.05,-.31,-.45,.25,-.86,.40,.90,.05,0],[.055,.23,0,-.32,-.40,.32,-.86,.45,.88,.10,0],[.105,.15,-.030,-.42,-.62,-.05,-.78,.05,.97,-.20,6],[.150,.05,-.100,-.46,-.62,-.50,-.60,-.40,.78,-.50,10],[.200,-.03,-.180,-.42,-.50,-.72,-.45,-.72,.58,-.42,8],[.30,0,-.190,-.37,-.55,-.45,-.68,-.40,.82,-.40,2],[.44,.12,-.16,-.35,-.62,.05,-.78,.0,.98,-.05,0]]},
  l2:{T:.44,in:.035,out:.21,k:[[0,.05,-.155,-.34,-.62,-.35,-.68,-.55,.82,-.10,0],[.055,-.035,-.170,-.36,-.55,-.60,-.56,-.82,.55,-.05,4],[.105,.05,-.115,-.44,-.62,-.32,-.70,-.45,.86,-.25,8],[.150,.16,-.050,-.45,-.56,.06,-.82,.10,.98,-.15,8],[.200,.245,.005,-.38,-.36,.26,-.90,.55,.82,.0,2],[.30,.235,-.020,-.34,-.36,.22,-.91,.40,.91,.05,0],[.44,.18,-.10,-.34,-.45,.08,-.89,.05,.98,.10,0]]},
  // pulled back, turned point first in the fist, driven straight in
  h:{T:.62,in:.06,out:.24,k:[[0,.19,-.12,-.31,-.45,.05,-.88,.05,.99,-.10,10],[.12,.235,-.115,-.215,-.30,-.02,-.95,.12,.98,-.10,42],[.18,.225,-.110,-.220,-.32,-.05,-.94,.10,.98,-.10,48],[.235,.11,-.095,-.42,-.42,-.06,-.90,0,.99,-.08,52],[.275,.045,-.085,-.56,-.46,-.05,-.88,-.03,.99,-.06,54],[.34,.045,-.088,-.565,-.46,-.05,-.88,-.03,.99,-.06,54],[.44,.11,-.115,-.42,-.45,0,-.89,0,.99,-.10,30],[.62,.17,-.13,-.34,-.45,.08,-.89,.05,.98,.10,0]]}};
function bcat(K,t,o){let i=0;while(i<K.length-2&&t>K[i+1][0])i++;const a=K[Math.max(0,i-1)],b=K[i],c=K[i+1],d=K[Math.min(K.length-1,i+2)],h=c[0]-b[0],u=Math.max(0,Math.min(1,(t-b[0])/h)),u2=u*u,u3=u2*u;
  for(let j=1;j<11;j++){const m0=i>0?(c[j]-a[j])/(c[0]-a[0])*h:0,m1=i<K.length-2?(d[j]-b[j])/(d[0]-b[0])*h:0;o[j-1]=(2*u3-3*u2+1)*b[j]+(u3-2*u2+u)*m0+(-2*u3+3*u2)*c[j]+(u3-u2)*m1;}return o;}
/* ---------- player ---------- */
const baliOn=()=>!!(vmRGun&&vmRGun.userData.vis==='bali'&&BALI.tr);
const BALI_INSP=['A','B','C'],BALI_DRAW=['D1','D2'];
// inspect: each press starts the next trick; pressing again during a trick chains the next one onto its end
function baliInspect(e){const B=e._bl||(e._bl={m:0});if(B.R&&B.kind==='insp'&&!B.cut&&e.inspectT>0){B.next=1;return;}B.want=1;e.inspectT=9;}
function baliStart(B,name,kind,xf){const R=BALI.tr[name];if(!R)return;B.prev=xf&&B.S?baliCopy(B.S):null;B.xf=B.prev?0:1;B.xd=xf||.01;B.R=R;B.name=name;B.kind=kind;B.t=B.prev||kind==='draw'?0:-.11;B.h=0;B.cut=false;B.next=0;if(kind==='draw')B.m=1;}
function baliCopy(S){const o=baliS();baliMix(S,S,0,o);return o;}
function baliTick(e,dt){const B=e._bl||(e._bl={m:0,eq:null,ni:0,nd:0});if(B.ni==null){B.ni=0;B.nd=0;}
  if(B.eq!==e._kEq){B.eq=e._kEq;B.R=null;B.m=0;B.want=0;baliStart(B,BALI_DRAW[B.nd++%BALI_DRAW.length],'draw');}
  if(B.want){if(!B.R||B.cut){B.want=0;baliStart(B,BALI_INSP[B.ni++%BALI_INSP.length],'insp',B.m>.02?.16:0);}
    else if(B.kind!=='swing'&&B.t>B.R.T-.30){B.want=0;baliStart(B,BALI_INSP[B.ni++%BALI_INSP.length],'insp',.16);}}
  if(e.swingT>(B.psw||0)+.01){const w=e.swingHeavy?'h':(B.alt=!B.alt)?'l1':'l2';B.from=B.m>.05&&B.kind!=='swing'&&B.pose?B.pose:null;   // a trick that is cut short: the parts snap shut and the hand flows straight into the cut
    B.R=BSW[w];B.name=w;B.kind='swing';B.t=0;B.cut=false;B.want=0;B.next=0;B.prev=null;B.xf=1;B.m=.001;if(e.inspectT>0)e.inspectT=0;}
  B.psw=e.swingT;
  if(!B.R){B.m=0;return B;}
  if(B.kind==='swing'){B.t+=dt;const R=B.R;B.m=B.t<R.in?Math.max(.001,B.t/R.in):B.t>R.T-R.out?Math.max(0,1-(B.t-R.T+R.out)/R.out):1;if(B.t>=R.T){B.R=null;B.m=0;}return B;}
  const R=B.R;if((e.swingT>0&&B.kind!=='swing')||(B.kind==='insp'&&e.inspectT<=0&&!B.want))B.cut=true;
  if(B.kind==='insp'&&!B.cut)e.inspectT=Math.max(.05,R.T+.06-B.t+(B.next?1:0));
  B.t+=dt;B.xf=Math.min(1,B.xf+dt/B.xd);
  if(B.cut)B.m=Math.max(0,B.m-dt/.085);
  else{const OUT=.34,k=B.t-(R.T-.26);if(k>0&&B.next&&B.kind==='insp'){baliStart(B,BALI_INSP[B.ni++%BALI_INSP.length],'insp',.16);}
    else if(k>0)B.m=1-Math.min(1,k/OUT);else B.m=Math.min(1,B.m+dt/(B.kind==='draw'?.01:.20));}
  if(B.m<=0&&(B.cut||B.t>.2)){if(B.kind==='insp')e.inspectT=0;B.R=null;return B;}
  B.S=B.S||baliS();baliAt(B.R,B.t,B.S);if(B.prev&&B.xf<1){B.Q=B.Q||baliS();baliMix(B.prev,B.S,bs(B.xf),B.Q);baliMix(B.Q,B.Q,0,B.S);}
  if(B.kind==='insp'&&!B.cut)while(B.h<B.R.hits.length&&B.R.hits[B.h][0]<=B.t){baliClick(B.R.hits[B.h]);B.h++;}
  return B;}
// collection window: the knife does its tricks on its own, right where a hand would hold it
const _bsS=baliS();
function baliBlade(S,o){_bm.compose(_bv.copy(S.P).add(S.L).sub(AV(0,0,S.s).applyQuaternion(S.Rk)),S.Rk,_one);const a=-S.a*Math.PI/180;return o.copy(_bm).multiply(_bm2.compose(AV().fromArray(BALI.piv[0]),_bq2.setFromAxisAngle(AV(1,0,0),a),_one).invert());}
function baliShow(pv,dt){const g=pv.children[0];if(!g||!BALI.tr)return;const u=pv.userData,W=u._bs||(u._bs={t:-1.4,n:0,base:g.position.clone(),M0:null});W.t+=dt;const R=BALI.tr[BALI_INSP[W.n%3]];if(BALI.hd&&baliWantHD()&&!BALI.slow)baliUseHD(g,true);else if(BALI.hdState===0)baliLoadHD();
  if(W.t<0){baliJoints(g,0,0);g.position.copy(W.base);g.quaternion.set(0,0,0,1);W.M0=null;return;}
  baliAt(R,W.t,_bsS);const M=baliBlade(_bsS,new THREE.Matrix4());if(!W.M0)W.M0=M.clone().invert();baliJoints(g,_bsS.a,_bsS.b);const D=W.M0.clone().multiply(M),p=AV(),q=AQ(),s=AV();D.decompose(p,q,s);const pm=AV(0,0,-.055);p.addScaledVector(pm.clone().applyQuaternion(q).add(p).sub(pm),-.82);   // the pins stay near the middle of the window
  const out=bs((W.t-R.T+.3)/.3);g.position.copy(W.base).add(p.multiplyScalar(1-out));g.quaternion.copy(q).slerp(_bq.set(0,0,0,1),out);if(W.t>R.T){W.t=-1.6;W.n++;}}
const _bk=[];const _bW0=AV(),_bR0=AQ(),_bv=AV(),_bm=new THREE.Matrix4(),_bm2=new THREE.Matrix4(),_one=new THREE.Vector3(1,1,1);
function baliHandQ(F,T,o){const t=T.clone().addScaledVector(F,-T.dot(F)).normalize(),z=F.clone().negate(),x=t.clone().cross(z);return o.setFromRotationMatrix(_bm.makeBasis(x,t,z));}
function baliParts(g){const u=g.userData;if(!u._bp)u._bp={A:g.getObjectByName('BAL_A'),B:g.getObjectByName('BAL_B')};return u._bp;}
function baliJoints(g,a,b){const p=baliParts(g);if(!p.A)return;p.A.rotation.x=-a*Math.PI/180;p.B.rotation.x=b*Math.PI/180;}
// runs right after the ordinary knife pose: bends hand, arm and knife from that pose toward the trick
function baliPose(e,dt,opt){const g=vmRGun,B=baliTick(e,dt),m=bs(B.m);baliFrame(g);if(!B.R||m<=0||!vmA||!vmA.hR){baliJoints(g,0,0);return;}
  const cut=B.kind==='swing',S=B.S,ud=g.userData.hands&&g.userData.hands.right;if(!ud){baliJoints(g,0,0);return;}
  vmRoot.updateMatrixWorld(true);
  // the ordinary pose, in camera space: wrist, hand axes, and the knife as the hand holds it
  const W0=vmRoot.worldToLocal(vmA.hR.wr.getWorldPosition(_bW0)),F=AV().fromArray(ud.fingers).normalize().applyQuaternion(g.quaternion),T=AV().fromArray(ud.thumb).applyQuaternion(g.quaternion),R0=baliHandQ(F,T,_bR0);
  const iR0=R0.clone().invert(),p0=g.position.clone().sub(W0).applyQuaternion(iR0),q0=iR0.multiply(g.quaternion);
  if(cut){const K=bcat(B.R.k,B.t,_bk);F.set(K[3],K[4],K[5]).normalize();T.set(K[6],K[7],K[8]);const R1=baliHandQ(F,T,AQ()),R=R0.clone().slerp(R1,m),W=W0.clone().lerp(_bv.set(K[0]+(e._sx||0)*.4,K[1]+(e._sy||0)*.3-(e._dip||0)*.5,K[2]),m);
    const ql=q0.clone().multiply(_bq.setFromAxisAngle(_bv.set(1,0,0),-K[9]*m*Math.PI/180)),c0=p0.clone().add(_bv.set(0,0,.035).applyQuaternion(q0)).sub(_bv.set(0,0,.035).applyQuaternion(ql));
    let ja=0,jb=0;if(B.from){const o=B.from,k=1-bs(B.t/.075);if(k>0){W.lerp(o.W,k);R.slerp(o.R,k);c0.lerp(o.p,k);ql.slerp(o.q,k);ja=o.a*k;jb=o.b*k;}else B.from=null;}
    baliJoints(g,ja,jb);g.position.copy(c0).applyQuaternion(R).add(W);g.quaternion.copy(R).multiply(ql);g.updateMatrixWorld(true);
    const h=BHP.userData.hands.right;h.curl=[80,82,86,88];h.thumbCurl=[14,26,26];h.thumbFold=26;if(BHP.parent!==vmRoot)vmRoot.add(BHP);BHP.position.copy(W);BHP.quaternion.copy(R);BHP.updateMatrixWorld(true);
    const vr=VMF.r,vt=VMF.rt;VMF.r=[0,0,0,0];VMF.rt=0;poseVMArms(BHP,Object.assign({},opt,{noClamp:true,raw:true,clampFollow:null,follow:null}));VMF.r=vr;VMF.rt=vt;return;}
  // the trick pose
  const pq=baliPinch(),bob=(e.onGround?Math.min(1,e.aspd/6.6):0)*(typeof acc!=='undefined'&&acc&&S_bob()===false?.15:1),ph=e._ph||0;
  const P=S.P.clone();P.x+=(e._sx||0)*.6+Math.sin(ph)*.010*bob;P.y+=(e._sy||0)*.5-(e._dip||0)+(.005-Math.abs(Math.cos(ph))*.013)*bob+Math.sin(M.now*1.7)*.002;
  const R1=S.Rh,W1=P.clone().sub(_bv.set(pq[0],pq[1],pq[2]).applyQuaternion(R1));
  const pt=baliParts(g),a=S.a,b=S.b;baliJoints(g,a,b);
  const hp=P.clone().add(S.L).sub(_bv.set(0,0,S.s).applyQuaternion(S.Rk));_bm.compose(hp,S.Rk,_one).multiply(_bm2.compose(pt.A.position,pt.A.quaternion,_one).invert());
  const gp=AV(),gq=AQ(),gs=AV();_bm.decompose(gp,gq,gs);const iR1=R1.clone().invert(),p1=gp.sub(W1).applyQuaternion(iR1),q1=iR1.multiply(gq);
  // blend: the hand travels, and the knife turns inside it
  const R=R0.clone().slerp(R1,m),W=W0.clone().lerp(W1,m),q=q0.clone().slerp(q1,m),p=p0.clone().lerp(p1,m);
  if(m<1)baliJoints(g,a*(B.cut?m:1),b*(B.cut?m:1));B.pose={W,R,p,q,a,b};
  g.position.copy(p).applyQuaternion(R).add(W);g.quaternion.copy(R).multiply(q);g.updateMatrixWorld(true);
  const h=BHP.userData.hands.right,f=S.f,bc=(c,i)=>{const v=(ud.curl||[70,72,76,80])[i];const x=Array.isArray(v)?v:[v,v,v];return bmix(x,c,m);};
  h.curl=[bc(bmix(...BF.i,f[0]),0),bc(bmix(...BF.m,f[1]),1),bc(bmix(...BF.r,f[2]),2),bc(bmix(...BF.p,f[3]),3)];h.thumbCurl=bmix(ud.thumbCurl||[10,20,20],bmix(...BF.tc,f[4]),m);h.thumbFold=(ud.thumbFold||0)*(1-m)+(BF.tf[0]+(BF.tf[1]-BF.tf[0])*f[4])*m;
  if(BHP.parent!==vmRoot)vmRoot.add(BHP);BHP.position.copy(W);BHP.quaternion.copy(R);BHP.updateMatrixWorld(true);
  const vr=VMF.r,vt=VMF.rt;VMF.r=vr.map(v=>v*(1-m));VMF.rt=vt*(1-m);poseVMArms(BHP,Object.assign({},opt,{noClamp:true,raw:true,clampFollow:null,follow:null}));VMF.r=vr;VMF.rt=vt;}
const S_bob=()=>{try{return S().bob;}catch(_){return true;}};
/* ---------- clicks (layered from CC0 recordings: Kenney), timed to the moments the parts really hit ---------- */
const BSND={b:null,last:{}};
function baliSnd(){if(BSND.b||!AC||!BALI.snd)return;BSND.b={};for(const k in BALI.snd.d){const u=b64bytes(BALI.snd.d[k]),v=new Int16Array(u.buffer,u.byteOffset,u.length>>1),bf=AC.createBuffer(1,v.length,BALI.snd.sr),c=bf.getChannelData(0);for(let i=0;i<v.length;i++)c[i]=v[i]/32768;(BSND.b[k[0]]=BSND.b[k[0]]||[]).push(bf);}}
const BVOL={t:.30,c:.44,h:.40};
function baliClick(h){try{baliSnd();if(!BSND.b)return;const L=BSND.b[h[1]];if(!L)return;let i=Math.floor(Math.random()*L.length);if(i===BSND.last[h[1]])i=(i+1)%L.length;BSND.last[h[1]]=i;   // never the same recording twice in a row
  const s=AC.createBufferSource();s.buffer=L[i];s.playbackRate.value=.97+Math.random()*.07;const g=AC.createGain();g.gain.value=BVOL[h[1]]*(.35+.65*h[2]);s.connect(g);g.connect(outNode(.12));s.start();}catch(e){}}
/* ---------- the original model, nothing removed ----------
   All 1,959,228 triangles and the three untouched pictures. Loaded in the background for the player's own hand on a computer; unpacked in a worker so the game never stutters.
   디벗, touch screens and the low setting keep the light copy, and so does a computer that turns out to be clearly faster without the big one. */
const BWORK='onmessage='+(async ev=>{try{const {b64,parts}=ev.data,bin=atob(b64),u=new Uint8Array(bin.length);for(let i=0;i<u.length;i++)u[i]=bin.charCodeAt(i);let o=0;
  const inf=async n=>{const s=new Blob([u.subarray(o,o+n)]).stream().pipeThrough(new DecompressionStream('deflate'));o+=n;return new Uint8Array(await new Response(s).arrayBuffer());};
  const col=(a,nv,c,f)=>{const L=c*nv*2,H=L+nv;let p=0;for(let v=0;v<nv;v++){const z=a[L+v]|a[H+v]<<8;p=(p+(z&1?~(z>>>1):z>>>1))&65535;f(v,p);}};
  for(let k=0;k<parts.length;k++){const {nv,ni,bb,s}=parts[k],P=new Float32Array(nv*3),N=new Int16Array(nv*4),U=new Uint16Array(nv*2),I=new Uint32Array(ni),q=new Float32Array(nv*2);
    let a=await inf(s[0]);for(let c=0;c<3;c++){const m=bb[0][c],w=(bb[1][c]-bb[0][c])/65535;col(a,nv,c,(v,x)=>{P[v*3+c]=m+x*w;});}
    a=await inf(s[1]);for(let c=0;c<2;c++)col(a,nv,c,(v,x)=>{q[v*2+c]=(x<<16>>16)/1023;});
    for(let v=0;v<nv;v++){let x=q[v*2],y=q[v*2+1];const z=1-Math.abs(x)-Math.abs(y);if(z<0){const X=(1-Math.abs(y))*(x<0?-1:1),Y=(1-Math.abs(x))*(y<0?-1:1);x=X;y=Y;}const l=32767/(Math.hypot(x,y,z)||1);N[v*4]=x*l;N[v*4+1]=y*l;N[v*4+2]=z*l;}
    a=await inf(s[2]);for(let c=0;c<2;c++)col(a,nv,c,(v,x)=>{U[v*2+c]=x;});
    a=await inf(s[3]);let h=0;for(let j=0;j<ni;j++){const c=a[j]|a[ni+j]<<8|a[ni*2+j]<<16;I[j]=h-c;if(c===0)h++;}
    postMessage({k,P,N,U,I},[P.buffer,N.buffer,U.buffer,I.buffer]);}
  postMessage({done:1});}catch(e){postMessage({err:String(e&&e.message||e)});}}).toString();
const baliLite=()=>{try{return Date.now()-(+localStorage.getItem('rl_bali_lite')||0)<7*864e5;}catch(e){return false;}};   // asked again after a week
function baliWantHD(){if(typeof acc==='undefined'||!acc||typeof DecompressionStream==='undefined'||typeof Worker==='undefined')return false;const s=S();if(s.divot||s.quality==='low'||(typeof touchUI!=='undefined'&&touchUI)||BALI.slow||baliLite())return false;
  if(navigator.deviceMemory&&navigator.deviceMemory<8)return false;return renderer.capabilities.maxTextureSize>=4096;}
function baliLoadHD(){if(BALI.hdState||!BALI.mat||!baliWantHD())return;BALI.hdState=1;const fail=e=>{BALI.hdState=-1;console.warn('bali original',e);};
  loadScriptP(ASSET_BASE+'gun_bali_hd.js').then(()=>new Promise((res,rej)=>{const d=RLA.gun_bali_hd;if(!d)return rej('no data');delete RLA.gun_bali_hd;const url=URL.createObjectURL(new Blob([BWORK],{type:'text/javascript'})),w=new Worker(url),G=[];
    w.onmessage=ev=>{const m=ev.data;if(m.err){w.terminate();URL.revokeObjectURL(url);return rej(m.err);}if(m.done){w.terminate();URL.revokeObjectURL(url);return res(G);}
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(m.P,3));g.setAttribute('normal',new THREE.BufferAttribute(m.N,4,true));g.setAttribute('uv',new THREE.BufferAttribute(m.U,2,true));g.setIndex(new THREE.BufferAttribute(m.I,1));const [a,b]=d.json.parts[m.k].bb;g.boundingBox=new THREE.Box3(AV(...a),AV(...b));g.boundingSphere=g.boundingBox.getBoundingSphere(new THREE.Sphere());g._shared=true;G[m.k]=g;};
    w.onerror=e=>{w.terminate();rej(e.message||'worker');};w.postMessage({b64:d.b64,parts:d.json.parts});}))
  .then(G=>Promise.all([0,1,2].map(i=>fetch(ASSET_BASE+'gun_bali_hd_'+i+'.jpg').then(r=>{if(!r.ok)throw new Error('picture '+r.status);return r.blob();}).then(b=>createImageBitmap(b,{colorSpaceConversion:'none',premultiplyAlpha:'none'})).then(im=>{const t=new THREE.Texture(im);t.flipY=false;t.encoding=i?THREE.LinearEncoding:THREE.sRGBEncoding;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());t.needsUpdate=true;t._shared=true;return t;}))).then(T=>({G,T})))
  .then(async h=>{const next=()=>new Promise(r=>requestAnimationFrame(()=>r()));for(const t of h.T){await next();if(renderer.initTexture)renderer.initTexture(t);}BALI.hd=h;BALI.hdState=2;}).catch(fail);}
// puts the original into a built knife; step = one part per frame, so each part reaches the graphics card on its own frame
function baliUseHD(g,step){const u=g.userData;if(!BALI.hd||u._hd===3)return;const q=u._hd||0;for(let i=q;i<3;i++){const m=g.getObjectByName(['BAL_K','BAL_A','BAL_B'][i]+'M');if(!m)return;m.geometry=BALI.hd.G[i];if(i===0||!step){const M=m.material,T=BALI.hd.T;u._lt=u._lt||[];u._lt[i]=[M.map,M.metalnessMap,M.normalMap];M.map=T[0];M.metalnessMap=M.roughnessMap=T[1];M.normalMap=T[2];}
    else{const M=m.material,T=BALI.hd.T;M.map=T[0];M.metalnessMap=M.roughnessMap=T[1];M.normalMap=T[2];}u._hd=i+1;if(step)return;}}
function baliUseLight(g){const u=g.userData,P=PREP.gun_bali;if(!u._hd||!P)return;['BAL_K','BAL_A','BAL_B'].forEach(n=>{const m=g.getObjectByName(n+'M'),l=P.scene.getObjectByName(n+'M');if(!m||!l)return;m.geometry=l.geometry;const M=m.material,L=BALI.mat;M.map=L.map;M.metalnessMap=M.roughnessMap=L.metalnessMap;M.normalMap=L.normalMap;});u._hd=0;}
// once per knife-out: does this computer run clearly smoother with the light copy? then it keeps the light copy
const BFPS={s:0,n:0,t:0,last:0,phase:0,hd:0,tries:0};
function baliFps(g){const now=performance.now(),d=now-BFPS.last;BFPS.last=now;if(d>700||d<=0||!g.userData._hd&&BFPS.phase===0)return;BFPS.s+=d;BFPS.n++;BFPS.t+=d;if(BFPS.t<2200||BFPS.n<5)return;const avg=BFPS.s/BFPS.n;BFPS.s=BFPS.n=BFPS.t=0;
  if(BFPS.phase===0){if(avg>21&&BFPS.tries<2){BFPS.tries++;BFPS.hd=avg;BFPS.phase=1;baliUseLight(g);}}
  else{BFPS.phase=0;if(avg<BFPS.hd*.78){BALI.slow=1;try{localStorage.setItem('rl_bali_lite',String(Date.now()));}catch(e){}}else baliUseHD(g);}}
function baliFrame(g){const u=g.userData;if(!u.blade){u.blade=[[0,.004,-.212],[0,-.002,-.075]];u.pts=[[0,0,-.2,0,1,0]];}
  if(BALI.hdState===0)baliLoadHD();if(BALI.hd&&baliWantHD()&&BFPS.phase===0){if((g.userData._hd||0)<3)baliUseHD(g,true);}else if(g.userData._hd&&!baliWantHD())baliUseLight(g);if(BALI.hd)baliFps(g);}
// whoever has the balisong on gets it ready while still in the lobby: first the light copy, then the original behind it
setTimeout(function warm(){let on=false;try{on=!!(acc&&acc.equip&&acc.equip.knife==='hunter'&&ownsW('hunter','knife'));}catch(e){}
  if(on&&ASSETS.gltf.arms)loadAsset('gun_bali').then(()=>setTimeout(()=>{try{baliLoadHD();}catch(e){}},1200));else setTimeout(warm,2500);},2500);
