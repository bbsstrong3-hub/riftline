'use strict';
/* ================= UI ================= */
let touchUI=false,curTab='home',collSub='skin',viewAgent=null,roleF='전체',collW='lance',pvSkin=null,pvLv=0,socOpen=innerWidth>900;
const agIcon=(id,cls)=>{const a=AG(id);return '<i class="'+(cls||'')+'" style="background:'+hex(a.color)+'">'+a.name[0]+'</i>';};
const rankBadge=r=>'<span class="rk" style="color:'+rankColor(r)+'"><i></i>'+esc(rankName(r))+'</span>';

$('setHome').appendChild($('setPanel'));$('setPanel').appendChild($('setCredits'));
/* ---------- small HUD helpers used by the game ---------- */
let bannerT=0,hitmT=0,hurtA=0,flashA=0,toastT=null;
function banner(t,s,cls,dur){$('bT').textContent=t;$('bT').className=cls;$('bS').textContent=s||'';$('banner').classList.add('on');bannerT=dur||2;}
function feed(html,bad){const d=document.createElement('div');d.innerHTML=html;if(bad)d.className='bad';$('feed').prepend(d);while($('feed').children.length>5)$('feed').lastChild.remove();setTimeout(()=>d.remove(),5500);}
function hitMarker(head){const h=$('hitm');h.className=head?'head':'';h.style.opacity=1;hitmT=.14;}
const dmgInds=[];
function damageInd(x,z){const i=document.createElement('i');$('dmg').appendChild(i);dmgInds.push({el:i,x,z,t:1});}
function setHurt(a){hurtA=Math.min(.9,hurtA+a);}
function darkScreen(dur){}
const darkOv=(()=>{const d=document.createElement('div');d.id='darkOv';d.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:6;opacity:0;background:radial-gradient(circle at 50% 50%,rgba(10,0,20,.55) 0,rgba(5,0,12,.96) 32%,#000 70%)';document.body.appendChild(d);return d;})();
function flashScreen(dur){flashA=Math.max(flashA,Math.min(1.4,dur*.55));}
function toast(msg){const t=$('toast');t.textContent=msg;t.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('on'),2400);}
function dmgNumber(t,n,head){
  const v=new THREE.Vector3(t.x,t.y+2,t.z).project(camera);if(v.z>1)return;
  const d=document.createElement('div');d.className='dnum'+(head?' h':'');d.textContent=n;d.style.left=((v.x*.5+.5)*innerWidth+rand(-14,14))+'px';d.style.top=((-v.y*.5+.5)*innerHeight)+'px';
  $('dnums').appendChild(d);setTimeout(()=>d.remove(),800);
}

/* ---------- login ---------- */
let signupMode=false;
function lgMode(su){signupMode=su;$('lgEy').textContent=su?'CREATE ACCOUNT':'ACCOUNT LOGIN';$('lgBtn').textContent=su?'회원가입':'로그인';
  $('lgSwap').textContent=su?'이미 계정이 있나요? 로그인':'계정이 없나요? 회원가입';$('lgPw2Wrap').hidden=!su;$('lgErr').textContent='';$('lgPw').autocomplete=su?'new-password':'current-password';$('lgPw').placeholder=(su?minPw():4)+'자 이상';
  const sg=$('lgSeg');if(sg){[...sg.children].forEach(b=>b.classList.toggle('sel',(b.dataset.su==='1')===su));$('lgSwap').hidden=true;}}   // site version: two clear buttons, because people now also come with an account from another device
if($('lgSeg'))$('lgSeg').addEventListener('click',e=>{const b=e.target.closest('button');if(b)lgMode(b.dataset.su==='1');});
$('lgSwap').addEventListener('click',()=>lgMode(!signupMode));
$('loginForm').addEventListener('submit',async e=>{
  e.preventDefault();initAudio();
  const id=$('lgId').value.trim(),pw=$('lgPw').value;const err=m=>{$('lgErr').textContent=m||'';};
  if(!/^[A-Za-z0-9_]{3,16}$/.test(id))return err('아이디는 영문, 숫자, _ 로 3~16자여야 해요.');
  const mp=signupMode?minPw():4;if(pw.length<mp)return err('비밀번호는 '+mp+'자 이상이어야 해요.');
  if(signupMode&&pw!==$('lgPw2').value)return err('비밀번호 확인이 달라요.');
  $('lgBtn').disabled=true;err(CLD()?(signupMode?'만드는 중이에요…':'계정을 찾는 중이에요…'):NET.checked?'':'클라우드를 확인하는 중이에요…');
  try{const r=signupMode?await accSignup(id,pw):await accLogin(id,pw);err(r);}finally{$('lgBtn').disabled=false;}
});
function onLoggedIn(){
  $('lgPw').value='';$('lgPw2').value='';$('login').hidden=true;$('lobby').hidden=false;
  applySettings();viewAgent=acc.agent;setTab('home');setCloudStatus();
}
// 로그아웃 in the top bar: the first press only arms the button, so nobody drops out by a slip of the finger
let outArm=0;
function outLabel(on){$('outBtn').classList.toggle('arm',on);$('outLbl').textContent=on?'한 번 더!':'로그아웃';}
function askLogout(){if(!acc)return;if(NET.quick||NET.entering){toast('판을 찾는 중이에요. 잠깐 뒤에 눌러 주세요');return;}
  if(outArm){clearTimeout(outArm);outArm=0;outLabel(false);const n=myNT();logout();toast(n+' 로그아웃했어요 · 기록은 그대로 남아 있어요');return;}
  clickSfx();outLabel(true);toast('한 번 더 누르면 로그아웃돼요');outArm=setTimeout(()=>{outArm=0;outLabel(false);},3000);}
if($('outBtn'))$('outBtn').addEventListener('click',askLogout);
function onLoggedOut(){$('lobby').hidden=true;$('login').hidden=false;lgMode(false);$('lgId').focus();}

/* ---------- lobby frame ---------- */
function setTab(t){
  curTab=t;[...$('tabs').children].forEach(b=>b.classList.toggle('sel',b.dataset.tab===t));
  ['home','agents','coll','store','career','set'].forEach(x=>$('tab-'+x).hidden=x!==t);
  $('lobby').classList.toggle('solid',t!=='home'&&t!=='agents');
  if(t==='set')$('setHome').appendChild($('setPanel'));
  refreshLobby();
}
function refreshLobby(){
  if(acc&&acc.admin&&!acc.skins.includes('champions')){acc.skins.push('champions');acc.skinLv.champions=4;save();}
  if(acc&&acc.skins.includes('chiikawa')&&!acc.cards.includes('ck')){acc.cards.push('ck');save();}
  if(acc&&acc.skins.includes('hunter')&&!acc.cards.includes('scout')){grantScout();save();toast('정찰자 세트로 바뀌었어요 · HAMMER 스킨·카드·칭호를 받았어요');} // bought the old 헌터 VIPER skin
  // the 정찰자 set got its knife later: whoever already has the set receives it once
  if(acc&&acc.skins.includes('hunter')&&!acc.giftBali&&typeof ensureWS==='function'){ensureWS();acc.giftBali=1;const h=acc.ws.hunter=acc.ws.hunter||{};if(!h.knife){h.knife=4;acc.equip=acc.equip||{};if(!acc.equip.knife||acc.equip.knife==='default')acc.equip.knife='hunter';toast('정찰자 세트에 발리송이 추가됐어요 · 선물로 받았어요!');}save();}
  if(acc&&acc.agents.includes('jinpung')&&!acc.skins.includes('demon')){acc.skins.push('demon');acc.skinLv=acc.skinLv||{};acc.skinLv.demon=4;save();toast('GALE 세트 · 데몬 단검을 받았어요 · 컬렉션에서 칼에 장착해 보세요');}
  if(acc&&acc.agents.includes('jack')&&!acc.skins.includes('jacko')){acc.skins.push('jacko');acc.skinLv=acc.skinLv||{};acc.skinLv.jacko=4;save();toast('잭오 그림자 스킨을 받았어요 · 컬렉션에서 HAMMER·BREAKER에 장착해 보세요');}
  if(!acc)return;
  renderTop();
  ({home:renderHome,agents:renderAgents,coll:renderColl,store:renderStore,career:renderCareer,set:renderSettings})[curTab]();
  renderSocial();
  updateLobbyStage();
}
$('tabs').addEventListener('click',e=>{const b=e.target.closest('button');if(b){initAudio();clickSfx();setTab(b.dataset.tab);}});
function renderTop(){
  $('accCard').src=cardURL(acc.card,116,44);
  $('accName').innerHTML=esc(acc.name)+'<small>#'+esc(acc.tag)+'</small>';
  $('lvN').textContent='LV '+(1+Math.floor(acc.xp/1000));
  $('accRank').outerHTML='<span class="rk" id="accRank" style="color:'+rankColor(acc.rank.r)+'"><i></i>'+esc(rankName(acc.rank.r))+'</span>';
  $('coins').textContent=acc.admin?'∞':acc.coins;
  $('social').hidden=!socOpen;$('lbMain').classList.toggle('nosoc',!socOpen);
}
$('socBtn').addEventListener('click',()=>{socOpen=!socOpen;renderTop();renderSocial();});
function updateLobbyStage(){
  if(!acc)return;
  if(curTab==='agents'&&viewAgent){setLobbyModels([{agent:viewAgent,wid:acc.equip.lance?'lance':'lance',skin:skinFor('lance')}]);return;}
  const ms=NET.party?partyMembers():[];
  if(ms.length>1){setLobbyModels(ms.slice(0,5).map(m=>({agent:AGENTS.some(a=>a.id===m.presence.agent)?m.presence.agent:'vega',wid:'lance',skin:m.sameTab?skinFor('lance'):'default',team:m.presence.team||null})));}
  else if(CLL&&curTab==='home')setLobbyModels([{agent:acc.agent,wid:'lance',skin:skinFor('lance')},{agent:CLL.agent,wid:'lance',skin:'default'}]);
  else setLobbyModels([{agent:acc.agent,wid:'lance',skin:skinFor('lance')}]);
}

/* ---------- home ---------- */
function renderHome(){
  $('homeCard').innerHTML='<img src="'+cardURL(acc.card,240,320)+'" alt=""><div class="pc-b"><div class="pc-n">'+esc(acc.name)+' <small>#'+esc(acc.tag)+'</small></div><div class="pc-t">'+esc(TITLE(acc.title).name)+'</div>'+
    '<div class="row" style="gap:10px"><span class="lvl"><b>LV '+(1+Math.floor(acc.xp/1000))+'</b></span>'+rankBadge(acc.rank.r)+(acc.rank.r>=0?'<span class="note">'+acc.rank.rr+' RR</span>':'')+'</div></div>';
  if(typeof animCard==='function')animCard($('homeCard'),acc.card,240,320);
  renderClCard();
  const inParty=!!NET.party;
  $('partyBox').hidden=!inParty;renderOnline();
  if(inParty){renderParty(true);return;}
  const modes=['std','swift','rank','tdm','range'];
  $('modeList').hidden=false;
  $('modeList').innerHTML=modes.map(id=>{const m=MODES[id];return '<button data-m="'+id+'" class="'+(acc.mode===id?'sel':'')+'"><b>'+m.name+'</b><small>'+m.desc+'</small></button>';}).join('');
  const md=MODES[acc.mode],on=playOnline();
  let o='';
  if(!on&&!md.range&&!md.ranked)o+='<div class="field"><label for="mapSel">맵</label><select class="tin" id="mapSel">'+Object.keys(MAPS).filter(k=>!MAPS[k].noPick).map(k=>'<option value="'+k+'"'+(acc.map===k?' selected':'')+'>'+MAPS[k].name+' · '+MAPS[k].kr+'</option>').join('')+'<option value="random"'+(acc.map==='random'?' selected':'')+'>무작위</option></select></div>';
  if(!on&&!md.range&&!md.ranked)o+='<div class="field"><label>봇 난이도</label><div class="seg" id="diffSeg">'+Object.keys(DIFF).map(k=>'<button data-d="'+k+'" class="'+(acc.diff===k?'sel':'')+'">'+DIFF[k].name+'</button>').join('')+'</div></div>';
  if(md.ranked)o+='<div class="note">경쟁전은 맵이 무작위이고, '+(on?'빈자리 봇':'봇')+' 실력은 내 랭크에 맞춰져요. '+(acc.rank.placed<3?'배치 경기 '+acc.rank.placed+' / 3':rankName(acc.rank.r)+' · '+acc.rank.rr+' RR')+'</div>';
  if(canOnline())o+='<button class="sb ghost" id="soloChip">'+(soloOn?'🌐 온라인으로 하기':'봇이랑 혼자 하기')+'</button>';
  o+='<button class="sb'+(S().divot?' on':'')+'" id="divotChip">디벗 모드 '+(S().divot?'켜짐':'꺼짐')+'</button>';
  $('modeOpts').innerHTML=o;
  const a=AG(acc.agent);
  $('agentChip').innerHTML='<span class="mono" style="background:'+hex(a.color)+'">'+a.name[0]+'</span><span><b>'+a.name+'</b><small>'+a.role+' · 바꾸기</small></span>';
  renderPlay();
}
/* 플레이 goes online: it finds people, or opens a match that others can walk into. Playing alone with bots is the small switch next to it. */
let soloOn=false,goT=0;
const siteURL=()=>!P2()&&typeof SITE_URL==='string'&&/^https:\/\//.test(SITE_URL)?SITE_URL:'';
const onlineWay=()=>P2()?'here':siteURL()?'site':onlineShown()?'here':'';     // here: this page meets the others itself, site: the open server is at another address
const canOnline=()=>OPEN_MODES.includes(acc.mode)&&!CLL?onlineWay():'';
const playOnline=()=>soloOn?'':canOnline();
function renderPlay(){
  if(!acc||NET.party||curTab!=='home')return;const md=MODES[acc.mode]||MODES.swift,on=playOnline(),b=$('playBtn'),wait=on==='here'&&!!(goT||NET.quick);
  const t=wait?(NET.online?'찾는 중…':'연결하는 중…'):md.range?'입장':on==='site'?'플레이 ↗':'플레이',n=md.range?'':on==='site'?'온라인 서버가 새 창에서 열려요':on?(NET.online?'사람을 찾아 5대5 · 빈자리는 봇이 채워요':'온라인 서버에 연결하는 중…'):CLL?'나 + CLAUDE + 봇 3명 vs 봇 5명':'나 + 봇 4명 vs 봇 5명';
  b.disabled=wait;if(b.textContent!==t)b.textContent=t;if($('playNote').textContent!==n)$('playNote').textContent=n;
}
$('modeList').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;clickSfx();acc.mode=b.dataset.m;save();renderHome();});
$('modeOpts').addEventListener('change',e=>{if(e.target.id==='mapSel'){acc.map=e.target.value;save();}});
$('modeOpts').addEventListener('click',e=>{if(e.target.closest('#divotChip')){setDivot(!S().divot);return;}if(e.target.closest('#soloChip')){clickSfx();soloOn=!soloOn;renderHome();return;}const b=e.target.closest('#diffSeg button');if(!b)return;acc.diff=b.dataset.d;save();renderHome();});
$('agentChip').addEventListener('click',()=>setTab('agents'));
$('playBtn').addEventListener('click',()=>{
  initAudio();
  if(NET.party){netStart();return;}
  const w=playOnline();if(w==='here')goPlay();else if(w==='site'){clickSfx();const a=document.createElement('a');a.href=siteURL();a.target='_blank';a.rel='noopener';a.style.display='none';document.body.append(a);a.click();a.remove();}else playSolo();
});
async function goPlay(){ // the online server answers within a second or two; when it can't be reached at all, nobody is kept waiting for it
  if(goT||NET.quick)return;goT=1;clickSfx();renderPlay();const gone=()=>!acc||!!M||!!NET.party;
  try{
    const t0=nowT();while(!NET.online&&nowT()-t0<6000){await sleep(120);if(gone())return;}
    if(NET.online&&await netQuick(acc.mode,{solo:1})||gone())return;
    toast('온라인에 연결이 안 돼서 이번 판은 봇이랑 해요. 학교 와이파이면 핫스팟으로 해 보세요');playSolo();
  }finally{goT=0;renderPlay();}
}
function playSolo(){
  const md=MODES[acc.mode];
  const maps=Object.keys(MAPS).filter(k=>!MAPS[k].noPick);
  const map=md.ranked||acc.map==='random'?pick(maps):acc.map;
  const diff=md.ranked?rankDiff(acc.rank.r<0?7:acc.rank.r):acc.diff;
  lastSolo={mode:acc.mode,map,diff};if(CLL&&!md.range){lastSolo.withClaude=true;lastSolo.claudeAgent=CLL.agent;}
  createMatch(lastSolo);enterGameView();if(CLL&&!md.range)setTimeout(()=>{if(M&&M.claude)cbAsk('hello','로비에서 같이 있다가 방금 게임을 시작했어. 네 요원은 '+AG(CLL.agent).name+'이고 플레이어는 '+AG(acc.agent).name+'야. 짧게 출발 한마디 해 줘.','가자! 내가 '+AG(CLL.agent).name+'로 뒤 받쳐 줄게');},900);
}
let lastSolo=null;

/* ---------- party panel ---------- */
let partyT=0,partySig='';
function partySoon(){if(partyT)return;partyT=setTimeout(()=>{partyT=0;if(!acc||$('lobby').hidden)return;if(typing($('partyBox'))){partySoon();return;}if(NET.party)renderParty();else if(curTab==='home'){if(!$('partyBox').hidden||$('modeList').hidden)renderHome();else renderOnline();}},140);}
// somebody is writing in this panel right now (Korean letters are put together while typing): don't redraw it under their fingers
let lastKeyT=0;addEventListener('keydown',()=>{lastKeyT=performance.now();},true);
const typing=el=>{const a=document.activeElement;return !!(a&&el&&el.contains(a)&&a.tagName==='INPUT'&&a.type!=='checkbox'&&performance.now()-lastKeyT<1600);};
function keepInputs(el,fn){const a=document.activeElement,vals={};el.querySelectorAll('input[id]').forEach(i=>{if(i.type!=='checkbox')vals[i.id]=i.value;});const fid=a&&el.contains(a)&&a.id?a.id:null;let sel=null;try{if(fid&&a.selectionStart!=null)sel=[a.selectionStart,a.selectionEnd];}catch(e){}
  fn();for(const id in vals){const i=document.getElementById(id);if(i&&vals[id]&&el.contains(i))i.value=vals[id];}if(fid){const i=document.getElementById(fid);if(i){i.focus();if(sel)try{i.setSelectionRange(sel[0],sel[1]);}catch(e){}}}}
function pmRow(m,extra){const p=m.presence,a=AG(AGENTS.some(a=>a.id===p.agent)?p.agent:'vega');return '<div class="pm"><img src="'+cardURL(CARDS.some(c=>c.id===p.card)?p.card:'base',88,34)+'" alt=""><i title="'+a.name+'" style="width:18px;height:18px;display:inline-flex;align-items:center;justify-content:center;font-style:normal;font-size:11px;font-weight:700;color:#0d131a;flex:none;background:'+hex(a.color)+'">'+a.name[0]+'</i><span>'+esc(cleanTxt(p.nt||'플레이어',22))+'</span>'+(extra||'')+'</div>';}
function renderParty(force){
  const box=$('partyBox');if(!NET.party){box.hidden=true;partySig='';if(curTab==='home'&&!$('lobby').hidden&&$('modeList').hidden)renderHome();return;}
  if(curTab!=='home'){return;}
  const ms=partyMembers(),host=partyHost(),cfg=partyCfg()||CFG0(),isHost=amHost();
  const sig=JSON.stringify([NET.party.code,NET.party.open,cfg,isHost,host&&host.peer,ms.map(m=>[m.peer,m.presence.nt,m.presence.team,m.presence.agent,m.presence.card,m.presence.st,m.presence.gp]),chatLog.length,NET.party.open?callList().map(d=>d.uid):0,(NET.profile||{}).friends,(NET.profile||{}).out,acc.agent]);
  if(!force&&sig===partySig&&!box.hidden){partyCd();return;}partySig=sig;
  box.hidden=false;$('onBox').hidden=true;$('modeList').hidden=true;$('modeOpts').innerHTML='';
  keepInputs(box,()=>{box.innerHTML=NET.party.open?openHTML(ms,host,cfg):partyHTML(ms,host,cfg,isHost);});
  const a=AG(acc.agent);$('agentChip').innerHTML='<span class="mono" style="background:'+hex(a.color)+'">'+a.name[0]+'</span><span><b>'+a.name+'</b><small>'+a.role+' · 바꾸기</small></span>';
  const cl=$('chatLog');if(cl)cl.scrollTop=cl.scrollHeight;partyCd();updateLobbyStage();
}
function partyHTML(ms,host,cfg,isHost){
  const me=ms.find(m=>m.sameTab),memberRow=m=>pmRow(m,(m===host?'<em>방장</em>':'')+(m.sameTab?'<em>나</em>':'')+(m.presence.st==='game'?'<em>경기 중</em>':''));
  const col=t=>{const list=ms.filter(m=>m.presence.team===t);let h='<div class="pteam '+t+'"><h4>'+TEAMNAME[t]+' · '+list.length+'/5'+(me&&me.presence.team!==t?'<button class="sb '+t+'" data-team="'+t+'">이 팀으로</button>':'')+'</h4>';
    h+=list.map(memberRow).join('');for(let i=list.length;i<5;i++)h+='<div class="pm empty">'+(cfg.bots?'봇이 채워요':'빈자리')+'</div>';return h+'</div>';};
  const un=ms.filter(m=>!m.presence.team);
  let h='<div class="row" style="justify-content:space-between"><h3>파티 · 코드 <span class="num" style="color:var(--amber)">'+esc(NET.party.code.toUpperCase())+'</span></h3><div class="row"><button class="sb ghost" id="pCopy">코드 복사</button><button class="sb ghost" id="pLeave">나가기</button></div></div>';
  if(isHost&&netOpenOK()&&onlineShown())h+='<div class="onl-go"><button class="sb" id="pOnline">🌐 온라인 대전에 다 같이 가기</button><span class="note">지금 접속한 사람들이랑 붙어요. 우리는 같은 팀이 돼요 (5명까지).</span></div>';
  h+='<div class="party">'+col('red')+col('blue')+'</div>';
  if(un.length)h+='<div class="unassigned">팀을 고르지 않음: '+un.map(m=>esc(cleanTxt(m.presence.nt,22))).join(', ')+(cfg.bots?' · 시작하면 알아서 나눠져요':'')+'</div>';
  h+='<div class="opts">';
  h+='<div class="field"><label>모드</label><div class="seg" id="pMode">'+['std','swift','tdm'].map(k=>'<button data-v="'+k+'" class="'+(cfg.mode===k?'sel':'')+'"'+(isHost?'':' disabled')+'>'+MODES[k].name+'</button>').join('')+'</div></div>';
  h+='<div class="field"><label for="pMap">맵</label><select class="tin" id="pMap"'+(isHost?'':' disabled')+'>'+Object.keys(MAPS).filter(k=>!MAPS[k].noPick).map(k=>'<option value="'+k+'"'+(cfg.map===k?' selected':'')+'>'+MAPS[k].name+'</option>').join('')+'<option value="random"'+(cfg.map==='random'?' selected':'')+'>무작위</option></select></div>';
  h+='<div class="field"><label>봇 난이도</label><div class="seg" id="pDiff">'+Object.keys(DIFF).map(k=>'<button data-v="'+k+'" class="'+(cfg.diff===k?'sel':'')+'"'+(isHost?'':' disabled')+'>'+DIFF[k].name+'</button>').join('')+'</div></div>';
  h+='<label class="ck"><input type="checkbox" id="pBots"'+(cfg.bots?' checked':'')+(isHost?'':' disabled')+'> 빈자리를 봇으로 채우기</label></div>';
  h+='<div class="chat"><div class="chatLog" id="chatLog">'+chatLog.map(c=>'<div><b>'+esc(c.n)+'</b> '+esc(c.t)+'</div>').join('')+'</div><form class="row" id="chatForm"><input class="tin" id="chatIn" maxlength="140" placeholder="파티 채팅" style="flex:1"><button class="sb">보내기</button></form></div>';
  return h;
}
/* ---------- the waiting room of an open match ---------- */
function callList(){const here=new Set(partyMembers().map(m=>m.presence.u));return onlineList().filter(d=>!here.has(d.uid)&&d.st!=='game'&&d.st!=='wait').slice(0,8);}
function openHTML(ms,host,cfg){
  const F=(NET.profile||{}).friends||[],O=(NET.profile||{}).out||[];
  const row=m=>pmRow(m,(m===host?'<em>방장</em>':'')+(m.sameTab?'<em>나</em>':m.presence.gp&&m.presence.gp===NET.party.gp?'<em>우리 파티</em>':'')+(m.sameTab||F.includes(m.presence.u)?'':O.includes(m.presence.u)?'<em>요청함</em>':'<button class="sb ghost" data-fadd="'+esc(m.presence.u)+'">친추</button>'));
  let h='<div class="row" style="justify-content:space-between"><h3>🌐 온라인 대전 · '+esc((MODES[cfg.mode]||MODES.swift).name)+'</h3><button class="sb ghost" id="oLeave">나가기</button></div>';
  h+='<div class="onl-cd"><b id="oCd"></b><span class="note" id="oCdN"></span></div><div class="onl-p">'+ms.map(row).join('')+'</div>';
  const C=callList();if(C.length)h+='<div class="lab">지금 접속한 사람 부르기</div><div class="onl-c">'+C.map(d=>'<button class="sb ghost" data-inv="'+esc(d.uid)+'">'+esc(d.nt.split('#')[0])+' 부르기</button>').join('')+'</div>';
  h+='<div class="onl-c qc">'+QCHAT.slice(0,2).concat(QCHAT.slice(7)).map(t=>'<button class="sb ghost" data-qc="'+QCHAT.indexOf(t)+'">'+t+'</button>').join('')+'</div>';
  if(chatLog.length)h+='<div class="chatLog" id="chatLog">'+chatLog.map(c=>'<div><b>'+esc(c.n)+'</b> '+esc(c.t)+'</div>').join('')+'</div>';
  return h;
}
// the parts that change every second, without drawing the panel again
function partyCd(){const P=NET.party;if(!P||curTab!=='home'||$('lobby').hidden)return;const ms=partyMembers(),host=partyHost(),isHost=amHost(),cfg=partyCfg()||CFG0(),run=!!(host&&host.presence.mid)&&!isHost;const st=(id,t)=>{const e=$(id);if(e&&e.textContent!==t)e.textContent=t;};
  const pb=$('playBtn');
  if(P.open){const cd=host&&host.presence.cd;st('oCd',run?'경기에 들어가는 중…':cd==null?'준비하는 중…':cd+'초 뒤 시작');st('oCdN',run?'지금 하고 있는 판에 봇 대신 들어가요':ms.length+'명 모임 · 모자란 자리는 봇이 채워요 · 음성은 경기에서 우리 팀끼리 들려요');
    pb.disabled=!isHost;st('playBtn',isHost?'지금 시작':'곧 시작해요');st('playNote',isHost?'기다리지 않고 바로 시작할 수 있어요':'');}
  else{pb.disabled=!isHost;st('playBtn',run?'들어가는 중…':isHost?'경기 시작':'방장이 시작해요');st('playNote',ms.length+'/10명 · '+(cfg.bots?'빈자리는 봇':'봇 없음')+' · 친구 목록에서 부르세요');}}
const chatLog=[];
function addChat(n,t){chatLog.push({n,t});if(chatLog.length>40)chatLog.shift();if(M&&M.net&&!M.ended){const me=String(n).toLowerCase()===myNT().toLowerCase();if(!me)mchatAdd(n,t);}else partySoon();}
$('partyBox').addEventListener('click',e=>{
  const t=e.target.closest('[data-team]');if(t){netSetTeam(t.dataset.team);return;}
  if(e.target.id==='pLeave'){netLeaveParty();renderHome();return;}
  if(e.target.id==='oLeave'){netLeaveOpen();renderHome();return;}
  if(e.target.id==='pOnline'){initAudio();netPartyToOpen((partyCfg()||{}).mode);return;}
  const q=e.target.closest('[data-qc]');if(q){netQuickChat(+q.dataset.qc);return;}
  const fa=e.target.closest('[data-fadd]');if(fa){friendAsk(fa.dataset.fadd);return;}
  const iv=e.target.closest('[data-inv]');if(iv){netInvite(iv.dataset.inv);return;}
  if(e.target.id==='pCopy'){copyText(NET.party.code.toUpperCase());return;}
  const m=e.target.closest('#pMode button');if(m){netSetCfg({mode:m.dataset.v});return;}
  const d=e.target.closest('#pDiff button');if(d){netSetCfg({diff:d.dataset.v});return;}
});
$('partyBox').addEventListener('change',e=>{if(e.target.id==='pMap')netSetCfg({map:e.target.value});if(e.target.id==='pBots')netSetCfg({bots:e.target.checked});});
$('partyBox').addEventListener('submit',e=>{e.preventDefault();const i=$('chatIn'),t=i.value.trim().slice(0,140);i.value='';if(!t)return;netChat(t);addChat(myNT(),t);});
function copyText(t){try{navigator.clipboard.writeText(t).then(()=>toast('복사했어요: '+t),()=>toast(t));}catch(e){toast(t);}}

/* ---------- social column ---------- */
function renderSocial(){
  const el=$('social');if(!acc||el.hidden){updateSocCount();return;}
  let h='<div class="soc-h"><b>친구</b><button class="sb ghost closeSoc" id="socClose">닫기</button></div>';
  h+='<button class="myTag" id="myTag" title="눌러서 복사">'+esc(myNT())+'</button>';
  if(window.RL_P2P&&RL_P2P.on&&!NET.db){
    h+='<div class="lab">파티 (코드로 같이 하기)</div>';
    if(NET.party)h+='<div class="row"><span class="num" style="color:var(--amber);font-size:22px;letter-spacing:.15em">'+esc(NET.party.code.toUpperCase())+'</span><span class="note">'+partyMembers().length+'/10명</span><button class="sb ghost" id="sCopyCode">코드 복사</button><button class="sb ghost" id="sLeave">나가기</button></div><p class="note">친구에게 이 코드를 알려주세요. 친구가 이 사이트에서 같은 코드를 넣으면 들어와요.</p>';
    else h+='<div class="row" style="gap:6px"><button class="sb" id="mkParty">파티 만들기</button></div><form class="row" id="joinF" style="gap:6px"><input class="tin" id="joinIn" placeholder="파티 코드" maxlength="8" style="flex:1;text-transform:uppercase"><button class="sb ghost">참가</button></form><p class="note">한 명이 파티를 만들면 코드가 나와요. 친구는 같은 사이트에서 그 코드를 넣고 참가하면 돼요. 최대 10명, 레드와 블루로 나눠요.</p>';
    h+='<p class="note">이 사이트 버전은 친구 목록 없이 파티 코드로 같이 해요. 연결이 안 되면 학교 와이파이 대신 휴대폰 핫스팟으로 해 보세요.</p>';
    setSoc(h);return;}
  if(!NET.db){h+=window.claude?((NET.dbFails||0)>=2?'<p class="note"><b>이 화면에서는 친구·파티를 쓸 수 없어요.</b> Claude에 로그인하지 않은 상태로 링크를 열면 친구 서버가 막혀요.<br>· Claude 계정이 있으면: 이 브라우저에서 claude.ai에 로그인한 뒤 새로고침<br>· 계정 없이 하려면: 사이트판 주소(Netlify)로 들어와서 같이 해요</p><button class="sb ghost" id="sRetry">다시 시도</button>':'<p class="note">친구 서버에 연결하는 중이에요… 자동으로 다시 시도해요.</p><button class="sb" id="sRetry">지금 다시 연결</button>'):'<p class="note">친구와 파티 기능은 Claude 게임 링크에서 쓸 수 있어요.</p>';setSoc(h);return;}
  h+='<form class="row" id="addF" style="gap:6px"><input class="tin" id="addIn" placeholder="이름#태그" maxlength="22" style="flex:1"><button class="sb">추가</button></form><div class="err" id="addErr"></div>';
  if(NET.incoming.length){h+='<div class="lab">받은 친구 요청</div><div class="flist">'+NET.incoming.map(d=>'<div class="fr"><span class="nm">'+esc(d.n+'#'+d.tg)+'<small>LV '+(d.lv||1)+'</small></span><button class="sb" data-acc="'+esc(d.uid)+'">수락</button><button class="sb ghost" data-dec="'+esc(d.uid)+'">거절</button></div>').join('')+'</div>';}
  h+=onlineHTML();
  const fr=NET.friendsData.slice().map(d=>({d,on:onlineOf(d)})).sort((a,b)=>(b.on?1:0)-(a.on?1:0));
  h+='<div class="lab">친구 '+fr.filter(f=>f.on).length+' / '+fr.length+'</div><div class="flist">';
  if(!P2())h+='<div class="fr"><i class="dot on"></i><span class="nm">CLAUDE<small>AI 팀원 봇 · 항상 접속</small></span><button class="sb" data-claude="1">같이 하기</button></div>';
  if(!fr.length)h+='<p class="note">'+(P2()?'위에 있는 사람 옆의 「친추」를 누르거나, 이름#태그로 추가해요.':'이름#태그로 친구를 추가하세요. 친구도 이 게임 링크를 공유받아 열어야 해요.')+'</p>';
  h+=fr.map(({d,on})=>{const p=on?on.presence:{};const ago=d.seen?Math.floor((Date.now()-d.seen)/60000):999;const st=on?stTxt(p):ago<2?'접속 중 · 실시간 연결 안 됨':'오프라인'+(ago<999?' · '+(ago<60?ago+'분':ago<1440?Math.floor(ago/60)+'시간':Math.floor(ago/1440)+'일')+' 전':'');
    let btn='';if(on&&NET.party&&p.pc!==NET.party.code)btn='<button class="sb" data-inv="'+esc(d.uid)+'">초대</button>';
    else if(on&&!NET.party&&okCode(p.oc))btn='<button class="sb" data-oj="'+esc(p.oc)+'">들어가기</button>';
    else if(on&&!NET.party&&p.pc)btn='<button class="sb ghost" data-join="'+esc(p.pc)+'">참가</button>';
    else if(on&&!NET.party)btn='<button class="sb ghost" data-mkinv="'+esc(d.uid)+'">초대</button>';
    return '<div class="fr"><i class="dot '+(on?(p.st==='game'?'game':'on'):'')+'"></i><span class="nm">'+esc(cleanTxt(d.n+'#'+d.tg,22))+'<small>'+st+' · LV '+(d.lv||1)+'</small></span>'+btn+'<button class="sb ghost" data-gift="'+esc(d.uid)+'" title="선물하기">🎁</button><button class="sb ghost" data-rm="'+esc(d.uid)+'" title="친구 삭제">×</button></div>'+(NET.giftFor===d.uid?giftPanelHTML(d):'');}).join('');
  h+='</div>';
  if(fr.some(f=>!f.on&&f.d.seen&&Date.now()-f.d.seen<120000))h+='<p class="note">"실시간 연결 안 됨"인 친구는 게임을 켜 뒀지만 같이 할 수 없는 상태예요. 공유 링크로만 연 사람은 실시간 연결이 막혀요. 게임 주인이 Claude 공유 메뉴에서 그 친구 이메일을 <b>편집자</b>로 초대하면 돼요. 아니면 사이트 버전에서 파티 코드로 같이 해요.</p>';
  if(NET.profile&&(NET.profile.out||[]).length)h+='<p class="note">보낸 친구 요청 '+NET.profile.out.length+'개가 수락을 기다리고 있어요.</p>';
  h+='<div class="lab">파티</div>';
  if(NET.roomState!=='on')h+=(window.claude?'<p class="note">실시간 연결을 쓸 수 없어요. 공유 링크로만 열었다면 같이 하기가 막혀요. 게임 주인이 Claude 공유 메뉴에서 네 이메일을 <b>편집자</b>로 초대해야 해요.</p><button class="sb ghost" id="sRetry">다시 연결</button>':window.RL_SITE&&RL_SITE.on?'<p class="note">온라인 서버에 연결하는 중이에요… 잠시 뒤에도 그대로면 인터넷 연결이나 Firebase 설정을 확인해 주세요.</p>':'<p class="note">이 웹사이트 버전은 혼자 하기용이에요. 계정과 기록은 이 브라우저에 저장돼요. 친구와 같이 하기는 Claude 게임 링크에서 할 수 있어요.</p>');
  else if(NET.party)h+='<div class="row"><span class="num" style="color:var(--amber)">'+(NET.party.open?'온라인 대전':esc(NET.party.code.toUpperCase()))+'</span><span class="note">'+partyMembers().length+'/10명</span><button class="sb ghost" id="sLeave">나가기</button></div>';
  else h+='<div class="row" style="gap:6px"><button class="sb" id="mkParty">파티 만들기</button></div><form class="row" id="joinF" style="gap:6px"><input class="tin" id="joinIn" placeholder="파티 코드" maxlength="8" style="flex:1"><button class="sb ghost">참가</button></form>';
  h+='<p class="note">같이 하려면 친구가 이 게임을 열어 두고 있어야 해요. 최대 10명, 레드와 블루로 나눠요.</p>';
  setSoc(h);
}
function setSoc(h){const el=$('social');updateSocCount();if(el._h===h&&el.firstChild)return;if(typing(el)){socialSoon();return;}el._h=h;keepInputs(el,()=>{el.innerHTML=h;});}
let socT=0;function socialSoon(){if(socT)return;socT=setTimeout(()=>{socT=0;if(!acc)return;if(!$('lobby').hidden){renderSocial();partySoon();}else updateSocCount();},350);}
const stTxt=p=>p.st==='game'?'경기 중':p.st==='wait'?'온라인 대전 기다리는 중':p.st==='party'?'파티 '+iClamp(p.pn,1,10,1)+'/10':p.st==='solo'?'봇이랑 하는 중':p.st==='range'?'훈련장':'로비';
function onlineHTML(){if(NET.roomState!=='on')return '';if(!NET.online)return '<div class="lab">지금 접속한 사람</div><p class="note">온라인 서버에 연결하는 중이에요…</p>';
  const P=NET.profile||{},F=P.friends||[],O=P.out||[],I=new Set((NET.incoming||[]).map(d=>d.uid)),L=onlineList().filter(d=>!F.includes(d.uid)).slice(0,40);
  let h='<div class="lab">지금 접속한 사람 '+(onlineList().length+1)+'명 (나 포함)</div><div class="flist">';
  if(!L.length)h+='<p class="note">'+(onlineList().length?'지금은 친구만 접속해 있어요.':'지금은 나만 있어요. 친구한테 주소를 보내 주세요. 들어오면 여기에 바로 떠요.')+'</p>';
  h+=L.map(d=>{const inv=NET.party&&(d.oc===NET.party.code||d.pc===NET.party.code)?'':NET.party&&d.st!=='game'?'<button class="sb" data-inv="'+esc(d.uid)+'">부르기</button>':!NET.party&&okCode(d.oc)?'<button class="sb" data-oj="'+esc(d.oc)+'">들어가기</button>':!NET.party&&d.st!=='game'?'<button class="sb" data-mkinv="'+esc(d.uid)+'">부르기</button>':'';
    const fb=I.has(d.uid)?'<button class="sb" data-acc="'+esc(d.uid)+'">수락</button>':O.includes(d.uid)?'<span class="note">요청함</span>':'<button class="sb ghost" data-fadd="'+esc(d.uid)+'">친추</button>';
    return '<div class="fr"><i class="dot '+(d.st==='game'?'game':'on')+'"></i><span class="nm">'+esc(d.nt)+'<small>'+stTxt(d)+' · LV '+d.lv+'</small></span>'+inv+fb+'</div>';}).join('');
  return h+'</div>';}
async function friendAsk(uid){const d=onlineList().find(x=>x.uid===uid);if(!d){toast('방금 나간 것 같아요');return;}const r=await netAddFriend(d.nt);toast(r||d.nt.split('#')[0]+' 님에게 친구 요청을 보냈어요');socialSoon();partySoon();}
function giftPanelHTML(d){const k=NET.giftKind||'coins';const tab=(id,n)=>'<button class="sb'+(k===id?'':' ghost')+'" data-gk="'+id+'" type="button">'+n+'</button>';
  let body='';if(k==='coins')body='<input class="tin" id="giftAmt" type="number" min="10" max="100000" value="500" style="flex:1">';
  else{const list=k==='skin'?giftableSkins().map(s=>[s.id,s.name,s.price]):giftableAgents().map(a=>[a.id,a.name,a.price]);body='<select class="tin" id="giftSel" style="flex:1">'+list.map(([id,n,p])=>'<option value="'+esc(id)+'">'+esc(n)+' · '+p+' 코인</option>').join('')+'</select>';}
  return '<div class="giftBox"><div class="row" style="gap:4px">'+tab('coins','코인')+tab('skin','스킨')+tab('agent','요원')+'</div><div class="row" style="gap:6px;margin-top:6px">'+body+'<button class="sb" id="giftSend" type="button">보내기</button></div><p class="note">'+esc(d.n)+'에게 내 코인으로 선물해요. 이미 가진 스킨·요원이면 그 값만큼 코인으로 들어가요. 친구가 게임을 켜면 바로 받아요.</p></div>';}
function updateSocCount(){$('socOn').textContent=NET.friendsData.filter(d=>onlineOf(d)).length+(NET.incoming.length?' · 요청 '+NET.incoming.length:'');}
$('social').addEventListener('click',async e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.id==='socClose'){socOpen=false;renderTop();return;}
  if(b.id==='myTag'){copyText(myNT());return;}
  if(b.id==='sRetry'){toast('다시 연결하는 중…');netRetry();return;}
  if(b.id==='sCopyCode'&&NET.party){copyText(NET.party.code.toUpperCase());return;}
  if(b.dataset.claude){if(NET.party){toast('파티에서는 봇 대신 친구와 같이 해요');return;}startWithClaude();return;}
  if(b.dataset.acc){netAccept(b.dataset.acc);toast('친구가 됐어요');return;}
  if(b.dataset.dec){netDecline(b.dataset.dec);return;}
  if(b.dataset.inv){netInvite(b.dataset.inv);return;}
  if(b.dataset.fadd){friendAsk(b.dataset.fadd);return;}
  if(b.dataset.oj){initAudio();if(await netQuick(null,{code:b.dataset.oj}))setTab('home');return;}
  if(b.dataset.mkinv){await netCreateParty();if(NET.party)netInvite(b.dataset.mkinv);return;}
  if(b.dataset.join){await netJoinParty(b.dataset.join);setTab('home');return;}
  if(b.dataset.gift){NET.giftFor=NET.giftFor===b.dataset.gift?null:b.dataset.gift;NET.giftKind=NET.giftKind||'coins';renderSocial();return;}
  if(b.dataset.gk){NET.giftKind=b.dataset.gk;renderSocial();return;}
  if(b.id==='giftSend'){const k=NET.giftKind||'coins';const v=k==='coins'?$('giftAmt').value:$('giftSel').value;const err=await netPlayerGift(NET.giftFor,k,v);if(err){toast(err);return;}initAudio();coinSfx();const fd=NET.friendsData.find(d=>d.uid===NET.giftFor);toast('🎁 '+(fd?fd.n:'친구')+'에게 선물을 보냈어요');NET.giftFor=null;renderSocial();renderTop();return;}
  if(b.dataset.rm){if(b.dataset.armed){netRemoveFriend(b.dataset.rm);}else{b.dataset.armed='1';b.textContent='삭제?';setTimeout(()=>{b.dataset.armed='';b.textContent='×';},2500);}return;}
  if(b.id==='mkParty'){await netCreateParty();setTab('home');return;}
  if(b.id==='sLeave'){if(NET.party&&NET.party.open)netLeaveOpen();else netLeaveParty();setTab('home');return;}
});
$('social').addEventListener('submit',async e=>{
  e.preventDefault();
  if(e.target.id==='addF'){const r=await netAddFriend($('addIn').value);const er=$('addErr');if(er)er.textContent=r||'';if(!r){toast('친구 요청을 보냈어요');$('addIn').value='';}}
  if(e.target.id==='joinF'){await netJoinParty($('joinIn').value);setTab('home');}
});
function bellCount(){return (NET.incoming||[]).length+(NET.invites||[]).length;}
function updBell(){const n=bellCount(),b=$('bellN');if(!b)return;b.hidden=!n;b.textContent=n>9?'9+':n;}
$('bellBtn').addEventListener('click',()=>{initAudio();NET.frLater=new Set();if(!bellCount()){toast('새 알림이 없어요');return;}showInvites();});
function showInvites(){setTimeout(updBell,0);
  const fr=(NET.incoming||[]).filter(d=>!(NET.frLater||new Set()).has(d.uid)).slice(0,3).map(d=>'<div class="inv frq"><div><b>'+esc((d.n||'')+'#'+(d.tg||''))+'</b> 님이 친구 요청을 보냈어요 <small>LV '+(d.lv||1)+'</small></div><div class="row"><button class="sb" data-fa="'+esc(d.uid)+'">수락</button><button class="sb ghost" data-fd="'+esc(d.uid)+'">거절</button><button class="sb ghost" data-fl="'+esc(d.uid)+'">나중에</button></div></div>').join('');
  const r=NET.rec&&!(M&&!M.ended)?'<div class="inv rcr"><div>🌐 <b>'+esc(NET.rec.by)+'</b> 님이 같이 할 사람을 찾고 있어요</div><div class="note">온라인 대전 · '+esc(MODES[NET.rec.m].name)+' · '+NET.rec.n+'/10명</div><div class="row"><button class="sb" data-rj="'+esc(NET.rec.c)+'">들어가기</button><button class="sb ghost" data-rn="'+esc(NET.rec.c)+'">나중에</button></div></div>':'';
  $('invites').innerHTML=r+fr+NET.invites.map(i=>'<div class="inv"><div><b>'+esc(i.from)+'</b> 님이 '+(i.o?'온라인 대전에':'파티에')+' 초대했어요 · '+esc((MODES[i.mode]||MODES.std).name)+'</div><div class="row"><button class="sb" data-ia="'+esc(i.code)+'">수락</button><button class="sb ghost" data-id="'+esc(i.code)+'">거절</button>'+(i.u?'<button class="sb ghost" data-ib="'+esc(i.code)+'">차단</button>':'')+'</div></div>').join('');
}
$('invites').addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.ia){const i=NET.invites.find(i=>i.code===b.dataset.ia);if(!i)return;if(M&&!M.ended&&M.net){toast('경기가 끝나면 들어갈 수 있어요');return;}if(M)toLobby();initAudio();if(await netEnter(i.code,{open:!!i.o}))setTab('home');else{NET.invites=NET.invites.filter(x=>x!==i);showInvites();}}
  else if(b.dataset.ib){const i=NET.invites.find(i=>i.code===b.dataset.ib);if(i)netBlock(i.u,i.from);}
  else if(b.dataset.rj){const c=b.dataset.rj;NET.rec=null;showInvites();initAudio();if(await netQuick(null,{code:c}))setTab('home');}
  else if(b.dataset.rn){(NET.recNo=NET.recNo||new Set()).add(b.dataset.rn);NET.rec=null;showInvites();}
  else if(b.dataset.id){NET.invites=NET.invites.filter(i=>i.code!==b.dataset.id);showInvites();}
  else if(b.dataset.fa){netAccept(b.dataset.fa);toast('친구가 됐어요');initAudio();coinSfx();showInvites();}
  else if(b.dataset.fd){netDecline(b.dataset.fd);toast('친구 요청을 거절했어요');showInvites();}
  else if(b.dataset.fl){(NET.frLater=NET.frLater||new Set()).add(b.dataset.fl);showInvites();toast('친구 창에서 언제든 수락할 수 있어요');}});

/* ---------- online: one open server for everybody who has the game open ---------- */
// the card shows wherever people can really be reached: the site version always, the Claude version for people who were given access
const onlineShown=()=>P2()||NET.roomState==='on';
function onlineEntered(made,m){toast(!made?(m?MODES[m].name+' 판에 사람이 있어서 거기로 들어왔어요!':'온라인 판에 들어왔어요!'):freeHere()?'새 판을 열었어요. 접속한 사람들을 부르는 중이에요!':'지금은 봇이랑 먼저 시작해요. 누가 오면 봇 자리로 바로 들어와요!');if(curTab!=='home')setTab('home');else renderHome();}
let wayWas=null; // Claude's room answers a moment after the home screen is drawn: draw the choices again then
function renderOnline(){const b=$('onBox');if(!b||!acc||curTab!=='home')return;renderPlay();if(NET.party){b.hidden=true;return;}
  const w=onlineWay(),was=wayWas;wayWas=w;if(was!=null&&was!==w&&!$('modeList').hidden){renderHome();return;}let h='';
  if(w==='site')h='<div class="onl-h"><b>🌐 온라인</b><span class="note">「플레이」를 누르면 누구나 들어와서 만나는 온라인 서버가 새 창에서 열려요. 계정은 거기서 새로 만들어요.</span></div><div class="row"><a class="sb" href="'+esc(siteURL())+'" target="_blank" rel="noopener">온라인 서버로 가기 ↗</a><button class="sb ghost" id="onShare">🔗 친구한테 보낼 주소 복사</button></div>';
  else if(w!=='here'){if(window.claude)h='<div class="onl-h"><b>🌐 온라인</b></div>'+(acc.admin?'<div class="row"><button class="sb ghost" id="onSite">🌐 온라인 서버 만들기</button><span class="note">Claude 안에서는 초대받은 사람끼리만 만나요. 사이트로 올리면 그 주소에 들어온 사람 모두가 한 서버에서 만나고, 음성도 돼요.</span></div>':'<p class="note">Claude 안에서는 초대받은 사람끼리만 만날 수 있어요. 누구나 만나는 온라인 서버는 사이트 버전 주소에서 열려요. 게임 주인에게 주소를 물어보세요.</p>');}
  else{const n=onlineList().length+1,R=openRooms().slice(0,4);
    h='<div class="onl-h"><b>🌐 온라인</b><span class="onl-n"><i class="dot'+(NET.online?' on':'')+'"></i>'+(NET.online?'지금 '+n+'명 접속 중':'온라인 서버에 연결하는 중…')+'</span>'+(P2()&&location.protocol==='https:'?'<button class="sb ghost" id="onShare">🔗 친구한테 보낼 주소 복사</button>':'')+'</div>';
    if(R.length)h+='<div class="onl-r">'+R.map(r=>'<div class="fr"><i class="dot '+(r.w?'on':'game')+'"></i><span class="nm">'+esc(MODES[r.m].name)+(r.mp?' · '+esc(MAPS[r.mp].name):'')+'<small>'+(r.w?'사람 모으는 중':'경기 중'+(r.s?' '+r.s[0]+' : '+r.s[1]:''))+' · 사람 '+r.n+'명 · '+esc(r.by)+'</small></span><button class="sb" data-oj="'+esc(r.c)+'"'+(r.f>0?'':' disabled')+'>'+(r.f>0?'들어가기':'가득 참')+'</button></div>').join('')+'</div>';
    if(!NET.online&&P2()&&nowT()>25000)h+='<p class="note">연결이 오래 걸리고 있어요. 학교나 회사 와이파이가 막는 걸 수 있으니 휴대폰 핫스팟으로 해 보세요. 그동안 봇이랑은 할 수 있어요.</p>';
    if(!P2()&&acc.admin)h+='<div class="row"><button class="sb ghost" id="onSite">🌐 온라인 서버 만들기</button><span class="note">지금은 Claude에 초대받은 사람끼리만 만나요. 사이트로 올리면 누구나 만나고, 음성도 돼요.</span></div>';}
  b.hidden=!h;if(b._h!==h){b._h=h;b.innerHTML=h;}}
$('onBox').addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;initAudio();
  if(b.dataset.oj){await netQuick(null,{code:b.dataset.oj});return;}
  if(b.id==='onShare'){clickSfx();const u=siteURL()||location.origin+location.pathname,ok=()=>toast('주소를 복사했어요. 친구한테 붙여넣어 보내세요!');try{navigator.clipboard.writeText(u).then(ok,()=>copyText(u));}catch(err){copyText(u);}return;}
  if(b.id==='onSite'){storePg='code';setTab('store');const d=$('siteDl');if(d)d.scrollIntoView({block:'center'});}});
// called twice a second by net.js
function onlineTick(){
  if(!$('lobby').hidden){if(NET.party)partyCd();else if(!NET.online)renderOnline();}
  // somebody opened a match and needs people
  const busy=NET.party||NET.quick||NET.entering||M&&M.net||!$('login').hidden||S().recruit===false,av=NET.avoid||{};
  const r=busy?null:openRooms().find(r=>r.w&&r.f>0&&!(NET.recNo&&NET.recNo.has(r.c))&&nowT()-(av[r.c]||-1e9)>45000)||null,was=NET.rec;
  if((r&&r.c+r.n)!==(was&&was.c+was.n)){NET.rec=r;if(!(M&&!M.ended))showInvites();
    if(r&&(NET.recHeard=NET.recHeard||new Set())&&!NET.recHeard.has(r.c)){NET.recHeard.add(r.c);if(M&&!M.ended){if(!M.mode.tut)toast('🌐 '+r.by+' 님이 온라인 판을 열었어요 · ESC 메뉴에서 들어갈 수 있어요');}else{tone(740,.1,.07,'triangle');setTimeout(()=>tone(1110,.14,.07,'triangle'),120);}}}
  if(!$('over').hidden&&NET.party&&NET.party.open){const h=partyHost(),cd=h&&h.presence.cd,t='계속하기'+(cd!=null?' · '+cd+'초':'');if($('againBtn').textContent!==t)$('againBtn').textContent=t;const ey=$('ovEy'),e2=ey.textContent.split(' · ')[0]+(cd!=null?' · 다음 판까지 '+cd+'초':'');if(ey.textContent!==e2)ey.textContent=e2;}
  if(!$('pause').hidden)pauseNet(false);
}
/* in the match menu: who is here (add as a friend, mute, block), or the way from a bot match to the others */
const pNet=document.createElement('div');pNet.id='pNet';$('pauseNote').after(pNet);
function pauseNet(force){if(!M)return;let h='';
  if(M.net){const ms=partyMembers().filter(m=>!m.sameTab),F=(NET.profile||{}).friends||[],O=(NET.profile||{}).out||[];
    h='<div class="lab">같이 하는 사람 '+(ms.length+1)+'명</div>'+(ms.length?'<div class="flist">'+ms.map(m=>{const p=m.presence,e=entOfPeer(m.peer),mu=VO.muted.has(m.peer),bl=isBlocked(p.u);return '<div class="fr"><i class="dot" style="background:'+(e?e.team===M.me.team?'var(--ally)':'var(--foe)':'#59636b')+'"></i><span class="nm">'+esc(cleanTxt(p.nt,22))+'<small>'+(e?e.team===M.me.team?'우리 팀':'상대 팀':'들어오는 중')+(VO.pcs.has(m.peer)?' · 음성 연결됨':'')+'</small></span>'+
      (F.includes(p.u)?'':O.includes(p.u)?'<span class="note">요청함</span>':'<button class="sb ghost" data-pf="'+esc(p.u)+'">친추</button>')+'<button class="sb ghost" data-pm="'+esc(m.peer)+'" title="이 사람 소리 끄기">'+(mu?'🔇 꺼짐':'🔊')+'</button><button class="sb ghost" data-pb="'+esc(p.u)+'" data-n="'+esc(cleanTxt(p.nt,22))+'">'+(bl?'차단됨':'차단')+'</button></div>';}).join('')+'</div>':'<p class="note">지금은 나머지가 다 봇이에요. 누가 들어오면 봇이랑 바뀌어요.</p>')+
      '<div class="row"><button class="sb'+(VO.on?'':' ghost')+'" data-pv="1">'+(VO.on?'🎤 음성 끄기':'🎤 음성 켜기')+'</button></div>';}
  else if(onlineShown()&&!M.mode.tut){const R=openRooms().filter(r=>r.f>0).slice(0,3);h=R.length?'<div class="lab">🌐 온라인 판으로 가기</div><div class="flist">'+R.map(r=>'<div class="fr"><i class="dot '+(r.w?'on':'game')+'"></i><span class="nm">'+esc(MODES[r.m].name)+'<small>'+(r.w?'사람 모으는 중':'경기 중')+' · 사람 '+r.n+'명 · '+esc(r.by)+'</small></span><button class="sb" data-oj="'+esc(r.c)+'">들어가기</button></div>').join('')+'</div>':'';}
  if(force||pNet._h!==h){pNet._h=h;pNet.innerHTML=h;}}
pNet.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.pf){await friendAsk(d.pf);pauseNet(true);}else if(d.pm){voMute(d.pm);pauseNet(true);}
  else if(d.pb){if(isBlocked(d.pb))netUnblock(d.pb);else netBlock(d.pb,d.n);pauseNet(true);}
  else if(d.pv){if(VO.on)voLeave();else await voJoin();pauseNet(true);}
  else if(d.oj){toLobby();await netQuick(null,{code:d.oj});}});
/* settings: online */
const onSet=document.createElement('div');onSet.className='box';onSet.id='onSetBox';onSet.innerHTML='<div class="lab">온라인 · 음성</div><label class="ck"><input type="checkbox" id="sRecruit"> 온라인 판이 열리면 알려주기</label><div class="sl"><label for="sVoVol">다른 사람 목소리 크기</label><input type="range" id="sVoVol" min="0" max="100" step="5"><output id="oVoVol"></output></div><p class="note">음성은 파티나 온라인 경기에서 「음성 채팅」 버튼이나 N 키로 켜요. 온라인 경기에서는 우리 팀끼리만 들려요.</p><div id="blkList"></div>';
$('setPanel').appendChild(onSet);
function renderOnSet(){if(!acc)return;$('sRecruit').checked=S().recruit!==false;const v=S().voVol==null?100:S().voVol;$('sVoVol').value=v;$('oVoVol').textContent=v;const B=acc.block||[];$('blkList').innerHTML=B.length?'<div class="lab">차단한 사람</div>'+B.map(b=>'<div class="fr"><span class="nm">'+esc(b.n)+'</span><button class="sb ghost" data-ub="'+esc(b.u)+'">풀기</button></div>').join(''):'';}
onSet.addEventListener('input',e=>{if(e.target.id==='sRecruit'){S().recruit=e.target.checked;NET.rec=null;showInvites();}if(e.target.id==='sVoVol'){S().voVol=+e.target.value;$('oVoVol').textContent=e.target.value;voTune();}saveSoon();});
onSet.addEventListener('click',e=>{const b=e.target.closest('[data-ub]');if(b){netUnblock(b.dataset.ub);renderOnSet();}});

/* ---------- agents ---------- */
$('roleBar').innerHTML=ROLES.map(r=>'<button data-r="'+r+'">'+r+'</button>').join('');
$('roleBar').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;roleF=b.dataset.r;renderAgents();});
function renderAgents(){
  viewAgent=viewAgent||acc.agent;
  [...$('roleBar').children].forEach(b=>b.classList.toggle('sel',b.dataset.r===roleF));
  $('agentList').innerHTML=AGENTS.filter(a=>(!a.admin||acc.agents.includes(a.id))&&(!a.limited||limitedOn(a.limited)||acc.agents.includes(a.id))&&(roleF==='전체'||a.role===roleF)).map(a=>{const own=acc.agents.includes(a.id);
    return '<button class="agc'+(viewAgent===a.id?' sel':'')+'" data-a="'+a.id+'"><div class="art" style="background:linear-gradient(135deg,'+hex(a.color)+','+hex(a.color)+'88)"><span>'+a.name[0]+'</span></div>'+
      (own?'':'<span class="lock">'+a.price+'</span>')+'<div class="txt"><b>'+a.name+'</b><small>'+a.role+(acc.agent===a.id?' · 선택됨':'')+'</small></div></button>';}).join('');
  const a=AG(viewAgent),own=acc.agents.includes(a.id),mp=stepProgress(acc.am[a.id]||0,AM_STEPS);
  $('agDetail').innerHTML='<div class="eyebrow" style="color:'+hex(a.color)+'">'+a.role+'</div><h3>'+a.name+'</h3><p class="lead">'+a.desc+'</p>'+
    '<div><div class="lab">요원 숙련도 · '+mp.l+' / 5</div><div class="mbar"><i style="width:'+Math.round(mp.p*100)+'%"></i></div><p class="note" style="margin-top:4px">'+(mp.next?(acc.am[a.id]||0)+' / '+mp.next+' XP · 5단계에서 칭호 「'+a.name+' 전문가」':'최고 단계 달성')+'</p></div>'+
    ['C','Q','E','X'].filter(k=>a.abil[k]).map(k=>{const ab=a.abil[k];return '<div class="abRow"><kbd>'+k+'</kbd><div><b>'+ab.name+(k==='X'?' · 궁극기 '+ULT_COST+'포인트':' · '+ab.n+'회')+'</b><p>'+ab.d+'</p></div></div>';}).join('')+
    (own?(acc.agent===a.id?'<button class="go ghost" disabled>선택됨</button>':'<button class="go" id="pickAg">이 요원 선택</button>')
        :'<button class="go" id="buyAg"'+(acc.coins<a.price?' disabled':'')+'>'+a.price+' 코인으로 잠금 해제</button>')+
    '<p class="note">궁극기 포인트는 처치, 사망, 코어 설치·해제마다 1씩 쌓여요.</p>';
  const pk=$('pickAg');if(pk)pk.onclick=()=>{acc.agent=a.id;save();if(NET.party)netSetAgent(a.id);lobbyPresence();toast(a.name+' 선택');renderAgents();};
  const by=$('buyAg');if(by)by.onclick=()=>buyAgent(a.id);
  updateLobbyStage();
}
const CODES={thegame:{coins:1000},'gameopen!':{coins:1000},ap:{admin:true}};
/* ---------- admin gift codes: work with no server at all (for players without a Claude account) ---------- */
const GC_SALT='riftline-gift-v1';
function gcHash(t){let h1=0x811c9dc5,h2=0x9e3779b1;for(const ch of String(t)){const c=ch.codePointAt(0);h1=Math.imul(h1^c,16777619)>>>0;h2=Math.imul(h2^c,2246822519)>>>0;h2=(h2^(h2>>>13))>>>0;}return (h1.toString(36)+h2.toString(36)).slice(0,12);}
const b64u=s=>btoa(unescape(encodeURIComponent(s))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const unb64u=s=>decodeURIComponent(escape(atob(s.replace(/-/g,'+').replace(/_/g,'/'))));
function makeGiftCode(nt,items){const it=items&&items.agents&&items.agents.length>=AGENTS.length?Object.assign({},items,{agents:null,skins:null,cards:null,titles:null,all:1}):items;
  const p=JSON.stringify({i:Date.now().toString(36)+Math.random().toString(36).slice(2,5),t:String(nt).toLowerCase(),f:myNT(),x:it});const b=b64u(p);return 'G-'+b+'.'+gcHash(GC_SALT+b);}
function readGiftCode(code){code=String(code||'').replace(/[\s\u200b-\u200d\ufeff]+/g,'').replace(/[\u2010-\u2015\u2212\uff0d]/g,'-').replace(/\uff3f/g,'_').replace(/\uff0e|\u3002/g,'.');if(/^g-/i.test(code))code='G-'+code.slice(2);
  if(/^G-/.test(code)&&!/^G-[A-Za-z0-9_-]+\.[a-z0-9]+$/.test(code))return {bad:1};
  const m=code.match(/^G-([A-Za-z0-9_-]+)\.([a-z0-9]+)$/);if(!m)return null;if(gcHash(GC_SALT+m[1])!==m[2])return {bad:1};
  try{const d=JSON.parse(unb64u(m[1]));const x=d.x||{};if(x.all){x.agents=AGENTS.map(a=>a.id);x.skins=SKINS.filter(s=>s.id!=='default').map(s=>({id:s.id,lv:4}));x.cards=CARDS.map(c=>c.id);x.titles=TITLES.map(t=>t.id);delete x.all;}return {id:'gc'+d.i,to:d.t,from:d.f,items:x};}catch(e){return {bad:1};}}
async function redeemCode(raw){
  {const g=readGiftCode(raw);const msg=$('codeMsg');if(g){
    if(g.bad){msg.textContent='코드가 잘못됐어요. 받은 코드를 그대로 붙여 넣어 주세요.';msg.style.color='var(--foe)';return;}
    if(g.to&&g.to!==myNT().toLowerCase()){msg.textContent='이 선물 코드는 '+g.to+' 에게 온 거예요.';msg.style.color='var(--foe)';return;}
    if((acc.giftsGot||[]).includes(g.id)){msg.textContent='이미 받은 선물이에요.';msg.style.color='var(--foe)';return;}
    // first come, first served: someone on the shared server already claimed it?
    if(!g.to&&NET.db){msg.textContent='확인하는 중…';msg.style.color='';try{const q=await NET.db.collection('players').where('gcUsed','array-contains',g.id).limit(2).get();if(q.docs.some(d=>d.data().uid!==NET.uid)){msg.textContent='이미 다른 사람이 먼저 받은 선물 코드예요.';msg.style.color='var(--foe)';return;}}catch(e){}}
    applyGifts([{admin:true,gifts:[{id:g.id,toNt:myNT().toLowerCase(),items:g.items,from:g.from}]}]);if(!g.to){acc.gcUsed=(acc.gcUsed||[]).concat([g.id]).slice(-50);save();if(typeof publishProfile==='function')publishProfile(true);}msg.textContent='🎁 선물 받기 완료 · '+giftText(g.items);msg.style.color='var(--amber)';$('codeIn').value='';refreshLobby();return;}}
  const k=String(raw||'').trim().toLowerCase();const msg=$('codeMsg');const C=CODES[k];
  if(!k)return;if(!C){msg.textContent='없는 코드예요.';msg.style.color='var(--foe)';return;}
  if((acc.codes||[]).includes(k)&&!C.admin){msg.textContent='이미 사용한 코드예요.';msg.style.color='var(--foe)';return;}
  acc.codes=(acc.codes||[]).concat(acc.codes&&acc.codes.includes(k)?[]:[k]);
  if(C.coins){acc.coins+=C.coins;msg.textContent='코드 사용 완료! +'+C.coins+' 코인';toast('+'+C.coins+' 코인');}
  if(C.admin){acc.admin=true;['omega','kr2'].forEach(a=>{if(!acc.agents.includes(a))acc.agents.push(a);});['admin','champions'].forEach(s=>{if(!acc.skins.includes(s))acc.skins.push(s);});acc.skinLv=acc.skinLv||{};acc.skinLv.admin=4;acc.skinLv.champions=4;
    msg.textContent='관리자 모드 켜짐 · 무한 코인 · 관리자 전용 요원 OMEGA · 관리자 스킨';toast('관리자 모드 켜짐');}
  msg.style.color='var(--amber)';initAudio();coinSfx();save();refreshLobby();$('codeIn').value='';}
/* ---------- admin panel: give anything to a player by name#tag ---------- */
let admType='bundle';
function renderAdmin(){
  const box=$('adminBox');if(!box)return;box.hidden=!acc.admin;if(!acc.admin)return;
  const T=[['bundle','챔피언 번들'],['hw','할로윈 번들'],['xm','홀리데이 번들'],['coins','코인'],['xp','경험치'],['agent','요원'],['skin','스킨'],['card','카드'],['title','칭호'],['rank','랭크'],['all','전부'],['admin','관리자 권한']];
  const opts=(list)=>list.map(([v,n])=>'<option value="'+esc(v)+'">'+esc(n)+'</option>').join('');
  let val='';
  if(admType==='coins'||admType==='xp')val='<input class="tin" id="admNum" type="number" min="1" max="10000000" value="'+(admType==='coins'?1000:5000)+'" style="width:130px">';
  else if(admType==='agent')val='<select class="tin" id="admSel"><option value="*">모든 요원</option>'+opts(AGENTS.map(a=>[a.id,a.name]))+'</select>';
  else if(admType==='skin')val='<select class="tin" id="admSel"><option value="*">모든 스킨</option>'+opts(SKINS.filter(s=>s.id!=='default').map(s=>[s.id,s.name]))+'</select><select class="tin" id="admLv">'+opts([[4,'Lv.4'],[3,'Lv.3'],[2,'Lv.2'],[1,'Lv.1']])+'</select>';
  else if(admType==='card')val='<select class="tin" id="admSel"><option value="*">모든 카드</option>'+opts(CARDS.map(c=>[c.id,c.name]))+'</select>';
  else if(admType==='title')val='<select class="tin" id="admSel"><option value="*">모든 칭호</option>'+opts(TITLES.map(t=>[t.id,t.name]))+'</select>';
  else if(admType==='rank')val='<select class="tin" id="admSel">'+opts(Array.from({length:RANK_MAX+1},(_,i)=>[i,rankName(i)]).reverse())+'</select>';
  else if(admType==='bundle')val='<span class="note">챔피언스 스킨(최대 강화) · 전용 소총/카람빗 · 트로피 처치 효과 · 킬 배너 · 테마곡 · 스프레이</span>';
  else if(admType==='hw')val='<span class="note">할로윈 스킨(최대 강화) · 할로윈 무기 5종 · 카드 · 칭호 · 스프레이 (+ JACK-O 요원)</span>';
  else if(admType==='xm')val='<span class="note">홀리데이 스킨(최대 강화) · 홀리데이 무기 3종 · 카드 · 칭호</span>';
  else if(admType==='all')val='<span class="note">모든 요원·스킨(Lv.4)·카드·칭호 + 100000 코인</span>';
  else val='<span class="note">받는 사람도 관리자가 돼요</span>';
  const sent=(NET.gifts||[]).slice(-6).reverse().map(g=>'<div class="note">'+esc(g.toNt)+' ← '+esc(giftText(g.items||{}))+'</div>').join('');
  box.innerHTML='<div class="sect">관리자 패널 · 지급</div><form class="row" id="admF" style="gap:6px;flex-wrap:wrap;max-width:720px">'+
    '<input class="tin" id="admTo" placeholder="받는 사람 이름#태그" maxlength="22" style="flex:1;min-width:160px" value="'+esc(box.dataset.to||'')+'">'+
    '<select class="tin" id="admType">'+opts(T)+'</select>'+val+'<button class="sb">지급</button><button class="sb ghost" type="button" id="admCode">선물 코드 만들기</button></form><div id="admCodeOut"></div><div class="note" id="admMsg"></div>'+(sent?'<div class="lab" style="margin-top:6px">최근 지급</div>'+sent:'')+
    '<p class="note">받는 사람이 게임을 켜 두면 바로, 꺼져 있으면 다음에 켤 때 들어가요. 내 이름#태그를 넣으면 나한테도 줄 수 있어요.</p>';
  $('admType').value=admType;
}
function admItems(){
  const sel=$('admSel'),num=$('admNum'),lv=$('admLv');const v=sel?sel.value:null;
  switch(admType){
    case 'bundle':return {bundle:'champions',skins:[{id:'champions',lv:4}]};
    case 'xm':return Object.assign({bundle:'xm26'},JSON.parse(JSON.stringify(XM_BUNDLE)));
    case 'hw':return Object.assign({bundle:'hw26',agents:['jack']},JSON.parse(JSON.stringify(HW_BUNDLE)));
    case 'coins':return {coins:Math.max(1,Math.min(1e7,parseInt(num.value)||0))};
    case 'xp':return {xp:Math.max(1,Math.min(1e7,parseInt(num.value)||0))};
    case 'agent':return {agents:v==='*'?AGENTS.map(a=>a.id):[v]};
    case 'skin':{const L=parseInt(lv.value)||4;return {skins:(v==='*'?SKINS.filter(s=>s.id!=='default').map(s=>s.id):[v]).map(id=>({id,lv:L}))};}
    case 'card':return {cards:v==='*'?CARDS.map(c=>c.id):[v]};
    case 'title':return {titles:v==='*'?TITLES.map(t=>t.id):[v]};
    case 'rank':return {rank:parseInt(v)||0};
    case 'all':return {coins:100000,agents:AGENTS.map(a=>a.id),skins:SKINS.filter(s=>s.id!=='default').map(id=>({id:id.id,lv:4})),cards:CARDS.map(c=>c.id),titles:TITLES.map(t=>t.id)};
    case 'admin':return {admin:true};
  }return {};
}
$('adminBox').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.id==='admCode'){const to='선착순 1명';const code=makeGiftCode('',admItems());
    $('admCodeOut').innerHTML='<div class="giftBox"><div class="note">'+esc(to)+' 선물 코드 · '+esc((t=>t.length>90?t.slice(0,90)+'…':t)(giftText(admItems())))+'</div><textarea class="tin" readonly style="width:100%;height:64px;font-family:var(--mono);font-size:11px">'+esc(code)+'</textarea><div class="row" style="gap:6px"><button class="sb" type="button" id="admCodeCopy">코드 복사</button><span class="note">먼저 상점 → 코드 입력에 넣는 사람이 받아요. Claude 계정 없어도 돼요.</span></div></div>';
    $('admCodeOut').dataset.code=code;return;}
  if(b.id==='admCodeCopy'){copyText($('admCodeOut').dataset.code||'');}});
$('adminBox').addEventListener('change',e=>{if(e.target.id==='admType'){admType=e.target.value;$('adminBox').dataset.to=$('admTo').value;renderAdmin();}});
$('adminBox').addEventListener('submit',async e=>{e.preventDefault();const to=$('admTo').value;$('adminBox').dataset.to=to;const it=admItems();const msg=$('admMsg');msg.textContent='보내는 중…';
  const err=await netGift(to,it);if(err){msg.textContent=err;msg.style.color='var(--foe)';return;}
  toast(to+' 에게 지급: '+giftText(it));renderAdmin();const m2=$('admMsg');if(m2){m2.textContent='지급 완료 · '+giftText(it);m2.style.color='var(--amber)';}});
function buyAgent(id){const a=AG(id);if(a.limited&&!limitedOn(a.limited)&&!acc.agents.includes(id)){toast('판매가 끝났어요');return;}if(acc.coins<a.price||acc.agents.includes(id))return;acc.coins-=a.price;acc.agents.push(id);acc.agent=id;save();if(NET.party)netSetAgent(id);initAudio();coinSfx();toast(a.name+' 잠금 해제');refreshLobby();}
$('agentList').addEventListener('click',e=>{const b=e.target.closest('.agc');if(!b)return;viewAgent=b.dataset.a;renderAgents();});

/* ---------- collection ---------- */
$('collTabs').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;collSub=b.dataset.c;[...$('collTabs').children].forEach(x=>x.classList.toggle('sel',x===b));renderColl();});
const swatch=s=>{const def=s.id==='default';return '<span class="sw"><i style="background:'+hex(def?0x2b3036:s.body)+'"></i><i style="background:'+hex(def?0x3a4148:s.mid)+'"></i><i style="background:'+hex(def?0xffb547:s.accent)+'"></i></span>';};
function cardUnlocked(c){if(acc.cards.includes(c.id))return true;if(c.limited||c.bundleOnly)return false;if(c.lv&&1+Math.floor(acc.xp/1000)>=c.lv)return true;if(c.rankReq&&acc.rank.peak>=c.rankReq)return true;if(c.needAce&&acc.stats.aces>0)return true;return c.price===0&&!c.lv&&!c.rankReq&&!c.needAce;}
function cardHint(c){if(c.bundleOnly)return '먼작귀 번들';if(c.limited)return '할로윈 번들';if(c.lv)return '레벨 '+c.lv+' 달성';if(c.rankReq)return '경쟁전 '+rankName(c.rankReq)+' 달성';if(c.needAce)return '에이스 1회';return c.price+' 코인 · 상점';}
function titleOwned(t){return (acc.titles||[]).includes(t.id)||!t.req||t.req(acc);}
function renderColl(){
  ['skin','card','title'].forEach(k=>$('coll-'+k).hidden=k!==collSub);
  if(collSub==='skin'){
    initPreview();
    $('wList').innerHTML=WEAPONS.filter(w=>!w.temp||(acc.agents.includes('jack')&&w.id!=='kunaix')).map(w=>{const lv=wmLevel(acc.wm[w.id]||0);return '<button data-w="'+w.id+'" class="'+(collW===w.id?'sel':'')+'"><span>'+w.name+(w.temp?' <em style="color:#ff9a3a;font-style:normal;font-size:10px">JACK-O</em>':'')+'</span><small>'+(lv?'숙련 '+lv+' · ':'')+SKIN(skinFor(w.id)).name+'</small></button>';}).join('');
    const eq=skinFor(collW),view=pvSkin||eq,vs=SKIN(view),own=ownsW(view,collW);
    $('pvName').innerHTML='<small>'+W(collW).kr+'</small>'+W(collW).name+' · '+vs.name;
    $('pvAct').innerHTML=view===eq?'<button class="sb ghost" disabled>장착됨</button>':own?'<button class="sb" id="eqBtn">장착</button>':'<button class="sb ghost" disabled>'+(vs.bundle?'세트로 얻을 수 있어요':'오늘의 상점에 뜨면 살 수 있어요')+'</button>';
    $('pvFeat').innerHTML=(vs.feat.length?vs.feat.map(f=>'<span class="y">'+f+'</span>').join(''):'<span>기본 모델</span>')+(vs.desc?'<span>'+vs.desc+'</span>':'');
    $('pvLvBox').innerHTML=view==='default'?'':skinLvHTML(view);
    // per-weapon ownership: only skins that exist for this weapon; owned ones first
    $('skinList').innerHTML=SKINS.filter(s=>s.id==='default'||skinCover(s.id).includes(collW)).filter(s=>(!s.admin&&!(s.limited&&!limitedOn(s.limited)))||ownsW(s.id,collW)).sort((x,y)=>(ownsW(y.id,collW)?1:0)-(ownsW(x.id,collW)?1:0)).map(s=>{const o=ownsW(s.id,collW);
      return '<button class="sk'+(eq===s.id?' eq':'')+(view===s.id?' view':'')+(o?'':' locked')+'" data-s="'+s.id+'">'+swatch(s)+'<div><b>'+s.name+'</b><small>'+(eq===s.id?'장착됨':o?(s.id==='default'?'보유':'보유 · Lv.'+skinLv(s.id,collW)):s.jackOnly?'JACK-O 보유 시':s.bundle?'세트 상품':'오늘의 상점에 뜨면 살 수 있어요')+'</small></div></button>';}).join('');
    const eb=$('eqBtn');if(eb)eb.onclick=()=>{acc.equip[collW]=view;pvSkin=null;save();toast(W(collW).name+'에 '+vs.name+' 장착');renderColl();};
    const bb=$('buySk');if(bb)bb.onclick=()=>buySkin(view);
  }else if(collSub==='card'){
    $('cardList').innerHTML=CARDS.filter(c=>(!c.limited||acc.cards.includes(c.id)||limitedOn(c.limited))&&(!c.bundleOnly||acc.cards.includes(c.id))).map(c=>{const u=cardUnlocked(c);return '<button class="cardItem'+(acc.card===c.id?' eq':'')+(u?'':' locked')+'" data-card="'+c.id+'"><img src="'+cardURL(c.id,120,160)+'" alt=""><div>'+esc(c.name)+'<small>'+(acc.card===c.id?'사용 중':u?'눌러서 사용':cardHint(c))+'</small></div></button>';}).join('');
  }else{
    $('titleList').innerHTML=TITLES.filter(t=>!t.limited||titleOwned(t)||limitedOn(t.limited)).map(t=>{const o=titleOwned(t);return '<button class="'+(acc.title===t.id?'eq':'')+(o?'':' locked')+'" data-title="'+t.id+'"'+(o?'':' disabled')+'>'+esc(t.name)+'<small>'+(acc.title===t.id?'사용 중':o?'눌러서 사용':esc(t.hint))+'</small></button>';}).join('');
  }
}
function buySkin(id){const s=SKIN(id);if(s.jackOnly){if(!acc.skins.includes(id))toast('JACK-O 요원을 가지면 자동으로 받아요');return;}if(s.bundle||s.admin){if(s.limited&&limitedOn(s.limited)){setTab('store');toast('상점의 '+LIMITED[s.limited].name+'으로 살 수 있어요');}return;}if(acc.coins<s.price||acc.skins.includes(id))return;acc.coins-=s.price;acc.skins.push(id);if(s.only){acc.equip=acc.equip||{};acc.equip[s.only]=id;}save();initAudio();coinSfx();toast(s.name+' 구매 완료');refreshLobby();}
$('wList').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;collW=b.dataset.w;pvSkin=null;pvLv=0;renderColl();});
function skinLvHTML(id){
  const cur=skinLv(id),own=acc.skins.includes(id),show=pvLv||Math.max(1,cur);
  let h='<div class="lvT"><b>스킨 강화</b><small>'+(own?'현재 Lv.'+cur+' / 4':'구매하면 Lv.1부터 시작해요')+'</small></div><div class="lvList">';
  for(let l=1;l<=4;l++){const L=SKIN_LV[l];const got=own&&cur>=l;const next=own&&l===cur+1;
    h+='<div class="lvRow'+(got?' got':'')+(show===l?' view':'')+'"><button class="lvPv" data-lv="'+l+'">'+L.name+'</button><span>'+L.desc+'</span>'+
      (got?'<em>해금</em>':next?'<button class="sb lvUp" data-up="'+l+'"'+(acc.coins<SKIN_UP_COST(id,l)?' disabled':'')+'>'+SKIN_UP_COST(id,l)+' 코인</button>':'<em class="lk">잠김</em>')+'</div>';}
  return h+'</div><p class="note">Lv 이름을 누르면 그 단계 모습을 미리 볼 수 있어요. 처치 효과·사운드·킬 배너를 확인하려면 훈련장에서 써 보세요.</p>';
}
function upSkin(id,l){const c=SKIN_UP_COST(id,l);if(acc.coins<c||skinLv(id)!==l-1)return;acc.coins-=c;acc.skinLv[id]=l;save();initAudio();coinSfx();toast(SKIN(id).name+' '+SKIN_LV[l].name+' 해금!');pvLv=0;refreshLobby();renderColl();
  if(typeof killSound==='function'&&l>=3)killSound(3,id);}
$('pvLvBox').addEventListener('click',e=>{const p=e.target.closest('.lvPv'),u=e.target.closest('.lvUp');const id=pvSkin||skinFor(collW);
  if(u&&!u.disabled){upSkin(id,+u.dataset.up);return;}
  if(p){pvLv=+p.dataset.lv;renderColl();if(pvLv>=3&&typeof killBanner==='function'){/* preview banner sound */initAudio();killSound(2,id);}}});
$('skinList').addEventListener('click',e=>{const b=e.target.closest('.sk');if(!b)return;pvSkin=b.dataset.s;pvLv=0;renderColl();});
$('cardList').addEventListener('click',e=>{const b=e.target.closest('.cardItem');if(!b)return;const c=CARD(b.dataset.card);if(!cardUnlocked(c)){toast(cardHint(c));return;}acc.card=c.id;if(!acc.cards.includes(c.id))acc.cards.push(c.id);save();if(NET.party)partyPresence({card:c.id});renderColl();renderTop();});
$('titleList').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;acc.title=b.dataset.title;save();renderColl();});

/* ---------- store ---------- */
function renderStore(){
  renderAdmin();
  // owner only: download the whole game as a website (party codes, no Claude account or permission needed)
  {let el=$('siteDl');if(!el){el=document.createElement('div');el.id='siteDl';$('adminBox').after(el);}el.hidden=!acc.admin;
    if(acc.admin&&!el.dataset.on){el.dataset.on=1;el.innerHTML='<div class="sect" style="color:#62d3db">🌐 온라인 서버 만들기 (사이트 버전)</div><div class="offer"><div class="o"><b>누구나 들어와서 바로 같이 하는 온라인 버전</b><p>게임 전체를 zip 하나로 내려받아요. 무료 사이트(예: Netlify)에 올리면 주소가 생기고, 그 주소로 들어온 사람은 모두 한 서버에서 만나요. 온라인 빠른 대전, 권한 없는 친추와 파티, 우리 팀 음성까지 돼요.</p><div class="btns"><button class="sb" id="siteDlBtn" type="button">사이트 zip 내려받기</button></div><div class="note" id="siteDlMsg"></div></div></div>';
      $('siteDlBtn').onclick=()=>buildSiteZip();}}
  renderLimited();
  // 신규 출시: each one sold on its own, at the top of the store
  {let el=$('storeNew');if(!el){el=document.createElement('div');el.id='storeNew';$('storeLimited').before(el);}
    const agO=id=>{const a=AG(id),own=acc.agents.includes(a.id);return '<div class="offer"><span class="sw"><i style="background:'+hex(a.color)+'"></i><i style="background:'+hex(a.look.top)+'"></i><i style="background:'+hex(a.look.hair.c)+'"></i></span><div class="o"><b>요원 '+a.name+' · '+a.role+'</b><p>'+a.desc+' '+(a.abil.C?a.abil.C.name+', ':'')+a.abil.Q.name+', '+a.abil.E.name+', '+a.abil.X.name+'.'+(a.id==='jinpung'?' 데몬 단검 칼 스킨이 함께 와요.':'')+'</p><div class="btns"><button class="sb ghost" data-va="'+a.id+'">살펴보기</button><button class="sb" data-a="'+a.id+'"'+(own||acc.coins<a.price?' disabled':'')+'>'+(own?'보유 중':a.price+' 코인')+'</button></div></div></div>';};
    const skO=id=>{const s=SKIN(id),own=acc.skins.includes(s.id);return '<div class="offer">'+swatch(s)+'<div class="o"><b>'+(s.only?W(s.only).name+' 스킨 · ':'')+s.name+'</b><p>'+s.desc+'</p><div class="feat" style="margin:0">'+s.feat.map(f=>'<span>'+f+'</span>').join('')+'</div><div class="btns"><button class="sb ghost" data-pv="'+s.id+'">미리보기</button><button class="sb" data-s="'+s.id+'"'+(own||acc.coins<s.price?' disabled':'')+'>'+(own?'보유 중':s.price+' 코인')+'</button></div></div></div>';};
    const sfOwn=acc.skins.includes('sf');const sfO='<div class="offer hw"><img src="'+cardURL('sf',480,200)+'" alt=""><div class="o"><b>SF 세트</b><p>'+SKIN('sf').desc+'</p><div class="feat" style="margin:0"><span>SABER · BREAKER · HAMMER 스킨</span><span>플레이어 카드 「SF 프로토콜」</span><span>칭호 「67」</span><span>처음부터 Lv.4</span></div><div class="btns"><button class="sb ghost" data-pv="sf">미리보기</button><button class="sb" data-sfset="1"'+(sfOwn||acc.coins<SF_PRICE?' disabled':'')+'>'+(sfOwn?'보유 중':SF_PRICE+' 코인')+'</button></div></div></div>';
    const scOwn=acc.skins.includes('hunter')&&acc.cards.includes('scout');const scO='<div class="offer hw"><img src="'+cardURL('scout',480,200)+'" alt=""><div class="o"><b>정찰자 세트</b><p>'+SKIN('hunter').desc+'</p><div class="feat" style="margin:0"><span>VIPER · HAMMER · WRAITH · 발리송</span><span>플레이어 카드 「정찰자」</span><span>칭호 「감시자」</span><span>처음부터 Lv.4</span></div><div class="btns"><button class="sb ghost" data-pv="hunter">미리보기</button><button class="sb" data-scset="1"'+(scOwn||acc.coins<SC_PRICE?' disabled':'')+'>'+(scOwn?'보유 중':SC_PRICE+' 코인')+'</button></div></div></div>';
    const clOwn=acc.skins.includes('celestial');const clO='<div class="offer hw"><img src="'+cardURL('celestial',480,200)+'" alt=""><div class="o"><b>천공 세트</b><p>'+SKIN('celestial').desc+'</p><div class="feat" style="margin:0"><span>LANCE · WASP · HAMMER 스킨</span><span>플레이어 카드 「천공」</span><span>칭호 「천공의 사수」</span><span>처음부터 Lv.4</span></div><div class="btns"><button class="sb ghost" data-pv="celestial">미리보기</button><button class="sb" data-clset="1"'+(clOwn||acc.coins<CL_PRICE?' disabled':'')+'>'+(clOwn?'보유 중':CL_PRICE+' 코인')+'</button></div></div></div>';
    el.innerHTML='<div class="sect" style="color:#ff5a6a">🆕 신규 출시 · 하나씩 따로 살 수 있어요</div><div class="store">'+scO+clO+sfO+agO('jinpung')+skO('demon')+agO('mecop')+skO('voidfire')+'</div>';}
  {let el=$('storeCk');if(!el){el=document.createElement('div');el.id='storeCk';$('storeLimited').after(el);}el.innerHTML='<div class="sect" style="color:#ff9cc8">🐰 먼작귀 번들</div><div class="store">'+ckOfferHTML()+'</div>';}
  $('storeSkins').innerHTML=SKINS.filter(s=>s.id!=='default'&&!s.admin&&!s.bundle).map(s=>{const own=acc.skins.includes(s.id);
    return '<div class="offer">'+swatch(s)+'<div class="o"><b>'+s.name+(own?' <small style="color:var(--amber)">Lv.'+skinLv(s.id)+'</small>':'')+'</b><p>'+s.desc+(s.full?' 처음부터 모든 효과가 열려 있어요.':' 강화하면 처치 효과 → 사운드·킬 배너 → 마무리 연출이 차례로 열려요.')+'</p><div class="feat" style="margin:0">'+s.feat.map(f=>'<span>'+f+'</span>').join('')+'</div><div class="btns"><button class="sb ghost" data-pv="'+s.id+'">미리보기</button><button class="sb" data-s="'+s.id+'"'+(own||acc.coins<s.price?' disabled':'')+'>'+(own?'보유 중':s.price+' 코인')+'</button></div></div></div>';}).join('');
  $('storeAgents').innerHTML=AGENTS.filter(a=>a.price>0&&!a.admin&&!a.limited).map(a=>{const own=acc.agents.includes(a.id);
    return '<div class="offer"><span class="sw"><i style="background:'+hex(a.color)+'"></i><i style="background:'+hex(a.look.top)+'"></i><i style="background:'+hex(a.look.hair.c)+'"></i></span><div class="o"><b>'+a.name+' · '+a.role+'</b><p>'+a.desc+' '+a.abil.Q.name+', '+a.abil.E.name+', '+a.abil.X.name+'.</p><div class="btns"><button class="sb ghost" data-va="'+a.id+'">살펴보기</button><button class="sb" data-a="'+a.id+'"'+(own||acc.coins<a.price?' disabled':'')+'>'+(own?'보유 중':a.price+' 코인')+'</button></div></div></div>';}).join('');
  $('storeCards').innerHTML=CARDS.filter(c=>c.price>0).map(c=>{const own=acc.cards.includes(c.id);
    return '<div class="offer"><img src="'+cardURL(c.id,240,120)+'" alt=""><div class="o"><b>'+esc(c.name)+'</b><div class="btns"><button class="sb" data-c="'+c.id+'"'+(own||acc.coins<c.price?' disabled':'')+'>'+(own?'보유 중':c.price+' 코인')+'</button></div></div></div>';}).join('');
}
const HW_BUNDLE={skins:[{id:'halloween',lv:4}],cards:['hw26'],titles:['hw26']};
const ownsHw=()=>acc.skins.includes('halloween');
function grantHw(){if(!acc.skins.includes('halloween'))acc.skins.push('halloween');acc.skinLv=acc.skinLv||{};acc.skinLv.halloween=4;if(!acc.cards.includes('hw26'))acc.cards.push('hw26');acc.titles=acc.titles||[];if(!acc.titles.includes('hw26'))acc.titles.push('hw26');}
function buyHwBundle(){const L=LIMITED.hw26;if(!limitedOn('hw26')){toast('판매가 끝났어요');return;}if(ownsHw()||acc.coins<L.price)return;acc.coins-=L.price;grantHw();
  ['pike','hammer','lance','longbow','knife'].forEach(w=>{acc.equip=acc.equip||{};acc.equip[w]='halloween';});save();initAudio();coinSfx();try{trickOrTreat(.8);}catch(e){}toast('할로윈 번들 구매 완료 · 5개 무기에 장착했어요');refreshLobby();}
const XM_BUNDLE={skins:[{id:'holiday',lv:4}],cards:['xm26'],titles:['xm26']};
const SF_PRICE=4500,CL_PRICE=4200,SC_PRICE=3900;
function grantScout(){acc.skinLv=acc.skinLv||{};if(!acc.skins.includes('hunter'))acc.skins.push('hunter');acc.skinLv.hunter=4;if(!acc.cards.includes('scout'))acc.cards.push('scout');acc.titles=acc.titles||[];if(!acc.titles.includes('watcher'))acc.titles.push('watcher');}
function buyScSet(){if(acc.skins.includes('hunter')&&acc.cards.includes('scout'))return;const had=acc.skins.includes('hunter');const cost=had?0:SC_PRICE;if(acc.coins<cost)return;acc.coins-=cost;grantScout();acc.equip=acc.equip||{};['viper','hammer','wraith','knife'].forEach(w=>acc.equip[w]='hunter');acc.giftBali=1;save();initAudio();coinSfx();toast('정찰자 세트 구매 완료 · VIPER·HAMMER·WRAITH·발리송을 장착했어요');refreshLobby();}
function buyClSet(){if(acc.skins.includes('celestial')||acc.coins<CL_PRICE)return;acc.coins-=CL_PRICE;acc.skins.push('celestial');acc.skinLv=acc.skinLv||{};acc.skinLv.celestial=4;if(!acc.cards.includes('celestial'))acc.cards.push('celestial');acc.titles=acc.titles||[];if(!acc.titles.includes('celestial'))acc.titles.push('celestial');
  acc.equip=acc.equip||{};['lance','wasp','hammer'].forEach(w=>acc.equip[w]='celestial');save();initAudio();coinSfx();try{[1047,1319,1568,2093].forEach((f,i)=>setTimeout(()=>tone(f,.5,.05,'triangle'),i*110));}catch(e){}toast('천공 세트 구매 완료 · LANCE·WASP·HAMMER에 장착했어요');refreshLobby();}
function buySfSet(){if(acc.skins.includes('sf')||acc.coins<SF_PRICE)return;acc.coins-=SF_PRICE;acc.skins.push('sf');acc.skinLv=acc.skinLv||{};acc.skinLv.sf=4;if(!acc.cards.includes('sf'))acc.cards.push('sf');acc.titles=acc.titles||[];if(!acc.titles.includes('sf67'))acc.titles.push('sf67');
  acc.equip=acc.equip||{};['saber','breaker','hammer'].forEach(w=>acc.equip[w]='sf');save();initAudio();coinSfx();try{[784,1175,1568].forEach((f,i)=>setTimeout(()=>tone(f,.25,.06,'square',f*1.5),i*90));}catch(e){}toast('SF 세트 구매 완료 · SABER·BREAKER·HAMMER에 장착했어요');refreshLobby();}
const ownsXm=()=>acc.skins.includes('holiday');
function buyXmBundle(){const L=LIMITED.xm26;if(!limitedOn('xm26')){toast('판매가 끝났어요');return;}if(ownsXm()||acc.coins<L.price)return;acc.coins-=L.price;
  if(!acc.skins.includes('holiday'))acc.skins.push('holiday');acc.skinLv=acc.skinLv||{};acc.skinLv.holiday=4;if(!acc.cards.includes('xm26'))acc.cards.push('xm26');acc.titles=acc.titles||[];if(!acc.titles.includes('xm26'))acc.titles.push('xm26');
  acc.equip=acc.equip||{};['lance','longbow','knife'].forEach(w=>acc.equip[w]='holiday');save();initAudio();coinSfx();try{[1319,1568,1976,2637].forEach((f,i)=>setTimeout(()=>tone(f,.4,.06,'triangle'),i*120));}catch(e){}toast('홀리데이 번들 구매 완료 · 3개 무기에 장착했어요');refreshLobby();}
function xmOfferHTML(){const L=LIMITED.xm26,own=ownsXm();return '<div class="offer hw xm"><img src="'+cardURL('xm26',480,200)+'" alt=""><div class="o"><b>홀리데이 번들</b><p>2026 홀리데이 스킨(최대 강화) — LANCE는 선물상자 소총, LONGBOW는 북극성 저격총, 칼은 캔디케인 칼로 바뀌어요. 살펴보기(T)를 누르면 종소리가 울려요.</p>'+
  '<div class="feat" style="margin:0"><span>홀리데이 무기 3종</span><span>선물상자 킬 배너</span><span>홀리데이 플레이어 카드</span><span>칭호 「2026 홀리데이」</span><span>선물상자 폭발 처치 효과</span></div>'+
  '<div class="btns"><button class="sb ghost" data-pv="holiday">미리보기</button><button class="sb" data-xmb="1"'+(own||acc.coins<L.price?' disabled':'')+'>'+(own?'보유 중':L.price+' 코인')+'</button></div></div></div>';}
const CK_PRICE=7000;
function buyCkBundle(){if(acc.skins.includes('chiikawa')||acc.coins<CK_PRICE)return;acc.coins-=CK_PRICE;acc.skins.push('chiikawa');acc.skinLv=acc.skinLv||{};acc.skinLv.chiikawa=4;if(!acc.cards.includes('ck'))acc.cards.push('ck');acc.equip=acc.equip||{};['lance','pike','knife'].forEach(w=>acc.equip[w]='chiikawa');save();initAudio();coinSfx();try{playCkSong(1);}catch(e){}toast('먼작귀 번들 구매 완료 · 3개 무기에 장착했어요');refreshLobby();}
function ckOfferHTML(){const own=acc.skins.includes('chiikawa');return '<div class="offer ck"><img src="'+ASSET_BASE+'ck_ban_chii.png" alt="" style="object-fit:contain;background:linear-gradient(135deg,#ffe3f0,#dff0ff)"><div class="o"><b>먼작귀 총기 번들</b><p>우사기 돌격소총(LANCE) · 치이카와 권총(기본 권총) · 하치와레 글러브(칼). 번들 무기로 살펴보기(T)를 누르면 번들 전용 음악이 나오고, 라운드 마지막 킬에는 셋이 함께 나타나요.</p><div class="feat" style="margin:0"><span>먼작귀 플레이어 카드</span><span>캐릭터 킬 배너</span><span>파스텔 구름 무늬</span><span>최대 강화</span></div><div class="btns"><button class="sb ghost" data-pv="chiikawa">미리보기</button><button class="sb" data-ckb="1"'+(own||acc.coins<CK_PRICE?' disabled':'')+'>'+(own?'보유 중':CK_PRICE+' 코인')+'</button></div></div></div>';}
let hwTick=null;
function renderLimited(){
  const box=$('storeLimited');if(!box)return;const on=limitedOn('hw26');const jack=AG('jack'),ownJ=acc.agents.includes('jack'),ownB=ownsHw();
  if(!on){if(limitedOn('xm26')){box.hidden=false;box.innerHTML='<div class="sect hwSect xmSect">🎁 홀리데이 한정 · <span id="hwLeft">'+limitedLeft('xm26')+'</span> · 끝나면 다시 팔지 않아요</div><div class="store hwStore">'+xmOfferHTML()+'</div>';
      clearInterval(hwTick);hwTick=setInterval(()=>{const el=$('hwLeft');if(!el){clearInterval(hwTick);return;}if(!limitedOn('xm26')){clearInterval(hwTick);renderStore();return;}el.textContent=limitedLeft('xm26');},30000);return;}
    box.innerHTML='';box.hidden=true;return;}box.hidden=false;
  const L=LIMITED.hw26;
  box.innerHTML='<div class="sect hwSect">🎃 할로윈 한정 · <span id="hwLeft">'+limitedLeft('hw26')+'</span> · 끝나면 다시 팔지 않아요</div><div class="store hwStore">'+
    '<div class="offer hw"><img src="'+cardURL('hw26',480,200)+'" alt=""><div class="o"><b>할로윈 번들</b><p>2026 할로윈 스킨(최대 강화) — 기본 권총·HAMMER·LANCE·LONGBOW·칼이 전용 할로윈 모델로 바뀌어요. 살펴보기(T)를 누르면 "Trick or treat!" 소리가 나요.</p>'+
    '<div class="feat" style="margin:0"><span>할로윈 무기 5종</span><span>잭오랜턴 킬 배너</span><span>할로윈 스프레이</span><span>할로윈 플레이어 카드</span><span>칭호 「2026 할로윈」</span><span>호박 폭발 처치 효과</span></div>'+
    '<div class="btns"><button class="sb ghost" data-pv="halloween">미리보기</button><button class="sb" data-hwb="1"'+(ownB||acc.coins<L.price?' disabled':'')+'>'+(ownB?'보유 중':L.price+' 코인')+'</button></div></div></div>'+
    '<div class="offer hw"><span class="sw"><i style="background:#ff7a1a"></i><i style="background:#1e1e26"></i><i style="background:#5a5ad0"></i></span><div class="o"><b>'+jack.name+' · '+jack.role+' <small style="color:#ff9a3a">한정 요원</small></b><p>'+jack.desc+' '+jack.abil.Q.name+', '+jack.abil.E.name+', '+jack.abil.X.name+'.</p>'+
    '<div class="btns"><button class="sb ghost" data-va="jack">살펴보기</button><button class="sb" data-a="jack"'+(ownJ||acc.coins<jack.price?' disabled':'')+'>'+(ownJ?'보유 중':jack.price+' 코인')+'</button></div></div></div></div>';
  clearInterval(hwTick);hwTick=setInterval(()=>{const el=$('hwLeft');if(!el){clearInterval(hwTick);return;}if(!limitedOn('hw26')){clearInterval(hwTick);renderStore();return;}el.textContent=limitedLeft('hw26');},30000);
}
$('tab-store').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;
  if(b.dataset.hwb){buyHwBundle();return;}
  if(b.dataset.xmb){buyXmBundle();return;}
  if(b.dataset.sfset){buySfSet();return;}
  if(b.dataset.clset){buyClSet();return;}
  if(b.dataset.scset){buyScSet();return;}
  if(b.dataset.ckb){buyCkBundle();return;}
  if(b.dataset.pv){pvSkin=b.dataset.pv;collSub='skin';{const o=SKIN(pvSkin).only||(pvSkin==='sf'?'saber':pvSkin==='celestial'?'lance':pvSkin==='hunter'?'hammer':null);if(o)collW=o;}setTab('coll');return;}
  if(b.dataset.va){viewAgent=b.dataset.va;setTab('agents');return;}
  if(b.dataset.s)buySkin(b.dataset.s);
  if(b.dataset.a)buyAgent(b.dataset.a);
  if(b.dataset.c){const c=CARD(b.dataset.c);if(acc.coins>=c.price&&!acc.cards.includes(c.id)){acc.coins-=c.price;acc.cards.push(c.id);save();coinSfx();toast(c.name+' 구매 완료 · 컬렉션에서 사용');refreshLobby();}}});

/* ---------- career ---------- */
function renderCareer(){
  const s=acc.stats,lv=1+Math.floor(acc.xp/1000),R=acc.rank;
  const rp=R.r>=0?R.rr:0;
  $('careerLeft').innerHTML=
    '<div class="field"><label for="nameIn">표시 이름 · 태그</label><div class="row" style="gap:6px"><input class="tin" id="nameIn" maxlength="14" value="'+esc(acc.name)+'" style="flex:2"><input class="tin" id="tagIn" maxlength="5" value="'+esc(acc.tag)+'" style="flex:1"><button class="sb" id="nameSave">저장</button></div><div class="err" id="nameErr"></div></div>'+
    '<div class="note">아이디: '+esc(store.users[accKey].id)+' · 친구는 '+esc(myNT())+' 로 나를 찾아요</div>'+
    '<div><div class="bigLv"><b>'+lv+'</b><span>'+(acc.xp%1000)+' / 1000 XP</span></div><div class="xpbar"><i style="width:'+(acc.xp%1000)/10+'%"></i></div></div>'+
    '<div class="lab">경쟁전</div><div class="rankBig" style="color:'+rankColor(R.r)+'">'+rankEmblem(R.r,64)+'<div><b style="font-size:20px">'+esc(rankName(R.r))+'</b><div class="note">'+(R.placed<3?'배치 경기 '+R.placed+' / 3':rp+' / 100 RR · 최고 '+esc(rankName(R.peak)))+'</div></div></div>'+
    (R.r>=0?'<div class="xpbar"><i style="width:'+rp+'%;background:'+rankColor(R.r)+'"></i></div>':'')+
    '<div class="stats"><div><b>'+s.m+'</b><span>매치</span></div><div><b>'+(s.m?Math.round(s.w/s.m*100):0)+'%</b><span>승률</span></div><div><b>'+(s.k/Math.max(1,s.d)).toFixed(2)+'</b><span>K/D</span></div><div><b>'+(s.k?Math.round(s.hs/s.k*100):0)+'%</b><span>헤드샷</span></div></div>'+
    '<div class="stats"><div><b>'+(s.plants||0)+'</b><span>설치</span></div><div><b>'+(s.defuses||0)+'</b><span>해제</span></div><div><b>'+(s.aces||0)+'</b><span>에이스</span></div><div><b>'+(s.a||0)+'</b><span>도움</span></div></div>'+
    '<div class="lab">요원 숙련도</div><div class="mastery">'+AGENTS.filter(a=>!a.admin||acc.agents.includes(a.id)).map(a=>{const p=stepProgress(acc.am[a.id]||0,AM_STEPS);return '<div class="mi"><b>'+a.name+'<em>'+p.l+'</em></b><div class="mbar"><i style="width:'+Math.round(p.p*100)+'%;background:'+hex(a.color)+'"></i></div></div>';}).join('')+'</div>'+
    '<div class="cloudSt"></div>'+(CLD()?CLD().panel():'')+
    '<div class="field"><label>비밀번호 바꾸기</label><input class="tin" id="pwOld" type="password" placeholder="지금 비밀번호" autocomplete="current-password"><input class="tin" id="pwNew" type="password" placeholder="새 비밀번호 ('+minPw()+'자 이상)" autocomplete="new-password"><div class="err" id="pwErr"></div><button class="sb ghost" id="pwBtn">비밀번호 변경</button></div>'+
    '<div class="row"><button class="sb ghost" id="logoutBtn">로그아웃</button><button class="sb ghost" id="resetAcc">진행 초기화</button></div>';
  setCloudStatus();
  const md=k=>MODES[k]?MODES[k].name:'일반';
  $('hist').innerHTML=acc.history.length?'<table><thead><tr><th>결과</th><th>모드</th><th>맵</th><th>요원</th><th>점수</th><th>K / D / A</th><th>ACS</th><th>RR</th></tr></thead><tbody>'+acc.history.map(h=>
    '<tr><td class="'+(h.win?'w':'l')+'">'+(h.draw?'무승부':h.win?'승리':'패배')+'</td><td>'+md(h.mode)+'</td><td>'+(MAPS[h.map]?MAPS[h.map].kr:esc(h.map))+'</td><td>'+AG(h.agent).name+'</td><td class="num">'+esc(h.s)+'</td><td class="num">'+h.k+' / '+h.d+' / '+(h.a||0)+'</td><td class="num">'+(h.acs||0)+'</td><td class="num">'+(h.rr==null?'':(h.rr>0?'+':'')+h.rr)+'</td></tr>').join('')+'</tbody></table>'
    :'<div class="empty">아직 끝낸 매치가 없어요. 홈에서 첫 경기를 시작해 보세요.</div>';
  $('wMastery').innerHTML=WEAPONS.filter(w=>!w.temp).map(w=>{const k=acc.wm[w.id]||0,p=stepProgress(k,WM_STEPS);return '<div class="mi"><b>'+w.name+'<em>'+p.l+'</em></b><div class="mbar"><i style="width:'+Math.round(p.p*100)+'%"></i></div><span class="note">'+k+(p.next?' / '+p.next:'')+' 처치</span></div>';}).join('');
}
let resetArm=false;
$('tab-career').addEventListener('click',async e=>{
  const id=e.target.id;
  if(id==='nameSave'){const n=$('nameIn').value.trim().slice(0,14),t=$('tagIn').value.trim();
    if(!n){$('nameErr').textContent='이름을 적어 주세요.';return;}if(!/^[A-Za-z0-9]{3,5}$/.test(t)){$('nameErr').textContent='태그는 영문·숫자 3~5자예요.';return;}
    if(NET.db){try{const q=await NET.db.collection('players').where('nt','==',(n+'#'+t).toLowerCase()).limit(1).get();if(q.size&&q.docs[0].data().uid!==NET.uid){$('nameErr').textContent='이미 누가 쓰는 이름#태그예요.';return;}}catch(err){}}
    acc.name=n;acc.tag=t;save();publishProfile(true);toast('저장했어요: '+myNT());refreshLobby();}
  if(id==='pwBtn'){const r=await changePassword($('pwOld').value,$('pwNew').value);$('pwErr').textContent=r||'';if(!r){$('pwOld').value='';$('pwNew').value='';toast('비밀번호를 바꿨어요');}}
  if(id==='logoutBtn')logout();
  if(id==='resetAcc'){const b=e.target;if(!resetArm){resetArm=true;b.textContent='한 번 더 누르면 진행이 지워져요';setTimeout(()=>{resetArm=false;b.textContent='진행 초기화';},3000);return;}
    const keep={name:acc.name,tag:acc.tag,settings:acc.settings};acc=normalize(Object.assign(defData(),keep));store.users[accKey].data=acc;save();resetArm=false;viewAgent=null;refreshLobby();toast('진행을 초기화했어요');}
});

/* ---------- settings ---------- */
const XH_COLS=['#62d3db','#7ee0a1','#ffffff','#ffb547','#ff4f7b','#ff6fd8','#5aa8ff','#e8ff4a'];
function applySettings(){if(typeof renderKeys==='function')setTimeout(renderKeys,0);
  if(!acc)return;const s=S();
  touchUI=s.touch==null?(matchMedia('(pointer: coarse)').matches||('ontouchstart' in window)):!!s.touch;
  document.documentElement.style.setProperty('--tbs',s.tbs);
  setVolume(s.vol/100);setQuality(s.quality);lastGap=-1;
  $('fps').hidden=!s.showFps;
}
function bindRange(id,out,get,set,fmt){
  const el=$(id);el.addEventListener('input',()=>{set(parseFloat(el.value));$(out).textContent=fmt(parseFloat(el.value));applySettings();renderXhPrev();saveSoon();});
  return ()=>{el.value=get();$(out).textContent=fmt(get());};
}
let saveT=null;function saveSoon(){clearTimeout(saveT);saveT=setTimeout(save,400);}
const f2=v=>v.toFixed(2),f0=v=>String(Math.round(v)),fX=v=>'×'+v.toFixed(2);
const setBinds=[
  bindRange('sSens','oSens',()=>S().sens,v=>S().sens=v,f2),bindRange('sAds','oAds',()=>S().adsSens,v=>S().adsSens=v,fX),
  bindRange('sScope','oScope',()=>S().scopeSens,v=>S().scopeSens=v,fX),bindRange('sFov','oFov',()=>S().fov,v=>S().fov=v,f0),
  bindRange('sVol','oVol',()=>S().vol,v=>S().vol=v,f0),bindRange('sTbs','oTbs',()=>S().tbs,v=>S().tbs=v,fX),bindRange('sMAssist','oMAssist',()=>S().mAssist==null?.6:S().mAssist,v=>S().mAssist=v,v=>Math.round(v*100)+'%'),
  bindRange('sAssist','oAssist',()=>S().assist,v=>S().assist=v,v=>Math.round(v*100)+'%'),bindRange('sKeySens','oKeySens',()=>S().keySens,v=>S().keySens=v,fX),
  bindRange('sBotAim','oBotAim',()=>S().botAim,v=>S().botAim=v,fX),bindRange('sKillVol','oKillVol',()=>S().killVol,v=>S().killVol=v,f0),
  bindRange('sXhLen','oXhLen',()=>{const x=S().xh;return x.v?(x.v.P['0b']?x.v.P['0l']:0):x.len;},v=>{const x=S().xh;if(x.v){x.v.P['0l']=v;x.v.P['0b']=v>0||x.v.P['0g']?1:0;}else x.len=v;},f0),bindRange('sXhTh','oXhTh',()=>{const x=S().xh;return x.v?x.v.P['0t']:x.thick;},v=>{const x=S().xh;if(x.v)x.v.P['0t']=v;else x.thick=v;},f0),bindRange('sXhGap','oXhGap',()=>{const x=S().xh;return x.v?x.v.P['0o']:x.gap;},v=>{const x=S().xh;if(x.v)x.v.P['0o']=v;else x.gap=v;},f0)
];
[['sXhOut','outline'],['sXhDot','dot'],['sXhDyn','dyn']].forEach(([id,k])=>$(id).addEventListener('change',e=>{const x=S().xh,on=e.target.checked;if(x.v){const P=x.v.P;if(k==='outline')P.h=on?1:0;else if(k==='dot')P.d=on?1:0;else P['0m']=P['0f']=on?1:0;}else x[k]=on;applySettings();renderXhPrev();saveSoon();}));
$('sDroneAuto').addEventListener('change',e=>{S().droneAuto=e.target.checked;saveSoon();});
$('sAutoShop').addEventListener('change',e=>{S().autoShop=e.target.checked;saveSoon();});
function setDivot(on){const s=S();s.divot=on;if(on){s._preQ=s._preQ||s.quality;s.quality='low';if(s.assist==null)s.assist=.7;}else if(s._preQ){s.quality=s._preQ;delete s._preQ;}applySettings();saveSoon();renderSettings();if(typeof renderHome==='function'&&!$('lobby').hidden)renderHome();toast(on?'디벗 모드를 켰어요':'디벗 모드를 껐어요');}
$('sDivot').addEventListener('change',e=>setDivot(e.target.checked));
$('sAutoFire').addEventListener('change',e=>{S().autoFire=e.target.checked;saveSoon();});
[['sKillBan','killBan'],['sKillSnd','killSnd'],['sDmgNum','dmgNum'],['sShake','shake'],['sBob','bob'],['sInvY','invY']].forEach(([id,k])=>$(id).addEventListener('change',e=>{S()[k]=e.target.checked;saveSoon();}));
$('sFps').addEventListener('change',e=>{S().showFps=e.target.checked;applySettings();saveSoon();});
$('sLock').addEventListener('change',e=>{S().plock=e.target.checked;inp.noLock=!e.target.checked;if(!e.target.checked)try{document.exitPointerLock();}catch(_){}saveSoon();});
$('sTouch').addEventListener('change',e=>{S().touch=e.target.checked;applySettings();saveSoon();if(M)$('touch').hidden=!touchUI;document.body.classList.toggle('touch',touchUI);});
const segBind=(id,key)=>$(id).addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;S()[key]=b.dataset.v;if(M)M.me.scoped=false;applySettings();saveSoon();renderSettings();});
segBind('sAim','aimMode');segBind('sScopeMode','scopeMode');
$('sScopeMode').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;WEAPONS.filter(w=>w.scope).forEach(w=>zcfg(w.id).mode=b.dataset.v);renderZoomSet();});segBind('sQual','quality');segBind('sFoeCol','foeCol');segBind('sVmPos','vmPos');
$('sXhCol').innerHTML=XH_COLS.map(c=>'<button data-c="'+c+'" style="background:'+c+'" aria-label="조준점 색 '+c+'"></button>').join('');
$('sXhCol').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const x=S().xh;if(x.v){const h=xvHex(b.dataset.c),i=XV_COL.indexOf(h.slice(0,6));x.v.P.c=i>=0?i:8;x.v.P.b=i>=0?0:1;if(i<0)x.v.P.u=h;}else x.color=b.dataset.c;applySettings();renderSettings();saveSoon();});
function renderXhPrev(){if(!acc)return;const v=xvNow(),x=xhSlots(),q=xhSnp(),set=(id,t)=>{const c=$(id);if(c&&document.activeElement!==c)c.value=t;};xvPaint(xhPvCv,v.P,0,0,1);xvPaint(xhPvA,xhAds(),0,0,1);xvPaint(xhPvS,q&&q.d?xvDot(q):Object.assign({},XV_DEF,{h:0,'0b':0,'1b':0}),0,0,1);
  set('xhCode',xvCode(xhFull()));const own=x.a||v.g&&v.g.p===0&&v.A;set('xhCodeA',own?xvCode({g:{p:1},P:xhAds()}):'');$('xhReset').hidden=!x.v&&!x.a;$('xhNoA').hidden=!own;
  $('xhSlots').innerHTML=[1,2,3].map(j=>'<button type="button" data-i="'+j+'" class="'+(j===(x.i||1)?'sel':'')+'">'+(xhHas(j)?'조준선 '+j:'+ 조준선 '+j)+'</button>').join('');$('xhDel').hidden=Object.keys(x.sl).filter(j=>+j!==(x.i||1)).length<1;}
// VALORANT codes in and out
function xhApply(raw){const v=xvParse(raw),m=$('xhMsg');if(!v){m.textContent='코드를 읽을 수 없어요. 발로란트 설정 → 조준선에서 「프로필 코드 내보내기」로 복사한 코드를 그대로 붙여넣어 주세요.';m.className='err';return false;}
  S().xh.v=v;if(v.g.p===0&&v.A)delete S().xh.a;$('xhCode').blur();applySettings();renderSettings();save();const P=v.P,L=[];if(P['0b']&&P['0l']+(P['0g']?P['0v']:0)>0&&P['0t']>0)L.push('안쪽 선 '+P['0l']);if(P['1b']&&P['1l']>0&&P['1t']>0)L.push('바깥쪽 선 '+P['1l']);if(P.d)L.push('가운데 점 '+P.z);if(P.h&&P.o)L.push('테두리');if(v.g.p===0&&v.A)L.push('정조준용 따로');if(v.S)L.push('저격 점');
  m.textContent='발로란트 조준선을 적용했어요'+(L.length?' · '+L.join(' · '):'');m.className='note';return true;}
$('xhForm').addEventListener('submit',e=>{e.preventDefault();xhApply($('xhCode').value);});
function xhApplyA(raw){const v=xvParse(raw),m=$('xhMsg');if(!v){m.textContent='정조준용 코드를 읽을 수 없어요. 발로란트에서 복사한 코드를 그대로 붙여넣어 주세요.';m.className='err';return false;}S().xh.a={P:v.P};$('xhCodeA').blur();applySettings();renderSettings();save();m.textContent='정조준할 때 쓰는 조준선을 따로 넣었어요. 우클릭으로 줌하면 바뀌어요.';m.className='note';return true;}
$('xhFormA').addEventListener('submit',e=>{e.preventDefault();xhApplyA($('xhCodeA').value);});
$('xhCodeA').addEventListener('focus',()=>$('xhCodeA').select());
$('xhCodeA').addEventListener('paste',e=>{const t=(e.clipboardData||window.clipboardData).getData('text');if(xvParse(t)){e.preventDefault();$('xhCodeA').value=t.trim();xhApplyA(t);}});
$('xhNoA').addEventListener('click',()=>{const x=S().xh;delete x.a;if(x.v){x.v.A=null;x.v.g.p=1;}applySettings();renderSettings();save();$('xhMsg').textContent='정조준할 때도 평소 조준선을 써요.';$('xhMsg').className='note';});
$('xhSlots').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const j=+b.dataset.i,had=xhHas(j);xhPick(j);applySettings();renderSettings();save();$('xhMsg').textContent=had?'조준선 '+j+'을 쓰고 있어요.':'조준선 '+j+'을 만들었어요. 코드를 넣거나 아래에서 바꿔 보세요.';$('xhMsg').className='note';});
$('xhDel').addEventListener('click',()=>{const x=xhSlots(),i=x.i||1,o=[1,2,3].find(j=>j!==i&&x.sl[j]);if(!o)return;xhPick(o);delete x.sl[i];applySettings();renderSettings();save();$('xhMsg').textContent='조준선 '+i+'을 지웠어요.';$('xhMsg').className='note';});
$('xhCode').addEventListener('focus',()=>$('xhCode').select());
$('xhCode').addEventListener('paste',e=>{const t=(e.clipboardData||window.clipboardData).getData('text');if(xvParse(t)){e.preventDefault();$('xhCode').value=t.trim();xhApply(t);}});
$('xhCopy').addEventListener('click',()=>{const c=xvCode(xhFull());$('xhCode').value=c;const ok=()=>{$('xhMsg').textContent='내 조준선 코드를 복사했어요. 발로란트에도 그대로 붙여넣을 수 있어요.';$('xhMsg').className='note';},no=()=>{$('xhCode').focus();$('xhCode').select();$('xhMsg').textContent='코드를 골라 뒀어요. Ctrl+C로 복사해 주세요.';$('xhMsg').className='note';};try{navigator.clipboard.writeText(c).then(ok,no);}catch(e){no();}});
$('xhReset').addEventListener('click',()=>{delete S().xh.v;delete S().xh.a;applySettings();renderSettings();save();$('xhMsg').textContent='원래 조준선으로 돌아왔어요.';$('xhMsg').className='note';});
function renderZoomSet(){
  const list=WEAPONS.filter(w=>w.scope);
  $('zoomSet').innerHTML='<div class="lab" style="margin-top:10px">무기별 줌 설정</div>'+list.map(w=>{const c=zcfg(w.id);
    return '<div class="zw" data-w="'+w.id+'"><b>'+w.name+' · '+w.kr+'</b>'+
      '<div class="sl"><label>줌 배율</label><input type="range" data-k="mag" min="1.3" max="6" step="0.1" value="'+c.mag+'"><output>×'+(+c.mag).toFixed(1)+'</output></div>'+
      '<div class="sl"><label>줌 감도</label><input type="range" data-k="sens" min="0.1" max="1.5" step="0.05" value="'+c.sens+'"><output>×'+(+c.sens).toFixed(2)+'</output></div>'+
      '<div class="seg" data-k="mode"><button data-v="hold" class="'+(c.mode==='hold'?'sel':'')+'">누르고 있을 때만</button><button data-v="toggle" class="'+(c.mode==='toggle'?'sel':'')+'">한 번 눌러 켜고 끄기</button></div></div>';}).join('');
}
$('zoomSet').addEventListener('input',e=>{const r=e.target.closest('input[data-k]');if(!r)return;const wid=r.closest('.zw').dataset.w;const c=zcfg(wid);c[r.dataset.k]=parseFloat(r.value);r.nextElementSibling.textContent='×'+(+r.value).toFixed(r.dataset.k==='mag'?1:2);saveSoon();});
$('zoomSet').addEventListener('click',e=>{const b=e.target.closest('.seg[data-k] button');if(!b)return;const wid=b.closest('.zw').dataset.w;zcfg(wid).mode=b.dataset.v;if(M&&M.me)M.me.scoped=false;saveSoon();renderZoomSet();});
function renderSettings(){renderOnSet();
  if(!acc)return;setBinds.forEach(f=>f());renderZoomSet();
  {const P=xvNow().P;$('sXhOut').checked=!!P.h;$('sXhDot').checked=!!P.d;$('sXhDyn').checked=!!(P['0m']||P['0f']);}$('sTouch').checked=touchUI;$('sLock').checked=wantLock();$('sAutoShop').checked=!!S().autoShop;$('sDroneAuto').checked=S().droneAuto!==false;$('sFps').checked=!!S().showFps;
  $('sDivot').checked=!!S().divot;$('sAutoFire').checked=S().autoFire!==false;
  [['sKillBan','killBan'],['sKillSnd','killSnd'],['sDmgNum','dmgNum'],['sShake','shake'],['sBob','bob'],['sInvY','invY']].forEach(([id,k])=>$(id).checked=S()[k]!==false&&!!(S()[k]||k!=='invY'));
  [['sAim','aimMode'],['sScopeMode','scopeMode'],['sQual','quality'],['sFoeCol','foeCol'],['sVmPos','vmPos']].forEach(([id,k])=>[...$(id).children].forEach(b=>b.classList.toggle('sel',b.dataset.v===S()[k])));
  [...$('sXhCol').children].forEach(b=>b.classList.toggle('sel',xvHex(b.dataset.c).slice(0,6)===xvRgb(xvNow().P).slice(0,6)));
  renderXhPrev();permState();
}
async function permState(){
  const el=$('permState');try{const p=window.claude&&window.claude.use?await window.claude.use('permissions'):null;
    if(!p){el.textContent='이 화면에서는 권한 패널을 열 수 없어요.';$('permBtn').disabled=true;return;}
    const st=await p.state();const names={db:'저장',room:'실시간 연결',user:'계정 확인'};
    el.textContent=Object.keys(names).map(k=>names[k]+': '+(st&&st[k]&&st[k].state?({granted:'허용',denied:'거부',prompt:'묻기'}[st[k].state]||st[k].state):(st&&typeof st[k]==='string'?st[k]:'-'))).join(' · ');
  }catch(e){el.textContent='';}
}
$('permBtn').addEventListener('click',async()=>{try{const p=await window.claude.use('permissions');if(p)await p.manage();permState();}catch(e){toast('권한 패널을 열지 못했어요. 페이지 위쪽의 권한 메뉴를 써 주세요.');}});
function openSettingsOverlay(){$('setOvHome').appendChild($('setPanel'));renderSettings();$('setOv').hidden=false;}
$('setClose').addEventListener('click',()=>{$('setOv').hidden=true;$('setHome').appendChild($('setPanel'));});
$('pSetBtn').addEventListener('click',openSettingsOverlay);

/* ---------- crosshair: everything a VALORANT crosshair code can say (primary, ADS, sniper dot) ----------
   A code is 0;<general>;P;<primary>;A;<aim down sights>;S;<sniper scope>, key;value pairs, and leaves out whatever has its default. */
const XV_COL=['FFFFFF','00FF00','7FFF00','DFFF00','FFFF00','00FFFF','FF00FF','FF0000'];
const XV_DEF={c:0,u:'FFFFFFFF',h:1,b:0,t:1,o:.5,d:0,z:2,a:1,f:1,s:1,m:0,'0b':1,'0t':2,'0l':6,'0v':6,'0g':0,'0o':3,'0a':.8,'0m':0,'0s':1,'0f':1,'0e':1,'1b':1,'1t':2,'1l':2,'1v':2,'1g':0,'1o':10,'1a':.35,'1m':1,'1s':1,'1f':1,'1e':1};
const XV_MAX={c:8,t:6,o:1,z:6,a:1,'0t':10,'0l':20,'0v':20,'0o':20,'0a':1,'0s':3,'0e':3,'1t':10,'1l':20,'1v':20,'1o':40,'1a':1,'1s':3,'1e':3};
const XV_SNP={d:1,c:7,t:'FFFFFFFF',b:0,s:1,o:.75},XV_SMAX={c:8,s:4,o:1};
const xvHex=v=>{const m=/^#?([0-9a-f]{6})([0-9a-f]{2})?$/i.exec(v);return m?(m[1]+(m[2]||'FF')).toUpperCase():null;};
function xvParse(raw){
  const m=String(raw||'').replace(/[\s"'`]+/g,'').match(/0(?:;[0-9A-Za-z.#]*)+/);if(!m)return null;
  const q=m[0].split(';'),v={g:{p:1,c:0,s:0},P:Object.assign({},XV_DEF),A:null,S:null};let sec='g',got=0;
  for(let i=1;i<q.length;){const k=q[i];
    if(k==='P'||k==='A'||k==='S'){sec=k;got++;if(k==='A'&&!v.A)v.A=Object.assign({},XV_DEF);if(k==='S'&&!v.S)v.S=Object.assign({},XV_SNP);i++;continue;}
    if(k===''){i++;continue;}const x=q[i+1];i+=2;if(x===undefined||x==='')continue;
    const o=v[sec],D=sec==='g'?{p:1,c:0,s:0}:sec==='S'?XV_SNP:XV_DEF,MX=sec==='S'?XV_SMAX:sec==='g'?{}:XV_MAX;if(!(k in D))continue;
    if(typeof D[k]==='string'){const h=xvHex(x);if(h)o[k]=h;continue;}
    const n=parseFloat(x);if(!isFinite(n))continue;const top=MX[k]||1;o[k]=top===1&&!(k in MX)?(n?1:0):clamp(k==='c'?Math.round(n):n,0,top);if(sec==='g')got++;}
  return got?v:null;
}
const XV_ORD=['c','u','h','t','o','d','b','z','a','f','s','m','0b','0t','0l','0v','0g','0o','0a','0m','0s','0f','0e','1b','1t','1l','1v','1g','1o','1a','1m','1s','1f','1e'];
function xvCode(v){const o=['0'],n=x=>typeof x==='number'?String(Math.round(x*1000)/1000):x,g=v.g||{};
  if(g.p===0)o.push('p','0');if(g.c)o.push('c','1');if(g.s||v.A||v.S)o.push('s','1');
  const sec=(N,x,D,L)=>{const r=[];for(const k of L)if(x[k]!==undefined&&x[k]!==D[k])r.push(k,n(x[k]));if(r.length||N==='P')o.push(N,...r);};
  sec('P',v.P,XV_DEF,XV_ORD);if(v.A)sec('A',v.A,XV_DEF,XV_ORD);if(v.S)sec('S',v.S,XV_SNP,['d','b','c','t','s','o']);return o.join(';');}
// the game's own simple crosshair, said in the same terms
function xvOld(x){return {g:{p:1,c:0,s:0},P:Object.assign({},XV_DEF,{c:8,b:1,u:xvHex(x.color)||'62D3DBFF',h:x.outline?1:0,o:.8,d:x.dot?1:0,z:x.thick,f:0,'0b':x.len>0?1:0,'0t':x.thick,'0l':x.len,'0o':x.gap,'0a':1,'0m':x.dyn?1:0,'0f':x.dyn?1:0,'1b':0}),A:null,S:null,cone:x.dyn?1:0};}
const xvNow=()=>{const x=S().xh;return x.v&&x.v.P?x.v:xvOld(x);};
const xvRgb=(X,k)=>X.c===8?X[k||'u']:XV_COL[X.c]||XV_COL[0];
// one VALORANT pixel = one screen pixel (bigger on 4K and on phones, where a single pixel would vanish)
const xvUnit=()=>{const d=window.devicePixelRatio||1;return Math.max(1,Math.round(innerHeight*d/1080),d>=2?Math.round(d*.7):1);};
function xvPaint(cv,X,ef,em,fade,u){
  const d=u?1:Math.min(4,window.devicePixelRatio||1),U=u||xvUnit(),R=Math.ceil(130*d),W_=R*2;if(cv.width!==W_){cv.width=cv.height=W_;cv.style.width=cv.style.height=W_/d+'px';cv.style.left=cv.style.top=-R/d+'px';}
  const g=cv.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.clearRect(0,0,W_,W_);
  const px=n=>n>0?Math.max(1,Math.round(n*U)):0,grp=[];
  const arms=k=>{if(!X[k+'b'])return;const T=px(X[k+'t']),H=px(X[k+'l']),V=px(X[k+'g']?X[k+'v']:X[k+'l']);if(!T||!H&&!V)return;
    const e=Math.round((X[k+'m']?em*X[k+'s']:0)+(X[k+'f']?ef*X[k+'e']:0)),o=px(X[k+'o']),gap=Math.min(R-8-Math.max(H,V),X.m?Math.max(o,e):o+e),odd=T%2,h=T>>1,r=[];
    if(H)r.push([R-gap-H,R-h,H,T],[R+odd+gap,R-h,H,T]);if(V)r.push([R-h,R-gap-V,T,V],[R-h,R+odd+gap,T,V]);if(odd&&gap===0)r.push([R,R,1,1]);
    grp.push([r,X[k+'a']*(fade||1)]);};
  arms('1');arms('0');if(X.d){const Z=px(X.z);if(Z)grp.push([[[R-(Z>>1),R-(Z>>1),Z,Z]],X.a]);}
  const path=(r,w)=>{g.beginPath();for(const [x,y,a,b] of r)g.rect(x-w,y-w,a+w*2,b+w*2);};
  if(X.h&&X.t&&X.o){const w=px(X.t);g.fillStyle='rgba(0,0,0,'+X.o*(fade||1)+')';path([].concat(...grp.map(q=>q[0])),w);g.fill();g.globalCompositeOperation='destination-out';g.fillStyle='#000';path([].concat(...grp.map(q=>q[0])),0);g.fill();g.globalCompositeOperation='source-over';} // an outline goes around, never underneath
  const c=xvRgb(X),rgb=[0,2,4].map(i=>parseInt(c.slice(i,i+2),16)).join(',');for(const [r,a] of grp){if(a<=0)continue;g.fillStyle='rgba('+rgb+','+a+')';path(r,0);g.fill();}
}
const xhCv=document.createElement('canvas');xhCv.style.cssText='position:absolute;pointer-events:none';$('xh').insertBefore(xhCv,$('xh').firstChild);['xL','xR','xT','xB','xD'].forEach(id=>{const e=$(id);if(e)e.remove();});
const xhCell=id=>{const c=document.createElement('canvas'),h=$(id);c.style.cssText='position:absolute';h.textContent='';h.appendChild(c);return c;};
const xhPvCv=xhCell('xhPv'),xhPvA=xhCell('xhPvA'),xhPvS=xhCell('xhPvS');
const xhAds=()=>{const x=S().xh,v=xvNow();return x.a&&x.a.P?x.a.P:v.g&&v.g.p===0&&v.A?v.A:v.P;}; // zoomed in with a gun that has no scope
const xhSnp=()=>{const v=xvNow();return v.S||(S().xh.v?XV_SNP:null);};                              // a code without a sniper part means the default red dot
const xvDot=q=>Object.assign({},XV_DEF,{c:q.c,u:q.t,h:0,d:1,z:q.s*2,a:q.o,'0b':0,'1b':0});
const xhFull=()=>{const x=S().xh,v=xvNow();return x.a&&x.a.P?{g:Object.assign({},v.g,{p:0,s:1}),P:v.P,A:x.a.P,S:v.S}:v;};
/* three places for crosshairs: 4 goes from one to the next during a match */
const XH_K=['color','len','thick','gap','outline','dot','dyn','v','a'];
const xhTake=x=>JSON.parse(JSON.stringify(Object.fromEntries(XH_K.filter(k=>x[k]!=null).map(k=>[k,x[k]]))));
function xhSlots(){const x=S().xh;if(!x.sl){x.sl={2:Object.assign(xhTake(defSettings().xh),{v:xvParse('0;P;c;5;o;1;d;1;z;3;f;0;0b;0;1b;0')})};x.i=1;}return x;}
const xhHas=j=>{const x=xhSlots();return j===(x.i||1)||!!x.sl[j];};
function xhPick(j){const x=xhSlots(),i=x.i||1;if(j===i)return;const cur=xhTake(x);x.sl[i]=cur;const n=x.sl[j]||cur;for(const k of XH_K)delete x[k];Object.assign(x,JSON.parse(JSON.stringify(n)));x.i=j;lastGap=-1;saveSoon();}
function xhNext(){const x=xhSlots(),i=x.i||1;for(let q=1;q<3;q++){const j=(i-1+q)%3+1;if(xhHas(j)){xhPick(j);toast('조준선 '+j);return;}}toast('설정에서 조준선을 하나 더 만들어 주세요');}
const XV_RUN=66,XV_FIRE=30; // VALORANT pixels at full run / in the middle of a spray
const xhRun=e=>(e.aspd>1.5?Math.min(1,e.aspd/6.6):0)*(e.cs>.5?.65:1)*(e.scoped?.75:1)+(e.onGround?0:1.1);
let lastGap=-1;
function xhTick(me,w,sniper){ // called every frame, draws only when something moved
  const v=xvNow(),X=me.scoped&&!w.scope?xhAds():v.P,k=innerHeight*.9*(window.devicePixelRatio||1);let ef=0,em=0,fade=1;
  if(sniper){const q=xhSnp();if(!q||!q.d)return false;const key='s'+[q.c,q.t,q.s,q.o,xvUnit()].join();if(key!==lastGap){lastGap=key;xvPaint(xhCv,xvDot(q),0,0,1);}return true;}
  const s=curSpread(me,w);if(s>0){const mv=(me.aspd>1.5?w.move*Math.min(1,me.aspd/6.6):0)+(me.onGround?0:.09)+(M.now<me.stunT?.06:0),all=w.base+me.bloom+mv||1;ef=Math.round(s*me.bloom/all*k);em=Math.round(s*mv/all*k);}
  if(v.cone){const b=curSpread(me,w)*k+(w.pellets?w.cone*k:0);em=Math.round(b);ef=0;}
  else if(em>0||ef>0){const U=xvUnit();em=Math.max(Math.round(em*1.5),Math.round(xhRun(me)*XV_RUN*.75*U));ef=Math.round(ef*1.1);}
  if(X.f&&w.maxBloom&&me.bloom>0)fade=1-.45*Math.round(Math.min(1,me.bloom/w.maxBloom)*8)/8;
  const key=ef+'|'+em+'|'+fade+'|'+(X===v.P?'P':'A')+xvUnit();if(key!==lastGap){lastGap=key;xvPaint(xhCv,X,ef,em,fade);}return true;
}

/* ---------- crosshair maker: pick one, pull at it, see it move, take the code to VALORANT ----------
   Everything it can make is something a VALORANT code can say, so whatever is made here works there too. */
const XL_SET=[ // [name, code, note]
  ['오리','0;p;0;s;1;P;c;7;u;DB0B8AFF;o;1;d;1;z;6;a;0;f;0;m;1;0t;10;0l;9;0v;0;0g;1;0o;14;0a;0;0f;0;1t;6;1l;0;1v;3;1g;1;1o;0;1a;1;1s;0.053;1e;0.206;A;c;4;u;DB0B8AFF;o;0.585;d;1;z;6;a;0;f;0;s;0;m;1;0t;6;0l;0;0v;3;0g;1;0o;4;0a;1;0f;0;1t;3;1l;8;1v;0;1g;1;1o;18;1a;1;1m;0;1e;0.29;S;b;1;c;8;t;DB0B8AFF','AC님 · 입 벌림'],
  ['안경','0;s;1;P;c;8;t;2;o;1;d;1;b;1;a;0.46;f;0;0t;10;0l;14;0v;0;0g;1;0o;5;0a;0.308;0f;0;1t;1;1l;6;1v;0;1g;1;1o;18;1a;0;1m;0;1f;0',''],
  ['눈','0;s;1;P;u;FFFFF0FF;o;1;0t;6;0l;4;0v;0;0g;1;0o;2;0a;1;0f;0;1t;1;1l;1;1v;0;1g;1;1o;3;1a;1;1m;0;1f;0;S;c;0;s;0.603;o;1',''],
  ['인생네컷','0;P;t;6;o;1;0t;10;0l;0;0v;20;0g;1;0o;5;0a;1;0f;0;1t;10;1l;0;1v;10;1g;1;1o;2;1a;1;1m;0;1f;0',''],
  ['X조준선','0;s;1;P;c;7;o;1;0t;9;0l;1;0o;4;0a;1;0f;0;1t;1;1o;2;1a;1;1m;0;1f;0',''],
  ['화살표','0;c;1;s;1;P;c;8;u;000000FF;h;0;b;1;f;0;0t;1;0o;2;0a;1;0f;0;1t;3;1o;5;1a;1;1m;0;1f;0;S;s;0.8',''],
  ['다이아몬드','0;s;1;P;c;2;h;0;d;1;z;4;f;0;0l;2;0o;1;0a;1;0f;0;1t;0;1l;0;1o;0;1a;0;1m;0;1f;0;S;s;1.031;o;1',''],
  ['역기','0;P;c;7;o;1;0t;1;0l;10;0v;3;0g;1;0o;2;0a;1;0f;0;1t;10;1l;1;1v;0;1g;1;1o;16;1a;1;1m;0;1f;0',''],
  ['톡톡 점','0;P;c;5;o;1;f;0;0l;2;0o;0;0a;1;0m;1;0s;0.1;0e;0.25;1b;0','움직이면 흩어짐'],
  ['자동문','0;P;c;4;o;1;d;1;f;0;0t;10;0l;5;0v;0;0g;1;0o;0;0a;0.55;0m;1;0s;0.12;0e;0.3;1b;0','움직이면 열림'],
  ['로봇','0;P;c;1;o;1;f;0;0t;4;0l;4;0v;0;0g;1;0o;4;0a;1;0f;0;1t;8;1l;0;1g;1;1o;5;1a;1;1s;0.07;1e;0.2','움직이면 턱 내려감'],
  ['브레이킹 연습','0;P;c;1;o;1;d;1;f;0;0a;1;0m;1;0s;0.35;0f;0;1b;0','멈춘 순간 딱 모임']];
const XL_M=[0,.02,.035,.053,.08,.12,.16,.2,.25,.3,.4,.5,.65,.8,1,1.25,1.5,2,2.5,3];
const xlTmp=document.createElement('canvas');
// crosshair X, m = 0..1 how fast I run, f = 0..1 how long I fire, z screen pixels for one VALORANT pixel
function xvShow(g,w,h,X,m,f,z){xvPaint(xlTmp,X,f*XV_FIRE,m*XV_RUN,1,1);const R=xlTmp.width/2,q=Math.min(R,Math.ceil(Math.max(w,h)/2/z)+1);g.imageSmoothingEnabled=false;g.drawImage(xlTmp,R-q,R-q,q*2,q*2,Math.round(w/2)-q*z,Math.round(h/2)-q*z,q*2*z,q*2*z);}
const xvReach=X=>{let x=4,y=4;const w=X.h?X.t:0;for(const k of '01')if(X[k+'b']&&X[k+'t']){const l=X[k+'l'],v=X[k+'g']?X[k+'v']:l,t=X[k+'t']/2+w,o=X[k+'o']+w;if(l){x=Math.max(x,o+l);y=Math.max(y,t);}if(v){y=Math.max(y,o+v);x=Math.max(x,t);}}if(X.d){x=Math.max(x,X.z/2+w);y=Math.max(y,X.z/2+w);}return [x,y];}; // half its width and height
const xvFit=(X,w,h,a,b,add)=>{const [x,y]=xvReach(X);return Math.max(a,Math.min(b,Math.floor(Math.min(w/2/(x+(add||0)),h/2/(y+(add||0))))));};
const xvMoves=X=>['0','1'].some(k=>X[k+'b']&&X[k+'t']&&(X[k+'l']||X[k+'g']&&X[k+'v'])&&X[k+'m']&&X[k+'s']>0);
// run - stop - run - stop, as one line of time (seconds -> 0..1)
const xlLoop=t=>{const u=t%2.6;return u<.9?0:u<1.02?(u-.9)/.12:u<1.9?1:u<1.98?1-(u-1.9)/.08:0;};
const XL={on:false,v:null,part:'P',sel:'0',st:'auto',bg:0,undo:[],keys:{},vx:0,vz:0,fire:0,mt:0,drag:null,hov:null,last:0,z:8,brk:null};
/* the row of ready-made ones */
function xlCards(box){box.innerHTML=XL_SET.map((p,i)=>'<button type="button" class="xlK" data-i="'+i+'"><canvas width="176" height="104"></canvas><b>'+p[0]+'</b>'+(p[2]?'<small>'+p[2]+'</small>':'')+'</button>').join('');
  box.addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(b){clickSfx();xlLoad(+b.dataset.i);}});}
const xlParsed=[];const xlGet=i=>xlParsed[i]||(xlParsed[i]=xvParse(XL_SET[i][1]));
function xlDrawCards(box,t){[...box.children].forEach((b,i)=>{const X=xlGet(i).P,mv=xvMoves(X),c=b.firstChild,m=mv?xlLoop(t+i*.17):0,key=mv?Math.round(m*40):-1;if(b._k===key)return;b._k=key;const g=c.getContext('2d');g.clearRect(0,0,176,104);xvShow(g,176,104,X,m,0,xvFit(X,166,92,1,5,mv?4:0));});}
function xlLoad(i){xlPush();const v=JSON.parse(JSON.stringify(xlGet(i)));xlPut(v);XL.v=v;XL.part='P';xlUI();toast(XL_SET[i][0]+' 불러왔어요 · 색이랑 모양을 바꿔 보세요');}
/* what is being edited is always the crosshair in use, in VALORANT's own terms */
function xlTake(){const x=S().xh,v=JSON.parse(JSON.stringify(x.v&&x.v.P?xhFull():xvOld(x)));if(!v.g)v.g={p:1,c:0,s:0};delete v.cone;return v;}
function xlPut(v){const x=S().xh;x.v=v;delete x.a;lastGap=-1;renderXhPrev();saveSoon();}
function xlPush(){XL.undo.push(JSON.stringify([S().xh.i||1,xhTake(S().xh)]));if(XL.undo.length>60)XL.undo.shift();}
function xlUndo(){const u=XL.undo.pop();if(!u){toast('더 되돌릴 게 없어요');return;}const [i,o]=JSON.parse(u),x=S().xh;if((x.i||1)!==i)xhPick(i);for(const k of XH_K)delete x[k];Object.assign(x,o);XL.v=xlTake();lastGap=-1;renderXhPrev();saveSoon();xlUI();}
const xlX=()=>{const v=XL.v;return XL.part==='S'?null:XL.part==='A'&&v.g.p===0&&v.A?v.A:v.P;};
/* ---------- the window ---------- */
const xlEl=document.createElement('div');xlEl.id='xhLab';xlEl.className='ov';xlEl.hidden=true;xlEl.innerHTML='<div class="xlW"><div class="xlH"><h2>조준선 만들기</h2><div class="seg" id="xlSl"></div><span class="xlSp"></span><button class="sb" type="button" id="xlCopy">📋 발로란트로 복사</button><button class="sb ghost" type="button" id="xlUndo">↶ 되돌리기</button><button class="go ghost" type="button" id="xlClose">완료</button></div>'+
  '<div class="xlM"><div class="xlL"><div class="lab">모음 · 눌러서 불러오기</div><div class="xlG" id="xlG"></div></div>'+
  '<div class="xlS"><div class="xlB" id="xlB"><canvas id="xlC"></canvas><div class="xlR"><canvas id="xlCr" width="150" height="90"></canvas><span>실제 크기</span></div><div class="xlTip" id="xlTip"></div></div>'+
  '<div class="row xlRow"><div class="seg" id="xlSt"><button data-v="auto">▶ 왔다갔다</button><button data-v="stop">멈춤</button><button data-v="run">움직일 때</button><button data-v="fire">쏠 때</button></div><div class="seg" id="xlBg"><button data-v="0">밝은 벽</button><button data-v="1">어두운 곳</button><button data-v="2">하늘</button></div></div>'+
  '<p class="note" id="xlHelp"></p></div>'+
  '<div class="xlP"><div class="seg" id="xlPt"><button data-v="P">평소</button><button data-v="A">정조준</button><button data-v="S">스나</button></div><div id="xlF"></div></div></div></div>';
document.body.appendChild(xlEl);
xlCards($('xlG'));
function xlOpen(){XL.on=true;XL.v=xlTake();XL.part='P';XL.st='auto';XL.undo.length=0;XL.keys={};XL.vx=XL.vz=XL.fire=0;xlEl.hidden=false;xlUI();XL.last=performance.now();requestAnimationFrame(xlFrame);}
function xlClose(){XL.on=false;xlEl.hidden=true;save();if(typeof renderSettings==='function')renderSettings();}
$('xlClose').onclick=()=>{clickSfx();xlClose();};$('xlUndo').onclick=()=>{clickSfx();xlUndo();};
$('xlCopy').onclick=()=>{const c=xvCode(XL.v),ok=()=>toast('복사했어요! 발로란트 설정 → 조준선 → 프로필 코드 가져오기에 붙여넣으면 돼요');try{navigator.clipboard.writeText(c).then(ok,()=>copyText(c));}catch(e){copyText(c);}};
$('xlSl').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;clickSfx();xhPick(+b.dataset.i);XL.v=xlTake();XL.part='P';xlUI();});
$('xlSt').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;clickSfx();XL.st=b.dataset.v;xlSeg();});
$('xlBg').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;clickSfx();XL.bg=+b.dataset.v;xlSeg();});
$('xlPt').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;clickSfx();XL.part=b.dataset.v;XL.sel='0';xlUI();});
function xlSeg(){[...$('xlSt').children].forEach(b=>b.classList.toggle('sel',b.dataset.v===XL.st));[...$('xlBg').children].forEach(b=>b.classList.toggle('sel',+b.dataset.v===XL.bg));[...$('xlPt').children].forEach(b=>b.classList.toggle('sel',b.dataset.v===XL.part));}
/* ---------- the controls ---------- */
const xlSl=(k,n,max,val,txt,step)=>'<div class="sl"><label>'+n+'</label><input type="range" data-k="'+k+'" min="0" max="'+max+'" step="'+(step||1)+'" value="'+val+'"><output>'+txt+'</output></div>';
const xlMi=v=>{let b=0;XL_M.forEach((x,i)=>{if(Math.abs(x-v)<Math.abs(XL_M[b]-v))b=i;});return Math.max(1,b);},xlMt=(on,v)=>on&&v>0?Math.round(v*1000)/10+'%':'그대로';
function xlColor(c,u){const h=c===8?u.slice(0,6):XV_COL[c];return '<div class="xlCol">'+XV_COL.map((x,i)=>'<button type="button" data-c="'+i+'" class="'+(c===i?'sel':'')+'" style="background:#'+x+'" aria-label="색 '+(i+1)+'"></button>').join('')+'<label class="'+(c===8?'sel':'')+'" title="마음대로 고르기" style="'+(c===8?'background:#'+u.slice(0,6):'')+'"><input type="color" data-cu="1" value="#'+h.toLowerCase()+'">'+(c===8?'':'🎨')+'</label></div>';}
function xlGroup(X,k){const on=!!X[k+'b'],g=!!X[k+'g'],L=k==='0'?20:10,O=k==='0'?20:40;
  let h='<div class="xlBx'+(XL.sel===k?' cur':'')+'" data-g="'+k+'"><label class="ck"><input type="checkbox" data-t="'+k+'b"'+(on?' checked':'')+'> <b>'+(k==='0'?'안쪽 선':'바깥 선')+'</b></label>';
  if(on){h+=xlSl(k+'l','가로 길이',L,X[k+'l'],X[k+'l'])+(g?xlSl(k+'v','세로 길이',L,X[k+'v'],X[k+'v']):'')+'<label class="ck sm"><input type="checkbox" data-t="'+k+'g"'+(g?' checked':'')+'> 가로·세로 길이 따로</label>'+
    xlSl(k+'t','두께',10,X[k+'t'],X[k+'t'])+xlSl(k+'o','가운데서 거리',O,X[k+'o'],X[k+'o'])+xlSl(k+'a','진하기',1,X[k+'a'],Math.round(X[k+'a']*100)+'%',.05)+
    '<div class="xlMv">'+xlSl(k+'s','🏃 움직이면 벌어짐',XL_M.length-1,X[k+'m']&&X[k+'s']>0?xlMi(X[k+'s']):0,xlMt(X[k+'m'],X[k+'s']))+xlSl(k+'e','🔫 쏘면 벌어짐',XL_M.length-1,X[k+'f']&&X[k+'e']>0?xlMi(X[k+'e']):0,xlMt(X[k+'f'],X[k+'e']))+'</div>';}
  return h+'</div>';}
function xlFields(){const v=XL.v;let h='';
  if(XL.part==='S'){const q=v.S||XV_SNP;h='<p class="note">저격총 스코프 가운데에 찍히는 점이에요.</p><label class="ck"><input type="checkbox" data-t="d"'+(q.d?' checked':'')+'> <b>점 보이기</b></label>'+(q.d?xlColor(q.c,q.t)+xlSl('s','크기',4,q.s,Math.round(q.s*100)/100,.05)+xlSl('o','진하기',1,q.o,Math.round(q.o*100)+'%',.05):'');return h;}
  if(XL.part==='A'){const on=v.g.p===0&&!!v.A;h='<label class="ck"><input type="checkbox" data-ads="1"'+(on?' checked':'')+'> <b>우클릭으로 줌하면 다른 모양 쓰기</b></label><p class="note">스나 말고 돌격소총처럼 살짝 줌하는 총에서 바뀌어요.</p>';if(!on)return h;}
  const X=xlX();h+='<div class="xlBx"><b>색</b>'+xlColor(X.c,X.u)+'</div>'+xlGroup(X,'0')+xlGroup(X,'1')+
    '<div class="xlBx'+(XL.sel==='d'?' cur':'')+'" data-g="d"><label class="ck"><input type="checkbox" data-t="d"'+(X.d?' checked':'')+'> <b>가운데 점</b></label>'+(X.d?xlSl('z','크기',6,X.z,X.z)+xlSl('a','진하기',1,X.a,Math.round(X.a*100)+'%',.05):'')+'</div>'+
    '<div class="xlBx"><label class="ck"><input type="checkbox" data-t="h"'+(X.h?' checked':'')+'> <b>검은 테두리</b></label>'+(X.h?xlSl('t','두께',6,X.t,X.t)+xlSl('o','진하기',1,X.o,Math.round(X.o*100)+'%',.05):'')+'</div>'+
    '<div class="xlBx"><label class="ck sm"><input type="checkbox" data-t="f"'+(X.f?' checked':'')+'> 쏘는 동안 위쪽 선 흐려지기</label><label class="ck sm"><input type="checkbox" data-t="m"'+(X.m?' checked':'')+'> 벌어질 때 원래 거리에서 안 더하기 (오리 입처럼 딱 맞물릴 때)</label></div>';
  return h;}
function xlUI(){if(!XL.on)return;$('xlSl').innerHTML=[1,2,3].map(j=>'<button type="button" data-i="'+j+'" class="'+(j===(S().xh.i||1)?'sel':'')+'">'+(xhHas(j)?'조준선 '+j:'+ '+j)+'</button>').join('');xlSeg();const f=$('xlF'),y=f.parentNode.scrollTop;f.innerHTML=xlFields();f.parentNode.scrollTop=y;$('xlUndo').disabled=!XL.undo.length;
  $('xlHelp').innerHTML=touchUI?'그림을 손가락으로 끌면 모양이 바뀌어요. 「움직일 때」를 눌러 모양이 어떻게 바뀌는지 봐요.':'그림의 네모 손잡이를 <b>끌어서</b> 만들어요. <b>W A S D</b>를 누르면 진짜 뛰는 것처럼 벌어지고, 반대 키를 톡 누르면(브레이킹) 바로 모여요. 빈 곳을 누르고 있으면 쏘는 모양이에요.';}
let xlEdT=0;const xlEdit=()=>{const t=performance.now();if(t-xlEdT>700)xlPush();xlEdT=t;$('xlUndo').disabled=false;}; // one drag of a slider is one step back
$('xlF').addEventListener('input',e=>{const i=e.target,v=XL.v;if(i.dataset.cu){xlEdit();const o=XL.part==='S'?(v.S=v.S||Object.assign({},XV_SNP)):xlX();o.c=8;o.b=1;o[XL.part==='S'?'t':'u']=i.value.slice(1).toUpperCase()+'FF';xlPut(v);return;}
  const k=i.dataset.k;if(!k)return;xlEdit();const n=+i.value,out=i.nextElementSibling;
  if(XL.part==='S'){const q=v.S=v.S||Object.assign({},XV_SNP);q[k]=n;out.textContent=k==='o'?Math.round(n*100)+'%':n;xlPut(v);return;}
  const X=xlX();
  if(k==='0s'||k==='1s'||k==='0e'||k==='1e'){const g=k[0],w=k[1]==='s'?'m':'f';X[g+w]=n?1:0;X[k]=n?XL_M[n]:1;out.textContent=xlMt(X[g+w],X[k]);if(XL.st==='stop')XL.st=k[1]==='s'?'run':'fire',xlSeg();}
  else{X[k]=n;out.textContent=/a$/.test(k)||k==='o'?Math.round(n*100)+'%':n;}
  if(/^[01]/.test(k)&&XL.sel!==k[0]){XL.sel=k[0];document.querySelectorAll('#xlF .xlBx').forEach(b=>b.classList.toggle('cur',b.dataset.g===XL.sel));}
  xlPut(v);});
$('xlF').addEventListener('change',e=>{const i=e.target,v=XL.v;if(i.dataset.cu){xlUI();return;}if(i.dataset.ads){xlPush();if(i.checked){v.g.p=0;v.g.s=1;if(!v.A)v.A=JSON.parse(JSON.stringify(v.P));}else v.g.p=1;xlPut(v);xlUI();return;}
  const t=i.dataset.t;if(!t)return;xlPush();const o=XL.part==='S'?(v.S=v.S||Object.assign({},XV_SNP)):xlX();o[t]=i.checked?1:0;if((t==='0g'||t==='1g')&&i.checked)o[t[0]+'v']=o[t[0]+'l'];if((t==='0b'||t==='1b')&&i.checked){const g=t[0];if(!o[g+'t'])o[g+'t']=2;if(!o[g+'l']&&!(o[g+'g']&&o[g+'v']))o[g+'l']=4;if(!o[g+'a'])o[g+'a']=1;XL.sel=g;}if(t==='d'&&i.checked&&XL.part!=='S'){if(!o.z)o.z=2;if(!o.a)o.a=1;XL.sel='d';}xlPut(v);xlUI();});
$('xlF').addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(!b)return;clickSfx();xlPush();const v=XL.v,o=XL.part==='S'?(v.S=v.S||Object.assign({},XV_SNP)):xlX();o.c=+b.dataset.c;o.b=0;xlPut(v);xlUI();});
/* ---------- the picture: pull at the handles ---------- */
// handles of the chosen lines, in VALORANT pixels from the centre: [what, x, y, direction]
function xlHandles(X){const k=XL.sel,H=[];if(k==='d'){if(X.d){const z=X.z/2;H.push(['z',z,z,'xy']);}return H;}if(!X[k+'b'])return H;const g=X[k+'g'],l=X[k+'l'],v=g?X[k+'v']:l,t=X[k+'t'],o=X[k+'o'];
  if(l>0||!v){H.push([k+'l',o+l,0,'x'],[k+'o',o,0,'x']);if(l>1)H.push([k+'t',o+l/2,-t/2,'y']);}
  if(v>0&&(g||!l)){H.push([k+(g?'v':'l'),0,-(o+v),'y'],[k+'o',0,-o,'y']);if(v>1&&!l)H.push([k+'t',t/2,-(o+v/2),'x']);}
  return H;}
const XL_HN={l:'길이',v:'세로 길이',o:'거리',t:'두께',z:'점 크기'};
function xlPos(e){const r=$('xlC').getBoundingClientRect();return [(e.clientX-r.left-r.width/2)/XL.z,(e.clientY-r.top-r.height/2)/XL.z];}
function xlHit(p,touch){const X=xlX();if(!X)return null;let best=null,bd=(touch?26:13)/XL.z;for(const h of xlHandles(X)){for(const [sx,sy] of h[3]==='xy'?[[1,1],[-1,-1],[1,-1],[-1,1]]:[[1,1],[-1,-1]]){const d=Math.hypot(p[0]-h[1]*sx,p[1]-h[2]*sy);if(d<bd){bd=d;best={h,sx:h[1]*sx<0?-1:1,sy:h[2]*sy<0?-1:1};}}}
  if(best)return best;
  for(const k of ['0','1']){if(!X[k+'b'])continue;const g=X[k+'g'],l=X[k+'l'],v=g?X[k+'v']:l,t=X[k+'t']/2+1,o=X[k+'o'],ax=Math.abs(p[0]),ay=Math.abs(p[1]);if(l&&ay<=t&&ax>=o-1&&ax<=o+l+1||v&&ax<=t&&ay>=o-1&&ay<=o+v+1)return {pick:k};}
  if(X.d&&Math.abs(p[0])<=X.z/2+1&&Math.abs(p[1])<=X.z/2+1)return {pick:'d'};return null;}
const xlC=$('xlC');
xlC.addEventListener('pointerdown',e=>{if(e.button)return;e.preventDefault();const p=xlPos(e),q=xlHit(p,e.pointerType==='touch');try{xlC.setPointerCapture(e.pointerId);}catch(_){}
  if(q&&q.pick&&q.pick!==XL.sel){XL.sel=q.pick;xlUI();const b=document.querySelector('#xlF .cur');if(b)b.scrollIntoView({block:'nearest'});return;}
  if(q&&q.pick)return;if(!q){XL.shoot=true;return;}const X=xlX();xlPush();XL.drag={k:q.h[0],ax:q.h[3],sx:q.sx,sy:q.sy,x:p[0],y:p[1],v:X[q.h[0]]};XL.stWas=XL.st;XL.st='stop';});
xlC.addEventListener('pointermove',e=>{const p=xlPos(e),D=XL.drag;if(!D){const q=xlHit(p,false);XL.hov=q&&q.h?q.h[0]:q&&q.pick?q.pick:null;xlC.style.cursor=q?(q.pick?'pointer':q.h[3]==='x'?'ew-resize':q.h[3]==='y'?'ns-resize':'nwse-resize'):'crosshair';return;}
  const X=xlX(),dx=(p[0]-D.x)*D.sx,dy=(p[1]-D.y)*D.sy,f=D.k==='z'||D.k[1]==='t'?2:1,d=D.ax==='x'?dx:D.ax==='y'?dy:Math.max(dx,dy),mx=D.k==='z'?6:/t$/.test(D.k)?10:D.k==='0o'?20:D.k==='1o'?40:D.k[0]==='1'?10:20,mn=/[tz]$/.test(D.k)?1:0,n=Math.max(mn,Math.min(mx,Math.round(D.v+d*f)));
  if(n===X[D.k])return;X[D.k]=n;xlPut(XL.v);const i=document.querySelector('#xlF [data-k="'+D.k+'"]');if(i){i.value=n;i.nextElementSibling.textContent=n;}});
const xlUp=()=>{XL.shoot=false;if(XL.drag){XL.drag=null;XL.st=XL.stWas||'auto';xlUI();}};xlC.addEventListener('pointerup',xlUp);xlC.addEventListener('pointercancel',xlUp);
// try it with the real keys: the same feet as in the game
['keydown','keyup'].forEach(T=>addEventListener(T,e=>{if(!XL.on||e.target&&(e.target.tagName==='INPUT'&&e.target.type!=='range'&&e.target.type!=='checkbox'))return;const dn=T==='keydown';
  if(dn&&e.code==='Escape'){e.preventDefault();e.stopImmediatePropagation();xlClose();return;}if(dn&&e.code==='KeyZ'&&(e.ctrlKey||e.metaKey)){e.preventDefault();e.stopImmediatePropagation();xlUndo();return;}
  if(['KeyW','KeyA','KeyS','KeyD','ShiftLeft'].includes(e.code)){e.preventDefault();e.stopImmediatePropagation();if(dn&&!e.repeat){const o={KeyA:'KeyD',KeyD:'KeyA',KeyW:'KeyS',KeyS:'KeyW'}[e.code];if(o&&Math.hypot(XL.vx,XL.vz)>4&&(o==='KeyD'?XL.vx>3:o==='KeyA'?XL.vx<-3:o==='KeyS'?XL.vz>3:XL.vz<-3))XL.brk={ctr:true};}
    if(!dn&&XL.keys[e.code]&&Math.hypot(XL.vx,XL.vz)>4&&!XL.brk)XL.brk={ctr:false};XL.keys[e.code]=dn;XL.keyT=performance.now();}},true));
const XL_BGS=[['#a9b0b4','#8f979c','#b9bfc2'],['#1d232b','#11161c','#28303a'],['#8fc0e6','#d9e8f2','#7fa86b']];
function xlFrame(t){if(!XL.on)return;requestAnimationFrame(xlFrame);const dt=Math.min(.05,(t-XL.last)/1000);XL.last=t;
  // feet
  const K=XL.keys,tx=(K.KeyD?1:0)-(K.KeyA?1:0),tz=(K.KeyS?1:0)-(K.KeyW?1:0),n=Math.hypot(tx,tz)||1,sp=K.ShiftLeft?3.3:6.6;let v=Math.hypot(XL.vx,XL.vz);
  for(let q=0,N=Math.max(1,Math.round(dt/.004)),h=dt/N,k=Math.min(1,h*14);q<N;q++){XL.vx+=(tx/n*sp-XL.vx)*k;XL.vz+=(tz/n*sp-XL.vz)*k;v=Math.hypot(XL.vx,XL.vz);if(XL.brk&&!XL.brk.ok){XL.brk.s=(XL.brk.s||0)+h;if(v<=1.5)XL.brk.ok=true;}} // small steps: the time it takes must not depend on the screen
  const man=t-(XL.keyT||-1e9)<2500;
  let m=v>1.5?Math.min(1,v/6.6):0,f=0;if(!man&&XL.st==='auto')m=xlLoop(t/1000);else if(!man&&XL.st==='run')m=1;else if(!man)m=0;
  if(XL.brk&&XL.brk.ok){const s=XL.brk.s;XL.msg=[XL.brk.ctr?'브레이킹! '+Math.max(.01,s).toFixed(2)+'초 만에 모였어요':'키만 뗐어요 · '+s.toFixed(2)+'초 (반대 키를 톡 누르면 더 빨라요)',t,XL.brk.ctr];XL.brk=null;}
  if(XL.st==='fire'||XL.shoot)XL.fire=Math.min(1,XL.fire+dt*2.6);else XL.fire=Math.max(0,XL.fire-dt*5);f=XL.fire;
  const box=$('xlB'),dp=Math.min(2,window.devicePixelRatio||1),W0=box.clientWidth,H0=box.clientHeight;if(!W0||!H0)return;const c=xlC;if(c.width!==Math.round(W0*dp)||c.height!==Math.round(H0*dp)){c.width=Math.round(W0*dp);c.height=Math.round(H0*dp);}
  const g=c.getContext('2d'),W1=c.width,H1=c.height,B=XL_BGS[XL.bg],gr=g.createLinearGradient(0,0,0,H1);gr.addColorStop(0,B[0]);gr.addColorStop(.62,B[1]);gr.addColorStop(.63,B[2]);gr.addColorStop(1,B[2]);g.fillStyle=gr;g.fillRect(0,0,W1,H1);
  let X=xlX();const sn=XL.part==='S';if(sn){const q=XL.v.S||XV_SNP;X=q.d?xvDot(q):Object.assign({},XV_DEF,{h:0,d:0,'0b':0,'1b':0});g.fillStyle='#000';g.fillRect(0,H1/2-dp/2,W1,dp);g.fillRect(W1/2-dp/2,0,dp,H1);}
  const zt=xvFit(X,W1*.8,H1*.8,3,Math.round(16*dp),xvMoves(X)?5:1);if(!XL.drag)XL.zz=zt;const z=XL.zz||zt;XL.z=z/dp;
  if(!sn){g.strokeStyle=XL.bg===1?'rgba(255,255,255,.05)':'rgba(0,0,0,.05)';g.lineWidth=1;g.beginPath();for(let x=Math.round(W1/2)%z;x<W1;x+=z){g.moveTo(x+.5,0);g.lineTo(x+.5,H1);}for(let y=Math.round(H1/2)%z;y<H1;y+=z){g.moveTo(0,y+.5);g.lineTo(W1,y+.5);}g.stroke();}
  xvShow(g,W1,H1,X,sn?0:m,sn?0:f,z);
  if(!sn&&m===0&&f<.05){for(const h of xlHandles(X)){for(const s of h[3]==='xy'?[[1,1],[-1,-1]]:[[1,1],[-1,-1]]){const x=W1/2+h[1]*s[0]*z,y=H1/2+h[2]*s[1]*z,r=(XL.hov===h[0]?6:4.5)*dp;g.fillStyle=XL.hov===h[0]||XL.drag&&XL.drag.k===h[0]?'#ffb547':'#fff';g.strokeStyle='#0d131a';g.lineWidth=1.5*dp;g.beginPath();g.rect(x-r,y-r,r*2,r*2);g.fill();g.stroke();}}}
  const cr=$('xlCr');if(cr.width!==Math.round(150*dp)){cr.width=Math.round(150*dp);cr.height=Math.round(90*dp);}const g2=cr.getContext('2d');g2.fillStyle=B[1];g2.fillRect(0,0,cr.width,cr.height);if(sn){g2.fillStyle='#000';g2.fillRect(0,cr.height/2-dp/2,cr.width,dp);g2.fillRect(cr.width/2-dp/2,0,dp,cr.height);}xvShow(g2,cr.width,cr.height,X,sn?0:m,sn?0:f,Math.max(1,Math.round(dp)));
  const tip=$('xlTip');let s='',cls='';if(XL.drag){s=XL_HN[XL.drag.k.slice(-1)]+' '+xlX()[XL.drag.k];}else if(XL.msg&&t-XL.msg[1]<2600){s=XL.msg[0];cls=XL.msg[2]?'ok':'';}else if(!sn&&(m>0||f>.1))s=m>0?'움직이는 중':'쏘는 중';else if(XL.hov&&XL_HN[String(XL.hov).slice(-1)]&&String(XL.hov).length>1||XL.hov==='z')s=XL_HN[String(XL.hov).slice(-1)]+' · 끌어서 바꾸기';else if(!sn)s='멈춤 · 정확해요',cls='ok';
  if(tip.textContent!==s)tip.textContent=s;tip.className='xlTip '+cls;
  if((XL.cf=(XL.cf||0)+1)%4===0)xlDrawCards($('xlG'),t/1000);}
/* in the settings box: the way in, and the ready-made ones */
{const box=$('xhPv').closest('.box'),d=document.createElement('div');d.className='xlIn';d.innerHTML='<button class="go" type="button" id="xlGo">🎨 조준선 만들기</button><p class="note">그림을 끌어서 쉽게 만들고, 움직일 때 모양이 바뀌는 <b>왔다갔다 조준선</b>도 만들 수 있어요. 다 만들면 발로란트로 복사돼요.</p><div class="xlG strip" id="xlG2"></div>';box.insertBefore(d,box.children[1]);xlCards($('xlG2'));$('xlGo').onclick=()=>{initAudio();clickSfx();xlOpen();};
  const det=document.createElement('details');det.className='xlDet';det.innerHTML='<summary>숫자로 조금씩 바꾸기</summary>';let el=$('sXhCol');while(el){const nx=el.nextElementSibling;det.appendChild(el);el=nx;}box.appendChild(det);$('xhCopy').textContent='📋 발로란트로 복사';}
setInterval(()=>{if(XL.on||!acc)return;const g=$('xlG2');if(!g||!g.offsetParent)return;const t=performance.now()/1000;xlDrawCards(g,t);const X=xvNow().P;if(xvMoves(X)&&!xvNow().cone){const m=xlLoop(t),k=Math.round(m*40);if(k!==xlDrawCards._k){xlDrawCards._k=k;xvPaint(xhPvCv,X,0,Math.round(m*XV_RUN*xvUnit()),1);}}},90);

/* ---------- shop UI ---------- */
$('shopGrid').innerHTML=SHOP_COLS.map(c=>'<div class="shop-col"><h4>'+c[0]+'</h4>'+c[1].map(id=>{
  const a=ARMORS.find(x=>x.id===id);
  if(a)return '<button class="item" data-a="'+id+'"><b>'+(id==='light'?'LIGHT':'HEAVY')+'</b><span class="p">'+a.price+'</span><small>'+a.name+' · +'+a.v+'</small></button>';
  const w=W(id);return '<button class="item" data-w="'+id+'"><b>'+w.name+'</b><span class="p">'+(w.price||'기본')+'</span><small>'+w.kr+' · 몸 '+(w.pellets?w.body+'×'+w.pellets:w.body)+' / 머리 '+(w.pellets?w.head+'×'+w.pellets:w.head)+'</small>'+(w.price>=1000?'<span class="rq" data-rq="'+id+'">요청</span>':'')+'</button>';
}).join('')+'</div>').join('');
function refreshShop(){
  if(!M)return;const e=M.me;$('shopCr').textContent=M.mode.range?'∞':e.credits;
  $('shopGrid').querySelectorAll('.item').forEach(el=>{
    let own=false,price=0;
    if(el.dataset.w){const w=W(el.dataset.w);price=w.price;own=e.prim===w.id||e.sec===w.id;}
    else{const a=ARMORS.find(x=>x.id===el.dataset.a);price=a.price;own=e.armor>=a.v;}
    const bought=e.bought&&(e.bought[el.dataset.w]||(el.dataset.a&&e.armorBought===el.dataset.a));
    el.classList.toggle('own',own);el.classList.toggle('poor',!own&&price>e.credits);
    el.querySelector('.p').textContent=own?(bought&&!M.mode.range?'환불':'보유'):(M.mode.range?'무료':price||'기본');
  });
}
$('shopGrid').addEventListener('click',e=>{const rq=e.target.closest('.rq');if(rq){e.stopPropagation();if(M&&M.me&&!M.mode.range)doWreq(M.me,rq.dataset.rq);else toast('훈련장에서는 무기가 무료예요');return;}const el=e.target.closest('.item');if(!el)return;initAudio();buyItem(el.dataset.w||el.dataset.a);});
function openShop(){if(!M)return;if(M.mode.tdm){openLoadout();return;}if(!canShop())return;shopOpen=true;$('shop').hidden=false;refreshShop();try{document.exitPointerLock();}catch(e){}inp.mouse=false;if(M.me)M.me.scoped=false;}
function closeShop(){shopOpen=false;$('shop').hidden=true;$('loadout').hidden=true;}
$('shopClose').addEventListener('click',()=>{closeShop();canvas.focus();});
function openLoadout(){
  shopOpen=true;$('loadout').hidden=false;try{document.exitPointerLock();}catch(e){}
  $('loadGrid').innerHTML=WEAPONS.filter(w=>w.slot==='p').map(w=>'<button class="item'+((M.tdmLoad||'lance')===w.id?' own':'')+'" data-w="'+w.id+'"><b>'+w.name+'</b><span class="p">'+((M.tdmLoad||'lance')===w.id?'선택됨':'')+'</span><small>'+w.kr+'</small></button>').join('');
}
$('loadGrid').addEventListener('click',e=>{const el=e.target.closest('.item');if(!el||!M)return;M.tdmLoad=el.dataset.w;
  const me=M.me;if(me.alive&&M.now-me.spawnProtT<1.5){me.prim=M.tdmLoad;me.ammo={};giveAmmo(me,me.prim);giveAmmo(me,me.sec);me.slot='p';refreshMyVM();}openLoadout();});
$('loadClose').addEventListener('click',()=>{closeShop();canvas.focus();});

/* ---------- game view ---------- */
function enterGameView(){
  $('lobby').hidden=true;$('over').hidden=true;$('login').hidden=true;$('pause').hidden=true;
  $('hud').hidden=false;$('pauseBtn').hidden=false;$('touch').hidden=!touchUI;setTimeout(applyTouchLayout,0);$('mchat').hidden=false;$('chatBtn').hidden=false;$('mcLog').innerHTML='';delete $('chatBtn').dataset.n;
  if(S().divot)setTimeout(()=>toast('디벗 모드 · 시점 방향키/IJKL · 발사 F · 조준 Z · 뒤돌기 V'+(S().autoFire!==false?' · 자동 사격 켜짐':'')),600);
  document.body.classList.toggle('touch',touchUI);document.body.classList.add('playing');
  const ag=AG(M.me.agent);$('abQn').textContent=ag.abil.Q.name;$('abEn').textContent=ag.abil.E.name;$('abXn').textContent=ag.abil.X.name;{const cb=$('abC');if(cb){cb.hidden=!ag.abil.C;if(ag.abil.C)$('abCn').textContent=ag.abil.C.name;}}
  $('feed').innerHTML='';$('rangePanel').hidden=!M.mode.range;$('rangePanel').classList.toggle('min',touchUI);
  Object.keys(lastTxt).forEach(k=>delete lastTxt[k]);lastGap=-1;
  if(M.mode.range){Object.assign(rangeStats,{shots:0,hits:0,heads:0,lastTTK:null,dmg:0});$('rgDuel').textContent='봇 결투 시작';}
  refreshMyVM();initAudio();canvas.focus();
  if(M.mode.tdm)banner('팀 데스매치','먼저 '+M.mode.kills+'킬 · '+(touchUI?'상점 버튼으로':'B로')+' 무기 선택','neu',2.6);
  if(M.mode.range)banner('훈련장','과녁을 쏘고 '+(touchUI?'상점 버튼으로':'B로')+' 무기를 바꿔 보세요','neu',2.4);
}
// on a phone the practice panel would lie on top of the fire and skill buttons, so it opens and folds away
$('rangePanel').addEventListener('click',e=>{if(!touchUI)return;const p=$('rangePanel');if(e.target.closest('#rgTgl'))p.classList.toggle('min');else if(e.target.closest('.sb'))p.classList.add('min');});
function showGame(on){if(!on)toLobby();}
function toLobby(){
  if(M&&M.net&&!M.ended){M.ended=true;}
  if(M&&typeof clearSprays==='function')clearSprays();
  M=null;closeShop();
  $('hud').hidden=true;$('pauseBtn').hidden=true;$('touch').hidden=true;$('board').hidden=true;$('rangePanel').hidden=true;$('mchat').hidden=true;$('chatBtn').hidden=true;closeChat();
  $('pause').hidden=true;$('over').hidden=true;$('setOv').hidden=true;$('setHome').appendChild($('setPanel'));
  document.body.classList.remove('playing');
  $('lobby').hidden=false;try{document.exitPointerLock();}catch(e){}
  syncWorld(0,null);
  netAfterMatch();setTab('home');
}
function togglePause(){
  if(!M)return;
  const open=$('pause').hidden;
  $('pause').hidden=!open;
  if(open){pauseNet(true);$('pauseT').textContent=M.net?'메뉴':'일시정지';$('pauseNote').textContent=M.net?'같이 하는 경기는 멈추지 않아요.':'';if(!M.net)M.paused=true;for(const k in keys)keys[k]=false;inp.mouse=inp.touchFire=false;try{document.exitPointerLock();}catch(e){}}
  else{M.paused=false;canvas.focus();if(typeof askLock==='function')askLock();}
}
async function buildSiteZip(){const msg=$('siteDlMsg'),btn=$('siteDlBtn');const say=t=>{if(msg)msg.textContent=t;};
  let dl=null;try{dl=window.claude&&window.claude.use?await window.claude.use('downloads'):null;}catch(e){}
  if(!dl){say('여기서는 내려받기를 쓸 수 없어요. Claude에서 게임을 열어 주세요.');return;}
  btn.disabled=true;
  try{
    if(typeof JSZip==='undefined')await new Promise((res,rej)=>{const sc=document.createElement('script');sc.src='https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js';sc.onload=res;sc.onerror=()=>rej(new Error('jszip'));document.head.appendChild(sc);});
    say('파일 목록 확인 중…');const list=await (await fetch('site/files.json',{cache:'no-store'})).json();const zip=new JSZip();let done=0,bytes=0;
    const get=async p=>{const r=await fetch(p,{cache:'no-store'});if(!r.ok)throw new Error(p+' '+r.status);return r.arrayBuffer();};
    const Q=list.slice();const work=async()=>{while(Q.length){const p=Q.shift();const b=await get(p);zip.file(p,b);bytes+=b.byteLength;done++;if(done%8===0)say('모으는 중 '+done+' / '+list.length+' · '+Math.round(bytes/1048576)+'MB');}};
    await Promise.all([work(),work(),work(),work()]);
    zip.file('index.html',await get('site/index.html'));zip.file('p2p.js',await get('site/p2p.js'));zip.file('읽어주세요.txt',await get('site/README.txt'));
    say('압축하는 중…');const blob=await zip.generateAsync({type:'blob',compression:'STORE'});
    say('저장 창을 확인해 주세요 ('+Math.round(blob.size/1048576)+'MB)');
    await dl.save({filename:'riftline-site.zip',data:blob});say('다 됐어요! app.netlify.com/drop 에 이 zip을 끌어다 놓으면 주소가 생겨요. 안 되면 압축을 풀고 폴더째 끌어다 놓아요. 자세한 건 zip 안의 「읽어주세요.txt」.');}
  catch(e){say(e&&e.code==='declined'?'저장을 취소했어요.':'만들지 못했어요: '+(e&&(e.message||e.code)||e));}
  btn.disabled=false;}
/* ---------- in-game admin panel (관리자 계정만) ---------- */
// host/solo: everything; a guest in someone else's match: only things about yourself
function admPanel(){let b=$('admGBtn');if(!b){b=document.createElement('button');b.id='admGBtn';b.textContent='👑';b.title='관리자 메뉴';b.style.cssText='position:fixed;top:12px;right:132px;z-index:9;width:42px;height:42px;border-radius:10px;border:1px solid #e8b84a;background:#1a1408cc;color:#ffd36a;font-size:20px;cursor:pointer';document.body.appendChild(b);
    const p=document.createElement('div');p.id='admGPan';p.hidden=true;p.style.cssText='position:fixed;top:60px;right:12px;z-index:9;width:260px;max-height:70vh;overflow:auto;background:#0e0c08ee;border:1px solid #e8b84a;border-radius:12px;padding:10px;color:#f5e6c0;font:13px system-ui';document.body.appendChild(p);
    b.onclick=()=>{p.hidden=!p.hidden;if(!p.hidden)admDraw();};
    p.addEventListener('click',ev=>{const t=ev.target.closest('[data-ad]');if(!t)return;admDo(t.dataset.ad);admDraw();});}
  const on=!!(acc&&acc.admin&&M&&M.me);b.hidden=!on;if(!on)$('admGPan').hidden=true;}
function admHost(){return M&&(M.isHost||!M.net);}
function admDraw(){const p=$('admGPan');if(!p||!M||!M.me)return;const me=M.me,h=admHost();const B=(k,n,dis)=>'<button class="sb'+(dis?' ghost':'')+'" data-ad="'+k+'" style="width:100%;margin:3px 0"'+(dis?' disabled':'')+'>'+n+'</button>';
  p.innerHTML='<b style="color:#ffd36a">👑 관리자</b><div class="note" style="margin:4px 0 6px">'+(h?'이 경기 주인이라 전부 쓸 수 있어요':'다른 사람 경기라 나에 대한 것만 돼요')+'</div>'+
    B('god',(me._god?'무적 끄기':'무적 켜기'))+B('spd',(me._aspd?'빠른 이동 끄기':'빠른 이동 1.5배'))+B('fill','스킬·궁극기 전부 충전')+B('ammo','탄약 가득')+B('cash','크레딧 9000')+B('heal','체력·방어구 가득')+B('rev','지금 자리에서 부활',me.alive)+
    B('reveal','적 위치 10초 표시')+B('killall','적 전원 처치',!h)+B('time','라운드 시간 +60초',!h)+B('win','이번 라운드 우리 팀 승리',!h)+B('bots','적 봇 멈춤 '+(M._admFreeze?'풀기':'켜기'),!h)+(M.mtr?B('mtr',M.mtr.up?'박격포 포탄 채우기':'박격포 지금 고치기',!h):'');}
function admDo(k){const me=M&&M.me;if(!me||!acc||!acc.admin)return;const h=admHost();
  if(k==='god'){me._god=!me._god;toast(me._god?'무적 켜짐':'무적 꺼짐');}
  else if(k==='spd'){me._aspd=!me._aspd;}
  else if(k==='fill'){const ag=AG(me.agent);me.ch={Q:ag.abil.Q.n,E:ag.abil.E.n,C:ag.abil.C?ag.abil.C.n:0};me.ult=ULT_COST;toast('스킬·궁극기 충전');}
  else if(k==='ammo'){for(const id in me.ammo){const w=W(id);if(w&&w.mag)me.ammo[id].mag=w.mag;if(me.ammo[id].res<999)me.ammo[id].res=Math.max(me.ammo[id].res,w.mag*4);}toast('탄약 가득');}
  else if(k==='cash'){me.credits=9000;if(typeof refreshShop==='function')refreshShop();toast('크레딧 9000');}
  else if(k==='heal'){if(me.alive){me.hp=MHP(me);me.armor=50;}toast('체력·방어구 가득');}
  else if(k==='rev'){if(!me.alive){me.alive=true;me.hp=MHP(me);me.armor=50;me.deathT=99;me.dissolve=null;resetStatus(me);M.specT=0;refreshMyVM();toast('부활');}}
  else if(k==='reveal'){for(const e of M.ents)if(e.alive&&e.team!==me.team){e.revealT=Math.max(e.revealT||0,M.now+10);}toast('적 위치 10초 표시');}
  else if(!h){toast('경기 주인만 할 수 있어요');}
  else if(k==='killall'){let n=0;for(const e of M.ents)if(e.alive&&e.team!==me.team&&owned(e)){damageEnt(e,9999,'head',me.id,null,'관리자');n++;}toast(n?'적 '+n+'명 처치':'처치할 수 있는 적이 없어요');}
  else if(k==='time'){M.timer+=60;toast('라운드 시간 +60초');}
  else if(k==='win'){if(M.phase==='live'||M.phase==='buy'){endRound(me.team,'admin');toast('라운드 승리 처리');}}
  else if(k==='mtr'){if(M.mtr){gimEv(me,{k:'mup'});toast('박격포를 고쳤어요');}}
  else if(k==='bots'){M._admFreeze=!M._admFreeze;toast(M._admFreeze?'적 봇 멈춤':'적 봇 다시 움직임');}}
setInterval(()=>{try{admPanel();}catch(e){}},1000);
$('pauseBtn').addEventListener('click',togglePause);$('resumeBtn').addEventListener('click',togglePause);
$('quitBtn').addEventListener('click',()=>{if(M&&!M.ended&&!M.mode.range&&!M.net){toast('경기를 중간에 나가서 보상이 없어요');}if(M&&M.net&&NET.party&&!M.ended){if(NET.party.open)netLeaveOpen();else netLeaveParty();}if(M)toLobby();});
$('menuBtn').addEventListener('click',()=>{if(NET.party&&NET.party.open)netLeaveOpen();toLobby();});
$('againBtn').addEventListener('click',()=>{if(M&&M.net){toLobby();return;}if(lastSolo){createMatch(lastSolo);enterGameView();}else toLobby();});

/* ---------- end screen ---------- */
function showEnd(sum){
  $('ovEy').textContent=sum.draw?'DRAW':sum.won?'VICTORY':'DEFEAT';
  $('ovT').textContent=sum.mode.range?'훈련 종료':sum.draw?'무승부':sum.won?'승리':'패배';$('ovT').style.color=sum.draw?'var(--bone)':sum.won?'var(--ally)':'var(--foe)';
  const me=sum.me;
  $('ovS').textContent=(sum.mode.tdm?M.tdmKills[me.team]+' : '+M.tdmKills[other(me.team)]:M.score[me.team]+' : '+M.score[other(me.team)])+' · '+MAPS[M.map].kr+' · '+AG(me.agent).name+' · '+sum.mode.name;
  $('ovStats').innerHTML='<div><b>'+me.st.k+' / '+me.st.d+' / '+me.st.a+'</b><span>K / D / A</span></div><div><b>'+sum.acs+'</b><span>ACS</span></div><div><b>'+(me.st.k?Math.round(me.st.hs/me.st.k*100):0)+'%</b><span>헤드샷</span></div><div><b>'+Math.round(me.st.dmg)+'</b><span>피해</span></div>';
  let r='+'+sum.coinsGot+' 코인 · +'+sum.xpGot+' XP'+(sum.lvUp?' · 레벨 업! LV '+sum.lv:'');
  r+='<div style="display:flex;align-items:center;justify-content:center;gap:8px;margin-top:6px">'+rankEmblem(acc.rank.r,34)+'<b style="color:'+rankColor(acc.rank.r)+'">'+esc(rankName(acc.rank.r))+'</b>'+(acc.rank.r>=0?'<small style="color:var(--mute)">'+acc.rank.rr+' RR</small>':'')+'</div>';
  if(sum.rr){if(sum.rr.placing)r+='<br>배치 경기 '+sum.rr.placing+' / 3';else if(sum.rr.placed)r+='<br>배치 완료 · '+rankName(sum.rr.r);else r+='<br>'+(sum.rr.delta>0?'+':'')+sum.rr.delta+' RR · '+rankName(acc.rank.r)+' '+acc.rank.rr+' RR'+(sum.rr.after>sum.rr.before?' · 승급!':sum.rr.after<sum.rr.before?' · 강등':'');}
  const mk=Object.keys(M.myKills);if(mk.length)r+='<br>숙련도: '+mk.map(w=>W(w).name+' +'+M.myKills[w]).join(', ');
  $('ovR').innerHTML=r;
  $('ovMvp').innerHTML=sum.mode.range?'':mvpHTML(sum);
  if(!sum.mode.range){const mv=mvpPick();if(mv.match===M.me){acc.stats.mvps=(acc.stats.mvps||0)+1;setTimeout(()=>{if(typeof fanfare==='function')fanfare('ace');},300);}}
  $('ovBoard').innerHTML=boardHTML(true);
  $('againBtn').textContent=M.net?(NET.party&&NET.party.open?'계속하기':'파티로'):'다시 하기';$('menuBtn').textContent=NET.party&&NET.party.open?'온라인에서 나가기':'로비로';
  $('over').hidden=false;$('hud').hidden=true;$('touch').hidden=true;$('pauseBtn').hidden=true;$('board').hidden=true;$('rangePanel').hidden=true;
}

/* ---------- MVP ---------- */
function combatScore(e){const rounds=Math.max(1,M.mode.tdm?1:M.round);return Math.round((e.st.dmg+e.st.k*150+e.st.a*50+e.st.hs*25)/rounds);}
function mvpPick(){
  const pl=M.ents.filter(e=>e.kind!=='dummy');const best=t=>pl.filter(e=>e.team===t).sort((a,b)=>combatScore(b)-combatScore(a)||b.st.k-a.st.k)[0]||null;
  const sc=M.mode.tdm?M.tdmKills:M.score;const win=sc.red===sc.blue?null:(sc.red>sc.blue?'red':'blue');
  const match=win?best(win):pl.sort((a,b)=>combatScore(b)-combatScore(a))[0];
  const team=win?best(other(win)):null;return {match,team};
}
function mvpHTML(){
  const {match,team}=mvpPick();
  const card=(e,title,cls)=>e?'<div class="mvp '+cls+'"><div class="mi" style="background:'+hex(AG(e.agent).color)+'">'+AG(e.agent).name[0]+'</div><div><div class="mt">'+title+'</div><div class="mn">'+esc(e.name)+'</div><div class="ms">'+AG(e.agent).name+' · '+e.st.k+' / '+e.st.d+' / '+e.st.a+' · 전투 점수 '+combatScore(e)+'</div></div>'+(e===M.me?'<span class="me">나</span>':'')+'</div>':'';
  return card(match,'MATCH MVP','')+card(team,'TEAM MVP','team');
}

/* ---------- scoreboard ---------- */
function boardHTML(compact){
  const me=M.me;const teams=[me.team,other(me.team)];
  return teams.map(t=>{const list=M.ents.filter(e=>e.team===t&&e.kind!=='dummy'&&!(M.late&&e===me)).sort((a,b)=>b.st.k-a.st.k||a.st.d-b.st.d);if(!list.length)return '';
    return '<h4 style="color:'+(t===me.team?'var(--ally)':'var(--foe)')+'">'+TEAMNAME[t]+' · '+(t===me.team?'우리 팀':'상대 팀')+(M.mode.tdm?' · '+M.tdmKills[t]+'킬':' · '+M.score[t]+'승')+'</h4><table class="btab"><thead><tr><th>요원</th><th>K</th><th>D</th><th>A</th>'+(t===me.team&&!compact?'<th>크레딧</th><th>궁극기</th>':'')+'</tr></thead><tbody>'+
      list.map(e=>'<tr class="'+(e===me?'me ':'')+(e.alive||compact?'':'dead')+'"><td><span class="ag" style="background:'+hex(AG(e.agent).color)+'">'+AG(e.agent).name[0]+'</span>'+(e.rk!=null?'<span title="'+esc(rankName(e.rk))+'" style="margin-right:4px">'+rankEmblem(e.rk,16)+'</span>':'')+esc(e.name)+(e.kind==='bot'||e.kind==='netbot'?' <small style="color:var(--mute)">봇</small>':'')+'</td><td class="num">'+e.st.k+'</td><td class="num">'+e.st.d+'</td><td class="num">'+e.st.a+'</td>'+(t===me.team&&!compact?'<td class="num">'+(owned(e)||e.kind==='remote'?Math.round(e.credits):'')+'</td><td class="num">'+e.ult+'/'+ULT_COST+'</td>':'')+'</tr>').join('')+'</tbody></table>';}).join('');
}
function showBoard(on){if(!M||$('hud').hidden)return;$('board').hidden=!on;if(on)$('boardIn').innerHTML=boardHTML(false);}

/* ---------- minimap ---------- */
const miniC=$('mini'),mg=miniC.getContext('2d');
let MS=360/64,MOX=32,MOZ=23.8;const mx=x=>(x+MOX)*MS,mz=z=>(z+MOZ)*MS;
function miniFit(){MS=Math.min(360/(MW*2+3),268/(MDp*2+2.6));MOX=180/MS;MOZ=134/MS;}
let miniBaseKey='';const miniBase=document.createElement('canvas');miniBase.width=360;miniBase.height=268;
function paintMap(g,boxes,sites,pal){
  g.clearRect(0,0,360,268);g.fillStyle=pal.mini;g.fillRect(mx(-MW+.5),mz(-MDp+.5),(MW*2-1)*MS,(MDp*2-1)*MS);
  sites.forEach(s=>{g.fillStyle='rgba(255,181,71,.14)';g.fillRect(mx(s.x0),mz(s.z0),(s.x1-s.x0)*MS,(s.z1-s.z0)*MS);
    g.fillStyle='rgba(255,181,71,.85)';g.font='bold 26px "Chakra Petch",sans-serif';g.textAlign='center';g.fillText(s.n,mx(s.dx),mz(s.dz)+10);});
  boxes.forEach(b=>{g.fillStyle=b.y1>1.8?'rgba(236,228,214,.78)':'rgba(236,228,214,.35)';g.fillRect(mx(b.x0),mz(b.z0),(b.x1-b.x0)*MS,(b.z1-b.z0)*MS);});
}
function drawMini(){
  if(miniBaseKey!==M.map){miniBaseKey=M.map;miniFit();paintMap(miniBase.getContext('2d'),BOXES.filter(b=>b.static),SITES,MAPS[M.map].pal);}
  mg.clearRect(0,0,360,268);mg.drawImage(miniBase,0,0);
  M.walls.forEach(w=>{mg.fillStyle='rgba(126,224,161,.8)';mg.fillRect(mx(w.box.x0),mz(w.box.z0),(w.box.x1-w.box.x0)*MS,(w.box.z1-w.box.z0)*MS);});
  M.zones.forEach(z=>{if(z.kind==='trap'&&z.team!==M.me.team)return;mg.fillStyle=hex(z.color)+'66';mg.beginPath();mg.arc(mx(z.x),mz(z.z),z.r*MS,0,7);mg.fill();});
  smokes.forEach(s=>{if(s.r>0){mg.fillStyle='rgba(147,169,186,.55)';mg.beginPath();mg.arc(mx(s.x),mz(s.z),s.r*MS,0,7);mg.fill();}});
  const C=M.core;if(C&&(C.s==='plant'||C.s==='drop'||(C.s==='carry'&&sideOf(M.me)==='atk'))){mg.fillStyle='#ffb547';mg.save();mg.translate(mx(C.x),mz(C.z));mg.rotate(Math.PI/4);const s=C.s==='carry'?4:6;mg.fillRect(-s,-s,s*2,s*2);mg.restore();}
  for(const e of M.ents){if(e===M.me||e.kind==='dummy')continue;
    const ally=e.team===M.me.team;
    if(!e.alive){if(e.deathT<12){mg.strokeStyle=ally?'rgba(98,211,219,.6)':'rgba(255,79,123,.6)';mg.lineWidth=2;const x=mx(e.x),y=mz(e.z);mg.beginPath();mg.moveTo(x-5,y-5);mg.lineTo(x+5,y+5);mg.moveTo(x+5,y-5);mg.lineTo(x-5,y+5);mg.stroke();}continue;}
    if(ally){mg.fillStyle=hex(AG(e.agent).color);mg.beginPath();mg.arc(mx(e.x),mz(e.z),6,0,7);mg.fill();mg.strokeStyle='#0d131a';mg.lineWidth=1.5;mg.stroke();}
    else if(M.now-e.spotT<1.2||M.now<e.revealT){mg.fillStyle='#ff4f7b';mg.beginPath();mg.arc(mx(e.x),mz(e.z),7,0,7);mg.fill();}}
  if(M.mtr){const q=M.mtr,x=mx(q.x),y=mz(q.z);mg.fillStyle=q.up?'#5fe4ff':'rgba(190,180,168,.75)';mg.strokeStyle='#0d131a';mg.lineWidth=2;mg.beginPath();mg.arc(x,y,7,0,7);mg.fill();mg.stroke();mg.strokeStyle=q.up?'#5fe4ff':'rgba(190,180,168,.75)';mg.lineWidth=4;mg.beginPath();mg.moveTo(x,y);mg.lineTo(x-Math.sin(q.up?q.vy:.9)*13,y-Math.cos(q.up?q.vy:.9)*13);mg.stroke();if(q.up){const r=11+3*Math.sin(M.now*5);mg.globalAlpha=.6;mg.lineWidth=2;mg.beginPath();mg.arc(x,y,r,0,7);mg.stroke();mg.globalAlpha=1;}
    q.sh.forEach(s=>{if(s.team!==M.me.team&&!s.w)return;mg.strokeStyle='#ff7a30';mg.lineWidth=2.5;mg.beginPath();mg.arc(mx(s.x),mz(s.z),MTR.R*MS,0,7);mg.stroke();});}
  (M.pings||[]).forEach(q=>{const k=M.now-q.t;if(k>4.5)return;const r=6+4*Math.abs(Math.sin(k*5));mg.strokeStyle=q.en?'#ff3a4a':'#ffd36a';mg.lineWidth=2.5;mg.beginPath();mg.moveTo(mx(q.x),mz(q.z)-r);mg.lineTo(mx(q.x)+r,mz(q.z));mg.lineTo(mx(q.x),mz(q.z)+r);mg.lineTo(mx(q.x)-r,mz(q.z));mg.closePath();mg.stroke();});
  const me=M.me;mg.save();mg.translate(mx(me.x),mz(me.z));mg.rotate(-me.yaw);
  mg.fillStyle='rgba(98,211,219,.18)';mg.beginPath();mg.moveTo(0,0);mg.arc(0,0,60,-Math.PI/2-.6,-Math.PI/2+.6);mg.fill();
  mg.fillStyle=hex(AG(me.agent).color);mg.beginPath();mg.moveTo(0,-11);mg.lineTo(8,8);mg.lineTo(0,3);mg.lineTo(-8,8);mg.closePath();mg.fill();mg.restore();
}

/* ---------- HUD per frame ---------- */
const lastTxt={};
function setT(id,v){if(lastTxt[id]!==v){lastTxt[id]=v;$(id).textContent=v;}}
function setH(id,v){if(lastTxt[id]!==v){lastTxt[id]=v;$(id).innerHTML=v;}}
function pips(id,n,max){const k=n+'/'+max;if(lastTxt[id]===k)return;lastTxt[id]=k;let h='';for(let i=0;i<max;i++)h+='<i'+(i<n?'':' class="off"')+'></i>';$(id).innerHTML=h;}
let fpsAcc=0,fpsN=0,fpsT=0;
function updateHUD(dt){
  {const el=$('champAura');if(el){const c=null;el.hidden=true;if(c!=null){const h='#'+c.toString(16).padStart(6,'0');if(el._c!==h){el._c=h;el.style.setProperty('--ac',h);}}}}
  const me=M.me,md=M.mode;
  let tt=M.phase==='planted'&&M.core?M.core.rem:M.timer;tt=Math.max(0,Math.ceil(tt));
  setT('timer',md.range?'훈련':Math.floor(tt/60)+':'+String(tt%60).padStart(2,'0'));
  $('timer').className=M.phase==='planted'?'core':'';
  setT('rnd',md.tdm?'목표 '+md.kills+'킬':md.range?TEAMNAME[me.team]:'라운드 '+M.round+' · '+(sideOf(me)==='atk'?'공격':'수비')+(M.ot?' · 연장':''));
  setT('sMy',String(md.tdm?M.tdmKills[me.team]:M.score[me.team]));setT('sOp',String(md.tdm?M.tdmKills[other(me.team)]:M.score[other(me.team)]));
  if(!md.range){const bar=t=>M.ents.filter(e=>e.team===t&&!(M.late&&e===me)).sort((a,b)=>a.slot5-b.slot5).map(e=>agIcon(e.agent,(e.alive?'':'dead')+(e===me?' me':''))).join('');setH('tbMy',bar(me.team));setH('tbOp',bar(other(me.team)));}
  else{setH('tbMy','');setH('tbOp','');}
  setT('hp',String(Math.ceil(me.hp)));setT('ar',String(Math.ceil(me.armor)));
  $('hpF').style.width=Math.min(100,me.hp/MHP(me)*100)+'%';$('hpF').style.background=me.hp<MHP(me)*.35?'var(--foe)':'var(--bone)';
  const w=W(curWidOf(me)),st=me.ammo[w.id]||{mag:0,res:0};
  setT('wName',me.rail>0?'레일건 · '+me.rail+'발':w.name+' · '+w.kr+(me.skin!=='default'?' · '+SKIN(me.skin).name:''));
  if(me.drone){setT('ammo',String(me.drone.ammo));setT('res','마킹탄');$('ammo').className=me.drone.ammo<=1?'low':'';}
  else if(w.heat){const hot=M.now<(me.overheatT||-99);setT('ammo','∞');setT('res',hot?'과열':'열 '+Math.round((me.heat||0)*100)+'%');$('ammo').className=hot||(me.heat||0)>.8?'low':'';}
  else{setT('ammo',w.melee?'—':String(st.mag));setT('res',w.melee?'—':(md.range&&M.infAmmo?'∞':String(st.res)));
  $('ammo').className=!w.melee&&st.mag<=Math.ceil(w.mag*.2)?'low':'';}
  setT('credHud',md.tdm?(touchUI?'무기 선택':'B 무기 선택'):md.range?(touchUI?'상점 (무료)':'B 상점 (무료)'):M.phase==='buy'?Math.round(me.credits)+(touchUI?' 크레딧':' 크레딧 · B 상점'):Math.round(me.credits)+' 크레딧');
  const ag=AG(me.agent);
  const shq=me.tw==='slinger';{const qn=shq?'그림자 습격':ag.abil.Q.name;if($('abQn').textContent!==qn)$('abQn').textContent=qn;}
  if(shq)pips('qN',me.shQ||0,2);else pips('qN',me.ch.Q,ag.abil.Q.n);pips('eN',me.ch.E,ag.abil.E.n);pips('xN',me.ult,ULT_COST);if(ag.abil.C&&$('cN')){pips('cN',me.ch.C||0,ag.abil.C.n);$('abC').classList.toggle('dim',(me.ch.C||0)<=0);}
  if(ag.soul){const rg=M.now<(me.rageT||-99),orb=rg||!!nearSoul(me);$('abQ').classList.toggle('soulOk',orb);$('abE').classList.toggle('soulOk',orb);$('abX').classList.toggle('rage',rg);}
  $('abQ').classList.toggle('dim',shq?(me.shQ||0)<=0:me.ch.Q<=0);$('abE').classList.toggle('dim',me.ch.E<=0);$('abX').classList.toggle('ready',me.ult>=ULT_COST);$('abX').classList.toggle('dim',me.ult<ULT_COST);
  $('tQ').classList.toggle('dim',me.ch.Q<=0);$('tE').classList.toggle('dim',me.ch.E<=0);$('tX').classList.toggle('dim',me.ult<ULT_COST);
  setT('tAim',w.melee?'찌르기':w.scope?'스코프':'조준');
  $('tAim').classList.toggle('dim',!w.melee&&!w.scope&&!w.ads);$('tAim').classList.toggle('on',me.scoped);
  const sniper=me.scoped&&w.scope&&me.alive;const xhOn=xhTick(me,w,sniper);
  $('scope').style.opacity=sniper?1:0;$('xh').style.opacity=!xhOn||!me.alive||me.mtr?0:1;
  if(hitmT>0){hitmT-=dt;if(hitmT<=0)$('hitm').style.opacity=0;}
  const prog=me.planting>0?me.planting/PLANT_TIME:me.defusing>0?me.defusing/DEFUSE_TIME:me.reloadT>0&&w.reload?1-me.reloadT/w.reload:-1;
  $('prog').hidden=prog<0;if(prog>=0){setT('progL',me.planting>0?'코어 설치 중':me.defusing>0?'코어 해제 중':'재장전');$('progF').style.width=(prog*100)+'%';}
  const C=M.core;
  const carrying=C&&C.s==='carry'&&C.c===me.id&&me.alive;
  $('coreIco').hidden=!carrying;
  const canPlant=carrying&&M.phase==='live'&&inSite(me.x,me.z);
  const canDef=C&&C.s==='plant'&&me.team!==M.atk&&me.alive&&Math.hypot(me.x-C.x,me.z-C.z)<1.4;
  let hint='';
  if(canPlant&&me.planting===0)hint=touchUI?'설치 버튼을 누르고 있으세요':'G를 누르고 있으면 코어 설치';
  else if(canDef&&me.defusing===0)hint=touchUI?'해제 버튼을 누르고 있으세요':'G를 누르고 있으면 코어 해제';
  else if(M.phase==='buy'&&!shopOpen)hint=(touchUI?'상점 버튼으로 장비 사기 · ':'B로 상점 열기 · ')+Math.ceil(M.timer)+'초';
  else if(C&&C.s==='drop'&&me.team===M.atk&&me.alive&&Math.hypot(me.x-C.x,me.z-C.z)<6)hint='떨어진 코어를 주우세요';
  const nd=me.alive&&!me.drone?nearDrop(me):null;
  if(nd&&!hint){const nw=W(nd.wid);hint=(touchUI?'줍기 버튼으로 ':'G로 ')+(nw.kr||nw.name)+' 줍기'+((nw.slot==='p'?me.prim:me.sec)?' (지금 무기와 바꿔요)':'');}
  const mr=typeof mtrCan==='function'&&M.mtr&&mtrCan(me);if(!hint&&M.mtr&&typeof mtrHint==='function')hint=mtrHint(me);if(me.mtr)hint='';
  $('tPick').hidden=!((nd||mr)&&!me.mtr&&touchUI&&!canPlant&&!canDef);if(touchUI)setT('tPick',nd?'줍기':'타기');
  $('tDrAuto').hidden=!(me.alive&&me.drone&&!me.drone.auto);
  if(touchUI){const rl=me.drone?'자동':'장전';const tr=$('tReload');if(tr&&tr.textContent!==rl)tr.textContent=rl;}
  setT('hint',hint);
  $('tPlant').hidden=!((canPlant||canDef)&&touchUI);if(touchUI)setT('tPlant',canDef?'해제':'설치');
  $('tShop').hidden=!((M.phase==='buy'||md.tdm||md.range)&&touchUI&&!shopOpen);
  $('alert').hidden=!(C&&C.s==='plant'&&M.ents.some(e=>e.team!==M.atk&&e.defusing>0)&&sideOf(me)==='atk');
  if(shopOpen&&M.phase==='buy')setT('shopT','구매 시간 '+Math.ceil(M.timer)+'초');
  // spectate
  const spec=!me.alive&&!md.tdm&&!md.range;
  $('spec').hidden=!spec;if(spec)setT('spec',M.late?'자리를 준비하고 있어요…':M.spec?'관전 중: '+M.spec.name+' · 클릭 또는 Space로 바꾸기':'살아 있는 팀원이 없어요');
  if(!me.alive&&md.tdm)setT('hint',me.respawnT>0?'부활까지 '+Math.max(0,Math.ceil(me.respawnT-M.now))+'초 · '+(touchUI?'상점 버튼으로 무기 선택':'B 무기 선택'):'');
  if(bannerT>0){bannerT-=dt;if(bannerT<=0)$('banner').classList.remove('on');}
  for(let i=dmgInds.length-1;i>=0;i--){const d=dmgInds[i];d.t-=dt;
    const a=Math.atan2(-(d.x-me.x),-(d.z-me.z))-me.yaw;d.el.style.transform='rotate('+(-a)+'rad)';d.el.style.opacity=Math.max(0,d.t);
    if(d.t<=0){d.el.remove();dmgInds.splice(i,1);}}
  {const dk=me.alive?clamp(((me.darkT||-99)-M.now)/.6,0,1):0;darkOv.style.opacity=dk.toFixed(2);}
  hurtA=Math.max(me.hp<30&&me.alive?.35:0,hurtA-dt*1.2);$('hurt').style.opacity=hurtA;
  flashA=Math.max(0,flashA-dt*.55);$('flashOv').style.opacity=Math.min(1,flashA);
  let inSmoke=0;for(const s of smokes){const d=Math.hypot(camera.position.x-s.x,camera.position.y-s.y,camera.position.z-s.z);if(s.r>0&&d<s.r)inSmoke=Math.max(inSmoke,1-d/s.r*.6);}
  $('smoke').style.opacity=Math.min(.85,inSmoke);
  const bf=[];let tint='',ta=0;const n=M.now;
  if(n<me.overT){bf.push(['오버드라이브']);tint='rgba(255,138,61,.5)';ta=1;}
  if(n<me.invisT){bf.push([n<me.ghostT?'망령':'은신']);tint='rgba(122,127,255,.5)';ta=1;}
  if(n<(me.rageT||-99)){bf.push(['영혼 폭주']);tint='rgba(162,75,255,.55)';ta=1;}
  if(n<(me.dimT||-99)){bf.push(['그림자 걸음 · 무적']);tint='rgba(162,75,255,.5)';ta=1;}
  if(n<me.shieldT){bf.push(['방패']);tint='rgba(217,178,92,.5)';ta=1;}
  if(n<me.radarT)bf.push(['레이더']);if(me.rail>0)bf.push(['레일건 '+me.rail]);
  if(n<me.stunT){bf.push(['기절',1]);tint='rgba(217,178,92,.6)';ta=1;}
  if(n<me.slowT){bf.push(['시간 왜곡',1]);tint='rgba(255,111,216,.45)';ta=1;}
  if(n<me.revealT&&!md.range)bf.push(['위치 노출',1]);
  if(n<me.spawnProtT)bf.push(['부활 보호']);
  setH('buffs',bf.map(b=>'<span'+(b[1]?' class="bad"':'')+'>'+b[0]+'</span>').join(''));
  const tEl=$('tint');tEl.style.boxShadow=ta?'inset 0 0 140px '+tint:'none';tEl.style.opacity=ta?.85+Math.sin(n*6)*.15:0;
  if(md.range){setT('rsAcc',(rangeStats.shots?Math.round(rangeStats.hits/rangeStats.shots*100):0)+'%');setT('rsHs',(rangeStats.hits?Math.round(rangeStats.heads/rangeStats.hits*100):0)+'%');setT('rsTtk',rangeStats.lastTTK!=null?rangeStats.lastTTK.toFixed(2)+'초':'—');setT('rsDmg',String(Math.round(rangeStats.dmg)));}
  if(!$('board').hidden&&Math.floor(n*4)!==Math.floor((n-dt)*4))$('boardIn').innerHTML=boardHTML(false);
  fpsAcc+=dt;fpsN++;if(fpsAcc>.5){fpsT=Math.round(fpsN/fpsAcc);fpsAcc=0;fpsN=0;if(S().showFps)setT('fps',fpsT+' FPS');}
  drawMini();
}
$('rgDuel').addEventListener('click',()=>{toggleDuel();$('rgDuel').textContent=M&&M.duelBot?'봇 결투 끝내기':'봇 결투 시작';canvas.focus();});
$('rgMove').addEventListener('click',()=>{if(!M)return;M.dummyMove=!M.dummyMove;$('rgMove').textContent=M.dummyMove?'더미 움직임 끄기':'더미 움직임 켜기';canvas.focus();});
$('rgAmmo').addEventListener('click',()=>{if(!M)return;M.infAmmo=!M.infAmmo;$('rgAmmo').textContent=M.infAmmo?'무한 탄약 끄기':'무한 탄약 켜기';canvas.focus();});
$('rgReset').addEventListener('click',()=>{Object.assign(rangeStats,{shots:0,hits:0,heads:0,lastTTK:null,dmg:0});canvas.focus();});
$('codeF').addEventListener('submit',e=>{e.preventDefault();redeemCode($('codeIn').value);});

/* ---------- in-match chat + CLAUDE buddy bot ---------- */
let mcT=0;
function mchatAdd(n,t,cls){const L=$('mcLog');if(!L)return;const d=document.createElement('div');if(cls)d.className=cls;
  if(n){const b=document.createElement('b');b.textContent=String(n).split('#')[0];d.appendChild(b);}d.appendChild(document.createTextNode(t));L.appendChild(d);
  d.classList.add('fresh');setTimeout(()=>d.classList.add('fade'),5200);setTimeout(()=>d.classList.remove('fresh','fade'),6000);
  while(L.children.length>40)L.removeChild(L.firstChild);requestAnimationFrame(()=>{L.scrollTop=L.scrollHeight;});
  if(!$('mchat').classList.contains('open')&&n&&String(n).toLowerCase()!==myNT().toLowerCase())tone(1320,.05,.04,'sine');}
const qcBox=document.createElement('div');qcBox.id='mcQuick';qcBox.hidden=true;$('mchat').appendChild(qcBox);
const qcOn=()=>!!(M&&M.net&&NET.party&&NET.party.open);
function openQuickChat(){qcBox.innerHTML=QCHAT.map((t,i)=>'<button class="sb ghost" type="button" data-qc="'+i+'">'+(touchUI||i>8?'':'<b>'+(i+1)+'</b> ')+t+'</button>').join('');qcBox.hidden=false;$('mchat').classList.add('open');for(const k in keys)keys[k]=false;inp.mouse=false;inp.touchFire=false;const L=$('mcLog');requestAnimationFrame(()=>{L.scrollTop=L.scrollHeight;});}
qcBox.addEventListener('click',e=>{const b=e.target.closest('[data-qc]');if(b){netQuickChat(+b.dataset.qc);closeChat();canvas.focus();}});
addEventListener('keydown',e=>{if(qcBox.hidden||e._rl)return;const n=/^Digit([1-9])$/.exec(e.code);if(n||e.code==='Escape'||e.code==='KeyU'){e.preventDefault();e.stopImmediatePropagation();if(n)netQuickChat(+n[1]-1);closeChat();}},true);
function openChat(){if(!M)return;if(qcOn()){if(qcBox.hidden)openQuickChat();else closeChat();return;}delete $('chatBtn').dataset.n;const f=$('mcForm');f.hidden=false;$('mchat').classList.add('open');const L=$('mcLog');requestAnimationFrame(()=>{L.scrollTop=L.scrollHeight;});for(const k in keys)keys[k]=false;inp.mouse=false;inp.touchFire=false;
  try{if(document.pointerLockElement)document.exitPointerLock();}catch(e){}setTimeout(()=>$('mcIn').focus(),0);}
function closeChat(){qcBox.hidden=true;$('mcForm').hidden=true;$('mchat').classList.remove('open');$('mcIn').blur();}
$('mcForm').addEventListener('submit',e=>{e.preventDefault();const i=$('mcIn');const t=i.value.trim().slice(0,140);i.value='';closeChat();if(!t||!M)return;
  mchatAdd(myNT(),t);if(M.net&&NET.party)netChat(t);if(M.claude)claudeReply(t);});
$('mcIn').addEventListener('keydown',e=>{if(e.code==='Escape'){e.preventDefault();closeChat();}e.stopPropagation();});
$('chatBtn').addEventListener('click',()=>{if($('mcForm').hidden&&qcBox.hidden)openChat();else closeChat();});
addEventListener('keydown',e=>{if(e.code==='KeyU'&&inMatchView()&&!(e.target&&e.target.tagName==='INPUT')&&$('setOv').hidden){e.preventDefault();openChat();}});
const CL_LINES={
  start:['가자! 이번 판도 이기자 💪','내가 뒤 봐줄게','천천히, 정보 모으면서 가자','오늘 컨디션 좋아 보이는데?','집중! 첫 킬 따 보자'],
  myKill:['나이스!!','와 에임 미쳤다','깔끔하다 ㅋㅋ','한 명 정리 👍','좋아 그대로 밀자'],
  multi:['미쳤다 연속킬!!','오늘 캐리하는 날이네','혼자 다 잡는 거 아니지? ㅋㅋ'],
  botKill:['하나 잡았어!','이쪽 정리했어','내가 처리했어 😎','킬 하나 추가'],
  botDie:['아 나 죽었어 ㅠ 조심해','미안 먼저 간다… 복수해 줘','저쪽에 적 있어! 나 거기서 죽었어'],
  meDie:['괜찮아 내가 받아칠게','아깝다! 다음 거 잡자','어디서 맞았어? 내가 볼게'],
  win:['라운드 가져왔다!','GG 이 라운드 우리 거 ㅎㅎ','완벽했어'],
  lose:['괜찮아 다음 라운드 가자','침착하게 다시','이번엔 같이 붙어서 가자'],
  ace:['에이스?!?! 레전드다','혼자 다 잡았어… 챔피언이네 🏆'],
  matchWin:['우리가 이겼다!! GG 🏆','최고의 팀이었어. 또 하자!'],
  matchLose:['아쉽다 GG. 한 판 더?','다음엔 꼭 이기자!']};
function claudeSay(kind,force){
  if(!M||!M.claude)return;const now=performance.now();if(!force&&now<(M._clT||0))return;M._clT=now+2600;
  const L=CL_LINES[kind];if(!L)return;const c=M.claude;setTimeout(()=>{if(M&&M.claude===c)mchatAdd('CLAUDE',pick(L),'ai');},500+Math.random()*700);}
function claudeWhere(){const B=brainOf&&M&&M.me?(()=>{try{return freshInfo(M.me.team,12);}catch(e){return [];}})():[];
  if(!B.length)return '아직 적 위치는 몰라. 조심히 정보 보자';const i=B[0];const s=inSite(i.x,i.z);return (s?s.n+' 사이트':Math.abs(i.x)<8?'미드':i.x<0?'왼쪽':'오른쪽')+' 쪽에 적이 있었어!';}
/* ---------- CLAUDE teammate brain: real AI replies via the page's `sample` capability (falls back to canned lines) ---------- */
const CB={api:undefined,busy:false,ok:false,hist:[],lastBrief:-1,failT:0};
async function cbApi(){if(CB.api!==undefined)return CB.api;try{CB.api=window.claude&&window.claude.use?await window.claude.use('sample'):null;}catch(e){CB.api=null;}return CB.api;}
function cbState(){if(!M||!M.me)return '';const me=M.me,c=M.claude,t=me.team,o=other(t);
  const al=M.ents.filter(e=>e.team===t&&e.alive&&e.kind!=='dummy').length,el=M.ents.filter(e=>e.team===o&&e.alive&&e.kind!=='dummy').length;
  const side=M.mode.tdm?'팀데스매치':sideOf(me)==='atk'?'공격(코어 설치)':'수비(코어 막기)';
  const B=(()=>{try{return freshInfo(t,15).slice(0,3).map(i=>{const s=inSite(i.x,i.z);return s?s.n+'사이트':Math.abs(i.x)<8?'미드':i.x<0?'왼쪽':'오른쪽';});}catch(e){return [];}})();
  return ['맵 '+(MAPS[M.map]?MAPS[M.map].name:M.map),'모드 '+M.mode.name,'라운드 '+M.round,'점수 우리 '+(M.mode.tdm?M.tdmKills[t]:M.score[t])+' : 상대 '+(M.mode.tdm?M.tdmKills[o]:M.score[o]),'우리 진영 '+side,'페이즈 '+M.phase,
    '살아있는 수 우리 '+al+' / 상대 '+el,'플레이어 '+me.name+' ('+AG(me.agent).name+', HP '+Math.round(me.hp)+', 크레딧 '+Math.round(me.credits)+', K/D '+me.st.k+'/'+me.st.d+', 티어 '+rankName(acc.rank.r)+')',
    c?'너(CLAUDE) 요원 '+AG(c.agent).name+', '+(c.alive?'살아있음 HP '+Math.round(c.hp):'죽음')+', K/D '+c.st.k+'/'+c.st.d:'','최근 본 적 위치: '+(B.length?B.join(', '):'모름'),M.core?'코어 상태 '+M.core.s:''].filter(Boolean).join(' · ');}
const CB_SYS='너는 FPS 게임 RIFTLINE(발로란트 비슷한 5대5 전술 슈팅)에서 플레이어와 같은 팀인 AI 팀원 "CLAUDE"야. 게임 안 채팅으로 말해. 규칙: 한국어 반말, 친근하고 자연스럽게, 1~2문장 60자 이내, 이모지는 가끔만. 게임 상황 정보를 보고 즉흥적으로 네가 하고 싶은 말을 해. 질문엔 정확히 답하고, 모르는 건 모른다고 해. 전술 조언은 구체적으로(사이트, 위치, 경제, 스킬). 따옴표나 이름표 없이 대사만 출력해.';
async function cbAsk(kind,extra,fallback){
  const c=M&&M.claude;if(!c)return;
  const api=await cbApi();
  if(kind==='chat')for(let i=0;i<30&&CB.busy;i++)await sleep(200);
  if(!api||CB.busy||performance.now()<CB.failT){if(fallback)setTimeout(()=>{if(M&&M.claude===c)mchatAdd('CLAUDE',fallback,'ai');},500+Math.random()*600);return;}
  CB.busy=true;
  const msgs=CB.hist.slice(-8).concat([{role:'user',content:CB_SYS+'\n\n[지금 게임 상황] '+cbState()+'\n\n[할 일] '+extra}]);
  try{const r=await api(msgs,{modelTier:'quick',cache:false});let t=String(r&&r.text||'').trim().replace(/^["'「]|["'」]$/g,'').replace(/^CLAUDE\s*[:：]\s*/i,'').split('\n')[0].slice(0,120);
    if(t&&M&&M.claude===c){mchatAdd('CLAUDE',t,'ai');CB.ok=true;CB.hist.push({role:'user',content:'['+kind+'] '+extra.slice(0,160)},{role:'assistant',content:t});CB.hist=CB.hist.slice(-12);cbActOn(t);}
  }catch(e){CB.failT=performance.now()+(e&&e.code==='rate_limited'?30000:8000);if(e&&e.code==='not_granted')CB.api=null;if(fallback&&M&&M.claude===c)mchatAdd('CLAUDE',fallback,'ai');}
  CB.busy=false;}
// let what CLAUDE says steer its bot a little
function cbActOn(t){const c=M&&M.claude;if(!c||!c.ai)return;if(/(따라|같이 갈|갈게|커버|백업|붙어)/.test(t))c.ai.followT=M.now+15;}
function claudeBrief(){if(!M||!M.claude||M.round===CB.lastBrief)return;CB.lastBrief=M.round;
  if(!CB.ok){claudeSay('start');return;}
  cbAsk('brief','라운드 '+M.round+' 시작 전 구매 시간이야. 팀 상황·경제·지난 라운드를 보고 이번 라운드 작전을 짧게 브리핑해 줘(어디로 갈지, 뭘 살지).',pick(CL_LINES.start));}
function claudeReply(t){
  const s=t.toLowerCase();const c=M.claude;
  if(/(도와|따라|와줘|help|백업)/.test(s)&&c&&c.ai)c.ai.followT=M.now+15;
  cbAsk('chat','플레이어가 채팅으로 이렇게 말했어: "'+String(t).slice(0,140)+'" — 대답해 줘.',claudeCanned(t));
}
function claudeCanned(t){
  const s=t.toLowerCase();let r;
  if(/(누구|너 뭐|진짜 클로드|claude야|사람이야)/.test(s))r='난 CLAUDE야! 같이 싸우는 AI 팀원 🤖';
  else if(/(안녕|ㅎㅇ|하이|hi|hello)/.test(s))r=pick(['안녕! 같이 이기자 😎','ㅎㅇㅎㅇ 준비됐어!']);
  else if(/(어디|위치|적 어|몇 명)/.test(s))r=claudeWhere();
  else if(/(고마|ㄱㅅ|땡큐|thx)/.test(s))r=pick(['천만에!','언제든지 ㅎㅎ']);
  else if(/(나이스|nice|굿|잘했)/.test(s))r=pick(['고마워 ㅎㅎ','너도 잘하는데?']);
  else if(/(도와|따라|와줘|help|백업)/.test(s))r='지금 갈게!';
  else if(/(gg|지지)/.test(s))r='GG! 또 하자 🏆';
  else r=pick(['오케이!','ㅇㅋ 알겠어','좋아 가자','접수 완료 👍']);
  return r;
}

/* ---------- CLAUDE joins you in the lobby: own card, own agent, recommends yours ---------- */
let CLL=null;
const ROLE_NEED={'타격대':['감시자','전략가'],'감시자':['타격대','척후대'],'척후대':['타격대','전략가'],'전략가':['타격대','척후대']};
function clPickAgent(){const mine=AG(acc.agent);const want=ROLE_NEED[mine.role]||['전략가'];const pool=AGENTS.filter(a=>!a.admin&&!a.special&&a.id!==acc.agent);
  const good=pool.filter(a=>want.includes(a.role));return pick(good.length?good:pool).id;}
function clRecommend(){const owned=AGENTS.filter(a=>acc.agents.includes(a.id)&&a.id!==CLL.agent);const cr=AG(CLL.agent).role;const want=ROLE_NEED[cr]||[];
  const sc=a=>(want.includes(a.role)?3:0)+Math.min(3,(acc.am[a.id]||0)/1500)+(a.id===acc.agent?.5:0);return owned.slice().sort((a,b)=>sc(b)-sc(a))[0]||AG(acc.agent);}
function renderClCard(){const el=$('clSlot');if(!el)return;if(!CLL){el.innerHTML='';return;}
  const a=AG(CLL.agent),rec=AG(CLL.rec||acc.agent);
  el.innerHTML='<div class="pcard" id="clCard"><img src="'+cardURL('claude',240,160)+'" alt=""><div class="pc-b"><div class="pc-n">CLAUDE <small>#AI</small></div><div class="pc-t">AI 팀원 · 같이 대기 중</div>'+
    '<div class="row" style="gap:8px">'+rankEmblem(acc.rank.r,22)+'<span class="note">'+esc(rankName(acc.rank.r))+' 실력</span></div>'+
    '<div class="row" style="gap:6px"><span class="mono" style="background:'+hex(a.color)+';width:20px;height:20px;display:inline-flex;align-items:center;justify-content:center;font-weight:700;color:#0d131a">'+a.name[0]+'</span><span><b>'+esc(a.name)+'</b> <small class="note">'+a.role+'</small></span></div>'+
    '<div class="say" id="clSay">'+esc(CLL.say||'…')+'</div>'+
    '<div class="row" style="gap:4px;flex-wrap:wrap">'+(rec.id!==acc.agent?'<button class="sb" id="clUseRec">'+esc(rec.name)+'로 바꾸기</button>':'')+'<button class="sb ghost" id="clSwap">요원 바꿔 줘</button><button class="sb ghost" id="clBye">보내기</button></div></div></div>';
  $('clCard').onclick=e=>{const b=e.target.closest('button');if(!b)return;
    if(b.id==='clBye'){CLL=null;renderHome();updateLobbyStage();toast('CLAUDE가 나갔어요');return;}
    if(b.id==='clUseRec'){acc.agent=rec.id;save();renderHome();clTalk();updateLobbyStage();return;}
    if(b.id==='clSwap'){CLL.agent=clPickAgent();renderClCard();clTalk();updateLobbyStage();renderHome();}};}
async function clTalk(){if(!CLL)return;const a=AG(CLL.agent),rec=clRecommend();CLL.rec=rec.id;
  const fb=(rec.id!==acc.agent?'나는 '+a.name+'('+a.role+') 할게! 너는 '+rec.name+' 어때? '+rec.role+'라 우리 조합이 좋아':'나는 '+a.name+' 할게! 너 '+AG(acc.agent).name+'랑 조합 좋다 👍');
  CLL.say=fb;renderClCard();
  const api=await cbApi();if(!api)return;
  const owned=AGENTS.filter(x=>acc.agents.includes(x.id)).map(x=>x.name+'('+x.role+')').join(', ');
  try{const r=await api([{role:'user',content:CB_SYS+'\n\n[로비 상황] 너와 플레이어가 같이 대기 중. 너(CLAUDE)의 요원: '+a.name+'('+a.role+'). 플레이어 요원: '+AG(acc.agent).name+'('+AG(acc.agent).role+'). 플레이어 티어 '+rankName(acc.rank.r)+'. 플레이어가 가진 요원: '+owned+'. 추천 후보: '+rec.name+'.\n\n[할 일] 네가 고른 요원을 말하고, 플레이어한테 어울리는 요원 하나를 이유와 함께 추천해 줘(가진 요원 중에서). 2문장 이내.'}],{modelTier:'quick',cache:false});
    const t=String(r&&r.text||'').trim().split('\n')[0].slice(0,140);if(t&&CLL){CLL.say=t;CB.ok=true;const el=$('clSay');if(el)el.textContent=t;}}catch(e){}}
function startWithClaude(){initAudio();if(M){return;}if(NET.party){toast('파티에서는 봇 대신 친구와 같이 해요');return;}
  CLL=CLL||{agent:clPickAgent()};setTab('home');renderHome();updateLobbyStage();clTalk();toast('CLAUDE가 로비에 들어왔어요 · 플레이를 누르면 같이 시작해요');}

/* ---------- touch layout editor: drag buttons, per-button size ---------- */
const TE_NAMES={tPing:'핑',tFire:'발사',tJump:'점프',tCrouch:'앉기',tReload:'장전',tAim:'조준',tSwap:'무기',tInsp:'살펴보기',tQ:'Q 스킬',tE:'E 스킬',tX:'궁극기',tBoard:'점수',tPlant:'설치',tShop:'상점'};
function applyTouchLayout(){
  const L=(S()&&S().tl)||{};
  document.querySelectorAll('#touch .tb').forEach(b=>{const c=L[b.id];
    b.style.setProperty('--bs',c&&c.s?c.s:1);
    if(c&&c.x!=null){b.style.right='auto';b.style.bottom='auto';b.style.marginLeft='0';b.style.left='0';b.style.top='0';
      const w=b.offsetWidth||60,h=b.offsetHeight||60;b.style.left=Math.round(clamp(c.x*innerWidth-w/2,0,innerWidth-w))+'px';b.style.top=Math.round(clamp(c.y*innerHeight-h/2,0,innerHeight-h))+'px';}
    else{['right','bottom','left','top','marginLeft'].forEach(k=>b.style[k]='');}});
}
addEventListener('resize',()=>{if(acc)applyTouchLayout();});
let teSel=null,teDrag=null,teWasHidden=false,teFromSet=false;
function openTouchEdit(){
  teFromSet=!$('setOv').hidden;if(teFromSet)$('setOv').hidden=true;
  teWasHidden=$('touch').hidden;$('touch').hidden=false;document.body.classList.add('tedit','touch');$('tEditBar').hidden=false;
  teSel=null;$('teSize').disabled=true;$('teName').textContent='버튼을 눌러 고르세요';applyTouchLayout();
}
function closeTouchEdit(){
  document.body.classList.remove('tedit');document.querySelectorAll('#touch .tb.sel').forEach(b=>b.classList.remove('sel'));$('tEditBar').hidden=true;
  $('touch').hidden=teWasHidden&&!(M&&touchUI);if(!touchUI)document.body.classList.remove('touch');if(teFromSet)$('setOv').hidden=false;saveSoon();
}
function teSelect(b){document.querySelectorAll('#touch .tb.sel').forEach(x=>x.classList.remove('sel'));teSel=b;b.classList.add('sel');$('teName').textContent=TE_NAMES[b.id]||b.id;
  const c=(S().tl||{})[b.id];$('teSize').value=c&&c.s?c.s:1;$('teSize').disabled=false;}
addEventListener('pointerdown',e=>{if(!document.body.classList.contains('tedit'))return;const b=e.target.closest&&e.target.closest('#touch .tb');if(!b)return;
  e.preventDefault();e.stopPropagation();teSelect(b);const r=b.getBoundingClientRect();teDrag={b,id:e.pointerId,dx:e.clientX-(r.left+r.width/2),dy:e.clientY-(r.top+r.height/2)};},true);
addEventListener('pointermove',e=>{if(!teDrag||e.pointerId!==teDrag.id)return;e.preventDefault();const S0=S();S0.tl=S0.tl||{};const c=S0.tl[teDrag.b.id]||(S0.tl[teDrag.b.id]={s:1});
  c.x=clamp((e.clientX-teDrag.dx)/innerWidth,0,1);c.y=clamp((e.clientY-teDrag.dy)/innerHeight,0,1);applyTouchLayout();},true);
addEventListener('pointerup',e=>{if(teDrag&&e.pointerId===teDrag.id){teDrag=null;saveSoon();}},true);
$('teSize').addEventListener('input',e=>{if(!teSel)return;const S0=S();S0.tl=S0.tl||{};const c=S0.tl[teSel.id]||(S0.tl[teSel.id]={});
  if(c.x==null){const r=teSel.getBoundingClientRect();c.x=(r.left+r.width/2)/innerWidth;c.y=(r.top+r.height/2)/innerHeight;}c.s=+e.target.value;applyTouchLayout();});
$('teDone').addEventListener('click',closeTouchEdit);
$('teReset').addEventListener('click',()=>{S().tl={};applyTouchLayout();if(teSel){$('teSize').value=1;}toast('기본 배치로 되돌렸어요');saveSoon();});
$('sTouchEdit').addEventListener('click',openTouchEdit);
$('sTouchReset').addEventListener('click',()=>{S().tl={};applyTouchLayout();saveSoon();toast('터치 버튼 배치를 초기화했어요');});

/* ---------- sound test (settings) ---------- */
function sndState(){const el=$('sSndState');if(!el)return;const st=AC?AC.state:'없음';el.textContent='오디오 '+({running:'켜짐',suspended:'멈춤 — 한 번 더 눌러 주세요',closed:'닫힘'}[st]||st)+' · 음량 '+Math.round(volSetting*100)+'%'+(volSetting<.05?' (음량이 0이에요!)':'');}
$('sSndTest').addEventListener('click',()=>{initAudio();const play=()=>{tone(523,.18,.18,'triangle');setTimeout(()=>tone(784,.25,.18,'triangle'),160);sndState();};if(AC&&AC.state!=='running')AC.resume().then(play,play);else play();setTimeout(sndState,400);});
$('sAnthTest').addEventListener('click',()=>{initAudio();const go=()=>{if(typeof ANTH!=='undefined'&&performance.now()<ANTH.until){stopAnthem();ANTH.until=0;sndState();return;}playAnthem(1,true);sndState();};if(AC&&AC.state!=='running')AC.resume().then(go,go);else go();});

/* ---------- tier banner at the start of every match ---------- */
function showMyTier(){const el=$('tierBan');if(!el||!acc)return;const r=acc.rank.r;
  el.innerHTML=rankEmblem(r,52)+'<div><small>'+(M&&M.mode&&M.mode.ranked?'경쟁전 · 내 티어':'내 티어')+'</small><b style="color:'+rankColor(r)+'">'+esc(rankName(r))+'</b>'+(r>=0?'<small>'+acc.rank.rr+' / 100 RR</small>':'<small>경쟁전 배치 경기를 하면 티어가 정해져요</small>')+'</div>';
  el.hidden=false;el.classList.remove('on');void el.offsetWidth;el.classList.add('on');clearTimeout(showMyTier._t);showMyTier._t=setTimeout(()=>{el.hidden=true;},3600);}

/* ---------- weapon request popup (a human teammate asked you to buy) ---------- */
function showWreq(c,w){const box=$('wreqBox');if(!box)return;const el=document.createElement('div');el.className='inv';
  el.innerHTML='<span>💰 <b>'+esc(c.name)+'</b> 님이 <b>'+esc(w.name)+'</b> 요청 ('+w.price+')</span><button class="sb">사 주기</button><button class="sb ghost">무시</button>';box.appendChild(el);
  const kill=()=>el.remove();setTimeout(kill,9000);
  el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.classList.contains('ghost')){kill();return;}
    const me=M&&M.me;if(!me||M.phase!=='buy'){toast('구매 시간이 끝났어요');kill();return;}if(me.credits<w.price){toast('크레딧이 모자라요');return;}
    const a={to:c.id,w:w.id};ABIL.wgive(me,a);if(M.net)netEmit('ab',{c:me.id,k:'wgive',a});kill();});}

/* ---------- key binding settings ---------- */
function renderKeys(){const el=$('keyList');if(!el||typeof acc==='undefined'||!acc)return;const m=S().keys||{};const cur=KEY_ACTIONS.map(([d])=>m[d]||d);
  el.innerHTML=KEY_ACTIONS.map(([d,n],i)=>{const k=cur[i];const dup=cur.filter(x=>x===k).length>1;return '<div class="kr"><span>'+n+'</span><button class="sb ghost'+(dup?' dup':'')+'" data-kb="'+d+'">'+esc(keyName(k))+'</button></div>';}).join('');}
$('keyList').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset.kb;b.textContent='키 누르기…';b.classList.add('wait');
  KB_WAIT=code=>{const s=S();s.keys=s.keys||{};if(code){if(code===d)delete s.keys[d];else s.keys[d]=code;}saveSoon();renderKeys();if(code)toast(KEY_ACTIONS.find(a=>a[0]===d)[1]+' → '+keyName(code));};});
$('keyReset').addEventListener('click',()=>{S().keys={};saveSoon();renderKeys();toast('키를 기본으로 되돌렸어요');});
setTimeout(renderKeys,0);
