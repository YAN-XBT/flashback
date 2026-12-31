// The page around the games. All rules, moves and pictures come from night.wasm (Blood); this file draws the shapes it lists,
// hands over keys and clicks, and makes the sounds.
'use strict';
const $=id=>document.getElementById(id), W=720, H=440, body=document.body;
const LIST=['ages','keep','siege','square','jelly'];
const GAMES={
  ages:{name:'Cave to Chrome',what:'From clubs to mechs in one war. Kill, learn, evolve.',fn:'night_ages',keys:'<b>1</b><b>2</b><b>3</b> train &nbsp; <b>4</b> gun &nbsp; <b>Q</b> strike from above &nbsp; <b>E</b> evolve &nbsp; <b>←</b><b>→</b> look around',pads:[[['◀',1],['▶',2]]]},
  keep:{name:'Bloody Defence',what:'Build towers, move the hero, let nobody through.',fn:'night_keep',keys:'click a sign to build &nbsp; click the road to move the hero &nbsp; soldiers: <b>MOVE MEN</b> &nbsp; <b>Q</b> fire rain <b>E</b> helpers <b>space</b> next wave',pads:[]},
  siege:{name:'Stick Siege',what:'Dig gold. Train stickmen. Break the red statue.',fn:'night_war',keys:'<b>1</b><b>2</b><b>3</b><b>4</b> train &nbsp; <b>Q</b> retreat <b>S</b> defend <b>E</b> attack &nbsp; <b>←</b><b>→</b> look around',pads:[[['◀',1],['▶',2]]]},
  square:{name:"Square's Bad Day",what:'Ten levels of dots that never stop. It counts your deaths.',fn:'night_square',keys:'<b>←</b><b>↑</b><b>↓</b><b>→</b> or <b>W</b><b>A</b><b>S</b><b>D</b>',pads:[[null,['▲',4],null,['◀',1],['▼',8],['▶',2]]]},
  jelly:{name:'Jelly Volley',what:'Two jellies, one net, one keyboard. Grab a friend.',fn:'night_jelly',keys:'red <b>A</b><b>W</b><b>D</b> &nbsp; green <b>←</b><b>↑</b><b>→</b> &nbsp; alone: either',pads:[[['◀',16],['▲',64],['▶',32]],[['◀',1],['▲',4],['▶',2]]]},
};
const CODES={ArrowLeft:1,ArrowRight:2,ArrowUp:4,ArrowDown:8,KeyA:16,KeyD:32,KeyW:64,KeyS:128,Space:256,Enter:256,Digit1:512,Digit2:1024,Digit3:2048,Digit4:4096,Numpad1:512,Numpad2:1024,Numpad3:2048,Numpad4:4096,KeyQ:8192,KeyE:16384};
const store={get(k,d){try{return JSON.parse(localStorage['night.'+k])??d}catch{return d}},set(k,v){try{localStorage['night.'+k]=JSON.stringify(v)}catch{}}};
const still=matchMedia('(prefers-reduced-motion:reduce)').matches, wait=ms=>new Promise(r=>setTimeout(r,ms));

// ---- Drawing ----
const css=c=>'#'+c.toString(16).padStart(6,'0');
const FONT='Verdana,Geneva,"DejaVu Sans",sans-serif', BIG='Anton,Impact,Haettenschweiler,sans-serif';
const letters=new TextDecoder();
// Textures: small tiles of noise that repeat without a seam. Dark and light spots with some transparency, laid over the colours.
const TILES=[];
function tile(kind){
  if(TILES[kind])return TILES[kind];
  const N=256,c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d'),im=g.createImageData(N,N);let seed=kind*977+5;
  const rnd=()=>(seed=Math.imul(seed,1103515245)+12345&0x7fffffff)/0x7fffffff;
  const layer=(a,b)=>{const m=Array.from({length:a*b},rnd),s=t=>t*t*(3-2*t);return(x,y)=>{const u=x*a/N,w=y*b/N,i=u|0,j=w|0,p=s(u-i),q=s(w-j),k=(i,j)=>m[(j%b)*a+i%a];return(k(i,j)*(1-p)+k(i+1,j)*p)*(1-q)+(k(i,j+1)*(1-p)+k(i+1,j+1)*p)*q}};
  const L={1:[[64,64,.5],[128,128,.5]],2:[[8,8,.35],[16,16,.25],[40,40,.2],[128,128,.2]],3:[[6,6,.3],[24,32,.3],[64,96,.2],[128,128,.2]],4:[[4,64,.4],[8,128,.35],[12,12,.25]]}[kind].map(l=>[layer(l[0],l[1]),l[2]]);
  const crack=[layer(7,7),layer(13,13)],power=[0,1.1,2.1,1.9,1.5][kind];
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
    let a=0;for(const l of L)a+=l[0](x,y)*l[1];a=(a-.5)*power;
    if(kind===2){const r=Math.abs(crack[0](x,y)-.5),r2=Math.abs(crack[1](x,y)-.5);if(r<.022)a-=(.022-r)*24;if(r2<.02)a-=(.02-r2)*12}
    if(kind===3&&rnd()<.012)a+=rnd()<.5?.5:-.5;
    const i=(y*N+x)*4,o=a>0?255:0;im.data[i]=im.data[i+1]=im.data[i+2]=o;im.data[i+3]=Math.min(Math.abs(a),.6)*255;
  }
  g.putImageData(im,0,0);return TILES[kind]=c;
}
const sheet=document.createElement('canvas'),onSheet=sheet.getContext('2d');
function paint(g,v,n,text,quiet){
  const under=g;let spot=null;
  let i=0; g.lineCap='round';
  const disc=(x,y,r)=>{g.beginPath();g.arc(x,y,Math.max(r,0),0,7);g.fill()};
  while(i<n)switch(v[i]){
    case 1:g.fillStyle=g.strokeStyle=css(v[i+1]);g.globalAlpha=Math.min(Math.max(v[i+2],0),1);i+=3;break;
    case 2:g.lineWidth=v[i+5];g.beginPath();g.moveTo(v[i+1],v[i+2]);g.lineTo(v[i+3],v[i+4]);g.stroke();i+=6;break;
    case 3:disc(v[i+1],v[i+2],v[i+3]);i+=4;break;
    case 4:g.fillRect(v[i+1],v[i+2],v[i+3],v[i+4]);i+=5;break;
    case 5:g.lineWidth=v[i+4];g.beginPath();g.arc(v[i+1],v[i+2],v[i+3],0,7);g.stroke();i+=5;break;
    case 6:g.beginPath();g.moveTo(v[i+1],v[i+2]);g.lineTo(v[i+3],v[i+4]);g.lineTo(v[i+5],v[i+6]);g.fill();i+=7;break;
    case 7:{const s=v[i+3];g.font=s>=40?`${s}px ${BIG}`:`bold ${s}px ${FONT}`;g.textAlign=['left','center','right'][v[i+4]];g.fillText(letters.decode(text.subarray(v[i+5],v[i+5]+v[i+6])),v[i+1],v[i+2],700);i+=7;break}
    case 8:if(!quiet)sound(v[i+1]);i+=2;break;
    case 9:{const f=g.createLinearGradient(0,v[i+2],0,v[i+2]+v[i+4]);f.addColorStop(0,css(v[i+5]));f.addColorStop(1,css(v[i+6]));g.globalAlpha=1;g.fillStyle=f;g.fillRect(v[i+1],v[i+2],v[i+3],v[i+4]);i+=7;break}
    case 10:g.beginPath();g.arc(v[i+1],v[i+2],v[i+3],Math.PI,0);g.fill();i+=4;break;
    case 11:g.save();g.translate(v[i+1],v[i+2]);g.rotate(v[i+3]);g.translate(-v[i+1],-v[i+2]);i+=4;break;
    case 12:g.restore();i+=1;break;
    case 13:g.beginPath();g.roundRect(v[i+1],v[i+2],v[i+3],v[i+4],v[i+5]);g.fill();i+=6;break;
    case 14:{const m=v[i+1];g.beginPath();for(let k=0;k<m;k++)g.lineTo(v[i+2+k*2],v[i+3+k*2]);g.fill();i+=2+m*2;break}
    case 15:{const m=v[i+2];g.lineWidth=v[i+1];g.lineJoin='round';g.beginPath();for(let k=0;k<m;k++)g.lineTo(v[i+3+k*2],v[i+4+k*2]);g.closePath();g.fill();g.stroke();i+=3+m*2;break}
    case 16:g.save();g.translate(v[i+1],v[i+2]);g.scale(v[i+3],v[i+4]);g.translate(-v[i+1],-v[i+2]);i+=5;break;
    case 17:{ // a sheet of its own
      const m=g.getTransform(),x=m.a*v[i+1]+m.e,y=m.d*v[i+2]+m.f,x2=x+m.a*v[i+3],y2=y+m.d*v[i+4],turned=m.b!==0;
      const l=turned?0:Math.max(Math.floor(Math.min(x,x2)),0),t=turned?0:Math.max(Math.floor(Math.min(y,y2)),0),w=(turned?under.canvas.width:Math.min(Math.ceil(Math.max(x,x2)),under.canvas.width))-l,h=(turned?under.canvas.height:Math.min(Math.ceil(Math.max(y,y2)),under.canvas.height))-t;
      if(sheet.width<under.canvas.width||sheet.height<under.canvas.height){sheet.width=under.canvas.width;sheet.height=under.canvas.height}
      spot={l,t,w:Math.max(w,1),h:Math.max(h,1),m,depth:0};g=onSheet;g.save();g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.clearRect(0,0,spot.w+2,spot.h+2);g.beginPath();g.rect(0,0,spot.w,spot.h);g.clip();g.setTransform(m.a,m.b,m.c,m.d,m.e-l,m.f-t);g.lineCap='round';i+=5;break}
    case 18:{
      const {l,t,w,h,m}=spot,light=v[i+2],k=Math.hypot(m.a,m.b);g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-atop';
      if(v[i+1]>0){const f=g.createPattern(tile(v[i+1]),'repeat'),z=k*(v[i+1]===1?.4:.7);f.setTransform(new DOMMatrix([z,0,0,z,(m.a*v[i+3]+m.c*v[i+4]+m.e-l)%(256*z),(m.b*v[i+3]+m.d*v[i+4]+m.f-t)%(256*z)]));g.globalAlpha=v[i+1]===1?.3:.6;g.fillStyle=f;g.fillRect(0,0,w,h)}
      const f=light<0?g.createLinearGradient(0,0,0,h):g.createLinearGradient(w*.2,0,w*.72,h),s=Math.abs(light);
      f.addColorStop(0,`rgba(255,246,220,${.34*s})`);f.addColorStop(.42,'rgba(255,246,220,0)');f.addColorStop(.55,'rgba(12,4,24,0)');f.addColorStop(1,`rgba(12,4,24,${.42*s})`);
      g.globalAlpha=1;g.fillStyle=f;g.fillRect(0,0,w,h);g.restore();
      g=under;g.save();g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.drawImage(sheet,0,0,w,h,l,t,w,h);g.restore();spot=null;i+=5;break}
    case 19:{const f=g.createLinearGradient(0,v[i+2],0,v[i+2]+v[i+4]),c=v[i+5],q=`${c>>16&255},${c>>8&255},${c&255}`;f.addColorStop(0,`rgba(${q},0)`);f.addColorStop(1,`rgba(${q},${v[i+6]})`);g.globalAlpha=1;g.fillStyle=f;g.fillRect(v[i+1],v[i+2],v[i+3],v[i+4]);i+=7;break}
    case 20:{const r=Math.max(v[i+3],.1),c=v[i+4],q=`${c>>16&255},${c>>8&255},${c&255}`,f=g.createRadialGradient(v[i+1],v[i+2],0,v[i+1],v[i+2],r);f.addColorStop(0,`rgba(${q},1)`);f.addColorStop(.4,`rgba(${q},.42)`);f.addColorStop(1,`rgba(${q},0)`);g.globalAlpha=Math.min(Math.max(v[i+5],0),1);g.fillStyle=f;g.fillRect(v[i+1]-r,v[i+2]-r,r*2,r*2);i+=6;break}
    default:throw Error('unknown shape '+v[i]);
  }
}

// ---- Sound ----
let ear=null,quiet=store.get('quiet',false),hush=store.get('hush',false),aired=false; // aired: the radio is playing
const heard={};
function tone(f,to,len,kind='square',loud=.05,wait=0){
  const t=ear.currentTime+wait,o=ear.createOscillator(),a=ear.createGain();
  o.type=kind;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(to,20),t+len);
  a.gain.setValueAtTime(loud,t);a.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(a).connect(desk||ear.destination);o.start(t);o.stop(t+len);
}
// What the games call by number. Each has several takes: recordings from site/sounds, the rest made by site/sound.js.
const SOUNDS=['','click','bow','coin','sword','fall','boom','ready','build','squash','no','win','lose','horn','whistle','bigboom','rise','cannon','laser','club','stone','musket','rifle','heavy','magic','pick','arrow','rocks','fire','slap','glow','sling','plane','bell'];
const takes={},real={},lastTake={};let desk=null,hall=null,voices=0;
function takeOf(name,n){const key=name+n;if(takes[key])return takes[key];const o=FOLEY.take(name,n),b=ear.createBuffer(1,o.length,FOLEY.R);b.copyToChannel(o,0);return takes[key]=b}
// An mp3 opens with a moment of silence, which would make a blow late.
function trim(b){const d=b.getChannelData(0);let i=0;while(i<d.length&&Math.abs(d[i])<.004)i++;if(i<64||i===d.length)return b;const o=ear.createBuffer(1,d.length-i,b.sampleRate);o.copyToChannel(d.subarray(i),0);return o}
function setUp(){ // everything meets at one desk, which holds back the peaks when a battle gets loud
  desk=ear.createDynamicsCompressor();desk.threshold.value=-14;desk.knee.value=10;desk.ratio.value=5;desk.attack.value=.002;desk.release.value=.16;desk.connect(ear.destination);
  const n=ear.sampleRate*1.6|0,b=ear.createBuffer(2,n,ear.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);let z=0;for(let i=0;i<n;i++){z+=((Math.random()*2-1)-z)*(.55-.4*i/n);d[i]=z*Math.exp(-i/n*6)}}
  hall=ear.createConvolver();hall.buffer=b;const wet=ear.createGain();wet.gain.value=.5;hall.connect(wet).connect(desk);
  for(const [name,n] of Object.entries(FOLEY.REC))for(let i=1;i<=n;i++)reach(`sounds/${name}${i}.mp3`).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>new Promise((y,n)=>ear.decodeAudioData(b,y,n))).then(b=>(real[name]??=[]).push(trim(b))).catch(()=>{});
  // The takes are made in quiet moments, a few milliseconds at a time.
  const list=Object.entries(FOLEY.MADE).filter(([k])=>!FOLEY.REC[k]).flatMap(([k,m])=>Array.from({length:m[1]},(_,i)=>[k,i+1])).sort((a,b)=>a[1]-b[1]),soon=window.requestIdleCallback?f=>requestIdleCallback(f,{timeout:900}):f=>setTimeout(f,40),next=()=>{const x=list.shift();if(!x)return;takeOf(...x);soon(next)};soon(next);
}
function strike(name,{wait=0,loud=1,bend=.06,wide=.35}={}){
  const got=real[name],m=got?got.length:FOLEY.MADE[name][1];let n=1+Math.random()*m|0;if(n===lastTake[name])n=n%m+1;lastTake[name]=n;
  const s=ear.createBufferSource(),g=ear.createGain();s.buffer=got?got[n-1]:takeOf(name,n);s.playbackRate.value=1+(Math.random()*2-1)*bend;g.gain.value=loud;s.connect(g);
  if(ear.createStereoPanner&&wide){const p=ear.createStereoPanner();p.pan.value=(Math.random()*2-1)*wide;g.connect(p).connect(desk)}else g.connect(desk);
  voices++;s.onended=()=>voices--;s.start(ear.currentTime+wait);
}
function wakeEar(){if(!ear)try{ear=new(window.AudioContext||webkitAudioContext)()}catch{}if(ear&&!desk)setUp();if(ear?.state==='suspended')ear.resume()}
function sound(id){
  if(quiet||!ear||!desk||ear.state!=='running')return;const name=SOUNDS[id];if(!name)return;
  const t=performance.now(),gap=t-(heard[id]||-9999);if(gap<55||(voices>22&&FOLEY.MADE[name][0]<1))return;heard[id]=t;
  const alone=/win|lose|horn|rise|click|no|bell/.test(name);strike(name,{loud:alone?1:gap<160?.62:gap<400?.8:1,bend:alone?.01:.07,wide:alone?0:.4});
}

// ---- Music ----
// The march of CAVE TO CHROME, our own tune. 69 is the A of 440 Hz; every age adds an instrument.
const ROOTS=[38,34,41,36,43,38,34,33],MINOR=[1,0,0,0,1,1,0,0];
const TUNE=['74 . 77 76 74 . 69 .','70 . 74 72 70 . 65 .','69 . 72 74 77 . 76 74','76 . 72 . 67 72 76 79','82 . 79 77 74 . 79 .','77 . 76 74 69 . 74 .','74 77 82 81 77 . 74 .','76 . 73 . 69 73 76 81'].map(x=>x.split(' '));
const score={at:0,when:0,on:false},hz=n=>440*2**((n-69)/12);
function music(age){
  if(age<0||hush||!ear||ear.state!=='running'){score.on=false;return}
  const t=ear.currentTime;if(!score.on){score.on=true;score.at=0;score.when=t+.08}
  if(score.when<t-.2)score.when=t+.03;
  while(score.when<t+.14){sixteenth(score.at++,Math.max(score.when-t,0),age);score.when+=.1}
}
// Recorded music under a game: a loop, fetched when its game is first opened, well below the blows. It fades instead of stopping dead.
// The file begins with the last half second of the loop, so the seam is never at the edge of the mp3.
const BEDS={siege:{long:20.57143,loud:.4}},bed={id:'',at:null};
function under(id){
  if(hush||aired||!ear||ear.state!=='running'||!BEDS[id])id='';if(id===bed.id)return;const t=ear?.currentTime||0;
  if(bed.at){const {s,g}=bed.at;g.gain.setTargetAtTime(0,t,.12);s.stop(t+.8);bed.at=null}
  bed.id=id;if(!id)return;const b=BEDS[id];
  const start=()=>{if(bed.id!==id||bed.at)return;const s=ear.createBufferSource(),g=ear.createGain(),t=ear.currentTime;s.buffer=b.tape;s.loop=true;s.loopStart=.5;s.loopEnd=.5+b.long;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(b.loud,t+1.2);s.connect(g).connect(ear.destination);s.start(t,.5);bed.at={s,g}};
  if(b.tape)start();else if(!b.asked){b.asked=true;reach('music/'+id+'.mp3').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(d=>new Promise((y,n)=>ear.decodeAudioData(d,y,n))).then(d=>{b.tape=d;start()}).catch(()=>{b.asked=false})}
}
// One note of a played instrument: it opens and closes like breath or a bow, and rings in the hall.
function note(f,len,kind,loud,wait){
  const t=ear.currentTime+wait,g=ear.createGain(),l=ear.createBiquadFilter(),flute=kind==='flute',low=kind==='bass',end=t+len*(low?1.1:1.25);l.type='lowpass';l.Q.value=flute?.2:.8;
  const [a,b,c]=flute?[f*2,f*3.4,f*2.2]:low?[f*7,f*3,f*2]:[f*1.5,f*5.5,f*3];l.frequency.setValueAtTime(a,t);l.frequency.linearRampToValueAtTime(b,t+(low?.02:.07));l.frequency.linearRampToValueAtTime(c,end);
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(loud,t+(low?.008:.035));g.gain.linearRampToValueAtTime(loud*(low?.45:.75),t+len*.7);g.gain.linearRampToValueAtTime(.0001,end);
  for(const d of flute?[1]:[.9965,1.0035]){const o=ear.createOscillator();o.type=flute?'triangle':'sawtooth';o.frequency.setValueAtTime(f*d*(flute?1:.985),t);o.frequency.linearRampToValueAtTime(f*d,t+.04);o.connect(l);o.start(t);o.stop(end+.02)}
  l.connect(g);g.connect(desk);if(!low)g.connect(hall);
}
function sixteenth(n,w,age){
  const s=n%16,bar=(n>>4)%8,round=(n>>7)%4,root=ROOTS[bar],third=MINOR[bar]?3:4,hit=(name,loud)=>strike(name,{wait:w,loud,bend:.015,wide:.12});
  // Skins first, a real drum kit from gunpowder on.
  if(s%8===0||s===6||(s===14&&bar%2))hit('drum',s%8?.38:.55);
  if(s%8===4)hit(age<2?'tom':'snare',.5);
  if(age>1&&s%2===0)hit('hat',s%4===2?.5:.28);
  if(bar===7&&s>11)hit(age<2?'tom':'snare',.3+(s-12)*.07);
  if([0,3,4,6,8,11,12,14].includes(s))note(hz(root),.14,age<1?'flute':'bass',age<1?.1:.075,w);
  if(age>1&&s%2===0){const c=[0,7,third,12][(s>>1)%4]+root+24;note(hz(c),.1,'brass',.011,w)}
  const v=s%2?'.':TUNE[bar][s>>1];if(v==='.'||round===3)return;
  const f=hz(+v),long=TUNE[bar][(s>>1)+1]==='.'?.34:.17;note(f,long,age<1?'flute':'brass',age<1?.13:.05,w);
  if(age>2)note(f*1.4983,long,'brass',.018,w);if(age>0&&round===2)note(f/2,long,'brass',.05,w);
}

// ---- The games ----
let e,pen,inp,party=0;const room=n=>{const p=e.blood_alloc(n,16)>>>0;if(!p)throw Error('no memory');new Uint8Array(e.memory.buffer,p,n).fill(0);return p};
const u32=(p,n)=>new Uint32Array(e.memory.buffer,p,n),f32=(p,n)=>new Float32Array(e.memory.buffer,p,n),luck=()=>Math.random()*2**31|0;
function fresh(id,p,demo){
  if(id==='ages')e.night_ages_new(p,luck(),1);
  if(id==='keep')e.night_keep_new(p,luck(),store.get('road',0));
  if(id==='siege')e.night_war_new(p,luck(),demo?0:store.get('battle',0));
  if(id==='square')e.night_square_new(p,luck(),demo?2:store.get('level',0),demo?0:store.get('deaths',0));
  if(id==='jelly')e.night_jelly_new(p,luck());
}
function turn(g,id,p,o,wide){
  const u=u32(inp,8),f=f32(inp,8);u[0]=o.keys||0;u[1]=o.hit||0;f[2]=o.mx??-1;f[3]=o.my??-1;u[4]=o.click?1:0;f[5]=o.dt;u[6]=party;u[7]=o.demo?1:0;
  e[GAMES[id].fn](p,pen,inp);
  const n=u32(pen,2),k=wide/W;g.setTransform(k,0,0,k,0,0);
  paint(g,f32(pen+8,n[0]),n[0],new Uint8Array(e.memory.buffer,pen+8+600000,n[1]),o.demo);
}
let now=null,last=0,keys=0,hit=0,mouse={x:-1,y:-1,down:0,click:0},demo;
const back=$('back'),brush=back.getContext('2d');let BAR=44;
function sharpen(c){const w=Math.round(Math.min(c.clientWidth*(devicePixelRatio||1),1800))||W;if(Math.abs(c.width-w)>1){c.width=w;c.height=Math.round(w*H/W)}}
// Only the window in front plays; the others wait. With no game in front, the war on the wallpaper goes on.
function loop(t){
  requestAnimationFrame(loop);if(!e||!demo||t-last<5)return;under(now?.id);const dt=Math.min((t-last)/1000,.05);last=t;
  if(now){
    sharpen(now.canvas);
    turn(now.pencil,now.id,now.p,{keys:keys|(mouse.down?65536:0),hit,mx:mouse.x,my:mouse.y,click:mouse.click,dt},now.canvas.width);hit=0;mouse.click=0;
    const s=u32(now.p,3);
    music(now.id==='ages'&&s[0]<2&&!aired?s[1]:-1);
    if(now.id==='keep'&&s[2]!==now.kept){now.kept=s[2];store.set('road',s[2])}
    if(now.id==='siege'&&s[1]!==now.kept){now.kept=s[1];store.set('battle',s[1])}
    if(now.id==='square'){const mark=s[1]+'/'+s[2];if(mark!==now.kept){now.kept=mark;store.set('level',s[1]);store.set('deaths',s[2])}}
  }else{
    music(-1);
    const alive=body.className===''&&!still&&upper()?.id!=='swf',cover=Math.max(innerWidth,innerHeight*W/H);
    if(Math.abs(back.clientWidth-cover)>1){back.style.width=cover+'px';back.style.height=cover*H/W+'px'}sharpen(back);
    turn(brush,'ages',demo,{dt:alive?dt:0,demo:1},back.width);
  }
}
let weight='a few KB';
async function load(){
  const r=await fetch('night.wasm');if(!r.ok)throw Error('night.wasm: '+r.status);const b=await r.arrayBuffer();
  e=(await WebAssembly.instantiate(b,{env:{}})).instance.exports;e.__wasm_call_ctors?.();pen=room(e.night_pen_size());inp=room(32);
  const p=room(e.night_ages_size());fresh('ages',p);
  // Let the war on the wallpaper run for a while, so that something is going on when it is first seen.
  for(let i=0;i<1500;i++){const u=u32(inp,8),f=f32(inp,8);u.fill(0);f[5]=.05;u[7]=1;e.night_ages(p,pen,inp)}
  demo=p;weight=Math.ceil(b.byteLength/1024)+' KB';
  try{const z=await new Response(new Blob([b]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer();weight=Math.ceil(z.byteLength/1024)+' KB'}catch{}
}
const ready=load();ready.catch(x=>{console.error(x);$('wake').hidden=true;$('sad').textContent='This browser is missing something the games need. Try a newer one.'});

// ---- The blood ----
// The name is the loading bar: it fills from the bottom, with a wave on top. Then the old computer starts.
function pour(k,t){const pts=['0% 101%'];for(let i=0;i<=24;i++){const x=i/24*100,y=100-k*112+Math.sin(i*.9+t*.006)*2.2+Math.sin(i*.37-t*.004)*2.6;pts.push(x+'% '+Math.min(Math.max(y,-1),101)+'%')}pts.push('100% 101%');$('fill').style.setProperty('--x','polygon('+pts.join()+')')}
$('wake').onclick=async()=>{
  wakeEar();$('wake').hidden=true;try{await ready}catch{return}
  const ms=still?1:2300,a=performance.now();let beat=0;
  for(;;){const t=performance.now(),k=Math.min((t-a)/ms,1);pour(k,t);$('sad').textContent='FLASH '+Math.floor(k*100)+'%';if(k*5>beat){beat++;heartbeat()}if(k>=1)break;await wait(16)}
  sound(16);if(!still)await boot();
  body.className='';sound(11);if(GAMES[location.hash.slice(1)])play(location.hash.slice(1));else if(innerWidth>760)about(true);
};
function heartbeat(){if(quiet||!ear||ear.state!=='running')return;tone(70,38,.16,'sine',.5);tone(58,34,.2,'sine',.4,.17)}
async function boot(){
  body.className='booting';const out=$('boot');let skip=false;const go=()=>skip=true;addEventListener('pointerdown',go);addEventListener('keydown',go);
  for(const [s,ms] of [['BLOOD BIOS 0.0.25',260],['',60],['Looking for Flash Player ...... NOT FOUND',420],['Looking for Blood ............. OK',260],['Five games, '+weight+' ............. OK',260],['Homework ...................... IGNORED',380],['',60],['Starting FLASHBACK',420]]){out.textContent+=s+'\n';if(s&&!quiet&&ear?.state==='running')strike('click',{loud:.8});if(!skip)await wait(ms)}
  removeEventListener('pointerdown',go);removeEventListener('keydown',go);out.textContent='';
}

// ---- Icons, dot by dot ----
const DOTS={K:'#0b0708',R:'#d7142a',D:'#7c0a18',W:'#f3e9dc',G:'#8d8784'};
const ART={
  radio:['................','...........KK...','..........KGK...','.........KGK....','........KGK.....','.KKKKKKKKKKKKKK.','.KRRRRRRRRRRRRK.','.KRKKKKRRWWWWRK.','.KKWGGWKRWKWKRK.','.KKGKKGKRWWWWRK.','.KKGKKGKRRRRRRK.','.KKWGGWKRKRKRRK.','.KRKKKKRRRRRRRK.','.KDDDDDDDDDDDDK.','.KKKKKKKKKKKKKK.','................'],
  ages:['................','.....KKKK.......','....KWWWWK......','....KWKWKK......','....KWWWWK..KK..','.....KKKK..KRRK.','...KKRRRRKKRRRK.','..KRRRRRRRKRRK..','..KRKRRRRKKRK...','..KRKRRRRKWK....','...KKRRRRKK.....','....KDDDDK......','....KDKKDK......','....KDK.KDK.....','...KWWK.KWWK....','...KKKK.KKKK....'],
  keep:['.......KRRRR....','.......KRRRRR...','.......KRRR.....','.......K........','.KKK.KKKKK.KKK..','.KWK.KWWWK.KWK..','.KWKKKWWWKKKWK..','.KWWWWWWWWWWGK..','..KWWWWWWWWGK...','..KWWWKKWWWGK...','..KWWWKKWWWGK...','..KWWWWWWWWGK...','..KWWWKKKWWGK...','..KWWKDDDKWGK...','.KKWWKDDDKWGKK..','.KKKKKKKKKKKKK..'],
  siege:['.............KK.','............KWWK','...KKKK....KWWK.','..KRRRRK..KWWK..','..KRRRRK.KWWK...','..KRRRRKKWWK....','...KKKKKWWK.....','....KRKKWK......','..KKRRRRKK......','.KRKKRK.........','.KK.KRK.........','....KRK.........','...KRKRK........','..KRK.KRK.......','.KRK...KRK......','.KK.....KK......'],
  square:['................','.KKKKKKKKKKKKKK.','.KRRRRRRRRRRRRK.','.KRRRRRRRRRRRDK.','.KRRKKRRRRKKRDK.','.KRRWKRRRRWKRDK.','.KRRKKRRRRKKRDK.','.KRRRRRRRRRRRDK.','.KRRRRRRRRRRRDK.','.KRRRKKKKKKRRDK.','.KRRKWWWWWWKRDK.','.KRRRRRRRRRRRDK.','.KRRRRRRRRRRRDK.','.KDDDDDDDDDDDDK.','.KKKKKKKKKKKKKK.','................'],
  jelly:['..........KKKK..','.........KWWWWK.','.........KWWWGK.','.........KWWGGK.','..........KKKK..','................','.....KKKKKK.....','...KKRRRRRRKK...','..KRRRRRRRRRRK..','.KRWWRRRRKKRRRK.','.KRWRRRRKWWKRRK.','KRRRRRRRKWKKRRRK','KRRRRRRRRKKRRRRK','KRRRRRRRRRRRRRDK','KDDDDDDDDDDDDDDK','KKKKKKKKKKKKKKKK'],
  about:['..KKKKKKKKKK....','..KWWWWWWWWKK...','..KWWWWWWWWKWK..','..KWRRRRWWWKKKK.','..KWWWWWWWWWWWK.','..KWRRRRRRRRWWK.','..KWWWWWWWWWWWK.','..KWRRRRRRWWWWK.','..KWWWWWWWWWWWK.','..KWRRRRRRRRWWK.','..KWWWWWWWWWWWK.','..KWRRRRRWWWWWK.','..KWWWWWWWWWWWK.','..KWWWWWWWWWWWK.','..KKKKKKKKKKKKK.','................'],
  bin:['.....KKKKKK.....','..KKKKGGGGKKKK..','.KGGGGGGGGGGGGK.','.KKKKKKKKKKKKKK.','..KWGGGGGGGGDK..','..KWGKGKGKGGDK..','..KWGKGKGKGGDK..','..KWGKGKGKGGDK..','..KWGKGKGKGGDK..','..KWGKGKGKGGDK..','..KWGKGKGKGGDK..','..KWGKGKGKGGDK..','..KWGKGKGKGGDK..','..KWGGGGGGGGDK..','..KKKKKKKKKKKK..','................'],
  swf:['..KKKKKKKKKK....','..KWWWWWWWWKK...','..KWWWWWWWWKWK..','..KWWWWWWWWKKKK.','..KWWWWWWWWWWWK.','..KWWWRRRRRRWWK.','..KWWRRRRRRRWWK.','..KWWRRRWWWWWWK.','..KWWRRRRRWWWWK.','..KWWRRRRRWWWWK.','..KWWRRRWWWWWWK.','..KWWRRRWWWWWWK.','..KWWRRWWWWWWWK.','..KWWWWWWWWWWWK.','..KKKKKKKKKKKKK.','................'],
  drop:['.......KK.......','.......KK.......','......KRRK......','......KRRK......','.....KRRRRK.....','....KRRRRRRK....','....KRRRRRRK....','...KRRRRRRRRK...','...KRWRRRRRRK...','..KRWWRRRRRRDK..','..KRWRRRRRRRDK..','..KRRRRRRRRRDK..','..KRRRRRRRRDDK..','...KRRRRRDDDK...','....KKDDDDKK....','......KKKK......'],
};
const pictures={};
for(const id in ART){const c=document.createElement('canvas');c.width=c.height=16;const g=c.getContext('2d');ART[id].forEach((row,y)=>[...row].forEach((k,x)=>{if(DOTS[k]){g.fillStyle=DOTS[k];g.fillRect(x,y,1,1)}}));pictures[id]=c.toDataURL()}
const el=(tag,cls,...kids)=>{const x=document.createElement(tag);if(cls)x.className=cls;x.append(...kids);return x};
const picture=id=>{const i=new Image();i.src=pictures[id];i.alt='';i.draggable=false;return i};
$('drop').src=pictures.drop;

// ---- The desk ----
const DESK=[...LIST.map(id=>[id,GAMES[id].name,()=>play(id)]),['swf','Your old .swf',()=>flash()],['radio','Night Radio',()=>radio()],['about','Read me',()=>about()],['bin','Recycle bin',()=>bin()]];
for(const [id,name,open] of DESK){
  const b=el('button','icon '+id,picture(id),el('span','',name));b.title=GAMES[id]?.what||'';
  b.onclick=x=>{shut();if(x.pointerType==='touch'||x.pointerType==='pen'||x.detail===0)open();else{for(const o of document.querySelectorAll('.icon'))o.classList.toggle('picked',o===b);sound(1)}};
  b.ondblclick=open;$('icons').append(b);
  const m=el('button','',picture(id),name);m.onclick=()=>{shut();open()};$('list').append(m);if(id==='radio')$('list').append(el('hr'));
}
$('desk').addEventListener('pointerdown',x=>{if(!x.target.closest('.icon'))for(const o of document.querySelectorAll('.icon'))o.classList.remove('picked')});
$('tv').onclick=()=>{shut();document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.()};
$('off').onclick=()=>{shut();for(const w of [...wins])w.close();body.className='off';$('grave2').onclick=()=>location.replace(location.pathname+location.search)};
const menu=$('menu'),shut=()=>{menu.hidden=true;$('start').setAttribute('aria-expanded',false)};
$('start').onclick=()=>{menu.hidden=!menu.hidden;$('start').setAttribute('aria-expanded',!menu.hidden);sound(1);if(!menu.hidden)$('list').querySelector('button').focus()};
addEventListener('pointerdown',x=>{if(!menu.hidden&&!x.target.closest('#menu,#start'))shut()});

// ---- Windows ----
const wins=[];let high=10,moved=0;const small=()=>innerWidth<=760||innerHeight<=470;
function frame(id,title,inside,wide){
  const had=wins.find(w=>w.id===id);if(had){had.show();return had}
  const root=el('section','win'),bar=el('header','',picture(id),el('b','',title)),task=el('button','task',picture(id),el('span','',title)),w={id,root,big:false,hidden:false};
  const act=(label,sign,f)=>{const b=el('button','',sign);b.setAttribute('aria-label',label);b.onclick=x=>{x.stopPropagation();f()};bar.append(b)};
  root.setAttribute('aria-label',title);
  w.show=()=>{w.hidden=root.hidden=false;front(w)};
  w.hide=()=>{w.hidden=root.hidden=true;front(upper())};
  w.close=()=>{root.remove();task.remove();wins.splice(wins.indexOf(w),1);w.gone?.();sound(1);front(upper())};
  w.grow=v=>{w.big=v;root.classList.toggle('big',v);w.fit?.()};
  w.keep=()=>{if(w.big)return;const r=root.getBoundingClientRect();root.style.left=Math.min(Math.max(r.left,60-r.width),innerWidth-60)+'px';root.style.top=Math.min(Math.max(r.top,0),innerHeight-BAR-34)+'px'};
  act('Minimize','_',w.hide);if(GAMES[id]||id==='swf')act('Maximize','□',()=>w.grow(!w.big));act('Close','×',w.close);
  bar.ondblclick=x=>{if((GAMES[id]||id==='swf')&&!x.target.closest('button'))w.grow(!w.big)};
  bar.onpointerdown=x=>{if(w.big||x.button||x.target.closest('button'))return;const r=root.getBoundingClientRect(),dx=x.clientX-r.left,dy=x.clientY-r.top;bar.setPointerCapture(x.pointerId);bar.onpointermove=y=>{root.style.left=y.clientX-dx+'px';root.style.top=Math.max(y.clientY-dy,0)+'px'};bar.onpointerup=bar.onpointercancel=()=>{bar.onpointermove=null;w.keep()}};
  root.addEventListener('pointerdown',()=>{if(upper()!==w)front(w)},true);
  task.onclick=()=>upper()===w?w.hide():w.show();
  root.append(bar,inside);$('desk').append(root);$('tasks').append(task);w.task=task;wins.push(w);
  if(wide)root.style.width=Math.min(wide,innerWidth-16)+'px';
  w.place=(dx=0,dy=0)=>{const n=moved++%5*22;root.style.left=Math.max((innerWidth-root.offsetWidth)/2+dx+n,8)+'px';root.style.top=Math.max((innerHeight-BAR-root.offsetHeight)/2+dy+n*.6,4)+'px'};
  return w;
}
const upper=()=>wins.filter(w=>!w.hidden).sort((a,b)=>b.root.style.zIndex-a.root.style.zIndex)[0];
function front(w){
  keys=hit=0;mouse.down=mouse.click=0;mouse.x=mouse.y=-1;if(w)w.root.style.zIndex=++high;
  for(const o of wins){o.root.classList.toggle('front',o===w);o.task.setAttribute('aria-pressed',o===w)}
  now=w?.p?w:null;history.replaceState(null,'',location.pathname+location.search+(now?'#'+now.id:''));
  if(now)now.canvas.focus({preventScroll:true});
}
function play(id){
  const game=GAMES[id];if(wins.some(w=>w.id===id)){frame(id);return}
  const canvas=el('canvas');canvas.width=W;canvas.height=H;canvas.tabIndex=0;canvas.setAttribute('aria-label',game.name);
  const help=el('p','keys');help.innerHTML=game.keys;const hands=pads(game),foot=el('footer','',help,hands,el('i','','WRITTEN IN BLOOD')),corner=el('div','corner');
  const w=frame(id,game.name,el('div','glass',canvas));w.root.append(foot,corner);w.root.classList.add('game');
  w.canvas=canvas;w.pencil=canvas.getContext('2d');w.p=GAMES[id].p??=room(e[game.fn+'_size']());fresh(id,w.p,false);
  let wide=Math.min(innerWidth-170,(innerHeight-BAR-120)*W/H,1080);
  w.fit=()=>{const over=getComputedStyle(foot).position==='absolute'?0:foot.offsetHeight,cw=w.big?Math.min(innerWidth-8,(innerHeight-BAR-38-over)*W/H):Math.min(wide,innerWidth-16);canvas.style.width=Math.floor(cw)+'px';canvas.style.height=Math.floor(cw*H/W)+'px'};
  corner.onpointerdown=x=>{const s=canvas.clientWidth-x.clientX;corner.setPointerCapture(x.pointerId);corner.onpointermove=y=>{wide=Math.max(420,Math.min(y.clientX+s,innerWidth-16));w.fit()};corner.onpointerup=corner.onpointercancel=()=>corner.onpointermove=null};
  const at=x=>{const r=canvas.getBoundingClientRect();mouse.x=(x.clientX-r.left)/r.width*W;mouse.y=(x.clientY-r.top)/r.height*H};
  canvas.addEventListener('pointerdown',x=>{wakeEar();at(x);mouse.down=1;mouse.click=1;canvas.focus({preventScroll:true})});
  canvas.addEventListener('pointermove',x=>{if(now===w)at(x)});canvas.addEventListener('pointerleave',()=>{if(!mouse.down)mouse.x=mouse.y=-1});
  w.fit();w.place(40);if(small())w.grow(true);front(w);sound(1);
}
function about(first){
  const d=el('div','paper');d.innerHTML='<h2>WRITTEN IN BLOOD</h2><p>Flash died on December 31, 2020. Blood brought the feeling back: five new games, <b class="kb"></b> together.</p><p class="how"></p><button class="go">PLAY CAVE TO CHROME</button><p class="who">Made by <b>YAN-XBT</b>. <a href="https://x.com/Yan_xbt" target="_blank" rel="noopener">Follow @Yan_xbt on X</a></p><p class="fine">Every rule of the games is written in <a href="https://blood-lang.org">Blood</a>. New games, not the old ones, and no Flash inside them. No cookies, no counters; your progress stays in this browser. Old files are played by <a href="https://ruffle.rs">Ruffle</a>, an open Flash player that is not ours. Not affiliated with Adobe.</p>';
  d.querySelector('.kb').textContent=weight;d.querySelector('.how').textContent=matchMedia('(pointer:coarse)').matches?'Tap a game to open it.':'Double-click a game. Like you used to.';
  const w=frame('about','Read me',d,400);d.querySelector('.go').onclick=()=>{w.close();play('ages')};
  if(!w.root.style.left){w.place(first?innerWidth*.24:0,first?innerHeight*.17:0);w.keep();front(w)}
}
// Your own old file. It is read here, in the browser, and goes nowhere. Ruffle is fetched only when it is needed.
// Old games ask for files that lay next to them, or for servers that are long gone. They get the files that were dropped together
// with them; everything else is answered with "not found" here, and nothing leaves the page (index.html forbids it as well).
const beside=new Map(),reach=window.fetch.bind(window),own=new URL('.',location.href).href;
window.fetch=async(what,how)=>{
  const url=new URL(what.url||what,location.href);if(url.protocol==='blob:'||url.protocol==='data:')return reach(what,how);
  if([own+'ruffle/',own+'night.wasm',own+'sample.swf'].some(x=>url.href.startsWith(x)))return reach(what,how);
  const f=beside.get(decodeURIComponent(url.pathname.split('/').pop()).toLowerCase());return f?new Response(f):new Response('',{status:404});
};
let ruffle;const wake=()=>ruffle??=new Promise((yes,no)=>{
  window.RufflePlayer={config:{publicPath:'ruffle/',autoplay:'on',unmuteOverlay:'hidden',splashScreen:false,letterbox:'on',allowScriptAccess:false,allowNetworking:'internal',openUrlMode:'deny',contextMenu:'on'}};
  const s=document.createElement('script');s.src='ruffle/ruffle.js';s.onload=()=>yes(window.RufflePlayer.newest());s.onerror=()=>{ruffle=null;no(Error('ruffle.js did not load'))};document.head.append(s)});
function flash(files){
  const had=wins.find(w=>w.id==='swf');if(had){had.show();if(files)had.open(files);return}
  const pick=document.createElement('input');pick.type='file';pick.multiple=true;pick.hidden=true;
  const say=el('p','','Drop your old .swf here'),d=el('div','slot',say),choose=el('button','go','CHOOSE A FILE'),sample=el('button','plain','or try our own sample'),fine=el('p','fine','It opens right here in your browser and is not sent anywhere. Played by Ruffle; many old games work, some do not. If the game came with more files, drop them all together.');
  d.append(choose,sample,fine,pick);const w=frame('swf','Your old .swf',d);w.root.classList.add('flash');
  const other=el('button','again','ANOTHER FILE');other.hidden=true;const corner=el('div','corner');w.root.append(other,corner);
  // It can be pulled to any size by the corner; a smaller browser window makes it smaller too.
  let size=null;w.fit=()=>{if(!size)return;const rest=w.big?0:w.root.offsetHeight-d.offsetHeight;w.root.style.width=Math.max(300,Math.min(size[0],innerWidth-16))+'px';if(!w.big)d.style.height=Math.max(200,Math.min(size[1],innerHeight-BAR-rest-8))+'px'};
  corner.onpointerdown=x=>{const a=w.root.offsetWidth-x.clientX,b=d.offsetHeight-x.clientY;corner.setPointerCapture(x.pointerId);corner.onpointermove=y=>{size=[y.clientX+a,y.clientY+b];w.fit()};corner.onpointerup=corner.onpointercancel=()=>corner.onpointermove=null};
  w.open=async files=>{
    files=[...files];const f=files.find(f=>/\.swf$/i.test(f.name))||files[0];if(!f)return;beside.clear();for(const x of files)beside.set(x.name.toLowerCase(),x);
    const bytes=new Uint8Array(await f.arrayBuffer()),mark=String.fromCharCode(...bytes.slice(0,3));
    const back=text=>{w.player?.remove();w.player=null;d.replaceChildren(say,choose,sample,fine,pick);say.textContent=text;other.hidden=true;sound(10)};
    if(!['FWS','CWS','ZWS'].includes(mark)){back('That is not a Flash file. It should end with .swf');return}
    say.textContent='Giving it blood...';d.replaceChildren(say);
    try{const r=await wake();if(!w.root.isConnected)return;w.player?.remove();const p=w.player=r.createPlayer();d.replaceChildren(p);other.hidden=false;await p.ruffle().load({data:bytes,swfFileName:f.name||'old.swf'});p.focus?.()}
    catch(x){console.error(x);back('This one did not wake up. Try another file.')}
  };
  w.gone=()=>w.player?.remove();
  choose.onclick=other.onclick=()=>pick.click();pick.onchange=()=>{if(pick.files[0])w.open(pick.files);pick.value=''};
  sample.onclick=async()=>{const b=await(await fetch('sample.swf')).blob();w.open([new File([b],'sample.swf')])};
  w.place(30);w.keep();if(small())w.grow(true);front(w);if(files)w.open(files);
}
addEventListener('dragover',x=>{x.preventDefault();if(body.className==='')body.toggleAttribute('data-drop',true)});
addEventListener('dragleave',x=>{if(!x.relatedTarget)body.removeAttribute('data-drop')});
addEventListener('drop',x=>{x.preventDefault();body.removeAttribute('data-drop');const f=[...x.dataTransfer?.files||[]];if(f[0]&&body.className===''){wakeEar();if(songs(f).length&&!f.some(x=>/\.swf$/i.test(x.name)))radio(f);else flash(f)}});
function bin(){
  const d=el('div','paper bin'),say=el('p','say','4 objects. Nobody came back for them.');
  for(const [name,size,word] of [['Flash Player','1996 – 2020','Too late to restore. That is why there is Blood.'],['toolbar_free_smileys.exe','666 KB','You know what you did.'],['homework_final_FINAL.doc','0 KB','It was empty the whole time.'],['one more level.txt','3:47 am','You promised.']]){const b=el('button','row',el('span','',name),el('i','',size));b.onclick=()=>{say.textContent=word;sound(10)};d.append(b)}
  d.append(say);const w=frame('bin','Recycle bin',d,390);if(!w.root.style.left){w.place(-60,-40);front(w)}
}
const measure=()=>BAR=innerHeight<=470?36:44;measure();
addEventListener('resize',()=>{measure();for(const w of wins){if((GAMES[w.id]||w.id==='swf')&&small()&&!w.big)w.grow(true);w.fit?.();w.keep()}});
addEventListener('hashchange',()=>{const id=location.hash.slice(1);if(body.className===''&&GAMES[id])play(id)});

// ---- Keys and fingers ----
addEventListener('keydown',x=>{
  if(x.ctrlKey||x.metaKey||x.altKey)return;wakeEar();if(body.className!=='')return;
  if(x.code==='Escape'){if(!menu.hidden){shut();$('start').focus()}else upper()?.close();return}
  if(!now||!menu.hidden)return;
  const k=CODES[x.code];if(!k||(document.activeElement?.tagName==='BUTTON'&&k===256))return;
  x.preventDefault();if(!x.repeat)hit|=k;keys|=k;
});
addEventListener('keyup',x=>{const k=CODES[x.code];if(k)keys&=~k});
addEventListener('blur',()=>{keys=0;mouse.down=0});
addEventListener('pointerup',x=>{mouse.down=0;if(x.pointerType==='touch')mouse.x=mouse.y=-1});
function pads(game){
  return el('div','pads',...game.pads.filter(side=>side.length).map(side=>{const d=el('div');for(const b of side){if(!b){d.append(el('span'));continue}
    const q=el('button','',b[0]);q.setAttribute('aria-label',{'◀':'left','▶':'right','▲':'up','▼':'down'}[b[0]]);
    const on=v=>x=>{x.preventDefault();wakeEar();q.classList.toggle('down',v);if(v){keys|=b[1];hit|=b[1]}else keys&=~b[1]};
    q.addEventListener('pointerdown',on(true));for(const n of['pointerup','pointercancel','pointerleave'])q.addEventListener(n,on(false));q.addEventListener('contextmenu',x=>x.preventDefault());d.append(q)}return d}));
}
function showMute(){for(const [id,name,off] of [['tunes','Music',hush],['mute','Sounds',quiet]]){$(id).setAttribute('aria-pressed',!off);$(id).title=name+(off?' off':' on')}}
$('tunes').onclick=()=>{hush=!hush;if(hush&&aired)RADIO.stop();store.set('hush',hush);showMute();wakeEar();sound(1)};
$('mute').onclick=()=>{quiet=!quiet;store.set('quiet',quiet);showMute();wakeEar();sound(1)};showMute();

// ---- Midnight, by the visitor's own clock. ?midnight=10 brings it ten seconds away, to try or to film. ----
const trial=Number(new URLSearchParams(location.search).get('midnight'));
const day=new Date(),next=trial>0?Date.now()+trial*1000:+new Date(day.getFullYear()+1,0,1),year=trial>0?(day.getMonth()?day.getFullYear()+1:day.getFullYear()):day.getFullYear()+1;
const newYear=!trial&&day.getMonth()===0&&day.getDate()<=7;let rang=false;
function tick(){
  const left=Math.max(0,Math.ceil((next-Date.now())/1000)),two=n=>String(n).padStart(2,'0');
  if(newYear||rang){$('clocklabel').textContent='it is';$('digits').textContent=rang?year:day.getFullYear();$('again').hidden=false;return}
  const days=Math.floor(left/86400);$('clocklabel').textContent=days?'New Year in':'midnight in';$('digits').textContent=days?days+' days':[left/3600,left/60%60,left%60].map(n=>two(Math.floor(n))).join(':');
  if(left===0){rang=true;celebrate(year);tick()}
}
setInterval(tick,250);tick();
$('again').onclick=()=>{shut();wakeEar();celebrate(rang?year:day.getFullYear())};

const sky=$('sky'),air=sky.getContext('2d');let sparks=[],until=0,flying=false,nextRocket=0;
function celebrate(y){
  party=1;until=performance.now()+24000;$('year').textContent=y;sky.classList.add('on');sound(11);setTimeout(()=>$('year').textContent='',5000);
  if(!flying&&!still){flying=true;requestAnimationFrame(burst)}else if(still)setTimeout(()=>{party=0;sky.classList.remove('on')},24000);
}
let seen=0;
function burst(t){
  const dt=Math.min((t-seen)/1000,.05);seen=t;if(sky.width!==innerWidth||sky.height!==innerHeight){sky.width=innerWidth;sky.height=innerHeight}
  air.clearRect(0,0,sky.width,sky.height);
  if(t<until-2500&&t>nextRocket){nextRocket=t+180+Math.random()*420;sound(15);const x=sky.width*(.1+Math.random()*.8),y=sky.height*(.1+Math.random()*.45),c=['#ffd23d','#ff3b47','#7fd66c','#62b8ff','#fff','#ff8ad8'][Math.random()*6|0],n=60;for(let i=0;i<n;i++){const a=i/n*6.283,v=120+Math.random()*200;sparks.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:1.1+Math.random()*.6,c})}}
  air.lineWidth=3;air.lineCap='round';
  for(const s of sparks){s.l-=dt;s.vy+=150*dt;s.vx*=1-dt*1.1;s.vy*=1-dt*1.1;s.x+=s.vx*dt;s.y+=s.vy*dt;air.globalAlpha=Math.max(Math.min(s.l,1),0);air.strokeStyle=s.c;air.beginPath();air.moveTo(s.x,s.y);air.lineTo(s.x-s.vx*.05,s.y-s.vy*.05);air.stroke()}
  sparks=sparks.filter(s=>s.l>0);
  if(t<until||sparks.length)requestAnimationFrame(burst);else{flying=false;party=0;sky.classList.remove('on')}
}
pour(0,0);requestAnimationFrame(loop);
