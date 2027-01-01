/* FILM CORE: time, easing, camera, HDR pipeline. Every picture is a pure function of time, so any moment can be drawn (and re-drawn) on its own. */
'use strict';
const F=window.F={};const T3=THREE,TAU=Math.PI*2;
const v3=(x,y,z)=>new T3.Vector3(x,y,z),q4=()=>new T3.Quaternion();
F.lerp=(a,b,k)=>a+(b-a)*k;F.sat=x=>x<0?0:x>1?1:x;F.rg=(a,b,x)=>F.sat((x-a)/(b-a));
F.ss=(a,b,x)=>{const k=F.rg(a,b,x);return k*k*(3-2*k);};
const E=F.E={lin:k=>k,io:k=>k*k*(3-2*k),in:k=>k*k,in3:k=>k*k*k,out:k=>1-(1-k)*(1-k),out3:k=>1-Math.pow(1-k,3),out5:k=>1-Math.pow(1-k,5),io5:k=>k<.5?16*k**5:1-Math.pow(-2*k+2,5)/2,hold:k=>k<1?0:1,
  back:k=>{const c=1.70158,d=c+1;return 1+d*Math.pow(k-1,3)+c*Math.pow(k-1,2);},spring:k=>k>=1?1:1-Math.exp(-6*k)*Math.cos(11*k)};
F.hash=n=>{let x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x);};F.h2=(a,b)=>F.hash(a*17.13+b*3.71);
F.noise=(x,s)=>{const i=Math.floor(x),f=x-i,u=f*f*(3-2*f);return F.lerp(F.hash(i+(s||0)*91.7),F.hash(i+1+(s||0)*91.7),u)*2-1;};
// blend numbers inside any nested structure
F.mix=(a,b,k)=>{if(typeof a==='number')return typeof b==='number'?a+(b-a)*k:a;if(Array.isArray(a))return a.map((x,i)=>F.mix(x,b&&b[i]!==undefined?b[i]:x,k));if(a&&typeof a==='object'){const o={};for(const n in a)o[n]=b&&b[n]!==undefined?F.mix(a[n],b[n],k):a[n];if(b)for(const n in b)if(!(n in o))o[n]=b[n];return o;}return k<.5||b===undefined?a:b;};
// keys: [[time, value, ease of the move INTO this key], ...]
F.key=(K,t)=>{if(t<=K[0][0])return K[0][1];for(let i=1;i<K.length;i++){if(t<K[i][0]){const a=K[i-1],b=K[i],k=(t-a[0])/(b[0]-a[0]);return F.mix(a[1],b[1],(typeof b[2]==='function'?b[2]:E[b[2]||'io'])(k));}}return K[K.length-1][1];};

/* ---------- shaders ---------- */
const FSV='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
const fsq=new T3.Mesh(new T3.PlaneGeometry(2,2),null);fsq.frustumCulled=false;const fsS=new T3.Scene();fsS.add(fsq);const fsC=new T3.OrthographicCamera(-1,1,1,-1,0,1);
F.pass=(mat,rt,noClear)=>{fsq.material=mat;renderer.setRenderTarget(rt||null);const a=renderer.autoClear;renderer.autoClear=!noClear;renderer.render(fsS,fsC);renderer.autoClear=a;};
const SM=(u,f,o)=>new T3.ShaderMaterial(Object.assign({uniforms:u,vertexShader:FSV,fragmentShader:f,depthTest:false,depthWrite:false,toneMapped:false},o||{}));
const U=x=>({value:x});
F.RS=F.RS||1;F.init=function(W,H){F.W=W;F.H=H;const w=F.w=Math.round(W*F.RS),h=F.h=Math.round(H*F.RS);renderer.setPixelRatio(1);renderer.setSize(W,H,false);renderer.outputEncoding=T3.LinearEncoding;renderer.toneMapping=T3.NoToneMapping;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T3.PCFShadowMap;renderer.info.autoReset=false;
  const rt=(w,h,o)=>new T3.WebGLRenderTarget(Math.max(1,Math.round(w)),Math.max(1,Math.round(h)),Object.assign({type:T3.HalfFloatType,format:T3.RGBAFormat,minFilter:T3.LinearFilter,magFilter:T3.LinearFilter,depthBuffer:false,stencilBuffer:false,encoding:T3.LinearEncoding},o||{}));
  F.rtS=rt(w,h,{depthBuffer:true,minFilter:T3.NearestFilter,magFilter:T3.NearestFilter});F.rtS.depthTexture=new T3.DepthTexture(w,h,T3.UnsignedIntType);F.rtS.depthTexture.minFilter=F.rtS.depthTexture.magFilter=T3.NearestFilter;
  F.rtV=rt(w/2,h/2);F.rtV2=rt(w/2,h/2);F.rtO=rt(w/2,h/2);F.rtO2=rt(w/2,h/2);F.rtF=rt(w,h);F.rtA=rt(W,H,{type:T3.FloatType,minFilter:T3.NearestFilter,magFilter:T3.NearestFilter});F.rtA2=rt(W/2,H/2);F.rtA3=rt(W,H);F.bl=[];for(let i=1;i<=6;i++)F.bl.push([rt(W/2**i,H/2**i),rt(W/2**i,H/2**i)]);
  F.streak=[rt(W/8,H/4),rt(W/8,H/4)];
  F.cam=new T3.PerspectiveCamera(35,w/h,.05,900);F.S=new T3.Scene();F.SP=new T3.Scene();   // solid things / see-through things
  F.m={
    // sunbeams + height fog, half size, few steps: the dither differs in every sub-picture so the sum is smooth
    vol:SM({tD:U(F.rtS.depthTexture),iPV:U(new T3.Matrix4()),sM:U(new T3.Matrix4()),tSh:U(null),camP:U(v3()),sunD:U(v3(0,1,0)),sunC:U(new T3.Color()),dens:U(.02),hF:U(.12),hB:U(0),g:U(.7),amb:U(new T3.Color()),seed:U(0),far:U(120),hasS:U(1),shR:U(1)},
      `varying vec2 vUv;uniform sampler2D tD,tSh;uniform mat4 iPV,sM;uniform vec3 camP,sunD,sunC,amb;uniform float dens,hF,hB,g,seed,far,hasS,shR;
      #include <packing>
      float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
      void main(){float z=texture2D(tD,vUv).x;vec4 w=iPV*vec4(vUv*2.-1.,z*2.-1.,1.);vec3 P=w.xyz/w.w;vec3 d=P-camP;float L=length(d);d/=L;L=min(L,far);
        const int N=10;float ds=L/float(N),j=fract(ign(gl_FragCoord.xy)+seed*.618034),T=1.;vec3 S=vec3(0.);float mu=dot(d,sunD);float ph=(1.-g*g)/(4.*3.14159*pow(1.+g*g-2.*g*mu,1.5))+.03;
        for(int i=0;i<N;i++){vec3 p=camP+d*ds*(float(i)+j);float k=dens*exp(-max(0.,p.y-hB)*hF);float s=1.;if(hasS>.5){vec4 q=sM*vec4(p,1.);vec3 c=q.xyz/q.w;if(c.x>0.&&c.x<1.&&c.y>0.&&c.y<1.&&c.z<1.)s=step(c.z-.002,unpackRGBAToDepth(texture2D(tSh,c.xy)));}
          float a=1.-exp(-k*ds);S+=T*a*(sunC*ph*s+amb);T*=1.-a;}
        gl_FragColor=vec4(S,T);}`),
    // the dither of the sunbeams is smoothed over 3x3 neighbours at about the same distance
    volb:SM({tV:U(F.rtV.texture),tD:U(F.rtS.depthTexture),px:U(new T3.Vector2(2/w,2/h)),nr:U(.05),fr:U(900)},
      `varying vec2 vUv;uniform sampler2D tV,tD;uniform vec2 px;uniform float nr,fr;float lz(vec2 u){float z=texture2D(tD,u).x;return nr*fr/(fr-z*(fr-nr));}
      void main(){float z0=lz(vUv);vec4 S=vec4(0.);float W=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 u=vUv+vec2(float(x),float(y))*px;float k=max(0.,1.-abs(lz(u)-z0)/(z0*.15+.1))+.001;S+=texture2D(tV,u)*k;W+=k;}gl_FragColor=S/W;}`),
    // contact shade on its own, half size, then smoothed over 3x3 neighbours at the same distance (r = shade, g = distance)
    aoP:SM({tD:U(F.rtS.depthTexture),res:U(new T3.Vector2(w,h)),nr:U(.05),fr:U(900),tanH:U(new T3.Vector2(1,1)),seed:U(0),aoR:U(.5)},
      `varying vec2 vUv;uniform sampler2D tD;uniform vec2 res,tanH;uniform float nr,fr,seed,aoR;
      float lz(float z){return nr*fr/(fr-z*(fr-nr));}vec3 vp(vec2 u){float z=lz(texture2D(tD,u).x);return vec3((u*2.-1.)*tanH*z,-z);}
      float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
      void main(){float zr=texture2D(tD,vUv).x;vec3 P=vp(vUv);float s=0.;
        if(zr<.99999){vec2 px=1./res;vec3 r=vp(vUv+vec2(px.x,0.)),l=vp(vUv-vec2(px.x,0.)),u=vp(vUv+vec2(0.,px.y)),b=vp(vUv-vec2(0.,px.y));vec3 dx=abs(r.z-P.z)<abs(P.z-l.z)?r-P:P-l,dy=abs(u.z-P.z)<abs(P.z-b.z)?u-P:P-b;vec3 N=normalize(cross(dx,dy));
          float a0=(ign(gl_FragCoord.xy)+seed*.618034)*6.2832;for(int i=0;i<8;i++){float a=a0+float(i)*2.39996,rr=aoR*sqrt((float(i)+fract(seed*.37+.5))/8.);vec2 o=vec2(cos(a),sin(a))*rr/(-P.z)/tanH*.5;vec3 Q=vp(vUv+o)-P;float d2=dot(Q,Q);s+=max(0.,dot(Q,N)-.012*(-P.z)*.2)/(d2+.004)*step(d2,aoR*aoR*2.)*aoR;}}
        gl_FragColor=vec4(s/8.,-P.z,0.,1.);}`),
    aob:SM({t:U(F.rtO.texture),px:U(new T3.Vector2(2/w,2/h))},`varying vec2 vUv;uniform sampler2D t;uniform vec2 px;void main(){float z0=texture2D(t,vUv).g,S=0.,W=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec4 q=texture2D(t,vUv+vec2(float(x),float(y))*px);float k=max(0.,1.-abs(q.g-z0)/(z0*.02+.06))+.0005;S+=q.r*k;W+=k;}gl_FragColor=vec4(S/W,z0,0.,1.);}`),
    // contact shade + fog over the solid picture
    comp:SM({tC:U(F.rtS.texture),tD:U(F.rtS.depthTexture),tO:U(F.rtO2.texture),tV:U(F.rtV2.texture),res:U(new T3.Vector2(w,h)),nr:U(.05),fr:U(900),tanH:U(new T3.Vector2(1,1)),seed:U(0),ao:U(1),aoR:U(.5),fogC:U(new T3.Color()),fogC2:U(new T3.Color()),fogD:U(.004),sunV:U(v3()),skyF:U(1)},
      `varying vec2 vUv;uniform sampler2D tC,tD,tV,tO;uniform vec2 res,tanH;uniform float nr,fr,seed,ao,aoR,fogD,skyF;uniform vec3 fogC,fogC2,sunV;
      float lz(float z){return nr*fr/(fr-z*(fr-nr));}vec3 vp(vec2 u){float z=lz(texture2D(tD,u).x);return vec3((u*2.-1.)*tanH*z,-z);}
      float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
      float aoUp(vec2 u,float z){vec2 r=res*.5,p=u*r-.5,f=fract(p),b=(floor(p)+.5)/r,e=1./r;float S=0.,W=0.;for(int i=0;i<4;i++){vec2 o=vec2(mod(float(i),2.),floor(float(i)*.5+.01));vec4 q=texture2D(tO,b+o*e);vec2 g=mix(1.-f,f,o);float k=g.x*g.y*(max(0.,1.-abs(q.g-z)/(z*.03+.06))+.002);S+=q.r*k;W+=k;}return S/W;}
      void main(){vec4 c=texture2D(tC,vUv);float zr=texture2D(tD,vUv).x;vec3 P=vp(vUv);float A=1.;if(zr<.99999&&ao>0.)A=clamp(1.-ao*aoUp(vUv,-P.z)*1.5,0.,1.);
        c.rgb*=mix(1.,A,.9);float D=length(P);float f=1.-exp(-D*fogD);if(zr>=.99999)f*=skyF;vec3 V=P/D;float su=pow(max(0.,dot(V,sunV)),6.);c.rgb=mix(c.rgb,mix(fogC,fogC2,su),f);
        vec4 v=texture2D(tV,vUv);c.rgb=c.rgb*mix(1.,v.a,zr>=.99999?.55:1.)+v.rgb;gl_FragColor=vec4(c.rgb,1.);}`),
    add:SM({t:U(null),k:U(1),cl:U(24),of:U(new T3.Vector2())},'varying vec2 vUv;uniform sampler2D t;uniform vec2 of;uniform float k,cl;void main(){vec3 c=texture2D(t,vUv+of).rgb;c=max(c,0.);float m=max(c.r,max(c.g,c.b));if(!(m<1e6))c=vec3(0.);else if(m>cl)c*=cl/m;gl_FragColor=vec4(c*k,k);}',{transparent:true,blending:T3.CustomBlending,blendSrc:T3.OneFactor,blendDst:T3.OneFactor,blendEquation:T3.AddEquation}),
    copy:SM({t:U(null)},'varying vec2 vUv;uniform sampler2D t;void main(){gl_FragColor=texture2D(t,vUv);}'),
    // depth of field after the sum: 48 taps, size from the last depth picture
    dof:SM({tC:U(null),tD:U(F.rtS.depthTexture),nr:U(.05),fr:U(900),fz:U(5),ap:U(0),mx:U(26),res:U(new T3.Vector2(W,H)),fg:U(1)},
      `varying vec2 vUv;uniform sampler2D tC,tD;uniform float nr,fr,fz,ap,mx,fg;uniform vec2 res;float lz(vec2 u){float z=texture2D(tD,u).x;return nr*fr/(fr-z*(fr-nr));}float coc(float z){return clamp(ap*(z-fz)/z,-mx*fg,mx);}
      void main(){float z=lz(vUv),c0=coc(z);vec3 S=texture2D(tC,vUv).rgb;float W=1.;float R=mx;for(int i=1;i<40;i++){float a=float(i)*2.39996,r=sqrt(float(i)/39.)*R;vec2 u=vUv+vec2(cos(a),sin(a))*r/res;float z2=lz(u),c=coc(z2);float s=abs(c);if(z2>z+.05*z)s=min(s,abs(c0)*1.2+.5);float w=smoothstep(r-1.5,r+1.5,s);vec3 k=texture2D(tC,u).rgb;w*=1./(1.+s*.02);S+=k*w;W+=w;}gl_FragColor=vec4(S/W,W-1.);}`),
    dofm:SM({t:U(null),b:U(null),tD:U(F.rtS.depthTexture),nr:U(.05),fr:U(900),fz:U(5),ap:U(0)},`varying vec2 vUv;uniform sampler2D t,b,tD;uniform float nr,fr,fz,ap;void main(){vec3 c=texture2D(t,vUv).rgb;vec4 q=texture2D(b,vUv);float z=nr*fr/(fr-texture2D(tD,vUv).x*(fr-nr));float s=abs(ap*(z-fz)/z);float k=max(smoothstep(.6,2.2,s),smoothstep(1.2,5.,q.a));gl_FragColor=vec4(mix(c,q.rgb,k),1.);}`),
    down:SM({t:U(null),px:U(new T3.Vector2()),th:U(0)},`varying vec2 vUv;uniform sampler2D t;uniform vec2 px;uniform float th;vec3 s(float x,float y){vec3 c=min(texture2D(t,vUv+px*vec2(x,y)).rgb,vec3(60.));if(th>0.){float m=max(c.r,max(c.g,c.b));c*=max(0.,m-th)/max(m,1e-4);}return c;}
      void main(){gl_FragColor=vec4(s(0.,0.)*.125+(s(-1.,-1.)+s(1.,-1.)+s(-1.,1.)+s(1.,1.))*.125+(s(-2.,0.)+s(2.,0.)+s(0.,2.)+s(0.,-2.))*.0625+(s(-2.,-2.)+s(2.,-2.)+s(-2.,2.)+s(2.,2.))*.03125,1.);}`),
    up:SM({t:U(null),b:U(null),px:U(new T3.Vector2()),k:U(1)},`varying vec2 vUv;uniform sampler2D t,b;uniform vec2 px;uniform float k;vec3 s(float x,float y){return texture2D(t,vUv+px*vec2(x,y)).rgb;}void main(){vec3 c=s(0.,0.)*4.+(s(-1.,0.)+s(1.,0.)+s(0.,1.)+s(0.,-1.))*2.+s(-1.,-1.)+s(1.,-1.)+s(-1.,1.)+s(1.,1.);gl_FragColor=vec4(texture2D(b,vUv).rgb+c/16.*k,1.);}`),
    strk:SM({t:U(null),px:U(new T3.Vector2()),th:U(0),st:U(1)},`varying vec2 vUv;uniform sampler2D t;uniform vec2 px;uniform float th,st;void main(){vec3 S=vec3(0.);float W=0.;for(int i=-12;i<=12;i++){float x=float(i);float w=exp(-abs(x)*.17);vec3 c=min(texture2D(t,vUv+vec2(px.x*x*st,0.)).rgb,vec3(40.));if(th>0.){float m=max(c.b,max(c.r,c.g));c*=max(0.,m-th)/max(m,1e-4);}S+=c*w;W+=w;}gl_FragColor=vec4(S/W,1.);}`),
    fxaa:SM({t:U(null),px:U(new T3.Vector2(1/W,1/H))},`varying vec2 vUv;uniform sampler2D t;uniform vec2 px;vec3 T(vec2 o){return texture2D(t,vUv+o*px).rgb;}void main(){const vec3 L=vec3(.299,.587,.114);vec3 M=T(vec2(0.));float m=dot(M,L),a=dot(T(vec2(-1.,-1.)),L),b=dot(T(vec2(1.,-1.)),L),c=dot(T(vec2(-1.,1.)),L),d=dot(T(vec2(1.,1.)),L);float lo=min(m,min(min(a,b),min(c,d))),hi=max(m,max(max(a,b),max(c,d)));if(hi-lo<max(.045,hi*.11)){gl_FragColor=vec4(M,1.);return;}
      vec2 r=vec2(-((a+b)-(c+d)),(a+c)-(b+d));float q=max((a+b+c+d)*.03125,.0078125);r=clamp(r/(min(abs(r.x),abs(r.y))+q),-8.,8.)*px;vec3 A=.5*(texture2D(t,vUv+r*(1./3.-.5)).rgb+texture2D(t,vUv+r*(2./3.-.5)).rgb);vec3 B=A*.5+.25*(texture2D(t,vUv-r*.5).rgb+texture2D(t,vUv+r*.5).rgb);float l=dot(B,L);gl_FragColor=vec4(l<lo||l>hi?A:B,1.);}`),
    fin:SM({t:U(null),bl:U(null),sk:U(null),ex:U(1),bk:U(.08),skk:U(.05),skc:U(new T3.Color(.45,.7,1)),vg:U(.32),ca:U(.0012),gr:U(.018),seed:U(0),res:U(new T3.Vector2(W,H)),lift:U(v3(0,0,0)),gam:U(v3(1,1,1)),gain:U(v3(1,1,1)),satu:U(1.05),con:U(1.06),fade:U(0),fcol:U(v3(0,0,0)),flash:U(0),desat:U(0),red:U(0),shp:U(.25),zb:U(0),zc:U(new T3.Vector2(.5,.5))},
      `varying vec2 vUv;uniform sampler2D t,bl,sk;uniform float ex,bk,skk,vg,ca,gr,seed,satu,con,fade,flash,desat,red,shp,zb;uniform vec2 res,zc;uniform vec3 lift,gam,gain,fcol,skc;
      vec3 aces(vec3 x){const mat3 a=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),b=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);x=a*x;x=(x*(x+.0245786)-.000090537)/(x*(.983729*x+.4329510)+.238081);return clamp(b*x,0.,1.);}
      float rnd(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+seed*7.13)*43758.5453);}
      vec3 tap(vec2 u){vec2 d=u-.5;float r=dot(d,d);vec3 c;c.r=texture2D(t,u-d*r*ca*8.).r;c.g=texture2D(t,u).g;c.b=texture2D(t,u+d*r*ca*8.).b;return c;}
      void main(){vec2 u=vUv;vec3 c=tap(u);if(zb>0.){vec2 d=(u-zc)*zb;float j=rnd(u);for(int i=1;i<12;i++)c+=tap(u-d*(float(i)+j-.5)/12.);c/=12.;}
        if(shp>0.){vec2 p=1./res;vec3 b=(texture2D(t,u+vec2(p.x,0.)).rgb+texture2D(t,u-vec2(p.x,0.)).rgb+texture2D(t,u+vec2(0.,p.y)).rgb+texture2D(t,u-vec2(0.,p.y)).rgb)*.25;vec3 d=c-b;float m=max(.15,max(c.r,max(c.g,c.b)));c+=clamp(d*shp,-m*.25,m*.25);c=max(c,0.);}
        c=mix(c,texture2D(bl,u).rgb,bk);c+=texture2D(sk,u).rgb*skk*skc;c*=ex;vec2 q=u-.5;c*=1.-vg*smoothstep(.1,.62,dot(q*vec2(1.,.8),q*vec2(1.,.8))*2.2);
        c+=flash;c=aces(c);c=pow(c,vec3(1./2.2));c=c*gain+lift*(1.-c);c=pow(max(c,0.),1./gam);float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,satu*(1.-desat));c=(c-.5)*con+.5;c=mix(c,vec3(l*1.1,l*.12,l*.1),red);
        c+=(rnd(u*res)-.5)*gr*(1.2-l);c=mix(c,fcol,fade);gl_FragColor=vec4(clamp(c,0.,1.),1.);}`)};
};
const halton=(i,b)=>{let f=1,r=0;while(i>0){f/=b;r+=f*(i%b);i=Math.floor(i/b);}return r;};
/* look: everything about one shot's picture; F.look is filled by the scenes */
F.look0={n:4,shutter:.5,ex:1,bk:.07,skk:.05,vg:.3,ca:.001,gr:.02,satu:1.06,con:1.05,lift:[0,0,0],gam:[1,1,1],gain:[1,1,1],fade:0,fcol:[0,0,0],flash:0,desat:0,red:0,shp:.3,zb:0,zc:[.5,.5],
  fov:35,cam:[0,1.6,5],at:[0,1.2,0],roll:0,shake:0,fz:6,ap:0,mx:22,fg:1,ao:1,aoR:.55,fogC:[.5,.35,.28],fogC2:[1.4,.8,.45],fogD:.004,skyF:.35,dens:.012,hF:.1,hB:0,vg2:.72,volAmb:[.02,.018,.02],volFar:90,volK:1,th:1.1,cl:26,near:.05};
F.sun=null; // directional light with shadow, set by the stage
F.draw=function(t,fps){const L0=F.at(t),n=Math.max(1,Math.round(L0.n)),R=renderer,m=F.m;R.setRenderTarget(F.rtA);R.setClearColor(0,0);R.clear();
  for(let i=0;i<n;i++){const ti=t+((i+.5)/n-.5)*L0.shutter/fps;const L=F.at(ti),c=F.cam;F.L=L;R.info.render.frame++;/* skeletons follow this counter */
    // camera
    let P=L.cam,A=L.at;c.fov=L.fov;c.near=L.near;c.position.set(P[0],P[1],P[2]);c.up.set(0,1,0);c.lookAt(A[0],A[1],A[2]);if(L.roll)c.rotateZ(L.roll);
    if(L.shake){const s=L.shake;c.position.x+=F.noise(ti*19,1)*s*.06;c.position.y+=F.noise(ti*21,2)*s*.06;c.rotateX(F.noise(ti*17,3)*s*.012);c.rotateY(F.noise(ti*18,4)*s*.012);c.rotateZ(F.noise(ti*15,5)*s*.016);}
    const jx=halton(i+1,2)-.5,jy=halton(i+1,3)-.5;c.setViewOffset(F.w,F.h,jx,jy,F.w,F.h);if(F.RS<1)m.add.uniforms.of.value.set(-jx/F.w,jy/F.h);c.updateProjectionMatrix();c.updateMatrixWorld(true);
    F.S.updateMatrixWorld();if(F.sun&&F.sun.castShadow){if(F.FAST){F.sun.shadow.radius=2.1+(i*.6180339%1)*.001+.0000001;if(i===(n>>1)||i===0&&n===1){}if(i===0){F.fitSun&&F.fitSun(L,0,1);R.shadowMap.needsUpdate=true;}}else{F.fitSun&&F.fitSun(L,i,n);R.shadowMap.needsUpdate=true;}}F.sortKeys&&F.sortKeys(c);
    R.setRenderTarget(F.rtS);R.setClearColor(0,1);R.clear();R.render(F.S,c);
    const PV=new T3.Matrix4().multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse),u=m.vol.uniforms;u.iPV.value.copy(PV).invert();u.camP.value.copy(c.position);
    if(F.sun){u.sunD.value.copy(F.sun.position).sub(F.sun.target.position).normalize();u.sunC.value.copy(F.sun.color).multiplyScalar(F.sun.intensity*L.volK);const sh=F.sun.shadow;u.hasS.value=sh.map&&F.sun.castShadow?1:0;if(sh.map){u.tSh.value=sh.map.texture;u.sM.value.copy(sh.matrix);}}
    u.dens.value=L.dens;u.hF.value=L.hF;u.hB.value=L.hB;u.g.value=L.vg2;u.amb.value.setRGB(...L.volAmb);u.far.value=L.volFar;u.seed.value=i+Math.floor(t*fps)*n;
    if(L.dens>0){F.pass(m.vol,F.rtV);m.volb.uniforms.nr.value=c.near;m.volb.uniforms.fr.value=c.far;F.pass(m.volb,F.rtV2);}else{R.setRenderTarget(F.rtV2);R.setClearColor(0,1);R.clear();}
    const k=m.comp.uniforms;k.nr.value=c.near;k.fr.value=c.far;const th=Math.tan(c.fov*Math.PI/360);k.tanH.value.set(th*c.aspect,th);k.seed.value=i+Math.floor(t*fps)*n;k.ao.value=L.ao;k.aoR.value=L.aoR;k.fogC.value.setRGB(...L.fogC);k.fogC2.value.setRGB(...L.fogC2);k.fogD.value=L.fogD;k.skyF.value=L.skyF;if(F.sun)k.sunV.value.copy(u.sunD.value).transformDirection(c.matrixWorldInverse);
    if(L.ao>0){const o=m.aoP.uniforms;o.nr.value=c.near;o.fr.value=c.far;o.tanH.value.copy(k.tanH.value);o.seed.value=k.seed.value;o.aoR.value=L.aoR;F.pass(m.aoP,F.rtO);F.pass(m.aob,F.rtO2);}F.pass(m.comp,F.rtF);
    // see-through things test depth themselves
    F.fxPrep&&F.fxPrep(c,L,ti);R.setRenderTarget(F.rtF);const ac=R.autoClear;R.autoClear=false;R.render(F.SP,c);R.autoClear=ac;
    m.add.uniforms.t.value=F.rtF.texture;m.add.uniforms.k.value=1/n;m.add.uniforms.cl.value=L.cl;F.pass(m.add,F.rtA,true);}
  const L=F.at(t);F.L=L;let src=F.rtA.texture;
  if(L.ap>0){const d=m.dof.uniforms;d.tC.value=src;d.nr.value=F.cam.near;d.fr.value=F.cam.far;d.fz.value=L.fz;d.ap.value=L.ap*F.H/816;d.mx.value=L.mx*F.H/816;d.fg.value=L.fg;F.pass(m.dof,F.rtA2);const e=m.dofm.uniforms;e.t.value=src;e.b.value=F.rtA2.texture;for(const k of['nr','fr','fz','ap'])e[k].value=d[k].value;F.pass(m.dofm,F.rtA3);src=F.rtA3.texture;}
  let s=src,sw=F.W,sh=F.H;for(let i=0;i<6;i++){const u=m.down.uniforms;u.t.value=s;u.px.value.set(1/sw,1/sh);u.th.value=i===0?L.th:0;F.pass(m.down,F.bl[i][0]);s=F.bl[i][0].texture;sw=F.bl[i][0].width;sh=F.bl[i][0].height;}
  let up=F.bl[5][0].texture;for(let i=4;i>=0;i--){const u=m.up.uniforms;u.t.value=up;u.b.value=F.bl[i][0].texture;u.px.value.set(1/F.bl[i+1][0].width,1/F.bl[i+1][0].height);u.k.value=1;F.pass(m.up,F.bl[i][1]);up=F.bl[i][1].texture;}
  {const u=m.strk.uniforms;u.t.value=F.bl[1][0].texture;u.px.value.set(1/F.streak[0].width,0);u.th.value=.6;u.st.value=1;F.pass(m.strk,F.streak[0]);u.t.value=F.streak[0].texture;u.th.value=0;u.st.value=4;F.pass(m.strk,F.streak[1]);}
  const u=m.fin.uniforms;u.t.value=src;u.bl.value=up;u.sk.value=F.streak[1].texture;for(const k of['ex','bk','skk','vg','ca','gr','satu','con','fade','flash','desat','red','shp','zb'])u[k].value=L[k];u.lift.value.set(...L.lift);u.gam.value.set(...L.gam);u.gain.value.set(...L.gain);u.fcol.value.set(...L.fcol);u.zc.value.set(...L.zc);u.seed.value=Math.floor(t*fps)%997;
  if(!F.rtZ)F.rtZ=new T3.WebGLRenderTarget(F.W,F.H,{minFilter:T3.LinearFilter,magFilter:T3.LinearFilter,depthBuffer:false});F.pass(m.fin,F.rtZ);m.fxaa.uniforms.t.value=F.rtZ.texture;F.pass(m.fxaa,null);R.setRenderTarget(null);};
F.at=t=>{const L=Object.assign({},F.look0);if(F.update)F.update(t,L);return L;};
F.shot=(t,fps,q)=>{F.draw(t,fps||30);return renderer.domElement.toDataURL('image/jpeg',q||.95);};

/* nearest things first, so what is hidden is not painted */
F.sortKeys=c=>{const p=c.position,q=F._sp||(F._sp=new T3.Sphere());F.S.traverseVisible(x=>{if(!x.isMesh)return;if(x===F.dome){x._k=1e9;return;}if(x.isSkinnedMesh){x._k=x.getWorldPosition(F._wp||(F._wp=v3())).distanceTo(p)*.5;return;}const g=x.geometry;if(!g.boundingSphere)g.computeBoundingSphere();q.copy(g.boundingSphere);if(!(q.radius>=0)){x._k=50;return;}q.applyMatrix4(x.matrixWorld);const d=p.distanceTo(q.center);x._k=(q.radius>9?30+q.radius:Math.max(0,d-q.radius*.5))+(x.isInstancedMesh?12:0);});};
F.sortOn=()=>{renderer.setOpaqueSort((a,b)=>(a.object._k||0)-(b.object._k||0)||a.id-b.id);if(F.dome){F.dome.material.depthTest=true;F.dome.material.depthFunc=T3.LessEqualDepth;F.dome.renderOrder=0;}};
