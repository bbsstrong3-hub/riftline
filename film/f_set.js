/* THE SET: 단풍 사원, rebuilt for the camera in the colours of the game's MAPLE map (white plaster, dark tiles, red wood, maples, stone) */
'use strict';
(function(){
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};F.rng=rng;
const col=h=>new T3.Color(h).convertSRGBToLinear();F.col=col;
const TL=new T3.TextureLoader();
const T=(p,srgb,rep)=>new Promise((ok,no)=>TL.load(p,t=>{t.wrapS=t.wrapT=T3.RepeatWrapping;t.anisotropy=4;t.encoding=srgb?T3.sRGBEncoding:T3.LinearEncoding;if(rep)t.repeat.set(rep[0],rep[1]);renderer.initTexture&&renderer.initTexture(t);ok(t);},null,()=>no(new Error(p))));F.tex=T;
const PBR=async(n,o)=>{o=o||{};const [d,nn,a]=await Promise.all([T('/src/'+n+'_d.jpg',true),T('/src/'+n+'_n.jpg'),T('/src/'+n+'_a.jpg')]);return Object.assign(new T3.MeshStandardMaterial({map:d,normalMap:nn,roughnessMap:a,metalnessMap:null,roughness:o.r==null?1:o.r,metalness:0,color:col(o.c==null?0xffffff:o.c)}),{});};
F.PBR=PBR;
const M=F.mat={};
// box / plane uv in metres
function uvBox(g,s){const p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv;for(let i=0;i<p.count;i++){const ax=Math.abs(n.getX(i)),ay=Math.abs(n.getY(i)),az=Math.abs(n.getZ(i));if(ay>=ax&&ay>=az)u.setXY(i,p.getX(i)/s,p.getZ(i)/s);else if(ax>az)u.setXY(i,p.getZ(i)/s,p.getY(i)/s);else u.setXY(i,p.getX(i)/s,p.getY(i)/s);}return g;}F.uvBox=uvBox;
const merge=L=>{let nv=0,ni=0;L.forEach(g=>{nv+=g.attributes.position.count;ni+=g.index?g.index.count:g.attributes.position.count;});const P=new Float32Array(nv*3),N=new Float32Array(nv*3),UV=new Float32Array(nv*2),I=new Uint32Array(ni);let a=0,b=0;
  L.forEach(g=>{const n=g.attributes.position.count;P.set(g.attributes.position.array,a*3);N.set(g.attributes.normal.array,a*3);if(g.attributes.uv)UV.set(g.attributes.uv.array,a*2);if(g.index)for(let i=0;i<g.index.count;i++)I[b++]=g.index.array[i]+a;else for(let i=0;i<n;i++)I[b++]=i+a;a+=n;});
  const o=new T3.BufferGeometry();o.setAttribute('position',new T3.BufferAttribute(P,3));o.setAttribute('normal',new T3.BufferAttribute(N,3));o.setAttribute('uv',new T3.BufferAttribute(UV,2));o.setIndex(new T3.BufferAttribute(I,1));return o;};F.merge=merge;
// a box with softened edges (edges catch the light)
F.rbox=(w,h,d,r,s)=>{const g=new T3.BoxGeometry(w,h,d,3,3,3),p=g.attributes.position,n=g.attributes.normal;r=Math.min(r,w/2,h/2,d/2);for(let i=0;i<p.count;i++){const q=[p.getX(i),p.getY(i),p.getZ(i)],H=[w/2,h/2,d/2];for(let k=0;k<3;k++){const sg=Math.sign(q[k]);q[k]=Math.abs(q[k])>H[k]-1e-5?q[k]:sg*(H[k]-r);}
    const c=q.map((x,k)=>Math.max(-H[k]+r,Math.min(H[k]-r,x)));const dv=v3(q[0]-c[0],q[1]-c[1],q[2]-c[2]);if(dv.lengthSq()>1e-12){dv.normalize();p.setXYZ(i,c[0]+dv.x*r,c[1]+dv.y*r,c[2]+dv.z*r);n.setXYZ(i,dv.x,dv.y,dv.z);}}
  return s?uvBox(g,s):g;};
const at=(g,x,y,z,ry)=>{if(ry)g.rotateY(ry);g.translate(x,y,z);return g;};
const add=(g,m,o)=>{const s=new T3.Mesh(g,m);s.castShadow=!(o&&o.nc);s.receiveShadow=true;(o&&o.p||F.S).add(s);return s;};F.add=add;

/* ---------- maple leaves: one drawn leaf in 4 colours, and a twig full of them ---------- */
function leafPath(g,s){const L=[[0,1],[.62,.66],[.98,.12],[.72,-.42]];const pts=[];const lobe=(ang,len,w)=>{const dx=Math.sin(ang),dy=Math.cos(ang),px=dy,py=-dx;return {tip:[dx*len,dy*len],l:[dx*len*.45-px*w,dy*len*.45-py*w],r:[dx*len*.45+px*w,dy*len*.45+py*w]};};
  const A=[-2.25,-1.5,-.75,0,.75,1.5,2.25],Ln=[.5,.78,.95,1.05,.95,.78,.5],Wd=[.1,.14,.17,.18,.17,.14,.1];g.beginPath();g.moveTo(0,.16*s);A.forEach((a,i)=>{const b=lobe(a,Ln[i],Wd[i]);g.lineTo(b.l[0]*s,-b.l[1]*s);g.lineTo(b.tip[0]*s,-b.tip[1]*s);g.lineTo(b.r[0]*s,-b.r[1]*s);if(i<6){const m=(a+A[i+1])/2;g.lineTo(Math.sin(m)*.2*s,-Math.cos(m)*.2*s);}});g.closePath();return A.map((a,i)=>[Math.sin(a)*Ln[i]*s*.92,-Math.cos(a)*Ln[i]*s*.92]);}
const LC=[['#d8361a','#8e1408'],['#ef6a1e','#a83008'],['#f4a030','#b85a10'],['#b8201a','#5e0a0a']];
function drawLeaf(g,x,y,s,rot,c,dark){g.save();g.translate(x,y);g.rotate(rot);const v=leafPath(g,s);const gr=g.createRadialGradient(0,0,s*.05,0,0,s);gr.addColorStop(0,c[1]);gr.addColorStop(.55,c[0]);gr.addColorStop(1,c[0]);g.fillStyle=gr;g.fill();g.strokeStyle=c[1];g.lineWidth=Math.max(1,s*.03);v.forEach(p=>{g.beginPath();g.moveTo(0,0);g.lineTo(p[0],p[1]);g.stroke();});g.lineWidth=Math.max(1,s*.045);g.beginPath();g.moveTo(0,0);g.lineTo(s*.06,s*.6);g.stroke();if(dark){g.globalCompositeOperation='source-atop';}g.restore();}
const cvTex=(w,h,f,srgb)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));const t=new T3.CanvasTexture(c);t.encoding=srgb===false?T3.LinearEncoding:T3.sRGBEncoding;t.anisotropy=4;return t;};F.cvTex=cvTex;
F.leafTex=cvTex(512,512,g=>{g.fillStyle='#c83a18';g.globalAlpha=0;g.fillRect(0,0,512,512);g.globalAlpha=1;for(let i=0;i<4;i++)drawLeaf(g,(i%2)*256+128,(i>>1)*256+128,112,0,LC[i]);});
F.twigTex=cvTex(1024,1024,g=>{const r=rng(5);g.strokeStyle='#3a1c10';for(let k=0;k<7;k++){g.lineWidth=5-k*.4;g.beginPath();g.moveTo(512,560);const a=k/7*6.28+r();g.quadraticCurveTo(512+Math.cos(a)*180,540+Math.sin(a)*150,512+Math.cos(a)*380,512+Math.sin(a)*380);g.stroke();}for(let i=0;i<150;i++){const a=r()*6.283,q=Math.sqrt(r())*430;const c=LC[Math.floor(r()*4)];drawLeaf(g,512+Math.cos(a)*q,512+Math.sin(a)*q,46+r()*34,r()*6.28,c);}});
// leaves let the sun through: light from behind shines as warm colour
const leafMat=(map,o)=>{const m=new T3.MeshStandardMaterial(Object.assign({map,alphaTest:.45,side:T3.DoubleSide,roughness:.62,metalness:0},o||{}));m.onBeforeCompile=s=>{s.uniforms.uSun=F.uSun;s.uniforms.uSunC=F.uSunC;s.uniforms.uTr=m.userData.tr||(m.userData.tr={value:1});
    s.fragmentShader='uniform vec3 uSun,uSunC;uniform float uTr;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\nvec3 sdV=normalize((viewMatrix*vec4(uSun,0.)).xyz);float bk=pow(max(0.,dot(normalize(vViewPosition),-sdV)),3.);totalEmissiveRadiance+=diffuseColor.rgb*diffuseColor.rgb*uSunC*(.10+.55*bk)*uTr;');};return m;};F.leafMat=leafMat;
F.uSun={value:v3(0,1,0)};F.uSunC={value:new T3.Color(1,1,1)};

/* ---------- curved tile roof ---------- */
// half: from the ridge down to the eaves. w: width at the ridge direction, run: horizontal depth, rise, lift: how far the corners curl up
function roofSide(w,run,rise,lift,o){o=o||{};const pitch=.30,cols=Math.round(w/pitch),sub=6,rows=Math.max(10,Math.round(run/.17)),nx=cols*sub+1,ny=rows+1,P=[],UV=[],I=[];const hip=o.hip||0; // hip: how much narrower the top is on each side
  const y0=(u,k)=>{const f=1-Math.pow(1-k,1.0)*1;const sag=Math.pow(k,1.28);return rise*(1-sag)+lift*Math.pow(Math.abs(u),3)*Math.pow(k,2.2)-.0*f;};
  for(let j=0;j<ny;j++){const k=j/rows;for(let i=0;i<nx;i++){const u=i/(nx-1)*2-1,ph=(i%sub)/sub;const half=(w/2-hip*(1-k)),x=u*half;const c=Math.cos(ph*TAU);const rid=c>0?.075*Math.sqrt(c):-.035*Math.pow(-c,.7);const st=(j%2?.0:.022);const nY=.86,nZ=.5;const y=y0(u,k)+(rid+st)*nY,z=k*run+(o.bow||0)*u*u*k+(rid+st)*nZ;P.push(x,y,z);UV.push(x/1.1,z/1.1);}}
  for(let j=0;j<rows;j++)for(let i=0;i<nx-1;i++){const a=j*nx+i;I.push(a,a+nx,a+1,a+1,a+nx,a+nx+1);}
  const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(P,3));g.setAttribute('uv',new T3.Float32BufferAttribute(UV,2));g.setIndex(I);g.computeVertexNormals();return g;}
// whole roof (팔작 look: two long sides, two short skirts, ridge beams)
function roof(w,d,yE,rise,over,lift,o){o=o||{};const G=new T3.Group(),W=w+over*2,run=d/2+over;const hip=Math.min(run*.95,W*.22);const s1=roofSide(W,run,rise,lift,{hip:hip*.0,bow:.25});const a=s1.clone().translate(0,yE,0),b=s1.clone().rotateY(Math.PI).translate(0,yE,0);
  add(merge([a,b]),M.tile,{p:G});
  // ridge
  const R=[];const L=W*.5;for(let i=0;i<24;i++){const u=(i+.5)/24*2-1;const h=.2*Math.pow(Math.abs(u),3)*2+lift*.0;const q=F.rbox(W/24+.02,.42,.34,.05,1.1);q.rotateZ(Math.sign(u)*Math.pow(Math.abs(u),2)*.10);at(q,u*L,yE+rise+.16+h,0);R.push(q);}
  for(const s of[-1,1]){const e=F.rbox(.34,.8,.46,.08,1.1);at(e,s*(L+.05),yE+rise+.62,0);R.push(e);
    // gable triangle + bargeboards
    for(const z of[-1,1])for(let k=0;k<12;k++){const kk=(k+.5)/12;const y=yE+rise*(1-Math.pow(kk,1.28))+lift*Math.pow(kk,2.2);const q=F.rbox(.2,.24,run/12+.06,.04,1.1);q.rotateX(z*Math.atan2(rise*1.28*Math.pow(kk,.28)-lift*2.2*Math.pow(kk,1.2),run));at(q,s*(L+.02),y+.12,z*kk*run);R.push(q);}}
  add(merge(R),M.ridge,{p:G});
  // rafters under the eaves, green with a painted end
  const n=Math.round(W/.42),raf=[],tip=[];for(let i=0;i<n;i++){const u=(i+.5)/n*2-1;for(const z of[-1,1]){const k0=.62,k1=.985,ya=yE+rise*(1-Math.pow(k0,1.28))+lift*Math.abs(u)**3*Math.pow(k0,2.2)-.14,yb=yE+rise*(1-Math.pow(k1,1.28))+lift*Math.abs(u)**3*Math.pow(k1,2.2)-.12,za=k0*run,zb=k1*run+.25*u*u*k1;const len=Math.hypot(yb-ya,zb-za);const c=new T3.CylinderGeometry(.062,.062,len,7);c.rotateX(Math.PI/2);c.rotateX(-Math.atan2(yb-ya,zb-za));c.translate(u*W*.5*.985,(ya+yb)/2,(za+zb)/2);if(z<0)c.rotateY(Math.PI);raf.push(c);
        const e=new T3.CylinderGeometry(.066,.066,.02,8);e.rotateX(Math.PI/2);e.translate(u*W*.5*.985,yb,zb+.0);if(z<0)e.rotateY(Math.PI);tip.push(e);}}
  add(merge(raf),M.green,{p:G});add(merge(tip),M.tip,{p:G,nc:1});
  // soffit
  const so=[];for(const z of[-1,1]){const g=new T3.PlaneGeometry(W*.98,run*.5,24,4),p=g.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i)/(W*.49),k=.5+(p.getY(i)/(run*.5)+.5)*.48;p.setXYZ(i,p.getX(i),yE+rise*(1-Math.pow(k,1.28))+lift*Math.abs(u)**3*Math.pow(k,2.2)-.06,z*k*run);}g.computeVertexNormals();so.push(g);}add(merge(so),M.soffit,{p:G,nc:1});
  return G;}
F.roof=roof;
// plaster wall with a small tiled cap
function wall(len,h,o){o=o||{};const G=new T3.Group();add(at(F.rbox(len,h,.5,.02,2.2),0,h/2+.3,0),M.plaster,{p:G});add(at(F.rbox(len+.06,.55,.72,.05,1.6),0,.27,0),M.stone,{p:G});const n=Math.max(1,Math.round(len/2.6)),W=[];for(let i=0;i<=n;i++)W.push(at(F.rbox(.2,h,.58,.02,1),-len/2+i/n*len,h/2+.3,0));W.push(at(F.rbox(len,.18,.6,.02,1),0,h+.24,0),at(F.rbox(len,.14,.56,.02,1),0,h*.42+.3,0));add(merge(W),M.wood,{p:G});
  const s=roofSide(len+.5,.72,.42,0,{});add(merge([s.clone().translate(0,h+.34,0),s.clone().rotateY(Math.PI).translate(0,h+.34,0)]),M.tile,{p:G});add(at(F.rbox(len+.55,.2,.24,.04,1.1),0,h+.82,0),M.ridge,{p:G});return G;}
F.wall=wall;
/* ---------- trees ---------- */
function tree(seed,h,spread,nL){const r=rng(seed),G=new T3.Group(),br=[],tips=[];const seg=(a,b,ra,rb)=>{const d=b.clone().sub(a),L=d.length();const g=new T3.CylinderGeometry(rb,ra,L,7,1,true);g.translate(0,L/2,0);g.applyMatrix4(new T3.Matrix4().makeRotationFromQuaternion(q4().setFromUnitVectors(v3(0,1,0),d.normalize())));g.translate(a.x,a.y,a.z);br.push(g);};
  const grow=(p,dir,len,rad,lv)=>{let q=p.clone(),d=dir.clone();const n=lv?2:3;for(let i=0;i<n;i++){const e=q.clone().addScaledVector(d,len/n);seg(q,e,rad*(1-i/n*.35),rad*(1-(i+1)/n*.35));q=e;d.add(v3((r()-.5)*.5,(r()-.3)*.25,(r()-.5)*.5)).normalize();if(lv>1)tips.push(q.clone());}
    if(lv<4){const k=lv===0?5:3;for(let i=0;i<k;i++){const a=(i+r()*.7)/k*TAU,o=lv===0?.75:.8;const nd=d.clone().multiplyScalar(1-o*.55).add(v3(Math.cos(a)*o*spread,(.25-lv*.07)+r()*.15,Math.sin(a)*o*spread)).normalize();grow(q,nd,len*(.62+r()*.15),rad*.6,lv+1);}}else tips.push(q.clone());};
  grow(v3(0,0,0),v3((r()-.5)*.25,1,(r()-.5)*.25).normalize(),h*.36,h*.034,0);add(merge(br),M.bark,{p:G});
  const c=v3();tips.forEach(t=>c.add(t));c.multiplyScalar(1/tips.length);const g=new T3.PlaneGeometry(1,1),im=new T3.InstancedMesh(g,M.twig,nL),m=new T3.Matrix4(),cl=new T3.Color();
  for(let i=0;i<nL;i++){const t=tips[Math.floor(r()*tips.length)],p=t.clone().add(v3((r()-.5)*1.1,(r()-.45)*.7,(r()-.5)*1.1));const o=p.clone().sub(c).normalize(),q=q4().setFromUnitVectors(v3(0,0,1),o.add(v3((r()-.5)*1.4,(r()-.1)*1.2,(r()-.5)*1.4)).normalize());q.multiply(q4().setFromAxisAngle(v3(0,0,1),r()*TAU));const s=.55+r()*.55;m.compose(p,q,v3(s,s,s));im.setMatrixAt(i,m);const b=.72+r()*.5;cl.setRGB(b,b*(.75+r()*.45),b*.9);im.setColorAt(i,cl);}
  im.castShadow=true;im.receiveShadow=true;im.frustumCulled=false;im.customDepthMaterial=M.twigD;G.add(im);G.userData.leaves=im;return G;}
F.tree=tree;
/* ---------- stone lantern and pagoda ---------- */
function lantern(){const G=new T3.Group(),L=[],oct=(r1,r2,h,y,n)=>{const g=new T3.CylinderGeometry(r1,r2,h,n||8).toNonIndexed();g.computeVertexNormals();g.translate(0,y,0);return uvBox(g,1.2);};
  L.push(at(F.rbox(.95,.18,.95,.04,1.2),0,.09,0),oct(.36,.46,.2,.28),oct(.17,.19,.75,.75),oct(.42,.26,.16,1.2),oct(.40,.40,.05,1.3));for(let i=0;i<4;i++){const a=i*Math.PI/2+Math.PI/4;L.push(at(F.rbox(.13,.46,.13,.02,1.2),Math.cos(a)*.27,1.55,Math.sin(a)*.27));}L.push(oct(.10,.62,.26,1.9),oct(.14,.10,.08,2.07),oct(.02,.15,.2,2.2));add(merge(L),M.stoneL,{p:G});
  const gl=new T3.Mesh(new T3.BoxGeometry(.36,.4,.36),M.glow);gl.position.y=1.55;G.add(gl);G.userData.glow=gl;return G;}
F.lantern=lantern;
function pagoda(){const G=new T3.Group(),L=[];const b=(w,h,y,r)=>L.push(at(F.rbox(w,h,w,r||.04,1.6),0,y,0));b(3.2,.25,.12);b(2.7,.8,.65);b(3.0,.16,1.13);b(2.2,.7,1.55);b(2.5,.14,1.97);let y=2.04,w=1.45;for(let i=0;i<3;i++){const h=i?.55:1.1;b(w,h,y+h/2);y+=h;for(let k=0;k<4;k++)b(w+.25+k*.2,.07,y+.035+k*.07,.01);y+=.28;const g=new T3.CylinderGeometry(w*.52,(w+1.25)*.5*1.414,.34,4,1).toNonIndexed();g.rotateY(Math.PI/4);g.computeVertexNormals();g.translate(0,y+.17,0);L.push(uvBox(g,1.6));y+=.34;w*=.8;}
  for(let k=0;k<4;k++){const g=new T3.CylinderGeometry(.14-.02*k,.2-.02*k,.16,10);g.translate(0,y+.08+k*.2,0);L.push(g);}const sp=new T3.CylinderGeometry(.01,.05,.9,8);sp.translate(0,y+1.1,0);L.push(sp);add(merge(L),M.stoneL,{p:G});return G;}
F.pagoda=pagoda;
/* ---------- ground ---------- */
function flag(w,d,tile,seg){const g=new T3.PlaneGeometry(w,d,seg||1,seg?Math.round(seg*d/w):1);g.rotateX(-Math.PI/2);const u=g.attributes.uv,p=g.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,p.getX(i)/tile,-p.getZ(i)/tile);return g;}
F.flag=flag;
async function heights(n){const im=await new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src='/src/'+n+'_h.jpg';});const c=document.createElement('canvas');c.width=c.height=1024;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0,1024,1024);const d=g.getImageData(0,0,1024,1024).data;return (u,v)=>{u=(u-Math.floor(u))*1024;v=(1-(v-Math.floor(v)))*1024;const x=Math.floor(u)&1023,y=Math.floor(v)&1023,fx=u-Math.floor(u),fy=v-Math.floor(v),q=(a,b)=>d[((b&1023)*1024+(a&1023))*4]/255;return F.lerp(F.lerp(q(x,y),q(x+1,y),fx),F.lerp(q(x,y+1),q(x+1,y+1),fx),fy);};}
F.heights=heights;
F.STONE=2.6; // metres per picture of the floor
/* ---------- mountains ---------- */
function hills(rad,h,seed,c,n){const N=n||220,P=[],I=[],C=[],K=9;const f=a=>{let s=0,am=1,fr=3;for(let i=0;i<6;i++){s+=am*Math.abs(F.noise(a/TAU*fr*4+seed*7,seed+i));am*=.52;fr*=2.07;}return s/1.9;};const c0=col(c[0]),c1=col(c[1]);for(let i=0;i<=N;i++){const a=i/N*TAU,b=(i%N)/N*TAU,H=h*(.35+f(b));for(let k=0;k<=K;k++){const u=k/K,w=F.noise(b*40+k*3,seed+20)*.06*h*u*(1-u)*4;const r=rad-(1-u)*h*1.7+F.noise(b*22,k+seed)*h*.12;P.push(Math.cos(a)*r,Math.pow(u,1.15)*H+w-6,Math.sin(a)*r);const q=c0.clone().lerp(c1,F.sat(u*.7+F.noise(b*90+k,seed)*.35));C.push(q.r,q.g,q.b);}}
  for(let i=0;i<N;i++)for(let k=0;k<K;k++){const a=i*(K+1)+k,b=a+K+1;I.push(a,b,a+1,a+1,b,b+1);}const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(P,3));g.setAttribute('color',new T3.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();const m=new T3.Mesh(g,new T3.MeshStandardMaterial({vertexColors:true,roughness:1,side:T3.DoubleSide}));m.receiveShadow=false;return m;}
F.hills=hills;

/* ---------- sky ---------- */
async function halfTex(p,w,h){const b=new Uint16Array(await (await fetch(p)).arrayBuffer());const t=new T3.DataTexture(b,w,h,T3.RGBAFormat,T3.HalfFloatType);t.internalFormat='RGBA16F';t.magFilter=t.minFilter=T3.LinearFilter;t.wrapS=T3.RepeatWrapping;t.encoding=T3.LinearEncoding;t.needsUpdate=true;return t;}
F.sky={rot:U(0),k:U(1),top:U(new T3.Color()),mid:U(new T3.Color()),low:U(new T3.Color()),sunD:U(v3(0,.2,1)),sunC:U(new T3.Color(1,.6,.3)),sunK:U(1),t:U(null),cl:U(1)};
const SKYF=`uniform sampler2D t;uniform float rot,k,sunK,cl;uniform vec3 top,mid,low,sunD,sunC;
  vec3 skyc(vec3 d){float v=acos(clamp(d.y,-1.,1.))/3.14159265,u=atan(d.z,d.x)/6.2831853+rot;vec3 c=texture2D(t,vec2(u,clamp(v,.001,.4985))).rgb;float l=dot(c,vec3(.3,.5,.2));float y=max(0.,d.y);vec3 g=mix(low,mid,smoothstep(.0,.22,y));g=mix(g,top,smoothstep(.18,.75,y));c=mix(vec3(l),c,.75)*g*cl*1.25+g*(1.-cl)*.6;float m=max(0.,dot(d,sunD));c+=sunC*sunK*(pow(m,6.)*.22+pow(m,48.)*.8+pow(m,900.)*9.);if(d.y<0.)c*=mix(1.,.55,smoothstep(0.,-.25,d.y));return c*k;}`;
F.initSky=async(p)=>{F.sky.t.value=p?await halfTex(p,2048,1024):await halfTex('/src/sky4k.bin',4096,2048);const us={t:F.sky.t,rot:F.sky.rot,k:F.sky.k,top:F.sky.top,mid:F.sky.mid,low:F.sky.low,sunD:F.sky.sunD,sunC:F.sky.sunC,sunK:F.sky.sunK,cl:F.sky.cl};
  const m=new T3.ShaderMaterial({uniforms:us,side:T3.BackSide,depthWrite:false,depthTest:false,toneMapped:false,vertexShader:'varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',fragmentShader:'varying vec3 vD;'+SKYF+'void main(){gl_FragColor=vec4(skyc(normalize(vD)),1.);}'});
  F.dome=new T3.Mesh(new T3.SphereGeometry(10,48,24),m);F.dome.frustumCulled=false;F.dome.renderOrder=-100;F.S.add(F.dome);
  F.envM=new T3.ShaderMaterial({uniforms:us,depthTest:false,depthWrite:false,toneMapped:false,vertexShader:FSV,fragmentShader:'varying vec2 vUv;'+SKYF+'void main(){float a=(vUv.x-.5)*6.2831853,e=(vUv.y-.5)*3.14159265;vec3 d=vec3(cos(e)*cos(a),sin(e),cos(e)*sin(a));vec3 c=skyc(d);c=min(c,vec3(14.));if(d.y<0.)c=mix(c,vec3(.10,.07,.055)*k,smoothstep(0.,-.1,d.y));gl_FragColor=vec4(c,1.);}'});F.envRT=new T3.WebGLRenderTarget(512,256,{type:T3.HalfFloatType,format:T3.RGBAFormat,minFilter:T3.LinearFilter,magFilter:T3.LinearFilter,depthBuffer:false,encoding:T3.LinearEncoding});F.envRT.texture.mapping=T3.EquirectangularReflectionMapping;F.pm=new T3.PMREMGenerator(renderer);F.envs={};};
// light presets are baked once and swapped per shot
F.light=function(name,o){const s=F.sky,az=o.sun[0],el=o.sun[1],d=v3(Math.cos(el)*Math.cos(az),Math.sin(el),Math.cos(el)*Math.sin(az));s.sunD.value.copy(d);s.rot.value=.6045-az/TAU;s.k.value=o.skyK;s.top.value.setRGB(...o.top);s.mid.value.setRGB(...o.mid);s.low.value.setRGB(...o.low);s.sunC.value.setRGB(...o.sunC);s.sunK.value=o.sunK;s.cl.value=o.cl==null?1:o.cl;F.sunDir=d;F.sun.color.setRGB(...o.lc);F.sun.intensity=o.li;F.uSun.value.copy(d);F.uSunC.value.setRGB(...o.lc).multiplyScalar(o.li);
  if(!F.envs[name]){F.pass(F.envM,F.envRT);F.envs[name]=F.pm.fromEquirectangular(F.envRT.texture).texture;}F.S.environment=F.envs[name];};
F.fitSun=function(L,i,n){const s=F.sun,c=v3(...(L.shC||L.at)),R=L.shR||9;const q=halton2(i+1);const d=F.sunDir.clone(),a=v3(0,1,0).cross(d).normalize(),b=d.clone().cross(a);d.addScaledVector(a,(q[0]-.5)*(L.pen==null?.022:L.pen)).addScaledVector(b,(q[1]-.5)*(L.pen==null?.022:L.pen)).normalize();s.position.copy(c).addScaledVector(d,70);s.target.position.copy(c);s.updateMatrixWorld();s.target.updateMatrixWorld();const k=s.shadow.camera;if(k.right!==R){k.left=-R;k.right=R;k.top=R;k.bottom=-R;k.near=5;k.far=140;k.updateProjectionMatrix();}};
const halton2=i=>{const h=(i,b)=>{let f=1,r=0;while(i>0){f/=b;r+=f*(i%b);i=Math.floor(i/b);}return r;};return [h(i,2),h(i,3)];};

/* ---------- build it all ---------- */
F.buildSet=async function(){
  F.sun=new T3.DirectionalLight(0xffffff,3);F.sun.castShadow=true;F.sun.shadow.mapSize.set(F.SHM||2048,F.SHM||2048);F.sun.shadow.bias=-.0004;F.sun.shadow.normalBias=.02;F.sun.shadow.radius=1;F.S.add(F.sun,F.sun.target);await F.initSky();
  const [flo,lea,bark,rt,sand,plas,wood]=await Promise.all([PBR('monastery_stone_floor',{c:0xe8dccb}),PBR('leaves_forest_ground',{c:0xe0c0a0}),PBR('trident_maple_bark'),PBR('grey_roof_tiles_02'),PBR('mossy_sandstone',{c:0xd8d2c4}),PBR('white_plaster_02',{c:0xf4ece0}),PBR('dark_wooden_planks',{c:0xc8a084})]);
  Object.assign(M,{floor:flo,leafG:lea,bark,stone:sand,plaster:plas,wood});M.stoneL=sand.clone();M.stoneL.color=col(0xcfc8ba);M.bark.color=col(0x8a6a58);
  M.tile=new T3.MeshStandardMaterial({color:col(0x3b4048),roughness:.52,metalness:.0,roughnessMap:rt.roughnessMap,side:T3.DoubleSide});M.ridge=new T3.MeshStandardMaterial({color:col(0x2c3036),roughness:.6});
  M.red=new T3.MeshStandardMaterial({color:col(0x9c2a1c),roughness:.5,normalMap:wood.normalMap,normalScale:new T3.Vector2(.35,.35)});M.green=new T3.MeshStandardMaterial({color:col(0x2f6a5c),roughness:.65});M.tip=new T3.MeshStandardMaterial({color:col(0xe07a30),roughness:.6});M.soffit=new T3.MeshStandardMaterial({color:col(0x7a3a26),roughness:.8,side:T3.DoubleSide});
  M.glow=new T3.MeshBasicMaterial({color:new T3.Color(5,2.2,.7)});M.twig=leafMat(F.twigTex);M.twigD=new T3.MeshDepthMaterial({depthPacking:T3.RGBADepthPacking,map:F.twigTex,alphaTest:.45,side:T3.DoubleSide});M.leaf=leafMat(F.leafTex);M.leafD=new T3.MeshDepthMaterial({depthPacking:T3.RGBADepthPacking,map:F.leafTex,alphaTest:.45,side:T3.DoubleSide});
  const S=F.setG=new T3.Group();F.S.add(S);const P={p:S};
  // ground
  const gl=flag(160,160,3);add(gl,M.leafG,{p:S,nc:1}).position.y=-.03;add(flag(29,33,F.STONE),M.floor,{p:S,nc:1});F.floorBig=S.children[S.children.length-1];
  // gate (south, +z)
  const gate=F.gate=new T3.Group();for(const x of[-3.1,3.1]){const c=new T3.CylinderGeometry(.30,.36,5.2,18);c.translate(x,2.9,0);add(uvBox(c,1.4),M.red,{p:gate});add(at(F.rbox(1.0,.5,1.0,.08,1.4),x,.25,0),M.stoneL,{p:gate});for(const z of[-1.15,1.15]){const e=new T3.CylinderGeometry(.13,.15,3.0,12);e.translate(x,1.5,z);add(e,M.red,{p:gate});}add(at(F.rbox(.24,.26,2.9,.03,1),x,2.75,0),M.red,{p:gate});}
  add(at(F.rbox(9.2,.42,.46,.05,1),0,5.0,0),M.red,{p:gate});add(at(F.rbox(8.4,.3,.34,.04,1),0,4.1,0),M.red,{p:gate});const br=[];for(let i=0;i<9;i++)for(let k=0;k<3;k++)br.push(at(F.rbox(.18+k*.22,.13,.3+k*.34,.02,1),-4+i,5.32+k*.17,0));add(merge(br),M.green,{p:gate});
  const pan=cvTex(512,192,g=>{g.fillStyle='#0c0c10';g.fillRect(0,0,512,192);g.strokeStyle='#d8a33a';g.lineWidth=12;g.strokeRect(10,10,492,172);g.fillStyle='#f0c860';g.font='bold 120px "Noto Serif KR","Noto Serif CJK KR",serif';g.textAlign='center';g.textBaseline='middle';g.fillText('단풍사원',256,102);});add(at(new T3.BoxGeometry(2.1,.8,.1),0,4.56,-.32),new T3.MeshStandardMaterial({map:pan,roughness:.5}),{p:gate});
  const gr=roof(8.4,3.0,5.55,1.9,1.1,.75);gate.add(gr);gate.position.set(0,0,14);S.add(gate);
  // walls round the court
  const W=(len,x,z,ry,h)=>{const w=wall(len,h||2.5);w.position.set(x,0,z);w.rotation.y=ry||0;S.add(w);return w;};W(9.4,-8.9,14.2);W(9.4,8.9,14.2);W(14,-14.2,7,Math.PI/2);W(12,-14.2,-9,Math.PI/2);W(14,14.2,7,Math.PI/2);W(12,14.2,-9,Math.PI/2);
  // main hall (north, -z)
  const H=F.hall=new T3.Group();add(at(F.rbox(24,1.3,13,.06,2.0),0,.65,0),M.stone,{p:H});add(at(F.rbox(24.5,.16,13.5,.04,2.0),0,1.36,0),M.stoneL,{p:H});for(let i=0;i<6;i++)add(at(F.rbox(6.4,.22,.42,.03,1.8),0,.11+i*.22,6.75+(5-i)*.4+.2),M.stoneL,{p:H});for(const x of[-3.5,3.5]){const g=F.rbox(.5,.45,3.0,.06,1.6);g.rotateX(.48);add(at(g,x,.95,7.9),M.stoneL,{p:H});}
  const cx=[-10,-6.6,-2.6,2.6,6.6,10],yb=1.44,hc=4.3;for(const z of[5,-5])for(const x of cx){const c=new T3.CylinderGeometry(.27,.31,hc,16);c.translate(x,yb+hc/2,z);add(uvBox(c,1.4),M.red,{p:H});add(at(F.rbox(.8,.2,.8,.05,1.4),x,yb+.08,z),M.stoneL,{p:H});}
  add(at(F.rbox(21.4,.4,.36,.04,1),0,yb+hc-.1,5),M.red,{p:H});add(at(F.rbox(21.4,.28,.3,.04,1),0,yb+hc-.62,5),M.green,{p:H});const bk=[];for(let i=0;i<21;i++)for(let k=0;k<3;k++)bk.push(at(F.rbox(.16+k*.2,.14,.34+k*.36,.02,1),-10+i,yb+hc+.2+k*.18,5.05));add(merge(bk),M.green,{p:H});
  // paper doors, warm light inside
  const door=(lit)=>cvTex(512,512,g=>{const gr=g.createLinearGradient(0,0,0,512);gr.addColorStop(0,lit?'#ffe0a0':'#e8dcc4');gr.addColorStop(1,lit?'#ffb860':'#cdbfa4');g.fillStyle=gr;g.fillRect(0,0,512,512);g.fillStyle='#2e160c';for(let d=0;d<4;d++){const x=d*128;g.fillRect(x,0,8,512);g.fillRect(x+120,0,8,512);g.fillRect(x,0,128,12);g.fillRect(x,380,128,14);g.fillRect(x,500,128,12);for(let i=1;i<8;i++)g.fillRect(x+8+i*14,12,3,368);for(const y of[60,72,84,190,202,214,310,322,334])g.fillRect(x,y,128,3);g.fillRect(x,394,128,106);}});
  M.door=new T3.MeshStandardMaterial({map:door(true),roughness:.7,emissive:new T3.Color(1,1,1),emissiveMap:door(true),emissiveIntensity:.55});for(let i=0;i<5;i++){const w=cx[i+1]-cx[i]-.6;add(at(new T3.BoxGeometry(w,3.1,.12),(cx[i]+cx[i+1])/2,yb+1.6,4.3),M.door,{p:H});}add(at(F.rbox(20.6,.9,.3,.03,2),0,yb+hc-1.0,4.32),M.plaster,{p:H});add(at(F.rbox(20.6,4.2,9,.03,2),0,yb+2.1,-.4),M.plaster,{p:H});
  const hr=roof(21,10,yb+hc+.75,4.4,2.6,1.25);H.add(hr);H.position.set(0,0,-20.5);S.add(H);
  // lanterns, pagoda, trees
  F.lans=[[-4.4,7.2],[4.4,7.2],[-4.4,-7.4],[4.4,-7.4]].map(([x,z])=>{const l=lantern();l.position.set(x,0,z);S.add(l);return l;});F.pag=pagoda();F.pag.position.set(9.4,0,-6.2);S.add(F.pag);
  F.trees=[[11,7.5,5.4,1.0,21,1500],[-10.6,8.6,6.0,1.05,5,1700],[-11.2,-7.6,5.2,.95,9,1300],[18.5,1,6.5,1.1,14,900],[-18.5,1.5,6.8,1.1,17,900],[7.5,18.5,6.2,1.05,31,900],[-7.2,19,6.6,1.1,37,900],[17,-16,7,1.1,41,700],[-17,-16,7,1.1,43,700],[22,12,7,1.1,47,600],[-22,13,7,1.1,53,600]].map(([x,z,h,sp,sd,n])=>{const g=tree(sd,h,sp,n);g.position.set(x,0,z);S.add(g);return g;});
  // fallen leaves on the ground
  const LN=5200,lg=new T3.PlaneGeometry(1,1,2,2);{const p=lg.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,(p.getX(i)**2+p.getY(i)**2)*.35);lg.computeVertexNormals();const u=lg.attributes.uv;}
  const R=rng(77),mk=(k,n)=>{const g=lg.clone(),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,(u.getX(i)+(k%2))*.5,(u.getY(i)+(k>>1))*.5);const im=new T3.InstancedMesh(g,M.leaf,n);im.frustumCulled=false;im.castShadow=true;im.receiveShadow=true;im.customDepthMaterial=M.leafD;im.instanceMatrix.setUsage(T3.DynamicDrawUsage);return im;};F.mkLeaves=mk;
  F.ground=[0,1,2,3].map(k=>{const im=mk(k,LN/4),m=new T3.Matrix4();for(let i=0;i<LN/4;i++){let x,z;if(R()<.62){const a=R()*TAU,q=[[11,7.5],[-10.6,8.6],[-11.2,-7.6]][Math.floor(R()*3)],d=Math.pow(R(),.7)*7;x=q[0]+Math.cos(a)*d;z=q[1]+Math.sin(a)*d;}else{x=(R()-.5)*28;z=(R()-.5)*31;}x=Math.max(-13.6,Math.min(13.6,x));z=Math.max(-13,Math.min(13.4,z));const s=.075+R()*.06;m.compose(v3(x,.012+R()*.012,z),q4().setFromEuler(new T3.Euler(-Math.PI/2+(R()-.5)*.55,(R()-.5)*.5,R()*TAU)),v3(s,s,s));im.setMatrixAt(i,m);}S.add(im);return im;});
  // leaves in the air: closed-form fall
  F.air=[0,1,2,3].map(k=>{const im=mk(k,90);im.userData.k=k;S.add(im);return im;});
  // mountains
  F.mts=new T3.Group();F.mts.add(hills(95,26,3,[0x4a2214,0x8a3a18]),hills(170,56,8,[0x3a2018,0x6a3420]),hills(300,110,12,[0x2e2028,0x54343a]),hills(520,190,19,[0x2a2436,0x4a3a4e],180));F.S.add(F.mts);
};
F.leavesAt=function(t,o){o=o||{};const m=new T3.Matrix4(),c=o.c||[0,0,0],B=o.box||[15,9,15],wx=o.wind==null?.55:o.wind;F.air.forEach((im,k)=>{for(let i=0;i<im.count;i++){const s=k*131+i,a=F.hash(s),b=F.hash(s+.3),d=F.hash(s+.6),e=F.hash(s+.8);const fall=.55+e*.5;let y=B[1]-((t*fall+a*B[1])%B[1]);let x=((b*B[0]*2+t*wx*(.7+d*.6))%(B[0]*2))-B[0]+Math.sin(t*1.3+s)*.35,z=(d*2-1)*B[2]+Math.cos(t*1.1+s*2.)*.35;const sz=.085+a*.05;m.compose(v3(c[0]+x,c[1]+y+.05,c[2]+z),q4().setFromEuler(new T3.Euler(t*(1.2+a)+s,t*(.9+b)+s*2,Math.sin(t*2+s)*1.2)),v3(sz,sz,sz));im.setMatrixAt(i,m);}im.instanceMatrix.needsUpdate=true;});};
// displaced stones for shots with the lens on the ground
F.heroFloor=async function(x,z,w,d,seg,amp){const H=await heights('monastery_stone_floor'),g=flag(w,d,F.STONE,seg),p=g.attributes.position,u=g.attributes.uv;amp=amp||.05;for(let i=0;i<p.count;i++){const X=p.getX(i)+x,Z=p.getZ(i)+z;u.setXY(i,X/F.STONE,-Z/F.STONE);const e=Math.min(1,Math.min(w/2-Math.abs(p.getX(i)),d/2-Math.abs(p.getZ(i)))/.5);p.setY(i,(H(X/F.STONE,-Z/F.STONE)-.72)*amp*Math.max(0,e)+.002*e);}g.computeVertexNormals();const m=add(g,M.floor,{nc:0,p:F.setG});m.position.set(x,0,z);return m;};
})();
