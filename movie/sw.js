/* 휴대폰에서 영화를 한 파일로 저장: 조각을 차례로 받아 한 파일처럼 흘려보냄 */
'use strict';
var BASE='https://raw.githubusercontent.com/bbsstrong3-hub/riftline/090c574e17e23a5120e97e050d85023abef22f6d/',B=94371840,VIDEO=2965571240,HEAD=48;
var F={voice:{name:'RIFTLINE_더무비_대사있음.mp4',head:'00000020667479706d703432000002006d70343269736f32617663316d7034310000000866726565b5a95fdb6d646174',tail:'a0',ts:83159365},novoice:{name:'RIFTLINE_더무비_대사없음.mp4',head:'00000020667479706d703432000002006d70343269736f32617663316d7034310000000866726565b5a39ef56d646174',tail:'a1',ts:82782315}};

function hex(h){var a=new Uint8Array(h.length/2);for(var i=0;i<a.length;i++)a[i]=parseInt(h.substr(i*2,2),16);return a;}
function wait(ms){return new Promise(function(r){setTimeout(r,ms);});}
function tell(m){self.clients.matchAll({includeUncontrolled:true}).then(function(l){l.forEach(function(c){c.postMessage(m);});});}
self.addEventListener('install',function(){self.skipWaiting();});
self.addEventListener('activate',function(e){e.waitUntil(self.clients.claim());});
self.addEventListener('message',function(){});
self.addEventListener('fetch',function(e){var m=/\/movie\/get\/(voice|novoice)\//.exec(new URL(e.request.url).pathname);if(m)e.respondWith(film(m[1],e.request));});
function film(k,q){
  var v=F[k],size=HEAD+VIDEO+v.ts,from=0,g=/^bytes=(\d+)-$/.exec(q.headers.get('range')||'');if(g&&+g[1]<size)from=+g[1];
  var pos=from,rd=null,stop=false,last=0,bad=0;
  async function open(){
    var u,a;if(pos<HEAD+VIDEO){var i=Math.floor((pos-HEAD)/B);u='v'+String(i).padStart(2,'0');a=pos-HEAD-i*B;}else{u=v.tail;a=pos-HEAD-VIDEO;}
    var r=await fetch(BASE+u,a?{headers:{Range:'bytes='+a+'-'+((u===v.tail?v.ts:Math.min(B,VIDEO-(+u.slice(1))*B))-1)}}:{});
    if(a?r.status!==206:!r.ok)throw new Error('응답 '+r.status);rd=r.body.getReader();
  }
  var s=new ReadableStream({
    pull:async function(c){
      if(pos<HEAD){c.enqueue(hex(v.head).slice(pos));pos=HEAD;return;}
      for(;;){
        if(stop)return;
        if(pos>=size){c.close();tell({t:'done',k:k});return;}
        try{if(!rd)await open();var x=await rd.read();if(x.done){rd=null;continue;}c.enqueue(x.value);pos+=x.value.length;bad=0;var n=Date.now();if(n-last>400){last=n;tell({t:'p',k:k,pos:pos,size:size});}return;}
        catch(e){rd=null;if(++bad>40){tell({t:'bad',k:k});c.error(e);return;}tell({t:'retry',k:k,pos:pos,size:size});await wait(Math.min(8000,800*bad));}
      }
    },
    cancel:function(){stop=true;try{rd&&rd.cancel();}catch(e){}tell({t:'cancel',k:k});}
  },{highWaterMark:2});
  var h={'Content-Type':'application/octet-stream','Content-Disposition':"attachment; filename*=UTF-8''"+encodeURIComponent(v.name),'Content-Length':String(size-from),'X-Content-Type-Options':'nosniff'};
  if(from)h['Content-Range']='bytes '+from+'-'+(size-1)+'/'+size;
  return new Response(s,{status:from?206:200,headers:h});
}
