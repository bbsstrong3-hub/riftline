'use strict';
/* ================= SHOP: per-weapon skins, daily store (5 offers), discounted sets carousel, 리프트 결정 upgrades =================
   Ownership is per weapon: acc.ws[skinId][weaponId] = level (1..4).
   acc.skins stays as "owns this skin on at least one weapon" so older code keeps working.
   Anything still granted the old way (sets, codes, admin) is converted once by ensureWS() into its weapons. */

const SHOP_W=['pike','dart','hammer','sting','wasp','breaker','rake','saber','sparrow','kestrel','lance','wraith','viper','longbow','coil','knife'];
const SKIN_COVER={sf:['saber','breaker','hammer'],celestial:['lance','wasp','hammer'],hunter:['viper','hammer','wraith','knife'],champions:['lance','knife'],
  halloween:['pike','hammer','lance','longbow','knife'],holiday:['lance','longbow','knife'],chiikawa:['lance','pike','knife'],jacko:['hammer','breaker']};
function skinCover(id){const s=SKIN(id);if(s.only)return [s.only];if(SKIN_COVER[id])return SKIN_COVER[id];return WEAPONS.map(w=>w.id);}

// tiers: colour + base price per weapon (melee costs double)
const TIERS=[null,{n:'일반',c:'#5a9fe2',p:600},{n:'고급',c:'#2fc28a',p:900},{n:'희귀',c:'#d1548e',p:1300},{n:'영웅',c:'#f5955b',p:1800},{n:'전설',c:'#fad663',p:2400},{n:'울트라',c:'#ff4757',p:3000}];   // 울트라: the very top, only the 정찰자 set
function skinTier(id){if(id==='hunter')return 6;if(['voidfire','demon','celestial','champions','chiikawa'].includes(id))return 5;if(['sf','halloween','holiday','jacko','admin'].includes(id))return 4;
  const p=SKIN(id).price||0;return p<=800?1:p<=1300?2:p<=1800?3:p<=2600?4:5;}
function wsPrice(id,wid){return TIERS[skinTier(id)].p*(W(wid).melee?2:1);}
const RC_UP=10;                       // 리프트 결정 per upgrade step
const RC_PACKS=[{n:10,p:1500},{n:30,p:4000},{n:60,p:7500}];
const rcIcon='<i class="rcI"></i>';

function ensureWS(a){a=a||(typeof acc!=='undefined'?acc:null);if(!a)return;a.ws=a.ws||{};a.wsMig=a.wsMig||{};if(a.rc==null)a.rc=0;a.skins=a.skins||['default'];a.skinLv=a.skinLv||{};
  for(const id of a.skins){if(id==='default'||a.wsMig[id])continue;const s=SKINS.find(x=>x.id===id);if(!s)continue;
    const lv=s.full?4:Math.max(1,a.skinLv[id]||1);a.ws[id]=a.ws[id]||{};for(const w of skinCover(id))a.ws[id][w]=Math.max(a.ws[id][w]||0,lv);a.wsMig[id]=1;}
  for(const id in a.ws)if(Object.keys(a.ws[id]).length&&!a.skins.includes(id))a.skins.push(id);}
function ownsW(id,wid){if(!id||id==='default')return true;if(typeof acc==='undefined'||!acc)return true;ensureWS();return !!(acc.ws[id]&&acc.ws[id][wid]>0);}

// per-weapon level (no weapon given: the best level on any weapon, for older callers)
function skinLv(id,wid){if(!id||id==='default')return 1;if(typeof M!=='undefined'&&M&&M.demo&&id===M.demo.sid)return M.demo.lv;if(typeof acc==='undefined'||!acc)return 4;ensureWS();const m=acc.ws[id];if(!m)return 0;
  if(wid)return m[wid]||0;let b=0;for(const k in m)b=Math.max(b,m[k]);return b;}
function skinFor(wid){if(typeof M!=='undefined'&&M&&M.demo)return wid===M.demo.wid?M.demo.sid:'default';const s=typeof acc!=='undefined'&&acc&&acc.equip&&acc.equip[wid];if(!s||s==='default')return 'default';return ownsW(s,wid)?s:'default';}

/* ---------- daily store ---------- */
const dayKey=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();};
function shopRng(seed){let h=2166136261>>>0;for(let i=0;i<seed.length;i++)h=Math.imul(h^seed.charCodeAt(i),16777619);
  return ()=>{h=Math.imul(h^(h>>>15),2246822507);h=Math.imul(h^(h>>>13),3266489909);h^=h>>>16;return (h>>>0)/4294967296;};}
const RR_PRICE=500,RR_MAX=2;           // 리롤권: price, uses per day
function dailyOffers(reroll){ensureWS();const key=dayKey()+'|'+(acc.name||'')+'#'+(acc.tag||'');
  const ok=o=>Array.isArray(o)&&o.length===5&&o.every(x=>typeof x==='string');
  const cur=acc.daily&&acc.daily.k===key&&ok(acc.daily.o);
  if(!cur||reroll){const used=cur?(acc.daily.rr||0)+1:0,prev=cur?(acc.daily.seen||acc.daily.o):[];
    const all=[];for(const s of SKINS){if(s.id==='default'||s.admin||s.bundle||s.limited||s.jackOnly)continue;for(const w of (s.only?[s.only]:SHOP_W))all.push([s.id,w]);}
    const r=shopRng(key+(used?'|r'+used:'')),out=[],uS=new Set(),uW=new Set();
    // unowned skins first; someone who owns (almost) everything still gets five slots, shown as owned
    for(const [pool,strict] of [[all.filter(p=>!ownsW(p[0],p[1])&&!prev.includes(p[0]+'|'+p[1])),true],[all.filter(p=>!ownsW(p[0],p[1])),false],[all.filter(p=>!prev.includes(p[0]+'|'+p[1])),true],[all,false]]){
      const q=pool.slice();while(out.length<5&&q.length){const p=q.splice(Math.floor(r()*q.length),1)[0];
        if(out.includes(p[0]+'|'+p[1])||(strict&&(uS.has(p[0])||uW.has(p[1]))))continue;uS.add(p[0]);uW.add(p[1]);out.push(p[0]+'|'+p[1]);}}
    acc.daily={k:key,o:out,rr:used,seen:prev.concat(out)};save();}
  return acc.daily.o.map(x=>x.split('|'));}
const rrLeft=()=>{dailyOffers();return RR_MAX-(acc.daily.rr||0);};
function buyReroll(){if(acc.coins<RR_PRICE){toast('코인이 부족해요');return;}acc.coins-=RR_PRICE;acc.rrT=(acc.rrT||0)+1;save();initAudio();coinSfx();toast('리롤권 +1');refreshLobby();}
function useReroll(){if(rrLeft()<=0){toast('오늘은 리롤권을 다 썼어요 · 내일 다시 쓸 수 있어요');return;}if(!(acc.rrT>0))return;acc.rrT--;dailyOffers(true);save();initAudio();coinSfx();toast('오늘의 상점이 새로 바뀌었어요 · 오늘 '+rrLeft()+'번 남음');refreshLobby();}
function rerollHTML(){const l=rrLeft(),n=acc.rrT||0;return '<div class="rrBar"><span class="rrI">🎟️</span><div><b>일일 상점 리롤권</b><small>5칸을 전부 새 스킨으로 바꿔요 · 하루 최대 '+RR_MAX+'번 · 오늘 '+l+'번 남음</small></div><span class="rrN">보유 '+n+'장</span>'+
  '<button class="sb ghost" data-rrbuy="1"'+(acc.coins<RR_PRICE?' disabled':'')+'>'+RR_PRICE+' 코인에 사기</button><button class="sb" data-rruse="1"'+(n<1||l<1?' disabled':'')+'>'+(l<1?'내일 다시':'리롤하기')+'</button></div>';}
function untilReset(){const n=new Date(),m=new Date(n);m.setHours(24,0,0,0);const s=Math.max(0,Math.floor((m-n)/1000));return String(Math.floor(s/3600)).padStart(2,'0')+':'+String(Math.floor(s/60)%60).padStart(2,'0')+':'+String(s%60).padStart(2,'0');}
function buyWS(id,wid){ensureWS();if(ownsW(id,wid))return;const p=wsPrice(id,wid);if(acc.coins<p){toast('코인이 부족해요');return;}
  acc.coins-=p;acc.ws[id]=acc.ws[id]||{};acc.ws[id][wid]=SKIN(id).full?4:1;acc.wsMig[id]=1;if(!acc.skins.includes(id))acc.skins.push(id);acc.equip=acc.equip||{};acc.equip[wid]=id;
  save();initAudio();coinSfx();toast(SKIN(id).name+' '+W(wid).name+' 구매 완료 · 장착했어요');refreshLobby();}

/* ---------- sets (discounted, shown in a rotating banner) ---------- */
const SETS=[{id:'hunter',name:'정찰자 세트',card:'scout',btn:'scset',extra:['플레이어 카드 「정찰자」','칭호 「감시자」'],own:()=>acc.skins.includes('hunter')&&acc.cards.includes('scout'),old:()=>SC_PRICE},
  {id:'celestial',name:'천공 세트',card:'celestial',btn:'clset',extra:['플레이어 카드 「천공」','칭호 「천공의 사수」'],own:()=>acc.skins.includes('celestial'),old:()=>CL_PRICE},
  {id:'sf',name:'SF 세트',card:'sf',btn:'sfset',extra:['플레이어 카드 「SF 프로토콜」','칭호 「67」'],own:()=>acc.skins.includes('sf'),old:()=>SF_PRICE},
  {id:'chiikawa',name:'먼작귀 번들',card:null,btn:'ckb',extra:['플레이어 카드','번들 전용 음악'],own:()=>acc.skins.includes('chiikawa'),old:()=>CK_PRICE}];
const setSum=id=>skinCover(id).reduce((a,w)=>a+wsPrice(id,w),0);
const setPrice=id=>Math.round(setSum(id)*.7/50)*50;      // 30% off the weapons bought one by one
// the original buy functions charge their old price: hand back the difference so the set costs the new discounted price
function wrapSetBuy(orig,id){return function(){const S=SETS.find(x=>x.id===id),np=setPrice(id),op=S.old();if(S.own()||acc.coins<np)return;const before=acc.coins;acc.coins=before-np+op;orig();if(!S.own())acc.coins=before;else{ensureWS();save();refreshLobby();}};}
buyScSet=wrapSetBuy(buyScSet,'hunter');buyClSet=wrapSetBuy(buyClSet,'celestial');buySfSet=wrapSetBuy(buySfSet,'sf');buyCkBundle=wrapSetBuy(buyCkBundle,'chiikawa');

/* ---------- skin pictures (rendered once per skin+weapon, then cached) ---------- */
const THUMB={};let thR=null,thS=null,thC=null;
function skinThumb(wid,sid){const k=wid+'|'+sid;if(THUMB[k])return THUMB[k];if(window.VFX&&VFX.load&&!VFX.ready&&!(VFX.fails>2)){VFX.load();return '';}   // pictures wait for the living-surface textures
  try{if(typeof buildGun!=='function'||typeof wvisFor!=='function')return '';
    if(typeof skinModelReady==='function'&&!skinModelReady(wid,sid)){wvisFor(wid,sid);return '';}
    const wv=wvisFor(wid,sid),gv=GUNVIS[wv.v];if(!gv)return '';if(!PREP[gv.k]){loadAsset(gv.k);return '';}
    if(!thR){thR=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});thR.setPixelRatio(1);thR.setSize(360,180);thR.outputEncoding=THREE.sRGBEncoding;
      thS=new THREE.Scene();thS.add(new THREE.HemisphereLight(0xffffff,0x303848,1.15));const d=new THREE.DirectionalLight(0xffffff,1.3);d.position.set(3,4,2);thS.add(d);const d2=new THREE.DirectionalLight(0x9fc8ff,.5);d2.position.set(-2,1,-3);thS.add(d2);
      thC=new THREE.PerspectiveCamera(24,2,.01,30);}
    const g=buildGun(wid,sid,false,4);if(!g)return '';const piv=new THREE.Group();piv.add(g);piv.rotation.y=Math.PI/2;piv.rotation.z=-.08;thS.add(piv);   // barrel to the left, seen from the side
    piv.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(piv),c=b.getCenter(new THREE.Vector3()),sz=b.getSize(new THREE.Vector3());piv.position.sub(c);
    const t=Math.tan(THREE.MathUtils.degToRad(12)),dist=Math.max(sz.x/2/(2*t),sz.y/(2*t),.2)*1.12+sz.z/2;thC.position.set(0,0,dist);thC.lookAt(0,0,0);thR.render(thS,thC);
    const url=thR.domElement.toDataURL('image/png');thS.remove(piv);if(typeof disposeObj==='function')disposeObj(piv);THUMB[k]=url;return url;}catch(e){console.warn('thumb',e);return '';}}
let thPoll=null;
const thImg=(w,id)=>{const u=THUMB[w+'|'+id];return '<img data-th="'+w+'|'+id+'" alt="'+SKIN(id).name+' '+W(w).name+'"'+(u?' src="'+u+'" data-ok="1"':'')+'>';};
function fillThumbs(){if(typeof M!=='undefined'&&M)return;   // never during a match
  const imgs=[...document.querySelectorAll('img[data-th]')].filter(i=>!i.dataset.ok);if(!imgs.length){clearInterval(thPoll);thPoll=null;return;}
  const t0=performance.now();
  for(const im of imgs){if(performance.now()-t0>45)break;const r=im.getBoundingClientRect();if(!r.width||r.bottom<-80||r.top>innerHeight+80)continue;   // only what is on screen, so models load bit by bit
    const [w,s]=im.dataset.th.split('|');const u=skinThumb(w,s);if(u){im.src=u;im.dataset.ok=1;}
    else if((im._tries=(im._tries||0)+1)>120){im.dataset.ok=1;im.replaceWith(Object.assign(document.createElement('div'),{className:'thFb',innerHTML:swatch(SKIN(s))}));}}}
function startThumbs(){if(!thPoll)thPoll=setInterval(fillThumbs,350);fillThumbs();}

/* ---------- store page ---------- */
let setIdx=0,setTimer=null,shopClock=null;
const ulC=id=>id!=='default'&&skinTier(id)===6?' ul':'';
function tierTag(id){const t=TIERS[skinTier(id)];return '<span class="tierT'+ulC(id)+'" style="--tc:'+t.c+'"><i></i>'+t.n+'</span>';}
function storeTopHTML(){ensureWS();
  const slides=SETS.map((S,i)=>{const own=S.own(),np=setPrice(S.id),sum=setSum(S.id);const ws=skinCover(S.id).map(w=>W(w).kr).join(' · ');
    const bg=S.card?'<img class="setBg" src="'+cardURL(S.card,720,300)+'" alt="">':'<img class="setBg" src="'+ASSET_BASE+'ck_ban_chii.png" alt="" style="object-fit:contain;background:linear-gradient(135deg,#ffe3f0,#dff0ff)">';
    return '<div class="setSl'+ulC(S.id)+'" style="--tc:'+TIERS[skinTier(S.id)].c+'">'+bg+'<div class="setIn">'+tierTag(S.id)+'<b>'+S.name+'</b><p>'+ws+' 스킨 (처음부터 Lv.4)'+S.extra.map(x=>' · '+x).join('')+'</p>'+
      '<div class="setPr"><s>'+sum+'</s><em>-30%</em><strong>'+np+' 코인</strong></div><div class="btns"><button class="sb ghost" data-pv="'+S.id+'">미리보기</button><button class="sb" data-'+S.btn+'="1"'+(own||acc.coins<np?' disabled':'')+'>'+(own?'보유 중':'세트 구매')+'</button></div></div></div>';}).join('');
  const dots=SETS.map((S,i)=>'<button class="setDot'+(i===setIdx?' on':'')+'" data-setgo="'+i+'" aria-label="'+S.name+'"></button>').join('');
  const offers=dailyOffers().map(([id,w])=>{const s=SKIN(id),own=ownsW(id,w),p=wsPrice(id,w);
    return '<div class="dOffer" style="--tc:'+TIERS[skinTier(id)].c+'">'+thImg(w,id)+tierTag(id)+'<b>'+s.name+'</b><small>'+W(w).kr+' · '+W(w).name+'</small>'+
      '<div class="btns"><button class="sb ghost" data-pvw="'+id+'|'+w+'">▶ 미리보기</button><button class="sb" data-ws="'+id+'|'+w+'"'+(own||acc.coins<p?' disabled':'')+'>'+(own?'보유 중':p+' 코인')+'</button></div></div>';}).join('');
  const packs=RC_PACKS.map(k=>'<div class="rcPack">'+rcIcon+'<b>리프트 결정 '+k.n+'개</b><button class="sb" data-rcb="'+k.n+'"'+(acc.coins<k.p?' disabled':'')+'>'+k.p+' 코인</button></div>').join('');
  return '<div class="sect" style="color:#ffd36a">🎁 세트 · 무기 하나씩 사는 것보다 30% 싸요</div><div class="setCar"><div class="setTrack" style="transform:translateX(-'+setIdx*100+'%)">'+slides+'</div><button class="setNav l" data-setnav="-1" aria-label="이전">‹</button><button class="setNav r" data-setnav="1" aria-label="다음">›</button><div class="setDots">'+dots+'</div></div>'+
    '<div class="sect">🛒 오늘의 상점 <small class="dClock" id="dClock">'+untilReset()+' 뒤 바뀌어요</small></div><div class="dShop">'+offers+'</div>'+rerollHTML()+
    '<div class="sect">'+rcIcon+' 리프트 결정 · 스킨 강화에 써요 (한 단계에 '+RC_UP+'개) <small>보유 '+(acc.rc||0)+'개</small></div><div class="rcRow">'+packs+'</div>';}
/* ---------- store pages: 스킨 / 요원 / 플레이어 카드 / 코드 ---------- */
let storePg='skin';
function tab_top(){let e=$('tab-store');while(e){e.scrollTop=0;e=e.parentElement;}}
const STORE_PG={storeTop:'skin',storeLimited:'skin',storeNew:'skin',storeCk:'skin',storeSkins:'skin',storeAgents:'agent',storeCards:'card',codeF:'code',codeMsg:'code',adminBox:'code',siteDl:'code'};
function storePages(){const tab=$('tab-store');let nav=$('storeNav');if(!nav){nav=document.createElement('div');nav.id='storeNav';tab.prepend(nav);}else if(tab.firstElementChild!==nav)tab.prepend(nav);
  nav.innerHTML=[['skin','스킨'],['agent','요원'],['card','플레이어 카드'],['code',acc.admin?'코드 · 관리자':'코드']].map(x=>'<button data-spg="'+x[0]+'" class="'+(storePg===x[0]?'on':'')+'">'+x[1]+'</button>').join('');
  for(const el of tab.children){if(el===nav)continue;let k=STORE_PG[el.id];if(!k){let n=el.nextElementSibling;while(n&&!STORE_PG[n.id])n=n.nextElementSibling;k=n?STORE_PG[n.id]:'code';}   // a heading belongs to the block under it
    el.classList.toggle('sgOff',k!==storePg);}}
function moveSet(i){setIdx=(i+SETS.length)%SETS.length;const t=document.querySelector('.setTrack');if(t)t.style.transform='translateX(-'+setIdx*100+'%)';document.querySelectorAll('.setDot').forEach((d,k)=>d.classList.toggle('on',k===setIdx));}
renderStore=(function(orig){return function(){try{orig();}catch(e){console.warn('old store',e);}try{
  // old per-line skin list and the set/skin offers in "신규 출시" are replaced by the new store
  const ss=$('storeSkins');if(ss){ss.hidden=true;const h=ss.previousElementSibling;if(h&&h.classList.contains('sect'))h.hidden=true;}
  const nw=$('storeNew');if(nw){nw.hidden=true;nw.innerHTML='';}   // 신규 출시 is gone: its agents are in the 요원 page, its skins in sets / daily store
  const ck=$('storeCk');if(ck)ck.hidden=true;
  let top=$('storeTop');if(!top){top=document.createElement('div');top.id='storeTop';$('tab-store').prepend(top);}top.innerHTML=storeTopHTML();startThumbs();storePages();
  if(!setTimer)setTimer=setInterval(()=>{if(!$('tab-store').hidden&&!document.querySelector('.setCar:hover'))moveSet(setIdx+1);},5000);
  if(!shopClock)shopClock=setInterval(()=>{const c=$('dClock');if(c&&!$('tab-store').hidden){c.textContent=untilReset()+' 뒤 바뀌어요';if(acc.daily&&acc.daily.k.split('|')[0]!==dayKey())renderStore();}},1000);
}catch(e){console.warn('store',e);}};})(renderStore);
$('tab-store').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;
  if(b.dataset.spg){storePg=b.dataset.spg;clickSfx();storePages();tab_top();}
  else if(b.dataset.ws){const [id,w]=b.dataset.ws.split('|');buyWS(id,w);}
  else if(b.dataset.rrbuy)buyReroll();
  else if(b.dataset.rruse)useReroll();
  else if(b.dataset.pvw){const [id,w]=b.dataset.pvw.split('|');startSkinDemo(id,w,1);}
  else if(b.dataset.rcb){const k=RC_PACKS.find(x=>x.n===+b.dataset.rcb);if(k&&acc.coins>=k.p){acc.coins-=k.p;acc.rc=(acc.rc||0)+k.n;save();initAudio();coinSfx();toast('리프트 결정 +'+k.n);refreshLobby();}}
  else if(b.dataset.setnav)moveSet(setIdx+ +b.dataset.setnav);
  else if(b.dataset.setgo)moveSet(+b.dataset.setgo);});

/* ---------- collection: per-weapon level-up with 리프트 결정 ---------- */
function skinLvHTML(id){const w=collW,own=ownsW(id,w),cur=skinLv(id,w),show=pvLv||Math.max(1,cur);
  let h='<div class="lvT"><b>스킨 강화 · '+W(w).kr+'</b><small>'+(own?'현재 Lv.'+cur+' / 4 · 보유 '+rcIcon+(acc.rc||0):'이 무기 스킨을 가지면 Lv.1부터 시작해요')+'</small></div><div class="lvList">';
  for(let l=1;l<=4;l++){const L=SKIN_LV[l],got=own&&cur>=l,next=own&&l===cur+1;
    h+='<div class="lvRow'+(got?' got':'')+(show===l?' view':'')+'"><button class="lvPv" data-lv="'+l+'">'+L.name+'</button><span>'+L.desc+'</span>'+
      (got?'<em>해금</em>':next?'<button class="sb lvUp" data-up="'+l+'"'+((acc.rc||0)<RC_UP?' disabled':'')+'>'+rcIcon+RC_UP+'</button>':'<em class="lk">잠김</em>')+'</div>';}
  return h+'</div><p class="note">강화는 무기마다 따로예요. 한 단계에 리프트 결정 '+RC_UP+'개가 들어요. Lv 이름을 누르면 그 단계를 미리 볼 수 있어요.</p>';}
function upSkin(id,l){const w=collW;if(!ownsW(id,w)||skinLv(id,w)!==l-1||(acc.rc||0)<RC_UP)return;acc.rc-=RC_UP;acc.ws[id][w]=l;save();initAudio();coinSfx();
  toast(SKIN(id).name+' '+W(w).name+' '+SKIN_LV[l].name+' 해금!');pvLv=0;refreshLobby();renderColl();if(typeof killSound==='function'&&l>=3)killSound(3,id);}

/* ---------- top bar: 리프트 결정 next to coins ---------- */
renderTop=(function(orig){return function(){try{orig();}catch(e){console.warn('top',e);}try{ensureWS();let r=$('rcTop');if(!r){r=document.createElement('span');r.id='rcTop';r.className='rcBadge';const c=$('coins');if(c&&c.parentNode)c.parentNode.after(r);}
  r.innerHTML=rcIcon+'<span>'+(acc.rc||0)+'</span>';r.title='리프트 결정';}catch(e){}};})(renderTop);

/* ---------- styles ---------- */
(function(){const st=document.createElement('style');st.textContent=`
.rcI{display:inline-block;width:.95em;height:.95em;vertical-align:-.12em;margin-right:3px;background:linear-gradient(135deg,#bff4ff,#5ad1ff 45%,#8a5cff);clip-path:polygon(50% 0,92% 30%,78% 100%,22% 100%,8% 30%);filter:drop-shadow(0 0 4px #5ad1ff88)}
.rcBadge{font-family:var(--mono);font-size:14px;color:#8fe3ff;display:flex;align-items:center;gap:2px;margin-left:10px}
#storeNav{display:flex;gap:6px;margin-bottom:6px;flex-wrap:wrap}
#storeNav button{background:var(--ink2);border:1px solid var(--line);color:var(--mute);padding:9px 18px;font:inherit;font-size:14px;font-weight:700;cursor:pointer}
#storeNav button.on{color:#fff;border-color:var(--amber);box-shadow:inset 0 -2px 0 var(--amber)}
.sgOff{display:none!important}
.tierT{display:inline-flex;align-items:center;gap:5px;font-size:11px;font-weight:700;color:var(--tc);letter-spacing:.04em}
.tierT i{width:9px;height:9px;transform:rotate(45deg);background:var(--tc);box-shadow:0 0 6px var(--tc)}
.tierT.ul{align-self:flex-start;padding:2px 10px 2px 8px;border-radius:999px;color:#240a04;font-weight:800;background:linear-gradient(100deg,#ff4757,#ffb347 30%,#fff3cf 50%,#ffb347 70%,#ff4757);background-size:220% 100%;box-shadow:0 0 12px #ff475770;animation:ulSh 3.4s linear infinite}
.tierT.ul i{width:8px;height:8px;background:#240a04;box-shadow:none}
@keyframes ulSh{to{background-position:-220% 0}}
.setSl.ul{box-shadow:inset 0 0 0 1px #ff475799,inset 0 -46px 60px -30px #ff475755}
.setSl.ul .setIn>b{color:#ffe2b8;text-shadow:0 0 18px #ff4757aa}
.gunC.ul,#skinList .sk.ul{border-color:#ff475766;border-bottom-color:var(--tc);box-shadow:0 0 16px #ff475738}
@media (prefers-reduced-motion:reduce){.tierT.ul{animation:none}}
.setCar{position:relative;overflow:hidden;border-radius:14px;margin-bottom:18px;border:1px solid #ffffff18;background:#0c1118}
.setTrack{display:flex;transition:transform .6s cubic-bezier(.2,.8,.2,1)}
.setSl{min-width:100%;position:relative;height:230px;display:flex;align-items:flex-end}
.setBg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:.85}
.setSl::after{content:'';position:absolute;inset:0;background:linear-gradient(90deg,#070a10f0 0%,#070a10b0 45%,transparent 80%),linear-gradient(0deg,var(--tc) 0,transparent 4px)}
.setIn{position:relative;z-index:1;padding:20px 56px;max-width:620px}
.setIn b{display:block;font-size:24px;margin:4px 0}
.setIn p{margin:0 0 10px;font-size:13px;opacity:.85}
.setPr{display:flex;align-items:baseline;gap:8px;margin-bottom:10px}
.setPr s{opacity:.5;font-size:13px}.setPr em{font-style:normal;background:#ff4d6d;color:#fff;font-size:11px;font-weight:800;padding:2px 6px;border-radius:5px}
.setPr strong{font-size:18px;color:#ffd36a}
.setNav{position:absolute;top:50%;transform:translateY(-50%);z-index:2;width:34px;height:34px;border-radius:50%;border:0;background:#0009;color:#fff;font-size:22px;cursor:pointer}
.setNav.l{left:8px}.setNav.r{right:8px}
.setDots{position:absolute;bottom:10px;right:16px;z-index:2;display:flex;gap:6px}
.setDot{width:22px;height:4px;border:0;border-radius:2px;background:#ffffff40;cursor:pointer;padding:0}.setDot.on{background:#fff}
.dClock{float:right;font-weight:500;opacity:.7;font-size:12px}
.dShop{display:grid;grid-template-columns:repeat(5,1fr);gap:10px;margin-bottom:18px}
.dOffer{position:relative;background:linear-gradient(180deg,#141b26,#0d121a);border:1px solid #ffffff14;border-bottom:3px solid var(--tc);border-radius:12px;padding:10px;display:flex;flex-direction:column;gap:3px}
.dOffer img{width:100%;aspect-ratio:2/1;object-fit:contain;background:radial-gradient(ellipse at 50% 60%,color-mix(in srgb,var(--tc) 22%,transparent),transparent 70%);border-radius:8px;margin-bottom:4px}
.dOffer img:not([src]){visibility:hidden}
.thFb{aspect-ratio:2/1;margin-bottom:4px;border-radius:8px;overflow:hidden;display:flex}.thFb>*{flex:1}
.dOffer b{font-size:14px}.dOffer small{opacity:.65;font-size:12px}
.dOffer .btns{display:flex;gap:6px;margin-top:auto;padding-top:6px}.dOffer .btns .sb{flex:1;padding:7px 4px;font-size:12px}
.rrBar{display:flex;align-items:center;gap:12px;flex-wrap:wrap;background:#101722;border:1px solid #ffb54744;padding:10px 14px;margin:-6px 0 18px}
.rrBar>div{flex:1;min-width:190px}.rrBar b{display:block;font-size:14px}.rrBar small{font-size:12px;opacity:.7}.rrI{font-size:22px}.rrN{font-size:13px;color:var(--amber);font-weight:700}
.rcRow{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-bottom:18px}
.rcPack{background:#101722;border:1px solid #5ad1ff33;border-radius:12px;padding:12px;display:flex;flex-direction:column;gap:8px;align-items:flex-start}
.rcPack .rcI{width:26px;height:26px}
body.demoing #top,body.demoing #bottom,body.demoing #feed,body.demoing #hint,body.demoing #banner,body.demoing #alert,body.demoing #buffs,body.demoing #fps,body.demoing #dnums,body.demoing #rangePanel,body.demoing #pauseBtn,body.demoing #mchat,body.demoing #chatBtn,body.demoing #touch,body.demoing .mini,body.demoing #mini,body.demoing canvas#minimap{display:none!important}
#demoOv{position:fixed;inset:0;z-index:60;pointer-events:none;font-family:inherit;color:#fff}
#demoOv button{pointer-events:auto;cursor:pointer}
.dmTop{position:absolute;top:14px;left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:12px;background:#05080ccc;padding:8px 10px 8px 14px;border-radius:10px;border:1px solid #ffffff1c}
.dmTop b{font-size:15px}.dmRec{display:flex;align-items:center;gap:6px;font-size:11px;font-weight:800;letter-spacing:.08em;color:#ff5d6c}.dmRec i{width:8px;height:8px;border-radius:50%;background:#ff3b4f;animation:dmBl 1s infinite}
@keyframes dmBl{50%{opacity:.25}}
.dmX{background:#ffffff14;border:1px solid #ffffff30;color:#fff;border-radius:7px;padding:6px 10px;font-size:12px}
.dmBot{position:absolute;bottom:58px;left:50%;transform:translateX(-50%);display:flex;gap:6px;background:#05080ccc;padding:8px;border-radius:12px;border:1px solid #ffffff1c}
.dmBot button{background:#ffffff0d;border:1px solid #ffffff22;color:#fff;border-radius:8px;padding:6px 12px;display:flex;flex-direction:column;align-items:center;min-width:74px}
.dmBot button small{font-size:10px;opacity:.7}.dmBot button.on{background:#ffd36a;color:#1a1408;border-color:#ffd36a}
.dmBot .dmS{min-width:0;justify-content:center;font-size:12px}
.dmDesc{position:absolute;bottom:24px;left:50%;transform:translateX(-50%);font-size:12px;opacity:.85;text-shadow:0 1px 3px #000;white-space:nowrap}
.sb.demoBtn{width:100%;margin-bottom:8px;background:linear-gradient(90deg,#ff4d6d,#ffb347);color:#fff;border:0}
@media (max-width:900px){.dmBot button{min-width:52px;padding:5px 7px}.dmTop b{font-size:13px}}
@media (max-width:900px){.dShop{grid-template-columns:repeat(2,1fr)}.setSl{height:260px}.rcRow{grid-template-columns:1fr}}
`;document.head.appendChild(st);})();

/* ================= SKIN PREVIEW CLIP: a scripted mini scene per upgrade level =================
   Plays in the real game engine: DUNE map, three agents behind cover, a camera that flicks onto their heads.
   Lv tabs switch the level live; after each run it moves on to the next level by itself. */
const DEMO_SPOT={me:[-17.4,-.6],foes:[[-16.5,-11.6,0],[-20.5,-9.4,0],[-13.2,-18.3,0]]};
let DEMO_BACK='store';
function startSkinDemo(sid,wid,lv){
  if(typeof M!=='undefined'&&M)return;ensureWS();DEMO_BACK=curTab;
  try{
  createMatch({mode:'range',map:'range'});
  M.demo={sid,wid,lv:lv||1,t:0,phase:'draw',auto:true,runs:0,vmOk:false};M.infAmmo=true;M.dummyMove=false;
  M.map='dune';buildMapLogic('dune');buildMapVisual('dune');
  M.ents=M.ents.filter(e=>e===M.me);
  const me=M.me,w=W(wid);me.tw=null;
  if(w.melee)me.slot='k';else if(w.slot==='p'){me.prim=wid;me.slot='p';}else{me.sec=wid;me.slot='s';}
  me.ammo={};giveAmmo(me,wid);
  const pool=AGENTS.filter(a=>!a.special).map(a=>a.id).sort(()=>Math.random()-.5);
  DEMO_SPOT.foes.forEach((f,i)=>{const e=newEnt({id:'df'+i,kind:'dummy',team:'blue',name:AG(pool[i]).name,agent:pool[i],x:f[0],z:f[1],bx:f[0],bz:f[1],moveAmp:0});e.demoChar=true;e.hp=MHP(e);e.alive=true;M.ents.push(e);});
  setTimeout(()=>{if(!M||!M.demo)return;try{needAssets(['arms'].concat(agentKeys(M.ents.map(e=>e.agent)),gunKeys([wid])));wvisFor(wid,sid);}catch(_){}},0);
  enterGameView();$('rangePanel').hidden=true;demoReset();demoOverlay(true);
  }catch(err){console.warn('demo',err);try{toLobby();}catch(_){}demoOverlay(false);}
}
function demoReset(){const D=M.demo,me=M.me;D.t=0;D.phase='draw';D.tg=null;D.fin=false;D.endT=0;D.onT=0;D.last=null;
  placeAt(me,DEMO_SPOT.me[0],DEMO_SPOT.me[1]);me.yaw=yawTo(me.x,me.z,-17,-10)+.35;me.pitch=-.04;me.alive=true;me.hp=MHP(me);me.scoped=false;me.inspectT=0;me.nextShot=0;me.reloadT=0;me._kOn=false;
  M.ents.forEach(f=>{if(!f.demoChar)return;reviveEnt(f);f.spawnProtT=-99;f.deathT=99;f.x=f.bx;f.z=f.bz;f.y=0;});
  if(typeof KS!=='undefined'){KS.round=M.round;KS.kills=0;KS.streak=0;}
  try{vmKey=null;}catch(_){}refreshMyVM();demoOverlay(true);}
function demoGunReady(D){try{if(typeof vmArmsReady==='function'&&!vmArmsReady())return false;if(typeof haveGun==='function'&&!haveGun(D.wid))return false;if(typeof skinModelReady==='function'&&!skinModelReady(D.wid,D.sid)){wvisFor(D.wid,D.sid);return false;}
  const gv=GUNVIS[wvisFor(D.wid,D.sid).v];if(gv&&!PREP[gv.k]){loadAsset(gv.k);return false;}return true;}catch(_){return true;}}
function demoAim(e,f){const h=hitDims(f),ty=(f.y||0)+h.head,ey=e.y+e.eye;const dist=Math.hypot(f.x-e.x,f.z-e.z);return {yaw:yawTo(e.x,e.z,f.x,f.z),pitch:Math.atan2(ty-ey,dist),dist};}
function demoMe(dt){
  const e=M.me,D=M.demo,w=W(curWidOf(e));D.t+=dt;
  weaponTimers(e,dt);e.skin=D.sid;e.camY+=(e.y-e.camY)*Math.min(1,dt*16);
  for(const f of M.ents)if(f.demoChar&&!f.alive&&f.respawnT>0)f.respawnT=-1;   // no respawning in the clip
  let ix=0,iz=0,fire=false;
  if(!D.realOk&&D.vmOk&&demoGunReady(D)){D.realOk=true;try{vmKey=null;}catch(_){}refreshMyVM();}
  if(D.phase==='draw'){if(!D.vmOk){if(demoGunReady(D)||D.t>12){D.vmOk=true;D.realOk=demoGunReady(D);try{vmKey=null;}catch(_){}refreshMyVM();D.t=0;}else D.t=Math.min(D.t,.1);}
  else if(D.t>(baliOn()?1.2:.55)){D.phase='insp';D.pt=D.t;try{doInspect(e);}catch(_){e.inspectT=2;}}}
  else if(D.phase==='insp'){if(D.t-D.pt>(baliOn()?4.5:2.15)){e.inspectT=0;D.phase='fight';D.pt=D.t;}}
  else if(D.phase==='fight'){
    if(!D.tg||!D.tg.alive){if(D.tg&&!D.tg.alive){D.last=D.tg;D.tg=null;D.wait=D.t+.5;}
      if(!D.tg&&D.t>=(D.wait||0)){D.tg=M.ents.find(f=>f.demoChar&&f.alive)||null;D.onT=0;if(!D.tg){D.phase='end';D.endT=D.t+(D.lv>=4?4.6:2.4);
        if(D.lv>=4&&D.last&&typeof finisherFx==='function'){try{finisherFx(D.sid,D.last,e);}catch(_){}}}}}
    if(D.tg){const a=demoAim(e,D.tg);
      // flick: fast exponential pull with a tiny human overshoot, then hold dead on the head
      const k=1-Math.exp(-dt*(w.melee?10:14)),dy=angDiff(e.yaw,a.yaw),dp=a.pitch-e.pitch;
      e.yaw+=dy*k*1.04;e.pitch+=dp*k;const err=Math.hypot(angDiff(e.yaw,a.yaw),a.pitch-e.pitch);
      if(err<.012)D.onT+=dt;else D.onT=0;
      if(w.melee){if(a.dist>1.6){iz=-1;}else if(err<.08)fire=true;}
      else{if(w.type==='sniper'&&D.onT>0)e.scoped=true;if(D.onT>(w.type==='sniper'?.16:.05))fire=true;}}
  }else if(D.phase==='end'){if(D.t>=D.endT){D.runs++;if(D.auto)D.lv=D.lv%4+1;demoReset();return;}}
  const spd=6.6*(w.spd||1);moveEnt(e,ix,iz,spd,dt,false);
  if(fire&&M.now>=e.nextShot){triggerPull(e,true,w.auto?!D.held:true,e.yaw,e.pitch);D.held=true;}else if(!fire)D.held=false;
  e.prevTrig=fire;
}
updateMe=(function(o){return function(dt){if(M&&M.demo)return demoMe(dt);return o(dt);};})(updateMe);
curSpread=(function(o){return function(e,w){if(M&&M.demo&&e===M.me)return 0;return o(e,w);};})(curSpread);
setTimeout(()=>{try{askLock=(function(o){return function(){if(typeof M!=='undefined'&&M&&M.demo)return;return o.apply(this,arguments);};})(askLock);}catch(_){}},0);
togglePause=(function(o){return function(){if(M&&M.demo){endSkinDemo();return;}return o.apply(this,arguments);};})(togglePause);
function endSkinDemo(){if(!M||!M.demo)return;demoOverlay(false);toLobby();setTab(DEMO_BACK);}
function demoOverlay(on){let o=$('demoOv');if(!on){if(o)o.remove();document.body.classList.remove('demoing');return;}
  document.body.classList.add('demoing');
  if(!o){o=document.createElement('div');o.id='demoOv';document.body.appendChild(o);
    o.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b||!M||!M.demo)return;
      if(b.dataset.dlv){M.demo.lv=+b.dataset.dlv;M.demo.auto=false;demoReset();}
      else if(b.dataset.dx)endSkinDemo();else if(b.dataset.dr)demoReset();else if(b.dataset.da){M.demo.auto=!M.demo.auto;demoOverlay(true);}});}
  const D=M.demo,s=SKIN(D.sid);
  o.innerHTML='<div class="dmTop"><span class="dmRec"><i></i>미리보기</span>'+tierTag(D.sid)+'<b>'+s.name+' '+W(D.wid).kr+'</b><button class="dmX" data-dx="1">나가기 (ESC)</button></div>'+
    '<div class="dmBot">'+[1,2,3,4].map(l=>'<button data-dlv="'+l+'" class="'+(D.lv===l?'on':'')+'"><b>Lv.'+l+'</b><small>'+SKIN_LV[l].name.replace(/^Lv\.\d\s*/,'')+'</small></button>').join('')+
    '<button data-dr="1" class="dmS">↺ 다시</button><button data-da="1" class="dmS'+(D.auto?' on':'')+'">자동 넘김 '+(D.auto?'켜짐':'꺼짐')+'</button></div>'+
    '<div class="dmDesc">'+SKIN_LV[D.lv].desc+'</div>';}

// entry points: collection button + store "보기"
renderColl=(function(o){return function(){try{o.apply(this,arguments);}catch(e){console.warn('coll',e);}try{const box=$('pvLvBox');if(!box||collSub!=='skin')return;const id=pvSkin||skinFor(collW);if(id==='default')return;
  const l=pvLv||Math.max(1,skinLv(id,collW));const b=document.createElement('button');b.className='sb demoBtn';b.innerHTML='▶ Lv.'+l+' 실전 미리보기';b.onclick=()=>startSkinDemo(id,collW,l);box.prepend(b);}catch(e){}};})(renderColl);

/* ================= COLLECTION: guns by category, everything picked by its picture ================= */
const GUN_CATS=[{k:'pistol',n:'권총',t:['pistol','revolver']},{k:'shotgun',n:'산탄총',t:['shotgun']},{k:'rifle',n:'돌격소총',t:['rifle']},{k:'mg',n:'기관총',t:['smg','lmg']},{k:'sniper',n:'저격총',t:['marksman','sniper']},{k:'knife',n:'칼',t:['knife']},{k:'ex',n:'요원 전용',t:[]}];
const gunCat=w=>w.temp||w.id==='twin'?'ex':(GUN_CATS.find(c=>c.t.includes(w.type))||GUN_CATS[6]).k;
let collOpen=false,collCat='all';
const collGuns=()=>WEAPONS.filter(w=>!w.temp||(acc.agents.includes('jack')&&w.id!=='kunaix'));
const ownCount=w=>SKINS.filter(s=>s.id!=='default'&&skinCover(s.id).includes(w)&&ownsW(s.id,w)).length;
function gunCard(w){const id=skinFor(w.id),lv=wmLevel(acc.wm[w.id]||0),n=ownCount(w.id);
  return '<button class="gunC'+ulC(id)+'" data-gun="'+w.id+'" style="--tc:'+(id==='default'?'#56616c':TIERS[skinTier(id)].c)+'">'+thImg(w.id,id)+'<b>'+w.name+'</b><small>'+SKIN(id).name+'</small><em>'+(n?'스킨 '+n+'개':'스킨 없음')+(lv?' · 숙련 '+lv:'')+'</em></button>';}
function renderArmory(box){const g=collGuns(),cats=GUN_CATS.filter(c=>g.some(w=>gunCat(w)===c.k));
  box.innerHTML='<div class="catBar">'+[{k:'all',n:'전체'}].concat(cats).map(c=>'<button data-cat="'+c.k+'" class="'+(collCat===c.k?'on':'')+'">'+c.n+'</button>').join('')+'</div><div class="arm">'+
    cats.filter(c=>collCat==='all'||collCat===c.k).map(c=>'<section><h4>'+c.n+'</h4><div class="gunG">'+g.filter(w=>gunCat(w)===c.k).map(gunCard).join('')+'</div></section>').join('')+'</div>';}
renderColl=(function(o){return function(){
  const cs=$('coll-skin'),grid=cs.querySelector('.coll');let arm=$('armBox');
  if(!arm){arm=document.createElement('div');arm.id='armBox';cs.prepend(arm);const bar=document.createElement('div');bar.id='gunBar';cs.insertBefore(bar,grid);grid.appendChild($('skinList'));}
  if(pvSkin)collOpen=true;
  const det=collSub==='skin'&&collOpen;arm.hidden=det;grid.hidden=!det;$('gunBar').hidden=!det;
  if(collSub==='skin'&&!det){['skin','card','title'].forEach(k=>$('coll-'+k).hidden=k!=='skin');renderArmory(arm);startThumbs();return;}
  o.apply(this,arguments);if(!det)return;
  const c=gunCat(W(collW));
  $('gunBar').innerHTML='<button class="sb ghost" data-back="1">← 모든 총</button>'+collGuns().filter(w=>gunCat(w)===c).map(w=>'<button data-gun="'+w.id+'" class="gChip'+(w.id===collW?' on':'')+'">'+w.name+'</button>').join('');
  const L=$('skinList');L.querySelectorAll('.sk').forEach(b=>{const id=b.dataset.s,sw=b.querySelector('.sw');if(sw)sw.outerHTML=thImg(collW,id);if(id!=='default'){b.style.setProperty('--tc',TIERS[skinTier(id)].c);if(ulC(id))b.classList.add('ul');b.querySelector('div').insertAdjacentHTML('afterbegin',tierTag(id));}});
  const u=L.querySelector('.sk.ul');if(u)L.prepend(u);             // the top grade right after it
  const d=L.querySelector('[data-s=default]');if(d)L.prepend(d);   // the basic gun is always first
  startThumbs();};})(renderColl);
function openGun(w){collW=w;pvSkin=null;pvLv=0;collOpen=true;clickSfx();renderColl();tab_up('tab-coll');}
function tab_up(id){let e=$(id);while(e){e.scrollTop=0;e=e.parentElement;}}
$('coll-skin').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.gun)openGun(b.dataset.gun);
  else if(b.dataset.back){collOpen=false;pvSkin=null;pvLv=0;clickSfx();renderColl();tab_up('tab-coll');}
  else if(b.dataset.cat){collCat=b.dataset.cat;clickSfx();renderColl();}});
// clicking the picture of a skin you own puts it on right away (one you don't own is only shown)
$('skinList').addEventListener('click',e=>{const b=e.target.closest('.sk');if(!b)return;const id=b.dataset.s;if(!ownsW(id,collW)||skinFor(collW)===id)return;
  acc.equip=acc.equip||{};acc.equip[collW]=id;pvSkin=null;save();initAudio();clickSfx();toast(W(collW).name+' · '+SKIN(id).name+' 장착');renderColl();});
$('tabs').addEventListener('click',e=>{const b=e.target.closest('button');if(b&&b.dataset.tab==='coll'){collOpen=false;pvSkin=null;pvLv=0;renderColl();}});
(function(){const st=document.createElement('style');st.textContent=`
#armBox[hidden],#gunBar[hidden],.coll[hidden]{display:none!important}
.catBar,#gunBar{display:flex;gap:6px;flex-wrap:wrap;margin:10px 0 12px}
.catBar button,.gChip{background:var(--ink2);border:1px solid var(--line);color:var(--mute);padding:8px 14px;font:inherit;font-size:13px;font-weight:700;cursor:pointer}
.catBar button.on,.gChip.on{color:#fff;border-color:var(--amber);box-shadow:inset 0 -2px 0 var(--amber)}
.arm{display:flex;flex-wrap:wrap;gap:16px 22px}
.arm section{min-width:0}.arm h4{margin:0 0 7px;font-size:14px;padding-left:8px;border-left:3px solid var(--amber)}
.gunG{display:flex;flex-wrap:wrap;gap:8px}
.gunC{width:172px;background:linear-gradient(180deg,#141b26,#0d121a);border:1px solid #ffffff14;border-bottom:3px solid var(--tc);padding:8px;text-align:left;color:#fff;font:inherit;cursor:pointer;display:flex;flex-direction:column;gap:1px}
.gunC:hover,.sk:hover{border-color:var(--amber)}
.gunC img,.sk img{width:100%;aspect-ratio:2/1;object-fit:contain;background:radial-gradient(ellipse at 50% 60%,color-mix(in srgb,var(--tc,#56616c) 24%,transparent),transparent 70%)}
.gunC img:not([src]),.sk img:not([src]){opacity:0}
.gunC b{font-size:14px;letter-spacing:.05em}.gunC small{font-size:12px;color:var(--tc);filter:brightness(1.25)}.gunC em{font-style:normal;font-size:11px;color:var(--mute)}
#coll-skin .coll{grid-template-columns:minmax(0,1fr) minmax(0,330px)}
#coll-skin #wList{display:none}
#coll-skin #skinList{margin:0;grid-template-columns:1fr 1fr;align-content:start;max-height:calc(100vh - 190px);overflow:auto}
#skinList .sk{color:#fff;border-bottom:3px solid var(--tc,#56616c)}#skinList .sk.locked img{filter:grayscale(.75) brightness(.6)}
#skinList .sk.eq{outline:2px solid var(--ally);outline-offset:-2px}
@media (max-width:900px){#coll-skin .coll{grid-template-columns:minmax(0,1fr)}#coll-skin #skinList{max-height:none;grid-template-columns:repeat(auto-fill,minmax(145px,1fr))}.gunG{display:grid;grid-template-columns:repeat(auto-fill,minmax(145px,1fr));width:100%}.gunC{width:auto}.arm section{width:100%}}
`;document.head.appendChild(st);})();
