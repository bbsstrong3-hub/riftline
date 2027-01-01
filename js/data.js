'use strict';
/* ================= RIFTLINE DATA ================= */
const SITE_URL='https://bbsstrong3-hub.github.io/riftline/';   // the open server's own address: inside Claude, 「플레이」 leads there
const ROUND_TIME=100, BUY_TIME=15, CORE_TIME=45, PLANT_TIME=3.5, DEFUSE_TIME=7, CR_MAX=9000, ULT_COST=6;

const MODES={
  std:  {id:'std',  name:'일반',       desc:'5대5 · 13승 · 12라운드 후 공수 교대', win:13, half:12, bots:true},
  swift:{id:'swift',name:'신속',       desc:'5대5 · 5승 · 4라운드 후 공수 교대',   win:5,  half:4,  bots:true},
  rank: {id:'rank', name:'경쟁전',     desc:'랭크 점수(RR)가 걸린 일반 규칙 경기',  win:13, half:12, bots:true, ranked:true},
  tdm:  {id:'tdm',  name:'팀 데스매치', desc:'5대5 · 부활 · 먼저 40킬 또는 7분',     tdm:true, kills:40, time:420},
  range:{id:'range',name:'훈련장',     desc:'과녁, 움직이는 더미, 봇 결투 연습',    range:true}
};

const DIFF={
  easy:  {name:'쉬움',  react:[.95,1.35],turn:2.5, noise:.125,settle:1.05,hs:.05,lag:.26,counter:.3, think:.48},
  normal:{name:'보통',  react:[.62,.98], turn:3.7, noise:.092,settle:1.45,hs:.12,lag:.2, counter:.5, think:.36},
  hard:  {name:'어려움',react:[.42,.66], turn:5.4, noise:.066,settle:2.1, hs:.21,lag:.13,counter:.75,think:.27},
  pro:   {name:'프로',  react:[.3,.48],  turn:7,   noise:.048,settle:2.7, hs:.31,lag:.09,counter:.95,think:.22}
};

/* ---------- weapons ---------- */
const WEAPONS=[
  {id:'pike',name:'PIKE',kr:'권총',slot:'s',price:0,type:'pistol',accent:0x62d3db,mag:12,res:36,rate:6.2,body:28,head:84,leg:24,reload:1.5,base:.004,move:.03,bloomAdd:.012,maxBloom:.04,recover:.12,kick:.018,auto:false,spd:1.06,alt:{pellets:3,cone:.06,body:22,head:62,leg:18,rate:2.2,kick:.032}},
  {id:'dart',name:'DART',kr:'연사 권총',slot:'s',price:300,type:'pistol',accent:0x7ee0a1,mag:13,res:39,rate:9,body:24,head:72,leg:20,reload:1.6,base:.006,move:.04,bloomAdd:.018,maxBloom:.06,recover:.1,kick:.013,auto:true,spd:1.05},
  {id:'hammer',name:'HAMMER',kr:'대구경 권총',slot:'s',price:800,type:'revolver',accent:0xff8a3d,mag:6,res:24,rate:2.2,body:55,head:159,leg:46,reload:2,base:.003,move:.05,bloomAdd:.03,maxBloom:.05,recover:.1,kick:.05,auto:false,spd:1.03},
  {id:'sting',name:'STING',kr:'기관권총',slot:'s',price:500,type:'pistol',accent:0xffe066,mag:15,res:45,rate:14,body:20,head:60,leg:17,reload:1.8,base:.012,move:.03,bloomAdd:.02,maxBloom:.09,recover:.1,kick:.011,auto:true,spd:1.05},
  {id:'wasp',name:'WASP',kr:'기관단총',slot:'p',price:950,type:'smg',accent:0xc9a2ff,mag:30,res:90,rate:13,body:26,head:67,leg:22,reload:2.2,base:.006,move:.02,bloomAdd:.006,maxBloom:.045,recover:.12,kick:.006,auto:true,spd:1.02,ads:1.15},
  {id:'breaker',name:'BREAKER',kr:'산탄총',slot:'p',price:1850,type:'shotgun',accent:0xff4f7b,mag:7,res:21,rate:1.3,body:12,head:30,leg:10,pellets:12,cone:.065,reload:2.8,base:0,move:0,bloomAdd:0,maxBloom:0,recover:1,kick:.05,auto:false,spd:0.97},
  {id:'rake',name:'RAKE',kr:'자동 산탄총',slot:'p',price:2600,type:'shotgun',accent:0xff8a4a,mag:8,res:24,rate:3.2,body:11,head:28,leg:9,pellets:9,cone:.075,reload:3.0,base:0,move:0,bloomAdd:0,maxBloom:0,recover:1,kick:.035,auto:true,spd:0.96},
  {id:'saber',name:'SABER',kr:'경소총',slot:'p',price:2050,type:'rifle',accent:0x7ee0a1,mag:24,res:72,rate:10,body:35,head:116,leg:30,reload:2.2,base:.003,move:.06,bloomAdd:.007,maxBloom:.05,recover:.09,kick:.01,auto:true,spd:0.96,ads:1.25},
  {id:'sparrow',name:'SPARROW',kr:'지정사수',slot:'p',price:2200,type:'marksman',accent:0xffd770,mag:8,res:24,rate:1.6,body:75,head:160,leg:60,reload:2.4,base:.03,move:.09,bloomAdd:0,maxBloom:0,recover:1,kick:.035,auto:false,spd:0.92,scope:true,zfov:42},
  {id:'kestrel',name:'KESTREL',kr:'경저격총',slot:'p',price:1100,type:'sniper',accent:0xb8e08a,mag:5,res:15,rate:1.0,body:101,head:202,leg:85,reload:2.5,base:.035,move:.09,bloomAdd:0,maxBloom:0,recover:1,kick:.04,auto:false,spd:0.95,scope:true,zfov:40},
  {id:'lance',name:'LANCE',kr:'돌격소총',slot:'p',price:2900,type:'rifle',accent:0xffb547,mag:25,res:75,rate:9.5,body:39,head:156,leg:33,reload:2.4,base:.002,move:.07,bloomAdd:.007,maxBloom:.05,recover:.09,kick:.011,auto:true,spd:0.94,ads:1.25},
  {id:'wraith',name:'WRAITH',kr:'소음 돌격소총',slot:'p',price:2900,type:'rifle',accent:0x9fd0ff,mag:30,res:90,rate:11,body:39,head:140,leg:33,fall:1,sup:1,reload:2.5,base:.0016,move:.065,bloomAdd:.0055,maxBloom:.04,recover:.1,kick:.0085,auto:true,spd:0.94,ads:1.25},
  {id:'viper',name:'VIPER',kr:'기관총',slot:'p',price:3200,type:'lmg',accent:0x9fb3c2,mag:100,res:200,rate:12,ramp:[15.6,1.2],body:34,head:95,leg:28,reload:4,base:.005,move:.08,bloomAdd:.004,maxBloom:.06,recover:.06,kick:.008,auto:true,spd:0.84,ads:1.2},
  {id:'longbow',name:'LONGBOW',kr:'저격소총',slot:'p',price:4700,type:'sniper',accent:0x62d3db,mag:6,res:18,rate:.95,body:160,head:255,leg:135,reload:2.7,base:.035,move:.09,bloomAdd:0,maxBloom:0,recover:1,kick:.05,auto:false,spd:0.9,scope:true,zfov:26},
  {id:'coil',name:'COIL',kr:'반자동 저격총',slot:'p',price:3400,type:'sniper',accent:0x7af0ff,mag:8,res:24,rate:2.4,body:82,head:165,leg:66,reload:2.6,base:.03,move:.08,bloomAdd:.012,maxBloom:.05,recover:.25,kick:.035,auto:false,spd:0.93,scope:true,zfov:36},
  {id:'knife',name:'TALON',kr:'근접 무기',slot:'k',price:0,type:'knife',accent:0xd8dde2,melee:true,rate:1.7,body:50,head:50,leg:50,heavy:75,back:150,reload:0,base:0,move:0,bloomAdd:0,maxBloom:0,recover:1,kick:0,auto:true,spd:1.12},
  {id:'twin',name:'TWIN RAIL',kr:'미래형 쌍레일건',slot:'s',price:0,special:true,dual:true,heat:true,type:'pistol',accent:0x5ad8ff,mag:999,res:0,rate:12,body:21,head:52,leg:17,reload:0,base:.006,move:.02,bloomAdd:.005,maxBloom:.035,recover:.2,kick:.008,auto:true,spd:1.08},
  {id:'pumpkin',name:'PUMPKIN',kr:'호박 유도탄',slot:'s',price:0,special:true,temp:true,proj:true,type:'rifle',accent:0xff7a1a,mag:5,res:0,rate:1.7,body:0,head:0,leg:0,reload:0,base:0,move:0,bloomAdd:0,maxBloom:0,recover:1,kick:.05,auto:false,spd:1.0},
  {id:'kunaix',name:'BLACK DRAGON KUNAI',kr:'흑룡 쿠나이',slot:'s',price:0,special:true,temp:true,melee:true,type:'knife',accent:0xcfe6ff,mag:5,res:0,rate:3,body:80,head:160,leg:60,reload:0,base:0,move:0,bloomAdd:0,maxBloom:0,recover:1,kick:.05,auto:false,spd:1.15},
  {id:'slinger',name:'SHADOW SLINGER',kr:'그림자 쌍기관단총',slot:'s',price:0,special:true,temp:true,dual:true,type:'pistol',accent:0x9a5cff,mag:60,res:9999,rate:13,body:36,head:92,leg:30,reload:.7,base:.004,move:.015,bloomAdd:.004,maxBloom:.03,recover:.22,kick:.007,auto:true,spd:1.1},
];
const W=id=>WEAPONS.find(w=>w.id===id)||WEAPONS[0];
const WIDX=id=>Math.max(0,WEAPONS.findIndex(w=>w.id===id));
const ARMORS=[{id:'light',name:'경량 방어구',price:400,v:25},{id:'heavy',name:'중량 방어구',price:1000,v:50}];
const SHOP_COLS=[['보조무기',['pike','dart','sting','hammer']],['기관단총 · 산탄총',['wasp','breaker','rake']],['소총',['saber','wraith','lance']],['지정사수 · 저격',['sparrow','kestrel','longbow','coil']],['기관총 · 방어구',['viper','light','heavy']]];

/* ---------- skins ---------- */
const SKINS=[
  {id:'default',name:'기본',price:0,desc:'출고 상태 그대로.',feat:[]},
  {id:'sand',name:'사막 폭풍',price:400,body:0xc9a46c,dark:0x6b5232,mid:0xa88452,accent:0xf3e1b8,blade:0xb98b4e,tracer:0xe8c890,flash:0xffd7a0,snd:[.85,1.1],
    desc:'고대 신전의 사암으로 깎은 총. 금빛 상형문자가 새겨져 있고 모래가 흩날려요. 처치하면 적이 모래로 무너져 내려요.',feat:['사암 몸체 · 빛나는 상형문자','흩날리는 모래','모래로 무너지는 처치 연출','마무리: 신전을 삼키는 모래 폭풍']},
  {id:'obsidian',name:'흑요석',price:800,body:0x1b1b22,dark:0x0b0b0f,mid:0x2a2a35,accent:0x9b6bff,glow:true,blade:0x15121f,tracer:0xa77bff,flash:0xb48cff,snd:[.9,1],
    desc:'보랏빛 균열이 숨 쉬는 흑요석 총. 처치하면 땅에서 가시가 솟아 꿰뚫고, 전부 깨져 나가요.',feat:['흑요석 균열이 빛나는 몸체','결정 총구 불꽃 · 결정 궤적','꿰뚫고 산산조각 나는 처치 연출','마무리: 거대한 흑요석 첨탑']},
  {id:'blossom',name:'벚꽃',price:1000,body:0xf2d4dc,dark:0xa86b7f,mid:0xe7b9c6,accent:0xff6f9f,blade:0xffc2d6,tracer:0xff9cc0,flash:0xffb3d0,snd:[1.1,.9],
    desc:'진짜 벚꽃 가지가 감긴 총. 꽃잎이 표면을 타고 흐르고 공중에 흩날려요. 처치하면 적이 꽃잎이 돼요.',feat:['벚꽃 가지 장식 · 흐르는 꽃잎','꽃잎 총구 불꽃 · 리본 궤적','꽃잎으로 흩어지는 처치 연출','마무리: 그 자리에 벚나무가 자라나요']},
  {id:'frostbite',name:'혹한',price:1300,body:0xdfeef7,dark:0x4c6c86,mid:0xa9c7dc,accent:0x6fd6ff,glow:true,blade:0xbfefff,bladeGlass:true,tracer:0x9fe8ff,flash:0xbff0ff,snd:[1.3,.85],ping:1600,
    desc:'투명한 얼음이 자라난 총. 차가운 안개가 흘러내려요. 처치하면 적이 얼음에 갇혔다가 산산조각 나요.',feat:['자라나는 얼음 껍질 · 결정','얼음 가루 궤적','얼렸다 깨부수는 처치 연출','마무리: 얼음 궁전 폭발']},
  {id:'pulse',name:'네온 펄스',price:1700,body:0x121a28,dark:0x0a0e17,mid:0x1b2638,accent:0x00f0ff,glow:true,anim:true,blade:0x00f0ff,bladeGlow:true,tracer:0x00f0ff,flash:0x7ff7ff,snd:[1.4,.8],zap:true,
    desc:'회로를 따라 네온이 달리는 총. 처치하면 적이 글리치로 깨져요.',feat:['달리는 네온 회로 · 홀로그램 고리','디지털 대시 궤적','글리치 처치 연출','마무리: 박자 맞춰 터지는 네온 댄스 플로어']},
  {id:'magma',name:'용암',price:2100,body:0x2a1612,dark:0x140a08,mid:0x3a1d14,accent:0xff5a1f,glow:true,anim:true,blade:0xff5a1f,bladeGlow:true,tracer:0xff7a2a,flash:0xff8a3d,snd:[.65,1.3],
    desc:'용암이 총 위로 넘쳐흘러요. 쏠수록 달아오르고 뚝뚝 떨어져요. 처치하면 땅이 갈라지고 적이 용암 속으로 가라앉아요.',feat:['넘쳐흐르는 용암 · 떨어지는 용암 방울','연사하면 달아오르는 몸체','땅이 갈라지는 처치 연출','마무리: 화산 분출']},
  {id:'void',name:'공허',price:2400,body:0x0b0b14,dark:0x050508,mid:0x15152a,accent:0x8a5cff,glow:true,anim:true,blade:0x1a0f33,bladeGlow:true,tracer:0x6a3cff,flash:0x8a5cff,snd:[.55,1.4],
    desc:'특이점이 박힌 칠흑의 총. 주변의 빛을 빨아들여요. 처치하면 블랙홀이 열려 적을 길게 늘여 삼켜요.',feat:['박동하는 특이점 · 공허의 흐름','빛을 삼키는 검은 궤적','블랙홀로 빨아들이는 처치 연출','마무리: 초거대 블랙홀과 내파']},
  {id:'voidfire',name:'공허불 1.0',price:3600,only:'lance',full:true,body:0x14081f,dark:0x06020c,mid:0x2a1046,accent:0xb36bff,glow:true,anim:true,blade:0xb36bff,bladeGlow:true,tracer:0xb36bff,flash:0xd9a8ff,snd:[.6,1.35],ping:1047,
    desc:'LANCE 전용 스킨. 보랏빛 공허의 불꽃이 몸체를 타고 흐르는 가시 돋친 소총으로 바뀌어요. 총구 앞엔 공허의 창날이 달려 있어요. 처치하면 적이 한 점으로 빨려 들어가요.',feat:['LANCE 전용 공허불 소총 모델','빛나는 보라 불꽃','보라 불꽃 궤적·총구 화염','빨려드는 처치 효과','공허불 킬 배너·킬 사운드','마지막 처치 마무리 연출','처음부터 Lv.4 전부 열림']},
  {id:'demon',name:'데몬 단검',price:2900,only:'knife',full:true,body:0x14080a,dark:0x060203,mid:0x2a0a10,accent:0xff2340,glow:true,anim:true,blade:0xff2340,bladeGlow:true,tracer:0xff2a4a,flash:0xff5a6a,snd:[.7,1.3],ping:740,
    desc:'GALE 세트 칼 스킨. 칼끝 고리에 손가락을 걸어 돌리는 악마의 쿠나이. 붉은 룬이 맥박 치고, 칼날에서 검붉은 연기가 피어오르며, 휘두르면 핏빛 궤적이 남아요. GALE을 가지면 자동으로 받아요.',feat:['데몬 쿠나이 모델','고리 돌리기 꺼내기·살펴보기','맥박 치는 붉은 룬','칼날 연기·핏빛 휘두르기 궤적','영혼을 뽑아내는 처치 효과','GALE 보유 시 자동 지급']},
  {id:'sf',name:'SF 프로토콜',price:0,bundle:true,full:true,body:0x0c1420,dark:0x05080e,mid:0x16263a,accent:0x4ae0ff,glow:true,anim:true,blade:0x4ae0ff,bladeGlow:true,tracer:0x4ae0ff,flash:0xa8f4ff,snd:[1.3,.85],zap:true,ping:1568,
    desc:'SF 세트 스킨. SABER는 비전 연사총, BREAKER는 하늘빛 레일건, HAMMER는 아크투루스 페이저로 바뀌어요. BREAKER를 살펴보면 치지직 무전이 들려요.',feat:['SF 무기 3종 모델','레이저 궤적·총구 화염','무전 치지직 살펴보기 (BREAKER)','SF 킬 배너·킬 사운드','처치 효과·마무리 연출']},
  {id:'celestial',name:'천공',price:0,bundle:true,full:true,body:0x0e0c18,dark:0x05040a,mid:0x1e1a34,accent:0xe8c46a,glow:true,anim:true,blade:0xbfd4ff,bladeGlow:true,tracer:0xe8d6a0,flash:0xfff2c8,snd:[1.15,.9],ping:1319,
    desc:'천공 세트 스킨. LANCE는 특이점 반달, WASP는 하늘빛 천공 소총, HAMMER는 천공의 리볼버로 바뀌어요. 별자리 무늬를 따라 금빛 별빛이 흘러요.',feat:['천공 무기 3종 모델','별빛 궤적·총구 화염','별자리 킬 배너·킬 사운드','별이 쏟아지는 처치 효과','마무리 연출']},
  {id:'hunter',name:'정찰자',price:0,bundle:true,full:true,body:0x1a1c1e,dark:0x0a0b0c,mid:0x2c3034,accent:0xff8a2a,glow:true,anim:true,blade:0xff8a2a,bladeGlow:true,tracer:0xffa040,flash:0xffd080,snd:[.75,1.25],ping:523,
    desc:'정찰자 세트 스킨. VIPER는 중화기 포대 UNIT-01, HAMMER는 소음기·도트 조준경·전술 라이트를 단 권총, WRAITH는 정찰자 소음 돌격소총, 칼은 진짜로 접히고 펴지는 발리송으로 바뀌어요. 발리송은 살펴보기를 누를 때마다 다른 트릭을 해요.',feat:['VIPER·HAMMER·WRAITH·발리송 모델 4종','발리송 트릭 3종 · 꺼내기 2종 · 전용 베기','주황 예광탄·총구 화염','정찰자 킬 배너·킬 사운드','처치 효과·마무리 연출','처음부터 Lv.4']},
  {id:'gilded',name:'황금 의식',price:2800,body:0xd4a537,dark:0x6e5112,mid:0xb88d24,accent:0xfff1b0,glow:true,blade:0xffd770,tracer:0xffe08a,flash:0xfff1b0,snd:[1,1],
    desc:'소용돌이 무늬를 새긴 순금 총과 붉은 보석. 처치하면 적이 황금으로 굳었다가 금화로 터져요.',feat:['순금 세공 몸체 · 붉은 보석','금빛 궤적 · 금화 불꽃','황금으로 굳는 처치 연출','마무리: 황금 왕관과 금화 분수']},
  {id:'dragon',name:'청룡',price:3400,body:0x0f3d34,dark:0x082520,mid:0x1d6b58,accent:0x6effc8,glow:true,anim:true,blade:0x6effc8,bladeGlow:true,tracer:0x6effc8,flash:0x9fffe0,snd:[.8,1.2],
    desc:'금테 비늘과 뿔이 돋은 총. 연사하면 비취빛 용의 불꽃이 피어나요. 처치하면 작은 용이 감고 올라가요.',feat:['금테 용 비늘 · 뿔 · 등지느러미','비취 불꽃 · 용 기운 궤적','영혼 용이 감아 오르는 처치 연출','마무리: 거대한 청룡 승천']},
  {id:'storm',name:'뇌전 폭풍',price:1500,body:0x1c2333,dark:0x0c1019,mid:0x2a3550,accent:0xffe14a,glow:true,anim:true,blade:0xfff2a0,bladeGlow:true,tracer:0xfff27a,flash:0xfff6b0,snd:[1.25,.85],zap:true,
    desc:'총열을 타고 번개가 튀는 총. 처치하면 하늘에서 벼락이 내리꽂혀요.',feat:['튀어 다니는 번개','번개 궤적','벼락 처치 연출','마무리: 먹구름과 연속 낙뢰']},
  {id:'toxic',name:'맹독',price:1200,body:0x1b2a14,dark:0x0c140a,mid:0x2c4220,accent:0x8dff3c,glow:true,anim:true,blade:0x8dff3c,bladeGlow:true,tracer:0x9dff5a,flash:0xc8ff8a,snd:[.95,1.1],
    desc:'독액이 부글거리며 흘러내리는 총. 처치하면 적이 녹아 독 웅덩이가 돼요.',feat:['흘러내리는 독액 · 터지는 기포','독액 궤적','녹아내리는 처치 연출','마무리: 독 간헐천과 해골']},
  {id:'galaxy',name:'은하수',price:2600,body:0x0d0f2a,dark:0x05061a,mid:0x1a1e4a,accent:0xb8c8ff,glow:true,anim:true,blade:0x9fb4ff,bladeGlow:true,tracer:0xc8d4ff,flash:0xdde4ff,snd:[1.15,.95],ping:2100,
    desc:'총 안에 깊은 우주가 담겨 있어요. 성운이 흐르고 별이 반짝여요. 처치하면 적이 별이 돼요.',feat:['움직이는 성운 · 반짝이는 별','별가루 궤적','별이 되는 처치 연출','마무리: 소용돌이 은하와 초신성']},
  {id:'crimson',name:'진홍 망령',price:3000,body:0x1a0a0c,dark:0x0a0405,mid:0x3a1015,accent:0xff2a3d,glow:true,anim:true,blade:0xff2a3d,bladeGlow:true,tracer:0xff3a4a,flash:0xff6a6a,snd:[.7,1.35],
    desc:'심장처럼 고동치는 핏줄이 흐르는 총. 처치하면 망령이 적의 몸에서 빠져나와요.',feat:['고동치는 핏줄 · 떨어지는 피','핏빛 안개 궤적','망령이 깨어나는 처치 연출','마무리: 붉은 달과 망령 떼']},
  {id:'aurora',name:'오로라',price:2200,body:0x0e2230,dark:0x07131c,mid:0x153648,accent:0x6fffd2,glow:true,anim:true,blade:0x9fffe6,bladeGlow:true,tracer:0x8affd8,flash:0xc8fff0,snd:[1.2,.9],
    desc:'밤하늘의 오로라가 총을 감싸고 흘러요. 처치하면 적이 빛의 커튼 속으로 떠올라요.',feat:['일렁이는 오로라 · 빛 리본','오로라 리본 궤적','빛 속으로 떠오르는 처치 연출','마무리: 하늘을 덮는 오로라']},
  {id:'ocean',name:'심해',price:1800,body:0x0a2238,dark:0x04111e,mid:0x12385a,accent:0x3fd0ff,glow:true,anim:true,blade:0x7fe4ff,bladeGlow:true,tracer:0x5fdcff,flash:0xa8ecff,snd:[.85,1.15],
    desc:'깊은 바다가 총 안에서 출렁여요. 거품이 올라오고 물방울이 떨어져요. 처치하면 적이 물방울에 갇혔다 터져요.',feat:['출렁이는 바다 표면 · 거품','물줄기 궤적','물방울에 가두는 처치 연출','마무리: 용오름과 뛰어오르는 고래']},
  {id:'admin',name:'관리자',price:0,admin:true,body:0x14110a,dark:0x060503,mid:0x2a2210,accent:0xffd34a,glow:true,anim:true,blade:0xffe27a,bladeGlow:true,tracer:0xffe27a,flash:0xfff0b0,snd:[.8,1.25],ping:1760,
    desc:'관리자만 가질 수 있는 흑금 코드 총. 룬 문자가 떠올라요. 처치하면 적이 코드로 지워지고 왕관이 떠올라요.',feat:['흐르는 황금 코드 · 떠오르는 룬','황금 데이터 궤적','코드로 지우는 처치 연출','마무리: 왕관 · 금화 · 코드 폭포']},
  {id:'champions',name:'챔피언스',price:0,admin:true,bundle:true,body:0x16120a,dark:0x070604,mid:0x2c2414,accent:0xe8b84a,glow:true,anim:true,blade:0xffd36a,bladeGlow:true,tracer:0xffd36a,flash:0xffe8a0,snd:[.82,1.25],ping:1568,
    desc:'대회 우승자에게만 주는 챔피언 번들. LANCE는 전용 챔피언 소총, 칼은 전용 카람빗으로 바뀌어요.',feat:['전용 소총·카람빗 모델','황금 균열 무늬','트로피 처치 효과','빨강→황금 킬 배너','챔피언 테마곡','챔피언 스프레이']},
  {id:'halloween',name:'2026 할로윈',price:0,bundle:true,limited:'hw26',body:0x2a1608,dark:0x0c0604,mid:0x4a2208,accent:0xff7a1a,glow:true,anim:true,blade:0xff8a2a,bladeGlow:true,tracer:0xff8a2a,flash:0xffb060,snd:[.76,1.3],ping:880,
    desc:'할로윈 한정 번들 스킨. 기본 권총·HAMMER·LANCE·LONGBOW·칼은 전용 할로윈 모델로, 나머지 무기는 호박빛 거미줄 무늬로 바뀌어요.',feat:['전용 할로윈 무기 5종','거미줄·촛불 무늬','호박 폭발 처치 효과','잭오랜턴 킬 배너','"Trick or treat" 살펴보기','할로윈 스프레이']},
  {id:'jacko',name:'잭오 그림자',price:0,bundle:true,jackOnly:true,body:0x1c1426,dark:0x08050e,mid:0x2e1a44,accent:0x9a5cff,glow:true,anim:true,blade:0xb08aff,bladeGlow:true,tracer:0xb08aff,flash:0xd0a8ff,snd:[.8,1.25],
    desc:'JACK-O를 가진 사람만 쓰는 무기 스킨. HAMMER는 섀도우 슬링어 리볼버, BREAKER는 호박 유도탄 런처 모델로 바뀌고, 나머지 무기는 그림자 보라빛으로 물들어요.',feat:['섀도우 슬링어 HAMMER','호박 런처 BREAKER','그림자 보라 무늬','JACK-O 보유 시 자동 지급']},
  {id:'holiday',name:'2026 홀리데이',price:0,bundle:true,limited:'xm26',body:0xb01a24,dark:0x3a0a0e,mid:0x7a1218,accent:0xffd36a,glow:true,anim:true,blade:0xff4050,bladeGlow:true,tracer:0xfff0d0,flash:0xffe8b0,snd:[1.15,.9],ping:1319,
    desc:'홀리데이 한정 번들 스킨. LANCE는 선물상자 소총, LONGBOW는 북극성 저격총, 칼은 캔디케인 칼로 바뀌고, 나머지 무기는 사탕 줄무늬와 반짝이는 전구로 꾸며져요.',feat:['전용 홀리데이 무기 3종','사탕 줄무늬·전구 무늬','선물상자 폭발 처치 효과','선물상자 킬 배너','살펴보기 종소리','홀리데이 플레이어 카드']},
  {id:'chiikawa',name:'먼작귀',price:0,bundle:true,body:0xf7eef4,dark:0xc9b6c4,mid:0xe9d6e4,accent:0xff9cc8,glow:true,anim:true,blade:0xffb6d6,bladeGlow:true,tracer:0xffb6d6,flash:0xffd6ea,snd:[1.25,.85],ping:1760,
    desc:'먼작귀 총기 번들. LANCE는 우사기 돌격소총, 기본 권총은 치이카와 권총, 칼은 하치와레 글러브(손 대신 글러브를 껴요)로 바뀌고, 나머지 무기는 파스텔 구름 무늬가 돼요.',feat:['우사기 돌격소총','치이카와 권총','하치와레 글러브','캐릭터 킬 배너','번들 전용 살펴보기 음악','마지막 킬 단체 등장']}
];
const SKIN=id=>SKINS.find(s=>s.id===id)||SKINS[0];
// skin upgrade levels: each level unlocks more effects
const SKIN_LV=[null,
  {n:1,name:'Lv.1 모델',desc:'스킨 전용 표면 · 장식'},
  {n:2,name:'Lv.2 효과',desc:'살아 움직이는 표면 · 총구 불꽃 · 궤적 · 타격 · 처치 연출'},
  {n:3,name:'Lv.3 소리',desc:'스킨 사격음 · 처치할수록 커지는 킬 사운드 · 꺼내기 소리 · 킬 배너'},
  {n:4,name:'Lv.4 마무리',desc:'마지막 적 마무리 연출 · 연사하면 달아오르는 총'}];
const SKIN_UP_COST=(id,toLv)=>{const s=SKIN(id);return Math.round(s.price*[0,0,.35,.5,.7][toLv]/10)*10;};
function skinLv(id){if(!id||id==='default')return 1;if(typeof acc==='undefined'||!acc)return 4;if(!acc.skins.includes(id))return 0;const d=SKINS.find(s=>s.id===id);if(d&&d.full)return 4; // premium single skins come complete
  return (acc.skinLv&&acc.skinLv[id])||1;}

/* ---------- agents (look = humanoid recipe) ---------- */
const AGENTS=[
  {id:'vega',name:'VEGA',role:'타격대',color:0xff8a3d,price:0,desc:'먼저 뛰어들어 교전을 여는 돌격수.',
   look:{skin:0xd9a07c,hair:{s:'spiky',c:0x1f1a17,tip:0xff8a3d},top:0x23262c,top2:0xff8a3d,bottom:0x2f3540,shoe:0x15171b,glow:0xff8a3d,acc:['goggles','gloves','belt'],build:1},
   abil:{Q:{name:'돌진',n:2,kind:'dash',d:'바라보거나 움직이는 방향으로 순간 돌진해요.'},E:{name:'섬광탄',n:1,kind:'flash',d:'던진 곳에서 터지는 섬광. 그쪽을 보던 적은 2초 넘게 앞을 못 봐요.'},X:{name:'오버드라이브',kind:'overdrive',d:'8초 동안 이동·연사 속도가 오르고 탄이 거의 퍼지지 않아요.'}}},
  {id:'lumen',name:'LUMEN',role:'감시자',color:0x7ee0a1,price:0,desc:'버티고 지키는 데 강한 치유사.',
   look:{skin:0xf0cdb4,hair:{s:'long',c:0xe8ecef},top:0xeaf2ee,top2:0x7ee0a1,bottom:0x3a4a44,shoe:0x24302b,glow:0x7ee0a1,acc:['coat','emblem'],build:.95},
   abil:{Q:{name:'치유',n:1,kind:'heal',d:'3초에 걸쳐 체력을 60 회복해요.'},E:{name:'결정 장벽',n:1,kind:'wall',d:'앞에 12초 동안 총알과 시야를 막는 벽을 세워요.'},X:{name:'재정비',kind:'restore',d:'체력과 방어구를 채우고 모든 탄약을 가득 채워요.'}}},
  {id:'mist',name:'MIST',role:'전략가',color:0x93a9ba,price:800,desc:'연막으로 시야를 지배하는 전략가.',
   look:{skin:0xc9a183,hair:{s:'hood',c:0x4a5560},top:0x5a6672,top2:0x93a9ba,bottom:0x2c333a,shoe:0x1a1e22,glow:0xbfe3ff,acc:['mask','cape'],build:1},
   abil:{Q:{name:'연막',n:2,kind:'smoke',d:'조준한 곳에 15초 동안 시야를 막는 연막을 던져요.'},E:{name:'둔화 장판',n:1,kind:'slow',d:'10초 동안 적을 느리게 하고 피해를 주는 장판을 깔아요.'},X:{name:'연막 장막',kind:'smokewall',d:'바라보는 방향으로 연막 다섯 개를 줄지어 세워요.'}}},
  {id:'hound',name:'HOUND',role:'척후대',color:0xc9a2ff,price:1200,desc:'벽 너머의 적을 찾아내는 추적자.',
   look:{skin:0x8d5a3b,hair:{s:'cap',c:0x2a1d33,tip:0xc9a2ff},top:0x3b2f4a,top2:0xc9a2ff,bottom:0x423a2e,shoe:0x221c16,glow:0xc9a2ff,acc:['backpack','visor'],build:1.02},
   abil:{Q:{name:'정찰 펄스',n:2,kind:'scan',d:'주변 32m 안의 적을 벽 너머로 3.5초 동안 드러내요.'},E:{name:'섬광탄',n:1,kind:'flash',d:'던진 곳에서 터지는 섬광. 그쪽을 보던 적은 앞을 못 봐요.'},X:{name:'사냥의 시간',kind:'hunt',d:'6초 동안 2초마다 맵 전체의 적 위치를 드러내요.'}}},
  {id:'blaze',name:'BLAZE',role:'타격대',color:0xff5a3c,price:1000,desc:'불길로 길목을 태워 막는 방화범.',
   look:{skin:0xe2b08f,hair:{s:'mohawk',c:0xff5a3c},top:0x2a1512,top2:0xff5a3c,bottom:0x1d1d22,shoe:0x3a1a12,glow:0xff7a2a,acc:['scarf','sleeveless','gloves'],build:1.04},
   abil:{Q:{name:'화염병',n:1,kind:'molly',d:'떨어진 자리에 6초 동안 타오르는 불길을 만들어요.'},E:{name:'불꽃 벽',n:1,kind:'firewall',d:'앞으로 불꽃 벽을 길게 세워 시야를 가리고 지나가는 적을 태워요.'},X:{name:'화염 폭탄',kind:'fireball',d:'커다란 화염구를 던져 넓게 폭발시키고 불길을 남겨요.'}}},
  {id:'specter',name:'SPECTER',role:'타격대',color:0x7a7fff,price:1500,desc:'그림자 속을 오가는 암살자.',
   look:{skin:0xb98d70,hair:{s:'hood',c:0x14152a},top:0x1b1c33,top2:0x7a7fff,bottom:0x121322,shoe:0x0c0c16,glow:0x8f94ff,acc:['mask','cape','eyesGlow'],build:.98},
   abil:{Q:{name:'그림자 이동',n:1,kind:'teleport',d:'조준한 곳(최대 16m)으로 순간이동해요.'},E:{name:'은신',n:1,kind:'stealth',d:'4초 동안 적에게 보이지 않아요. 총을 쏘면 풀려요.'},X:{name:'망령',kind:'ghost',d:'8초 동안 보이지 않고 더 빨라져요.'}}},
  {id:'titan',name:'TITAN',role:'감시자',color:0xd9b25c,price:1000,desc:'몸으로 버티며 적을 흔드는 방패병.',
   look:{skin:0x6e4a33,hair:{s:'helmet',c:0x8a7344},top:0x5c4b2c,top2:0xd9b25c,bottom:0x3b3427,shoe:0x221e16,glow:0xffd770,acc:['pads','belt','gloves'],build:1.18},
   abil:{Q:{name:'방패',n:2,kind:'shield',d:'5초 동안 받는 피해를 절반으로 줄여요.'},E:{name:'진동탄',n:1,kind:'concuss',d:'떨어진 자리 주변 적을 2.5초 동안 기절시켜요.'},X:{name:'지진',kind:'quake',d:'주변 30m 안의 모든 적을 3초 동안 기절시켜요.'}}},
  {id:'echo',name:'ECHO',role:'척후대',color:0x4fd1c5,price:1200,desc:'소리로 적을 찾아내는 정보원.',
   look:{skin:0xf2d2bd,hair:{s:'bob',c:0x2fb3a8},top:0x203a3c,top2:0x4fd1c5,bottom:0x2a2f38,shoe:0x15181d,glow:0x4fd1c5,acc:['headset','strap'],build:.94},
   abil:{Q:{name:'음파 다트',n:2,kind:'dart',d:'다트가 박힌 곳 주변 14m의 적을 6초 동안 1초마다 드러내요.'},E:{name:'덫',n:2,kind:'trap',d:'앞에 덫을 깔아요. 밟은 적은 3초 동안 기절하고 위치가 드러나요.'},X:{name:'전역 레이더',kind:'radar',d:'10초 동안 모든 적의 위치를 계속 보여 줘요.'}}},
  {id:'nova',name:'NOVA',role:'타격대',color:0x5aa8ff,price:1600,desc:'번개를 다루는 화력형 요원.',
   look:{skin:0xe8bfa0,hair:{s:'twin',c:0x2a5fb8,tip:0x9fd0ff},top:0x16233d,top2:0x5aa8ff,bottom:0x1f2633,shoe:0x10141d,glow:0x7fc4ff,acc:['glowlines','gloves'],build:.96},
   abil:{Q:{name:'전기 수류탄',n:2,kind:'shock',d:'떨어진 자리에서 터져 주변 적에게 최대 75 피해를 줘요.'},E:{name:'방전 장판',n:1,kind:'zap',d:'8초 동안 적을 느리게 하고 전기 피해를 주는 장판을 깔아요.'},X:{name:'레일건',kind:'railgun',d:'벽을 뚫는 레일건 3발. 몸 150, 머리 300 피해.'}}},
  {id:'rift',name:'RIFT',role:'전략가',color:0xff6fd8,price:1800,desc:'시공간을 비트는 기동 전략가.',
   look:{skin:0xd6a98c,hair:{s:'bun',c:0xff6fd8,tip:0x2b1033},top:0x2b1033,top2:0xff6fd8,bottom:0x241a2b,shoe:0x140d18,glow:0xff9be5,acc:['coat','horns'],build:.97},
   abil:{Q:{name:'도약',n:2,kind:'jumppad',d:'높이 뛰어오르며 앞으로 나아가요.'},E:{name:'점멸',n:2,kind:'blink',d:'앞으로 7m 순간 이동해요.'},X:{name:'시간 왜곡',kind:'timeslow',d:'8초 동안 주변 적의 움직임과 사격이 크게 느려져요.'}}},
  {id:'ember',name:'EMBER',role:'감시자',color:0xff6a3a,price:1400,desc:'불길 속에서 동료를 구해 내는 소방 구조대원.',
   look:{skin:0xe0b090,hair:{s:'bun',c:0x3a2416},top:0x3a2a1c,top2:0xffc23a,bottom:0x2a2018,shoe:0x15110d,glow:0xff6a3a,acc:['coat','belt'],build:.97},
   abil:{Q:{name:'진압 거품',n:2,kind:'slow',d:'거품을 뿌려 10초 동안 적을 느리게 하고 피해를 줘요.'},E:{name:'방화 차단벽',n:1,kind:'wall',d:'앞에 12초 동안 총알과 시야를 막는 벽을 세워요.'},X:{name:'긴급 구조',kind:'restore',d:'체력과 방어구를 채우고 모든 탄약을 가득 채워요.'}}},
  {id:'bastion',name:'BASTION',role:'척후대',color:0x4f7dff,price:1500,desc:'현장을 샅샅이 뒤지는 순찰 경관.',
   look:{skin:0xd9b39a,hair:{s:'cap',c:0x1c2233,tip:0x4f7dff},top:0x1c2a4a,top2:0x4f7dff,bottom:0x1a1f2b,shoe:0x0e1016,glow:0x6f9dff,acc:['belt','strap'],build:.96},
   abil:{Q:{name:'수색 펄스',n:2,kind:'scan',d:'주변 32m 안의 적을 벽 너머로 3.5초 동안 드러내요.'},E:{name:'통제선',n:2,kind:'trap',d:'앞에 통제선 덫을 깔아요. 밟은 적은 3초 동안 기절하고 위치가 드러나요.'},X:{name:'긴급 수배',kind:'radar',d:'10초 동안 모든 적의 위치를 계속 보여 줘요.'}}},
  {id:'forge',name:'FORGE',role:'감시자',color:0xffb020,price:1600,desc:'무엇이든 세우고 버티는 현장 기술자.',
   look:{skin:0xc99a7a,hair:{s:'helmet',c:0xffb020},top:0x5a4a2a,top2:0xffd23a,bottom:0x2c3440,shoe:0x2a2016,glow:0xffc040,acc:['pads','gloves','belt'],build:1.02},
   abil:{Q:{name:'안전 방패',n:2,kind:'shield',d:'5초 동안 받는 피해를 절반으로 줄여요.'},E:{name:'충격 해머',n:1,kind:'concuss',d:'떨어진 자리 주변 적을 2.5초 동안 기절시켜요.'},X:{name:'지반 붕괴',kind:'quake',d:'주변 30m 안의 모든 적을 3초 동안 기절시켜요.'}}},
  {id:'warden',name:'WARDEN',role:'타격대',color:0x9fb4d0,price:1700,desc:'문을 부수고 먼저 들어가는 진압대원.',
   look:{skin:0xb98b6c,hair:{s:'cap',c:0x161a22,tip:0x9fb4d0},top:0x1a2230,top2:0x9fb4d0,bottom:0x161c26,shoe:0x0c0e12,glow:0xbcd4f0,acc:['visor','gloves','belt'],build:1.06},
   abil:{Q:{name:'돌입',n:2,kind:'dash',d:'바라보거나 움직이는 방향으로 순간 돌진해요.'},E:{name:'진압 섬광',n:1,kind:'flash',d:'던진 곳에서 터지는 섬광. 그쪽을 보던 적은 2초 넘게 앞을 못 봐요.'},X:{name:'포위 수색',kind:'hunt',d:'6초 동안 2초마다 맵 전체의 적 위치를 드러내요.'}}},
  {id:'sable',name:'SABLE',role:'타격대',color:0x8fbf5a,price:1800,desc:'전장을 가장 먼저 밟는 특수부대원.',
   look:{skin:0xd2a383,hair:{s:'helmet',c:0x4a5a32},top:0x46542e,top2:0x8fbf5a,bottom:0x3a4428,shoe:0x1e2214,glow:0xa8e070,acc:['pads','gloves','belt'],build:.98},
   abil:{Q:{name:'화염 수류탄',n:1,kind:'molly',d:'떨어진 자리에 6초 동안 타오르는 불길을 만들어요.'},E:{name:'전술 섬광',n:1,kind:'flash',d:'던진 곳에서 터지는 섬광. 그쪽을 보던 적은 2초 넘게 앞을 못 봐요.'},X:{name:'돌격 개시',kind:'overdrive',d:'8초 동안 이동·연사 속도가 오르고 탄이 거의 퍼지지 않아요.'}}},
  {id:'skye',name:'SKYE',role:'전략가',color:0x6fc8ff,price:1900,desc:'하늘에서 판을 읽는 비행 조종사.',
   look:{skin:0xeac3a6,hair:{s:'bob',c:0x5a3a22},top:0x2e4a5e,top2:0x6fc8ff,bottom:0x2a3440,shoe:0x14181d,glow:0x9fdcff,acc:['headset','strap'],build:.95},
   abil:{Q:{name:'급상승',n:2,kind:'jumppad',d:'높이 뛰어오르며 앞으로 나아가요.'},E:{name:'연막 투하',n:2,kind:'smoke',d:'조준한 곳에 15초 동안 시야를 막는 연막을 던져요.'},X:{name:'융단 연막',kind:'smokewall',d:'바라보는 방향으로 연막 다섯 개를 줄지어 세워요.'}}},
  {id:'medic',name:'MEDIC',role:'감시자',color:0x5ce0c0,price:1500,desc:'총알 속에서도 팀을 살려 내는 응급 의사.',
   look:{skin:0xc49474,hair:{s:'cap',c:0x2a1e16,tip:0x5ce0c0},top:0xdfe9ec,top2:0x5ce0c0,bottom:0x6a8a96,shoe:0x30363a,glow:0x7ff0d4,acc:['coat','emblem'],build:1},
   abil:{Q:{name:'응급 처치',n:1,kind:'heal',d:'3초에 걸쳐 체력을 60 회복해요.'},E:{name:'방호 패널',n:1,kind:'wall',d:'앞에 12초 동안 총알과 시야를 막는 벽을 세워요.'},X:{name:'구조 로봇',kind:'rezbot',d:'구조 로봇을 보내 쓰러진 팀원 한 명을 쓰러진 자리에서 살려요. 사람 플레이어를 봇보다 먼저 살려요. 쓰러진 팀원이 없으면 내 체력·방어구·탄약을 채워요. 로봇은 총으로 부술 수 있어요.'}}},
  {id:'sentry',name:'SENTRY',role:'척후대',color:0xe0d060,price:1700,desc:'모든 출입구를 지켜보는 경비 요원.',
   look:{skin:0x9a6a4c,hair:{s:'cap',c:0x1a1a1a,tip:0xe0d060},top:0x262a30,top2:0xe0d060,bottom:0x1e2228,shoe:0x101214,glow:0xf0e080,acc:['headset','belt'],build:1.05},
   abil:{Q:{name:'감시 다트',n:2,kind:'dart',d:'다트가 박힌 곳 주변 14m의 적을 6초 동안 1초마다 드러내요.'},E:{name:'경보 덫',n:2,kind:'trap',d:'앞에 덫을 깔아요. 밟은 적은 3초 동안 기절하고 위치가 드러나요.'},X:{name:'전 구역 감시',kind:'radar',d:'10초 동안 모든 적의 위치를 계속 보여 줘요.'}}},
  {id:'bolt',name:'BOLT',role:'타격대',color:0xff4fa0,price:2000,desc:'누구보다 빠른 육상 선수 출신 요원.',
   look:{skin:0xe6b898,hair:{s:'twin',c:0x2a1a12,tip:0xff4fa0},top:0xb8bcc4,top2:0xff4fa0,bottom:0x1e1e2a,shoe:0xf0f0f0,glow:0xff7fc0,acc:['strap'],build:.94},
   abil:{Q:{name:'스퍼트',n:2,kind:'blink',d:'앞으로 7m 순간 이동해요.'},E:{name:'전기 바통',n:2,kind:'shock',d:'떨어진 자리에서 터져 주변 적에게 최대 75 피해를 줘요.'},X:{name:'최고 속도',kind:'ghost',d:'8초 동안 보이지 않고 더 빨라져요.'}}},
  {id:'raven',name:'RAVEN',role:'척후대',color:0x9a8cff,price:2000,desc:'적진 깊숙이 숨어드는 정찰병.',
   look:{skin:0x7a4e34,hair:{s:'hood',c:0x2a2a20},top:0x3a3e2c,top2:0x9a8cff,bottom:0x2e3226,shoe:0x181a12,glow:0xb4a8ff,acc:['backpack','visor'],build:1.04},
   abil:{Q:{name:'정찰 펄스',n:2,kind:'scan',d:'주변 32m 안의 적을 벽 너머로 3.5초 동안 드러내요.'},E:{name:'위장',n:1,kind:'stealth',d:'4초 동안 적에게 보이지 않아요. 총을 쏘면 풀려요.'},X:{name:'표적 사냥',kind:'hunt',d:'6초 동안 2초마다 맵 전체의 적 위치를 드러내요.'}}},
  {id:'orbit',name:'ORBIT',role:'전략가',color:0x9a6bff,price:1800,desc:'중력을 비트는 정장 차림의 물리학자.',
   look:{skin:0xd9b39a,hair:{s:'cap',c:0x1a1a22,tip:0x9a6bff},top:0x1a1c26,top2:0x9a6bff,bottom:0x16181f,shoe:0x0c0c10,glow:0xb08aff,acc:['coat'],build:1},
   abil:{Q:{name:'중력 우물',n:2,kind:'gravwell',d:'떨어진 자리에 5초 동안 적을 가운데로 끌어당기고 느리게 하는 중력장을 만들어요.'},E:{name:'암흑 연막',n:2,kind:'smoke',d:'조준한 곳에 15초 동안 시야를 막는 연막을 던져요.'},
     X:{name:'블랙홀',kind:'blackhole',d:'조준한 곳(최대 32m)에 6초 동안 넓은 범위의 적을 강하게 빨아들이고 피해를 주는 블랙홀을 열어요.'}}},
  {id:'nyx',name:'NYX',role:'척후대',color:0x8a3ad0,price:1700,desc:'어둠으로 적의 눈을 가리는 그림자 정보원.',
   look:{skin:0xe8c4a8,hair:{s:'hood',c:0x2a1a12},top:0x1e2420,top2:0x6dff6a,bottom:0x2a3a5a,shoe:0x14161a,glow:0xb06aff,acc:['strap'],build:.95},
   abil:{Q:{name:'암흑탄',n:2,kind:'darkbomb',d:'터진 곳 주변(6.5m) 적의 시야를 3.5초 동안 거의 안 보이게 어둡게 만들어요.'},E:{name:'정찰 펄스',n:1,kind:'scan',d:'주변 32m 안의 적을 벽 너머로 3.5초 동안 드러내요.'},
     X:{name:'악몽',kind:'nightmare',d:'모든 적이 4초 동안 어둠에 빠지고 2초 동안 위치가 드러나요.'}}},
  {id:'bulwark',name:'BULWARK',role:'감시자',color:0xffc04a,price:1600,desc:'포탑과 방벽으로 진지를 짓는 현장 기술자.',
   look:{skin:0xc99a7a,hair:{s:'helmet',c:0xf0f0f0},top:0x1f4aa0,top2:0xffc04a,bottom:0x1f4aa0,shoe:0x3a2a1c,glow:0xffd070,acc:['belt','gloves'],build:1.05},
   abil:{Q:{name:'자동 포탑',n:1,kind:'turret',d:'앞에 22초 동안 보이는 적을 자동으로 쏘는 포탑을 세워요. 총으로 부술 수 있어요.'},E:{name:'치유 장판',n:1,kind:'healzone',d:'7초 동안 안에 있는 아군 체력을 초당 22씩 채워요.'},
     X:{name:'강철 요새',kind:'fortress',d:'주변 25m 아군이 8초 동안 받는 피해가 절반이 되고 방어구가 25 늘어나요.'}}},
  {id:'tempest',name:'TEMPEST',role:'타격대',color:0xbfe8ff,price:1900,desc:'바람과 칼날로 싸우는 돌격수.',
   look:{skin:0x6e4a33,hair:{s:'spiky',c:0x14110e},top:0x3a5a8a,top2:0xbfe8ff,bottom:0x8aa0c0,shoe:0xf0f0f0,glow:0xd0f0ff,acc:['gloves'],build:1},
   abil:{Q:{name:'충격파',n:2,kind:'shockwave',d:'앞쪽 9m의 적을 밀쳐 내고 잠깐 기절시키며 피해를 줘요.'},E:{name:'돌풍',n:2,kind:'dash',d:'바라보거나 움직이는 방향으로 순간 돌진해요.'},
     X:{name:'칼날 폭풍',kind:'blades',d:'정확한 칼날 5개를 꺼내 던져요. 몸 80, 머리 160 피해.'}}},
  {id:'jack',name:'JACK-O',role:'타격대',color:0xff7a1a,price:30000,special:true,limited:'hw26',desc:'할로윈 밤에만 나타나는 그림자 사냥꾼. (할로윈 한정)',
   look:{skin:0x2a2a30,hair:{s:'hood',c:0x5a5ad0},top:0x1e1e26,top2:0xff7a1a,bottom:0x24242c,shoe:0x111114,glow:0x6ad0ff,acc:['mask','cape'],build:1.05},
   abil:{Q:{name:'호박 유도탄',n:1,kind:'pumpkin',d:'호박머리 유탄 5발을 장전해 쏴요. 떨어진 자리에서 터져 큰 피해를 줘요.'},
     E:{name:'거미줄 장막',n:1,kind:'web',d:'바닥에 거미줄을 깔아요. 안에 있던 적 한 명이 실에 묶이고, 살아있는 그 팀원 모두가 와서 풀어 주지 않으면 6초 뒤 죽어요.'},
     X:{name:'섀도우 슬링어',kind:'slinger',d:'죽을 때까지 그림자 쌍 기관단총을 들어요. 드는 동안 이동·장전·무기 꺼내기가 빨라지고, 체력 +50과 초당 체력 회복, Q가 「그림자 습격」으로 바뀌어요. 꺼낸 뒤 8초(그림자 습격 뒤 3초) 동안 에임이 적을 따라가요.'}}},
  {id:'trail',name:'TRAIL',role:'타격대',color:0x5ad8ff,price:10000,special:true,sidearm:'twin',desc:'미래에서 온 시간 여행자. 미래형 쌍레일건(탄창 무한·과열 있음)을 들고 시작해요.',
   look:{skin:0xf0cdb4,hair:{s:'bob',c:0xd8b060},top:0x6a4026,top2:0x5ad8ff,bottom:0x6a6248,shoe:0x3a2a1c,glow:0x5ad8ff,acc:['gloves'],build:.95},
   abil:{Q:{name:'질소 수류탄',n:2,kind:'nitro',d:'냉기를 내뿜는 폭탄. 주변에 있는 적은 느려지고 계속 피해를 입어요.'},
     E:{name:'원점',n:1,kind:'recall',d:'6초 전의 위치·체력·탄약·스킬 수로 되돌아가요.'},
     X:{name:'초월',kind:'orbital',d:'하늘의 나노봇들이 조준한 곳에 거대한 레이저포를 내리꽂아요.'}}},
  {id:'shade',name:'SHADE',role:'타격대',color:0xa24bff,price:2500,soul:true,desc:'쓰러뜨린 적의 영혼을 거두는 결투가. 적을 처치하거나 어시스트하면 그 자리에 영혼 구슬이 4초 동안 남고, 화면에 보이는 구슬을 Q·E로 흡수해요.',
   look:{skin:0xb98d70,hair:{s:'hood',c:0x12101c},top:0x14121e,top2:0xa24bff,bottom:0x111018,shoe:0x2a1a44,glow:0xb46bff,acc:['mask','eyesGlow'],build:1},
   abil:{C:{name:'흡혼의 눈',n:1,kind:'soulEye',d:'벽도 뚫고 앞으로 날아가 2초 동안 떠 있는 보랏빛 눈. 이 눈이 보이는 적은 시야가 좁고 어두워져요.'},
     Q:{name:'영혼 흡수',n:2,kind:'soulHeal',orb:true,d:'화면에 보이는 영혼 구슬을 흡수해 2초에 걸쳐 체력을 100 회복해요. 구슬이 있어야 써요.'},
     E:{name:'그림자 걸음',n:2,kind:'soulDim',orb:true,d:'화면에 보이는 영혼 구슬을 흡수해 2초 동안 무기를 내리고 어떤 공격도 안 맞는 상태가 돼요. 적에게는 어렴풋이만 보이고 이동 속도가 2배가 돼요.'},
     X:{name:'영혼 폭주',kind:'soulRage',d:'이번 라운드가 끝날 때까지(죽으면 끝) Q·E를 구슬·횟수 제한 없이 쓰고, 무기 꺼내기·장전·연사·이동 속도가 올라요. 폭주 중 E는 완전히 투명해지고 훨씬 빨라져요.'}}},
  {id:'kr2',name:'KR2.0',role:'타격대',color:0x3fa9ff,price:10000,hp:300,special:true,robot:'kr2',desc:'한국에서 만든 전투형 병기 로봇. 기계지만 감정을 느껴요. 체력 300.',
   look:{skin:0x8a939c,hair:{s:'helmet',c:0x3a4048},top:0x3a4048,top2:0x3fa9ff,bottom:0x2c3238,shoe:0x1a1e22,glow:0x3fa9ff,acc:['pads','visor','glowlines'],build:1.2},
   abil:{Q:{name:'초고압 레이저',n:2,kind:'laser',d:'팔의 레이저포로 벽 전까지 일직선의 모든 적을 꿰뚫어요. 몸 100, 머리 160 피해.'},
     E:{name:'감지',n:1,kind:'sense',d:'전방(좌우 40°, 70m 안)의 모든 적을 벽 너머로 5초 동안 밝혀요.'},
     X:{name:'AI 초고밀 유도탄 드론',kind:'drone',d:'드론을 불러 적에게 마킹탄을 최대 5발 쏴요(탄 퍼짐 있음, 빗나가면 그 탄은 사라져요). 탄을 다 쓰면 AI가 마킹된 적을 추적하는 유도 미사일로 폭파해요. 드론은 총으로 부술 수 있고, 부서지면 마킹이 풀려요.'}}},
  {id:'jinpung',name:'GALE',role:'타격대',color:0xcfe6ff,price:2600,desc:'바람을 타고 싸우는 흑룡 문신의 닌자 결투가. 누구보다 먼저 들어가 단검으로 끝내요.',
   look:{skin:0xe8c4a8,hair:{s:'spiky',c:0xe8ecf2},top:0x121216,top2:0xcfe6ff,bottom:0x101014,shoe:0xf0f0f0,glow:0xcfe6ff,acc:['mask','gloves'],build:.97},
   abil:{C:{name:'회오리 상승',n:2,kind:'updraft',d:'발밑에 회오리를 일으켜 곧장 높이 솟구쳐요.'},
     Q:{name:'질풍',n:1,kind:'dash',d:'바라보거나 움직이는 방향으로 순간 돌진해요.'},
     E:{name:'먹구름',n:2,kind:'smoke',d:'조준한 곳에 15초 동안 시야를 막는 구름을 던져요.'},
     X:{name:'흑룡 쿠나이',kind:'kunaix',d:'흑룡의 기운이 깃든 쿠나이 5개가 손 앞에 떠요. 시간 제한은 없고, 클릭할 때마다 한 개씩 정확하게 날아가요. 몸 80, 머리 160 피해. 처치하면 다시 5개로 채워지고, 다 던지면 원래 무기로 돌아와요.'}}},
  {id:'mecop',name:'매캅',role:'타격대',color:0xffc21a,price:10000,hp:250,special:true,noRecharge:true,desc:'한국의 KR2.0을 넘어서려고 미국이 만든 돌격형 전투 로봇. 감시보다 진입이 임무라 누구보다 먼저 사이트로 뛰어들어요. 체력 250. 스킬은 라운드마다 한 번 채워지고 다시 차지 않아요.',
   look:{skin:0xe8e8e4,hair:{s:'helmet',c:0xe8e8e4},top:0xe8e8e4,top2:0xffc21a,bottom:0x2a2c30,shoe:0x1a1c1e,glow:0xffc21a,acc:['pads','visor','glowlines'],build:1.2},
   abil:{C:{name:'브리칭 충격파',n:2,kind:'shockwave',d:'앞쪽 13m의 적을 크게 밀쳐 내고 1.4초 기절시키며 최대 80 피해를 줘요.'},
     Q:{name:'초고압 레일포',n:2,kind:'laser',d:'어깨 레일포로 벽 전까지 일직선의 모든 적을 꿰뚫어요. 몸 100, 머리 160 피해.'},
     E:{name:'부스터 돌입',n:3,kind:'dash',d:'등의 부스터로 바라보거나 움직이는 방향으로 돌진해요.'},
     X:{name:'강습 프로토콜',kind:'assault',d:'14초 동안 강화 장갑(받는 피해 60% 감소)과 총 피해 25% 증가, 체력·방어구·탄약을 가득 채우고, 이동·연사 속도가 오르며 탄이 거의 퍼지지 않아요. 켜는 순간 주변 적을 밀쳐 내요.'}}},
  {id:'omega',name:'OMEGA',role:'전략가',color:0xffd34a,price:0,hp:250,special:true,admin:true,robot:'omega',desc:'관리자 전용 황금 병기 로봇. 체력 250.',
   look:{skin:0xc9a23a,hair:{s:'helmet',c:0x1a1408},top:0x1a1408,top2:0xffd34a,bottom:0x141008,shoe:0x0a0804,glow:0xffe27a,acc:['pads','visor','glowlines'],build:1.15},
   abil:{Q:{name:'황금 레이저',n:3,kind:'laser',d:'벽 전까지 일직선의 모든 적을 꿰뚫는 레이저. 몸 100, 머리 160 피해.'},
     E:{name:'차원 도약',n:2,kind:'teleport',d:'조준한 곳(최대 16m)으로 순간이동해요.'},
     X:{name:'오메가 드론',kind:'drone',d:'마킹 드론을 불러 마킹한 적을 유도 미사일로 폭파해요.'}}}
];
const AG=id=>AGENTS.find(a=>a.id===id)||AGENTS[0];
const ROLES=['전체','타격대','척후대','감시자','전략가'];
const DUMMY_LOOK={skin:0x9aa5ae,hair:{s:'helmet',c:0xff7a2a},top:0x56616b,top2:0xff7a2a,bottom:0x3e4750,shoe:0x24292e,glow:0xff7a2a,acc:['visor'],build:1};

/* ---------- maps ---------- */
// boxes: [x,z,w,d,h,material]. sites carry entrances, attacker staging points and smoke targets for the AI.
const MAPS={
  dune:{name:'DUNE',kr:'사구 기지',desc:'해질녘 사막 시험장. 세 갈래 길, 넓은 두 지점.',
    pal:{sky:['#17263a','#4d5f78','#d9967a','#f0c39a'],fog:0xb69a8c,fogN:45,fogF:140,hemi:[0xc7d6e6,0x5e5246],hemiI:.95,sun:0xffdcb8,sunI:.75,
      wall:0xd9d1c4,wall2:0xb8ab98,wood:0x9a7451,metal:0x5d6d76,trim:0x2e8c97,floor:'#8c867b',grid:'rgba(40,34,28,.35)',edge:0x2a2622,mini:'rgba(140,134,123,.25)'},
    boxes:[[-8,3.5,1,13,5,'W'],[8,3.5,1,13,5,'W'],[-27,-3,6,1,5,'W'],[-11,-3,6,1,5,'W'],[27,-3,6,1,5,'W'],[11,-3,6,1,5,'W'],
      [-8,-7,1,7,4,'W'],[8,-7,1,7,4,'W'],[0,-13,6,5,4.5,'W2'],
      [-18,-12,2.2,2.2,1.3,'WOOD'],[-22,-8,1.6,1.6,2.4,'METAL'],[-14,-17,3,1.2,1.3,'WOOD'],[-25,-16,2,2,1.3,'WOOD'],
      [19,-10,2.2,2.2,1.3,'WOOD'],[15,-7,1.6,1.6,2.4,'METAL'],[23,-15,3,1.2,1.3,'WOOD'],[13,-18,2,2,2.4,'METAL'],
      [-19,3,2.2,2.2,1.5,'WOOD'],[-25,9,1.5,3,1.2,'METAL'],[-13,12,2,2,1.2,'WOOD'],[20,4,2.2,2.2,1.5,'WOOD'],[14,9,4,.8,2.2,'W'],[25,13,2,2,1.2,'WOOD'],
      [0,2,2,2,1.6,'METAL'],[-3.5,7,1.2,1.2,1.1,'WOOD'],[4,-5,1.5,1.5,1.2,'WOOD'],
      [-4,17,1,4,1.2,'W'],[5,15,2,1,1.2,'W'],[-10,-20,1.5,1.5,1.3,'WOOD'],[10,-20,1.5,1.5,1.3,'WOOD'],
      [5,-10,4,1,3,'METAL'],[-5,-10,4,1,3,'METAL'],[-9,-15,3,1,3,'METAL'],[5,-1,4,1,3,'METAL']],
    sites:[{n:'A',x0:-27,x1:-10,z0:-21.5,z1:-4,dx:-19,dz:-15.5,ent:[-19,-2],stage:[-16,6],smk:[[-23,-11],[-12,-13]]},
           {n:'B',x0:10,x1:27,z0:-21.5,z1:-4,dx:18,dz:-14,ent:[19,-2],stage:[16,6],smk:[[23,-11],[12,-13]]}],
    holds:[[-19,-8,-19,-1,'A'],[17,-7,19,-1,'B'],[0,-8,0,5,'M'],[-22,-12,-19,-3,'A'],[22,-11,19,-3,'B'],[-11,-13,-3,-6,'A'],[11,-13,3,-6,'B']]},
  frost:{name:'FROST',kr:'서리 항구',desc:'눈 덮인 화물 항구. 중앙 창고를 돌아가는 긴 시야.',
    pal:{sky:['#0f1d2e','#3b5874','#9fc3d9','#dbe8ef'],fog:0xb7c9d6,fogN:40,fogF:130,hemi:[0xdfeaf5,0x5a6b7a],hemiI:1,sun:0xfff4e6,sunI:.7,
      wall:0xe6edf2,wall2:0xa9bccb,wood:0x6d8597,metal:0x37506a,trim:0xff8a3d,floor:'#c4ced6',grid:'rgba(60,80,100,.3)',edge:0x3a4a58,mini:'rgba(196,206,214,.2)'},
    boxes:[[0,2,10,8,6,'W2'],[-14,8,1,16,5,'W'],[14,6,1,16,5,'W'],[-26,-1,8,1,5,'W'],[-15.5,-1,3,1,5,'W'],[22,-3,10,1,5,'W'],
      [-14,-6,1,8,5,'W'],[14,-8,1,8,5,'W'],[0,-10,4,4,3,'METAL'],[-8,-15,1,8,4,'W'],[8,-12,1,10,4,'W'],
      [-22,-10,2,2,1.3,'WOOD'],[-18,-15,1.5,3,2.4,'METAL'],[-26,-6,2,2,1.3,'WOOD'],
      [22,-12,2.5,2.5,1.3,'WOOD'],[18,-8,1.5,1.5,2.4,'METAL'],[26,-17,2,2,1.3,'WOOD'],
      [-20,8,2,2,1.4,'WOOD'],[-24,14,2,2,1.2,'METAL'],[20,7,2,2,1.4,'WOOD'],[24,2,1.5,3,1.2,'METAL'],[-9,10,1.5,1.5,1.2,'WOOD'],[9,9,1.5,1.5,1.2,'WOOD'],
      [0,16,4,1,1.2,'W'],[-4,-19,1.5,1.5,1.3,'WOOD'],[6,-8,4,1,3,'METAL'],[-7,-2,4,1,3,'METAL']],
    sites:[{n:'A',x0:-29,x1:-15,z0:-21,z1:-2.5,dx:-22,dz:-14,ent:[-19.5,0],stage:[-18,5],smk:[[-24,-12],[-17,-16]]},
           {n:'B',x0:15,x1:29,z0:-21,z1:-4,dx:22,dz:-15.5,ent:[16,-2],stage:[18,2],smk:[[22,-12],[26,-9]]}],
    holds:[[-19,-5,-19,0,'A'],[16,-7,15,0,'B'],[0,-5,8,0,'M'],[-24,-12,-19,-1,'A'],[25,-9,28,-1,'B'],[-11,-14,-11,-4,'A'],[11,-16,11,-6,'B']]},
  neon:{name:'NEON',kr:'네온 구역',desc:'한밤의 도심 블록. 지그재그 중앙과 좁은 골목.',
    pal:{sky:['#05060d','#151033','#2b1647','#3c1d4f'],fog:0x1a1430,fogN:30,fogF:110,hemi:[0x8a8fd0,0x201830],hemiI:.85,sun:0xb8a0ff,sunI:.5,
      wall:0x3a3f52,wall2:0x2a2e3d,wood:0x4b3a5c,metal:0x2c4a5a,trim:0x00e5d1,trimGlow:true,floor:'#262838',grid:'rgba(0,229,209,.22)',edge:0x00e5d1,mini:'rgba(60,64,90,.35)'},
    boxes:[[-10,4,1,20,6,'W'],[10,4,1,20,6,'W'],[-4.5,6,10,1,4,'W2'],[4.5,0,10,1,4,'W2'],
      [-24,-6,12,1,6,'W'],[-14,-6,2,1,6,'W'],[24,-6,12,1,6,'W'],[14,-6,2,1,6,'W'],[-10,-11,1,6,5,'W'],[10,-11,1,6,5,'W'],[0,-12,8,4,5,'W2'],
      [-20,-12,2,2,1.3,'WOOD'],[-25,-17,1.5,1.5,2.4,'METAL'],[-15,-15,3,1,1.3,'WOOD'],
      [20,-13,2,2,1.3,'WOOD'],[25,-10,1.5,1.5,2.4,'METAL'],[15,-17,1,3,1.3,'WOOD'],
      [-20,4,2,2,1.4,'WOOD'],[-25,10,1.5,1.5,1.3,'METAL'],[-15,12,1.5,1.5,2.2,'METAL'],[20,4,2,2,1.4,'WOOD'],[25,9,1.5,1.5,1.3,'METAL'],[15,12,1.5,1.5,2.2,'METAL'],
      [5,10,1.5,1.5,1.2,'WOOD'],[-5,-3,1.5,1.5,1.2,'WOOD'],[-5,17,1,3,1.2,'W'],[5,17,1,3,1.2,'W']],
    sites:[{n:'A',x0:-29,x1:-11,z0:-21,z1:-7,dx:-21,dz:-14,ent:[-16.5,-4.5],stage:[-17,3],smk:[[-24,-11],[-13,-16]]},
           {n:'B',x0:11,x1:29,z0:-21,z1:-7,dx:21,dz:-15,ent:[16.5,-4.5],stage:[17,3],smk:[[24,-11],[13,-16]]}],
    holds:[[-16,-9,-16,-3,'A'],[16,-9,16,-3,'B'],[-6,-8,-5,-1,'M'],[-24,-11,-16,-4,'A'],[24,-11,16,-4,'B'],[-7,-17,-7,-8,'A'],[6,-17,6,-8,'B']]},
  citadel:{name:'CITADEL',kr:'고대 성채 (대형)',desc:'세 개의 지점(A·B·C)과 다섯 갈래 길이 있는 넓은 맵.',size:[96,70],roundTime:125,
    atk:[[-6,31],[-2,32],[1,31],[4,32],[7,31]],def:[[-6,-32],[-2,-33],[2,-33],[6,-32],[0,-31]],bar:[27.5,-30],
    pal:{sky:['#24344a','#6a7f95','#d8a27c','#f2cfa6'],fog:0xbfa894,fogN:60,fogF:190,hemi:[0xd8e4f0,0x6d5c48],hemiI:.95,sun:0xffe0c0,sunI:.75,
      wall:0xd2c4ad,wall2:0xb3a48c,wood:0x8d6a4a,metal:0x5d6a70,trim:0xd9a441,floor:'#8a7f70',grid:'rgba(40,34,28,.35)',edge:0x2a2622,mini:'rgba(138,127,112,.25)'},
    boxes:[
      [-37,2,14,1,5,'W'],[-19,2,14,1,5,'W'],[-5.5,2,5,1,5,'W'],[5.5,2,5,1,5,'W'],[19,2,14,1,5,'W'],[37,2,14,1,5,'W'],
      [-13,-10,6,1,5,'W'],[13,-10,6,1,5,'W'],
      [-12,-30.5,1,9,5,'W2'],[-12,-18,1,8,5,'W2'],[12,-30.5,1,9,5,'W2'],[12,-18,1,8,5,'W2'],
      [-28,14,16,1,5,'W'],[0,14,18,1,5,'W'],[28,14,16,1,5,'W'],
      [0,-6,8,6,5,'W2'],[0,24,6,4,4,'W2'],[-40,22,6,6,5,'W2'],[40,22,6,6,5,'W2'],[-22,-2,1,7,4,'W'],[22,-2,1,7,4,'W'],
      [-30,-20,2.2,2.2,1.3,'WOOD'],[-22,-24,1.6,1.6,2.4,'METAL'],[-26,-15,3,1.2,1.3,'WOOD'],[-33,-27,2,2,1.3,'WOOD'],[-18,-27,2,2,2.4,'METAL'],
      [-3,-22,2.2,2.2,1.4,'WOOD'],[4,-26,1.6,3,2.4,'METAL'],[0,-17,4,1,1.2,'W'],[-5,-28,2,2,1.3,'WOOD'],
      [30,-20,2.2,2.2,1.3,'WOOD'],[22,-24,1.6,1.6,2.4,'METAL'],[26,-15,3,1.2,1.3,'WOOD'],[33,-27,2,2,1.3,'WOOD'],[18,-27,2,2,2.4,'METAL'],
      [-28,-4,2,2,1.5,'WOOD'],[28,-4,2,2,1.5,'WOOD'],[-36,8,2,2,1.3,'WOOD'],[36,8,2,2,1.3,'METAL'],[-14,8,1.5,1.5,1.2,'WOOD'],[14,8,1.5,1.5,1.2,'WOOD'],
      [-42,-6,1.5,3,2.2,'METAL'],[42,-6,1.5,3,2.2,'METAL'],[-8,8,2,2,1.6,'METAL'],[9,20,2,2,1.4,'WOOD'],[-10,22,2,2,1.4,'WOOD'],[-30,24,2.5,2.5,1.3,'WOOD'],[30,24,2.5,2.5,1.3,'WOOD'],
      [-44,-20,3,1,3,'METAL'],[44,-20,3,1,3,'METAL'],[-6,-14,3,1,3,'METAL'],[6,-14,3,1,3,'METAL'],[9.5,-2,2.4,2,2.4,'METAL'],[-9.5,-2,2.4,2,2.4,'METAL']],
    sites:[{n:'A',x0:-36,x1:-14,z0:-29,z1:-11,dx:-25,dz:-21,ent:[-28,-9],stage:[-28,7],smk:[[-24,-15],[-33,-17]]},
           {n:'B',x0:-10,x1:10,z0:-30,z1:-16,dx:0,dz:-24,ent:[0,-12.5],stage:[0,8],smk:[[-5,-18],[5,-18]]},
           {n:'C',x0:14,x1:36,z0:-29,z1:-11,dx:25,dz:-21,ent:[28,-9],stage:[28,7],smk:[[24,-15],[33,-17]]}],
    holds:[[-26,-19,-28,-9,'A'],[-20,-15,-28,-9,'A'],[-33,-22,-44,-4,'A'],[-3,-24,0,-12,'B'],[4,-20,6,-8,'B'],[26,-19,28,-9,'C'],[20,-15,28,-9,'C'],[0,-11,0,2,'M'],[-16,-6,-10,2,'M'],[16,-6,10,2,'M']]},
  maple:{name:'MAPLE',kr:'단풍 사원 (대형)',desc:'노을 지는 단풍 사원. 세 지점(A·B·C)과 다섯 갈래 길, 한쪽으로만 가는 순간이동문, 총으로 부수는 벽, 버튼을 쏘면 닫히는 문이 있어요.',size:[104,76],roundTime:130,
    atk:[[-6,31.5],[-3,32],[0,31.5],[3,32],[6,31.5]],def:[[-6,-34],[-3,-35],[0,-34],[3,-35],[6,-34]],bar:[28.5,-31],
    pal:{sky:['#2a1f3d','#7a4a5e','#e8875a','#ffcf8a'],fog:0xe0a77c,fogN:70,fogF:220,hemi:[0xffe2c8,0x6a4a30],hemiI:.95,sun:0xffc890,sunI:.8,
      wall:0xf2e8da,wall2:0xc9bba6,wood:0xa86a3e,metal:0x7a4a32,trim:0xd94a2a,floor:'#a8845e',grid:'rgba(60,30,20,.3)',edge:0x2a1a12,mini:'rgba(168,132,94,.25)'},
    boxes:[[-48,4,8,1,5,'W'],[-32,4,16,1,5,'W'],[-13,4,14,1,5,'W'],[13,4,14,1,5,'W'],[32,4,16,1,5,'W'],[48,4,8,1,5,'W'],[-36,18,16,1,4.5,'W2'],[0,19,12,1,4.5,'W2'],[36,18,16,1,4.5,'W2'],[-20,12,1,8,4.5,'W'],[20,12,1,8,4.5,'W'],[-44,12,2.4,2.4,1.4,'WOOD'],[-30,10,2,2,1.3,'WOOD'],[-10,10,2,2,2.4,'METAL'],[10,11,2,2,1.4,'WOOD'],[30,10,2,2,1.3,'WOOD'],[44,12,2.4,2.4,1.4,'WOOD'],[-4,26,2,2,1.3,'WOOD'],[5,25,2,2,1.3,'WOOD'],[-26,24,3,1.2,1.3,'WOOD'],[26,24,3,1.2,1.3,'WOOD'],[-30,-2,1,10,5,'W'],[30,-2,1,10,5,'W'],[-11,-2,2,2,1.4,'WOOD'],[11,-2,2,2,1.4,'WOOD'],[-38,0,2.2,2.2,1.3,'WOOD'],[38,0,2.2,2.2,1.3,'WOOD'],[-46,-8,12,1,5,'W'],[-28.5,-8,13,1,5,'W'],[-8,-12,8,1,5,'W'],[8,-12,8,1,5,'W'],[46,-8,12,1,5,'W'],[28.5,-8,13,1,5,'W'],[-14.5,-10,5,1,5,'W'],[14.5,-10,5,1,5,'W'],[-16,-30,1,8,5,'W2'],[-16,-17,1,8,5,'W2'],[16,-30,1,8,5,'W2'],[16,-17,1,8,5,'W2'],[-34,-20,2.4,2.4,1.4,'WOOD'],[-27,-25,1.8,1.8,2.4,'METAL'],[-38,-27,2,2,1.3,'WOOD'],[-24,-16,3,1.2,1.3,'WOOD'],[-31,-30,4,1,1.2,'W'],[-4,-24,2.2,2.2,1.4,'WOOD'],[5,-27,1.6,3,2.4,'METAL'],[0,-19,4,1,1.2,'W'],[-7,-30,2,2,1.3,'WOOD'],[34,-20,2.4,2.4,1.4,'WOOD'],[27,-25,1.8,1.8,2.4,'METAL'],[38,-27,2,2,1.3,'WOOD'],[24,-16,3,1.2,1.3,'WOOD'],[31,-30,4,1,1.2,'W'],[-24,-34,3,1.2,1.4,'WOOD'],[24,-34,3,1.2,1.4,'WOOD'],[-48,-23,6,14,2.4,'PLAT'],[-44.725,-19.75,0.55,2.5,2.1,'STEP'],[-44.175,-19.75,0.55,2.5,1.8,'STEP'],[-43.625,-19.75,0.55,2.5,1.5,'STEP'],[-43.075,-19.75,0.55,2.5,1.2,'STEP'],[-42.525,-19.75,0.55,2.5,0.9,'STEP'],[-41.975,-19.75,0.55,2.5,0.6,'STEP'],[-41.425,-19.75,0.55,2.5,0.3,'STEP'],[-44.725,-26.75,0.55,2.5,2.1,'STEP'],[-44.175,-26.75,0.55,2.5,1.8,'STEP'],[-43.625,-26.75,0.55,2.5,1.5,'STEP'],[-43.075,-26.75,0.55,2.5,1.2,'STEP'],[-42.525,-26.75,0.55,2.5,0.9,'STEP'],[-41.975,-26.75,0.55,2.5,0.6,'STEP'],[-41.425,-26.75,0.55,2.5,0.3,'STEP'],[48,-23,6,14,2.4,'PLAT'],[44.725,-19.75,0.55,2.5,2.1,'STEP'],[44.175,-19.75,0.55,2.5,1.8,'STEP'],[43.625,-19.75,0.55,2.5,1.5,'STEP'],[43.075,-19.75,0.55,2.5,1.2,'STEP'],[42.525,-19.75,0.55,2.5,0.9,'STEP'],[41.975,-19.75,0.55,2.5,0.6,'STEP'],[41.425,-19.75,0.55,2.5,0.3,'STEP'],[44.725,-26.75,0.55,2.5,2.1,'STEP'],[44.175,-26.75,0.55,2.5,1.8,'STEP'],[43.625,-26.75,0.55,2.5,1.5,'STEP'],[43.075,-26.75,0.55,2.5,1.2,'STEP'],[42.525,-26.75,0.55,2.5,0.9,'STEP'],[41.975,-26.75,0.55,2.5,0.6,'STEP'],[41.425,-26.75,0.55,2.5,0.3,'STEP'],[0,-3,6,5,2.4,'PLAT'],[0.0,-0.225,2.4,0.55,2.1,'STEP'],[0.0,0.325,2.4,0.55,1.8,'STEP'],[0.0,0.875,2.4,0.55,1.5,'STEP'],[0.0,1.425,2.4,0.55,1.2,'STEP'],[0.0,1.975,2.4,0.55,0.9,'STEP'],[0.0,2.525,2.4,0.55,0.6,'STEP'],[0.0,3.075,2.4,0.55,0.3,'STEP'],[0.0,-5.775,2.4,0.55,2.1,'STEP'],[0.0,-6.325,2.4,0.55,1.8,'STEP'],[0.0,-6.875,2.4,0.55,1.5,'STEP'],[0.0,-7.425,2.4,0.55,1.2,'STEP'],[0.0,-7.975,2.4,0.55,0.9,'STEP'],[0.0,-8.525,2.4,0.55,0.6,'STEP'],[0.0,-9.075,2.4,0.55,0.3,'STEP'],[0,36.5,20,2,1.2,'PLAT'],[0.0,35.225,10,0.55,0.9,'STEP'],[0.0,34.675,10,0.55,0.6,'STEP'],[0.0,34.125,10,0.55,0.3,'STEP'],[-49,-2,4,8,1.5,'PLAT'],[-46.725,-4.75,0.55,2.5,1.2,'STEP'],[-46.175,-4.75,0.55,2.5,0.9,'STEP'],[-45.625,-4.75,0.55,2.5,0.6,'STEP'],[-45.075,-4.75,0.55,2.5,0.3,'STEP'],[49,-2,4,8,1.5,'PLAT'],[46.725,-4.75,0.55,2.5,1.2,'STEP'],[46.175,-4.75,0.55,2.5,0.9,'STEP'],[45.625,-4.75,0.55,2.5,0.6,'STEP'],[45.075,-4.75,0.55,2.5,0.3,'STEP']],
    gim:{'tp':[[-47,10,42,-1,1.5708],[47,10,-42,-1,-1.5708]],'brk':[[-16,-23.5,1,5,4],[16,-23.5,1,5,4],[-24,-2,1,6,4]],'door':[[-37.5,-8,5,1,4.5],[37.5,-8,5,1,4.5]],'btn':[[-33,-8.75,1.4,0,0],[-42,-7.25,1.4,0,0],[33,-8.75,1.4,1,0],[42,-7.25,1.4,1,0]]},
    sites:[{n:'A',x0:-44,x1:-20,z0:-31,z1:-12,dx:-32,dz:-22,ent:[-37.5,-10],stage:[-42,8],smk:[[-37,-13],[-24,-14]]},
           {n:'B',x0:-12,x1:12,z0:-32,z1:-16,dx:0,dz:-24,ent:[0,-13.5],stage:[0,8],smk:[[-4,-16],[4,-16]]},
           {n:'C',x0:20,x1:44,z0:-31,z1:-12,dx:32,dz:-22,ent:[37.5,-10],stage:[42,8],smk:[[37,-13],[24,-14]]}],
    holds:[[-30,-18,-37.5,-8,'A'],[-24,-20,-19.5,-8,'A'],[-38,-24,-37.5,-8,'A'],[-4,-22,0,-12,'B'],[5,-20,0,-12,'B'],[30,-18,37.5,-8,'C'],[24,-20,19.5,-8,'C'],[38,-24,37.5,-8,'C'],[0,-8,0,4,'M'],[-14,-4,-22,4,'M'],[14,-4,22,4,'M']]},
  bunker:{name:'BUNKER',kr:'지하기지 (대형)',desc:'KR2.0이 갇힌 미국 지하기지. 감옥(A)·수리장(B)·동력실(C) 세 지점과 수송기 격납고, 버튼을 쏘면 닫히는 방폭문, 총으로 부수는 벽이 있어요. 가운데 지휘실의 부서진 박격포는 라운드마다 10% 확률로 고쳐져서 타고 쏠 수 있어요.',size:[112,84],roundTime:135,
    atk:[[-6,33],[-3,34.2],[0,33],[3,34.2],[6,33]],def:[[-6,-38.5],[-3,-39.6],[0,-38.5],[3,-39.6],[6,-38.5]],bar:[26.4,-36.9],
    pal:{sky:['#0b0f14','#18212a','#2a3742','#3c4b57'],fog:0x1b232b,fogN:34,fogF:150,hemi:[0xcfe2f2,0x3a4048],hemiI:.8,sun:0xf2f8ff,sunI:.7,
      wall:0x9aa3ab,wall2:0x6f7a84,wood:0x5f6b4a,metal:0x4f5d69,trim:0xffb020,floor:'#565e66',grid:'rgba(255,190,60,.16)',edge:0x12161a,mini:'rgba(86,94,102,.3)'},
    boxes:[[-55,25,1,1,6,'W'],[-38.25,25,20.5,1,6,'W'],[-12.5,25,18,1,6,'W'],[12.5,25,18,1,6,'W'],[38.25,25,20.5,1,6,'W'],[55,25,1,1,6,'W'],[-54.5,8,2,1,6,'W'],[-40,8,14,1,6,'W'],[-15.25,8,22.5,1,6,'W'],[15.25,8,22.5,1,6,'W'],[40,8,14,1,6,'W'],[54.5,8,2,1,6,'W'],[-55,-11,1,1,6,'W'],[-46,-11,8,1,6,'W'],[-30.75,-11,10.5,1,6,'W'],[-12.5,-11,18,1,6,'W'],[12.5,-11,18,1,6,'W'],[30.75,-11,10.5,1,6,'W'],[46,-11,8,1,6,'W'],[55,-11,1,1,6,'W'],[-54.75,-36,1.5,1,6,'W'],[-39.75,-36,19.5,1,6,'W'],[-22,-36,6,1,6,'W'],[22,-36,6,1,6,'W'],[39.75,-36,19.5,1,6,'W'],[54.75,-36,1.5,1,6,'W'],[-8.25,-36,9.5,1,6,'W'],[8.25,-36,9.5,1,6,'W'],[-39,12.75,1,8.5,6,'W'],[-39,23.25,1,2.5,6,'W'],[-14.5,12.75,1,8.5,6,'W'],[-14.5,23.25,1,2.5,6,'W'],[-20,-7,1,7,6,'W'],[-20,5.25,1,4.5,6,'W'],[-48,-31.25,1,8.5,6,'W'],[-48,-16.25,1,9.5,6,'W'],[-19.5,-29,1,15,6,'W'],[-19.5,-13.5,1,4,6,'W'],[-13.5,-34.25,1,4.5,6,'W'],[-13.5,-22.5,1,8,6,'W'],[-13.5,-13,1,3,6,'W'],[39,12.75,1,8.5,6,'W'],[39,23.25,1,2.5,6,'W'],[14.5,12.75,1,8.5,6,'W'],[14.5,23.25,1,2.5,6,'W'],[20,-7,1,7,6,'W'],[20,5.25,1,4.5,6,'W'],[48,-31.25,1,8.5,6,'W'],[48,-16.25,1,9.5,6,'W'],[19.5,-29,1,15,6,'W'],[19.5,-13.5,1,4,6,'W'],[13.5,-34.25,1,4.5,6,'W'],[13.5,-22.5,1,8,6,'W'],[13.5,-13,1,3,6,'W'],[-44.25,-32.75,6.5,5.5,2.4,'PLAT'],[-40.725,-32.75,0.55,2.6,2.1,'STEP'],[-40.175,-32.75,0.55,2.6,1.8,'STEP'],[-39.625,-32.75,0.55,2.6,1.5,'STEP'],[-39.075,-32.75,0.55,2.6,1.2,'STEP'],[-38.525,-32.75,0.55,2.6,0.9,'STEP'],[-37.975,-32.75,0.55,2.6,0.6,'STEP'],[-37.425,-32.75,0.55,2.6,0.3,'STEP'],[44.25,-32.75,6.5,5.5,2.4,'PLAT'],[40.725,-32.75,0.55,2.6,2.1,'STEP'],[40.175,-32.75,0.55,2.6,1.8,'STEP'],[39.625,-32.75,0.55,2.6,1.5,'STEP'],[39.075,-32.75,0.55,2.6,1.2,'STEP'],[38.525,-32.75,0.55,2.6,0.9,'STEP'],[37.975,-32.75,0.55,2.6,0.6,'STEP'],[37.425,-32.75,0.55,2.6,0.3,'STEP'],[0,-1.5,13,6.5,1.5,'PLAT'],[0,2.025,4,0.55,1.2,'STEP'],[0,2.575,4,0.55,0.9,'STEP'],[0,3.125,4,0.55,0.6,'STEP'],[0,3.675,4,0.55,0.3,'STEP'],[0,-5.025,4,0.55,1.2,'STEP'],[0,-5.575,4,0.55,0.9,'STEP'],[0,-6.125,4,0.55,0.6,'STEP'],[0,-6.675,4,0.55,0.3,'STEP'],[0,-1.5,2,2,2.75,'W2'],[-3.9,-1.5,3.6,1.7,2.55,'METAL'],[3.9,-1.5,3.6,1.7,2.55,'METAL'],[-34,-23.5,4.2,4.2,5.2,'W2'],[34,-23.5,5.2,5.2,6.5,'W2'],[0,-24,6.4,5.4,0.3,'PLAT'],[-2.55,-24,0.9,1,5.6,'W2'],[2.55,-24,0.9,1,5.6,'W2'],[0,-24,1.5,1.1,2.9,'W2'],[-33,34,2.8,12.2,3.3,'W2'],[-36.45,33.6,4.1,6.2,3.2,'W2'],[-29.55,33.6,4.1,6.2,3.2,'W2'],[33,34,2.8,12.2,3.3,'W2'],[29.55,33.6,4.1,6.2,3.2,'W2'],[36.45,33.6,4.1,6.2,3.2,'W2'],[-51.5,15,2.4,2.4,1.5,'WOOD'],[51.5,15,2.4,2.4,1.5,'WOOD'],[-42.5,12.5,2.4,2.4,2.6,'METAL'],[42.5,12.5,2.4,2.4,2.6,'METAL'],[-29.5,15.5,2.4,2.4,1.5,'WOOD'],[29.5,15.5,2.4,2.4,1.5,'WOOD'],[-20.5,11.8,3.2,1.2,1.3,'WOOD'],[20.5,11.8,3.2,1.2,1.3,'WOOD'],[-33.5,21.5,2.4,2.4,1.5,'WOOD'],[33.5,21.5,2.4,2.4,1.5,'WOOD'],[-6,14,2.4,2.4,1.5,'WOOD'],[6.5,17.5,2.4,2.4,1.5,'WOOD'],[0,20.5,4.6,1.2,1.3,'METAL'],[-50.5,-4,2.4,4.6,2.6,'METAL'],[50.5,-4,2.4,4.6,2.6,'METAL'],[-40.5,0,2.4,2.4,1.5,'WOOD'],[40.5,0,2.4,2.4,1.5,'WOOD'],[-33,-5.5,2.4,2.4,1.5,'WOOD'],[33,-5.5,2.4,2.4,1.5,'WOOD'],[-26.5,2.5,3.2,1.2,1.3,'METAL'],[26.5,2.5,3.2,1.2,1.3,'METAL'],[-44,5,2.4,2.4,1.5,'WOOD'],[44,5,2.4,2.4,1.5,'WOOD'],[-13,-7,2.4,2.4,1.5,'WOOD'],[13,-7,2.4,2.4,1.5,'WOOD'],[-13.5,4.5,2.4,2.4,1.5,'WOOD'],[13.5,4.5,2.4,2.4,1.5,'WOOD'],[-27,-16,2.4,2.4,1.5,'WOOD'],[27,-16,2.4,2.4,1.5,'WOOD'],[-41.5,-17.5,3.2,1.2,1.3,'METAL'],[41.5,-17.5,3.2,1.2,1.3,'METAL'],[-26,-30.5,2.4,2.4,2.6,'METAL'],[26,-30.5,2.4,2.4,2.6,'METAL'],[-32.4,-33,2.4,2.4,1.5,'WOOD'],[32.4,-33,2.4,2.4,1.5,'WOOD'],[-44.5,-24,2.4,2.4,1.5,'WOOD'],[44.5,-24,2.4,2.4,1.5,'WOOD'],[-8.5,-15.5,2.4,2.4,1.5,'WOOD'],[8.5,-15.5,2.4,2.4,1.5,'WOOD'],[-9.5,-31.5,2.4,2.4,1.5,'WOOD'],[9.5,-31.5,2.4,2.4,1.5,'WOOD'],[-7.5,-22,1.2,3.2,1.3,'METAL'],[7.5,-22,1.2,3.2,1.3,'METAL'],[-51.5,-17,2.4,2.4,1.5,'WOOD'],[51.5,-17,2.4,2.4,1.5,'WOOD'],[-16.5,-24,1.6,1.6,1.3,'WOOD'],[16.5,-24,1.6,1.6,1.3,'WOOD'],[-14,31,2.4,2.4,1.5,'WOOD'],[14,31,2.4,2.4,1.5,'WOOD'],[-47,30,2.4,2.4,1.5,'WOOD'],[47,30,2.4,2.4,1.5,'WOOD'],[-10.5,-40,2.4,1.6,1.5,'WOOD'],[10.5,-40,2.4,1.6,1.5,'WOOD']],
    gim:{'brk':[[-13.5,-16.5,1,4,4.4],[13.5,-16.5,1,4,4.4],[-23.5,-11,4,1,4.4],[23.5,-11,4,1,4.4]],'door':[[-39,-11,6,1,5],[39,-11,6,1,5]],'btn':[[-34.5,-11.75,1.4,0,0],[-43.5,-10.25,1.4,0,0],[34.5,-11.75,1.4,1,0],[43.5,-10.25,1.4,1,0]],tp:[],'mtr':[0,-1.5,1.5,0]},
    sites:[{n:'A',x0:-47,x1:-20.5,z0:-35,z1:-12,dx:-34,dz:-18.6,ent:[-39,-9.5],stage:[-39,4],smk:[[-45,-28],[-24,-18]]},{n:'B',x0:-12.5,x1:12.5,z0:-35,z1:-12,dx:0,dz:-17.5,ent:[0,-9.5],stage:[0,11],smk:[[-9,-29],[9,-29]]},{n:'C',x0:20.5,x1:47,z0:-35,z1:-12,dx:34,dz:-18.6,ent:[39,-9.5],stage:[39,4],smk:[[45,-28],[24,-18]]}],
    holds:[[-28,-20,-39,-9,'A'],[-43,-28.4,-39,-12,'A'],[-38,-29,-39,-10,'A'],[-22,-26,-19.5,-18,'A'],[-5,-29,0,-11,'B'],[6,-28,0,-10,'B'],[-10,-20,0,-10,'B'],[28,-20,39,-9,'C'],[43,-28.4,39,-12,'C'],[38,-29,39,-10,'C'],[0,-8.5,0,8,'M'],[-16.5,-19,-16.5,-9,'M'],[16.5,-19,16.5,-9,'M'],[-51.5,-24,-51.5,-9,'A'],[51.5,-24,51.5,-9,'C']]},
  range:{name:'RANGE',kr:'훈련장',desc:'연습용 사격장.',noPick:true,
    pal:{sky:['#101820','#2a3a48','#6d8496','#b9c9d4'],fog:0x8fa3b2,fogN:50,fogF:150,hemi:[0xdfe8f0,0x4c565e],hemiI:1,sun:0xffffff,sunI:.7,
      wall:0x5a6670,wall2:0x48525b,wood:0x7a8a96,metal:0x34404a,trim:0xff7a2a,floor:'#6f7a83',grid:'rgba(255,122,42,.22)',edge:0x1c2228,mini:'rgba(111,122,131,.3)'},
    boxes:[[-14,-2,1,10,3,'W'],[14,-2,1,10,3,'W'],[-6,-8,3,1,1.2,'WOOD'],[6,-8,3,1,1.2,'WOOD'],[0,-14,4,1,1.4,'METAL'],
      [-20,6,2,2,1.3,'WOOD'],[20,6,2,2,1.3,'WOOD'],[0,10,6,.6,1,'W']],
    sites:[],holds:[]}
};
const ATK_SPAWNS=[[-6,20],[-2,20.6],[1,19.6],[3.5,20.6],[7,20]];
const DEF_SPAWNS=[[-6,-19.5],[-2,-20.6],[2,-20.6],[6,-19.5],[0,-17.6]];
const RANGE_TARGETS=[
  {x:-10,z:-4,move:0},{x:-4,z:-10,move:0},{x:4,z:-16,move:0},{x:10,z:-20,move:0},
  {x:-8,z:-12,move:4},{x:8,z:-6,move:3},{x:0,z:-19,move:6}
];

/* ---------- ranks ---------- */
const RANK_TIERS=[
  {name:'아이언',c:'#8b8f94'},{name:'브론즈',c:'#b07a4f'},{name:'실버',c:'#c9d2da'},{name:'골드',c:'#ffcb57'},
  {name:'플래티넘',c:'#4fd1c5'},{name:'다이아',c:'#8fd8ff'},{name:'초월자',c:'#b18cff'},{name:'사신',c:'#e0304a'},{name:'챔피언',c:'#ffd36a'}
];
const RANK_MAX=24; // index 0..23 = tier*3+div, 24 = top tier
function rankName(r){if(r<0)return '배치 중';if(r>=RANK_MAX)return RANK_TIERS[8].name;return RANK_TIERS[Math.floor(r/3)].name+' '+(r%3+1);}
function rankColor(r){if(r<0)return '#9aa5ae';return RANK_TIERS[Math.min(8,Math.floor(r/3))].c;}
function rankDiff(r){if(r<0||r<6)return 'easy';if(r<12)return 'normal';if(r<18)return 'hard';return 'pro';}

/* ---------- player cards ---------- */
const CARDS=[
  {id:'base',name:'기본 카드',price:0},
  {id:'dusk',name:'사구의 황혼',price:300},
  {id:'circuit',name:'회로',price:500},
  {id:'tide',name:'파도',price:500},
  {id:'sakura',name:'벚꽃길',price:700},
  {id:'storm',name:'번개 폭풍',price:900},
  {id:'void',name:'공허의 눈',price:1100},
  {id:'gold',name:'황금 기장',lv:10,price:0},
  {id:'dragon',name:'청룡의 비늘',price:1600},
  {id:'rift',name:'균열',rankReq:9,price:0},
  {id:'ace',name:'에이스',needAce:true,price:0},
  {id:'hw26',name:'2026 할로윈',limited:'hw26',price:0},
  {id:'ck',name:'먼작귀',bundleOnly:'chiikawa',price:0},
  {id:'xm26',name:'2026 홀리데이',limited:'xm26',price:0},
  {id:'sf',name:'SF 프로토콜',bundleOnly:'sf',price:0},
  {id:'celestial',name:'천공',bundleOnly:'celestial',price:0},
  {id:'scout',name:'정찰자',bundleOnly:'hunter',price:0}
];
const CARD=id=>CARDS.find(c=>c.id===id)||CARDS[0];

/* ---------- titles ---------- */
const TITLES=[
  {id:'rookie',name:'신입 요원',hint:'기본'},
  {id:'sharp',name:'명사수',hint:'헤드샷 처치 50회',req:a=>a.stats.hs>=50},
  {id:'planter',name:'코어 전문가',hint:'코어 설치 10회',req:a=>a.stats.plants>=10},
  {id:'defuser',name:'해체반',hint:'코어 해제 5회',req:a=>a.stats.defuses>=5},
  {id:'blade',name:'칼잡이',hint:'칼 처치 10회',req:a=>(a.wm.knife||0)>=10},
  {id:'ace',name:'에이스',hint:'한 라운드에 5명 처치',req:a=>a.stats.aces>=1},
  {id:'vet',name:'베테랑',hint:'레벨 10 달성',req:a=>1+Math.floor(a.xp/1000)>=10},
  {id:'winner',name:'승리의 맛',hint:'10승',req:a=>a.stats.w>=10},
  {id:'gold',name:'황금 도전자',hint:'경쟁전 골드 달성',req:a=>a.rank.peak>=9},
  {id:'dragonlord',name:'청룡의 주인',hint:'청룡 스킨 보유',req:a=>a.skins.includes('dragon')},
  {id:'hw26',name:'2026 할로윈',hint:'할로윈 번들 (기간 한정)',limited:'hw26',req:a=>(a.titles||[]).includes('hw26')},
  {id:'xm26',name:'2026 홀리데이',hint:'홀리데이 번들 (기간 한정)',limited:'xm26',req:a=>(a.titles||[]).includes('xm26')},
  {id:'sf67',name:'67',hint:'SF 세트',req:a=>(a.titles||[]).includes('sf67')},
  {id:'celestial',name:'천공의 사수',hint:'천공 세트',req:a=>(a.titles||[]).includes('celestial')},
  {id:'watcher',name:'감시자',hint:'정찰자 세트',req:a=>(a.titles||[]).includes('watcher')}
];
WEAPONS.filter(w=>!w.temp).forEach(w=>TITLES.push({id:'wm_'+w.id,name:w.name+' 마스터',hint:w.name+' 숙련도 5',req:a=>wmLevel(a.wm[w.id]||0)>=5}));
AGENTS.forEach(g=>TITLES.push({id:'am_'+g.id,name:g.name+' 전문가',hint:g.name+' 숙련도 5',req:a=>amLevel(a.am[g.id]||0)>=5}));
const TITLE=id=>TITLES.find(t=>t.id===id)||TITLES[0];

/* ---------- mastery ---------- */
const WM_STEPS=[10,40,100,200,400];      // kills for weapon levels 1..5
const AM_STEPS=[300,900,1800,3200,5000]; // xp for agent levels 1..5
function wmLevel(k){let l=0;for(const s of WM_STEPS)if(k>=s)l++;return l;}
function amLevel(x){let l=0;for(const s of AM_STEPS)if(x>=s)l++;return l;}
function stepProgress(v,steps){const l=steps.filter(s=>v>=s).length;if(l>=steps.length)return {l,p:1,next:null};const lo=l?steps[l-1]:0,hi=steps[l];return {l,p:(v-lo)/(hi-lo),next:hi};}

/* ---------- limited-time offers ---------- */
// 할로윈: 2026-10-21 ~ 2026-11-10 00:00 (KST), 20일. 끝나면 상점에서 사라지고 다시 팔지 않아요.
// 홀리데이: 2026-12-18 ~ 2027-01-04 00:00 (KST).
const LIMITED={hw26:{name:'할로윈 번들',start:Date.parse('2026-10-21T00:00:00+09:00'),end:Date.parse('2026-11-10T00:00:00+09:00'),price:6000},
  xm26:{name:'홀리데이 번들',start:Date.parse('2026-12-18T00:00:00+09:00'),end:Date.parse('2027-01-04T00:00:00+09:00'),price:4500}};
const limitedOn=id=>{const L=LIMITED[id];if(!L)return true;const n=Date.now();return n>=L.start&&n<L.end;};
function limitedLeft(id){const L=LIMITED[id];if(!L)return '';const ms=Math.max(0,L.end-Date.now());const d=Math.floor(ms/864e5),h=Math.floor(ms%864e5/36e5),m=Math.floor(ms%36e5/6e4);return d>0?d+'일 '+h+'시간 남음':h>0?h+'시간 '+m+'분 남음':m+'분 남음';}

/* ---------- tier emblems (original SVG art, one per tier) ---------- */
function rankEmblem(r,size){
  size=size||40;const t=r<0?-1:Math.min(8,Math.floor(r/3)),div=r<0||r>=RANK_MAX?0:r%3+1;
  const C=t<0?'#9aa5ae':RANK_TIERS[t].c;const id='re'+t+'_'+Math.random().toString(36).slice(2,7);
  const grad='<defs><linearGradient id="'+id+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".45" stop-color="'+C+'"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></linearGradient></defs>';
  const F='fill="url(#'+id+')" stroke="'+C+'" stroke-width="2"',D='fill="'+C+'"',K='fill="#0b1118"';
  const art=[
    /*-1 unranked*/'<polygon points="32,4 58,18 58,46 32,60 6,46 6,18" fill="#1d252e" stroke="#9aa5ae" stroke-width="2"/><text x="32" y="41" text-anchor="middle" font-size="22" font-weight="700" fill="#9aa5ae">?</text>',
    /*0 iron*/'<polygon points="32,4 58,18 58,46 32,60 6,46 6,18" '+F+'/><polygon points="32,16 46,24 46,40 32,48 18,40 18,24" '+K+' opacity=".55"/><rect x="28" y="26" width="8" height="12" '+D+'/>',
    /*1 bronze*/'<path d="M32 4 L56 12 L54 36 C52 48 42 56 32 60 C22 56 12 48 10 36 L8 12Z" '+F+'/><path d="M32 18 L44 24 L32 46 L20 24Z" '+K+' opacity=".5"/>',
    /*2 silver*/'<path d="M32 4 L56 12 L54 36 C52 48 42 56 32 60 C22 56 12 48 10 36 L8 12Z" '+F+'/><path d="M18 22 L32 30 L46 22 M18 32 L32 40 L46 32" stroke="#0b1118" stroke-width="4" fill="none" opacity=".6"/>',
    /*3 gold*/'<path d="M2 26 L16 20 L14 34Z M62 26 L48 20 L50 34Z" '+D+'/><path d="M32 4 L52 12 L50 36 C48 48 40 55 32 60 C24 55 16 48 14 36 L12 12Z" '+F+'/><polygon points="32,18 36,28 46,28 38,34 41,44 32,38 23,44 26,34 18,28 28,28" '+K+' opacity=".55"/>',
    /*4 platinum*/'<polygon points="32,3 52,20 44,58 20,58 12,20" '+F+'/><path d="M12 20 L52 20 M32 3 L24 20 L32 58 L40 20Z" stroke="#0b1118" stroke-width="1.6" fill="none" opacity=".55"/>',
    /*5 diamond*/'<polygon points="16,10 48,10 60,26 32,60 4,26" '+F+'/><path d="M4 26 L60 26 M16 10 L24 26 L32 60 L40 26 L48 10 M24 26 L32 10 L40 26" stroke="#0b1118" stroke-width="1.5" fill="none" opacity=".5"/>',
    /*6 transcendent*/'<circle cx="32" cy="32" r="28" fill="none" stroke="'+C+'" stroke-width="2.5" opacity=".7"/><circle cx="32" cy="32" r="22" fill="none" stroke="'+C+'" stroke-width="1" stroke-dasharray="3 3"/><polygon points="32,6 38,24 57,24 42,36 48,55 32,44 16,55 22,36 7,24 26,24" '+F+'/><circle cx="32" cy="32" r="5" fill="#fff"/>',
    /*7 reaper*/'<path d="M44 4 C60 8 62 22 56 30 C58 20 52 12 42 10Z" '+D+'/><rect x="45" y="8" width="3" height="52" transform="rotate(14 46 34)" '+D+'/><path d="M32 12 C46 12 50 24 48 34 C47 40 44 42 42 44 L42 52 L22 52 L22 44 C20 42 17 40 16 34 C14 24 18 12 32 12Z" '+F+'/><ellipse cx="25" cy="32" rx="5" ry="6" '+K+'/><ellipse cx="39" cy="32" rx="5" ry="6" '+K+'/><path d="M30 42 L32 38 L34 42Z" '+K+'/><path d="M25 52 V47 M30 52 V47 M34 52 V47 M39 52 V47" stroke="#0b1118" stroke-width="2"/>',
    /*8 champion*/'<path d="M8 52 C2 40 4 22 14 12 M56 52 C62 40 60 22 50 12" stroke="'+C+'" stroke-width="3" fill="none"/>'+[0,1,2,3].map(i=>'<ellipse cx="'+(9+i*1.2)+'" cy="'+(44-i*9)+'" rx="5" ry="2.6" transform="rotate(-55 '+(9+i*1.2)+' '+(44-i*9)+')" '+D+'/><ellipse cx="'+(55-i*1.2)+'" cy="'+(44-i*9)+'" rx="5" ry="2.6" transform="rotate(55 '+(55-i*1.2)+' '+(44-i*9)+')" '+D+'/>').join('')+'<path d="M16 46 L12 18 L24 30 L32 12 L40 30 L52 18 L48 46Z" '+F+'/><rect x="16" y="46" width="32" height="7" '+F+'/><circle cx="32" cy="34" r="4" fill="#ff3a4a"/>'
  ][t+1];
  const pips=div?'<g>'+[1,2,3].map(i=>'<circle cx="'+(32+(i-2)*8)+'" cy="66" r="2.6" fill="'+(i<=div?C:'#2a333d')+'"/>').join('')+'</g>':'';
  return '<svg class="rkEm" viewBox="0 0 64 70" width="'+size+'" height="'+Math.round(size*70/64)+'" style="vertical-align:middle;flex:none">'+grad+art+pips+'</svg>';
}
