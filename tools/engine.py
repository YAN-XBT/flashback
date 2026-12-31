# python tools/engine.py   Refreshes engine/ from the code of the FLASHBACK games, so that the two never drift apart.
import re,shutil,pathlib
R=pathlib.Path(__file__).resolve().parent.parent;E=R/'engine'
read=lambda p:(R/p).read_text(encoding='utf-8')
def write(p,t):(E/p).write_text(t,encoding='utf-8',newline='\n')
for f in('pen','fx'):
    t=read(f'src/{f}.blood').replace('night_pen_size','kit_pen_size').replace('night.','kit.')
    t=t.replace('/// What the three games share: the list of shapes','/// What every game needs: the list of shapes').replace('The games never touch the page. Each frame they write','A game never touches the page. Each frame it writes')
    write(f'src/{f}.blood',t)
js=read('site/night.js')
cut=lambda a,b:js[js.index(a):js.index(b)]
names=re.search(r"const SOUNDS=\[(.*?)\]",js).group(1).replace("'",'').split(',')
write('src/sounds.blood','/// Sounds to call with `p.sound(kit.sounds.COIN)`. The packer puts only those into the game that its source names.\nnamespace kit.sounds\n\n'+''.join(f'pub const {n.upper()}: f32 = {i}.0\n' for i,n in enumerate(names) if n))
sound=cut('// ---- Sound ----','// ---- Music ----')
a=sound.index("for(const [name,n] of Object.entries(FOLEY.REC))");b=sound.index('\n',a)
sound=sound[:a]+"for(const [name,list] of Object.entries(TAPES))for(const b of list)ear.decodeAudioData(bytes(b).buffer).then(b=>(real[name]??=[]).push(trim(b))).catch(()=>{});"+sound[b:]
sound=sound.replace(',hush=store.get(\'hush\',false),aired=false; // aired: the radio is playing',';').replace("filter(([k])=>!FOLEY.REC[k])","filter(([k])=>!TAPES[k])").replace('recordings from site/sounds, the rest made by site/sound.js','recordings from sounds/, the rest made by page/sound.js')
assert 'reach' not in sound and 'hush' not in sound
codes=re.search(r'const CODES=.*',js).group(0)
write('page/play.js',read('tools/engine.play.js').replace('/*CODES*/',codes).replace('/*DRAWING*/',cut('// ---- Drawing ----','// ---- Sound ----').rstrip()).replace('/*SOUND*/',sound.rstrip()))
shutil.copyfile(R/'site/sound.js',E/'page/sound.js')
for p in (R/'site/sounds').glob('*.mp3'):
    if re.fullmatch(r'[a-z]+[123]\.mp3',p.name):shutil.copyfile(p,E/'sounds'/p.name)
shutil.copyfile(R/'site/sounds/CREDITS.md',E/'sounds/CREDITS.md')
shutil.copyfile(R/'LICENSE',E/'LICENSE')
# The download on the site: the folder without what a build leaves behind. Fixed dates, so that the same code gives the same file.
import zipfile
with zipfile.ZipFile(R/'site/flashback-engine.zip','w',zipfile.ZIP_DEFLATED) as z:
    for p in sorted(E.rglob('*')):
        n=p.relative_to(E)
        if p.is_file() and n.parts[0] not in('out','.blood'):
            i=zipfile.ZipInfo('flashback-engine/'+n.as_posix(),(2026,12,31,0,0,0));i.compress_type=zipfile.ZIP_DEFLATED;i.external_attr=(0o755 if p.suffix=='.sh' else 0o644)<<16;z.writestr(i,p.read_bytes())
if (E/'out/game.html').exists():shutil.copyfile(E/'out/game.html',R/'site/coin-night.html')
print('engine/ is up to date')
