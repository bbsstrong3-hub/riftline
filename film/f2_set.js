/* PART 2 SET: the underground base, the game's own map dressed for the camera (fine models, big textures, finer light), plus one light rule for everything in it */
'use strict';
(function(){
const TH=THREE,D=Math.PI/180;
/* ---------- one light rule ----------
   floor light picture (LM) gives the soft light of the lamps; F.sun is the key from above and throws the shadows; two free lights (rim, fill) touch only the actors */
const B=F.base={lm:{value:null},ls:{value:new TH.Vector2(1/112,1/84)},k:{value:1},tint:{value:v3(1,1,1)},off:{value:new TH.Vector2(0,0)},
  rD:{value:v3(0,.5,-1)},rC:{value:v3(0,0,0)},fD:{value:v3(0,.5,1)},fC:{value:v3(0,0,0)},shK:{value:.55},env:{value:1},up:{value:1},t:{value:0}};
const C=TH.ShaderChunk;
// remember how much of the key light reaches this pixel
C.lights_fragment_begin=C.lights_fragment_begin.replace(/directLight\.color \*= all\( bvec2\( directLight\.visible, receiveShadow \) \) \? (getShadow\( directionalShadowMap[^;]*?) : 1\.0;/,'if(receiveShadow)gSh=min(gSh,$1);directLight.color*=receiveShadow?gSh:1.;');if(!/gSh/.test(C.lights_fragment_begin))console.error('그림자 줄을 못 찾음');
C.cube_uv_reflection_fragment='float gSh=1.;\n'+C.cube_uv_reflection_fragment;
const HEAD='varying vec3 vWp2,vWn2;uniform sampler2D fLM;uniform vec2 fLs,fOf;uniform float fK,fShK,fEnv,fUp;uniform vec3 fTint,rD,rC,fD,fC;\n';
const VERT='#include <project_vertex>\n{vec4 q=vec4(transformed,1.);vec3 nn=objectNormal;\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;nn=mat3(instanceMatrix)*nn;\n#endif\nvWp2=(modelMatrix*q).xyz;vWn2=mat3(modelMatrix)*nn;}';
// actors and props: light picks from the floor below them, stronger from above
const ACT=`#include <aomap_fragment>
 {vec3 lm=texture2D(fLM,(vWp2.xz+fOf)*fLs+.5).rgb;lm*=lm*4.*fK*fTint;float lu=dot(lm,vec3(.3,.5,.2));vec3 pn=inverseTransformDirection(normal,viewMatrix);float u=.5+.5*pn.y;float s=mix(1.,gSh,fShK*.6);
  reflectedLight.indirectDiffuse=diffuseColor.rgb*(1.-metalnessFactor)*lm*mix(.34,1.12,u)*s*fUp;reflectedLight.indirectSpecular*=min(2.2,.10+lu*2.4)*mix(vec3(1.),lm/max(lu,.02),.5)*fEnv;
  IncidentLight x;x.visible=true;x.color=rC;x.direction=normalize((viewMatrix*vec4(rD,0.)).xyz);RE_Direct(x,geometry,material,reflectedLight);x.color=fC;x.direction=normalize((viewMatrix*vec4(fD,0.)).xyz);RE_Direct(x,geometry,material,reflectedLight);}`;
const chain=(m,f,key)=>{const a=m.onBeforeCompile,ck=m.customProgramCacheKey?m.customProgramCacheKey.bind(m):null,k0=ck?ck():'';m.onBeforeCompile=function(s,r){if(a)a.call(this,s,r);f(s);};m.customProgramCacheKey=()=>k0+key+(a?a.toString().length:0);m.needsUpdate=true;return m;};
F.baseLit=m=>{if(!m||m.userData._bl||!m.isMeshStandardMaterial)return m;m.userData._bl=1;return chain(m,s=>{Object.assign(s.uniforms,{fLM:B.lm,fLs:B.ls,fOf:B.off,fK:B.k,fTint:B.tint,rD:B.rD,rC:B.rC,fD:B.fD,fC:B.fC,fShK:B.shK,fEnv:B.env,fUp:B.up});s.vertexShader='varying vec3 vWp2,vWn2;\n'+s.vertexShader.replace('#include <project_vertex>',VERT);s.fragmentShader=HEAD+s.fragmentShader.replace('#include <aomap_fragment>',ACT);},'|act');};
F.litAll=o=>{o.traverse(x=>{if(!x.isMesh)return;(Array.isArray(x.material)?x.material:[x.material]).forEach(F.baseLit);});return o;};
// the walls and machines of the map already know the light picture: give it the finer one, tint, and real shadows of the actors
const wall=m=>{if(m.userData._bw||!m.isMeshStandardMaterial)return m;m.userData._bw=1;return chain(m,s=>{Object.assign(s.uniforms,{fTint:B.tint,fShK:B.shK,fEnv:B.env,uLM:B.lm,uLK:B.k});s.fragmentShader='uniform vec3 fTint;uniform float fShK,fEnv;\n'+s.fragmentShader.replace('lm*=lm*4.*uLK;','lm*=lm*4.*uLK*fTint*mix(1.,gSh,fShK);').replace('reflectedLight.directDiffuse*=min(.55,lu*1.0);','reflectedLight.directDiffuse*=min(1.15,lu*2.2);').replace('reflectedLight.indirectSpecular*=min(1.7,.22+lu*1.5)','reflectedLight.indirectSpecular*=fEnv*min(1.9,.10+lu*2.)').replace('reflectedLight.directSpecular*=min(.8,lu*1.4);','reflectedLight.directSpecular*=min(1.2,lu*2.2);');},'|wall');};
/* ---------- pictures and models ---------- */
const img=(p)=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(new Error(p));i.src=p;});
async function half(p,w,h){const b=new Uint16Array(await (await fetch(p)).arrayBuffer()),t=new TH.DataTexture(b,w,h,TH.RGBAFormat,TH.HalfFloatType);t.internalFormat='RGBA16F';t.magFilter=t.minFilter=TH.LinearFilter;t.encoding=TH.LinearEncoding;t.needsUpdate=true;return t;}F.half=half;
const fine=async n=>{const j=await (await fetch('/base/'+n+'.json')).json(),b=await (await fetch('/base/'+n+'.bin')).arrayBuffer(),v=j.nv,g=new TH.BufferGeometry();g.setAttribute('position',new TH.BufferAttribute(new Float32Array(b,0,v*3),3));g.setAttribute('normal',new TH.BufferAttribute(new Float32Array(b,v*12,v*3),3));g.setAttribute('uv',new TH.BufferAttribute(new Float32Array(b,v*24,v*2),2));g.setIndex(new TH.BufferAttribute(new Uint32Array(b,v*32,j.ni),1));g.computeBoundingSphere();g.computeBoundingBox();return g;};F.fine=fine;
// a Poly Haven prop (CC0)
F.prop=async n=>{const j=await (await fetch('/ph/'+n+'.json')).json(),b=await (await fetch('/ph/'+n+'.bin')).arrayBuffer();return {j,b};};
/* ---------- build ---------- */
F.buildBase=async function(){
  F.sun=new TH.DirectionalLight(0xffffff,2);F.sun.castShadow=true;F.sun.shadow.mapSize.set(F.SHM||2048,F.SHM||2048);F.sun.shadow.bias=-.0005;F.sun.shadow.normalBias=.02;F.sun.shadow.radius=2;F.S.add(F.sun,F.sun.target);F.sunDir=v3(.1,1,.12).normalize();F.pm=new TH.PMREMGenerator(renderer);F.envs={};
  B.lm.value=await half('/bunk/lmF.bin',1120,840);
  buildMapLogic('bunker');buildMapVisual('bunker',true);for(let i=0;i<400&&(!BUNKER.ready||BUNKER.busy||!BUNKER.mtr);i++)await new Promise(r=>setTimeout(r,50));
  const G=F.bk=mapGroup;scene.remove(G);F.S.add(G);BUNKER.fld=BUNKER.field;
  // big pictures
  const put=(k,p)=>img(p).then(i=>{const t=BUNKER.tex[k];if(!t)return;t.image=i;t._full=true;t.anisotropy=8;t.needsUpdate=true;});
  const gray=async(k,src,mean,con)=>{const i=await img('/src2/'+src+'_d.jpg'),c=document.createElement('canvas');c.width=c.height=2048;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(i,0,0,2048,2048);const d=g.getImageData(0,0,2048,2048),a=d.data;let s=0;for(let q=0;q<a.length;q+=4)s+=a[q]*.3+a[q+1]*.59+a[q+2]*.11;s/=a.length/4;for(let q=0;q<a.length;q+=4){let l=a[q]*.3+a[q+1]*.59+a[q+2]*.11;l=((l-s)*con+s)*mean*255/s;a[q]=a[q+1]=a[q+2]=l<0?0:l>255?255:l;}g.putImageData(d,0,0);const t=BUNKER.tex['t_'+k];if(t){t.image=c;t._full=true;t.anisotropy=8;t.needsUpdate=true;}};
  await Promise.all([gray('floor','hangar_concrete_floor',.50,1.35),gray('wall','concrete_wall_008',.62,1.15),gray('plate','metal_plate_02',.55,1.2),gray('corr','box_profile_metal_sheet',.55,1.3),gray('tread','metal_plate',.5,1.1),put('n_floor','/src2/hangar_concrete_floor_n.jpg'),put('n_wall','/src2/concrete_wall_008_n.jpg'),put('n_plate','/src2/metal_plate_02_n.jpg'),put('n_corr','/src2/box_profile_metal_sheet_n.jpg'),put('n_tread','/src2/metal_plate_n.jpg')]);
  // the machines as Meshy made them
  const N=F.baseFine||['cage','rig','core','dropship','console','door','mortar','mortarx'];
  await Promise.all(N.map(async n=>{const g=await fine(n),old=BUNKER.geo[n];G.traverse(x=>{if(x.isMesh&&x.geometry===old)x.geometry=g;});BUNKER.geo[n]=g;await Promise.all([put('p_'+n,'/base/'+n+'_0.jpg'),put('pa_'+n,'/base/'+n+'_1.jpg'),put('pn_'+n,'/base/'+n+'_2.jpg')]);}));
  G.traverse(x=>{if(!x.isMesh)return;const m=x.material;if(m.isMeshStandardMaterial)wall(m);if(m.isMeshBasicMaterial&&!m.map){x.castShadow=false;}x.frustumCulled=!x.isInstancedMesh;});
  BUNKER.kr.visible=false;if(BUNKER.mec)BUNKER.mec.visible=false;BUNKER.field.visible=false;BUNKER.field.onBeforeRender=()=>{};BUNKER.mtrVis=()=>{};
  // only what stands near the actors throws a shadow: roof, lamps and pipes never do
  F.baseLamps=[];G.traverse(x=>{if(x.isMesh&&x.material===BUNKER.M.lW||x.material===BUNKER.M.lC||x.material===BUNKER.M.lO||x.material===BUNKER.M.lR)F.baseLamps.push([x.material,x.material.color.clone()]);});
  return G;};
/* ---------- true reflections: the room seen from the spot, lamps as bright as they are ---------- */
F.baseEnv=function(name,p,hide){if(F.envs[name])return F.envs[name];const rt=new TH.WebGLCubeRenderTarget(256,{type:TH.HalfFloatType,format:TH.RGBAFormat,generateMipmaps:false,minFilter:TH.LinearFilter,encoding:TH.LinearEncoding}),cc=new TH.CubeCamera(.1,90,rt);cc.position.set(...p);F.S.add(cc);const L=new Set(F.baseLamps.map(x=>x[0]));F.baseLamps.forEach(([m,c])=>m.color.copy(c).multiplyScalar(5));const v=[];(hide||[]).forEach(o=>{if(o.visible){v.push(o);o.visible=false;}});const e0=F.S.environment;F.S.environment=null;const a=F.sun.castShadow;F.sun.intensity=0;
  renderer.setRenderTarget(null);cc.update(renderer,F.S);F.S.environment=e0;v.forEach(o=>o.visible=true);F.baseLamps.forEach(([m,c])=>m.color.copy(c));F.S.remove(cc);const t=F.pm.fromCubemap(rt.texture).texture;rt.dispose();return F.envs[name]=t;};
// fog and sunbeams of the temple become lamp light in the air of the halls
F.baseFog=function(){const m=F.m.vol;m.uniforms.fLM=B.lm;m.uniforms.fLs=B.ls;m.uniforms.fK=B.k;m.uniforms.fTint=B.tint;m.uniforms.lmK={value:1};m.fragmentShader=m.fragmentShader.replace('uniform float dens','uniform sampler2D fLM;uniform vec2 fLs;uniform float fK,lmK;uniform vec3 fTint;uniform float dens').replace('S+=T*a*(sunC*ph*s+amb);','vec3 lm=texture2D(fLM,p.xz*fLs+.5).rgb;lm*=lm*4.*fK*fTint;S+=T*a*(sunC*ph*s*min(vec3(1.5),lm*2.)+amb*lm*lmK);');m.needsUpdate=true;};
})();
