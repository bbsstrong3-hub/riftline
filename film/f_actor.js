/* ACTORS: the game's own characters on strings. A pose is plain numbers, so it can be blended and drawn at any moment. Root space: facing -Z, left hand -X, metres. */
'use strict';
(function(){
const X=v3(1,0,0),Y=v3(0,1,0),Z=v3(0,0,1),D=Math.PI/180;F.D=D;
const eq=(r)=>{const q=q4();if(!r)return q;return q.setFromAxisAngle(Y,(r[1]||0)*D).multiply(q4().setFromAxisAngle(X,(r[0]||0)*D)).multiply(q4().setFromAxisAngle(Z,(r[2]||0)*D));};F.eq=eq; // [pitch up, yaw left, roll] in degrees
const SPINE=['Abdomen','Torso','Chest'];
F.setQ=(b,q)=>{b.parent.getWorldQuaternion(_q2);b.quaternion.copy(_q2.invert().multiply(q));b.updateMatrixWorld(true);};
F.actors={};
F.Actor=function(ag,o){o=o||{};const g=makeChar(ag,{}),c=g.userData.c;const kill=[];g.traverse(x=>{if(x.isMesh&&!x.isSkinnedMesh&&(x.geometry.type==='CylinderGeometry'||x.geometry===BLOB.geo))kill.push(x);});kill.forEach(x=>x.parent.remove(x));
  g.traverse(x=>{if(x.isMesh){x.castShadow=x.receiveShadow=true;x.frustumCulled=false;}});c.mats.forEach(m=>{m.envMapIntensity=o.env||1;m.side=T3.DoubleSide;if(m.metalness>.9&&!m.metalnessMap)m.metalness=.2;});
  const A={g,c,B:c.bones,ag,k:o.scale||1,rest:{},o};g.scale.setScalar(A.k);for(const n in c.bones)if(c.restLocal[n])c.bones[n].quaternion.copy(c.restLocal[n]);c.restPos={};for(const n in c.bones)c.restPos[n]=c.bones[n].position.clone();g.updateMatrixWorld(true);
  for(const n in c.bones){const b=c.bones[n];A.rest[n]={p:b.getWorldPosition(v3()).divideScalar(A.k),q:b.getWorldQuaternion(q4())};}
  if(o.gun)setCharGun(g,o.gun,o.skin||'default',4);if(c.gun)c.gun.traverse(x=>{if(x.isMesh){x.castShadow=x.receiveShadow=true;}});
  g.visible=false;F.S.add(g);Object.assign(A,P);A.Rq=q4();return A;};
const P={
  root(p,yaw,tilt){const g=this.g;g.position.set(p[0],p[1],p[2]);g.quaternion.setFromAxisAngle(Y,(yaw||0)*D);if(tilt)g.quaternion.multiply(eq(tilt));g.updateMatrixWorld(true);this.Rq=g.quaternion.clone();return this;},
  restAll(){const c=this.c;for(const n in c.restLocal){const b=c.bones[n];b.quaternion.copy(c.restLocal[n]);b.position.copy(c.restPos[n]);}c.hyb=0;return this;},
  // layers of the game's own moves: [[name, seconds, weight], ...]
  clip(L){this.restAll();const c=this.c;c.layers.length=0;L.forEach(([n,t,w])=>{const C=(c.A||ANIM).clips[n];if(C&&w>0)c.layers.push([n,F.clipMod(t,C.dur,n),w]);});applyLayers(c);this.g.updateMatrixWorld(true);return this;},
  w(p){return this.g.localToWorld(v3(p[0],p[1],p[2]));},dir(d){return v3(d[0],d[1],d[2]).applyQuaternion(this.Rq).normalize();},
  hips(p,r){const b=this.B.Body,R=this.rest.Body;const q=this.Rq.clone().multiply(eq(r));this.Hq=q;const wp=this.w([R.p.x+(p?p[0]:0),R.p.y+(p?p[1]:0),R.p.z+(p?p[2]:0)]);b.position.copy(b.parent.worldToLocal(wp));F.setQ(b,q.clone().multiply(R.q));return this;},
  bend(r,W){const q=this.Hq||this.Rq,ax=X.clone().applyQuaternion(q),ay=Y.clone().applyQuaternion(q),az=Z.clone().applyQuaternion(q);W=W||[.3,.35,.35];SPINE.forEach((n,i)=>{const b=this.B[n];if(!b)return;if(r[0])rotateBoneWorld(b,ax,r[0]*D*W[i]);if(r[1])rotateBoneWorld(b,ay,r[1]*D*W[i]);if(r[2])rotateBoneWorld(b,az,r[2]*D*W[i]);});return this;},
  chestQ(){return this.B.Chest.getWorldQuaternion(q4()).multiply(this.rest.Chest.q.clone().invert());},
  head(r){const q=this.chestQ(),ax=X.clone().applyQuaternion(q),ay=Y.clone().applyQuaternion(q),az=Z.clone().applyQuaternion(q);[['Neck',.4],['Head',.6]].forEach(([n,k])=>{const b=this.B[n];if(!b)return;if(r[1])rotateBoneWorld(b,ay,r[1]*D*k);if(r[0])rotateBoneWorld(b,ax,r[0]*D*k);if(r[2])rotateBoneWorld(b,az,r[2]*D*k);});return this;},
  look(T,k,mx){k=k==null?1:k;mx=mx||70;const h=this.B.Head.getWorldPosition(v3()),q=this.chestQ().invert();const d=v3(T[0],T[1],T[2]).sub(h).applyQuaternion(q);const y=Math.atan2(-d.x,-d.z)/D,p=Math.atan2(d.y,Math.hypot(d.x,d.z))/D;return this.head([Math.max(-45,Math.min(45,p))*k,Math.max(-mx,Math.min(mx,y))*k,0]);},
  // s: 'L' or 'R'; p: ankle in root space; r: foot turn; kn: which way the knee points
  foot(s,p,r,kn){const B=this.B,U1=B['UpperLeg'+s],L=B['LowerLeg'+s],Ft=B['Foot'+s];ik2(U1,L,Ft,this.w(p),this.dir(kn||[s==='L'?-.12:.12,0,-1]),1);F.setQ(Ft,this.Rq.clone().multiply(eq(r)).multiply(this.rest['Foot'+s].q));return this;},
  // h: {p: wrist in root space, e: elbow hint, f: fingers, t: thumb side, c: finger curl, wd: p is a world point}
  hand(s,h){const B=this.B,T=h.wd?v3(h.p[0],h.p[1],h.p[2]):this.w(h.p);if(B['Shoulder'+s])aimShoulder(B['Shoulder'+s],B['UpperArm'+s],T,h.sh==null?.25:h.sh);ik2(B['UpperArm'+s],B['LowerArm'+s],B['Wrist'+s],T,this.dir(h.e||[s==='L'?-1:1,-.6,.3]),1);const H=this.c['h'+s];
    if(h.f&&H){const cu=h.c==null?25:h.c;poseHand(H,this.g,{fingers:h.f,thumb:h.t||[s==='L'?1:-1,0,0],curl:Array.isArray(cu)?cu:[cu,cu,cu,cu],thumbCurl:h.tc||[10,20,20],thumbFold:h.tf||0});}else relaxHand(H);return this;},
  // the gun in both hands, looking along yaw/pitch (degrees, world), low 0..1 = carried low
  gun(o){const c=this.c,g=c.gun,B=this.B;if(!g)return this;g.visible=true;const ya=o.yaw*D,pi=(o.pitch||0)*D,cp=Math.cos(pi);const f=v3(-Math.sin(ya)*cp,Math.sin(pi),-Math.cos(ya)*cp),r=v3(Math.cos(ya),0,-Math.sin(ya)),u=v3().crossVectors(r,f).normalize();
    const type=c.wtype||'rifle',H=HOLD[type]||HOLD.rifle,LW=LOW[type]||LOW.rifle,lo=o.low||0,ki=o.kick||0,of=o.off||[0,0,0];const e=B.Head.getWorldPosition(v3()).addScaledVector(u,.07*this.k).addScaledVector(f,.06*this.k);
    const hx=F.lerp(H[0],LW[0],lo)+of[0],hy=F.lerp(H[1],LW[1],lo)+of[1],hz=F.lerp(H[2],LW[2],lo)+of[2]-ki*.05;const S=e.addScaledVector(r,hx*this.k).addScaledVector(u,hy*this.k).addScaledVector(f,hz*this.k);
    const q=q4().setFromRotationMatrix(new T3.Matrix4().makeBasis(r,u,f.clone().negate()));if(lo){q.premultiply(q4().setFromAxisAngle(r,-(LW[3]||.7)*lo));q.premultiply(q4().setFromAxisAngle(u,.35*lo));}if(ki)q.premultiply(q4().setFromAxisAngle(r,ki*.10));if(o.roll)q.premultiply(q4().setFromAxisAngle(f,o.roll*D));
    const sv=g.userData.sightV.clone().multiplyScalar(this.k).applyQuaternion(q),gp=S.sub(sv);c.hold.position.copy(this.g.worldToLocal(gp.clone()));c.hold.quaternion.copy(this.g.getWorldQuaternion(q4()).invert().multiply(q));c.hold.updateMatrixWorld(true);this.gq=q;
    const h=g.userData.hands,tg=hd=>g.localToWorld(AV().fromArray(hd.pos).multiplyScalar(g.userData.scaleK||1));
    if(h.right&&!o.noR){const T=tg(h.right);if(B.ShoulderR)aimShoulder(B.ShoulderR,B.UpperArmR,T,.25);ik2(B.UpperArmR,B.LowerArmR,B.WristR,T,u.clone().negate().addScaledVector(r,.9).addScaledVector(f,-.3),1);poseHand(c.hR,g,h.right);}
    if(h.left&&!o.noL){const T=tg(h.left);if(B.ShoulderL)aimShoulder(B.ShoulderL,B.UpperArmL,T,.2);ik2(B.UpperArmL,B.LowerArmL,B.WristL,T,u.clone().negate().addScaledVector(r,-.9).addScaledVector(f,-.2),1);poseHand(c.hL,g,h.left);}return this;},
  muzzle(){const g=this.c.gun;if(!g)return v3();g.updateMatrixWorld(true);const m=g.userData.muzzle||g.userData.muzzleV;return m?g.localToWorld(m.clone?m.clone():v3(m[0],m[1],m[2])):this.c.hold.getWorldPosition(v3()).add(v3(0,0,-.6).applyQuaternion(this.gq));},
  pos(n){return this.B[n].getWorldPosition(v3());},
  // everything at once from one table of numbers
  pose(s){this.root(s.p||[0,0,0],s.yaw||0,s.tilt);if(s.clip)this.clip(s.clip);else this.restAll();this.g.updateMatrixWorld(true);if(!s.clip||s.hip||s.hr)this.hips(s.hip,s.hr);if(s.sp)this.bend(s.sp);if(s.hd)this.head(s.hd);if(s.fL)this.foot('L',s.fL.p,s.fL.r,s.fL.k);if(s.fR)this.foot('R',s.fR.p,s.fR.r,s.fR.k);if(s.look)this.look(s.look,s.lookK,s.lookM);if(s.gun)this.gun(s.gun);if(s.hL)this.hand('L',s.hL);if(s.hR)this.hand('R',s.hR);return this;},
  show(v){this.g.visible=v!==false;return this;}
};
F.clipMod=(t,d,n)=>/^(Death|JumpLand|JumpStart|HitChest|HitHead|Roll)/.test(n)?Math.max(0,Math.min(d-.02,t)):((t%d)+d)%d;

/* ---------- the user's machines ---------- */
F.kit=async n=>{const j=await (await fetch('/kit/'+n+'.json')).json(),b=await (await fetch('/kit/'+n+'.bin')).arrayBuffer();const g=new T3.BufferGeometry(),v=j.nv;g.setAttribute('position',new T3.BufferAttribute(new Float32Array(b,0,v*3),3));g.setAttribute('normal',new T3.BufferAttribute(new Float32Array(b,v*12,v*3),3));g.setAttribute('uv',new T3.BufferAttribute(new Float32Array(b,v*24,v*2),2));g.setIndex(new T3.BufferAttribute(new Uint32Array(b,v*32,j.ni),1));return g;};
const kt=async(n,srgb)=>{const t=await F.tex('/kit/'+n+'.jpg',srgb);t.flipY=false;t.needsUpdate=true;return t;};
// painted lights in the picture become real light. kind: which colours count as lamps
F.kitMaps={};F.kitMat=async(n,glowExpr,o)=>{const [d,a,nn]=F.kitMaps[n]||(F.kitMaps[n]=await Promise.all([kt(n+'_0',true),kt(n+'_1'),kt(n+'_2')]));const m=new T3.MeshStandardMaterial(Object.assign({map:d,roughnessMap:a,metalnessMap:a,normalMap:nn,roughness:1,metalness:1,side:T3.DoubleSide,envMapIntensity:1.25},o||{}));m.normalScale.set(1,-1);m.userData.glow={value:1};m.userData.boost={value:1};
  m.onBeforeCompile=s=>{s.uniforms.uGl=m.userData.glow;s.uniforms.uBo=m.userData.boost;s.fragmentShader='uniform float uGl,uBo;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n{vec3 c=pow(max(diffuseColor.rgb,0.),vec3(1./2.2));float k='+glowExpr+';totalEmissiveRadiance+=diffuseColor.rgb*k*uGl;diffuseColor.rgb*=uBo;}');};m.customProgramCacheKey=()=>n+'glow';return m;};
F.initMachines=async()=>{const M=F.mat;
  M.ship=await F.kitMat('ship','smoothstep(.30,.62,c.b-c.r)*smoothstep(.45,.8,c.b)*9.+smoothstep(.45,.75,c.r-max(c.g,c.b))*1.2');
  M.shipH=await F.kitMat('ship','smoothstep(.10,.40,c.b-c.r)*smoothstep(.45,.8,c.b)*14.',{color:new T3.Color(.34,.44,.62)});
  M.drone=await F.kitMat('drone','smoothstep(.42,.72,c.b-c.r)*smoothstep(.6,.9,c.b)*7.+smoothstep(.88,.98,min(c.g,c.b))*step(c.r,.93)*5.');
  M.missile=await F.kitMat('missile','0.');M.missile.metalness=.3;
  const [sg,dg,mg]=await Promise.all([F.kit('ship'),F.kit('drone'),F.kit('missile')]);
  // nose points to -Z like every actor
  const turn=(g,sc)=>{g.rotateY(-Math.PI/2);g.scale(sc,sc,sc);return g;};F.geo={ship:turn(sg,12),drone:null,missile:turn(mg,1)};dg.rotateY(0);F.geo.drone=dg;
  const mk=(g,m)=>{const x=new T3.Group(),s=new T3.Mesh(g,m);s.castShadow=s.receiveShadow=true;s.frustumCulled=false;x.add(s);x.visible=false;F.S.add(x);x.userData.m=s;return x;};
  F.ship=mk(F.geo.ship,M.ship);F.mkDrone=()=>mk(F.geo.drone,M.drone);F.mkMissile=()=>mk(F.geo.missile,M.missile);
  F.kitParts={};await Promise.all(['k_head','k_chest','k_shL','k_shR','k_armL','k_armR','k_plate','k_plateR','k_deck','k_disc'].map(async n=>{F.kitParts[n]=await F.kit(n);}));};
/* KR2.0 in armour cut from his own carrier. Each line: part, bone, centre of the part (ship numbers), size, axes (which ship direction becomes the robot's right / up / front), where it sits (root space at rest) */
F.dress=function(A,list){const G=[];list.forEach(d=>{const g=F.kitParts[d.part].clone();g.translate(-d.c[0],-d.c[1],-d.c[2]);const ax=s=>{const v=v3();const k={x:0,y:1,z:2}[s[1]];v.setComponent(k,s[0]==='-'?-1:1);return v;};
    // rows: robot axis = dot with ship axis
    const r=ax(d.ax[0]),u=ax(d.ax[1]),f=ax(d.ax[2]);const m=new T3.Matrix4().set(r.x,r.y,r.z,0,u.x,u.y,u.z,0,-f.x,-f.y,-f.z,0,0,0,0,1);const det=m.determinant();g.applyMatrix4(m);const s=Array.isArray(d.s)?d.s:[d.s,d.s,d.s];g.scale(s[0]*(d.mir?-1:1),s[1],s[2]);if((det<0)!==(!!d.mir)){const I=g.index.array;for(let i=0;i<I.length;i+=3){const t=I[i];I[i]=I[i+1];I[i+1]=t;}}
    if(d.r)g.applyMatrix4(new T3.Matrix4().makeRotationFromQuaternion(eq(d.r)));g.computeVertexNormals();const me=new T3.Mesh(g,F.mat.ship);me.castShadow=me.receiveShadow=true;me.frustumCulled=false;me.position.set(d.p[0],d.p[1],d.p[2]).multiplyScalar(A.k);me.scale.setScalar(A.k);F.S.add(me);me.updateMatrixWorld(true);G.push([me,A.B[d.bone]]);});
  A.g.updateMatrixWorld(true);G.forEach(([m,b])=>b.attach(m));A.armor=G.map(x=>x[0]);return A;};
})();
