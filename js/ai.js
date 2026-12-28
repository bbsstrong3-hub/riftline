'use strict';
/* ================= AI: agent bots with team tactics ================= */
function newAI(e){return {aimYaw:e.yaw,aimPitch:0,target:null,vis:[],reactAt:0,noiseX:0,noiseY:0,jitT:0,aimPart:'body',
  path:[],goal:null,stuckT:0,lastPos:{x:e.x,z:e.z},thinkT:Math.random()*.3,strafe:0,strafeT:0,stopT:0,burst:0,pauseT:0,crouchT:0,
  watch:null,act:null,used:{},utilCD:0,alertT:-99,heard:null,prevTrig:false,sneak:false,retreatT:0,railPos:null,lastSafe:null,arrived:false,duel:false,peekT:0};}
function resetAI(e){const d=e.ai.duel;e.ai=newAI(e);e.ai.duel=d;e.ai.aimYaw=e.yaw;}
function newBrain(team){return {team,plan:null,phase:'setup',execAt:0,lurker:null,info:{},rotateTo:null,rotateT:-99,holds:null,retake:null,defuser:null,pickup:null,plantSpot:null,lastInfoT:-99,smkQueue:[]};}
function brainOf(team){if(!M.brain[team])M.brain[team]=newBrain(team);return M.brain[team];}
let _bdKey='',_bd=null;
const BD=()=>{const base=DIFF[M.diff]||DIFF.normal;const k=(typeof acc!=='undefined'&&acc&&acc.settings&&acc.settings.botAim)||1;const key=M.diff+'|'+k;if(key===_bdKey)return _bd;_bdKey=key;
  // botAim < 1 = weaker aim: slower reactions, more wobble, fewer headshots
  _bd=Object.assign({},base,{react:base.react.map(r=>r/Math.max(.3,k)),noise:base.noise/k,turn:base.turn*k,hs:clamp(base.hs*k,0,.6),settle:base.settle*k});return _bd;};

// bot skill by the player's tier: iron ~ easy ... diamond ~ hard, transcendent ~ pro, reaper / champion beyond pro
const TIER_DIFF=['easy','easy','normal','normal','hard','hard','pro','pro','pro'];
const TIER_BOOST=[.8,1,.9,1.05,.95,1.05,1,1.12,1.25];
let _tdKey='',_td=null;
function tierD(r){const t=r<0?2:Math.min(8,Math.floor(r/3));const key=t+'|'+((typeof acc!=='undefined'&&acc&&acc.settings&&acc.settings.botAim)||1);if(key===_tdKey)return _td;_tdKey=key;
  const base=DIFF[TIER_DIFF[t]],k=TIER_BOOST[t];_td=Object.assign({},base,{react:base.react.map(x=>x/k),noise:base.noise/k,turn:base.turn*k,hs:clamp(base.hs*k,0,.6),settle:base.settle*k,counter:clamp(base.counter*k,0,1)});return _td;}
const myTier=()=>typeof acc!=='undefined'&&acc&&acc.rank?acc.rank.r:-1;
const DFor=b=>(M.mode.ranked||b===M.claude)?tierD(b.rk!=null&&b!==M.claude?b.rk:myTier()):BD();
/* ---------- knowledge ---------- */
function noteEnemy(team,e,noise){const B=brainOf(team);const n=noise||0;B.info[e.id]={x:e.x+rand(-n,n),z:e.z+rand(-n,n),t:M.now};B.lastInfoT=M.now;}
function aiReveal(team,e){noteEnemy(team,e,0);}
function freshInfo(team,maxAge){const B=brainOf(team),out=[];for(const id in B.info){const i=B.info[id];const e=entById(id);if(!e||!e.alive)continue;if(M.now-i.t<=maxAge)out.push({e,x:i.x,z:i.z,t:i.t});}return out;}
function aiHearShot(src,range){
  range=range||42;
  for(const b of M.ents){if(b.kind!=='bot'||!b.alive||b.team===src.team)continue;const d=Math.hypot(b.x-src.x,b.z-src.z);
    if(d<range){noteEnemy(b.team,src,clamp(d/8,.5,4));b.ai.heard={x:src.x,z:src.z,t:M.now};if(!b.ai.target&&d<25)b.ai.alertT=M.now;}}
}
function aiHearStep(src,range){
  for(const b of M.ents){if(b.kind!=='bot'||!b.alive||b.team===src.team)continue;const d=Math.hypot(b.x-src.x,b.z-src.z);
    if(d<(range||16)){noteEnemy(b.team,src,1.5);b.ai.heard={x:src.x,z:src.z,t:M.now};}}
}
function aiOnDamaged(b,src){b.ai.alertT=M.now;noteEnemy(b.team,src,0);if(!b.ai.target){b.ai.heard={x:src.x,z:src.z,t:M.now};}}
function aiOnKill(v,k){
  if(!k||k.team===v.team)return;
  for(const b of M.ents){if(b.kind!=='bot'||!b.alive||b.team!==v.team)continue;if(Math.hypot(b.x-v.x,b.z-v.z)<26){noteEnemy(b.team,k,1);}}
}

/* ---------- perception ---------- */
function canSee(b,t){
  if(!t.alive)return null;
  const dx=t.x-b.x,dz=t.z-b.z,dist=Math.hypot(dx,dz);
  if(dist>62)return null;
  if(M.now<t.invisT&&dist>2.5)return null;
  if(M.now<(t.dimT||-99)&&dist>12)return null;
  const yawT=yawTo(b.x,b.z,t.x,t.z);
  const inFov=Math.abs(angDiff(b.ai.aimYaw,yawT))<1.2||dist<4.5||M.now-b.ai.alertT<1.6;
  if(!inFov)return null;
  const ey=b.y+b.eye,h=hitDims(t);
  const headB=segBlocked(b.x,ey,b.z,t.x,t.y+h.head,t.z,true),bodyB=segBlocked(b.x,ey,b.z,t.x,t.y+h.bodyTop-.15,t.z,true);
  if(headB&&bodyB)return null;
  return {t,dist,headOnly:bodyB};
}

/* ---------- team tactics ---------- */
function teamThink(team){
  const B=brainOf(team);
  if(M.now-(B.thinkAt||-9)<.5)return;B.thinkAt=M.now;
  if(M.mode.tdm||M.mode.range||!M.core)return;
  const side=team===M.atk?'atk':'def';
  const bots=M.ents.filter(e=>e.team===team&&e.kind==='bot'&&e.alive);
  const C=M.core;
  if(side==='atk'){
    if(!B.plan){
      const counts={};SITES.forEach(s=>counts[s.n]=0);
      freshInfo(team,20).forEach(i=>{const s=nearSite(i.x,i.z,6);if(s)counts[s.n]++;});
      const opts=SITES.map(s=>s.n).sort((a,b)=>counts[a]-counts[b]+(Math.random()-.5)*1.5);
      B.plan=opts[0];const site=siteByName(B.plan);
      B.plantSpot={x:site.dx+rand(-2,2),z:site.dz+rand(-1.5,1.5)};
      for(let k=0;k<12&&(inNavBox(B.plantSpot.x,B.plantSpot.z)||!inSite(B.plantSpot.x,B.plantSpot.z));k++)B.plantSpot={x:site.dx+rand(-3,3),z:site.dz+rand(-3,3)};
      if(inNavBox(B.plantSpot.x,B.plantSpot.z)){const n=NODES.filter(n=>inSite(n.x,n.z)).sort((p,q)=>Math.hypot(p.x-site.dx,p.z-site.dz)-Math.hypot(q.x-site.dx,q.z-site.dz))[0];if(n)B.plantSpot={x:n.x,z:n.z};}
      const nonCarrier=bots.filter(b=>b.id!==C.c);
      B.lurker=nonCarrier.length>2&&Math.random()<.35?pick(nonCarrier).id:null;
      B.phase='gather';B.smkQueue=site.smk.slice();
    }
    if(C.s==='plant'||C.s==='plant-wait'){B.phase='post';const ps=inSite(C.x,C.z);if(ps)B.plan=ps.n;}
    else if(B.phase==='gather'&&M.phase==='live'){
      const st=siteByName(B.plan).stage;
      const near=M.ents.filter(e=>e.team===team&&e.alive&&e.id!==B.lurker&&Math.hypot(e.x-st[0],e.z-st[1])<8).length;
      const need=Math.max(1,M.ents.filter(e=>e.team===team&&e.alive&&e.id!==B.lurker).length-1);
      const elapsed=M.now-(M.liveAt||0);
      if(near>=need||M.timer<55||(elapsed>32&&near>=1)){B.phase='exec';B.execAt=M.now;}
    }
    if(C.s==='drop'){
      let best=null,bd=1e9;bots.forEach(b=>{const d=Math.hypot(b.x-C.x,b.z-C.z);if(d<bd){bd=d;best=b;}});B.pickup=best?best.id:null;
    }else B.pickup=null;
  }else{
    if(!B.holds){
      B.holds={};const order=shuffle(HOLDS.map((h,i)=>i));
      const pattern=SITES.length>2?['A','B','C','M','B']:['A','B','M','A','B'];const taken=new Set();
      bots.sort((a,b)=>a.slot5-b.slot5).forEach((b,k)=>{let idx=order.find(i=>!taken.has(i)&&HOLDS[i].site===pattern[k%5]);if(idx==null)idx=order.find(i=>!taken.has(i));if(idx==null)idx=order[k%order.length];taken.add(idx);B.holds[b.id]=idx;});
    }
    if(C.s==='plant'){
      const ps=inSite(C.x,C.z);B.rotateTo=ps?ps.n:B.rotateTo;
      if(!B.retake)B.retake={phase:'gather',t:M.now};
      const ent=ps?ps.ent:[C.x,C.z+6];
      const gathered=bots.filter(b=>Math.hypot(b.x-ent[0],b.z-ent[1])<9).length;
      if(B.retake.phase==='gather'&&(M.now-B.retake.t>7||gathered>=Math.max(1,bots.length-1)||C.rem<CORE_TIME-20))B.retake.phase='push';
      if(B.retake.phase==='push'){let best=null,bd=1e9;bots.forEach(b=>{const d=Math.hypot(b.x-C.x,b.z-C.z);if(d<bd&&!(b.ai.target)){bd=d;best=b;}});if(best)B.defuser=best.id;}
    }else{
      const counts={};SITES.forEach(s=>counts[s.n]=0);
      freshInfo(team,4).forEach(i=>{const s=nearSite(i.x,i.z,5);if(s)counts[s.n]++;});
      for(const s of SITES){if(counts[s.n]>=2&&B.rotateTo!==s.n){B.rotateTo=s.n;B.rotateT=M.now;}}
    }
  }
}
function nearSite(x,z,pad){return SITES.find(s=>x>s.x0-pad&&x<s.x1+pad&&z>s.z0-pad&&z<s.z1+pad)||null;}

/* ---------- hunting: nobody in sight for a while -> go look for them ---------- */
function aliveCount(team){return M.ents.filter(e=>e.team===team&&e.alive&&e.kind!=='dummy').length;}
function huntGoal(b){
  const ai=b.ai;
  { // reached old intel and nobody is there: forget it and keep searching
    const B=brainOf(b.team);for(const id in B.info){const i=B.info[id];if(Math.hypot(i.x-b.x,i.z-b.z)<2.8&&!(ai.vis||[]).some(v=>v.t.id===id))delete B.info[id];}
    if(ai.heard&&Math.hypot(ai.heard.x-b.x,ai.heard.z-b.z)<2.8)ai.heard=null;
  }
  const inf=freshInfo(b.team,25).sort((p,q)=>Math.hypot(p.x-b.x,p.z-b.z)-Math.hypot(q.x-b.x,q.z-b.z))[0];
  if(inf){ai.huntPt=null;return {x:inf.x,z:inf.z,watch:{x:inf.x,z:inf.z},hunt:true};}
  if(ai.heard&&M.now-ai.heard.t<8)return {x:ai.heard.x,z:ai.heard.z,watch:{x:ai.heard.x,z:ai.heard.z},hunt:true};
  if(!ai.huntPt||Math.hypot(b.x-ai.huntPt.x,b.z-ai.huntPt.z)<2.5||M.now>ai.huntUntil||(ai.arrived&&ai.goal&&Math.hypot(ai.goal.x-ai.huntPt.x,ai.goal.z-ai.huntPt.z)<1)){
    // likely spots: site entrances / stages, then nodes on the enemy's half
    const enemyAtk=sideOf(b)==='def';
    const spots=[];SITES.forEach(s=>{spots.push({x:s.ent[0],z:s.ent[1]},{x:s.stage[0],z:s.stage[1]},{x:s.dx,z:s.dz});});
    const wide=M.now-(M.liveAt||0)>40||aliveCount(b.team)===1;
    NODES.forEach(n=>{if(wide||(enemyAtk?n.z>-6:n.z<6))spots.push({x:n.x,z:n.z});});
    if(M.core&&(M.core.s==='plant'||M.core.s==='drop'))for(let i=0;i<4;i++)spots.push({x:M.core.x+rand(-6,6),z:M.core.z+rand(-6,6)});
    ai.visited=(ai.visited||[]).filter(v=>M.now-v.t<25);
    const fresh=spots.filter(p=>!ai.visited.some(v=>Math.hypot(v.x-p.x,v.z-p.z)<5));
    const far=(fresh.length?fresh:spots).filter(p=>Math.hypot(p.x-b.x,p.z-b.z)>8);
    if(ai.huntPt)ai.visited.push({x:ai.huntPt.x,z:ai.huntPt.z,t:M.now});
    let p=pick(far.length?far:spots);if(!inNavBox(p.x,p.z)){const n=NODES[nearestNode(p.x,p.z)];p={x:n.x,z:n.z};}ai.huntPt={x:p.x,z:p.z};ai.huntUntil=M.now+rand(9,14);
  }
  return {x:ai.huntPt.x,z:ai.huntPt.z,watch:null,hunt:true};
}
function shouldHunt(b,side,post){
  if(M.phase!=='live'&&M.phase!=='planted')return false;
  const ai=b.ai,elapsed=M.now-(M.liveAt||0);
  const idle=M.now-Math.max(ai.lastSeen||0,M.liveAt||0);
  const mine=aliveCount(b.team),theirs=aliveCount(other(b.team));
  if(theirs===0)return false;
  if(post)return idle>10&&b.slot5%2===1;            // post-plant: half of the team goes looking nearby
  if(idle<5)return false;
  if(mine===1)return idle>6;                        // last one alive: go find them
  if(mine>theirs)return idle>6;                     // numbers advantage: push
  if(side==='def')return elapsed>34||(elapsed>16&&b.slot5%2===0&&idle>8);
  return elapsed>28&&idle>8;                        // attackers waiting around too long
}
/* ---------- individual goals ---------- */
function slotJit(b,r){const a=b.slot5*1.3+1;return [Math.cos(a)*r,Math.sin(a)*r];}
function goalFor(b){
  if(b.ai&&b.ai.followT>M.now&&M.me&&M.me.alive&&!b.ai.target&&Math.hypot(b.x-M.me.x,b.z-M.me.z)>3)return {x:M.me.x,z:M.me.z};
  const g=goalBase(b);if(!g||g.hunt||M.mode.range||(M.phase!=='live'&&M.phase!=='planted'))return g;
  const ai=b.ai;if(ai.act)return g;
  // don't freeze on a spot: once there and nothing is happening, shuffle/peek around it
  if(ai.target)return g;
  const dG=Math.hypot(b.x-g.x,b.z-g.z),patSame=ai.pat&&Math.hypot(ai.pat.bx-g.x,ai.pat.bz-g.z)<1;
  const there=dG<2.2||(ai.arrived&&!ai.path.length&&dG<6);
  if(!ai.atGoal||Math.hypot(ai.atGoal.x-g.x,ai.atGoal.z-g.z)>1)ai.atGoal={x:g.x,z:g.z,t:there?M.now:1e9};
  else if(there&&ai.atGoal.t>M.now)ai.atGoal.t=M.now;
  if((there||(patSame&&dG<4.6))&&M.now-ai.atGoal.t>2.2){
    if(!patSame||M.now>ai.pat.t){
      let px=there&&dG>=2.2?b.x:g.x,pz=there&&dG>=2.2?b.z:g.z;for(let k=0;k<8;k++){const a=Math.random()*Math.PI*2,r=rand(1.2,3.2);const x=g.x+Math.cos(a)*r,z=g.z+Math.sin(a)*r;const ox=there&&dG>=2.2?b.x:g.x,oz=there&&dG>=2.2?b.z:g.z;const x2=ox+(x-g.x),z2=oz+(z-g.z);if(!inNavBox(x2,z2)&&inBounds(x2,z2)&&clear2D(b.x,b.z,x2,z2)){px=x2;pz=z2;break;}}
      ai.pat={x:px,z:pz,bx:g.x,bz:g.z,t:M.now+rand(1.1,2.2)};}
    const w=g.watch||(()=>{const d=dirFrom(b.yaw,0);return {x:b.x+d.x*8,z:b.z+d.z*8};})();
    return Object.assign({},g,{x:ai.pat.x,z:ai.pat.z,watch:w});
  }
  return g;
}
function goalBase(b){
  const ai=b.ai,B=brainOf(b.team),C=M.core;
  ai.act=null;ai.sneak=false;
  if(M.mode.tut&&b._tg)return {x:b._tg.x,z:b._tg.z,watch:{x:M.me.x,z:M.me.z}};   // training bots walk to the core
  if(M.mode.range){return {x:clamp(b.x+rand(-3,3),-8,8),z:clamp(-14+rand(-2,2),-18,-10),watch:{x:M.me.x,z:M.me.z}};}
  if(M.mode.tdm){
    const inf=freshInfo(b.team,12).sort((p,q)=>Math.hypot(p.x-b.x,p.z-b.z)-Math.hypot(q.x-b.x,q.z-b.z))[0];
    if(inf)return {x:inf.x,z:inf.z,watch:{x:inf.x,z:inf.z}};
    if(!ai.roam||Math.hypot(b.x-ai.roam.x,b.z-ai.roam.z)<2){const n=pick(NODES);ai.roam={x:n.x,z:n.z};}
    return {x:ai.roam.x,z:ai.roam.z,watch:null};
  }
  if(!C)return huntGoal(b);
  const side=sideOf(b);
  if(side==='atk'){
    if(C.s==='drop'&&B.pickup===b.id)return {x:C.x,z:C.z,watch:null};
    if(C.s==='plant'||C.s==='plant-wait'){
      const site=inSite(C.x,C.z)||siteByName(B.plan);
      const hs=HOLDS.filter(h=>h.site===site.n);const h=hs[b.slot5%hs.length];
      const defusing=M.ents.some(e=>e.alive&&e.team!==b.team&&e.defusing>0&&Math.hypot(e.x-C.x,e.z-C.z)<2)||(ai.heard&&M.now-ai.heard.t<2&&Math.hypot(ai.heard.x-C.x,ai.heard.z-C.z)<4);
      if(defusing)return {x:C.x+rand(-1,1),z:C.z+rand(-1,1),watch:{x:C.x,z:C.z}};
      if(shouldHunt(b,'atk',true))return huntGoal(b);
      return {x:h.x,z:h.z,watch:b.slot5%2?{x:C.x,z:C.z}:{x:(C.x+site.ent[0])/2,z:(C.z+site.ent[1])/2}};
    }
    if(!(C.s==='carry'&&C.c===b.id)&&!(C.s==='drop'&&B.pickup===b.id)&&shouldHunt(b,'atk'))return huntGoal(b);
    const site=siteByName(B.plan||SITES[0].n);
    if(B.lurker===b.id&&B.phase!=='post'){const o=SITES.find(s=>s.n!==site.n)||site;ai.sneak=true;return {x:o.stage[0],z:o.stage[1],watch:{x:o.ent[0],z:o.ent[1]}};}
    if(C.s==='carry'&&C.c===b.id){
      if(B.phase==='exec'||M.timer<45){const ps=B.plantSpot;const d=Math.hypot(b.x-ps.x,b.z-ps.z);if(d<1.2||((ai.arrived||ai.stuckT>.6)&&inSite(b.x,b.z)&&d<5))ai.act='plant';return {x:ps.x,z:ps.z,watch:{x:site.ent[0],z:site.ent[1]}};}
      const j=slotJit(b,1.5);return {x:site.stage[0]+j[0],z:site.stage[1]+j[1],watch:{x:site.ent[0],z:site.ent[1]}};
    }
    if(B.phase==='exec'){const hs=HOLDS.filter(h=>h.site===site.n);const h=hs[b.slot5%hs.length];return {x:h.x,z:h.z,watch:{x:h.x+(h.x-site.ent[0])*.2,z:site.z0+2}};}
    const j=slotJit(b,2);ai.sneak=Math.hypot(b.x-site.stage[0],b.z-site.stage[1])<14;
    return {x:site.stage[0]+j[0],z:site.stage[1]+j[1],watch:{x:site.ent[0],z:site.ent[1]}};
  }
  // defenders
  if(C.s==='plant'){
    const site=inSite(C.x,C.z);const ent=site?site.ent:[C.x,C.z+6];
    if(B.retake&&B.retake.phase==='push'){
      if(B.defuser===b.id){const d=Math.hypot(b.x-C.x,b.z-C.z);if(d<1.2&&!ai.target)ai.act='defuse';return {x:C.x,z:C.z,watch:{x:ent[0],z:ent[1]}};}
      const j=slotJit(b,2.5);return {x:C.x+j[0],z:C.z+j[1],watch:{x:C.x,z:C.z}};
    }
    const j=slotJit(b,2);return {x:ent[0]+j[0],z:ent[1]+j[1]+2,watch:{x:C.x,z:C.z}};
  }
  if(shouldHunt(b,'def'))return huntGoal(b);
  if(!B.holds)return huntGoal(b);
  const hi=B.holds[b.id];const myHold=HOLDS[hi!=null?hi:b.slot5%HOLDS.length];
  if(B.rotateTo&&myHold.site!==B.rotateTo&&M.now-B.rotateT<25){
    const hs=HOLDS.filter(h=>h.site===B.rotateTo);const h=hs[b.slot5%hs.length];return {x:h.x,z:h.z,watch:{x:h.wx,z:h.wz}};
  }
  const elapsed=M.now-(M.liveAt||0);
  if(elapsed>40&&!B.rotateTo&&b.slot5%3===0){const inf=freshInfo(b.team,5).find(i=>Math.hypot(i.x-b.x,i.z-b.z)<20);if(inf)return {x:inf.x,z:inf.z,watch:{x:inf.x,z:inf.z}};}
  return {x:myHold.x,z:myHold.z,watch:{x:myHold.wx,z:myHold.wz}};
}

/* ---------- think ---------- */
function aiThink(b){
  const ai=b.ai,D=DFor(b);
  teamThink(b.team);
  // perception
  ai.vis=[];
  if(M.now>=b.blindT){
    for(const t of M.ents){if(t.team===b.team||!t.alive||t.kind==='dummy')continue;const s=canSee(b,t);if(s){ai.vis.push(s);noteEnemy(b.team,t,0);if(t.team!==M.me.team||true)t.spotT=b.team===M.me.team?M.now:t.spotT;}}
  }
  if(ai.vis.length||(ai.heard&&M.now-ai.heard.t<1)||M.now-(ai.alertT||-99)<1)ai.lastContact=M.now;
  if(ai.vis.length||M.now-(ai.hurtT||-99)<1)ai.lastSeen=M.now;
  const cur=ai.target&&ai.vis.find(v=>v.t===ai.target);
  if(!cur){
    ai.vis.sort((p,q)=>p.dist-q.dist);
    const nv=ai.vis[0];
    if(nv){
      ai.target=nv.t;
      const known=brainOf(b.team).info[nv.t.id];
      let react=rand(D.react[0],D.react[1]);
      if(M.now-ai.alertT<1.5)react*=.6;
      if(known&&M.now-known.t<2.5&&Math.hypot(known.x-nv.t.x,known.z-nv.t.z)<3)react*=.75;
      ai.reactAt=M.now+react;
      ai.aimPart=Math.random()<D.hs*(nv.dist>30?.6:1)?'head':'body';
      const n=D.noise*(1+nv.dist/22);ai.noiseX=rand(-n,n);ai.noiseY=rand(-n,n)*.6;
      ai.strafe=Math.random()<.5?-1:1;
    }else ai.target=null;
  }
  // objective / movement goal
  const bnd=M.binds&&M.binds.map(x=>entById(x.tg)).find(t=>t&&t.alive&&t.team===b.team&&t!==b);
  const pg=ai.pingT&&M.now<ai.pingT.until?ai.pingT:null;
  const g=bnd?{x:bnd.x+(b.slot5%3-1)*.6,z:bnd.z+.5,hunt:true}:pg?{x:pg.x,z:pg.z,hunt:true}:goalFor(b);
  if(g){
    if(!ai.goal||Math.hypot(ai.goal.x-g.x,ai.goal.z-g.z)>(g.hunt?2.5:1.5)){ai.goal={x:g.x,z:g.z};ai.path=buildPath(b.x,b.z,g.x,g.z);ai.stuckT=0;ai.arrived=false;}
    ai.watch=g.watch;
  }
  // retreat when outmatched
  if(ai.target&&(b.hp<30&&ai.vis.length>=1||b.hp<50&&ai.vis.length>=2)&&M.now>ai.retreatT){
    ai.retreatT=M.now+1.8;const t=ai.target;const ax=b.x-(t.x-b.x)*.6,az=b.z-(t.z-b.z)*.6;
    ai.goal={x:ax,z:az};ai.path=buildPath(b.x,b.z,ax,az);
  }
  // weapon housekeeping
  const w=W(curWidOf(b)),st=b.ammo[w.id];
  if(b.slot!=='p'&&b.prim&&b.ammo[b.prim]&&b.ammo[b.prim].mag+b.ammo[b.prim].res>0&&!ai.target)swapTo(b,'p');
  if(st&&!w.melee&&!ai.target&&st.mag<w.mag*.45&&st.res>0)startReload(b);
  if(st&&!w.melee&&st.mag===0&&st.res===0){if(b.slot==='p')swapTo(b,'s');else swapTo(b,'k');}
  // scope snipers
  if(w.scope)b.scoped=!!ai.target&&ai.vis.find(v=>v.t===ai.target)&&ai.vis[0].dist>8;else b.scoped=false;
  // utility
  ai.utilCD-=D.think;if(ai.utilCD<=0)aiAbilities(b);
}

/* ---------- abilities ---------- */
function argsTo(b,x,y,z){return {o:[r2(b.x),r2(b.y+b.eye),r2(b.z)],p:[r2(x),r2(y),r2(z)],yaw:r2(yawTo(b.x,b.z,x,z))};}
function argsYaw(b,yaw){return {o:[r2(b.x),r2(b.y+b.eye),r2(b.z)],p:[r2(b.x-Math.sin(yaw)*8),r2(b.y+1),r2(b.z-Math.cos(yaw)*8)],yaw:r2(yaw)};}
function aiAbilities(b){
  if(M.phase!=='live'&&M.phase!=='planted')return;
  const ai=b.ai,B=brainOf(b.team),ag=AG(b.agent),side=M.mode.tdm||M.mode.range?'tdm':sideOf(b),C=M.core;
  const vis=ai.vis,fresh=freshInfo(b.team,3);
  const hidden=fresh.filter(i=>!vis.find(v=>v.t===i.e));
  const nearestHidden=(lo,hi)=>hidden.map(i=>({i,d:Math.hypot(i.x-b.x,i.z-b.z)})).filter(o=>o.d>lo&&o.d<hi).sort((p,q)=>p.d-q.d)[0];
  const execNow=side==='atk'&&B.phase==='exec'&&M.now-B.execAt<6;
  const site=B.plan?siteByName(B.plan):null;
  const nearEnt=site&&Math.hypot(b.x-site.ent[0],b.z-site.ent[1])<11;
  const tgt=ai.target;
  const tryCast=(slot,args)=>{if(castAbility(b,slot,args)){ai.utilCD=1.2;ai.used[slot]=(ai.used[slot]||0)+1;return true;}return false;};
  const decide=(slot)=>{
    const k=ag.abil[slot].kind;const ready=slot==='X'?b.ult>=ULT_COST:b.ch[slot]>0;if(!ready)return false;
    switch(k){
      case 'flash':
        if(execNow&&nearEnt&&!ai.used.fx)return (ai.used.fx=1,tryCast(slot,argsTo(b,site.dx,2.2,site.dz)));
        {const h=nearestHidden(5,16);if(h&&!tgt){ai.peekT=M.now+1.2;return tryCast(slot,argsTo(b,h.i.x,2,h.i.z));}}break;
      case 'smoke':
        if(execNow&&B.smkQueue.length&&Math.hypot(b.x-site.ent[0],b.z-site.ent[1])<24){const p=B.smkQueue.shift();return tryCast(slot,argsTo(b,p[0],1.8,p[1]));}
        if(side==='def'&&B.rotateTo&&M.now-B.rotateT<6){const s=siteByName(B.rotateTo);if(Math.hypot(b.x-s.ent[0],b.z-s.ent[1])<26)return tryCast(slot,argsTo(b,s.ent[0],1.8,s.ent[1]+1));}
        if(side==='def'&&C&&C.s==='plant'&&B.retake&&B.retake.phase==='push'&&!ai.used.rs){ai.used.rs=1;const s=inSite(C.x,C.z);if(s){const p=pick(s.smk);return tryCast(slot,argsTo(b,p[0],1.8,p[1]));}}
        break;
      case 'smokewall':if(execNow&&site)return tryCast(slot,argsYaw(b,yawTo(b.x,b.z,site.dx,site.dz)));if(side==='def'&&C&&C.s==='plant'&&B.retake&&B.retake.phase==='push')return tryCast(slot,argsYaw(b,yawTo(b.x,b.z,C.x,C.z)));break;
      case 'slow':case 'zap':{const h=nearestHidden(4,14);if(h)return tryCast(slot,argsTo(b,h.i.x,.5,h.i.z));
        if(side==='atk'&&C&&C.s==='plant'&&M.ents.some(e=>e.team!==b.team&&e.defusing>0))return tryCast(slot,argsTo(b,C.x,.5,C.z));break;}
      case 'molly':
        if(side==='atk'&&C&&C.s==='plant'&&Math.hypot(b.x-C.x,b.z-C.z)<22&&(M.ents.some(e=>e.team!==b.team&&e.alive&&e.defusing>0)||(ai.heard&&M.now-ai.heard.t<1.5&&Math.hypot(ai.heard.x-C.x,ai.heard.z-C.z)<3)))return tryCast(slot,argsTo(b,C.x,.5,C.z));
        {const h=nearestHidden(6,16);if(h)return tryCast(slot,argsTo(b,h.i.x,.5,h.i.z));}break;
      case 'fireball':case 'shock':{const h=nearestHidden(5,k==='fireball'?22:15)||(tgt&&vis[0]&&vis[0].dist<18?{i:{x:tgt.x,z:tgt.z}}:null);if(h)return tryCast(slot,argsTo(b,h.i.x,.6,h.i.z));break;}
      case 'concuss':{const h=nearestHidden(4,14)||(tgt&&vis[0]&&vis[0].dist<14?{i:{x:tgt.x,z:tgt.z}}:null);if(h)return tryCast(slot,argsTo(b,h.i.x,.6,h.i.z));break;}
      case 'quake':if(fresh.filter(i=>Math.hypot(i.x-b.x,i.z-b.z)<28).length>=2)return tryCast(slot,argsYaw(b,b.yaw));break;
      case 'firewall':if(execNow&&nearEnt)return tryCast(slot,argsYaw(b,yawTo(b.x,b.z,site.dx,site.dz)));if(vis.length>=2)return tryCast(slot,argsYaw(b,yawTo(b.x,b.z,vis[0].t.x,vis[0].t.z)));break;
      case 'wall':if(tgt&&b.hp<70)return tryCast(slot,argsYaw(b,yawTo(b.x,b.z,tgt.x,tgt.z)));if(ai.act==='plant'&&fresh.length)return tryCast(slot,argsYaw(b,yawTo(b.x,b.z,fresh[0].x,fresh[0].z)));break;
      case 'heal':if(b.hp<55&&!vis.length)return tryCast(slot,argsYaw(b,b.yaw));break;
      case 'soulHeal':if(b.hp<75&&nearSoul(b))return tryCast(slot,argsYaw(b,b.yaw));break;
      case 'soulDim':if((nearSoul(b)||M.now<(b.rageT||-99))&&(b.hp<45||(tgt&&vis.length>=2)))return tryCast(slot,argsYaw(b,b.yaw));break;
      case 'soulRage':if(tgt||execNow)return tryCast(slot,argsYaw(b,b.yaw));break;
      case 'soulEye':{const h=(tgt&&vis[0]&&vis[0].dist<24)?{i:{x:tgt.x,z:tgt.z}}:nearestHidden(5,18);if(h)return tryCast(slot,argsTo(b,h.i.x,1.6,h.i.z));break;}
      case 'restore':if(b.hp<45)return tryCast(slot,argsYaw(b,b.yaw));break;
      case 'rezbot':if(M.ents.some(t=>t.team===b.team&&!t.alive&&t.kind!=='dummy'&&!(M.mode.tdm&&t.respawnT>0))||b.hp<45)return tryCast(slot,argsYaw(b,b.yaw));break;
      case 'scan':if((execNow&&nearEnt)||(side==='def'&&B.rotateTo&&M.now-B.rotateT<4)||(M.now-B.lastInfoT>15&&Math.random()<.3))return tryCast(slot,argsYaw(b,b.yaw));break;
      case 'dart':if(side==='def'&&ai.arrived&&!ai.used.dt){ai.used.dt=1;const hd=HOLDS[(B.holds||{})[b.id]]||HOLDS[0];const s=siteByName(hd.site)||SITES[0];return tryCast(slot,argsTo(b,s.ent[0],1,s.ent[1]));}
        if(execNow&&site)return tryCast(slot,argsTo(b,site.dx,1,site.dz));break;
      case 'radar':case 'hunt':if(execNow||(side==='def'&&B.retake&&B.retake.phase==='push')||(M.now-B.lastInfoT>20&&M.now-(M.liveAt||0)>25)||side==='tdm')return tryCast(slot,argsYaw(b,b.yaw));break;
      case 'updraft':case 'dash':case 'blink':case 'jumppad':
        if(execNow&&nearEnt&&ai.goal)return tryCast(slot,argsYaw(b,yawTo(b.x,b.z,ai.goal.x,ai.goal.z)));
        if(tgt&&b.hp<30&&k!=='jumppad')return tryCast(slot,argsYaw(b,yawTo(tgt.x,tgt.z,b.x,b.z)));break;
      case 'teleport':if(tgt&&b.hp<35){const yw=yawTo(tgt.x,tgt.z,b.x,b.z);return tryCast(slot,argsTo(b,b.x-Math.sin(yw)*12,b.y+1,b.z-Math.cos(yw)*12));}break;
      case 'stealth':case 'ghost':if(execNow||(nearestHidden(6,20)&&!tgt&&side!=='def'))return tryCast(slot,argsYaw(b,b.yaw));break;
      case 'shield':if(tgt)return tryCast(slot,argsYaw(b,b.yaw));break;
      case 'assault':case 'overdrive':if(tgt||execNow)return tryCast(slot,argsYaw(b,b.yaw));break;
      case 'trap':if(side==='def'&&ai.arrived&&!ai.used.tp&&ai.watch){ai.used.tp=1;return tryCast(slot,argsYaw(b,yawTo(b.x,b.z,ai.watch.x,ai.watch.z)));}break;
      case 'railgun':{const h=hidden.filter(i=>M.now-i.t<1.2&&Math.hypot(i.x-b.x,i.z-b.z)<40)[0];if(h&&!tgt){if(tryCast(slot,argsYaw(b,b.yaw))){ai.railPos={x:h.x,z:h.z,id:h.e.id};return true;}}break;}
      case 'gravwell':case 'darkbomb':{const h=nearestHidden(5,16)||(tgt&&vis[0]&&vis[0].dist<16?{i:{x:tgt.x,z:tgt.z}}:null);if(h)return tryCast(slot,argsTo(b,h.i.x,.6,h.i.z));break;}
      case 'blackhole':{const t0=(vis[0]&&vis[0].t)||fresh[0];if(t0&&(vis.length>=2||fresh.filter(i=>Math.hypot(i.x-b.x,i.z-b.z)<30).length>=2))return tryCast(slot,argsTo(b,t0.x,.5,t0.z));break;}
      case 'nightmare':if(execNow||vis.length>=2||(side==='def'&&B.retake&&B.retake.phase==='push'))return tryCast(slot,argsYaw(b,b.yaw));break;
      case 'turret':if((side==='def'&&ai.arrived&&!ai.used.tu)||(side==='tdm'&&tgt)){ai.used.tu=1;return tryCast(slot,argsYaw(b,ai.watch?yawTo(b.x,b.z,ai.watch.x,ai.watch.z):b.yaw));}break;
      case 'healzone':if(b.hp<60&&!vis.length)return tryCast(slot,argsYaw(b,b.yaw));break;
      case 'fortress':if(vis.length>=2||execNow)return tryCast(slot,argsYaw(b,b.yaw));break;
      case 'shockwave':if(tgt&&vis[0]&&vis[0].dist<8)return tryCast(slot,argsYaw(b,yawTo(b.x,b.z,tgt.x,tgt.z)));break;
      case 'kunaix':case 'blades':if(tgt&&vis[0]&&vis[0].dist<35)return tryCast(slot,argsYaw(b,b.yaw));break;
      case 'timeslow':if(vis.length>=2||execNow||(side==='def'&&B.retake&&B.retake.phase==='push'&&!ai.used.ts)){ai.used.ts=1;return tryCast(slot,argsYaw(b,b.yaw));}break;
    }
    return false;
  };
  if(decide('X'))return;if(ag.abil.C&&decide('C'))return;if(decide('E'))return;decide('Q');
}

/* ---------- per-frame update ---------- */
function aiUpdate(b,dt){
  if(M._admFreeze&&M.me&&b.team!==M.me.team){b.vx=0;b.vz=0;return;} // 관리자: 적 봇 멈춤
  const ai=b.ai,D=DFor(b);
  if(M.phase==='end'){b.vx*=.8;b.vz*=.8;stepEnt(b,dt,false);return;}
  ai.thinkT-=dt;
  if(ai.thinkT<=0&&M.phase!=='buy'){ai.thinkT=D.think*rand(.8,1.2);aiThink(b);}
  if(M.phase==='buy'){ai.aimYaw=lerpAng(ai.aimYaw,b.z>0?0:Math.PI,dt*2);b.yaw=ai.aimYaw;b.vx*=.8;b.vz*=.8;stepEnt(b,dt,false);return;}
  const slowF=M.now<b.slowT?.55:1;
  // ----- aim -----
  const tgt=ai.target&&ai.target.alive?ai.target:null;
  const visT=tgt&&ai.vis.find(v=>v.t===tgt);
  let wantYaw=ai.aimYaw,wantPitch=0,turn=D.turn*slowF;
  let aimX,aimY,aimZ,dist=99;
  if(b.rail>0&&ai.railPos){const t=entById(ai.railPos.id);if(t&&t.alive){aimX=t.x;aimZ=t.z;aimY=t.y+1.2;}else ai.railPos=null;}
  if(aimX==null&&tgt&&(visT||M.now-ai.alertT<.6)){
    const h=hitDims(tgt);const lg=D.lag||.12;aimX=tgt.x-(tgt.vx||0)*lg;aimZ=tgt.z-(tgt.vz||0)*lg;aimY=tgt.y+(ai.aimPart==='head'?h.head:h.bodyTop-.22);
  }
  if(aimX!=null){
    dist=Math.hypot(aimX-b.x,aimZ-b.z);
    const decay=Math.exp(-D.settle*dt);ai.noiseX*=decay;ai.noiseY*=decay;
    ai.jitT-=dt;if(ai.jitT<=0){ai.jitT=rand(.2,.4);const j=D.noise*.42*(1+dist/26)*(b.aspd>2?1.8:1)*(b.fireAnim>0?1.4:1);ai.noiseX+=rand(-j,j);ai.noiseY+=rand(-j,j)*.6;}
    wantYaw=yawTo(b.x,b.z,aimX,aimZ)+ai.noiseX;
    wantPitch=Math.atan2(aimY-(b.y+b.eye),Math.max(.5,dist))+ai.noiseY;
    if(M.now<ai.reactAt)turn*=.35;
  }else if(ai.watch&&(!ai.path.length||ai.arrived)){
    wantYaw=yawTo(b.x,b.z,ai.watch.x,ai.watch.z);turn*=.45;
  }else if(ai.heard&&M.now-ai.heard.t<2.5){wantYaw=yawTo(b.x,b.z,ai.heard.x,ai.heard.z);turn*=.7;}
  else if(Math.hypot(b.vx,b.vz)>1){wantYaw=Math.atan2(-b.vx,-b.vz);turn*=.5;}
  if(M.now<b.stunT){wantYaw+=Math.sin(M.now*7+b.slot5)*.8;turn*=.3;}
  const dy=angDiff(ai.aimYaw,wantYaw),maxT=turn*dt;
  ai.aimYaw+=clamp(dy,-maxT,maxT)*(Math.abs(dy)<.05?1:.92)+dy*Math.min(1,dt*4)*.08;
  ai.aimPitch+=clamp(wantPitch-ai.aimPitch,-maxT,maxT);
  b.yaw=ai.aimYaw;b.pitch=ai.aimPitch;
  // ----- fire -----
  let firing=false;
  if(aimX!=null&&(visT||(b.rail>0&&ai.railPos))&&M.now>=ai.reactAt&&M.now>=b.blindT){
    const trueYaw=yawTo(b.x,b.z,aimX,aimZ),truePitch=Math.atan2(aimY-(b.y+b.eye),Math.max(.5,dist));
    const err=Math.hypot(angDiff(ai.aimYaw,trueYaw),ai.aimPitch-truePitch);
    const tol=Math.atan(.24/Math.max(1,dist))*1.7+(dist<5?.15:0);
    const w=W(curWidOf(b));
    if(ai.pauseT>M.now){}
    else if(err<tol){
      firing=true;
      if(w.auto&&dist>16){ai.burst++;if(ai.burst>(dist>28?3:5)){ai.burst=0;ai.pauseT=M.now+rand(.18,.32);firing=false;}}
      if(w.scope&&!b.scoped&&dist>8)firing=false;
      if(Math.random()<D.counter*dt*12)ai.stopT=M.now+.22;
    }
  }
  if(firing){triggerPull(b,true,!ai.prevTrig,ai.aimYaw,ai.aimPitch);if(w_isSemi(b))ai.prevTrig=!ai.prevTrig;else ai.prevTrig=true;}else ai.prevTrig=false;
  // ----- objective -----
  if(!M.mode.tdm&&!M.mode.range)objectiveTick(b,dt,ai.act==='plant'||ai.act==='defuse');
  // ----- move -----
  let wx=0,wz=0,spd=6.6*W(curWidOf(b)).spd;
  const inCombat=!!visT;
  if(b.planting>0||b.defusing>0){spd=0;}
  else if(inCombat&&M.now>ai.retreatT){
    ai.strafeT-=dt;if(ai.strafeT<=0){ai.strafeT=rand(.35,.85);const r=Math.random();ai.strafe=r<.42?-1:r<.84?1:0;}
    const ty=yawTo(b.x,b.z,tgt.x,tgt.z);const rx=Math.cos(ty),rz=-Math.sin(ty);
    if(M.now<ai.stopT)ai.strafe=0;
    wx=rx*ai.strafe;wz=rz*ai.strafe;spd*=.75;
    if(dist>18&&Math.random()<D.counter*.02)ai.crouchT=M.now+rand(.6,1.4);
    if(W(curWidOf(b)).type==='shotgun'||curWidOf(b)==='knife'){const fx=-Math.sin(ty),fz=-Math.cos(ty);wx+=fx;wz+=fz;}
  }else if(ai.path.length){
    const p=ai.path[0];const dx=p.x-b.x,dz=p.z-b.z,d=Math.hypot(dx,dz);
    if(d<.6){ai.path.shift();if(!ai.path.length)ai.arrived=true;}
    else{wx=dx/d;wz=dz/d;}
    ai.stuckT+=dt;
    if(ai.stuckT>.8){
      if(Math.hypot(b.x-ai.lastPos.x,b.z-ai.lastPos.z)<.4&&ai.goal){
        ai.stuckN=(ai.stuckN||0)+1;
        // step back to the nearest free nav node, then re-plan from there
        let best=-1,bd=1e9;for(let i=0;i<NODES.length;i++){const n=NODES[i];const d=Math.hypot(n.x-b.x,n.z-b.z);if(d>.9&&d<bd&&clear2D(b.x,b.z,n.x,n.z)){bd=d;best=i;}}
        const rest=buildPath(best>=0?NODES[best].x:b.x,best>=0?NODES[best].z:b.z,ai.goal.x,ai.goal.z);
        ai.path=best>=0?[{x:NODES[best].x,z:NODES[best].z}].concat(rest):rest;
        if(ai.stuckN>3){ai.stuckN=0;ai.huntPt=null;ai.goal=null;ai.pat=null;}
      }else ai.stuckN=0;
      ai.stuckT=0;ai.lastPos={x:b.x,z:b.z};}
    const knownNear=freshInfo(b.team,4).some(i=>Math.hypot(i.x-b.x,i.z-b.z)<14);
    if(ai.sneak||knownNear&&!M.mode.tdm)spd=3.3;
    if(M.now<ai.peekT)spd=6.6;
  }else{ai.arrived=true;}
  b.crouch=M.now<ai.crouchT&&inCombat;
  if(b.crouch)spd=Math.min(spd,2.8);
  if(b.scoped)spd*=.75;
  if(M.now<b.stunT)spd*=.45;
  if(M.now<(b.boundT||-99))spd=0;
  spd*=slowF*b.zSlow*(M.now<b.overT?1.15:1)*(M.now<b.ghostT?1.2:1)*(b.tw==='slinger'?1.18:1)*soulSpd(b);
  const k=Math.min(1,dt*(b.onGround?12:2.5));
  b.vx+=(wx*spd-b.vx)*k;b.vz+=(wz*spd-b.vz)*k;
  if(b.dashT>0){b.dashT-=dt;b.vx=b.dashX*17;b.vz=b.dashZ*17;}
  stepEnt(b,dt,false);
}
function w_isSemi(b){const w=W(curWidOf(b));return !w.auto;}

/* ---------- economy ---------- */
function botBuy(b){
  const c=b.credits;const pistolRound=M.round===1||M.halfThisRound;
  const buy=(wid)=>{const w=W(wid);if(b.credits>=w.price){b.credits-=w.price;if(w.slot==='p')b.prim=wid;else b.sec=wid;giveAmmo(b,wid);b.slot=b.prim?'p':'s';return true;}return false;};
  const armor=(v,p)=>{if(b.armor<v&&b.credits>=p){b.credits-=p;b.armor=v;}};
  if(pistolRound){const r=Math.random();if(r<.4)armor(25,400);else if(r<.65){buy('dart');}else if(r<.85){buy('sting');}else{buy('hammer');}return;}
  if(b.prim){armor(50,1000);if(b.armor<25)armor(25,400);return;}
  const lossy=(M.ls[b.team]||0)>=2;
  if(c>=3900){
    const r=Math.random();
    if(c>=5700&&r<.18)buy(Math.random()<.3?'coil':'longbow');else if(r<.1)buy(Math.random()<.5?'rake':'viper');else if(r<.2&&c>=3200)buy('sparrow');else if(r<.42)buy('lance');else if(r<.7)buy('wraith');else buy(Math.random()<.6?'lance':'saber');
    armor(50,1000);
  }else if(c>=2400&&(lossy||Math.random()<.35)){
    buy(pick(['saber','wasp','breaker','saber']));armor(25,400);
  }else if(c>=1600&&Math.random()<.3){buy('hammer');}
}
