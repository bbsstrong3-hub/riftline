'use strict';
/* ================= ASSETS: real 3D models (people, guns, arms), baked animations, IK =================
   Models: Microsoft Rocketbox avatars (MIT), Poly Haven / 3D Model Haven / OpenGameArt guns (CC0),
   M4A1 by TORI106 (CC-BY 4.0), Quaternius animations & uzi (CC0). Packed by mini-cry, see credits screen. */
const ASSET_BASE='assets/';
const RLA={};let RLA_ANIMDATA=null;
function RLA_ADD(k,json,b64){RLA[k]={json,b64};}
function RLA_ANIM(d){RLA_ANIMDATA=d;}let RLA_ANIMDATA_B=null;function RLA_ANIM_B(d){RLA_ANIMDATA_B=d;}let RLA_ANIMDATA_C=null;function RLA_ANIM_C(d){RLA_ANIMDATA_C=d;}let RLA_ANIMDATA_D=null;function RLA_ANIM_D(d){RLA_ANIMDATA_D=d;}
const SN=n=>THREE.PropertyBinding.sanitizeNodeName(n);
const AV=(x,y,z)=>new THREE.Vector3(x||0,y||0,z||0),AQ=()=>new THREE.Quaternion();

const AGENT_MODEL={vega:'ch_vega',lumen:'ch_lumen',mist:'ch_mist',hound:'ch_hound',blaze:'ch_blaze',specter:'ch_specter',titan:'ch_titan',echo:'ch_echo',nova:'ch_nova',rift:'ch_rift',ember:'ch_ember',bastion:'ch_bastion',forge:'ch_forge',warden:'ch_warden',sable:'ch_sable',skye:'ch_skye',medic:'ch_medic',sentry:'ch_sentry',bolt:'ch_bolt',raven:'ch_raven',trail:'ch_trail',jack:'ch_jack',orbit:'ch_orbit',nyx:'ch_nyx',bulwark:'ch_bulwark',tempest:'ch_tempest',shade:'ch_shade',jinpung:'ch_jinpung',mecop:'ch_mecop',kr2:'ch_kr2',omega:'ch_kr2',dummy:'ch_dummy'};
// weapon visuals. hands: wrist pos / finger + thumb-side directions in gun space (barrel -Z), curls in degrees
const HR=(pos,f,t,curl)=>({pos,fingers:f,thumb:t,curl:curl||[[25,40,30],65,70,75],thumbCurl:[10,20,20],thumbFold:30});
const HL=(pos,f,t,curl)=>({pos,fingers:f,thumb:t,curl:curl||[50,55,60,65],thumbCurl:[5,10,10],thumbFold:0});
const GUNVIS={
  pistol:{k:'gun_pistol',muzzle:[0,.068,-.175],sight:[0,.083,.022],mag:[0,-.02,.01],
    hands:{right:HR([.022,.023,.08],[0,-.26,-.97],[0,.97,-.26]),left:HL([-.04,0,.075],[.15,-.45,-.88],[.1,.88,-.45],[55,60,65,70])}},
  blaster:{k:'gun_blaster',muzzle:[0,.06,-.2],sight:[0,.1,0],mag:[0,-.03,.02],
    hands:{right:HR([.022,.023,.08],[0,-.26,-.97],[0,.97,-.26]),left:HL([-.04,0,.075],[.15,-.45,-.88],[.1,.88,-.45],[55,60,65,70])}},
  champ:{k:'gun_champ',muzzle:[0,.102,-.56],sight:[0,.152,-.15],mag:[0,-.01,-.12],
    hands:{right:HR([.022,.035,.12],[0,-.29,-.96],[0,.96,-.29]),left:HL([-.045,.035,-.21],[.94,.09,-.33],[-.25,.3,-.92])}},
  karambit:{k:'gun_karambit',muzzle:[0,0,-.3],sight:[0,.1,0],mag:[0,0,0],
    hands:{right:{pos:[.025,.085,0],fingers:[0,-.96,-.29],thumb:[0,.29,-.96],curl:[72,74,78,82],thumbCurl:[10,25,25],thumbFold:35}}},
  clr:{k:'gun_cl_rifle',muzzle:[0,.1,-.6],sight:[0,.15,-.1],mag:[0,-.01,-.12],hands:null},
  qst:{k:'gun_m_sting',muzzle:[0,.05,-.2],sight:[0,.09,0],mag:[0,-.03,0],hands:null},qrk:{k:'gun_m_rake',muzzle:[0,.08,-.6],sight:[0,.12,-.1],mag:[0,-.02,-.1],hands:null},
  qks:{k:'gun_m_kestrel',muzzle:[0,.08,-.7],sight:[0,.14,-.1],mag:[0,-.02,-.1],hands:null},hwr2:{k:'gun_m_hwraith',muzzle:[0,.07,-.62],sight:[0,.15,-.02],mag:[0,-.04,-.1],hands:null},qwr:{k:'gun_m_wraith',muzzle:[0,.07,-.62],sight:[0,.15,-.02],mag:[0,-.04,-.1],hands:null},qcl:{k:'gun_m_coil',muzzle:[0,.08,-.6],sight:[0,.13,-.1],mag:[0,-.02,-.1],hands:null},
  scp:{k:'gun_sc_pistol',muzzle:[0,.06,-.3],sight:[0,.11,0],mag:[0,-.03,.02],hands:null},
  bali:{k:'gun_bali',muzzle:[0,0,-.21],sight:[0,.1,0],mag:[0,0,0],hands:{right:{pos:[.025,.085,.035],fingers:[0,-.96,-.29],thumb:[0,.29,-.96],curl:[70,72,76,80],thumbCurl:[10,20,20],thumbFold:30}}},
  hnl:{k:'gun_hn_lmg',muzzle:[0,.1,-.7],sight:[0,.16,-.1],mag:[0,-.01,-.1],hands:null},
  cls:{k:'gun_cl_smg',muzzle:[0,.1,-.5],sight:[0,.15,-.1],mag:[0,-.01,-.1],hands:null},
  clv:{k:'gun_cl_revolver',muzzle:[0,.06,-.2],sight:[0,.1,0],mag:[0,-.03,.02],hands:null},
  sfr:{k:'gun_sf_rifle',muzzle:[0,.1,-.6],sight:[0,.15,-.1],mag:[0,-.01,-.12],hands:null},
  sfs:{k:'gun_sf_shotgun',muzzle:[0,.1,-.6],sight:[0,.15,-.1],mag:[0,-.01,-.12],hands:null},
  sfp:{k:'gun_sf_pistol',muzzle:[0,.06,-.2],sight:[0,.1,0],mag:[0,-.03,.02],hands:null},
  kunai:{k:'gun_jp_kunai',muzzle:[0,0,-.3],sight:[0,.1,0],mag:[0,0,0],hands:null},
  ckr:{k:'gun_ck_rifle',muzzle:[0,.1,-.6],sight:[0,.15,-.1],mag:[0,-.01,-.12],hands:null},
  ckp:{k:'gun_ck_pistol',muzzle:[0,.06,-.2],sight:[0,.1,0],mag:[0,-.03,.02],hands:null},
  ckg:{k:'gun_ck_glove',muzzle:[0,0,-.3],sight:[0,.1,0],mag:[0,0,0],glove:1,hands:null},
  hwp:{k:'gun_hw_pistol',muzzle:[0,.06,-.2],sight:[0,.1,0],mag:[0,-.03,.02],hands:null},
  hwh:{k:'gun_hw_hammer',muzzle:[0,.06,-.2],sight:[0,.1,0],mag:[0,-.03,.02],hands:null},
  hwsl:{k:'gun_hw_slinger',muzzle:[0,.06,-.2],sight:[0,.1,0],mag:[0,-.03,.02],hands:null},
  hwr:{k:'gun_hw_rifle',muzzle:[0,.1,-.6],sight:[0,.15,-.1],mag:[0,-.01,-.12],hands:null},
  hws:{k:'gun_hw_sniper',muzzle:[0,.1,-.9],sight:[0,.14,-.04],mag:[0,.03,-.09],hands:null},
  hwl:{k:'gun_hw_launcher',muzzle:[0,.05,-.6],sight:[0,.14,-.1],mag:[0,-.01,-.12],hands:null},
  hwk:{k:'gun_hw_knife',muzzle:[0,0,-.32],sight:[0,.1,0],mag:[0,0,0],hands:null},
  xmr:{k:'gun_xm_rifle',muzzle:[0,.1,-.6],sight:[0,.15,-.1],mag:[0,-.01,-.12],hands:null},
  xms:{k:'gun_xm_sniper',muzzle:[0,.1,-.9],sight:[0,.14,-.04],mag:[0,.03,-.09],hands:null},
  vfr:{k:'gun_vf_rifle',muzzle:[0,.1,-.6],sight:[0,.15,-.1],mag:[0,-.01,-.12],hands:null},
  xmk:{k:'gun_xm_knife',muzzle:[0,0,-.32],sight:[0,.1,0],mag:[0,0,0],hands:null},
  uzi:{k:'gun_uzi',auto:.3,muzzle:[0,.06,-.25],sight:[0,.1,-.02],mag:[0,-.08,-.02],
    hands:{right:HR([.022,.03,.06],[0,-.4,-.92],[0,.92,-.4]),left:HL([-.04,-.01,.06],[.15,-.45,-.88],[.1,.88,-.45],[55,60,65,70])}},
  smg:{k:'gun_smg',muzzle:[0,.1,-.445],sight:[0,.225,-.136],mag:[0,-.13,-.13],
    hands:{right:HR([.022,.1,.063],[0,-.633,-.774],[0,.774,-.633]),left:HL([-.022,-.004,-.253],[0,-.1,-1],[0,1,-.1],[60,65,70,75])}},
  shotgun:{k:'gun_shotgun',muzzle:[0,.1,-.64],sight:[0,.132,-.12],mag:[0,.05,-.08],
    hands:{right:HR([.022,.074,.162],[0,-.6,-.8],[0,.8,-.6],[[10,30,30],65,70,75]),left:HL([-.045,.03,-.29],[.94,.09,-.33],[-.25,.3,-.92])}},
  m4:{k:'gun_m4',muzzle:[0,.1,-.53],sight:[0,.16,.035],mag:[0,-.03,-.08],
    hands:{right:HR([.022,.05,.123],[0,-.412,-.911],[0,.911,-.412]),left:HL([-.05,.055,-.19],[.94,.09,-.33],[-.25,.3,-.92])}},
  ak:{k:'gun_ak',muzzle:[0,.102,-.56],sight:[0,.152,-.15],mag:[0,-.01,-.12],
    hands:{right:HR([.022,.035,.12],[0,-.29,-.96],[0,.96,-.29]),left:HL([-.045,.035,-.21],[.94,.09,-.33],[-.25,.3,-.92])}},
  sniper:{k:'gun_sniper',muzzle:[0,.1,-.892],sight:[-.007,.135,-.04],mag:[0,.03,-.09],
    hands:{right:HR([.022,.099,.136],[0,-.6,-.8],[0,.8,-.6],[[10,30,30],65,70,75]),left:HL([-.045,.04,-.28],[.94,.09,-.33],[-.25,.3,-.92])}},
  knife:{k:'gun_knife',muzzle:[0,.1,-.4],sight:[0,.1,0],mag:[0,0,0],
    hands:{right:{pos:[.025,.085,0],fingers:[0,-.96,-.29],thumb:[0,.29,-.96],curl:[70,70,75,80],thumbCurl:[10,20,20],thumbFold:30}}}
};
// halloween models: hands copied from the families they replace; grip spots (u: 0 muzzle..1 back, v: 0 bottom..1 top) picked from side silhouettes
{const H=GUNVIS;['hwp','hwh','hwsl'].forEach(k=>H[k].hands=JSON.parse(JSON.stringify(H.pistol.hands)));['hwr','hwl'].forEach(k=>H[k].hands=JSON.parse(JSON.stringify(H.ak.hands)));H.hws.hands=JSON.parse(JSON.stringify(H.sniper.hands));H.hwk.hands=JSON.parse(JSON.stringify(H.knife.hands));H.ckr.hands=JSON.parse(JSON.stringify(H.ak.hands));H.ckp.hands=JSON.parse(JSON.stringify(H.pistol.hands));H.ckg.hands=JSON.parse(JSON.stringify(H.knife.hands));H.hwk.hands.right.pos=[.022,-.004,.015];}
{const H=GUNVIS;H.xmr.hands=JSON.parse(JSON.stringify(H.ak.hands));H.vfr.hands=JSON.parse(JSON.stringify(H.ak.hands));H.kunai.hands=JSON.parse(JSON.stringify(H.karambit.hands));H.sfr.hands=JSON.parse(JSON.stringify(H.ak.hands));H.sfs.hands=JSON.parse(JSON.stringify((H.shotgun||H.ak).hands));H.sfp.hands=JSON.parse(JSON.stringify(H.pistol.hands));H.clr.hands=JSON.parse(JSON.stringify(H.ak.hands));H.clv.hands=JSON.parse(JSON.stringify(H.pistol.hands));H.cls.hands=JSON.parse(JSON.stringify((H.smg||H.ak).hands));H.hnl.hands=JSON.parse(JSON.stringify(H.ak.hands));H.scp.hands=JSON.parse(JSON.stringify(H.pistol.hands));H.qst.hands=JSON.parse(JSON.stringify(H.pistol.hands));H.qrk.hands=JSON.parse(JSON.stringify((H.shotgun||H.ak).hands));H.qks.hands=JSON.parse(JSON.stringify(H.ak.hands));H.qcl.hands=JSON.parse(JSON.stringify(H.ak.hands));H.qwr.hands=JSON.parse(JSON.stringify(H.ak.hands));H.hwr2.hands=JSON.parse(JSON.stringify(H.ak.hands));H.xms.hands=JSON.parse(JSON.stringify(H.sniper.hands));H.xmk.hands=JSON.parse(JSON.stringify(H.knife.hands));}
const HWN={gun_hw_pistol:{v:'hwp',L:.25,p:1},gun_hw_hammer:{v:'hwh',L:.29,p:1},gun_hw_slinger:{v:'hwsl',L:.28,p:1},
  gun_hw_rifle:{v:'hwr',L:.9,G:[.58,.5],H:[.3,.6]},gun_hw_sniper:{v:'hws',L:1.1,G:[.73,.38],H:[.35,.42]},gun_hw_launcher:{v:'hwl',L:.82,G:[.64,.33],H:[.42,.2]},
  gun_hw_knife:{v:'hwk',L:.33,G:[.8,.8],knife:1},
  gun_ck_rifle:{v:'ckr',L:.86,G:[.66,.45],H:[.25,.62]},gun_ck_pistol:{v:'ckp',L:.27,p:1},
  // holiday (Meshy, 2026-12): rifle/sniper barrel -X like the halloween set; the candy cane knife is pre-turned blade +Y in its file
  gun_xm_rifle:{v:'xmr',L:.9,G:[.68,.42],H:[.33,.62]},gun_xm_sniper:{v:'xms',L:1.1,G:[.74,.36],H:[.47,.42]},gun_xm_knife:{v:'xmk',L:.36,G:[.78,.42],knife:1},
  // 공허불 1.0 (Meshy, 2026-12): LANCE only, barrel -X, long bayonet up front
  gun_vf_rifle:{v:'vfr',L:1.02,G:[.79,.5],H:[.42,.62]},
  // SF 세트 (Meshy): SABER, BREAKER, HAMMER; barrels -X
  gun_sf_rifle:{v:'sfr',L:.88,G:[.69,.48],H:[.36,.68]},gun_sf_shotgun:{v:'sfs',L:.95,G:[.78,.4],H:[.38,.6]},gun_sf_pistol:{v:'sfp',L:.27,p:1},
  // 천공 세트 (Meshy): LANCE vandal, HAMMER revolver
  gun_cl_rifle:{v:'clr',L:.9,G:[.7,.5],H:[.33,.68]},gun_cl_revolver:{v:'clv',L:.3,p:1},gun_cl_smg:{v:'cls',L:.74,G:[.65,.44],H:[.33,.65]},
  // 정찰자 세트: VIPER heavy cannon module, HAMMER suppressed scout pistol (assembled from the knolled parts: pistol + suppressor + red dot + light)
  gun_hn_lmg:{v:'hnl',L:.82,G:[.72,.25],H:[.42,.55]},gun_sc_pistol:{v:'scp',L:.42,p:1},
  // new guns, made with Meshy: STING, RAKE, KESTREL, COIL
  gun_m_sting:{v:'qst',L:.34,p:1},gun_m_rake:{v:'qrk',L:.95,G:[.66,.36],H:[.17,.62]},gun_m_kestrel:{v:'qks',L:1.15,G:[.71,.36],H:[.4,.66]},gun_m_hwraith:{v:'hwr2',L:1.02,G:[.72,.33],H:[.42,.5]},gun_m_wraith:{v:'qwr',L:.98,G:[.65,.36],H:[.34,.47]},gun_m_coil:{v:'qcl',L:1.1,G:[.8,.34],H:[.41,.62]}};
// game weapon -> visual (+ scale, extra parts)
const WVIS={kunaix:{v:'kunai'},pike:{v:'pistol'},dart:{v:'uzi'},hammer:{v:'pistol',s:1.14,tint:.55},sting:{v:'qst'},rake:{v:'qrk'},kestrel:{v:'qks'},coil:{v:'qcl'},wasp:{v:'smg'},breaker:{v:'shotgun'},
  saber:{v:'m4'},sparrow:{v:'m4',scope:1,s:1.04},lance:{v:'ak'},wraith:{v:'qwr'},viper:{v:'ak',drum:1,bipod:1,s:1.08},longbow:{v:'sniper'},knife:{v:'knife'},twin:{v:'blaster'},pumpkin:{v:'hwl'},slinger:{v:'hwsl'}};
const wvis=wid=>WVIS[wid]||WVIS.lance;
// skins that swap the whole model for some weapons
const SKIN_MODEL={champions:{lance:'champ',knife:'karambit'},halloween:{pike:'hwp',hammer:'hwh',lance:'hwr',longbow:'hws',knife:'hwk'},jacko:{hammer:'hwsl',breaker:'hwl'},chiikawa:{lance:'ckr',pike:'ckp',knife:'ckg'},holiday:{lance:'xmr',longbow:'xms',knife:'xmk'},voidfire:{lance:'vfr'},demon:{knife:'kunai'},sf:{saber:'sfr',breaker:'sfs',hammer:'sfp'},celestial:{lance:'clr',hammer:'clv',wasp:'cls'},hunter:{viper:'hnl',hammer:'scp',wraith:'hwr2',knife:'bali'}};
const skinModelKey=(wid,skinId)=>{const o=SKIN_MODEL[skinId]&&SKIN_MODEL[skinId][wid];return o?GUNVIS[o].k:null;};
function wvisFor(wid,skinId){const k=skinModelKey(wid,skinId);if(k){if(PREP[k])return {v:SKIN_MODEL[skinId][wid],own:1};loadAsset(k);}return wvis(wid);}
const skinModelReady=(wid,skinId)=>{const k=skinModelKey(wid,skinId);return !k||!!PREP[k];};
const gunvis=wid=>GUNVIS[wvis(wid).v];

/* ---------- loading ---------- */
const ASSETS={gltf:{},pending:{},failed:{},prog:{done:0,total:0},ok:true};
// assets that were rebuilt carry a version so a browser never mixes an old cached copy with new code
const ASSET_VER={ch_shade:'fit2',gun_m_sting:'r2',ch_nova:'n4',ch_rift:'n5',ch_blaze:'n5',ch_trail:'n5',ch_hound:'n5',ch_tempest:'n4',ch_nyx:'n4',ch_bolt:'n4',ch_bulwark:'n4',ch_forge:'n5',ch_lumen:'n5',ch_medic:'n4',ch_orbit:'n5',ch_skye:'n5'};
function loadScriptP(src){return new Promise((res,rej)=>{const s=document.createElement('script');const k=(src.match(/([a-z0-9_]+)\.js$/)||[])[1];s.src=src+(k&&ASSET_VER[k]?'?v='+ASSET_VER[k]:'');s.charset='utf-8';s.async=true;s.onload=()=>res();s.onerror=()=>rej(new Error('script '+src));document.head.appendChild(s);});}
function b64bytes(s){const bin=atob(s);const n=bin.length;const u=new Uint8Array(n);for(let i=0;i<n;i++)u[i]=bin.charCodeAt(i);return u;}
function glbFrom(json,b64){
  const enc=new TextEncoder();let js=enc.encode(JSON.stringify(json));const jp=(4-js.length%4)%4;
  const bin=b64bytes(b64);const bp=(4-bin.length%4)%4;
  const total=12+8+js.length+jp+8+bin.length+bp;const buf=new ArrayBuffer(total);const dv=new DataView(buf);const u8=new Uint8Array(buf);
  dv.setUint32(0,0x46546C67,true);dv.setUint32(4,2,true);dv.setUint32(8,total,true);
  dv.setUint32(12,js.length+jp,true);dv.setUint32(16,0x4E4F534A,true);u8.set(js,20);for(let i=0;i<jp;i++)u8[20+js.length+i]=0x20;
  let o=20+js.length+jp;dv.setUint32(o,bin.length+bp,true);dv.setUint32(o+4,0x004E4942,true);u8.set(bin,o+8);
  return buf;
}
function loadAsset(k){
  if(ASSETS.gltf[k])return Promise.resolve(ASSETS.gltf[k]);
  if(ASSETS.pending[k])return ASSETS.pending[k];
  ASSETS.prog.total++;
  const p=(RLA[k]?Promise.resolve():loadScriptP(ASSET_BASE+k+'.js')).then(()=>new Promise((res,rej)=>{
    const d=RLA[k];if(!d)return rej(new Error('no data '+k));
    if(d.json.bali){baliDecode(d.json,d.b64).then(sc=>{const g={scene:sc};delete RLA[k];ASSETS.gltf[k]=g;prepAsset(k,g);ASSETS.prog.done++;res(g);},rej);return;}
    const L=new THREE.GLTFLoader();L.parse(glbFrom(d.json,d.b64),ASSET_BASE,g=>{delete RLA[k];ASSETS.gltf[k]=g;prepAsset(k,g);ASSETS.prog.done++;res(g);},e=>rej(e));
  })).catch(e=>{ASSETS.failed[k]=String(e);ASSETS.prog.done++;console.warn('asset failed',k,e);return null;});
  ASSETS.pending[k]=p;return p;
}
let animReadyB=null;
let animReadyC=null;
function loadAnimsC(){if(animReadyC)return animReadyC;animReadyC=(RLA_ANIMDATA_C?Promise.resolve():loadScriptP(ASSET_BASE+'anim_c.js')).then(()=>{ANIM_C=decodeAnimSet(RLA_ANIMDATA_C);}).catch(e=>{console.warn('anim_c failed',e);});return animReadyC;}
let animReadyD=null;
function loadAnimsD(){if(animReadyD)return animReadyD;animReadyD=(RLA_ANIMDATA_D?Promise.resolve():loadScriptP(ASSET_BASE+'anim_d.js')).then(()=>{ANIM_D=decodeAnimSet(RLA_ANIMDATA_D);}).catch(e=>{console.warn('anim_d failed',e);});return animReadyD;}
const animSetOf=k=>k==='ch_jack'?'d':MIX_KEYS.has(k)?'c':BIPED_KEYS.has(k)?'b':'a';
function loadAnimsFor(k){const s=animSetOf(k);return s==='b'?loadAnimsB():s==='c'?loadAnimsC():s==='d'?loadAnimsD():loadAnims();}
const animOf=s=>s==='b'?ANIM_B:s==='c'?ANIM_C:s==='d'?ANIM_D:ANIM;
function loadAnimsB(){if(animReadyB)return animReadyB;animReadyB=(RLA_ANIMDATA_B?Promise.resolve():loadScriptP(ASSET_BASE+'anim_b.js')).then(()=>{ANIM_B=decodeAnimSet(RLA_ANIMDATA_B);}).catch(e=>{console.warn('anim_b failed',e);});return animReadyB;}
let animReady=null;
function loadAnims(){if(animReady)return animReady;animReady=(RLA_ANIMDATA?Promise.resolve():loadScriptP(ASSET_BASE+'anim.js')).then(()=>decodeAnims()).catch(e=>{console.warn('anim failed',e);ASSETS.ok=false;});return animReady;}
function needAssets(keys){return Promise.all([loadAnims()].concat(keys.filter(k=>animSetOf(k)!=='a').map(loadAnimsFor),keys.map(loadAsset)));}
function haveChar(agent){const k=AGENT_MODEL[agent]||'ch_vega';return !!ASSETS.gltf[k]&&!!ANIM&&!!animOf(animSetOf(k));}
function haveGun(wid){const k=gunvis(wid).k;if(!ASSETS.gltf[k]&&!ASSETS.failed[k]&&(k.startsWith('gun_hw_')||k.startsWith('gun_ck_')||k.startsWith('gun_xm_')||k.startsWith('gun_vf_')||k.startsWith('gun_jp_')||k.startsWith('gun_sf_')||k.startsWith('gun_cl_')||k.startsWith('gun_hn_')||k.startsWith('gun_sc_')))loadAsset(k);return !!ASSETS.gltf[k];}
function agentKeys(list){return [...new Set(list.map(a=>AGENT_MODEL[a]||'ch_vega'))];}
function gunKeys(list){return [...new Set(list.map(w=>gunvis(w).k))];}
// the 14 remade agents use the same skeleton as VEGA now, so they play set 'a'
const BIPED_KEYS=new Set(['ch_ember','ch_bastion','ch_warden','ch_sable','ch_sentry','ch_raven']);
const MIX_KEYS=new Set(['ch_kr2']);
const ALL_GUN_KEYS=[...new Set(Object.values(GUNVIS).map(g=>g.k))].filter(k=>k!=='gun_champ'&&k!=='gun_karambit'&&!k.startsWith('gun_hw_')&&!k.startsWith('gun_ck_')&&!k.startsWith('gun_xm_')&&!k.startsWith('gun_vf_')&&!k.startsWith('gun_jp_')&&!k.startsWith('gun_sf_')&&!k.startsWith('gun_cl_')&&!k.startsWith('gun_hn_')&&!k.startsWith('gun_sc_')&&k!=='gun_bali');

/* ---------- animations ---------- */
let ANIM=null,ANIM_B=null,ANIM_C=null,ANIM_D=null;
function decodeAnims(){ANIM=decodeAnimSet(RLA_ANIMDATA);}
function decodeAnimSet(D){
  if(!D)throw new Error('no anim');
  const i16=s=>{const u=b64bytes(s);return new Int16Array(u.buffer,u.byteOffset,u.length>>1);};
  const A={fps:D.fps,bones:D.bones,clips:{}};
  for(const [name,c] of Object.entries(D.clips)){
    const q=i16(c.q),hp=i16(c.hp);const n=c.n,nb=D.bones.length;
    const times=new Float32Array(n);for(let i=0;i<n;i++)times[i]=Math.min(c.dur,i/D.fps);
    const tracks=[];
    for(let b=0;b<nb;b++){const v=new Float32Array(n*4);for(let i=0;i<n;i++){let x=q[(i*nb+b)*4]/32767,y=q[(i*nb+b)*4+1]/32767,z=q[(i*nb+b)*4+2]/32767,w=q[(i*nb+b)*4+3]/32767;const l=Math.hypot(x,y,z,w)||1;v[i*4]=x/l;v[i*4+1]=y/l;v[i*4+2]=z/l;v[i*4+3]=w/l;}
      tracks.push({bone:D.bones[b],v});}
    const keepZ=name==='Death'||name==='Death2'||name==='Roll';
    const hv=new Float32Array(n*3);for(let i=0;i<n;i++){hv[i*3]=hp[i*3]/1000;hv[i*3+1]=hp[i*3+1]/1000;hv[i*3+2]=keepZ?hp[i*3+2]/1000:0;}
    A.clips[name]={dur:c.dur,times,tracks,hip:hv,stride:c.stride};
  }
  return A;
}
function clipsFor(prep){
  if(prep.clips)return prep.clips;const out={};
  for(const [name,c] of Object.entries(ANIM.clips)){
    const tr=c.tracks.filter(t=>prep.bones[t.bone]).map(t=>new THREE.QuaternionKeyframeTrack(t.bone+'.quaternion',c.times,t.v));
    const by=prep.bodyRest;const hv=new Float32Array(c.hip.length);for(let i=0;i<hv.length;i+=3){hv[i]=by.x+c.hip[i];hv[i+1]=by.y+c.hip[i+1]*prep.legK;hv[i+2]=by.z+c.hip[i+2];}
    tr.push(new THREE.VectorKeyframeTrack('Body.position',c.times,hv));
    out[name]=new THREE.AnimationClip(name,c.dur,tr);
  }
  prep.clips=out;return out;
}

/* ---------- per-asset preparation ---------- */

// smooth an auto-rigged mesh's skin weights: vertices that sit on the same spot (UV seams, cut faces) get the same weights so the
/* faces ride the head bone: in the generated models half of the chin and nose was tied to the chest, so a nod stretched the face */
(function(){const ss=(a,b,x)=>{const k=Math.max(0,Math.min(1,(x-a)/(b-a)));return k*k*(3-2*k);},lp=(a,b,k)=>a+(b-a)*k;
// measured from the head bone: lo = the bottom of the gap between neck and collar, chin = height under the chin, thr = how far forward the throat is, n = where the neck starts and stops bending
const CF=window.HEADFIX={medic:{lo:-.0105,chin:-.006,thr:.150,n:[-.014,.030],col:{y:[.042,.052],k:.45,J:[[.08,.080],[.12,.070],[.14,.057],[.16,.047],[.18,.037],[.20,.032]]}},nova:{lo:-.0105,chin:.010,thr:.045,n:[-.014,.024]},
  blaze:{lo:-.0245,chin:-.020,thr:.108,n:[-.020,.022],col:{y:[.024,.036],k:.25,J:[[.10,.080],[.12,.068],[.14,.056],[.16,.046],[.18,.040]]}},trail:{lo:.0115,chin:.026,thr:.150,n:[.010,.044]}};
window.fixHead=function(root,bones,id,dbg){const q=CF[id];if(!q)return 0;let done=0;const v=new THREE.Vector3(),rep=[];root.traverse(o=>{if(!o.isSkinnedMesh||o.geometry._hf)return;const B=o.skeleton.bones,hi=B.indexOf(bones.Head);let ci=B.indexOf(bones.Chest);if(hi<0)return;if(ci<0)ci=B.findIndex(b=>/Chest/.test(b.name));if(ci<0)return;
  const G=o.geometry,P=G.attributes.position,I=G.attributes.skinIndex,W=G.attributes.skinWeight;if(!I||!W)return;const hp=new THREE.Vector3().setFromMatrixPosition(o.skeleton.boneInverses[hi].clone().invert());const mx=W.normalized?(W.array instanceof Uint8Array?255:65535):1,N=P.count;
  // points near the head; the same spot counts once
  const X=new Float32Array(N*3),id_=new Int32Array(N).fill(-1),key=new Map(),R=[];const hw=new Float32Array(N);
  for(let i=0;i<N;i++){v.fromBufferAttribute(P,i).applyMatrix4(o.bindMatrix).sub(hp);X[i*3]=v.x;X[i*3+1]=v.y;X[i*3+2]=v.z;for(let j=0;j<4;j++)if(I.array[i*4+j]===hi)hw[i]+=W.array[i*4+j]/mx;if(v.y<q.lo||Math.hypot(v.x,v.z)>.55)continue;const k=Math.round(v.x*5e3)+','+Math.round(v.y*5e3)+','+Math.round(v.z*5e3);let r=key.get(k);if(r==null){r=R.length;key.set(k,r);R.push({y:v.y,h:0,n:0,a:[],c:-1,x:v.x});}id_[i]=r;R[r].h+=hw[i];R[r].n++;}
  const T=G.index?G.index.array:null,nt=T?T.length:N;for(let t=0;t<nt;t+=3){const a=id_[T?T[t]:t],b=id_[T?T[t+1]:t+1],c=id_[T?T[t+2]:t+2];if(a>=0&&b>=0){R[a].a.push(b);R[b].a.push(a);}if(b>=0&&c>=0){R[b].a.push(c);R[c].a.push(b);}if(a>=0&&c>=0){R[a].a.push(c);R[c].a.push(a);}}
  // pieces that hang together above the gap
  const C=[];R.forEach((r,s)=>{if(r.c>=0)return;const c=C.length,st=[s];r.c=c;const q_={n:0,h:0,y0:9,y1:-9,x:0};while(st.length){const u=R[st.pop()];q_.n++;q_.h+=u.h/u.n;q_.y0=Math.min(q_.y0,u.y);q_.y1=Math.max(q_.y1,u.y);q_.x+=u.x;for(const w of u.a)if(R[w].c<0){R[w].c=c;st.push(w);}}q_.h/=q_.n;q_.x/=q_.n;C.push(q_);});
  // the head = the biggest piece that reaches the top; loose bits high up that already belonged mostly to the head go along
  const big=C.filter(c=>c.h>.45).sort((a,b)=>b.n-a.n)[0];if(!big)return;C.forEach(c=>{c.k=c===big?2:(c.h>.60&&c.y0>q.chin-.02)?1:(c.h>.86)?1:0;});
  if(dbg)rep.push(...C.filter(c=>c.n>20).sort((a,b)=>b.n-a.n).slice(0,14).map(c=>[c.n,+c.h.toFixed(2),+c.y0.toFixed(3),+c.y1.toFixed(3),+c.x.toFixed(2),c.k].join(' ')));
  for(let i=0;i<N;i++){const y=X[i*3+1],z=X[i*3+2];if(y<-.22||Math.hypot(X[i*3],z)>.55)continue;let w;const r=id_[i];if(r<0)w=0;else{const k=C[R[r].c].k;if(k===0)w=0;else if(k===1)w=1;else{const f=ss(q.thr-.006,q.thr+.016,z);w=ss(lp(q.n[0],q.chin-.016,f),lp(q.n[1],q.chin-.002,f),y);if(q.col&&y<q.col.y[1]){const J=q.col.J;let j=J[0][1];for(let e=1;e<J.length;e++){if(z>=J[e][0])j=J[e][1];else if(z>J[e-1][0]){j=lp(J[e-1][1],J[e][1],(z-J[e-1][0])/(J[e][0]-J[e-1][0]));break;}}j-=Math.max(0,q.col.y[0]-y)*q.col.k;w*=1-(1-ss(q.col.y[0],q.col.y[1],y))*ss(j,j+.009,Math.abs(X[i*3]));}}}
    const h0=hw[i];if(Math.abs(w-h0)<.004)continue;const o2=[];let s=0;for(let j=0;j<4;j++){const b=I.array[i*4+j],u=W.array[i*4+j]/mx;if(b!==hi&&u>0){o2.push([b,u]);s+=u;}}if(!o2.length||s<1e-4){o2.length=0;o2.push([ci,1]);}o2.sort((a,b)=>b[1]-a[1]);o2.length=Math.min(3,o2.length);s=o2.reduce((a,b)=>a+b[1],0);
    const nb=[hi,ci,ci,ci],nw=[w,0,0,0];o2.forEach((e,j)=>{nb[j+1]=e[0];nw[j+1]=(1-w)*e[1]/s;});for(let j=0;j<4;j++){I.array[i*4+j]=nb[j];W.array[i*4+j]=mx===1?nw[j]:Math.round(nw[j]*mx);}done++;}
  I.needsUpdate=W.needsUpdate=true;G._hf=1;});return dbg?rep:done;};
})();
// cloth can't tear open, then a few relaxation passes so a bend spreads over the sleeve instead of folding at one edge loop
function smoothSkin(geo,iters,lam){const pa=geo.attributes.position,si=geo.attributes.skinIndex,sw=geo.attributes.skinWeight;if(!si||!sw)return;const n=pa.count;
  const key=new Map(),wid=new Int32Array(n);let m=0;for(let i=0;i<n;i++){const k=Math.round(pa.getX(i)*2e3)+','+Math.round(pa.getY(i)*2e3)+','+Math.round(pa.getZ(i)*2e3);let id=key.get(k);if(id==null){id=m++;key.set(k,id);}wid[i]=id;}
  let W=Array.from({length:m},()=>new Map());const cnt=new Float32Array(m);const G=['getX','getY','getZ','getW'];
  for(let i=0;i<n;i++){const mp=W[wid[i]];cnt[wid[i]]++;for(let c=0;c<4;c++){const w=sw[G[c]](i);if(w>0){const b=si[G[c]](i);mp.set(b,(mp.get(b)||0)+w);}}}
  W.forEach((mp,id)=>mp.forEach((v,b)=>mp.set(b,v/cnt[id])));
  const nb=Array.from({length:m},()=>new Set());const ix=geo.index?geo.index.array:null;const tn=ix?ix.length:n;
  for(let t=0;t<tn;t+=3){const a=wid[ix?ix[t]:t],b=wid[ix?ix[t+1]:t+1],c=wid[ix?ix[t+2]:t+2];nb[a].add(b);nb[a].add(c);nb[b].add(a);nb[b].add(c);nb[c].add(a);nb[c].add(b);}
  for(let it=0;it<iters;it++){const N=W.map((mp,id)=>{const out=new Map();mp.forEach((v,b)=>out.set(b,v*(1-lam)));const k=nb[id].size;if(!k)return mp;
      nb[id].forEach(j=>W[j].forEach((v,b)=>out.set(b,(out.get(b)||0)+v*lam/k)));return out;});W=N;}
  for(let i=0;i<n;i++){const e=[...W[wid[i]].entries()].sort((x,y)=>y[1]-x[1]).slice(0,4);const tot=e.reduce((a,x)=>a+x[1],0)||1;
    for(let c=0;c<4;c++){si[G[c]](i);const x=e[c];const set='set'+G[c].slice(3);si[set](i,x?x[0]:0);sw[set](i,x?x[1]/tot:0);}}
  si.needsUpdate=true;sw.needsUpdate=true;}
const RS_MAX=400;
const NEW_RIG=new Set(['ch_nova','ch_rift','ch_blaze','ch_trail','ch_hound','ch_tempest','ch_nyx','ch_bolt','ch_bulwark','ch_forge','ch_lumen','ch_medic','ch_orbit','ch_skye']);
const PREP={};
function prepAsset(k,g){
  const sc=g.scene;sc.updateMatrixWorld(true);
  sc.traverse(o=>{if(o.geometry)o.geometry._shared=true;const ms=o.material?(Array.isArray(o.material)?o.material:[o.material]):[];ms.forEach(m=>{['map','normalMap','roughnessMap','metalnessMap','emissiveMap'].forEach(t=>{if(m[t])m[t]._shared=true;});});});
  const P={k,scene:sc};PREP[k]=P;
  if(k==='ch_shade'||k==='ch_jinpung'||k==='ch_mecop'||NEW_RIG.has(k))sc.traverse(o=>{if(o.isSkinnedMesh)smoothSkin(o.geometry,3,.5);});
  {const hk={ch_medic:'medic',ch_nova:'nova',ch_blaze:'blaze',ch_trail:'trail'}[k];if(hk)sc.traverse(o=>{if(o.isSkinnedMesh&&o.skeleton){const g=n=>o.skeleton.bones.find(b=>b.name===n);const H=g('Head');if(H)fixHead(o,{Head:H,Chest:g('Chest')||g('Torso')},hk);}});}
  if(NEW_RIG.has(k))sc.traverse(o=>{if(o.isMesh&&o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.side=THREE.DoubleSide);}); // generated meshes: no see-through holes from flipped faces // auto-rigged: no torn sleeves
  if(k.startsWith('ch_')){
    const bones={};sc.traverse(o=>{if(o.isBone||(o.name==='Body'&&!o.isMesh))bones[o.name]=o;if(o.isMesh){o.frustumCulled=false;}});
    P.bones=bones;P.height=(g.parser&&g.parser.json.scenes[0].extras&&g.parser.json.scenes[0].extras.height)||1.8;
    P.set=animSetOf(k);P.biped=P.set!=='a';
    if(P.biped){const bb=new THREE.Box3();sc.traverse(o=>{if(o.isSkinnedMesh){o.geometry.computeBoundingBox();const g=o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld);bb.union(g);}});let h=bb.max.y-bb.min.y;if(!(h>.5)){const b2=new THREE.Box3();sc.traverse(o=>{if(o.isSkinnedMesh)b2.union(o.geometry.boundingBox);});h=b2.max.y-b2.min.y;}P.height=Math.max(.5,h);}
    P.scale=1.76/P.height;P.bodyRest=bones.Body?bones.Body.position.clone():AV();
    const leg=bones.Body&&bones.FootL?bones.Body.getWorldPosition(AV()).y-bones.FootL.getWorldPosition(AV()).y:.85;const ps=bones.Body&&bones.Body.parent?bones.Body.parent.getWorldScale(AV()).y:1;P.legK=leg/.8573/(ps||1);
  }else if(k==='arms'){
    const bones={};sc.traverse(o=>{if(o.isBone)bones[o.name]=o;if(o.isMesh)o.frustumCulled=false;});P.bones=bones;
  }else if(k.startsWith('gun_')){
    // normalise odd-scaled models (uzi) to ~0.32 m along their long axis, barrel -Z
    const box=new THREE.Box3().setFromObject(sc);const sz=box.getSize(AV());
    if(k==='gun_uzi'){const L=Math.max(sz.x,sz.y,sz.z);const wrap=new THREE.Group();const s=.30/L;
      while(sc.children.length)wrap.add(sc.children[0]);sc.add(wrap);wrap.scale.setScalar(s);
      if(sz.x>=sz.z&&sz.x>=sz.y)wrap.rotation.y=Math.PI/2; // long axis x -> z
      sc.updateMatrixWorld(true);const b2=new THREE.Box3().setFromObject(sc);const c=b2.getCenter(AV());
      // grip ~ 35% from the back, origin a little under the bore
      wrap.position.set(-c.x,-(b2.min.y+(b2.max.y-b2.min.y)*.55),-(b2.max.z-(b2.max.z-b2.min.z)*.3));sc.updateMatrixWorld(true);
      const b3=new THREE.Box3().setFromObject(sc);P.box=b3;
      // muzzle at the most negative z
      GUNVIS.uzi.muzzle=[0,(b3.max.y+b3.min.y)/2+.01,b3.min.z];}
    if(k==='gun_jp_kunai'){ // 데몬 단검: blade -X, finger ring +X in its file; held by the wrapped handle, ring just behind the fist
      const wrap=new THREE.Group();while(sc.children.length)wrap.add(sc.children[0]);sc.add(wrap);wrap.rotation.y=-Math.PI/2;sc.updateMatrixWorld(true);let b=new THREE.Box3().setFromObject(sc);
      wrap.scale.setScalar(.34/(b.max.z-b.min.z));sc.updateMatrixWorld(true);b=new THREE.Box3().setFromObject(sc);const l=b.max.z-b.min.z;
      wrap.position.set(-(b.min.x+b.max.x)/2,-(b.min.y+b.max.y)/2,-(b.max.z-l*.25));sc.updateMatrixWorld(true);const b3=new THREE.Box3().setFromObject(sc);GUNVIS.kunai.muzzle=[0,0,b3.min.z];
      sc.traverse(o=>{if(o.isMesh&&o.material){o.material.side=THREE.FrontSide;}});}
    if(k==='gun_champ'||k==='gun_karambit'){const wrap=new THREE.Group();while(sc.children.length)wrap.add(sc.children[0]);sc.add(wrap);wrap.rotation.y=-Math.PI/2;
      sc.updateMatrixWorld(true);let b=new THREE.Box3().setFromObject(sc);const len=b.max.z-b.min.z;
      if(k==='gun_champ'){wrap.scale.setScalar(.88/len);sc.updateMatrixWorld(true);b=new THREE.Box3().setFromObject(sc);wrap.position.set(-(b.min.x+b.max.x)/2,.148-b.max.y,.32-b.max.z);
        sc.updateMatrixWorld(true);const b3=new THREE.Box3().setFromObject(sc);GUNVIS.champ.muzzle=[0,.1,b3.min.z];}
      else{wrap.scale.setScalar(.36/len);sc.updateMatrixWorld(true);b=new THREE.Box3().setFromObject(sc);const h=b.max.y-b.min.y,l=b.max.z-b.min.z;
        // grip: the handle sits in the upper part, a little behind the middle (ring at the back, blade curving down in front)
        wrap.position.set(-(b.min.x+b.max.x)/2,-(b.max.y-h*.2),-(b.max.z-l*.36));sc.updateMatrixWorld(true);const b3=new THREE.Box3().setFromObject(sc);GUNVIS.karambit.muzzle=[0,b3.min.y*.5,b3.min.z];}
      sc.traverse(o=>{if(o.isMesh&&o.material){o.material.side=THREE.FrontSide;}});}
    if(k==='gun_blaster'){const L=Math.max(sz.x,sz.y,sz.z);const wrap=new THREE.Group();while(sc.children.length)wrap.add(sc.children[0]);sc.add(wrap);wrap.scale.setScalar(.24/L);wrap.rotation.y=Math.PI;
      sc.updateMatrixWorld(true);const b2=new THREE.Box3().setFromObject(sc);const c=b2.getCenter(AV());
      {const pts=[];const v=AV();sc.traverse(o=>{if(!o.isMesh)return;const pa=o.geometry.attributes.position;for(let i=0;i<pa.count;i++){v.fromBufferAttribute(pa,i).applyMatrix4(o.matrixWorld);pts.push(v.clone());}});
       const h=b2.max.y-b2.min.y;const low=pts.filter(p=>p.y<b2.min.y+h*.3);const g=low.reduce((a,p)=>a.add(p),AV()).multiplyScalar(1/Math.max(1,low.length));
       const gTop=b2.min.y+h*.3;GUNVIS.blaster._grip=[g.x,gTop,g.z];
       wrap.position.set(-g.x,-gTop-.005,-g.z+.055);}
      sc.updateMatrixWorld(true);
      const b3=new THREE.Box3().setFromObject(sc);GUNVIS.blaster.muzzle=[0,(b3.max.y+b3.min.y)/2+.01,b3.min.z];GUNVIS.blaster.sight=[0,b3.max.y+.005,.0];
      sc.traverse(o=>{if(o.isMesh&&o.material.map){o.material.map.magFilter=THREE.NearestFilter;}});}
    if(HWN[k])hwPrep(sc,k);
    if(k==='gun_ck_glove'){const wrap=new THREE.Group();while(sc.children.length)wrap.add(sc.children[0]);sc.add(wrap);sc.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(sc);const c=b.getCenter(AV());wrap.position.sub(c);P.gloveLen=b.max.y-b.min.y;sc.traverse(o=>{if(o.isMesh&&o.material)o.material.side=THREE.FrontSide;});}
    P.box=new THREE.Box3().setFromObject(sc);
    try{splitMag(sc,k,P);}catch(err){console.warn('splitMag',k,err);}
    try{splitParts(sc,k,P);}catch(err){console.warn('splitParts',k,err);}
    sc.traverse(o=>{if(o.isMesh){o.castShadow=false;o.frustumCulled=false;}});
  }
}

/* ---------- magazine split: find the box that hangs under the receiver in front of the grip and make it its own part,
   so the first-person reload can pull it out and seat a new one (works on any imported rifle/SMG/sniper) ---------- */

// moving parts besides the magazine, cut out of the model the same way: a pistol's slide, a rifle's bolt cover at the ejection port,
// a pistol-grip magazine; plus where spent casings leave the gun (P.port)
function splitParts(sc,k,P){
  if(/knife|glove|karambit|kunai|bali|launcher|blaster|slinger/.test(k))return;
  const gv=Object.values(GUNVIS).find(x=>x.k===k);if(!gv||!gv.muzzle)return;
  sc.updateMatrixWorld(true);const box=P.box;const my=gv.muzzle[1];
  const pistolish=/pistol/.test(k),revolver=/hammer/.test(k);const gz=(HWN[k]&&!HWN[k].p)?.10:0;
  const meshes=[];sc.traverse(o=>{if(o.isMesh&&!o.isSkinnedMesh&&o.geometry&&o.geometry.attributes.position&&!Array.isArray(o.material)&&!(o.parent&&o.parent.name==='RL_MAG'))meshes.push(o);});
  const A=AV(),B=AV(),C=AV();
  const each=(o,f)=>{const g=o.geometry,pa=g.attributes.position,ix=g.index;const n=ix?ix.count:pa.count;
    for(let i=0;i<n;i+=3){const a=ix?ix.getX(i):i,b=ix?ix.getX(i+1):i+1,c=ix?ix.getX(i+2):i+2;
      A.fromBufferAttribute(pa,a).applyMatrix4(o.matrixWorld);B.fromBufferAttribute(pa,b).applyMatrix4(o.matrixWorld);C.fromBufferAttribute(pa,c).applyMatrix4(o.matrixWorld);
      f(a,b,c,(A.x+B.x+C.x)/3,(A.y+B.y+C.y)/3,(A.z+B.z+C.z)/3);}};
  // ejection port: just above the bore line, above the magazine on rifles, on the slide just ahead of the grip on pistols
  const mz=gv.mag&&gv.mag[2]?gv.mag[2]:gz-.08;
  let pz=pistolish?gz-.035:revolver?gz-.03:Math.min(gz-.04,mz+.02);const py=my+(pistolish?.012:.006);
  let px=-1;for(const o of meshes)each(o,(a,b,c,cx,cy,cz)=>{if(Math.abs(cz-pz)<.02&&Math.abs(cy-py)<.015&&cx>px&&cx<.06)px=cx;});
  if(px<0)px=.015;P.port=AV(px,py,pz);
  const cutOut=(name,test,org)=>{let n=0;const plan=[];for(const o of meshes){const keep=[],part=[];each(o,(a,b,c,cx,cy,cz)=>{(test(cx,cy,cz)?part:keep).push(a,b,c);});if(part.length){n+=part.length/3;plan.push([o,keep,part]);}}
    if(n<12)return null;const grp=new THREE.Group();grp.name=name;const off=new THREE.Matrix4();if(org){grp.position.copy(org);off.makeTranslation(-org.x,-org.y,-org.z);}
    for(const [o,keep,part] of plan){const g=o.geometry;const gp=new THREE.BufferGeometry(),gk=new THREE.BufferGeometry();for(const nm in g.attributes){gp.setAttribute(nm,g.attributes[nm]);gk.setAttribute(nm,g.attributes[nm]);}
      gp.setIndex(part);gk.setIndex(keep);gp._shared=gk._shared=true;o.geometry=gk;const m=new THREE.Mesh(gp,o.material);m.name=name+'PART';m.frustumCulled=false;m.matrixAutoUpdate=false;m.matrix.copy(off).multiply(o.matrixWorld);grp.add(m);}
    sc.add(grp);return grp;};
  if(pistolish){
    // slide: everything above the frame line
    const sl=cutOut('RL_SLIDE',(cx,cy,cz)=>cy>my-.016&&Math.abs(cx)<.05);if(sl)P.slide=1;
    // magazine: the bottom of the grip
    if(!sc.getObjectByName('RL_MAG')){let lo=Infinity;for(const o of meshes)each(o,(a,b,c,cx,cy,cz)=>{if(Math.abs(cz-gz)<.06&&Math.abs(cx)<.04&&cy<lo)lo=cy;});
      if(isFinite(lo)){const cut=lo+.026;const g=cutOut('RL_MAG',(cx,cy,cz)=>cy<cut&&Math.abs(cz-gz)<.07&&Math.abs(cx)<.04,AV(0,cut,gz));if(g){P.mag={top:AV(0,cut,gz),len:.045};}}}
  }else if(!revolver){
    // bolt cover / charging handle at the port: a patch of the right-hand skin that snaps back with every shot
    const b=cutOut('RL_BOLT',(cx,cy,cz)=>Math.abs(cz-pz)<.04&&cy>py-.02&&cy<py+.02&&cx>px-.012&&cx>0);if(b)P.bolt=1;
  }
}
function splitMag(sc,k,P){
  if(/knife|glove|karambit|kunai|bali|pistol|hammer|slinger|blaster|launcher|shotgun|ck_pistol|gun_uzi/.test(k))return;
  sc.updateMatrixWorld(true);
  const box=P.box,L=box.max.z-box.min.z;if(L<.25)return;
  const NB=60,z0=box.min.z,dz=L/NB,minY=new Array(NB).fill(Infinity);
  const meshes=[];const A=AV(),B=AV(),C=AV();
  sc.traverse(o=>{if(o.isMesh&&!o.isSkinnedMesh&&o.geometry&&o.geometry.attributes.position)meshes.push(o);});
  const tri=(o,f)=>{const g=o.geometry,pa=g.attributes.position,ix=g.index;const n=ix?ix.count:pa.count;
    for(let i=0;i<n;i+=3){const a=ix?ix.getX(i):i,b=ix?ix.getX(i+1):i+1,c=ix?ix.getX(i+2):i+2;
      A.fromBufferAttribute(pa,a).applyMatrix4(o.matrixWorld);B.fromBufferAttribute(pa,b).applyMatrix4(o.matrixWorld);C.fromBufferAttribute(pa,c).applyMatrix4(o.matrixWorld);
      f(i,(A.x+B.x+C.x)/3,(A.y+B.y+C.y)/3,(A.z+B.z+C.z)/3,Math.min(A.y,B.y,C.y));}};
  for(const o of meshes)tri(o,(i,cx,cy,cz,my)=>{if(Math.abs(cx)>.06)return;const b=Math.floor((cz-z0)/dz);if(b>=0&&b<NB&&my<minY[b])minY[b]=my;});
  // the body's underside in front of the grip, then the bins that drop well below it
  const gz=(HWN[k]&&!HWN[k].p)?.10:0; // where the hand holds the grip in this model's frame
  const front=[];for(let b=0;b<NB;b++){const zc=z0+(b+.5)*dz;if(zc<gz-.035&&zc>z0+L*.12&&isFinite(minY[b]))front.push(b);}
  if(front.length<6)return;
  const ys=front.map(b=>minY[b]).sort((a,b)=>a-b);const base=ys[Math.floor(ys.length*.7)];
  let seg=null,cur=null;
  for(let j=front.length-1;j>=0;j--){const b=front[j],low=minY[b]<base-.035;
    if(low){if(!cur)cur=[b,b];else if(cur[0]-b<=1)cur[0]=b;else break;}else if(cur){seg=cur;break;}}
  if(!seg&&cur)seg=cur;if(!seg)return;
  const za=z0+seg[0]*dz-.006,zb=z0+(seg[1]+1)*dz+.006;if(zb-za>.22||zb-za<.025)return;
  // where the mag meets the body: the underside just ahead of it (handguard), never above the general underside
  let fr=Infinity;for(let b=seg[0]-1;b>=Math.max(0,seg[0]-4);b--)if(isFinite(minY[b])&&minY[b]>base-.035)fr=Math.min(fr,minY[b]);
  const cut=Math.min(base,isFinite(fr)?fr:base)-.01;let nMag=0;const plan=[];
  for(const o of meshes){if(Array.isArray(o.material))continue;const keep=[],mag=[];const ix=o.geometry.index;
    tri(o,(i,cx,cy,cz)=>{const a=ix?ix.getX(i):i,b=ix?ix.getX(i+1):i+1,c=ix?ix.getX(i+2):i+2;
      ((cz>za&&cz<zb&&cy<cut&&Math.abs(cx)<.06)?mag:keep).push(a,b,c);});
    if(mag.length){nMag+=mag.length/3;plan.push([o,keep,mag]);}}
  {let lo=Infinity;for(let b=seg[0];b<=seg[1];b++)lo=Math.min(lo,minY[b]);if(cut-lo<.03)return;}
  if(nMag<20)return;
  const grp=new THREE.Group();grp.name='RL_MAG';const top=AV(0,cut,(za+zb)/2);grp.position.copy(top);
  for(const [o,keep,mag] of plan){const g=o.geometry;
    const gm=new THREE.BufferGeometry();for(const nm in g.attributes)gm.setAttribute(nm,g.attributes[nm]);gm.setIndex(mag);gm._shared=true;
    const gk=new THREE.BufferGeometry();for(const nm in g.attributes)gk.setAttribute(nm,g.attributes[nm]);gk.setIndex(keep);gk._shared=true;
    o.geometry=gk;
    const mm=new THREE.Mesh(gm,o.material);mm.name='RL_MAGPART';mm.frustumCulled=false;
    mm.matrixAutoUpdate=false;mm.matrix.copy(new THREE.Matrix4().makeTranslation(-top.x,-top.y,-top.z).multiply(o.matrixWorld));
    grp.add(mm);}
  sc.add(grp);let lo=Infinity;for(let b=seg[0];b<=seg[1];b++)lo=Math.min(lo,minY[b]);P.mag={top:top.clone(),len:base-lo};
}
function hwPrep(sc,k){
  const N=HWN[k],gv=GUNVIS[N.v];const wrap=new THREE.Group();while(sc.children.length)wrap.add(sc.children[0]);sc.add(wrap);
  // source: barrel toward -X, up +Y (knife: blade +Y, spine -X)
  const m=new THREE.Matrix4();if(N.knife)m.makeBasis(AV(0,-1,0),AV(0,0,-1),AV(1,0,0));else m.makeBasis(AV(0,0,1),AV(0,1,0),AV(-1,0,0));wrap.quaternion.setFromRotationMatrix(m);
  sc.updateMatrixWorld(true);let b=new THREE.Box3().setFromObject(sc);wrap.scale.setScalar(N.L/(b.max.z-b.min.z));sc.updateMatrixWorld(true);b=new THREE.Box3().setFromObject(sc);
  const pts=[];{const v=AV();sc.traverse(o=>{if(!o.isMesh)return;const pa=o.geometry.attributes.position;for(let i=0;i<pa.count;i+=2){v.fromBufferAttribute(pa,i).applyMatrix4(o.matrixWorld);pts.push(v.clone());}});}
  const cx=(b.min.x+b.max.x)/2,h=b.max.y-b.min.y,l=b.max.z-b.min.z;
  const at=(u,v)=>AV(cx,b.min.y+v*h,b.min.z+u*l);
  let off;
  if(N.p){const low=pts.filter(p=>p.y<b.min.y+h*.3&&p.z>b.min.z+l*.4);const g=low.reduce((a,p)=>a.add(p),AV()).multiplyScalar(1/Math.max(1,low.length));
    off=AV(-g.x,-(b.min.y+h*.3)-.005,-g.z+.055);}
  else if(N.knife){const G=at(N.G[0],N.G[1]);off=AV(-G.x,-G.y,-G.z);}
  else{const G=at(N.G[0],N.G[1]);off=AV(-G.x,.005-G.y,.10-G.z);
    const Hh=at(N.H[0],N.H[1]).add(off);gv.hands.left.pos=[-.045,+(Hh.y-.012).toFixed(3),+Hh.z.toFixed(3)];}
  wrap.position.copy(off);sc.updateMatrixWorld(true);const b3=new THREE.Box3().setFromObject(sc);
  // muzzle: mean height of the front-most points; sight: top of the gun a little ahead of the grip
  const fr=pts.map(p=>p.clone().add(off)).filter(p=>p.z<b3.min.z+.025);const my=fr.length?fr.reduce((a,p)=>a+p.y,0)/fr.length:0;
  gv.muzzle=[0,+my.toFixed(3),+b3.min.z.toFixed(3)];
  if(N.p){const sp=pts.map(p=>p.clone().add(off)).filter(p=>Math.abs(p.z)<.04);const ty=sp.length?Math.max(...sp.map(p=>p.y)):b3.max.y;gv.sight=[0,+(ty+.006).toFixed(3),0];}
  // long guns: look over the highest part between the grip and the handguard (carry handle etc.) so nothing blocks the view when aiming
  else if(!N.knife){const sp=pts.map(p=>p.clone().add(off)).filter(p=>Math.abs(p.z+.08)<.04);const t0=sp.length?Math.max(...sp.map(p=>p.y)):b3.max.y;gv.sight=[0,+(t0+.006).toFixed(3),-.08]; // how the gun is held (unchanged)
    let ty=-1;for(const q of pts){const z=q.z+off.z;if(z>-.25&&z<.18&&Math.abs(q.x+off.x)<.03)ty=Math.max(ty,q.y+off.y);}if(ty<0)ty=b3.max.y;gv.adsSight=[0,+(ty+.006).toFixed(3),-.08];} // aim over the carry handle
  sc.traverse(o=>{if(o.isMesh&&o.material){o.material.side=THREE.FrontSide;}});
}
/* ---------- small math helpers ---------- */
const _v1=AV(),_v2=AV(),_v3=AV(),_v4=AV(),_q1=AQ(),_q2=AQ(),_q3=AQ(),_m1=new THREE.Matrix4();
function basisQ(f,t,out){ // frame from primary f and secondary t
  const y=_v3.copy(f).normalize();const x=_v4.copy(t).addScaledVector(y,-t.dot(y)).normalize();const z=AV().crossVectors(x,y);
  _m1.makeBasis(x,y,z);return (out||AQ()).setFromRotationMatrix(_m1);
}
function setBoneWorldQuat(b,qw){ // b.quaternion = inv(parentWorld) * qw
  b.parent.getWorldQuaternion(_q2);b.quaternion.copy(_q2.invert().multiply(qw));b.updateMatrixWorld(true);
}
function rotateBoneWorld(b,axis,ang){ // rotate bone about a world axis
  b.getWorldQuaternion(_q1);_q3.setFromAxisAngle(axis,ang);_q1.premultiply(_q3);setBoneWorldQuat(b,_q1);
}
function aimBoneTo(b,childWorldNow,target){ // rotate b so that the direction to its child points at target
  const p=b.getWorldPosition(_v1);const cur=_v2.copy(childWorldNow).sub(p).normalize();const des=AV().copy(target).sub(p).normalize();
  if(cur.lengthSq()<1e-8||des.lengthSq()<1e-8)return;_q3.setFromUnitVectors(cur,des);b.getWorldQuaternion(_q1);_q1.premultiply(_q3);setBoneWorldQuat(b,_q1);
}
// two-bone IK: upper/lower/wrist bones, wrist target (world), pole hint (world dir)
function ik2(up,lo,wr,target,pole,stretch){
  if(!lo.userData.rp){lo.userData.rp=lo.position.clone();wr.userData.rp=wr.position.clone();}
  const k=stretch||1;lo.position.copy(lo.userData.rp).multiplyScalar(k);wr.position.copy(wr.userData.rp).multiplyScalar(k);up.updateMatrixWorld(true);
  const S=up.getWorldPosition(AV()),E=lo.getWorldPosition(AV()),Wp=wr.getWorldPosition(AV());
  const a=S.distanceTo(E),b=E.distanceTo(Wp);
  const toT=AV().copy(target).sub(S);let d=toT.length();const n=toT.clone().normalize();
  d=clamp(d,Math.abs(a-b)+1e-3,a+b-1e-3);
  const cosA=clamp((a*a+d*d-b*b)/(2*a*d),-1,1),sinA=Math.sqrt(1-cosA*cosA);
  const u=AV().copy(pole).addScaledVector(n,-pole.dot(n));if(u.lengthSq()<1e-6)u.set(0,-1,0);u.normalize();
  const Ed=AV().copy(S).addScaledVector(n,a*cosA).addScaledVector(u,a*sinA);
  aimBoneTo(up,E,Ed);
  const E2=lo.getWorldPosition(AV()),W2=wr.getWorldPosition(AV());
  const Td=AV().copy(S).addScaledVector(n,d);
  aimBoneTo(lo,W2,Td);
}
// hand rig: rest frame + finger chains, built once per skeleton instance
function handRig(bones,side,fingerNames){
  const wr=bones['Wrist'+side];if(!wr)return null;
  wr.updateMatrixWorld(true);
  const chains={};
  for(const f of ['Thumb','Index','Middle','Ring','Pinky']){
    const list=Object.keys(bones).filter(n=>n.startsWith(f)&&n.endsWith(side)).sort();chains[f]=list.map(n=>bones[n]);
  }
  const wp=wr.getWorldPosition(AV());
  const mid=chains.Middle[0],ind=chains.Index[0],pin=chains.Pinky[0];
  const F=mid.getWorldPosition(AV()).sub(wp).normalize();const T=ind.getWorldPosition(AV()).sub(pin.getWorldPosition(AV())).normalize();
  const Fr=basisQ(F,T);const Wq=wr.getWorldQuaternion(AQ());
  // palm normal: right palm = thumbSide x fingers, left = fingers x thumbSide (in world rest)
  const palm=side==='R'?AV().crossVectors(T,F).normalize():AV().crossVectors(F,T).normalize();
  const curlAxisW=AV().crossVectors(F,palm).normalize();
  const rest={};
  for(const f in chains)chains[f].forEach(b=>{const qw=b.getWorldQuaternion(AQ());rest[b.name]={q:b.quaternion.clone(),
    ax:curlAxisW.clone().applyQuaternion(qw.clone().invert()),
    tax:(()=>{const tdir=b.children[0]?b.children[0].getWorldPosition(AV()).sub(b.getWorldPosition(AV())).normalize():F;return AV().crossVectors(tdir,palm).normalize().applyQuaternion(qw.clone().invert());})(),
    fax:F.clone().applyQuaternion(qw.clone().invert())};});
  // how bent each finger joint already is in the model's rest pose (a relaxed, half-closed hand): grips subtract it so they don't over-curl
  for(const f of ['Index','Middle','Ring','Pinky']){let prev=F.clone(),last=0;chains[f].forEach((b,j)=>{const p0=b.getWorldPosition(AV());const nx=chains[f][j+1]||b.children.find(c=>c.isBone);
      let a=last;if(nx){const d=nx.getWorldPosition(AV()).sub(p0);d.addScaledVector(curlAxisW,-d.dot(curlAxisW));if(d.lengthSq()>1e-10){d.normalize();const pv=prev.clone().addScaledVector(curlAxisW,-prev.dot(curlAxisW)).normalize();
        a=Math.atan2(AV().crossVectors(pv,d).dot(curlAxisW),pv.dot(d))*180/Math.PI;prev=d;}}
      rest[b.name].bend=Math.max(0,a);last=a;});}
  const palmOff=mid.getWorldPosition(AV()).sub(wp).applyQuaternion(Fr.clone().invert()); // knuckles relative to the wrist, in the hand's own frame
  return {wr,chains,FrInv:Fr.clone().invert(),Wq,rest,side,palmOff};
}
var HYB_LIM=9;
function poseHand(H,gunObj,hd,blend){
  if(!H||!hd)return;
  const gq=gunObj.getWorldQuaternion(AQ());
  const F=AV().fromArray(hd.fingers).applyQuaternion(gq),T=AV().fromArray(hd.thumb).applyQuaternion(gq);
  // left-hand thumb data is the thumb side; right too (pinky -> index)
  const R=basisQ(F,T).multiply(H.FrInv);const qw=R.multiply(H.Wq);
  if(H.hyb&&H.la){ // a real wrist only bends so far from the forearm line
    const fa=H.wr.getWorldPosition(AV()).sub(H.la.getWorldPosition(AV())).normalize();const f2=F.clone().normalize();const ang=f2.angleTo(fa),LIM=H.side==='R'?HYB_LIM:1.15;
    if(ang>LIM){const ax=AV().crossVectors(f2,fa);if(ax.lengthSq()>1e-8){ax.normalize();qw.premultiply(AQ().setFromAxisAngle(ax,ang-LIM));}}}
  if(blend!=null&&blend<1){const cur=H.wr.getWorldQuaternion(AQ());cur.slerp(qw,blend);setBoneWorldQuat(H.wr,cur);}else setBoneWorldQuat(H.wr,qw);
  const curl=hd.curl||[60,60,60,60];
  ['Index','Middle','Ring','Pinky'].forEach((f,fi)=>{const c=curl[fi];H.chains[f].forEach((b,j)=>{const ang=(Array.isArray(c)?c[j]||c[c.length-1]:c)*Math.PI/180*(blend==null?1:blend);
    const r=H.rest[b.name];let a2=ang-(r.bend||0)*Math.PI/180*(blend==null?1:blend);if(H.gen)a2=Math.max(-.05,Math.min(1.6,a2));b.quaternion.copy(r.q).multiply(_q3.setFromAxisAngle(r.ax,a2));});});
  const tc=hd.thumbCurl||[10,20,20];H.chains.Thumb.forEach((b,j)=>{const r=H.rest[b.name];b.quaternion.copy(r.q).multiply(_q3.setFromAxisAngle(r.tax,(tc[j]||0)*Math.PI/180*(blend==null?1:blend)));
    if(j===0&&hd.thumbFold)b.quaternion.multiply(_q3.setFromAxisAngle(r.fax,hd.thumbFold*Math.PI/180*(H.side==='R'?1:-1)*(blend==null?1:blend)));});
  H.wr.updateMatrixWorld(true);
}
function relaxHand(H){if(!H)return;for(const f in H.chains)H.chains[f].forEach(b=>b.quaternion.copy(H.rest[b.name].q));}

/* ---------- gun models + skins ---------- */
const SKIN_UNI={time:{value:0}};
function skinMaterial(m,sk,forVM,tintK,lv){
  lv=lv||4;
  const mm=m.clone();if(mm.map)mm.map.anisotropy=4;
  if(sk.id!=='default'||tintK){
    const c=sk.id==='default'?null:sk;
    mm.onBeforeCompile=sh=>{
      sh.uniforms.skDark={value:new THREE.Color(c?c.dark:0x111111)};sh.uniforms.skMid={value:new THREE.Color(c?c.mid:0x333333)};sh.uniforms.skBody={value:new THREE.Color(c?c.body:0x555555)};
      sh.uniforms.skAcc={value:new THREE.Color(c&&c.accent!=null?c.accent:0)};sh.uniforms.skAmt={value:c?.86:tintK||0};sh.uniforms.skGlow={value:c&&c.glow?1:0};sh.uniforms.skAnim={value:c&&c.anim&&lv>=4?1:0};
      sh.uniforms.skTime=SKIN_UNI.time;sh.uniforms.skPat={value:c?['sand','obsidian','blossom','frostbite','pulse','magma','void','gilded','dragon','storm','toxic','galaxy','crimson','aurora','ocean','admin','champions','halloween','jacko','chiikawa','holiday'].indexOf(c.id==='voidfire'?'void':c.id)+1:0};
      sh.fragmentShader='uniform vec3 skDark,skMid,skBody,skAcc;uniform float skAmt,skGlow,skTime,skPat,skAnim;\n'+sh.fragmentShader
        .replace('#include <map_fragment>',`#include <map_fragment>
          float _l=dot(diffuseColor.rgb,vec3(.299,.587,.114));float _t=clamp(pow(_l,.6)*1.5,0.,1.);
          vec3 _r=_t<.5?mix(skDark,skMid,_t*2.):mix(skMid,skBody,(_t-.5)*2.);
          #ifdef USE_UV
          vec2 _uv=vUv;
          #else
          vec2 _uv=vec2(0.);
          #endif
          float _n=fract(sin(dot(floor(_uv*48.),vec2(12.9898,78.233)))*43758.5453);
          if(skPat==1.)_r*=.85+.3*step(.5,fract(sin(dot(floor(_uv*14.),vec2(4.1,7.7)))*999.));
          if(skPat==9.)_r=mix(_r,skAcc*.6,step(.82,_n));
          if(skPat==12.)_r=mix(_r,vec3(.25,.15,.45),smoothstep(.3,1.,sin(_uv.x*6.+_uv.y*4.))*.5);
          if(skPat==14.)_r=mix(_r,vec3(.1,.45,.4),smoothstep(.2,1.,sin(_uv.y*9.+_uv.x*3.))*.4);
          if(skPat==17.)_r=mix(_r,skAcc*.7,smoothstep(.93,1.,abs(sin(_uv.x*38.+sin(_uv.y*21.)*3.))));
          if(skPat==16.)_r=mix(_r,skAcc*.55,step(.9,max(fract(_uv.x*24.),fract(_uv.y*24.))));
          if(skPat==20.){vec2 _c=fract(_uv*5.)-.5;float _cl=smoothstep(.32,.28,length(_c*vec2(1.,1.6)));_r=mix(mix(_r,vec3(.98,.86,.93),.45),vec3(.72,.86,1.),_cl*.5);}
          if(skPat==18.){vec2 _w=fract(_uv*7.)-.5;float _a=atan(_w.y,_w.x),_d=length(_w);float _web=max(smoothstep(.9,1.,abs(cos(_a*4.))),smoothstep(.85,1.,abs(sin(_d*28.))))*step(_d,.5);_r=mix(_r,vec3(.32,.12,.42),.35*smoothstep(.2,.9,sin(_uv.x*5.+_uv.y*3.)));_r=mix(_r,vec3(.85,.8,.75),_web*.35);}
          if(skPat==3.)_r=mix(_r,vec3(1.,.75,.82),step(.9,_n)*.6);
          if(skPat==21.){float _st=step(.5,fract((_uv.x+_uv.y)*9.));_r=mix(_r,vec3(.95,.93,.9),_st*.55);_r=mix(_r,vec3(.08,.42,.2),step(.93,fract((_uv.x-_uv.y)*6.))*.6);}
          diffuseColor.rgb=mix(diffuseColor.rgb,_r,skAmt);`)
        .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
          if(skGlow>.5){float _s=0.;
            if(skPat==5.)_s=smoothstep(.93,1.,sin((_uv.x+_uv.y)*70.-skTime*4.));
            else if(skPat==6.)_s=smoothstep(.7,1.,sin(_uv.x*40.+sin(_uv.y*30.)*2.))*(.6+.4*sin(skTime*3.+_uv.y*20.));
            else if(skPat==2.||skPat==7.)_s=smoothstep(.96,1.,abs(sin(_uv.x*55.+_uv.y*21.)));
            else if(skPat==10.){float zz=abs(fract(_uv.x*9.+floor(_uv.y*14.)*.37)-.5)*2.;_s=smoothstep(.9,1.,1.-abs(zz-fract(_uv.y*14.)))*(.5+.5*step(.5,fract(skTime*3.+_uv.y*2.)));}
            else if(skPat==17.){_s=smoothstep(.95,1.,abs(sin(_uv.x*38.+sin(_uv.y*21.)*3.)))*(.55+.45*sin(skTime*3.+_uv.y*9.));}
            else if(skPat==21.){vec2 _c=fract(_uv*vec2(11.,7.))-.5;float _id=fract(sin(dot(floor(_uv*vec2(11.,7.)),vec2(5.3,8.1)))*911.);_s=smoothstep(.13,.0,length(_c))*(.4+.6*step(.5,fract(skTime*1.5+_id*3.)))*1.4;}
            else if(skPat==20.){vec2 _c=fract(_uv*9.)-.5;_s=smoothstep(.12,.0,length(_c))*(.5+.5*sin(skTime*4.+_uv.x*20.));}
            else if(skPat==18.){vec2 _w=fract(_uv*7.)-.5;float _d=length(_w);_s=smoothstep(.93,1.,abs(sin(_uv.x*26.+sin(_uv.y*17.)*2.)))*(.55+.45*sin(skTime*7.+sin(skTime*13.)*1.5));}
            else if(skPat==16.){float gx=step(.93,fract(_uv.x*24.)),gy=step(.93,fract(_uv.y*24.));_s=max(gx,gy)*(.45+.55*sin(skTime*5.-(_uv.x+_uv.y)*30.));}
            else if(skPat==11.){float b=fract(sin(dot(floor(_uv*22.),vec2(3.1,9.7)))*777.);_s=step(.78,b)*(.6+.4*sin(skTime*4.+b*20.));}
            else if(skPat==12.){float st=fract(sin(dot(floor(_uv*70.),vec2(12.9,78.2)))*43758.);_s=step(.965,st)*(.5+.5*sin(skTime*6.+st*50.))*2.;}
            else if(skPat==13.){_s=smoothstep(.9,1.,sin(_uv.x*30.+sin(_uv.y*25.)*1.5))*(.55+.45*sin(skTime*6.));}
            else if(skPat==14.){_s=smoothstep(.6,1.,sin(_uv.y*18.+sin(_uv.x*7.+skTime*1.5)*2.))*.8;}
            else if(skPat==15.){_s=smoothstep(.85,1.,sin(_uv.x*26.+skTime*2.)*sin(_uv.y*23.-skTime*1.6))*1.1;}
            else _s=smoothstep(.95,1.,abs(sin(_uv.y*60.)));
            totalEmissiveRadiance+=skAcc*_s*(skAnim>.5?.8+.6*sin(skTime*5.):1.2);}`);
    };
    mm.customProgramCacheKey=()=>'sk_'+sk.id+'_'+(tintK||0)+'_'+(lv>=4?4:1);
  }
  if(forVM){mm.fog=false;}
  return mm;
}
function buildGun(wid,skinId,forVM,lv){
  lv=lv||4;
  const wv=wvisFor(wid,skinId),gv=GUNVIS[wv.v],P=PREP[gv.k];if(!P)return null;
  const sk=SKIN(skinId);const g=new THREE.Group();
  const inner=P.scene.clone(true);inner.traverse(o=>{if(o.isMesh){o.material=wv.own?o.material.clone():skinMaterial(o.material,sk,forVM,wv.tint,lv);o.castShadow=!forVM;}});
  if(gv.glove){inner.visible=false;const gl=P.scene.clone(true);gl.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.castShadow=!forVM;if(forVM)o.frustumCulled=false;}});g.userData._glove=gl;g.userData._gloveLen=P.gloveLen||1;}
  if(wid==='slinger')inner.traverse(o=>{if(o.isMesh){o.material.emissive=new THREE.Color(0x24083f);o.material.emissiveIntensity=.22;}});
  const s=wv.s||1;inner.scale.setScalar(s);g.add(inner);
  const accMats=[],spin=[],embers=[];
  const dark=new THREE.MeshStandardMaterial({color:sk.dark!=null&&sk.id!=='default'?sk.dark:0x15171a,roughness:.5,metalness:.6});
  const put=(geo,m,x,y,z,rx,ry,rz)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.rotation.set(rx||0,ry||0,rz||0);g.add(o);return o;};
  if(wv.scope){put(new THREE.CylinderGeometry(.018,.018,.17,16),dark,0,.19*s,-.03*s,Math.PI/2);put(new THREE.CylinderGeometry(.024,.019,.035,16),dark,0,.19*s,-.13*s,Math.PI/2);put(new THREE.CylinderGeometry(.021,.018,.03,16),dark,0,.19*s,.06*s,Math.PI/2);}
  if(wv.drum){put(new THREE.CylinderGeometry(.075,.075,.07,20),dark,0,-.08*s,-.1*s,0,0,Math.PI/2);}
  if(wv.bipod){[-1,1].forEach(k=>{const l=put(new THREE.CylinderGeometry(.007,.007,.2,6),dark,k*.03,.0,-.42*s,0,0,k*.25);l.position.y=-.03;});}
  const muzzle=AV().fromArray(gv.muzzle).multiplyScalar(s),sight=AV().fromArray(gv.sight).multiplyScalar(s);
  if(wv.scope)sight.set(0,.19*s,.04*s);
  if(wv.sup){const sl=.24*s;put(new THREE.CylinderGeometry(.027*s,.027*s,sl,18),dark,muzzle.x,muzzle.y,muzzle.z-sl/2,Math.PI/2);put(new THREE.CylinderGeometry(.029*s,.029*s,.02,18),dark,muzzle.x,muzzle.y,muzzle.z-sl+.01,Math.PI/2);muzzle.z-=sl;}
  const len=Math.abs(muzzle.z)+.15,top=sight.y+.02,bz=muzzle.z*.45;
  addSkinDeco(g,sk,{knife:gv===GUNVIS.knife,len,top,bz,mz:muzzle.z,accMats,spin,embers,forVM});
  if(forVM)g.traverse(o=>{if(o.isMesh){o.frustumCulled=false;}});
  const _gl=g.userData._glove,_gll=g.userData._gloveLen;g.userData={gloveObj:_gl||null,gloveLen:_gll||0,vis:wv.v,real:true,muzzle:muzzle.z,muzzleV:muzzle,sightV:sight,adsV:gv.adsSight?AV().fromArray(gv.adsSight).multiplyScalar(s):null,hands:gv.hands,scaleK:s,portV:P.port?P.port.clone().multiplyScalar(s):null,accMats,anim:!!sk.anim,spin,embers,top,bz,len,fore:-.3,type:W(wid).type,magV:AV().fromArray(gv.mag).multiplyScalar(s)};
  if(sk.id==='hunter'&&lv>=2&&!gv.glove&&gv!==GUNVIS.knife&&gv!==GUNVIS.bali)try{addScoutFx(g,inner,muzzle,forVM);}catch(e){console.warn('scout fx',e);}
  return g;
}
// 정찰자 Lv.2: a teal scan band sweeps down the gun every ~2.4 s (with a faint rim glow and scanlines), and each shot fires a radar ring from the muzzle
const SCOUT_C=new THREE.Color(0x3fe8c8);
// CC0 particle sprites (Kenney Particle Pack, kenney.nl) packed in one atlas: 0 ring, 1 scope star, 2 lock reticle, 3 radar disc, 4 flare, 5 lightning, 6 sweep arc, 7 soft glow
let _vfxTex=null;
function vfxSprite(i,color,op,forVM){if(!_vfxTex){_vfxTex=new THREE.TextureLoader().load('assets/vfx_scout.png?v=1');}
  const t=_vfxTex.clone();t.repeat.set(.25,.5);t.offset.set((i%4)*.25,i<4?.5:0);
  if(!_vfxTex.image){_vfxTex.onUpdate=null;const im=_vfxTex;const iv=setInterval(()=>{if(im.image){t.image=im.image;t.needsUpdate=true;clearInterval(iv);}},100);}else{t.image=_vfxTex.image;t.needsUpdate=true;}
  const col=new THREE.Color(color==null?0xffffff:color).multiplyScalar(1.7); // additive sprites read brighter than plain colour
  return new THREE.MeshBasicMaterial({map:t,color:col,transparent:true,opacity:op==null?1:op,depthWrite:false,depthTest:!forVM,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,fog:false});}
function scoutScanMat(gInv,lo,hi,forVM){return new THREE.ShaderMaterial({transparent:true,depthWrite:false,depthTest:!forVM,blending:THREE.AdditiveBlending,side:THREE.FrontSide,
  uniforms:{p:{value:-9},gInv:{value:gInv},lo:{value:lo},hi:{value:hi},c:{value:SCOUT_C},boost:{value:0}},
  // position along the gun in the gun's own frame: 0 at the muzzle (-Z), 1 at the stock
  vertexShader:'varying float vu;varying vec3 vn,vv;uniform mat4 gInv;uniform float lo,hi;void main(){vec4 wp=modelMatrix*vec4(position,1.);vec3 gp=(gInv*wp).xyz;vu=(gp.z-lo)/(hi-lo);vec4 mv=viewMatrix*wp;vv=-mv.xyz;vn=normalize(normalMatrix*normal);gl_Position=projectionMatrix*mv;}',
  fragmentShader:'varying float vu;varying vec3 vn,vv;uniform float p,boost;uniform vec3 c;void main(){float b=smoothstep(.035,0.,abs(vu-p));float trail=smoothstep(.22,0.,p-vu)*step(vu,p)*.16;'+
    'float rim=pow(1.-abs(dot(normalize(vn),normalize(vv))),3.)*.25*boost;float sl=.5+.5*sin(vu*320.);float a=b*.75+trail*sl+rim;if(a<.003)discard;gl_FragColor=vec4(c*a,a);}'});}
function addScoutFx(g,inner,muzzle,forVM){const mats=[];g.updateMatrixWorld(true);const gInv=g.matrixWorld.clone().invert();const list=[];inner.traverse(o=>{if(o.isMesh&&o.geometry&&!o.isSkinnedMesh)list.push(o);});
  const bb=new THREE.Box3();list.forEach(o=>{const b2=new THREE.Box3().setFromObject(o);bb.union(b2);});bb.applyMatrix4(gInv);
  list.forEach(o=>{const m=scoutScanMat(gInv,bb.min.z,bb.max.z,forVM);mats.push(m);const ov=new THREE.Mesh(o.geometry,m);ov.renderOrder=(o.renderOrder||0)+1;ov.frustumCulled=false;o.add(ov);});
  const pl=new THREE.PlaneGeometry(.1,.1);const ring=new THREE.Mesh(pl,vfxSprite(0,0x3fe8c8,0,forVM)),ring2=new THREE.Mesh(pl,vfxSprite(2,0x7ff5dc,0,forVM)),fl=new THREE.Mesh(pl,vfxSprite(4,0xbffff0,0,forVM));
  [ring,ring2,fl].forEach(m=>{m.position.copy(muzzle);m.renderOrder=1000;m.frustumCulled=false;g.add(m);});
  g.userData._scout={mats,ring,ring2,fl,shotT:-9,scanT:-9,gInv};}
// called on each of my shots / on draw: fire the muzzle radar ring and brighten the scan briefly
function scoutPulse(g,t){const S=g&&g.userData&&g.userData._scout;if(S)S.shotT=t;}
// one scan pass down the gun (on draw and inspect only; nothing runs while idle)
function scoutScan(g,t){const S=g&&g.userData&&g.userData._scout;if(S)S.scanT=t;}
function scoutTick(g,t){const S=g&&g.userData&&g.userData._scout;if(!S)return;const d=t-S.shotT;
  [[S.ring,0,.3,5],[S.ring2,.03,.34,3.2]].forEach(([r,o,L,G])=>{const k=(d-o)/L;if(k<0||k>1){r.material.opacity=0;return;}r.scale.setScalar(.6+k*G);r.rotation.z=k*(r===S.ring2?-1.2:.6);r.position.z=g.userData.muzzle-.02-k*.1;r.material.opacity=(1-k)*(1-k)*.95;});
  {const k=d/.06;S.fl.material.opacity=k>=0&&k<1?(1-k):0;S.fl.scale.setScalar(.8+k*.8);S.fl.rotation.z=S.shotT*7;}
  const b=Math.max(0,1-d/.25),sp=(t-S.scanT)/.6,p=sp>=0&&sp<=1?sp*1.5-.25:-9;S.mats.forEach(m=>{m.uniforms.boost.value=b;m.uniforms.p.value=p;});g.updateMatrixWorld();S.gInv.copy(g.matrixWorld).invert();}
// decorations carried over from the procedural skins, placed on the real gun
function addSkinDeco(g,sk,o){
  const M=(c,opt)=>{opt=opt||{};const m=new THREE.MeshStandardMaterial({color:c,roughness:.45,metalness:.2,transparent:!!opt.op,opacity:opt.op||1});
    if(opt.glow){m.emissive=new THREE.Color(opt.glowC||c);m.emissiveIntensity=opt.gi||.7;if(opt.pulse)o.accMats.push(m);}if(o.forVM)m.fog=false;return m;};
  const put=(geo,m,x,y,z,rx,ry,rz)=>{const ob=new THREE.Mesh(geo,m);ob.position.set(x,y,z);ob.rotation.set(rx||0,ry||0,rz||0);g.add(ob);return ob;};
  const {knife,len,top,bz,mz}=o;
  switch(sk.id){
    case 'sand':{const cloth=M(0x8a6a44);for(let i=0;i<3;i++)put(new THREE.TorusGeometry(knife?.025:.034,.01,6,12),cloth,0,knife?.08:top-.06,knife?-.18-i*.04:mz*.62-i*.04);break;}
    case 'obsidian':{const cr=M(0x2a1f45,{glow:true,glowC:0x6b3cff,gi:.5,pulse:true});const n=knife?3:4;for(let i=0;i<n;i++){const s=new THREE.OctahedronGeometry(1,0);s.scale(.016,.045+i%2*.02,.016);put(s,cr,(i%2?.025:-.025),top,bz-len*.25+i*len/(n*1.6),0,0,(i%2?-.4:.4));}break;}
    case 'blossom':{const pet=M(0xffb3cc),cen=M(0xffe28a);const fz=knife?.02:.02;for(let i=0;i<5;i++){const a=i/5*Math.PI*2;const p=new THREE.SphereGeometry(.014,8,6);p.scale(1,1,.4);put(p,pet,.045+Math.cos(a)*.017,-.12+Math.sin(a)*.017,fz);}put(new THREE.SphereGeometry(.009,8,6),cen,.045,-.12,fz);break;}
    case 'frostbite':{const ice=M(0xbfefff,{op:.8,glow:true,glowC:0x6fd6ff,gi:.6});const n=knife?3:5;for(let i=0;i<n;i++)put(new THREE.ConeGeometry(.012,.05+(i%3)*.02,5),ice,(i%2?.02:-.02),top+.01,bz-len*.3+i*len/(n*1.5),(i%2?.3:-.3),0,(i%2?-.5:.5));break;}
    case 'pulse':{const ringM=M(0x00f0ff,{glow:true,gi:1.2});for(let i=0;i<(knife?2:3);i++){const r=put(new THREE.TorusGeometry(knife?.04:.05,.003,6,24),ringM,0,knife?.08:top-.05,(knife?-.15:mz*.55)-i*.07);o.spin.push([r,i%2?1:-1]);}break;}
    case 'magma':{const lava=M(0xff5a1f,{glow:true,gi:1,pulse:true});for(let i=0;i<5;i++){const e=put(new THREE.BoxGeometry(.007,.007,.007),M(0xffa040,{op:.99,glow:true,gi:1}),rand(-.02,.02),top,bz+rand(-len/3,len/3));o.embers.push([e,Math.random()]);}
      put(new THREE.DodecahedronGeometry(.016,0),lava,.03,top-.04,bz);break;}
    case 'void':{const orbM=new THREE.MeshBasicMaterial({color:0x000000});const y=knife?.05:-.1,z=knife?.06:.08;put(new THREE.SphereGeometry(.026,16,12),orbM,.05,y,z);
      const d=put(new THREE.TorusGeometry(.04,.005,6,28),M(0x8a5cff,{glow:true,gi:1.2,pulse:true}),.05,y,z,1.2,0,0);o.spin.push([d,1.5]);break;}
    case 'gilded':{const gem=M(0xff2050,{glow:true,gi:.8});put(new THREE.OctahedronGeometry(.014,0),gem,.03,top-.05,knife?-.05:bz+.08);break;}
    case 'dragon':{const horn=M(0xd8f5e8),eye=M(0xff3020,{glow:true,gi:1,pulse:true});const hz=knife?-.3:mz+.08;
      put(new THREE.ConeGeometry(.009,.07,5),horn,.02,top,hz+.03,.9,0,-.3);put(new THREE.ConeGeometry(.009,.07,5),horn,-.02,top,hz+.03,.9,0,.3);
      put(new THREE.SphereGeometry(.007,8,6),eye,.026,top-.025,hz);put(new THREE.SphereGeometry(.007,8,6),eye,-.026,top-.025,hz);break;}
  }
}

/* ---------- characters ---------- */
const TEAMHEX={red:0xff4f7b,blue:0x4fa8ff};const BLOB={};
function makeChar(agentId,opt){
  opt=opt||{};const k=AGENT_MODEL[agentId]||'ch_vega';const P=PREP[k];if(!P||!ANIM||!animOf(P.set||'a'))return null;
  const root=new THREE.Group();root.rotation.order='YXZ';
  const inner=THREE.SkeletonUtils.clone(P.scene);inner.scale.setScalar(P.scale);inner.rotation.y=Math.PI;root.add(inner);
  const bones={};const mats=[];
  inner.traverse(o=>{if(o.isBone||(o.name==='Body'&&!o.isMesh))bones[o.name]=o;if(o.isMesh){o.frustumCulled=false;o.castShadow=true;o.material=o.material.clone();o.material.emissive=new THREE.Color(0);mats.push(o.material);}});
  const boneList=ANIM.bones.map(n=>bones[n]||null);
  inner.updateMatrixWorld(true);
  const ag=agentId==='dummy'?null:AG(agentId);
  // agent light strip on the left upper arm + team band on the right
  const band=(bone,child,color,glow,r)=>{const b=bones[bone],c=bones[child];if(!b||!c)return;const d=c.position.clone();const L=d.length();
    const m=new THREE.Mesh(new THREE.CylinderGeometry(r||.052,r||.052,.035,14,1,true),new THREE.MeshStandardMaterial({color,emissive:color,emissiveIntensity:glow,roughness:.4,side:THREE.DoubleSide}));
    m.position.copy(d).multiplyScalar(.42);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());b.add(m);return m;};
  if(ag)band('UpperArmL','LowerArmL',ag.color,1.1,.05);
  const tb=opt.team?band('UpperArmR','LowerArmR',TEAMHEX[opt.team],.9,.051):null;
  if(!BLOB.tex){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');const r=g.createRadialGradient(32,32,2,32,32,30);r.addColorStop(0,'rgba(0,0,0,.55)');r.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=r;g.fillRect(0,0,64,64);BLOB.tex=new THREE.CanvasTexture(c);BLOB.tex._shared=true;BLOB.geo=new THREE.PlaneGeometry(1,1);BLOB.geo._shared=true;}
  const blob=new THREE.Mesh(BLOB.geo,new THREE.MeshBasicMaterial({map:BLOB.tex,transparent:true,depthWrite:false}));blob.rotation.x=-Math.PI/2;blob.position.y=.02;blob.scale.set(.9,.9,1);blob.renderOrder=1;root.add(blob);
  const hold=new THREE.Group();root.add(hold); // gun holder, world-aligned to aim
  const c={teamBand:tb,team:opt.team,baseEm:0,foeKey:'',k,P,inner,bones,boneList,layers:[],acc:new Float32Array(ANIM.bones.length*4),mats,hold,gun:null,gunKey:'',flashT:0,phase:Math.random(),
    hR:handRig(bones,'R'),hL:handRig(bones,'L'),last:{x:null,z:null,vx:0,vz:0},weights:{},oneShot:null,deathName:Math.random()<.5?'Death':'Death2',
    restLocal:{},A:animOf(P.set||'a'),ag:agentId,oneHand:!!(ag&&ag.oneHand)};
  for(const n in bones)c.restLocal[n]=bones[n].quaternion.clone();
  if(ag&&ag.robot)styleRobot(c,ag);
  if(window.VFX&&VFX.patchBody)c.bfx=VFX.patchBody(mats); // burn / freeze / dissolve lives in the same material, so nothing has to compile when someone dies
  root.userData.c=c;return root;
}
/* ---------- combat robots (KR2.0 / OMEGA): Mixamo X Bot model, recoloured; emotions glow through the joints ---------- */
const ROBOT_STYLE={kr2:{shell:0x56616d,met:.55,rough:.35,joint:0x0b1622,glow:0x3fa9ff},omega:{shell:0xc9a23a,met:.9,rough:.22,joint:0x120d04,glow:0xffd34a}};
const EMO_COL={happy:0x5dff8a,angry:0xff2a2a,sad:0x4a7dff,focus:0xffd34a,dead:0x222222};
function styleRobot(c,ag){
  const st=ROBOT_STYLE[ag.robot]||ROBOT_STYLE.kr2;let joint=null;
  c.mats.forEach(m=>{if(/joint/i.test(m.name)){joint=m;m.color.setHex(st.joint).convertSRGBToLinear();m.metalness=.4;m.roughness=.4;}
    else{m.color.setHex(st.shell).convertSRGBToLinear();m.metalness=st.met;m.roughness=st.rough;}});
  if(joint){c.mats=c.mats.filter(m=>m!==joint);joint.emissive.setHex(st.glow);joint.emissiveIntensity=.9;}
  c.robot={joint,glow:st.glow,emo:''};
}
function robotFaceDraw(R,emo){if(R.emo===emo||!R.joint)return;R.emo=emo;R.joint.emissive.setHex(EMO_COL[emo]!=null?EMO_COL[emo]:R.glow);R.joint.emissiveIntensity=emo==='dead'?.2:1;}
function robotEmotion(c,e,dt){
  const R=c.robot;if(!R)return;
  if(!e){R.lt=(R.lt||0)+dt;robotFaceDraw(R,Math.floor(R.lt/3)%3===1?'happy':'calm');return;}
  const k=e.st?e.st.k:0;if(R.k==null)R.k=k;if(k>R.k){R.happyT=2.5;R.k=k;}
  if(e.hitT>.2)R.angryT=1.6;R.happyT=(R.happyT||0)-dt;R.angryT=(R.angryT||0)-dt;
  robotFaceDraw(R,!e.alive?'dead':R.angryT>0?'angry':R.happyT>0?'happy':e.fireAnim>.3?'focus':'calm');}
function setCharGun(model,wid,skin,lv){
  const c=model.userData.c;const key=wid+'|'+skin+'|'+(lv||4)+'|'+skinModelReady(wid,skin)+(c.oneHand?'|'+skinModelReady('knife','halloween'):'');if(c.gunKey===key)return;c.gunKey=key;
  if(c.gun){gloveDetach(c.gun);if(c.gun.userData.gloveObj)disposeObj(c.gun.userData.gloveObj);disposeObj(c.gun);c.gun=null;}if(c.gun2){model.remove(c.gun2);disposeObj(c.gun2);c.gun2=null;}if(c.knifeL){model.remove(c.knifeL);disposeObj(c.knifeL);c.knifeL=null;}
  // JACK-O's model already holds its own knife in the left hand: drive that hand to a low knife-ready spot instead of the foregrip
  if(c.oneHand&&!W(wid).dual&&!W(wid).melee){const kn=new THREE.Group();kn.userData={hands:{right:{pos:[0,0,0],fingers:[0,-.96,-.29],thumb:[0,.29,-.96],curl:[70,70,75,80],thumbCurl:[10,20,20]}},scaleK:1};model.add(kn);c.knifeL=kn;
    // the knife itself is parented to the left wrist bone, so it can never drift away from the hand
    if(c.knifeM){c.knifeM.parent&&c.knifeM.parent.remove(c.knifeM);disposeObj(c.knifeM);c.knifeM=null;}
    const wr=c.bones.WristL;const km=wr&&buildGun('knife','halloween',false,4);
    if(km){const ws=wr.getWorldScale(AV());km.scale.set(1/ws.x,1/ws.y,1/ws.z);km.position.set(.005,-.075,.02);km.rotation.set(-.35,Math.PI,0);wr.add(km);c.knifeM=km;}}
  else if(c.knifeM){c.knifeM.parent&&c.knifeM.parent.remove(c.knifeM);disposeObj(c.knifeM);c.knifeM=null;}
  const g=buildGun(wid,skin||'default',false,lv);if(g){c.hold.add(g);c.gun=g;}
  if(g&&W(wid).dual){const g2=buildGun(wid,skin||'default',false,lv);if(g2){model.add(g2);c.gun2=g2;}}c.wtype=W(wid).type;c.wid=wid;
}
// aim-frame holding offsets (eye-relative; x right, y up, z forward) for where the gun's sight sits
const HOLD={rifle:[.075,-.075,.30],smg:[.075,-.08,.28],shotgun:[.075,-.075,.30],sniper:[.075,-.065,.26],marksman:[.075,-.07,.28],lmg:[.08,-.11,.30],
  pistol:[.03,-.12,.44],revolver:[.03,-.12,.44],knife:[.2,-.38,.3]};
const LOW={rifle:[.1,-.32,.26,.75],smg:[.1,-.3,.26,.7],shotgun:[.1,-.32,.26,.75],sniper:[.1,-.34,.24,.8],marksman:[.1,-.32,.26,.75],lmg:[.12,-.34,.24,.8],pistol:[.12,-.42,.3,.9],revolver:[.12,-.42,.3,.9],knife:[.22,-.5,.12,0]};
const _fw=AV(),_rt=AV(),_upv=AV(),_eye=AV(),_tmp=AV();
const CLIPDUR=n=>ANIM.clips[n]?ANIM.clips[n].dur:1;
function addL(c,name,time,w){if(w<=.001||!ANIM.clips[name])return;c.layers.push([name,time,w]);}
function applyLayers(c){
  const AN=c.A||ANIM;const nb=AN.bones.length,acc=c.acc;acc.fill(0);let hx=0,hy=0,hz=0,ws=0;
  for(const [name,time,w] of c.layers){const C=AN.clips[name];if(!C)continue;const n=C.times.length;const f=clamp(time*AN.fps,0,n-1);const i0=Math.floor(f),i1=Math.min(n-1,i0+1),a=f-i0;
    for(let b=0;b<nb;b++){const v=C.tracks[b].v;const o0=i0*4,o1=i1*4;
      let x=v[o0]+(v[o1]-v[o0])*a,y=v[o0+1]+(v[o1+1]-v[o0+1])*a,z=v[o0+2]+(v[o1+2]-v[o0+2])*a,ww=v[o0+3]+(v[o1+3]-v[o0+3])*a;
      if(v[o0]*v[o1]+v[o0+1]*v[o1+1]+v[o0+2]*v[o1+2]+v[o0+3]*v[o1+3]<0){x=v[o0]-(v[o1]+v[o0])*a;y=v[o0+1]-(v[o1+1]+v[o0+1])*a;z=v[o0+2]-(v[o1+2]+v[o0+2])*a;ww=v[o0+3]-(v[o1+3]+v[o0+3])*a;}
      const k=b*4;if(acc[k]*x+acc[k+1]*y+acc[k+2]*z+acc[k+3]*ww<0){x=-x;y=-y;z=-z;ww=-ww;}
      acc[k]+=x*w;acc[k+1]+=y*w;acc[k+2]+=z*w;acc[k+3]+=ww*w;}
    const h=C.hip;hx+=(h[i0*3]+(h[i1*3]-h[i0*3])*a)*w;hy+=(h[i0*3+1]+(h[i1*3+1]-h[i0*3+1])*a)*w;hz+=(h[i0*3+2]+(h[i1*3+2]-h[i0*3+2])*a)*w;ws+=w;}
  for(let b=0;b<nb;b++){const bone=c.boneList[b];if(!bone)continue;const k=b*4;const l=Math.hypot(acc[k],acc[k+1],acc[k+2],acc[k+3]);
    if(l<1e-6)bone.quaternion.copy(c.restLocal[bone.name]);else bone.quaternion.set(acc[k]/l,acc[k+1]/l,acc[k+2]/l,acc[k+3]/l);}
  const B=c.bones.Body;if(B){const r=c.P.bodyRest,lk=c.P.legK;ws=ws||1;const hk=c.P.biped?lk:1;B.position.set(r.x+hx/ws*hk,r.y+hy/ws*lk,r.z+hz/ws*hk);}
  c.layers.length=0;
}
function poseChar(model,s,dt){
  const c=model.userData.c;const B=c.bones;
  // velocity from motion (works for net players, bots, me)
  const L=c.last;if(L.x!=null&&dt>0){const vx=(s.x-L.x)/dt,vz=(s.z-L.z)/dt;const k=Math.min(1,dt*10);if(Math.hypot(vx,vz)<20){L.vx+=(vx-L.vx)*k;L.vz+=(vz-L.vz)*k;}}L.x=s.x;L.z=s.z;
  const yaw=model.rotation.y;const fx=-Math.sin(yaw),fz=-Math.cos(yaw),rx=Math.cos(yaw),rz=-Math.sin(yaw);
  let vf=L.vx*fx+L.vz*fz,vr=L.vx*rx+L.vz*rz;const spd=Math.hypot(vf,vr);
  const dead=s.dead>0;
  let t=s.t||0;
  if(dead){
    const dn=c.deathName;addL(c,dn,Math.min(CLIPDUR(dn)-.02,(s.deadT||0)),1);
  }else if(s.pose==='lobby'){
    const n=ANIM.clips[s.anim]?s.anim:'GunIdle';addL(c,n,(t*(s.rate||1))%CLIPDUR(n),1);
  }else if(s.kneel){addL(c,'Kneel',1.2+((t*.8)%2),1);
  }else{
    const cr=clamp(s.crouch||0,0,1),air=!!s.air&&!s.dummy;
    if(air&&!c.wasAir)c.jumpT=0;if(!air&&c.wasAir)c.landT=0;c.wasAir=air;
    c.jumpT=(c.jumpT==null?9:c.jumpT)+dt;c.landT=(c.landT==null?9:c.landT)+dt;
    const yawD=c.lastYaw==null?0:angDiff(c.lastYaw,yaw);c.lastYaw=yaw;
    c.yawRate=lerp(c.yawRate||0,clamp(yawD/Math.max(dt,1e-3),-12,12),Math.min(1,dt*8));
    const m=clamp(spd/1.1,0,1);
    const shuffle=!air&&spd<.7?clamp((Math.abs(c.yawRate)-1.1)/2.2,0,.75):0;
    const ref=lerp(spd>4.6?2.2:spd>2.2?2.4:1.4,1.6,cr);
    c.phase=(c.phase+dt*Math.max(spd,shuffle*1.8)/ref)%1;
    const T={};const put=(k,w)=>{if(w>.0005)T[k]=(T[k]||0)+w;};
    if(air){put('JumpLoop',1);}
    else{
      const ang=Math.atan2(vr,vf);const cf=Math.cos(ang),sf=Math.sin(ang);const sum=Math.abs(cf)+Math.abs(sf)||1;
      const wf=Math.max(0,cf)/sum,wb=Math.max(0,-cf)/sum,wR=Math.max(0,sf)/sum,wL=Math.max(0,-sf)/sum;
      const st=1-cr;
      const wWalk=1-clamp((spd-1.8)/1.2,0,1),wSpr=clamp((spd-4.4)/.8,0,1),wJog=Math.max(0,1-wWalk-wSpr);
      put('GunIdle',(1-m)*st*(1-shuffle));put('CrouchIdle',(1-m)*cr*(1-shuffle*.5));
      put('Walk',m*wf*st*wWalk);put('Jog',m*wf*st*wJog);put('Sprint',m*wf*st*wSpr);
      put('RunBack',m*wb*st);put('RunRight',m*wR*st);put('RunLeft',m*wL*st);
      put('CrouchFwd',m*(wf+wR+wL)*cr);put('CrouchFwd|r',m*wb*cr);
      if(shuffle>0){put(c.yawRate>0?'RunLeft':'RunRight',shuffle*st*(1-m)*.55);put('Walk',shuffle*st*(1-m)*.45);put('CrouchFwd',shuffle*cr*(1-m)*.5);}
      if(c.landT<.32){const w=(1-c.landT/.32)*.75;for(const k in T)T[k]*=1-w;put('JumpLand',w);}
    }
    // smooth every weight so states cross-fade instead of popping
    const W2=c.wsm||(c.wsm={});const kk=Math.min(1,dt*(air||c.landT<.1?16:9));
    for(const k in W2)if(!(k in T))T[k]=0;
    let hw=0;if(s.hitT>0)hw=Math.sin(clamp(s.hitT/.25,0,1)*Math.PI)*.6;
    for(const k in T){const w=(W2[k]||0)+(T[k]-(W2[k]||0))*kk;if(w<.002){delete W2[k];continue;}W2[k]=w;
      const n=k.split('|')[0],d=CLIPDUR(n);let tm;
      if(n==='GunIdle'||n==='CrouchIdle')tm=(t*.9)%d;else if(n==='JumpLoop')tm=(t)%d;else if(n==='JumpLand')tm=Math.min(d-.02,.3+c.landT*1.5);
      else tm=((k.endsWith('|r')?1-c.phase:c.phase)*d)%d;
      addL(c,n,tm,w*(1-hw));}
    if(hw>0)addL(c,'HitChest',(1-clamp(s.hitT/.25,0,1))*CLIPDUR('HitChest')*.9,hw);
    c.lean=lerp(c.lean||0,clamp(-vr*.025-(c.yawRate||0)*.012,-.14,.14),Math.min(1,dt*6));
  }
  applyLayers(c);
  c.inner.updateMatrixWorld(true);
  if(!dead&&c.lean&&c.bones.Hips){rotateBoneWorld(c.bones.Hips,_fw.set(fx,0,fz),c.lean);}
  // ---------- aim layer ----------
  const g=c.gun;
  const armed=!dead&&g&&!s.unarmed&&s.pose!=='lobbyFree';
  if(g)g.visible=!dead||(s.deadT||0)<.35;
  if(!armed){relaxHand(c.hR);relaxHand(c.hL);if(g&&dead){/* gun drops */g.visible=(s.deadT||0)<.35;}if(c.gun2)c.gun2.visible=!!g&&g.visible&&!dead;finishChar(c,dt);return;}
  const pitch=clamp(s.pitch||0,-1.2,1.2);
  _rt.set(rx,0,rz);
  // spine follows pitch (distributed), keep chest square to aim
  const spine=['Abdomen','Torso','Chest'];const pw=s.kneel?.3:1;
  spine.forEach(n=>{if(B[n])rotateBoneWorld(B[n],_rt,pitch*.22*pw);});
  if(B.Neck)rotateBoneWorld(B.Neck,_rt,pitch*.18*pw);
  if(B.Head)rotateBoneWorld(B.Head,_rt,pitch*.1*pw);
  // twist chest to face exactly forward (cancel locomotion twist)
  // aim frame
  const cp=Math.cos(pitch);_fw.set(fx*cp,Math.sin(pitch),fz*cp);_upv.crossVectors(_rt,_fw).normalize();
  B.Head.getWorldPosition(_eye);_eye.addScaledVector(_upv,.07).addScaledVector(_fw,.06);
  const type=c.wtype||'rifle';let H=HOLD[type]||HOLD.rifle;
  // lowered while sprinting or reloading
  let low=0;if(spd>4.8&&!s.firing)low=.55;if(s.reloadK>=0)low=Math.max(low,Math.sin(clamp(s.reloadK,0,1)*Math.PI)*.8);if(s.throwT>0&&!c.gun2)low=Math.max(low,s.throwT);if(s.kneel)low=1;if(s.swapT>0)low=Math.max(low,clamp(s.swapT*2.6,0,1));
  const LW=LOW[type]||LOW.rifle;
  let hx=lerp(H[0],LW[0],low),hy=lerp(H[1],LW[1],low),hz=lerp(H[2],LW[2],low);let swingY=0,swingP=0;
  if(type==='knife'&&s.swingT>0){const dur=s.swingHeavy?.45:.3;const k=1-clamp(s.swingT/dur,0,1);const sw=Math.sin(k*Math.PI);
    if(s.swingHeavy){hy+=sw*.35-k*.25;hz+=sw*.15;swingP=-sw*1.4+.6*k;}else{hx-=sw*.42-(k-.5)*.2;hz+=sw*.2;hy+=sw*.12;swingY=sw*1.3-.4;}}
  const kick=(s.fireT||0);
  const sightW=AV().copy(_eye).addScaledVector(_rt,hx).addScaledVector(_upv,hy).addScaledVector(_fw,hz-kick*.05);
  // gun orientation: barrel(-Z) along aim, tilted down when lowered
  const gq=basisQ(AV().copy(_upv),AV().copy(_rt));// y=up, x=right -> z = right x up... ensure -Z = fwd
  _m1.makeBasis(_rt,_upv,AV().copy(_fw).negate());gq.setFromRotationMatrix(_m1);
  if(low>0){const tilt=AQ().setFromAxisAngle(_rt,-(LW[3]||.7)*low);gq.premultiply(tilt);const yawIn=AQ().setFromAxisAngle(_upv,.35*low);gq.premultiply(yawIn);}
  if(kick>0)gq.premultiply(AQ().setFromAxisAngle(_rt,kick*.12));
  if(swingY)gq.premultiply(AQ().setFromAxisAngle(_upv,swingY));if(swingP)gq.premultiply(AQ().setFromAxisAngle(_rt,swingP));
  if(s.reloadK>=0){const r=Math.sin(clamp(s.reloadK,0,1)*Math.PI);gq.premultiply(AQ().setFromAxisAngle(AV().copy(_fw),-r*.5));}
  // place: hold group is in model space; convert world -> model local
  model.updateMatrixWorld(true);
  const invRoot=AQ().copy(model.getWorldQuaternion(AQ())).invert();
  const sv=g.userData.sightV.clone().applyQuaternion(gq);
  const gpos=AV().copy(sightW).sub(sv);
  c.hold.position.copy(model.worldToLocal(gpos.clone()));c.hold.quaternion.copy(invRoot.multiply(gq));
  c.hold.updateMatrixWorld(true);
  if(c.gun2){const p2=AV().copy(gpos).addScaledVector(_rt,-.34).addScaledVector(_fw,-.02);if(s.throwT>0){const k=1-s.throwT;p2.addScaledVector(_upv,.22*Math.sin(k*Math.PI)).addScaledVector(_fw,-.18+.4*k).addScaledVector(_rt,.08*Math.sin(k*Math.PI));}c.gun2.position.copy(model.worldToLocal(p2));c.gun2.quaternion.copy(c.hold.quaternion);c.gun2.visible=g.visible;c.gun2.updateMatrixWorld(true);}
  // knife: swing
  const hands=g.userData.hands;
  // arms IK
  const tgt=(hd)=>g.localToWorld(AV().fromArray(hd.pos).multiplyScalar(g.userData.scaleK||1));
  if(hands.right&&B.UpperArmR){const T=tgt(hands.right);const pole=AV().copy(_upv).multiplyScalar(-1).addScaledVector(_rt,.9).addScaledVector(_fw,-.3);
    if(B.ShoulderR)aimShoulder(B.ShoulderR,B.UpperArmR,T,.25);
    ik2(B.UpperArmR,B.LowerArmR,B.WristR,T,pole,1.0);poseHand(c.hR,g,hands.right);gloveAttach(B.WristR,g);}
  let lh=hands.left;
  if(c.knifeL){if(c.oneHand)lh=null;const kn=c.knifeL;kn.visible=g.visible;
    if(B.UpperArmL&&!s.throwT){const kp=AV().copy(_eye).addScaledVector(_rt,-.27).addScaledVector(_upv,-.5).addScaledVector(_fw,.26);kn.position.copy(model.worldToLocal(kp));
      kn.quaternion.copy(c.hold.quaternion).multiply(_q2.setFromEuler(new THREE.Euler(-.55,.25,-.35)));kn.updateMatrixWorld(true);
      const kh=kn.userData.hands.right;const T=kn.localToWorld(AV(-kh.pos[0],kh.pos[1],kh.pos[2]).multiplyScalar(kn.userData.scaleK||1));const pole=AV().copy(_upv).multiplyScalar(-1).addScaledVector(_rt,-1).addScaledVector(_fw,-.4);
      ik2(B.UpperArmL,B.LowerArmL,B.WristL,T,pole,1.0);if(c.knifeM)c.knifeM.visible=g.visible;finishChar(c,dt);return;}
    else{kn.visible=false;}}
  if(c.gun2&&hands.right&&B.UpperArmL){const T=c.gun2.localToWorld(AV().fromArray(hands.right.pos).multiplyScalar(c.gun2.userData.scaleK||1));const pole=AV().copy(_upv).multiplyScalar(-1).addScaledVector(_rt,-.9).addScaledVector(_fw,-.3);
    if(B.ShoulderL)aimShoulder(B.ShoulderL,B.UpperArmL,T,.25);ik2(B.UpperArmL,B.LowerArmL,B.WristL,T,pole,1.0);relaxHand(c.hL);finishChar(c,dt);return;}
  if(s.reloadK>=0&&lh){const r=Math.sin(clamp(s.reloadK,0,1)*Math.PI);if(r>.25){lh=Object.assign({},lh,{pos:[g.userData.magV.x/(g.userData.scaleK||1)-.03,g.userData.magV.y/(g.userData.scaleK||1)-.06*r,g.userData.magV.z/(g.userData.scaleK||1)]});}}
  if(lh&&B.UpperArmL&&!s.throwT){const T=tgt(lh);const pole=AV().copy(_upv).multiplyScalar(-1).addScaledVector(_rt,-.9).addScaledVector(_fw,-.2);
    if(B.ShoulderL)aimShoulder(B.ShoulderL,B.UpperArmL,T,.2);
    ik2(B.UpperArmL,B.LowerArmL,B.WristL,T,pole,1.0);poseHand(c.hL,g,lh);}
  else if(s.throwT>0&&B.UpperArmL){ // throw / cast with the free hand
    const T=AV().copy(_eye).addScaledVector(_rt,-.25).addScaledVector(_upv,.12-.3*(1-s.throwT)).addScaledVector(_fw,.15+.35*(1-s.throwT));
    ik2(B.UpperArmL,B.LowerArmL,B.WristL,T,AV().copy(_upv).multiplyScalar(-1).addScaledVector(_rt,-1),1);relaxHand(c.hL);}
  else relaxHand(c.hL);
  finishChar(c,dt);
}
// HACHIWARE glove: the hand is hidden (finger bones collapsed) and the glove sits on the wrist instead
function gloveAttach(wr,g,len,up){
  if(!wr||!g||!g.userData.gloveObj)return;const u=g.userData,gl=u.gloveObj;len=len||.19;
  // the whole hand is collapsed (wrist scaled to ~0) and the glove is placed in world space each frame, continuing the forearm
  let root=wr;while(root.parent&&!(root.parent.isScene))root=root.parent;
  if(gl.parent!==root){if(gl.parent)gl.parent.remove(gl);root.add(gl);
    wr.updateMatrixWorld(true);const kids=wr.children.filter(c=>c.isBone);const pos=n=>{const b=kids.find(c=>c.name.startsWith(n));return b?b.getWorldPosition(AV()):null;};
    const ix=pos('Index'),pk=pos('Pinky');const Wq=wr.getWorldQuaternion(AQ());u._tl=ix&&pk?ix.sub(pk).applyQuaternion(Wq.clone().invert()).normalize():AV(1,0,0);
    u._hidden=[[wr,wr.scale.clone()]];wr.scale.setScalar(.001);}
  wr.updateMatrixWorld(true);const wp=wr.getWorldPosition(AV());
  const el=wr.parent&&wr.parent.getWorldPosition?wr.parent.getWorldPosition(AV()):null;if(!el)return;let A=wp.clone().sub(el);if(A.lengthSq()<1e-10)return;A.normalize();
  let T=u._tl.clone().applyQuaternion(wr.getWorldQuaternion(AQ()));T.addScaledVector(A,-T.dot(A));if(T.lengthSq()<1e-6)T.set(1,0,0);T.normalize();
  const Y=A.clone().negate();let X=T.clone(),Z=AV().crossVectors(X,Y).normalize();
  const wpos=wp.clone().addScaledVector(A,len*.32);
  {let want;if(up&&up.isVector3){const cq=vmCam.getWorldQuaternion(AQ());want=up.clone().sub(wpos).normalize().multiplyScalar(.6).add(AV(0,1,0).applyQuaternion(cq).multiplyScalar(.7)).add(AV(1,0,0).applyQuaternion(cq).multiplyScalar(.7));}
   else{const rt=AV(1,0,0).applyQuaternion(root.getWorldQuaternion(AQ()));want=AV(0,1,0).add(rt.multiplyScalar(.8));}want.addScaledVector(Y,-want.dot(Y));if(want.lengthSq()>1e-6){Z.copy(want.normalize());}else if(Z.dot(want)<0)Z.negate();}
  X.crossVectors(Y,Z).normalize();
  const Gq=AQ().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X,Y,Z));
  root.updateMatrixWorld(true);const rq=root.getWorldQuaternion(AQ()),rs=root.getWorldScale(AV()).x||1;
  gl.position.copy(root.worldToLocal(wpos));gl.quaternion.copy(rq.invert().multiply(Gq));gl.scale.setScalar(len/((u.gloveLen||1)*rs));gl.visible=g.visible!==false;
}
function gloveDetach(g){if(!g||!g.userData||!g.userData.gloveObj)return;const u=g.userData,gl=u.gloveObj;if(gl.parent)gl.parent.remove(gl);(u._hidden||[]).forEach(([b,s])=>b.scale.copy(s));u._hidden=null;}
// lift the clavicle a little toward a far target so the hand can reach
function aimShoulder(sh,up,T,k){const p=up.getWorldPosition(AV());const s0=sh.getWorldPosition(AV());const cur=AV().copy(p).sub(s0).normalize();const des=AV().copy(T).sub(s0).normalize();
  _q3.setFromUnitVectors(cur,des);const q=AQ().slerp(_q3,k);sh.getWorldQuaternion(_q1);_q1.premultiply(q);setBoneWorldQuat(sh,_q1);}
function finishChar(c,dt){
  if(c.flashT>0){c.flashT-=dt;const on=c.flashT>0;c.mats.forEach(m=>m.emissive.setHex(on?0x6b1a2a:c.baseEm));}
  if(c.gun)animGun(c.gun,SKIN_UNI.time.value);
}

/* ---------- first-person arms ---------- */
const FIST_L={fingers:[.55,.05,-.83],thumb:[.1,.98,.1],curl:[85,90,90,90],thumbCurl:[20,30,30],thumbFold:20};
const MAG_L={fingers:[.55,.05,-.83],thumb:[.1,.98,.1],curl:[52,58,64,70],thumbCurl:[12,22,22],thumbFold:12};
// per-frame finger offsets for the first-person hands (degrees added to each finger's curl: index, middle, ring, pinky)
const VMF={r:null,l:null,rt:0,lt:0};
function handAdj(hd,add,tAdd){if(!hd||(!add&&!tAdd))return hd;const c=(hd.curl||[60,60,60,60]).map((v,i)=>{const a=add?add[i]||0:0;return Array.isArray(v)?v.map(x=>Math.max(0,x+a)):Math.max(0,v+a);});
  return Object.assign({},hd,{curl:c,thumbCurl:tAdd?(hd.thumbCurl||[10,20,20]).map(x=>x+tAdd):hd.thumbCurl});}
const vmScene=new THREE.Scene();
const vmCam=new THREE.PerspectiveCamera(62,1,.01,10);vmScene.add(vmCam);
const vmHemi=new THREE.HemisphereLight(0xffffff,0x444444,1.1);vmScene.add(vmHemi);
const vmSun=new THREE.DirectionalLight(0xffffff,1.2);vmSun.position.set(.6,1,.4);vmScene.add(vmSun);
const vmFill=new THREE.DirectionalLight(0xbfd8ff,.35);vmFill.position.set(-1,.2,.6);vmScene.add(vmFill);
const vmRoot=new THREE.Group();vmCam.add(vmRoot);
let vmA=null; // {inner,bones,hR,hL}
function vmArmsReady(){return !!PREP.arms;}
// first-person arms cut out of the agent's own model: keep only triangles skinned to the arm/hand bones
const ARM_BONE=/^(UpperArm|LowerArm|Wrist|Thumb|Index|Middle|Ring|Pinky)\d*[LR]$/;
const HAND_BONE=/^(Wrist|Thumb|Index|Middle|Ring|Pinky)\d*[LR]$/;
function armOnlyGeometry(mesh,gen,part){
  const g=mesh.geometry.clone();const si=g.attributes.skinIndex;let sw=g.attributes.skinWeight;if(!si||!sw)return null;
  // compressed models store weights as 0-255 bytes: work in real 0-1 floats, or the numbers written back below shrink the arm to nothing on the GPU
  if(!(sw.array instanceof Float32Array)||sw.isInterleavedBufferAttribute){const k=sw.normalized?(sw.array instanceof Uint8Array?1/255:sw.array instanceof Uint16Array?1/65535:1):1,f=new Float32Array(sw.count*4);
    for(let i=0;i<sw.count;i++){f[i*4]=sw.getX(i)*k;f[i*4+1]=sw.getY(i)*k;f[i*4+2]=sw.getZ(i)*k;f[i*4+3]=sw.getW(i)*k;}sw=new THREE.BufferAttribute(f,4);g.setAttribute('skinWeight',sw);}
  const bones=mesh.skeleton.bones;const arm=bones.map(b=>part==='hand'?HAND_BONE.test(b.name):part==='fore'?(ARM_BONE.test(b.name)&&!HAND_BONE.test(b.name)):part==='sleeve'?ARM_BONE.test(b.name):ARM_BONE.test(b.name));
  if(part==='sleeve'){ // keep everything of the arm up to the wrist joint; past it is the hand (swapped for a better one). The sleeve end rides the forearm.
    const P0=g.attributes.position,bp=mesh.skeleton.boneInverses.map(m=>new THREE.Vector3().setFromMatrixPosition(m.clone().invert()));const bi=n=>bones.findIndex(b=>b.name===n);
    const sides=['L','R'].map(sd=>({la:bi('LowerArm'+sd),wr:bi('Wrist'+sd)})).filter(x=>x.la>=0&&x.wr>=0);const SG0=['getX','getY','getZ','getW'],SS0=['setX','setY','setZ','setW'];const v=new THREE.Vector3();
    for(let i=0;i<P0.count;i++){let hw=0,side=null;for(let q=0;q<4;q++){const b=si[SG0[q]](i),w=sw[SG0[q]](i);if(w>0&&HAND_BONE.test(bones[b].name)){hw+=w;side=bones[b].name.slice(-1);}}if(!hw)continue;
      const S=sides.find(x=>bones[x.la].name.endsWith(side));if(!S)continue;const a0=bp[S.la],a1=bp[S.wr];v.fromBufferAttribute(P0,i);
      const d=a1.clone().sub(a0),t=v.clone().sub(a0).dot(d)/d.lengthSq();
      if(t>1.1){for(let q=0;q<4;q++)sw[SS0[q]](i,0);continue;} // the hand itself: drop
      {const u=Math.max(0,Math.min(1,(t-.72)/.33)),aW=.65*u*u*(3-2*u);si[SS0[0]](i,S.la);sw[SS0[0]](i,1-aW);si[SS0[1]](i,S.wr);sw[SS0[1]](i,aW);si[SS0[2]](i,0);sw[SS0[2]](i,0);si[SS0[3]](i,0);sw[SS0[3]](i,0);}}  // cuff: forearm, easing onto the wrist
    // the arm solver lengthens bones by up to ~15% to reach a grip; a sleeve glued to one bone would then split at the elbow and wrist.
    // Spread each bone's far end onto the next joint so the cloth stretches with it instead.
    {const sm=(e0,e1,x)=>{const u=Math.max(0,Math.min(1,(x-e0)/(e1-e0)));return u*u*(3-2*u);};
     for(const sd of ['L','R']){const ua=bi('UpperArm'+sd),la=bi('LowerArm'+sd),wr=bi('Wrist'+sd);if(ua<0||la<0||wr<0)continue;
      for(let i=0;i<P0.count;i++){let dom=-1,dw=0,tot=0;for(let q=0;q<4;q++){const w=sw[SG0[q]](i);tot+=w;if(w>dw){dw=w;dom=si[SG0[q]](i);}}if(tot<=0||(dom!==ua&&dom!==la))continue;
        v.fromBufferAttribute(P0,i);const A=dom===la?bp[la]:bp[ua],B2=dom===la?bp[wr]:bp[la],dd=B2.clone().sub(A),t=v.clone().sub(A).dot(dd)/dd.lengthSq();
        const nb=dom===la?wr:la,a2=dom===la?sm(.5,.97,t):.5*sm(.6,1,t);if(a2<=0)continue;
        si[SS0[0]](i,dom);sw[SS0[0]](i,1-a2);si[SS0[1]](i,nb);sw[SS0[1]](i,a2);si[SS0[2]](i,0);sw[SS0[2]](i,0);si[SS0[3]](i,0);sw[SS0[3]](i,0);}}}
    // a sleeve that stops short of the wrist would leave the hand floating: stretch its far end out to the joint
    for(const S of sides){const a0=bp[S.la],a1=bp[S.wr],d=a1.clone().sub(a0),L2=d.lengthSq();let tmax=0;const ids=[];
      for(let i=0;i<P0.count;i++){let mine=false,tot=0;for(let q=0;q<4;q++){if(si[SG0[q]](i)===S.la){mine=sw[SG0[q]](i)>.5;}tot+=sw[SG0[q]](i);}if(!mine||tot<=0)continue;
        v.fromBufferAttribute(P0,i);const t=v.clone().sub(a0).dot(d)/L2;if(t>0&&t<=1.1){ids.push([i,t]);if(t>tmax)tmax=t;}}
      if(tmax>.5&&tmax<.98){const gap=1.02-tmax;for(const [i,t] of ids){const u=Math.max(0,Math.min(1,(t-.35)/(tmax-.35)));const sh=gap*u*u*(3-2*u);v.fromBufferAttribute(P0,i).addScaledVector(d,sh);P0.setXYZ(i,v.x,v.y,v.z);}P0.needsUpdate=true;}}
    si.needsUpdate=true;sw.needsUpdate=true;}
  const n=g.attributes.position.count;const aw=new Float32Array(n);
  const SG=['getX','getY','getZ','getW'];for(let i=0;i<n;i++){let w=0;for(let k=0;k<4;k++){const bi=si[SG[k]](i);if(arm[bi])w+=sw[SG[k]](i);}aw[i]=w;}
  const idx=g.index?g.index.array:null;const tri=(t)=>idx?[idx[t*3],idx[t*3+1],idx[t*3+2]]:[t*3,t*3+1,t*3+2];
  const groups=g.groups.length?g.groups:[{start:0,count:idx?idx.length:n,materialIndex:0}];
  // generated meshes carry hair-thin strips (decor wires, stretched seams) that turn into strings and see-through gaps once fingers move
  const P=g.attributes.position,_a=new THREE.Vector3(),_b=new THREE.Vector3(),_c=new THREE.Vector3(),_u=new THREE.Vector3(),_w=new THREE.Vector3();
  const sliver=v=>{_a.fromBufferAttribute(P,v[0]);_b.fromBufferAttribute(P,v[1]);_c.fromBufferAttribute(P,v[2]);
    const l=Math.max(_a.distanceTo(_b),_b.distanceTo(_c),_c.distanceTo(_a));if(l<.012)return false;
    const area=_u.subVectors(_b,_a).cross(_w.subVectors(_c,_a)).length()*.5;return area/(l*l)<.03||l>.09;};
  const out=[],ng=[];
  for(const gr of groups){const st=out.length;for(let t=gr.start/3;t<(gr.start+gr.count)/3;t++){const v=tri(t);{const k=(aw[v[0]]>.5)+(aw[v[1]]>.5)+(aw[v[2]]>.5);if((k===3||(k===2&&Math.min(aw[v[0]],aw[v[1]],aw[v[2]])>.35))&&!(gen&&sliver(v)))out.push(v[0],v[1],v[2]);}}
    if(out.length>st)ng.push({start:st,count:out.length-st,materialIndex:gr.materialIndex});}
  if(!out.length)return null;
  if(gen){ // loose decor pieces (spark wires, floating bits) come off as strings: keep only big connected pieces, welded by position
    const key=new Map(),wid=new Int32Array(n);for(let i=0;i<n;i++){const kk=Math.round(P.getX(i)*2000)+','+Math.round(P.getY(i)*2000)+','+Math.round(P.getZ(i)*2000);let w=key.get(kk);if(w==null){w=key.size;key.set(kk,w);}wid[i]=w;}
    const par=new Int32Array(key.size).map((_,i)=>i);const fd=x=>{while(par[x]!==x){par[x]=par[par[x]];x=par[x];}return x;};
    for(let t=0;t<out.length;t+=3){const a0=fd(wid[out[t]]),a1=fd(wid[out[t+1]]),a2=fd(wid[out[t+2]]);par[a1]=a0;par[fd(a2)]=a0;}
    const cnt=new Map();for(let t=0;t<out.length;t+=3){const r=fd(wid[out[t]]);cnt.set(r,(cnt.get(r)||0)+1);}
    const tot=out.length/3,keep=new Set([...cnt].filter(([r,c])=>c>=Math.max(80,tot*.03)).map(([r])=>r));
    const o2=[],ng2=[];for(const gr of ng){const st=o2.length;for(let t=gr.start;t<gr.start+gr.count;t+=3)if(keep.has(fd(wid[out[t]])))o2.push(out[t],out[t+1],out[t+2]);if(o2.length>st)ng2.push({start:st,count:o2.length-st,materialIndex:gr.materialIndex});}
    if(o2.length){out.length=0;out.push(...o2);ng.length=0;ng.push(...ng2);}}
  // the kept skin follows the arm only: any pull from the body (which isn't posed here) would stretch it into spikes
  {const sset=['setX','setY','setZ','setW'];for(let i=0;i<n;i++){if(aw[i]<=0)continue;let tot=0;for(let k=0;k<4;k++){if(arm[si[SG[k]](i)])tot+=sw[SG[k]](i);}
    for(let k=0;k<4;k++){const w=arm[si[SG[k]](i)]?sw[SG[k]](i)/tot:0;sw[sset[k]](i,w);}}sw.needsUpdate=true;}
  g.setIndex(out);g.clearGroups();ng.forEach(x=>g.addGroup(x.start,x.count,x.materialIndex));return g;}

// palm surface point (in the hand's own frame): the skin the grip presses against, measured on the mesh at rest
function palmSurface(root,bones,H,side){if(!H)return null;const wr=bones['Wrist'+side];if(!wr)return null;root.updateMatrixWorld(true);
  const wp=wr.getWorldPosition(AV()),inv=H.FrInv;const pts=[];const v=AV();
  root.traverse(o=>{if(!o.isSkinnedMesh||!o.visible)return;const bi=o.skeleton.bones.indexOf(wr);if(bi<0)return;const si=o.geometry.attributes.skinIndex,sw=o.geometry.attributes.skinWeight,pa=o.geometry.attributes.position;
    const idx=o.geometry.index?o.geometry.index.array:null;const seen=new Uint8Array(pa.count);const n=idx?idx.length:pa.count;
    for(let j=0;j<n;j++){const i=idx?idx[j]:j;if(seen[i])continue;seen[i]=1;let w=0;if(si.getX(i)===bi)w+=sw.getX(i);if(si.getY(i)===bi)w+=sw.getY(i);if(si.getZ(i)===bi)w+=sw.getZ(i);if(si.getW(i)===bi)w+=sw.getW(i);
      if(w<.6)continue;v.fromBufferAttribute(pa,i);o.boneTransform(i,v);v.applyMatrix4(o.matrixWorld).sub(wp).applyQuaternion(inv);pts.push(v.clone());}});
  if(pts.length<8)return null;
  // the frame's axes: x = fingers, then thumb side; the palm faces along +/-z depending on the side, pick the side the fingers curl toward
  const c=pts.reduce((a,p)=>a.add(p),AV()).multiplyScalar(1/pts.length);
  // palm side of the hand along the frame's z (right palm faces +z, left -z): use the skin there, not the middle of the hand
  const zs=pts.map(p=>p.z).sort((a,b)=>a-b);c.z=side==='R'?zs[Math.floor(zs.length*.9)]:zs[Math.floor(zs.length*.1)];return c;}
function shoulderMid(root,bones){root.updateMatrixWorld(true);const a=bones.UpperArmL,b=bones.UpperArmR;if(!a||!b)return null;
  const inv=new THREE.Matrix4().copy(root.matrixWorld).invert();return a.getWorldPosition(AV()).add(b.getWorldPosition(AV())).multiplyScalar(.5).applyMatrix4(inv);}
// first-person only: slim generated arms read as sticks up close, so push sleeve/forearm skin out from the bone line
function thickenArms(o,want){ // resize each forearm/upper-arm sleeve to a target radius around its OWN cross-section centre (slice by slice), so nothing tears
  const g=o.geometry,pa=g.attributes.position,si=g.attributes.skinIndex,sw=g.attributes.skinWeight;if(!si)return;
  const B=o.skeleton.bones,bp=o.skeleton.boneInverses.map(m=>new THREE.Vector3().setFromMatrixPosition(m.clone().invert()));
  const idx=n=>B.findIndex(b=>b.name===n);const seg={};
  for(const s of ['L','R']){const ua=idx('UpperArm'+s),la=idx('LowerArm'+s),wr=idx('Wrist'+s);if(ua<0||la<0||wr<0)continue;seg[ua]=[bp[ua],bp[la]];seg[la]=[bp[la],bp[wr]];}
  const G=['getX','getY','getZ','getW'],v=new THREE.Vector3(),d=new THREE.Vector3();const NB=16;
  const used=new Set(g.index?g.index.array:[...Array(pa.count).keys()]);
  const info=new Map(),bins={};
  for(const i of used){let best=-1,bw=0;for(let q=0;q<4;q++){const b=si[G[q]](i),w=sw[G[q]](i);if(seg[b]&&w>bw){bw=w;best=b;}}if(best<0||bw<.05)continue; // cuff verts lean on the wrist but still belong to this forearm
    const [a0,a1]=seg[best];v.fromBufferAttribute(pa,i);d.subVectors(a1,a0);const L2=d.lengthSq();if(!L2)continue;const t=v.clone().sub(a0).dot(d)/L2;if(t<-.25||t>1.2)continue;
    const bi=Math.max(0,Math.min(NB-1,Math.floor(t*NB)));const key=best*100+bi;(bins[key]=bins[key]||[]).push(i);info.set(i,{key,t,best});}
  const cen={},rad={};for(const key in bins){const c=new THREE.Vector3();for(const i of bins[key])c.add(v.fromBufferAttribute(pa,i));c.divideScalar(bins[key].length);cen[key]=c;
    let r=0;for(const i of bins[key])r+=v.fromBufferAttribute(pa,i).distanceTo(c);rad[key]=r/bins[key].length;}
  const all=Object.values(rad);if(!all.length)return;const rm=all.sort((a,b)=>a-b)[all.length>>1];
  const kGlobal=Math.max(.35,Math.min(1.25,want/rm));if(Math.abs(kGlobal-1)<.03)return;
  for(const [i,f] of info){const c=cen[f.key];if(!c||bins[f.key].length<6)continue;
    const edge=Math.min(1,Math.max(0,(f.t+.25)*4)); // ease in at the shoulder/cuff ends
    const kk=1+(kGlobal-1)*edge;v.fromBufferAttribute(pa,i).sub(c).multiplyScalar(kk).add(c);pa.setXYZ(i,v.x,v.y,v.z);}
  pa.needsUpdate=true;g.computeVertexNormals();}
function makeCharVMArms(agentId){
  const k=AGENT_MODEL[agentId]||'ch_vega';const P=PREP[k],PA=PREP.arms;if(!P||!PA||!haveChar(agentId))return null;
  // where the stock arms keep their shoulders (in their own frame)
  if(!PA._sh){const t=THREE.SkeletonUtils.clone(PA.scene);const tb={};t.traverse(o=>{if(o.isBone)tb[o.name]=o;});PA._sh=shoulderMid(t,tb);}
  if(!PA._sh)return null;
  const inner=new THREE.Group();inner.rotation.y=Math.PI;
  const ch=THREE.SkeletonUtils.clone(P.scene);ch.scale.setScalar(P.scale);inner.add(ch);
  const bones={};ch.traverse(o=>{if(o.isBone)bones[o.name]=o;});
  let kept=0;const mats=[];
  const hyb=NEW_RIG.has(k); // generated hands are too rough up close: their own sleeves + the stock gloved hand
  ch.traverse(o=>{if(!o.isSkinnedMesh)return;const g=armOnlyGeometry(o,NEW_RIG.has(k),hyb?'sleeve':null);if(!g){o.visible=false;return;}o.geometry=g;kept++;o.frustumCulled=false;o.castShadow=false;
    o.material=Array.isArray(o.material)?o.material.map(m=>{const c=m.clone();c.fog=false;c.side=THREE.DoubleSide;mats.push(c);return c;}):(()=>{const c=o.material.clone();c.fog=false;c.side=THREE.DoubleSide;mats.push(c);return c;})();});
  if(!kept){disposeObj(inner);return null;}
  // a hand whose fingers aren't skinned can't close around a grip: use the properly rigged first-person arms instead
  if(!hyb){let fv=0;ch.traverse(o=>{if(!o.isSkinnedMesh||!o.visible)return;const B=o.skeleton.bones,si=o.geometry.attributes.skinIndex,sw=o.geometry.attributes.skinWeight;const fb=B.map(b=>/^(Index|Middle|Ring|Pinky)\d*R$/.test(b.name));
    for(let i=0;i<si.count;i++){if((fb[si.getX(i)]&&sw.getX(i)>.3)||(fb[si.getY(i)]&&sw.getY(i)>.3))fv++;}});
   if(fv<40){disposeObj(inner);return null;}}
  const ag=AGENTS.find(a=>a.id===agentId);if(ag&&ag.robot)styleRobot({mats},ag);
  // line the shoulders up with the stock first-person rig so the tuned holds still fit
  const sh=shoulderMid(ch,bones).multiplyScalar(P.scale);ch.position.copy(PA._sh).sub(sh);
  vmRoot.add(inner);inner.updateMatrixWorld(true);
  if(!PA._palm){const t=THREE.SkeletonUtils.clone(PA.scene);t.updateMatrixWorld(true);const tb={};t.traverse(o=>{if(o.isBone)tb[o.name]=o;});const r=handRig(tb,'R'),l=handRig(tb,'L');PA._palm={R:palmSurface(t,tb,r,'R'),L:palmSurface(t,tb,l,'L')};PA._knuck={R:r&&r.palmOff.clone(),L:l&&l.palmOff.clone()};}
  if(hyb){ // match the stock first-person arm lengths, so elbows land where the tuned holds expect (not in front of the camera)
    const st=THREE.SkeletonUtils.clone(PA.scene);st.rotation.y=Math.PI;const tmp=new THREE.Group();tmp.add(st);tmp.updateMatrixWorld(true);const tb={};st.traverse(o=>{if(o.isBone)tb[o.name]=o;});
    const W=b=>b.getWorldPosition(new THREE.Vector3());
    for(const sd of ['R','L']){const cu=bones['UpperArm'+sd],cl=bones['LowerArm'+sd],cw=bones['Wrist'+sd],su=tb['UpperArm'+sd],sl=tb['LowerArm'+sd],sw2=tb['Wrist'+sd];if(!cu||!cl||!cw||!su||!sl||!sw2)continue;
      inner.updateMatrixWorld(true);const k1=W(su).distanceTo(W(sl))/Math.max(1e-4,W(cu).distanceTo(W(cl))),k2=W(sl).distanceTo(W(sw2))/Math.max(1e-4,W(cl).distanceTo(W(cw)));
      cl.position.multiplyScalar(k1);cw.position.multiplyScalar(k2);}
    inner.updateMatrixWorld(true);
  }
  if(hyb){ // generated sleeves are lumpy up close: replace them with a clean sleeve tube wearing this character's own sleeve fabric
    let src=null;ch.traverse(o=>{if(o.isSkinnedMesh&&!src)src=o;});
    if(src){const B=src.skeleton.bones,bp=src.skeleton.boneInverses.map(m=>new THREE.Vector3().setFromMatrixPosition(m.clone().invert()));const bi=n=>B.findIndex(b=>b.name===n);
      // the fabric: a small window of the texture around where this character's forearm sleeve is painted
      const og=P.scene.getObjectByProperty('isSkinnedMesh',true);let uc=[.5,.5];
      if(og&&og.geometry.attributes.uv){const g0=og.geometry,si0=g0.attributes.skinIndex,sw0=g0.attributes.skinWeight,uv0=g0.attributes.uv,B0=og.skeleton.bones;const la0=B0.map(b=>/^LowerArm[LR]$/.test(b.name));const us=[],vs=[];
        for(let i=0;i<si0.count;i++)if(la0[si0.getX(i)]&&sw0.getX(i)>.7){us.push(uv0.getX(i));vs.push(uv0.getY(i));}
        if(us.length>10){const md=a=>a.sort((x,y)=>x-y)[a.length>>1];uc=[md(us),md(vs)];}}
      const W2=.05;
      for(const sd of ['L','R']){const ia=bi('UpperArm'+sd),il=bi('LowerArm'+sd),iw=bi('Wrist'+sd);if(il<0||iw<0)continue;
        const A=bp[il],Bw=bp[iw],ax=Bw.clone().sub(A),L=ax.length();ax.normalize();
        const RS=28,HS=6,t0=.72,t1=1.06,r0=.046/P.scale,r1=.037/P.scale;
        // this character's own sleeve surface near the forearm: the tube copies its texture spot and keeps a bit of its shape
        const SP=src.geometry.attributes.position,SU=src.geometry.attributes.uv,used=new Set(src.geometry.index?src.geometry.index.array:[]);const near=[];const q=new THREE.Vector3();
        for(const i of used){q.fromBufferAttribute(SP,i);const tt=q.clone().sub(A).dot(ax)/L;if(tt<t0-.1||tt>t1+.1)continue;near.push([q.x,q.y,q.z,SU?SU.getX(i):0,SU?SU.getY(i):0,tt]);}
        const up=Math.abs(ax.y)<.9?new THREE.Vector3(0,1,0):new THREE.Vector3(1,0,0);const e1=new THREE.Vector3().crossVectors(ax,up).normalize(),e2=new THREE.Vector3().crossVectors(ax,e1);
        const pos=[],uvs=[],sIdx=[],sWt=[],ind=[],ring=[],dirs=[],cs=[];
        for(let h=0;h<=HS;h++){const t=t0+(t1-t0)*h/HS,r=r0+(r1-r0)*Math.max(0,Math.min(1,t)),c=A.clone().addScaledVector(ax,L*t);const aw=Math.max(0,Math.min(1,(t-.5)/.47));const ew=ia>=0?Math.max(0,Math.min(1,(-t)/.18))*.5:0;
          for(let k=0;k<=RS;k++){const th=k/RS*Math.PI*2,dir=e1.clone().multiplyScalar(Math.cos(th)).addScaledVector(e2,Math.sin(th));let p=c.clone().addScaledVector(dir,r);
            // nearest point of the real sleeve in this direction: borrow its texture, and pull the tube 35% toward its real surface (capped)
            let best=null,bd=1e9;for(const n of near){const dx=n[0]-c.x,dy=n[1]-c.y,dz=n[2]-c.z;const al=dx*ax.x+dy*ax.y+dz*ax.z;const ox=dx-ax.x*al,oy=dy-ax.y*al,oz=dz-ax.z*al;const rl=Math.hypot(ox,oy,oz)||1e-6;
              const cs=(ox*dir.x+oy*dir.y+oz*dir.z)/rl;const sc2=(1-cs)*3+Math.abs(al)/(L*.06);if(sc2<bd){bd=sc2;best=[n,rl];}}
            let u=uc[0]-W2/2+W2*k/RS,vv=uc[1]-W2/2+W2*h/HS;if(best){u=best[0][3];vv=best[0][4];}
            ring.push(best?best[1]:r);dirs.push(dir);cs.push(c.clone());
            pos.push(p.x,p.y,p.z);uvs.push(u,vv);
            sIdx.push(il,iw,ia>=0?ia:0,0);sWt.push((1-aw)*(1-ew),aw*(1-ew),ew,0);}}
        // keep the real sleeve's shape (cuffs, straps, padding), only scaled so its average thickness matches a normal forearm; smoothed so it can't spike
        {const N=HS+1,M2=RS+1;let R=ring.slice();for(let h=0;h<N;h++){const row=R.slice(h*M2,h*M2+M2).sort((x,y)=>x-y),md=row[M2>>1]||1e-3,t=t0+(t1-t0)*h/HS,rt=r0+(r1-r0)*Math.max(0,Math.min(1,t));
            for(let k=0;k<M2;k++)R[h*M2+k]=Math.max(rt*.7,Math.min(rt*1.6,R[h*M2+k]*rt/md));}
          for(let it=0;it<2;it++){const R2=R.slice();for(let h=0;h<N;h++)for(let k=0;k<M2;k++){const g=(hh,kk)=>R[Math.max(0,Math.min(N-1,hh))*M2+((kk+RS)%RS)];R2[h*M2+k]=(g(h,k)*2+g(h,k-1)+g(h,k+1)+g(h-1,k)+g(h+1,k))/6;}R=R2;}
          for(let i=0;i<R.length;i++){const p=cs[i].clone().addScaledVector(dirs[i],R[i]);pos[i*3]=p.x;pos[i*3+1]=p.y;pos[i*3+2]=p.z;}}
        for(let h=0;h<HS;h++)for(let k=0;k<RS;k++){const a0=h*(RS+1)+k,b0=a0+RS+1;ind.push(a0,b0,a0+1,a0+1,b0,b0+1);}
        const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
        geo.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(sIdx,4));geo.setAttribute('skinWeight',new THREE.Float32BufferAttribute(sWt,4));geo.setIndex(ind);geo.computeVertexNormals();
        const m0=Array.isArray(src.material)?src.material[0]:src.material;const tube=new THREE.SkinnedMesh(geo,m0);tube.frustumCulled=false;tube.castShadow=false;tube.userData.tube=true;src.parent.add(tube);tube.bind(src.skeleton,src.bindMatrix);}
      }
  }
  if(hyb){ // stock gloved hands riding on this character's wrists
    const sh=THREE.SkeletonUtils.clone(PA.scene);const g2=new THREE.Group();g2.rotation.y=Math.PI;g2.add(sh);vmRoot.add(g2);
    const sb={};sh.traverse(o=>{if(o.isBone)sb[o.name]=o;});
    sh.traverse(o=>{if(!o.isSkinnedMesh)return;const g=armOnlyGeometry(o,false,'hand');if(!g){o.visible=false;return;}o.geometry=g;o.frustumCulled=false;o.castShadow=false;
      o.material=Array.isArray(o.material)?o.material.map(m=>{const c=m.clone();c.fog=false;return c;}):(()=>{const c=o.material.clone();c.fog=false;return c;})();});
    g2.updateMatrixWorld(true);inner.updateMatrixWorld(true);
    const out={};
    for(const sd of ['R','L']){const H=handRig(sb,sd),cw=bones['Wrist'+sd],swb=sb['Wrist'+sd];if(!H||!cw||!swb)continue;const CH=handRig(bones,sd);
      // keep the stock hand's world turn, hang it under this character's wrist at the joint, undo the character's scale
      const qW=swb.getWorldQuaternion(new THREE.Quaternion());swb.parent.remove(swb);cw.add(swb);swb.position.set(0,0,0);
      const ws=cw.getWorldScale(new THREE.Vector3());swb.scale.set(1/ws.x,1/ws.y,1/ws.z);
      // line the stock hand's finger frame up with this hand's frame at rest
      let q=qW;if(CH){const cwq=cw.getWorldQuaternion(new THREE.Quaternion());q=cwq.clone().multiply(CH.Wq.clone().invert()).multiply(CH.FrInv.clone().invert()).multiply(H.FrInv).multiply(H.Wq);}
      setBoneWorldQuat(swb,q);swb.updateMatrixWorld(true);H.palmOff=PA._palm[sd]?PA._palm[sd].clone():H.palmOff;
      // pose through the character's wrist: world(cw) = qw * inv(local(stock wrist)), so keep Wq for the stock hand but drive cw
      const loc=swb.quaternion.clone();H.Wq=H.Wq.clone().multiply(loc.invert());H.wr=cw;H.la=bones['LowerArm'+sd];H.hyb=true;out[sd]=H;}
    g2.updateMatrixWorld(true);
    return {inner,inner2:g2,bones,hR:out.R||handRig(bones,'R'),hL:out.L||handRig(bones,'L'),rest:{},fromChar:true,stockPalm:PA._palm};
  }
  const hR=handRig(bones,'R'),hL=handRig(bones,'L');
  // generated hands: gauntlets and cuffs throw off a palm measured on the skin, so place it from the finger bones instead:
  // the stock palm, moved by however far this hand's knuckles sit from the stock hand's knuckles
  const gen=NEW_RIG.has(k)&&PA._knuck;
  for(const [H,sd] of [[hR,'R'],[hL,'L']]){if(!H)continue;H.gen=NEW_RIG.has(k);if(gen&&PA._knuck[sd]&&PA._palm[sd])H.palmOff=PA._palm[sd].clone().add(H.palmOff.clone().sub(PA._knuck[sd]));else H.palmOff=palmSurface(ch,bones,H,sd);}
  return {inner,bones,hR,hL,rest:{},fromChar:true,stockPalm:PA._palm};
}
const _sleeveCol={};
function sleeveColor(k){if(_sleeveCol[k]!==undefined)return _sleeveCol[k];let res=null;
  try{const P=PREP[k];if(!P||typeof document==='undefined')return null;
    P.scene.traverse(o=>{if(res||!o.isSkinnedMesh)return;const m=Array.isArray(o.material)?o.material[0]:o.material;const img=m&&m.map&&m.map.image;if(!img)return;
      const W=64,H=64,cv=document.createElement('canvas');cv.width=W;cv.height=H;const cx=cv.getContext('2d');cx.drawImage(img,0,0,W,H);const px=cx.getImageData(0,0,W,H).data;
      const B=o.skeleton.bones,la=B.map(b=>/^LowerArm[LR]$/.test(b.name)),g=o.geometry,si=g.attributes.skinIndex,sw=g.attributes.skinWeight,uv=g.attributes.uv;if(!uv)return;
      const rs=[],gs=[],bs=[];for(let i=0;i<si.count;i+=2){if(!(la[si.getX(i)]&&sw.getX(i)>.6))continue;const u=uv.getX(i)%1,v=uv.getY(i)%1;const x=Math.min(W-1,Math.max(0,Math.floor((u<0?u+1:u)*W))),y=Math.min(H-1,Math.max(0,Math.floor((v<0?v+1:v)*H)));const p=(y*W+x)*4;rs.push(px[p]);gs.push(px[p+1]);bs.push(px[p+2]);}
      if(rs.length<10)return;const med=a=>a.sort((x,y)=>x-y)[a.length>>1];res=new THREE.Color(med(rs)/255,med(gs)/255,med(bs)/255).convertSRGBToLinear?new THREE.Color(med(rs)/255,med(gs)/255,med(bs)/255):null;
      if(res&&res.convertSRGBToLinear)res.convertSRGBToLinear();});
  }catch(e){res=null;}
  _sleeveCol[k]=res;return res;}
function makeVMArms(agentId){
  if(vmA){disposeObj(vmA.inner);if(vmA.inner2)disposeObj(vmA.inner2);vmA=null;}
  const noCut=agentId==='jack'; // its cloak would get cut into the arms
  const genK=AGENT_MODEL[agentId];const gen=!!genK&&NEW_RIG.has(genK);
  if(!noCut){let C=null;try{C=makeCharVMArms(agentId);}catch(e){console.warn('vm arms',e);}if(C){vmA=C;for(const n in C.bones)C.rest[n]=C.bones[n].quaternion.clone();return vmA;}}
  const P=PREP.arms;if(!P)return null;
  const inner=THREE.SkeletonUtils.clone(P.scene);inner.rotation.y=Math.PI;vmRoot.add(inner);
  const bones={};inner.traverse(o=>{if(o.isBone)bones[o.name]=o;if(o.isMesh){o.frustumCulled=false;o.material=o.material.clone();o.material.fog=false;}});
  if(gen){try{ // generated models' own arms fall apart up close: keep the proper first-person arms, dressed in this agent's sleeve colour
    const col=sleeveColor(genK)||new THREE.Color(AG(agentId).color||0x777777);
    const meshes=[];inner.traverse(o=>{if(o.isSkinnedMesh)meshes.push(o);});
    for(const o of meshes){const fore=armOnlyGeometry(o,false,'fore');if(!fore)continue;const hand=armOnlyGeometry(o,false,'hand');
      const sl=new THREE.SkinnedMesh(fore,(()=>{const m=o.material.clone();m.color=col.clone();m.fog=false;if(m.map){m.map=null;}if('roughness'in m){m.roughness=.85;m.metalness=0;}m.needsUpdate=true;return m;})());
      sl.bind(o.skeleton,o.bindMatrix);sl.frustumCulled=false;o.parent.add(sl);if(hand)o.geometry=hand;else o.visible=false;}
  }catch(e){console.warn('sleeve tint',e);}}
  inner.updateMatrixWorld(true);
  const ag=AG(agentId);
  if(noCut)inner.traverse(o=>{if(o.isMesh){(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{if(m.color)m.color.setHex(0x1e2026);if(m.emissive)m.emissive.setHex(0x000000);if(m.map&&m.map.image)m.map=null;m.needsUpdate=true;});}if(false){if('metalness'in o.material){o.material.metalness=.6;o.material.roughness=.35;}}});
  vmA={inner,bones,hR:handRig(bones,'R'),hL:handRig(bones,'L'),rest:{}};
  for(const n in bones)vmA.rest[n]=bones[n].quaternion.clone();
  return vmA;
}
// where the wrist has to go so this rig's palm sits where the tuned (stock) palm would: other agents' hands are shaped differently
function palmFix(H,stock,gq,hd){if(!H||!stock||!H.palmOff||!hd||!hd.fingers)return null;const F=AV().fromArray(hd.fingers).applyQuaternion(gq),T=AV().fromArray(hd.thumb).applyQuaternion(gq);
  const R=basisQ(F,T);return AV().copy(stock).sub(H.palmOff).applyQuaternion(R);}
// elbow hint: put the forearm in line with the back of the hand (a relaxed wrist), mixed with the default elbow-down hint
function wristPole(S,T,F,b,def,wt){const E=AV().copy(T).addScaledVector(F,-b);const p=E.sub(S);const n=AV().copy(T).sub(S).normalize();p.addScaledVector(n,-p.dot(n));
  if(p.lengthSq()<1e-8)return def;return p.normalize().multiplyScalar(wt==null?WP_W:wt).add(AV().copy(def).normalize());}
var VM_SH=[-.24,.06],VM_REACH=.8,WP_W=1.2,VM_STRETCH=1.0,KNIFE_WRIST=40,KNIFE_PW=.4;
function armLen(up,lo,wr,k){if(!lo.userData.rp){lo.userData.rp=lo.position.clone();wr.userData.rp=wr.position.clone();}return (lo.userData.rp.length()+wr.userData.rp.length())*(k||1)*(up.getWorldScale(AV()).x||1);}
function poseVMArms(gun,opt){
  if(!vmA||!gun)return;const B=vmA.bones;
  for(const n in B)B[n].quaternion.copy(vmA.rest[n]);
  const tp=gun.userData.type;const tw=opt&&opt.twist!=null?opt.twist:(tp==='pistol'||tp==='revolver'?-.1:tp==='knife'?0:-.45);vmA.inner.rotation.y=Math.PI+tw;vmA.inner.position.set(.03,VM_SH[0],VM_SH[1]);vmA.inner.updateMatrixWorld(true);
  const hands=gun.userData.hands;const sk=gun.userData.scaleK||1;
  const camQ=vmCam.getWorldQuaternion(AQ());
  const down=AV(0,-1,0).applyQuaternion(camQ),right=AV(1,0,0).applyQuaternion(camQ),back=AV(0,0,1).applyQuaternion(camQ);
  const stock=vmA.stockPalm||{};
  const rHd=hands.right?handAdj(hands.right,VMF.r,VMF.rt):null;let lh=hands.left;const lHd=lh?handAdj(lh,VMF.l,VMF.lt):null;
  const tgt=(hd,H,st)=>{if(opt&&opt.raw||typeof NOFIX!=='undefined'&&NOFIX)st=null;gun.updateMatrixWorld(true);const T=gun.localToWorld(AV().fromArray(hd.pos).multiplyScalar(sk));const f=palmFix(H,st,gun.getWorldQuaternion(AQ()),hd);if(f)T.add(f);return T;};
  if(tp!=='knife'){ // guns: the original arm layout (elbows down and out), only the hands are fitted onto the grips;
    // an agent with shorter arms gets its shoulders nudged forward just enough to reach, instead of a gun floating in front of the hands
    const useL2=lHd&&B.UpperArmL&&!(opt&&opt.leftTarget);
    for(let it=0;it<3;it++){let sh=null;const chk=(hd,H,st,up,lo,wr)=>{if(!hd||!up)return;const T=tgt(hd,H,st),S=up.getWorldPosition(AV()),L=armLen(up,lo,wr,1.15)*.985,d=T.distanceTo(S);if(d>L){const v=AV().copy(S).sub(T).normalize().multiplyScalar(d-L);sh=sh?sh.add(v):v;}};
      chk(rHd,vmA.hR,stock.R,B.UpperArmR,B.LowerArmR,B.WristR);if(useL2)chk(lHd,vmA.hL,stock.L,B.UpperArmL,B.LowerArmL,B.WristL);
      if(!sh)break;const P=vmA.inner.parent,p0=P.worldToLocal(vmA.inner.getWorldPosition(AV())),p1=P.worldToLocal(vmA.inner.getWorldPosition(AV()).sub(sh));vmA.inner.position.add(p1.sub(p0));vmA.inner.updateMatrixWorld(true);}
    if(rHd&&B.UpperArmR){const T=tgt(rHd,vmA.hR,stock.R);ik2(B.UpperArmR,B.LowerArmR,B.WristR,T,AV().copy(down).addScaledVector(right,.8).addScaledVector(back,.2),1.15);poseHand(vmA.hR,gun,rHd);gloveAttach(B.WristR,gun,.11,vmCam.getWorldPosition(AV()));}
    if(opt&&opt.leftTarget){const T=opt.leftTarget;ik2(B.UpperArmL,B.LowerArmL,B.WristL,T,AV().copy(down).addScaledVector(right,-.8),1.08);if(opt.leftGun)poseHand(vmA.hL,opt.leftGun,opt.leftHand);else if(opt.dual)poseHand(vmA.hL,vmCam,handAdj(FIST_L,VMF.l));else if(opt.leftHold)poseHand(vmA.hL,vmCam,handAdj(MAG_L,VMF.l));else relaxHand(vmA.hL);}
    else if(lHd&&B.UpperArmL){const T=tgt(lHd,vmA.hL,stock.L);ik2(B.UpperArmL,B.LowerArmL,B.WristL,T,AV().copy(down).addScaledVector(right,-.9).addScaledVector(back,.1),1.15);poseHand(vmA.hL,gun,lHd);}
    else if(B.UpperArmL){const T=AV(-.25,-.55,-.15).applyQuaternion(camQ).add(vmCam.getWorldPosition(AV()));ik2(B.UpperArmL,B.LowerArmL,B.WristL,T,AV().copy(down).addScaledVector(right,-1),1);relaxHand(vmA.hL);}
    return;}
  // the gun never floats: if a hand on it can't reach, the shoulders come forward (off screen) until it can, like a shooter's viewmodel
  const useL=lh&&B.UpperArmL&&!(opt&&opt.leftTarget);
  for(let it=0;it<3;it++){let sh=null;
    const chk=(hd,H,st,up,lo,wr,k)=>{if(!hd||!up)return;const T=tgt(hd,H,st),S=up.getWorldPosition(AV()),L=armLen(up,lo,wr,k)*VM_REACH,d=T.distanceTo(S);if(d>L){const v=AV().copy(S).sub(T).normalize().multiplyScalar(d-L);sh=sh?sh.add(v):v;}};
    chk(rHd,vmA.hR,stock.R,B.UpperArmR,B.LowerArmR,B.WristR,VM_STRETCH);if(useL)chk(lHd,vmA.hL,stock.L,B.UpperArmL,B.LowerArmL,B.WristL,VM_STRETCH);
    if(!sh)break;const P=vmA.inner.parent,p0=P.worldToLocal(vmA.inner.getWorldPosition(AV())),p1=P.worldToLocal(vmA.inner.getWorldPosition(AV()).sub(sh));
    vmA.inner.position.add(p1.sub(p0));vmA.inner.updateMatrixWorld(true);}
  let gq=gun.getWorldQuaternion(AQ());
  if(rHd&&B.UpperArmR){let T=tgt(rHd,vmA.hR,stock.R);const S=B.UpperArmR.getWorldPosition(AV());let F=AV().fromArray(rHd.fingers).applyQuaternion(gq);
    const b=B.WristR.position.length()*(B.LowerArmR.getWorldScale(AV()).x||1)*1.1;const pole=AV().copy(down).addScaledVector(right,.8).addScaledVector(back,.2);
    ik2(B.UpperArmR,B.LowerArmR,B.WristR,T,wristPole(S,T,F,b,pole,tp==='knife'?KNIFE_PW:WP_W),VM_STRETCH);
    // a real wrist only bends so far: a knife that would need more turns in the hand instead (it pivots on the grip)
    if(tp==='knife'&&!(opt&&opt.noClamp)){const E=B.LowerArmR.getWorldPosition(AV()),Wp=B.WristR.getWorldPosition(AV());const fa=Wp.clone().sub(E).normalize();const ang=F.angleTo(fa),LIM=KNIFE_WRIST*Math.PI/180;
      if(ang>LIM){const ax=AV().crossVectors(F,fa);if(ax.lengthSq()>1e-8){ax.normalize();const qw=AQ().setFromAxisAngle(ax,ang-LIM);
        const Qp=gun.parent.getWorldQuaternion(AQ()),Qi=Qp.clone().invert();const ql=Qi.clone().multiply(qw).multiply(Qp);const Tl=gun.parent.worldToLocal(Wp.clone());
        [gun].concat(((opt&&(opt.clampFollow||opt.follow))||[]).filter(o=>o&&o!==gun&&o.parent===gun.parent)).forEach(o=>{o.position.sub(Tl).applyQuaternion(ql).add(Tl);o.quaternion.premultiply(ql);});
        gun.updateMatrixWorld(true);gq=gun.getWorldQuaternion(AQ());F=AV().fromArray(rHd.fingers).applyQuaternion(gq);T=tgt(rHd,vmA.hR,stock.R);
        ik2(B.UpperArmR,B.LowerArmR,B.WristR,T,wristPole(S,T,F,b,pole,KNIFE_PW),VM_STRETCH);}}}
    poseHand(vmA.hR,gun,rHd);gloveAttach(B.WristR,gun,.11,vmCam.getWorldPosition(AV()));}
  if(opt&&opt.leftTarget){const T=opt.leftTarget;ik2(B.UpperArmL,B.LowerArmL,B.WristL,T,AV().copy(down).addScaledVector(right,-.8),1.0);if(opt.leftGun)poseHand(vmA.hL,opt.leftGun,opt.leftHand);else if(gun.userData.type==='knife'||opt.dual)poseHand(vmA.hL,vmCam,handAdj(FIST_L,VMF.l));else if(opt.leftHold)poseHand(vmA.hL,vmCam,handAdj(MAG_L,VMF.l));else relaxHand(vmA.hL);}
  else if(useL){const T=tgt(lHd,vmA.hL,stock.L);const S=B.UpperArmL.getWorldPosition(AV());const F=AV().fromArray(lHd.fingers).applyQuaternion(gq);
    const b=B.WristL.position.length()*(B.LowerArmL.getWorldScale(AV()).x||1)*1.1;
    ik2(B.UpperArmL,B.LowerArmL,B.WristL,T,wristPole(S,T,F,b,AV().copy(down).addScaledVector(right,-.9).addScaledVector(back,.1)),VM_STRETCH);poseHand(vmA.hL,gun,lHd);}
  else if(B.UpperArmL){ // free left arm drops out of view
    const T=AV(-.25,-.55,-.15).applyQuaternion(camQ).add(vmCam.getWorldPosition(AV()));ik2(B.UpperArmL,B.LowerArmL,B.WristL,T,AV().copy(down).addScaledVector(right,-1),1);relaxHand(vmA.hL);}
}
// first-person gun placement (camera space, grip origin) per weapon type: [x,y,z, yaw, pitch, roll]
const VMHOLD={rifle:[.13,-.18,-.38,.04,.02,0],smg:[.11,-.15,-.33,.04,.02,0],shotgun:[.12,-.16,-.33,.04,.02,0],sniper:[.12,-.16,-.33,.03,.02,0],marksman:[.115,-.155,-.34,.04,.02,0],lmg:[.12,-.17,-.33,.04,.02,0],
  pistol:[.13,-.115,-.45,.32,.07,-.18],revolver:[.13,-.115,-.45,.32,.07,-.18],knife:[.15,-.18,-.32,.35,.35,-.3]};
function vmPlace(g,type,ads,o){
  o=o||{};const h=VMHOLD[type]||VMHOLD.rifle;
  let x=h[0],y=h[1],z=h[2],ry=h[3],rx=h[4],rz=h[5];
  if(ads>0&&g.userData.sightV){const sv=g.userData.adsV||g.userData.sightV;const ad=type==='pistol'||type==='revolver'?.30:.24;
    x=lerp(x,-sv.x,ads);y=lerp(y,-sv.y-.028,ads);z=lerp(z,-ad-.06-sv.z,ads);ry=lerp(ry,0,ads);rx=lerp(rx,0,ads);rz=lerp(rz,0,ads);}
  g.position.set(x+(o.dx||0),y+(o.dy||0),z+(o.dz||0));g.rotation.set(rx+(o.rx||0),ry+(o.ry||0),rz+(o.rz||0),'YXZ');
}

const FOECOL={red:0xff3355,yellow:0xffe14a,purple:0xc26bff};
function setFoeLook(model,isFoe){
  const c=model.userData.c;if(!c)return;const k=(typeof acc!=='undefined'&&acc&&acc.settings&&acc.settings.foeCol)||'red';const key=(isFoe?k:'mate');if(c.foeKey===key)return;c.foeKey=key;
  const col=isFoe&&FOECOL[k]!=null?FOECOL[k]:null;
  c.baseEm=col!=null?new THREE.Color(col).multiplyScalar(.13).getHex():0;c.mats.forEach(m=>m.emissive.setHex(c.baseEm));
  if(c.teamBand){const bc=col!=null?col:TEAMHEX[c.team]||0xffffff;c.teamBand.material.color.setHex(bc);c.teamBand.material.emissive.setHex(bc);}
}
