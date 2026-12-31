'use strict';
/* ================= TEMPLE: the 단풍 사원 map, built the way the promo film's temple is built =================
   Only pictures change here: walls, crates and paths stay exactly where the map data puts them.
   Three weights: low (디벗, no shadows), mid, high. Materials: Poly Haven CC0. */
const TEMPLE={tex:{},time:{value:0},busy:false};
(function(){
const TH=THREE,PI=Math.PI,TAU=PI*2;
const lin=h=>new TH.Color(h).convertSRGBToLinear();
/* ---------- geometry helpers ---------- */
function uvBox(g,s){const p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv;for(let i=0;i<p.count;i++){const ax=Math.abs(n.getX(i)),ay=Math.abs(n.getY(i)),az=Math.abs(n.getZ(i));if(ay>=ax&&ay>=az)u.setXY(i,p.getX(i)/s,p.getZ(i)/s);else if(ax>az)u.setXY(i,p.getZ(i)/s,p.getY(i)/s);else u.setXY(i,p.getX(i)/s,p.getY(i)/s);}return g;}
function merge(L){let nv=0,ni=0,c=false;L.forEach(g=>{nv+=g.attributes.position.count;ni+=g.index?g.index.count:g.attributes.position.count;if(g.attributes.color)c=true;});
  const P=new Float32Array(nv*3),N=new Float32Array(nv*3),V=new Float32Array(nv*2),I=nv>65535?new Uint32Array(ni):new Uint16Array(ni);let a=0,b=0;
  L.forEach(g=>{const n=g.attributes.position.count;P.set(g.attributes.position.array,a*3);N.set(g.attributes.normal.array,a*3);if(g.attributes.uv)V.set(g.attributes.uv.array,a*2);if(g.index){const x=g.index.array;for(let i=0;i<x.length;i++)I[b++]=x[i]+a;}else for(let i=0;i<n;i++)I[b++]=i+a;a+=n;});
  const o=new TH.BufferGeometry();o.setAttribute('position',new TH.BufferAttribute(P,3));o.setAttribute('normal',new TH.BufferAttribute(N,3));o.setAttribute('uv',new TH.BufferAttribute(V,2));o.setIndex(new TH.BufferAttribute(I,1));return o;}
const box=(w,h,d,x,y,z,s)=>{const g=new TH.BoxGeometry(w,h,d);if(s)uvBox(g,s);g.translate(x||0,y||0,z||0);return g;};
const cyl=(r1,r2,h,x,y,z,n)=>{const g=new TH.CylinderGeometry(r1,r2,h,n||10);g.translate(x||0,y||0,z||0);return g;};
const mtx=(x,y,z,ry)=>new TH.Matrix4().makeRotationY(ry||0).setPosition(x||0,y||0,z||0);
// one slope of a tiled roof along X: from the ridge (z 0) down to the eaves (z run). Rolls of tiles are real geometry when o.sub>=3
function slope(w,run,rise,lift,o){o=o||{};const pitch=gfxLow?(lift>.2?1:3):o.pitch||.32,cols=Math.max(1,Math.round(w/pitch)),sub=o.sub||4,rows=o.rows||4,nx=cols*sub+1,ny=rows+1,P=[],V=[],I=[],hip=o.hip||0,pw=o.pow||1.28,amp=sub<3?0:1;
  for(let j=0;j<ny;j++){const k=j/rows;for(let i=0;i<nx;i++){const u=i/(nx-1)*2-1,c=Math.cos((i%sub)/sub*TAU),r=amp*(c>0?.07*Math.sqrt(c):-.03*Math.pow(-c,.7)),x=u*(w/2-hip*(1-k));
    P.push(x,rise*(1-Math.pow(k,pw))+lift*Math.pow(Math.abs(u),3)*Math.pow(k,2.2)+r*.9,k*run+(o.bow||0)*u*u*k+r*.45);V.push(x/.32,k*run/.32);}}
  for(let j=0;j<rows;j++)for(let i=0;i<nx-1;i++){const a=j*nx+i;I.push(a,a+nx,a+1,a+1,a+nx,a+nx+1);}
  const g=new TH.BufferGeometry();g.setAttribute('position',new TH.Float32BufferAttribute(P,3));g.setAttribute('uv',new TH.Float32BufferAttribute(V,2));g.setIndex(I);g.computeVertexNormals();return g;}
/* ---------- drawn pictures (made once, kept) ---------- */
function cv(key,w,h,f,o){if(TEMPLE.tex[key])return TEMPLE.tex[key];const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new TH.CanvasTexture(c);t.encoding=TH.sRGBEncoding;t.anisotropy=4;if(o&&o.rep)t.wrapS=t.wrapT=TH.RepeatWrapping;t._shared=true;return TEMPLE.tex[key]=t;}
const LC=[['#d8361a','#8e1408'],['#ef6a1e','#a83008'],['#f4a030','#b85a10'],['#b8201a','#5e0a0a']];
function leafAt(g,x,y,s,rot,c){const A=[-2.25,-1.5,-.75,0,.75,1.5,2.25],Ln=[.5,.78,.95,1.05,.95,.78,.5],Wd=[.1,.14,.17,.18,.17,.14,.1];g.save();g.translate(x,y);g.rotate(rot);g.beginPath();g.moveTo(0,.16*s);
  A.forEach((a,i)=>{const dx=Math.sin(a),dy=Math.cos(a),L=Ln[i]*s,w=Wd[i]*s;g.lineTo(dx*L*.45-dy*w,-(dy*L*.45+dx*w));g.lineTo(dx*L,-dy*L);g.lineTo(dx*L*.45+dy*w,-(dy*L*.45-dx*w));if(i<6){const m=(a+A[i+1])/2;g.lineTo(Math.sin(m)*.2*s,-Math.cos(m)*.2*s);}});g.closePath();
  const gr=g.createRadialGradient(0,0,s*.05,0,0,s);gr.addColorStop(0,c[1]);gr.addColorStop(.55,c[0]);gr.addColorStop(1,c[0]);g.fillStyle=gr;g.fill();g.strokeStyle=c[1];g.lineWidth=Math.max(1,s*.03);A.forEach((a,i)=>{g.beginPath();g.moveTo(0,0);g.lineTo(Math.sin(a)*Ln[i]*s*.92,-Math.cos(a)*Ln[i]*s*.92);g.stroke();});g.lineWidth=Math.max(1,s*.05);g.beginPath();g.moveTo(0,0);g.lineTo(s*.06,s*.6);g.stroke();g.restore();}
const TX={
  leaf:()=>cv('leaf',512,512,g=>{for(let i=0;i<4;i++)leafAt(g,(i%2)*256+128,(i>>1)*256+128,112,0,LC[i]);}),
  twig:low=>cv(low?'twigL':'twig',low?512:1024,low?512:1024,(g,W)=>{const r=mulberry(5),q=W/1024;g.scale(q,q);g.strokeStyle='#3a1c10';for(let k=0;k<7;k++){g.lineWidth=6-k*.4;g.beginPath();g.moveTo(512,560);const a=k/7*6.28+r();g.quadraticCurveTo(512+Math.cos(a)*180,540+Math.sin(a)*150,512+Math.cos(a)*380,512+Math.sin(a)*380);g.stroke();}
    const n=low?95:170;for(let i=0;i<n;i++){const a=r()*6.283,d=Math.sqrt(r())*430,c=LC[Math.floor(r()*4)];leafAt(g,512+Math.cos(a)*d,512+Math.sin(a)*d,(low?66:46)+r()*34,r()*6.28,c);}}),
  // plaster: v runs from the foot (0) to the eaves (1), so the shade under the roof and the splashed foot are painted in
  plas:()=>cv('plas',512,512,(g,W,H)=>{const r=mulberry(11);g.fillStyle='#f3ebdd';g.fillRect(0,0,W,H);for(let i=0;i<260;i++){const x=r()*W,y=r()*H,s=20+r()*90,b=r()<.5;const q=g.createRadialGradient(x,y,0,x,y,s);q.addColorStop(0,b?'rgba(190,170,140,.10)':'rgba(255,252,244,.13)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;for(const o of[-W,0,W]){g.save();g.translate(o,0);g.fillRect(x-s,y-s,s*2,s*2);g.restore();}}
    for(let i=0;i<70;i++){const x=r()*W,l=60+r()*220;const q=g.createLinearGradient(0,30,0,30+l);q.addColorStop(0,'rgba(120,96,70,.13)');q.addColorStop(1,'rgba(120,96,70,0)');g.fillStyle=q;g.fillRect(x,30,2+r()*5,l);}
    let q=g.createLinearGradient(0,0,0,H*.30);q.addColorStop(0,'rgba(48,26,30,.72)');q.addColorStop(.4,'rgba(60,34,34,.34)');q.addColorStop(1,'rgba(60,34,34,0)');g.fillStyle=q;g.fillRect(0,0,W,H*.3);
    q=g.createLinearGradient(0,H*.72,0,H);q.addColorStop(0,'rgba(110,84,60,0)');q.addColorStop(1,'rgba(92,66,46,.42)');g.fillStyle=q;g.fillRect(0,H*.72,W,H*.28);
    g.strokeStyle='rgba(120,100,80,.22)';for(let i=0;i<16;i++){let x=r()*W,y=r()*H;g.lineWidth=.6+r()*.8;g.beginPath();g.moveTo(x,y);for(let k=0;k<7;k++){x+=(r()-.5)*36;y+=r()*26;g.lineTo(x,y);}g.stroke();}},{rep:1}),
  tile:()=>cv('tile',32,64,(g,W,H)=>{const q=g.createLinearGradient(0,0,W,0);q.addColorStop(0,'#7d8794');q.addColorStop(.28,'#4b525c');q.addColorStop(.5,'#1d2026');q.addColorStop(.72,'#3c424b');q.addColorStop(1,'#7d8794');g.fillStyle=q;g.fillRect(0,0,W,H);g.fillStyle='rgba(0,0,0,.45)';g.fillRect(0,0,W,3);g.fillStyle='rgba(255,255,255,.08)';g.fillRect(0,4,W,3);},{rep:1}),
  win:()=>cv('win',256,256,(g,W,H)=>{const q=g.createLinearGradient(0,0,0,H);q.addColorStop(0,'#ffdc9a');q.addColorStop(1,'#ffae58');g.fillStyle=q;g.fillRect(0,0,W,H);const r=mulberry(3);for(let i=0;i<30;i++){g.fillStyle=`rgba(150,80,30,${r()*.10})`;g.fillRect(r()*W,r()*H,30+r()*50,30+r()*50);}
    g.strokeStyle='#27443c';g.lineWidth=7;for(let i=-8;i<=8;i++){g.beginPath();g.moveTo(i*32,0);g.lineTo(i*32+W,H);g.stroke();g.beginPath();g.moveTo(i*32+W,0);g.lineTo(i*32,H);g.stroke();}g.strokeStyle='#4a1a12';g.lineWidth=20;g.strokeRect(6,6,W-12,H-12);g.fillStyle='#4a1a12';g.fillRect(W/2-6,0,12,H);}),
  door:()=>cv('door',512,512,(g,W,H)=>{const q=g.createLinearGradient(0,0,0,H);q.addColorStop(0,'#ffe0a0');q.addColorStop(1,'#ffb860');g.fillStyle=q;g.fillRect(0,0,W,H);g.fillStyle='#2e160c';for(let d=0;d<4;d++){const x=d*128;g.fillRect(x,0,8,H);g.fillRect(x+120,0,8,H);g.fillRect(x,0,128,12);g.fillRect(x,380,128,14);g.fillRect(x,500,128,12);for(let i=1;i<8;i++)g.fillRect(x+8+i*14,12,3,368);for(const y of[60,72,84,190,202,214,310,322,334])g.fillRect(x,y,128,3);g.fillRect(x,394,128,106);}}),
  silk:()=>cv('silk',64,128,(g,W,H)=>{const q=g.createLinearGradient(0,0,0,H);q.addColorStop(0,'#ff5a3a');q.addColorStop(.5,'#ff7a44');q.addColorStop(.52,'#4a78ff');q.addColorStop(1,'#2a4ad0');g.fillStyle=q;g.fillRect(0,0,W,H);g.fillStyle='rgba(255,240,190,.25)';g.fillRect(W*.3,0,W*.4,H);g.fillStyle='rgba(60,10,0,.35)';for(let i=0;i<8;i++)g.fillRect(i*8,0,1.5,H);}),
  // bronze-clad chest: studs and a ring handle, like a temple door
  bron:()=>cv('bron',512,512,(g,W,H)=>{const r=mulberry(9);g.fillStyle='#5b4632';g.fillRect(0,0,W,H);for(let i=0;i<240;i++){const x=r()*W,y=r()*H,s=16+r()*70;const q=g.createRadialGradient(x,y,0,x,y,s);const k=r();q.addColorStop(0,k<.4?'rgba(60,120,100,.16)':k<.7?'rgba(20,12,8,.20)':'rgba(214,160,92,.12)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(x-s,y-s,s*2,s*2);}
    g.fillStyle='rgba(16,9,6,.75)';for(const x of[0,170,341,508])g.fillRect(x-2,0,5,H);g.fillStyle='#3a2a1c';for(const y of[24,180,332,470])g.fillRect(0,y-16,W,32);
    for(const y of[24,180,332,470])for(let i=0;i<9;i++){const x=28+i*57;const q=g.createRadialGradient(x-4,y-4,1,x,y,12);q.addColorStop(0,'#f2cf94');q.addColorStop(.5,'#94703f');q.addColorStop(1,'#2a1a0e');g.fillStyle=q;g.beginPath();g.arc(x,y,11,0,7);g.fill();}
    g.strokeStyle='#d8ae68';g.lineWidth=9;g.beginPath();g.arc(256,262,34,0,7);g.stroke();g.strokeStyle='#6a4a26';g.lineWidth=3;g.beginPath();g.arc(256,262,38,0,7);g.stroke();})
};
// 대문: red-brown planks, rows of brass studs, two ring handles
TX.gate=()=>cv('gate',512,512,(g,W,H)=>{const r=mulberry(21);for(let i=0;i<10;i++){const k=.86+r()*.28;g.fillStyle=`rgb(${128*k|0},${40*k|0},${27*k|0})`;g.fillRect(i*W/10,0,W/10+1,H);for(let j=0;j<16;j++){g.fillStyle=`rgba(${r()<.5?'30,6,2':'210,110,70'},${r()*.13})`;g.fillRect(i*W/10+r()*W/10,0,1+r()*2,H);}g.fillStyle='rgba(18,5,3,.8)';g.fillRect(i*W/10-1.5,0,3,H);}
  g.fillStyle='rgba(12,3,2,.92)';g.fillRect(W/2-3,0,6,H);const q0=g.createLinearGradient(0,0,0,H);q0.addColorStop(0,'rgba(20,4,8,.55)');q0.addColorStop(.35,'rgba(20,4,8,0)');q0.addColorStop(.8,'rgba(40,20,10,0)');q0.addColorStop(1,'rgba(40,24,14,.5)');g.fillStyle=q0;g.fillRect(0,0,W,H);
  for(const y of[60,170,350,460]){g.fillStyle='rgba(34,14,8,.6)';g.fillRect(0,y-15,W,30);for(let i=0;i<14;i++){const x=20+i*36.3;const q=g.createRadialGradient(x-3,y-4,1,x,y,11);q.addColorStop(0,'#ffe0a0');q.addColorStop(.5,'#b98a44');q.addColorStop(1,'#3a220e');g.fillStyle=q;g.beginPath();g.arc(x,y,10,0,7);g.fill();}}
  for(const x of[W/2-44,W/2+44]){g.fillStyle='#8a6430';g.beginPath();g.arc(x,240,15,0,7);g.fill();g.strokeStyle='#e8bc6c';g.lineWidth=7;g.beginPath();g.arc(x,268,25,0,7);g.stroke();}});
TEMPLE.gateMat=()=>gfxLow?new TH.MeshLambertMaterial({map:TX.gate()}):new TH.MeshStandardMaterial({map:TX.gate(),roughness:.6,metalness:.1});
/* ---------- materials ---------- */
function mats(low){const M={},ps=(a,b)=>Object.assign({},a,b);
  const std=(c,o)=>{o=o||{};const p={color:o.map?new TH.Color(c).multiplyScalar(o.k||1):lin(c)};if(o.map)p.map=o.map;if(o.side)p.side=o.side;if(o.em){p.emissive=lin(o.em);p.emissiveIntensity=o.ei||1;if(o.emap)p.emissiveMap=o.emap;}if(low)return new TH.MeshLambertMaterial(p);p.roughness=o.r==null?.8:o.r;p.metalness=o.m||0;if(o.nm){p.normalMap=o.nm;}const m=new TH.MeshStandardMaterial(p);if(o.ns)m.normalScale.set(o.ns,o.ns);return m;};
  const ph=(n,c,o)=>std(c,ps({map:tex(n,true),nm:low?null:tex(n+'_n'),r:.86},o||{}));
  M.floor=ph('tfloor',0xffeedd,{r:.72,ns:1.2,k:1.28});M.ground=ph('tleaf',0xffffff,{ns:1.0,k:1.05});M.stone=ph('tstone',0xf2f0f4,{k:.86});M.stoneL=ph('tstone',0xffffff,{r:.9,k:1.25});
  M.plas=std(0xfff6e8,{map:TX.plas(),r:.92});M.plasB=std(0xf0cfa2,{map:TX.plas(),r:.92});
  M.wood=ph('wood',0x6a3a24,{r:.7});M.plank=ph('planks',0xd08a54,{r:.7});M.deck=ph('planks',0xb87a48,{r:.55});M.dark=ph('wood',0x40241a,{r:.65});
  M.red=std(0x98321f,{r:.5});M.green=std(0x3c8270,{r:.6});M.tip=std(0xf09a50,{r:.6});M.gold=std(0xd9a648,{r:.38,m:low?0:.75});
  M.tile=low?std(0xb4bcc8,{map:TX.tile(),side:TH.DoubleSide}):std(0x4d5562,{r:.46,side:TH.DoubleSide});M.ridge=std(0x3c424d,{r:.55});M.soffit=std(0x7c3a2a,{r:.85,side:TH.DoubleSide});
  M.bron=std(0xffe6c6,{map:TX.bron(),r:.5,m:low?0:.35});M.iron=std(0x2a2422,{r:.5,m:low?0:.6});
  M.win=std(0xffffff,{map:TX.win(),em:0xffffff,emap:TX.win(),ei:.75,r:.6});M.door=std(0xffffff,{map:TX.door(),em:0xffffff,emap:TX.door(),ei:.7,r:.6});M.silk=new TH.MeshBasicMaterial({map:TX.silk(),color:lin(0xffe8d0)});M.glow=new TH.MeshBasicMaterial({color:lin(0xffc070)});
  M.bark=ph('wood',0x7a5a4a,{r:.95});
  // leaves: a little wind, light shining through from the sun side, and no thinning out far away
  const leafy=(map,sway)=>{const m=low?new TH.MeshLambertMaterial({map,alphaTest:.42,side:TH.DoubleSide,emissive:lin(0xffffff),emissiveMap:map,emissiveIntensity:.22}):new TH.MeshStandardMaterial({map,color:new TH.Color(.74,.66,.62),alphaTest:.42,side:TH.DoubleSide,roughness:.85});
    m.extensions={derivatives:true};m.onBeforeCompile=s=>{s.uniforms.uT=TEMPLE.time;s.uniforms.uSd=TEMPLE.sunD;s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n#ifdef USE_INSTANCING\nfloat ph=instanceMatrix[3].x*1.7+instanceMatrix[3].z*2.3;transformed.x+=sin(uT*1.6+ph+position.y*3.)*'+sway+';transformed.y+=sin(uT*2.1+ph*1.3+position.x*3.)*'+sway+';\n#endif');
      s.fragmentShader='uniform vec3 uSd;\n'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\nvec2 tdx=dFdx(vUv*'+(map.image.width|0)+'.),tdy=dFdy(vUv*'+(map.image.width|0)+'.);diffuseColor.a*=1.+max(0.,.5*log2(max(dot(tdx,tdx),dot(tdy,tdy))+1e-6))*.3;');
      if(!low)s.fragmentShader=s.fragmentShader.replace('#include <alphatest_fragment>','diffuseColor.a*=smoothstep(.10,.45,abs(dot(normalize(vNormal),normalize(vViewPosition))));\n#include <alphatest_fragment>');
      if(!low)s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\nvec3 sdV=normalize((viewMatrix*vec4(uSd,0.)).xyz);float bk=pow(max(0.,dot(normalize(vViewPosition),-sdV)),3.);totalEmissiveRadiance+=diffuseColor.rgb*(vec3(.13,.09,.07)+diffuseColor.rgb*vec3(1.6,.9,.5)*bk);');};
    m.customProgramCacheKey=()=>'leafy'+low+sway+map.image.width;return m;};
  M.twig=leafy(TX.twig(low),'.035');M.leaf=leafy(TX.leaf(),'.0');
  M.twigD=new TH.MeshDepthMaterial({depthPacking:TH.RGBADepthPacking,map:TX.twig(low),alphaTest:.42,side:TH.DoubleSide});
  return M;}
TEMPLE.sunD={value:new TH.Vector3(0,1,0)};

/* ---------- the build ---------- */
TEMPLE.build=function(T,MD,R){
  const low=gfxLow,high=!low&&gfxQual()==='high',M=mats(low),P={},put=(k,g,m)=>{if(m)g.applyMatrix4(m);(P[k]||(P[k]=[])).push(g);return g;};
  TEMPLE.sunD.value.set(T.sunPos[0],T.sunPos[1],T.sunPos[2]).normalize();
  const sub=low?1:4;
  // plaster side faces with painted shade; u in metres/5, v 0..1
  const quads={};const quad=(k,a,b,c,d,n,uv)=>{const G=quads[k]||(quads[k]=new GeoBuilder());G.quad(a,b,c,d,n[0],n[1],n[2],uv);};
  const skin=(k,x0,z0,x1,z1,y0,y1,ou)=>{const s=1/5,U=(a,b)=>[[a*s+ou,0],[b*s+ou,0],[b*s+ou,1],[a*s+ou,1]];
    quad(k,[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],[0,0,1],U(x0,x1));quad(k,[x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],[0,0,-1],U(-x1,-x0));
    quad(k,[x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[1,0,0],U(-z1,-z0));quad(k,[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],[-1,0,0],U(z0,z1));};
  // soft shade where things meet the ground (also gives low quality its footing)
  const sh={p:[],c:[],i:[]};const shade=(x0,z0,x1,z1,w,a)=>{const y=.018,o=sh.p.length/3,V=[[x0,z0,1],[x1,z0,1],[x1,z1,1],[x0,z1,1],[x0-w,z0,0],[x0,z0-w,0],[x1,z0-w,0],[x1+w,z0,0],[x1+w,z1,0],[x1,z1+w,0],[x0,z1+w,0],[x0-w,z1,0]];V.forEach(([x,z,k])=>{sh.p.push(x,y,z);sh.c.push(.06,.02,.05,k*a);});
    [[0,1,6],[0,6,5],[1,2,8],[1,8,7],[2,3,10],[2,10,9],[3,0,4],[3,4,11],[0,5,4],[1,7,6],[2,9,8],[3,11,10]].forEach(t=>sh.i.push(o+t[0],o+t[2],o+t[1]));};
  // tiled cap over a wall that runs along X (both slopes), centred
  const cap=(len,half,y,m,o)=>{o=o||{};const run=half+(o.over||.52),rise=o.rise||.56,s=slope(len+.7,run,rise,o.lift||.10,{sub,rows:low?1:o.rows||2,pitch:.34});const b=s.clone().rotateY(PI);put('tile',s.translate(0,y,0),m);put('tile',b.translate(0,y,0),m);put('ridge',box(len+.8,.24,.30,0,y+rise+.06,0),m);for(const e of[-1,1])put('ridge',box(.18,.46,.36,e*(len/2+.40),y+rise+.14,0),m);
    if(!low){const n=Math.max(2,Math.round(len/.62));for(let i=0;i<n;i++)for(const z of[-1,1])put('tip',box(.10,.10,.05,-len/2+(i+.5)/n*len,y-.085,z*(run-.09)),m);put('dark',box(len+.4,.10,run*2-.22,0,y-.05,0),m);}};
  // timber-framed plaster wall
  const wall=(b,stoneH)=>{const {x0,x1,z0,z1,h}=b,sx=b.w>=b.d,L=sx?b.w:b.d,ou=R();skin('plas',x0,z0,x1,z1,stoneH,h,ou);put('stone',uvBox(box(b.w+.12,stoneH,b.d+.12,b.cx,stoneH/2,b.cz),1.7));put('stoneL',box(b.w+.2,.09,b.d+.2,b.cx,stoneH+.02,b.cz,1.7));
    const n=Math.max(1,Math.round(L/2.7)),hh=h-stoneH,ym=stoneH+hh/2;for(let i=0;i<=n;i++){const t=(i/n-.5)*(L-.2);put('wood',sx?box(.22,hh,b.d+.12,b.cx+t,ym,b.cz,1):box(b.w+.12,hh,.22,b.cx,ym,b.cz+t,1));}
    const rail=(y,t,o)=>put('wood',box(b.w+(sx?.02:o),t,b.d+(sx?o:.02),b.cx,y,b.cz,1));rail(h-.13,.26,.16);rail(stoneH+hh*.46,.15,.10);
    // the two narrow ends get posts as well
    for(const e of[-1,1])put('wood',sx?box(.06,hh,.18,b.cx+e*(L/2+.02),ym,b.cz,1):box(.18,hh,.06,b.cx,ym,b.cz+e*(L/2+.02),1));
    cap(L,(sx?b.d:b.w)/2,h+.06,mtx(b.cx,0,b.cz,sx?0:PI/2));};
  const big=(k,x,z,w,d,y0,h,s)=>put(k,uvBox(box(w,h,d,x,y0+h/2,z),s));
  // full roof with ridge, gables, rafters
  function roof(w,d,yE,rise,over,lift,m,o){o=o||{};const W=w+over*2,run=d/2+over,far=o.far;const s=slope(W,run,rise,lift,{sub:low?1:far?3:sub,rows:low?3:far?5:high?8:6,pitch:far?.55:.36,bow:.25});put('tile',s.clone().translate(0,yE,0),m);put('tile',s.rotateY(PI).translate(0,yE,0),m);
    const L=W*.5,N=far?8:14;for(let i=0;i<N;i++){const u=(i+.5)/N*2-1,q=box(W/N+.02,.42,.34);q.rotateZ(Math.sign(u)*u*u*.10);put('ridge',q.translate(u*L,yE+rise+.16+.4*Math.pow(Math.abs(u),3),0),m);}
    for(const e of[-1,1]){put('ridge',box(.34,.8,.46,e*(L+.05),yE+rise+.62,0),m);const K=low?5:9;for(const z of[-1,1])for(let k=0;k<K;k++){const kk=(k+.5)/K,y=yE+rise*(1-Math.pow(kk,1.28))+lift*Math.pow(kk,2.2),q=box(.2,.26,run/K+.08);q.rotateX(z*Math.atan2(rise*1.28*Math.pow(kk,.28)-lift*2.2*Math.pow(kk,1.2),run));put('ridge',q.translate(e*(L+.02),y+.12,z*kk*run),m);}
      // gable
      const g=new TH.BufferGeometry(),x=e*(w/2+over*.35);g.setAttribute('position',new TH.Float32BufferAttribute([x,yE+.1,-run*.72,x,yE+.1,run*.72,x,yE+rise*.98,0],3));g.setAttribute('uv',new TH.Float32BufferAttribute([0,0,1,0,.5,1],2));g.setIndex(e>0?[0,2,1]:[0,1,2]);g.computeVertexNormals();put('soffit',g,m);}
    // underside
    for(const z of[-1,1]){const g=new TH.PlaneGeometry(W*.98,run*.7,low?6:14,3),p=g.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i)/(W*.49),k=.3+(p.getY(i)/(run*.7)+.5)*.68;p.setXYZ(i,p.getX(i),yE+rise*(1-Math.pow(k,1.28))+lift*Math.abs(u)**3*Math.pow(k,2.2)-.09,z*k*run);}g.computeVertexNormals();put('soffit',g,m);}
    if(!low&&!far){const n=Math.round(W/.46);for(let i=0;i<n;i++){const u=(i+.5)/n*2-1;for(const z of[-1,1]){const f=k=>yE+rise*(1-Math.pow(k,1.28))+lift*Math.abs(u)**3*Math.pow(k,2.2)-.15,a=.6,b=.985,ya=f(a),yb=f(b),za=a*run,zb=b*run+.25*u*u*b,len=Math.hypot(yb-ya,zb-za);const c=box(.10,.10,len);c.rotateX(Math.atan2(ya-yb,zb-za));c.translate(u*W*.5*.985,(ya+yb)/2,(za+zb)/2);if(z<0)c.rotateY(PI);put('green',c,m);const t=box(.12,.12,.03,u*W*.5*.985,yb,zb);if(z<0)t.rotateY(PI);put('tip',t,m);}}}}
  // four-sided roof (pagoda, skirts): size w x d at the eaves, tw x td at the top
  function hip(w,d,tw,td,yE,rise,lift,m,o){o=o||{};const far=o.far;[[w,d,tw,td,0],[d,w,td,tw,PI/2],[w,d,tw,td,PI],[d,w,td,tw,-PI/2]].forEach(([a,b,c,e,r])=>{const s=slope(a,(b-e)/2,rise,lift,{sub:low?1:far?3:sub,rows:low?2:far?3:6,pitch:far?.55:.36,hip:(a-c)/2,pow:1.2});s.translate(0,yE,e/2).rotateY(r);put('tile',s,m);
      const g=new TH.PlaneGeometry(a*.98,(b-e)/2*.96,low?6:12,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i)/(a*.49),k=.02+(p.getY(i)/((b-e)/2*.96)+.5)*.96;p.setXYZ(i,u*(a/2-(a-c)/2*(1-k)),yE+rise*(1-Math.pow(k,1.2))+lift*Math.abs(u)**3*Math.pow(k,2.2)-.12,e/2+k*(b-e)/2);}g.computeVertexNormals();g.rotateY(r);put('soffit',g,m);
      if(!low){const n=Math.round(a/(far?1:.6));for(let i=0;i<n;i++){const u=(i+.5)/n*2-1,t=box(.13,.13,.04,u*a*.49,yE+lift*Math.abs(u)**3-.1,b/2-.03);t.rotateY(r);put('tip',t,m);}}});
    // hip ridges
    for(const x of[-1,1])for(const z of[-1,1]){const K=5;for(let k=0;k<K;k++){const f=q=>[x*(tw/2+(w-tw)/2*q),yE+rise*(1-Math.pow(q,1.2))+lift*Math.pow(q,2.2)+.1,z*(td/2+(d-td)/2*q)],a=f(k/K),b=f((k+1)/K),v=new TH.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),l=v.length(),q=box(.22,.24,l+.05);q.applyMatrix4(new TH.Matrix4().makeRotationFromQuaternion(new TH.Quaternion().setFromUnitVectors(new TH.Vector3(0,0,1),v.normalize())));put('ridge',q.translate((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2),m);}}}
  /* ---- walls, crates, decks from the map data ---- */
  const MWi=MW,MDi=MDp;
  BOXES.filter(b=>b.static&&b.brk==null&&b.door==null).forEach((b,bi)=>{const {x0,x1,z0,z1}=b,h=b.h;if(h>=7)return;
    if(b.mat==='STEP'){big('stoneL',b.cx,b.cz,b.w,b.d,0,h,1.5);put('stone',box(b.w+.03,.05,b.d+.03,b.cx,h-.035,b.cz,1.5));return;}
    if(b.mat==='PLAT'){big('stone',b.cx,b.cz,b.w,b.d,0,h-.1,1.8);put('stoneL',box(b.w+.14,.12,b.d+.14,b.cx,h-.2,b.cz,1.8));put('deck',uvBox(box(b.w+.08,.1,b.d+.08,b.cx,h-.05,b.cz),1.3));shade(x0,z0,x1,z1,.9,.5);rails(b);return;}
    shade(x0,z0,x1,z1,h>=4?1.1:.6,h>=4?.55:.5);
    if(b.mat==='WOOD'){crate(b,bi);return;}
    if(b.mat==='METAL'){chest(b);return;}
    if(h>=4)wall(b,b.mat==='W2'?1.45:.62);
    else{ // low garden wall with its own tiles
      put('stone',uvBox(box(b.w,h-.16,b.d,b.cx,(h-.16)/2,b.cz),1.5));const sx=b.w>=b.d,L=sx?b.w:b.d,m=mtx(b.cx,0,b.cz,sx?0:PI/2);const s=slope(L+.1,(sx?b.d:b.w)/2+.06,.16,0,{sub,rows:2,pitch:.3});put('tile',s.clone().translate(0,h-.16,0),m);put('tile',s.rotateY(PI).translate(0,h-.16,0),m);put('ridge',box(L+.12,.1,.2,0,h-.02,0),m);}
  });
  function rails(b){const {x0,x1,z0,z1,h}=b;const hasStair=(x,z)=>BOXES.some(o=>o.mat==='STEP'&&x>o.x0-.6&&x<o.x1+.6&&z>o.z0-.6&&z<o.z1+.6);const inner=(x,z)=>!BOXES.some(o=>o!==b&&o.static&&o.h>=4&&x>o.x0-.3&&x<o.x1+.3&&z>o.z0-.3&&z<o.z1+.3);
    [[x0,z0,x1,z0],[x1,z0,x1,z1],[x1,z1,x0,z1],[x0,z1,x0,z0]].forEach(([ax,az,bx,bz])=>{const cx=(ax+bx)/2,cz=(az+bz)/2;if(!inner(cx,cz)||Math.abs(Math.abs(cx)-MWi)<=1.2||Math.abs(Math.abs(cz)-MDi)<=1.2)return;const L=Math.hypot(bx-ax,bz-az),n=Math.max(1,Math.round(L/1.5)),al=ax!==bx;
      for(let k=0;k<=n;k++){const x=lerp(ax,bx,k/n),z=lerp(az,bz,k/n);if(hasStair(x,z))continue;put('red',box(.12,.95,.12,x,h+.47,z));put('gold',box(.15,.05,.15,x,h+.97,z));}
      for(let k=0;k<n;k++){const xa=lerp(ax,bx,k/n),za=lerp(az,bz,k/n),xb=lerp(ax,bx,(k+1)/n),zb=lerp(az,bz,(k+1)/n);if(hasStair((xa+xb)/2,(za+zb)/2))continue;const X=(xa+xb)/2,Z=(za+zb)/2,l=L/n;for(const [y,t]of[[h+.86,.08],[h+.42,.05]])put('red',al?box(l,t,.08,X,y,Z):box(.08,t,l,X,y,Z));put('green',al?box(l,.05,.05,X,h+.12,Z):box(.05,.05,l,X,h+.12,Z));}});}
  function crate(b,i){const {x0,x1,z0,z1,h}=b,f=.10;put('plank',uvBox(box(b.w-.1,h-.06,b.d-.1,b.cx,h/2,b.cz),1.35));
    [[x0+f/2,z0+f/2],[x1-f/2,z0+f/2],[x0+f/2,z1-f/2],[x1-f/2,z1-f/2]].forEach(([x,z])=>put('dark',box(f,h,f,x,h/2,z,1)));for(const y of[f/2,h-f/2]){for(const z of[z0+f/2,z1-f/2])put('dark',box(b.w,f,f,b.cx,y,z,1));for(const x of[x0+f/2,x1-f/2])put('dark',box(f,f,b.d,x,y,b.cz,1));}
    if(Math.min(b.w,b.d)>1.4){for(const s of[-1,1]){put('iron',box(.09,h+.012,b.d+.012,b.cx+s*b.w*.28,h/2,b.cz));}}
    if(!low)for(const x of[x0,x1])for(const z of[z0,z1])for(const y of[.09,h-.09])put('gold',box(.19,.17,.19,x-Math.sign(x-b.cx)*.075,y,z-Math.sign(z-b.cz)*.075));}
  function chest(b){const {h}=b;const g=new TH.BoxGeometry(b.w-.06,h-.2,b.d-.06);put('bron',g.translate(b.cx,h/2,b.cz));for(const [y,t,o]of[[.07,.14,.04],[h-.07,.14,.06]])put('dark',box(b.w+o,t,b.d+o,b.cx,y,b.cz,1));for(const x of[b.x0,b.x1])for(const z of[b.z0,b.z1])put('dark',box(.12,h,.12,x-Math.sign(x-b.cx)*.05,h/2,z-Math.sign(z-b.cz)*.05,1));}
  /* ---- the cloister all round (the four outer walls, 7 m) ---- */
  const bay=3.25;[[0,-MDi+.5,MWi*2,0],[0,MDi-.5,MWi*2,PI],[-MWi+.5,0,MDi*2,PI/2],[MWi-.5,0,MDi*2,-PI/2]].forEach(([x,z,L,r],si)=>{const m=mtx(x,0,z,r),n=Math.round(L/bay),w=L/n;
    put('stone',uvBox(box(L,1.0,.16,0,.5,.04),2.1),m);put('stoneL',uvBox(box(L,.12,.26,0,1.04,.05),2.1),m);
    const G=new TH.PlaneGeometry(L,4.6);{const u=G.attributes.uv;for(let i=0;i<4;i++)u.setX(i,u.getX(i)*L/5);}put('plasB',G.translate(0,1.0+2.3,.01),m);
    for(let i=0;i<=n;i++){const X=-L/2+i*w;put('red',cyl(.17,.19,4.9,X,3.5,.04,low?6:10),m);put('stoneL',box(.52,.2,.44,X,1.16,.04),m);}
    for(let i=0;i<n;i++){const X=-L/2+(i+.5)*w;const q=new TH.PlaneGeometry(w-.75,1.75);put('win',q.translate(X,4.25,.045),m);if(!low)for(const s of[-1,1])put('dark',box(.10,1.9,.09,X+s*(w-.75)/2,4.25,.04),m);}
    put('wood',box(L,.14,.12,0,3.28,.04,1),m);put('wood',box(L,.14,.12,0,5.22,.04,1),m);put('red',box(L,.42,.26,0,5.62,.06),m);put('green',box(L,.16,.34,0,5.92,.08),m);
    if(!low){const k=Math.round(L/.82);for(let i=0;i<k;i++){const X=-L/2+(i+.5)*L/k;put('green',box(.18,.16,.5,X,6.08,.16),m);put('green',box(.42,.14,.34,X,6.24,.12),m);put('green',box(.16,.14,.86,X,6.38,.3),m);}
      const n2=Math.round(L/.5);for(let i=0;i<n2;i++){const X=-L/2+(i+.5)*L/n2;const c=box(.10,.10,1.55);c.rotateX(.40);put('green',c.translate(X,6.72,.92),m);put('tip',box(.12,.12,.03,X,6.42,1.63),m);}}
    const s=slope(L+1.6,2.5,1.45,0,{sub,rows:low?1:3,pitch:.36});put('tile',s.translate(0,6.5,-.75),m);const sf=new TH.PlaneGeometry(L,2.3);sf.rotateX(PI/2+.36);put('soffit',sf.translate(0,6.86,.55),m);put('ridge',box(L+1.6,.36,.4,0,8.08,-.75),m);const bk=new TH.PlaneGeometry(L+1.6,2.4);bk.rotateY(PI);bk.rotateX(.9);put('soffit',bk.translate(0,7.2,-1.7),m);
    const e=new TH.PlaneGeometry(L,7);e.rotateY(PI);put('plasB',e.translate(0,3.5,-1.02),m);
    // shade at the foot
    {const o=sh.p.length/3,c=Math.cos(r),s2=Math.sin(r);[[-L/2,.12,1],[L/2,.12,1],[L/2,1.7,0],[-L/2,1.7,0]].forEach(([a,b2,k])=>{sh.p.push(x+a*c+b2*s2,.018,z-a*s2+b2*c);sh.c.push(.06,.02,.05,k*.6);});sh.i.push(o,o+2,o+1,o,o+3,o+2);}});
  /* ---- gates ---- */
  function gate(z,half,o){const m=mtx(0,0,z,0);for(const x of[-half,half]){put('red',cyl(.23,.28,5.0,x,2.7,0,low?8:14),m);put('stoneL',uvBox(box(.8,.36,.8,x,.18,0),1.4),m);}
    put('red',box(half*2+2.2,.42,.46,0,4.95,0),m);put('red',box(half*2+1.4,.28,.34,0,4.08,0),m);if(!low){for(let i=0;i<9;i++)for(let k=0;k<3;k++)put('green',box(.18+k*.22,.13,.3+k*.34,(i/8-.5)*half*2.3,5.24+k*.17,0),m);}else put('green',box(half*2+1.8,.4,.5,0,5.4,0),m);
    const t=cv('pan'+o.t,512,192,g=>{g.fillStyle='#0c0c10';g.fillRect(0,0,512,192);g.strokeStyle='#d8a33a';g.lineWidth=12;g.strokeRect(10,10,492,172);g.fillStyle='#f0c860';g.font='bold 116px "Nanum Myeongjo","Noto Serif KR","Batang","바탕",serif';g.textAlign='center';g.textBaseline='middle';g.fillText(o.t,256,102);});
    const pm=low?new TH.MeshLambertMaterial({map:t}):new TH.MeshStandardMaterial({map:t,roughness:.5});for(const s of[1,-1]){const q=new TH.Mesh(new TH.PlaneGeometry(2.0,.75),pm);q.position.set(0,4.52,z+s*.26);if(s<0)q.rotation.y=PI;mapGroup.add(q);}put('dark',box(2.14,.88,.46,0,4.52,0),m);
    roof(half*2+1.2,2.6,5.62,1.7,1.0,.62,m);}
  gate(10,3.4,{t:'단풍사원'});gate(-12,4.35,{t:'대웅전'});
  // small gate roofs over the openings between wall ends
  [[-42,4,4],[42,4,4],[-22,4,4],[22,4,4],[-19.5,-8,5],[19.5,-8,5]].forEach(([x,z,w])=>{const m=mtx(x,0,z,0);put('red',box(w+.5,.34,.42,0,4.45,0),m);put('red',box(w+.3,.2,.3,0,3.86,0),m);if(!low)for(let i=0;i<5;i++)for(let k=0;k<2;k++)put('green',box(.18+k*.2,.13,.34+k*.34,(i/4-.5)*w*.9,4.7+k*.16,0),m);roof(w-.4,1.5,5.05,1.15,.75,.38,m);lantern2(x-w*.32,3.74,z);lantern2(x+w*.32,3.74,z);});
  // silk lanterns (청사초롱) hung under the eaves
  function lantern2(x,y,z){put('silk',cyl(.13,.13,.42,x,y-.36,z,low?6:10));for(const e of[0,1])put('gold',cyl(.145,.145,.035,x,y-.14-e*.44,z,low?6:10));put('dark',box(.02,.16,.02,x,y-.06,z));put('red',box(.03,.22,.03,x,y-.72,z));}
  /* ---- pavilions over the decks ---- */
  {const m=mtx(0,0,-3,0);for(const x of[-2.78,2.78])for(const z of[-2.28,2.28])put('red',cyl(.12,.13,2.75,x,3.78,z,low?6:10),m);for(const z of[-2.28,2.28])put('red',box(6,.24,.2,0,5.05,z),m);for(const x of[-2.78,2.78])put('red',box(.2,.24,4.8,x,5.05,0),m);if(!low)for(const z of[-2.28,2.28])for(let i=0;i<7;i++)put('green',box(.3,.2,.5,(i/6-.5)*5.6,5.27,z),m);roof(6.2,4.8,5.5,1.9,1.15,.6,m);for(const x of[-2.2,2.2])for(const z of[-5.3,-.7])lantern2(x,5.0,z);}
  for(const s of[-1,1]){const x=s*48,m=mtx(x,0,-23,PI/2);for(let i=0;i<5;i++){const z=-29.85+i*3.425;put('red',cyl(.11,.12,2.6,x-s*2.86,3.7,z,low?6:10));}put('red',box(.2,.24,14,x-s*2.86,4.95,-23));if(!low)for(let i=0;i<12;i++)put('green',box(.5,.18,.26,x-s*2.86,5.16,-29.5+i*1.18));roof(14,5.4,5.35,1.6,.95,.5,m);for(let i=0;i<4;i++)lantern2(x-s*2.7,4.85,-28.1+i*3.4);}
  /* ---- floors ---- */
  const plane=(k,x0,z0,x1,z1,y,tile)=>{const w=x1-x0,d=z1-z0,g=new TH.PlaneGeometry(w,d);g.rotateX(-PI/2);g.translate((x0+x1)/2,y,(z0+z1)/2);const u=g.attributes.uv,p=g.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,p.getX(i)/tile,-p.getZ(i)/tile);return put(k,g);};
  plane('ground',-MWi-30,-MDi-30,MWi+30,MDi+30,0,4.2);
  const paths=[[-3.2,-12,3.2,35],[-44.2,-7.5,-39.8,30],[39.8,-7.5,44.2,30],[-24.2,-7.5,-19.8,24],[19.8,-7.5,24.2,24],[-44.2,24,44.2,28.6],[-40,-12,-35,-7],[35,-12,40,-7],[-51.5,5,51.5,8.4],[-22,-12,-17,-7],[17,-12,22,-7]];paths.forEach((p,i)=>plane('floor',p[0],p[1],p[2],p[3],.004+i*.0006,2.6));
  (MD.sites||[]).forEach((s,i)=>{plane('floor',s.x0,s.z0,s.x1,s.z1,.0125,2.9);const c=[(s.x0+s.x1)/2,(s.z0+s.z1)/2],w=s.x1-s.x0,d=s.z1-s.z0;for(const e of[-1,1]){put('stoneL',box(w+.5,.05,.34,c[0],.004,c[1]+e*d/2,1.5));put('stoneL',box(.34,.05,d+.5,c[0]+e*w/2,.004,c[1],1.5));}});
  /* ---- the big buildings outside (landmarks) ---- */
  {const z=-MDi-13,m=mtx(0,0,z,0);big('stone',0,z,40,18,0,2.4,2.4);const by=2.4;
    put('plas',box(30,6,10,0,by+3,-.4),m);for(let i=0;i<8;i++){const x=-15.4+i*4.4;put('red',cyl(.34,.38,6,x,by+3,5.4,10),m);}for(let i=0;i<7;i++)put('door',box(3.5,3.9,.14,-13.2+i*4.4,by+2.1,4.75),m);put('red',box(32,.6,.5,0,by+5.9,5.4),m);put('green',box(32,.5,.7,0,by+6.4,5.4),m);
    hip(37,17,27,9,by+7.2,3.4,1.5,m,{far:1});put('red',box(26,3.4,8,0,by+12.2,0),m);for(let i=0;i<7;i++)put('win',box(3.0,1.7,.1,-11.1+i*3.7,by+12.4,4.06),m);put('green',box(27,.7,9,0,by+14.2,0),m);roof(26,8,by+15,5.2,3.2,1.7,m,{far:1});}
  // five-storey wooden pagoda, west; bell pavilion, east
  function tower(x,z,n,w0,ry){const m=mtx(x,0,z,ry);big('stone',x,z,w0*1.5,w0*1.5,0,1.8,2.2);let y=1.8,w=w0;for(let i=0;i<n;i++){const h=i?2.5:3.8;put('red',box(w,h,w,0,y+h/2,0),m);for(const r of[0,PI/2,PI,-PI/2]){for(let k=-1;k<=1;k++){const q=new TH.PlaneGeometry(w*.27,h*.55);q.translate(k*w*.31,y+h*.52,w/2+.03);q.rotateY(r);put('win',q,m);}}
      put('green',box(w+.7,.5,w+.7,0,y+h+.1,0),m);y+=h+.35;const nw=w*.8;const last=i===n-1;hip(w+4.2-i*.25,w+4.2-i*.25,last?.5:nw+.3,last?.5:nw+.3,y,last?3.2:1.7,.95,m,{far:1});y+=last?3.2:1.45;w=nw;}
    put('gold',cyl(.05,.12,3.2,0,y+1.6,0,6),m);for(let k=0;k<5;k++)put('gold',cyl(.34-k*.05,.34-k*.05,.09,0,y+.7+k*.42,0,8),m);}
  tower(-MWi-15,-20,5,7.2,.2);tower(MWi+17,-6,3,8.5,-.25);tower(-MWi-20,26,2,8,.5);
  /* ---- trees: every leaf card of the map is one draw call ---- */
  const cards=[],cc=[],bark=[],V3f=(x,y,z)=>new TH.Vector3(x,y,z),Q=()=>new TH.Quaternion();
  function tree(X,Z,seed,h,spread,nL,far){const r=mulberry(seed),tips=[];const seg=(a,b,ra,rb)=>{const d=b.clone().sub(a),L=d.length(),g=new TH.CylinderGeometry(rb,ra,L,far||low?4:6,1,true);g.translate(0,L/2,0);g.applyMatrix4(new TH.Matrix4().makeRotationFromQuaternion(Q().setFromUnitVectors(V3f(0,1,0),d.normalize())));g.translate(a.x+X,a.y,a.z+Z);put('bark',g);};const mx=low?(far?1:2):far?2:3;
    const grow=(p,dir,len,rad,lv)=>{let q=p.clone(),d=dir.clone();const n=lv?2:3;for(let i=0;i<n;i++){const e=q.clone().addScaledVector(d,len/n);seg(q,e,rad*(1-i/n*.35),rad*(1-(i+1)/n*.35));q=e;d.add(V3f((r()-.5)*.5,(r()-.3)*.25,(r()-.5)*.5)).normalize();if(lv>1)tips.push(q.clone());}
      if(lv<mx){const k=lv===0?5:3;for(let i=0;i<k;i++){const a=(i+r()*.7)/k*TAU,o=lv===0?.75:.8;grow(q,d.clone().multiplyScalar(1-o*.55).add(V3f(Math.cos(a)*o*spread,(.25-lv*.07)+r()*.15,Math.sin(a)*o*spread)).normalize(),len*(.62+r()*.15),rad*.6,lv+1);}}else tips.push(q.clone());};
    grow(V3f(0,0,0),V3f((r()-.5)*.25,1,(r()-.5)*.25).normalize(),h*.40,h*.032,0);const c=V3f(0,0,0);tips.forEach(t=>c.add(t));c.multiplyScalar(1/tips.length);const jit=h*.17,sz=h*(low?.24:far?.20:.135);
    for(let i=0;i<nL;i++){const t=tips[Math.floor(r()*tips.length)],p=t.clone().add(V3f((r()-.5)*jit*1.3,(r()-.42)*jit*.8,(r()-.5)*jit*1.3));if(!far&&p.y<2.75)p.y=2.75+r()*.5;const o=p.clone().sub(c).normalize(),q=Q().setFromUnitVectors(V3f(0,0,1),o.add(V3f((r()-.5)*1.4,(r()-.1)*1.2,(r()-.5)*1.4)).normalize());q.multiply(Q().setFromAxisAngle(V3f(0,0,1),r()*TAU));const s=sz*(.8+r()*.75);cards.push(new TH.Matrix4().compose(p.add(V3f(X,0,Z)),q,V3f(s,s,s)));const b=.62+r()*.5+(o.y>0?.12:-.08);cc.push(b,b*(.74+r()*.46),b*.88);}}
  const kn=low?.26:high?1:.62;const spots=[[-49.6,-35.4],[-50,36],[50,-35.4],[50,36],[-26,31],[26,31],[-50,20],[50,20],[-9.5,-36.6],[9.5,-36.6],[-50,-14],[50,-14],[-15.5,21],[15.5,21],[-33,31.6],[33,31.6],[-12.5,-34.8],[-21,-36.4],[21,-36.4]];
  spots.forEach(([x,z],i)=>{if(BOXES.some(b=>x+.7>b.x0&&x-.7<b.x1&&z+.7>b.z0&&z-.7<b.z1&&b.h<7))return;tree(x,z,31+i*7,6.4+R()*1.8,1.0+R()*.12,Math.round(760*kn),false);shade(x-.2,z-.2,x+.2,z+.2,1.6,.5);});
  {const n=low?16:30;for(let i=0;i<n;i++){const a=(i+R()*.6)/n*TAU,c=Math.cos(a),s=Math.sin(a),k=1/Math.max(Math.abs(c)/(MWi+6.5),Math.abs(s)/(MDi+6)),x=c*k,z=s*k;if(z<-MDi&&Math.abs(x)<25)continue;tree(x,z,500+i*13,11+R()*4,1.05,Math.round(330*kn),true);}}
  const im=new TH.InstancedMesh(new TH.PlaneGeometry(1,1),M.twig,cards.length);cards.forEach((m,i)=>im.setMatrixAt(i,m));im.instanceColor=new TH.InstancedBufferAttribute(new Float32Array(cc),3);im.castShadow=!low;im.receiveShadow=!low;im.frustumCulled=false;im.customDepthMaterial=M.twigD;mapGroup.add(im);
  /* ---- fallen leaves ---- */
  {const N=low?700:high?4200:2400,lg=new TH.PlaneGeometry(1,1,low?1:2,low?1:2);{const p=lg.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,(p.getX(i)**2+p.getY(i)**2)*.35);lg.computeVertexNormals();}
    const occ=(x,z)=>BOXES.some(b=>b.static&&x>b.x0-.05&&x<b.x1+.05&&z>b.z0-.05&&z<b.z1+.05);const wl=BOXES.filter(b=>b.static&&b.h>=1.2&&b.h<7);
    for(let k=0;k<4;k++){const g=lg.clone(),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,(u.getX(i)+(k%2))*.5,(u.getY(i)+(k>>1))*.5);const n=N/4,q=new TH.InstancedMesh(g,M.leaf,n),m=new TH.Matrix4();
      for(let i=0;i<n;i++){let x,z,t=0;do{const w=R();if(w<.45){const c=spots[Math.floor(R()*spots.length)],a=R()*TAU,d=Math.pow(R(),.7)*7;x=c[0]+Math.cos(a)*d;z=c[1]+Math.sin(a)*d;}else if(w<.75){const b=wl[Math.floor(R()*wl.length)],e=Math.pow(R(),2)*1.3+.05;if(R()<.5){x=lerp(b.x0,b.x1,R());z=R()<.5?b.z0-e:b.z1+e;}else{z=lerp(b.z0,b.z1,R());x=R()<.5?b.x0-e:b.x1+e;}}else{x=(R()-.5)*(MWi*2-2);z=(R()-.5)*(MDi*2-2);}}while((Math.abs(x)>MWi-.8||Math.abs(z)>MDi-.8||occ(x,z))&&++t<8);
        const s=(low?.15:.11)+R()*.09;m.compose(V3f(x,.026+R()*.012,z),Q().setFromEuler(new TH.Euler(-PI/2+(R()-.5)*.5,(R()-.5)*.45,R()*TAU)),V3f(s,s,s));q.setMatrixAt(i,m);}
      q.receiveShadow=!low;q.frustumCulled=false;mapGroup.add(q);}}
  /* ---- falling leaves: moved by the graphics card, no work for the processor ---- */
  {const N=low?90:high?420:260,g=new TH.InstancedBufferGeometry(),p=new TH.PlaneGeometry(1,1);g.index=p.index;g.setAttribute('position',p.attributes.position);g.setAttribute('uv',p.attributes.uv);const s=new Float32Array(N*4);for(let i=0;i<N*4;i++)s[i]=R();g.setAttribute('sd',new TH.InstancedBufferAttribute(s,4));g.instanceCount=N;
    const m=new TH.ShaderMaterial({uniforms:{t:{value:TX.leaf()},uT:TEMPLE.time,B:{value:new TH.Vector3(MWi,11,MDi)},C:{value:lin(0xffe2c8)}},side:TH.DoubleSide,vertexShader:`attribute vec4 sd;uniform float uT;uniform vec3 B;varying vec2 vU;varying float vK;
      mat3 rot(vec3 a){vec3 s=sin(a),c=cos(a);return mat3(c.y*c.z,c.y*s.z,-s.y,s.x*s.y*c.z-c.x*s.z,s.x*s.y*s.z+c.x*c.z,s.x*c.y,c.x*s.y*c.z+s.x*s.z,c.x*s.y*s.z-s.x*c.z,c.x*c.y);}
      void main(){float f=.55+sd.w*.6;vec3 p;p.y=B.y-mod(uT*f+sd.x*B.y,B.y);p.x=mod(sd.y*B.x*2.+uT*(.35+sd.z*.4),B.x*2.)-B.x+sin(uT*1.3+sd.x*40.)*.4;p.z=(sd.z*2.-1.)*B.z+cos(uT*1.1+sd.y*50.)*.4;float s=.13+sd.w*.09;vec3 a=vec3(uT*(1.2+sd.x)+sd.y*20.,uT*(.9+sd.y)+sd.x*30.,sin(uT*2.+sd.z*20.)*1.2);mat3 M=rot(a);vec3 n=M*vec3(0.,0.,1.);vK=.62+.38*abs(n.y+n.x*.4);
        float q=floor(sd.x*3.999);vU=(uv+vec2(mod(q,2.),floor(q/2.)))*.5;gl_Position=projectionMatrix*viewMatrix*vec4(p+M*position*s,1.);}`,fragmentShader:'uniform sampler2D t;uniform vec3 C;varying vec2 vU;varying float vK;void main(){vec4 c=texture2D(t,vU);if(c.a<.45)discard;gl_FragColor=vec4(c.rgb*C*vK*1.15,1.);\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n}'});
    const q=new TH.Mesh(g,m);q.frustumCulled=false;mapGroup.add(q);}
  /* ---- stone lanterns ---- */
  [[-6.9,18.6],[6.9,18.6],[-44.9,27.6],[44.9,27.6],[-11.2,-34.2],[11.2,-34.2],[-51,-9.2],[51,-9.2],[-9.6,35.2],[9.6,35.2]].forEach(([x,z])=>{const y=BOXES.reduce((a,b)=>b.static&&b.h<3&&x>b.x0&&x<b.x1&&z>b.z0&&z<b.z1?Math.max(a,b.h):a,0),m=mtx(x,y,z,0),o=(a,b,h,yy)=>put('stoneL',cyl(a,b,h,0,yy,0,8),m);put('stoneL',box(.86,.18,.86,0,.09,0),m);o(.33,.42,.2,.28);o(.16,.18,.7,.72);o(.39,.25,.15,1.14);for(let i=0;i<4;i++){const a=i*PI/2+PI/4;put('stoneL',box(.12,.42,.12,Math.cos(a)*.25,1.43,Math.sin(a)*.25),m);}put('glow',box(.32,.36,.32,0,1.42,0),m);o(.10,.58,.25,1.76);o(.02,.14,.24,2.0);shade(x-.4,z-.4,x+.4,z+.4,.6,.5);});
  /* ---- mountains and sky ---- */
  {const sd=TEMPLE.sunD.value;[[88,20,3,'#3a1a16','#a8481f',.04],[126,40,8,'#3f1e28','#8e4034',.15],[180,66,12,'#463050','#7c4a62',.30],[250,92,19,'#54427a','#7d5c92',.46]].forEach(([rad,h,seed,a,b,hz])=>{const N=low?90:200,K=low?5:9,p=[],c=[],I=[],ns=(x,s)=>{const i=Math.floor(x),f=x-i,u=f*f*(3-2*f),H=n=>{const v=Math.sin((n+s*91.7)*127.1+311.7)*43758.5453;return v-Math.floor(v);};return lerp(H(i),H(i+1),u)*2-1;};
      const F=q=>{let s=0,am=1,fr=3;for(let i=0;i<6;i++){s+=am*Math.abs(ns(q*fr*4+seed*7,seed+i));am*=.52;fr*=2.07;}return s/1.9;};const c0=lin(a),c1=lin(b),fogC=lin('#b98098');
      const pt=(i,k)=>{const q=(i%N)/N,A=q*TAU,H=h*(.35+F(q)*(q>.985?1:1)),u=k/K,r=rad-(1-u)*h*1.7+ns(q*138,k+seed)*h*.12;return new TH.Vector3(Math.cos(A)*r,Math.pow(u,1.15)*H+ns(q*251+k*3,seed+20)*.06*h*u*(1-u)*4-6,Math.sin(A)*r);};
      for(let i=0;i<=N;i++)for(let k=0;k<=K;k++){const v=pt(i,k),e1=pt(i+1,k).sub(v),e2=pt(i,k<K?k+1:k-1).sub(v);if(k===K)e2.negate();const n=e1.cross(e2).normalize();if(n.y<0)n.negate();const li=.42+.95*Math.max(0,n.dot(sd)),q=c0.clone().lerp(c1,clamp(k/K*.7+ns(i*.45+k,seed)*.3,0,1)).multiplyScalar(li).lerp(fogC,clamp(hz+(1-k/K)*.32,0,.94));p.push(v.x,v.y,v.z);c.push(q.r,q.g,q.b);}
      for(let i=0;i<N;i++)for(let k=0;k<K;k++){const A=i*(K+1)+k,B=A+K+1;I.push(A,B,A+1,A+1,B,B+1);}const g=new TH.BufferGeometry();g.setAttribute('position',new TH.Float32BufferAttribute(p,3));g.setAttribute('color',new TH.Float32BufferAttribute(c,3));g.setIndex(I);const m=new TH.Mesh(g,new TH.MeshBasicMaterial({vertexColors:true,side:TH.DoubleSide,fog:false}));m.frustumCulled=false;mapGroup.add(m);});}
  {const st=tex('tsky',true);const g=new TH.SphereGeometry(20,48,18,0,TAU,0,(98/180)*PI),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++){const a=Math.atan2(p.getZ(i),p.getX(i)),el=Math.asin(clamp(p.getY(i)/20,-1,1))*180/PI;u.setXY(i,0,(el+8)/98);}{const W=49;for(let j=0;j<=18;j++)for(let i=0;i<W;i++){const a=PI-i/48*TAU;u.setX(j*W+i,1-i/48);}}
    const m=new TH.Mesh(g,new TH.ShaderMaterial({uniforms:{t:{value:st}},side:TH.BackSide,depthWrite:false,depthTest:false,vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',fragmentShader:`uniform sampler2D t;varying vec3 d;void main(){vec3 n=normalize(d);float e=asin(clamp(n.y,-1.,1.))*57.29578,a=atan(n.z,n.x)/6.2831853+.5;vec2 u=vec2(a,clamp((e+8.)/98.,.002,.998));gl_FragColor=vec4(texture2DLodEXT0(u),1.);}`.replace('texture2DLodEXT0(u)','texture2D(t,u,-8.).rgb')}));m.frustumCulled=false;m.renderOrder=-1000;m.userData.sky=true;mapGroup.add(m);TEMPLE.sky=st;st.wrapS=TH.RepeatWrapping;st.minFilter=TH.LinearFilter;st.generateMipmaps=false;st.anisotropy=1;
    if(!low)envFromSky(st);}
  /* ---- hand everything to the scene ---- */
  const noCast={floor:1,ground:1,win:1,silk:1,glow:1,soffit:1,tip:1,gold:1};
  for(const k in quads){const m=quads[k].mesh(M[k]);m.castShadow=true;m.receiveShadow=!low;mapGroup.add(m);}
  for(const k in P){const m=new TH.Mesh(merge(P[k]),M[k]);m.castShadow=!low&&!noCast[k];m.receiveShadow=!low;m.frustumCulled=false;mapGroup.add(m);P[k].forEach(g=>g.dispose());}
  {const g=new TH.BufferGeometry();g.setAttribute('position',new TH.Float32BufferAttribute(sh.p,3));g.setAttribute('color',new TH.Float32BufferAttribute(sh.c,4));g.setIndex(sh.i);const m=new TH.Mesh(g,new TH.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:TH.DoubleSide,fog:false,polygonOffset:true,polygonOffsetFactor:-1}));m.frustumCulled=false;m.renderOrder=-1;mapGroup.add(m);}
  mapGroup.userData.tick=()=>{TEMPLE.time.value=(performance.now()/1000)%3600;};
};
// reflections and soft light come from the painted sky once it has arrived
function envFromSky(t){const go=()=>{try{if(visMapId!=='maple'||gfxLow)return;if(!pmrem)pmrem=new TH.PMREMGenerator(renderer);const c=document.createElement('canvas');c.width=512;c.height=256;const g=c.getContext('2d');g.fillStyle='#6a4030';g.fillRect(0,0,512,256);g.drawImage(t.image,0,0,512,Math.round(256*98/180));const q=g.createLinearGradient(0,132,0,256);q.addColorStop(0,'rgba(140,84,56,1)');q.addColorStop(1,'rgba(70,42,32,1)');g.fillStyle=q;g.fillRect(0,130,512,126);
    const e=new TH.CanvasTexture(c);e.mapping=TH.EquirectangularReflectionMapping;e.encoding=TH.sRGBEncoding;const rt=pmrem.fromEquirectangular(e);e.dispose();if(envRT)envRT.dispose();envRT=rt;scene.environment=envRT.texture;if(typeof vmScene!=='undefined')vmScene.environment=envRT.texture;}catch(e){console.warn('temple env',e);}};
  if(t.image&&t.image.width)go();else{TEMPLE.busy=true;let n=0;const w=()=>{if(t.image&&t.image.width){TEMPLE.busy=false;go();}else if(n++<200)setTimeout(w,150);else TEMPLE.busy=false;};setTimeout(w,100);}}
})();
