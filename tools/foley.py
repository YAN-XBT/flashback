# Cuts and layers the recordings of site/sounds. All sources are CC0, see site/sounds/CREDITS.md.
# python -I tools/foley.py <folder with the unpacked packs>        needs numpy and ffmpeg
import sys,os,glob,subprocess,numpy as np
from concurrent.futures import ThreadPoolExecutor
R=44100;src=sys.argv[1];here=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));out=os.path.join(here,'site','sounds');os.makedirs(out,exist_ok=True)
files={os.path.splitext(os.path.basename(f))[0].split('_48kHz')[0].rsplit('_s0',1)[0]:f for f in glob.glob(src+'/**/*.*',recursive=True) if f.endswith(('.ogg','.wav','.mp3')) and '/mp3' not in f.replace(os.sep,'/')}
cache={}
def raw(n):
    if n not in cache:cache[n]=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',files[n],'-ac','1','-ar',str(R),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).astype(np.float64)
    return cache[n]
def band(x,lo,hi):
    if not lo and not hi:return x
    n=len(x)+4096;X=np.fft.rfft(x,n);f=np.fft.rfftfreq(n,1/R)+1e-9
    if lo:X=X/np.sqrt(1+(lo/f)**6)
    if hi:X=X/np.sqrt(1+(f/hi)**6)
    return np.fft.irfft(X,n)[:len(x)]
# One layer: a recording (or a part of it, in seconds), its pitch, loudness, filters, length and start.
def lay(n,g=1,p=1,at=0,part=None,lo=0,hi=0,cut=None,snap=True):
    x=raw(n)
    if part:x=x[int(part[0]*R):int(part[1]*R)]
    x=x/(np.abs(x).max()+1e-9)
    if snap:x=x[max(0,int(np.argmax(np.abs(x)>.06))-60):]
    if p!=1:x=np.interp(np.arange(0,len(x)-1,p),np.arange(len(x)),x)
    x=band(x,lo,hi).copy();x/=np.abs(x).max()+1e-9
    if cut:x=x[:int(cut*R)].copy()
    e=min(len(x)//3,int(.12*R));x[-e:]*=np.linspace(1,0,e)**2;f=min(40,len(x));x[:f]*=np.linspace(0,1,f)
    return g*x,int(at*R)
M='medieval-weapons-impacts';H='war_horns';S='sword.%d';C='sword_clash.%d';PM='impact_punch_medium_00%d';PH='impact_punch_heavy_00%d'
ring=[(121.05,121.5),(129.06,129.5),(424.35,424.95),(425.85,426.2),(35.76,36.1),(323.68,324),(390.36,390.7),(286.35,286.7),(51.55,51.9),(423.67,423.95)]
L={}
# blade on blade: the swing, the clang, a second weapon ringing with it and the weight of the blow
L['sword']=(.30,[[lay('knife_slice',.22,1.3,0,cut=.09,lo=900),lay(C%c,1,q,.05,lo=250),lay(M,.75,.92,.052,part=ring[i],lo=300),lay(PM%(i%5),.6,1,.045,cut=.2)] for i,(c,q) in enumerate([(1,.9),(2,.95),(3,.85),(4,1),(5,.9),(10,.88),(7,.95),(9,.9)])]
 +[[lay('knife_slice2',.55,1.05+.1*i,0,cut=.2,lo=700),lay(PM%i,.9,.95+.05*i,.04,cut=.25),lay('hit%d'%(i+1),.35,1,.05),lay(C%(6+i),.3,.8,.045,lo=400)] for i in range(3)])
L['fall']=(.22,[[lay(v,1,q,0),lay(PH%i,.8,.85,.2,cut=.3),lay('wood_hit_08',.18,.6,.22,hi=1500)] for i,(v,q) in enumerate([('die1',1),('die1',.88),('die1',1.1),('hit1',.9),('hit3',.88)])])
L['stone']=(.28,[[lay(M,.8,.8,0,part=ring[i],lo=300),lay('Break_0%d'%(1+i%2),.8,.6+.07*i,.004),lay(PH%i,.7,1.1,0,cut=.25)] for i in range(4)])
L['rocks']=(.34,[[lay(PH%i,1,.7,0),lay('Earth Spell Impact %d'%(i+1),.8,.95,0,cut=1),lay('wood_breaking_0%d'%(1+i%2),.25,.7,.02)] for i in range(4)])
L['bow']=(.13,[[lay('wood_cracking_0%d'%(i+1),.5,.7,0),lay('SmallImpact_01',.7,1.5+.12*i,.002,cut=.12),lay('knife_slice',.55,1.5+.1*i,.02,cut=.2,lo=1200)] for i in range(4)])
L['arrow']=(.15,[[lay('wood_hit_0%d'%w,1,1.05,.03,cut=.22),lay('knife_slice',.2,1.8,0,cut=.06,lo=1500),lay(PM%(i%5),.5,1.2,.03,cut=.15)] for i,w in enumerate([5,7,8,9])])
L['pick']=(.13,[[lay('hammer_0%d'%(i+1),1,.95,0),lay('Break_0%d'%(1+i%2),.45,1.1,.004)] for i in range(4)])
L['coin']=(.12,[[lay('tools_01',1,1.15,0),lay('tools_03',.7,1.3,.07)],[lay('tools_03',1,1.2,0),lay('tools_01',.7,1.35,.08)],[lay('metal_falling_02',1,1.2,0,cut=.5)],[lay('tools_01',.9,1.3,0),lay('metal_falling_02',.5,1.4,.06,cut=.4)]])
L['ready']=(.16,[[lay(S%n,1,.92,0)] for n in (5,8,9,10)])
L['build']=(.2,[[lay('wood_hammer_0%d'%(1+i%2),1,1,0),lay('hammer_0%d'%(i+1),.7,1,.17),lay('wood_falling_0%d'%(i+1),.6,1,.3)] for i in range(4)])
L['club']=(.3,[[lay(PH%i,1,1,0),lay('wood_hit_0%d'%w,.6,.85,0),lay('hit%d'%(i+1),.3,1,.03)] for i,w in enumerate([3,4,7,8])])
L['slap']=(.2,[[lay(PM%i,1,1.15,0),lay('Impact_0%d'%(1+i%2),.2,1,0)] for i in range(4)])
L['squash']=(.24,[[lay(PM%i,.9,.8,0),lay('slime_000',.7,1+.12*i,0,cut=.35)] for i in range(4)])
L['boom']=(.34,[[lay('explosion_crunch_00%d'%i,1,1,0,cut=1.3),lay('low_frequency_explosion_001',.6,1,0)] for i in range(4)])
L['bigboom']=(.4,[[lay('explosion_crunch_004',1,q,0),lay('low_frequency_explosion_000',.9,q,0),lay('explosion_crunch_00%d'%c,.7,.8,.05),lay('Earth Spell Impact 5',.4,.7,.25)] for q,c in ((1,3),(.85,1))])
L['cannon']=(.32,[[lay('low_frequency_explosion_001',1,1.1,0),lay('explosion_crunch_00%d'%i,.8,1.15,0,cut=.7),lay('BlastImpact_0%d'%(1+i),.4,.7,0)] for i in range(3)])
L['musket']=(.22,[[lay('Shoot_0%d'%(i+1),1,.85,0,cut=.5),lay('explosion_crunch_000',.6,1.5,0,cut=.35)] for i in range(4)])
L['rifle']=(.18,[[lay('Shoot_0%d'%(i+1),1,1.2,0,cut=.3),lay(PH%i,.5,1.5,0,cut=.12)] for i in range(4)])
L['heavy']=(.3,[[lay('HeavyShot_0%d'%(i+1),.8,.9,0),lay('explosion_crunch_00%d'%i,1,1.1,0,cut=.6)] for i in range(3)])
L['fire']=(.24,[[lay('Fire Spell Impact %d'%(i+1),1,1,0,cut=1.2)] for i in range(4)])
L['magic']=(.18,[[lay('Lightning Spell Impact %d'%(i+1),1,1.1,0,cut=.9)] for i in range(4)])
L['laser']=(.18,[[lay('Laser Rifle %d'%n,1,1.1,0,cut=.8)] for n in (2,3,5)])
L['sling']=(.1,[[lay('knife_slice',1,.8+.1*i,0,cut=.35,lo=300)] for i in range(4)])
horns=[(2.1,4.3),(9.2,11.2),(11.0,13.7)]   # whole phrases, from one quiet moment to the next
L['horn']=(.24,[[lay(H,1,1,0,part=h,snap=False)] for h in horns])
def body(x):
    h=441;w=np.convolve(x**2,np.ones(2205)/2205,'same');return np.sqrt(w[::h].max())
def job(a):
    name,n,loud,layers=a;x=np.zeros(max(len(y)+s for y,s in layers)+400)
    for y,s in layers:x[s:s+len(y)]+=y
    if name in('laser','magic','fire'):   # these swell slowly: start just before the blast, so that it meets the picture
        x=x[max(0,int(np.argmax(np.abs(x)>np.abs(x).max()*.3))-1800):];x[:1200]*=np.linspace(0,1,1200)
    if name=='horn':x[:3500]*=np.linspace(0,1,3500)
    x=band(x,35,0);x*=loud/body(x);k=.6;a_=np.abs(x);x=np.sign(x)*np.where(a_<k,a_,k+(.92-k)*np.tanh((a_-k)/(.92-k)))   # soft ceiling, no clipping
    f=os.path.join(out,'%s%d.mp3'%(name,n))
    subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(R),'-ac','1','-i','-','-map_metadata','-1','-c:a','libmp3lame','-q:a','3',f],input=x.astype(np.float32).tobytes(),check=True)
    X=np.abs(np.fft.rfft(x))**2;q=np.fft.rfftfreq(len(x),1/R);t=X.sum();return '%-10s %4.0f ms peak %.2f body %.2f  low %2d%% mid %2d%% high %2d%%  %4.1f KB'%(name+str(n),len(x)/R*1000,np.abs(x).max(),body(x),100*X[q<300].sum()/t,100*X[(q>=300)&(q<2500)].sum()/t,100*X[q>=2500].sum()/t,os.path.getsize(f)/1024)
with ThreadPoolExecutor(6) as e:
    for r in e.map(job,[(k,i+1,v[0],l) for k,v in L.items() for i,l in enumerate(v[1])]):print(r)
print('REC={'+','.join('%s:%d'%(k,len(v[1])) for k,v in L.items())+'}')
