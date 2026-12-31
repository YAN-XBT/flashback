# Turns a short tune into a loop without a seam, for the background of a game.
# python -I tools/bed.py <song> <name> <beats a minute> <bars> [first beat to replace] [beat to copy from]
# The last two numbers fill an ending that stops too early with the same beats from an earlier bar. Needs numpy and ffmpeg.
# siege: 140 beats a minute, 12 bars, beats 46 and 47 taken from 38 and 39.
import sys,os,subprocess,numpy as np
R=44100;src,name=sys.argv[1:3];bpm,bars=float(sys.argv[3]),int(sys.argv[4]);b=60/bpm*R;here=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',src,'-ac','2','-ar',str(R),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,2).astype(np.float64)
x=x[int(np.argmax(np.abs(x).max(1)>.02)):];n=round(bars*4*b);z=441;up=np.linspace(0,1,z)[:,None]   # z: 10 ms from one piece to the next
x=np.vstack([x,np.zeros((max(0,n+z-len(x)),2))]);loop=x[:n+z].copy()
if len(sys.argv)>5:
    to,fr=round(int(sys.argv[5])*b),round(int(sys.argv[6])*b);piece=x[fr-z:fr+n+z-to].copy();piece[:z]=piece[:z]*up+loop[to-z:to]*(1-up);loop[to-z:n+z]=piece[:n+2*z-to]
loop[:z]=loop[:z]*up+loop[n:n+z]*(1-up);loop=loop[:n]   # the end runs into the start
y=np.concatenate([loop[-R//2:],loop,loop[:R]])
os.makedirs(os.path.join(here,'site','music'),exist_ok=True);out=os.path.join(here,'site','music',name+'.mp3')
subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(R),'-ac','2','-i','-','-af','volume=-6dB','-map_metadata','-1','-c:a','libmp3lame','-b:a','144k',out],input=y.astype(np.float32).tobytes(),check=True)
print('%s: %.0f KB, one round %.5f s'%(name,os.path.getsize(out)/1024,n/R));print('beats',' '.join('%.2f'%np.sqrt((loop[int(i*b):int((i+1)*b)]**2).mean()) for i in range(bars*4)))
print('step at the seam %.4f, usual step %.4f'%(np.abs(loop[0]-loop[-1]).max(),np.abs(np.diff(loop,axis=0)).mean()))
