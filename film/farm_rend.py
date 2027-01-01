# 깃허브 컴퓨터 한 대가 맡은 그림 그리기: farm_rend.py 번호 (job.json 에서 자기 몫을 읽음)
import sys,json,subprocess,asyncio,time,os,base64
sys.path.insert(0,'/home/claude/film');os.chdir('/home/claude/film')
from lib2 import *
FPS=24
AT={}
def sub(cfg,s,i0):
    n=cfg.get('sub')
    if not n:return ''
    if not AT:AT.update(json.load(open('m3/sub/%s.json'%n)))
    return ',setpts=PTS+%.6f/TB,ass=m3/sub/%s.ass:fontsdir=fontsdir,format=yuv420p,setpts=PTS-STARTPTS'%((AT[s]+i0)/FPS,n)
async def work(me,SET,parts,cfg,log):
    f=Film(cfg.get('w',1920),cfg.get('h',816),SET);f.rs=cfg.get('rs',.75);f.shm=cfg.get('shm',2048);t0=time.time()
    async with f:
        V=await f.ev("()=>F.SH.map(s=>[s.id,s.t,s.d])");V={a:(t,d) for a,t,d in V};await f.ev("n=>{F.NS=n;F.noSubs=1}",cfg.get('ns',2));t1=time.time();N=0
        for s,i0,i1 in parts:
            out='out/%s_%05d.mp4'%(s,i0);tmp=out[:-4]+'.tmp.mp4'
            p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-c:v','mjpeg','-framerate',str(FPS),'-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,setsar=1'+sub(cfg,s,i0),'-c:v','libx264','-profile:v','main','-level:v','4.0','-preset','medium','-crf',str(cfg.get('crf',19)),'-maxrate','14M','-bufsize','24M','-bf','0','-g','48','-color_range','tv','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-video_track_timescale','24000',tmp],stdin=subprocess.PIPE)
            T0=V[s][0];await f.ev("([t])=>{F.shot(t,24,.5);return 1}",[T0+i0/FPS+1e-4])
            for i in range(i0,i1):
                q=await f.pg.evaluate("([t,q])=>{const r=F.shot(t,24,q);if(renderer.getContext().isContextLost())throw new Error('lost');return r}",[T0+i/FPS+1e-4,.94]);p.stdin.write(base64.b64decode(q.split(',')[1]));N+=1
            p.stdin.close()
            if p.wait()==0:os.rename(tmp,out)
        log.append([me,SET,round(t1-t0,1),N,round(time.time()-t1,1)])
def one(me,SET,parts,cfg):
    log=[]
    for k in range(3):
        try:
            todo=[p for p in parts if not os.path.exists('out/%s_%05d.mp4'%(p[0],p[1]))]
            if not todo:break
            asyncio.run(work(me,SET,todo,cfg,log));break
        except Exception as e:print('다시',me,repr(e)[:300],flush=True);time.sleep(2)
    open('out/log_%s.json'%me,'w').write(json.dumps(log))
if __name__=='__main__':
    J=json.load(open('/home/claude/film/job.json'));k=int(sys.argv[1]);os.makedirs('out',exist_ok=True)
    if len(sys.argv)>2:
        j=int(sys.argv[2]);P=J['jobs'][k][j];one('%d_%d'%(k,j),P['set'],P['parts'],J['cfg']);sys.exit()
    srv=subprocess.Popen([sys.executable,'serve.py']);time.sleep(1);t=time.time()
    ps=[]
    for j in range(len(J['jobs'][k])):ps.append(subprocess.Popen([sys.executable,'farm_rend.py',str(k),str(j)]));time.sleep(J['cfg'].get('gap',3))
    for p in ps:p.wait()
    srv.terminate();open('out/all_%d.json'%k,'w').write(json.dumps(dict(job=k,sec=round(time.time()-t,1),cpu=os.cpu_count())))
