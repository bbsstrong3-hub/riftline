/* FACES: the whole face rides the head bone (the models came with half of the chin and nose tied to the chest, so a nod stretched the face) */
'use strict';
(function(){const ss=(a,b,x)=>{const k=Math.max(0,Math.min(1,(x-a)/(b-a)));return k*k*(3-2*k);},lp=(a,b,k)=>a+(b-a)*k;
// measured from the head bone: lo = the bottom of the gap between neck and collar, chin = height under the chin, thr = how far forward the throat is, n = where the neck starts and stops bending
const CF=window.HEADFIX={medic:{lo:-.0105,chin:-.006,thr:.150,n:[-.014,.030],col:{y:[.042,.052],k:.45,J:[[.08,.080],[.12,.070],[.14,.057],[.16,.047],[.18,.037],[.20,.032]]}},nova:{lo:-.0105,chin:.010,thr:.045,n:[-.014,.024]}};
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
if(window.F){F.faces=dbg=>{const A=F.hp.A;return [['med','medic'],['nova','nova'],['mec','mecop']].map(([k,id])=>A[k]?[k,fixHead(A[k].g,A[k].B,id,dbg)]:'');};}
})();
