/* PART 2, temple side: dusk after the clash, the night rescue, the desert hatch */
'use strict';
(function(){
const {lerp,ss,rg,sat,E,N,K,add,S,D,A,COV,walk,shootPose,kickAt,burst,fire,G,FP,FY,act,kj,mecEyes,fill,dark,haze,wind,cam,focus,shad}=F.hp;
Object.assign(FY,{nova:.088,specter:.088,bastion:.090,medic:.089});
const T3=THREE;
// a Meshy machine outside the base: its own pictures, lit by the sky
F.machine=async n=>{const g=await F.fine(n),[d,a,nn]=await Promise.all([F.tex('/base/'+n+'_0.jpg',true),F.tex('/base/'+n+'_1.jpg'),F.tex('/base/'+n+'_2.jpg')]);[d,a,nn].forEach(t=>{t.flipY=false;t.needsUpdate=true;});
  const m=new T3.MeshStandardMaterial({map:d,roughnessMap:a,metalnessMap:a,normalMap:nn,roughness:1,metalness:1,envMapIntensity:1.2});m.normalScale.set(1,-1);const x=new T3.Group(),s=new T3.Mesh(g,m);s.castShadow=s.receiveShadow=true;s.frustumCulled=false;x.add(s);x.visible=false;F.S.add(x);x.userData={m:s,box:g.boundingBox.clone()};return x;};
F.stageT=async()=>{const M=F.mat,c=F.cover=new T3.Group();F.add(F.rbox(2.7,.98,.56,.05,1.5).translate(0,.49,0),M.stone,{p:c});F.add(F.rbox(2.84,.15,.62,.04,1.5).translate(0,1.05,0),M.stoneL,{p:c});F.add(F.rbox(2.95,.16,.76,.05,1.5).translate(0,.08,0),M.stoneL,{p:c});c.position.set(...COV);F.S.add(c);
  await F.heroFloor(.3,9.6,8,8.6,200,.055);await F.heroFloor(.6,.2,9,10,190,.045);await F.heroFloor(0,-7.2,9,5,150,.045);
  F.dship=await F.machine('dropship');await F.buildDesert();
  const h=async(p,w,h)=>{const b=new Uint16Array(await (await fetch(p)).arrayBuffer());const t=new T3.DataTexture(b,w,h,T3.RGBAFormat,T3.HalfFloatType);t.internalFormat='RGBA16F';t.magFilter=t.minFilter=T3.LinearFilter;t.wrapS=T3.RepeatWrapping;t.encoding=T3.LinearEncoding;t.needsUpdate=true;return t;};
  F.skyDusk=F.sky.t.value;F.skyNight=await h('/src2/qwantani_moonrise_puresky.bin',2048,1024);F.skyStars=await h('/src2/qwantani_night_puresky.bin',2048,1024);
  // the moon: a pale disc with soft grey seas
  {const n=512,cv=document.createElement('canvas');cv.width=cv.height=n;const g=cv.getContext('2d'),im=g.createImageData(n,n),h2=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s);},no=(x,y)=>{const a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b,p=u*u*(3-2*u),q=v*v*(3-2*v);return lerp(lerp(h2(a,b),h2(a+1,b),p),lerp(h2(a,b+1),h2(a+1,b+1),p),q);},fb=(x,y)=>{let s=0,a=.5;for(let i=0;i<5;i++){s+=a*no(x,y);x*=2.03;y*=2.03;a*=.5;}return s;};
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=(x+.5)/n*2-1,v=(y+.5)/n*2-1,r=Math.hypot(u,v),e=sat((.965-r)/.012);const sea=ss(.47,.60,fb(u*2.2+7.3,v*2.2+3.1)),fine=.86+.28*fb(u*9,v*9);const l=(1-.42*sea)*fine*(.80+.20*Math.sqrt(Math.max(0,1-r*r)));const o=(y*n+x)*4;im.data[o]=255*Math.min(1,l*.98);im.data[o+1]=255*Math.min(1,l*.965);im.data[o+2]=255*Math.min(1,l*.92);im.data[o+3]=255*e;}
    g.putImageData(im,0,0);const t=new T3.CanvasTexture(cv);t.encoding=T3.sRGBEncoding;F.moon=new T3.Mesh(new T3.PlaneGeometry(1,1),new T3.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,fog:false}));F.moon.renderOrder=-50;F.moon.visible=false;F.S.add(F.moon);}
};
const PRE=F.PRE2={dusk:{sun:[1.35,.20],skyK:1.0,top:[.20,.15,.32],mid:[.62,.34,.40],low:[1.12,.54,.28],sunC:[1,.52,.20],sunK:1.05,lc:[1,.62,.34],li:6.2,cl:1},
  // moon low behind the hall (-z)
  desert:{sky:'stars',sun:[2.55,.62],skyK:.26,top:[.20,.30,.62],mid:[.30,.40,.72],low:[.62,.60,.72],sunC:[.50,.66,1],sunK:.012,lc:[.58,.74,1],li:1.9,cl:1},
  night2:{sky:'night',sun:[1.50,.26],skyK:.30,top:[.16,.24,.46],mid:[.24,.34,.58],low:[.36,.46,.68],sunC:[.50,.66,1],sunK:.50,lc:[.56,.72,1],li:3.4,cl:1},
  night:{sky:'night',sun:[-1.72,.42],skyK:.30,top:[.16,.24,.46],mid:[.24,.34,.58],low:[.36,.46,.68],sunC:[.50,.66,1],sunK:.34,lc:[.56,.72,1],li:2.6,cl:1}};
F.setLight=n=>{if(F.lightOn===n)return;const p=PRE[n];F.sky.t.value=p.sky==='night'?F.skyNight:p.sky==='stars'?F.skyStars:F.skyDusk;F.light(n,p);F.lightOn=n;};
F.putMoon=(L,size,at,k,o)=>{o=o||{};const m=F.moon;m.visible=true;const c=v3(...L.cam),th=Math.tan((L.fov||40)*Math.PI/360),as=F.w/F.h;let d;if(o.dir)d=v3(Math.cos(o.dir[1])*Math.cos(o.dir[0]),Math.sin(o.dir[1]),Math.cos(o.dir[1])*Math.sin(o.dir[0]));else{const f=v3(...L.at).sub(c).normalize(),r=v3().crossVectors(f,v3(0,1,0)).normalize(),u=v3().crossVectors(r,f);at=at||[.5,.6];d=f.clone().addScaledVector(r,at[0]*th*as).addScaledVector(u,at[1]*th).normalize();}F.moonDir=[Math.atan2(d.z,d.x),Math.asin(d.y)];const R=o.R||150,z=(size||11)*(o.dir?1:(L.fov||40)/40)*R/150;m.position.copy(c).addScaledVector(d,R);m.scale.setScalar(z);m.lookAt(c);const q=k==null?1:k;m.material.color.setRGB(3.0*q,3.05*q,3.2*q);F.put(0,[c.x+d.x*R*.8,c.y+d.y*R*.8,c.z+d.z*R*.8],z*4.2*.8,[.55,.75,1.25],.30*q,{z:0});};
F.baseT=(L,o)=>{dark();F.cover.visible=true;F.setLight(o);F.moon.visible=false;F.dship.visible=false;F.setG.visible=F.mts.visible=true;F.desert.visible=false;
  if(o==='desert'){F.setG.visible=F.mts.visible=false;F.cover.visible=false;F.desert.visible=true;}if(o==='dusk')Object.assign(L,{shutter:.5,fogC:[.30,.20,.24],fogC2:[.95,.46,.25],fogD:.0045,dens:.013,volAmb:[.016,.013,.018],bk:.075,skk:.05,ap:0,vg:.34,con:1.07,satu:1.07,gr:.022});
  else Object.assign(L,{shutter:.5,fogC:[.030,.045,.080],fogC2:[.10,.15,.25],fogD:.006,dens:.016,volAmb:[.006,.009,.016],bk:.085,skk:.05,ap:0,vg:.38,con:1.06,satu:1.02,gr:.026,ex:1.35});};
/* ---------- helpers of this part ---------- */
const loc=(a,w)=>a.g.worldToLocal(v3(w[0],w[1],w[2])).toArray();F.loc=loc;
// battle damage: smoke and short electric sparks from a bone
const hurt=(a,bone,t,k,s0,o)=>{o=o||{};const p0=a.pos(bone),p=[p0.x+(o.o?o.o[0]:0),p0.y+(o.o?o.o[1]:0),p0.z+(o.o?o.o[2]:0)];for(let j=0;j<5;j++){const T0=2.2,u=(t+j/5*T0+S(s0,1)*T0)%T0,q=u/T0;F.put(j%2?2:10,add(p,[Math.sin(u*2+j)*.06+u*.10,u*.55,u*.05]),(.22+u*.42)*k,[.13,.12,.12],.42*Math.pow(1-q,1.3)*ss(0,.15,q),{f:(S(j,s0)*60+t*16)%63,r:S(j,s0+1)*6+t*.5});}
  const c=.9+S(s0,4)*.7;const cc=o.c||[6,10,16];for(let n=Math.floor(t/c)-1;n<=Math.floor(t/c);n++){if(n<0)continue;const tt=n*c+S(n,s0+7)*c*.6,u=t-tt;if(u<0||u>.5)continue;F.sparks(p,s0+n*13,[0,.5,0],u,{n:12,sp:o.c?3.2:2.0,life:.26,w:.010,c:cc});F.put(5,p,.34*k,cc,Math.max(0,1-u/.06),{f:n,r:n*2.1});}};F.hurt=hurt;
// running sparks where metal is dragged over stone
const drag=(t,at,dir,s0,o)=>{o=o||{};const r=o.r||22;for(let n=Math.max(0,Math.floor((t-.5)*r));n<=Math.floor(t*r);n++){const tt=n/r;if(tt<(o.t0||0)||tt>(o.t1||99))continue;const u=t-tt;if(u<0||u>.5)continue;F.sparks(at(tt),s0+n*7,[dir[0]+(n%2?.55:-.55),dir[1],dir[2]],u,{n:o.n||5,sp:o.sp||4.6,life:.34,w:.010,g:7,dr:2.6,st:1.0,sprd:.8,c:[12,6.4,2.2]});}};F.drag=drag;
const lie=(a,p,yaw,o)=>{o=o||{};a.show().pose({p:[p[0],p[1]+(o.h==null?.19:o.h),p[2]],yaw,tilt:[90+(o.pt||0),0,o.rl||0],hip:o.hip,hr:o.hr||[0,0,0],sp:o.sp||[0,0,0],hd:o.hd||[0,0,0],fL:o.fL||{p:[-.17,.10,-.02],r:[-30,16,0],k:[-.4,0,-1]},fR:o.fR||{p:[.16,.16,-.12],r:[-30,-16,0],k:[.4,0,-1]},hL:o.hL||{p:[-.62,1.02,.02],e:[-1,-.2,.4],f:[-.5,-.8,0],t:[0,.2,-1],c:26},hR:o.hR||{p:[.58,.96,.02],e:[1,-.2,.4],f:[.5,-.8,0],t:[0,.2,-1],c:30},look:o.look,gun:null});return a;};F.lie=lie;
const flick=(t,s)=>{const a=N(t*7.3,s||3),b=N(t*19,(s||3)+5);return .16+.95*Math.max(0,a+.25)*(b>-.25?1:.25);};F.flick=flick;
const ship2=(p,yaw,pitch,roll,k)=>{const s=F.dship;s.visible=true;s.position.set(...p);s.scale.setScalar(k||9);s.quaternion.copy(F.eq([0,(yaw||0)+90,0])).multiply(F.eq([0,0,pitch||0])).multiply(F.eq([roll||0,0,0]));s.updateMatrixWorld(true);return q=>s.localToWorld(v3(q[0],q[1],q[2])).toArray();};F.ship2=ship2;
// downwash: rings of dust running outward over the ground below the rotors
const wash=(t,c,k,o)=>{o=o||{};for(let i=0;i<34;i++){const T0=1.5+S(i,2)*.8,u=(t+S(i,1)*T0)%T0,q=u/T0,a=S(i,3)*TAU,r=(o.r0||2.5)+u*(o.v||7)*(.6+S(i,4)*.6);F.put(i%2?2:10,[c[0]+Math.cos(a)*r,(c[1]||0)+.35+u*.55,c[2]+Math.sin(a)*r],1.7+u*2.1,o.c||[.85,.60,.42],.34*k*Math.pow(1-q,1.3)*ss(0,.12,q),{f:(S(i,5)*60+t*18)%63,r:S(i,6)*6+t*.6});}};F.wash=wash;
/* ---------- the captive ---------- */
const mecDrag=(t,x,z,o)=>{o=o||{};A.mec.show().pose({p:[x,0,z],yaw:180+(o.yaw||0),clip:[['Walk',t*.86+(o.ph||0),1]],sp:[-7,-10,0],hd:o.hd||[0,0,0],hR:{p:[.33,.86+Math.sin(t*5.2)*.02,.40],e:[1,.1,.7],f:[-.05,-.75,.65],t:[-.8,.1,-.3],c:[78,82,86,88],sh:.4}});
  const w=A.mec.pos('WristR'),f=v3(.0,-.14,-.05);const g=[w.x+f.x,w.y+f.y,w.z+f.z];const sw=Math.sin(t*4.4+1)*.05;
  const r=[g[0]-.10+sw*.4,0,g[2]+.52];A.kr.show().root([r[0],.13,r[2]],180,[90,0,0]);const fo=loc(A.kr,g);
  A.kr.pose({p:[r[0],.125,r[2]],yaw:180+sw*30,tilt:[90,0,sw*40],hr:[6,0,0],sp:[-4,0,sw*60],hd:[-10,sw*200,sw*120],fR:{p:fo,r:[-12,-6,0],k:[.25,.2,-1]},fL:{p:[-.33,.40,.055],r:[-46,40,0],k:[-1,.2,-.35]},hL:{p:[-.44+sw,1.90,.055],e:[-1,.1,.25],f:[-.15,1,.10],t:[1,0,-.2],c:[18,26,30,34]},hR:{p:[.56+sw,1.74,.055],e:[1,.1,.25],f:[.25,1,.10],t:[-1,0,-.2],c:[22,20,28,36]},gun:null});return g;};F.mecDrag=mecDrag;
const ZD=t=>-2.7+1.10*t;
const shots=F.scT={};
/* ---------- dusk ---------- */
shots.w1=[3.7,(t,L)=>{F.baseT(L,'dusk');F.hp.burning(t+46,.85,{sm:.55,nl:1,skip:[2,1]});wind(t+70,.35);F.crack([-.1,0,-5.6],3.1,1.1,.95);F.crack([.6,0,-4.6],2.0,2.6,.8);
  lie(A.kr,[-.25,0,-4.5],182,{h:.125,hd:[6,-22,0],fL:{p:[-.19,.085,.03],r:[-42,44,0],k:[-.5,0,-1]},fR:{p:[.20,.40,.055],r:[-86,-8,0],k:[.30,.1,-1]},hL:{p:[-.60,1.06,.055],e:[-1,-.2,.2],f:[-.6,-.7,.1],t:[0,.3,-1],c:26},hR:{p:[.42,1.72,.06],e:[1,.2,.3],f:[.3,1,.1],t:[-1,0,-.3],c:[20,28,34,40]}});kj(flick(t),'calm');
  act(A.mec,t,[[0,'stand'],[3.7,'stand']],[1.05,0,-4.35],-8,{});A.mec.look([-.25,.3,-5.9],lerp(1,.35,ss(.5,1.1,t)));A.mec.head([-4*Math.sin(ss(1.0,3.5,t)*9)*ss(.9,1.1,t),0,0]);mecEyes(.9+.25*Math.sin(t*3),t);
  hurt(A.mec,'UpperArmL',t+.3,1.5,31,{c:[12,7,2.4]});hurt(A.mec,'Torso',t+1.4,1.0,37,{c:[12,7,2.4]});hurt(A.kr,'Chest',t,1.2,41);hurt(A.kr,'LowerLegR',t+1.1,.8,43);
  const e=E.io(t/3.7);cam(L,[lerp(-2.25,-1.75,e),lerp(.46,.58,e),lerp(-9.5,-8.9,e)],[lerp(.12,.36,e),lerp(.90,1.22,e),-4.7],lerp(35,33,e),{ex:1.06,shake:.10});fill(L,6.5);shad(L,[0,0,-5],7);L.fade=1-ss(.15,1.15,t);L.fcol=[1,1,1];F.embers([0,.2,-5],[5,4],t+50,40,23);haze(t,[0,.5,-5,10,1.2,6],14,[.70,.55,.50],.13,51);}];
shots.w2=[2.5,(t,L)=>{F.baseT(L,'dusk');wind(t+74,1.2);F.hp.burning(t+49,.7,{sm:.5,nl:1,skip:[0,1,2]});const z=ZD(t),g=mecDrag(t,.35,z,{});kj(flick(t+4),'calm');const c=A.kr.pos('Chest'),h=A.kr.pos('WristL');
  ship2([0,lerp(8.2,6.6,ss(0,2.5,t)),25],0,2,Math.sin(t*1.3)*1.2);wash(t,[0,0,20],1,{r0:3});
  drag(t,tt=>[.20,.03,ZD(tt)-1.9],[0,.28,-1],61,{n:7,r:26});drag(t,tt=>[-.34+Math.sin(tt*4)*.05,.03,ZD(tt)-3.35],[-.1,.22,-1],67,{n:3,r:16,sp:3});hurt(A.kr,'Chest',t+3,1.0,41);hurt(A.mec,'UpperArmL',t+3.7,1.3,31,{c:[12,7,2.4]});
  const e=t/2.5;cam(L,[lerp(-1.25,-1.0,e),lerp(.30,.36,e),ZD(0)-5.0+t*.62],[lerp(.16,.28,e),lerp(.74,.95,e),z-.6],37,{ex:1.0,shake:.22});fill(L,5.5);shad(L,[0,0,z-1],7);focus(L,[c.x,c.y,c.z],5,9);}];
const NP=[-2.3,0,-9.2],T3a=burst(.42,7,11.5).concat(burst(1.42,9,11.5)),T3b=burst(.10,6,11.5).concat(burst(1.05,7,11.5),burst(2.05,7,11.5));
shots.w3=[2.5,(t,L)=>{F.baseT(L,'dusk');wind(t+80,.7);const k=kickAt(t,T3a),x=NP[0]+.10*t,z=NP[2]+.62*t;walk(A.nova,t,x,z,193,{sp:.75,ph:.2,lean:[-9,0,0],gun:{yaw:193+N(t*3,2)*1.2,pitch:.6+k*1.2,low:0,kick:k}});A.nova.head([0,6,0]);fire(A.nova,t,T3a,[.35,1.6,2.6],300,{sp:.5});
  const e=E.out(t/2.5);cam(L,[lerp(-.75,-1.15,e),lerp(1.10,1.22,e),lerp(-6.35,-6.65,e)],[x+.06,1.36,z],lerp(34,30,e),{ex:.98,shake:.25+.5*k});fill(L,2.2,[1,.82,.66]);shad(L,[x,0,z],5);focus(L,[x,1.5,z],10,12);haze(t,[-2,.4,-11,12,1,5],12,[.66,.5,.46],.14,57);}];
shots.w3b=[2.8,(t,L)=>{F.baseT(L,'dusk');wind(t+84,1.0);const z=ZD(t)+2.6;const ta=ss(.15,.6,t);const g=mecDrag(t+.4,.35,z,{hd:[0,0,0]});A.mec.head([-3-3*Math.sin(t*6)*ss(.7,.9,t)*(1-ss(2.3,2.5,t)),lerp(0,16,ta),0]);mecEyes(1.25,t);kj(flick(t+8),'calm');
  walk(A.nova,t,-2.05+.1*t,-7.4+.6*t,193,{sp:.75,lean:[-9,0,0],gun:{yaw:190,pitch:1,low:0,kick:kickAt(t,T3b)}});fire(A.nova,t,T3b,[.35,1.7,z],330,{sp:.55,nt:1});const m=A.nova.muzzle();
  T3b.forEach((x,i)=>{const u=t-x;if(u<0||u>.6)return;const zz=ZD(x)+2.6,p=[.35+(S(i,71)-.5)*.62,1.25+S(i,72)*.95,zz-.24-S(i,74)*.06],o=[(S(i,75)-.5)*1.6+.3*Math.sign(p[0]-.35),.5+S(i,76)*.8,-.9];F.sparks(p,700+i*5,o,u,{n:11,sp:8,life:.35,w:.011,c:[13,8.5,4]});F.put(5,p,.55,[13,9,5],Math.max(0,1-u/.05),{f:i,r:i*1.7,z:.5});F.tracer([m.x,m.y,m.z],p,u,150,{w:.022});F.tracer(p,add(p,o,14),u-.02,120,{w:.014});});
  drag(t,tt=>[.20,.03,ZD(tt)+.7],[0,.28,-1],61,{n:5,r:22});hurt(A.mec,'UpperArmL',t+6,1.3,31,{c:[12,7,2.4]});
  const e=t/2.8;cam(L,[lerp(-1.05,-.85,e),lerp(1.32,1.45,e),z+lerp(3.25,2.75,e)],[lerp(.30,.34,e),lerp(1.72,1.86,e),z],33,{ex:.95,shake:.16});shad(L,[0,0,z-1.5],7);focus(L,[.35,2.0,z],8,12);}];
/* MECOP flies up to the ship with him */
const carry=(t,p,o)=>{o=o||{};act(A.mec,t,[[0,'dash'],[9,'dash']],p,180,{tilt:[o.ti==null?-14:o.ti,0,Math.sin(t*2)*2]});A.mec.hand('R',{p:[.30,.80,.10],e:[1,.1,.5],f:[0,-1,.1],t:[-.8,0,-.4],c:84});const w=A.mec.pos('WristR'),g=[w.x,w.y-.14,w.z];const sw=Math.sin(t*3.1)*6;
  A.kr.show().pose({p:g,yaw:180+sw,tilt:[176+sw*.5,0,sw],hip:[0,0,0],hr:[0,0,0],sp:[-6,sw,0],hd:[-14,0,sw],fR:{p:[.02,.02,0],r:[-50,0,0],k:[.2,0,-1]},fL:{p:[-.34,.40,-.12],r:[-50,20,0],k:[-.8,.1,-1]},hL:{p:[-.34,1.92,-.14],e:[-1,0,-.2],f:[-.1,1,-.1],t:[1,0,0],c:26},hR:{p:[.36,1.86,-.20],e:[1,0,-.2],f:[.1,1,-.1],t:[-1,0,0],c:30},gun:null});
  for(const s of['L','R']){const q=A.mec.pos('Foot'+s);F.jet([q.x,q.y,q.z],[0,-1,.12],1,t,{l:1.9,w:.26,c:[13,7.5,1.4]});}return g;};F.carry=carry;
shots.w4a=[1.55,(t,L)=>{F.baseT(L,'dusk');wind(t+90,1.6);const z=-6.2+4.3*t,x=-1.0+.25*t;A.nova.show().pose({p:[x,0,z],yaw:184,clip:[['Sprint',t*.94+.1,1]],sp:[-6,0,0],hd:[10,0,0]});if(A.nova.c.gun)A.nova.c.gun.visible=false;
  wash(t+1,[0,0,8],.9,{r0:5,v:-3});cam(L,[x+.62,1.02,z+2.35],[x+.02,1.24,z],36,{ex:.98,shake:.55});fill(L,2,[1,.82,.66]);shad(L,[x,0,z],5);focus(L,[x,1.3,z],8,12);}];
shots.w4b=[3.6,(t,L)=>{F.baseT(L,'dusk');wind(t+92,1.8);const u=t+.35,y=.35+1.15*u+.34*u*u,zz=3.4+.55*u;carry(u,[1.25,y,zz]);kj(flick(t+12)*.9,'calm');
  const sy=13.2+Math.max(0,t-2.2)*1.3;ship2([1.2,sy,17.5+Math.max(0,t-2.4)*2.4],0,-2,Math.sin(t*1.1)*1.4);wash(t,[1.2,0,4],1.1,{r0:2.4});
  const P=[-2.0,0,-.9];act(A.nova,t,[[0,'m:reach'],[1.15,'m:reach'],[1.62,'knees','in'],[2.5,'sink','io'],[3.6,'sink']],P,195,{});A.nova.look([1.2,y+1,zz],t<1.15?.8:.8*(1-ss(1.8,2.6,t)));if(A.nova.c.gun)A.nova.c.gun.visible=false;
  const e=E.io(t/3.6);cam(L,[lerp(-1.25,-1.15,e),lerp(.72,.50,e),lerp(-4.7,-4.05,e)],[lerp(.28,.20,e),lerp(2.05,2.35,ss(0,2.4,t)),4],44,{ex:.98,shake:.28*(1-ss(1,3,t))});fill(L,6);shad(L,[0,0,1],8);L.fade=ss(2.85,3.55,t);L.fcol=[0,0,0];}];
/* ---------- night: MEDIC ---------- */
const HC=[-.72,0,-1.0];   // where BASTION's chest lies
const heal=(t,k,c,o)=>{o=o||{};const g=[1.2,9,4.2];F.glow([c[0],c[1]+.10,c[2]],.85*k,g,.17*(o.g==null?1:o.g));F.glow([c[0],c[1]+.03,c[2]],.26*k,[3,14,7],.36*(o.g==null?1:o.g));F.lamp([c[0],c[1]+.42,c[2]+(o.lz==null?.15:o.lz)],[.34,1,.58],(o.li||7.5)*k*(1+.12*Math.sin(t*9)+.08*Math.sin(t*23)),4.5);
  for(let i=0;i<46;i++){const T0=1.3+S(i,1)*1.1,u=(t+S(i,2)*T0)%T0,q=u/T0,a=S(i,3)*TAU+u*(1.2+S(i,4)*1.6),r=.10+S(i,5)*.62;F.put(0,[c[0]+Math.cos(a)*r*1.5,c[1]-.08+u*.75,c[2]+Math.sin(a)*r*.8],.020+S(i,6)*.024,[2,13,6],Math.sin(q*Math.PI)*.95*k);}
  for(let i=0;i<3;i++){const T0=1.05,u=(t+i/3*T0)%T0,q=u/T0;F.ring&&F.put(4,[c[0],c[1]+.03+q*.10,c[2]],(.25+q*1.9),[1.4,9,4],.5*(1-q)*(1-q)*k,{d:[0,1,0]});}
  for(let i=0;i<10;i++){const p=[c[0]+(S(i,11)-.5)*1.0,c[1]+.1+S(i,12)*.5,c[2]+(S(i,13)-.5)*.5];F.put(2,p,.8,[.14,.55,.32],.055*k,{f:(S(i,14)*60+t*12)%63,r:S(i,15)*6+t*.2});}};F.heal=heal;
const nolan=(k)=>{const g=F.mat.glow;g.color.setRGB(5*k,2.2*k,.7*k);const dm=F.mat.door;dm.emissiveIntensity=.055;dm.color.setScalar(.16);};
const night=(L,t)=>{F.baseT(L,'night');nolan(.85);wind(t,.35);};
// a warm lantern next to the players
const lamp1=(t,p,k)=>F.lamp(p,[1,.56,.22],(k||5)*(1+.05*Math.sin(t*11)+.04*Math.sin(t*23.7)),8);
const bastLie=(t,o)=>{o=o||{};act(A.bast,t,o.k||[[0,'lieB'],[9,'lieB']],[HC[0]-.52,0,HC[2]],90,{});if(A.bast.c.gun)A.bast.c.gun.visible=false;};
const noGun=(...a)=>a.forEach(x=>{if(x.c.gun)x.c.gun.visible=false;});
shots.n1a=[1.5,(t,L)=>{night(L,t+5);const z=-8.4+4.7*t,x=-.7;A.med.show().pose({p:[x,0,z],yaw:181,clip:[['Sprint',t*.98+.2,1]],sp:[-4,0,0],hd:[8,0,0]});noGun(A.med);cam(L,[x+3.5,.66,z+1.35],[x-.1,1.12,z+.42],33,{shake:.42,ex:1.5});F.putMoon(L,15,[.52,.62]);fill(L,5,[.60,.74,1],10);lamp1(t,[x+1.3,1.7,z+1.6],6);shad(L,[x,0,z],5);focus(L,[x,1.2,z],7,11);}];
shots.n1b=[1.9,(t,L)=>{night(L,t+7);bastLie(t);const e=E.out(sat(t/.62)),z=lerp(-3.3,HC[2]-.62,e);act(A.med,t,[[0,'knees'],[.5,'knees'],[.95,'heal','io'],[1.9,'heal']],[HC[0]+.10,0,z],180,{tilt:[lerp(14,0,E.out(sat(t/.7))),0,0]});noGun(A.med);A.med.look([HC[0]+.2,.55,HC[2]+.6],.75*ss(.1,.6,t));
  act(A.nova,t,[[0,'knees'],[.25,'knees'],[.8,'sink','io'],[1.9,'sink']],[HC[0]-1.35-.16*ss(.2,.8,t),0,HC[2]-.35],-104,{});noGun(A.nova);A.nova.look([HC[0]+.1,lerp(1.2,.9,ss(.2,.8,t)),lerp(-3,HC[2]-.6,ss(0,.5,t))],.9);
  for(let i=0;i<16;i++){const u=t-.04*i*.6;if(u>0&&u<1)F.put(6,[HC[0]+.1+(S(i,1)-.5)*.6,.08+u*.3,lerp(-3.1,HC[2]-.6,E.out(sat(i/16)))+.0],.3+u*.9,[.35,.38,.46],.20*(1-u),{f:(S(i,2)*60+t*16)%63,r:i});}
  heal(t,ss(.95,1.6,t),[HC[0],.34,HC[2]]);cam(L,[HC[0]+lerp(1.15,.95,t/1.9),.62,HC[2]+lerp(2.55,2.35,t/1.9)],[HC[0]-.22,.66,HC[2]-.5],40,{shake:.25*(1-ss(.5,1.2,t))+.06});F.putMoon(L,13,[-.27,.66]);fill(L,2.8,[.60,.74,1]);lamp1(t,[HC[0]+2.0,1.5,HC[2]+.4],5);shad(L,[HC[0],0,HC[2]],4);}];
// she works: hands pumping slowly over the chest
const P5=[.20,1.00,1.72,2.12];
shots.n2a=[2.9,(t,L)=>{night(L,t+10);const pr=.5+.5*Math.sin(t*6.4);bastLie(t);act(A.med,t,[[0,'heal'],[1.15,'heal'],[1.35,'press','io'],[1.62,'heal','io'],[2.0,'press','io'],[2.3,'heal','io'],[2.9,'press']],[HC[0]+.06,0,HC[2]-.60],180,{});noGun(A.med);A.med.head([lerp(4,10,pr)+14,0,Math.sin(t*2.3)*3]);
  act(A.nova,t,[[0,'sink'],[2.9,'sink']],[HC[0]-1.5,0,HC[2]-.45],-104,{});noGun(A.nova);A.nova.look([HC[0]+.3,.3,HC[2]],.9);
  const k=.8+.25*pr+.35*ss(1.5,2.6,t);heal(t+2,k,[HC[0]+.02,.36,HC[2]],{li:9,g:.8});
  const e=E.io(t/2.9);cam(L,[HC[0]+lerp(.62,.50,e),lerp(.50,.54,e),HC[2]+lerp(1.12,.92,e)],[HC[0]+.05,lerp(.86,.90,e),HC[2]-.72],36,{ex:1.35,shake:.10});F.putMoon(L,13,[-.62,.70]);fill(L,1.3,[.60,.74,1]);shad(L,[HC[0],0,HC[2]],3.5);focus(L,[HC[0]+.05,1.0,HC[2]-.62],9,12);}];
shots.n2b=[2.9,(t,L)=>{night(L,t+13);const br=Math.sin(t*6.0)*ss(.6,1,t);act(A.bast,t,[[0,'lieB'],[.18,'lieB'],[.52,'sitU','back'],[1.1,'sitN','io'],[2.9,'sitN']],[HC[0]-.52,0,HC[2]],90,{});noGun(A.bast);A.bast.bend([br*2.6,0,0]);A.bast.head([-6+br*3+Math.sin(ss(.2,.6,t)*3.14)*26,Math.sin(t*1.3)*6*ss(1,1.6,t),0]);
  act(A.med,t,[[0,'press'],[.16,'press'],[.55,'knees','back'],[2.9,'knees']],[HC[0]+.10,0,HC[2]-.66-.10*ss(.15,.6,t)],186,{});noGun(A.med);A.med.look([HC[0]-.45,1.0,HC[2]],ss(.2,.7,t));
  act(A.nova,t,[[0,'sink'],[.3,'sink'],[.8,'knees','io'],[2.9,'knees']],[HC[0]-1.22,0,HC[2]-.95],-128,{});noGun(A.nova);A.nova.look([HC[0]-.45,1.0,HC[2]],.9);
  const fl=t<.18?ss(0,.18,t):Math.exp(-(t-.18)*3.4);{const c=A.bast.pos('Chest');heal(t+5,.22+1.0*fl,[lerp(HC[0],c.x-.1,ss(.2,.6,t)),lerp(.36,c.y-.25,ss(.2,.6,t)),c.z+.05],{li:9,g:.8});}if(t>.16){const u=t-.16;F.put(4,[HC[0],.10,HC[2]],.3+u*4.2,[2,12,5.5],.7*Math.max(0,1-u/.55),{d:[0,1,0]});F.sparks([HC[0],.4,HC[2]],77,[0,1,0],u,{n:34,sp:3.6,life:1.1,w:.012,g:-.4,dr:2.4,sprd:1.2,c:[2,12,5]});}
  for(let i=0;i<7;i++){const T=[.9,1.55,2.2][i%3],u=t-T-i*.03;if(u>0&&u<1){const h=A.bast.pos('Head');F.put(2,[h.x-.16-u*.25,h.y+.02+u*.06,h.z+.06],.14+u*.34,[.55,.62,.75],.16*(1-u),{f:(S(i,2)*60+t*14)%63,r:i});}}
  const e=E.out(sat(t/.7));cam(L,[HC[0]-lerp(2.25,2.08,t/2.9),lerp(.62,.74,e),HC[2]+lerp(1.75,1.55,t/2.9)],[HC[0]-.08,lerp(.50,.80,e),HC[2]-.25],35,{ex:1.38,shake:.10+.35*Math.exp(-Math.max(0,t-.2)*5)*(t>.18?1:0)});F.putMoon(L,13,[-.12,.74]);fill(L,2.6,[.60,.74,1]);lamp1(t,[HC[0]-1.5,1.6,HC[2]+1.7],6);shad(L,[HC[0],0,HC[2]],4);}];
// SPECTER wakes against the stone block
const SP=[.55,0,2.35];
shots.n3=[2.7,(t,L)=>{night(L,t+17);act(A.spec,t,[[0,'lieB'],[.10,'lieB'],[.75,'sitN','io5'],[2.7,'sitN']],SP,28,{});noGun(A.spec);const sh=Math.sin(t*9)*Math.exp(-Math.pow((t-1.25)*3.2,2));A.spec.head([ss(.5,1.1,t)*-4+sh*2,sh*22+lerp(0,-10,ss(1.8,2.3,t)),lerp(0,7,ss(.7,1.2,t))]);A.spec.hand('R',{p:[lerp(.10,.09,t),lerp(.72,.94,ss(.9,1.25,t)),lerp(-.05,.03,ss(.9,1.25,t))],e:[1,.3,.1],f:[-.75,.4,.5],t:[-.2,.5,-.7],c:38});
  const k=.5+.5*Math.exp(-t*1.2);heal(t+8,k*.55,[SP[0]-.05,.5,SP[2]-.1],{li:5,g:.6});
  act(A.med,t,[[0,'knees'],[2.7,'knees']],[SP[0]+1.05,0,SP[2]-.55],118,{});noGun(A.med);A.med.look([SP[0],.9,SP[2]],.9);
  const e=E.io(t/2.7);cam(L,[SP[0]-lerp(1.28,1.12,e),lerp(.78,.86,e),SP[2]-lerp(1.95,1.75,e)],[SP[0]+.10,lerp(.60,.74,ss(0,.8,t)),SP[2]-.05],36,{ex:1.42,shake:.08});F.putMoon(L,12,[.66,.74]);fill(L,2.2,[.62,.76,1]);lamp1(t,[SP[0]-1.6,1.5,SP[2]-.2],6.5);shad(L,SP,4);focus(L,[SP[0],.9,SP[2]-.1],7,11);}];
// BASTION on his feet again
shots.n4a=[2.0,(t,L)=>{night(L,t+20);const B=[-.7,0,-1.1];A.bast.show().pose({p:B,yaw:176,clip:[['Idle',t,1]]});noGun(A.bast);A.bast.head([ss(0,.5,t)*-3+2.4*Math.sin(t*5.5)*ss(.25,.4,t),lerp(34,-10,E.io(sat(t/.8))),0]);
  A.med.show().pose({p:[.72,0,-2.1],yaw:196,clip:[['Idle',t+.8,1]]});noGun(A.med);A.med.look([B[0],1.5,B[2]],.8);A.spec.show().pose({p:[-2.05,0,-2.4],yaw:168,clip:[['Idle',t+1.5,1]]});noGun(A.spec);A.spec.look([B[0],1.5,B[2]],.6);
  A.nova.show().pose({p:[-1.72,0,.60],yaw:-30,clip:[['Idle',t,1]],hd:[0,0,0]});noGun(A.nova);
  cam(L,[-1.02,1.52,1.95],[-.72,1.50,-1.1],23.5,{ex:1.42,shake:.09});F.putMoon(L,10,[.50,.70]);fill(L,3.2,[.62,.76,1]);lamp1(t,[.9,1.7,.3],6.5);shad(L,B,4);focus(L,[B[0],1.55,B[2]],8,12);}];
shots.n4b=[3.0,(t,L)=>{night(L,t+22);wind(t+22,.9);const P=[-1.62,0,.95];A.nova.show().pose({p:P,yaw:-28,clip:[['Idle',t,1]]});noGun(A.nova);A.nova.head([lerp(-8,10,ss(1.1,1.7,t)),lerp(-10,26,ss(.95,1.7,t)),0]);
  act(A.bast,t,[[0,'stand'],[3,'stand']],[-.7,0,-1.1],176,{});noGun(A.bast);
  const e=E.io(t/3);cam(L,[P[0]+lerp(.52,.42,e),lerp(1.50,1.46,e),P[2]-lerp(1.55,1.32,e)],[P[0]-.02,lerp(1.50,1.53,e),P[2]],29,{ex:1.42,shake:.07});F.putMoon(L,13,[-.50,.42]);fill(L,1.9,[.66,.78,1]);lamp1(t,[P[0]+1.7,1.6,P[2]-.5],5.5);shad(L,P,4);focus(L,[P[0],1.55,P[2]-.06],9,13);}];
const W5=1.28;
const four=(t,z,yaw,o)=>{o=o||{};[[A.med,-1.80,-.45,.15,-3],[A.nova,-.58,.10,.60,-1],[A.bast,.64,0,.05,2],[A.spec,1.82,-.55,.42,4]].forEach(([a,x,dz,ph,yw])=>{walk(a,t,(yaw?x:-x),z+(yaw?dz:-dz),yaw+yw,{ph,sp:1.0,gun:{yaw:yaw+yw+8,pitch:-4,low:.85}});});};F.four=four;
shots.n5a=[2.6,(t,L)=>{night(L,t+26);wind(t+26,1.3);const z=-6.2+W5*t;four(t,z,180);A.bast.head([2.4*Math.sin(t*5.5)*ss(.3,.45,t)*(1-ss(2.1,2.3,t)),0,0]);A.nova.head([0,lerp(-16,0,ss(1.6,2.3,t)),0]);
  const e=E.io(t/2.6);cam(L,[lerp(.42,.20,e),lerp(.44,.52,e),lerp(-1.5,-.95,e)],[.05,lerp(1.42,1.36,e),z],lerp(38,37,e),{ex:1.5,shake:.14});fill(L,6.5,[.62,.76,1],14);lamp1(t,[2.5,1.2,z+2.0],5);shad(L,[0,0,z],6);
  for(let i=0;i<26;i++){const x=(S(i,1)-.5)*16,zz=-13+S(i,2)*12;F.put(i%2?2:10,[x+Math.sin(t*.3+i)*.6,.25+S(i,3)*.35,zz],3.2+S(i,4)*2.4,[.34,.44,.64],.085*(.6+.4*Math.sin(t*.5+i*2.1)),{f:(S(i,5)*60+t*6)%63,r:S(i,6)*6+t*.04});}}];
shots.n5b=[3.3,(t,L)=>{F.baseT(L,'night2');nolan(.85);F.cover.visible=false;wind(t+30,1.5);const z=3.4+W5*t;four(t+2,z,180);A.nova.head([2.2*Math.sin(t*5.5)*ss(.35,.5,t)*(1-ss(1.8,2,t)),12*Math.sin(t*.9),0]);
  const e=E.io(t/3.3);cam(L,[lerp(-.35,-.15,e),lerp(.38,.62,e),lerp(-3.4,-1.9,e)],[0,lerp(2.25,2.55,e),12],lerp(38,36,e),{ex:1.35,shake:.10});F.putMoon(L,46,[.0,.10],.95);shad(L,[0,0,z-1],8);
  for(let i=0;i<34;i++){const x=(S(i,1)-.5)*18,zz=2+S(i,2)*17;F.put(i%2?2:10,[x+Math.sin(t*.3+i)*.6,.25+S(i,3)*.45,zz],3.0+S(i,4)*2.6,[.40,.52,.74],.10*(.6+.4*Math.sin(t*.5+i*2.1)),{f:(S(i,5)*60+t*6)%63,r:S(i,6)*6+t*.04});}L.fade=ss(2.75,3.25,t);L.fcol=[0,0,0];}];
shots.x1=[4.0,(t,L)=>{F.baseT(L,'desert');const op=lerp(.42,1,E.io(sat(t/2.6)));F.desDoor.forEach(d=>{const s=d.userData.s;d.position.set(s*(6.25+op*12.4),-1.05,0);});
  const k=E.io(sat((t-.2)/3.8)),sy=lerp(19,3.0,k),sz=lerp(-12,0,E.out(sat(t/2.4)));const W=ship2([0,sy,sz],0,lerp(5,0,ss(0,2,t)),Math.sin(t*1.2)*1.5);
  const fl=.92+.08*Math.sin(t*37);F.desLamp.w.color.setRGB(9*fl,8.2*fl,6.6*fl);const bl=Math.pow(.5+.5*Math.sin(t*6.5),3);F.desLamp.r.color.setRGB(.5+12*bl,.08+1.1*bl,.03+.4*bl);F.desBeac.forEach((p,i)=>{F.put(0,p,1.9,[9,.9,.3],.55*bl,{z:.5});});
  F.lamp([0,-2.2,0],[1,.90,.74],46,44);if(t<1.9){const q=F.desSign.position;F.lamp([4.2,2.6,-37.2],[.95,.90,.80],13*(1-ss(1.5,1.9,t)),9);}else F.lamp([-12.5,1.1,-12],[1,.14,.05],26*bl*ss(1.9,2.2,t),14);F.lamp([0,sy-3.4,sz+5.5],[.85,.93,1],9,30);
  for(let i=0;i<9;i++)F.put(0,[(i%3-1)*6.5,1.0+Math.floor(i/3)*3.4,(i%2?1:-1)*3],11,[1.0,.92,.74],.075*(1-Math.floor(i/3)*.26),{z:3});
  for(let i=0;i<30;i++){const T0=2.6+S(i,1)*1.2,u=(t+S(i,2)*T0)%T0,q=u/T0;F.put(i%2?2:10,[(S(i,3)-.5)*OWX+u*.6,-.5+u*3.4,(S(i,4)-.5)*18],3.2+u*2.2,[.95,.86,.70],.10*Math.sin(q*Math.PI),{f:(S(i,5)*60+t*10)%63,r:S(i,6)*6+t*.15});}
  wash(t,[0,0,0],lerp(.45,1.1,ss(.3,2,t)),{r0:15,v:11,c:[.66,.55,.46]});
  // search lights under the ship
  for(const s of[-1,1]){const a=W([-.30,-.30,s*.14]),b=[a[0]+s*1.2,Math.max(-6,a[1]-16),a[2]+4];for(const q of[[2.2,.045],[4.2,.030],[7,.018]])F.beam(a,b,q[0],[1.3,1.5,1.8],q[1]);F.put(0,a,1.1,[9,10,12],.8,{z:.6});}
  F.desSign.position.set(3.15,F.desH(3.15,-33.55)+1.55,-33.72);F.desSign.rotation.set(0,Math.PI,.035);
  const e=E.io(t/4);cam(L,[lerp(5.9,5.2,e),lerp(1.95,4.4,e),lerp(-40.5,-37.6,e)],[lerp(-.6,-.3,e),lerp(6.6,2.6,e),0],lerp(43,39,e),{ex:1.5,shake:.16,fogC:[.030,.045,.085],fogC2:[.07,.10,.17],fogD:.0028,dens:.004,volFar:120});F.putMoon(L,8.5,0,.62,{dir:[1.222,.329],R:700});shad(L,[0,2,-8],34);}];
const OWX=22;
F.T2={hurt,drag,lie,loc,flick,ship2,wash,mecDrag,carry};if(F.rebuild)F.rebuild();
})();
