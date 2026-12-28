'use strict';
/* ================= VOICE CHAT: WebRTC audio straight from browser to browser, signalled over the room ('vo' topic) =================
   Mesh: everyone who joined voice connects to everyone they may talk to. The peer with the smaller room label makes the offer.
   Friends' party: everybody hears everybody. Open match: only my own team while a match runs, and the friends I came with.
   Messages (all small JSON): {k:'hi'} / {k:'bye'} broadcast, {k:'here'|'offer'|'answer'|'ice',to,...} addressed. */
const VO={on:false,mic:true,stream:null,pcs:new Map(),names:new Map(),here:new Set(),muted:new Set(),unsub:null,ac:null,raf:0,warned:false,room:null,lostT:0};
const VO_ICE=window.RL_P2P&&RL_P2P.ice||{iceServers:[{urls:['stun:stun.l.google.com:19302','stun:stun1.l.google.com:19302']}]};
const voRoom=()=>NET&&NET.party&&NET.party.room;
const voMe=()=>partyPeer();
const voWho=peer=>{const r=voRoom();return r?r.peers().find(p=>p.peer===peer):null;};
function voName(peer){return VO.names.get(peer)||'팀원';}
function voOK(peer){const P=NET.party,p=voWho(peer);if(!P||!p)return false;const q=p.presence||{};if(isBlocked(q.u))return false;if(!P.open)return true;
  if(q.gp&&q.gp===P.gp)return true;if(!M||!M.net||M.ended||M.late)return false;const e=entOfPeer(peer);return !!e&&e.team===M.me.team;}
function voSend(d){const r=voRoom();if(!r)return;try{const p=r.emit('vo',d,P2()&&d.to?{to:d.to}:undefined);if(p&&p.catch)p.catch(e=>{if(e&&e.code==='not_permitted'&&!VO.warned){VO.warned=true;toast('이 화면에서는 음성 채팅 신호를 보낼 수 없어요');}});}catch(e){}}
// before the first time with people you don't know: what others hear, and how to stay safe
function voTip(){return new Promise(res=>{if(!NET.party||!NET.party.open||S().voTip){res(true);return;}
  let el=$('voTipBox');if(el)el.remove();el=document.createElement('div');el.id='voTipBox';el.className='inv';el.innerHTML='<div><b>🎤 음성 채팅을 켤까요?</b></div><div class="note">모르는 사람도 들을 수 있어요. <b>진짜 이름, 학교, 사는 곳, 전화번호는 말하지 마세요.</b> 불편한 사람이 있으면 메뉴(ESC)에서 소리를 끄거나 차단할 수 있어요.</div><div class="row"><button class="sb" data-y="1">알겠어요, 켤게요</button><button class="sb ghost">안 켤래요</button></div>';
  $('invites').parentNode.appendChild(el);try{document.exitPointerLock();}catch(e){}
  el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;el.remove();if(b.dataset.y){S().voTip=1;save();res(true);}else res(false);});});}
async function voJoin(){
  if(VO.on||VO.asking)return;if(!voRoom()){toast('음성 채팅은 파티나 온라인 판에 들어가 있을 때 쓸 수 있어요');return;}
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia||typeof RTCPeerConnection==='undefined'){toast('이 브라우저에서는 음성 채팅을 쓸 수 없어요');return;}
  VO.asking=true;let s=null;
  try{if(!await voTip())return;
    s=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true},video:false});}
  catch(e){toast(e&&e.name==='NotAllowedError'?'마이크 권한이 막혀 있어요. 주소창 옆 권한에서 마이크를 허용해 주세요'+(P2()?'':' (Claude 화면 안에서는 안 될 수 있어요 — 사이트 버전에서는 돼요)'):'마이크를 켤 수 없어요. 마이크가 연결돼 있는지 확인해 주세요');return;}
  finally{VO.asking=false;}
  if(!voRoom()){s.getTracks().forEach(t=>t.stop());return;}
  VO.stream=s;VO.on=true;VO.mic=true;VO.selfAn=null;voAttach();
  toast(NET.party.open?'음성 켜짐 · 우리 팀끼리 들려요 · N 키로 마이크 끄기/켜기':'음성 채팅 켜짐 · N 키로 마이크 끄기/켜기');voUI();voMeter();
}
// listen in the room we are in now (it changes when a party goes into an open match together)
function voAttach(){const r=voRoom();if(!r)return;if(VO.unsub){try{VO.unsub();}catch(e){}}for(const [p] of VO.pcs)voDrop(p);VO.pcs.clear();VO.here.clear();VO.room=r;VO.lostT=0;VO.unsub=r.on('vo',voOnMsg,()=>{});voSend({k:'hi'});}
function voLeave(silent){
  if(!VO.on)return;voSend({k:'bye'});VO.on=false;VO.room=null;
  for(const [p] of VO.pcs)voDrop(p);VO.pcs.clear();VO.here.clear();
  if(VO.unsub){try{VO.unsub();}catch(e){}VO.unsub=null;}
  if(VO.stream){VO.stream.getTracks().forEach(t=>t.stop());VO.stream=null;}
  cancelAnimationFrame(VO.raf);VO.selfAn=null;const el=$('voTalk');if(el)el.textContent='';try{initAudio();}catch(e){}if(!silent)toast('음성 채팅 꺼짐');voUI();
}
function voToggleMic(){if(!VO.on)return;VO.mic=!VO.mic;VO.stream.getAudioTracks().forEach(t=>t.enabled=VO.mic);toast(VO.mic?'마이크 켜짐':'마이크 꺼짐');voUI();}
const voVol=()=>{const v=S&&acc?S().voVol:null;return v==null?1:Math.max(0,Math.min(1,v/100));};
function voTune(){for(const [p,e] of VO.pcs)if(e.audio){e.audio.volume=voVol();e.audio.muted=VO.muted.has(p);}}
function voMute(peer){if(VO.muted.has(peer))VO.muted.delete(peer);else VO.muted.add(peer);voTune();voUI();return VO.muted.has(peer);}
function voPc(peer){
  let e=VO.pcs.get(peer);if(e)return e;
  const pc=new RTCPeerConnection(VO_ICE);e={pc,audio:null,an:null,q:[],t:performance.now()};VO.pcs.set(peer,e);
  if(VO.stream)VO.stream.getTracks().forEach(t=>pc.addTrack(t,VO.stream));
  pc.onicecandidate=ev=>{if(ev.candidate)voSend({k:'ice',to:peer,c:ev.candidate.toJSON()});};
  pc.ontrack=ev=>{const st=ev.streams[0]||new MediaStream([ev.track]);if(!e.audio){e.audio=new Audio();e.audio.autoplay=true;e.audio.playsInline=true;e.audio.style.display='none';document.body.appendChild(e.audio);}
    e.audio.srcObject=st;voTune();const p=e.audio.play();if(p&&p.catch)p.catch(()=>{toast('화면을 한 번 눌러 주면 음성이 들려요');addEventListener('pointerdown',()=>e.audio&&e.audio.play().catch(()=>{}),{once:true});});
    try{VO.ac=AC||VO.ac||new (window.AudioContext||window.webkitAudioContext)();const src=VO.ac.createMediaStreamSource(st);e.an=VO.ac.createAnalyser();e.an.fftSize=256;src.connect(e.an);}catch(err){}voUI();};
  pc.onconnectionstatechange=()=>{if(VO.pcs.get(peer)!==e)return;if(pc.connectionState==='failed'||pc.connectionState==='closed'){voDrop(peer);VO.pcs.delete(peer);}voUI();};
  return e;
}
function voDrop(peer){const e=VO.pcs.get(peer);if(!e)return;e.pc.onconnectionstatechange=null;try{e.pc.close();}catch(err){}if(e.audio){e.audio.srcObject=null;e.audio.remove();e.audio=null;}}
async function voRemote(e,d){await e.pc.setRemoteDescription(d);const q=e.q.splice(0);for(const c of q)try{await e.pc.addIceCandidate(c);}catch(err){}} // addresses that came before the description wait for it
async function voOffer(peer){const e=voPc(peer);try{const o=await e.pc.createOffer();await e.pc.setLocalDescription(o);voSend({k:'offer',to:peer,sdp:e.pc.localDescription.sdp});}catch(err){}}
async function voOnMsg(m){
  if(!VO.on||!m||m.sameTab)return;const d=m.data||{},from=m.peer;if(typeof d.k!=='string')return;
  if(d.to&&d.to!==voMe())return;
  if(d.k==='hi'||d.k==='here'){VO.here.add(from);if(d.k==='hi')voSend({k:'here',to:from});voSync();voUI();return;} // answer a hello so late joiners find us
  if(d.k==='bye'){VO.here.delete(from);voDrop(from);VO.pcs.delete(from);voUI();return;}
  if(d.k==='offer'&&typeof d.sdp==='string'){VO.here.add(from);if(!voOK(from))return;voDrop(from);VO.pcs.delete(from);const e=voPc(from);try{await voRemote(e,{type:'offer',sdp:d.sdp});const a=await e.pc.createAnswer();await e.pc.setLocalDescription(a);voSend({k:'answer',to:from,sdp:e.pc.localDescription.sdp});}catch(err){}voUI();return;}
  const e=VO.pcs.get(from);if(!e)return;
  if(d.k==='answer'&&typeof d.sdp==='string'){try{await voRemote(e,{type:'answer',sdp:d.sdp});}catch(err){}return;}
  if(d.k==='ice'&&d.c){if(!e.pc.remoteDescription)e.q.push(d.c);else try{await e.pc.addIceCandidate(d.c);}catch(err){}}
}
// connect to everyone I may talk to now, let go of the others (teams change with every match)
function voSync(){if(!VO.on)return;const me=voMe(),t=performance.now();
  for(const [p,e] of [...VO.pcs])if(!voOK(p)||(e.pc.connectionState!=='connected'&&t-e.t>20000)){voDrop(p);VO.pcs.delete(p);}
  for(const p of VO.here)if(voOK(p)&&!VO.pcs.has(p)&&me&&me<p)voOffer(p);}
function voPeersNow(){voSync();voUI();}
// who is talking: tiny level meter per remote stream (+ my own mic)
function voMeter(){
  cancelAnimationFrame(VO.raf);if(!VO.on)return;const buf=new Uint8Array(128);
  if(!VO.selfAn&&VO.stream){try{VO.ac=AC||VO.ac||new (window.AudioContext||window.webkitAudioContext)();VO.selfAn=VO.ac.createAnalyser();VO.selfAn.fftSize=256;VO.ac.createMediaStreamSource(VO.stream).connect(VO.selfAn);}catch(e){}}
  let last=0;const tick=t=>{if(!VO.on)return;VO.raf=requestAnimationFrame(tick);if(t-last<150)return;last=t;
    const lv=an=>{if(!an)return 0;an.getByteTimeDomainData(buf);let s=0;for(let i=0;i<buf.length;i++){const v=(buf[i]-128)/128;s+=v*v;}return Math.sqrt(s/buf.length);};
    const talk=[];for(const [p,e] of VO.pcs){if(!VO.muted.has(p)&&lv(e.an)>.04)talk.push(voName(p));}
    if(VO.mic&&lv(VO.selfAn)>.04)talk.unshift('나');
    const el=$('voTalk');const txt=talk.length?'🔊 '+talk.join(', '):'';if(el&&el.textContent!==txt)el.textContent=txt;};
  VO.raf=requestAnimationFrame(tick);
}
function voPeers(ch){ // names from presence; drop links to people who left
  for(const p of ch.peers||[]){const n=p.presence&&p.presence.nt;if(n)VO.names.set(p.peer,cleanTxt(n,22).split('#')[0].slice(0,14));}
  if(VO.on)for(const l of ch.left||[]){const k=l.peer||l;VO.here.delete(k);voDrop(k);VO.pcs.delete(k);}
}
function voUI(){
  const b=$('voBtn'),m=$('voMic');if(!b)return;const inRoom=!!voRoom();
  if(VO.on){if(inRoom&&VO.room!==voRoom())voAttach();if(!inRoom){VO.lostT=VO.lostT||performance.now();if(!NET.entering&&!NET.quick&&performance.now()-VO.lostT>5000){voLeave(true);return;}}else VO.lostT=0;}
  b.hidden=!inRoom&&!VO.on;m.hidden=!VO.on;let n=0;for(const e of VO.pcs.values())if(e.pc.connectionState==='connected')n++;
  const txt=VO.on?'🎧 <span class="vl">음성 </span>'+(n?n+'명':'<span class="vl">대기</span>'):'🎤 <span class="vl">음성 채팅</span>';if(b._h!==txt){b._h=txt;b.innerHTML=txt;}b.classList.toggle('on',VO.on);b.title=VO.on?'음성 채팅 끄기':'음성 채팅 켜기';
  m.textContent=VO.mic?'🎙️':'🔇';m.title=VO.mic?'마이크 끄기 (N)':'마이크 켜기 (N)';m.classList.toggle('off',!VO.mic);
  document.body.classList.toggle('voIn',!!(M&&!$('hud').hidden));
}
$('voBtn').addEventListener('click',()=>{initAudio();if(VO.on)voLeave();else voJoin();});
$('voMic').addEventListener('click',voToggleMic);
addEventListener('keydown',e=>{if(e.code!=='KeyN'||e.repeat)return;if(e.target&&(e.target.tagName==='INPUT'||e.target.tagName==='TEXTAREA'||e.target.tagName==='SELECT'))return;if(VO.on)voToggleMic();else if(voRoom()&&M&&M.net&&!M.ended){initAudio();voJoin();}});
setInterval(()=>{voSync();voUI();},1500);
