'use strict';
/* ================= NEW PLAYERS: 훈련소 (optional tutorial), 신규 요원 과정 (5 quests), first-match gift =================
   Nothing here is forced: the tutorial can be skipped, left, or played later from the home page, and quest 1 also counts a normal match.
   acc.nq = {s: stage 0..5, p: progress of that stage, pop: rewards still to be shown, as {n: quest number} or {n:-1} for the first-match gift}   acc.tok = {agent:n, skin:n} pick tickets */
(function(){
const el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e;};
const inM=()=>typeof M!=='undefined'&&!!M;

/* ---------- data: mode, map, look, card, title ---------- */
MODES.tut={id:'tut',name:'튜토리얼',desc:'이동부터 코어 설치까지 3분 기본기',range:true,tut:true};
const wall=z=>[[-8.2,z,9.6,1,4.6,'W'],[8.2,z,9.6,1,4.6,'W']];
MAPS.academy={name:'ACADEMY',kr:'훈련소',desc:'신규 요원 훈련 시설.',noPick:true,size:[26,92],bar:[70,-70],pal:MAPS.range.pal,
  boxes:[[0,33,25,1.1,.95,'METAL'],[-9.5,41,2.2,2.2,1.3,'WOOD'],[10,40,1.6,1.6,2.4,'METAL'],[-10.5,29.4,2,2,1.3,'WOOD'],[10.2,29,2.2,2.2,1.4,'WOOD'],...wall(26),
    [-8,20.4,5.4,.5,1,'W2'],[8,20.4,5.4,.5,1,'W2'],[-11.9,14,1.2,1.2,4.6,'W'],[11.9,14,1.2,1.2,4.6,'W'],[-10.5,8.6,2,2,1.3,'WOOD'],[10.5,8.6,2,2,1.3,'WOOD'],...wall(6),
    [-8.5,2,2,2,1.3,'WOOD'],[8.5,1.5,1.6,1.6,2.4,'METAL'],[-11.9,-3,1.2,1.2,4.6,'W'],[11.9,-3,1.2,1.2,4.6,'W'],...wall(-12),
    [-6.2,-20,3,1.2,1.3,'WOOD'],[6.2,-20,3,1.2,1.3,'WOOD'],[-5.2,-28,2.2,2.2,1.4,'WOOD'],[5.6,-32.5,2,2,2.4,'METAL'],[-10.8,-33,1.6,3,1.2,'METAL'],[10.8,-26,1.6,3,1.2,'METAL'],[0,-39.6,11,1,4.6,'W']],
  sites:[{n:'A',x0:-8,x1:8,z0:-37,z1:-23,dx:0,dz:-30,ent:[0,-22],stage:[0,-17],smk:[[-5,-24],[5,-24]]}],
  holds:[[0,-26,0,-14,'A'],[-6,-33,0,-20,'A'],[6,-29,0,-20,'A']]};
THEME.academy=Object.assign({},THEME.range,{sky:['#4f8fc4','#7fb8dc','#b9dcea','#eaf4f6'],fog:0xb9d6e2,fogN:60,fogF:180,hemi:[0xe6f2ff,0x66727b],hemiI:.8,sun:0xfff0dc,sunI:1.8,sunPos:[18,40,22],exp:.98,
  floor:['floor',0x8d98a3,5,{rough:.6}],slab:['floor',0xf3d9a4,3],W:[null,0x9aa6b1,3],W2:['bluemetal',0xa8c0d8,2,{metal:.35,rough:.5}],BOUND:['bluemetal',0xe4ecf4,3,{metal:.15,rough:.6}],METAL:['bluemetal',0x9fb6cc,1.6,{metal:.4,rough:.5}],
  cap:[null,0x1d252d,2],skirt:[null,0x222b34,2],trim:0x0fae9f,trimGlow:true,trim2:0xc87a12,outside:'none'});
CARDS.push({id:'sortie',name:'첫 출격',bundleOnly:'nq',price:0});
TITLES.push({id:'riftrookie',name:'리프트 루키',hint:'신규 요원 과정 완료',req:a=>(a.titles||[]).includes('riftrookie')});
const ch0=cardHint;cardHint=function(c){return c.id==='sortie'?'신규 요원 과정 1단계':ch0(c);};
// card art: a drop ship leaving the hangar at dawn
const dc0=drawCard;drawCard=function(id,w,h){if(id!=='sortie')return dc0(id,w,h);
  const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),m=Math.min(w,h),R=mulberry(41);
  const s=g.createLinearGradient(0,0,0,h);s.addColorStop(0,'#0a1626');s.addColorStop(.45,'#27506f');s.addColorStop(.72,'#e08a54');s.addColorStop(1,'#ffd9a0');g.fillStyle=s;g.fillRect(0,0,w,h);
  for(let i=0;i<46;i++){g.fillStyle='rgba(255,255,255,'+(.15+R()*.6)+')';g.fillRect(R()*w,R()*h*.42,Math.max(1,m/220),Math.max(1,m/220));}
  const su=g.createRadialGradient(w*.5,h*.74,1,w*.5,h*.74,m*.62);su.addColorStop(0,'rgba(255,240,205,.95)');su.addColorStop(.25,'rgba(255,205,140,.55)');su.addColorStop(1,'rgba(255,180,110,0)');g.fillStyle=su;g.fillRect(0,0,w,h);
  g.fillStyle='#142234';for(let k=0;k<2;k++){g.globalAlpha=k?1:.55;g.beginPath();g.moveTo(0,h);for(let i=0;i<=10;i++)g.lineTo(w*i/10,h*(.80+k*.07)-Math.abs(Math.sin(i*1.9+k*2))*h*.06);g.lineTo(w,h);g.fill();}g.globalAlpha=1;
  const cx=w*.5,cy=h*.42,u=m*.36;for(const x of[-.62,.62]){const f=g.createLinearGradient(0,cy+u*.18,0,cy+u*1.2);f.addColorStop(0,'rgba(120,235,255,.95)');f.addColorStop(1,'rgba(120,235,255,0)');g.fillStyle=f;g.beginPath();g.moveTo(cx+u*(x-.09),cy+u*.18);g.lineTo(cx+u*(x+.09),cy+u*.18);g.lineTo(cx+u*x,cy+u*1.15);g.fill();}
  g.fillStyle='#0d1826';g.beginPath();[[0,-.62],[.14,-.2],[.95,.12],[.95,.24],[.3,.2],[.2,.42],[-.2,.42],[-.3,.2],[-.95,.24],[-.95,.12],[-.14,-.2]].forEach(([x,y],i)=>g[i?'lineTo':'moveTo'](cx+u*x,cy+u*y));g.closePath();g.fill();
  g.strokeStyle='#7fe8ff';g.lineWidth=Math.max(1,m/110);g.stroke();g.fillStyle='#ffb547';g.beginPath();[[0,-.36],[.07,-.12],[0,.02],[-.07,-.12]].forEach(([x,y],i)=>g[i?'lineTo':'moveTo'](cx+u*x,cy+u*y));g.fill();
  return c;};

/* ---------- quests ---------- */
const NQ=[
  {id:'step',n:'첫걸음',d:'튜토리얼에서 기본기를 배워요. 이미 할 줄 알면 경기 1판으로 넘어가도 돼요.',g:[{k:'start',t:'튜토리얼 또는 경기 1판 끝내기',max:1}],r:[['coins',500],['card','sortie']]},
  {id:'fight',n:'전투 감각',d:'적을 쓰러뜨리며 총에 익숙해져요. 멈춰 서서 머리 높이를 노려 보세요.',g:[{k:'kill',t:'적 처치',max:10},{k:'head',t:'헤드샷 처치',max:2}],r:[['coins',1000]]},
  {id:'kit',n:'스킬과 장비',d:'스킬을 아끼지 마세요. 총은 일반·신속·경쟁전 구매 시간에 상점에서 사요.',g:[{k:'abil',t:'스킬 사용',max:10},{k:'buy',t:'무기 구매',max:3}],r:[['agent',1]]},
  {id:'field',n:'실전 투입',d:'끝까지 싸우는 게 중요해요. 이겨도 져도 좋아요.',g:[{k:'match',t:'경기 끝까지 하기',max:2},{k:'kill',t:'적 처치',max:15}],r:[['rc',40]]},
  {id:'win',n:'첫 승리',d:'팀과 함께 승리를 가져오면 과정이 끝나요!',g:[{k:'win',t:'경기 승리',max:1}],r:[['skin',1],['title','riftrookie']]}];
// what a waiting reward looks like is built here; the save only keeps its number (no lists inside lists: some stores refuse those)
const GIFT=[['coins',1000],['ws',['sand','lance']]];
const popOf=p=>p&&p.n===-1?{t:'첫 판 완주!',s:'신규 요원 선물',r:GIFT}:p&&NQ[p.n]?{t:NQ[p.n].n,s:(p.n+1)+'단계 완료',r:NQ[p.n].r,last:p.n===NQ.length-1}:null;
const nq=()=>{const q=acc.nq||(acc.nq={s:0,p:{},pop:[]});q.p=q.p||{};q.pop=q.pop||[];return q;};
const tok=()=>acc.tok||(acc.tok={agent:0,skin:0});
const won=n=>n.toLocaleString('ko-KR');
const SVG={agent:'<svg viewBox="0 0 48 48"><circle cx="24" cy="16" r="8"/><path d="M8 43c1-11 7-16 16-16s15 5 16 16z"/></svg>',skin:'<svg viewBox="0 0 48 48"><path d="M3 19h30l3-4h3v4h6v5h-9l-3 4h-6l-3 10h-7l2-10h-6l-4 4H3z"/></svg>',title:'<svg viewBox="0 0 48 48"><path d="M24 4l6 13 14 2-10 10 2 14-12-7-12 7 2-14L4 19l14-2z"/></svg>'};
const RW={
  coins:{give:v=>{acc.coins+=v;},n:v=>won(v)+' 코인',s:'재화',i:()=>'<b class="nqCoin"></b>'},
  rc:{give:v=>{acc.rc=(acc.rc||0)+v;},n:v=>'리프트 결정 '+v+'개',s:'스킨 강화 재화 · 한 단계에 10개',i:()=>'<i class="rcI nqBig"></i>'},
  card:{give:v=>{if(!acc.cards.includes(v))acc.cards.push(v);},n:v=>'「'+CARD(v).name+'」',s:'플레이어 카드',i:v=>'<img src="'+cardURL(v,120,160)+'" alt="">'},
  title:{give:v=>{acc.titles=acc.titles||[];if(!acc.titles.includes(v))acc.titles.push(v);},n:v=>'「'+TITLE(v).name+'」',s:'칭호',i:()=>SVG.title},
  agent:{give:v=>{tok().agent+=v;},n:v=>'요원 선택권 '+v+'장',s:'원하는 요원 1명 잠금 해제',i:()=>SVG.agent},
  skin:{give:v=>{tok().skin+=v;},n:v=>'스킨 선택권 '+v+'장',s:'희귀 등급까지 총 스킨 1개',i:()=>SVG.skin},
  ws:{give:v=>giveSkin(v[0],v[1]),n:v=>SKIN(v[0]).name+' '+W(v[1]).name,s:v=>'무기 스킨 · '+TIERS[skinTier(v[0])].n,i:v=>thImg(v[1],v[0])}};
function giveSkin(id,wid){ensureWS();acc.ws[id]=acc.ws[id]||{};acc.wsMig=acc.wsMig||{};acc.wsMig[id]=1;acc.ws[id][wid]=Math.max(acc.ws[id][wid]||0,SKIN(id).full?4:1);if(!acc.skins.includes(id))acc.skins.push(id);acc.equip=acc.equip||{};if(skinFor(wid)==='default')acc.equip[wid]=id;}
const rwName=r=>RW[r[0]].n(r[1]),rwSub=r=>{const s=RW[r[0]].s;return typeof s==='function'?s(r[1]):s;},rwIcon=r=>RW[r[0]].i(r[1]);
let lazyT=0;const lazySave=()=>{clearTimeout(lazyT);lazyT=setTimeout(()=>{if(acc)save();},2500);};
function bump(k,n){if(!acc)return;const q=nq(),S=NQ[q.s];if(!S)return;const g=S.g.find(x=>x.k===k);if(!g)return;const a=q.p[k]||0;if(a>=g.max)return;q.p[k]=Math.min(g.max,a+(n||1));
  if(S.g.every(x=>(q.p[x.k]||0)>=x.max)){S.r.forEach(r=>{try{RW[r[0]].give(r[1]);}catch(e){console.warn('reward',e);}});q.pop.push({n:q.s});q.s++;q.p={};save();hudNote('<b>퀘스트 완료!</b> '+S.n+' · '+S.r.map(rwName).join(', '),1);if(inM()&&!M.tut){tone(784,.12,.1,'triangle');setTimeout(()=>tone(1175,.25,.1,'triangle'),110);}}
  else{hudNote(S.n+' · '+g.t+' <b>'+q.p[k]+'/'+g.max+'</b>');lazySave();}}
let noteT=0;function hudNote(h,big){if(!inM()||M.tut)return;let n=$('nqHud');if(!n){n=el('div');n.id='nqHud';document.body.appendChild(n);}n.innerHTML=h;n.className='on'+(big?' big':'');clearTimeout(noteT);noteT=setTimeout(()=>{n.className='';},big?4200:2000);}

/* ---------- what counts ---------- */
const ca0=castAbility;castAbility=function(e,slot){const r=ca0.apply(this,arguments);if(r&&inM()&&e===M.me){if(M.tut)M.tut.E[slot]=(M.tut.E[slot]||0)+1;else if(!M.mode.range)bump('abil');}return r;};
const bi0=buyItem;buyItem=function(id){const e=inM()&&M.me,w=WEAPONS.find(x=>x.id===id),k=w&&(w.slot==='p'?'prim':'sec'),had=e&&k?e[k]:null;bi0.apply(this,arguments);if(!e||!w||e[k]!==id||had===id)return;
  if(M.tut){if(k==='prim')M.tut.E.buy=(M.tut.E.buy||0)+1;}else if(!M.mode.range){const s=M._nqB||(M._nqB=new Set()),key=M.round+'|'+id;if(!s.has(key)){s.add(key);bump('buy');}}};   // buying, refunding and buying again counts once a round
const ok0=onKill;onKill=function(d){const r=ok0.apply(this,arguments);try{if(inM()&&M.me&&d.k===M.me.id&&d.v!==d.k){const v=entById(d.v),E=M.tut&&M.tut.E;if(E){E.kill=(E.kill||0)+1;if(d.h)E.head=(E.head||0)+1;if(M.me.scoped)E.ads=(E.ads||0)+1;if(v&&v.kind==='bot')E.bot=(E.bot||0)+1;}else if(!M.mode.range&&v&&v.team!==M.me.team){bump('kill');if(d.h)bump('head');}}}catch(e){console.warn('nq',e);}return r;};
const em0=endMatchLocal;endMatchLocal=function(win){const first=inM()&&!M.ended&&!M.mode.range,w=first&&win===M.me.team;const r=em0.apply(this,arguments);if(!first)return r;
  try{if(acc.stats.m===1&&!acc.nbGift){acc.nbGift=1;GIFT.forEach(x=>RW[x[0]].give(x[1]));nq().pop.push({n:-1});}
    const s0=nq().s;bump('start');bump('match');if(w)bump('win');save();
    const q=nq(),o=$('ovR');if(o&&(q.pop.length||q.s<NQ.length)){const S=NQ[q.s];o.innerHTML+='<div class="nqEnd">'+(q.pop.length?'🎁 받은 보상이 '+q.pop.length+'개 있어요 · 로비에서 열어 보세요':'')+(S?'<div>'+(q.pop.length?'다음 ':'')+'퀘스트 「'+S.n+'」 · '+S.g.map(x=>x.t+' '+(q.p[x.k]||0)+'/'+x.max).join(' · ')+'</div>':'')+'</div>';}
  }catch(e){console.warn('nq end',e);}return r;};

/* ---------- home: quest card ---------- */
const bar=(a,m)=>'<span class="nqBar"><i style="width:'+Math.round(Math.min(1,a/m)*100)+'%"></i></span>';
function goalsHTML(S,q,st){return S.g.map(g=>{const a=st<0?g.max:st>0?0:(q.p[g.k]||0);return '<div class="nqG'+(a>=g.max?' ok':'')+'"><span>'+g.t+'</span><em>'+a+'/'+g.max+'</em>'+bar(a,g.max)+'</div>';}).join('');}
function renderNq(){const tab=$('tab-home');if(!tab||!acc)return;let s=$('nqSlot');if(!s){s=el('div');s.id='nqSlot';$('clSlot').after(s);s.addEventListener('click',onNq);}
  const q=nq(),t=tok(),S=NQ[q.s];s.classList.toggle('left',typeof CLL!=='undefined'&&!!CLL);
  if(!S&&!t.agent&&!t.skin){s.innerHTML='';return;}
  s.innerHTML='<div class="nqC"><div class="nqH"><b>신규 요원 과정</b><span class="nqDots">'+NQ.map((x,i)=>'<i class="'+(i<q.s?'d':i===q.s?'n':'')+'"></i>').join('')+'</span></div>'+
    (S?'<div class="nqN">'+(q.s+1)+'. '+S.n+'</div>'+goalsHTML(S,q,0)+'<div class="nqR"><small>보상</small>'+S.r.map(r=>'<span>'+rwName(r)+'</span>').join('')+'</div>':'<div class="nqN">과정 수료!</div>')+
    '<div class="nqB">'+(q.s===0&&!acc.tutDone?'<button class="sb" data-nq="tut">튜토리얼 시작 · 3분</button>':'')+(t.agent?'<button class="sb" data-nq="agent">요원 고르기</button>':'')+(t.skin?'<button class="sb" data-nq="skin">스킨 고르기</button>':'')+'<button class="sb ghost" data-nq="all">전체 보기</button></div></div>';}
function onNq(e){const b=e.target.closest('[data-nq]');if(!b)return;initAudio();clickSfx();const k=b.dataset.nq;if(k==='tut')startTut();else if(k==='all')openNq();else if(k==='agent')pickAgent();else if(k==='skin')pickSkin();else if(k==='close')closeBox();else if(k==='coll'){closeBox();setTab('coll');try{openGun('lance');}catch(_){}}}
const rh0=renderHome;renderHome=function(){rh0.apply(this,arguments);try{
    if(!NET.party){const L=$('modeList');if(L&&!L.querySelector('[data-m=tut]'))L.insertAdjacentHTML('beforeend','<button data-m="tut" class="'+(acc.mode==='tut'?'sel':'')+'"><b>튜토리얼</b><small>'+MODES.tut.desc+'</small></button>');}
    if(!inM())tutClean();renderNq();}catch(e){console.warn('nq home',e);}setTimeout(maybePop,350);};

/* ---------- overlay box shared by every pop-up ---------- */
let boxOn=null;
function box(id,html){closeBox(true);const o=el('div','nqOv');o.id=id;o.innerHTML='<div class="nqIn">'+html+'</div>';o.addEventListener('click',onNq);document.body.appendChild(o);boxOn=o;requestAnimationFrame(()=>o.classList.add('on'));if(o.querySelector('img[data-th]'))startThumbs();return o;}
function closeBox(quiet){const o=boxOn;boxOn=null;if(!o)return;o.classList.remove('on');setTimeout(()=>o.remove(),quiet?0:180);if(!quiet)setTimeout(maybePop,250);}
addEventListener('keydown',e=>{if(e.code==='Escape'&&boxOn&&!inM()&&boxOn.id!=='nqWel'){closeBox();}});
const itemHTML=(r,i)=>'<div class="nqIt" style="--i:'+i+'"><div class="nqIc k-'+r[0]+'">'+rwIcon(r)+'</div><b>'+rwName(r)+'</b><small>'+rwSub(r)+'</small></div>';
function maybePop(){if(inM()||!acc||boxOn||$('lobby').hidden)return;const q=nq();while(q.pop.length&&!popOf(q.pop[0]))q.pop.shift();if(!q.pop.length)return;const p=popOf(q.pop[0]);
  const has=k=>p.r.some(r=>r[0]===k);
  const o=box('nqPop','<div class="nqEy">'+p.s+'</div><h2>'+p.t+'</h2><div class="nqIts">'+p.r.map(itemHTML).join('')+'</div>'+(p.last?'<p class="nqP">신규 요원 과정을 모두 끝냈어요. 이제 정식 요원이에요!</p>':'')+
    '<div class="nqBt"><button class="go" id="nqGet">받기</button>'+(has('agent')?'<button class="go ghost" data-k="agent">바로 요원 고르기</button>':has('skin')?'<button class="go ghost" data-k="skin">바로 스킨 고르기</button>':has('rc')||has('ws')?'<button class="go ghost" data-k="coll">'+(has('rc')?'스킨 강화하러 가기':'컬렉션에서 보기')+'</button>':'')+'</div>');
  initAudio();[523,659,784,1047].forEach((f,i)=>setTimeout(()=>tone(f,.22,.09,'triangle'),i*85));
  const take=()=>{q.pop.shift();save();renderTop();renderNq();};
  $('nqGet').onclick=()=>{coinSfx();take();closeBox();};
  const g=o.querySelector('[data-k]');if(g)g.onclick=()=>{coinSfx();take();const k=g.dataset.k;if(k==='agent')pickAgent();else if(k==='skin')pickSkin();else{closeBox(true);setTab('coll');try{openGun('lance');}catch(_){}}};}
function openNq(){const q=nq(),t=tok();
  box('nqAll','<div class="nqTop"><div><div class="nqEy">신규 요원 과정</div><h2>'+(q.s>=NQ.length?'수료했어요!':'5단계를 끝내고 보상을 받으세요')+'</h2></div><button class="closeb" data-nq="close">닫기</button></div><div class="nqRow">'+
    NQ.map((S,i)=>{const st=i-q.s;return '<div class="nqSt '+(st<0?'done':st>0?'lock':'now')+'"><div class="nqSn"><span>'+(i+1)+'</span><b>'+S.n+'</b><em>'+(st<0?'완료 ✓':st>0?'잠김':'진행 중')+'</em></div><p>'+S.d+'</p>'+goalsHTML(S,q,st)+'<div class="nqRw">'+S.r.map(r=>'<div class="nqMi"><div class="nqIc k-'+r[0]+'">'+rwIcon(r)+'</div><span>'+rwName(r)+'</span></div>').join('')+'</div></div>';}).join('')+'</div>'+
    '<div class="nqBt"><button class="go" data-nq="tut">'+(acc.tutDone?'튜토리얼 다시 하기':'튜토리얼 시작 · 3분')+'</button>'+(t.agent?'<button class="go ghost" data-nq="agent">요원 선택권 '+t.agent+'장 쓰기</button>':'')+(t.skin?'<button class="go ghost" data-nq="skin">스킨 선택권 '+t.skin+'장 쓰기</button>':'')+'</div>');
  const n=boxOn.querySelector('.nqSt.now');if(n)n.scrollIntoView({block:'nearest',inline:'center'});}

/* ---------- pick tickets ---------- */
function pickAgent(){const L=AGENTS.filter(a=>a.price>0&&!a.special&&!a.limited&&!a.admin&&!acc.agents.includes(a.id));
  if(!L.length){tok().agent=0;acc.coins+=1500;save();closeBox();toast('고를 요원을 이미 다 갖고 있어서 1,500 코인으로 바꿔 드렸어요');refreshLobby();return;}
  let sel=null;const o=box('nqAg','<div class="nqTop"><div><div class="nqEy">요원 선택권</div><h2>요원 1명을 고르세요</h2></div><button class="closeb" data-nq="close">나중에</button></div><div class="nqAgs">'+
    L.map(a=>'<button class="agc" data-a="'+a.id+'"><div class="art" style="background:linear-gradient(135deg,'+hex(a.color)+','+hex(a.color)+'88)"><span>'+a.name[0]+'</span></div><div class="txt"><b>'+a.name+'</b><small>'+a.role+'</small></div></button>').join('')+'</div><div class="nqInfo" id="nqInfo">요원을 누르면 스킬을 볼 수 있어요.</div><div class="nqBt"><button class="go" id="nqTake" disabled>이 요원으로</button></div>');
  o.querySelector('.nqAgs').onclick=e=>{const b=e.target.closest('.agc');if(!b)return;clickSfx();sel=AG(b.dataset.a);o.querySelectorAll('.agc').forEach(x=>x.classList.toggle('sel',x===b));
    $('nqInfo').innerHTML='<b style="color:'+hex(sel.color)+'">'+sel.name+'</b> · '+sel.role+' · '+sel.desc+'<br>'+['C','Q','E','X'].filter(k=>sel.abil[k]).map(k=>'<kbd>'+k+'</kbd> <b>'+sel.abil[k].name+'</b> '+sel.abil[k].d).join('<br>');$('nqTake').disabled=false;$('nqTake').textContent=sel.name+' 데려가기';};
  $('nqTake').onclick=()=>{if(!sel||!tok().agent)return;tok().agent--;acc.agents.push(sel.id);acc.agent=sel.id;save();coinSfx();closeBox();toast(sel.name+' 잠금 해제 · 지금부터 이 요원으로 플레이해요');refreshLobby();};}
function pickSkin(){const ids=SKINS.filter(s=>s.id!=='default'&&!s.admin&&!s.bundle&&!s.limited&&!s.only&&!s.jackOnly&&s.price>0&&skinTier(s.id)<=3).map(s=>s.id);
  const ws=['lance','saber','wraith','pike','hammer','wasp','breaker','longbow','viper'];let w='lance',sel=null;
  const o=box('nqSk','<div class="nqTop"><div><div class="nqEy">스킨 선택권</div><h2>총과 스킨을 하나 고르세요</h2></div><button class="closeb" data-nq="close">나중에</button></div><div class="nqWs"></div><div class="nqSks"></div><div class="nqBt"><button class="go" id="nqTake" disabled>스킨 받기</button></div>');
  const draw=()=>{o.querySelector('.nqWs').innerHTML=ws.map(x=>'<button data-w="'+x+'" class="'+(x===w?'on':'')+'">'+W(x).name+'<small>'+W(x).kr+'</small></button>').join('');
    o.querySelector('.nqSks').innerHTML=ids.map(id=>{const own=ownsW(id,w);return '<button data-s="'+id+'" class="'+(sel===id?'on':'')+'"'+(own?' disabled':'')+' style="--tc:'+TIERS[skinTier(id)].c+'">'+thImg(w,id)+tierTag(id)+'<b>'+SKIN(id).name+'</b>'+(own?'<small>보유 중</small>':'')+'</button>';}).join('');startThumbs();$('nqTake').disabled=!sel;$('nqTake').textContent=sel?SKIN(sel).name+' '+W(w).name+' 받기':'스킨 받기';};draw();
  o.addEventListener('click',e=>{const b=e.target.closest('[data-w],[data-s]');if(!b||b.disabled)return;clickSfx();if(b.dataset.w){w=b.dataset.w;sel=null;}else sel=b.dataset.s;draw();});
  $('nqTake').onclick=()=>{if(!sel||!tok().skin||ownsW(sel,w))return;tok().skin--;acc.equip=acc.equip||{};giveSkin(sel,w);acc.equip[w]=sel;save();coinSfx();closeBox();toast(SKIN(sel).name+' '+W(w).name+' 장착했어요');refreshLobby();};}

/* ---------- first login: say hello once, never force anything ---------- */
const ol0=onLoggedIn;onLoggedIn=function(){ol0.apply(this,arguments);setTimeout(()=>{if(!acc||inM())return;if(!acc.stats.m&&!acc.tutDone&&!acc.nqHi){acc.nqHi=1;save();hello();}else maybePop();},600);};
function hello(){const o=box('nqWel','<div class="nqWe"><img src="'+cardURL('claude',240,240)+'" alt=""><div><div class="nqEy">교관 CLAUDE</div><h2>어서 오세요, '+esc(acc.name)+'!</h2><p class="nqP">처음이라면 튜토리얼부터 추천해요. 이동, 사격, 스킬, 코어 설치까지 <b>3분</b>이면 다 배워요. 끝내면 <b>500 코인</b>과 카드 「첫 출격」을 드려요.</p><p class="nqP dim">이미 할 줄 알면 건너뛰어도 똑같은 보상을 받을 수 있어요. 홈 화면에서 언제든 다시 할 수 있고요.</p></div></div>'+
  '<div class="nqBt"><button class="go" data-nq="tut">튜토리얼 시작</button><button class="go ghost" data-nq="close">건너뛰기</button></div>');}

/* ================= 훈련소 ================= */
let TG=null,HX=null,BT=null;
// key caps, with the right Korean particle for whatever key or button it is: K('KeyB','로') -> B로, K('KeyN','로') -> N으로
const bat=w=>{const c=w.charCodeAt(w.length-1);if(c>=0xAC00&&c<=0xD7A3)return (c-0xAC00)%28;const l=w.slice(-1).toUpperCase();if(w.length===1)return 'MN'.includes(l)?1:'LR'.includes(l)?8:0;return /ctrl|enter/i.test(w)?8:0;};
const josa=(w,p)=>{if(!p)return '';const b=bat(w);return p==='로'?(b&&b!==8?'으로':'로'):p==='를'?(b?'을':'를'):p;};
const cap=(w,p,t)=>'<kbd'+(t?' class="t"':'')+'>'+esc(w)+'</kbd>'+josa(w,p);
const kc=(c,p)=>cap(keyName((S().keys||{})[c]||c),p),tb=(n,p)=>cap(n,p,1);
const KY={look:p=>touchUI?tb('화면 오른쪽 밀기',p):S().divot?tb('방향키',p):tb('마우스',p),move:p=>touchUI?tb('화면 왼쪽 조이스틱',p):kc('KeyW')+kc('KeyA')+kc('KeyS')+kc('KeyD',p),jump:p=>touchUI?tb('점프',p):kc('Space',p),crouch:p=>touchUI?tb('앉기',p):kc('KeyC',p),
  fire:p=>touchUI?tb('발사',p):S().divot?kc('KeyF',p):tb('왼쪽 클릭',p),aim:p=>touchUI?tb('조준',p):S().divot?kc('KeyZ',p):tb('오른쪽 클릭',p),reload:p=>touchUI?tb('장전',p):kc('KeyR',p),shop:p=>touchUI?tb('상점',p):kc('KeyB',p),plant:p=>touchUI?tb('설치',p):kc('KeyG',p),q:p=>touchUI?tb('Q',p):kc('KeyQ',p),e:p=>touchUI?tb('E',p):kc('KeyE',p),x:p=>touchUI?tb('X',p):kc('KeyX',p)};
const tx=(i,v)=>{const e=$(i);if(e&&e.textContent!==v)e.textContent=v;};
const walkTo=(T,p,r)=>{const d=Math.hypot(M.me.x-p[0],M.me.z-p[1]);if(T.d0==null)T.d0=Math.max(d,.1);return d<(r||1.5)?1:Math.max(0,Math.min(.95,1-d/T.d0));};
const cnt=(T,k,n)=>Math.min(1,((T.E[k]||0)-(T.B[k]||0))/n),sub=(k,n)=>T=>Math.min(n,(T.E[k]||0)-(T.B[k]||0))+'/'+n;
const dummy=(T,x,z,mv)=>{const e=newEnt({id:'t'+(T.did=(T.did||0)+1),kind:'dummy',team:'blue',name:'과녁',agent:'vega',x,z,bx:x,bz:z,moveAmp:mv||0,yaw:0,hp:150});M.ents.push(e);T.tg.push(e);return e;};
const clearDummies=T=>{T.tg.forEach(e=>{const i=M.ents.indexOf(e);if(i>=0)M.ents.splice(i,1);});T.tg.length=0;};
const line=T=>{clearDummies(T);dummy(T,-5,11);dummy(T,0,9.4);dummy(T,5,11);};
const STEPS=[
  {id:'look',room:0,t:()=>'반가워요, '+esc(acc.name)+'! 저는 교관 CLAUDE예요. '+KY.look('로')+' 주변을 둘러보세요.',begin(T){T.y0=M.me.yaw;T.acc=0;},tick(T){T.acc+=Math.abs(Math.atan2(Math.sin(M.me.yaw-T.y0),Math.cos(M.me.yaw-T.y0)));T.y0=M.me.yaw;return T.acc/2.4;}},
  {id:'move',room:0,t:()=>KY.move('로')+' 움직여요. 빛나는 곳까지 가 보세요.',wp:[0,36.4],tick:T=>walkTo(T,[0,36.4])},
  {id:'jump',room:0,t:()=>'앞이 막혔네요. '+KY.jump('로')+' 뛰어서 넘어가세요.',wp:[0,29.6],tick:T=>walkTo(T,[0,29.6])},
  {id:'walk',room:0,skipIf:()=>touchUI,t:()=>kc('ShiftLeft','를')+' 누른 채 걸으면 발소리가 거의 안 나요. 몰래 다가갈 때 쓰세요.',begin(T){T.acc=0;},tick(T,dt){if(M.me.walking&&M.me.aspd>1.2)T.acc+=dt;return T.acc/1.1;}},
  {id:'crouch',room:0,t:()=>KY.crouch('로')+' 앉으면 몸이 작아지고 총도 더 정확해져요. 잠깐 앉아 보세요.',begin(T){T.acc=0;},tick(T,dt){if(M.me.crouch)T.acc+=dt;return T.acc/.7;},end:T=>T.gates[0].open()},
  {id:'gun',room:1,t:()=>'돌격소총 LANCE예요. '+KY.fire('로')+' 과녁 3개를 쓰러뜨리세요. <b>멈춰 서서</b> 쏴야 잘 맞아요.',wp:[0,20.6],cp:[0,22.5],begin(T){line(T);T.armed=true;arm(T,'lance');},tick:T=>cnt(T,'kill',3),sub:sub('kill',3)},
  {id:'head',room:1,skipIf:()=>S().divot&&S().autoFire,t:()=>'이번엔 <b>머리</b>예요. LANCE로 머리를 맞히면 한 방이에요. 헤드샷으로 2번 쓰러뜨리세요.',tick:T=>cnt(T,'head',2),sub:sub('head',2)},
  {id:'reload',room:1,t:()=>'탄창이 거의 비었어요. '+KY.reload('로')+' 장전하세요. 안전할 때 미리 해 두는 게 좋아요.',begin(T){T.rl=0;const w=curWidOf(M.me),a=M.me.ammo[w];if(a)a.mag=Math.min(a.mag,3);},tick(T){const e=M.me,w=W(curWidOf(e)),a=e.ammo[w.id];if(e.reloadT>0){T.rl=1;return Math.max(.05,1-e.reloadT/w.reload)*.95;}return T.rl&&a&&a.mag>=w.mag*.8?1:0;}},
  {id:'ads',room:1,t:()=>KY.aim('를')+(S().aimMode==='toggle'?' 누르면':' 누르고 있으면')+' 정조준이에요. 조준한 채로 <b>움직이는 과녁</b>을 쓰러뜨리세요.',begin(T){clearDummies(T);dummy(T,0,10.5,4.2);dummy(T,-2,8.6,3);},tick:T=>cnt(T,'ads',1),end(T){T.gates[1].open();}},
  {id:'q',room:2,t:()=>'요원마다 스킬이 달라요. VEGA의 '+KY.q()+' <b>돌진</b>을 써 보세요. 파고들거나 도망칠 때 좋아요.',wp:[0,2.5],cp:[0,4],begin(T){clearDummies(T);},tick:T=>cnt(T,'Q',1)},
  {id:'e',room:2,t:()=>KY.e()+' <b>섬광탄</b>은 그쪽을 보던 적의 눈을 멀게 해요. 과녁 쪽으로 던지고, 터질 때 딴 데를 보세요!',begin(T){dummy(T,-4,-8.5);dummy(T,0,-9.5);dummy(T,4,-8.5);},tick:T=>cnt(T,'E',1)},
  {id:'x',room:2,t:()=>'궁극기는 처치나 코어 설치로 채워요. 지금은 꽉 채워 뒀어요. '+KY.x()+' <b>오버드라이브</b>를 켜고 과녁 3개를 쓸어버리세요!',begin(T){T.ult=true;M.me.ult=ULT_COST;T.x0=0;},tick(T){if(!cnt(T,'X',1))return 0;if(!T.x0){T.x0=1;T.B.kill=T.E.kill||0;}return .1+.9*cnt(T,'kill',3);},sub:T=>T.x0?sub('kill',3)(T):'',end(T){T.gates[2].open();}},
  {id:'buy',room:3,t:()=>'라운드는 장비를 사면서 시작해요. '+KY.shop('로')+' 상점을 열고 주무기를 고른 뒤 닫으세요. 여기선 공짜예요!',wp:[0,-15],cp:[0,-14],begin(T){clearDummies(T);},tick:T=>(cnt(T,'buy',1)?(shopOpen?.9:1):shopOpen?.4:0),end(T){T.prim=M.me.prim;}},
  {id:'plant',room:3,t:()=>'코어를 맡길게요. <b>A 지점</b> 안에서 '+KY.plant('를')+' 꾹 누르고 있으면 설치돼요.',wp:[0,-30],begin(T){T.pl0=acc.stats.plants||0;M.atk='red';M.phase='live';M.core={s:'carry',c:M.me.id,x:M.me.x,z:M.me.z,y:0,rem:CORE_TIME,defP:0};},
    tick(T){const C=M.core;if(C&&C.s==='plant')return 1;return inSite(M.me.x,M.me.z)?.3+.65*Math.min(1,M.me.planting/PLANT_TIME):walkTo(T,[0,-30],1)*.3;},skip(){if(M.core&&M.core.s==='carry')setPlant(M.me,0,-30);},end(T){acc.stats.plants=T.pl0;}},
  {id:'hold',room:3,cp:[0,-15],t:()=>'적이 코어를 노리고 와요! 엄폐물 뒤에서 <b>3명</b>을 막아 내세요.',begin(T){T.wave=0;T.wt=0;},
    tick(T,dt){T.wt-=dt;const up=T.bots.filter(b=>b.alive).length;if(T.wave<3&&(T.wt<=0||!up&&T.wave)){spawnBot(T,T.wave++);T.wt=9;}const b=T.bots.filter(b=>b.alive).sort((p,q)=>Math.hypot(p.x-M.me.x,p.z-M.me.z)-Math.hypot(q.x-M.me.x,q.z-M.me.z))[0];T.foe=b||null;const C=M.core;if(C&&C.s==='plant')C.rem=Math.max(12,C.rem-dt);return Math.min(1,(T.E.bot||0)/3);},sub:T=>Math.min(3,T.E.bot||0)+'/3',
    skip(T){T.bots.forEach(b=>{b.alive=false;b.deathT=99;});T.wave=3;},end(T){T.foe=null;}},
  {id:'boom',room:3,cp:[0,-14],t:()=>'완벽해요! 코어가 곧 터져요. <b>빛나는 곳까지 물러난 뒤 돌아보세요!</b>',wp:[0,-14.2],begin(T){T.bm=0;if(!M.core||M.core.s!=='plant')M.core={s:'plant',x:0,z:-30,y:0,rem:7,by:M.me.id,c:null,defP:0};M.core.rem=7;},
    tick(T,dt){const C=M.core;if(T.bm){T.bm+=dt;return T.bm>1.9?1:.98;}C.rem-=dt;if(C.rem<=0){explodeCore();T.bm=.01;}return Math.min(.95,(7-C.rem)/7);},skip(T){if(!T.bm){const C=M.core;explodeCore();T.bm=2;}},sub:()=>M.core&&M.core.s==='plant'?Math.max(0,Math.ceil(M.core.rem))+'초':''}];
const ROOMS=['이동','사격','스킬','실전'];
function arm(T,w){const e=M.me;e.prim=w;giveAmmo(e,w);e.slot='p';e.swapT=.35;refreshMyVM();}
function spawnBot(T,i){const sx=[-8.6,8.6,-8.6][i],ag=T.bag[i%T.bag.length];const e=newEnt({id:'tb'+(T.bid=(T.bid||0)+1),kind:'bot',team:'blue',name:'훈련 봇',agent:ag,slot5:i});M.ents.push(e);e.ai=newAI(e);e.alive=true;e.hp=70;e.armor=0;resetStatus(e);e.prim=null;e.sec='pike';e.ammo={};giveAmmo(e,'pike');e.slot='s';e.ch={Q:0,E:0,C:0};e.ult=0;placeAt(e,sx,-42.6);e.yaw=Math.PI;resetAI(e);e._tg={x:sx*.35,z:-29+i*1.2};T.bots.push(e);tone(330,.1,.08,'square');}
/* world pieces: energy gates, waypoint, signs, target arrows */
function hexTex(){if(HX)return HX;const c=document.createElement('canvas');c.width=256;c.height=222;const g=c.getContext('2d');g.strokeStyle='#fff';g.lineWidth=5;const r=42.7,h=r*Math.sqrt(3);for(let i=-1;i<5;i++)for(let j=-1;j<5;j++){const x=i*r*1.5+r,y=j*h+(i%2?h/2:0);g.beginPath();for(let k=0;k<6;k++){const a=k*Math.PI/3;g[k?'lineTo':'moveTo'](x+Math.cos(a)*r*.93,y+Math.sin(a)*r*.93);}g.closePath();g.globalAlpha=.9;g.stroke();g.globalAlpha=.08;g.fillStyle='#fff';g.fill();}HX=new THREE.CanvasTexture(c);HX.wrapS=HX.wrapT=THREE.RepeatWrapping;HX.repeat.set(3,2);HX._shared=true;return HX;}
function beamTex(){if(BT)return BT;const c=document.createElement('canvas');c.width=4;c.height=128;const g=c.getContext('2d'),l=g.createLinearGradient(0,0,0,128);l.addColorStop(0,'rgba(255,255,255,0)');l.addColorStop(1,'rgba(255,255,255,.9)');g.fillStyle=l;g.fillRect(0,0,4,128);BT=new THREE.CanvasTexture(c);BT._shared=true;return BT;}
const LC=h=>new THREE.Color(h).convertSRGBToLinear();
const glow=(c,o,x)=>new THREE.MeshBasicMaterial(Object.assign({color:LC(c),transparent:true,opacity:o,depthWrite:false,side:THREE.DoubleSide,fog:false,toneMapped:false},x||{})),flat=c=>new THREE.MeshBasicMaterial({color:LC(c),fog:false,toneMapped:false});
function sign(txt,sm,w,h,col){const c=document.createElement('canvas');c.width=768;c.height=Math.round(768*h/w);const g=c.getContext('2d'),H=c.height;g.fillStyle='rgba(9,14,21,.9)';g.fillRect(0,0,768,H);g.fillStyle=col||'#2ee6d6';g.fillRect(0,0,14,H);g.fillRect(0,H-8,768,8);g.textBaseline='middle';g.font='700 '+Math.round(H*.5)+'px "Chakra Petch","Noto Sans KR",sans-serif';g.fillStyle='#f4efe4';g.fillText(txt,48,H*.47);if(sm){g.font='600 '+Math.round(H*.2)+'px "Chakra Petch","Noto Sans KR",sans-serif';g.fillStyle='#9fb4c4';g.textAlign='right';g.fillText(sm,738,H*.5);}
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,transparent:true,fog:false,toneMapped:false}));}
function gate(z){const b={x0:-3.4,x1:3.4,z0:z-.12,z1:z+.12,y0:0,y1:4.6,cx:0,cz:z,w:6.8,d:.24,h:4.6,mat:'TUT',static:false,tut:1};BOXES.push(b);const g=new THREE.Group(),sh=glow(0x1fd8ff,.5,{map:hexTex()});
  const p=new THREE.Mesh(new THREE.PlaneGeometry(6.8,4.5),sh);p.position.y=2.25;g.add(p);const ed=flat(0xff4a3a);for(const x of[-3.36,3.36]){const m=new THREE.Mesh(new THREE.BoxGeometry(.09,4.6,1.08),ed);m.position.set(x,2.3,0);g.add(m);}const l=new THREE.Mesh(new THREE.BoxGeometry(6.8,.12,1.08),ed);l.position.y=4.58;g.add(l);g.position.z=z;TG.add(g);
  return {b,t:-1,open(){if(this.t>=0)return;this.t=0;const i=BOXES.indexOf(b);if(i>=0)BOXES.splice(i,1);ed.color.copy(LC(0x3fe08a));tone(220,.5,.1,'sawtooth',660);setTimeout(()=>tone(988,.2,.08,'triangle'),260);},tick(dt){if(this.t<0){p.material.opacity=.62+.16*Math.sin(performance.now()/420);return;}this.t+=dt;const k=Math.min(1,this.t/.55);p.scale.y=Math.max(.001,1-k*k);p.position.y=2.25+2.25*k*k;p.material.opacity=.7*(1-k)+.3*Math.sin(k*3.14);p.visible=k<1;}};}
function buildWorld(T){tutClean();TG=new THREE.Group();scene.add(TG);T.gates=[gate(26),gate(6),gate(-12)];
  // each doorway names the room behind it
  [[26,'2  사격','SHOOT'],[6,'3  스킬','SKILL'],[-12,'4  실전','MISSION']].forEach(([z,n,k],i)=>{const s=sign(n,k,6.4,1.25,i===2?'#ffb547':null);s.position.set(0,5.45,z+.53);TG.add(s);});
  const s0=sign('신규 요원 훈련소','RIFTLINE ACADEMY',12,1.8,'#ffb547');s0.position.set(0,7.2,26.55);TG.add(s0);
  const w=T.way=new THREE.Group(),A=0xffb547;const r1=new THREE.Mesh(new THREE.RingGeometry(.92,1.12,56),glow(A,.95));r1.rotation.x=-Math.PI/2;r1.position.y=.03;w.add(r1);const r2_=new THREE.Mesh(new THREE.RingGeometry(.98,1.04,56),glow(A,.6));r2_.rotation.x=-Math.PI/2;r2_.position.y=.035;w.add(r2_);
  const bm=new THREE.Mesh(new THREE.CylinderGeometry(1,1,2.6,40,1,true),glow(A,.4,{map:beamTex()}));bm.position.y=1.3;w.add(bm);const ar=new THREE.Mesh(new THREE.ConeGeometry(.24,.42,4),flat(A));ar.rotation.x=Math.PI;w.add(ar);w.userData={r2:r2_,ar,bm};w.visible=false;TG.add(w);
  T.arrows=[0,1,2,3].map(()=>{const a=new THREE.Mesh(new THREE.ConeGeometry(.16,.3,4),flat(0xff3d6e));a.rotation.x=Math.PI;a.visible=false;TG.add(a);return a;});}
function tutClean(){if(TG){try{TG.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){if(o.material.map&&!o.material.map._shared)o.material.map.dispose();o.material.dispose();}});scene.remove(TG);}catch(e){}TG=null;}document.body.classList.remove('tut');['tutP','tutWp','tutEnd'].forEach(i=>{const x=$(i);if(x)x.remove();});}

/* match plumbing */
const newT=()=>({i:-1,t:0,wait:0,E:{},B:{},hold:0,gates:[],tg:[],bots:[],cp:[0,42],armed:false,prim:'lance',ult:false,bag:['titan','raven','echo'],t0:performance.now(),deaths:0});
const cm0=createMatch;createMatch=function(o){tutClean();const r=cm0.apply(this,arguments);if(M&&M.mode.tut){M.tut=newT();M.diff='easy';M.me.agent=M.myAgent='vega';M.ents=M.ents.filter(e=>e===M.me);rangeSpawnMe();}return r;};
const rs0=rangeSpawnMe;rangeSpawnMe=function(){rs0.apply(this,arguments);if(!inM()||!M.mode.tut||!M.tut)return;const T=M.tut,e=M.me;placeAt(e,T.cp[0],T.cp[1]);e.yaw=0;e.pitch=0;e.armor=50;e.spawnProtT=M.now+1.2;if(T.armed){e.prim=T.prim;giveAmmo(e,e.prim);e.slot='p';}else{e.prim=null;e.slot='s';}e.ult=T.ult?ULT_COST:0;refreshMyVM();};
const eg0=enterGameView;enterGameView=function(){closeBox(true);const r=eg0.apply(this,arguments);if(inM()&&M.mode.tut)beginTut();return r;};
const tl0=toLobby;toLobby=function(){tutClean();return tl0.apply(this,arguments);};
const um0=updateMatch;updateMatch=function(dt){um0.apply(this,arguments);if(inM()&&M.tut)tutTick(dt);};
function startTut(){if(NET.party){toast('파티에서는 튜토리얼을 할 수 없어요');return;}initAudio();closeBox(true);lastSolo={mode:'tut',map:'academy',diff:'easy'};createMatch(lastSolo);enterGameView();}
function beginTut(){const T=M.tut;$('rangePanel').hidden=true;buildWorld(T);document.body.classList.add('tut');$('banner').classList.remove('on');needAssets(agentKeys(T.bag).concat(gunKeys(['lance','pike'])));
  const p=el('div');p.id='tutP';p.innerHTML='<img src="'+cardURL('claude',96,96)+'" alt=""><div class="tpB"><div class="tpH"><b>교관 CLAUDE</b><span id="tpR"></span><span class="tpD" id="tpD">'+STEPS.map(()=>'<i></i>').join('')+'</span></div><div class="tpM" id="tpM"></div><div class="tpG"><span class="nqBar"><i id="tpF"></i></span><em id="tpS"></em><button id="tpK">'+(touchUI?'넘기기':'<kbd>M</kbd> 길게 눌러 넘기기')+'</button></div></div>';document.body.appendChild(p);
  $('tpK').onclick=()=>{if(M&&M.tut)M.tut.skipNow=true;};const w=el('div');w.id='tutWp';w.innerHTML='<i></i><span></span>';w.hidden=true;document.body.appendChild(w);
  next(T);}
function next(T){for(;;){T.i++;const s=STEPS[T.i];if(!s){graduate(T);return;}if(s.skipIf&&s.skipIf())continue;break;}
  const s=STEPS[T.i];T.t=0;T.d0=null;T.B=Object.assign({},T.E);T.wait=0;if(s.id!=='head')try{KS.kills=0;}catch(e){}if(s.cp)T.cp=s.cp;if(T.sk){T.sk=0;const e=M.me,c=T.cp;if(e.alive&&e.z>c[1]+4){placeAt(e,c[0],c[1]);e.yaw=e.pitch=0;}}if(s.begin)s.begin(T);
  const p=$('tutP');if(!p)return;p.classList.remove('ok');p.classList.remove('in');void p.offsetWidth;p.classList.add('in');$('tpM').innerHTML=s.t();$('tpR').textContent=ROOMS[s.room];[...$('tpD').children].forEach((d,i)=>{d.className=i<T.i?'d':i===T.i?'n':'';});$('tpF').style.width='0';$('tpS').textContent=s.sub?s.sub(T):'';
  [660,880].forEach((f,i)=>setTimeout(()=>tone(f,.05,.035,'sine'),i*70));}
function tutTick(dt){const T=M.tut,s=STEPS[T.i],me=M.me;if(!T||T.end||!TG)return;T.t+=dt;
  const w=W(curWidOf(me)),a=me.ammo[w.id];if(a&&w.mag&&a.res<w.mag*2)a.res=w.mag*3;                 // never run dry
  if(M.phase==='planted'&&s&&s.id!=='hold'&&s.id!=='boom'&&M.core)M.core.rem=Math.max(20,M.core.rem-dt);
  if(T.wait>0){T.wait-=dt;if(T.wait<=0){next(T);if(T.end)return;}}
  else if(s){let k=0;try{k=s.tick(T,dt)||0;}catch(e){console.warn('tut',s.id,e);k=0;}
    T.hold=keys.KeyM&&!shopOpen?T.hold+dt:0;if(T.hold>.7||T.skipNow){T.hold=0;T.skipNow=false;keys.KeyM=false;T.skipped=(T.skipped||0)+1;T.sk=1;try{s.skip&&s.skip(T);}catch(e){}k=1;}
    const f=$('tpF');if(f)f.style.width=Math.round(Math.max(Math.min(1,k),T.hold/.7)*100)+'%';if(s.sub)tx('tpS',s.sub(T));
    if(k>=1){try{s.end&&s.end(T);}catch(e){console.warn('tut end',e);}T.wait=.8;const p=$('tutP');if(p){p.classList.add('ok');$('tpF').style.width='100%';}[784,988,1319].forEach((q,i)=>setTimeout(()=>tone(q,.12,.07,'triangle'),i*70));}}
  /* visuals */
  const now=performance.now()/1000;hexTex().offset.y=(now*.05)%1;T.gates.forEach(g=>g.tick(dt));
  const cur=STEPS[T.i],wp=T.wait>0?null:cur&&cur.wp,W_=T.way;W_.visible=!!wp;if(wp){W_.position.set(wp[0],0,wp[1]);const u=W_.userData,q=(now*.7)%1;u.r2.scale.setScalar(1+q*.9);const dw=Math.hypot(wp[0]-me.x,wp[1]-me.z),nr=clamp((dw-1.6)/5.5,0,1);u.r2.material.opacity=.7*(1-q);u.ar.visible=dw>3.4;u.ar.position.y=2.75+.16*Math.sin(now*4);u.ar.rotation.y=now*1.6;u.bm.material.opacity=.05+nr*(.33+.08*Math.sin(now*3));}
  const tg=T.wait>0?[]:T.tg.filter(e=>e.alive);T.arrows.forEach((m,i)=>{const e=tg[i];m.visible=!!e&&cur&&/gun|head|ads|^e$|^x$/.test(cur.id);if(m.visible){m.position.set(e.x,2.28+.08*Math.sin(now*5+i),e.z);m.rotation.y=now*2;}});
  way(wp?[wp[0],1.1,wp[1]]:T.foe?[T.foe.x,1.5,T.foe.z]:null,!!T.foe&&!wp);
  if(!me.alive&&!T.dead){T.dead=1;T.deaths++;}else if(me.alive)T.dead=0;}
// on-screen pointer: a diamond on the goal, or an arrow at the edge of the screen when it is behind you
const _p=new THREE.Vector3();function way(p,foe){const e=$('tutWp');if(!e)return;if(!p||shopOpen||M.paused){e.hidden=true;return;}const d=Math.hypot(p[0]-M.me.x,p[2]-M.me.z);_p.set(p[0],p[1],p[2]).applyMatrix4(camera.matrixWorldInverse);const beh=_p.z>-.1;_p.set(p[0],p[1],p[2]).project(camera);let x=_p.x,y=_p.y;if(beh){x=-x;y=-1;}
  const mx_=1-70/innerWidth,my_=1-2*(innerHeight<480?96:140)/innerHeight,off=beh||Math.abs(x)>mx_||Math.abs(y)>my_;if(off){const k=Math.max(Math.abs(x)/mx_,Math.abs(y)/my_,1e-3);x/=k;y/=k;}
  if(d<(off?1.9:2.4)){e.hidden=true;return;}e.hidden=false;e.className=(foe?'foe ':'')+(off?'off':'');e.style.transform='translate('+((x*.5+.5)*innerWidth).toFixed(1)+'px,'+((-y*.5+.5)*innerHeight).toFixed(1)+'px)';e.firstChild.style.transform=off?'rotate('+(Math.atan2(x*innerWidth,y*innerHeight)*57.3).toFixed(0)+'deg)':'';e.lastChild.textContent=(foe?'적 ':'')+Math.round(d)+'m';}
function graduate(T){T.end=true;const first=!acc.tutDone,q=nq(),was=q.s===0;acc.tutDone=1;if(was){bump('start');q.pop.pop();}if(acc.mode==='tut')acc.mode='swift';save();
  const sec=Math.round((performance.now()-T.t0)/1000);if(window.SKINFX&&VFX.ready){const f=M.me;for(let i=0;i<4;i++)setTimeout(()=>{if(inM())SKINFX.confetti([f.x+rand(-3,3),1.2,f.z-5+rand(-1,1)],60,{sp:9,out:.8});},i*260);}
  [523,659,784,1047,1319].forEach((f,i)=>setTimeout(()=>tone(f,.35,.1,'triangle'),i*110));M.paused=true;inp.mouse=inp.touchFire=false;for(const k in keys)keys[k]=false;try{document.exitPointerLock();}catch(e){}$('tutP').hidden=true;$('tutWp').hidden=true;$('hud').hidden=true;$('touch').hidden=true;
  const o=el('div','nqOv on');o.id='tutEnd';o.innerHTML='<div class="nqIn"><div class="nqEy">훈련소 수료</div><h2>훌륭해요, '+esc(acc.name)+' 요원!</h2><p class="nqP">걸린 시간 '+Math.floor(sec/60)+'분 '+(sec%60)+'초. 이제 실전에서 써먹을 차례예요.</p>'+
    (was?'<div class="nqIts">'+NQ[0].r.map(itemHTML).join('')+'</div>':'')+'<div class="nqBt"><button class="go" id="teGo">봇전 시작</button><button class="go ghost" id="teLb">로비로</button></div><p class="nqP dim">봇전은 신속 모드(5승) · 쉬움으로 시작해요. '+(was&&NQ[1]?'다음 퀘스트: 「'+NQ[1].n+'」 '+NQ[1].g.map(g=>g.t+' '+g.max+'번').join(', '):'')+'</p></div>';document.body.appendChild(o);
  $('teGo').onclick=()=>{clickSfx();acc.mode='swift';acc.diff='easy';save();lastSolo={mode:'swift',map:'dune',diff:'easy'};createMatch(lastSolo);enterGameView();};$('teLb').onclick=()=>{clickSfx();toLobby();};}
/* ---------- styles ---------- */
document.head.appendChild(el('style','',`
.nqOv{position:fixed;inset:0;z-index:30;display:flex;background:rgba(6,10,15,.955);opacity:0;transition:opacity .18s;overflow:auto;padding:18px;box-sizing:border-box;-webkit-overflow-scrolling:touch}
.nqOv.on{opacity:1}
#nqPop,#tutEnd{background:radial-gradient(ellipse at 50% 42%,rgba(120,78,22,.55),rgba(6,10,15,0) 56%),rgba(6,10,15,.95)}
.nqIn{margin:auto;width:min(1120px,100%);display:flex;flex-direction:column;gap:16px;align-items:center;text-align:center}
.nqEy{font-family:var(--mono);font-size:12px;letter-spacing:.24em;color:var(--amber)}
.nqIn h2{font-size:clamp(24px,4.2vw,40px);letter-spacing:.04em;word-break:keep-all}.nqTop .closeb{flex:none;white-space:nowrap}#nqAg .nqBt,#nqSk .nqBt{position:sticky;bottom:-18px;padding:12px 0 18px;width:100%;background:linear-gradient(transparent,rgba(6,10,15,.96) 34%)}
.nqP{margin:0;font-size:15px;line-height:1.6;color:#c9d2d8;max-width:56ch;word-break:keep-all;text-wrap:pretty}.nqP.dim{color:var(--mute);font-size:13px}.nqP b{color:var(--amber)}
.nqBt{display:flex;gap:10px;flex-wrap:wrap;justify-content:center;align-items:center}.nqBt .go{align-self:center}
.nqTop{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;width:100%;text-align:left}.nqTop h2{margin-top:4px}
.nqIts{display:flex;gap:14px;flex-wrap:wrap;justify-content:center}
.nqIt{width:190px;box-sizing:border-box;background:var(--ink2);border:1px solid var(--line);border-top:3px solid var(--amber);padding:14px 10px;display:flex;flex-direction:column;align-items:center;gap:4px;animation:nqUp .5s cubic-bezier(.2,1.4,.4,1) both;animation-delay:calc(var(--i)*.14s + .08s)}
.nqIt b{font-size:16px}.nqIt small{color:var(--mute);font-size:12px}
@keyframes nqUp{from{transform:translateY(24px) scale(.9);opacity:0}}
.nqIc{width:112px;height:104px;display:flex;align-items:center;justify-content:center}.nqIc svg{width:66px;height:66px;fill:var(--amber)}.nqIc.k-agent svg{fill:var(--ally)}.nqIc.k-skin svg{width:84px;height:84px;fill:#d1548e}.nqIc img{max-width:100%;max-height:100%;object-fit:contain}.nqIc.k-ws img{width:150px;max-width:none}
.nqCoin{width:40px;height:40px;background:var(--amber);transform:rotate(45deg);box-shadow:0 0 34px rgba(255,181,71,.55);display:block}
.rcI.nqBig{transform:scale(3.4)}
@media (min-width:701px){#homeCard img{max-height:max(84px,calc(100vh - 512px));object-fit:cover}#homeCard{grid-column:1;grid-row:1}#clSlot{grid-column:2;grid-row:1}#homeBottom{grid-row:2}}#homeBottom .playRow{position:sticky;bottom:0;background:linear-gradient(90deg,rgba(13,19,26,.97),rgba(13,19,26,.86));margin:0 -12px -12px;padding:10px 12px;z-index:2}
#nqSlot{grid-column:2;grid-row:1;justify-self:end;align-self:start;width:min(264px,100%);z-index:1}#nqSlot.left{justify-self:start;width:min(236px,calc(100% - 210px))}#nqSlot.left .nqR{display:none}#nqSlot.left .nqC{gap:5px;padding:8px 10px}#nqSlot.left .nqN{font-size:15px}#nqSlot.left .sb{padding:5px 9px;font-size:12px}#nqSlot:empty{display:none}
.nqC{background:var(--panel);border:1px solid var(--line);border-left:3px solid var(--amber);padding:11px 12px;display:flex;flex-direction:column;gap:7px}
.nqH{display:flex;justify-content:space-between;align-items:center;font-size:12px;letter-spacing:.1em;color:var(--mute)}.nqH b{color:var(--amber)}
.nqDots{display:flex;gap:4px}.nqDots i{width:16px;height:4px;background:rgba(255,255,255,.16)}.nqDots i.d{background:var(--good)}.nqDots i.n{background:var(--amber)}
.nqN{font-size:19px;font-weight:700;letter-spacing:.03em}
.nqG{display:grid;grid-template-columns:1fr auto;gap:3px 8px;font-size:13px;text-align:left}.nqG em{font-style:normal;font-family:var(--mono);color:var(--mute)}.nqG.ok{color:var(--good)}.nqG.ok em{color:var(--good)}
.nqBar{grid-column:1/-1;height:4px;background:rgba(255,255,255,.13);display:block;overflow:hidden}.nqBar i{display:block;height:100%;background:var(--amber);transition:width .25s}.nqG.ok .nqBar i{background:var(--good)}
.nqR{display:flex;flex-wrap:wrap;gap:4px 6px;align-items:center;font-size:12px}.nqR small{color:var(--mute)}.nqR span{border:1px solid rgba(255,181,71,.45);color:var(--amber);padding:2px 7px}
.nqB{display:flex;gap:6px;flex-wrap:wrap}
.nqRow{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px;width:100%}
.nqSt{background:var(--ink2);border:1px solid var(--line);padding:12px;display:flex;flex-direction:column;gap:9px;text-align:left;min-width:0}.nqSt p{margin:0;font-size:12.5px;line-height:1.5;color:var(--mute);word-break:keep-all;flex:1}
.nqSt.now{border-color:var(--amber);box-shadow:inset 0 3px 0 var(--amber)}.nqSt.lock{opacity:.62}.nqSt.done{border-color:rgba(126,224,161,.5)}
.nqSn{display:flex;align-items:center;gap:7px;flex-wrap:wrap}.nqSn span{font-family:var(--mono);width:22px;height:22px;display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,.1);font-size:12px}.nqSn b{font-size:16px}.nqSn em{font-style:normal;font-size:11px;color:var(--mute);margin-left:auto}.now .nqSn em{color:var(--amber)}.done .nqSn em{color:var(--good)}
.nqRw{display:flex;gap:6px;border-top:1px solid var(--line);padding-top:9px}.nqMi{flex:1;display:flex;flex-direction:column;align-items:center;gap:2px;font-size:11.5px;text-align:center;min-width:0}.nqMi .nqIc{width:56px;height:52px}.nqMi .nqIc svg{width:36px;height:36px}.nqMi .nqIc.k-skin svg{width:44px;height:44px}.nqMi .nqCoin{width:20px;height:20px}.nqMi .rcI.nqBig{transform:scale(2)}
.nqWe{display:flex;gap:22px;align-items:center;text-align:left;max-width:760px}.nqWe img{width:150px;height:150px;border-radius:50%;object-fit:cover;border:3px solid #d97757;flex:none}.nqWe>div{display:flex;flex-direction:column;gap:9px}
.nqAgs{display:grid;grid-template-columns:repeat(auto-fill,minmax(116px,1fr));gap:8px;width:100%}.nqInfo{font-size:13px;line-height:1.65;color:#c9d2d8;text-align:left;width:100%;min-height:84px;background:var(--ink2);border:1px solid var(--line);padding:10px 12px;box-sizing:border-box}
.nqOv kbd,#tutP kbd{font-family:var(--mono);font-size:.86em;background:#f0e9db;color:#10161d;padding:1px 7px;border-radius:3px;box-shadow:0 2px 0 #9b9384;margin:0 1px;white-space:nowrap}
.nqWs{display:flex;gap:6px;flex-wrap:wrap;justify-content:center}.nqWs button{background:var(--ink2);border:1px solid var(--line);padding:6px 11px;cursor:pointer;font-size:14px}.nqWs button small{display:block;font-size:10px;color:var(--mute)}.nqWs button.on{border-color:var(--amber);color:var(--amber)}
.nqSks{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px;width:100%}.nqSks button{background:var(--ink2);border:1px solid var(--line);border-bottom:3px solid var(--tc);padding:8px;cursor:pointer;display:flex;flex-direction:column;align-items:flex-start;gap:3px;min-width:0}.nqSks button img{width:100%;aspect-ratio:2/1;object-fit:contain}.nqSks button.on{outline:2px solid var(--amber)}.nqSks button:disabled{opacity:.4;cursor:default}
.nqEnd{margin-top:8px;color:var(--amber);font-size:14px}.nqEnd div{color:var(--mute);font-size:12.5px}
#nqHud{position:fixed;left:calc(8px + env(safe-area-inset-left,0px));top:calc(188px + env(safe-area-inset-top,0px));z-index:5;pointer-events:none;background:var(--panel);border-left:3px solid var(--amber);padding:5px 11px;font-size:13px;opacity:0;transform:translateX(-10px);transition:.2s;max-width:min(360px,70vw)}#nqHud.on{opacity:1;transform:none}#nqHud b{color:var(--amber)}#nqHud.big{border-left-color:var(--good);font-size:15px}#nqHud.big b{color:var(--good)}
body.tut #top .topRow{display:none}
#tutP{position:fixed;z-index:11;left:50%;top:calc(10px + env(safe-area-inset-top,0px));transform:translateX(-50%);width:min(600px,calc(100vw - 420px));display:flex;gap:13px;align-items:center;background:rgba(10,15,22,.9);border:1px solid var(--line);border-left:3px solid var(--amber);padding:10px 14px;box-sizing:border-box;pointer-events:none}
#tutP>img{width:54px;height:54px;border-radius:50%;object-fit:cover;border:2px solid #d97757;flex:none}.tpB{flex:1;min-width:0}
.tpH{display:flex;align-items:center;gap:9px;font-size:11px;letter-spacing:.1em;color:var(--mute)}.tpH b{color:#ffb08a}.tpD{margin-left:auto;display:flex;gap:2px}.tpD i{width:9px;height:4px;background:rgba(255,255,255,.17)}.tpD i.d{background:var(--good)}.tpD i.n{background:var(--amber)}
.tpM{font-size:16px;line-height:1.55;margin:4px 0 6px;word-break:keep-all;text-wrap:pretty}.tpM b{color:var(--amber)}
.tpG{display:flex;align-items:center;gap:10px;font-size:12px}.tpG .nqBar{flex:1;height:5px}.tpG em{font-style:normal;font-family:var(--mono);color:var(--amber);min-width:26px;text-align:right}.tpG button{background:transparent;border:0;color:var(--mute);font-size:11px;padding:4px 2px;pointer-events:auto;cursor:pointer}
#tutP.in .tpM{animation:tpIn .28s ease-out}@keyframes tpIn{from{opacity:0;transform:translateX(14px)}}#tutP.ok{border-left-color:var(--good)}#tutP.ok .nqBar i{background:var(--good)}
#tutWp{position:fixed;left:0;top:0;z-index:4;pointer-events:none;width:0;height:0}#tutWp i{position:absolute;left:-9px;top:-9px;width:18px;height:18px;background:var(--amber);clip-path:polygon(50% 0,100% 50%,50% 100%,0 50%);filter:drop-shadow(0 1px 3px #000)}#tutWp.off i{clip-path:polygon(50% 0,100% 100%,50% 72%,0 100%);width:24px;height:24px;left:-12px;top:-12px}#tutWp span{position:absolute;top:14px;left:-40px;width:80px;text-align:center;font-family:var(--mono);font-size:12px;text-shadow:0 1px 3px #000,0 0 2px #000}#tutWp.foe i{background:var(--foe)}
@media (max-width:900px){.nqRow{display:flex;overflow-x:auto;padding-bottom:6px}.nqSt{flex:0 0 218px}#tutP{width:min(520px,calc(100vw - 330px))}}
@media (max-height:520px){#nqAll .nqBt{position:sticky;bottom:-18px;padding:10px 0 18px;width:100%;background:linear-gradient(transparent,rgba(6,10,15,.96) 34%)}.nqIn{gap:10px}.nqIt{width:158px;padding:8px}.nqIt .nqIc{height:70px}.nqWe img{width:96px;height:96px}#tutP{padding:6px 10px;gap:9px}#tutP>img{width:36px;height:36px}.tpM{font-size:13.5px;margin:2px 0 3px}.nqN{font-size:16px}.nqC{gap:5px;padding:8px 10px}#nqSlot{width:min(268px,100%)}#nqSlot.left{width:min(236px,calc(100% - 210px))}#clCard img,#clCard .pc-t{display:none}#clCard .pc-b{gap:2px;padding-top:6px;padding-bottom:6px}#clCard .say{min-height:0;margin:1px 0;padding:4px 7px}.nqBt .go{font-size:15px;padding:10px 24px}}
body.touch #nqHud{left:50%;top:auto;bottom:calc(10px + env(safe-area-inset-bottom,0px));translate:-50% 0;font-size:12.5px;padding:6px 12px}
@media (max-width:700px){#nqSlot,#nqSlot.left{grid-column:1;grid-row:auto;justify-self:stretch;width:auto}.nqWe{flex-direction:column;text-align:center}.nqWe .nqEy{text-align:center}#tutP{left:8px;right:8px;top:calc(150px + env(safe-area-inset-top,0px));width:auto;transform:none}}
@media (prefers-reduced-motion:reduce){.nqIt,#tutP.in .tpM{animation:none}}
`));
window.ONB={closeBox,NQ,bump,startTut,openNq,pickAgent,pickSkin,hello,STEPS,maybePop};
})();
