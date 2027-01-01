'use strict';
/* ================= MAP VISUALS: photo-textured world (Poly Haven CC0 textures) ================= */
const TEX_BASE='tex/';
const texCache={};
const texLoader=new THREE.TextureLoader();
function tex(name,srgb){
  const k=name+(srgb?'|s':'');if(texCache[k])return texCache[k];
  const t=texLoader.load(TEX_BASE+name+'.jpg');t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
  if(srgb)t.encoding=THREE.sRGBEncoding;t._shared=true;texCache[k]=t;return t;
}
let gfxLow=false;
function gfxQual(){try{return (typeof acc!=='undefined'&&acc&&acc.settings&&acc.settings.quality)||'mid';}catch(e){return 'mid';}}
function surf(name,tint,o){
  o=o||{};
  const low=gfxLow;
  if(!name){const m=low?new THREE.MeshLambertMaterial({color:tint}):new THREE.MeshStandardMaterial({color:tint,roughness:o.rough!=null?o.rough:.8,metalness:o.metal||0});if(o.em!=null){m.emissive=new THREE.Color(o.em);m.emissiveIntensity=o.ei||1;}return m;}
  const p={map:tex(name,true),color:new THREE.Color(tint!=null?tint:0xffffff)};
  const m=low?new THREE.MeshLambertMaterial(p):new THREE.MeshStandardMaterial(Object.assign(p,{normalMap:tex(name+'_n'),roughness:o.rough!=null?o.rough:.85,metalness:o.metal||0}));
  if(!low&&m.normalScale)m.normalScale.set(o.ns||1,o.ns||1);
  if(o.em!=null){m.emissive=new THREE.Color(o.em);m.emissiveIntensity=o.ei||1;}
  return m;
}
// per-map look. tile = metres per texture repeat
const THEME={
  dune:{sky:['#2d4a6e','#7b93ad','#e4b58f','#f6d7b4'],fog:0xcfb49a,fogN:55,fogF:170,hemi:[0xdde8f5,0x7a6650],hemiI:.75,sun:0xffe2c0,sunI:2.3,sunPos:[-34,40,18],exp:1.05,
    floor:['sand',0xe6d3b3,5],slab:['floor',0xd8cfc2,4],
    W:['stone',0xf3e3c6,2.8],W2:['rubble',0xe9d9bf,2.4],WOOD:['planks',0xd9b483,1.4],METAL:['corrugated',0xd08b5b,2,{metal:.35,rough:.6}],BOUND:['stone',0xd9c8aa,3],
    cap:['concrete',0xd8cbb6,2],skirt:['concrete',0x9c8f80,2],trim:0x2e9aa6,frame:['wood',0x6b4a2c,1],panel:['bluemetal',0x9fb6c4,1.6,{metal:.5,rough:.45}],
    outside:'dunes'},
  frost:{sky:['#1f3550','#5f84a3','#bcd5e4','#eef4f8'],fog:0xd3e0ea,fogN:45,fogF:150,hemi:[0xeef5ff,0x6c7c8c],hemiI:.9,sun:0xfff6ea,sunI:2.0,sunPos:[30,45,-20],exp:1.0,
    floor:['floor',0xe8eef3,4],slab:['concrete',0xf2f6f9,3],
    W:['floor',0xf4f7fa,3],W2:['bluemetal',0xbfd2e2,2,{metal:.4,rough:.5}],WOOD:['planks',0xb9c2c8,1.4],METAL:['corrugated',null,2,{metal:.35,rough:.55}],BOUND:['concrete',0xdfe6ec,3],
    cap:['concrete',0xffffff,2],skirt:['concrete',0x8d99a3,2],trim:0xff8a3d,frame:['wood',0x5a5550,1],panel:['bluemetal',0x8fa8bd,1.6,{metal:.5,rough:.45}],snow:true,
    containers:[0xd9653b,0x3f78b5,0xc9473f,0x4f9a7a,0xd8a83c],outside:'port'},
  neon:{sky:['#03040a','#0d0b24','#231443','#3b1f57'],fog:0x1b1534,fogN:30,fogF:115,hemi:[0x8d93ff,0x2a1b3a],hemiI:.55,sun:0xb7a6ff,sunI:.9,sunPos:[20,40,25],exp:1.15,
    floor:['floor',0x5d6070,4,{rough:.38}],slab:['concrete',0x6d7082,3,{rough:.4}],
    W:['floor',0x8a8fa8,3],W2:['bluemetal',0x5a6a8a,2,{metal:.45,rough:.45}],WOOD:['planks',0x8a6f9a,1.4],METAL:['rust',0x5f8f9a,2,{metal:.5,rough:.5}],BOUND:['concrete',0x4d5266,3],
    cap:['concrete',0x3c4052,2],skirt:['concrete',0x2a2d3a,2],trim:0x00e5d1,trimGlow:true,trim2:0xff4fd8,frame:['wood',0x2c2233,1],panel:['bluemetal',0x45557a,1.6,{metal:.5,rough:.4}],
    lights:[[-18,3.5,-12,0x00e5d1],[18,3.5,-12,0xff4fd8],[0,4,3,0x7a6bff],[0,3.5,16,0x00e5d1]],outside:'city'},
  citadel:{sky:['#24344a','#6a7f95','#d8a27c','#f2cfa6'],fog:0xcbb49e,fogN:70,fogF:210,hemi:[0xdce6f2,0x76644e],hemiI:.75,sun:0xffdcb8,sunI:2.3,sunPos:[-40,45,-25],exp:1.05,
    floor:['sand',0xcdb596,5],slab:['stone',0xe0d2bc,3],
    W:['stone',0xe6d6bd,2.8],W2:['rubble',0xd8c9b0,2.4],WOOD:['planks',0xcfa67a,1.4],METAL:['rust',0xb08a6a,2,{metal:.3,rough:.6}],BOUND:['rock',0xc9b39a,4],
    cap:['concrete',0xcbbca6,2],skirt:['stone',0x8f8070,2],trim:0xd9a441,frame:['wood',0x5f4127,1],panel:['rust',0x9a7b62,1.6,{metal:.3,rough:.55}],outside:'dunes'},
  maple:{sky:['#2a1f3d','#7a4a5e','#e8875a','#ffcf8a'],fog:0xd08a72,fogN:46,fogF:300,hemi:[0xc9b6e6,0x7c5238],hemiI:.62,sun:0xffb070,sunI:3.3,sunPos:[-46,30,40],exp:1.02,
    floor:['dirt',0xd2ad84,5],slab:['stone',0xe2d4bd,3],
    W:['plaster',0xf6eee2,2.6],W2:['stone',0xd8cbb6,2.6],WOOD:['planks',0xc98a58,1.4],METAL:['rust',0xa8603e,2,{metal:.3,rough:.6}],BOUND:['darkrock',0x9a8676,4],
    cap:['wood',0x5e3520,1.2],skirt:['stone',0x7d7266,2],trim:0xd2402a,frame:['wood',0x4a2a18,1],panel:['wood',0x7a4428,1.6],
    lights:[[-32,3.6,-10.2,0xffa050],[32,3.6,-10.2,0xffa050],[0,3.6,-14,0xffa050],[0,4.4,-3,0xff9a50]],outside:'hills',maple:true},
  bunker:{sky:['#0b0f14','#151c23','#232d36','#2f3b46'],fog:0x1d262e,fogN:30,fogF:150,hemi:[0xd4e4f2,0x474d54],hemiI:.95,sun:0xf4f9ff,sunI:1.5,sunPos:[9,60,13],exp:1.08,
    floor:['floor',0x7c858e,4,{rough:.45}],slab:['concrete',0x8c949c,3],
    W:['concrete',0xaab2ba,3],W2:['bluemetal',0x7c8a96,2,{metal:.45,rough:.5}],WOOD:['planks',0x6a7553,1.4],METAL:['corrugated',0x6f7f8c,2,{metal:.4,rough:.5}],BOUND:['concrete',0x8a929a,3],
    cap:['concrete',0x5c646c,2],skirt:['concrete',0x40474e,2],trim:0xffb020,frame:['wood',0x2f343a,1],panel:['bluemetal',0x66747f,1.6,{metal:.5,rough:.45}],
    lights:[[-34,3.2,-20.4,0x58c8ff],[34,3.6,-19.6,0xff8a3a]],outside:'none',bunker:true},
  range:{sky:['#1a2633','#3a5064','#8aa1b3','#c9d6df'],fog:0xa7b6c2,fogN:55,fogF:160,hemi:[0xe8f0f8,0x5a646c],hemiI:.8,sun:0xffffff,sunI:2,sunPos:[20,40,15],exp:1,
    floor:['floor',0xc9ccd0,4],slab:['concrete',0xd6d8db,3],
    W:['concrete',0xc0c6cc,3],W2:['concrete',0xa9b0b7,3],WOOD:['planks',0xc7a57c,1.4],METAL:['bluemetal',0x9fb2c2,1.6,{metal:.5,rough:.45}],BOUND:['concrete',0xb5bcc3,3],
    cap:['concrete',0x8e969e,2],skirt:['concrete',0x737b83,2],trim:0xff7a2a,frame:['wood',0x5a4128,1],panel:['bluemetal',0x8fa8bd,1.6,{metal:.5,rough:.45}],outside:'none'}
};
/* merged box geometry with world-space UVs */
function GeoBuilder(){this.p=[];this.n=[];this.u=[];this.i=[];}
GeoBuilder.prototype.quad=function(a,b,c,d,nx,ny,nz,uvs){const o=this.p.length/3;[a,b,c,d].forEach(v=>this.p.push(v[0],v[1],v[2]));for(let k=0;k<4;k++)this.n.push(nx,ny,nz);uvs.forEach(t=>this.u.push(t[0],t[1]));this.i.push(o,o+1,o+2,o,o+2,o+3);};
GeoBuilder.prototype.box=function(x0,y0,z0,x1,y1,z1,tile,o){
  o=o||{};const T=1/(tile||2);const ox=o.ox||0,oy=o.oy||0;
  const U=(a,b)=>[a*T+ox,b*T+oy];
  // +X
  if(!o.skip||!o.skip.includes('px'))this.quad([x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],1,0,0,[U(-z1,y0),U(-z0,y0),U(-z0,y1),U(-z1,y1)]);
  if(!o.skip||!o.skip.includes('nx'))this.quad([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],-1,0,0,[U(z0,y0),U(z1,y0),U(z1,y1),U(z0,y1)]);
  if(!o.skip||!o.skip.includes('pz'))this.quad([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],0,0,1,[U(x0,y0),U(x1,y0),U(x1,y1),U(x0,y1)]);
  if(!o.skip||!o.skip.includes('nz'))this.quad([x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],0,0,-1,[U(-x1,y0),U(-x0,y0),U(-x0,y1),U(-x1,y1)]);
  if(!o.skip||!o.skip.includes('py'))this.quad([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],0,1,0,[U(x0,-z1),U(x1,-z1),U(x1,-z0),U(x0,-z0)]);
  if(o.bottom)this.quad([x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],0,-1,0,[U(x0,z0),U(x1,z0),U(x1,z1),U(x0,z1)]);
};
GeoBuilder.prototype.mesh=function(mat){
  if(!this.i.length)return null;const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(this.u,2));
  g.setIndex(this.i);g.computeBoundingSphere();if(!gfxLow&&mat.normalMap)g.computeTangents&&0;
  const m=new THREE.Mesh(g,mat);m.castShadow=true;m.receiveShadow=true;return m;
};
let mapGroup=null,visMapId=null,skyTex=null,mapLights=[];
function makeSky(c4){
  const c=document.createElement('canvas');c.width=4;c.height=512;const g=c.getContext('2d');
  const gr=g.createLinearGradient(0,0,0,512);gr.addColorStop(0,c4[0]);gr.addColorStop(.45,c4[1]);gr.addColorStop(.78,c4[2]);gr.addColorStop(1,c4[3]);
  g.fillStyle=gr;g.fillRect(0,0,4,512);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t;
}
function windowTex(seed,lit){
  const c=document.createElement('canvas');c.width=128;c.height=256;const g=c.getContext('2d');const R=mulberry(seed);
  g.fillStyle='#0d0f18';g.fillRect(0,0,128,256);
  for(let y=6;y<256;y+=14)for(let x=6;x<128;x+=12){const on=R()<lit;g.fillStyle=on?(R()<.5?'#ffd9a0':R()<.5?'#7ff7ff':'#ff8fe8'):'#1a1d2a';g.globalAlpha=on?.55+R()*.45:1;g.fillRect(x,y,7,9);}
  g.globalAlpha=1;const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;
}
let envRT=null,pmrem=null;
function makeEnv(T){
  try{
    if(!pmrem){pmrem=new THREE.PMREMGenerator(renderer);}
    const c=document.createElement('canvas');c.width=256;c.height=128;const g=c.getContext('2d');
    const gr=g.createLinearGradient(0,0,0,128);gr.addColorStop(0,T.sky[0]);gr.addColorStop(.3,T.sky[1]);gr.addColorStop(.48,T.sky[3]);gr.addColorStop(.52,'#'+new THREE.Color(T.hemi[1]).getHexString());gr.addColorStop(1,'#'+new THREE.Color(T.hemi[1]).multiplyScalar(.6).getHexString());
    g.fillStyle=gr;g.fillRect(0,0,256,128);
    // a bright sun blob gives metals a highlight
    if(T.bunker&&typeof BUNKER!=='undefined')BUNKER.env(g);else{
    g.fillStyle='rgba(255,250,235,.9)';g.beginPath();g.arc(64,26,9,0,7);g.fill();}
    const t=new THREE.CanvasTexture(c);t.mapping=THREE.EquirectangularReflectionMapping;t.encoding=THREE.sRGBEncoding;
    if(envRT)envRT.dispose();envRT=pmrem.fromEquirectangular(t);t.dispose();
    scene.environment=envRT.texture;if(typeof vmScene!=='undefined')vmScene.environment=envRT.texture;
  }catch(e){console.warn('env',e);}
}
function buildMapVisual(id,force){
  if(visMapId===id&&!force)return;
  disposeObj(mapGroup);mapGroup=new THREE.Group();scene.add(mapGroup);visMapId=id;
  mapLights.forEach(l=>scene.remove(l));mapLights=[];
  gfxLow=gfxQual()==='low';
  const MD=MAPS[id],T=THEME[id]||THEME.range,R=mulberry(id.length*131+7);
  if(skyTex)skyTex.dispose();skyTex=makeSky(T.sky);scene.background=skyTex;
  scene.fog=new THREE.Fog(T.fog,T.fogN,T.fogF);
  hemi.color.setHex(T.hemi[0]);hemi.groundColor.setHex(T.hemi[1]);hemi.intensity=T.hemiI;
  sun.color.setHex(T.sun);sun.intensity=T.sunI;sun.position.set(T.sunPos[0],T.sunPos[1],T.sunPos[2]);sun.target.position.set(0,0,0);
  renderer.toneMappingExposure=T.exp||1;
  if(!gfxLow)makeEnv(T);else{scene.environment=null;if(typeof vmScene!=='undefined')vmScene.environment=null;}
  if(typeof vmHemi!=='undefined'){vmHemi.color.setHex(T.hemi[0]);vmHemi.groundColor.setHex(T.hemi[1]);vmHemi.intensity=T.hemiI+.35;vmSun.color.setHex(T.sun);vmSun.intensity=Math.min(1.6,T.sunI*.6);}
  const bnk=!!T.bunker&&typeof BUNKER!=='undefined',tmp=bnk||!!T.maple&&typeof TEMPLE!=='undefined'; // the temple and the bunker have their own builders; pictures only, the walls stay where the map data puts them
  if(tmp)(bnk?BUNKER:TEMPLE).build(T,MD,R);
  const mats={};const M=(key,def)=>{if(mats[key])return mats[key];const d=def||T[key];mats[key]=surf(d[0],d[1],d[3]);mats[key].userData.tile=d[2];return mats[key];};
  const builders={};const GB=k=>builders[k]||(builders[k]=new GeoBuilder());
  const tile=k=>(T[k]&&T[k][2])||2;
  const off=()=>({ox:R(),oy:R()});
  const cont=T.containers||null;
  if(!tmp)BOXES.filter(b=>b.static&&b.brk==null&&b.door==null).forEach((b,bi)=>{
    const {x0,x1,z0,z1}=b,h=b.h;
    const isBound=h>=7;
    if(isBound){GB('BOUND').box(x0,0,z0,x1,h,z1,tile('BOUND'),off());GB('cap').box(x0-.05,h,z0-.05,x1+.05,h+.25,z1+.05,tile('cap'));return;}
    if(b.mat==='WOOD'){
      // crate: plank faces + dark frame
      GB('WOOD').box(x0+.04,0,z0+.04,x1-.04,h-.04,z1-.04,tile('WOOD'),off());
      const f=.07;const F=GB('frame'),t1=tile('frame');
      [[x0,z0],[x1-f,z0],[x0,z1-f],[x1-f,z1-f]].forEach(([x,z])=>F.box(x,0,z,x+f,h,z+f,t1));
      [0,h-f].forEach(y=>{F.box(x0,y,z0,x1,y+f,z0+f,t1);F.box(x0,y,z1-f,x1,y+f,z1,t1);F.box(x0,y,z0,x0+f,y+f,z1,t1);F.box(x1-f,y,z0,x1,y+f,z1,t1);});
      if(h>1.1&&b.w>1.6)F.box(x0,h*.5-.03,z0-.005,x1,h*.5+.03,z1+.005,t1);
      return;
    }
    if(b.mat==='METAL'){
      if(h>=2.2&&Math.min(b.w,b.d)>1.2){ // shipping container / big case
        const key=cont?'METAL_'+(bi%cont.length):'METAL';
        if(cont&&!mats[key]){mats[key]=surf(T.METAL[0],cont[bi%cont.length],T.METAL[3]);}
        GB(key).box(x0,0,z0,x1,h,z1,tile('METAL'),off());
        const F=GB('frame2');F.box(x0-.03,h-.08,z0-.03,x1+.03,h,z1+.03,1);F.box(x0-.03,0,z0-.03,x1+.03,.08,z1+.03,1);
        if(T.snow)GB('snow').box(x0,h,z0,x1,h+.06,z1,3);
        return;
      }
      // metal panel wall / barrier
      GB('panel').box(x0,0,z0,x1,h,z1,tile('panel'),off());
      const F=GB('frame2');F.box(x0-.02,h-.06,z0-.02,x1+.02,h,z1+.02,1);
      const sx=b.w>b.d;const n=Math.max(1,Math.floor((sx?b.w:b.d)/1.2));
      for(let i=1;i<n;i++){const t=i/n;if(sx){const x=lerp(x0,x1,t);F.box(x-.025,0,z0-.015,x+.025,h,z1+.015,1);}else{const z=lerp(z0,z1,t);F.box(x0-.015,0,z-.025,x1+.015,h,z+.025,1);}}
      if(T.snow)GB('snow').box(x0,h,z0,x1,h+.05,z1,3);
      return;
    }
    // terraces: stone retaining walls with a wooden deck and red railings; steps: dressed stone
    if(b.mat==='PLAT'){GB('platS').box(x0,0,z0,x1,h-.08,z1,2.4,off());GB('deck').box(x0-.04,h-.08,z0-.04,x1+.04,h,z1+.04,1.2,off());
      const P=GB('rail');const post=(x,z)=>P.box(x-.06,h,z-.06,x+.06,h+.9,z+.06,1);const hasStair=(x,z)=>BOXES.some(o=>o.mat==='STEP'&&x>o.x0-.6&&x<o.x1+.6&&z>o.z0-.6&&z<o.z1+.6);
      const edge=(ax,az,bx,bz)=>{const L=Math.hypot(bx-ax,bz-az),n=Math.max(1,Math.round(L/1.5));for(let k=0;k<=n;k++){const x=lerp(ax,bx,k/n),z=lerp(az,bz,k/n);if(!hasStair(x,z))post(x,z);}
        for(let k=0;k<n;k++){const xa=lerp(ax,bx,k/n),za=lerp(az,bz,k/n),xb=lerp(ax,bx,(k+1)/n),zb=lerp(az,bz,(k+1)/n);if(hasStair((xa+xb)/2,(za+zb)/2))continue;P.box(Math.min(xa,xb)-.04,h+.82,Math.min(za,zb)-.04,Math.max(xa,xb)+.04,h+.92,Math.max(za,zb)+.04,1);}};
      const inner=(x,z)=>!BOXES.some(o=>o!==b&&o.static&&o.h>=4&&x>o.x0-.3&&x<o.x1+.3&&z>o.z0-.3&&z<o.z1+.3);
      [[x0,z0,x1,z0],[x1,z0,x1,z1],[x1,z1,x0,z1],[x0,z1,x0,z0]].forEach(([a,c,d2,e2])=>{if(inner((a+d2)/2,(c+e2)/2)&&Math.abs(Math.abs((a+d2)/2)-MW)>1.2&&Math.abs(Math.abs((c+e2)/2)-MDp)>1.2)edge(a,c,d2,e2);});
      return;}
    if(b.mat==='STEP'){GB('step').box(x0,0,z0,x1,h,z1,1.6,off());GB('stepE').box(x0-.01,h-.05,z0-.01,x1+.01,h,z1+.01,1);return;}
    // walls & buildings
    const key=b.mat==='W2'?'W2':'W';
    GB(key).box(x0,0,z0,x1,h,z1,tile(key),off());
    if(h>=1.9){
      GB('cap').box(x0-.06,h,z0-.06,x1+.06,h+.14,z1+.06,tile('cap'));
      GB('skirt').box(x0-.03,0,z0-.03,x1+.03,.32,z1+.03,tile('skirt'),{skip:['py']});
      if(T.snow)GB('snow').box(x0-.06,h+.14,z0-.06,x1+.06,h+.22,z1+.06,3);
    }else{GB('cap').box(x0-.04,h,z0-.04,x1+.04,h+.08,z1+.04,tile('cap'));}
    if(T.maple&&h>=4.4){ // hanok tiled roof along the wall top: a ridge and two eaves that overhang both sides
      const sx=b.w>=b.d,L=sx?b.w:b.d,o=.55;const R2=GB('roof'),RG=GB('ridge');
      if(sx){R2.box(x0-.3,h+.14,z0-o,x1+.3,h+.34,b.cz,1.6);R2.box(x0-.3,h+.14,b.cz,x1+.3,h+.34,z1+o,1.6);RG.box(x0-.35,h+.3,b.cz-.14,x1+.35,h+.5,b.cz+.14,1.2);}
      else{R2.box(x0-o,h+.14,z0-.3,b.cx,h+.34,z1+.3,1.6);R2.box(b.cx,h+.14,z0-.3,x1+o,h+.34,z1+.3,1.6);RG.box(b.cx-.14,h+.3,z0-.35,b.cx+.14,h+.5,z1+.35,1.2);}}
    if(b.trim){const g=T.trimGlow?'trimG':'trimP';GB(g).box(x0-.025,1.0,z0-.025,x1+.025,1.12,z1+.025,1);
      if(T.trim2&&h>=4)GB('trimG2').box(x0-.025,h-.45,z0-.025,x1+.025,h-.4,z1+.025,1);}
  });
  // materials for builders
  const extra={platS:()=>surf('stone',0xcdbfa8,{rough:.9}),deck:()=>surf('planks',0xb07446,{rough:.75}),rail:()=>surf(null,0xb8301c,{rough:.55}),step:()=>surf('stone',0xd9ccb6,{rough:.85}),stepE:()=>surf('concrete',0x9a8c7a),roof:()=>surf('darkrock',0x4a4a52,{rough:.8}),ridge:()=>surf(null,0x2a2a30,{rough:.7}),
    frame:()=>surf(T.frame[0],T.frame[1]),frame2:()=>surf('rust',0x3a3c40,{metal:.6,rough:.5}),snow:()=>surf(null,0xf4f8fb,{rough:.9}),
    trimP:()=>surf(null,T.trim,{rough:.6}),trimG:()=>new THREE.MeshBasicMaterial({color:T.trim}),trimG2:()=>new THREE.MeshBasicMaterial({color:T.trim2||T.trim})};
  for(const k in builders){const mat=mats[k]||(extra[k]?extra[k]():M(k));const m=builders[k].mesh(mat);if(m){if(k.startsWith('trimG'))m.castShadow=false;mapGroup.add(m);}}
  // floor
  if(!tmp){
  const fl=T.floor;const floorMat=surf(fl[0],fl[1],fl[3]);
  const FW=MW*2,FD=MDp*2;const fg=new THREE.PlaneGeometry(FW,FD,1,1);const uv=fg.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*FW/fl[2],uv.getY(i)*FD/fl[2]);
  const floor=new THREE.Mesh(fg,floorMat);floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;mapGroup.add(floor);
  // paved stone paths along the lanes (maple)
  if(T.maple){const pm=surf('stone',0xe6d8c2,{rough:.85});const pv=(x0,z0,x1,z1)=>{const w=x1-x0,d=z1-z0;const g=new THREE.PlaneGeometry(w,d);const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*w/2.2,u.getY(i)*d/2.2);const m=new THREE.Mesh(g,pm);m.rotation.x=-Math.PI/2;m.position.set((x0+x1)/2,.004,(z0+z1)/2);m.receiveShadow=true;mapGroup.add(m);};
    pv(-3,-8,3,30);pv(-44,-7,-40,30);pv(40,-7,44,30);pv(-24,-7,-20,22);pv(20,-7,24,22);pv(-44,24,44,28);pv(-40,-7.6,-35,-5);pv(35,-7.6,40,-5);}
  }
  // site slabs + decals
  const slabMat=surf(T.slab[0],T.slab[1],T.slab[3]);
  (MD.sites||[]).forEach(s=>{
    const w=s.x1-s.x0,d=s.z1-s.z0;const g=new THREE.PlaneGeometry(w,d);const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*w/T.slab[2],u.getY(i)*d/T.slab[2]);
    if(!tmp){const m=new THREE.Mesh(g,slabMat);m.rotation.x=-Math.PI/2;m.position.set((s.x0+s.x1)/2,.006,(s.z0+s.z1)/2);m.receiveShadow=true;mapGroup.add(m);}
    const c=document.createElement('canvas');c.width=c.height=256;const cg=c.getContext('2d');
    cg.strokeStyle='rgba(255,181,71,.85)';cg.lineWidth=9;cg.beginPath();cg.arc(128,128,112,0,Math.PI*2);cg.stroke();cg.setLineDash([18,14]);cg.lineWidth=4;cg.beginPath();cg.arc(128,128,96,0,Math.PI*2);cg.stroke();
    cg.fillStyle='rgba(255,181,71,.9)';cg.font='bold 150px "Chakra Petch", sans-serif';cg.textAlign='center';cg.textBaseline='middle';cg.fillText(s.n,128,138);
    const tx=new THREE.CanvasTexture(c);tx.encoding=THREE.sRGBEncoding;
    const dm=new THREE.Mesh(new THREE.PlaneGeometry(7,7),new THREE.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));
    dm.rotation.x=-Math.PI/2;dm.position.set(s.dx,tmp?.022:.012,s.dz);mapGroup.add(dm);
    // painted site letter on a nearby wall-high sign
    const sc=document.createElement('canvas');sc.width=128;sc.height=128;const sg=sc.getContext('2d');sg.fillStyle='#ffb547';sg.fillRect(0,0,128,128);sg.fillStyle='#15171b';sg.font='bold 96px "Chakra Petch",sans-serif';sg.textAlign='center';sg.textBaseline='middle';sg.fillText(s.n,64,70);
    const st=new THREE.CanvasTexture(sc);st.encoding=THREE.sRGBEncoding;const sign=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshStandardMaterial({map:st,roughness:.6}));
    sign.position.set(s.ent[0],3.2,s.ent[1]+(s.ent[1]<s.dz?-.1:.1));sign.userData.sign=true;mapGroup.add(sign);sign.lookAt(s.ent[0],3.2,s.ent[1]+5);
  });
  // spawn barriers (glowing curtains during buy phase)
  const bar=new THREE.MeshBasicMaterial({color:0x62d3db,transparent:true,opacity:.22,depthWrite:false,side:THREE.DoubleSide});
  (()=>{const br=MD.bar||[15.6,-17.2];return [[br[0]-.4],[br[1]+.4]];})().forEach(([z])=>{const p=new THREE.Mesh(new THREE.PlaneGeometry(MW*2-3,3),bar);p.position.set(0,1.5,z);p.userData.barrier=true;mapGroup.add(p);});
  mapGroup.userData.barriers=mapGroup.children.filter(o=>o.userData.barrier);
  if(id!=='range'&&!MD.noPick){ // spawn floor marks
    [[(MD.atk||ATK_SPAWNS)[0][1]-.6,1],[(MD.def||DEF_SPAWNS)[0][1]+.2,-1]].forEach(([z,s])=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(16,4),new THREE.MeshBasicMaterial({color:s>0?0xff4f7b:0x4fa8ff,transparent:true,opacity:.12,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(0,tmp?.021:.01,z);mapGroup.add(m);});
  }
  if(!tmp)buildOutside(T,R);
  try{buildGimVisual(MD,T,R);}catch(e){console.warn('gim vis',e);}
  // neon/point lights (few, they cost)
  if(T.lights&&!gfxLow)T.lights.forEach(([x,y,z,c])=>{const l=new THREE.PointLight(c,2.2,16,2);l.position.set(x,y,z);scene.add(l);mapLights.push(l);if(tmp)return;
    const bulb=new THREE.Mesh(new THREE.SphereGeometry(.08,8,6),new THREE.MeshBasicMaterial({color:c}));bulb.position.set(x,y,z);mapGroup.add(bulb);});
  applyShadowSettings();
}
function buildOutside(T,R){
  const g=new THREE.Group();mapGroup.add(g);
  if(T.outside==='dunes'){
    const m=surf('sand',0xe0c9a4);
    for(let i=0;i<22;i++){const a=i/22*Math.PI*2+R()*.2;const r=Math.max(50,MW+20)+R()*30;const d=new THREE.Mesh(new THREE.SphereGeometry(1,24,12,0,Math.PI*2,0,Math.PI/2),m);
      d.scale.set(14+R()*16,4+R()*7,10+R()*12);d.position.set(Math.cos(a)*r,-.5,Math.sin(a)*r*.85);d.rotation.y=R()*3;g.add(d);}
    const rock=surf('rock',0xc28b62);for(let i=0;i<7;i++){const a=R()*Math.PI*2,r=Math.max(85,MW+50)+R()*25;const c=new THREE.Mesh(new THREE.CylinderGeometry(6+R()*8,9+R()*9,14+R()*16,9),rock);c.position.set(Math.cos(a)*r,6,Math.sin(a)*r);g.add(c);}
  }else if(T.outside==='port'){
    const cm=(c)=>surf('corrugated',c,{metal:.35,rough:.6});const cols=T.containers;
    for(let i=0;i<26;i++){const side=i%4;let x,z;if(side===0){x=-28+R()*56;z=-30-R()*12;}else if(side===1){x=-28+R()*56;z=30+R()*12;}else if(side===2){x=-38-R()*12;z=-20+R()*40;}else{x=38+R()*12;z=-20+R()*40;}
      const stack=1+Math.floor(R()*3);for(let k=0;k<stack;k++){const b=new THREE.Mesh(new THREE.BoxGeometry(6,2.6,2.4),cm(cols[Math.floor(R()*cols.length)]));b.position.set(x,1.3+k*2.6,z);b.rotation.y=side<2?0:Math.PI/2;g.add(b);}}
    const steel=surf('rust',0xd9653b,{metal:.5,rough:.5});
    [[-20,-42],[18,-44],[44,10]].forEach(([x,z])=>{const tw=new THREE.Group();[[-2,-2],[2,-2],[-2,2],[2,2]].forEach(([a,b])=>{const l=new THREE.Mesh(new THREE.BoxGeometry(.5,24,.5),steel);l.position.set(a,12,b);tw.add(l);});
      const arm=new THREE.Mesh(new THREE.BoxGeometry(2,1.6,30),steel);arm.position.set(0,24,6);tw.add(arm);tw.position.set(x,0,z);g.add(tw);});
    const sea=new THREE.Mesh(new THREE.PlaneGeometry(400,400),new THREE.MeshStandardMaterial({color:0x5f7f96,roughness:.25,metalness:.1}));sea.rotation.x=-Math.PI/2;sea.position.y=-.4;g.add(sea);
  }else if(T.outside==='hills'){ // autumn mountains around the temple
    const cols=[0x6d3a26,0x8a4a22,0x5a5a2a,0x7a2e1e,0x4a3a2a];
    for(let i=0;i<26;i++){const a=i/26*Math.PI*2+R()*.15;const r=Math.max(70,MW+28)+R()*40;const h=18+R()*34;
      const m=new THREE.Mesh(new THREE.ConeGeometry(16+R()*18,h,7),surf(null,cols[i%cols.length],{rough:1}));m.position.set(Math.cos(a)*r,h/2-2,Math.sin(a)*r*.85);m.rotation.y=R()*3;g.add(m);}
    const pag=surf('wood',0x6a2a1a);for(const [x,z] of [[-70,-55],[66,-60]]){for(let k=0;k<4;k++){const s=6-k*1.2;const b=new THREE.Mesh(new THREE.BoxGeometry(s,2.6,s),surf('plaster',0xf0e6d8));b.position.set(x,1.3+k*3.2,z);g.add(b);
      const roof=new THREE.Mesh(new THREE.ConeGeometry(s*.95,1.2,4),pag);roof.position.set(x,3.2+k*3.2,z);roof.rotation.y=Math.PI/4;g.add(roof);}}
  }else if(T.outside==='city'){
    for(let i=0;i<34;i++){const a=i/34*Math.PI*2;const r=48+R()*30;const w=6+R()*9,h=14+R()*40,d=6+R()*9;
      const wt=windowTex(i*17+3,.35);wt.repeat.set(Math.max(1,w/5),Math.max(1,h/10));
      const m=new THREE.MeshStandardMaterial({color:0x22263a,roughness:.7,emissive:0xffffff,emissiveMap:wt,emissiveIntensity:.9,map:wt});
      const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);b.position.set(Math.cos(a)*r,h/2,Math.sin(a)*r*.8);g.add(b);
      if(R()<.4){const s=new THREE.Mesh(new THREE.PlaneGeometry(w*.8,2),new THREE.MeshBasicMaterial({color:R()<.5?0x00e5d1:0xff4fd8}));s.position.set(b.position.x,h*.6,b.position.z);s.lookAt(0,h*.6,0);g.add(s);}}
  }
  g.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false;}});
}
/* ---------- map gimmicks: teleporters, breakable walls, buttons and the doors they shut ---------- */
function buildGimVisual(MD,T,R){
  const G=MD.gim;const U=mapGroup.userData.gim={brk:[],door:[],btn:[],tp:[]},bnk=!!T.bunker&&typeof BUNKER!=='undefined';
  if(T.maple&&typeof TEMPLE==='undefined')buildMaple(T,R);
  if(!G)return;
  // breakable walls: cracked plaster panels with timber bracing (they show cracks as they take damage)
  for(const b of BOXES){if(b.brk==null)continue;const g=new THREE.Group();const m=new THREE.Mesh(new THREE.BoxGeometry(b.w,b.h,b.d),bnk?BUNKER.brkMat():surf('rubble',0xe8d2b8,{rough:.95}));m.position.y=b.h/2;m.castShadow=m.receiveShadow=true;g.add(m);
    const wood=bnk?surf('rust',0x59636c,{metal:.5,rough:.5}):surf('wood',0x5a3420);const sx=b.w>b.d;[[-.35],[.35]].forEach(([o])=>{const p=new THREE.Mesh(new THREE.BoxGeometry(sx?.18:b.w+.06,b.h,sx?b.d+.06:.18),wood);p.position.set(sx?o*b.w:0,b.h/2,sx?0:o*b.d);g.add(p);});
    const x=new THREE.Mesh(new THREE.BoxGeometry(sx?b.w*1.05:b.w+.08,.16,sx?b.d+.08:b.d*1.05),wood);x.position.y=b.h*.5;x.rotation[sx?'z':'x']=.55;g.add(x);
    const cv=document.createElement('canvas');cv.width=cv.height=128;const ct=new THREE.CanvasTexture(cv);const cm=new THREE.MeshBasicMaterial({map:ct,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3});
    const crk=new THREE.Mesh(new THREE.BoxGeometry(b.w+.02,b.h+.02,b.d+.02),cm);crk.position.y=b.h/2;g.add(crk);
    const lab=signTex('부서지는 벽','#ffd27a');const sg=new THREE.Mesh(new THREE.PlaneGeometry(1.2,.3),new THREE.MeshBasicMaterial({map:lab,transparent:true}));sg.position.set(0,b.h+.3,0);g.add(sg);
    g.position.set(b.cx,0,b.cz);mapGroup.add(g);U.brk.push({b,g,cv,ct,sg,last:-1});}
  // doors: lacquered iron gates that drop down from the lintel
  for(const b of BOXES){if(b.door==null)continue;const g=new THREE.Group();const gate=new THREE.Group();
    const tmp=bnk||T.maple&&typeof TEMPLE!=='undefined';if(bnk)gate.add(BUNKER.gate(b));else{const p=new THREE.Mesh(new THREE.BoxGeometry(b.w,b.h,b.d*.6),tmp?TEMPLE.gateMat():surf('rust',0x8a3a24,{metal:.45,rough:.5}));p.position.y=-b.h/2;gate.add(p);}
    const sx=b.w>b.d,n=Math.max(2,Math.round((sx?b.w:b.d)/.8));if(!tmp)for(let i=0;i<n;i++){const r=new THREE.Mesh(new THREE.BoxGeometry(sx?.08:b.w+.04,b.h,sx?b.d*.8:.08),surf(null,0x2a1a12,{metal:.6,rough:.4}));const t=(i+.5)/n-.5;r.position.set(sx?t*b.w:0,-b.h/2,sx?0:t*b.d);gate.add(r);}
    gate.position.y=b.h;g.add(gate);
    const lin=new THREE.Mesh(new THREE.BoxGeometry(sx?b.w+.4:b.w+.3,.5,sx?b.d+.3:b.d+.4),bnk?BUNKER.M.steel:surf('wood',0x5e2a18));lin.position.y=b.h+.25;if(!bnk)g.add(lin);
    const lamp=new THREE.Mesh(new THREE.SphereGeometry(.12,10,8),new THREE.MeshBasicMaterial({color:0x50ff80}));lamp.position.set(0,b.h+.6,0);g.add(lamp);
    g.position.set(b.cx,0,b.cz);mapGroup.add(g);U.door.push({b,g,gate,lamp,clip:null});}
  // buttons on the walls (shoot them)
  (G.btn||[]).forEach(q=>{const g=new THREE.Group();const plate=new THREE.Mesh(new THREE.BoxGeometry(.6,.6,.08),surf('rust',0x3a2a20,{metal:.5,rough:.5}));g.add(plate);
    const knob=new THREE.Mesh(new THREE.CylinderGeometry(.18,.2,.12,16),new THREE.MeshStandardMaterial({color:0xffd23a,emissive:0xffb000,emissiveIntensity:1.2}));knob.rotation.x=Math.PI/2;knob.position.z=.08;g.add(knob);
    const lab=signTex('문 버튼 · 쏘기','#ffd23a');const sg=new THREE.Mesh(new THREE.PlaneGeometry(.9,.22),new THREE.MeshBasicMaterial({map:lab,transparent:true}));sg.position.y=.48;g.add(sg);
    const wb=BOXES.find(b=>b.static&&q[0]>=b.x0-.1&&q[0]<=b.x1+.1&&q[1]>=b.z0-.6&&q[1]<=b.z1+.6);const face=wb?(q[1]>wb.cz?1:-1):1;
    g.position.set(q[0],q[2],q[1]);g.rotation.y=face>0?0:Math.PI;mapGroup.add(g);U.btn.push({q,g,knob});});
  // teleporters: glowing gate rings, one way; the exit is marked faintly
  (G.tp||[]).forEach(t=>{const g=new THREE.Group();const ringM=new THREE.MeshBasicMaterial({color:0xb07aff,transparent:true,opacity:.9,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
    const disc=new THREE.Mesh(new THREE.RingGeometry(.55,1.0,40),ringM);disc.rotation.x=-Math.PI/2;disc.position.y=.03;g.add(disc);
    const core=new THREE.Mesh(new THREE.CircleGeometry(.55,32),new THREE.MeshBasicMaterial({color:0x6a3aff,transparent:true,opacity:.5,blending:THREE.AdditiveBlending,depthWrite:false}));core.rotation.x=-Math.PI/2;core.position.y=.025;g.add(core);
    const col=new THREE.Mesh(new THREE.CylinderGeometry(.95,.95,3.2,32,1,true),new THREE.MeshBasicMaterial({color:0x9a6aff,transparent:true,opacity:.22,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));col.position.y=1.6;g.add(col);
    const arch=new THREE.Mesh(new THREE.TorusGeometry(1.25,.12,8,32,Math.PI),surf('wood',0x8a2a1a));arch.position.y=.05;arch.rotation.y=t[4]||0;g.add(arch);
    const lab=signTex('순간이동 →','#c9a8ff');const sg=new THREE.Mesh(new THREE.PlaneGeometry(1.4,.34),new THREE.MeshBasicMaterial({map:lab,transparent:true,side:THREE.DoubleSide}));sg.position.y=3.5;g.add(sg);
    g.position.set(t[0],0,t[1]);mapGroup.add(g);
    const ex=new THREE.Mesh(new THREE.RingGeometry(.6,.85,32),new THREE.MeshBasicMaterial({color:0xb07aff,transparent:true,opacity:.35,depthWrite:false,side:THREE.DoubleSide}));ex.rotation.x=-Math.PI/2;ex.position.set(t[2],.03,t[3]);mapGroup.add(ex);
    U.tp.push({t,g,disc,col,core});});
}
function signTex(text,col){const c=document.createElement('canvas');c.width=256;c.height=64;const x=c.getContext('2d');x.fillStyle='rgba(20,12,8,.7)';x.fillRect(0,0,256,64);x.fillStyle=col;x.font='bold 30px "Chakra Petch",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(text,128,34);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t;}
// maple trees, stone lanterns and falling leaves (decor only, nothing collides)
function buildMaple(T,R){
  const trunkM=surf('wood',0x4a2a18),leafCols=[0xd2401e,0xe8682a,0xf2a43a,0xb82a1a,0xe0502a];
  const leafM=leafCols.map(c=>new THREE.MeshStandardMaterial({color:c,roughness:.85}));
  const spots=[[-50,-36],[-50,36],[50,-36],[50,36],[-26,30],[26,30],[-50,20],[50,20],[-6,-37],[6,-37],[-50,-14],[50,-14],[-18,22],[18,22]];
  spots.forEach(([x,z],i)=>{if(BOXES.some(b=>x+1>b.x0&&x-1<b.x1&&z+1>b.z0&&z-1<b.z1&&b.h<7))return;const g=new THREE.Group();const h=3+R()*1.6;
    const tr=new THREE.Mesh(new THREE.CylinderGeometry(.14,.24,h,7),trunkM);tr.position.y=h/2;tr.castShadow=true;g.add(tr);
    for(let k=0;k<7;k++){const s=new THREE.Mesh(new THREE.IcosahedronGeometry(.9+R()*.7,0),leafM[(i+k)%leafM.length]);s.position.set((R()-.5)*2.2,h+(R()-.2)*1.4,(R()-.5)*2.2);s.castShadow=true;g.add(s);}
    g.position.set(x,0,z);g.rotation.y=R()*6;mapGroup.add(g);});
  // red torii-style gate over the middle lane
  const red=surf(null,0xc8321e,{rough:.6}),blk=surf(null,0x1a1210,{rough:.6});
  [[0,10]].forEach(([x,z])=>{[-3.4,3.4].forEach(o=>{const p=new THREE.Mesh(new THREE.CylinderGeometry(.22,.26,5.2,12),red);p.position.set(x+o,2.6,z);mapGroup.add(p);});
    const top=new THREE.Mesh(new THREE.BoxGeometry(8.6,.35,.5),blk);top.position.set(x,5.3,z);mapGroup.add(top);const mid=new THREE.Mesh(new THREE.BoxGeometry(7.6,.28,.36),red);mid.position.set(x,4.6,z);mapGroup.add(mid);});
  // falling leaves
  const N=gfxLow?120:320,geo=new THREE.BufferGeometry(),pos=new Float32Array(N*3),col=new Float32Array(N*3);
  for(let i=0;i<N;i++){pos[i*3]=(R()-.5)*MW*2;pos[i*3+1]=R()*9;pos[i*3+2]=(R()-.5)*MDp*2;const c=new THREE.Color(leafCols[i%leafCols.length]);col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b;}
  geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('color',new THREE.BufferAttribute(col,3));
  const pts=new THREE.Points(geo,new THREE.PointsMaterial({size:.16,vertexColors:true,transparent:true,opacity:.9,depthWrite:false}));pts.frustumCulled=false;mapGroup.add(pts);mapGroup.userData.leaves=pts;
}
function gimVisUpdate(dt){if(!mapGroup)return;const t=performance.now()/1000;if(mapGroup.userData.tick)mapGroup.userData.tick(dt);
  const L=mapGroup.userData.leaves;if(L){const p=L.geometry.attributes.position;for(let i=0;i<p.count;i++){let y=p.getY(i)-dt*(.5+(i%7)*.08);let x=p.getX(i)+Math.sin(t*1.3+i)*dt*.5+dt*.3;if(y<0){y=9;x=(Math.random()-.5)*MW*2;p.setZ(i,(Math.random()-.5)*MDp*2);}if(x>MW)x=-MW;p.setXY(i,x,y);}p.needsUpdate=true;}
  const U=mapGroup.userData.gim;if(!U)return;
  U.brk.forEach(o=>{const on=o.b.y1>0;o.g.visible=on;if(on){const k=1-o.b.hp/o.b.hp0;const s=Math.round(k*6);if(s!==o.last){o.last=s;const x=o.cv.getContext('2d');x.clearRect(0,0,128,128);x.strokeStyle='rgba(30,18,10,.85)';x.lineWidth=2.5;
    for(let n=0;n<s*3;n++){let px=64+Math.sin(n*12.9)*30,py=64+Math.cos(n*7.3)*30;x.beginPath();x.moveTo(px,py);for(let k2=0;k2<4;k2++){px+=Math.sin(n*3.1+k2*2.3)*18;py+=Math.cos(n*5.7+k2*1.7)*18;x.lineTo(px,py);}x.stroke();}o.ct.needsUpdate=true;}
    o.sg.lookAt(camera.position.x,o.sg.getWorldPosition(_gv).y,camera.position.z);}});
  U.door.forEach(o=>{const k=o.b.dk;o.gate.scale.y=Math.max(.001,k);o.gate.visible=k>.01;o.lamp.material.color.setHex(o.b.closed?0xff3a2a:0x50ff80);});
  U.btn.forEach(o=>{const d=BOXES.find(b=>b.door===o.q[3]);const c=d&&d.closed;o.knob.material.color.setHex(c?0xff4a2a:0xffd23a);o.knob.material.emissive.setHex(c?0xff2000:0xffb000);o.knob.material.emissiveIntensity=1+.5*Math.sin(t*5);});
  U.tp.forEach(o=>{o.disc.rotation.z=t*1.6;o.col.material.opacity=.16+.1*Math.sin(t*3+o.t[0]);o.core.material.opacity=.35+.2*Math.sin(t*4);});
}
const _gv=new THREE.Vector3();
function gimCrack(b){}
function gimFx(kind,x,y,z,b){if(typeof scene==='undefined')return;const me=typeof M!=='undefined'&&M&&M.me;const s=me?spatial(listener(),x,z,50):{vol:1,pan:0};
  if(kind==='tp'){ring(x,.1,z,0xb07aff,2.2,.5);for(let i=0;i<24;i++)particle(PG.box,i%2?0xb07aff:0xffffff,.05,{x,y:.3,z},[(Math.random()-.5)*2,2+Math.random()*4,(Math.random()-.5)*2],{g:-1,add:true,life:.6});whoosh(400,2400,.3*s.vol+.02,s.pan);tone(880,.2,.06*s.vol,'sine',1760,s.pan);}
  else if(kind==='brk'){for(let i=0;i<40;i++)particle(PG.box,i%3?0xd8c2a6:0x5a3420,.08+Math.random()*.12,{x:x+(Math.random()-.5)*b.w,y:.5+Math.random()*b.h,z:z+(Math.random()-.5)*b.d},[(Math.random()-.5)*7,Math.random()*5,(Math.random()-.5)*7],{g:12,life:1.2});
    burst({x,y:1.5,z},0xc8b49a,3,.6);tone(70,.6,.18*s.vol+.03,'sawtooth',40,s.pan);tone(140,.3,.1*s.vol,'square',60,s.pan);if(me)toast('벽이 부서졌어요');}
  else if(kind==='slam'){const sx=b.w>=b.d,L=sx?b.w:b.d;
    for(let i=0;i<22;i++){const u=(Math.random()-.5)*L;const px=sx?x+u:x+(Math.random()-.5)*1.6,pz=sx?z+(Math.random()-.5)*1.6:z+u;fxP(Math.random()<.5?'smoke2':'smoke3',0xb8a68c,false,{x:px,y:.25,z:pz},[(Math.random()-.5)*2.4,.6+Math.random()*1.2,(Math.random()-.5)*2.4],.4,2.2,1.4+Math.random()*.8,.75,{spin:2});}
    for(let i=0;i<26;i++){const u=(Math.random()-.5)*L;particle(PG.box,i%2?0x8a7a66:0x5a4a3a,.05+Math.random()*.07,{x:sx?x+u:x,y:.1,z:sx?z:z+u},[(Math.random()-.5)*6,2+Math.random()*4,(Math.random()-.5)*6],{g:14,life:.9});}
    tone(48,.9,.28*s.vol+.04,'sawtooth',28,s.pan);tone(90,.4,.18*s.vol+.03,'square',40,s.pan);tone(160,.15,.12*s.vol,'triangle',70,s.pan);
    if(me){const dd=Math.hypot(me.x-x,me.z-z);if(dd<14){}}}
  else if(kind==='btn'){tone(1200,.08,.08*s.vol+.02,'square',800,s.pan);setTimeout(()=>tone(b&&b.closed?300:500,.5,.1*s.vol+.02,'sawtooth',b&&b.closed?120:900,s.pan),100);if(me&&Math.hypot(me.x-x,me.z-z)<40)toast(b&&b.closed?'문이 닫혀요':'문이 열려요');}}
function applyShadowSettings(){
  const q=gfxQual();
  renderer.shadowMap.enabled=q!=='low';
  sun.castShadow=q!=='low';
  const sc=sun.shadow.camera;sc.left=-MW-4;sc.right=MW+4;sc.top=MDp+4;sc.bottom=-MDp-4;sc.near=1;sc.far=180;
  if(visMapId==='maple'||visMapId==='bunker'){const d=sun.position.clone().normalize(),r=new THREE.Vector3(0,1,0).cross(d).normalize(),u=d.clone().cross(r);sun.position.copy(d).multiplyScalar(110);let a=0,b=-1e9,c=1e9;for(const x of[-1,1])for(const z of[-1,1])for(const y of[0,9]){const p=new THREE.Vector3(x*(MW+1),y,z*(MDp+1));a=Math.max(a,Math.abs(p.dot(r)));b=Math.max(b,p.dot(u));c=Math.min(c,p.dot(u));}sc.left=-a;sc.right=a;sc.top=b;sc.bottom=c;sc.near=20;sc.far=230;}
  sc.updateProjectionMatrix();
  sun.shadow.mapSize.set(q==='high'?2048:1536,q==='high'?2048:1536);sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;
  if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null;}
  renderer.shadowMap.autoUpdate=q==='high';renderer.shadowMap.needsUpdate=true;
}
function showBarriers(on){if(mapGroup&&mapGroup.userData.barriers)mapGroup.userData.barriers.forEach(b=>b.visible=on);}
