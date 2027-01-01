'use strict';
/* ================= INPUT, VIEWMODEL, LOOP, BOOT ================= */
const inMatchView=()=>M&&!$('hud').hidden;
addEventListener('keydown',e=>{
  if(e.target&&(e.target.tagName==='INPUT'||e.target.tagName==='SELECT'||e.target.tagName==='TEXTAREA'))return;
  if(!inMatchView())return;
  if(!$('setOv').hidden)return;
  if(PREVENT.has(e.code))e.preventDefault();
  if(e.code==='Tab'){showBoard(true);return;}
  keys[e.code]=true;if(e.repeat)return;
  initAudio();
  if(e.code==='KeyB'){if(shopOpen)closeShop();else openShop();return;}
  if(e.code==='Escape'&&shopOpen){closeShop();return;}
  if(e.code==='KeyP'||e.code==='Escape'){togglePause();return;}
  if(M.paused||shopOpen)return;
  if(e.code==='Digit4'){xhNext();return;}
  const me=M.me;
  if(!me.alive){if(e.code==='Space')pickSpec(1);return;}
  if(me.mtr){if(e.code==='KeyG'||e.code==='Space'){mtrKey(me);me._gBlock=true;}else if(e.code==='KeyO')doPing(me);return;}
  if(e.code==='Digit1')swapTo(me,'p');else if(e.code==='Digit2')swapTo(me,'s');else if(e.code==='Digit3')swapTo(me,'k');
  else if(e.code==='KeyR'){if(me.drone)droneToAuto(me);else startReload(me);}
  else if(e.code==='KeyG'){if(tryPickup(me)||typeof mtrKey==='function'&&mtrKey(me))me._gBlock=true;}
  else if(e.code==='KeyO')doPing(me);
  else if(e.code==='KeyC'&&AG(me.agent).abil.C)castAbility(me,'C');else if(e.code==='KeyQ')castAbility(me,'Q');else if(e.code==='KeyE')castAbility(me,'E');else if(e.code==='KeyX')castAbility(me,'X');
  else if(e.code==='KeyZ')aimPress(true);
  else if(e.code==='KeyT'||e.code==='KeyY')doInspect(me);
  else if(e.code==='KeyV'&&S().divot){me.yaw+=Math.PI;tone(300,.05,.05,'sine');}
  else if(e.code==='KeyH'||e.code==='KeyV')doSpray(me);
});
addEventListener('keyup',e=>{keys[e.code]=false;if(e.code==='KeyG'&&M&&M.me)M.me._gBlock=false;if(e.code==='Tab')showBoard(false);if(e.code==='KeyZ'&&M)aimPress(false);});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;inp.mouse=false;inp.touchFire=false;showBoard(false);});
addEventListener('wheel',e=>{if(inMatchView()&&!shopOpen&&!M.paused&&e.target===canvas&&M.me.alive&&!M.me.mtr)swapTo(M.me,'toggle');},{passive:true});
document.addEventListener('pointerlockchange',()=>{inp.locked=document.pointerLockElement===canvas;if(inp.locked){inp.noLock=false;inp.lockFails=0;}
  if(!inp.locked){inp.mouse=false;inp.lockRetryAt=performance.now()+1100; // browsers refuse a new lock for about a second after ESC
    if(M&&M.me&&S().aimMode==='hold'&&!W(curWidOf(M.me)).scope)M.me.scoped=false;if(M&&M.me&&S().scopeMode==='hold')M.me.scoped=false;}});
// a refused lock is only temporary: fall back to drag-look for now and try again on the next click (after ESC the browser needs ~1 s)
function lockFail(){inp.lockFails=(inp.lockFails||0)+1;inp.noLock=true;inp.lockRetryAt=performance.now()+(inp.lockFails>6?4000:1100);}
document.addEventListener('pointerlockerror',lockFail);
// on a tablet or phone the cursor is never locked by itself (it stayed hidden until Esc); the setting can turn it on for a real mouse
const wantLock=()=>{const v=S().plock;if(v!=null)return !!v;try{return !matchMedia('(pointer: coarse)').matches;}catch(e){return true;}};
// a finger also arrives as a mouse click a moment later: those clicks are not a mouse
let touchT=-1e9;addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')touchT=performance.now();},{capture:true,passive:true});addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')touchT=performance.now();},{capture:true,passive:true});
const fromTouch=e=>!!(e.sourceCapabilities&&e.sourceCapabilities.firesTouchEvents)||performance.now()-touchT<700;
function askLock(){
  if(!wantLock()){inp.noLock=true;return;}
  if(inp.locked)return;const now=performance.now();
  if(now<(inp.lockRetryAt||0)||now-(inp.lockAsked||0)<400)return;
  inp.lockAsked=now;
  try{const r=canvas.requestPointerLock();if(r&&r.catch)r.catch(lockFail);}catch(err){lockFail();}
  setTimeout(()=>{if(!inp.locked&&document.pointerLockElement!==canvas&&performance.now()-inp.lockAsked>=600&&!inp.noLock)lockFail();},650);
}
addEventListener('mousemove',e=>{if(!inMatchView()||M.paused||shopOpen)return;if(inp.locked)look(e.movementX,e.movementY,.0022);else if(inp.noLock&&e.buttons)look(e.movementX,e.movementY,.0035);});
canvas.addEventListener('contextmenu',e=>e.preventDefault());
// mousedown/mouseup report every button even while another is held, so aiming never blocks firing
canvas.addEventListener('mousedown',e=>{
  if(fromTouch(e))return;
  initAudio();canvas.focus();
  if(!inMatchView()||M.paused||shopOpen)return;
  askLock();
  if(!M.me.alive&&!M.mode.tdm&&!M.mode.range){if(e.button===0)pickSpec(1);return;}
  if(e.button===0)inp.mouse=true;else if(e.button===2)aimPress(true);else if(e.button===1){e.preventDefault();doPing(M.me);}
});
addEventListener('mouseup',e=>{if(e.button===0)inp.mouse=false;else if(e.button===2&&M)aimPress(false);});
// touch: left side joystick, right side look; buttons handled separately
const looks=new Map();let stickId=null,stickOx=0,stickOy=0;
canvas.addEventListener('touchstart',e=>{if(inMatchView()&&e.cancelable)e.preventDefault();},{passive:false}); // no long-press menu, no stand-in mouse clicks
canvas.addEventListener('pointerdown',e=>{
  if(e.pointerType==='mouse')return;
  {const a=document.activeElement;if(a&&typingIn(a))a.blur();}
  initAudio();if(!inMatchView()||M.paused||shopOpen)return;
  if(!M.me.alive&&!M.mode.tdm&&!M.mode.range){pickSpec(1);return;}
  if(e.clientX<innerWidth*.42&&stickId===null){stickId=e.pointerId;stickOx=e.clientX;stickOy=e.clientY;const s=$('stick');s.style.left=e.clientX+'px';s.style.top=e.clientY+'px';s.style.display='block';$('knob').style.transform='';}
  else looks.set(e.pointerId,{x:e.clientX,y:e.clientY});
});
addEventListener('pointermove',e=>{
  if(e.pointerType==='mouse')return;
  if(e.pointerId===stickId){let dx=e.clientX-stickOx,dy=e.clientY-stickOy;const l=Math.hypot(dx,dy),m=50;if(l>m){dx*=m/l;dy*=m/l;}joy.x=dx/m;joy.y=dy/m;$('knob').style.transform='translate('+dx+'px,'+dy+'px)';return;}
  const L=looks.get(e.pointerId);if(!L||!M)return;look(e.clientX-L.x,e.clientY-L.y,.0055);L.x=e.clientX;L.y=e.clientY;
});
function endPointer(e){if(e.pointerId===stickId){stickId=null;joy.x=joy.y=0;$('stick').style.display='none';}looks.delete(e.pointerId);}
addEventListener('pointerup',endPointer);addEventListener('pointercancel',endPointer);
function holdBtn(id,onDown,onUp,aim){
  const el=$(id);
  el.addEventListener('touchstart',e=>{if(!document.body.classList.contains('tedit')&&e.cancelable)e.preventDefault();},{passive:false});
  el.addEventListener('pointerdown',e=>{if(document.body.classList.contains('tedit'))return;e.preventDefault();e.stopPropagation();initAudio();if(!M)return;el.classList.add('on');onDown();if(aim)looks.set(e.pointerId,{x:e.clientX,y:e.clientY});
    const up=ev=>{if(ev.pointerId!==e.pointerId)return;el.classList.remove('on');if(onUp)onUp();looks.delete(e.pointerId);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);};
    addEventListener('pointerup',up);addEventListener('pointercancel',up);});
}
holdBtn('tFire',()=>{inp.touchFire=true;},()=>{inp.touchFire=false;},true);
holdBtn('tJump',()=>{inp.touchJump=true;},()=>{inp.touchJump=false;});
holdBtn('tCrouch',()=>{inp.touchCrouch=true;},()=>{inp.touchCrouch=false;});
holdBtn('tReload',()=>{if(M.me.drone)droneToAuto(M.me);else startReload(M.me);});holdBtn('tSwap',()=>swapTo(M.me,'toggle'));
holdBtn('tAim',()=>aimPress(true),()=>aimPress(false),true);
holdBtn('tQ',()=>castAbility(M.me,'Q'));holdBtn('tE',()=>castAbility(M.me,'E'));holdBtn('tX',()=>castAbility(M.me,'X'));
holdBtn('tInsp',()=>doInspect(M.me));
holdBtn('tPick',()=>{if(M.me.mtr||!tryPickup(M.me))if(typeof mtrKey==='function')mtrKey(M.me);});holdBtn('tDrAuto',()=>{if(M.me.drone)droneToAuto(M.me);});
holdBtn('tPlant',()=>{inp.touchPlant=true;},()=>{inp.touchPlant=false;});
holdBtn('tShop',()=>openShop());
holdBtn('tPing',()=>doPing(M.me));
holdBtn('tBoard',()=>showBoard($('board').hidden));

// inspect (T / touch button): champions plays its anthem right away (restarts if already playing), halloween says trick or treat
// SF BREAKER inspect: a crackling field radio (synthesised: band-limited noise gated in bursts, a squelch and two chirps)
function radioStatic(){if(!AC)return;const t0=AC.currentTime,out=AC.createGain();out.gain.value=.22;out.connect(master||AC.destination);
  const bp=AC.createBiquadFilter();bp.type='bandpass';bp.frequency.value=1900;bp.Q.value=1.4;const hp=AC.createBiquadFilter();hp.type='highpass';hp.frequency.value=450;bp.connect(hp);hp.connect(out);
  const src=AC.createBufferSource();src.buffer=noiseBuf;src.loop=true;const g=AC.createGain();g.gain.value=0;src.connect(g);g.connect(bp);src.start(t0);src.stop(t0+1.9);
  let t=t0;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.9,t+.02); // squelch open
  while(t<t0+1.6){const on=.03+Math.random()*.12,off=.01+Math.random()*.06;g.gain.setValueAtTime(.35+Math.random()*.65,t);t+=on;g.gain.setValueAtTime(Math.random()*.08,t);t+=off;}
  g.gain.setValueAtTime(.8,t);g.gain.linearRampToValueAtTime(0,t+.12);
  [[0,1800,2400],[1.68,2400,1600]].forEach(([d,f0,f1])=>{const o=AC.createOscillator(),og=AC.createGain();o.type='square';o.frequency.setValueAtTime(f0,t0+d);o.frequency.linearRampToValueAtTime(f1,t0+d+.09);og.gain.setValueAtTime(.05,t0+d);og.gain.linearRampToValueAtTime(0,t0+d+.1);o.connect(og);og.connect(bp);o.start(t0+d);o.stop(t0+d+.12);});
  const v=AC.createOscillator(),vg=AC.createGain();v.type='sawtooth';v.frequency.value=140;vg.gain.value=0;v.connect(vg);vg.connect(bp);v.start(t0+.25);v.stop(t0+1.4); // a garbled voice under the static
  for(let k=0;k<9;k++){const a=t0+.3+k*.11;vg.gain.setValueAtTime(.04+Math.random()*.05,a);v.frequency.setValueAtTime(110+Math.random()*90,a);vg.gain.setValueAtTime(0,a+.07);}
  setTimeout(()=>{try{out.disconnect();}catch(e){}},2200);}
function doInspect(me){
  if(!me||!me.alive||me.scoped)return;if(baliOn()&&W(curWidOf(me)).melee){initAudio();baliInspect(me);return;}me.inspectT=2;const isk=skinFor(curWidOf(me));initAudio();
  const go=()=>{if(isk==='sf'&&curWidOf(me)==='breaker'){radioStatic();return;}if(isk==='chiikawa'){if(performance.now()<CKS.until){stopCkSong();}else playCkSong(1);return;}if(isk==='champions')playAnthem(1,true);else if(acc&&acc.skins&&acc.skins.includes('champions')&&!(isk==='halloween'||me.agent==='jack'))toast('챔피언스 스킨을 낀 무기(LANCE·칼)를 들고 살펴보기를 누르면 노래가 나와요');else if(isk==='holiday'){if(M.now>(me._tot||-99)){me._tot=M.now+2;[1319,1568,1319,1976,1568,2637].forEach((f,i)=>setTimeout(()=>{tone(f,.45,.06,'triangle');tone(f*2,.2,.02,'sine');},i*150));}}else if(isk==='halloween'||me.agent==='jack'){if(M.now>(me._tot||-99)){me._tot=M.now+2.2;trickOrTreat(1);}}};
  if(AC&&AC.state==='suspended')AC.resume().then(go,go);else go();
}
/* ---------- first-person weapon pose ---------- */
// reload pose: the gun comes up toward the middle and turns so the magazine well faces you (x,y,z, pitch,yaw,roll)
var RL_POSE=[-.08,.06,.09,.25,.3,.65],RL_POSE_PIS=[-.07,.07,.08,.2,.25,.5],RL_POSE_REV=[-.08,.06,.08,.3,.3,.9],RL_MAGD=[-.13,.05],RL_MAGD_PIS=[-.075,.04];
const ADS_T={pistol:.12,revolver:.14,smg:.13,rifle:.18,shotgun:.2,lmg:.28,marksman:.2,sniper:.2};
// spent casings flying out of the ejection port (first person only)
const vmShells=[],SHELL_MAT=new THREE.MeshLambertMaterial({color:0xc99a3e,emissive:0x2a1c00});
// rounds and spent casings (first person): brass that matches the gun, thrown out of its ejection port and tumbling
const BRASS=new THREE.MeshStandardMaterial({color:0xd8a945,metalness:.85,roughness:.32,emissive:0x2a1a00});
const COPPER=new THREE.MeshStandardMaterial({color:0xb5652f,metalness:.8,roughness:.35});
const SHELL_RED=new THREE.MeshStandardMaterial({color:0xb3262a,roughness:.55,metalness:.1});
const RND_GEO={};
function roundGeo(kind){if(RND_GEO[kind])return RND_GEO[kind];const sz={rifle:[.0048,.042,.018],pistol:[.0047,.02,.009],sniper:[.0062,.06,.026],shell:[.0095,.058,0]}[kind]||[.0047,.02,.009];
  const g={case:new THREE.CylinderGeometry(sz[0],sz[0],sz[1],10),tip:sz[2]?new THREE.ConeGeometry(sz[0]*.9,sz[2],10):null,r:sz[0],L:sz[1],tl:sz[2]};
  g.case.rotateX(Math.PI/2);if(g.tip){g.tip.rotateX(-Math.PI/2);g.tip.translate(0,0,-(sz[1]/2+sz[2]/2));}g.case._shared=true;if(g.tip)g.tip._shared=true;RND_GEO[kind]=g;return g;}
const SEMI_VIS={scp:1,sfp:1};
function vmType(w){return w.type==='revolver'&&vmRGun&&SEMI_VIS[vmRGun.userData.vis]?'pistol':w.type;}
function roundKind(w){return w.type==='sniper'||w.type==='marksman'?'sniper':w.type==='shotgun'?'shell':(w.type==='pistol'||w.type==='revolver'||w.type==='smg')?'pistol':'rifle';}
// a whole cartridge (case + bullet), or only the case when spent
function makeRound(kind,spent){const g=roundGeo(kind),o=new THREE.Group();o.add(new THREE.Mesh(g.case,kind==='shell'?SHELL_RED:BRASS));
  if(kind==='shell'){const b=new THREE.Mesh(new THREE.CylinderGeometry(g.r*1.02,g.r*1.02,.012,10).rotateX(Math.PI/2).translate(0,0,g.L/2-.006),BRASS);o.add(b);}
  else if(!spent&&g.tip)o.add(new THREE.Mesh(g.tip,COPPER));o.traverse(m=>{if(m.isMesh){m.renderOrder=6;m.frustumCulled=false;}});return o;}
function vmShell(w,delay){if(!vmReal||!vmRGun||w.melee||w.heat||w.proj||(w.special&&w.id!=='slinger')||vmType(w)==='revolver')return;
  if(delay){setTimeout(()=>{if(vmRGun&&M&&M.me&&W(curWidOf(M.me))===w)vmShell(w,0);},delay*1000);return;}
  const u=vmRGun.userData,mv=u.muzzleV||new THREE.Vector3(0,0,-.4),sv=u.sightV||new THREE.Vector3(0,.06,0);
  vmCam.updateMatrixWorld(true);const lp=u.portV?u.portV.clone():new THREE.Vector3(.014,sv.y*.6,mv.z*.2);const p=vmRGun.localToWorld(lp);vmCam.worldToLocal(p);
  const kind=roundKind(w);const m=makeRound(kind,true);m.position.copy(p);m.quaternion.copy(vmRGun.getWorldQuaternion(new THREE.Quaternion()).premultiply(vmCam.getWorldQuaternion(new THREE.Quaternion()).invert()));vmCam.add(m);
  // out to the right and up, a little back toward you, spinning end over end
  const big=kind==='sniper'||kind==='shell',pis=kind==='pistol';
  m.scale.setScalar(1.6);vmShells.push({m,v:new THREE.Vector3(rand(.6,1.0)*(big?.8:1),rand(pis?.8:.6,pis?1.2:.9),rand(.05,.25)),life:.9,sp:new THREE.Vector3(rand(-20,-10),rand(-6,6),rand(-14,14)),bounce:0});
  if(vmShells.length>16){const o=vmShells.shift();vmCam.remove(o.m);}}
function tickShells(dt){for(let i=vmShells.length-1;i>=0;i--){const s=vmShells[i];s.life-=dt;s.v.y-=4.5*dt;s.m.position.addScaledVector(s.v,dt);s.m.rotation.x+=s.sp.x*dt;s.m.rotation.y+=s.sp.y*dt;s.m.rotation.z+=s.sp.z*dt;
  if(s.life<=0){vmCam.remove(s.m);vmShells.splice(i,1);}}}
const VMPOS={pistol:[.22,-.2,-.42],revolver:[.22,-.2,-.42],smg:[.24,-.23,-.46],shotgun:[.25,-.25,-.48],rifle:[.24,-.24,-.48],sniper:[.25,-.25,-.48],marksman:[.25,-.25,-.48],lmg:[.25,-.26,-.47],knife:[.2,-.2,-.36]};
function updateVMPose(dt){
  const e=M.me,w=W(curWidOf(e));
  e.kick=Math.max(0,e.kick-dt*12);
  // aim down sights: eased in over a per-weapon time like most shooters (smoothstep), not an endless exponential creep
  {const on=(e.scoped&&!w.scope&&!w.melee)?1:0;e._adsL=clamp((e._adsL||0)+(on?1:-1)*dt/(ADS_T[w.type]||.18),0,1);const u=e._adsL;e._ads=u*u*(3-2*u);}
  // recoil recovery: once you stop shooting the view drifts back down by what the kick added (minus what you already pulled down yourself)
  if(e._rAcc>0){const d=e._plR!=null?e.pitch-e._plR:0;if(d<0)e._rAcc=Math.max(0,e._rAcc+d);
    if(M.now-(e._lastShotT||-9)>.14&&e._rAcc>0&&e.alive){const r=Math.min(e._rAcc,dt*(.8+e._rAcc*7));e.pitch-=r;e._rAcc-=r;}}
  e._plR=e.pitch;
  if(e._rlSrc&&e.reloadT<=0)stopReloadSound(e);
  try{tickShells(dt);}catch(err){vmShells.length=0;}
  const ad=e._ads||0;
  const bob=(e.onGround?Math.min(1,e.aspd/6.6):0)*(S().bob===false?.15:1)*(1-.85*ad);
  const p=VMPOS[w.type]||VMPOS.rifle;let x=p[0],y=p[1],z=p[2],rx=0,ry=0,rz=0;
  if(e.scoped&&!w.scope&&!w.melee){x=0;y=-.17;z-=.04;}
  const bx0=x,by0=y,bz0=z;
  // walk sway driven by the stride (a figure-8: side to side once per two steps, a dip on every footfall)
  e._ph=(e._ph||0)+dt*(e.onGround?Math.min(e.aspd,8)*.98:0);const ph=e._ph;
  x+=Math.sin(ph)*.011*bob;y+=(.006-Math.abs(Math.cos(ph))*.016)*bob;rz+=Math.sin(ph)*.014*bob;ry+=Math.cos(ph)*.008*bob;rx+=Math.abs(Math.sin(ph))*.01*bob;
  { // look sway, breathing, landing dip, strafe tilt
    const dyw=e._ly==null?0:angDiff(e._ly,e.yaw),dp=e._lp==null?0:e.pitch-e._lp;e._ly=e.yaw;e._lp=e.pitch;const kk=Math.min(1,dt*9);
    e._sx=lerp(e._sx||0,clamp(dyw*1.4,-.07,.07),kk);e._sy=lerp(e._sy||0,clamp(-dp*1.4,-.06,.06),kk);
    if(e.onGround&&e._air){e._dip=Math.min(.06,Math.max(.02,-(e._vy||0)*.008));}e._air=!e.onGround;e._vy=e.vy;
    e._dip=Math.max(0,(e._dip||0)-dt*.25);
    const side=e.vx*Math.cos(e.yaw)-e.vz*Math.sin(e.yaw);e._tilt=lerp(e._tilt||0,clamp(-side*.012,-.06,.06),Math.min(1,dt*6));
    x+=e._sx*.5;y+=e._sy*.4-e._dip+Math.sin(M.now*1.7)*.0035;ry+=e._sx*1.1;rx+=e._sy*.6;rz+=e._tilt+e._sx*.6;
    if(e.aspd>5&&e.onGround&&!e.scoped){rz+=.05;ry+=.06;y-=.015;}
  }
  z+=e.kick*.06;rx+=e.kick*.09;
  if(w.melee){ry=-.12;rz=.1;
    if(e.swingT>(e._pswing||0)+.01)e._sdir=-(e._sdir||1);e._pswing=e.swingT;
    if(e.swingT>0){const k=1-e.swingT/(e.swingHeavy?.45:.3),d=e._sdir||1;
      const K=e.swingHeavy?[[0,[0,0,0,0,0,0]],[.35,[.03,.06,.09,.35,0,.2]],[.6,[-.04,-.02,-.3,-.25,0,.1]],[1,[0,0,0,0,0,0]]]
        :[[0,[0,0,0,0,0,0]],[.22,[.07*d,.07,.02,.3,-.55*d,.55*d]],[.55,[-.13*d,-.03,-.1,-.32,.9*d,-.7*d]],[1,[0,0,0,0,0,0]]];
      let a=K[0],b=K[1];for(let i=1;i<K.length;i++){if(k<=K[i][0]){a=K[i-1];b=K[i];break;}}
      const u=clamp((k-a[0])/Math.max(1e-3,b[0]-a[0]),0,1),s=u*u*(3-2*u);const f=i=>a[1][i]+(b[1][i]-a[1][i])*s;
      x+=f(0);y+=f(1);z+=f(2);rx+=f(3);ry+=f(4);rz+=f(5);}
    if(e.swapT>0)rz+=e.swapT*5;}
  if(e.reloadT>0&&w.reload){const k=1-e.reloadT/w.reload,sn=Math.sin(k*Math.PI);
    // roll the gun over so the magazine well (or the revolver's cylinder) faces you, like a shooter does
    if(vmRGun&&(vmRGun.userData._magG||vmType(w)==='revolver')){const wt=vmType(w);const P=wt==='revolver'?RL_POSE_REV:wt==='pistol'?RL_POSE_PIS:RL_POSE;x+=sn*P[0];y+=sn*P[1];z+=sn*P[2];rx+=sn*P[3];ry+=sn*P[4];rz+=sn*P[5];}else{rx-=sn*.7;y-=sn*.08;}}
  {const ts=M.now-(e._lastShotT||-9);if(e._shk&&ts<.25){const d=Math.exp(-ts*22)*(1-.6*(e._ads||0));rx+=e._shk[0]*d;ry+=e._shk[1]*d;rz+=e._shk[2]*d;}}
  const scoutA=e.skin==='hunter'&&!w.melee&&skinLv('hunter',w.id)>=3; // 정찰자 Lv.3: own draw, inspect and reload flourish
  if(e.inspectT>0){const k=1-e.inspectT/2;
    if(scoutA){const P=kfLerp(SCOUT_INSPECT,k);x+=P[0];y+=P[1];z+=P[2];rx+=P[3];ry+=P[4];rz+=P[5];if(k>.62&&k<.66&&vmRGun&&(!e._scIns||M.now-e._scIns>1.5)){e._scIns=M.now;scoutScan(vmRGun,M.now);}}
    else{const s=Math.sin(k*Math.PI);ry+=s*1.3;rz+=Math.sin(k*Math.PI*2)*.5;x-=s*.12;y+=s*.04;}}
  if(scoutA&&e.reloadT>0&&w.reload){const k=1-e.reloadT/w.reload;if(k>.82){const u=(k-.82)/.18,sn=Math.sin(u*Math.PI);rz-=sn*.55;y+=sn*.025;x-=sn*.02;}}
  if(e.throwT>0&&!W(curWidOf(e)).dual){y-=e.throwT*.25;rx+=e.throwT*.4;}
  if(e.swapT>0){if(scoutA){const u=e.swapT/.35;y-=u*u*.55;rz+=u*u*2.6;rx-=u*.35;x+=u*.06;if(!e._scDraw||e._scDraw<M.now-.5){e._scDraw=M.now;if(vmRGun)setTimeout(()=>{try{scoutScan(vmRGun,M.now);}catch(err){}},250);}}else y-=e.swapT*.8;}
  if(e.planting>0||e.defusing>0)y-=.5;
  vm.position.set(x,y,z);vm.rotation.set(rx,ry,rz);
  if(e.alive)vm.visible=!(e.scoped&&w.scope)&&!e.drone&&!e.mtr&&!(M.now<(e.dimT||-99));
  if(vmReal&&vmRGun){
    const cen=S().vmPos==='center'?1:0;
    if(w.melee){knifeVM(e,dt);}
    else{e._kOn=false;e._kProxy=false;vmPlace(vmRGun,w.type,e._ads,{dx:(x-bx0)*(1-e._ads*.7)-cen*.085*(1-e._ads),dy:(y-by0)*(1-e._ads*.7)+cen*.01,dz:(z-bz0)*(1-e._ads*.5),rx:rx*(1-e._ads*.6),ry:ry-cen*.03,rz});}
    if(w.id==='pumpkin'){vmRGun.position.y+=.07;vmRGun.position.x-=.02;}
    if(vmLGun){vmRGun.position.y+=(w.id==='slinger'?-.035:.1)-.03*(e._ads||0);vmRGun.position.z-=.03;vmRGun.position.x+=.01;vmRGun.rotation.y+=.08;}
    if(vmLGun){vmLGun.position.set(-vmRGun.position.x,vmRGun.position.y,vmRGun.position.z);vmLGun.rotation.set(vmRGun.rotation.x,-vmRGun.rotation.y,-vmRGun.rotation.z,'YXZ');vmLGun.visible=vmRGun.visible;
      if(e.throwT>0){const k=1-e.throwT,sn=Math.sin(k*Math.PI);vmLGun.position.y+=.06*sn;vmLGun.position.z+=.04-.1*k;vmLGun.position.x+=.03*sn;vmLGun.rotation.x+=.35*sn;}}
    if(vmKnifeL){const ad=e._ads||0;vmKnifeL.visible=vmRGun.visible&&ad<.6;vmKnifeL.position.set(-.17+(x-bx0)*.4,-.2+(y-by0)*.6-ad*.1,-.36+(z-bz0)*.4);vmKnifeL.rotation.set(1.0+rx*.5,.35,.25,'YXZ');
      if(e.throwT>0){const k=1-e.throwT,sn=Math.sin(k*Math.PI);vmKnifeL.position.y+=.07*sn;vmKnifeL.position.z+=.05-.12*k;vmKnifeL.rotation.x+=.4*sn;}}
    vmCam.updateMatrixWorld(true);
    let lt=null;
    // magazine: out with the left hand, gone while the hand fetches a fresh one, then seated again
    let magG=vmRGun.userData._magG;if(magG===undefined)magG=vmRGun.userData._magG=vmRGun.getObjectByName('RL_MAG')||null;
    if(magG){if(magG.userData.base==null){magG.userData.base=magG.position.clone();}
      const bp=magG.userData.base;let dy=0,dz=0,rx=0,vis=true,hand=null;
      if(e.reloadT>0&&w.reload&&!w.melee){const k=1-e.reloadT/w.reload,ez=t=>t*t*(3-2*t),RL_MAGD=vmType(w)==='pistol'?RL_MAGD_PIS:window.RL_MAGD||[-.13,.05];
        if(k<.1){hand=ez(k/.1);}
        else if(k<.32){const t=(k-.1)/.22;dy=RL_MAGD[0]*ez(t);dz=RL_MAGD[1]*t;rx=.35*t;hand=1;}
        else if(k<.52){const t=(k-.32)/.2;vis=t<.35;dy=RL_MAGD[0]-.12*ez(t);dz=RL_MAGD[1]*(1+t);hand=1;}
        else if(k<.8){const t=ez((k-.52)/.28);dy=RL_MAGD[0]*(1-t)-(1-t)*.06;dz=RL_MAGD[1]*(1-t);rx=.2*(1-t);hand=1;}
        else if(k<.9){hand=1-(k-.8)/.1;}
        magG.position.set(bp.x,bp.y+dy,bp.z+dz);magG.rotation.x=rx;magG.visible=vis;
        if(hand!=null&&hand>0){magG.updateMatrixWorld(true);const mp=magG.localToWorld(new THREE.Vector3(-.03,-.06,.01));
          const mv=vmRGun.userData.magV,rest=vmRGun.localToWorld(new THREE.Vector3(mv.x-.03,mv.y-.02,mv.z+.02));lt=rest.lerp(mp,Math.min(1,hand));}}
      else{if(magG.position.distanceToSquared(bp)>1e-8||!magG.visible||magG.rotation.x){magG.position.copy(bp);magG.rotation.x=0;magG.visible=true;}}}
    else if(e.reloadT>0&&w.reload&&!w.melee){const k=1-e.reloadT/w.reload;const r=Math.sin(k*Math.PI);if(r>.2){const mv=vmRGun.userData.magV;lt=vmRGun.localToWorld(new THREE.Vector3(mv.x-.03,mv.y-.08*r,mv.z+.02));}}
    try{ // moving parts: the slide / bolt cycles with every shot, locks back on an empty mag, slams home at the end of a reload
      const u=vmRGun.userData;if(u._slide===undefined){u._slide=vmRGun.getObjectByName('RL_SLIDE')||null;u._bolt=vmRGun.getObjectByName('RL_BOLT')||null;}
      const am=e.ammo&&e.ammo[w.id],ts=M.now-(e._lastShotT||-9),cyc=ts<.025?ts/.025:Math.max(0,1-(ts-.025)/.075);
      let back=cyc;const rk=e.reloadT>0&&w.reload?1-e.reloadT/w.reload:-1;
      if(u._slide){if(am&&am.mag<=0&&!(rk>=.86))back=1;if(rk>=0&&rk<.86&&am&&am.mag<=0)back=1;if(rk>=.86&&rk<.9)back=1-(rk-.86)/.04;}
      else if(u._bolt&&rk>=.84){const t=(rk-.84)/.12;back=Math.max(back,t<.5?t*2:Math.max(0,2-t*2));}
      if(w.type==='sniper'&&ts>.3&&ts<.75){const t=(ts-.3)/.45;back=Math.max(back,Math.sin(t*Math.PI));} // bolt cycled by hand
      if(u.vis==='scp'&&e.inspectT>0&&rk<0){const ik=1-e.inspectT/2,ez=t=>t*t*(3-2*t);
        if(ik>.18&&ik<.48){const t=(ik-.18)/.3;back=Math.max(back,(t<.35?ez(t/.35):t<.7?1:1-ez((t-.7)/.3))*.55);}
        if(magG&&ik>.55&&ik<.85){const t=(ik-.55)/.3,bp=magG.userData.base;const d=t<.5?ez(t/.5):1-ez((t-.5)/.5);magG.position.set(bp.x,bp.y-.018*d,bp.z+.004*d);if(t>.92&&!e._slap){e._slap=1;tone(900,.04,.05,'square',500);}}
        if(!u._chRound){const r=makeRound('pistol',false);r.visible=false;r.position.copy(u.portV||new THREE.Vector3(0,.07,-.03));r.rotation.y=Math.PI/2;vmRGun.add(r);u._chRound=r;}
        u._chRound.visible=back>.3;}
      else{e._slap=0;if(u._chRound)u._chRound.visible=false;}
      const part=u._slide||u._bolt;if(part){const amp=u._slide?.026:(w.type==='sniper'?.06:.032);part.position.z=back*amp;}
      // rounds sitting on top of the magazine (seen when it comes out)
      if(magG&&!magG.userData.rounds){const kind=roundKind(w),n=kind==='pistol'?1:2;for(let i=0;i<n;i++){const r=makeRound(kind,false);r.position.set(i?.0045:-.0045,.002+i*.006,0);if(kind==='pistol')r.position.x=0;magG.add(r);}magG.userData.rounds=1;}
      // revolver: swing it, dump six empties, push in a speed-loader of six fresh rounds
      if(vmType(w)==='revolver'&&rk>=0){const port=u.portV||new THREE.Vector3(0,.07,-.03);
        if(rk>.12&&!e._dumped){e._dumped=1;vmCam.updateMatrixWorld(true);for(let i=0;i<6;i++){const m=makeRound('pistol',true);const p=vmRGun.localToWorld(port.clone().add(new THREE.Vector3(Math.cos(i)*.01,Math.sin(i)*.01,.02)));vmCam.worldToLocal(p);m.position.copy(p);m.rotation.set(Math.PI/2,0,0);vmCam.add(m);
          vmShells.push({m,v:new THREE.Vector3(rand(-.2,.2),rand(-.6,-.2),rand(-.1,.1)),life:.9,sp:new THREE.Vector3(rand(-6,6),rand(-6,6),rand(-6,6))});}}
        if(!e._spdl){const g=new THREE.Group();for(let i=0;i<6;i++){const r=makeRound('pistol',false);const a=i/6*Math.PI*2;r.position.set(Math.cos(a)*.011,Math.sin(a)*.011,0);g.add(r);}
          const hub=new THREE.Mesh(new THREE.CylinderGeometry(.016,.016,.012,12).rotateX(Math.PI/2).translate(0,0,.016),new THREE.MeshStandardMaterial({color:0x222428,roughness:.6}));hub.renderOrder=6;g.add(hub);e._spdl=g;}
        const sp=e._spdl;const show=rk>.35&&rk<.78;if(show&&sp.parent!==vmCam)vmCam.add(sp);if(!show&&sp.parent)sp.parent.remove(sp);
        if(show){const t=Math.min(1,(rk-.35)/.3);const tgt=vmRGun.localToWorld(port.clone().add(new THREE.Vector3(0,0,.03)));vmCam.worldToLocal(tgt);
          const from=new THREE.Vector3(-.12,-.22,-.3);sp.position.copy(from).lerp(tgt,t*t*(3-2*t));sp.quaternion.copy(vmRGun.quaternion);lt=vmCam.localToWorld(sp.position.clone().add(new THREE.Vector3(-.02,-.03,.02)));}}
      else{e._dumped=0;if(e._spdl&&e._spdl.parent)e._spdl.parent.remove(e._spdl);}
    }catch(err){if(!updateVMPose._pe){updateVMPose._pe=1;console.warn('vm parts',err);}}
    if(e.throwT>0&&!vmLGun)lt=vmCam.localToWorld(new THREE.Vector3(-.18,-.1+e.throwT*.08,-.38));
    if(w.melee&&!lt&&e._kl)lt=vmCam.localToWorld(e._kl);
    if(!lt&&vmKnifeL&&vmKnifeL.visible){vmKnifeL.updateMatrixWorld(true);const kh=vmKnifeL.userData.hands.right;lt=vmKnifeL.localToWorld(new THREE.Vector3(-kh.pos[0],kh.pos[1],kh.pos[2]).multiplyScalar(vmKnifeL.userData.scaleK||1));}
    if(!lt&&vmLGun&&w.dual){vmLGun.updateMatrixWorld(true);const hr=vmLGun.userData.hands.right;if(hr)lt=vmLGun.localToWorld(new THREE.Vector3().fromArray(hr.pos).multiplyScalar(vmLGun.userData.scaleK||1));}
    const kL=vmKnifeL&&vmKnifeL.visible?vmKnifeL:null;
    { // fingers: trigger squeeze on each shot, a loosened grip mid-reload, a firmer support hand under recoil, and a slow idle fidget
      const t=M.now,trg=w.melee?0:Math.max(0,1-(t-(e._lastShotT||-9))/.09),fid=k=>Math.sin(t*1.25+k)*3.2+Math.sin(t*.53+k*1.7)*1.8;
      // every few seconds the fingers re-settle their grip one after another (pinky to index), each hand on its own clock
      const regrip=(per,off,i)=>{const u=((t+off)%per)/.7;if(u>=1)return 0;const v=(u-(3-i)*.13)/.35;return v>0&&v<1?Math.sin(v*PI_):0;};
      const rk=e.reloadT>0&&w.reload?Math.sin(clamp(1-e.reloadT/w.reload,0,1)*Math.PI):0,sw=e.swingT>0?8:0;
      VMF.r=[trg*26+fid(0)*(1-trg)-rk*12+sw-14*regrip(4.6,0,0)*(1-trg),fid(1.7)-rk*8+sw-16*regrip(4.6,0,1),fid(2.9)-rk*6+sw-16*regrip(4.6,0,2),fid(4.1)-rk*6+sw-18*regrip(4.6,0,3)];VMF.rt=-rk*6-8*regrip(4.6,0,0);if(w.melee&&e._kFing){VMF.r=VMF.r.map((v,i)=>v+e._kFing[i]);VMF.rt+=e._kTh;}
      if(w.melee&&e._ktap&&e.swingT<=0){const u=(t*1.6)%3;if(u<1){VMF.r[0]+=Math.max(0,Math.sin(u*PI_*4))*-30;VMF.r[1]+=Math.max(0,Math.sin(u*PI_*4-1.2))*-20;}}
      const sq=(e.kick||0)*9;VMF.l=[0,1,2,3].map(i=>sq+fid(.6+i*1.5)-15*regrip(5.3,2.1,i));VMF.lt=sq*.5;}
    const armO={follow:[vmRGun],clampFollow:(e._kAir||e._kRing)?[vmKP]:[vmRGun],twist:w.melee&&vmRGun.userData.type==='knife'?(e._ktw||0):undefined,leftTarget:lt,leftHold:!!lt&&e.reloadT>0,dual:!!vmLGun||!!vmKnifeL,leftGun:kL,leftHand:kL?Object.assign({},kL.userData.hands.right,{thumbFold:0}):null};
    poseVMArms(w.melee&&e._kProxy?vmKP:vmRGun,armO);if(w.melee&&baliOn())baliPose(e,dt,armO);
    // JACK-O's knife never leaves his hand: snap its grip onto the left wrist wherever the hand went (reload, cast...)
    if(kL&&vmA&&vmA.bones.WristL){const kh=kL.userData.hands.right,sk=kL.userData.scaleK||1;const wv=vmA.bones.WristL.getWorldPosition(new THREE.Vector3());const hv=kL.localToWorld(new THREE.Vector3(-kh.pos[0],kh.pos[1],kh.pos[2]).multiplyScalar(sk));
      kL.position.add(vmRoot.worldToLocal(wv).sub(vmRoot.worldToLocal(hv)));kL.updateMatrixWorld(true);}
    vmFlash.material.opacity=flash.material.opacity;vmFlash.rotation.z=flash.rotation.z;vmFlash.scale.setScalar(.15*(1.3-.3*flash.material.opacity));vmFlashLight.intensity=flashLight.intensity*.8;
    vmRoot.visible=vm.visible&&e.alive&&S().vmPos!=='hide';
    try{const ac=champAuraColor(e),al=champAuraLevel(e);setGunAura(vmRGun,ac,true,al);setGunAura(vmLGun,ac,true,al);}catch(err){if(!updateVMPose._ae){updateVMPose._ae=1;console.warn('aura',err);}}
    try{kunaiFan(e,dt);}catch(err){if(!updateVMPose._kf){updateVMPose._kf=1;console.warn('kunai fan',err);}}
    try{demonKnifeFx(vmRGun&&vmRGun.userData.vis==='kunai'?vmRGun:null,e,dt);}catch(err){if(!updateVMPose._de){updateVMPose._de=1;console.warn('demon fx',err);}}
    SKIN_UNI.time.value=M.now;animGun(vmRGun,M.now);
  }else vmRoot.visible=false;
  const mz_=vmGun?vmGun.userData.muzzle:-.5;flash.position.set(0,.02,mz_-.05);
  animGun(vmGun,M.now);
  flash.material.opacity=Math.max(0,flash.material.opacity-dt*28);flashLight.intensity=Math.max(0,flashLight.intensity-dt*40);
  const base=S().fov;
  const target=e.scoped&&w.scope?base/Math.max(1.1,zcfg(w.id).mag):base/(1+((w.ads||1)-1)*(e._ads||0))+(e.dashT>0?12:0);
  camera.fov+=(target-camera.fov)*Math.min(1,dt*(w.scope?14:22));camera.updateProjectionMatrix();
}

/* ---------- loop ---------- */
let lastFrame=performance.now();
function loop(now){
  bootAssets();
requestAnimationFrame(loop);
  const dt=Math.min(.05,(now-lastFrame)/1000);lastFrame=now;
  // each stage is guarded on its own: one broken piece (a view-model pose, an effect) must never freeze the whole match
  const safe=(tag,f)=>{try{f();}catch(err){loop._errs=loop._errs||{};if(!loop._errs[tag]){loop._errs[tag]=1;console.error(tag,err);toast('화면 처리 중 문제가 생겨 그 부분만 건너뛰었어요 ('+({asset:'불러오기',match:'게임',net:'네트워크',cam:'카메라',vm:'1인칭 손',world:'캐릭터',fx:'이펙트',hud:'화면 표시',aura:'오라',flash:'총구 불꽃'}[tag]||tag)+')');}}};
  try{
    safe('asset',()=>{assetTick(dt);touchHud(dt);ksTick(dt);});
    if(M){
      safe('match',()=>{if(!M.paused||M.net)updateMatch(dt);});
      safe('net',()=>netTick(dt));
      safe('cam',()=>updateCamera(dt));
      safe('vm',()=>{if(M.me.alive||M.mode.tdm||M.mode.range)updateVMPose(dt);});
      safe('flash',()=>{flash.material.opacity=Math.max(0,flash.material.opacity-dt*28);flashLight.intensity=Math.max(0,flashLight.intensity-dt*40);vmFlash.material.opacity=Math.min(vmFlash.material.opacity,flash.material.opacity);});
      safe('gim',()=>{if(typeof gimUpdate==='function')gimUpdate(dt);if(typeof gimVisUpdate==='function')gimVisUpdate(dt);});safe('world',()=>syncWorld(dt,M));safe('aura',()=>auraSweep());safe('fx',()=>updateFx(dt));
      safe('hud',()=>{if(!$('hud').hidden)updateHUD(dt);});
      renderer.render(scene,camera);
      if(vmReal&&vmRoot.visible&&vm.visible){renderer.autoClear=false;renderer.clearDepth();renderer.render(vmScene,vmCam);renderer.autoClear=true;}
    }else{
      if(!$('lobby').hidden&&curTab==='coll'&&collSub==='skin')renderPreview(dt,collW,pvSkin||skinFor(collW));
      SKIN_UNI.time.value=now/1000;renderLobby(dt,now/1000);
    }
  }catch(err){if(!loop._err){loop._err=1;console.error(err);toast('문제가 생겼어요: '+(err&&err.message||err));}}
}

/* ---------- first-person knife: keyframed hand motion ---------- */
const easeIO=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
function kfr(keys,t){ // keys: [[t, x,y,z, rx,ry,rz],...]
  let i=0;while(i<keys.length-2&&t>keys[i+1][0])i++;const a=keys[i],b=keys[i+1];const k=easeIO(clamp((t-a[0])/((b[0]-a[0])||1),0,1));
  return a.slice(1).map((v,j)=>v+(b[j+1]-v)*k);
}
const KN_IDLE=[.17,-.2,-.38,.2,.3,-.5];
const KN_LIGHT=[[0,...KN_IDLE],[.25,.28,-.08,-.34,.3,-.6,-1.2],[.6,-.12,-.22,-.42,-.1,1.0,.6],[1,...KN_IDLE]];
const KN_LIGHT2=[[0,...KN_IDLE],[.25,-.05,-.06,-.36,.25,.9,.9],[.6,.3,-.24,-.4,-.1,-.7,-1.1],[1,...KN_IDLE]];
const KN_HEAVY=[[0,...KN_IDLE],[.4,.14,-.12,-.22,.15,.15,-.9],[.62,.07,-.15,-.6,.12,.28,-.35],[.82,.07,-.15,-.58,.12,.28,-.35],[1,...KN_IDLE]];
const KN_INSPECT=[[0,...KN_IDLE],[.2,.06,-.12,-.32,.15,.9,-.4],[.55,.06,-.12,-.32,.15,.9,-.4-Math.PI*2],[.8,.1,-.14,-.34,.5,-.3,-.6],[1,...KN_IDLE]];
const KN_EQUIP=[[0,.25,-.5,-.25,-1.2,1.8,-1.4],[.7,.18,-.17,-.37,.3,.4,-.6],[1,...KN_IDLE]];
const KARA_RING=new THREE.Vector3(0,0,.083); // centre of the karambit's finger ring (knife-local)
let KARA_VM=[-.04,.07,0,.8,0,0,.78];
// knives with a finger ring (champions karambit, 데몬 단검 kunai): own ring centre and hold offset
const RING_KN={karambit:{ring:KARA_RING,vm:()=>KARA_VM},kunai:{ring:new THREE.Vector3(0,0,.06),vm:()=>KUNAI_VM}};
let KUNAI_VM=[-.01,.02,0,0,0,0,1];
const ringKn=()=>vmRGun&&RING_KN[vmRGun.userData.vis];
// every knife skin has its own grip (how the fingers and thumb sit), hold (where and how high), wrist angle and idle habit
// g: fwd (thumb on the bolster) / saber (thumb flat on the spine) / hammer (thumb wrapped over the fingers) / point (index along the spine)
//    / loose / rev (ice-pick, edge out) / revIn (ice-pick, edge in)
// o: [dx,dy,dz, pitch,yaw,roll] on top of the base hold; tw: forearm twist; idle: calm/twirl/heavy/tap/cane/rev
const PI_=Math.PI;
const KN_SKIN={
  default:{g:'fwd',o:[-.02,-.01,-.07,-.7,.35,.75],tw:0,idle:'calm'},
  sand:{g:'saber',o:[-.03,.01,-.08,-.85,.15,.3],tw:.06,idle:'calm'},
  obsidian:{g:'rev',o:[0,.1,-.03,-.8,.35,-.4],tw:-.08,idle:'rev'},
  blossom:{g:'point',o:[-.04,.01,-.09,-.7,.35,.9],tw:.04,idle:'twirl'},
  frostbite:{g:'hammer',o:[-.02,-.01,-.07,-.9,.05,.1],tw:.1,idle:'calm'},
  pulse:{g:'loose',o:[0,.02,0,-.2,.2,1.3],tw:-.05,idle:'tap'},
  magma:{g:'hammer',o:[-.02,-.01,-.06,-.65,.3,.5],tw:.15,idle:'heavy'},
  void:{g:'revIn',o:[0,.1,-.03,-.8,.35,-.4+PI_],tw:-.12,idle:'rev'},
  gilded:{g:'saber',o:[-.04,.02,-.1,-.8,.2,.45],tw:.02,idle:'calm'},
  dragon:{g:'rev',o:[0,.08,-.02,-.6,.42,-.8],tw:.08,idle:'rev'},
  storm:{g:'fwd',o:[-.03,0,-.08,-.6,.4,1.0],tw:-.1,idle:'twirl'},
  toxic:{g:'point',o:[-.03,-.01,-.08,-.9,.1,.2],tw:.05,idle:'tap'},
  galaxy:{g:'revIn',o:[0,.08,-.02,-.65,.4,-.7+PI_],tw:-.15,idle:'rev'},
  crimson:{g:'hammer',o:[-.02,-.01,-.06,-.6,.45,1.1],tw:.18,idle:'heavy'},
  aurora:{g:'saber',o:[-.04,.02,-.1,-.75,.3,.7],tw:0,idle:'twirl'},
  ocean:{g:'loose',o:[-.03,0,-.08,-.8,.2,.4],tw:.03,idle:'calm'},
  admin:{g:'point',o:[-.04,.01,-.09,-.85,.25,.55],tw:-.03,idle:'tap'},
  halloween:{g:'hammer',o:[-.02,.03,-.08,-.7,.25,.6],tw:.12,idle:'heavy'},
  holiday:{g:'loose',o:[-.01,.02,0,.45,-.25,.15],tw:-.06,idle:'cane'},
  jacko:{g:'revIn',o:[0,.1,-.04,-1.0,.3,.4+PI_],tw:-.1,idle:'rev'},
  hunter:{g:'fwd',o:[.012,.002,-.045,-.15,.9,.25],tw:0,idle:'calm'}};   // 발리송: the whole flat of the knife faces you
const KN_GRIP={fwd:{},saber:{thumb:[0,.05,-1],thumbCurl:[0,5,5],thumbFold:8,curl:[66,70,76,82]},
  hammer:{thumbCurl:[40,60,60],thumbFold:35,curl:[86,88,90,92]},point:{thumbFold:22,curl:[[18,12,6],74,80,86]},
  loose:{thumbCurl:[8,14,14],curl:[54,58,62,68]},rev:{},revIn:{}};
function knifeSkin(){const sk=typeof skinFor==='function'?skinFor('knife'):'default';const v=vmRGun&&vmRGun.userData.vis;
  if(v==='karambit'||v==='kunai'||(vmRGun&&vmRGun.userData.gloveObj))return KN_SKIN.default;return KN_SKIN[sk]||KN_SKIN.default;}
const _flipX=a=>[a[0],-a[1],-a[2]],_flipZ=a=>[-a[0],-a[1],a[2]];
function knifeHands(K){const u=vmRGun.userData;if(!u.hands||!u.hands.right)return;if(!u._fwdH)u._fwdH=u.hands;u._hv=u._hv||{};
  if(!u._hv[K.g]){let r=Object.assign({},u._fwdH.right,KN_GRIP[K.g]||{});
    if(K.g==='rev'||K.g==='revIn'){r=Object.assign({},r,{pos:_flipX(r.pos),fingers:_flipX(r.fingers),thumb:_flipX(r.thumb)});
      if(K.g==='revIn')r=Object.assign({},r,{pos:_flipZ(r.pos),fingers:_flipZ(r.fingers),thumb:_flipZ(r.thumb)});}
    u._hv[K.g]={right:r};}
  u.hands=u._hv[K.g];}
// Valorant-style melee: every skin has its own draw, inspect and swing. [draw, inspect, swing]
const KN_ANIM={default:['draw','look','slash'],karambit:['kspin','kspin2','slash'],kunai:['kspin','kspin2','stab'],sand:['twirl','twirl','slash'],obsidian:['roll','juggle','hook'],blossom:['butterfly','butterfly','stab'],
  frostbite:['draw','roll','chop'],pulse:['twirl','flourish','slash'],magma:['flourish','toss','chop'],void:['toss','roll','hook'],gilded:['flourish','twirl','stab'],
  dragon:['twirl','juggle','hook'],storm:['butterfly','toss','slash'],toxic:['roll','twirl','stab'],galaxy:['toss','butterfly','hook'],crimson:['flourish','juggle','chop'],
  aurora:['twirl','flourish','slash'],ocean:['roll','look','slash'],admin:['toss','juggle','stab'],halloween:['flourish','roll','chop'],holiday:['twirl','juggle','slash'],jacko:['butterfly','roll','hook'],hunter:['draw','look','slash']};
const ezq=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
const knRel=F=>F.map(([t,d])=>[t,...KN_IDLE.map((v,i)=>v+(d[i]||0))]);
const KN_SW={
  stab:[knRel([[0,[]],[.2,[0,-.01,.05,-.1]],[.45,[-.02,.01,-.22,.05,-.05]],[1,[]]]),knRel([[0,[]],[.2,[.03,.02,.05,.05]],[.45,[-.04,-.01,-.24,-.05,.1,.2]],[1,[]]])],
  chop:[knRel([[0,[]],[.3,[0,.07,.03,.7]],[.55,[0,-.08,-.12,-.6]],[1,[]]]),knRel([[0,[]],[.3,[.05,.06,.02,.6,-.2,-.4]],[.55,[-.07,-.08,-.12,-.6,.2,.4]],[1,[]]])],
  hook:[knRel([[0,[]],[.25,[.08,.02,0,0,-.5,.3]],[.55,[-.15,-.02,-.1,0,.9]],[1,[]]]),knRel([[0,[]],[.25,[-.06,.04,0,.2,.4,-.3]],[.55,[.12,-.04,-.1,-.2,-.8]],[1,[]]])]};
// a trick returns hand deltas d, and how the knife leaves the hand: spin ang about its own ax around the grip, lifted by lift; open = fingers let go
// a trick: the hand works the knife. d = hand pose deltas, fing/th = per-finger curl offsets (each finger on its own beat),
// and the knife's own motion relative to the fingers: spin ang about ax around the grip, lift when it leaves the hand
const KT_STAGE={toss:[-.03,.05,.02,.15,-1.0,.1],juggle:[-.03,.05,.02,.15,-1.0,.1],twirl:[-.04,.06,.02,.1,-.85,.25],roll:[-.03,.05,.02,.5,-.5,.2],
  butterfly:[-.04,.06,.02,.1,-.8,.3],kspin:[-.03,.04,0,.2,-.5,-1.2],kspin2:[-.03,.04,0,.2,-.5,-1.2],flourish:[-.02,.03,.01,.15,-.3,.1]};
function kTrick(f,t,long){const r={d:[0,0,0,0,0,0],ax:'x',ang:0,lift:[0,0,0],open:0,fing:[0,0,0,0],th:0};
  const env=ezq(t/.16)*ezq((1-t)/.16),S=KT_STAGE[f]||KT_STAGE.flourish;for(let i=0;i<6;i++)r.d[i]+=S[i]*env;
  const ripple=(ph,amp)=>{for(let i=0;i<4;i++)r.fing[i]+=amp*Math.sin(ph+i*.85);r.th+=amp*.6*Math.sin(ph+.5);};
  const wrist=(ph,amp)=>{r.d[5]+=amp*Math.sin(ph);r.d[3]+=amp*.35*Math.cos(ph);r.d[4]+=amp*.25*Math.sin(ph*.5);};
  // fingers let go one after another (index first) and grab back pinky first
  const release=(u0,u1,u)=>{for(let i=0;i<4;i++){const o=ezq((u-u0-i*.035)/.08),c=ezq((u-u1+(3-i)*.03)/.07);r.fing[i]-=(60-i*6)*o*(1-c);}r.th-=14*ezq((u-u0)/.08)*(1-ezq((u-u1)/.07));};
  const toss=(a,b,h,turns)=>{
    {const w=Math.max(0,1-Math.abs(t-(a-.05))/.07);r.d[1]-=.03*w;r.d[3]-=.3*w;}           // cock the wrist
    {const w=Math.max(0,1-Math.abs(t-(a+.04))/.07);r.d[1]+=.045*w;r.d[3]+=.4*w;r.d[5]-=.15*w;} // flick it up
    release(a-.01,b,t);
    const u=(t-a)/(b-a);r.ax='cz';if(u>0&&u<1){r.lift[1]+=4*u*(1-u)*h;r.lift[0]-=.03*Math.sin(u*PI_);r.lift[2]-=.2*Math.sin(u*PI_);r.lift[0]-=.03*Math.sin(u*PI_);r.ang=-PI_*2*turns*ezq(u);
      r.d[0]-=.012*Math.sin(u*PI_);r.d[1]+=.02*ezq((u-.6)/.4);} // hand drifts under it and comes up to meet it
    {const w=Math.max(0,1-Math.abs(t-(b+.03))/.06);r.d[1]-=.03*w;r.d[3]-=.18*w;}};          // catch dip
  if(f==='toss'){toss(long?.28:.2,long?.7:.72,long?.19:.15,long?2:1);}
  else if(f==='juggle'){toss(.14,.42,.12,1);toss(.55,.84,.17,2);}
  else if(f==='twirl'){const u=clamp((t-.12)/.76,0,1),n=long?3:2;r.ax='cz';r.ang=-PI_*2*n*ezq(u);const k=Math.sin(u*PI_);ripple(r.ang,30*k);wrist(r.ang,.22*k);r.fing=r.fing.map(v=>v-12*k);}
  else if(f==='roll'){const u=clamp((t-.12)/.76,0,1),n=long?3:2;r.ax='z';r.ang=PI_*2*n*ezq(u);const k=Math.sin(u*PI_);ripple(-r.ang*1.5,34*k);r.d[3]+=.08*Math.sin(r.ang)*k;r.d[5]+=.1*Math.sin(r.ang*.5)*k;}
  else if(f==='butterfly'){const u=clamp((t-.1)/.8,0,1),N=long?4:2,ph=u*N,sg=Math.min(Math.floor(ph),N-1),fr=ph-sg;r.ax='cz';r.ang=(sg%2?1:-1)*PI_*2*ezq(fr);const k=Math.sin(u*PI_);
    ripple(ph*PI_*2,32*k);wrist(ph*PI_,.3*k);r.d[1]+=.015*Math.sin(ph*PI_*2)*k;}
  else if(f==='kspin'||f==='kspin2'){ // karambit spun on the index finger through its ring (Valorant style)
    r.ax='ring';r.env=env;const bursts=f==='kspin2'?[[.08,.42,2],[.5,.9,3]]:[[.1,.85,2]];let ang=0,k=0;
    bursts.forEach(([a,b,n])=>{const u=clamp((t-a)/(b-a),0,1);ang+=-PI_*2*n*ezq(u);k=Math.max(k,Math.sin(u*PI_));});r.ang=ang;
    // index hooked through the ring, the other fingers peel away so it can swing past them, thumb out of the way
    r.fing=[8*env,-50*env+10*Math.sin(ang+.6)*k,-55*env+10*Math.sin(ang+1.2)*k,-60*env+10*Math.sin(ang+1.8)*k];r.th=-20*env;
    r.d[5]+=.12*Math.sin(ang)*k;r.d[3]+=.05*Math.cos(ang)*k;r.d[1]+=.015*env;}
  else if(f==='flourish'){const s=Math.sin(t*PI_);r.d[4]+=.8*s;r.d[3]-=.25*s;r.d[0]-=.05*s;r.d[1]+=.03*s;r.d[5]+=.45*Math.sin(t*PI_*2);
    const u=clamp((t-.3)/.4,0,1);r.ax='cz';r.ang=-PI_*2*ezq(u);ripple(r.ang,26*Math.sin(u*PI_));r.fing=r.fing.map(v=>v-10*s);}
  return r;}
// centre of the handle (knife-local), measured once per model: spins and rolls turn around it
function knifePivot(g){const u=g.userData;if(u._piv)return u._piv;const P=new THREE.Vector3(0,0,.02);let n=0;const c=new THREE.Vector3(),v=new THREE.Vector3();g.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(g.matrixWorld).invert();
  g.traverse(o=>{if(!o.isMesh||o.name==='RL_MAGPART')return;const pa=o.geometry.attributes.position;const st=Math.max(1,Math.floor(pa.count/4000));for(let i=0;i<pa.count;i+=st){v.fromBufferAttribute(pa,i).applyMatrix4(o.matrixWorld).applyMatrix4(inv);if(Math.abs(v.z-.02)<.03){c.add(v);n++;}}});
  if(n>10){c.multiplyScalar(1/n);P.set(c.x,c.y,.02);}u._piv=P;return P;}
const vmKP=new THREE.Object3D();vmRoot.add(vmKP);
// 흑룡 쿠나이: the remaining kunai hover in a fan in front of the open hand (like a blade storm), each throw takes the front one
const KFAN={g:null,items:[]};
function kunaiFan(e,dt){
  const on=e.alive&&curWidOf(e)==='kunaix'&&vmRGun;
  if(!on){if(KFAN.g){KFAN.g.visible=false;}return;}
  const P=typeof PREP!=='undefined'&&PREP.gun_jp_kunai;if(!P)return;
  if(!KFAN.g){KFAN.g=new THREE.Group();vmRoot.add(KFAN.g);for(let i=0;i<5;i++){const o=P.scene.clone(true);o.traverse(m=>{if(m.isMesh){m.material=m.material.clone();m.material.emissive=new THREE.Color(0x6a8cff);m.material.emissiveIntensity=.25;m.frustumCulled=false;m.renderOrder=3;}});
    const h=new THREE.Group();h.add(o);o.scale.setScalar(.55);KFAN.g.add(h);
    const glow=new THREE.Mesh(new THREE.SphereGeometry(.012,8,6),new THREE.MeshBasicMaterial({color:0xcfe6ff,transparent:true,opacity:.8,blending:THREE.AdditiveBlending,depthWrite:false}));glow.position.z=.06;h.add(glow);KFAN.items.push(h);}}
  KFAN.g.visible=true;vmRGun.visible=false;
  const n=(e.ammo.kunaix&&e.ammo.kunaix.mag)||0,t=M.now;
  KFAN.items.forEach((h,i)=>{const show=i<n;h.visible=show;if(!show)return;
    const k=n>1?i/(n-1)-.5:0,a=k*1.5;   // fan across about 85 degrees
    const x=.17+Math.sin(a)*.16,y=-.07+Math.cos(a)*.06-.04+Math.sin(t*2.2+i)*.006,z=-.42-Math.abs(k)*.04;
    h.position.set(x,y,z);h.rotation.set(.18+Math.sin(t*1.7+i)*.03,-a*.25,-a*.9+Math.sin(t*3+i*1.3)*.05);});
}
const _m4=new THREE.Matrix4(),_m4b=new THREE.Matrix4(),_v3k=new THREE.Vector3();
function knifeVM(e,dt){
  const K=knifeSkin(),st=K.idle,O=K.o;knifeHands(K);e._ktw=K.tw;e._ktap=st==='tap';
  const A=ringKn()?KN_ANIM[vmRGun.userData.vis]:vmRGun.userData.gloveObj?KN_ANIM.default:(KN_ANIM[typeof skinFor==='function'?skinFor('knife'):'default']||KN_ANIM.default);
  if(!e._kOn){e._kOn=true;e._kEq=M.now;}
  let p=KN_IDLE.slice(),tr=null;const eqD=A[0]==='draw'?.35:.9,eqT=(M.now-(e._kEq||-9))/eqD;
  if(e.swingT>0&&!baliOn()){const dur=e.swingHeavy?.45:.3;const t=1-clamp(e.swingT/dur,0,1);
    if(e._swS!==e._swId){e._swS=e._swId;}
    if(e.swingHeavy)p=kfr(KN_HEAVY,t);else{if(t<.05&&!e._swLock){e._swAlt=!e._swAlt;e._swLock=true;}const SW=KN_SW[A[2]];p=SW?kfr(SW[e._swAlt?1:0],t):kfr(e._swAlt?KN_LIGHT2:KN_LIGHT,t);}}
  else{e._swLock=false;
    if(baliOn()&&(e.inspectT>0||eqT<1)){const tt=M.now;p[1]+=Math.sin(tt*1.7)*.004;p[4]+=Math.sin(tt*1.3)*.03;}
    else if(e.inspectT>0){const t=1-e.inspectT/2;if(A[1]==='look')p=kfr(KN_INSPECT,t);else tr=kTrick(A[1],t,true);}
    else if(eqT<1){if(A[0]==='draw')p=kfr(KN_EQUIP,eqT);else{tr=kTrick(A[0],eqT,false);const u=ezq(eqT/.25);p[1]-=.22*(1-u);p[3]-=.8*(1-u);p[5]+=.6*(1-u);}}
    else{const bob=e.onGround?Math.min(1,e.aspd/6.6):0,tt=M.now,ph=e._ph||0,hv=st==='heavy'?1.5:1;
      p[1]+=(.006-Math.abs(Math.cos(ph))*.016)*bob*hv+Math.sin(tt*(st==='heavy'?1.1:1.7))*.004*hv;p[0]+=Math.sin(ph)*.012*bob*hv;p[5]+=Math.sin(ph)*.03*bob;p[4]+=Math.sin(tt*1.3)*.03;
      if(ringKn()){const u=(tt%7)/1.1;if(u<1&&e.inspectT<=0)tr=kTrick('kspin',u,false);}
      if(st==='twirl'){const u=(tt%6)/.6;if(u<1){const s=Math.sin(u*Math.PI);p[3]+=s*1.1;p[4]+=Math.sin(u*Math.PI*2)*.3;p[1]+=s*.02;}}
      if(st==='cane')p[1]+=Math.abs(Math.sin(tt*2.2))*.008;
      if(st==='rev')p[5]+=Math.sin(tt*.9)*.05;}}
  if(tr)for(let i=0;i<6;i++)p[i]+=tr.d[i];
  for(let i=0;i<6;i++)p[i]+=O[i];
  const sx=(e._sx||0),sy=(e._sy||0);
  vmRGun.position.set(p[0]+sx*.5,p[1]+sy*.4-(e._dip||0),p[2]);vmRGun.rotation.set(p[3]+sy*.6,p[4]+sx*1.1,p[5]+(e._tilt||0),'YXZ');
  if(vmRGun.userData.gloveObj){vmRGun.position.x-=.05;vmRGun.position.y+=.08;vmRGun.position.z+=.03;vmRGun.rotation.z+=.5;}
  if(ringKn()){const K=ringKn().vm();vmRGun.position.x+=K[0];vmRGun.position.y+=K[1];vmRGun.position.z+=K[2];vmRGun.rotation.x+=K[3];vmRGun.rotation.y+=K[4];vmRGun.rotation.z+=K[5];vmRGun.scale.setScalar(K[6]||1);}
  // the hand keeps its hold on a stand-in while the knife itself flips, spins or flies off the fingers
  vmKP.position.copy(vmRGun.position);vmKP.quaternion.copy(vmRGun.quaternion);vmKP.scale.copy(vmRGun.scale);vmKP.userData=vmRGun.userData;
  e._kProxy=false;e._kOpen=0;
  e._kRing=false;
  if(tr&&tr.ax==='ring'&&vmA&&vmA.hR&&vmA.hR.chains.Index[1]){ // the ring sits on the index finger and the blade swings around it
    const env=tr.env||0;vmRGun.updateMatrix();const q0=vmRGun.quaternion.clone(),p0=vmRGun.position.clone(),sc=vmRGun.scale.x;
    const fw=vmA.hR.chains.Index[1].getWorldPosition(new THREE.Vector3());const fl=vmRGun.parent.worldToLocal(fw);
    const q=q0.clone().multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),tr.ang));
    const ring=(ringKn()||RING_KN.karambit).ring.clone().multiplyScalar(sc).applyQuaternion(q);const pr=fl.sub(ring);
    vmRGun.position.copy(p0).lerp(pr,env);vmRGun.quaternion.copy(q0).slerp(q,1);e._kProxy=true;e._kRing=true;}
  else if(tr&&(tr.ang||tr.lift[1])&&vmRGun.userData.hands&&vmRGun.userData.hands.right){_v3k.copy(knifePivot(vmRGun)); // the handle, in the middle of the fist
    vmRGun.updateMatrix();
    if(tr.ax==='cz'){_v3k.applyMatrix4(vmRGun.matrix);_m4.makeTranslation(-_v3k.x,-_v3k.y,-_v3k.z).premultiply(_m4b.makeRotationZ(tr.ang)).premultiply(_m4b.makeTranslation(_v3k.x,_v3k.y,_v3k.z)).multiply(vmRGun.matrix);}
    else{_m4.copy(vmRGun.matrix).multiply(_m4b.makeTranslation(_v3k.x,_v3k.y,_v3k.z));
    _m4.multiply(tr.ax==='z'?_m4b.makeRotationZ(tr.ang):tr.ax==='y'?_m4b.makeRotationY(tr.ang):_m4b.makeRotationX(tr.ang)).multiply(_m4b.makeTranslation(-_v3k.x,-_v3k.y,-_v3k.z));}
    _m4.premultiply(_m4b.makeTranslation(tr.lift[0],tr.lift[1],tr.lift[2]));_m4.decompose(vmRGun.position,vmRGun.quaternion,vmRGun.scale);
    e._kProxy=true;}
  e._kFing=tr?tr.fing:null;e._kTh=tr?tr.th:0;
  if(vmRGun.userData.wid==='kunaix'||curWidOf(e)==='kunaix'){e._kFing=[-55,-50,-45,-40];e._kTh=-25;e._kProxy=true;} // 흑룡 쿠나이: open hand, the kunai floate._kAir=!!(tr&&tr.lift[1]>.005);
  // free left hand: guard fist that follows the swing a little
  const sw=e.swingT>0?Math.sin((1-clamp(e.swingT/(e.swingHeavy?.45:.3),0,1))*Math.PI):0;
  e._kl=e._kl||new THREE.Vector3();e._kl.set(-.2+sw*.05,-.27+sw*.04,-.33-sw*(e.swingHeavy?.08:.02));
}

/* ---------- 3D assets (real people, guns, arms) ---------- */
let assetUiT=0,assetWarned=false;
function bootAssets(){
  const a=(typeof acc!=='undefined'&&acc&&acc.agent)||'vega';
  const first=['arms'].concat(agentKeys([a]),gunKeys(['lance','pike','knife']));
  needAssets(first).then(()=>{
    const rest=agentKeys(AGENTS.map(x=>x.id).concat(['dummy'])).concat(ALL_GUN_KEYS);
    rest.sort((x,y)=>(animSetOf(x)!=='a')-(animSetOf(y)!=='a'));return rest.reduce((p,k)=>p.then(()=>animSetOf(k)!=='a'?loadAnimsFor(k).then(()=>loadAsset(k)):loadAsset(k)),Promise.resolve());
  }).then(()=>{if(Object.keys(ASSETS.failed).length&&!assetWarned){assetWarned=true;toast('일부 3D 모델을 못 불러와서 간단한 모델로 보여요');}});
}
let touchHudT=0;
function touchHud(dt){
  touchHudT-=dt;if(touchHudT>0||$('touch').hidden||!M||!M.me)return;touchHudT=.2;const e=M.me;
  ['Q','E'].forEach(k=>{const b=$('t'+k),n=e.ch[k]||0;const txt=k+'<small style="display:block;font-size:.65em;letter-spacing:1px;color:var(--amber)">'+('●'.repeat(n)||'·')+'</small>';if(b._h!==txt){b.innerHTML=txt;b._h=txt;}b.classList.toggle('dim',n<=0);});
  {const b=$('tX'),r=Math.min(e.ult,ULT_COST)>=ULT_COST;const txt='X<small style="display:block;font-size:.6em;color:var(--amber)">'+(r?'준비':Math.min(e.ult,ULT_COST)+'/'+ULT_COST)+'</small>';if(b._h!==txt){b.innerHTML=txt;b._h=txt;}b.classList.toggle('dim',!r);b.classList.toggle('on',r);}
  $('tAim').classList.toggle('on',!!e.scoped);$('tCrouch').classList.toggle('on',!!e.crouch);
}
function assetTick(dt){
  assetUiT-=dt;if(assetUiT>0)return;assetUiT=.25;
  const p=ASSETS.prog,el=$('assetLoad');const busy=p.total>0&&p.done<p.total;
  el.hidden=!busy;if(busy){$('alFill').style.width=Math.round(p.done/p.total*100)+'%';$('alTxt').textContent='3D 모델 불러오는 중 '+p.done+'/'+p.total;}
  if(M&&M.me&&vmReal)refreshMyVM();
  if(M&&M.me&&vmArmsReady()&&haveGun(curWidOf(M.me))&&(!vmReal||(vmA&&!vmA.fromChar&&haveChar(M.me.agent))))refreshMyVM();
}
function matchAssets(){if(!M)return;needAssets(agentKeys(M.ents.filter(e=>e.kind!=='dummy').map(e=>e.agent)).concat(M.mode.range?['ch_dummy']:[]));}

/* ---------- boot ---------- */
resize();addEventListener('resize',resize);
buildMapLogic('dune');buildMapVisual('dune');
setLobbyModels([{agent:'vega',wid:'lance',skin:'default'}]);
if(store.current&&store.users[store.current])doLogin(store.current);else lgMode(Object.keys(store.users).length===0);
setCloudStatus();
bootAssets();
requestAnimationFrame(loop);

// 정찰자 inspect (2 s): tilt the gun to show its side, pan it slowly like a scan, raise it to check the optic, then a quick barrel roll back into the hold
const SCOUT_INSPECT=[[0,[0,0,0,0,0,0]],[.16,[-.07,.02,.02,.08,.95,-.32]],[.4,[-.09,.03,.03,.12,1.15,-.28]],[.56,[-.12,.06,.07,.28,.2,.05]],[.7,[-.12,.065,.075,.3,.12,.02]],[.8,[-.04,.03,.03,.1,0,-1.4]],[.92,[0,.01,.01,0,0,-6.0]],[1,[0,0,0,0,0,-6.283]]];
function kfLerp(K,k){let a=K[0],b=K[K.length-1];for(let i=1;i<K.length;i++){if(k<=K[i][0]){a=K[i-1];b=K[i];break;}}const u=Math.max(0,Math.min(1,(k-a[0])/Math.max(1e-3,b[0]-a[0]))),sm=u*u*(3-2*u);return a[1].map((v,i)=>v+(b[1][i]-v)*sm);}
