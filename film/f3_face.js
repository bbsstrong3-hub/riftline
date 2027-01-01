/* TALKING FACES: the painted faces of the game get a mouth that opens and eyes that blink. Numbers are millimetres from the head bone, measured on each model */
'use strict';
(function(){const T3=THREE;
const C=F.faceCfg={
  nova:{m:[0,71.3,28.2,.2],zf:100,A:13,chin:38,e:[[-40.2,140.6,19.5,8.2,.10],[39.5,140.2,19.5,8.2,.10]],lid:[.50,.22,.19],lash:[.045,.015,.018]},
  med:{m:[0,64.6,28.4,2.4],zf:200,A:13,chin:44,e:[[-41.5,137,20.5,9,.08],[42.7,136.6,21,9,.08]],lid:[.34,.155,.10],lash:[.02,.010,.010]},
  spec:{m:[2,28.6,29.5,1.2],zf:118,A:12,chin:22,e:[[37.2,98.3,12.5,5.4,0]],lid:[.17,.062,.028],lash:[.03,.012,.007]},
  cmd:{m:[.6,25.6,25.3,.4],zf:110,A:11,chin:32,e:[[-32.9,98.9,13.5,5.4,0],[35.8,97.3,12,5,0]],lid:[.36,.165,.095],lash:[.07,.03,.02]}};
F.faceRig=(a,id)=>{const q=C[id];if(!q||a.fc)return a;const k=.001,U=a.fc={o:{value:0},b:{value:0},w:{value:0}};
  a.g.traverse(m=>{if(!m.isSkinnedMesh)return;const hi=m.skeleton.bones.indexOf(a.B.Head);if(hi<0)return;const h0=v3().setFromMatrixPosition(m.skeleton.boneInverses[hi].clone().invert());const G=m.geometry,P=G.attributes.position,n=P.count,fp=new Float32Array(n*3),v=v3();for(let i=0;i<n;i++){v.fromBufferAttribute(P,i).applyMatrix4(m.bindMatrix).sub(h0);fp[i*3]=v.x;fp[i*3+1]=v.y;fp[i*3+2]=v.z;}m.geometry=G.clone();m.geometry.setAttribute('fP',new T3.BufferAttribute(fp,3));
    const e=q.e.concat(q.e.length<2?[[9999,0,1,1,0]]:[]);
    (Array.isArray(m.material)?m.material:[m.material]).forEach(mt=>{if(mt.userData._fc||!mt.isMeshStandardMaterial)return;mt.userData._fc=1;const f=mt.onBeforeCompile,ck=mt.customProgramCacheKey?mt.customProgramCacheKey.bind(mt):null,k0=ck?ck():'';mt.onBeforeCompile=function(s,r){if(f)f.call(this,s,r);Object.assign(s.uniforms,{fcO:U.o,fcB:U.b,fcW:U.w,fcM:{value:new T3.Vector4(q.m[0]*k,q.m[1]*k,q.m[2]*k,q.m[3]*k)},fcZ:{value:new T3.Vector3(q.zf*k,q.A*k,q.chin*k)},fcE1:{value:new T3.Vector4(e[0][0]*k,e[0][1]*k,e[0][2]*k,e[0][3]*k)},fcE2:{value:new T3.Vector4(e[1][0]*k,e[1][1]*k,e[1][2]*k,e[1][3]*k)},fcSl:{value:e[0][4]},fcL:{value:new T3.Color(...q.lid)},fcH:{value:new T3.Color(...q.lash)}});
      const shp='float fcWx(float dx){return 1.-smoothstep(.10,1.12-.34*fcW,abs(dx));}\n';
      s.vertexShader='attribute vec3 fP;varying vec3 vFP;varying float vYd;uniform float fcO,fcW;uniform vec4 fcM;uniform vec3 fcZ;\n'+shp+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
       vFP=fP;{float dx=(fP.x-fcM.x)/fcM.z,dy=fP.y-(fcM.y-fcM.w*dx*dx),fz=smoothstep(fcZ.x-.062,fcZ.x-.036,fP.z),G=fcO*fcZ.y*fcWx(dx),jx=1.-smoothstep(.7,2.3,abs(dx));
       float lo=dy<0.?mix(G,fcO*fcZ.y*.80*jx,smoothstep(.004,.022,-dy))*(1.-smoothstep(fcZ.z,fcZ.z+.022,-dy)):0.,up=dy>=0.?G*.26*exp(-dy/.008):0.;float d=(up-lo)*fz;transformed.y+=d;transformed.z-=lo*fz*.22;vYd=dy+d;}`);
      s.fragmentShader='varying vec3 vFP;varying float vYd;uniform float fcO,fcB,fcW;uniform vec4 fcM,fcE1,fcE2;uniform vec3 fcZ,fcL,fcH;uniform float fcSl;\n'+shp+`vec4 fcEye(vec4 e,float o){float u=(vFP.x-e.x)/e.z;if(abs(u)>1.25||abs(vFP.y-e.y)>e.w*2.2)return vec4(0.);float s=sqrt(max(0.,1.-u*u/1.1)),yc=e.y+fcSl*o*u*e.z,tp=yc+e.w*1.02*s+.0006,bt=yc-e.w*.80*s,ed=mix(tp,bt,fcB);float in_=smoothstep(ed-.0007,ed+.0007,vFP.y)*(1.-smoothstep(tp+.0004,tp+.0022,vFP.y))*(1.-smoothstep(1.,1.08,abs(u)));float ln=exp(-pow((vFP.y-ed)/.0013,2.))*(1.-smoothstep(.95,1.12,abs(u)));float a=max(in_,ln)*smoothstep(.03,.14,fcB);return vec4(mix(fcL*(.72+.36*smoothstep(ed,tp+.001,vFP.y)),fcH,ln*.85),a);}
      `+s.fragmentShader.replace('#include <map_fragment>',`vec2 fUv=vUv;float fcIn=0.,fcT=0.,fcDx=(vFP.x-fcM.x)/fcM.z,fcF=smoothstep(fcZ.x-.062,fcZ.x-.036,vFP.z);
      if(fcF>.01&&abs(fcDx)<1.2&&fcO>.004){float dy=vFP.y-(fcM.y-fcM.w*fcDx*fcDx),G=fcO*fcZ.y*fcWx(fcDx)*fcF,up=G*.26,e=.0007;fcIn=smoothstep(-e,e,up-vYd)*smoothstep(-e,e,vYd+G)*smoothstep(.0002,.0012,G);fcT=(up-vYd)/max(up+G,1e-5);float di=vYd>=-G*.37?vYd-up:vYd+G;if(vYd>-G*.37)di=max(di,0.);else di=min(di,0.);vec2 g=vec2(dFdx(dy),dFdy(dy));float g2=dot(g,g);if(g2>1e-13&&fcIn<.99){vec2 v=g/g2*(di-dy)*(1.-smoothstep(.010,.018,abs(di)));fUv+=dFdx(vUv)*v.x+dFdy(vUv)*v.y;}}
      vec4 texelColor=texture2D(map,fUv);texelColor=mapTexelToLinear(texelColor);diffuseColor*=texelColor;
      if(fcB>.02&&vFP.z>fcZ.x-.075){vec4 a=fcEye(fcE1,-1.),b=fcEye(fcE2,1.);diffuseColor.rgb=mix(diffuseColor.rgb,a.rgb,a.a);diffuseColor.rgb=mix(diffuseColor.rgb,b.rgb,b.a);}
      if(fcIn>0.){vec3 c=vec3(.030,.006,.006);float G=fcO*fcZ.y;c=mix(c,vec3(.56,.52,.46)*(1.-.55*abs(fcDx)),smoothstep(.46,.34,fcT)*smoothstep(.66,.50,abs(fcDx))*smoothstep(.0015,.0045,G));c=mix(c,vec3(.20,.045,.045),smoothstep(.62,.86,fcT)*smoothstep(.7,.3,abs(fcDx)));diffuseColor.rgb=mix(diffuseColor.rgb,c,fcIn);}`);};
      mt.customProgramCacheKey=()=>k0+'|fc'+id;mt.needsUpdate=true;});});return a;};
// blinking on its own clock; s = seed of the person
F.blinkAt=(t,s)=>{let b=0;const n=Math.floor(t/3.1);for(let i=n-1;i<=n+1;i++){const T=i*3.1+F.S01(i,s)*2.4,u=t-T;if(u>=0&&u<.24)b=Math.max(b,u<.07?u/.07:u<.10?1:1-(u-.10)/.14);if(F.S01(i,s+3)>.8){const w=u-.34;if(w>=0&&w<.22)b=Math.max(b,w<.06?w/.06:w<.09?1:1-(w-.09)/.13);}}return b;};
})();
