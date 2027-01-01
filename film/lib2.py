import asyncio,base64,time,os,sys,json,glob
from playwright.async_api import async_playwright
ARGS=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-background-timer-throttling','--disable-renderer-backgrounding','--js-flags=--max-old-space-size=4096']
_g=os.environ.get('FGL','')
if _g=='vk':
    ARGS=['--no-sandbox','--use-gl=angle','--use-angle=vulkan','--enable-features=Vulkan','--disable-vulkan-surface','--ignore-gpu-blocklist','--disable-gpu-driver-bug-workarounds','--disable-background-timer-throttling','--disable-renderer-backgrounding','--js-flags=--max-old-space-size=4096']
if _g=='egl':
    ARGS=['--no-sandbox','--use-gl=angle','--use-angle=gl-egl','--ignore-gpu-blocklist','--disable-background-timer-throttling','--disable-renderer-backgrounding','--js-flags=--max-old-space-size=4096']
INIT="""window.__raf=[];window.requestAnimationFrame=f=>{__raf.push(f);return __raf.length};window.cancelAnimationFrame=()=>{};window.FILM=1;window.__errs=[];addEventListener('error',e=>__errs.push(e.message));"""
class Film:
    def __init__(s,w=1920,h=816,set='B'):s.w,s.h=w,h;s.set=set
    async def __aenter__(s):
        s.p=await async_playwright().start();s.b=await s.p.chromium.launch(executable_path='/usr/bin/google-chrome',args=ARGS)
        s.pg=await s.b.new_page(viewport={'width':640,'height':272});s.pg.set_default_timeout(600000)
        s.pg.on('console',lambda m:print('  [%s]'%m.type,m.text[:400],flush=True) if (m.type in('error',) or m.text.startswith('#')) and 'favicon' not in m.text and 'Failed to load resource' not in m.text else None);s.pg.on('pageerror',lambda e:print('  !!',str(e)[:500],flush=True))
        await s.pg.route('**/version.txt*',lambda r:r.abort());await s.pg.add_init_script(INIT);await s.pg.goto('http://127.0.0.1:8790/rl/index.html',wait_until='load');await s.pg.wait_for_function("()=>typeof makeChar==='function'&&typeof voUI==='function'")
        
        await s.pg.evaluate('x=>{window.FSET=x}',getattr(s,'set','B'))
        M3=os.environ.get('M3','1')=='1';await s.pg.evaluate('x=>{window.__M3=x}',M3)
        for j in ['f_fast','f_core','f_set','f_actor','f_armor','f_fx','f2_set','f2_kit','f2_armor','f2_desert','f2_temple','f2_base','f2_scenes','f2_over','f2_face','f3_void','f3_face','f3_dir','f3_stage','f3_city','f3_sky','film2']:
            if j=='film2' and M3:
                await s.pg.evaluate("async()=>{F.M3=1;try{F.LN=await (await fetch('/m3/voice.json?'+Date.now())).json();}catch(e){F.LN={};}}")
                for q in sorted(glob.glob('/home/claude/film/m3/p*.js')):await s.pg.add_script_tag(url='/m3/%s?%s'%(os.path.basename(q),time.time()))
            if os.path.exists('/home/claude/film/%s.js'%j):await s.pg.add_script_tag(url='/%s.js?%s'%(j,time.time()))
        if getattr(s,'pre',None):await s.pg.evaluate('()=>{'+s.pre+'}')
        await s.pg.evaluate('([k,m])=>{F.RS=k;F.FAST=1;F.SHM=m}',[getattr(s,'rs',1),getattr(s,'shm',1024)])
        await s.pg.evaluate("([w,h])=>FILMINIT(w,h)",[s.w,s.h]);await s.pg.evaluate('()=>F.sortOn()');return s
    async def ev(s,f,a=None):return await s.pg.evaluate(f,a)
    async def shot(s,path,t=0,q=.93):
        d=await s.pg.evaluate("([t,q])=>F.shot(t,30,q)",[t,q]);open(path,'wb').write(base64.b64decode(d.split(',')[1]))
    async def __aexit__(s,*a):
        e=await s.pg.evaluate("()=>__errs.slice(0,8)")
        if e:print('  페이지 오류',e)
        await s.b.close();await s.p.stop()
