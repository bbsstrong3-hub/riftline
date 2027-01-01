/* KR3.0 VOID ULTIMATE: the body of KR2.0, black, with joints that shine violet. vd.R = how far from the heart the change has spread (metres at rest, 0 none, 3 all) */
'use strict';
(function(){
const T3=THREE,{S,add,ss,sat,lerp,E,N,NOI}=F.hp;
const chain=(m,f,key)=>{const a=m.onBeforeCompile,ck=m.customProgramCacheKey?m.customProgramCacheKey.bind(m):null,k0=ck?ck():'';m.onBeforeCompile=function(s,r){if(a)a.call(this,s,r);f(s);};m.customProgramCacheKey=()=>k0+key;m.needsUpdate=true;return m;};
F.voidSkin=a=>{const u=a.vd={R:{value:0},k:{value:1},t:{value:0}},J=a.c.robot.joint,done=new Set();a.g.traverse(x=>{if(!x.isSkinnedMesh)return;(Array.isArray(x.material)?x.material:[x.material]).forEach(m=>{if(done.has(m))return;done.add(m);const j=m===J;chain(m,s=>{Object.assign(s.uniforms,{vdR:u.R,vdK:u.k,vdT:u.t});
  s.fragmentShader='uniform float vdR,vdK,vdT;\n'+s.fragmentShader.replace('#include <lights_physical_fragment>',`if(vdR>.001){float vdD=length((vBP-vec3(0.,1.28,0.))*vec3(1.,.92,1.))+(vn3(vBP*13.)-.5)*.12,vdM=1.-smoothstep(vdR-.012,vdR+.012,vdD),vdE=exp(-pow((vdD-vdR)*15.,2.))*step(vdR,2.2);
   ${j?'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.10,.01,.22),vdM);metalnessFactor=mix(metalnessFactor,.0,vdM);roughnessFactor=mix(roughnessFactor,.35,vdM);totalEmissiveRadiance=mix(totalEmissiveRadiance,vec3(.50,.035,2.5)*vdK*(.92+.08*sin(vdT*5.+vBP.y*9.)),vdM);':'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.0055,.0055,.0075),vdM);metalnessFactor=mix(metalnessFactor,.55,vdM);roughnessFactor=mix(roughnessFactor,.27,vdM);totalEmissiveRadiance*=1.-vdM;'}
   totalEmissiveRadiance+=vec3(1.3,.10,6.)*vdE*.8;}
  #include <lights_physical_fragment>`);},'|void'+(j?'j':'s'));});});return a;};
})();
