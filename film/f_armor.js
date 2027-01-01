/* KR2.0's armour: hard plates cut to his body, helmet taken from the user's own carrier ship */
'use strict';
(function(){
const D=Math.PI/180;
function crease(g,deg){const p=g.attributes.position,n=p.count,fn=[],M=new Map(),a=v3(),b=v3(),c=v3(),cs=Math.cos((deg||34)*D),N=new Float32Array(n*3),K=new Array(n);
  for(let i=0;i<n;i+=3){a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1);c.fromBufferAttribute(p,i+2);const w=b.clone().sub(a).cross(c.clone().sub(a)),u=w.clone().normalize();fn.push([w,u]);for(let k=0;k<3;k++){const s=Math.round(p.getX(i+k)*2e4)+'_'+Math.round(p.getY(i+k)*2e4)+'_'+Math.round(p.getZ(i+k)*2e4);K[i+k]=s;let l=M.get(s);if(!l)M.set(s,l=[]);l.push(i/3);}}
  for(let i=0;i<n;i++){const u=fn[Math.floor(i/3)][1],s=v3();for(const f of M.get(K[i]))if(fn[f][1].dot(u)>cs)s.add(fn[f][0]);s.normalize();N[i*3]=s.x;N[i*3+1]=s.y;N[i*3+2]=s.z;}g.setAttribute('normal',new T3.BufferAttribute(N,3));return g;}
F.crease=crease;
// rows [[y,xl,xr,(extra z)],...]; th thickness, ch chamfer; map turns (x,y,z) into the body's space
function panel(o){const R=o.rows,ny=o.ny||3,nx=o.nx||6,th=o.th==null?.03:o.th,ch=Math.min(o.ch==null?.008:o.ch,th*.95),L=[];
  for(let i=0;i<R.length-1;i++)for(let k=0;k<ny;k++)L.push(R[i].map((v,j)=>F.lerp(v,R[i+1][j]===undefined?0:R[i+1][j],k/ny)));L.push(R[R.length-1].slice());L.forEach(r=>{if(r[3]===undefined)r[3]=0;});
  const at=y=>{for(let i=0;i<L.length-1;i++){const a=L[i],b=L[i+1];if((y-a[0])*(y-b[0])<=0&&a[0]!==b[0]){const k=(y-a[0])/(b[0]-a[0]);return a.map((v,j)=>F.lerp(v,b[j],k));}}return L[0];};
  const s=Math.sign(L[L.length-1][0]-L[0][0]),y0=L[0][0],y1=L[L.length-1][0],mid=L.filter(r=>Math.abs(r[0]-y0)>ch*1.01&&Math.abs(r[0]-y1)>ch*1.01),Q=[[L[0],1],[at(y0+s*ch),0],...mid.map(r=>[r,0]),[at(y1-s*ch),0],[L[L.length-1],1]];
  const cols=[];for(let i=0;i<=nx;i++)cols.push(i/nx);const P=Q.map(([r,bd])=>{const w=r[2]-r[1],a=[];const put=(x,b)=>a.push([x,r[0],th+r[3]*(1)-(b||bd?ch:0),b||bd]);put(r[1],1);for(const c of cols)put(r[1]+Math.min(ch,w*.3)+c*(w-2*Math.min(ch,w*.3)),0);put(r[2],1);return a;});
  const pos=[],col=[],m=o.map||((x,y,z)=>[x,y,z]),E=o.edge==null?1.9:o.edge;const v=q=>{const r=m(q[0],q[1],q[2]);pos.push(r[0],r[1],r[2]);};const tri=(a,b,c,k)=>{v(a);v(b);v(c);for(let i=0;i<3;i++)col.push(k,k,k);};
  for(let i=0;i<P.length-1;i++)for(let j=0;j<P[0].length-1;j++){const a=P[i][j],b=P[i][j+1],c=P[i+1][j+1],d=P[i+1][j],e=(a[3]||b[3]||c[3]||d[3])?E:1;tri(a,b,c,e);tri(a,c,d,e);}
  const ring=[];for(let j=0;j<P[0].length;j++)ring.push(P[0][j]);for(let i=1;i<P.length;i++)ring.push(P[i][P[0].length-1]);for(let j=P[0].length-2;j>=0;j--)ring.push(P[P.length-1][j]);for(let i=P.length-2;i>=1;i--)ring.push(P[i][0]);
  const bk=o.back==null?-.004:o.back;for(let i=0;i<ring.length;i++){const a=ring[i],b=ring[(i+1)%ring.length],a2=[a[0],a[1],bk],b2=[b[0],b[1],bk];tri(a,a2,b2,.8);tri(a,b2,b,.8);}
  const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(pos,3));g.setAttribute('color',new T3.Float32BufferAttribute(col,3));return crease(g,o.cr);}
F.panel=panel;
const col=(g,k)=>{const n=g.attributes.position.count,c=new Float32Array(n*3).fill(k||1);g.setAttribute('color',new T3.BufferAttribute(c,3));return g;};
const flat=(g,k)=>col(crease(g.index?g.toNonIndexed():g,30),k);
// a chamfered block
const block=(w,h,d,ch)=>{const s=new T3.Shape(),x=w/2-ch,y=h/2-ch;s.moveTo(-x,-y);s.lineTo(x,-y);s.lineTo(x,y);s.lineTo(-x,y);s.closePath();const g=new T3.ExtrudeGeometry(s,{depth:d-2*ch,bevelEnabled:true,bevelThickness:ch,bevelSize:ch,bevelSegments:1,steps:1});g.translate(0,0,-(d-2*ch)/2);return flat(g);};
// polygon in x-y, pushed through z, with bevelled rims
const poly=(P,d,ch)=>{const s=new T3.Shape();P.forEach((p,i)=>i?s.lineTo(p[0],p[1]):s.moveTo(p[0],p[1]));s.closePath();const g=new T3.ExtrudeGeometry(s,{depth:Math.max(.001,d-2*ch),bevelEnabled:true,bevelThickness:ch,bevelSize:-ch*.0+ch*.6,bevelOffset:-ch*.6,bevelSegments:1,steps:1});g.translate(0,0,-(d-2*ch)/2);return flat(g);};
const lathe=(P,n,k)=>flat(new T3.LatheGeometry(P.map(p=>new T3.Vector2(p[0],p[1])),n||16),k);
const X=(g,p,r,s)=>{const q=F.eq(r||[0,0,0]);if(s)g.scale(s[0],s[1],s[2]);g.applyMatrix4(new T3.Matrix4().makeRotationFromQuaternion(q));g.translate(p[0],p[1],p[2]);return g;};
const cylY=(cx,cz,r,o)=>{o=o||{};return (x,y,z)=>{const R=(typeof r==='function'?r(y):r)+z,a=x/(typeof r==='function'?r(y):r);return [cx+Math.sin(a)*R*(o.sx||1),y,cz-Math.cos(a)*R*(o.sz||1)-(o.prow?Math.max(0,Math.cos(a*1.6))*o.prow:0)];};}; // x runs round the limb, 0 = front, + = right
const cylX=(cy,cz,r)=>(x,y,z)=>{const r0=typeof r==='function'?r(y):r,R=r0+z,a=x/r0;return [y,cy+Math.cos(a)*R,cz-Math.sin(a)*R];};   // for arms held out to the side: y runs along the arm, x round it, 0 = top, + = front
/* cut a mesh with planes; what lies on the positive side stays */
F.clip=function(g,planes){const I=g.index?g.index.array:null,p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv,O=[];const get=i=>[p.getX(i),p.getY(i),p.getZ(i),n.getX(i),n.getY(i),n.getZ(i),u.getX(i),u.getY(i)];const N=I?I.length:p.count;
  for(let i=0;i<N;i+=3){let T=[get(I?I[i]:i),get(I?I[i+1]:i+1),get(I?I[i+2]:i+2)];for(const q of planes){const S=T.map(v=>v[0]*q[0]+v[1]*q[1]+v[2]*q[2]+q[3]),R=[];for(let k=0;k<T.length;k++){const a=T[k],b=T[(k+1)%T.length],sa=S[k],sb=S[(k+1)%T.length];if(sa>=0)R.push(a);if((sa>=0)!==(sb>=0)){const t=sa/(sa-sb);R.push(a.map((x,j)=>x+(b[j]-x)*t));}}T=R;if(T.length<3)break;}for(let k=1;k<T.length-1;k++)O.push(T[0],T[k],T[k+1]);}
  const P=new Float32Array(O.length*3),Nn=new Float32Array(O.length*3),V=new Float32Array(O.length*2);O.forEach((v,i)=>{P.set([v[0],v[1],v[2]],i*3);Nn.set([v[3],v[4],v[5]],i*3);V.set([v[6],v[7]],i*2);});const r=new T3.BufferGeometry();r.setAttribute('position',new T3.BufferAttribute(P,3));r.setAttribute('normal',new T3.BufferAttribute(Nn,3));r.setAttribute('uv',new T3.BufferAttribute(V,2));return r;};
/* ---------- painted metal: panel lines, rivets, scratches ---------- */
function mecha(){const S=1024,r=F.rng(12),h=document.createElement('canvas'),c=document.createElement('canvas'),q=document.createElement('canvas');[h,c,q].forEach(x=>{x.width=x.height=S;});const H=h.getContext('2d',{willReadFrequently:true}),C=c.getContext('2d'),Q=q.getContext('2d');H.fillStyle='#808080';H.fillRect(0,0,S,S);C.fillStyle='#e6e6e6';C.fillRect(0,0,S,S);Q.fillStyle='rgb(0,120,190)';Q.fillRect(0,0,S,S);
  const cut=(x,y,w,k,d)=>{if(d<=0||w<150&&k<150||(w<300&&k<300&&r()<.35)){const g=214+r()*36|0;C.fillStyle=`rgb(${g},${g},${g+3})`;C.fillRect(x,y,w,k);Q.fillStyle=`rgb(0,${92+r()*70|0},${170+r()*70|0})`;Q.fillRect(x,y,w,k);const z=126+r()*10|0;H.fillStyle=`rgb(${z},${z},${z})`;H.fillRect(x,y,w,k);
      H.strokeStyle='#3a3a3a';H.lineWidth=5;H.strokeRect(x,y,w,k);C.strokeStyle='#5a5a60';C.lineWidth=4;C.strokeRect(x,y,w,k);C.strokeStyle='rgba(255,255,255,.5)';C.lineWidth=1.5;C.strokeRect(x+4,y+4,w-8,k-8);
      if(w>90&&k>90){for(const [a,b]of[[16,16],[w-16,16],[16,k-16],[w-16,k-16]])if(r()<.75){H.fillStyle='#565656';H.beginPath();H.arc(x+a,y+b,6,0,7);H.fill();H.fillStyle='#9a9a9a';H.beginPath();H.arc(x+a,y+b,3,0,7);H.fill();C.fillStyle='#8a8a90';C.beginPath();C.arc(x+a,y+b,5,0,7);C.fill();}
        if(r()<.35){const n=3+r()*4|0,vw=Math.min(w-50,90),vy=y+k*.5-n*7;for(let i=0;i<n;i++){H.fillStyle='#2a2a2a';H.fillRect(x+25,vy+i*14,vw,6);C.fillStyle='#3c3c42';C.fillRect(x+25,vy+i*14,vw,6);}}
        if(r()<.3){H.strokeStyle='#505050';H.lineWidth=4;H.strokeRect(x+w*.55,y+k*.2,w*.3,k*.28);C.strokeStyle='#77777c';C.lineWidth=3;C.strokeRect(x+w*.55,y+k*.2,w*.3,k*.28);}}return;}
    if(w>k){const t=w*(.32+r()*.36);cut(x,y,t,k,d-1);cut(x+t,y,w-t,k,d-1);}else{const t=k*(.32+r()*.36);cut(x,y,w,t,d-1);cut(x,y+t,w,k-t,d-1);}};cut(0,0,S,S,6);
  for(let i=0;i<420;i++){const x=r()*S,y=r()*S,l=8+r()*50,a=r()<.7?-.5+r()*.6:r()*6.28;C.strokeStyle=`rgba(${r()<.6?'255,255,255':'40,40,46'},${.08+r()*.22})`;C.lineWidth=.6+r()*1.3;C.beginPath();C.moveTo(x,y);C.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);C.stroke();Q.strokeStyle='rgba(0,70,235,.6)';Q.lineWidth=1+r();Q.beginPath();Q.moveTo(x,y);Q.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);Q.stroke();}
  for(let i=0;i<90;i++){const x=r()*S,y=r()*S,s=20+r()*90,g=C.createRadialGradient(x,y,0,x,y,s);g.addColorStop(0,`rgba(60,58,60,${r()*.13})`);g.addColorStop(1,'rgba(60,58,60,0)');C.fillStyle=g;C.fillRect(x-s,y-s,s*2,s*2);}
  const d=H.getImageData(0,0,S,S),o=H.createImageData(S,S),g=(x,y)=>d.data[(((y+S)%S)*S+((x+S)%S))*4];for(let y=0;y<S;y++)for(let x=0;x<S;x++){const dx=(g(x+1,y)-g(x-1,y))/255*2.2,dy=(g(x,y+1)-g(x,y-1))/255*2.2,l=1/Math.hypot(dx,dy,1),i=(y*S+x)*4;o.data[i]=(-dx*l*.5+.5)*255;o.data[i+1]=(dy*l*.5+.5)*255;o.data[i+2]=(l*.5+.5)*255;o.data[i+3]=255;}H.putImageData(o,0,0);
  const t=(k,srgb)=>{const x=new T3.CanvasTexture(k);x.wrapS=x.wrapT=T3.RepeatWrapping;x.encoding=srgb?T3.sRGBEncoding:T3.LinearEncoding;x.anisotropy=4;return x;};return [t(c,true),t(h),t(q)];}
F.armMats=function(){const [c,n,q]=mecha(),mk=(h,o)=>{const m=new T3.MeshStandardMaterial(Object.assign({map:c,normalMap:n,roughnessMap:q,metalnessMap:q,color:F.col(h),roughness:1,metalness:1,vertexColors:true,side:T3.DoubleSide,envMapIntensity:1.35},o||{}));m.normalScale.set(.75,.75);return m;};
  return {b:mk(0x4f719f,{metalness:.92,roughness:.95}),d:mk(0x3a4048,{metalness:.9}),w:mk(0xe9edf2,{metalness:.35,roughness:.9}),r:mk(0xd8402a,{metalness:.4,roughness:.9}),g:new T3.MeshBasicMaterial({color:new T3.Color(.9,4.2,9)}),k:new T3.MeshStandardMaterial({color:F.col(0x14171b),roughness:.5,metalness:.7,side:T3.DoubleSide})};};
/* ---------- the suit ---------- (right side is written down, left side is its mirror) */
F.suit=function(A){const M=F.kArm||(F.kArm=F.armMats()),T=[];const add=(bone,mat,g,o)=>{T.push([bone,mat,g]);if(!(o&&o.one)){const h=g.clone();h.scale(-1,1,1);crease2(h);T.push([bone.replace(/R$/,'L'),mat,h]);}return g;};
  const crease2=g=>{if(!g.index){const p=g.attributes,sw=(a,n)=>{for(let i=0;i<a.count;i+=3)for(let k=0;k<n;k++){const x=a.array[(i+1)*n+k];a.array[(i+1)*n+k]=a.array[(i+2)*n+k];a.array[(i+2)*n+k]=x;}};sw(p.position,3);sw(p.normal,3);if(p.color)sw(p.color,3);if(p.uv)sw(p.uv,2);}return g;};
  const one={one:1};
  /* head: front of the carrier's turret, cleanly cut, on a shell of its own */
  {const s=1.30,g=F.clip(F.kitParts.k_head,[[-1,0,0,.112],[0,0,1,.0955],[0,0,-1,.0955]]);g.translate(-.03,-.185,0);const m=new T3.Matrix4().set(0,0,1,0, 0,1,0,0, 1,0,0,0, 0,0,0,1);g.applyMatrix4(m);g.scale(-s,s,s);g.translate(0,1.688,-.062);T.push(['Head','ship',crease2(g)]);}
  // eyes: two slanted lights under a dark brow
  add('Head','g',X(poly([[-.030,-.0060],[.026,-.0085],[.033,.0045],[-.028,.0085]],.008,.002),[.0640,1.6625,-.1520],[0,-15,9]));add('Head','k',X(poly([[-.040,-.004],[.040,-.006],[.046,.010],[-.040,.012]],.020,.004),[.0630,1.680,-.152],[-14,-15,11]));
  add('Head','d',X(lathe([[.0,.160],[.055,.150],[.100,.115],[.126,.055],[.130,0],[.122,-.06],[.100,-.105],[.085,-.12]],18),[0,1.690,.030],[0,0,0],[1,1,1.02]),one);
  add('Head','b',X(poly([[-.02,-.10],[.03,-.09],[.055,.02],[.045,.13],[.0,.175],[-.03,.17],[.0,.10],[.01,0]],.030,.006),[0,1.70,.105],[0,90,0]),one);
  add('Head','d',X(flat(new T3.CylinderGeometry(.052,.060,.034,8)),[.142,1.690,.012],[0,0,90]));add('Head','g',X(flat(new T3.TorusGeometry(.030,.0055,6,16)),[.161,1.690,.012],[0,90,0]));
  add('Head','w',X(poly([[-.022,-.02],[.026,-.024],[.112,.112],[.108,.124],[.060,.092]],.014,.004),[.156,1.712,.020],[0,82,-14]));add('Head','b',X(poly([[-.02,-.02],[.03,-.02],[.075,.045],[.02,.030]],.020,.004),[.150,1.704,.018],[0,84,-10]));
  add('Head','d',panel({rows:[[1.540,-.016,.016],[1.566,-.046,.046],[1.600,-.086,.086],[1.634,-.112,.112],[1.646,-.104,.104]],th:.014,ch:.005,nx:10,map:cylY(0,.010,.108,{sz:1.17,prow:.012})}),one);add('Head','b',panel({rows:[[1.536,-.012,.012],[1.560,-.030,.030],[1.572,-.022,.022]],th:.024,ch:.006,ny:1,map:cylY(0,.010,.108,{sz:1.17,prow:.012})}),one);
  for(const x of[-.030,-.015,0,.015,.030])add('Head','k',panel({rows:[[1.584,x-.003,x+.003],[1.622,x*1.2-.003,x*1.2+.003]],th:.0165,ch:.001,ny:1,nx:1,map:cylY(0,.010,.108,{sz:1.17,prow:.012})}),one);
  /* neck and collar */
  add('Neck','k',X(lathe([[.070,-.06],[.076,-.03],[.066,-.02],[.074,0],[.064,.012],[.070,.035],[.060,.05]],18),[0,1.505,.022]),one);
  add('Chest','d',X(lathe([[.128,-.035],[.172,-.030],[.165,.030],[.140,.046],[.122,.030],[.118,-.02]],14),[0,1.468,.020],[-10,0,0],[1.12,1,.92]),one);
  /* chest */
  const pm=(x,y,z)=>{const a=-26*D,b=13*D;const Z0=-(z-x*x*.9*.0),y1=y*Math.cos(b)-Z0*Math.sin(b)*-1*0,xx=x*Math.cos(a)-(-(z+.028*Math.sin(Math.min(1,x/.22)*Math.PI)*.6))*Math.sin(a)*-1;const zz=-(z+.02*Math.sin(F.sat(y/.26)*Math.PI))-(-x*Math.sin(-a));return [.020+xx,1.205+y*Math.cos(b),-.176+zz+y*Math.sin(b)];};
  const pec=panel({rows:[[0,.0,.075],[.040,-.002,.170],[.105,-.004,.214],[.190,.004,.224],[.248,.045,.190]],th:.052,ch:.013,nx:8,ny:3,map:pm});add('Chest','b',pec);
  add('Chest','w',panel({rows:[[.205,.035,.190],[.232,.052,.180]],th:.060,ch:.004,ny:1,nx:8,map:pm}));add('Chest','d',panel({rows:[[-.036,.006,.090],[.030,.006,.176]],th:.036,ch:.008,map:pm}));
  add('Chest','g',panel({rows:[[.050,.105,.180],[.062,.112,.186]],th:.056,ch:.002,ny:1,map:pm}));add('Chest','g',panel({rows:[[.074,.120,.186],[.083,.125,.190]],th:.056,ch:.002,ny:1,map:pm}));
  // the core
  add('Chest','k',X(poly([[-.030,-.085],[.030,-.085],[.046,-.05],[.046,.060],[.022,.100],[-.022,.100],[-.046,.060],[-.046,-.05]],.060,.010),[0,1.335,-.212],[8,0,0]),one);
  add('Chest','g',X(poly([[-.012,-.058],[.012,-.058],[.026,-.034],[.026,.040],[.010,.068],[-.010,.068],[-.026,.040],[-.026,-.034]],.012,.003),[0,1.335,-.246],[8,0,0]),one);
  for(const y of[-.028,.002,.032])add('Chest','k',X(block(.060,.007,.012,.002),[0,1.335+y,-.253+y*.14],[8,0,0]),one);
  // ribs and flanks
  for(let i=0;i<3;i++)add('Torso','d',panel({rows:[[1.128+i*.040,.040,.205+i*.018],[1.160+i*.040,.046,.215+i*.020]],th:.022,ch:.006,ny:1,nx:7,map:cylY(0,-.006,.128+i*.010,{sx:1.06,sz:1.02})}));
  /* belly: three locking plates */
  for(let i=0;i<3;i++)add(i<1?'Abdomen':'Torso',i===1?'b':'d',panel({rows:[[1.050+i*.054,-.052,.052],[1.074+i*.054,-.062,.062],[1.098+i*.054,-.050,.050]],th:.026,ch:.007,map:cylY(0,-.004,.122+i*.006,{sz:1.04})}),one);
  /* back pack with two burners and blades */
  add('Chest','d',X(block(.285,.300,.125,.020),[0,1.355,.176],[-4,0,0]),one);add('Chest','b',X(poly([[-.065,-.145],[.065,-.145],[.098,-.06],[.098,.10],[.05,.150],[-.05,.150],[-.098,.10],[-.098,-.06]],.045,.010),[0,1.365,.246],[-4,0,0]),one);
  add('Chest','g',X(block(.012,.170,.012,.003),[0,1.370,.271],[-4,0,0]),one);
  add('Chest','d',X(lathe([[.030,.080],[.050,.070],[.056,.030],[.046,.010],[.060,-.050],[.066,-.090],[.058,-.090],[.048,-.045],[.030,0]],16),[.092,1.205,.226],[-24,0,8]));add('Chest','g',X(flat(new T3.CylinderGeometry(.046,.040,.006,16)),[.098,1.160,.246],[-24,0,8]));
  add('Chest','b',X(poly([[0,0],[.075,.01],[.195,.250],[.175,.330],[.140,.300],[.03,.10]],.020,.006),[.085,1.330,.232],[-14,-24,0]));add('Chest','w',X(poly([[.108,.150],[.128,.146],[.182,.258],[.170,.300]],.026,.003),[.085,1.330,.232],[-14,-24,0]));
  /* shoulders: written for an arm held straight out (T pose) */
  const sr=y=>.128+.010*Math.sin(F.rg(.10,.36,y)*Math.PI);
  add('UpperArmR','d',panel({rows:[[.118,-.150,.150],[.150,-.205,.205],[.300,-.205,.205],[.330,-.150,.150]],th:.020,ch:.006,nx:12,map:cylX(1.398,.049,.106)}));
  add('UpperArmR','b',panel({rows:[[.125,-.090,.090],[.165,-.165,.165],[.275,-.180,.180],[.352,-.105,.105],[.372,-.060,.060]],th:.034,ch:.012,nx:12,ny:3,map:cylX(1.404,.049,y=>sr(y)*.98)}));
  add('UpperArmR','w',panel({rows:[[.298,-.150,-.030],[.318,-.130,-.030]],th:.042,ch:.003,ny:1,map:cylX(1.404,.049,y=>sr(y)*.98)}));add('UpperArmR','r',panel({rows:[[.298,.030,.150],[.318,.030,.130]],th:.042,ch:.003,ny:1,map:cylX(1.404,.049,y=>sr(y)*.98)}));
  add('UpperArmR','g',panel({rows:[[.182,-.052,.052],[.194,-.052,.052]],th:.039,ch:.002,ny:1,map:cylX(1.404,.049,y=>sr(y)*.98)}));
  add('UpperArmR','d',X(poly([[-.10,0],[.10,0],[.085,.032],[-.085,.032]],.020,.005),[.236,1.558,.049],[0,0,-3]));
  /* upper arm */
  add('UpperArmR','k',X(lathe([[.058,-.10],[.064,-.06],[.064,.06],[.058,.10]],14),[.325,1.399,.049],[0,0,90]));
  /* elbow */
  add('LowerArmR','d',X(flat(new T3.CylinderGeometry(.056,.056,.142,12)),[.418,1.399,.049],[90,0,0]));add('LowerArmR','b',X(flat(new T3.CylinderGeometry(.036,.044,.156,8)),[.418,1.399,.049],[90,0,0]));
  /* forearm: big gauntlet */
  const fr=y=>F.lerp(.094,.066,F.ss(.44,.67,y));
  add('LowerArmR','d',panel({rows:[[.452,-.270,.270],[.500,-.285,.285],[.668,-.200,.200]],th:.012,ch:.004,nx:16,map:cylX(1.399,.049,fr)}));
  add('LowerArmR','b',panel({rows:[[.420,-.045,.045],[.462,-.120,.120],[.560,-.135,.135],[.640,-.090,.090],[.664,-.060,.060]],th:.034,ch:.011,nx:10,map:cylX(1.399,.049,fr)}));
  add('LowerArmR','g',panel({rows:[[.500,-.010,.010],[.600,-.010,.010]],th:.039,ch:.002,nx:1,map:cylX(1.399,.049,fr)}));
  add('LowerArmR','w',X(lathe([[.060,-.016],[.076,-.012],[.076,.012],[.060,.016]],14),[.676,1.399,.049],[0,0,90]));add('LowerArmR','r',panel({rows:[[.618,.050,.120],[.634,.050,.112]],th:.018,ch:.002,ny:1,map:cylX(1.399,.049,fr)}));
  /* hand guard */
  add('WristR','d',X(block(.074,.020,.080,.006),[.742,1.430,.049]));add('WristR','b',X(block(.044,.014,.060,.005),[.744,1.442,.049]));
  /* hips */
  add('Hips','d',X(lathe([[.150,-.030],[.172,-.020],[.172,.022],[.150,.030]],18),[0,1.030,-.004],[0,0,0],[1.02,1,.86]),one);
  add('Hips','w',X(poly([[-.030,-.050],[.030,-.050],[.055,.0],[.040,.045],[-.040,.045],[-.055,0]],.034,.009),[0,1.022,-.158],[-6,0,0]),one);add('Hips','r',X(poly([[-.014,-.022],[.014,-.022],[.026,.0],[.018,.020],[-.018,.020],[-.026,0]],.010,.003),[0,1.022,-.178],[-6,0,0]),one);
  add('Hips','k',X(block(.090,.150,.150,.020),[0,.925,-.006]),one);
  add('UpperLegR','b',panel({rows:[[.812,.012,.080],[.850,-.022,.105],[.968,-.012,.100],[.996,.004,.085]],th:.026,ch:.009,map:cylY(.080,-.006,y=>F.lerp(.158,.128,F.rg(.82,.99,y)))}));
  add('UpperLegR','d',panel({rows:[[.800,.190,.290],[.840,.160,.315],[.985,.170,.300],[1.010,.190,.280]],th:.030,ch:.010,map:cylY(.080,-.002,y=>F.lerp(.166,.134,F.rg(.80,1.0,y)))}));add('UpperLegR','w',panel({rows:[[.930,.200,.285],[.946,.200,.285]],th:.036,ch:.003,ny:1,map:cylY(.080,-.002,y=>F.lerp(.166,.134,F.rg(.80,1.0,y)))}));
  /* thighs */
  const tr=y=>F.lerp(.086,.112,F.ss(.56,.86,y));
  add('UpperLegR','d',panel({rows:[[.592,-.150,.200],[.640,-.170,.230],[.800,-.150,.240]],th:.010,ch:.003,nx:14,map:cylY(.092,-.008,tr)}));
  add('UpperLegR','b',panel({rows:[[.586,-.036,.110],[.620,-.075,.170],[.740,-.070,.190],[.800,-.030,.160]],th:.030,ch:.010,nx:10,map:cylY(.092,-.008,tr)}));add('UpperLegR','g',panel({rows:[[.655,.118,.128],[.745,.124,.134]],th:.034,ch:.002,nx:1,map:cylY(.092,-.008,tr)}));
  /* knees */
  add('LowerLegR','d',X(flat(new T3.CylinderGeometry(.056,.056,.150,12)),[.082,.516,-.004],[0,0,90]));
  add('LowerLegR','w',panel({rows:[[.452,-.026,.026],[.484,-.052,.052],[.546,-.058,.058],[.592,-.034,.034]],th:.044,ch:.014,map:cylY(.082,-.002,.086,{prow:.016})}));add('LowerLegR','r',panel({rows:[[.500,-.016,.016],[.530,-.020,.020]],th:.050,ch:.003,ny:1,map:cylY(.082,-.002,.086,{prow:.016})}));
  /* shins */
  const cr=y=>F.lerp(.064,.090,F.ss(.12,.40,y));
  add('LowerLegR','d',panel({rows:[[.118,-.190,.190],[.200,-.225,.225],[.430,-.260,.260]],th:.014,ch:.004,nx:18,map:cylY(.080,.010,cr)}));
  add('LowerLegR','b',panel({rows:[[.112,-.036,.036],[.150,-.062,.062],[.300,-.084,.084],[.420,-.090,.090],[.458,-.060,.060]],th:.034,ch:.011,nx:10,map:cylY(.080,.008,cr,{prow:.018})}));
  add('LowerLegR','g',panel({rows:[[.210,.112,.122],[.360,.138,.149]],th:.018,ch:.002,nx:1,map:cylY(.080,.010,cr)}));add('LowerLegR','w',panel({rows:[[.128,-.046,.046],[.146,-.056,.056]],th:.040,ch:.003,ny:1,map:cylY(.080,.008,cr,{prow:.018})}));
  add('LowerLegR','d',X(poly([[-.02,-.10],[.045,-.08],[.060,.05],[.030,.12],[-.02,.10]],.040,.008),[.080,.330,.094],[0,-90,0]));
  /* boots */
  add('FootR','b',X(poly([[-.108,-.012],[.020,-.012],[.034,.020],[.024,.070],[-.030,.092],[-.075,.060],[-.108,.030]],.124,.014),[.080,.016,-.010],[0,-90,0]));add('FootR','d',X(poly([[.014,-.014],[.098,-.014],[.092,.074],[.050,.090],[.020,.080]],.106,.012),[.080,.016,.0],[0,-90,0]));
  add('ToeR','d',X(poly([[-.180,-.014],[-.092,-.014],[-.092,.050],[-.130,.040],[-.180,.012]],.118,.012),[.080,.016,-.010],[0,-90,0]));add('FootR','w',X(block(.090,.012,.050,.004),[.080,.088,-.052],[34,0,0]));
  /* hand it all to the bones */
  const by={};T.forEach(([b,m,g])=>{const k=b+'|'+m;(by[k]||(by[k]=[])).push(g);});A.armor=[];for(const k in by){const [b,m]=k.split('|');if(!A.B[b]){console.log('# 뼈 없음',b);continue;}let nv=0;by[k].forEach(g=>nv+=g.attributes.position.count);const P=new Float32Array(nv*3),N=new Float32Array(nv*3),V=new Float32Array(nv*2),C=new Float32Array(nv*3).fill(1);let o=0;
    by[k].forEach(g=>{const p=g.attributes.position,n=g.attributes.normal,q=p.count;P.set(p.array,o*3);N.set(n.array,o*3);if(g.attributes.color)C.set(g.attributes.color.array,o*3);if(m==='ship')V.set(g.attributes.uv.array,o*2);else for(let i=0;i<q;i++){const ax=Math.abs(n.getX(i)),ay=Math.abs(n.getY(i)),az=Math.abs(n.getZ(i)),s=1/.46;let u,w;if(ay>ax&&ay>az){u=p.getX(i);w=p.getZ(i);}else if(ax>az){u=p.getZ(i);w=p.getY(i);}else{u=p.getX(i);w=p.getY(i);}V[(o+i)*2]=u*s+.13;V[(o+i)*2+1]=w*s+.37;}o+=q;});
    const g=new T3.BufferGeometry();g.setAttribute('position',new T3.BufferAttribute(P,3));g.setAttribute('normal',new T3.BufferAttribute(N,3));g.setAttribute('uv',new T3.BufferAttribute(V,2));g.setAttribute('color',new T3.BufferAttribute(C,3));const me=new T3.Mesh(g,m==='ship'?F.mat.shipH:M[m]);me.castShadow=m!=='g';me.receiveShadow=true;me.frustumCulled=false;me.scale.setScalar(A.k);me.userData.kind=m;F.S.add(me);me.updateMatrixWorld(true);A.B[b].attach(me);A.armor.push(me);}
  // the body underneath: dark, only the joints breathe a little light
  A.c.mats.forEach(m=>{m.color.set(.022,.025,.031);m.metalness=.75;m.roughness=.45;});if(A.c.robot&&A.c.robot.joint){A.c.robot.joint.emissive.setRGB(.02,.10,.22);A.c.robot.joint.emissiveIntensity=1;A.c.robot.joint.color.set(.01,.012,.015);}
  A.glow=k=>{F.kArm.g.color.setRGB(.9*k,4.2*k,9*k);F.mat.shipH.userData.glow.value=k;};A.B.Head.scale.setScalar(.90);return A;};
})();
