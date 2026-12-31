// The radio: a small player that keeps on under every game. Its own tracks lie in radio/ (tools/radio.py puts them there);
// the visitor's files are played from their computer, are not sent anywhere and are forgotten when the page is closed.
'use strict';
const RADIO={list:[],at:-1,box:null,gain:null,eyes:null,bad:0,win:null,asked:null};
const mmss=s=>isFinite(s)?Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0'):'0:00';
RADIO.load=()=>RADIO.asked??=reach('radio/list.json').then(r=>r.ok?r.json():[]).then(l=>{RADIO.list.unshift(...l.map(x=>({name:x.name,by:x.by,len:x.len,src:'radio/'+x.file})));if(RADIO.at>=0)RADIO.at+=l.length;RADIO.show()}).catch(()=>{RADIO.asked=null});
RADIO.wire=()=>{ // the sound goes past the desk of the games: a loud battle must not make the music breathe
  wakeEar();if(RADIO.box||!ear)return;const b=RADIO.box=new Audio();b.preload='auto';
  RADIO.gain=ear.createGain();RADIO.eyes=ear.createAnalyser();RADIO.eyes.fftSize=1024;RADIO.eyes.smoothingTimeConstant=.72;
  ear.createMediaElementSource(b).connect(RADIO.eyes).connect(RADIO.gain).connect(ear.destination);RADIO.volume(store.get('volume',.6));
  b.onended=()=>RADIO.go(1);b.onplaying=()=>{RADIO.bad=0;RADIO.show()};b.onpause=()=>RADIO.show();b.ontimeupdate=()=>RADIO.clock();
  b.onerror=()=>{const t=RADIO.list[RADIO.at];if(!t)return;t.broken=true;aired=false;if(++RADIO.bad<RADIO.list.length)RADIO.go(1);else RADIO.show()};
};
RADIO.volume=v=>{store.set('volume',v);if(RADIO.gain)RADIO.gain.gain.value=v*v};
RADIO.play=n=>{
  RADIO.wire();const t=RADIO.list[n];if(!t||!RADIO.box)return;if(hush){hush=false;store.set('hush',false);showMute()}
  if(n!==RADIO.at||t.broken||!RADIO.box.src){RADIO.at=n;t.broken=false;RADIO.box.src=t.src}
  aired=true;RADIO.box.play().catch(x=>{if(x.name==='NotAllowedError'){aired=false;RADIO.show()}});RADIO.show();
};
RADIO.stop=()=>{aired=false;RADIO.box?.pause();RADIO.show()};
RADIO.flip=()=>{if(aired)RADIO.stop();else RADIO.play(Math.max(RADIO.at,0))};
RADIO.go=d=>{const n=RADIO.list.length;if(!n)return;RADIO.play(((RADIO.at<0?(d>0?-1:0):RADIO.at)+d+n)%n)};
// Some servers can't send a file from the middle. Then the whole track is fetched first, and the jump is made inside it.
RADIO.jump=async to=>{
  const b=RADIO.box,t=RADIO.list[RADIO.at],s=b.seekable;if(s.length&&s.end(s.length-1)>=to-.5){b.currentTime=to;return}
  try{const r=await reach(t.src);if(!r.ok)return;const own=URL.createObjectURL(await r.blob());t.src=own;if(RADIO.list[RADIO.at]!==t)return;b.src=own;b.currentTime=to;if(aired)await b.play()}catch{}
};
const songs=files=>[...files].filter(f=>/^(audio|video)\//.test(f.type)||/\.(mp3|mp4|webm|ogg|oga|wav|m4a|aac|flac|opus|wma)$/i.test(f.name));
RADIO.add=files=>{
  const from=RADIO.list.length,got=songs(files);if(!got.length){RADIO.say='NOT A MUSIC FILE';RADIO.show();sound(10);return}
  for(const f of got){const m=f.name.replace(/\.[^.]+$/,'').replace(/_/g,' ').trim(),i=m.indexOf(' - ');RADIO.list.push({name:i>0?m.slice(i+3):m,by:i>0?m.slice(0,i):'',src:URL.createObjectURL(f),own:true})}
  RADIO.play(from);
};
RADIO.clock=()=>{const u=RADIO.ui,b=RADIO.box;if(!u)return;const len=b&&isFinite(b.duration)?b.duration:0;u.time.textContent=mmss(b?.currentTime||0);if(!u.held)u.seek.value=len?b.currentTime/len*1000:0;u.seek.disabled=!len;u.seek.setAttribute('aria-valuetext',mmss(b?.currentTime||0)+' of '+mmss(len))};
RADIO.show=()=>{
  const u=RADIO.ui;if(!u)return;const t=RADIO.list[RADIO.at],full=t?(t.by?t.by+' - ':'')+t.name:'',line=RADIO.say||(t?.broken?'THIS FILE DOES NOT PLAY':t?full:RADIO.list.length?'PRESS PLAY':'NO TRACKS YET. ADD YOUR OWN');RADIO.say='';
  if(u.line!==line){u.line=line;u.title.replaceChildren(el('span','',line));u.title.classList.remove('runs');const over=u.title.firstChild.offsetWidth-u.title.clientWidth;if(over>2&&!still){u.title.append(el('span','',line));u.title.classList.add('runs');u.title.style.setProperty('--s',Math.max(6,line.length*.28)+'s')}u.title.title=line}
  u.flip.textContent=aired?'❚❚':'▶';u.flip.setAttribute('aria-label',aired?'Pause':'Play');u.root.classList.toggle('playing',aired);
  for(const b of [u.prev,u.flip,u.next])b.disabled=!RADIO.list.length;
  u.rows.replaceChildren(...RADIO.list.map((x,i)=>{const b=el('button','song',el('span','',i+1+'. '+(x.by?x.by+' - ':'')+x.name),el('i','',x.broken?'does not play':x.own?'yours':mmss(x.len)));b.setAttribute('aria-current',i===RADIO.at);b.onclick=()=>RADIO.play(i);return b}));u.rows.hidden=!RADIO.list.length;
  RADIO.clock();
};
function bars(){
  const u=RADIO.ui;if(!u)return;requestAnimationFrame(bars);if(RADIO.win.hidden)return;
  const c=u.wave,g=c.getContext('2d'),n=19,d=RADIO.data??=new Uint8Array(512),now=performance.now();if(now-(u.drawn||0)<33)return;u.drawn=now;
  if(RADIO.eyes&&aired)RADIO.eyes.getByteFrequencyData(d);else for(let i=0;i<512;i++)d[i]*=.8;
  g.clearRect(0,0,c.width,c.height);
  for(let i=0;i<n;i++){const a=Math.floor(1.5*1.33**i),b=Math.max(a+1,Math.floor(1.5*1.33**(i+1)));let m=0;for(let k=a;k<b&&k<400;k++)m=Math.max(m,d[k]);
    const h=Math.round(Math.max(0,m/255-.12)/.88*(1+i*.012)*12),x=i*8;u.tops[i]=Math.max(h,(u.tops[i]||0)-.35);
    for(let k=0;k<Math.min(h,12);k++){g.fillStyle=k>9?'#f3e9dc':k>5?'#ff4a5c':'#a80f22';g.fillRect(x,c.height-3-k*4,6,3)}
    const p=Math.min(Math.round(u.tops[i]),12);if(p){g.fillStyle='#f3e9dc';g.fillRect(x,c.height-3-p*4,6,1)}}
}
function radio(files){
  if(RADIO.ui){RADIO.win.show();if(files)RADIO.add(files);return}
  const b=(cls,text,name,f)=>{const q=el('button',cls,text);q.setAttribute('aria-label',name);q.onclick=f;return q},range=(cls,name,max,v)=>{const r=document.createElement('input');r.type='range';r.className=cls;r.min=0;r.max=max;r.value=v;r.setAttribute('aria-label',name);return r};
  const u={tops:[]},wave=u.wave=el('canvas','wave');wave.width=150;wave.height=52;wave.setAttribute('aria-hidden',true);
  u.time=el('b','time','0:00');u.title=el('div','title');u.seek=range('seek','Position in the track',1000,0);u.rows=el('div','songs');
  u.prev=b('key','◀◀','Previous track',()=>RADIO.go(-1));u.flip=b('key main','▶','Play',RADIO.flip);u.next=b('key','▶▶','Next track',()=>RADIO.go(1));
  const loud=range('loud','Volume',100,store.get('volume',.6)*100);loud.oninput=()=>RADIO.volume(loud.value/100);
  u.seek.oninput=()=>{u.held=true};u.seek.onchange=()=>{u.held=false;const x=RADIO.box;if(x&&isFinite(x.duration))RADIO.jump(u.seek.value/1000*x.duration)};
  const pick=document.createElement('input');pick.type='file';pick.accept='audio/*,video/*';pick.multiple=true;pick.hidden=true;pick.onchange=()=>{if(pick.files[0])RADIO.add(pick.files);pick.value=''};
  const add=el('button','more','ADD YOUR MP3');add.onclick=()=>pick.click();
  const d=el('div','tuner',el('div','screen',el('div','up',u.time,wave),u.title),u.seek,el('div','row1',u.prev,u.flip,u.next,el('label','vol',el('span','','VOL'),loud)),u.rows,el('div','row2',add,el('span','','Your files stay on your computer.')),pick);
  const w=RADIO.win=frame('radio','Night Radio',d,356);w.root.classList.add('radio');u.root=w.root;RADIO.ui=u;w.gone=()=>{RADIO.ui=null;RADIO.stop()};
  w.fit=()=>{const r=w.root,room=innerWidth-r.offsetWidth-4;if(r.offsetLeft>room)r.style.left=Math.max(room/(innerWidth<=760?2:1),0)+'px'};w.place(innerWidth*.3,-innerHeight*.12);w.fit();w.keep();front(w);RADIO.show();RADIO.load();requestAnimationFrame(bars);sound(1);if(files)RADIO.add(files);
}
