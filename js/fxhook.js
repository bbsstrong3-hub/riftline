'use strict';
/* ================= puts the VFX engine, the living gun surfaces and the skin recipes into the running game ================= */
(function(){
const V=window.VFX,F=window.SKINFX,G=window.GUNFX;if(!V||!F||!G)return;const T3=THREE,r=V.rnd,TAU=Math.PI*2,B=F.B,FX=F.FX;
window.FXHOOK=1;const n=m=>V.num(m),W=o=>V.world.add(o),SP=V.SPR,mid=(p,h)=>[p[0],p[1]+(h==null?1:h),p[2]];
/* ================= the core going off: every match, the tutorial and guests online draw this one (the old white dome stays as the fallback) ================= */
window.coreBoom=(x,y,z)=>{if(!V.ready)return false;y=y||0;const p=[x,y,z],c=[x,y+1.2,z];try{
  B.flash(c,7,'fire',.2);B.boom([x,y+1.6,z],6.2,'magma',{n:3,life:1.0});
  for(let i=0;i<6;i++){const a=i/6*TAU+r(-.3,.3);B.boom([x+Math.cos(a)*2.7,y+r(.9,2),z+Math.sin(a)*2.7],r(3.6,5.2),'magma',{d:.03+i*.03,n:2,life:r(.85,1.2)});}
  // second wave: the fire climbs instead of going out at once
  for(let i=0;i<6;i++){const a=r(0,TAU);B.boom([x+Math.cos(a)*r(.4,2.2),y+2.6+i*.55,z+Math.sin(a)*r(.4,2.2)],r(4,5.4),'magma',{d:.13+i*.055,n:2,life:r(1.1,1.45),h0:1.3,h1:.9});}
  B.shock(p,14,'fire',{d:.8,w:.2});B.shock(p,18,'dust',{d:1.5,w:.5,add:0,al:.65});
  B.sparks(c,80,15,'fire',{s:.13,life:1.9,g:11,st:.2});
  V.debris('rock','rock',22,[x,y+.8,z],{size:[.10,.30],up:[7,14],out:8,life:[1.8,2.8],em:0x5a0c00,emi:.5,trail:(q,d)=>{W({f:SP.puff2,p:q,s0:d.s*1.3,s1:d.s*3.6,life:.75,lut:'soot',a:.42,fi:0,fo:.8});W({f:SP.dot,p:q,s0:d.s*1.5,s1:.02,life:.22,lut:'fire',add:.4,fi:0});}});
  // what stays: a tall cloud of soot, embers in the air, a burnt floor that still glows
  B.smoke([x,y+1.6,z],12,5.0,'soot',{life:2.0,r:2.2,a:.62,up:1.2,out:2.6,d:.3});V.after(.2,()=>B.smoke([x,y+5,z],10,5.4,'soot',{life:2.2,r:1.6,a:.6,up:1.4,out:1.6,d:.3}));
  B.embers([x,y+.4,z],54,5,'magma',{h:3,d:1.2,life:1.7,s:1.3,add:.15});V.ground('crack',x,y,z,7.5,5,{lut:'magma',par:[5,1,0],heat:.9,rot:r(0,6),order:10});B.glowFloor(p,8,'magma',1.5,.5);
  V.flashAt(x,y+3,z,0xff9a48,6,1.0,28);V.shake(x,z,1.6);
 }catch(e){if(!V._cw){V._cw=1;console.warn('core',e);}}return true;};
/* ================= skin sounds: recorded fire, ice, water, thunder, coins ... (CC0) mixed offline with each skin's own instrument =================
   s0/s1 shot layer, k0-k4 kills 1-5, f0 finisher, d0 draw. One file per three skins, fetched when a skin is first seen; clips are decoded per skin and the oldest are dropped */
const PK=[['magma','sand','frostbite'],['blossom','obsidian','toxic'],['pulse','storm','sf'],['void','voidfire','galaxy'],['gilded','admin','generic'],['dragon','demon','crimson'],['aurora','ocean','celestial'],['halloween','holiday','hunter'],['champions','chiikawa','jacko']];
const SK=window.SKSND={raw:{},buf:{},off:{},pk:{},want:{},used:{},last:{}};const alias=id=>id;
window.RLA_SK=(i,d)=>{Object.assign(SK.raw,d);SK.pk[i]=2;for(const id in SK.want)if(PK[i].includes(id))SK.dec(id);};
SK.dec=id=>{if(!AC||SK.done&&SK.done[id])return;SK.done=SK.done||{};SK.done[id]=1;const L=Object.keys(SK.raw).filter(k=>k.startsWith(id+'_')&&!k.endsWith('_d0'));const next=()=>{const k=L.shift();if(!k||!AC)return;try{const bin=atob(SK.raw[k]),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);const ok=b=>{const x=b.getChannelData(0);let i=0;while(i<x.length&&Math.abs(x[i])<.012)i++;SK.off[k]=Math.max(0,i/b.sampleRate-.0015);SK.buf[k]=b;setTimeout(next,0);};const p=AC.decodeAudioData(u.buffer,ok,()=>setTimeout(next,0));if(p&&p.catch)p.catch(()=>{});}catch(e){setTimeout(next,0);}};next();
  const K=Object.keys(SK.done);if(K.length>9){const old=K.filter(q=>q!==id).sort((a,b)=>(SK.used[a]||0)-(SK.used[b]||0))[0];if(old){delete SK.done[old];for(const k in SK.buf)if(k.startsWith(old+'_'))delete SK.buf[k];}}};
SK.need=id=>{id=alias(id);const i=PK.findIndex(q=>q.includes(id));if(i<0||!AC)return;SK.want[id]=1;SK.used[id]=performance.now();if(SK.pk[i]===2){if(!SK.done||!SK.done[id])SK.dec(id);return;}if(SK.pk[i]===1)return;SK.pk[i]=1;const el=document.createElement('script');el.src=(typeof ASSET_BASE!=='undefined'?ASSET_BASE:'assets/')+'snd_skin'+i+'.js?v=2';el.async=true;el.onerror=()=>{SK.pk[i]=0;};document.head.appendChild(el);};
SK.has=(id,k)=>!!SK.buf[alias(id)+'_'+k];SK.ok=id=>SK.has(id,'f0');
// plays a clip; returns its gain node so a later sound can duck it
SK.run=(id,k,vol,pan,o)=>{id=alias(id);const key=id+'_'+k,b=SK.buf[key];if(!b||!AC||vol<.01)return null;o=o||{};SK.used[id]=performance.now();const s=AC.createBufferSource();s.buffer=b;s.playbackRate.value=o.rate||1;const g=AC.createGain();g.gain.value=vol;let q=s;if(o.lp){const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=o.lp;f.Q.value=.5;q.connect(f);q=f;}q.connect(g);g.connect(outNode(pan));try{s.start(AC.currentTime+(o.delay||0),SK.off[key]||0);}catch(e){return null;}return g;};
const kVol=()=>S().killSnd===false?0:(S().killVol==null?80:S().killVol)/100;
SK.play=(id,kind,e,mine)=>{const w=mine||!e?{vol:1,pan:0,d:0}:spatial(listener(),e.x,e.z,70);if(kind==='fin'){if(SK.lastKill&&mine){try{const t=AC.currentTime,g=SK.lastKill.gain;g.setValueAtTime(g.value,t);g.linearRampToValueAtTime(g.value*.34,t+.12);}catch(_){}}
    SK.run(id,'f0',(id==='champions'||id==='chiikawa'?.72:1)*(mine?1.05*Math.max(.35,kVol()):.75*Math.sqrt(w.vol)),w.pan,{lp:w.d>22?Math.max(1800,12000-w.d*150):0});}};
const st1=shotSound;const LAY={sniper:[.36,.86],marksman:[.32,.93],shotgun:[.32,.90],revolver:[.30,.95],lmg:[.17,.94],smg:[.17,1.08],rifle:[.20,1],pistol:[.21,1.06],knife:[.30,1]};
// some models have a voice of their own; SMX = how much of the real gun stays under the skin's sound, and how strong that sound is
const SHV={sf:{breaker:'s2',hammer:'s3'},celestial:{wasp:'s2',hammer:'s3'},champions:{lance:'s2',hammer:'s3',longbow:'s3',coil:'s3',kestrel:'s3',sparrow:'s3',breaker:'s3',rake:'s3'},jacko:{hammer:'s2',breaker:'s3',rake:'s3'}},
  CKV={pistol:'s0',smg:'s1',rifle:'s2',revolver:'s3',shotgun:'s4',lmg:'s5',sniper:'s6',marksman:'s6'},SMX={sf:[.55,1.9],celestial:[.5,2.1],champions:[.95,1.25],jacko:[.92,1.2]},CKR=[1,1.122,1.26,1.335,1.498],CKL={s0:.47,s1:.40,s2:.56,s3:.54,s4:.80,s5:.57,s6:.88};
shotSound=function(sk,w,vol,pan,dist){const id=sk&&sk.id;if(id&&id!=='default'&&!w.melee&&!w.special&&SK.has(id,'s0')){const far=dist!=null?clamp(dist/55,0,1):0,lp=far>.05?15000-far*12500:0,R1=.97+Math.random()*.06;
    if(id==='chiikawa'){const v=CKV[w.id==='hammer'?'revolver':w.type]||'s2',tune=v==='s1'||v==='s5';SK.run(id,SK.has(id,v)?v:'s0',vol*CKL[v]*(1-far*.45),pan,{rate:tune?CKR[(Math.random()*5)|0]:R1,lp});return;} // toys only, no gun under it
    let v=(SHV[id]||{})[w.id];if(!v||!SK.has(id,v))v=Math.random()<.5?'s0':'s1';const L=LAY[w.type]||LAY.rifle,X=SMX[id]||[1,1];
    st1({id:'default',snd:sk.snd||[1,1]},w,vol*X[0],pan,dist);SK.run(id,v,vol*L[0]*X[1]*(id==='sf'&&v==='s2'?1.4:1)*(w.sup?.7:1)*(1-far*.5),pan,{rate:(SHV[id]&&SHV[id][w.id]?1:L[1])*R1,lp});return;}
  if(id&&id!=='default')SK.need(id);return st1(sk,w,vol,pan,dist);};
const KG=[.76,.81,.87,.94,1.15];const ks0=killSound;
killSound=function(n,skin){const id=alias(skin);n=Math.max(1,n);if(skin&&SK.has(id,'k0')){const i=n<5?n-1:n===5?4:3,v=kVol();if(!v||!AC)return;SK.lastKill=SK.run(id,'k'+i,KG[i]*v,0);return;}if(skin&&skin!=='default')SK.need(id);return ks0(n,skin);};
const ml0=melee;melee=function(e,heavy){const r_=ml0.apply(this,arguments);try{const id=e.skin,lv=skinLvOf(e);if(id&&id!=='default'&&lv>=3&&SK.has(id,'s0')){const w=e===M.me?{vol:1,pan:0}:spatial(listener(),e.x,e.z,24);SK.run(id,heavy?'s1':'s0',w.vol*(heavy?.42:.34),w.pan,{rate:heavy?.86:1});}}catch(_){}return r_;};

V.init();
V.onReady=()=>{ // textures arrived: rebuild whatever was drawn with the plain look
  try{if(typeof vmKey!=='undefined')vmKey='';if(typeof M!=='undefined'&&M&&M.me&&typeof refreshMyVM==='function')refreshMyVM();}catch(e){}
  try{if(window.SHOPPIC&&SHOPPIC.reset)SHOPPIC.reset();}catch(e){}};
if(V.ready)V.onReady();
/* what a skin's kill and finisher will need, read from their own code, so it can be compiled before anyone dies */
const NEED={};const needsOf=id=>{if(NEED[id])return NEED[id];const f=FX[id];if(!f)return [];const t=[f.kill,f.fin].map(q=>q?q.toString():'').join(';')+(id==='admin'?FX.gilded.fin.toString():''),o=[['ground','shock']];for(const m of t.matchAll(/V\.(ground|column|sheet|shell)\('(\w+)'/g))o.push([m[1],m[2]]);for(const m of t.matchAll(/V\.debris\('(\w+)','(\w+)'/g))o.push(['debris',m[1]+'|'+m[2]]);if(/V\.crystals/.test(t))o.push(['crystals','']);if(/V\.bolt/.test(t))o.push(['bolt','']);return NEED[id]=o;};
let warmM=null;const warmSkins=S_=>{if(warmM!==M){warmM=M;V.warmReset();W({p:[0,-60,0],a:0,life:.1,s0:.01});V.beam({a:[0,-60,0],b:[0,-61,0],w0:.01,life:.1,al:0});if(V.vm)V.vm.add({p:[0,-9,0],a:0,life:.1,s0:.001});if(V.vbeams)V.vbeams.add({a:[0,-9,0],b:[0,-9.1,0],w0:.001,life:.1,al:0});}for(const k in S_)for(const q of needsOf(k))V.warm(...q);};
/* ---------- frame ---------- */
let impN=0;const uf=updateFx;updateFx=function(dt){uf(dt);impN=0;try{V.update(dt);}catch(e){if(!updateFx._w){updateFx._w=1;console.warn('vfx',e);}}};
const cf=clearFx;clearFx=function(){cf();try{V.clear();}catch(e){}};
/* ---------- kills ---------- */
const snd=(id,kind,e,mine)=>{id=alias(id);if(SK.ok(id)){SK.play(id,kind,e,mine);return true;}SK.need(id);return false;};
F.snd=snd;
const kf=killFx;killFx=function(id,e){
  if(!V.ready||!e)return kf(id,e);
  if(id==='default'||!F.has(id)){const c=[e.x,(e.y||0)+1.15,e.z];B.sparks(c,12,5,'holy',{s:.06});W({f:SP.glow,p:c,s0:.5,s1:1.1,life:.16,lut:'white',h0:.7,add:.7,a:.6,fi:0});B.smoke(c,2,.8,'dust',{a:.25});return;}
  F.kill(id,e,null);if(id==='champions'&&typeof trophyFx==='function')trophyFx(e,null,false);try{if(curK&&curK!==M.me&&SK.has(id,'k0')){const w=spatial(listener(),e.x,e.z,38);if(w.vol>.03)SK.run(id,'k0',.42*w.vol*Math.max(.3,kVol()),w.pan,{lp:9000});}}catch(_){}};
let curK=null;const ok0=onKill;onKill=function(d){try{curK=entById(d.k);}catch(_){curK=null;}try{return ok0.apply(this,arguments);}finally{curK=null;}};
const TINT={sand:['#c9a46c',1.4,'sand'],obsidian:['#6b3cff',1.2,'crack'],blossom:['#ff8fb8',1.6,'petal'],frostbite:['#9fe8ff',1.6,'frost'],celestial:['#ffe2a0',1.4,'flash'],sf:['#00f0ff',1.2,'scan'],pulse:['#ff3ae0',1.2,'scan'],hunter:['#3fe8c8',1.2,'flash'],magma:['#ff5a1f',1.3,'heat'],void:['#2a0f55',1.6,'void'],voidfire:['#3a0f75',1.6,'void'],gilded:['#ffd770',1.4,'gold'],dragon:['#1d6b58',1.4,'heat'],storm:['#fff27a',.9,'flash'],toxic:['#5aff2a',1.4,'heat'],galaxy:['#3a2c8a',1.6,'void'],demon:['#5a0010',1.5,'void'],crimson:['#5a0010',1.5,'void'],aurora:['#6fffd2',1.6,'petal'],admin:['#ffd34a',1.4,'flash'],ocean:['#1a6aa8',1.4,'frost'],halloween:['#ff7a1a',1.6,'heat'],jacko:['#ff7a1a',1.6,'heat'],holiday:['#ffe8b0',1.4,'flash']};
/* fins that live next to an older show, or replace it */
const tri=(p)=>{ // christmas tree: layered branches with drooping tips, snow on top of each layer, a light string wound round it, bulbs that blink in turn
  const KT=1.28,g=new T3.Group(),col=h=>new T3.Color(h).convertSRGBToLinear();
  const gm=new T3.MeshStandardMaterial({color:col(0x1c6b36),roughness:.85,flatShading:true,side:T3.DoubleSide}),gd=new T3.MeshStandardMaterial({color:col(0x14522a),roughness:.9,flatShading:true,side:T3.DoubleSide}),sm=new T3.MeshStandardMaterial({color:0xeef5ff,roughness:.9,flatShading:true,side:T3.DoubleSide}),tm=new T3.MeshStandardMaterial({color:col(0x5a3a22),roughness:.9});
  const T=new T3.Mesh(new T3.CylinderGeometry(.13,.19,.8,10),tm);T.position.y=.4;g.add(T);
  const skirt=(R,h,N,droop,seed)=>{const c=new T3.ConeGeometry(R,h,N*2,1,true),a=c.attributes.position,tips=c.userData.tips=[];for(let i=0;i<a.count;i++)if(a.getY(i)<0){const an=Math.atan2(a.getZ(i),a.getX(i)),q=Math.round((an/TAU+1)*N*2)%(N*2),tip=q%2===0,k=(tip?1.06:.80)+.07*Math.sin(q*2.7+seed);a.setXYZ(i,a.getX(i)*k,a.getY(i)-(tip?droop:-droop*.6),a.getZ(i)*k);if(tip&&i<a.count-1)tips.push(new T3.Vector3().fromBufferAttribute(a,i));}c.computeVertexNormals();return c;};
  const or_=[],L=[[1.40,1.30,.62],[1.16,1.18,1.18],[.92,1.08,1.72],[.68,.98,2.24],[.44,.92,2.72]];
  L.forEach(([R,h,y],q)=>{const c=new T3.Mesh(skirt(R,h,11-q,.10,q*1.7),q&1?gd:gm);c.position.y=y+h/2;c.rotation.y=q*.9;c.castShadow=true;g.add(c);c.updateMatrix();c.geometry.userData.tips.forEach((v,i)=>{v.applyMatrix4(c.matrix);const rr=.088-q*.008;or_.push([[v.x*.985,v.y-rr*.75,v.z*.985],rr,[0xc01828,0xd8a030,0x2060c0][(i+q)%3]]);});const s=new T3.Mesh(skirt(R*.60,h*.60,11-q,.05,q*2.3),sm);s.position.y=y+h*.72;s.rotation.y=q*.9+.12;g.add(s);});
  const at=u=>{const y=.78+u*2.62,R=1.34*(1-u)+.16,a=u*TAU*4.2;return [Math.cos(a)*R,y,Math.sin(a)*R];};
  const cv=[];for(let i=0;i<=64;i++){const q=at(i/64);cv.push(new T3.Vector3(q[0],q[1]-.05*Math.abs(Math.sin(i*.9)),q[2]));}
  g.add(new T3.Mesh(new T3.TubeGeometry(new T3.CatmullRomCurve3(cv),120,.022,5),new T3.MeshBasicMaterial({color:col(0xffd890)})));
  g.scale.setScalar(.01);g.position.set(p[0],p[1],p[2]);V.run(g,3.5,(o,k,t)=>{const x=Math.min(1,t*2.1)-1,q=KT*(1+2.4*x*x*x+1.4*x*x)*(k>.92?(1-k)/.08:1);o.scale.set(Math.max(.01,q),Math.max(.01,q*(1+.06*Math.sin(t*9)*Math.max(0,1-t))),Math.max(.01,q));});
  // real little bulbs on the string and shiny balls on the branch tips, each set merged into one mesh
  const balls=(L_,mt)=>{const S=new T3.SphereGeometry(1,9,7),sp=S.attributes.position,sn=S.attributes.normal,si=S.index.array,P=[],N=[],C_=[],I=[];for(const [q,R,h] of L_){const b=P.length/3,c=col(h);for(let i=0;i<sp.count;i++){P.push(q[0]+sp.getX(i)*R,q[1]+sp.getY(i)*R,q[2]+sp.getZ(i)*R);N.push(sn.getX(i),sn.getY(i),sn.getZ(i));C_.push(c.r,c.g,c.b);}for(const x of si)I.push(b+x);}
    const G_=new T3.BufferGeometry();G_.setAttribute('position',new T3.Float32BufferAttribute(P,3));G_.setAttribute('normal',new T3.Float32BufferAttribute(N,3));G_.setAttribute('color',new T3.Float32BufferAttribute(C_,3));G_.setIndex(I);g.add(new T3.Mesh(G_,mt));};
  const m=84,BC=[0xffd060,0xff5048,0x58e0ff,0x70ff80,0xff9ad8],BL=['gold','red','cyan','xgreen','candy'],bu=[];for(let i=0;i<m;i++){const q=at((i+.5)/m);bu.push([[q[0]*1.03,q[1]-.05,q[2]*1.03],.05,BC[i%5]]);}
  balls(bu,new T3.MeshBasicMaterial({vertexColors:true}));balls(or_,new T3.MeshStandardMaterial({vertexColors:true,roughness:.22,metalness:.35}));
  for(let i=0;i<m;i++){const q=bu[i][0],k=KT*1.03,P=[p[0]+q[0]*k,p[1]+q[1]*KT,p[2]+q[2]*k],l=BL[i%5];for(let b=0;b<4;b++)W({f:SP.glow,p:P,s0:.34,s1:.72,life:.66,delay:.46+b*.66+(i%3)*.22,lut:l,h0:.80,h1:.66,add:.9,a:.95,fi:.4,fo:.5});}
  const top=mid(p,3.86*KT);W({f:SP.star5,p:top,s0:.1,s1:.95,life:2.75,delay:.45,lut:'gold',h0:1.0,add:.15,rot:0,sp:6,fi:.06,fo:.06});W({f:SP.star2,p:top,s0:.8,s1:3.4,life:2.65,delay:.5,lut:'gold',h0:1,add:.6,rot:0,sp:5,fi:.1});W({f:SP.halo,p:top,s0:.4,s1:2.3,life:2.65,delay:.5,lut:'gold',h0:.7,add:.7,a:.5,sp:5});};
FX.holiday.fin=(p)=>{tri(p);V.ground('frost',p[0],p[1],p[2],5.4,3.6,{lut:'ice',par:[4,0,0],al:.8});B.shock(p,7,'white',{d:.9,w:.4,add:.1});B.glowFloor(p,5,'gold',2.8,.5);V.ground('rays',p[0],p[1],p[2],5,3,{lut:'gold',add:.5,al:.7,lift:.05});
  for(let w=0;w<4;w++)V.after(.3+w*.6,()=>{for(let i=0;i<n(9);i++)W({f:SP.gift,p:mid(p,.4),v:[r(-3.4,3.4),r(5,8),r(-3.4,3.4)],s0:.1,s1:r(.28,.5),life:r(1.3,1.8),g:9,drag:.2,spin:r(-5,5),lut:['xmas','xgreen','gold','cyan'][i%4],h0:r(.8,1.05),fi:.02,fo:.15});});
  for(let i=0;i<n(110);i++)W({f:i%3?SP.flake:SP.flake2,p:[p[0]+r(-4,4),p[1]+r(3,6),p[2]+r(-4,4)],v:[r(-.3,.3),r(-1.2,-.5),r(-.3,.3)],s0:r(.06,.15),life:r(1.8,3),delay:r(0,1.6),tu:r(.1,.35),tf:r(1.5,3),lut:'white',h0:1.05,spin:r(-2,2),fi:.15,fo:.3});F.confetti(mid(p,1),50,{sp:9});V.flashAt(p[0],p[1]+2.6,p[2],0xffe0a0,6,3,18);};
FX.champions.fin=(p)=>{V.ground('rays',p[0],p[1],p[2],6.5,3.6,{lut:'gold',add:.55,al:.9,lift:.05});V.ground('rune',p[0],p[1],p[2],4.2,3.6,{lut:'gold',par:[.4,0,0],heat:1.1,add:.25,lift:.07});B.flames(p,26,3.4,2.4,'gold',{ring:1,life:2.4,d:.8,add:.2});B.shock(p,8,'gold',{d:.9,w:.18});V.column('beam',p[0],p[1],p[2],1.8,2.4,11,3.4,{lut:'gold',par:[11,0,1.6,0],add:.45,heat:.8,al:.40});for(let w=0;w<5;w++)V.after(.1+w*.5,()=>F.confetti(mid(p,1+w*.3),40,{sp:9,out:.8}));B.sparks(mid(p,.5),60,11,'gold',{s:.12,life:1.4});B.embers(p,60,3,'gold',{h:4,d:2.4});V.flashAt(p[0],p[1]+2.6,p[2],0xffd060,8,3,22);};
FX.chiikawa.fin=(p)=>{const c=mid(p,1);for(let w=0;w<6;w++)V.after(w*.42,()=>{for(let i=0;i<n(16);i++){const a=r(0,TAU);W({f:[SP.heart,SP.star5][i&1],p:[p[0]+Math.cos(a)*r(.6,2.6),p[1]+r(.1,.8),p[2]+Math.sin(a)*r(.6,2.6)],v:[r(-.3,.3),r(.8,2.4),r(-.3,.3)],s0:.06,s1:r(.18,.38),life:r(1.1,1.9),drag:.7,rot:r(-.35,.35),tu:.15,tf:3,lut:i&1?'gold':'candy',h0:r(.55,1),h1:.8,fi:.08,fo:.2});}for(let i=0;i<n(4);i++)B.big(V.BIG.lolli,mid(p,.6),.15,r(.6,1.0),r(1.3,1.9),'candy',{v:[r(-3,3),r(4.5,7),r(-3,3)],g:7,drag:.3,spin:r(-3,3),rot:r(-.5,.5),h0:r(.5,.95),h1:.8,fi:.05,fo:.2});});V.ground('rays',p[0],p[1],p[2],5,3.6,{lut:'candy',add:.5,al:.8,lift:.05});B.shock(p,6,'candy',{d:.9,w:.24});V.flashAt(c[0],c[1]+1,c[2],0xffb0d8,5,3,16);};
FX.generic={lut:'holy',col:0xfff0c8,kill(p,e){V.body(e,{lut:'holy',w:[.4,.2,.8,.2],boost:1,over:[0,.2],dis:[.35,.8],dir:-1,edge:.14,eh:.95,hold:true});},
  fin(p){const c=mid(p);V.column('beam',p[0],p[1],p[2],.7,.9,9,1.7,{lut:'holy',par:[9,0,1.6,0],add:.5,heat:.8,al:.6});B.shock(p,5.5,'holy',{d:.8,w:.16});B.flash(c,2.6,'holy',.24);B.embers(p,40,1.1,'holy',{h:1.8,d:1,up:1.4});B.sparks(c,30,7,'holy',{s:.09});B.glowFloor(p,3,'holy',1.4,.6);V.flashAt(c[0],c[1]+.6,c[2],0xfff0c8,5,1.2,14);}};
const ff=finisherFx;finisherFx=function(skin,v,k){
  if(!V.ready||!v)return ff(skin,v,k);const id=F.has(skin)&&FX[skin].fin?skin:skin==='generic'?'generic':null;if(!id)return ff(skin,v,k);const mine=k===M.me;
  if(id==='champions'||id==='chiikawa'){ff(skin,v,k);snd(id,'fin',v,mine);v.dissolve=null;const p=[v.x,v.y||0,v.z];FX[id].kill(p,v,k);FX[id].fin(p,v,k,mine);return;}
  F.finish(id,v,k);
  if(!snd(id,'fin',v,mine)){if(id==='halloween'||id==='jacko'){tone(90,1.2,.12,'sawtooth',45);[523,622,740,622].forEach((f,i)=>setTimeout(()=>tone(f,.25,.05,'triangle'),300+i*180));}else if(id==='generic'){tone(523,.2,.08,'triangle');setTimeout(()=>tone(784,.35,.08,'triangle'),90);}else{tone(110,.9,.16,'sawtooth',50);}}
  if(id==='halloween')setTimeout(()=>{if(M)hwCackle(mine?.7:.35);},1500);
  const t=TINT[id];if(mine&&t)screenTint(...t);else if(mine&&id==='generic')screenTint('#ffffff',.6,'flash');
  if(mine&&!(KS.aceAt&&performance.now()-KS.aceAt<500))bigCallout('라운드 마무리',skin==='generic'?'마지막 적 처치':SKIN(skin).name+' 마무리 연출','fin');};
/* ---------- shots ---------- */
const rec=()=>FXSKIN&&V.ready&&FX[FXSKIN]||null;
const tr=tracer;tracer=function(a,b,color,thick){const f=rec();if(!f||!f.trc||(thick||1)>2.3)return tr(a,b,color,thick);const x=b.x-a.x,y=b.y-a.y,z=b.z-a.z,L=Math.hypot(x,y,z);if(L<.5)return;f.trc([a.x,a.y,a.z],[b.x,b.y,b.z],[x/L,y/L,z/L],L);};
const hole=(p,q)=>{const d=new T3.Mesh(fxGeo('dot'),fxMat(0x0d0b0a,false,.92,{polygonOffset:true,polygonOffsetFactor:-2}));d.position.set(p.x+q[0]*.004,p.y+q[1]*.004,p.z+q[2]*.004);d.lookAt(p.x+q[0],p.y+q[1],p.z+q[2]);d.scale.setScalar(r(.07,.1));scene.add(d);decals.push(d);if(decals.length>60){const o=decals.shift();scene.remove(o);if(o.material)o.material.dispose();}};
const im=impact;impact=function(p,hitBody,color){if(!V.ready)return im(p,hitBody,color);const f=rec(),P=[p.x,p.y,p.z];impN++;
  if(hitBody){if(impN<7)F.hit(f?FXSKIN:'_plain',P);return;}
  const q=F.surf(p,null);const c=camera.matrixWorld.elements;if(q[1]!==1||Math.abs(q[0])+Math.abs(q[2])>0){}hole(p,q);
  if(f&&f.imp){if(impN<5)f.imp(P,q);else if(impN<13)W({f:SP.star,p:[p.x+q[0]*.05,p.y+q[1]*.05,p.z+q[2]*.05],s0:.24,s1:.1,life:.09,lut:f.lut,add:.5,fi:0});return;}
  if(impN>9)return;const col=color||0xffc890; // plain guns: hot chips, a puff of plaster and a spark
  W({f:SP.star,p:[p.x+q[0]*.04,p.y+q[1]*.04,p.z+q[2]*.04],s0:.30,s1:.12,life:.07,lut:'fire',h0:1.05,add:.5,fi:0});W({sheet:1,n:64,p:[p.x+q[0]*.08,p.y+q[1]*.08,p.z+q[2]*.08],v:[q[0]*.7+r(-.15,.15),q[1]*.7+.25,q[2]*.7+r(-.15,.15)],s0:.12,s1:r(.45,.62),life:r(.5,.8),lut:'dust',h0:.85,h1:.75,a:.42,drag:2,fi:.1,fo:.8,er:.3});
  for(let i=0;i<n(3);i++)W({f:SP.spark,mode:1,p:P,v:[q[0]*r(1,4)+r(-2,2),q[1]*r(1,4)+r(-.5,2.6),q[2]*r(1,4)+r(-2,2)],s0:.035,s1:.01,st:.22,as:.5,life:r(.15,.32),lut:'fire',h0:1.1,h1:.6,add:.4,g:9,fi:0});for(let i=0;i<n(2);i++)W({f:SP.bits,p:P,v:[q[0]*r(.6,2)+r(-1,1),q[1]*r(.6,2)+r(.4,2),q[2]*r(.6,2)+r(-1,1)],s0:.05,s1:.09,life:r(.3,.5),lut:'dust',h0:.4,a:.8,g:8,fi:0});};
FX._plain={lut:'red'};
const ownShot=()=>typeof M!=='undefined'&&M&&M.me&&M.me.alive&&vmRGun&&vmReal&&(M.me._fxShot=M.now);
const sfxo=skinFx;let curShooter=null;
skinFx=function(id,where,p,d){const f=V.ready&&FX[id];if(!f)return sfxo(id,where,p,d);if(where!=='muzzle'||!f.muz)return;const P=[p.x,p.y,p.z],D=d?[d.x,d.y,d.z]:[0,0,-1];
  if(curShooter&&curShooter===M.me&&vmRGun&&vmReal){muzOwn(id,f);return;}
  if(d){P[0]-=0;}f.muz(V.world,P,D,false);};
const st0=skinTrail;skinTrail=function(id,a,b){if(V.ready&&FX[id]&&FX[id].trc)return;st0(id,a,b);};
const mz0=muzzleFx;muzzleFx=function(p,d,color){const f=rec();if(f&&f.muz){return;}mz0(p,d,color);};
const fw=fireWeapon;fireWeapon=function(e){curShooter=e;try{return fw.apply(this,arguments);}finally{curShooter=null;FXSKIN=null;}};
/* ---------- safety net: if some graphics card refuses one of the new shaders, nothing may turn invisible because of it: that part goes back to its old look ---------- */
let hT=0;const hSeen=new WeakSet();V.dropped=[];
const rebuildGuns=()=>{vmKey='';if(typeof visMap!=='undefined')visMap.forEach(v=>{const c=v&&v.userData&&v.userData.c;if(c)c.gunKey=null;});};
const plain=m=>{m.onBeforeCompile=T3.Material.prototype.onBeforeCompile;m.customProgramCacheKey=()=>'plain';m.needsUpdate=true;};
const drop=k=>{const ab=window.ABFX&&ABFX.refuse&&ABFX.refuse(k);if(ab)return ab;const gs=/gs2_(\w+)$/.exec(k);
  if(gs){const id=gs[1],o=id.slice(0,-1);if(G.SURF[id])delete G.SURF[id];else if(id.endsWith('o')&&G.OVER[o])delete G.OVER[o];rebuildGuns();return 'gun:'+id;}
  if(/bfx\d$/.test(k)){V.patchBody=()=>null;visMap.forEach(v=>v.traverse(q=>{const L=q.material?(Array.isArray(q.material)?q.material:[q.material]):[];L.forEach(m=>{if(m._bfx)plain(m);});if(v.userData.c)v.userData.c.bfx=null;}));return 'body';}
  if(k.includes('uLay')){for(const q in G.SHELLS)delete G.SHELLS[q];rebuildGuns();return 'shell';}
  if(k.includes('attribute vec4 iA,iB,iC')){V.ready=false;V.load=()=>Promise.resolve(false);V.fails=9;V.clear();[V.world,V.vm,V.beams,V.vbeams].forEach(q=>{if(q&&q.mesh)q.mesh.visible=false;});rebuildGuns();return 'particles';}
  return null;};
const health=dt=>{if((hT-=dt)>0)return;hT=.5;for(const p of renderer.info.programs||[]){if(hSeen.has(p))continue;hSeen.add(p);if(!(p.diagnostics&&p.diagnostics.runnable===false))continue;let w=null;try{w=drop(String(p.cacheKey||''));}catch(e){console.warn('fx drop',e);}V.dropped.push(w||'decor');console.warn('fx: this graphics card cannot run',w||'one decoration');}};
/* ---------- the gun in your hands ---------- */
const _v=new T3.Vector3(),_n=new T3.Vector3();const vp=(g,x,y,z)=>{_v.set(x,y,z).applyMatrix4(g.matrix);return [_v.x,_v.y,_v.z];};
// skin: glows per second, size, ramp, heat, strength
const HALO={magma:[13,.17,'magma',.60,.34],voidfire:[12,.17,'voidfire',.50,.36],demon:[11,.13,'crimsonfire',.52,.34],toxic:[10,.15,'toxic',.58,.26],dragon:[9,.15,'dragon',.58,.26],galaxy:[10,.16,'galaxy',.54,.34],aurora:[10,.17,'aurora',.45,.30],pulse:[10,.15,'neon',.48,.32],void:[9,.16,'void',.56,.34],crimson:[9,.15,'crimson',.54,.32],storm:[8,.16,'storm',.52,.34],celestial:[9,.16,'holy',.55,.24],gilded:[7,.14,'gold',.62,.22],frostbite:[8,.15,'ice',.50,.24],ocean:[8,.15,'ocean',.55,.24],sf:[8,.15,'cyan',.52,.28],halloween:[9,.14,'pumpkin',.56,.30],jacko:[9,.14,'spook',.56,.30],blossom:[7,.15,'blossom',.45,.26],champions:[8,.14,'gold',.62,.26],admin:[8,.14,'gold',.62,.26],obsidian:[7,.13,'obsidian',.60,.28]};let haloT=0;
let sndT=0;let lastGun=null,lastL=null,rev=9,hot=0,lastShot=-9,swing=0,insp=0,left=false;
function muzOwn(id,f){let g=vmRGun;if(vmLGun){left=!left;if(left)g=vmLGun;}g.updateMatrix();const m=g.userData.muzzleV;if(!m)return;const p=vp(g,m.x,m.y,m.z-.01);_n.set(0,0,-1).transformDirection(g.matrix);const ad=M.me._ads||0;if(ad>.6&&W_scope())return;V.vm.k=1-.45*ad;f.muz(ADSV(ad),p,[_n.x,_n.y,_n.z],true);}
const W_scope=()=>{const w=WEAPONS.find(q=>q.id===curWidOf(M.me));return !!(w&&w.scope);};
// aiming: same flash, smaller and dimmer so the sight picture stays clean
const ADSV=ad=>ad<.05?V.vm:{add:o=>{o.s0*=1-.45*ad;if(o.s1!=null)o.s1*=1-.45*ad;o.a=(o.a!=null?o.a:1)*(1-.45*ad);V.vm.add(o);}};
const C={S:null,S2:null,hot:0,ads:0,dt:0,mz:[0,0,0]};let GN_=null,mult=1;
const pick=L=>{const q=L[(Math.random()*L.length)|0];_v.set(q[0],q[1],q[2]).applyMatrix4(GN_.matrix);_n.set(q[3],q[4],q[5]).transformDirection(GN_.matrix);return [[_v.x,_v.y,_v.z],[_n.x,_n.y,_n.z]];};
C.top=()=>pick(GN_.userData.top_);C.bot=()=>pick(GN_.userData.bot_);C.any=()=>pick(GN_.userData.pts);C.q=rate=>{const x=rate*C.dt*V.q*1.25*mult;let c=Math.floor(x);if(Math.random()<x-c)c++;return Math.min(c,6);};
/* blade trail: a ribbon laid through the real path of the edge, burning away from the old end */
const TR={n:0,h:[],mesh:null,N:96};
const trail=()=>{if(TR.mesh)return TR.mesh;const N=TR.N,g=new T3.BufferGeometry(),pos=new T3.BufferAttribute(new Float32Array(N*2*3),3),uv=new T3.BufferAttribute(new Float32Array(N*2*2),2),ix=[];pos.setUsage(T3.DynamicDrawUsage);uv.setUsage(T3.DynamicDrawUsage);for(let i=0;i<N-1;i++){const k=i*2;ix.push(k,k+1,k+2,k+1,k+3,k+2);}g.setAttribute('position',pos);g.setAttribute('uv',uv);g.setIndex(ix);g.setDrawRange(0,0);
  const m=V.smat('varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}','varying vec2 vU;void main(){float a=vU.x,v=vU.y;float n=N(vec2(a*.9-uT*.6+uSeed,v*.55)).r,s=N(vec2(a*.35+uSeed,v*2.6)).g;float ed=smoothstep(.62,1.,v);float A=pow(1.-a,1.35)*smoothstep(.0,.25,v)*(.26+.62*ed+.45*s*v)*smoothstep(a*1.05-.12,a*1.05+.22,n+.18);float I=.46+.34*ed+.26*s+.16*(1.-a);outc(I,A*1.25);}',{lut:'fire',add:.30});
  TR.mesh=new T3.Mesh(g,m);TR.mesh.frustumCulled=false;TR.mesh.renderOrder=58;TR.mesh.visible=false;TR.mesh.userData.keep=true;vmRoot.add(TR.mesh);return TR.mesh;};
const cr=(a,b,c,d,t,o,k)=>{for(let i=0;i<3;i++){const p0=a[i],p1=b[i],p2=c[i],p3=d[i];o[k+i]=.5*((2*p1)+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t*t+(-p0+3*p1-3*p2+p3)*t*t*t);}};
const trailTick=(g,f,e,dt)=>{const H=TR.h,LF=.20,on=e.swingT>0;for(const q of H)q.t+=dt;while(H.length&&H[H.length-1].t>LF)H.pop();const u=g.userData;
  if(on&&u.pts){if(!u.blade){let tip=u.pts[0],zm=9,zM=-9;for(const q of u.pts){if(q[2]<zm){zm=q[2];tip=q;}if(q[2]>zM)zM=q[2];}const zb=zm+(zM-zm)*.52;let bx=0,by=0,c=0;for(const q of u.pts)if(Math.abs(q[2]-zb)<.05){bx+=q[0];by+=q[1];c++;}u.blade=[[tip[0],tip[1],zm-.012],[c?bx/c:tip[0],c?by/c:tip[1],zb]];}
    g.updateMatrix();const a=vp(g,...u.blade[0]),b=vp(g,...u.blade[1]);H.unshift({a,b,t:0});if(f.lut)for(let i=0;i<n(2);i++)V.vm.add({f:SP.dot,p:[a[0]+r(-.01,.01),a[1]+r(-.01,.01),a[2]+r(-.01,.01)],v:[r(-.1,.1),r(-.02,.16),r(-.1,.1)],s0:r(.012,.024),s1:.003,life:r(.25,.55),lut:f.lut,h0:1.1,h1:.55,add:.3,g:.25,fi:0});}
  const m=trail();if(H.length<3||!f){m.visible=false;return;}m.visible=true;m.material.uniforms.uT.value=V.t;m.material.uniforms.uRow.value=V.lutRow(f.lut||'white');const P=m.geometry.attributes.position.array,U=m.geometry.attributes.uv.array;let k=0;const S=Math.min(6,Math.floor((TR.N-1)/(H.length-1)));
  for(let i=0;i<H.length-1&&k<TR.N;i++)for(let j=0;j<S&&k<TR.N;j++){const t=j/S,p0=H[Math.max(0,i-1)],p1=H[i],p2=H[i+1],p3=H[Math.min(H.length-1,i+2)];cr(p0.b,p1.b,p2.b,p3.b,t,P,k*6);cr(p0.a,p1.a,p2.a,p3.a,t,P,k*6+3);const ag=Math.min(1,(p1.t+(p2.t-p1.t)*t)/LF);U[k*4]=ag;U[k*4+1]=0;U[k*4+2]=ag;U[k*4+3]=1;k++;}
  m.geometry.attributes.position.needsUpdate=true;m.geometry.attributes.uv.needsUpdate=true;m.geometry.setDrawRange(0,Math.max(0,(k-1)*6));};
V.tick=dt=>{
  health(dt);
  G.u.uHot.value=0;if(typeof M==='undefined'||!M||!M.me)return;const e=M.me,g=vmRGun;if(!g||!vmReal){lastGun=null;return;}
  if(g!==lastGun){lastGun=g;rev=0;hot=0;lastShot=e._lastShotT!=null?e._lastShotT:-9;}
  if(e.swapT>0&&e.swapT>(e._pSwap||0)+.02)rev=0;e._pSwap=e.swapT;if(e.inspectT>0&&!insp)rev=0;insp=e.inspectT>0;
  if((sndT-=dt)<=0){sndT=1.2;const S_={};for(const q of M.ents)if(q.skin&&q.skin!=='default')S_[q.skin]=1;if(M.demo)S_[M.demo.sid]=1;S_.generic=1;for(const k in S_)SK.need(k);warmSkins(S_);
    // the two finishers that bring a model with them: fetch it as soon as anyone in the match has the skin, not when it is already playing
    if(typeof loadAsset==='function'){if(S_.champions)loadAsset('fx_trophy');if(S_.chiikawa)loadAsset('fx_ck_trio');}}V.warmTick(M.phase==='buy'||M.demo||M.now<4?1:5);
  const u=g.userData,id=u.fxId,f=id&&FX[id],lv=u.fxLv||1;rev+=dt/.6;G.u.uRev.value=lv>=2?.34-rev*1.45:9;
  if(e._lastShotT!=null&&e._lastShotT!==lastShot){const w=WEAPONS.find(q=>q.id===curWidOf(e))||{};lastShot=e._lastShotT;if(M.now-lastShot<.4)hot=Math.min(1,hot+(w.auto?.85/Math.max(8,w.mag*.55||8):.34));}else if(M.now-lastShot>.30)hot=Math.max(0,hot-dt*.60);
  const ads=e._ads||0;G.u.uAds.value=ads;G.u.uHot.value=lv>=4?hot:hot*.45;vmFlash.visible=!(f&&f.muz);
  if(u.type==='knife'&&u.vis!=='kunai'&&f&&f.lut&&lv>=2)trailTick(g,f,e,dt);else if(TR.mesh&&TR.mesh.visible){TR.mesh.visible=false;TR.h.length=0;}
  if(!f||!f.amb||!u.pts||!vmRoot.visible||!g.visible||!e.alive||(e.scoped&&W_scope()))return;
  // light spilling round the silhouette: soft glows set just behind the gun
  {const hl=HALO[id];if(hl&&u.pts&&V.q>.5&&!(e.scoped&&W_scope())&&vmRoot.visible&&g.visible&&e.alive){haloT+=dt*hl[0]*(1+(lv>=4?hot:0)*.9)*(1-ads*.7);while(haloT>1){haloT--;g.updateMatrix();GN_=g;const a=C.any()[0],l=Math.hypot(...a)||1,k=1+.05/l;V.vm.add({f:SP.glow,p:[a[0]*k,a[1]*k,a[2]*k],s0:hl[1]*.7,s1:hl[1]*r(.9,1.3),life:r(.45,.8),lut:hl[2]||f.lut,h0:hl[3]||.62,h1:hl[3]||.62,add:.85,a:hl[4]||.30,fi:.4,fo:.6});}}}
  const gs=vmLGun&&vmLGun.userData.pts?[g,vmLGun]:[g];for(const q of gs){q.updateMatrix();GN_=q;mult=(1-ads*.80)*(rev<1?2.6:1)/gs.length;C.S=V.vm;C.S2=V.vbeams;C.hot=lv>=4?hot:hot*.4;C.ads=ads;C.dt=dt;const m=u.muzzleV;C.mz=m?vp(q,m.x,m.y,m.z):[0,0,-.6];try{f.amb(C);}catch(err){if(!V._aw){V._aw=1;console.warn('amb',err);}}}};
})();
