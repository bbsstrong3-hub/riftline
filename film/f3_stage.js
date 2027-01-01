/* STAGE of the long film: everything the old stages lack (mouths, black robot, MECOP 1.0 and the golden ring outside the base) */
'use strict';
(function(){const A=F.hp.A,st0=F.stage;
F.extra={};
F.stage=async()=>{await st0();if(!F.M3)return;
  if(F.SET==='T'||F.SET==='C'){const bl=F.baseLit;F.baseLit=m=>m;const sT=F.Actor('trail',{}),sB=F.Actor('bulwark',{});F.makeOmega(sT,A.kr);F.makeMec1(sB,A.mec);[sT,sB].forEach(a=>F.S.remove(a.g));F.baseLit=bl;}
  if(!A.kr.c.mats[0]._c0)A.kr.c.mats.forEach(m=>m._c0=m.color.clone());
  F.voidSkin(A.kr);if(F.stage3)await F.stage3();for(const [k,id] of[['nova','nova'],['med','med'],['spec','spec'],['cmd','cmd']])if(A[k])F.faceRig(A[k],id);F.rebuild();};
const re=F.baseReset;F.baseReset=L=>{re(L);if(A.kr.vd)A.kr.vd.R.value=0;};
})();
