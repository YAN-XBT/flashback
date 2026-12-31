# Puts a folder of songs on the radio: evens out their loudness, makes small mp3 files and writes site/radio/list.json.
# Only music that may be published. Name the files "Artist - Title.mp3"; they play in alphabetical order.
# python -I tools/radio.py <folder>        needs ffmpeg
import sys,os,glob,json,re,subprocess
from concurrent.futures import ThreadPoolExecutor
src=sys.argv[1];out=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'site','radio');os.makedirs(out,exist_ok=True)
songs=sorted(f for f in glob.glob(os.path.join(glob.escape(src),'*')) if re.search(r'\.(mp3|ogg|wav|m4a|aac|flac|opus|wma)$',f,re.I))
def job(a):
    n,f=a;to='%02d.mp3'%n;p=os.path.join(out,to)
    subprocess.run(['ffmpeg','-y','-v','error','-i',f,'-map','0:a:0','-map_metadata','-1','-af','loudnorm=I=-15:TP=-1.5','-ar','44100','-ac','2','-c:a','libmp3lame','-b:a','144k',p],check=True)
    m=re.sub(r'^\d+[.)_ -]+','',os.path.splitext(os.path.basename(f))[0]).replace('_',' ').strip();by,_,name=m.partition(' - ') if ' - ' in m else ('','',m)
    t=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',p],capture_output=True,text=True,check=True).stdout)
    print('%s  %d:%02d  %.1f MB  %s'%(to,t//60,t%60,os.path.getsize(p)/1048576,m));return dict(file=to,by=by.strip(),name=name.strip(),len=round(t))
with ThreadPoolExecutor(4) as e:l=list(e.map(job,enumerate(songs,1)))
for f in glob.glob(os.path.join(out,'[0-9][0-9].mp3')):
    if os.path.basename(f) not in {x['file'] for x in l}:os.remove(f)
json.dump(l,open(os.path.join(out,'list.json'),'w',encoding='utf-8',newline='\n'),ensure_ascii=False,indent=1)
print(len(l),'tracks on the radio')
