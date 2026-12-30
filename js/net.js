'use strict';
/* ================= ACCOUNTS + CLOUD + SOCIAL + MULTIPLAYER ================= */
/* ---------- accounts (local + private cloud copy) ---------- */
const USERS_KEY='riftline_users_v2';
const CLD=()=>window.RL_P2P&&RL_P2P.on&&window.RL_CLOUD||null;   // site version: a locked copy of the account on public storage servers, so the same ID works on every device
const minPw=()=>CLD()?6:4;                                       // new passwords only: an account that can be opened from anywhere needs a stronger one
const defSettings=()=>({sens:1,adsSens:.85,scopeSens:.5,aimMode:'hold',scopeMode:'hold',autoShop:false,fov:78,vol:70,touch:null,tbs:1,quality:'mid',showFps:false,botAim:.85,divot:false,assist:.7,autoFire:true,keySens:1,invY:false,killBan:true,killSnd:true,killVol:80,dmgNum:true,shake:true,bob:true,foeCol:'red',vmPos:'right',
  xh:{color:'#62d3db',len:7,thick:2,gap:4,outline:true,dot:true,dyn:true}});
const randTag=()=>String(1000+Math.floor(Math.random()*9000));
const defData=()=>({name:'',tag:randTag(),xp:0,coins:500,codes:[],admin:false,giftsGot:[],titles:[],agents:['vega','lumen'],agent:'vega',skins:['default'],skinLv:{},equip:{},
  stats:{m:0,w:0,k:0,d:0,a:0,hs:0,plants:0,defuses:0,aces:0},history:[],map:'dune',diff:'normal',mode:'swift',
  wm:{},am:{},rank:{r:-1,rr:0,peak:-1,placed:0,score:0},cards:['base'],card:'base',title:'rookie',settings:defSettings()});
let store={users:{},current:null,imported:false};
try{const s=JSON.parse(localStorage.getItem(USERS_KEY));if(s&&s.users)store=Object.assign(store,s);}catch(e){}
function saveStore(){try{localStorage.setItem(USERS_KEY,JSON.stringify(store));}catch(e){}}
function normalize(d){
  const D=defData();const n=Object.assign(D,d||{});
  n.stats=Object.assign(defData().stats,n.stats||{});n.rank=Object.assign(defData().rank,n.rank||{});
  n.settings=Object.assign(defSettings(),n.settings||{});n.settings.xh=Object.assign(defSettings().xh,n.settings.xh||{});
  if(!n.settings._sm2){n.settings.scopeMode='hold';n.settings._sm2=1;}
  if(!MAPS[n.map]||MAPS[n.map].noPick)n.map='dune';if(!DIFF[n.diff])n.diff='normal';if(!MODES[n.mode])n.mode='std';
  if(!n.agents.includes(n.agent))n.agent='vega';if(!n.cards.includes('base'))n.cards.unshift('base');
  if(!/^[A-Za-z0-9]{3,5}$/.test(n.tag||''))n.tag=randTag();
  n.wm=n.wm||{};n.am=n.am||{};
  return n;
}
async function hashPw(pw,salt){
  try{const enc=new TextEncoder();const key=await crypto.subtle.importKey('raw',enc.encode(pw),'PBKDF2',false,['deriveBits']);
    const bits=await crypto.subtle.deriveBits({name:'PBKDF2',salt:enc.encode(salt),iterations:60000,hash:'SHA-256'},key,256);
    return 'p'+[...new Uint8Array(bits)].map(b=>b.toString(16).padStart(2,'0')).join('');}
  catch(e){let h=2166136261;const s=salt+':'+pw;for(let k=0;k<3000;k++)for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return 'f'+(h>>>0).toString(16);}
}
const newSalt=()=>Array.from({length:16},()=>Math.floor(Math.random()*36).toString(36)).join('');

const NET={checked:false,db:null,user:null,room:null,uid:null,myPeer:null,lobbyPeers:[],party:null,profile:null,profVer:0,
  friendsData:[],incoming:[],unsubs:[],hitQ:[],tickT:0,lastSent:0,roomState:'off',invites:[],hostSeen:0};
const cloudRef=k=>NET.db.collection('data/users/'+NET.uid).doc('acct_'+k);
const cloudReady=(async function(){
  for(let i=0;i<30&&!(window.claude&&window.claude.use);i++)await sleep(100);
  try{
    if(window.claude&&window.claude.use){
      const [db,user]=await Promise.all([window.claude.use('db'),window.claude.use('user')]);
      if(db&&user){const uid=await user.id();if(uid){NET.db=db;NET.user=user;NET.uid=uid;}}
    }
  }catch(e){NET.db=null;}
  NET.checked=true;setCloudStatus();
  if(NET.db&&accKey){try{const snap=await cloudRef(accKey).get();if(snap.exists){const d=snap.data();const loc=store.users[accKey];
    if(!loc||(d.updated||0)>(loc.updated||0)){store.users[accKey]=JSON.parse(JSON.stringify(d));saveStore();acc=normalize(d.data);store.users[accKey].data=acc;applySettings();if(!$('lobby').hidden)refreshLobby();}}else queueCloud();}catch(e){}}
  if(accKey)netStartSocial();
})();
// reconnect friends/party if the Claude runtime wasn't ready the first time
async function netRetry(){
  if(window.RL_P2P&&RL_P2P.on)return;
  if(!NET.db)NET.dbFails=(NET.dbFails||0)+1;
  try{if(!NET.db&&window.claude&&window.claude.use){const [db,user]=await Promise.all([window.claude.use('db'),window.claude.use('user')]);
    if(db&&user){const uid=await user.id();if(uid){NET.db=db;NET.user=user;NET.uid=uid;setCloudStatus();}}}}catch(e){}
  if(NET.db&&acc&&!NET.socialOn)netStartSocial();
  else if(NET.db&&acc&&NET.roomState==='off'){NET.room=null;netStartRoom();}
  if(typeof renderSocial==='function')renderSocial();
}
setInterval(()=>{if(acc&&(!NET.db||NET.roomState==='off'))netRetry();},10000);
let cloudTimer=null,cloudBusy=false,cloudAgain=false;
function queueCloud(){if(!NET.db||!accKey)return;clearTimeout(cloudTimer);cloudTimer=setTimeout(pushCloud,1500);}
async function pushCloud(){
  if(!NET.db||!accKey)return;if(cloudBusy){cloudAgain=true;return;}
  cloudBusy=true;const rec=store.users[accKey];
  try{await cloudRef(accKey).set(JSON.parse(JSON.stringify(rec)));}catch(e){if(e&&e.code==='quota_exceeded')toast('클라우드 저장 공간이 가득 찼어요');}
  cloudBusy=false;if(cloudAgain){cloudAgain=false;pushCloud();}
  publishProfile();
}
function save(){if(!accKey)return;if(acc&&acc.admin)acc.coins=999999999;const r=store.users[accKey];r.data=acc;r.updated=Date.now();saveStore();queueCloud();const C=CLD();if(C)C.touch(accKey);}
async function fetchRec(k){
  let rec=store.users[k]||null;
  if(NET.db){try{const s=await cloudRef(k).get();if(s.exists){const d=s.data();if(!rec||(d.updated||0)>(rec.updated||0))rec=JSON.parse(JSON.stringify(d));}}catch(e){}}
  return rec;
}
function importLegacy(d){
  if(store.imported)return d;
  try{const o=JSON.parse(localStorage.getItem('riftline_acc_v1'));if(o&&typeof o==='object'){
    d.xp=o.xp||0;d.coins=Math.max(d.coins,o.coins||0);d.skins=Array.from(new Set(d.skins.concat(o.skins||[])));d.agents=Array.from(new Set(d.agents.concat(o.agents||[])));
    d.history=[];if(o.stats)d.stats=Object.assign(d.stats,o.stats);d.equip=o.equip||{};store.imported=true;setTimeout(()=>toast('예전 진행 상황을 이 계정으로 옮겼어요'),600);}}catch(e){}
  return d;
}
async function accSignup(id,pw){
  const k=id.toLowerCase(),C=CLD();if(C){const r=await C.signup(id,pw);if(r!==undefined)return r;}else await Promise.race([cloudReady,sleep(5000)]);
  if(window.RL_SITE&&RL_SITE.on){const r=await RL_SITE.signIn(k,pw,'signup');if(r.err)return r.err;if(r.uid){NET.db=RL_SITE.fs;NET.uid=r.uid;NET.checked=true;setCloudStatus();}}
  const rec=await fetchRec(k);if(rec)return '이미 있는 아이디예요. 로그인해 주세요.';
  const salt=newSalt();const data=importLegacy(defData());data.name=id;
  store.users[k]={id,salt,hash:await hashPw(pw,salt),data,updated:Date.now()};
  doLogin(k);toast(id+'#'+acc.tag+' 계정을 만들었어요');return null;
}
async function accLogin(id,pw){
  const k=id.toLowerCase();if(CLD())return CLD().login(id,pw);await Promise.race([cloudReady,sleep(5000)]);
  if(window.RL_SITE&&RL_SITE.on){const r=await RL_SITE.signIn(k,pw,'login');if(r.err)return r.err;if(r.uid){NET.db=RL_SITE.fs;NET.uid=r.uid;NET.checked=true;setCloudStatus();}}
  const rec=await fetchRec(k);if(!rec)return '없는 아이디예요. 회원가입을 해 주세요.';
  if(await hashPw(pw,rec.salt)!==rec.hash)return '비밀번호가 맞지 않아요.';
  store.users[k]=rec;doLogin(k);return null;
}
function doLogin(k){
  accKey=k;store.current=k;acc=normalize(store.users[k].data);store.users[k].data=acc;
  if(window.RL_P2P&&RL_P2P.on&&RL_P2P.fs){NET.uid=RL_P2P.login(k);NET.db=RL_P2P.fs;NET.checked=true;NET.room=null;NET.roomState='off';}
  saveStore();queueCloud();
  onLoggedIn();if(NET.checked)netStartSocial();
  if(CLD())CLD().start(k);
}
function logout(){const k0=accKey;save();netLeaveParty();netStopSocial();accKey=null;acc=null;store.current=null;saveStore();onLoggedOut();
  if(window.RL_P2P&&RL_P2P.on&&RL_P2P.logout){RL_P2P.logout();NET.db=null;NET.room=null;NET.roomState='off';NET.lobbyPeers=[];}
  if(window.RL_SITE&&RL_SITE.on){RL_SITE.signOut();NET.db=null;NET.uid=null;NET.room=null;NET.roomState='off';NET.lobbyPeers=[];}
  if(CLD())CLD().leave(k0);}
async function changePassword(oldPw,newPw){
  const rec=store.users[accKey];if(await hashPw(oldPw,rec.salt)!==rec.hash)return '지금 비밀번호가 맞지 않아요.';
  if(newPw.length<minPw())return '새 비밀번호는 '+minPw()+'자 이상이어야 해요.';
  if(window.RL_SITE&&RL_SITE.on)await RL_SITE.changePw(accKey,oldPw,newPw);
  const old={salt:rec.salt,hash:rec.hash},salt=newSalt(),hash=await hashPw(newPw,salt);rec.salt=salt;rec.hash=hash;save();if(CLD())CLD().repass(accKey,old);return null;
}
function setCloudStatus(){
  const cs=CLD()&&CLD().status(),on=cs?cs.on:!!NET.db;const t=cs?cs.t:window.RL_P2P&&RL_P2P.on?'이 기기에 저장돼요 · 친구는 서버 없이 직접 연결돼요':!NET.checked?'클라우드 확인 중…':on?(window.RL_SITE&&RL_SITE.on?'클라우드 저장 켜짐 · 다른 기기에서도 이 아이디로 로그인돼요':'클라우드 저장 켜짐 · 같은 Claude 계정이면 다른 기기에서도 이 아이디로 로그인돼요'):'이 기기에만 저장돼요 · 지금은 클라우드를 쓸 수 없어요';
  document.querySelectorAll('.cloudSt').forEach(el=>{el.textContent=t;el.classList.toggle('on',on);});
}
const myNT=()=>acc?acc.name+'#'+acc.tag:'';

/* ---------- public profile + friends (db: players/<uid>) ---------- */
let profTimer=null;
function profileDoc(){
  const p=NET.profile||{friends:[],out:[],dec:[]};
  return {uid:NET.uid,nt:myNT().toLowerCase(),n:acc.name,tg:acc.tag,card:acc.card,title:acc.title,lv:1+Math.floor(acc.xp/1000),rk:acc.rank.r,agent:acc.agent,
    friends:(p.friends||[]).slice(0,200),out:(p.out||[]).slice(0,100),dec:(p.dec||[]).slice(0,100),seen:Date.now(),
    gcUsed:(acc.gcUsed||[]).slice(-50),admin:!!acc.admin,gifts:(NET.gifts||[]).slice(-40),giftTo:[...new Set((NET.gifts||[]).slice(-40).map(g=>g.toNt))]};
}
function publishProfile(now){
  if(!NET.db||!NET.uid||!acc)return;clearTimeout(profTimer);
  profTimer=setTimeout(async()=>{try{NET.profile=profileDoc();await NET.db.doc('players/'+NET.uid).set(NET.profile);}catch(e){}},now?0:800);
  lobbyPresence();
}
async function netStartSocial(){
  if(!NET.db||!NET.uid||!acc||NET.socialOn)return;NET.socialOn=true;
  try{const s=await NET.db.doc('players/'+NET.uid).get();if(s.exists){const d=s.data();NET.profile={friends:d.friends||[],out:d.out||[],dec:d.dec||[]};NET.gifts=Array.isArray(d.gifts)?d.gifts:[];}}catch(e){}
  NET.profile=Object.assign({friends:[],out:[],dec:[]},NET.profile||{});
  publishProfile(true);
  try{
    NET.unsubs.push(NET.db.collection('players').where('out','array-contains',NET.uid).onSnapshot(q=>{NET.incomingRaw=q.docs.map(d=>d.data());recomputeFriends();},()=>{}));
    NET.unsubs.push(NET.db.collection('players').where('friends','array-contains',NET.uid).onSnapshot(q=>{NET.accepted=q.docs.map(d=>d.data());recomputeFriends();},()=>{}));
    NET.unsubs.push(NET.db.collection('players').where('giftTo','array-contains',myNT().toLowerCase()).onSnapshot(q=>applyGifts(q.docs.map(d=>d.data())),()=>{}));
  }catch(e){}
  // fallback poll: requests, accepts and gifts even if live queries are not delivered
  clearInterval(NET.pollT);NET.pollT=setInterval(netPoll,15000);
  netStartRoom();
}
async function netPoll(){if(!NET.db||!NET.socialOn||!acc)return;
  try{const q=await NET.db.collection('players').where('out','array-contains',NET.uid).get();NET.incomingRaw=q.docs.map(d=>d.data());}catch(e){}
  try{const q=await NET.db.collection('players').where('friends','array-contains',NET.uid).get();NET.accepted=q.docs.map(d=>d.data());}catch(e){}
  try{const q=await NET.db.collection('players').where('giftTo','array-contains',myNT().toLowerCase()).get();applyGifts(q.docs.map(d=>d.data()));}catch(e){}
  recomputeFriends();if((M==null||!M.net)&&(!NET._hb||Date.now()-NET._hb>60000)){NET._hb=Date.now();publishProfile(false);}}
function netStopSocial(){clearInterval(NET.pollT);NET.unsubs.forEach(u=>{try{u();}catch(e){}});NET.unsubs=[];NET.socialOn=false;NET.profile=null;NET.friendsData=[];NET.incoming=[];
  if(NET.room)NET.room.presence({u:null,nt:null,st:null}).catch(()=>{});}
function recomputeFriends(){
  const P=NET.profile;if(!P)return;let changed=false;
  // someone accepted my request -> make it mutual on my side
  (NET.accepted||[]).forEach(d=>{if(P.out.includes(d.uid)){P.out=P.out.filter(x=>x!==d.uid);if(!P.friends.includes(d.uid))P.friends.push(d.uid);changed=true;}});
  const before=new Set((NET.incoming||[]).map(d=>d.uid));
  NET.incoming=(NET.incomingRaw||[]).filter(d=>!P.friends.includes(d.uid)&&!(P.dec||[]).includes(d.uid)&&d.uid!==NET.uid);
  NET.incoming.forEach(d=>{if(!before.has(d.uid)&&NET._reqSeen!==undefined&&!NET._reqSeen.has(d.uid)){tone(880,.1,.08,'triangle');setTimeout(()=>tone(1175,.12,.08,'triangle'),110);}});
  NET._reqSeen=new Set(NET.incoming.map(d=>d.uid));
  if(typeof showInvites==='function')showInvites();
  if(changed)publishProfile(true);
  loadFriendDocs();
}
async function loadFriendDocs(){
  const P=NET.profile;if(!P||!NET.db)return;
  const ids=P.friends.slice(0,30);
  if(!ids.length){NET.friendsData=[];renderSocial();return;}
  try{const q=await NET.db.collection('players').where('uid','in',ids).get();NET.friendsData=q.docs.map(d=>d.data());}catch(e){}
  renderSocial();
}
async function netAddFriend(raw){
  if(!NET.db)return '친구 기능은 Claude에서 열었을 때만 쓸 수 있어요.';
  const m=String(raw||'').trim().match(/^(.{1,16})#([A-Za-z0-9]{3,5})$/);if(!m)return '이름#태그 형식으로 적어 주세요. 예: player#1234';
  const nt=(m[1]+'#'+m[2]).toLowerCase();if(nt===myNT().toLowerCase())return '내 이름이에요.';
  let doc=null;try{const q=await NET.db.collection('players').where('nt','==',nt).limit(1).get();if(q.size)doc=q.docs[0].data();}catch(e){return '찾는 중에 문제가 생겼어요. 잠시 뒤 다시 해 보세요.';}
  if(!doc)return nt+' 플레이어를 찾지 못했어요. '+(window.RL_P2P&&RL_P2P.on?'친구가 지금 이 사이트를 켜 둔 상태여야 찾을 수 있어요.':'이름과 태그를 확인해 주세요.');
  if(doc.uid===NET.uid)return '같은 Claude 계정의 게임 계정끼리는 친구가 될 수 없어요. 친구는 자기 Claude 계정으로 열어야 해요.';
  const P=NET.profile;if(P.friends.includes(doc.uid))return '이미 친구예요.';
  if((doc.out||[]).includes(NET.uid)){P.friends.push(doc.uid);}else if(!P.out.includes(doc.uid))P.out.push(doc.uid);
  P.dec=(P.dec||[]).filter(x=>x!==doc.uid);
  publishProfile(true);lobbyEmit('fr',{to:doc.uid});loadFriendDocs();
  return null;
}
function netAccept(uid){const P=NET.profile;if(!P)return;if(!P.friends.includes(uid))P.friends.push(uid);P.out=P.out.filter(x=>x!==uid);publishProfile(true);lobbyEmit('fr',{to:uid});recomputeFriends();}
function netDecline(uid){const P=NET.profile;if(!P)return;P.dec=(P.dec||[]).concat([uid]);publishProfile(true);recomputeFriends();}
function netRemoveFriend(uid){const P=NET.profile;if(!P)return;P.friends=P.friends.filter(x=>x!==uid);publishProfile(true);loadFriendDocs();}

/* ---------- admin gifts: stored on the admin's public profile, claimed by the receiver ---------- */
async function netGift(raw,items){
  if(!acc||!acc.admin)return '관리자만 쓸 수 있어요.';
  if(!NET.db)return '지금은 바로 지급이 안 돼요. 「선물 코드 만들기」로 코드를 만들어 보내 주세요.';
  const m=String(raw||'').trim().match(/^(.{1,16})#([A-Za-z0-9]{3,5})$/);if(!m)return '이름#태그 형식으로 적어 주세요.';
  const nt=(m[1]+'#'+m[2]).toLowerCase();
  let doc=null;try{const q=await NET.db.collection('players').where('nt','==',nt).limit(1).get();if(q.size)doc=q.docs[0].data();}catch(e){return '찾는 중에 문제가 생겼어요.';}
  if(!doc&&nt!==myNT().toLowerCase())return nt+' 플레이어를 찾지 못했어요. Claude 계정 없는 친구면 「선물 코드 만들기」로 보내 주세요.';
  NET.gifts=(NET.gifts||[]).concat([{id:'g'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),toNt:nt,items,from:myNT(),t:Date.now()}]).slice(-40);
  publishProfile(true);if(nt===myNT().toLowerCase())setTimeout(()=>applyGifts([profileDoc()]),300);
  return null;
}
// gifts between players: coins, or a store skin / agent that the sender paid for (already owned -> refunded as coins)
function giftableSkins(){return SKINS.filter(s=>s.id!=='default'&&!s.admin&&!s.bundle&&!s.limited&&s.price>0);}
function giftableAgents(){return AGENTS.filter(a=>a.price>0&&!a.admin&&!a.limited);}
function sanitizePlayerGift(g){const it=g.items||{},o={};
  if(it.coins)o.coins=Math.max(0,Math.min(100000,it.coins|0));
  (it.skins||[]).forEach(x=>{const s=giftableSkins().find(s=>s.id===(x&&x.id));if(!s)return;if(acc.skins.includes(s.id))o.coins=(o.coins||0)+s.price;else (o.skins=o.skins||[]).push({id:s.id,lv:1});});
  (it.agents||[]).forEach(x=>{const a=giftableAgents().find(a=>a.id===x);if(!a)return;if(acc.agents.includes(a.id))o.coins=(o.coins||0)+a.price;else (o.agents=o.agents||[]).push(a.id);});
  return {id:g.id,from:g.from,items:o};}
async function netPlayerGift(toUid,kind,val){
  if(!NET.db)return '지금은 선물을 보낼 수 없어요.';const fd=NET.friendsData.find(d=>d.uid===toUid);if(!fd)return '친구에게만 선물할 수 있어요.';
  let items=null,cost=0;
  if(kind==='coins'){const n=Math.floor(+val||0);if(n<10)return '10 코인 이상 보내 주세요.';if(n>100000)return '한 번에 100000 코인까지 보낼 수 있어요.';items={coins:n};cost=n;}
  else if(kind==='skin'){const s=giftableSkins().find(s=>s.id===val);if(!s)return '선물할 수 없는 스킨이에요.';items={skins:[{id:s.id,lv:1}]};cost=s.price;}
  else if(kind==='agent'){const a=giftableAgents().find(a=>a.id===val);if(!a)return '선물할 수 없는 요원이에요.';items={agents:[a.id]};cost=a.price;}
  else return '선물을 골라 주세요.';
  if(!acc.admin&&acc.coins<cost)return '코인이 모자라요 ('+cost+' 코인 필요).';
  if(!acc.admin)acc.coins-=cost;save();
  NET.gifts=(NET.gifts||[]).concat([{id:'p'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),toNt:String(fd.nt||'').toLowerCase(),items,from:myNT(),t:Date.now(),pg:1}]).slice(-40);
  publishProfile(true);return null;}
function giftText(it){const a=[];if(it.bundle==='champions')return '챔피언 번들';if(it.bundle==='hw26')return '할로윈 번들 + JACK-O';if(it.bundle==='xm26')return '홀리데이 번들';if(it.coins)a.push(it.coins+' 코인');if(it.xp)a.push('XP '+it.xp);(it.agents||[]).forEach(x=>a.push('요원 '+AG(x).name));(it.skins||[]).forEach(x=>a.push('스킨 '+SKIN(x.id).name+(x.lv?' Lv.'+x.lv:'')));
  (it.cards||[]).forEach(x=>a.push('카드 '+CARD(x).name));(it.titles||[]).forEach(x=>{const t=TITLES.find(t=>t.id===x);a.push('칭호 '+(t?t.name:x));});if(it.rank!=null)a.push('랭크 '+rankName(it.rank));if(it.admin)a.push('관리자 권한');return a.join(', ');}
function applyGifts(docs){
  if(!acc)return;const me=myNT().toLowerCase();let got=[];acc.giftsGot=acc.giftsGot||[];
  for(const d of docs||[]){if(!d||!Array.isArray(d.gifts))continue;
    for(const g0 of d.gifts){if(!g0||g0.toNt!==me||acc.giftsGot.includes(g0.id))continue;if(!d.admin&&!g0.pg)continue;const g=d.admin?g0:sanitizePlayerGift(g0);const it=g.items||{};acc.giftsGot.push(g0.id);
      if(it.coins)acc.coins+=Math.max(0,Math.min(1e7,it.coins|0));if(it.xp)acc.xp+=Math.max(0,Math.min(1e7,it.xp|0));
      (it.agents||[]).forEach(x=>{if(AGENTS.some(a=>a.id===x)&&!acc.agents.includes(x))acc.agents.push(x);});
      (it.skins||[]).forEach(x=>{if(!SKINS.some(s=>s.id===x.id))return;if(!acc.skins.includes(x.id))acc.skins.push(x.id);if(x.lv)acc.skinLv[x.id]=Math.max(acc.skinLv[x.id]||1,Math.min(4,x.lv|0));});
      (it.cards||[]).forEach(x=>{if(CARDS.some(c=>c.id===x)&&!acc.cards.includes(x))acc.cards.push(x);});
      (it.titles||[]).forEach(x=>{acc.titles=acc.titles||[];if(TITLES.some(t=>t.id===x)&&!acc.titles.includes(x))acc.titles.push(x);});
      if(it.rank!=null){const r=Math.max(0,Math.min(RANK_MAX,it.rank|0));acc.rank.r=r;acc.rank.peak=Math.max(acc.rank.peak,r);acc.rank.placed=Math.max(acc.rank.placed,5);}
      if(it.admin)acc.admin=true;
      got.push((g.from||'관리자')+' → '+giftText(it));}}
  if(got.length){acc.giftsGot=acc.giftsGot.slice(-300);save();if(typeof refreshLobby==='function'&&!$('lobby').hidden)refreshLobby();got.forEach(t=>toast('🎁 선물 도착: '+t));try{coinSfx();}catch(e){}}
}

/* ---------- the shared lobby: everybody who has the game open ---------- */
const P2=()=>!!(window.RL_P2P&&RL_P2P.on);          // site version: one open server, browser to browser
const nowT=()=>performance.now();
const cleanTxt=(s,n)=>String(s==null?'':s).replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff]/g,'').slice(0,n);
const iClamp=(v,a,b,d)=>{v=Math.round(+v);return isFinite(v)?Math.max(a,Math.min(b,v)):d;};
const isBlocked=u=>!!(acc&&Array.isArray(acc.block)&&acc.block.some(b=>b.u===u));
async function netStartRoom(){
  if(NET.room||NET.roomState==='starting')return;NET.roomState='starting';
  let room=null;try{room=P2()?RL_P2P.lobby:window.claude&&window.claude.use?await window.claude.use('room'):null;}catch(e){room=null;}
  if(!room){NET.roomState='off';renderSocial();socialSoon();return;}
  NET.room=room;NET.roomState='on';NET.lobSig='';NET.online=!P2();
  room.onPeers(ch=>{NET.lobbyPeers=ch.peers;const me=ch.peers.find(p=>p.sameTab);if(me)NET.myPeer=me.peer;if(!P2())NET.online=true;socialSoon();},()=>{NET.roomState='off';renderSocial();});
  if(P2())room.onConnection(on=>{NET.online=on;socialSoon();});
  room.on('inv',m=>{const d=m.data||{};const mine=d.toNt?String(d.toNt).toLowerCase()===myNT().toLowerCase():d.to===NET.uid;if(mine&&!m.sameTab)onInvite(d,m);},()=>{});
  room.on('fr',m=>{const d=m.data||{};if(d.to===NET.uid&&!m.isMe)setTimeout(recomputeFriends,600);},()=>{});
  lobbyPresence();renderSocial();
}
function lobbyPresence(){if(!NET.room||!acc)return;const P=NET.party,inM=!!(M&&!M.ended);
  const d={u:NET.uid,nt:myNT(),card:acc.card,lv:1+Math.floor(acc.xp/1000),rk:acc.rank.r,agent:acc.agent,
    st:inM?(M.net?'game':M.mode.range?'range':'solo'):P?(P.open?'wait':'party'):'lobby',
    pc:P&&!P.open?P.code:null,pn:P?partyMembers().length:0,oc:P&&P.open?P.code:null,om:openAnnounce()};
  const s=JSON.stringify(d);if(s===NET.lobSig)return;NET.lobSig=s;NET.room.presence(d).catch(()=>{NET.lobSig='';});}
function lobbyEmit(t,d,o){if(NET.room)NET.room.emit(t,d,P2()?o:undefined).catch(e=>{if(e&&e.code==='not_permitted')toast('이 화면에서는 보낼 수 없어요. 공유 메뉴에서 편집자로 초대받아야 해요.');});}
function onlineOf(d){if(!d)return null;const uid=typeof d==='string'?d:d.uid,nt=typeof d==='string'?null:String(d.nt||'').toLowerCase();
  return NET.lobbyPeers.find(p=>p.presence&&!p.sameTab&&((nt&&String(p.presence.nt||'').toLowerCase()===nt)||(p.presence.u===uid&&!p.isMe)))||null;}
// everyone else who is here right now (one line per person)
function onlineList(){const seen=new Set(),out=[];for(const p of NET.lobbyPeers){const q=p.presence;if(!q||!q.u||p.sameTab||q.u===NET.uid||seen.has(q.u)||!q.nt||isBlocked(q.u))continue;seen.add(q.u);
  out.push({peer:p.peer,uid:String(q.u).slice(0,40),nt:cleanTxt(q.nt,22),st:q.st,card:q.card,lv:iClamp(q.lv,1,9999,1),rk:iClamp(q.rk,-1,RANK_MAX,-1),agent:q.agent,pc:q.pc,pn:q.pn,oc:q.oc});}return out;}
// open matches that somebody in the lobby is running or getting people for
const okCode=c=>typeof c==='string'&&/^[a-z0-9]{4,8}$/.test(c);
function openRooms(){const m=new Map();for(const p of NET.lobbyPeers){const q=p.presence,o=q&&q.om;if(!o||typeof o!=='object'||p.sameTab||!okCode(o.c)||!MODES[o.m]||isBlocked(q.u))continue;
    const r={c:o.c,m:o.m,mp:MAPS[o.mp]?o.mp:null,w:!!o.w,n:iClamp(o.n,1,10,1),f:iClamp(o.f,0,9,0),s:Array.isArray(o.s)?[iClamp(o.s[0],0,99,0),iClamp(o.s[1],0,99,0)]:null,by:cleanTxt(q.nt,22).split('#')[0],peer:p.peer};
    const old=m.get(r.c);if(!old||r.n>old.n)m.set(r.c,r);}
  return [...m.values()].sort((a,b)=>(b.w-a.w)||(b.n-a.n)||(a.c<b.c?-1:1));}
const netOpenOK=()=>!!(NET.room&&NET.roomState==='on'&&acc);

/* ---------- invites ---------- */
function netInvite(uid){
  if(!NET.party){toast('먼저 파티를 만들어 주세요');return;}
  if(partyMembers().length>=10){toast('자리가 가득 찼어요 (10명)');return;}
  NET.invT=NET.invT||{};if(nowT()-(NET.invT[uid]||-1e9)<8000){toast('방금 불렀어요. 조금만 기다려 주세요');return;}NET.invT[uid]=nowT();
  const on=onlineList().find(d=>d.uid===uid),fd=NET.friendsData.find(d=>d.uid===uid)||(on?{nt:on.nt}:null);
  lobbyEmit('inv',{to:uid,toNt:fd?fd.nt:'',code:NET.party.code,o:NET.party.open?1:0,from:myNT(),mode:(partyCfg()||{}).mode||'std'},on?{to:on.peer}:null);toast((fd?String(fd.nt).split('#')[0]+' 님을 ':'')+'불렀어요');
}
function onInvite(d,m){
  const p=m&&NET.lobbyPeers.find(q=>q.peer===m.peer),u=p&&p.presence&&p.presence.u;if(isBlocked(u))return;
  if(!okCode(d.code)||M&&!M.ended&&M.net)return;
  if(NET.party&&NET.party.code===d.code)return;
  const again=NET.invites.some(i=>i.code===d.code);
  NET.invites=NET.invites.filter(i=>i.code!==d.code);NET.invites.unshift({code:d.code,o:d.o?1:0,u,from:cleanTxt(p&&p.presence&&p.presence.nt||d.from,22),mode:MODES[d.mode]?d.mode:'std',t:Date.now()});
  NET.invites=NET.invites.slice(0,5);showInvites();if(again)return;tone(880,.1,.08,'triangle');setTimeout(()=>tone(1320,.12,.08,'triangle'),110);
}
function netBlock(uid,nt){if(!acc||!uid||uid===NET.uid)return;acc.block=(acc.block||[]).filter(b=>b.u!==uid);acc.block.push({u:uid,n:cleanTxt(nt,22)});acc.block=acc.block.slice(-100);NET.invites=NET.invites.filter(i=>i.u!==uid);
  if(NET.profile&&(NET.profile.friends||[]).includes(uid))netRemoveFriend(uid);save();showInvites();socialSoon();if(typeof voPeersNow==='function')voPeersNow();toast(cleanTxt(nt,22).split('#')[0]+' 님을 차단했어요');}
function netUnblock(uid){if(!acc)return;acc.block=(acc.block||[]).filter(b=>b.u!==uid);save();socialSoon();if(typeof voPeersNow==='function')voPeersNow();}

/* ---------- rooms: a party (by code) or an open match (found through the lobby) ---------- */
const partyCode=()=>Array.from({length:6},()=>'abcdefghjkmnpqrstuvwxyz23456789'[Math.floor(Math.random()*31)]).join('');
const partyPeer=()=>NET.party&&NET.party.me||NET.myPeer;
function partyMembers(){if(!NET.party)return [];return NET.party.room.peers().filter(p=>p.presence&&p.presence.u&&p.presence.since).slice().sort((a,b)=>(a.presence.since-b.presence.since)||(a.peer<b.peer?-1:1));}
// the host is whoever took the role last (hs counts up each time it is handed on), so somebody who comes back never takes a match away from the others
function partyHost(){const m=partyMembers();let h=null,s=0;for(const p of m){const v=+p.presence.hs||0;if(v>s){s=v;h=p;}}return h||m.find(p=>!p.away)||m[0]||null;}
const amHost=()=>{const h=partyHost();return !!h&&h.sameTab;};
const CFG0=()=>({mode:'std',map:acc&&MAPS[acc.map]?acc.map:'dune',diff:acc&&DIFF[acc.diff]?acc.diff:'normal',bots:true});
function partyCfg(){const h=partyHost();return h&&h.presence.cfg&&typeof h.presence.cfg==='object'?h.presence.cfg:NET.party&&NET.party.cfg||null;}
async function netCreateParty(){if(!NET.room){toast(P2()?'온라인 서버에 연결하는 중이에요. 잠시 뒤 다시 눌러 주세요':'친구와 함께하기는 Claude에서 공유받은 사람끼리만 쓸 수 있어요');return;}return netEnter(partyCode(),{create:true});}
async function netJoinParty(code,creating){return netEnter(code,{create:!!creating});}
async function netEnter(code,o){ // o: {create, open, cfg, gp: the party we came with, quiet}
  o=o||{};code=String(code||'').toLowerCase().replace(/[^a-z0-9]/g,'').slice(0,8);if(code.length<4){toast('파티 코드를 확인해 주세요');return false;}
  if(!NET.room||NET.entering)return false;NET.entering=true;
  try{
    await netLeaveParty(true);
    if(P2()&&!o.quiet&&!o.open)toast('파티에 연결하는 중…');
    let pr;try{pr=await (P2()?NET.room.join((o.open?'m-':'p-')+code,{create:!!o.create}):NET.room.join((o.open?'m-':'p-')+code));}
    catch(e){if(!o.quiet)toast(e&&e.code==='not_permitted'?'이 화면에서는 파티에 들어갈 수 없어요':e&&e.code==='no_room'?'그 코드의 파티가 없어요. 코드를 다시 확인해 주세요':e&&e.code==='full'?'자리가 가득 찼어요':e&&e.code==='ver'?'게임 버전이 달라요. 새로고침한 뒤 다시 해 보세요':P2()?'연결하지 못했어요. 인터넷을 확인하고 다시 해 보세요 (학교 와이파이가 막으면 핫스팟)':'파티에 들어가지 못했어요. 잠시 뒤 다시 해 보세요');partySoon();return false;}
    if(!acc){try{await pr.leave();}catch(e){}return false;}
    const old=pr.peers().filter(p=>!p.sameTab),first=!!o.create&&!old.length;
    const since=Math.max(Date.now(),...old.map(p=>(+((p.presence||{}).since)||0)+1)); // later than everyone who is here, whatever my clock says
    NET.party={code,room:pr,since,unsubs:[],open:!!o.open,gp:o.gp||null,me:null,hsTop:0,inT:nowT(),cfg:null};
    const base={u:NET.uid,nt:myNT(),card:acc.card,lv:1+Math.floor(acc.xp/1000),rk:acc.rank.r,agent:acc.agent,team:null,since,st:'party',gp:o.gp||null};
    if(first){base.hs=1;base.cfg=Object.assign(CFG0(),o.cfg||{});}
    await pr.presence(base).catch(()=>{});
    if(!NET.party||NET.party.room!==pr)return false;
    NET.party.unsubs.push(pr.onPeers(onPartyPeers,()=>netRoomGone(pr)));
    ['start','hit','kill','ab','ev','chat'].forEach(t=>NET.party.unsubs.push(pr.on(t,m=>onPartyMsg(t,m),()=>{})));
    NET.invites=NET.invites.filter(i=>i.code!==code);showInvites();chatLog.length=0;NET.inputT=nowT();
    setTimeout(()=>{const P=NET.party;if(!P||P.room!==pr)return;const ms=partyMembers();if(ms.length>10&&ms.findIndex(m=>m.sameTab)>=10){toast('자리가 가득 찼어요 (10명)');netLeaveParty();}},1500);
    lobbyPresence();renderParty();return true;
  }finally{NET.entering=false;}
}
async function netLeaveParty(silent){
  const p=NET.party;if(!p)return;NET.party=null;
  p.unsubs.forEach(u=>{try{u();}catch(e){}});
  if(M&&M.net&&!M.ended){M.ended=true;M=null;showGame(false);}
  if(typeof voUI==='function')voUI();
  try{await p.room.leave();}catch(e){}
  lobbyPresence();if(!silent)renderParty();
}
// the line to everybody else is gone for good: a running match goes on against bots instead of stopping
function netRoomGone(pr){const P=NET.party;if(!P||P.room!==pr)return;
  if(M&&M.net&&!M.ended){toast('인터넷 연결이 끊겨서 봇이랑 이어서 해요');netGoSolo();}else toast(P.open?'온라인 연결이 끊겼어요':'파티 연결이 끊겼어요');
  netLeaveParty();}
function netGoSolo(){if(!M||!M.net)return;M.isHost=true;M.net=false;M.late=null;M.ents.forEach(e=>{if(e!==M.me&&e.kind!=='dummy'){e.peer=null;seatBot(e);}});M.brain.red=newBrain('red');M.brain.blue=newBrain('blue');if(M.core&&M.core.s==='plant-wait')M.core.s='carry';
  if(!M.me.alive&&M.mode.tdm&&!(M.me.respawnT>=0))M.me.respawnT=M.now+2;}
function onPartyPeers(ch){
  const P=NET.party;if(!P)return;
  const me=ch.peers.find(p=>p.sameTab);if(me){P.me=me.peer;if(!P2())NET.myPeer=me.peer;}
  if(typeof voPeers==='function')voPeers(ch);
  let top=0;for(const p of ch.peers){const s=+((p.presence||{}).hs)||0;if(s>top)top=s;}
  if(top>P.hsTop)P.hsTop=top;const c=partyCfg();if(c)P.cfg=c;                           // remembered for whoever comes next
  if(!top&&me&&me.presence&&me.presence.since&&(P.hsTop>0||nowT()-P.inT>2500))netTakeHost(null); // the host is gone and I am next
  if(M&&M.net&&!M.ended){netHostCheck();if(ch.left.length)hostSeats();}
  partySoon();
}
// next in line: people who are in the match first, then whoever came earliest
function netTakeHost(quiet){const P=NET.party;if(!P)return;const ms=partyMembers().filter(m=>m.peer!==quiet&&!m.away),inM=ms.filter(m=>m.presence.mid),L=inM.length?inM:ms;
  if(L[0]&&L[0].sameTab){P.hsTop++;P.cdAt=0;partyPresence({hs:P.hsTop,cfg:P.cfg||CFG0()});}}
function partyPresence(patch){if(NET.party)NET.party.room.presence(patch).catch(()=>{});}
function netSetTeam(t){
  const ms=partyMembers();if(t&&ms.filter(m=>m.presence.team===t&&!m.sameTab).length>=5){toast(TEAMNAME[t]+' 팀이 가득 찼어요 (5명)');return;}
  partyPresence({team:t});setTimeout(renderParty,50);
}
function netSetAgent(a){partyPresence({agent:a});lobbyPresence();}
function netSetCfg(patch){if(!amHost())return;const c=Object.assign({},partyCfg()||CFG0(),patch);partyPresence({cfg:c});setTimeout(renderParty,50);}
/* chat: friends' parties write freely; in open matches, where people don't know each other, everybody picks from these */
const QCHAT=['안녕!','잘 부탁해','A로 가자','B로 가자','도와줘!','여기 적 있어','잠깐 기다려','나이스!','미안','고마워','잘했어! GG'];
function netChat(text){text=String(text||'').trim().slice(0,140);if(!text||!NET.party||NET.party.open)return;NET.party.room.emit('chat',{n:myNT(),t:text}).catch(()=>{});}
function netQuickChat(i){if(!NET.party||!QCHAT[i])return;const t=nowT();if(t-(NET.qcT||-1e9)<900)return;NET.qcT=t;NET.party.room.emit('chat',{q:i}).catch(()=>{});if(M&&M.net&&!M.ended)mchatAdd(myNT(),QCHAT[i]);else addChat(myNT(),QCHAT[i]);}

/* ---------- open matches: find a match that needs people, or open one and let the others find it ---------- */
const OPEN_MODES=['swift','tdm','std','rank'];
const sameKind=(r,m)=>!!MODES[r.m].ranked===!!(MODES[m]||{}).ranked;      // rank points are at stake only for people who asked for a ranked match
const freeHere=()=>onlineList().some(d=>d.st==='lobby');                  // somebody is in the lobby and could come along
function openAnnounce(){const P=NET.party;if(!P||!P.open||!amHost())return null;const run=!!(M&&M.net&&!M.ended),c=partyCfg()||{},n=partyMembers().length;
  return {c:P.code,m:run?M.mode.id:MODES[c.mode]?c.mode:'swift',mp:run?M.map:null,w:run?0:1,n,f:Math.max(0,10-n),s:run&&!M.mode.tdm?[M.score.red,M.score.blue]:null};}
async function netQuick(mode,o){ // o: {gp, need, code}
  o=o||{};if(!netOpenOK()||!NET.online){toast('온라인 서버에 연결하는 중이에요. 잠시 뒤 다시 눌러 주세요');return false;}
  if(NET.quick)return false;NET.quick=true;partySoon();
  try{
    const need=o.need||1,t=nowT();NET.avoid=NET.avoid||{};
    const want=OPEN_MODES.includes(mode)?mode:'swift';
    let L=o.code?[{c:o.code}]:openRooms().filter(r=>r.f>=need&&sameKind(r,want)&&t-(NET.avoid[r.c]||-1e9)>45000).sort((a,b)=>(b.m===want)-(a.m===want));
    for(const r of L.slice(0,3))if(await netEnter(r.c,{open:true,gp:o.gp,quiet:!o.code})){if(typeof onlineEntered==='function')onlineEntered(false,r.m&&r.m!==want?r.m:null);return true;}
    if(o.code){return false;}
    const ok=await netEnter(o.fresh||partyCode(),{open:true,create:true,gp:o.gp,cfg:{mode:want,map:'random',diff:'normal',bots:true}});
    if(ok&&typeof onlineEntered==='function')onlineEntered(true);
    if(!ok&&!o.solo)toast('온라인 판을 열지 못했어요. 인터넷을 확인하고 다시 해 보세요');return ok;
  }finally{NET.quick=false;partySoon();}
}
// a whole party goes together: its host picks the match, everyone follows and stays on one team
function netPartyToOpen(mode){const P=NET.party;if(!P||P.open||!amHost())return;const n=partyMembers().length;if(n>5){toast('온라인 대전에는 한 팀(5명)까지 같이 갈 수 있어요');return;}
  const r=openRooms().find(r=>r.f>=n&&sameKind(r,mode)),code=r?r.c:partyCode(),gp=P.code;
  P.room.emit('start',{go:code,gp,fresh:r?0:1}).catch(()=>{});
  setTimeout(async()=>{if(r)await netQuick(mode,{gp,code});else await netQuick(mode,{gp,fresh:code,need:99});},250);}
async function netLeaveOpen(){const P=NET.party;if(!P||!P.open)return;const gp=P.gp;(NET.avoid=NET.avoid||{})[P.code]=nowT();await netLeaveParty();if(gp&&acc&&!M)await netEnter(gp,{create:true,quiet:true});partySoon();}
// two people who pressed the button at the same moment each opened a match: the one with nobody in it goes over to the other
let mergeT=0;
async function openMerge(P){const t=nowT();if(t-mergeT<5000||t-P.inT<1500)return;const R=openRooms().filter(r=>r.f>0&&r.c!==P.code&&sameKind(r,(partyCfg()||{}).mode)&&(!r.w||r.n>1||r.c<P.code));if(!R.length)return;mergeT=t;
  if(await netEnter(R[0].c,{open:true,gp:P.gp,quiet:true}))return;if(!NET.party&&acc&&!M)netQuick((P.cfg||{}).mode,{gp:P.gp,need:99});}
function openTeams(ms){ // friends stay together, the rest is spread evenly
  const G=new Map();ms.forEach(m=>{const k=m.presence.gp?'g'+m.presence.gp:'p'+m.peer;if(!G.has(k))G.set(k,[]);G.get(k).push(m);});
  const T={red:[],blue:[]};[...G.values()].sort((a,b)=>b.length-a.length||Math.random()-.5).forEach(g=>{const a=T.red.length,b=T.blue.length;let t=a<b?'red':b<a?'blue':Math.random()<.5?'red':'blue';
    if(T[t].length+g.length>5&&T[other(t)].length+g.length<=5)t=other(t);g.forEach(m=>{const u=T[t].length<5?t:other(t);T[u].push(m);});});
  const out=new Map();for(const t in T)T[t].forEach(m=>out.set(m.peer,t));return out;}
let lastOpenMap=null;
function netStart(){
  const P=NET.party;if(!P)return;if(!amHost()){toast('호스트만 시작할 수 있어요');return;}
  const cfg=partyCfg()||CFG0();let ms=partyMembers().slice(0,10);
  const T=P.open?openTeams(ms):null,teamOf=m=>T?T.get(m.peer):m.presence.team;
  if(!P.open){const no=ms.filter(m=>!m.presence.team);if(no.some(m=>m.sameTab)||no.length&&!cfg.bots){toast('모든 사람이 레드나 블루 팀을 골라야 해요');return;}
    const c={red:ms.filter(m=>m.presence.team==='red').length,blue:ms.filter(m=>m.presence.team==='blue').length};no.forEach(m=>{const t=c.red<=c.blue?'red':'blue';c[t]++;m._t=t;});}
  const roster=ms.map(m=>Object.assign({id:'h_'+m.peer,team:teamOf(m)||m._t||'red'},seatPerson(m))),cnt={red:0,blue:0};roster.forEach(r=>r.s5=cnt[r.team]++);
  if(roster.some(r=>r.s5>4)){toast('한 팀은 5명까지예요');return;}
  const bots=[],bot=cfg.bots!==false;
  if(bot){let bi=0;['red','blue'].forEach(t=>{const used=new Set(roster.filter(r=>r.team===t).map(r=>r.agent));const pool=shuffle(AGENTS.filter(a=>!a.special&&!used.has(a.id)).map(a=>a.id));
    for(let i=0;cnt[t]<5;i++){const ag=pool[i%pool.length];bots.push({id:'b'+(bi++),rk:botRank(),agent:ag,team:t,s5:cnt[t]++,name:AG(ag).name,skin:Math.random()<.3?pick(SKINS.filter(s=>!s.admin)).id:'default'});}});}
  if(!bot&&(!cnt.red||!cnt.blue)){toast('봇 없이 하려면 양쪽 팀에 한 명 이상 있어야 해요');return;}
  const maps=Object.keys(MAPS).filter(k=>!MAPS[k].noPick);let map=MAPS[cfg.map]&&!MAPS[cfg.map].noPick?cfg.map:pick(maps.filter(k=>k!==lastOpenMap));lastOpenMap=map;
  const rk=roster.map(r=>r.rk).filter(r=>r!=null&&r>=0),diff=P.open?(rk.length?rankDiff(Math.round(rk.reduce((a,b)=>a+b,0)/rk.length)):'normal'):DIFF[cfg.diff]?cfg.diff:'normal';
  const d={mid:'m'+Date.now().toString(36)+Math.floor(Math.random()*46656).toString(36),mode:MODES[cfg.mode]&&!MODES[cfg.mode].range&&(P.open||!MODES[cfg.mode].ranked)?cfg.mode:'std',map,diff,roster,bots,nb:bot?0:1,host:partyPeer()};
  P.room.emit('start',d).catch(()=>{});
  startNetMatch(d);
}
// what a place in the match knows about the person in it
function seatPerson(m){const p=m.presence;return {peer:m.peer,u:cleanTxt(p.u,40),name:cleanTxt(p.nt||'플레이어',22).split('#')[0].slice(0,16)||'플레이어',tag:cleanTxt(String(p.nt||'').split('#')[1],5),agent:AGENTS.some(a=>a.id===p.agent)?p.agent:'vega',card:cleanTxt(p.card||'base',24),rk:typeof p.rk==='number'?iClamp(p.rk,-1,RANK_MAX,-1):null};}
const cleanSeat=r=>({id:cleanTxt(r.id,40),peer:r.peer?cleanTxt(r.peer,60):null,u:cleanTxt(r.u,40),team:r.team==='blue'?'blue':'red',name:cleanTxt(r.name,16)||'플레이어',tag:cleanTxt(r.tag,5),agent:AGENTS.some(a=>a.id===r.agent)?r.agent:'vega',
  card:cleanTxt(r.card||'base',24),rk:typeof r.rk==='number'?iClamp(r.rk,-1,RANK_MAX,-1):null,s5:iClamp(r.s5,0,9,0),skin:SKINS.some(s=>s.id===r.skin)?r.skin:'default',st:Array.isArray(r.st)?r.st.slice(0,4).map(v=>iClamp(v,0,9999,0)):null});
function startNetMatch(d){
  const P=NET.party;if(!P||!acc||!d||!Array.isArray(d.roster)||!Array.isArray(d.bots)||d.roster.length+d.bots.length>(d.late?11:10))return;
  const me=partyPeer(),mine=d.roster.find(r=>r&&r.peer===me);if(!mine||d.to&&d.to!==me||!MODES[d.mode]||MODES[d.mode].range||!MAPS[d.map])return;
  if(M&&!M.ended&&!(d.late&&M.net))return;
  createMatch({mode:d.mode,map:d.map,diff:DIFF[d.diff]?d.diff:'normal',mid:cleanTxt(d.mid,24),net:{isHost:d.host===me,myId:cleanTxt(mine.id,40),roster:d.roster.map(cleanSeat),bots:d.bots.map(cleanSeat)}});
  M.hostPeer=d.host;M.myAgent=M.me.agent;M.open=!!P.open;M.nb=!!d.nb;M.asked={};M.past={};M.joinRound=1;NET.rsSeen=NET.btSeen=NET.sdSeen=null;NET.rsT=nowT();NET.rsSentV=-1;NET.rsSentT=0;NET.biSig='';NET.sdSent=-1;M.seatV=0;NET.hitQ.length=0;P.cdAt=0;P.played=true;
  if(d.late)lateIn(d);
  partyPresence({st:'game',mid:M.mid,g:null,rs:null,bt:null,bi:null,sd:null,cd:null});lobbyPresence();
  $('invites').querySelectorAll('.rcr').forEach(e=>e.remove());
  if(window.ONB&&ONB.closeBox)ONB.closeBox(true);if(typeof XL!=='undefined'&&XL.on)xlClose(); // the match does not wait for open windows
  enterGameView();if(typeof voPeersNow==='function')voPeersNow();
}

/* ---------- places: every match has ten; a bot keeps a place warm until a person takes it, and takes it back when they leave ---------- */
const entOfPeer=id=>id&&M?M.ents.find(e=>e.peer===id):null;
const statOf=e=>[e.st.k,e.st.d,e.st.a,e.st.hs];
function redrawEnt(e){try{const v=visMap.get(e);if(v){disposeObj(v);visMap.delete(e);}}catch(err){}}
function seatBot(e){ // the bot in this place is driven from here now
  e.kind='bot';e.tx=null;e.drn=null;if(e.drone){e.drone=null;if(e._bodyYaw!=null){e.yaw=e._bodyYaw;e._bodyYaw=null;}}e.ai=newAI(e);e.vx=e.vz=0;e.scoped=false;e.planting=e.defusing=0;if(!e.sec)e.sec=secOf(e);
  if(e.tw){e.tw=null;e.twT=0;}if(e.prim&&!e.ammo[e.prim])giveAmmo(e,e.prim);if(!e.ammo[e.sec])giveAmmo(e,e.sec);e.slot=e.prim?'p':'s';e.reloadT=0;{const ab=AG(e.agent).abil;e.ch={Q:ab.Q.n,E:ab.E.n,C:ab.C?ab.C.n:0};}
  if(!e.alive&&M.mode.tdm&&!(e.respawnT>=0))e.respawnT=M.now+2;
  if(M.phase==='buy'&&e.alive&&!e.prim&&typeof botBuy==='function')try{botBuy(e);}catch(err){}}
// everybody applies the same change: {sid, p: person or bot, b: the state of the body}
function applySeat(d){
  if(!M||!M.net||!d.p)return;const p=cleanSeat(d.p),mine=!!p.peer&&p.peer===partyPeer();let e=entById(d.sid);
  if(mine){ // the bot that kept my place goes, and I am in its body
    const me=M.me;if(!M.late)return;if(e&&e!==me){redrawEnt(e);const i=M.ents.indexOf(e);if(i>=0)M.ents.splice(i,1);}
    me.id=cleanTxt(d.sid,40);me.slot5=p.s5;if(p.st)me.st=Object.assign(me.st,{k:p.st[0],d:p.st[1],a:p.st[2],hs:p.st[3]});if(me.team!==p.team){me.team=p.team;M.ents.forEach(redrawEnt);}takeBody(d.b);return;}
  if(!e){if(M.ents.length>=(M.late?11:10))return;e=newEnt({id:cleanTxt(d.sid,40),team:p.team,slot5:p.s5,agent:p.agent});e.alive=false;M.ents.push(e);}
  if(e===M.me)return;
  const was=e.name,wasBot=!e.peer;if(p.peer)M.ents.forEach(x=>{if(x!==e&&x.peer===p.peer)x.peer=null;});
  e.gone=false;e.peer=p.peer;e.u=p.u;e.name=p.name;e.tag=p.tag;e.card=p.card;e.rk=p.rk;e._g=null;e._shotInit=false;e.ai=null;e.drn=null;
  e.agent=p.agent;redrawEnt(e);
  M.seatV=(M.seatV||0)+1;
  const s=p.st||[0,0,0,0];if(p.peer){e.st={k:s[0],d:s[1],a:s[2],hs:s[3],dmg:0,rk:0};e.dmgFrom={};}
  if(p.peer){e.kind='remote';e.skin='default';e.tx=null;feed('<span class="w">'+esc(p.name)+' 님이 들어왔어요 ('+esc(was)+' 자리)</span>',false);}
  else{e.skin=p.skin;if(M.isHost)seatBot(e);else{e.kind='netbot';e.tx=null;}feed('<span class="w">'+esc(was)+' 님이 나가서 봇이 이어받았어요</span>',false);}
  if(typeof matchAssets==='function')try{matchAssets();}catch(err){}
}
const bodyOf=e=>[r2(e.x),r2(e.y),r2(e.z),r2(e.yaw),Math.round(e.hp),Math.round(e.armor),e.prim||'',e.sec||'',Math.round(e.credits),e.ult,e.alive?1:0];
// I take over the body of the bot that kept my place
function takeBody(b){const me=M.me;M.late=null;M.joinRound=Math.max(1,M.round);
  if(M.mode.tdm){tdmSpawn(me,true);M.specT=0;toast('들어왔어요! 바로 싸우면 돼요');return;}
  if(!Array.isArray(b))return;me.credits=iClamp(b[8],0,CR_MAX,800);me.ult=iClamp(b[9],0,ULT_COST,0);
  const okW=(id,s)=>WEAPONS.some(w=>w.id===id&&w.slot===s&&!w.temp);
  if(b[10]&&M.phase!=='post'&&M.phase!=='end'){me.alive=true;me.deathT=99;me._dv=0;resetStatus(me);me.x=+b[0]||0;me.y=+b[1]||0;me.z=+b[2]||0;me.camY=me.y;me.yaw=+b[3]||0;me.pitch=0;me.hp=iClamp(b[4],1,MHP(me),MHP(me));me.armor=iClamp(b[5],0,50,0);
    me.prim=okW(b[6],'p')?b[6]:null;me.sec=okW(b[7],'s')?b[7]:secOf(me);me.ammo={};if(me.prim)giveAmmo(me,me.prim);giveAmmo(me,me.sec);me.slot=me.prim?'p':'s';const ag=AG(me.agent);me.ch={Q:ag.abil.Q.n,E:ag.abil.E.n,C:ag.abil.C?ag.abil.C.n:0};
    me.spawnProtT=M.now+1.5;M.specT=0;refreshMyVM();toast('봇이 하던 자리를 이어받았어요!');}
  else toast('다음 라운드부터 같이 싸워요');}
const seatTable=()=>M.ents.filter(e=>e.kind!=='dummy'&&!(M.late&&e===M.me)).map(e=>({sid:e.id,out:e.gone?1:0,p:{peer:e===M.me?partyPeer():e.peer||null,u:e===M.me?NET.uid:e.u||'',team:e.team,s5:e.slot5,name:e.name,tag:e===M.me?acc.tag:e.tag||'',agent:e.agent,card:e===M.me?acc.card:e.card||'base',rk:e.rk,skin:e.peer||e===M.me?'default':e.skin,st:statOf(e)}}));
function readSeats(L){if(!Array.isArray(L)||M.isHost)return;const me=partyPeer();for(const d of L.slice(0,11)){if(!d||!d.p)continue;const e=entById(d.sid);if(d.p.peer===me||e===M.me)continue;
    if(d.out){if(e&&!e.gone)seatOut(e);continue;}if(!e||(e.peer||null)!==(d.p.peer||null)||e.gone)applySeat(d);}}
// host: a person left -> a bot goes on in their place
function seatLeave(e){if(M.past&&e.u)M.past[e.u]={st:statOf(e),t:nowT()};
  if(M.nb){netEmit('ev',{type:'out',sid:e.id});seatOut(e);return;}
  const d={type:'sw',sid:e.id,p:{peer:null,team:e.team,s5:e.slot5,name:AG(e.agent).name,agent:e.agent,rk:botRank(),skin:'default'}};applySeat(d);netEmit('ev',d);M.rsV++;}
function seatOut(e){if(!e||e===M.me)return;feed('<span class="w">'+esc(e.name)+' 님이 나갔어요</span>',false);e.alive=false;e.deathT=9;e.gone=true;e.peer=null;M.seatV=(M.seatV||0)+1;}
// host: which place does somebody who comes in now get?
function pickSeat(m){const t=nowT(),held=new Set();for(const k in M.asked)if(k!==m.peer&&t-M.asked[k].t<30000&&!entOfPeer(k))held.add(M.asked[k].sid);
  const free=M.ents.filter(e=>e!==M.me&&!e.peer&&(e.kind==='bot'||e.gone)&&!held.has(e.id)),hum=T=>M.ents.filter(e=>e.team===T&&(e===M.me||e.peer)).length;
  if(!free.length){if(!M.nb||M.ents.length>=10)return null;const T=['red','blue'].map(T=>[T,M.ents.filter(e=>e.team===T).length]).sort((a,b)=>a[1]-b[1])[0];return T[1]<5?{id:'h_'+m.peer,team:T[0],slot5:T[1],neu:1}:null;}
  let T=null;const gp=m.presence.gp;if(gp){const mate=partyMembers().find(q=>q.peer!==m.peer&&q.presence.gp===gp&&(q.sameTab||entOfPeer(q.peer)));if(mate)T=mate.sameTab?M.me.team:entOfPeer(mate.peer).team;}
  if(!T&&!M.open&&m.presence.team)T=m.presence.team;
  if(!T||!free.some(e=>e.team===T)){const r=hum('red'),b=hum('blue'),s=M.score;T=r<b?'red':b<r?'blue':s.red<s.blue?'red':s.blue<s.red?'blue':Math.random()<.5?'red':'blue';if(!free.some(e=>e.team===T))T=other(T);}
  const carry=M.core&&M.core.s==='carry'?M.core.c:null,sc=e=>(e.alive?4:0)+(e.id===carry?-2:0)+(e===M.claude?-9:0)+Math.random();
  return free.filter(e=>e.team===T).sort((a,b)=>sc(b)-sc(a))[0]||null;}
function seatList(s,m){const roster=[Object.assign({id:'_me',team:s.team,s5:s.slot5},seatPerson(m))],bots=[];for(const e of M.ents){if(e.kind==='dummy')continue;const base={id:e.id,team:e.team,s5:e.slot5,name:e.name,agent:e.agent,rk:e.rk,st:statOf(e)};
    if(e===M.me||e.peer)roster.push(Object.assign(base,{peer:e===M.me?partyPeer():e.peer,u:e===M.me?NET.uid:e.u,card:e===M.me?acc.card:e.card,tag:e===M.me?acc.tag:e.tag}));
    else if(!e.gone)bots.push(Object.assign(base,{skin:e.skin}));}
  return {roster,bots};}
// host: keep the places right. Runs twice a second and whenever somebody leaves
function hostSeats(){if(!M||!M.net||M.ended||!M.isHost||!NET.party)return;const ms=partyMembers(),here=new Set(ms.map(m=>m.peer)),t=nowT();
  for(const e of M.ents)if(e.peer&&e!==M.me&&!here.has(e.peer))seatLeave(e);
  for(const m of ms){if(m.sameTab||entOfPeer(m.peer))continue;const a=M.asked[m.peer];if(a&&t-a.t<20000)continue;
    const s=pickSeat(m);if(!s)continue;M.asked[m.peer]={t,sid:s.id,seat:s};const L=seatList(s,m);
    NET.party.room.emit('start',{mid:M.mid,mode:M.mode.id,map:M.map,diff:M.diff,roster:L.roster,bots:L.bots,nb:M.nb?1:0,host:partyPeer(),late:1,to:m.peer,rs:roundStateOut()},P2()?{to:m.peer}:undefined).catch(()=>{});}}
// host: the newcomer has loaded the map -> now they really take the place
function giveSeat(peer){const m=partyMembers().find(q=>q.peer===peer),a=M.asked[peer],have=entOfPeer(peer);if(!m)return;
  if(have){NET.party.room.emit('ev',{mid:M.mid,type:'sw',sid:have.id,p:Object.assign({team:have.team,s5:have.slot5,st:statOf(have)},seatPerson(m)),b:bodyOf(have)},P2()?{to:peer}:undefined).catch(()=>{});return;}
  if(!a){hostSeats();return;}let e=entById(a.sid);
  if(!e&&!a.seat.neu||e&&(e===M.me||e.peer||e.kind!=='bot'&&!e.gone)){a.t=-1e9;hostSeats();return;}
  const u=cleanTxt(m.presence.u,40),past=M.past[u],p=Object.assign({team:a.seat.team,s5:a.seat.slot5,st:past?past.st:null},seatPerson(m));
  const d={type:'sw',sid:a.sid,p,b:e&&!e.gone?bodyOf(e):null};applySeat(d);netEmit('ev',d);M.rsV++;}
// the newcomer's side: watch until the place is ready
function lateIn(d){const rs=d.rs||{},me=M.me;M.late={t:nowT(),n:0};for(const r of d.roster.concat(d.bots)){const e=entById(r&&r.id),s=r&&Array.isArray(r.st)?r.st:null;if(e&&s)e.st=Object.assign(e.st,{k:iClamp(s[0],0,999,0),d:iClamp(s[1],0,999,0),a:iClamp(s[2],0,999,0),hs:iClamp(s[3],0,999,0)});}
  me.alive=false;me.deathT=99;me._dv=99;me.respawnT=-1;{const p=spawnPoint(me);me.x=p[0];me.z=p[1];me.y=0;}
  M.round=iClamp(rs.n,0,99,0);M.atk=rs.atk==='blue'?'blue':'red';M.ot=!!rs.ot;M.resApplied=rs.res?rs.res.n:0;if(['buy','live','planted','post'].includes(rs.ph))M.phase=rs.ph;M.timer=+rs.rem||0;
  if(Array.isArray(rs.sc)){M.score.red=iClamp(rs.sc[0],0,99,0);M.score.blue=iClamp(rs.sc[1],0,99,0);}if(Array.isArray(rs.tk)){M.tdmKills.red=iClamp(rs.tk[0],0,999,0);M.tdmKills.blue=iClamp(rs.tk[1],0,999,0);}
  if(Array.isArray(rs.c)&&!M.mode.tdm)M.core={s:rs.c[0],c:rs.c[1]||null,x:+rs.c[2]||0,z:+rs.c[3]||0,y:0,rem:+rs.c[4]||0,defP:0};
  M.specT=1;setTimeout(()=>{if(M&&M.late){showBarriers(M.phase==='buy');pickSpec(0);}},0);}

/* ---------- messages inside a match ---------- */
const hostMsg=m=>!!m&&(m.local||m.peer===(M&&M.hostPeer)||m.peer===(partyHost()||{}).peer);
const ownMsg=(id,m)=>{if(!m||m.local)return true;const e=entById(id);return !!e&&(e.peer?e.peer===m.peer:hostMsg(m))||hostMsg(m);}; // people speak for themselves, the host for the bots
function onPartyMsg(t,m){
  if(m.sameTab||!NET.party)return;const d=m.data&&typeof m.data==='object'?m.data:{};
  if(t==='chat'){const p=partyMembers().find(q=>q.peer===m.peer);if(!p||isBlocked(p.presence.u))return;const n=cleanTxt(p.presence.nt,24);
    if(d.q!=null){const s=QCHAT[d.q|0],e=M&&M.net&&!M.ended?entOfPeer(m.peer):null;if(s&&!(e&&e.team!==M.me.team))addChat(n,s);return;}
    if(!NET.party.open)addChat(n,cleanTxt(d.t,140));return;}
  if(t==='start'){const h=partyHost();if(!h||h.peer!==m.peer)return;
    if(d.go){if(!NET.party.open&&okCode(d.go)&&(!M||M.ended)){const gp=NET.party.code,go=d.go;if(M)toLobby();setTimeout(async()=>{for(let i=0;i<4;i++){if(await netEnter(go,{open:true,gp,quiet:true}))return;await sleep(900);}toast('온라인 판에 따라가지 못했어요');},d.fresh?1100:150);}return;}
    startNetMatch(d);return;}
  if(!M||!M.net||M.ended||d.mid&&d.mid!==M.mid)return;
  NETH[t](d,m);
}
function netEmit(t,d){
  if(!M||!M.net||!NET.party)return;
  if(t==='hit'){NET.hitQ.push(d);return;}
  NET.party.room.emit(t,Object.assign({mid:M.mid},d)).catch(()=>{});
}
const hasOwn=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const NETH={
  kill:(d,m)=>{if(!ownMsg(d.v,m))return;onKill(d);},
  hit:(d,m)=>{(Array.isArray(d.l)?d.l:[d]).forEach(h=>{if(!h||!ownMsg(h.s,m))return;const t=entById(h.t);if(t&&owned(t))damageEnt(t,clamp(+h.d||0,0,1000),h.h?'head':'body',h.s,hasOwn(h,'w')&&WEAPONS.some(w=>w.id===h.w)||h.w==='rail'?h.w:null,h.a?cleanTxt(h.a,20):null);});},
  ab:(d,m)=>{const c=entById(d.c);if(!c||typeof d.k!=='string'||!hasOwn(ABIL,d.k)||!d.a||typeof d.a!=='object'||!ownMsg(d.c,m))return;try{ABIL[d.k](c,d.a,true);}catch(e){}},
  ev:(d,m)=>{
    if(d.type==='sw'){if(!M.isHost&&hostMsg(m))applySeat(d);return;}
    if(d.type==='out'){if(!M.isHost&&hostMsg(m))seatOut(entById(d.sid));return;}
    if(d.type==='end'){if(!M.isHost&&hostMsg(m)&&!M.ended){if(d.rs)applyRoundState(d.rs);if(M&&!M.ended)endMatchLocal(d.win==='red'||d.win==='blue'?d.win:null);}return;}
    if(!M.isHost)return;
    if(d.type==='rdy'){if(m)giveSeat(m.peer);return;}
    const e=entById(d.by);if(!e||!ownMsg(d.by,m))return;
    if(d.type==='plant'&&M.core&&M.core.s==='carry'&&M.core.c===d.by&&M.phase==='live')setPlant(e,+d.x||0,+d.z||0);
    else if(d.type==='defuse'&&M.core&&M.core.s==='plant')doDefuse(e);
    else if(d.type==='pick')corePick(e);}
};

/* ---------- in-match state sync over presence ---------- */
const PRIMI=id=>id?WEAPONS.findIndex(w=>w.id===id):-1;
function encodeEnt(e){
  const wi=WIDX(curWidOf(e)),si=Math.max(0,SKINS.findIndex(s=>s.id===e.skin));
  const f=(e.alive?1:0)|(e.crouch?2:0)|(e.scoped?4:0)|(e.walking?8:0)|(e.planting>0?16:0)|(e.defusing>0?32:0)|(M.now<e.invisT?64:0)|(e.reloadT>0?128:0)|(e.swingT>0?256:0)|(e.throwT>.5?512:0)|(M.now<(e.dimT||-99)?1024:0);
  const s=e.shotE||{x:0,y:0,z:0};
  return [r2(e.x),r2(e.y),r2(e.z),r2(e._bodyYaw!=null?e._bodyYaw:e.yaw),r2(e._bodyYaw!=null?0:e.pitch),f,wi,si,Math.round(e.hp),Math.round(e.armor),e.shotN,r2(s.x),r2(s.y),r2(s.z),e.ult,Math.round(e.credits),PRIMI(e.prim),PRIMI(e.sec)].concat((e.drone||e.adrone)?[r2((e.drone||e.adrone).x),r2((e.drone||e.adrone).y),r2((e.drone||e.adrone).z)]:[]);
}
function applyEnt(e,g){
  if(!Array.isArray(g)||g.length<14)return;for(let i=0;i<g.length;i++)if(typeof g[i]!=='number'||!isFinite(g[i]))return;
  e.tx=+g[0];e.ty=+g[1];e.tz=+g[2];e.tyaw=+g[3];e.pitch=+g[4];
  const f=g[5]|0;
  const alive=!!(f&1);if(e.alive&&!alive){e.alive=false;e.deathT=0;}else if(!e.alive&&alive&&!e.gone){e.alive=true;e.deathT=99;e.x=e.tx;e.y=e.ty;e.z=e.tz;e.dissolve=null;}
  e.crouch=!!(f&2);e.scoped=!!(f&4);e.walking=!!(f&8);e.planting=f&16?1:0;e.defusing=f&32?1:0;e.invisT=f&64?M.now+.4:-99;e.dimT=f&1024?M.now+.4:-99;
  if(f&256)e.swingT=.2;if(f&512)e.throwT=1;
  const w=WEAPONS[g[6]|0]||WEAPONS[0];
  if(g.length>=18){e.ult=g[14]|0;e.credits=g[15]|0;const p=WEAPONS[g[16]|0],q=WEAPONS[g[17]|0];e.prim=g[16]>=0&&p&&p.slot==='p'?p.id:null;if(g[17]>=0&&q&&q.slot==='s')e.sec=q.id;}
  if(w.temp)e.tw=w.id;else{e.tw=null;if(w.melee)e.slot='k';else if(w.slot==='p'){e.prim=w.id;e.slot='p';}else{e.sec=w.id;e.slot='s';}}
  {const was=e.reloadT>0;e.reloadT=f&128?(e.reloadT>0?e.reloadT:w.reload*.9):0;if(!was&&e.reloadT>0&&typeof reloadSound==='function')reloadSound(e,w,e.reloadT);}
  e.skin=(SKINS[g[7]|0]||SKINS[0]).id;e.hp=+g[8];e.armor=+g[9];
  const sn=g[10]|0;
  if(e.shotN!=null&&e._shotInit&&sn>e.shotN&&e.alive){const n=Math.min(3,sn-e.shotN);const end={x:+g[11],y:+g[12],z:+g[13]};const d=dirFrom(e.tyaw,e.pitch);const mp=muzzlePos(e,d);const slv=skinLvOf(e),sk=slv>=2?SKIN(e.skin):SKIN('default');FXSKIN=sk.id!=='default'?sk.id:null;
    for(let i=0;i<n;i++)tracer(mp,end,sk.tracer||(e.team===M.me.team?0xffd28a:0xff7a9a),1);const s=spatial(listener(),e.x,e.z,60);shotSound(slv>=3?SKIN(e.skin):SKIN('default'),w,s.vol*.9,s.pan,s.d);if(!w.melee&&M.now>=(e.invisT||-99)&&M.now>=(e.dimT||-99))muzzleFx(mp,d,sk.flash);try{if(FXSKIN){skinFx(FXSKIN,'muzzle',mp,d);skinTrail(FXSKIN,mp,end);}impact({x:end.x-d.x*.05,y:end.y-d.y*.05,z:end.z-d.z*.05},false,sk.tracer);}finally{FXSKIN=null;}e.fireAnim=1;if(M.isHost)aiHearShot(e);}
  e.shotN=sn;e._shotInit=true;
  e.drn=g.length>=21?[+g[18],+g[19],+g[20]]:null;
}
function netLerp(e,dt){
  if(e.tx==null)return;
  const d=Math.hypot(e.tx-e.x,e.tz-e.z);
  if(d>5){e.x=e.tx;e.y=e.ty;e.z=e.tz;}
  const k=Math.min(1,dt*14);const px=e.x,pz=e.z;
  e.x+=(e.tx-e.x)*k;e.y+=(e.ty-e.y)*k;e.z+=(e.tz-e.z)*k;e.yaw=lerpAng(e.yaw,e.tyaw,k);
  const sp=Math.hypot(e.x-px,e.z-pz)/Math.max(dt,1e-3);e.aspd+=(sp-e.aspd)*Math.min(1,dt*8);
  e.vx=(e.x-px)/Math.max(dt,1e-3);e.vz=(e.z-pz)/Math.max(dt,1e-3);
  e.cs+=((e.crouch?1:0)-e.cs)*Math.min(1,dt*10);
  if(e.alive&&e.aspd>.8&&Math.abs(e.y-(e._py==null?e.y:e._py))<.05&&M.now>=e.invisT){const mode=e.cs>.5?'crouch':e.aspd>4.2?'run':'walk';e.stepT=(e.stepT||0)-dt;if(e.stepT<=0){e.stepT=mode==='run'?.34:mode==='walk'?.48:.58;footstep(e,mode);}}
  e._py=e.y;
  e.onGround=e.y-groundAt(e.x,e.z,e.y+.1,.3)<.08;
  e.eye=e.crouch?1.12:1.6;
}
function roundStateOut(){
  const C=M.core;
  return {v:M.rsV,n:M.round,ph:M.phase,rem:r2(M.timer),sc:[M.score.red,M.score.blue],atk:M.atk,ot:M.ot?1:0,on:M.otRounds,ls:[M.ls.red,M.ls.blue],half:M.halfThisRound?1:0,
    c:C?[C.s,C.c||'',r2(C.x||0),r2(C.z||0),r2(C.rem||0)]:null,res:M.lastRes?{n:M.lastRes.n,win:M.lastRes.win,why:M.lastRes.why,ls:[M.lastRes.ls.red,M.lastRes.ls.blue],pl:M.lastRes.planted?1:0}:null,
    tk:[M.tdmKills.red,M.tdmKills.blue],win:M.winTeam||null};
}
function applyRoundState(rs){
  if(!rs||typeof rs!=='object'||M.isHost||!Array.isArray(rs.sc))return;
  if(rs.n!==M.round&&rs.n>0){
    M.round=rs.n;M.atk=rs.atk==='blue'?'blue':'red';M.halfThisRound=!!rs.half;M.ot=!!rs.ot;
    clearRoundObjects();try{roundResetEnt(M.me,M.halfThisRound);}catch(err){console.warn('reset',err);}if(M.ot)M.me.credits=5000;M.roundKillsMe=0;M.plantedThisRound=false;
    if(M.late){M.me.alive=false;M.me.deathT=99;M.me._dv=99;}
    M.ents.forEach(e=>{if(e!==M.me&&!e.gone){e.alive=true;e.deathT=99;e.hp=MHP(e);e.dissolve=null;resetStatus(e);}});
    M.phase=rs.ph;onRoundStartLocal();
  }
  if(rs.ph==='live'&&M.phase==='buy')liveStart();
  const prevCore=M.core&&M.core.s;
  M.phase=rs.ph;if(Math.abs(M.timer-rs.rem)>.6)M.timer=rs.rem;
  M.score.red=rs.sc[0];M.score.blue=rs.sc[1];if(rs.on!=null)M.otRounds=rs.on|0;if(Array.isArray(rs.ls)){M.ls.red=rs.ls[0]|0;M.ls.blue=rs.ls[1]|0;}
  if(rs.c){const [s,c,x,z,rem]=rs.c;M.core=M.core||{};
    M.core.s=s;M.core.c=c||null;if(s!=='carry'){M.core.x=x;M.core.z=z;}if(Math.abs((M.core.rem||0)-rem)>.6)M.core.rem=rem;M.core.y=0;
    if(s==='plant'&&prevCore!=='plant'){M.plantedThisRound=true;banner('코어 설치 완료',sideOf(M.me)==='atk'?CORE_TIME+'초 동안 지키세요':'코어를 해제하세요','neu',2);tone(660,.15,.15,'triangle');}
    if(s==='boom'&&prevCore!=='boom'){if(!(window.coreBoom&&coreBoom(M.core.x,0,M.core.z)))burst({x:M.core.x,y:1,z:M.core.z},0xffd9a0,40,1.6);sShot(1.5,.4,2.5);}}
  else M.core=null;
  netRs2(rs);
}
function netRs2(rs){
  if(rs.tk){M.tdmKills.red=rs.tk[0];M.tdmKills.blue=rs.tk[1];}
  if(rs.res&&rs.res.n!==M.resApplied){const r=rs.res;M.lastRes={n:r.n,win:r.win,why:r.why,ls:{red:r.ls[0],blue:r.ls[1]},planted:!!r.pl};onRoundResult(M.lastRes);}
  if(rs.ph==='end'&&!M.ended)endMatchLocal(rs.win||null);
}

/* ---------- the host can change in the middle of a match ---------- */
function netHostCheck(){
  const P=NET.party,h=partyHost();if(!P||!h||!M||!M.net||M.ended)return;
  if(h.presence.mid!==M.mid&&!h.sameTab)return;             // the next host has not finished taking over yet
  if(h.peer===M.hostPeer)return;
  M.hostPeer=h.peer;NET.rsT=nowT();
  if(h.sameTab)netBecomeHost();else if(M.isHost)netStopHost();
}
function netBecomeHost(){
  M.isHost=true;M.asked={};M.brain.red=newBrain('red');M.brain.blue=newBrain('blue');
  M.ents.forEach(e=>{if(e.kind==='netbot')seatBot(e);});
  if(M.core&&M.core.s==='plant-wait')M.core.s='carry';if(M.core&&M.core.defP==null)M.core.defP=0;
  if(M.phase==='pre')M.phase='buy';M.rsV+=1000;NET.rsSentV=-1;NET.biSig='';NET.sdSent=-1;hostSeats();
  if(M.late){const m=partyMembers().find(q=>q.sameTab),s=m&&pickSeat(m);if(s){const d={type:'sw',sid:s.id,p:Object.assign({team:s.team,s5:s.slot5},seatPerson(m)),b:s.neu?null:bodyOf(s)};applySeat(d);netEmit('ev',d);}} // I was still on my way in
}
function netStopHost(){M.isHost=false;NET.rsSeen=NET.btSeen=NET.sdSeen=null;M.ents.forEach(e=>{if(e.kind==='bot'){e.kind='netbot';e.ai=null;e.tx=null;}});}
function netTick(dt){
  if(!M||!M.net||!NET.party)return;
  const t=nowT(),room=NET.party.room;if(t-(NET.tickAt||0)>2000)NET.rsT=t;NET.tickAt=t; // I was the one who slept
  if(!M.ended)netHostCheck();
  // read peers every frame (cheap): people + the host's bots and round
  for(const p of room.peers()){
    if(p.sameTab)continue;const pr=p.presence||{};
    if(pr.mid!==M.mid)continue;
    if(p.peer===M.hostPeer&&!M.isHost){
      if(pr.rs&&pr.rs!==NET.rsSeen){NET.rsSeen=pr.rs;NET.rsT=t;if(!M.ended)applyRoundState(pr.rs);if(!M)return;}
      if(pr.sd&&pr.sd!==NET.sdSeen){NET.sdSeen=pr.sd;if(!M.ended)readSeats(pr.sd);}
      if(Array.isArray(pr.bt)&&Array.isArray(pr.bi)&&pr.bt!==NET.btSeen){NET.btSeen=pr.bt;for(let i=0;i<pr.bi.length&&i<10;i++){const e=entById(pr.bi[i]);if(e&&e.kind==='netbot')applyEnt(e,pr.bt[i]);}}
    }
    if(Array.isArray(pr.g)){const e=entOfPeer(p.peer);if(e&&e!==M.me&&e._g!==pr.g){e._g=pr.g;applyEnt(e,pr.g);}}
  }
  if(M.ended)return netSend(t,dt);
  if(!M.isHost&&t-NET.rsT>(M.now<8?18000:9000)){NET.rsT=t-4000;netTakeHost(M.hostPeer);} // connected, but silent for long: the next in line takes over
  if(M.late&&M.now>.5&&t-M.late.t>900+M.late.n*2500){M.late.n++;netEmit('ev',{type:'rdy'});if(M.late.n>12){toast('들어가지 못했어요. 다른 판을 찾아볼게요');const P=NET.party;netLeaveParty().then(()=>{if(P.open)netQuick('swift',{gp:P.gp});});return;}}
  netSend(t,dt);
}
function netSend(t,dt){
  NET.tickT-=dt;if(NET.tickT>0)return;NET.tickT=P2()?1/15:1/12;
  const patch={mid:M.mid};if(!M.late)patch.g=encodeEnt(M.me);
  if(M.isHost){
    if(M.rsV!==NET.rsSentV||t-NET.rsSentT>250){NET.rsSentV=M.rsV;NET.rsSentT=t;patch.rs=roundStateOut();}
    const B=M.ents.filter(e=>e.kind==='bot'),bi=B.map(e=>e.id),sig=bi.join();if(sig!==NET.biSig){NET.biSig=sig;patch.bi=bi;}patch.bt=B.map(encodeEnt);
    if(M.seatV!==NET.sdSent){NET.sdSent=M.seatV;patch.sd=seatTable();}
  }
  NET.party.room.presence(patch).catch(()=>{});
  if(NET.hitQ.length){const l=NET.hitQ.splice(0,24);NET.party.room.emit('hit',{mid:M.mid,l}).catch(()=>{});}
}
function netAfterMatch(){if(NET.party){partyPresence({st:'party',mid:null,g:null,rs:null,bt:null,bi:null,sd:null});lobbyPresence();renderParty();}else lobbyPresence();}

/* ---------- twice a second: countdown, places, announcements ---------- */
NET.inputT=0;['keydown','pointerdown','mousemove','touchstart','wheel'].forEach(k=>addEventListener(k,()=>{NET.inputT=nowT();},{capture:true,passive:true}));
function netBeat(){
  if(!acc)return;const P=NET.party,t=nowT(),run=!!(M&&M.net&&!M.ended);
  if(run&&M.isHost)hostSeats();
  if(P&&P.open){
    if(!run&&amHost()){ // nobody has to press anything: the countdown starts the match, bots take what is left
      const n=partyMembers().length;if(!P.cdAt){P.cdAt=t+(P.played?20000:freeHere()?15000:4000);P.lastN=n;} // nobody to wait for: start now, whoever comes later takes over a bot
      if(n>P.lastN)P.cdAt=Math.max(P.cdAt,t+8000);if(n>=10)P.cdAt=Math.min(P.cdAt,t+4000);P.lastN=n;
      const left=Math.max(0,Math.ceil((P.cdAt-t)/1000));if(left!==P.cdSent){P.cdSent=left;partyPresence({cd:left});}
      if(n===1&&!P.played&&left>1)openMerge(P);
      if(left<=0&&NET.party===P){P.cdAt=0;netStart();}
    }
    if(t-NET.inputT>(run?120000:240000)){NET.inputT=t;const was=run;toast('오래 움직이지 않아서 온라인 판에서 나왔어요');netLeaveOpen();if(was&&M)toLobby();}
  }
  lobbyPresence();
  if(typeof onlineTick==='function')onlineTick();
}
setInterval(()=>{try{netBeat();}catch(e){if(!netBeat._w){netBeat._w=1;console.error('net',e);}}},500);

/* ---------- a match with other people goes on while this tab is in the background: browsers stop drawing there, so a worker keeps the time ---------- */
let bgW=null,bgT=0;
function bgStep(){if(!document.hidden||!M||!M.net||M.ended)return;const n=nowT(),dt=Math.min(.1,(n-bgT)/1000);if(dt<.02)return;bgT=n;
  for(const f of [()=>updateMatch(dt),()=>netTick(dt),()=>{if(typeof updateFx==='function')updateFx(dt);}])try{f();}catch(e){if(!bgStep._w){bgStep._w=1;console.warn('background',e);}}}
document.addEventListener('visibilitychange',()=>{const on=document.hidden&&!!(M&&M.net&&!M.ended);bgT=nowT();
  if(on&&!bgW)try{bgW=new Worker(URL.createObjectURL(new Blob(['let t=0;onmessage=e=>{clearInterval(t);t=0;if(e.data)t=setInterval(()=>postMessage(0),e.data);};'],{type:'text/javascript'})));bgW.onmessage=bgStep;}catch(e){bgW=null;}
  if(bgW)bgW.postMessage(on?50:0);});
