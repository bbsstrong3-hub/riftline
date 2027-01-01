'use strict';
/* ================= BUNKER: 미국 지하기지 map =================
   Only pictures here: walls, crates and paths stay exactly where the map data puts them.
   Big machines: made with Meshy. Floor, wall and metal pictures: Poly Haven CC0.
   Light is baked into one small picture (uLM), so the look costs almost nothing on weak devices. */
const BUNKER={time:{value:0},busy:false,tex:{},geo:{},ready:null,readyN:null};
(function(){
const TH=THREE,PI=Math.PI,TAU=PI*2;
const META={"zones":[{"n":"hangar","x0":-55.5,"x1":55.5,"z0":25.5,"z1":41.5,"y":13},{"n":"A","x0":-47.5,"x1":-20,"z0":-35.5,"z1":-11.5,"y":9.5},{"n":"B","x0":-13,"x1":13,"z0":-35.5,"z1":-11.5,"y":10.5},{"n":"C","x0":20,"x1":47.5,"z0":-35.5,"z1":-11.5,"y":9.5},{"n":"cmd","x0":-19.5,"x1":19.5,"z0":-10.5,"z1":7.5,"y":8}],"lamps":[[-46,33.5,11.5,3.2,1.2,[0.86,0.97,1.08]],[-31,33.5,11.5,3.2,1.2,[0.86,0.97,1.08]],[-16,33.5,11.5,3.2,1.2,[0.86,0.97,1.08]],[0,33.5,11.5,3.2,1.2,[0.86,0.97,1.08]],[16,33.5,11.5,3.2,1.2,[0.86,0.97,1.08]],[31,33.5,11.5,3.2,1.2,[0.86,0.97,1.08]],[46,33.5,11.5,3.2,1.2,[0.86,0.97,1.08]],[-51,12,5.86,0.34,2.6,[0.86,0.97,1.08]],[-51,19,5.86,0.34,2.6,[0.86,0.97,1.08]],[-44.5,20,5.86,2.6,0.34,[0.86,0.97,1.08]],[-33,12,5.86,2.6,0.34,[0.86,0.97,1.08]],[-26.5,20,5.86,2.6,0.34,[0.86,0.97,1.08]],[-20,12.5,5.86,2.6,0.34,[0.86,0.97,1.08]],[-50.5,0,5.86,0.34,2.6,[1.12,0.96,0.74]],[-39,-7,5.86,2.6,0.34,[1.12,0.96,0.74]],[-39,3,5.86,2.6,0.34,[0.86,0.97,1.08]],[-27.5,-2.5,5.86,2.6,0.34,[0.86,0.97,1.08]],[-51.8,-15,5.86,0.34,2.6,[0.86,0.97,1.08]],[-51.8,-30,5.86,0.34,2.6,[0.86,0.97,1.08]],[-16.5,-14.5,5.86,0.34,2.2,[1.25,0.2,0.14]],[-16.5,-24,5.86,0.34,2.2,[0.86,0.97,1.08]],[-16.5,-33,5.86,0.34,2.2,[0.86,0.97,1.08]],[-40,-38.9,5.86,2.6,0.34,[0.86,0.97,1.08]],[-24,-38.9,5.86,2.6,0.34,[0.86,0.97,1.08]],[-8,-38.9,5.86,2.6,0.34,[0.86,0.97,1.08]],[-41,-15.5,8.4,2.2,0.9,[0.86,0.97,1.08]],[-26.5,-15.5,8.4,2.2,0.9,[0.86,0.97,1.08]],[-26.5,-31,8.4,2.2,0.9,[0.86,0.97,1.08]],[-42,-30.5,8.4,2.2,0.9,[0.86,0.97,1.08]],[-9,-17,9.2,2.2,0.9,[1.12,0.96,0.74]],[-9,-31,9.2,2.2,0.9,[1.12,0.96,0.74]],[51,12,5.86,0.34,2.6,[0.86,0.97,1.08]],[51,19,5.86,0.34,2.6,[0.86,0.97,1.08]],[44.5,20,5.86,2.6,0.34,[0.86,0.97,1.08]],[33,12,5.86,2.6,0.34,[0.86,0.97,1.08]],[26.5,20,5.86,2.6,0.34,[0.86,0.97,1.08]],[20,12.5,5.86,2.6,0.34,[0.86,0.97,1.08]],[50.5,0,5.86,0.34,2.6,[1.12,0.96,0.74]],[39,-7,5.86,2.6,0.34,[1.12,0.96,0.74]],[39,3,5.86,2.6,0.34,[0.86,0.97,1.08]],[27.5,-2.5,5.86,2.6,0.34,[0.86,0.97,1.08]],[51.8,-15,5.86,0.34,2.6,[0.86,0.97,1.08]],[51.8,-30,5.86,0.34,2.6,[0.86,0.97,1.08]],[16.5,-14.5,5.86,0.34,2.2,[1.25,0.2,0.14]],[16.5,-24,5.86,0.34,2.2,[0.86,0.97,1.08]],[16.5,-33,5.86,0.34,2.2,[0.86,0.97,1.08]],[40,-38.9,5.86,2.6,0.34,[0.86,0.97,1.08]],[24,-38.9,5.86,2.6,0.34,[0.86,0.97,1.08]],[8,-38.9,5.86,2.6,0.34,[0.86,0.97,1.08]],[41,-15.5,8.4,2.2,0.9,[0.86,0.97,1.08]],[26.5,-15.5,8.4,2.2,0.9,[0.86,0.97,1.08]],[26.5,-31,8.4,2.2,0.9,[0.86,0.97,1.08]],[42,-30.5,8.4,2.2,0.9,[0.86,0.97,1.08]],[9,-17,9.2,2.2,0.9,[1.12,0.96,0.74]],[9,-31,9.2,2.2,0.9,[1.12,0.96,0.74]],[-8.5,15,5.86,2.6,0.34,[0.86,0.97,1.08]],[8.5,15,5.86,2.6,0.34,[0.86,0.97,1.08]],[0,13,5.86,2.6,0.34,[0.86,0.97,1.08]],[0,20.5,5.86,2.6,0.34,[0.86,0.97,1.08]],[-12,-1.5,7.3,2.6,0.5,[0.86,0.97,1.08]],[12,-1.5,7.3,2.6,0.5,[0.86,0.97,1.08]],[0,-1.5,7.3,3.2,0.6,[0.3,0.85,1.15]]],"gaps":[["x",25,-54.5,-48.5],["x",25,-28,-21.5],["x",25,-3.5,3.5],["x",25,48.5,54.5],["x",25,21.5,28],["x",8,-53.5,-47],["x",8,-33,-26.5],["x",8,-4,4],["x",8,47,53.5],["x",8,26.5,33],["x",-11,-54.5,-50],["x",-11,-42,-36],["x",-11,-25.5,-21.5],["x",-11,-3.5,3.5],["x",-11,50,54.5],["x",-11,36,42],["x",-11,21.5,25.5],["x",-36,-54,-49.5],["x",-36,-30,-25],["x",-36,49.5,54],["x",-36,25,30],["x",-36,-3.5,3.5],["z",-39,17,22],["z",-14.5,17,22],["z",-20,-3.5,3],["z",-48,-27,-21],["z",-19.5,-21.5,-15.5],["z",-13.5,-32,-26.5],["z",-13.5,-18.5,-14.5],["z",39,17,22],["z",14.5,17,22],["z",20,-3.5,3],["z",48,-27,-21],["z",19.5,-21.5,-15.5],["z",13.5,-32,-26.5],["z",13.5,-18.5,-14.5]]};
const lin=h=>new TH.Color(h).convertSRGBToLinear();
function uvBox(g,s){const p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv;for(let i=0;i<p.count;i++){const ax=Math.abs(n.getX(i)),ay=Math.abs(n.getY(i)),az=Math.abs(n.getZ(i));if(ay>=ax&&ay>=az)u.setXY(i,p.getX(i)/s,p.getZ(i)/s);else if(ax>az)u.setXY(i,p.getZ(i)/s,p.getY(i)/s);else u.setXY(i,p.getX(i)/s,p.getY(i)/s);}return g;}
function merge(L){let nv=0,ni=0;L.forEach(g=>{nv+=g.attributes.position.count;ni+=g.index?g.index.count:g.attributes.position.count;});
  const P=new Float32Array(nv*3),N=new Float32Array(nv*3),V=new Float32Array(nv*2),I=nv>65535?new Uint32Array(ni):new Uint16Array(ni);let a=0,b=0;
  L.forEach(g=>{const n=g.attributes.position.count;P.set(g.attributes.position.array,a*3);N.set(g.attributes.normal.array,a*3);if(g.attributes.uv)V.set(g.attributes.uv.array,a*2);if(g.index){const x=g.index.array;for(let i=0;i<x.length;i++)I[b++]=x[i]+a;}else for(let i=0;i<n;i++)I[b++]=i+a;a+=n;});
  const o=new TH.BufferGeometry();o.setAttribute('position',new TH.BufferAttribute(P,3));o.setAttribute('normal',new TH.BufferAttribute(N,3));o.setAttribute('uv',new TH.BufferAttribute(V,2));o.setIndex(new TH.BufferAttribute(I,1));return o;}
const box=(w,h,d,x,y,z,s)=>{const g=new TH.BoxGeometry(w,h,d);g.translate(x||0,y||0,z||0);if(s)uvBox(g,s);return g;};
const cylX=(r,l,x,y,z,n)=>{const g=new TH.CylinderGeometry(r,r,l,n||6,1,true);g.rotateZ(PI/2);g.translate(x,y,z);return g;};
const mtx=(x,y,z,ry)=>new TH.Matrix4().makeRotationY(ry||0).setPosition(x||0,y||0,z||0);
/* ---------- pictures ---------- */
const dot=c=>{const k=document.createElement('canvas');k.width=k.height=2;const g=k.getContext('2d');g.fillStyle=c;g.fillRect(0,0,2,2);return k;};
function pic(key,o){o=o||{};if(BUNKER.tex[key])return BUNKER.tex[key];const t=new TH.Texture(dot(o.c||'#808080'));t.encoding=o.srgb?TH.sRGBEncoding:TH.LinearEncoding;if(o.rep)t.wrapS=t.wrapT=TH.RepeatWrapping;if(o.noflip)t.flipY=false;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());t._shared=true;t.needsUpdate=true;return BUNKER.tex[key]=t;}
const fillPic=(key,src)=>new Promise(ok=>{const t=BUNKER.tex[key];if(!t||t._full)return ok();const i=new Image();i.onload=()=>{t.image=i;t._full=true;t.needsUpdate=true;ok();};i.onerror=()=>ok();i.src=src;});
function cv(key,w,h,f,o){if(BUNKER.tex[key])return BUNKER.tex[key];const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new TH.CanvasTexture(c);t.encoding=TH.sRGBEncoding;t.anisotropy=4;if(o&&o.rep)t.wrapS=t.wrapT=TH.RepeatWrapping;t._shared=true;return BUNKER.tex[key]=t;}
const scuff=(g,W,H,n,s)=>{const r=mulberry(s);for(let i=0;i<n;i++){g.fillStyle='rgba(0,0,0,'+(r()*.22)+')';const x=r()*W,y=r()*H;g.fillRect(x,y,1+r()*r()*40,1+r()*3);g.fillStyle='rgba(190,196,204,'+(r()*.20)+')';g.fillRect(r()*W,r()*H,1+r()*16,1+r()*2);}};
const TX={
  haz:()=>cv('haz',128,128,(g,W,H)=>{g.fillStyle='#16181b';g.fillRect(0,0,W,H);g.fillStyle='#e6a81c';for(let i=-2;i<4;i++){g.beginPath();g.moveTo(i*64,H);g.lineTo(i*64+32,H);g.lineTo(i*64+32+W,0);g.lineTo(i*64+W,0);g.fill();}scuff(g,W,H,120,3);},{rep:1}),
  cont:()=>cv('cont',256,256,(g,W,H)=>{for(let i=0;i<16;i++){const q=g.createLinearGradient(i*16,0,i*16+16,0);q.addColorStop(0,'#5b6a78');q.addColorStop(.25,'#8b9cab');q.addColorStop(.5,'#6f8090');q.addColorStop(.75,'#3a4650');q.addColorStop(1,'#5b6a78');g.fillStyle=q;g.fillRect(i*16,0,16,H);}scuff(g,W,H,260,7);g.fillStyle='#22282e';g.fillRect(0,0,W,14);g.fillRect(0,H-14,W,14);g.fillRect(0,0,12,H);g.fillRect(W-12,0,12,H);g.fillStyle='rgba(240,244,248,.85)';g.font='bold 40px "Chakra Petch",sans-serif';g.textAlign='center';g.fillText('US 07',128,120);g.fillStyle='#e6a81c';g.fillRect(40,150,176,7);}),
  star:()=>cv('star',512,512,(g,W,H)=>{g.clearRect(0,0,W,H);g.globalAlpha=.92;g.fillStyle='#e8edf2';g.fillRect(16,196,480,120);g.fillStyle='#22406e';g.beginPath();g.arc(256,256,150,0,7);g.fill();g.fillStyle='#b23a34';g.fillRect(16,238,92,36);g.fillRect(404,238,92,36);g.fillStyle='#eef3f8';g.beginPath();for(let i=0;i<10;i++){const a=-PI/2+i*PI/5,r=i%2?56:142;g.lineTo(256+Math.cos(a)*r,256+Math.sin(a)*r);}g.fill();g.globalAlpha=1;g.globalCompositeOperation='destination-out';const r=mulberry(5);for(let i=0;i<420;i++){g.fillStyle='rgba(0,0,0,'+r()*.5+')';g.fillRect(r()*W,r()*H,1+r()*22,1+r()*3);}})
};
function sign(big,small,c){return cv('sg'+big+small,768,192,(g,W,H)=>{g.fillStyle='#12161a';g.fillRect(0,0,W,H);g.fillStyle=c;g.fillRect(0,0,150,H);g.strokeStyle=c;g.lineWidth=6;g.strokeRect(3,3,W-6,H-6);g.fillStyle='#12161a';g.textAlign='center';g.textBaseline='middle';g.font='bold 128px "Chakra Petch",sans-serif';g.fillText(big,76,102);g.fillStyle='#eef3f8';g.textAlign='left';g.font='bold 74px "Noto Sans KR","Malgun Gothic",sans-serif';g.fillText(small,186,100);scuff(g,W,H,90,big.charCodeAt(0));});}
/* ---------- baked light ---------- */
const U={lm:{value:null},ls:{value:new TH.Vector2(1/112,1/84)},k:{value:1.22}};BUNKER.U=U;
function lit(m,o){o=o||{};const low=m.isMeshLambertMaterial;m.onBeforeCompile=s=>{s.uniforms.uLM=U.lm;s.uniforms.uLs=U.ls;s.uniforms.uLK=U.k;s.uniforms.uT=BUNKER.time;
    s.vertexShader='varying vec3 vWp,vWn;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n{vec4 q=vec4(transformed,1.);vec3 nn=objectNormal;\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;nn=mat3(instanceMatrix)*nn;\n#endif\nvWp=(modelMatrix*q).xyz;vWn=mat3(modelMatrix)*nn;}');
    s.fragmentShader='varying vec3 vWp,vWn;uniform sampler2D uLM;uniform vec2 uLs;uniform float uLK,uT;\n'+(o.floor?s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n{float a=dot(diffuseColor.rgb,vec3(.333));diffuseColor.rgb=mix(vec3(.118,.130,.146),diffuseColor.rgb,.62);vec2 e=abs(fract(vWp.xz/4.)-.5)*4.;float j=smoothstep(1.985,1.996,max(e.x,e.y));diffuseColor.rgb*=1.-.55*j;}'):s.fragmentShader)
      .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n'+(o.glow?'{vec3 c=pow(max(diffuseColor.rgb,0.),vec3(1./2.2));float k='+o.glow+';totalEmissiveRadiance+=diffuseColor.rgb*k;}':''))
      .replace('#include <aomap_fragment>',`#include <aomap_fragment>
      {vec3 wn=normalize(vWn);vec3 lm=texture2D(uLM,(vWp.xz+wn.xz*.45)*uLs+.5).rgb;lm*=lm*4.*uLK;${o.own?'lm=mix(vec3(dot(lm,vec3(.333))),lm,.35)*.75;':''}float lu=dot(lm,vec3(.3,.5,.2));
       float f=wn.y>.6?1.:wn.y<-.6?${o.ceil||'.45'}:mix(.58,1.06,smoothstep(0.,2.4,vWp.y))*mix(1.,.66,smoothstep(3.6,${o.top||'6.'},vWp.y));
       ${low?'reflectedLight.indirectDiffuse=diffuseColor.rgb*lm*f;reflectedLight.directDiffuse*=min(.5,lu*.9);':`vec3 pn=inverseTransformDirection(normal,viewMatrix),Ld=normalize(vec3(.30,.85,.22)+wn*.55);f*=clamp((.30+.70*dot(pn,Ld))/(.30+.70*dot(wn,Ld)),.25,1.9);
       reflectedLight.indirectDiffuse=diffuseColor.rgb*(1.-metalnessFactor)*lm*f;reflectedLight.directDiffuse*=min(.55,lu*1.0);reflectedLight.indirectSpecular*=min(1.7,.22+lu*1.5)*mix(vec3(1.),lm/max(lu,.02),.6);reflectedLight.directSpecular*=min(.8,lu*1.4);`}}`);};
  m.customProgramCacheKey=()=>'bunk'+(o.glow||'')+(o.ceil||'')+(o.top||'')+(o.floor||'')+(o.own||'');return m;}
BUNKER.lit=lit;
/* ---------- materials ---------- */
function mats(low){const M={};
  const std=(c,o)=>{o=o||{};const p={color:lin(c)};if(o.k)p.color.multiplyScalar(o.k);if(o.map)p.map=o.map;if(o.side)p.side=o.side;if(low)return lit(new TH.MeshLambertMaterial(p),o);p.roughness=o.r==null?.7:o.r;p.metalness=o.m||0;if(o.nm)p.normalMap=o.nm;const m=new TH.MeshStandardMaterial(p);if(o.nm)m.normalScale.set(o.ns||1,o.ns||1);m.envMapIntensity=o.env==null?1:o.env;return lit(m,o);};
  const t=(n,c,o)=>std(c,Object.assign({map:pic('t_'+n,{srgb:1,rep:1}),nm:low?null:pic('n_'+n,{rep:1,c:'#8080ff'})},o||{}));
  M.floor=t('floor',0x8f9aa6,{r:.30,k:1.02,env:1.5,ns:.55,floor:1});M.wall=t('wall',0xd3d8dc,{r:.86,k:1.2});M.corr=t('corr',0x8e9ba8,{r:.6,m:.12,k:1.5,top:'40.'});M.ceil=t('corr',0x8a96a2,{r:.75,m:.05,k:1.25,ceil:'.62'});
  M.paN=t('plate',0x7f9076,{r:.55,k:1.7});M.paA=t('plate',0x4a9cc8,{r:.5,k:1.75});M.paB=t('plate',0xe0aa3c,{r:.5,k:1.6});M.paC=t('plate',0xd8763c,{r:.5,k:1.7});
  M.steel=t('plate',0x8a96a3,{r:.48,m:.25,k:1.5,top:'40.'});M.dark=t('plate',0x55616c,{r:.5,m:.2,k:1.35,top:'40.'});M.tread=t('tread',0xa4afba,{r:.45,m:.3,k:1.5});M.conc=t('floor',0xb4babf,{r:.85,k:1.25});
  M.pipR=std(0x8c2f26,{r:.45,m:.3});M.pipG=std(0x808c97,{r:.4,m:.55});M.pipY=std(0xb98a26,{r:.5,m:.3});M.yel=std(0xd9a021,{r:.6});
  M.haz=std(0xffffff,{map:TX.haz(),r:.6});M.cont=std(0xffffff,{map:TX.cont(),r:.55,m:.25});
  const gl=(c,k)=>new TH.MeshBasicMaterial({color:lin(c).multiplyScalar(k||1)});M.lW=gl(0xf2fbff,2.2);M.lO=gl(0xffe2b0,2.2);M.lC=gl(0x7fe6ff,2.0);M.lR=gl(0xff4a3a,2.0);M.scr=gl(0x62c8ff,1.4);
  return M;}
/* ---------- the big machines (Meshy) ---------- */
const PROP={cage:{s:2.75,glow:'smoothstep(.22,.42,min(c.g,c.b)-c.r)*smoothstep(.5,.75,c.b)*5.',own:1},rig:{s:3.36},door:{},dropship:{s:6.6,k:2.3},mecS:{k:.92},core:{s:3.4,glow:'smoothstep(.18,.42,c.r-c.b)*smoothstep(.55,.85,c.r)*2.2'},console:{s:1.9,glow:'smoothstep(.17,.26,c.b-c.r)*smoothstep(.40,.52,c.b)*2.6'},crates:{},vent:{s:1.7}};
function geoOf(n){if(BUNKER.geo[n])return BUNKER.geo[n];const d=RLB.a.m[n],u=b64bytes(d.b),c=d.nv,p=new Uint16Array(u.buffer,0,c*3),q=new Int8Array(u.buffer,c*6,c*4),w=new Uint16Array(u.buffer,c*10,c*2),ix=new Uint16Array(u.buffer.slice(c*14,c*14+d.ni*2));
  const P=new Float32Array(c*3),N=new Float32Array(c*3),V=new Float32Array(c*2);for(let i=0;i<c;i++){for(let k=0;k<3;k++){P[i*3+k]=d.lo[k]+p[i*3+k]/65535*(d.hi[k]-d.lo[k]);N[i*3+k]=q[i*4+k]/127;}V[i*2]=w[i*2]/65535;V[i*2+1]=w[i*2+1]/65535;}
  const g=new TH.BufferGeometry();g.setAttribute('position',new TH.BufferAttribute(P,3));g.setAttribute('normal',new TH.BufferAttribute(N,3));g.setAttribute('uv',new TH.BufferAttribute(V,2));g.setIndex(new TH.BufferAttribute(ix,1));g.computeBoundingSphere();g._shared=true;g.userData={lo:d.lo,hi:d.hi};return BUNKER.geo[n]=g;}
const propMat={};
function matOf(n,low,tint){const k=n+low+(tint||'');if(propMat[k])return propMat[k];const map=pic('p_'+n,{srgb:1,noflip:1});let m;const c=tint?lin(tint):new TH.Color(1,1,1);c.multiplyScalar(1.55*(PROP[n].k||1));
  if(low)m=new TH.MeshLambertMaterial({map,color:c,side:TH.DoubleSide});else{m=new TH.MeshStandardMaterial({map,color:c,normalMap:pic('pn_'+n,{noflip:1,c:'#8080ff'}),roughnessMap:pic('pa_'+n,{noflip:1,c:'#00a040'}),metalnessMap:pic('pa_'+n,{noflip:1}),roughness:1,metalness:.75,side:TH.DoubleSide});m.normalScale.set(1,-1);m.envMapIntensity=1.3;}
  lit(m,{glow:PROP[n].glow,own:PROP[n].own,top:'40.'});m._shared=true;return propMat[k]=m;}
BUNKER.load=function(low){
  const fill=(o,pre)=>Object.keys(o).map(k=>fillPic((k.startsWith('t_')?(pre==='t'?k:'n_'+k.slice(2)):({t:'p_',n:'pn_',a:'pa_'})[pre]+k),o[k]));
  if(!BUNKER.ready)BUNKER.ready=(window.RLB&&RLB.a?Promise.resolve():loadScriptP(ASSET_BASE+'mb_bunker.js')).then(()=>new Promise(ok=>{const i=new Image();i.onload=()=>{const t=U.lm.value;t.image=i;t.needsUpdate=true;ok();};i.onerror=()=>ok();i.src=RLB.a.lm;})).catch(e=>{console.warn('bunker',e);BUNKER.ready=null;throw e;});
  if(!low&&!BUNKER.readyN)BUNKER.readyN=(window.RLB&&RLB.n?Promise.resolve():loadScriptP(ASSET_BASE+'mb_bunker_n.js')).catch(e=>{console.warn('bunker n',e);BUNKER.readyN=null;});
  return BUNKER.ready.then(()=>{BUNKER.fillA=()=>Promise.all(fill(RLB.a.t,'t'));BUNKER.fillN=()=>BUNKER.readyN?BUNKER.readyN.then(()=>RLB.n?Promise.all(fill(RLB.n.n,'n').concat(fill(RLB.n.a,'a'))):0):Promise.resolve();});};
/* ---------- the build ---------- */
BUNKER.build=function(T,MD,R){
  const low=gfxLow,high=!low&&gfxQual()==='high',M=mats(low),P={},put=(k,g,m)=>{if(m)g.applyMatrix4(m);(P[k]||(P[k]=[])).push(g);return g;},G=mapGroup;BUNKER.M=M;
  if(!U.lm.value){const t=new TH.Texture(dot('#58585c'));t.flipY=false;t.encoding=TH.LinearEncoding;t._shared=true;t.needsUpdate=true;U.lm.value=t;}U.ls.value.set(1/(MW*2),1/(MDp*2));
  const WH=6,zoneAt=(x,z)=>META.zones.find(q=>x>q.x0-.2&&x<q.x1+.2&&z>q.z0-.2&&z<q.z1+.2);
  const paintOf=(x,z)=>{if(z>-9.5)return 'paN';const a=Math.abs(x);return a<13.9?'paB':a>19.1?(x<0?'paA':'paC'):'paN';};
  /* walls */
  const wallRun=(L,m,o)=>{ // one face along X, looking to +Z, its foot at the origin
    const y0=1.15;{const g=new TH.PlaneGeometry(L,WH-y0);const u=g.attributes.uv;for(let i=0;i<4;i++)u.setXY(i,u.getX(i)*L/4+o.u,u.getY(i)*(WH-y0)/4);put('wall',g.translate(0,y0+(WH-y0)/2,0),m);}
    {const g=new TH.PlaneGeometry(L,y0);const u=g.attributes.uv;for(let i=0;i<4;i++)u.setXY(i,u.getX(i)*L/2.4+o.u,u.getY(i)*y0/2.4);put(o.pa,g.translate(0,y0/2,.012),m);}
    put('dark',box(L,.10,.06,0,y0+.02,.02,1),m);put('dark',box(L,.16,.07,0,.08,.02,1),m);
    if(L>4.6&&!o.bare){const n=Math.max(1,Math.round(L/5));for(let i=0;i<n;i++){const x=((i+.5)/n-.5)*L;put('steel',box(.30,WH,.20,x,WH/2,.08,1.2),m);if(!low)put('dark',box(.44,.34,.26,x,.17,.10,1.2),m);}}
    if(L>2.4){const pp=low?[['pipG',5.42,.10]]:[['pipR',5.66,.085],['pipG',5.38,.11],['pipY',5.13,.05]];pp.forEach(([k,y,r],i)=>{const g=cylX(r,L,0,y,.20+r*.3,low?5:7);g.index&&0;put(k,g,m);});if(!low){const n=Math.max(1,Math.round(L/2.6));for(let i=0;i<n;i++)put('dark',box(.07,.86,.24,((i+.5)/n-.5)*L,5.40,.13),m);}}};
  BOXES.filter(b=>b.static&&b.brk==null&&b.door==null&&b.h<7).forEach((b,bi)=>{const {x0,x1,z0,z1,h}=b;
    if(b.mat==='W'){const sx=b.w>=b.d,L=sx?b.w:b.d,t=(sx?b.d:b.w)/2;
      for(const s of[1,-1]){const a=sx?(s>0?0:PI):(s>0?PI/2:-PI/2),px=sx?b.cx:b.cx+s*t,pz=sx?b.cz+s*t:b.cz;wallRun(L,mtx(px,0,pz,a),{u:R()*3,pa:paintOf(px+(sx?0:s*.8),pz+(sx?s*.8:0)),bare:L<3});}
      // the narrow ends
      for(const s of[1,-1]){const a=sx?(s>0?PI/2:-PI/2):(s>0?0:PI),g=new TH.PlaneGeometry(t*2,WH);const u=g.attributes.uv;for(let i=0;i<4;i++)u.setXY(i,u.getX(i)*.25,u.getY(i)*1.5);put('wall',g.translate(0,WH/2,0),mtx(sx?b.cx+s*L/2:b.cx,0,sx?b.cz:b.cz+s*L/2,a));}
      return;}
    if(b.mat==='W2')return;            // standing machines bring their own models
    if(b.mat==='STEP'){put('tread',box(b.w,h,b.d,b.cx,h/2,b.cz,1.2));put('yel',box(b.w+.012,.045,b.d+.012,b.cx,h-.05,b.cz));return;}
    if(b.mat==='PLAT'){if(h<.5)return;put('steel',box(b.w,h-.12,b.d,b.cx,(h-.12)/2,b.cz,1.6));put('haz',box(b.w+.05,.16,b.d+.05,b.cx,h-.16,b.cz,.6));put('tread',box(b.w+.06,.10,b.d+.06,b.cx,h-.05,b.cz,1.2));rails(b);return;}
    if(h>2.5&&Math.min(b.w,b.d)>2){ // container
      const g=new TH.BoxGeometry(b.w,h,b.d);put('cont',g.translate(b.cx,h/2,b.cz));for(const x of[x0,x1])for(const z of[z0,z1])put('dark',box(.16,h+.03,.16,x-Math.sign(x-b.cx)*.06,h/2,z-Math.sign(z-b.cz)*.06,1));put('dark',box(b.w+.04,.12,b.d+.04,b.cx,h-.04,b.cz,1));return;}
    if(b.mat==='METAL'&&h<1.5){ // concrete barrier with a warning band
      const sx=b.w>=b.d,L=sx?b.w:b.d,D=sx?b.d:b.w,m=mtx(b.cx,0,b.cz,sx?0:PI/2);const s=new TH.Shape();s.moveTo(-D/2,0);s.lineTo(D/2,0);s.lineTo(D/2,.28);s.lineTo(D*.30,.62);s.lineTo(D*.26,h);s.lineTo(-D*.26,h);s.lineTo(-D*.30,.62);s.lineTo(-D/2,.28);s.closePath();const g=new TH.ExtrudeGeometry(s,{depth:L,bevelEnabled:false});g.rotateY(PI/2);g.translate(-L/2,0,0);put('conc',uvBox(g,2),m);
      for(const e of[1,-1]){const q=new TH.PlaneGeometry(L*.96,.34);const u=q.attributes.uv;for(let i=0;i<4;i++)u.setX(i,u.getX(i)*L/.5);if(e<0)q.rotateY(PI);put('haz',q.translate(0,1.02,e*(D*.275+.012)),m);}}
  });
  function rails(b){const {x0,x1,z0,z1,h}=b;const stair=(x,z)=>BOXES.some(o=>o.mat==='STEP'&&x>o.x0-.6&&x<o.x1+.6&&z>o.z0-.6&&z<o.z1+.6),inner=(x,z)=>!BOXES.some(o=>o!==b&&o.static&&o.h>=4&&x>o.x0-.4&&x<o.x1+.4&&z>o.z0-.4&&z<o.z1+.4);
    [[x0,z0,x1,z0],[x1,z0,x1,z1],[x1,z1,x0,z1],[x0,z1,x0,z0]].forEach(([ax,az,bx,bz])=>{const cx=(ax+bx)/2,cz=(az+bz)/2;if(!inner(cx,cz))return;const L=Math.hypot(bx-ax,bz-az),n=Math.max(1,Math.round(L/1.4)),al=ax!==bx;
      for(let k=0;k<=n;k++){const x=lerp(ax,bx,k/n),z=lerp(az,bz,k/n);if(!stair(x,z))put('yel',box(.07,.95,.07,x,h+.47,z));}
      for(let k=0;k<n;k++){const xa=lerp(ax,bx,k/n),za=lerp(az,bz,k/n),xb=lerp(ax,bx,(k+1)/n),zb=lerp(az,bz,(k+1)/n);if(stair((xa+xb)/2,(za+zb)/2))continue;const X=(xa+xb)/2,Z=(za+zb)/2,l=L/n;for(const [y,t]of[[h+.93,.07],[h+.50,.045]])put('yel',al?box(l,t,.06,X,y,Z):box(.06,t,l,X,y,Z));}});}
  /* outer walls */
  [[0,-MDp+.5,MW*2-1,0],[0,MDp-.5,MW*2-1,PI],[-MW+.5,0,MDp*2-1,PI/2],[MW-.5,0,MDp*2-1,-PI/2]].forEach(([x,z,L,a])=>wallRun(L,mtx(x,0,z,a),{u:0,pa:'paN'}));
  /* floor */
  {const g=new TH.PlaneGeometry(MW*2,MDp*2);const u=g.attributes.uv;for(let i=0;i<4;i++)u.setXY(i,u.getX(i)*MW*2/5,u.getY(i)*MDp*2/5);g.rotateX(-PI/2);const f=new TH.Mesh(g,M.floor);f.receiveShadow=true;G.add(f);BUNKER.floor=f;}
  /* ceilings: high halls and low corridors */
  {const C=new GeoBuilder(),X=[-MW+.5,MW-.5],Z=[-MDp+.5,MDp-.5];META.zones.forEach(q=>{X.push(q.x0,q.x1);Z.push(q.z0,q.z1);});X.sort((a,b)=>a-b);Z.sort((a,b)=>a-b);const dn=(x0,z0,x1,z1,y)=>C.quad([x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1],0,-1,0,[[x0/3,z0/3],[x1/3,z0/3],[x1/3,z1/3],[x0/3,z1/3]]);
    for(let i=0;i<X.length-1;i++)for(let j=0;j<Z.length-1;j++){const a=X[i],b=X[i+1],c=Z[j],d=Z[j+1];if(b-a<.02||d-c<.02)continue;const cx=(a+b)/2,cz=(c+d)/2;if(META.zones.some(q=>cx>q.x0&&cx<q.x1&&cz>q.z0&&cz<q.z1))continue;dn(a,c,b,d,WH);}
    META.zones.forEach(q=>{dn(q.x0,q.z0,q.x1,q.z1,q.y);const H=q.y-WH,w=q.x1-q.x0,d=q.z1-q.z0,cx=(q.x0+q.x1)/2,cz=(q.z0+q.z1)/2;
      [[cx,q.z0,w,0],[cx,q.z1,w,PI],[q.x0,cz,d,PI/2],[q.x1,cz,d,-PI/2]].forEach(([x,z,L,a])=>{const m=mtx(x,0,z,a),g=new TH.PlaneGeometry(L,H);const u=g.attributes.uv;for(let i=0;i<4;i++)u.setXY(i,u.getX(i)*L/3,u.getY(i)*H/3);put('corr',g.translate(0,WH+H/2,0),m);put('dark',box(L,.34,.30,0,WH+.10,.10,1.2),m);if(!low){const n=Math.max(1,Math.round(L/5));for(let i=0;i<n;i++)put('steel',box(.26,H,.18,((i+.5)/n-.5)*L,WH+H/2,.07,1.2),m);}});
      const al=w>=d,n=Math.max(2,Math.round((al?w:d)/5.5));for(let i=0;i<n;i++){const t=(i+.5)/n-.5;put('dark',al?box(.26,.50,d,cx+t*w,q.y-.25,cz,1.2):box(w,.50,.26,cx,q.y-.25,cz+t*d,1.2));if(high)put('steel',al?box(.44,.07,d,cx+t*w,q.y-.50,cz,1.2):box(w,.07,.44,cx,q.y-.50,cz+t*d,1.2));}});
    const cm=C.mesh(M.ceil);cm.castShadow=false;cm.receiveShadow=false;G.add(cm);}
  /* lamps */
  META.lamps.forEach(([x,z,y,w,d,c])=>{const k=c[2]<.3?'lR':c[0]<.5?'lC':c[2]>1?'lW':'lO',big=y>6.5;put(k,box(w,.07,d,x,y-.02,z));put('dark',box(w+.16,.12,d+.16,x,y+.06,z));if(big){const q=zoneAt(x,z),top=q?q.y:y+.5;for(const s of[-1,1])put('dark',box(.05,top-y,.05,x+(w>d?s*w*.38:0),y+(top-y)/2,z+(w>d?0:s*d*.38)));}});
  if(!low){const K=new GeoBuilder();META.lamps.forEach(([x,z,y,w,d,c])=>{if(y<6.5)return;const r=2.6,a=w/2,b=d/2,lo=.3,A=[[x-a,y-.1,z-b],[x+a,y-.1,z-b],[x+a,y-.1,z+b],[x-a,y-.1,z+b]],B=[[x-a-r,lo,z-b-r],[x+a+r,lo,z-b-r],[x+a+r,lo,z+b+r],[x-a-r,lo,z+b+r]];for(let i=0;i<4;i++){const j=(i+1)%4;K.quad(B[i],B[j],A[j],A[i],0,0,1,[[0,0],[1,0],[1,1],[0,1]]);}});
    const cm=new TH.ShaderMaterial({transparent:true,depthWrite:false,side:TH.DoubleSide,blending:TH.AdditiveBlending,vertexShader:'varying vec2 u;varying float d;void main(){u=uv;vec4 p=modelViewMatrix*vec4(position,1.);d=-p.z;gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec2 u;varying float d;void main(){float a=pow(u.y,2.2)*smoothstep(0.,.42,u.x)*smoothstep(1.,.58,u.x)*.085*smoothstep(1.,7.,d);gl_FragColor=vec4(vec3(.80,.93,1.)*a,1.);}'});const m=K.mesh(cm);m.castShadow=m.receiveShadow=false;m.renderOrder=3;G.add(m);}
  /* door frames in every gap */
  META.gaps.forEach(([ax,p,a,b])=>{const c=(a+b)/2,w=b-a,m=ax==='x'?mtx(c,0,p,0):mtx(p,0,c,PI/2);for(const s of[-1,1]){put('steel',box(.26,WH,1.20,s*(w/2-.0),WH/2,0,1.2),m);for(const f of[1,-1]){const q=new TH.PlaneGeometry(.24,2.2);const u=q.attributes.uv;for(let i=0;i<4;i++)u.setY(i,u.getY(i)*5.5);if(f<0)q.rotateY(PI);put('haz',q.translate(s*(w/2-.0),1.1,f*.606),m);}}
    put('steel',box(w,.42,1.16,0,WH-.21,0,1.2),m);{const q=new TH.PlaneGeometry(w,.30);const u=q.attributes.uv;for(let i=0;i<4;i++)u.setX(i,u.getX(i)*w/.6);for(const f of[1,-1]){const e=q.clone();if(f<0)e.rotateY(PI);put('haz',e.translate(0,WH-.24,f*.588),m);}}
    {const q=new TH.PlaneGeometry(w-.3,.42);const u=q.attributes.uv;for(let i=0;i<4;i++)u.setX(i,u.getX(i)*w/.42);q.rotateX(-PI/2);put('haz',q.translate(0,.012,0),m);}});
  /* long ducts under the corridor ceilings */
  if(!low)for(const [x0,x1,z]of[[-55,55,18.6],[-55,-21,-6.6],[21,55,-6.6],[-55,55,-37.4]]){put('steel',box(x1-x0,.42,.62,(x0+x1)/2,5.72,z,1.4));const n=Math.round((x1-x0)/3);for(let i=0;i<n;i++)put('dark',box(.08,.50,.70,x0+(i+.5)/n*(x1-x0),5.72,z));}
  /* join it all up */
  for(const k in P){const g=merge(P[k]),m=new TH.Mesh(g,M[k]);const pic_=k[0]==='l'&&k.length===2||k==='haz';m.castShadow=!low&&['cont','conc','tread','yel'].includes(k);m.receiveShadow=!pic_;G.add(m);}
  /* signs */
  const SG=(t,x,y,z,ry,w,h,em)=>{const m=low||em?new TH.MeshBasicMaterial({map:t,transparent:!!em,color:em?new TH.Color(.8,.84,.9):new TH.Color(.85,.88,.92),depthWrite:!em}):lit(new TH.MeshStandardMaterial({map:t,roughness:.5,color:new TH.Color(1.6,1.6,1.6)}));const q=new TH.Mesh(new TH.PlaneGeometry(w,h),m);q.position.set(x,y,z);q.rotation.y=ry;G.add(q);};
  const cA='#4fb8e8',cB='#f0b430',cC='#ff8a3c',cN='#9fb0bd';
  for(const [b,s,c,x,z]of[['A','감옥 구역',cA,-39,-10.38],['B','수리장',cB,0,-10.38],['C','동력실',cC,39,-10.38],['A','감옥 구역',cA,-50.2,8.62],['A','감옥 구역',cA,-29.7,8.62],['◆','지휘실',cN,0,8.62],['C','동력실',cC,29.7,8.62],['C','동력실',cC,50.2,8.62],['A','감옥 구역',cA,-51.5,25.62],['A','감옥 구역',cA,-24.7,25.62],['B','수리장',cB,0,25.62],['C','동력실',cC,24.7,25.62],['C','동력실',cC,51.5,25.62]])SG(sign(b,s,c),x,z>20?6.9:4.98,z+.24,0,z>20?4.4:3.0,z>20?1.10:.75);
  for(const [b,s,c,x,z]of[['A','감옥 구역',cA,-27.5,-36.62],['B','수리장',cB,0,-36.62],['C','동력실',cC,27.5,-36.62]])SG(sign(b,s,c),x,4.98,z-.24,PI,3.0,.75);
  SG(TX.star(),0,9.4,41.26,PI,6.2,6.2,1);SG(sign('07','미국 지하기지',cN),0,9.9,25.76,0,8.4,2.1);
  /* machines arrive when their file is here */
  BUNKER.busy=true;BUNKER.load(low).then(()=>Promise.all([BUNKER.fillA(),BUNKER.fillN()])).then(()=>{BUNKER.busy=false;}).catch(()=>{BUNKER.busy=false;});
  BUNKER.ready&&BUNKER.ready.then(()=>{if(mapGroup!==G)return;machines(G,low,high,R);}).catch(()=>{});
};
function add(G,n,low,x,y,z,ry,s,tint){const m=new TH.Mesh(geoOf(n),matOf(n,low,tint));m.position.set(x,y,z);m.rotation.y=ry||0;if(Array.isArray(s))m.scale.set(s[0],s[1],s[2]);else m.scale.setScalar(s);m.castShadow=!low;m.receiveShadow=true;G.add(m);return m;}
function machines(G,low,high,R){
  const foot=(n,s)=>-RLB.a.m[n].lo[1]*s;
  add(G,'cage',low,-34,foot('cage',2.75),-23.5,0,2.75);add(G,'rig',low,0,foot('rig',3.36)-.15,-24,0,3.36);add(G,'core',low,34,foot('core',3.4),-23.5,0,3.4);
  for(const s of[-1,1])add(G,'dropship',low,s*33,foot('dropship',6.6),34,-PI/2,6.6);
  add(G,'console',low,-3.9,1.5+foot('console',1.9),-1.5,0,[1.9,1.9,1.9]);add(G,'console',low,3.9,1.5+foot('console',1.9),-1.5,PI,[1.9,1.9,1.9]);
  // closed gate behind the defenders, fans and pipes high on the walls
  add(G,'door',low,0,foot('door',3.3),-41.3,0,3.3);
  const V=[[-10,8.6,0],[10,8.6,0],[-34,8.6,0],[34,8.6,0],[-30,-10.4,0],[30,-10.4,0],[-9,-10.4,0],[9,-10.4,0],[-40,-36.6,PI],[40,-36.6,PI],[-34,7.4,PI],[34,7.4,PI],[-20.6,-29,-PI/2],[20.6,-29,PI/2],[-47.4,-17,PI/2],[47.4,-17,-PI/2],[-12,24.4,PI],[12,24.4,PI],[-12.9,-22,PI/2],[12.9,-22,-PI/2]];
  const inst=(n,L,tint)=>{const g=geoOf(n),im=new TH.InstancedMesh(g,matOf(n,low,tint),L.length);L.forEach((m,i)=>im.setMatrixAt(i,m));im.castShadow=!low;im.receiveShadow=true;im.frustumCulled=false;G.add(im);return im;};
  inst('vent',(low?V.filter((v,i)=>i%2===0):V).map(([x,z,a])=>new TH.Matrix4().compose(new TH.Vector3(x+Math.sin(a)*.20,3.55,z+Math.cos(a)*.20),new TH.Quaternion().setFromAxisAngle(new TH.Vector3(0,1,0),a),new TH.Vector3(1.6,1.6,1.6))));
  const C=BOXES.filter(b=>b.static&&b.mat==='WOOD'),d=RLB.a.m.crates,ex=[0,1,2].map(k=>d.hi[k]-d.lo[k]);
  const mk=b=>{const r=mulberry(Math.round(b.cx*31+b.cz*17)+900),al=b.w>=b.d,a=(al?0:PI/2)+(r()<.5?PI:0),w=al?b.w:b.d,e=al?b.d:b.w;return new TH.Matrix4().compose(new TH.Vector3(b.cx,b.h/2-(d.hi[1]+d.lo[1])/2*b.h/ex[1],b.cz),new TH.Quaternion().setFromAxisAngle(new TH.Vector3(0,1,0),a),new TH.Vector3(w*.98/ex[0],b.h/ex[1],e*.98/ex[2]));};
  inst('crates',C.map(mk));
  // the field that keeps the prisoner in
  const fm=new TH.ShaderMaterial({uniforms:{t:BUNKER.time},transparent:true,depthWrite:false,side:TH.DoubleSide,blending:TH.AdditiveBlending,vertexShader:'varying vec2 u;varying vec3 n,v;void main(){u=uv;n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);v=-p.xyz;gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec2 u;varying vec3 n,v;uniform float t;void main(){float f=pow(1.-abs(dot(normalize(n),normalize(v))),1.6);float l=smoothstep(.46,.5,abs(fract(u.y*14.-t*.35)-.5));float h=smoothstep(.45,.5,abs(fract(u.x*36.+step(.5,fract(u.y*7.))*.5)-.5));float e=smoothstep(0.,.08,u.y)*smoothstep(1.,.92,u.y);gl_FragColor=vec4(vec3(.18,.72,1.)*(.10+.55*f+.16*l+.10*h)*e*(.9+.1*sin(t*9.)),1.);}'});
  const fd=new TH.Mesh(new TH.CylinderGeometry(1.62,1.62,3.1,40,1,true),fm);fd.position.set(-34,2.28,-23.5);fd.onBeforeRender=()=>{BUNKER.time.value=performance.now()/1000%1000;};G.add(fd);BUNKER.field=fd;
  // the prisoner: KR2.0, arms held by the field, lights almost out
  {const g=new TH.Group(),bm=lit(low?new TH.MeshLambertMaterial({color:lin(0x46525f)}):new TH.MeshStandardMaterial({color:lin(0x3a4653),metalness:.35,roughness:.34}),{own:1,top:'40.'}),jm=new TH.MeshBasicMaterial({color:lin(0x2b7fd0)}),c0=lin(0x3d9df0);const a=new TH.Mesh(geoOf('krB'),bm),b=new TH.Mesh(geoOf('krJ'),jm);a.castShadow=!low;g.add(a,b);
    b.onBeforeRender=()=>{const t=BUNKER.time.value,k=.20+.16*Math.sin(t*1.3)+(Math.sin(t*23)*Math.sin(t*3.1)>.72?.25:0);jm.color.copy(c0).multiplyScalar(Math.max(.05,k));};
    const tm=new TH.MeshBasicMaterial({color:lin(0x7fe6ff),transparent:true,opacity:.8,blending:TH.AdditiveBlending,depthWrite:false});for(const s of[-1,1])for(const [y0,y1]of[[1.90,2.20],[1.94,1.72]]){const p=new TH.Vector3(s*1.0,y0,-.13),q=new TH.Vector3(s*1.50,y1,0),d=q.clone().sub(p),m=new TH.Mesh(new TH.CylinderGeometry(.022,.022,d.length(),6),tm);m.position.copy(p).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(new TH.Vector3(0,1,0),d.normalize());g.add(m);}
    g.position.set(-34,.585,-23.5);g.rotation.y=PI;G.add(g);BUNKER.kr=g;}
  // the one under repair
  BUNKER.mec=add(G,'mecS',low,0,.33,-24,PI,1);
  if(BUNKER.extra)BUNKER.extra(G,low,high);
  if(typeof applyShadowSettings==='function')applyShadowSettings();
}
// a wall that gives way: old concrete, rusty bars showing through
BUNKER.brkMat=()=>{const t=cv('brk',512,512,(g,W,H)=>{const r=mulberry(44);g.fillStyle='#7d858c';g.fillRect(0,0,W,H);for(let i=0;i<260;i++){const x=r()*W,y=r()*H,s=10+r()*60,q=g.createRadialGradient(x,y,0,x,y,s);q.addColorStop(0,r()<.5?'rgba(40,44,48,.20)':'rgba(190,196,200,.16)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(x-s,y-s,s*2,s*2);}
    g.fillStyle='#23282c';g.beginPath();for(let i=0;i<22;i++){const a=i/22*TAU,d=78+r()*64;g.lineTo(256+Math.cos(a)*d*1.3,250+Math.sin(a)*d);}g.fill();g.strokeStyle='#8a4a2a';g.lineWidth=7;for(let i=0;i<6;i++){g.beginPath();g.moveTo(150+i*42,150);g.lineTo(146+i*42+r()*8,350);g.stroke();}for(let i=0;i<4;i++){g.beginPath();g.moveTo(140,175+i*48);g.lineTo(372,171+i*48+r()*8);g.stroke();}
    g.strokeStyle='rgba(16,18,20,.8)';for(let i=0;i<13;i++){let a=i/13*TAU+r()*.3,x=256+Math.cos(a)*120,y=250+Math.sin(a)*95;g.lineWidth=2+r()*3;g.beginPath();g.moveTo(x,y);for(let k=0;k<7;k++){a+=(r()-.5)*.7;x+=Math.cos(a)*26;y+=Math.sin(a)*26;g.lineTo(x,y);}g.stroke();}});
  return gfxLow?lit(new TH.MeshLambertMaterial({map:t,color:new TH.Color(1.5,1.5,1.5)})):lit(new TH.MeshStandardMaterial({map:t,roughness:.95,color:new TH.Color(1.5,1.5,1.5)}));};
/* blast door for the buttons: drops from the lintel */
BUNKER.gate=function(b){const g=new TH.Group(),low=gfxLow,G=mapGroup;const p=new TH.Mesh(new TH.BoxGeometry(b.w,b.h,b.d*.5),BUNKER.M.dark);p.position.y=-b.h/2;g.add(p);BUNKER.load(low).then(()=>{if(mapGroup!==G)return;const d=RLB.a.m.door,m=new TH.Mesh(geoOf('door'),matOf('door',low));m.scale.set(b.w/(d.hi[0]-d.lo[0]),b.h/(d.hi[1]-d.lo[1]),b.d*1.02/(d.hi[2]-d.lo[2]));m.position.y=-b.h/2;m.castShadow=!low;g.add(m);p.visible=false;}).catch(()=>{});return g;};
// reflections: rows of lamps in a dark hall
BUNKER.env=function(g){const W=256,H=128;let q=g.createLinearGradient(0,0,0,H);q.addColorStop(0,'#56636f');q.addColorStop(.42,'#5d6a75');q.addColorStop(.52,'#333b43');q.addColorStop(1,'#22282d');g.fillStyle=q;g.fillRect(0,0,W,H);const blob=(x,y,r,c)=>{const k=g.createRadialGradient(x,y,0,x,y,r);k.addColorStop(0,c);k.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=k;g.fillRect(x-r,y-r,r*2,r*2);};for(let i=0;i<8;i++)blob(i*32+16,22+(i%2)*10,20,'rgba(226,242,255,.85)');blob(74,50,13,'rgba(255,180,100,.6)');blob(194,52,11,'rgba(255,180,100,.5)');blob(22,52,12,'rgba(120,210,255,.55)');blob(142,52,12,'rgba(120,210,255,.5)');};
})();
