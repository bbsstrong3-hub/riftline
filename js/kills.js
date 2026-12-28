'use strict';
/* ================= KILLS: kill banner, kill sounds, first blood / ace / clutch, skin finishers ================= */
const KS={round:-99,kills:0,streak:0,firstDone:false,clutch:null,annDone:false};
const KILL_TXT=['','처치','더블 킬','트리플 킬','쿼드라 킬','에이스','펜타 킬+'];
function ksRound(){if(!M)return;if(M.round!==KS.round){KS.round=M.round;KS.kills=0;KS.firstDone=false;KS.clutch=null;KS.annDone=false;$('clutchTag').hidden=true;}}
function skinAccent(id){const s=SKIN(id||'default');return '#'+new THREE.Color(s.accent!=null?s.accent:0xffb547).getHexString();}

/* ---------- banner ---------- */
let kbT=0;
const KB_SHAPE={
  admin:'<circle cx="50" cy="50" r="46" class="hx"/><path d="M22 66 L18 34 L36 48 L50 24 L64 48 L82 34 L78 66 Z" class="ln"/><path d="M24 74 H76" class="ln"/>',
  default:'<polygon points="50,4 92,28 92,72 50,96 8,72 8,28" class="hx"/><polygon points="50,16 81,34 81,66 50,84 19,66 19,34" class="hx2"/>',
  sand:'<polygon points="50,3 97,50 50,97 3,50" class="hx"/><path d="M18 58 Q34 46 50 58 T82 58 M24 70 Q40 60 56 70 T80 70" class="ln"/>',
  obsidian:'<polygon points="50,2 74,30 66,96 34,96 26,30" class="hx"/><path d="M50 8 L44 40 L56 60 L48 92" class="ln"/>',
  blossom:'<g class="hx"><circle cx="50" cy="22" r="20"/><circle cx="77" cy="42" r="20"/><circle cx="67" cy="74" r="20"/><circle cx="33" cy="74" r="20"/><circle cx="23" cy="42" r="20"/></g><circle cx="50" cy="50" r="14" class="hx2"/>',
  frostbite:'<polygon points="50,2 60,38 96,30 66,54 84,90 50,68 16,90 34,54 4,30 40,38" class="hx"/>',
  pulse:'<rect x="10" y="10" width="80" height="80" rx="6" class="hx"/><path d="M10 30 H26 V18 M90 70 H74 V82 M30 90 V76 H18 M70 10 V24 H82" class="ln"/>',
  magma:'<path d="M50 2 C66 26 88 40 80 70 C74 92 26 92 20 70 C12 46 36 36 50 2 Z" class="hx"/><path d="M50 40 C58 54 64 62 58 76 C54 84 44 84 42 76 C38 64 46 56 50 40Z" class="hx2"/>',
  void:'<circle cx="50" cy="50" r="46" class="hx"/><circle cx="50" cy="50" r="22" fill="#000" stroke="var(--kc)" stroke-width="3"/>',
  demon:'<path d="M50 92 L26 40 C22 26 30 12 36 6 C36 20 42 28 50 30 C58 28 64 20 64 6 C70 12 78 26 74 40 Z" class="hx"/><path d="M40 48 L50 60 L60 48" class="ln"/><circle cx="50" cy="76" r="7" fill="none" stroke="var(--kc)" stroke-width="3"/>',
  hunter:'<circle cx="50" cy="50" r="40" class="hx"/><path d="M50 4 V30 M50 70 V96 M4 50 H30 M70 50 H96" class="ln"/><circle cx="50" cy="50" r="6" fill="var(--kc)"/>',
  celestial:'<circle cx="50" cy="50" r="44" class="hx"/><path d="M22 64 L38 40 L52 50 L66 28 L80 38" class="ln"/><circle cx="22" cy="64" r="4" fill="var(--kc)"/><circle cx="38" cy="40" r="4" fill="var(--kc)"/><circle cx="52" cy="50" r="4" fill="var(--kc)"/><circle cx="66" cy="28" r="5" fill="var(--kc)"/><circle cx="80" cy="38" r="4" fill="var(--kc)"/>',
  sf:'<path d="M50 6 L92 30 V70 L50 94 L8 70 V30 Z" class="hx"/><text x="50" y="60" text-anchor="middle" font-size="30" font-weight="900" fill="var(--kc)">67</text>',
  voidfire:'<circle cx="50" cy="50" r="46" class="hx"/><path d="M50 16 C60 34 72 40 66 60 C62 74 38 74 34 60 C30 46 44 40 50 16Z" class="ln"/><circle cx="50" cy="58" r="9" fill="#000" stroke="var(--kc)" stroke-width="3"/>',
  gilded:'<path d="M8 80 L14 26 L32 50 L50 14 L68 50 L86 26 L92 80 Z" class="hx"/><circle cx="50" cy="66" r="7" fill="#ff2050"/>',
  dragon:'<path d="M50 4 C80 12 96 40 86 68 L50 96 L14 68 C4 40 20 12 50 4Z" class="hx"/><ellipse cx="50" cy="48" rx="20" ry="9" fill="#ff3020"/><ellipse cx="50" cy="48" rx="3" ry="9" fill="#000"/>',
  storm:'<polygon points="58,2 18,56 46,56 36,98 84,38 54,38 70,2" class="hx"/>',
  holiday:'<rect x="12" y="34" width="76" height="60" rx="4" class="hx"/><rect x="6" y="22" width="88" height="16" rx="3" class="hx2"/><path d="M50 22 V94" class="ln"/><path d="M50 22 C36 4 18 8 26 20 C32 26 44 24 50 22 C56 24 68 26 74 20 C82 8 64 4 50 22Z" class="ln"/>',
  toxic:'<circle cx="50" cy="50" r="46" class="hx"/><g class="hx2"><circle cx="50" cy="30" r="13"/><circle cx="33" cy="60" r="13"/><circle cx="67" cy="60" r="13"/></g>',
  galaxy:'<polygon points="50,2 61,38 98,38 68,60 79,96 50,74 21,96 32,60 2,38 39,38" class="hx"/><circle cx="50" cy="52" r="6" fill="#fff"/>',
  crimson:'<path d="M50 4 C82 4 94 30 88 56 C84 72 74 76 70 96 L58 82 L50 96 L42 82 L30 96 C26 76 16 72 12 56 C6 30 18 4 50 4Z" class="hx"/><circle cx="36" cy="46" r="8" fill="var(--kc)"/><circle cx="64" cy="46" r="8" fill="var(--kc)"/>',
  aurora:'<path d="M4 70 C20 20 40 20 50 50 C60 80 80 80 96 30 L96 96 L4 96Z" class="hx"/><path d="M8 60 C24 26 42 30 50 54" class="ln"/>',
  ocean:'<circle cx="50" cy="50" r="46" class="hx"/><path d="M14 56 Q26 44 38 56 T62 56 T86 56 M14 70 Q26 58 38 70 T62 70 T86 70" class="ln"/><path d="M50 14 V44 M40 22 L50 14 L60 22" class="ln"/>'
};
// original jack-o'-lantern banner: the grin glows brighter with every kill
function hwBannerSVG(n,head){const glow=['#ffcf4a','#ffb020','#ff8a10','#ff5a10','#ff2a50'][Math.min(4,Math.max(0,n-1))];
  return '<defs><radialGradient id="hwg" cx="50%" cy="55%" r="55%"><stop offset="0" stop-color="#ffb040"/><stop offset="1" stop-color="#b0420a"/></radialGradient></defs>'+
  '<path d="M50 20 C70 14 96 26 94 56 C92 84 72 94 50 92 C28 94 8 84 6 56 C4 26 30 14 50 20Z" fill="url(#hwg)" stroke="#3a1400" stroke-width="3"/>'+
  '<path d="M36 22 C40 40 40 70 36 90 M64 22 C60 40 60 70 64 90" stroke="#7a2a00" stroke-width="2.5" fill="none" opacity=".7"/>'+
  '<path d="M48 20 C46 10 50 4 58 3 L60 8 C54 9 53 13 54 20Z" fill="#3a6a18" stroke="#1a3008" stroke-width="2"/>'+
  '<g fill="'+glow+'" style="filter:drop-shadow(0 0 4px '+glow+')"><polygon points="22,48 40,48 31,32"/><polygon points="60,48 78,48 69,32"/>'+
  (head?'<polygon points="44,58 56,58 50,48"/>':'')+'<path d="M18 62 L26 70 L32 64 L38 72 L44 65 L50 73 L56 65 L62 72 L68 64 L74 70 L82 62 C78 80 22 80 18 62Z"/></g>';}
/* 정찰자 banner: a radar-scope emblem. Two bracket rings spin in opposite directions and lock on, the ring segments light up one per kill,
   a scout visor sits in the middle, teal sparks scatter outward. Original design. */
function scoutBannerSVG(n,head){const k=Math.min(5,n),R=Math.PI/180,P=(r,a)=>[(50+r*Math.cos(a*R)).toFixed(1),(50+r*Math.sin(a*R)).toFixed(1)];
  const arc=(r,a0,a1,st,w)=>{const [x0,y0]=P(r,a0),[x1,y1]=P(r,a1);return '<path d="M'+x0+' '+y0+' A'+r+' '+r+' 0 0 1 '+x1+' '+y1+'" fill="none" stroke="'+st+'" stroke-width="'+w+'" stroke-linecap="round"/>';};
  // kill count: only the lit segments are in colour, the rest are dim grey
  let seg='';for(let i=0;i<5;i++){const a0=-90+i*72+6;seg+=arc(34,a0,a0+60,i<k?'var(--kc)':'rgba(255,255,255,.10)',i<k?5:3);}
  // decoration that can't be mistaken for a count: one thin ring with fine ticks, slowly turning
  let tk='';for(let i=0;i<36;i++){const [x0,y0]=P(44,i*10),[x1,y1]=P(i%9===0?39.5:42,i*10);tk+='<path d="M'+x0+' '+y0+' L'+x1+' '+y1+'" stroke="var(--kc)" stroke-width="'+(i%9===0?1.6:.8)+'" opacity="'+(i%9===0?.9:.45)+'"/>';}
  const deco='<g><circle cx="50" cy="50" r="44" fill="none" stroke="var(--kc)" stroke-width=".8" opacity=".5"/>'+tk+'<animateTransform attributeName="transform" type="rotate" from="-60 50 50" to="30 50 50" dur="1.9s" fill="freeze"/></g>';
  // radar sweep that keeps turning (like the animated 정찰자 card), with a fading trail and two blips that light as it passes
  const sweep='<g><path d="M50 50 L50 23 A27 27 0 0 1 69 30.9 Z" fill="url(#scSw)" opacity=".75"/><path d="M50 50 L50 23" stroke="var(--kc)" stroke-width="1.2"/><animateTransform attributeName="transform" type="rotate" from="0 50 50" to="720 50 50" dur="1.9s" fill="freeze"/></g>'+
    '<circle cx="62" cy="38" r="1.8" fill="var(--kc)"><animate attributeName="opacity" values="0;0;1;.2;0;0;1;.2" keyTimes="0;.1;.14;.4;.5;.6;.64;1" dur="1.9s" fill="freeze"/></circle>'+
    '<circle cx="38" cy="60" r="1.5" fill="#fff"><animate attributeName="opacity" values="0;0;1;.2;0;0;1;.2" keyTimes="0;.3;.34;.5;.6;.8;.84;1" dur="1.9s" fill="freeze"/></circle>';
  let sp='';for(let i=0;i<12;i++){const a=i*30+8,[x0,y0]=P(36,a),[x1,y1]=P(50+(i%3)*3,a);sp+='<rect width="2.4" height="2.4" fill="var(--kc)"><animate attributeName="x" from="'+(x0-1.2)+'" to="'+(x1-1.2)+'" dur=".6s" begin="'+(.04+i*.015).toFixed(3)+'s" fill="freeze"/><animate attributeName="y" from="'+(y0-1.2)+'" to="'+(y1-1.2)+'" dur=".6s" begin="'+(.04+i*.015).toFixed(3)+'s" fill="freeze"/><animate attributeName="opacity" values="0;1;0" dur=".6s" begin="'+(.04+i*.015).toFixed(3)+'s" fill="freeze"/></rect>';}
  const fill=head?'var(--kc)':'none',eye=head?'#140b06':'var(--kc)';
  const skull='<path d="M38 50 C38 39 43.5 33 50 33 C56.5 33 62 39 62 50 L59.5 55.5 L59.5 62 L40.5 62 L40.5 55.5 Z" fill="'+fill+'" stroke="var(--kc)" stroke-width="2.4" stroke-linejoin="round"/>'+
    '<path d="M42 47 L48 49 L47 52 L42 51 Z M58 47 L52 49 L53 52 L58 51 Z" fill="'+eye+'"/><path d="M45.5 62 V57.5 M50 62 V57 M54.5 62 V57.5" stroke="'+eye+'" stroke-width="1.7"/>';
  return '<defs><linearGradient id="scSw" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="var(--kc)" stop-opacity=".85"/><stop offset="1" stop-color="var(--kc)" stop-opacity="0"/></linearGradient></defs>'+
    '<circle cx="50" cy="50" r="28" fill="rgba(18,10,4,.86)" stroke="rgba(255,170,90,.35)" stroke-width="1"/>'+
    '<circle cx="50" cy="50" r="18" fill="none" stroke="var(--kc)" stroke-width=".6" opacity=".35"/><path d="M50 24 V76 M24 50 H76" stroke="var(--kc)" stroke-width=".5" opacity=".3"/>'+
    sweep+seg+deco+skull+sp;}
function killBanner(n,head,skin,extra,wid){
  if(S().killBan===false)return;
  const el=$('killBan'),col=skinAccent(skin);el.style.setProperty('--kc',col);el.dataset.sk=skin||'default';
  const pips=Math.min(5,n);let p='';for(let i=0;i<5;i++)p+='<i class="'+(i<pips?'on':'')+'"></i>';
  const mark=head?'<circle cx="50" cy="44" r="11" class="hd"/><rect x="40" y="58" width="20" height="12" rx="4" class="hd"/>':'<path d="M36 36 L64 64 M64 36 L36 64" class="xx"/>';
  $('kbEmb').innerHTML='<svg viewBox="0 0 100 100">'+(skin==='champions'?champBannerSVG(n):skin==='chiikawa'?ckBannerSVG(n,wid):skin==='halloween'?hwBannerSVG(n,head):skin==='hunter'?scoutBannerSVG(n,head):(KB_SHAPE[skin]||KB_SHAPE.default)+mark)+'</svg><b>'+Math.min(n,99)+'</b>';if(skin==='champions')el.style.setProperty('--kc',n>=2?'#ffd36a':'#ff3a3a');
  $('kbPips').innerHTML=p;
  $('kbTxt').textContent=extra||(KILL_TXT[Math.min(n,6)]||(n+' 처치'))+(head?' · 헤드샷':'');
  $('kbWpn').textContent=wid?(W(wid).name+(skin&&skin!=='default'?' · '+SKIN(skin).name:'')):'';
  el.classList.remove('pop');void el.offsetWidth;el.classList.add('pop');el.hidden=false;kbT=1.9;
}
function bigCallout(title,sub,cls){
  const el=$('callout');$('coT').textContent=title;$('coS').textContent=sub||'';el.className=cls||'';void el.offsetWidth;el.classList.add('on');el.hidden=false;clearTimeout(bigCallout._t);bigCallout._t=setTimeout(()=>{el.classList.remove('on');el.hidden=true;},2600);
}
function ksTick(dt){
  if(kbT>0){kbT-=dt;if(kbT<=0)$('killBan').hidden=true;}
  if(!M){return;}
  ksRound();
  if(!M.mode.tdm&&!M.mode.range&&M.phase==='post'&&M.lastRes&&M.lastRes.n===M.round&&!KS.annDone){
    KS.annDone=true;
    const won=M.lastRes.win===M.me.team;
    if(M.claude&&typeof cbAsk==='function'){if(CB.ok&&Math.random()<.7)cbAsk('round',(won?'방금 라운드를 이겼어':'방금 라운드를 졌어')+'. 한마디 리액션하고 다음 라운드에 뭘 바꿀지 짧게 말해 줘.',pick(CL_LINES[won?'win':'lose']));else claudeSay(won?'win':'lose',true);}
    if(won&&KS.clutch){bigCallout('클러치!','1 대 '+KS.clutch.n+' 상황을 이겨냈어요','clutch');acc.stats.clutches=(acc.stats.clutches||0)+1;fanfare('clutch');}
    else if(won&&M.ents.filter(e=>e.team===M.me.team&&e.kind!=='dummy').every(e=>e.alive))bigCallout('완벽한 라운드','아무도 쓰러지지 않았어요','flaw');
    $('clutchTag').hidden=true;
  }
  if(!M.mode.tdm&&!M.mode.range&&M.me.alive&&(M.phase==='live'||M.phase==='planted')&&!KS.clutch){
    const team=M.ents.filter(e=>e.team===M.me.team&&e.kind!=='dummy');
    const mates=team.filter(e=>e!==M.me&&e.alive).length,foes=M.ents.filter(e=>e.team!==M.me.team&&e.alive&&e.kind!=='dummy').length;
    if(team.length>1&&mates===0&&foes>0){KS.clutch={n:foes};$('clutchTag').textContent='1 대 '+foes;$('clutchTag').hidden=false;tone(330,.25,.06,'sine',440);}
  }
  if(KS.clutch&&!$('clutchTag').hidden){const foes=M.ents.filter(e=>e.team!==M.me.team&&e.alive&&e.kind!=='dummy').length;$('clutchTag').textContent='1 대 '+foes;}
}

/* ---------- sounds ---------- */
const KSND={holiday:{w:'triangle',base:659,step:1.19,v:.1,bell:1,shimmer:1},chiikawa:{w:'triangle',base:784,step:1.12,v:.1,bell:1,bubble:1},halloween:{w:'triangle',base:330,step:1.19,v:.11,low:1,noise:1},champions:{w:'triangle',base:587,step:1.19,v:.11,bell:1,shimmer:1},admin:{w:'triangle',base:523,step:1.26,v:.1,bell:1,shimmer:1},default:{w:'triangle',base:520,step:1.122,v:.11},sand:{w:'sine',base:440,step:1.19,v:.12,noise:1},obsidian:{w:'triangle',base:700,step:1.12,v:.1,shimmer:1},
  blossom:{w:'sine',base:660,step:1.122,v:.11,bell:1},frostbite:{w:'sine',base:880,step:1.12,v:.1,shimmer:1},pulse:{w:'sawtooth',base:330,step:1.26,v:.07,arp:1},sf:{w:'square',base:392,step:1.26,v:.06,arp:1},hunter:{w:'square',base:988,step:1.12,v:.05,tac:1},celestial:{w:'triangle',base:523,step:1.335,v:.08,arp:1,shimmer:1},
  magma:{w:'square',base:220,step:1.19,v:.06,low:1},void:{w:'sine',base:180,step:1.26,v:.14,low:1},demon:{w:'sawtooth',base:147,step:1.19,v:.07,low:1},voidfire:{w:'sine',base:196,step:1.26,v:.14,low:1,shimmer:1},gilded:{w:'triangle',base:784,step:1.122,v:.1,bell:1},dragon:{w:'sawtooth',base:262,step:1.19,v:.07,low:1},
  storm:{w:'square',base:600,step:1.19,v:.06,arp:1,noise:1},toxic:{w:'sine',base:300,step:1.15,v:.12,bubble:1},galaxy:{w:'sine',base:880,step:1.122,v:.09,shimmer:1,bell:1},
  crimson:{w:'sawtooth',base:200,step:1.19,v:.07,low:1,shimmer:1},aurora:{w:'triangle',base:660,step:1.122,v:.09,bell:1},ocean:{w:'sine',base:360,step:1.15,v:.12,bubble:1,noise:1}};
/* ---------- kill & ace sounds: a small synth with a shared reverb, one recipe per skin line ----------
   every kill = a punchy body hit (pitch-dropping sub + click) + the skin's own voice on the next note of its scale + its texture;
   the 5th kill plays the skin's own ace phrase on top with a bigger hit and a long tail. All synthesised here, no recordings. */
const KSY={verb:null,send:null};
function ksBus(){if(!AC)return null;if(!KSY.verb){const len=AC.sampleRate*2.4,ir=AC.createBuffer(2,len,AC.sampleRate);for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3.2);}
  KSY.verb=AC.createConvolver();KSY.verb.buffer=ir;KSY.send=AC.createGain();KSY.send.gain.value=1;KSY.send.connect(KSY.verb);KSY.verb.connect(master||AC.destination);}return KSY;}
function ksOut(t,vol,verb){const g=AC.createGain();g.gain.value=vol;g.connect(master||AC.destination);if(verb>0){const s=AC.createGain();s.gain.value=verb;g.connect(s);s.connect(ksBus().send);}return g;}
function ksEnv(g,t,a,peak,dec){g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,peak),t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+dec);}
function ksOsc(type,f,t,dur,dest,peak,a,f2){const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+dur);ksEnv(g,t,a||.004,peak,dur);o.connect(g);g.connect(dest);o.start(t);o.stop(t+(a||.004)+dur+.05);return o;}
function ksNoise(t,dur,dest,peak,type,f,q,f2){const s=AC.createBufferSource();s.buffer=noiseBuf;s.loop=true;const fl=AC.createBiquadFilter();fl.type=type||'bandpass';fl.frequency.setValueAtTime(f||2000,t);if(f2)fl.frequency.exponentialRampToValueAtTime(f2,t+dur);fl.Q.value=q||1;const g=AC.createGain();ksEnv(g,t,.003,peak,dur);s.connect(fl);fl.connect(g);g.connect(dest);s.start(t,Math.random()*.3);s.stop(t+dur+.05);}
/* per-skin, per-gun voice. Every shot gets the skin's own material sound, sized to the gun:
   k.h = weight 0 (light pistol) .. 1 (sniper), k.p = pitch factor (heavy = lower), k.d = length factor (heavy = longer).
   Bundle skins also have their own sound for each model (GSM). */
function gWeight(w){if(!w)return .5;const T={pistol:.18,smg:.3,rifle:.5,dmr:.6,lmg:.72,shotgun:.78,sniper:.95};let h=T[w.type]!=null?T[w.type]:.5;
  if(w.id==='hammer'||w.id==='sheriff')h=.62;if(w.id==='railgun')h=1;if(w.id==='coil')h=.75;if(w.id==='viper')h=.85;if(w.id==='sting')h=.24;return h;}
function gO(k,type,f,t,dur,o,pk,a,f2){return ksOsc(type,f*k.p,t,dur*k.d,o,pk,a,f2?f2*k.p:0);}
function gN(k,t,dur,o,pk,type,f,q,f2){return ksNoise(t,dur*k.d,o,pk,type,f*k.p,q,f2?f2*k.p:0);}
// ringing tremolo tail ("뜨르르르릉"): a tone whose loudness flutters fast and slows down as it fades
function gTrill(k,type,f,t,dur,o,pk,rate){dur*=k.d;const os=AC.createOscillator(),g=AC.createGain(),am=AC.createGain(),l=AC.createOscillator(),ld=AC.createGain();
  os.type=type;os.frequency.value=f*k.p;ksEnv(g,t,.004,pk,dur);am.gain.value=.5;l.type='square';l.frequency.setValueAtTime(rate,t);l.frequency.exponentialRampToValueAtTime(rate*.45,t+dur);ld.gain.value=.5;
  l.connect(ld);ld.connect(am.gain);os.connect(am);am.connect(g);g.connect(o);os.start(t);l.start(t);os.stop(t+dur+.06);l.stop(t+dur+.06);}
function gChord(k,type,fs,t,dur,o,pk,step){fs.forEach((f,i)=>gO(k,type,f,t+i*(step||0),dur,o,pk/(1+i*.4)));}
/* Every skin = a material (its tone, noise colour and a concept "tail"); every gun class = how that material is struck.
   So 사막 폭풍 pistol is a short sand flick while its sniper is a heavy hit with a long sand gust, and so on for every skin. */
const SKP={
  sand:{v:'triangle',f:520,n:['bandpass',1400,.8],tail:(t,o,k,L)=>gN(k,t,L,o,.22,'bandpass',900,.7,300)},
  obsidian:{v:'triangle',f:2200,n:['highpass',5000,1],tail:(t,o,k,L)=>{gO(k,'triangle',3300,t,L*.5,o,.1,.001,2400);gO(k,'sine',90,t,L*.6,o,.18,.002,55);}},
  blossom:{v:'sine',f:1760,n:['bandpass',3000,2],tail:(t,o,k,L)=>[2637,2093,3136].forEach((f,i)=>gO(k,'sine',f,t+i*L*.25,L*.5,o,.08))},
  frostbite:{v:'sine',f:3600,n:['highpass',7000,1],tail:(t,o,k,L)=>{gN(k,t,L,o,.14,'bandpass',9000,8);gO(k,'sine',5200,t,L*.6,o,.06,.001,7000);}},
  pulse:{v:'sawtooth',f:1500,n:['bandpass',2500,2],tail:(t,o,k,L)=>gO(k,'square',220,t,L*.7,o,.08,.002,80)},
  magma:{v:'sine',f:180,n:['lowpass',700,1],tail:(t,o,k,L)=>{gN(k,t,L,o,.22,'lowpass',500,1,200);gN(k,t+L*.2,L*.5,o,.1,'highpass',3000);}},
  void:{v:'sine',f:140,n:['lowpass',500,1],tail:(t,o,k,L)=>{gO(k,'sine',110,t,L,o,.35,.01,35);gO(k,'sawtooth',55,t,L*.8,o,.05,.02,30);}},
  voidfire:{v:'sine',f:130,n:['highpass',3000,1],tail:(t,o,k,L)=>{gO(k,'sine',100,t,L,o,.3,.01,35);gTrill(k,'sawtooth',220,t,L,o,.05,22);}},
  sf:{v:'square',f:2000,n:['highpass',6000,1],tail:(t,o,k,L)=>gO(k,'sine',4800,t,L*.4,o,.07)},
  celestial:{v:'sine',f:1568,n:['highpass',8000,1],tail:(t,o,k,L)=>{gChord(k,'sine',[2349,3136],t,L*.6,o,.1,.01);gTrill(k,'sine',2349,t,L,o,.08,30);}},
  gilded:{v:'triangle',f:1568,n:['highpass',6000,1],tail:(t,o,k,L)=>gChord(k,'triangle',[2349,3136],t,L*.7,o,.1,.02)},
  dragon:{v:'sawtooth',f:150,n:['bandpass',600,3],tail:(t,o,k,L)=>{gN(k,t,L,o,.2,'lowpass',400,1,150);gO(k,'sawtooth',90,t,L*.6,o,.1,.01,60);}},
  storm:{v:'sawtooth',f:2600,n:['highpass',4000,1],tail:(t,o,k,L)=>gN(k,t,L*1.3,o,.22,'lowpass',180)},
  toxic:{v:'sine',f:400,n:['bandpass',1200,4],tail:(t,o,k,L)=>[0,1,2].forEach(i=>gO(k,'sine',300+Math.random()*500,t+i*L*.3,L*.3,o,.1,.002,1200))},
  galaxy:{v:'sine',f:2600,n:['bandpass',5000,3],tail:(t,o,k,L)=>{gO(k,'sine',3000,t,L,o,.08,.002,700);gO(k,'triangle',5200,t+L*.3,L*.3,o,.05);}},
  crimson:{v:'sawtooth',f:200,n:['bandpass',900,6],tail:(t,o,k,L)=>gN(k,t,L,o,.18,'bandpass',700,8,300)},
  aurora:{v:'sine',f:2637,n:['bandpass',4000,3],tail:(t,o,k,L)=>{gO(k,'sine',3951,t,L,o,.06);gN(k,t,L,o,.1,'bandpass',4000,3,2000);}},
  ocean:{v:'sine',f:300,n:['lowpass',1200,1],tail:(t,o,k,L)=>[0,1].forEach(i=>gO(k,'sine',400+i*250,t+i*L*.35,L*.35,o,.12,.002,1500))},
  admin:{v:'triangle',f:1760,n:['highpass',5000,1],tail:(t,o,k,L)=>{gO(k,'sine',220,t,L*.5,o,.2,.002,80);gO(k,'triangle',2637,t+L*.2,L*.4,o,.06);}},
  champions:{v:'triangle',f:1975,n:['highpass',7000,1],tail:(t,o,k,L)=>{gChord(k,'triangle',[2960,3951],t,L*.6,o,.1,.015);gO(k,'sine',180,t,L*.5,o,.2,.002,70);}},
  halloween:{v:'sawtooth',f:330,n:['bandpass',500,4],tail:(t,o,k,L)=>gTrill(k,'triangle',220,t,L,o,.07,9)},
  jacko:{v:'sawtooth',f:260,n:['highpass',2500,1],tail:(t,o,k,L)=>{gN(k,t,L,o,.12,'bandpass',800,2);gO(k,'triangle',180,t,L*.7,o,.06,.01,120);}},
  holiday:{v:'triangle',f:2637,n:['bandpass',8000,6],tail:(t,o,k,L)=>[3136,3520,2637].forEach((f,i)=>gO(k,'sine',f,t+i*L*.25,L*.3,o,.06))}
};
// how each gun class strikes the material: [tone pitch x, tone len, noise len, tail len, extra]
const GART={
  pistol:  [1.4,.05,.03,.06,0],
  smg:     [1.7,.03,.02,0,0],
  rifle:   [1,.07,.05,.12,0],
  dmr:     [.9,.09,.06,.2,0],
  lmg:     [.8,.06,.04,.05,'sub'],
  shotgun: [.85,.08,.1,.22,'spread'],
  revolver:[.7,.12,.05,.32,'ring'],
  sniper:  [.5,.18,.08,.5,'sub']
};
function gStrike(P,t,o,k,cls){const A=GART[cls]||GART.rifle;const f=P.f*A[0];
  gO(k,P.v,f,t,A[1],o,.5,.001,f*.55);gN(k,t,A[2],o,.45,P.n[0],P.n[1],P.n[2]);
  if(A[4]==='spread'){gO(k,P.v,f*1.12,t+.005,A[1],o,.16,.002,f*.5);gO(k,P.v,f*.88,t+.01,A[1],o,.16,.002,f*.5);}
  if(A[4]==='ring')gChord(k,'sine',[f*2,f*3],t+.01,A[1]*1.5,o,.12,.008);
  if(A[4]==='sub')gO(k,'sine',110,t,A[1]*.7,o,.18,.002,70);
  if(A[3]&&P.tail)P.tail(t+.02,o,k,A[3]);}
const GS={};for(const id in SKP)GS[id]=null; // filled lazily by class, see gunLayer
function gClass(w){if(!w)return 'rifle';if(w.id==='hammer'||w.type==='revolver')return 'revolver';if(w.type==='marksman')return 'dmr';return GART[w.type]?w.type:'rifle';}
// bundle skins: each model sounds like what it looks like and how heavy it is
const GSM={
  celestial:{
    // LANCE: long bright rifle of light, a clean bell strike with a short shimmering ring
    lance:(t,o,k)=>{gChord(k,'sine',[1568,2349,3136],t,.14,o,.2,.008);gTrill(k,'sine',2349,t+.03,.3,o,.1,34);gN(k,t,.02,o,.3,'highpass',8000);},
    // WASP: small, quick SMG, tiny high chime that doesn't pile up when spraying
    wasp:(t,o,k)=>{gO(k,'sine',3520,t,.05,o,.14);gO(k,'triangle',5274,t+.006,.03,o,.06);},
    // HAMMER: heavy celestial revolver, a deep temple-bell hit with a long "뜨르르르릉" tremolo tail
    hammer:(t,o,k)=>{gO(k,'sine',196,t,.2,o,.45,.002,150);gChord(k,'sine',[784,1175,1568],t,.3,o,.2,.01);gTrill(k,'triangle',1175,t+.02,.55,o,.16,26);}
  },
  sf:{
    // SABER: sci-fi rifle, tight digital zap with a servo tick
    saber:(t,o,k)=>{gO(k,'square',2400,t,.07,o,.16,.001,320);gO(k,'sine',4800,t,.025,o,.1);gN(k,t+.02,.02,o,.2,'highpass',6000);},
    // BREAKER: chunky sci-fi shotgun, low synth slam plus crackle like a radio burst
    breaker:(t,o,k)=>{gO(k,'sawtooth',160,t,.18,o,.35,.002,55);gN(k,t,.12,o,.35,'bandpass',2200,1.5,700);gO(k,'square',1200,t+.03,.05,o,.08,.001,300);},
    // HAMMER (cheap SF pistol): thin pew with a bit of a buzz
    hammer:(t,o,k)=>{gO(k,'square',1800,t,.06,o,.14,.001,500);gO(k,'sawtooth',120,t,.04,o,.1,.002,70);}
  },
  voidfire:{lance:(t,o,k)=>{gO(k,'sine',110,t,.18,o,.55,.004,38);gO(k,'sawtooth',700,t,.07,o,.12,.002,180);gN(k,t+.02,.08,o,.3,'highpass',3000);gTrill(k,'sawtooth',220,t+.03,.25,o,.06,22);}}
};
/* 먼작귀: the whole shot is replaced by a toy sound that can't exist in real life. Soft, round and bouncy:
   only sine/triangle tones and soft noise, no sharp crack and no dull thud. Each gun gets its own toy. */
function gBus(vol,pan,verb){const o=AC.createGain();o.gain.value=vol;let out=o;
  if(AC.createDynamicsCompressor){const c=AC.createDynamicsCompressor();c.threshold.value=-20;c.knee.value=6;c.ratio.value=5;c.attack.value=.001;c.release.value=.12;const mk=AC.createGain();mk.gain.value=1.8;o.connect(c);c.connect(mk);out=mk;}
  if(AC.createStereoPanner){const p=AC.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,pan||0));out.connect(p);p.connect(master||AC.destination);}else out.connect(master||AC.destination);
  if(verb>0&&typeof ksBus==='function'){try{const sv=AC.createGain();sv.gain.value=verb;out.connect(sv);sv.connect(ksBus().send);}catch(e){}}
  setTimeout(()=>{try{o.disconnect();out.disconnect();}catch(e){}},1600);return o;}
// the punch every toy shot starts with: a fat rubbery "뽁" (pitch drops fast) and a clean pop click on top
// bright and bouncy, never a thud: pitch jumps UP (뿅!), a sparkle on top, a clean click; nothing below ~500 Hz
function ckPunch(k,t,o,big){const b=big?.85:1;gO(k,'sine',650*b,t,.05*(big?1.4:1),o,.95,.001,1900*b);gO(k,'triangle',1300*b,t,.035,o,.4,.001,2600*b);
  gO(k,'sine',2637,t+.03,.07,o,.22);gO(k,'sine',3951,t+.04,.06,o,.12);gN(k,t,.012,o,.4,'bandpass',4200,1.2);}
function gSlide(k,f1,f2,t,dur,o,pk){return gO(k,'sine',f1,t,dur,o,pk,.006,f2);}
const CKG={
  // pistol: a little soap bubble "퐁"
  pistol:(t,o,k)=>{ckPunch(k,t,o);gSlide(k,700,1500,t,.05,o,.5);gSlide(k,1500,900,t+.045,.06,o,.25);gN(k,t,.02,o,.08,'bandpass',2500,3);},
  // revolver (HAMMER): squeaky toy "삐익-" with a springy bounce back
  revolver:(t,o,k)=>{ckPunch(k,t,o,1);gO(k,'triangle',900,t,.08,o,.42,.004,1700);gO(k,'triangle',1700,t+.08,.06,o,.25,.004,1100);},
  // SMG: tiny "뿅" squeaks, short so a spray sounds like a music box running
  smg:(t,o,k)=>{const n=[1319,1568,1760,2093][(Math.random()*4)|0];gO(k,'sine',800,t,.035,o,.75,.001,2000);gN(k,t,.01,o,.35,'bandpass',4200,1.2);gSlide(k,n*.6,n,t+.01,.04,o,.45);gO(k,'sine',n*2,t+.015,.03,o,.08);},
  // rifle (LANCE = 우사기): springy "뾰잉!" with a cheerful pitch jump
  rifle:(t,o,k)=>{ckPunch(k,t,o);gSlide(k,500,1300,t,.05,o,.55);gO(k,'triangle',1300,t+.05,.09,o,.22,.004,1950);gTrill(k,'sine',1950,t+.06,.12,o,.08,24);},
  dmr:(t,o,k)=>{ckPunch(k,t,o,1);gSlide(k,420,1100,t,.06,o,.5);gO(k,'triangle',1650,t+.06,.1,o,.2,.004,1320);},
  // shotgun: party popper "팡!" with confetti sparkles falling after it
  shotgun:(t,o,k)=>{ckPunch(k,t,o,1);gN(k,t,.07,o,.25,'bandpass',1800,1.2,900);[2637,3136,2349,3520].forEach((f,i)=>gO(k,'sine',f,t+.04+i*.035,.05,o,.1));},
  // LMG / VIPER: toy drum "통통" so a long spray stays cute
  lmg:(t,o,k)=>{ckPunch(k,t,o);gSlide(k,900,600,t,.05,o,.35);gO(k,'triangle',640,t,.03,o,.12);},
  // sniper: big cork "뿌웅~!" and a slide whistle flying up after it
  sniper:(t,o,k)=>{ckPunch(k,t,o,1);gSlide(k,700,320,t,.1,o,.55);gN(k,t,.05,o,.25,'bandpass',1200,2);gSlide(k,600,2400,t+.06,.28,o,.2);gO(k,'sine',2400,t+.34,.12,o,.08);},
  // knife-like or unknown: plain soft "뽁"
  def:(t,o,k)=>{ckPunch(k,t,o);gSlide(k,500,1000,t,.05,o,.4);}
};
function ckShot(w,vol,pan){if(!AC||vol<.02)return false;const ty=w.id==='hammer'||w.type==='revolver'?'revolver':w.type;const f=CKG[ty]||CKG.def;
  const h=gWeight(w),k={h,p:1.1-.2*h,d:.85+.45*h,wid:w.id};const t=AC.currentTime;
  // COIL charge release: the cork and whistle get bigger
  const rate=w.rate||5;const o2=gBus(Math.min(1,vol)*1.25*(rate>9?.8:1),pan,0);
  f(t,o2,k);return true;}
/* 천공: the whole shot is replaced by a heavenly one, like 먼작귀 got its toy sounds. Still a real hit: a bright crack and a firm
   mid punch up front (nothing muddy), then each gun's own bells: LANCE a clean ringing chord, WASP a quick chime that stays clean
   in a spray, HAMMER a temple bell with a long "뜨르르르릉" shimmer. */
const CELG={
  lance:(t,o,k)=>{gN(k,t,.03,o,.9,'highpass',2600);gN(k,t,.05,o,.5,'bandpass',5200,1.4);gO(k,'sine',620,t,.07,o,.7,.001,300);
    gChord(k,'sine',[1568,2349,3136],t+.004,.22,o,.42,.006);gTrill(k,'sine',2349,t+.03,.32,o,.2,32);gN(k,t+.02,.18,o,.18,'bandpass',9000,4);},
  wasp:(t,o,k)=>{gN(k,t,.02,o,.75,'highpass',3200);gO(k,'sine',760,t,.04,o,.55,.001,380);gO(k,'sine',3520,t+.003,.07,o,.3);gO(k,'triangle',5274,t+.008,.04,o,.14);},
  hammer:(t,o,k)=>{gN(k,t,.04,o,1,'highpass',2200);gN(k,t,.08,o,.55,'bandpass',4200,1.2);gO(k,'sine',440,t,.12,o,.85,.001,210);
    gChord(k,'sine',[784,1175,1568,2349],t+.006,.55,o,.38,.008);gTrill(k,'triangle',1175,t+.04,.8,o,.26,26);gTrill(k,'sine',2349,t+.06,.6,o,.12,31);},
  def:(t,o,k)=>{gN(k,t,.03,o,.85,'highpass',2600);gO(k,'sine',560,t,.07,o,.65,.001,280);gChord(k,'sine',[1568,2349],t+.004,.2,o,.35,.006);gTrill(k,'sine',2093,t+.03,.25,o,.15,30);}
};
/* 챔피언: the best skin gets the best shot. Whole shot replaced: a tight bright crack, a firm punch sized to the gun, then a
   golden trophy ring (metal fifth + sparkle air) — like a cup struck. LANCE (the champion model) adds a short winner's chord. */
function chStrike(t,o,k,big){const h=k.h;
  gN(k,t,.025+.02*h,o,.65,'highpass',3000);gN(k,t,.04,o,.5,'bandpass',1800,1.1);           // crack
  gO(k,'sine',800-250*h,t,.05+.05*h,o,.8,.001,220-60*h);gO(k,'triangle',1500,t,.025,o,.3,.001,500); // punch
  gO(k,'sine',175-40*h,t,.06+.09*h,o,.6+.4*h,.002,100);                                   // weight (more on heavy guns)
  gO(k,'triangle',2960,t+.006,.12+.2*h,o,.2,.001);gO(k,'triangle',4440,t+.01,.09+.15*h,o,.12,.001); // golden ring, a fifth
  gN(k,t+.02,.1+.25*h,o,.12+.1*h,'bandpass',8000,3);                                       // sparkle air
  if(big){gChord(k,'triangle',[1975,2489,2960],t+.015,.25+.25*h,o,.16,.012);gTrill(k,'sine',3951,t+.04,.22+.2*h,o,.07,34);}}
function chShot(w,vol,pan){if(!AC||vol<.02)return false;const h=gWeight(w),k={h,p:1,d:1,wid:w.id};const rate=w.rate||5;
  const o=gBus(Math.min(1,vol)*.55*(rate>9?.8:1),pan,0);chStrike(AC.currentTime,o,k,w.id==='lance'||w.type==='sniper');return true;}
// hold-envelope voices: attack, flat hold, then release (for sustained hums and chords)
function hEnv(g,t,a,hold,rel,pk){g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,pk),t+a);g.gain.setValueAtTime(Math.max(.0002,pk),t+a+hold);g.gain.exponentialRampToValueAtTime(.0001,t+a+hold+rel);}
function hOsc(type,f,t,a,hold,rel,o,pk,f2,lp){const s=AC.createOscillator(),g=AC.createGain();s.type=type;s.frequency.setValueAtTime(f,t);if(f2)s.frequency.exponentialRampToValueAtTime(f2,t+a+hold+rel);hEnv(g,t,a,hold,rel,pk);
  if(lp){const fl=AC.createBiquadFilter();fl.type='lowpass';fl.frequency.value=lp;s.connect(fl);fl.connect(g);}else s.connect(g);g.connect(o);s.start(t);s.stop(t+a+hold+rel+.05);return s;}
function hNoise(t,a,hold,rel,o,pk,type,f,q,f2){const s=AC.createBufferSource();s.buffer=noiseBuf;s.loop=true;const fl=AC.createBiquadFilter();fl.type=type||'bandpass';fl.frequency.setValueAtTime(f,t);if(f2)fl.frequency.exponentialRampToValueAtTime(f2,t+a+hold+rel);fl.Q.value=q||1;
  const g=AC.createGain();hEnv(g,t,a,hold,rel,pk);s.connect(fl);fl.connect(g);g.connect(o);s.start(t,Math.random()*.3);s.stop(t+a+hold+rel+.05);return s;}
function lowBus(vol,pan,verb,hp){const o=AC.createGain();o.gain.value=vol;const f=AC.createBiquadFilter();f.type='highpass';f.frequency.value=hp||35;const c=AC.createDynamicsCompressor();c.threshold.value=-12;c.knee.value=6;c.ratio.value=4;c.attack.value=.002;c.release.value=.15;
  o.connect(f);f.connect(c);let out=c;if(AC.createStereoPanner){const p=AC.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,pan||0));c.connect(p);out=p;}out.connect(master||AC.destination);
  if(verb>0&&typeof ksBus==='function'){try{const sv=AC.createGain();sv.gain.value=verb;c.connect(sv);sv.connect(ksBus().send);}catch(e){}}setTimeout(()=>{try{o.disconnect();}catch(e){}},4000);return o;}
// 정찰자 rifle shot (synthesised from scratch): punchy and clean, no sandy hiss. Noise only for a 10 ms snap; the rest is tonal:
// a crisp click, a round punch, a clean 60 Hz hum that swells in, holds ~90 ms and cuts off, and a tiny metallic ring from the action.
function scoutShot(w,vol,pan){if(!AC||vol<.02)return false;const h=gWeight(w),t=AC.currentTime,p=1.08-h*.16;
  const o=lowBus(Math.min(1,vol)*((w.rate||5)>9?.52:.6),pan,.07);
  hNoise(t,.001,.004,.012,o,.7,'bandpass',4200,1);hNoise(t,.001,.003,.01,o,.45,'bandpass',8500,1.2);              // 10 ms snap
  hOsc('square',2400*p,t,.001,.003,.01,o,.1,1600*p);hOsc('triangle',3600*p,t,.001,.002,.008,o,.12);                // click
  hOsc('triangle',260*p,t+.002,.003,.025,.05,o,.42,150*p);hOsc('sine',135*p,t+.003,.004,.025,.05,o,.5,70*p);       // punch
  const hh=(w.rate||5)>9?.055:.08;hOsc('sine',60*p,t+.01,.03,hh,.025,o,1.0,54*p);hOsc('sine',120*p,t+.012,.02,.05,.03,o,.14,108*p);               // hum
  hOsc('sine',2210*p,t+.018,.002,.01,.08,kxPan(o,.2),.05);hOsc('sine',3310*p,t+.02,.002,.008,.06,kxPan(o,-.2),.035); // metal ring
  return true;}
function celShot(w,vol,pan){if(!AC||vol<.02)return false;const f=CELG[w.id]||CELG.def;const h=gWeight(w),k={h,p:1,d:1,wid:w.id};
  const rate=w.rate||5;const o=gBus(Math.min(1,vol)*.7*(rate>9?.8:1),pan,0);f(AC.currentTime,o,k);return true;}
function gunLayer(id,w,vol,pan){if(!AC||vol<.03||!id)return false;const wid=w&&w.id;const P=SKP[id];const f=(GSM[id]&&GSM[id][wid])||(P&&((t,o,k)=>gStrike(P,t,o,k,gClass(w))));if(!f)return false;
  const h=gWeight(w),k={h,p:1.25-.45*h,d:.75+.8*h,wid};const t=AC.currentTime;
  // fast guns get a quieter layer so a spray doesn't turn into noise
  const rate=w&&w.rate||5;const o2=gBus(Math.min(1,vol)*1.05*(rate>9?.7:rate>6?.85:1)*(.85+.3*h),pan,0);
  f(t,o2,k);return true;}
/* ---------- kill sound engine v3 ----------
   Built after measuring the old sounds offline: a third of their energy sat under 150 Hz (a pitch-dropping sub on
   every kill, a 120->32 Hz boom on the ace), so they came out dull and muddy. Now every kill goes through a bus that
   cuts the mud, glues it with a compressor and adds the skin's own space (reverb / echo), and the sound itself is a
   bright transient + the skin's instrument on a rising melody + the skin's signature texture.
   Kill 1..4 grow (harmony, pickup notes, riser); kill 5 (ace) plays the skin's own phrase into a big final chord. */
function kxBus(vol,rv,dl){const i=AC.createGain();i.gain.value=vol;const hp=AC.createBiquadFilter();hp.type='highpass';hp.frequency.value=140;hp.Q.value=.6;
  const sh=AC.createBiquadFilter();sh.type='highshelf';sh.frequency.value=3500;sh.gain.value=3;
  const c=AC.createDynamicsCompressor();c.threshold.value=-16;c.knee.value=8;c.ratio.value=4;c.attack.value=.002;c.release.value=.18;
  const mk=AC.createGain();mk.gain.value=.8;i.connect(hp);hp.connect(sh);sh.connect(c);c.connect(mk);mk.connect(master||AC.destination);
  if(rv>0){const s=AC.createGain();s.gain.value=rv;sh.connect(s);s.connect(ksBus().send);}
  if(dl){ // stereo ping-pong echo
    const sg=AC.createGain();sg.gain.value=dl[1];const dL=AC.createDelay(1.5),dR=AC.createDelay(1.5),fb=AC.createGain(),lp=AC.createBiquadFilter();dL.delayTime.value=dl[0];dR.delayTime.value=dl[0];fb.gain.value=dl[2]||.35;lp.type='lowpass';lp.frequency.value=5000;
    const pL=AC.createStereoPanner(),pR=AC.createStereoPanner();pL.pan.value=-.7;pR.pan.value=.7;sh.connect(sg);sg.connect(dL);dL.connect(pL);dL.connect(dR);dR.connect(pR);dR.connect(lp);lp.connect(fb);fb.connect(dL);pL.connect(mk);pR.connect(mk);
    setTimeout(()=>{try{fb.disconnect();}catch(e){}},6000);}
  return i;}
function kxPan(o,p){if(!AC.createStereoPanner)return o;const s=AC.createStereoPanner();s.pan.value=p;s.connect(o);return s;}
const kxN=(r,s)=>r*Math.pow(2,s/12);
// ---- instruments (f, start, length, level, out) ----
const KXV={
  bell:(f,t,d,v,o)=>{const m=AC.createOscillator(),mg=AC.createGain();m.frequency.value=f*3.5;mg.gain.setValueAtTime(f*1.6,t);mg.gain.exponentialRampToValueAtTime(f*.05,t+d);const c=ksOsc('sine',f,t,d*1.8,o,v,.002);m.connect(mg);mg.connect(c.frequency);m.start(t);m.stop(t+d*1.9);ksOsc('sine',f*2.01,t,d*.7,kxPan(o,.3),v*.3,.002);ksOsc('sine',f*3.98,t,d*.3,kxPan(o,-.3),v*.12,.001);},
  crystal:(f,t,d,v,o)=>{ksOsc('sine',f,t,d*1.4,kxPan(o,-.15),v,.002);ksOsc('sine',f*2.004,t,d*.9,kxPan(o,.25),v*.45,.001);ksOsc('sine',f*4.07,t,d*.45,kxPan(o,-.3),v*.22,.001);ksOsc('sine',f*6.2,t,d*.22,kxPan(o,.35),v*.12,.001);},
  mallet:(f,t,d,v,o)=>{ksOsc('sine',f,t,d,o,v,.001);ksOsc('sine',f*4,t,d*.18,o,v*.35,.001);ksOsc('sine',f*10,t,.025,o,v*.15,.001);},
  pluck:(f,t,d,v,o)=>{const fl=AC.createBiquadFilter();fl.type='lowpass';fl.Q.value=1.2;fl.frequency.setValueAtTime(f*9,t);fl.frequency.exponentialRampToValueAtTime(f*1.6,t+d*.7);fl.connect(o);ksOsc('sawtooth',f,t,d,kxPan(fl,-.12),v*.55,.001);ksOsc('sawtooth',f*1.006,t,d,kxPan(fl,.12),v*.45,.001);ksOsc('triangle',f*2,t,d*.4,o,v*.2,.001);},
  koto:(f,t,d,v,o)=>{const os=ksOsc('triangle',f*1.03,t,d*1.2,o,v,.001);os.frequency.setValueAtTime(f*1.03,t);os.frequency.exponentialRampToValueAtTime(f,t+.06);const fl=AC.createBiquadFilter();fl.type='lowpass';fl.frequency.setValueAtTime(f*7,t);fl.frequency.exponentialRampToValueAtTime(f*2,t+d*.5);fl.connect(o);ksOsc('sawtooth',f,t,d*.6,fl,v*.35,.001);ksNoise(t,.02,o,v*.4,'highpass',4000);},
  saw:(f,t,d,v,o)=>{const fl=AC.createBiquadFilter();fl.type='lowpass';fl.Q.value=.8;fl.frequency.setValueAtTime(Math.min(12000,f*12),t);fl.frequency.exponentialRampToValueAtTime(f*2.2,t+d);fl.connect(o);[-14,-6,0,6,14].forEach((dt,i)=>{const os=ksOsc('sawtooth',f,t,d,kxPan(fl,(i-2)*.35),v*.26,.003);os.detune.value=dt;});ksOsc('square',f/2,t,d*.6,fl,v*.15,.003);},
  pad:(f,t,d,v,o)=>{[[-.5,-8],[.5,8],[0,0]].forEach(([p,dt])=>{const os=ksOsc('triangle',f,t,d*1.6,kxPan(o,p),v*.45,.05);os.detune.value=dt;const l=AC.createOscillator(),lg=AC.createGain();l.frequency.value=5.2;lg.gain.value=9;l.connect(lg);lg.connect(os.detune);l.start(t);l.stop(t+d*1.7);});ksOsc('sine',f*2,t,d,o,v*.18,.04);},
  choir:(f,t,d,v,o)=>{[[800,4],[1200,5],[2700,6]].forEach(([ff,q],k)=>{const fl=AC.createBiquadFilter();fl.type='bandpass';fl.frequency.value=ff;fl.Q.value=q;fl.connect(kxPan(o,(k-1)*.5));[-7,7].forEach(dt=>{const os=ksOsc('sawtooth',f,t,d*1.5,fl,v*.9,.06);os.detune.value=dt;});});ksOsc('triangle',f,t,d*1.4,o,v*.35,.05);},
  brass:(f,t,d,v,o)=>{const fl=AC.createBiquadFilter();fl.type='lowpass';fl.Q.value=1.5;fl.frequency.setValueAtTime(f*1.5,t);fl.frequency.linearRampToValueAtTime(f*7,t+.05);fl.frequency.exponentialRampToValueAtTime(f*3,t+d);fl.connect(o);[-6,6].forEach((dt,i)=>{const os=ksOsc('sawtooth',f,t,d,kxPan(fl,i?.25:-.25),v*.5,.015);os.detune.value=dt;});},
  chip:(f,t,d,v,o)=>{ksOsc('square',f,t,Math.min(d,.12),kxPan(o,-.1),v*.45,.001);ksOsc('square',f*2,t+.04,Math.min(d,.1),kxPan(o,.2),v*.25,.001);ksOsc('triangle',f/2,t,Math.min(d,.14),o,v*.3,.001);},
  organ:(f,t,d,v,o)=>{[[1,1],[2,.5],[3,.3],[4,.22],[6,.1]].forEach(([h,a],i)=>ksOsc('sine',f*h,t,d,kxPan(o,(i%2?.2:-.2)),v*a,.01));},
  theremin:(f,t,d,v,o)=>{const os=ksOsc('sine',f*.94,t,d*1.3,o,v,.04);os.frequency.setValueAtTime(f*.94,t);os.frequency.exponentialRampToValueAtTime(f,t+.09);const l=AC.createOscillator(),lg=AC.createGain();l.frequency.value=6.5;lg.gain.value=22;l.connect(lg);lg.connect(os.detune);l.start(t);l.stop(t+d*1.4);ksOsc('sine',f*2,t,d,o,v*.12,.04);},
  sonar:(f,t,d,v,o)=>{ksOsc('sine',f,t,d*2,o,v,.002);ksOsc('sine',f*1.5,t,d*.8,kxPan(o,.3),v*.15,.002);},
  toy:(f,t,d,v,o)=>{ksOsc('sine',f,t,d,o,v,.001);ksOsc('triangle',f*2,t,d*.3,o,v*.25,.001);ksOsc('sine',f*3,t,.04,o,v*.15,.001);const s=ksOsc('sine',f*.5,t,.06,o,v*.4,.001,f*1.5);}
};
// ---- textures (start, out, level) ----
const kxT0=t=>Math.max(t,AC.currentTime+.001);
const KXT={
  shing:(t,o,v)=>{ksNoise(t,.09,kxPan(o,-.2),v*.5,'highpass',7000);ksNoise(t,.05,kxPan(o,.2),v*.4,'bandpass',11000,2);},
  click:(t,o,v)=>ksNoise(t,.012,o,v*.8,'highpass',3000),
  swoosh:(t,o,v)=>ksNoise(t,.35,o,v*.35,'bandpass',700,2.5,6000),
  riser:(t,o,v,L)=>{L=L||.3;const s=AC.createBufferSource();s.buffer=noiseBuf;s.loop=true;const f=AC.createBiquadFilter();f.type='bandpass';f.Q.value=3;f.frequency.setValueAtTime(600,t);f.frequency.exponentialRampToValueAtTime(7000,t+L);const g=AC.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v*.4,t+L);g.gain.exponentialRampToValueAtTime(.0001,t+L+.05);s.connect(f);f.connect(g);g.connect(o);s.start(t);s.stop(t+L+.1);},
  sand:(t,o,v)=>{ksNoise(t,.4,kxPan(o,-.4),v*.4,'bandpass',1800,1.6,5200);ksNoise(t+.05,.35,kxPan(o,.4),v*.3,'bandpass',2600,2,6500);for(let i=0;i<6;i++)ksNoise(t+.03+i*.05+Math.random()*.03,.012,kxPan(o,Math.random()*1.4-.7),v*.35,'highpass',6000);},
  fire:(t,o,v)=>{for(let i=0;i<9;i++)ksNoise(t+i*.035+Math.random()*.03,.015,kxPan(o,Math.random()*1.4-.7),v*.55,'bandpass',2500+Math.random()*4000,3);ksNoise(t,.45,o,v*.3,'bandpass',1200,.8,3500);},
  ice:(t,o,v)=>{for(let i=0;i<5;i++)ksOsc('sine',4200+Math.random()*4000,t+i*.03,.16,kxPan(o,Math.random()*1.6-.8),v*.22,.001);ksNoise(t,.03,o,v*.55,'highpass',7000);ksNoise(t+.02,.25,o,v*.18,'bandpass',9000,6);},
  zap:(t,o,v)=>{ksOsc('sawtooth',3200,t,.16,kxPan(o,-.3),v*.28,.001,260);ksOsc('square',1600,t+.01,.12,kxPan(o,.3),v*.15,.001,4000);ksNoise(t,.04,o,v*.4,'highpass',5000);},
  thunder:(t,o,v)=>{ksNoise(t,.05,o,v*.9,'highpass',2500);ksNoise(t+.01,.12,kxPan(o,-.5),v*.5,'bandpass',3500,1);ksNoise(t+.04,.9,o,v*.45,'bandpass',260,.7,160);},
  bubble:(t,o,v)=>{for(let i=0;i<5;i++)ksOsc('sine',500+Math.random()*700,t+i*.045,.07,kxPan(o,Math.random()*1.4-.7),v*.32,.002,1600+Math.random()*800);},
  suck:(t,o,v)=>{const t0=kxT0(t-.22);const s=AC.createBufferSource();s.buffer=noiseBuf;s.loop=true;const f=AC.createBiquadFilter();f.type='bandpass';f.Q.value=2;f.frequency.setValueAtTime(5000,t0);f.frequency.exponentialRampToValueAtTime(400,t);const g=AC.createGain();g.gain.setValueAtTime(.0001,t0);g.gain.exponentialRampToValueAtTime(v*.5,t);g.gain.setValueAtTime(.0001,t+.01);s.connect(f);f.connect(g);g.connect(o);s.start(t0);s.stop(t+.05);ksOsc('sine',280,t,.5,o,v*.35,.003,180);},
  whisper:(t,o,v)=>{ksNoise(t,.5,kxPan(o,-.5),v*.3,'bandpass',2400,5,1200);ksNoise(t+.08,.45,kxPan(o,.5),v*.25,'bandpass',3300,6,1600);},
  blade:(t,o,v)=>{ksOsc('triangle',2950,t,.4,kxPan(o,-.3),v*.18,.001);ksOsc('triangle',4410,t,.3,kxPan(o,.3),v*.12,.001);ksNoise(t,.12,o,v*.5,'bandpass',6000,2,9000);},
  coins:(t,o,v)=>{for(let i=0;i<6;i++){const f=3000+Math.random()*2500,tt=t+i*.04+Math.random()*.02,p=Math.random()*1.4-.7;ksOsc('triangle',f,tt,.12,kxPan(o,p),v*.15,.001);ksOsc('sine',f*1.48,tt,.08,kxPan(o,p),v*.08,.001);}},
  gong:(t,o,v)=>{[[220,1,1.6],[220*2.43,.5,1.1],[220*3.97,.3,.7],[220*5.3,.15,.5]].forEach(([f,a,d],i)=>ksOsc('sine',f,t,d,kxPan(o,i%2?.3:-.3),v*.35*a,.004));},
  roar:(t,o,v)=>{const fl=AC.createBiquadFilter();fl.type='bandpass';fl.frequency.setValueAtTime(700,t);fl.frequency.exponentialRampToValueAtTime(1400,t+.15);fl.frequency.exponentialRampToValueAtTime(500,t+.5);fl.Q.value=1.2;fl.connect(o);const os=ksOsc('sawtooth',180,t,.5,fl,v*.5,.02,120);const l=AC.createOscillator(),lg=AC.createGain();l.frequency.value=32;lg.gain.value=40;l.connect(lg);lg.connect(os.frequency);l.start(t);l.stop(t+.55);ksNoise(t,.45,fl,v*.3,'bandpass',900,1);},
  squelch:(t,o,v)=>{const fl=AC.createBiquadFilter();fl.type='lowpass';fl.Q.value=9;fl.frequency.setValueAtTime(300,t);fl.frequency.exponentialRampToValueAtTime(3500,t+.08);fl.frequency.exponentialRampToValueAtTime(400,t+.3);fl.connect(o);ksOsc('sawtooth',160,t,.3,fl,v*.4,.003);},
  sparkle:(t,o,v)=>{for(let i=0;i<6;i++)ksOsc('sine',2400+i*420+Math.random()*200,t+.02+i*.035,.2,kxPan(o,(i%2?.6:-.6)),v*.15,.001);},
  wind:(t,o,v)=>ksNoise(t,.6,o,v*.3,'bandpass',900,3,3200),
  petals:(t,o,v)=>{[2637,3136,3520,4186].forEach((f,i)=>ksOsc('sine',f,t+.05+i*.06,.25,kxPan(o,i%2?.5:-.5),v*.12,.002));ksNoise(t,.5,o,v*.15,'bandpass',1500,2,3500);},
  ping:(t,o,v)=>{ksOsc('sine',1975,t,.9,o,v*.3,.002);},
  radio:(t,o,v)=>{ksNoise(t,.008,o,v*.7,'highpass',4000);for(let i=0;i<4;i++)ksNoise(t+.01+i*.018,.01,o,v*.35,'bandpass',2200,2);},
  jingle:(t,o,v)=>{for(let i=0;i<8;i++)ksNoise(t+i*.028+Math.random()*.01,.05,kxPan(o,i%2?.5:-.5),v*.3,'bandpass',7000+Math.random()*3500,9);},
  squeak:(t,o,v)=>{ksOsc('sine',1300,t,.08,o,v*.3,.002,2600);ksOsc('sine',2200,t+.07,.07,o,v*.22,.002,3200);},
  glitch:(t,o,v)=>{for(let i=0;i<5;i++)ksOsc('square',[880,1760,660,1320,2640][i],t+i*.022,.018,kxPan(o,i%2?.6:-.6),v*.18,.001);ksNoise(t,.06,o,v*.3,'bandpass',3000,4);},
  crown:(t,o,v)=>{ksOsc('triangle',1568,t,.5,kxPan(o,-.3),v*.12,.002);ksOsc('triangle',2349,t+.03,.45,kxPan(o,.3),v*.1,.002);ksOsc('triangle',3136,t+.06,.4,o,v*.08,.002);}
};
/* recipe: v instrument, r root Hz, q 5 rising notes (semitones, kill 1..5), h harmony interval added from kill 2,
   pre texture just before the note, tx textures with it, rv reverb, dl [echo time, send, feedback], d note length,
   ace: {n phrase (semitones), st step, v instrument, ch final chord, tx textures, d final length} */
const KXR={
  default:{v:'mallet',r:784,q:[0,2,4,7,12],h:7,tx:['click'],rv:.18,d:.35,ace:{n:[0,4,7,12],st:.08,ch:[0,4,7,12],tx:['shing']}},
  sand:{v:'koto',r:466,q:[0,1,4,5,7],h:7,tx:['sand'],rv:.25,dl:[.16,.18,.3],d:.45,ace:{n:[0,1,4,5,7,8,11,12],st:.06,ch:[0,4,7,12],tx:['sand','swoosh']}},
  obsidian:{v:'crystal',r:740,q:[0,3,7,10,12],h:-5,tx:['blade','click'],rv:.32,d:.5,ace:{n:[12,10,7,3,7,12,15],st:.06,ch:[0,3,7,12,15],tx:['blade','shing']}},
  blossom:{v:'koto',r:659,q:[0,2,3,7,8],h:-5,tx:['petals'],rv:.42,dl:[.22,.2,.3],d:.55,ace:{n:[0,2,3,7,8,12,14,15],st:.07,ch:[0,7,12,15],tx:['petals','wind']}},
  frostbite:{v:'crystal',r:1047,q:[0,4,6,11,12],h:7,tx:['ice'],rv:.5,dl:[.12,.15,.25],d:.6,ace:{n:[0,4,6,11,12,16,18,23],st:.05,ch:[0,4,7,11,14],tx:['ice','shing']}},
  pulse:{v:'saw',r:440,q:[0,3,5,7,10],h:7,tx:['glitch'],rv:.22,dl:[.125,.25,.35],d:.28,ace:{n:[0,3,7,10,12,15,19,22],st:.055,ch:[0,3,7,10,12],tx:['zap','riser']}},
  magma:{v:'brass',r:330,q:[0,3,5,7,10],h:7,tx:['fire'],rv:.3,d:.45,ace:{n:[0,3,5,7,10,12],st:.075,ch:[0,7,12,15],tx:['fire','roar']}},
  void:{v:'pad',r:294,q:[0,3,6,7,10],h:-12,pre:'suck',tx:['click'],rv:.65,d:.6,ace:{n:[0,3,6,7,10,12],st:.09,ch:[0,3,7,12],tx:['suck','whisper'],v:'choir'}},
  voidfire:{v:'choir',r:330,q:[0,1,5,7,8],h:-12,pre:'suck',tx:['fire'],rv:.6,d:.55,ace:{n:[0,1,5,7,8,12],st:.08,ch:[0,7,12,13],tx:['fire','suck']}},
  demon:{v:'choir',r:262,q:[0,1,5,6,7],h:7,tx:['blade','whisper'],rv:.6,d:.6,ace:{n:[0,1,5,6,7,12,13],st:.08,ch:[0,6,7,12],tx:['blade','whisper','riser']}},
  sf:{v:'chip',r:523,q:[0,7,12,14,19],h:12,tx:['radio','glitch'],rv:.15,dl:[.09,.22,.3],d:.18,ace:{n:[0,7,12,19,24,19,24],st:.05,ch:[0,7,12,19,24],tx:['zap','radio']}},
  celestial:{v:'bell',r:784,q:[0,4,6,7,11],h:7,tx:['sparkle'],rv:.62,dl:[.2,.18,.35],d:.75,ace:{n:[0,4,7,11,12,16,19,23],st:.065,ch:[0,4,7,11,14,19],tx:['sparkle','shing'],v:'bell'}},
  gilded:{v:'bell',r:880,q:[0,4,7,9,12],h:7,tx:['coins'],rv:.45,d:.6,ace:{n:[0,4,7,12,16,19],st:.07,ch:[0,4,7,12,16],tx:['coins','crown'],v:'brass'}},
  dragon:{v:'brass',r:392,q:[0,2,4,7,9],h:7,pre:'',tx:['gong'],rv:.45,d:.5,ace:{n:[0,2,4,7,9,12,14],st:.07,ch:[0,7,12,16],tx:['roar','gong']}},
  storm:{v:'saw',r:494,q:[0,2,5,7,10],h:7,tx:['zap'],rv:.38,d:.32,ace:{n:[0,5,7,10,12,17,19],st:.055,ch:[0,5,7,12],tx:['thunder','zap']}},
  toxic:{v:'pluck',r:415,q:[0,3,6,7,10],h:6,tx:['bubble','squelch'],rv:.3,d:.35,ace:{n:[0,3,6,7,10,12,15],st:.06,ch:[0,3,6,10],tx:['bubble','squelch']}},
  galaxy:{v:'crystal',r:880,q:[0,2,4,7,9],h:7,tx:['sparkle'],rv:.68,dl:[.18,.25,.4],d:.7,ace:{n:[0,4,7,9,12,16,19,21],st:.06,ch:[0,4,7,9,14],tx:['sparkle','riser']}},
  crimson:{v:'theremin',r:523,q:[0,3,7,8,10],h:-5,tx:['whisper'],rv:.6,d:.55,ace:{n:[0,3,7,8,7,3,12],st:.085,ch:[0,3,7,12],tx:['whisper','blade']}},
  aurora:{v:'pad',r:659,q:[0,4,6,7,11],h:7,tx:['wind','sparkle'],rv:.66,dl:[.24,.2,.35],d:.75,ace:{n:[0,4,6,11,14,16,18,23],st:.07,ch:[0,4,7,11,14],tx:['sparkle','wind'],v:'bell'}},
  ocean:{v:'sonar',r:988,q:[0,2,4,7,9],h:-12,tx:['bubble'],rv:.5,dl:[.32,.32,.45],d:.5,ace:{n:[0,4,7,12,7,12],st:.09,ch:[0,7,12],tx:['bubble','ping']}},
  admin:{v:'brass',r:523,q:[0,4,7,9,12],h:7,tx:['crown','click'],rv:.48,d:.5,ace:{n:[0,4,7,12,16,19,24],st:.07,ch:[0,4,7,12,16,19],tx:['crown','shing'],v:'brass'}},
  champions:{v:'bell',r:587,q:[0,4,7,9,12],h:7,tx:['crown','shing'],rv:.55,d:.6,ace:{n:[0,4,7,12,16,19,24],st:.07,ch:[0,4,7,12,16,19],tx:['crown','shing','coins'],v:'brass'}},
  halloween:{v:'organ',r:392,q:[0,3,6,7,10],h:-12,tx:['whisper'],rv:.55,d:.5,ace:{n:[0,3,6,7,6,3,0,12],st:.075,ch:[0,3,6,12],tx:['whisper'],v:'theremin'}},
  jacko:{v:'theremin',r:440,q:[0,1,5,7,8],h:-12,tx:['fire','whisper'],rv:.5,d:.45,ace:{n:[0,1,5,7,8,7,12],st:.07,ch:[0,7,12,13],tx:['fire','whisper']}},
  holiday:{v:'bell',r:784,q:[0,2,4,7,12],h:7,tx:['jingle'],rv:.48,d:.55,ace:{n:[7,4,7,9,7,4,2,0],st:.09,ch:[0,4,7,12],tx:['jingle','sparkle'],v:'mallet'}},
  chiikawa:{v:'toy',r:880,q:[0,2,4,7,12],h:12,tx:['squeak'],rv:.25,d:.3,ace:{n:[0,4,7,12,7,12,16],st:.07,ch:[0,4,7,12],tx:['squeak','sparkle'],v:'mallet'}},
  hunter:{tac:1}
};
// 정찰자: military HUD. A radio key-up click, a crisp two-tone confirm chirp that climbs per kill, a short squelch tail.
function kxTac(n,out,t){ // 정찰자 kill (synthesised): a busy 0.35 s burst of short synth notes over a thump and static, then an open-fifth chord (root, fifth, octave, twelfth) that rings ~1 s; everything climbs per kill
  const step=Math.min(n,5)-1,o=lowBus(.85,0,.2),up=[1,1.122,1.26,1.335,1.498][step],root=392*up;
  hOsc('sine',96,t,.004,.06,.3,o,.9,58);hOsc('sine',90,t+.02,.03,.3,.5,o,.4,84);
  hNoise(t,.002,.03,.45,o,.4,'highpass',6500,.6);hNoise(t+.01,.02,.2,.25,o,.22,'bandpass',4800,.7);
  // the flurry: eight quick notes that tumble around and climb into the chord (an original figure, transposed per kill)
  const fig=[262,349,294,440,330,523,392,587];
  fig.forEach((f,k)=>{const tt=t+.015+k*.04,ff=f*up;hOsc('sawtooth',ff,tt,.003,.03,.08,kxPan(o,k%2?.25:-.25),.3,0,ff*5);hOsc('square',ff*.5,tt,.003,.025,.06,o,.12,0,ff*3);hOsc('sine',ff*2,tt,.002,.02,.06,o,.08);});
  hNoise(t+.03,.02,.22,.1,o,.12,'bandpass',900,2,2400);
  // ringing chord from ~0.33 s
  const tc=t+.33;[[1,.42],[1.5,.5],[2,.36],[3,.26],[4,.1]].forEach(([m,a],k)=>{hOsc('sine',root*m*(1+(k%2?.0012:-.0008)),tc,.006,.06,.95-k*.05,kxPan(o,k%2?.18:-.18),a*.34);hOsc('triangle',root*m,tc,.004,.02,.25,o,a*.12);});
  if(n>=5){const t2=tc+.45;hOsc('sine',73,t2,.02,.3,1,o,.55,52);hNoise(t2,.002,.02,.5,o,.3,'highpass',6000,.6);
    [1,1.5,2,3,4].forEach((m,k)=>hOsc('sine',root*m*1.335,t2+.04+k*.05,.01,.3,1.1,kxPan(o,k%2?.3:-.3),.12));}}
// 챔피언 에이스 (synthesised): a heroic E-minor hit: big impact, three more brass/choir stabs, a bright air layer that cuts at ~0.95 s, and the chord ringing out to ~2.5 s.
function chAce(t,vol){const o=lowBus(.7*vol,0,.35,30);
  hOsc('sine',70,t,.004,.08,.7,o,1,40);hNoise(t,.002,.03,.4,o,.6,'lowpass',6000,.7);hNoise(t,.002,.05,.6,o,.25,'highpass',7000,.6);
  const chord=[[82.4,.16],[164.8,.36],[247,.24],[329.6,.2],[392,.09],[784,.06],[988,.06]];
  chord.forEach(([f,p])=>{[1,1.004].forEach(d=>hOsc('sawtooth',f*d,t+.01,.03,1.35,1.1,o,p*.55,0,f*7));hOsc('triangle',f*1.003,t+.04,.08,1.3,1.1,o,p*.35);});
  hNoise(t+.01,.03,.9,.06,o,.08,'highpass',7000,.5);hNoise(t+.01,.03,.9,.4,o,.06,'bandpass',3500,.6);
  [.25,.55,.78].forEach(d=>{const tt=t+d;hOsc('sine',120,tt,.003,.03,.25,o,.55,60);hNoise(tt,.002,.02,.35,o,.25,'highpass',5000,.6);
    chord.slice(1,5).forEach(([f,p])=>hOsc('sawtooth',f*2,tt,.005,.06,.2,o,p*.25,0,f*8));});}
function killSound(n,skin){
  if(S().killSnd===false||!AC)return;const vol=(S().killVol==null?80:S().killVol)/100;if(vol<=0)return;
  const K=KXR[skin]||KXR.default;const t=AC.currentTime+.03;n=Math.max(1,n);const step=Math.min(n,5)-1;
  if(K.tac){kxTac(n,null,t);return;}
  if(skin==='champions'&&n>=5){chAce(t,vol);return;}
  const out=kxBus(.85*vol,K.rv||.2,K.dl);
  const V=KXV[K.v]||KXV.mallet,d=(K.d||.4)*(1+step*.06),f=kxN(K.r,K.q[step]),lv=.3+step*.03;
  KXT.shing(t,out,.35+step*.08);
  if(K.pre&&KXT[K.pre])KXT[K.pre](t,out,.7);
  // pickup notes before the main note from kill 3, a riser on kill 4
  let tm=t;if(step>=2){const pk=step>=3?[K.q[step-2],K.q[step-1]]:[K.q[step-1]];pk.forEach((s,i)=>V(kxN(K.r,s),t+i*.05,.12,lv*.55,out));tm=t+pk.length*.05;}
  if(step===3)KXT.riser(t-.05,out,.5,.12);
  V(f,tm,d,lv,out);
  if(step>=1)V(kxN(K.r,K.q[step]+K.h),tm+.012,d*.85,lv*.45,out);
  if(step>=2)V(f*2,tm+.02,d*.5,lv*.18,out);
  (K.tx||[]).forEach(x=>KXT[x]&&KXT[x](tm,out,.55+step*.08));
  if(n>=5&&K.ace){ // ace: the skin's own phrase, then a big final chord
    const A=K.ace,av=KXV[A.v||K.v]||V,ao=kxBus(.9*vol,Math.min(.9,(K.rv||.2)+.2),K.dl),t2=tm+.32,st=A.st||.07;
    KXT.riser(t2-.25,ao,.6,.25);
    A.n.forEach((s,i)=>av(kxN(K.r,s),t2+i*st,.22,.26,ao));
    const te=t2+A.n.length*st+.02,fd=A.d||1.3;
    (A.ch||[0,7,12]).forEach((s,i)=>av(kxN(K.r,s),te+i*.006,fd,.22/(1+i*.15),ao));
    KXT.shing(te,ao,.9);(A.tx||[]).forEach(x=>KXT[x]&&KXT[x](te,ao,1));}
}

function fanfare(kind){
  const v=(S().killVol==null?80:S().killVol)/100;
  const seq=kind==='ace'?[523,659,784,1047]:[392,523,659,784,1047];
  seq.forEach((f,i)=>setTimeout(()=>{tone(f,.28,.1*v,'triangle');tone(f*1.5,.28,.05*v,'sine');},i*90));
}

/* ---------- timed 3D effects for finishers ---------- */
const FX2=[];
function fx2(obj,dur,upd,noScene){if(!noScene)scene.add(obj);FX2.push({obj,t:0,dur,upd});return obj;}
// a new round starts clean: finisher props, statues and lingering kill effects go away
function clearKillProps(){for(const f of FX2){try{disposeObj(f.obj);}catch(_){} if(f.obj&&f.obj.parent)f.obj.parent.remove(f.obj);}FX2.length=0;}
function updateFx2(dt){for(let i=FX2.length-1;i>=0;i--){const f=FX2[i];f.t+=dt;const k=Math.min(1,f.t/f.dur);f.upd&&f.upd(f.obj,k,f.t,dt);if(k>=1){disposeObj(f.obj);FX2.splice(i,1);}}}
const addM=(c,op)=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:op==null?.9:op,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false});
function screenTint(col,dur,style){
  const el=$('finTint');el.style.setProperty('--fc',col);el.className=style||'';void el.offsetWidth;el.classList.add('on');el.hidden=false;
  clearTimeout(screenTint._t);screenTint._t=setTimeout(()=>{el.classList.remove('on');setTimeout(()=>el.hidden=true,500);},dur*1000);
}
function pillar(x,z,c,r,h,dur,grow,op){op=op||.7;
  const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r*1.2,h,24,1,true),addM(c,op));m.position.set(x,h/2,z);
  return fx2(m,dur,(o,k)=>{const g=grow?Math.min(1,k*4):1;o.scale.set(1-k*.5,g,1-k*.5);o.position.y=h/2*g;o.material.opacity=op*(1-k);o.rotation.y+=.05;});
}
/* ---------- CHAMPIONS bundle: banner, trophy kill, ace showcase, original anthem ---------- */
function champBannerSVG(n){
  const gold=n>=2;
  return '<defs><linearGradient id="cbg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff2b0"/><stop offset=".45" stop-color="#e8b84a"/><stop offset="1" stop-color="#8a5a12"/></linearGradient>'+
    '<radialGradient id="cbr" cx=".5" cy=".4" r=".7"><stop offset="0" stop-color="#ff7a6a"/><stop offset="1" stop-color="#b3121e"/></radialGradient></defs>'+
    '<polygon points="50,3 97,50 50,97 3,50" fill="rgba(8,7,5,.86)" stroke="url(#cbg)" stroke-width="2.5"/>'+
    '<polygon points="50,12 88,50 50,88 12,50" fill="none" stroke="#e8b84a" stroke-width=".8" opacity=".55"/>'+
    '<path d="M4 50 H16 M84 50 H96 M50 4 V14 M50 86 V96" stroke="#e8b84a" stroke-width="1.6" opacity=".8"/>'+
    // four chevrons pointing in
    '<g fill="url(#cbg)" stroke="#2a1d06" stroke-width=".8">'+
    '<path d="M50 20 L62 32 L56 32 L50 26 L44 32 L38 32 Z"/><path d="M50 80 L62 68 L56 68 L50 74 L44 68 L38 68 Z"/>'+
    '<path d="M20 50 L32 38 L32 44 L26 50 L32 56 L32 62 Z"/><path d="M80 50 L68 38 L68 44 L74 50 L68 56 L68 62 Z"/></g>'+
    '<g fill="#1a140a" stroke="#e8b84a" stroke-width=".7"><path d="M36 36 L44 40 L40 44 Z"/><path d="M64 36 L56 40 L60 44 Z"/><path d="M36 64 L44 60 L40 56 Z"/><path d="M64 64 L56 60 L60 56 Z"/></g>'+
    // centre gem: red on the first kill, gold after
    '<polygon points="50,35 65,50 50,65 35,50" fill="'+(gold?'url(#cbg)':'url(#cbr)')+'" stroke="'+(gold?'#fff2b0':'#ffd0c8')+'" stroke-width="1.6"/>'+
    '<polygon points="50,41 59,50 50,59 41,50" fill="none" stroke="#fff" stroke-width=".8" opacity=".55"/>';
}
// original anthem (synthesised; not any existing song)
const ANTH={nodes:[],until:0};
function stopAnthem(){ANTH.nodes.forEach(n=>{try{n.stop();}catch(e){}});ANTH.nodes.length=0;if(ANTH.out){try{ANTH.out.gain.cancelScheduledValues(0);ANTH.out.gain.setTargetAtTime(0,AC.currentTime,.05);}catch(e){}}ANTH.until=0;}
// the anthem is rendered ONCE offline into a buffer, then every play is a single buffer source (cheap for phones)
function anthemBuild(C,out){
  const t0=.02,B=60/160;
  if(!ANTH.curve){const n=1024,c=new Float32Array(n);for(let i=0;i<n;i++){const x=i/n*2-1;c[i]=Math.tanh(x*7)*.9;}ANTH.curve=c;}
  const keep=o=>o;
  const mf=m=>440*Math.pow(2,(m-69)/12);
  if(!ANTH.curve){const n=1024,c=new Float32Array(n);for(let i=0;i<n;i++){const x=i/n*2-1;c[i]=Math.tanh(x*7)*.9;}ANTH.curve=c;}
  const env=(g,st,du,a,r,peak)=>{g.gain.setValueAtTime(0,st);g.gain.linearRampToValueAtTime(peak,st+a);g.gain.setValueAtTime(peak,st+Math.max(a,du-r));g.gain.linearRampToValueAtTime(0,st+du);};
  // guitar: power chord (root, fifth, octave) -> fuzz -> cabinet-ish lowpass
  const gtr=(root,st,du,mute,lvl)=>{const sh=C.createWaveShaper();sh.curve=ANTH.curve;sh.oversample='2x';const pre=C.createGain();pre.gain.value=.5;
    const lp=C.createBiquadFilter();lp.type='lowpass';lp.frequency.value=mute?1100:3600;lp.Q.value=.7;const hp=C.createBiquadFilter();hp.type='highpass';hp.frequency.value=90;
    const g=C.createGain();pre.connect(sh);sh.connect(hp);hp.connect(lp);lp.connect(g);g.connect(out);env(g,st,du,.004,mute?.04:.12,(lvl||.13)*(mute?.8:1));
    [0,7,12].forEach((iv,k)=>[-9,9].forEach(dt=>{const o=C.createOscillator();o.type='sawtooth';o.frequency.value=mf(root+iv);o.detune.value=dt+(k?3:0);o.connect(pre);o.start(st);o.stop(st+du+.02);keep(o);}));};
  const bass=(m,st,du)=>{const o=C.createOscillator(),g=C.createGain(),lp=C.createBiquadFilter();o.type='sawtooth';o.frequency.value=mf(m);lp.type='lowpass';lp.frequency.value=420;o.connect(lp);lp.connect(g);g.connect(out);env(g,st,du,.004,.03,.2);o.start(st);o.stop(st+du+.02);keep(o);};
  const kick=st=>{const o=C.createOscillator(),g=C.createGain();o.frequency.setValueAtTime(150,st);o.frequency.exponentialRampToValueAtTime(45,st+.12);g.gain.setValueAtTime(.7,st);g.gain.exponentialRampToValueAtTime(.001,st+.22);o.connect(g);g.connect(out);o.start(st);o.stop(st+.25);keep(o);};
  const nz=(st,du,g0,type,f,q)=>{const s=C.createBufferSource();s.buffer=noiseBuf;s.loop=true;const fl=C.createBiquadFilter();fl.type=type;fl.frequency.value=f;if(q)fl.Q.value=q;const g=C.createGain();s.connect(fl);fl.connect(g);g.connect(out);
    g.gain.setValueAtTime(g0,st);g.gain.exponentialRampToValueAtTime(.001,st+du);s.start(st);s.stop(st+du+.03);keep(s);};
  const snare=st=>{nz(st,.16,.42,'bandpass',2100,.7);const o=C.createOscillator(),g=C.createGain();o.frequency.setValueAtTime(220,st);o.frequency.exponentialRampToValueAtTime(140,st+.08);g.gain.setValueAtTime(.25,st);g.gain.exponentialRampToValueAtTime(.001,st+.1);o.connect(g);g.connect(out);o.start(st);o.stop(st+.12);keep(o);};
  const hat=(st,open)=>nz(st,open?.18:.04,open?.09:.07,'highpass',7500);
  const crash=st=>nz(st,1.8,.16,'highpass',4200);
  // gang vocal "whoa": stacked saws through two vowel formants
  const gang=(m,st,du)=>{const g=C.createGain();env(g,st,du,.03,.08,.075);g.connect(out);
    [[650,5],[1080,6]].forEach(([f,q])=>{const bp=C.createBiquadFilter();bp.type='bandpass';bp.frequency.value=f;bp.Q.value=q;bp.connect(g);
      [0,12].forEach(oc=>[-14,0,14].forEach(dt=>{const o=C.createOscillator();o.type='sawtooth';o.frequency.value=mf(m+oc-12);o.detune.value=dt;const vib=C.createOscillator(),vg=C.createGain();vib.frequency.value=5.5;vg.gain.value=9;vib.connect(vg);vg.connect(o.detune);
        o.connect(bp);o.start(st);o.stop(st+du+.02);vib.start(st);vib.stop(st+du+.02);keep(o);keep(vib);}));});};
  // E minor: Em  C  G  D  (x2)
  const prog=[40,36,43,38,40,36,43,38];
  prog.forEach((r,bar)=>{const st=t0+bar*4*B;const full=bar>=2;
    for(let e=0;e<8;e++){const t=st+e*B/2;
      if(bar<2){gtr(r+12,t,B/2*.85,true,.11);if(e%2===0)hat(t);}
      else{if(e===0||e===3||e===6)gtr(r+12,t,(e===6?2:1.5)*B/2*.95,false);else if(e===5)gtr(r+12,t,B/2*.8,true,.1);bass(r,t,B/2*.9);hat(t,e===7);}
      if(bar===1&&e>=4)snare(t);}
    for(let b=0;b<4;b++){const t=st+b*B;if(full||bar===1){if(b%2===0)kick(t);if(full&&b%2===1)snare(t);}if(bar===0&&b===0)kick(t);}
    if(full&&bar%2===0)kick(st+3.5*B);
    if(bar===2||bar===6)crash(st);});
  // hook (beats from bar 3)
  const hook=[[71,1],[71,1],[71,.5],[69,.5],[67,1], [64,1],[67,1],[69,1],[71,1], [74,1],[74,.5],[71,.5],[69,1],[67,1], [67,1],[69,1],[71,2],
              [71,1],[74,1],[76,1],[74,1], [71,4]];
  let bt=8;hook.forEach(([m,d])=>{gang(m,t0+bt*B,d*B*.95);bt+=d;});
  // outro hit: big chord ring + crash
  const end=t0+32*B;gtr(52,end,1.6,false,.15);bass(40,end,1.2);kick(end);crash(end);
}
function anthemRender(){
  if(ANTH.buf||ANTH.rendering||!AC)return ANTH.rendering||Promise.resolve(ANTH.buf);
  const sr=AC.sampleRate||44100;let off;try{off=new (window.OfflineAudioContext||window.webkitOfflineAudioContext)(2,Math.ceil(sr*13.6),sr);}catch(e){return Promise.resolve(null);}
  const out=off.createGain();out.gain.value=.85;const comp=off.createDynamicsCompressor();comp.threshold.value=-16;comp.ratio.value=5;comp.attack.value=.004;comp.release.value=.12;out.connect(comp);comp.connect(off.destination);
  anthemBuild(off,out);
  ANTH.rendering=new Promise(res=>{const p=off.startRendering();const done=b=>{ANTH.buf=b;ANTH.rendering=null;res(b);};if(p&&p.then)p.then(done,()=>{ANTH.rendering=null;res(null);});else off.oncomplete=e=>done(e.renderedBuffer);});
  return ANTH.rendering;
}
function playAnthem(vol,manual){
  if(!AC||(!manual&&S().killSnd===false))return;if(!manual&&performance.now()<ANTH.until)return;stopAnthem();
  const v=(vol==null?1:vol)*(manual?1:((S().killVol==null?80:S().killVol)/100));
  const tok=ANTH.tok=(ANTH.tok||0)+1;ANTH.until=performance.now()+13800;
  const go=buf=>{if(!buf||ANTH.tok!==tok||!AC)return;const g=AC.createGain();g.gain.value=v;g.connect(master);const s=AC.createBufferSource();s.buffer=buf;s.connect(g);s.start();ANTH.out=g;ANTH.nodes.push(s);};
  if(ANTH.buf)go(ANTH.buf);else anthemRender().then(go);
}

function trophyModel(h){const g=ASSETS.gltf.fx_trophy;if(!g){loadAsset('fx_trophy');return null;}const t=g.scene.clone(true);const w=new THREE.Group();w.add(t);t.scale.setScalar(h/1.9);t.position.y=h/2;
  t.traverse(o=>{if(o.isMesh){o.castShadow=true;o.frustumCulled=false;}});return w;}
function trophyFx(v,k,big){
  const x=v.x,z=v.z,y=v.y||0,R=rand,mine=k===M.me||(!k&&false);const h=big?3.4:2.4,life=big?5.5:4.4;
  const tr=trophyModel(h);
  const VR=!!(window.VFX&&VFX.ready); // the VFX engine draws the light, rays and confetti now
  const halo=new THREE.Mesh(new THREE.SphereGeometry(1,20,14),addM(0xffd36a,.0));halo.position.set(x,y+h*.5,z);if(!VR)fx2(halo,life,(o,kk,t)=>{const e=t<.35?0:Math.min(1,(t-.35)*3);o.scale.setScalar(h*(.6+e*.7));o.material.opacity=.12*e*(1-kk);});
  let hit=false;
  const impact=()=>{hit=true;if(!VR){v.dissolve=0;burst({x,y:y+.9,z},0xffe08a,big?6.5:4.5,.5);ring(x,y+.08,z,0xffd36a,big?11:7,1.2);ring(x,y+.08,z,0xfff2b0,big?7:4.5,.8);}else if(window.SKINFX){const q=[x,y,z];SKINFX.B.shock(q,big?9:5,'gold',{d:.8,w:.2});SKINFX.B.flash([x,y+1.2,z],big?5:3,'gold',.28);SKINFX.B.sparks([x,y+.4,z],big?60:30,big?11:8,'gold',{s:.11});}if(M.me&&Math.hypot(M.me.x-x,M.me.z-z)<14&&S().shake!==false)M.me.kick=1;
    for(let i=0;i<(big?90:45);i++)if(!VR)particle(i%3?PG.box:PG.coin,i%4?0xffd36a:0xfff2b0,R(.03,.08),{x:x+R(-.4,.4),y:y+.4,z:z+R(-.4,.4)},[R(-5,5),R(2,8),R(-5,5)],{add:i%3!==0,life:R(.9,1.8),spin:R(4,12)});
    const s=spatial(listener(),x,z,60);sShot((big?1.4:.9)*s.vol+.05,.35,2.2,s.pan);[1047,1319,1568,2093].forEach((f,i)=>setTimeout(()=>tone(f,.5,.05*s.vol+.01,'triangle',0,s.pan),i*70));};
  if(tr){tr.position.set(x,y+10,z);fx2(tr,life,(o,kk,t)=>{if(t<.4){const e=t/.4;o.position.y=y+10*(1-e*e);o.rotation.y=t*6;}else{if(!hit)impact();o.position.y=y;o.rotation.y+=.012;
      if(t>life-.8){const e=(t-(life-.8))/.8;o.scale.setScalar(Math.max(.01,1-e));o.position.y=y-e*.6;}}});}
  else{if(!VR)pillar(x,z,0xffd36a,.2,10,1.4,true);setTimeout(impact,300);}
  if(!VR)pillar(x,z,0xffd36a,big?.35:.22,big?22:15,life*.7,true,.3);
}
function goldAura(e,dur){if(!e)return;fx2(new THREE.Group(),dur,(o,kk,t,dt)=>{if(window.VFX&&VFX.ready){for(let i=0;i<2;i++){const a=Math.random()*6.28,r=.4+Math.random()*.35;VFX.world.add({f:i?VFX.SPR.glint:VFX.SPR.dot,p:[e.x+Math.cos(a)*r,(e.y||0)+Math.random()*.6,e.z+Math.sin(a)*r],v:[0,1.2+Math.random()*1.4,0],c:[e.x,0,e.z],sw:2,s0:i?.10:.06,s1:.02,life:.9,rot:0,lut:'gold',h0:1.1,h1:.7,add:.4});}return;}if(Math.random()<.9){const a=Math.random()*6.28,r=.45+Math.random()*.25;particle(PG.box,Math.random()<.5?0xffd36a:0xfff2b0,.035+Math.random()*.03,{x:e.x+Math.cos(a)*r,y:(e.y||0)+Math.random()*.4,z:e.z+Math.sin(a)*r},[0,1.6+Math.random()*1.4,0],{g:0,add:true,life:.9});}});
  if(window.VFX&&VFX.ready){VFX.ground('rays',e.x,e.y||0,e.z,1.6,dur,{lut:'gold',add:.5,al:.8,lift:.05,upd:o=>{o.position.set(e.x,(e.y||0)+.05,e.z);}});return;}
  const r=ring(e.x,(e.y||0)+.08,e.z,0xffd36a,1.4,dur);r.shrink=false;}
function champAce(){
  const tr=trophyModel(.42);if(!tr||typeof vmCam==='undefined'){bigCallout('챔피언 에이스','모든 적을 쓰러뜨렸어요','ace');return;}
  const halo=new THREE.Mesh(new THREE.RingGeometry(.2,.32,48),addM(0xffd36a,.6));halo.position.set(0,.21,-.06);tr.add(halo);
  tr.position.set(0,-.25,-1.05);vmCam.add(tr);
  fx2(tr,4.2,(o,kk,t)=>{const e=Math.min(1,t*2.5);o.position.y=-.25+e*.2;o.rotation.y=t*1.8;halo.rotation.z=t;halo.material.opacity=.6*(1-kk);o.scale.setScalar(e*(kk>.85?1-(kk-.85)/.15:1)||.001);},true);
  screenTint('#ffd36a',1.8,'flash');bigCallout('챔피언 에이스','혼자서 모든 적을 처치','ace');playAnthem(1);
}
function finisherFx(skin,v,k){
  const x=v.x,z=v.z,y=v.y||0,R=rand,mine=k===M.me;

  if(skin!=='generic')v.dissolve=0; // victim dissolves into the effect
  switch(skin){
    case 'sand':{
      for(let i=0;i<90;i++){const a=R(0,6.28),r=R(.2,1.6);particle(PG.box,i%3?0xc9a46c:0xf3e1b8,R(.03,.09),{x:x+Math.cos(a)*r,y:y+R(0,.5),z:z+Math.sin(a)*r},[0,R(2,6),0],{g:-.5,life:R(1.6,2.6),extra:{swirl:R(5,9),cx:x,cz:z,drag:.4}});}
      pillar(x,z,0xe8c890,1.6,9,2.2,true);ring(x,y+.1,z,0xf3e1b8,7,1.4);whoosh(200,1200,.5);if(mine)screenTint('#c9a46c',1.4,'sand');break;}
    case 'obsidian':{
      for(let i=0;i<9;i++){const a=i/9*6.28,r=R(.6,1.8);const g=new THREE.OctahedronGeometry(1,0);g.scale(.22,R(1.2,2.4),.22);
        const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:0x221a38,emissive:0x6b3cff,emissiveIntensity:.8,roughness:.2,metalness:.3}));m.position.set(x+Math.cos(a)*r,-1.5,z+Math.sin(a)*r);m.rotation.set(R(-.4,.4),R(0,3),R(-.4,.4));
        const d=R(0,.25);fx2(m,2.4,(o,kk,t)=>{const e=Math.min(1,Math.max(0,(t-d)*5));o.position.y=-1.5+e*1.6;if(kk>.75)o.scale.setScalar(1-(kk-.75)*4);});}
      burst({x,y:y+1,z},0x9b6bff,3,.5);tone(1600,.4,.08,'triangle',400);tone(200,.6,.12,'sawtooth',60);if(mine)screenTint('#6b3cff',1.2,'crack');break;}
    case 'blossom':{
      for(let i=0;i<120;i++)particle(PG.petal,i%3?0xffb3cc:0xffe0ea,R(.04,.08),{x:x+R(-.5,.5),y:y+R(.2,2),z:z+R(-.5,.5)},[R(-3,3),R(1,5),R(-3,3)],{g:.5,life:R(2.5,4),spin:R(-5,5),extra:{swirl:R(-3,3),cx:x,cz:z,drag:.9}});
      const fl=new THREE.Group();for(let i=0;i<6;i++){const p=new THREE.Mesh(new THREE.CircleGeometry(1,24),addM(0xff8fb8,.5));p.scale.set(.9,1.8,1);p.position.set(Math.cos(i/6*6.28)*1.4,0,Math.sin(i/6*6.28)*1.4);p.rotation.set(-Math.PI/2,0,-i/6*6.28+Math.PI/2);fl.add(p);}
      fl.position.set(x,y+.05,z);fx2(fl,2.2,(o,kk)=>{o.scale.setScalar(.2+kk*1.6);o.rotation.y+=.02;o.children.forEach(c=>c.material.opacity=.5*(1-kk));});
      [1568,1976,2349,3136].forEach((f,i)=>setTimeout(()=>tone(f,.5,.05,'sine'),i*110));if(mine)screenTint('#ff8fb8',1.6,'petal');break;}
    case 'frostbite':{
      for(let i=0;i<14;i++){const a=i/14*6.28+R(-.1,.1),r=R(.5,2.2);const m=new THREE.Mesh(new THREE.ConeGeometry(R(.12,.28),R(1,2.6),6),new THREE.MeshStandardMaterial({color:0xcff4ff,emissive:0x3fb8ff,emissiveIntensity:.6,transparent:true,opacity:.85,roughness:.05}));
        m.position.set(x+Math.cos(a)*r,-1.2,z+Math.sin(a)*r);m.rotation.set(Math.sin(a)*.5,0,-Math.cos(a)*.5);const d=r*.08;
        fx2(m,2.6,(o,kk,t)=>{const e=Math.min(1,Math.max(0,(t-d)*6));o.position.y=-1.2+e*1.4;if(kk>.7){o.material.opacity=.85*(1-(kk-.7)/.3);}});}
      burst({x,y:y+1,z},0x9fe8ff,3.4,.4);tone(2600,.15,.08,'triangle',900);tone(1900,.5,.06,'sine',3200);if(mine)screenTint('#9fe8ff',1.6,'frost');break;}
    case 'celestial':case 'sf':case 'pulse':{
      const dome=new THREE.Mesh(new THREE.SphereGeometry(1,20,12,0,6.28,0,Math.PI/2),new THREE.MeshBasicMaterial({color:0x00f0ff,wireframe:true,transparent:true,opacity:.9,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));
      dome.position.set(x,y,z);fx2(dome,1.6,(o,kk)=>{o.scale.setScalar(.3+kk*5);o.material.opacity=.9*(1-kk);o.rotation.y+=.03;});
      for(let i=0;i<50;i++)particle(PG.box,0x00f0ff,R(.05,.12),{x:x+R(-1,1),y:y+R(0,1.8),z:z+R(-1,1)},[0,R(1.5,4),0],{g:0,add:true,life:R(1,2),spin:0});
      pillar(x,z,0x00f0ff,.5,12,1.5,true);[1,1.25,1.5,2,2.5].forEach((m,i)=>setTimeout(()=>tone(440*m,.08,.06,'sawtooth'),i*50));if(mine)screenTint('#00f0ff',1.2,'scan');break;}
    case 'hunter':{ // 정찰자 finisher: a radar dome sweeps out, lock-on rings close onto the target, then it breaks into teal data shards
      const T=0x3fe8c8,O=0xff8a2a;
      const dome=new THREE.Mesh(new THREE.SphereGeometry(1,28,14,0,Math.PI*2,0,Math.PI/2),addM(T,.5));dome.material.wireframe=true;dome.position.set(x,y,z);
      fx2(dome,1.6,(o,k)=>{const r=.5+k*9;o.scale.set(r,r*.75,r);o.material.opacity=.55*(1-k);o.rotation.y+=.01;});
      const dsc=new THREE.Mesh(new THREE.PlaneGeometry(2,2),vfxSprite(3,T,.7));dsc.rotation.x=-Math.PI/2;dsc.position.set(x,y+.05,z);
      fx2(dsc,2,(o,kk)=>{const r=1+kk*8;o.scale.set(r,r,1);o.rotation.z+=.02;o.material.opacity=.7*(1-kk);});
      const arc=new THREE.Mesh(new THREE.PlaneGeometry(2,2),vfxSprite(6,T,.8));arc.rotation.x=-Math.PI/2;arc.position.set(x,y+.07,z);arc.scale.set(7,7,1);
      fx2(arc,2,(o,kk)=>{o.rotation.z=-kk*Math.PI*4;o.material.opacity=.8*(1-kk*kk);});
      const glo=new THREE.Mesh(new THREE.PlaneGeometry(2,2),vfxSprite(7,T,.9));glo.position.set(x,y+1.1,z);fx2(glo,1.3,(o,kk)=>{if(typeof camera!=='undefined')o.quaternion.copy(camera.quaternion);o.scale.setScalar(.6+Math.sin(kk*Math.PI)*.8);o.material.opacity=.9*(1-kk);});
      const sw=new THREE.Mesh(new THREE.CircleGeometry(8,32,0,.7),addM(T,.2));sw.rotation.x=-Math.PI/2;sw.position.set(x,y+.06,z);
      fx2(sw,2,(o,k)=>{o.rotation.z=k*Math.PI*4;o.material.opacity=.4*(1-k*k);});
      ring(x,y+.08,z,T,9,1.5);setTimeout(()=>ring(x,y+.08,z,T,6,1.2),250);
      for(let i=0;i<3;i++){const lr=new THREE.Mesh(new THREE.PlaneGeometry(1.4,1.4),vfxSprite(i===1?2:0,i===1?O:T,.9));lr.position.set(x,y+1.1,z);
        fx2(lr,1.2,(o,k)=>{const kk=Math.min(1,k*1.6),r=3.2-(3.2-.55-i*.12)*kk*kk*(3-2*kk);o.scale.setScalar(r);o.rotation.z=(i%2?1:-1)*(1-kk)*2.4;o.material.opacity=k<.8?.9:.9*(1-(k-.8)/.2);
          if(typeof camera!=='undefined')o.quaternion.copy(camera.quaternion);});}
      const mk=new THREE.Mesh(new THREE.OctahedronGeometry(.16,0),addM(O,1));mk.position.set(x,y+2.25,z);fx2(mk,1.3,(o,k)=>{o.rotation.y+=.15;o.scale.setScalar(1+Math.sin(k*30)*.15);o.material.opacity=k<.85?1:(1-k)/.15;});
      pillar(x,z,T,.08,16,1.4,true,.8);
      setTimeout(()=>{for(let i=0;i<80;i++)particle(PG.box,i%4?T:O,R(.03,.08),{x:x+R(-.4,.4),y:y+R(.3,1.8),z:z+R(-.4,.4)},[R(-1.5,1.5),R(2,6),R(-1.5,1.5)],{g:-1.5,add:true,life:R(.9,1.8)});burst({x,y:y+1.1,z},T,1.6,.35);
        const st=new THREE.Mesh(new THREE.PlaneGeometry(3,3),vfxSprite(4,0xd8fff6,1));st.position.set(x,y+1.1,z);fx2(st,.45,(o,kk)=>{if(typeof camera!=='undefined')o.quaternion.copy(camera.quaternion);o.scale.setScalar(1+kk*1.5);o.material.opacity=1-kk;});
        for(let j=0;j<5;j++){const bo=new THREE.Mesh(new THREE.PlaneGeometry(.7,2.2),vfxSprite(5,T,.95));const a=j*1.257;bo.position.set(x+Math.cos(a)*.5,y+1.1,z+Math.sin(a)*.5);bo.rotation.set(0,-a,R(-.6,.6));
          fx2(bo,.4,(o,kk)=>{o.material.opacity=(Math.random()>.3?1:.3)*(1-kk);o.scale.y=1+kk;});}},850);
      if(AC){const t0=AC.currentTime,o=lowBus(.7,0,.3);hOsc('sine',60,t0,.05,.8,.8,o,.6,45);[0,.28,.56,.84].forEach((d,i)=>{hOsc('sine',988*(i===3?1.5:1),t0+d,.003,.04,.25,o,.18);hOsc('sine',1976*(i===3?1.5:1),t0+d,.002,.02,.12,o,.06);});
        hNoise(t0+.85,.002,.03,.6,o,.35,'highpass',4000,.6);hOsc('sine',90,t0+.85,.003,.05,.5,o,.6,50);}
      if(mine)screenTint('#3fe8c8',1.2,'flash');break;}
    case 'magma':{
      pillar(x,z,0xff5a1f,1.1,14,1.8,true);pillar(x,z,0xffc040,.5,16,1.4,true);
      for(let i=0;i<70;i++)particle(PG.box,i%3?0xff5a1f:0xffc040,R(.05,.12),{x:x+R(-.5,.5),y:y+.2,z:z+R(-.5,.5)},[R(-2.5,2.5),R(5,11),R(-2.5,2.5)],{g:6,add:true,life:R(1,2)});
      ring(x,y+.1,z,0xff6a2a,6,1);sShot(.8,.25,2.5);tone(70,.8,.16,'sawtooth',40);if(mine)screenTint('#ff5a1f',1.3,'heat');break;}
    case 'voidfire':case 'void':{
      const bh=new THREE.Mesh(new THREE.SphereGeometry(1,24,16),new THREE.MeshBasicMaterial({color:0x000000}));bh.position.set(x,y+1.1,z);
      fx2(bh,1.8,(o,kk)=>{const s=kk<.6?kk/.6*1.3:1.3*(1-(kk-.6)/.4);o.scale.setScalar(Math.max(.01,s));});
      const disk=new THREE.Mesh(new THREE.RingGeometry(1.4,2.6,48),addM(0x8a5cff,.7));disk.position.set(x,y+1.1,z);disk.rotation.x=-1.2;
      fx2(disk,1.8,(o,kk)=>{o.rotation.z+=.15;o.scale.setScalar(Math.max(.01,1.3-kk));o.material.opacity=.7*(1-kk*.6);});
      for(let i=0;i<40;i++){const a=R(0,6.28),r=R(3,5);particle(PG.box,0x8a5cff,.06,{x:x+Math.cos(a)*r,y:y+R(0,2.5),z:z+Math.sin(a)*r},[-Math.cos(a)*r*1.4,0,-Math.sin(a)*r*1.4],{g:0,add:true,life:.7});}
      tone(90,1.2,.18,'sine',30);tone(60,1,.12,'sawtooth',25);if(mine)screenTint('#2a0f55',1.6,'void');break;}
    case 'gilded':{
      pillar(x,z,0xffe08a,.9,18,2,true);
      for(let i=0;i<60;i++)particle(PG.coin,0xffd770,R(.05,.08),{x,y:y+1.4,z},[R(-3,3),R(4,8),R(-3,3)],{life:R(2,3),spin:R(6,14)});
      ring(x,y+.1,z,0xffe08a,5,1.2);fanfare('ace');if(mine)screenTint('#ffd770',1.4,'gold');break;}
    case 'dragon':{
      for(let i=0;i<90;i++){const a=i/90*Math.PI*8;particle(PG.box,i%2?0x6effc8:0x1d6b58,R(.07,.14),{x:x+Math.cos(a)*1.3,y:y+.1+i*.06,z:z+Math.sin(a)*1.3},[0,1.5,0],{g:0,add:true,life:2.2,extra:{swirl:5,cx:x,cz:z}});}
      const head=new THREE.Mesh(new THREE.ConeGeometry(.5,1.4,6),addM(0x6effc8,.8));head.position.set(x,y+.5,z);
      fx2(head,2,(o,kk)=>{const a=kk*Math.PI*4;o.position.set(x+Math.cos(a)*1.3,y+.5+kk*6,z+Math.sin(a)*1.3);o.rotation.set(0,-a,Math.PI/2);o.material.opacity=.8*(1-kk);});
      ring(x,y+.1,z,0x6effc8,5,1);tone(160,.8,.16,'sawtooth',60);tone(240,.6,.08,'square',80);if(mine)screenTint('#1d6b58',1.4,'heat');break;}
    case 'storm':{
      for(let b=0;b<3;b++)setTimeout(()=>{const pts=[];let px=x+R(-.4,.4),pz=z+R(-.4,.4);for(let h=18;h>=0;h-=1.5){pts.push(new THREE.Vector3(px,h,pz));px+=R(-.5,.5);pz+=R(-.5,.5);}
        const bolt=new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color:0xfff6b0,transparent:true,blending:THREE.AdditiveBlending,fog:false}));fx2(bolt,.35,(o,kk)=>{o.material.opacity=1-kk;});
        burst({x,y:y+.5,z},0xffe14a,2.6,.3);tone(80,.5,.18,'sawtooth',40);whoosh(2000,200,.25);},b*180);
      for(let i=0;i<40;i++)particle(PG.box,0xfff27a,R(.03,.07),{x,y:y+1,z},[R(-5,5),R(1,6),R(-5,5)],{add:true,life:R(.5,1)});
      ring(x,y+.1,z,0xffe14a,6,.8);if(mine)screenTint('#fff27a',.9,'flash');break;}
    case 'toxic':{
      for(let i=0;i<46;i++){const m=new THREE.Mesh(smokeGeo,new THREE.MeshBasicMaterial({color:0x6aff2a,transparent:true,opacity:.35,depthWrite:false,fog:false}));m.position.set(x+R(-1.5,1.5),y+R(.2,1.8),z+R(-1.5,1.5));const s0=R(.3,.7);
        fx2(m,2.6,(o,kk)=>{o.scale.setScalar(s0*(1+kk*3));o.material.opacity=.35*(1-kk);o.position.y+=.004;});}
      ring(x,y+.1,z,0x8dff3c,6,1.4);tone(140,.8,.12,'sine',60);for(let i=0;i<8;i++)setTimeout(()=>tone(rand(300,600),.05,.06,'sine',800),i*70);if(mine)screenTint('#5aff2a',1.4,'heat');break;}
    case 'galaxy':{
      for(let i=0;i<120;i++){const a=R(0,6.28),r=R(.2,3.5);particle(PG.oct,i%4?0xdde4ff:0xb8a0ff,R(.02,.06),{x:x+Math.cos(a)*r,y:y+R(0,3),z:z+Math.sin(a)*r},[0,R(.2,1),0],{g:0,add:true,life:R(1.6,3),extra:{swirl:R(1,3),cx:x,cz:z}});}
      const neb=new THREE.Mesh(new THREE.SphereGeometry(1,24,16),addM(0x6a5cff,.35));neb.position.set(x,y+1.2,z);fx2(neb,2.2,(o,kk)=>{o.scale.setScalar(.5+kk*4);o.material.opacity=.35*(1-kk);});
      [2093,2637,3136,4186].forEach((f,i)=>setTimeout(()=>tone(f,.6,.04,'sine'),i*120));if(mine)screenTint('#3a2c8a',1.6,'void');break;}
    case 'demon':case 'crimson':{
      const soul=new THREE.Mesh(new THREE.SphereGeometry(.35,16,12),addM(0xff2a3d,.9));soul.position.set(x,y+1.2,z);
      fx2(soul,1.6,(o,kk)=>{const kx=k?k.x:x,kz=k?k.z:z;o.position.set(lerp(x,kx,kk*kk),y+1.2+Math.sin(kk*Math.PI)*1.5,lerp(z,kz,kk*kk));o.scale.setScalar(1-kk*.6);});
      for(let i=0;i<40;i++)particle(PG.box,i%2?0xff2a3d:0x3a0008,R(.04,.09),{x,y:y+1,z},[R(-3,3),R(1,4),R(-3,3)],{life:R(1,1.8)});
      pillar(x,z,0xff1a2a,.8,10,1.6,true);tone(110,.9,.16,'sawtooth',50);tone(220,.5,.06,'sine',110);if(mine)screenTint('#5a0010',1.5,'void');break;}
    case 'aurora':{
      const cur=new THREE.Group();for(let i=0;i<5;i++){const p=new THREE.Mesh(new THREE.PlaneGeometry(1.2,8,1,8),addM(i%2?0x6fffd2:0xc86bff,.5));p.position.set(x+(i-2)*1.1,y+4,z);p.rotation.y=R(-.4,.4);cur.add(p);}
      fx2(cur,2.4,(o,kk,t)=>{o.children.forEach((c,i)=>{c.material.opacity=.5*Math.sin(kk*Math.PI);c.position.x=x+(i-2)*1.1+Math.sin(t*3+i)*.3;});});
      for(let i=0;i<50;i++)particle(PG.box,0x9fffe6,R(.03,.06),{x:x+R(-2,2),y:y+R(0,1),z:z+R(-2,2)},[0,R(1,3),0],{g:0,add:true,life:R(1.5,2.4)});
      [988,1319,1568,1976].forEach((f,i)=>setTimeout(()=>tone(f,.7,.04,'triangle'),i*150));if(mine)screenTint('#6fffd2',1.6,'petal');break;}
    case 'halloween':{hwFinisher(v,k,mine);break;}
    case 'holiday':{xmFinisher(v,k,mine);break;}
    case 'chiikawa':{ckFinisher(v,k,mine);break;}
    case 'champions':{trophyFx(v,k,true);goldAura(k,3);if(mine)screenTint('#ffd36a',1.6,'flash');playAnthem(mine?1:.55);break;}
    case 'admin':{
      const cr=new THREE.Group();const gm=addM(0xffd34a,.95);const base=new THREE.Mesh(new THREE.CylinderGeometry(.55,.55,.22,24,1,true),gm);cr.add(base);
      for(let i=0;i<5;i++){const a=i/5*Math.PI*2;const sp=new THREE.Mesh(new THREE.ConeGeometry(.12,.45,8),gm);sp.position.set(Math.cos(a)*.5,.3,Math.sin(a)*.5);cr.add(sp);const gem=new THREE.Mesh(new THREE.OctahedronGeometry(.07),addM(i%2?0xff3a5a:0x3ad0ff,.95));gem.position.set(Math.cos(a)*.56,.02,Math.sin(a)*.56);cr.add(gem);}
      cr.position.set(x,y+1.4,z);fx2(cr,2.6,(o,kk,t)=>{o.position.y=y+1.4+kk*2.2;o.rotation.y=t*2.5;o.scale.setScalar(Math.min(1,kk*5)*(1+kk*.6));o.children.forEach(c=>{if(c.material)c.material.opacity=.95*(1-Math.max(0,kk-.7)/.3);});});
      pillar(x,z,0xffd34a,1,14,1.8,true);ring(x,y+.1,z,0xffe27a,8,1.2);
      for(let i=0;i<60;i++)particle(PG.coin,0xffd770,R(.05,.08),{x,y:y+1.2,z},[R(-4,4),R(3,8),R(-4,4)],{life:R(1.6,2.4),spin:R(6,14)});
      [1047,1319,1568,2093].forEach((f,i)=>setTimeout(()=>tone(f,.5,.06,'triangle'),i*110));if(mine)screenTint('#ffd34a',1.4,'flash');break;}
    case 'ocean':{
      pillar(x,z,0x3fd0ff,1.2,12,1.8,true);
      for(let i=0;i<80;i++)particle(PG.petal,i%3?0x7fe4ff:0xffffff,R(.04,.09),{x:x+R(-.6,.6),y:y+.3,z:z+R(-.6,.6)},[R(-3,3),R(5,10),R(-3,3)],{g:8,life:R(1.2,2),spin:R(-4,4)});
      ring(x,y+.1,z,0x5fdcff,7,1.2);whoosh(300,1600,.6);for(let i=0;i<6;i++)setTimeout(()=>tone(rand(400,900),.08,.06,'sine',1400),i*60);if(mine)screenTint('#1a6aa8',1.4,'frost');break;}
    default:{ // generic round finisher (any skin below Lv.4)
      pillar(x,z,0xffffff,.7,14,1.4,true);ring(x,y+.1,z,0xffe2a8,5,.9);burst({x,y:y+1.2,z},0xffffff,2.4,.35);
      for(let i=0;i<30;i++)particle(PG.box,0xffe2a8,R(.03,.07),{x,y:y+1.2,z},[R(-3,3),R(2,5),R(-3,3)],{add:true,life:R(.8,1.4)});
      tone(523,.2,.08,'triangle');setTimeout(()=>tone(784,.35,.08,'triangle'),90);if(mine)screenTint('#ffffff',.6,'flash');}
  }
  if(mine&&!(KS.aceAt&&performance.now()-KS.aceAt<500))bigCallout('라운드 마무리',skin==='generic'?'마지막 적 처치':SKIN(skin).name+' 마무리 연출','fin');
}

/* ---------- hook into kills ---------- */
const _onKillBase=onKill;
onKill=function(d){
  ksRound();
  const v=entById(d.v),k=entById(d.k);
  _onKillBase(d);
  if(!M||!v)return;
  const key=d.v+'|'+(v.st?v.st.d:0)+'|'+M.round;if(KS.lastKey===key)return;KS.lastKey=key;
  const tdm=M.mode.tdm,range=M.mode.range;
  if(v===M.me)KS.streak=0;
  if(M.claude&&typeof claudeSay==='function'){if(k===M.claude&&v.team!==k.team)claudeSay('botKill');else if(v===M.claude)claudeSay('botDie',true);else if(v===M.me)claudeSay('meDie');}
  const enemyKill=k&&k.team!==v.team;
  let first=false;if(enemyKill&&!range&&!tdm&&!KS.firstDone){KS.firstDone=true;first=true;}
  const skin=k&&d.w&&d.w!=='rail'?(k.skin||'default'):'default';const lv=k?skinLvOf(k):1;const skin3=lv>=3?skin:'default';
  if(k===M.me&&enemyKill){
    KS.kills++;KS.streak++;const n=tdm?KS.streak:KS.kills;
    if(M.claude&&typeof claudeSay==='function')claudeSay(n>=3?'multi':'myKill');
    killBanner(n,!!d.h,skin3,first&&n===1?'첫 처치'+(d.h?' · 헤드샷':''):null,d.w&&d.w!=='rail'?d.w:null);killSound(n,skin3);
    if(!tdm&&!range){const foes=M.ents.filter(e=>e.team!==M.me.team&&e.kind!=='dummy');if(foes.length>=3&&KS.kills>=foes.length&&foes.every(e=>!e.alive)){if(M.claude&&typeof claudeSay==='function')setTimeout(()=>claudeSay('ace',true),2600);if(skin3==='champions')champAce();else bigCallout('에이스!','혼자서 적 '+foes.length+'명을 모두 처치','ace');KS.aceAt=performance.now();}}
  }else if(first&&k&&k.team===M.me.team)feed('<span class="y">'+esc(k.name)+'</span> <span class="w">첫 처치</span>',false);
  // last enemy of the round: the killer's skin finisher
  if(enemyKill&&!tdm&&!range){
    const left=M.ents.some(e=>e.team===v.team&&e.alive&&e.kind!=='dummy');
    if(!left)finisherFx(lv>=4&&skin!=='default'?skin:'generic',v,k);
  }
};
const _updateFxBase=updateFx;
updateFx=function(dt){_updateFxBase(dt);updateFx2(dt);};

/* ---------- halloween: voice, cackle, finisher ---------- */
let hwVoice=null;
function pickSpookyVoice(){if(!('speechSynthesis' in window))return null;const vs=speechSynthesis.getVoices()||[];const en=vs.filter(v=>/^en/i.test(v.lang));
  return en.find(v=>/male|daniel|fred|alex|google uk english male/i.test(v.name))||en[0]||vs[0]||null;}
try{if('speechSynthesis' in window)speechSynthesis.onvoiceschanged=()=>{hwVoice=pickSpookyVoice();};}catch(e){}
// "Trick or treat!" in a low, creaky Halloween voice; WebAudio growl + cackle underneath (also the fallback when speech is unavailable)
function trickOrTreat(vol){
  vol=vol==null?1:vol;initAudio();let spoke=false;
  try{if('speechSynthesis' in window){speechSynthesis.cancel();const u=new SpeechSynthesisUtterance('Trick... or treat!');u.lang='en-US';u.pitch=.05;u.rate=.72;u.volume=Math.min(1,.9*vol*volSetting/.7);hwVoice=hwVoice||pickSpookyVoice();if(hwVoice)u.voice=hwVoice;speechSynthesis.speak(u);spoke=true;}}catch(e){}
  hwGrowl(spoke?.35*vol:.9*vol);setTimeout(()=>hwCackle(.55*vol),spoke?1500:1100);
}
// formant "voice" — three vowel-ish syllables (trick / or / treat) on a low buzzing source
function hwGrowl(vol){if(!AC||vol<.01)return;const t0=AC.currentTime+.02,out=outNode(0);
  const syl=[[0,.26,95,[400,2000]],[.38,.3,82,[570,840]],[.8,.5,105,[300,2300]]];
  syl.forEach(([dt,len,f0,F])=>{const t=t0+dt;const o=AC.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(f0*1.15,t);o.frequency.exponentialRampToValueAtTime(f0*.8,t+len);
    const vib=AC.createOscillator(),vg=AC.createGain();vib.frequency.value=7;vg.gain.value=6;vib.connect(vg);vg.connect(o.frequency);
    const g=AC.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.5*vol,t+.04);g.gain.exponentialRampToValueAtTime(.001,t+len);
    F.forEach((ff,i)=>{const bp=AC.createBiquadFilter();bp.type='bandpass';bp.frequency.value=ff;bp.Q.value=6;o.connect(bp);const gg=AC.createGain();gg.gain.value=i?.5:1;bp.connect(gg);gg.connect(g);});
    const s=AC.createBufferSource();s.buffer=noiseBuf;const hp=AC.createBiquadFilter();hp.type='highpass';hp.frequency.value=2500;const ng=AC.createGain();ng.gain.setValueAtTime(.25*vol,t);ng.gain.exponentialRampToValueAtTime(.001,t+.07);s.connect(hp);hp.connect(ng);ng.connect(out);s.start(t);s.stop(t+.1);
    g.connect(out);o.start(t);vib.start(t);o.stop(t+len+.05);vib.stop(t+len+.05);});}
// witchy "heh-heh-heh-HAAA" laugh
function hwCackle(vol,pan){if(!AC||!vol||vol<.01)return;const t0=AC.currentTime+.02,out=outNode(pan);
  for(let i=0;i<7;i++){const t=t0+i*.13,len=i===6?.5:.1,f=(i===6?520:640-i*22)*(1+Math.random()*.04);
    const o=AC.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*(i===6?.55:.82),t+len);
    const bp=AC.createBiquadFilter();bp.type='bandpass';bp.frequency.value=1100;bp.Q.value=2.5;const g=AC.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.35*vol,t+.015);g.gain.exponentialRampToValueAtTime(.001,t+len);
    o.connect(bp);bp.connect(g);g.connect(out);o.start(t);o.stop(t+len+.03);
    const s=AC.createBufferSource();s.buffer=noiseBuf;const f2=AC.createBiquadFilter();f2.type='bandpass';f2.frequency.value=1800;const ng=AC.createGain();ng.gain.setValueAtTime(.18*vol,t);ng.gain.exponentialRampToValueAtTime(.001,t+len*.8);s.connect(f2);f2.connect(ng);ng.connect(out);s.start(t);s.stop(t+len);}}
/* ---------- holiday: a big present drops in and bursts into snow + confetti ---------- */
function xmFinisher(v,k,mine){
  const x=v.x,y=v.y,z=v.z;const R=rand;
  const G=typeof giftBox==='function'?giftBox(.55,0xc81e2a):new THREE.Mesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshBasicMaterial({color:0xc81e2a}));
  G.position.set(x,y+7,z);fx2(G,1.15,(o,kk)=>{const d=Math.min(1,kk/.55);o.position.y=y+7-6.4*d*d+(kk>.55?Math.sin((kk-.55)*30)*.08:0);o.rotation.y=kk*5;o.scale.setScalar(kk>.8?1+(kk-.8)*2:1);});
  setTimeout(()=>{if(G.parent)scene.remove(G);const c={x,y:y+.9,z};
    for(let i=0;i<70;i++)particle(PG.box,[0xff3a4a,0xffd36a,0x3aff7a,0x6fd6ff,0xffffff][i%5],R(.04,.08),c,[R(-5,5),R(3,8),R(-5,5)],{life:R(1.4,2.2),spin:R(-8,8)});
    for(let i=0;i<60;i++)particle(PG.oct,0xffffff,R(.03,.06),{x:x+R(-3,3),y:y+R(3,5),z:z+R(-3,3)},[R(-.4,.4),R(-1,-.4),R(-.4,.4)],{g:.1,life:R(2.2,3.2),spin:R(-2,2),extra:{drag:1}});
    ring(x,y+.1,z,0xffd36a,6,1);pillar(x,z,0xffe8b0,.7,10,1.4,true,.5);
    [1319,1568,1760,1976,2637].forEach((f,i)=>setTimeout(()=>tone(f,.6,.05,'triangle'),i*110));if(mine)screenTint('#ffe8b0',1.4,'flash');},1100);
}
function hwFinisher(v,k,mine){
  const x=v.x,y=v.y,z=v.z;const R=rand;
  // a giant grinning pumpkin rises out of the ground, then bursts into bats
  const P=typeof pumpkinHead==='function'?pumpkinHead(.9):new THREE.Mesh(new THREE.SphereGeometry(.9,16,12),new THREE.MeshBasicMaterial({color:0xff7a1a}));
  P.position.set(x,y-1,z);const face=k?Math.atan2(k.x-x,k.z-z):0;P.rotation.y=face;
  fx2(P,2.2,(o,kk)=>{const up=Math.min(1,kk*3);o.position.y=y-1+up*2.4+Math.sin(kk*20)*.04;const sc=kk<.8?1:1+(kk-.8)*4;o.scale.setScalar(sc);
    o.traverse(c=>{if(c.material){c.material.transparent=true;c.material.opacity=kk<.85?1:Math.max(0,1-(kk-.85)/.15);}});});
  const glow=new THREE.Mesh(new THREE.SphereGeometry(1.6,20,14),addM(0xff8a20,.3));glow.position.set(x,y+1.4,z);fx2(glow,2.2,(o,kk)=>{o.material.opacity=.3*Math.sin(kk*Math.PI)*(.7+.3*Math.sin(kk*40));});
  setTimeout(()=>{if(!M)return;burst({x,y:y+1.6,z},0xff7a1a,4,.5);burst({x,y:y+1.6,z},0x6a2aff,2.6,.4);
    for(let i=0;i<26;i++){const a=Math.random()*6.28;particle(PG.oct,0x14081e,R(.08,.14),{x,y:y+1.6,z},[Math.cos(a)*R(3,6),R(2,6),Math.sin(a)*R(3,6)],{g:-.5,life:R(1.4,2.2),spin:R(10,20),extra:{drag:.6}});}
    for(let i=0;i<30;i++)particle(PG.box,[0xff7a1a,0xffd040,0x9a5cff,0x7aff4a][i%4],R(.04,.07),{x,y:y+1.6,z},[R(-5,5),R(3,8),R(-5,5)],{life:R(1.2,2),spin:R(6,14)});
    sShot(1.2,.4,2.2);hwCackle(mine?.7:.35);},1750);
  ring(x,y+.1,z,0xff7a1a,6,1.2);if(typeof pillar==='function')pillar(x,z,0x9a5cff,.6,9,1.8,true,.3);
  tone(90,1.2,.12,'sawtooth',45);[523,622,740,622].forEach((f,i)=>setTimeout(()=>tone(f,.25,.05,'triangle'),300+i*180));
  if(mine)screenTint('#ff7a1a',1.6,'heat');
}
// warm the anthem buffer soon after the first tap if this player owns the champions bundle, so T plays it instantly
(function(){let done=false;const warm=()=>{if(done)return;try{if(AC&&typeof acc!=='undefined'&&acc&&acc.skins&&acc.skins.includes('champions')){done=true;setTimeout(()=>{try{anthemRender();}catch(e){}},400);}}catch(e){}};
  ['pointerdown','keydown'].forEach(t=>addEventListener(t,()=>setTimeout(warm,50),{passive:true}));})();

/* ---------- 먼작귀 bundle: banner, finisher, original bundle tune ---------- */
// banner: the character from the user's own model in the middle + simple side lines only
function ckBannerSVG(n,wid){const who=wid==='lance'?'usagi':wid==='knife'?'hachi':'chii';const col={usagi:'#ffd86a',hachi:'#6fc3ff',chii:'#ff9cc8'}[who];
  const L=Math.min(5,Math.max(1,n));let lines='';for(let i=0;i<L;i++){const y=34+i*8;lines+='<line x1="'+(4+i*2)+'" y1="'+y+'" x2="'+(20-i)+'" y2="'+y+'" stroke="'+col+'" stroke-width="3" stroke-linecap="round"/><line x1="'+(96-i*2)+'" y1="'+y+'" x2="'+(80+i)+'" y2="'+y+'" stroke="'+col+'" stroke-width="3" stroke-linecap="round"/>';}
  return lines+'<image href="'+ASSET_BASE+'ck_ban_'+who+'.png" x="20" y="14" width="60" height="60"/>';}
function ckTrio(){const g=ASSETS.gltf.fx_ck_trio;if(!g){loadAsset('fx_ck_trio');return null;}const t=g.scene.clone(true);const w=new THREE.Group();w.add(t);const b=new THREE.Box3().setFromObject(t);const s=1.1/Math.max(.01,b.max.y-b.min.y);t.scale.setScalar(s);const b2=new THREE.Box3().setFromObject(t);t.position.y=-b2.min.y;t.position.x=-(b2.min.x+b2.max.x)/2;return w;}
function ckFinisher(v,k,mine){
  const x=v.x,y=v.y||0,z=v.z,R=rand;const tr=ckTrio();const face=k?Math.atan2(k.x-x,k.z-z):0;
  if(tr){tr.position.set(x,y,z);tr.rotation.y=face;tr.scale.setScalar(.01);fx2(tr,4.6,(o,kk,t)=>{const pop=Math.min(1,t*3);const hop=Math.abs(Math.sin(t*7))*.35*(1-kk);o.scale.setScalar(pop*(1.6+.1*Math.sin(t*14)));o.position.y=y+hop;o.rotation.z=Math.sin(t*6)*.12;
    if(kk>.85)o.scale.setScalar(Math.max(.01,1.7*(1-(kk-.85)/.15)));});}
  for(let i=0;i<60;i++)setTimeout(()=>{if(!M)return;if(window.VFX&&VFX.ready)return;particle(i%2?PG.petal:PG.oct,[0xff9cc8,0xffd86a,0x8fd0ff,0xffffff][i%4],R(.04,.08),{x:x+R(-1.2,1.2),y:y+2.4,z:z+R(-1.2,1.2)},[R(-1,1),R(.5,2),R(-1,1)],{g:1.2,life:R(1.6,2.6),spin:R(-6,6)});},i*30);
  if(!(window.VFX&&VFX.ready)){ring(x,y+.1,z,0xff9cc8,5,1);}if(typeof pillar==='function'&&!(window.VFX&&VFX.ready))pillar(x,z,0xffb6d6,.5,6,1.6,true,.25);
  if(mine)screenTint('#ffb6d6',1.4,'petal');playCkSong(mine?1:.55);
}
// an ORIGINAL bouncy kawaii hip-hop beat (not based on any existing song), rendered once offline and played as one buffer
const CKS={buf:null,rendering:null,src:null,until:0};
function ckBuild(C,out){
  const B=60/96,t0=.02,mf=m=>440*Math.pow(2,(m-69)/12);
  const env=(g,st,a,du,pk)=>{g.gain.setValueAtTime(0,st);g.gain.linearRampToValueAtTime(pk,st+a);g.gain.exponentialRampToValueAtTime(.001,st+du);};
  const kick=st=>{const o=C.createOscillator(),g=C.createGain();o.frequency.setValueAtTime(130,st);o.frequency.exponentialRampToValueAtTime(42,st+.16);g.gain.setValueAtTime(.8,st);g.gain.exponentialRampToValueAtTime(.001,st+.3);o.connect(g);g.connect(out);o.start(st);o.stop(st+.32);};
  const nz=(st,du,v,f,type)=>{const s=C.createBufferSource();s.buffer=noiseBuf;const fl=C.createBiquadFilter();fl.type=type||'highpass';fl.frequency.value=f;const g=C.createGain();g.gain.setValueAtTime(v,st);g.gain.exponentialRampToValueAtTime(.001,st+du);s.connect(fl);fl.connect(g);g.connect(out);s.start(st);s.stop(st+du+.02);};
  const snap=st=>{nz(st,.12,.35,1800,'bandpass');const o=C.createOscillator(),g=C.createGain();o.type='triangle';o.frequency.setValueAtTime(330,st);o.frequency.exponentialRampToValueAtTime(180,st+.06);g.gain.setValueAtTime(.18,st);g.gain.exponentialRampToValueAtTime(.001,st+.08);o.connect(g);g.connect(out);o.start(st);o.stop(st+.1);};
  const hat=(st,v)=>nz(st,.04,v||.12,7000);
  const bass=(m,st,du)=>{const o=C.createOscillator(),g=C.createGain(),lp=C.createBiquadFilter();o.type='square';o.frequency.value=mf(m);lp.type='lowpass';lp.frequency.value=520;o.connect(lp);lp.connect(g);g.connect(out);env(g,st,.01,du,.16);o.start(st);o.stop(st+du+.02);};
  const pluck=(m,st,du,v)=>{[0,7].forEach((d,i)=>{const o=C.createOscillator(),g=C.createGain();o.type=i?'sine':'square';o.frequency.value=mf(m)*(i?2:1);o.detune.value=i?4:0;o.connect(g);g.connect(out);env(g,st,.005,du,(v||.07)*(i?.5:1));o.start(st);o.stop(st+du+.02);});};
  const bell=(m,st)=>{const o=C.createOscillator(),g=C.createGain();o.type='sine';o.frequency.value=mf(m);o.connect(g);g.connect(out);env(g,st,.003,.6,.06);o.start(st);o.stop(st+.62);};
  // 4 bars of drums + bass, a bouncy pentatonic lead and sparkle bells
  const bassL=[48,48,55,53, 45,45,52,50, 41,41,48,46, 43,43,50,52];
  for(let bar=0;bar<4;bar++){const b0=t0+bar*4*B;
    [0,1.5,2.5].forEach(q=>kick(b0+q*B));[1,3].forEach(q=>snap(b0+q*B));for(let i=0;i<8;i++)hat(b0+i*B/2,i%2?.07:.12);if(bar%2)hat(b0+3.75*B,.1);
    for(let i=0;i<4;i++)bass(bassL[bar*4+i],b0+i*B,B*.8);}
  const lead=[[72,.5],[76,.5],[79,.5],[76,.25],[79,.25],[81,1],[79,.5],[76,.5],[74,.5],[72,.5],[74,1],[0,.5],
              [72,.5],[76,.5],[79,.5],[84,.5],[81,.5],[79,.5],[76,1],[74,.5],[76,.5],[72,1.5],[0,.5]];
  let bt=0;lead.forEach(([m,d])=>{if(m)pluck(m,t0+bt*B,d*B*.9,.075);bt+=d;});
  [84,88,91,96].forEach((m,i)=>bell(m,t0+(14+i*.25)*B));
}
function ckRender(){if(CKS.buf||CKS.rendering||!AC)return CKS.rendering||Promise.resolve(CKS.buf);const sr=AC.sampleRate||44100;let off;try{off=new (window.OfflineAudioContext||window.webkitOfflineAudioContext)(2,Math.ceil(sr*10.6),sr);}catch(e){return Promise.resolve(null);}
  const out=off.createGain();out.gain.value=.9;const comp=off.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=4;out.connect(comp);comp.connect(off.destination);ckBuild(off,out);
  CKS.rendering=new Promise(res=>{const p=off.startRendering();const done=b=>{CKS.buf=b;CKS.rendering=null;res(b);};if(p&&p.then)p.then(done,()=>{CKS.rendering=null;res(null);});else off.oncomplete=e=>done(e.renderedBuffer);});return CKS.rendering;}
function stopCkSong(){if(CKS.src){try{CKS.src.stop();}catch(e){}CKS.src=null;}CKS.until=0;}
function playCkSong(vol){if(!AC)return;stopCkSong();const tok=CKS.tok=(CKS.tok||0)+1;CKS.until=performance.now()+10500;const go=b=>{if(!b||CKS.tok!==tok)return;const g=AC.createGain();g.gain.value=(vol==null?1:vol);g.connect(master);const s=AC.createBufferSource();s.buffer=b;s.connect(g);s.start();CKS.src=s;};if(CKS.buf)go(CKS.buf);else ckRender().then(go);}
(function(){let done=false;['pointerdown','keydown'].forEach(t=>addEventListener(t,()=>setTimeout(()=>{if(done)return;try{if(AC&&typeof acc!=='undefined'&&acc&&acc.skins&&acc.skins.includes('chiikawa')){done=true;try{loadAsset('fx_ck_trio');['gun_ck_rifle','gun_ck_pistol','gun_ck_glove'].forEach(k=>loadAsset(k));}catch(e){}setTimeout(()=>{try{ckRender();}catch(e){}},900);}}catch(e){}},60),{passive:true}));})();
