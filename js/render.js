'use strict';
/* ================= RENDER: scene, map visuals, guns, humanoids, viewmodel, fx, lobby, cards ================= */
const canvas=$('c');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
let pixelRatio=Math.min(window.devicePixelRatio||1,1.5);
renderer.setPixelRatio(pixelRatio);
renderer.outputEncoding=THREE.sRGBEncoding;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(78,1,0.03,300);
camera.rotation.order='YXZ';scene.add(camera);
const hemi=new THREE.HemisphereLight(0xffffff,0x444444,1);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffffff,.7);sun.position.set(30,50,22);scene.add(sun);scene.add(sun.target);
function setQuality(q){pixelRatio=Math.min(window.devicePixelRatio||1,q==='low'?.75:q==='high'?2:1.25);renderer.setPixelRatio(pixelRatio);resize();if(typeof visMapId!=='undefined'&&visMapId&&typeof buildMapVisual==='function'){const id=visMapId;buildMapVisual(id,true);}}
function resize(){renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();lobbyCam.aspect=innerWidth/innerHeight;lobbyCam.updateProjectionMatrix();if(typeof vmCam!=='undefined'){vmCam.aspect=innerWidth/innerHeight;vmCam.updateProjectionMatrix();}}
const V3=(x,y,z)=>new THREE.Vector3(x,y,z);
function disposeObj(o){if(!o)return;o.traverse(c=>{if(c.geometry&&!c.geometry._shared)c.geometry.dispose();if(c.material){const ms=Array.isArray(c.material)?c.material:[c.material];ms.forEach(m=>{if(m.map&&!m.map._shared)m.map.dispose();if(!m._shared)m.dispose();});}});if(o.parent)o.parent.remove(o);}

/* map visuals: see mapvis.js */
/* ---------- gun models ---------- */
function gunModel(wid,skinId,forVM){
  const w=W(wid),sk=SKIN(skinId);
  const body=sk.body!=null?sk.body:0x2b3036,dark=sk.dark!=null?sk.dark:0x1a1d21,mid=sk.mid!=null?sk.mid:0x3a4148,acc_=sk.accent!=null?sk.accent:w.accent;
  const g=new THREE.Group();const accMats=[],spin=[],embers=[];
  const M=(c,opt)=>{opt=opt||{};const m=new THREE.MeshLambertMaterial({color:c,transparent:!!opt.op,opacity:opt.op||1});
    if(opt.glow){m.emissive=new THREE.Color(opt.glowC||c);m.emissiveIntensity=opt.gi||.7;if(opt.pulse)accMats.push(m);}if(forVM)m.depthTest=false;return m;};
  const mB=M(body),mD=M(dark),mM=M(mid),mA=M(acc_,{glow:sk.glow||sk.id==='default',gi:sk.glow?.7:.25,pulse:true});
  const put=(geo,m,x,y,z,rx,ry,rz)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.rotation.set(rx||0,ry||0,rz||0);if(forVM)o.renderOrder=999;g.add(o);return o;};
  const add=(sx,sy,sz,x,y,z,m)=>put(new THREE.BoxGeometry(sx,sy,sz),m,x,y,z);
  let mz=-.3,top=.06,bz=-.15,len=.6,fore=-.3;
  switch(w.type){
    case 'pistol':add(.06,.08,.3,0,0,-.1,mB);add(.05,.13,.07,0,-.09,0,mD);add(.062,.015,.22,0,.045,-.1,mA);add(.03,.03,.05,0,0,-.27,mD);mz=-.3;top=.05;bz=-.1;len=.3;fore=-.02;break;
    case 'revolver':add(.06,.09,.18,0,0,-.02,mB);add(.05,.14,.07,0,-.1,.06,mD);add(.08,.075,.08,0,0,-.09,mM);add(.04,.04,.28,0,.02,-.24,mD);add(.042,.012,.26,0,.045,-.24,mA);mz=-.4;top=.05;bz=-.15;len=.4;fore=-.02;break;
    case 'smg':add(.07,.09,.4,0,0,-.12,mB);add(.04,.18,.06,0,-.12,-.12,mD);add(.05,.12,.06,0,-.09,.04,mD);add(.05,.06,.14,0,0,.14,mM);add(.03,.03,.12,0,.01,-.38,mD);add(.072,.016,.3,0,.053,-.12,mA);mz=-.45;bz=-.12;len=.5;fore=-.24;break;
    case 'shotgun':add(.08,.1,.32,0,0,0,mB);add(.045,.045,.55,0,.02,-.42,mD);add(.07,.06,.18,0,-.03,-.36,mA);add(.06,.1,.22,0,-.02,.25,mM);add(.05,.12,.06,0,-.1,.06,mD);mz=-.7;bz=-.2;len=.8;fore=-.36;break;
    case 'sniper':add(.07,.1,.55,0,0,-.1,mB);add(.035,.035,.45,0,.02,-.6,mD);add(.06,.06,.26,0,.1,-.08,mD);add(.07,.02,.03,0,.1,-.18,mA);add(.07,.02,.03,0,.1,.02,mA);add(.06,.12,.24,0,-.01,.28,mM);add(.04,.14,.07,0,-.11,-.08,mD);add(.072,.014,.3,0,.058,-.25,mA);mz=-.83;top=.13;bz=-.15;len=.9;fore=-.32;break;
    case 'marksman':add(.07,.1,.5,0,0,-.12,mB);add(.035,.035,.3,0,.02,-.5,mD);add(.05,.05,.16,0,.09,-.1,mD);add(.06,.015,.04,0,.09,-.19,mA);add(.06,.11,.22,0,-.01,.22,mM);add(.04,.15,.06,0,-.11,-.12,mD);add(.072,.014,.28,0,.056,-.2,mA);mz=-.66;top=.11;bz=-.14;len=.75;fore=-.3;break;
    case 'lmg':add(.09,.12,.6,0,0,-.12,mB);add(.045,.045,.36,0,.02,-.6,mD);add(.1,.12,.12,0,-.1,-.12,mD);add(.06,.12,.22,0,-.01,.25,mM);add(.05,.14,.07,0,-.11,.04,mD);add(.092,.02,.36,0,.07,-.15,mA);add(.02,.08,.02,.03,-.1,-.62,mD);add(.02,.08,.02,-.03,-.1,-.62,mD);mz=-.8;top=.08;bz=-.15;len=.85;fore=-.38;break;
    case 'knife':{
      const bc=sk.blade!=null?sk.blade:0xc9d0d6;const mBl=M(bc,{op:sk.bladeGlass?.7:0,glow:!!sk.bladeGlow,gi:.9,pulse:!!sk.bladeGlow});
      add(.036,.042,.13,0,0,.06,mD);add(.08,.014,.02,0,0,-.01,mA);put(new THREE.BoxGeometry(.012,.05,.3),mBl,0,.005,-.17);
      put(new THREE.ConeGeometry(.026,.08,4),mBl,0,.005,-.36,-Math.PI/2,Math.PI/4,0);add(.04,.046,.02,0,0,.13,mA);mz=-.4;top=.03;bz=-.17;len=.35;fore=0;break;}
    default:add(.07,.1,.62,0,0,-.15,mB);add(.05,.14,.08,0,-.1,.02,mD);add(.06,.12,.2,0,-.01,.22,mM);add(.035,.035,.32,0,.02,-.6,mD);add(.075,.02,.3,0,.06,-.15,mA);add(.05,.05,.1,0,.09,-.05,mD);add(.045,.16,.07,0,-.12,-.18,mD);mz=-.78;fore=-.36;
  }
  const knife=w.type==='knife';
  switch(sk.id){
    case 'sand':{const cloth=M(0x8a6a44),strap=M(0x5a4128);
      for(let i=0;i<3;i++)put(new THREE.TorusGeometry(knife?.03:.05,.012,6,12),cloth,0,knife?0:.01,bz+mz*.25-i*.05);
      put(new THREE.BoxGeometry(.012,.12,.03),strap,.04,-.08,bz+mz*.25,0,0,.3);
      if(!knife){put(new THREE.BoxGeometry(.05,.05,.04),strap,.05,-.14,.02);put(new THREE.BoxGeometry(.004,.06,.004),M(0x3a2a18),.05,-.09,.02);}break;}
    case 'obsidian':{const cr=M(0x2a1f45,{glow:true,glowC:0x6b3cff,gi:.5,pulse:true});
      const n=knife?3:5;for(let i=0;i<n;i++){const s=new THREE.OctahedronGeometry(1,0);s.scale(.022,.06+i%2*.03,.022);put(s,cr,(i%2?.03:-.03),top+.02,bz-len*.4+i*len/n,0,0,(i%2?-.4:.4));}
      add(.002,.012,len*.9,.04,0,bz,M(0x9b6bff,{glow:true,gi:1}));add(.002,.012,len*.9,-.04,0,bz,M(0x9b6bff,{glow:true,gi:1}));break;}
    case 'blossom':{const pet=M(0xffb3cc),cen=M(0xffe28a),str=M(0x8a5a6a);
      const fx_=.06,fy=-.2,fz=knife?.1:.02;put(new THREE.BoxGeometry(.004,.1,.004),str,fx_,-.14,fz);
      for(let i=0;i<5;i++){const a=i/5*Math.PI*2;const p=new THREE.SphereGeometry(.018,8,6);p.scale(1,1,.4);put(p,pet,fx_+Math.cos(a)*.022,fy+Math.sin(a)*.022,fz);}
      put(new THREE.SphereGeometry(.012,8,6),cen,fx_,fy,fz);
      for(let i=0;i<4;i++){const p=new THREE.SphereGeometry(.014,6,4);p.scale(1,.3,1);put(p,pet,(i%2?.025:-.02),top,bz-len*.3+i*len*.2,0,i,0);}break;}
    case 'frostbite':{const ice=M(0xbfefff,{op:.75,glow:true,glowC:0x6fd6ff,gi:.6});
      const n=knife?3:6;for(let i=0;i<n;i++){const c=new THREE.ConeGeometry(.016,.07+(i%3)*.03,5);put(c,ice,(i%2?.025:-.025),top+.03,bz-len*.4+i*len/n,(i%2?.3:-.3),0,(i%2?-.5:.5));}
      if(!knife)for(let i=0;i<3;i++)put(new THREE.OctahedronGeometry(.02,0),ice,(i-1)*.025,.03,mz+.04,i,i,0);break;}
    case 'pulse':{const ringM=M(0x00f0ff,{glow:true,gi:1});
      for(let i=0;i<(knife?2:3);i++){const r=put(new THREE.TorusGeometry(knife?.045:.07,.004,6,24),ringM,0,knife?0:.01,bz+mz*.3-i*.09);spin.push([r,i%2?1:-1]);}
      if(!knife){const holo=put(new THREE.PlaneGeometry(.06,.04),M(0x00f0ff,{op:.4,glow:true,gi:1}),0,top+.06,bz+.05);holo.material.side=THREE.DoubleSide;add(.074,.004,len*.8,0,top-.005,bz,ringM);}break;}
    case 'magma':{const rock=M(0x241310),lava=M(0xff5a1f,{glow:true,gi:1,pulse:true});
      const n=knife?2:4;for(let i=0;i<n;i++){put(new THREE.DodecahedronGeometry(.032,0),rock,(i%2?.035:-.035),top-.01,bz-len*.3+i*len/n*.8,i,i*2,0);put(new THREE.DodecahedronGeometry(.02,0),lava,(i%2?.04:-.04),top-.005,bz-len*.3+i*len/n*.8);}
      for(let i=0;i<6;i++){const e=put(new THREE.BoxGeometry(.008,.008,.008),M(0xffa040,{op:.99,glow:true,gi:1}),rand(-.03,.03),top,bz+rand(-len/2,len/2));embers.push([e,Math.random()]);}break;}
    case 'void':{const orbM=new THREE.MeshBasicMaterial({color:0x000000});if(forVM)orbM.depthTest=false;
      const orb=put(new THREE.SphereGeometry(knife?.025:.035,16,12),orbM,knife?.05:.07,knife?-.05:-.12,knife?.12:.1);
      const disk=put(new THREE.TorusGeometry(knife?.04:.055,.006,6,28),M(0x8a5cff,{glow:true,gi:1,pulse:true}),orb.position.x,orb.position.y,orb.position.z,1.2,0,0);spin.push([disk,1.5]);
      add(.003,.003,len*.8,0,top,bz,M(0x8a5cff,{glow:true,gi:1}));break;}
    case 'gilded':{const gold=M(0xffd770,{glow:true,glowC:0xb88d24,gi:.3}),gem=M(0xff2050,{glow:true,gi:.8});
      for(let i=0;i<2;i++)put(new THREE.TorusGeometry(knife?.035:.058,.008,6,16),gold,0,knife?0:.005,bz-len*.2+i*len*.35);
      if(!knife)for(let i=0;i<6;i++){const a=i/6*Math.PI*2;put(new THREE.ConeGeometry(.008,.03,4),gold,Math.cos(a)*.03,.02+Math.sin(a)*.03,mz-.01,-Math.PI/2,0,0);}
      put(new THREE.OctahedronGeometry(.018,0),gem,.04,0,knife?.06:bz+.1);break;}
    case 'dragon':{const horn=M(0xd8f5e8),scale=M(0x1d6b58),eye=M(0xff3020,{glow:true,gi:1,pulse:true});
      const hz=knife?-.12:mz+.06;
      put(new THREE.ConeGeometry(.012,.09,5),horn,.025,top+.03,hz+.03,.9,0,-.3);put(new THREE.ConeGeometry(.012,.09,5),horn,-.025,top+.03,hz+.03,.9,0,.3);
      put(new THREE.SphereGeometry(.009,8,6),eye,.035,top-.01,hz);put(new THREE.SphereGeometry(.009,8,6),eye,-.035,top-.01,hz);
      if(!knife)put(new THREE.ConeGeometry(.045,.1,6),scale,0,.01,mz+.02,-Math.PI/2,0,0);
      const n=knife?4:7;for(let i=0;i<n;i++)put(new THREE.BoxGeometry(.026,.026,.026),scale,(i%2?.03:-.03),top-.01,bz-len*.35+i*len*.7/n,Math.PI/4,0,Math.PI/4);break;}
  }
  g.userData={muzzle:mz,accMats,anim:!!sk.anim,spin,embers,top,bz,len,fore,type:w.type};
  return g;
}
function animGun(gun,t){
  if(!gun)return;const u=gun.userData;if(u._scout&&typeof scoutTick==='function')scoutTick(gun,t);
  if(u.anim)u.accMats.forEach(m=>m.emissiveIntensity=.5+Math.sin(t*5)*.45);
  u.spin.forEach(s=>{s[0].rotation.z+=.05*s[1];});
  u.embers.forEach(e=>{if(!e[0])return;e[1]=(e[1]+.012)%1;e[0].position.y=u.top+e[1]*.12;e[0].material.opacity=1-e[1];e[0].scale.setScalar(1-e[1]*.6);});
}

/* ---------- humanoid agents ---------- */
const TEAMC={red:0xff4f7b,blue:0x4fa8ff};
function makeHumanoid(look,opt){
  opt=opt||{};
  const mats={},matList=[];
  const L=(c,basic)=>{const k=c+(basic?'b':'');if(mats[k])return mats[k];const m=basic?new THREE.MeshBasicMaterial({color:c}):new THREE.MeshLambertMaterial({color:c,emissive:0x000000});m.userData.base=c;mats[k]=m;matList.push(m);return m;};
  const G=()=>new THREE.Group();
  const mesh=(geo,m,x,y,z,parent,part)=>{const o=new THREE.Mesh(geo,m);o.position.set(x||0,y||0,z||0);parent.add(o);if(part)o.userData.part=part;return o;};
  const cyl=(r,h,seg)=>{const g=new THREE.CylinderGeometry(r,r*.92,h,seg||10);g.translate(0,-h/2,0);return g;};
  const bld=look.build||1;
  const acc=new Set(look.acc||[]);
  const skinM=L(look.skin),topM=L(look.top),top2M=L(look.top2),botM=L(look.bottom),shoeM=L(look.shoe),hairM=L(look.hair.c),glowM=L(look.glow,true);
  const tipM=look.hair.tip!=null?L(look.hair.tip):hairM;
  const gloveM=acc.has('gloves')?L(0x1b1d22):skinM;
  const sleeveM=acc.has('sleeveless')?skinM:topM;
  const root=G();root.rotation.order='YXZ';
  const hips=G();hips.position.y=.95;root.add(hips);
  mesh(new THREE.BoxGeometry(.34*bld,.16,.21),botM,0,0,0,hips,'body');
  if(acc.has('belt'))mesh(new THREE.BoxGeometry(.36*bld,.05,.23),top2M,0,.06,0,hips);
  if(acc.has('coat')){mesh(new THREE.BoxGeometry(.36*bld,.42,.03),topM,0,-.2,.12,hips);mesh(new THREE.BoxGeometry(.2*bld,.36,.03),topM,-.09,-.18,-.115,hips);mesh(new THREE.BoxGeometry(.2*bld,.36,.03),topM,.09,-.18,-.115,hips);}
  const torso=G();torso.position.y=.08;hips.add(torso);
  mesh(new THREE.CylinderGeometry(.15*bld,.16*bld,.22,10),topM,0,.11,0,torso,'body');
  const chest=mesh(new THREE.BoxGeometry(.42*bld,.3,.23),topM,0,.33,0,torso,'body');
  mesh(new THREE.BoxGeometry(.43*bld,.05,.24),top2M,0,.3,0,torso);
  if(acc.has('emblem'))mesh(new THREE.CircleGeometry(.04,16),glowM,0,.38,-.117,torso).rotation.y=Math.PI;
  if(acc.has('glowlines')){mesh(new THREE.BoxGeometry(.012,.26,.01),glowM,.08,.34,-.118,torso);mesh(new THREE.BoxGeometry(.012,.26,.01),glowM,-.08,.34,-.118,torso);}
  if(acc.has('strap')){const s=mesh(new THREE.BoxGeometry(.05,.44,.25),top2M,0,.3,0,torso);s.rotation.z=.75;}
  if(acc.has('backpack'))mesh(new THREE.BoxGeometry(.3*bld,.34,.14),botM,0,.3,.18,torso);
  let cape=null;
  if(acc.has('cape')){const cg=new THREE.BoxGeometry(.44*bld,.78,.02);cg.translate(0,-.39,0);cape=mesh(cg,L(look.top2),0,.47,.13,torso);}
  mesh(cyl(.055,.09),skinM,0,.55,0,torso);
  if(acc.has('scarf'))mesh(new THREE.TorusGeometry(.085,.035,6,14),top2M,0,.5,0,torso).rotation.x=Math.PI/2;
  // head
  const head=G();head.position.y=.56;torso.add(head);
  const hm=new THREE.SphereGeometry(.12,14,12);hm.scale(1,1.12,1.04);
  mesh(hm,skinM,0,.1,0,head,'head');
  const eyeM=acc.has('eyesGlow')?glowM:L(0x111418);
  mesh(new THREE.BoxGeometry(.035,.022,.02),eyeM,-.042,.115,-.115,head);mesh(new THREE.BoxGeometry(.035,.022,.02),eyeM,.042,.115,-.115,head);
  const cap=(r,y,tl)=>{const g=new THREE.SphereGeometry(r,14,8,0,Math.PI*2,0,tl||Math.PI*.5);return mesh(g,hairM,0,y,0,head);};
  switch(look.hair.s){
    case 'spiky':cap(.13,.11,Math.PI*.55);for(let i=0;i<7;i++){const a=(i/7-.5)*2.2;const c=mesh(new THREE.ConeGeometry(.035,.12,5),i%2?tipM:hairM,Math.sin(a)*.08,.22+Math.cos(a)*.02,.02+Math.cos(a)*.05,head);c.rotation.set(-.5+Math.cos(a)*.3,0,-a*.4);}break;
    case 'long':cap(.13,.1,Math.PI*.6);mesh(new THREE.BoxGeometry(.24,.34,.07),hairM,0,-.04,.08,head);{const p=mesh(cyl(.04,.3),hairM,0,.16,.14,head);p.rotation.x=.4;}break;
    case 'bun':cap(.13,.1,Math.PI*.55);mesh(new THREE.SphereGeometry(.065,10,8),hairM,0,.24,.08,head);mesh(new THREE.TorusGeometry(.066,.012,6,14),tipM,0,.24,.08,head).rotation.x=1.2;break;
    case 'mohawk':cap(.124,.1,Math.PI*.42);for(let i=0;i<6;i++)mesh(new THREE.BoxGeometry(.03,.09+Math.sin(i/5*Math.PI)*.06,.05),hairM,0,.24,-.08+i*.04,head);break;
    case 'hood':{const g=new THREE.SphereGeometry(.165,16,12,-Math.PI/2+.75,Math.PI*2-1.5,0,Math.PI*.78);mesh(g,hairM,0,.1,.015,head);break;}
    case 'helmet':{mesh(new THREE.SphereGeometry(.15,16,10,0,Math.PI*2,0,Math.PI*.55),hairM,0,.1,0,head);mesh(new THREE.BoxGeometry(.24,.03,.06),top2M,0,.1,-.13,head);mesh(new THREE.BoxGeometry(.03,.12,.12),hairM,-.145,.06,0,head);mesh(new THREE.BoxGeometry(.03,.12,.12),hairM,.145,.06,0,head);break;}
    case 'cap':{cap(.13,.1,Math.PI*.5);const b=mesh(new THREE.BoxGeometry(.2,.015,.12),tipM,0,.17,-.14,head);b.rotation.x=-.12;break;}
    case 'bob':cap(.14,.08,Math.PI*.62);mesh(new THREE.BoxGeometry(.06,.16,.16),hairM,-.12,.04,.02,head);mesh(new THREE.BoxGeometry(.06,.16,.16),hairM,.12,.04,.02,head);break;
    case 'twin':cap(.13,.1,Math.PI*.55);[-1,1].forEach(s=>{mesh(new THREE.SphereGeometry(.05,10,8),hairM,s*.13,.2,.04,head);const t=mesh(cyl(.03,.26),tipM,s*.15,.18,.06,head);t.rotation.z=s*.25;});break;
    default:cap(.124,.1,Math.PI*.45);
  }
  if(acc.has('goggles')){mesh(new THREE.BoxGeometry(.25,.035,.25),L(0x15171b),0,.18,0,head);[-1,1].forEach(s=>mesh(new THREE.CylinderGeometry(.03,.03,.03,10),glowM,s*.05,.18,-.12,head).rotation.x=Math.PI/2);}
  if(acc.has('visor'))mesh(new THREE.BoxGeometry(.2,.045,.03),glowM,0,.12,-.122,head);
  if(acc.has('mask'))mesh(new THREE.BoxGeometry(.17,.1,.05),L(0x15161c),0,.04,-.1,head);
  if(acc.has('headset')){mesh(new THREE.TorusGeometry(.14,.012,6,16,Math.PI),L(0x22272e),0,.12,0,head);[-1,1].forEach(s=>mesh(new THREE.CylinderGeometry(.04,.04,.03,10),top2M,s*.135,.1,0,head).rotation.z=Math.PI/2);}
  if(acc.has('horns'))[-1,1].forEach(s=>{const h=mesh(new THREE.ConeGeometry(.025,.12,6),glowM,s*.08,.26,.0,head);h.rotation.z=-s*.5;});
  // arms
  const arm=(side)=>{
    const sh=G();sh.position.set(side*.25*bld,.43,0);torso.add(sh);
    mesh(new THREE.SphereGeometry(.06,8,6),sleeveM,0,0,0,sh,'body');
    if(acc.has('pads'))mesh(new THREE.BoxGeometry(.17,.08,.2),top2M,side*.02,.05,0,sh);
    mesh(cyl(.056,.28),sleeveM,0,0,0,sh,'body');
    if(side<0)mesh(new THREE.CylinderGeometry(.062,.062,.05,10),L(opt.team?TEAMC[opt.team]:look.top2,!!opt.team),0,-.1,0,sh);
    const el=G();el.position.y=-.28;sh.add(el);
    mesh(cyl(.048,.25),acc.has('sleeveless')?skinM:(acc.has('coat')?topM:sleeveM),0,0,0,el,'body');
    const hand=mesh(new THREE.BoxGeometry(.07,.09,.06),gloveM,0,-.29,0,el,'body');
    return {sh,el,hand};
  };
  const aR=arm(1),aL=arm(-1);
  const leg=(side)=>{
    const hp=G();hp.position.set(side*.1*bld,-.04,0);hips.add(hp);
    mesh(cyl(.078,.45),botM,0,0,0,hp,'legs');
    const kn=G();kn.position.y=-.45;hp.add(kn);
    mesh(cyl(.064,.42),botM,0,0,0,kn,'legs');
    mesh(new THREE.BoxGeometry(.11,.09,.22),shoeM,0,-.45,-.035,kn,'legs');
    return {hp,kn};
  };
  const lL=leg(-1),lR=leg(1);
  const gunHold=G();torso.add(gunHold);
  root.userData.h={root,hips,torso,head,chest,aR,aL,lL,lR,gunHold,cape,mats:matList,phase:Math.random()*6,gun:null,gunKey:'',flashT:0,look};
  return root;
}
// pose state: {spd, crouch(0..1), air, pitch, fireT, reloadK(-1 none/0..1), throwT, dead(0..1 progress), hitT, wtype, t}
const ARMPOSE={
  rifle:{gun:[.1,.3,-.3],R:[1.22,.25,-.05,.42],L:[1.42,-.6,.2,.55]},
  smg:{gun:[.1,.31,-.28],R:[1.2,.25,-.05,.45],L:[1.38,-.62,.2,.6]},
  lmg:{gun:[.1,.27,-.27],R:[1.12,.28,-.05,.45],L:[1.35,-.6,.2,.62]},
  shotgun:{gun:[.1,.3,-.28],R:[1.22,.25,-.05,.42],L:[1.42,-.6,.2,.55]},
  sniper:{gun:[.1,.31,-.27],R:[1.2,.25,-.05,.42],L:[1.45,-.58,.2,.5]},
  marksman:{gun:[.1,.31,-.28],R:[1.2,.25,-.05,.42],L:[1.43,-.6,.2,.52]},
  pistol:{gun:[.05,.36,-.44],R:[1.45,.18,0,.1],L:[1.42,-.42,.15,.2]},
  revolver:{gun:[.05,.36,-.44],R:[1.45,.18,0,.1],L:[1.42,-.42,.15,.2]},
  knife:{gun:[.2,.18,-.36],R:[.95,.1,-.1,.7],L:[.25,0,.15,.3]}
};
function setHeldGun(model,wid,skin){
  const h=model.userData.h;const key=wid+'|'+skin;if(h.gunKey===key)return;h.gunKey=key;
  if(h.gun)disposeObj(h.gun);h.gun=gunModel(wid,skin,false);h.gunHold.add(h.gun);h.wtype=W(wid).type;
}
function poseHumanoid(model,s,dt){
  const h=model.userData.h;
  const k=Math.min(1,dt*12);
  const spd=s.spd||0,run=clamp(spd/6.6,0,1),cr=s.crouch||0;
  h.phase+=dt*(2.2+spd*1.55)*(spd>.3?1:0);
  const ph=h.phase,amp=run*.8*(1-cr*.5);
  const P=ARMPOSE[h.wtype||'rifle']||ARMPOSE.rifle;
  if(s.dead>0){
    const d=Math.min(1,s.dead);const e=1-Math.pow(1-d,3);
    model.rotation.x=e*1.48;model.position.y=(s.y||0)-e*.05;
    h.lL.hp.rotation.x=e*.4;h.lR.hp.rotation.x=e*.2;h.lL.kn.rotation.x=-e*.6;h.lR.kn.rotation.x=-e*.3;
    h.aR.sh.rotation.set(e*2.6,0,e*.4);h.aL.sh.rotation.set(e*2.4,0,-e*.5);h.aR.el.rotation.x=0;h.aL.el.rotation.x=0;
    h.torso.rotation.set(0,0,0);h.head.rotation.set(-e*.3,e*.4,0);
    if(h.gun)h.gun.visible=d<.3;
    return;
  }
  model.rotation.x=0;if(h.gun)h.gun.visible=true;
  // legs
  let tl=Math.sin(ph)*amp,tr=-Math.sin(ph)*amp;
  let kl=-Math.max(0,Math.sin(ph+1.3))*amp*1.25,kr=-Math.max(0,Math.sin(ph+1.3+Math.PI))*amp*1.25;
  let hy=.95+Math.abs(Math.sin(ph))*.035*run;
  if(cr>0){tl=lerp(tl,1.15,cr);tr=lerp(tr,1.0,cr);kl=lerp(kl,-1.95,cr);kr=lerp(kr,-1.8,cr);hy=lerp(hy,.6,cr);}
  if(s.air){tl=lerp(tl,.7,.7);tr=lerp(tr,.2,.7);kl=lerp(kl,-1.1,.7);kr=lerp(kr,-.6,.7);}
  h.lL.hp.rotation.x+= (tl-h.lL.hp.rotation.x)*k;h.lR.hp.rotation.x+=(tr-h.lR.hp.rotation.x)*k;
  h.lL.kn.rotation.x+=(kl-h.lL.kn.rotation.x)*k;h.lR.kn.rotation.x+=(kr-h.lR.kn.rotation.x)*k;
  h.hips.position.y+=(hy-h.hips.position.y)*k;
  // torso: lean into run, follow aim pitch, idle breathing
  const pitch=clamp(s.pitch||0,-1.1,1.1);
  const breathe=Math.sin((s.t||0)*2.1+h.phase*.1)*.012;
  h.torso.rotation.x=pitch*.45-run*.12+cr*.18+(s.hitT>0?-s.hitT*.6:0);
  h.torso.rotation.y=Math.sin(ph)*run*.12;
  h.torso.rotation.z=s.hitT>0?Math.sin(s.hitT*30)*.08:0;
  h.chest.scale.y=1+breathe;
  h.head.rotation.x=pitch*.5;
  // arms and gun
  let gx=P.gun[0],gy=P.gun[1],gz=P.gun[2];
  const fire=s.fireT>0?s.fireT:0;gz+=fire*.05;
  let R=P.R.slice(),Lp=P.L.slice();
  if(s.reloadK>=0){const r=Math.sin(s.reloadK*Math.PI);Lp[0]=lerp(Lp[0],.5,r);Lp[1]=lerp(Lp[1],-.2,r);Lp[3]=lerp(Lp[3],1.2,r);gy-=r*.05;}
  if(s.throwT>0){const t=s.throwT;R=[lerp(R[0],2.8,t),.1,-.2,lerp(R[3],.6,t)];}
  if(s.unarmed){R=[Math.sin(ph)*amp*.8,0,-.05,.3];Lp=[-Math.sin(ph)*amp*.8,0,.05,.3];}
  h.aR.sh.rotation.set(R[0],R[1],R[2]);h.aR.el.rotation.x=R[3];
  h.aL.sh.rotation.set(Lp[0],Lp[1],Lp[2]);h.aL.el.rotation.x=Lp[3];
  h.gunHold.position.set(gx,gy,gz);h.gunHold.rotation.set(s.reloadK>=0?Math.sin(s.reloadK*Math.PI)*.5:0,0,s.reloadK>=0?-Math.sin(s.reloadK*Math.PI)*.3:0);
  if(h.wtype==='knife')h.gunHold.rotation.set(-.3,.2,0);
  if(h.cape)h.cape.rotation.x=.12+run*.5+Math.sin((s.t||0)*3)*.04;
  // hit flash
  if(h.flashT>0){h.flashT-=dt;const on=h.flashT>0;h.mats.forEach(m=>{if(m.emissive)m.emissive.setHex(on?0x661a2a:0x000000);});}
  if(h.gun)animGun(h.gun,s.t||0);
}
function flashModel(model){if(model&&model.userData.h){model.userData.h.flashT=.09;}}

/* ---------- nameplates & markers ---------- */
function nameSprite(text,color){
  const c=document.createElement('canvas');c.width=256;c.height=48;const g=c.getContext('2d');
  g.font='600 26px "Chakra Petch", sans-serif';g.textAlign='center';g.textBaseline='middle';
  g.lineWidth=5;g.strokeStyle='rgba(0,0,0,.75)';g.strokeText(text,128,24);g.fillStyle=color;g.fillText(text,128,24);
  const t=new THREE.CanvasTexture(c);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthTest:false,transparent:true}));
  s.scale.set(1.3,.24,1);s.renderOrder=997;return s;
}
const markTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.fillStyle='#ff4f7b';g.translate(32,32);g.rotate(Math.PI/4);g.fillRect(-14,-14,28,28);g.fillStyle='#fff';g.fillRect(-5,-5,10,10);const t=new THREE.CanvasTexture(c);t._shared=true;return t;})();

/* ---------- viewmodel with arms ---------- */
const vm=new THREE.Group();camera.add(vm);
let vmGun=null,vmKey='',vmArms=null;
/* textured fx: Kenney Particle Pack (CC0) packed into one atlas */
const FXA={tex:null,geo:{}};
function fxTex(){if(!FXA.tex){FXA.tex=new THREE.TextureLoader().load('assets/fx_atlas.png');FXA.tex._shared=true;}return FXA.tex;}
const FXC={flame:0,flame2:1,star:2,glint:3,smoke:4,smoke2:5,smoke3:6,dirt:7,trace:8,flare:9,dot:10,scorch:11};
function fxGeo(cell,ax){const key=cell+'|'+(ax||'');if(FXA.geo[key])return FXA.geo[key];
  const g=new THREE.PlaneGeometry(1,1);const c=FXC[cell],u0=(c%4)/4,v0=1-(Math.floor(c/4)+1)/4;const uv=g.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,u0+uv.getX(i)*.25,v0+uv.getY(i)*.25);
  if(ax==='flame'){g.translate(0,.4,0);g.rotateX(-Math.PI/2);} // flame tip -> -Z, base at the origin
  else if(ax==='trace'){g.rotateX(Math.PI/2);g.translate(0,0,.5);} // streak along +Z from 0 to 1
  g._shared=true;FXA.geo[key]=g;return g;}
function fxMat(color,add,op,o){return new THREE.MeshBasicMaterial(Object.assign({map:fxTex(),color,transparent:true,opacity:op==null?1:op,blending:add===false?THREE.NormalBlending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide},o||{}));}
// star-shaped front flash + two crossed flame tongues along the barrel; they all share one material so a single opacity drives them
function makeMuzzleFlash(size,len,o){const m=new THREE.Mesh(fxGeo('star'),fxMat(0xffd27a,true,0,o));m.scale.setScalar(size);
  for(let i=0;i<2;i++){const f=new THREE.Mesh(fxGeo(i?'flame2':'flame','flame'),m.material);f.scale.set(.75,1,len/size);f.rotation.z=i*Math.PI/2;f.renderOrder=m.renderOrder;m.add(f);}
  return m;}
const flash=makeMuzzleFlash(.2,.38,{depthTest:false});
flash.renderOrder=1000;vm.add(flash);
const flashLight=new THREE.PointLight(0xffc36b,0,8);camera.add(flashLight);flashLight.position.set(.2,-.1,-.8);
const _ua=new THREE.Vector3(0,1,0);
function limb(group,a,b,r,mat){
  const d=new THREE.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]);const len=d.length();
  const g=new THREE.CylinderGeometry(r,r*.9,len,10);const m=new THREE.Mesh(g,mat);
  m.position.set((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);m.quaternion.setFromUnitVectors(_ua,d.normalize());m.renderOrder=998;group.add(m);return m;
}
let vmReal=false,vmRGun=null,vmLGun=null,vmKnifeL=null,vmArmsAgent='';
const vmFlash=makeMuzzleFlash(.15,.3,{fog:false});
vmFlash.renderOrder=5;vmFlash.children.forEach(c=>c.renderOrder=5);
const vmFlashLight=new THREE.PointLight(0xffc36b,0,3);
function refreshVM(wid,skin,agentId){
  const real=vmArmsReady()&&haveGun(wid);
  const key=wid+'|'+skin+'|'+agentId+'|'+real+'|'+haveChar(agentId)+'|'+skinModelReady(wid,skin)+'|'+skinModelReady('knife','halloween');if(key===vmKey)return;vmKey=key;
  disposeObj(vmGun);disposeObj(vmArms);vmGun=null;vmArms=null;
  if(vmRGun){vmRGun.remove(vmFlash);vmRGun.remove(vmFlashLight);gloveDetach(vmRGun);if(vmRGun.userData.gloveObj)disposeObj(vmRGun.userData.gloveObj);disposeObj(vmRGun);vmRGun=null;}if(vmLGun){vmRoot.remove(vmLGun);disposeObj(vmLGun);vmLGun=null;}if(vmKnifeL){vmRoot.remove(vmKnifeL);disposeObj(vmKnifeL);vmKnifeL=null;}
  vmReal=real;
  if(real){
    if(vmArmsAgent!==agentId+haveChar(agentId)||!vmA){makeVMArms(agentId);vmArmsAgent=agentId+haveChar(agentId);}
    vmRGun=buildGun(wid,skin,true,skinLv(skin,wid));vmRoot.add(vmRGun);if(W(wid).dual){vmLGun=buildGun(wid,skin,true,skinLv(skin,wid));vmRoot.add(vmLGun);}else if(AGENTS.some(a=>a.id===agentId&&a.oneHand)&&!W(wid).melee){vmKnifeL=buildGun('knife','halloween',true,4);if(vmKnifeL)vmRoot.add(vmKnifeL);}vmRGun.add(vmFlash);vmFlash.position.copy(vmRGun.userData.muzzleV).add(new THREE.Vector3(0,0,-.04));vmRGun.add(vmFlashLight);vmFlashLight.position.copy(vmFlash.position);
    const sk=skinLv(skin,wid)>=2?SKIN(skin):SKIN('default');vmFlash.material.color.setHex(sk.flash||0xffd27a);vmFlashLight.color.setHex(sk.flash||0xffc36b);flash.material.color.setHex(sk.flash||0xffd27a);flashLight.color.setHex(sk.flash||0xffc36b);
    flash.visible=false;return;
  }
  flash.visible=true;
  vmGun=gunModel(wid,skin,true);vm.add(vmGun);
  const look=AG(agentId).look,acc=new Set(look.acc);
  const sleeve=new THREE.MeshLambertMaterial({color:acc.has('sleeveless')?look.skin:look.top,depthTest:false});
  const cuff=new THREE.MeshLambertMaterial({color:look.top2,depthTest:false});
  const hand=new THREE.MeshLambertMaterial({color:acc.has('gloves')?0x1b1d22:look.skin,depthTest:false});
  vmArms=new THREE.Group();vm.add(vmArms);
  const u=vmGun.userData;
  // right hand on the grip, forearm running back toward the lower right corner
  const rh=[0.005,-.085,u.type==='knife'?.06:.02];
  limb(vmArms,rh,[.11,-.3,.34],.042,sleeve);limb(vmArms,[.08,-.24,.25],[.11,-.3,.34],.05,sleeve);
  const rc=new THREE.Mesh(new THREE.CylinderGeometry(.046,.046,.04,10),cuff);rc.position.set(.03,-.15,.12);rc.quaternion.setFromUnitVectors(_ua,new THREE.Vector3(.1,-.21,.32).normalize());rc.renderOrder=998;vmArms.add(rc);
  const rhm=new THREE.Mesh(new THREE.BoxGeometry(.06,.08,.07),hand);rhm.position.set(rh[0],rh[1],rh[2]);rhm.renderOrder=998;vmArms.add(rhm);
  if(u.type!=='knife'){
    const lh=[-.01,-.05,u.fore];
    limb(vmArms,lh,[-.24,-.32,.22],.04,sleeve);
    const lhm=new THREE.Mesh(new THREE.BoxGeometry(.065,.07,.08),hand);lhm.position.set(lh[0]-.01,lh[1],lh[2]);lhm.renderOrder=998;vmArms.add(lhm);
  }
  const sk=SKIN(skin);flash.material.color.setHex(sk.flash||0xffd27a);flashLight.color.setHex(sk.flash||0xffc36b);
}

/* ---------- fx ---------- */
const fx=[],parts=[];
const trGeo=new THREE.BoxGeometry(.03,.03,1);trGeo.translate(0,0,.5);trGeo._shared=true;
const sparkGeo=new THREE.SphereGeometry(.09,6,4);sparkGeo._shared=true;
const impGeo=new THREE.BoxGeometry(.07,.07,.07);impGeo._shared=true;
const impMat=new THREE.MeshBasicMaterial({color:0x1d1a17});impMat._shared=true;
const decals=[];
function tracer(a,b,color,thick){
  const A=V3(a.x,a.y,a.z),B=V3(b.x,b.y,b.z);
  if(thick>3){ // ability beams keep the solid bar
    const m=new THREE.Mesh(trGeo,new THREE.MeshBasicMaterial({color,transparent:true,opacity:.85,blending:THREE.AdditiveBlending,depthWrite:false}));
    m.position.copy(A);m.scale.set(thick,thick,Math.max(.01,A.distanceTo(B)));m.lookAt(B);scene.add(m);fx.push({m,life:.25,max:.25,shared:true});return;}
  // a short glowing streak that flies down the bullet path (Kenney trace texture)
  const dist=Math.max(.05,A.distanceTo(B)),spd=dist<8?160:420,len=Math.min(dist,2.2+(thick||1)*.6),w=.035*(thick||1);
  const g=new THREE.Group();g.position.copy(A);g.lookAt(B);const mat=fxMat(color,true,.95);
  const core=new THREE.Group();core.scale.z=.01;g.add(core);
  for(let i=0;i<2;i++){const p=new THREE.Mesh(fxGeo('trace','trace'),mat);p.scale.set(w*4,1,1);p.rotation.z=i*Math.PI/2;core.add(p);}
  scene.add(g);const life=Math.max(.06,dist/spd+.04);
  fx.push({m:g,life,max:life,shared:true,upd:(f)=>{const t=f.max-f.life,head=Math.min(dist,t*spd+len*.5),tail=Math.max(0,head-len);
    core.position.z=tail;core.scale.z=Math.max(.01,head-tail);mat.opacity=head>=dist?Math.max(0,f.life/.04)*.9:.95;}});
}
function fxCam(){return camera.getWorldQuaternion(new THREE.Quaternion());}
// one camera-facing textured quad with its own little life: grows from s0 to s1, drifts by vy, fades
function fxQuad(cell,color,add,p,s0,s1,life,op,vy,o){const m=new THREE.Mesh(fxGeo(cell),fxMat(color,add,op));m.position.set(p.x,p.y,p.z);m.quaternion.copy(o&&o.q||fxCam());m.rotateZ(Math.random()*6.28);m.scale.setScalar(s0);scene.add(m);
  fx.push({m,life,max:life,shared:true,upd:(f,dt)=>{const k=1-f.life/f.max;m.scale.setScalar(s0+(s1-s0)*(1-(1-k)*(1-k)));if(vy)m.position.y+=vy*dt;m.material.opacity=op*(o&&o.hold?Math.min(1,f.life/(f.max*.6)):f.life/f.max);}});return m;}
const PSHELL=new THREE.CylinderGeometry(.0045,.0045,.022,6);PSHELL._shared=true;
function impact(p,hitBody,color){
  const cq=fxCam();if(FXSKIN)skinFx(FXSKIN,'impact',p,null);
  if(!hitBody){ // bullet hole (soft dark disc facing where it was seen from) + dust, chips and a few sparks
    const d=new THREE.Mesh(fxGeo('dot'),fxMat(0x0d0b0a,false,.9,{polygonOffset:true,polygonOffsetFactor:-2}));d.quaternion.copy(cq);d.scale.setScalar(rand(.07,.1));d.position.set(p.x,p.y,p.z);scene.add(d);decals.push(d);
    if(decals.length>60){const o=decals.shift();scene.remove(o);if(o.material)o.material.dispose();}
    fxQuad('glint',color||0xffd9a0,true,p,.12,.42,.09,1,0,{q:cq});
    fxQuad('scorch',color||0xffc890,true,p,.08,.3,.07,.8,0,{q:cq});
    fxQuad(Math.random()<.5?'smoke':'smoke2',0xa89c8c,false,p,.12,.6,rand(.5,.8),.38,.35,{q:cq,hold:1});
    for(let i=0;i<3;i++)particle(PG.box,0x5a5048,rand(.012,.022),p,[rand(-1.4,1.4),rand(.8,2.6),rand(-1.4,1.4)],{g:9,life:rand(.4,.7)});
    if(Math.random()<.6)for(let i=0;i<3;i++)particle(PG.box,0xffd27a,.008,p,[rand(-3,3),rand(1,4),rand(-3,3)],{g:12,add:true,life:rand(.15,.3)});}
  else{ // stylized hit flash on bodies
    fxQuad('star',0xff6b91,true,p,.15,.5,.12,1,0,{q:cq});
    fxQuad('smoke3',0xff8aa8,false,p,.1,.45,.3,.45,.2,{q:cq});}
}
// a free-flying textured particle: velocity, gravity, drag, spin, grows from s0 to s1 and fades
function fxP(cell,color,add,p,v,s0,s1,life,op,o){o=o||{};const m=new THREE.Mesh(fxGeo(cell),fxMat(color,add,op));m.position.set(p.x,p.y,p.z);m.quaternion.copy(fxCam());m.rotateZ(Math.random()*6.28);m.scale.setScalar(s0);scene.add(m);
  const vel=new THREE.Vector3(v[0],v[1],v[2]),g=o.g||0,dr=o.drag||0,spin=o.spin||0,tw=o.twinkle||0;
  fx.push({m,life,max:life,shared:true,upd:(f,dt)=>{const k=1-f.life/f.max;vel.y-=g*dt;if(dr)vel.multiplyScalar(Math.max(0,1-dr*dt));if(o.flutter){vel.x+=Math.sin(f.life*9+o.flutter)*dt*.8;vel.z+=Math.cos(f.life*7+o.flutter)*dt*.8;}
    m.position.addScaledVector(vel,dt);if(spin)m.rotateZ(spin*dt);m.scale.setScalar(s0+(s1-s0)*k);let a=op*(1-k)*(k<.1?k/.1:1);if(tw)a*=.55+.45*Math.sin(f.life*tw);m.material.opacity=Math.max(0,a);}});return m;}
const R3=(a)=>[(Math.random()-.5)*a,(Math.random()-.5)*a,(Math.random()-.5)*a];
// every skin's shots carry its theme: what comes out of the muzzle, what the bullet leaves behind, what bursts where it lands
const SKIN_GFX={
  sand:{c:[0xd9b77a,0xfff0c8],m:'dust',i:'dust'},obsidian:{c:[0x3a2a4a,0xb07bff],m:'shards',i:'shards'},blossom:{c:[0xff8fc0,0xffd6ea],m:'petals',i:'petals',t:'petals'},
  frostbite:{c:[0x9fe6ff,0xffffff],m:'frost',i:'ice',t:'snow'},pulse:{c:[0x35f0ff,0xff3df2],m:'neon',i:'rings'},sf:{c:[0x4ae0ff,0xffffff],m:'neon',i:'rings',t:'embers'},celestial:{c:[0xffe2a0,0x9ab8ff],m:'neon',i:'rings',t:'embers'},hunter:{c:[0xff8a2a,0xffd080],m:'fire',i:'embers',t:'embers'},magma:{c:[0xff6a1a,0xffd060],m:'fire',i:'embers',t:'embers'},
  void:{c:[0x7a2cff,0x14051f],m:'void',i:'void'},demon:{c:[0xff1a3a,0x3a0012],m:'void',i:'void',t:'embers'},voidfire:{c:[0xb36bff,0x3a0a6a],m:'fire',i:'void',t:'embers'},gilded:{c:[0xffd36a,0xfff2c0],m:'gold',i:'gold',t:'gold'},dragon:{c:[0x3cf0c8,0x2a7bff],m:'fire',i:'embers',t:'embers'},
  storm:{c:[0x9fd0ff,0xffffff],m:'zap',i:'zap'},toxic:{c:[0x8cff3a,0x2fbf3a],m:'goo',i:'bubbles',t:'bubbles'},galaxy:{c:[0xc8a0ff,0xffffff],m:'stars',i:'stars',t:'stars'},
  crimson:{c:[0xff2a3a,0x5a0010],m:'wisps',i:'wisps'},aurora:{c:[0x6affc8,0xb07bff],m:'aurora',i:'aurora',t:'aurora'},ocean:{c:[0x3aa8ff,0xbfeaff],m:'water',i:'splash',t:'bubbles'},
  admin:{c:[0x6af0ff,0xffffff],m:'glitch',i:'glitch'},champions:{c:[0xffd36a,0xff2a3a],m:'gold',i:'confetti',t:'gold'},halloween:{c:[0xff8a1a,0x9b3cff],m:'spook',i:'spook',t:'embers'},
  jacko:{c:[0xff8a1a,0x2a0a3a],m:'spook',i:'void'},holiday:{c:[0xff3344,0x3cff7a],m:'snow',i:'gifts',t:'snow'},chiikawa:{c:[0xffa6c9,0xffffff],m:'petals',i:'hearts'}};
function skinFx(id,where,p,d){const G=SKIN_GFX[id];if(!G)return;const kind=where==='muzzle'?G.m:where==='impact'?G.i:G.t;if(!kind)return;const [c1,c2]=G.c;const pc=()=>Math.random()<.5?c1:c2;
  const fw=d?[d.x,d.y,d.z]:[0,0,0],n=where==='muzzle'?1:where==='trail'?.5:1.2;const N=k=>Math.max(1,Math.round(k*n));
  const along=(sp)=>[fw[0]*sp+(Math.random()-.5)*.8,fw[1]*sp+(Math.random()-.5)*.8+.3,fw[2]*sp+(Math.random()-.5)*.8];
  switch(kind){
    case 'dust':for(let i=0;i<N(4);i++)fxP('smoke2',c1,false,p,along(1.2),.05,.3,rand(.5,.9),.35,{drag:3});break;
    case 'shards':for(let i=0;i<N(5);i++)fxP('glint',pc(),true,p,R3(5),.05,.02,rand(.25,.45),1,{g:6,spin:12});break;
    case 'petals':for(let i=0;i<N(5);i++)fxP('dot',pc(),false,p,[...R3(1.6)].map((v,k)=>k===1?Math.abs(v)+.4:v),.035,.03,rand(.9,1.5),.95,{g:.8,drag:1.5,flutter:Math.random()*6,spin:4});break;
    case 'frost':fxP('smoke',c2,false,p,along(.6),.06,.35,.6,.45,{drag:2});for(let i=0;i<N(4);i++)fxP('glint',c1,true,p,R3(3),.04,.01,rand(.3,.5),1,{g:2});break;
    case 'ice':for(let i=0;i<N(6);i++)fxP('glint',pc(),true,p,[...R3(4)].map((v,k)=>k===1?Math.abs(v)+1:v),.05,.02,rand(.4,.7),1,{g:9,spin:10});fxP('smoke',c2,false,p,[0,.3,0],.1,.5,.7,.4,{});break;
    case 'snow':for(let i=0;i<N(5);i++)fxP('glint',0xffffff,true,p,R3(.8),.03,.03,rand(1,1.6),.9,{g:.25,drag:1,flutter:Math.random()*6,twinkle:14});break;
    case 'neon':for(let i=0;i<N(6);i++)fxP('dot',pc(),true,p,R3(5),.025,.005,rand(.15,.3),1,{drag:4});break;
    case 'rings':{const m=fxP('flare',c1,true,p,[0,0,0],.05,.5,.25,1,{});fxP('dot',c2,true,p,[0,0,0],.04,.25,.18,1,{});for(let i=0;i<N(4);i++)fxP('dot',pc(),true,p,R3(4),.02,.005,.3,1,{});break;}
    case 'fire':fxP('flame',c1,true,p,along(1.5),.08,.02,.18,1,{});for(let i=0;i<N(4);i++)fxP('dot',pc(),true,p,along(2),.02,.005,rand(.3,.6),1,{g:-1.5,drag:2});break;
    case 'embers':for(let i=0;i<N(6);i++)fxP('dot',pc(),true,p,[...R3(2.5)].map((v,k)=>k===1?Math.abs(v)+.5:v),.025,.008,rand(.5,1),1,{g:-.6,drag:1.2,twinkle:25});fxP('smoke2',0x3a2a20,false,p,[0,.5,0],.08,.45,.9,.35,{});break;
    case 'void':fxP('smoke3',c2,false,p,[0,0,0],.4,.05,.35,.7,{spin:6});fxP('flare',c1,true,p,[0,0,0],.3,.02,.3,.9,{});break;
    case 'gold':for(let i=0;i<N(5);i++)fxP('glint',pc(),true,p,R3(2.5),.05,.02,rand(.4,.8),1,{g:1,drag:1.5,twinkle:20,spin:3});break;
    case 'confetti':for(let i=0;i<N(8);i++)fxP('dot',[0xffd36a,0xff2a3a,0xffffff,0x4fa8ff][i%4],false,p,[...R3(3)].map((v,k)=>k===1?Math.abs(v)+1.2:v),.03,.03,rand(.9,1.4),1,{g:3,drag:1.2,flutter:i,spin:8});break;
    case 'zap':for(let i=0;i<N(3);i++){const a=new THREE.Vector3(...R3(1)).normalize().multiplyScalar(rand(.15,.4));const m=new THREE.Mesh(fxGeo('trace','trace'),fxMat(pc(),true,1));m.position.set(p.x,p.y,p.z);m.lookAt(p.x+a.x,p.y+a.y,p.z+a.z);m.scale.set(.04,1,a.length());scene.add(m);fx.push({m,life:.08,max:.08,shared:true,upd:f=>{m.material.opacity=f.life/f.max*(Math.random()<.5?1:.3);}});}fxP('flare',c2,true,p,[0,0,0],.15,.3,.1,1,{});break;
    case 'goo':for(let i=0;i<N(4);i++)fxP('dot',pc(),false,p,along(1.5),.03,.02,rand(.4,.7),.9,{g:5});break;
    case 'bubbles':for(let i=0;i<N(5);i++)fxP('flare',pc(),true,p,[...R3(.6)].map((v,k)=>k===1?Math.abs(v)+.4:v),.03,.05,rand(.6,1.1),.8,{g:-.4,flutter:i});break;
    case 'stars':for(let i=0;i<N(6);i++)fxP('glint',pc(),true,p,R3(1.8),.06,.02,rand(.5,1),1,{drag:2,twinkle:30,spin:2});break;
    case 'wisps':for(let i=0;i<N(3);i++)fxP('smoke3',pc(),false,p,[...R3(.6)].map((v,k)=>k===1?Math.abs(v)+.5:v),.08,.4,rand(.6,1),.55,{spin:3});break;
    case 'aurora':for(let i=0;i<N(5);i++){const col=new THREE.Color().setHSL((performance.now()/2000+i*.13)%1,.9,.6).getHex();fxP('flare',col,true,p,R3(1.5),.05,.12,rand(.5,.9),.9,{drag:2,twinkle:12});}break;
    case 'water':for(let i=0;i<N(5);i++)fxP('dot',pc(),false,p,along(2.5),.02,.015,rand(.3,.5),.8,{g:9});break;
    case 'splash':for(let i=0;i<N(7);i++)fxP('dot',pc(),false,p,[...R3(2.5)].map((v,k)=>k===1?Math.abs(v)+1.5:v),.025,.015,rand(.4,.7),.85,{g:9});fxP('flare',c2,true,p,[0,.2,0],.05,.3,.25,.6,{});break;
    case 'glitch':for(let i=0;i<N(5);i++){const m=new THREE.Mesh(PG.box,new THREE.MeshBasicMaterial({color:pc(),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));m.position.set(p.x+rand(-.2,.2),p.y+rand(-.15,.2),p.z+rand(-.2,.2));m.scale.set(rand(.03,.12),rand(.01,.04),.01);m.quaternion.copy(fxCam());scene.add(m);
      fx.push({m,life:.25,max:.25,shared:true,upd:f=>{m.visible=Math.random()<.7;m.material.opacity=f.life/f.max;}});}break;
    case 'spook':fxP('smoke3',c2,false,p,[0,.5,0],.06,.4,.8,.5,{spin:2});for(let i=0;i<N(3);i++)fxP('dot',c1,true,p,R3(2),.025,.01,rand(.4,.7),1,{g:-.8,twinkle:18});break;
    case 'gifts':for(let i=0;i<N(6);i++)fxP(i%2?'glint':'dot',[0xff3344,0x3cff7a,0xffffff,0xffd36a][i%4],true,p,[...R3(3)].map((v,k)=>k===1?Math.abs(v)+1:v),.04,.02,rand(.6,1),1,{g:3,twinkle:20});break;
    case 'hearts':for(let i=0;i<N(4);i++)fxP('dot',pc(),true,p,[0,.6+Math.random()*.5,0].map((v,k)=>v+(k!==1?(Math.random()-.5)*.6:0)),.04,.06,rand(.6,1),.9,{flutter:i});break;}}
// a few theme particles scattered along a bullet path
function skinTrail(id,a,b){const G=SKIN_GFX[id];if(!G||!G.t)return;const dist=Math.hypot(b.x-a.x,b.y-a.y,b.z-a.z),n=Math.min(6,Math.floor(dist/3));
  for(let i=1;i<=n;i++){const k=i/(n+1);skinFx(id,'trail',{x:a.x+(b.x-a.x)*k,y:a.y+(b.y-a.y)*k,z:a.z+(b.z-a.z)*k},null);}}
var FXSKIN=null;
// muzzle flash + a wisp of smoke out in the world (other players' shots)
function muzzleFx(p,d,color){const g=makeMuzzleFlash(.28,.5);g.material.color.setHex(color||0xffd27a);g.material.opacity=1;g.position.set(p.x,p.y,p.z);g.lookAt(p.x-d.x,p.y-d.y,p.z-d.z);g.rotateZ(Math.random()*6.28);scene.add(g);
  fx.push({m:g,life:.05,max:.05,shared:true,upd:f=>{g.material.opacity=f.life/f.max;}});
  fxQuad('smoke',0x9a9590,false,{x:p.x+d.x*.15,y:p.y+d.y*.15,z:p.z+d.z*.15},.08,.45,.6,.18,.25);}
// wipe every short-lived effect (bursts, rings, tracers, aura sparks) — used when a new round starts
function clearFx(){for(const f of fx){scene.remove(f.m);if(f.m.material&&!f.keepMat)f.m.material.dispose();f.m.traverse&&f.m.traverse(o=>{if(o!==f.m&&o.material)o.material.dispose();});}fx.length=0;
  if(typeof AURA_EMB!=='undefined')for(const m of AURA_EMB){if(m.parent)m.parent.remove(m);}if(typeof AURA_EMB!=='undefined')AURA_EMB.clear();
  if(typeof parts!=='undefined'&&Array.isArray(parts)){for(const p of parts){if(p.m)scene.remove(p.m);}parts.length=0;}}
function clearDecals(){decals.forEach(d=>{scene.remove(d);if(d.material&&d.material!==impMat)d.material.dispose();});decals.length=0;}
// spider web on the floor + silk cocoon for the bound player
const WEBT={};
function webTex(){if(WEBT.t)return WEBT.t;const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.strokeStyle='rgba(240,240,255,.95)';g.lineWidth=2.2;g.translate(128,128);
  const N=12;for(let i=0;i<N;i++){const a=i/N*Math.PI*2;g.beginPath();g.moveTo(0,0);g.lineTo(Math.cos(a)*126,Math.sin(a)*126);g.stroke();}
  for(let r=14;r<126;r+=13){g.beginPath();for(let i=0;i<=N;i++){const a=i/N*Math.PI*2,a2=(i+.5)/N*Math.PI*2;const x=Math.cos(a)*r,y=Math.sin(a)*r;if(i===0)g.moveTo(x,y);else g.quadraticCurveTo(Math.cos(a2)*r*.86,Math.sin(a2)*r*.86,x,y);}g.stroke();}
  WEBT.t=new THREE.CanvasTexture(c);WEBT.t._shared=true;return WEBT.t;}
function webVis(z){const m=new THREE.Mesh(new THREE.CircleGeometry(z.r,40),new THREE.MeshBasicMaterial({map:webTex(),transparent:true,opacity:.85,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(z.x,.06,z.z);return m;}
function cocoonVis(){const g=new THREE.Group();const mat=new THREE.MeshBasicMaterial({color:0xf2f2ff,transparent:true,opacity:.55,depthWrite:false,side:THREE.DoubleSide});
  for(let i=0;i<9;i++){const r=new THREE.Mesh(new THREE.TorusGeometry(.42-.06*Math.abs(i-4)/4,.018,4,22),mat);r.rotation.x=Math.PI/2+(i%2?.35:-.35);r.rotation.z=i*.7;r.position.y=.25+i*.18;g.add(r);}
  const bg=new THREE.Mesh(new THREE.PlaneGeometry(.9,.07),new THREE.MeshBasicMaterial({color:0x220a00,depthTest:false,transparent:true,opacity:.7}));bg.position.y=2.15;bg.renderOrder=9;g.add(bg);
  const bar=new THREE.Mesh(new THREE.PlaneGeometry(.9,.07),new THREE.MeshBasicMaterial({color:0xff7a1a,depthTest:false}));bar.position.set(0,2.15,.001);bar.renderOrder=10;g.add(bar);
  const c=document.createElement('canvas');c.width=256;c.height=64;const tex=new THREE.CanvasTexture(c);const lab=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,depthTest:false,transparent:true}));lab.scale.set(1.2,.3,1);lab.position.y=2.4;lab.renderOrder=11;g.add(lab);
  g.userData={bar,bg,lab,cv:c,tex,last:''};return g;}
function setCocoonLabel(v,b){const s='구출 '+(b.have||0)+'/'+(b.need||0);if(v.userData.last===s)return;v.userData.last=s;const c=v.userData.cv,g=c.getContext('2d');g.clearRect(0,0,256,64);g.font='700 34px sans-serif';g.textAlign='center';g.lineWidth=6;g.strokeStyle='#000';g.strokeText(s,128,44);g.fillStyle='#ffd08a';g.fillText(s,128,44);v.userData.tex.needsUpdate=true;}
// glowing jack-o'-lantern projectile (shared geometry)
const PK={};
function pumpkinHead(r){
  if(!PK.geo){const g=new THREE.SphereGeometry(1,18,12);const pa=g.attributes.position;for(let i=0;i<pa.count;i++){const x=pa.getX(i),y=pa.getY(i),z=pa.getZ(i);const a=Math.atan2(z,x);const k=1-.08*Math.pow(Math.abs(Math.cos(a*4)),.6);pa.setXYZ(i,x*k*1.08,y*.82,z*k*1.08);}g.computeVertexNormals();PK.geo=g;g._shared=true;
    const c=document.createElement('canvas');c.width=128;c.height=64;const x=c.getContext('2d');x.fillStyle='#ff7a1a';x.fillRect(0,0,128,64);for(let i=0;i<8;i++){x.fillStyle='rgba(120,40,0,.35)';x.fillRect(i*16,0,2,64);}
    x.fillStyle='#ffe25a';const f=(u)=>{x.beginPath();x.moveTo(u-14,26);x.lineTo(u-4,26);x.lineTo(u-9,15);x.fill();x.beginPath();x.moveTo(u+4,26);x.lineTo(u+14,26);x.lineTo(u+9,15);x.fill();x.beginPath();x.moveTo(u-16,34);for(let j=0;j<=8;j++)x.lineTo(u-16+j*4,j%2?38:44);x.lineTo(u+16,34);x.lineTo(u,40);x.fill();};f(96);
    PK.tex=new THREE.CanvasTexture(c);PK.tex.encoding=THREE.sRGBEncoding;PK.tex._shared=true;PK.stem=new THREE.CylinderGeometry(.12,.18,.45,6);PK.stem._shared=true;}
  const g=new THREE.Group();const m=new THREE.Mesh(PK.geo,new THREE.MeshBasicMaterial({map:PK.tex}));m.scale.setScalar(r);m.rotation.y=Math.PI/2;g.add(m);
  const s=new THREE.Mesh(PK.stem,new THREE.MeshBasicMaterial({color:0x3a6a18}));s.scale.setScalar(r);s.position.y=r*.95;g.add(s);return g;
}
function burst(p,color,size,life){
  const s=new THREE.Mesh(new THREE.SphereGeometry(1,16,10),new THREE.MeshBasicMaterial({color,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));
  s.position.set(p.x,p.y,p.z);s.scale.setScalar(.3);scene.add(s);fx.push({m:s,life,max:life,grow:size,op:.9});
}
function ring(x,y,z,color,r,life){
  const m=new THREE.Mesh(new THREE.RingGeometry(.9,1,48),new THREE.MeshBasicMaterial({color,transparent:true,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending}));
  m.rotation.x=-Math.PI/2;m.position.set(x,y,z);scene.add(m);const f={m,life:life||.9,max:life||.9,grow:r,op:.9};fx.push(f);return f;
}
const PG={box:new THREE.BoxGeometry(1,1,1),oct:new THREE.OctahedronGeometry(1,0),petal:(()=>{const g=new THREE.SphereGeometry(1,8,6);g.scale(1,.25,.7);return g;})(),coin:new THREE.CylinderGeometry(1,1,.2,12)};
Object.values(PG).forEach(g=>g._shared=true);
function particle(geo,color,size,pos,v,opt){
  opt=opt||{};const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color,transparent:true,blending:opt.add?THREE.AdditiveBlending:THREE.NormalBlending,depthWrite:false,side:THREE.DoubleSide}));
  m.scale.setScalar(size);m.position.set(pos.x,pos.y,pos.z);scene.add(m);
  parts.push(Object.assign({m,vx:v[0],vy:v[1],vz:v[2],g:opt.g!=null?opt.g:9,life:opt.life||1.2,max:opt.life||1.2,spin:opt.spin!=null?opt.spin:rand(-8,8)},opt.extra||{}));
}
function updateFx(dt){
  for(let i=fx.length-1;i>=0;i--){const f=fx[i];f.life-=dt;const k=Math.max(0,f.life/f.max);
    if(f.upd){if(f.life>0){try{f.upd(f,dt);}catch(err){f.life=0;console.warn('fx',err);}}}
    else{f.m.material.opacity=k*(f.op||.9);if(f.grow!=null)f.m.scale.setScalar(Math.max(.01,f.shrink?f.grow*k:.3+(1-k)*f.grow));}
    if(f.life<=0){scene.remove(f.m);if(f.m.material){if(!f.shared)f.m.geometry.dispose();f.m.material.dispose();}f.m.traverse(o=>{if(o!==f.m&&o.material)o.material.dispose();});fx.splice(i,1);}}
  for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.life-=dt;
    p.vy-=p.g*dt;p.m.position.x+=p.vx*dt;p.m.position.y+=p.vy*dt;p.m.position.z+=p.vz*dt;
    if(p.swirl){const a=p.swirl*dt;const dx=p.m.position.x-p.cx,dz=p.m.position.z-p.cz;p.m.position.x=p.cx+dx*Math.cos(a)-dz*Math.sin(a);p.m.position.z=p.cz+dx*Math.sin(a)+dz*Math.cos(a);}
    if(p.drag){const f=Math.max(0,1-p.drag*dt);p.vx*=f;p.vz*=f;p.vy*=f;}
    if(p.m.position.y<.03&&p.g>0){p.m.position.y=.03;p.vy*=-.3;p.vx*=.6;p.vz*=.6;}
    p.m.rotation.x+=p.spin*dt;p.m.rotation.y+=p.spin*.7*dt;
    p.m.material.opacity=Math.min(1,p.life/(p.max*.4));
    if(p.life<=0){scene.remove(p.m);p.m.material.dispose();parts.splice(i,1);}}
}
// small wrapped present (holiday kill effect / finisher)
function giftBox(sz,col){const g=new THREE.Group();const box=new THREE.Mesh(new THREE.BoxGeometry(sz*2,sz*1.7,sz*2),new THREE.MeshLambertMaterial({color:col}));g.add(box);
  const rm=new THREE.MeshLambertMaterial({color:0xffd36a,emissive:0x664400});const r1=new THREE.Mesh(new THREE.BoxGeometry(sz*2.04,sz*1.74,sz*.36),rm);g.add(r1);const r2=new THREE.Mesh(new THREE.BoxGeometry(sz*.36,sz*1.74,sz*2.04),rm);g.add(r2);
  for(const a of [-.7,.7]){const b=new THREE.Mesh(new THREE.TorusGeometry(sz*.38,sz*.12,6,10),rm);b.position.set(Math.sin(a)*sz*.35,sz*1.05,0);b.rotation.set(0,Math.PI/2,a);g.add(b);}return g;}
function killFx(skinId,e){
  const c={x:e.x,y:e.y+1.2,z:e.z};const R=rand;const off=(a,b,cc)=>({x:c.x+a,y:c.y+b,z:c.z+cc});
  switch(skinId){
    case 'sand':for(let i=0;i<22;i++)particle(PG.box,i%2?0xc9a46c:0xe8c890,R(.03,.07),off(R(-.4,.4),R(-.6,.6),R(-.4,.4)),[R(-.5,.5),R(1,2.5),R(-.5,.5)],{g:0,life:1.6,extra:{swirl:5,cx:e.x,cz:e.z,drag:.6}});whoosh(300,900,.25);break;
    case 'obsidian':for(let i=0;i<14;i++)particle(PG.oct,i%3?0x2a1f45:0x9b6bff,R(.04,.1),c,[R(-4,4),R(1,5),R(-4,4)],{life:1.4});burst(c,0x9b6bff,2,.3);tone(1200,.15,.06,'triangle',300);break;
    case 'blossom':for(let i=0;i<26;i++)particle(PG.petal,i%3?0xffb3cc:0xffe0ea,R(.04,.07),off(0,.5,0),[R(-1.5,1.5),R(.5,2.5),R(-1.5,1.5)],{g:.6,life:2.6,spin:R(-4,4),extra:{drag:1.2}});tone(1568,.2,.05,'sine');break;
    case 'frostbite':for(let i=0;i<18;i++)particle(PG.box,i%2?0xbfefff:0x6fd6ff,R(.05,.12),c,[R(-5,5),R(1,5),R(-5,5)],{life:1.3});burst(c,0x9fe8ff,2.4,.35);tone(2400,.1,.07,'triangle',800);tone(1800,.2,.05,'sine',3000);break;
    case 'celestial':case 'sf':case 'pulse':for(let i=0;i<24;i++)particle(PG.box,0x00f0ff,R(.05,.1),off(R(-.3,.3),R(-.8,.6),R(-.3,.3)),[0,R(1,3),0],{g:0,add:true,life:R(.8,1.5),spin:0});e.dissolve=0;tone(1800,.3,.06,'sawtooth',200);break;
    case 'hunter':{ // 정찰자 kill (Lv.2): a lock-on reticle snaps onto the body, a flare pops and teal data bits drift up
      const T=0x3fe8c8;const fx2_=typeof fx2==='function'?fx2:null;
      if(fx2_&&typeof vfxSprite==='function'){const lk=new THREE.Mesh(new THREE.PlaneGeometry(1,1),vfxSprite(2,T,.95));lk.position.set(c.x,c.y,c.z);fx2_(lk,.55,(o,k)=>{o.quaternion.copy(camera.quaternion);const s2=1.8-1.2*Math.min(1,k*3);o.scale.setScalar(s2);o.rotateZ(k*1.5);o.material.opacity=k<.6?.95:.95*(1-(k-.6)/.4);});
        const fl=new THREE.Mesh(new THREE.PlaneGeometry(1.6,1.6),vfxSprite(4,0xcffff4,1));fl.position.set(c.x,c.y,c.z);fx2_(fl,.3,(o,k)=>{o.quaternion.copy(camera.quaternion);o.scale.setScalar(.5+k*1.2);o.material.opacity=1-k;});}
      for(let i=0;i<22;i++)particle(PG.box,i%4?T:0xff8a2a,R(.03,.06),off(R(-.3,.3),R(-.7,.5),R(-.3,.3)),[R(-.4,.4),R(1,2.5),R(-.4,.4)],{g:-.5,add:true,life:R(.7,1.3),spin:0});e.dissolve=0;break;}
    case 'magma':for(let i=0;i<30;i++)particle(PG.box,i%3?0xff5a1f:0xffc040,R(.04,.09),{x:e.x+R(-.3,.3),y:.2,z:e.z+R(-.3,.3)},[R(-.6,.6),R(3,7),R(-.6,.6)],{g:3,add:true,life:R(.8,1.4)});burst({x:e.x,y:.6,z:e.z},0xff6a2a,2.6,.45);sShot(.6,.3,2);break;
    case 'voidfire':case 'void':{e.dissolve=0;const f=ring(e.x,1.2,e.z,0x8a5cff,3,.6);f.shrink=true;for(let i=0;i<16;i++){const a=i/16*Math.PI*2;particle(PG.box,0x8a5cff,.05,off(Math.cos(a)*2,R(-.5,.5),Math.sin(a)*2),[-Math.cos(a)*3.5,0,-Math.sin(a)*3.5],{g:0,add:true,life:.6});}tone(110,.5,.15,'sine',40);break;}
    case 'gilded':for(let i=0;i<20;i++)particle(PG.coin,0xffd770,R(.05,.07),c,[R(-2.5,2.5),R(3,6),R(-2.5,2.5)],{life:2,spin:R(6,14)});ring(e.x,.1,e.z,0xffe08a,3,.8);[1568,2093,2637].forEach((f,i)=>setTimeout(()=>tone(f,.4,.06,'sine'),i*90));break;
    case 'dragon':for(let i=0;i<30;i++){const a=i/30*Math.PI*4;particle(PG.box,i%2?0x6effc8:0x1d6b58,R(.05,.09),{x:e.x+Math.cos(a)*.8,y:.2+i*.05,z:e.z+Math.sin(a)*.8},[0,2,0],{g:0,add:true,life:1.4,extra:{swirl:6,cx:e.x,cz:e.z}});}ring(e.x,.1,e.z,0x6effc8,4,.8);tone(180,.5,.15,'sawtooth',70);tone(260,.4,.08,'square',90);break;
    case 'chiikawa':{for(let i=0;i<26;i++)particle(i%2?PG.petal:PG.oct,[0xff9cc8,0xffd86a,0x8fd0ff,0xffffff][i%4],R(.04,.08),c,[R(-2.5,2.5),R(1,4),R(-2.5,2.5)],{g:2,life:R(1,1.8),spin:R(-6,6)});burst(c,0xffb6d6,1.6,.3);[1568,2093].forEach((f,i)=>setTimeout(()=>tone(f,.18,.05,'triangle'),i*80));break;}
    case 'halloween':{for(let i=0;i<4;i++){const p=pumpkinHead(.13);p.position.set(c.x,c.y,c.z);scene.add(p);const vx=R(-2.5,2.5),vz=R(-2.5,2.5);let vy=R(3,5),t=0;
        const tick=()=>{if(!p.parent)return;const dt=.016;t+=dt;vy-=9*dt;p.position.x+=vx*dt;p.position.z+=vz*dt;p.position.y=Math.max(.13,p.position.y+vy*dt);p.rotation.x+=dt*8;if(t<1.4)requestAnimationFrame(tick);else{scene.remove(p);p.traverse(o=>{if(o.material)o.material.dispose();});burst({x:p.position.x,y:.3,z:p.position.z},0xff7a1a,.8,.2);}};requestAnimationFrame(tick);}
      for(let i=0;i<18;i++)particle(PG.box,i%2?0x6a2aff:0xff9a2a,R(.04,.08),c,[R(-3,3),R(1,4),R(-3,3)],{life:1.2});burst(c,0xff7a1a,1.8,.3);tone(220,.25,.08,'triangle',110);break;}
    case 'holiday':{for(let i=0;i<5;i++){const gb=giftBox(R(.09,.14),[0xc81e2a,0x1f7a3a,0xf2f2f2,0x2a5ad8][i%4]);gb.position.set(c.x,c.y,c.z);scene.add(gb);const vx=R(-2.5,2.5),vz=R(-2.5,2.5);let vy=R(3,5.5),t=0;const sp=R(4,9);
        const tick=()=>{if(!gb.parent)return;const dt=.016;t+=dt;vy-=9*dt;gb.position.x+=vx*dt;gb.position.z+=vz*dt;gb.position.y=Math.max(.1,gb.position.y+vy*dt);gb.rotation.x+=dt*sp;gb.rotation.y+=dt*sp*.7;if(t<1.3)requestAnimationFrame(tick);else{scene.remove(gb);gb.traverse(o=>{if(o.material)o.material.dispose();});burst({x:gb.position.x,y:.3,z:gb.position.z},0xffd36a,.7,.2);for(let j=0;j<6;j++)particle(PG.box,j%2?0xff3a4a:0x3aff7a,.035,{x:gb.position.x,y:.3,z:gb.position.z},[R(-2,2),R(1,3),R(-2,2)],{life:.8});}};requestAnimationFrame(tick);}
      for(let i=0;i<24;i++)particle(PG.oct,0xffffff,R(.025,.05),off(R(-.5,.5),R(0,.8),R(-.5,.5)),[R(-.6,.6),R(-.3,.4),R(-.6,.6)],{g:.25,life:R(1.6,2.4),spin:R(-3,3),extra:{drag:1.2}});
      burst(c,0xffe8b0,1.6,.3);[1319,1568,1976].forEach((f,i)=>setTimeout(()=>tone(f,.35,.05,'triangle'),i*70));break;}
    case 'storm':for(let i=0;i<16;i++)particle(PG.box,0xfff27a,R(.03,.06),c,[R(-4,4),R(0,4),R(-4,4)],{add:true,life:.5});burst(c,0xffe14a,1.4,.18);tone(2400,.05,.05,'square',300);break;
    case 'toxic':for(let i=0;i<14;i++)particle(PG.box,0x8dff3c,R(.04,.08),off(R(-.3,.3),R(-.5,.3),R(-.3,.3)),[R(-.6,.6),R(.4,1.2),R(-.6,.6)],{g:.3,life:R(1,1.6),extra:{drag:1}});tone(320,.12,.05,'sine',180);break;
    case 'galaxy':for(let i=0;i<20;i++)particle(PG.oct,0xdde4ff,R(.02,.045),c,[R(-2,2),R(-.5,2),R(-2,2)],{g:0,add:true,life:R(.8,1.4),extra:{drag:1.5}});tone(2637,.25,.04,'sine');break;
    case 'demon':case 'crimson':for(let i=0;i<14;i++)particle(PG.box,i%2?0xff2a3d:0x3a0008,R(.04,.08),c,[R(-2.5,2.5),R(.5,3),R(-2.5,2.5)],{life:1});burst(c,0xff2a3d,1.1,.2);tone(140,.3,.08,'sawtooth',70);break;
    case 'aurora':for(let i=0;i<16;i++)particle(PG.box,i%2?0x6fffd2:0xc86bff,R(.03,.06),off(R(-.4,.4),R(-.6,.4),R(-.4,.4)),[0,R(.8,2),0],{g:0,add:true,life:R(.8,1.3)});tone(1319,.25,.04,'triangle');break;
    case 'champions':trophyFx(e,null,false);break;
    case 'admin':for(let i=0;i<16;i++)particle(PG.coin,0xffd770,R(.04,.06),c,[R(-2.5,2.5),R(2.5,5),R(-2.5,2.5)],{life:1.6,spin:R(6,14)});burst(c,0xffd34a,1.2,.22);[1568,2093].forEach((f,i)=>setTimeout(()=>tone(f,.3,.05,'sine'),i*80));break;
    case 'ocean':for(let i=0;i<18;i++)particle(PG.petal,0x7fe4ff,R(.03,.06),c,[R(-2,2),R(1.5,4),R(-2,2)],{g:9,life:1});tone(600,.08,.05,'sine',1200);break;
    default:burst(c,0xff6b91,1.2,.25);
  }
}

/* ---------- world visuals synced from logic arrays ---------- */
const smokeGeo=new THREE.SphereGeometry(1,20,14);smokeGeo._shared=true;
const visMap=new Map();let visFrame=0;
function makeDroneVis(col){
  const g=new THREE.Group();const metal=new THREE.MeshStandardMaterial({color:0x3a4048,metalness:.75,roughness:.35});const acc=new THREE.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:.6,metalness:.4,roughness:.4});
  const body=new THREE.Mesh(new THREE.BoxGeometry(.42,.14,.42),metal);g.add(body);const top=new THREE.Mesh(new THREE.CylinderGeometry(.13,.17,.1,10),acc);top.position.y=.11;g.add(top);
  const pod=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,.3,8),metal);pod.rotation.x=Math.PI/2;pod.position.set(0,-.1,-.12);g.add(pod);
  const eye=new THREE.Mesh(new THREE.SphereGeometry(.06,10,8),new THREE.MeshBasicMaterial({color:0xff3030}));eye.position.set(0,-.02,-.23);g.add(eye);
  const rot=[];[[1,1],[1,-1],[-1,1],[-1,-1]].forEach(([x,z])=>{const arm=new THREE.Mesh(new THREE.BoxGeometry(.05,.04,.32),metal);arm.position.set(x*.2,0,z*.2);arm.rotation.y=Math.atan2(x,z);g.add(arm);
    const r=new THREE.Group();r.position.set(x*.33,.07,z*.33);const bl=new THREE.Mesh(new THREE.BoxGeometry(.34,.01,.04),new THREE.MeshStandardMaterial({color:0x111111,transparent:true,opacity:.7}));r.add(bl);
    const bl2=bl.clone();bl2.rotation.y=Math.PI/2;r.add(bl2);g.add(r);rot.push(r);});
  const dmg=new THREE.Mesh(new THREE.SphereGeometry(.12,8,6),new THREE.MeshBasicMaterial({color:0xff6a20,transparent:true,opacity:.6,blending:THREE.AdditiveBlending,depthWrite:false}));dmg.position.y=.1;dmg.visible=false;g.add(dmg);
  g.traverse(o=>{if(o.isMesh)o.castShadow=true;});g.userData.rot=rot;g.userData.eye=eye;g.userData.dmg=dmg;return g;}
// CHAMPIONS aura: holding a champions-skin weapon while being the top fragger of your team -> glowing outline (gold on defence, red on attack)
function champAuraColor(e){
  if(!e.alive||e.kind==='dummy'||(e.skin||'default')!=='champions'||M.mode.range)return null;const k=e.st?e.st.k:0;if(k<=0)return null;
  for(const o of M.ents){if(o!==e&&o.team===e.team&&o.kind!=='dummy'&&o.st&&o.st.k>k)return null;}
  return M.mode.tdm?0xffd36a:(sideOf(e)==='atk'?0xff2a3a:0xffd36a);
}
// glowing outline shell around a weapon (champions aura lives on the gun only)
// CHAMPIONS aura, upgraded: a solid glowing outline, an energy layer that flows along the weapon (fresnel rim + moving bands),
// and embers that rise off it; it grows stronger the further ahead of your team you are (lv 1-3)
const _auraV=new THREE.Vector3(),_auraQ=new THREE.Quaternion();
// every aura spark ever spawned; any that stop being updated (their weapon was put away, dropped or swapped) are swept up
const AURA_EMB=new Set();
function auraSweep(){const now=performance.now();for(const m of AURA_EMB){if(now-(m.userData.seen||now)>120||!m.parent){if(m.parent)m.parent.remove(m);if(m.material)m.material.dispose();AURA_EMB.delete(m);}}}
function champAuraLevel(e){const k=e&&e.st?e.st.k:0;return k>=15?3:k>=8?2:1;}
const AURA_FLOW={vertexShader:`uniform float off;varying vec3 vN;varying vec3 vP;varying vec3 vO;
  #include <common>
  void main(){vec3 p=position+normalize(normal)*off;vO=position;vec4 mv=modelViewMatrix*vec4(p,1.);vP=mv.xyz;vN=normalize(normalMatrix*normal);gl_Position=projectionMatrix*mv;}`,
  fragmentShader:`uniform vec3 col;uniform float t;uniform float op;uniform float lv;varying vec3 vN;varying vec3 vP;varying vec3 vO;
  float h(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}
  float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
  void main(){float fr=pow(1.-abs(dot(normalize(vN),normalize(-vP))),2.2);
    float flow=n3(vO*38.+vec3(0.,-t*2.6,t*1.7))*.65+n3(vO*90.+vec3(t*3.,-t*5.,0.))*.35;
    float band=smoothstep(.55,.95,sin(vO.z*55.-t*7.)*.5+.5)*(lv>1.5?1.:.4);
    float a=(fr*1.4+flow*.35+band*.5)*op*(.75+.25*lv);
    vec3 c=mix(col,vec3(1.,.97,.9),clamp(fr*.6+band*.4,0.,1.));gl_FragColor=vec4(c*(1.+.4*lv),clamp(a,0.,1.));}`};
function setGunAura(g,col,vm,lv){
  if(!g)return;const u=g.userData;lv=lv||1;
  if(col==null){if(u.aura)u.aura.forEach(m=>m.visible=false);if(u.embers){u.embers.forEach(p=>{if(p.m.parent)p.m.parent.remove(p.m);p.m.material.dispose();AURA_EMB.delete(p.m);});u.embers.length=0;}return;}
  if(!u.aura){u.aura=[];u.auraMats=[];u.flowMats=[];u.auraPts=[];g.updateMatrixWorld(true);const gs=g.getWorldScale(new THREE.Vector3()).x||1;const src=[];(g.children[0]||g).traverse(o=>{if(o.isMesh&&!o.isSkinnedMesh&&o.geometry&&o.geometry.attributes.normal&&!o.userData.isAura&&o.visible&&o.material&&!o.material.transparent)src.push(o);});
    const inv=new THREE.Matrix4().copy(g.matrixWorld).invert(),v=new THREE.Vector3();
    src.forEach(o=>{const ws=o.getWorldScale(new THREE.Vector3()).x||1;const ou={value:(vm?.0024:.0075)/ws}; // offset in metres, whatever scale the mesh carries
      const mat=new THREE.MeshBasicMaterial({color:col,side:THREE.BackSide,transparent:true,opacity:.85,depthWrite:false,fog:false});if(vm)mat.depthTest=true;
      mat.onBeforeCompile=sh=>{sh.uniforms.auraOff=ou;sh.vertexShader='uniform float auraOff;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transformed += normalize(normal) * auraOff;');};
      const m=new THREE.Mesh(o.geometry,mat);m.userData.isAura=true;m.frustumCulled=false;m.renderOrder=-1;m.position.copy(o.position);m.quaternion.copy(o.quaternion);m.scale.copy(o.scale);if(!o.matrixAutoUpdate){m.matrixAutoUpdate=false;m.matrix.copy(o.matrix);}o.parent.add(m);u.aura.push(m);u.auraMats.push(mat);
      // flowing energy layer a little further out (third person only: up close in first person it blocks the view)
      if(!vm){const fm=new THREE.ShaderMaterial({uniforms:{off:{value:.008/ws},col:{value:new THREE.Color(col)},t:SKIN_UNI.time,op:{value:.8},lv:{value:1}},vertexShader:AURA_FLOW.vertexShader,fragmentShader:AURA_FLOW.fragmentShader,
        transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.FrontSide});
      const f=new THREE.Mesh(o.geometry,fm);f.userData.isAura=true;f.frustumCulled=false;f.renderOrder=2;f.position.copy(o.position);f.quaternion.copy(o.quaternion);f.scale.copy(o.scale);if(!o.matrixAutoUpdate){f.matrixAutoUpdate=false;f.matrix.copy(o.matrix);}o.parent.add(f);u.aura.push(f);u.flowMats.push(fm);}
      // spots on the surface for embers to come off
      o.updateMatrixWorld(true);const pa=o.geometry.attributes.position;const st=Math.max(1,Math.floor(pa.count/60));for(let i=0;i<pa.count&&u.auraPts.length<400;i+=st){v.fromBufferAttribute(pa,i).applyMatrix4(o.matrixWorld).applyMatrix4(inv);u.auraPts.push(v.clone());}});
    u.embers=[];u.emberT=0;u.emberLast=performance.now();}
  const now=performance.now(),dt=Math.min(.05,(now-u.emberLast)/1000);u.emberLast=now;
  const op=((vm?.62:.75)+(vm?.2:.25)*Math.sin(now/160))*(.85+.15*lv);u.auraMats.forEach(mt=>{mt.color.setHex(col);mt.opacity=Math.min(1,op);});
  u.flowMats.forEach(fm=>{fm.uniforms.col.value.setHex(col);fm.uniforms.lv.value=lv;fm.uniforms.op.value=.5;});u.aura.forEach(m=>m.visible=true);
  // embers: little sparks that rise and fade (more with a bigger lead); they live in the weapon's parent so they trail behind it
  const host=g.parent;if(host&&u.auraPts.length){const hs=host.getWorldScale(_auraV).x||1;const rate=(vm?5:9)*lv;u.emberT+=dt*rate;
    while(u.emberT>1&&u.embers.length<(vm?10:20)*lv){u.emberT-=1;const pt=u.auraPts[(Math.random()*u.auraPts.length)|0];const wp=g.localToWorld(pt.clone());const lp=host.worldToLocal(wp);
      const m=new THREE.Mesh(fxGeo(Math.random()<.5?'glint':'flare'),fxMat(col,true,1,{fog:false}));const sc=(vm?.007:.035)*(.7+Math.random()*.8)*(1+.25*(lv-1))/hs;m.scale.setScalar(sc);m.position.copy(lp);m.renderOrder=6;host.add(m);
      const up=host.worldToLocal(g.localToWorld(pt.clone()).add(new THREE.Vector3(0,1,0))).sub(lp).normalize();
      AURA_EMB.add(m);u.embers.push({m,life:.5+Math.random()*.5,max:1,vel:up.multiplyScalar((vm?.12:.35)*(.6+Math.random())/hs),wob:Math.random()*6,s:sc});u.embers[u.embers.length-1].max=u.embers[u.embers.length-1].life;}
    if(u.emberT>1)u.emberT=1;
    for(let i=u.embers.length-1;i>=0;i--){const p=u.embers[i];p.life-=dt;if(p.life<=0||p.m.parent!==host){if(p.m.parent)p.m.parent.remove(p.m);p.m.material.dispose();AURA_EMB.delete(p.m);u.embers.splice(i,1);continue;}p.m.userData.seen=now;
      p.m.position.addScaledVector(p.vel,dt);p.m.position.x+=Math.sin(now/180+p.wob)*dt*(vm?.02:.06)/hs;const k=p.life/p.max;p.m.material.opacity=k*(k>.85?(1-k)/.15:1);p.m.scale.setScalar(p.s*(.5+.5*k));
      if(vm)p.m.quaternion.identity();else{host.getWorldQuaternion(_auraQ).invert();p.m.quaternion.copy(_auraQ).multiply(camera.quaternion);}p.m.visible=true;}}
}
/* ---------- 데몬 단검 (Reaver-style): glowing runes, dark crimson smoke curling off the blade, a blood-red swing trail ---------- */
// runes: the red marks on the blade become an emissive mask that pulses; smoke: atlas puffs (Kenney CC0) dark + additive red core;
// trail: a ribbon between the tip and the middle of the blade over the last few frames
const DMN={smoke:[],trail:null,pts:[],mask:null};
function demonRunes(g){const u=g.userData;if(u._runes)return;let done=false;
  g.traverse(o=>{if(!o.isMesh||!o.material||!o.material.map||o.userData.isAura)return;const img=o.material.map.image;if(!img||!img.width||(img.complete===false))return;
    try{const W=256,H=256,cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d');x.drawImage(img,0,0,W,H);const d=x.getImageData(0,0,W,H),p=d.data;
      for(let i=0;i<p.length;i+=4){const r=p[i],gg=p[i+1],b=p[i+2];const red=r>110&&r>gg*1.9&&r>b*1.7;const k=red?Math.min(255,(r-Math.max(gg,b))*2):0;p[i]=p[i+1]=p[i+2]=k;p[i+3]=255;}
      x.putImageData(d,0,0);const t=new THREE.CanvasTexture(cv);t.flipY=o.material.map.flipY;
      o.material=o.material.clone();o.material.emissive=new THREE.Color(0xff1030);o.material.emissiveMap=t;o.material.emissiveIntensity=1.6;o.material.needsUpdate=true;(u._runeMats=u._runeMats||[]).push(o.material);done=true;}catch(e){}});
  if(done)u._runes=true;}
function demonKnifeFx(g,e,dt){
  // tear down when the kunai isn't out
  if(!g){for(const s of DMN.smoke){if(s.m.parent)s.m.parent.remove(s.m);s.m.material.dispose();}DMN.smoke.length=0;if(DMN.trail){DMN.trail.visible=false;}DMN.pts.length=0;return;}
  const host=g.parent;if(!host)return;demonRunes(g);const now=performance.now()/1000;
  if(g.userData._runeMats)g.userData._runeMats.forEach(m=>{m.emissiveIntensity=1.2+.9*Math.pow(.5+.5*Math.sin(now*3.1),2)+(e.swingT>0?1.2:0);});
  g.updateMatrixWorld(true);const tip=g.localToWorld(new THREE.Vector3(0,0,-.25)),mid=g.localToWorld(new THREE.Vector3(0,0,-.12));
  // smoke wisps: slow, curling, dark crimson with a hot red core every few puffs
  const rate=e.swingT>0?40:(e.inspectT>0?26:11);DMN.acc=(DMN.acc||0)+dt*rate;
  while(DMN.acc>1&&DMN.smoke.length<46){DMN.acc-=1;const k=Math.random();const p=mid.clone().lerp(tip,k);const lp=host.worldToLocal(p.clone());
    const hot=Math.random()<.32;const m=new THREE.Mesh(fxGeo(hot?'flare':(Math.random()<.5?'smoke2':'smoke3')),fxMat(hot?0xff2a40:0x2a020a,hot,hot?.8:.55,{fog:false}));
    const hs=host.getWorldScale(_auraV).x||1;m.position.copy(lp);m.renderOrder=7;const s=(hot?.012:.03)*(.6+Math.random()*.7)/hs;m.scale.setScalar(s);host.add(m);
    DMN.smoke.push({m,life:hot?.35+Math.random()*.25:.7+Math.random()*.6,max:0,s,hot,vel:new THREE.Vector3(0,(hot?.05:.07)/hs,0),wob:Math.random()*6.28,rot:(Math.random()-.5)*2});DMN.smoke[DMN.smoke.length-1].max=DMN.smoke[DMN.smoke.length-1].life;}
  if(DMN.acc>1)DMN.acc=1;
  for(let i=DMN.smoke.length-1;i>=0;i--){const p=DMN.smoke[i];p.life-=dt;if(p.life<=0||p.m.parent!==host){if(p.m.parent)p.m.parent.remove(p.m);p.m.material.dispose();DMN.smoke.splice(i,1);continue;}
    const k=p.life/p.max;p.m.position.addScaledVector(p.vel,dt);p.m.position.x+=Math.sin(now*2.3+p.wob)*dt*.012;p.m.position.z+=Math.cos(now*1.9+p.wob)*dt*.01;
    p.m.scale.setScalar(p.s*(p.hot?(.6+.4*k):(1.6-.8*k)));p.m.rotation.z+=p.rot*dt;p.m.material.opacity=(p.hot?.85:.5)*k*(k>.85?(1-k)/.15:1);p.m.visible=true;}
  // swing trail
  if(!DMN.trail){const N=12,geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(N*2*3),3));geo.setAttribute('a',new THREE.BufferAttribute(new Float32Array(N*2),1));
    const idx=[];for(let i=0;i<N-1;i++){const a=i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2);}geo.setIndex(idx);
    const mat=new THREE.ShaderMaterial({uniforms:{t:{value:0}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,
      vertexShader:'attribute float a;varying float vA;void main(){vA=a;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:'varying float vA;uniform float t;void main(){vec3 c=mix(vec3(.35,0.,.12),vec3(1.,.12,.22),vA);c=mix(c,vec3(1.,.75,.8),pow(vA,6.));gl_FragColor=vec4(c,vA*vA*.95);}'});
    DMN.trail=new THREE.Mesh(geo,mat);DMN.trail.frustumCulled=false;DMN.trail.renderOrder=8;DMN.N=N;}
  if(DMN.trail.parent!==host)host.add(DMN.trail);
  const on=e.swingT>0;DMN.pts.unshift([host.worldToLocal(tip.clone()),host.worldToLocal(mid.clone())]);if(DMN.pts.length>DMN.N)DMN.pts.length=DMN.N;
  DMN.fade=on?1:Math.max(0,(DMN.fade||0)-dt*6);DMN.trail.visible=DMN.fade>0&&DMN.pts.length>2;
  if(DMN.trail.visible){const P=DMN.trail.geometry.attributes.position,A=DMN.trail.geometry.attributes.a;for(let i=0;i<DMN.N;i++){const q=DMN.pts[Math.min(i,DMN.pts.length-1)];P.setXYZ(i*2,q[0].x,q[0].y,q[0].z);P.setXYZ(i*2+1,q[1].x,q[1].y,q[1].z);const f=(1-i/(DMN.N-1))*DMN.fade;A.setX(i*2,f);A.setX(i*2+1,f*.25);}
    P.needsUpdate=true;A.needsUpdate=true;}
}
// a kunai that actually flies (흑룡 쿠나이), spinning blade-first, with a pale wind streak
function kunaiFly(a,b,done){try{const P=PREP&&PREP.gun_jp_kunai;let o;
  if(P){o=P.scene.clone(true);o.traverse(m=>{if(m.isMesh){m.material=m.material.clone();m.material.emissive=new THREE.Color(0x9fc8ff);m.material.emissiveIntensity=.35;}});o.scale.setScalar(1.4);}
  else o=new THREE.Mesh(new THREE.ConeGeometry(.03,.3,6),new THREE.MeshBasicMaterial({color:0xcfe6ff}));
  const g=new THREE.Group();g.add(o);scene.add(g);g.position.set(a.x,a.y,a.z);g.lookAt(b.x,b.y,b.z);const L=Math.hypot(b.x-a.x,b.y-a.y,b.z-a.z),dur=Math.max(.06,L/90);
  fx2(g,dur,(gg,k)=>{gg.position.set(a.x+(b.x-a.x)*k,a.y+(b.y-a.y)*k,a.z+(b.z-a.z)*k);o.rotation.z=k*18;if(Math.random()<.7)fxP('trace',0xcfe6ff,true,gg.position,[0,0,0],.12,.02,.18,.7,{});});
  setTimeout(()=>{scene.remove(g);g.traverse(m=>{if(m.material&&m.material.dispose)m.material.dispose();});if(done)done();},dur*1000+30);}catch(err){if(done)done();}}
function setCharAura(model,col){
  const c=model.userData.c;if(!c)return;
  if(col==null){if(c.aura)c.aura.forEach(m=>m.visible=false);return;}
  if(!c.aura){c.aura=[];c.auraMats=[];model.updateMatrixWorld(true);const ms=model.getWorldScale(new THREE.Vector3()).x||1;
    const src=[];c.inner.traverse(o=>{if(o.isSkinnedMesh)src.push(o);});src.forEach(o=>{if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();const bb=o.geometry.boundingBox;const hr=Math.max(bb.max.x-bb.min.x,bb.max.y-bb.min.y,bb.max.z-bb.min.z)||1.8;const off=(.026*hr/1.8).toFixed(5);
      const mat=new THREE.MeshBasicMaterial({color:col,side:THREE.BackSide,transparent:true,opacity:.8,depthWrite:false,fog:false});mat.skinning=true;
      const ou={value:+off};mat.onBeforeCompile=sh=>{sh.uniforms.auraOff=ou;sh.vertexShader='uniform float auraOff;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transformed += normalize(normal) * auraOff;');};
      const m=new THREE.SkinnedMesh(o.geometry,mat);m.bind(o.skeleton,o.bindMatrix);m.frustumCulled=false;m.renderOrder=-1;o.parent.add(m);m.position.copy(o.position);m.quaternion.copy(o.quaternion);m.scale.copy(o.scale);c.aura.push(m);c.auraMats.push(mat);});}
  c.auraMats.forEach(mt=>{mt.color.setHex(col);mt.opacity=.65+.25*Math.sin(performance.now()/180);});c.aura.forEach(m=>m.visible=true);
}
function visFor(o,make){let v=visMap.get(o);if(!v){v=make();if(v){scene.add(v);visMap.set(o,v);}}if(v)v.userData.frame=visFrame;return v;}
let coreVis=null;
// a thrown error inside the sync used to skip the clean-up below, so last round's smokes, black holes and bodies stayed on screen:
// whatever happens, anything that is no longer in a live list is removed
function syncWorld(dt,M){
  if(!M){visFrame++;for(const [o,v] of visMap){disposeObj(v);}visMap.clear();return;}
  try{syncWorldBody(dt,M);}
  finally{const live=new Set();[smokes,M.zones,M.walls,M.binds,M.projs,M.drones,M.drops||[],M.beams,M.missiles,M.sensors||[],M.ents].forEach(L=>{if(L)for(const o of L)if(!o.dead)live.add(o);});
    for(const [o,v] of visMap){if(!live.has(o)){disposeObj(v);visMap.delete(o);}}}
}
function syncWorldBody(dt,M){
  visFrame++;const AF=window.ABFX&&ABFX.ready&&ABFX.ready()?ABFX:null; // new look for ability objects (abilfx.js); each object draws itself through userData.ab
  for(const s of smokes){const v=visFor(s,()=>AF&&AF.smoke(s)||new THREE.Mesh(smokeGeo,new THREE.MeshLambertMaterial({color:s.color||0x93a9ba,emissive:s.color||0,emissiveIntensity:s.color?.5:0,transparent:true,opacity:.95,side:THREE.DoubleSide,depthWrite:false})));
    if(v.userData.ab){v.userData.ab(v,s,dt);continue;}
    if(s.t<0){v.visible=false;continue;}v.visible=true;
    if(s.t<.45){const k=s.t/.45;v.position.set(s.sx+(s.x-s.sx)*k,s.sy+(s.y-s.sy)*k+Math.sin(k*Math.PI)*1.2,s.sz+(s.z-s.sz)*k);v.scale.setScalar(.15);}
    else{v.position.set(s.x,s.y,s.z);v.scale.setScalar(Math.max(.15,s.r));v.material.opacity=(s.color?.75:.95)*Math.min(1,Math.max(0,s.life-s.t));}}
  for(const z of M.zones){const v=visFor(z,()=>{const q=AF&&AF.zone(z);if(q)return q;if(z.kind==='web')return webVis(z);const m=new THREE.Mesh(new THREE.CircleGeometry(z.r,40),new THREE.MeshBasicMaterial({color:z.color,transparent:true,opacity:.4,depthWrite:false,blending:z.kind==='fire'||z.kind==='zap'?THREE.AdditiveBlending:THREE.NormalBlending}));m.rotation.x=-Math.PI/2;m.position.set(z.x,.05+Math.random()*.01,z.z);return m;});
    if(v.userData.ab){v.userData.ab(v,z,dt);continue;}
    const fade=Math.min(1,z.t*4)*Math.min(1,z.life-z.t);v.material.opacity=(z.kind==='trap'?.6:.4)*(z.kind==='fire'||z.kind==='zap'?.75+Math.sin(performance.now()/70)*.25:1)*fade;
    if(z.kind==='trap')v.visible=z.team===M.me.team||z.t<.6;
    if(z.kind==='web'){v.material.opacity=.85*fade;v.scale.setScalar(Math.min(1,z.t*3));}
    if(z.kind==='grav'){if(!v.userData.sph){const sp=new THREE.Mesh(new THREE.SphereGeometry(z.big?1.6:.6,24,16),new THREE.MeshBasicMaterial({color:0x05000a}));sp.position.z=z.big?2.2:1;v.add(sp);const hal=new THREE.Mesh(new THREE.RingGeometry(z.big?1.7:.65,z.big?2.6:1,40),new THREE.MeshBasicMaterial({color:0xb08aff,transparent:true,opacity:.7,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,depthWrite:false}));hal.position.z=z.big?2.2:1;v.add(hal);v.userData.sph=sp;v.userData.hal=hal;}
      v.rotation.z+=dt*3;v.userData.hal.rotation.y=Math.sin(performance.now()/300)*.5;if(Math.random()<.5){const a=Math.random()*6.28,r=z.r;particle(PG.box,0xb08aff,.05,{x:z.x+Math.cos(a)*r,y:.3+Math.random()*2,z:z.z+Math.sin(a)*r},[-Math.cos(a)*r*1.2,0,-Math.sin(a)*r*1.2],{g:0,add:true,life:.8});}}}
  for(const w of M.walls){const v=visFor(w,()=>{const q=AF&&AF.wall(w);if(q)return q;const m=new THREE.Mesh(new THREE.BoxGeometry(w.box.x1-w.box.x0,3.2,w.box.z1-w.box.z0),new THREE.MeshLambertMaterial({color:0x7ee0a1,emissive:0x1f6b42,transparent:true,opacity:.85}));m.position.set((w.box.x0+w.box.x1)/2,1.6,(w.box.z0+w.box.z1)/2);return m;});
    if(v.userData.ab){v.userData.ab(v,w,dt);continue;}
    v.scale.y=Math.min(1,w.t*4);v.position.y=1.6*v.scale.y;if(w.t>w.life-.5)v.material.opacity=.85*Math.max(0,(w.life-w.t)*2);}
  for(const b of M.binds){const t=entById(b.tg);if(!t)continue;const v=visFor(b,()=>cocoonVis());v.position.set(t.x,t.y,t.z);v.userData.bar.parent.children.forEach(o=>{if(o.isMesh&&o.geometry.type==='TorusGeometry')o.rotation.z+=dt*.8;});v.userData.bg.quaternion.copy(camera.quaternion);v.userData.bar.quaternion.copy(camera.quaternion);const k=Math.min(1,b.t*3);v.scale.set(k,k*(t.crouch?.75:1),k);
    v.userData.bar.scale.x=Math.max(.001,1-b.t/b.life);v.userData.lab.visible=t.team===M.me.team;if(v.userData.lab.visible)setCocoonLabel(v,b);}
  for(const p of M.projs){const v=visFor(p,()=>AF&&AF.proj(p)||(p.pumpkin?pumpkinHead(p.size):new THREE.Mesh(new THREE.SphereGeometry(p.size,10,8),new THREE.MeshBasicMaterial({color:p.color}))));
    const k=Math.min(1,p.t/p.dur);v.position.set(lerp(p.o.x,p.p.x,k),lerp(p.o.y,p.p.y,k)+Math.sin(k*Math.PI)*(p.arc!=null?p.arc:.8),lerp(p.o.z,p.p.z,k));
    if(v.userData.ab){v.userData.ab(v,p,dt);continue;}
    if(p.pumpkin){v.rotation.y=Math.atan2(p.p.x-p.o.x,p.p.z-p.o.z);v.rotation.x+=dt*9;if(Math.random()<.6)particle(PG.box,Math.random()<.5?0xff9a2a:0x2a1408,.05,{x:v.position.x,y:v.position.y,z:v.position.z},[R2(-.5,.5),R2(0,1),R2(-.5,.5)],{g:0,add:true,life:.35});}}
  for(const dr of M.drones){if(dr.dead)continue;const v=visFor(dr,()=>dr.rez?makeRezVis():makeDroneVis(dr.col));const q=dronePos(dr);v.position.set(q.x,q.y,q.z);
    const ow=entById(dr.cid);v.rotation.y=(dr.turret||dr.rez)?(dr.aimYaw||0):ow?ow.yaw:0;if(dr.rez&&v.userData.beam){v.userData.beam.visible=dr.state==='work';v.userData.beam.scale.y=.6+Math.sin(performance.now()/90)*.08;}v.userData.rot.forEach((r,i)=>r.rotation.y+=dt*40*(i%2?1:-1));
    v.userData.eye.material.color.setHex(dr.state==='fire'?(Math.sin(performance.now()/60)>0?0xff2020:0x400000):0xff3030);v.userData.dmg.visible=dr.hp<50;v.visible=!(M.me&&M.me.drone===dr);}
  for(const d of (M.drops||[])){const v=visFor(d,()=>makeDropVis(d.wid));if(!v)continue;v.position.set(d.x,(d.y||0)+.1,d.z);v.rotation.y=d.yaw;if(v.userData.ring){v.userData.ring.material.opacity=.35+Math.sin(performance.now()/300)*.15;}}
  if(AF)for(const s of (M.sensors||[])){const v=visFor(s,()=>AF.sensor(s));v.userData.ab(v,s,dt);}
  for(const b of M.beams){const v=visFor(b,()=>{const q=AF&&AF.beam(b);if(q)return q;const g=new THREE.Group();
      const disc=new THREE.Mesh(new THREE.CircleGeometry(b.r,40),new THREE.MeshBasicMaterial({color:b.col,transparent:true,opacity:.35,depthWrite:false,blending:THREE.AdditiveBlending}));disc.rotation.x=-Math.PI/2;disc.position.y=.06;g.add(disc);
      const col=new THREE.Mesh(new THREE.CylinderGeometry(1,1,70,28,1,true),new THREE.MeshBasicMaterial({color:b.col,transparent:true,opacity:.5,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,fog:false}));col.position.y=35;g.add(col);
      const core=new THREE.Mesh(new THREE.CylinderGeometry(1,1,70,16,1,true),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.8,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,fog:false}));core.position.y=35;g.add(core);
      g.userData={disc,col,core};return g;});
    if(v.userData.ab){v.userData.ab(v,b,dt);continue;}
    v.position.set(b.x,b.y,b.z);const U=v.userData,tt=performance.now()/1000;
    if(b.t<0){const k=1+b.t/1.4;U.col.scale.set(.15+k*.2,1,.15+k*.2);U.col.material.opacity=.25+.2*Math.sin(tt*30);U.core.visible=false;U.disc.material.opacity=.2+.25*k;}
    else{const f=Math.min(1,(b.life-b.t)*2);U.core.visible=true;U.col.scale.set(b.r*(.9+.08*Math.sin(tt*40)),1,b.r*(.9+.08*Math.sin(tt*40)));U.core.scale.set(b.r*.45,1,b.r*.45);U.col.material.opacity=.55*f;U.core.material.opacity=.85*f;U.disc.material.opacity=.5*f;
      if(Math.random()<.6)particle(PG.box,Math.random()<.5?0xffffff:b.col,.08,{x:b.x+rand(-b.r,b.r),y:b.y+.2,z:b.z+rand(-b.r,b.r)},[rand(-2,2),rand(3,8),rand(-2,2)],{g:2,add:true,life:.6});}}
  for(const m of M.missiles){const v=visFor(m,()=>{const g=new THREE.Group();const b=new THREE.Mesh(new THREE.CylinderGeometry(.06,.08,.5,8),new THREE.MeshStandardMaterial({color:0xd0d4d8,metalness:.6,roughness:.4}));b.rotation.x=Math.PI/2;g.add(b);
      const tip=new THREE.Mesh(new THREE.ConeGeometry(.06,.16,8),new THREE.MeshStandardMaterial({color:m.col,emissive:m.col,emissiveIntensity:.8}));tip.rotation.x=-Math.PI/2;tip.position.z=-.32;g.add(tip);
      const fl=new THREE.Mesh(new THREE.SphereGeometry(.09,8,6),new THREE.MeshBasicMaterial({color:0xffb040,transparent:true,opacity:.9,blending:THREE.AdditiveBlending,depthWrite:false}));fl.position.z=.3;g.add(fl);return g;});
    v.position.set(m.x,m.y,m.z);v.lookAt(m.x-m.vx,m.y-m.vy,m.z-m.vz);}
  // core
  if(!coreVis){coreVis=new THREE.Group();const base=new THREE.Mesh(new THREE.CylinderGeometry(.32,.38,.22,8),new THREE.MeshLambertMaterial({color:0x2b3036}));base.position.y=.11;coreVis.add(base);
    const c=new THREE.Mesh(new THREE.OctahedronGeometry(.22),new THREE.MeshBasicMaterial({color:0xffb547}));c.position.y=.42;coreVis.add(c);coreVis.userData.c=c;scene.add(coreVis);}
  const C=M.core;coreVis.visible=!!C&&(C.s==='plant'||C.s==='drop');
  if(coreVis.visible){coreVis.position.set(C.x,C.y||0,C.z);const cc=coreVis.userData.c;cc.rotation.y+=dt*2;const rate=C.s==='plant'?(14-C.rem/3.5):3;cc.material.color.setHex(Math.sin(performance.now()/1000*rate)>0?0xffb547:0xff4f7b);coreVis.scale.setScalar(C.s==='drop'?.8:1);}
  // entity models
  for(const e of M.ents){try{
    if(e===M.me&&!(M.specT>0||!e.alive||M.thirdPerson))continue;
    const agentK=(e.kind==='dummy'&&!e.demoChar)?'dummy':e.agent;
    {const old=visMap.get(e);if(old&&!old.userData.real&&haveChar(agentK)){disposeObj(old);visMap.delete(e);}}
    const v=visFor(e,()=>{let m=haveChar(agentK)?makeChar(agentK,{team:M.mode.range||(e.kind==='dummy'&&!e.demoChar)?null:e.team}):null;
      if(m)m.userData.real=true;else{const look=(e.kind==='dummy'&&!e.demoChar)?DUMMY_LOOK:AG(e.agent).look;m=makeHumanoid(look,{team:M.mode.range?null:e.team});}
      if(e.kind!=='dummy'&&e!==M.me&&e.team===M.me.team&&!M.mode.range){const ns=nameSprite(e.name,'#62d3db');ns.position.y=2.25;m.add(ns);m.userData.ns=ns;}
      const mk=new THREE.Sprite(new THREE.SpriteMaterial({map:markTex,depthTest:false,transparent:true}));mk.scale.set(.45,.45,.45);mk.position.y=2.45;mk.renderOrder=998;mk.visible=false;m.add(mk);m.userData.mk=mk;return m;});
    const h=v.userData.h||{};
    if(e.dissolve!=null&&e.dissolve>=0){e.dissolve+=dt;v.scale.setScalar(Math.max(.01,1-e.dissolve*1.6));v.rotation.y+=dt*8;if(e.dissolve>.7)v.visible=false;continue;}
    v.scale.setScalar(1);
    if(e.alive)e._dv=0;else e._dv=(e._dv||0)+dt;
    v.visible=e.alive||e._dv<3.6; // bodies don't lie around: after ~3s they sink away
    const inv=e.alive&&e.team!==M.me.team&&M.now<e.invisT&&!M.mode.range;
    if(inv){v.visible=Math.hypot(e.x-M.me.x,e.z-M.me.z)<2.5?true:false;}
    {const dim=e.alive&&M.now<(e.dimT||-99)&&!inv;const al=dim?(e.team!==M.me.team&&!M.mode.range?.13+.05*Math.sin(M.now*9):.45):1;if(v.userData._al!==al){v.userData._al=al;((v.userData.c&&v.userData.c.mats)||[]).forEach(mt=>{if(al<1){if(mt._oT==null){mt._oT=mt.transparent;mt._oO=mt.opacity;mt.transparent=true;mt.depthWrite=false;mt.needsUpdate=true;}mt.opacity=al;}else if(mt._oT!=null){mt.transparent=mt._oT;mt.opacity=mt._oO;mt.depthWrite=true;mt._oT=null;mt.needsUpdate=true;}});const cg=v.userData.c&&v.userData.c.hold;if(cg)cg.visible=al===1;}}
    v.position.set(e.rx!=null?e.rx:e.x,e.ry!=null?e.ry:e.y,e.rz!=null?e.rz:e.z);if(!e.alive&&e._dv>2.6)v.position.y-=(e._dv-2.6)*.9;v.rotation.y=e._bodyYaw!=null?e._bodyYaw:e.ryaw!=null?e.ryaw:e.yaw;
    const wid=(e.kind==='dummy'&&!e.demoChar)?'pike':curWidOf(e);
    const pst={spd:e.aspd||0,crouch:e.cs||0,air:!e.onGround,pitch:e._bodyYaw!=null?0:e.pitch,fireT:e.fireAnim||0,reloadK:e.reloadT>0&&W(wid).reload?1-e.reloadT/W(wid).reload:-1,throwT:e.throwT||0,dead:e.alive||(e._bfx&&e._bfx.hold)?0:Math.min(1,e.deathT*2.2),deadT:e.alive?0:e.deathT,hitT:e.hitT||0,unarmed:(e.kind==='dummy'&&!e.demoChar),t:e._bfx&&e._bfx.hold&&!e.alive?e._bfx.now:M.now,y:e.y,x:v.position.x,z:v.position.z,kneel:e.planting>0||e.defusing>0,firing:e.fireAnim>0,swapT:e.swapT||0,swingT:e.swingT||0,swingHeavy:!!e.swingHeavy};
    if(v.userData.real){if(e.kind!=='dummy'&&haveGun(wid))setCharGun(v,wid,e.skin||'default',skinLvOf(e));setFoeLook(v,e.kind!=='dummy'&&e.team!==M.me.team&&(!M.mode.range||M.mode.tut));poseChar(v,pst,dt);if(v.userData.c.robot)robotEmotion(v.userData.c,e,dt);{const ac=champAuraColor(e),cc=v.userData.c;setGunAura(cc.gun,ac,false,champAuraLevel(e));setGunAura(cc.gun2,ac,false,champAuraLevel(e));}if(e.flashReq){v.userData.c.flashT=.09;e.flashReq=false;}}
    else{setHeldGun(v,wid,e.skin||'default');if((e.kind==='dummy'&&!e.demoChar)&&h.gun)h.gun.visible=false;poseHumanoid(v,pst,dt);if(h.gun&&(e.kind==='dummy'&&!e.demoChar))h.gun.visible=false;if(e.flashReq){flashModel(v);e.flashReq=false;}}
    if(e._bfx&&window.VFX&&VFX.bodyTick)VFX.bodyTick(e,v,dt);
    if(v.userData.ns)v.userData.ns.visible=e.alive;
    if(v.userData.mk)v.userData.mk.visible=e.alive&&e.team!==M.me.team&&(M.now<e.revealT||M.now-e.spotT<1.2)&&!M.mode.range;
  }catch(err){const v=visMap.get(e);if(v)v.userData.frame=visFrame;if(!e._swWarn){e._swWarn=1;console.warn('ent sync',err);}}}
  for(const [o,v] of visMap){if(v.userData.frame!==visFrame){disposeObj(v);visMap.delete(o);}}
}

/* ---------- lobby stage ---------- */
const lobbyScene=new THREE.Scene();
const lobbyCam=new THREE.PerspectiveCamera(32,1,.1,60);
(function(){
  const c=document.createElement('canvas');c.width=4;c.height=256;const g=c.getContext('2d');
  const gr=g.createLinearGradient(0,0,0,256);gr.addColorStop(0,'#0b1118');gr.addColorStop(.6,'#16222e');gr.addColorStop(1,'#2a1d1a');g.fillStyle=gr;g.fillRect(0,0,4,256);
  {const bt=new THREE.CanvasTexture(c);bt.encoding=THREE.sRGBEncoding;lobbyScene.background=bt;}
  lobbyScene.add(new THREE.HemisphereLight(0xcfe0ff,0x2a2018,1.0));
  const k=new THREE.DirectionalLight(0xffe2c4,2.2);k.position.set(3,5,4);lobbyScene.add(k);
  const r=new THREE.DirectionalLight(0x62d3db,1.4);r.position.set(-4,3,-3);lobbyScene.add(r);
  const f=new THREE.DirectionalLight(0xffb547,.5);f.position.set(0,1,6);lobbyScene.add(f);
  const disc=new THREE.Mesh(new THREE.CylinderGeometry(3.2,3.4,.18,48),new THREE.MeshLambertMaterial({color:0x1b232c}));disc.position.y=-.09;lobbyScene.add(disc);
  const rim=new THREE.Mesh(new THREE.TorusGeometry(3.25,.025,6,64),new THREE.MeshBasicMaterial({color:0xffb547}));rim.rotation.x=Math.PI/2;rim.position.y=.01;lobbyScene.add(rim);
  for(let i=0;i<14;i++){const b=new THREE.Mesh(new THREE.BoxGeometry(.08,rand(2,6),.08),new THREE.MeshBasicMaterial({color:i%3?0x1e2a36:0x2b3d4c}));b.position.set(rand(-9,9),b.geometry.parameters.height/2-.5,rand(-9,-5));lobbyScene.add(b);}
  setTimeout(()=>{try{const pm=new THREE.PMREMGenerator(renderer);const c=document.createElement('canvas');c.width=256;c.height=128;const g=c.getContext('2d');const gr=g.createLinearGradient(0,0,0,128);gr.addColorStop(0,'#1a2a3a');gr.addColorStop(.5,'#6d8496');gr.addColorStop(.55,'#2a2420');gr.addColorStop(1,'#110e0c');g.fillStyle=gr;g.fillRect(0,0,256,128);const t=new THREE.CanvasTexture(c);t.mapping=THREE.EquirectangularReflectionMapping;t.encoding=THREE.sRGBEncoding;lobbyScene.environment=pm.fromEquirectangular(t).texture;}catch(e){}},0);
  lobbyCam.position.set(0,1.45,5.4);lobbyCam.lookAt(0,1.05,0);
})();
const lobbyModels=[];let lobbyKey='';
let lobbyList=[];
function setLobbyModels(list){ // list: [{agent,wid,skin,team}]
  const real=list.map(it=>haveChar(it.agent)&&haveGun(it.wid||'lance')?1:0).join('');
  const key=JSON.stringify(list)+real;if(key===lobbyKey)return;lobbyKey=key;lobbyList=list;
  lobbyModels.forEach(m=>disposeObj(m));lobbyModels.length=0;
  const n=list.length;const sp=n>3?1.05:1.25;
  list.forEach((it,i)=>{let m=null;if(haveChar(it.agent)&&haveGun(it.wid||'lance')){m=makeChar(it.agent,{team:it.team||null});setCharGun(m,it.wid||'lance',it.skin||'default',skinLv(it.skin||'default'));m.userData.real=true;}
    else{m=makeHumanoid(AG(it.agent).look,{team:it.team||null});setHeldGun(m,it.wid||'lance',it.skin||'default');}
    const off=(i-(n-1)/2);m.position.set(off*sp,0,-Math.abs(off)*.55);m.rotation.y=-off*.18+(n===1?.35:0)+(m.userData.real?Math.PI:0);m.userData.slot=i;lobbyScene.add(m);lobbyModels.push(m);});
}
let lobbySpin=0;
function renderLobby(dt,t){
  if(lobbyList.length&&lobbyModels.some(m=>!m.userData.real))setLobbyModels(lobbyList);
  lobbyModels.forEach((m,i)=>{if(lobbyModels.length===1)m.rotation.y=.35+lobbySpin+Math.sin(t*.3)*.15+(m.userData.real?Math.PI:0);
    if(m.userData.real){poseChar(m,{pose:'lobby',anim:'GunIdle',pitch:-.05,t:t+i*.7,x:m.position.x,z:m.position.z},dt);if(m.userData.c.robot)robotEmotion(m.userData.c,null,dt);}else poseHumanoid(m,{spd:0,crouch:0,pitch:-.12,t:t+i,y:0},dt);});
  renderer.render(lobbyScene,lobbyCam);
}

/* ---------- collection preview (second canvas) ---------- */
let pvR=null,pvScene=null,pvCam=null,pvGun=null,pvKey='',pvRot=0;
function initPreview(){
  if(pvR)return;
  try{pvR=new THREE.WebGLRenderer({canvas:$('pv'),antialias:true,alpha:true});}catch(e){pvR=null;return;}
  pvR.setPixelRatio(Math.min(window.devicePixelRatio||1,2));pvR.outputEncoding=THREE.sRGBEncoding;pvR.toneMapping=THREE.ACESFilmicToneMapping;
  pvScene=new THREE.Scene();pvScene.add(new THREE.HemisphereLight(0xdfe6ee,0x30363d,1.3));const dl=new THREE.DirectionalLight(0xffffff,1.8);dl.position.set(2,3,4);pvScene.add(dl);const dl2=new THREE.DirectionalLight(0x9fd8ff,.8);dl2.position.set(-3,1,-2);pvScene.add(dl2);
  pvCam=new THREE.PerspectiveCamera(30,2,.1,20);pvCam.position.set(0,.15,2.2);pvCam.lookAt(0,0,0);
}
function renderPreview(dt,wid,sid){
  if(!pvR)return;
  const cv=$('pv'),w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;
  if(cv.width!==Math.round(w*pvR.getPixelRatio())){pvR.setSize(w,h,false);pvCam.aspect=w/h;pvCam.updateProjectionMatrix();}
  const key=wid+'|'+sid+'|'+(typeof pvLv!=='undefined'?pvLv:0);
  const real=haveGun(wid),smr=skinModelReady(wid,sid);
  if(key+real+smr!==pvKey){pvKey=key+real+smr;disposeObj(pvGun);const t=W(wid).type;
    if(real){pvGun=new THREE.Group();const g=buildGun(wid,sid,false,typeof pvLv!=='undefined'&&pvLv?pvLv:Math.max(1,skinLv(sid,wid)));const b=new THREE.Box3().setFromObject(g);const c=b.getCenter(new THREE.Vector3());g.position.sub(c);pvGun.add(g);const L=Math.max(.2,b.getSize(new THREE.Vector3()).z);pvGun.scale.setScalar((g.userData.vis==='bali'?1.22:1.15)/L);pvGun.userData=g.userData;}
    else{pvGun=gunModel(wid,sid,false);pvGun.scale.setScalar(t==='pistol'||t==='revolver'||t==='knife'?2.6:1.7);}
    pvScene.add(pvGun);}
  pvRot+=dt*.6;pvGun.rotation.set(.15,Math.PI/2+Math.sin(pvRot)*.6,0);if(pvGun.userData.vis==='bali')baliShow(pvGun,dt);
  animGun(pvGun,performance.now()/1000);
  pvR.render(pvScene,pvCam);
}

/* ---------- player cards (2D canvas art) ---------- */
const cardCache={};
function drawCard(id,w,h){
  const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');
  const lin=(stops,x0,y0,x1,y1)=>{const gr=g.createLinearGradient(x0,y0,x1,y1);stops.forEach((s,i)=>gr.addColorStop(i/(stops.length-1),s));return gr;};
  const R=mulberry(id.length*977+w);
  switch(id){
    case 'dusk':g.fillStyle=lin(['#1b2a44','#c66a4f','#f3c294'],0,0,0,h);g.fillRect(0,0,w,h);g.fillStyle='#ffe2a8';g.beginPath();g.arc(w*.7,h*.62,Math.min(w,h)*.16,0,7);g.fill();
      g.fillStyle='#2a1c1a';for(let i=0;i<3;i++){g.beginPath();g.moveTo(0,h);for(let x=0;x<=w;x+=w/12)g.lineTo(x,h*(.72+i*.08)+Math.sin(x/w*6+i)*h*.04);g.lineTo(w,h);g.fill();g.globalAlpha=.8;}g.globalAlpha=1;break;
    case 'circuit':g.fillStyle='#071a1d';g.fillRect(0,0,w,h);g.strokeStyle='#00e5d1';g.lineWidth=Math.max(1,w/120);
      for(let i=0;i<26;i++){let x=R()*w,y=R()*h;g.globalAlpha=.3+R()*.6;g.beginPath();g.moveTo(x,y);for(let k=0;k<4;k++){if(R()<.5)x+=(R()-.5)*w*.4;else y+=(R()-.5)*h*.4;g.lineTo(x,y);}g.stroke();g.fillStyle='#00e5d1';g.fillRect(x-2,y-2,4,4);}g.globalAlpha=1;break;
    case 'tide':g.fillStyle=lin(['#0b2540','#1f6fa8'],0,0,0,h);g.fillRect(0,0,w,h);for(let i=0;i<7;i++){g.strokeStyle='rgba(180,230,255,'+(.15+i*.08)+')';g.lineWidth=h/40;g.beginPath();for(let x=0;x<=w;x+=4)g.lineTo(x,h*(.3+i*.1)+Math.sin(x/w*9+i)*h*.03);g.stroke();}break;
    case 'sakura':g.fillStyle=lin(['#ffe6ee','#f7b6c8','#c76b8a'],0,0,w,h);g.fillRect(0,0,w,h);g.strokeStyle='#5a3340';g.lineWidth=w/30;g.beginPath();g.moveTo(w*.1,h);g.quadraticCurveTo(w*.3,h*.4,w*.85,h*.15);g.stroke();
      for(let i=0;i<40;i++){g.fillStyle=R()<.5?'#fff':'#ff8fb1';g.beginPath();g.ellipse(R()*w,R()*h,w/45,w/80,R()*3,0,7);g.fill();}break;
    case 'storm':g.fillStyle=lin(['#0d0f1f','#24305e'],0,0,0,h);g.fillRect(0,0,w,h);g.strokeStyle='#bfe0ff';g.lineWidth=w/70;g.shadowColor='#7fc4ff';g.shadowBlur=w/20;
      for(let k=0;k<3;k++){let x=w*(.25+k*.25),y=0;g.beginPath();g.moveTo(x,y);while(y<h){x+=(R()-.5)*w*.12;y+=h*.08;g.lineTo(x,y);}g.stroke();}g.shadowBlur=0;break;
    case 'voidfire':case 'void':{g.fillStyle='#05040a';g.fillRect(0,0,w,h);const cx=w/2,cy=h*.45,r=Math.min(w,h)*.32;const rg=g.createRadialGradient(cx,cy,r*.2,cx,cy,r*1.6);rg.addColorStop(0,'#000');rg.addColorStop(.35,'#8a5cff');rg.addColorStop(1,'rgba(138,92,255,0)');g.fillStyle=rg;g.fillRect(0,0,w,h);g.fillStyle='#000';g.beginPath();g.arc(cx,cy,r*.38,0,7);g.fill();break;}
    case 'gold':g.fillStyle=lin(['#3a2a0c','#d4a537','#fff1b0','#b88d24'],0,0,w,h);g.fillRect(0,0,w,h);g.strokeStyle='rgba(58,42,12,.6)';g.lineWidth=w/50;g.strokeRect(w*.08,h*.06,w*.84,h*.88);
      g.fillStyle='rgba(58,42,12,.7)';g.beginPath();const cx=w/2,cy=h/2,s=Math.min(w,h)*.18;g.moveTo(cx,cy-s);g.lineTo(cx+s,cy);g.lineTo(cx,cy+s);g.lineTo(cx-s,cy);g.fill();break;
    case 'dragon':g.fillStyle=lin(['#04201b','#0f3d34','#1d6b58'],0,0,0,h);g.fillRect(0,0,w,h);for(let y=0;y<h;y+=h/12)for(let x=(y/(h/12))%2?w/16:0;x<w;x+=w/8){g.strokeStyle='rgba(110,255,200,.35)';g.lineWidth=1.5;g.beginPath();g.arc(x,y,w/16,0,Math.PI);g.stroke();}
      g.fillStyle='#ff3020';g.beginPath();g.arc(w*.62,h*.4,w/30,0,7);g.fill();break;
    case 'rift':g.fillStyle=lin(['#1a0b24','#3c1d4f'],0,0,0,h);g.fillRect(0,0,w,h);g.strokeStyle='#ff6fd8';g.lineWidth=w/40;g.shadowColor='#ff6fd8';g.shadowBlur=w/15;g.beginPath();g.moveTo(w*.5,0);g.lineTo(w*.42,h*.3);g.lineTo(w*.58,h*.5);g.lineTo(w*.45,h*.75);g.lineTo(w*.52,h);g.stroke();g.shadowBlur=0;break;
    case 'claude':{g.fillStyle=lin(['#1d1410','#3a2018','#d97757'],0,0,w,h);g.fillRect(0,0,w,h);const m=Math.min(w,h),cx=w/2,cy=h*.46;
      g.strokeStyle='rgba(255,220,200,.18)';g.lineWidth=Math.max(1,m/120);for(let i=0;i<18;i++){let x=R()*w,y=R()*h;g.beginPath();g.moveTo(x,y);for(let k=0;k<3;k++){if(R()<.5)x+=(R()-.5)*w*.3;else y+=(R()-.5)*h*.3;g.lineTo(x,y);}g.stroke();}
      const rg=g.createRadialGradient(cx,cy,m*.05,cx,cy,m*.42);rg.addColorStop(0,'rgba(255,200,170,.9)');rg.addColorStop(1,'rgba(217,119,87,0)');g.fillStyle=rg;g.fillRect(0,0,w,h);
      g.strokeStyle='#fff3ea';g.lineWidth=Math.max(2,m/40);g.lineCap='round';g.beginPath();g.arc(cx,cy,m*.2,0,7);g.stroke();
      g.fillStyle='#fff3ea';[[-.07,0],[.07,0]].forEach(([dx,dy])=>{g.beginPath();g.arc(cx+dx*m,cy-m*.03,m*.026,0,7);g.fill();});g.beginPath();g.arc(cx,cy+m*.04,m*.07,.15*Math.PI,.85*Math.PI);g.stroke();
      g.font='700 '+Math.round(m*.12)+'px "Chakra Petch",sans-serif';g.textAlign='center';g.fillText('AI',cx,h*.9);break;}
    case 'ck':{g.fillStyle=lin(['#ffe3f0','#fff6e0','#dff0ff'],0,0,w,h);g.fillRect(0,0,w,h);const m=Math.min(w,h);
      g.fillStyle='rgba(255,255,255,.85)';const cloud=(cx,cy,r)=>{g.beginPath();g.arc(cx,cy,r,0,7);g.arc(cx+r*.9,cy+r*.15,r*.8,0,7);g.arc(cx-r*.9,cy+r*.2,r*.7,0,7);g.fill();};cloud(w*.2,h*.18,m*.07);cloud(w*.8,h*.12,m*.06);cloud(w*.62,h*.9,m*.08);
      g.fillStyle='#ffb6d6';for(let i=0;i<14;i++){const x=R()*w,y=R()*h,s=m*(.012+R()*.012);g.beginPath();g.moveTo(x,y+s);g.bezierCurveTo(x-s*2,y-s,x-s*.3,y-s*2,x,y-s*.6);g.bezierCurveTo(x+s*.3,y-s*2,x+s*2,y-s,x,y+s);g.fill();}
      const imgs=CKIMG();let ok=true;const tall=h>w;const order=tall?[['usagi',.5,.26,.5],['chii',.3,.6,.46],['hachi',.72,.62,.46]]:[['hachi',.2,.55,.62],['chii',.5,.5,.7],['usagi',.8,.52,.66]];
      order.forEach(([n,x,y,s])=>{const im=imgs[n];if(im&&im.complete&&im.naturalWidth){const S=m*s;g.drawImage(im,w*x-S/2,h*y-S/2,S,S);}else ok=false;});
      if(!ok)c._noCache=true;break;}
    case 'hw26':{g.fillStyle=lin(['#12081e','#2a0f3a','#5a1a1a','#ff7a1a'],0,0,0,h);g.fillRect(0,0,w,h);
      const m=Math.min(w,h);g.fillStyle='rgba(255,236,190,.9)';g.shadowColor='#ffd890';g.shadowBlur=m/8;g.beginPath();g.arc(w*.72,h*.24,m*.14,0,7);g.fill();g.shadowBlur=0;
      g.fillStyle='#0a0410';g.beginPath();g.moveTo(0,h);for(let x=0;x<=w;x+=w/16)g.lineTo(x,h*.8-Math.abs(Math.sin(x/w*7))*h*.06);g.lineTo(w,h);g.fill();
      // dead tree
      g.strokeStyle='#0a0410';g.lineCap='round';const br=(x,y,a,l,d)=>{if(d>5||l<2)return;const x2=x+Math.cos(a)*l,y2=y+Math.sin(a)*l;g.lineWidth=Math.max(1,(6-d)*m/90);g.beginPath();g.moveTo(x,y);g.lineTo(x2,y2);g.stroke();br(x2,y2,a-.45-R()*.3,l*.7,d+1);br(x2,y2,a+.4+R()*.3,l*.66,d+1);};br(w*.16,h*.82,-Math.PI/2,h*.2,0);
      // pumpkins with glowing faces
      const pk=(px,py,r)=>{g.fillStyle='#e8661a';for(let i=-1;i<=1;i++){g.beginPath();g.ellipse(px+i*r*.45,py,r*.62,r*.8,0,0,7);g.fill();}g.fillStyle='#ffd34a';g.shadowColor='#ffb020';g.shadowBlur=r*.6;
        g.beginPath();g.moveTo(px-r*.55,py-r*.05);g.lineTo(px-r*.15,py-r*.05);g.lineTo(px-r*.35,py-r*.42);g.fill();g.beginPath();g.moveTo(px+r*.55,py-r*.05);g.lineTo(px+r*.15,py-r*.05);g.lineTo(px+r*.35,py-r*.42);g.fill();
        g.beginPath();g.moveTo(px-r*.65,py+r*.15);for(let j=0;j<=6;j++)g.lineTo(px-r*.65+j*r*.217,py+r*(j%2?.28:.46));g.lineTo(px+r*.65,py+r*.15);g.closePath();g.fill();g.shadowBlur=0;g.fillStyle='#2a4a10';g.fillRect(px-r*.08,py-r*1.05,r*.16,r*.3);};
      pk(w*.5,h*.8,m*.13);pk(w*.82,h*.86,m*.08);
      g.fillStyle='#0a0410';for(let i=0;i<5;i++){const bx=w*(.3+R()*.6),by=h*(.12+R()*.3),s=m*(.03+R()*.03);g.beginPath();g.moveTo(bx,by);g.quadraticCurveTo(bx-s,by-s*.8,bx-s*2,by-s*.2);g.quadraticCurveTo(bx-s,by,bx,by+s*.3);g.quadraticCurveTo(bx+s,by,bx+s*2,by-s*.2);g.quadraticCurveTo(bx+s,by-s*.8,bx,by);g.fill();}
      g.fillStyle='#ffb347';g.font='700 '+Math.round(m*.11)+'px "Chakra Petch",sans-serif';g.textAlign='center';g.fillText('HALLOWEEN 2026',w/2,h*.97-m*.02);break;}
    case 'scout':{g.fillStyle=lin(['#0b0d0c','#1a1f1a','#2a2f26'],0,0,0,h);g.fillRect(0,0,w,h);const m=Math.min(w,h);
      // night-vision scope view: green grain, range rings, a crosshair and a target box
      g.fillStyle='rgba(90,255,140,.06)';for(let i=0;i<500;i++)g.fillRect(R()*w,R()*h,1.5,1.5);
      const cx=w*.6,cy=h*.48;g.strokeStyle='rgba(120,255,160,.55)';g.lineWidth=Math.max(1,w/260);
      for(const r of [.14,.26,.38]){g.beginPath();g.arc(cx,cy,m*r,0,7);g.stroke();}
      g.beginPath();g.moveTo(cx-m*.45,cy);g.lineTo(cx-m*.04,cy);g.moveTo(cx+m*.04,cy);g.lineTo(cx+m*.45,cy);g.moveTo(cx,cy-m*.45);g.lineTo(cx,cy-m*.04);g.moveTo(cx,cy+m*.04);g.lineTo(cx,cy+m*.45);g.stroke();
      g.strokeStyle='#ff8a2a';g.lineWidth=Math.max(1.5,w/180);g.strokeRect(cx+m*.12,cy-m*.2,m*.12,m*.16);
      g.font='700 '+Math.round(m*.06)+'px "Chakra Petch",monospace';g.fillStyle='rgba(140,255,170,.85)';g.textAlign='left';g.fillText('RNG 214m',w*.06,h*.12);g.fillText('REC ●',w*.06,h*.2);
      g.font='800 '+Math.round(m*.13)+'px "Noto Sans KR",sans-serif';g.fillStyle='#ffb070';g.fillText('정찰자',w*.06,h*.9);break;}
    case 'celestial':{g.fillStyle=lin(['#05040c','#141030','#2a2050'],0,0,0,h);g.fillRect(0,0,w,h);const m=Math.min(w,h);
      for(let i=0;i<120;i++){g.globalAlpha=.25+R()*.75;g.fillStyle=R()<.15?'#ffe2a0':'#fff';const s=R()<.08?2.4:1.2;g.fillRect(R()*w,R()*h,s,s);}g.globalAlpha=1;
      // a constellation and a golden ring
      const P=[[.18,.62],[.3,.4],[.45,.48],[.58,.3],[.72,.42],[.84,.25]].map(([x,y])=>[x*w,y*h]);g.strokeStyle='rgba(232,196,106,.75)';g.lineWidth=Math.max(1,w/200);g.beginPath();P.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();
      P.forEach(([x,y])=>{g.fillStyle='#fff6d8';g.shadowColor='#e8c46a';g.shadowBlur=m*.05;g.beginPath();g.arc(x,y,m*.018,0,7);g.fill();});g.shadowBlur=0;
      g.strokeStyle='rgba(232,196,106,.5)';g.lineWidth=m*.012;g.beginPath();g.ellipse(w*.5,h*.78,w*.42,h*.08,0,0,7);g.stroke();
      g.font='800 '+Math.round(m*.13)+'px "Noto Sans KR",sans-serif';g.textAlign='center';g.fillStyle='#ffe9b0';g.fillText('천공',w*.5,h*.9);break;}
    case 'sf':{g.fillStyle=lin(['#03060d','#0a1a2e','#0d2c44'],0,0,0,h);g.fillRect(0,0,w,h);const m=Math.min(w,h);
      // perspective grid floor to a glowing horizon, stars, and a big 67
      g.strokeStyle='rgba(74,224,255,.45)';g.lineWidth=Math.max(1,w/240);const hy=h*.62;for(let i=-10;i<=10;i++){g.beginPath();g.moveTo(w/2+i*w*.02,hy);g.lineTo(w/2+i*w*.16,h);g.stroke();}
      for(let k=1;k<9;k++){const y=hy+(h-hy)*Math.pow(k/8,1.8);g.globalAlpha=.25+k*.07;g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke();}g.globalAlpha=1;
      const hg=g.createLinearGradient(0,hy-h*.12,0,hy+2);hg.addColorStop(0,'rgba(74,224,255,0)');hg.addColorStop(1,'rgba(74,224,255,.55)');g.fillStyle=hg;g.fillRect(0,hy-h*.12,w,h*.12);
      g.fillStyle='#fff';for(let i=0;i<40;i++){g.globalAlpha=.3+R()*.7;g.fillRect(R()*w,R()*hy*.9,1.5,1.5);}g.globalAlpha=1;
      g.font='900 '+Math.round(m*.42)+'px "Chakra Petch",sans-serif';g.textAlign='center';g.textBaseline='middle';g.shadowColor='#4ae0ff';g.shadowBlur=m*.08;g.fillStyle='#e8fbff';g.fillText('67',w/2,hy-m*.2);g.shadowBlur=0;
      g.font='700 '+Math.round(m*.08)+'px "Chakra Petch",sans-serif';g.fillStyle='#4ae0ff';g.fillText('SF PROTOCOL',w/2,hy-m*.02);break;}
    case 'xm26':{g.fillStyle=lin(['#071a12','#0e3324','#3a0a10','#8a1420'],0,0,0,h);g.fillRect(0,0,w,h);const m=Math.min(w,h);
      // warm window glow + snowy hills
      g.fillStyle='rgba(255,214,140,.25)';g.beginPath();g.arc(w*.78,h*.3,m*.22,0,7);g.fill();
      g.fillStyle='#eef4f8';g.beginPath();g.moveTo(0,h);for(let x=0;x<=w;x+=w/20)g.lineTo(x,h*.82-Math.sin(x/w*5)*h*.05);g.lineTo(w,h);g.fill();
      // pine tree with lights and a star
      const tx=w*.28,tb=h*.84,th=h*.62;g.fillStyle='#0f5a32';for(let i=0;i<3;i++){const y0=tb-th*(i*.28),hw=m*(.26-i*.06);g.beginPath();g.moveTo(tx-hw,y0);g.lineTo(tx+hw,y0);g.lineTo(tx,y0-th*.42);g.fill();}
      g.fillStyle='#5a3a1a';g.fillRect(tx-m*.03,tb,m*.06,h*.06);
      const bulbs=['#ff4050','#ffd36a','#6fd6ff','#7aff8a'];for(let i=0;i<16;i++){const yy=tb-R()*th*.85,sp=(tb-yy)/th,xx=tx+(R()*2-1)*m*.24*(1-sp*.9);g.fillStyle=bulbs[i%4];g.shadowColor=bulbs[i%4];g.shadowBlur=m/30;g.beginPath();g.arc(xx,yy,m*.012,0,7);g.fill();}
      g.shadowBlur=m/12;g.shadowColor='#ffe08a';g.fillStyle='#ffe08a';const st=(cx,cy,r)=>{g.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.45:r;g.lineTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr);}g.closePath();g.fill();};st(tx,tb-th*.98,m*.06);g.shadowBlur=0;
      // presents
      const gift=(x,y,s,c)=>{g.fillStyle=c;g.fillRect(x-s,y-s*1.4,s*2,s*1.4);g.fillStyle='#ffd36a';g.fillRect(x-s*.15,y-s*1.4,s*.3,s*1.4);g.fillRect(x-s,y-s*.85,s*2,s*.25);};gift(w*.56,h*.86,m*.06,'#c81e2a');gift(w*.7,h*.88,m*.045,'#1f7a3a');
      g.fillStyle='rgba(255,255,255,.85)';for(let i=0;i<40;i++){g.beginPath();g.arc(R()*w,R()*h*.8,m*(.004+R()*.006),0,7);g.fill();}
      g.fillStyle='#ffe8b0';g.font='700 '+Math.round(m*.11)+'px "Chakra Petch",sans-serif';g.textAlign='center';g.fillText('HOLIDAY 2026',w/2,h*.97-m*.02);break;}
    case 'ace':g.fillStyle=lin(['#2a0d14','#ff4f7b'],0,h,w,0);g.fillRect(0,0,w,h);g.fillStyle='rgba(255,255,255,.9)';g.font='700 '+Math.round(Math.min(w,h)*.42)+'px "Chakra Petch",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('ACE',w/2,h/2);break;
    default:g.fillStyle=lin(['#141c25','#26323d'],0,0,w,h);g.fillRect(0,0,w,h);g.strokeStyle='rgba(255,181,71,.6)';g.lineWidth=Math.max(2,w/60);g.beginPath();g.moveTo(w*.15,h*.85);g.lineTo(w*.5,h*.15);g.lineTo(w*.85,h*.85);g.stroke();
  }
  return c;
}
const _ckImgs={};function CKIMG(){['usagi','chii','hachi'].forEach(n=>{if(!_ckImgs[n]){const i=new Image();i.onload=()=>{for(const k in cardCache)if(k.startsWith('ck|'))delete cardCache[k];if(typeof renderTop==='function')try{renderTop();}catch(e){}};i.src=ASSET_BASE+'ck_ban_'+n+'.png';_ckImgs[n]=i;}});return _ckImgs;}
// animated player cards: the static card is drawn once, then an overlay animates on top every frame
const ANIM_CARD={
  scout:(g,w,h,t)=>{const m=Math.min(w,h),cx=w*.6,cy=h*.48,R=m*.4,a=t*1.6;
    // radar sweep with a fading trail
    for(let i=0;i<24;i++){const a0=a-i*.045;g.fillStyle='rgba(110,255,170,'+(.22*(1-i/24)).toFixed(3)+')';g.beginPath();g.moveTo(cx,cy);g.arc(cx,cy,R,a0-.045,a0);g.closePath();g.fill();}
    g.strokeStyle='rgba(170,255,200,.9)';g.lineWidth=Math.max(1,w/200);g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+Math.cos(a)*R,cy+Math.sin(a)*R);g.stroke();
    // blips light up as the sweep passes them
    [[.3,-.9],[.62,.4],[.8,2.3],[.45,3.6],[.9,5.1]].forEach(([r,b],i)=>{let d=((a-b)%(Math.PI*2)+Math.PI*2)%(Math.PI*2);const lit=Math.max(0,1-d/2.2);if(lit<=0)return;
      const x=cx+Math.cos(b)*R*r,y=cy+Math.sin(b)*R*r;g.fillStyle=(i===1?'rgba(255,160,70,':'rgba(150,255,190,')+lit.toFixed(3)+')';g.beginPath();g.arc(x,y,m*.018*(1+lit*.6),0,7);g.fill();
      if(i===1&&lit>.5){g.strokeStyle='rgba(255,160,70,'+lit.toFixed(3)+')';g.lineWidth=1.5;const s=m*.06;g.strokeRect(x-s,y-s,s*2,s*2);}});
    // rolling scanline + flicker
    const sy=((t*.35)%1)*h;const gr=g.createLinearGradient(0,sy-h*.06,0,sy+h*.01);gr.addColorStop(0,'rgba(120,255,170,0)');gr.addColorStop(1,'rgba(120,255,170,.18)');g.fillStyle=gr;g.fillRect(0,sy-h*.06,w,h*.07);
    if(Math.sin(t*23)>.97){g.fillStyle='rgba(120,255,170,.06)';g.fillRect(0,0,w,h);}
    g.fillStyle='rgba(150,255,190,.85)';g.font='600 '+Math.round(m*.045)+'px monospace';g.fillText('SCAN '+String(Math.floor(t*7)%1000).padStart(3,'0'),w*.06,h*.95);}
};
let _acRaf=0;
function animCard(host,id,w,h){cancelAnimationFrame(_acRaf);const img=host&&host.querySelector('img');if(!img||!ANIM_CARD[id])return;
  let base;try{base=drawCard(id,w,h);}catch(e){return;}const c=document.createElement('canvas');const D=2;c.width=w*D;c.height=h*D;c.style.cssText='width:100%;aspect-ratio:'+w+'/'+h+';display:block';img.replaceWith(c);
  const g=c.getContext('2d');const t0=performance.now();const fr=()=>{if(!c.isConnected)return;g.setTransform(D,0,0,D,0,0);g.drawImage(base,0,0,w,h);ANIM_CARD[id](g,w,h,(performance.now()-t0)/1000);_acRaf=requestAnimationFrame(fr);};fr();}
function cardURL(id,w,h){const k=id+'|'+w+'x'+h;if(!cardCache[k]){try{const c=drawCard(id,w,h);const u=c.toDataURL();if(c._noCache)return u;cardCache[k]=u;}catch(e){cardCache[k]='';}}return cardCache[k];}

// medic rescue robot: the drone body in medic teal with a white cross and a healing beam underneath
function makeRezVis(){
  const g=makeDroneVis(0x5ce0c0);const wm=new THREE.MeshBasicMaterial({color:0xffffff});
  const c1=new THREE.Mesh(new THREE.BoxGeometry(.2,.05,.06),wm),c2=new THREE.Mesh(new THREE.BoxGeometry(.06,.05,.2),wm);c1.position.y=c2.position.y=.18;g.add(c1);g.add(c2);
  g.userData.eye.material=new THREE.MeshBasicMaterial({color:0x5ce0c0});
  const beam=new THREE.Mesh(new THREE.CylinderGeometry(.05,.55,1.1,16,1,true),new THREE.MeshBasicMaterial({color:0x5ce0c0,transparent:true,opacity:.35,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending}));
  beam.geometry.translate(0,-.55,0);beam.visible=false;g.add(beam);g.userData.beam=beam;
  const _set=g.userData.eye.material.color.setHex.bind(g.userData.eye.material.color);g.userData.eye.material.color.setHex=()=>_set(0x5ce0c0);
  return g;}
// a gun lying on the floor: the real weapon model laid on its side, sized to the weapon, with a soft ring so it's easy to spot
function makeDropVis(wid){
  const g=new THREE.Group();let gun=null;
  try{gun=typeof buildGun==='function'?buildGun(wid,'default',false,4):null;}catch(e){gun=null;}
  if(!gun)gun=gunModel(wid,'default',false);
  if(gun.userData&&gun.userData._glove){gun=gunModel(wid,'default',false);}
  const box=new THREE.Box3().setFromObject(gun),sz=box.getSize(new THREE.Vector3()),ctr=box.getCenter(new THREE.Vector3());
  const want=W(wid).slot==='p'?.95:.4,k=want/Math.max(.001,sz.x,sz.y,sz.z);
  const holder=new THREE.Group();gun.position.sub(ctr);holder.add(gun);holder.scale.setScalar(k);holder.rotation.z=Math.PI/2;holder.position.y=Math.min(sz.x,sz.y)*k*.5;g.add(holder);
  const ring=new THREE.Mesh(new THREE.RingGeometry(.36,.44,32),new THREE.MeshBasicMaterial({color:0xffe08a,transparent:true,opacity:.4,depthWrite:false,blending:THREE.AdditiveBlending}));ring.rotation.x=-Math.PI/2;ring.position.y=-.06;g.add(ring);g.userData.ring=ring;
  return g;}
