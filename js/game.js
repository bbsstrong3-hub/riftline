'use strict';
/* ================= GAME: match state, players, combat, abilities, rounds ================= */
let M=null;               // current match
let acc=null,accKey=null; // signed-in game account (data + key)
const S=()=>acc.settings;
const keys={},joy={x:0,y:0};
const inp={mouse:false,touchFire:false,touchJump:false,touchCrouch:false,touchPlant:false,locked:false,noLock:false,lockAsked:0};
const TEAMNAME={red:'레드',blue:'블루'};
const other=t=>t==='red'?'blue':'red';

function newEnt(o){return Object.assign({
  id:'',kind:'bot',team:'red',name:'',agent:'vega',slot5:0,skin:'default',
  x:0,y:0,z:0,vx:0,vy:0,vz:0,yaw:0,pitch:0,crouch:false,cs:0,onGround:true,eye:1.6,camY:0,
  hp:100,armor:0,alive:true,deathT:99,spawnProtT:-99,
  prim:null,sec:'pike',slot:'s',ammo:{},credits:800,ult:0,ch:{Q:0,E:0},
  tw:null,twT:0,boundT:-99,blindT:-99,darkT:-99,blades:0,stunT:-99,revealT:-99,spotT:-99,invisT:-99,ghostT:-99,dimT:-99,rageT:-99,soulHealT:0,dimT:-99,rageT:-99,soulHealT:0,shieldT:-99,overT:-99,slowT:-99,radarT:-99,healT:0,rail:0,huntQ:null,
  nextShot:0,reloadT:0,swapT:0,bloom:0,kick:0,swingT:0,swingHeavy:false,inspectT:0,planting:0,defusing:0,defSaved:0,
  scoped:false,dashT:0,dashX:0,dashZ:0,stepT:0,walking:false,zSlow:1,
  st:{k:0,d:0,a:0,hs:0,dmg:0,rk:0},dmgFrom:{},
  shotN:0,shotE:null,fireAnim:0,hitT:0,throwT:0,aspd:0,dissolve:null,flashReq:false,
  ai:null,net:null,respawnT:-1
},o);}
const botRank=()=>{const b=acc&&acc.rank&&acc.rank.r>=0?acc.rank.r:4;return Math.max(0,Math.min(RANK_MAX,b+Math.floor(Math.random()*5)-2));};
const curWidOf=e=>e.tw?e.tw:e.slot==='k'?'knife':(e.slot==='p'&&e.prim)?e.prim:e.sec;
const entById=id=>M&&M.ents.find(e=>e.id===id);
function secOf(e){const a=e&&e.agent?AGENTS.find(x=>x.id===e.agent):null;return a&&a.sidearm||'pike';}
function MHP(e){const a=e&&e.agent?AGENTS.find(x=>x.id===e.agent):null;return (a&&a.hp||100)+(e&&e.tw==='slinger'?50:0);}
function owned(e){if(!M)return false;if(!M.net)return true;return e===M.me||(M.isHost&&(e.kind==='bot'||e.kind==='dummy'));}
const ownedEnts=()=>M.ents.filter(owned);
const alliesOf=e=>M.ents.filter(x=>x.team===e.team&&x.kind!=='dummy');
const enemiesOf=e=>M.ents.filter(x=>x.team!==e.team);
const sideOf=e=>e.team===M.atk?'atk':'def';
function giveAmmo(e,wid){const w=W(wid);if(!w.melee)e.ammo[wid]={mag:w.mag,res:w.res};}

/* ---------- match setup ---------- */
// opts: {mode, map, diff, net:false|{isHost,myId,roster:[{id,name,team,agent,card}],bots:[{id,agent,team,name}]}, myTeam}
function createMatch(opts){
  if(M&&M.sprays&&typeof clearSprays==='function')clearSprays();
  const mode=MODES[opts.mode];
  const map=mode.tut?'academy':mode.range?'range':opts.map;
  buildMapLogic(map);buildMapVisual(map);setTimeout(()=>{if(typeof matchAssets==='function')matchAssets();},0);
  smokes.length=0;clearDecals();
  M={mode,mid:opts.mid||('m'+Date.now()),map,diff:opts.diff||'normal',now:0,ents:[],zones:[],binds:[],walls:[],projs:[],sensors:[],drones:[],missiles:[],beams:[],sprays:{},core:null,
     round:0,phase:'pre',timer:0,score:{red:0,blue:0},atk:'red',ls:{red:0,blue:0},ot:false,otRounds:0,
     isHost:!opts.net||opts.net.isHost,net:!!opts.net,me:null,lastRes:null,resApplied:0,rsV:0,ended:false,
     tdmKills:{red:0,blue:0},brain:{red:null,blue:null},roundKillsMe:0,myKills:{},myAgent:acc.agent,
     specIdx:0,camY:0,thirdPerson:false,duel:false,dummyMove:true,infAmmo:false,startedAt:Date.now(),roster:opts.net?opts.net.roster:null};
  const usedByTeam={red:new Set(),blue:new Set()};
  const addEnt=o=>{const e=newEnt(o);M.ents.push(e);usedByTeam[e.team].add(e.agent);return e;};
  if(mode.range){
    M.me=addEnt({id:'me',kind:'me',team:'red',name:acc.name,agent:acc.agent,slot5:0});
    RANGE_TARGETS.forEach((t,i)=>addEnt({id:'d'+i,kind:'dummy',team:'blue',name:'더미',agent:'vega',x:t.x,z:t.z,bx:t.x,bz:t.z,moveAmp:t.move,yaw:0,hp:150}));
  }else if(opts.net){
    const R=opts.net.roster;const cnt={red:0,blue:0};
    R.forEach(r=>{const mine=r.id===opts.net.myId,e=addEnt({id:r.id,kind:mine?'me':'remote',peer:mine?null:r.peer||null,u:r.u||'',team:r.team,name:r.name,agent:r.agent,slot5:r.s5!=null?r.s5:cnt[r.team]++,card:r.card,tag:r.tag,rk:r.rk!=null?r.rk:null});if(mine)M.me=e;});
    (opts.net.bots||[]).forEach(b=>addEnt({id:b.id,kind:M.isHost?'bot':'netbot',team:b.team,name:b.name,agent:b.agent,slot5:b.s5!=null?b.s5:cnt[b.team]++,skin:b.skin||'default',rk:b.rk!=null?b.rk:null}));
  }else{
    const myTeam=opts.myTeam||(Math.random()<.5?'red':'blue');
    M.me=addEnt({id:'me',kind:'me',team:myTeam,name:acc.name,agent:acc.agent,slot5:0,rk:acc.rank.r});
    let bi=0;
    ['red','blue'].forEach(t=>{const need=t===myTeam?4:5;const pool=shuffle(AGENTS.filter(a=>!a.special&&!usedByTeam[t].has(a.id)).map(a=>a.id));
      for(let i=0;i<need;i++){const ag=pool[i%pool.length];const cl=opts.withClaude&&t===myTeam&&i===0;const ag2=cl&&opts.claudeAgent&&opts.claudeAgent!==acc.agent?opts.claudeAgent:ag;const e=addEnt({id:cl?'claude':'b'+(bi++),kind:'bot',team:t,name:cl?'CLAUDE':AG(ag2).name,agent:ag2,slot5:t===myTeam?i+1:i,skin:Math.random()<.35?pick(SKINS.filter(s=>!s.admin)).id:'default'});if(cl)M.claude=e;e.rk=cl?acc.rank.r:botRank();}});
  }
  if(M.me&&!M.mode.range){M.me.rk=acc.rank.r;setTimeout(()=>{if(M&&!M.ended)showMyTier();},900);}
  M.me.skin=skinFor(curWidOf(M.me));
  M.ents.forEach(e=>{if(e.kind==='bot')e.ai=newAI(e);});
  if(mode.tdm){M.phase='live';M.timer=mode.time;M.ents.forEach(e=>{if(owned(e))tdmSpawn(e,true);});}
  else if(mode.range){M.phase='live';M.timer=0;rangeSpawnMe();}
  else if(M.isHost)startRound();
  else{roundResetEnt(M.me,true);M.phase='buy';M.timer=BUY_TIME;}
  return M;
}
function skinLvOf(e){if(!e||!e.skin||e.skin==='default')return 1;if(M&&e===M.me)return Math.max(1,skinLv(e.skin,curWidOf(e)));return e.skinLv||4;}
function skinFor(wid){const s=acc&&acc.equip[wid];if(!s||!acc.skins.includes(s))return 'default';const d=SKINS.find(x=>x.id===s);return d&&d.only&&d.only!==wid?'default':s;}

/* ---------- spawning ---------- */
function spawnPoint(e){
  const AS=MAPDEF.atk||ATK_SPAWNS,DS=MAPDEF.def||DEF_SPAWNS;
  if(M.mode.tdm){const L=e.team==='red'?AS:DS;const p=L[Math.floor(Math.random()*L.length)];return [p[0]+rand(-1.2,1.2),p[1]];}
  const L=sideOf(e)==='atk'?AS:DS;const p=L[e.slot5%5];return [p[0],p[1]];
}
function resetStatus(e){
  e.darkT=-99;e.blades=0;e.shadowLockT=-99;e.tw=null;e.twT=0;e.boundT=-99;e.dimT=e.rageT=-99;e.soulHealT=0;e.dimT=e.rageT=-99;e.soulHealT=0;e.blindT=e.stunT=e.revealT=e.invisT=e.ghostT=e.shieldT=e.overT=e.slowT=e.radarT=-99;e.healT=0;e.rail=0;e.huntQ=null;
  e.reloadT=0;e.swapT=0;e.bloom=0;e.planting=0;e.defusing=0;e.defSaved=0;e.scoped=false;e.dashT=0;e.dissolve=null;e.swingT=0;e.inspectT=0;e.dmgFrom={};
}
function placeAt(e,x,z){e.x=x;e.z=z;e.y=0;e.vx=e.vy=e.vz=0;e.camY=0;e.onGround=true;e.yaw=e.z>0?0:Math.PI;e.pitch=0;if(e.ai){e.ai.aimYaw=e.yaw;e.ai.aimPitch=0;}}
function roundResetEnt(e,halfReset){
  const survived=e.alive;
  if(halfReset||!survived){e.prim=null;e.sec=secOf(e);e.armor=0;}
  if(halfReset)e.credits=800;
  if(e.sec==='pike'||(W(e.sec).special&&e.sec!==secOf(e)))e.sec=secOf(e);
  e.ammo={};if(e.prim)giveAmmo(e,e.prim);giveAmmo(e,e.sec);
  e.slot=e.prim?'p':'s';e.alive=true;e.hp=MHP(e);e.deathT=99;resetStatus(e);e.bought={};e.armorBought=null;
  const ag=AG(e.agent);e.ch={Q:ag.abil.Q.n,E:ag.abil.E.n,C:ag.abil.C?ag.abil.C.n:0};
  const p=spawnPoint(e);placeAt(e,p[0],p[1]);
  if(e.ai)resetAI(e);
}
function tdmSpawn(e,first){
  e.alive=true;e.hp=MHP(e);e.armor=50;e.deathT=99;resetStatus(e);e.spawnProtT=M.now+2;
  const ag=AG(e.agent);if(first){e.ch={Q:ag.abil.Q.n,E:ag.abil.E.n,C:ag.abil.C?ag.abil.C.n:0};e.ult=0;}
  const wid=e===M.me?(M.tdmLoad||'lance'):pick(['lance','saber','wasp','lance','breaker','sparrow']);
  e.prim=wid;e.sec=secOf(e);e.ammo={};giveAmmo(e,wid);giveAmmo(e,e.sec);e.slot='p';
  const p=spawnPoint(e);placeAt(e,p[0],p[1]);if(e.ai)resetAI(e);
  if(e===M.me){refreshMyVM();}
}
function rangeSpawnMe(){const e=M.me;e.alive=true;e.hp=MHP(e);e.armor=50;resetStatus(e);e.credits=99999;if(!e.prim){e.prim='lance';}if(e.sec==='pike'||W(e.sec).special)e.sec=secOf(e);e.ammo={};giveAmmo(e,e.prim);giveAmmo(e,e.sec);e.slot='p';const ag=AG(e.agent);e.ch={Q:ag.abil.Q.n,E:ag.abil.E.n,C:ag.abil.C?ag.abil.C.n:0};e.ult=ULT_COST;placeAt(e,0,15);refreshMyVM();}

/* ---------- rounds (host authority) ---------- */
function startRound(){
  const md=M.mode;clearRoundObjects();
  M.round++;
  let half=false;
  if(M.round===md.half+1){M.atk=other(M.atk);half=true;}
  const w=md.win;
  if(!M.ot&&M.score.red>=w-1&&M.score.blue>=w-1){M.ot=true;}
  if(M.ot){M.otRounds++;if(M.round>1)M.atk=other(M.atk);}
  M.halfThisRound=half;
  M.ents.forEach(e=>{if(owned(e)){try{roundResetEnt(e,half);}catch(err){console.warn('reset',err);}if(M.ot)e.credits=5000;}});
  clearRoundObjects();
  // core carrier
  const atks=M.ents.filter(e=>e.team===M.atk);
  const carrier=pick(atks);
  M.core={s:'carry',c:carrier.id,x:carrier.x,z:carrier.z,y:0,rem:CORE_TIME,defP:0};
  M.phase='buy';M.timer=BUY_TIME;M.roundKillsMe=0;M.plantedThisRound=false;
  M.brain.red=newBrain('red');M.brain.blue=newBrain('blue');
  M.ents.forEach(e=>{if(e.kind==='bot'&&owned(e))botBuy(e);});
  onRoundStartLocal();
  M.rsV++;
}
// every step on its own: one failing step used to leave all of last round's skills, smokes, drops and effects behind
function clearRoundObjects(){const T=f=>{try{f();}catch(err){console.warn('clear',err);}};T(()=>{smokes.length=0;M.zones.length=0;M.binds.length=0;M.projs.length=0;M.sensors.length=0;M.ents.forEach(e=>{e.adrone=null;if(e.drone){e.drone=null;if(e._bodyYaw!=null){e.yaw=e._bodyYaw;e._bodyYaw=null;}}});M.drones.length=0;if(M.drops)M.drops.length=0;M.missiles.length=0;M.beams.length=0;if(typeof clearSprays==='function')clearSprays();M.ents.forEach(e=>e.markT=0);});
  T(()=>{M.walls.forEach(w=>{const i=BOXES.indexOf(w.box);if(i>=0)BOXES.splice(i,1);});M.walls.length=0;});T(()=>clearDecals());
  T(()=>clearSouls());T(()=>{if(typeof clearFx==='function')clearFx();});T(()=>{if(typeof clearKillProps==='function')clearKillProps();});
  T(()=>{if(typeof demonKnifeFx==='function')demonKnifeFx(null);});T(()=>gimReset());T(()=>M.ents.forEach(e=>{e.assaultT=-99;}));T(()=>{M.ents.forEach(e=>{if(e.dissolve!=null&&!e.alive)e.dissolve=null;});});}
function onRoundStartLocal(){
  if(M.claude&&typeof claudeBrief==='function')setTimeout(()=>{if(M&&M.claude)claudeBrief();},1500);
  const me=M.me;
  banner('라운드 '+M.round,(sideOf(me)==='atk'?'공격':'수비')+(M.halfThisRound?' · 공수 교대':'')+(M.ot?' · 연장전':''),'neu',2.6);
  refreshMyVM();showBarriers(true);
  if(S().autoShop)openShop();
  if(M.core&&M.core.c===me.id)setTimeout(()=>{if(M&&M.core&&M.core.c===me.id)toast('코어를 들고 있어요. 지점에서 G를 눌러 설치하세요');},900);
}
function liveStart(){if(M.isHost)M.rsV++;M.phase='live';M.timer=MAPDEF.roundTime||ROUND_TIME;M.liveAt=M.now;closeShop();showBarriers(false);banner('교전 시작',sideOf(M.me)==='atk'?'코어를 '+SITES.map(s=>s.n).join(' 또는 ')+'에 설치하세요':'코어 설치를 막으세요','neu',1.6);tone(880,.12,.12,'triangle');}
function aliveCount(team){return M.ents.filter(e=>e.team===team&&e.alive&&e.kind!=='dummy').length;}
function hostRoundLogic(dt){
  const md=M.mode;
  if(md.range)return;
  if(md.tdm){
    M.timer-=dt;
    if(M.phase==='live'&&(M.timer<=0||M.tdmKills.red>=md.kills||M.tdmKills.blue>=md.kills)){
      const win=M.tdmKills.red===M.tdmKills.blue?null:(M.tdmKills.red>M.tdmKills.blue?'red':'blue');M.phase='end';M.winTeam=win;M.rsV++;if(M.net)netEmit('ev',{type:'end',win,rs:roundStateOut()});endMatchLocal(win);}
    return;
  }
  if(M.phase==='buy'){M.timer-=dt;if(M.timer<=0)liveStart();}
  else if(M.phase==='live'){
    M.timer-=dt;
    const atkA=aliveCount(M.atk),defA=aliveCount(other(M.atk));
    if(defA===0)endRound(M.atk,'수비팀 전멸');
    else if(atkA===0)endRound(other(M.atk),'공격팀 전멸');
    else if(M.timer<=0)endRound(other(M.atk),'시간 초과');
  }else if(M.phase==='planted'){
    M.core.rem-=dt;
    if(M.core.rem<=0){explodeCore();endRound(M.atk,'코어 폭발');}
    else if(aliveCount(other(M.atk))===0)endRound(M.atk,'수비팀 전멸');
  }else if(M.phase==='post'){
    M.timer-=dt;
    if(M.timer<=0){
      if(matchOver()){M.phase='end';M.winTeam=M.score.red>M.score.blue?'red':'blue';M.rsV++;if(M.net)netEmit('ev',{type:'end',win:M.winTeam,rs:roundStateOut()});endMatchLocal(M.winTeam);}
      else startRound();
    }
  }
}
function matchOver(){
  const w=M.mode.win,r=M.score.red,b=M.score.blue;
  if(!M.ot)return r>=w||b>=w;
  if(Math.abs(r-b)>=2)return true;
  return M.otRounds>=6&&r!==b;
}
function endRound(win,why){
  if(M.phase==='post'||M.phase==='end')return;
  M.phase='post';M.timer=5;M.score[win]++;
  const lose=other(win);M.ls[win]=0;M.ls[lose]++;
  M.lastRes={n:M.round,win,why,ls:{red:M.ls.red,blue:M.ls.blue},planted:M.plantedThisRound};
  M.rsV++;
  onRoundResult(M.lastRes);
}
function onRoundResult(res){
  if(M.resApplied===res.n)return;M.resApplied=res.n;
  const me=M.me,won=me.team===res.win;
  banner(won?'라운드 승리':'라운드 패배',res.why,won?'win':'lose',3.6);
  if(won){tone(523,.12,.15,'triangle');setTimeout(()=>tone(784,.25,.15,'triangle'),120);}else{tone(330,.2,.15,'triangle');setTimeout(()=>tone(220,.35,.15,'triangle'),160);}
  M.ents.forEach(e=>{if(!owned(e))return;
    let g=e.team===res.win?3000:1900+Math.min(2,Math.max(0,(res.ls[e.team]||1)-1))*500;
    if(res.planted&&e.team===M.atk)g+=300;
    e.credits=Math.min(CR_MAX,e.credits+g);});
  if(M.roundKillsMe>=5)acc.stats.aces=(acc.stats.aces||0)+1;
}
function explodeCore(){
  const C=M.core;C.s='boom';
  if(!(window.coreBoom&&coreBoom(C.x,0,C.z)))burst({x:C.x,y:1,z:C.z},0xffd9a0,40,1.6);sShot(1.5,.4,2.5);setTimeout(()=>sShot(1.2,.3,2),90);
  M.ents.forEach(e=>{if(owned(e)&&e.alive&&Math.hypot(e.x-C.x,e.z-C.z)<12)damageEnt(e,500,'body',C.by||'',null,'코어 폭발');});
}
function setPlant(e,x,z){
  if(!M.core||M.core.s!=='carry')return;
  M.core={s:'plant',x,z,y:0,rem:CORE_TIME,by:e.id,c:null,defP:0};M.phase='planted';M.plantedThisRound=true;
  if(owned(e)){e.ult=Math.min(ULT_COST,e.ult+1);}
  banner('코어 설치 완료',sideOf(M.me)==='atk'?CORE_TIME+'초 동안 지키세요':'코어를 해제하세요','neu',2);tone(660,.15,.15,'triangle');
  if(e===M.me)acc.stats.plants=(acc.stats.plants||0)+1;
  M.rsV++;
}
function doDefuse(e){
  if(!M.core||M.core.s!=='plant')return;
  if(e===M.me)acc.stats.defuses=(acc.stats.defuses||0)+1;
  if(owned(e))e.ult=Math.min(ULT_COST,e.ult+1);
  M.core.s='defused';
  endRound(other(M.atk),'코어 해제');
}
function corePick(e){if(!M.core||M.core.s!=='drop')return;M.core.s='carry';M.core.c=e.id;M.rsV++;if(e===M.me)toast('코어를 주웠어요');}

/* ---------- local plant/defuse ---------- */
function objectiveTick(e,dt,hold){
  const C=M.core;if(!C)return;
  if(e.planting>0||e.defusing>0){}
  if(C.s==='carry'&&C.c===e.id&&M.phase==='live'&&hold&&e.onGround&&inSite(e.x,e.z)&&e.reloadT<=0){
    if(e.planting===0)tone(440,.08,.08,'triangle');
    e.planting+=dt;e.scoped=false;
    if(e.planting>=PLANT_TIME){e.planting=0;if(M.isHost)setPlant(e,e.x,e.z);else{netEmit('ev',{type:'plant',by:e.id,x:r2(e.x),z:r2(e.z)});M.core.s='plant-wait';}}
  }else e.planting=0;
  if(C.s==='plant'&&e.team!==M.atk&&hold&&Math.hypot(e.x-C.x,e.z-C.z)<1.4&&e.onGround){
    if(e.defusing===0){e.defusing=e.defSaved;tone(520,.06,.06,'square');}
    e.defusing+=dt;if(e.defusing>=DEFUSE_TIME/2)e.defSaved=DEFUSE_TIME/2;
    if(Math.floor(e.defusing*4)!==Math.floor((e.defusing-dt)*4))tone(1500,.03,.03,'square');
    if(e.defusing>=DEFUSE_TIME){e.defusing=0;if(M.isHost)doDefuse(e);else netEmit('ev',{type:'defuse',by:e.id});}
  }else if(e.defusing>0){e.defusing=0;}
  if(C.s==='drop'&&e.team===M.atk&&Math.hypot(e.x-C.x,e.z-C.z)<1.3){if(M.isHost)corePick(e);else if(!e._pickAsked||M.now-e._pickAsked>1){e._pickAsked=M.now;netEmit('ev',{type:'pick',by:e.id});}}
}

/* ---------- movement ---------- */
function moveEnt(e,ix,iz,spd,dt,jump){
  const wx=ix*Math.cos(e.yaw)+iz*Math.sin(e.yaw),wz=-ix*Math.sin(e.yaw)+iz*Math.cos(e.yaw);
  const k=Math.min(1,dt*(e.onGround?14:2.5));
  e.vx+=(wx*spd-e.vx)*k;e.vz+=(wz*spd-e.vz)*k;
  if(e.dashT>0){e.dashT-=dt;e.vx=e.dashX*17;e.vz=e.dashZ*17;}
  stepEnt(e,dt,jump);
}
function stepEnt(e,dt,jump){
  const r=.38;
  const nx=e.x+e.vx*dt;if(!collides(nx,e.z,e.y,r))e.x=nx;else e.vx=0;
  const nz=e.z+e.vz*dt;if(!collides(e.x,nz,e.y,r))e.z=nz;else e.vz=0;
  // keep bodies apart
  for(const o of M.ents){if(o===e||!o.alive||!e.alive)continue;const dx=e.x-o.x,dz=e.z-o.z,d=Math.hypot(dx,dz);
    if(d<.68&&d>1e-4&&Math.abs(e.y-o.y)<1.5){const push=(.68-d)*.5;const px=e.x+dx/d*push,pz=e.z+dz/d*push;if(!collides(px,pz,e.y,r)){e.x=px;e.z=pz;}}}
  // spawn barrier during buy phase
  if(M.phase==='buy'&&!M.mode.tdm&&!M.mode.range){{const br=MAPDEF.bar||[15.6,-17.2];if(sideOf(e)==='atk')e.z=Math.max(e.z,br[0]);else e.z=Math.min(e.z,br[1]);}}
  if(jump&&e.onGround){e.vy=6.3;e.onGround=false;}
  e.vy-=18*dt;e.y+=e.vy*dt;
  const g=groundAt(e.x,e.z,e.y,r);
  if(e.y<=g){if(!e.onGround&&e.vy<-6&&e===M.me)tone(90,.06,.1,'sine');e.y=g;e.vy=0;e.onGround=true;}else e.onGround=false;
  e.eye+=((e.crouch?1.12:1.6)-e.eye)*Math.min(1,dt*12);
  e.cs+=((e.crouch?1:0)-e.cs)*Math.min(1,dt*12);
  e.aspd=Math.hypot(e.vx,e.vz);
  // footsteps: running is loud, walking is quiet, crouching is very quiet
  if(e.onGround&&e.aspd>.8&&M.now>=e.invisT){
    const mode=e.cs>.5?'crouch':e.aspd>4.2?'run':'walk';
    e.stepT-=dt;if(e.stepT<=0){e.stepT=mode==='run'?.34:mode==='walk'?.48:.58;footstep(e,mode);}}
  else if(e.onGround)e.stepT=Math.min(e.stepT||0,.12);
  if(e.onGround&&e._wasAir&&M.now>=e.invisT)footstep(e,'land');
  e._wasAir=!e.onGround;
}
function surfaceAt(e){
  if(e.y>.15){const b=BOXES.find(b=>e.x>b.x0&&e.x<b.x1&&e.z>b.z0&&e.z<b.z1&&Math.abs(b.y1-e.y)<.3);if(b)return b.mat==='WOOD'?'wood':b.mat==='METAL'?'metal':'concrete';}
  const s=inSite(e.x,e.z);const map=curMapId;
  if(map==='dune'||map==='citadel')return s?'concrete':'sand';
  if(map==='frost')return s?'concrete':'snow';
  if(map==='neon')return 'wet';
  return 'concrete';
}
function footstep(e,mode){
  mode=mode||'run';const surf=surfaceAt(e);
  const loud={run:1,walk:.38,crouch:.16,land:1.2}[mode];const range={run:24,walk:9,crouch:4,land:26}[mode];
  if(e===M.me){stepSfx(.17*{run:1,walk:.7,crouch:.45,land:1.2}[mode],0,surf,mode==='land');}
  else{const L=listener();const s=spatial(L,e.x,e.z,range);if(s.vol>0)stepSfx(.22*s.vol*loud*(e.team===M.me.team?.6:1),s.pan,surf,mode==='land');}
  if(M.isHost&&(mode==='run'||mode==='land'||(mode==='walk'&&Math.random()<.5)))aiHearStep(e,mode==='walk'?6:16);
}
function listener(){const e=M.specT>0&&M.spec?M.spec:M.me;return {x:e.x,z:e.z,yaw:e===M.me?M.me.yaw:e.yaw};}

/* ---------- spread & firing ---------- */
function curSpread(e,w){
  if(w.melee)return 0;
  const sp=e.aspd;
  let s=w.base+e.bloom+(sp>1.5?w.move*Math.min(1,sp/6.6):0)+(e.onGround?0:.09);
  if(w.scope&&e.scoped)s-=w.base*.95;
  if(e.cs>.5)s*=.65;if(e.scoped&&!w.scope)s*=.75;if(M.now<e.overT)s*=.35;if(M.now<e.stunT)s+=.06;
  return Math.max(0,s);
}
function muzzlePos(e,d){
  const right={x:Math.cos(e.yaw),z:-Math.sin(e.yaw)};
  const ey=e.y+(e===M.me?e.camY-e.y:0)+e.eye;
  return {x:e.x+d.x*.7+right.x*.16,y:ey+d.y*.7-.14,z:e.z+d.z*.7+right.z*.16};
}
const PEN_TYPE={sniper:4.6,lmg:3.6,marksman:3.2,rifle:2.7,revolver:2.1,smg:1.7,pistol:1.35,shotgun:1.0,knife:0};
function penOf(w){return w.pen!=null?w.pen:(PEN_TYPE[w.type]||0);}
function castRay(e,d,maxT,pen){
  const ox=e.x,oy=(e===M.me?e.camY:e.y)+e.eye,oz=e.z;
  const wallT=rayWorld(ox,oy,oz,d.x,d.y,d.z,maxT||200);
  let lim=wallT,segs=null;
  if(pen>0){const P=rayPen(ox,oy,oz,d.x,d.y,d.z,maxT||200,pen);if(P.stopT>wallT+1e-4){lim=P.stopT;segs=P.segs;}}
  let best=null;
  for(const t of M.ents){if(t===e||!t.alive||t.team===e.team)continue;const h=rayHitEnt(ox,oy,oz,d.x,d.y,d.z,t,lim);if(h&&(!best||h.t<best.t))best={t:h.t,part:h.part,ent:t};}
  let mult=1;if(best&&segs)for(const sg of segs){if(sg[1]<=best.t+1e-4)mult*=sg[2];}
  return {wallT,stopT:lim,segs,mult,hit:best,o:{x:ox,y:oy,z:oz}};
}
function fireWeapon(e,yaw,pitch,alt){
  const w0=W(curWidOf(e)),w=alt&&w0.alt?Object.assign({},w0,w0.alt):w0,st=e.ammo[w.id];
  if(w.heat){e.heat=(e.heat||0)+.072;if(e.heat>=1){e.heat=1;e.overheatT=M.now+2.2;if(e===M.me){toast('과열! 식는 중…');tone(220,.4,.12,'sawtooth',90);}}}
  else if(!(M.mode.range&&M.infAmmo))st.mag--;
  if(w.type==='sniper'&&e.scoped&&(e!==M.me||zcfg(w.id).mode==='toggle')){e.scoped=false;e.unscopeT=M.now;}
  if(e===M.me){acc._shots=(acc._shots||0)+1;if(M.mode.range)rangeStats.shots++;}
  if(M.now<e.invisT&&M.now>=e.ghostT)e.invisT=-99;
  const sk0=SKIN(e.skin||'default'),slv=skinLvOf(e);const sk=slv>=2?sk0:SKIN('default');const skS=slv>=3?sk0:SKIN('default');
  const pellets=w.pellets||1,spread=w.pellets?w.cone*(e.cs>.5?.85:1):curSpread(e,w);
  const base=dirFrom(yaw,pitch);
  const rgt={x:Math.cos(yaw),y:0,z:-Math.sin(yaw)};
  const up={x:Math.sin(yaw)*Math.sin(pitch),y:Math.cos(pitch),z:Math.cos(yaw)*Math.sin(pitch)};
  const mp=muzzlePos(e,base);
  const dmgBy=new Map();let anyHit=false,anyHead=false,lastEnd=null;
  FXSKIN=sk.id!=='default'?sk.id:null;if(FXSKIN&&!w.melee){const q=e===M.me?{x:mp.x+base.x*.45,y:mp.y+base.y*.45,z:mp.z+base.z*.45}:mp;try{skinFx(FXSKIN,'muzzle',q,base);}catch(_){}}
  try{
  for(let n=0;n<pellets;n++){
    const a=Math.random()*Math.PI*2,r=spread*Math.sqrt(Math.random());
    let d={x:base.x+rgt.x*Math.cos(a)*r+up.x*Math.sin(a)*r,y:base.y+up.y*Math.sin(a)*r,z:base.z+rgt.z*Math.cos(a)*r+up.z*Math.sin(a)*r};
    const L=Math.hypot(d.x,d.y,d.z);d={x:d.x/L,y:d.y/L,z:d.z/L};
    const chg=w.charge?(e._chgK==null?1:e._chgK):1;let R=castRay(e,d,0,w.charge&&chg>=.98?9:penOf(w));
    if(MAPDEF&&MAPDEF.gim&&owned(e))try{gimShot(e,R.o,d,R.hit?Math.min(R.hit.t,R.wallT):R.wallT,w);}catch(_){}
    if(!R.hit&&e===M.me&&!inp.locked&&!w.pellets)R=assist(e,d,R);
    {let dh=null;for(const dr of M.drones){if(dr.dead||dr.team===e.team)continue;const tq=raySph(R.o.x,R.o.y,R.o.z,d.x,d.y,d.z,dronePos(dr),.45);if(tq!=null&&tq<(R.hit?R.hit.t:R.wallT)&&(!dh||tq<dh.t))dh={t:tq,dr};}
     if(dh){const e2={x:R.o.x+d.x*dh.t,y:R.o.y+d.y*dh.t,z:R.o.z+d.z*dh.t};hurtDrone(dh.dr,w.body,e);impact(e2,true);if(n<4||!w.pellets)tracer(mp,e2,sk.tracer||0xffd28a,1);lastEnd=e2;continue;}}
    let end;
    if(R.hit){end={x:R.o.x+d.x*R.hit.t,y:R.o.y+d.y*R.hit.t,z:R.o.z+d.z*R.hit.t};
      let dmg=R.hit.part==='head'?w.head:R.hit.part==='legs'?w.leg:w.body;if(R.mult<1&&!(w.charge&&chg>=.98))dmg*=R.mult;if(w.charge)dmg*=.35+.65*chg;if(w.fall)dmg*=R.hit.t<15?1:R.hit.t<30?.9:.8; // WRAITH: damage drops a little at range
      if(R.hit.t>R.wallT+.01&&R.wallT<120){impact({x:R.o.x+d.x*(R.wallT-.03),y:R.o.y+d.y*(R.wallT-.03),z:R.o.z+d.z*(R.wallT-.03)},false,sk.tracer);if(e===M.me)e._wbT=M.now;}if(M.now<(e.shadowDmgT||-99))dmg*=1.35;
      if(w.pellets&&R.hit.t>10)dmg*=Math.max(.3,1-(R.hit.t-10)/16);
      else if(!w.scope&&R.hit.t>30)dmg*=.85;
      const cur=dmgBy.get(R.hit.ent)||{d:0,head:false};cur.d+=dmg;if(R.hit.part==='head')cur.head=true;dmgBy.set(R.hit.ent,cur);
      impact(end,true);anyHit=true;if(R.hit.part==='head')anyHead=true;}
    else{if(R.segs&&R.stopT>R.wallT+.01&&R.wallT<120)impact({x:R.o.x+d.x*(R.wallT-.03),y:R.o.y+d.y*(R.wallT-.03),z:R.o.z+d.z*(R.wallT-.03)},false,sk.tracer);const sT=Math.min(R.stopT!=null?R.stopT:R.wallT,120);end={x:R.o.x+d.x*sT,y:R.o.y+d.y*sT,z:R.o.z+d.z*sT};if(sT<120)impact({x:end.x-d.x*.03,y:end.y-d.y*.03,z:end.z-d.z*.03},false,sk.tracer);}
    if(n<4||!w.pellets)tracer(mp,end,sk.tracer||(w.pellets?0xffc070:(e.team===M.me.team?0xffd28a:0xff7a9a)),sk.id!=='default'&&!w.pellets?1.4:1);
    if(FXSKIN&&n===0)skinTrail(FXSKIN,mp,end);
    lastEnd=end;
  }
  }finally{FXSKIN=null;}
  e.shotN++;e.shotE=lastEnd;e.fireAnim=1;
  if(e===M.me&&anyHit){acc._hits=(acc._hits||0)+1;hitMarker(anyHead);if(anyHead)tone(1650,.06,.12,'square',2100);else tone(900,.04,.08,'square');}
  dmgBy.forEach((v,t)=>applyHit(e,t,v.d,v.head?'head':'body',w.id));
  e.bloom=Math.min(w.maxBloom,e.bloom+w.bloomAdd);
  if(e===M.me){const kick=w.kick*(M.now<e.overT?.5:1);const p0=e.pitch;e.pitch=clamp(e.pitch+kick*rand(.8,1.2),-1.45,1.45);e._rAcc=Math.min(.6,(e._rAcc||0)+Math.max(0,e.pitch-p0));e._lastShotT=M.now;e.yaw+=(Math.random()-.5)*kick*.7;e.kick=1;
    flash.material.opacity=1;flash.rotation.z=Math.random()*3;flashLight.intensity=2.2;if(typeof scoutPulse==='function'&&typeof vmRGun!=='undefined')scoutPulse(vmRGun,M.now);shotSound(skS,w,1,0);if(typeof vmShell==='function')vmShell(w,w.type==='shotgun'?.3:w.type==='sniper'?.38:0);e._shk=[(Math.random()-.5)*.05,(Math.random()-.5)*.04,(Math.random()-.5)*.08];}
  else{const s=spatial(listener(),e.x,e.z,60);shotSound(skS,w,s.vol*.9,s.pan,s.d);if(!w.melee&&M.now>=(e.invisT||-99))muzzleFx(mp,base,sk.flash);}
  if(M.isHost)aiHearShot(e);
}
const SHOT_SND={wraith:'ar',sting:'smg',rake:'sg',kestrel:'dmr',coil:'dmr',pike:'pis',dart:'pis2',hammer:'rev',wasp:'smg',breaker:'sg',saber:'ar',sparrow:'dmr',lance:'ak',viper:'lmg',longbow:'snp',slinger:'smg'};
const TYPE_SND={pistol:'pis',revolver:'rev',smg:'smg',shotgun:'sg',rifle:'ak',marksman:'dmr',lmg:'lmg',sniper:'snp'};
function shotSound(sk,w,vol,pan,dist){
  if(vol<.02)return;
  // 정찰자: HAMMER is a suppressed thwip with a slide clack; VIPER is a deep, mechanical cannon thump with a ringing barrel
  // 정찰자 (grounded military line, like the skins players praise for a "crisp firing sound you can count the bursts with"): tight transient, real weight, short tail, no sci-fi layers
  if(sk&&sk.id==='hunter'){const far=dist!=null?clamp(dist/55,0,1):0;
    if(w.id==='hammer'){ // suppressed but crisp: a dry thwap, a sharp action click and the slide snapping back
      if(SFX.buf.pis)sfxPlay('pis',vol*.5,pan,{rate:.9,lp:far>.05?2600:4200});tone(4200,.012,.06*vol,'square',2400,pan);tone(85,.08,.15*vol,'sine',50,pan);setTimeout(()=>tone(900,.025,.06*vol,'square',520,pan),38);return;}
    if(w.id==='viper'){ // heavy cannon, still countable: a hard crack on top, a chest thump under it, one clipped mechanical clack
      if(SFX.buf.lmg)sfxPlay('lmg',vol*.82,pan,{rate:.9,lp:far>.05?14000-far*11000:0});tone(2600,.015,.05*vol,'square',1400,pan);tone(58,.12,.2*vol,'sine',38,pan);sShot(vol*.22,.55,.7,pan);setTimeout(()=>tone(240,.03,.06*vol,'square',120,pan),26);return;}
    // rifles/SMGs/LMG: a real AK-47 recording (CC0), user-picked
    if(!w.melee&&!w.charge&&w.type!=='sniper'&&w.type!=='shotgun'&&w.type!=='pistol'&&w.type!=='revolver'&&SFX.buf.scout_ak){
      sfxPlay('scout_ak',vol*.95,pan,{rate:(w.type==='smg'?1.08:1)*(.98+Math.random()*.04),lp:far>.05?14000-far*11500:0});return;}
    }
  // 먼작귀: toy sounds instead of a real gunshot
  if(sk&&sk.id==='chiikawa'&&!w.melee&&typeof ckShot==='function'&&ckShot(w,dist!=null?vol*clamp(1.15-dist/55,.25,1):vol,pan))return;
  // 천공: heavenly shots instead of a real gunshot
  if(sk&&sk.id==='celestial'&&!w.melee&&typeof celShot==='function'&&celShot(w,dist!=null?vol*clamp(1.15-dist/55,.25,1):vol,pan))return;
  if(sk&&sk.id==='champions'&&!w.melee&&typeof chShot==='function'&&chShot(w,dist!=null?vol*clamp(1.15-dist/55,.25,1):vol,pan))return; // 챔피언: own premium shot
  if(w.sup&&SFX.buf.ar){const far=dist!=null?clamp(dist/55,0,1):0; // suppressed rifle: muffled body, a soft thwip and a crisp bolt clack
    sfxPlay('ar',vol*.5,pan,{rate:1.06*(.98+Math.random()*.04),lp:far>.05?2600-far*1600:3000,hp:160});tone(1800,.02,.05*vol,'triangle',700,pan);tone(110,.05,.12*vol,'sine',60,pan);setTimeout(()=>tone(2600,.012,.04*vol,'square',1500,pan),30);
    if(sk&&!w.melee&&sk.id!=='default'&&typeof gunLayer==='function')gunLayer(sk.id,w,vol*.6,pan);return;}
  if(w.charge){tone(180,.4,.12*vol,'sawtooth',60,pan);tone(3600,.25,.05*vol,'sine',900,pan);}
  const base=w.type==='sniper'?.7:w.type==='shotgun'?.6:w.type==='smg'?1.3:w.type==='lmg'?.85:1;
  const len=w.type==='sniper'||w.type==='shotgun'?1.8:1;const s=sk.snd||[1,1];
  const key=(w.special&&w.id!=='slinger')?null:(SHOT_SND[w.id]||TYPE_SND[w.type]);
  if(key&&SFX.buf[key]){const far=dist!=null?clamp(dist/55,0,1):0;
    sfxPlay(key,vol*.9,pan,{rate:clamp(.9+.1*s[0],.86,1.14)*(.97+Math.random()*.06),lp:far>.05?14000-far*11500:0});
    if(w.type!=='pistol'&&w.type!=='revolver'&&w.type!=='smg')sShot(vol*.14,base*s[0]*.8,len*s[1]*.6,pan); // a touch of low-end punch on the long guns
    if(dist==null||dist<30){const k2=dist==null?1:1-dist/30;
      if(w.type==='sniper')sfxPlay('rl_snp',vol*.5*k2,pan,{delay:.34,off:1.12,dur:.46});
      else if(w.type==='shotgun')sfxPlay('rl_sg',vol*.55*k2,pan,{delay:.3});}}
  else sShot(vol,base*s[0],len*s[1],pan);
  // each skin's own voice on top of the shot; old single pings only for skins without one
  const layered=typeof gunLayer==='function'&&sk&&gunLayer(sk.id,w,vol,pan);
  if(!layered){if(sk.ping)tone(sk.ping,.08,.05*vol,'sine',sk.ping*1.5,pan);if(sk.zap)tone(2200,.06,.04*vol,'sawtooth',600,pan);}
}
// reload foley: [clip, where in the reload the hit lands (0..1), hit time inside the clip, clip start, clip length]
const RL_SND={rifle:[['rl_rifle',.17,.28,.15,.5],['rl_rifle',.74,1.05,.85,.71]],pistol:[['rl_pis',.12,.11,0,.45],['rl_pis',.6,.61,.5,.4],['rl_pis',.88,1.05,.95,.64]],
  sniper:[['rl_snp',.2,.18,.08,.5],['rl_snp',.75,1.29,1.12,.46]],shotgun:[['rl_pis',.25,.61,.5,.35],['rl_pis',.5,.61,.5,.35],['rl_sg',.86,.05,0,.47]]};
RL_SND.smg=RL_SND.lmg=RL_SND.marksman=RL_SND.rifle;RL_SND.revolver=RL_SND.pistol;
function reloadSound(e,w,R){const L=RL_SND[w.type];if(!L||w.heat)return;let vol=1,pan=0;
  if(e!==M.me){const s=spatial(listener(),e.x,e.z,22);vol=s.vol*.6;pan=s.pan;if(vol<.03)return;}
  const out=[];L.forEach(([k,at,hit,off,dur])=>{const sN=sfxPlay(k,.55*vol,pan,{delay:Math.max(0,at*R-(hit-off)),off,dur});if(sN)out.push(sN);});
  if(e===M.me){stopReloadSound(e);e._rlSrc=out;}}
function stopReloadSound(e){if(e._rlSrc){e._rlSrc.forEach(s=>{try{s.stop();}catch(_){}});e._rlSrc=null;}}
function assist(e,d,R){
  let best=.045,hit=null;
  for(const t of M.ents){if(t===e||!t.alive||t.team===e.team)continue;
    const tx=t.x-R.o.x,ty=t.y+1.25-R.o.y,tz=t.z-R.o.z,dist=Math.hypot(tx,ty,tz);if(dist>55||dist>R.wallT)continue;
    const ang=Math.acos(clamp((tx*d.x+ty*d.y+tz*d.z)/dist,-1,1));
    if(ang<best&&!segBlocked(R.o.x,R.o.y,R.o.z,t.x,t.y+1.25,t.z,true)){best=ang;hit={t:dist,part:'body',ent:t};}}
  return hit?{wallT:R.wallT,hit,o:R.o}:R;
}
function gimEv(c,a){ABIL.gim(c,a,false);if(M.net)netEmit('ab',{c:c.id,k:'gim',a});}
function gimReset(){for(const b of BOXES){if(b.brk!=null){b.hp=b.hp0;b.y0=0;b.y1=b.h;b._cr=0;}if(b.door!=null){b.closed=false;b.dk=0;b.y1=-.01;b.lastT=-9;}}GIM_PEND.clear();if(typeof mtrReset==='function')mtrReset();}
const GIM_PEND=new Map();let gimFlushT=0;
// a bullet from someone this client owns: hurt a breakable wall it hit, press a button it hit
function gimShot(e,o,d,tEnd,w){const G=MAPDEF.gim;
  for(const b of BOXES){if(b.brk==null||b.y1<=0)continue;const t=rayAABB(o.x,o.y,o.z,d.x,d.y,d.z,b,tEnd+.06);if(t>=0){GIM_PEND.set(b.brk,(GIM_PEND.get(b.brk)||0)+(w.body||30));}}
  (G.btn||[]).forEach((q,i)=>{const bb={x0:q[0]-.5,x1:q[0]+.5,y0:q[2]-.5,y1:q[2]+.5,z0:q[1]-.5,z1:q[1]+.5};const t=rayAABB(o.x,o.y,o.z,d.x,d.y,d.z,bb,tEnd+.8);
    if(t>=0){const door=BOXES.find(x=>x.door===q[3]);if(door&&M.now-(door.lastT||-9)>=1.2)gimEv(e,{k:'btn',i:q[3]});}});}
function gimUpdate(dt){const G=MAPDEF&&MAPDEF.gim;if(!G||!M)return;if(typeof mtrTick==='function')mtrTick(dt);
  gimFlushT-=dt;if(gimFlushT<=0&&GIM_PEND.size){gimFlushT=.15;const me=M.me;for(const [i,dmg] of GIM_PEND)gimEv(me,{k:'hit',i,d:Math.round(dmg)});GIM_PEND.clear();}
  for(const b of BOXES){if(b.door==null)continue;
    if(b.closed){if(b.dk<1){b.dv=(b.dv||0)+26*dt;b.dk=Math.min(1,b.dk+b.dv*dt);}
      if(b.dk>=1&&!b.slam){b.slam=true;gimFx('slam',b.cx,0,b.cz,b); // crushed: anyone standing in the doorway when it lands
        for(const e of M.ents){if(!e.alive||!owned(e))continue;if(e.x>b.x0-.35&&e.x<b.x1+.35&&e.z>b.z0-.35&&e.z<b.z1+.35&&(e.y||0)<b.h){damageEnt(e,999,'body',b.by||null,null,'철문 압사');if(e===M.me)toast('철문에 깔렸어요');}}}}
    else{b.slam=false;b.dv=0;b.dk=Math.max(0,b.dk-dt*1.1);}
    b.y1=b.dk<=.01?-.01:b.h*b.dk;}
  if(M.phase==='buy')return;
  (G.tp||[]).forEach((t,i)=>{for(const e of M.ents){if(!e.alive||!owned(e)||M.now<(e._tpCd||0))continue;if(Math.hypot(e.x-t[0],e.z-t[1])<1.0&&(e.y||0)<.6){e._tpCd=M.now+1.6;gimEv(e,{k:'tp',i});}}});}
function coilHud(k){let el=document.getElementById('coilBar');if(!el){if(!k)return;el=document.createElement('div');el.id='coilBar';el.style.cssText='position:fixed;left:50%;top:calc(50% + 28px);transform:translateX(-50%);width:90px;height:6px;border-radius:3px;background:rgba(0,0,0,.45);z-index:5;pointer-events:none;overflow:hidden';el.innerHTML='<i style="display:block;height:100%;width:0;background:#7af0ff;box-shadow:0 0 8px #7af0ff"></i>';document.body.appendChild(el);}
  el.hidden=!k;if(k)el.firstChild.style.width=Math.round(k*100)+'%';el.firstChild.style.background=k>=1?'#ffffff':'#7af0ff';}
function kunaiThrow(e,yaw,pitch){
  const st=e.ammo.kunaix;st.mag--;e.swingT=.22;e.swingHeavy=false;e._swId=(e._swId||0)+1;
  const d=dirFrom(yaw,pitch);const ox=e.x,oy=(e===M.me?e.camY:e.y)+e.eye,oz=e.z;const R=castRay(e,d,70);const mp=muzzlePos(e,d);let end,hit=null;
  if(R.hit){end={x:ox+d.x*R.hit.t,y:oy+d.y*R.hit.t,z:oz+d.z*R.hit.t};hit=R.hit;}else end={x:ox+d.x*Math.min(R.wallT,70),y:oy+d.y*Math.min(R.wallT,70),z:oz+d.z*Math.min(R.wallT,70)};
  if(typeof kunaiFly==='function')kunaiFly(mp,end,()=>{});
  if(hit){applyHit(e,hit.ent,hit.part==='head'?160:80,hit.part,null,'흑룡 쿠나이');if(e===M.me)hitMarker(hit.part==='head');impact(end,true);}else impact(end,false,0xcfe6ff);
  const nf=AFX('kunai',e,mp,end);if(!nf)tracer(mp,end,0xcfe6ff,1.6);e.shotN++;e.shotE=end;e.fireAnim=1;
  const s=e===M.me?{vol:1,pan:0}:spatial(listener(),e.x,e.z,60);if(!nf){whoosh(2800,700,.4*s.vol,s.pan);tone(3400,.05,.05*s.vol,'triangle',2000,s.pan);}
}
function bladeShot(e,yaw,pitch){
  e.blades--;const d=dirFrom(yaw,pitch);const ox=e.x,oy=(e===M.me?e.camY:e.y)+e.eye,oz=e.z;const R=castRay(e,d,70);
  const mp=muzzlePos(e,d);let end;
  if(R.hit){end={x:ox+d.x*R.hit.t,y:oy+d.y*R.hit.t,z:oz+d.z*R.hit.t};applyHit(e,R.hit.ent,R.hit.part==='head'?160:80,R.hit.part,null,'칼날 폭풍');if(e===M.me)hitMarker(R.hit.part==='head');impact(end,true);}
  else{end={x:ox+d.x*Math.min(R.wallT,70),y:oy+d.y*Math.min(R.wallT,70),z:oz+d.z*Math.min(R.wallT,70)};impact(end,false,0xbfe8ff);}
  const nf=AFX('blade',e,mp,end);if(!nf)tracer(mp,end,0xbfe8ff,2.2);e.shotN++;e.shotE=end;e.fireAnim=1;
  const s=e===M.me?{vol:1,pan:0}:spatial(listener(),e.x,e.z,60);if(!nf){whoosh(2600,900,.35*s.vol,s.pan);tone(3200,.06,.05*s.vol,'triangle',1800,s.pan);}
  if(e===M.me&&e.blades<=0)refreshMyVM();
}
function railShot(e,yaw,pitch){
  e.rail--;const d=dirFrom(yaw,pitch);const ox=e.x,oy=(e===M.me?e.camY:e.y)+e.eye,oz=e.z;
  const hits=[];for(const t of M.ents){if(t===e||!t.alive||t.team===e.team)continue;const h=rayHitEnt(ox,oy,oz,d.x,d.y,d.z,t,140);if(h)hits.push([t,h]);}
  hits.forEach(([t,h])=>{applyHit(e,t,h.part==='head'?300:150,h.part,'rail');if(e===M.me)hitMarker(h.part==='head');});
  const mp=muzzlePos(e,d);const nf=AFX('rail',e,mp,d,rayWorld(ox,oy,oz,d.x,d.y,d.z,120),{x:ox,y:oy,z:oz});if(!nf)tracer(mp,{x:ox+d.x*120,y:oy+d.y*120,z:oz+d.z*120},0x5aa8ff,6);
  e.shotN++;e.shotE={x:ox+d.x*60,y:oy+d.y*60,z:oz+d.z*60};e.fireAnim=1;
  const s=e===M.me?{vol:1,pan:0}:spatial(listener(),e.x,e.z,80);
  if(!nf){sShot(1.4*s.vol,1.6,2,s.pan);tone(2600,.25,.1*s.vol,'sawtooth',300,s.pan);}
  if(e===M.me){e.kick=1;e.pitch=clamp(e.pitch+.05,-1.45,1.45);}
}
function melee(e,heavy){
  const w=W('knife');e.swingT=heavy?.45:.3;e.swingHeavy=heavy;
  const d=dirFrom(e.yaw,e.pitch);const ox=e.x,oy=e.y+e.eye,oz=e.z;
  if(MAPDEF&&MAPDEF.gim&&owned(e))try{ // the knife also presses buttons and chips breakable walls
    (MAPDEF.gim.btn||[]).forEach(q=>{if(Math.hypot(q[0]-e.x,q[1]-e.z)<2.2){const door=BOXES.find(x=>x.door===q[3]);if(door&&M.now-(door.lastT||-9)>=1.2)gimEv(e,{k:'btn',i:q[3]});}});
    for(const b of BOXES){if(b.brk==null||b.y1<=0)continue;if(rayAABB(ox,oy,oz,d.x,d.y,d.z,b,2.2)>=0)GIM_PEND.set(b.brk,(GIM_PEND.get(b.brk)||0)+(heavy?90:50));}}catch(_){}
  let best=null,bd=2.6;
  for(const t of M.ents){if(t===e||!t.alive||t.team===e.team)continue;const tx=t.x-ox,ty=t.y+1.25-oy,tz=t.z-oz,dist=Math.hypot(tx,ty,tz);if(dist>bd)continue;
    if(Math.acos(clamp((tx*d.x+ty*d.y+tz*d.z)/dist,-1,1))>.6)continue;if(segBlocked(ox,oy,oz,t.x,t.y+1.25,t.z,false))continue;best=t;bd=dist;}
  whoosh(heavy?400:900,heavy?1400:3000,.3);
  if(best){const behind=((e.x-best.x)*-Math.sin(best.yaw)+(e.z-best.z)*-Math.cos(best.yaw))<0;
    const dmg=heavy?(behind?w.back:w.heavy):w.body;
    if(e===M.me){hitMarker(false);tone(300,.08,.12,'square',120);}
    impact({x:best.x,y:best.y+1.3,z:best.z},true);
    const sk=SKIN(e.skin);if(sk.id!=='default'&&skinLvOf(e)>=2)burst({x:best.x,y:best.y+1.3,z:best.z},sk.tracer,.8,.2);
    applyHit(e,best,dmg,'body','knife');}
  if(M.isHost)aiHearShot(e,8);
}

/* ---------- damage & kills ---------- */
function applyHit(src,tgt,dmg,part,wid,abil){
  if(src===M.me)M.me.st.dmg+=dmg;
  if(owned(tgt))damageEnt(tgt,dmg,part,src.id,wid,abil);
  else netEmit('hit',{t:tgt.id,s:src.id,d:Math.round(dmg),h:part==='head'?1:0,w:wid||'',a:abil||''});
}
function damageEnt(t,dmg,part,srcId,wid,abil,quiet){
  if(!t.alive||M.now<t.spawnProtT)return;
  if(t._god)return; // 관리자 무적
  if(M.now<(t.dimT||-99))return; // SHADE 그림자 걸음: 아무 피해도 안 받아요
  if(M.now<t.shieldT)dmg*=.5;
  if(M.now<(t.assaultT||-99))dmg*=.4; // 매캅: armour only while the assault protocol is on
  if(wid&&srcId){const src=M.ents.find(x=>x.id===srcId);if(src&&src.agent==='mecop'&&!W(wid)?.melee&&M.now<(src.assaultT||-99))dmg*=1.25;}
  const ab=Math.min(t.armor,dmg*.66);t.armor-=ab;t.hp-=dmg-ab;
  if(!quiet){t.hitT=.25;t.flashReq=true;}
  if(srcId)t.dmgFrom[srcId]=(t.dmgFrom[srcId]||0)+dmg;
  const src=entById(srcId);
  if(t===M.me){setHurt(.45);if(src&&src!==t)damageInd(src.x,src.z);if(!quiet)tone(160,.08,.18,'sawtooth',90);t.planting=0;}
  if(t.ai&&src&&src.team!==t.team)aiOnDamaged(t,src);
  if(t.kind==='dummy'&&M.mode.range)rangeDamage(t,dmg,part,src);
  if(t.hp<=0){t.hp=0;killEnt(t,srcId,wid,part==='head',abil);}
}
function killEnt(v,kId,wid,head,abil){
  if(!v.alive)return;
  v.alive=false;v.deathT=0;v.scoped=false;v.planting=0;v.defusing=0;if(v.tw){v.tw=null;v.shQ=0;}
  if(v.kind==='dummy'){v.respawnT=M.now+2;}
  const assists=Object.keys(v.dmgFrom).filter(id=>id!==kId&&v.dmgFrom[id]>=40&&(entById(id)||{}).team!==v.team);
  broadcast('kill',{v:v.id,k:kId||'',w:wid||'',h:head?1:0,x:r2(v.x),z:r2(v.z),a:assists,ab:abil||''});
}
function onKill(d){
  const v=entById(d.v),k=entById(d.k);if(!v)return;
  if(v.alive){v.alive=false;v.deathT=0;}
  v.st.d++;
  if(v.kind!=='dummy'&&!M.mode.range)dropOnDeath(v,d);
  {// SHADE: a soul orb for the killer and for every SHADE who hurt the victim (assist)
    const got=new Set();const give=s=>{if(s&&s!==v&&s.team!==v.team&&AG(s.agent).soul&&!got.has(s.id)){got.add(s.id);spawnSoul(s,v,d);}};
    give(k);(d.a||[]).forEach(id=>give(entById(id)));Object.keys(v.dmgFrom||{}).forEach(id=>{if(v.dmgFrom[id]>0)give(entById(id));});}
  const tk=!!(k&&k!==v&&k.team===v.team); // 팀킬: 킬·돈·궁극기 보상이 없어요
  if(k&&k!==v&&!tk){k.st.k++;if(d.h)k.st.hs++;if(owned(k)){k.credits=Math.min(CR_MAX,k.credits+200);k.ult=Math.min(ULT_COST,k.ult+1);if(k.tw==='kunaix'&&k.ammo.kunaix){k.ammo.kunaix.mag=5;if(k===M.me){toast('흑룡 쿠나이 5개 다시 충전');tone(1600,.2,.07,'triangle',3200);}}}}
  (d.a||[]).forEach(id=>{const a=entById(id);if(a)a.st.a++;});
  if(owned(v))v.ult=Math.min(ULT_COST,v.ult+1);
  if(v.kind!=='dummy'||!M.mode.range){
    const wname=d.ab||(d.w==='rail'?'레일건':d.w?W(d.w).name:'');
    const col=e=>e?(e.team===M.me.team?'y':'f'):'w';
    feed('<span class="'+col(k)+'">'+esc(k?k.name:'')+'</span> <span class="w">'+esc(wname)+'</span> '+(tk?'<span class="h">팀킬</span> ':'')+(d.h?'<span class="h">HEAD</span> ':'')+'<span class="'+col(v)+'">'+esc(v.name)+'</span>',v.team===M.me.team);
  }
  if(k&&k.team!==v.team){const lastOne=!M.mode.tdm&&!M.mode.range&&!M.ents.some(e=>e.team===v.team&&e.alive&&e.kind!=='dummy'&&e!==v);
    if(!lastOne)killFx(k.skin&&d.w&&d.w!=='rail'&&skinLvOf(k)>=2?k.skin:'default',v);}
  if(tk&&k===M.me){tone(150,.35,.12,'sawtooth',70);toast(v.name+' · 우리 팀을 맞혔어요 (팀킬)');}
  if(tk&&v===M.me)toast(k.name+'의 포탄에 맞았어요 (팀킬)');
  if(k===M.me&&v!==M.me&&!tk){tone(420,.15,.12,'triangle',180);M.roundKillsMe++;if(d.w&&d.w!=='rail')M.myKills[d.w]=(M.myKills[d.w]||0)+1;if(d.h)acc._hs=(acc._hs||0)+1;}
  if(v===M.me&&!M.mode.tdm&&!M.mode.range){M.specT=1;pickSpec(0);}
  if(M.mode.tdm&&k&&k.team!==v.team)M.tdmKills[k.team]++;
  if(owned(v)&&M.mode.tdm)v.respawnT=M.now+3;
  if(M.isHost){
    if(M.core&&M.core.s==='carry'&&M.core.c===v.id){M.core.s='drop';M.core.x=d.x;M.core.z=d.z;M.core.c=null;M.rsV++;}
    aiOnKill(v,k);
  }
}
function broadcast(topic,data){NETH[topic](data,{local:true});netEmit(topic,data);}

/* ---------- abilities ---------- */
// AFX(event, ...): the new ability look (abilfx.js) takes over this moment; false = it is not there, so the plain look below runs
function AFX(k,...a){const F=window.ABFX;return !!(F&&F.ready&&F.ready()&&F.ev[k]&&F.run(k,a));}
// ARGS: what a human caster aims at (from camera); bots pass their own args. RUN: deterministic effect, safe to replay on every client.
function aimArgs(e,maxD){
  const d=dirFrom(e.yaw,e.pitch);const ox=e.x,oy=(e===M.me?e.camY:e.y)+e.eye,oz=e.z;
  const t=Math.min(rayWorld(ox,oy,oz,d.x,d.y,d.z,maxD)-.4,maxD);
  const p={x:ox+d.x*Math.max(1.5,t),y:oy+d.y*Math.max(1.5,t),z:oz+d.z*Math.max(1.5,t)};
  return {o:[r2(ox),r2(oy),r2(oz)],p:[r2(p.x),r2(p.y),r2(p.z)],yaw:r2(e.yaw)};
}
const ABIL_RANGE={gravwell:18,darkbomb:18,blackhole:32,nitro:16,orbital:60,laser:90,sense:70,drone:20,flash:12,smoke:22,slow:14,molly:15,fireball:24,teleport:16,concuss:15,dart:32,shock:15,zap:14};
function castAbility(e,slot,args){
  if(e.drone){if(slot==='X')endDroneCtl(e);return false;}
  if(e.mtr)return false;
  if(!e.alive||M.phase==='buy'||M.phase==='post'||M.phase==='end'||e.planting>0||(e===M.me&&G_shop()))return false;
  if(M.now<(e.boundT||-99)){if(e===M.me)toast('거미줄에 묶여 있어요!');return false;}
  if(slot==='Q'&&e.tw==='slinger'){if((e.shQ||0)<=0){if(e===M.me)toast('그림자 습격 충전 중');return false;}e.shQ--;const a2=aimArgs(e,40);ABIL.shadowstep(e,a2,false);if(M.net&&owned(e))netEmit('ab',{c:e.id,k:'shadowstep',a:a2});return true;}
  const a=AG(e.agent).abil[slot];if(!a)return false;
  const raging=M.now<(e.rageT||-99)&&(slot==='Q'||slot==='E');
  if(a.orb&&!raging&&!nearSoul(e)){if(e===M.me)toast('근처에 영혼 구슬이 없어요');return false;}
  if(raging){}else if(slot==='X'){if(e.ult<ULT_COST)return false;e.ult=0;}else{if((e.ch[slot]||0)<=0)return false;e.ch[slot]--;if(M.mode.range)setTimeout(()=>{if(M&&e.ch[slot]<a.n)e.ch[slot]++;},3000);else if(M.mode.tdm&&!AG(e.agent).noRecharge)setTimeout(()=>{if(M&&e.ch[slot]<a.n)e.ch[slot]++;},22000);}
  args=args||aimArgs(e,ABIL_RANGE[a.kind]||20);
  if(a.kind==='rezbot'&&args.tg==null)args.tg=pickRezTarget(e);
  if(a.kind==='drone'&&e===M.me&&S().droneAuto!==false)args.auto=1;
  e.throwT=1;
  ABIL[a.kind](e,args,false);
  if(M.net&&owned(e))netEmit('ab',{c:e.id,k:a.kind,a:args});
  return true;
}
const P3=a=>({x:a[0],y:a[1],z:a[2]});
function forOwnedEnemies(c,fn){for(const e of M.ents){if(e.alive&&e.team!==c.team&&owned(e))fn(e);}}
function revealNear(c,x,z,r,dur){for(const e of M.ents){if(e.alive&&e.team!==c.team&&Math.hypot(e.x-x,e.z-z)<r){e.revealT=Math.max(e.revealT,M.now+dur);if(M.isHost)aiReveal(c.team,e);}}}
function throwProj(c,args,dur,size,color,onLand){M.projs.push({o:P3(args.o),p:P3(args.p),t:0,dur,size,color,onLand,c});whoosh(500,1400,.2);}
function addSmoke(o,p,r,life,delay,color){smokes.push({sx:o.x,sy:o.y,sz:o.z,x:p.x,y:p.y,z:p.z,t:-(delay||0),r:0,R:r,life,color:color||0});}
function addZone(c,x,z,r,life,kind,color,dps,slow){M.zones.push({x,z,r,t:0,life,kind,color,dps:dps||0,slow:slow||1,team:c.team,cid:c.id});}
function lineFrom(c,yaw,n,step,start){const fx=-Math.sin(yaw),fz=-Math.cos(yaw),out=[];for(let i=0;i<n;i++){const dd=start+i*step,x=c.x+fx*dd,z=c.z+fz*dd;if(segBlocked(c.x,1.2,c.z,x,1.2,z,false))break;out.push([x,z]);}return out;}
function safeMove(e,tx,tz){
  const sx=e.x,sz=e.z;let x=tx,z=tz;
  for(let k=0;k<30;k++){if(inBounds(x,z)&&!collides(x,z,0,.4)&&!segBlocked(sx,1.2,sz,x,1.2,z,false))break;x+=(sx-x)*.12;z+=(sz-z)*.12;}
  if(collides(x,z,0,.4)){x=sx;z=sz;}
  e.x=x;e.z=z;e.y=groundAt(x,z,10,.38);e.vy=0;e.camY=e.y;
}
/* ---------- SHADE soul orbs: dropped where her victims fall, seen only by her, 4 s to use ---------- */
const SOULS=[];
function spawnSoul(k,v,d){const o={x:d&&d.x!=null?d.x:v.x,z:d&&d.z!=null?d.z:v.z,y:(v.y||0)+1.1,kid:k.id,t:M.now,end:M.now+4,m:null};
  if(k===M.me&&typeof scene!=='undefined'){const g=new THREE.Group();const core=new THREE.Mesh(new THREE.SphereGeometry(.16,14,10),new THREE.MeshBasicMaterial({color:0xd8a8ff}));
    const halo=new THREE.Mesh(new THREE.SphereGeometry(.3,14,10),new THREE.MeshBasicMaterial({color:0x8a3aff,transparent:true,opacity:.35,depthWrite:false,blending:THREE.AdditiveBlending}));g.add(core);g.add(halo);g.position.set(o.x,o.y,o.z);scene.add(g);o.m=g;tone(880,.25,.05,'sine',1320);}
  SOULS.push(o);}
function nearSoul(c){let best=null,bs=-1;const yaw=c===M.me?c.yaw:(c.ai?c.ai.aimYaw:c.yaw)||0,pit=c===M.me?c.pitch:(c.ai&&c.ai.aimPitch!=null?c.ai.aimPitch:c.pitch)||0;
  const f=dirFrom(yaw,pit);const ex=c.x,ey=(c===M.me?c.camY:c.y)+c.eye,ez=c.z;
  for(const o of SOULS){if(o.kid!==c.id||M.now>o.end)continue;const dx=o.x-ex,dy=o.y-ey,dz=o.z-ez,d=Math.hypot(dx,dy,dz);if(d>45)continue;
    const dot=(dx*f.x+dy*f.y+dz*f.z)/(d||1);if(d>2.5&&dot<.62)continue; // must be on screen (~50° from the crosshair)
    if(d>2.5&&segBlocked(ex,ey,ez,o.x,o.y,o.z,false))continue;if(dot>bs){bs=dot;best=o;}}return best;}
function eatSoul(c){if(M.now<(c.rageT||-99))return;const o=nearSoul(c);if(!o)return;o.end=-1;if(o.m){const m=o.m;o.m=null;const sx=m.position.x,sy=m.position.y,sz=m.position.z;let t=0;const f=()=>{t+=.06;m.position.set(sx+(c.x-sx)*t,sy+(c.y+1.2-sy)*t,sz+(c.z-sz)*t);m.scale.setScalar(Math.max(.05,1-t*.8));if(t<1)requestAnimationFrame(f);else scene.remove(m);};f();}}
function tickSouls(){for(let i=SOULS.length-1;i>=0;i--){const o=SOULS[i];if(M.now>o.end){if(o.m)scene.remove(o.m);SOULS.splice(i,1);continue;}
  if(o.m){const k=M.now-o.t;o.m.position.y=o.y+Math.sin(k*4)*.08;o.m.children[1].scale.setScalar(1+Math.sin(k*6)*.15);const left=o.end-M.now;o.m.visible=left>1||Math.floor(left*8)%2===0;}}}
const EYES=[];
function tickEyes(dt){for(let i=EYES.length-1;i>=0;i--){const E=EYES[i];E.t+=dt;
    if(E.t<.35){E.x+=E.vx*dt;E.z+=E.vz*dt;} // short flight, ignores walls like the real thing
    if(E.m){E.m.position.set(E.x,E.y+Math.sin(E.t*5)*.05,E.z);E.m.children[2].scale.setScalar(1+Math.sin(E.t*9)*.12);if(M.me){E.m.lookAt(M.me.x,M.me.camY+M.me.eye,M.me.z);E.m.rotateY(Math.PI);}}
    if(E.t>.35)forOwnedEnemies(E.c,e=>{const ey=e.y+e.eye,dx=E.x-e.x,dz=E.z-e.z,d=Math.hypot(dx,dz);if(d>40)return;const yaw=e===M.me?e.yaw:(e.ai?e.ai.aimYaw:e.yaw);
      const fwd=(dx*-Math.sin(yaw)+dz*-Math.cos(yaw))/(d||1);if(fwd>.35&&!segBlocked(e.x,ey,e.z,E.x,E.y,E.z,false)){const was=M.now<(e.darkT||-99);e.darkT=Math.max(e.darkT,M.now+.6);e.blindT=Math.max(e.blindT,M.now+.5);if(e.ai)e.ai.seeT=0;if(e===M.me){darkScreen(.7);if(!was)toast('흡혼의 눈! 시야가 흐려져요');}}});
    if(E.t>E.life){if(E.m){scene.remove(E.m);if(!AFX('eyeEnd',E)&&typeof burst==='function')burst({x:E.x,y:E.y,z:E.z},0x8a3aff,1.5,.25);}EYES.splice(i,1);}}}
function clearSouls(){for(const o of SOULS)if(o.m)scene.remove(o.m);SOULS.length=0;for(const E of EYES)if(E.m)scene.remove(E.m);EYES.length=0;}
function soulSpd(e){let k=1;if(M.now<(e.rageT||-99))k*=1.15;if(M.now<(e.dimT||-99))k*=M.now<(e.rageT||-99)?2.2:2;return k;}
function soulFx(c,col,big){if(typeof particle!=='function')return;for(let i=0;i<(big?40:18);i++)particle(PG.box,col,rand(.03,.06),{x:c.x+rand(-.4,.4),y:c.y+rand(.3,1.6),z:c.z+rand(-.4,.4)},[rand(-.8,.8),rand(.6,2),rand(-.8,.8)],{g:0,add:true,life:rand(.6,1.1)});if(big)ring(c.x,c.y+.1,c.z,col,4,.8);}
const ABIL={
  dash(c,a,replay){if(replay)return;let ix=0,iz=-1;if(c===M.me){ix=(keys.KeyD?1:0)-(keys.KeyA?1:0)+joy.x;iz=(keys.KeyS?1:0)-(keys.KeyW?1:0)+joy.y;if(Math.hypot(ix,iz)<.2){ix=0;iz=-1;}}
    const l=Math.hypot(ix,iz);ix/=l;iz/=l;c.dashX=ix*Math.cos(c.yaw)+iz*Math.sin(c.yaw);c.dashZ=-ix*Math.sin(c.yaw)+iz*Math.cos(c.yaw);c.dashT=.19;whoosh();},
  flash(c,a){throwProj(c,a,.38,.12,0xffffff,p=>{burst(p,0xffffff,6,.35);const s=spatial(listener(),p.x,p.z,40);tone(2400,.12,.08*s.vol+.02,'sine',1200);
    forOwnedEnemies(c,e=>{const ey=e.y+e.eye,dx=p.x-e.x,dz=p.z-e.z,d=Math.hypot(dx,dz);if(d>32)return;const yaw=e===M.me?e.yaw:(e.ai?e.ai.aimYaw:e.yaw);
      const fwd=(dx*-Math.sin(yaw)+dz*-Math.cos(yaw))/(d||1);if(fwd>-.2&&!segBlocked(e.x,ey,e.z,p.x,p.y,p.z,false)){const dur=clamp(2.6-d/20,1,2.6)*(fwd>.4?1:.6);e.blindT=Math.max(e.blindT,M.now+dur);if(e===M.me)flashScreen(dur);if(e.ai)e.ai.seeT=0;}});});},
  overdrive(c){c.overT=M.now+8;tone(300,.3,.15,'sawtooth',900);},
  // 진풍 C: straight up on a whirlwind
  updraft(c,a,replay){ring(c.x,c.y+.1,c.z,0xcfe6ff,1.6,.45);ring(c.x,c.y+.6,c.z,0xffffff,1.1,.35);
    for(let i=0;i<22;i++){const an=i/22*Math.PI*2;particle(PG.box,i%3?0xdff0ff:0xffffff,R2(.02,.05),{x:c.x+Math.cos(an)*.7,y:c.y+.2,z:c.z+Math.sin(an)*.7},[-Math.sin(an)*3,R2(5,9),Math.cos(an)*3],{g:2,life:R2(.35,.6)});}
    const s=c===M.me?{vol:1,pan:0}:spatial(listener(),c.x,c.z,40);whoosh(200,2400,.35*s.vol+.02,s.pan);
    if(!replay){c.vy=13.5;c.onGround=false;c.vx*=.6;c.vz*=.6;}},
  // 매캅 X: armour + overdrive
  assault(c){c.overT=M.now+14;c.assaultT=M.now+14;if(owned(c)){c.hp=MHP(c);c.armor=50;forOwnedEnemies(c,e=>{const dx=e.x-c.x,dz=e.z-c.z,d=Math.hypot(dx,dz);if(d>6||d<.1)return;e.vx+=dx/d*8;e.vz+=dz/d*8;e.vy=3;e.onGround=false;});const w=W(curWidOf(c));if(w&&w.mag&&c.ammo[w.id])c.ammo[w.id].mag=w.mag;}ring(c.x,.1,c.z,0xffc21a,3,.5);burst({x:c.x,y:c.y+1.2,z:c.z},0xffc21a,1.6,.35);
    const s=c===M.me?{vol:1,pan:0}:spatial(listener(),c.x,c.z,60);tone(160,.5,.14*s.vol+.02,'sawtooth',640,s.pan);tone(980,.25,.06*s.vol,'square',1400,s.pan);
    if(c===M.me)toast('강습 프로토콜 · 12초 동안 피해 60% 감소 + 오버드라이브');},
  heal(c){c.healT=3;tone(660,.2,.1,'sine',990);},
  wall(c,a){const yaw=a.yaw,fx=-Math.sin(yaw),fz=-Math.cos(yaw);const cx=c.x+fx*2.8,cz=c.z+fz*2.8;let w,d;if(Math.abs(fx)>Math.abs(fz)){w=.6;d=6;}else{w=6;d=.6;}
    const box={x0:cx-w/2,x1:cx+w/2,z0:cz-d/2,z1:cz+d/2,y0:0,y1:3.2};BOXES.push(box);M.walls.push({box,t:0,life:12});tone(220,.25,.12,'triangle',440);},
  restore(c){c.hp=MHP(c);c.armor=Math.max(c.armor,50);for(const k in c.ammo){const w=W(k);c.ammo[k].mag=w.mag;c.ammo[k].res=w.res;}burst({x:c.x,y:c.y+1,z:c.z},0x7ee0a1,3,.6);tone(523,.15,.12,'triangle');},
  smoke(c,a){const p=P3(a.p);p.y=clamp(p.y,1.4,2.4);addSmoke(P3(a.o),p,3.7,15);whoosh();},
  slow(c,a){addZone(c,a.p[0],a.p[2],4.2,10,'slow',0x9b6bff,6,.4);whoosh(300,900);},
  smokewall(c,a){lineFrom(c,a.yaw,5,4.2,5).forEach(([x,z],i)=>addSmoke({x:c.x,y:1.6,z:c.z},{x,y:1.8,z},3,14,i*.12));whoosh(400,1600);},
  scan(c){ring(c.x,.1,c.z,0xc9a2ff,32);revealNear(c,c.x,c.z,32,3.5);tone(880,.4,.08,'sine',440);},
  hunt(c){c.huntQ=[M.now,M.now+2,M.now+4];tone(220,.5,.12,'sawtooth',660);},
  molly(c,a){throwProj(c,a,.5,.1,0xff7a2a,p=>{addZone(c,p.x,p.z,3.2,6,'fire',0xff5a1f,28,.85);burst({x:p.x,y:.5,z:p.z},0xff7a2a,2,.3);whoosh(200,600,.4);});},
  firewall(c,a){lineFrom(c,a.yaw,5,3,3).forEach(([x,z],i)=>{addSmoke({x:c.x,y:1.4,z:c.z},{x,y:1.4,z},1.9,8,i*.08,0xff7a2a);addZone(c,x,z,1.8,8,'fire',0xff5a1f,22,.9);});whoosh(200,1200,.4);},
  fireball(c,a){throwProj(c,a,.7,.3,0xff5a1f,p=>{burst({x:p.x,y:1,z:p.z},0xff8a3d,9,.6);sShot(1.4,.4,2.5);
    forOwnedEnemies(c,e=>{const d=Math.hypot(e.x-p.x,e.z-p.z);if(d<7.5)damageEnt(e,160*(1-d/9),'body',c.id,null,'화염 폭탄');});addZone(c,p.x,p.z,4,6,'fire',0xff5a1f,25,.85);});},
  teleport(c,a,replay){burst({x:c.x,y:c.y+1,z:c.z},0x7a7fff,1.5,.4);whoosh(1200,300,.35);if(!replay){safeMove(c,a.p[0],a.p[2]);burst({x:c.x,y:c.y+1,z:c.z},0x7a7fff,1.5,.4);}},
  stealth(c){c.invisT=M.now+4;tone(500,.3,.08,'sine',200);},
  soulEye(c,a){const yaw=a&&a.yaw!=null?a.yaw:c.yaw;const fx=-Math.sin(yaw),fz=-Math.cos(yaw);const sx=c.x+fx*.8,sy=c.y+c.eye+.2,sz=c.z+fz*.8;
    const eye={x:sx,y:sy,z:sz,vx:fx*14,vz:fz*14,t:0,life:2.6,c,team:c.team,m:null};
    if(typeof scene!=='undefined'){const g=new THREE.Group();g.add(new THREE.Mesh(new THREE.SphereGeometry(.22,16,12),new THREE.MeshBasicMaterial({color:0xe0b8ff})));
      const iris=new THREE.Mesh(new THREE.SphereGeometry(.1,12,8),new THREE.MeshBasicMaterial({color:0x2a0050}));iris.position.z=-.17;g.add(iris);
      g.add(new THREE.Mesh(new THREE.SphereGeometry(.5,16,12),new THREE.MeshBasicMaterial({color:0x8a3aff,transparent:true,opacity:.3,depthWrite:false,blending:THREE.AdditiveBlending})));
      g.position.set(sx,sy,sz);scene.add(g);eye.m=g;}
    EYES.push(eye);tone(180,.4,.1,'sawtooth',60);tone(1500,.2,.05,'sine',500);},
  soulHeal(c){eatSoul(c);c.soulHealT=2;soulFx(c,0xb46bff);tone(520,.35,.1,'sine',1040);},
  soulDim(c){eatSoul(c);const rage=M.now<(c.rageT||-99);c.dimT=M.now+2;c.scoped=false;c.reloadT=0;c.planting=0;c.defusing=0;c.swapT=2.25;if(rage){c.invisT=M.now+2;}soulFx(c,rage?0xffffff:0x8a3aff);tone(rage?240:320,.45,.09,'sine',90);},
  soulRage(c){c.rageT=M.now+1e6;soulFx(c,0xd08cff,true);tone(140,.8,.14,'sawtooth',70);tone(420,.6,.08,'sine',840);if(c===M.me)toast('영혼 폭주! 이번 라운드 동안 Q·E 무제한');},
  ghost(c){c.ghostT=M.now+8;c.invisT=M.now+8;tone(300,.6,.1,'sine',120);},
  shield(c){c.shieldT=M.now+5;tone(400,.2,.1,'square',600);},
  concuss(c,a){throwProj(c,a,.5,.12,0xd9b25c,p=>{ring(p.x,.15,p.z,0xd9b25c,5,.6);sShot(.8,.5,1.5);forOwnedEnemies(c,e=>{if(Math.hypot(e.x-p.x,e.z-p.z)<5){e.stunT=M.now+2.5;e.flashReq=true;if(e===M.me)setHurt(.3);}});});},
  quake(c){ring(c.x,.1,c.z,0xd9b25c,30,1.2);sShot(1.5,.3,3);forOwnedEnemies(c,e=>{if(Math.hypot(e.x-c.x,e.z-c.z)<30){e.stunT=M.now+3;e.flashReq=true;if(e===M.me)setHurt(.4);}});},
  dart(c,a){throwProj(c,a,.35,.05,0x4fd1c5,p=>{M.sensors.push({x:p.x,y:p.y,z:p.z,t:0,next:0,life:6,c});tone(1400,.1,.06,'sine');});},
  trap(c,a){const fx=-Math.sin(a.yaw),fz=-Math.cos(a.yaw);let x=c.x+fx*2.2,z=c.z+fz*2.2;if(collides(x,z,0,.2)){x=c.x;z=c.z;}addZone(c,x,z,1.4,60,'trap',0x4fd1c5,0,1);tone(900,.1,.06,'square');},
  radar(c){c.radarT=M.now+10;ring(c.x,.1,c.z,0x4fd1c5,70,1.2);tone(600,.6,.08,'sine',1200);},
  shock(c,a){throwProj(c,a,.45,.1,0x5aa8ff,p=>{burst({x:p.x,y:.8,z:p.z},0x5aa8ff,4,.35);tone(1800,.15,.08,'sawtooth',200);
    forOwnedEnemies(c,e=>{const d=Math.hypot(e.x-p.x,e.z-p.z);if(d<4.5)damageEnt(e,75*(1-d/5.5),'body',c.id,null,'전기 수류탄');});});},
  zap(c,a){addZone(c,a.p[0],a.p[2],3.8,8,'zap',0x5aa8ff,14,.45);tone(1200,.3,.06,'sawtooth',600);},
  railgun(c){c.rail=3;tone(200,.5,.12,'sawtooth',1600);},
  jumppad(c,a,replay){ring(c.x,c.y+.1,c.z,0xff6fd8,2,.5);whoosh(300,1500,.3);if(!replay){c.vy=10.5;c.onGround=false;c.vx+=-Math.sin(c.yaw)*5;c.vz+=-Math.cos(c.yaw)*5;}},
  blink(c,a,replay){burst({x:c.x,y:c.y+1,z:c.z},0xff6fd8,1.4,.35);whoosh(1500,400,.3);if(!replay)safeMove(c,c.x-Math.sin(a.yaw)*7,c.z-Math.cos(a.yaw)*7);},
  laser(c,a){
    const o=P3(a.o),p=P3(a.p);let dx=p.x-o.x,dy=p.y-o.y,dz=p.z-o.z;const L=Math.hypot(dx,dy,dz)||1;dx/=L;dy/=L;dz/=L;
    const wallT=rayWorld(o.x,o.y,o.z,dx,dy,dz,90);const end={x:o.x+dx*wallT,y:o.y+dy*wallT,z:o.z+dz*wallT};
    const arm=robotArmPos(c)||{x:o.x+dx*.6-dz*.25,y:o.y-.25,z:o.z+dz*.6+dx*.25};
    const col=AG(c.agent).color;
    tracer(arm,end,col,9);tracer(arm,end,0xffffff,3.2);burst(end,col,1.4,.3);burst(arm,0xffffff,.6,.15);
    for(let i=0;i<10;i++){const k=Math.random();particle(PG.box,col,R2(.03,.06),{x:lerp(arm.x,end.x,k),y:lerp(arm.y,end.y,k),z:lerp(arm.z,end.z,k)},[R2(-1,1),R2(0,1.5),R2(-1,1)],{g:2,add:true,life:.5});}
    const s=c===M.me?{vol:1,pan:0}:spatial(listener(),c.x,c.z,80);
    sShot(1.2*s.vol,.5,2.2,s.pan);tone(1800,.35,.1*s.vol,'sawtooth',120,s.pan);tone(90,.3,.12*s.vol,'square',40,s.pan);
    if(c===M.me){c.kick=1;c.pitch=clamp(c.pitch+.04,-1.45,1.45);}
    c.fireAnim=1;
    if(!owned(c))return;
    for(const t of M.ents){if(t===c||!t.alive||t.team===c.team)continue;const h=rayHitEnt(o.x,o.y,o.z,dx,dy,dz,t,wallT);
      if(h){applyHit(c,t,h.part==='head'?160:100,h.part,null,'초고압 레이저');if(c===M.me)hitMarker(h.part==='head');}}
    for(const dr of M.drones){if(dr.team===c.team||dr.dead)continue;const q=dronePos(dr);const t=raySph(o.x,o.y,o.z,dx,dy,dz,q,.5);if(t!=null&&t<wallT)hurtDrone(dr,100,c);}
  },
  sense(c,a){
    const yaw=a.yaw,fx=-Math.sin(yaw),fz=-Math.cos(yaw);let n=0;
    for(const e of M.ents){if(!e.alive||e.team===c.team)continue;const dx=e.x-c.x,dz=e.z-c.z,d=Math.hypot(dx,dz);if(d>70||d<.1)continue;
      if((dx*fx+dz*fz)/d<Math.cos(40*Math.PI/180))continue;e.revealT=Math.max(e.revealT,M.now+5);n++;if(M.isHost)aiReveal(c.team,e);}
    senseFan(c,yaw,AG(c.agent).color);
    const s=c===M.me?{vol:1,pan:0}:spatial(listener(),c.x,c.z,40);tone(1200,.5,.08*s.vol,'sine',2400,s.pan);if(!(window.ABFX&&ABFX.ready&&ABFX.ready()))setTimeout(()=>tone(1600,.3,.06*s.vol,'sine',3200,s.pan),120);
    if(c===M.me)toast(n?'감지: 적 '+n+'명 포착':'감지: 전방에 적 없음');
  },
  drone(c,a){
    const id=c.id+'#'+Math.round(a.p[0]*100)+'_'+Math.round(a.p[2]*100)+'_'+Math.round(a.yaw*100);
    if(M.drones.some(d=>d.id===id))return;
    const dr={id,cid:c.id,team:c.team,t:0,hp:100,ammo:5,cd:.9,marks:[],state:'mark',dead:false,col:AG(c.agent).color,lx:c.x,ly:c.y,lz:c.z,ctl:c.kind!=='bot',auto:!!a.auto,x:c.x-Math.sin(a.yaw)*1.6,y:c.y+2.4,z:c.z-Math.cos(a.yaw)*1.6};M.drones.push(dr);
    if(c===M.me&&!a.auto){c.drone=dr;c._bodyYaw=c.yaw;}
    if(a.auto&&c.kind!=='bot')c.adrone=dr;
    const s=c===M.me?{vol:1,pan:0}:spatial(listener(),c.x,c.z,50);whoosh(300,2200,.35*s.vol,s.pan);tone(440,.4,.08*s.vol,'square',880,s.pan);
    if(c===M.me)toast(a.auto?'드론 자동 모드 · 드론이 알아서 적을 찾아 마킹해요':'드론 조종 · 이동 WASD/조이스틱 · 위아래 스페이스/C · 발사=마킹탄 · R=자동으로 전환 · X=복귀');
  },
  // drone events from the owner (replayed everywhere)
  drnev(c,a){
    const dr=M.drones.find(d=>d.id===a.id);
    if(a.e==='rez'){if(dr)dr.dead=true;const t=entById(a.tg);if(t&&!t.alive)reviveEnt(t,c);return;}
    if(a.e==='auto'){if(!dr)return;dr.auto=true;dr.cd=.4;c.adrone=dr;if(c.drone===dr){c.drone=null;if(c._bodyYaw!=null){c.yaw=c._bodyYaw;c._bodyYaw=null;}c.pitch=0;if(c===M.me){toast('드론 자동 모드로 전환 · 드론이 알아서 마킹해요');refreshMyVM&&refreshMyVM();}}return;}
    if(a.e==='shot'){if(!dr)return;let q=dronePos(dr);const end=P3(a.p);const mine=M.me&&M.me.drone===dr;if(mine){const f=dirFrom(M.me.yaw,M.me.pitch);q={x:q.x+f.x*.7,y:q.y+f.y*.7-.22,z:q.z+f.z*.7};}tracer(q,end,0xff3a3a,1.6);if(!mine)burst(q,0xff5050,.3,.08);
      const s=spatial(listener(),q.x,q.z,50);tone(2600,.05,.06*s.vol+.01,'square',1200,s.pan);
      dr.ammo=Math.max(0,dr.ammo-1);
      if(a.tg){const t=entById(a.tg);if(t){dr.marks.push(a.tg);t.revealT=Math.max(t.revealT,M.now+12);t.markT=M.now+12;impact(end,true);if(t===M.me){toast('드론에게 마킹당했어요!');tone(300,.3,.12,'sawtooth',900);}if(M.isHost)aiReveal(dr.team,t);}}
      else impact(end,false,0xff3a3a);}
    else if(a.e==='mis'){if(!dr)return;const q=dronePos(dr);M.missiles.push({id:a.id+'m'+a.n,cid:dr.cid,team:dr.team,tg:a.tg,x:q.x,y:q.y,z:q.z,vx:0,vy:4,vz:0,t:0,col:dr.col});
      const s=spatial(listener(),q.x,q.z,60);whoosh(200,1600,.3*s.vol+.02,s.pan);}
    else if(a.e==='die'){if(!dr)return;const q=dronePos(dr);dr.dead=true;burst(q,0xffa040,1.6,.4);for(let i=0;i<14;i++)particle(PG.box,i%2?0x3a4048:0xff8a3d,R2(.04,.08),q,[R2(-3,3),R2(1,4),R2(-3,3)],{life:1.2});
      sShot(.8,.6,1.4);{const o2=entById(dr.cid);if(o2&&o2.drone===dr)endDroneCtl(o2);}dr.marks.forEach(id=>{const t=entById(id);if(t)t.markT=0;});dr.marks.length=0;
      const ow=entById(dr.cid);if(ow===M.me)toast('드론이 파괴됐어요 · 마킹 해제');}
    else if(a.e==='done'){if(dr)dr.dead=true;}
    else if(a.e==='tshot'){if(!dr)return;const q=dronePos(dr);const end=P3(a.p);dr.aimYaw=Math.atan2(-(end.x-q.x),-(end.z-q.z));tracer(q,end,dr.col,1.2);impact(end,!!a.h);const s=spatial(listener(),q.x,q.z,45);sShot(.35*s.vol+.01,1.6,.7,s.pan);}
  },
  drnhit(c,a){const dr=M.drones.find(d=>d.id===a.id);if(dr&&!dr.dead&&owned(entById(dr.cid)||{}))hurtDrone(dr,+a.d||0,c);},
  nitro(c,a){throwProj(c,a,.5,.13,0x9fe8ff,p=>{addZone(c,p.x,p.z,4.4,6,'frost',0x9fe8ff,16,.45);burst({x:p.x,y:.8,z:p.z},0xcff6ff,4.5,.45);ring(p.x,.15,p.z,0x9fe8ff,5,.7);
    for(let i=0;i<40;i++)particle(PG.oct,i%2?0xffffff:0x9fe8ff,R2(.04,.09),{x:p.x,y:.5,z:p.z},[R2(-5,5),R2(1,4),R2(-5,5)],{g:3,life:R2(.8,1.6)});
    const s=spatial(listener(),p.x,p.z,40);whoosh(2400,400,.4*s.vol+.03,s.pan);tone(3200,.4,.05*s.vol,'sine',800,s.pan);});},
  recall(c,a,replay){
    const fx=(x,y,z)=>{burst({x,y:y+1,z},0x5ad8ff,1.6,.35);for(let i=0;i<20;i++)particle(PG.box,0x5ad8ff,R2(.03,.06),{x,y:y+1,z},[R2(-2,2),R2(-1,3),R2(-2,2)],{g:0,add:true,life:.6});};
    fx(c.x,c.y,c.z);const s=c===M.me?{vol:1,pan:0}:spatial(listener(),c.x,c.z,40);whoosh(2600,300,.45*s.vol,s.pan);tone(1400,.45,.08*s.vol,'sine',300,s.pan);
    if(replay||!owned(c))return;
    const H=c.hist||[];let snap=null;for(const h of H){if(M.now-h.t>=6){snap=h;}}if(!snap)snap=H[0];if(!snap)return;
    const keepE=c.ch.E;c.x=snap.x;c.z=snap.z;c.y=snap.y;c.vx=c.vy=c.vz=0;c.camY=c.y;c.hp=Math.max(c.hp,snap.hp);c.armor=Math.max(c.armor,snap.ar);
    for(const k in snap.am){if(c.ammo[k]){c.ammo[k].mag=snap.am[k][0];c.ammo[k].res=snap.am[k][1];}}
    c.ch=Object.assign({},snap.ch,{E:keepE});c.heat=snap.heat||0;c.overheatT=-99;c.hist=[];
    fx(c.x,c.y,c.z);if(c===M.me){toast('원점: 6초 전으로');flashScreen&&0;}
  },
  orbital(c,a){const p=P3(a.p);p.y=groundAt(p.x,p.z,p.y+1,.2);
    M.beams.push({x:p.x,y:p.y,z:p.z,t:-1.4,life:3.2,r:4.2,team:c.team,cid:c.id,col:AG(c.agent).color});
    ring(p.x,p.y+.1,p.z,0x5ad8ff,4.2,1.4);const s=spatial(listener(),p.x,p.z,90);tone(180,1.4,.12*s.vol+.03,'sawtooth',1400,s.pan);
    if(c===M.me)toast('초월: 나노봇 레이저 낙하');else if(M.me&&M.me.team!==c.team&&Math.hypot(M.me.x-p.x,M.me.z-p.z)<9)toast('머리 위에서 레이저가 떨어져요!');},
  gravwell(c,a){throwProj(c,a,.5,.13,0x9a6bff,p=>{addZone(c,p.x,p.z,4.6,5,'grav',0x7a4bff,8,.6);M.zones[M.zones.length-1].pull=3.2;ring(p.x,.15,p.z,0xb08aff,5,.6);burst({x:p.x,y:.8,z:p.z},0x9a6bff,2.4,.4);
    const s=spatial(listener(),p.x,p.z,40);tone(90,.8,.1*s.vol+.02,'sine',40,s.pan);});},
  blackhole(c,a){const p=P3(a.p);p.y=groundAt(p.x,p.z,p.y+1,.2);addZone(c,p.x,p.z,8,6,'grav',0x4a1bff,24,.4);M.zones[M.zones.length-1].pull=6.5;M.zones[M.zones.length-1].big=1;
    ring(p.x,.15,p.z,0xb08aff,9,1);const s=spatial(listener(),p.x,p.z,80);tone(55,2,.14*s.vol+.03,'sawtooth',30,s.pan);if(c===M.me)toast('블랙홀');},
  darkbomb(c,a){throwProj(c,a,.45,.12,0x2a1040,p=>{burst({x:p.x,y:1,z:p.z},0x3a1060,4,.5);addSmoke(p,{x:p.x,y:1.4,z:p.z},2.2,2.5,0,0x1a0a2a);
    const s=spatial(listener(),p.x,p.z,40);tone(140,.5,.1*s.vol+.02,'sawtooth',50,s.pan);
    forOwnedEnemies(c,e=>{if(Math.hypot(e.x-p.x,e.z-p.z)<6.5){e.darkT=M.now+3.5;e.blindT=Math.max(e.blindT,M.now+2.2);if(e.ai)e.ai.seeT=0;if(e===M.me){darkScreen(3.5);toast('시야가 어두워졌어요');}}});});},
  nightmare(c){ring(c.x,.1,c.z,0x6a2a9a,80,1.6);tone(70,1.5,.12,'sawtooth',35);
    forOwnedEnemies(c,e=>{e.darkT=M.now+4;e.blindT=Math.max(e.blindT,M.now+2.5);if(e.ai)e.ai.seeT=0;if(e===M.me){darkScreen(4);toast('악몽에 빠졌어요');}});
    for(const e of M.ents){if(e.alive&&e.team!==c.team){e.revealT=Math.max(e.revealT,M.now+2);if(M.isHost)aiReveal(c.team,e);}}},
  turret(c,a){const fx=-Math.sin(a.yaw),fz=-Math.cos(a.yaw);let x=c.x+fx*1.6,z=c.z+fz*1.6;if(collides(x,z,.5,.3)){x=c.x;z=c.z;}
    const id='t'+c.id+'#'+Math.round(x*100)+'_'+Math.round(z*100);if(M.drones.some(d=>d.id===id))return;
    const y=groundAt(x,z,c.y+1,.3);M.drones.push({id,cid:c.id,team:c.team,t:0,hp:130,ammo:0,cd:1,marks:[],state:'turret',dead:false,col:AG(c.agent).color,turret:true,x,y:y+1.1,z,life:22});
    tone(500,.2,.08,'square',900);if(c===M.me)toast('자동 포탑 설치');},
  healzone(c,a){const fx=-Math.sin(a.yaw),fz=-Math.cos(a.yaw);addZone(c,c.x+fx*1.2,c.z+fz*1.2,4,7,'heal',0x6dff9a,22,1);ring(c.x,.1,c.z,0x6dff9a,4,.6);tone(660,.3,.08,'sine',990);},
  fortress(c){ring(c.x,.1,c.z,0xffc04a,25,1.2);tone(220,.6,.12,'triangle',440);
    for(const e of M.ents){if(e.alive&&e.team===c.team&&Math.hypot(e.x-c.x,e.z-c.z)<25&&owned(e)){e.shieldT=M.now+8;e.armor=Math.min(50,e.armor+25);burst({x:e.x,y:e.y+1,z:e.z},0xffc04a,1.2,.3);if(e===M.me)toast('강철 요새: 8초 동안 피해 절반');}}},
  shockwave(c,a){const yaw=a.yaw,fx=-Math.sin(yaw),fz=-Math.cos(yaw);senseFan(c,yaw,0xbfe8ff);sShot(1,.5,1.6);whoosh(200,2600,.5);
    forOwnedEnemies(c,e=>{const dx=e.x-c.x,dz=e.z-c.z,d=Math.hypot(dx,dz);if(d>13||d<.1)return;if((dx*fx+dz*fz)/d<.4)return;if(segBlocked(c.x,1.2,c.z,e.x,1.2,e.z,false))return;
      damageEnt(e,80*(1-d/20),'body',c.id,null,'충격파');e.vx+=dx/d*15;e.vz+=dz/d*15;e.vy=5.5;e.onGround=false;e.stunT=Math.max(e.stunT,M.now+1.4);if(e===M.me)setHurt(.3);});},
  pumpkin(c){giveTemp(c,'pumpkin',25);ring(c.x,.1,c.z,0xff7a1a,2.5,.5);const s=c===M.me?{vol:1,pan:0}:spatial(listener(),c.x,c.z,40);tone(260,.25,.08*s.vol,'square',520,s.pan);hwCackle(.5*s.vol,s.pan);if(c===M.me)toast('호박 유도탄: 5발 장전 · 클릭해서 발사');},
  pmk(c,a){const o=P3(a.o),p=P3(a.p);const d=Math.hypot(p.x-o.x,p.z-o.z);M.projs.push({o,p,t:0,dur:Math.max(.28,Math.min(1.1,d/26)),size:.2,color:0xff7a1a,pumpkin:1,arc:Math.min(2.2,.4+d*.06),c,onLand:q=>pumpkinBoom(c,q)});whoosh(400,900,.18);},
  web(c,a){throwProj(c,a,.55,.12,0xdedede,p=>{p.y=groundAt(p.x,p.z,p.y+1,.2);addZone(c,p.x,p.z,4.6,8,'web',0xd8d8e8,0,.6);const z=M.zones[M.zones.length-1];z.armed=1;
    ring(p.x,.12,p.z,0xeeeeff,4.6,.6);for(let i=0;i<26;i++)particle(PG.box,0xffffff,R2(.02,.04),{x:p.x,y:.4,z:p.z},[R2(-5,5),R2(.5,2),R2(-5,5)],{g:4,life:R2(.4,.8)});
    const s=spatial(listener(),p.x,p.z,40);whoosh(1800,300,.25*s.vol+.02,s.pan);tone(120,.4,.06*s.vol,'triangle',80,s.pan);});},
  webev(c,a){const t=entById(a.tg);if(!t)return;
    if(a.f){const i=M.binds.findIndex(b=>b.tg===a.tg);if(i>=0)M.binds.splice(i,1);t.boundT=-99;burst({x:t.x,y:1,z:t.z},0xffffff,2,.3);if(t===M.me)toast('팀원들이 거미줄을 끊어 줬어요!');else if(t.team===M.me.team)toast(t.name+' 구출 성공!');return;}
    for(const z of M.zones)if(z.kind==='web'&&z.cid===c.id&&z.armed&&Math.hypot(z.x-a.x,z.z-a.z)<1.5)z.armed=0;
    if(M.binds.some(b=>b.tg===a.tg))return;
    M.binds.push({tg:a.tg,cid:c.id,team:c.team,t:0,life:6});t.boundT=M.now+6.2;t.scoped=false;t.reloadT=0;
    const s=spatial(listener(),t.x,t.z,50);tone(900,.3,.08*s.vol+.02,'sawtooth',200,s.pan);hwCackle(.6*s.vol+.05,s.pan);
    if(t===M.me){toast('거미줄에 묶였어요! 살아있는 팀원 모두가 와야 풀려요 · 6초');setHurt(.3);}
    else if(t.team===M.me.team)toast(t.name+'이(가) 거미줄에 묶였어요! 모두 가서 구해 주세요');
    else if(c===M.me)toast(t.name+' 포박!');},
  slinger(c){giveTemp(c,'slinger',1e9);c.shadowLockT=M.now+8;c.swapT=.08;c.heat=0;c.shQ=2;c.shQT=0;if(c.alive)c.hp=Math.min(MHP(c),c.hp+50);ring(c.x,.1,c.z,0x6a2aff,4,.7);if(c!==M.me)for(let i=0;i<30;i++)particle(PG.oct,i%2?0x1a0a2a:0x6a2aff,R2(.05,.12),{x:c.x,y:1+Math.random(),z:c.z},[R2(-3,3),R2(0,2),R2(-3,3)],{g:-1,life:R2(.6,1.2)});
    const s=c===M.me?{vol:1,pan:0}:spatial(listener(),c.x,c.z,60);tone(90,.8,.12*s.vol+.02,'sawtooth',45,s.pan);hwCackle(.8*s.vol+.05,s.pan);if(c===M.me)toast('섀도우 슬링어 · 8초간 그림자 조준(에임이 적을 따라가요) · Q = 그림자 습격');},
  // 그림자 습격: blink behind the enemy you look at (or 12 m forward), vanish for 2.5 s, blind everyone near the landing spot, and the next 3 s of shots hit harder
  shadowstep(c,a,replay){
    const fx=(x,y,z)=>{burst({x,y:y+1,z},0x2a0a4a,2.4,.4);for(let i=0;i<26;i++)particle(PG.box,i%2?0x14081e:0x7a3aff,R2(.05,.1),{x,y:y+1,z},[R2(-3,3),R2(0,3),R2(-3,3)],{g:-1,life:R2(.5,1)});};
    fx(c.x,c.y,c.z);const s0=c===M.me?{vol:1,pan:0}:spatial(listener(),c.x,c.z,50);whoosh(1800,120,.5*s0.vol+.03,s0.pan);tone(70,.4,.12*s0.vol,'sawtooth',35,s0.pan);
    if(!replay&&owned(c)){
      const o=P3(a.o),p=P3(a.p);let dx=p.x-o.x,dz=p.z-o.z;const L=Math.hypot(dx,dz)||1;dx/=L;dz/=L;
      let best=null,bs=-1;for(const t of M.ents){if(!t.alive||t.team===c.team)continue;const vx=t.x-c.x,vz=t.z-c.z,d=Math.hypot(vx,vz);if(d>38||d<1)continue;const dot=(vx*dx+vz*dz)/d;if(dot<.55)continue;if(segBlocked(c.x,c.y+1.5,c.z,t.x,t.y+1.2,t.z,false))continue;const sc=dot*2-d/38;if(sc>bs){bs=sc;best=t;}}
      if(best){const fx2=-Math.sin(best.yaw),fz2=-Math.cos(best.yaw);safeMove(c,best.x-fx2*1.5,best.z-fz2*1.5);c.yaw=Math.atan2(-(best.x-c.x),-(best.z-c.z));c.pitch=0;}
      else safeMove(c,c.x+dx*12,c.z+dz*12);
      c.invisT=M.now+2.5;c.ghostT=M.now+2.5;c.shadowDmgT=M.now+3;c.shadowLockT=Math.max(c.shadowLockT||0,M.now+3);if(c===M.me)toast(best?'그림자 습격 → '+best.name:'그림자 이동');}
    fx(c.x,c.y,c.z);
    forOwnedEnemies(c,e=>{if(Math.hypot(e.x-c.x,e.z-c.z)<7){e.blindT=Math.max(e.blindT,M.now+1.4);if(e.ai)e.ai.seeT=0;if(e===M.me){darkScreen(1.4);toast('그림자에 눈이 가려졌어요');}}});
  },
  // team ping: marker in the world + minimap + chat (teammates only)
  ping(c,a){if(!M.me||c.team!==M.me.team)return;const p=P3(a.p),en=a.k==='enemy';const col=en?0xff3a4a:0xffd36a;
    (M.pings=M.pings||[]).push({x:p.x,z:p.z,t:M.now,en});M.pings=M.pings.filter(q=>M.now-q.t<5);
    const g=new THREE.Group();const d=new THREE.Mesh(new THREE.OctahedronGeometry(.28,0),new THREE.MeshBasicMaterial({color:col,transparent:true,depthTest:false,fog:false}));d.renderOrder=20;g.add(d);
    const ln=new THREE.Mesh(new THREE.CylinderGeometry(.02,.02,2.2,6,1,true),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.6,depthTest:false,fog:false}));ln.position.y=-1.1;ln.renderOrder=20;g.add(ln);
    g.position.set(p.x,p.y+1.4,p.z);fx2(g,4.5,(o,kk,t)=>{d.rotation.y=t*3;o.position.y=p.y+1.4+Math.sin(t*4)*.08;const op=kk<.85?1:(1-kk)/.15;d.material.opacity=op;ln.material.opacity=.6*op;const dist=M.me?Math.hypot(M.me.x-p.x,M.me.z-p.z):10;o.scale.setScalar(Math.max(1,dist/12));});
    ring(p.x,Math.max(.1,p.y+.05),p.z,col,1.6,.6);tone(en?1320:1046,.12,.08,'triangle');setTimeout(()=>tone(en?1760:1397,.12,.07,'triangle'),110);
    const where=(()=>{const s=inSite(p.x,p.z);return s?s.n+' 사이트':Math.abs(p.x)<8?'미드':p.x<0?'왼쪽':'오른쪽';})();
    if(typeof mchatAdd==='function')mchatAdd(c.name,en?'적 발견! ('+where+')':'여기로! ('+where+')',c===M.me?'':'ai');
    if(c!==M.me){toast((en?'🔴 ':'🟡 ')+c.name+': '+(en?'적 발견 · ':'여기로 · ')+where);}
    if(M.claude&&c===M.me&&M.claude.alive){const cl=M.claude;if(cl.ai)cl.ai.pingT={x:p.x,z:p.z,until:M.now+10};setTimeout(()=>{if(M&&M.claude===cl)mchatAdd('CLAUDE',en?pick(['확인! 그쪽 볼게','봤어, 조심해!']):pick(['오케이 갈게','그쪽으로 이동!']),'ai');},600);}},
  // weapon request: teammates (or a bot with money) can buy it for you during the buy phase
  wreq(c,a){if(!M.me||c.team!==M.me.team)return;const w=W(a.w);if(!w||!w.price)return;
    if(c===M.me)toast(w.name+' 요청을 보냈어요');else{mchatAdd(c.name,'💰 '+w.name+' 사 줄 수 있어? ('+w.price+')','ai');showWreq(c,w);}
    // bots with money answer (decided by whoever owns the bots)
    const pickG=()=>M.ents.filter(b=>b!==c&&b.team===c.team&&b.alive&&(b.kind==='bot')&&owned(b)&&b.credits>=w.price).sort((x,y)=>(y===M.claude)-(x===M.claude)||y.credits-x.credits)[0];
    if(pickG()&&!(c.prim===w.id))setTimeout(()=>{if(!M||M.phase!=='buy'||c.prim===w.id)return;const giver=pickG();if(!giver){if(c===M.me)toast('지금 사 줄 수 있는 팀원이 없어요');return;}const g={to:c.id,w:w.id};ABIL.wgive(giver,g);if(M.net)netEmit('ab',{c:giver.id,k:'wgive',a:g});},700+Math.random()*700);
    else if(c===M.me&&!M.ents.some(b=>b!==c&&b.team===c.team&&b.kind!=='bot'&&b.kind!=='dummy'))toast('크레딧 남는 봇 팀원이 없어요');},
  wgive(c,a){const t=entById(a.to),w=W(a.w);if(!t||!w||!w.price)return;
    if(owned(c))c.credits=Math.max(0,c.credits-w.price);
    if(owned(t)){if(w.slot==='p'){t.prim=w.id;t.slot='p';}else{t.sec=w.id;t.slot='s';}giveAmmo(t,w.id);t.bought=t.bought||{};if(t===M.me){refreshMyVM();if(typeof refreshShop==='function')refreshShop();}}
    if(t.team===(M.me&&M.me.team)){mchatAdd(c.name,'🎁 '+t.name+'에게 '+w.name+' 사 줬어!','ai');if(t===M.me){toast(c.name+'이(가) '+w.name+'을(를) 사 줬어요!');try{coinSfx();}catch(e){}}}},
  // GALE X: kunai held in hand like JACK-O's slinger; each click throws one
  kunaix(c){if(typeof loadAsset==='function')Promise.resolve(loadAsset('gun_jp_kunai')).then(()=>{if(c===M.me&&c.tw==='kunaix')refreshMyVM();}).catch(()=>{});
    giveTemp(c,'kunaix',1e9);c.ammo.kunaix={mag:5,res:0};/* melee-type weapons get no ammo by default */ring(c.x,.1,c.z,0xcfe6ff,2.2,.5);burst({x:c.x,y:c.y+1.3,z:c.z},0x2a2a3a,1.4,.35);const s=c===M.me?{vol:1,pan:0}:spatial(listener(),c.x,c.z,50);whoosh(300,2600,.35*s.vol+.02,s.pan);tone(1600,.3,.06*s.vol,'triangle',3200,s.pan);if(c===M.me)toast('흑룡 쿠나이 · 5개 · 클릭해서 던지기 · 처치하면 다시 5개');},
  // map gimmicks (teleporters, breakable walls, buttons → doors); every client applies the same events
  gim(c,a,replay){const G=MAPDEF&&MAPDEF.gim;if(!G)return;if(a.k==='mon'||a.k==='mof'||a.k==='mf'||a.k==='mup'){if(typeof mtrEv==='function')mtrEv(c,a,replay);return;}
    if(a.k==='tp'){const t=G.tp[a.i];if(!t)return;gimFx('tp',t[0],0,t[1]);gimFx('tp',t[2],0,t[3]);
      if(!replay){c.x=t[2];c.z=t[3];c.vx=c.vz=0;c.yaw=t[4];c._tpCd=M.now+1.6;if(c===M.me){toast('순간이동');}}}
    else if(a.k==='hit'){const b=BOXES.find(x=>x.brk===a.i);if(!b||b.y1<=0)return;b.hp-=a.d;if(typeof gimCrack==='function')gimCrack(b);if(b.hp<=0){b.y1=-1;b.y0=-1.1;gimFx('brk',b.cx,0,b.cz,b);}}
    else if(a.k==='btn'){const b=BOXES.find(x=>x.door===a.i);if(!b)return;if(M.now-(b.lastT||-9)<1.2)return;b.lastT=M.now;b.closed=!b.closed;b.by=c.id;b.dv=0;b.slam=false;gimFx('btn',b.cx,0,b.cz,b);}},
  blades(c){c.blades=5;c.rail=0;tone(1800,.4,.08,'triangle',3600);if(c===M.me)toast('칼날 폭풍: 칼날 5개');},
  spray(c,a){placeSpray(c.id,a);},
  timeslow(c){ring(c.x,.1,c.z,0xff6fd8,60,1.5);tone(400,.8,.1,'sine',100);forOwnedEnemies(c,e=>{if(Math.hypot(e.x-c.x,e.z-c.z)<35)e.slowT=M.now+8;});}
};
const R2=(a,b)=>a+Math.random()*(b-a);
function raySph(ox,oy,oz,dx,dy,dz,c,r){const lx=c.x-ox,ly=c.y-oy,lz=c.z-oz;const tc=lx*dx+ly*dy+lz*dz;if(tc<0)return null;const d2=lx*lx+ly*ly+lz*lz-tc*tc;if(d2>r*r)return null;return tc-Math.sqrt(r*r-d2);}
function dronePos(dr){if(dr.rez)return {x:dr.x,y:dr.y+Math.sin(dr.t*3)*.06,z:dr.z};if(dr.turret)return {x:dr.x,y:dr.y+Math.sin(dr.t*2)*.04,z:dr.z};const c=entById(dr.cid);if(dr.ctl){if(c&&!owned(c)&&c.drn){dr.x+=(c.drn[0]-dr.x)*.25;dr.y+=(c.drn[1]-dr.y)*.25;dr.z+=(c.drn[2]-dr.z)*.25;}return {x:dr.x,y:dr.y+Math.sin(dr.t*2.2)*.05,z:dr.z};}if(c&&c.alive){dr.lx=c.x;dr.ly=c.y;dr.lz=c.z;}const a=dr.t*1.3;return {x:dr.lx+Math.cos(a)*1.2,y:dr.ly+2.7+Math.sin(dr.t*2.2)*.12,z:dr.lz+Math.sin(a)*1.2};}
function robotArmPos(c){const m=typeof visMap!=='undefined'?visMap.get(c):null;if(!m||!m.userData.c||!m.userData.c.robot)return null;const b=m.userData.c.bones.WristL||m.userData.c.bones.LowerArmL;if(!b)return null;const p=b.getWorldPosition(new THREE.Vector3());return {x:p.x,y:p.y,z:p.z};}
function senseFan(c,yaw,col){if(typeof scene==='undefined')return;const g=new THREE.CircleGeometry(1,32,Math.PI/2-40*Math.PI/180,80*Math.PI/180);const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.35,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending}));
  m.rotation.order='YXZ';m.rotation.set(-Math.PI/2,yaw,0);m.position.set(c.x,(c.y||0)+.15,c.z);fx2(m,1.1,(o,k)=>{o.scale.setScalar(2+k*68);o.material.opacity=.35*(1-k);});}
function droneEv(c,a){ABIL.drnev(c,a,false);if(M.net)netEmit('ab',{c:c.id,k:'drnev',a});}
function hurtDrone(dr,dmg,src){
  const ow=entById(dr.cid);if(dr.dead)return;
  if(!ow||!owned(ow)){if(src&&owned(src))netEmit('ab',{c:src.id,k:'drnhit',a:{id:dr.id,d:Math.round(dmg)}});if(src===M.me){hitMarker(false);}return;}
  dr.hp-=dmg;if(src===M.me)hitMarker(false);
  if(dr.hp<=0)droneEv(ow,{id:dr.id,e:'die'});
}
function droneTarget(dr,q){let best=null,bd=46;
  for(const t of M.ents){if(!t.alive||t.team===dr.team||M.now<t.invisT||M.now<t.spawnProtT)continue;const d=Math.hypot(t.x-q.x,t.z-q.z);if(d<bd&&!segBlocked(q.x,q.y,q.z,t.x,t.y+1.2,t.z,true)){bd=d;best=t;}}
  return best;}
function endDroneCtl(e){if(e.adrone){e.adrone.release=true;e.adrone=null;}const dr=e.drone;e.drone=null;if(dr){dr.release=true;}if(e._bodyYaw!=null){e.yaw=e._bodyYaw;e._bodyYaw=null;}e.pitch=0;if(e===M.me){toast('드론 조종 끝 · 마킹된 적에게 미사일 발사');refreshMyVM&&refreshMyVM();}}
function droneShootManual(e,dr){
  if(dr.ammo<=0||dr.cd>0)return;dr.cd=.4;const q=dronePos(dr);const d=dirFrom(e.yaw,e.pitch);const sp=.03;
  let dx=d.x+R2(-sp,sp),dy=d.y+R2(-sp,sp)*.7,dz=d.z+R2(-sp,sp);const L=Math.hypot(dx,dy,dz);dx/=L;dy/=L;dz/=L;
  const wallT=rayWorld(q.x,q.y,q.z,dx,dy,dz,70);let best=null;
  for(const t of M.ents){if(!t.alive||t.team===dr.team)continue;const h=rayHitEnt(q.x,q.y,q.z,dx,dy,dz,t,wallT);if(h&&(!best||h.t<best.t))best={t:h.t,ent:t};}
  const tt=best?best.t:Math.min(wallT,70);
  droneEv(e,{id:dr.id,e:'shot',tg:best?best.ent.id:'',p:[r2(q.x+dx*tt),r2(q.y+dy*tt),r2(q.z+dz*tt)]});
  if(best)hitMarker(false);
}
function droneControl(e,dt){
  const dr=e.drone;if(!dr||dr.dead){e.drone=null;return;}
  e.vx*=.8;e.vz*=.8;moveEnt(e,0,0,0,dt,false);
  let ix=0,iz=0;if(!shopOpen){if(keys.KeyW)iz-=1;if(keys.KeyS)iz+=1;if(keys.KeyA)ix-=1;if(keys.KeyD)ix+=1;ix+=joy.x;iz+=joy.y;}
  const il=Math.hypot(ix,iz);if(il>1){ix/=il;iz/=il;}
  const up=(keys.Space||inp.touchJump?1:0)-((keys.KeyC&&!(M.me&&AG(M.me.agent).abil.C))||keys.ControlLeft||inp.touchCrouch?1:0);
  const sp=9,fx=-Math.sin(e.yaw),fz=-Math.cos(e.yaw),rx=Math.cos(e.yaw),rz=-Math.sin(e.yaw);
  const nx=dr.x+(rx*ix-fx*iz)*sp*dt,nz=dr.z+(rz*ix-fz*iz)*sp*dt,ny=clamp(dr.y+up*5*dt,.8,14);
  if(inBounds(nx,dr.z)&&!collides(nx,dr.z,ny-.3,.3))dr.x=nx;if(inBounds(dr.x,nz)&&!collides(dr.x,nz,ny-.3,.3))dr.z=nz;if(!collides(dr.x,dr.z,ny-.3,.3))dr.y=ny;
  dr.cd-=dt;
  const trig=(inp.mouse||keys.Enter||keys.NumpadEnter||keys.Slash||keys.KeyF||inp.touchFire)&&!shopOpen&&!M.paused;
  if(trig)droneShootManual(e,dr);
}
// autopilot: fly toward the nearest enemy you can find (or scout ahead of the owner), hold height, shoot marks when in sight
function droneAutoFly(dr,ow,dt){
  let tx,tz,ty=3.2;const q={x:dr.x,y:dr.y,z:dr.z};const t=droneTarget(dr,q);
  // hunt the nearest enemy on the whole map (it's a scout drone), otherwise scout ahead of the owner
  let best=null,bd=1e9;for(const e of M.ents){if(!e.alive||e.team===dr.team||e.kind==='dummy'&&!M.mode.range||M.now<e.spawnProtT)continue;const d=Math.hypot(e.x-dr.x,e.z-dr.z);if(d<bd){bd=d;best=e;}}
  if(t){const d=Math.hypot(t.x-dr.x,t.z-dr.z);if(d>14){tx=t.x;tz=t.z;}else{tx=dr.x;tz=dr.z;}}else if(best){tx=best.x;tz=best.z;}else{tx=ow.x-Math.sin(ow.yaw)*9;tz=ow.z-Math.cos(ow.yaw)*9;}
  const dx=tx-dr.x,dz=tz-dr.z,L=Math.hypot(dx,dz);const sp=8*dt;
  if(L>1.5){const ux=dx/L,uz=dz/L;const step=Math.min(sp,L);
    const tryMove=(mx,mz)=>{const nx=dr.x+mx*step,nz=dr.z+mz*step;if(inBounds(nx,nz)&&!collides(nx,nz,dr.y-.3,.3)){dr.x=nx;dr.z=nz;return true;}return false;};
    // straight, then slide along the wall (prefer the side we slid last time), then climb over it
    const sd=dr.side||1;
    if(tryMove(ux,uz))dr.stuck=0;
    else if(tryMove(ux*.5-uz*sd*.87,uz*.5+ux*sd*.87)||tryMove(-uz*sd,ux*sd)){dr.stuck=(dr.stuck||0)+dt;}
    else if(tryMove(ux*.5+uz*sd*.87,uz*.5-ux*sd*.87)||tryMove(uz*sd,-ux*sd)){dr.side=-sd;dr.stuck=(dr.stuck||0)+dt;}
    else{dr.stuck=(dr.stuck||0)+dt;}
    if(dr.stuck>.35)ty=Math.min(11,dr.y+2.5);if(dr.stuck>2.5){dr.side=-sd;dr.stuck=0;}}
  const ny=dr.y+(ty-dr.y)*Math.min(1,dt*(ty>dr.y?3:1.5));if(!collides(dr.x,dr.z,ny-.3,.3))dr.y=clamp(ny,.8,12);}
function updateDrones(dt){
  for(let i=M.drones.length-1;i>=0;i--){const dr=M.drones[i];dr.t+=dt;if(dr.dead){M.drones.splice(i,1);continue;}
    if(dr.rez){rezTick(dr,dt);continue;}
    const ow=entById(dr.cid);if(!ow||!owned(ow))continue;
    const q=dronePos(dr);
    if(dr.turret){dr.cd-=dt;if(dr.t>dr.life){droneEv(ow,{id:dr.id,e:'die'});continue;}
      if(dr.cd<=0){const t=droneTarget(dr,q);if(t&&Math.hypot(t.x-q.x,t.z-q.z)<28){dr.cd=.32;let dx=t.x-q.x,dy=t.y+1.1-q.y,dz=t.z-q.z;const L=Math.hypot(dx,dy,dz);dx/=L;dy/=L;dz/=L;const sp=.04;dx+=R2(-sp,sp);dy+=R2(-sp,sp);dz+=R2(-sp,sp);const L2=Math.hypot(dx,dy,dz);dx/=L2;dy/=L2;dz/=L2;
        const wallT=rayWorld(q.x,q.y,q.z,dx,dy,dz,30);const h=rayHitEnt(q.x,q.y,q.z,dx,dy,dz,t,wallT);const tt=h?h.t:Math.min(wallT,30);dr.aimYaw=Math.atan2(-dx,-dz);
        droneEv(ow,{id:dr.id,e:'tshot',p:[r2(q.x+dx*tt),r2(q.y+dy*tt),r2(q.z+dz*tt)],h:h?1:0});if(h)applyHit(ow,t,h.part==='head'?28:14,h.part,null,'자동 포탑');}else dr.cd=.2;}continue;}
    if(dr.state==='mark'){dr.cd-=dt;
      if(dr.ammo<=0||dr.t>(dr.auto?16:12)||dr.release){dr.state='fire';dr.cd=.4;dr.n=0;if(ow.drone===dr)endDroneCtl(ow);if(ow.adrone===dr)ow.adrone=null;}
      else if(dr.ctl&&!dr.auto){}
      else if(dr.auto&&dr.cd>0){droneAutoFly(dr,ow,dt);}
      else if(dr.auto){droneAutoFly(dr,ow,dt);const t=droneTarget(dr,q);if(t){dr.cd=.75;let dx=t.x-q.x,dy=t.y+1.15-q.y,dz=t.z-q.z;const L=Math.hypot(dx,dy,dz);dx/=L;dy/=L;dz/=L;const wallT=rayWorld(q.x,q.y,q.z,dx,dy,dz,60);const h=rayHitEnt(q.x,q.y,q.z,dx,dy,dz,t,wallT);const tt=h?h.t:Math.min(wallT,60);droneEv(ow,{id:dr.id,e:'shot',tg:h?t.id:'',p:[r2(q.x+dx*tt),r2(q.y+dy*tt),r2(q.z+dz*tt)]});}else dr.cd=.25;}
      else if(dr.cd<=0){const t=droneTarget(dr,q);
        if(t){dr.cd=.75;let dx=t.x-q.x,dy=t.y+1.15-q.y,dz=t.z-q.z;const L=Math.hypot(dx,dy,dz);dx/=L;dy/=L;dz/=L;
          const sp=.075;dx+=R2(-sp,sp);dy+=R2(-sp,sp)*.7;dz+=R2(-sp,sp);const L2=Math.hypot(dx,dy,dz);dx/=L2;dy/=L2;dz/=L2;
          const wallT=rayWorld(q.x,q.y,q.z,dx,dy,dz,60);const h=rayHitEnt(q.x,q.y,q.z,dx,dy,dz,t,wallT);const tt=h?h.t:Math.min(wallT,60);
          droneEv(ow,{id:dr.id,e:'shot',tg:h?t.id:'',p:[r2(q.x+dx*tt),r2(q.y+dy*tt),r2(q.z+dz*tt)]});}
        else dr.cd=.25;}}
    else if(dr.state==='fire'){dr.cd-=dt;
      if(dr.cd<=0){const tg=dr.marks.shift();
        if(tg){const t=entById(tg);if(t&&t.alive){droneEv(ow,{id:dr.id,e:'mis',tg,n:dr.n++});}dr.cd=.3;}
        else{droneEv(ow,{id:dr.id,e:'done'});}}}
  }
  for(let i=M.missiles.length-1;i>=0;i--){const m=M.missiles[i];m.t+=dt;const t=entById(m.tg);
    if(t&&t.alive&&m.t>.25){const tx=t.x-m.x,ty=t.y+1-m.y,tz=t.z-m.z,L=Math.hypot(tx,ty,tz)||1;const sp=17,k=Math.min(1,dt*(m.t<.6?3:6));
      m.vx+=(tx/L*sp-m.vx)*k;m.vy+=(ty/L*sp-m.vy)*k;m.vz+=(tz/L*sp-m.vz)*k;}
    else if(m.t<=.25){m.vy+=(8-m.vy)*dt*4;}
    const nx=m.x+m.vx*dt,ny=m.y+m.vy*dt,nz=m.z+m.vz*dt;const blocked=m.t>.3&&segBlocked(m.x,m.y,m.z,nx,ny,nz,false);m.x=nx;m.y=ny;m.z=nz;
    if(!AFX('mistrail',m,dt)&&Math.random()<.7)particle(PG.box,Math.random()<.5?0xffa040:0x666666,R2(.04,.08),{x:m.x,y:m.y,z:m.z},[R2(-.3,.3),R2(0,.5),R2(-.3,.3)],{g:-.5,life:.5});
    const near=t&&t.alive&&Math.hypot(t.x-m.x,t.y+1-m.y,t.z-m.z)<1.1;
    if(near||blocked||m.y<-.5||m.t>6){M.missiles.splice(i,1);
      if(!AFX('misboom',m)){burst({x:m.x,y:m.y,z:m.z},0xff7a2a,3.2,.45);ring(m.x,Math.max(.1,m.y-1),m.z,0xffa040,3,.5);
      const s=spatial(listener(),m.x,m.z,70);sShot(1.3*s.vol+.05,.35,2.4,s.pan);}
      const ow=entById(m.cid);if(ow&&owned(ow)){for(const e of M.ents){if(!e.alive||e.team===m.team)continue;const d=Math.hypot(e.x-m.x,e.y+1-m.y,e.z-m.z);if(d<3.2)applyHit(ow,e,95*(1-d/3.2*.6),'body',null,'AI 유도탄');}}}
  }
}
/* ---------- sprays: a decal on the wall in front of you (T) ---------- */
const SPRAYS={champions:{img:'spray_champions.png',w:1.5,h:.98},halloween:{img:'spray_halloween.png',w:1.25,h:1.25}};
function mySpray(){if(!acc||!acc.skins)return null;const hw=acc.skins.includes('halloween'),ch=acc.skins.includes('champions');const cur=M&&M.me?M.me.skin:null;if(cur==='halloween'&&hw)return 'halloween';if(cur==='champions'&&ch)return 'champions';return ch?'champions':hw?'halloween':null;}
function surfaceNormal(x,y,z){
  if(y<.06)return [0,1,0];let best=null,bd=.08;
  for(const b of BOXES){if(x<b.x0-.05||x>b.x1+.05||z<b.z0-.05||z>b.z1+.05||y>(b.y1||3)+.05)continue;
    const c=[[Math.abs(x-b.x0),[-1,0,0]],[Math.abs(x-b.x1),[1,0,0]],[Math.abs(z-b.z0),[0,0,-1]],[Math.abs(z-b.z1),[0,0,1]],[Math.abs(y-(b.y1||3)),[0,1,0]]];
    for(const [d,n] of c)if(d<bd){bd=d;best=n;}}
  if(!best){if(Math.abs(x)>MW-1.2)return [-Math.sign(x),0,0];if(Math.abs(z)>MDp-1.2)return [0,0,-Math.sign(z)];}
  return best;}
function doSpray(e){
  if(!M||!e.alive||M.phase==='end')return;const id=mySpray();if(!id){toast('스프레이가 없어요');return;}
  if(M.now<(e.sprayT||-99)){toast('스프레이는 '+Math.ceil(e.sprayT-M.now)+'초 뒤에 다시 쓸 수 있어요');return;}
  const d=dirFrom(e.yaw,e.pitch),oy=(e===M.me?e.camY:e.y)+e.eye;const t=rayWorld(e.x,oy,e.z,d.x,d.y,d.z,9);
  if(t>=9){toast('벽이나 바닥 가까이에서 뿌려 주세요');return;}
  const p=[e.x+d.x*t,oy+d.y*t,e.z+d.z*t];const n=surfaceNormal(p[0],p[1],p[2])||[-d.x,0,-d.z];
  const a={id,p:p.map(r2),n,yaw:r2(e.yaw)};e.sprayT=M.now+(M.mode.tdm||M.mode.range?8:30);
  placeSpray(e.id,a);if(M.net)netEmit('ab',{c:e.id,k:'spray',a});
  const s={vol:1,pan:0};const src=AC&&AC.createBufferSource?1:0;if(src){whoosh(5200,3800,.25);}
}
const sprayTex={};
function placeSpray(owner,a){
  if(typeof scene==='undefined'||!SPRAYS[a.id])return;const S0=SPRAYS[a.id];
  if(!sprayTex[a.id]){sprayTex[a.id]=new THREE.TextureLoader().load(ASSET_BASE+S0.img);sprayTex[a.id].encoding=THREE.sRGBEncoding;sprayTex[a.id]._shared=true;}
  const old=M.sprays[owner];if(old)disposeObj(old);
  const g=new THREE.PlaneGeometry(S0.w,S0.h);const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:sprayTex[a.id],transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,opacity:.95}));
  const n=new THREE.Vector3(a.n[0],a.n[1],a.n[2]).normalize();m.position.set(a.p[0],a.p[1],a.p[2]).addScaledVector(n,.015);
  if(Math.abs(n.y)>.9){m.rotation.set(-Math.PI/2,0,0);m.rotation.z=-a.yaw;if(n.y<0)m.rotation.x=Math.PI/2;}else m.lookAt(m.position.clone().add(n));
  m.renderOrder=2;scene.add(m);M.sprays[owner]=m;
  for(let i=0;i<14;i++)particle(PG.box,i%2?0xffd36a:0xffffff,.02,{x:a.p[0]+n.x*.1,y:a.p[1],z:a.p[2]+n.z*.1},[n.x*1.5+rand(-.5,.5),rand(-.3,.6),n.z*1.5+rand(-.5,.5)],{g:2,life:.4});
}
function clearSprays(){for(const k in M.sprays){disposeObj(M.sprays[k]);}M.sprays={};}
function updateAbilities(dt){
  updateBinds(dt);
  for(let i=M.projs.length-1;i>=0;i--){const p=M.projs[i];p.t+=dt;if(p.t>=p.dur){M.projs.splice(i,1);p.onLand(p.p);}}
  for(const e of M.ents)e.zSlow=1;
  for(let i=M.zones.length-1;i>=0;i--){const z=M.zones[i];z.t+=dt;
    if(z.kind==='trap'){for(const e of M.ents){if(e.alive&&e.team!==z.team&&Math.hypot(e.x-z.x,e.z-z.z)<z.r){if(owned(e)){e.stunT=M.now+3;e.flashReq=true;if(e===M.me){setHurt(.3);toast('덫에 걸렸어요');}}e.revealT=M.now+4;if(M.isHost)aiReveal(z.team,e);if(!AFX('trap',z,e)){tone(1500,.15,.08,'square',500);ring(z.x,.1,z.z,0x4fd1c5,3,.5);}z.t=z.life;break;}}}
    else if(z.kind==='heal'){for(const e of M.ents){if(e.alive&&e.team===z.team&&owned(e)&&Math.hypot(e.x-z.x,e.z-z.z)<z.r)e.hp=Math.min(MHP(e),e.hp+z.dps*dt);}}
    else for(const e of M.ents){if(!e.alive||e.team===z.team||Math.hypot(e.x-z.x,e.z-z.z)>=z.r)continue;e.zSlow=Math.min(e.zSlow,z.slow);
      if(z.pull&&owned(e)){const dx=z.x-e.x,dz=z.z-e.z,d=Math.hypot(dx,dz)||1;const k=Math.min(d,z.pull*dt);const nx=e.x+dx/d*k,nz=e.z+dz/d*k;if(!collides(nx,nz,e.y,.38)){e.x=nx;e.z=nz;}}
      if(z.dps&&owned(e))damageEnt(e,z.dps*dt,'body',z.cid,null,z.kind==='fire'?'불길':z.kind==='zap'?'방전':z.kind==='grav'?'중력장':z.kind==='frost'?'질소 냉기':'둔화 장판',true);}
    if(z.t>=z.life)M.zones.splice(i,1);}
  for(let i=M.walls.length-1;i>=0;i--){const w=M.walls[i];w.t+=dt;if(w.t>=w.life){const j=BOXES.indexOf(w.box);if(j>=0)BOXES.splice(j,1);M.walls.splice(i,1);}}
  for(let i=smokes.length-1;i>=0;i--){const s=smokes[i];s.t+=dt;if(s.t>=.45)s.r=s.R*Math.min(1,(s.t-.45)/.6);if(s.t>=s.life)smokes.splice(i,1);}
  updateDrones(dt);dropsTick(dt);
  for(let i=M.beams.length-1;i>=0;i--){const b=M.beams[i];b.t+=dt;if(b.t>=0){for(const e of M.ents){if(!e.alive||e.team===b.team||!owned(e))continue;if(Math.hypot(e.x-b.x,e.z-b.z)<b.r)damageEnt(e,b.hit?70*dt:90,'body',b.cid,null,'초월',!!b.hit);}
    if(!b.hit){b.hit=1;if(!AFX('beam',b)){burst({x:b.x,y:b.y+1,z:b.z},0xffffff,6,.4);const s=spatial(listener(),b.x,b.z,120);sShot(1.6*s.vol+.1,.3,3,s.pan);}}}if(b.t>=b.life)M.beams.splice(i,1);}
  for(let i=M.sensors.length-1;i>=0;i--){const s=M.sensors[i];s.t+=dt;if(s.t>=s.next){s.next+=1;if(!AFX('sensor',s))ring(s.x,Math.max(.1,s.y),s.z,0x4fd1c5,14,.7);revealNear(s.c,s.x,s.z,14,1.2);}if(s.t>=s.life)M.sensors.splice(i,1);}
  for(const e of M.ents){
    if(e.huntQ&&e.huntQ.length&&M.now>=e.huntQ[0]){e.huntQ.shift();revealNear(e,e.x,e.z,200,2.2);if(!AFX('hunt',e)){ring(e.x,.1,e.z,0xc9a2ff,70);tone(700,.2,.08,'sine',350);}}
    if(M.now<e.radarT&&Math.floor(M.now*2)!==Math.floor((M.now-dt)*2))revealNear(e,e.x,e.z,200,.7);
    if(e.tw==='slinger'&&e.alive&&owned(e)){e.hp=Math.min(MHP(e),e.hp+12*dt);e.shQT=(e.shQT||0)+dt;if(e.shQT>=7){e.shQT=0;if((e.shQ||0)<2)e.shQ=(e.shQ||0)+1;}}
    if(e.healT>0&&e.alive&&owned(e)){const k=Math.min(dt,e.healT);e.healT-=dt;e.hp=Math.min(MHP(e),e.hp+20*k);}
    if(e.soulHealT>0&&e.alive&&owned(e)){const k=Math.min(dt,e.soulHealT);e.soulHealT-=dt;e.hp=Math.min(MHP(e),e.hp+50*k);}
  }
}

/* ---------- weapons for any owned ent ---------- */
function weaponTimers(e,dt){
  const w=W(curWidOf(e)),st=e.ammo[w.id];
  e.bloom=Math.max(0,e.bloom-dt*w.recover);
  if(e.heat>0)e.heat=Math.max(0,e.heat-dt*(M.now<(e.overheatT||-99)?.45:.38));
  if(owned(e)&&e.agent==='trail'&&e.alive){e._ht=(e._ht||0)-dt;if(e._ht<=0){e._ht=.1;const am={};for(const k in e.ammo)am[k]=[e.ammo[k].mag,e.ammo[k].res];(e.hist=e.hist||[]).push({t:M.now,x:e.x,y:e.y,z:e.z,hp:e.hp,ar:e.armor,am,ch:Object.assign({},e.ch),heat:e.heat||0});while(e.hist.length&&M.now-e.hist[0].t>6.6)e.hist.shift();}}
  if(e.tw&&owned(e)&&(M.now>e.twT||(e.tw==='kunaix'&&e.ammo.kunaix&&e.ammo.kunaix.mag<=0&&M.now>=e.nextShot-.15)||(W(e.tw).proj&&e.ammo[e.tw]&&e.ammo[e.tw].mag<=0&&M.now>=e.nextShot))){endTempWeapon(e);}
  if(e.tw==='slinger'&&e.alive&&e!==M.me&&Math.random()<dt*18)particle(PG.box,Math.random()<.5?0x14081e:0x6a2aff,R2(.04,.08),{x:e.x+R2(-.4,.4),y:e.y+R2(.8,1.6),z:e.z+R2(-.4,.4)},[0,R2(.3,1),0],{g:0,life:.7});
  if(e.swingT>0)e.swingT-=dt;if(e.inspectT>0)e.inspectT-=dt;if(e.swapT>0)e.swapT-=dt;
  if(e.fireAnim>0)e.fireAnim=Math.max(0,e.fireAnim-dt*10);if(e.hitT>0)e.hitT-=dt;if(e.throwT>0)e.throwT=Math.max(0,e.throwT-dt*3);
  if(e.reloadT>0){e.reloadT-=dt;if(e.reloadT<=0&&st){const take=Math.min(w.mag-st.mag,st.res);st.mag+=take;st.res-=take;e._rlSrc=null;if(e===M.me&&!SFX.buf.rl_rifle)tone(520,.05,.06,'square');}}
}
function canFire(e){if(M.now<(e.boundT||-99))return false;if(M.now<(e.dimT||-99))return false;if(M.now<(e.overheatT||-99)&&W(curWidOf(e)).heat)return false;return e.alive&&e.planting===0&&e.defusing===0&&e.reloadT<=0&&e.swapT<=0&&M.now>=e.nextShot&&M.phase!=='buy'&&M.phase!=='end';}
// right-click on the PIKE: one round, three pellets in a tight spread (close-range alt fire)
function altFire(e){const w=W(curWidOf(e)),st=e.ammo[w.id];if(!w.alt||!canFire(e)||!st)return;e.inspectT=0;
  if(st.mag<=0){startReload(e);return;}fireWeapon(e,e.yaw,e.pitch,true);e.nextShot=M.now+1/w.alt.rate;}
function triggerPull(e,held,first,yaw,pitch){
  const w=W(curWidOf(e)),st=e.ammo[w.id];
  if(!canFire(e))return;
  const slow=M.now<e.slowT?.55:1;
  e.inspectT=0;
  if(e.rail>0){if(first){railShot(e,yaw,pitch);e.nextShot=M.now+.6;}return;}
  if(e.blades>0){if(first||e.ai){bladeShot(e,yaw,pitch);e.nextShot=M.now+.33;}return;}
  if(w.id==='kunaix'){if((first||e.ai)&&st&&st.mag>0){kunaiThrow(e,yaw,pitch);e.nextShot=M.now+1/w.rate;}return;}
  if(w.proj){if((first||e.ai)&&st&&st.mag>0){pumpkinShot(e,yaw,pitch);e.nextShot=M.now+1/w.rate;}return;}
  if(w.melee){if(e.swingT<=0){melee(e,false);e.nextShot=M.now+1/w.rate;}return;}
  if(st.mag<=0){if(first){startReload(e);if(st.res<=0&&e===M.me)tone(1200,.03,.05,'square');}return;}
  // spin-up guns (VIPER): the rate climbs while the trigger stays down, and drops back after a short pause
  let rr=w.rate;if(w.ramp){if(M.now-(e._rampLast||-9)>.3||e._rampW!==w.id){e._rampT0=M.now;e._rampW=w.id;}e._rampLast=M.now;const k=Math.min(1,(M.now-e._rampT0)/w.ramp[1]);rr=w.rate+(w.ramp[0]-w.rate)*k*k*(3-2*k);}
  if(w.auto||first){fireWeapon(e,yaw,pitch);e.nextShot=M.now+1/(rr*(M.now<e.overT?1.15:1)*(M.now<(e.rageT||-99)?1.2:1)*slow);}
}
function startReload(e){const w=W(curWidOf(e));if(w.melee)return;const st=e.ammo[w.id];if(!st||e.reloadT>0||st.mag>=w.mag||st.res<=0)return;e.reloadT=w.reload*(e.tw==='slinger'?.5:1)*(M.now<(e.rageT||-99)?.6:1);e.scoped=false;if(SFX.buf.rl_rifle)reloadSound(e,w,e.reloadT);else if(e===M.me)tone(300,.05,.06,'square');}
function swapTo(e,slot){
  if(!e.alive)return;
  if(slot==='toggle'){const order=['p','s','k'].filter(s=>s!=='p'||e.prim);slot=order[(order.indexOf(e.slot)+1)%order.length];}
  if(e.tw){if(e===M.me)toast(W(e.tw).kr+' 사용 중');return;}
  if(slot==='p'&&!e.prim)return;if(slot===e.slot)return;
  e.slot=slot;e.swapT=M.now<(e.rageT||-99)?.15:.35;e.reloadT=0;e.planting=0;e.scoped=false;e.inspectT=0;
  if(e===M.me){e.skin=skinFor(curWidOf(e));refreshMyVM();} // taking a weapon out is silent
}
function giveTemp(e,wid,dur){e.tw=wid;e.twT=M.now+dur;giveAmmo(e,wid);e.reloadT=0;e.swapT=.3;e.scoped=false;e.inspectT=0;if(e===M.me)refreshMyVM();}
function endTempWeapon(e){if(!e.tw)return;e.tw=null;e.swapT=.3;if(e===M.me)refreshMyVM();}
function pumpkinShot(e,yaw,pitch){
  const st=e.ammo.pumpkin;if(!st||st.mag<=0)return;st.mag--;e.shotN++;e.fireAnim=1;e.kick=Math.min(1,(e.kick||0)+.6);
  const d=dirFrom(yaw,pitch);const ox=e.x,oy=(e===M.me?e.camY:e.y)+e.eye,oz=e.z;const t=Math.min(rayWorld(ox,oy,oz,d.x,d.y,d.z,42)-.3,42);
  let p={x:ox+d.x*t,y:oy+d.y*t,z:oz+d.z*t};
  // "guided": lock onto the closest enemy near where you aimed
  let best=null,bd=2.2;for(const f of M.ents){if(!f.alive||f.team===e.team)continue;const fx=f.x-ox,fy=f.y+1-oy,fz=f.z-oz;const along=fx*d.x+fy*d.y+fz*d.z;if(along<1||along>t+3)continue;const perp=Math.hypot(fx-d.x*along,fy-d.y*along,fz-d.z*along);const lim=bd*(1+along/40);if(perp<lim&&!segBlocked(ox,oy,oz,f.x,f.y+1,f.z,false)){bd=perp/(1+along/40);best=f;}}
  if(best)p={x:best.x+(best.vx||0)*.25,y:best.y+.3,z:best.z+(best.vz||0)*.25};
  const a={o:[r2(ox+d.x*.6),r2(oy-.15),r2(oz+d.z*.6)],p:[r2(p.x),r2(p.y),r2(p.z)]};
  ABIL.pmk(e,a);if(M.net)netEmit('ab',{c:e.id,k:'pmk',a});
  if(e===M.me){tone(160,.12,.1,'square',90);}
}
function pumpkinBoom(c,q){
  if(!AFX('pumpkin',q,c)){burst({x:q.x,y:q.y+.4,z:q.z},0xff7a1a,4.2,.45);burst({x:q.x,y:q.y+.5,z:q.z},0xffd060,2.2,.3);ring(q.x,Math.max(.1,q.y),q.z,0xff9a2a,4.5,.5);
  for(let i=0;i<34;i++)particle(i%3?PG.box:PG.oct,i%4===0?0x2a6a18:i%2?0xff7a1a:0xffb040,R2(.04,.1),{x:q.x,y:q.y+.4,z:q.z},[R2(-6,6),R2(2,7),R2(-6,6)],{g:9,life:R2(.6,1.3)});
  const s=spatial(listener(),q.x,q.z,60);sShot(1.3*s.vol+.08,.35,2.4,s.pan);tone(70,.35,.12*s.vol,'sawtooth',40,s.pan);}
  forOwnedEnemies(c,e=>{const d=Math.hypot(e.x-q.x,e.z-q.z);if(d<4.2&&Math.abs(e.y-q.y)<3&&!segBlocked(q.x,q.y+.5,q.z,e.x,e.y+1,e.z,false))damageEnt(e,Math.round(40+95*(1-d/4.2)),'body',c.id,null,'호박 유도탄');});
}
function updateBinds(dt){
  for(let i=M.binds.length-1;i>=0;i--){const b=M.binds[i];b.t+=dt;const t=entById(b.tg);
    if(!t||!t.alive){if(t)t.boundT=-99;M.binds.splice(i,1);continue;}
    t.boundT=Math.max(t.boundT,M.now+.15);
    const mates=M.ents.filter(x=>x!==t&&x.alive&&x.team===t.team&&x.kind!=='dummy');
    const near=mates.filter(x=>Math.hypot(x.x-t.x,x.z-t.z)<2.6);b.need=mates.length;b.have=near.length;
    if(owned(t)){
      if(mates.length>0&&near.length===mates.length){const c=entById(b.cid)||t;ABIL.webev(c,{tg:t.id,f:1});if(M.net)netEmit('ab',{c:c.id,k:'webev',a:{tg:t.id,f:1}});continue;}
      if(b.t>=b.life){M.binds.splice(i,1);t.boundT=-99;damageEnt(t,9999,'body',b.cid,null,'거미줄 장막');continue;}}
    else if(b.t>=b.life+1.5){M.binds.splice(i,1);t.boundT=-99;}
  }
  // webs pick one random enemy standing in them (decided by the caster's client)
  for(const z of M.zones){if(z.kind!=='web'||!z.armed)continue;const c=entById(z.cid);if(!c||!owned(c))continue;
    const pool=M.ents.filter(e=>e.alive&&e.team!==z.team&&Math.hypot(e.x-z.x,e.z-z.z)<z.r&&!M.binds.some(b=>b.tg===e.id));
    if(pool.length){const t=pool[Math.floor(Math.random()*pool.length)];z.armed=0;const a={tg:t.id,x:r2(z.x),z:r2(z.z)};ABIL.webev(c,a);if(M.net)netEmit('ab',{c:c.id,k:'webev',a});}}
}
function doPing(e){if(!M||!e.alive||M.mode.range&&false)return;if(M.now<(e._pingT||-9))return;e._pingT=M.now+.5;
  const d=dirFrom(e.yaw,e.pitch),R=castRay(e,d,120);const t=R.hit?R.hit.t:Math.min(R.wallT,120);const p={x:R.o.x+d.x*t,y:R.o.y+d.y*t,z:R.o.z+d.z*t};
  const a={p:[r2(p.x),r2(Math.max(0,p.y-.2)),r2(p.z)],k:R.hit?'enemy':'go'};if(R.hit){a.p=[r2(R.hit.ent.x),r2(R.hit.ent.y),r2(R.hit.ent.z)];}
  ABIL.ping(e,a);if(M.net)netEmit('ab',{c:e.id,k:'ping',a});}
function doWreq(e,wid){if(!M||M.phase!=='buy'){toast('구매 시간에만 요청할 수 있어요');return;}if(M.now<(e._wrqT||-9)){toast('잠시 뒤 다시 요청해 주세요');return;}e._wrqT=M.now+3;const a={w:wid};ABIL.wreq(e,a);if(M.net)netEmit('ab',{c:e.id,k:'wreq',a});}
function droneToAuto(e){const dr=e.drone;if(!dr)return;const a={id:dr.id,e:'auto'};ABIL.drnev(e,a,false);if(M.net)netEmit('ab',{c:e.id,k:'drnev',a});}
function refreshMyVM(){const e=M.me;e.skin=skinFor(curWidOf(e));refreshVM(curWidOf(e),e.skin,e.agent);}

/* ---------- shop (local player) ---------- */
let shopOpen=false;
const G_shop=()=>shopOpen;
function canShop(){return M&&(M.phase==='buy'||M.mode.range)&&M.me.alive&&!M.mode.tdm;}
function buyItem(id){
  const e=M.me;if(!canShop())return;
  const w=WEAPONS.find(x=>x.id===id);
  if(w){const key=w.slot==='p'?'prim':'sec';
    e.bought=e.bought||{};
    if(e[key]===w.id){if(e.bought[w.id]){e.credits+=w.price;delete e.bought[w.id];e[key]=w.slot==='p'?null:secOf(e);if(e[key])giveAmmo(e,e[key]);e.slot=e.prim?'p':'s';tone(400,.06,.08,'square');}}
    else if(e.credits>=w.price){const prev=e[key];if(prev&&e.bought[prev]){e.credits+=W(prev).price;delete e.bought[prev];}
      e.credits-=w.price;e[key]=w.id;e.bought[w.id]=true;giveAmmo(e,w.id);e.slot=w.slot;coinSfx();}
    else tone(150,.1,.08,'square');
  }else{const a=ARMORS.find(x=>x.id===id);if(!a)return;e.bought=e.bought||{};
    if(e.armorBought===a.id){e.credits+=a.price;e.armor=e.armorPrev||0;e.armorBought=null;tone(400,.06,.08,'square');}
    else if(e.armor<a.v){let cr=e.credits;if(e.armorBought)cr+=ARMORS.find(x=>x.id===e.armorBought).price;
      if(cr>=a.price){if(!e.armorBought)e.armorPrev=e.armor;e.credits=cr-a.price;e.armor=a.v;e.armorBought=a.id;coinSfx();}else tone(150,.1,.08,'square');}}
  if(M.mode.range)e.credits=99999;
  refreshMyVM();refreshShop();
}

/* ---------- local player control ---------- */
const PREVENT=new Set(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','Slash','Enter','Tab']);
function zcfg(wid){const w=W(wid);const s=S();s.zcfg=s.zcfg||{};const c=s.zcfg[wid]||(s.zcfg[wid]={});
  if(c.mag==null)c.mag=+(s.fov/(w.zfov||28)).toFixed(2);if((wid==='kestrel'||wid==='coil')&&!c._sv){c.sens=null;c._sv=1;} // one-time reset of the too-fast default these two got at launch
  if(c.sens==null){ // a gun with no setting of its own takes the player's tuned sniper feel (LONGBOW), matched for its zoom, so a new scope never feels faster
    const lb=s.zcfg.longbow,lbw=W('longbow');
    if(wid!=='longbow'&&lb&&lb.sens!=null&&w.type==='sniper'){const myMag=c.mag||1,lbMag=lb.mag||+(s.fov/(lbw.zfov||26));c.sens=+Math.max(.05,lb.sens*Math.min(1,lbMag/myMag)).toFixed(2);}
    else c.sens=+(s.scopeSens*(w.type==='sniper'&&wid!=='longbow'?.8:1)).toFixed(2);}if(!c.mode)c.mode=s.scopeMode;return c;}
function aimMul(){const e=M.me;const w=W(curWidOf(e));return e.scoped?(w.scope?zcfg(w.id).sens:S().adsSens):1;}
function look(dx,dy,base){if(!M||!M.me.alive||M.paused||shopOpen)return;if(M.me.mtr){mtrLook(dx,dy);return;}const s=base*S().sens*aimMul();M.me.yaw-=dx*s;M.me.pitch=clamp(M.me.pitch-dy*s*(S().invY?-1:1),-1.45,1.45);}
let lastAimToggle=0;
function aimPress(down){
  if(!M)return;const e=M.me;if(!e.alive||shopOpen||M.paused)return;
  const w=W(curWidOf(e));
  if(w.melee){if(down&&e.swingT<=0&&M.phase!=='buy'&&M.now>=e.nextShot){melee(e,true);e.nextShot=M.now+.9;}return;}
  if(w.alt){if(down)altFire(e);return;}
  if(!w.scope&&!w.ads)return;
  const mode=w.scope?zcfg(w.id).mode:S().aimMode;
  if(mode==='toggle'){if(down){if(performance.now()-lastAimToggle<140)return;lastAimToggle=performance.now();if(e.reloadT>0&&!e.scoped)return;e.scoped=!e.scoped;tone(e.scoped?700:500,.03,.05,'sine');}}
  else{if(down&&e.reloadT>0)return;if(e.scoped!==down)tone(down?700:500,.03,.05,'sine');e.scoped=down;}
}
function updateMe(dt){
  const e=M.me;
  const ks=S().sens*aimMul();
  const dv=!!S().divot;
  if(!shopOpen&&!M.paused&&e.alive){
    const kL=keys.ArrowLeft||(dv&&keys.KeyJ),kR=keys.ArrowRight||(dv&&keys.KeyL),kU=keys.ArrowUp||(dv&&keys.KeyI),kD=keys.ArrowDown||(dv&&keys.KeyK);
    // divot mode: keys start slow (fine aim) and speed up while held
    e._kh=(kL||kR)?Math.min(1,(e._kh||0)+dt*2.2):0;e._kv=(kU||kD)?Math.min(1,(e._kv||0)+dt*2.2):0;
    const ah=dv?(.38+e._kh*e._kh*1.25)*(S().keySens||1):1,av=dv?(.38+e._kv*e._kv*.9)*(S().keySens||1):1;
    const iy=S().invY?-1:1;
    if(kL)e.yaw+=2.3*ks*dt*ah;if(kR)e.yaw-=2.3*ks*dt*ah;
    if(kU)e.pitch+=1.6*ks*dt*av*iy;if(kD)e.pitch-=1.6*ks*dt*av*iy;
    {const rk=M.mode.ranked?.5:1; // ranked: assists are weaker
     if(dv&&S().assist>0)aimAssist(e,dt,S().assist*rk);
     else if(!dv&&touchUI&&(S().mAssist==null?.6:S().mAssist)>0&&!inp.locked)aimAssist(e,dt,(S().mAssist==null?.6:S().mAssist)*rk);}
    if(M.now<(e.shadowLockT||-99)&&e.alive){const a=assistTarget(e,.55);if(a){const st=7.5*dt;e.yaw+=clamp(angDiff(e.yaw,a.yawT),-st,st);e.pitch+=clamp(a.pT-e.pitch,-st*.8,st*.8);}}
  }
  e.pitch=clamp(e.pitch,-1.45,1.45);
  weaponTimers(e,dt);
  if(!e.alive){e.deathT+=dt;if(e.drone)endDroneCtl(e);return;}
  if(e.drone){droneControl(e,dt);return;}
  if(e.mtr){mtrCtl(e,dt);return;}
  const hold=!!((keys.KeyG&&!e._gBlock)||keys.Digit4||inp.touchPlant);
  if(!M.mode.tdm&&(!M.mode.range||M.mode.tut))objectiveTick(e,dt,hold&&!shopOpen);
  const frozen=e.planting>0||e.defusing>0||shopOpen;
  e.crouch=!!((keys.KeyC&&!AG(e.agent).abil.C)||keys.ControlLeft||inp.touchCrouch);
  let ix=0,iz=0;if(!shopOpen){if(keys.KeyW)iz-=1;if(keys.KeyS)iz+=1;if(keys.KeyA)ix-=1;if(keys.KeyD)ix+=1;ix+=joy.x;iz+=joy.y;}
  const il=Math.hypot(ix,iz);if(il>1){ix/=il;iz/=il;}
  e.walking=!!(keys.ShiftLeft||keys.ShiftRight);
  const w=W(curWidOf(e));
  let spd=e.crouch?2.8:e.walking?3.3:6.6;spd*=(M.now<(e.dimT||-99)?1:w.spd)*e.zSlow;if(e.scoped)spd*=.75;if(M.now<e.overT)spd*=1.15;if(M.now<e.ghostT)spd*=1.2;if(e._aspd)spd*=1.5;spd*=soulSpd(e);if(M.now<e.stunT)spd*=.45;if(M.now<e.slowT)spd*=.55;if(e.tw==='slinger')spd*=1.18;if(frozen||M.now<e.boundT)spd=0;
  moveEnt(e,ix,iz,spd,dt,(keys.Space||inp.touchJump)&&!frozen);
  e.camY+=(e.y-e.camY)*Math.min(1,dt*16);if(Math.abs(e.y-e.camY)>1.6)e.camY=e.y;
  const auto=dv&&S().autoFire&&M.phase!=='buy'&&autoFireCheck(e);
  const trig=(inp.mouse||keys.Enter||keys.NumpadEnter||keys.Slash||keys.KeyF||inp.touchFire||auto)&&!shopOpen&&!M.paused;
  if(w.charge){const st=e.ammo[w.id];
    if(trig&&canFire(e)&&st&&st.mag>0&&M.now>=e.nextShot){const was=e._chg||0;e._chg=Math.min(1,was+dt/w.charge);if(was<1&&e._chg>=1)tone(1900,.12,.06,'sine',2400);if(Math.floor(was*8)!==Math.floor(e._chg*8))tone(300+e._chg*900,.06,.035,'sine',420+e._chg*1100);}
    else if((e._chg||0)>.05){e._chgK=e._chg;e._chg=0;triggerPull(e,true,true,e.yaw,e.pitch);e._chgK=null;}else e._chg=0;
    coilHud(e._chg||0);}
  else if(trig)triggerPull(e,true,!e.prevTrig,e.yaw,e.pitch);
  if(!w.charge)coilHud(0);
  e.prevTrig=auto&&!w.auto&&!inp.mouse&&!keys.KeyF&&!keys.Enter?false:trig;
  if(e.alive&&!e.ai)e.skin=skinFor(curWidOf(e));
}
/* ---------- divot mode helpers: aim assist + auto fire for keyboard-only players ---------- */
function assistTarget(e,maxAng){
  let best=null,bd=1e9;const ey=e.y+e.eye;
  for(const t of M.ents){if(t.team===e.team||!t.alive||(t.kind==='dummy'&&!M.mode.range))continue;if(M.now<t.invisT&&Math.hypot(t.x-e.x,t.z-e.z)>2.5)continue;
    const dx=t.x-e.x,dz=t.z-e.z,dist=Math.hypot(dx,dz);if(dist>55||dist<.5)continue;
    const hd=hitDims(t),ty=t.y+hd.bodyTop-.25;const yawT=yawTo(e.x,e.z,t.x,t.z),pT=Math.atan2(ty-ey,dist),pH=Math.atan2(t.y+hd.head-ey,dist);
    const ay=Math.abs(angDiff(e.yaw,yawT)),ap=e.pitch<pT?pT-e.pitch:e.pitch>pH?e.pitch-pH:0;const ang=Math.hypot(ay,ap);
    if(ang>maxAng*(1+2/Math.max(2,dist)))continue;
    if(segBlocked(e.x,ey,e.z,t.x,ty,t.z,true))continue;
    if(ang<bd){bd=ang;best={t,yawT,pT,pH,dist,ang};}}
  return best;
}
function aimAssist(e,dt,k){
  const a=assistTarget(e,.2+k*.12);if(!a)return;
  const rate=(.9+k*2.6)*(e.scoped?.7:1);const fall=clamp(1-a.ang/(.2+k*.12),.25,1);
  // up and down it only brings the aim onto the body: between chest and head the player decides, so a head shot is theirs to take
  const dy=angDiff(e.yaw,a.yawT),dp=e.pitch<a.pT?a.pT-e.pitch:e.pitch>a.pH?a.pH-e.pitch:0;const st=rate*fall*dt;
  e.yaw+=clamp(dy,-st,st);e.pitch+=clamp(dp,-st*.4,st*.8);
}
function autoFireCheck(e){
  const w=W(curWidOf(e));if(w.melee)return false;if(w.scope&&!e.scoped)return false;
  const st=e.ammo[w.id];if(!st||st.mag<=0||e.reloadT>0||e.swapT>0)return false;
  const d=dirFrom(e.yaw,e.pitch),ey=e.y+e.eye;
  for(const t of M.ents){if(t.team===e.team||!t.alive)continue;if(t.kind==='dummy'&&!M.mode.range)continue;
    const dist=Math.hypot(t.x-e.x,t.z-e.z);if(dist>(w.pellets?16:60))continue;
    const hit=rayHitEnt(e.x,ey,e.z,d.x,d.y,d.z,t,dist+2);if(!hit||!hit.part)continue;
    const px=e.x+d.x*hit.t,py=ey+d.y*hit.t,pz=e.z+d.z*hit.t;if(!segBlocked(e.x,ey,e.z,px,py,pz,true))return true;}
  return false;
}
function pickSpec(dir){
  const list=M.ents.filter(x=>x.team===M.me.team&&x.alive&&x!==M.me);
  if(!list.length){M.spec=null;return;}
  M.specIdx=((M.specIdx+dir)%list.length+list.length)%list.length;M.spec=list[M.specIdx];
}
function updateCamera(dt){
  const e=M.me;
  if(e.alive||M.mode.tdm||M.mode.range){
    if(!e.alive){camera.position.set(e.x,e.y+.4,e.z);camera.rotation.set(-.4,e.yaw,0);vm.visible=false;return;}
    if(e.drone){const q=dronePos(e.drone);camera.position.set(q.x,q.y,q.z);camera.rotation.set(e.pitch,e.yaw,0);vm.visible=false;M.thirdPerson=true;return;}
    if(e.mtr){mtrCam(e);vm.visible=false;M.thirdPerson=false;return;}
    const shake=M.now<e.stunT&&S().shake!==false?Math.sin(M.now*25)*.012:0;
    camera.position.set(e.x,e.camY+e.eye,e.z);camera.rotation.set(e.pitch+shake,e.yaw,shake*.5);vm.visible=true;M.thirdPerson=false;return;
  }
  // dead: third-person spectate a living teammate
  vm.visible=false;
  if(!M.spec||!M.spec.alive)pickSpec(0);
  const t=M.spec;
  if(!t){camera.position.set(e.x,e.y+3,e.z+3);camera.lookAt(e.x,e.y,e.z);return;}
  const yaw=t.ryaw!=null?t.ryaw:t.yaw,px=t.rx!=null?t.rx:t.x,py=t.ry!=null?t.ry:t.y,pz=t.rz!=null?t.rz:t.z;
  const hx=px,hy=py+1.7,hz=pz;const bx=Math.sin(yaw),bz=Math.cos(yaw);
  const dist=Math.min(2.8,rayWorld(hx,hy,hz,bx,.18,bz,2.8)-.2);
  camera.position.set(hx+bx*dist,hy+.5,hz+bz*dist);camera.rotation.set(-.12,yaw,0);
}

/* ---------- main update ---------- */
function updateMatch(dt){
  if(!M||M.ended&&M.phase==='end'){return;}
  M.now+=dt;
  tickSouls();tickEyes(dt);
  if(M.isHost)hostRoundLogic(dt);
  else if(M.phase==='buy'||M.phase==='live'||M.phase==='post'||M.mode.tdm)M.timer=Math.max(0,M.timer-dt);
  if(!M.isHost&&M.phase==='planted'&&M.core)M.core.rem=Math.max(0,M.core.rem-dt);
  updateMe(dt);
  for(const e of M.ents){
    if(e===M.me)continue;
    if(e.kind==='bot'){weaponTimers(e,dt);if(e.alive){if(!e.mtr)aiUpdate(e,dt);}else e.deathT+=dt;}
    else if(e.kind==='dummy')updateDummy(e,dt);
    else{weaponTimers(e,dt);netLerp(e,dt);if(!e.alive)e.deathT+=dt;}
  }
  updateAbilities(dt);
  if(M.core&&M.core.s==='carry'){const c=entById(M.core.c);if(c){M.core.x=c.x;M.core.z=c.z;}}
  // respawns
  for(const e of M.ents){if(!owned(e)||e.alive||e.respawnT<0)continue;if(M.now>=e.respawnT){e.respawnT=-1;if(M.mode.tdm)tdmSpawn(e,false);else if(M.mode.range&&e===M.me)rangeSpawnMe();else if(M.mode.range&&e.kind==='bot')rangeSpawnDuel(e);else if(e.kind==='dummy'){e.alive=true;e.hp=150;e.deathT=99;e.dissolve=null;e._first=null;}}}
  if(M.mode.range&&!M.me.alive&&M.me.respawnT<0)M.me.respawnT=M.now+1.5;
  if(M.mode.range&&M.duelBot&&!M.duelBot.alive&&M.duelBot.respawnT<0)M.duelBot.respawnT=M.now+3;
  if(M.specT>0&&M.me.alive)M.specT=0;
}

/* ---------- match end & rewards ---------- */
function endMatchLocal(win){
  if(M.ended)return;M.ended=true;M.phase='end';closeShop();
  const md=M.mode,me=M.me;
  const won=win===me.team,draw=win==null;
  const rounds=Math.max(1,M.round);
  const acs=Math.round((me.st.dmg+me.st.k*50)/rounds);
  const part=M.net&&!md.tdm&&M.joinRound>1?clamp((rounds-M.joinRound+1)/rounds,.2,1):1; // joined in the middle: a share of the reward
  const coinsGot=md.range?0:Math.round((won?300:120)*part)+me.st.k*10;
  const xpGot=md.range?0:Math.round((won?600:250)*part)+me.st.k*40+(md.tdm?0:Math.round((M.score[me.team]||0)*60*part));
  const lvBefore=1+Math.floor(acc.xp/1000);
  acc.coins+=coinsGot;acc.xp+=xpGot;
  let rr=null;
  if(!md.range){
    acc.stats.m++;if(won)acc.stats.w++;acc.stats.k+=me.st.k;acc.stats.d+=me.st.d;acc.stats.a=(acc.stats.a||0)+me.st.a;acc.stats.hs+=me.st.hs;
    for(const wid in M.myKills)acc.wm[wid]=(acc.wm[wid]||0)+M.myKills[wid];
    const agXp=150+me.st.k*15+(won?150:0);acc.am[M.myAgent]=(acc.am[M.myAgent]||0)+agXp;
    if(md.ranked&&part>=.5){const R=acc.rank; // somebody who came in for the last rounds neither wins nor loses points
      if(R.placed<3){R.placed++;R.score=(R.score||0)+(won?1:0)+me.st.k/20;if(R.placed===3){R.r=clamp(Math.round(R.score*2.4)+2,0,12);R.rr=50;R.peak=Math.max(R.peak,R.r);rr={placed:true,r:R.r};}else rr={placing:R.placed};}
      else{const perf=clamp(Math.round((me.st.k-me.st.d)*1.2+(acs-180)/25),-8,8);let delta=won?18+perf:-(17-perf);delta=clamp(delta,-28,32);
        const before=R.r;R.rr+=delta;while(R.rr>=100&&R.r<RANK_MAX){R.rr-=100;R.r++;}while(R.rr<0){if(R.r>0){R.r--;R.rr+=100;}else{R.rr=0;}}if(R.r>=RANK_MAX)R.rr=Math.max(0,R.rr);
        R.peak=Math.max(R.peak,R.r);rr={delta,before,after:R.r};}}
    acc.history.unshift({mode:md.id,map:M.map,agent:M.myAgent,win:won,draw,s:md.tdm?M.tdmKills[me.team]+':'+M.tdmKills[other(me.team)]:M.score[me.team]+':'+M.score[other(me.team)],k:me.st.k,d:me.st.d,a:me.st.a,acs,diff:M.diff,t:Date.now(),rr:rr&&rr.delta!=null?rr.delta:null});
    acc.history=acc.history.slice(0,15);
  }
  save();
  showEnd({won,draw,coinsGot,xpGot,lvUp:1+Math.floor(acc.xp/1000)>lvBefore,lv:1+Math.floor(acc.xp/1000),rr,acs,me,mode:md});
  try{document.exitPointerLock();}catch(e){}
}

/* ---------- training range ---------- */
function updateDummy(e,dt){
  if(!e.alive){e.deathT+=dt;return;}
  if(e.moveAmp&&M.dummyMove&&owned(e)){const nx=e.bx+Math.sin(M.now*1.1+e.bx)*e.moveAmp;e.vx=(nx-e.x)/Math.max(dt,1e-3);e.x=nx;e.aspd=Math.abs(e.vx);}else e.aspd=0;
  e.yaw=yawTo(e.x,e.z,M.me.x,M.me.z);
  if(e.respawnT>0&&M.now>=e.respawnT){}
}
const rangeStats={shots:0,hits:0,heads:0,lastTTK:null,firstHitT:null,dmg:0};
function rangeDamage(t,dmg,part,src){
  if(src!==M.me)return;
  rangeStats.hits++;if(part==='head')rangeStats.heads++;rangeStats.dmg+=dmg;
  if(t.hp===150-dmg||t._first==null)t._first=M.now;
  if(S().dmgNum!==false)dmgNumber(t,Math.round(dmg),part==='head');
  if(t.hp<=0){rangeStats.lastTTK=M.now-(t._first||M.now);t._first=null;}
}
function rangeSpawnDuel(e){e.alive=true;e.hp=MHP(e);e.armor=50;resetStatus(e);e.prim='lance';e.sec='pike';e.ammo={};giveAmmo(e,'lance');giveAmmo(e,'pike');e.slot='p';placeAt(e,rand(-6,6),-16);resetAI(e);e.ai.duel=true;}
function toggleDuel(){
  if(!M||!M.mode.range)return;
  if(M.duelBot){M.ents.splice(M.ents.indexOf(M.duelBot),1);M.duelBot=null;toast('봇 결투를 끝냈어요');return;}
  const ag=pick(AGENTS.filter(a=>!a.special&&a.id!==M.me.agent)).id;
  const e=newEnt({id:'duel',kind:'bot',team:'blue',name:AG(ag).name,agent:ag,slot5:0});M.ents.push(e);e.ai=newAI(e);M.duelBot=e;rangeSpawnDuel(e);toast(e.name+' 봇이 나타났어요');
}

/* ---------- MEDIC rescue robot (ultimate): flies to a fallen teammate, players first, and brings them back ---------- */
function pickRezTarget(c){
  let best=null,bs=-1e9;
  for(const t of M.ents){if(t===c||t.alive||t.team!==c.team||t.kind==='dummy')continue;if(M.mode.tdm&&t.respawnT>0&&t.respawnT-M.now<1.5)continue;
    if(M.drones.some(d=>d.rez&&!d.dead&&d.tg===t.id))continue;
    const human=t.kind!=='bot';const d=Math.hypot(t.x-c.x,t.z-c.z);const sc=(human?1000:0)-d;if(sc>bs){bs=sc;best=t;}}
  return best?best.id:'';}
ABIL.rezbot=function(c,a){
  const t=a.tg?entById(a.tg):null;
  if(!t||t.alive){ABIL.restore(c,a);if(c===M.me)toast('쓰러진 팀원이 없어서 대신 내 체력·탄약을 채웠어요');return;}
  const id='rz'+c.id+'#'+a.tg+'_'+Math.round((a.yaw||0)*100);if(M.drones.some(d=>d.id===id))return;
  M.drones.push({id,cid:c.id,team:c.team,rez:true,tg:t.id,t:0,hp:120,ammo:0,cd:0,marks:[],state:'go',dead:false,col:0x5ce0c0,x:c.x,y:c.y+1.8,z:c.z,ch:0});
  const s=c===M.me?{vol:1,pan:0}:spatial(listener(),c.x,c.z,50);whoosh(500,1800,.3*s.vol,s.pan);tone(660,.25,.09*s.vol,'triangle',990,s.pan);
  if(c===M.me)toast('구조 로봇 출동 → '+t.name+(t.kind!=='bot'?' (플레이어 우선)':''));
  if(t===M.me)toast('메딕 구조 로봇이 너를 살리러 가고 있어요!');
};
function rezTick(dr,dt){
  const t=entById(dr.tg),ow=entById(dr.cid);const mine=ow&&owned(ow);
  if(!t||t.alive||dr.t>18){if(mine)droneEv(ow,{id:dr.id,e:'done'});else if(!t)dr.dead=true;return;}
  const dx=t.x-dr.x,dz=t.z-dr.z,L=Math.hypot(dx,dz);
  if(L>1){const sp=Math.min(L,7*dt),nx=dr.x+dx/L*sp,nz=dr.z+dz/L*sp;
    if(!collides(nx,nz,dr.y-.3,.3)){dr.x=nx;dr.z=nz;dr.y+=((dr.up||0)>0?0:(Math.max(1.4,groundAt(dr.x,dr.z,dr.y,.3)+1.4)-dr.y)*Math.min(1,dt*3));dr.up=Math.max(0,(dr.up||0)-dt);}
    else{dr.y=Math.min(9,dr.y+4*dt);dr.up=.4;}
    dr.aimYaw=Math.atan2(-dx,-dz);dr.ch=0;return;}
  dr.state='work';dr.y+=((t.y||0)+1.1-dr.y)*Math.min(1,dt*3);dr.ch+=dt;
  if(!AFX('rezwork',dr,t,dt)&&Math.random()<.5)particle(PG.box,Math.random()<.5?0x5ce0c0:0xffffff,.05,{x:t.x+R2(-.5,.5),y:(t.y||0)+.2,z:t.z+R2(-.5,.5)},[0,R2(1,2.4),0],{g:0,add:true,life:.6});
  if(dr.ch>=2.2&&mine)droneEv(ow,{id:dr.id,e:'rez',tg:t.id});
}
function reviveEnt(t,by){
  t.alive=true;t.hp=MHP(t);t.armor=0;t.deathT=99;t.dissolve=null;t._first=null;resetStatus(t);t.respawnT=-1;t.spawnProtT=M.now+1.5;t.vx=t.vy=t.vz=0;t.planting=t.defusing=0;
  // they come back with their own gun if it is still lying there
  const di=(M.drops||[]).findIndex(d=>d.from===t.id&&d.life==null);
  if(di>=0){const d=M.drops[di];M.drops.splice(di,1);if(W(d.wid).slot==='p')t.prim=d.wid;else t.sec=d.wid;}
  t.ammo=t.ammo||{};if(t.prim)giveAmmo(t,t.prim);if(t.sec)giveAmmo(t,t.sec);t.slot=t.prim?'p':'s';
  if(t.ai)resetAI(t);
  if(!AFX('revive',t)){burst({x:t.x,y:(t.y||0)+1,z:t.z},0x5ce0c0,3.4,.7);ring(t.x,(t.y||0)+.15,t.z,0x5ce0c0,3,.8);
  const s=spatial(listener(),t.x,t.z,50);tone(523,.18,.12*s.vol+.02,'triangle',1046,s.pan);setTimeout(()=>tone(784,.25,.1*s.vol+.02,'triangle',1568,s.pan),150);}
  feed('<span class="y">'+esc(by?by.name:'MEDIC')+'</span> <span class="w">구조</span> <span class="'+(t.team===M.me.team?'y':'f')+'">'+esc(t.name)+'</span>',t.team===M.me.team);
  if(t===M.me){M.specT=0;refreshMyVM&&refreshMyVM();toast('구조됐어요! 다시 싸우자');}
  else if(by===M.me)toast(t.name+' 구조 완료');
}

/* ---------- weapon drops: a dead player's gun lands where they fell; walk over / press G to take it ---------- */
const DROP_R=1.6;
function dropOnDeath(v,d){
  M.drops=M.drops||[];
  let wid=v.prim||v.sec;if(!wid)return;const w=W(wid);if(!w||w.melee||w.special||w.temp)return;
  const x=+d.x||v.x,z=+d.z||v.z;
  M.drops.push({id:v.id+'#'+v.st.d,wid,from:v.id,x,z,y:groundAt(x,z,(v.y||0)+1,.3),t:0,life:M.mode.tdm?25:null,yaw:((v.st.d*2.39)%6.28)});
  if(w.slot==='p')v.prim=null;
}
function nearDrop(e){if(!M.drops||!e.alive)return null;let best=null,bd=DROP_R;for(const d of M.drops){const dd=Math.hypot(d.x-e.x,d.z-e.z);if(dd<bd&&Math.abs((d.y||0)-(e.y||0))<1.6){bd=dd;best=d;}}return best;}
function tryPickup(e){
  if(!e.alive||e.tw||e.drone||e.planting>0||e.defusing>0)return false;const d=nearDrop(e);if(!d)return false;
  const a={d:d.id};ABIL.pick(e,a);if(M.net)netEmit('ab',{c:e.id,k:'pick',a});return true;}
ABIL.pick=function(c,a){
  if(!M.drops)return;const i=M.drops.findIndex(d=>d.id===a.d);if(i<0)return;const d=M.drops[i];M.drops.splice(i,1);
  const w=W(d.wid),key=w.slot==='p'?'prim':'sec';const old=c[key];
  // swap: what you held in that slot drops at your feet
  if(old&&old!==d.wid){const ow=W(old);if(ow&&!ow.melee&&!ow.special)M.drops.push({id:a.d+'s',wid:old,from:c.id,x:c.x,z:c.z,y:groundAt(c.x,c.z,(c.y||0)+1,.3),t:0,life:M.mode.tdm?25:null,yaw:(d.yaw+1.7)%6.28,swap:1});}
  c[key]=d.wid;if(c.bought)delete c.bought[d.wid];
  if(owned(c)){giveAmmo(c,d.wid);c.slot=w.slot==='p'?'p':'s';c.reloadT=0;}
  const s=c===M.me?{vol:1,pan:0}:spatial(listener(),c.x,c.z,30);tone(330,.06,.1*s.vol,'square',220,s.pan);tone(660,.05,.06*s.vol,'square',440,s.pan);
  if(c===M.me){refreshMyVM&&refreshMyVM();toast((w.kr||w.name)+' 주웠어요');}
};
function dropsTick(dt){
  if(!M.drops||!M.drops.length)return;
  for(let i=M.drops.length-1;i>=0;i--){const d=M.drops[i];d.t+=dt;if(d.life!=null&&d.t>d.life)M.drops.splice(i,1);}
  if(M.phase==='end'||M.phase==='post')return;
  // auto pickup: anyone I simulate who has no main weapon grabs a rifle they walk over; bots also grab a sidearm upgrade
  for(const e of M.ents){if(!owned(e)||!e.alive||e.kind==='dummy'||e.tw||e.drone)continue;const d=nearDrop(e);if(!d||d.swap&&d.from===e.id&&d.t<2)continue;const w=W(d.wid);
    if(w.slot==='p'&&!e.prim)tryPickup(e);
    else if(e.kind==='bot'&&w.slot==='p'&&e.prim&&W(e.prim).price<w.price-400)tryPickup(e);}
}
