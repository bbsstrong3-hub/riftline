'use strict';
/* ================= VFX ENGINE =================
   GPU particles (closed-form motion, one draw call per scene), instanced beams, shader ground decals / columns / shells, growing crystals,
   lightning, physical debris, body-dissolve on characters. Every colour comes from a gradient ramp (LUT) indexed by "heat", so one fire or
   liquid simulation can be lava, dragon fire, poison or blood. Colours are display-space and premultiplied: they stay saturated on bright walls.
   Textures: assets/vfx_pages.jpg = Unity Labs flipbooks (CC0), Kenney Particle Pack (CC0) and shapes / liquid simulations made for this game. */
(function(){
const V=window.VFX=window.VFX&&window.VFX._keep?window.VFX:{};
const T3=THREE,C01=(x)=>x<0?0:x>1?1:x,rnd=(a,b)=>a+Math.random()*(b-a),TAU=Math.PI*2;
V.t=V.t||0;V.ready=V.ready||false;V.q=.8;
V.rnd=rnd;
/* ---------- gradient ramps ---------- */
// [position, colour, opacity]
const L={
  magma:[[0,'#140503',1],[.16,'#2a0804',1],[.32,'#7a1204',1],[.48,'#d63205',1],[.62,'#ff6a10',1],[.77,'#ffab24',1],[.9,'#ffe070',1],[1,'#fffbe0',1]],
  fire:[[0,'#1a0400',0],[.14,'#4a0c02',.55],[.34,'#c42604',.95],[.54,'#ff6510',1],[.74,'#ffb02c',1],[.9,'#ffe88a',1],[1,'#fffdf0',1]],
  soot:[[0,'#0d0b0b',1],[.35,'#2a2523',1],[.7,'#4c4541',1],[1,'#7a716a',1]],
  dust:[[0,'#6b5030',1],[.35,'#a88452',1],[.7,'#dcbb82',1],[1,'#fff0cc',1]],
  sand:[[0,'#4c2f12',1],[.3,'#9a6a2c',1],[.55,'#d9a24a',1],[.78,'#f5d083',1],[1,'#fff8dc',1]],
  ice:[[0,'#0a2a5c',1],[.25,'#1c62b4',1],[.5,'#4db4f0',1],[.74,'#a9e6ff',1],[1,'#ffffff',1]],
  frostmist:[[0,'#5d9fd6',1],[.45,'#a8dcf7',1],[1,'#ffffff',1]],
  obsidian:[[0,'#07040d',1],[.22,'#160b2a',1],[.42,'#3c1a7a',1],[.62,'#7b3df0',1],[.82,'#c59bff',1],[1,'#ffffff',1]],
  void:[[0,'#02000a',1],[.2,'#10032c',1],[.42,'#3a0d86',1],[.62,'#7a2cf0',1],[.8,'#c26bff',1],[1,'#ffe9ff',1]],
  voidfire:[[0,'#0a0018',0],[.16,'#22064e',.7],[.36,'#5a12c8',1],[.56,'#a53cff',1],[.76,'#f08cff',1],[1,'#ffffff',1]],
  blossom:[[0,'#8c2456',1],[.25,'#d9558c',1],[.5,'#ff93bb',1],[.75,'#ffcfe0',1],[1,'#ffffff',1]],
  gold:[[0,'#2e1604',1],[.2,'#6e3f0a',1],[.42,'#c08318',1],[.62,'#f4be3c',1],[.8,'#ffe58c',1],[1,'#fffdf0',1]],
  dragon:[[0,'#021a18',1],[.2,'#04433c',1],[.42,'#0a8f78',1],[.62,'#23e0b0',1],[.8,'#9affd8',1],[1,'#ffffff',1]],
  dragonfire:[[0,'#012018',0],[.16,'#03493f',.7],[.36,'#0aa183',1],[.56,'#2af0be',1],[.76,'#b6ffe6',1],[1,'#ffffff',1]],
  storm:[[0,'#0b1236',1],[.24,'#2340b0',1],[.46,'#4f8cff',1],[.66,'#9fd4ff',1],[.84,'#fff6b8',1],[1,'#ffffff',1]],
  stormcloud:[[0,'#10131f',1],[.4,'#343b52',1],[.75,'#6f7a99',1],[1,'#b9c6e4',1]],
  toxic:[[0,'#061a02',1],[.2,'#174a06',1],[.42,'#3f9a0c',1],[.62,'#86e61c',1],[.82,'#d6ff6a',1],[1,'#fdffe0',1]],
  toxicgas:[[0,'#1c4a08',1],[.45,'#58a81a',1],[1,'#cdf562',1]],
  galaxy:[[0,'#06031a',1],[.2,'#1b0f4e',1],[.4,'#4a2aa8',1],[.58,'#b14cf0',1],[.74,'#ff8ad6',1],[.88,'#ffe0b8',1],[1,'#ffffff',1]],
  crimson:[[0,'#120004',1],[.2,'#40000c',1],[.42,'#960016',1],[.62,'#f01832',1],[.8,'#ff7a80',1],[1,'#fff0f0',1]],
  crimsonfire:[[0,'#100003',0],[.16,'#3a000a',.75],[.36,'#9c0016',1],[.56,'#ff2036',1],[.76,'#ff8a80',1],[1,'#fff4ee',1]],
  aurora:[[0,'#062a3c',1],[.2,'#0b7a72',1],[.38,'#24e08e',1],[.54,'#8dffc0',1],[.68,'#7ab4ff',1],[.82,'#c070ff',1],[1,'#ffffff',1]],
  ocean:[[0,'#02183c',1],[.22,'#06498c',1],[.44,'#1488d6',1],[.64,'#49c8f2',1],[.82,'#b4f2ff',1],[1,'#ffffff',1]],
  neon:[[0,'#0a0626',1],[.2,'#2a12a0',1],[.4,'#f01ec0',1],[.56,'#ff5ae0',1],[.72,'#3aeaff',1],[.88,'#b8faff',1],[1,'#ffffff',1]],
  cyan:[[0,'#02141c',1],[.24,'#045a78',1],[.48,'#10b4e0',1],[.7,'#6cf0ff',1],[1,'#ffffff',1]],
  teal:[[0,'#021c1a',1],[.24,'#0a5a50',1],[.48,'#20b8a0',1],[.7,'#7af5dc',1],[1,'#ffffff',1]],
  orange:[[0,'#2a0c00',1],[.24,'#8a3204',1],[.48,'#f07a18',1],[.72,'#ffc06a',1],[1,'#ffffff',1]],
  holy:[[0,'#5a3c10',1],[.24,'#b98a34',1],[.48,'#ffd878',1],[.7,'#fff0c0',1],[1,'#ffffff',1]],
  starlight:[[0,'#1a2a6c',1],[.3,'#5c7cd8',1],[.55,'#b8ccff',1],[.78,'#ffeec4',1],[1,'#ffffff',1]],
  pumpkin:[[0,'#1a0630',1],[.2,'#4c1478',1],[.38,'#b8420a',1],[.58,'#ff8a14',1],[.78,'#ffce58',1],[1,'#fffbe6',1]],
  spook:[[0,'#12041f',1],[.3,'#3c1264',1],[.6,'#8c3cd8',1],[.85,'#d6a4ff',1],[1,'#ffffff',1]],
  xmas:[[0,'#5c0410',1],[.25,'#c4182a',1],[.5,'#ff5a5a',1],[.72,'#ffe2b0',1],[1,'#ffffff',1]],
  xgreen:[[0,'#04240e',1],[.3,'#0f7a34',1],[.6,'#4fe07a',1],[1,'#ffffff',1]],
  candy:[[0,'#c05a8c',1],[.25,'#ff9cc8',1],[.5,'#ffd6ea',1],[.72,'#c4e8ff',1],[1,'#ffffff',1]],
  white:[[0,'#606a78',1],[.5,'#c4ced8',1],[1,'#ffffff',1]],
  red:[[0,'#2a0206',1],[.3,'#a80e1c',1],[.6,'#ff3c48',1],[1,'#ffffff',1]],
  blood:[[0,'#1c0003',1],[.4,'#6a0410',1],[.75,'#b81022',1],[1,'#ff9a96',1]],
  leaf:[[0,'#1e3a10',1],[.5,'#6aa83a',1],[1,'#e4ffb0',1]],
  // agents
  steel:[[0,'#141a26',1],[.25,'#3c4c66',1],[.5,'#8fa6c8',1],[.75,'#d6e4f6',1],[1,'#ffffff',1]],
  olive:[[0,'#141c08',1],[.25,'#3c5a18',1],[.5,'#8fbf4a',1],[.75,'#d8f0a0',1],[1,'#ffffff',1]],
  mint:[[0,'#04241a',1],[.25,'#0f7a52',1],[.5,'#46d896',1],[.75,'#b4ffd8',1],[1,'#ffffff',1]],
  rose:[[0,'#2a041e',1],[.25,'#a0146e',1],[.5,'#ff4fb0',1],[.75,'#ffb0e0',1],[1,'#ffffff',1]],
  amber:[[0,'#2a1400',1],[.25,'#9a5200',1],[.5,'#ffae1e',1],[.75,'#ffe08a',1],[1,'#ffffff',1]],
  violet:[[0,'#140a2c',1],[.25,'#4c2c9c',1],[.5,'#a47cff',1],[.75,'#dccaff',1],[1,'#ffffff',1]],
  indigo:[[0,'#080a2c',1],[.25,'#2a2ca0',1],[.5,'#6a70ff',1],[.75,'#c2c8ff',1],[1,'#ffffff',1]],
  azure:[[0,'#03142c',1],[.25,'#0c4a9c',1],[.5,'#3c9cff',1],[.75,'#aee0ff',1],[1,'#ffffff',1]],
  yellow:[[0,'#221c00',1],[.25,'#7a6a08',1],[.5,'#f0dc3c',1],[.75,'#fff6a8',1],[1,'#ffffff',1]],
  sky:[[0,'#2c4a6a',1],[.25,'#6aa0cc',1],[.5,'#b4dcf6',1],[.75,'#e4f6ff',1],[1,'#ffffff',1]],
  mist:[[0,'#26333f',1],[.3,'#566e82',1],[.6,'#94aebf',1],[.85,'#d4e4ee',1],[1,'#ffffff',1]],
  shadow:[[0,'#020006',1],[.3,'#0c0418',1],[.55,'#2a0c50',1],[.75,'#7a2cf0',1],[.9,'#d8a0ff',1],[1,'#ffffff',1]],
  foam:[[0,'#8a7f78',1],[.35,'#cfc4bc',1],[.7,'#f6f0ec',1],[1,'#ffffff',1]],
  cloud:[[0,'#6d8aa6',1],[.35,'#a9c4da',1],[.65,'#dcecf7',1],[1,'#ffffff',1]],
  ink:[[0,'#07090f',1],[.35,'#1a2030',1],[.65,'#39435c',1],[.88,'#8494b8',1],[1,'#e4ecff',1]]};
const LN=Object.keys(L),NL=64;V.lutRow=n=>{const i=LN.indexOf(n);return ((i<0?0:i)+.5)/NL;};
const hx=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
function lutTex(){const d=new Uint8Array(256*NL*4);LN.forEach((n,r)=>{const S=L[n];for(let i=0;i<256;i++){const x=i/255;let a=S[0],b=S[S.length-1];for(let k=0;k<S.length-1;k++)if(x>=S[k][0]&&x<=S[k+1][0]){a=S[k];b=S[k+1];break;}
    const u=b[0]>a[0]?(x-a[0])/(b[0]-a[0]):0,ca=hx(a[1]),cb=hx(b[1]),o=(r*256+i)*4;for(let j=0;j<3;j++)d[o+j]=ca[j]+(cb[j]-ca[j])*u;d[o+3]=255*(a[2]+(b[2]-a[2])*u);}});
  const t=new T3.DataTexture(d,256,NL,T3.RGBAFormat);t.magFilter=t.minFilter=T3.LinearFilter;t.wrapS=t.wrapT=T3.ClampToEdgeWrapping;t.needsUpdate=true;t._shared=true;return t;}
V.lutCol=(n,x)=>{const S=L[n]||L.fire;let a=S[0],b=S[S.length-1];for(let k=0;k<S.length-1;k++)if(x>=S[k][0]&&x<=S[k+1][0]){a=S[k];b=S[k+1];break;}const u=b[0]>a[0]?C01((x-a[0])/(b[0]-a[0])):0,p=hx(a[1]),q=hx(b[1]);return p.map((v,i)=>(v+(q[i]-v)*u)/255);};
V.lutHex=(n,x)=>{const c=V.lutCol(n,x==null?.62:x);return (Math.round(c[0]*255)<<16)|(Math.round(c[1]*255)<<8)|Math.round(c[2]*255);};
/* ---------- textures: 12 grayscale pages packed into 4 RGBA textures ---------- */
const TX=V.TX=V.TX||{};
const dataTex=(d,n,rep)=>{const t=new T3.DataTexture(d,n,n,T3.RGBAFormat);t.magFilter=T3.LinearFilter;t.minFilter=T3.LinearMipmapLinearFilter;t.generateMipmaps=true;t.wrapS=t.wrapT=rep?T3.RepeatWrapping:T3.ClampToEdgeWrapping;t.flipY=false;t.needsUpdate=true;t._shared=true;return t;};
V.load=function(){if(V._ld)return V._ld;TX.lut=lutTex();
  const url=(typeof ASSET_BASE!=='undefined'?ASSET_BASE:'assets/')+'vfx_pages.jpg?v=1';
  // the pages are read back pixel by pixel, which browsers only allow for a picture that is allowed to be read: ask for it that way first, then as a plain download, then as is
  const viaImg=(src,cors)=>new Promise((ok,no)=>{const im=new Image();if(cors)im.crossOrigin='anonymous';im.onload=()=>ok(im);im.onerror=()=>no(new Error('img'));im.src=src;});
  const readable=im=>{const c=document.createElement('canvas');c.width=c.height=1024;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0,8,8,0,0,8,8);g.getImageData(0,0,1,1);return [im,g];};
  const ways=[()=>viaImg(url,true),()=>fetch(url).then(r=>{if(!r.ok)throw new Error('http '+r.status);return r.blob();}).then(b=>viaImg(URL.createObjectURL(b))),()=>viaImg(url,false)];
  const get=k=>k>=ways.length?Promise.reject(new Error('no way in')):Promise.resolve().then(ways[k]).then(readable).catch(()=>get(k+1));
  V._ld=get(0).then(([im,g])=>new Promise(res=>{
      const page=i=>{g.drawImage(im,(i%2)*1024,Math.floor(i/2)*1024,1024,1024,0,0,1024,1024);return g.getImageData(0,0,1024,1024).data;};
      const jobs=[];const mk=(name,chs)=>{const d=new Uint8Array(1024*1024*4);chs.forEach((p,k)=>jobs.push(()=>{const s=page(p);for(let i=0,j=k,n=1024*1024;i<n;i++,j+=4)d[j]=s[i*4];}));jobs.push(()=>{TX[name]=dataTex(d,1024,false);});};
      mk('a',[0,1,2,3]);mk('b',[4,5,6,7]);mk('c',[8,9,10,10]);
      const nd=new Uint8Array(512*512*4);jobs.push(()=>{const s=page(11);for(let q=0;q<4;q++){const ox=(q%2)*512,oy=(q>>1)*512;for(let y=0;y<512;y++)for(let x=0;x<512;x++)nd[(y*512+x)*4+q]=s[((y+oy)*1024+x+ox)*4];}TX.n=dataTex(nd,512,true);});
      jobs.push(()=>{V.ready=true;V.onReady&&V.onReady();res(true);});
      const run=()=>{const t0=performance.now();while(jobs.length&&performance.now()-t0<9)jobs.shift()();if(jobs.length)setTimeout(run,4);};run();})).catch(e=>{V._ld=null;V.fails=(V.fails||0)+1;console.warn('vfx pages',e&&e.message);return false;});
  return V._ld;};
/* ---------- emblems: drawn with paths when first needed (no download). sheet 8, 4x4 ---------- */
V.EMB={wolf:0,shield:1,gear:2,cross:3,clock:4,lock:5,dragon:6,badge:7,spider:8,wing:9,dish:10,hammer:11,drone:12,lotus:13,bolt:14,eye:15};
function emblems(){const c=document.createElement('canvas');c.width=c.height=1024;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,1024,1024);const col=v=>'rgb('+v+','+v+','+v+')';
  const cell=(i,f)=>{g.save();g.beginPath();g.rect((i%4)*256,(i>>2)*256,256,256);g.clip();g.translate((i%4)*256+128,(i>>2)*256+128);g.lineJoin=g.lineCap='round';g.shadowColor='rgba(255,255,255,.55)';g.shadowBlur=7;f();g.restore();};
  const pth=(p,cl)=>{g.beginPath();p.forEach((q,i)=>i?(q.length>2?g.quadraticCurveTo(q[2],q[3],q[0],q[1]):g.lineTo(q[0],q[1])):g.moveTo(q[0],q[1]));if(cl!==false)g.closePath();};
  const sh=(p,fl,st,w,cl)=>{pth(p,cl);if(fl!=null){g.fillStyle=col(fl);g.fill();}if(st!=null){g.strokeStyle=col(st);g.lineWidth=w||5;g.stroke();}};
  const mir=(p,fl,st,w,cl)=>{for(const s of[1,-1])sh(p.map(q=>q.length>2?[q[0]*s,q[1],q[2]*s,q[3]]:[q[0]*s,q[1]]),fl,st,w,cl);};
  const sym=(p,fl,st,w)=>sh(p.concat(p.slice(0,-1).reverse().map(q=>[-q[0],q[1]])),fl,st,w);
  const cir=(x,y,R,fl,st,w,a0,a1)=>{g.beginPath();g.arc(x,y,R,a0||0,a1!=null?a1:6.2832);if(fl!=null){g.fillStyle=col(fl);g.fill();}if(st!=null){g.strokeStyle=col(st);g.lineWidth=w||5;g.stroke();}};
  const ticks=(R0,R1,N,w,v,sk)=>{for(let i=0;i<N;i++){if(sk&&i%sk===0)continue;const a=i/N*6.2832;sh([[Math.sin(a)*R0,-Math.cos(a)*R0],[Math.sin(a)*R1,-Math.cos(a)*R1]],null,v,w,false);}};
  cell(0,()=>{ // wolf
    sym([[0,-52],[20,-62],[50,-116],[66,-58],[92,-4],[74,4],[90,34],[64,34],[70,62],[44,58],[32,84],[14,106],[0,110]],58,235,5);
    mir([[28,-66],[48,-98],[54,-60]],20,150,3);mir([[14,-20],[52,-40],[48,-12],[26,-2]],255,255,2);sym([[0,-34],[12,-10],[18,26],[24,56],[12,80],[0,86]],96,170,3);sym([[0,58],[15,58],[8,72],[0,76]],255,255,2);
    mir([[22,60],[30,78],[16,92],[0,92]],null,200,4,false);mir([[26,74],[23,90],[18,84]],255,255,1);mir([[62,-34],[78,-2]],null,130,4,false);mir([[60,0],[72,26]],null,130,4,false);mir([[46,20],[52,46]],null,130,4,false);});
  cell(1,()=>{ // shield
    sym([[0,-112],[40,-94],[90,-88],[90,-10],[74,48],[40,88],[0,114]],46,240,7);sym([[0,-88],[34,-74],[70,-70],[70,-10],[57,36],[30,68],[0,88]],null,150,4);sym([[0,-54],[14,-18],[50,-18],[22,4],[34,42],[0,18]],235,255,3);});
  cell(2,()=>{ // gear
    const p=[];for(let i=0;i<10;i++){const a=i/10*6.2832,w=.31;[[92,-.5],[112,-.34],[112,.34],[92,.5]].forEach(([R,o])=>p.push([Math.cos(a+o*w*1.25)*R,Math.sin(a+o*w*1.25)*R]));}sh(p,60,240,6);cir(0,0,66,20,200,5);cir(0,0,30,120,255,6);for(let i=0;i<5;i++){const a=i/5*6.2832;sh([[Math.cos(a)*32,Math.sin(a)*32],[Math.cos(a)*64,Math.sin(a)*64]],null,180,9,false);}});
  cell(3,()=>{ // cross
    cir(0,0,108,null,170,4);cir(0,0,96,30,240,6);const q=22,L=66;sh([[-q,-L],[q,-L],[q,-q],[L,-q],[L,q],[q,q],[q,L],[-q,L],[-q,q],[-L,q],[-L,-q],[-q,-q]],245,255,4);ticks(100,112,4,8,255);});
  cell(4,()=>{ // clock
    cir(0,0,116,null,230,5);cir(0,0,102,16,150,3);ticks(88,99,60,2,150,5);ticks(74,99,12,6,250);cir(0,0,58,null,110,2);sh([[0,8],[-34,-34]],null,255,9,false);sh([[0,12],[44,-54]],null,255,6,false);sh([[0,16],[4,-80]],null,200,2,false);cir(0,0,9,255,255,2);
    for(let i=0;i<12;i++){const a=i/12*6.2832;cir(Math.sin(a)*109,-Math.cos(a)*109,2.5,255);}});
  cell(5,()=>{ // target lock
    for(let i=0;i<4;i++){const a=i*Math.PI/2;cir(0,0,98,null,255,8,a+.22,a+1.35);cir(0,0,80,null,140,3,a-.5,a+.5);sh([[Math.cos(a)*112,Math.sin(a)*112],[Math.cos(a)*58,Math.sin(a)*58]],null,255,6,false);}
    for(let i=0;i<4;i++){const a=i*Math.PI/2+Math.PI/4;const x=Math.cos(a),y=Math.sin(a);sh([[x*46-y*14,y*46+x*14],[x*34,y*34],[x*46+y*14,y*46-x*14]],null,235,6,false);}cir(0,0,5,255);cir(0,0,20,null,170,3);});
  cell(6,()=>{ // dragon
    mir([[20,-52],[36,-84,24,-72],[30,-118,44,-104],[52,-92,46,-108],[78,-104],[58,-74,66,-86],[44,-40]],70,235,4);
    mir([[46,-44],[96,-62],[74,-26],[112,-22],[82,2],[108,24],[72,26],[84,54],[50,46]],34,170,4);
    sym([[0,-58],[26,-50],[52,-30],[56,0],[44,22],[42,52],[30,74],[0,82]],62,240,5);mir([[10,-10],[44,-26],[42,-4],[20,2]],255,255,2);mir([[8,-30],[48,-44]],null,220,7,false);sym([[0,20],[16,22],[24,42],[10,52],[0,48]],110,190,3);mir([[8,38],[18,36],[12,46]],255,null);
    mir([[36,58],[28,92],[20,68]],250,255,2);mir([[12,74],[9,92],[4,76]],240,255,2);mir([[34,44],[96,72,62,40],[88,112,112,92]],null,235,5,false);sym([[0,82],[10,96],[0,118]],150,220,3);});
  cell(7,()=>{ // badge
    const p=[];for(let i=0;i<14;i++){const a=i/14*6.2832-Math.PI/2,R=i%2?62:104;p.push([Math.cos(a)*R,Math.sin(a)*R]);}sh(p,54,240,6);for(let i=0;i<7;i++){const a=i/7*6.2832-Math.PI/2;cir(Math.cos(a)*108,Math.sin(a)*108,8,230,255,2);}cir(0,0,46,24,230,5);const q=[];for(let i=0;i<10;i++){const a=i/10*6.2832-Math.PI/2,R=i%2?14:34;q.push([Math.cos(a)*R,Math.sin(a)*R]);}sh(q,255,255,2);});
  cell(8,()=>{ // spider
    mir([[12,-22],[54,-62],[60,-112]],null,235,7,false);mir([[16,-14],[78,-34],[104,-78]],null,235,7,false);mir([[16,-4],[80,12],[112,52]],null,235,7,false);mir([[12,6],[52,44],[58,108]],null,235,7,false);
    g.beginPath();g.ellipse(0,40,32,44,0,0,6.2832);g.fillStyle=col(80);g.fill();g.strokeStyle=col(240);g.lineWidth=5;g.stroke();cir(0,-20,20,110,240,4);sh([[-10,26],[10,26],[0,40],[12,58],[-12,58],[0,40]],255,255,2);mir([[6,-36],[12,-50],[5,-54]],null,255,4,false);cir(-7,-24,4,255);cir(7,-24,4,255);});
  cell(9,()=>{ // wings
    for(let i=0;i<6;i++){const k=i/5;mir([[10,20+i*4],[60+48*(1-k*.45),-84+i*24,30+20*k,-60+i*18],[34+26*(1-k),-6+i*15,70,-20+i*18]],36+i*12,225,4);}sym([[0,-28],[12,0],[8,58],[0,78]],220,255,3);});
  cell(10,()=>{ // dish
    g.save();g.rotate(-.7);g.beginPath();g.ellipse(0,14,78,26,0,0,Math.PI);g.closePath();g.fillStyle=col(64);g.fill();g.strokeStyle=col(240);g.lineWidth=6;g.stroke();sh([[0,14],[0,-34]],null,240,6,false);cir(0,-38,9,255);cir(0,-38,34,null,220,5,-2.3,-.84);cir(0,-38,56,null,180,5,-2.3,-.84);cir(0,-38,78,null,130,5,-2.3,-.84);g.restore();sh([[8,36],[-20,104],[56,104],[26,30]],40,230,5);sh([[-40,106],[74,106]],null,240,8,false);});
  cell(11,()=>{ // hammer
    g.save();g.rotate(.62);sh([[-9,-20],[9,-20],[11,112],[-11,112]],70,220,5);for(let i=0;i<4;i++)sh([[-10,60+i*13],[10,54+i*13]],null,230,4,false);sh([[-72,-84],[-56,-94],[56,-94],[72,-84],[72,-30],[56,-20],[-56,-20],[-72,-30]],96,250,6);sh([[-44,-92],[-44,-22]],null,190,4,false);sh([[44,-92],[44,-22]],null,190,4,false);sh([[-22,-57],[0,-76],[22,-57],[0,-38]],255,255,2);g.restore();});
  cell(12,()=>{ // drone
    for(const s of[1,-1]){sh([[s*28,-6],[s*84,-26]],null,230,9,false);g.beginPath();g.ellipse(s*86,-36,36,7,0,0,6.2832);g.fillStyle=col(120);g.fill();g.strokeStyle=col(240);g.lineWidth=3;g.stroke();sh([[s*86,-26],[s*86,-40]],null,230,7,false);sh([[s*22,24],[s*40,62],[s*22,66]],null,200,6,false);}
    sym([[0,-34],[30,-26],[44,0],[30,30],[0,40]],62,245,6);cir(0,2,18,20,255,6);cir(0,2,7,255);sym([[0,-34],[14,-52],[0,-58]],160,230,3);});
  cell(13,()=>{ // lotus
    const pe=(a,L,w,f)=>{g.save();g.translate(0,56);g.rotate(a);sh([[0,0],[0,-L,w,-L*.45],[0,0,-w,-L*.45]],f,235,4);sh([[0,-6],[0,-L*.8]],null,110,2,false);g.restore();};for(const a of[1.45,-1.45])pe(a,104,46,30);for(const a of[1.02,-1.02])pe(a,122,52,44);for(const a of[.55,-.55])pe(a,140,56,62);pe(0,158,60,88);cir(0,-20,9,255);});
  cell(14,()=>{ // bolt
    cir(0,0,106,null,230,6);cir(0,0,92,22,120,3);sh([[22,-92],[-46,14],[-4,14],[-24,92],[48,-20],[6,-20]],245,255,4);for(let i=0;i<8;i++){const a=i/8*6.2832+.39;sh([[Math.cos(a)*99,Math.sin(a)*99],[Math.cos(a)*116,Math.sin(a)*116]],null,220,6,false);}});
  cell(15,()=>{ // eye
    for(let i=-4;i<=4;i++){const a=i*.24;sh([[Math.sin(a)*66,-Math.cos(a)*52],[Math.sin(a)*(112-Math.abs(i)*3),-Math.cos(a)*(92-Math.abs(i)*2)]],null,200,6-Math.abs(i)*.6,false);sh([[Math.sin(a)*66,Math.cos(a)*52],[Math.sin(a)*100,Math.cos(a)*(78)]],null,130,3,false);}
    sh([[-112,0],[112,0,0,-104],[-112,0,0,104]],26,245,7);cir(0,0,40,110,245,5);for(let i=0;i<16;i++){const a=i/16*6.2832;sh([[Math.cos(a)*18,Math.sin(a)*18],[Math.cos(a)*36,Math.sin(a)*36]],null,200,2,false);}sh([[0,-38],[0,38,14,0],[0,-38,-14,0]],0,255,3);});
  const t=new T3.CanvasTexture(c);t.flipY=false;t.minFilter=T3.LinearMipmapLinearFilter;t.magFilter=T3.LinearFilter;t.generateMipmaps=true;t._shared=true;return t;}
const PREMUL={transparent:true,depthWrite:false,blending:T3.CustomBlending,blendEquation:T3.AddEquation,blendSrc:T3.OneFactor,blendDst:T3.OneMinusSrcAlphaFactor,blendSrcAlpha:T3.OneFactor,blendDstAlpha:T3.OneMinusSrcAlphaFactor};
V.PREMUL=PREMUL;
/* ---------- particles ---------- */
const STR=44;
// sheet ids: 0 explosion(25) 1 smoke(64) 2 energy ball(64) 3 flame(64) 4 liquid(32 crown + 32 splat) 5 sprites(64 cells) 6 ground decals(4)
const PV=`attribute vec4 iA,iB,iC,iD,iE,iF,iG,iH,iI,iJ,iK;uniform float uT;uniform vec3 uDown;
varying vec4 vU;varying vec4 vC;varying vec4 vP;varying vec4 vQ;
vec2 cell(float f,float g,vec2 uv){float c=mod(f+.01,g),r=floor((f+.01)/g);return (vec2(floor(c),r)+uv)/g;}
void main(){float t=uT-iA.w,Lf=iB.w;if(t<0.||t>=Lf||Lf<=0.){gl_Position=vec4(2.,2.,2.,1.);return;}
  float k=t/Lf,d=iD.y;float f=d>.001?(1.-exp(-d*t))/d:t;
  vec3 p=iA.xyz+iB.xyz*f+uDown*iD.x*(d>.001?(t-f)/d:.5*t*t);
  if(iH.w!=0.||iI.x!=0.){vec3 r=p-iH.xyz;float a=iH.w*(iI.x>0.?t*(1.+k*2.):t),q=1.-iI.x*k*k,cs=cos(a),sn=sin(a);r.xz=mat2(cs,sn,-sn,cs)*r.xz*q;r.y*=iI.x>0.?q:1.;p=iH.xyz+r;}
  if(iI.y>0.){vec3 s=iA.xyz*7.3+iA.w*3.1+iC.z;p+=iI.y*min(1.,t*2.5)*vec3(sin(t*iI.z+s.x*4.),.6*sin(t*iI.z*.83+s.y*5.+1.7),sin(t*iI.z*1.13+s.z*6.+3.1));}
  float ks=1.-pow(1.-k,max(iK.w,.05));float s=mix(iC.x,iC.y,ks);float a=iC.z+iC.w*t;vec2 q=position.xy;float w=iD.w;
  if(iI.w!=0.)w*=.12+.88*abs(cos(iI.w*t+iC.z*3.));
  vec4 mv;float m=iJ.w;
  if(m<.5){float c=cos(a),n=sin(a);vec2 o=vec2(q.x*w,q.y);o=vec2(o.x*c-o.y*n,o.x*n+o.y*c)*s;mv=modelViewMatrix*vec4(p,1.);mv.xy+=o;}
  else if(m<1.5){vec3 v=iB.xyz*exp(-d*t)+uDown*iD.x*(d>.001?(1.-exp(-d*t))/d:t);vec3 vv=(modelViewMatrix*vec4(v,0.)).xyz;float sp=length(v);vec2 dir=length(vv.xy)>1e-4?normalize(vv.xy):vec2(0.,1.);
    float ln=s*(1.+iD.z*sp*(length(vv.xy)/max(sp,1e-4)));vec2 o=vec2(-dir.y,dir.x)*q.x*s*w-dir*(q.y)*ln;mv=modelViewMatrix*vec4(p,1.);mv.xy+=o;}
  else if(m<2.5){vec3 N=normalize(iJ.xyz);vec3 X=normalize(abs(N.y)>.9?cross(N,vec3(0.,0.,1.)):cross(N,vec3(0.,1.,0.)));vec3 Y=cross(N,X);float c=cos(a),n=sin(a);vec2 o=vec2(q.x*w*c-q.y*n,q.x*w*n+q.y*c)*s;mv=modelViewMatrix*vec4(p+X*o.x+Y*o.y,1.);}
  else{mv=modelViewMatrix*vec4(p,1.);vec3 up=(modelViewMatrix*vec4(0.,1.,0.,0.)).xyz;vec3 rt=normalize(vec3(mv.z*up.y-mv.y*up.z,mv.x*up.z-mv.z*up.x,mv.y*up.x-mv.x*up.y)+vec3(1e-5,0.,0.));if(rt.x<0.)rt=-rt;float sg=iC.w<0.?-1.:1.;mv.xyz+=rt*q.x*w*s*sg+up*(q.y+.5)*s;}
  gl_Position=projectionMatrix*mv;
  float g=iE.x<.5?5.:iE.x>6.5?4.:iE.x>5.5?2.:8.;vec2 uv=vec2(position.x+.5,.5-position.y);float fr=iE.y;vQ.w=0.;vec2 u0,u1;
  if(iE.z>1.){float n=iE.z,x=iE.w>0.?mod(t*iE.w,n):k*(n-1.001);float a0=floor(x),a1=iE.w>0.?mod(a0+1.,n):min(a0+1.,n-1.);u0=cell(fr+a0,g,uv);u1=cell(fr+a1,g,uv);vQ.w=x-a0;}else{u0=u1=cell(fr,g,uv);}if(iE.x>2.5&&iE.x<3.5){u0=uv;u1=vec2(fract(iC.z*.37+iA.w*.13)*7.,t*(1.+.25*fract(iC.z)));vQ.w=0.;}
  vU=vec4(u0,u1);float fi=iK.x>0.?min(1.,k/iK.x):1.;float fo=iK.z>0.?min(1.,(1.-k)/iK.z):1.;
  vC=vec4(iG.rgb,iG.a*fi*fo);vP=vec4(mix(iF.y,iF.z,k),iF.x,iF.w,iK.y*k);vQ.x=iE.x;vQ.y=0.;vQ.z=0.;}`;
const PF=`uniform sampler2D tA,tB,tC,tL,tN;uniform sampler2D tD;varying vec4 vU;varying vec4 vC;varying vec4 vP;varying vec4 vQ;
void main(){float I,A;float s=vQ.x;
  if(s<.5){vec2 x=mix(texture2D(tA,vU.xy).rg,texture2D(tA,vU.zw).rg,vQ.w);I=x.r;A=x.g;}
  else if(s<1.5){vec2 x=mix(texture2D(tA,vU.xy).ba,texture2D(tA,vU.zw).ba,vQ.w);I=x.r;A=x.g;}
  else if(s<2.5){float x=mix(texture2D(tB,vU.xy).r,texture2D(tB,vU.zw).r,vQ.w);I=min(1.,x*1.5);A=smoothstep(.03,.42,x);}
  else if(s<3.5){ // flame: licks that sway, pinch off and climb (drawn, not filmed, so it stays sharp at any size)
    float v=1.-vU.y,u=vU.x-.5,sd=vU.z,t=vU.w;float n1=texture2D(tN,vec2(u*.34+sd,v*.24-t*.40)).r,n2=texture2D(tN,vec2(u*.62+sd*1.7,v*.42-t*.72)).r,n3=texture2D(tN,vec2(u*1.35-sd,v*.95-t*1.30)).r;
    float sw=(n1-.5)*1.05*v;float w=.43*pow(max(0.,1.-v),.62)*smoothstep(-.10,.20,v)+.004;float d=1.-abs(u+sw)/w;float h=d*1.02-v*.30+(n2-.5)*(.55+v*2.0)+(n3-.5)*(.25+v*.7);
    A=smoothstep(.02,.17,h)*smoothstep(0.,.05,v)*smoothstep(.5,.42,abs(u));I=clamp(.30+h*.62+.16*(1.-v)-v*.16,0.,1.);}
  else if(s<4.5){vec2 x=mix(texture2D(tB,vU.xy).ba,texture2D(tB,vU.zw).ba,vQ.w);I=x.r/max(x.g,.25);A=smoothstep(.12,.6,x.g);}
  else if(s<5.5){vec2 x=texture2D(tC,vU.xy).rg;I=x.r;A=x.g;}
  else if(s<6.5){float x=texture2D(tC,vU.xy).b;I=x;A=x;}
  else if(s<7.5){float x=texture2D(tB,vU.xy).g;I=x;A=smoothstep(.03,.13,x);}
  else{vec2 x=texture2D(tD,vU.xy).rg;I=x.r;A=smoothstep(.02,.30,x.r);}
  float e=vP.w;A=clamp((A-e)/max(1.-e,.02),0.,1.);if(A<.004)discard;
  vec4 c=texture2D(tL,vec2(clamp(I*vP.x,0.,1.)*.992+.004,vP.y));float a=A*c.a*vC.a;gl_FragColor=vec4(c.rgb*vC.rgb*a,a*(1.-vP.z));}`;
const SHEET={ex:0,smoke:1,ball:2,flame:3,liq:4,spr:5,dec:6,big:7,emb:8};
V.BIG={wraith:0,wraith2:1,dskull:2,moon:3,butterfly:4,fish:5,whale:6,eye:7,ankh:8,crown:9,note:10,raven:11,snowman:12,lolli:13,pumpkin:14,gskull:15};
const SPR=V.SPR={glow:0,dot:1,star:2,star2:3,streak:4,ring:5,halo:6,spark:7,puff:8,puff2:9,smokering:10,bits:11,scorch:12,fire:13,muz:14,muz2:15,petal:16,petal2:17,flower:18,leaf:19,flake:20,flake2:21,shard:22,shard2:23,crystal:24,ob1:25,ob2:26,gem:27,coin:28,coin2:29,coin3:30,glint:31,bubble:32,drop:33,blob:34,foam:35,arc:36,arc2:37,elec:38,elec2:39,bat:40,bat2:41,skull:42,ghost:43,face:44,heart:45,star5:46,gift:47,rune:48,rune2:49,rune3:50,rune4:51,pixel:52,hex:53,plus:54,lock:55,slash:56,twirl:57,twirl2:58,feather:59,scale:60,claw:61,moon:62,wisp:63};
const systems=V.systems=[];
class PSys{
  constructor(root,cap,order){this.cap=cap;this.root=root;this.head=0;this.until=-1;this.lo=1e9;this.hi=-1;this.wrap=false;const g=new T3.InstancedBufferGeometry();
    g.setAttribute('position',new T3.BufferAttribute(new Float32Array([-.5,-.5,0,.5,-.5,0,.5,.5,0,-.5,.5,0]),3));g.setIndex([0,1,2,0,2,3]);
    this.arr=new Float32Array(cap*STR);const ib=this.ib=new T3.InstancedInterleavedBuffer(this.arr,STR,1);ib.setUsage(T3.DynamicDrawUsage);'ABCDEFGHIJK'.split('').forEach((c,i)=>g.setAttribute('i'+c,new T3.InterleavedBufferAttribute(ib,4,i*4)));
    g.instanceCount=cap;this.u={uT:{value:0},uDown:{value:new T3.Vector3(0,-1,0)},tA:{value:null},tB:{value:null},tC:{value:null},tL:{value:null},tN:{value:null},tD:{value:null}};this.pd=[1e9,-1,false];
    this.mat=new T3.ShaderMaterial(Object.assign({vertexShader:PV,fragmentShader:PF,uniforms:this.u,side:T3.DoubleSide},PREMUL));this.mesh=new T3.Mesh(g,this.mat);this.mesh.frustumCulled=false;this.mesh.renderOrder=order||20;this.mesh.visible=false;this.mesh.userData.keep=true;this.mesh.matrixAutoUpdate=false;this.mesh.onAfterRender=()=>{this.pd=[1e9,-1,false];};root.add(this.mesh);systems.push(this);}
  /* o: sheet,f(frame),n(frames),fps,p[3],v[3],s0,s1,life,g,drag,st(stretch),as(aspect),rot,spin,lut,h0,h1,add,col[3],a,c[3](centre),sw,pull,tu,tf,flip,mode,nrm[3],fi,er,fo,sp,delay */
  add(o){const i=this.head,a=this.arr,k=i*STR,p=o.p,v=o.v||Z3,t=V.t+(o.delay||0),lf=o.life||1,c=o.c||Z3,col=o.col||W3,n=o.nrm||UP;
    a[k]=p[0];a[k+1]=p[1];a[k+2]=p[2];a[k+3]=t;a[k+4]=v[0];a[k+5]=v[1];a[k+6]=v[2];a[k+7]=lf;
    a[k+8]=o.s0!=null?o.s0:.1;a[k+9]=o.s1!=null?o.s1:a[k+8];a[k+10]=o.rot!=null?o.rot:Math.random()*TAU;a[k+11]=o.spin||0;
    a[k+12]=o.g||0;a[k+13]=o.drag||0;a[k+14]=o.st||0;a[k+15]=o.as!=null?o.as:1;
    a[k+16]=o.sheet!=null?o.sheet:5;a[k+17]=o.f||0;a[k+18]=o.n||1;a[k+19]=o.fps||0;
    a[k+20]=V.lutRow(o.lut||'fire');a[k+21]=o.h0!=null?o.h0:1;a[k+22]=o.h1!=null?o.h1:a[k+21];a[k+23]=o.add||0;
    a[k+24]=col[0];a[k+25]=col[1];a[k+26]=col[2];a[k+27]=o.a!=null?o.a:1;a[k+28]=c[0];a[k+29]=c[1];a[k+30]=c[2];a[k+31]=o.sw||0;
    a[k+32]=o.pull||0;a[k+33]=o.tu||0;a[k+34]=o.tf||3;a[k+35]=o.flip||0;a[k+36]=n[0];a[k+37]=n[1];a[k+38]=n[2];a[k+39]=o.mode||(o.st?1:0);
    a[k+40]=o.fi!=null?o.fi:.04;a[k+41]=o.er||0;a[k+42]=o.fo!=null?o.fo:.35;a[k+43]=o.sp!=null?o.sp:2;
    if(i<this.lo)this.lo=i;if(i>this.hi)this.hi=i;this.head=(i+1)%this.cap;if(this.head===0)this.wrap=true;if(t+lf>this.until)this.until=t+lf;return this;}
  flush(){const u=this.u;u.uT.value=V.t;if(!u.tA.value&&V.ready){u.tA.value=TX.a;u.tB.value=TX.b;u.tC.value=TX.c;u.tL.value=TX.lut;u.tN.value=TX.n;}if(!u.tD.value)u.tD.value=TX.d||(TX.d=emblems());
    if(this.hi>=0){const d=this.pd,r=this.ib.updateRange;d[0]=Math.min(d[0],this.lo);d[1]=Math.max(d[1],this.hi);d[2]=d[2]||this.wrap;if(d[2]){r.offset=0;r.count=-1;}else{r.offset=d[0]*STR;r.count=(d[1]-d[0]+1)*STR;}this.ib.needsUpdate=true;this.lo=1e9;this.hi=-1;this.wrap=false;}
    this.mesh.visible=V.ready&&V.t<this.until;}
  clear(){this.arr.fill(0);this.until=-1;this.lo=0;this.hi=this.cap-1;this.wrap=true;}
}
const Z3=[0,0,0],W3=[1,1,1],UP=[0,1,0];
V.PSys=PSys;
V.world=null;V.vm=null;V.vbeams=null;V.pv=null;
// spawn helper: V.p(sys,{...}); arrays of randoms welcome
V.p=(S,o)=>{if(S)S.add(o);};
V.num=n=>Math.max(1,Math.round(n*V.q));
/* ---------- beams: tracers, lightning lines, lasers (instanced quads, one draw call) ---------- */
const BV=`attribute vec4 iA,iB,iC,iD,iE;uniform float uT;varying vec4 vB;varying vec4 vC;varying vec4 vD;varying vec2 vE;
void main(){float t=uT-iA.w,L=iB.w;if(t<0.||t>=L||L<=0.){gl_Position=vec4(2.,2.,2.,1.);return;}float k=t/L;vec3 A=iA.xyz,B=iB.xyz;float ln=distance(A,B);float u=position.x;
  vec3 P=mix(A,B,u);P.y-=iD.z*t*t*u;vec4 a=viewMatrix*vec4(A,1.),b=viewMatrix*vec4(B,1.),p=viewMatrix*vec4(P,1.);vec3 dr=normalize(b.xyz-a.xyz);vec3 sd=cross(dr,normalize(p.xyz));float l=length(sd);sd=l>1e-4?sd/l:vec3(1.,0.,0.);
  float w=mix(iC.x,iC.y,k);w=max(w,-p.z*.0011);p.xyz+=sd*position.y*w;gl_Position=projectionMatrix*p;vB=vec4(u,position.y,ln,t);vC=vec4(k,iC.z,iC.w,iD.x);vD=iE;vE=vec2(iD.y,iD.w);}`;
const BF=`uniform sampler2D tL,tN;varying vec4 vB;varying vec4 vC;varying vec4 vD;varying vec2 vE;
void main(){float u=vB.x,v=vB.y,ln=vB.z,t=vB.w,k=vC.x,st=vC.y,sd=vC.w;float x=u*ln;float head=vE.x>0.?smoothstep(0.,.8,t*vE.x-x):1.;float I=0.,A=0.;
  if(st<.5){ // energy streak: hot core, noisy edge that burns away from the muzzle end
    vec4 n=texture2D(tN,vec2(x*.16-t*1.3+sd,v*.13+sd));float w=mix(.95,.55,k)*(.55+.6*n.r);float b=smoothstep(w,0.,abs(v));float er=smoothstep(k*1.25-.25,k*1.25+.15,n.g*.55+.45*u+.12);I=b*b*(1.15-k*.45);A=b*er;}
  else if(st<1.5){ // lightning: jagged line with a glow and side forks
    float q=floor(t*26.)*.37+sd;float y=(texture2D(tN,vec2(x*.055+q,q*1.7)).r-.5)*1.25+(texture2D(tN,vec2(x*.24+q*2.,q)).r-.5)*.55;float e=smoothstep(0.,.10,u)*smoothstep(0.,.04,1.-u);y*=e;float d=abs(v-y);float y2=y+(texture2D(tN,vec2(x*.11-q,q*.6)).g-.35)*1.3*smoothstep(.2,.6,fract(x*.21+q));float d2=abs(v-y2);
    I=smoothstep(.075,.0,d)+.42*smoothstep(.42,.0,d)*smoothstep(1.,.6,abs(v))+.45*smoothstep(.04,.0,d2);A=clamp(I*1.3,0.,1.);I=min(1.,I*1.05);float fl=.55+.45*step(.35,fract(q*7.3));A*=fl;}
  else if(st<2.5){ // powder / smoke trail
    vec4 n=texture2D(tN,vec2(x*.11+sd,v*.16+t*.12+sd));vec4 m=texture2D(tN,vec2(x*.31-sd,v*.33-t*.2));float w=.45+.55*k;float b=smoothstep(w,w*.15,abs(v));float d=n.r*.65+m.r*.35;A=b*smoothstep(.32+k*.42,.72+k*.28,d)*.85;I=.35+d*.6;}
  else if(st<3.5){ // molten / liquid string that beads up and breaks
    float n=texture2D(tN,vec2(x*.42+sd,sd)).r*.6+texture2D(tN,vec2(x*1.1-sd,sd*.3)).r*.4;float w=mix(.62,.12,k)*(.55+.9*n)-k*(1.-n)*.75;float b=w-abs(v);A=smoothstep(0.,.10,b);float z=clamp(b/max(w,.02),0.,1.);I=mix(.52,1.,z)*(1.-k*.42)+.18*smoothstep(.55,.75,z);}
  else if(st<4.5){ // splintered ice / glass needles
    float n=texture2D(tN,vec2(x*.33+sd,floor(v*3.+sd*9.)*.21)).b;float w=.85-k*.5;float tri=abs(fract(x*1.35+sd+floor(v*2.)*.31)-.5)*2.;float b=smoothstep(w*tri,0.,abs(v));A=b*smoothstep(k*1.1-.1,k*1.1+.2,n*.7+.3);I=.45+.55*b;}
  else if(st<5.5){ // digital dashes
    float c=floor(x*7.);float h=fract(sin(c*12.9+sd*71.)*43758.5);float on=step(k*1.05,h);float r=floor((v*.5+.5)*5.);float h2=fract(sin(c*3.7+r*17.1+sd*31.)*9341.7);float cr=step(abs(v),.22)+step(.72,h2)*step(abs(v),.95)*.8;A=on*clamp(cr,0.,1.)*step(.12,fract(x*7.));I=mix(.95,.55,step(.22,abs(v)))*(1.-k*.3);}
  else if(st<6.5){ // braided ribbons
    float s1=sin(x*2.1-t*16.+sd*9.)*.42,s2=sin(x*2.1-t*16.+sd*9.+2.1)*.42,s3=sin(x*2.1-t*16.+sd*9.+4.2)*.42;float w=.17*(1.-k*.55);float a=smoothstep(w,0.,abs(v-s1)),b=smoothstep(w,0.,abs(v-s2)),c=smoothstep(w,0.,abs(v-s3));A=max(a,max(b,c))+.22*smoothstep(.85,0.,abs(v));I=.35+.32*fract(x*.05+t*.4+sd)+.3*max(a,max(b,c));A*=1.-k*k;}
  else{ // dark beam with a bright rim
    float n=texture2D(tN,vec2(x*.2-t*2.,v*.2+sd)).r;float w=.72*(1.-k*.7)*(.75+.5*n);float d=abs(v)/max(w,.01);A=smoothstep(1.,.72,d);I=smoothstep(.45,.95,d)*.85;}
  A*=head*(1.-smoothstep(.72,1.,k));if(A<.004)discard;vec4 c=texture2D(tL,vec2(clamp(I*vE.y,0.,1.)*.992+.004,vC.z));float a=A*c.a*vD.a;gl_FragColor=vec4(c.rgb*a,a*(1.-vD.r));}`;
class BSys{constructor(root,cap){this.cap=cap;this.head=0;this.until=-1;this.dirty=false;const g=new T3.InstancedBufferGeometry();g.setAttribute('position',new T3.BufferAttribute(new Float32Array([0,-1,0,1,-1,0,1,1,0,0,1,0]),3));g.setIndex([0,1,2,0,2,3]);
    this.arr=new Float32Array(cap*20);const ib=this.ib=new T3.InstancedInterleavedBuffer(this.arr,20,1);ib.setUsage(T3.DynamicDrawUsage);'ABCDE'.split('').forEach((c,i)=>g.setAttribute('i'+c,new T3.InterleavedBufferAttribute(ib,4,i*4)));g.instanceCount=cap;
    this.u={uT:{value:0},tL:{value:null},tN:{value:null}};this.mesh=new T3.Mesh(g,new T3.ShaderMaterial(Object.assign({vertexShader:BV,fragmentShader:BF,uniforms:this.u,side:T3.DoubleSide},PREMUL)));this.mesh.frustumCulled=false;this.mesh.renderOrder=19;this.mesh.visible=false;this.mesh.userData.keep=true;root.add(this.mesh);}
  /* o: a[3],b[3],w0,w1,life,style,lut,speed,sag,heat,add,al,delay */
  add(o){const i=this.head,a=this.arr,k=i*20,t=V.t+(o.delay||0),lf=o.life||.3;a.set([o.a[0],o.a[1],o.a[2],t,o.b[0],o.b[1],o.b[2],lf,o.w0,o.w1!=null?o.w1:o.w0,o.style||0,V.lutRow(o.lut||'fire'),Math.random(),o.speed||0,o.sag||0,o.heat!=null?o.heat:1,o.add||0,0,0,o.al!=null?o.al:1],k);this.head=(i+1)%this.cap;if(t+lf>this.until)this.until=t+lf;this.dirty=true;}
  flush(){this.u.uT.value=V.t;if(!this.u.tL.value&&V.ready){this.u.tL.value=TX.lut;this.u.tN.value=TX.n;}if(this.dirty){this.ib.needsUpdate=true;this.dirty=false;}this.mesh.visible=V.ready&&V.t<this.until;}
  clear(){this.arr.fill(0);this.until=-1;this.dirty=true;}}
V.beams=null;V.beam=o=>{if(V.beams)V.beams.add(o);};
/* ---------- timed shader meshes ---------- */
const live=V.live=V.live||[];const LATER=V.later_=V.later_||[];
V.after=(dt,f)=>{LATER.push([V.t+dt,f]);};
V.run=(obj,dur,upd,root)=>{(root||scene).add(obj);const f={obj,t0:V.t,dur,upd};live.push(f);try{upd&&upd(obj,0,0,0);}catch(e){}return f;};
const GEO={};const geo=(k,f)=>GEO[k]||(GEO[k]=(()=>{const g=f();g._shared=true;return g;})());
const GN=`uniform sampler2D tL,tN,tC;uniform float uT,uK,uSeed,uRow,uHeat,uAdd,uAl;uniform vec4 uP;
vec4 N(vec2 p){return texture2D(tN,p);} vec4 lut(float x){return texture2D(tL,vec2(clamp(x,0.,1.)*.992+.004,uRow));}
void outc(float I,float A){vec4 c=lut(I*uHeat);float a=clamp(A,0.,1.)*c.a*uAl;if(a<.004)discard;gl_FragColor=vec4(c.rgb*a,a*(1.-uAdd));}`;
const smat=(vs,fs,o)=>new T3.ShaderMaterial(Object.assign({vertexShader:vs,fragmentShader:GN+fs,side:T3.DoubleSide,uniforms:{tL:{value:TX.lut},tN:{value:TX.n},tC:{value:TX.c},uT:{value:V.t},uK:{value:0},uSeed:{value:Math.random()*10},uRow:{value:V.lutRow(o.lut||'fire')},uHeat:{value:o.heat!=null?o.heat:1},uAdd:{value:o.add||0},uAl:{value:o.al!=null?o.al:1},uP:{value:new T3.Vector4(...(o.par||[1,0,0,0]))}}},PREMUL,o.m||{}));
/* ground: flat disc, |uv|<=1; uP.x = radius in metres */
const GROUND_V='varying vec2 vP;void main(){vP=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const GROUND={
  // molten pool: crust plates drift outward on a glowing flow, bright rim, cools into black rock
  lava:`varying vec2 vP;void main(){float r=length(vP);if(r>1.)discard;vec2 q=vP*uP.x;vec2 dr=q/max(length(q),.001);float big=N(q*.10+uSeed).r;float R=(1.-pow(1.-min(1.,uK*uP.y),3.))*.93;float ed=R-r*(1.+(big-.5)*.75+(N(q*.42+uSeed).r-.5)*.30);if(ed<0.)discard;
    float s=.30,p0=fract(uT*.32),p1=fract(uT*.32+.5),w=abs(p0-.5)*2.;vec4 a=N((q-dr*p0*1.1)*s+uSeed),b=N((q-dr*p1*1.1)*s+uSeed+.37),m=mix(a,b,w);vec4 h=N((q-dr*uT*.12)*.95+uSeed);
    float cool=smoothstep(.35,1.,uK);float crack=1.-smoothstep(.0,.42-.22*cool,m.b);float vein=smoothstep(.45,1.,m.g)*.55;float cen=exp(-r*r*7.)*(1.-cool);float rim=smoothstep(.085,.0,ed)*(1.-cool*.8);
    float I=max(crack*(1.-cool*.55),vein)+cen*.75+rim*.62;I=mix(I,I*(.65+.6*h.r),.6);I=max(I,.05+.13*m.b*h.r);I*=1.-smoothstep(.72,1.,uK)*.75;float A=smoothstep(0.,.02,ed)*(1.-smoothstep(.78+.2*big,1.,uK));outc(I,A);}`,
  // glowing cracks torn open in the floor, soot around them
  crack:`varying vec2 vP;void main(){float r=length(vP);if(r>1.)discard;float d=texture2D(tC,(vP*.5+.5)*.5+vec2(.5,.5)).b;float g=1.-pow(1.-min(1.,uK*5.),3.);float vis=smoothstep(g*1.12,g*1.12-.2,r);float cool=smoothstep(.25,.95,uK);float n=N(vP*uP.x*.3+vec2(uT*.05,uSeed)).r;
    float l=smoothstep(.55+.3*cool,.95,d+n*.15);float gl=pow(d,2.2)*(1.-cool);float I=l*(1.-cool*.7)+gl*.55;float soot=exp(-r*r*5.)*.55*(1.-smoothstep(.7,1.,uK));float A=max(vis*clamp(l*1.2+gl*.7,0.,1.),0.)*(1.-smoothstep(.75,1.,uK));vec4 c=lut(I*uHeat);float a=A*uAl;vec3 col=c.rgb*a;float al=a+soot*(1.-a)*uP.y;if(al<.004)discard;gl_FragColor=vec4(col,al*(1.-uAdd*a));}`,
  frost:`varying vec2 vP;void main(){float r=length(vP);if(r>1.)discard;vec2 u=(vP*.5+.5)*.5;float d=texture2D(tC,u).b;float g=1.-pow(1.-min(1.,uK*3.2),2.5);vec2 q=vP*uP.x;vec4 n=N(q*.35+uSeed);float vis=smoothstep(g*1.05,g*1.05-.14,r+(n.r-.5)*.12);float fill=smoothstep(.25,.9,1.-r)*(.45+.5*n.g)*smoothstep(1.0,.3,r);
    float tw=pow(N(q*1.7+vec2(uT*.02,0.)).a,3.)*(.5+.5*sin(uT*9.+n.r*40.));float I=.38+d*.62+tw*.8;float A=(max(d*.98,fill*.62)+tw*.4)*vis*(1.-smoothstep(.72+n.r*.2,1.,uK));outc(I,A);}`,
  // shock ring with a torn trailing edge
  shock:`varying vec2 vP;void main(){float r=length(vP);if(r>1.)discard;float g=1.-pow(1.-uK,2.6);float a=atan(vP.y,vP.x);float n=N(vec2(a*.47746,uSeed+uT*.1)).r*.6+N(vec2(a*1.90986,r*.8-uT*.4)).g*.4;float w=uP.y*(1.-uK*.75);float d=(g*.96-r)/w;float A=smoothstep(-.08,.02,d)*smoothstep(1.,.0,d-(n-.5)*.7);float I=pow(clamp(1.-d*.8,0.,1.),1.6)*(1.05-uK*.4);A*=1.-smoothstep(.45,1.,uK);outc(I,A);}`,
  // summoning circle: drawn in by a rotating wipe, burns away
  rune:`varying vec2 vP;void main(){float r=length(vP);if(r>1.)discard;float t=uT*uP.y;float c=cos(t),s=sin(t);vec2 p=mat2(c,s,-s,c)*vP;vec2 u=(p*.5+.5)*.5+(uP.z<.5?vec2(.5,0.):vec2(0.,.5));float d=texture2D(tC,u).b;float n=N(vP*.8+uSeed).r;float a=fract(atan(vP.y,vP.x)/6.2832+.5);float in_=smoothstep(a-.02,a+.12,uK*3.4);float out_=smoothstep(.70,1.,uK);float A=d*in_*smoothstep(out_*1.15-.15,out_*1.15+.05,n+.02);float gl=exp(-r*r*3.)*.28*in_*(1.-out_);outc(d*(.75+.25*sin(uT*7.))+gl,A+gl);}`,
  slime:`varying vec2 vP;void main(){float r=length(vP);if(r>1.)discard;vec2 q=vP*uP.x;float big=N(q*.12+uSeed).r;float R=(1.-pow(1.-min(1.,uK*uP.y),3.))*.92;float ed=R-r*(1.+(big-.5)*.95);if(ed<0.)discard;
    vec4 n=N(q*.24+vec2(uT*.05,uSeed)),m=N(q*.24-vec2(.07,uT*.045)+uSeed);float b1=N(q*.34+uSeed).a;float ph=fract(uT*.9+N(q*.11+uSeed*2.).r*5.);float bub=smoothstep(.10+ph*.35,.16+ph*.35,b1)*smoothstep(.34+ph*.35,.22+ph*.35,b1)*(1.-ph);
    float h=n.r+m.r;vec2 g=vec2(dFdx(h),dFdy(h));float sp=smoothstep(.62,.95,m.g)*.8;float I=.34+.26*(n.r*m.r*2.2)+sp*.45+bub*.7+smoothstep(.06,0.,ed)*.35;float A=smoothstep(0.,.02,ed)*.94*(1.-smoothstep(.78+.2*big,1.,uK));outc(I,A);}`,
  water:`varying vec2 vP;void main(){float r=length(vP);if(r>1.)discard;vec2 q=vP*uP.x;float g=1.-pow(1.-min(1.,uK*1.5),2.);float n=N(q*.16+uSeed).r;float rr=r+(n-.5)*.10;float w=sin(rr*34.-uT*11.)*exp(-rr*2.1);float c1=N(q*.22+vec2(uT*.07,uSeed)).g,c2=N(q*.22-vec2(uT*.06,uSeed)).g;float ca=min(c1,c2)*2.;float front=smoothstep(.09,0.,abs(rr-g*.9));float in_=step(rr,g*.9+.03);float I=.30+.32*ca+.22*max(w,0.)+front*.55;float A=in_*(.42+.30*ca+.25*max(w,0.)+front*.6)*(1.-smoothstep(.55,1.,uK))*smoothstep(1.,.85,r);outc(I,A);}`,
  // soot / burn mark with an ember edge eating outward
  burn:`varying vec2 vP;void main(){float r=length(vP);if(r>1.)discard;vec2 q=vP*uP.x;float n=N(q*.23+uSeed).r*.65+N(q*.7+uSeed).r*.35;float g=1.-pow(1.-min(1.,uK*4.),2.);float d=g*.85-r*(1.+(n-.5)*.9);float A=smoothstep(0.,.25,d)*.82;float em=smoothstep(.12,0.,abs(d-.05))*(1.-smoothstep(.1,.55,uK));float sp=smoothstep(.6,.9,N(q*1.1+uT*.03).g)*smoothstep(.0,.3,d)*(1.-smoothstep(.1,.7,uK));vec4 c=lut((em*.8+sp*.7)*uHeat);float k=clamp(em+sp,0.,1.);A*=1.-smoothstep(.7,1.,uK);float a=max(A,k)*uAl;if(a<.004)discard;gl_FragColor=vec4(mix(vec3(.035,.03,.03),c.rgb,k)*a,a);}`,
  // swirling singularity disc
  swirl:`varying vec2 vP;void main(){float r=length(vP);if(r>1.)discard;float a=atan(vP.y,vP.x);float tw=a+uP.y/(r+.16)-uT*uP.z;vec4 n=N(vec2(tw*.318,r*1.1-uT*.22)+uSeed),m=N(vec2(tw*.637+.2,r*2.1-uT*.4));float arm=n.g*.62+m.r*.38;float g=min(1.,uK*4.)*(1.-smoothstep(.78,1.,uK));float edge=smoothstep(g,g*.55,r);float core=smoothstep(.20,.12,r/max(g,.01));float I=arm*edge*1.12*(1.-core)+smoothstep(.10,.0,abs(r/max(g,.01)-.21))*.75;float A=clamp(edge*(.28+arm*1.1)*edge+core+I*.4,0.,1.)*step(r,g);outc(mix(I,.0,core),A);}`,
  // hex grid that lights up in a travelling wave
  hex:`varying vec2 vP;float hx(vec2 p,out vec2 id){vec2 s=vec2(1.,1.7320508);vec4 hC=floor(vec4(p,p-vec2(.5,1.))/s.xyxy)+.5;vec4 h=vec4(p-hC.xy*s,p-(hC.zw+.5)*s);vec4 z=dot(h.xy,h.xy)<dot(h.zw,h.zw)?vec4(h.xy,hC.xy):vec4(h.zw,hC.zw+.5);id=z.zw;vec2 q=abs(z.xy);return .5-max(dot(q,s*.5),q.x);}
    void main(){float r=length(vP);if(r>1.)discard;vec2 id;float e=hx(vP*uP.x*uP.y,id);float h=fract(sin(dot(id,vec2(12.98,78.2)))*43758.5);float c=length(id*vec2(1.,1.7320508))/(uP.x*uP.y);float g=(1.-pow(1.-uK,2.))*1.15;float wave=smoothstep(.22,0.,abs(c-g))*1.;float on=smoothstep(g,g-.05,c);float ln=smoothstep(.07,.02,e);float fill=wave*(.35+.65*h)+on*step(.86,h)*.35*(.5+.5*sin(uT*8.+h*30.));float A=(ln*on*.75+fill)*(1.-smoothstep(.55,1.,uK+h*.12))*smoothstep(1.,.8,r);outc(.35+ln*.45+fill*.7,A);}`,
  // wind-rippled sand sheet
  dune:`varying vec2 vP;void main(){float r=length(vP);if(r>1.)discard;vec2 q=vP*uP.x;float n=N(q*.17+uSeed).r;float g=1.-pow(1.-min(1.,uK*3.),3.);float d=g*.96-r*(1.+(n-.5)*.7);float rp=.5+.5*sin(q.x*8.+q.y*3.5+n*16.+uT*.8);float gr=N(q*1.6+uSeed).a;float A=smoothstep(0.,.30,d)*(1.-smoothstep(.62,1.,uK+n*.18));float I=.44+rp*.13+gr*.30+smoothstep(.10,0.,d)*.18+(n-.5)*.25;outc(I,A*.94);}`,
  // radar: rings, ticks and a turning sweep that lights up blips
  radar:`varying vec2 vP;void main(){float r=length(vP);if(r>1.)discard;float a=fract(atan(vP.y,vP.x)/6.2831853+.5);float g=1.-pow(1.-min(1.,uK*4.),3.);if(r>g)discard;float px=.016;float rn=smoothstep(px,px*.25,abs(fract(r*4.)-.5)*.25)*.55+smoothstep(px*1.4,px*.3,abs(r-g*.985));float cr=smoothstep(.006,.002,min(abs(vP.x),abs(vP.y)))*.4;float tk=step(.72,fract(a*72.))*step(.925,r)*step(r,.965)*.7;float s=fract(a-uT*uP.y);float w=pow(s,3.5)*step(.03,r);float lead=smoothstep(.992,.999,s);vec2 c=floor(vP*7.);float h=fract(sin(dot(c,vec2(12.98,78.2))+uSeed)*43758.5);vec2 f=fract(vP*7.)-.5;float bl=step(.86,h)*smoothstep(.20,.10,length(f))*pow(s,1.6);float out_=1.-smoothstep(.72,1.,uK);float I=.46+w*.30+lead*.5+bl*.4+rn*.14;float A=(rn*.75+cr+tk+w*.36+lead*.8+bl)*out_;outc(I,A);}`,
  // slow rays of light
  rays:`varying vec2 vP;void main(){float r=length(vP);if(r>1.)discard;float a=atan(vP.y,vP.x)*.3183;float ry=N(vec2(a+uT*.03,uSeed)).r*.55+N(vec2(a*3.-uT*.05,uSeed+.3)).r*.55;float f=smoothstep(0.,.14,uK)*(1.-smoothstep(.6,1.,uK));float A=(smoothstep(.36,.86,ry)*pow(1.-r,1.5)*1.15+exp(-r*r*14.)*.8)*f;outc(.42+.55*A+exp(-r*r*20.)*.4,A);}`,
  // spiral galaxy
  galaxy:`varying vec2 vP;void main(){float r=length(vP);if(r>1.)discard;float a=atan(vP.y,vP.x);float g=1.-pow(1.-min(1.,uK*2.2),3.);float rr=r/max(g,.01);if(rr>1.)discard;float sp=a*2.-log(rr+.03)*5.2+uT*1.3;float n=N(vec2(cos(a),sin(a))*rr*.55+uT*.02+uSeed).r,m=N(vP*uP.x*.22+uSeed).r;float arm=pow(.5+.5*cos(sp),2.2)*(1.-rr)*1.25;float core=exp(-rr*rr*38.);float dust=smoothstep(.45,.8,n)*(1.-rr);float st=pow(N(vP*uP.x*.5+uSeed).a,4.)*2.6*(.5+.5*sin(uT*8.+m*60.));float I=arm*(.45+.6*n)+core*1.1+dust*.28+st;float A=clamp(arm*1.2+core*1.3+dust*.5+st,0.,1.)*(1.-smoothstep(.72,1.,uK))*smoothstep(1.,.7,rr);outc(I,A);}`
};

/* ---------- floors that stay: ability zones. uK = grown 0..1, uAl = fade, uP.x = radius in metres ---------- */
Object.assign(GROUND,{
  zfire:`varying vec2 vP;void main(){float r=length(vP);if(r>1.)discard;vec2 q=vP*uP.x;float n0=N(q*.17+uSeed).r;float ed=uK*(.93+(n0-.5)*.42)-r;if(ed<0.)discard;vec2 fl=vec2(uT*.05,-uT*.09);vec4 a=N(q*.22+fl+uSeed),b=N(q*.47-fl*1.7+(a.rg-.5)*.34),c=N(q*1.05+fl*3.2+(b.rg-.5)*.3);float f=a.r*.42+b.r*.42+c.r*.30;float v=smoothstep(.46,.98,b.g*.72+c.g*.38);float lick=.86+.14*sin(uT*17.+n0*40.);
    float I=(.10+f*.70+v*.50)*lick+smoothstep(.13,0.,ed)*.32;float ch=smoothstep(.50,.30,f+v*.25);I=mix(I,.07+c.r*.12,ch);float A=smoothstep(0.,.07,ed)*(1.-ch*.10);outc(I,A);}`,
  zfog:`varying vec2 vP;void main(){float r=length(vP);if(r>1.)discard;float a=atan(vP.y,vP.x);vec2 q=vP*uP.x;float sw=uT*.10+(1.-r)*1.5;float c=cos(sw),s=sin(sw);vec2 e=mat2(c,s,-s,c)*q;vec4 n=N(e*.13+uSeed),m=N(e*.29-vec2(uT*.03,uSeed)+(n.rg-.5)*.4);float d=n.r*.62+m.r*.55;float g=uK*1.02;float ed=smoothstep(g,g*.62,r+(n.r-.5)*.24);float str=smoothstep(.60,1.02,m.g+n.g*.35);float rim=smoothstep(.10,0.,abs(r-g*.95))*.5;float I=.22+d*.56+str*.34+rim*.5;float A=clamp(ed*(.40+d*.75)+rim*.55,0.,.96);outc(I,A);}`,
  zfoam:`varying vec2 vP;float fh(vec2 q){vec4 a=N(q*.42+uSeed);vec4 b=N(q*.95-uSeed*2.+a.rg*.06);return sqrt(a.b)*.50+sqrt(b.b)*.38;}void main(){float r=length(vP);if(r>1.)discard;vec2 q=vP*uP.x;float n0=N(q*.13+uSeed).r;float ed=uK*(.95+(n0-.5)*.44)-r+(N(q*.5+uSeed).b-.6)*.05;if(ed<0.)discard;float h=fh(q),h2=fh(q+vec2(.10,.13));float th=smoothstep(0.,.16,ed);float sh=clamp((h-h2)*1.9,-1.,1.);float pop=smoothstep(.55,.9,N(q*.17+vec2(uT*.045,-uT*.03)).r);float I=.46+sh*.42+h*.24+pop*.10-(1.-th)*.22;float A=smoothstep(0.,.03,ed)*.97;outc(I,A);}`,
  zfrost:`varying vec2 vP;void main(){float r=length(vP);if(r>1.)discard;vec2 q=vP*uP.x;float n0=N(q*.15+uSeed).r;float d=texture2D(tC,(vP*.5+.5)*.5).b;vec2 p2=vec2(vP.x*.6-vP.y*.8,vP.x*.8+vP.y*.6)*1.35;float d2=max(abs(p2.x),abs(p2.y))<1.?texture2D(tC,(p2*.5+.5)*.5).b:0.;float ed=uK*(.93+(n0-.5)*.34)-r+d*.05;if(ed<0.)discard;vec4 a=N(q*.20+uSeed),b=N(q*.52+uSeed*2.);float ck=1.-smoothstep(.0,.20,a.b);float ck2=1.-smoothstep(.0,.16,b.b);float tw=pow(N(q*1.5+vec2(uT*.015,0.)).a,3.)*(.5+.5*sin(uT*7.+n0*60.));float fea=smoothstep(.0,.16,ed);float I=.40+a.r*.30+ck*.34+ck2*.16+max(d,d2*.8)*.42+tw*.9+(1.-fea)*.25;float A=clamp(.52+a.r*.24+ck*.3+max(d,d2)*.5+tw,0.,.94)*smoothstep(0.,.04,ed)*(.72+.28*fea);outc(I,A);}`,
  zelec:`varying vec2 vP;void main(){float r=length(vP);if(r>1.)discard;vec2 q=vP*uP.x;float st=floor(uT*15.)*.137;vec4 a=N(q*.105+vec2(st,uSeed)),b=N(q*.105-vec2(uSeed,st*1.31)),w=N(q*.24+uSeed);float arc=smoothstep(.62,.96,a.g)+smoothstep(.70,1.,b.g)*.8;float slow=smoothstep(.5,1.,N(q*.15+vec2(uT*.05,-uT*.04)).g)*.45;float g=uK;float in_=smoothstep(g,g-.10,r);float rim=smoothstep(.028,.0,abs(r-g*.965))+smoothstep(.10,0.,abs(r-g*.965))*.35;vec2 h=abs(fract(q*.72+.5)-.5);float grid=smoothstep(.030,.008,min(h.x,h.y))*.28;float pulse=smoothstep(.16,0.,abs(r-fract(uT*.55+uSeed)*g))*.45;float I=.20+arc*.62+slow*.5+rim*.75+grid+pulse*.35+w.r*.06;float A=in_*clamp(.26+arc*.85+slow+grid*1.2+pulse*.6,0.,1.)+rim*step(r,1.);outc(I,A);}`,
  zheal:`varying vec2 vP;void main(){float r=length(vP);if(r>1.)discard;float a=atan(vP.y,vP.x);float g=uK;float px=.010;float r1=smoothstep(px*2.4,px*.4,abs(r-g*.965)),r2=smoothstep(px*1.4,px*.3,abs(r-g*.86));float seg=step(.18,fract(a*3.8197+uT*.12));float t1=smoothstep(px*3.,px*1.,abs(r-g*.91))*step(.62,fract(a*11.459-uT*.35));float wave=0.;for(int i=0;i<2;i++){float f=fract(uT*.42+float(i)*.5);wave+=smoothstep(.13,0.,abs(r-f*g))*(1.-f)*.8;}vec2 q=vP*uP.x*1.05;vec2 id=floor(q);vec2 f=fract(q)-.5;float h=fract(sin(dot(id,vec2(12.98,78.2))+uSeed)*43758.5);float tw=pow(.5+.5*sin(uT*(1.4+h*1.6)+h*40.),3.)*step(.58,h);float cr=max(step(abs(f.x),.055)*step(abs(f.y),.20),step(abs(f.y),.055)*step(abs(f.x),.20))*tw*smoothstep(g*.82,g*.70,r);float n=N(vP*uP.x*.16+vec2(uT*.04,uSeed)).r;float fill=(.16+n*.24)*smoothstep(g,g*.2,r)+smoothstep(.55,1.,r/max(g,.01))*.20*step(r,g);float I=.46+r1*.5+r2*seg*.3+t1*.3+wave*.35+cr*.6+n*.1;float A=clamp(fill+r1+r2*seg*.75+t1*.7+wave*.42+cr,0.,1.)*step(r,g*1.02);outc(I,A);}`,
  // where a smoke touches the floor: bright seam, then mist creeping outward. uP.y = seam radius (0..1)
  zseam:`varying vec2 vP;void main(){float r=length(vP);if(r>1.)discard;float a=atan(vP.y,vP.x)*.31831;float n=N(vec2(a*2.+uT*.02,uSeed+r*.4-uT*.05)).r,m=N(vP*uP.x*.22+vec2(uT*.05,-uT*.03)+uSeed).r;float g=uP.y*uK;float d=r-g;float seam=exp(-max(d,0.)*max(d,0.)*900.)*step(-.03,d);float out_=smoothstep(.30,.0,d+(n-.5)*.26)*step(-.02,d);float tr=smoothstep(.45,.75,m+n*.35)*out_;float I=.34+tr*.35+seam*.75;float A=clamp(out_*(.30+m*.40)+seam*.95+tr*.25,0.,1.)*smoothstep(1.,.86,r);outc(I,A);}`,
  // singularity floor that does not burn out by itself: uP.y twist, uP.z speed
  zgrav:`varying vec2 vP;void main(){float r=length(vP);if(r>1.)discard;float a=atan(vP.y,vP.x);float tw=a+uP.y/(r+.16)-uT*uP.z;vec4 n=N(vec2(tw*.31831,r*1.0-uT*.26)+uSeed),m=N(vec2(tw*.63662+.2,r*2.0-uT*.46));float arm=n.g*.62+m.r*.40;float g=uK;float ed=smoothstep(g,g*.50,r);float core=smoothstep(.20,.10,r/max(g,.01));float rg=smoothstep(.020,.004,abs(r-g*.975))*.8+smoothstep(.06,0.,abs(r/max(g,.01)-.20))*.8;float I=(.10+arm*1.02)*ed*(1.-core)+rg;float A=clamp(ed*(.40+arm*.95)+core+rg,0.,1.)*step(r,g);outc(mix(I,.0,core*.95),A);}`,
  // drawn emblem on the floor: wiped in by angle. uP.y spin, uP.z = cell in the emblem sheet
  zemb:`uniform sampler2D tD;varying vec2 vP;void main(){float r=length(vP);if(r>1.)discard;float c=cos(uP.y*uT),s=sin(uP.y*uT);vec2 p=mat2(c,s,-s,c)*vP;vec2 u=(p*.5+.5);u.y=1.-u.y;float ix=mod(uP.z,4.),iy=floor(uP.z/4.);float d=texture2D(tD,(vec2(ix,iy)+u)/4.).r;float a=fract(atan(vP.y,vP.x)/6.2832+.5);float in_=smoothstep(a-.02,a+.10,uK*1.15);outc(.30+d*.75,smoothstep(.02,.5,d)*in_);}`
});
for(const k of['zfire','zfog','zfoam','zfrost','zelec','zheal','zseam','zgrav','zemb'])GROUND[k]='/*ab:'+k+'*/'+GROUND[k];
/* smoke volumes: one ball with cauliflower relief, lit from the sky, coloured seam where you see it edge-on. uP=(radius, relief, flow speed, style) uX=(growth, dissolve, inside, flash) */
const SMK_V=`uniform float uT,uSeed;uniform vec4 uP,uX;varying vec3 vO,vN,vE;varying float vF;
float sn(vec3 p){return sin(p.x)*sin(p.y)*sin(p.z);}
void main(){vec3 d=normalize(position);float t=uT*uP.z+uSeed;float b=sn(d*3.3+vec3(t*.7,-t*.5,t*.6))*.60+sn(d*6.1+vec3(-t*.9,t*.8,t*.7)+1.7)*.40;float am=uP.y*(1.+(1.-uX.x)*3.5);vec3 p=d*(1.+b*am);vec4 mv=modelViewMatrix*vec4(p,1.);vO=d;vN=normalize(normalMatrix*d);vE=-mv.xyz;vF=abs(dot(vN,normalize(vE)));gl_Position=projectionMatrix*mv;}`;
const SMK_F=`/*ab:smoke*/uniform vec4 uX;uniform float uRim;varying vec3 vO,vN,vE;varying float vF;
vec4 TR(vec3 e,vec3 w,float s,vec2 o){return N(e.yz*s+o)*w.x+N(e.zx*s+o+.31)*w.y+N(e.xy*s+o+.67)*w.z;}
#if SMK==1
  #define PUFF(a,b) (a.r*.55+b.b*.36+a.b*.22)
  #define WARP .07
#else
  #define PUFF(a,b) (a.r*.68+b.r*.40)
  #define WARP .34
#endif
float HT(vec3 e,float t,out vec4 a,out vec4 b){vec3 w=pow(abs(e),vec3(5.));w/=w.x+w.y+w.z;a=TR(e,w,SCL,vec2(uSeed,-t*.045));b=TR(e,w,SCL*2.1,vec2(-t*.06,uSeed)+(a.rg-.5)*WARP);return PUFF(a,b);}
void main(){float t=uT*uP.z;float ca=cos(t*.16+uSeed),sa=sin(t*.16+uSeed);vec3 d=normalize(vO);
#define ROT(q) vec3(q.x*ca-q.z*sa,q.y,q.x*sa+q.z*ca)
  vec3 e=ROT(d);vec4 a,b,a2,b2;float h=HT(e,t,a,b);float f=pow(1.-vF,2.6);float I;vec3 add=vec3(0.);
#if SMK!=4
  vec3 L=normalize(vec3(.42,.84,.34));vec3 L2=ROT(L);float h2=HT(normalize(e+L2*.15),t,a2,b2);float sh=clamp((h-h2)*BUMP,-1.,1.);float lam=.5+.5*dot(d,L);
#endif
#if SMK==0 /* mist: soft folds of fog */
  I=.26+lam*.30+sh*.34+h*.22;
#elif SMK==1 /* cloud: big round puffs, blue in the folds */
  I=.14+lam*.48+sh*.34+h*.22;
#elif SMK==2 /* void: ink with stars and slow violet veins */
  float ve=smoothstep(.56,1.02,b.g*.75+a.r*.42);vec3 w=abs(e);vec4 c=N((w.x>w.y&&w.x>w.z?e.yz:w.y>w.z?e.zx:e.xy)*.62+uSeed);I=.07+lam*.08+sh*.10+h*.12+ve*.36;float st=smoothstep(.72,.95,c.a)*(.55+.45*sin(uT*2.6+a.r*80.));add+=vec3(.86,.78,1.)*st*1.2;
#elif SMK==3 /* thunder cloud */
  I=.10+lam*.34+sh*.40+h*.16;float fl=uX.w*smoothstep(.40,.95,a.r+b.r*.30);I+=fl*.55;add+=vec3(.40,.50,.95)*fl*.6;
#elif SMK==4 /* wall of fire */
  vec2 u=vec2(atan(d.z,d.x)*.95493,d.y*.62);vec4 q=N(u*.62+vec2(uSeed,-uT*.42)),q2=N(u*1.35+vec2(-uSeed,-uT*.80)+(q.rg-.5)*.25);float z=q.r*.60+q2.r*.55;I=.10+z*.74-d.y*.17+f*.16;I=mix(.10,I,smoothstep(.22,.55,z));
#else /* darkness */
  float ve=smoothstep(.62,1.02,b.g*.8+a.g*.25);I=.03+lam*.05+sh*.08+h*.08+ve*.42;
#endif
  vec4 col=lut(I*uHeat);vec3 rc=texture2D(tL,vec2(.62,uRim)).rgb;
  float A=smoothstep(.0,.30,vF+(h-.55)*.30);float di=uX.y;if(di>0.)A*=smoothstep(di*1.35-.50,di*1.35+.02,h)*(1.-di*di);
  vec3 C=col.rgb+add+rc*f*RIM*(.6+h*.5);
  if(uX.z>.5){A=1.;if(di>0.)A*=(1.-di*di);C=col.rgb*.66+add*.5;}
  A*=uAl;if(A<.02)discard;gl_FragColor=vec4(C*A,A);}`;
const SMK_ST={mist:0,cloud:1,void:2,storm:3,fire:4,dark:5};
V.smoke=(st,o)=>{const k=SMK_ST[st]||0;const m=smat(SMK_V,SMK_F,{lut:o.lut,heat:o.heat||1,par:[o.R||3.7,o.relief!=null?o.relief:.045,o.speed||1,k],m:{side:T3.FrontSide,depthWrite:true,defines:{SMK:k,BUMP:(o.bump||1.6).toFixed(2),RIM:(o.rim!=null?o.rim:.55).toFixed(2),SCL:(o.scl||.22).toFixed(3)},extensions:{derivatives:true}}});m.uniforms.uX={value:new T3.Vector4(1,0,0,0)};m.uniforms.uRim={value:V.lutRow(o.rimLut||o.lut)};const me=new T3.Mesh(geo('smk',()=>new T3.SphereGeometry(1,48,32)),m);me.renderOrder=10;return me;};
V.floor=(kind,R,o)=>{o=o||{};const m=smat(GROUND_V,GROUND[kind],Object.assign({},o,{par:[R].concat(o.par||[0,0,0]),m:{polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,extensions:{derivatives:true}}}));if(kind==='zemb')m.uniforms.tD={value:TX.d||(TX.d=emblems())};const g=new T3.Mesh(geo('disc',()=>new T3.PlaneGeometry(2,2)),m);g.rotation.x=-Math.PI/2;g.scale.setScalar(R);g.renderOrder=o.order||8;return g;};
/* emblem on the floor / hanging in the air that lives for a while */
V.emblem=(id,x,y,z,R,dur,o)=>{if(!V.ready)return null;o=o||{};const g=V.floor('zemb',R,Object.assign({},o,{par:[o.spin||0,V.EMB[id]||0,0],order:o.order||13}));g.position.set(x,y+(o.lift||.06),z);if(o.rot)g.rotation.z=o.rot;const m=g.material,al=o.al!=null?o.al:1;return V.run(g,dur,(ob,k,t)=>{m.uniforms.uT.value=V.t;m.uniforms.uK.value=Math.min(1,t/(o.draw||.35));m.uniforms.uAl.value=al*Math.min(1,(1-k)*(o.out||4));o.upd&&o.upd(ob,k,t,m);});};
/* ---------- a wave of light that washes over everything it reaches: walls, floor, crates, people.
   The stencil buffer marks what lies between two spheres (outer minus inner), then only that is lit ---------- */
let waveN=0;
V.wave=(x,y,z,R,dur,o)=>{if(!V.ready)return null;o=o||{};const sg=geo('wsph',()=>new T3.SphereGeometry(1,72,40)),grp=new T3.Group();grp.position.set(x,y,z);const base=5+((waveN++)%48)*.02,mats=[];
  const mk=(side,op,ro)=>{const m=new T3.MeshBasicMaterial({side,transparent:true,depthWrite:false,colorWrite:false,stencilWrite:true,stencilFunc:T3.AlwaysStencilFunc,stencilRef:0,stencilFail:T3.KeepStencilOp,stencilZFail:op,stencilZPass:T3.KeepStencilOp});m.fog=false;const e=new T3.Mesh(sg,m);e.renderOrder=ro;e.frustumCulled=false;grp.add(e);mats.push(m);return e;};
  const band=(w,col,al,ro)=>{const a=[mk(T3.BackSide,T3.IncrementWrapStencilOp,ro),mk(T3.FrontSide,T3.DecrementWrapStencilOp,ro)],b=[mk(T3.BackSide,T3.DecrementWrapStencilOp,ro),mk(T3.FrontSide,T3.IncrementWrapStencilOp,ro)];
    const m=new T3.MeshBasicMaterial({color:new T3.Color(col).convertSRGBToLinear(),toneMapped:false,side:T3.BackSide,transparent:true,opacity:al,blending:T3.AdditiveBlending,depthWrite:false,depthTest:false,stencilWrite:true,stencilFunc:T3.NotEqualStencilFunc,stencilRef:0,stencilFail:T3.ZeroStencilOp,stencilZFail:T3.ZeroStencilOp,stencilZPass:T3.ZeroStencilOp});m.fog=false;const e=new T3.Mesh(sg,m);e.renderOrder=ro+.003;e.frustumCulled=false;grp.add(e);mats.push(m);return {a,b,e,m,w,al};};
  const al=o.al!=null?o.al:.75,tr=o.trail!=null?o.trail:R*.16,L=[band(o.w||.5,o.col||0xffffff,al,base)];if(tr){L.push(band((o.w||.5)+tr*.35,o.col2||o.col||0xffffff,al*.24,base+.006));if(V.q>.5)L.push(band((o.w||.5)+tr,o.col2||o.col||0xffffff,al*.13,base+.012));}
  return V.run(grp,dur,(ob,k)=>{const g=R*(o.lin?k:1-Math.pow(1-k,o.pow||1.8)),f=1-Math.pow(k,3);for(const q of L){const i=Math.max(.001,g-q.w);q.a.forEach(e=>e.scale.setScalar(Math.max(.002,g)));q.b.forEach(e=>e.scale.setScalar(i));q.e.scale.setScalar(Math.max(.002,g));q.m.opacity=q.al*f;}});};
V.ground=(kind,x,y,z,R,dur,o)=>{if(!V.ready)return null;o=o||{};const m=smat(GROUND_V,GROUND[kind],Object.assign({},o,{par:[R].concat(o.par||[4,0,0]),m:{polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,extensions:{derivatives:true}}}));const g=new T3.Mesh(geo('disc',()=>new T3.PlaneGeometry(2,2)),m);
  if(o.nrm){g.position.set(x,y,z);g.lookAt(x+o.nrm[0],y+o.nrm[1],z+o.nrm[2]);}else{g.rotation.x=-Math.PI/2;if(o.rot)g.rotation.z=o.rot;g.position.set(x,y+(o.lift||.03),z);}g.scale.setScalar(R);g.renderOrder=o.order||12;
  return V.run(g,dur,(ob,k,t,dt)=>{m.uniforms.uK.value=k;m.uniforms.uT.value=V.t;o.upd&&o.upd(ob,k,t,dt,m);},o.root);};
/* columns: open tube, u around, v up. uP = (height m, spin, twist, taper) */
const COL_V='uniform vec4 uP;varying vec2 vU;varying float vF;varying vec3 vW;void main(){vU=uv;vec4 mv=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);vF=abs(dot(n,normalize(-mv.xyz)));vW=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*mv;}';
const COLUMN={
  // lava fountain body: bright threads stretched along the flow
  lava:`varying vec2 vU;varying float vF;void main(){float u=vU.x,v=vU.y;float n0=N(vec2(u*2.,v*.22-uT*.9)+uSeed).r;float a=N(vec2(u*3.+n0*.10,v*.16-uT*1.45)+uSeed).g,b=N(vec2(u*6.+n0*.08,v*.30-uT*2.2)+uSeed*2.).g;float th=max(a,b*.85);float base=smoothstep(.42,0.,v);float top=smoothstep(uP.y+(n0-.5)*.55,uP.y-.38+(n0-.5)*.55,v);float side=smoothstep(.06,.55,vF);float I=.42+th*.56+base*.35-v*.20;float A=top*side*smoothstep(.10,.42,th+n0*.55+base*.6);A*=1.-smoothstep(.70,1.,uK+n0*.25);outc(I*(1.-uK*.35),A);}`,
  fire:`varying vec2 vU;varying float vF;void main(){float u=vU.x,v=vU.y;float n=N(vec2(u*2.,v*.45-uT*1.5)+uSeed).r*.55+N(vec2(u*4.,v*.9-uT*2.3)+uSeed).r*.45;float h=n*1.25-v*1.05+.18;float A=smoothstep(.12,.42,h)*smoothstep(.05,.6,vF)*(1.-smoothstep(.6,1.,uK));outc(.25+h*.95*(1.-uK*.3),A);}`,
  // soft pillar of light with slow rays
  beam:`varying vec2 vU;varying float vF;void main(){float u=vU.x,v=vU.y;float ra=N(vec2(u*1.+uT*.05,uSeed)).r*.6+N(vec2(u*3.-uT*.08,uSeed)).r*.4;float in_=smoothstep(0.,.12,uK),ou=1.-smoothstep(.55,1.,uK);float s=pow(vF,uP.z);float A=s*(.35+.75*ra)*in_*ou*smoothstep(1.,.35,v)*(.65+.35*smoothstep(.25,0.,v));outc(.45+.55*s*ra+.3*smoothstep(.2,0.,v),A);}`,
  water:`varying vec2 vU;varying float vF;void main(){float u=vU.x,v=vU.y;float n0=N(vec2(u*2.,v*.3-uT*.8)+uSeed).r;float a=N(vec2(u*3.+n0*.12+v*uP.z,v*.20-uT*1.1)+uSeed).g,b=N(vec2(u*7.+v*uP.z,v*.5-uT*1.8)+uSeed).r;float top=smoothstep(uP.y+(n0-.5)*.5,uP.y-.22+(n0-.5)*.5,v);float foam=smoothstep(uP.y-.34,uP.y,v+n0*.2)+smoothstep(.16,0.,v);float rim=pow(1.-vF,1.6);float I=.32+a*.36+rim*.45+foam*.5+smoothstep(.72,.9,b)*.3;float A=top*(.62+.38*a+rim*.4+foam*.4)*(1.-smoothstep(.66,1.,uK+n0*.25))*smoothstep(.0,.1,vF);outc(I,A);}`,
  // twisting dust devil (cone geometry)
  twister:`varying vec2 vU;varying float vF;void main(){float v=vU.y;float u=vU.x+uT*uP.y-v*uP.z;float n=N(vec2(u*2.,v*.9-uT*.25)+uSeed).r*.55+N(vec2(u*5.,v*1.6-uT*.4)+uSeed).r*.45;float st=N(vec2(u*1.,v*3.2+uSeed)).g;float gr=smoothstep(0.,.18,uK)*(1.-smoothstep(.62,1.,uK));float A=smoothstep(.62-gr*.36,.86,n+st*.22)*smoothstep(.02,.45,vF)*gr*smoothstep(0.,.05,v)*smoothstep(1.,.72,v+n*.12);outc(.30+n*.45+st*.32,A*.92);}`,
  // hanging light curtains
  curtain:`varying vec2 vU;varying float vF;void main(){float u=vU.x,v=vU.y;float w=N(vec2(u*1.+uT*.045,uSeed)).r;float r1=N(vec2(u*5.+w*.6+uT*.06,uSeed)).r,r2=N(vec2(u*13.+w-uT*.09,uSeed)).r;float ray=r1*.6+r2*.55;float base=smoothstep(.02,.14,v-w*.16);float A=base*pow(1.-v,1.25)*(.18+ray*1.05)*smoothstep(0.,.18,uK)*(1.-smoothstep(.6,1.,uK));float I=.22+v*.62+ray*.22-smoothstep(.22,.05,v)*.0;A*=uP.w>0.?smoothstep(0.,.16,u)*smoothstep(1.,.84,u):1.;outc(I,A);}`,
  // falling data: rows of glyph-like blocks
  data:`varying vec2 vU;varying float vF;void main(){vec2 g=vec2(floor(vU.x*uP.y),0.);float sp=.6+fract(sin(g.x*91.7)*431.)*1.4;float y=vU.y*uP.z+uT*sp*uP.w+fract(sin(g.x*17.3)*77.)*9.;g.y=floor(y);float h=fract(sin(dot(g,vec2(12.98,78.23)))*43758.5);vec2 f=vec2(fract(vU.x*uP.y),fract(y));vec2 c=floor(f*vec2(3.,4.));float on=step(.45,fract(sin(dot(c+g*7.,vec2(3.1,9.7)))*713.))*step(.12,f.x)*step(f.x,.88)*step(.1,f.y);float hd=pow(fract(vU.y*.7+uT*sp*.22+h*.02+g.x*.137),4.);float A=on*(.12+hd*.95)*smoothstep(.05,.5,vF)*smoothstep(0.,.1,uK)*(1.-smoothstep(.6,1.,uK))*smoothstep(1.,.6,vU.y);outc(.35+hd*.65,A);}`
};
V.column=(kind,x,y,z,r0,r1,h,dur,o)=>{if(!V.ready)return null;o=o||{};const key='cyl'+(r0/r1).toFixed(2)+(o.prof||'');const g=geo(key,()=>{const c=new T3.CylinderGeometry(1,1,1,40,o.prof?14:1,true);c.translate(0,.5,0);const p=c.attributes.position,n=c.attributes.normal;for(let i=0;i<p.count;i++){const v=p.getY(i);let k=r0/r1+(1-r0/r1)*v;if(o.prof==='flare')k=r0/r1+(1-r0/r1)*Math.pow(v,2.2)+.35*Math.pow(1-v,6)*(r0/r1);p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k);}n.needsUpdate=true;return c;});
  const m=smat(COL_V,COLUMN[kind],Object.assign({},o,{par:o.par||[h,1,0,0]}));const me=new T3.Mesh(g,m);me.position.set(x,y,z);me.scale.set(r1,h,r1);me.rotation.y=Math.random()*6.28;me.renderOrder=o.order||16;
  return V.run(me,dur,(ob,k,t,dt)=>{m.uniforms.uK.value=k;m.uniforms.uT.value=V.t;o.upd&&o.upd(ob,k,t,dt,m);},o.root);};
V.sheet=(kind,x,y,z,w,h,ry,dur,o)=>{if(!V.ready)return null;o=o||{};const g=geo('sheet',()=>{const c=new T3.PlaneGeometry(1,1,24,1);c.translate(0,.5,0);return c;});const m=smat(COL_V,COLUMN[kind],Object.assign({},o,{par:o.par||[h,1,0,1]}));const me=new T3.Mesh(g,m);me.position.set(x,y,z);me.scale.set(w,h,1);me.rotation.y=ry;me.renderOrder=16;return V.run(me,dur,(ob,k,t,dt)=>{m.uniforms.uK.value=k;m.uniforms.uT.value=V.t;o.upd&&o.upd(ob,k,t,dt,m);},o.root);};
/* shells: spheres */
const SH_V='varying vec3 vO;varying float vF;varying vec3 vN;void main(){vO=position;vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vF=abs(dot(vN,normalize(-mv.xyz)));gl_Position=projectionMatrix*mv;}';
const SHELL={
  blast:`varying vec3 vO;varying float vF;void main(){float n=N(vec2(atan(vO.z,vO.x)*.318,vO.y*.5)+uSeed).r*.6+N(vec2(atan(vO.z,vO.x)*.955,vO.y*1.4-uT*.3)+uSeed).r*.4;float f=pow(1.-vF,uP.x);float A=f*(1.-smoothstep(.2,1.,uK))*smoothstep(uK*.9,uK*.9+.35,n+.1);outc(f*.75+.35,A);}`,
  hole:`varying vec3 vO;varying float vF;void main(){float f=pow(1.-vF,3.);float ed=smoothstep(.55,1.,f);float ou=1.-smoothstep(.9,1.,uK);vec4 c=lut(.55+f*.45);float a=ou;gl_FragColor=vec4(c.rgb*ed*a,a);}`,
  bubble:`varying vec3 vO;varying float vF;varying vec3 vN;void main(){vec2 u=vec2(atan(vO.z,vO.x)*.318,vO.y*.5);float a=N(u*1.3+vec2(uT*.09,uSeed)).g,b=N(u*1.3-vec2(uT*.07,uSeed)).g;float ca=min(a,b)*2.;float f=pow(1.-vF,2.2);float sp=smoothstep(.965,.985,dot(normalize(vN),normalize(vec3(-.45,.62,.64))));float I=.34+ca*.32+f*.55+sp;float A=(.24+ca*.30+f*.85+sp)*smoothstep(0.,.12,uK)*(1.-smoothstep(.88,1.,uK));outc(I,A);}`,
  dome:`varying vec3 vO;varying float vF;void main(){vec2 p=vec2(atan(vO.z,vO.x)*uP.x,asin(clamp(vO.y,-1.,1.))*uP.x*.9);vec2 s=vec2(1.,1.7320508);vec4 hC=floor(vec4(p,p-vec2(.5,1.))/s.xyxy)+.5;vec4 h=vec4(p-hC.xy*s,p-(hC.zw+.5)*s);vec4 z=dot(h.xy,h.xy)<dot(h.zw,h.zw)?vec4(h.xy,hC.xy):vec4(h.zw,hC.zw+.5);vec2 q=abs(z.xy);float e=.5-max(dot(q,s*.5),q.x);float rn=fract(sin(dot(z.zw,vec2(12.98,78.2)))*43758.5);float ln=smoothstep(.07,.015,e);float f=pow(1.-vF,2.);float sc=smoothstep(.10,0.,abs(vO.y-(uK*1.4-.1)));float A=(ln*.55+f*.7+sc*.8+step(.9,rn)*.25)*(1.-smoothstep(.45,1.,uK+rn*.15));outc(.4+ln*.3+f*.4+sc*.5,A);}`,
  moon:`varying vec3 vO;varying float vF;varying vec3 vN;void main(){vec2 u=vec2(atan(vO.z,vO.x)*.318,vO.y*.5);float a=N(u*.9+uSeed).r,b=N(u*2.1+uSeed*1.7).b,c=N(u*3.6-uSeed).b;float cr=smoothstep(.22,.05,b)*.5+smoothstep(.16,.03,c)*.25;float l=.55+.45*max(0.,dot(normalize(vN),normalize(vec3(-.45,.55,.7))));float I=(.30+a*.46-cr*.34)*l+pow(1.-vF,3.)*.45;float A=smoothstep(0.,.10,uK)*(1.-smoothstep(.90,1.,uK));outc(I,A);}`,
  ice:`varying vec3 vO;varying float vF;varying vec3 vN;void main(){float n=N(vO.xy*.6+uSeed).b;float f=pow(1.-vF,1.4);float I=.30+f*.6+smoothstep(.1,.0,n)*.5+.25*max(0.,vN.y);float A=(.55+f*.45)*smoothstep(0.,.1,uK)*(1.-smoothstep(.94,1.,uK));outc(I,A);}`
};
V.shell=(kind,x,y,z,r,dur,o)=>{if(!V.ready)return null;o=o||{};const g=o.geo||geo(o.half?'hemi':'sph',()=>o.half?new T3.SphereGeometry(1,40,20,0,TAU,0,Math.PI/2):new T3.SphereGeometry(1,36,24));const m=smat(SH_V,SHELL[kind],Object.assign({},o,{m:Object.assign({side:o.side!=null?o.side:T3.FrontSide},kind==='hole'?{depthWrite:true}:{})}));const me=new T3.Mesh(g,m);me.position.set(x,y,z);me.scale.setScalar(typeof r==='number'?r:.01);if(o.scale)me.scale.set(...o.scale);me.renderOrder=o.order||17;
  return V.run(me,dur,(ob,k,t,dt)=>{m.uniforms.uK.value=k;m.uniforms.uT.value=V.t;if(typeof r==='function')ob.scale.setScalar(Math.max(.001,r(k,t)));o.upd&&o.upd(ob,k,t,dt,m);},o.root);};
/* crystals: faceted spikes that stab out of a point, then burst */
const CR_V=`attribute vec4 aB;attribute vec4 aD;uniform float uG,uBr,uT;varying vec3 vN;varying vec3 vE;varying float vH;varying float vR;varying vec2 vS;
void main(){float g=clamp((uG-aD.w)*aB.w,0.,1.);g=1.-pow(1.-g,3.);g*=1.+.12*sin(min(1.,(uG-aD.w)*aB.w*.8)*3.1416);vec3 p=aB.xyz+(position-aB.xyz)*g;float b=uBr;if(b>0.){float c=cos(b*4.*aD.x),s=sin(b*4.*aD.x);vec3 r=position-aB.xyz;r=vec3(r.x*c-r.y*s,r.x*s+r.y*c,r.z)*(1.-b*.55);p=aB.xyz+r+vec3(aD.x*2.6,3.4*abs(aD.y)+1.4,aD.z*2.6)*b-vec3(0.,6.2,0.)*b*b;}
  vec4 mv=modelViewMatrix*vec4(p,1.);vN=normalize(normalMatrix*normal);vE=normalize(-mv.xyz);vH=uv.y;vR=aD.y*.5+.5;vS=position.xy+position.z;gl_Position=projectionMatrix*mv;}`;
const CR_F=`varying vec3 vN;varying vec3 vE;varying float vH;varying float vR;varying vec2 vS;uniform float uBr;void main(){vec3 n=normalize(vN);float f=pow(1.-abs(dot(n,vE)),2.);vec3 l=normalize(vec3(-.35,.75,.55));float d=max(0.,dot(n,l));float sp=pow(max(0.,dot(reflect(-l,n),vE)),28.);float in_=N(vS*.55+vR).g;float I=uP.x+d*uP.y+f*uP.z+sp*1.1+in_*uP.w*(1.-vH*.6);float A=(.90+f*.1)*(1.-smoothstep(.55,1.,uBr));outc(I,A);}`;
V.crystals=(x,y,z,list,dur,o)=>{if(!V.ready)return null;o=o||{};const P=[],Nn=[],U=[],Bb=[],D=[];const side=o.sides||6;
  for(const c of list){ // c:{x,y,z, dx,dy,dz (axis), h, r, delay, sp}
    const ax=new T3.Vector3(c.dx,c.dy,c.dz).normalize(),t1=new T3.Vector3(Math.abs(ax.y)>.9?1:0,Math.abs(ax.y)>.9?0:1,0).cross(ax).normalize(),t2=new T3.Vector3().crossVectors(ax,t1);const ring=(rr,hh,ro)=>{const a=[];for(let i=0;i<side;i++){const th=i/side*TAU+ro,j=rr*(1+(((i*7+c.h*100)|0)%5-2)*.06);a.push(new T3.Vector3(c.x,c.y,c.z).addScaledVector(ax,hh).addScaledVector(t1,Math.cos(th)*j).addScaledVector(t2,Math.sin(th)*j));}return a;};
    const ro=Math.random()*6,r0=ring(c.r*(c.b||.82),0,ro),r1=ring(c.r,c.h*(.52+Math.random()*.16),ro);const tip=new T3.Vector3(c.x,c.y,c.z).addScaledVector(ax,c.h).addScaledVector(t1,c.r*rnd(-.3,.3));const b=[c.x,c.y,c.z,c.sp||7],q=[rnd(-1,1),rnd(-1,1),rnd(-1,1),c.delay||0];
    const tri=(a,b_,c_,ha,hb,hc)=>{const n=new T3.Vector3().subVectors(b_,a).cross(new T3.Vector3().subVectors(c_,a)).normalize();[[a,ha],[b_,hb],[c_,hc]].forEach(([p,h])=>{P.push(p.x,p.y,p.z);Nn.push(n.x,n.y,n.z);U.push(0,h);Bb.push(...b);D.push(...q);});};
    for(let i=0;i<side;i++){const j=(i+1)%side;tri(r0[i],r0[j],r1[j],0,0,.55);tri(r0[i],r1[j],r1[i],0,.55,.55);tri(r1[i],r1[j],tip,.55,.55,1);}}
  const g=new T3.BufferGeometry();const at=(n,a,k)=>g.setAttribute(n,new T3.BufferAttribute(new Float32Array(a),k));at('position',P,3);at('normal',Nn,3);at('uv',U,2);at('aB',Bb,4);at('aD',D,4);
  const m=smat(CR_V,CR_F,Object.assign({par:[.22,.42,.55,.25]},o,{m:{side:T3.DoubleSide,depthWrite:true}}));m.uniforms.uG={value:0};m.uniforms.uBr={value:0};const me=new T3.Mesh(g,m);me.position.set(x,y,z);me.renderOrder=o.order||11;me.frustumCulled=false;const br=o.breakAt!=null?o.breakAt:.7;
  return V.run(me,dur,(ob,k,t,dt)=>{m.uniforms.uT.value=V.t;m.uniforms.uG.value=t;m.uniforms.uBr.value=k>br?(k-br)/(1-br):0;o.upd&&o.upd(ob,k,t,dt,m);},o.root);};
/* lightning bolt along a path, with forks; restrikes a few times */
const LB_V=`attribute vec3 aO;attribute vec4 aW;varying vec2 vS;varying float vI;uniform float uW;void main(){vec4 a=modelViewMatrix*vec4(position,1.),b=modelViewMatrix*vec4(aO,1.);vec3 d=normalize(b.xyz-a.xyz)*aW.w;vec3 s=cross(d,normalize(a.xyz));s=normalize(s+vec3(1e-5));a.xyz+=s*aW.x*max(aW.y*uW,-a.z*.004);vS=vec2(aW.x,aW.z);vI=aW.y;gl_Position=projectionMatrix*a;}`;
const LB_F=`varying vec2 vS;varying float vI;uniform float uF;void main(){float d=abs(vS.x);float I=smoothstep(.30,.05,d)+.45*pow(1.-d,2.);float A=clamp(smoothstep(.34,.10,d)+.55*pow(1.-d,2.2),0.,1.)*uF;outc(I,A);}`;
function boltPts(a,b,rough,n){let p=[a,b];for(let i=0;i<n;i++){const q=[p[0]];for(let j=0;j<p.length-1;j++){const m=p[j].clone().add(p[j+1]).multiplyScalar(.5),l=p[j].distanceTo(p[j+1])*rough;m.x+=rnd(-l,l);m.y+=rnd(-l,l)*.5;m.z+=rnd(-l,l);q.push(m,p[j+1]);}p=q;}return p;}
V.bolt=(A,B,o)=>{if(!V.ready)return null;o=o||{};const a=new T3.Vector3(...A),b=new T3.Vector3(...B);const build=()=>{const P=[],O=[],W=[],I=[];let base=0;const strip=(pts,w0,w1)=>{pts.forEach((p,i)=>{const q=pts[Math.min(i+1,pts.length-1)],pr=pts[Math.max(0,i-1)];const nx=i<pts.length-1?q:pr,sg=i<pts.length-1?1:-1;const u=i/(pts.length-1),w=w0+(w1-w0)*u;for(const s of[-1,1]){P.push(p.x,p.y,p.z);O.push(nx.x,nx.y,nx.z);W.push(s,w,u,sg);}if(i<pts.length-1){const k=base+i*2;I.push(k,k+1,k+2,k+1,k+3,k+2);}});base+=pts.length*2;};
      const m=boltPts(a,b,o.rough||.20,o.n||5);strip(m,o.w||.16,(o.w||.16)*(o.w1!=null?o.w1:.8));const L=a.distanceTo(b);const nf=o.forks!=null?o.forks:5;for(let i=0;i<nf;i++){const s=m[Math.floor(rnd(.1,.85)*m.length)],d=b.clone().sub(a).normalize().multiplyScalar(L*rnd(.12,.3));d.x+=rnd(-1,1)*L*.16;d.z+=rnd(-1,1)*L*.16;strip(boltPts(s,s.clone().add(d),.24,4),(o.w||.16)*.45,.01);}
      const g=new T3.BufferGeometry();g.setAttribute('position',new T3.BufferAttribute(new Float32Array(P),3));g.setAttribute('aO',new T3.BufferAttribute(new Float32Array(O),3));g.setAttribute('aW',new T3.BufferAttribute(new Float32Array(W),4));g.setIndex(I);return g;};
  const m=smat(LB_V,LB_F,Object.assign({lut:'storm'},o));m.uniforms.uW={value:1};m.uniforms.uF={value:1};const me=new T3.Mesh(build(),m);me.frustumCulled=false;me.renderOrder=18;let last=0;const re=o.restrike||.07;
  return V.run(me,o.life||.35,(ob,k,t)=>{if(t-last>re&&k<.7){last=t;ob.geometry.dispose();ob.geometry=build();}m.uniforms.uF.value=(1-k)*(Math.random()<.8?1:.35);m.uniforms.uW.value=1.15-k*.7;m.uniforms.uT.value=V.t;},o.root);};
/* debris: real little meshes with bounce */
const DB=V.DB=V.DB||{};
const DGEO={rock:()=>{let g=new T3.IcosahedronGeometry(1,0);if(g.index)g=g.toNonIndexed();const p=g.attributes.position;const h=new Map();for(let i=0;i<p.count;i++){const k=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>v.toFixed(2)).join();if(!h.has(k))h.set(k,rnd(.65,1.2));const s=h.get(k);p.setXYZ(i,p.getX(i)*s,p.getY(i)*s*.8,p.getZ(i)*s);}g.computeVertexNormals();return g;},
  shard:()=>{let g=new T3.ConeGeometry(.45,2,4,1);if(g.index)g=g.toNonIndexed();const p=g.attributes.position;for(let i=0;i<p.count;i++)if(p.getY(i)<0)p.setXYZ(i,p.getX(i)*.55,p.getY(i)*(p.getX(i)>0?1:.6),p.getZ(i)*.8);g.computeVertexNormals();return g;},
  coin:()=>{const g=new T3.CylinderGeometry(1,1,.16,20);return g;},gem:()=>{const g=new T3.OctahedronGeometry(1,0);g.scale(.8,1.15,.8);return g;},cube:()=>new T3.BoxGeometry(1.4,1.4,1.4)};
const DMAT={rock:{color:0x1b1412,roughness:.95,metalness:0},shard:{color:0x9fdcff,roughness:.08,metalness:.05,transparent:true,opacity:.86},obs:{color:0x120a1c,roughness:.12,metalness:.35},coin:{color:0xffc93c,roughness:.24,metalness:1},gem:{color:0xff2050,roughness:.05,metalness:.1},cube:{color:0x35f0ff,roughness:.4,metalness:.1},gold:{color:0xffc83a,roughness:.2,metalness:1},glass:{color:0xffffff,roughness:.05,metalness:0,transparent:true,opacity:.6},bone:{color:0xe9e2cf,roughness:.8,metalness:0},pumpkin:{color:0xff7a14,roughness:.6,metalness:0},stone:{color:0xc9a56a,roughness:.95,metalness:0}};
const _dm=new T3.Matrix4(),_dq=new T3.Quaternion(),_dv=new T3.Vector3(),_ds=new T3.Vector3();
V.debris=(shape,mat,n,p,o)=>{o=o||{};n=n?V.num(n):0;const key=shape+'|'+mat+'|'+(o.em||0);let S=DB[key];if(!S||!S.mesh.parent){const mt=Object.assign({},DMAT[mat]);const M_=new T3.MeshStandardMaterial(mt);M_.color.convertSRGBToLinear();if(o.em){M_.emissive=new T3.Color(o.em).convertSRGBToLinear();M_.emissiveIntensity=o.emi||1;}M_.flatShading=shape!=='coin';const im=new T3.InstancedMesh(DGEO[shape](),M_,48);im.instanceMatrix.setUsage(T3.DynamicDrawUsage);im.frustumCulled=false;im.userData.keep=true;im.count=0;im.castShadow=false;scene.add(im);S=DB[key]={mesh:im,it:[]};}
  for(let i=0;i<n;i++){if(S.it.length>=48)S.it.shift();const s=rnd(...(o.size||[.04,.09]));const sp=o.spread||.2;S.it.push({x:p[0]+rnd(-sp,sp),y:p[1]+rnd(-sp,sp)*(o.sy!=null?o.sy:1),z:p[2]+rnd(-sp,sp),vx:rnd(-1,1)*(o.out||3),vy:rnd(...(o.up||[2,5])),vz:rnd(-1,1)*(o.out||3),q:new T3.Quaternion().setFromEuler(new T3.Euler(rnd(0,6),rnd(0,6),rnd(0,6))),ax:new T3.Vector3(rnd(-1,1),rnd(-1,1),rnd(-1,1)).normalize(),w:rnd(6,16),s,t:0,life:rnd(...(o.life||[1.2,2.2])),g:o.g!=null?o.g:11,b:o.b!=null?o.b:.42,fl:(o.floor||0)+s*.5,tr:o.trail,nx:0});}};
function debrisTick(dt){for(const k in DB){const S=DB[k];if(!S.it.length){if(S.mesh.count)S.mesh.count=0;continue;}let c=0;for(let i=S.it.length-1;i>=0;i--){const d=S.it[i];d.t+=dt;if(d.t>=d.life){S.it.splice(i,1);continue;}
      d.vy-=d.g*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.z+=d.vz*dt;if(d.y<d.fl&&d.vy<0){d.y=d.fl;d.vy*=-d.b;d.vx*=.62;d.vz*=.62;d.w*=.55;if(Math.abs(d.vy)<.4){d.vy=0;d.w=0;}}
      if(d.w){_dq.setFromAxisAngle(d.ax,d.w*dt);d.q.premultiply(_dq);}const e=d.life-d.t,s=d.s*Math.min(1,e*4);_dm.compose(_dv.set(d.x,d.y,d.z),d.q,_ds.set(s,s,s));S.mesh.setMatrixAt(c++,_dm);
      if(d.tr&&(d.nx-=dt)<=0&&d.t<d.life*.8){d.nx=.035;d.tr([d.x,d.y,d.z],d);}}
    S.mesh.count=c;S.mesh.instanceMatrix.needsUpdate=true;}}
/* a flash that really lights the walls and floor */
V.flashAt=(x,y,z,col,I,dur,dist)=>{const l=V.light;if(!l)return;l.position.set(x,y,z);l.color.setHex(col);l.distance=dist||12;V._lf={t0:V.t,dur:dur||.5,I};};
V.shake=(x,z,a)=>{if(typeof M==='undefined'||!M||!M.me||S().shake===false)return;const d=Math.hypot(M.me.x-x,M.me.z-z);if(d<16)M.me.kick=Math.max(M.me.kick||0,a*(1-d/16));};
/* ---------- characters: burn / freeze / dissolve inside their own material ---------- */
const BODY_PARS=`uniform sampler2D uBn,uBL;uniform vec4 uBa,uBw,uBc,uBv;uniform float uBt;varying vec3 vBp;
vec3 bL(float x){return texture2D(uBL,vec2(clamp(x,0.,1.)*.992+.004,uBa.w)).rgb;}`;
// uBa: x dissolve 0..1, y overlay 0..1, z edge width, w ramp row; uBw weights: luma, veins, rim, sparkle; uBc: x feet y, y direction (-1 down,0 noise,1 up), z ramp boost, w edge heat
const BODY_END=`#include <dithering_fragment>
  if(uBv.x>0.){float gr=pow(1.-abs(dot(normalize(normal),normalize(vViewPosition))),1.7);vec2 g1=vec2(vBp.x+vBp.z*.8,vBp.y);float gv=smoothstep(.45,1.,texture2D(uBn,g1*.7+vec2(0.,-uBt*uBv.w)).g);float gx=clamp(gr*.95+gv*uBv.z,0.,1.);gl_FragColor.rgb+=texture2D(uBL,vec2(.30+.62*gx,uBv.y)).rgb*gx*uBv.x;}
  if(uBa.x>0.||uBa.y>0.){vec2 b1=vec2(vBp.x+vBp.z*.8,vBp.y);vec4 n1=texture2D(uBn,b1*.55),n2=texture2D(uBn,b1.yx*1.35+.31);float n=n1.r*.6+n2.r*.4;float h=clamp((vBp.y-uBc.x)/1.9,0.,1.);
    if(uBa.y>0.){float lm=dot(gl_FragColor.rgb,vec3(.3,.59,.11));float rm=pow(1.-abs(dot(normalize(normal),normalize(vViewPosition))),2.);float ve=smoothstep(.35,1.,texture2D(uBn,b1*.8+vec2(0.,uBt*.12)).g);float sp=pow(n2.a,3.)*(.5+.5*sin(uBt*10.+n1.r*50.))*2.;float x=lm*uBw.x+ve*uBw.y+rm*uBw.z+sp*uBw.w;float cv=smoothstep(uBa.y*1.3-.3-.12,uBa.y*1.3-.3+.12,mix(n,h,abs(uBc.y))*.999);cv=1.-cv;gl_FragColor.rgb=mix(gl_FragColor.rgb,bL(x*uBc.z),cv*min(1.,uBa.y*3.));}
    if(uBa.x>0.){float th=uBc.y>.5?mix(n,1.-h,.62):uBc.y<-.5?mix(n,h,.62):n;float d=th-(uBa.x*1.16-.08);if(d<0.)discard;float g=smoothstep(uBa.z,0.,d);gl_FragColor.rgb=mix(gl_FragColor.rgb,bL(uBc.w*(.35+.65*g)),g);}}`;
V.patchBody=(mats)=>{const U={uBn:{value:null},uBL:{value:null},uBa:{value:new T3.Vector4(0,0,.14,0)},uBw:{value:new T3.Vector4(1,0,0,0)},uBc:{value:new T3.Vector4(0,0,1,1)},uBv:{value:new T3.Vector4(0,0,0,.3)},uBt:{value:0}};
  for(const m of mats){if(!m||m._bfx||!m.isMeshStandardMaterial)continue;m._bfx=1;const old=m.onBeforeCompile;m.onBeforeCompile=(sh,r)=>{if(old&&old!==T3.Material.prototype.onBeforeCompile)old.call(m,sh,r);Object.assign(sh.uniforms,U);sh.vertexShader='varying vec3 vBp;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n vBp=(modelMatrix*vec4(transformed,1.)).xyz;');sh.fragmentShader=BODY_PARS+'\n'+sh.fragmentShader.replace('#include <dithering_fragment>',BODY_END);};
    m.customProgramCacheKey=()=>'bfx2';m.needsUpdate=true;}return U;};
/* what happens to the body. o: lut, w:[luma,veins,rim,sparkle], boost, over:[start,dur,max], dis:[start,dur], dir(1 head first,-1 feet first,0 noise), edge, eh(edge heat), hold(freeze the pose), move(v,t,e), hide(seconds) */
V.body=(e,o)=>{if(!e)return;e._bfx=Object.assign({t0:V.t,now:typeof M!=='undefined'&&M?M.now:0},o);};
V.bodyTick=(e,v,dt)=>{const B=e._bfx,c=v.userData.c,U=c&&c.bfx;if(e.alive){e._bfx=null;v.scale.setScalar(1);v.rotation.x=v.rotation.z=0;if(U){U.uBa.value.set(0,0,.14,0);}return;}
  if(U)U.uBv.value.x=0;
  const t=V.t-B.t0;if(U){if(!U.uBn.value&&V.ready){U.uBn.value=TX.n;U.uBL.value=TX.lut;}const w=B.w||[1,0,0,0];U.uBw.value.set(w[0],w[1],w[2],w[3]);U.uBt.value=V.t;const ov=B.over?C01((t-B.over[0])/B.over[1])*(B.over[2]||1):0,di=B.dis?C01((t-B.dis[0])/B.dis[1]):0;
    U.uBa.value.set(di,ov,B.edge||.14,V.lutRow(B.lut||'fire'));U.uBc.value.set(e.y||0,B.dir||0,B.boost||1,B.eh||1);
    if(di>.25&&c.gun)c.gun.visible=false;if(di>.25&&c.gun2)c.gun2.visible=false;if(di>=1||(B.hide&&t>=B.hide))v.visible=false;if(di>.02&&c.inner.parent){const bl=v.children.find(q=>q.renderOrder===1&&q.isMesh);if(bl)bl.visible=false;}}
  else if(B.dis&&t>B.dis[0]){v.scale.setScalar(Math.max(.01,1-(t-B.dis[0])/B.dis[1]));if(t>B.dis[0]+B.dis[1])v.visible=false;}
  if(B.move)B.move(v,t,e);};
V.glow=(v,lut,k,ve,fl)=>{const c=v&&v.userData.c,U=c&&c.bfx;if(!U)return;if(!U.uBn.value&&V.ready){U.uBn.value=TX.n;U.uBL.value=TX.lut;}U.uBv.value.set(k,V.lutRow(lut||'white'),ve||0,fl!=null?fl:.3);U.uBt.value=V.t;};
/* ---------- per-frame ---------- */
V.init=function(){if(V._in)return;V._in=true;V.load();V.world=new PSys(scene,3072,20);V.beams=new BSys(scene,48);if(typeof vmRoot!=='undefined'){V.vm=new PSys(vmRoot,768,60);V.vbeams=new BSys(vmRoot,32);V.vbeams.mesh.renderOrder=59;}
  const l=V.light=new T3.PointLight(0xffffff,0,12,1.6);l.position.set(0,-50,0);scene.add(l);};
/* keep the frame rate: when frames get slow, fewer particles; they come back slowly once it runs smoothly again */
const GOV=V.gov={k:1,t:0,n:0,last:0,on:true};
function gov(){if(!GOV.on)return 1;const now=performance.now(),d=now-GOV.last;GOV.last=now;if(d>0&&d<400){GOV.t+=d;GOV.n++;if(GOV.t>700){const ms=GOV.t/GOV.n;GOV.t=GOV.n=0;if(ms>27)GOV.k=Math.max(.35,GOV.k*.82);else if(ms<20)GOV.k=Math.min(1,GOV.k+.05);}}return GOV.k;}
V.update=function(dt){if(!V._in)return;V.t+=dt;const q=typeof S==='function'&&typeof acc!=='undefined'&&acc?S().quality:'mid';V.q=(q==='low'?.4:q==='high'?1:.75)*gov();
  for(let i=LATER.length-1;i>=0;i--)if(V.t>=LATER[i][0]){const f=LATER.splice(i,1)[0][1];try{f();}catch(e){console.warn('vfx later',e);}}
  for(let i=live.length-1;i>=0;i--){const f=live[i],t=V.t-f.t0,k=Math.min(1,t/f.dur);try{f.upd&&f.upd(f.obj,k,t,dt);}catch(e){f.dur=0;console.warn('vfx',e);}if(k>=1||f.dead){V.kill(f);live.splice(i,1);}}
  if(V._lf){const k=(V.t-V._lf.t0)/V._lf.dur;if(k>=1){V.light.intensity=0;V._lf=null;}else V.light.intensity=V._lf.I*(1-k)*(1-k);}
  debrisTick(dt);V.tick&&V.tick(dt);for(const s of systems)s.flush();V.beams&&V.beams.flush();V.vbeams&&V.vbeams.flush();};
V.kill=f=>{const o=f.obj;if(o.parent)o.parent.remove(o);o.traverse(c=>{if(c.geometry&&!c.geometry._shared)c.geometry.dispose();if(c.material&&!c.material._shared)c.material.dispose();});};
V.clear=()=>{while(live.length)V.kill(live.pop());LATER.length=0;for(const k in DB)DB[k].it.length=0;systems.forEach(s=>s.clear());V.beams&&V.beams.clear();V.vbeams&&V.vbeams.clear();if(V.light)V.light.intensity=0;V._lf=null;};
/* shader warm-up: each effect shader is compiled one at a time while nothing is happening, so the first kill of a match never stutters.
   They are drawn once as invisible specks in the real scene because a program also depends on that scene's lights */
const WQ=[],WD={};let WM=null,WN=0;const GO={polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,extensions:{derivatives:true}};
const wmat={ground:k=>GROUND[k]&&smat(GROUND_V,GROUND[k],{m:GO}),column:k=>COLUMN[k]&&smat(COL_V,COLUMN[k],{}),sheet:k=>COLUMN[k]&&smat(COL_V,COLUMN[k],{}),shell:k=>SHELL[k]&&smat(SH_V,SHELL[k],{m:Object.assign({side:T3.FrontSide},k==='hole'?{depthWrite:true}:{})}),crystals:()=>{const m=smat(CR_V,CR_F,{par:[.2,.4,.5,.3],m:{side:T3.DoubleSide,depthWrite:true}});m.uniforms.uG={value:0};m.uniforms.uBr={value:0};return m;},bolt:()=>{const m=smat(LB_V,LB_F,{});m.uniforms.uW={value:1};m.uniforms.uF={value:0};return m;}};
V.warmReset=()=>{for(const k in WD){const m=WD[k];if(m&&m.dispose)m.dispose();delete WD[k];}WQ.length=0;if(WM&&WM.parent)WM.parent.remove(WM);WM=null;};
V.warm=(kind,k)=>{const key=kind+':'+(k||'');if(key in WD)return;WD[key]=0;WQ.push([key,kind,k]);};
V.warmTick=(every)=>{if(WM){if(++WN>1){WM.parent&&WM.parent.remove(WM);WM=null;}return;}if(!WQ.length||!V.ready)return;if(V._wc=((V._wc||0)+1)%every)return;const [key,kind,k]=WQ.shift();try{if(kind==='debris'){V.debris(...k.split('|'),0,[0,-50,0],{});return;}const mf=wmat[kind]||(V.warmX&&V.warmX[kind]),m=mf&&mf(k);if(!m)return;WD[key]=m;m._shared=true;const g=geo('warm',()=>{const q=new T3.PlaneGeometry(1e-5,1e-5);for(const a of['aB','aD','aW'])q.setAttribute(a,new T3.BufferAttribute(new Float32Array(16),4));q.setAttribute('aO',new T3.BufferAttribute(new Float32Array(12),3));return q;});WM=new T3.Mesh(g,m);WM.frustumCulled=false;WM.renderOrder=30;const e=camera.matrixWorld.elements;WM.position.set(e[12]-e[8]*3,e[13]-e[9]*3,e[14]-e[10]*3);scene.add(WM);WN=0;}catch(e){console.warn('warm',e);}};
V.SMK_ST=SMK_ST;V.S=SHEET;V.L=L;V._keep=true;V.GROUND=GROUND;V.GN=GN;V.GROUND_V=GROUND_V;V.geo=geo;V.smat=smat;
})();
